# Coffee.Cup · Choban Lane

[从停车场走向窗口](https://qianhuisunny.github.io/my-portland/web/choban/) · 11525 SW Choban Lane

在地图里选 Coffee.Cup，或用 `#coffee-cup-choban` 打开独立街区。用 WASD、方向键或触屏摇杆步行，拖动转头。按 E 或点「去取餐窗」，按 1 或 2 选择烤贝果和白巧覆盆子司康。店员递出托盘后按 E 品尝，吃完可换一种。Esc 离开取餐窗，B 切换白模。最后一次选择会留在本机，不产生真实订单。

- [门店记录](https://www.restaurantji.com/or/portland/coffee-cup-2/)与 [LocalBean](https://www.localbean.com/shop/coffeecup-portland-oregon) 核对地址和得来速形式。前者有贝果和白巧克力覆盆子司康的记录。2026-12-13 查阅。点心造型、绿白配色、咖啡亭和人物均为原创，柜台布置、取餐方向和比例为估算。
- [街区地图说明](../../../../world/choban/README.md) 记录 OSM 依据、共享原点和实际地图范围。暂未制作通往老城的连接道路。交互限制在顾客一侧，能走到窗前和绕行观察，后厨仅供观看。
- 使用 bpy 4.3 在项目根目录运行 `SAMPLES=4 python3.11 assets/shops/beaverton/coffee-cup-choban/build.py`。Blender x 向右，y 向店内，z 向上。导出外壳、工作区 GLB、512² Cycles 光照贴图和本地打包源文件。大面 84 个 UV 岛，通过 sRGB 贴图绑定 TEXCOORD_1，关闭 flipY 和 mipmaps。店员、展示柜和点心由 [counter.js](../../../../web/shops/beaverton/coffee-cup-choban/counter.js) 生成。
- 本地 Chromium 151、Apple M2，1080 × 665 桌面与 390 × 844 触屏模拟完成走近、两种点心、试吃、离开、白模和回访验证。媒体文件合计约 2.02 MB。开发版直达页加载事件约 1.54 秒，取餐时采样约 60 fps。未验收实体手机。
