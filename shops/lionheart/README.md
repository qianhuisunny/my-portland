# Lionheart Coffee Company · Watson

[走到门前](https://qianhuisunny.github.io/my-portland/#lionheart) 后，按 W 穿过自动开启的门，或者按 E 进店。到收银台选咖啡，在糕点柜左侧取杯，走到座位旁坐下。E 也可以沿通道走到下一处。移动或拖动视角可以中断引路。坐下仍可转头，喝三口后起身，也可以中途起身换座。游戏不接受付款或提交真实订单。浏览器只在本机记住上次喝完的咖啡。

## 还原依据

2026-12-13 核对了以下资料。公开包只包含重新建模的几何、烘焙光照和程序化绘制的图案。

- [Lionheart 官网](https://www.lionheartcoffee.com/)与 [Watson 店菜单](https://order.toasttab.com/online/lionheart-coffee-company-sw-watson-4590-sw-watson-ave)用来核实 4590 SW Watson Ave 和三种热咖啡。
- [Scott Edwards Architecture 项目册第 10 页](https://static1.squarespace.com/static/61248908f735b4212d6ed789/t/68279a4361d62c4115f44f80/1747425879157/SEA_Hospitality.pdf#page=10)给出 1,315 平方英尺。参考照片中的弧形木条吧台、黑色高凳、木梁、白色座椅与长桌、背墙长椅和吊灯安排家具。
- [2019 年到店记录](https://ameblo.jp/hanikami-life/entry-12551274886.html)可见砖墙转角、凹入的门、门牌、弧形雨篷、糕点展柜和吧台字标。[店内正面](https://pub-ba1a74be17d7442a9f2541946eb9510e.r2.dev/shops/82b47274-66c7-400a-a671-9fdda9b318ab/3.jpg)与[从糕点柜看向窗边](https://static.where-e.com/United_States/Lionheart-Coffee-Company_d8c0f7b29e65d7873cacea7b9392082f.jpg)补充磨豆机、吊架及转角的相对位置。
- 采用不同时间的公开照片。没有带尺寸的施工图。入口净宽、室内净高、家具尺寸与位置、墙面摆设和灯光均为估算。平面只开放顾客区域，后勤空间封闭。店员、具体商品、插画、重绘字标和游戏取杯动作经过艺术处理。

## 几何与复现

- 以 2026-12-12 项目数据中的 [OSM 建筑 234684385](https://www.openstreetmap.org/way/234684385) 第 6 到 12 条边和[店面 946737443](https://www.openstreetmap.org/way/946737443)为依据。[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。沿用项目的 WGS84 局部近似与原点 45.486° N、122.807° W，X 东、Y 上、Z 南，1 单位为 1 米。
- 局部原点为外墙折角，对应世界 X 76.83、Z −54.48。局部 X 顺 1st 向东，深度向店内，高度向上。Blender 以 (X, 深度, 高度) 建模，导出 GLB 后为 (X, 高度, −深度)，绕 Y 旋转 −atan2(1.57, 10.78)。门槛高于建筑基准 0.26 米。碰撞、目标点、座位和相机在同一局部坐标下计算。
- 在仓库根目录，用安装了 bpy 4.3.0 的 Python 3.11 执行 `python shops/lionheart/build.py`。可用 `SAMPLES=12` 快速预览，默认以 36 样本重烘。生成的 source.blend 含打包光照贴图，保留在本机。游戏加载两个 GLB 和一张 1536² PNG。纹理按程序生成，无需商户照片。
- Cycles 烘焙直接和间接漫反射，不含底色。平面以米为第一套 UV 单位，独立第二套 UV 岛带 4 像素边距。Three.js 在 UV1 绑定 sRGB 光照图并关闭翻转。静态受光面用 MeshBasicMaterial 配合烘焙图，避免再次叠加太阳光。玻璃、柜内陈列、门、店员与杯子使用运行时材质。进入周围 92 米按需请求，离开至 152 米外释放几何、材质和纹理。

## 浏览器验收 · 2026-12-13

Mac14,2，Codex 内置浏览器，Vite 本地服务，992 × 558 CSS 像素，DPR 2。开发面板第一帧约 1.4 秒，不含后续异步加载。GLB 和光照贴图合计约 4.2 MB。进门和转向时看到过 22 至 35 fps，视角稳定后吧台、窗位约 59 至 60 fps。采样期间有多个本机开发任务并行，未测独占环境、低端显卡和手机真机。

实际操作包括 W 步行进店、自动引路、取消后再点单、三种饮品的取杯、三处入座、换座保留杯量、白模切换、喝完起身出店、回访读取上次饮品。窄屏视口也验证了点单、取杯和长桌入座。实拍仅用于校对。没有测绘依据的数值不作实测精度承诺。
