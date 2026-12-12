# 项目架构与开发记忆文档 (INDEX.md)

本文档记录了 `cjhDuke.github.io` 个人博客站点的架构设计、核心技术栈、关键文件、数据流与渲染管线以及写作与资源约定。

---

## 1. 职责与核心技术栈

- **核心框架**：[Astro 5](https://astro.build)
- **主题风格**：[Fuwari](https://github.com/saicaca/fuwari)（现代、轻量、支持暗黑模式）
- **数学渲染**：KaTeX（支持构建期预渲染，无需客户端重度计算）
- **全文检索**：Pagefind（静态站点高性能全文检索）
- **代码高亮**：Expressive Code
- **包管理器**：pnpm

---

## 2. 关键文件列表

- [浮空世界架构提案](FLOATING_ARCHITECTURE.md) 与 [P0 设计、基线及视觉稿](../verification/p0/README.md)：仅供审核，非已上线功能。
- P1 天空系统（本地实现）：`MainGridLayout.astro` 将 `src/components/sky/Sky.astro` 置于原图上层，`Clouds.astro` 负责云船，`src/lib/sky/runtime.ts` 统一调度粒子与视差。见 [P1 运行约定与验收](../verification/p1/README.md)。P0 架构描述是改造前快照，存储和动效以 P1 为准。
- P2 取代 P1 的独立明暗开关：`src/utils/setting-utils.ts` 统一解析当地时间、系统或指定场景，`Layout.astro` 内联首屏明暗判定须保持一致；`sky:change` 通知运行时与设置 UI。首页的 `Hero.astro` 在 Swup 容器外，依据容器内的 `#discover` 决定是否显示；`Navbar.astro` 只绑定一次并动态查找延后挂载的 Svelte 面板。见 [P2 验收和状态约定](../verification/p2/README.md)。

- `astro.config.mjs`：Astro 站点配置文件（集成 markdown 插件、集成 remark/rehype 管道）。
- `src/config.ts`：站点全局配置（标题、作者、导航栏链接、社交账号等）。
- `src/content/config.ts`：Content Collections 模式定义（posts、spec、moments）。
- [P3 个人空间与内容维护](PERSONAL_SPACE.md)：作品集、近况、碎碎念、相册、音乐、友链和站点记录的内容入口与跨页约定。
- [P4 游乐场与成就](PLAYGROUND.md) 记录游戏注册、加载、结算和本地存档规则。
- [P5 图形学实验室](LAB.md) 记录实验注册、按需加载和笔记互链。
- [P6 知识图谱与统计](INSIGHTS.md) 记录文章关系、统计口径和本地阅读足迹。
- [P7 浮空岛伙伴与终端](ISLAND.md) 记录云狐交互、彩蛋存档与站内命令。
- [P8 浮空群岛](../verification/p8/README.md) 记录地图入口、按需加载、探索进度和验收方式。
- [P9 回归与性能](../verification/p9/README.md) 记录横幅编码、搜索及图片按需加载、Swup 清理约定和本地测试基线。
- `src/content/posts/`：博客文章 Markdown 文件目录。
- `src/content/spec/about.md`：个人介绍页面（About）。
- `src/plugins/remark-mark-highlight.mjs`：自定义 remark 插件（支持 `==高亮==` 语法）。
- `src/plugins/rehype-post-html-images.mjs`：自定义 rehype 插件（处理文章内嵌 HTML 图片路径及资源优化）。
- `public/post-assets/`：文章静态资源及富媒体附件目录。
- `public/CNAME`：自定义域名配置。
- `.github/workflows/pages.yml`：GitHub Pages 自动部署工作流（适配 Astro + Fuwari + pnpm）。

---

## 3. 数据流与渲染管线

博客 Markdown 内容的渲染和构建管线如下：
1. **Markdown 解析**：通过 `remark` 解析 Markdown AST。
2. **数学公式与高亮**：`remark-math` 处理 LaTeX 公式，`remark-mark-highlight` 处理 `==高亮==`。
3. **HTML 转换与处理**：`rehype-katex` 生成 KaTeX HTML 结构，`rehype-post-html-images` 修正静态图片路径。
4. **静态产物生成**：`astro build` 输出至 `dist/` 目录。
5. **全文索引生成**：构建后自动执行 `pagefind --site dist` 生成全文检索索引。

---

## 4. 写作与资源约定

- **文章存放**：所有博客文章存放在 `src/content/posts/` 下。
- **Front-matter 标准字段**：
  ```yaml
  ---
  title: "文章标题"
  published: 2026-12-09
  updated: 2026-12-09
  description: "文章摘要描述"
  category: "分类名称"
  tags: ["标签1", "标签2"]
  ---
  ```
- **数学公式**：直接写标准 LaTeX 语法（`$...$` 行内，`$$...$$` 独立段落），无需转义下划线 `_` 或使用 `\cr`，无需 `mathjax: true`。
- **高亮文本**：支持 `==高亮内容==` 语法。
- **图片资源**：
  - Markdown 图片推荐与文章放在同一目录，通过 `./文件名` 引用，便于打包优化。新增图片文件名有多个单词时可用下划线分隔，避免路径中的裸空格导致引用被解析为纯文本。
  - Markdown 表格或复杂 HTML 中手写的 `<img src="目录/文件">` 需同步放置到 `public/post-assets/目录/文件`。

---

## 5. 测试验证与常用命令

- `pnpm dev`：启动本地开发服务器。
- `pnpm build`：执行全量构建（包含 Astro 编译与 Pagefind 索引生成）。
- `pnpm preview`：本地预览构建产物。

---

## 6. 最近更新记录

- **2026-12-09**：正式从 Hexo (Fluid) 迁移至 Astro (Fuwari) 现代化架构，完善了个人介绍、GitHub Pages 部署工作流与项目记忆文档。
