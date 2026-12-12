# P4 游乐场验收

2026-12-12，Windows 本地生产预览，使用 Chrome 无头浏览器，屏蔽外部请求。手机截图为模拟视口，未使用实体手机。

## 复验路径

1. 首页进入[游乐场](play.jpg)，打开[汉诺塔](hanoi.jpg)。按递归最优解搬到右柱，返回并刷新后保留[两枚徽章](badges.jpg)。
2. [星轨长蛇](snake.jpg)正常计时下检查暂停、继续、撞墙和最高星数。胜利分支用固定星位并手动推进计时回调，收集 15 颗星，包含穿墙操作。
3. [云朵工坊](merge.jpg)用连通组试玩，点击预览再合成，验收局第 26 步达到 8 级。经作品集离开后再进入，棋盘布局仍是 grid。
4. [云海探险](mines.jpg)先插旗，再揭开另一格，首格安全且旗子保留。尝试多局直到南北连通。四款全部通关后查看[六枚徽章](all-badges.jpg)。
5. 在隔离测试上下文设置无效的汉诺塔存档，再完成挑战。界面提示临时保存，原值未覆盖。
6. 检查 320、390、768、900、1024、1200 像素宽度导航无水平溢出。[暗色首页](mobile.jpg)和 360 像素棋盘截图见[汉诺塔](phone-hanoi.jpg)、[云朵工坊](phone-merge.jpg)、[星轨长蛇](phone-snake.jpg)、[云海探险](phone-mines.jpg)。

## 自动检查

- `node --test scripts/play-records.test.mjs` 通过两项测试。
- `pnpm build` 成功，Pagefind 索引 28 页。
- `pnpm exec biome check src/games src/pages/play src/lib/achievements src/components/ArcadeArt.astro` 检查 11 个文件通过。
- `pnpm check` 仍有 P3 基线的 7 项错误，位于 config.ts、TOC.astro、TOCItem.astro 和 archive.astro。
