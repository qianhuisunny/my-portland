import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getLanguage, onLanguageChange, setLanguage, text } from '../web/language.js'
import { clear } from '../web/city/clearance.js'
import { caseStop, trayX } from '../web/lionheart/food.js'
import {
  distance,
  doorstep,
  foyer,
  heading,
  mealBoundary,
  plan,
  walkable,
  world,
} from '../web/lionheart/layout.js'
import { approach, walkingPath } from '../web/lionheart/motion.js'
import { drinks, lastDrinkIndex, pastries, ticket } from '../web/lionheart/menu.js'

const free = (x, d) => walkable(x, d) || clear(...world(x, d))
const trayFree = (x, d) => free(x, d) && !mealBoundary(x, d)
const facing = (point, target) => heading(target[0] - point[0], target[1] - point[1])
const cabinet = [2, 0, 1].map(caseStop)
const seats = plan.seats.map((s) => s.approach)
const exit = [0.96, -1.18]

test('unobstructed walks go straight to the pastry glass, register and pickup', () => {
  for (const [start, end] of [
    [doorstep, foyer],
    [foyer, plan.counter],
    ...cabinet.map((p) => [foyer, p]),
    ...cabinet.map((p) => [p, plan.counter]),
    [plan.counter, plan.pickup],
  ]) {
    const path = walkingPath(start, end, free)
    assert.deepEqual(path.points, [start, end])
    assert.equal(path.length, distance(start, end))
  }
  assert.equal(
    walkingPath(doorstep, foyer, (x, d) => free(x, d) && Math.abs(d - 1.56) > 0.09),
    null,
  )
  assert.equal(walkingPath(plan.pickup, exit, trayFree), null)
})

test('all café routes and rounded bends fit the same clearances as manual walking', () => {
  const stops = [foyer, ...cabinet, plan.counter, plan.pickup, ...seats, exit]
  for (const a of stops)
    for (const b of stops) {
      const path = walkingPath(a, b, free)
      assert.ok(path, a + ' to ' + b)
      assert.deepEqual(path.at(0), a)
      assert.deepEqual(path.at(path.length), b)
      for (let s = 0; s < path.length; s += 0.01) {
        assert.ok(free(...path.at(s)), a + ' to ' + b + ' at ' + s)
      }
    }
})

test('take the inside aisle to the stool without passing the chair and doubling back', () => {
  const stool = seats[2]
  const path = walkingPath(plan.pickup, stool, trayFree)
  assert.ok(path.length < 4.5)
  assert.ok(path.points.length > 3)
  let prev = plan.pickup
  for (const point of path.points) {
    assert.ok(point[0] <= prev[0] && point[1] >= prev[1])
    prev = point
  }
  const shot = approach(path, facing(plan.pickup, [3.48, 3.68]), -0.42, plan.seats[2].cup, -0.32, {
    carrying: true,
  })
  // While crossing the room the gaze should stay near the bar, never look straight down the window aisle.
  for (let t = 0; t < shot.duration; t += 1 / 60) assert.ok(shot.pose(t).yaw - heading(0, 1) < Math.PI / 4)
})

test('changing seats with a tray is continuous at both film and play frame rates', () => {
  const targets = [
    [3.6, 3.66],
    ...plan.seats.map((s) => s.approach.map((p, i) => p + (s.plate[i] + s.cup[i]) / 2 - s.eye[i])),
  ]
  const stops = [plan.pickup, ...seats]
  for (const [i, a] of stops.entries())
    for (const [j, b] of stops.entries()) {
      if (a === b) continue
      const path = walkingPath(a, b, trayFree)
      const yaw = facing(a, targets[i])
      const shot = approach(path, yaw, -0.42, targets[j], -0.32, { carrying: true })
      for (const fps of [24, 60]) {
        let prev = shot.pose(0),
          sweep = 0
        assert.equal(prev.yaw, yaw)
        for (let frame = 1; frame <= Math.ceil(shot.duration * fps); frame++) {
          const p = shot.pose(frame / fps)
          const turn = Math.abs(p.yaw - prev.yaw)
          sweep += turn
          assert.ok(trayFree(...p.point))
          assert.ok(distance(p.point, prev.point) * fps <= 1.381)
          assert.ok(turn * fps < 2, 'camera turns too fast on ' + i + ' to ' + j)
          assert.ok(p.walked >= prev.walked - 1e-8)
          prev = p
        }
        assert.ok(sweep < Math.PI * 1.34)
        assert.ok(prev.done)
        assert.deepEqual(prev.point, b)
        assert.ok(Math.cos(prev.yaw - facing(b, targets[j])) > 0.999999)
        assert.equal(prev.pitch, -0.32)
      }
    }
})

