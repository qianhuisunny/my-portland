import { text as t } from '../../../language.js'
import * as T from 'three'
import { buildingByID } from '../../../city/blocks.js'
import { plan, local, world, heading, walkable, course, start, byDoor } from './layout.js'
import { queuePositions } from './people.js'
import { loadFront, loadHall, recolor, release } from './assets.js'

const floor = buildingByID.get(plan.building).base + plan.floor
const clamp = (v) => Math.max(0, Math.min(1, v))
const approach = (x, to, step) => x + Math.sign(to - x) * Math.min(Math.abs(to - x), step)

// A local evening scene for the late seating. Restore the street on exit.
function evening(scene) {
  const sky = scene.children.find((m) => m.isHemisphereLight)
  const sun = scene.children.find((m) => m.isDirectionalLight)
  const fog = new T.Fog(0x503f52, 10, 76)
  const backdrop = new T.Color(0x383453)
  let day
  return (on) => {
    if (on === !!day) return
    if (on) {
      day = { bg: scene.background, fog: scene.fog, sky: sky.intensity, sun: sun.intensity }
      scene.background = backdrop
      scene.fog = fog
      sun.intensity = 0.62
      sky.intensity = 1.06
    } else {
      if (scene.fog === fog) {
        scene.background = day.bg
        scene.fog = day.fog
        sky.intensity = day.sky
        sun.intensity = day.sun
      }
      day = null
    }
  }
}

