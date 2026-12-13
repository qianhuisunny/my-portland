# NW 23rd Avenue · Nob Hill

[打开街区](https://qianhuisunny.github.io/my-portland/web/nw23/) · [从 Burnside 往北走](https://qianhuisunny.github.io/my-portland/web/nw23/#burnside) · [从 Lovejoy 往南走](https://qianhuisunny.github.io/my-portland/web/nw23/#lovejoy)

默认站在 Kearney 路口，面向 Salt & Straw。点左上角街名或小地图，可以选十个起点。橙线串起 W Burnside、Westover、Everett、Flanders、Glisan、Hoyt、Irving、Johnson、Kearney、Lovejoy，从 Burnside 到 Lovejoy 沿道路中心线约 704 米，含两次横穿主街的步行轨迹约 717 米。点「街段」查看两路口的中心线长度，点「路口」看放大图。图中北向上，带 20 米或 10 米比例尺，点两处可量平面直线距离。点「沿线漫步」开始，手动移动会接管。支路可以自由探索，离路线过远可重新选起点。

- 拖动转头，WASD 或触控摇杆移动，Shift 快走，V 转身，H 隐藏操作区，B 在雨后暖光和白模间切换。
- 对准店面按 E 或点店名，打开手记。72 个点位的发现记录存在本浏览器的 `my-portland.nw23.discoveries.v1`。禁用存储时只保留本次浏览记录。
- 可直接看 [上下两层的户外店](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-816)、[门廊](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-828)、[楼上茶店](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-734) 和 [Kearney 支路](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-2305)。台阶可走至门前，玻璃后为近景展示空间。未制作可进入的完整室内或点餐。

## 数据和尺度

2026-12-13 整理。建筑、私人通道、停车场、电车轨道、公交站与少量树木取自 [OpenStreetMap 范围查询](https://api.openstreetmap.org/api/0.6/map?bbox=-122.701,45.5202,-122.6945,45.5324)。© OpenStreetMap contributors，街区衍生地理数据库随 [district.json](district.json) 按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供。原始 XML 不发布。本次使用已有下载，核对了文件头、范围及内容，SHA-256 为 `eeddd1f8ea76b993732e452c931a3a963409932fcc8dbe097eb75df4393cc92f`。

路网采用 [City of Portland 开放数据服务](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer) 的街道中心线、路缘、街角、人行道和交通设施，行道树以 [市公园局在册点位](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Environment/MapServer/1415) 为主。市府[开放数据条款第六条](https://www.portlandmaps.com/bps/arpa/tos.pdf#page=3)规定，数据和元数据另有说明时从其规定，其他使用 [PDDL 1.0](https://opendatacommons.org/licenses/pddl/1-0/)。[路缘元数据](https://www.portlandmaps.com/metadata/index.cfm?action=DisplayLayer&LayerID=52483)标为可公开使用，且说明定位精度有限。市府不保证位置或内容准确性。本项目仅供街区探索。详见[路网校正记录](streets.md)。

高程采用 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 格式，按[来源及署名说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 使用美国 USGS 公有领域高程。只保留平滑采样后的 48 米网格。网格高程仅适合街区坡向，不能用于测量台阶高度。

- WGS84 经纬度，共享原点 45.486° N、122.807° W，X 东、Y 上、Z 南，1 单位为 1 米。
- 局部 `x = (lon + 122.807) × 78180 − 8480`，`z = (45.486 − lat) × 111140 + 4480`。加回 `(8480, −4480)` 得到项目 X、Z。Y 取高程减去 Beaverton 数据的基准 60.612 米。地面、道路、标线和脚下高度使用同一三角网。
- 411 栋建筑中，50 栋指定了 75 段沿街立面。其余按占地与层数标签生成，缺失层数按体量估计。场景保留向外延伸的远景，自由步行范围为局部 X ±104 米，Z −421 至 346 米。
- 年代和精度不同的图层在个别点位有出入。保留 783 个市府树位及 5 个 OSM 树位，另在远处院落补树 72 棵。筛除与车行道、门面或路径冲突的记录。路边 524 辆车使用市府普通计时车位点，车库外的 168 处车位标线及其中 97 辆车按场地范围估排。车流、车位占用、树高、树冠和信号灯外观均为表现性布置。
- 店宽、门中心、檐口、材料、台阶尺寸和陈列以估算为主。合并同一门面的短折线时对轮廓有局部简化。尚无外业控制点，不能给出路口、轮廓或入口的实测误差。

## 门面核对

[shops.js](shops.js) 每行提供门牌、类别、核对链接和中文手记。链接用于追溯地址或历史变动，不保证当前营业或招牌外观。[fronts.py](fronts.py) 以 OSM way 和原始顶点序号选取向街墙段，按南到北或西到东排列，负数表示转角侧窗，0 表示未确认租户，不推断为空置。已明确变动的旧店不再挂旧招牌。

| 位置 | 核对资料与处理 |
| --- | --- |
| Burnside、Westover 至 Flanders | [Crossroads](https://crossroadstrading.com/location/portland-nw-23rd-ave/) 依商家门牌用 128，地图点曾标 118。[Levi’s](https://locations.levi.com/en-us/or/portland/denim_portland_or_137.html) 从 Westover 一侧定位。Flanders 的家具店按 [King Living](https://www.kingliving.com/showrooms/portland) 更新。 |
| Hoyt、Irving | 参考 [PBOT 交通资料内的街景，第 21–22 页](https://www.portland.gov/transportation/parking/northwest-parking-district/sac/documents/august-14-capital-projects-1/download#page=21) 和 [Campbell Court 转角照片](https://d1o0i0v5q5lp8h.cloudfront.net/comrea/live/assets/documents/properties/flyer/2282-nw-hoyt-23rd_rams-head.pdf#page=1)，保留砖面和分段凸窗。按 [Arc’teryx 门店页](https://stores.arcteryx.com/23rd-avenue) 保留 605，未按旧搬迁预告改址。 |
| 615、616、823 | [当地报道](https://nwexaminer.com/p/forecast-sunny-on-nw-23rd-avenue) 和 [616 号记录](https://www.corner.inc/place/pwdhs7DAT69S) 显示 Yellowstone Vintage 取代 Ipnosi。[MAC 的开业报道](https://www.wweek.com/portland/blog-24969-mac-cosmetics-store-now-open-on-nw-23rd.html) 和 [Barista 条目](https://pdx.eater.com/venue/11972/barista-2) 可佐证地址，两家目前的营业情况仍待核对。 |
| Irving 到 Kearney | 查阅 [PBOT 路口照片和航拍，第 4–6 页](https://www.portland.gov/transportation/parking/northwest-parking-district/sac/documents/northwest-motion-intersections/download#page=4) 和 [商业街照片，第 2 页](https://d1o0i0v5q5lp8h.cloudfront.net/comrea/live/assets/documents/properties/flyer/320-338%20NW%2023rd%20Ave.pdf#page=2)，选择 Papa Haydn 黑篷、Budd + Finn 窗上浅色字、Sloan 绿墙、Fireside 灯箱、Salt & Straw 木质挑牌及条纹。地图旧点位 635 与 [Papa Haydn 官网](https://www.papahaydn.com/) 冲突，采用 701。 |
| 老宅和楼层 | [街区背景](https://www.travelportland.com/neighborhoods/northwest-nob-hill/)、[Portal Tea](https://www.portaltea.co/locations/northwestavenue)、[Foot Traffic](https://foottraffic.us/locations/northwest-portland/) 与 [Cotopaxi 门店设计](https://taliahorner.com/work/cotopaxi-nw-23rd-retail-store) 用于判断门廊、楼层及临街关系。814 和 816 在同一墙面上下分层。828 的蓝灰墙板、白色廊柱、栏杆参考[市府改造图，第 11–13 页](https://www.portland.gov/ppd/zoning-land-use/documents/notice-decision-lu-26-073144-hr/download#page=11)，未核实竣工状态。 |
| Kearney 和 Lovejoy | [Dave’s Hot Chicken](https://restaurants.daveshotchicken.com/or/portland/) 采用 831，未沿用旧图的 Santa Fe 或地图门牌 839。[BAGGU](https://baggu.com/stores) 按 OSM 与 [2305 NW Kearney 铺位资料](https://d1o0i0v5q5lp8h.cloudfront.net/comrea/live/assets/documents/properties/flyer/2305%20NW%20Kearney%20%26%2023rd.pdf#page=1) 放在支路北侧。Lovejoy 参考[沿街立面和铺位，第 3 页](https://www.cejohn.com/wp-content/uploads/2022/03/NE_23rd_Lovejoy_MktgPacket-3.2022.pdf#page=3)。 |

照片、效果图、商标图档和截图只供核对，未纳入发布资产。招牌用本地字体与几何体表达，未逐一确认全部图形标志、字体、颜色和安装位置。缺少图像证据的店面仅使用名称。

## 构建与复核

在工作树根目录使用 Node 24。运行 `npm ci` 后执行 `npm run dev -- --port 5191 --strictPort`，打开 [本地入口](http://localhost:5191/web/nw23/)。运行 `npm run check` 会先生成 Beaverton 主站，再分别编译 `web/<区域>/index.html` 至 `dist/web/<区域>/`，随后执行地图、碰撞和资源路径测试。网页只需要仓库内的导出文件。

若要重新生成数据，在 `world/nw23/references/` 放入上面范围的 `map.osm`，以及 [Terrarium 瓦片](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/2607/5859.png) 四张。URL 末尾两段是 X 和 Y，X 取 2607、2608，Y 取 5859、5860，本地命名为 `{X}-{Y}.png`。地图接口返回最新数据，重新下载后要先核对 way、顶点序号和路口坐标，特别是 PBOT 的九个街段 ID、街角与杆位。原始资料和预览图都放在被忽略的目录中。

```sh
# 本次使用 Python 3.11 和 Blender Python 4.5.3
python3.11 -m venv .venv
.venv/bin/python -m pip install numpy==1.26.4 shapely==2.2.0 Pillow==13.0.0 bpy==4.5.3 requests==2.34.2
# 首次获取市府开放数据或有意刷新时运行，原始响应保存在 references 目录
.venv/bin/python world/nw23/survey.py
.venv/bin/python world/nw23/build.py
.venv/bin/python world/nw23/bake.py
npm run check
```

- `survey.py` 在显式执行时才联网，按 `OBJECTID` 排序后分批下载市府图层。`build.py` 从本地资料生成地面、地块、街具、步行路线和坡度数据，随机布置使用固定种子。地面与主体轮廓常驻。近景使用 62 米分块和实例化，按距分块中心约 92 米进入、106 米退出近景，约 218 米加载、226 米卸载远景。
- `bake.py` 制作 Salt & Straw 的原创冰淇淋柜，生成 `cabinet.blend`、`cabinet.glb`、`cabinet.png` 和本地预览。Blender 的 +Y 朝店内，+Z 向上，导出为 Three.js 的 (X, Z, −Y)。Cycles 使用 16 采样，512 像素贴图只烘焙柜内和局部展示灯的漫反射直射及间接光。材质为纯色，唯一的展开 UV 专用于烘焙，网页绑定 TEXCOORD_0、sRGB、flipY=false，作为局部附加光使用。日光、阴影和玻璃反射在网页处理。距店约 75 米请求，超过 92 米卸载。
- 其他橱窗用真实开口、窗框、玻璃、窗后侧墙、吊灯和多层陈列，复用 Beaverton 的展示照明资源。没有对整条街逐店烘焙，也未完成全街匹配相机的 Cycles 三版对比。

## 网页验收记录

2026-12-13，macOS、Apple M2、Chrome 159.0.8154.58 无头浏览器，WebGL 2 使用 ANGLE Metal。通过本地 HTTP 以 Pages 的 `/my-portland/web/nw23/` 路径加载生产包。各次冷启动使用独立浏览上下文，未压缩传输。FCP 是浏览器报告的首次内容绘制时间。WebGL 计时取首次实例化绘制后两次动画帧回调，可能早于实际呈现。触控渲染倍率上限为 1.35。

| 视口 | WebGL 绘制尺寸 | 本地传输量 | FCP | WebGL 计时 | Kearney 起步短测 |
| --- | --- | ---: | ---: | ---: | ---: |
| 桌面 1280 × 800，DPR 1，首测 | 1280 × 800 | 1,916,346 字节 | 0.36 秒 | 1.40 秒 | 59.8 帧/秒 |
| 触控模拟 390 × 844，DPR 2，首测 | 526 × 1139 | 1,916,346 字节 | 1.46 秒 | 1.40 秒 | 60.0 帧/秒 |
| 桌面 1280 × 800，DPR 1，复测 | 1280 × 800 | 1,916,733 字节 | 9.60 秒 | 6.43 秒 | 53.4 帧/秒 |
| 触控模拟 390 × 844，DPR 2，复测 | 526 × 1139 | 1,916,733 字节 | 3.96 秒 | 2.59 秒 | 59.3 帧/秒 |

首测和双向全程使用同一版路网。修正手动横移碰撞后，重建生产包复测，静态文件合计 1,914,933 字节。复测时本机同时运行其他任务，系统负载高，桌面短测最长帧间隔约 417 毫秒。不能据此判断改动对性能的单独影响。

短测从启动漫步后 0.75 秒起计约 5.9 秒。另在浏览器中分别从两端点击「沿线漫步」，按顺序走完全部十个路口，到终点自动结束，未见控制台、资源请求或脚本错误。表中频率按 requestAnimationFrame 回调计算，测量从开始漫步后的首个采样帧算起。并行负载和设备会影响结果，未测实体手机、Safari 和弱网。

| 全程方向 | 采样时间 | 平均频率 | 帧间隔 95 分位 | 最长帧间隔 | 超过 100 毫秒 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 桌面 Burnside → Lovejoy | 219.84 秒 | 59.7 帧/秒 | 16.8 毫秒 | 100 毫秒 | 0 次 |
| 触控模拟 Lovejoy → Burnside | 219.56 秒 | 58.5 帧/秒 | 16.8 毫秒 | 450 毫秒 | 8 次 |

- 固定相机和视角对比重建前后的街景和俯视图，覆盖 Burnside、Westover、Everett、Flanders、Glisan、Hoyt、Irving、Johnson、Kearney 和 Lovejoy。复核后调整了坡口三角网、斜交路口的条带、树位、停车避让和信号杆。桌面和触控视口下，切换街段、放大路口、按比例点选相距 10 米的两点，读数均为 10.0 米。
- 修正贴着轻微斜转的外墙横移时停滞的问题，以四种步幅复测 Salt & Straw。检查橱窗碰撞、横移视差、切换白模、手动接管、触摸转头、打开手记、重载和禁用存储。店面资产沿用前版，没有逐栋排除所有接缝和漏光。
- [自动化测试](../../web/nw23/nw23.test.js)覆盖九段街长、34 处路面宽度、双向漫步的连续性、支路通行、台阶到达平台、72 处取景点的店名识别、玻璃和前后景实例、发布路径与 GLB 的 UV。详细[尺度和误差记录](streets.md)单列。
