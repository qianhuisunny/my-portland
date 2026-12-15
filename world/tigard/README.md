# Washington Square · Tigard

2026-12-14 · 桌面 Preview。默认从一层 Center Court 出发。85°C、Swarovski、Apple、Made in Oregon 支持走进店、走到陈列前、收藏与返回。保留可步行的 Sephora。二楼餐饮区处于装修期。其余店铺以导览、立面与橱窗为主。主力店门厅和远景建筑不开放。游戏路线不能用于现场导航。

## 开始漫步

在仓库根目录执行 `npm ci` 和 `npm run dev -- --host 127.0.0.1 --port 5195 --strictPort`，打开[中庭](http://127.0.0.1:5195/web/tigard/)。按 F 进入商场导览，也可以靠近中庭导览牌按 E。点选店铺后会站在店外。地图与步行模式共用一个商场导览。地址末尾的标记代表最近选择的起点，自由行走时保持不变。生产入口为 `dist/web/tigard/`，由 `web/build-districts.mjs` 识别。

| 预览 | 可做的事 |
| --- | --- |
| [85°C Bakery Café](http://127.0.0.1:5195/web/tigard/#85c) | 选芋头面包、布里欧或海盐咖啡放上托盘。沿柜台走至侧门或从正门返回。 |
| [Swarovski](http://127.0.0.1:5195/web/tigard/#swarovski) | 在玻璃柜前分别看吊坠、耳饰和戒指。 |
| [Apple](http://127.0.0.1:5195/web/tigard/#apple) | 中庭点「步行去 Apple」，沿主廊走约 64 米到店。可参观手机、Mac、iPad 和手表，分别切换前三类体验机的屏幕配色。 |
| [Made in Oregon](http://127.0.0.1:5195/web/tigard/#made-in-oregon) | 翻看和保存一张明信片，走到毛毯与果酱柜前。 |
| [二楼](http://127.0.0.1:5195/web/tigard/#food) | 沿围挡外侧环廊步行。旧餐饮编号只通往此处。 |
| [Sephora](http://127.0.0.1:5195/web/tigard/#minis) · [Nordstrom](http://127.0.0.1:5195/web/tigard/#nordstrom) · [节日回忆](http://127.0.0.1:5195/web/tigard/#holiday) | 观察服务台、主力店门厅和历史节日装置。节日场景只在主动进入时加载。 |

- 在店外按 E 或点「走进店里」。店内按 E 选择展品，使用手记中的引路按钮走近，或点「回到商场」离开。85°C 可指定两个出口。引路先检查直线通道，如遇陈列则绕行。中庭及室内发起的自动漫步终点留在商场。也可选择[公交站](http://127.0.0.1:5195/web/tigard/#bus)、[西门](http://127.0.0.1:5195/web/tigard/#west)或[地图](http://127.0.0.1:5195/web/tigard/#map)出发。
- WASD 移动，Shift 加速，拖动转头，V 转向，H 隐藏界面，P 拍照。移动可接管引路。玩家使用雨后暖光。仅在开发环境通过 `?model#court` 进入白模，用 B 切换。发现和选择使用本地 `tigard.visited`、`tigard.shops`、`tigard.picks.*` 和 `tigard.demo.*`，无交易或网络订单。
- 电梯在两层停靠点之间直接换层。扶梯有台阶和连续的坡道碰撞面，靠步行上下。没有模拟电机、客流、自动门或现场通行时段。地图可双击落点，使用近旁可站立的位置。

## 地理数据与交叉核对

[OpenStreetMap 原始范围](https://api.openstreetmap.org/api/0.6/map?bbox=-122.7875,45.4445,-122.773,45.4555) 于 2026-12-13 读取。© OpenStreetMap contributors。由 OSM 衍生的 `site.json` 按 [ODbL 1.0](https://www.openstreetmap.org/copyright) 提供，网页保留署名。输入 XML 的 SHA-256 为 `cca169ad3ac721e3bf9072a42c9331539d644e58d7419a23cb9f68a4a01c363f`。重新下载会随上游修订而变化。

- WGS84 经纬度转共享米制坐标。X 向东，Z 向南，Y 向上。共享原点为西经 122.807°、北纬 45.486°。沿用项目的局部线性近似，X = (lon + 122.807) × 78180，Z = (45.486 − lat) × 111140。每单位一米，Tigard 暂用平地。
- 局部商场轴 u、v 以共享坐标 (2024.03, 3978.22) 为原点。令 a = 0.01845 弧度，X = 2024.03 + u cos(a) + v sin(a)，Z = 3978.22 − u sin(a) + v cos(a)。`plan.js` 的 `globalMetres` 可转回全图。OSM 走廊 970261130 对应 u 约为 0 的主廊。对齐检验只检查换算是否正确。
- 两个主体面 58560973、961737871，Macy’s、JCPenney、DICK’S、Nordstrom 四个独立面，旧 Sears 面 58561004，站台 339260422，14 条室内线，7 个入口中心取自 OSM。通道沿两组一层边界和二层环廊重建，七个门洞及大厅边界同时用于渲染与碰撞。门宽、店面分隔、天窗、楼板和灯具高度为估算。餐饮层标高 5.15 米。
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

[官方目录](https://www.shopwashingtonsquare.com/Directory)与[分层地图](https://www.shopwashingtonsquare.com/Map)供商户身份、相邻位置和楼层核对。见[逐铺核对表](SURVEY.md)中的地图链接、宽度来源、现场证据和估算范围。[定位数据](layout.js)将 160 条记录分为一层 101 个沿墙店面、34 个中岛、4 个主力店、11 个二层旧编号及 10 个单独处理的条目。Nordstrom 占两个门厅视角，故导览有 140 处商户观察点。30 段转角侧面沿用对应店铺编号。

| 位置 | 核对结论及仍需确认的部分 |
| --- | --- |
| 西门、西翼 | [业主外立面照片](https://assets.macerichepicenter.com/FileManager/Property/LongTermLeasing/WashingtonSquare/WashingtonSquare_1920x800.jpg) 与 [YETI 一层图](https://www.shopwashingtonsquare.com/Map#/profile?location=852788) 对照。保留 YETI、Williams Sonoma 分列门厅两侧，北侧有 Altar’d State、Avocado、SEPHORA。拱窗、深色框架、遮阳棚和绿色灯旗根据照片概括。旧 White House Black Market 和 The Duck Store 未在本次目录确认，未沿用。 |
| 主廊、南翼 | [Apple 一层图](https://www.shopwashingtonsquare.com/Map#/profile?location=19083) 与 [Apple 门店页](https://www.apple.com/retail/washingtonsquare/) 对照，按 GARAGE、Apple、Victoria’s Secret 关系布置。以 [Vuori](https://www.shopwashingtonsquare.com/Map#/profile?location=874220)、[GEN](https://www.shopwashingtonsquare.com/Map#/profile?location=860458) 复核南向顺序及 85°C 一侧。Apple 的木桌间距、屏幕、吊顶和展板为本项目建模估计。 |
| 北廊、东翼 | [VANS](https://www.shopwashingtonsquare.com/Map#/profile?location=874166) 面向 LEGO 一侧。Foot Locker 旁采用 [Lids 609742](https://www.shopwashingtonsquare.com/Map#/profile?location=609742)，另一处 [816843](https://www.shopwashingtonsquare.com/Map#/profile?location=816843) 靠近南翼，未复用该编号。 |
| 餐饮层 | 现场反馈指出食阁正在改造。按此阶段搭建围挡、警示、裸露龙骨和外侧可走廊道。保留一层看到的 SUMMIT 历史标志。没有设置营业档口、餐车、餐桌、点单或二楼商户导览。游戏中的施工范围和通道宽度为示意。 |
| 中庭与施工 | [2026 租户设计手册](https://assets.macerichepicenter.com/FileManager/Property/TenantPackage/WashingtonSquare/WASHINGTON%20SQUARE%20Tenant%20Criteria%20Manual%2017July2026.pdf) 第 44 页供扶梯、楼梯、电梯和餐饮区关系参考。第 70、73 页的高度是设计规范。结合 [改造说明](https://www.shopwashingtonsquare.com/Refresh) 保留靠 Macy’s 的 DICK’S，未把未来 House of Sport 画成已营业。施工围挡是示意，现场分期与临时封闭待核。 |
| 公交及外围 | 对照 [TriMet 换乘站](https://www.trimet.org/transitcenters/)、[商场交通说明](https://www.shopwashingtonsquare.com/Directory/Details/880036)、[市府区域研究](https://www.tigard-or.gov/home/showpublisheddocument/1718/637842372473770000#page=45)、[步行审计](https://www.tigard-or.gov/home/showpublisheddocument/2281/637831325091770000#page=8) 与 [Greenburg 项目](https://www.tigard-or.gov/your-government/departments/community-development/transportation/complete-greenburg)。保留 JCPenney 北边的站区。过街点 (163.32, −200.55) 至东北门 (150.74, −133.14) 的接线为估算，其中约 40 米缺连续人行线证据。站台棚、公交位置为示意，不提供班次。周边商业区只做道路和体量，尚未逐段验收。 |

[Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer)、[Google Maps](https://www.google.com/maps/@45.45044,-122.78126,18z) 用于检查屋顶与周边关系。[街景入口](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.450189,-122.782584&heading=90) 未取得足以确认当前店面的连续影像。[公开历史建筑照片](https://commons.wikimedia.org/wiki/Category:Washington_Square_(Oregon)) 用来复核天窗、悬挂灯、螺旋装饰、扶手和座椅形式。图像、地图底图、商场图纸与品牌标识权利归各权利人。未将参考图、地图截图或第三方标志文件打包进项目。网页使用独立建模和程序绘制的门头、字标与陈列。各店按证据分别标记，普通店铺的图形、配色和橱窗陈列仍有近似。缺同一时期的全套门头照片与现场尺寸。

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
for store in 85c swarovski apple made-in-oregon sephora; do
  .venv/bin/python "shops/washington-square-$store/build.py"
done
npm run check
```

- `bake.py` 从 `plan.js` 获取一层商店、展窗、座椅和灯具位置。Blender 采用 (u, −v, 高度)，Y 轴指向商场北翼，Z 向上。Cycles 以 12 采样烘焙代理灯具的直接与间接漫反射。952 × 896 单通道贴图按 99 百分位归一化，保留线性值。一层与二层写入分开的 UV 区域，网页显式绑定 `uv1`、`NoColorSpace` 和强度 2.033。实时部分保留方向光、半球光、局部补光、阴影、近处地面和玻璃反射，未逐灯重复模拟代理光源。
- [门店平面](rooms.js)以门槛中心为原点，面向店内的右方为横轴，进深沿 Blender +Y，导出 glTF 后沿 −Z。网页绕 Y 轴旋转门面角的相反数。每店的外框与室内 GLB 分开导出。四家重点店的 `floor.json` 共用于 [Blender 构建](fitout.py)、商品定位、门洞、家具碰撞、寻路与固定相机。2048 像素的展品图集由店内脚本绘制。
- 四家店使用独立 UV0 贴地面饰材、UV1 贴 768 × 768 的 Cycles 光照图。RGB 是 24 采样间接漫反射，Alpha 储存半径 1.52 米的遮蔽，影响环境光。Sephora 使用独立脚本和间接光图。网页设置 `channel = 1`、`flipY = false`、sRGB、强度 0.99。Apple 灯带的实时光泽与 Blender 使用同一组位置参数。模型距店门 68 米内加载，超过 93 米释放，店面按 25 米网格分块，近景约 46 米，远处约 146 米。走进完整加载的门店、经过侧窗、看不到任何对外开口后，临时跳过墙外的场景。转身和更新阴影时恢复完整绘制。
- 复核相机为 960 × 540、眼高 1.65 米、垂直视角 65°。在开发环境对比 `?reference&unbaked#apple` 和 `?reference#apple`，将片段换成 `#85c`、`#swarovski`、`#made-in-oregon` 或 `#minis` 可复测其他店。网页的玻璃、招牌、商品和动态光照与离线结构参考分开。网页保持相同相机、曝光和后处理，Cycles 参考采用 Standard、0 EV、12 采样。对比可见桌脚、墙角和柜底接触阴影，低采样墙面还有细小噪点。工程保留在本地 `concourse.blend`、各店 `source.blend` 和 `references/cycles.png`，不打包。

## 验收记录

- 自动检查覆盖共用原点、七个出入口、19 个起点、11 条路线的双向通行、实体边界、转角、展柜、楼层过渡、全部导览的观察点、字标图集边界、光照 UV 和生产资源。四家互动店共 144 种进店、看商品及返回的路径组合通过通行测试。另有检查将本目录的 [SURVEY.md](SURVEY.md) 与一层店宽、侧面、中岛进深和历史编号逐一比较。
- Chrome 159.0.8154.59，Apple M2，WebGL2，桌面浏览器。按 1280 × 768 检查 140 个导览视角，在 1440 × 900 操作目录、搜索、中庭至 Apple 漫步、手动接管、四店进出、看展品、托盘收藏、切换屏幕、换明信片、地图返回、电梯往返、旧餐饮链接和节日场景。另按固定摄影机复核五家店的网页光照和 Cycles 参考。没有重建照片中的人物。
- 以 1152 × 648 对四店的 22 个入口、展品及返回位置各取 8 个朝向，在同一相机下切换完整绘制与遮挡剔除。176 组浏览器画布逐像素一致，18 个角度减少绘制量。其他角度保留原场景。这个结果仅覆盖所列取样，不能推断任意视角都与实景一致。
- 对照性能时，开发环境以相同路线交替行走四次，每段约 3 秒，Apple 展厅完整绘制约 30.0、31.2 帧/秒，按视野跳过遮挡物后约 33.8、33.1 帧/秒。两组都在其他任务负载较高时运行。该入口朝内的一次采样从约 91.6 万个三角面降至 32.8 万个。该指标只含主相机统计的图元。
- 生产包由本机 HTTP 提供。桌面 1440 × 900、DPR 1、Chrome 独立上下文、ANGLE Metal、无网络限速或动态压缩。两轮从导航开始记到步行地点首次出现的下一帧。传输量取页面网络空闲时的 Resource Timing，含响应头。帧率按引路约 4.3 秒、店内按住 W 约 3.3 秒的动画回调计算。两次均测到 Apple 体验机颜色和收藏在刷新后恢复。
- 中庭约 4.34 MB，0.98–3.15 秒，起步 46.2–60.0 帧/秒。直达 Apple 约 6.43 MB，0.69–1.90 秒，门口步入 59.8–60.0 帧/秒，店内前进约 60 帧/秒。两者同时受首次编译、缓存和本机并行负载影响。中庭首轮出现约 133 毫秒的长帧。Vite 保留大包警告，街区主脚本约 1.46 MB，gzip 约 454 kB。
- 以上覆盖本地代码和可视状态，无法验证实际步行距离、门头逐字尺寸、营业时段或改造时部分扶梯是否封闭。施工阶段按现场反馈取舍。未进行长时间热稳定性测试或 Pages 公网冷启动测量。

## 桌面实机录制

在项目根目录用本机 Chrome、FFmpeg 和 ffprobe 运行下面两个命令。工具会启动独立的本地 Vite 预览，仅在开发环境开放固定步长的镜头控制。每一段移动均核对相机可行走位置和速度，操作镜头使用网页导览、真实按钮、键盘和进店引路。记录的是游戏帧，不能把成片帧率当作运行帧率。

```sh
node tools/record-tigard.mjs --preview
node tools/record-tigard.mjs
```

108 秒路线依次经过中庭 Directory、Apple、Swarovski、85°C、Made in Oregon 和二楼围挡。工具在 `references/walkthroughs/` 下生成时间戳区分的预览帧和 1920 × 1080、30 fps 的 MP4。录制输出、参考照片和制作工程不随网页或 PR 发布。
