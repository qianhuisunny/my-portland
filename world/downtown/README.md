# Pioneer · PSU · South Waterfront

[广场](https://qianhuisunny.github.io/my-portland/web/downtown/#pioneer) · [PSU](https://qianhuisunny.github.io/my-portland/web/downtown/#psu) · [码头](https://qianhuisunny.github.io/my-portland/web/downtown/#marina) · [Tilikum](https://qianhuisunny.github.io/my-portland/web/downtown/#tilikum) · [缆车站](https://qianhuisunny.github.io/my-portland/web/downtown/#tram) · [绿道](https://qianhuisunny.github.io/my-portland/web/downtown/#greenway)

从首页步行模式的「探索街区」进入 Downtown。也可运行 `npm run dev -- --host 127.0.0.1 --port 5198 --strictPort`，打开[本地入口](http://127.0.0.1:5198/web/downtown/)。按 M 选 16 个起点或搜索 19 家店，面对门窗按 E 读手记。WASD、触屏摇杆或拖动视角可接管自动漫步，Shift 加速，V 右转，P 拍照，H 收起界面，B 在雨后暖光和白模间切换。到访与发现分开保存在当前浏览器的 `my-portland.downtown.stops` 和 `my-portland.downtown.shops`。

## 行程

从 Pioneer Courthouse Square 经过法院，到 Pioneer Place 的 Yamhill 玻璃展厅，沿第六大道和 Taylor 返回 Broadway。音乐厅后方是 South Park Blocks，沿绿地到 PSU 农夫市集，经 Smith 学生活动中心、Karl Miller Center 和 Urban Plaza 去 Keller Fountain。沿 Clay 向河边走，从 RiverPlace 码头接上 South Waterfront Park，穿过 Marquam 高架桥下方。

南段在 S Bond 沿街走到 Tilikum Crossing 的西引桥，经 Porter 向西转回 Moody，经过 Ross Island Bridge 下方到 OHSU 山下站。沿 Gibbs 转入 Bond，经 Elizabeth Caruthers Park，沿 Curry 到 South Waterfront Greenway。终点可沿原路折返。路线是为游戏设计的近似步行线，未核验现实交通、通行权、无障碍条件和临时施工。

## 地理资料

2026-12-13 下载和核对。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，OSM 衍生数据库与改动按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。[source.py](source.py) 依要素类型及编号合并以下四份 XML，重叠位置取较高版本。经度为 −122.690 至 −122.661。原始数据只留在忽略提交的 references 目录，后续重新请求可能变化。

| OSM API 下载范围 | 原始文件 SHA-256 |
| --- | --- |
| [45.492–45.500](https://api.openstreetmap.org/api/0.6/map?bbox=-122.690,45.492,-122.661,45.500) | `760257b53b7d6865aeeb3f3ab714c315a1601b9840ea1b979e2ad68390e86226` |
| [45.500–45.508](https://api.openstreetmap.org/api/0.6/map?bbox=-122.690,45.500,-122.661,45.508) | `99bbcb38f40c2c758a55788122c32c6b2327b744f2507adc46c09a6f914f72ea` |
| [45.508–45.515](https://api.openstreetmap.org/api/0.6/map?bbox=-122.690,45.508,-122.661,45.515) | `d82d6e048dd62901035dc8ca6a20f4238b68c8eebb6eb7063c36d27b68c52424` |
| [45.515–45.5225](https://api.openstreetmap.org/api/0.6/map?bbox=-122.690,45.515,-122.661,45.5225) | `380f963f7b219caf4854656fc49e66658a55a7b164caececf8ff272b44ca8066` |

- WGS84，1 单位 1 米。局部 x = (经度 + 122.677) × 78180 向东，z = (45.507 − 纬度) × 111140 向南。海拔减 60.612 米得 y，向上。加 (10163.4, 0, −2333.94) 回到项目原点 45.486°N、122.807°W，反向减去该向量。Blender 坐标为 (x, −z, y)。
- [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) 14 级 2608–2609 列、5859–5862 行。[来源许可](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 列有美国 USGS 公共领域资料。高斯平滑后按 96 米网格做三角插值。楼面水平，底座与道路随坡。河面跟随平滑网格，岸边有近似坡度。未做桥下、河岸挡墙、楼梯与门槛测高。
- 地形范围 x −960 到 960，z −1632 到 1632。游戏内限制 x −856 到 878，z −1536 到 1510，拒绝下水。Willamette 西岸取 relation 215160 的两段外环 254043870 和 254043856，向东闭合至场景边缘。高架道路和地下通道没有投影成地面穿行道路。高架桥为外观，不能从西岸走上桥或去对岸。
- 保留 1,716 栋外壳、46 段轨道、46 个站台、966 段过街标线、1,699 处坡口、1,881 个车位、92 片绿岛。9,824 棵树中 845 个来自地图点位。其他树木、1,039 辆车、广场铺地、站棚和标牌为示意。没有合格的成对路缘数据，道路宽度由车道数与道路等级等推算。未给高度的楼按层数或占地推算。建筑外环有简化，可能省略天井、退台和遮廊。没有测量路口、楼体或入口的实际位置误差。

## 地标和商铺核对

| 范围 | 证据与取舍 |
| --- | --- |
| Pioneer | [广场说明](https://www.thesquarepdx.org/faq/)核对广场、联邦法院、商场从西向东的次序。[公园局](https://www.portland.gov/parks/pioneer-courthouse-square)和 [GSA](https://www.gsa.gov/real-estate/explore-historic-buildings/find-a-historic-federal-building/pioneer-courthouse-portland-or)用于砖阶、柱廊、天气机、喷泉、法院拱窗及塔楼。[Fried Egg](https://www.friedegglove.com/reservations)、[Rollin’ Fresh](https://www.rollinfreshnw.com/contact) 和 [The Block](https://www.theblockpdx.com/about) 的餐车位置来自地图，朝向和陈列估算。 |
| Pioneer Place 与 Broadway | [Apple](https://www.apple.com/retail/pioneerplace/) 的 165 英尺玻璃面约 50.29 米，沿 Yamhill，展示桌与配件墙位置为演绎。Nordstrom 面对广场。音乐厅竖牌放在 way 141453095 临 Broadway 的窄面上，避开北邻 Heathman Hotel。 |
| PSU | [市集方](https://www.portlandfarmersmarket.org/our-markets/psu/)确认周六场地和黄色咨询棚，11 个摊位为展示布局，未推断具体商户或当天营业。[Smith](https://www.pdx.edu/buildings/campus-building/smith-memorial-student-union)、[商学院](https://www.pdx.edu/buildings/campus-building/karl-miller-center)、[图书馆](https://library.pdx.edu/about/)与[天桥文字](https://www.orartswatch.org/a-sense-of-place-through-a-design-competition-portland-state-university-plans-to-transform-its-campus-as-well-as-downtown/)用于校园体量、朝向与细节。楼内餐饮没有挂到外墙。 |
| 河岸 | [Keller Fountain](https://www.portland.gov/parks/keller-fountain-park) 做静态层叠水景。RiverPlace 码头 A–D、H 和防波堤参考 OSM 421577035/39/44/48/54、58122652，船与泊位占用估算。参考[滨水步行记录](https://www.oregonhikers.org/field_guide/Portland_Waterfront_Loop_Hike)、[OHSU](https://www.ohsu.edu/visit/walk) 和[公园局](https://www.portland.gov/parks/south-waterfront-greenway)，绕开工业场地。 |
| South Waterfront | [TriMet](https://trimet.org/tilikum/) 提供 Tilikum 总长、桥宽和塔高，[PBOT](https://www.portland.gov/transportation/news/2024/10/4/news-release-new-location-next-i-5-annual-portland-aerial-tram) 提供索道支塔高度。桥梁、索道轴线据 OSM，站体、缆车、梁架、桥面净空及纵坡近似。山下站为静态外观，不能乘坐。公园方[确认地点](https://www.portland.gov/parks/elizabeth-caruthers-park)。 |

[商户表](directory.js) 按建筑编号、参考点与街道侧选择外墙。同一面上按投影顺序分隔开间，按各店门前高程布置门窗。官网或机构链接核对名称、门牌或经营类别，不能证明持续在营。Yomi Sushi 只据地图，具体门面待核实。未核实的店面未认定空置。招牌为本地字体示意，窗后为有进深的陈列层，暂未开放室内或点单。未逐店实拍或逐一核实街景招牌、开口、颜色和退距，未发布商户图片或私人素材。

## 重建

已提交网页需要的生成数据。常规开发只需 Node 24、`npm ci` 和 `npm run check`。若重建 GIS，用上表四条链接下载为 `references/45.492.osm` 等，以每片纬度下限命名。

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install numpy==1.26.4 pillow==13.0.0 shapely==2.1.2 bpy==4.3.0
for x in 2608 2609; do
  for y in 5859 5860 5861 5862; do
    curl -fLsS "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/$x/$y.png" -o "references/$x-$y.png"
  done
done
.venv/bin/python world/downtown/build.py
.venv/bin/python world/downtown/bake.py
node world/downtown/route.mjs
npm run check
```

Cycles 用 8 采样烘焙楼体与树冠下的天空漫反射，独立无重叠地面 UV，按两米一像素归一化为 960 × 1632 的线性遮蔽图。网页在地面间接光上应用一次，保留实时太阳、阴影、反射和共享橱窗暖光。重建时保留本地 `references/downtown.blend` 和 `references/downtown.png`。这是街区预览烘焙，未做逐店 GLB 定稿或同机位三版画质验收。

## 网页验证

2026-12-13 在 Mac14,2 上用 Chrome 159 无头模式检查，桌面视口 1080 × 680，DPR 1。使用 Node 24 运行 `npm run check`，本分支 44 项测试通过。

- 本地生产版从首页「步行 → 探索街区 → Downtown Portland」进入。计时从新页面导航到步行界面可见，单次约 4.99 秒。浏览器统计四个子资源传输 2,157,676 字节，不含 HTML。Vite 提示脚本较大，街区 JS 约 4.55 MB，gzip 约 1.58 MB。广场自动漫步取连续 90 帧，约 30 fps。确认手动接管、地图跳到市集、Mississippi 原入口能打开。
- 开发版复核雨后暖光、白模、法院和校园连桥视线、桥岸、水面、市集、地图、店铺手记和本地进度。开发版首次显示耗时约 29–36 秒，受并行构建和本机负载影响。切换到 390 × 844 后检查地图与搜索，切换瞬间出现 5 fps 的读数。未在真机验证触控、多指操作、持续帧率或移动网络加载。
- 自动化测试按实际碰撞体、变步长走完 760 点路线，双向各约 4,548.7 米，16 个起点可接入。19 家店各有可站立并触发手记的观察点。浏览器抽查了部分位置，未逐帧走完全程。室内和点餐未开放。
