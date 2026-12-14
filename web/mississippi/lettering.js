// Hand-lettered window vinyls and counter signs. They occupy the unused lower
// rows of the existing district atlas, including when texture size is halved.
export { label, rect, dot, path, type, posterBorder, roundText }
const tiles = new Map()
const cream = '#f8efda',
  ink = '#251f1f',
  red = '#ad292c'
function label(id, draw, width = 500) {
  const i = tiles.size
  if (i >= 96 || tiles.has(id)) throw Error('Check Mississippi lettering: ' + id)
  tiles.set(id, {
    draw,
    rect: [(i % 8) * 512 + (512 - width) / 2, 1680 + Math.floor(i / 8) * 198, width, 188],
  })
}
export function paintSigns(atlas) {
  if (!atlas.canvas) return atlas
  const ctx = atlas.canvas.getContext('2d')
  const factor = atlas.canvas.width / 4096
  for (const {
    draw,
    rect: [x, y, w, h],
  } of tiles.values()) {
    ctx.save()
    ctx.setTransform(factor, 0, 0, factor, x * factor, y * factor)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    ctx.scale(w / 500, h / 188)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    draw(ctx)
    ctx.restore()
  }
  return atlas
}
export function print(f, key, x, y, z, w, h, a = 0, tint = 0xffffff) {
  const tile = tiles.get(key)
  if (!tile) throw Error('Unknown mark ' + key)
  f.card(tile.rect, x, y, z, w, h, a, tint, true)
}
function type(ctx, text, x, y, size, max, color = ink, font = 'bold $px Arial', stroke, weight = 4) {
  ctx.font = font.replace('$', String(size))
  ctx.fillStyle = color
  if (stroke) {
    ctx.lineWidth = weight
    ctx.strokeStyle = stroke
    ctx.strokeText(text, x, y, max)
  }
  ctx.fillText(text, x, y, max)
}
function rect(c, fill, x = 0, y = 0, w = 500, h = 188) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}
function dot(c, fill, x, y, r, ry = r) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2)
  c.fill()
}
function path(c, fill, d, stroke, lineWidth = 3) {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lineWidth
    c.stroke(p)
  }
}
function posterBorder(c, paper, trim) {
  rect(c, paper)
  c.strokeStyle = trim
  c.lineWidth = 3
  c.strokeRect(8, 7, 484, 174)
}
function roundText(c, word, base, lift, span, size, color, font, stroke) {
  for (let i = 0; i < word.length; i++) {
    const t = (i / (word.length - 1) - 0.5) * 2
    c.save()
    c.translate(250 + (t * span) / 2, base + lift * t * t)
    c.rotate(Math.atan((t * 4 * lift) / span))
    type(c, word[i], 0, 0, size, (span / (word.length - 1)) * 1.1, color, font, stroke, 7)
    c.restore()
  }
}
function singleLetter(c) {
  c.translate(250, 0)
  c.scale(2.55, 1)
  c.translate(-250, 0)
}
// Pure's four characters live on individual arched fanlights.
for (const ch of 'Pure')
  label(
    'pure-' + ch,
    (c) => {
      singleLetter(c)
      type(c, ch, 250, 107, 192, 173, '#f1f2ec', '$px Arial', '#47483f', 3)
    },
    175,
  )
