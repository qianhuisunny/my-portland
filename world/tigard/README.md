# Washington Square · Tigard

2026-12-13 核验。当前为可步行的 Preview，保留旧 Sears 一侧的施工边界。商场公共空间和 Apple 可进入，其余店面只提供橱窗或餐饮柜台。主力店端景、停车楼上层和远处商业建筑暂不开放。游戏路线不能用于现场导航。

## 开始漫步

在仓库根目录执行 `npm ci`、`npm run dev -- --port 5195 --strictPort`，打开 [西门停车区](http://127.0.0.1:5195/web/tigard/#west)。也可从 [换乘中心](http://127.0.0.1:5195/web/tigard/#bus)、[中庭](http://127.0.0.1:5195/web/tigard/#court)、[二层](http://127.0.0.1:5195/web/tigard/#food)、[Apple](http://127.0.0.1:5195/web/tigard/#apple) 或 [地图](http://127.0.0.1:5195/web/tigard/#map) 开始。生产构建由 `web/build-districts.mjs` 自动识别，输出 `dist/web/tigard/`。不改变根页面。

- 点击「沿线漫步」从西门穿过 YETI 和 Williams Sonoma 之间的入口，到中庭走上斜向扶梯，在二层挑空旁转弯，沿另一侧下楼，经 Apple、北廊和西翼回到西门。全长约 536 米，按平面轨迹累计。另有站台、东南门、东门和电梯接驳线。刚进门时可回头看玻璃框架、立柱及地垫。
- WASD 或触屏摇杆移动，Shift 加速，拖动画面转头。V 转 90°，E 或点左下角看地点手记、记录店铺、在玻璃电梯东侧换层。B 切换雨后暖光与白模，H 隐藏界面，P 拍照。方向输入会接管漫步。进度只写入本机 `tigard.visited` 和 `tigard.shops`。
- 电梯在两层停靠点之间直接换层。扶梯有台阶和连续的坡道碰撞面，靠步行上下。没有模拟电机、客流、自动门或现场通行时段。地图可双击落点，使用近旁可站立的位置。

## 地理数据与交叉核对

[OpenStreetMap 原始范围](https://api.openstreetmap.org/api/0.6/map?bbox=-122.7875,45.4445,-122.773,45.4555) 于 2026-12-13 读取。© OpenStreetMap contributors。由 OSM 衍生的 `site.json` 按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供，网页保留署名。输入 XML 的 SHA-256 为 `cca169ad3ac721e3bf9072a42c9331539d644e58d7419a23cb9f68a4a01c363f`。重新下载会随上游修订而变化。

- WGS84 经纬度转共享米制坐标。X 向东，Z 向南，Y 向上。共享原点为西经 122.807°、北纬 45.486°。沿用项目的局部线性近似，X = (lon + 122.807) × 78180，Z = (45.486 − lat) × 111140。每单位一米，Tigard 暂用平地。
- 局部商场轴 u、v 以共享坐标 (2024.03, 3978.22) 为原点。令 a = 0.01845 弧度，X = 2024.03 + u cos(a) + v sin(a)，Z = 3978.22 − u sin(a) + v cos(a)。`plan.js` 的 `globalMetres` 可转回全图。OSM 走廊 970261130 对应 u 约为 0 的主廊。对齐检验只检查换算是否正确。
- 两个主体面 58560973、961737871，Macy’s、JCPenney、DICK’S、Nordstrom 四个独立面，旧 Sears 面 58561004，站台 339260422，14 条室内线，7 个入口中心取自 OSM。通道用可相交的矩形重建，七个门洞及大厅边界同时用于渲染与碰撞。门宽、店面分隔、天窗、楼板和灯具高度为估算。餐饮层标高 5.15 米。
- 数据含 53 个建筑面（含主力店）、3 座停车楼、30 片地面停车场、550 段道路或步行线。根据停车通道方向、间距和禁布区推算 5,379 个车位或绿岛位置，821 个树点含程序补植。不可据此推断真实车位数量。桥下空间、停车楼坡道、地形、各商户后勤通道和外围道路细部待校。
- [Tigard 市 GIS 建筑图层](https://svr.tigardmaps.com/arcgis/rest/services/MapApplications/tig_250_scale_zoom/MapServer/6) 在此次查询中把 Washington Square 标为 LiDAR 衍生的 OBJECTID 720235。它仍覆盖旧 Sears。用 `compare.py` 将 OSM 主体与各翼合并，以 0.25 米正负缓冲消除接缝，每米采一处外沿点，求到另一套外沿的最近水平距离。为匹配历史图层，合并时包含原 Sears，仅统计 v < 190 米的点。图层未注明可再分发许可，原始图形只用于本地比对。

| 采样方向 | 点数 | 中位数 | 第 90 百分位 | 最大值 | 1 米内占比 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 商场 OSM → 市府 | 1,910 | 0.62 m | 1.44 m | 11.70 m | 74.3% |
| 商场市府 → OSM | 1,862 | 0.61 m | 1.33 m | 5.69 m | 75.9% |
| 北停车楼 32327242 → 722023 | 541 | 0.32 m | 0.64 m | 4.57 m | 95.2% |
| 西停车楼 113970042 → 728281 | 393 | 1.35 m | 2.44 m | 3.57 m | 20.6% |

这些是两套数据的轮廓差异，混有采集年份、屋檐和门廊的影响。重点轮廓约 1 米的目标仅部分满足。西停车楼、门厅凹口和轮廓极值处需优先复核。第三座停车楼未匹配独立参照。路口 1–2 米及入口 0.5 米均缺现场控制点，不能声称已达到。

## 门店、楼层和现状

[商场官方目录](https://www.shopwashingtonsquare.com/Directory) 与 [分层地图](https://www.shopwashingtonsquare.com/Map) 是门店身份与相邻关系的主要依据。[directory.json](directory.json) 记录本轮纳入的 104 个铺位名称和各自的导览编号，名称有字标缩写。将编号接到 `https://www.shopwashingtonsquare.com/Map#/profile?location=` 后可逐项回查。96 个一层店面中含 1 个可进入样板，另有 8 个二层柜台。该数不计四家主力店、重复中岛或外围建筑，未覆盖全部租户。

| 位置 | 核对结论及仍需确认的部分 |
| --- | --- |
| 西门、西翼 | [业主外立面照片](https://assets.macerichepicenter.com/FileManager/Property/LongTermLeasing/WashingtonSquare/WashingtonSquare_1920x800.jpg) 与 [YETI 一层图](https://www.shopwashingtonsquare.com/Map#/profile?location=852788) 对照。保留 YETI、Williams Sonoma 分列门厅两侧，北侧有 Altar’d State、Avocado、SEPHORA。拱窗、深色框架、遮阳棚和绿色灯旗根据照片概括。旧 White House Black Market 和 The Duck Store 未在本次目录确认，未沿用。 |
| 主廊、南翼 | [Apple 一层图](https://www.shopwashingtonsquare.com/Map#/profile?location=19083) 与 [Apple 门店页](https://www.apple.com/retail/washingtonsquare/) 对照，按 GARAGE、Apple、Victoria’s Secret 关系布置。以 [Vuori](https://www.shopwashingtonsquare.com/Map#/profile?location=874220)、[GEN](https://www.shopwashingtonsquare.com/Map#/profile?location=860458) 复核南向顺序及 85°C 一侧。Apple 的木桌间距、屏幕、吊顶和展板为本项目建模估计。 |
| 北廊、东翼 | [VANS](https://www.shopwashingtonsquare.com/Map#/profile?location=874166) 面向 LEGO 一侧。Foot Locker 旁采用 [Lids 609742](https://www.shopwashingtonsquare.com/Map#/profile?location=609742)，另一处 [816843](https://www.shopwashingtonsquare.com/Map#/profile?location=816843) 靠近南翼，未复用该编号。 |
| 餐饮层 | [Panda Express](https://www.shopwashingtonsquare.com/Map#/profile?location=19575) 所在层有两排柜台，东端转角接 Sbarro。[Stripes](https://www.shopwashingtonsquare.com/Map#/profile?location=874214) 和 [IJ Sushi Burrito](https://www.shopwashingtonsquare.com/Map#/profile?location=874172) 的文字目录写一层，各自的互动地图均显示二层，采用地图。 |
| 中庭与施工 | [2026 租户设计手册](https://assets.macerichepicenter.com/FileManager/Property/TenantPackage/WashingtonSquare/WASHINGTON%20SQUARE%20Tenant%20Criteria%20Manual%2017July2026.pdf) 第 44 页供扶梯、楼梯、电梯和餐饮区关系参考。第 70、73 页的高度是设计规范。结合 [改造说明](https://www.shopwashingtonsquare.com/Refresh) 保留靠 Macy’s 的 DICK’S，未把未来 House of Sport 画成已营业。施工围挡是示意，现场分期与临时封闭待核。 |
| 公交及外围 | 对照 [TriMet 换乘站](https://www.trimet.org/transitcenters/)、[商场交通说明](https://www.shopwashingtonsquare.com/Directory/Details/880036)、[市府区域研究](https://www.tigard-or.gov/home/showpublisheddocument/1718/637842372473770000#page=45)、[步行审计](https://www.tigard-or.gov/home/showpublisheddocument/2281/637831325091770000#page=8) 与 [Greenburg 项目](https://www.tigard-or.gov/your-government/departments/community-development/transportation/complete-greenburg)。保留 JCPenney 北边的站区。过街点 (163.32, −200.55) 至东北门 (150.74, −133.14) 的接线为估算，其中约 40 米缺连续人行线证据。站台棚、公交位置为示意，不提供班次。周边商业区只做道路和体量，尚未逐段验收。 |

[Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)、[Google Maps](https://www.google.com/maps/@45.45044,-122.78126,18z) 用于检查屋顶与周边关系。[街景入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.450189,-122.782584&heading=90) 未取得足以确认当前店面的连续影像。[公开历史建筑照片](https://commons.wikimedia.org/wiki/Category:Washington_Square_(Oregon)) 用来复核天窗、悬挂灯、螺旋装饰、扶手和座椅形式。图像、地图底图、商场图纸与品牌标识权利归各权利人。未将参考图、地图截图或第三方标志文件打包进项目。网页使用独立几何体、程序字体和绘制的简化图形。仅部分招牌做了字形和配色近似，普通店仍用通用字样。中庭山景壁画、部分导视、橱窗陈列与室内色彩为美术处理。尚未逐店完成实际字标、装饰及最新门面校验。

## 复现与烘焙

已提交的运行资产足以直接执行 `npm run check`。下列命令仅用于重新提取数据、核验与制作资产。在仓库根目录运行，使用 Node 20.20.2 和 Python 3.11。地理数据源会更新，重新生成后需检查门洞、占地编号和通行测试。

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install shapely==2.1.2 numpy==1.26.4 pillow==13.0.0 bpy==4.3.0
mkdir -p .codex/references
curl -fLsS 'https://api.openstreetmap.org/api/0.6/map?bbox=-122.7875,45.4445,-122.773,45.4555' -o .codex/references/map.osm
.venv/bin/python world/tigard/build.py
curl -fLsS 'https://svr.tigardmaps.com/arcgis/rest/services/MapApplications/tig_250_scale_zoom/MapServer/6/query?geometry=-122.7828%2C45.4486%2C-122.777%2C45.4524&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=OBJECTID&returnGeometry=true&outSR=4326&f=geojson' -o .codex/references/footprints6.json
.venv/bin/python world/tigard/compare.py
.venv/bin/python world/tigard/bake.py
.venv/bin/python shops/washington-square-apple/build.py
npm run check
```

- `bake.py` 从 `plan.js` 获取柜台、展窗、座椅和灯具位置。Blender 采用 (u, −v, 高度)，Y 轴指向商场北翼，Z 向上。Cycles 以 12 采样烘焙代理灯具的直接与间接漫反射。952 × 896 单通道贴图按 99 百分位归一化，保留线性值。一层与二层写入分开的 UV 区域，网页显式绑定 `uv1`、`NoColorSpace` 和强度 2.55。实时部分保留方向光、半球光、局部补光、阴影、近处地面和玻璃反射，未逐灯重复模拟代理光源。
- [Apple 构建脚本](../../shops/washington-square-apple/build.py) 的局部原点是门槛 (7, −50.5)，店内沿 Blender +Y，导出 glTF 后沿 −Z，网页绕 Y 轴旋转 −π/2 对准东侧室内。外框和内装分开导出。地面、两侧墙和后墙共 4 个不重叠 UV 岛，512 × 512、24 采样、仅间接漫反射，网页使用 `lightMap.channel = 1`、`flipY = false`、sRGB 和强度 1.15。模型与贴图按距离加载，阈值 81 / 104 米，离开后释放。车、树和店面共用 44 米网格，近景开启陈列细节，远处使用简化实例。
- 本地保留 `world/tigard/concourse.blend`、`shops/washington-square-apple/source.blend` 和 `shops/washington-square-apple/references/cycles.png`。按仓库惯例将可再生成的工程及参考图排除在提交和网页之外。外墙、顶棚、楼梯、柜台与大部分装饰由 Three.js 生成。只有公共区地面和 Apple 的指定表面做了本轮专项烘焙，尚未进行全场景高采样定稿。
- 固定正面距门槛 7.25 米、眼高 1.65 米、垂直视场 65°、960 × 540。开发环境可用 [关闭店内烘焙](http://127.0.0.1:5195/web/tigard/?unbaked#apple) 和 [开启烘焙](http://127.0.0.1:5195/web/tigard/#apple) 对比同一机位。网页维持默认无色调映射和曝光系数 1，离线参考用 Standard、0 EV 和 12 采样。对照可见加入烘焙后墙面和地面出现木色反光，低采样墙面仍有噪点。离线图不含外廊和网页玻璃、字标、展板，不能据此认定亮度已匹配。

## 验收记录

- 自动检查覆盖共用原点、轮廓与通道、7 个门洞双向逐步采样、两道西门、12 个起点、5 条路线双向混合步长、两层碰撞、店铺方向判定、104 家店的观察位置和导览编号唯一性、生产包相对路径及 GLB 光照 UV 的边界和重叠。另有 Beaverton、Mississippi、Pearl 与 Chinatown 的回归测试。
- Chrome 159.0.8154.58，Apple M2，ANGLE Metal，headless WebGL2。实走西门、西翼、主廊、中庭、东门、南翼、公交站和餐饮层，检查白模、橱窗侧移、Apple 进出、宽楼梯、扶梯、电梯上下、暂停接手、地图返回、地点手记和本地发现。修正了西北斜门接缝、西门招牌裁切、东南门墙体和层间碰撞。
- 逐店采样验证 104 个铺位都有站在所属楼层、面向店招、至玻璃或柜台前无遮挡的发现位置。浏览器从西门连续漫步 536.3 米，约 135 米时上行到二层，约 215 米时转回一层，经过 Apple、北廊后停在西门外。电梯单独验证 1F → 2F → 1F。最终这一轮未见脚本、WebGL 或资源请求报错。
- 在本机以 HTTP 提供生产构建、DPR 1、未启用网络限速或 HTTP 压缩。960 × 540 从西门打开，首轮资源含响应头约 1.39 MB，从导航到首次步行信息绘制后下一帧约 1.32 秒。进入 Apple 加载范围时，两个 GLB 和独立光照图首次额外约 1.36 MB。靠近公交站时另载约 358 KB 的车辆模型。Vite 报出大包提示，街区 JS 约 1.24 MB，gzip 约 360 KB。
- 西门和西翼连续移动各约 4.2 秒，分别录得 253 次和 253 次动画帧回调，均约 60 fps。390 × 844 的 Chrome 触屏模拟直接打开 Apple，摇杆行走约 4.2 秒，约 59.9 fps，点击手记可记录到访。帧率是短时间窗口的浏览器回调频率。多任务负载下较早一轮首帧达 7.2 秒。未测真实手机、多指手势、长时间发热、现场误差或 Pages 公网冷启动。
