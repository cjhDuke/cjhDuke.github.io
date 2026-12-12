# P8 浮空群岛

首页「探索浮空岛」和终端 `go world` 进入 `/world/`。短屏隐藏横幅时，地图入口移到专题区下方。选择岛屿后，下方显示该岛的去向。原专题仍在 `/#discover`。

## 维护

- `src/pages/world.astro` 提供静态栏目链接、地图交互层。仅当页面包含 duke-world 时才将共享横幅铺满视口并隐藏装饰岛，离页后恢复默认布局。太阳、云和飞艇都由全站 Sky 绘制。地图内的天空选择器调用全站外观设置，离开后继续生效。云团遵守已有隐藏偏好。
- `src/layouts/MainGridLayout.astro` 注册 world-loader，首次进入地图才导入 `src/lib/world/map.ts`。离页时清理监听和观察器。脚本不可用时所有栏目链接直接展开。
- 插画在 `public/images/world/islands.svg`，位置、航线和列表样式在 `src/styles/world.css`。五个按钮的位置依赖 `src/lib/world/visits.ts` 中的 islandIds 顺序。增减岛屿时同步修改位置、航线和目的地。
- 主动选岛才计入探索。独立存档 `duke-blog:world` 使用 schemaVersion 1 和 data.visits，异常时仅保存在内存。印章、游戏成就沿用已有模块，地图不写入这两份记录。

## 验收

1. 从首页进入、直接访问、到实验室再后退，检查仅一张地图。用列表模式和键盘选择风车镇，确认显示五个链接。
2. 从空记录开始，默认显示藏书岛且计数为零。点亮五岛、刷新，确认进度保留。用 `node --test scripts/world.test.mjs` 验证存档异常和去重。
3. 切换四种天空、打开印章手册，检查深浅色联动。模拟减少动效，确认地图无活动动画。禁用脚本后确认 11 个栏目链接仍可见。

审核原型为 index.html 和同目录 islands.svg。横幅融合版截图见 [暮色](banner-dusk.jpg)、[晴昼](sky-1366.jpg)、[晨曦](sky-768.jpg)、[手机星夜](sky-360.jpg)、[窄屏](sky-320.jpg)。移动端使用 Chromium 模拟。
