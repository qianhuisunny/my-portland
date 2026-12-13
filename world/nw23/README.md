# NW 23rd Avenue · Nob Hill

[打开街区](https://qianhuisunny.github.io/my-portland/web/nw23/) · [从 Burnside 往北走](https://qianhuisunny.github.io/my-portland/web/nw23/#burnside) · [从 Lovejoy 往南走](https://qianhuisunny.github.io/my-portland/web/nw23/#lovejoy)

默认站在 Kearney 路口，面向 Salt & Straw。点左上角街名或小地图，可以选十个起点。橙线串起 W Burnside、Westover、Everett、Flanders、Glisan、Hoyt、Irving、Johnson、Kearney、Lovejoy，步行轨迹约 713 米。点「沿线漫步」开始，手动移动会接管。支路可以自由探索，离路线过远可重新选起点。

- 拖动转头，WASD 或触控摇杆移动，Shift 快走，V 转身，H 隐藏操作区，B 在雨后暖光和白模间切换。
- 对准店面按 E 或点店名，打开手记。72 个点位的发现记录存在本浏览器的 `my-portland.nw23.discoveries.v1`。禁用存储时只保留本次浏览记录。
- 可直接看 [上下两层的户外店](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-816)、[门廊](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-828)、[楼上茶店](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-734) 和 [Kearney 支路](https://qianhuisunny.github.io/my-portland/web/nw23/#shop-2305)。台阶可走至门前，玻璃后为近景展示空间。未制作可进入的完整室内或点餐。

## 数据和尺度

2026-12-13 整理。道路、建筑、停车场、电车轨道、公交站与部分树木取自 [OpenStreetMap 范围查询](https://api.openstreetmap.org/api/0.6/map?bbox=-122.701,45.5202,-122.6945,45.5324)。© OpenStreetMap contributors，街区衍生地理数据库随 [district.json](district.json) 按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供。原始 XML 不发布。本次使用已有下载，核对了文件头、范围及内容，SHA-256 为 `eeddd1f8ea76b993732e452c931a3a963409932fcc8dbe097eb75df4393cc92f`。

高程采用 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 格式，按[来源及署名说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 使用美国 USGS 公有领域高程。只保留平滑采样后的 48 米网格。网格高程仅适合街区坡向，不能用于测量台阶高度。

- WGS84 经纬度，共享原点 45.486° N、122.807° W，X 东、Y 上、Z 南，1 单位为 1 米。
- 局部 `x = (lon + 122.807) × 78180 − 8480`，`z = (45.486 − lat) × 111140 + 4480`。加回 `(8480, −4480)` 得到项目 X、Z。Y 取高程减去 Beaverton 数据的基准 60.612 米。地面、道路、标线和脚下高度使用同一三角网。
- 411 栋建筑中，50 栋指定了 75 段沿街立面。其余按占地与层数标签生成，缺失层数按体量估计。场景保留向外延伸的远景，自由步行范围为局部 X ±104 米，Z −421 至 346 米。
- 23rd 车行道宽度估为 10.1 或 10.5 米，普通支路多为 8.7 米。圆角、路缘、车位、坡道、站牌避让、花箱、路灯、自行车桩和部分过街线均经简化。887 棵树中 36 棵有地图点位，其余按道路和空地补足。289 个停车位标线和 473 辆静态车是场景布置，不代表实际车位数。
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

若要重新生成数据，在 `world/nw23/references/` 放入上面范围的 `map.osm`，以及 [Terrarium 瓦片](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/2607/5859.png) 四张。URL 末尾两段是 X 和 Y，X 取 2607、2608，Y 取 5859、5860，本地命名为 `{X}-{Y}.png`。地图接口返回最新数据，重新下载后要先核对 way、顶点序号和路口坐标，尤其是 Burnside 南端锚点。原始资料和预览图都放在被忽略的目录中。

```sh
# 本次使用 Python 3.11 和 Blender Python 4.5.3
python3.11 -m venv .venv
.venv/bin/python -m pip install numpy==1.26.4 shapely==2.2.0 Pillow==13.0.0 bpy==4.5.3
.venv/bin/python world/nw23/build.py
.venv/bin/python world/nw23/bake.py
npm run check
```

- `build.py` 固定随机种子，生成地面、地块、街具、步行路线和坡度数据。地面与主体轮廓常驻。近景使用 62 米分块和实例化，按距分块中心约 92 米进入、106 米退出近景，约 218 米加载、226 米卸载远景。
- `bake.py` 制作 Salt & Straw 的原创冰淇淋柜，生成 `cabinet.blend`、`cabinet.glb`、`cabinet.png` 和本地预览。Blender 的 +Y 朝店内，+Z 向上，导出为 Three.js 的 (X, Z, −Y)。Cycles 使用 16 采样，512 像素贴图只烘焙柜内和局部展示灯的漫反射直射及间接光。材质为纯色，唯一的展开 UV 专用于烘焙，网页绑定 TEXCOORD_0、sRGB、flipY=false，作为局部附加光使用。日光、阴影和玻璃反射在网页处理。距店约 75 米请求，超过 92 米卸载。
- 其他橱窗用真实开口、窗框、玻璃、窗后侧墙、吊灯和多层陈列，复用 Beaverton 的展示照明资源。没有对整条街逐店烘焙，也未完成全街匹配相机的 Cycles 三版对比。

## 网页验收记录

2026-12-13，macOS、Apple M2、Chrome 159.0.8154.58 无头浏览器，WebGL 2 使用 ANGLE Metal。通过本地 HTTP 以 Pages 的 `/my-portland/web/nw23/` 路径加载生产包。使用独立浏览上下文，服务器未压缩传输。记录浏览器报告的首次内容绘制（FCP）和首次 WebGL 实例化绘制后两次动画帧回调的时间。后者是脚本计时，可能早于实际呈现。漫步启动 0.75 秒后采样约 5.9 秒，记录 requestAnimationFrame 平均频率，不能代表全程最低帧率。

| 视口 | WebGL 绘制尺寸 | 本地传输量 | FCP | WebGL 计时 | 短程漫步 | 最长帧间隔 |
| --- | --- | --- | --- | --- | --- | --- |
| 桌面 1280 × 800，DPR 1 | 1280 × 800 | 1,812,580 字节 | 0.81 秒 | 0.78 秒 | 60.0 帧/秒 | 16.8 毫秒 |
| 触控模拟 390 × 844，DPR 2 | 526 × 1139 | 1,812,580 字节 | 0.47 秒 | 0.45 秒 | 60.0 帧/秒 | 16.8 毫秒 |

以上为共用车辆、树木和行人模块后的本地实测。触控渲染倍率上限为 1.35。接入前的 72 家店版本在相同桌面视口下平均 55.6 帧/秒，最长帧间隔 166.7 毫秒。工作负载、浏览器与显卡均会影响表现。未测实体手机、Safari、长时间漫步和弱网。

- 浏览器查看了南北出发、Johnson 支路转弯、Kearney 转角、Westover、Hoyt、Irving、门廊和多处近景。检查了贴近橱窗的碰撞、横移视差、切换白模、手动接管、触摸转头、打开手记、重载和禁用存储。回归检查原入口的 Watson 步行、Mississippi 和 Pearl 街区的初始画面。
- 初测后调整了南端起点、Sloan 栏杆旁的路线、站牌、门廊碰撞、转角橱窗交叠和白模残留颜色。没有逐栋排除所有接缝和漏光。
- [自动化测试](../../web/nw23/nw23.test.js) 逐步通过双向全线，抽查 Everett 至 Lovejoy 八条横街的东西各 73 米，检查台阶到达平台、72 处取景点的店名识别、玻璃和前后景实例、发布路径与 GLB 的 UV。全程双向验证使用导航与碰撞代码，网页实测为分段取景。
