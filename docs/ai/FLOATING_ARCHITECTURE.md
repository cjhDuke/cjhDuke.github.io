# 浮层、设置与互动模块技术接口（P0 设计审计）

> 本文是现状审计与 P1–P8 设计提案，不代表提案模块已经实现。审计依据：`astro.config.mjs`、`src/pages/`、`src/layouts/`、`src/components/`、`src/utils/`、`src/config.ts`、`src/types/config.ts`、`package.json` 与 Pages workflow。

## 现有站点与部署边界

- Astro 5 静态输出；配置 `site=https://blog.dukechen.top`、`base=/`、`trailingSlash=always`。Pages workflow 在 `main` 构建并上传 `dist/`；构建命令为 `astro build && pagefind --site dist`，Node 22、pnpm frozen lockfile。
- 首页及分页由 `src/pages/[...page].astro` 生成；文章由 `src/pages/posts/[...slug].astro` 按 posts collection 为每个 slug 生成 `/posts/<slug>/`。归档 `/archive/`、关于 `/about/`；另有 RSS、robots、sitemap。导航由 `src/config.ts` 的 Home/Archive/About 预设和外链组成。
- 列表/归档数据来自 `src/utils/content-utils.ts`；文章页 `entry.render()` 生成内容与 headings，`MainGridLayout` 提供 `main#swup-container` 与 `#toc`。Markdown 经 remark/rehype（数学、excerpt、阅读时间、高亮、指令、KaTeX、图片路径、标题锚点等）构建期渲染；文章主体带 Pagefind 标记。
- 搜索不是用户打开搜索框后才加载：生产环境 `Navbar.astro` 在 `DOMContentLoaded`（若 DOM 已就绪则立即）动态导入 `/pagefind/pagefind.js`，再由 `Search.svelte` 监听 `pagefindready` 使用 `window.pagefind`；因此是启动时异步导入。开发环境 Search 使用 mock 数据。Pagefind 索引只有构建后才存在，运行时不得依赖服务端 API 或写回部署目录。
- GitHub Pages 是静态托管且无应用后端；`base=/`、自定义域 `public/CNAME` 当前成立。新路由须静态生成并遵守尾斜杠及根路径；资源 URL 经 `url()` 处理。跨项目路径、运行时持久化或动态服务端接口均不能假定可用。
- 部署版本核实：`package.json` 当前版本 `0.0.1`、Astro `5.13.10`、Pagefind `^1.4.0`、pnpm `9.14.4`；Pages workflow 使用 Node `22`、pnpm setup action `v4`，部署 actions 为 configure `v5` / upload `v4` / deploy `v4`。这里的版本是仓库声明，不代表 action 上游的精确解析版本。
- 现有显示主题值是 `light | dark | auto`，默认 `auto`；另存 `hue`。它们位于 localStorage 键 `theme`、`hue`。背景时间与明暗主题当前没有关联字段，昼夜模式属于新增能力。

## Swup 接入点与生命周期风险（现状）

- `@swup/astro` 已启用：容器 `main`、`#toc`，启用缓存、预加载、平滑滚动、head 更新和全局实例。Astro 布局脚本已在 `link:click`、`visit:start`、`content:replace`、`page:view`、`visit:end` 做横幅、滚动条、目录及进度条处理。
- 组件特例：Giscus 在 `page:view` 加载；PhotoSwipe 在 `content:replace` 销毁、`page:view` 重建。新增行为应集中注册到单例生命周期入口，DOM 替换前 teardown、替换后 init，卸载事件监听/观察器并保持幂等；避免每次导航重复订阅、重复弹层或旧节点引用。
- Swup 容器外的 Navbar/搜索等节点可能跨页面保留；不可把普通组件 mount 等同于每次路由加载。直接访问/刷新、浏览器前进后退、锚点、缓存命中和页面脚本重执行都要纳入设计。建议使用 Astro/Swup 页面事件统一桥接，必要时确认当前集成支持的事件语义。

## P1–P8 提议模块、目录与依赖

以下严格按已批准路线排列，均为提议而非现状。公共系统沿用 `src/lib/`，UI 放 `src/components/`，游戏放 `src/games/`，实验放 `src/experiments/`，内容数据放 `src/content/`；不要另建 `src/features/` 或 `src/runtime/` 作为替代根目录。

