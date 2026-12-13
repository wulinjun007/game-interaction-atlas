/* Suitability ratings are task-specific judgments, not test results. */
globalThis.ATLAS_WORKFLOWS = [
  ["langchain-ai/langgraph",[9,9,10,9],"Python 本机；可另配 Studio","本地 Ollama、远程 SDK；由图节点路由","StateGraph → interrupt → resume","本机文件及应用选用的 checkpoint DB","https://docs.langchain.com/oss/python/langgraph/interrupts","模型调用放在节点内；有副作用的步骤单独持久化。","gate"],
  ["pydantic/pydantic-ai",[9,9,9,9],"Python 本机程序","本地兼容端点、远程 provider；由应用路由","Agent → 结构化输出 → 审核","结果由应用存；耐久性需要后端","https://pydantic.dev/docs/ai/capabilities/durable_execution/overview/","用结构化输出拒绝不带证据编号的评审。","gate"],
  ["n8n-io/n8n",[9,9,9,7],"自托管服务，本机浏览器","Ollama 与远程节点；Switch 分流","节点 → Executions → 人工判断","自托管执行历史；外发取决于节点","https://github.com/n8n-io/self-hosted-ai-starter-kit","把每次执行 ID 对齐评审稿，不把可重试等同于恰好一次。","gate"],
  ["langgenius/dify",[8,9,8,7],"自托管 Web","模型供应商插件和节点；按流程配置","Workflow → 分支 → 人工输入","部署存储与插件外发均须审计","https://github.com/langgenius/dify","把证据提取和意见生成放在分开的节点。","flow"],
  ["langflow-ai/langflow",[8,9,7,9],"本机 Python 服务、浏览器","组件可接本地或云端；按流绑定","输入 → 组件 → 输出","实例 DB / 文件；外发看组件","https://github.com/langflow-ai/langflow","同一份样题分别接两个模型，不混入工具变化。","flow"],
  ["FlowiseAI/Flowise",[8,9,8,6],"本地 Node 服务、浏览器","各节点绑定 Ollama 或 API","Agentflow → 条件 → 人工输入","实例自选 DB；推理看提供方","https://github.com/FlowiseAI/Flowise","把不可自动拍板的环节留在 Human Input。","flow"],
  ["simstudioai/sim",[8,8,8,9],"自托管 Web","模型块和路由块；本地连通须配置","模型块 → 路由 → 日志","部署数据库；节点可能外发","https://github.com/simstudioai/sim","用块连线把不同模型的职责展示出来。","flow"],
  ["crewAIInc/crewAI",[8,8,8,9],"Python 本机程序","模型由角色配置；本地端点需核对","Flow → Crew → Task","Flow 可配置持久化；任务产物另存","https://github.com/crewAIInc/crewAI","以任务输出文件交接，避免只留角色聊天。","flow"],
  ["google/adk-python",[8,8,8,9],"Python CLI/Web","由模型适配器选择；本地路径另验","Agent → delegation → session","Session/Artifact 服务由应用选配","https://github.com/google/adk-python","把证据文件与会话状态分开。","flow"],
  ["deepset-ai/haystack",[8,8,7,9],"Python 本机程序","组件绑定本地或远程生成器","Pipeline → Router → 生成器","语料、追踪和结果由应用配置","https://github.com/deepset-ai/haystack","先用确定性规则筛证据，再问模型。","flow"],
  ["microsoft/agent-framework",[8,7,8,9],"Python 或 .NET 本机","客户端绑定提供方；本地兼容性待试","Workflow → Agent → checkpoint","按配置保存；不默认本机文件","https://github.com/microsoft/agent-framework","对交接定义独立消息类型。","flow"],
  ["huggingface/smolagents",[8,8,6,9],"Python 本机程序","本地模型与 API 适配；角色显式传入","Manager → managed agent → 文件","默认运行内状态；应用负责保存","https://github.com/huggingface/smolagents","给抽取角色最小工具集；不要运行不可信代码。","flow"],
  ["eigent-ai/eigent",[7,8,7,9],"桌面与本地服务","可配模型；逐任务路由需另验","Workforce → 子任务 → 输出","工作目录与服务各自审计","https://github.com/eigent-ai/eigent","参考桌面任务面板，不依赖自动完成声明。","flow"],
  ["conductor-oss/conductor",[7,5,10,9],"本机编排服务、浏览器","无内置推理；由 Worker 执行","Workflow → Worker → 重试/人工门","编排数据由服务部署管理","https://github.com/conductor-oss/conductor","借用任务 ID 和重试边界，模型另接。","flow"],
  ["cline/cline",[7,8,6,9],"编辑器客户端","本机或远程提供方；手动配置为主","Plan → Act → checkpoints","工作区文件本机；请求可能外发","https://github.com/cline/cline","用 diff 和授权审阅，不把回退当服务侧去重。","client"],
  ["continuedev/continue",[7,8,6,9],"编辑器或 CLI","模型角色配置；有本地和远程适配","规则 → Agent → diff","工作区本机；推理依配置","https://github.com/continuedev/continue","把系统状态契约写成项目规则。","client"],
  ["open-webui/open-webui",[6,9,6,6],"自托管 Web","Ollama 与 OpenAI 兼容地址；选模型","模型选择 → 对话 → 导出","实例 DB；不同模型有不同数据流","https://github.com/open-webui/open-webui","做同题对照；默认并非耐久多 Agent。","client"],
  ["LibreChat-AI/LibreChat",[6,8,6,9],"自托管 Web","兼容端点；模型或 Agent 由界面选","选端点 → Agent → 会话","部署数据库；远程端点接收输入","https://github.com/LibreChat-AI/LibreChat","分开配置模型与角色，保存对话作参考。","client"],
  ["CherryHQ/cherry-studio",[6,9,5,8],"本机桌面客户端","本机及远程 provider；切换为主","选 Provider → Assistant → 导出","客户端存储；远程 provider 接收上下文","https://github.com/CherryHQ/cherry-studio","适合人工对照；不当作自动恢复调度器。","client"],
  ["Mintplex-Labs/anything-llm",[6,8,5,9],"桌面或自托管","本机与远程 LLM；工作区配置","Workspace → 检索 → Agent","工作区部署存储；模型选择决定外发","https://github.com/Mintplex-Labs/anything-llm","在工作区隔离资料，评审决策另存。","client"]
];