label('aveda', (c) => {
  type(c, 'A V E D A', 250, 76, 118, 459, cream, '$px Arial')
  type(c, 'THE ART AND SCIENCE OF PURE FLOWER AND PLANT ESSENCES', 250, 151, 20, 462, cream)
})
label('rite', (c) => {
  const grad = c.createLinearGradient(0, 0, 0, 188)
  grad.addColorStop(0, '#d1cdc0')
  grad.addColorStop(0.53, '#fbf7e7')
  grad.addColorStop(1, '#c4c7b7')
  rect(c, grad)
  for (const y of [18, 161]) rect(c, '#98524c', 7, y, 486, 6)
  type(c, 'NU RITE WAY FOOD CENTER', 250, 100, 101, 461, '#8e4949', '900 $px Arial')
})
label(
  'wheat',
  (c) => {
    rect(c, '#e4e2d5')
    path(c, null, 'M243 173L261 15', red, 9)
    for (let k = 0; k < 5; k++)
      for (const j of [-1, 1]) {
        c.save()
        c.translate(252, 43 + 23 * k)
        c.scale(j, 1)
        path(c, red, 'M1 5Q35 -22 114 -23Q99 2 1 5Z')
        c.restore()
      }
  },
  180,
)
label('open', (c) => {
  c.shadowBlur = 6
  c.shadowColor = '#ff8e6f'
  type(c, 'O P E N', 250, 96, 150, 436, '#fff8ce', 'bold $px Arial', '#d73326', 5)
})
label('boise', (c) => type(c, 'BOISE', 250, 94, 151, 475, '#ff665d', '900 $px Arial', '#8a201e', 8))
label('nail', (c) => type(c, 'NAIL', 250, 94, 151, 431, '#ff665d', '900 $px Arial', '#8a201e', 8))
label('sippi', (c) => type(c, 'S  I  P  P  I', 250, 105, 161, 460, '#f4ece5', 'bold $px Georgia'))
for (let i = 0; i < 4; i++)
  label(
    'polish' + i,
    (c) => {
      const rose = ['#ba3459', '#dc8c71', '#d27b93', '#963949'][i]
      rect(c, i % 2 ? '#f8e8e5' : '#ffefea')
      dot(c, '#f9d7d1', 335, 95, 242, 66)
      c.save()
      c.translate(200, 104)
      c.scale(2.6, 1)
      c.rotate(0.48 - i * 0.26)
      for (let j = 0; j < 4; j++) {
        const x = 23 * j - 32,
          y = (j - 1.5) ** 2 * 7 - 51
        c.fillStyle = i % 2 ? '#dda287' : '#efb899'
        c.beginPath()
        c.roundRect(x, y, 23, 112, 10)
        c.fill()
        c.fillStyle = rose
        c.beginPath()
        c.roundRect(x + 3, y + 3, 17, 30, 7)
        c.fill()
        dot(c, cream, x + 7, y + 12, 1.7, 5)
      }
      c.restore()
      type(c, ['BOISE', 'MANICURE', 'NAIL ART', 'S P A'][i], 254, 160, 25, 403, '#702545', 'bold $px Georgia')
    },
    150,
  )
label('hard', (c) => {
  roundText(c, 'HARD CASE', 64, 30, 367, 95, '#744532', '900 $px Georgia', '#241912')
  type(c, 'T A T T O O', 250, 143, 49, 243, ink, '900 $px Georgia')
  path(c, ink, 'M60 135Q130 144 127 153Z M440 135Q370 144 373 153Z')
})
for (const ch of 'TAO')
  label(
    'tat-' + ch,
    (c) => {
      singleLetter(c)
      type(c, ch, 250, 101, 207, 168, '#e77860', '900 $px Arial', '#54252d', 8)
    },
    178,
  )
