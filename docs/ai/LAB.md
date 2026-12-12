# 图形学实验室

入口是 `/lab/`。在 `src/experiments/registry.ts` 中登记唯一的 id、标题、问题、已公开文章的 slug 和动态导入函数。在 `notes.ts` 中添加原理、公式和核心代码示例，在 `src/components/LabSketch.astro` 中补充目录插图。目录只展示静态插图，不启动画布。

| 路由 | 笔记 | 操作 |
| --- | --- | --- |
| /lab/raster/ | rasterization | 拖动三个顶点，调整网格，比较每像素 1、2、4、8 个采样点的覆盖率 |
| /lab/ray/ | raytracing | 在二维截面拖动球体和瞄准点，调整反射次数与法线显示 |
| /lab/bezier/ | geometry | 拖动四个控制点，调整参数 t，播放或暂停三次曲线插值 |

`src/pages/lab/[id].astro` 负责静态路由及讲解。`src/pages/posts/[...slug].astro` 在构建时按文章 slug 生成返回实验的链接，不修改文章 Markdown。变更文章 slug 或改为草稿时同步更新注册项。

公共布局只注册 experiment-host。Swup 替换页面时，自定义元素根据连接状态加载或清理实验。详情页中的 runtime 负责全屏和讲解切换。每个模块提供同步 `mount(root: HTMLElement): () => void`，只在 root 内的 .lab-stage 与 .lab-controls 挂载，销毁函数释放事件、观察器和动画帧。保持与游戏注册表、成绩存档相互独立。

回归步骤见 [P5 验收](../verification/p5/README.md)。
