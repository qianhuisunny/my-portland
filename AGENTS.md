# Portland Retro 项目工作规范

适用于整个仓库。后续会话在开始工作前读取本文件。用户当次明确要求优先。用中文简短汇报结果、验证情况和阻碍。

## 每个开发会话独立使用 Git worktree

1. 编辑任何文件前（包括文档），检查 `git status -sb`、`git worktree list` 和 `git fetch origin` 的结果。主目录保留在 `main`，禁止在上面编辑、提交、合并开发分支或直接推送到 `main`。
2. 每个新会话从最新 `origin/main` 创建独立分支和 worktree。将下方的 `<任务名-会话短ID>` 换成唯一标识。已有本会话专属工作树时继续使用它。不要复用其他会话的目录、分支或共享的 `codex/develop`。

   ```sh
   name="<任务名-会话短ID>"
   dir="$HOME/.codex/worktrees/$name/my-portland"
   git worktree add --no-track -b "codex/$name" "$dir" origin/main &&
   cd "$dir" &&
   git status -sb
   ```

3. 创建成功后用 `attach_worktree` 将绝对路径关联到当前 Codex 会话。确认当前目录与分支匹配后，所有编辑、安装、测试和提交都在这个工作树内完成。若创建失败或名称冲突，先解决问题，禁止回退到主目录开发。不要清理或覆盖其他会话的改动。
4. 新工作树运行 `npm ci`。并行预览使用空闲端口，例如 `npm run dev -- --port 5180 --strictPort`。

## 提交、CI 与发布