label(
  'tattoo-door',
  (c) => {
    singleLetter(c)
    c.scale(1, 1 / 6)
    for (let i = 0; i < 6; i++)
      type(c, 'TATTOO'[i], 250, 100 + i * 182, 172, 437, '#cca56c', 'bold $px Georgia', ink, 5)
  },
  68,
)
label('flash', (c) => {
  // Swallow, rose and scroll on the left-hand blind.
  path(c, '#488691', 'M81 99Q17 45 69 11L124 64L224 46L157 88L196 110L123 99L76 123L100 90Z', ink, 5)
  path(c, cream, 'M106 77L170 66L134 82L151 94Z')
  path(c, '#c0973d', 'M34 116Q201 90 435 118L464 99L455 155L420 149Q242 132 36 159Z', ink, 6)
  type(c, 'PORTLAND • OREGON', 234, 131, 27, 297, ink, 'bold $px Georgia')
  for (let i = 0; i < 7; i++)
    dot(c, i % 2 ? '#de7b5f' : '#97241b', 399 + 27 * Math.cos(i * 1.9), 71 + 30 * Math.sin(i * 1.9), 32, 25)
  path(c, null, 'M368 48Q409 19 431 49T411 95Q378 114 377 79T413 59Q430 102 391 75', ink, 6)
})
label('fare', (c) => {
  roundText(c, 'FARE WELL', 64, 26, 413, 82, cream, 'bold $px Georgia', '#2e251d')
  type(c, '✦  T A T T O O  ✦', 250, 139, 35, 350, cream, 'bold $px Georgia', ink, 4)
})
label('soda', (c) => {
  type(c, 'S O D A', 250, 54, 100, 456, ink, '900 $px Georgia')
  type(c, 'P O P', 250, 123, 78, 303, ink, '900 $px Georgia')
  type(c, 'P I E R C I N G', 250, 169, 18, 241, ink)
})
label('delta-archive', (c) => {
  dot(c, '#cbcdc6', 250, 94, 248, 92)
  dot(c, '#24272d', 250, 94, 238, 84)
  type(c, 'Miss', 136, 79, 52, 137, '#dc665d', 'italic $px Georgia')
  type(c, 'DELTA', 321, 107, 89, 261, '#c14640', '900 $px Georgia')
  type(c, '★', 256, 39, 31, 56, '#a33b34')
})
label('crow-blade', (c) => {
  rect(c, '#1b1e23')
  type(c, 'C R O W', 250, 55, 84, 434, '#ecece4', '900 $px Georgia')
  type(c, 'B A R', 250, 141, 84, 318, '#ecece4', '900 $px Georgia')
  path(c, '#ecece4', 'M30 170 L40 125 Q50 114 67 132 L84 136 L63 140 L55 162 Z')
})
label('tupelo', (c) => type(c, 'T U P E L O', 250, 97, 94, 449, '#e2e3df', '$px Arial'))
label('crow', (c) => {
  type(c, 'C R O W', 250, 86, 142, 454, '#eab69d', '900 $px Arial', '#241f25', 11)
  type(c, 'B  A  R', 246, 153, 47, 204, cream, 'bold $px Georgia', ink, 4)
})
label('raven', (c) => {
  path(
    c,
    '#181e20',
    'M70 108L125 78Q143 22 202 43L223 59Q308 58 373 105L469 135L403 146L329 121Q240 155 148 110L134 90Z',
    '#c8a874',
    4,
  )
  path(c, null, 'M181 84Q226 60 318 103L274 95M213 120L206 146L179 152M258 117L269 146L235 151', '#dcb87b', 4)
  dot(c, '#ffe9a8', 153, 67, 7)
})
label('optik', (c) => {
  type(c, 'O P T I K', 195, 95, 123, 325, '#f9f5e6', '$px Arial', '#252d2e', 2)
  type(c, 'pdx', 424, 113, 74, 115, '#f6f0e8', 'italic $px Georgia')
})
for (let n = 0; n < 3; n++)
  label(
    'portrait' + n,
    (c) => {
      rect(c, ['#e3e1d9', '#363639', '#faf6f0'][n])
      const hair = ['#393838', '#c4b69e', '#606063'][n]
      dot(c, hair, 250, 188, 199, 86)
      dot(c, hair, 253, 91, 139, 87)
      dot(c, '#bcb2a9', 250, 95, 102, 69)
      path(c, hair, 'M134 79Q174 -10 328 42Q361 64 330 83Q235 20 134 79')
      path(c, '#372725', 'M216 134Q250 146 287 131Q257 154 216 134')
      path(c, '#826750', 'M226 111L250 85L266 113Z')
      for (const x of [199, 300]) {
        dot(c, ink, x, 94, 47, 26)
        dot(c, n === 2 ? '#302e2c' : '#938b84', x, 94, 38, 19)
        path(c, null, 'M' + (x - 21) + ' 93l26 -11', '#d3d3ce', 5)
      }
      rect(c, ink, 239, 89, 26, 5)
    },
    219,
  )
