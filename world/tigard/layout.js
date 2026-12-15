import directory from './directory.json' with { type: 'json' }

// Stand on the public side of a frontage and look at it. Start and end points
// run from left to right. The normal (-sin(a), cos(a)) points into the mall.
// A shop contact, a render opening and a walking boundary share the same edge.
export const shops = []
export const walls = []
export const anchors = []
export const returns = []
const PI = Math.PI
const brandNames = {
  'Lids · Nordstrom': 'Lids',
  'Wetzel’s · Center Court': 'Wetzel’s Pretzels',
  'See’s · Apple': 'See’s Candies',
  'POP MART · South': 'POP MART',
  'POP MART · West': 'POP MART',
}

function unit(name) {
  const id = directory[name]
  if (!id) throw Error('Unknown Washington Square unit ' + name)
  return { name, id, brand: brandNames[name] ?? name }
}

// The free side of each edge is on the right in plan view (+Z down).
// bay = [end X, end Z, name, category, OSM room for comparison or FC ref].
// No tenant at a blank interface. A return belongs to the same store as
// the main opening and does not create a second discovery or directory ID.
function boundary(level, start, path) {
  const ring = [start]
  for (const [x, z, name, kind = 'wear', source] of path) {
    const [u, v] = ring.at(-1)
    const edge = {
      x: (x + u) / 2,
      z: (z + v) / 2,
      a: Math.atan2(z - v, x - u),
      w: Math.hypot(x - u, z - v),
      level,
    }
    if (kind === 'anchor') anchors.push([name, edge.x, edge.z, Math.round((edge.a * 180) / PI), edge.w])
    else if (kind !== 'door') {
      if (name) (kind === 'return' ? returns : shops).push({ ...edge, ...unit(name), kind, source })
      walls.push({
        ...edge,
        id: name ? directory[name] : undefined,
        opening: Boolean(name),
        kind: name ? kind : 'wall',
      })
    }
    ring.push([x, z])
  }
  return ring
}

