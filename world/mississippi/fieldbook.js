// Review provenance and discovery migration. Former tenants remain searchable,
// but finding the previous business does not mark a successor as discovered.
import { frames } from './cameras.js'
const fieldwork = {
  'MidCity SmashedBurger': {
    key: 'prost',
    label: '餐车官网',
    status: '店方照片可见红车与棋盘格，徽章为近似手绘',
  },
  'Greek Cuisine': {
    key: 'prost',
    label: '旅游局名录',
    status: '名录列有希腊卷饼摊，车身配色与字标未确认',
    note: '沿餐车排往里走，能找到卖希腊烤肉卷和拼盘的窗口。摊名沿用旅游局的写法，位置用来指路，可能会变。',
  },
  'Teppanyaki Hut': {
    key: 'prost',
    label: '旅游局名录',
    status: '参照餐车照片绘制红色车体，未核对最新涂装',
    note: '看红车身、掀开的不锈钢窗板和小小的 OPEN 招牌。窗口主打把寿司卷成大卷的 sushi burrito。',
  },
  'Native Bowl': {
    key: 'prost',
    label: '旅游局名录',
    status: '参考公开旧照绘制红色招牌，摊位与营业状态待确认',
    note: '红色横招下是一扇开向庭院的小窗，车身用了旧照片里的青绿色。这家餐车以植物食材搭配米饭做碗餐。',
  },
  'Tale of Us Pizza': {
    key: 'prost',
    label: '开业报道',
    status: '2026 年报道为 8 × 16 英尺拖车，字标与设备为估绘',
  },
  'White Elephant': {
    key: 'prost',
    label: '旅游局名录',
    status: '名录可查，配色与象形标记为示意',
    note: '在长桌外沿找一辆有白象图案的餐车。这一侧窗口朝向共同的座位区，站在过道里可以一路看到几个取餐台。',
  },
  'Matt’s BBQ': { key: 'prost', label: '餐车官网', status: '官网列出 4233 号，车体和招牌参考公开照片估绘' },
  Bloodbuzz: { key: 'prost', label: '饮品吧官网', status: '店方与旅游局资料可查，吧台长度和酒头数为估绘' },
  'Mole Mole': {
    key: 'prost',
    label: '旅游局名录',
    status: '参考 Portland Monthly 的 Mississippi 分店照片，壁画为原创示意',
    note: '黑色车身上有仙人掌、彩色鸟和一排纸旗。看看黄色招牌下的三种酱，分别是 rosa、verde 和 poblano。',
  },
  '4035 · 蓝山墙': {
    key: 'kitchen',
    label: '地图旧记录',
    note: '旧地图把这里标为 Mississippi Kitchen Supply。街上能认出的标记是白色窗框、左边的门廊和院栏。尚无可信的在营店面信息，请留在人行道上观赏。',
    status: '2025 年 4 月影像未见店招，现用途未确认',
    former: 'Mississippi Kitchen Supply',
    samePlace: false,
  },
  'Pure Salon Spa': {
    key: 'pure',
    label: '沙龙官网',
    note: '从 Shaver 转角看这幢红砖楼。Pure 四个字母各占一扇拱窗，下方是沿街成排的护理用品。绕到转角，还能看到另一道更高的拱。',
    status: '官网确认 4000 号，产品款式为示意',
    former: 'Pure',
    samePlace: true,
  },
  'Nu Rite Way Food Center': {
    key: 'rite',
    label: '街区商户目录',
    note: '金色的低檐下有一块白底长灯箱。认准深色门框中间向里退的入口，旁边是小海报、金属窗格和便利店货架。往南可到 Gravy。',
    status: '街景与目录门牌一致，未找到独立官网',
  },
  'Fare Well Tattoo': {
    key: 'fare',
    label: '驻店艺术家',
    note: '沿着砖墙找 3966。它夹在 Soda Pop 的拱门和 3964 号的橱窗之间，门楣很窄。工作室名称按驻店纹身师的写法分成两个词。',
    status: '艺术家确认地址，街景中局部遮挡，字标为估绘',
    former: 'Farewell Tattoo',
    samePlace: true,
  },
  'Crow Bar': {
    key: 'crow',
    update:
      'https://www.wweek.com/food/2026/07/25/why-miss-delta-stands-out-in-a-wave-of-bar-and-restaurant-closures/',
    label: '酒吧账号',
    note: '在 Rudy’s 黄色门洞南边找深蓝窗格和黑色乌鸦。隔壁 3950 号曾是 Miss Delta，2026 年夏季已歇业。这里保留了 2025 年街景里的红桌和露台旧牌。',
    status: '门牌据酒吧账号，保留 2025 年的路边棚架',
  },
  'Boise Nail & Spa': {
    key: 'nails',
    label: '店铺目录',
    note: '看 SIPPI 木板楼底层的小开间。暗色门框里有红字和粉色美甲图，头顶是二楼挑出的阳台。街角的树很容易挡住门牌。',
    status: '门牌与目录交叉核对，窗贴为重绘',
    former: 'Boise Nails',
    samePlace: true,
  },
  'Optik PDX': {
    key: 'optik',
    update: 'https://www.urbanworksrealestate.com/wp-content/uploads/2026/07/Tupelo-Alley.pdf',
    label: '商户登记资料',
    note: '这是 2025 年街景里的眼镜店。铝框双门上方是薄薄的黑色雨檐，窗底的人物画后面摆着镜架。2026 年 7 月的招租资料列出了这个铺面，现租户待核。',
    status: '保留历史门面，已见招租资料，人物窗贴为原创插画',
  },
  'Kimchee & Rice': {
    key: 'blue',
    label: '餐厅官网',
    note: '2025 年春天的街景里，这扇门上方还写着 Samurai Blue。现在餐厅和街区商会都把 3807 号列为 Kimchee & Rice。隔壁的绿色山墙属于 Pistils。',
    status: '现名和圆标据店方，外墙字标位置为估绘',
    former: 'Samurai Blue',
    samePlace: false,
  },
  'Hard Case Tattoo': {
    key: 'hard',
    label: '工作室目录',
    note: '抬头能把六格红字拼成 TATTOO。再往下看，粉色的门把两块薄荷绿的窗分开，右边是黑色弧形店名，左边是传统纹身风格的图案。',
    status: '旧街景可辨招牌，图样为原创重绘',
    former: 'Hard Case Tattoos',
    samePlace: true,
  },
  barre3: {
    key: 'barre',
    label: '门店官网',
    note: '赤褐色外墙一直延伸到相邻的店铺。站到树侧面能看到白色横窗格、橙色圆标和退进去的入口，玻璃后是训练把杆。',
    status: '官网确认 Williams 分店，室内布置为估绘',
  },
  'Proud Mary Roastery': {
    key: 'coffee',
    label: '烘焙商官网',
    note: '这间浅蓝色厂房是 Proud Mary 的烘焙工坊，入口靠北侧车道。想坐下来喝咖啡，要找的是 2012 NE Alberta Street 的咖啡馆。',
    status: '官网和招租平面图确认用途，设备位置为估绘',
    former: 'Coffee Or Die',
    samePlace: false,
  },
  'Hypnos Coffee': {
    key: 'hypnos',
    label: '设计方实景',
    note: '冷灰色立面下，一道亮黄的檐线引到咖啡窗。玻璃后是白蜡木吧台、奶油色墙面和乳白球灯。这里是 North Williams 的原店。',
    status: '参考 FIELDWORK 原店照片，陈设位置近似',
  },
  'Maui’s': {
    key: 'maui',
    label: '酒吧资料',
    note: '从北边的停车场经过时，先看到低矮灰墙左上角的浅色字母。临街是四扇方窗，往南沿树下的蓝色车架走，会经过修车铺。',
    status: '街景可辨窗格与店名，侧门位置为估绘',
  },
  'Williams St. Market': {
    key: 'market',
    label: '门牌目录',
    note: '同一组 3508 门牌里，这家最靠南边街角。招牌贴在白色横带的右端，左边挨着自行车铺。看围住玻璃门的一整排饮料窗贴。',
    status: '门牌与目录一致，饮料图案为示意',
  },
  'Prost!': { key: 'brew', label: '酒馆官网', status: '招牌与花园参考 2025 年街景，遮棚和桌椅位置近似' },
}
export const slugFor = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export function fieldNote(name) {
  const item = fieldwork[name]
  if (!item) return
  const camera = frames.find((v) => v.id === item.key)
  return { ...item, camera, oldSlug: item.former ? slugFor(item.former) : null }
}
