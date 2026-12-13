const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
require("../data");
require("../assets/icons");
require("../workflow-catalog");
require("../research-snapshot");

const db = globalThis.ATLAS;
const root = path.resolve(__dirname, "..");
const localFile = pathToFileURL(path.join(root, "index.html")).href;
const output = process.env.ATLAS_QA_OUTPUT || path.join(root, "qa-output");
const flags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const navs = ["", "topics", "patterns", "cases", "sources", "lab", "review", "bench", "workflows", "workflows/design", "workflows/figures"];
const lists = Object.fromEntries(["topics", "patterns", "cases", "sources"].map(k => [k, db[k]]));
const expected = { topics: 10, patterns: 12, cases: 8, sources: 21, repos: 20, loop: 7, checklist: 10 };

function checkData() {
  for (const [key, count] of Object.entries(expected)) assert.equal(db[key].length, count, key);
  const topicIds = new Set(db.topics.map(e => e.id));
  const sourceIds = new Set(db.sources.map(e => e.id));
  const patternIds = new Set(db.patterns.map(e => e.id));
  for (const list of Object.values(lists)) assert.equal(new Set(list.map(e => e.id)).size, list.length);
  for (const e of [...db.patterns, ...db.cases]) assert(e.topics.every(id => topicIds.has(id)), e.id);
  for (const e of [...db.patterns, ...db.topics]) assert(e.refs.every(id => sourceIds.has(id)), e.id);
  for (const e of db.topics) {
    assert(db.patterns.some(p => p.topics.includes(e.id)), e.id);
    assert(globalThis.ATLAS_ICONS[e.icon], e.icon);
  }
  for (const e of db.cases) assert(sourceIds.has(e.ref) && e.patterns.every(id => patternIds.has(id)), e.id);
  for (const [i,,,,t] of db.loop) assert(globalThis.ATLAS_ICONS[i] && topicIds.has(t), i);
  for (const [t] of db.checklist) assert(topicIds.has(t), t);
  for (const [i, r] of db.repos.entries()) {
    assert.equal(r.rank, i+1);
    if(i) assert(db.repos[i-1].stars >= r.stars);
  }
}

