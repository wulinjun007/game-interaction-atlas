(() => {
  const fixture=globalThis.ATLAS_FIXTURE;
  const snapshot=globalThis.ATLAS_SNAPSHOTS;
  const meta=new Map(snapshot.projects.map(p=>[p[0],p]));
  const weights=[4,3,2,1];
  const score=s=>s.reduce((sum,x,i)=>sum+x*weights[i],0);
  const catalog=globalThis.ATLAS_WORKFLOWS.toSorted((a,b)=>score(b[1])-score(a[1]) || meta.get(b[0])[1]-meta.get(a[0])[1]);
  const branches={
    normal:[
      ["接收样题","样题和原始证据 E1–E4 固定。"],
      ["本地抽取","写入证据摘要并保存检查点。"],
      ["远程反证","只发脱敏摘要，检查未知是否被写成失败。"],
      ["人工批准","确认状态定义与验收预期。"],
      ["导出草案","保存本次版本、来源和结果。"]
    ],
    timeout:[
      ["接收样题","样题和原始证据 E1–E4 固定。"],
      ["本地抽取","写入证据摘要并保存检查点。"],
      ["远程超时","没有收到结果，不标成通过或失败。"],
      ["从检查点恢复","按原运行 ID 对账或重试，只重跑反证。"],
      ["待人工复核","保留已完成产物；未复核不能交付。"]
    ],
    returned:[
      ["接收样题","样题和原始证据 E1–E4 固定。"],
      ["本地抽取","写入证据摘要并保存检查点。"],
      ["远程反证","把反例与证据并排交给人。"],
      ["人工退回","草案仍在，记录退回原因和待改项。"],
      ["生成修订版","只重跑受影响步骤，重新提交审核。"]
    ]
  };
  const branchLabels={normal:"正常执行",timeout:"模型超时",returned:"人工退回"};
  let scenario="normal";
  let position=0;
  let modelFilter="all";
  let notes="";
  const labObservations=new Map();
  const verdict={normal:"核对成功、明确拒绝和超时，不用一条提示概括。",timeout:"未知不等于拒绝，查询原请求，不二次提交。",returned:"退回保留原稿，不能把修订中的草稿标为已验收。"};

  function panels(h) {
    const {head,more,ref,icon}=h;
    return `${head("补给舱评审","从四条证据判断一次操作什么时候算完成。","评审样题")}
      <div class="wrap page-list">
        <section class="evidence-layout">
          <div><h2>没收到回执，能再按一次吗？</h2><p>先查原请求。系统可能已经发出补给，只是玩家还没看到。</p><p class="muted">以下是本站模拟，不是玩家录像或上线数据。</p><div class="sample-links">${more("#/lab","打开实验")} ${more("#/patterns/p-reconcile","查看原请求核对模式")}</div></div>
          <figure class="receipt-figure"><figcaption>视角不同，看到的结果不同</figcaption><table class="receipt-path"><thead><tr><td></td><th scope="col">按下</th><th scope="col">回执丢失</th><th scope="col">查原请求</th></tr></thead><tbody><tr><th scope="row">系统</th><td>校验</td><td>提交 1 次</td><td>仍是 1 次</td></tr><tr><th scope="row">玩家</th><td>等待</td><td class="receipt-unknown">还不知道</td><td>确认到账</td></tr></tbody></table></figure>
        </section>
        <section class="bench-section"><h2>证据与状态</h2>
        <dl class="evidence-rows">${Object.entries(fixture.evidence).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <table class="repo-list state-table"><thead><tr><th scope="col">玩家状态</th><th scope="col">权威结果</th><th scope="col">界面动作</th></tr></thead><tbody>${fixture.states.map(s=>`<tr>${s.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <p class="source-note">参考：${ref("https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html","W3C 状态消息")} · ${more("#/topics/state","状态与异常")}</p></section>
        <section class="bench-section" aria-labelledby="workflow-heading"><h2 id="workflow-heading">工作流分支演示</h2><p class="muted">机制示意，不调用模型。真实试跑与证据另列。</p>
        <div class="filter-bar" role="group" aria-label="分支">${Object.entries(branchLabels).map(([k,n])=>`<button type="button" data-branch="${k}" aria-pressed="${k===scenario}">${n}</button>`).join("")}</div>
        <div id="branch-canvas">${branchCanvas()}</div>
        <div class="bench-actions"><button class="button secondary" type="button" data-shift="-1" ${position===0?"disabled":""}>上一步</button><button class="button secondary" type="button" data-shift="1" ${position===4?"disabled":""}>下一步 ${icon("arrow-right")}</button>${more("#/workflows","查阅工作流")}</div></section>
        <section class="bench-section"><h2>评审记录</h2><p class="muted">本次页面会话：已观察 ${labObservations.size} 个实验情境。${labObservations.size?"复跑后会更新相同情境的记录。":"先打开交互实验，可以把实际运行状态一并导出。"}</p><label class="note-label" for="bench-notes">补充证据或待验证问题</label><textarea id="bench-notes" rows="3" maxlength="3000">${h.escape(notes)}</textarea><p class="muted">补充内容只留到页面刷新；导出后保存在本机。</p><div class="bench-actions"><button class="button primary" type="button" data-save-bench>${icon("download")} 导出评审草案</button>${more("#/review","打开通用评审清单")}</div></section>
      </div>`;
  }
  function branchCanvas() {
    const steps=branches[scenario];
    return `<ol class="branch-track" aria-label="流程图">${steps.map(([t],i)=>`<li><button type="button" data-position="${i}" ${position===i?'aria-current="step"':""}><span>0${i+1}</span>${t}</button></li>`).join("")}</ol><p class="branch-readout" role="status"><strong>${steps[position][0]}</strong> ${steps[position][1]}</p>`;
  }
  function workflowPage(id,h) {
    const {head,more,ref,escape}=h;
    if(id==="figures") {
      return `${head("20 个工作流机制图","图示按任务适配排名排列，节点为该项目能够承接的步骤。没有项目界面截图时，不伪造截图。","调研图册")}
        <div class="wrap diagram-gallery"><p>${more("#/workflows","返回工作流排名")}</p>${catalog.map((r,i)=>`<section aria-label="${escape(r[0])}"><h2>${String(i+1).padStart(2,"0")} · ${escape(r[0])}</h2>${mechanism(r)}${more("#/workflows/"+r[0].toLowerCase().replace("/","--"),"证据与试跑")}</section>`).join("")}</div>`;
    }
    if(id==="design") {
      const s=snapshot.searches[0];
      const active=new Set(["mui/base-ui","primer/css","carbon-design-system/carbon","arco-design/arco-design","mui/material-ui"]);
      return `${head("设计规范与动效参考","设计规范前 50 用于发现候选。组件、规范、素材索引与自动生成工具分开判断。","调研")}
        <div class="wrap page-list"><div class="lab-layout design-pairs">
        <div><h2>状态比装饰重要</h2><p>在补给舱用状态轨道区分系统提交与玩家可见结果。状态文本和数字不依赖颜色或动效。</p>${ref("https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html","W3C 状态消息")}</div>
        <div><h2>动效短、可关闭</h2><p>对话框打开和操作状态更新时只做短淡入，不改变位置。系统启用「减少动态效果」时不播放。</p>${ref("https://developer.apple.com/design/human-interface-guidelines/motion","Apple HIG")} · ${ref("https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview","Carbon Motion")}</div>
        </div><section class="bench-section"><h2>GitHub 设计系统前 50</h2><p class="muted">${snapshot.date} · Stars 降序 · 命中 ${s.total} 项；有主题标记噪声。</p>
        <table class="repo-list"><thead><tr><th scope="col">序号</th><th scope="col">仓库</th><th scope="col">Stars</th></tr></thead><tbody>${s.items.map(([n,count],i)=>`<tr><td>${i+1}</td><td>${ref("https://github.com/"+n,n)}<p>${active.has(n)?"本轮重点参考候选":"按标签进入快照；不作采用推荐"}</p></td><td>${count.toLocaleString("zh-CN")}</td></tr>`).join("")}</tbody></table></section>
        <p>${more("#/workflows","返回工作流目录")}</p></div>`;
    }
    if(id) {
      const row=catalog.find(r=>r[0].toLowerCase().replace("/","--")===id);
      if(!row) return "";
      const [name,s,client,model,handoff,storage,source,take,type]=row;
      const m=meta.get(name);
      return `<div class="wrap read-shell"><article class="article"><p>${more("#/workflows","工作流排名")}</p><p class="kicker">得分 ${score(s)} / 100 · ${level(name)}</p><h1>${escape(name)}</h1><p class="intro">${take}</p>
      ${mechanism(row)}
      <dl class="workflow-facts"><div><dt>客户端</dt><dd>${client}</dd></div><div><dt>推理位置</dt><dd>${model}</dd></div><div><dt>智能体交接</dt><dd>${handoff}</dd></div><div><dt>资料与产物</dt><dd>${storage}</dd></div><div><dt>快照</dt><dd>${ref("https://github.com/"+name+"/tree/"+m[3],m[3].slice(0,10))} · 许可元数据 ${escape(m[2] || "未识别")}</dd></div></dl>
      <p>${ref(source,"原始资料")} · ${ref("https://github.com/"+name,"GitHub")}</p><h2>样题试跑</h2><p>${trial(name,type,h)}</p></article></div>`;
    }
    return `${head("工作流与设计参考","同一份补给舱评审，比较谁能接手证据、推理、审查和恢复。","调研")}
      <div class="wrap page-list"><div class="work-intro"><div><strong>统一样题：补给舱回执丢失</strong><p>业务适配 40%、本地与远程 30%、追踪与恢复 20%、维护与许可 10%。分数是本任务判断，不是实测得分。Stars 只用于同分排序。</p></div><div>${more("#/bench","打开样题")} ${more("#/workflows/figures","全部机制图")} ${more("#/workflows/design","设计规范与动效")}</div></div>
      <div class="filter-bar" role="group" aria-label="工作流类型">${Object.entries({all:"全部",gate:"优先试跑",flow:"编排执行",client:"本地客户端"}).map(([k,v])=>`<button type="button" data-work-filter="${k}" aria-pressed="${modelFilter===k}">${v}</button>`).join("")}</div>
      <div id="work-rows">${workflowRows(h)}</div></div>`;
  }
  function level(name) {
    if(name==="langchain-ai/langgraph") return "实测受限 · 内存检查点";
    if(name==="pydantic/pydantic-ai") return "实测受限 · 校验与 TestModel";
    if(name==="n8n-io/n8n") return "源码或文档可见 · 本机 Docker 未运行";
    return "源码或文档可见";
  }
  function mechanism(row) {
    const [, ,client,model,handoff,, , ,type]=row;
    return `<figure class="workflow-diagram"><figcaption>机制示意 · 非真实界面</figcaption><div><span>接收脱敏证据</span><span>${client}</span><span>${handoff}</span><span>${type==="client"?"人工保存与核对":"审核并保存"}</span></div><p>${model}</p></figure>`;
  }
  function trial(name,type,h) {
    if(name==="langchain-ai/langgraph"||name==="pydantic/pydantic-ai")
      return `<code>python tests/workflow_trial.py --mode ${name.startsWith("langchain")?"langgraph":"pydantic"}</code>。输入为本站脱敏样题；核对 E1–E4、未知状态与单次提交。环境见 ${h.ref("https://github.com/wulinjun007/game-interaction-atlas","仓库")} / V2-QA.md。`;
    if(name==="n8n-io/n8n")
      return `<code>docker compose up -d</code>（官方 Starter Kit 目录）。在 Workflow 的测试节点粘贴 E1–E4，接 Ollama；验证 Executions 中同一次运行 ID 能对应唯一评审稿。`;
    return `先执行 <code>git clone https://github.com/${name}.git</code>，按该版本 README 启动。把 E1–E4 作为独立任务输入，${type==="client"?"用本机模型和远程模型各跑一遍，分别导出，再以人审核。":"在抽取节点落盘，再用独立节点复核；制造超时，检查只重跑未完成步骤。"} 通过条件：引用 E1–E4，超时标未知，原请求提交一次；未实跑。`;
  }
  function workflowRows(h) {
    return `<p class="result-count" role="status">${catalog.filter(r=>modelFilter==="all"||r[8]===modelFilter).length} 个候选</p><table class="repo-list workflow-table"><thead><tr><th scope="col">排名</th><th scope="col">项目与证据</th><th scope="col">业务 / 协同 / 恢复 / 维护</th><th scope="col">总分</th></tr></thead><tbody>${catalog.map((r,i)=>{
      const [n,s]=r;
      return modelFilter!=="all" && modelFilter!==r[8]?"":`<tr><td>${i+1}</td><td><a href="#/workflows/${n.toLowerCase().replace("/","--")}">${h.escape(n)}</a><p>${level(n)}</p></td><td>${s.join(" / ")}</td><td>${score(s)}</td></tr>`;
    }).join("")}</tbody></table>`;
  }
  function events(h) {
    document.addEventListener("click",e=>{
      const b=e.target.closest("button");
      if(!b) return;
      if(b.hasAttribute("data-branch")||b.hasAttribute("data-shift")||b.hasAttribute("data-position")) {
        if(b.dataset.branch) {scenario=b.dataset.branch;position=0;}
        else if(b.dataset.position) position=Number(b.dataset.position);
        else position=Math.min(4,Math.max(0,position+Number(b.dataset.shift)));
        document.querySelector("#branch-canvas").innerHTML=branchCanvas();
        if(b.hasAttribute("data-position")) document.querySelector('[data-position="'+position+'"]').focus();
        document.querySelectorAll("[data-branch]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.branch===scenario)));
        document.querySelector('[data-shift="-1"]').disabled=position===0;
        document.querySelector('[data-shift="1"]').disabled=position===4;
        if(b.disabled) document.querySelector('[data-position="'+position+'"]').focus();
      }
      if(b.dataset.workFilter) {
        modelFilter=b.dataset.workFilter;
        document.querySelectorAll("[data-work-filter]").forEach(el=>el.setAttribute("aria-pressed",String(el===b)));
        document.querySelector("#work-rows").innerHTML=workflowRows(h);
      }
      if(b.hasAttribute("data-save-bench")) {
        const md=["# 补给舱评审草案","",fixture.id,fixture.basis,"","## 样题预期",...Object.entries(fixture.evidence).map(([k,v])=>"- "+k+" "+v),"","## 本次模拟观察",...labObservations.values(),...(!labObservations.size?["未观察。"]:[]),"","## 分支与判断",branchLabels[scenario],verdict[scenario],"","## 人工复核","未批准。真人验证、线上回执与时延数据尚无。",notes].join("\n");
        const url=URL.createObjectURL(new Blob([md],{type:"text/markdown;charset=utf-8"}));
        const a=Object.assign(document.createElement("a"),{href:url,download:"supply-receipt-review-draft.md"});
        a.click();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
      }
    });
    document.addEventListener("input",e=>{if(e.target.id==="bench-notes") notes=e.target.value;});
  }
  globalThis.ATLAS_BENCH={panels,workflowPage,events,observe:(mode,line)=>labObservations.set(mode,line),valid:id=>["design","figures"].includes(id)||catalog.some(r=>r[0].toLowerCase().replace("/","--")===id),catalog};
})();
