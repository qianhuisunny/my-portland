import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { places } from '../world/pearl-chinatown/places.js'
import { streetFurniture } from '../world/pearl-chinatown/furniture.js'
import { ROAD, WALK } from '../web/terrain.js'
import {
  along,
  map,
  collision,
  inPlaza,
  opening,
  rise,
  storefrontView,
  windows,
} from '../web/pearl-chinatown/district.js'
import { clearLane, distance } from '../web/pearl-chinatown/survey-plan.js'
import { buildGround } from '../web/pearl-chinatown/ground.js'
import { cycle, lanePosition, motorTraffic, phase, scrambleStart } from '../web/pearl-chinatown/flow.js'
import { neighbours, walkers } from '../web/pearl-chinatown/footfall.js'
import { services } from '../web/pearl-chinatown/streetcar.js'
import { signalAt } from '../web/pearl-chinatown/signals.js'

const { terrain, open } = collision()
buildGround(new T.Scene(), terrain)

test('Couch keeps both curb profiles, the tree line, the station and a narrower shared travel lane', () => {
  const { share, corral, racks } = map.bikeBays
  assert.equal(share[5], 18)
  assert.equal(racks.length, 12)
  assert.equal(corral[5], racks.length)
  assert.ok(!open(...share))
  for (const p of racks) assert.ok(!open(...p))
  const [, , length, , , samples] = map.sections.find(([id]) => id === 138004)
  assert.equal(length, 78.175)
  assert.deepEqual(
    samples.map(([, a, b]) => +distance(a, b).toFixed(2)),
    [11.02, 11],
  )
  assert.ok(Math.abs(distance(...clearLane) - 6.12) < 0.01)
  const trees = map.trees.filter(([x, z, , d]) => d && x > -231 && x < -164 && z > 0 && z < 19)
  assert.equal(trees.filter(([, z]) => z < 11).length, 7)
  assert.equal(trees.filter(([, z]) => z > 11).length, 2)
  for (const [x, z] of trees) assert.ok(!open(x, z))
  for (const stop of ['couch', 'biketown']) {
    const [x, z] = places.find((p) => p.id === stop).view
    assert.ok(open(x, z) && terrain.height(x, z) === WALK)
  }
  // Holding W from the station should follow the shopfronts instead
  // of running into a tree, docking post, or a standing bystander.
  const [startX, startZ, dx, dz] = places.find((p) => p.id === 'biketown').view
  const waiting = neighbours().filter((p) => p.points.length === 1)
  for (let x = startX; x < -173; x += 0.2) {
    const z = startZ + ((x - startX) * dz) / dx
    assert.ok(open(x, z) && terrain.height(x, z) === WALK)
    for (const person of waiting) assert.ok(distance([x, z], person.points[0]) > 0.8)
  }
  for (let x = -229; x < -173; x += 0.25) {
    for (const s of [-1, 1]) {
      const { z } = lanePosition('Couch', x, 1.39 * s)
      assert.ok(open(x, z) && terrain.height(x, z) === ROAD)
    }
  }
})

test('A street crossing, the reclaimed slip lane and a straight line between two doors are different measurements', () => {
  const [, a, b] = map.sections.find(([id]) => id === 138084)[5][0]
  assert.equal(distance(a, b).toFixed(2), '13.37')
  assert.equal(distance(opening('powells', 'S'), opening('shake-shack', 'N')).toFixed(1), '33.7')
  assert.ok(distance(opening('powells', 'N'), [-224.876, 19.729]) < 0.01)
  const [px, pz, dx, dz] = places.find((p) => p.id === 'burnside').view
  assert.ok(open(px, pz) && terrain.height(px, pz) === WALK)
  assert.ok(distance([px, pz], opening('powells', 'S')) < 3)
  const storefront = windows.find((o) => o.shop.id === 'shake-shack' && o.side === 'N')
  assert.ok(Math.abs(px + (dx * (storefront.z - pz)) / dz - storefront.x) < 0.1)
  const pizza = windows.find((o) => o.shop.id === 'sizzle-pie')
  const view = storefrontView(pizza, open, (x, z) => rise(x, z) + terrain.height(x, z))
  assert.ok(view && distance(view, [pizza.x, pizza.z]) > 15)
  const front = windows.find((o) => o.shop.id === 'shake-shack' && o.side === 'N')
  const [x, z] = storefrontView(front, open, (x, z) => rise(x, z) + terrain.height(x, z))
  assert.ok(inPlaza(x, z) && terrain.height(x, z) === ROAD)
  assert.ok(open(x, z) && !inPlaza(...map.pod))
  assert.ok(z - lanePosition('Burnside', x, 4.59).z > 2.5)
  for (const [kind, x, z] of streetFurniture) {
    if (kind === 'public') assert.ok(inPlaza(x, z))
    if (kind === 'shackPole' || kind === 'public') assert.ok(!open(x, z))
  }
  // A broad horizontal lane must not absorb the sloping curb at the plaza.
  for (const lane of [-4.59, -1.56, 1.56, 4.59]) {
    for (let x = -238; x < -150; x += 0.5) {
      const { z, a } = lanePosition('Burnside', x, lane)
      for (const offset of [-0.79, 0.79]) {
        const p = along(x, z, a, 0, offset)
        assert.ok(open(...p) && terrain.height(...p) < 0.08)
      }
    }
  }
})