| 阶段 | 提议范围 | 目录与依赖顺序 |
|---|---|---|
| P1 | 天空/昼夜；最小 Storage、Settings、Animation、Lifecycle | `src/lib/{sky,storage,settings,animation,lifecycle}`；基础公共能力，昼夜独立于明暗主题 |
| P2 | 首页、导航、设置 UI | `src/components/`；依赖 P1 公共接口 |
| P3 | 个人空间 | `src/pages/` + `src/components/`，持久状态经 P1 Storage |
| P4 | 游乐场及成就基础 | `src/games/`、`src/lib/achievements`、`src/components/`；成就接收事件并存档 |
| P5 | 实验室 | `src/experiments/`；实验目录/路由注册，独立按需加载 |
| P6 | 知识图谱与统计 | `src/lib/`、`src/components/`、`src/content/`；基于内容元数据及用户行为数据 |
| P7 | 宠物、彩蛋、终端 | `src/components/` + `src/lib/`；经事件和存档接口接入 |
| P8 | 浮空岛世界 | `src/games/` 与 `src/experiments/`；组合前序系统的完整世界体验 |

路由约定：实验室 `/lab/<id>/`，游乐场 `/play/<id>/`，均须静态预生成并尾斜杠收尾。`src/content/` 保存可静态编译的说明/元数据，不把可执行模块当作内容导入。现有 `src/utils/setting-utils.ts` 只管理 `theme`、`hue` 的 localStorage/DOM；现有导航是 Home/Archive/About/GitHub，不含上述新页面。

## 精简接口提案（非现有 API）

```ts
type Appearance = "light" | "dark" | "auto";
type SkyTime = "auto" | "dawn" | "day" | "dusk" | "night";
type Motion = "auto" | "full" | "light" | "static";
interface ThemeService { getAppearance(): Appearance; setAppearance(v: Appearance): void; getHue(): number; setHue(v: number): void }
interface SkyService { getTime(): SkyTime; setTime(v: SkyTime): void }
interface Settings { appearance: Appearance; hue: number; skyTime: SkyTime; motion: Motion; sound: boolean }
interface SettingsService { read(): Settings; update(patch: Partial<Settings>): void; reset(): void }
interface AnimationService { apply(mode: Motion, root?: ParentNode): void }
interface Lifecycle { start(): () => void; onPageView(fn: (path: string) => void): () => void; onContentReplace(fn: (root: ParentNode) => void): () => void }
interface LocalStore<T> { read(key: string, defaults: T): T; write(key: string, value: T): void; remove(key: string): void }
interface Events { emit(event: AppEvent): void; subscribe(handler: (event: AppEvent) => void): () => void }
interface Achievement { id: string; test(event: AppEvent, state: AchievementState): boolean }
interface GameRegistration { id: string; title: string; load(): Promise<{ mount(root: HTMLElement): () => void }> }
interface ExperimentRegistration { id: string; title: string; load(): Promise<{ mount(root: HTMLElement): () => void }> }
```

- `SkyTime` 与 `Appearance` 是两条独立状态轴：昼夜控制天空背景，明暗控制界面主题；两者可分别为 `auto`。动效必须使用指定枚举 `auto | full | light | static`，`auto` 尊重系统减少动态效果偏好。生命周期负责 Swup/Astro 页面事件桥接及幂等启停。
- `EventMap` 用字面量事件名和载荷（如 `route:view {path}`、`article:read {slug}`、`game:complete {id, score?}`）；只广播事实，不让模块互相调用。P4 起成就以纯规则订阅事件、幂等解锁并存档；游戏/实验分别注册 `GameRegistration` 与 `ExperimentRegistration`，不能混用 `/play/`、`/lab/` 路由。
- 存档封装 `{schemaVersion, data}`，读取时按 `vN -> vN+1` 顺序迁移、校验后写回；未知新版/损坏数据安全回退默认值，不覆盖原始值前先完成迁移。键加应用前缀（如 `duke-blog:settings`、`duke-blog:achievements`），游戏各自隔离；保留现有 `theme`/`hue` 的一次性导入兼容，确认导入成功后再切换新键。
- 按需加载：列表/注册表只含元数据，进入 `/lab/<id>/` 或 `/play/<id>/` 后才 `import()` 对应实现；销毁时调用 mount 返回的 dispose。遵守根路径 URL、静态预生成入口及 Pages 无后端约束；避免把所有实验/游戏代码打进全站初始包。Pagefind 当前在 `DOMContentLoaded` 即异步导入，不是搜索交互时才加载；若后续要优化，应单独提案变更加载触发条件。

## 主要风险与审计限制

- `Layout.astro` 当前内联脚本直接读写 localStorage，缺少异常处理；新存储层需处理禁用/配额错误且避免首屏主题闪烁。并行保留旧键与新键会产生状态分叉。
- Swup 生命周期处理分散在多个布局/组件脚本；新增监听若无集中清理会累积。过渡缓存及容器替换也可能让持久 UI 与页面局部状态错位。
- P1–P8 的先后与接口是设计建议，须在 P1 实施前确认实验页面路由、设置字段及事件载荷；本次未改源码，也未运行构建或测试。
