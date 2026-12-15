# Washington Square 店面核对表

2026-12-13 至 14 · [商户目录](https://www.shopwashingtonsquare.com/Directory) · [分层地图](https://www.shopwashingtonsquare.com/Map) · [区域说明与实测范围](README.md)

商户目录抽取了 160 条记录。一层沿墙 101 家、中岛 34 处、主力店 4 家。Nordstrom 有两个门厅，因此导览共 140 个店铺视角。转角另有 30 段侧面，发现记录计入相连门店。二楼 11 条旧记录只保留跳转至围挡外侧的兼容链接。另有 10 条为服务、组合柜台、业主或外围地点。按 F 搜索名称或区域，按 E 看面前的店铺。

## 如何读表

* 所有数字都是模型参数，单位为米。正面是沿走廊的一整段店面，包括门框、玻璃与实墙。转折后的长度单列在同一铺位的侧面栏。中岛单列长边和进深。字标使用独立宽高比，门扇净宽、字标实际大小和侧面开窗率均未实测。
* 名称按目录，标志可采用门头缩写。官方定位图用于核对同排顺序、朝向、相邻转角、厅口及楼层。字标列记录形成视觉稿的依据。**实景**指看到对应部位的现场外观，**品牌**指参考目录中的品牌标志，**待核**指目录只提供分类图标，借用店名或同品牌标志。每一栏仍需以同期正面照片逐店核对安装细节。没有复用原标志文件或参考图像。
* 依据栏的编号为相邻的 OSM 室内面，用于对照分界。老租户和现租户可能不同。**图估**使用官方地图比例与附近控制点插值。**点位**只核对所在区域，尺寸、朝向及中心位置为摆放估计。
* 一层为当前建模楼层。二层的历史条目中，星号表示目录正文与分层地图冲突。位置参考优先顺序为分层地图、相邻铺位和店铺位置卡。没有逐铺的现场尺量、激光点云或竣工图误差数据。

## 控制点和估算

[区域坐标转换](plan.js) 沿用 Beaverton 的米制坐标，局部 +X 为商场东向，+Z 为商场南向。楼层净空、扶梯坡度、展窗深度和店内柱网仍为估计。[分段数据](layout.js) 中同一条有向边同时决定门面朝向、中心、沿廊宽度、墙体开洞和碰撞。相邻店共享端点。投影到公共空间的法向为 (−sin a, cos a)。沿墙实际建模宽度直接由两个端点的平面距离得到。

本次在官方地图的一致缩放下，以中庭、廊道交点、OSM 出入口和主力店门厅对齐。2960 × 2200 的参考视窗中，向右为 +Z，向下为 −X。主视图中庭约在 (1235, 797)，西门横廊交点约在 (1235, 1858)，两者间隔 75.09 米。中庭至东南横廊约 1551 像素，对应 109.8 米。局部比例约 14.13 像素/米。西翼、东北廊、南翼各自平移后重定控制点，分别约 14.30、14.19、14.05 像素/米。导览图存在变形，折墙和转角处尤其明显。取主廊常规宽约 9.8 米、西廊常规宽约 10.3 米，交点处按轮廓放宽。此比例不外推到整个停车场，也不代表现场测量精度。

[租户设计手册，2026 年 7 月](https://assets.macerichepicenter.com/FileManager/Property/TenantPackage/WashingtonSquare/WASHINGTON%20SQUARE%20Tenant%20Criteria%20Manual%2017July2026.pdf#page=44) 第 44 页给出餐饮层柜台、扶梯、中央挑空、电梯和另一端楼梯的平面关系。[改造说明](https://www.shopwashingtonsquare.com/Refresh)列有餐饮层和垂直交通改造，未说明各铺逐日开闭或现场围挡线。依照本次现场反馈，整个二楼餐饮区按施工期处理。旧柜台尺寸未用于生成商铺。

## 容易混淆的位置

* [Joe Browns](https://www.shopwashingtonsquare.com/Directory/Details/879004) 文字目录写在 1F。[位置卡](https://www.shopwashingtonsquare.com/Map#/profile?location=879004) 显示 2F，且[当地开业报道](https://tigardtoday.com/articles/joe-brown-s-carmel-corn-opens-at-washington-square-friday-mvsicxua) 支持二层餐饮区。Stripes、IJ Sushi Burrito、Cute Lil Shop 和 Just Cozy 也有 1F 文字与 2F 地图分歧，保留地图的历史分层记录。
* 朝向 Nordstrom 南廊开口，左边沿 Kiehl’s 到 Lids，右边是 Oakley。室内参考支持开口内左侧 Ebar、灯箱位置、壁面接缝、吊顶灯槽、蓝绿玻璃灯和黑红灰石材分区。照片透视不提供绝对长度。西廊另有一处 Nordstrom 入口。[Nordstrom 官网](https://www.nordstrom.com/store-details/nordstrom-washington-square) 核对门店身份。
* 旧画面中有 Happy Lemon 临时围挡及 ALDO，当前目录无这两条，保留这一历史差异。中庭采用观察到的 SUMMIT 双峰字标、双侧扶梯、金属横杆和玻璃挑台。旧照片中的节日装置与后方旧店名不作常设铺位。Pottery Barn 依照当前地图位于西廊，不能据此断言旧画面的拍摄时期也是同一布局。
* Apple 位于 GARAGE 和 Victoria’s Secret 之间。See’s 在 Apple 门前还有一个独立中岛。[Sephora](https://www.shopwashingtonsquare.com/Directory/Details/16254) 在 Avocado 与 Arc’teryx 之间，停车场窗带与内侧门面错位。Sephora 的材质、条纹、货架隔板、服务台灯箱和背窗依据室内外观，柜台数量、左右走道宽度及商品序列为美术估算。
* 地图仅标一个 Lids 店名时，须按编号区分东北廊与 Nordstrom 廊。Wetzel’s、POP MART 和 See’s 也有多处点位。Jamba 和 Cinnabon 涉及多个目录条目。独立条目按对应地图位置处理，不把同店服务加画成橱窗。
* 所有地理数据按[区域说明](README.md)的许可说明处理。OSM © OpenStreetMap contributors，ODbL 1.0。商场及品牌材料供事实核对，权利归各自权利人。私人实景资料只在本地对照。来源素材、人物、原始图片及其文件信息均不随仓库发布。

## 四家可进店的证据与取舍

2026-12-14 用分层图和以下门店、设计或商品资料补核。表中正面和侧面是沿廊长度。下列开口是模型中玻璃之间的距离，通行时另留人物半径。柜体均使用店内坐标，参见 [平面定义](rooms.js)。

| 入口 | 有资料支持的关系 | 本次取值与仍需确认的内容 |
| --- | --- | --- |
| [85°C](https://www.smithco.org/portfolio-item/85c-bakery-washington-sq) | 设计方给出约 4,000 平方英尺、转角双入口、可移开的玻璃墙。建筑照片供木纹店招、玻璃、砖墙与开放陈列参考。[品牌菜单](https://www.85cbakerycafe.com/menu_tag/top-picks/)用来选取代表性品类。 | 东南门一侧。短面 7.62 m，侧面 31.38 m，正面开口 3.00 m，侧面开口 8.00 m。可行走销售区未覆盖烘焙后场，不能由总建筑面积反推门宽。中段扩宽、面包架、咖啡台和托盘陈列为估计。 |
| [Swarovski](https://www.swarovski.com/en-US/store/0003012799/washington-square-tigard) | 确认本店与南翼位置，短侧面位于通往 Nordstrom 的转角。 | 正面 7.50 m，侧面 5.10 m，开口 2.94 m。浅粉与黄铜色、天鹅轮廓、八角窗饰、灯饰与首饰排列为品牌风格推演，缺当前整店正面及室内实测。 |
| [Apple](https://www.apple.com/retail/washingtonsquare/) | 官网页首店照可见嵌入石材门框的玻璃、中央悬标、平行灯带、四列木桌、两侧长灯箱与后方陈列。入口前主廊有独立 See’s 中岛。 | 正面 15.20 m，开口 4.24 m，模型进深 21.92 m。桌位、后墙支援区、灯带间距、产品布局按透视估计。屏幕图案和宣传画独立绘制。 |
| [Made in Oregon](https://madeinoregon.com/pages/washington-square-made-in-oregon) | 官网标明一楼 Macy’s 对面。转角后退部分与相邻行李店共用分界。地域礼品参考[品牌商品](https://madeinoregon.com/collections/main-nav-gifts-interests-marionberry)。 | 正面 8.20 m，侧面 5.10 m，开口约 3.24 m。柜体与木饰面、明信片、毛毯及果酱陈列按门面比例估计。未取得准确的分柜平面。 |

门店推荐只代表游戏内容。现货、价格、菜单、施工开放范围和通行条件须以现场为准。中庭导览牌按可玩路径设置，非现场设备定位。私人参考中的红绿拱门只在节日回忆中出现，重复的临时围挡照片按同一个观察角度处理。

## 沿墙铺位和柜台

| 商户及地图 | 模型位置 | 正面 m | 侧面 m | 依据 | 字标 |
| --- | --- | ---: | ---: | --- | --- |
| [YETI](https://www.shopwashingtonsquare.com/Map#/profile?location=852788) | 1F 西廊 | 9.9 | 21.2 | [961742896](https://www.openstreetmap.org/way/961742896) | 品牌 · 图形 |
| [Altar'd State](https://www.shopwashingtonsquare.com/Map#/profile?location=874198) | 1F 西廊 | 18.1 | — | [961742906](https://www.openstreetmap.org/way/961742906) | 品牌 · 排字 |
| [Avocado](https://www.shopwashingtonsquare.com/Map#/profile?location=849331) | 1F 西廊 | 9.1 | — | [961742907](https://www.openstreetmap.org/way/961742907) | 品牌 · 排字 |
| [SEPHORA](https://www.shopwashingtonsquare.com/Map#/profile?location=16254) | 1F 西廊 | 15.0 | — | [961742905](https://www.openstreetmap.org/way/961742905) | 品牌 · 排字 |
| [Arc'teryx](https://www.shopwashingtonsquare.com/Map#/profile?location=860322) | 1F 西廊 | 12.0 | — | [961742904](https://www.openstreetmap.org/way/961742904) | 品牌 · 图形 |
| [LOVESAC](https://www.shopwashingtonsquare.com/Map#/profile?location=669723) | 1F 西廊 | 6.1 | — | [961742898](https://www.openstreetmap.org/way/961742898) | 品牌 · 排字 |
| [The Cheesecake Factory](https://www.shopwashingtonsquare.com/Map#/profile?location=16273) | 1F 西廊 | 17.5 | — | [961742897](https://www.openstreetmap.org/way/961742897) | 品牌 · 排字 |
| [Kassab Jewelers](https://www.shopwashingtonsquare.com/Map#/profile?location=880044) | 1F 西北廊 | 15.7 | — | [961742899](https://www.openstreetmap.org/way/961742899) | 品牌 · 排字 |
| [Perfume Obsession](https://www.shopwashingtonsquare.com/Map#/profile?location=874194) | 1F 西北廊 | 10.9 | — | [961742900](https://www.openstreetmap.org/way/961742900) | 待核 · 排字 |
| [Wetzel's Pretzels](https://www.shopwashingtonsquare.com/Map#/profile?location=112114) | 1F 西北廊 | 9.3 | — | [961742901](https://www.openstreetmap.org/way/961742901) | 品牌 · 排字 |
| [Tumi](https://www.shopwashingtonsquare.com/Map#/profile?location=874204) | 1F 西北廊 | 12.1 | — | [961742903](https://www.openstreetmap.org/way/961742903) | 品牌 · 图形 |
| [Pendleton Woolen Mills](https://www.shopwashingtonsquare.com/Map#/profile?location=876995) | 1F 西北廊 | 9.0 | — | [961742902](https://www.openstreetmap.org/way/961742902) | 待核 · 排字 |
| [LEGO® Store](https://www.shopwashingtonsquare.com/Map#/profile?location=19509) | 1F 东北廊 | 7.7 | — | 图估 | 品牌 · 图形 |
| [BoxLunch](https://www.shopwashingtonsquare.com/Map#/profile?location=874232) | 1F 东北廊 | 8.5 | — | 图估 | 品牌 · 排字 |
| [GameStop](https://www.shopwashingtonsquare.com/Map#/profile?location=819571) | 1F 东北廊 | 5.6 | — | 图估 | 品牌 · 图形 |
| [COTTON ON BODY](https://www.shopwashingtonsquare.com/Map#/profile?location=876590) | 1F 东北廊 | 9.1 | — | 图估 | 品牌 · 图形 |
| [Spencer's](https://www.shopwashingtonsquare.com/Map#/profile?location=871396) | 1F 东北廊 | 8.6 | — | [962753457](https://www.openstreetmap.org/way/962753457) | 品牌 · 排字 |
| [HOT TOPIC](https://www.shopwashingtonsquare.com/Map#/profile?location=874208) | 1F 东北廊 | 6.7 | — | [962753456](https://www.openstreetmap.org/way/962753456) | 品牌 · 排字 |
| [JOURNEYS](https://www.shopwashingtonsquare.com/Map#/profile?location=859859) | 1F 东北廊 | 7.0 | 9.3 | [962753455](https://www.openstreetmap.org/way/962753455) | 品牌 · 排字 |
| [Highlander Knives and Swords](https://www.shopwashingtonsquare.com/Map#/profile?location=843253) | 1F 东北廊 | 7.3 | — | [962753453](https://www.openstreetmap.org/way/962753453) | 待核 · 排字 |
| [Spa Express](https://www.shopwashingtonsquare.com/Map#/profile?location=870615) | 1F 东北廊 | 8.2 | — | [962753454](https://www.openstreetmap.org/way/962753454) | 待核 · 排字 |
| [Shiekh](https://www.shopwashingtonsquare.com/Map#/profile?location=852831) | 1F 西北廊 | 20.8 | — | [962753445](https://www.openstreetmap.org/way/962753445) | 品牌 · 图形 |
| [zumiez](https://www.shopwashingtonsquare.com/Map#/profile?location=19437) | 1F 东北廊 | 7.2 | 9.4 | [962753446](https://www.openstreetmap.org/way/962753446) | 品牌 · 排字 |
| [Auntie Anne's](https://www.shopwashingtonsquare.com/Map#/profile?location=677898) | 1F 东北廊 | 4.4 | — | [962753447](https://www.openstreetmap.org/way/962753447) | 品牌 · 图形 |
| [Build-A-Bear Workshop](https://www.shopwashingtonsquare.com/Map#/profile?location=874200) | 1F 东北廊 | 8.3 | — | [962753448](https://www.openstreetmap.org/way/962753448) | 品牌 · 图形 |
| [PACSUN](https://www.shopwashingtonsquare.com/Map#/profile?location=754787) | 1F 东北廊 | 9.2 | 5.1 | [962753449](https://www.openstreetmap.org/way/962753449) | 品牌 · 排字 |
| [YANKEE CANDLE](https://www.shopwashingtonsquare.com/Map#/profile?location=874192) | 1F 西北廊 | 16.2 | — | [962753450](https://www.openstreetmap.org/way/962753450) | 品牌 · 排字 |
| [Jamba Juice](https://www.shopwashingtonsquare.com/Map#/profile?location=400509) | 1F 北翼 | 6.1 | — | [962753451](https://www.openstreetmap.org/way/962753451) | 品牌 · 图形 |
| [Cinnabon / Jamba Juice](https://www.shopwashingtonsquare.com/Map#/profile?location=877237) | 1F 北翼 | 5.9 | — | [962753452](https://www.openstreetmap.org/way/962753452) | 品牌 · 图形 |
| [Hearth](https://www.shopwashingtonsquare.com/Map#/profile?location=847083) | 1F 西北廊 | 29.4 | — | [1329968429](https://www.openstreetmap.org/way/1329968429) | 品牌 · 图形 |
| [Lids](https://www.shopwashingtonsquare.com/Map#/profile?location=609742) | 1F 东北廊 | 6.3 | 2.6 | [1329968422](https://www.openstreetmap.org/way/1329968422) | 品牌 · 排字 |
| [Foot Locker](https://www.shopwashingtonsquare.com/Map#/profile?location=868668) | 1F 东北廊 | 17.9 | — | [1329968427](https://www.openstreetmap.org/way/1329968427) | 品牌 · 排字 |
| [Vans](https://www.shopwashingtonsquare.com/Map#/profile?location=874166) | 1F 东北廊 | 8.7 | — | [1329968424](https://www.openstreetmap.org/way/1329968424) | 品牌 · 图形 |
| [abercrombie kids](https://www.shopwashingtonsquare.com/Map#/profile?location=704796) | 1F 北翼 | 15.3 | — | [1329968423](https://www.openstreetmap.org/way/1329968423) | 品牌 · 排字 |
| [Pop Mart](https://www.shopwashingtonsquare.com/Map#/profile?location=869132) | 1F 北翼 | 7.6 | — | [1329968426](https://www.openstreetmap.org/way/1329968426) | 品牌 · 图形 |
| [Na HoKu](https://www.shopwashingtonsquare.com/Map#/profile?location=674808) | 1F 北翼 | 11.1 | 10.4 | [1329968430](https://www.openstreetmap.org/way/1329968430) | 品牌 · 排字 |
| [Portland Luggage](https://www.shopwashingtonsquare.com/Map#/profile?location=874659) | 1F 西北廊 | 7.4 | — | [1329968425](https://www.openstreetmap.org/way/1329968425) | 品牌 · 排字 |
| [MADE IN OREGON](https://www.shopwashingtonsquare.com/Map#/profile?location=18872) | 1F 北翼 | 8.2 | 5.1 | [1329968431](https://www.openstreetmap.org/way/1329968431) | 品牌 · 图形 |
| [Abercrombie & Fitch](https://www.shopwashingtonsquare.com/Map#/profile?location=679536) | 1F 北翼 | 12.0 | — | 图估 | 品牌 · 排字 |
| [GARAGE](https://www.shopwashingtonsquare.com/Map#/profile?location=858244) | 1F 北翼 | 12.2 | — | 图估 | 品牌 · 排字 |
| [Apple](https://www.shopwashingtonsquare.com/Map#/profile?location=19083) | 1F 北翼 | 15.2 | — | 图估 | 实景 · 图形 |
| [VICTORIA'S SECRET](https://www.shopwashingtonsquare.com/Map#/profile?location=874216) | 1F 北翼 | 19.8 | — | 图估 | 品牌 · 排字 |
| [Uniqlo](https://www.shopwashingtonsquare.com/Map#/profile?location=879620) | 1F 北翼 | 10.5 | 6.1 | [1329974444](https://www.openstreetmap.org/way/1329974444) | 品牌 · 图形 |
| [Aritzia](https://www.shopwashingtonsquare.com/Map#/profile?location=819569) | 1F 南翼 | 18.2 | — | 图估 | 品牌 · 排字 |
| [THE NORTH FACE](https://www.shopwashingtonsquare.com/Map#/profile?location=845493) | 1F 南翼 | 9.4 | — | [962753442](https://www.openstreetmap.org/way/962753442) | 品牌 · 图形 |
| [Levi’s® Store](https://www.shopwashingtonsquare.com/Map#/profile?location=845385) | 1F 南翼 | 9.2 | — | [962753443](https://www.openstreetmap.org/way/962753443) | 品牌 · 图形 |
| [Fabletics](https://www.shopwashingtonsquare.com/Map#/profile?location=819070) | 1F 南翼 | 9.3 | — | [962749459](https://www.openstreetmap.org/way/962749459) | 品牌 · 图形 |
| [Casper](https://www.shopwashingtonsquare.com/Map#/profile?location=676097) | 1F 南翼 | 7.4 | — | [962749461](https://www.openstreetmap.org/way/962749461) | 品牌 · 排字 |
| [COACH](https://www.shopwashingtonsquare.com/Map#/profile?location=874210) | 1F 南翼 | 12.9 | 5.1 | [962749460](https://www.openstreetmap.org/way/962749460) | 品牌 · 图形 |
| [T-Mobile](https://www.shopwashingtonsquare.com/Map#/profile?location=874170) | 1F 东南门 | 9.9 | 20.6 | [962749453](https://www.openstreetmap.org/way/962749453) | 品牌 · 图形 |
| [GEN Korean BBQ](https://www.shopwashingtonsquare.com/Map#/profile?location=860458) | 1F 东南门 | 10.8 | — | 图估 | 品牌 · 图形 |
| [85C Bakery Café](https://www.shopwashingtonsquare.com/Map#/profile?location=681222) | 1F 东南门 | 7.6 | 31.4 | [962749456](https://www.openstreetmap.org/way/962749456) | 实景 · 图形 |
| [Portland Gear](https://www.shopwashingtonsquare.com/Map#/profile?location=874514) | 1F 南翼 | 3.6 | 2.0 + 5.1 | [962749457](https://www.openstreetmap.org/way/962749457) | 品牌 · 图形 |
| [J.Crew](https://www.shopwashingtonsquare.com/Map#/profile?location=18495) | 1F 南翼 | 14.1 | — | [962749455](https://www.openstreetmap.org/way/962749455) | 品牌 · 排字 |
| [AMERICAN EAGLE OUTFITTERS](https://www.shopwashingtonsquare.com/Map#/profile?location=874206) | 1F 南翼 | 13.9 | — | [962749454](https://www.openstreetmap.org/way/962749454) | 品牌 · 排字 |
| [aerie](https://www.shopwashingtonsquare.com/Map#/profile?location=875229) | 1F 南翼 | 9.4 | — | [962749452](https://www.openstreetmap.org/way/962749452) | 品牌 · 排字 |
| [HOLLISTER Co.](https://www.shopwashingtonsquare.com/Map#/profile?location=18481) | 1F 南翼 | 13.0 | 6.1 | [962749451](https://www.openstreetmap.org/way/962749451) | 品牌 · 排字 |
| [CHAMPS SPORTS](https://www.shopwashingtonsquare.com/Map#/profile?location=475691) | 1F 南翼 | 14.3 | — | [962749450](https://www.openstreetmap.org/way/962749450) | 品牌 · 图形 |
| [LensCrafters](https://www.shopwashingtonsquare.com/Map#/profile?location=859853) | 1F 南翼 | 14.7 | 27.2 | [962749448](https://www.openstreetmap.org/way/962749448) | 品牌 · 排字 |
| [Din Tai Fung](https://www.shopwashingtonsquare.com/Map#/profile?location=639682) | 1F 南翼 | 21.8 | 6.2 | [962749449](https://www.openstreetmap.org/way/962749449) | 品牌 · 图形 |
| [COTTON ON](https://www.shopwashingtonsquare.com/Map#/profile?location=857163) | 1F 南翼 | 19.9 | — | [1329977865](https://www.openstreetmap.org/way/1329977865) | 品牌 · 排字 |
| [UNTUCKit](https://www.shopwashingtonsquare.com/Map#/profile?location=599294) | 1F 南翼 | 10.6 | — | [1329977866](https://www.openstreetmap.org/way/1329977866) | 品牌 · 图形 |
| [Kiehl's Since 1851](https://www.shopwashingtonsquare.com/Map#/profile?location=331543) | 1F Nordstrom 廊 | 8.1 | 3.5 + 8.1 | [1329977864](https://www.openstreetmap.org/way/1329977864) | 实景 · 图形 |
| [Lids](https://www.shopwashingtonsquare.com/Map#/profile?location=816843) | 1F Nordstrom 廊 | 10.3 | — | [1329977867](https://www.openstreetmap.org/way/1329977867) | 品牌 · 排字 |
| [OAKLEY](https://www.shopwashingtonsquare.com/Map#/profile?location=674741) | 1F Nordstrom 廊 | 18.4 | 6.8 | 图估 | 实景 · 图形 |
| [SWAROVSKI](https://www.shopwashingtonsquare.com/Map#/profile?location=827493) | 1F 南翼 | 7.5 | 5.1 | 图估 | 品牌 · 排字 |
| [Brighton Collectibles](https://www.shopwashingtonsquare.com/Map#/profile?location=18421) | 1F 南翼 | 5.5 | — | 图估 | 品牌 · 排字 |
| [Lolli and Pops](https://www.shopwashingtonsquare.com/Map#/profile?location=361160) | 1F 南翼 | 9.3 | — | 图估 | 品牌 · 排字 |
| [Warby Parker](https://www.shopwashingtonsquare.com/Map#/profile?location=821533) | 1F 南翼 | 7.6 | — | 图估 | 品牌 · 排字 |
| [MANGO](https://www.shopwashingtonsquare.com/Map#/profile?location=864927) | 1F 南翼 | 9.2 | — | 图估 | 品牌 · 排字 |
| [Bath & Body Works](https://www.shopwashingtonsquare.com/Map#/profile?location=18408) | 1F 南翼 | 9.4 | — | 图估 | 品牌 · 排字 |
| [ALO Yoga](https://www.shopwashingtonsquare.com/Map#/profile?location=874234) | 1F 南翼 | 9.3 | — | 图估 | 品牌 · 图形 |
| [TravisMathew](https://www.shopwashingtonsquare.com/Map#/profile?location=860316) | 1F 南翼 | 8.9 | — | 图估 | 品牌 · 图形 |
| [Vuori](https://www.shopwashingtonsquare.com/Map#/profile?location=874220) | 1F 南翼 | 12.1 | 3.9 | 图估 | 品牌 · 图形 |
| [PANDORA](https://www.shopwashingtonsquare.com/Map#/profile?location=874760) | 1F 西门通道 | 15.0 | 9.4 | 图估 | 品牌 · 图形 |
| [Thirdlove](https://www.shopwashingtonsquare.com/Map#/profile?location=876423) | 1F 西门通道 | 9.1 | — | 图估 | 品牌 · 排字 |
| [LUSH](https://www.shopwashingtonsquare.com/Map#/profile?location=876386) | 1F 西门通道 | 17.3 | — | 图估 | 品牌 · 排字 |
| [Blue Nile](https://www.shopwashingtonsquare.com/Map#/profile?location=460617) | 1F 西廊 | 3.5 | 16.5 | [962749443](https://www.openstreetmap.org/way/962749443) | 品牌 · 排字 |
| [Royce' Chocolate](https://www.shopwashingtonsquare.com/Map#/profile?location=874178) | 1F 西廊 | 6.7 | — | [962749444](https://www.openstreetmap.org/way/962749444) | 品牌 · 排字 |
| [SHOE MILL](https://www.shopwashingtonsquare.com/Map#/profile?location=869398) | 1F 西廊 | 21.3 | — | 图估 | 品牌 · 排字 |
| [Pottery Barn](https://www.shopwashingtonsquare.com/Map#/profile?location=869006) | 1F 西廊 | 21.3 | 14.4 | [961742909](https://www.openstreetmap.org/way/961742909) | 品牌 · 排字 |
| [Williams Sonoma](https://www.shopwashingtonsquare.com/Map#/profile?location=15914) | 1F 西廊 | 14.8 | 21.2 | [961742908](https://www.openstreetmap.org/way/961742908) | 品牌 · 排字 |
| [Kay Jewelers](https://www.shopwashingtonsquare.com/Map#/profile?location=16471) | 1F 西廊 | 7.7 | 19.3 | [962749436](https://www.openstreetmap.org/way/962749436) | 品牌 · 排字 |
| [CHICO'S](https://www.shopwashingtonsquare.com/Map#/profile?location=16465) | 1F 西廊 | 22.5 | — | [962749437](https://www.openstreetmap.org/way/962749437) | 品牌 · 排字 |
| [Soma Intimates](https://www.shopwashingtonsquare.com/Map#/profile?location=874188) | 1F 西廊 | 12.9 | — | [962749438](https://www.openstreetmap.org/way/962749438) | 品牌 · 排字 |
| [Free People](https://www.shopwashingtonsquare.com/Map#/profile?location=876207) | 1F 西廊 | 14.4 | — | [962749439](https://www.openstreetmap.org/way/962749439) | 品牌 · 排字 |
| [Sunglass Hut](https://www.shopwashingtonsquare.com/Map#/profile?location=825512) | 1F 西廊 | 6.3 | — | [962749440](https://www.openstreetmap.org/way/962749440) | 品牌 · 图形 |
| [Indochino](https://www.shopwashingtonsquare.com/Map#/profile?location=766799) | 1F 西廊 | 9.4 | — | [962749441](https://www.openstreetmap.org/way/962749441) | 品牌 · 排字 |
| [lululemon](https://www.shopwashingtonsquare.com/Map#/profile?location=874202) | 1F 西廊 | 12.3 | 32.7 | [962749442](https://www.openstreetmap.org/way/962749442) | 品牌 · 图形 |
| [See's Candies](https://www.shopwashingtonsquare.com/Map#/profile?location=361162) | 1F 西门通道 | 9.4 | — | 图估 | 品牌 · 排字 |
| [Nespresso](https://www.shopwashingtonsquare.com/Map#/profile?location=600771) | 1F 西门通道 | 15.0 | 9.4 | 图估 | 品牌 · 排字 |
| [Mejuri](https://www.shopwashingtonsquare.com/Map#/profile?location=864964) | 1F 北翼 | 6.3 | 4.4 | 图估 | 品牌 · 排字 |
| [Janelle James Boutique](https://www.shopwashingtonsquare.com/Map#/profile?location=874190) | 1F 北翼 | 6.2 | — | 图估 | 品牌 · 排字 |
| [Psycho Bunny](https://www.shopwashingtonsquare.com/Map#/profile?location=874218) | 1F 北翼 | 6.5 | — | 图估 | 品牌 · 图形 |
| [ATHLETA](https://www.shopwashingtonsquare.com/Map#/profile?location=260295) | 1F 北翼 | 9.2 | — | 图估 | 品牌 · 排字 |
| [H&M](https://www.shopwashingtonsquare.com/Map#/profile?location=67507) | 1F 北翼 | 21.3 | — | 图估 | 品牌 · 图形 |
| [PINK](https://www.shopwashingtonsquare.com/Map#/profile?location=594954) | 1F 北翼 | 12.1 | — | 图估 | 品牌 · 图形 |
| [L'OCCITANE](https://www.shopwashingtonsquare.com/Map#/profile?location=874176) | 1F 北翼 | 4.5 | — | 图估 | 品牌 · 排字 |
| [Ben Bridge Jeweler](https://www.shopwashingtonsquare.com/Map#/profile?location=413445) | 1F 北翼 | 7.6 | 26.2 | 图估 | 品牌 · 排字 |
| [The Jeweler](https://www.shopwashingtonsquare.com/Map#/profile?location=871397) | 1F 西北廊 | 4.6 | — | 图估 | 待核 · 排字 |
| [at&t](https://www.shopwashingtonsquare.com/Map#/profile?location=866182) | 1F 西北廊 | 12.5 | — | 图估 | 品牌 · 图形 |

## 中岛

| 商户及地图 | 模型位置 | 正面 m | 进深 m | 依据 | 字标 |
| --- | --- | ---: | ---: | --- | --- |
| [Boom Crêpes](https://www.shopwashingtonsquare.com/Map#/profile?location=680937) | 1F 西廊 | 4.9 | 2.4 | 点位 | 品牌 · 排字 |
| [STARBUCKS COFFEE](https://www.shopwashingtonsquare.com/Map#/profile?location=874196) | 1F 西门通道 | 6.0 | 2.6 | 点位 | 品牌 · 图形 |
| [Ocemiam](https://www.shopwashingtonsquare.com/Map#/profile?location=878077) | 1F 西门通道 | 5.9 | 2.6 | 点位 | 待核 · 排字 |
| [Wetzel's Pretzels](https://www.shopwashingtonsquare.com/Map#/profile?location=716385) | 1F 西门通道 | 2.9 | 2.9 | 点位 | 品牌 · 排字 |
| [POP MART MPA](https://www.shopwashingtonsquare.com/Map#/profile?location=880073) | 1F 西廊 | 1.7 | 1.1 | 点位 | 待核 · 图形 |
| [Banter by Piercing Pagoda](https://www.shopwashingtonsquare.com/Map#/profile?location=871522) | 1F 西廊 | 4.6 | 3.0 | 点位 | 品牌 · 排字 |
| [Cutco Cutlery](https://www.shopwashingtonsquare.com/Map#/profile?location=879532) | 1F 西廊 | 6.0 | 2.7 | 点位 | 品牌 · 图形 |
| [M&L Jewelry](https://www.shopwashingtonsquare.com/Map#/profile?location=874588) | 1F 西北廊 | 3.1 | 2.5 | 点位 | 待核 · 排字 |
| [Artesanias La AutenticaPDX](https://www.shopwashingtonsquare.com/Map#/profile?location=865171) | 1F 北翼 | 2.8 | 2.3 | 点位 | 品牌 · 排字 |
| [Bobadochi](https://www.shopwashingtonsquare.com/Map#/profile?location=876481) | 1F 北翼 | 3.3 | 2.8 | 点位 | 品牌 · 图形 |
| [Go! Calendars Go! Games](https://www.shopwashingtonsquare.com/Map#/profile?location=878094) | 1F 西北廊 | 3.3 | 2.6 | 点位 | 品牌 · 图形 |
| [Ginko Handmade Flowers](https://www.shopwashingtonsquare.com/Map#/profile?location=876672) | 1F 西北廊 | 2.6 | 1.6 | 点位 | 待核 · 排字 |
| [Cellairis](https://www.shopwashingtonsquare.com/Map#/profile?location=636474) | 1F 西北廊 | 2.9 | 2.5 | 点位 | 品牌 · 图形 |
| [Bobbie Marie Jewelry](https://www.shopwashingtonsquare.com/Map#/profile?location=874224) | 1F 北翼 | 3.2 | 2.5 | 点位 | 品牌 · 排字 |
| [See's Candies](https://www.shopwashingtonsquare.com/Map#/profile?location=879536) | 1F 北翼 | 4.3 | 2.7 | 点位 | 品牌 · 排字 |
| [Arabia Essence](https://www.shopwashingtonsquare.com/Map#/profile?location=877686) | 1F 北翼 | 3.3 | 2.5 | 点位 | 待核 · 排字 |
| [CellCare](https://www.shopwashingtonsquare.com/Map#/profile?location=868286) | 1F 北翼 | 3.1 | 2.7 | 点位 | 待核 · 排字 |
| [Olive Grove](https://www.shopwashingtonsquare.com/Map#/profile?location=879635) | 1F 北翼 | 3.0 | 2.7 | 点位 | 待核 · 排字 |
| [LA Dolce Bonbon](https://www.shopwashingtonsquare.com/Map#/profile?location=877088) | 1F 北翼 | 2.9 | 2.7 | 点位 | 待核 · 排字 |
| [Five Sister Flower Company](https://www.shopwashingtonsquare.com/Map#/profile?location=872429) | 1F 北翼 | 2.8 | 2.3 | 点位 | 待核 · 排字 |
| [North Pole Ornaments](https://www.shopwashingtonsquare.com/Map#/profile?location=879530) | 1F 南翼 | 3.5 | 2.6 | 点位 | 待核 · 排字 |
| [Superfeet Worldwide](https://www.shopwashingtonsquare.com/Map#/profile?location=879528) | 1F 南翼 | 5.1 | 4.9 | 点位 | 待核 · 排字 |
| [Peloton](https://www.shopwashingtonsquare.com/Map#/profile?location=877154) | 1F 南翼 | 5.1 | 4.9 | 点位 | 品牌 · 图形 |
| [POP MART MPA](https://www.shopwashingtonsquare.com/Map#/profile?location=879585) | 1F 南翼 | 1.7 | 1.1 | 点位 | 待核 · 图形 |
| [3D Crystals](https://www.shopwashingtonsquare.com/Map#/profile?location=879525) | 1F 南翼 | 3.4 | 2.4 | 点位 | 待核 · 排字 |
| [PDX Fun Box](https://www.shopwashingtonsquare.com/Map#/profile?location=878155) | 1F 东北廊 | 2.1 | 1.6 | 点位 | 待核 · 排字 |
| [Plush Dolls Boutique](https://www.shopwashingtonsquare.com/Map#/profile?location=868852) | 1F 东北廊 | 3.5 | 2.1 | 点位 | 待核 · 排字 |
| [North Pole 3D Printing](https://www.shopwashingtonsquare.com/Map#/profile?location=876891) | 1F 东北廊 | 3.1 | 2.4 | 点位 | 待核 · 排字 |
| [Mike Bennett Studios](https://www.shopwashingtonsquare.com/Map#/profile?location=878526) | 1F 东北廊 | 2.5 | 2.1 | 点位 | 待核 · 排字 |
| [Hickory Farms](https://www.shopwashingtonsquare.com/Map#/profile?location=879224) | 1F 东北廊 | 2.5 | 2.1 | 点位 | 品牌 · 图形 |
| [Joyful Junction](https://www.shopwashingtonsquare.com/Map#/profile?location=876630) | 1F 东北廊 | 2.5 | 2.1 | 点位 | 待核 · 排字 |
| [West Coast Custom](https://www.shopwashingtonsquare.com/Map#/profile?location=878074) | 1F 东北廊 | 2.5 | 2.1 | 点位 | 待核 · 排字 |
| [Red Zone](https://www.shopwashingtonsquare.com/Map#/profile?location=879534) | 1F 东北廊 | 3.0 | 2.5 | 点位 | 待核 · 排字 |
| [Belle Brows & Beauty](https://www.shopwashingtonsquare.com/Map#/profile?location=851003) | 1F 东北廊 | 4.1 | 2.5 | 点位 | 品牌 · 排字 |

## 主力店入口

| 商户及地图 | 廊道 | 开口估宽 m | 状态 |
| --- | --- | ---: | --- |
| [macy’s](https://www.shopwashingtonsquare.com/Map#/profile?location=874228) | 北翼 | 20.0 | 门厅展示 |
| [DICK’S](https://www.shopwashingtonsquare.com/Map#/profile?location=880040) | 东北廊 | 28.4 | 门厅展示 |
| [JCPenney](https://www.shopwashingtonsquare.com/Map#/profile?location=101420) | 东北廊 | 28.5 | 门厅展示 |
| [NORDSTROM](https://www.shopwashingtonsquare.com/Map#/profile?location=874184) | 南廊 · Ebar | 14.8 | 门厅展示 |
| [NORDSTROM](https://www.shopwashingtonsquare.com/Map#/profile?location=874184) | 西廊 | 17.0 | 门厅展示 |

## 二楼装修区旧编号

以下编号仅用于识别收藏的旧网址，统一转到 `#food` 对应的围挡外侧。场景不生成这些柜台、招牌、陈列、座位或商户互动。无从核实整区复业日期。

| 旧地图位置卡 | 历史楼层 |
| --- | --- |
| [Sarku Japan](https://www.shopwashingtonsquare.com/Map#/profile?location=19534) | 2F |
| [Stripes](https://www.shopwashingtonsquare.com/Map#/profile?location=874214) | 2F★ |
| [Mango Thai](https://www.shopwashingtonsquare.com/Map#/profile?location=877653) | 2F |
| [Braganza Tea](https://www.shopwashingtonsquare.com/Map#/profile?location=113805) | 2F |
| [Sbarro, the Original New York Pizza](https://www.shopwashingtonsquare.com/Map#/profile?location=865064) | 2F |
| [PANDA EXPRESS](https://www.shopwashingtonsquare.com/Map#/profile?location=19575) | 2F |
| [IJ Sushi Burrito](https://www.shopwashingtonsquare.com/Map#/profile?location=874172) | 2F★ |
| [Charleys Philly Steaks](https://www.shopwashingtonsquare.com/Map#/profile?location=473622) | 2F |
| [Joe Browns Carmel Corn](https://www.shopwashingtonsquare.com/Map#/profile?location=879004) | 2F★ |
| [Cute Lil Shop](https://www.shopwashingtonsquare.com/Map#/profile?location=874186) | 2F★ |
| [Just Cozy](https://www.shopwashingtonsquare.com/Map#/profile?location=878286) | 2F★ |

## 单独处理的目录项目

| 商户及目录记录 | 处理 |
| --- | --- |
| [Nordstrom Marketplace Cafe](https://www.shopwashingtonsquare.com/Directory/Details/334017) | 主力店内，未开放 |
| [WELLS FARGO](https://www.shopwashingtonsquare.com/Directory/Details/753139) | 商场外围建筑 |
| [JCPenney Portrait Studio](https://www.shopwashingtonsquare.com/Directory/Details/874401) | 主力店内服务 |
| [Nordstrom Ebar](https://www.shopwashingtonsquare.com/Directory/Details/874403) | 并入 Nordstrom 南门内左侧 |
| [Cinnabon](https://www.shopwashingtonsquare.com/Directory/Details/875227) | 与联合柜台 877237 对照 |
| [DICK'S Sporting Goods](https://www.shopwashingtonsquare.com/Directory/Details/877085) | 保留改建状态，营业点采用 880040 |
| [Washington Square Retail Owner, LLC](https://www.shopwashingtonsquare.com/Directory/Details/877468) | 业主信息 |
| [JCPenney Salon](https://www.shopwashingtonsquare.com/Directory/Details/878716) | 主力店内服务 |
| [Tri Met](https://www.shopwashingtonsquare.com/Directory/Details/880036) | 外围公交设施 |
| [EMBASSY SUITES](https://www.shopwashingtonsquare.com/Directory/Details/880038) | 外围酒店 |