label('barre', (c) => {
  rect(c, '#c94f36')
  type(c, 'barre3', 236, 92, 143, 423, '#fffdf7', '$px Arial')
})
label(
  'b3',
  (c) => {
    dot(c, '#e05c41', 250, 94, 228, 87)
    type(c, '3', 250, 99, 121, 257, '#ffefdb', '$px Arial')
  },
  182,
)
label('salon', (c) => type(c, 'P u r e', 250, 97, 124, 449, '#fff8e9', '$px Arial'))
label(
  'mary',
  (c) => {
    path(
      c,
      '#f3cb81',
      'M250 5C183 51 242 57 226 93C171 53 77 57 65 93Q52 133 127 133Q115 92 161 104Q222 122 140 157Q195 169 236 137L250 182L264 137Q305 169 360 157Q278 122 339 104Q385 92 373 133Q448 133 435 93C423 57 329 53 274 93C258 57 317 51 250 5Z',
    )
    rect(c, '#e4b368', 179, 111, 144, 9)
  },
  210,
)
label('roastery', (c) => {
  type(c, 'PROUD MARY', 250, 75, 123, 449, '#ede8cc', 'bold $px Georgia')
  type(c, 'C O F F E E   R O A S T E R S', 250, 147, 36, 396, '#f6e9c6')
})
label('hypnos', (c) => type(c, 'H Y P N O S', 250, 100, 105, 464, '#f5ead6', '$px Georgia', '#5b4739', 2))
label('mauis', (c) => type(c, 'MAUI’S', 250, 103, 155, 476, '#e8e9e0', '$px Arial', '#353c40', 4))
label('williams', (c) => type(c, 'WILLIAMS ST. MARKET', 250, 99, 143, 483, '#242435', '900 $px Arial'))
label('prost', (c) => {
  type(c, 'Prost!', 250, 99, 147, 447, '#593f20', 'italic bold $px Georgia', '#dfbb63', 8)
  path(c, null, 'M41 172Q183 147 457 165', '#935933', 5)
})

// The shop's current cream maze and Korean/English roundel differ from the old tenant's fascia.
function kimchee(c) {
  c.save()
  c.translate(250, 94)
  c.scale(2.66, 1)
  dot(c, '#fffdf5', 0, 0, 92)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    path(
      c,
      null,
      'M-60 -65A89 89 0 0 1 60 -65M-54 -58A80 80 0 0 1 -8 -79V-60H-35M54 -58A80 80 0 0 0 8 -79V-68H23M-36 -58A65 65 0 0 1 36 -58',
      '#d8c690',
      4,
    )
  }
  type(c, '김치', -32, -13, 42, 66, '#a62a28', 'bold $px Arial')
  type(c, '& 라이스', 27, -7, 19, 68, '#302828', 'bold $px Arial')
  type(c, 'KOREAN CUISINE', 0, 19, 8, 96, ink)
  type(c, 'KIMCHEE & RICE', 0, 32, 13, 115, ink)
  c.restore()
}
label('kimchee', kimchee, 190)
label('kimchee-long', (c) => {
  type(c, 'Kimchee', 149, 86, 99, 260, red, 'bold $px Georgia')
  type(c, '& Rice', 384, 86, 87, 207, ink, 'bold $px Georgia')
  type(c, '김치 & 라이스    •    K O R E A N   C U I S I N E', 246, 149, 29, 406, ink)
})
function dish(c, x, y, seed) {
  dot(c, '#492e22', x, y, 72, 28)
  dot(c, '#fbedd0', x, y - 1, 62, 23)
  for (let k = 0; k < 24; k++) {
    const a = k * 2.39,
      r = 3 + (k % 5) * 2.8
    dot(
      c,
      ['#ce492c', '#697d3b', '#e5c167', '#e19d4b', '#774433'][(seed + k) % 5],
      x + 3.17 * r * Math.cos(a),
      y + r * Math.sin(a),
      14,
      6,
    )
  }
  dot(c, '#fff6cf', x, y - 1, 29, 10)
  dot(c, '#f3b12d', x, y - 1, 14, 6)
}
label(
  'rice-menu',
  (c) => {
    posterBorder(c, '#be8760', '#734738')
    for (let i = 0; i < 9; i++) dish(c, 83 + 166 * (i % 3), 32 + 62 * Math.floor(i / 3), i)
    c.save()
    c.translate(118, 47)
    c.scale(0.52, 0.52)
    kimchee(c)
    c.restore()
  },
  161,
)
const drinks = [
  ['IPA', '#7b4127', '#f1a949'],
  ['LAGER', '#d6e5e5', '#314c61'],
  ['COLD', '#e6c97f', '#7a3933'],
  ['LOCAL', '#aacbc0', '#315043'],
  ['STOUT', '#2f3731', '#e9c68a'],
  ['SODA', '#b33122', '#fff4cf'],
  ['CIDER', '#f5ead0', '#984128'],
  ['LIGHT', '#e9eee6', '#365088'],
  ['PILS', '#405c7d', '#e4d9a7'],
]
for (const [n, [word, bg, fg]] of drinks.entries())
  label(
    'drink' + n,
    (c) => {
      posterBorder(c, bg, fg)
      if (n % 3 === 1) {
        path(c, fg, 'M18 107L105 59L177 85L287 20L430 63L479 38V146H18Z')
        path(c, bg, 'M226 60L287 20L356 41L322 47L273 38Z')
      } else if (n % 3 === 2) {
        for (let j = 0; j < 20; j++) {
          c.save()
          c.translate(250, 94)
          c.scale(2.5, 1)
          c.rotate(j * 0.31416)
          path(c, fg, 'M0 0L83 0L80 3Z')
          c.restore()
        }
      } else {
        dot(c, fg, 250, 93, 198, 79)
        dot(c, bg, 250, 93, 182, 71)
      }
      type(c, '★  ★  ★', 250, 43, 22, 206, fg, '$px Georgia', bg, 3)
      type(c, word, 250, 99, 76, 440, fg, 'italic 900 $px Georgia', bg, 8)
      type(c, 'P O R T L A N D', 250, 142, 20, 227, fg, 'bold $px Arial', bg, 3)
    },
    196,
  )
