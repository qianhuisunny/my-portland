import { blocks, district, shops } from './map.js'
import { crosswalk } from './pavement.js'

const ink = '#1b433d'
const route = '#cd6027'
const shapes = new WeakMap()

// Cache planar paths, retain holes (blocks and refuge islands) and never
// stroke a centreline to approximate the width of a street.
function shape(points) {
  if (!shapes.has(points)) {
    const path = new Path2D()
    const rings = typeof points[0][0] === 'number' ? [points] : points
    for (const ring of rings) {
      path.moveTo(...ring[0])
      for (let i = 1; i < ring.length; i++) path.lineTo(...ring[i])
    }
    shapes.set(points, path)
  }
  return shapes.get(points)
}

function base(ctx, x, z, detailed) {
  const fill = (path, c) => {
    ctx.fillStyle = c
    ctx.fill(shape(path), 'evenodd')
  }
  const line = (path, c, w) => {
    ctx.lineWidth = w
    ctx.strokeStyle = c
    ctx.lineJoin = 'round'
    ctx.stroke(shape(path))
  }
  if (detailed) {
    for (const g of district.walk) fill(g, '#f5ead1')
    for (const [, , , , pieces] of district.ramps) for (const p of pieces) fill(p, '#f5ead1')
    for (const g of district.parking) fill(g, '#d7d8c8')
  }
  for (const p of district.asphalt) fill(p, detailed ? '#9faeaa' : '#fffdf6')
  for (const b of blocks)
    if (Math.abs(b.x - x) < 152 && Math.abs(b.z - z) < 145) fill(b.ring, b.retail ? '#94ac9a' : '#c3c8b9')
  if (detailed) {
    for (const p of district.curbs) line(p, '#788f86', 0.22)
    for (const p of district.tracks) line(p, '#727c78', 0.45)
    for (const b of district.bars)
      if (Math.abs(b[0] - x) < 125 && Math.abs(b[1] - z) < 96)
        crosswalk((u, v, a, w, d, off, c) => {
          ctx.save()
          ctx.translate(u, v)
          ctx.rotate(a)
          ctx.fillStyle = c === 0x5eaa83 ? '#347563' : '#fcf9eb'
          ctx.fillRect(-w / 2, off - d / 2, w, d)
          ctx.restore()
        }, b)
    ctx.fillStyle = '#749162'
    for (const [u, v] of district.trees)
      if (Math.abs(u - x) < 125 && Math.abs(v - z) < 95) {
        ctx.beginPath()
        ctx.arc(u, v, 0.85, 0, 2 * Math.PI)
        ctx.fill()
      }
  }
  line(district.route, route, detailed ? 0.83 : 2.3)
}

export const miniSpan = 124
export function paint(map, pos, yaw, journey) {
  const ctx = map.getContext('2d')
  const w = map.width
  ctx.save()
  ctx.fillStyle = '#ece6d6'
  ctx.fillRect(0, 0, w, w)
  ctx.translate(w / 2, w / 2)
  ctx.scale(w / miniSpan, w / miniSpan)
  ctx.translate(-pos.x, -pos.z)
  base(ctx, pos.x, pos.z, false)
  ctx.fillStyle = '#31675d'
  for (const {x,z} of shops) {
    if (Math.abs(x-pos.x)>miniSpan/2 || Math.abs(z-pos.z)>miniSpan/2) continue
    ctx.beginPath()
    ctx.arc(x,z,1.5,0,2*Math.PI)
    ctx.fill()
  }
  journey?.draw(map, pos, yaw, miniSpan)
  ctx.translate(pos.x, pos.z)
  ctx.rotate(-yaw)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(0, 0, 6.34, 0, 2 * Math.PI)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.moveTo(0, -5.5)
  ctx.lineTo(4.69, 4)
  ctx.lineTo(0, 2)
  ctx.lineTo(-4.69, 4)
  ctx.fill()
  ctx.restore()
  scaleBar(ctx, w, w, w / miniSpan, 20, map.clientWidth < 110 ? 2.9 : 2)
}

