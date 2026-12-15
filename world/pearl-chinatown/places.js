import retail from './retail.json' with { type: 'json' }

// Center of each street-facing opening, projected onto the corresponding OSM wall.
// The two sides of a corner share one journal entry.
export const shops = [
  [
    'powells',
    'Powell’s City of Books',
    '1005 W Burnside St',
    'books',
    '从 10th 和 Burnside 交界的灯箱下出发，沿玻璃窗向西看，灰色的一层门面接上了更高的砖楼。绕到 11th 和 Couch，还能找到另一扇门前的石刻书柱。',
    [
      [681305114, 'S', -183, 28],
      [681305114, 'E', 66, 26],
      [681305112, 'N', -216.41, 27.1],
      [681305113, 'N', -185.54, 27.8],
      [681305112, 'W', 32, 18],
      [681305113, 'E', 34, 24],
      [681305111, 'S', -213, 24],
    ],
  ],
  [
    'madehere',
    'MadeHere',
    '40 NW 10th Ave',
    'goods',
    '街车停靠在橱窗前。找找砖墙上的黑色挑牌，再绕到 Couch 看另一排转角玻璃。这里展示本地制作者的作品。',
    [
      [79885565, 'W', 31, 18],
      [79885565, 'N', -143, 10],
    ],
  ],
  [
    'hello',
    'Hello From Portland',
    '120 NW 10th Ave',
    'goods',
    '沿 10th 向北，留意一排低矮店面中的绿色窗框。橱窗里摆着明信片和旅行纪念品。',
    [[678975649, 'W', -35.5, 10.6]],
  ],
  [
    'armory',
    'The Armory',
    '128 NW 11th Ave',
    'theater',
    '这座砖拱建筑在 1891 年是军械库的附楼。2006 年改造后，Portland Center Stage 在这里安了家。门外正好经过南向街车。',
    [[152298037, 'W', -42.4, 9]],
  ],
  [
    'deschutes',
    'Deschutes Brewery',
    '210 NW 11th Ave',
    'pub',
    '从 Davis 向北转，两面大窗在街角交会。窗边的长桌、浅色砖墙和金属窗格把这间餐馆与对面的剧院区分开。',
    [
      [185399875, 'W', -91.3, 27],
      [185399875, 'S', -218, 24],
    ],
  ],
  [
    'fullers',
    'Fuller’s Coffee Shop',
    '136 NW 9th Ave',
    'diner',
    '9th 与 Davis 的黑色雨篷下，吧台边排着一列圆凳。街边木围挡上有一行蓝字，过了路口还能回头看到。',
    [
      [207228952, 'W', -53, 14],
      [207228952, 'N', -65, 12],
    ],
  ],
  [
    'arcade',
    'Ground Kontrol',
    '115 NW 5th Ave',
    'arcade',
    '沿 NW 5th 的 MAX 站台走，在砖柱间找一块窄窄的横牌。玻璃后的机台把光投向窗边。',
    [[363667938, 'E', -32, 13]],
  ],
  [
    'orox',
    'Orox Leather Co.',
    '450 NW Couch St',
    'leather',
    '从 4th 向西转进 Couch，南侧这一排房子里有间皮具工坊。沿橱窗横移，看看手袋后面的工具架。',
    [[207102024, 'N', 316, 11]],
  ],
  [
    'republic',
    'Republic Cafe & Ming Lounge',
    '222 NW 4th Ave',
    'cafe',
    '从 Davis 沿 4th 向北，这间餐馆和 Golden Horse 在同一侧。看看靠窗的小桌，再沿灯笼往 Everett 走。',
    [[455038446, 'W', -131.2, 13.2]],
  ],
  [
    'golden',
    'Golden Horse Seafood',
    '238 NW 4th Ave',
    'cafe',
    '这是 4th 靠 Everett 街角的一家中餐馆。透过玻璃能看到圆桌。沿 Everett 朝东走一个街区就是兰苏园。',
    [[455038446, 'W', -146, 13]],
  ],
  [
    'museum',
    'Portland Chinatown Museum',
    '127 NW 3rd Ave',
    'gallery',
    '沿 3rd 找到低矮红砖墙上方的细长字标。博物馆讲述波特兰华人移民的历史，街对面就是 Merchant Hotel 旧楼。',
    [[455038448, 'E', -63, 7]],
  ],
  [
    'pizza',
    'Old Town Pizza & Brewing',
    '226 NW Davis St',
    'pizza',
    'Davis 南边这道长窗在 Merchant Hotel 大楼底层。绕过建筑转角，3rd 的门面和街灯就会进入视野。',
    [[207100281, 'N', 470.6, 14]],
  ],
].map(([id, name, address, kind, note, faces]) => ({ id, name, address, kind, note, faces }))

