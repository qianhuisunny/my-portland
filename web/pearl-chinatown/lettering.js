import retail from '../../world/pearl-chinatown/retail.json' with { type: 'json' }
import { burger, custom } from './shop-signs.js'
// Original lettering, composed from text and simple shapes. No photographs or downloaded logos.
const art = {
  powells: ['POWELL’S BOOKS', '#473a31', '#ffefe0', 'bold 83px Georgia'],
  madehere: ['made\nhere', '#282e2e', '#fffdf3', 'bold italic 51px Arial', 165],
  hello: ['Hello from\nPortland', '#275440', '#f9e4ad', 'bold italic 46px Georgia', 265],
  deschutes: ['DESCHUTES\nB R E W E R Y', '#252521', '#ebbb76', 'bold 42px Georgia', 375],
  armory: ['PORTLAND CENTER STAGE', '#4b4642', '#f4f0d9', '65px Arial'],
  fullers: ['F U L L E R ’ S', '#723f2e', '#7ad0db', 'bold 81px Georgia'],
  arcade: ['GROUND KONTROL', '#231a28', '#fcb3bf', 'bold italic 83px Arial'],
  gallery: ['PORTLAND CHINATOWN MUSEUM', '#b3b49e', '#292d28', 'bold 73px Arial'],
  gateway: ['埠 華 崙 砵', '#f5ebd5', '#6e3323', 'bold 66px serif', 366],
  back: ['家 一 海 四', '#f5ebd5', '#6e3323', 'bold 66px serif', 366],
  garden: ['蘭 蘇 園', '#d8d0b9', '#275044', 'bold 60px serif', 270],
  hung: ['HUNG FAR LOW', '#282931', '#ff5836', 'bold 53px Arial', 125, 740],
  ribs: ['CHOP SUEY', '#164c44', '#ede6bf', 'bold 48px Georgia', 450],
  cocktails: ['COCKTAILS', '#252b2b', '#efae5b', 'bold 39px Arial', 443],
  orox: ['OROX LEATHER CO.', '#453123', '#e9c595', 'bold 75px Georgia'],
  golden: ['GOLDEN HORSE   金 馬 海 鮮 酒 家', '#883032', '#fff0c1', 'bold 73px Arial'],
  republic: ['REPUBLIC CAFE', '#3c4a38', '#f5d591', 'bold 43px Georgia'],
  pizza: ['OLD\nTOWN\nPIZZA', '#3a2b27', '#ffedc0', 'bold 32px Georgia', 116],
}

const fonts = {
  script: 'bold italic 35px Georgia',
  heavy: '900 37px Arial, sans-serif',
  slab: 'bold 33px Georgia',
  serif: '34px Georgia, serif',
  tall: 'bold 41px Impact, sans-serif',
  spaced: 'bold 28px Georgia',
  slim: '32px Helvetica Neue, sans-serif',
  thin: '30px Arial, sans-serif',
  mono: 'bold 29px monospace',
}

// Use one atlas for all lettering. The book marquee gets three long strips.
// Keep 4 px of gutter between cropped signs for texture filtering.

