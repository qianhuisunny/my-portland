import retail from '../../world/pearl-chinatown/retail.json' with { type: 'json' }
import { custom } from './shop-signs.js'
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

export function lettering() {
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas')
  if (canvas) canvas.width = canvas.height = 2048
  const ctx = canvas?.getContext('2d'),
    coords = {}
  let x = 2,
    y = 2,
    row = 0
  function put(key, w, h, paint) {
    if (x + w + 2 > 2048) {
      x = 2
      y += row + 4
      row = 0
    }
    if (y + h + 2 > 2048 || coords[key]) throw Error('Lettering atlas overflow or duplicate ' + key)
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
    row = Math.max(row, h)
    x += w + 4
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
  // Pack the historic vertical blade in its own column.
  y += row + 4
  x = 2
  row = 0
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
  const left = x
  for (const [key, text, bg, fg, h, font] of [
    ['marquee', 'POWELL’S BOOKS', '#fff9ec', '#151617', 136, 'bold 141px Georgia, serif'],
    ['used', 'U S E D   &   N E W   B O O K S', '#b7202b', '#fff9ed', 65, 'bold 59px Arial'],
    [
      'books',
      'W E L C O M E    T O    P O W E L L’S    C I T Y    O F    B O O K S',
      '#fff8e7',
      '#201f22',
      96,
      'bold 41px monospace',
    ],
  ]) {
    row = 0
    x = left
    put(key, 1600, h, (c, w, h) => {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      if (key === 'books') {
        c.fillStyle = '#cbc7bf'
        for (let i = 6; i < h; i += 21) c.fillRect(0, i, w, 1.6)
      }
      ink(c, text, w / 2, h * 0.53, w * (key === 'marquee' ? 0.96 : 0.84), font, fg)
    })
    y += h + 4
  }
  x = left
  row = 0
  for (const shop of retail) {
    const [title, paper, inkColor, font] = shop.art
    const lines = title.split('|')
    const width = ['dr-martens', 'shake-shack', 'union-way', 'buffalo-exchange'].includes(shop.id) ? 506 : 264
    if (x + width > 2046) {
      y += row + 4
      row = 0
      x = left
    }
    put(shop.id, width, 68, (c, w, h) => {
      c.fillStyle = '#' + paper
      c.fillRect(0, 0, w, h)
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
  x = 2
  y += row + 4
  row = 0
  bookArt(put)
  return { canvas, stretch: true, rect: (key) => coords[key] }
}
