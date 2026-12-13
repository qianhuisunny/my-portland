import { rise } from '../city/grade.js'
import * as T from 'three'
import layout from '../../world/watson/facades.json'

// Build one texture atlas for the sample street. Windows are non-interactive design studies.
function windows(ctx, x, y, seed, random) {
  ctx.save()
  ctx.translate(x, y)
  const r = (c, a, b, w, h) => {
    ctx.fillStyle = c
    ctx.fillRect(a, b, w, h)
  }
  const warm = seed !== 3
  const bg = ctx.createLinearGradient(0, 0, 0, 512)
  bg.addColorStop(0, '#15272b')
  bg.addColorStop(0.23, warm ? '#c06d31' : '#435856')
  bg.addColorStop(0.64, warm ? '#ffc572' : '#768c83')
  bg.addColorStop(1, '#332c25')
  r(bg, 0, 0, 512, 512)
  for (let j = 0; j < (seed === 1 ? 1 : 4); j++) {
    const px = random() * 490
    r('#28271eee', px, 80, 9, 432)
    for (let i = 0; i < 4; i++) {
      const sy = 260 + i * 67
      r('#352722', px, sy, 116, 11)
      for (let t = 0; t < 10; t++) {
        const h = random() * 27 + 21
        r(
          ['#674735', '#c28a57', '#435251', '#49302b', '#dcba81'][Math.floor(random() * 5)],
          px + t * 11,
          sy - h,
          9,
          h,
        )
      }
    }
  }
  for (const cx of [[121, 377], [231], [91, 240, 413], [], [120, 343]][seed]) {
    const cy = 100 + random() * 94
    r('#2f2921', cx, 0, 4, cy)
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 130)
    glow.addColorStop(0, '#fffce1')
    glow.addColorStop(0.25, '#ffca6999')
    glow.addColorStop(1, '#fc9d2800')
    r(glow, cx - 130, cy - 130, 260, 260)
    ctx.fillStyle = '#fff1be'
    ctx.beginPath()
    ctx.arc(cx, cy, 15, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#352f2b'
    ctx.beginPath()
    ctx.arc(cx, cy, 38, Math.PI, Math.PI * 2)
    ctx.fill()
  }
  r('#201c18', 0, 365, 512, 27)
  for (let i = 0; i < 9; i++) {
    const px = 30 + random() * 455,
      h = 18 + random() * 48
    r('#37322a', px, 365 - h, 22, h)
    r('#6a4b31', px + 5, 354 - h, 10, 12)
  }
  if (seed === 3 || seed === 1) {
    for (let k = 0; k < 3; k++) {
      const x = random() * 512
      for (let j = 0; j < 15; j++) {
        ctx.fillStyle = j % 2 ? '#223824' : '#394633'
        ctx.beginPath()
        ctx.ellipse(x + random() * 90 - 45, 278 + random() * 63, 8, 41, random() * 2 - 1, 0, Math.PI * 2)
        ctx.fill()
      }
      r('#6c3f28', x - 21, 325, 42, 46)
    }
  }
  for (let i = 0; i < 3; i++) {
    const px = 30 + 190 * i
    r('#2e2620', px, 432, 84, 14)
    r('#2e2620', px + 6, 445, 7, 68)
    r('#2e2620', px + 73, 445, 7, 68)
  }
  const refl = ctx.createLinearGradient(0, 0, 190, 505)
  refl.addColorStop(0, '#98babe88')
  refl.addColorStop(0.62, '#729fa421')
  refl.addColorStop(1, '#17292b9e')
  r(refl, 0, 0, 512, 512)
  if (seed === 2 || seed === 4) {
    ctx.font = 'italic 36px Georgia'
    ctx.fillStyle = '#ffe9b7'
    ctx.textAlign = 'center'
    ctx.fillText(seed === 2 ? 'Open' : 'Welcome', 132, 214)
  }
  ctx.restore()
}

