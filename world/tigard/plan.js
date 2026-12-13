import site from './site.json' with { type: 'json' }
export { site }
export const angle = 0.01845,
  upper = 5.15
export function globalMetres(x, z) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  return [2024.03 + x * c + z * s, 3978.22 - x * s + z * c]
}
// Rectangles bound the public halls. The same edges drive wall cuts and walkability.
export const halls = [
  [-101.51, -6.5, 8, 6.5],
  [-83, -98, -67, 55.74],
  [-75, -103, 0, -91],
  [-7, -123.25, 7, 198.9],
  [0, -121.8, 153.64, -111.3],
  [83.4, -130.9, 94.6, -77.2],
  [148.15, -133.14, 153.63, -120],
  [-28.44, 104, 41.38, 115.6],
  [-38.32, 193, 7, 199.35],
  [7, -15.3, 69, 15.3],
  [69, -5, 76.98, 5],
]
export const lights = [
  [-75, -84, 1, 1],
  [-75, -62, 1, 1],
  [-75, -40, 1, 2],
  [-75, -19, 1, 1],
  [-75, 0, 1, 2],
  [-75, 29, 1, 1],
  [-75, 48, 1, 1],
  [-42, 0, 1, 1],
  [0, -108, 2, 3],
  [0, -52, 1, 1],
  [0, 0, 2, 2],
  [0, 49, 1, 1],
  [0, 109.8, 2, 3],
  [0, 184, 2, 2],
  [89, -116.5, 3, 2],
  [140, -116.5, 2, 3],
  [38, 0, 2, 1],
]
// Each run gives a frontage, followed by successive lease line breaks in metres.
// A plain name denotes a display bay, not a full interior.
export const shops = []
function row(face, line, start, items, level = 0) {
  for (const [end, name, kind = 'wear'] of items) {
    const mid = (start + end) / 2
    const vertical = face === 'E' || face === 'W'
    shops.push({
      name,
      kind,
      x: vertical ? line : mid,
      z: vertical ? mid : line,
      a: { S: 0, N: Math.PI, E: -Math.PI / 2, W: Math.PI / 2 }[face],
      w: end - start,
      level,
    })
    start = end
  }
}
row('E', -83, -91, [
  [-76, 'The Cheesecake Factory', 'dine'],
  [-70, 'LOVESAC', 'home'],
  [-62, 'Arc’teryx'],
  [-47, 'SEPHORA', 'beauty'],
  [-34, 'Avocado', 'home'],
  [-16, 'Altar’d State'],
  [-6.5, 'YETI', 'camp'],
])
row('E', -83, 6.5, [
  [21, 'Williams Sonoma', 'home'],
  [55.74, 'Pottery Barn', 'home'],
])
row('W', -67, -91, [
  [-83, 'Kay Jewelers', 'gold'],
  [-60, 'Chico’s'],
  [-38, 'Soma'],
  [-25, 'Sunglass Hut', 'gold'],
  [-18, 'INDOCHINO'],
  [-6.5, 'lululemon'],
])
row('W', -67, 6.5, [
  [11, 'Blue Nile', 'gold'],
  [17, 'ROYCE’', 'food'],
  [44, 'Peloton', 'bike'],
])
row('S', -6.5, -67, [
  [-47, 'Starbucks', 'dine'],
  [-34, 'Ocemiam', 'food'],
  [-22, 'See’s Candies', 'food'],
  [-7, 'Nespresso', 'coffee'],
])
row('N', 6.5, -55, [
  [-34, 'LUSH', 'beauty'],
  [-23, 'ThirdLove'],
  [-7, 'PANDORA', 'gold'],
])
row('W', 7, -111.3, [
  [-101, 'Na Hoku', 'gold'],
  [-94, 'Portland Luggage', 'camp'],
  [-81, 'MADE IN OREGON', 'gift'],
  [-67, 'Abercrombie & Fitch'],
  [-57, 'GARAGE'],
  [-44, 'Apple', 'studio'],
  [-27, 'Victoria’s Secret'],
  [-15.3, 'UNIQLO'],
])
row('E', -7, -91, [
  [-79, 'Ben Bridge', 'gold'],
  [-71, 'PINK'],
  [-56, 'H&M'],
  [-45, 'ATHLETA'],
  [-34, 'Psycho Bunny'],
  [-23, 'AT&T', 'tech'],
  [-15, 'Janelle James'],
  [-6.5, 'Mejuri', 'gold'],
])
row('E', -7, 6.5, [
  [21, 'Vuori'],
  [32, 'TravisMathew'],
  [44, 'ALO'],
  [58, 'Bath & Body Works', 'beauty'],
  [68, 'Warby Parker', 'gold'],
  [76, 'Lolli and Pops', 'food'],
  [83, 'Brighton', 'gold'],
  [91, 'SWAROVSKI', 'gold'],
  [104, 'OAKLEY', 'gold'],
])
row('W', 7, 15.3, [
  [46, 'Aritzia'],
  [60, 'THE NORTH FACE'],
  [68, 'Levi’s'],
  [76, 'Fabletics'],
  [84, 'Casper', 'home'],
  [95, 'COACH', 'camp'],
  [104, 'T-Mobile', 'tech'],
])
row('W', 7, 115.6, [
  [126, '85°C Bakery Café', 'food'],
  [134, 'Portland Gear'],
  [148, 'J.Crew'],
  [159, 'American Eagle'],
  [165, 'aerie'],
  [182, 'Hollister'],
  [193, 'Champs Sports', 'shoes'],
])
row('E', -7, 115.6, [
  [124, 'Kiehl’s', 'beauty'],
  [141, 'UNTUCKit'],
  [153, 'COTTON ON'],
  [176, 'Din Tai Fung', 'dine'],
  [193, 'LensCrafters', 'gold'],
])
row('S', 104, 13, [[41.38, 'GEN Korean BBQ', 'dine']])
row('S', -103, -67, [
  [-57, 'Kassab Jewelers', 'gold'],
  [-48, 'Spa Express', 'beauty'],
  [-38, 'Wetzel’s Pretzels', 'food'],
  [-26, 'TUMI', 'camp'],
])
row('S', -121.8, 42.5, [
  [52, 'LEGO', 'toy'],
  [59, 'BoxLunch', 'gift'],
  [65, 'GameStop', 'tech'],
  [76, 'Cotton On Body'],
])
row('N', -111.3, 20, [
  [29, 'POP MART', 'toy'],
  [42, 'abercrombie kids'],
  [54, 'VANS', 'shoes'],
  [70, 'Foot Locker', 'shoes'],
  [77, 'Lids', 'camp'],
])
row('W', 94.6, -104, [
  [-87, 'Yankee Candle', 'beauty'],
  [-82, 'Jamba', 'food'],
  [-77.2, 'Cinnabon', 'food'],
])
row('E', 83.4, -105, [[-89, 'Hearth', 'shoes']])
row('S', -121.8, 112, [
  [119, 'Hot Topic'],
  [129, 'Journeys', 'shoes'],
])
row('N', -111.3, 107, [
  [114, 'PacSun'],
  [122, 'Build-A-Bear', 'toy'],
  [125, 'Auntie Anne’s', 'food'],
  [131, 'zumiez'],
  [137, 'Shiekh', 'shoes'],
])
row('S', -15.3, 53, [
  [60, 'The Jeweler', 'gold'],
  [69, 'SHOE MILL', 'shoes'],
])
row(
  'S',
  -15.3,
  36,
  [
    [44, 'Sarku Japan', 'counter'],
    [53, 'Stripes', 'counter'],
    [60, 'Mango Thai', 'counter'],
    [65, 'Braganza Tea', 'counter'],
  ],
  1,
)
row(
  'N',
  15.3,
  41,
  [
    [53, 'Charleys Philly Steaks', 'counter'],
    [59, 'IJ Sushi Burrito', 'counter'],
    [65, 'PANDA EXPRESS', 'counter'],
  ],
  1,
)
row('W', 65, 2.6, [[11, 'Sbarro', 'counter']], 1)
export const studio = shops.find((b) => b.kind === 'studio')
export const anchors = [
  ['NORDSTROM', -75.1, 55.72, 180, 15.8],
  ['NORDSTROM', -28.45, 109.75, -90, 11.6],
  ['macy’s', 0, -123.18, 0, 13.6],
  ['JCPenney', 153.6, -116.55, 90, 9.5],
  ['DICK’S', 89, -130.88, 0, 11],
]
// Positions of freestanding objects and corridors between them.
export const islands = [
  [-55, -2.65, 'Starbucks'],
  [-90, 3.85, 'Boom Crêpes'],
  [-24, -2.7, 'Wetzel’s Pretzels'],
  [-75, -66, 'Banter'],
  [-3.75, -51, 'See’s Candies'],
  [0.5, -25, 'Flowers'],
  [0.5, -84, 'Cellairis'],
  [113, -116.5, 'Brow Studio 7'],
]
export const seats = [
  [-75, 24],
  [-75, -33],
  [-75, -48],
  [-39, 3.42],
  [-1, -39],
  [-0.5, -72],
  [0, 36],
  [0, 61],
  [0, 94],
  [0, 129],
  [0, 161],
  [56, -116.5],
  [128, -116.5],
]
export const tables = []
for (const x of [20, 26, 32, 39, 45, 51, 57, 62]) for (const z of [-9, 9]) tables.push([x, z])
export const platforms = [
  [181, -272],
  [181, -255],
  [181, -237],
]
export const buses = [
  [176.9, -270],
  [189, -246],
]
export const decks = site.decks.map(([id, ring]) => {
  const x = ring.map((p) => p[0]),
    z = ring.map((p) => p[1]),
    columns = []
  for (let i = Math.min(...x) + 3; i < Math.max(...x) - 1; i += 15)
    for (let j = Math.min(...z) + 6; j < Math.max(...z) - 2; j += 15.65)
      if (inside(i, j, ring) && Math.abs(j) > 3) columns.push([i, j])
  return { id, ring, columns }
})
export function inside(x, z, ring) {
  let result = false
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1],
      [u, v] = ring[i]
    if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) result = !result
  }
  return result
}
