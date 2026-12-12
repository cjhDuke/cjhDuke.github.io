# 浮空岛伙伴与终端

`MainGridLayout.astro` 在 Swup 替换区域外只挂载一次 IslandCompanion。CloudFox 为原创内联 SVG，重复使用时通过 prefix 隔离渐变和滤镜。云团在闲置 45 秒后休息，互动后恢复。天空静态模式、系统减少动态效果、游戏与实验页面均停用云狐动效。窄屏文章、游戏和实验页默认收起，其他窄屏页面向下滚动超过 160px 后收起，可从彩蛋手册主动呼唤。

云狐菜单、显示设置和页脚均可打开手册或终端。普通页面按反引号也能打开终端，输入、组合键、弹窗、游戏和实验除外。终端按需加载，只处理预设命令。页面来自 IslandCompanion 的 pages，文章标题和地址来自导航已有的 data-random-posts。跳转仅允许这两份列表内的站内路径，命令历史只保留在当前标签页内存中。

| 命令 | 作用 |
| --- | --- |
| help、ls | 查看帮助、列出站内目的地 |
| go lab、go 实验室 | 直接前往站内页面 |
| find RayTracing、random | 按标题查找、随机挑选文章 |
| pet show、pet hide、pet greet | 显示、隐藏、问候 |
| status、clear、exit | 当前进度、清屏、退出 |

`src/lib/island/state.ts` 管理 `duke-blog:island` 的 schemaVersion 1 数据，包含可见性、最多三次摸头、已见天空集合和星光标记。三枚印章由这些事实推导，和游乐场六枚通关徽章分开。天空种类来自实际渲染的 sky 元素。更新通过 island:change 事件同步界面，存储不可写、数据损坏或版本过新时仅使用内存。显示设置恢复默认时重新显示云狐，保留已经发现的彩蛋。

运行 `node --test scripts/island.test.mjs` 检查存档规则。参见 [P7 验收](../verification/p7/README.md)。
