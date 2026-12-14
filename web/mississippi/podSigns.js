// Drawn for the project. These are type studies and drawings of the food,
// not scans of any restaurant's logo, menu, or photographs.
import { label, rect, dot, path, type, posterBorder, roundText } from './lettering.js'

const ink = '#222324',
  paper = '#fff3d8',
  tomato = '#c4282d',
  gold = '#f3bf47'
const script = 'italic bold $px Georgia'
const slab = '900 $px Georgia'
const sans = '900 $px Arial'

// MidCity's red-on-cream diamonds, outlined burger, striped red paper and scroll.
label('cart0', (c) => {
  rect(c, tomato)
  for (let j = 0; j < 20; j++)
    for (let k = 0; k < 2; k++) {
      rect(c, (j + k) % 2 ? paper : ink, j * 25, k * 163, 25, 25)
    }
  for (const side of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const x = 250 + side * (135 + i * 65)
      c.save()
      c.translate(x, 94)
      path(c, paper, 'M-34 0L0 -49L34 0L0 49Z', ink, 4)
      type(c, side < 0 ? 'CM'[i] : 'SB'[i], 0, 3, 42, 38, tomato, slab)
      c.restore()
    }
  dot(c, ink, 250, 95, 103, 91)
  dot(c, paper, 250, 95, 97, 85)
  path(c, '#d49737', 'M175 65Q180 21 249 24Q312 22 325 65Z', ink, 5)
  for (let j = 0; j < 11; j++) dot(c, paper, 203 + 9 * j, 39 + (j % 3) * 6, 4, 2)
  path(c, '#76a33b', 'M177 65Q192 55 208 68T236 66T274 62T329 67L319 81L178 83Z', ink)
  path(c, '#773721', 'M174 77Q201 68 219 75L322 76L316 104L177 105Z', ink)
  path(c, '#fdbb33', 'M175 76L235 76L220 90Z M247 75L323 73L283 91Z')
  path(c, gold, 'M185 113L314 114Q302 159 246 158Q178 154 185 113Z', ink)
  path(
    c,
    paper,
    'M125 98L178 110Q251 85 330 108L378 91L366 127L376 148L325 135Q249 113 179 139L127 151L134 126Z',
    ink,
    5,
  )
  type(c, 'MidCity', 250, 111, 51, 180, tomato, script, ink, 2)
  type(c, 'SMASHEDBURGER', 250, 155, 17, 146, ink, sans)
})
label('cart1', (c) => {
  posterBorder(c, '#203f67', paper)
  for (let x = 16; x < 458; x += 34) {
    path(c, null, 'M' + x + ' 38h28V17h-19v12h11', paper, 4)
    path(c, null, 'M' + x + ' 150h28v21h-19v-12h11', paper, 4)
  }
  type(c, 'GREEK CUISINE', 250, 92, 88, 444, paper, slab)
})
label('cart2', (c) => {
  rect(c, '#a61d22')
  dot(c, '#e8d4b5', 76, 91, 58, 58)
  path(c, ink, 'M35 111Q74 126 114 111Q100 145 81 145Q46 145 35 111M42 96Q77 64 111 97L94 106L61 104Z')
  path(c, null, 'M58 91L109 43M72 90L118 52', ink, 5)
  type(c, 'TEPPANYAKI', 310, 68, 73, 336, paper, sans, ink, 4)
  type(c, 'H U T', 308, 129, 46, 206, paper, sans)
})
label('cart3', (c) => {
  posterBorder(c, '#b31e32', paper)
  path(c, '#72b1a1', 'M22 133Q234 156 478 119V173H22Z')
  type(c, 'NATIVE BOWL', 250, 85, 89, 439, paper, sans)
  type(c, 'P O R T L A N D', 250, 152, 21, 245, paper)
})
label('cart4', (c) => {
  rect(c, '#ede2c9')
  c.strokeStyle = '#135444'
  c.lineWidth = 6
  c.strokeRect(7, 7, 486, 174)
  type(c, 'Tale of Us', 250, 79, 95, 442, '#234c3f', script)
  type(c, 'P I Z Z A', 250, 148, 40, 243, tomato, sans)
  for (const x of [76, 424]) dot(c, tomato, x, 145, 12)
})
label('cart5', (c) => {
  rect(c, '#2c5755')
  path(
    c,
    paper,
    'M37 149Q18 85 53 55Q87 20 125 57Q160 62 150 96Q145 131 167 126Q154 163 131 135L114 104L111 146H93L86 117H66L60 148Z',
  )
  path(c, '#c68847', 'M42 66Q70 32 111 62Q94 118 42 66')
  dot(c, ink, 125, 79, 5)
  type(c, 'WHITE', 318, 64, 67, 258, paper, slab)
  type(c, 'ELEPHANT', 320, 127, 56, 300, paper, slab)
})
label('cart6', (c) => {
  rect(c, '#e8dfce')
  roundText(c, 'MATT’S', 72, 11, 318, 99, '#ad2720', slab, ink)
  type(c, 'TEXAS   B B Q', 250, 156, 37, 340, ink, sans)
})
label('cart7', (c) => {
  type(c, 'BLOODBUZZ', 250, 74, 113, 476, '#f1e6cf', slab, '#36231d', 3)
  type(c, 'COFFEE   •   BEER   •   BAR', 250, 153, 42, 438, paper, sans, ink, 2)
})
label('cart8', (c) => {
  rect(c, '#fbbb2a')
  dot(c, '#703320', 82, 91, 74, 80)
  dot(c, '#efa176', 83, 95, 40, 34)
  path(c, paper, 'M44 83Q16 50 45 45Q36 11 74 27Q94 6 113 30Q160 26 130 69L131 84Z', ink)
  for (const x of [69, 98]) dot(c, ink, x, 92, 5)
  path(c, ink, 'M56 109Q67 93 83 105Q102 95 111 109Q93 119 82 110Q69 117 56 109')
  path(c, '#1e8270', 'M33 123L134 123Q124 165 79 165Q44 164 33 123Z', ink)
  type(c, 'Mole Mole', 322, 73, 95, 319, tomato, script, paper, 5)
  type(c, 'MEXICAN CUISINE', 326, 142, 30, 310, ink, slab)
})
label('papel', (c) => {
  // Prickly pear and a bright bird on the black end of the mole cart.
  rect(c, '#182927')
  for (let k = 0; k < 4; k++) {
    const x = 25 + k * 123
    for (let j = 0; j < 5; j++) {
      c.save()
      c.translate(x + 60, 164 - j * 18)
      c.rotate(Math.sin(j * 3.72 + k))
      dot(c, ['#1d9587', '#21ad75', '#088772'][j % 3], 0, 0, 18, 27)
      for (let i = 0; i < 7; i++) dot(c, '#f4bc30', Math.cos(i * 4) * 12, Math.sin(i * 4) * 12, 1.9)
      c.restore()
    }
    dot(c, '#ec4572', x + 53, 65, 12)
  }
  path(
    c,
    '#dc4b38',
    'M68 25Q183 35 227 79Q258 47 312 21L283 66L393 44L294 99L352 151L238 115L132 175L186 110L43 88L173 77Z',
    gold,
    4,
  )
  path(c, '#40bda4', 'M95 39L213 83L185 92L88 90L185 78Z M243 96L315 114L283 109L315 140Z')
  dot(c, paper, 249, 80, 21)
  dot(c, ink, 255, 79, 9)
  path(c, '#f0aa31', 'M268 70L313 82L269 92Z')
})
label('market-arrow', (c) => {
  posterBorder(c, '#263632', '#bb8e53')
  type(c, 'PROST!', 250, 69, 83, 379, paper, slab)
  type(c, 'M A R K E T P L A C E', 250, 145, 38, 431, paper, sans)
})
label(
  'tap-list',
  (c) => {
    posterBorder(c, '#232821', '#aa8150')
    type(c, 'ON   TAP', 250, 36, 37, 304, paper, slab)
    for (const [i, key] of ['Lager', 'Pilsner', 'Hefeweizen', 'IPA', 'Cider'].entries()) {
      type(c, key, 148, 69 + i * 23, 22, 221, paper, script)
      type(c, '•   •   •     PDX', 369, 69 + i * 23, 18, 145, i % 2 ? paper : gold)
    }
  },
  250,
)
const menus = [
  ['SMASHED', 'Smashy Boi', 'Fries', 'SmashSauce'],
  ['GYROS', 'Wraps', 'Platters', 'Salads'],
  ['SUSHI', 'Sushi burrito', 'Poke bowl', 'Ramen'],
  ['BOWLS', 'Morrison', 'Tofu', 'Sesame beans'],
  ['PIZZA', 'House pie', 'Cheese', 'Pepperoni'],
  ['FUSION', 'Rice', 'Noodles', 'Curry'],
  ['SMOKED', 'Brisket', 'Pork', 'Sausage'],
  ['BAR', 'Coffee', 'Cocktails', 'Draft beer'],
  ['MOLES', 'Poblano', 'Rosa', 'Verde'],
]
for (const [index, [word, ...items]] of menus.entries())
  label(
    'board' + index,
    (c) => {
      posterBorder(c, ink, '#d1bd9f')
      type(c, word, 250, 44, 46, 413, gold, slab)
      rect(c, '#a9906d', 45, 72, 410, 2)
      for (const [i, name] of items.entries()) {
        type(c, name, 239, 94 + i * 30, 27, 393, paper, 'italic $px Georgia')
        dot(c, '#e1a24c', 54, 94 + i * 30, 5)
      }
    },
    216,
  )