test('Pedestrians continue beyond the light and the full diagonal crossing has an all-red phase', () => {
  const actors = neighbours()
  assert.equal(map.corners.filter(([x, z]) => signalAt(x, z)).length, 12)
  assert.ok(actors.filter((p) => p.seat).length >= 8)
  assert.ok(actors.some((p) => p.style === 'umbrella'))
  assert.equal(phase(25, true, true), 'green')
  assert.equal(phase(9, false, true), 'green')
  for (const actor of actors) {
    if (actor.seat) continue
    if (actor.waitFor) {
      assert.ok(actor.points.length > actor.crossing.length)
      if (actor.waitFor === 'scramble') {
        assert.ok(-actor.offset >= scrambleStart && -actor.offset + actor.travel < cycle)
      }
    }
    for (const [i, [x, z]] of actor.points.entries()) {
      const [u, v] = actor.points[i - 1] ?? [x, z]
      const steps = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) * 10))
      for (let k = 0; k <= steps; k++)
        assert.ok(open(x + ((u - x) * k) / steps, z + ((v - z) * k) / steps), actor.style)
    }
  }
  const trams = services(),
    cars = motorTraffic(),
    crowd = walkers()
  const busy = (x, z) => trams.some((t) => t.contains(x, z)) || cars.occupied(x, z)
  let diagonals = 0,
    stops = 0,
    running = 0
  // Both directions use the same crosswalks. Check the return trip too.
  for (let i = 0; i < 2 * cycle * 20; i++) {
    const time = i / 20
    for (const t of trams) t.step(0.05, 999, 999, time, cars.cars)
    cars.step(0.05, time, 999, 999, trams)
    const diagonal = time % cycle >= scrambleStart
    if (diagonal) {
      assert.equal(phase(time, true, true), 'red')
      assert.equal(phase(time, false, true), 'red')
    }
    for (const car of cars.cars) {
      if (car.v < 0.01) stops++
      if (car.v > 4) running++
      if (diagonal && car.street === 'Couch') assert.ok(Math.abs(car.x + 239.624) > 7.35)
      assert.ok(trams.every((t) => Math.abs(t.x - car.x) >= 3.6 || Math.abs(t.z - car.z) >= 11.5))
    }
    if (i % 2) continue
    const people = crowd(time, 0.1, -195, 61, open, terrain.height, busy)
    for (const p of people) {
      assert.ok(!busy(p.x, p.z), 'person ' + p.id + ' at ' + time)
      if (!p.seat) assert.ok(open(p.x, p.z))
      if (p.waitFor === 'scramble' && Math.abs(p.x + 239.6) < 3.72 && Math.abs(p.z - 12.3) < 3.7) {
        diagonals++
        assert.ok(diagonal)
      }
    }
  }
  assert.ok(stops && running && diagonals)
})

test('A car yields ahead of its bumper, clears a pedestrian beside it, and never covers a map jump', () => {
  const traffic = motorTraffic()
  const car = traffic.cars.find((c) => c.street === 'Couch' && c.x === -207)
  const [x, z] = along(car.x, car.z, car.a, 9)
  for (let i = 1; i < 65; i++) {
    traffic.step(0.05, i * 0.05, x, z)
    assert.ok(!traffic.occupied(x, z))
  }
  assert.ok(car.v < 0.1 && Math.abs(x - car.x) > 3)
  const beside = along(car.x, car.z, car.a, 1, 1.34)
  const at = car.x
  for (let i = 0; i < 47; i++) traffic.step(0.05, 4 + i * 0.05, ...beside)
  assert.ok(Math.abs(car.x - at) > 3)
  const landed = [car.x, car.z]
  assert.ok(traffic.occupied(...landed))
  traffic.step(0.05, 7, ...landed)
  assert.ok(!traffic.occupied(...landed))
})
