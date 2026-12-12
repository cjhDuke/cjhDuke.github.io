# 游乐场与成就

入口为 `/play/`。在 `src/games/registry.ts` 注册游戏元数据和动态导入函数，`src/pages/play/[id].astro` 在构建时生成对应静态页。封面插画由 `src/components/ArcadeArt.astro` 提供，导航项见 `src/lib/personal/sections.ts`。

公共布局仅注册 arcade-host 自定义元素。该元素连接后加载 runtime，进入单款游戏后才加载相应模块。游戏导出 `mount(root: HTMLElement): () => void`，返回的清理函数在跨页离开时执行。模块应负责移除自身的计时器、触控和键盘监听，样式需限制在游戏根节点内。

每局结束时从 root 派发一次冒泡的 `game:complete` 事件，detail 提供 id、非负整数 score、布尔值 won。汉诺塔的分数是实际步数减去理论最少步数，越低越好。每日挑战按本地日期在 3 至 5 层间轮换，达到当天最优解时附上 daily 日期序号。其他游戏按最高分、最多星数或最多安全格计。

`src/lib/achievements/index.ts` 以 `duke-blog:game:<id>` 分开存储 schemaVersion 1 的 best、won 和可选 daily。徽章从历史通关事实推导，重复结算不会发放重复徽章。损坏或新版存档不覆盖，存储写入受限时使用内存。没有账号、云同步或上传接口。新增游戏时同步检查徽章列表、全通关条件和计分单位。

Node 24 下运行 `node --test scripts/play-records.test.mjs` 检查日期、成绩和存储回退。浏览器复验见 [P4 验收](../verification/p4/README.md)。
