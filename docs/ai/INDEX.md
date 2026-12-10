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

- `astro.config.mjs`：Astro 站点配置文件（集成 markdown 插件、集成 remark/rehype 管道）。
- `src/config.ts`：站点全局配置（标题、作者、导航栏链接、社交账号等）。
- `src/content/config.ts`：Content Collections 模式定义（posts 与 spec 集合 Schema）。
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
