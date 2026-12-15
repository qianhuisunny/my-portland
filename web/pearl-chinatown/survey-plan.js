import { map, blocks, opening } from './district.js'
import { crosswalk } from '../city/pbot.js'

// North up, no camera foreshortening. Positions and picks use one uniform scale.
const left = -270,
  top = -12,
  px = 5,
  width = 760,
  height = 640
export const fromPlan = (u, v) => [left + (width * u) / px, top + (height * v) / px]
export const distance = ([x, z], [u, v]) => Math.hypot(u - x, v - z)
const project = ([x, z]) => [(x - left) * px, (z - top) * px]
export function onPlan(x, z) {
  return x >= left && x <= left + width / px && z >= top && z <= top + height / px
}
const section = (id) => map.sections.find((row) => row[0] === id)
const green = '#116552',
  red = '#b43b1b',
  ink = '#163b3c'

const powells = opening('powells', 'S')
const shack = opening('shake-shack', 'N')
const northEntry = opening('powells', 'N')

// Section through both bicycle parking polygons, at the middle of
// the north bay. It is narrower than Couch's curb-to-curb section.
export const clearLane = (() => {
  const { share, corral } = map.bikeBays
  const x = share[0]
  function edge([u, v, a, , d], side) {
    return [x, v + (x - u) * Math.tan(a) + (side * 0.5 * d) / Math.cos(a)]
  }
  return [edge(share, 1), edge(corral, -1)]
})()

function background(canvas) {
  const c = canvas.getContext('2d')
  c.setTransform(2, 0, 0, 2, 0, 0)
  c.fillStyle = '#ede9df'
  c.fillRect(0, 0, width, height)
  function fill(rings, color) {
    c.beginPath()
    for (const ring of rings) {
      c.moveTo(...project(ring[0]))
      for (const p of ring) c.lineTo(...project(p))
      c.closePath()
    }
    c.fillStyle = color
    c.fill('evenodd')
  }
  for (const polygon of map.asphalt) fill(polygon, '#9fafaf')
  for (const b of blocks)
    if (b.r >= left && b.l < left + width / px && b.b >= top && b.t < top + height / px)
      fill([b.ring], b.id >= 681305111 && b.id <= 681305114 ? '#f8f4e8' : '#d3cdc0')
  for (const p of map.podWalk) fill(p, '#dcd4c2')
  fill([map.plaza], '#e2decf')
  for (const [, , points] of map.rail) {
    c.beginPath()
    for (const p of points) c.lineTo(...project(p))
    c.lineWidth = 1.7
    c.strokeStyle = '#597479'
    c.stroke()
  }
  for (const [type, a, b] of map.cross) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    crosswalk(
      (x, z, r, w, d, s) => {
        c.save()
        c.translate(...project([x, z]))
        c.rotate(r)
        c.fillStyle = '#fffcf3'
        c.fillRect((-w * px) / 2, (s - d / 2) * px, w * px, d * px)
        c.restore()
      },
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, angle, distance(a, b), type],
    )
  }
  function label(text, p, size = 13, color = ink, angle = 0) {
    c.save()
    c.translate(...project(p))
    c.rotate(angle)
    c.font = 'bold ' + size + 'px Arial'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(text, 0, 0)
    c.restore()
  }
  for (const id of [138081, 138004, 114076, 138084, 138083]) {
    const [, , , , path] = section(id)
    c.beginPath()
    for (const p of path) c.lineTo(...project(p))
    c.setLineDash([8, 6])
    c.strokeStyle = '#fffff8'
    c.lineWidth = 1.7
    c.stroke()
    c.setLineDash([])
  }
  for (const id of [138081, 114076]) {
    for (const p of section(id)[4]) {
      c.beginPath()
      c.arc(...project(p), 4.4, 0, 2 * Math.PI)
      c.fillStyle = ink
      c.fill()
    }
  }
  const { share, corral } = map.bikeBays
  for (const [x, z, a, w, d, n] of [share, corral]) {
    c.save()
    c.translate(...project([x, z]))
    c.rotate(a)
    c.fillStyle = z === share[1] ? '#cc5327' : '#496261'
    c.fillRect((-w * px) / 2, (-d * px) / 2, w * px, d * px)
    c.fillStyle = '#fff6da'
    for (let i = 0; i < n; i++)
      c.fillRect(w * px * ((i + 0.5) / n - 0.5) - 0.5, -d * px * 0.35, 1, d * px * 0.7)
    c.restore()
  }
  span(c, ...clearLane, ink)
  label(distance(...clearLane).toFixed(1) + ' m', [-222.82, 12.1], 11)
  label('bluemercury', [-216, -5.31], 12)
  label('BIKETOWN', [-218, 3.78], 10, '#ae3919')
  label('Reformation', [-190, -5.31], 12)
  label(
    'NW Couch St   ·   ' + (Math.round(section(138004)[2] * 100) / 100).toFixed(2) + ' m',
    [-198.3, 10.4],
    12,
  )
  const [, start, end] = section(138004)[5][0]
  span(c, start, end, green)
  label(distance(start, end).toFixed(2) + ' m', [-181, 20.87], 13, green)
  label('NW 11th Ave   ·   ' + section(138081)[2].toFixed(2) + ' m', [-242, 52], 13, ink, -Math.PI / 2)
  label('NW 10th Ave   ·   ' + section(114076)[2].toFixed(2) + ' m', [-144, 53], 13, ink, -Math.PI / 2)
  label('W Burnside St   ·   ' + (section(138084)[2] + section(138083)[2]).toFixed(2) + ' m', [-204, 88])
  label('Powell’s', [-209, 41.5], 25)
  label('CITY  OF  BOOKS', [-209, 46.6], 11)
  label('1005 W Burnside St', [-209, 52], 12)
  // Keep the door marker on the facade and the label clear of the
  // southernmost curb width. Locations are the model's door bays.
  function entrance(name, textAt, from, door) {
    label(name, textAt, 12, red)
    c.beginPath()
    c.moveTo(...project(from))
    c.lineTo(...project(door))
    c.lineWidth = 1.6
    c.strokeStyle = red
    c.stroke()
    c.beginPath()
    c.arc(...project(door), 3, 0, 2 * Math.PI)
    c.fillStyle = red
    c.fill()
  }
  entrance('主入口', [-190, 75.4], [-185, 76.3], powells)
  entrance('Couch 入口', [-220, 24], [-222, 22.3], northEntry)
  label('Dr. Martens', [-134, 71])
  label('MadeHere', [-135, 31])
  label('Buffalo Exchange', [-221, 105], 10)
  label('Union Way', [-204, 107], 10)
  entrance('Shake Shack', [-192.6, 112.36], [-195.2, 110.45], shack)
  label('Pod Plaza', [-169.4, 108.4], 11)
  label('Sizzle Pie', [-137.8, 103.6], 11)
  for (const [, a, b] of section(114076)[5]) {
    span(c, a, b, green)
    label(distance(a, b).toFixed(2) + ' m', [Math.min(a[0], b[0]) - 7.6, (a[1] + b[1]) / 2], 14, green)
  }
  const [, a, b] = section(138084)[5][0]
  span(c, a, b, green)
  label(distance(a, b).toFixed(2) + ' m', [-192.4, 94.2], 13, green)
  span(c, [-266, 107], [-246, 107], ink)
  label('20 m', [-256, 103.5])
  label('N ↑', [-263, -5.5], 16)
}
function span(c, a, b, color) {
  const [x, z] = project(a),
    [u, v] = project(b)
  c.save()
  c.translate(x, z)
  c.rotate(Math.atan2(v - z, u - x))
  c.beginPath()
  c.moveTo(0, 0)
  const length = distance(a, b) * px
  c.lineTo(length, 0)
  for (const t of [0, length]) {
    c.moveTo(t, -6)
    c.lineTo(t, 6)
  }
  c.strokeStyle = color
  c.lineWidth = 2.7
  c.stroke()
  c.restore()
}

