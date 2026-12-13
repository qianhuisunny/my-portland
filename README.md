# My Portland

[打开 3D 地图](https://qianhuisunny.github.io/my-portland/) · [构建和发布记录](https://github.com/qianhuisunny/my-portland/actions/workflows/pages.yml)

在浏览器探索 Beaverton Old Town 和 Canyon Place。双击地图选点步行，WASD 移动，拖动转头，Shift 快走，Esc 返回地图。步行模式下可切换 Watson × 1st、Canyon Place 和 MAX Central 三个起点。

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

© OpenStreetMap contributors，2026-12-12 下载，[ODbL](https://www.openstreetmap.org/copyright)。[原始数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.817,45.482,-122.794,45.495) 保存为根目录的 `map.osm`。world 下 JSON 为 ODbL 派生数据。
WGS84 局部近似，原点 45.486 N, 122.807 W，X 东、Y 上、Z 南，单位米。平地，单闭合轮廓拉伸，未处理复合面、立交高差。缺失高度按层数或面积估值，道路按等级和车道估宽。实时半球光和方向光，暖白建筑、灰色路网、绿地和树木。双击地图选点步行，含建筑轮廓碰撞，未制作室内。

## Phase 3 街道模型

运行网页只需要随库提供的 JSON。重新生成数据需要 Python 3.10+ 和 Shapely。重新下载的 OSM 可能与旧快照不同。生成器在写入数据前会检查车位是否重叠。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install shapely==2.1.2
.venv/bin/python world/build.py
npm run check
```

- 道路中心线、建筑轮廓、停车场范围、过街路径、轨道和站台取自 OSM。用路缘点对在道路法向上的间距校准了 6 段路宽。其余路宽依据道路等级、单行标记、车道数与自行车道估算。没有独立测绘验证。
- 楼高优先使用地图记录。缺失时用楼层数乘 3.25 米加 1.1 米估计，再缺失时按占地面积分级。未还原地形、立交、店内空间或车辆运行。
- 人行道按已有步道及道路边缘生成。路缘高差 15 厘米，坡道、标线、2.7 × 5.2 米停车位和绿化岛均为示意。路灯、长椅等结合 OSM 点位和样板街补点，信号灯为静态模型。请勿将模型当作实地导航或无障碍通行依据。
- 开发预览可加 `/?profile` 查看首次绘制提交时间与移动期间的帧率。此次本机桌面内置浏览器抽测，418 × 576 和 868 × 527，DPR 2，持续步行约 60 fps。首次绘制提交约 257 ms（本机开发服务），生产 JS 压缩约 817 kB。未测实体手机或弱网。