// Original cover illustrations for the display tables, separate from
// the real shop names. All five share one texture.
function bookArt(put) {
  // The low 10th Avenue windows carry lettering directly on the glass.
  put('cityOfBooks', 301, 89, (c, w, h) => {
    c.strokeStyle = '#36251d'
    c.lineWidth = 3
    for (const [word, y, font] of [
      ['POWELL’S', 26, 'bold 58px Georgia'],
      ['City of BOOKS', 69, 'bold 35px Georgia'],
    ]) {
      c.font = font
      c.strokeText(word, w / 2, y, w - 8)
      c.fillStyle = '#f8edcc'
      c.fillText(word, w / 2, y, w - 8)
    }
  })
  // The Burnside double-hung windows have six small upper lights
  // above one unbroken lower sash. Generic street tiles split both.
  for (let n = 0; n < 2; n++)
    put('sash' + n, 79, 127, (c, w, h) => {
      const tint = c.createLinearGradient(0, 0, 0, h)
      tint.addColorStop(0, n ? '#545b60' : '#5c6768')
      tint.addColorStop(0.44, n ? '#343b41' : '#394447')
      tint.addColorStop(0.47, '#212b2d')
      tint.addColorStop(1, n ? '#252e32' : '#1e282b')
      c.fillStyle = tint
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#a59a8123'
      for (let i = 0; i < (n ? 8 : 2); i++) c.fillRect(0, i * 4, w, 3)
      c.fillStyle = '#212021'
      for (const x of [w / 3, (w * 2) / 3]) c.fillRect(x - 1, 0, 2, h / 2)
      c.fillRect(0, h / 4 - 1, w, 2)
      c.fillRect(0, h / 2 - 2, w, 4)
    })
  const titles = ['PORTLAND', 'OREGON', 'CASCADES', 'ROSE CITY', 'PACIFIC']
  const colors = ['#3d6b65', '#8d482f', '#344669', '#893f49', '#477e8b']
  for (const [i, title] of titles.entries())
    put('cover' + i, 112, 158, (c, w, h) => {
      c.fillStyle = colors[i]
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f1cc78'
      c.beginPath()
      c.arc(32 + 11 * i, 67, 19, 0, Math.PI * 2)
      c.fill()
      for (let k = 0; k < 3; k++) {
        c.fillStyle = ['#eee1bd', '#a7beab', '#1d343a'][k]
        c.beginPath()
        c.moveTo(0, h)
        for (let j = 0; j <= 12; j++) c.lineTo(j * 10, 88 + 13 * k + Math.sin(i + j * 0.76 + k * 2) * 9)
        c.lineTo(w, h)
        c.fill()
      }
      c.fillStyle = '#fff6e1'
      c.font = 'bold 18px Georgia'
      c.fillText(title, w / 2, 24, w - 12)
      c.fillRect(28, 132, 56, 2)
      c.fillRect(38, 138, 36, 1)
      c.fillStyle = '#13171045'
      c.fillRect(4, 0, 2, h)
    })
}

