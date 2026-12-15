import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guidedWalk, measure } from '../web/city/guide.js'
import { ground } from '../web/terrain.js'
import * as locomotion from '../web/player/movement.js'

test('G can take over a held W. Looking around does not steer it until a fresh input', () => {
  const { pos, motion, advance } = walk()
  advance(w, 0.3)
  motion.toggle(0, new Set(w))
  advance(w, 0.2, Math.PI / 2)
  advance([], 1, Math.PI / 2)
  assert.ok(motion.cruising && Math.abs(pos.x) < 0.01 && pos.z < -3.8)
  advance(w, 0.2, Math.PI / 2)
  assert.ok(!motion.cruising && pos.x < -0.14)
})

test('the guide checks the entire length of a sprint step and can wait for cross traffic', () => {
  const pos = { x: 0, z: 0 }
  const line = {
    ...measure([
      [0, 0],
      [1, 0],
      [3, 0],
    ]),
    oneWay: true,
  }
  const gap = (x) => x > 0.17 && x < 0.31
  let car = true
  const guide = guidedWalk(
    pos,
    (x) => !gap(x - 1),
    (x) => car && gap(x),
    line,
  )
  assert.ok(guide.start())
  const frame = guide.move(0.45)
  assert.ok(guide.active && frame.traveled < 0.17)
  car = false
  guide.move(1.75)
  assert.ok(pos.x > 1 && pos.x <= 1.17 && !guide.active)
})

test('guides accelerate through the same sprint range and brake when Shift is released', () => {
  const { motion } = walk()
  const pace = (fast) => motion.guidedDistance(1 / 30, fast, 1.6) * 30
  assert.ok(pace(false) < 1)
  for (let j = 0; j < 8; j++) pace(false)
  assert.ok(Math.abs(pace(false) - 1.6) < 0.001)
  assert.ok(pace(true) < 2.2)
  for (let j = 0; j < 12; j++) pace(true)
  assert.ok(Math.abs(pace(true) - 6.8) < 0.001)
  assert.ok(pace(false) > 4)
  for (let j = 0; j < 6; j++) pace(false)
  assert.ok(Math.abs(pace(false) - 1.6) < 0.001)
  motion.reset()
  assert.ok(pace(true) < 1)
})

test('cruising stops on a nearly head-on wall even on a skew street grid', () => {
  const { motion, advance, pos } = walk({ open: (_x, z) => z > -2 })
  motion.toggle(-0.042)
  advance([], 2, -0.042)
  assert.ok(!motion.cruising)
  const last = pos.x
  advance([], 1, -0.042)
  assert.equal(pos.x, last)
  advance(w, 0.35, -Math.PI / 2)
  assert.ok(pos.x > last + 0.49)
})

const w = ['w'],
  run = ['shift', 'w']

function walk({
  pos = { x: 0, z: 0 },
  terrain = ground(),
  open = (x, z) => !terrain.blocked(x, z),
  onWalk,
  report,
} = {}) {
  const motion = locomotion.movement(pos, { open, terrain, onWalk, report })
  function advance(keys, seconds, yaw = 0, pace = 'street', hz = 60) {
    const input = locomotion.walkInput(new Set(keys))
    let travelled = 0
    for (let i = 0; i < Math.round(seconds * hz); i++) {
      travelled += motion.move(1 / hz, yaw, input, pace)
      assert.ok(open(pos.x, pos.z), 'A movement substep crossed into a collider')
    }
    return travelled
  }
  return { pos, motion, advance }
}

test('fast walking has a short first step, covers the street promptly and comes to rest', () => {
  const { pos, advance } = walk()
  const first = advance(w, 0.05)
  assert.ok(first > 0.004 && first < 0.085)
  advance(w, 0.45)
  const cruise = advance(w, 1)
  assert.ok(cruise > 2.65 && cruise < 3.15)
  assert.equal(pos.x, 0)
  const brake = advance([], 0.3)
  assert.ok(brake > 0 && brake < 0.18)
  assert.equal(advance([], 1), 0)
})

test('Shift with forward input accelerates to a sprint without a diagonal speed bonus', () => {
  const a = walk(),
    b = walk()
  assert.ok(a.advance(run, 0.1) < 0.23)
  a.advance(run, 0.9)
  const speed = a.advance(run, 1)
  assert.ok(speed > 6.2 && speed < 7.6)
  const diagonal = [...run, 'd']
  b.advance(diagonal, 1)
  assert.ok(Math.abs(b.advance(diagonal, 1) - speed) < 0.01)
  assert.ok(Math.abs(b.pos.x + b.pos.z) < 0.005)
  assert.ok(a.advance([], 0.4) < 0.75)
  assert.equal(a.advance([], 0.3), 0)
  assert.ok(walk().advance(['shift', 's'], 1) < 2.7)
  assert.ok(walk().advance(['shift', 'a'], 1) < 3.2)
})