for (const store of retail) {
  const label = { E: '东', W: '西', N: '北', S: '南' }
  const faces = store.faces.map(([, side]) => label[side]).join('、')
  shops.push({
    ...store,
    retail: true,
    note: store.note ?? `从街上看，${store.name} 的招牌朝${faces}。沿玻璃橱窗走，看看前排和后排的陈列。`,
  })
}

export const places = [
  [
    'warehouse',
    'Wieden+Kennedy',
    '13th · 仓库改建',
    [-407, -95, 1, -0.34, 0.23],
    '13th 东边这座浅灰色的旧仓库占了整整一个街区。Allied Works 改造时在内部引入中庭，街边还能看到挑出的雨篷。沿装卸台向北，到 Everett 后右转，就能走到街车轨道。',
  ],
  ['brewery', 'Deschutes Brewery', '11th × Davis', [-245.4, -69, 1, -1, 0.08], 'deschutes'],
  ['stage', 'The Armory', '11th · 剧院', [-245, -43.4, 1, 0.08, 0.16], 'armory'],
  [
    'couch',
    'Pillar of Books',
    '11th × Couch',
    [-232.51, 6.43, 0.355, 1, 0.087],
    '书柱标出 Powell’s 的西北入口。背后是较高的书店楼体，南向街车从 11th 经过。沿 Couch 向东走到另一条街车轨道就到了 10th。',
  ],
  [
    'biketown',
    'BIKETOWN · NW Couch',
    '11th × Couch · 共享单车站',
    [-230.85, 4.906, 1, -0.04, 0.037],
    '从橙色车站沿树荫往东走。左手边依次是 bluemercury、7th Avenue、The Henry 的入口和 Reformation。马路对面是一整排书店橱窗。',
  ],
  [
    'burnside',
    'W Burnside · 从书店看对街',
    'Powell’s 主入口外 · 面朝 Shake Shack',
    [-173.52, 82, -0.762, 1, 0.067],
    '背后是 Powell’s 的主入口。左手的钢雕塑旁是 Pod Plaza，顺着露台往右看，绿色汉堡招牌旁边就是 Union Way。从左侧 10th 路口过街，再走过广场到店门口。',
  ],
  ['powells', 'Powell’s City of Books', '10th × Burnside', [-150.1, 99.1, -0.94, -1, 0.083], 'powells'],
  [
    'streetcar',
    'NW 10th & Couch',
    '北行街车 · MadeHere',
    [-167.32, 20.5, 1, 0.48, 0.02],
    '面对 MadeHere，向左是北。这里的街车沿 10th 向北，返程轨道在西面一个街区的 11th。站台旁就是书店的长窗。',
  ],
  ['diner', 'Fuller’s Coffee Shop', '9th × Davis', [-84, -64, 1, 1, 0.04], 'fullers'],
  [
    'park',
    'North Park Blocks',
    '树荫下的南北步道',
    [17, -1.9, 0.1, -1, 0.06],
    'Couch 从两列树之间穿过。往西是 Pearl 的仓库和书店，向东越过 Broadway，会看到 6th 和 5th 上的 MAX 站台。',
  ],
  ['max', 'NW 5th & Couch', 'MAX · 街机店', [284, -32, -1, -0.12, 0.075], 'arcade'],
  [
    'gateway',
    'Chinatown Gateway',
    '4th × Burnside',
    [365.9, 72.3, -0.02, -1, 0.23],
    '从南侧抬头，白底匾额从右往左写着「砵崙華埠」。穿过中央的开间回头看，背面是「四海一家」。两只狮子守在朝向 Burnside 的一侧。',
  ],
  [
    'neon',
    'Hung Far Low',
    '4th × Couch · 历史店招',
    [360.2, 2, 0.76, -1, 0.32],
    '在 4th 与 Couch 的东北角，钢架把一块旧霓虹招牌托出屋顶。招牌保留了昔日餐馆的名字，这里标记的是历史遗存。',
  ],
  ['fourth', 'Golden Horse Seafood', '4th × Everett', [359.4, -139, 1, -0.38, 0.04], 'golden'],
  ['museum', 'Portland Chinatown Museum', '3rd × Davis', [441.4, -61, -1, -0.1, 0.085], 'museum'],
  [
    'lansu',
    'Lan Su Chinese Garden',
    '兰苏园 · 3rd × Everett',
    [439.8, -182.1, 1, -0.025, 0.1],
    '兰苏园的地址是 239 NW Everett St，临街的圆形铁门朝向 3rd。透过铁门能看到园内的石牌坊。沿白墙向北走，再从 Flanders 回望屋脊。',
  ],
].map(([id, name, subtitle, view, content]) => ({
  id,
  name,
  subtitle,
  view,
  note: shops.find((s) => s.id === content)?.note ?? content,
}))

export const placeById = new Map(places.map((p) => [p.id, p]))
export const shopById = new Map(shops.map((s) => [s.id, s]))
