# 1st Street Pocha · 晚市

[从门口开始](https://qianhuisunny.github.io/my-portland/#1st-street-pocha) · [兼容商户链接](https://qianhuisunny.github.io/my-portland/#shop-1st-street-pocha)

门前按 E 或点「排队取号」。前面的客人进门后，老板娘会叫 17 号。进店后可沿过道自由走动，或拼桌、点餐、尝两口、再点另一道。点「起身」或按 Esc 站起来，点「出店」回到街上。最近一道菜保存在本机的 `beaverton.pocha`。本段是虚构的晚市体验，取号、菜单和人物对白都只用于游戏。

## 取材与估算

- [Beaverton Downtown Association](https://downtownbeaverton.org/beaverton_business/1st-street-pocha/) 核对地址 12590 SW 1st St, Suite B。地图源与转换沿用 [Beaverton](../../../../docs/beaverton.md)。OSM 建筑 234665782，边 14，沿街两侧为 March’s Beauty Shop 和 Nak Won。项目原点为 WGS84 45.486°N、122.807°W，每米一个单位，X 向东、Z 向南。
- 门面中点 (87.100, −32.345) 和约 2.08 米开间取自现有模型。局部原点为门槛中心，面向店铺时 x 向右、d 向内。Blender 中使用 (x, d, 高)，GLB 导出 Y 向上，Three.js 使用 (x, 高, −d)，以 `interactions.json` 的 front 旋转，再平移到门槛。地板高度为建筑基准高加 0.01 米。门宽、走廊、往后扩展的餐厅、家具尺寸和室内动线为估算，未做现场测量。
- [Portland Monthly 餐厅指南](https://www.pdxmonthly.com/eat-and-drink/dining-guides/best-restaurants-food-carts-beaverton/) 记录了霓虹灯、炸鸡篮与双味酱料。[早期食记](https://www.pdxmonthly.com/eat-and-drink/best-restaurants-beaverton) 提到奶油年糕。参考资料核对日期为 2026-12-13。海报、招牌和模型为项目绘制，未导入第三方图片。
- 晚市排队、满座和忙碌的掌柜来自场景设计。6 张桌、23 名食客、5 名候位客与 1 个拼桌位服务于游戏体验，实际营业情况与座位数未核实。

## 生成和验收

在装有 bpy 4.3 的 Python 3.11 环境从仓库根目录执行下列命令。

```sh
SAMPLES=4 python3.11 assets/shops/beaverton/1st-street-pocha/build.py
node --test tests/pocha.test.js
npm run check
```

生成脚本输出内外景 GLB、512 × 512 的 Cycles 漫反射光照图和本地 `source.blend`。静态大面使用独立的 TEXCOORD_1，贴图用 sRGB、关闭 flipY 与 mipmap，利用 UV 留白抑制低样本噪点。玻璃、门扇、人物、餐食和夜间色调由网页控制。63 米内加载门面，17 米内加载餐厅，25 米外释放餐厅，82 米外释放门面。白模沿用原有开关。

桌面实测为 Apple M2、Chromium 151、1120 × 680、DPR 1。开发版冷启动首帧约 17.9 秒，三项单店资产合计约 3.89 MB，入座时采样 60 fps。浏览器验证了排队到离店、两种餐食、白模切换和与 Lionheart 的往返。机器同时在构建其他街区，结果仅作本机记录。未测实体手机。
