import { map, shops } from './district.js'
import { stops } from './itinerary.js'
import { trail } from './navigation.js'
import { paintTrail } from '../city/guide.js'

// Metres in the district's east/south plane. Both views keep north up.
const [west, north, east, south] = map.extent
const width = east - west,
  height = south - north
export const frame = [west, north, width, height]

function line(ctx, ring, ink, weight) {
  ctx.beginPath()
  for (const [x, z] of ring) ctx.lineTo(x, z)
  if (weight) {
    ctx.lineWidth = weight
    ctx.strokeStyle = ink
    ctx.stroke()
  } else {
    ctx.fillStyle = ink
    ctx.fill()
  }
}

function pin(ctx, x, z, r, ink, outline) {
  ctx.beginPath()
  ctx.arc(x, z, r, 0, Math.PI * 2)
  ctx.fillStyle = ink
  ctx.fill()
  if (outline) {
    ctx.strokeStyle = '#fffdf3'
    ctx.lineWidth = outline
    ctx.stroke()
  }
}

export function mapSheet() {
  const paper = document.createElement('canvas')
  paper.width = width
  paper.height = height
  const ctx = paper.getContext('2d')
  ctx.translate(-west, -north)
  ctx.fillStyle = '#e9e5d9'
  ctx.fillRect(...frame)
  for (const ring of map.greens) line(ctx, ring, '#b5cea0')
  for (const ring of map.water) line(ctx, ring, '#86b9c6')
  for (const [, , , , ring] of map.blocks) line(ctx, ring, '#fffdf4')
  for (const [name, lines] of Object.entries(map.roads)) {
    const main = /Broadway|Moody|Naito|Harbor|6th|Morrison|Harrison/.test(name)
    for (const path of lines) line(ctx, path, main ? '#91a9a0' : '#bbc8be', main ? 11 : 7)
  }
  for (const track of map.tracks) line(ctx, track, '#738880', 1.4)
  paintTrail(ctx, trail.path)
  for (const s of shops) pin(ctx, s.x, s.z, 2.1, '#145d53')
  return paper
}

export function miniMap(canvas, sheet, { x, z }, yaw, journey) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(2, 0, 0, 2, 144, 144)
  ctx.fillStyle = '#e9e5d9'
  ctx.fillRect(-72, -72, 144, 144)
  ctx.drawImage(sheet, x - west - 72, z - north - 72, 144, 144, -72, -72, 144, 144)
  for (const s of stops) pin(ctx, s.x - x, s.z - z, 4, '#bc5226', 1.7)
  journey?.draw(canvas, { x, z }, yaw)
  ctx.rotate(-yaw)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, 40, -2.14, -1)
  ctx.fillStyle = '#145d5338'
  ctx.fill()
  const pointer = [
    [0, -13],
    [9, 8],
    [0, 5],
    [-9, 8],
    [0, -13],
  ]
  line(ctx, pointer, '#fffdf3', 4)
  line(ctx, pointer, '#124e47')
}

const labels = [
  ['Pioneer', -875, -1480],
  ['PSU', -865, -252],
  ['RiverPlace', 312, -865],
  ['South Waterfront', -847, 1070],
]

// Fan apart neighbouring stops on the overview only. Clicks use these same
// displayed centres, while the mini-map and walk always use the original pins.
export const markers = []
for (const stop of stops) {
  let marker = stop
  search: for (let r = 0; r <= 500; r += 50) {
    for (let i = 0; i < 16; i++) {
      const x = stop.x + r * Math.cos((i * Math.PI) / 8)
      const z = stop.z + r * Math.sin((i * Math.PI) / 8)
      if (x < west + 90 || x > east - 90 || z < north + 90 || z > south - 90) continue
      const onText = labels.some(
        ([name, a, b]) => x > a - 100 && x < a + name.length * 59 + 90 && Math.abs(z - b) < 145,
      )
      if (onText) continue
      if (markers.some((m) => Math.hypot(m.x - x, m.z - z) < 174)) continue
      marker = { id: stop.id, x, z }
      break search
    }
  }
  markers.push(marker)
}

export function fullMap(canvas, sheet, pos, seen) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(1, 0, 0, 1, -west, -north)
  ctx.drawImage(sheet, ...frame)
  ctx.lineCap = ctx.lineJoin = 'round'
  line(ctx, trail.path, '#fffdf3', 48)
  line(ctx, trail.path, '#d46f26', 29)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = 'bold 102px Arial'
  ctx.lineWidth = 32
  ctx.strokeStyle = '#fffdf3'
  ctx.fillStyle = '#153f3b'
  for (const [name, x, z] of labels) {
    ctx.strokeText(name, x, z)
    ctx.fillText(name, x, z)
  }
  for (const [i, s] of markers.entries()) {
    const { x, z } = stops[i]
    if (s.x !== x || s.z !== z) {
      line(
        ctx,
        [
          [x, z],
          [s.x, s.z],
        ],
        '#83664d',
        10,
      )
      pin(ctx, x, z, 16, '#83664d')
    }
  }
  ctx.textAlign = 'center'
  ctx.font = 'bold 81px Arial'
  for (const [i, s] of markers.entries()) {
    pin(ctx, s.x, s.z, 76, seen.has(s.id) ? '#205b50' : '#b55328', 10)
    ctx.fillStyle = '#fffdf3'
    ctx.fillText(i + 1, s.x, s.z + 5)
  }
  // Keep the current stop number visible even when starting exactly on it.
  // Pioneer and the courthouse are just across Sixth from one another.
  let here = -1,
    best = 60
  for (const [i, s] of stops.entries()) {
    const distance = Math.hypot(pos.x - s.x, pos.z - s.z)
    if (distance < best) {
      here = i
      best = distance
    }
  }
  if (here >= 0) pin(ctx, markers[here].x + 58, markers[here].z - 58, 31, '#117dbe', 9)
  else pin(ctx, pos.x, pos.z, 31, '#117dbe', 9)
}
