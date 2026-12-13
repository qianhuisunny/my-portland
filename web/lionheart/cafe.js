import { buildCafe, floor, release } from './assets.js'
import { makeCup, staff, placeSetting } from './drink.js'
import { plan, local, world, heading, route, distance, walkable, inside, foyer, doorstep } from './layout.js'
import { menu as catalog, dollars, ticket, placeOrder } from './menu.js'
import { caseItems, caseStop, trayX, servePastry } from './food.js'
import { cafeAudio } from './audio.js'
import { customers } from './customers.js'
import * as T from 'three'
import './cafe.css'

const ease = (t) => t * t * (3 - 2 * t)
const clamp = (x) => Math.max(0, Math.min(1, x))
const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function coffeeShop(scene, eye, keys, refresh, street) {
  const pos = eye.position
  const shell = scene.children.filter((mesh) => mesh.userData.corner)
  const tour = document.querySelector('#tour'),
    bar = document.querySelector('#coffee')
  const menu = document.querySelector('#coffee-menu')
  const sound = cafeAudio(document.querySelector('#coffee-sound'))
  let setting,
    plate,
    pastry,
    patrons,
    total,
    inspection = null,
    zoom = 0,
    bite = 0,
    bites = 0
  const [primary, other, corner, leave] = bar.querySelectorAll('button')
  const label = bar.querySelector('small')
  const here = () => local(pos.x, pos.z)
  const free = (x, d) => walkable(x, d) || street(...world(x, d))
  const start = () => [...world(...doorstep), Math.sin(-heading(0, 1)), -Math.cos(heading(0, 1))]
  let model, pending, failed, near, seat, path, transition, turn, done, action, second, exit, barista
  let state = 'idle',
    time = 0,
    angle = 0,
    brew = 0,
    drink,
    cup,
    remaining = 0,
    sip = 0,
    notice = 0
  let newCup = false
  let lifted = 0
  let visited = ''
  try {
    visited = localStorage.getItem('beaverton.lionheart') || ''
  } catch {}
  function clearTable() {
    if (cup) release(cup.cup)
    if (setting) release(setting.setting)
    if (plate) {
      release(plate.plate)
      release(plate.food)
    }
    cup = plate = setting = null
  }
  function clearDrink() {
    clearTable()
    bite = bites = 0
    pastry = total = null
    drink = cup = null
    sip = brew = remaining = 0
    state = 'idle'
  }
  function hide() {
    bar.hidden = true
    tour.classList.remove('indoors', 'at-door', 'at-table', 'at-case')
    action = second = exit = null
  }
  function reset() {
    hide()
    sound.reset()
    eye.zoom = 1
    zoom = 0
    inspection = null
    if (menu.open) menu.close()
    clearDrink()
    seat = transition = turn = path = done = null
    notice = 0
    near = false
    for (const mesh of shell) mesh.visible = true
    if (model) model.group.visible = false
    angle = 0
  }
  function load() {
    pending = true
    failed = false
    buildCafe()
      .then((value) => {
        barista = staff(value.group)
        patrons = customers(value.group, value.foam)
        model = value
        model.group.visible = false
        scene.add(model.group)
      })
      .catch((err) => {
        console.error('Lionheart', err)
        failed = true
      })
      .finally(() => {
        pending = false
        refresh()
      })
  }
  function accessible(x, z) {
    if (!near || !model) return false
    const [u, d] = local(x, z)
    return walkable(u, d) && (d < 1.27 || d > 1.84 || angle > 1.21)
  }
  function go(end, view, tilt, finish) {
    path = route(here(), end, free)
    if (!path) {
      notice = time + 2
      return
    }
    keys.clear()
    const yaw = heading(view[0] - end[0], view[1] - end[1])
    done = () => {
      turn = { yaw, tilt, t: 0, finish }
    }
  }
  function sit(s) {
    seat = s
    transition = { sit: true, t: 0 }
  }
  function stand() {
    if (!seat || sip || bite || transition) return
    transition = { sit: false, t: 0 }
  }
  function backOutside() {
    go([0.96, -1.18], [0.96, -4], -0.036, clearDrink)
  }
  function order(pastryId = null) {
    keys.clear()
    menu.dispatchEvent(new CustomEvent('menu-open', { detail: { visited, pastryId } }))
    menu.showModal()
  }
  function examine(i) {
    inspection = null
    go(caseStop(i), [trayX(i), 3.82], -0.32, () => {
      inspection = i
    })
  }
  function counter(pastryId = null) {
    inspection = null
    if (distance(here(), plan.counter) < 1.02 && !pastryId) order()
    else go(plan.counter, [6.38, 4.3], -0.197, () => order(pastryId))
  }
  menu.onclose = () => {
    keys.clear()
    refresh()
  }
  menu.addEventListener('coffee-order', (event) => {
    if (!menu.open || !model || !['idle', 'empty'].includes(state)) {
      event.preventDefault()
      return
    }
    const { drinkId, pastryId } = event.detail
    const receipt = ticket(drinkId, pastryId)
    if (!placeOrder(window, receipt)) {
      event.preventDefault()
      return
    }
    clearDrink()
    drink = catalog.drinks.find((item) => item.id === drinkId)
    pastry = catalog.pastries.find((item) => item.id === pastryId)
    total = dollars(receipt.totalCents)
    cup = makeCup(model.group, drink, model.foam)
    setting = placeSetting(model.group, drink, pastry, receipt)
    if (pastry) {
      plate = servePastry(model.group, model.bakery.models, pastry)
      bites = 2
    }
    newCup = true
    remaining = plan.sips
    state = 'brewing'
    menu.close()
    sound.brew(drink.iced)
    go(plan.pickup, [3.48, 3.68], -0.42)
  })
  function taste() {
    if (!bites || bite || sip || transition) return
    bite = 0.001
    sound.bite()
  }
  function drinkCoffee() {
    if (!remaining || sip || bite || transition) return
    sip = 0.001
    sound.sip(drink.iced)
  }
  function finishMeal() {
    if (remaining || bites) return
    state = 'empty'
    visited = drink.name
    try {
      localStorage.setItem('beaverton.lionheart', visited)
    } catch {}
  }
  function selectSeat(s) {
    go(s.approach, s.view, -0.32, () => sit(s))
  }
  function offer(title, text, fn, alt, fn2, allowExit = false) {
    bar.hidden = false
    if (label.textContent !== title) label.textContent = title
    if (primary.textContent !== text) primary.textContent = text
    if (primary.disabled !== !fn) primary.disabled = !fn
    if (alt && other.textContent !== alt) other.textContent = alt
    corner.hidden = true
    other.hidden = !alt
    leave.hidden = !allowExit
    action = fn
    second = fn2
    exit = allowExit ? backOutside : null
  }
  function cancel() {
    inspection = null
    path = turn = done = null
  }
  primary.onclick = () => action?.()
  other.onclick = () => second?.()
  leave.onclick = () => exit?.()
  function extra(text, fn) {
    corner.hidden = false
    if (corner.textContent !== text) corner.textContent = text
    corner.onclick = fn
  }
  function prompt() {
    const p = here(),
      [x, d] = p
    const indoor = inside(p) && x > -2.96 && x < 9.96 && d < 10.3 && (walkable(x, d) || seat)
    const atDoor = d <= 1.59 && d >= -4.25 && Math.abs(x - 0.96) < (d < 0 ? 2.6 : 1.2)
    sound.visit(near && (atDoor || indoor), !!(near && indoor))
    if (!near || (!indoor && !atDoor && !path && !turn)) {
      hide()
      return
    }
    tour.classList.toggle('indoors', !!indoor)
    tour.classList.toggle('at-door', !indoor)
    tour.classList.toggle('at-table', !!seat)
    tour.classList.toggle('at-case', inspection !== null)
    const title = 'Lionheart Coffee'
    if (!model) return failed ? offer(title, '重新加载', load) : offer(title, '店铺加载中…')
    if (notice > time) return offer(title, '请靠近过道再试')
    if (path || turn)
      return offer(state === 'brewing' ? '正在制作 · ' + drink.name + ' · ' + total : title, '停下', cancel)
    if (inspection !== null) {
      const item = caseItems[inspection]
      offer(
        item.name + ' · ' + dollars(item.priceCents),
        '选这份去点单',
        () => counter(item.id),
        '下一盘',
        () => examine((inspection + 1) % caseItems.length),
      )
      return extra('返回', cancel)
    }
    if (transition) return offer(seat.name, transition.sit ? '坐下中…' : '起身中…')
    if (seat) {
      if (state === 'empty')
        return offer(pastry ? '享用完了 · ' + seat.name : '咖啡喝完了 · ' + seat.name, '起身', stand)
      if (sip || bite) return offer(seat.name, bite ? '吃甜点中…' : '品尝中…')
      const eat = '吃一口 ' + (2 - bites) + ' / 2'
      if (!remaining) return offer(pastry.name + ' · ' + seat.name, eat, taste, '起身', stand)
      offer(
        drink.name + ' · ' + seat.name,
        '喝一口  ' + (plan.sips - remaining) + ' / ' + plan.sips,
        drinkCoffee,
        bites ? eat : '起身',
        bites ? taste : stand,
      )
      if (bites) extra('起身', stand)
      return
    }
    if (!indoor) return offer(title, '进店', () => go(foyer, [0.245, 5.42], -0.104))
    if (state === 'idle' || state === 'empty') {
      const close = distance(p, plan.counter) < 1.02
      offer(
        state === 'empty' ? '享用完了 · Lionheart' : title,
        close ? '点咖啡' : state === 'empty' ? '再点一杯' : '去吧台点单',
        counter,
        '出店',
        backOutside,
      )
      return extra('看甜点', () => examine(2))
    }
    if (state === 'brewing') return offer(drink.name + ' · ' + total, '正在制作…')
    if (state === 'ready') {
      if (distance(p, plan.pickup) > 0.97)
        return offer(drink.name + ' 已做好', '去取餐台', () => go(plan.pickup, [3.46, 3.7], -0.42))
      return offer(drink.name + ' · ' + total, pastry ? '取咖啡和甜点' : '拿起咖啡', () => {
        sound.setDown(0, -0.04, 0.8)
        lifted = 0
        state = 'carry'
      })
    }
    const seats = plan.seats.slice().sort((a, b) => distance(p, a.approach) - distance(p, b.approach))
    const first = distance(p, seats[0].approach) < 0.95 ? seats[0] : plan.seats[0]
    const alt = first === plan.seats[2] ? plan.seats[0] : plan.seats[2]
    offer(
      drink.name,
      first.name + '坐下',
      () => selectSeat(first),
      alt.name,
      () => selectSeat(alt),
      true,
    )
    const third = plan.seats.find((s) => s !== first && s !== alt)
    extra(third.name, () => selectSeat(third))
  }
  function tick(dt, yaw, pitch, manual) {
    time += dt
    const r = Math.hypot(pos.x - plan.origin[0], pos.z - plan.origin[1])
    near = r < 92
    if (near && !model && !pending && !failed) load()
    if (!near) {
      if (model && r > 152) {
        release(model.group)
        model.foam.dispose()
        model = barista = patrons = null
      }
      return null
    }
    if (!model) return null
    if (manual && !transition) cancel()
    model.bakery.display.visible = r < 18
    patrons.group.visible = r < 18
    zoom = clamp(zoom + dt * (inspection === null ? -3.6 : 2.8))
    const inset =
      seat && eye.aspect < 0.58
        ? 0.088 * (transition ? ease(transition.sit ? transition.t : 1 - transition.t) : 1)
        : 0
    eye.zoom = 1 - inset + ease(zoom) * Math.min(1.18, eye.aspect * 0.68)
    if (r > 18 && angle === 0 && !drink && !path && !turn) return null
    const p = here()
    if (drink && p[1] < -0.31) clearDrink()
    const want = Math.abs(p[0] - 0.96) < 1.12 && Math.abs(p[1] - 1.56) < 1.79 ? 1.568 : 0
    angle += Math.sign(want - angle) * Math.min(dt * 4.94, Math.abs(want - angle))
    model.hinge.rotation.y = angle
    if (state === 'brewing') {
      brew = Math.min(1, brew + dt / 3.18)
      if (brew === 1) {
        state = 'ready'
        sound.setDown()
      }
    }
    if (state === 'carry') lifted = clamp(lifted + dt / 0.47)
    if (sip) {
      sip = Math.min(1, sip + dt / 1.64)
      if (sip === 1) {
        remaining--
        sip = 0
        finishMeal()
      }
    }
    if (bite) {
      const before = bite
      bite = Math.min(1, bite + dt / 1.36)
      if (before < 0.51 && bite >= 0.51) {
        if (bites === 2) plate.take()
        bites--
      }
      if (bite === 1) {
        bite = 0
        finishMeal()
      }
    }
    patrons.animate(time)
    barista(time, brew)
    let moved = 0
    const locked = !!(path || seat || turn)
    const face = (a, b, speed = 6) => {
      yaw += delta(a - yaw) * (1 - Math.exp(-speed * dt))
      pitch += (b - pitch) * (1 - Math.exp(-speed * dt))
    }
    if (path) {
      const [u, v] = path[0],
        r = distance(p, path[0]),
        step = Math.min(dt * 2.15, r)
      const x = u - p[0],
        d = v - p[1]
      const [X, Z] = world(p[0] + (x * step) / (r || 1), p[1] + (d * step) / (r || 1))
      if (r > 0.03) face(heading(x, d), -0.116)
      if (accessible(X, Z) || street(X, Z)) {
        pos.x = X
        pos.z = Z
        moved = step
        if (r === step) path.shift()
        if (!path.length) {
          path = null
          done()
          done = null
        }
      } else if (angle >= want) {
        cancel()
        notice = time + 2
      }
    } else if (turn) {
      face(turn.yaw, turn.tilt, 8)
      turn.t += dt
      if (turn.t > 0.57) {
        const fn = turn.finish
        turn = null
        fn?.()
      }
    } else if (transition) {
      transition.t = clamp(transition.t + dt / 0.69)
      const f = ease(transition.sit ? transition.t : 1 - transition.t)
      const [x, d] = seat.approach,
        [u, v] = seat.eye
      const [X, Z] = world(x + (u - x) * f, d + (v - d) * f)
      pos.x = X
      pos.z = Z
      if (transition.sit) {
        const [cx, cd] = plate
          ? [(seat.cup[0] + seat.plate[0]) * 0.5, (seat.cup[1] + seat.plate[1]) * 0.5]
          : seat.view
        face(heading(cx - u, cd - v), plate ? -0.436 : -0.313, 8)
      }
      if (transition.t === 1) {
        if (!transition.sit) {
          seat = null
          if (state === 'empty') clearTable()
        }
        if (transition.sit) sound.setDown(0, 0, 0.93)
        transition = null
      }
    }
    return {
      locked,
      moved,
      yaw,
      pitch,
      dirty: locked || r < 18 || angle !== want || !!sip || state === 'brewing',
    }
  }
  function updatePlate(styled) {
    const onBar = state === 'brewing' || state === 'ready'
    const parked = onBar || !!(seat && !transition)
    const raise = bite ? ease(clamp(Math.min(bite, 1 - bite) * 3)) : 0
    const dish = plate.plate
    dish.visible = state !== 'brewing' || brew > 0.66
    plate.update(raise, bites, parked && styled)
    const place = new T.Vector3(3.733, 0.974, -3.592)
    if (onBar) {
      dish.position.copy(place)
      if (state === 'brewing') {
        const t = 1 - ease(clamp((brew - 0.66) / 0.28))
        dish.position.add(new T.Vector3(0, 0.16 * t, -0.62 * t))
      }
      dish.rotation.y = 0
    } else {
      const carry =
        eye.aspect < 0.78
          ? new T.Vector3(-Math.min(0.115, 0.2 * eye.aspect), -0.109, -0.795)
          : new T.Vector3(-Math.min(0.19, 0.187 * eye.aspect), -0.197, -0.636)
      carry.applyQuaternion(eye.quaternion).add(pos)
      dish.position.copy(model.group.worldToLocal(carry))
      dish.rotation.y = eye.rotation.y - model.group.rotation.y
      if (lifted < 1) dish.position.lerp(place, 1 - ease(lifted))
      if (seat) {
        const [x, d] = seat.plate
        const f = transition ? ease(transition.sit ? transition.t : 1 - transition.t) : 1
        dish.position.lerp(new T.Vector3(x, seat.cup[2], -d), f)
        // Keep the setting in world space when the player looks away.
        dish.rotation.y =
          heading(seat.view[0] - seat.eye[0], seat.view[1] - seat.eye[1]) - model.group.rotation.y
      }
    }
    const food = plate.food
    food.position.copy(dish.position)
    food.position.y += 0.0105
    food.rotation.set(0, dish.rotation.y - 0.26, 0)
    if (raise) {
      const point = new T.Vector3(0, -0.102, -0.202).applyQuaternion(eye.quaternion).add(pos)
      food.position.lerp(model.group.worldToLocal(point), raise)
      food.rotation.y -= 1.07 * raise
      food.rotateX(0.41 * raise)
    }
  }
  function update(styled) {
    if (model) {
      model.group.visible = near
      model.look(styled, newCup)
      newCup = false
    }
    for (const mesh of shell) mesh.visible = !model || !near
    prompt()
    if (!cup) return
    const obj = cup.cup
    const gulp = sip ? ease(clamp(Math.min(sip, 1 - sip) * 2.6)) : 0
    const fraction = (remaining - (sip ? ease(clamp((sip - 0.4) * 5)) : 0)) / plan.sips
    setting.update(transition ? null : seat, state === 'ready' || (state === 'brewing' && brew > 0.74), styled)
    cup.update(time, fraction, styled)
    if (plate) updatePlate(styled)
    obj.visible = state !== 'brewing' || brew > 0.77
    if (state === 'brewing' || state === 'ready') {
      const f = 1 - ease(clamp((brew - 0.77) / 0.23))
      obj.position.set(3.517, 0.974 + setting.height + 0.197 * f, -3.571 - 0.787 * f)
      return
    }
    const carry =
      eye.aspect < 0.78
        ? new T.Vector3(
            Math.min(0.119, 0.204 * eye.aspect),
            drink.iced ? -0.158 : -0.117,
            plate ? -0.705 : -0.601,
          )
        : new T.Vector3(
            Math.min(0.204, 0.175 * eye.aspect),
            drink.iced ? -0.251 : -0.216,
            plate ? -0.574 : -0.467,
          )
    carry.lerp(new T.Vector3(0.003, drink.iced ? -0.172 : -0.126, -0.208), gulp)
    carry.applyQuaternion(eye.quaternion).add(pos)
    model.group.worldToLocal(carry)
    const f = transition ? ease(transition.sit ? transition.t : 1 - transition.t) : 1
    obj.position.copy(carry)
    if (lifted < 1) {
      obj.position.lerp(new T.Vector3(3.517, 0.974 + setting.height, -3.571), 1 - ease(lifted))
      obj.position.y += 0.076 * Math.sin(lifted * Math.PI)
    }
    if (seat) {
      const [x, d, y] = seat.cup
      obj.position.lerp(new T.Vector3(x, y + setting.height, -d), (1 - gulp) * f)
    }
    const hand = eye.rotation.y - model.group.rotation.y
    const base = seat
      ? heading(seat.view[0] - seat.eye[0], seat.view[1] - seat.eye[1]) - model.group.rotation.y
      : hand
    obj.rotation.set(0, base + delta(hand - base) * gulp, 0)
    obj.rotateX(gulp * (drink.iced ? 0.46 : 0.77))
  }
  return {
    start,
    reset,
    tick,
    update,
    accessible,
    rail(x, z) {
      if (!near || !model) return false
      const [u, d] = local(x, z)
      return d > -1.42 && d < 0.11 && (Math.abs(u - 0.045) < 0.22 || Math.abs(u - 1.947) < 0.22)
    },
    interrupt: cancel,
    get modal() {
      return menu.open
    },
    act() {
      if (bar.hidden) return false
      action?.()
      return true
    },
    escape() {
      if (path || turn || inspection !== null) {
        cancel()
        return true
      }
      if (seat) {
        stand()
        return true
      }
      return false
    },
    height() {
      if (!near || !model) return
      if (seat) {
        const blend = transition ? ease(transition.sit ? transition.t : 1 - transition.t) : 1
        return floor + 1.65 + blend * (seat.eye[2] - 1.65)
      }
      if (zoom) return floor + 1.65 - 0.27 * ease(zoom)
      const [x, d] = here()
      if (d >= -1.25 && d < -0.35 && Math.abs(x - 0.96) < 0.882)
        return floor + 1.65 - 0.16 * clamp((-d - 0.57) / 0.69)
      if (d >= -0.44 && walkable(x, d)) return floor + 1.65
    },
  }
}
