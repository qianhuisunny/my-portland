# Mississippi / Williams

[打开街区](https://qianhuisunny.github.io/my-portland/web/mississippi/) · [从 Fremont 走完全程](https://qianhuisunny.github.io/my-portland/web/mississippi/#fremont) · [餐车庭院](https://qianhuisunny.github.io/my-portland/web/mississippi/#prost) · [Williams 的 HUB](https://qianhuisunny.github.io/my-portland/web/mississippi/#hub)

在仓库根目录用 Node 24 执行 `npm ci` 和 `npm run dev -- --host 127.0.0.1 --port 5192 --strictPort`。打开 [本地预览](http://127.0.0.1:5192/web/mississippi/)。构建时先保留原首页及其独立的 assets，再为 web 下有 index.html 的街区分别生成相对路径的 Pages 入口。

- 默认从演出场地对街出发。WASD 移动，拖动转头，Shift 快走，V 转 90 度，B 切换雨后暖光与白模。手机左手摇杆，右手拖动画面。
- M、小地图或「找店」打开按直线距离排序的地点。点地图按所选位置重新排序，点名字到门前。可按街道、餐车、未发现、已读或想去筛选。星号只代表个人偏好，手记里的下一站优先推荐还没读过的星标地点。19 个漫步站另行计数。走近朝向橱窗，按 E 或点左上角读手记。发现与到访只存在本机的 `my-portland.mississippi.*`。P 拍照，H 隐藏界面。
- 完整橙线约 2.28 公里，沿 Mississippi 向北，经 Prost 庭院、Skidmore 向东，再沿 Williams 向南。终点可折返。手动走路或拖动视角能接管漫步。可自由走进横街、庭院和棚下。门后是有纵深的橱窗展示层，未制作可进入的完整室内及点餐。
- 站点链接格式为 `#studios`、`#either` 等，单店用 `#shop-sunlan-lighting`、`#shop-220-salon` 等。游戏地面与漫步线仅供探索，未核验现实通行权、过街安全和无障碍条件。

## 地图、许可和尺度

资料核对日为 2026-12-13。原始地图取自本次工作树里保留的 [OSM API 区域下载](https://api.openstreetmap.org/api/0.6/map?bbox=-122.679,45.545,-122.663,45.559)，已核对经纬度边界，原始 XML SHA-256 为 `96c19d64a8a22eee761bd1e9a836702d3e42e2b028c176046c0b725113b41cf9`。实时 API 可能变化。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。本目录中的 OSM 衍生数据库及其改动按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。原始地理数据与可重建的几何、路线及商户表分开存放。用户界面有署名链接。

地形来自 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 的 z14 瓦片，x 为 2608、2609，y 为 5857、5858。[数据源及许可说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 列出美国本土高程来源 USGS，属公共领域。平滑后按 96 米网格取样，逐三角形插值。相对 Beaverton 共用高程基准 60.612 米。路缘和斜坡在上面另加局部高度，地形不用于推断单个门槛的实测高度。

- 经纬度采用 WGS84，1 单位为 1 米，X 向东、Y 向上、Z 向南。沿用项目的局部线性近似。区域 X = (经度 + 122.675) × 78180，Z = (45.551 − 纬度) × 111140。换到共享原点 45.486°N、122.807°W，加上 (10319.76, 0, −7224.10)，反向减去同一向量。Blender 使用 (X, −Z, Y)。
- 数据范围 X −192 至 864 米、Z −576 至 480 米，步行边界内缩至 X −140 至 785、Z −487 至 407。保留 2,016 个建筑外壳和街道走向。Skidmore、Mason、Shaver、Failing、Beech、Fremont 与两条主街的交点 X 差依次约 685、687、689、691、692 和 696 米，均由地图节点换算。Fremont 的两端 Z 相差约 49 米，未拉直。
- 路面按 OSM 道路等级、车道数、车道方向、自行车道和局部路缘资料生成。两条主街缺少成对路缘测量，Williams 用部分路段标注的 34 / 39 英尺作估算依据，Mississippi 双向段约 10.6 米。停车格、站牌朝向、停牌的路侧偏移、缺少标注的楼层、门面分隔、露台和棚顶均含估算。未实测路口、建筑轮廓和门的位置误差。
- 共 72 处过街线、154 个坡口、186 个车位和 6 片绿岛。3,198 棵树包括 2,294 个市树木调查点、20 个保留的 OSM 树位和 884 个按固定种子补植的庭院及公园树位。街道树木的树种、胸径和位置取自调查，冠幅、树高和外形按树种与胸径估算，11 条无胸径数据用默认值。排除 67 条枯死树记录、1 处冲突点，并去除与树干冲突的 5 盏装饰路灯和 5 辆车。余下 349 辆停车和行人用于表达尺度。
- 补充数据来自 PortlandMaps 的[街道树木](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Environment/MapServer/1415)与[建筑](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Property/MapServer/48)，按[市开放数据条款第 3 页](https://www.portlandmaps.com/bps/arpa/tos.pdf#page=3)适用 PDDL 1.0，另有说明的按来源条款。原始缓存未发布。查询使用 WGS84，2024 年树木记录的[直径单位为英寸](https://www.portland.gov/trees/get-involved/documents/street-tree-inventory-dashboard-guide/download)。按[建筑元数据](https://www.portlandmaps.com/metadata/index.cfm?&action=DisplayLayer&LayerID=52413)将 AVG_HEIGHT 从美制测量英尺转为米。24 幢缺失高度的住宅匹配到交集面积不小于两轮廓较大面积 80% 的城市记录。商业楼在 [frontages.json](frontages.json) 中按层数与可见比例估计，保留原始平面。
- 2026-12-13 快照的 SHA-256 为树木 2,362 条 `eae02fd3769ea1ec057afba21a4d576f38c963d6ff4928b96d385dc99a8f0ccb`、建筑 1,894 条 `33e45074cfb7a55888d95042b20138a0f89abbc245df58be37ed87208801f935`。公开 API 会更新。

## 商户与可核查资料

[商户表](directory.js) 含 118 处沿街记录与 9 辆餐车，全部留有来源链接。最后一轮 14 个地址、酒馆和餐车按[逐店手记](fieldbook.js)中的证据范围展示。商户目录和历史照片不保证现在营业。店招、字形、插画、尺寸与陈列均为近似重绘，未导入商户照片或官方矢量图。网页仅在访客主动点开链接时打开外部实景。

| 门牌 | 核查范围与模型处理 |
| --- | --- |
| Mississippi 4035 | [地图记录](https://www.openstreetmap.org/way/40539628)的 Kitchen Supply 在 2025 年影像里无招牌，仅保留蓝山墙、门廊和庭院外观。 |
| 4000 | [Pure 官网](https://www.puresalonspa.com/contact)和[转角平面图](https://s3.us-east-2.amazonaws.com/media.myelisting.com/listings/9/260389/4000-mississippi-nag-jSl.pdf#page=2)支持斜门和双面拱窗，产品货架为估绘。 |
| 3965 | [Nu Rite Way 目录](https://www.loc8nearme.com/oregon/portland/nu-rite-way-food-center/2400859/)与街景核对麦穗灯箱、格栅和凹入口。 |
| 3966 | [驻店纹身师](https://www.bobbiperutattoo.com/faqs-1)确认 Fare Well 的拼写和位置。窗面图样为原创示意。 |
| 3954 | [Crow Bar 店方账号](https://www.instagram.com/crowbarpdx/)与 4000 号图册可辨侧招。隔壁 3950 号的 [Miss Delta 已于 2026 年夏季结业](https://www.wweek.com/food/2026/07/25/why-miss-delta-stands-out-in-a-wave-of-bar-and-restaurant-closures/)，保留历史露台，独立处理互动边界。 |
| 3885 | [Boise Nail 目录](https://www.bestprosintown.com/or/portland/boise-nail-and-spa-/)和 [Sippi](https://www.apartmentfinder.com/Oregon/Portland-Apartments/Sippi-Apartments)用于核对楼层、两边的阳台和红色窗字。 |
| 3838 | [Optik 旧资料](https://www.bbb.org/us/or/portland/profile/optician/optik-pdx-1296-1000057859)和 [2026 年 7 月招租册](https://www.urbanworksrealestate.com/wp-content/uploads/2026/07/Tupelo-Alley.pdf)支持当时的镜架橱窗与住宅门厅位置。现租户待核。 |
| 3807 | 旧影像为 Samurai Blue，按 [Kimchee & Rice](https://kimcheerice.com/) 与[商会](https://www.mississippiave.org/businesses/kimchee-rice)改名和重绘圆标。 |
| 3636 | [Hard Case 目录](https://www.tattooshops.net/tattoo-shop/hard-case-tattoo-portland-or/)与街景核对粉门、上窗红字和弧形字标。 |
| Williams 4015 | [barre3 分店](https://barre3.com/studio-locations/portland-williams/)确认地址。橙标、退进门厅、浅框横窗据实景。 |
| 3961 | [Proud Mary](https://proudmarycoffee.com/pages/contact-us)和[平面图第 4 页](https://images1.showcase.com/d2/PVN6mVqhg1a5BfSK4FC-VhoQsx8I90apYhp5u3pRjsA/document.pdf#page=4)确认是烘焙工坊，设备摆位估算。 |
| 3761 | [FIELDWORK 原店设计](https://www.fieldworkdesign.net/hypnoscoffee)和 [Sprudge](https://sprudge.com/at-hypnos-coffee-in-portland-a-spiced-pear-latte-with-care-and-flavor-228823.html)支持 Hypnos 的白蜡木、帆布、球灯和大理石。 |
| 3508 北侧 | [Maui’s 目录](https://www.restaurantji.com/or/portland/mauis-/)和街景可辨浅字与四窗，侧门位置估算。 |
| 3508 南侧 | [Williams St. Market 目录](https://www.yellowpages.com/portland-or/mip/williams-street-market-8183822)与街景可辨右端招牌和饮料窗贴，中间为[自行车铺](https://www.abrahamfixesbikes.com/)。 |

[核对机位](cameras.js)保留 14 个地址与 Prost 入口、酒馆两处的来源链接、经纬度、朝向、俯仰和视场角。开发环境打开 [对照工具](http://127.0.0.1:5192/web/mississippi/review.html#hypnos)切换网页机位，另开来源查看原景。`?walk=1` 使用步行视点。参考视高暂取 2.5 米，步行视高 1.65 米。Mississippi 使用 2025 年 4 月照片，Williams 多为 2024 年 9 月，Hypnos 为 2025 年 5 月。同一网页版前后可复用视点，实际拍摄高度、投影和遮挡未校准。遵守 [Google 影像使用说明](https://about.google/brand-resource-center/products-and-services/geo-guidelines/)，只保存本项目 WebGL 画面，原街景由地图查看器显示。

- [历史街区商会目录](https://www.mississippiave.org/businesses) 与各店链接用于门牌交叉核对。[220 Salon](https://www.220salon.com/) 与[商会](https://www.mississippiave.org/businesses/220-salon)一致指向 855 N Failing，保留横街朝南门面，替换 OSM 的 Williams 旧记录。门面取该门牌在地图上的位置。[Ora et Labora](https://www.oraetlabora.wine/) 使用店方 3928 号。[Tea Loft](https://order.toasttab.com/online/tealoft) 使用 4214 号，替换较早的酒厂记录。
- [Prost!](https://www.prostportland.com/) 酒馆与 [Travel Portland 餐车区](https://www.travelportland.com/food-carts/prost-marketplace/) 分用 4237 和 4233 号。旅游局列 8 辆，另按 [Tale of Us 的 2026 开业报道](https://newschoolbeer.com/home/2026/4/tale-of-us-pizza-opening-food-truck-at-prost-marketplace) 与地图点位保留第 9 辆。[Burger Stevens 结业报道](https://pdx.eater.com/2024/10/9/24266198/burger-stevens-cart-closed-portland-oregon) 与 [MidCity 店方页](https://midcitysmashedburger.com/mcsb-prost-marketplace) 支持更新汉堡车。希腊餐车按旅游局名称标注。有些店方用酒馆门牌。摊位顺序、位置与车辆尺寸近似，未独立证实九车同时在场。
- [HUB 招租平面图第 4 页](https://d1o0i0v5q5lp8h.cloudfront.net/comrea/live/assets/documents/properties/flyer/hub-building_suite-132.pdf#page=4) 与门牌用于比对 3808 N Williams 一排租户。图中 Suite 132 当时招租，未认定今天仍空置。[Black Wagon](https://blackwagon.com/) 提示原店暂停营业，[旅游局提到 JinJu 迁址](https://www.travelportland.com/culture/asian-bakeries-in-portland/)，保留原门面作为旅行记录，在手记里说明。
- 街景仅用于外观观察，各点拍摄时间不同。下表经纬度只用于打开参考视点，不作测量值。参考来源与网页模型未逐像素配准。

| 参考视点 | 用于检查的外观 |
| --- | --- |
| [Studios / BAR BAR](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.551432,-122.675537&heading=275&pitch=3&fov=100) | 红白两栋、阳台、字母间距、两段沿街木棚间的通道 |
| [Sunlan / Siren](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.551036,-122.675537&heading=270) | 黄墙、深色剧场、吊灯与玻璃橱窗 |
| [Pistils](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.550442,-122.675550&heading=270) | 绿色阶梯山墙，红底浅字 |
| [Rose City Comics / Meadow](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.549875,-122.675550&heading=275) | 砖墙、深色框架、后退的浅绿色门面 |
| [Mississippi Pizza](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.548598,-122.675563&heading=90) | 太阳装饰、瓦檐、楼上土黄色墙 |
| [Prost](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.554374,-122.675518&heading=277) 与 [Paxton Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.553915,-122.675524&heading=90) | 街边木棚与入口，对街公寓楼下玻璃，部分被树木挡住 |
| [Either/Or](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.552233,-122.666724&heading=277) | 蓝色外墙、发廊与古着店次序 |
| [Eem](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.550658,-122.666711&heading=87) 与 [SpielWerk](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.550262,-122.666699&heading=92) | 紫伞与沿街桌、橙色玩具店、黄挑牌与相邻绿门面 |
| [Kulfi](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.549039,-122.666699&heading=90) | 公寓底商位置，部分标识有遮挡 |

## 重建和验收

通常只需 `npm run check`，CI 使用仓库中的生成数据。为避免覆盖另一地区的原始数据，仅在本街区独立工作树中准备上述范围的 map.osm 与四张高程瓦片。若已存在同名文件，先核对内容。以下命令以空白原始资料目录为例。

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install numpy==1.26.4 pillow==13.0.0 shapely==2.1.2 bpy==4.3.0
mkdir -p references
curl -fLsS 'https://api.openstreetmap.org/api/0.6/map?bbox=-122.679,45.545,-122.663,45.559' -o map.osm
for x in 2608 2609; do
  for y in 5857 5858; do
    curl -fLsS "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/$x/$y.png" -o "references/$x-$y.png"
  done
done
.venv/bin/python world/mississippi/build.py
.venv/bin/python world/mississippi/fetch_city.py
.venv/bin/python world/mississippi/inventory.py
node world/mississippi/route.mjs
.venv/bin/python world/mississippi/shops/hypnos-coffee/build.py
.venv/bin/python world/mississippi/shops/hypnos-coffee/build.py --production
.venv/bin/python world/mississippi/bake.py
npm run check
```

- `bake.py` 用 Cycles 12 采样在 1056 × 1056 的独立地面 UV 上烘焙建筑、棚顶与树冠下的天空漫反射，归一化为线性遮蔽贴图。保留本地检查文件。街区设施按 80 米分块，玻璃反射、湿路面与近景接触阴影实时计算，低功耗模式省去接触阴影。
- [Hypnos 源场景](shops/hypnos-coffee/source.blend)只含可见陈列层、灯和相机，不含完整店铺。预览 8 采样，生产 32 采样。静态木作在无重叠的 59 块独立 UV 上烘焙直接及间接漫反射，线性半强度存入 1024² PNG。网页设 NoColorSpace、UV1 和两倍强度，木作不重复受光，金属等保留实时材质。进入 55 米按需加载 GLB 和光照图，退出 87 米释放。招牌、玻璃和墙体保留在街区。原始场景和参考图不随站点打包。
- 初版在 Mac14,2（arm64，16 GB）Chrome 的 1470 × 801 开发预览曾测得首帧约 2.32 秒、41 至 59 fps，负载高时也见过 5 至 12 fps。这些数值只适用于初版。精修版保存 16 个 1280 × 720 参考机位和 16 个步行机位。内置浏览器开发预览 992 × 558、DPR 1.55，Hypnos 入口首次绘制约 4.82 秒，加载后见 37 fps，Bloodbuzz 窗前见 34 至 38 fps。系统负载与缓存会影响结果。生产构建的区域入口 JS 约 2.39 MB（gzip 约 768 KB），CSS 约 9 KB，按需加载的 Hypnos GLB 约 1.9 MB、线性贴图约 807 KB。Vite 仍有大包警告，精修版冷启动时间和手机真机帧率未测定。
- 实际查看了双向街景、横街、店面、院内和白模，测试手动接管、橱窗横移、切换画面、手记与刷新保留进度。390 × 844 的 Chrome 竖屏模拟检查摇杆、地图及列表，未测手机真机和多指操作。自动测试对六条横街的道路中心线按不大于 0.125 米间距采样，另验证双向漫步、19 个接入点、127 个观察位置、桌椅与门面碰撞、分块释放和构建路径。尚未逐条验收每一侧人行道。