test('the gaze reaches the doorway before crossing the threshold on the way out', () => {
  for (const from of [plan.pickup, plan.counter, ...seats]) {
    const path = walkingPath(from, exit, free)
    const view = approach(path, heading(0, 1), -0.42, [0.96, -4], -0.036)
    for (let frame = 0; frame < view.duration * 60; frame++) {
      const { point, yaw } = view.pose(frame / 60)
      if (point[1] <= plan.door[1]) assert.ok(Math.cos(yaw - heading(0, -1)) > 0.98)
    }
  }
})

test('manual starts clear the window and stool corners without a sudden turn', () => {
  for (const [start, yaw, end, focus] of [
    [[0.047, 2.214], -0.449, exit, [0.96, -4]],
    [[3.207, 0.662], Math.PI, exit, [0.96, -4]],
    [[5.791, 0.946], 0, exit, [0.96, -4]],
    [[4.502, 0.859], 0, seats[2], plan.seats[2].cup],
  ]) {
    const allowed = end === exit ? free : trayFree
    const path = walkingPath(start, end, allowed)
    assert.ok(path)
    for (let s = 0; s < path.length; s += 0.002) assert.ok(allowed(...path.at(s)))
    const shot = approach(path, yaw, 0, focus, -0.1, { carrying: end !== exit })
    let sweep = 0,
      previous = yaw
    for (let f = 1; f <= Math.ceil(shot.duration * 60); f++) {
      const pose = shot.pose(f / 60)
      const turn = Math.abs(previous - pose.yaw)
      assert.ok(turn * 60 < 2)
      sweep += turn
      previous = pose.yaw
    }
    assert.ok(sweep < Math.PI * 1.3)
  }
})

test('pastry side steps hold their tilt and ease to a stop without looking along the counter', () => {
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3
    const path = walkingPath(caseStop(i), caseStop(j), free)
    const yaw = facing(caseStop(i), [trayX(i), 3.82])
    const shot = approach(path, yaw, -0.32, [trayX(j), 3.82], -0.32, { sideStep: true })
    for (let f = 0; f <= 30; f++) {
      const p = shot.pose((shot.duration * f) / 30)
      assert.equal(p.pitch, -0.32)
      assert.ok(Math.abs(p.yaw - yaw) < 0.72)
    }
    assert.ok(shot.pose(0.01).walked < 0.001)
    assert.ok(path.length - shot.pose(shot.duration - 0.01).walked < 0.001)
  }
})

test('English has every label and tasting note, with the same drink IDs and order totals', () => {
  const original = getLanguage()
  const notifications = []
  setLanguage('zh')
  const unsubscribe = onLanguageChange(() => notifications.push(getLanguage()))
  try {
    const receipt = ticket(drinks[1].id, pastries[1].id)
    setLanguage('en')
    setLanguage('en')
    for (const item of [...drinks, ...pastries, ...plan.seats]) {
      assert.ok(item.en)
      assert.doesNotMatch(text(item.name, item.en), /\p{Script=Han}/u)
    }
    for (const [i, d] of drinks.entries()) {
      assert.ok(d.noteEn)
      assert.doesNotMatch(text(d.note, d.noteEn), /\p{Script=Han}/u)
      for (const saved of [d.id, d.en, d.name]) assert.equal(lastDrinkIndex(saved), i)
    }
    assert.deepEqual(receipt, ticket(drinks[1].id, pastries[1].id))
    setLanguage('zh')
    assert.deepEqual(notifications, ['en', 'zh'])
    assert.equal(text('拿铁', 'Latte'), '拿铁')
  } finally {
    unsubscribe()
    setLanguage(original)
  }
  for (const f of ['CoffeeMenu.jsx', 'cafe.js', 'drink.js']) {
    assert.doesNotMatch(
      readFileSync('web/lionheart/' + f, 'utf8'),
      /菜单价格|游戏里已经付款|不会真实扣款|IN GAME|PAID/,
    )
  }
})
