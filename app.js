(() => {
  "use strict";
  const db = globalThis.ATLAS;
  const main = document.querySelector("main");
  const dialog = document.querySelector("dialog");
  const searchInput = document.querySelector("#search-input");
  const sourceById = new Map(db.sources.map(item => [item.id, item]));
  const topicById = new Map(db.topics.map(item => [item.id, item]));
  const names = {topics:"知识框架", patterns:"设计模式", cases:"游戏案例", sources:"资料与开源", lab:"交互实验", review:"评审清单", bench:"补给舱评审", workflows:"工作流与设计参考"};
  const number = new Intl.NumberFormat("zh-CN");
  let loopIndex = 0;
  let filter = "all";
  let priorPage = "";
  let searchTrigger;

  const escape = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${globalThis.ATLAS_ICONS[name] || ""}</svg>`;
  const ext = (url, label, extra = "") => `<a ${extra} href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ${icon("arrow-up-right")}</a>`;
  const more = (href,label) => `<a class="more" href="${href}">${label} ${icon("chevron-right")}</a>`;
  const route = (page,id) => `#/${page}${id ? "/"+id : ""}`;
  const anchors = (page, items) => items.map(e=>`<a class="tag-link" href="${route(page,e.id)}">${escape(e.title)}</a>`).join("");
  const head = (title,desc,label) => `<div class="wrap page-head">${label ? `<p class="kicker">${label}</p>` : ""}<h1>${title}</h1><p class="intro">${desc}</p></div>`;
  const drill = (label,html) => `<section class="drill"><h2>${label}</h2>${html}</section>`;
  const para = s => `<p>${escape(s)}</p>`;
  const crumbs = page => `<nav class="crumbs" aria-label="当前位置"><a href="#/">总览</a>${icon("chevron-right")}<a href="${route(page)}">${names[page]}</a></nav>`;
  const refLinks = ids => `<ul class="ref-list">${ids.map(id => {const s=sourceById.get(id); return `<li>${ext(s.url,s.title)}<span>${s.tag} · ${s.org}</span></li>`;}).join("")}</ul>`;
  const tint = (i) => ["blue","teal","amber","blue","violet","teal","blue","violet","amber","teal"][i%10];
  const bench=globalThis.ATLAS_BENCH;
  const benchHelpers={head,more,ref:ext,icon,escape};

  function home() {
    return `<div class="home">
      <section class="wrap home-heading">
        <h1>游戏交互设计知识库</h1>
        <p class="intro">玩家按下按钮后，系统做了什么？玩家又怎么知道？</p>
        <div class="quick-links"><a href="#/topics">知识框架 ${icon("chevron-right")}</a><a href="#/bench">补给舱评审 ${icon("chevron-right")}</a><a href="#/workflows">工作流对照 ${icon("chevron-right")}</a></div>
      </section>
      <section class="wrap moment-wrap" aria-labelledby="moment-title">
        <div class="moment">
          <img src="./assets/controller.webp" alt="" width="1920" height="640" fetchpriority="high">
          <div class="moment-content">
            <p class="moment-label">交互实验 · 补给舱</p>
            <h2 id="moment-title">没收到回执，能再按吗？</h2>
            <p>用一张通行证打开补给舱。对照到账、被拒绝和没收到回执，看看补给数何时更新。</p>
            <a class="button moment-button" href="#/lab">打开交互实验 ${icon("arrow-right")}</a>
          </div>
        </div>
      </section>
      <section class="wrap loop-section" aria-labelledby="loop-heading">
        <div class="section-head"><div><h2 id="loop-heading">玩家交互回路</h2><p>每一次操作，都在更新玩家对游戏世界的理解。</p></div>${more("#/topics","查看知识框架")}</div>
        <div class="loop-steps" role="group" aria-label="回路步骤">${db.loop.map(([i,label],index) => `<button class="loop-step" type="button" data-step="${index}" aria-controls="loop-detail" aria-pressed="${index===loopIndex}"><span class="loop-icon">${icon(i)}</span><span>${label}</span></button>`).join("")}</div>
        <div class="loop-detail" id="loop-detail" aria-live="polite">${loopDetail()}</div>
      </section>
      <section class="catalog-strip" aria-labelledby="cards-heading"><div class="wrap">
        <div class="section-head"><div><h2 id="cards-heading">十个知识层</h2><p>从具体设计问题出发，追到规则、交互与验收。</p></div>${more("#/topics","全部条目")}</div>
        <div class="topic-grid">${db.topics.map(topicTile).join("")}</div>
      </div></section>
      <section class="wrap home-paths" aria-label="更多入口">
        ${[["layers","设计模式","改键、长按替代、失败与恢复。","patterns"],["library-big","游戏案例","《最后生还者 第二部》《斯普拉遁 3》等团队的公开记录。","cases"],["clipboard-check","评审清单","核对设计和测试证据，导出 Markdown。","review"]].map(([i,t,d,r])=>`<a href="${route(r)}">${icon(i)}<div><h2>${t}</h2><p>${d}</p></div>${icon("chevron-right")}</a>`).join("")}
      </section>
    </div>`;
  }

  function loopDetail() {
    const [, ,title,desc,topic]=db.loop[loopIndex];
    return `<span class="loop-count">${String(loopIndex+1).padStart(2,"0")} / 07</span><div><strong>${title}</strong><p>${desc}</p></div>${more(route("topics",topic),"对应知识")}`;
  }

  function topicTile(item,index) {
    return `<a class="topic-tile" href="${route("topics",item.id)}"><div class="tile-top"><span class="tile-icon ${tint(index)}">${icon(item.icon)}</span><span>${item.no}</span></div><h3>${item.title}</h3><p>${item.desc}</p><span class="tile-arrow">${icon("chevron-right")}</span></a>`;
  }

  function topics(item) {
    if (!item) return `${head("第一性原理框架","游戏交互的核心是让玩家意图变成玩家可以理解、控制和确认的世界变化。","知识框架")}
      <section class="wrap page-list"><div class="definition"><strong>四个基本问题</strong><p>玩家想做什么？系统允许什么？操作后实际改变了什么？玩家如何知道？</p></div>
      <div class="topic-grid">${db.topics.map(topicTile).join("")}</div></section>`;
    const related = db.patterns.filter(p=>p.topics.includes(item.id));
    const cases = db.cases.filter(c=>c.topics.includes(item.id));
    const current = db.topics.indexOf(item);
    const next = db.topics[(current+1)%db.topics.length];
    return `<div class="wrap article-shell">
      <aside class="article-side"><a class="side-title" href="#/topics">知识框架</a><nav aria-label="知识框架条目">${db.topics.map(t=>`<a href="${route("topics",t.id)}" ${t===item?'aria-current="page"':""}><span>${t.no}</span>${t.title}</a>`).join("")}</nav></aside>
      <article class="article">${crumbs("topics")}<p class="kicker">知识层 ${item.no} / 10</p><h1>${item.title}</h1><p class="intro">${item.desc}</p>
      ${drill("设计判断",para(item.call))}${drill("工作示例",para(item.example))}${drill("常见反例",para(item.trap))}${drill("如何验证",para(item.test))}
      ${drill("可复用要点",`<ul class="points">${item.keys.map(k=>`<li>${k}</li>`).join("")}</ul>`)}
      ${drill("相关模式",`<div class="tag-list">${anchors("patterns",related)}</div>`)}
      ${cases.length?drill("相关案例",`<div class="tag-list">${anchors("cases",cases)}</div>`):""}
      ${drill("原始资料",refLinks(item.refs))}<div class="next-link">${more(route("topics",next.id),"下一条："+next.title)}</div></article></div>`;
  }

  function collection(page,item) {
    const isCase = page==="cases";
    const list = db[page];
    if (item) return `<div class="wrap read-shell"><article class="article">${crumbs(page)}<p class="kicker">${item.tag}${isCase?" · "+item.org:""}</p><h1>${item.title}</h1><p class="intro">${item.desc}</p>
      ${isCase ? drill("公开事实",para(item.fact))+drill("可迁移判断",para(item.insight))+drill("建议验证",para(item.test))+drill("证据边界",para(item.limit))
      : drill("适用情境",para(item.when))+drill("怎样设计",para(item.how))+drill("避免误用",para(item.trap))+drill("验收方式",para(item.test))}
      ${drill("相关知识",`<div class="tag-list">${anchors("topics",item.topics.map(id=>topicById.get(id)))}</div>`)}
      ${isCase ? drill("相关模式",`<div class="tag-list">${anchors("patterns",db.patterns.filter(p=>item.patterns.includes(p.id)))}</div>`):""}
      ${drill("原始资料",refLinks(isCase?[item.ref]:item.refs))}
      </article></div>`;
    return `${head(names[page],isCase ?
      "用一手资料拆解不同团队的交互决策，分开记录公开事实、可迁移判断与证据边界。" :
      "当你遇到操作、反馈、导航或状态问题时，从一个已有模式开始推导。","参考库")}
      <section class="wrap page-list">
        ${filterBar(list)}
        <div class="entry-list" id="entries">${collectionRows(page,list)}</div>
      </section>`;
  }

  function filterBar(list) {
    return `<div class="filter-bar" role="group" aria-label="分类筛选">${["all",...new Set(list.map(item=>item.tag))].map(tag=>`<button type="button" aria-pressed="${filter===tag}" data-filter="${tag}">${tag==="all"?"全部":tag}</button>`).join("")}</div>`;
  }

  function collectionRows(page,list) {
    const items = list.filter(item=>filter==="all" || item.tag===filter);
    return `<p class="result-count" role="status">${items.length} 条记录</p>${items.map(item=>`<a class="entry-row" href="${route(page,item.id)}"><span class="entry-tag">${item.tag}</span><div><h2>${item.title}</h2><p>${item.desc}</p></div>${page==="cases"?`<span class="entry-org">${item.org}</span>`:""}${icon("chevron-right")}</a>`).join("")}`;
  }

  function sources(item) {
    if (item) return `<div class="wrap read-shell"><article class="article">${crumbs("sources")}<p class="kicker">${item.tag} · ${item.org}</p><h1>${item.title}</h1><p class="intro">${item.desc}</p>${drill("原始资料",refLinks([item.id]))}${drill("相关知识",`<div class="tag-list">${anchors("topics",db.topics.filter(t=>t.refs.includes(item.id))) || "此来源供横向查阅。"}</div>`)}</article></div>`;
    return `${head("全球资料与开源项目","原始论文、平台指南、开发团队案例，以及可读源码的游戏交互实现参考。","来源与方法")}
      <section class="wrap page-list sources">
        <div class="section-head"><div><h2>全球原始资料</h2><p>选编自论文、平台、开发团队及开源文档；并非全球穷尽调查。</p></div>${more("#/sources/github","查看 GitHub 前 20")}</div>
        ${filterBar(db.sources)}
        <div class="entry-list" id="entries">${sourceRows()}</div>
        <div class="section-head repo-heading" id="github-top20" tabindex="-1"><div><h2>GitHub 前 20</h2><p>${db.snapshot.date} · 按 Stars 降序 · API 返回约 ${number.format(db.snapshot.total)} 个匹配项</p></div>${ext(db.snapshot.url,"打开动态原榜",'class="more"')}</div>
        <div class="definition"><strong><code>${db.snapshot.query}</code></strong><p>快照用于发现实现资料。主题标签有覆盖偏差，Stars 不代表设计质量、许可证适用或维护状态。前 20 并非只收录引擎，亦非全球游戏 UX 榜。</p></div>
        <table class="repo-list"><thead><tr><th scope="col">序号</th><th scope="col">项目与用途</th><th scope="col">Stars</th></tr></thead><tbody>
          ${db.repos.map(r=>`<tr><td>${String(r.rank).padStart(2,"0")}</td><td>${ext(r.url,r.title)}<p>${r.desc}</p></td><td>${number.format(r.stars)}</td></tr>`).join("")}
        </tbody></table>
        <div class="next-link">${ext("https://github.com/wulinjun007/game-interaction-atlas/blob/main/QA.md","调研与验收记录",'class="more"')}</div>
      </section>`;
  }

  function sourceRows() {
    const items=db.sources.filter(item=>filter==="all" || item.tag===filter);
    return `<p class="result-count" role="status">${items.length} 条记录</p>${items.map(item=>`<div class="entry-row"><span class="entry-tag">${item.tag}</span><div><h3><a href="${route("sources",item.id)}">${item.title}</a></h3><p>${item.desc}</p></div><span class="entry-org">${item.org}</span>${ext(item.url,"原文",'class="source-out"')}</div>`).join("")}`;
  }

  const casesLab = {success:"成功",denied:"条件不足",unknown:"回执丢失"};
  let sim = {};
  function resetLab(mode = "success") {
    window.clearTimeout(sim.timer);
    sim = {mode,status:"ready",supplies:0,commits:0,log:[["就绪","补给舱已扫描。开启需要 1 张通行证。"]]};
  }
  const stateLabels = {ready:"可尝试开启",pending:"正在检查通行证",denied:"缺少通行证",unknown:"没收到回执",done:"补给已入账"};
  const stateWhy = {ready:"开启补给舱需要 1 张通行证。",pending:"系统已收到请求，还没确认补给是否到账。",denied:"没有扣除通行证，也没有发放补给。",unknown:"用「查询原请求」确认结果，不用重新申请。",done:"已确认获得 1 份补给。"};
  function lab() {
    return `${head("打开补给舱","选择一种情境，看看玩家收到的提示和系统记录是否一致。","交互实验")}
      <div class="wrap lab-layout">
        <section class="lab-tool" aria-label="补给舱实验">
          <div class="lab-top"><span>补给舱</span><button class="icon-button" type="button" data-lab="reset" aria-label="重置实验" title="重置实验">${icon("rotate-ccw")}</button></div>
          <fieldset class="scenarios"><legend>测试情境</legend>${Object.entries(casesLab).map(([mode,label])=>`<label><input type="radio" name="scenario" value="${mode}" ${sim.mode===mode?"checked":""}><span>${label}</span></label>`).join("")}</fieldset>
          <div id="lab-body"></div>
          <div class="lab-actions"><button class="button primary" type="button" data-lab="request">请求开启</button><button class="button secondary" type="button" data-lab="check">查询原请求</button></div>
        </section>
        <section class="lab-trace" aria-labelledby="trace-title"><p class="kicker">模拟记录</p><h2 id="trace-title">事件序列</h2><ol id="lab-log"></ol></section>
      </div>
      <div class="wrap lab-readout">${drill("验证要点",`<p>成功会更新可见补给数；明确失败不更新；回执丢失时，界面先保留不确定性，查询确认后才更新。模拟不连接真实服务器。</p><div class="tag-list">${anchors("patterns",db.patterns.filter(i=>["p-pending","p-reconcile","p-preview"].includes(i.id)))}</div>${more("#/bench","查看状态表并导出评审")}`)}</div>`;
  }
  function updateLab() {
    const body=document.querySelector("#lab-body");
    if(!body) return;
    const lane=sim.status==="done"||sim.status==="denied"?2:sim.status==="ready"?0:1;
    if(["denied","unknown","done"].includes(sim.status))
      bench.observe(sim.mode,`- ${casesLab[sim.mode]}：${stateLabels[sim.status]}；补给 ${sim.supplies}，提交 ${sim.commits}；${sim.log.map(e=>e[0]).join(" → ")}`);
    body.innerHTML=`<ol class="lab-lane" aria-label="补给舱状态轨道">${["待操作","等待与核对","权威结果"].map((s,i)=>`<li ${i===lane?'aria-current="step"':""}><span>0${i+1}</span>${s}</li>`).join("")}</ol><div class="lab-state ${sim.status}" role="status"><span class="lab-state-icon">${icon({ready:"package",pending:"activity",denied:"circle-alert",unknown:"circle-help",done:"circle-check"}[sim.status])}</span><div><h2>${stateLabels[sim.status]}</h2><p>${stateWhy[sim.status]}</p></div></div><dl class="lab-values"><div><dt>通行证</dt><dd>${sim.mode==="denied" || sim.supplies>0 ? 0:1}</dd></div><div><dt>可见补给</dt><dd id="supply-count">${sim.supplies}</dd></div><div><dt>模拟提交</dt><dd id="commit-count">${sim.commits}</dd></div></dl>`;
    document.querySelector("#lab-log").innerHTML=sim.log.map(([title,desc])=>`<li><div><strong>${title}</strong><p>${desc}</p></div></li>`).join("");
    document.querySelector('[data-lab="request"]').setAttribute("aria-disabled",String(sim.status!=="ready"));
    document.querySelector('[data-lab="check"]').setAttribute("aria-disabled",String(sim.status!=="unknown"));
  }
  function runLab(action) {
    if(action==="reset") resetLab(sim.mode);
    if(action==="request" && sim.status==="ready") {
      sim.status="pending";
      sim.log.push(["请求已接收","同一请求进入校验，暂未显示到账。"]);
      sim.timer=window.setTimeout(()=>{
        if(sim.mode==="denied") {
          sim.status="denied";
          sim.log.push(["明确拒绝","缺少通行证；模拟系统未写入补给。"]);
        } else {
          sim.commits=1;
          if(sim.mode==="unknown") {
            sim.status="unknown";
            sim.log.push(["结果未知","模拟系统已提交，但客户端没有得到回执。"]);
          } else {
            sim.status="done";
            sim.supplies=1;
            sim.log.push(["确认到账","扣除通行证，可见补给增加 1。"]);
          }
        }
        updateLab();
      },640);
    }
    if(action==="check" && sim.status==="unknown") {
      sim.status="done";
      sim.supplies=1;
      sim.log.push(["查到原结果","原请求已提交；对齐补给显示，不再提交。"]);
    }
    updateLab();
  }

  const reviewKey="interaction-atlas-review-v1";
  const readReview=()=>{try {const data=JSON.parse(localStorage.getItem(reviewKey)); return new Set(Array.isArray(data)?data:[]);} catch {return new Set();}};
  let reviewItems=readReview();
  function saveReview() {try{localStorage.setItem(reviewKey,JSON.stringify([...reviewItems]));}catch{/* Review still works without storage. */}}
  function review() {
    return `${head("游戏交互评审清单","用于评审一条玩家任务。只勾选已经拿到设计或测试证据的项。","评审工具")}
      <div class="wrap page-list review">
        <div class="review-toolbar"><p id="review-progress" role="status">${reviewItems.size} / ${db.checklist.length} 项已核对</p><div><button class="button secondary" data-review="reset" type="button">${icon("rotate-ccw")} 清空</button><button class="button primary" data-review="download" type="button">${icon("download")} 导出 Markdown</button></div></div>
        ${db.checklist.map(([id,title])=>`<div class="check-row"><label><input type="checkbox" data-check="${id}" ${reviewItems.has(id)?"checked":""}><span>${title}</span></label>${more(route("topics",id),topicById.get(id).title)}</div>`).join("")}
      </div>`;
  }
  function downloadReview() {
    const contents=["# 游戏交互评审清单","","任务：","版本：","样本与设备：","","## 评审项","",...db.checklist.map(([id,s])=>`- [${reviewItems.has(id)?"x":" "}] ${s}`),"","## 证据、问题与下一步","","- ",""].join("\n");
    const url=URL.createObjectURL(new Blob([contents],{type:"text/markdown;charset=utf-8"}));
    const link=Object.assign(document.createElement("a"),{href:url,download:"game-interaction-review.md"});
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }

  function getRoute() {
    const [page="home",id,extra]=location.hash.replace(/^#\/?/,"").split("/").filter(Boolean);
    return {page,id,extra};
  }
  const routeLists={topics:db.topics,patterns:db.patterns,cases:db.cases,sources:db.sources};
  function render(shiftFocus = false) {
    const {page,id,extra}=getRoute();
    if(priorPage==="lab" && page!=="lab") resetLab();
    if(priorPage!==page) filter="all";
    if(priorPage!=="lab" && page==="lab") resetLab();
    priorPage=page;
    const item=id && Object.hasOwn(routeLists,page) ? routeLists[page].find(e=>e.id===id):null;
    const views={home,topics,patterns:()=>collection("patterns",item),cases:()=>collection("cases",item),sources,lab,review,bench:()=>bench.panels(benchHelpers),workflows:()=>bench.workflowPage(id,benchHelpers)};
    const githubIndex=!extra && page==="sources" && id==="github";
    const valid=!extra && Object.hasOwn(views,page) && (!id||item||githubIndex||page==="workflows"&&bench.valid(id));
    main.innerHTML=valid?views[page](item):`${head("找不到这个条目","这个链接可能已变更。")}<div class="wrap page-list">${more("#/","返回总览")}</div>`;
    if(page==="lab" && valid) updateLab();
    document.querySelectorAll("[data-nav]").forEach(link=>{
      if(link.dataset.nav===page) link.setAttribute("aria-current",id?"location":"page"); else link.removeAttribute("aria-current");
    });
    document.title= page==="home" && valid ? "游戏交互设计知识库 · Game Interaction Atlas" : `${valid ? item?.title || names[page] : "找不到条目"} · 游戏交互设计知识库`;
    if(githubIndex) {
      const projectHeading=document.querySelector("#github-top20");
      projectHeading.focus({preventScroll:true});
      projectHeading.scrollIntoView();
    } else if(shiftFocus){main.focus({preventScroll:true});window.scrollTo(0,0);}
  }

  const searchItems=[
    ...Object.entries(routeLists).flatMap(([page,list])=>list.map(e=>({title:e.title,label:e.tag||names[page],desc:e.desc,url:route(page,e.id),hay:Object.values(e).filter(s=>typeof s==="string").join(" ").toLowerCase()}))),
    ...db.repos.map(e=>({title:e.title,label:"GitHub",desc:e.desc,url:e.url,hay:(e.title+" "+e.desc).toLowerCase()})),
    ...bench.catalog.map(([name,,,,,,,desc])=>({title:name,label:"工作流",desc,url:"#/workflows/"+name.toLowerCase().replace("/","--"),hay:(name+" "+desc).toLowerCase()})),
    {title:"补给舱评审",label:"评审样题",desc:"证据、状态表、工作流分支与草案导出",url:"#/bench",hay:"补给舱 评审 证据 反证 模型超时 人工退回"},
    {title:"设计规范与动效",label:"调研",desc:"Apple HIG、Carbon 与 GitHub 设计系统快照",url:"#/workflows/design",hay:"设计规范 动效 apple carbon github 组件"},
    {title:"打开补给舱",label:"交互实验",desc:"看补给何时到账，回执丢了怎么查",url:"#/lab",hay:"实验 模拟 测试 补给舱 成功 拒绝 结果未知 回执"},
    {title:"游戏交互评审清单",label:"评审工具",desc:"逐项核对证据，导出 Markdown",url:"#/review",hay:"评审 清单 证据 markdown 下载 导出"}
  ];
  function updateSearch() {
    const q=searchInput.value.trim().toLowerCase();
    const words=q.split(/\s+/);
    const items=q ? searchItems.filter(item=>words.every(w=>item.hay.includes(w))).sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q))):searchItems.filter(e=>["#/topics/input","#/topics/state","#/cases/c-genshin","#/lab","#/review"].includes(e.url));
    document.querySelector("#search-meta").textContent=q ? (items.length ? `${items.length} 条结果${items.length>18?"，显示前 18 条":""}` : "没有匹配条目。试试「回执」「输入」或项目名。") : "常用条目";
    document.querySelector("#search-results").innerHTML=items.slice(0,18).map(e=>`<li><a href="${escape(e.url)}" ${e.url.startsWith("https:")?'target="_blank" rel="noopener noreferrer"':""}><span><strong>${escape(e.title)}</strong><small>${escape(e.desc)}</small></span><span class="search-label">${escape(e.label)}</span>${icon(e.url.startsWith("https:")?"arrow-up-right":"chevron-right")}</a></li>`).join("");
  }
  function openSearch(trigger) {
    if(dialog.open) return;
    searchTrigger=trigger;
    searchInput.value="";
    updateSearch();
    dialog.showModal();
    searchInput.focus();
  }

  document.querySelectorAll("[data-icon]").forEach(e=>{e.outerHTML=icon(e.dataset.icon);});
  dialog.addEventListener("close",()=>{
    if(!dialog.open && document.activeElement!==main) searchTrigger?.focus();
  });
  document.addEventListener("click",e=>{
    const button=e.target.closest("button");
    if(button?.hasAttribute("data-search")) openSearch(button);
    if(button?.hasAttribute("data-search-close") || e.target===dialog) dialog.close();
    const clickedResult=e.target.closest("#search-results a");
    if(clickedResult) dialog.close();
    if(button?.hasAttribute("data-step")){
      loopIndex=Number(button.dataset.step);
      document.querySelectorAll("[data-step]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
      document.querySelector("#loop-detail").innerHTML=loopDetail();
    }
    if(button?.hasAttribute("data-filter")){
      const {page}=getRoute();
      filter=button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));
      document.querySelector("#entries").innerHTML=page==="sources"?sourceRows():collectionRows(page,db[page]);
    }
    if(button?.hasAttribute("data-lab")) runLab(button.dataset.lab);
    if(button?.dataset.review==="reset") {reviewItems.clear(); saveReview(); main.querySelectorAll("[data-check]").forEach(el=>{el.checked=false;});updateReviewCount();}
    if(button?.dataset.review==="download") downloadReview();
  });
  function updateReviewCount(){document.querySelector("#review-progress").textContent=`${reviewItems.size} / ${db.checklist.length} 项已核对`;}
  document.addEventListener("change",e=>{
    if(e.target.name==="scenario"){resetLab(e.target.value);updateLab();}
    if(e.target.hasAttribute("data-check")){
      if(e.target.checked) reviewItems.add(e.target.dataset.check); else reviewItems.delete(e.target.dataset.check);
      saveReview();
      updateReviewCount();
    }
  });
  searchInput.addEventListener("input",updateSearch);
  searchInput.addEventListener("keydown",e=>{
    if(e.isComposing) return;
    if(e.key==="Escape"){e.preventDefault();dialog.close();return;}
    if(e.key==="ArrowDown"){e.preventDefault();document.querySelector("#search-results a")?.focus();}
    if(e.key==="Enter"){e.preventDefault();document.querySelector("#search-results a")?.click();}
  });
  window.addEventListener("hashchange",()=>{
    if(location.hash==="#main") {main.focus();return;}
    render(true);
  });
  bench.events(benchHelpers);
  render();
})();