label(
  'cafe-board',
  (c) => {
    posterBorder(c, '#242722', '#a9977c')
    type(c, 'E S P R E S S O', 250, 29, 25, 410, cream, 'bold $px Georgia')
    for (const [i, word] of ['Espresso', 'Filter', 'Flat white', 'Seasonal'].entries()) {
      type(c, word, 160, 63 + i * 30, 22, 260, cream, '$px Georgia')
      type(c, '• • •', 389, 63 + i * 30, 19, 93, '#fbc992')
    }
  },
  315,
)
label('gravy', (c) => {
  for (let i = 0; i < 5; i++) {
    const x = 55 + i * 97
    dot(c, '#7a4927', x, 97, 49, 73)
    dot(c, '#d3aa77', x, 92, 46, 70)
    type(c, 'GRAVY'[i], x, 96, 77, 66, '#ecd5aa', 'italic bold $px Georgia', '#8e693f', 4)
  }
})
label('moloko', (c) => type(c, 'moloko', 250, 93, 163, 469, '#f7f2e8', 'bold $px Arial'))
label('bike', (c) => type(c, 'ABRAHAM FIXES BIKES', 250, 95, 131, 480, ink, '900 $px Arial'))
label('vintage', (c) => type(c, 'VINTAGE   CLOTHING', 250, 99, 120, 476, '#493224', 'bold $px Georgia'))
label('black-wagon', (c) => {
  type(c, 'Black wagon', 250, 72, 86, 465, '#3b382e', '$px Arial')
  type(c, 'K I D S   B O U T I Q U E', 250, 142, 33, 408, '#373d35')
})
label('rudy', (c) => type(c, 'RUDY’S', 250, 96, 154, 458, '#f7ecdd', '900 $px Arial'))
label('storm', (c) => {
  roundText(c, 'STORMBREAKER', 66, 42, 414, 85, '#f4f1de', '900 $px Arial', '#50706b')
  type(c, 'B R E W I N G', 250, 138, 37, 258, '#f1ecdc')
})
label('bavaria', (c) => {
  rect(c, '#efead9')
  for (let j = 0; j < 5; j++)
    for (let k = -5; k < 10; k++) {
      c.save()
      c.translate(k * 60 + j * 63, 38 * j)
      path(c, '#4574ad', 'M0 0L30 0L63 38L33 38Z')
      c.restore()
    }
})
label('rides', (c) => type(c, 'BIKETOWN', 250, 97, 103, 477, cream, 'italic 900 $px Arial'))
label('supply', (c) => {
  posterBorder(c, '#2b3132', '#d8a161')
  type(c, 'BREAKFAST', 250, 65, 86, 417, '#f2ede2', 'bold $px Georgia')
  type(c, 'ALL DAY', 250, 133, 62, 303, '#f2ede2')
})
