// View vectors are east/south. Starts can be approached on foot from the orange line.
export const stops = [
  [
    'fremont',
    'Mississippi × Fremont',
    -38,
    336,
    -0.07,
    -1,
    '路口以北是两排独立店。往右找 ¿Por Qué No?，再往前是有音乐演出的披萨店。往东走，Fremont 会斜着爬上一段坡。',
  ],
  [
    'pizza',
    'Mississippi Pizza',
    -41,
    272,
    1,
    -0.8,
    '抬头看二楼的太阳装饰。披萨店和 Atlantis Lounge 共用 3552 号门牌，沿街往北走可以找到 Black Book Guitars。',
  ],
  [
    'beech',
    'StormBreaker',
    -34,
    175,
    1,
    -0.15,
    '木棚下摆着长桌。这里拐进来仍算 N Beech Street 的门牌，穿过庭院回到 Mississippi 就能继续向北。',
  ],
  [
    'commons',
    'Mississippi Commons',
    -49,
    126,
    -0.57,
    -1,
    '沿砖楼从南向北依次找冰淇淋、猫咪礼品和漫画。过了漫画店，临街店面退后一步，留出 The Meadow 门前的小空地。',
  ],
  [
    'pistils',
    'Pistils Nursery',
    -42.6,
    63,
    -1,
    -0.06,
    '看绿色小楼的阶梯山墙。沿玻璃慢走，近处的盆栽会遮住后排的叶片。',
  ],
  [
    'failing',
    'Sunlan Lighting',
    -49,
    -4,
    -1,
    0.59,
    '从 Failing 街角找黄色外墙和一排灯泡。沿着同一侧继续向北，先见剧场，再到演出场地和酒吧。',
  ],
  [
    'studios',
    'Mississippi Studios',
    -40,
    -56.6,
    -1,
    0.45,
    '红木板墙是音乐场地，白色外墙是 BAR BAR。两段木棚中间留着通道，向北走到 Shaver 就能横穿街区。',
  ],
  [
    'shaver',
    'Mississippi × Shaver',
    -43,
    -123,
    0.13,
    1,
    '从路口往南看，西边是餐馆和音乐场地，东边是一排小店。沿 Shaver 向东，可以一直走到 Williams 的咖啡店。',
  ],
  [
    'lofts',
    'Paxton Gate',
    -39,
    -325,
    1,
    -0.4,
    '这家自然博物主题小店在公寓楼下。面向橱窗时，左边依次是茶饮和果昔店。对街向北走就是餐车区。',
  ],
  [
    'prost',
    'Prost Marketplace',
    -47,
    -375,
    -1,
    0,
    '从木棚的开口进去。顺着两排餐桌之间的过道走向院子深处，再转身找红色的 Matt’s BBQ。摊位按地图快照布置。',
  ],
  [
    'skidmore',
    'N Skidmore Street',
    212,
    -391,
    1,
    -0.24,
    '街道从两排树木和住宅中间穿过。沿橙线向东，经过 Vancouver，再走约一个街口就是 Williams。',
  ],
  [
    'williams',
    'Williams × Skidmore',
    641,
    -392,
    0.054,
    1,
    '往南走，右手是沿街的公寓底商。Williams 是单行道，南北各段的自行车道布置也有变化。',
  ],
  [
    'mason',
    'Williams × Mason',
    639,
    -278,
    0.1,
    1,
    '沿西侧几栋较高的住宅往南走，门面会逐渐变矮。Mason 横街向西通往 Mississippi。',
  ],
  [
    'either',
    'Either/Or',
    644,
    -130.5,
    -1,
    0,
    '深蓝色外墙靠近 Shaver 街角。旁边依次是美发店和 Workshop Vintage，注意看衣架和折叠衣物。',
  ],
  [
    'migration',
    'Migration Brewing',
    640,
    -40,
    -1,
    0.3,
    '酒馆位于 Williams 西边。往南过 Failing，在对面拐角找几把紫色遮阳伞。',
  ],
  [
    'hub',
    'Eem · The Hub',
    651,
    30,
    0.87,
    1,
    'Eem 的街边桌椅标记着这排店的北端。南边的拉面馆、牡蛎吧和玩具店都用 3808 这个门牌。',
  ],
  [
    'toys',
    'SpielWerk Toys',
    654,
    87,
    0.75,
    -1,
    '橙色店面紧邻绿色店面，玻璃后排着木制小车。从这里抬头能看到街边挑牌。',
  ],
  [
    'kulfi',
    'Kulfi',
    655,
    218,
    1,
    0,
    'The Albert 公寓下的冰棒店，向北走能看见披萨店，向南不远就是 Fremont 路口。',
  ],
  [
    'jinju',
    'JinJu Patisserie',
    658,
    314,
    0.47,
    1,
    'Fremont 路口东南角是这条漫步线的末站。选择沿线漫步可以沿原路折返，或向西走 Fremont 探索另一条回程路。',
  ],
].map(([id, name, x, z, dx, dz, note]) => ({
  id,
  name,
  x,
  z,
  dx,
  dz,
  note,
  pitch: { studios: 0.134, pistils: 0.208, pizza: 0.167 }[id],
}))

