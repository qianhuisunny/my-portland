# 快乐小羊 · Canyon Place

从地图的快乐小羊或 `#happy-lamb-hot-pot` 进入柱廊。按 E 或点进店，沿过道走到红白鸳鸯锅前，再按 E 离开。可随时用键鼠或触屏接管，Esc 取消行走或出店。这里只做短暂停留，暂不点单。

## 建筑和美术

- 2026-12-13 核对[门店地址](https://happylambhotpot.com/locations/)和[广场资料](https://schnitzerproperties.com/property/canyon-place-shopping-center)。沿用[街区地图](../../../../docs/beaverton.md) OSM 轮廓 317887960 第 4 段、地坪与柱廊。开间约 15.41 米。门洞位置、十桌布局、锅底、陈列和山景壁画为设计估算。
- 使用 Blender 4.3 或配备 bpy 的 Python 3.11。在仓库根目录运行 `SAMPLES=4 python3.11 assets/shops/beaverton/happy-lamb-hot-pot/build.py`。生成独立内外 GLB、本地 source.blend 和 512² Cycles 预览光照图。Blender 米制，x 向右、y 向内、z 向上。转到 Three.js 后向内为 -z，再按门面边旋转、平移。
- 大面使用 UV1（TEXCOORD_1）和 sRGB 漫反射烘焙，运行时不再重复打光。金属和玻璃实时着色。锅上热气由点精灵生成，白模时关闭。距门口 24 米内载入室内，32 米外释放。内外资产与贴图合计约 3.57 MB。

## 浏览器验收

本地 Chromium、Apple M2，开发模式，DPR 1。1100 × 660 桌面和 390 × 844 模拟触屏分别走通进店、看锅、出店、切换白模、前往 Lionheart。首次抽测加载约 4.3 和 6.3 秒，锅前采样 60 和 59 fps。没有实测实体手机、弱网或生产站点。