- 提交前运行 `npm run check`（生产构建、地图和资源路径测试）。只暂存本任务的文件，用 `git diff --cached` 和 `git diff --cached --check` 复核。公开仓库禁止提交私人照片、参考素材、密钥及本机配置。
- 用 `git push -u origin HEAD` 推送当前会话分支，向 `main` 发起 PR，默认草稿。仅推送会话分支不会触发部署。以 [Pages 工作流](.github/workflows/pages.yml) 为准。
- PR 自动运行 `check`，不发布。检查失败在原会话分支修复并重新推送。检查通过后经 PR 合并到 `main`，不得绕过检查。
- 合并后 GitHub Actions 重新执行 `check`，成功后由 `deploy` 发布同一份 `dist/` 到 [GitHub Pages](https://qianhuisunny.github.io/my-portland/)。手动运行工作流也只有选择 `main` 才会发布。发布后核对 [Actions 记录](https://github.com/qianhuisunny/my-portland/actions/workflows/pages.yml) 和线上地图。区分 PR 检查通过、已合并和已上线。
- 合并后如需更新主目录，先确认其干净且仍在 `main`，仅用 `git fetch origin` 和 `git merge --ff-only origin/main` 同步。遇到分叉或未提交改动时保留现场。

## 产品与技术

- 制作打开网址即可探索的 3D 城市旅行指南。使用 React、Vite、Three.js 和 WebGL。首版无需独立游戏引擎、后端或数据库。
- 支持桌面键鼠移动、自由视角、手机触控及店铺互动。进度保存在 localStorage。
- Blender Python API 通过命令行制作可复现的资产，保留 .blend 和生成脚本。无需 Blender MCP。Three.js 负责实时渲染、交互和动画。

## 街区共用验收要求

- 新街区开工前读 [街区交接单](docs/neighborhood-brief.md)。沿用当前街道与植被精度，优先核对真实商户、招牌、朝向、门面顺序和橱窗。记录已核对和估算内容。
- 步行默认雨后暖光，画面切换仅保留雨后暖光和白模。商业橱窗必须有实际空间、陈列、玻璃与视差，不能只用贴图。
- 新街区按区域隔离数据与入口，保留共享原点与尺度，禁止用新区域覆盖现有地图。

## 开发顺序

1. 先复用已有单店工程做样板。检查实际文件和本机工具，缺失时说明缺口，不假定其他会话的成果已在本仓库。可并行准备地图资料。
2. 固定相机、构图和曝光，对比原网页、Cycles 离线参考、烘焙后网页三版。验证画质、加载和运行性能，再确定共享材质、光照和导出规范，批量制作。
3. 制作 Beaverton Old Town、Canyon Place 和连接道路的 1:1 白模。先验证步行路线和尺度，再批量生成背景、精制商业街、逐店接入，最后做移动端验收。

## 地图与资产

- 1 单位 = 1 米。记录地理数据来源、许可、日期、坐标系、共享原点、轴向和导出变换。依据 GIS、可用航拍、广场平面图及用户照片校准。截图仅作参考。标注估算值，不虚构测量结果。
- 保留道路角度、铁路、建筑占地、门面顺序、出入口、停车位与绿化岛。以路口误差 1–2 米、重点建筑轮廓约 1 米、重点入口约 0.5 米为目标，仅在有依据时报告实测误差。
- S 级互动店做精细内外饰、碰撞、进出、推荐内容及约定的点餐等交互。A 级地标和集市模块化精制、局部互动。B 级如 Petco 只做准确外壳、招牌、门窗和碰撞。C 级远景批量生成。简化细节时保留地理位置和尺度。
- S 级商店按[片区收藏清单](assets/shops/README.md)制作。在 `assets/shops/<district>/favorites.json` 登记用户选定的门店。开工前运行 `npm run shops -- --next` 核对顺序和认领状态。一次领一家。可并行，每家由独立 agent 在独立分支和工作树制作。名称使用 `shop-<district>-<slug>-<会话短ID>`。已有开间或地点手记不能作为 S 级入选依据。
- world/ 按区域分块，网页交互放 `web/shops/<district>/<slug>/`。单店在 `assets/shops/<district>/<slug>/` 独立维护 source.blend、build.py、exterior.glb、interior.glb、textures/、lightmaps/、references/ 和 interactions.json。公共资源放 shared-assets/，网页代码放 web/。私人参考照片不随网站发布。

## 每次迭代

1. Draft 用网页快速调整比例、布局和交互。Preview 用低采样 Cycles 或测试烘焙检查倒角、材质粗糙度、纹理比例、反射和灯光。定稿后才进入 Production，只重烘受影响的资产。
2. 静态场景用 Cycles 烘焙间接漫反射等光照，使用独立无重叠 UV。导出 GLB 和光照贴图，在 Three.js 显式绑定并核对 UV 通道、色彩空间、曝光和色调映射。避免重复照明。动态物体、视角相关反射与必要阴影实时处理。
3. 按距离加载街区，室内按需加载和释放。复用模型与材质，按实测需要使用实例化、LOD 和 KTX2 压缩。
4. 以浏览器实际画面验收。检查漏光、接缝、材质、碰撞、进出店和互动，记录测试设备、分辨率、加载量、加载时间和帧率。未测试项明确标注，离线渲染图不能代替网页验收。

## 每次交付都自动录制 Walk-through

- 每完成一项地图、街区、建筑、店铺、交互或视觉改动，交付前主动录一条对应当前版本的实机漫步视频。无需等用户另行提醒。镜头优先展示本次改动的区域，验收后若画面又有调整，重新录制。
- 成片 90–120 秒，默认 108 秒。使用浏览器里的实际 WebGL 场景和雨后暖光，保留原画幅比例和清晰度，满屏无黑边。取游戏画布，避免录入桌面、浏览器栏、通知、录屏框、调试信息和加载过程。不要拉伸画面或用静帧推拉冒充行走。
- 以行人视高和自然步速接近主体，先看完整建筑，再慢下来抬头看屋顶、招牌或连桥，低头看入口和橱窗，左右转头查看两侧。沿立面横移看陈列视差，沿街转弯探索相邻路口与街区，换角度回望主体。转头平稳，给细节留时间，避开碰撞、长时间遮挡、原地机械摇头和全程直走。远隔地点可分段剪接。
- 在本次工作树运行 `npm run walkthrough -- downtown --preview` 先看取景，再运行 `npm run walkthrough -- downtown` 生成视频。此路线只适用于 Downtown。其他区域需按本次主体制作对应镜头，适配其场景入口或直接录制该区域的游戏画布，不能用旧片或 Downtown 代替。工具依赖本机 Chrome、FFmpeg 和 ffprobe。
- 验证时长、分辨率和帧率，抽看开头、中段、转角、主体与结尾，检查黑帧、卡顿、穿模和视野。录屏放在本工作树已忽略的 `references/walkthroughs/`，按区域、版本、时间区分，不覆盖历史版本，不提交或上传到公开仓库。汇报时给用户可播放的本地链接、时长和未测项。遇到阻碍说明具体原因。
