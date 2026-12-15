import * as T from 'three'
import { outsideRing, westBlock, courtIndex } from '../../world/tigard/plan.js'
import { rooms } from '../../world/tigard/rooms.js'
import { randomStream } from '../city/kit.js'

// Original seasonal artwork, product wrapping, screens and illustrated
// menu boards. These are small in-world objects inside the displays.
// The building openings, doors and window interiors are always 3D.
export function createPrints() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')
  const rand = randomStream(1981)
  const frames = new Map()
  const chalk = '#fff5e8',
    coal = '#221f20',
    gold = '#e7c281',
    red = '#c32639'
  let x = 0,
    y = 0,
    row = 0
  function page(id, w, h, draw) {
    if (x + w > 2048) {
      x = 0
      y += row
      row = 0
    }
    if (y + h > 2048) throw Error('Tigard display sheet overflow')
    frames.set(id, [x + 3, y + 3, w - 6, h - 6])
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    c.scale(w / 300, h / 420)
    draw()
    c.restore()
    x += w
    row = Math.max(row, h)
  }
  function box(color, x = 0, y = 0, w = 300, h = 420) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function path(color, d, width = 0) {
    const p = new Path2D(d)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke(p)
    } else {
      c.fillStyle = color
      c.fill(p, 'evenodd')
    }
  }
  function oval(color, x, y, r, h = r, a = 0, width = 0) {
    c.beginPath()
    c.ellipse(x, y, r, h, a, 0, Math.PI * 2)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function band(x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function font(str, size, x, y, col = chalk, face = '600', max = 272) {
    c.fillStyle = col
    c.font =
      face + ' ' + size + 'px ' + (face === 'normal' ? 'Georgia,serif' : '"Helvetica Neue",Arial,sans-serif')
    c.textAlign = 'center'
    c.fillText(str, x, y, max)
  }
  function starburst(x, y, r, color) {
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    path(color, 'M0 -1Q.06 -.06 1 0Q.06 .06 0 1Q-.06 .06 -1 0Q-.06 -.06 0 -1')
    c.restore()
  }
  function cup(x, y, n, color, lid) {
    c.save()
    c.translate(x, y)
    c.scale(n, n)
    oval('#110c0c66', 9, 53, 36, 8)
    path(band(-31, 0, 31, 0, '#9c9084', chalk, color, '#b7a89b'), 'M-31 -40L-22 52Q0 60 22 52L31 -40Z')
    oval(lid, 0, -40, 32, 10)
    box(lid, -33, -43, 66, 7)
    oval(lid, 0, -46, 30, 9)
    oval('#fff5dc40', -4, -47, 22, 5)
    oval('#213e34', 0, 4, 13, 15)
    starburst(0, 4, 8, gold)
    c.restore()
  }
  const poster = (id, draw) => page(id, 256, 352, draw)
  poster('nord-window', () => {
    box(band(0, 0, 300, 420, '#0c241b', '#274b32', '#152f24'))
    for (let i = 0; i < 31; i++) {
      const x = rand() * 300,
        y = rand() * 408
      const col = [gold, '#f2b0b8', red, chalk][i % 4]
      if (i % 4) starburst(x, y, rand() * 17 + 4, col)
      else oval(col, x, y, rand() * 32 + 12)
    }
    c.save()
    c.translate(148, 201)
    c.rotate(-0.079)
    font('OH, WHAT', 54, 0, -8, '#fff1c8', '900')
    font('FUN!', 79, 0, 65, '#fff1c8', '900')
    c.restore()
    font('N O R D S T R O M', 12, 150, 390, chalk, '400')
  })
  poster('ebar-board', () => {
    box('#15281f')
    font('E B A R', 36, 150, 64, gold, 'normal')
    box(gold, 57, 88, 186, 2)
    font('Our winter best', 32, 150, 146, chalk, 'normal')
    font('COFFEE      ·      COCOA      ·      TEA', 12, 150, 175, gold, '400')
    for (let i = -1; i <= 1; i++)
      cup(
        151 + 77 * i,
        270 - 18 * Math.abs(i),
        i === 0 ? 1.26 : 0.96,
        i === 0 ? '#e9484c' : '#eed395',
        '#514e42',
      )
    for (let i = 0; i < 12; i++) starburst(rand() * 286, 197 + rand() * 162, 3 + 6 * rand(), chalk)
    font('N O R D S T R O M', 13, 150, 392, gold, '500')
  })
  poster('apothecary', () => {
    box('#f2e7c9')
    c.strokeStyle = '#51311d'
    c.lineWidth = 2
    c.strokeRect(14, 14, 272, 392)
    font('APOTHECARY', 26, 150, 63, '#573a2a', 'normal')
    font('S I N C E   1 8 5 1', 12, 150, 92, '#573a2a', '600')
    for (let i = 0; i < 19; i++) {
      const t = i * 0.32
      oval(i % 2 ? '#c18524' : '#e7ad45', 150 + 56 * Math.cos(t), 198 + 56 * Math.sin(t), 36, 12, t)
    }
    oval('#744729', 150, 198, 32)
    for (let i = 0; i < 36; i++) oval('#db8b27', 127 + rand() * 43, 177 + rand() * 42, rand() * 3 + 1)
    font('Calendula', 42, 150, 345, '#51311d', 'normal')
    font('F A C I A L   T O N E R', 12, 150, 373, '#51311d', '600')
  })
  poster('spectrum', () => {
    box(band(30, 0, 280, 420, '#101721', '#2c3946', '#212327'))
    for (let i = 0; i < 18; i++) {
      const y = 130 + i * 9
      c.save()
      c.translate(141, y)
      c.rotate(-0.286)
      oval(band(-149, 0, 157, 0, '#e45318', '#ffdd40', '#a4c32b', '#40aee1', '#c888de'), 0, 0, 156, 40, 0, 2.5)
      c.restore()
    }
    font('P R I Z M', 46, 150, 339, chalk, '900')
    font('L E N S   T E C H N O L O G Y', 12, 150, 370, '#cbdfef', '400')
  })
  for (const [id, a, b, title] of [
    ['rose', '#d7ada8', '#b72d42', 'BLUSH'],
    ['bottle', '#c4d2c2', '#3d6551', 'SERUM'],
    ['blue', '#a4dbef', '#324f89', 'HYDRATE'],
    ['cream', '#f9e9df', '#bc7566', 'THE EDIT'],
  ]) {
    poster(id, () => {
      box(band(60, 50, 230, 400, a, chalk, a))
      oval(b + '37', 96, 245, 109, 118)
      c.save()
      c.translate(158, 214)
      c.rotate(-0.22)
      const gradient = band(-49, 0, 51, 0, b, '#ffffff', a, b, b)
      oval('#36171744', 22, 95, 70, 15, -0.092)
      box(gradient, -49, -56, 98, 156)
      oval(gradient, 0, 100, 49, 10)
      oval(gradient, 0, -56, 49, 16)
      box(band(-28, 0, 28, 0, coal, '#b59e8e', '#57473b', coal), -29, -119, 58, 66)
      oval(coal, 0, -119, 29, 6)
      box('#fff5edf2', -42, -9, 84, 68)
      font(title, 12, 0, 18, coal, '600', 77)
      font('E D I T I O N', 7, 0, 35, coal, '400', 64)
      c.restore()
      font(title, 33, 150, 374, b, '900')
      font('B E A U T Y   S T U D I O', 9, 150, 394, coal, '400')
    })
  }
  poster('moon', () => {
    box(band(0, 0, 240, 430, '#221d28', '#41324f', '#b47152'))
    const metal = band(38, 77, 229, 312, '#b78957', chalk, '#ce9152', '#795732', '#fffce4')
    for (const r of [109, 102, 97]) oval(metal, 147, 184, r, r, 0, r === 109 ? 5 : 2)
    for (let i = 0; i < 27; i++) {
      const a = (Math.PI * 2 * i) / 27
      oval(metal, 147 + 99 * Math.sin(a), 184 + 99 * Math.cos(a), 3)
    }
    path(metal, 'M110 277L147 239L185 277L147 319Z')
    path(chalk, 'M110 277L147 266L185 277L147 319Z')
    starburst(187, 276, 29, chalk)
    font('F I N E   J E W E L R Y', 14, 150, 374, chalk, '400')
  })
  for (const [i, colors] of [
    ['cascades', ['#21567a', '#eae3c3', '#eda739', '#417567', '#132d33']],
    ['summit', ['#213850', '#efbd8a', '#f7f2de', '#af5748', '#30303e']],
    ['winter', ['#513749', '#d6c2bb', '#f4d6bc', '#55536e', '#202335']],
    ['trail', ['#276048', '#cfdfaa', '#eeb445', '#316158', '#191b26']],
  ]) {
    poster(i, () => {
      box(band(0, 0, 0, 300, colors[0], colors[1]))
      oval(colors[2], 184, 136, 56)
      for (let j = 0; j < 4; j++) {
        const peak = j === 0 ? 160 : 116 + rand() * 117
        const y = j === 0 ? 111 : 147 + j * 48
        let d = 'M-10 430'
        for (let u = -5; u < 311; u += 7)
          d += 'L' + u + ' ' + (y + Math.abs(u - peak) * 0.673 + rand() * 10 + Math.sin(u * 0.105) * 6)
        path(colors[Math.min(3 + j, 4)], d + 'L312 441Z')
        if (!j) path('#fcf7e3', 'M87 168L159 111L216 151L179 143L191 166L147 141L125 165L138 143Z')
      }
      for (let j = 0; j < 26; j++) {
        const u = rand() * 300,
          t = 219 + rand() * 141
        for (let i = 0; i < 4; i++)
          path(
            '#172329',
            'M' + (u - 6 - i * 2) + ' ' + (t + 12 * i) + 'l' + (6 + i * 2) + ' -29l' + (6 + i * 2) + ' 29Z',
          )
      }
      font(i === 'summit' ? 'THE SUMMIT' : 'P A C I F I C', 31, 150, 54, chalk, '900')
      font(i === 'summit' ? 'FOOD  COLLECTION' : 'N O R T H W E S T', 14, 150, 78, chalk, '400')
      font('O R E G O N', 14, 150, 392, chalk, '500')
    })
  }
  for (const [id, a, b, kind] of [
    ['textiles', '#452331', '#d07564', 'C A S H M E R E'],
    ['linen', '#c8a989', '#f8ddbc', 'L I N E N'],
    ['indigo', '#1d3152', '#708aac', 'D E N I M'],
  ]) {
    poster(id, () => {
      box(a)
      for (let i = 0; i < 6; i++) {
        const x = i * 52 - 40
        path(
          band(x, 120, x + 76, 0, a, b, a),
          'M' + x + ' -5 q74 134 19 257t7 182h76q-51 -141 -10 -227t-19 -212Z',
        )
      }
      for (let r = 1; r <= 12; r++) oval('#ffffff24', 153, 222, 100 + r, 102 + r * 0.32, 0.3, 0.7)
      font(kind, 29, 150, 229, chalk, 'normal')
      font('THE COLLECTION', 11, 150, 254, chalk, '500')
    })
  }

  // Landscape surfaces. Board text describes categories, never prices.
  const board = (id, draw) =>
    page(id, 400, 222, () => {
      c.scale(1, 420 / 168)
      draw()
    })
  const menus = [
    ['tea', 'MILK TEA', 'House tea', 'Tea     •     Boba', '#37594a', '#b16e37'],
    ['bun', 'BAKERY', 'Baked today', 'Breads     •     Pastries', '#7f372a', '#bf6438'],
    ['juice', 'JUICE', 'Fresh blends', 'Smoothies     •     Fruit', '#8b411b', '#e07b1c'],
    ['pretzel', 'PRETZELS', 'From the oven', 'Salted     •     Cinnamon', '#245590', '#f5a836'],
    ['coffee', 'ESPRESSO', 'Coffee & tea', 'Latte     •     Mocha', '#143f30', '#96643b'],
    ['pastry', 'SWEETS', 'Something sweet', 'Chocolate     •     Cream', '#632731', '#bc6742'],
    ['crepe', 'CRÊPES', 'Sweet & savory', 'Chocolate     •     Fruit', '#403531', '#d69345'],
  ]
  for (const [id, title, sub, line, deep, light] of menus) {
    board(id, () => {
      box(band(0, 0, 320, 161, '#e1d2b5', '#fff4dc'))
      box(deep, 116, 0, 184, 168)
      oval('#31232366', 76, 88, 62, 64)
      oval('#fff7e8', 70, 81, 65)
      oval('#f0d7b4', 70, 81, 57)
      if (['tea', 'coffee', 'juice'].includes(id)) {
        cup(67, 79, 1.04, light, deep)
      } else if (id === 'pretzel') {
        for (const [color, width] of [
          ['#793f18', 18],
          ['#d2842d', 15],
          ['#f0aa52', 9],
        ]) {
          path(
            color,
            'M103 108C97 63 72 32 45 46C19 60 33 121 70 116C110 115 126 54 96 45C69 36 48 69 40 108',
            width,
          )
        }
        for (let i = 0; i < 22; i++) oval(chalk, 42 + rand() * 52, 49 + rand() * 52, 1.24)
      } else if (id === 'bun' || id === 'pastry') {
        for (const [x, y, a] of [
          [45, 58, -0.32],
          [91, 62, 0.64],
          [69, 98, -0.05],
        ]) {
          oval('#703313', x, y + 5, 24, 23, a)
          oval(band(x, y - 21, x, y + 19, '#fbd582', '#a8481b', '#fdc772'), x, y, 24, 22, a)
          for (let j = 1; j <= 3; j++)
            oval(id === 'bun' ? '#ffe7b4' : '#fff9e3', x, y, 5.85 * j, 5.1 * j, a, 2.3)
        }
      } else if (id === 'crepe') {
        path('#71361b', 'M23 67Q78 5 126 68L67 135Z')
        path('#f2bf66', 'M26 67Q68 39 123 67L67 135Z')
        path('#f9d98c', 'M35 62L113 80L67 135Z')
        for (let i = 0; i < 10; i++) oval(i % 2 ? '#cc2735' : '#fff9e3', 37 + i * 8, 52 + Math.sin(i) * 5, 6, 8)
        path('#512b20', 'M34 66L106 82L57 87L88 98L65 101', 3.1)
      }
      font(title, 21, 211, 50, '#fff6e5', '900', 154)
      box(gold, 150, 66, 120, 1.2)
      font(sub, 17, 210, 97, '#fff1d8', 'normal', 149)
      font(line, 11, 210, 128, '#f5e7cf', '500', 155)
    })
  }
  // The work-zone notices are original in-game artwork, without opening dates.
  board('work-site', () => {
    box('#124044')
    for (let i = 0; i < 7; i++) oval('#518185', 244, 91, 51 + i * 11, 51 + i * 11, 0, 1.05)
    path('#295c59', 'M120 169L219 67L238 91L258 62L320 116V181Z')
    path('#d8cda9', 'M200 87L219 67L238 91L221 83L219 90L214 81ZM242 84L258 62L282 84L258 74L253 82L251 77Z')
    path('#0d3132', 'M75 173L178 105L186 117L212 99L239 118L282 94L310 126V170Z')
    box('#d7ad6a', 16, 18, 93, 2)
    font('W A S H I N G T O N   S Q U A R E', 8.2, 88, 34, '#f2d49c', '500', 145)
    font('Renovation', 32, 102, 78, chalk, 'normal', 177)
    font('in progress', 31, 96, 109, chalk, 'normal', 168)
    font('F O O D   C O U R T   C L O S E D', 9.4, 99, 143, chalk, '700', 167)
  })
  board('work-landscape', () => {
    box(band(0, 0, 0, 160, '#294f59', '#ead8bf', '#8eada3'))
    oval('#ffdfa7', 87, 64, 34)
    path('#5e7c74', 'M-4 106L52 75L85 93L123 53L164 92L202 47L311 106V179H-5Z')
    path('#fff4d9', 'M184 68L202 47L240 68L206 60L211 66L198 60ZM102 75L123 53L139 69L121 62L120 65L114 63Z')
    path('#254742', 'M-7 111Q79 76 135 104Q184 128 311 88V171H-5Z')
    for (let j = 0; j < 34; j++) {
      const x = j * 9,
        y = 67 + 32 * rand()
      path('#173834', 'M' + x + ' ' + y + 'l-6 16h3l-6 15h4l-7 17h23l-6 -17h4l-7 -15h4Z')
    }
    box('#193733', 0, 125, 300, 44)
    font('W A S H I N G T O N    S Q U A R E', 12, 150, 149, chalk, '600')
  })
  board('work-restricted', () => {
    box('#fff9ea')
    box('#222222', 5, 5, 290, 158)
    box('#fff9ea', 9, 9, 282, 150)
    box('#d75028', 10, 9, 280, 54)
    font('WARNING', 37, 150, 50, '#fffaf7', '900')
    font('CONSTRUCTION AREA', 22, 150, 98, coal, '900')
    font('AUTHORIZED PERSONNEL ONLY', 14, 150, 132, coal, '600')
  })
  board('gift', () => {
    box(band(0, 0, 300, 160, '#940623', '#e54b55'))
    for (let j = 0; j < 34; j++) starburst(rand() * 300, rand() * 158, rand() * 11 + 3, j % 2 ? gold : chalk)
    box('#c51d37', 24, 34, 252, 102)
    font('THE GIFT EDIT', 28, 150, 85, chalk, '900', 233)
    font('S  E  P  H  O  R  A', 11, 150, 112, chalk, '400')
  })
  board('horizon', () => {
    box(band(0, 0, 300, 171, '#ede4d5', '#d7b999'))
    for (let j = 0; j < 3; j++) {
      const u = 57 + 92 * j
      oval(['#ea6a36', '#eaac3e', '#224f51'][j], u, 86, 73)
      oval(['#eda837', '#563783', '#9dc2e8'][j], u + 11, 89, 54)
      oval(['#d2a695', '#70aeaa', '#12244f'][j], u + 21, 87, 39)
    }
  })
  board('apothecary-card', () => {
    box('#f4edcf')
    c.lineWidth = 3
    c.strokeStyle = '#53432e'
    c.strokeRect(11, 10, 278, 148)
    font('APOTHECARY', 24, 150, 55, '#624c38', 'normal')
    font('SKINCARE', 38, 150, 99, '#433326', 'normal')
    font('S I N C E   1 8 5 1', 12, 150, 132, '#614b39', '600')
  })
  board('counter', () => {
    box('#151414')
    font('C O F F E E', 18, 150, 33, gold, '600')
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++) {
        const u = 56 + 94 * k,
          v = 65 + i * 24
        font(
          [
            'LATTE',
            'MOCHA',
            'CAPPUCCINO',
            'ESPRESSO',
            'BREW',
            'BLACK TEA',
            'GREEN TEA',
            'MATCHA',
            'COCOA',
            'CHAI',
            'ICED TEA',
            'COLD BREW',
          ][i + k * 4],
          10,
          u,
          v,
          chalk,
          '500',
          75,
        )
        box('#c0a389', u - 32, v + 6, 64, 0.7)
      }
  })
  board('winter-art', () => {
    box('#0c3334')
    for (let i = 0; i < 5; i++) starburst(i % 2 ? 63 : 228, 27 + i * 27, 13, gold)
    font('H O L I D A Y', 19, 149, 74, chalk, '500')
    font('in the Square', 24, 149, 105, chalk, 'normal')
  })
  // Product graphics, cosmetic tester strips and small rectangular cards.
  for (const [i, key] of [
    'MINIS',
    'GLOW',
    'ROSE',
    'MILK',
    'PURE',
    'HYDRA',
    'SALVE',
    'BALM',
    'LIP',
    'SKIN',
    'FACE',
    'MASK',
    'WASH',
    'BODY',
    'OIL',
    'EAU',
  ].entries()) {
    page('box-' + i, 128, 136, () => {
      const dark = i === 3 || i === 15
      const fg = dark ? chalk : coal
      box(dark ? '#262529' : ['#fae2e1', '#fff3d0', '#d6e4ec', '#ebe2d8'][i % 4])
      if (i % 2 === 0) starburst(150, 84, 36, i % 3 ? red : coal)
      else font('N º 0' + (i + 1), 31, 150, 80, fg, '400')
      font(key, 66, 150, 211, fg, i % 2 ? 'normal' : '700', 243)
      box(fg, 79, 238, 142, 3)
      for (let j = 0; j < 3; j++) box(fg, 54 + 9 * j, 273 + 17 * j, 192 - 18 * j, 5)
      font('0.5  FL  OZ', 16, 150, 386, fg, '500')
    })
  }
  for (const [i, key] of [
    'LIP',
    'FACE',
    'SKINCARE',
    'HAIR',
    'EYES',
    'NEW',
    'MINIS',
    'FRAGRANCE',
    'CHEEKS',
    'GIFTS',
    'MASKS',
    'BODY',
    'BRUSHES',
    'LASHES',
    'MAKEUP',
    'BROW',
  ].entries()) {
    page('test-' + i, 256, 50, () => {
      box(coal)
      c.scale(1, 5)
      font(key, 32, 150, 55, chalk, '400', 248)
    })
  }
  for (let i = 0; i < 8; i++)
    page('screen-' + i, 256, 180, () => {
      const colors = [
        ['#093333', '#74f6d0', '#daffe5'],
        ['#801f35', '#c161a5', '#ffdabd'],
        ['#071451', '#6966c7', '#8ad8fb'],
        ['#7d250a', '#e36638', '#fff790'],
      ][i % 4]
      box(colors[0])
      for (let j = 0; j < 4; j++)
        oval(band(j * 74, 0, 200, 361, ...colors), 66 + j * 82, 80 + j * 77, 166, 207, 0.5)
      if (i > 3) {
        box('#ffffff96', 51, 336, 203, 42)
        for (let n = 0; n < 8; n++) oval(n % 2 ? colors[0] : colors[1], 69 + n * 24, 357, 8, 10)
      } else {
        font('9:41', 68, 150, 119, chalk, '500')
        box('#fffafa', 109, 391, 82, 5)
      }
    })
  // Reuse the actual 1F outline and tenant centres. Orient the diagram like
  // the mall map, with its long north-south axis across the glass.
  const directory = rooms.filter((r) => r.slug !== 'sephora')
  const deep = '#163b3c'
  page('court-plan', 256, 256, () => {
    c.scale(1, 1.4)
    box('#f8f0dc')
    const point = (x, z) => [125 + z * 0.776, 184 - x * 0.713]
    function trace(ring) {
      c.beginPath()
      for (const [x, z] of ring) c.lineTo(...point(x, z))
      c.closePath()
      c.fillStyle = ring === westBlock ? '#f8f0dc' : '#64a197'
      c.strokeStyle = '#64a197'
      c.lineWidth = 2.2
      c.fill()
      c.stroke()
    }
    font('Directory', 32, 150, 41, deep, 'normal')
    box('#c09565', 23, 54, 254, 1.33)
    trace(outsideRing)
    trace(westBlock)
    for (const [i, { unit }] of directory.entries()) {
      const [u, v] = point(unit.x, unit.z)
      const x = u + (i % 2 ? -10 : 11),
        y = v + (unit.x > 0 ? -19 : 20)
      path(deep, 'M' + u + ' ' + v + 'L' + x + ' ' + y, 2)
      oval(deep, x, y, 10)
      font(i + 1, 13, x, y + 5, chalk)
    }
    oval('#fffdfa', ...point(courtIndex.x, courtIndex.z), 8)
    oval('#ba492e', ...point(courtIndex.x, courtIndex.z), 5)
    path('#99371f', 'M125 191L143 214', 1.5)
    font('YOU ARE HERE', 10, 171, 230, '#99371f', '700', 87)
    font('1F   /   CENTER COURT', 13, 150, 282, deep, '600')
  })
  page('court-shops', 368, 254, () => {
    box(deep)
    c.scale(1, 1.952)
    for (const [i, { unit }] of directory.entries()) {
      const y = 27 + i * 42
      oval(gold, 29, y, 12.7)
      font(i + 1, 15, 29, y + 5.4, deep)
      font(unit.name, 16, 153, y + 5.8, chalk, '500', 202)
      font(unit.z > 0 ? '→' : '←', 20, 266, y + 7, gold)
      box('#ffffff39', 22, y + 21, 254, 0.8)
    }
    box(gold, 0, 176, 300, 40)
    font('F    /   ALL STORES', 14, 150, 201, deep)
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshBasicMaterial({ map, vertexColors: true, alphaTest: 0.25 })
  return { material, frames }
}

// Collect cards per cell. Nearby merchandise, out-of-reach posters and
// small wayfinding boards use a single material, released with the cell.
export function collatePrints(parent, stock) {
  const positions = [],
    uv = [],
    colors = [],
    indices = []
  function at(f, a) {
    return (id, t, y, s, w, h, b = 0, intensity = 0.83, tilt = 0) => {
      const rect = stock.frames.get(id)
      if (!rect) throw Error('Unknown display ' + id)
      const [X, Y, Z] = f.point(t, y, s)
      const dx = Math.cos(a + b) * w,
        dz = Math.sin(a + b) * w
      const index = positions.length / 3
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const v = h * (j - 0.5),
          projected = v * Math.sin(tilt)
        positions.push(
          X + dx * (i - 0.5) - Math.sin(a + b) * projected,
          Y + v * Math.cos(tilt),
          Z + dz * (i - 0.5) + Math.cos(a + b) * projected,
        )
        colors.push(intensity, intensity, intensity)
        uv.push((rect[0] + i * rect[2]) / 2048, 1 - (rect[1] + (1 - j) * rect[3]) / 2048)
      }
      indices.push(index, index + 1, index + 2, index, index + 2, index + 3)
    }
  }
  function finish() {
    if (!indices.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    parent.add(new T.Mesh(g, stock.material))
  }
  return { at, finish }
}
