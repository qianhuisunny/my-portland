# My Portland

[打开 3D 地图](https://qianhuisunny.github.io/my-portland/) · [构建和发布记录](https://github.com/qianhuisunny/my-portland/actions/workflows/pages.yml)

[从 Pioneer 出发](https://qianhuisunny.github.io/my-portland/web/downtown/) · [PSU 校园](https://qianhuisunny.github.io/my-portland/web/downtown/#psu) · [RiverPlace 码头](https://qianhuisunny.github.io/my-portland/web/downtown/#marina) · [South Waterfront 缆车站](https://qianhuisunny.github.io/my-portland/web/downtown/#tram) · [地图资料与复现](world/downtown/README.md)

[S 级收藏与制作顺序](assets/shops/README.md) · `npm run shops` 查看各片区，`npm run shops -- --next` 查看下一家。

[快乐小羊](https://qianhuisunny.github.io/my-portland/#happy-lamb-hot-pot) · 从 Canyon Place 的柱廊走进大厅，看看第一桌的鸳鸯锅。[门店制作说明](assets/shops/beaverton/happy-lamb-hot-pot/README.md)

[Yuzu](https://qianhuisunny.github.io/my-portland/#yuzu) · 进暖帘跟女店主打招呼，沿过道走到明档，尝一碗酱油拉面。[门店制作说明](assets/shops/beaverton/yuzu/README.md)

[Symposium Coffee](https://qianhuisunny.github.io/my-portland/web/tigard/) · 在 Tigard 老城看咖啡师拉花，坐到窗边喝拿铁。[门店制作说明](assets/shops/tigard/symposium-coffee-main-street/README.md) · [街区资料](world/tigard/README.md)

[Coffee.Cup](https://qianhuisunny.github.io/my-portland/web/choban/) · 在 Life Time 对面的咖啡亭品尝烤贝果和白巧覆盆子司康。[街区说明](world/choban/README.md)

[1st Street Pocha 晚市](https://qianhuisunny.github.io/my-portland/#1st-street-pocha) · 门口按 E 取号，等老板娘叫号，拼桌尝双味炸鸡和奶油辣炒年糕。[门店制作说明](assets/shops/beaverton/1st-street-pocha/README.md)

[走进 Lionheart Coffee](https://qianhuisunny.github.io/my-portland/#lionheart) · 靠近店门或按 E 进店，点咖啡、取杯，选窗边或吧台坐下。按 E 或点屏幕提示喝一口，Esc 起身。详见[照片依据和复现方法](assets/shops/beaverton/lionheart/README.md)。

从 [City Library](https://qianhuisunny.github.io/my-portland/#library) 选「沿线漫步」，走约 2.96 公里，穿过市立公园、农贸市场、[Watson × 1st](https://qianhuisunny.github.io/my-portland/#watson)、Broadway、餐车区、[MAX Central](https://qianhuisunny.github.io/my-portland/#max)、The Reser、换乘中心，最后到 [Canyon Place](https://qianhuisunny.github.io/my-portland/#plaza)。从 [Petco](https://qianhuisunny.github.io/my-portland/#petco) 可以反向走。路线为游戏内设计。

- 双击地图选点或在「探索街区」选择步行起点。WASD 步行，拖动转头，Shift 快走，Esc 返回。触屏使用左下角摇杆。手动移动会接管自动漫步。
- 点带 ⓘ 的地名或按 E 阅读地点手记。走近商店，对准橱窗按 E 或点店名查看地址并记录发现。试试 [Lionheart](https://qianhuisunny.github.io/my-portland/#shop-lionheart-coffee-company) 和 [Clockwork Rose](https://qianhuisunny.github.io/my-portland/#shop-clockwork-rose-tea-emporium)。浏览器在本地保存到访记录。P 预览相机照片，H 收起界面，B 在场景与地理白模间切换。步行默认雨后暖光，V 切换附近机位。
- [场景研究、估算边界、重建和验收](docs/beaverton.md)

[新街区共用要求](docs/neighborhood-brief.md)

## 本地开发

使用 Node.js 24 和 npm。在新检出目录执行一次 `npm ci`，再用 `npm run dev` 启动。并行运行时可指定独立端口，例如 `npm run dev -- --port 5180`。

- `npm run check` 构建生产版本并验证地图数据和 Pages 子路径下的资源。
- `npm run preview` 在本地预览已构建的 dist 目录。
- 如需独立文件，构建后执行 `python3 pack.py` 生成 Beaverton.html。

## 分支和发布

主目录保留在 `main`。每个开发会话从最新 `origin/main` 创建独立的 `codex/<任务名-会话短ID>` 分支和 worktree。请按 [AGENTS.md](AGENTS.md) 操作，不直接修改或推送 `main`。

提交并推送开发分支后向 `main` 发起 PR。GitHub Actions 对 PR 执行检查。合并到 `main` 后重新检查并自动发布同一份 dist 产物到 GitHub Pages。也可以在 Actions 页面为 main 手动运行工作流。仅推送开发分支不会发布。

仓库公开。请勿提交私人照片、参考素材、本地配置和密钥。

## 地图数据

道路、轨道、建筑、公共空间等地图要素来自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，2026-12-12 下载。OSM 派生数据按 ODbL 提供。将[原始数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.817,45.482,-122.794,45.495) 保存为仓库根目录的 `map.osm`。新快照可能包含不同的要素及编号。

高程来自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，美国高程数据由 U.S. Geological Survey 提供，详见[来源与署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。WGS84 局部近似，原点 45.486 N、122.807 W，X 东、Y 上、Z 南，单位米。场景包含估算的坡度、建筑高度、店铺外观和临时摊位，仅供游戏探索。
