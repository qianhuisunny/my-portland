// Original device illustrations. All highlights, bezels and screen patterns
// are vector constructions. Product models on the tables are separate 3D meshes.
export const lidMark =
  'M47 28C11 10 -5 46 17 81Q28 101 40 95Q48 91 57 95Q72 102 84 71C63 62 66 40 81 33C71 21 61 23 47 28M45 23Q46 7 66 3Q66 21 45 23'

export function appleArt({ c, tile, rect, ellipse, gradient, label, line }) {
  const palettes = [
    ['#241731', '#8c5cae', '#c0d5ff', '#4f70f5', '#130d28'],
    ['#10252c', '#35605a', '#bff1d0', '#42a5a5', '#151e2f'],
    ['#441d40', '#b14783', '#ff996d', '#fede63', '#451d57'],
    ['#171d31', '#493e68', '#e3e8ed', '#42556f', '#101a2c'],
  ]
  function wallpaper(x, y, w, h, i, r = 0) {
    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    c.translate(x + w / 2, y + h / 2)
    const colors = palettes[i % 4]
    rect(gradient(-w / 2, -h / 2, w / 2, h / 2, ...colors), -w, -h, 2 * w, 2 * h)
    c.rotate(-0.53 + i * 0.23)
    for (let k = 0; k < 5; k++) {
      c.rotate(0.37)
      const band = gradient(-w * 0.5, -h * 0.28, w * 0.25, h * 0.54, ...[...colors].reverse())
      ellipse(
        band,
        (k % 2 ? 0.33 : -0.28) * w,
        (k % 2 ? -0.31 : 0.28) * h,
        (0.66 - 0.066 * k) * w,
        h * (0.24 + 0.045 * k),
        k * 0.28,
      )
    }
    c.restore()
  }
  function phone(x, y, angle, i, back = false, k = 1) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(k, k)
    const shell = ['#b3a5ca', '#82ad9d', '#d5906c', '#8897bc'][i]
    c.shadowColor = '#19202e35'
    c.shadowBlur = 11
    c.shadowOffsetX = 6
    c.shadowOffsetY = 4
    rect('#27282e', -93, -178, 185, 356, 28)
    c.shadowColor = 'transparent'
    rect(gradient(-92, -172, 91, 31, '#333944', shell, '#fafaff', shell, '#242834'), -91, -176, 182, 352, 27)
    rect('#10101b', 87, -110, 7, 61, 3)
    if (back) {
      rect(gradient(-81, 1, 73, -26, shell, '#ffffff85', shell), -87, -172, 174, 345, 25)
      rect(shell, -79, -161, 90, 90, 22)
      for (const [u, v] of [
        [-54, -137],
        [-13, -116],
        [-54, -94],
      ]) {
        ellipse('#494e59', u, v, 20.1)
        ellipse(gradient(u - 14, v - 9, u + 16, v + 19, '#b0b9bc', '#20222e', shell), u, v, 18.6)
        ellipse('#131622', u, v, 16)
        ellipse('#222a37', u, v, 11)
        ellipse('#161826', u, v, 8.3)
        ellipse('#7069be', u - 3, v - 4, 4.2, 2.1, -0.53)
      }
      ellipse('#fff4d7', -11, -146, 7.5)
      ellipse('#23252e', -11, -86, 6)
    } else {
      rect('#090910', -88, -173, 176, 345, 26)
      wallpaper(-83, -168, 166, 335, i, 23)
      rect('#0a0a10', -25, -160, 50, 13, 7)
    }
    c.restore()
  }
  function notebook(x, y, i, k = 1) {
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    ellipse('#2f32472e', 0, 85, 232, 8)
    rect('#c9c6c9', -185, -144, 370, 221, 12)
    rect('#181718', -182, -142, 364, 221, 11)
    wallpaper(-176, -136, 352, 202, i, 6)
    rect('#141315', -18, -139, 36, 9, 4)
    rect(gradient(0, 75, 0, 93, '#a4a2a3', '#ffffff', '#4a4549'), -219, 74, 438, 16, 8)
    rect('#6f6d75', -35, 75, 70, 5, 3)
    c.restore()
  }
  for (let s = 0; s < 2; s++)
    tile('devices-' + s, 0, 232 * s, 2048, 232, (w, h) => {
      rect(gradient(0, 0, 0, h, '#f0f1f1', '#ffffff', '#efeeef'), 0, 0, w, h)
      if (!s) {
        for (let j = 0; j < 4; j++) {
          const x = 146 + j * 148
          phone(x, 174 - j * 10, 0.37, 1, j % 2 === 0, 0.85)
        }
        label('iPhone', '#13151b', 863, 99, 49, 212, '600')
        label('Apple Intelligence', '#43404a', 863, 139, 20, 223, '400')
        rect('#e4e4e4', 1026, 0, 4, h)
        phone(1358, 171, -0.82, 2, false, 1.09)
        phone(1574, 82, 0.79, 0, false, 1.04)
        rect('#ececec', 1778, 0, 2, h)
        label('iPad', '#18181a', 1919, 127, 47, 216)
      } else {
        label('Mac', '#1d1f22', 124, 122, 56, 190)
        notebook(469, 155, 0, 1.055)
        notebook(803, 152, 3, 0.958)
        rect('#e5e4e6', 1054, 0, 3, h)
        for (let j = 0; j < 3; j++) phone(1275 + j * 172, 194 - 74 * (j % 2), -0.64, 3, j === 1, 1.12)
        label('iPhone', '#16191e', 1881, 127, 51, 255)
      }
    })
  tile('devices-rear', 0, 464, 2048, 232, (w, h) => {
    rect('#fafafa', 0, 0, w, h)
    for (const k of [688, 1363]) rect('#dedee0', k, 0, 3, h)
    notebook(285, 133, 0, 0.789)
    label('Mac', '#242529', 550, 125, 37, 142)
    for (let i = -2; i <= 2; i++) phone(1024 + i * 86, 136, 0, (i + 5) % 4, i % 2 === 0, 0.545)
    label('iPad', '#1b1c24', 1516, 127, 42, 180)
    for (let i = 0; i < 2; i++) phone(1762 + 125 * i, 116 + i * 43, -0.91, i + 1, false, 0.924)
  })
  // Tiny screens use their own aspect ratios. Keep this original row intact
  // for reversible wallpaper changes on the demo devices.
  function dock(x, y, count, size) {
    const step = size * 1.17
    rect('#e4edff77', x - size * 0.28, y - size * 0.25, count * step + size * 0.41, size * 1.51, size * 0.46)
    for (let j = 0; j < count; j++) {
      c.save()
      c.translate(x + j * step, y)
      c.scale(size / 16, size / 16)
      const icon = j % 8,
        light = '#f9ffff'
      const color = ['#2d8de4', '#69ce48', '#fdfff9', '#f94765', '#ffab10', '#504acb', '#384147', '#7d438b'][
        icon
      ]
      rect(gradient(0, 0, 0, 16, icon === 2 ? '#f5f6fa' : '#ffffff77', color), 0, 0, 16, 16, 3.9)
      rect(color, 0, 0, 16, 16, 3.9)
      if (icon === 0) {
        ellipse(light, 8, 8, 6.2)
        ellipse('#438be7', 8, 8, 5.1)
        line('#ff6240', [
          [4, 13],
          [6.9, 7],
          [12, 3],
          [9.1, 9],
        ])
      } else if (icon === 1) {
        ellipse(light, 8, 7.6, 6.3, 5.1)
        line(light, [
          [3, 13.8],
          [4.2, 10.1],
          [8, 11.3],
        ])
      } else if (icon === 2) {
        for (let k = 0; k < 6; k++) {
          const r = (k * Math.PI) / 3
          ellipse(
            ['#ff8257', '#f5b844', '#a4c541', '#4fc497', '#80bced', '#b94eb9'][k],
            8 + Math.cos(r) * 3.5,
            8 + Math.sin(r) * 3.5,
            3.06,
            1.92,
            r,
          )
        }
      } else if (icon === 3) {
        line(
          light,
          [
            [5.8, 11.3],
            [5.8, 5],
            [12, 3.6],
            [12, 10.1],
          ],
          1.6,
        )
        ellipse(light, 4.3, 11.2, 2.3, 1.9)
        ellipse(light, 10.6, 10, 2.3, 1.9)
      } else if (icon === 4) {
        rect(light, 3, 5, 4.7, 7, 0.53)
        rect(light, 8.2, 5, 4.7, 7, 0.53)
      } else if (icon === 5) {
        line(
          light,
          [
            [3, 11],
            [8, 4],
            [13, 11],
          ],
          1.8,
        )
        rect(light, 2, 9, 12, 1.45)
      } else if (icon === 6) {
        ellipse(light, 8, 8, 6.3)
        line(
          '#241c36',
          [
            [5, 6],
            [8, 8],
            [11, 4],
          ],
          1.6,
        )
      } else {
        line(light, [
          [4, 3],
          [12, 8],
          [4, 13],
        ])
      }
      c.restore()
    }
  }
  for (let i = 0; i < 4; i++) {
    tile('desktop-' + i, 272 * i, 696, 272, 192, (w, h) => {
      wallpaper(0, 0, w, h, i)
      rect('#f8ffff70', 0, 0, w, 14)
      label('Finder   File   Edit   View   Go', '#191d26', 53, 11.4, 6, 90, '500')
      label('9:41 AM', '#141624', 248, 11.4, 6, 31, '600')
      for (let j = 0; j < 3; j++) ellipse('#363445', 212 + j * 6, 9, 1.6)
      dock(36, 165, 13, 13.2)
    })
    tile('mobile-' + i, 1088 + 96 * i, 696, 96, 192, (w, h) => {
      wallpaper(4, 4, w - 8, h - 8, i, 10)
      rect('#feffffd9', 77, 10, 9, 4, 1.4)
      for (let j = 0; j < 4; j++) rect('#f5ffff', 66 + 2.3 * j, 12 - j, 1.42, j + 1)
      label('9:41', '#ffffff', 48, 51, 28, 81, '500')
      label('Washington Square', '#f1fdff', 48, 62, 6.4, 81, '500')
      dock(12, 158, 4, 16)
      rect('#ffffffdb', 30, 184, 37, 1.72, 1)
    })
    tile('tablet-' + i, 1472 + 68 * i, 696, 68, 96, (w, h) => {
      wallpaper(4, 4, w - 8, h - 8, i, 6)
      rect('#263d527a', 8, 11, 27, 21, 3)
      label('9:41', '#ffffff', 21, 25, 10, 23, '600')
      rect('#fafaffed', 37, 11, 22, 21, 3)
      label('PORTLAND', '#b63630', 48, 18, 3.5, 19)
      label('72°', '#233042', 48, 28, 9, 17, '500')
      dock(9.6, 77, 7, 6.19)
      rect('#ffffffcf', 21, 88, 26, 1.3, 0.65)
    })
    tile('spec-' + ['phone', 'mac', 'tablet', 'watch'][i], 1472 + 68 * i, 792, 68, 96, () => {
      rect('#fefefb', 0, 0, 68, 96)
      label(['iPhone', 'MacBook', 'iPad', 'Watch'][i], '#15171c', 34, 25, 12, 54, '600')
      rect('#d5d6db', 10, 31, 48, 1)
      for (let j = 0; j < 5; j++) rect('#7d8387', 10, 38 + j * 4, 45 - (j % 3) * 7, 1.5)
      for (let j = 0; j < 4; j++) ellipse(['#919499', '#3c4c65', '#b19583', '#4c504d'][j], 16 + j * 12, 69, 4)
      label('Learn more', '#3c67ac', 34, 85, 7, 53, '500')
    })
  }
  tile('watch-face', 1984, 760, 64, 80, (w, h) => {
    rect('#0f0e16', 4, 4, w - 8, h - 8, 13)
    for (let i = 0; i < 3; i++) {
      c.lineCap = 'round'
      c.lineWidth = 4.3
      c.strokeStyle = ['#fb3e61', '#b3ef46', '#65dfff'][i]
      c.beginPath()
      c.arc(32, 39, 22.5 - i * 5.2, -Math.PI / 2, 3.86 - i * 0.72)
      c.stroke()
    }
    c.lineCap = 'round'
    line(
      '#fcfeff',
      [
        [22, 31],
        [32, 39],
        [47, 28],
      ],
      2.4,
    )
    ellipse('#f29b4f', 32, 39, 2.15)
  })
  tile('lid', 1984, 696, 64, 64, () => {
    c.fillStyle = '#43454a'
    c.translate(6, 5)
    c.scale(0.55, 0.55)
    c.fill(new Path2D(lidMark))
  })
  tile('keyboard', 1744, 696, 240, 192, (w, h) => {
    c.scale(w / 304, 1)
    w = 304
    rect('#c7c5c4', 0, 0, w, h)
    const rows = [
      ['esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), '●'],
      [...'`1234567890-=', '⌫'],
      ['tab', ...'QWERTYUIOP[]', '∖'],
      ['⇥', ...'ASDFGHJKL', ';', '’', 'return'],
      ['shift', ...'ZXCVBNM,./', 'shift'],
      ['fn', '⌃', '⌥', '⌘', ' ', '⌘', '⌥', '◀', '↕', '▶'],
    ]
    for (const [j, row] of rows.entries()) {
      const widths = row.map((k) =>
        k === ' '
          ? 5.7
          : k === 'return' || k === 'shift'
            ? 2
            : k === 'tab' || k === '⇥' || k === '⌫' || k === '⌘'
              ? 1.44
              : 1,
      )
      const unit = 290 / widths.reduce((a, b) => a + b, 0)
      let x = 7
      for (const [i, key] of row.entries()) {
        const span = unit * widths[i]
        rect('#242527', x, 7 + j * 20, span - 2.1, 17, 2.9)
        label(key, '#ededed', x + span * 0.5 - 1.03, 18.8 + j * 20, j ? 8.6 : 6.8, span - 4, '500')
        x += span
      }
    }
    rect('#88888a', 84, 129, 136, 59, 3)
    rect('#d3d2cf', 85, 130, 134, 57, 3)
  })
}
