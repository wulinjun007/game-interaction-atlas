# 调研方法与验收

## 参照与取舍

内容基线是用户此前讨论的“玩家交互回路 + 十个知识层”。本站合并重复解释，但保留意图与认知、输入、反馈、状态、规则、学习、界面、空间镜头、时间节奏和评估。术语、工作例子与评审项是本站编写，参考不等同于来源认可。

| 对标 | 本站采用 | 不做的推断 |
| --- | --- | --- |
| [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/) 与 [Diátaxis](https://diataxis.fr/) | 系统字体、清晰层级、轻导航与留白；分开说明、案例、参考和练习 | 没有 Apple 品牌关系或 HIG 合规认证 |
| [MDA 论文](https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/) | 从规则、玩家行为到预期体验分别说明 | 不是将本站回路归为论文原有模型；体验效果须验证 |
| [Godot InputEvent](https://docs.godotengine.org/en/stable/tutorials/inputs/inputevent.html)、[Bevy 输入示例](https://github.com/bevyengine/bevy/blob/main/examples/README.md#input)、[boardgame.io 阶段](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/phases.md) | 找输入、阶段状态和合法性校验的实现入口 | 未把任何引擎集成进实验，也未逐个构建仓库 |
| [Xbox XAG 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107)、[Xbox XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)、[AbleGamers APX](https://ablegamers.org/our-programs/accessibility-unlocked/apx/) | 重映射、输入替代、多路径导航及可访问性检查 | 自动扫描不能代替真人、辅助设备和读屏器测试 |
| [Naughty Dog](https://www.naughtydog.com/blog/the_last_of_us_part_ii_accessibility_features_detailed)、[任天堂](https://www.nintendo.com/en-gb/Support/Nintendo-Switch/Game-Updates/Splatoon-3-Update-History-2358763.html)、[米哈游](https://genshin.hoyoverse.com/en/news/detail/156641)等开发团队资料 | 案例分开列公开事实、可迁移判断、建议验证与证据边界 | 不推断团队内部原因、埋点、留存或因果效果 |

## GitHub 发现快照

- 采集日期：2026-12-13；查询：`topic:game-engine archived:false fork:false`。
- 使用 GitHub Search API 的 `sort=stars&order=desc&per_page=20`，当次返回 `total_count=10415`，保留 API 返回顺序、原项目名和星数。前 3 名为 Godot（122,016）、Dear ImGui（77,458）、Bevy（50,384）。
- [动态搜索](https://github.com/search?q=topic%3Agame-engine+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc)会变化；固定的 20 项见[站内资料](https://wulinjun007.github.io/game-interaction-atlas/#/sources)与 [data.js](data.js)。本次另外定向查阅了 boardgame.io、OpenRA 等，和星数快照分开记录。
- 主题标签存在覆盖偏差，搜索结果里有引擎，也有 GUI 库和游戏项目。星数只作为观察开源流行度的信号，不代表采用建议、质量测评、维护审计或全球游戏 UX 排名。

## 验收方法

| 检查 | 可观察标准 |
| --- | --- |
| 框架和来源 | 10 条知识、12 条模式、8 条案例、21 条原始资料均有可直接打开的详情；20 项快照按原顺序展示 |
| 可查阅 | 7 个回路步骤可切换和跳转；英文项目和中文术语均可检索；模式、案例、资料可分类筛选 |
| 交互实验 | 成功显示到账；条件不足无提交；回执丢失在查询前不显示到账，查询后对齐且不重复记账 |
| 可复用 | 清单刷新保留、可重置，导出的 Markdown 勾选和页面一致 |
| 浏览器 | 320、390、768、1440 像素宽度主要路由无页面横向外溢；首页图像解码；键盘可打开和退出搜索；按 WCAG A/AA 标签运行 axe 抽检 |
| 发布 | 使用 GitHub Pages HTTPS 地址，无需登录，公开地址能直接进入各详情 |

测试覆盖和运行方式见 [tests/qa.cjs](tests/qa.cjs) 与 [README.md](README.md)。未开展玩家实测、安装手柄或辅助设备测试、全范围读屏器测试、游戏效果研究或独立的全球覆盖率评估。

2026-12-13 本地 Chrome/Playwright：51 个详情路由、20 项榜单、键盘搜索与焦点返回、三个实验情境、清单持久化与导出测试通过。4 种视口无整页横向外溢；6 处 axe A/AA 自动抽检未发现违规。另直接用浏览器打开本地 HTML，确认首页样式、图片和目录可加载。线上可达性单独验收，不由这些检查推断。
