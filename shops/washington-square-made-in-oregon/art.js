import { randomStream } from '../../web/city/kit.js'
export const postcardTitles = [
  'Mt. Hood',
  'Portland',
  'Cannon Beach',
  'Crater Lake',
  'Multnomah Falls',
  'Three Sisters',
  'Astoria',
  'Rose City',
]

export function oregonArt({ c, tile, rect, ellipse, gradient, label, line }) {
  const rand = randomStream(1859)
  const paper = '#fff5d4'
  function hills(w, h, tone) {
    const palette = [
      ['#71b9b6', '#f8d9a4', '#437675', '#244e4a', '#12352b'],
      ['#ce8074', '#fddf9e', '#926954', '#633439', '#392731'],
      ['#778da4', '#f3eade', '#526982', '#344459', '#192b34'],
    ][tone]
    rect(gradient(0, 0, 0, h * 0.56, palette[0], palette[1]), 0, 0, w, h)
    ellipse('#fff1ad', w * 0.64, h * 0.34, h * 0.2)
    line(palette[2], [
      [-1, h],
      [w * 0.04, h * 0.57],
      [w * 0.16, h * 0.47],
      [w * 0.28, h * 0.48],
      [w * 0.44, h * 0.118],
      [w * 0.6, h * 0.6],
      [w * 0.85, h * 0.48],
      [w + 1, h * 0.63],
      [w + 1, h],
    ])
    line(paper, [
      [w * 0.337, h * 0.35],
      [w * 0.442, h * 0.114],
      [w * 0.53, h * 0.386],
      [w * 0.45, h * 0.27],
      [w * 0.475, h * 0.403],
      [w * 0.422, h * 0.261],
      [w * 0.386, h * 0.346],
      [w * 0.408, h * 0.245],
    ])
    line(palette[3], [
      [0, h * 0.476],
      [w * 0.41, h * 0.71],
      [w * 0.8, h * 0.41],
      [w, h * 0.604],
      [w, h],
      [0, h],
    ])
    rect(palette[4], 0, h * 0.77, w, h)
    for (let i = 0; i < 46; i++) {
      const x = rand() * w,
        y = (0.39 + rand() * 0.31) * h
      for (let j = 0; j < 4; j++) {
        const base = y + h * 0.086 * j,
          r = (0.017 + 0.012 * j) * h
        line(palette[4], [
          [x, base],
          [x - r, base + h * 0.189],
          [x + r, base + h * 0.189],
        ])
      }
    }
  }
  tile('oregon-mural', 0, 1536, 1024, 312, (w, h) => {
    hills(w, h, 0)
    label('O R E G O N', paper, 512, 281, 52, 809, 'normal', 'Georgia')
  })
  const gifts = ['MARIONBERRY', 'HAZELNUTS', 'COFFEE', 'SEA SALT']
  for (let i = 0; i < 4; i++)
    tile('local-' + i, 1024 + 256 * i, 1536, 256, 312, (w, h) => {
      rect(['#57293e', '#ab6731', '#2f4d45', '#2b5161'][i], 0, 0, w, h)
      c.strokeStyle = '#e7c384'
      c.lineWidth = 2
      c.strokeRect(13, 13, w - 26, h - 26)
      c.save()
      c.beginPath()
      c.ellipse(128, 116, 78, 83, 0, 0, Math.PI * 2)
      c.clip()
      c.translate(36, 28)
      hills(182, 178, i % 3)
      c.restore()
      label(gifts[i], paper, 128, 238, 28, 220, 'bold', 'Georgia')
      label('O R E G O N', paper, 128, 271, 18, 195)
    })
  // A set of eight original prints in a common paper border. The wooden
  // spinner and the hand-held selection use the same region of this sheet.
  function postcard(i) {
    const [sky, glow, water, stone, ink] = [
      ['#488e99', '#f9cf92', '#477f84', '#536070', '#223a39'],
      ['#6e6287', '#ffc899', '#be7467', '#64415c', '#302e46'],
      ['#619799', '#f2dab2', '#63aca3', '#517373', '#1e3b46'],
      ['#2c6792', '#deece4', '#1a6698', '#386280', '#1a3543'],
      ['#6a9c8c', '#e4d9a3', '#517b65', '#636648', '#183e37'],
      ['#9f5972', '#fece83', '#b68e8e', '#8d5855', '#482439'],
      ['#477481', '#f4d599', '#e1906b', '#526369', '#273f48'],
      ['#f3b082', '#f9dfb0', '#8fb6a1', '#3f7068', '#203f45'],
    ][i]
    const path = (color, d, stroke = 0) => {
      const p = new Path2D(d)
      if (stroke) {
        c.strokeStyle = color
        c.lineWidth = stroke
        c.stroke(p)
      } else {
        c.fillStyle = color
        c.fill(p)
      }
    }
    function fir(x, y, k) {
      c.save()
      c.translate(x, y)
      c.scale(k, k)
      path(
        ink,
        'M0 -70L-8 -45L-4 -46L-14 -30L-6 -32L-18 -13L-8 -16L-22 0H22L9 -15L19 -12L7 -33L14 -30L4 -47L9 -44Z',
      )
      c.restore()
    }
    rect(gradient(0, 0, 0, 98, sky, glow), 0, 0, 232, 176)
    ellipse('#fff1be', i === 1 || i === 4 ? 66 : 159, 42, 28)
    for (let j = 0; j < 8; j++)
      rect('#fffff957', rand() * 224, 24 + rand() * 31, 16 + rand() * 58, 1 + rand() * 2, 1)
    rect(gradient(0, 86, 0, 148, water, ink), 0, 87, 232, 77)
    for (let j = 0; j < 44; j++)
      rect('#ffebbd92', rand() * 232, 91 + rand() * 50, 3 + rand() * 23, 0.6 + rand() * 1.3)
    if (i === 0) {
      path(stone, 'M0 87V72L30 65L44 60L74 48L92 25L105 19L114 7L123 21L137 29L140 38L162 53L188 72L232 79V87Z')
      path(
        paper,
        'M44 60L74 48L92 25L105 19L114 7L123 21L137 29L140 38L162 53L124 37L136 56L101 32L110 48L88 38Z',
      )
      path(ink, 'M0 80L17 76L75 92L32 96L88 101L0 113ZM232 62L148 93L224 99L179 108L232 117Z')
      path('#fbe6c268', 'M78 95L152 95L124 100L141 105L118 107L131 115L112 127L103 116L109 104Z')
    } else if (i === 1) {
      for (let j = 0; j < 21; j++) {
        const h = 14 + rand() * 34
        rect(stone, 10 * j - 2, 90 - h, 11, h)
      }
      for (const [x, h, w] of [
        [13, 38, 23],
        [32, 23, 12],
        [73, 32, 20],
        [91, 47, 15],
        [113, 69, 15],
        [128, 42, 17],
        [155, 59, 18],
        [190, 27, 24],
      ]) {
        rect(ink, x, 91 - h, w, h)
        for (let j = 0; j < h - 6; j += 5) if (rand() > 0.34) rect(glow, x + 3, 95 - h + j, w - 6, 1.4)
      }
      path(ink, 'M0 81L71 104L177 103L232 83V90L174 111L70 112L0 88Z')
      for (const x of [71, 171]) {
        rect(ink, x, 62, 6, 67)
        rect(ink, x + 10, 60, 6, 68)
        rect(ink, x - 2, 60, 19, 4)
        rect(ink, x - 2, 69, 19, 4)
      }
      path(ink, 'M0 73L70 95H184L232 76 M0 77L70 99H184L232 80', 2)
    } else if (i === 2) {
      path(stone, 'M0 82V71L41 77L56 80L83 83ZM232 79L194 82L165 85H232Z')
      path(
        ink,
        'M34 98Q48 92 51 67L66 48L72 30L89 16L103 23L112 42L126 49L139 88L156 94L148 99Z M160 92L173 55L180 88L190 94ZM186 91L194 78L199 93Z',
      )
      path(stone, 'M86 22L103 23L112 42L126 49L139 88L132 83L111 68L116 83L98 62L102 43Z')
      path(paper, 'M4 126Q53 110 108 123T228 111Q219 126 126 128T4 126')
      path(ink, 'M151 26L162 28L169 22L162 31Z M174 44L181 47L192 41L181 50Z')
    } else if (i === 3) {
      path(stone, 'M0 100V42L44 55L70 43L134 57L169 46L209 62L232 38V86L197 79L103 71L74 72L14 87Z')
      path(
        paper,
        'M0 43L44 55L70 43L134 57L169 46L209 62L232 38V47L209 69L181 58L172 62L169 52L134 62L81 51L89 60L70 48L42 62Z',
      )
      rect('#1c6097', 33, 81, 159, 22)
      path(ink, 'M53 105Q78 102 88 82L97 86L110 85L130 99L151 104Q124 111 53 105Z')
      path(stone, 'M0 0V104L85 136L64 150H0ZM232 84L164 144H232Z')
    } else if (i === 4) {
      path(stone, 'M0 134V0Q49 38 96 13L124 23Q163 38 232 0V138Z')
      path(water, 'M0 111L106 92L194 76L176 117L143 125L172 143L54 143Z')
      path(paper, 'M104 14C116 36 102 76 94 103L121 103C117 83 115 51 120 19Z M108 109L104 150H145L120 109Z')
      path(ink, 'M0 90Q91 78 232 90V103Q120 78 0 103Z')
      path(ink, 'M0 75Q91 64 232 75', 3)
      for (let x = 21; x < 222; x += 9) rect(ink, x, 69 + Math.pow((x - 116) / 48, 2), 2, 18)
    } else if (i === 5) {
      for (const [x, y] of [
        [63, 48],
        [113, 22],
        [163, 41],
      ]) {
        line(stone, [
          [x - 73, 99],
          [x - 12, y + 8],
          [x, y],
          [x + 10, y + 10],
          [x + 78, 99],
        ])
        line(paper, [
          [x - 34, y + 29],
          [x - 12, y + 8],
          [x, y],
          [x + 10, y + 10],
          [x + 26, y + 32],
          [x + 6, y + 21],
          [x + 7, y + 30],
          [x - 5, y + 17],
        ])
      }
      path(ink, 'M0 112L85 86L132 100L232 79V115L0 120Z')
    } else if (i === 6) {
      path(stone, 'M0 65L74 88L155 81L232 64V93H0Z')
      for (let j = 0; j < 11; j++) rect(ink, j * 23, 73, 6, 41)
      path(ink, 'M-3 56H35L82 24H154L197 56H235V65L151 51H86L35 65H-3Z', 4)
      for (let x = 80; x < 150; x += 18) path(ink, `M${x} 51l9 -27l9 27`, 2.8)
      rect(ink, 0, 67, 232, 6)
      path(ink, 'M-1 131L58 99L111 138H-1Z M182 129L233 102V142H169Z')
    } else {
      path(stone, 'M0 92Q23 27 109 67Q51 134 0 92ZM144 109Q157 55 226 51Q226 128 144 109Z')
      for (let j = 0; j < 14; j++) {
        const r = 38 - j * 1.97,
          a = j * 2.4
        ellipse(
          ['#902439', '#d75853', '#fa9170'][j % 3],
          113 + Math.cos(a) * r * 0.69,
          71 + Math.sin(a) * r * 0.69,
          r * 0.921,
          r,
          a + 0.65,
        )
      }
    }
    if (![1, 2, 6, 7].includes(i))
      for (const x of [0, 13, 38, 47, 210, 227, 181, 234]) fir(x, 145, 0.5 + rand() * 0.894)
    rect(ink, 0, 135, 232, 41)
    rect('#f2e0ae', 0, 135, 232, 1.36)
  }
  for (let i = 0; i < postcardTitles.length; i++)
    tile('post-' + i, 256 * i, 1848, 256, 200, (w, h) => {
      rect(paper, 0, 0, w, h)
      c.save()
      c.beginPath()
      c.rect(12, 12, w - 24, h - 24)
      c.clip()
      c.translate(12, 12)
      postcard(i)
      c.restore()
      label(postcardTitles[i].toUpperCase(), paper, 128, 174, 20, 203, 'bold', 'Georgia')
    })
}
