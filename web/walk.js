import { text as t, onLanguageChange } from './language.js'
import { coffeeShop } from './lionheart/cafe.js'
import { lookingAt, shopStops, storefrontView } from './city/shops.js'
import { guidedWalk, paintTrail, walkTitle } from './city/guide.js'
import { places, destination, nearestPlace, notes, englishNotes } from './city/destinations.js'
import { rise } from './city/grade.js'
import { setupSample } from './watson/sample.js'
import { views } from './watson/area.js'
import { stops, WALK } from './terrain.js'
import * as T from 'three'
import { person } from './player/profile.js'
import { movement, walkInput } from './player/movement.js'
import { firstPerson } from './player/view.js'
import data from '../world/map.json'
import roads from '../world/roads.json'

import { clear, edges, lanes, nearest } from './city/clearance.js'
const shopNotes = {
  'Lionheart Coffee Company': '沿着弧形窗转到 1st，走进门牌 4590 的凹廊。在吧台点一杯咖啡，试试窗边长桌。',
  'Clockwork Rose Tea Emporium': '条纹雨篷下是一间蒸汽朋克主题的下午茶室。找一找黄铜钟摆和三层点心架。',
  'Happy Lamb Hot Pot': '从停车场走向这排廊柱，红灯笼后面能看到桌上的火锅。沿柱廊往北走就是亚洲超市。',
  'Forager Vintage': '橱窗里的衣架和折叠毛衣是这间古着店的线索。沿着二层砖楼继续向东走，留意街边挑牌。',
  Kulfi: '顺着 The Round 的弧形街道找到粉色招牌，橱窗里摆着五支不同颜色的冰棒。',
  'LoRo Coffee': '这家咖啡店与 Ranch Pizza 共享空间。试试沿 Lombard 走几步，找到另一块招牌。',
  'Nak Won': 'Watson 街角的韩餐馆。看过窗内的餐桌后，向东走几步就能找到 1st Street Pocha。',
}
const englishShopNotes = {
  'Lionheart Coffee Company':
    'Follow the curved window around to 1st and step into the recessed doorway at 4590. Order a coffee at the counter and try the long window table.',
  'Clockwork Rose Tea Emporium':
    'Behind the striped awning is a steampunk tea room. Look for a brass pendulum and tiered cake stands.',
  'Happy Lamb Hot Pot':
    'Follow the covered walkway from the parking lot. Look beyond the red lanterns for hot pots on the tables. The Asian market is just north.',
  'Forager Vintage':
    'Look for clothes rails and folded sweaters in the window. Head east along the brick building and look up at the projecting signs.',
  Kulfi: 'Follow the curve of The Round to the pink sign. Five colorful ice pops sit in the window.',
  'LoRo Coffee': 'LoRo shares this corner with Ranch Pizza. Walk along Lombard to find the other sign.',
  'Nak Won':
    'This Korean restaurant sits on the corner of Watson. Walk east past the windows to 1st Street Pocha.',
}
export function walker(scene, renderer, ctl, keys, terrain, sunlight, sun, hemi, journey, reset) {
  const el = renderer.domElement,
    main = el.parentElement,
    eye = new T.PerspectiveCamera(65, 1, 0.14, 400)
  const mini = document.querySelector('#mini').getContext('2d'),
    pos = eye.position
  let yaw,
    pitch,
    distance,
    drag,
    active = false,
    changed = false
  let view = 0
  const menu = document.querySelector('#stops'),
    chooser = document.querySelector('#choose')
  const visited = new Set()
  try {
    for (const key of JSON.parse(localStorage.getItem('beaverton.visited') || '[]'))
      if (destination[key]) visited.add(key)
  } catch {}
  function menuOpen(on) {
    if (on) {
      keys.clear()
      motion.reset()
    }
    menu.hidden = !on
    if (on) menu.querySelector('p').textContent = walkTitle()
    chooser.setAttribute('aria-expanded', String(on))
  }
  chooser.onclick = () => menuOpen(menu.hidden)
  function progress() {
    document.querySelector('#progress').textContent = visited.size + ' / ' + places.length
    for (const b of menu.children) b.classList.toggle('visited', visited.has(b.dataset.place))
  }
  progress()
  const sample = setupSample(scene, sun, hemi, terrain, () => {
    changed = true
  })
  const sky = new T.Color(0xc6e0ee)
  const open = (x, z) => clear(x, z) && !terrain.blocked(x, z) && !sample.blocked(x, z) && !cafe.rail(x, z)
  const cafe = coffeeShop(
    scene,
    eye,
    keys,
    () => {
      changed = true
      sun.shadow.needsUpdate = true
    },
    open,
  )
  const canStep = (x, z) => (cafe.accessible(x, z) || open(x, z)) && !sample.trainAt(x, z)
  const occupied = (x, z) => sample.trainAt(x, z)
  const motion = movement(pos, { open: canStep, terrain, decor: sample.obstacles, report: journey.setCruise })
  const player = firstPerson(scene, eye, (x, z) => cafe.ground() ?? rise(x, z) + terrain.height(x, z))
  const auto = journey.guide(guidedWalk(pos, open, occupied), pos, open, occupied)
  const autoButton = document.querySelector('#auto')
  let remain = 0
  function syncWalk() {
    autoButton.textContent = auto.active ? t('暂停漫步', 'Pause walk') : t('沿线漫步', 'Auto walk')
    autoButton.setAttribute('aria-pressed', String(auto.active))
    changed = true
  }
  syncWalk()
  onLanguageChange(syncWalk)
  autoButton.onclick = () => {
    motion.reset()
    if (auto.active) auto.stop()
    else if (!auto.start()) {
      if (journey.entry) return
      menuOpen(true)
      menu.querySelector('p').textContent = t(
        '距离路线较远，请先选择一个起点',
        'Choose a starting point closer to the route',
      )
      return
    } else {
      menuOpen(false)
      pitch = -0.037
    }
    syncWalk()
  }
  const link = document.querySelector('#find-shop')
  const saved = new Set()
  try {
    const entries = JSON.parse(localStorage.getItem('beaverton.shops') || '[]')
    for (const key of entries) if (typeof key === 'string') saved.add(key)
  } catch {}
  let selected
  const info = document.querySelector('#info')
  const story = document.querySelector('#story')
  const paused = () => postcard.open || story.open || cafe.modal
  info.onclick = () => {
    if (!active || paused() || info.disabled) return
    const { place } = nearestPlace(pos.x, pos.z)
    menuOpen(false)
    keys.clear()
    link.hidden = !selected
    if (selected) {
      const { name, address, x, z } = selected
      const key = name + ' / ' + (address || [Math.round(x), Math.round(z)].join(','))
      saved.add(key)
      try {
        localStorage.setItem('beaverton.shops', JSON.stringify([...saved]))
      } catch {}
      story.querySelector('small').textContent =
        'MY PORTLAND　/　' +
        t(
          '已发现 ' + saved.size + ' 家店',
          saved.size + (saved.size === 1 ? ' shop' : ' shops') + ' discovered',
        )
      story.querySelector('h2').textContent = name
      const note = t(shopNotes[name], englishShopNotes[name])
      story.querySelector('p').textContent = [note, [address, 'Beaverton, OR'].filter(Boolean).join(' · ')]
        .filter(Boolean)
        .join('\n')
      link.href =
        'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent([name, address, 'Beaverton OR'].filter(Boolean).join(', '))
    } else {
      story.querySelector('small').textContent = 'MY PORTLAND　/　' + t('街区手记', 'Neighborhood notes')
      story.querySelector('h2').textContent = place[1]
      story.querySelector('p').textContent = t(notes[place[0]], englishNotes[place[0]])
    }
    story.showModal()
  }
  const postcard = document.querySelector('#postcard')
  document.querySelector('#dismiss').onclick = () => postcard.close()
  const photo = () => {
    if (!active || paused()) return
    if (changed) {
      requestAnimationFrame(photo)
      return
    }
    keys.clear()
    player.draw(yaw, pitch, true, () => renderer.render(scene, eye))
    const a = document.querySelector('#save')
    a.download = 'Beaverton-' + nearestPlace(pos.x, pos.z).place[0] + '.jpg'
    postcard.querySelector('img').src = a.href = el.toDataURL('image/jpeg', 0.95)
    postcard.showModal()
  }
  window.addEventListener('keydown', (e) => {
    if (active && !e.repeat && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') photo()
  })
  function place(x, z, dx, dz) {
    if (!open(x, z) || sample.trainAt(x, z)) return false
    cafe.reset()
    if (story.open) story.close()
    if (postcard.open) postcard.close()
    menuOpen(false)
    auto.stop()
    syncWalk()
    pos.set(x, rise(x, z) + terrain.height(x, z) + person.eye, z)
    motion.reset()
    player.reset()
    yaw = Math.atan2(-dx, -dz)
    pitch = -0.09
    distance = 0
    drag = null
    keys.clear()
    active = changed = true
    ctl.enabled = false
    sample.update(null)
    main.classList.add('walking')
    scene.background = sky
    scene.fog = new T.Fog(sky, 80, 350)
    return true
  }
  for (const button of document.querySelectorAll('#stops button[data-place]')) {
    button.onclick = () => {
      journey.leave()
      land(button.dataset.place)
    }
  }
  function showSample(i) {
    if (place(...views[i])) {
      view = i
      pitch = -0.025
    }
  }
  function land(key) {
    if (key === 'lionheart') {
      const [x, z, u, v] = cafe.start()
      for (const offset of [0, 0.55, 1.1, 1.65, 2.2, 2.65])
        if (place(x + offset * u, z + offset * v, u, v)) {
          pitch = 0.06
          return
        }
      return land('watson')
    }
    const [x, z, u, v] = destination[key]
    if (!place(x, z, u, v)) {
      for (let r = 0.5; r <= 8; r += 0.5)
        for (let i = 0; i < 12; i++)
          if (place(x + r * Math.cos(i * 0.524), z + r * Math.sin(i * 0.524), u, v)) return
      return
    }
    pitch = -0.035
    view = 0
  }
  document.querySelector('#see-watson').onclick = () => land('watson')
  window.addEventListener('keydown', (event) => {
    if (
      !active ||
      paused() ||
      event.repeat ||
      event.key.toLowerCase() !== 'v' ||
      event.ctrlKey ||
      event.metaKey
    )
      return
    auto.stop()
    syncWalk()
    if (Math.hypot(pos.x - 68, pos.z + 46) < 39) showSample((view + 1) % views.length)
    else {
      yaw -= Math.PI / 2
      pitch = -0.04
      changed = true
    }
  })
  const fromHash = () => {
    const key = location.hash.slice(1)
    if (key) journey.leave()
    if (key === 'lionheart' || key === 'shop-lionheart-coffee-company') return land('lionheart')
    if (Object.hasOwn(destination, key)) land(key)
    if (key.startsWith('shop-') || key.startsWith('store-')) {
      const shop = shopStops.find(
        (s) => 'store-' + s.id === key || 'shop-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === key,
      )
      const view = shop && storefrontView(shop, (x, z) => open(x, z) && !occupied(x, z))
      if (view && place(...view)) pitch = 0.07
      else if (!active) land('watson')
    }
  }
  window.addEventListener('hashchange', fromHash)
  const entry = journey.entry
  if (entry && place(entry.x, entry.z, entry.dx, entry.dz)) {
    pitch = entry.pitch
    autoButton.click()
  } else if (!location.hash && location.protocol !== 'file:') land('watson')
  else fromHash()
  const paths = data.filter(([k]) => k === 'path').flatMap(([, w, p]) => edges(p))

  function start(x, z) {
    const way = nearest(x, z, paths)
    if (terrain.height(x, z) >= WALK && place(x, z, way.u, way.v)) return
    if (way.r < 8 && place(way.x, way.z, way.u, way.v)) return
    const p = nearest(x, z, lanes)
    const l = Math.hypot(p.u, p.v) || 1
    //  Prefer an adjacent sidewalk to the traffic lane for unmapped footpaths.
    for (const offset of [4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9]) {
      const X = p.x + (offset * p.v) / l,
        Z = p.z - (offset * p.u) / l
      if (Math.abs(terrain.height(X, Z) - WALK) < 0.001 && place(X, Z, p.u, p.v)) return
    }
    for (const offset of [0, 1, -1, 2, -2, 4, -4]) {
      if (place(p.x + (offset * p.v) / l, p.z - (offset * p.u) / l, p.u, p.v)) return
    }
    place(...stops.watson)
  }
  function stop() {
    if (!active) return
    journey.leave()
    motion.reset()
    cafe.reset()
    active = false
    ctl.enabled = true
    keys.clear()
    drag = null
    sample.update(null)
    scene.background = scene.fog = null
    main.classList.remove('walking', 'clean')
    reset(pos.x, pos.z)
  }
  document.querySelector('#walk').onclick = () => {
    const { x, z } = ctl.target
    if (Math.hypot(x - 66, z + 33) < 6) place(...stops.watson)
    else if (Math.hypot(x - 615, z + 529) < 6) place(...stops.plaza)
    else start(x, z)
  }
  document.querySelector('#back').onclick = stop
  window.addEventListener('keydown', (e) => {
    if (paused() || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || journey.browsing) return
    if (active && !e.repeat && e.key.toLowerCase() === 'g' && cafe.height() === undefined) {
      auto.stop()
      syncWalk()
      motion.toggle(yaw, keys)
    }
    if (active && !e.repeat && e.key.toLowerCase() === 'e' && !cafe.act()) info.click()
    if (e.key === 'Escape' && !cafe.escape()) menu.hidden ? stop() : menuOpen(false)
    if (active && !e.repeat && e.key.toLowerCase() === 'h') main.classList.toggle('clean')
  })
  el.ondblclick = (e) => {
    if (active) return
    const ray = new T.Raycaster()
    ray.setFromCamera(
      { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 },
      ctl.object,
    )
    const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
    // Iterate the ray against the sloping terrain rather than placing the
    // walker on the projection of a horizontal map at the origin.
    if (!p) return
    for (let i = 0; i < 4; i++) {
      const y = rise(p.x, p.z) + terrain.height(p.x, p.z)
      ray.ray.at((y - ray.ray.origin.y) / ray.ray.direction.y, p)
    }
    start(p.x, p.z)
  }
  el.onpointerdown = (e) => {
    if (active) {
      menuOpen(false)
      auto.stop()
      syncWalk()
      cafe.interrupt()
      drag = [e.clientX, e.clientY]
      el.setPointerCapture(e.pointerId)
    }
  }
  el.onpointermove = (e) => {
    if (!drag) return
    yaw -= (e.clientX - drag[0]) * 0.005
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag[1]) * 0.004, -1.51, 1.4)
    drag = [e.clientX, e.clientY]
    changed = true
  }
  el.onlostpointercapture = () => (drag = null)
  const nearby = data.filter(([k]) => ['block', 'road', 'green', 'rail'].includes(k))
  function hud(styled) {
    const { x, z } = pos
    const { place, dist } = nearestPlace(x, z)
    if (dist < 24 && !visited.has(place[0])) {
      visited.add(place[0])
      try {
        localStorage.setItem('beaverton.visited', JSON.stringify([...visited]))
      } catch {}
      progress()
    }
    const [name, r] = Object.entries(roads)
      .map(([n, s]) => [n, nearest(x, z, s).r])
      .sort((a, b) => a[1] - b[1])[0]
    selected = styled && lookingAt(x, z, yaw)
    info.disabled = !selected && dist >= 34
    document.querySelector('#where').textContent = selected
      ? selected.name
      : dist < 34
        ? place[1]
        : r < 19
          ? name
          : x > 475 && z < -370 && x < 730 && z > -710
            ? 'Canyon Place'
            : 'Beaverton'
    document.querySelector('#meters').textContent =
      t('已走 ', 'Walked ') +
      distance.toFixed(1) +
      ' m' +
      (auto.active ? t(' · 余 ', ' · Remaining ') + Math.round(remain) + ' m' : '')
    mini.setTransform(2, 0, 0, 2, 150 - x * 2, 150 - z * 2)
    mini.fillStyle = '#e7e5dc'
    mini.fillRect(x - 76, z - 76, 152, 152)
    for (const [k, w, p] of nearby) {
      if (!p.some(([a, b]) => Math.abs(x - a) < 160 && Math.abs(z - b) < 160)) continue
      mini.beginPath()
      for (const a of p) mini.lineTo(...a)
      if (k === 'rail' || k === 'road') {
        mini.strokeStyle = k === 'rail' ? '#5e6465' : '#a9b6b8'
        mini.lineWidth = w
        mini.stroke()
      } else {
        mini.fillStyle = k === 'block' ? 'white' : '#a8c6a2'
        mini.fill()
      }
    }
    if (!journey.entry) paintTrail(mini)
    for (const shop of shopStops) {
      if (Math.abs(x - shop.x) > 76 || Math.abs(z - shop.z) > 76) continue
      mini.fillStyle = '#49736e'
      mini.beginPath()
      mini.arc(shop.x, shop.z, 1.6, 0, Math.PI * 2)
      mini.fill()
    }
    for (const [key, , [a, b]] of places) {
      mini.fillStyle = visited.has(key) ? '#2b6862' : '#da8238'
      mini.beginPath()
      mini.arc(a, b, 3.7, 0, Math.PI * 2)
      mini.fill()
    }
    const [sx, sz] = cafe.start()
    mini.font = 'bold 16px sans-serif'
    mini.fillStyle = '#813319'
    mini.fillText('★', sx - 6, sz - 3)
    mini.setTransform(2, 0, 0, 2, 150, 150)
    journey.draw(mini.canvas, pos, yaw, 150)
    mini.rotate(-yaw)
    mini.fillStyle = '#e45221'
    mini.beginPath()
    mini.moveTo(0, -11)
    mini.lineTo(8, 8)
    mini.lineTo(0, 5)
    mini.lineTo(-8, 8)
    mini.fill()
  }
  window.addEventListener('blur', () => {
    motion.reset()
    drag = null
  })
  window.addEventListener('resize', () => (changed = true))
  return (dt) => {
    if (!active) return false
    if (paused() || journey.browsing || document.hidden) {
      keys.clear()
      motion.reset()
      return true
    }
    const input = walkInput(keys)
    yaw += dt * person.turn * input.turn
    if (auto.active && input.active) {
      auto.stop()
      syncWalk()
    }
    const visit = cafe.tick(dt, yaw, pitch, input.active)
    if (visit) {
      yaw = visit.yaw
      pitch = visit.pitch
      distance += visit.moved
      if (visit.dirty) changed = true
    }
    const inside = cafe.height()
    if (visit?.locked) {
      motion.reset()
      if (auto.active) {
        auto.stop()
        syncWalk()
      }
    } else if (auto.active) {
      const step = auto.move(motion.guidedDistance(dt, input.fast, journey.speed(person.walk)))
      distance += step.traveled
      if (auto.active) {
        remain = step.remain
        const delta = step.yaw - yaw
        yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 5))
      } else syncWalk()
      changed = true
    } else {
      const pace = visit?.handsBusy ? 'carry' : inside === undefined ? 'street' : 'inside'
      const moved = motion.move(dt, yaw, input, pace)
      distance += moved
      if (moved || input.turn) changed = true
    }
    const targetY = cafe.height() ?? rise(pos.x, pos.z) + terrain.height(pos.x, pos.z) + person.eye
    if (Math.abs(targetY - pos.y) > 0.001) {
      pos.y += (targetY - pos.y) * (1 - Math.exp(-dt * 17))
      changed = true
    }
    if (
      player.track(dt, yaw, { handsBusy: visit?.handsBusy, seated: visit?.seated, cruising: motion.cruising })
    )
      changed = true
    const animated = sample.animate(pos, dt)
    if (changed || animated) {
      const styled = sample.update(pos)
      if (
        styled &&
        cafe.height() === undefined &&
        (sample.blocked(pos.x, pos.z) || sample.trainAt(pos.x, pos.z))
      ) {
        // A map drop can predate the nearby street geometry.
        for (let r = 0.35; r <= 9; r += 0.35) {
          let found = false
          for (let j = 0; j < 18; j++) {
            const x = pos.x + r * Math.cos(j * 0.349),
              z = pos.z + r * Math.sin(j * 0.349)
            if (canStep(x, z)) {
              pos.set(x, rise(x, z) + terrain.height(x, z) + person.eye, z)
              motion.reset()
              player.reset()
              found = true
              break
            }
          }
          if (found) break
        }
      }
      sunlight(pos.x, pos.z, styled ? 54 : 105, styled)
      eye.near = cafe.height() === undefined ? 0.14 : 0.045
      eye.aspect = innerWidth / innerHeight
      eye.updateProjectionMatrix()
      player.draw(yaw, pitch, styled, () => {
        cafe.update(styled)
        if (sun.shadow.needsUpdate) {
          renderer.shadowMap.needsUpdate = true
          sun.shadow.needsUpdate = false
        }
        renderer.render(scene, eye)
      })
      if (changed) hud(styled)
      changed = false
    }
    return true
  }
}
