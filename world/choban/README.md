# SW Choban Lane · Coffee.Cup

[场地](../../web/choban/street.js)在 Si Señor 停车场北端。面向取餐窗时，左手为餐厅、露台及车队来向，右手为空地，背后隔着东侧车位和 SW 116th Ave 才是 Life Time 的停车场。SW Choban Ln 在场地南端。这里的得来速利用餐厅共用车道。

## 坐标和尺度

[site.js](site.js) 把 WGS84 经纬度投至项目共用米制平面，X = (经度 + 122.807) × 78180 向东，Z = (45.486 − 纬度) × 111140 向南。估算主窗地面投影约为 45.5164701° N、122.7956094° W，换算后为 (890.52, −3386.45)。局部 x 朝北偏东约 4°，z 朝东偏南约 4°，y 向上。Blender (x, d, h) 导出 glTF 后为 (x, h, −d)。三维场景与碰撞均使用 1 单位等于 1 米，前窗位置和角度均为目视估计，保留小数为便于复现。

| 控制点 | 局部 (x, z) 米 |
| --- | ---: |
| Si Señor 东北角 | −4.84, −6.17 |
| 北端停车通道中心线终点 | 1.58, 2.93 |
| 跨 116th 入口中心 | −33.53, 21.47 |
| Choban 与 116th 交点 | −88.75, 24.81 |
| Life Time Work 车库立面南端 | −55.69, 89.89 |
| Life Time 俱乐部立面北端 | −69.07, 90.90 |

## 依据和限制

2026-12-14 核对以下公开资料。图像仅作目视参考，未随项目发布。

- [本区 OpenStreetMap 数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.798,45.513,-122.793,45.519) © OpenStreetMap contributors，许可 [ODbL 1.0](https://www.openstreetmap.org/copyright)。site.js 转换了餐厅轮廓 324428809、车道 292304180 和 1180637185、停车场 487174613 和 487174614、SW Choban Ln 5391664、SW 116th Ave 1207331899 / 1180637186 / 1207331898、SW Barnes Rd 418660718 / 418660733 / 126568657、Life Time 楼体 1115836921 / 1115836922 的临街控制点。
- Portland Metro [2025 年航拍](https://www.arcgis.com/home/item.html?id=a5ca9728822b4a59b5993113c09ff1f7)与[2024 年航拍](https://www.arcgis.com/home/item.html?id=430c1cd95dbf410089a4e739291ec7b5)提供建筑相对关系、车道方向、停车线、草地和南侧林带的目视对照。遵循 [RLIS 条款](https://rlisdiscovery.oregonmetro.gov/pages/terms-of-use)，不分发航拍数据。
- [LocalBean](https://www.localbean.com/shop/coffeecup-portland-oregon)、[Joe Coffee](https://joe.coffee/locations/or/portland/coffee-cup-portland-8cba33c9-d95c-4d7d-b6e7-1f62e1c7d305/)、[地图店照](https://www.google.com/maps/search/?api=1&query=Coffee.Cup+Portland&query_place_id=ChIJG4NrCvAJlVQR0bgrvm3D2fw)交叉核对 11525 SW Choban Ln、相邻餐厅、红色斜檐与遮阳伞、木栏、两个不同高度的亭体、侧门和窗口关系。[Life Time Work](https://work.lifetime.life/locations/or/beaverton.html) 核对 116th 对面园区。

场景为平地。车道和人行道宽度、绿化、灯、停车线、车辆、餐厅露台进深、檐口、建筑高度和远景体块经过简化或估算。为便于步行，从白车到红车之间留出空位。室外边界为 x = −75 至 40、z = −56 至 41，场地检查包含车、障碍物及 0.26 米余量。亭体、台阶和人物由单店交互模块处理。未做现场测绘，不报告入口或轮廓精度。