// Positions in metres. The displayed lease splits were interpolated between
// nearby aisle junctions and thresholds, not snapped to uniform bays.
// See SURVEY.md for scales, changes of tenancy and places with no unit outline.
export const outsideRing = boundary(
  0,
  [-101.51, -6.79],
  [
    [-80.3, -5.85, 'YETI', 'return'],
    [-80.3, -15.75, 'YETI', 'camp', 961742896],
    [-80.3, -33.9, 'Altar’d State', 'wear', 961742906],
    [-80.3, -43, 'Avocado', 'home', 961742907],
    [-80.3, -58, 'SEPHORA', 'beauty', 961742905],
    [-80.3, -70, 'Arc’teryx', 'wear', 961742904],
    [-80.3, -76.1, 'LOVESAC', 'home', 961742898],
    [-80.3, -93.6, 'The Cheesecake Factory', 'dine', 961742897],
    [-80.32, -95.04],
    [-72.9, -102.46, null, 'door'],
    [-57.25, -102.46, 'Kassab Jewelers', 'gold', 961742899],
    [-46.4, -102.46, 'Perfume Obsession', 'beauty', 961742900],
    [-40.35, -102.46],
    [-31.1, -102.46, 'Wetzel’s Pretzels', 'food', 961742901],
    [-19, -102.46, 'TUMI', 'bags', 961742903],
    [-10, -102.46, 'Pendleton', 'wear', 961742902],
    [-10, -123.25],
    [10, -123.25, 'macy’s', 'anchor'],
    [10, -121.8],
    [43, -121.8],
    [50.7, -121.8, 'LEGO', 'toy'],
    [59.2, -121.8, 'BoxLunch', 'gift'],
    [64.8, -121.8, 'GameStop', 'tech'],
    [73.9, -121.8, 'Cotton On Body'],
    [75.2, -123.1],
    [75.2, -130.93],
    [103.6, -130.93, 'DICK’S', 'anchor'],
    [103.6, -121.8],
    [110.3, -121.8],
    [118.9, -121.8, 'Spencer’s', 'gift', 962753457],
    [125.6, -121.8, 'Hot Topic', 'wear', 962753456],
    [132.6, -121.8, 'Journeys', 'shoes', 962753455],
    [132.6, -131.1, 'Journeys', 'return'],
    [139.9, -131.1, 'Highlander', 'gift', 962753453],
    [148.14, -131.1, 'Spa Express', 'beauty', 962753454],
    [148.14, -133.14],
    [153.34, -133.14, null, 'door'],
    [153.64, -130.75],
    [153.64, -102.3, 'JCPenney', 'anchor'],
    [132.8, -102.3, 'Shiekh', 'shoes', 962753445],
    [132.8, -111.65, 'zumiez', 'return'],
    [125.6, -111.65, 'zumiez', 'wear', 962753446],
    [121.2, -111.65, 'Auntie Anne’s', 'food', 962753447],
    [119.5, -111.65],
    [111.2, -111.65, 'Build-A-Bear', 'toy', 962753448],
    [102, -111.65, 'PacSun', 'wear', 962753449],
    [102, -106.6, 'PacSun', 'return'],
    [94.4, -106.6],
    [94.4, -90.4, 'Yankee Candle', 'beauty', 962753450],
    [94.4, -84.3, 'Jamba', 'food', 962753451],
    [94.4, -78.4, 'Cinnabon', 'food', 962753452],
    [94.4, -77.21],
    [83.5, -77.21, null, 'door'],
    [83.5, -106.6, 'Hearth', 'shoes', 1329968429],
    [78.5, -106.6],
    [74.8, -111.65, 'Lids', 'camp', 1329968422],
    [72.2, -111.65, 'Lids', 'return'],
    [54.3, -111.65, 'Foot Locker', 'shoes', 1329968427],
    [45.6, -111.65, 'VANS', 'shoes', 1329968424],
    [43.3, -111.65],
    [28, -111.65, 'abercrombie kids', 'wear', 1329968423],
    [20.4, -111.65, 'POP MART', 'toy', 1329968426],
    [10, -111.65, 'Na Hoku', 'return'],
    [10, -100.6, 'Na Hoku', 'gold', 1329968430],
    [10, -93.2, 'Portland Luggage', 'bags', 1329968425],
    [4.9, -93.2, 'MADE IN OREGON', 'return'],
    [4.9, -85, 'MADE IN OREGON', 'gift', 1329968431],
    [4.9, -73, 'Abercrombie & Fitch'],
    [4.9, -60.8, 'GARAGE'],
    [4.9, -45.6, 'Apple', 'studio'],
    [4.9, -25.8, 'Victoria’s Secret'],
    [4.9, -15.3, 'UNIQLO', 'wear', 1329974444],
    [11, -15.3, 'UNIQLO', 'return'],
    [69, -15.3],
    [69, -5],
    [76.98, -5],
    [76.98, 5, null, 'door'],
    [69, 5],
    [69, 15.3],
    [11, 15.3],
    [4.9, 15.3],
    [4.9, 27.5],
    [4.9, 45.7, 'Aritzia'],
    [4.9, 55.1, 'THE NORTH FACE', 'wear', 962753442],
    [4.9, 64.3, 'Levi’s', 'wear', 962753443],
    [4.9, 73.6, 'Fabletics', 'wear', 962749459],
    [4.9, 75.2],
    [4.9, 82.6, 'Casper', 'home', 962749461],
    [4.9, 95.5, 'COACH', 'bags', 962749460],
    [10, 95.5, 'COACH', 'return'],
    [10, 105.4, 'T-Mobile', 'tech', 962749453],
    [30.6, 105.4, 'T-Mobile', 'return'],
    [30.6, 104.14],
    [41.38, 104.14, 'GEN Korean BBQ', 'dine'],
    [41.38, 115.54, null, 'door'],
    [10, 115.54, '85°C Bakery Café', 'return'],
    [10, 123.16, '85°C Bakery Café', 'food', 962749456],
    [10, 125.2, 'Portland Gear', 'return'],
    [4.9, 125.2, 'Portland Gear', 'return'],
    [4.9, 128.8, 'Portland Gear', 'wear', 962749457],
    [4.9, 142.9, 'J.Crew', 'wear', 962749455],
    [4.9, 156.8, 'American Eagle', 'wear', 962749454],
    [4.9, 166.2, 'aerie', 'wear', 962749452],
    [4.9, 179.2, 'Hollister', 'wear', 962749451],
    [11, 179.2, 'Hollister', 'return'],
    [11, 184.8],
    [11, 199.12, 'Champs Sports', 'shoes', 962749450],
    [-38.32, 199.12],
    [-38.32, 193.86, null, 'door'],
    [-11.1, 193.86, 'LensCrafters', 'return'],
    [-11.1, 179.2, 'LensCrafters', 'optical', 962749448],
    [-4.9, 179.2, 'Din Tai Fung', 'return'],
    [-4.9, 157.4, 'Din Tai Fung', 'dine', 962749449],
    [-4.9, 137.5, 'COTTON ON', 'wear', 1329977865],
    [-4.9, 126.9, 'UNTUCKit', 'wear', 1329977866],
    [-6.5, 125.3],
    [-10, 125.3, 'Kiehl’s', 'return'],
    [-10, 117.2, 'Kiehl’s', 'return'],
    [-18.1, 117.2, 'Kiehl’s', 'beauty', 1329977864],
    [-28.45, 117.2, 'Lids · Nordstrom', 'camp', 1329977867],
    [-28.45, 102.4, 'NORDSTROM', 'anchor'],
    [-10, 102.4, 'OAKLEY', 'optical'],
    [-10, 95.6, 'OAKLEY', 'return'],
    [-4.9, 95.6, 'SWAROVSKI', 'return'],
    [-4.9, 88.1, 'SWAROVSKI', 'gold'],
    [-4.9, 82.6, 'Brighton', 'gold'],
    [-4.9, 73.3, 'Lolli and Pops', 'food'],
    [-4.9, 71.9],
    [-4.9, 64.3, 'Warby Parker', 'optical'],
    [-4.9, 55.1, 'MANGO'],
    [-4.9, 45.7, 'Bath & Body Works', 'beauty'],
    [-4.9, 36.4, 'ALO'],
    [-4.9, 27.5, 'TravisMathew'],
    [-4.9, 15.4, 'Vuori'],
    [-6.1, 14.2],
    [-10, 14.2, 'Vuori', 'return'],
    [-10, 4.8, 'PANDORA', 'return'],
    [-25, 4.8, 'PANDORA', 'gold'],
    [-34.1, 4.8, 'ThirdLove'],
    [-36.2, 4.8],
    [-53.5, 4.8, 'LUSH', 'beauty'],
    [-53.5, 5.55],
    [-70, 5.55, 'Blue Nile', 'return'],
    [-70, 9, 'Blue Nile', 'gold', 962749443],
    [-70, 15.65, 'ROYCE’', 'food', 962749444],
    [-70, 34.7],
    [-66.55, 55.74, 'SHOE MILL', 'shoes'],
    [-83.6, 55.74, 'NORDSTROM', 'anchor'],
    [-80.3, 34.7, 'Pottery Barn', 'home', 961742909],
    [-80.3, 20.3, 'Pottery Barn', 'return'],
    [-80.3, 5.55, 'Williams Sonoma', 'home', 961742908],
    [-101.51, 6.81, 'Williams Sonoma', 'return'],
    [-101.51, -6.79, null, 'door'],
  ],
)

