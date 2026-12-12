# P7 云狐、彩蛋和终端验收

2026-12-12，Chrome 无头浏览器访问本地生产预览，拦截外部请求。移动端使用模拟视口，未测试实体手机。

## 复验

- [首页](home.jpg)左下角点击云团，打开[菜单](fox.jpg)。摸头三次触发[新朋友](pat.jpg)，在[手册](book.jpg)确认。隐藏后刷新仍隐藏，可在显示设置恢复。
- 依次选择白昼、黄昏、星夜、清晨，检查天空集合。输入隐藏命令 starlight，刷新后[三枚印章](collection.jpg)仍然保留。静态模式和系统减少动效场景均未检出云狐动画。
- 用反引号或菜单打开[岛屿终端](terminal.jpg)，检查 help、ls、find RayTracing、上方向键、Tab、clear、status、exit。输入外站地址不跳转，go lab 和 go 知识图谱能直接导航，点击查找结果可访问文章。见[命令输出](commands.jpg)。
- 在图谱搜索框、游戏和实验页按反引号，不弹出终端。重复切页后全站只有一个伙伴实例。窄屏文章页从手册呼唤可打开菜单。
- 手机证据包括[云狐](phone-fox.jpg)、[设置](phone-settings.jpg)、[手册](phone-book.jpg)、[终端](phone-terminal.jpg)和[320 像素宽度](small-terminal.jpg)。终端在测试宽度内无横向溢出。

## 检查

- `node --test scripts/island.test.mjs` 两项通过。
- `pnpm exec biome check src/lib/island src/components/island scripts/island.test.mjs` 六个文件通过。
- `pnpm build` 成功，Pagefind 继续索引 34 页。
- `pnpm check` 存在 P6 已记录的 7 项类型错误，位于 config.ts、TOC.astro、TOCItem.astro 和 archive.astro。
