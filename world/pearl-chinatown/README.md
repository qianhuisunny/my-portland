# Pearl District 和 Old Town Chinatown

[打开街区](https://qianhuisunny.github.io/my-portland/web/pearl-chinatown/) · [从仓库起步](https://qianhuisunny.github.io/my-portland/web/pearl-chinatown/#warehouse) · [俯视全线](https://qianhuisunny.github.io/my-portland/web/pearl-chinatown/#map) · [从兰苏园回走](https://qianhuisunny.github.io/my-portland/web/pearl-chinatown/#lansu)

本地运行 `npm run dev -- --host 127.0.0.1 --port 5193 --strictPort` 后打开 [5193 入口](http://127.0.0.1:5193/web/pearl-chinatown/)。`npm run check` 先生成首页，再把独立入口和相对资源写入 `dist/web/pearl-chinatown/`，最后跑 Node 测试。两地不共用地图状态。

## 步行

默认在 10th 与 Burnside 看 Powell’s。从本区足迹可选 16 个起点或 90 个商铺和场所，合计 104 面临街开口。点「街口标尺」查看书店街块、量取两店间距或自选两点量距。全程按 `route.json` 折线长 1,985.6 米，从 13th 装卸台经 Everett、11th、Couch、Burnside、10th、9th、North Park Blocks、MAX 站台，走到 4th 的牌楼，再经老霓虹招牌、餐馆和博物馆到兰苏园。书店只是中途一站。从兰苏园选「沿线漫步」会回走。

- 用 WASD 或左下摇杆步行，拖动转头，Shift + W 冲刺。G 沿当前方向直走，转头可以看两侧的店，再按 G 停下。V 右转，B 同机位切换白模和雨后暖光。接管方向会结束自动漫步。离路线太远时可另选起点。
- 面对 12 米内的店面，或从指定的对街观景点看向目标店，按 E 或点店名阅读手记。到访和读过的店分别保存在当前域名的 `my-portland.pearl-chinatown.visits` 和 `my-portland.pearl-chinatown.shops`。P 拍照，H 隐藏操作栏，Esc 回到街区地图。地图可平移、缩放、转向和双击落地。
- 本版可在门外观察、读手记并查看地图地址。楼体、橱窗、兰苏园围墙和入口有碰撞。未开放室内、园内或点餐。街车为运行示意，未接时刻表，不能乘车。MAX 只做轨道和站台。步行路线服务于模型探索，不用于实地导航。

## 地图、坐标与许可

2026-12-13 取得 OSM 和地形资料，12 月 14 日叠加 PortlandMaps 资料。地图、网页参考与模型推断分开处理。

- **© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)**。依据 [OSM API 截取范围](https://api.openstreetmap.org/api/0.6/map?bbox=-122.6875,45.5208,-122.668,45.5288) 的道路、封闭建筑 way、站台、轨道、绿地、车位及节点生成。派生数据库 [map.json](map.json) 以及依其定位的 [route.json](route.json)、[门面坐标](places.js) 按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。原始 XML 的 SHA-256 为 `c6c061bae3198a8222de85774d392db4ad48b157c5f813d00f5d7b6ba9b26bf6`。重新请求可能得到不同版本。
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 14 级瓦片，列 2608–2609、行 5859–5860。[Mapzen 来源及许可说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) 列出美国 3DEP 等数据来自 USGS。采用与 Beaverton 一致的高斯平滑、96 米网格和三角插值。仅表达街区坡度，不能当作门槛测高。
- WGS84 共用原点 45.486° N、122.807° W。1 单位 = 1 米。与原项目一致的近似换算为 `X = (lon + 122.807) × 78180` 向东，`Z = (45.486 − lat) × 111140` 向南，Y 向上。局部 `x = X − 10000`、`z = Z + 4200`，`y = 海拔 − 11.197`。网页的 `toShared` 将局部点加上 `(10000, 11.197 − 60.612, −4200)`。可行走范围为局部 x −440 至 555、z −338 至 151，向外保留背景。
- 442 个建筑轮廓、368 段道路、33 段钢轨中心线、12 个站台。10th 北向街车沿 [180639435](https://www.openstreetmap.org/way/180639435)，11th 南向沿 [326874782](https://www.openstreetmap.org/way/326874782)。参考 [Portland Streetcar](https://portlandstreetcar.org/ride-guide/pearl-district-by-streetcar)、[MAX 站名](https://www.trimet.org/max/stations.htm) 和 [Powell’s 路口照片](https://transpressnz.blogspot.com/2019/04/portland-oregon-streetcar.html)。车身、站棚、架空线、车速和停靠时间为示意。

### 2026-12-14 街道与招牌校准

先核路缘、路口中心距和建筑落位，再核店名、文字方向与邻店顺序。只有影响通行或遮挡店招时才调整植被。

- 市政数据来自 [PBOT 道路数据](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer) 的 68 街道中心线、74 路缘、77 人行道、78 街角、61 坡道、201 标线和 224 杆位，以及 [BPS 建筑轮廓 48](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Property/MapServer/48)。按[市府条款第六条](https://www.portlandmaps.com/bps/arpa/tos.pdf#page=3)，文件或元数据另有规定时从其规定，其余适用 [PDDL 1.0](https://opendatacommons.org/licenses/pddl/1-0/)。下载时请求 EPSG:3857，逆投影到 WGS84，再转上面的局部米制网格。中心线属性 LENGTH 和楼高 AVG_HEIGHT 从英尺乘 0.3048。
- 道路优先使用闭合路缘和人行道边界，路缘资料不全处保留 OSM 路网、车道数和道路类别估宽。374 组过街标线沿市府线段绘制，线宽和间距沿用 NW 23rd 的绘制规则。路面、碰撞、小地图和街口标尺共用同一批多边形。10th 与 Burnside 的六处坡道贴合街角曲线，另有 105 处直边坡道。点位有公开记录，坡宽、坡度和展开方式为近似。10th 与 Burnside 的路牌采用 224 杆位。Couch 两个路口的八个角使用 258 照明点作为信号杆位置的近似。
- 标尺以水平平面为准。带街名的数值是两路口中心间的街段长度，绿色短线是垂直于中心线的路缘间宽度。数字来自 GIS 在游戏坐标系内的换算，保留两位小数便于回归比较，精度不代表现场误差。街口拐角和临街退界没有现场测量。

| 街段 | PBOT LOCALID | 街长（米） | 部分断面宽度（米） |
| --- | --- | ---: | --- |
| NW 10th，Burnside 至 Couch | 114076 | 78.86 | 向北 14、35、55 米处依次为 10.94、12.81、9.14 |
| NW 11th，Burnside 至 Couch | 138081 | 78.61 | 向北 30、60 米处为 10.95、10.98 |
| NW Couch，10th 至 11th | 138004 | 78.18 | 向西 19、44 米处为 11.02、11.00 |
| W Burnside，10th 至 11th | 138084、138083 | 78.62 | 西行 18 米处 13.37，靠近 11th 处 13.38 |

[生成脚本](survey.py) 记录 8 个街段的 14 个断面，保留路缘对象号和两端坐标。Burnside 靠近 11th 的模块式分隔缘不计为街边，10th 南端的 [Pod Plaza](https://www.portland.gov/transportation/planning/plazas/2023-plaza-report) 保留为步行岛。Powell’s 四栋相连建筑分别对照市府轮廓。北侧 Couch 店排、MadeHere、Dr. Martens、Shake Shack、Union Way 和 Buffalo Exchange 也按市府轮廓放置。Shake Shack 层数缺失，根据平均高度按一层显示。

[新增门面表](retail.json) 保留 78 个地点的门牌、公开参考、朝向、字样与建筑关联。沿用 Pearl 片区已整理的店铺和橱窗资料，只采用当前地图有对应街墙的门面。门牌和店名依据公开资料，具体开间、字号、颜色、字体和商品陈列为手工近似。未逐家核实最新营业状态，也没有把店面当成可进入的商店。字形和陈列均由程序绘制，网页不载入参考照片。

- 书店东南角采用[两面灯箱与红底副标题](https://beconfused.com/2026/powells-books-and-pdx/)，下层用常设欢迎语代替会变化的活动日期。[两处入口](https://www.travelportland.com/attractions/powells/)分别朝 Burnside 和 Couch。
- Burnside 南侧由西向东为 [Buffalo Exchange](https://buffaloexchange.com/location/downtown-portland/)、[Union Way](https://images1.showcase.com/d2/dnxacgKasduk2aOaBiaaG8rU12-Labz6eZzFp5hNTtQ/document.pdf#page=1) 和 [Shake Shack](https://prod.shakeshack.com/location/west-end-portland-or)。商廊门头使用炭灰底和白色衬线字，入口下做凹进的木饰面。
- [Brewery Blocks](https://www.envisionrealtyadvisorswest.com/copy-of-brewery-blocks) 的 Couch 北侧由西向东排列 Starbucks、bluemercury、7th Avenue、公寓门厅、Reformation 和 Athleta。招商平面图用于确认顺序，各门宽仍为估计。

### Powell’s 临街的窗和门

2026-12-14 对照下列公开街景目视计数。[立面表](powells.js) 按站在人行道上面对楼体时从左到右的顺序记录。一个柱间开口为一组，组内按竖框数主玻璃，不计上亮窗、门扇和入口两旁的固定玻璃。

| 立面 | 一楼橱窗 | 楼上及特殊开口 |
| --- | --- | --- |
| [Burnside 灰楼](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5229422,-122.6813267&heading=344&pitch=4&fov=90) | 4 组，每组 3 扇主玻璃 | 东端为退进的双门和转角灯箱 |
| [Burnside 砖楼](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5229311,-122.6818384&heading=1&pitch=12&fov=90) | 6 组，每组 3 扇 | 上面两排各 12 个竖窗位，西端有横招，东端有挑牌 |
| [10th 灰楼](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5232434,-122.6811152&heading=270&pitch=9&fov=90) | 4 组，每组 3 扇 | 南端是有白色字样的门厅玻璃 |
| [10th 砖楼](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5235177,-122.6811303&heading=270&pitch=15&fov=90) | 从南往北先是实墙服务门，随后 5 组依次有 3、2、3、3、3 扇 | 一扇出口占去一格。上面有 5 个采光拱和一个封闭拱位 |
| [Couch 东段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5237052,-122.681519&heading=180&pitch=15&fov=90)和[西段](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5236989,-122.6817598&heading=198&pitch=12&fov=90) | 两栋各 5 组 | 东栋西端为实墙，西栋的红篷下是北入口 |

据此，灰色转角楼两边各 12 扇主玻璃。把相邻砖楼也算入，Burnside 共 10 组、30 扇，10th 共 9 组、26 扇。街景年份不同，树木及车挡住的细部、封闭拱位、11th 的窗数与陈列仍有估算。窗宽、窗高、门位、进深、色调、灯箱和书架布局都按建筑轮廓及街景比例近似。沿用坡度数据，两侧灰楼共用窗楣标高，基座适应街面高差。没有从街景量取尺寸或附带影像。

### 在书店门口和 Couch 街边复核尺度

本地打开 [从书店看对街](http://127.0.0.1:5193/web/pearl-chinatown/#burnside) 或 [BIKETOWN](http://127.0.0.1:5193/web/pearl-chinatown/#biketown)。第一处在书店南入口外约 2.7 米，朝向餐厅门面。第二处面向东，按住 W 即可经过两家店。

- **从 Powell’s 看 Shake Shack。** 标尺上的 13.37 米只指 Burnside 路缘之间的一处横断面。「量两店间距」连接书店南侧和餐厅北侧的门洞中心，局部坐标分别约为 (−173.67, 79.26)、(−195.08, 105.30)。两点东西相错约 21.4 米，南北相差约 26.0 米，平面直线约 33.7 米。店门按立面开间估算，实际过街还要绕到 10th 的斑马线。标尺、橱窗和门位共用同一份数据。
- **广场和临街空间。** 依据 [PBOT 的 Pod Plaza 记录](https://www.portland.gov/transportation/planning/plazas/2023-plaza-report) 和 [2026 年 9 月路口参考](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.5229422,-122.6813267&heading=210&pitch=4&fov=83)，原 SW Oak 连接车道已经封闭。保留路缘之间的低位铺地，用桌椅、花盆、车架、公交站和立式灯箱分隔可走区域。根据 [Aria](https://www.ariainc.com/our-work/shake-shack-portland/) 和 [R&H](https://www.rhconst.com/projects/shake-shack/) 的照片，餐厅面向 Burnside 的黑色檐口、浅色砖墙和面向 10th 的木顶露台分别建模。露台伸出距离、菜单、广告和活动内容为示意。[Sizzle Pie](https://sizzlepie.com/locations/portland-downtown) 的三面街墙保留 OSM 轮廓，靠 10th 一侧墙线和出挑量仍待复核。
- **Couch 两侧。** [2022 年雨天步行视频 5:25](https://www.youtube.com/watch?v=71TzpWNH1xs&t=325s) 从书店一侧拍向对面。由 11th 往东可以看到 Starbucks、bluemercury、7th Avenue、The Henry 公寓入口、Reformation 和 Athleta。按[门口参考](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.52370,-122.6818129&heading=328&pitch=-6&fov=74)区分 1037 的蓝色灯箱、1025 的玻璃雨篷和 1015 的白字及挑牌。沿街装设连续低篷，保留书店侧的砖柱、上层窗、红色入口和书柱。细部比例、照明和陈列为估算。
- **双向车流夹在两排单车之间。** 对照[视频 5:46](https://www.youtube.com/watch?v=71TzpWNH1xs&t=346s)、[PBOT 1290](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer/1290)、[PBOT 62](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Transportation/MapServer/62) 和 [BIKETOWN 站点表](https://gbfs.biketownpdx.com/gbfs/en/station_information.json)。NW Couch at 11th 有 18 个共享泊位，书店侧有 12 个普通车架。采用市府停车区多边形确定长度和朝向，北侧泊位区中点与南侧车架区相对边缘间的净距约 6.1 米。模型停放 9 辆共享车。车架、橙色后轮罩和车篮参考 [PBOT 2026 年公布的新车](https://www.portland.gov/transportation/news/2026/4/20/news-release-biketown-upgrades-fleet-next-generation-bikes-kick-off)。仅核对站名和容量，未接入实时租车数据。
- **行道树和路边停车。** 在书店周边叠加[行道树清册 1415](https://www.portlandmaps.com/od/rest/services/COP_OpenData_Environment/MapServer/1415)和 PBOT 210 车位、258 照明、58 计时器。按人行道、轨道、步行路径和建筑边界过滤，Couch 这段北侧采用 7 个树位、南侧 2 个。干径从英寸换算成米，树冠和车位占用为示意。其他街块仍有程序补位。
- **路口和人流。** 参考 [PBOT 对 11th 和 Couch 过街方式的说明](https://www.portland.gov/transportation/news/2015/11/24/news-release-first-pedestrian-scramble-portland-goes-live-ahead) 和 [11th 步行视频 13:15](https://www.youtube.com/watch?v=BSmfLMD2znc&t=795s)。车辆全部停下时，行人可沿对角线过街。三个路口共用一套示意时钟，周期 68 秒，11th 和 Couch 的最后 18 秒为行人专用。灯头、支臂、相位时长、车速和人流密度均为设计值。书店周边设 90 位行人和顾客，其中 12 位落座、27 位沿信号过街。28 辆动态汽车和两辆街车在附近路段运行，视野内按距离显示。这些数量不代表实地统计。
- 步行视高为 1.65 米。普通桌面画幅的水平视角约 78°，极宽或窄窗口限制垂直视角。脚步起伏随行进距离变化，系统选择减少动态效果后停用。场景参考来自不同年份，所有街景、视频和商户页面仅用于比对，游戏不加载其图片或视频。


## 门面核对记录

下表地址和顺序按公开资料、地图核对。街景链接给出观察方向，Google 可能切到其他年份或附近的室内全景。仅作目视比较，未打包照片、街景、地图切片、官方图档或商家网页。字标以文本和几何重绘，字体、图形标识、尺寸、退距、门扇、展示品和室内布局均为近似。历史影像不能确认当前经营状态。未核实的沿街铺位只显示普通立面，没有据此判定空置。

| 地点与依据 | 街景与建模取舍 |
| --- | --- |
| [Wieden+Kennedy](https://www.wk.com/contact/) · [Allied Works 改建资料](https://alliedworks.com/projects/wieden-kennedy-agency-world-headquarters/) | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.524708,-122.684223&heading=90&pitch=0)，13th 东侧仓库的浅灰壁柱、挑篷和装卸台栏杆。未做中庭。 |
| [Deschutes](https://deschutesbrewery.com/pages/portland-public-house) · 210 NW 11th | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.52442,-122.682134&heading=62&pitch=0)，Davis 东北角两面浅色窗格。挑牌侧视，细部待核。 |
| [The Armory](https://www.pcs.org/visit/directions) · 128 NW 11th | [剧院沿革](https://www.pcs.org/about/about-the-armory) 记载 1891 年附楼于 2006 年改作剧院。门面朝西，砖拱和上沿比例按照片推定。街景部分落在室内，剧院标志未完整核实。 |
| [Powell’s City of Books](https://www.travelportland.com/attractions/powells/) · 1005 W Burnside | [2024 年 7 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.522944,-122.681098&heading=310&pitch=6)，书店东南角两面灯箱和红色副条。动态活动栏改用固定店名。依据官方旅游指南在 11th 与 Couch 放置八册书柱，未核实其精确基座和雕刻。 |
| [MadeHere](https://madehereonline.com/pages/hours-location-2-0) · 40 NW 10th | [2024 年 7 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.523628,-122.681124&heading=82&pitch=0)，街车站后面朝西，转角向北，黑底白色双行挑牌。 |
| [Hello From Portland](https://hellofromportland.net/pages/about-us) · 120 NW 10th | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.52412,-122.68114&heading=90&pitch=0)，向北越过 Couch，低层绿窗框和浅色凸起门楣。 |
| [Fuller’s Coffee Shop](https://fullerscoffeeshop.com/) · 136 NW 9th | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.524375,-122.680101&heading=133&pitch=0)，9th 与 Davis 东南侧的黑色雨篷、街边木围挡和蓝色店名。 |
| [Ground Kontrol](https://groundkontrol.com/) · 115 NW 5th | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.524137,-122.675436&heading=265&pitch=0)，朝东的窄黑色底牌和粉色字。拍摄时部分卷帘闭合，机台摆放为演绎。 |
| [Orox Leather Co.](https://www.oroxleather.com/pages/visit-us) · 450 NW Couch | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.523799,-122.675048&heading=171&pitch=0)，Couch 南侧深色立面。树遮住部分图形，只写店名。 |
| [Chinatown Gateway 档案，第 30 项](https://www.portland.gov/sites/default/files/2020-05/nr_noms_89001957.pdf#page=47) | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.52316,-122.674421&heading=0&pitch=14)，以 [4th 入口](https://www.openstreetmap.org/node/2544562055) 和档案宽 52 英尺、高 38 英尺、中央净空 19 英尺作比例参考。用四柱、五檐、两只简化石狮，南面「砵崙華埠」，北面「四海一家」依据译意推定，待近照复核。 |
| [旧唐人街与日本城历史街区](https://www.nps.gov/places/portland-new-chinatown-japantown-historic-district.htm) | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.523709,-122.674421&heading=18&pitch=0)，4th 与 Couch 东北角的 Hung Far Low 旧招牌。按历史地标处理，未设为营业店铺。 |
| [Republic Cafe](https://republiccafeor.com/) · 222 NW 4th 和 [Golden Horse](https://www.goldenhorseseafood.com/) · 238 NW 4th | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.525042,-122.67449&heading=90&pitch=0)，同在 4th 东侧。从南向北先深绿雨篷，再红底黄字。墙绘和中文细字未逐字复核。 |
| [Portland Chinatown Museum](https://pdxchinese.org/resources/communities_culture/chinatown-museum/) · 127 NW 3rd | [2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.524339,-122.673449&heading=265&pitch=0)，低砖墙朝东、浅底长字标。[地址旁证](https://www.culturaltrust.org/get-involved/nonprofits/portland-chinatown-history-and-museum-foundation/)。展品为示意。 |
| [Old Town Pizza & Brewing](https://www.otbrewing.com/location) · [226 NW Davis](https://oldtownpizza.com/Contacts.html) | [2024 年 7 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.524546,-122.673213&heading=118&pitch=0)，Merchant Hotel 楼下朝北。三行发光挑牌、浅色线脚和拱窗。 |
| [Lan Su Chinese Garden](https://lansugarden.org/visit/) · 239 NW Everett | [导览图](https://lansugarden.org/wp-content/uploads/Visitor-Guide-2025_map-only.pdf) 与[2024 年 5 月街景](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=45.52541,-122.673449&heading=90&pitch=0)，邮址在 Everett，圆形铁门朝 3rd。白墙、灰瓦与红灯笼，内侧[石坊](https://www.openstreetmap.org/node/13946644694)与 Burnside 牌楼分开建模，园内景物为门外可见部分的示意。 |

## 再生成与渲染

所需网页数据已在库中。只有更新地图或书架时才需以下步骤。命令在本工作树根目录运行。

```sh
uv venv --python 3.11
uv pip install 'numpy==1.26.4' 'shapely==2.1.2' 'pillow==13.0.0' 'requests>=2.32,<3' 'bpy==4.3.0'
p=world/pearl-chinatown
mkdir -p "$p/references"
curl -fL 'https://api.openstreetmap.org/api/0.6/map?bbox=-122.6875,45.5208,-122.668,45.5288' -o "$p/references/map.osm"
for x in 2608 2609; do
  for y in 5859 5860; do
    curl -fL "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/$x/$y.png" -o "$p/references/$x-$y.png"
  done
done
.venv/bin/python "$p/survey.py" --download
.venv/bin/python "$p/build.py"
.venv/bin/python "$p/shelf.py"
npm run check
```

- `build.py` 使用固定随机种子和仓库的街道几何工具。地图更新后须复核 OSM 对象 ID、墙面开口和步行路线。源数据在已忽略的 `references/`。商业门面逐面挂在建筑边上，按不同门面在开口后约 2.9 至 4.0 米内分别布置门窗、玻璃、陈列和后墙。书店书脊、样书、手袋、桌椅、灯和机台均有独立几何。
- 细节按 72 米分块。一般街块约 244 米内加载，高楼街块约 338 米内加载，超出相应距离 18 米释放，近景约 91 米内增加陈列与构件。保留静态墙体、路面和碰撞。背景行人仅在重点街口之外的人行道生成短路线，核心街口使用独立步行路径。白模以简化体标出静态障碍，暂停车辆和行人。
- `shelf.py` 保留压缩的 `shelf.blend`，生成带倒角的橡木展架、`shelf.glb` 和 512 × 512 的 `shelf.png`。Blender 中 +Y 向店内，glTF 中 +Y 向上，+Z 朝街。Cycles 32 采样只计算两盏室内灯的直接及间接漫反射，不加入太阳或天空。独立 Light UV 用 Smart Project 展开，Three.js 绑定 `TEXCOORD_1`、`channel = 1`、sRGB、`flipY = false`。室外用实时太阳、天空、反射和局部阴影。距书店中心约 109 米内才加载展架，134 米外释放。其他店复用原街区的橱窗光照素材。只对书架模块做了预览烘焙，未做全街生产级烘焙、逐像素 UV 重叠检查和整街同机位 Cycles 对照。

## 验收记录

2026-12-14，Apple M2、桌面 Chrome 159.0.8154.59，1440 × 900，设备像素比 1。本地生产预览使用 Pages 路径，关闭浏览器网络缓存。首帧时间从导航开始算到首次 WebGL 绘制后的动画帧，传输量按导航和资源的 transferSize 累加。每次用 3.6 秒的动画帧间隔抽样，结果受机器和网络条件影响。未在公开站点或其他硬件上实测此版本。

| 入口 | 首帧（毫秒） | 传输量（KiB） | 短时帧率 |
| --- | ---: | ---: | ---: |
| Powell’s | 893 | 1,102 | 60.2 |
| BIKETOWN | 867 | 1,102 | 60.0 |
| 一日精华游的书店引导 | 626 | 1,102 | 60.2 |
| 咖啡路线的 Fuller’s 引导 | 852 | 685 | 60.1 |

- 从 BIKETOWN 以 W 沿人行道东行的 3.6 秒样本约 60.2 fps，最慢帧间隔约 32 毫秒。另用键盘沿店排走到 10th。检查鼠标转向、手记、两条路线的暂停、继续和到达、街区地图、白模及雨后暖光。标尺的 20 米基线读数为 20.00 米，门洞间直线为 33.7 米。
- `npm run check` 通过 90 项测试。覆盖全部 16 个起点、8 个街段、14 个断面中间及两侧地表、街角坡道、门面透视、店招顺序、图集重叠、候车和斜向过街。另按每秒 20 步模拟 14 个信号周期，未发现汽车和街车交叠或斜向放行时汽车进入交叉口中心。信号和客流为模拟，未还原现场逐秒时刻。

以下为旧版本验收记录。

2026-12-13，Apple M2、macOS 26.5.1、Codex 内置浏览器。生产预览运行 `npm run preview -- --host 127.0.0.1 --port 5293 --strictPort`，入口末尾加 `?profile#powells` 或 `?profile#gateway`。数据仅显示在本页，不向服务器上报。

- 992 × 558 CSS 像素，渲染倍率 1.75。时间从页面导航到第一次 WebGL 渲染提交，加载量累加本次导航和资源的编码正文，可能含缓存。帧率按约 1.2 秒的连续渲染窗口抽样。数值受设备和同机负载影响，不是全程平均值或公网下载用时。
- 生产预览在增加行人和路缘坡道前，Powell’s 首次提交为 1,299 毫秒，书架载入前约 0.46 MB，载入后约 0.88 MB。沿 10th 行走时约 60 fps。单独从牌楼进入为 1,623 毫秒，约 0.43 MB，穿过牌楼时约 60 fps。
- 加入行人及 381 处坡道后重新构建。多任务负载下，书店首帧提交 1,850 毫秒，资源从 0.47 MB 增至 0.90 MB，过街行走抽样 43、46 fps。牌楼单独加载首次提交 3,830 毫秒，约 0.45 MB，入口抽样 49、54 fps，穿过牌楼时一次读数因帧间隔超过 500 毫秒而重置。两轮负载不同，不能由此分离单个功能的开销。另目视复检 Watson 路口，招牌、树木、行人和路面正常。
- 网页观察包括仓库、剧院、Powell’s 双面灯箱、街车停靠、路口横移、North Park Blocks、牌楼正面和穿过后回望、4th 餐馆、3rd 园门及各店机位。修正灯箱接角、立柱和招牌遮挡、Orox 覆盖玻璃的墙面、停车遮挡、白模地标缺失和全景路线。核对手记、拍照预览、刷新后 14 个地点及 2 家店记录、地图分区和全景、白模、自动漫步和手动接管。窄屏模拟拖动摇杆行走 1.6 米并转头。未用实体手机、未逐条走完所有支巷、未测试所有机型或整段持续帧率。
- `tests/pearl-chinatown.test.js` 验证共享原点、店序、面向、20 面橱窗内的可见纵深、牌楼碰撞、坡面高度、街车停站避让和全部 14 个起点的自动行走，包括从兰苏园回走。另检查 GLB 第二套 UV 与独立入口的生产资源。