export const westBlock = boundary(
  0,
  [-70, -91.1],
  [
    [-70, -83.4, 'Kay Jewelers', 'gold', 962749436],
    [-70, -60.9, 'Chico’s', 'wear', 962749437],
    [-70, -48, 'Soma', 'wear', 962749438],
    [-70, -33.65, 'Free People', 'wear', 962749439],
    [-70, -27.4, 'Sunglass Hut', 'optical', 962749440],
    [-70, -17.95, 'INDOCHINO', 'wear', 962749441],
    [-70, -5.7, 'lululemon', 'wear', 962749442],
    [-37.3, -5.7, 'lululemon', 'return'],
    [-37.3, -4.8],
    [-34.4, -4.8],
    [-25, -4.8, 'See’s Candies', 'food'],
    [-10, -4.8, 'Nespresso', 'coffee'],
    [-10, -14.25, 'Nespresso', 'return'],
    [-5.6, -14.25, 'Mejuri', 'return'],
    [-4.9, -14.95],
    [-4.9, -21.2, 'Mejuri', 'gold'],
    [-4.9, -27.4, 'Janelle James'],
    [-4.9, -29.9],
    [-4.9, -36.4, 'Psycho Bunny'],
    [-4.9, -45.6, 'ATHLETA'],
    [-4.9, -66.9, 'H&M'],
    [-4.9, -79, 'PINK'],
    [-4.9, -83.45, 'L’OCCITANE', 'beauty'],
    [-4.9, -91.1, 'Ben Bridge', 'gold'],
    [-31.1, -91.1, 'Ben Bridge', 'return'],
    [-35.75, -91.1, 'The Jeweler', 'gold'],
    [-48.2, -91.1, 'AT&T', 'tech'],
    [-50.7, -91.1],
    [-70, -91.1, 'Kay Jewelers', 'return'],
  ],
)

// The map still includes eleven pins in the upstairs work area. Preserve
// their directory IDs for reconciliation only. There is no tenant geometry,
// sightline, sign, menu or discovery point on this level during the refresh.
export const renovationIDs = new Set([
  19534, 19575, 113805, 473622, 865064, 874172, 874186, 874214, 877653, 878286, 879004,
])
export const upperRing = boundary(
  1,
  [11, -13.4],
  [
    [31.05, -13.4],
    [37.7, -17.45],
    [65.1, -17.45],
    [67.25, -15.3],
    [67.25, -4.5],
    [70, -4.5],
    [70, 4.5],
    [67.25, 4.5],
    [67.25, 15.15],
    [64.95, 17.45],
    [37.7, 17.45],
    [33.6, 13.4],
    [11, 13.4],
    [11, -13.4, null, 'door'],
  ],
)

