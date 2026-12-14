# Choban Lane · Coffee.Cup

这是咖啡亭附近的独立街景。与 Beaverton 老城共用米制坐标。SW 116th 与 Choban 交点比已有步行范围北界还往北约 2.30 公里，中间的道路尚未接通。

## 位置和轴向

[site.js](site.js) 保存取样点和可逆变换。按项目既有 WGS84 局部近似，X = (经度 + 122.807) × 78180，Z = (45.486 − 纬度) × 111140。1 单位为 1 米。共享 X 向东，Z 向南，Y 向上。窗口中心在地面的投影估定为共享 (883, −3329)。本场景 x 向南、z 向东、y 向上，故 X = 883 + z，Z = −3329 + x，反向 x = Z + 3329，z = X − 883。Blender 单体按本地 (x, −z, y) 制作，导出 glTF 后使用 Y 向上。

| 位置 | 项目共享 (X, Z) 米 | 依据 |
| --- | --- | --- |
| SW Choban Lane 与 SW 116th Ave 交点 | (909.08, −3296.18) | OSM 道路中心线相交 |
| Si Señor | 约 (870.95, −3367.00) | OSM 四角均值，建筑用朝向近似的矩形 |
| Life Time | 116th 东侧 | OSM 建筑所处街侧，远景体量和字标位置估算 |
| Coffee.Cup | (883, −3329) | 按门牌、邻店及停车场关系估算，未核实独立建筑轮廓及朝向 |

## 来源与限制

- 2026-12-13 查阅 [OpenStreetMap 数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.803,45.509,-122.790,45.522)，© OpenStreetMap contributors，[ODbL 1.0](https://www.openstreetmap.org/copyright)。选取 [Choban Lane](https://www.openstreetmap.org/way/5391664) 和 SW 116th 的[南段](https://www.openstreetmap.org/way/1207331899)、[中段](https://www.openstreetmap.org/way/1180637186)、[北段](https://www.openstreetmap.org/way/1207331898) 部分节点。[Si Señor](https://www.openstreetmap.org/way/324428809) 和 [Life Time](https://www.openstreetmap.org/way/1115836922) 用于定位。
- [Cedar Mill News](https://cedarmillnews.com/article/1221-road-news-december-2021/) 说明 SW 116th 在两家店之间。[Restaurantji](https://www.restaurantji.com/or/portland/coffee-cup-2/) 记录咖啡亭门牌 11525 SW Choban Ln、得来速、贝果和白巧克力覆盆子司康。OSM 对 Si Señor 的街名标注为 Barnes Road，因此没有把餐馆建筑当成咖啡亭的坐标。
- 路宽、坡度、窗面、店招样式、停车位和汽车、绿化、路灯、背景建筑及营业场景均为表现性估算。场地采用平地。店名用文字绘制。没有使用商家照片或地图瓦片作纹理。没有现场测量依据，暂无法给出入口、建筑和道路的实测误差。
