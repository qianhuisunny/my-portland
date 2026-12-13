# Beaverton 街区制作记录

2026-12-12 · My Portland 网页版 · [从图书馆出发](https://qianhuisunny.github.io/my-portland/#library)

## 街区店铺更新 · 2026-12-13

本版步行默认雨后暖光，B 同机位切换白模。对准近处店面，点店名或按 E 阅读地址，发现记录只写入本机。带 ⓘ 的地点手记仍可用。V 换机位、P 拍照、H 收起或恢复界面。

### 商户依据

- 以 2026-12-12 的 [OpenStreetMap](https://www.openstreetmap.org/copyright) 快照为主体，地图派生数据采用 ODbL。用建筑轮廓、商户点及铺面面域匹配外墙，排除内部隔墙。索引包含范围内有名称的 shop 和餐饮等沿街设施，再去重、核对补充。共有 333 个商业开间、31 个 BG 餐车商户、7 个加油站标牌位置，共 364 个不同名称。并非当前营业清单。
- [Watson 与 1st](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.486414,-122.80618&heading=80) 的街景用于区分 Lionheart 的转角窗、浅色挑牌、The Whole Bowl 和 Nak Won 的深底白字。[Lionheart](https://www.lionheartcoffee.com/) 核对门牌和户外座位。[Broadway](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.48750,-122.80515&heading=163) 核对连续店面与条纹雨篷。[Clockwork Rose](https://www.clockworkrosetea.com/) 核对主题与地址。12590 SW Broadway 使用 [Chen’s Dynasty](https://www.chensdynasty.com/location) 的门店记录替代旧称。
- [The Round](https://www.google.com/maps/@45.4908,-122.80734,19z) 与 [Kulfi](https://www.kulfipdx.com/) 核对 Crescent 街店铺。[LoRo Coffee](https://www.lorocoffee.com/contact) 与 [Ranch Pizza](https://www.ranchpdx.com/beaverton) 共用 4815 SW Lombard，图中相邻开间为游戏近似。[Canyon Place 街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.49149,-122.79961&heading=270) 对照快乐小羊的立体字、柱廊与相邻商铺。街景仅作视觉参考，未发布原图。
- 145 个名称在 `web/city/marks.js` 有单独配色、图案或排字规则，覆盖 151 个位置。其余按店名生成排字。均为游戏化表现，不能视为全量官方 logo 或逐店核验。朝向、相邻开间界线、展示物、营业灯牌和临时餐车位置均有估算。餐车分排后与输入点距离最大约 3.06 米，这是模型相对输入点的偏移，未实测现场误差。
- 商业首层有独立开口、窗框、透明玻璃、立体展示层、柜台或陈列，近景使用独立几何，远景保留后墙和门楣。普通楼上窗与列车仍使用简化窗面。[Lionheart](../assets/shops/beaverton/lionheart/README.md) 和 [1st Street Pocha](../assets/shops/beaverton/1st-street-pocha/README.md) 已开放室内和点单。其他 S 级收藏店的进度见[片区清单](../assets/shops/beaverton/favorites.json)。试走 [咖啡店](https://qianhuisunny.github.io/my-portland/#shop-lionheart-coffee-company)、[茶室](https://qianhuisunny.github.io/my-portland/#shop-clockwork-rose-tea-emporium)、[商场](https://qianhuisunny.github.io/my-portland/#plaza)。

### 再生成与验收

- 仓库根目录用 Python 3.11 和 Shapely 2.x 执行 `python world/city/storefronts.py`，使用与原地图一致的 map.osm。若轮廓更改，必须同步重新核对边索引和共墙。新增大型街区另建商户表和图集。共享渲染要求见[交接单](neighborhood-brief.md)。
- `python world/city/display.py` 用 bpy 4.3 生成本机 display.blend 和 128 × 128 的 display.png。3 米宽展示间只有一片接收面，UV0 独占整图。Cycles 计算两盏室内灯的直射及反弹，不包含太阳和天空。网页以 sRGB 读取，作为单独的额外发光项，重复利用同一小间的灯光。家具与玻璃由 Three.js 实时绘制，未做逐店完整光照烘焙。
- 桌面内置浏览器开发版，DPR 2，992 × 558 及窄屏 515 × 577。抽查 Watson 双向、沿窗横移、Broadway、BG’s、Kulfi、Petco、快乐小羊。首帧提交约 0.54–1.26 秒，后台预览约 30–32 fps。该值是本次窗口实测，此前版本的帧率不适用于本次。生产 JS 约 4.36 MB，gzip 约 1.73 MB。未测试实体手机或弱网。

## 范围与读图

沿用原始地图范围，步行边界 X −780 至 1014、Z −998 至 443 米，外接矩形约 2.59 平方公里。重点制作南部市民广场、老城商业街、北侧轻轨走廊、东侧 Canyon Place 之间的连续街景。其余住宅、停车区和普通沿街楼使用较低细节的模型。约 2,960 米的橙线是游戏内漫步路线，允许中途离开。范围内有 1,389 个建筑类轮廓，包含站牌等小构筑物。数量不代表独立商户数。

坐标采用 WGS84 局部近似。X = (经度 + 122.807) × 78180，Z = (45.486 − 纬度) × 111140。1 单位为 1 米，Three.js 轴向为东、上、南。Blender 使用 (X, −Z, 高度)，导出 glTF 使用 Y 向上。玩家眼高 1.65 米。未经现场测绘，不用于导航。

## 参考与取舍

数字几何取自 [OpenStreetMap 快照](https://api.openstreetmap.org/api/0.6/map?bbox=-122.817,45.482,-122.794,45.495)，© OpenStreetMap contributors，2026-12-12，[ODbL](https://www.openstreetmap.org/copyright)。商铺与公共空间依据多个年份的资料做取舍。以下街景、照片、图纸及 [Google Earth 卫星视图](https://earth.google.com/web/@45.488,-122.8069,58a,1150d,35y,0h,0t,0r) 仅供目视比对。交付物不含这些图像、纹理或地图瓦片。街景链接可能随平台更新切换年份，卫星视图查阅时显示 2023 年 8 月的影像。

| 实地线索与参考 | 游戏内采用的处理 |
| --- | --- |
| [Downtown Loop](https://www.beavertonoregon.gov/beaverton-downtown-loop-project) 和[规划图](https://content.civicplus.com/api/assets/29bc69b4-e3e9-4b55-a274-05b996042c1f#page=17) | 以 Watson、Hall 串联公共活动区，保留 Broadway、Farmington、Canyon 和铁路的走向。规划中的改造不作为竣工测量。 |
| [1st Street Dining Commons](https://www.beavertonoregon.gov/1st-street-dining-commons)、[市府照片](https://www.flickr.com/photos/122158747%40N03/52470496636) 和 [Watson 2024 年街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.486414,-122.80618&heading=90) | 校对步行街入口、遮篷、灯串、木隔板、架空线和路口退界。用 [Lionheart](https://www.lionheartcoffee.com/) 和 [Nak Won](https://downtownbeaverton.org/beaverton_business/nak-won/) 识别南北两侧的店面。 |
| [Broadway 街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.48750,-122.80515&heading=163) | 连续的两层砖楼、独立店面、屋檐和路边平行停车。商户名称结合地图记录，开间和招牌为示意。 |
| [图书馆一侧](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.48398,-122.8048&heading=85)、[市集](https://www.beavertonfarmersmarket.com/about) 和[喷泉](https://www.beavertonoregon.gov/city-park-fountain-0) | Hall 两侧保留图书馆草坪、喷泉和西停车场关系。周六布置 36 个示意摊位，留出树带。采用秋色，同时保留季节性喷泉效果。 |
| [BG’s Food Cartel 景观设计](https://www.dowl.com/projects/bg-food-cartel/) 与[餐车区街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.48935,-122.80822&heading=180) | 餐车沿庭院周边布置，内侧保留草坪、遮篷和就餐区。25 辆示意餐车的菜单按品类绘制。 |
| [TriMet MAX 站点](https://www.trimet.org/max/stations/index.htm)、[换乘中心](https://trimet.org/transitcenters/beaverton)、[换乘区街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.49129,-122.80120&heading=139) | 用 OSM 轨道和站台放置架空线、售票设施与候车亭。单列东行蓝线演示在 Central 和 Transit Center 两次停站，车辆外形、加速度及停站时间均简化。三辆停靠的公交车使用同一 Blender 资产。 |
| [The Reser 建筑设计](https://thereser.org/about/design-and-construction/) 与 [The Round 街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.49045,-122.80736&heading=62) | 区分弧形商住楼、剧院玻璃大厅和舞台上部体量。溪边广场用原创蓝色扭转构件标记公共艺术位置。 |
| [Canyon Place 旧招商图](https://d1o0i0v5q5lp8h.cloudfront.net/comrea/live/assets/documents/properties/flyer/Canyon%20Place.pdf) 和[广场西侧街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.49149,-122.79961&heading=270) | 对比商场外轮廓、内侧柱廊、出入口、停车排布和店面朝向。东西两侧分别以快乐小羊和 Petco 为识别点。旧招商名单不视为当前商户目录。 |

## 高程、材质和性能

- 2026-12-12 获取 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 第 14 级四块高程栅格。美国高程来自 U.S. Geological Survey，详见[数据来源及许可](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。Web Mercator 瓦片按经纬度采样，平滑后每 96 米建立地形网格。原点参考高程约 60.61 米，网格内相对高程约 −6.7 至 +4.5 米。道路、交通标线、地面和碰撞使用相同的三角形插值。建筑保持水平屋面。
- 六段道路利用 OSM 路缘点对校准，其余按等级、单行标记、车道数和自行车道估宽。楼高优先采用地图记录，缺失处按楼层或面积估算，个别地标人工调整。路缘高差 15 厘米，车位、坡道、绿化岛为近似。缺少完整立交、复合面和入口测量。数据库里 1,210 处树木点位和 48 处公交站点来自地图，另有 3,648 株补植和 2,296 辆示意停放车辆。
- Cycles 用简化建筑、树冠和贴地接收面烘焙天空直射及间接漫反射。独立无重叠地面 UV 覆盖 X −864 到 1056、Z −1056 到 480。归一化单通道 1200 × 960 天空可见度调节实时半球光。Watson 另有 512 × 512 局部烘焙，覆盖 X 20 到 116、Z −94 到 2。材质以米制坐标取样，在线性空间解码并过渡。实时太阳阴影、近似平面湿路反射、雾和程序化云层随视角或天色变化。
- 立面、车辆、树和标识按 84 米分块。相机移动约 12 米才检查分块，近景切换阈值 127/146 米，远区创建与释放阈值 311/326 米。复用 InstancedMesh 和图集。基础路网和建筑轮廓常驻。网页内联地图和资产以兼容离线打包，仍有 Vite 大文件提示。全量 JS 约 4.43 MB，gzip 约 1.71 MB。
- 初版开发环境 `?profile#watson` 在桌面内置浏览器抽测，992 × 558、DPR 2，移动时约 59–60 fps。多次本机首次绘制提交约 0.4–2.45 秒，含开发服务开销。窄屏检查了菜单、摇杆和地点切换，尚未实测实体手机或弱网。帧率不代表其他设备性能。
- 三维验证涵盖 11 个入口、站台沿线、两个方向的街景和天色切换。曾发现近景灯杆遮挡、市场帐篷与绿化岛相交、站牌误作楼房、路面标线被坡面遮挡、商场入口混同普通橱窗。已调整镜头、摊位朝向、信息牌、铺地和门框。自动化检查以真实碰撞几何按不同步长验证全线双向通行，另检验六组列车时序。未逐米人工走查所有街巷。
- 本阶段以室外为主。门窗和店内轮廓是外观表现，尚无进店、点餐、可乘坐列车、实时交通、完整人群避让或季节日历。模型不表示商户营业状态。

## 重建与扩展

正常运行只需 `npm ci`、`npm run dev`。重建地图和烘焙需要仓库根目录的 `map.osm` 及 Python 3.11 环境。OSM 新版本可能改变要素编号、方向和顺序，先复核编号、轨道连接及街区边界。保留原快照时无需重下。以下命令在独立工作树内执行。

```sh
npm ci
python3.11 -m venv .venv
.venv/bin/python -m pip install shapely==2.1.2 bpy==4.3.0 numpy==1.26.4 Pillow==13.0.0
mkdir -p references
for x in 2602 2603; do
  for y in 5861 5862; do
    curl -fLsS "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/$x/$y.png" -o "references/$x-$y.png"
  done
done
.venv/bin/python world/build.py
.venv/bin/python world/city/build.py --dem
.venv/bin/python world/watson/bake.py
.venv/bin/python world/city/bake.py
.venv/bin/python world/city/bus.py
.venv/bin/python world/city/storefronts.py
.venv/bin/python world/city/display.py
node world/city/route.mjs
npm run check
python3 pack.py
```

- 仅调整店面和街道设施时，改 `web/city/buildings.js`、`places.js` 或 `tiles.js`。新地点在 `destinations.js` 定义落点、朝向和手记，在 `world/city/route.mjs` 添加路径控制点。涉及碰撞时重新生成路线。禁止直接手改生成的 JSON。
- 改变城市范围时同步更新地形和烘焙边界、交通路径、碰撞边界及数据快照。先按[片区清单](../assets/shops/README.md)领店，在 `assets/shops/beaverton/<slug>/` 维护单店资产，保留店外坐标和出入口。仅改局部烘焙时无需重新生成全区。
- `world/watson/watson.blend`、`references/city.blend`、`references/bus.blend`、本地参考图和 `Beaverton.html` 仅保留在制作工作树。发布版只包含程序及运行所需资产。
