import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { city } from '../web/model.js'
import { stops, WALK, ROAD, PLATFORM } from '../web/terrain.js'
import detail from '../world/detail.json' with { type: 'json' }

const labels = new Set()
const scene = new T.Scene()
const terrain = city(scene, { add: (name) => labels.add(name), finish() {} })
function equalHeight(x, z, y) {
  const actual = terrain.height(x, z)
  assert.ok(Math.abs(actual - y) < 0.001, `(${x}, ${z}) expected ${y}, found ${actual}`)
}

test('all three quick starts land on the intended surface clear of obstacles', () => {
  for (const [key, y] of [
    ['watson', WALK],
    ['max', PLATFORM],
    ['plaza', ROAD],
  ]) {
    const [x, z] = stops[key]
    equalHeight(x, z, y)
    assert.ok(!terrain.blocked(x, z), key)
  }
})

test('Watson and 1st have a reachable crossing and a graded curb ramp', () => {
  equalHeight(64.33, -45.96, ROAD)
  equalHeight(63.07, -37.37, ROAD)
  const [x, z, u, v] = detail.ramp.find(([a, b]) => Math.hypot(a - 67.36, b + 36.63) < 0.25)
  const heights = [0.1, 0.7, 1.4].map((t) => terrain.height(x + t * u, z + t * v))
  assert.ok(ROAD < heights[0] && heights[0] < heights[1] && heights[1] < heights[2] && heights[2] < WALK)
  assert.ok(labels.has('1st St') && labels.has('Watson Ave'))
  assert.ok(terrain.blocked(73, -44.7))
})

test('rail stations, signs and parking geometry survive regeneration', () => {
  assert.ok(labels.has('Beaverton Central') && labels.has('Beaverton Transit Center'))
  assert.ok(labels.size <= 128)
  assert.ok(detail.stall.some(([x, z]) => x > 575 && x < 660 && z > -570 && z < -410))
  for (const mesh of scene.children) {
    mesh.geometry.computeBoundingBox()
    assert.ok(mesh.geometry.boundingBox.min.toArray().every(Number.isFinite))
  }
})

import { views, inSample } from '../web/watson/area.js'
import layout from '../world/watson/facades.json' with { type: 'json' }
import { readFileSync } from 'node:fs'

test('Watson sample cameras are clear of props and restricted to the intended block', () => {
  for (const [x, z] of views) {
    assert.ok(inSample({ x, z }))
    assert.ok(!terrain.blocked(x, z))
    assert.ok(!layout.trees.some(([a, b]) => Math.hypot(x - a, z - b) < 0.48))
  }
  for (const [x, z] of [stops.max, stops.plaza]) assert.ok(!inSample({ x, z }))
  assert.equal(inSample(null), false)
})

test('Watson bake and generated shop geometry have valid dimensions', () => {
  const png = readFileSync('world/watson/light.png')
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.equal(png.readUInt32BE(16), 512)
  assert.equal(png.readUInt32BE(20), 512)
  assert.ok(layout.windows.length && layout.boxes.length && layout.lamps.length)
  for (const part of layout.boxes) {
    assert.ok(part.slice(0, 7).every(Number.isFinite))
    assert.ok(part.slice(3, 6).every((n) => n > 0))
    assert.match(part[7], /^#[0-9a-f]{6}$/i)
  }
})
