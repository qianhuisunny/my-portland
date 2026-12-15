import { map, track, windows } from './district.js'
import { paintTrail } from '../city/guide.js'
import { places } from '../../world/pearl-chinatown/places.js'

export function minimap(canvas, journey) {
  const ctx = canvas.getContext('2d'),
    base = document.createElement('canvas')
  base.width = 2640
  base.height = 1540
  const c = base.getContext('2d')
  c.setTransform(2, 0, 0, 2, 1152, 960)
  c.fillStyle = '#eae6dc'
  c.fillRect(-576, -480, 1320, 770)
  function draw(points, stroke, width = 0) {
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    if (width) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = stroke
      c.fill()
    }
  }
  for (const [, , ring] of map.roads) draw(ring, '#afb9ba', 8.5)
  for (const [ring] of map.green) draw(ring, '#98b792')
  draw(map.garden, '#99b794')
  for (const [, , , ring] of map.blocks) draw(ring, '#fffefc')
  for (const [, , line] of map.rail) draw(line, '#556769', 1.5)
  paintTrail(c, track.path)
  c.fillStyle = '#31675d'
  for (const {x,z} of windows) {
    c.beginPath()
    c.arc(x,z,1.8,0,Math.PI*2)
    c.fill()
  }
  return (x, z, yaw, visited) => {
    ctx.resetTransform()
    ctx.drawImage(base, x * 2 + 1002, z * 2 + 810, 300, 300, 0, 0, 300, 300)
    ctx.setTransform(2, 0, 0, 2, 150, 150)
    for (const {
      view: [u, v],
      id,
    } of places) {
      ctx.fillStyle = visited.has(id) ? '#2b6862' : '#bd5827'
      ctx.beginPath()
      ctx.arc(u - x, v - z, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
    journey.draw(canvas, {x,z}, yaw, 150)
    ctx.rotate(-yaw)
    ctx.beginPath()
    ctx.moveTo(0, -12)
    ctx.lineTo(8, 8)
    ctx.lineTo(0, 5)
    ctx.lineTo(-8, 8)
    ctx.closePath()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2.6
    ctx.stroke()
    ctx.fillStyle = '#d54921'
    ctx.fill()
  }
}
