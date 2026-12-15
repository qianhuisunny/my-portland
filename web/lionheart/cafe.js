import { text as t, onLanguageChange } from '../language.js'
import { walkingPath, approach } from './motion.js'
import { bindActions } from './actions.js'
import { serviceTray } from './tray.js'
import { buildCafe, floor, release } from './assets.js'
import { makeCup, staff, placeSetting } from './drink.js'
import {
  plan,
  local,
  world,
  heading,
  distance,
  walkable,
  inside,
  foyer,
  doorstep,
  atReturnPoint,
  mealBoundary,
  doorTarget,
} from './layout.js'
import { menu as catalog, dollars, ticket, placeOrder } from './menu.js'
import { caseItems, caseStop, trayX, servePastry } from './food.js'
import { cafeAudio } from './audio.js'
import { customers } from './customers.js'
import * as T from 'three'
import { person } from '../player/profile.js'
import './cafe.css'

const nameOf = (item) => t(item.name, item.en)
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
  const show = bindActions(bar, prompt)
  const primary = bar.querySelector('button')
  onLanguageChange(() => {
    if (near) prompt()
  })
  let tray,
    confirming = false
  const inUse = () => state !== 'idle' && state !== 'empty'
  const blocked = (x, d) => inUse() && mealBoundary(x, d)
  const here = () => local(pos.x, pos.z)
  const free = (x, d) => !blocked(x, d) && (walkable(x, d) || street(...world(x, d)))
  const start = () => [...world(...doorstep), Math.sin(-heading(0, 1)), -Math.cos(heading(0, 1))]
  let model, pending, failed, near, seat, path, transition, barista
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
    if (tray) release(tray.root)
    tray = null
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
    confirming = false
    lifted = 0
    bite = bites = 0
    pastry = total = null
    drink = cup = null
    sip = brew = remaining = 0
    state = 'idle'
  }
  function hide() {
    bar.hidden = true
    tour.classList.remove('indoors', 'at-door', 'tasting')
  }
  function reset() {
    hide()
    sound.reset()
    eye.zoom = 1
    zoom = 0
    inspection = null
    if (menu.open) menu.close()
    clearDrink()
    seat = transition = path = null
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
    return !blocked(u, d) && walkable(u, d) && (d < 1.27 || d > 1.84 || angle > 1.21)
  }
  function go(end, view, tilt, finish, sideStep = false) {
    const line = walkingPath(here(), end, free)
    if (!line) {
      notice = time + 2
      return
    }
    keys.clear()
    notice = 0
    path = { line, view, tilt, finish, sideStep, elapsed: 0, walked: 0 }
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
    if (inUse()) {
      keys.clear()
      confirming = true
      return
    }
    go([0.96, -1.18], [0.96, -4], -0.036, clearDrink)
  }
  function keepEating() {
    confirming = false
    if (atReturnPoint(...here())) go(foyer, [3.46, 3.7], -0.12)
  }
  function returnMeal() {
    confirming = false
    if (state !== 'carry') {
      clearDrink()
      backOutside()
      return
    }
    // Cancelling the walk to the return counter keeps the entire order.
    go(plan.pickup, [3.6, 3.66], -0.42, () => {
      state = 'returning'
    })
  }
  function order(pastryId = null) {
    keys.clear()
    menu.dispatchEvent(new CustomEvent('menu-open', { detail: { visited, pastryId } }))
    menu.showModal()
  }
  function examine(i) {
    // Keep the pastry controls live while side-stepping along the glass.
    const browsing = inspection !== null
    if (browsing) inspection = i
    go(
      caseStop(i),
      [trayX(i), 3.82],
      -0.32,
      () => {
        inspection = i
      },
      browsing,
    )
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
    tray = serviceTray(model.group, !!plate, drink)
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
    visited = drink.id
    try {
      localStorage.setItem('beaverton.lionheart', visited)
    } catch {}
  }
  function selectSeat(s) {
    const [x, d] = s.approach
    const [u, v] = s.eye
    const [cx, cd] = plate ? [(s.cup[0] + s.plate[0]) * 0.5, (s.cup[1] + s.plate[1]) * 0.5] : s.view
    go(s.approach, [x + cx - u, d + cd - v], -0.32, () => sit(s))
  }
  function offer(title, text, fn, alt, fn2, third, fn3, exit = false) {
    show(
      title,
      [text, fn],
      alt && [alt, fn2],
      third && [third, fn3],
      exit && [t('出店', 'Leave'), backOutside],
    )
  }
  function cancel() {
    inspection = null
    path = null
  }
  function prompt() {
    const p = here(),
      [x, d] = p
    const indoor = inside(p) && x > -2.96 && x < 9.96 && d < 10.3 && (walkable(x, d) || seat)
    const atDoor = d <= 1.59 && d >= -4.25 && Math.abs(x - 0.96) < (d < 0 ? 2.6 : 1.2)
    sound.visit(near && (atDoor || indoor), !!(near && indoor))
    if (!near || (!indoor && !atDoor && !path)) {
      hide()
      return
    }
    tour.classList.toggle('indoors', !!indoor)
    tour.classList.toggle('at-door', !indoor)
    tour.classList.toggle('tasting', !!(sip || bite))
    const title = 'Lionheart Coffee'
    if (!model)
      return failed
        ? offer(title, t('重新加载', 'Try again'), load)
        : offer(title, t('店铺加载中…', 'Opening…'))
    if (state === 'returning') return offer(title, t('归还餐具中…', 'Returning tray…'))
    if (confirming || (inUse() && !path && !seat && atReturnPoint(x, d))) {
      return offer(
        state === 'carry'
          ? t('堂食餐具请留在店内', 'Leaving early?')
          : t('还有餐点未取', 'Your order is waiting'),
        t('继续用餐', 'Stay'),
        keepEating,
        state === 'carry'
          ? t('归还餐具并出店', 'Return tray & leave')
          : t('放弃取餐并出店', 'Leave without order'),
        returnMeal,
      )
    }
    if (notice > time) return offer(title, t('请靠近过道再试', 'Step into the aisle and try again'))
    if (path && !path.sideStep)
      return offer(
        state === 'brewing' ? t('正在制作 · ', 'Making · ') + nameOf(drink) + ' · ' + total : title,
        t('停下', 'Stop'),
        cancel,
      )
    if (inspection !== null) {
      const item = caseItems[inspection]
      offer(
        nameOf(item) + ' · ' + dollars(item.priceCents),
        t('选这份去点单', 'Order this'),
        () => counter(item.id),
        t('下一盘', 'Next pastry'),
        () => examine((inspection + 1) % caseItems.length),
        t('返回', 'Back'),
        cancel,
      )
      return
    }
    if (transition)
      return offer(nameOf(seat), transition.sit ? t('坐下中…', 'Sitting down…') : t('起身中…', 'Getting up…'))
    if (seat) {
      if (state === 'empty')
        return offer(
          pastry
            ? t('享用完了 · ', 'All done · ') + nameOf(seat)
            : t('咖啡喝完了 · ', 'Finished · ') + nameOf(seat),
          t('起身', 'Get up'),
          stand,
        )
      if (sip || bite)
        return offer(nameOf(seat), bite ? t('吃甜点中…', 'Taking a bite…') : t('品尝中…', 'Sipping…'))
      const eat = t('吃一口 ', 'Bite ') + (2 - bites) + ' / 2'
      if (!remaining)
        return offer(
          nameOf(pastry) + ' · ' + nameOf(seat),
          eat,
          taste,
          null,
          null,
          t('起身', 'Get up'),
          stand,
        )
      offer(
        nameOf(drink) + ' · ' + nameOf(seat),
        t('喝一口  ', 'Sip ') + (plan.sips - remaining) + ' / ' + plan.sips,
        drinkCoffee,
        bites ? eat : null,
        bites ? taste : null,
        t('起身', 'Get up'),
        stand,
      )
      return
    }
    if (!indoor) return offer(title, t('进店', 'Enter'), () => go(foyer, [2.17, 5.42], -0.104))
    if (state === 'idle' || state === 'empty') {
      const close = distance(p, plan.counter) < 1.02
      offer(
        state === 'empty' ? t('享用完了 · Lionheart', 'All done · Lionheart') : title,
        close
          ? t('点咖啡', 'Order coffee')
          : state === 'empty'
            ? t('再点一杯', 'Order again')
            : t('去吧台点单', 'Order at counter'),
        counter,
        t('看甜点', 'View pastries'),
        () => examine(2),
        null,
        null,
        true,
      )
      return
    }
    if (state === 'brewing') return offer(nameOf(drink) + ' · ' + total, t('正在制作…', 'Preparing…'))
    if (state === 'ready') {
      if (distance(p, plan.pickup) > 0.97)
        return offer(nameOf(drink) + t(' 已做好', ' is ready'), t('去取餐台', 'Go to pickup'), () =>
          go(plan.pickup, [3.46, 3.7], -0.42),
        )
      return offer(
        nameOf(drink) + ' · ' + total,
        pastry ? t('取咖啡和甜点', 'Pick up tray') : t('拿起咖啡', 'Pick up coffee'),
        () => {
          sound.setDown(0, -0.04, 0.8)
          lifted = 0
          state = 'carry'
        },
      )
    }
    // Stable seat keys even when walking past a different chair.
    const [long, windowSeat, stool] = plan.seats
    offer(
      nameOf(drink),
      t(long.name + '坐下', long.en),
      () => selectSeat(long),
      nameOf(windowSeat),
      () => selectSeat(windowSeat),
      nameOf(stool),
      () => selectSeat(stool),
      true,
    )
  }
  function tick(dt, yaw, pitch, manual) {
    time += dt
    const r = Math.hypot(pos.x - plan.origin[0], pos.z - plan.origin[1])
    near = r < 92
    if (near && !model && !pending && !failed) load()
    if (!near) {
      if (drink) clearDrink()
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
    if (r > 18 && angle === 0 && !drink && !path) return null
    const p = here()
    // Teleports bypass manual steps.
    if (drink && !inside(p)) clearDrink()
    if (state === 'returning') {
      lifted = Math.max(0, lifted - dt / 0.67)
      if (!lifted) {
        sound.setDown()
        clearDrink()
        backOutside()
      }
    }
    const want = doorTarget(p, inUse())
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
    const locked = !!(path || seat || confirming || state === 'returning')
    if (path) {
      path.motion ??= approach(path.line, yaw, pitch, path.view, path.tilt, {
        carrying: state === 'carry',
        sideStep: path.sideStep,
      })
      const next = path.motion.pose(path.elapsed + dt)
      const [X, Z] = world(...next.point)
      if (accessible(X, Z) || street(X, Z)) {
        pos.x = X
        pos.z = Z
        yaw = next.yaw
        pitch = next.pitch
        moved = next.walked - path.walked
        path.walked = next.walked
        path.elapsed += dt
        if (next.done) {
          const { finish } = path
          path = null
          finish?.()
        }
      } else if (angle >= want) {
        cancel()
        notice = time + 2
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
        pitch = -0.32 + ((plate ? -0.436 : -0.313) + 0.32) * f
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
      handsBusy: !!lifted || !!seat || state === 'carry',
      seated: !!seat,
      moved,
      yaw,
      pitch,
      dirty: locked || r < 18 || angle !== want || !!sip || state === 'brewing',
    }
  }
  function updatePlate(styled, pose) {
    const onBar = state === 'brewing' || state === 'ready'
    const parked = onBar || !!(seat && !transition)
    const raise = bite ? ease(clamp(Math.min(bite, 1 - bite) * 3)) : 0
    const dish = plate.plate
    dish.visible = state !== 'brewing' || brew > 0.66
    plate.update(raise, bites, parked && styled)
    dish.position.copy(pose.plate)
    dish.scale.setScalar(pose.size)
    dish.rotation.y = pose.angle
    const food = plate.food
    food.position.copy(dish.position)
    food.position.y += 0.0105 * pose.size
    food.scale.setScalar(pose.size)
    food.rotation.set(0, dish.rotation.y - 0.26, 0)
    if (raise) {
      const point = new T.Vector3(0, -0.102, -0.202).applyQuaternion(eye.quaternion).add(pos)
      food.position.lerp(model.group.worldToLocal(point), raise)
      food.rotation.y += delta(pose.yaw - 0.32 - food.rotation.y) * raise
      food.rotateX(0.41 * raise)
    }
    return raise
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
    const lift = ease(lifted)
    const settle = !seat
      ? 0
      : transition && state !== 'empty'
        ? ease(transition.sit ? transition.t : 1 - transition.t)
        : 1
    const ready = state !== 'brewing' || brew > 0.66
    const pose = tray.place(eye, lift, settle, seat, ready)
    const raise = plate ? updatePlate(styled, pose) : 0
    obj.visible = state !== 'brewing' || brew > 0.77
    setting.update(settle === 1 ? seat : null, !lift && ready, styled, pose, ready)
    cup.update(time, fraction, styled)
    obj.scale.setScalar(pose.size)
    obj.position.copy(pose.cup)
    obj.position.y += setting.height * pose.size
    obj.rotation.set(0, pose.angle + delta(pose.yaw - pose.angle) * gulp, 0)
    if (gulp) {
      const toMouth = new T.Vector3(0.003, drink.iced ? -0.172 : -0.126, -0.208)
        .applyQuaternion(eye.quaternion)
        .add(pos)
      obj.position.lerp(model.group.worldToLocal(toMouth), gulp)
      obj.rotateX(gulp * (drink.iced ? 0.46 : 0.77))
    }
    tray.animate(eye, lift, settle, obj, plate?.food, gulp, raise)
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
      if (blocked(u, d)) return true
      return d > -1.42 && d < 0.11 && (Math.abs(u - 0.045) < 0.22 || Math.abs(u - 1.947) < 0.22)
    },
    interrupt: cancel,
    get modal() {
      return menu.open
    },
    act() {
      if (bar.hidden) return false
      primary.click()
      return true
    },
    escape() {
      if (confirming || (inUse() && atReturnPoint(...here()) && !path)) {
        keepEating()
        return true
      }
      if (state === 'returning') return true
      if (path || inspection !== null) {
        cancel()
        return true
      }
      if (seat) {
        stand()
        return true
      }
      return false
    },
    ground() {
      if (near && model && (seat || inside(here()))) return floor
    },
    height() {
      if (!near || !model) return
      if (seat) {
        const blend = transition ? ease(transition.sit ? transition.t : 1 - transition.t) : 1
        return floor + person.eye + blend * (seat.eye[2] - person.eye)
      }
      if (zoom) return floor + person.eye - 0.27 * ease(zoom)
      const [x, d] = here()
      if (d >= -1.25 && d < -0.35 && Math.abs(x - 0.96) < 0.882)
        return floor + person.eye - 0.16 * clamp((-d - 0.57) / 0.69)
      if (d >= -0.44 && walkable(x, d)) return floor + person.eye
    },
  }
}
