# Tigard Old Town · Symposium Coffee

[街景](../../web/tigard/street.js)以 12345 SW Main St 为中心。主店及相连的商会由[单店资产](../../assets/shops/tigard/symposium-coffee-main-street/)绘制。此处保留真北和全城共用尺度，当前是独立步行片区，尚未打通到 Beaverton 的街道。

## 坐标

1 单位为 1 米。项目采用以 WGS84 (45.486° N, 122.807° W) 为原点的局部近似，X 向东，Z 向南，Y 向上。X = (经度 + 122.807) × 78180，Z = (45.486 − 纬度) × 111140。

[site.js](site.js) 的 `origin` 取建筑 456654794 临街边中点，约 45.4307315° N、122.7712487° W。面向咖啡店时 x 向右，z 朝街外，y 向上。Blender 局部坐标 (x, d, h) 导出 glTF 后为 (x, h, −d)。`toMap` 和 `toLocal` 采用下列变换。

```text
c = 0.560156273    s = 0.828386956
X = 2795.036634 + c·x + s·z
Z = 6142.535533 − s·x + c·z
x = c·(X − 2795.036634) − s·(Z − 6142.535533)
z = s·(X − 2795.036634) + c·(Z − 6142.535533)
```

| 控制点 | 局部 (x, z) 米 | 共享 (X, Z) 米 |
| --- | --- | --- |
| 店前人行道 way 1476064393 | 0.12, 2.88 | 2797.49, 6144.05 |
| Main 与 Tigard 路口 node 38761318 | −19.74, 7.29 | 2790.02, 6162.97 |
| Mobius 标记 node 4529091016 | 16.27, 5.36 | 2808.59, 6132.06 |
| Main 近侧车道与铁轨 node 38787595 | 28.47, 14.49 | 2822.99, 6127.07 |
| 同侧第二处平交 node 38750233 | 34.39, 16.03 | 2827.58, 6123.03 |

## 核对依据

- 2026-12-13 查阅 [OpenStreetMap 本区数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.775,45.428,-122.767,45.434)，© OpenStreetMap contributors，[ODbL 1.0](https://www.openstreetmap.org/copyright)。site.js 为局部摘录和坐标转换，保留 way 和 node 编号，平面坐标取到厘米仅为存储精度。Main 的[近侧](https://www.openstreetmap.org/way/598854258)和[对向](https://www.openstreetmap.org/way/106601641)分开处理。近侧店前一段与立面相差约 13.3°。步道、路口斑马线、轨道、OR 99W 桥、停车场与相邻建筑按地图轮廓定位。
- [Tigard 市公园目录](https://www.tigard-or.gov/Home/Components/FacilityDirectory/FacilityDirectory/208/183)确认 Rotary Plaza 的门牌、座椅、解说牌及连接步道。[市府照片](https://www.tigard-or.gov/home/showpublishedimage/5491/638121611106800000)和[本地报道](https://tigardlife.com/local-news/tigard-rotary-clubs-come-together-to-add-chimes-to-rotary-plaza-clock-seek-input-from-community-and-local-business/)用于核对齿轮钟与室外座位。OSM 1476247122 标记的是大片混凝土步行区，只在靠店一端布置露台。971267275 是相邻的 [Tigard Heritage Trail](https://www.tigard-or.gov/your-government/departments/public-works/parks-recreation/trails/heritage-trail)。
- [Tigardville Station 官网](https://tigardvillestation.com/)和[诊所官网](https://tigardchiropracticclinic.com/contact/)分别核对 12370、12405 SW Main St。12386 的 Café Allegro 名称采用 OSM 354091730，营业状态待核实。街对面 12380 及其他未核实店面留空。邻店作为街景展示，不开放室内游览。

## 估算范围

共享原点保留在整段立面中点。按[门面照](https://www.yelp.com/biz_photos/symposium-coffee-tigard-tigard?select=XOYEc3fMA7R2vVZS48YnwA)估算，木框单门中心在原点右侧约 0.34 米，木台沿左侧转角延伸。2026-12-14 对照的室内外资料见[单店说明](../../assets/shops/tigard/symposium-coffee-main-street/README.md)。街景采用平地。人行道宽度、绿化岛边缘、铺装、树篱、停车线与车辆、钟及广场家具的位置、色彩、尺寸均为估算。Mobius 采用 OSM 中的点位，按照片以斜向环体和石座表示。周边建筑保留主要轮廓，楼高优先用 OSM 标签，缺值处估算。门窗、进深、室内陈列、字标与招牌为表现性设计。地图瓦片和商家照片均未打包。未取得实测控制点，不能据此推断真实入口误差或建筑精度。
