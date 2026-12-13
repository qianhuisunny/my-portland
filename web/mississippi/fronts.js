import { brandAtlas, lettering } from '../city/marks.js'
import { storefront } from '../city/storefront.js'
import { iron, cream, wood, half } from '../city/kit.js'
import { shops, windows } from './district.js'

// Local typesetting and colors. No photos, logos or externally hosted fonts.
const designs = {
  'Mississippi Studios': ['MISSISSIPPI', '#241f21', '#f1ddbc', 'slab', '', 'S T U D I O S'],
  Mendelssohns: ['Mendelssohns', '#342e32', '#f3ddaa', 'roman'],
  'Mint Gallery Records': ['MINT GALLERY', '#385c52', '#f7f3cf', 'slab', '', 'RECORDS'],
  'BAR BAR': ['b   a   r   b   a   r', '#201f1d', '#ebdec0', 'roman'],
  'The Siren Theater': ['THE SIREN', '#383942', '#ffdf9e', 'bold', '', 'T H E A T E R'],
  'Sunlan Lighting': ['SUNLAN', '#2e2927', '#ffdd70', 'bold', 'sun', 'LIGHTING'],
  'Prost!': ['Prost!', '#324137', '#ffedbf', 'script'],
  'Matt’s BBQ': ['MATT’S BBQ', '#a52124', '#fff1cd', 'slab'],
  'MidCity SmashedBurger': ['MidCity', '#bf252b', '#fff5d9', 'heavy', '', 'SMASHEDBURGER'],
  Bloodbuzz: ['BLOODBUZZ', '#29231d', '#f0d28d', 'roman'],
  'Pistils Nursery': ['PISTILS NURSERY', '#ae472c', '#ffecd4', 'roman'],
  'The Meadow': ['The Meadow', null, '#f2c18b', 'script'],
  'Paxton Gate': ['P A X T O N   G A T E', '#313026', '#e4c5a1', 'roman'],
  'Rose City Comics': ['ROSE CITY', '#2f292e', '#e56a76', 'heavy', '', 'COMICS'],
  GiftyKitty: ['GiftyKitty', '#312e30', '#ffe7b8', 'script'],
  'Kate’s Ice Cream': ['kate’s', '#ffe4ae', '#b6553d', 'heavy', '', 'ICE CREAM'],
  'Mississippi Pizza & Atlantis Lounge': [
    'MISSISSIPPI PIZZA',
    '#1c4e48',
    '#f8ecd5',
    'slab',
    '',
    'ATLANTIS LOUNGE',
  ],
  'Black Book Guitars': ['BLACK BOOK', '#252324', '#f2ebdc', 'slab', '', 'GUITARS'],
  'StormBreaker Brewing': ['STORMBREAKER', '#222829', '#f5e8bf', 'heavy', '', 'B R E W I N G'],
  'ReBuilding Center': ['ReBuilding Center', '#256255', '#ffefcd', 'bold'],
  'The Rambler': ['THE RAMBLER', '#473728', '#ffdc8e', 'roman'],
  'Fresh Pot': ['FRESH POT', '#2a3834', '#ffefd6', 'slab'],
  Gravy: ['Gravy', '#822c23', '#fbdeac', 'script'],
  '¿Por Qué No?': ['¿POR QUÉ NO?', '#c45427', '#fff0c9', 'slab', '', 'TAQUERIA'],
  'Either/Or': ['Either/Or', '#f2e7d4', '#172432', 'roman'],
  'Workshop Vintage': ['W O R K S H O P', '#834538', '#fff1d1', 'roman', '', 'V I N T A G E'],
  Eem: ['eem', '#39281e', '#f4e4ca', 'heavy'],
  'SpielWerk Toys': ['SpielWerk', '#edd26b', '#272e29', 'slab', '', 'T O Y S'],
  'Circle Round': ['Circle Round', '#818148', '#fff7dc', 'roman'],
  'EaT Oyster Bar': ['EaT', '#372737', '#ffdfca', 'bold', '', 'OYSTER BAR'],
  'Kayo’s Ramen Bar': ['KAYO’S', '#25393e', '#ffe6c6', 'slab', '', 'RAMEN BAR'],
  'Life of Pie': ['LIFE OF PIE', '#2d2921', '#faf5ee', 'heavy', '', 'PIZZA'],
  'JinJu Patisserie': ['J I N J U', '#2c2e2f', '#f8d2aa', 'roman', '', 'PATISSERIE'],
  'Migration Brewing': ['MIGRATION', '#353131', '#efce9e', 'heavy', '', 'BREWING'],
}
const design = (name) => designs[name] ?? lettering(name)
export const makeAtlas = () =>
  brandAtlas(
    shops.map((s) => s.name),
    design,
  )

