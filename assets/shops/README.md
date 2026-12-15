# S 级收藏与制作顺序

按片区维护 [Beaverton](beaverton/favorites.json) 和 [Tigard](tigard/favorites.json) 两份清单。每份 `favorites.json` 只收录用户选定的具体分店。地图里的普通门面、手记、路标不自动入选。已接入的样板见 [Lionheart](beaverton/lionheart/README.md)。

## 领一家店

```sh
npm run shops
npm run shops -- beaverton
npm run shops -- --next
npm run shops -- --next tigard
```

1. 先按 [AGENTS.md](../../AGENTS.md) 检查主目录、工作树和远端。用 `--next` 取优先级最高的待建店。指定片区可只看该片区。
2. 将输出中的 `<会话短ID>` 替换为本次会话的短 ID（字母和数字）。以输出的工作树名按 AGENTS.md 从最新 `origin/main` 建立独立的 `codex/shop-<district>-<slug>-<会话短ID>` 分支和工作树，关联会话并运行 `npm ci`。
3. 并行时先由同一个人依次分配。每建好一棵工作树，再运行一次 `--next` 给下一位 agent。每店独立开发、测试和提 PR。命令只读取清单与本机 `git worktree list`，会跳过已有对应工作树的店。它不加锁，跨机器要核对进行中的 PR。
4. 先核对位置、开间和入口再建模。缺少门面的店先补对应片区的地图。Pocha 紧邻 Nak Won，开间是地图估值，不能当成实测。

## 目录与状态

当店铺位于另一张独立地图时，用 `entry.district` 指定 `web/` 下的地图目录。独立地图如 [Choban Lane](../../world/choban/README.md) 和 [Tigard 老城](../../world/tigard/README.md) 只在访问时加载。新片区需在[地图入口](../../web/shops/beaverton/registry.js)中接入片区清单。不同地图的直达链接共用 slug 和店名别名，增加分店时注意避免重名。

- `assets/shops/<district>/favorites.json` 保存片区 `district`、等级 `tier` 和门店列表 `favorites`。新增片区放同结构文件，命令自动发现。
- `slug` 在片区内唯一，保持稳定。用 `name`、`area`、`address`、`sources` 区分分店和记录依据。`note` 用作已定位门面的地点手记。
- `frontage` 关联门面的 `building` 与 `edge`。Beaverton 以 [storefronts.json](../../world/city/storefronts.json) 中的建筑、边和店名共同核对。Tigard 的门面只关联自己的片区地图。暂无对应建筑轮廓时填 `null` 并说明定位依据。
- `queued` 表示收藏待建，`priority` 是跨片区唯一的正整数，数字小的优先。普通门面仍可查看。待建店不提供进店入口。
- 单店模型、生成脚本、贴图、音频和交互数据放在 `assets/shops/<district>/<slug>/`。新店网页代码放在 `web/shops/<district>/<slug>/`，Lionheart 的原网页逻辑仍在 `web/lionheart/`。本地保留 `source.blend` 和私人 `references/`，不提交、不发布。
- 店铺完成后，在片区接入交互和菜单。Beaverton 的实现见 [modules.js](../../web/shops/beaverton/modules.js) 和 [registry.js](../../web/shops/beaverton/registry.js)。将同一条记录改为 `playable`，移除 `priority`，设置 `entry.title`、`entry.label`、`entry.english` 和现有安全落点 `entry.fallback`。运行 `npm run check`，用浏览器核对入口、碰撞、交互、退出和按距离加载后再提交。
