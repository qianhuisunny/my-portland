# 快乐小羊 · Beaverton Canyon Place

桌面浏览器进入 `#happy-lamb-hot-pot`。面向店铺，从中柱左侧的玻璃门进去。按 **E** 或单击相应按钮，依次到前台、右侧卡座过道和鸳鸯锅边。再次按 **E** 出店。可用方向键或 WASD 接管，也可按 Esc 中断引路。这里是短暂停留，未设置点餐。右侧的第二道玻璃门保持关闭。

## 照片依据及局限

2026-12-14 核对[门店地址](https://happylambhotpot.com/locations/)和指定门店公开照片。地址为 3861 SW 117th Ave, Ste A, Beaverton。以下均为建模参考，未将原图、视频或真人肖像打包。

- [Google Maps 门头，2026 年 11 月](https://maps.app.goo.gl/TzhyiYB4XEfx4x1D9)与 [Yelp 夜景，2026 年 2 月](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=Z5-Q0Xj4dj0q4Co8A2zj8A)可见浅色羊标、白字深边、蓝灰檐带、立柱左侧玻璃主门和小型 OPEN 灯。
- [Yelp 候位区，2026 年 2 月](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=pBbzHKybDFfnvDvvRjatjg)可见橙黄色凳子沿外窗及灰色方格墙排列。[2024 年 2 月迎宾台](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=XOluiUWB1ZUmx-yD8R3dBg)补充黑色台面、圆形店标和木墙，[2024 年 1 月自取台](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=j5lPrVbpvNH75oe21faYcQ)仅作较早的局部参考。
- [Google Maps 大厅，2026 年 11 月拍摄](https://maps.app.goo.gl/KNZKs1Z3CVSbAXBy5)可见灰木纹长板、背靠背的浅黄绿色高背卡座、木格栅和不锈钢底边排烟罩、圆灯、木隔板及红色折叠托盘架。[Yelp 窗边过道，2026 年 2 月](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=UXttZC13345vEU_b0vXnog)和[双炉大桌，2026 年 4 月](https://www.yelp.com/biz_photos/happy-lamb-hot-pot-beaverton-2?select=vUaAP2o2hMZI3ZspGJ3hIA)说明店内兼有方桌与多人圆桌。
- 未取得装修日期、施工图或测绘尺寸。依据近期影像重建主要空间关系。门位、柱距、过道宽度、后区深度、自取台位置、桌位数量和菜品陈设均为估计。角色、海报与标识为风格化绘制。未建后厨及其他非游览空间。

## 复现和验收

沿用[街区地图](../../../../docs/beaverton.md)中 OSM 轮廓 317887960 第 4 段，开间约 15.41 米。1 单位为 1 米，门槛中心在街区坐标 [554.075, −614.725]。面向店内，Blender 的 X 轴向右、Y 轴向内、Z 轴向上。转到 Three.js 后店内为局部 −Z，按 `front` 旋转和定位。平面、折点、卡座和锅位置由 `interactions.json` 维护。主门地坪及通道与共享餐厅引路使用同一个坐标系。

安装 bpy 4.3 与 NumPy 的 Python 3.11 环境中，在仓库根目录执行 `python3.11 assets/shops/beaverton/happy-lamb-hot-pot/build.py`。脚本输出独立的内外 GLB、留在本地的 `source.blend` 和 1024² 的 Cycles 漫反射烘焙图。默认 32 采样，快速预览可指定 `SAMPLES=4`。建筑面使用独立 UV1 图集，UV0 对应米制木纹等材质。灯字、钢面纹理、用餐顾客、热气由网页生成。

2026-12-14 在桌面 Chrome 的 1470 × 688 游戏视口按 E 走通进店、转弯、看锅与返回，在桌边切换英文后继续出店。内外 GLB 和光照图合计 4,476,650 字节，未计网页脚本、共享场景和网络传输开销。运行 `node --test tests/lamb.test.js tests/restaurant.test.js` 检查门洞、实心家具、往返、双语提示及 UV 通道。此处未单独测量帧率、冷启动时长和弱网加载。