async function run() {
  checkData();
  await fs.mkdir(output,{recursive:true});
  const executablePath=process.env.CHROME_BIN || undefined;
  const browser = await chromium.launch({executablePath});
  const types = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".webp":"image/webp",".svg":"image/svg+xml"};
  const server = http.createServer(async (request,response)=>{
    const pathname=new URL(request.url,"http://127.0.0.1").pathname;
    const filename=pathname==="/"?"index.html":pathname.slice(1);
    try {
      if(!/^(?:assets\/)?[\w.-]+$/.test(filename) || !types[path.extname(filename)]) throw Error("Not found");
      response.writeHead(200,{"Content-Type":types[path.extname(filename)]}).end(await fs.readFile(path.join(root,filename)));
    } catch { response.writeHead(404).end(); }
  });
  const problems=[];
  const a11y=[];
  try {
    if(!process.env.ATLAS_URL) await new Promise((resolve,reject)=>server.listen(0,"127.0.0.1",resolve).once("error",reject));
    const base = process.env.ATLAS_URL || "http://127.0.0.1:"+server.address().port+"/";
    const openedFile = await browser.newPage();
    await openedFile.goto(localFile);
    assert.equal(await openedFile.locator(".topic-tile").count(),10);
    assert(await openedFile.locator(".moment img").evaluate(async img=>{await img.decode();return img.naturalWidth>0;}));
    assert(await openedFile.locator(".loop-steps").evaluate(e=>getComputedStyle(e).display==="grid"));
    await openedFile.close();
    function watch(page) {
      page.on("pageerror", e => problems.push(e.message));
      page.on("requestfailed", r => { if(r.failure()?.errorText!=="net::ERR_ABORTED") problems.push(r.url()+" "+r.failure()?.errorText); });
      page.on("response", r => { if(r.status()>=400 && r.url().startsWith(base)) problems.push(r.url()+" "+r.status()); });
    }
    async function go(page, route="") {
      await page.goto(base+"#/"+route);
      await page.waitForFunction(() => document.querySelectorAll("main h1").length===1);
      assert.equal(await page.locator("main h1").count(),1,route);
      assert.notEqual(await page.locator("main h1").textContent(),"找不到这个条目",route);
    }
    async function audit(page, name) {
      const result=await new AxeBuilder({page}).withTags(flags).analyze();
      if(result.violations.length) {
        for (const v of result.violations) a11y.push({name,rule:v.id,nodes:v.nodes.map(n=>n.target)});
      }
    }
    const context = await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    watch(page);
    await go(page);
    assert(await page.locator(".moment img").evaluate(async img => { await img.decode(); return img.naturalWidth>=1200; }));
    assert(await page.locator("#loop-heading").evaluate(e=>e.getBoundingClientRect().bottom<innerHeight));
    assert(await page.locator('[data-search] svg').evaluate(e=>e.children.length>0));
    await page.screenshot({path:path.join(output,"desktop.png")});
    await page.keyboard.press("Tab");
    assert(await page.locator(".skip").evaluate(e=>e===document.activeElement));
    await page.keyboard.press("Enter");
    assert(await page.locator("#main").evaluate(e=>e===document.activeElement));
    assert.equal(await page.locator(".loop-step").count(),7);
    for(const [i, step] of db.loop.entries()) {
      await page.locator('[data-step="'+i+'"]').click();
      assert.equal(await page.locator("#loop-detail strong").textContent(),step[2]);
    }
    await page.locator("#loop-detail a").click();
    await page.waitForURL(url=>url.hash==="#/topics/"+db.loop.at(-1)[4]);
    await page.waitForFunction(()=>document.activeElement?.id==="main");
    await audit(page,"topic detail");

    for (const [route, entries] of Object.entries(lists)) {
      await go(page,route);
      const selector={topics:".topic-tile",patterns:".entry-row",cases:".entry-row",sources:".entry-row"}[route];
      assert.equal(await page.locator(selector).count(),entries.length,route);
      if(route!=="topics") {
        const filter=page.locator("[data-filter]").nth(1);
        const key=await filter.getAttribute("data-filter");
        await filter.click();
        assert.equal(await page.locator(selector).count(),entries.filter(e=>e.tag===key).length);
        await page.locator('[data-filter="all"]').click();
        assert.equal(await page.locator(selector).count(),entries.length);
      }
      for(const item of entries) {
        await go(page,route+"/"+item.id);
        assert.equal(await page.locator("h1").textContent(),item.title);
        assert(await page.locator(".ref-list a").count() > 0);
      }
    }
    await go(page,"sources/github");
    assert.equal(await page.locator(".repo-list tbody tr").count(),20);
    assert(await page.locator("#github-top20").evaluate(e=>e===document.activeElement));
    await audit(page,"sources");
    await go(page);
    await audit(page,"home");
    await page.locator("[data-search]").focus();
    await page.keyboard.press("Enter");
    assert(await page.locator("#search-input").evaluate(e=>e===document.activeElement));
    await page.locator("#search-input").fill("Godot");
    assert(await page.locator("#search-results a").filter({hasText:"Godot"}).count()>=2);
    await audit(page,"search dialog");
    await page.locator("#search-input").fill("xxxxxxxxx");
    assert.match(await page.locator("#search-meta").textContent(),/没有匹配/);
    await page.keyboard.press("Escape");
    await page.waitForFunction(()=>document.activeElement?.matches("[data-search]"));
    await page.locator("[data-search]").click();
    await page.locator("#search-input").fill("补给舱");
    await page.locator('#search-results a[href="#/lab"]').click();
    await page.waitForURL(url=>url.hash==="#/lab");
    await audit(page,"lab");
    const request=page.locator('[data-lab="request"]');
    const query=page.locator('[data-lab="check"]');
    const reset=page.locator('[data-lab="reset"]');
    async function counters(supply, commit) {
      assert.equal(await page.locator("#supply-count").textContent(),String(supply));
      assert.equal(await page.locator("#commit-count").textContent(),String(commit));
    }
    await request.click();
    assert(await page.locator(".lab-state.pending").count());
    assert.equal(await request.getAttribute("aria-disabled"),"true");
    await request.dispatchEvent("click");
    await page.locator(".lab-state.done").waitFor();
    await counters(1,1);
    await page.getByText("条件不足",{exact:true}).click();
    await request.click();
    await page.locator(".lab-state.denied").waitFor();
    await counters(0,0);
    await page.getByText("回执丢失",{exact:true}).click();
    await request.click();
    await page.locator(".lab-state.unknown").waitFor();
    await counters(0,1);
    await request.dispatchEvent("click");
    await query.click();
    await page.locator(".lab-state.done").waitFor();
    await query.dispatchEvent("click");
    await counters(1,1);
    assert.equal(await page.locator("#lab-log li").count(),4);
    await page.screenshot({path:path.join(output,"lab.png")});
    await reset.click();
    await request.click();
    await reset.click();
    await page.waitForTimeout(720);
    await counters(0,0);
    assert(await page.locator(".lab-state.ready").count());

    await go(page,"review");
    await audit(page,"review");
    assert.equal(await page.locator("[data-check]").count(),10);
    await page.locator("[data-check]").first().check();
    await page.reload();
    assert(await page.locator("[data-check]").first().isChecked());
    const download = page.waitForEvent("download");
    await page.locator('[data-review="download"]').click();
    const artifact=await download;
    assert.equal(artifact.suggestedFilename(),"game-interaction-review.md");
    const md=await fs.readFile(await artifact.path(),"utf8");
    assert.equal((md.match(/^- \[x\]/gm)||[]).length,1);
    assert.equal((md.match(/^- \[ \]/gm)||[]).length,9);
    await page.locator('[data-review="reset"]').click();
    assert.equal(await page.locator("#review-progress").textContent(),"0 / 10 项已核对");

    await go(page,"bench");
    const blankReport=page.waitForEvent("download");
    await page.locator("[data-save-bench]").click();
    assert.match(await fs.readFile(await (await blankReport).path(),"utf8"),/本次模拟观察\n未观察/);
    await go(page,"lab");
    await page.getByText("回执丢失",{exact:true}).click();
    await request.click();
    await page.locator(".lab-state.unknown").waitFor();
    await query.click();
    await page.locator(".lab-readout a[href='#/bench']").click();
    await page.waitForURL(url=>url.hash==="#/bench");
    await audit(page,"review sample");
    assert.equal(await page.locator(".evidence-rows > div").count(),4);
    const paths={normal:"导出草案",timeout:"待人工复核",returned:"生成修订版"};
    for(const [key,ending] of Object.entries(paths)) {
      await page.locator('[data-branch="'+key+'"]').click();
      for(let i=0;i<4;i++) await page.locator('[data-shift="1"]').click();
      assert.equal(await page.locator(".branch-readout strong").textContent(),ending);
      await page.screenshot({path:path.join(output,"branch-"+key+".png")});
    }
    await page.locator("#bench-notes").fill("测试：检查原请求 ID");
    const report=page.waitForEvent("download");
    await page.locator("[data-save-bench]").click();
    const textReport=await fs.readFile(await (await report).path(),"utf8");
    assert.match(textReport,/人工退回/);
    assert.match(textReport,/E4/);
    assert.match(textReport,/未批准/);
    assert.match(textReport,/检查原请求 ID/);
    assert.match(textReport,/回执丢失：补给已入账；补给 1，提交 1/);
    await go(page,"workflows");
    await audit(page,"workflow catalog");
    const all=page.locator(".workflow-table tbody tr");
    assert.equal(await all.count(),20);
    const scores=await all.locator("td:last-child").allTextContents();
    assert.deepEqual(scores,[...scores].sort((a,b)=>Number(b)-Number(a)));
    await page.locator('[data-work-filter="gate"]').click();
    assert.equal(await all.count(),3);
    await page.locator('[data-work-filter="all"]').click();
    for(const [project] of globalThis.ATLAS_WORKFLOWS) {
      await go(page,"workflows/"+project.toLowerCase().replace("/","--"));
      assert.equal(await page.locator("h1").textContent(),project);
      assert.equal(await page.locator(".workflow-diagram").count(),1);
    }
    await go(page,"workflows/design");
    assert.equal(await page.locator(".repo-list tbody tr").count(),50);
    await go(page,"workflows/figures");
    assert.equal(await page.locator(".workflow-diagram").count(),20);
    await page.screenshot({path:path.join(output,"workflow-maps.png"),fullPage:true});
    const reduced=await context.newPage();
    await reduced.emulateMedia({reducedMotion:"reduce"});
    await go(reduced,"lab");
    assert.equal(await reduced.locator(".lab-state").evaluate(e=>getComputedStyle(e).animationName),"none");
    await reduced.locator('[data-lab="request"]').click();
    await reduced.locator(".lab-state.done").waitFor();
    await reduced.close();

    for(const width of [320,390,768,1440]) {
      const mobile = await browser.newPage({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600});
      watch(mobile);
      for(const route of [...navs, "topics/"+db.topics[0].id, "cases/"+db.cases[0].id]) {
        await go(mobile,route);
        assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+" "+route);
        if(!route) {
          assert(await mobile.locator("#loop-heading").evaluate(e=>e.getBoundingClientRect().bottom<innerHeight));
          assert(await mobile.locator(".moment-button").evaluate(e=>{
            const picture=document.querySelector(".moment img").getBoundingClientRect();
            return innerWidth>600 || e.getBoundingClientRect().bottom<=picture.top+14;
          }));
          if(width===390) await mobile.screenshot({path:path.join(output,"mobile.png"),fullPage:true});
        }
      }
      await mobile.close();
    }
    await page.goto(base+"#/constructor/not-a-route");
    assert.equal(await page.locator("h1").textContent(),"找不到这个条目");
    assert.deepEqual(problems,[]);
    assert.deepEqual(a11y,[]);
    console.log("PASS: 51 detail routes; 20 repo rows; search, filters, 3 simulation branches, Markdown");
    console.log("PASS: 20 workflow details+figures, design top 50, 3 branch paths, evidence export, reduced motion");
    console.log("PASS: image decode, keyboard navigation, 4 viewport widths, 8 axe audits, no page errors");
    console.log("Screenshots:",output);
  } finally {
    await browser.close();
    if(server.listening) server.close();
  }
}
run().catch(error=>{ console.error(error); process.exitCode=1; });
