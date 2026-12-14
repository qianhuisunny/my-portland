# Yuzu · Canyon Square

从 `#yuzu` 或 `#shop-yuzu` 开始。进店后女店主在暖帘内侧迎客，穿过六桌满座的大厅，去明档看公公捞面、舀汤。按 E 或点按选择酱油拉面，再尝一口。Esc 取消移动或离店，也可以自由步行和转头。角色、亲属关系、对白及满座情节用于游戏叙事。

## 依据和建模

- 2026-12-13 查阅[店铺记录](https://www.pdxmonthly.com/businesses/yuzu)和[拉面菜单](https://www.allmenus.com/or/beaverton/810423-yuzu/menu/)。地址 4130 SW 117th Ave，H 号铺。[广场资料](https://images1.showcase.com/d2/XwDerDR92oJ7Q-5cIG2LnX8tm7PnvisVd5nLyat8tu0/document.pdf#page=5)及[地图说明](../../../../docs/beaverton.md)用于定位。
- 沿用 OSM 1082460734 第 0 段，门面中点 (773.16, −473.625)，开间约 8.73 米，门朝西。门位、木格栅、纸灯、暖帘、桌席和厨房陈设为估算或艺术设计。模型坐标为米，x 向右、y 向内、z 向上，导出为 Three.js (x,z,−y)，按门面方向旋转至共享地图。
- 仓库根目录执行 `SAMPLES=12 python3.11 assets/shops/beaverton/yuzu/build.py`，使用 bpy 4.3。输出内外 GLB、本地 source.blend 和 512² Cycles 光照图。大面以独立 UV1 接收 sRGB 漫反射烘焙，灯、金属、玻璃分材质实时处理。室内 24 米内加载，32 米外释放。24 名食客与两位店主人用实例绘制，点单后显示拉面和筷子。

## 验收

- 本地 Chromium、Apple M2、DPR 1。桌面 1100 × 660 和模拟触屏 390 × 844 均完成迎客、穿过大厅、看厨师、点面、试吃、退出、切白模和切换到 Lionheart。
- GLB 和光照图共约 4 MB。开发版首帧计时约 1.04 秒、0.70 秒，试吃时采样分别约 23、25 fps。实际帧率随机器负载变化。实体手机、弱网及生产站点未测。
