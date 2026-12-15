# Lionheart Coffee Company · Watson

[从店门口开始](https://qianhuisunny.github.io/my-portland/#lionheart)。按 E 或点屏幕下方的主按钮进店、走到吧台。也可以用 WASD 步行、鼠标拖动转头。点「看甜点」能逐盘近看，选中的一份会跟着你到收银台。

- 用页面或点单面板上的语言按钮切换中文和英文。切换语言会保留已选咖啡、甜点、总额和用餐进度。英文界面用 ZH 切回中文。
- 拖动咖啡图或在触控板上横向滑动，也可用方向键、箭头或圆点换杯。点一份甜点加到订单，再点一次取消。确认后跟随引导取餐。Esc 可以取消菜单或中断引路。
- 点击目的地后优先直走，遇到弧形吧台或桌角再绕开。沿玻璃柜换盘时保留近景，换盘途中也能直接点单。按方向键或手动移动可接管引路。
- 在窗边长桌、转角窗边或吧台高凳坐下。喝三口、吃两口，先后顺序随意。中途可以起身换座，保留吃喝进度。
- 操作条可以直接点按，也可以用 E 执行主动作、F 看甜点、R 返回、X 出店。取餐后 E / F / R 分别对应窗边长桌、转角窗边和吧台高凳。用餐中按 R 起身，吃完后按 E。动作以每个按钮的键帽为准，菜单打开时使用菜单自己的快捷键。
- 堂食餐具留在店内。端盘走到门前或按 X 出店时，按 E 继续用餐，按 F 自动走回取餐台放下托盘再离开。归还途中按 Esc 停下仍保留餐点。未取餐时走到门前也可选择放弃。用餐完毕起身时空餐具留在桌上，由店内清理。在浏览器本地记忆上次用完餐的饮品和静音偏好。
- 进店后右上角的扬声器可以静音。浏览器需要一次点击、按键或触摸才能发声。离开咖啡馆时淡出，返回地图或切换目的地时释放声音，切到后台时暂停。
- 这里的订单只影响游戏。不会发送到 Lionheart，不扣钱，也没有启用金币余额。

## 菜单和游戏订单

2026-12-13 按 [Watson 店在线菜单](https://order.toasttab.com/online/lionheart-coffee-company-sw-watson-4590-sw-watson-ave)核对了 4590 SW Watson Ave 的 8 款咖啡和 3 款糕点。`menu.json` 保存固定的美元基础价、商品编号、来源与核价日期。不查询实时库存、加料和价格变动。浏览器仅加载项目自己的资源，打开点单卡的地址链接才会前往门店网站。中文风味描述、杯具、拉花和食物造型为游戏创作。

柜台价目板、甜点柜、滑动选项、确认总价和桌面小票都从同一份菜单读取。美元按整数美分相加。更新价格时只改菜单和独立的测试核价记录，保留商品编号。新增或调整商品顺序时也要运行 `studio.py` 更新饮品图集和商品图。

确认时由 `web/lionheart/menu.js` 校验单品编号并重新计算金额。未来的本地钱包可以监听 `window` 上的可取消事件 `my-portland:order`，读取冻结的 `detail`。余额不足时在监听器内同步调用 `event.preventDefault()`，菜单会保持打开，不开始制作。金额没有换算成金币，接入时再定汇率。下面是冰焦糖拿铁加巧克力可颂的事件数据。

```json
{
  "storeId": "lionheart-watson",
  "currency": "USD",
  "items": [
    { "id": "iced-caramel-latte", "priceCents": 650 },
    { "id": "chocolate-croissant", "priceCents": 600 }
  ],
  "totalCents": 1250
}
```

## 还原依据

2026-12-13 核对了以下资料。实拍照片仅作造型参考，不随游戏分发。

- [Lionheart 官网](https://www.lionheartcoffee.com/)与 [Watson 店菜单](https://order.toasttab.com/online/lionheart-coffee-company-sw-watson-4590-sw-watson-ave)用来核实 4590 SW Watson Ave 和本次选择的餐点。
- [Scott Edwards Architecture 项目册第 10 页](https://static1.squarespace.com/static/61248908f735b4212d6ed789/t/68279a4361d62c4115f44f80/1747425879157/SEA_Hospitality.pdf#page=10)给出 1,315 平方英尺。参考照片中的弧形木条吧台、黑色高凳、木梁、白色座椅与长桌、背墙长椅和吊灯安排家具。
- [2019 年到店记录](https://ameblo.jp/hanikami-life/entry-12551274886.html)可见砖墙转角、凹入的门、门牌、弧形雨篷、糕点展柜和吧台字标。[店内正面](https://pub-ba1a74be17d7442a9f2541946eb9510e.r2.dev/shops/82b47274-66c7-400a-a671-9fdda9b318ab/3.jpg)与[从糕点柜看向窗边](https://static.where-e.com/United_States/Lionheart-Coffee-Company_d8c0f7b29e65d7873cacea7b9392082f.jpg)补充磨豆机、吊架及转角的相对位置。
- 采用不同时间的公开照片。没有带尺寸的施工图。入口净宽、室内净高、家具尺寸与位置、墙面摆设和灯光均为估算。平面只开放顾客区域，后勤空间封闭。店员、具体商品、插画、重绘字标和游戏取杯动作经过艺术处理。

## 几何与复现

- 以 2026-12-12 项目数据中的 [OSM 建筑 234684385](https://www.openstreetmap.org/way/234684385) 第 6 到 12 条边和[店面 946737443](https://www.openstreetmap.org/way/946737443)为依据。[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。沿用项目的 WGS84 局部近似与原点 45.486° N、122.807° W，X 东、Y 上、Z 南，1 单位为 1 米。
- 局部原点为外墙折角，对应世界 X 76.83、Z −54.48。局部 X 顺 1st 向东，深度向店内，高度向上。Blender 以 (X, 深度, 高度) 建模，导出 GLB 后为 (X, 高度, −深度)，绕 Y 旋转 −atan2(1.57, 10.78)。门槛高于建筑基准 0.26 米。碰撞、目标点、座位和相机在同一局部坐标下计算。
- 在仓库根目录，用安装了 bpy 4.3.0 的 Python 3.11 执行 `python assets/shops/beaverton/lionheart/build.py`。可用 `SAMPLES=12` 快速预览，默认以 36 样本重烘。生成的 source.blend 含打包光照贴图，保留在本机。店面和室内主体使用两个 GLB 和一张 1536² PNG。纹理按程序生成，无需商户照片。
- Cycles 烘焙直接和间接漫反射，不含底色。平面以米为第一套 UV 单位，独立第二套 UV 岛带 4 像素边距。Three.js 在 UV1 绑定 sRGB 光照图并关闭翻转。静态受光面用 MeshBasicMaterial 配合烘焙图，避免再次叠加太阳光。玻璃、柜内陈列、门、店员与杯子使用运行时材质。进入周围 92 米按需请求，离开至 152 米外释放几何、材质和纹理。

## 甜点、饮品与声音的复现

在仓库根目录运行脚本。网页运行和 CI 都只需要提交的导出资源，无需重烘或联网取素材。

- `python assets/shops/beaverton/lionheart/bakery.py` 在 Blender 4.3 中生成 `bakery.glb`。程序按毫米构造可颂卷层、巧克力淋面、玛芬纸褶与南瓜籽、曲奇里的巧克力块和盐粒，导出时转为米。每种糕点导出一套带顶点色的网格。柜中与客桌共用实例，玩家的那份独立复制，吃第一口时将局部压成有颜色的断面，第二口后只留碎屑。
- `python assets/shops/beaverton/lionheart/studio.py` 使用同版 bpy 和 NumPy，离线渲染 `cards/` 下的透明 WebP 及 `textures/crema.webp`。可用 `PREVIEW=1` 将低采样预览写入忽略的 `references/`。游戏和菜单共用同一张六格咖啡表面图。Three.js 实时构造杯身、杯柄、冰块、凝露、焦糖和蒸汽。杯中液面随品尝下降。
- `interactions.json` 预留三处玩家座位，另列六个虚构客人的座位。角色在手工设定的坐姿上眨眼、点头和喝咖啡。端杯时从杯沿与嘴部的位置算出杯身，再从肩部和手腕反求肘部。每个活动部位合并成单一网格。
- 使用装有 NumPy、SciPy、SoundFile 的 Python 3.11 和带 libmp3lame 的 ffmpeg，运行 `python assets/shops/beaverton/lionheart/sound/score.py --fetch`。首次取缺少的开放授权音源至本机忽略目录 `references/score/`。之后去掉 `--fetch` 可以离线重建。游戏不会请求第三方音频。

《Rain at First》是为 Watson 写的 48 小节三拍子原创曲，长约 111 秒，包含轻奏立式钢琴、弓奏与拨奏大提琴。单音取自 CC0 的 [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) 的[固定版本](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)。未使用《Florence》的录音或旋律。

人声底噪来自 Nautzera 的 [Cafe' Atmosphere](https://freesound.org/people/Nautzera/sounds/478115/)（[CC0](https://creativecommons.org/publicdomain/zero/1.0/)）。这段录音来自其他咖啡馆，经滤波、动态平衡和交叉淡化后形成独立的 54 秒循环。门铃、咖啡机、蒸汽、冰块、瓷器和吃喝声都由 Web Audio 在互动时生成。

## 网页实测 · 2026-12-13

Mac14,2，Codex 内置浏览器，Vite 本地服务。桌面 992 × 558 CSS 像素，DPR 2。多任务高负载下的一次冷启动首帧约 28.7 秒，包含开发服务器的按需模块转换。该次进店、柜前和长桌取样约 32–42 fps。复测首帧约 3.4 秒，进店时见过 24 fps，柜前及落座后约 40–60 fps。生产站点加载请以实际网络为准。门前加载 GLB、光照和奶泡图集约 5.38 MB，进入室内音轨约 1.99 MB，全部 11 张商品图约 351 KB。窄屏测试实际 CSS 视口为 302 × 654。未测手机真机、低端显卡或独占硬件性能。

实际游戏流程验证了从甜点柜带入选项、鼠标拖动、方向键选杯、拿取冰饮和热饮、喝咖啡、甜点咬痕、换座保留进度、白模切换和再次点单。Cortado 加海盐巧克力曲奇显示 $9.75。冰焦糖拿铁加巧克力可颂显示 $12.50，订单事件收到 1250 美分。用临时分析器在最终增益节点检测到店内两条音轨有输出，静音时音轨释放，出店后信号降到测量底值。验收用页面、量表和截图均未加入发布包。
