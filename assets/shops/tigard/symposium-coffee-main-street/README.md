# Symposium Coffee · Main Street, Tigard

从 `web/tigard/`、`#symposium-coffee-main-street` 或 `#shop-symposium-coffee` 打开。键鼠操作，WASD 步行，拖动观察，按 E 或点按钮推进。右侧收银台点热拿铁，绕过咖啡机左转到圆台取杯，端到 Main Street 窗边座位，喝一口后起身出店。Esc 取消引导或离座。切换中英文保留当前路线和点单。浏览器记录到访。体验不产生真实订单。

## 实景依据

2026-12-14 核对以下资料。外部照片和视频仅作目视参考。模型、店招和咖啡师均重新制作。

- [门店官网](https://www.symposiumcoffee.com/visit)核对地址为 12345 SW Main St, Tigard, OR 97223，邻接 Rotary Plaza。依据[2025 年 2 月门面照](https://www.yelp.com/biz_photos/symposium-coffee-tigard-tigard?select=XOYEc3fMA7R2vVZS48YnwA)调整水平挂板、深绿悬挑檐、白色长牌、木框玻璃单门、左侧悬牌、环绕木台、斜背椅、边窗和侧面玻璃卷门。
- [2026 年 1 月主厅](https://www.yelp.com/biz_photos/symposium-coffee-tigard-tigard?select=_wcyXLLYeHNyy74rjZUfWQ)和[同年 5 月全厅视频](https://maps.app.goo.gl/RiYfy6yqPGJN2Y4n8)确认黄色挑高斜顶、浅灰金属梁、错落的暖色罐灯、灰棕木板地面、双侧旧广告、梯架的杯子、咖啡袋和衣服、左侧双人桌和玻璃隔间。
- [2026 年 12 月收银台](https://maps.app.goo.gl/kA84HEXWcbNekVR39)和[2024 年 2 月取杯台](https://maps.app.goo.gl/NBqbgzPH6vgzbTJv7)用于区分右半部的拼板吧台、玻璃糕点柜、蓝色斜顶背柜、黑板、酒架、鹿角、金属咖啡机，以及绕至左侧的黑色圆台与红色取杯牌。游戏把热拿铁交接放在圆台，模拟的取餐步骤不代表门店实际服务规则。
- [街区来源和变换](../../../../world/tigard/README.md)记录地图控制点。沿用 OpenStreetMap 456654794 和 354091084 外轮廓与约 10.05 米立面宽度。局部原点在立面中点，左负右正。入口约 x = 0.34 米。Blender 的 (x, d, h) 导出至 Three.js 为 (x, h, −d)。

## 范围及限制

店内开放临街挑高主厅。商会、后场、隔间和楼上保留外壳。门位、开间、天花板高度、家具间距、色材、标牌字体、货品和绿化根据不同年份的可见信息估算。各版本照片不能保证同一时点的陈列。无现场实测，未宣称厘米精度。街区仍与 Beaverton 分开加载。

## 构建与验证

安装 Python 3.11、bpy 4.3 和 NumPy 1.26 后，从仓库根目录运行 `SAMPLES=12 python3.11 assets/shops/tigard/symposium-coffee-main-street/build.py`。生成两个 GLB、本地 source.blend 和 512² Cycles UV1 光照贴图。光图采用 15 texel/m，岛间留白，显式绑定 sRGB，关闭 flipY 和 mipmap。室内在 22 米内加载，离开 30 米后释放。拉花、倒奶、移动与端杯由 [service.js](../../../../web/shops/tigard/symposium-coffee-main-street/service.js) 实时绘制。

2026-12-14 本机 macOS Chrome 桌面 1280 × 768、DPR 1 实机复核。开发服务器一次测得导航到可操作约 0.74 秒，离店后约 1.5 秒窗口采样约 60 fps。两份 GLB 和光照图合计 5,344,297 字节。已从入口行走至点单、取杯、端杯、落座、喝咖啡、离店，并在路上切换中英文。该数据只反映本地单次测试，未测试弱网和线上部署。
