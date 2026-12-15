# Sellwood · SE 13th Avenue 与 Tacoma Street

从 [Antique Row](http://127.0.0.1:5194/web/sellwood/#collective)、[13th × Tacoma](http://127.0.0.1:5194/web/sellwood/#tacoma) 或 [图书馆](http://127.0.0.1:5194/web/sellwood/#library) 出发。图书馆到 Umatilla 的橙线约 566 米，可从南端反向漫步。Tacoma 两侧的市场和广场另有接入线。路线为游戏内设计，部分起点在街道上以便看清两侧建筑。

- WASD 步行，拖动转头，Shift 快走，方向键也可移动和转头。移动会接管自动漫步。手机拖动左下摇杆和街景。
- 点 Sellwood 或小地图打开北向上概览，点街道选起点。Esc 打开地图或关闭当前浮层。B 对照白模，V 右转，H 隐藏界面，P 拍照。
- 对准店面按 E 或点带 ⓘ 的店名。浏览器分别保存 `sellwood.visited` 和 `sellwood.shops`。12 个起点和 40 处商户及公共地点分别计数。可用 `#shop-collective` 直接落在橱窗前。
- 当前为街景预览。门窗后的空间仅供观察，尚无可进入的完整室内、点餐或交易。门前有碰撞。商户资料用于识别街景，出发前请查商家最新信息。

## 构建与复核

在已运行 `npm ci` 的工作树根目录执行以下命令，Node 24。

```sh
npm run dev -- --host 127.0.0.1 --port 5194 --strictPort
# 另一个终端
npm run check
npm run build -- web/sellwood --outDir ../../dist/sellwood
```

入口为 `/web/sellwood/`。根目录默认构建仍是 Beaverton。`npm run check` 中的 [Sellwood 测试](../../web/sellwood/sellwood.test.js) 在内存中独立构建本区并检查路径、GLB 双 UV、共享坐标、碰撞、视线和所有起点的接入。最后一条命令另行生成可放在子目录的静态站点。运行根构建会重置 dist，请按上述顺序生成。未改首页、共享路由、Pages 发布流程或其他区域。

## 地理基准与数据

2026-12-13 采集。WGS84，共享原点为 45.486° N、122.807° W，X 东、Y 上、Z 南，单位米。[局部坐标](../../web/sellwood/district.js) 以 13th × Tacoma 的 OSM 节点 40435855 为中心，减少 WebGL 浮点误差。局部 X = (经度 + 122.6530054) × 78180，Z = (45.4643211 − 纬度) × 111140。加上 (12039.297828, −24.904, 2409.392946) 得共享 XYZ，反向减去同一偏移。Y 偏移采用两个高程网格的参考高度差 35.708 − 60.612。局部取景范围 X ±352、Z −704 至 416，步行限制在 X ±264、Z −580 至 290，留出远景。

|数据|处理与适用范围|
|---|---|
|[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [原始范围](https://api.openstreetmap.org/api/0.6/map?bbox=-122.661,45.457,-122.646,45.473)|OSM 0.6 XML，26,794 节点、3,836 条 way。派生数据 map.json 按 ODbL 提供。保留 1,627 个建筑轮廓、73 个具名交叉点、停车场和小路。37 个落在人行道上的车架点中，1 个与树位距离过近未显示。已停用的公交站不画。铁路未穿过本次裁切范围。|
|[Portland Bureau of Transportation 路缘图层 74](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer/74)|560 条要素，WGS84 输出。以长直平行路缘在两侧的中位位置估算全街路宽，13th 约 10.91 米，Tacoma 约 13.09 米。保留 OSM 道路走向，中心偏移做了平滑。图层注明精度有限，局部转角半径、坡口、横道线型和车道划分均为近似。|
|[Portland Parks & Recreation 行道树图层 1415](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Environment/MapServer/1415)|trees.json 单独记录 1,782 个树位、针叶分类和树径输入，树高、枝叶分布与季节色为示意。两项市政数据均来自 [City of Portland 开放数据门户](https://gis-pdx.opendata.arcgis.com/)，按门户使用条款使用和分享。市政府不担保精度。|
|[USGS / Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) · [署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)|Terrarium，Web Mercator z14，X 2609–2610，Y 5863–5864。高斯平滑后取 64 米网格。道路、人行道、标线与相机共用三角面插值。仅表达街区整体坡势。|

楼层和高度优先用 OSM 标签，部分历史建筑依照建筑调查调整。沿街橱窗朝向按建筑轮廓、门牌与临街边推断。停车排布、行人净宽、店面分割、进深及门把位置均未现场测量。未使用私人照片或把网页截图作为纹理。未取得实地控制点，无法报告路口、轮廓或入口的实测绝对误差。

## 识别依据与不确定项

[地点表](./shops.js) 逐店保留建筑编号、外向方位、从街上看由左至右的铺位、地址、手记和资料链接。可交叉查阅[街区商户名录](https://sellwoodmoreland.com/shop)、[餐饮名录](https://sellwoodmoreland.com/eat-drink) 和 [Sellwood-Moreland 建筑调查，第 28–30 页](https://www.pdxmainstreets.org/_files/ugd/d34969_f186dc68e523475e9b0c906b4fe8209c.pdf#page=28)。

- [The Collective in Sellwood](https://sellwoodmoreland.com/businesses/collectiveinsellwood) 采用 8027 SE 13th 的现用名，按历史调查处理弧形檐墙与通长雨篷。7908 采用 [The Antique Boutique](https://www.antiqueboutiqueportland.com/) 的现名和门牌。OSM 的 Unique Antique 和旧调查的冲突门牌未沿用。
- [Grand Central Bakery](https://www.grandcentralbakery.com/sellwood) 采用红色门框与小山墙。北邻 [Portal Tea](https://www.portaltea.co/locations/sellwoodcaboose) 用守车顶部造型。8000 采用 [Pizzeria Stellina](https://pizzeriastellina.com/) 的拼法。
- 旧剧院采用 [Columbia](https://stores.columbia.com/or/portland/factory-store-430) 的 1323 SE Tacoma 地址，按旧剧院资料保留突出雨棚。未把 OSM 的 1305 重复计作第二家。1325、1327、1329 的顺序据门牌推断。8130、8132 的店面位置采用 OSM 轮廓，楼层与共用入口待查。
- Consignment Gallery 和 Sellwood Public House 的地址来自公开商户目录，未获一手门脸资料。其余文字牌、色彩和陈列也是场景重建，未逐店复刻商标。缺少证据的店面保持无字，未据此判断空置。未完成逐栋街景和航拍复核。

## 再生成

已提交派生数据，预览无需下载原始资料。重新采集前请单独备份历史快照。脚本复用本区被忽略的 references/ 缓存，更新数据请用新缓存，GIS 分页不可混用不同快照。OSM 变更后应复核节点、合并边、商户位置与碰撞。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'shapely==2.1.2' numpy Pillow
.venv/bin/python world/sellwood/fetch.py
.venv/bin/python world/sellwood/build.py

# 仅在更新橱窗留声机时需要 Blender Python
python3.11 -m venv world/sellwood/.venv
world/sellwood/.venv/bin/python -m pip install 'bpy==4.5.3' 'numpy<2'
world/sellwood/.venv/bin/python world/sellwood/phonograph.py
```

本次 OSM 原件 SHA-256 为 `f901cb93863d7f8d4449fad5836a9500e031d1fed30d157fc1cb926d15890d35`。原始数据、参考渲染、浏览器截图和生成的可编辑 phonograph.blend 均留在本机 references/，不随站点发布。

留声机采用 Blender 米制 +Z 上、−Y 朝街，glTF 导出为 +Y 上、+Z 朝街，再绕 Y 轴对齐橱窗。Cycles 12 采样，合并后将第二套 UV 独立打包，512² 灯光贴图仅含展灯漫反射贡献。Three.js 显式使用 UV1、sRGB、flipY=false。橱窗后墙复用项目已有展示灯贴图，玻璃使用共用视角相关着色器。窗框、内外墙、商品分层建模。64 米分块切换近远细节，移出范围释放实例，留声机在进入附近后首次加载并缓存。

## 网页验收 · 2026-12-13

本地 Mac，Apple M2，macOS 26.5.1，Chrome 159 无头模式，ANGLE Metal。独立生产包经本机 HTTP 提供，无传输压缩。每行是一个新浏览器上下文从 Antique Row 开始的一次观测，非公网加载承诺。首帧计时从导航开始到首次主场景 render 返回。最后资源计时包括按需请求的留声机和灯光图。帧率取自动步行约 4 秒内的分段读数，静止时按需渲染。

|视口|实际绘制尺寸|加载量（含响应头）|首帧提交|最后资源|移动帧率|
|---|---|---|---|---|---|
|桌面 1280 × 800|1280 × 800|1,875,239 字节|489 ms|490 ms|60–61 fps|
|触屏模拟 390 × 844，DPR 2|507 × 1097|1,875,239 字节|340 ms|342 ms|60–61 fps|

- 已在浏览器检查 13th 双向、Tacoma 东西两侧、支路选点、同机位白模与暖光、留声机橱窗侧移约 1.2 米的视差，以及持续向前时停止在玻璃外。修正了遮挡路口的初始机位、地图文字重叠和 Esc 打开地图后立即关闭的问题。
- 40 个 `#shop-` 深链都显示对应名称。测试了 E 手记、拍照预览、键盘接管、刷新后保留已发现店铺、触控事件模拟摇杆步行约 1.5 米、转头与手记。定位测试覆盖 12 个起点到主线的每段，采样间隔不超过 8 厘米。保留 Tacoma 以南的车架点，调整了该处路径。
- 另在 1120 × 700 生产版窗口从图书馆开启自动漫步并按住 Shift。浏览器连续走完 565.5 米，在 Umatilla 正常停止，沿途 10 个起点记为已到访。另 2 个起点在 Tacoma 支线上。约每 10 秒观察一次，移动中采样读数均约 60 fps。
- `npm run check` 通过 23 项，含 4 项 Sellwood 测试。用同一份缓存重建前后三份 JSON 哈希一致。独立 JS 包约 1.43 MB，gzip 约 430 kB，Vite 有分包体积提示。
- 未实测手机硬件、Safari、弱网或 GPU 长时间功耗。留声机完成 Cycles 样品预览与网页烘焙检查，街区仍使用实时光照，尚未做全街同机位离线对比和正式生产烘焙。