export function surveyPlan(dialog) {
  const canvas = dialog.querySelector('canvas'),
    result = dialog.querySelector('output')
  const base = document.createElement('canvas')
  base.width = canvas.width = width * 2
  base.height = canvas.height = height * 2
  const c = canvas.getContext('2d')
  let points = []
  function redraw(doorPair = false) {
    c.resetTransform()
    c.drawImage(base, 0, 0)
    c.scale(2, 2)
    if (points.length === 2) span(c, points[0], points[1], red)
    for (const p of points) {
      c.beginPath()
      c.arc(...project(p), 5, 0, Math.PI * 2)
      c.fillStyle = red
      c.fill()
      c.strokeStyle = '#fff'
      c.lineWidth = 2
      c.stroke()
    }
    result.value =
      points.length === 2
        ? doorPair
          ? '两入口直线相距约 ' + distance(...points).toFixed(1) + ' 米'
          : '直线距离 ' + distance(...points).toFixed(2) + ' 米'
        : points.length
          ? '点选终点'
          : '点选图上任意两点量距'
  }
  canvas.onclick = (e) => {
    const r = canvas.getBoundingClientRect()
    if (points.length === 2) points = []
    const point = fromPlan((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    points.push([powells, shack, northEntry].find((p) => distance(p, point) * px < 7) ?? point)
    redraw()
  }
  const reset = () => {
    points = []
    redraw()
  }
  dialog.querySelector('#clear-ruler').onclick = reset
  dialog.querySelector('#measure-doors').onclick = () => {
    points = [powells, shack]
    redraw(true)
  }
  let ready = false
  return () => {
    if (!ready) {
      background(base)
      ready = true
    }
    reset()
    dialog.showModal()
  }
}
