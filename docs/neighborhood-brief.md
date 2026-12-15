# My Portland 街区交接单

目标是让波特兰本地人靠路口、店招和橱窗就能认出自己走到了哪里。交付物是能在浏览器连续步行的街区。以 Beaverton Old Town、The Round 和 Canyon Place 的现有网页为尺度与操作基准，店铺按以下要求升级。

## 两个可独立开始的任务

- **NW 23rd Avenue / Nob Hill**。建议先做 W Burnside 至 NW Lovejoy 的连续主街，沿交叉口走进两侧街巷。观察老宅改商铺、台阶、廊柱、凸窗、低矮花园与现代零售的前后错落。项目目录建议用 `nw23`。
- **N Mississippi Avenue**。建议先做 N Fremont 至 N Skidmore，优先找准独立小店、音乐场所、酒吧庭院和餐车的位置。N Williams 是东面另一条走廊，接入时保留中间街区和真实间距。目录建议用 `mississippi`。

这些是建议起步范围，尚未逐栋核验。[Travel Portland 分区图](https://www.travelportland.com/wp-content/uploads/2023/04/Walkable-Portland.pdf#page=1) 将 Downtown、Pearl District、NW 23rd / Nob Hill 分开标示。不要把 Downtown 当成 NW 23rd 的同义词。

## 共用要求

1. **先做地理核对**。OSM/GIS 定骨架，结合航拍、Google Maps、Street View、商家官网及当地照片核对门面顺序、转角、宽度、门口退距、朝向和招牌。记录来源、日期、许可、估算值与冲突。店铺清单区分已核对、待核对和空置。不要把截图、私人照片或未获授权的素材打包发布。
2. **先走通再精制**。1 单位 = 1 米，沿用 WGS84 共享原点 45.486 N、122.807 W 和 X 东 Y 上 Z 南。局部原点要给出可逆变换。用白模验证建筑轮廓、坡度、道路、停车位、人行道、出入口与碰撞。路口 1–2 米、重点轮廓 1 米、重点入口 0.5 米是目标，有测量依据才报告误差。路口可以转弯，回头、侧看和走进支路也要成立。
3. **把美术预算投在商店**。保留当前树木与街道的精度。每个能查到公开形象的店，核对字标、图形、配色、安装位置、雨篷和垂直挑牌。没有证据的只标注已知店名并留待核对，不伪造官方标志。避免全街同款矩形招牌。
4. **橱窗必须有空间**。真实开洞、窗框、门把、窗台、透明玻璃和随视角变化的克制反射。玻璃后有实际前中后景，咖啡馆有桌椅吊灯，零售有架台商品，餐车有操作台。贴窗横移能看到遮挡关系改变。不得用一张室内贴图糊满玻璃。S 级可进入、互动、阅读推荐和体验约定玩法，A 级地标局部互动，B 级准确外壳和橱窗，C 级远景简化。区分展示层和可进入室内。
5. **延续雨后暖光**。潮湿路面、柔光、常绿与季节色延续现有风格。Beaverton 步行固定雨后暖光，白模只用于开发时同机位对照。保留桌面 WASD、鼠标与触控板、沿线漫步、地点手记与本地进度。不要新增天气或滤镜开关。
6. **桌面网页验收**。按 AGENTS.md 仅在桌面浏览器预览和录制。React + Vite + Three.js / WebGL，Blender Python 生成可复现资产。静态精品资产按 AGENTS.md 做 Cycles、独立 UV 与光照烘焙。按距离加载、实例化、LOD，室内按需加载。反复对照真实照片和网页截图，至少检查主街双向、十字路口、沿橱窗横移、转角与支路、交互与碰撞。记录实际设备、分辨率、加载和帧率，注明未测试项与估算内容。
7. **并行开发**。每个会话读 AGENTS.md，从最新 origin/main 建专属 codex 分支和 worktree，关联本会话，npm ci，各用不同端口。区域数据放 world/<slug>/，区域逻辑放 web/<slug>/，单店放 shops/<slug>/。不要覆盖 Beaverton 地图或把单区数据写死在共享渲染器。共享接口变动集中协调。npm run check 后走草稿 PR、CI、合并、Pages 验证。

### 第一人称步行

五个街区共用 [行走参数](../web/player/profile.js)、[移动与避让](../web/player/movement.js) 和[身体与视角](../web/player/view.js)。新地图把自身的高度、可通行范围和碰撞传进来。沿用街区原点，速度按米/秒计算。玩家视高 1.65 米，碰撞半径 0.29 米。街上前进 2.8，Shift 加前进键为 6.8，横移 2.45，后退 2.05。Lionheart 店内 1.9，端盘 1.38。路线包保留 1.6 的游览步速，Shift 可临时加速。这些数值用于游戏手感。

- 方向输入从静止加速，松键后按制动率减速。起步、刹停和分段碰撞的设计参考 [Unreal 的角色移动组件](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/UCharacterMovementComponent?application_version=5.5)。G 锁定行进方向，鼠标管视线。按方向键、切换地点、打开对话框或让游戏窗口失焦都会取消直走。
- 用 `ground.car` 标停放的车，用 `post` 标树干或细杆。直行时提前检查两侧净空，优先小幅侧移。若从人行道出发，避让路径也需在人行道上。玩家可以自行过街。沿街行驶的车和电车使用各区自己的让行逻辑。
- 脚步跟随实际位移。脚下采样地面，眼睛轻微起伏，碰撞中心保持不变。开启系统的「减少动态效果」可关闭额外的镜头晃动，见 [Xbox 辅助功能指南 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)。端盘时只显示托盘的双手，白模和俯视地图隐藏身体。