// CSS pixels in both axes. Keep the ruler, the click conversion and the
// drawing on the same transform even at fractional zoom or after rotation.
export function framing(width, height, start, end, close) {
  const x = close ? start.x : (start.x + end.x) / 2
  const z = close ? start.z : (start.z + end.z) / 2
  // Give each 10 m increment an integral CSS pixel width. A click is
  // quantized to CSS pixels by some browsers even on a high-DPI screen.
  const fit = close ? Math.min(width / 54, height / 44) : Math.min(width / 83, height / 121)
  const scale = Math.max(0.1, Math.round(fit * 10) / 10)
  return {
    x,
    z,
    scale,
    screen: (u, v) => [width / 2 + (u - x) * scale, height / 2 + (v - z) * scale],
    meters: (i, j) => [x + (i - width / 2) / scale, z + (j - height / 2) / scale],
  }
}

function scaleBar(ctx, w, h, ratio, meters, unit = 1) {
  const length = (meters * ratio) / unit
  ctx.save()
  ctx.scale(unit, unit)
  ctx.translate(w / unit - length - 46, h / unit - 23)
  ctx.fillStyle = '#fffaf0ec'
  ctx.beginPath()
  ctx.roundRect(0, 0, length + 40, 18, 5)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.fillRect(5, 10, length, 1.5)
  for (const t of [0, 0.5, 1]) ctx.fillRect(5 + t * length - 0.65, 6, 1.3, 5.5)
  ctx.font = 'bold 10.5px system-ui'
  ctx.textAlign = 'left'
  ctx.fillText(meters + ' m', length + 9, 12.6)
  ctx.restore()
}

export function drawPlan(canvas, start, end, close, picks) {
  const { width: w, height: h } = canvas.getBoundingClientRect()
  if (!w || !h) return
  const ratio = Math.min(3, Math.max(1.5, devicePixelRatio))
  canvas.width = Math.round(w * ratio)
  canvas.height = Math.round(h * ratio)
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / w, canvas.height / h)
  ctx.fillStyle = '#e6e2ce'
  ctx.fillRect(0, 0, w, h)
  const { x, z, scale, screen } = framing(w, h, start, end, close)
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.scale(scale, scale)
  ctx.translate(-x, -z)
  base(ctx, x, z, true)
  ctx.strokeStyle = ink
  ctx.lineWidth = 1.35 / scale
  ctx.setLineDash([3 / scale, 3 / scale])
  for (const [, , pts] of district.legs) ctx.stroke(shape(pts))
  ctx.restore()
  function point(u, v, color, r) {
    ctx.beginPath()
    ctx.arc(u, v, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.lineWidth = 1.75
    ctx.strokeStyle = '#fffbf1'
    ctx.stroke()
  }
  function label(text, u, v) {
    ctx.font = '600 12px system-ui'
    const length = ctx.measureText(text).width
    const left = Math.max(6, Math.min(w - length - 19, u - length / 2 - 7))
    ctx.fillStyle = '#fffaf0f2'
    ctx.beginPath()
    ctx.roundRect(left, v - 10, length + 14, 21, 5)
    ctx.fill()
    ctx.fillStyle = ink
    ctx.fillText(text, left + 7, v + 4)
  }
  for (const stop of close ? [start] : [start, end]) {
    const [u, v] = screen(stop.x, stop.z)
    label(stop.name, u - Math.min(94, w * 0.31), v)
    point(u, v, ink, 4.7)
  }
  ctx.fillStyle = ink
  ctx.font = 'bold 12px Georgia'
  ctx.fillText('N', w - 22, 20)
  ctx.beginPath()
  ctx.moveTo(w - 17, 24)
  ctx.lineTo(w - 12, 38)
  ctx.lineTo(w - 17, 34)
  ctx.lineTo(w - 22, 38)
  ctx.fill()
  scaleBar(ctx, w, h, scale, close ? 10 : 20)
  if (picks.length) {
    ctx.beginPath()
    for (const p of picks) ctx.lineTo(...screen(...p))
    ctx.strokeStyle = '#fffaf0'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.strokeStyle = '#922944'
    ctx.lineWidth = 2
    ctx.stroke()
    for (const p of picks) point(...screen(...p), '#922944', 4.8)
  }
}
