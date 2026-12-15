# 游戏交互设计知识库 / Game Interaction Atlas

[打开游戏交互设计知识库](https://wulinjun007.github.io/game-interaction-atlas/) · [V1 调研与验收](QA.md) · [V2 调研与验收](V2-QA.md)

从第一性原理拆解游戏交互：玩家感知世界、形成意图并采取行动，系统根据规则改变状态，玩家再根据反馈更新对世界的理解。框架建设、案例研究和设计验证共用这条回路。

| 入口 | 内容 |
| --- | --- |
| [知识框架](https://wulinjun007.github.io/game-interaction-atlas/#/topics) | 10 个知识层，每条含判断、例子、反例、验证方式和原始资料 |
| [设计模式](https://wulinjun007.github.io/game-interaction-atlas/#/patterns) | 12 则模式，标明适用条件和误用边界 |
| [游戏案例](https://wulinjun007.github.io/game-interaction-atlas/#/cases) | 8 个有官方出处的游戏或设备案例，区分公开事实和可迁移假设 |
| [资料与开源](https://wulinjun007.github.io/game-interaction-atlas/#/sources) | 21 份原始资料、可复查的 GitHub 前 20 快照 |
| [交互实验](https://wulinjun007.github.io/game-interaction-atlas/#/lab) | 补给舱模拟：成功、条件不足、回执丢失及原请求核对 |
| [评审清单](https://wulinjun007.github.io/game-interaction-atlas/#/review) | 在当前浏览器保存勾选进度，导出 Markdown |
| [补给舱评审](https://wulinjun007.github.io/game-interaction-atlas/#/bench) | 证据、状态表、三个分支与草案导出 |
| [工作流与设计参考](https://wulinjun007.github.io/game-interaction-atlas/#/workflows) | 20 个机制图及设计规范前 50 |

V2 的检索、运行记录和证据边界见 [V2-QA.md](V2-QA.md)。

## 运行与维护

- 直接以浏览器打开 `index.html`。网站不需要构建、运行时依赖、后端、登录或分析脚本。评审进度只尝试保存在当前浏览器；导出文件在本机生成。
- 条目、出处、快照及相互引用集中在 [data.js](data.js)。站内链接采用 hash 路由，可以直接分享详情 URL。
- GitHub Pages 从 `main` 分支根目录发布，`.nojekyll` 保留静态文件。无需自定义域名。
- 首页手柄是生成的通用概念图，不代表特定品牌、游戏硬件或授权背书。图标使用 [Lucide](https://lucide.dev/)，许可声明在 [assets/LUCIDE-LICENSE](assets/LUCIDE-LICENSE)。第三方游戏、名称与资料归各自权利方所有。

## 复跑验证

```sh
npm ci
npx playwright install chromium
npm test
ATLAS_URL=https://wulinjun007.github.io/game-interaction-atlas/ npm test
```

也可以通过 `CHROME_BIN` 指定本机 Chrome；Playwright 使用隔离的浏览器上下文。截图默认写到不提交的 `qa-output/`。
