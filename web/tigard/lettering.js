import { lidMark } from '../../shops/washington-square-apple/art.js'
import { storefrontMark } from './wordmarks.js'
import { signs, white, charcoal, navy } from './identity.js'

const fonts = {
  sans: '400 90px "Helvetica Neue",Arial,sans-serif',
  light: '300 90px "Avenir Next","Helvetica Neue",Arial,sans-serif',
  medium: '500 90px Avenir,"Helvetica Neue",Arial,sans-serif',
  bold: '700 90px "Helvetica Neue",Arial,sans-serif',
  heavy: '900 90px "Arial Black","Helvetica Neue",Arial,sans-serif',
  condensed: '600 90px "Avenir Next Condensed","Arial Narrow",Arial,sans-serif',
  poster: '900 90px Impact,"Arial Black",Arial,sans-serif',
  book: 'bold 90px Baskerville,Georgia,serif',
  roman: '90px "Baskerville","Times New Roman",serif',
  old: 'bold 90px Georgia,serif',
  display: '600 90px Didot,"Times New Roman",serif',
  italic: 'italic 90px Georgia,serif',
  script: 'italic 600 90px "Snell Roundhand","Brush Script MT","URW Chancery L",cursive',
  graffiti: 'italic 900 90px "Marker Felt","Comic Sans MS",cursive',
  rounded: 'bold 90px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif',
  roundscript: 'bold 90px "Chalkboard SE","Trebuchet MS",cursive',
  sport: 'italic 900 90px "Arial Black",Impact,sans-serif',
  han: 'bold 90px "Kaiti SC","STKaiti","PingFang TC",serif',
}
function paint(ctx, name) {
  const [, w, ink, label, face, space] = signs[name]
  const draw = (shape, color, thickness) => {
    if (thickness) {
      ctx.lineWidth = thickness
      ctx.strokeStyle = color
      ctx.stroke(shape)
    } else {
      ctx.fillStyle = color
      ctx.fill(shape, 'evenodd')
    }
  }
  const path = (d, col = ink, t) => draw(new Path2D(d), col, t)
  function oval(x, y, r, h = r, col = ink, t, angle = 0) {
    const p = new Path2D()
    p.ellipse(x, y, r, h, angle, 0, 2 * Math.PI)
    draw(p, col, t)
  }
  function rect(x, y, width, height, col, r = 0, t) {
    const p = new Path2D()
    p.roundRect(x, y, width, height, r)
    draw(p, col, t)
  }
  // Fit to the ink bounds (including overhangs), never to the em square.
  function word(text, x, y, width, height, style = 'medium', tracking = 0, color = ink, outline, stroke = 0) {
    ctx.save()
    ctx.font = fonts[style]
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.letterSpacing = tracking + 'px'
    const m = ctx.measureText(text)
    const top = m.actualBoundingBoxAscent,
      L = m.actualBoundingBoxLeft
    ctx.translate(x, y)
    ctx.scale(
      width / Math.max(1, L + m.actualBoundingBoxRight),
      height / Math.max(1, top + m.actualBoundingBoxDescent),
    )
    ctx.lineJoin = 'round'
    if (style === 'light' && !outline) {
      outline = color
      stroke = 2.6
    }
    if (outline) {
      ctx.strokeStyle = outline
      ctx.lineWidth = stroke
      ctx.strokeText(text, L, top)
    }
    ctx.fillStyle = color
    ctx.fillText(text, L, top)
    ctx.restore()
  }
  function star(x, y, r, color) {
    const p = new Path2D()
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5,
        R = j % 2 ? r * 0.392 : r
      p.lineTo(x + R * Math.sin(a), y - R * Math.cos(a))
    }
    p.closePath()
    draw(p, color)
  }
  const blue = '#00579c',
    red = '#d41126',
    yellow = '#ffbf16'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (label) {
    const [first, second] = label.split('|')
    if (second) {
      const subtitle =
        second.length > first.length ||
        ['Janelle James', 'Pendleton', 'L’OCCITANE', 'Kay Jewelers', 'Banter', 'Bobbie Marie'].includes(name)
      const h = subtitle ? 57 : 42
      word(first, w * 0.035, 4, w * 0.93, h, face, space)
      const span = subtitle ? 0.78 : Math.min(0.95, Math.max(0.48, (0.95 * second.length) / first.length))
      word(
        second,
        (w * (1 - span)) / 2,
        h + 14,
        w * span,
        80 - h,
        subtitle ? 'medium' : face,
        subtitle ? 10 : space,
      )
    } else {
      const h = ['script', 'graffiti'].includes(face) ? 84 : 73
      word(first, w * 0.03, (100 - h) / 2, w * 0.94, h, face, space)
    }
    return
  }
  if (storefrontMark(name, { ctx, w, ink, word, oval, path, star, rect })) return
  switch (name) {
    case 'NORDSTROM': {
      // Individually spaced channel caps. Width of a vertical stroke ~1/12 H.
      const outlines = [
        'M0 83V0L61 83V0',
        'M34 0C-11 0 -11 83 34 83S79 0 34 0Z',
        'M0 83V0H27C61 0 62 43 27 43H0 M27 43L57 83',
        'M0 0H22C81 0 81 83 22 83H0Z',
        'M51 8C36 -6 1 -1 2 19C3 42 51 38 51 61C51 87 11 88 0 74',
        'M0 0H60M30 0V83',
        'M0 83V0H27C61 0 62 43 27 43H0 M27 43L57 83',
        'M34 0C-11 0 -11 83 34 83S79 0 34 0Z',
        'M0 83V0L36 77L72 0V83',
      ]
      ctx.save()
      ctx.translate(15, 12)
      ctx.scale(0.843, 0.938)
      ctx.lineCap = 'square'
      ctx.lineJoin = 'miter'
      for (const [i, shape] of outlines.entries()) {
        path(shape, ink, 8.26)
        ctx.translate([93, 100, 88, 97, 83, 87, 88, 100, 0][i], 0)
      }
      ctx.restore()
      break
    }
    case 'SUMMIT':
      // The two M peaks step above the cap height on the atrium bridge.
      word('SU', 3, 25, 105, 71, 'heavy', -1)
      path('M110 94 L127 6 L154 61 L178 7 L200 94 L179 94 L171 54 L155 90 L138 55 L130 94Z')
      path('M176 94 L196 6 L223 58 L249 7 L268 94 L247 94 L239 59 L223 90 L205 59 L198 94Z')
      word('IT', 272, 25, 78, 70, 'heavy', 0)
      break
    case 'Apple':
      path(lidMark)
      break
    case 'SEPHORA flame':
      path('M13 98C44 79 8 60 11 39Q13 21 37 2C8 44 62 70 13 98')
      break
    case 'OAKLEY':
      path('M4 29a152 26 0 1 0 304 0a152 26 0 1 0 -304 0 M63 29a93 20 0 1 0 186 0a93 20 0 1 0 -186 0')
      word('OAKLEY', 9, 66, 294, 28, 'heavy', 20)
      break
    case 'macy’s':
      star(49, 45, 41, red)
      word('macy’s', 101, 15, 351, 76, 'medium', -4)
      star(400, 15, 10, charcoal)
      break
    case 'DICK’S':
      rect(1, 2, w - 2, 96, '#0c584a')
      word('DICK’S', 9, 9, 237, 57, 'poster', 3)
      word('SPORTING GOODS', 13, 74, 229, 17, 'heavy', 4)
      oval(192, 14, 10, 10, '#f29c35')
      path('M182 12Q197 12 198 23M187 5L195 23M185 21L201 6', '#3e352e', 1.7)
      break
    case 'YETI':
      path(
        'M3 10H37L52 36L68 10H101L66 61V90H36V61ZM104 10H174V29H133V40H171V57H133V70H175V90H104ZM179 10H256V33H233V90H202V33H179ZM261 10H291V90H261Z',
      )
      break
    case 'Arc’teryx':
      path(
        'M57 6Q99 21 111 34L131 34 160 29 171 21 174 11 188 9 201 17 208 21 224 16M120 32L103 41 96 23 84 17M139 34L127 48 119 52 97 45 88 46M158 30L150 40 145 47 167 55 170 63M167 24L175 15 165 13 151 5 155 12 161 16M190 12L204 24 219 18M84 18L73 24M80 23L71 31M82 25L76 35M91 47L84 52M93 49L85 56M166 55L174 60M166 56L166 64M207 23L226 22',
        ink,
        2.1,
      )
      for (let x = 130; x <= 157; x += 5)
        path('M' + x + ' ' + (33 - (x - 130) * 0.17) + 'q-5 4 -4 10', ink, 1.35)
      word('ARC’TERYX', 5, 69, 270, 27, 'roman', -3)
      break
    case 'TUMI':
      path(
        'M320 16H7V33H42V87M61 87V33H98V74Q98 84 111 84H164Q177 84 177 74V34M194 86V34H204L241 83H248L281 34H292V86M317 34V86',
        ink,
        6,
      )
      break
    case 'Sunglass Hut':
      oval(42, 46, 38)
      word('sunglass hut', 96, 17, 471, 69, 'roman', 0)
      break
    case 'lululemon':
      oval(50, 50, 49, 49, '#bf1030')
      path(
        'M15 73C34 86 33 58 27 40Q17 16 50 16Q83 16 73 40C67 58 66 86 85 73C74 92 50 84 58 62C65 39 64 23 50 23C36 23 35 39 42 62C50 84 26 92 15 73',
        white,
      )
      break
    case 'PANDORA':
      word('PANDORA', 6, 28, 439, 62, 'medium', 2)
      for (const k of [-1, 0, 1]) {
        const x = 285 + k * 7
        path('M' + x + ' 22l' + k * 3 + ' -12', ink, 2.5)
        oval(x + k * 3, 7, 3.2)
      }
      break
    case 'LEGO':
      rect(1, 1, 98, 98, '#e92322')
      word('LEGO', 10, 33, 80, 37, 'sport', 0, white, '#ffd52d', 22)
      word('LEGO', 10, 33, 80, 37, 'sport', 0, white, '#1c1c1d', 10)
      break
    case 'GameStop':
      word('Game', 4, 12, 226, 74, 'poster', -3)
      word('Stop', 231, 12, 203, 79, 'poster', -3, '#ec1b24')
      break
    case 'Cotton On Body':
      ctx.save()
      ctx.translate(4, 84)
      ctx.rotate(-Math.PI / 2)
      word('COTTON:ON', 0, 0, 68, 15, 'bold')
      ctx.restore()
      word('BODY', 28, 8, 361, 84, 'light', -4)
      break
    case 'Shiekh':
      path(
        'M20 35L93 41Q69 30 74 9L93 19Q114 29 136 19L207 4Q183 43 145 37L130 42 155 49 182 49Q143 65 113 48L95 53 59 57 87 45 38 47Z',
      )
      word('SHIEKH', 18, 59, 190, 35, 'heavy', -6)
      break
    case 'Auntie Anne’s':
      path(
        'M148 49C117 30 147 4 159 11C167 14 184 25 190 49M193 49C212 26 190 2 176 10Q158 16 148 49M158 26L174 49H166',
        '#fca119',
        9,
      )
      word('Auntie Anne’s', 6, 58, 328, 37, 'rounded', 0)
      break
    case 'Build-A-Bear':
      oval(47, 50, 44, 44, white)
      oval(47, 50, 41, 41, blue, 4)
      for (const x of [30, 64]) oval(x, 37, 10, 10, yellow)
      oval(47, 50, 25, 22, yellow)
      oval(47, 59, 12, 9, '#fff0b1')
      for (const k of [-1, 1]) oval(47 + k * 10, 45, 2.8, 3, navy)
      oval(47, 54, 5, 3, navy)
      word('BUILD-A-BEAR', 99, 18, 250, 43, 'rounded', 2, white)
      word('WORKSHOP', 140, 70, 161, 15, 'bold', 12, yellow)
      break
    case 'Jamba':
      for (let k = 0; k < 5; k++)
        oval(
          39,
          14 + 15 * k,
          31 - 4.5 * k,
          10 - 1.2 * k,
          ['#fa6725', '#ed9025', '#ffc323', '#bad230', '#36a168'][k],
          4,
          0.17,
        )
      word('jamba', 71, 14, 184, 79, 'script', 2)
      break
    case 'Cinnabon':
      path(
        'M49 15H114Q138 15 145 4Q154 15 176 15H242C304 15 304 85 242 85H181Q154 85 145 95Q136 85 111 85H49C-13 85 -13 15 49 15',
        ink,
      )
      rect(8, 20, 275, 60, '#70c8dc', 30, 2)
      word('CINNABON', 20, 31, 251, 37, 'roman', -1, white)
      break
    case 'Hearth':
      path('M53 3C90 11 96 45 87 52L101 40C111 73 78 81 65 80Q18 73 34 40L46 55Q36 37 50 22L61 39Q69 20 53 3')
      for (const x of [56, 76]) oval(x, 65, 5, 5, charcoal, 3)
      word('HEARTH', 22, 81, 89, 15, 'bold', 8, charcoal)
      break
    case 'VANS':
      path('M3 12H27L51 69L72 12H274V26H87L63 91H40Z')
      word('ANS', 75, 37, 196, 54, 'heavy', 0)
      break
    case 'POP MART':
      rect(3, 5, w - 6, 90, '#e70021')
      word('POP MART', 15, 17, 271, 66, 'poster', 4)
      break

    case 'MADE IN OREGON':
      oval(50, 50, 48, 48, white)
      ctx.save()
      ctx.beginPath()
      ctx.arc(50, 50, 47.3, 0, Math.PI * 2)
      ctx.clip()
      for (let j = 0; j < 10; j++) rect(0, 2 + j * 3.36, 101, 1.93, ink)
      path('M0 44L12 38L26 41L57 20L79 34L102 24V110H-2Z', ink)
      path('M57 20L69 28L59 26L57 30L54 26L45 29Z', white)
      path('M11 50L19 36L14 37L20 26L17 27L23 15L29 27L26 26L31 37L27 36L35 49Z', ink)
      ctx.translate(48, 55)
      ctx.rotate(-0.264)
      word('MADE IN', -41, -12, 84, 14, 'book', 1, white)
      word('OREGON', -41, 6, 86, 15, 'book', 1, white)
      ctx.restore()
      break
    case 'SWAROVSKI':
      word('SWAROVSKI', 5, 12, 723, 76, 'roman', 1.4)
      break
    case 'Swan insignia':
      path(
        'M24 31C19 9 53 2 64 21C72 37 53 54 58 68C69 51 89 54 109 29C106 67 93 91 62 93C33 98 18 80 18 66C31 78 43 77 46 71C50 62 45 58 49 44C62 15 32 6 30 33L22 38L8 37L18 31Z',
      )
      for (let i = 0; i < 4; i++) path('M' + (102 - i * 6) + ' ' + (46 + i * 2) + 'q-7 22 -35 34', white, 1.34)
      oval(24, 26, 1.75, 1.75, white)
      break
    case 'UNIQLO':
      rect(4, 3, 95, 94, '#ee101a')
      rect(122, 3, 95, 94, '#ee101a')
      ctx.lineJoin = 'miter'
      ctx.lineCap = 'butt'
      path('M24 21H42V40M19 40H50M64 20H83M60 40H87M22 66L25 56H46L40 79H23M64 56H84V79H64Z', white, 6)
      word('UNI', 134, 15, 71, 28, 'poster', 14)
      word('QLO', 134, 53, 71, 32, 'poster', 8)
      break
    case 'PINK':
      word('PINK', 14, 13, 257, 65, 'heavy', 4, white, '#d10d6f', 11)
      word('PINK', 14, 13, 257, 65, 'heavy', 4, '#f4bbce', white, 4)
      word('VICTORIA’S SECRET', 95, 85, 95, 10, 'roman', 6, '#b70a64')
      break
    case 'H&M':
      path(
        'M5 49Q8 46 20 43L39 9Q48 5 48 10L33 41L53 39L70 9L82 5L80 15L69 39L78 38L71 47L64 49L43 94Q35 96 36 86L50 50L27 54L13 88Q6 88 8 79L17 55ZM79 87L108 10L121 5L119 68L145 9L160 5L143 92L133 91L142 37L116 90L108 86L111 34L89 89Z',
      )
      word('&', 58, 55, 21, 26, 'heavy', -3)
      break
    case 'Psycho Bunny':
      word('Psycho', 5, 54, 134, 38, 'book', -1)
      word('Bunny', 233, 54, 141, 38, 'book', -1)
      for (const k of [-1, 1]) {
        oval(188 + k * 11, 25, 6, 20, ink, 3, k * 0.26)
        path('M' + (188 + k * 28) + ' 71l' + -k * 56 + ' 22', ink, 5)
        oval(188 + k * 27, 71, 5)
        oval(188 + k * 27, 93, 5)
      }
      oval(188, 54, 21)
      for (const x of [181, 195]) oval(x, 54, 6, 6, white)
      rect(182, 65, 12, 7, white)
      break
    case 'AT&T':
      oval(50, 50, 46, 46, ink)
      for (let k = 0; k < 6; k++) {
        const x = 7 + Math.abs(k - 2.4) * 6
        path('M' + x + ' ' + (17 + k * 12) + 'q32 18 ' + (99 - 2 * x) + ' -2', white, 4.7 - k * 0.32)
      }
      word('AT&T', 112, 23, 168, 55, 'bold', -2, navy)
      break
    case 'THE NORTH FACE':
      for (const [k, label] of ['THE', 'NORTH', 'FACE'].entries()) {
        const n = [57, 98, 77][k]
        word(label, 102 - n, 5 + 31 * k, n, 28, 'heavy', -4)
      }
      ctx.lineCap = 'butt'
      for (let k = 0; k < 3; k++) {
        const r = 66 - k * 24
        path('M110 ' + (80 - r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v16', ink, 20)
      }
      break
    case 'Levi’s':
      path('M2 3H240L218 97Q164 69 121 96Q78 69 24 97Z', '#ab1429')
      word('Levi’s', 33, 23, 176, 42, 'heavy', -3)
      oval(215, 17, 7, 7, white, 1)
      word('R', 212, 13, 6, 8, 'bold')
      break
    case 'Fabletics':
      path('M10 60Q13 26 50 27L85 24Q84 48 49 45Q29 43 10 60M12 73Q18 47 59 50Q56 65 33 64L25 71Z')
      oval(16, 78, 6)
      word('FABLETICS', 108, 32, 462, 46, 'bold', 11)
      break
    case 'COACH':
      word('COACH', 6, 35, 421, 43, 'display', 0)
      word('NEW YORK', 154, 85, 125, 12, 'medium', 17)
      for (const x of [195, 238]) oval(x, 23, 8, 8, ink, 1.9)
      path(
        'M180 13L191 13L196 3H223L228 14L243 15 246 21H183ZM184 17L169 13 158 4 149 9 153 12 161 11 167 17 159 27M169 13L170 26M172 15L165 27M158 9L152 5M166 17L180 17',
        ink,
        2.4,
      )
      break
    case 'T-Mobile':
      rect(2, 2, 96, 96, '#e10073')
      word('T', 23, 13, 54, 73, 'old')
      for (const x of [13, 74]) rect(x, 48, 13, 13, ink)
      break
    case 'GEN Korean BBQ':
      oval(102, 28, 25, 25, '#e2242c')
      path('M79 24Q91 22 101 32Q116 39 122 17Q137 46 108 53Q88 40 79 24', '#243187')
      path('M78 21Q80 34 110 51Q72 55 78 21', yellow)
      path('M84 20Q98 26 118 18M105 20Q90 36 85 38M98 27Q105 39 118 38', white, 4.4)
      oval(102, 28, 26, 26, charcoal, 1.5)
      word('GEN', 48, 56, 108, 26, 'bold', 5)
      word('KOREAN BBQ HOUSE', 19, 87, 166, 10, 'bold', 5)
      break
    case '85°C Bakery Café':
      word('8', 4, 6, 49, 68, 'book', 0)
      word('5', 54, 28, 47, 66, 'book', 0)
      oval(111, 27, 7.1, 7.1, white, 4.4)
      oval(151, 31, 24, 24, white)
      word('C', 136, 17, 29, 28, 'bold', 0, '#b2202d')
      break
    case '85C illuminated':
      word('8', 4, 6, 38, 69, 'book', 0)
      word('5', 48, 24, 38, 68, 'book', 0)
      oval(91, 14, 7.25, 7.25, white, 4)
      word('C', 99, 20, 46, 61, 'medium', -1)
      word('Bakery Cafe', 157, 20, 404, 70, 'rounded', -1)
      break
    case 'Champs Sports':
      path('M19 9H360L346 72H276L272 92H82L86 72H6Z', white, 3)
      word('CHAMPS', 26, 20, 312, 42, 'sport', 6)
      word('SPORTS', 109, 69, 140, 15, 'sport', 28)
      break
    case 'Din Tai Fung':
      rect(1, 1, 267, 98, '#b7202e', 3)
      word('鼎 泰 豐', 12, 9, 245, 63, 'han', 2)
      word('DIN        TAI        FUNG', 31, 77, 207, 13, 'roman', 3)
      break
    case 'UNTUCKit':
      word('UNTUCKit', 6, 19, 315, 63, 'medium', -3)
      path('M334 21V82H382Z', '#942a36')
      break
    case 'ALO':
      oval(30, 63, 23, 23, ink, 12)
      rect(47, 33, 12, 59, ink)
      rect(70, 3, 12, 89, ink)
      oval(119, 63, 23, 23, ink, 12)
      break
    case 'TravisMathew':
      path(
        'M234 11H224Q204 11 204 33V56H221V31Q221 26 234 26ZM239 11H261V26H239ZM243 31H258V56H243ZM266 11H274Q294 11 294 33V56H278V31Q278 26 266 26Z',
      )
      word('TRAVISMATHEW', 21, 69, 454, 25, 'medium', 15)
      break
    case 'Vuori':
      oval(54, 50, 45, 45, ink, 5)
      path('M22 26H49V30H44L58 68H64V33H58V29L79 24V70L84 74H47L29 31Z')
      break
    case 'Cutco':
      path('M5 49L33 5L62 49L33 95ZM44 5L74 49L44 95L65 49Z', blue)
      word('CUTCO', 80, 16, 299, 68, 'light', -3)
      break
    case 'Bobadochi':
      rect(4, 12, w - 8, 76, ink, 38, 5)
      word('boba', 32, 27, 172, 42, 'rounded', -1)
      word('dochi', 207, 27, 193, 42, 'rounded', -1, '#879e79')
      break
    case 'Go!':
      for (const [i, c] of [red, '#029cc2', '#80ba2f'].entries()) {
        rect(5 + 42 * i, i === 1 ? 19 : 6, 44, 78, c, 5)
        word(['g', 'o', '!'][i], 9 + i * 42, i === 1 ? 35 : 15, 35, 58, 'heavy', 0, white)
      }
      break
    case 'Cellairis':
      oval(55, 51, 43, 43, '#999b9e', 3.7)
      word('C', 24, 20, 67, 62, 'light', 0, '#f46805')
      word('ellairis', 94, 16, 301, 68, 'light', -5)
      break
    case 'Peloton':
      oval(51, 46, 27, 27, white, 12)
      oval(51, 46, 8, 8, white)
      path('M67 21L80 8M34 68L18 91', white, 11)
      word('PELOTON', 100, 24, 398, 56, 'bold', 12)
      break
    case 'Hickory Farms':
      path('M173 45H192V25L222 5L252 25V45H269M214 24V45M230 24V45M214 34H230', ink, 4)
      word('HICKORY FARMS', 6, 55, 430, 37, 'book', 1)
      break
    default:
      throw Error('Missing lettering for ' + name)
  }
}

// Pack larger type by optical height, preserving aspect on the wall.
// Coordinates stay in the 4096² design grid even on lower-resolution devices.
export function regions() {
  const entries = Object.entries(signs)
  for (let density = 154; density > 72; density -= 2) {
    const marks = entries
      .map(([name, [, w]]) => {
        const h = Math.round(Math.min(278, density * (420 / w) ** 0.32))
        return { name, h, w: Math.round((w * h) / 100) }
      })
      .sort((a, b) => b.h - a.h || b.w - a.w)
    const rects = new Map(),
      rows = []
    const gap = 9
    let bottom = gap
    for (const { name, w, h } of marks) {
      let row = rows.find((r) => r.x + w + gap <= 4096)
      if (!row) {
        row = { x: gap, y: bottom }
        rows.push(row)
        bottom += h + gap * 2
      }
      rects.set(name, [row.x, row.y, w, h])
      row.x += w + gap * 2
    }
    if (bottom <= 4096) return rects
  }
  throw Error('Washington Square sign atlas overflow')
}

// Draw the same optical mark as the physical sign, at a small desktop scale.
export function drawMark(canvas, name) {
  const ctx = canvas.getContext('2d')
  const [, width, ink] = signs[name]
  const hex = parseInt(ink.slice(1), 16)
  const light = 0.213 * (hex >> 16) + 0.715 * ((hex >> 8) & 255) + 0.072 * (hex & 255) > 159
  ctx.fillStyle =
    name === '85°C Bakery Café'
      ? '#b92332'
      : name === 'Apple'
        ? '#333b3b'
        : name === 'SEPHORA'
          ? '#181718'
          : light
            ? '#25453f'
            : '#f2eee5'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const scale = Math.min((canvas.width - 16) / width, (canvas.height - 18) / 100)
  ctx.save()
  ctx.translate((canvas.width - width * scale) / 2, (canvas.height - 100 * scale) / 2)
  ctx.scale(scale, scale)
  paint(ctx, name)
  ctx.restore()
}
export function atlas(resolution = 4096) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = resolution
  const ctx = canvas.getContext('2d')
  ctx.scale(resolution / 4096, resolution / 4096)
  const rects = regions()
  for (const [name, [x, y, w, h]] of rects) {
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(1, 1, w - 2, h - 2)
    ctx.clip()
    ctx.translate(2, 2)
    ctx.scale((w - 4) / signs[name][1], (h - 4) / 100)
    paint(ctx, name)
    ctx.restore()
  }
  return { canvas, rect: (name) => rects.get(name) }
}