const notes = {
  '220 Salon': '这家店沿横街开门。网站和商会都列出 855 N Failing Street。面朝店铺往左就是 Mississippi 街角。',
  'Black Wagon': '这里保留地图记录的童装店旧门面。店家公告说这间店暂时关闭，快闪活动请查店方页面。',
  'The Celery': '从果汁店走到街角，隔着 Williams 就能看见深蓝色的 Either/Or。两家都靠近 Shaver 路口。',
  Mendelssohns: '这间古典音乐酒吧藏在 Gravy 和 Tartuca 中间。沿西侧走到窗前找琴键，现场演出安排见店方页面。',
  'Mint Gallery Records': '在东侧的唱片店停一停。走出这排窗户，往北走就是 PDXchange 和葡萄酒吧。',
  'Paxton Gate': '自然博物主题商店在公寓楼下。面朝橱窗向左是北，继续走就能从街角看到对面的餐车庭院。',
  Bloodbuzz: '这辆饮品车靠近庭院的街道入口。绕过靠街的一排桌子，能从侧面看见取餐台和棚下的串灯。',
  'Prost!': '酒馆门牌是 4237 号。沿街往南几步就是共用庭院，穿过木棚可以走到餐车的另一侧。',
  'Q Center': '这是社区活动空间。在同一侧向北是 The Rambler 和餐车庭院，向南是街边餐馆。',
  'JinJu Patisserie':
    '3494 号是这家甜点铺的老店址。Travel Portland 提到迁址计划，出发前请查看店方的最新消息。',
  'The Siren Theater': '看一眼剧场前的海报墙。小剧场夹在灯饰店与餐馆之间，喜剧演出信息可在官网查看。',
  'BAR BAR': '木棚沿路缘排开，靠墙一侧留给行人。旁边红色建筑里的演出与这间酒吧共享一处地址街段。',
  'Black Book Guitars': '沿着窗前走过几步，看看不同深度的琴身怎样相互遮挡。',
  'Rose City Comics': '漫画封面和成排书脊挤在同一扇窗里。向南一步，隔壁就是 GiftyKitty。',
  GiftyKitty: '这间猫咪主题礼品店夹在漫画店和冰淇淋店之间。三家店在街上共用同一排砖墙。',
  'MidCity SmashedBurger':
    '在庭院深处找红色车身上的棋盘格。店方用酒馆的 4237 号引路，旅游局给整个餐车区标了 4233 号。',
  'Tale of Us Pizza': '披萨快闪摊变成了庭院里的餐车。从这头回到主街，经过的长桌由几辆餐车共用。',
  'Tea Loft': '沿这排玻璃从南往北走，越过 Paxton Gate 之后，茶饮店和 Moberi 都在同一栋楼下。',
  'Matt’s BBQ': '从这里往北看，街角是 Prost!。餐车用的是 4233 号，隔壁酒馆是 4237 号。',
  'Workshop Vintage': '古着和手作在这里相遇。沿西侧往南走，经过 Mod Salon 就会看到 Either/Or。',
  'The Meadow': '这家店的巧克力、盐和花是沿途的小惊喜。沿退进的铺地走回街边，找南侧的漫画店。',
  'ReBuilding Center': '这组建材回收仓库占据长长一段街面。在这里停一下，看看对面小店的开间有多窄。',
}
export function shopNote(shop) {
  if (shop.evidence?.note) return shop.evidence.note
  const special =
    notes[shop.name] ||
    stops.find(
      (s) =>
        s.name === shop.name ||
        (s.id === 'pizza' && shop.name.startsWith('Mississippi Pizza')) ||
        (s.id === 'hub' && shop.name === 'Eem') ||
        (s.id === 'beech' && shop.name.startsWith('StormBreaker')),
    )?.note
  if (special) return special
  if (shop.kind === 'cart')
    return '沿着共用庭院寻找这辆餐车。窗口下有取餐台，后面是操作台和调味瓶。摊位与营业情况可能有变化。'
  const side = Math.sin(shop.a) > 0 ? '东' : '西'
  const guide = stops.reduce((best, s) =>
    Math.hypot(s.x - shop.x, s.z - shop.z) < Math.hypot(best.x - shop.x, best.z - shop.z) ? s : best,
  )
  return (
    '这间店在 ' +
    shop.avenue +
    ' 的' +
    side +
    '侧。回到街边，沿街往' +
    (guide.z < shop.z ? '北' : '南') +
    '看，附近的漫步站是 ' +
    guide.name +
    '。'
  )
}