function showcase(f, shop, x, span, depth, index) {
  const { box, rod, part, link } = f
  const w = Math.min(2.45, span * 0.86),
    back = -depth + 0.18,
    front = -depth * 0.34
  const inks = [0xd54a38, 0x467c7d, 0xe3b75d, 0x808c3f, 0x743451, 0x3c535d]
  if (span < 0.8) return false
  if (shop.name === 'Mendelssohns') {
    box(0x322328, x, 0.79, front - 0.29, w, 1.28, 0.44)
    box(0x251c21, x, 0.738, front, w, 0.093, 0.31)
    for (let i = 0; i < 28; i++) {
      const u = x + ((i - 13.5) * w) / 28
      box(cream, u, 0.803, front, w / 29, 0.044, 0.243)
      if (i % 7 !== 2 && i % 7 !== 6) box(iron, u + w / 56, 0.851, front - 0.054, w / 52, 0.048, 0.136)
    }
    box(cream, x, 1.188, front - 0.053, 0.486, 0.295, 0.043)
    for (let i = 0; i < 10; i++) box(iron, x, 1.302 - i * 0.025, front - 0.027, 0.425, 0.006, 0.008)
    for (let i = 0; i < 16; i++)
      box(0x812c2d, x + ((i - 7.5) * w) / 16, 1.62, back, 0.061 + w / 18, 2.57, 0.07 + 0.094 * (i % 2))
  } else if (shop.name === 'The Meadow') {
    for (let j = -1; j <= 1; j++) {
      const u = x + j * w * 0.305
      rod(0x89634a, u, 0.558, front, 0.482, 0.784)
      rod(0xaab4ad, u, 1.109, front, 0.322, 0.352)
      for (let i = 0; i < 11; i++) {
        const t = i * 2.4,
          end = [u + Math.sin(t) * 0.21, 1.69 + Math.cos(i * 1.31) * 0.17, front + Math.cos(t) * 0.194]
        link(0x446949, 0.016, [u, 1.232, front], end)
        part('crown', [0xfa9f79, 0xffde8a, 0x962848][(j + 1 + i) % 3], ...end, 0.143, 0.125, 0.141)
      }
    }
    for (let i = 0; i < 4; i++) {
      box(wood, x, 0.73 + i * 0.43, back, w, 0.073, 0.26)
      for (let j = -3; j <= 3; j++)
        box(inks[(i + j + 6) % 6], x + j * w * 0.13, 0.907 + i * 0.43, back, w * 0.112, 0.286, 0.185)
    }
  } else if (shop.name === 'Pistils Nursery') {
    for (let j = 0; j < 3; j++) {
      const z = front - j * 0.38,
        y = 0.52 + j * 0.52
      box(wood, x, y, z, w, 0.079, 0.413)
      for (let k = 0; k < 4; k++) {
        const u = x + (k - 1.5) * w * 0.231,
          green = (k + j) % 2 ? 0x87974d : 0x477449
        rod(k % 2 ? 0xbb6236 : cream, u, y + 0.148, z, 0.263, 0.238)
        for (let n = -2; n <= 2; n++) {
          const h = 0.31 + 0.099 * Math.sin(k + j + n)
          part('crown', green, u + 0.068 * n, y + 0.27 + h * 0.4, z, 0.141, h, 0.18, 0, n * 0.49)
        }
      }
    }
  } else if (shop.kind === 'lighting') {
    for (let j = -2; j <= 2; j++) {
      const u = x + j * w * 0.196,
        y = 1.75 + 0.46 * Math.sin(index + j * 3.7)
      const z = front - 0.54 - 0.36 * Math.cos(j)
      rod(iron, u, (y + 3) / 2, z, 0.019, 3 - y)
      rod(0xa56632, u, y, z, 0.122, 0.14)
      part(
        'bulb',
        [0xffdb75, 0xffae69, 0xf9f4ec, 0x9edae1, 0xffc079][j + 2],
        u,
        y - 0.196,
        z,
        0.275,
        0.344,
        0.275,
      )
      rod(wood, u, 0.479, front, 0.046, 0.444)
      part('bulb', 0xffd781, u, 0.765, front, 0.212, 0.251, 0.212)
    }
    box(wood, x, 0.51, front, w, 0.118, 0.36)
  } else if (shop.kind === 'music' || shop.kind === 'theatre' || shop.kind === 'books') {
    for (let i = 0; i < 3; i++) {
      const a = x + (i - 1) * w * 0.312
      box(0x241f1b, a, 1.736, back, w * 0.307, 1.265, 0.075)
      box(inks[(index + i) % 6], a, 1.736, back + 0.05, w * 0.275, 1.19, 0.029)
      part('tire', 0x26222d, a, 1.851, back + 0.081, w * 0.198, w * 0.198, 0.033)
      part('tire', 0xfdba5a, a, 1.851, back + 0.103, w * 0.059, w * 0.059, 0.032)
      for (let j = 0; j < 3; j++)
        box(cream, a, 1.468 - j * 0.084, back + 0.082, w * (0.22 - j * 0.031), 0.033, 0.012)
    }
    box(wood, x, 0.537, front, w, 0.776, 0.416)
    for (let i = 0; i < 9; i++)
      box(inks[(index + i) % 6], x + (i - 4) * w * 0.104, 0.972, front, w * 0.094, 0.35, 0.225, 0.027 * i)
    rod(iron, x, 2.69, front, 0.018, 0.637)
    part('bulb', 0xffc66d, x, 2.337, front, 0.214, 0.241, 0.214)
  } else if (shop.kind === 'instrument') {
    for (let j = -1; j <= 1; j++) {
      const u = x + j * w * 0.301,
        z = front - 0.27 * (j + 1)
      for (const [y, r] of [
        [1.09, 0.437],
        [1.344, 0.334],
      ])
        part('tire', j === 1 ? 0xac3823 : 0xda954c, u, y, z, r, r, 0.137)
      box(0x50302b, u, 1.709, z + 0.079, 0.075, 0.814, 0.066)
      part('tire', iron, u, 1.224, z + 0.1, 0.128, 0.128, 0.032)
      link(cream, 0.013, [u, 1, z + 0.13], [u, 2.129, z + 0.13])
    }
  } else if (shop.kind === 'toys') {
    for (let j = 0; j < 3; j++) {
      const z = front - j * 0.42,
        y = 0.59 + j * 0.525
      box(wood, x, y, z, w, 0.068, 0.426)
      for (let k = -2; k <= 2; k++) {
        const u = x + k * w * 0.182
        box(inks[(k + 2 + j) % 6], u, y + 0.185, z, w * 0.161, 0.16, 0.226)
        box(cream, u - 0.02, y + 0.31, z, w * 0.09, 0.117, 0.171)
        for (const sign of [-1, 1])
          part('tire', iron, u + sign * w * 0.049, y + 0.115, z + 0.129, 0.13, 0.13, 0.045)
      }
    }
  } else return false
  return true
}