export function pocha(scene, eye, keys, refresh, street) {
  const night = evening(scene)
  const shell = scene.children.filter((m) => m.userData.shop === '1st-street-pocha')
  const white = new T.MeshLambertMaterial({ color: 0xf6f1e8, side: T.DoubleSide })
  const tour = document.querySelector('#tour')
  const bar = document.querySelector('#pocha')
  const label = bar.querySelector('small')
  const [main, alt] = bar.querySelectorAll('button')
  const menu = document.querySelector('#pocha-menu')
  const pos = eye.position
  const here = () => local(pos.x, pos.z)
  let front, hall, pending, failed, near, atDoor, admitted, seated, ready, dish, served
  let path,
    goal,
    time = 0,
    nextFrame = 0,
    wait = 0,
    sit = 0,
    swing = 0,
    bites = 0,
    taste = 0
  let lastDish
  try {
    lastDish = localStorage.getItem('beaverton.pocha')
  } catch {}

  async function load(inside) {
    if (pending || failed) return
    pending = true
    try {
      const model = inside ? await loadHall() : await loadFront(floor)
      if (!near || (inside && !front)) return release(model.group)
      if (inside) {
        hall = model
        front.group.add(hall.group)
      } else {
        front = model
        scene.add(front.group)
      }
    } catch (e) {
      failed = true
      console.error('Pocha', e)
    } finally {
      pending = false
      refresh()
    }
  }

  function hide() {
    bar.hidden = true
    tour.classList.remove('pocha-inside')
    main.onclick = alt.onclick = null
  }
  function finish() {
    wait = sit = bites = taste = 0
    admitted = seated = ready = served = false
    dish = path = goal = null
    if (menu.open) menu.close()
  }
  function reset() {
    finish()
    hide()
    night(false)
    atDoor = near = failed = false
    for (const m of shell) m.visible = true
    if (front) front.group.visible = false
  }
  function rail(x, z) {
    if (!hall || !near) return false
    const [u, d] = local(x, z)
    if (d > 0 || d < -1.65) return false
    return queuePositions.some(([a, b], i) => (!ready || i < 4) && Math.hypot(u - a, d + b) < 0.42)
  }
  const accessible = (x, z) => !!(hall && near && ready && walkable(...local(x, z)))
  function go(to) {
    goal = to
    path =
      to === 'stand'
        ? [
            [-0.64, 3.51],
            [0, 3.51],
          ]
        : course(here(), to)
    keys.clear()
    refresh()
  }
  function stand() {
    seated = false
    go('stand')
  }
  function interrupt() {
    if (goal === 'sit' || goal === 'stand') return
    goal = path = null
  }
  function escape() {
    if (goal) interrupt()
    else if (seated) stand()
    else if (wait) finish()
    else return false
    refresh()
    return true
  }
  function order() {
    menu.returnValue = ''
    menu.showModal()
  }
  menu.onclose = () => {
    if (!seated || !menu.returnValue) return
    dish = plan.dishes.find((item) => item.id === menu.returnValue)
    lastDish = dish.id
    try {
      localStorage.setItem('beaverton.pocha', lastDish)
    } catch {}
    bites = taste = 0
    served = false
    wait = 1.25
    refresh()
  }
  function offer(note, text, fn, second, fn2) {
    if (note !== label.textContent) label.textContent = note
    if (main.textContent !== text) main.textContent = text
    main.disabled = !fn
    main.onclick = fn || null
    alt.hidden = !second
    if (second && alt.textContent !== second) alt.textContent = second
    alt.onclick = fn2 || null
    bar.hidden = false
  }
  function prompt(d) {
    const inside = ready && (d > 0 || seated)
    tour.classList.toggle('pocha-inside', !!inside)
    if (!near || (!atDoor && !inside && !goal)) return hide()
    if (failed)
      return offer(t('没能载入餐馆', 'Unable to load the restaurant'), t('重试', 'Retry'), () => {
        failed = false
        refresh()
      })
    if (!hall) return offer(t('1st Street · 晚市', '1st Street · Dinner'), t('店铺加载中…', 'Loading…'))
    if (goal)
      return offer(
        goal === 'leave'
          ? t('慢走！', 'See you!')
          : t('跟着老板娘，别挡住过道。', 'Follow the host. Keep the aisle clear.'),
        goal === 'sit' ? t('入座中…', 'Taking a seat…') : t('走动中…', 'Walking…'),
      )
    if (seated) {
      if (wait) return offer(t('后厨正在备餐', 'The kitchen is working on it.'), t('稍等…', 'One moment…'))
      if (taste) return offer(t(dish.name, dish.nameEn), t('品尝中…', 'Tasting…'))
      if (served && bites < 2)
        return offer(
          t(dish.name, dish.nameEn) + '  ·  ' + bites + ' / 2',
          t(dish.action, dish.actionEn),
          () => {
            taste = 1
          },
          t('起身', 'Stand up'),
          stand,
        )
      const last = plan.dishes.find((item) => item.id === lastDish)
      return offer(
        served
          ? t('吃好啦？后面还有人在等呢。', 'All done? People are waiting outside.')
          : last
            ? t('上次点了', 'Last time you ordered ') + t(last.name, last.nameEn)
            : t('老板娘递来一张菜单。', 'The host hands you a menu.'),
        served ? t('再点一道', 'Order again') : t('看菜单', 'Menu'),
        order,
        t('起身', 'Stand up'),
        stand,
      )
    }
    if (inside)
      return offer(
        t('「一个人？左边拼桌，快坐！」', 'Just one? Share the table on the left. Hurry up!'),
        t('拼桌入座', 'Join the table'),
        () => go('sit'),
        t('出店', 'Exit'),
        () => go('leave'),
      )
    if (ready)
      return offer(
        t('「十七号！别磨蹭，快进来！」', 'Number seventeen! Come on in, quick!'),
        t('进店', 'Step inside'),
        () => go('enter'),
        t('离队', 'Leave the line'),
        finish,
      )
    if (wait)
      return offer(
        t('17 号 · 前面还有一组客人', 'No. 17 · One party ahead of you'),
        t('等位中…', 'Waiting…'),
        null,
        t('离队', 'Leave the line'),
        finish,
      )
    offer(
      t('今晚满座 · 门口取号', 'Full house tonight. Take a number at the door.'),
      t('排队取号', 'Take a number'),
      () => {
        wait = 3.8
        admitted = true
      },
    )
  }

  function tick(dt, yaw, pitch, manual) {
    const [x, d] = here()
    const r = Math.hypot(x, d)
    near = r < 63
    if (!near) {
      if (front && r > 82) {
        release(front.group)
        front = hall = null
      }
      return null
    }
    if (!front) load(false)
    else if (!hall && r < 17) load(true)
    else if (hall && r > 25) {
      release(hall.group)
      hall = null
    }
    time += dt
    atDoor = byDoor(x, d)
    if (admitted && !goal && !seated && !atDoor && !walkable(x, d)) finish()
    if (wait) {
      wait = Math.max(0, wait - dt)
      if (!wait) {
        if (seated) served = true
        else ready = true
      }
    }
    if (taste) {
      taste = Math.max(0, taste - dt / 1.05)
      if (!taste) bites++
    }
    const opening = admitted && ((!ready && wait) || (d < 1.8 && d > -2.4))
    swing = approach(swing, opening ? 1 : 0, dt * 2.3)
    if (front) front.door.rotation.y = swing * 1.52
    sit = approach(sit, seated || (goal === 'sit' && path.length === 1) ? 1 : 0, dt * 1.72)
    if (manual) interrupt()
    let moved = 0
    const locked = !!goal || !!seated
    if (goal) {
      const [tx, td] = path[0]
      const length = Math.hypot(tx - x, td - d)
      const step = Math.min(length, dt * (goal === 'sit' || goal === 'stand' ? 1.47 : 2.16))
      const f = length ? step / length : 1
      const [X, Z] = world(x + f * (tx - x), d + f * (td - d))
      if (goal === 'sit' || goal === 'stand' || accessible(X, Z) || street(X, Z)) {
        pos.x = X
        pos.z = Z
        moved = step
        const [look, tilt] =
          goal === 'leave'
            ? [heading(0, -1), -0.04]
            : goal === 'enter'
              ? [heading(d > 0.85 ? -0.76 : 0, 1), -0.08]
              : goal === 'sit'
                ? [heading(0, 1), -0.55]
                : [heading(0.3, 1), -0.12]
        yaw += Math.atan2(Math.sin(look - yaw), Math.cos(look - yaw)) * (1 - Math.exp(-dt * 5))
        pitch += (tilt - pitch) * (1 - Math.exp(-dt * 6))
        if (length <= step) path.shift()
        if (!path.length) {
          if (goal === 'sit') seated = true
          if (goal === 'leave') finish()
          path = goal = null
        }
      } else interrupt()
    }
    if (r > 19 && !locked && !atDoor) return null
    const dirty = time >= nextFrame || locked || !!wait || (swing > 0 && swing < 1)
    if (dirty) nextFrame = time + 1 / 30
    return { locked, moved, yaw, pitch, dirty }
  }
  return {
    start: () => (innerWidth / innerHeight < 0.8 ? [...world(0.13, -4.96), ...start().slice(2)] : start()),
    rail,
    accessible,
    reset,
    tick,
    escape,
    interrupt,
    get modal() {
      return menu.open
    },
    act() {
      if (bar.hidden) return false
      main.click()
      return true
    },
    height() {
      if (!near || !hall || !ready) return
      const [x, d] = here()
      if (seated || goal === 'sit' || goal === 'stand' || walkable(x, d))
        return floor + 1.65 - 0.47 * sit - 0.1 * clamp(-d / 0.55)
    },
    update(styled) {
      for (const mesh of shell) mesh.visible = !near || !front
      if (front) {
        front.group.visible = near
        if (near) recolor(front.group, styled, white)
      }
      if (hall && near) {
        recolor(hall.group, styled, white)
        hall.people.update(time, !!admitted, !!seated, styled)
        hall.meal.update(time, served ? dish.id : null, bites, Math.sin(Math.PI * taste))
      }
      prompt(here()[1])
      night(!!(styled && near && (atDoor || admitted || goal)))
    },
  }
}
