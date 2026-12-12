(() => {
  const topics = [
    ["intent","01","玩家、意图与认知","由玩家要完成的任务出发，区分意图、注意力与所见信息。","focus","观察玩家是否能在不被告知答案时说出下一步，以及为什么要做。","新手看到「强化成功率」却不知道材料会不会消耗；提示当前目标、代价和可撤回边界。","把新手卡顿归因于读字慢，继续增加说明，而没发现目标和按钮没有对应。","让第一次接触的玩家在操作前复述目标与风险；区分找不到、看不懂和不愿做。",["目标与代价预览","从已知目标设计入口","区分首次与熟练使用"],["mda","apx","riot"]],
    ["input","02","输入与映射","分清物理输入、逻辑动作和当前上下文。","gamepad-2","先列逻辑动作，再写设备映射、冲突优先级、重复输入与取消条件。","键鼠 E、手柄 A 与触控按钮都请求「交互」；打开菜单后优先交给菜单，而非穿透到场景。","只给拖拽入口，或改了键位却仍显示默认图标。","用键鼠与手柄走同一条主路径，覆盖改键、设备切换、冲突、长按中断与返回。",["设备无关动作","明确输入优先级","支持单击替代长按"],["godot","bevy","xag-input","sony"]],
    ["feedback","03","响应与反馈","分清系统已收到、正在处理和已生效。","activity","给动作可感知的因果线索；把反馈通道与语义一一对应。","拾取时先显示动作被接受，再在道具入包后更新数量。关键结果不只靠颜色、声音或震动。","按钮先播成功动画，随后服务器拒绝；或把按钮变灰但不说原因。","操纵延迟与失败条件，核对玩家能否区分收到、拒绝、完成，以及知道下一步。",["先响应，后确认","基于信息优先级选通道","减少装饰与提示竞争"],["riot","apx","tlou"]],
    ["state","04","状态与异常","用可观察状态和合法转换代替一串界面。","git-branch","明确定义当前状态、触发、守卫条件、结果和权威来源。","奖励领取经过可领取、提交中、已领取、明确失败或结果未知；重连时先查询记录。","超时等于失败，立即放行再次领取；用户可能看到重复奖励或不一致结果。","逐条走状态表：连点、断网、重连、离开再进入、迟到回执，核对每次转换及副作用。",["显式状态机","超时后查原结果","按请求去重"],["boardgame","xag-nav","godot"]],
    ["rules","05","规则与代价","让玩家理解什么可做、需要什么、改变什么。","sliders-horizontal","规则表不只写按钮启用条件，也写资源、影响范围、例外和不可逆点。","配装预览明确将替换哪个位置、改哪些属性、是否动用其他角色的装备。","统一写「无法操作」，不区分材料不足、阶段不允许和目标不合法。","做一组满足与不满足前置条件的成对任务；核对玩家是否能预测结果，以及系统是否始终一致。",["前置条件可见","高代价操作预览","失败原因可行动"],["mda","boardgame","genshin"]],
    ["learning","06","学习与引导","逐步建立可迁移的操作心智模型。","graduation-cap","把第一次提示放在相关目标出现时；练习、反馈、脱离提示各有验收。","首次越障时给低代价练习段，后续以不同情境复测，提供可重新触发的帮助。","教程能点完，但删掉箭头就不会；强制流程还阻碍已有经验的玩家。","分别记录提示下完成与无提示迁移；比较跳过、重玩、练习失败和恢复路径。",["情境中提示","渐进撤掉脚手架","帮助可回看"],["apx","frictional","xag-nav"]],
    ["ui","07","界面与信息层级","界面承载现在要决定的信息，而不是一切可显示的数据。","panels-top-left","按任务区分常驻 HUD、临时提示、详情面板与阻断性确认；同时设计焦点和返回。","背包支持筛选与搜索；退出物品详情时回到原物品和滚动位置。","视觉选中与手柄焦点不一致；大字模式把返回按钮挤出屏幕。","沿进入、查找、过滤、详情、返回做键盘或手柄遍历，大字和窄屏另做复核。",["可预测焦点","状态、图标和文本互证","保留返回上下文"],["hig","xag-nav","wcag","imgui"]],
    ["space","08","镜头与空间","让玩家知道自己、可交互目标和变化结果在哪里。","scan","分别处理可见性、可达性和方向感；镜头运动应服务当前意图。","目标离屏时用带方向的提示；到达附近再切为环境标记，遮挡时提供候选呈现。","为了展示演出抢夺镜头控制，玩家恢复操作时已失去方向感。","从不同方位、遮挡和视野设置接近同一目标；增加低运动模式，记录迷失和重定向。",["离屏方向线索","目标与镜头各自可控","明确遮挡优先级"],["tlou","openra","riot"]],
    ["timing","09","时序与节奏","区分输入窗口、响应延迟、读得完的时间和结果确认。","timer","分别规定按下、接受、反馈、结算和恢复可控；时间窗口按目标设备和玩家实测。","冲刺可有动作缓冲；联网装备变更分本地反馈和权威确认，不把两者混成一个动画。","为了手感加长特效，结果禁用玩家输入的区间变长却没有明确告知。","标记各时点，按平台、帧率、延迟和玩家经验分层；检查是否有节奏门槛或误触。",["输入窗口与演出解耦","低运动替代仍保留语义","超时显示不确定"],["bevy","forza","xag-input","wcag"]],
    ["evaluation","10","评估与验证","把设计意见变成可反驳、可复测的命题。","clipboard-check","区分实现正确、玩家理解、体验合适和业务影响。每个命题都需要相应证据。","重做配装界面，分别测试找得到方案、预判替换对象、执行成功与改回旧方案。","完成一次内部冒烟就说所有玩家都更满意，或用页面停留时间代替理解。","给出任务、样本和分母；同时记录首试成功、错误类型、恢复路径及访谈，不合成一个万能分数。",["任务定义与分母","行为和陈述交叉核对","保留失败样本与未知"],["mda","apx","xag-nav","wcag"]]
  ].map(([id,no,title,desc,icon,call,example,trap,test,keys,refs]) => ({id,no,title,desc,icon,call,example,trap,test,keys,refs}));

  const patterns = [
    ["p-mapping","动作与设备解耦","输入","同一逻辑动作由不同输入设备触发。","跨设备、需要改键、设备热切换。","分开「动作 ID」「绑定」「图标」「输入上下文」；变更绑定时同步变更提示。","避免只刷新显示图标、实际输入仍走原键。","改键、切换设备、进入菜单后各做一次，核对行为与提示一致。",["input","ui"],["godot","xag-input"]],
    ["p-focus","可预测焦点与返回","导航","进入、移动、关闭后的焦点位置保持可推断。","手柄菜单、多列卡片、大字重排。","首次进入聚焦合理目标；明确方向邻接；关闭返回触发点，触发点消失则择邻近对象。","不要把二维网格机械处理成首尾循环。","键盘与手柄逐项遍历空列表、筛选、模态和返回；检查有且只有一个主焦点。",["ui","input"],["xag-nav","wcag"]],
    ["p-pending","把处理与成功分开","反馈","收到请求、权威完成和失败是不同消息。","远程提交、动画延后、加载或结算。","立即反馈收到；展示可撤销与否；只在提交确认后显示成功与更新资源。","处理中不出现「已成功」；不要以动画结束代替提交。","模拟响应延迟、明确拒绝与重复输入，核对状态、文案和数量。",["feedback","state","timing"],["boardgame","apx"]],
    ["p-reconcile","结果未知，先查再试","状态","超时意味着没有得到结论，不代表没有发生。","联网奖励、购买、存档或组队。","保留同一请求标识；查询权威状态；确认未提交才提供重试。","不能使用静默重试掩盖可能重复的副作用。","分别模拟回执丢失但已提交、未提交和仍未知，核对不会重复写入。",["state","feedback","timing"],["boardgame"]],
    ["p-cost","先给代价，再让玩家确认","决策","把重大、不可逆、跨对象变更在操作前显性化。","配装覆盖、消耗稀缺物、移出队伍。","对照操作前后的资源和对象，用具体动词确认；提供成本更低的取消或撤回。","低风险高频动作不要一律插入确认弹窗。","玩家确认前复述影响对象与成本；确认后能说明如何恢复，或明确不能恢复。",["intent","rules"],["genshin","mda"]],
    ["p-cue","关键线索多通道表达","反馈","重要信息不依赖单一感官。","离屏事件、颜色区分、节奏或警示。","提供图形与文字，按需加声音或触觉；保证不同方式表达同一变化。","多通道不等于同步堆特效；注意信息优先级与遮蔽。","关闭声音、降低视觉特效并分别验证依然能做决定。",["feedback","space","ui"],["apx","tlou","riot"]],
    ["p-teach","情境练习与迁移","教学","在需要时教，在新情境中验证玩家真的学会。","首次玩法、进阶动作、回归玩家。","安排低代价尝试；以直接结果反馈；下一段移除提示，再提供自助回看。","教程完成率高不等于独立掌握。","比较首次提示、无提示近迁移、远迁移；记录提示依赖与失败恢复。",["learning","evaluation","intent"],["apx","frictional"]],
    ["p-camera","离屏方向与镜头归还","空间","给方向但不夺走控制，并在必要演出后保留定向。","探索路线、俯视战场、目标出画。","离屏提示结合方位和类别；展示结束恢复玩家朝向或明确新的镜头目标。","不要把不可达目标画成近处可直接交互。","从四个角度和两种遮挡进入；验证低运动与默认模式都可定位。",["space","ui","timing"],["tlou","openra"]],
    ["p-window","动作缓冲与取消窗口","时序","提前输入何时收下、动作何时可中断，需要分别规定。","动作游戏、连段与高密度输入。","定义缓冲长度、覆盖优先级、取消条件；阶段切换清理无效缓存，避免跨场景触发。","不以一个固定毫秒数套所有平台或动作。","试边界前后输入、连按、低帧率和切菜单；核对记录的状态与实际动作。",["timing","input","state"],["bevy","xag-input"]],
    ["p-preview","条件解释与行动入口","决策","不可用并不等于不可理解。","锁定入口、兑换限制、道具不足。","区分未达成条件、无法作用于当前对象与暂不可用；给可行下一步。","隐藏必要规则或用同一个失败提示覆盖所有原因。","设计两个不同拒绝原因，检查玩家能否选择不同恢复路径。",["rules","feedback","intent"],["apx","mda"]],
    ["p-motion","可调整的动作表现","时序","减少镜头、背景或闪动，关键语义仍可获得。","屏幕震动、动态背景、长演出。","把镜头摇晃和玩法状态解耦；关闭后保留方向、强度或结算提示。","不把低运动当作降低难度的同义词。","打开减少动态效果、关闭声音，验证结果辨认与主要动作完成。",["timing","space","feedback"],["forza","tlou","wcag"]],
    ["p-metrics","用任务证据验收","评估","用具体任务与记录支持设计判断。","方案对比、交付验收、回归。","前置假设、成功门槛与分母；收集行为、错误与口述，并注明装置和样本限制。","不将模拟、内部可用性和真实玩家效果混报。","保留原始观察、异常与复测版本；证据不足时不宣布效果。",["evaluation","learning"],["apx","mda","xag-nav"]]
  ].map(([id,title,tag,desc,when,how,trap,test,topics,refs]) => ({id,title,tag,desc,when,how,trap,test,topics,refs}));

  const sources = [
    ["mda","MDA: A Formal Approach to Game Design and Game Research","研究","Hunicke、LeBlanc、Zubek / AAAI","区分机制、运行中的动态与玩家体验。","https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/"],
    ["hig","Human Interface Guidelines","官方规范","Apple Developer","层级、排版、自适应布局与输入。","https://developer.apple.com/design/human-interface-guidelines/"],
    ["xag-input","Xbox Accessibility Guideline 107","官方规范","Microsoft Gaming","输入替代、可重映射及操作负担。","https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107"],
    ["xag-nav","Xbox Accessibility Guideline 112","官方规范","Microsoft Gaming","可预测焦点、复杂界面的替代路径及返回。","https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112"],
    ["apx","Accessible Player Experiences","行业方法","AbleGamers","从玩家如何接收信息、发出指令和面对挑战诊断障碍。","https://ablegamers.org/our-programs/accessibility-unlocked/apx/"],
    ["gag","Game Accessibility Guidelines","行业方法","行业协作指南","评审时按输入、视觉、听觉和理解等维度筛查。","https://gameaccessibilityguidelines.com/full-list/"],
    ["igda","IGDA Game Accessibility SIG Guidelines","行业方法","IGDA Game Accessibility SIG","选取基础可达性要求并结合自己的类型复核。","https://igda-gasig.org/get-involved/sig-initiatives/resources-for-game-developers/sig-guidelines/"],
    ["wcag","WCAG 2.2","官方规范","W3C","本站网页的可达性参考，不等同于游戏合规认证。","https://www.w3.org/TR/WCAG22/"],
    ["diataxis","Diátaxis","行业方法","Daniele Procida","让解释、参考、实践任务分别服务不同阅读意图。","https://diataxis.fr/"],
    ["godot","Godot / Using InputEvent","开源文档","Godot Engine","检查 InputMap 与事件分发；运行时映射的持久化需另做。","https://docs.godotengine.org/en/stable/tutorials/inputs/inputevent.html"],
    ["bevy","Bevy / Input examples","开源文档","Bevy","对照手柄连接、输入事件、震动与触控取消示例。","https://github.com/bevyengine/bevy/blob/main/examples/README.md#input"],
    ["boardgame","boardgame.io / Phases","开源文档","boardgame.io","阶段改变可执行动作及回合顺序；适用回合制语境。","https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/phases.md"],
    ["openra","OpenRA / Gameplay Features","开源文档","OpenRA","公开说明战争迷雾、指令与任务差异，可作为 RTS 样本。","https://www.openra.net/"],
    ["imgui","Dear ImGui / FAQ","开源文档","ocornut","检查调试工具的输入捕获边界；并非玩家 UI 通用组件库。","https://github.com/ocornut/imgui/blob/master/docs/FAQ.md"],
    ["riot","Riot Games / Visual Effects","开发者原文","Riot Games","战斗特效在表现力与玩法清晰度之间如何取舍。","https://www.riotgames.com/en/artedu/visual-effects"],
    ["tlou","The Last of Us Part II / Accessibility","开发者原文","Naughty Dog","高对比场景、提示音和镜头舒适度的官方功能说明。","https://www.naughtydog.com/blog/the_last_of_us_part_ii_accessibility_features_detailed"],
    ["forza","Forza Horizon 5 / Accessibility","开发者原文","Playground Games / Xbox Wire","记录游戏速度、字幕、通知时间和动态背景等可调整项。","https://news.xbox.com/en-us/2021/11/04/gaming-for-everyone-the-accessibility-features-of-forza-horizon-5/"],
    ["splatoon","Splatoon 3 / Update History","开发者原文","Nintendo","更新日志记录三色对战中色彩锁定开启时的墨色调整。","https://www.nintendo.com/en-gb/Support/Nintendo-Switch/Game-Updates/Splatoon-3-Update-History-2358763.html"],
    ["genshin","原神 / 圣遗物快速装备预设","开发者原文","HoYoverse","5.7 开发者讨论说明保存和切换自定义方案。","https://genshin.hoyoverse.com/en/news/detail/156641"],
    ["frictional","Amnesia: Rebirth / Adventure Mode","开发者原文","Frictional Games","开发日志区分冒险模式对恐惧机制与威胁的改变。","https://frictionalgames.com/2021-03-adventure-mode-for-amnesia-rebirth/"],
    ["sony","Access Controller / Profiles","设备官方说明","PlayStation","配置档、按键映射、持续按压切换与基线恢复。","https://www.playstation.com/en-gb/support/hardware/access-profiles/"]
  ].map(([id,title,tag,org,desc,url]) => ({id,title,tag,org,desc,url}));

  const cases = [
    ["c-genshin","原神","资源管理","圣遗物快速装备预设","中国团队 · HoYoverse","5.7 开发者讨论明确说明快速装备支持保存和切换自定义方案。","把反复比较与执行抽象成可复用方案。做类似功能时要额外处理装备被占用、方案过期和恢复。","试前查看玩家能否复述被替换对象，再记录完成一套配装及恢复到旧方案的结果。","官方功能说明不含成功率、节省时间或实际玩家反馈。",["rules","intent","ui"],["p-cost","p-preview"],"genshin"],
    ["c-tlou","The Last of Us Part II","感知与反馈","高对比画面与行动提示音","美国团队 · Naughty Dog","官方详细列出高对比显示、行动提示音、导航辅助和镜头舒适度设置。","把理解场景的关键线索与环境画面拆开。借鉴可调通道，而非直接照抄一种配色。","用拾取与越障两类任务，对照仅画面与辅助线索开启情境，记录识别与恢复。","文章是功能说明，不能从中量化特定人群的效果。",["feedback","space","timing"],["p-cue","p-motion"],"tlou"],
    ["c-forza","Forza Horizon 5","操作时序","游戏速度、通知与背景可调","英国团队 · Playground Games","官方说明可降低游戏速度、调整通知时长，并关闭动态背景。","输入窗口、阅读时间和表现运动应分别调节；降低一个维度的负担不自动改变目标。","分开调速度和提示时间，记录错误分型、反应时间与体验陈述。","该发布说明不证明不同玩法都遵循相同规则，也不提供效果量。",["timing","learning","evaluation"],["p-motion","p-metrics"],"forza"],
    ["c-splatoon","Splatoon 3","感知与反馈","对战墨色的色彩锁定","日本团队 · Nintendo","官方更新日志写到调整开启 Color Lock 时三色对战的墨色。","同一个颜色规则在多队伍对战中要按组合重新验证；重要区分还可增加图形和文本。","覆盖双队伍和多队伍、不同地图背景及强特效时刻，记录辨识错误。","更新日志不等于色觉用户测试，也不证明全模式可辨认。",["feedback","ui"],["p-cue"],"splatoon"],
    ["c-amnesia","Amnesia: Rebirth","规则与挑战","冒险模式重配挑战成本","瑞典团队 · Frictional Games","官方博文确认冒险模式取消主动恐惧机制，并调整威胁以强调探索。","挑战结构可拆成目标、障碍与代价。同一探索目标可以提供不同代价结构。","比较两种模式下玩家理解目标、探索路线及中途退出的原因。","这是该作模式取舍，不意味着所有游戏都该降低或删除威胁。",["rules","learning","intent"],["p-teach","p-preview"],"frictional"],
    ["c-lol","League of Legends","感知与反馈","战斗特效的视觉优先级","美国团队 · Riot Games","Riot 的视觉特效教学说明表现力与准确传达动作或状态需要平衡。","按决策的紧急性分配视觉强度；重要判定线索不能被皮肤和背景的效果吞掉。","让观察者从多技能并发片段判别来源、范围和优先规避对象，记录混淆。","来源为设计方法，不把假设测试当作 Riot 的数据。",["feedback","space","evaluation"],["p-cue","p-metrics"],"riot"],
    ["c-openra","OpenRA","空间与指令","战争迷雾与信息边界","国际开源社区 · OpenRA","项目官方页说明包含战争迷雾、攻击移动等 RTS 功能。","区分系统实际状态、当前可见状态与历史推断；界面不要把推断画成确定事实。","用视野获得、离开视野、再发现三类任务验证图标与选择反馈。","引用公开功能并作模式分析，未跑客户端或测玩家。",["space","state","rules"],["p-camera","p-preview"],"openra"],
    ["c-access","PlayStation Access","输入设备","配置档、改键与基线恢复","日本品牌 · PlayStation","官方支持文档记录按键分配、持续按压切换和切回基线配置。","给玩家可切换的控制方案，也保留可达的恢复路径，避免调错后进不去设置。","在保持基础确认、返回可用的前提下完成改键、切换与恢复。","这是设备层案例，不代表每个游戏玩法均已针对该设备设计。",["input","ui"],["p-mapping","p-focus"],"sony"]
  ].map(([id,title,tag,desc,org,fact,insight,test,limit,topics,patterns,ref]) => ({id,title,tag,desc,org,fact,insight,test,limit,topics,patterns,ref}));

  const repos = [
    ["godotengine/godot",122016,"输入动作、焦点与事件分发的引擎参考。"],
    ["ocornut/imgui",77458,"调试面板、输入捕获；不作为玩家界面标杆。"],
    ["bevyengine/bevy",50384,"分设备的输入、手柄连接和事件示例。"],
    ["raysan5/raylib",35970,"适合拆解低层输入与简单原型循环。"],
    ["4ian/GDevelop",29948,"事件驱动的规则原型与编排。"],
    ["BabylonJS/Babylon.js",26644,"浏览器 3D 镜头与场景拾取参考。"],
    ["libgdx/libgdx",25614,"跨设备输入及 Scene2D 场景 UI。"],
    ["cocos2d/cocos2d-x",19284,"跨平台 2D 事件和游戏 UI 的历史实现参考。"],
    ["kitao/pyxel",18730,"较简单的离散输入和游戏循环。"],
    ["ellisonleao/magictools",18020,"开发工具索引；不是原始研究证据。"],
    ["OpenRA/OpenRA",17965,"可观察的 RTS 选择、可见性及指令机制。"],
    ["aframevr/aframe",17743,"空间输入、凝视与射线交互的框架候选。"],
    ["playcanvas/engine",17477,"浏览器 3D 输入、场景与相机实现候选。"],
    ["MonoGame/MonoGame",14717,"多平台输入、更新与呈现分离。"],
    ["SFTtech/openage",14685,"RTS 模拟与界面分离参考；非原版源码。"],
    ["luanti-org/luanti",13962,"体素世界、物品栏和模组交互候选。"],
    ["hajimehoshi/ebiten",13707,"小型跨平台 2D 输入与更新循环。"],
    ["skypjack/entt",13324,"实体与状态组织的实现背景；不是界面规范。"],
    ["jrouwe/JoltPhysics",13081,"物理碰撞及空间反馈的技术背景。"],
    ["boardgameio/boardgame.io",12508,"回合制阶段、动作合法性和权威游戏状态。"]
  ].map(([title,stars,desc],i) => ({title,stars,desc,rank:i+1,url:"https://github.com/"+title}));

  const loop = [
    ["focus","意图","我想补给","玩家先产生目标，而非先看到一个按钮。","intent"],
    ["scan","感知","发现补给舱","轮廓、位置和提示让目标在环境中可见。","space"],
    ["signpost","决策","预判消耗与结果","明示消耗、限制与成功后会发生什么。","rules"],
    ["gamepad-2","输入","请求开启","设备输入被映射为统一的交互动作。","input"],
    ["git-branch","响应","校验并提交","系统检查资源与状态，之后才提交结果。","state"],
    ["activity","反馈","收到结果","收到、处理中、失败和完成不能混用。","feedback"],
    ["refresh-cw","新状态","补给到账，目标更新","资源变化和可采取的下一步闭合循环。","evaluation"]
  ];

  const checklist = [
    ["intent","玩家能在操作前说明当前目标与下一步。"],
    ["rules","玩家能看出前置条件、成本、影响范围和不可逆点。"],
    ["input","目标设备均可完成；换设备、改键和长按替代已验证。"],
    ["feedback","接受、处理中、拒绝、未知与成功有可区分的反馈。"],
    ["state","覆盖连点、超时、离开、重连和迟到回执，不重复落账。"],
    ["ui","焦点和页面返回可预测；缩放后仍可读可达。"],
    ["space","视角、目标遮挡和低运动选项不会阻断定位。"],
    ["timing","窗口、延迟和通知时长按平台及场景验证。"],
    ["learning","至少验证一个不带提示的迁移任务。"],
    ["evaluation","记录任务、分母、错误、恢复及未测试范围。"]
  ];

  globalThis.ATLAS = {topics, patterns, cases, sources, repos, loop, checklist,
    snapshot:{date:"2026-12-13", total:10415, query:"topic:game-engine archived:false fork:false",
      url:"https://github.com/search?q=topic%3Agame-engine+archived%3Afalse+fork%3Afalse&type=repositories&s=stars&o=desc"}};
})();
