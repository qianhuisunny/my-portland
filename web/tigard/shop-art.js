import * as T from 'three'
import { appleArt } from '../../shops/washington-square-apple/art.js'
import { bakeryArt } from '../../shops/washington-square-85c/art.js'
import { crystalArt } from '../../shops/washington-square-swarovski/art.js'
import { oregonArt } from '../../shops/washington-square-made-in-oregon/art.js'

// Draw only in-store graphics here. The glass, displays and products behind
// them are solid geometry. Explicit packing keeps the high aspect ratio signs
// out of the small 1F general merchandise atlas.
let artwork
export function shopArt() {
  if (artwork) return artwork
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 2048
  const c = sheet.getContext('2d')
  const frames = new Map()
  function tile(id, x, y, w, h, draw) {
    if (x < 0 || y < 0 || x + w > 2048 || y + h > 2048 || frames.has(id)) throw Error('Invalid art tile ' + id)
    for (const [label, [l, t, width, height]] of frames)
      if (x < l + width && l < x + w && y < t + height && t < y + h)
        throw Error('Overlapping art: ' + id + ' / ' + label)
    const pad = 4
    frames.set(id, [x + pad, y + pad, w - pad * 2, h - pad * 2])
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw(w, h)
    c.restore()
  }
  function rect(p, x, y, w, h, r = 0) {
    c.fillStyle = p
    if (!r) c.fillRect(x, y, w, h)
    else {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
  }
  function ellipse(p, x, y, w, h = w, rot = 0) {
    c.beginPath()
    c.ellipse(x, y, w, h, rot, 0, Math.PI * 2)
    c.fillStyle = p
    c.fill()
  }
  function line(p, pts, width = 0) {
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    if (width) {
      c.lineWidth = width
      c.strokeStyle = p
      c.stroke()
    } else {
      c.closePath()
      c.fillStyle = p
      c.fill()
    }
  }
  function gradient(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y)
    colors.forEach((p, i) => g.addColorStop(i / (colors.length - 1), p))
    return g
  }
  function label(text, p, x, y, size, limit, style = '600', face = '"Helvetica Neue",Arial,sans-serif') {
    c.fillStyle = p
    c.font = style + ' ' + size + 'px ' + face
    c.textAlign = 'center'
    c.fillText(text, x, y, limit)
  }
  const kit = { c, tile, rect, ellipse, line, gradient, label }
  appleArt(kit)
  crystalArt(kit)
  bakeryArt(kit)
  oregonArt(kit)
  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  const material = new T.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: 0.23 })
  // Preserve the source row so selecting a demo colour can be undone. The
  // same GPU texture is shared by all loaded tiles and the visit thumbnails.
  const source = document.createElement('canvas')
  source.width = 1744
  source.height = 192
  source.getContext('2d').drawImage(sheet, 0, 696, 1744, 192, 0, 0, 1744, 192)
  const families = ['mobile', 'desktop', 'tablet']
  function change(family, choice) {
    if (!families.includes(family)) return
    for (let i = 0; i < 4; i++) {
      const [x, y, w, h] = frames.get(family + '-' + i)
      const [u, v] = frames.get(family + '-' + (choice < 0 ? i : choice))
      c.drawImage(source, u - 4, v - 700, w + 8, h + 8, x - 4, y - 4, w + 8, h + 8)
    }
    texture.needsUpdate = true
  }
  artwork = { sheet, frames, material, change }
  for (const family of families) {
    const choice = wallpaper(family)
    if (choice >= 0) change(family, choice)
  }
  return artwork
}

export function wallpaper(family) {
  try {
    const value = localStorage.getItem('tigard.demo.' + family)
    if (value !== null && ['0', '1', '2', '3'].includes(value)) return Number(value)
  } catch {}
  return -1
}
export function setWallpaper(family, id) {
  shopArt().change(family, id)
  try {
    localStorage.setItem('tigard.demo.' + family, String(id))
  } catch {}
}