// Small street-scale panels share the existing lettering texture.
function streetArt(put) {
  function plate(c, w, h, bg) {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
  }
  function type(c, label, x, y, font, fg, width) {
    c.fillStyle = fg
    c.font = font
    c.fillText(label, x, y, width)
  }
  put('pizzaBlade', 48, 176, (c, w, h) => {
    plate(c, w, h, '#201e20')
    for (const [j, a] of [...'PIZZA'].entries())
      type(c, a, w / 2, 18 + j * 35, 'bold 34px Arial', j % 2 ? '#ffe4be' : '#ff6960', 36)
  })
  put('usedBlade', 86, 184, (c, w, h) => {
    plate(c, w, h, '#352927')
    c.fillStyle = '#a33631'
    c.fillRect(4, 4, 78, 144)
    c.fillStyle = '#fff1d7'
    c.fillRect(6, 8, 74, 53)
    type(c, 'P', 43, 28, 'bold 40px Georgia', '#8d2a28', 49)
    type(c, 'POWELL’S', 43, 50, 'bold 11px Georgia', '#372c24', 68)
    for (const [j, row] of ['USED', '&', 'NEW', 'BOOKS'].entries())
      type(c, row, w / 2, 73 + j * 21, 'bold 18px Arial', '#ffeed4', 71)
    type(c, 'OPEN', 43, 165, 'bold 24px Arial', '#fca086', 74)
  })
  put('bus20', 101, 148, (c, w, h) => {
    c.fillStyle = '#f6f4ed'
    c.beginPath()
    c.arc(50, 50, 49, 0, 2 * Math.PI)
    c.fill()
    c.fillStyle = '#17559a'
    c.beginPath()
    c.arc(50, 50, 49, Math.PI / 2, Math.PI * 1.5)
    c.fill()
    type(c, '20', 74, 50, 'bold 29px Helvetica', '#263878', 39)
    c.fillStyle = '#f6f4ed'
    c.fillRect(13, 31, 31, 32)
    c.fillStyle = '#255088'
    c.fillRect(16, 35, 25, 15)
    for (const x of [20, 36]) {
      c.fillRect(x - 2, 56, 4, 4)
      c.fillStyle = '#fcf7ee'
      c.fillRect(x - 3, 62, 6, 6)
      c.fillStyle = '#255088'
    }
    c.fillStyle = '#f2efdb'
    c.beginPath()
    c.arc(50, 121, 26, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#7caa30'
    c.beginPath()
    c.arc(50, 121, 24, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#f8f6ef'
    c.fillRect(38, 117, 24, 4)
    c.fillRect(42, 124, 16, 2)
  })
  // Side profiles of the orange rear shield. The lettering follows
  // the down tube in both directions, readable from either curb.
  function check(c, x, y, w, ink) {
    c.save()
    c.translate(x, y)
    c.scale(w / 80, w / 80)
    c.beginPath()
    c.moveTo(10, 0)
    c.bezierCurveTo(-9, 19, -1, 34, 19, 27)
    c.lineTo(80, 2)
    c.lineTo(21, 17)
    c.bezierCurveTo(10, 20, 6, 12, 10, 0)
    c.fillStyle = ink
    c.fill()
    c.restore()
  }
  for (const flip of [false, true]) {
    put(flip ? 'rideBack' : 'ride', 156, 79, (c, w) => {
      c.save()
      if (flip) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      c.beginPath()
      c.moveTo(2, 31)
      c.bezierCurveTo(39, -23, 137, -2, 153, 74)
      c.lineTo(61, 76)
      c.lineTo(2, 31)
      c.fillStyle = '#ed702e'
      c.fill()
      c.strokeStyle = '#9d9d9a'
      c.lineWidth = 5
      c.stroke()
      c.restore()
      check(c, flip ? 95 : 29, 22, 29, '#fbfaf3')
    })
    put(flip ? 'frameLeft' : 'frameRight', 118, 118, (c, w, h) => {
      c.translate(w / 2, h / 2)
      c.rotate(flip ? 0.796 : -0.796)
      type(c, 'BIKETOWN', -9, 1, '900 17px Arial', '#101010', 85)
      check(c, 35, 0, 17, '#101010')
    })
  }
  put('bikeMarker', 98, 172, (c, w, h) => {
    plate(c, w, h, '#fb5526')
    c.save()
    c.translate(31, h / 2)
    c.rotate(-Math.PI / 2)
    type(c, 'BIKETOWN', 0, 0, 'bold italic 28px Arial', '#ffffff', 146)
    c.restore()
    c.fillStyle = '#fff3db'
    c.fillRect(54, 16, 1, h - 32)
    c.save()
    c.translate(74, h / 2)
    c.rotate(-Math.PI / 2)
    type(c, 'NW COUCH  /  11TH', 0, 0, 'bold 12px Arial', '#fff5ec', 140)
    c.restore()
  })
  put('shackPole', 322, 156, (c, w, h) => {
    plate(c, w, h, '#f7f3e7')
    c.save()
    c.translate(4, 18)
    burger(c)
    c.restore()
    type(c, 'SHAKE', 212, 47, '58px Helvetica,Arial', '#242524', 188)
    type(c, 'SHACK', 212, 111, '58px Helvetica,Arial', '#242524', 188)
  })
  put('refBlade', 248, 78, (c, w, h) => {
    plate(c, w, h, '#fcfaf0')
    type(c, 'Reformation', w / 2, h / 2, '38px Arial', '#2a2a2a', 224)
  })
  put('meter', 76, 110, (c, w, h) => {
    plate(c, w, h, '#23677f')
    c.fillStyle = '#e3f2ee'
    c.beginPath()
    c.arc(38, 31, 25, 0, 2 * Math.PI)
    c.fill()
    type(c, 'P', 38, 33, 'bold 45px Arial', '#226779', 37)
    type(c, '2 HR', 38, 73, 'bold 24px Arial', '#fff', 61)
    type(c, 'PAY TO PARK', 38, 96, 'bold 10px Arial', '#fff', 67)
  })
  put('athletaFlag', 102, 122, (c, w, h) => {
    plate(c, w, h, '#29252c')
    c.save()
    c.translate(51, 45)
    c.fillStyle = '#d788ba'
    for (let i = 0; i < 10; i++) {
      c.rotate(Math.PI / 5)
      c.beginPath()
      c.ellipse(0, 19, 6.4, 14, 0.38, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
    type(c, 'ATHLETA', 51, 96, 'bold 23px Helvetica,Arial', '#fff', 90)
  })
  put('refWindow', 312, 64, (c, w, h) => {
    type(c, 'Reformation', w / 2, h * 0.52, '49px Arial', '#fffaf2', 300)
  })
  put('lobby', 237, 74, (c, w, h) => {
    type(c, '1 0 2 5', w * 0.5, h * 0.51, '64px Helvetica,Arial', '#fff1cc', 214)
  })
  put('furniture', 308, 56, (c, w, h) => {
    type(c, '7 T H   A V E N U E', w * 0.5, h * 0.52, '38px Helvetica,Arial', '#fff8ec', 290)
  })
  put('coffeeRound', 158, 158, (c, w, h) => {
    const green = '#00634b'
    c.translate(w / 2, h / 2)
    for (const [r, color] of [
      [77, '#263d36'],
      [72, '#fffeed'],
      [68, green],
      [48, '#fffceb'],
      [45, green],
    ]) {
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * Math.PI)
      c.fillStyle = color
      c.fill()
    }
    // The projecting medallion uses a simple coffee-bean illustration.
    for (const word of ['STARBUCKS', 'COFFEE']) {
      c.save()
      const dir = word === 'COFFEE' ? -1 : 1
      const step = 0.296
      c.rotate((-dir * step * (word.length - 1)) / 2)
      for (const glyph of word) {
        type(c, glyph, 0, -dir * 57, 'bold 16px Helvetica,Arial', '#fdfceb', 15)
        c.rotate(step * dir)
      }
      c.restore()
    }
    c.rotate(0.59)
    c.fillStyle = '#fffcec'
    c.beginPath()
    c.ellipse(0, 0, 21, 33, 0, 0, 2 * Math.PI)
    c.fill()
    c.beginPath()
    c.moveTo(0, -35)
    c.bezierCurveTo(19, -8, -18, 12, 0, 36)
    c.lineWidth = 5
    c.strokeStyle = green
    c.stroke()
  })
  // Original graphic campaigns for the backlit panels, never photos.
  for (const [idx, key] of ['athlete', 'silk', 'serum'].entries())
    put(key, 124, 184, (c, w, h) => {
      const light = ['#e1aaa3', '#dfc9ad', '#9bbdd4'][idx],
        ink = ['#421f42', '#4d433b', '#253960'][idx]
      plate(c, w, h, light)
      c.fillStyle = ['#e9ccb2', '#bcc2af', '#d8e5ed'][idx]
      c.beginPath()
      c.arc(41, 144, 84, 0, Math.PI * 2)
      c.fill()
      if (idx === 2) {
        for (const [x, y, c1, c2] of [
          [82, 61, '#47688a', '#b6a17d'],
          [51, 84, '#e8edf0', '#979ea0'],
        ]) {
          c.fillStyle = '#2c3b555e'
          c.fillRect(x - 11, y + 3, 32, 66)
          c.fillStyle = c1
          c.fillRect(x - 16, y, 32, 66)
          c.fillStyle = c2
          c.fillRect(x - 11, y - 23, 22, 22)
          c.fillStyle = '#fcf7ec'
          c.fillRect(x - 13, y + 16, 26, 29)
          c.fillStyle = '#273c5b'
          c.fillRect(x - 8, y + 23, 16, 4)
          c.fillRect(x - 5, y + 32, 10, 2)
        }
      } else {
        const dark = idx ? '#392924' : '#37223b'
        c.fillStyle = dark
        c.beginPath()
        c.ellipse(67, 43, 17, 23, 0.2, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = idx ? '#b97950' : '#8e4c38'
        c.beginPath()
        c.ellipse(62, 42, 11, 14, 0.35, 0, Math.PI * 2)
        c.fill()
        const path = (d, col) => {
          c.fillStyle = col
          c.fill(new Path2D(d))
        }
        path('M60 50L69 48L72 64L59 67Z', idx ? '#b97950' : '#8e4c38')
        if (idx) {
          path(
            'M55 58L74 55L89 61L94 90L82 94L80 82L81 101L100 156L18 156L47 101L48 81L37 96L26 89L40 63Z',
            '#85483d',
          )
          for (let k = 0; k < 60; k++) {
            const x = 50 + 28 * Math.sin(k * 0.9) * Math.cos(k * 0.53)
            const y = 103 + ((k * 39) % 48)
            c.fillStyle = k % 3 ? '#efca9e' : '#395034'
            c.beginPath()
            c.arc(x + 12, y, 2, 0, Math.PI * 2)
            c.fill()
          }
          path('M32 92L42 90L61 102L57 107L23 98Z', '#c1876a')
        } else {
          path(
            'M51 60L75 55L91 69L101 89L117 71L119 82L102 105L80 94L73 114L29 108L43 78L22 80L13 110L6 104L12 66Z',
            '#f9eddb',
          )
          path('M30 103L74 110L105 161L82 161L54 133L42 160L16 160Z', dark)
        }
      }
      type(
        c,
        ['ATHLETA', 'Reformation', 'bluemercury'][idx],
        62,
        14,
        idx === 0 ? 'bold 17px Arial' : '18px Georgia',
        ink,
        113,
      )
      c.fillStyle = ink
      c.fillRect(32, 166, 60, 2)
      c.fillRect(44, 171, 36, 1)
    })
  put('powellsCouch', 413, 70, (c, w, h) => {
    plate(c, w, h, '#ab3031')
    type(c, 'POWELL’S BOOKS', w / 2, h * 0.53, 'bold 48px Georgia', '#fff5e2', 385)
  })
  put('bluemercuryBlade', 520, 142, (c, w, h) => {
    plate(c, w, h, '#2a3555')
    c.scale(2, 2)
    type(c, 'bluemercury', 130, 28, 'bold italic 42px Helvetica,Arial', '#dfecff', 238)
    type(c, 'm a k e u p   •   s k i n c a r e   •   s p a', 130, 55, '12px Arial', '#e6edfa', 215)
  })
}

export function lettering() {
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  if (canvas) canvas.width = canvas.height = 2048
  const ctx = canvas?.getContext('2d'),
    coords = {}
  const images = []
  function put(key, w, h, paint) {
    images.push({ key, w, h, paint })
  }

  // Reserve one column for the 740px vertical sign. Sort the remaining strips by height.
  // Fill gaps left by wide shop names with narrower artwork, with a 4px gutter.
  function pack() {
    const shelves = []
    const blade = images.find((image) => image.key === 'hung')
    let next = 2
    for (const { key, w, h, paint } of images.sort((a, b) => b.h - a.h || b.w - a.w)) {
      let row = key === 'hung' ? { x: 2, y: 2 } : shelves.find((s) => s.x + w <= 2046)
      if (!row) {
        row = { x: next < blade.h + 6 ? blade.w + 6 : 2, y: next }
        shelves.push(row)
        next += h + 4
      }
      const { x, y } = row
      if (x + w > 2046 || y + h > 2046 || coords[key])
        throw Error('Lettering atlas overflow or duplicate ' + key)
      row.x += w + 4
      coords[key] = [2 * x, 2 * y, 2 * w, 2 * h]
      if (ctx) {
        ctx.save()
        ctx.translate(x, y)
        ctx.beginPath()
        ctx.rect(0, 0, w, h)
        ctx.clip()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        paint(ctx, w, h)
        ctx.restore()
      }
    }
  }
  function ink(c, text, x, y, w, font, color, stretch = 1) {
    c.save()
    c.fillStyle = color
    c.font = font
    c.translate(x, y)
    c.scale(w / Math.max(1, c.measureText(text).width), stretch)
    c.fillText(text, 0, 0)
    c.restore()
  }
  for (const [key, [name, bg, fg, font, w = 505, h = 120]] of Object.entries(art)) {
    if (key === 'hung') continue
    put(key, w, h, (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      const lines = name.split('\n')
      lines.forEach((s, j) =>
        ink(
          c,
          s,
          w / 2,
          h / 2 + ((j - (lines.length - 1) / 2) * h) / (lines.length + 0.28) + 2,
          w * 0.9,
          font,
          fg,
        ),
      )
      if (['hello', 'deschutes'].includes(key)) {
        c.strokeStyle = '#d3aa65'
        c.lineWidth = 4
        c.strokeRect(5, 5, w - 10, h - 10)
      }
    })
  }
  const [, bg, fg, font, w, h] = art.hung
  put('hung', w, h, (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.fillStyle = fg
    c.font = font
    const letters = [...art.hung[0]]
    letters.forEach((s, j) => c.fillText(s, w / 2, ((j + 0.55) * h) / letters.length))
    c.strokeStyle = '#7dc5b1'
    c.lineWidth = 4
    c.strokeRect(5, 5, w - 10, h - 10)
  })
  for (const [key, text, bg, fg, h, font] of [
    ['marquee', 'POWELL’S BOOKS', '#f6eac9', '#201f1f', 136, 'bold 141px Georgia, serif'],
    ['used', 'U S E D   &   N E W   B O O K S', '#b62f32', '#fff4d5', 65, 'bold 59px Arial'],
    [
      'books',
      'WELCOME   TO    POWELL’S    CITY    OF    BOOKS',
      '#f5e9cf',
      '#201f22',
      96,
      'bold 58px monospace',
    ],
  ]) {
    put(key, 1600, h, (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      if (key === 'books') {
        c.fillStyle = '#cbc7bf'
        for (let i = 6; i < h; i += 21) c.fillRect(0, i, w, 1.6)
      }
      ink(c, text, w / 2, h * 0.53, w * (key === 'marquee' ? 0.96 : 0.84), font, fg)
    })
  }
  const plate = (c, w, h, col) => {
    c.fillStyle = col
    c.fillRect(0, 0, w, h)
  }
  const type = (c, s, x, y, font, col, w) => {
    c.fillStyle = col
    c.font = font
    c.fillText(s, x, y, w)
  }
  put('forest', 219, 134, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#122a32')
    sky.addColorStop(1, '#ce873d')
    plate(c, w, h, sky)
    c.fillStyle = '#ddba74'
    c.beginPath()
    c.arc(191, 35, 22, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#5a7266', '#2e4e4a', '#122a2e'][j]
      for (let k = 0; k < 38; k++) {
        const x = k * 7,
          h = 53 + j * 22 + 17 * Math.sin(x * 0.046 + j) + 13 * Math.sin(x * 0.27 + j)
        c.beginPath()
        c.moveTo(x, h)
        c.lineTo(x - 11, 151)
        c.lineTo(x + 13, 151)
        c.fill()
      }
    }
    type(c, 'OREGON', 65, 30, 'bold 24px Georgia', '#fff2cf', 115)
    type(c, 'F O R E S T S', 156, 123, 'bold 18px Arial', '#fff2cf', 135)
  })

  for (const shop of retail) {
    const [title, paper, inkColor, font] = shop.art
    const lines = title.split('|')
    const width = ['dr-martens', 'shake-shack', 'union-way', 'buffalo-exchange'].includes(shop.id) ? 506 : 264
    put(shop.id, width, 68, (c, w, h) => {
      if (shop.id !== 'shake-shack') {
        c.fillStyle = '#' + paper
        c.fillRect(0, 0, w, h)
      }
      if (shop.id === 'sizzle-pie') {
        c.shadowBlur = 4
        c.shadowColor = '#ff3823'
        ink(c, 'SIZZLE PIE', w / 2, h * 0.538, w * 0.966, '900 50px Helvetica,Arial', '#ff6555', 1.54)
        return
      }
      if (custom[shop.id]) {
        const [cw, ch, draw] = custom[shop.id]
        c.scale(w / cw, h / ch)
        draw(c, cw, ch)
        return
      }
      const rows = lines.length
      for (const [i, s] of lines.entries()) {
        const text = font === 'spaced' && s.length < 12 ? [...s].join(' ') : s
        ink(
          c,
          text,
          w / 2,
          h * ((i + 0.5) / rows) + 1,
          w * (i ? 0.64 : 0.87),
          fonts[font],
          '#' + inkColor,
          rows === 1 ? 1.32 : i ? 0.59 : 0.83,
        )
      }
      if (shop.id === 'dr-martens') {
        c.fillStyle = '#f3cd17'
        for (let x = 6; x < w - 8; x += 14) c.fillRect(x, h - 4, 8, 2.4)
      }
    })
  }
  bookArt(put)
  streetArt(put)
  pack()
  return { canvas, stretch: true, rect: (key) => coords[key] }
}