function displays(group, random) {
  const atlas = document.createElement('canvas')
  atlas.width = 2048
  atlas.height = 2048
  const ctx = atlas.getContext('2d')
  const coords = [],
    uv = []
  function plane(x, z, y, w, h, a, px, py, W, H) {
    for (const [i, j] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      coords.push(
        x + (i - 0.5) * w * Math.cos(a),
        y + rise(x, z) + (j - 0.5) * h,
        z + (i - 0.5) * w * Math.sin(a),
      )
      uv.push((px + 2 + i * (W - 4)) / 2048, 1 - (py + 2 + (1 - j) * (H - 4)) / 2048)
    }
  }
  for (let i = 0; i < 5; i++) windows(ctx, (i % 4) * 512, Math.floor(i / 4) * 512, i, random)
  for (const [x, z, y, w, h, a, i] of layout.windows)
    plane(x, z, y, w, h, a, (i % 4) * 512, Math.floor(i / 4) * 512, 512, 512)
  const used = new Set()
  for (const [x, z, y, w, h, a, text, bg, fg] of layout.signs) {
    const key = text + ':' + Math.round(a)
    if (used.has(key) || w < 3) continue
    const i = used.size
    used.add(key)
    const px = (i % 2) * 1024,
      py = 1024 + Math.floor(i / 2) * 128
    ctx.fillStyle = bg
    ctx.fillRect(px, py, 1024, 128)
    ctx.strokeStyle = fg
    ctx.lineWidth = 2
    ctx.strokeRect(px + 15, py + 10, 994, 108)
    ctx.font = 'bold 76px Georgia, serif'
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text.length > 10 ? text : text.split('').join(' '), px + 512, py + 67, 930)
    plane(x, z, y, w, h, a, px, py, 1024, 128)
  }
  const texture = new T.CanvasTexture(atlas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const material = new T.MeshBasicMaterial({ map: texture })
  group.add(new T.Mesh(geo, material))
}

export function shops(group, random) {
  const trim = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.63, metalness: 0.08 }),
    layout.boxes.length,
  )
  layout.boxes.forEach(([x, z, y, w, d, h, a, c], i) => {
    trim.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationY(-a)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y + rise(x, z), z),
    )
    trim.setColorAt(i, new T.Color(c))
  })
  trim.castShadow = true
  trim.receiveShadow = true
  group.add(trim)
  displays(group, random)
  cornerSign(group)
}

// A concept sign on the chamfered corner. No tenant name or real logo.
function cornerSign(group) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.translate(256, 256)
  ctx.fillStyle = '#852f1f'
  ctx.fillRect(-256, -256, 512, 512)
  ctx.strokeStyle = ctx.fillStyle = '#ffdfa0'
  for (const radius of [240, 225]) {
    ctx.lineWidth = radius === 240 ? 10 : 3
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 73px Georgia'
  ctx.fillText('COFFEE', 0, 32, 387)
  ctx.font = 'bold 27px Georgia'
  ctx.fillText('L I O N H E A R T', 0, 117)
  for (let i = -1; i <= 1; i++) {
    ctx.save()
    ctx.translate(0, -34)
    ctx.rotate(0.56 * i)
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -126)
    ctx.stroke()
    for (let j = 0; j < 3; j++)
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.ellipse(s * 12, -49 - j * 28, 7, 17, -s * 0.7, 0, Math.PI * 2)
        ctx.fill()
      }
    ctx.restore()
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(new T.CircleGeometry(0.87, 48), new T.MeshBasicMaterial({ map: tex }))
  sign.position.set(74.6, 2.44 + rise(74.6, -55.12), -55.12)
  sign.rotation.y = -0.93
  const rim = new T.Mesh(
    new T.CylinderGeometry(0.91, 0.91, 0.11, 48),
    new T.MeshStandardMaterial({ color: 0x523429 }),
  )
  rim.rotation.x = Math.PI / 2
  rim.position.z = -0.06
  sign.add(rim)
  group.add(sign)
}
