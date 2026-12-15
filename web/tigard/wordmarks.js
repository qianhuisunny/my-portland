// Drawn for the 3D signs. Coordinates are local to each 100-unit-high
// artboard. Lettering and fixtures share one atlas, no external brand assets.
import { white, charcoal } from './identity.js'
export function storefrontMark(name, { ctx, w, ink, word, oval, path, star, rect }) {
  function cut(draw) {
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    draw()
    ctx.restore()
  }
  function badge(text, cx, cy, r, span, bottom, h, color = ink) {
    const step = span / text.length
    for (const [index, glyph] of Array.from(text).entries()) {
      if (glyph === ' ') continue
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((bottom ? -1 : 1) * step * (index - (text.length - 1) * 0.5))
      const width = Math.min(h * 0.735, r * step * 0.77)
      word(glyph, -width / 2, (bottom ? r : -r) - h * 0.5, width, h, 'condensed', 0, color)
      ctx.restore()
    }
  }
  switch (name) {
    case 'Lids':
    case 'Lids lit':
      ctx.save()
      ctx.transform(1, 0, -0.228, 1, 20, 0)
      path(
        'M8 4H31V73H75V94H8Z M81 4H104V22H81Z M81 28H104V94H81Z M154 4H177V94H121Q110 94 110 82V40Q110 28 124 28H154Z M134 47V75H154V47Z M240 28V45H207Q204 45 204 50H228Q240 50 240 60V81Q240 94 227 94H182V75H215Q218 75 218 70H194Q182 70 182 59V40Q182 28 197 28Z',
      )
      ctx.restore()
      break
    case 'OAKLEY oval':
      path('M4 50C4 -12 277 -12 277 50S4 112 4 50ZM57 50C57 101 224 101 224 50S57 -1 57 50Z')
      break
    case 'OAKLEY type':
      ctx.save()
      ctx.translate(4, 1)
      ctx.scale(0.99, 0.97)
      path(
        'M35 10H52Q76 10 76 28V72Q76 90 52 90H30Q5 90 5 72V28Q5 10 35 10ZM35 24V76H46V24Z M105 90L126 10H166L188 90H158L155 76H135L132 90Z M138 61H152L145 28Z M215 10H242V41L260 10H289L264 47L290 90H259L242 57V90H215Z M316 10H343V73H375V90H316Z M399 10H458V27H426V41H453V57H426V73H458V90H399Z M473 10H502L513 39L524 10H545L524 59V90H499V59Z',
      )
      ctx.restore()
      break
    case 'Kiehl’s':
      // Connected exit strokes, a separate long underline and date.
      ctx.save()
      ctx.translate(4, -1)
      ctx.scale(0.959, 1)
      path(
        'M14 16C7 30 24 36 36 24C44 16 36 9 26 11C15 12 12 25 24 27C41 32 52 2 70 8 C57 12 49 33 38 49C27 67 6 66 6 55C6 49 14 48 20 51 M39 39Q55 40 70 22C93 -5 103 15 88 19 M44 38C70 34 50 73 73 55L83 44 M84 36Q63 65 80 59L92 48 M93 49C111 47 116 32 105 35C90 37 77 69 105 58L123 41 M115 58C160 -11 157 2 145 24Q137 35 120 41 M114 59C130 39 146 25 139 42C126 63 137 64 152 49Q174 43 177 37C168 27 150 43 148 52Q147 68 170 54L186 37C219 -4 200 0 189 19C144 83 197 58 209 39 M214 20Q222 15 218 26L211 32 M205 49C213 38 220 35 230 35C226 32 209 41 218 48C235 63 198 67 199 55L207 49',
        white,
        3.4,
      )
      path(
        'M72 8Q62 5 52 17L31 50Q27 58 15 62Q30 63 40 49L57 23Q65 9 72 8 M47 36Q55 36 54 48Q54 62 65 60Q60 58 60 47Q60 35 47 36 M78 36L86 35L71 58Q67 55 78 36 M143 11L151 9L116 58L109 59Z M199 9L205 7L180 54L175 55Z M39 76Q124 62 223 67Q115 70 51 79Q32 81 39 76Z',
      )
      oval(87, 27, 3.5, 3.15)
      ctx.restore()
      word('SINCE 1851', 61, 84, 123, 12, 'medium', 32)
      break
    case 'SEPHORA': {
      ctx.save()
      ctx.translate(8, 8)
      ctx.lineCap = 'butt'
      ctx.lineJoin = 'miter'
      const strokes = [
        'M56 13C39 2 9 2 9 23C9 46 56 34 56 59C56 83 25 82 4 69',
        'M52 6H8V76H52M9 39H48',
        'M9 81V6H32C65 6 65 50 32 50H11',
        'M7 1V81M61 1V81M7 39H61',
        'M38 5C-6 5 -6 78 38 78C82 78 82 5 38 5Z',
        'M8 81V6H30C63 6 63 46 30 46H9M31 46L56 79',
        'M5 80L36 5H38L69 80M14 58H59',
      ]
      for (const [i, d] of strokes.entries()) {
        path(d, ink, 10.45)
        ctx.translate([84, 83, 81, 94, 100, 85, 0][i], 0)
      }
      ctx.restore()
      break
    }
    case 'Ebar':
      path('M5 24H79V65Q80 95 53 95H31Q5 95 5 68Z', '#cd3043')
      path(
        'M64 62Q61 85 39 85Q22 85 26 65L31 42Q34 24 52 24Q69 24 67 42L63 55H41L38 70Q42 78 49 69L51 62Z M44 46H53L54 39Q54 34 50 34Q45 34 44 46Z',
        white,
      )
      word('NORDSTROM', 9, 7, 67, 10, 'medium', 11, '#d7b798')
      word('bar', 81, 7, 95, 54, 'condensed', -1, '#e03b4d')
      break
    case 'Starbucks': {
      const green = '#006643'
      oval(50, 50, 49, 49, green)
      ctx.save()
      ctx.beginPath()
      ctx.arc(50, 50, 48.84, 0, 2 * Math.PI)
      ctx.clip()
      star(50, 12.5, 8, white)
      path('M31 15L43 20L40 14L50 20L60 14L57 20L69 15L63 27Q50 21 37 27Z')
      path(
        'M39 33Q50 25 61 33Q61 45 50 49Q40 45 39 33M40 53Q50 51 60 53C56 71 71 71 67 97L35 99C33 78 46 69 40 53',
      )
      path(
        'M40 36Q45 32 49 36M51 36Q56 32 60 36M43 37L47 37M54 37L57 37M49 40L51 40M46 42Q50 45 54 42',
        green,
        1.6,
      )
      for (const sign of [-1, 1]) {
        ctx.save()
        ctx.translate(50, 0)
        ctx.scale(sign, 1)
        path('M45 24Q37 21 33 31L37 32Q31 42 26 40L30 29Q25 27 33 16Q42 18 45 24Z')
        for (let j = 0; j < 4; j++) {
          const x = 10 + j * 4.52
          path(
            'M' +
              x +
              ' ' +
              (30 - j * 0.85) +
              'C' +
              (x + 11) +
              ' 42 ' +
              (x - 8) +
              ' 54 ' +
              (x + 1) +
              ' 65S' +
              (x + 13) +
              ' 83 ' +
              (x + 10) +
              ' 97',
            white,
            2.18,
          )
        }
        for (let j = 0; j < 6; j++) {
          const y = 39 + 9.25 * j
          path('M' + (24 + j * 1.03) + ' ' + (y + 2) + 'Q36 ' + (y - 2) + ' 51 ' + (y + 4), white, 3.38)
        }
        ctx.restore()
      }
      ctx.restore()
      break
    }
    case 'Portland Gear':
      oval(50, 50, 46.6, 46.6, ink, 3.6)
      badge('PORTLAND', 50, 50, 34.5, 2.37, false, 9.3)
      badge('GEAR USA', 50, 50, 34.1, 1.98, true, 7.3)
      path('M33 31H61L68 37V49L61 56H48V65H51V70H33V65H36V36H33Z M48 38L51 39L58 38L59 46L57 49L47 48Z')
      for (const x of [17, 73]) {
        rect(x, 44, 11, 1, ink)
        rect(x, 54, 11, 1, ink)
      }
      word('18', 19, 46, 7, 6, 'bold')
      word('45', 75, 46, 7, 6, 'bold')
      break

    case 'Kassab Jewelers':
      ctx.save()
      ctx.translate(7, 57)
      ctx.rotate(-0.54)
      word('Kassab', 0, 0, 108, 42, 'script', -5, ink, ink, 1.8)
      ctx.restore()
      word('Jewelers', 101, 59, 103, 25, 'book')
      break
    case 'Avocado':
      word('AVOCAD', 10, 13, 543, 72, 'medium', 9)
      oval(611, 49, 48, 32, ink, 10)
      oval(611, 49, 12, 10)
      break
    case 'ATHLETA':
      word('ATHLETA', 7, 7, 488, 57, 'medium', 14)
      word('POWER OF SHE', 23, 80, 458, 14, 'bold', 43)
      break
    case 'Soma':
      ctx.save()
      ctx.lineJoin = 'miter'
      ctx.translate(0, 5)
      ctx.scale(1, 0.93)
      path(
        'M69 19Q33 -1 20 22C6 49 65 42 65 68Q62 97 12 79M225 88L241 18L266 82L293 18L309 88M333 88L366 15L401 88M347 62H388',
        ink,
        11,
      )
      oval(144, 50, 37, 36, ink, 11)
      ctx.restore()
      break
    case 'Chico’s':
      path(
        'M61 32V23H14V76H61V66 M90 22V76M90 48H141M141 22V76M169 22V76M249 32V23H197V76H249V66M276 23H322V76H276ZM351 13L348 28M403 35V24H358V50H403V76H355V68',
        ink,
        11.5,
      )
      break
    case 'Banter':
      word('Banter', 4, 4, 214, 65, 'display', -5)
      word('BY PIERCING PAGODA', 24, 84, 174, 11, 'medium', 13)
      break
    case 'Blue Nile':
      word('Blue Nile', 8, 14, 451, 72, 'book', -4)
      break
    case 'The Cheesecake Factory':
      word('The', 49, 4, 32, 13, 'old', -2)
      word('Cheesecake', 10, 18, 257, 36, 'old', -4)
      word('Factory', 78, 58, 172, 32, 'old', -3)
      path('M65 17Q34 -3 19 12Q-3 42 19 59Q37 75 52 55M113 60H89V93L99 88V75H107', ink, 4)
      break
    case 'Boom Crêpes':
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16
        oval(55 + 43 * Math.cos(a), 50 + 43 * Math.sin(a), 2)
      }
      oval(55, 50, 39, 39, ink, 1.7)
      badge('BOOM CREPES', 55, 50, 32.5, 2.81, false, 7)
      badge('PORTLAND OR', 55, 50, 31.5, 2.65, true, 6)
      path('M39 40L55 72L70 40Q57 51 39 40ZM64 55L52 47', ink, 2)
      oval(55, 39, 15, 6, ink, 2)
      oval(55, 38, 7, 3)
      word('BOOM CRÊPES', 111, 27, 255, 47, 'roman', 7)
      break
    case 'Bobbie Marie':
      oval(170, 24, 21, 21, ink, 2)
      oval(170, 24, 18, 18, ink, 1)
      word('B', 161, 11, 18, 25, 'roman')
      word('Bobbie Marie', 4, 50, 333, 29, 'roman')
      word('JEWELRY', 115, 85, 109, 10, 'medium', 11)
      break
    case 'GARAGE':
      word('GARAGE', 8, 16, 393, 68, 'heavy', -2)
      star(105, 52, 11, white)
      break
    case 'Hot Topic':
      word('HOT TOPIC', 6, 12, 408, 76, 'poster', 0)
      cut(() => {
        for (const x of [64, 223, 286, 383]) rect(x, 4, 2.9, 93, ink)
      })
      break
    case 'Janelle James':
      word('Janelle James', 9, 9, 343, 43, 'book', 1)
      word('Boutique', 114, 58, 133, 37, 'script', 1)
      break
    case 'J.Crew':
      word('J', 6, 14, 56, 69, 'roman')
      path('M69 75L76 68L83 75L76 82Z')
      word('CREW', 81, 14, 336, 69, 'roman', -4)
      break
    case 'LensCrafters':
      word('L', 10, 16, 41, 66, 'roman')
      word('ENS', 57, 33, 139, 49, 'medium', 9)
      word('C', 204, 16, 63, 66, 'roman')
      word('RAFTERS', 275, 33, 398, 49, 'medium', 8)
      break
    case 'Lolli and Pops':
      word('Lolli', 6, 14, 151, 67, 'roundscript', -3)
      word('AND', 163, 46, 48, 18, 'heavy')
      word('Pops', 216, 13, 193, 76, 'roundscript', -2)
      break
    case 'MANGO':
      path(
        'M7 88V13H21L50 49L78 13H92V88H76V39L50 73L23 39V88ZM101 88L135 13H152L187 88H168L160 70H127L119 88ZM133 57H154L143 31Z M194 88V13H209L264 67V13H279V88H264L209 35V88Z M369 30L356 39C340 19 306 27 306 50C306 72 340 81 354 62H330V49H373V66C353 103 289 94 289 50C289 9 346 -3 369 30Z M410 88C366 80 368 13 418 13C470 13 471 80 425 88V73C451 66 448 28 418 28C387 28 387 66 410 73Z',
      )
      break
    case 'Na Hoku':
      word('N', 7, 15, 60, 68, 'roman')
      word('A', 70, 24, 57, 59, 'roman')
      word('H', 151, 15, 60, 68, 'roman')
      word('O', 209, 25, 64, 58, 'roman')
      word('K', 267, 15, 65, 68, 'roman')
      word('U', 329, 24, 62, 59, 'roman')
      break
    case 'Nespresso':
      path(
        'M7 8Q27 8 45 39L55 58V14H65V82Q51 86 23 36V80H13V20Z M10 4Q50 0 57 51Q31 2 10 4Z M16 51Q43 85 81 94Q25 93 16 51Z',
      )
      word('ESPRESSO', 71, 20, 426, 59, 'book', -4)
      break
    case 'Portland Luggage':
      oval(61, 50, 48, 48, ink)
      oval(61, 50, 44, 44, '#f0e8cc', 0.9)
      badge('PORTLAND LUGGAGE', 61, 50, 37, 3.76, false, 6.7, '#fff1d2')
      badge('SINCE 1916', 61, 50, 36, 2.04, true, 6, '#fff1d2')
      oval(61, 49, 24, 24, '#b3c3ca')
      path(
        'M39 48L42 38L52 30L61 31L58 37L63 47L53 51L55 58L48 69L43 63L44 55Z M73 31L83 41L77 52L71 61L65 50L69 39Z',
        '#f0e7cd',
      )
      path('M55 39L58 53L53 65M58 53L66 64M57 40L64 51H70', ink, 3)
      oval(55, 36, 3)
      break
    case 'ROYCE’':
      word('ROYCE', 7, 14, 402, 72, 'heavy', -6)
      cut(() => {
        rect(4, 42, 49, 7, ink)
        rect(348, 42, 64, 7, ink)
      })
      path('M413 10H443V31L424 42L421 34L432 29H413Z')
      break
    case 'aerie':
      word('aerie', 5, 5, 230, 87, 'script', -4, ink, ink, 1.6)
      break
    case 'See’s Candies':
      word('See’s', 25, 5, 166, 48, 'old', -4)
      word('CANDIES', 8, 66, 200, 29, 'condensed', 7)
      break
    case 'SHOE MILL':
      for (let i = 0; i < 21; i++) {
        const a = i * 2.4
        oval(65 + (i % 5) * 10 * Math.sin(a), 22 + 14 * Math.cos(a), 5, 7, i % 2 ? '#697044' : '#ac9f6a')
        oval(227 + (i % 4) * 13 * Math.cos(a), 29 + 15 * Math.sin(a), 4, 6, i % 2 ? '#73764c' : '#c7b264')
      }
      word('SHOE MILL', 9, 32, 298, 51, 'light', 7)
      word('We put the world at your feet', 85, 87, 144, 10, 'roman')
      break
    case 'COTTON ON':
      word('COTTON', 5, 15, 259, 70, 'poster')
      word('ON', 289, 15, 108, 70, 'poster')
      for (const y of [33, 67]) oval(276, y, 7, 7, charcoal)
      break
    case 'Wetzel’s Pretzels':
      word('Wetzel’s', 6, 3, 246, 44, 'rounded', -4)
      word('Pretzels', 6, 53, 246, 43, 'rounded', -4)
      break
    case 'Foot Locker':
      word('Foot Locker', 7, 17, 484, 68, 'heavy', -4)
      break
    case 'zumiez':
      word('zumiez', 9, 14, 387, 72, 'heavy', -9)
      break
    case 'Victoria’s Secret':
      word('V', 12, 7, 36, 42, 'roman')
      word('ICTORIA’S', 52, 16, 343, 33, 'roman', 7)
      word('S', 74, 56, 33, 37, 'roman')
      word('ECRET', 111, 63, 217, 30, 'roman', 8)
      break
    case 'Spencer’s':
    case 'Journeys':
      ctx.save()
      ctx.translate(8, 24)
      ctx.rotate(-0.05)
      word(name, 0, 0, w - 18, 59, 'graffiti', -4, ink, name === 'Journeys' ? charcoal : ink, 4)
      path(
        'M9 19L26 -9L24 14L54 7L45 18L20 24ZM59 20L51 -12L81 22L68 11L90 57ZM116 39L136 -9L129 22L151 17L131 35L126 61Z M194 14L179 -10L217 14ZM221 31L264 64L251 43Z',
      )
      ctx.restore()
      break
    case 'Aritzia':
      word('ARITZIA', 5, 10, 412, 79, 'display', -2)
      break
    default:
      return false
  }
  return true
}