// Window decals stay low on the storefronts where there is no large fascia.
const onGlass = new Set([
  'Paxton Gate',
  'Rose City Comics',
  'GiftyKitty',
  'Kate’s Ice Cream',
  'Eem',
  'Workshop Vintage',
  'Sunlan Lighting',
])
const blades = new Set([
  'Mississippi Studios',
  'The Siren Theater',
  'Sunlan Lighting',
  'SpielWerk Toys',
  'Either/Or',
  'BAR BAR',
  'EaT Oyster Bar',
  'Prost!',
  'Mississippi Pizza & Atlantis Lounge',
])
function sign(f, b, shop, near, high, trim) {
  const { name, t, w, id } = shop
  const label = design(name)
  const width = Math.min(w - 0.37, Math.max(2.4, label[0].length * 0.438), 7.12)
  const nursery = name === 'Pistils Nursery',
    club = name === 'Mississippi Studios'
  const awning =
    club || name === 'Mississippi Pizza & Atlantis Lounge' || name === 'Paxton Gate' || name === 'Eem'
  const low = onGlass.has(name)
  const y = nursery ? 6.855 : club ? 4.045 : low ? 2.171 : Math.min(b.h - 0.76, high + 0.672)
  const [W, H] = f.brand(
    name,
    t,
    y,
    low ? 0.197 : 0.238,
    low ? 1.839 : club ? 3.56 : width,
    low ? 0.371 : 0.865,
  )
  if (!low && label[1]) {
    f.box(trim, t, y, 0.124, W + 0.097, H + 0.117, 0.207)
    for (const s of [-1, 1])
      f.box(nursery ? 0xe6a15a : 0x96805c, t, y + s * (H / 2 + 0.017), 0.233, W + 0.073, 0.037, 0.022)
  }
  if (awning) {
    const tile = name === 'Mississippi Pizza & Atlantis Lounge'
    const span = club ? 5.91 : w
    f.box(tile ? 0xa95131 : 0xb4a694, t, 3.119, 0.743, span, 0.109, 1.578, 0, 0.14)
    if (near)
      for (let k = -span / 2 + 0.09; k < span / 2; k += 0.188) {
        f.box(tile ? 0xd47c48 : 0xcec6bb, t + k, 3.181, 0.743, 0.04, 0.034, 1.578, 0, 0.14)
      }
    if (tile) {
      f.part('tire', 0x884429, t, 6.36, 0.17, 1.18, 1.18, 0.165)
      for (let j = 0; j < 13; j++) {
        const a = (j * Math.PI) / 12
        f.link(
          0x804329,
          0.095,
          [t + 0.55 * Math.cos(a), 6.36 + 0.55 * Math.sin(a), 0.17],
          [t + 1.22 * Math.cos(a), 6.36 + 1.22 * Math.sin(a), 0.17],
        )
      }
    }
  }
  if (nursery) {
    f.box(0x90a854, t, 8.405, 0, 3.35, 1.888, 0.42)
    f.box(0x593630, t, 9.35, 0, 3.584, 0.146, 0.654)
    for (const s of [-1, 1]) {
      f.box(0x623728, t + s * 0.409, 8.43, 0.213, 0.793, 1.381, 0.162)
      f.pane(5, t + s * 0.409, 8.43, 0.303, 0.663, 1.26)
    }
  }
  if (!near) return
  if (club) {
    f.box(0x2d292b, t, 5.43, 0.112, 1.126, 1.957, 0.134)
    f.pane(1, t, 5.43, 0.186, 0.95, 1.74)
    f.box(iron, t, 5.43, 0.201, 0.065, 1.795, 0.072)
    f.box(iron, t, 5.83, 0.201, 1.01, 0.064, 0.071)
    for (let i = -5; i <= 5; i++) f.part('bulb', 0xffd8a2, t + i * 0.47, 2.99, 1.518, 0.065, 0.083, 0.065)
    f.box(0x272429, t, 4.54, 0.403, 1.025, 0.104, 0.761)
    for (let j = -4; j <= 4; j++) f.rod(iron, t + j * 0.118, 4.94, 0.747, 0.031, 0.831)
    f.box(iron, t, 5.362, 0.746, 1.134, 0.05, 0.073)
  }
  if (blades.has(name) || (!awning && !nursery && !low && id % 4 === 1)) {
    const x = t - w * 0.41,
      top = club ? 6.22 : name === 'Sunlan Lighting' ? 5.97 : Math.min(b.h - 0.34, 3.89)
    f.box(iron, x, top, 0.774, 0.087, 0.083, 1.61)
    f.link(iron, 0.043, [x, top + 0.374, 0], [x, top, 0.89])
    const h = name === 'SpielWerk Toys' ? 0.945 : 0.611
    f.box(label[1] || 0x303534, x, top - h / 2 - 0.137, 0.853, 0.124, h, 1.377)
    for (const s of [-1, 1])
      f.brand(name, x + s * 0.067, top - h / 2 - 0.137, 0.853, 1.339, h * 0.93, -s * half)
  }
  if (w > 5.2 && !nursery)
    f.sign(shop.address.split(' ')[0], t + w * 0.43, 2.17, 0.184, 0.444, 0.179, '#292826', '#fff1c6')
}
export const facade = {
  windows,
  storefront(f, b, s, near) {
    storefront(f, b, s, near, sign, showcase)
  },
}
