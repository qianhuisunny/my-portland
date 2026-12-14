# Symposium Coffee · Tigard

从 `web/tigard/`、`#symposium-coffee-main-street` 或 `#shop-symposium-coffee` 打开。沿 Main Street 走到 12345 号，按 E 或点按进店。点一杯热拿铁，看咖啡师倒奶和拉花，在临街的窗边落座。喝完可拖动转头看广场，按 Esc 起身，或点出店。B 切换白模。浏览器保留到访记录。只模拟体验，不产生真实订单。

## 取材与范围

- 2026-12-13 核对[官网门店页](https://www.symposiumcoffee.com/visit)、[商会资料](https://tigardchamber.org/)和[访客中心](https://traveloregon.com/plan-your-trip/oregon-welcome-centers/tigard-chamber-of-commerce-visitor-center/)。这里是 Tigard 老城 Main Street 旁有 Rotary Plaza 露台的店。咖啡馆仅开放一层，上层与后部保留外壳。
- 参考[当地市议会资料第 128 页](https://public.destinyhosted.com/tigardocs/2021/CCBSNS/20210209_1852/1849_02-04-21_1235_AGENDApacket.pdf#page=128)的白灰外墙、绿色檐口及主牌，以及[店内照片](https://content.govdelivery.com/accounts/ORLEG/bulletins/3755725)中的木柜台和黑板。招牌文字与咖啡师重新绘制，吧台位置、入口、门窗、配色、饮品、吊灯和座位布置为设计估算。
- [独立街区说明](../../../../world/tigard/README.md)记录 OpenStreetMap 的共享坐标和限制。建筑采用 456654794 及 354091084 相接的外轮廓。主立面约 10.05 米宽，正门估在中间。Blender 以米建模，面向店时 x 向右，y 向内，z 向上，导出 Three.js (x,z,−y)。
- 本页在接近时加载室内，离开门口 30 米后释放室内及咖啡师资源。老城周围道路与 Beaverton 暂未连通。

## 生成与验收

安装 bpy 4.3 后在仓库根目录运行 `SAMPLES=12 python3.11 assets/shops/tigard/symposium-coffee-main-street/build.py`。生成外壳、室内、512² Cycles 光照图及本地 source.blend。大面使用 60 个独立 UV1 岛，sRGB 光照图关闭 flipY 和 mipmap。拉花纹理由 [service.js](../../../../web/shops/tigard/symposium-coffee-main-street/service.js) 生成。

本机 Apple M2、Chromium、DPR 1。桌面 1100 × 660 与模拟触屏 390 × 844 均通过点单、落座、喝咖啡、出店、白模和重载到访记录。GLB 与光照图约 2.38 MB。本地开发版桌面首次测得 1.18 秒可操作，模拟触屏约 0.37 秒，窗边采样 59–60 fps，缓存和机器负载影响结果。未测试实体手机、弱网和发布站点。
