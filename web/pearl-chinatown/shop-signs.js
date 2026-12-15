// Independent vector lettering. Only geometry and system type travel with the game.
function text(c, label, x, y, font, color, maxWidth) {
  c.font = font
  c.fillStyle = color
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillText(label, x, y, maxWidth)
}
function path(c, d, color, line = 0) {
  const p = new Path2D(d)
  if (line) {
    c.strokeStyle = color
    c.lineWidth = line
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke(p)
  } else {
    c.fillStyle = color
    c.fill(p)
  }
}
function glow(c, color) {
  c.shadowBlur = 7
  c.shadowColor = color
}
export function burger(c) {
  c.save()
  c.translate(10, 4)
  glow(c, '#83cb31')
  for (const p of [
    'M10 41Q8 7 54 7Q100 7 98 41Z',
    'M12 56Q18 48 25 54T39 54T53 54T67 54T81 54T96 54',
    'M17 65H91C102 65 102 78 91 78H17C5 78 5 65 17 65Z',
    'M12 89H96Q95 104 80 104H28Q13 104 12 89Z',
  ]) {
    path(c, p, '#97e441', 4)
    path(c, p, '#c8fc66', 1.7)
  }
  c.restore()
}
export const custom = {
  'shake-shack': [
    1008,
    118,
    (c) => {
      burger(c)
      c.save()
      c.translate(138, 12)
      c.scale(0.845, 0.926)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      const letters = {
        S: 'M77 20C66 -2 12 0 12 26C12 48 77 47 77 72C77 106 19 107 7 80',
        H: 'M9 5V98M85 5V98M9 50H85',
        A: 'M3 98L47 4L93 98M21 67H75',
        K: 'M10 5V98M84 5L12 61M34 44L86 98',
        E: 'M79 5H10V98H79M11 50H71',
        C: 'M91 19C65 -6 6 1 6 53C6 103 64 111 92 81',
      }
      glow(c, '#ffc687')
      for (const letter of 'SHAKE SHACK') {
        if (letter === ' ') {
          c.translate(31, 0)
          continue
        }
        path(c, letters[letter], '#fff0d5', 7.4)
        path(c, letters[letter], '#fffdf5', 4)
        c.translate(letter === 'E' ? 90 : 100, 0)
      }
      c.restore()
    },
  ],
  'union-way': [
    784,
    132,
    (c, w, h) => {
      glow(c, '#f8deb5')
      text(c, 'UNION WAY', w * 0.5, h * 0.51, '130px Georgia', '#fff2d8', w * 0.973)
      c.shadowBlur = 0
      text(c, 'UNION WAY', w * 0.5, h * 0.51, '130px Georgia', '#fffdf4', w * 0.973)
    },
  ],
  'buffalo-exchange': [
    576,
    166,
    (c) => {
      c.save()
      c.translate(290, 83)
      c.rotate(-0.098)
      text(c, 'Buffalo', 0, -24, 'italic bold 119px Georgia', '#ffe4d8', 476)
      c.fillStyle = '#1b1817'
      c.fillRect(-199, 23, 398, 38)
      text(c, 'E X C H A N G E', 0, 44, 'bold 34px Arial', '#fffbed', 378)
      c.restore()
    },
  ],
}
