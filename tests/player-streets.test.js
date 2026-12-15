import { collision, map } from '../web/pearl-chinatown/district.js'
import { navigation, district } from '../web/nw23/map.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { movement, walkInput } from '../web/player/movement.js'
import * as T from 'three'
import { buildGround } from '../web/pearl-chinatown/ground.js'

test('Pearl and NW 23rd register actual parked vehicles for steering, never every rectangular wall', () => {
  const pearl = collision()
  const nw = navigation()
  for (const [terrain, cars] of [
    [pearl.terrain, map.cars],
    [nw.map, district.cars],
  ]) {
    assert.ok(cars.length > 0)
    for (const [x, z] of cars) assert.ok(terrain.blocked(x, z) && terrain.avoidable(x, z))
    terrain.rect(9000, 9000, 0, 30, 0.12)
    assert.ok(terrain.blocked(9000, 9000) && !terrain.avoidable(9000, 9000))
  }
})

test('on Couch near Powell’s a continuous Shift + W passes the parked car and resumes the street bearing', () => {
  const { terrain, open } = collision()
  buildGround(new T.Scene(), terrain)
  const pos = { x: -179.24633, z: 7.27125 }
  const motion = movement(pos, { terrain, open })
  const input = walkInput(new Set(['w', 'shift']))
  for (let i = 0; i < 90; i++) {
    motion.move(1 / 30, 1.596389, input)
    assert.ok(open(pos.x, pos.z))
    if (i === 17) assert.ok(pos.z > 7.56)
  }
  assert.ok(pos.x < -197 && pos.z > 8.15 && pos.z < 8.68)
})
