import { map, shops } from './district.js'
import { stops } from './itinerary.js'
import { paintTrail } from '../city/guide.js'
import { trail } from './navigation.js'

export const frame = [-125, -469, 854, 854]
const labels = ['Skidmore', 'Mason', 'Shaver', 'Failing', 'Beech', 'Fremont']
export function mapSheet() {
  // One north-up raster for both map scales, generated exclusively from local data.
  const paper = document.createElement('canvas')
  paper.width = paper.height = 2112
  const ctx = paper.getContext('2d')
  ctx.setTransform(2, 0, 0, 2, 384, 1152)
  ctx.fillStyle = '#e7e4d8'
  ctx.fillRect(-192, -576, 1056, 1056)
  function draw(p, c, width) {
    ctx.beginPath()
    for (const [x, z] of p) ctx.lineTo(x, z)
    if (width) {
      ctx.lineWidth = width
      ctx.strokeStyle = c
      ctx.stroke()
    } else {
      ctx.fillStyle = c
      ctx.fill()
    }
  }
  for (const p of map.greens) draw(p, '#acc39a')
  for (const [, , , , p] of map.blocks) draw(p, '#faf9ef')
  for (const [name, lines] of Object.entries(map.roads)) {
    const major = /Mississippi|Williams/.test(name)
    for (const p of lines) draw(p, major ? '#99ada8' : '#becac4', major ? 11 : 7)
  }
  paintTrail(ctx, trail.path)
  for (const s of shops) {
    ctx.beginPath()
    ctx.arc(s.x, s.z, 1.9, 0, 2 * Math.PI)
    ctx.fillStyle = '#245951'
    ctx.fill()
  }
  return paper
}

function dot(ctx, x, z, r, color) {
  ctx.beginPath()
  ctx.arc(x, z, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.strokeStyle = '#fffaf2'
  ctx.lineWidth = 1.8
  ctx.stroke()
}

export function miniMap(canvas, sheet, pos, yaw, journey) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(2, 0, 0, 2, 144 - 2 * pos.x, 144 - 2 * pos.z)
  ctx.drawImage(sheet, -192, -576, 1056, 1056)
  for (const s of stops) dot(ctx, s.x, s.z, 3.7, '#ba5a29')
  ctx.setTransform(2, 0, 0, 2, 144, 144)
  journey?.draw(canvas, pos, yaw)
  ctx.rotate(-yaw)
  ctx.beginPath()
  ctx.moveTo(0, -39)
  ctx.arc(0, 0, 39, -2.14, -1.0)
  ctx.lineTo(0, 0)
  ctx.fillStyle = '#104f5140'
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(0, -12)
  ctx.lineTo(9, 9)
  ctx.lineTo(0, 5)
  ctx.lineTo(-9, 9)
  ctx.closePath()
  ctx.fillStyle = '#155853'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2.2
  ctx.fill()
  ctx.stroke()
}
export function fullMap(canvas, sheet, pos, seen, places) {
  const ctx = canvas.getContext('2d')
  ctx.setTransform(2, 0, 0, 2, -frame[0] * 2, -frame[1] * 2)
  ctx.drawImage(sheet, -192, -576, 1056, 1056)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  function label(text, x, z, a = 0) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(a)
    ctx.font = 'bold 22px Arial'
    ctx.lineWidth = 7
    ctx.strokeStyle = '#f9f8ef'
    ctx.strokeText(text, 0, 0)
    ctx.fillStyle = '#344e47'
    ctx.fillText(text, 0, 0)
    ctx.restore()
  }
  for (const [i, name] of labels.entries())
    label('N ' + name + ' St', 310, [-397, -259, -117, 23, 163, 304][i])
  label('N Mississippi Ave', 0.5, -232, -Math.PI / 2)
  label('N Williams Ave', 604, -230, -Math.PI / 2)
  if (places) {
    const { rows, found, first, wishes } = places
    for (const s of rows) {
      const saved = wishes.has(s.slug)
      dot(ctx, s.x, s.z, saved ? 7 : 4.9, saved ? '#c4921b' : found.has(s.slug) ? '#236252' : '#bd512e')
    }
    dot(ctx, pos.x, pos.z, 7, '#1b91a5')
    if (first) {
      dot(ctx, first.x, first.z, 12, '#153d35')
      dot(ctx, first.x, first.z, 5.5, '#fff7de')
    }
    return
  }
  ctx.font = 'bold 18px Arial'
  for (const [i, s] of stops.entries()) {
    dot(ctx, s.x, s.z, 15, seen.has(s.id) ? '#235b50' : '#bb5b28')
    ctx.fillStyle = '#fff'
    ctx.fillText(i + 1, s.x, s.z + 1)
  }
  dot(ctx, pos.x, pos.z, 6, '#1b91a5')
}