export const studio = shops.find((b) => b.kind === 'studio')
export const sephora = shops.find((b) => b.name === 'SEPHORA')
export const wings = [outsideRing, westBlock]

// Pins with no footprint have approximate fixture sizes. Public paths must
// remain open on either side of the islands, including the four small booths
// grouped around the DICK'S cross aisle. Angles use the same frame as shops.
export const islands = [
  [-88.1, 0.05, 'Boom Crêpes', 'food', 4.9, 2.35],
  [-61.8, 0, 'Starbucks', 'coffee', 6.05, 2.65],
  [-43.55, 0, 'Ocemiam', 'food', 5.9, 2.65],
  [-12.55, 0.2, 'Wetzel’s · Center Court', 'food', 2.9, 2.85],
  [-75.1, -91.65, 'POP MART · West', 'toy', 1.7, 1.15, PI / 2],
  [-75.1, -73.2, 'Banter', 'gold', 4.6, 3, PI / 2],
  [-75.1, -36.25, 'Cutco', 'home', 5.95, 2.7, PI / 2],
  [-54.7, -96.2, 'M&L Jewelry', 'gold', 3.1, 2.5],
  [2.8, -110.5, 'Artesanias', 'gift', 2.8, 2.25, PI / 2],
  [7.5, -108.6, 'Bobadochi', 'food', 3.3, 2.75, PI / 2],
  [-0.15, -104.8, 'Go!', 'toy', 3.3, 2.65, PI / 2],
  [-2.9, -95.1, 'Ginko', 'flower', 2.65, 1.55, PI / 2],
  [0, -93.4, 'Cellairis', 'tech', 2.9, 2.55, PI / 2],
  [0, -88.5, 'Bobbie Marie', 'gold', 3.2, 2.5, PI / 2],
  [0, -53.2, 'See’s · Apple', 'food', 4.3, 2.7, PI / 2],
  [0, -40.8, 'Arabia Essence', 'beauty', 3.25, 2.55, PI / 2],
  [0, -33.1, 'CellCare', 'tech', 3.1, 2.7, PI / 2],
  [0, -25.25, 'Olive Grove', 'gift', 2.95, 2.7, PI / 2],
  [0, -21.25, 'La Dolce Bonbon', 'food', 2.9, 2.7, PI / 2],
  [0, -16.8, 'Five Sister Flower', 'flower', 2.8, 2.3, PI / 2],
  [0, 27.5, 'North Pole Ornaments', 'gift', 3.5, 2.6, PI / 2],
  [0.55, 104.5, 'Superfeet', 'shoes', 5.1, 4.9, PI / 2],
  [0.55, 118, 'Peloton', 'bike', 5.1, 4.9, PI / 2],
  [0, 154, 'POP MART · South', 'toy', 1.7, 1.15, PI / 2],
  [0, 175.7, '3D Crystals', 'gift', 3.4, 2.4, PI / 2],
  [40.3, -116.5, 'PDX Fun Box', 'toy', 2.1, 1.65],
  [47.5, -116.5, 'Plush Dolls', 'toy', 3.5, 2.1],
  [62.1, -116.5, 'North Pole 3D', 'gift', 3.1, 2.4],
  [89.4, -119.8, 'Mike Bennett Studios', 'gift', 2.5, 2.1],
  [85.7, -119.8, 'Hickory Farms', 'food', 2.5, 2.1],
  [89.4, -116.45, 'Joyful Junction', 'gift', 2.5, 2.1],
  [85.7, -116.45, 'West Coast Custom', 'gift', 2.5, 2.1],
  [98.7, -116.5, 'Red Zone', 'wear', 3, 2.5],
  [111.4, -116.5, 'Belle Brows', 'beauty', 4.1, 2.5],
].map(([x, z, name, kind, w, d, a = 0]) => ({ ...unit(name), kind, x, z, w, d, a, level: 0, kiosk: true }))

export const locations = [...shops, ...islands]

// Only the indicated location of DICK'S is treated as the operating anchor.
// The map also pins the old Sears site. Keep the works enclosure in place.
export const departments = {
  NORDSTROM: 874184,
  'macy’s': 874228,
  JCPenney: 101420,
  'DICK’S': 880040,
}
export const related = {
  874403: 'Nordstrom Ebar',
  334017: 'Nordstrom Marketplace Cafe',
  874401: 'JCPenney Portrait Studio',
  878716: 'JCPenney Salon',
  875227: 'Cinnabon (see combined unit 877237)',
  880038: 'Embassy Suites',
  753139: 'Wells Fargo',
  880036: 'TriMet',
  877085: 'DICK’S (redevelopment)',
  877468: 'Washington Square Retail Owner',
}
