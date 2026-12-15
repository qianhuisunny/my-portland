# Coffee.Cup · 11525 SW Choban Ln

在地图用 `#coffee-cup-choban` 或 `#shop-coffee-cup` 打开，也可直接访问 `web/choban/`。这是面向车道的小亭。顾客在外面点单和取餐，员工操作区没有可进入的客座。

## 实景依据与估算

2026-12-14 核对[铺位与车道](../../../../world/choban/README.md)、[Google Maps 商户页](https://www.google.com/maps/search/?api=1&query=Coffee.Cup&query_place_id=ChIJG4NrCvAJlVQR0bgrvm3D2fw)、[LocalBean](https://www.localbean.com/shop/coffeecup-portland-oregon) 与 [Restaurantji 相册](https://www.restaurantji.com/or/portland/coffee-cup-2/photos/)。相册可见餐厅露台、木栅、台阶、侧门、左高右低的亭体、高亭白字、低亭三角檐下的取餐窗和菜单板。两种外观的照片时间不同。这里采用图库中蓝色高亭的全景，侧门窗细节参考 2023 年 5 月的杏色版本，未确认当前漆色。

取餐窗地面为局部原点。面向窗口，右手为 x 正向，玩家一侧为 z 正向，y 向上。1 单位等于 1 米。高亭约宽 3.7 米，右亭约宽 4.74 米。间距、开口、后场、周边停车位与人员动线均为照片估算和游戏安排。车道上的两辆车留出通行间隙。没有建筑图或现场测量。模型、文字和食物均由项目绘制，未打包参考照片。

## 互动

WASD 移动，鼠标拖动、触控板或方向键环顾。点击侧门旁的高个店员或按 E 自动走近。店员推荐蓝莓可颂。点击选项，或依次用 E 选择第一项，可以点一块蓝莓司康、一个抹酸奶油并加番茄片的贝果。也可以试试可颂，或只点贝果、去掉其中一种配料。确认前能重选。确认后跟随店员到窗口，两样可分别试吃。Esc 结束对话或中止引路。中英文在同一个订单状态上切换。最近一次确认的组合仅保存在本机 `beaverton.coffee-cup-choban`。食物、人物、菜单文字与对白是游戏演绎，没有实物照片或现行菜单的逐项校验。

## 复现

使用安装 bpy 4.3 的 Python 3.11，在仓库根目录执行下列命令。

```sh
SAMPLES=12 python3.11 assets/shops/beaverton/coffee-cup-choban/build.py
node --test tests/choban.test.js
npm run check
```

源文件为本地的 `source.blend`。GLB 内外景及 Cycles 漫反射光照图约 1.82 MB。室内 84 个大面分配独立 UV1，约 26 texels/m，运行时按 sRGB 读取。外墙、员工、餐点和投影实时渲染。未做高采样生产重烘。

桌面验收采用 Apple M2、Chrome、1440 × 900、DPR 1。本地生产构建一次加载到点单提示约 0.64 秒，浏览器报告传输约 2.08 MB，入口 2.3 秒内动画帧回调约 60 次/秒。核对了中英文保留小票、侧门到窗口、逐个试吃、台阶及车辆碰撞。机器负载、缓存和网络会影响结果。
