# 个人空间：维护与运行约定

保留 Astro 静态部署，管理内容不需要登录后台。编辑后用 `pnpm build` 再 `pnpm preview` 核对。素材只使用自己有权公开的文件，工作目录里的私人照片或音频不会自动扫描。

## 写一条碎碎念

在 `src/content/moments/` 新建唯一文件名，例如 `my-note.md`：

```md
---
summary: 一行摘要，用于首页
published: 2026-12-12T18:30:00+08:00
tags: [学习, 建站]
mood: 轻松
draft: true
---

正文可以含 Markdown 图片、链接和围栏代码块。
```

移除 draft 或改为 false 才会显示。文件名决定锚点；getMoments 过滤草稿，按发布时间倒序。日期只有天时用 YYYY-MM-DD，含时分秒时按时间戳排序。首页和近况只摘最新一条，不进入文章归档或文章 RSS。首批三条来自实际改版、迁移和已公开的课程笔记，不包含私人生活陈述。

## 栏目与数据源

- `/projects/`：`src/lib/personal/projects.ts` 维护项目卡片、方向、封面、状态及可选链接；站内功能按模块标注，不当作独立开源仓库。
- `/now/`：`src/lib/personal/journal.ts` 中 currentFocus 维护学习、开发等方向；可自行补充阅读、目标等条目。最近动态和最新三篇公开文章在构建时读取。
- `/gallery/`：`src/lib/personal/gallery.ts` 管理相册。优先导入本地图片并提供标题、说明与分类。公开相册保留横幅原画和头像，按站长要求不收录网站截图。仅一个分类时隐藏筛选。作品集封面仍直接导入 `docs/verification/p2/` 的图片，迁移前先修改引用。
- `/music/`：`src/lib/personal/music.ts` 中 tracks 维护站长公开曲目，字段为 title、artist、src 及可选 cover。路径使用站内绝对路径或授权 HTTPS 地址。默认空列表。访客从本机选入文件后手动播放；临时曲目不会上传或写入站点，刷新后需重新选择。
- `/friends/`：在 journal.ts 的 friends 里添加已确认的 name、url、description 和可选 avatar。空表仅展示本站资料与联系邮箱，邮箱沿用 profileConfig。
- `/site/`：编辑 `src/pages/site.astro` 的 milestones 维护建站节点。`/about/` 仍以 `src/content/spec/about.md` 为主，学习足迹取每个分类最早的非草稿笔记。两者不等同于个人履历。

## 跨页约定

`src/lib/personal/sections.ts` 统一维护作品、生活、关于入口，桌面导航、移动菜单和 `src/components/personal/Space.astro` 共用。Space 使用 MainGridLayout，保留全文检索和主题联动；不要把菜单项混入 Pagefind 索引。碎碎念、相册和作品集的交互由公共布局引入 SpaceInteractions，避免 Swup 从其他页面切入时漏载页面脚本。播放器 MusicDock 必须保持在 Swup 的 main 与 #toc 外，页面控件在局部切换后要重新同步。持续播放只保证同标签页的站内 Swup 导航，不跨整页刷新或外站。
