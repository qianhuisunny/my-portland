# Mississippi / Williams

[打开街区](https://qianhuisunny.github.io/my-portland/web/mississippi/) · [从 Fremont 走完全程](https://qianhuisunny.github.io/my-portland/web/mississippi/#fremont) · [餐车庭院](https://qianhuisunny.github.io/my-portland/web/mississippi/#prost) · [Williams 的 HUB](https://qianhuisunny.github.io/my-portland/web/mississippi/#hub)

在仓库根目录用 Node 24 执行 `npm ci` 和 `npm run dev -- --host 127.0.0.1 --port 5192 --strictPort`。打开 [本地预览](http://127.0.0.1:5192/web/mississippi/)。构建时先保留原首页及其独立的 assets，再为 web 下有 index.html 的街区分别生成相对路径的 Pages 入口。

- 默认从演出场地对街出发。WASD 移动，拖动转头，Shift 快走，V 转 90 度，B 切换雨后暖光与白模。手机左手摇杆，右手拖动画面。
- M 或小地图打开 19 个漫步站和可搜索的店铺列表。走近朝向橱窗，按 E 或点左上角读手记。发现与到访只存在本机的 `my-portland.mississippi.*`。P 拍照，H 隐藏界面。
- 完整橙线约 2.27 公里，沿 Mississippi 向北，经 Prost 庭院、Skidmore 向东，再沿 Williams 向南。终点可折返。手动走路或拖动视角能接管漫步。可自由走进横街、庭院和棚下。门后是有纵深的橱窗展示层，未制作可进入的完整室内及点餐。
- 站点链接格式为 `#studios`、`#either` 等，单店用 `#shop-sunlan-lighting`、`#shop-220-salon` 等。游戏地面与漫步线仅供探索，未核验现实通行权、过街安全和无障碍条件。

## 地图、许可和尺度

资料核对日为 2026-12-13。原始地图取自本次工作树里保留的 [OSM API 区域下载](https://api.openstreetmap.org/api/0.6/map?bbox=-122.679,45.545,-122.663,45.559)，已核对经纬度边界，原始 XML SHA-256 为 `96c19d64a8a22eee761bd1e9a836702d3e42e2b028c176046c0b725113b41cf9`。实时 API 可能变化。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。本目录中的 OSM 衍生数据库及其改动按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。原始地理数据与可重建的几何、路线及商户表分开存放。用户界面有署名链接。

地形来自 [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 的 z14 瓦片，x 为 2608、2609，y 为 5857、5858。[数据源及许可说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 列出美国本土高程来源 USGS，属公共领域。平滑后按 96 米网格取样，逐三角形插值。相对 Beaverton 共用高程基准 60.612 米。路缘和斜坡在上面另加局部高度，地形不用于推断单个门槛的实测高度。

- 经纬度采用 WGS84，1 单位为 1 米，X 向东、Y 向上、Z 向南。沿用项目的局部线性近似。区域 X = (经度 + 122.675) × 78180，Z = (45.551 − 纬度) × 111140。换到共享原点 45.486°N、122.807°W，加上 (10319.76, 0, −7224.10)，反向减去同一向量。Blender 使用 (X, −Z, Y)。
- 数据范围 X −192 至 864 米、Z −576 至 480 米，步行边界内缩至 X −140 至 785、Z −487 至 407。保留 2,016 个建筑外壳和街道走向。Skidmore、Mason、Shaver、Failing、Beech、Fremont 与两条主街的交点 X 差依次约 685、687、689、691、692 和 696 米，均由地图节点换算。Fremont 的两端 Z 相差约 49 米，未拉直。
- 路面按 OSM 道路等级、车道数、车道方向、自行车道和局部路缘资料生成。两条主街缺少成对路缘测量，Williams 用部分路段标注的 34 / 39 英尺作估算依据，Mississippi 双向段约 10.6 米。停车格、站牌朝向、停牌的路侧偏移、缺少标注的楼层、门面分隔、露台和棚顶均含估算。未实测路口、建筑轮廓和门的位置误差。
- 共 72 处过街线、154 个坡口、186 个车位、6 片绿岛。2,908 棵树中 37 个来自 OSM 树木点位，其余为按固定种子补植。354 辆停放车辆及行人用于表达尺度。没有把估算树位、停放车辆或人行道当作现场测量。

## 商户与可核查资料

[商户表](directory.js) 含 118 个建筑门面和 9 个餐车。正数建筑编号为 OSM way，负数为 relation。每行保留沿街目标位置、门牌、名称、陈列类别和资料链接。113 条有商家、商会、城市目录、招商图或报道等公开链接，链接的证据范围不同，不能据此判断仍在营业。剩余 14 条主要按地图记录展示，在手记中标明待核实。未对未命名开间推断空置。招牌采用本地字体与几何图形重绘，未取得逐店官方矢量标志。字形、尺寸、店内陈列及缺乏影像的店招均有近似，未发布街景图、商户图片或私人参考素材。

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
node world/mississippi/route.mjs
.venv/bin/python world/mississippi/bake.py
npm run check
```

- `bake.py` 用 Cycles 8 采样在 1056 × 1056 的独立地面 UV 上烘焙建筑、棚顶与树冠下的天空漫反射，归一化为线性遮蔽贴图。保留本地 `references/mississippi.blend` 和 `references/mississippi.png`。该粗模只用于检视光照与体量，未做逐店同机位 Cycles 成片或单店 GLB。网页复用项目的 sRGB 橱窗暖光贴图，实时计算阳光、湿地反射和玻璃视角变化。街区设施按 80 米分块，近景细节有滞回距离，远离后释放实例。
- 2026-12-13 在 Mac14,2（arm64，16 GB）Chrome 测试开发预览。1470 × 801、DPR 1.8 的一次首帧约 2.32 秒，演出场地观察到 41 至 59 fps。990 × 558、DPR 1.8 的另一次首帧约 2.07 秒，负载高时见 5 至 12 fps，之后在 Failing 和 Prost 恢复到 50 至 60 fps。计时从导航到首次提交绘制，含开发服务器与缓存影响，不能代表线上冷启动。生产构建的区域 JS 约 2.13 MB，gzip 约 671 KB，CSS 约 7 KB，两张 PNG 合计约 468 KB。Vite 提示单包大于 500 KB，复用的部分模块仍会带入默认街区数据。
- 实际查看了双向街景、横街、店面、院内和白模，测试手动接管、橱窗横移、切换画面、手记与刷新保留进度。390 × 844 的 Chrome 竖屏模拟检查摇杆、地图及列表，未测手机真机和多指操作。自动测试对六条横街的道路中心线按不大于 0.125 米间距采样，另验证双向漫步、19 个接入点、127 个观察位置、桌椅与门面碰撞、分块释放和构建路径。尚未逐条验收每一侧人行道。
