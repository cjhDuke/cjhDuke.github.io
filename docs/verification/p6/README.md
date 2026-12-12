# P6 知识图谱与统计验收

2026-12-12，使用本地生产预览和隔离的 Chrome 无头浏览器环境，拦截外部请求。移动端为模拟视口，未使用实体手机。

## 页面与交互

- 从首页「文章」进入[图谱](graph.jpg)，按公开 slug 去重后共 15 个节点、18 条共同标签关系。现有文章未解析出直接引用，合成测试覆盖直接引用的提取和去重。
- 在[图谱详情](network.jpg)搜索 AABB 得到 2 篇，搜索不存在的词得到空状态。重置后筛选计算机图形学有 6 篇，回车选择 Geometry。桌面和手机节点边界未相交。
- [统计页](stats.jpg)显示 5 个分类、58 个标签和 13 个发布日。热力图覆盖 2025-12-11 到 2026-12-10，365 格中 13 格有文章，按日期展开后有 15 项。分类和标签中的「计算机图形学」均进入显示 6 篇文章的筛选归档。
- [默认关闭](reading.jpg)时直接访问文章不写入存储。启用后进入 RayTracing，先显示浏览过，正文可见超过 10 秒且文末在视口后显示[已读](read-active.jpg)。暂停后浏览 Geometry 未新增记录。清空可取消，确认后清空记录。无效存档未覆盖。
- 320、360、768、1024、1440 像素宽度下未发现页面横向溢出。查看[移动菜单](phone-menu.jpg)、[暗色图谱](phone-graph.jpg)、[选中笔记](phone-detail.jpg)、[统计](phone-stats.jpg)和[日期列表](phone-dates.jpg)。

## 验证命令

- `node --test scripts/insights.test.mjs src/lib/insights/graph/logic.test.mjs src/components/insights/charts/data.test.mjs` 通过 11 项测试。
- `pnpm build` 成功，Pagefind 索引 34 页，两个栏目名均可检索。
- `pnpm exec biome check src/lib/insights src/components/insights src/pages/graph.astro src/pages/stats.astro src/plugins/rehype-article-links.mjs scripts/insights.test.mjs` 通过 16 个文件的检查。
- `pnpm check` 保留 config.ts、TOC.astro、TOCItem.astro 和 archive.astro 的 7 项历史类型错误。全 src 的 Biome 扫描仍有 70 项错误和 1 项警告。
