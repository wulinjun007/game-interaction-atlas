# V2：补给舱评审、工作流与设计参考

## 任务约定

主用户是正在做游戏交互评审的设计师。用现有知识库说明“未知不等于失败”，让读者用同一份样题完成：找到原文 → 对照状态和权威结果 → 操作异常路径 → 导出可复核草案。保留 V1 的知识、案例、实验和通用评审。网站不运行模型、不上传用户补充材料；私有项目与职业笔记不发布。研究、实现、部署、真实玩家价值分别验收。

### 一手素材和可证明的结论

| 素材 | 可证明 | 不能证明 |
| --- | --- | --- |
| [样题](review-fixture.js)、[实验](app.js)、[浏览器测试](tests/qa.cjs) | 当前模拟期待与跑出来的事件 | 玩家是否看懂、线上是否提交 |
| [Xbox XAG 107](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107)、[W3C 状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | 输入替代与状态可感知的检查依据 | 此站对用户的可访问性认证 |
| [Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion)、[Carbon Motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview)、[Primer Dialog](https://primer.style/product/components/dialog/)、[Base UI Dialog](https://base-ui.com/react/components/dialog) | 简短动效、焦点处理、状态与层级的直接参考 | 苹果授权或设计质量排名 |
| [LangGraph 持久化](https://docs.langchain.com/oss/python/langgraph/persistence)、[n8n 官方 Starter Kit](https://github.com/n8n-io/self-hosted-ai-starter-kit)、[Pydantic AI 耐久执行](https://pydantic.dev/docs/ai/capabilities/durable_execution/overview/) | 机制可见；须分别核对本机部署、模型端点、数据和失败恢复 | 装上工具就能少返工、能断电恢复、恰好执行一次 |
| [Anthropic Agent Evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)、[OpenAI 第三方评估方法](https://openai.com/index/trustworthy-third-party-evaluations-foundations/) | 固定任务、环境、判定逻辑和输出轨迹作为对照 | 本项目结果的外部核验或模型排序 |

真实评审另取原型/构建、时间戳录屏、复现环境、经过脱敏的请求 ID 与事件追踪、玩家原话；先获取许可。让第三方拿同样输入重跑，核对 UI 提示、权威写入与结果展示；真人可理解性、流程净省时和线上稳定性各用独立证据。站点输出不声称已拥有这些材料。

## 搜索与排序

[完整 API 快照](research-snapshot.js) · [20 个工作流候选](workflow-catalog.js)

- 查询日期：2026-12-13（北京时间）。GitHub Search REST，排除归档与 fork；Stars 降序；设计系统 50 条，其他每组 20 条。原始查询、命中数、条目、星数和许可元数据保留在快照。
- [Design System](https://github.com/search?q=topic%3Adesign-system+stars%3A%3E500+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) 命中 163，保留前 50；[Animation](https://github.com/search?q=topic%3Aanimation+stars%3A%3E500+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) 命中 639，保留前 20。角色生成器、阅读清单、系统架构教程等保留在原榜但不移植。深读 Carbon、Primer、Base UI、Motion 和 Apple 原文。
- [Agent Framework](https://github.com/search?q=topic%3Aagent-framework+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc) 命中 3,845；另查 LLM Workflow（137）、英文模型协同 README（231）、中文“游戏 交互 评审 工作流”（92）。关键词有明显噪声；从官方目录定向补入常用工具。仓库以 canonical owner/name 去重。没有找到可靠的“直接完成游戏 UX 评审成品”的工具，因此排名列的是承接步骤，而非业务成品。
- 每项 0–10，业务适配：0 无业务步骤、5 手动辅助、10 可覆盖证据至交付；协同：0 无模型配置、5 只接一类、10 本地和远程可显式分配；恢复：0 无追踪、5 有记录、10 支持检查点与审核；维护与许可：0 不明、5 有约束待确认、10 文档与许可清楚且容易独立复跑。分数为可纠正的本任务判断；原始出处与实测分开。GitHub `NOASSERTION` 不是开源许可结论，不据此复用源码。
- 每项详细页有快照 commit、运行位置、模型和文件边界、借用建议及试跑入口。20 个固定 commit 的 README 均读取成功；细部功能仍以逐项引用和实验边界为准。20 张图为机制示意，不是项目原截图；没有逐项安装。首页图片为 V1 自有生成资产；V2 可视化使用 HTML 语义图和 CSS，未引入运行时依赖。

## 试跑记录

| 对照 | 结果与边界 |
| --- | --- |
| 单模型 Ollama `qwen3:4b` | 5.047 秒，输入 178 / 输出 83 tokens。E1–E4 完整，未知时可见 0、权威提交 1，核对后仍只提交 1；一次合成样题，人工未改稿不代表质量增益。 |
| 远程反证（现有 Codex CLI 登录） | 11.676 秒；实际返回指出 E3/E4 不矛盾，CLI 报输入 26,563（含缓存 7,296）/ 输出 59 tokens。请求未显式固定具体模型 ID；仅发送脱敏合成证据，未上传原项目或个人资料。未测真实退回后的模型改稿。 |
| LangGraph 1.3.3 | 本机内存检查点实测：两次独立运行，抽取 2 次、提交 1 次；退回时保留草稿且不提交，批准时交付。未证实跨进程耐久性；浏览器的超时分支是机制演示。 |
| Pydantic AI slim 2.81.0 | 本机 `TestModel` 实测接受合法草案、拒绝重复提交值。不是一次新的真实模型输出，没有验证生产持久化。 |
| n8n | 本机 Docker daemon 未运行。已核对官方 Compose 与回读执行记录的文档；未启动服务，不报实测。 |

```sh
uv venv .trial-venv --python 3.12
uv pip install --python .trial-venv/bin/python 'langgraph==1.3.3' 'pydantic-ai-slim==2.81.0'
.trial-venv/bin/python tests/workflow_trial.py --mode baseline
.trial-venv/bin/python tests/workflow_trial.py --mode all
# Optional: send the public synthetic fixture via the configured Codex login.
.trial-venv/bin/python tests/workflow_trial.py --mode all --remote
```

最值得移植的是**带版本的检查点**：证据清单和草稿保存成功才进入下一步；结果未知时凭原运行 ID 查找，人工退回只重算受影响节点。真实持久化仍需数据库与进程终止测试。不开后台守护、不启动其他人的服务。

## 验收

| 条件 | 结果 |
| --- | --- |
| 保留所有 V1 详情与功能 | Chrome 回归：51 个详情、20 项原榜、搜索/筛选、实验及清单导出 |
| V2 主路径 | 3 个分支、20 项详情与图、设计 Top 50、导出样题实际观察和未批准状态 |
| 数据与视觉 | 320、390、768、1440 像素宽主要路由；首页资产解码；8 处 axe 自动抽检；减少动态效果时不播放动画仍可完成实验 |
| 外部证据 | 真实玩家、读屏器、正式环境、端到端模型超时与人工净省时未验证 |
| 部署 | 2026-12-13 首次发布受限；2026-12-16 已建立[独立仓库](https://github.com/wulinjun007/game-interaction-atlas)。[站点入口](https://wulinjun007.github.io/game-interaction-atlas/) · [构建记录](https://github.com/wulinjun007/game-interaction-atlas/actions) |

## 五轮可核对优化

| 轮次 | 发现 → 修改 | 可核对的证据 |
| --- | --- | --- |
| 1 文案 | 「一次按下之后」不说明问题 → 首页直接问“没收到回执，能再按吗？”；实验按实际状态写原因与下一步。[GOV.UK Frontend](https://github.com/alphagov/govuk-frontend) 作为文字与操作入口参照。 | 首页、实验三种情境与搜索无结果 |
| 2 导航 | 评审与研究入口容易被埋没 → 首屏给样题入口，页脚留工作流；搜索给真实词例。参考 [Primer](https://primer.style/product/components/dialog/) 和 [Carbon 空态](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states)。 | 键盘打开和关闭搜索、空结果、路由与返回 |
| 3 图示 | 多块并列不易对上时间 → 用三列时间、两行视角的语义表，标出系统已提交而玩家还不知道；窄屏保留可读分支。参考 [W3C 状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)。 | 两行三列、20 张机制图、三条分支、320 像素回归 |
| 4 动效 | 状态文字的位移没有额外信息 → 删除位移，只对打开对话框及状态变更做短淡入；正常文本、焦点与状态图不依赖动画。参考 [Carbon Motion](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview)、[Motion useReducedMotion](https://motion.dev/docs/react-use-reduced-motion)。 | 关闭动态效果仍能完成实验；布局不依赖动画 |
| 5 盲点回归 | 导出可能把预期误当成观察 → 分开两栏并验证运行前后；回归所有详情、链接分类和下载。参考 [Storybook 的独立状态测试思路](https://github.com/storybookjs/storybook)，未安装运行时组件库。 | Chrome 端到端检查空导出、实测导出、8 处 axe；真人盲读未做，不保证每个人都感受不到 AI |

新增付费无；使用现有服务可能计入该服务额度。是否存在真实业务净收益，尚无足够样本。
