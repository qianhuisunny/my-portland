# My Portland

[打开 3D 地图](https://qianhuisunny.github.io/my-portland/) · [构建和发布记录](https://github.com/qianhuisunny/my-portland/actions/workflows/pages.yml)

在浏览器探索 Beaverton Old Town 和 Canyon Place。双击地图选点步行，WASD 移动，拖动转头，Shift 快走，Esc 返回地图。

## 本地开发

使用 Node.js 24 和 npm。在新检出目录执行一次 `npm ci`，再用 `npm run dev` 启动。并行运行时可指定独立端口，例如 `npm run dev -- --port 5180`。

- `npm run check` 构建生产版本并验证地图数据和 Pages 子路径下的资源。
- `npm run preview` 在本地预览已构建的 dist 目录。
- 如需独立文件，构建后执行 `python3 pack.py` 生成 Beaverton.html。

## 分支和发布

主目录保留在 `main`。用 `git worktree list` 查看关联目录。日常开发在独立工作树的 `codex/develop` 分支进行。开始新一轮开发前先 `git fetch origin`，在干净的开发分支上用 `git merge --ff-only origin/main` 同步。若已分叉，先核对未合并的改动。

提交并推送开发分支后向 `main` 发起 PR。GitHub Actions 对 PR 执行检查。合并到 `main` 后重新检查并自动发布同一份 dist 产物到 GitHub Pages。也可以在 Actions 页面为 main 手动运行工作流。仅推送开发分支不会发布。

仓库公开。请勿提交私人照片、参考素材、本地配置和密钥。

## 地图数据

© OpenStreetMap contributors，2026-12-12 下载，[ODbL](https://www.openstreetmap.org/copyright)。[原始数据](https://api.openstreetmap.org/api/0.6/map?bbox=-122.817,45.482,-122.794,45.495) 保存为 map.osm 后运行 python3 world/build.py。world 下 JSON 为 ODbL 派生数据。
WGS84 局部近似，原点 45.486 N, 122.807 W，X 东、Y 上、Z 南，单位米。平地，单闭合轮廓拉伸，未处理复合面、立交高差。缺失高度按层数或面积估值，道路按等级和车道估宽。实时半球光和方向光，暖白建筑、灰色路网、绿地和树木。双击地图选点步行，含建筑轮廓碰撞，未制作室内。
