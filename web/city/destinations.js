import district from '../../world/city/district.json' with { type: 'json' }

// Landing coordinates are independent of map pins (many pins sit inside walls).
export const places = [
  ['park', 'City Park', [128, 259, -1, -0.56], '喷泉与常绿树'],
  ['library', 'City Library', [225, 263, -0.03, -1], 'Hall 以东的图书馆草坪'],
  ['market', 'Farmers Market', [148, 224, 0.151, -1], '周六市集 · Library West Lot'],
  ['watson', 'Watson × 1st', [58.9, -42.65, 1, -0.33], '1st Street 户外用餐区'],
  ['broadway', 'Broadway', [126, -162, 1, 0.39], 'Fisher 楼与沿街小店'],
  ['carts', 'BG’s Food Cartel', [-97, -368, 0.24, 1], 'Rose Biggi 餐车庭院'],
  ['max', 'MAX Central', [-31, -482, 1, -0.55], 'The Round · 红线与蓝线'],
  ['reser', 'The Reser', [34, -565, -1, -0.33], '溪边的表演艺术中心'],
  ['transit', 'Transit Center', [439, -585, 0.986, -0.319], '轻轨与公交换乘区'],
  ['plaza', 'Canyon Place', [567, -610, -1, -0.412], '快乐小羊与沿街柱廊'],
  ['petco', 'Petco', [641, -474, 1, 0.48], '商场东侧与停车区'],
]
export const destination = Object.fromEntries(places.map(([key, , pos]) => [key, pos]))
// The entrance is not the centre of a large venue. Keep the on-site note
// available inside the market and cart lot even after walking past the pin.
const sites = new Map([
  ['market', district.market],
  ['carts', district.cartel],
])
function inside(x, z, ring) {
  let hit = false
  for (let i = 1; i < ring.length; i++) {
    const [u, v] = ring[i - 1],
      [a, b] = ring[i]
    if (v > z !== b > z && x < u + ((z - v) * (a - u)) / (b - v)) hit = !hit
  }
  return hit
}
export function nearestPlace(x, z) {
  let dist = Infinity,
    place
  for (const p of places) {
    const site = sites.get(p[0])
    if (site && inside(x, z, site)) return { dist: 0, place: p }
    const d = Math.hypot(x - p[2][0], z - p[2][1])
    if (d < dist) {
      dist = d
      place = p
    }
  }
  return { dist, place }
}

// Local observations tied to the game geometry. Each can be read on site,
// then dismissed without changing the player's bearing or walk progress.
export const notes = {
  library:
    '站在 Library Green 看红砖阅读楼。沿草坪往西，越过 Hall，喷泉、常绿树的树影和周六的摊位就会依次出现。',
  park: '留意喷泉的水柱如何在石板上交错。这里把夏季开放的喷泉和秋色放在了一起。往北走，白顶帐篷下就是周六市集。',
  market:
    '脚下是图书馆西侧停车场。周六，平时停车的空间会换成一排排农摊。沿摊位之间的小路进去，找找俄勒冈的梨、莓果和蜂蜜。',
  watson:
    '顺着灯串看过去，1st Street 的这一段留给人们在户外吃饭。站在 Watson 路口往东看，左边是 Lionheart Coffee，右边是 Nak Won。',
  broadway: '试着沿街走一遍，再从对面回望。Fisher 楼二层的砖墙和窗列连成一片，底下的小店却各有一块招牌。',
  carts:
    '这里的餐车围着共用的庭院排开。穿过木桌和遮篷，看看不同窗口的菜单。往北过几个街口，就能走到 The Round。',
  max: '看站台上方的架空线和对面的弧形楼。游戏里的蓝线列车从这里向东，经 Beaverton Transit Center 往 Portland 方向开。',
  reser: '站在弯道外侧看剧院，玻璃大厅上方的竖向木色构件会随视角改变疏密。绕到广场一侧，还能找到蓝色雕塑。',
  transit:
    '在这里，东西向的 MAX 和斜向排列的公交站台靠在一起。沿橙线往东走，连续的站棚会逐渐让位给商场停车区。',
  plaza:
    '这里是 Canyon Place 西侧。认准快乐小羊的双语招牌和柱廊。回头看看停车排布，再沿橙线向南、向东绕到 Petco。',
  petco:
    '从东侧柱廊转身，看看车道、绿化岛和对面的商业楼。这里是橙线的另一端，从这里开始漫步可以反向走回老城。',
}

export const englishStops = {
  park: 'Fountain and evergreens',
  library: 'Library Green, east of Hall',
  market: 'Saturday market · Library West Lot',
  watson: 'Outdoor dining on 1st Street',
  broadway: 'Fisher Building and storefronts',
  carts: 'Food carts on Rose Biggi',
  max: 'The Round · Red and Blue Lines',
  reser: 'Creekside performing arts center',
  transit: 'Light rail and bus connections',
  plaza: 'Happy Lamb and the covered walkway',
  petco: 'East entrance and parking',
}

export const englishNotes = {
  library:
    'Look across Library Green at the red brick library. Walk west across Hall to the fountain, the shade of the evergreens and the Saturday stalls.',
  park: 'Watch the jets arc over the paving stones. Here the summer fountain runs among autumn leaves. Head north to the white tents of the Saturday market.',
  market:
    'On Saturdays the parking lot west of the library fills with farm stands. Wander between them for Oregon pears, berries and honey.',
  watson:
    'Follow the string lights to the outdoor tables on 1st Street. Looking east from Watson, Lionheart Coffee is on your left and Nak Won is on your right.',
  broadway:
    'Cross the street for a look back at the Fisher Building. The upper brickwork runs the length of the block, with individual shop signs below.',
  carts:
    'Take a walk between the wooden tables and awnings to see the menus around the courtyard. The Round is a few blocks north.',
  max: 'Look up at the overhead wires and across at the curved building. The eastbound Blue Line heads toward Portland via Beaverton Transit Center.',
  reser:
    'Watch the spacing of the wood fins above the glass lobby change as you walk around the bend. Look for the blue sculpture on the plaza.',
  transit:
    'The MAX tracks run east to west beside the angled bus bays. Follow the orange line east to see the shelters give way to shopping center parking lots.',
  plaza:
    'Look for the Happy Lamb sign under the covered walkway on the west side of Canyon Place. Follow the orange line south and east to Petco.',
  petco:
    'Turn away from the east walkway to see the drive aisle, planted islands and shops across the lot. Follow the orange line back toward Old Town.',
}
