# Yuzu · Canyon Square

桌面入口为 `#yuzu` 或 `#shop-yuzu`。找 H 号玻璃门上的金字，按 E 或点「进店」。女店主在左前方迎客，沿左桌右吧台之间的小道进去，向右看公公提面、舀汤。可在吧台点酱油拉面并尝一口。Esc 可打断引路，店内也能自由步行或离店。切换中英文会保留当前位置和点餐进度。

## 实景依据

2026-12-14 查阅以下公开资料。照片只用于核对，模型和纹样由代码生成。

- [店铺记录](https://www.pdxmonthly.com/businesses/yuzu)对应 Beaverton 的 4130 SW 117th Ave，H 号铺。[Willamette Week 的文字记录](https://www.wweek.com/restaurants/2018/12/04/yuzu/)和 [Yelp 2023 年门照](https://www.yelp.com/biz_photos/yuzu-beaverton?select=dRAHD0CKJk9p_zd8HTM9QQ&tab=outside)显示，门上是小幅金色 YUZU 字样，黑框落地玻璃前没有大店招。[Yelp 2017 年广角照片](https://www.yelp.com/biz_photos/yuzu-beaverton?select=rDBSAEnImrgz0Cj56WkvXQ&tab=outside)给出入口与右邻 Dede’s、商场檐口和红色瓷砖带的关系。
- [Google Maps 2026 年 9 月全景照](https://maps.app.goo.gl/ih7pRLrvFs1mvHxK6)和[同月厨房近照](https://maps.app.goo.gl/m1EBvWVr5GHbKNtJ8)显示，从门朝里看，左侧是棕色桌椅，右侧是带折角的双层浅木吧台和开放厨房。厨房上方有灰蓝色菱纹布帘、不锈钢排烟罩、空调和暖黄筒灯，吧台边摆有保温瓶和招财猫。[Yelp 2024 年 2 月近照](https://www.yelp.com/biz_photos/yuzu-beaverton?select=GvZGLRmCCVtRQQt-4Tse-Q)可交叉核对吧台端头、窗边长凳和卷帘。场景选用白天卷帘收起的状态。
- [仓库地图说明](../../../../docs/beaverton.md)记录共享底图来源。沿用 OpenStreetMap © contributors（ODbL）建筑 1082460734 第 0 边，门面中点 (773.16, −473.625)，开间约 8.73 米，朝西。Blender 以米计，面对店面时 +x 向右、+y 向店内、+z 向上。导出 Three.js 时映射为 (x,z,−y)，再依 `front` 旋转到地图坐标。

## 估算和互动

- 门位取底图边中点。店内尺寸、桌椅数量、后场屏风和设备位置按照片比例估算，视线未覆盖的后场不开放。四张满座餐桌及吧台共 21 位食客，留一处吧台空位给玩家。角色造型、亲属称谓、满座情节与台词采用用户描述和游戏演绎。
- `interactions.json` 的 `layout` 供建模和角色动画共用，`walkways` 表示玩家中心可进入的区域。桌椅、迎宾位、柜台和厨房阻挡玩家。引导先试直线，再经侧过道转到空位。端碗先越过高台，再落在低台。
- 在仓库根目录用装有 bpy 4.3 和 NumPy 的 Python 运行 `SAMPLES=12 python3.11 assets/shops/beaverton/yuzu/build.py`。输出内外 GLB、512 × 512 的 Cycles 漫反射光照图和本地 `source.blend`。108 个大面使用独立无重叠的第二套 UV，运行时以 sRGB 采样。玻璃、灯和金属单独分材质，门、人物和餐食由 Three.js 驱动。室内 24 米内加载、32 米外释放。

## 本地核对

- Apple M2，Chrome 桌面 WebGL，1440 × 900、DPR 1。实际按 E 进门、跟随引导、看厨房、点单、试吃、退出各跑一轮中文和中途切英语。核对了迎客时切换语言、走过玻璃门、沿过道转向厨房和离店。
- 两个 GLB 与光照图合计约 2.66 MB。一次本地开发版冷启动到「进店」可用约 2.54 秒，含共享地图与开发模块的资源传输约 14.74 MB，厨房前 2.4 秒内浏览器动画回调约 30 次/秒。数值随负载变化。未测生产站点和弱网。开发服务器的 `favicon.ico` 返回 404，店铺资源均加载成功。
- `node --test tests/yuzu.test.js tests/restaurant.test.js` 检查共享地图入口、通路与转角、人物动画、碗的高度与出餐顺序、双语文本和 UV 通道。
