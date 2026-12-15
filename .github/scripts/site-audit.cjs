const { chromium, devices } = require("playwright");
const fs=require("node:fs"),path=require("node:path");
const base=process.env.SITE_URL||"https://appsfor319-lang.github.io/why-is-gold-moving/";
const out=path.resolve("audit-output");fs.mkdirSync(out,{recursive:true});
const evidence={url:base,started_at:new Date().toISOString(),checks:[],page_errors:[],console_errors:[],failed_requests:[],bad_responses:[]};
function check(name,pass,detail){evidence.checks.push({name,pass:!!pass,detail:detail||null});console.log((pass?"PASS ":"FAIL ")+name+(detail?" — "+detail:""));}
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on("pageerror",e=>evidence.page_errors.push(String(e.stack||e)));
 page.on("console",m=>{if(m.type()==="error")evidence.console_errors.push(m.text())});
 page.on("requestfailed",r=>evidence.failed_requests.push({url:r.url(),error:r.failure()?.errorText}));
 page.on("response",r=>{if(r.status()>=400)evidence.bad_responses.push({status:r.status(),url:r.url()})});
 let response,versionReady=false;for(let i=0;i<30;i++){try{const probe=await fetch(base+"?deploy_check="+Date.now(),{cache:"no-store"});const body=probe.ok?await probe.text():"";if(probe.ok&&body.includes("site.js?v=nightdesk-")&&body.includes('id="present"')&&body.includes('id="destination"')&&body.includes('id="scenarios"')){versionReady=true;break;}}catch{}await new Promise(r=>setTimeout(r,5000));}check("CDN serves the current nightdesk build",versionReady,versionReady?"New three-section HTML marker found":"Expected new HTML not found after 150 seconds");if(!versionReady)throw Error("Pages CDN did not serve the expected build");for(let i=0;i<8;i++){try{response=await page.goto(base+"?audit="+Date.now(),{waitUntil:"domcontentloaded",timeout:30000});if(response?.ok())break;}catch{}await page.waitForTimeout(3000);}
 check("Public GitHub Pages responds",!!response&&response.ok(),response?"HTTP "+response.status():"No response");
 await page.waitForTimeout(8000);
 const snap=await page.evaluate(async()=>{
  const ids=["connection","gold-price","story-headline","story-copy","destination-bias","destination-bottomline","bull-target","bear-target","buyer-status","seller-status","professional-views","news-list","market-tape","source-health","radar-list"];
  const txt=id=>document.getElementById(id)?.innerText?.trim()||"";
  const get=async u=>{try{const r=await fetch(u+"?audit="+Date.now(),{cache:"no-store"});return{status:r.status,data:r.ok?await r.json():null}}catch(e){return{status:String(e)}}};
  const [research,radar,terminal]=await Promise.all([get("./research/where-gold-going-latest.json"),get("./research/daily-research-radar.json"),get("https://why-is-gold-movingm.appsfor319.workers.dev/api/terminal")]);
  return{terminal,title:document.title,h1:document.querySelector("h1")?.innerText||"",scripts:[...document.scripts].map(x=>x.src),images:document.images.length,marketTapeCount:document.querySelectorAll("#market-tape .tape-item").length,legacySelectorsAbsent:!document.querySelector("#xau-chart, #chart, #news-panel, #academy, #calendar-panel"),ids:Object.fromEntries(ids.map(x=>[x,txt(x)])),sections:[...document.querySelectorAll("main section")].map(x=>x.id),research,radar,mobile:{width:innerWidth,doc:document.documentElement.scrollWidth}};
 });
 evidence.snapshot=snap;
 check("Exactly three main windows appear before supporting data",JSON.stringify(snap.sections)===JSON.stringify(["present","destination","scenarios","macro"]),JSON.stringify(snap.sections));
 check("No inserted pictures or stock/AI images",snap.images===0,snap.images+" img elements");
 check("No chart or unrelated dashboard sections",snap.legacySelectorsAbsent,"No legacy chart/extra panel selectors");
 check("Live market renderer is loaded",snap.scripts.some(x=>x.includes("site.js?v=nightdesk-")),snap.scripts.join(" | "));
 check("Research snapshot is published",snap.research.status===200&&snap.research.data?.professional_views?.length>=3,String(snap.research.status)+" · "+(snap.research.data?.professional_views?.length||0)+" analyst views");
 check("Daily research radar is published",snap.radar.status===200&&Array.isArray(snap.radar.data?.items),String(snap.radar.status));
 check("Two conditional price gates are present",snap.ids["buyer-status"]&&snap.ids["seller-status"],snap.ids["buyer-status"]+" / "+snap.ids["seller-status"]);
 check("Macro data tape is rendered",snap.marketTapeCount===4,snap.marketTapeCount+" cross-market inputs");
 check("Live worker API returns fresh market data",snap.terminal.status===200&&snap.terminal.data?.market?.gold?.value>0&&Date.now()-Date.parse(snap.terminal.data.updated_at)<10*60*1000,"HTTP "+snap.terminal.status+" · gold "+(snap.terminal.data?.market?.gold?.value||"missing")+" · updated "+(snap.terminal.data?.updated_at||"missing"));
 const p=snap.terminal.data?.positioning||{};
 check("Institutional positioning payload is present",!!(p.groups||p.china||p.etf_flows),"CFTC groups / China PBoC+ETF / global ETF flows");
 check("Worker source health is returned",Array.isArray(snap.terminal.data?.sources)&&snap.terminal.data.sources.length>=8,(snap.terminal.data?.sources||[]).length+" sources");
 check("No browser JavaScript exceptions",evidence.page_errors.length===0,evidence.page_errors.slice(0,3).join(" | ")||"None");
 await page.screenshot({path:path.join(out,"desktop-full.png"),fullPage:true});
 await page.screenshot({path:path.join(out,"desktop-top.png"),fullPage:false});
 const mobile=await browser.newPage({...devices["iPhone 13"]});mobile.on("pageerror",e=>evidence.page_errors.push("MOBILE "+String(e)));
 await mobile.goto(base+"?mobile_audit="+Date.now(),{waitUntil:"domcontentloaded",timeout:30000});await mobile.waitForTimeout(5000);
 evidence.mobile=await mobile.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth+2}));
 await mobile.screenshot({path:path.join(out,"mobile-full.png"),fullPage:true});
 check("Mobile layout has no horizontal overflow",!evidence.mobile.overflow,JSON.stringify(evidence.mobile));
 evidence.finished_at=new Date().toISOString();evidence.result=evidence.checks.every(x=>x.pass)?"PASS":"FAIL";
 fs.writeFileSync(path.join(out,"audit-report.json"),JSON.stringify(evidence,null,2));
 fs.writeFileSync(path.join(out,"audit-report.txt"),"LIVE SITE AUDIT "+evidence.result+"\n"+evidence.checks.map(x=>(x.pass?"PASS ":"FAIL ")+x.name+" "+(x.detail||"")).join("\n")+"\n"+JSON.stringify(evidence.snapshot,null,2));
 if(evidence.result!=="PASS")process.exitCode=1;
}finally{await browser.close();}})().catch(e=>{evidence.fatal_error=String(e.stack||e);evidence.result="ERROR";fs.writeFileSync(path.join(out,"audit-report.json"),JSON.stringify(evidence,null,2));console.error(e);process.exitCode=1;});