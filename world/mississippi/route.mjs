// Author a sidewalk route against the exact same static collisions as the web scene.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { district } from '../../web/mississippi/scene.js'
import { stops } from '../../web/mississippi/itinerary.js'
import { detail, map } from '../../web/mississippi/district.js'
import { sidewalk } from '../city/sidewalk.mjs'

const model = district(new T.Scene())
const route = [
  [-38, 336],
  [-38, 304],
  [-38, 268],
  [-37, 210],
  [-34, 175],
  [-37, 162],
  [-50, 152],
  [-51, 123],
  [-51, 63],
  [-50, 24],
  [-50, -5],
  [-50, -48],
  [-50, -57],
  [-50, -71],
  [-50, -114],
  [-49, -132],
  [-49, -221],
  [-48, -257],
  [-35, -269],
  [-34, -325],
  [-34, -365],
  [-34, -395],
  [-47, -396],
  [-48, -375],
  [-59, -375],
  [-69, -375],
  [-72, -385],
  [-72, -397],
  [-42, -396],
  [41, -394],
  [127, -392],
  [212, -392],
  [296, -391],
  [383, -390],
  [470, -390],
  [545, -390],
  [608, -391],
  [638, -391],
  [638, -350],
  [639, -278],
  [639, -253],
  [640, -175],
  [640, -134],
  [640, -98],
  [640, -41],
  [641, 15],
  [655, 17],
  [656, 29],
  [656, 48],
  [656, 88],
  [656, 150],
  [656, 178],
  [656, 218],
  [656, 277],
  [657, 297],
  [658, 314],
]
const { open } = model
const { pts, connect } = sidewalk(model, detail, route)
for (const { id, x, z } of stops) {
  if (!open(x, z) || !pts.some(([a, b]) => Math.hypot(a - x, b - z) < 16 && connect([x, z], [a, b])))
    console.warn('Check start', id)
}
console.log(
  pts.length,
  'points',
  Math.round(pts.slice(1).reduce((s, [x, z], i) => s + Math.hypot(x - pts[i][0], z - pts[i][1]), 0)),
  'm',
  map.origin,
)
writeFileSync(new URL('walk.json', import.meta.url), JSON.stringify(pts) + '\n')