test('frame rate, turning and releasing Shift preserve control without snapping or drifting', () => {
  const tracks = [15, 30, 60, 120].map((hz) => {
    const a = walk()
    a.advance(run, 1, Math.PI / 2, 'street', hz)
    assert.ok(Math.abs(a.pos.z) < 0.0001 && a.pos.x < -4.6)
    const before = a.pos.x
    a.advance(w, 0.2, 0, 'street', hz)
    assert.ok(a.pos.x < before && a.pos.z < -0.08)
    a.advance([], 0.4, 0, 'street', hz)
    return [a.pos.x, a.pos.z]
  })
  for (const [x, z] of tracks) assert.ok(Math.hypot(tracks[0][0] - x, tracks[0][1] - z) < 0.05)
})

test('a sprint cannot tunnel through a thin barrier or accumulate speed against it', () => {
  let barrier = true
  const a = walk({ open: (_x, z) => !barrier || Math.abs(z + 2.25) > 0.051 })
  a.advance(run, 1, 0, 'street', 15)
  assert.ok(a.pos.z > -2.2 && a.pos.z < -2.09)
  assert.equal(a.advance(run, 0.2), 0)
  barrier = false
  assert.ok(a.advance(run, 0.05) < 0.09)
})

test('a diagonal input slides along a solid wall and a straight input never invents a detour', () => {
  const a = walk({ open: (_x, z) => z > -1.5 })
  a.advance(run, 1)
  assert.equal(a.pos.x, 0)
  a.advance([...run, 'd'], 1)
  assert.ok(a.pos.x > 3 && a.pos.z >= -1.5)
})

test('indoors and while carrying a tray Shift never causes a sprint, and reset kills residual speed', () => {
  const a = walk()
  a.advance(run, 1)
  a.motion.reset()
  assert.equal(a.advance([], 1), 0)
  const pace = a.advance(run, 1, 0, 'inside')
  assert.ok(pace > 1.45 && pace < 2.1)
  const tray = a.advance(run, 1, 0, 'carry')
  assert.ok(tray > 1.1 && tray < 1.55)
})

test('G keeps the walking bearing through free look, cancels on steering, a blocked path or reset', () => {
  const states = []
  const { pos, motion, advance } = walk({ report: (state) => states.push(state) })
  motion.toggle(0)
  advance([], 1, Math.PI / 2)
  assert.ok(pos.z < -2 && Math.abs(pos.x) < 0.001)
  const z = pos.z
  advance(['shift'], 1, Math.PI / 2)
  assert.ok(pos.z < z - 5.3)
  advance(['a'], 0.4)
  assert.ok(!motion.cruising)
  assert.deepEqual(states, [true, false])
  motion.toggle(-1)
  motion.reset()
  assert.ok(!motion.cruising)
  assert.equal(advance([], 0.3), 0)
  const edge = walk({ open: (_x, z) => z > -1 })
  edge.motion.toggle(0)
  edge.advance([], 1)
  assert.ok(!edge.motion.cruising)
})

test('G toggles off promptly, without disturbing the cafe action shortcuts', () => {
  const a = walk()
  a.motion.toggle(0.5)
  a.advance([], 0.4)
  a.motion.toggle(0.5)
  assert.ok(!a.motion.cruising)
  assert.ok(a.advance(['e', 'f', 'r', 'x'], 0.5) < 0.19)
})

test('a parked car triggers an early, one-sided sidestep and then parallel travel at walk and sprint', () => {
  for (const [keys, hz] of [
    [w, 60],
    [run, 15],
    [run, 60],
  ]) {
    const terrain = ground()
    terrain.car(0.48, -7, Math.PI / 2)
    const a = walk({ terrain })
    let largest = 0,
      early = false
    for (let i = 0; i < 6 * hz && a.pos.z > -13; i++) {
      const x = a.pos.x
      a.advance(keys, 1 / hz, 0, 'street', hz)
      if (a.pos.z > -3.8 && a.pos.x < -0.1) early = true
      assert.ok(a.pos.x <= 0.001 && a.pos.x <= x + 0.001)
      largest = Math.max(largest, Math.abs(a.pos.x - x) * hz)
    }
    assert.ok(early && a.pos.z <= -13)
    assert.ok(a.pos.x < -0.73 && a.pos.x > -1.5 && largest < 3.8)
    const x = a.pos.x
    a.advance(keys, 0.5)
    assert.ok(Math.abs(a.pos.x - x) < 0.005)
  }
})

test('a footpath edge rules out a shorter diversion through traffic', () => {
  const terrain = ground()
  terrain.car(-0.17, -7, Math.PI / 2)
  const a = walk({ terrain, onWalk: (x) => x < 0.45 })
  a.advance(run, 2.5)
  assert.ok(a.pos.z < -12 && a.pos.x < -1.37)
})

test('a pole can be passed but the assistant never forces a player through a tight gap', () => {
  const terrain = ground()
  terrain.post(-0.1, -3, 0.1)
  const a = walk({ terrain })
  a.advance(w, 2)
  assert.ok(a.pos.x > 0.28 && a.pos.x < 0.92 && a.pos.z < -4)
  const b = walk({ terrain, open: (x, z) => Math.abs(x) < 0.24 && !terrain.blocked(x, z) })
  b.advance(run, 2)
  assert.ok(b.pos.z > -2.72 && Math.abs(b.pos.x) < 0.003)
})
