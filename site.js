(()=> {
const $=id=>document.getElementById(id),API="https://why-is-gold-movingm.appsfor319.workers.dev";
const fmt=(v,d=2)=>v==null||!Number.isFinite(Number(v))?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const stamp=s=>s&&Number.isFinite(Date.parse(s))?new Date(s).toLocaleString("en-GB",{timeZone:"Africa/Algiers",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:false})+" ALG":"timestamp unavailable";
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function direction(el,change){if(!el)return;el.classList.remove("up","down","flat");const n=Number(change);el.classList.add(Number.isFinite(n)&&n>0.005?"up":Number.isFinite(n)&&n<-.005?"down":"flat")}
function setChange(id,change,suffix="%"){const el=$(id);if(!el)return;el.textContent=change==null?"Change unavailable":(change>0?"+":"")+fmt(change)+(suffix||"");direction(el,change)}
function updateMood(m,briefing,research){
 const g=m.gold||{},d=m.dxy||{},y=m.yield||{},silver=m.silver||{};
 const signals=[
  Number(g.change_pct),
  Number(silver.change_pct),
  -Number(d.change_pct),
  -Number(y.change_bp)
 ].filter(Number.isFinite).filter(v=>Math.abs(v)>.005);
 const score=signals.reduce((sum,v)=>sum+Math.sign(v),0);
 const words=[briefing?.bias,briefing?.direction,briefing?.sentiment,research?.bias,research?.direction].filter(Boolean).join(" ").toLowerCase();
 let mood="mood-uncertain";
 if(signals.length>=3&&score>=2&&!/bearish|downside|negative|risk-off/.test(words))mood="mood-up";
 else if(signals.length>=3&&score<=-2&&!/bullish|upside|positive/.test(words))mood="mood-down";
 else if(/strongly bullish|clear bullish|bullish consensus/.test(words)&&signals.length>=2&&score>0)mood="mood-up";
 else if(/strongly bearish|clear bearish|bearish consensus/.test(words)&&signals.length>=2&&score<0)mood="mood-down";
 document.body.classList.remove("mood-up","mood-down","mood-uncertain");
 document.body.classList.add(mood);
}
function renderMarket(m){
 const g=m.gold||{},d=m.dxy||{},y=m.yield||{},s=m.silver||{},o=m.oil||{};
 $("gold-price").textContent=g.value==null?"—":"$"+fmt(g.value);
 setChange("gold-change",g.change_pct,"%");
 const dayUp=Number(g.change_pct)>0.005,dayDown=Number(g.change_pct)<-0.005;
 $("moving-word").classList.remove("up","down","flat");$("moving-word").classList.add(dayUp?"up":dayDown?"down":"flat");
 const day=$("day-direction");day.classList.remove("up","down","flat");day.classList.add(dayUp?"up":dayDown?"down":"flat");
 day.textContent=dayUp?"UP ON THE DAY":dayDown?"DOWN ON THE DAY":"FLAT / UNCERTAIN";
 $("gold-source").textContent=g.source||"Source unavailable";
 $("gold-time").textContent=stamp(g.timestamp)+(g.stale?" · STALE":" · source timestamp");
 const row=(k,v,ch,unit="",dp=2)=>{$("tape-"+k).textContent=v==null?"—":fmt(v,dp)+unit;setChange("tape-"+k+"-change",ch,k==="yield"?" bp":"%")};
 row("dxy",d.value,d.change_pct,"",3);row("yield",y.value,y.change_bp,"%",3);row("silver",s.value,s.change_pct,"",2);row("oil",o.value,o.change_pct,"",2);
 const price=Number(g.value);
 $("buyer-status").textContent=Number.isFinite(price)&&price>3710?"ABOVE $3,710 · HOLD / RETEST STILL NEEDED":"WAITING FOR BREAK ABOVE $3,710";
 $("seller-status").textContent=Number.isFinite(price)&&price<3705?"BELOW $3,705 · HOLD / RETEST STILL NEEDED":"WAITING FOR BREAK BELOW $3,705";
 $("buyer-status").classList.toggle("active",Number.isFinite(price)&&price>3710);
 $("seller-status").classList.toggle("active",Number.isFinite(price)&&price<3705);
}
function renderBrief(d){
 const b=d.briefing||{};
 $("story-headline").textContent=b.headline||"No verified single driver yet";
 $("story-copy").textContent=b.body||"The live feed has not returned a supported explanation. No cause will be guessed.";
 const p=d.positioning||{},groups=p.groups||{},china=p.china||{},etf=p.etf_flows||{};
 const cards=[];
 const add=(name,value,status,dir,meta="")=>cards.push({name,value,status,dir,meta});
 const money=groups.managed_money,swaps=groups.swap_dealers,other=groups.other_reportables,producers=groups.producers;
 const n=x=>Number.isFinite(Number(x))?Number(x):null;
 const signed=x=>x===null?"—":(x>0?"+":"")+Math.round(x).toLocaleString("en-US");
 const reportDate=p.report_date?String(p.report_date).slice(0,10):"";
 if(money&&n(money.net)!==null){
  const change=n(money.weekly_net_change);
  add("COMEX · MANAGED MONEY","NET "+(money.net>=0?"LONG ":"SHORT ")+Math.abs(money.net).toLocaleString("en-US"),change===null?"LATEST COT POSITION":(change>0?"ADDED "+signed(change):change<0?"CUT "+signed(change):"NO NET CHANGE"),change>0?"buyers":change<0?"sellers":"neutral","CFTC · "+reportDate);
 }
 if(swaps&&n(swaps.net)!==null){
  const change=n(swaps.weekly_net_change);
  add("COMEX · SWAP DEALERS","NET "+(swaps.net>=0?"LONG ":"SHORT ")+Math.abs(swaps.net).toLocaleString("en-US"),change===null?"LATEST COT POSITION":(change<0?"NET SHORT INCREASED "+Math.abs(change).toLocaleString("en-US"):change>0?"NET SHORT REDUCED "+change.toLocaleString("en-US"):"NO NET CHANGE"),change<0?"sellers":change>0?"buyers":"neutral","CFTC · "+reportDate);
 }
 if(other&&n(other.net)!==null){
  const change=n(other.weekly_net_change);
  add("COMEX · OTHER REPORTABLES","NET "+(other.net>=0?"LONG ":"SHORT ")+Math.abs(other.net).toLocaleString("en-US"),change===null?"LATEST COT POSITION":(change>0?"ADDED "+signed(change):change<0?"CUT "+signed(change):"NO NET CHANGE"),change>0?"buyers":change<0?"sellers":"neutral","CFTC · "+reportDate);
 }
 if(producers&&n(producers.net)!==null){
  const change=n(producers.weekly_net_change);
  add("COMEX · PRODUCERS / MERCHANTS","NET "+(producers.net>=0?"LONG ":"SHORT ")+Math.abs(producers.net).toLocaleString("en-US"),change===null?"LATEST COT POSITION":(change>0?"NET LONG INCREASED "+change.toLocaleString("en-US"):change<0?"NET LONG REDUCED "+Math.abs(change).toLocaleString("en-US"):"NO NET CHANGE"),change>0?"buyers":change<0?"sellers":"neutral","CFTC · "+reportDate);
 }
 if(china.pboc_buying_streak){
  add("CHINA · PBOC CENTRAL BANK",china.pboc_buying_streak.toUpperCase(),"REPORTED THROUGH "+String(china.pboc_as_of||china.report_date||"LATEST MONTH").toUpperCase(),"buyers","WORLD GOLD COUNCIL · MONTHLY");
 }
 if(n(china.etf_tonnes)!==null){
  add("CHINA · GOLD ETF INVESTORS",china.etf_tonnes+" TONNES NET OUTFLOW","SELLING · "+String(china.report_date||"LATEST REPORT").toUpperCase(),"sellers","WORLD GOLD COUNCIL");
 }else if(china.etf_summary){
  add("CHINA · GOLD ETF INVESTORS","LATEST FLOW NOT QUANTIFIED",String(china.etf_status||"REPORT AVAILABLE").toUpperCase(),"neutral","WORLD GOLD COUNCIL");
 }
 if(etf.summary){
  const textSummary=String(etf.summary).replace(/\\s+/g," ").trim();
  const direction=/outflow|shed|redemption|fell|declin/i.test(textSummary)?"sellers":/inflow|inflows|added|rose|increase/i.test(textSummary)?"buyers":"neutral";
  const key=textSummary.match(/.{0,90}(?:outflows?|inflows?|shed|added|rose|fell|declin\\w*).{0,130}/i)?.[0]||textSummary.slice(0,210);
  add("GLOBAL GOLD ETF FUNDS",key.trim(),String(etf.data_as_of||etf.report||"LATEST WGC REPORT").toUpperCase(),direction,"WORLD GOLD COUNCIL");
 }
 if(!cards.length){
  add("INSTITUTIONAL POSITIONING","DATA UNAVAILABLE","WAITING FOR VERIFIED SOURCE","neutral","");
 }
 $("whale-list").innerHTML=cards.map(c=>'<article class="scenario-card '+c.dir+'"><div class="scenario-kicker">'+esc(c.name)+'</div><div class="scenario-price">'+esc(c.value)+'</div><h3>'+esc(c.status)+'</h3><div class="scenario-detail">'+esc(c.meta)+'</div></article>').join("");
 const health=$("source-health");if(health)health.innerHTML=(d.sources||[]).filter(x=>/Gold spot|DXY|US 10Y|WTI|Silver/.test(x.name)).map(x=>'<span class="health-chip '+(x.status==="ok"?"ok":x.status==="stale"?"stale":"")+'">'+esc(x.name)+": "+esc(x.freshness||x.status)+'</span>').join("");
}
function renderOutlook(d){
 const short=d.horizon_outlook?.short_swing||d.horizon_outlook?.intraday||{};
 const paths=d.paths||[];
 const views=(d.professional_views||[]).filter(x=>/short term|event|intraday|1.?5 sessions/i.test((x.horizon||"")+" "+(x.source_type||"")));
 const bias=String(short.bias||d.bias||"").toLowerCase();
 const bullish=/bull|upside|recovery/.test(bias),bearish=/bear|downside/.test(bias);
 const el=$("destination-bias");el.textContent=short.bias||"SHORT-TERM: WAIT FOR CONFIRMATION";
 el.classList.remove("up","down","flat");el.classList.add(bullish?"up":bearish?"down":"flat");
 const price=d.price_reference||{};
 $("destination-reference").textContent="Gold reference: "+(price.spot==null?"—":"$"+fmt(price.spot))+" · "+(price.quote_source||"source unavailable");
 $("research-date").textContent="Reviewed: "+stamp(d.updated_at);
 const selected=paths.filter(x=>/bull|bear/i.test(x.name||""));
 const pathHtml=selected.map(x=>{
  const up=/bull/i.test(x.name||"");
  return '<article class="short-path '+(up?"path-up":"path-down")+'"><div class="path-title">'+(up?"UPSIDE":"DOWNSIDE")+'</div><strong class="path-target">'+esc(x.target||"Target not stated")+'</strong><p>'+esc(x.reason||"No verified reason supplied.")+'</p><small>Trigger: '+esc(x.trigger||"Wait for confirmation.")+'</small></article>';
 }).join("");
 $("destination-bottomline").innerHTML='<div class="short-term-label">SHORT-TERM · NEXT 1–5 SESSIONS</div><div class="short-term-summary">'+esc(short.bias||"No verified short-term direction yet.")+'</div><div class="short-paths">'+(pathHtml||'<p class="no-outlook">No verified short-term price target is available yet. Waiting for a dated professional source.</p>')+'</div>';
 const sources=views.length?views.map(x=>'<div class="pro-line"><b>'+esc(x.source)+'</b><span>'+esc((x.view||"").replace(/^.*?(?:conditional scenarios?:?\s*)/i,"").slice(0,220))+'</span><a href="'+esc(x.url||"#")+'" target="_blank" rel="noopener noreferrer">SOURCE ↗</a></div>').join(""):'<p class="no-outlook">No dated professional short-term call is currently verified.</p>';
 $("professional-copy").innerHTML=sources;
 $("professional-sources").innerHTML="";
}
function renderHeadlines(news,research){
 const rows=(news||[]).filter(x=>x.title&&x.url).slice(0,5);
 const pro=(research.professional_views||[]).filter(x=>x.source&&x.url).slice(0,3);
 $("headline-list").innerHTML=rows.map(x=>'<article class="headline-row"><div><b>'+esc(x.title)+'</b><small>'+esc(x.source||"Publisher")+' · '+esc(x.published_at?stamp(x.published_at):"date unavailable")+'</small></div><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">READ ↗</a></article>').join("")+(pro.length?'<div class="eyebrow pro-ledger-label">PROFESSIONAL ANALYSIS</div>'+pro.map(x=>'<article class="headline-row"><div><b>'+esc(x.source)+'</b><small>'+esc(x.view||"")+'</small></div><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">SOURCE ↗</a></article>').join(""):"")||'<p class="no-outlook">No verified recent gold-related headlines available.</p>';
}
async function renderEvent(d){
 const events=Array.isArray(d.calendar)?d.calendar:[];
 const ppi=events.filter(x=>/producer price|\bPPI\b/i.test(x.event||"")).sort((a,b)=>Date.parse(a.datetime||0)-Date.parse(b.datetime||0))[0];
 const now=Date.now();
 const fmtVal=v=>v===null||v===undefined||v===""?"—":String(v);
 if(ppi){
  $("event-headline").textContent="US PPI — INFLATION RATE";
  const released=ppi.actual!==null&&ppi.actual!==undefined&&ppi.actual!=="";
  const details="Actual: "+fmtVal(ppi.actual)+" · Forecast: "+fmtVal(ppi.forecast)+" · Previous: "+fmtVal(ppi.previous);
  $("event-numbers").textContent=details;
  if(!released){
   $("event-explanation").textContent="We are waiting for the US PPI inflation release. When the number is published, we will compare actual with forecast and explain what gold, the dollar and US yields did.";
  }else{
   const g=d.market?.gold||{},dx=d.market?.dxy||{},y=d.market?.yield||{};
   const goldMove=g.change_pct==null?"gold's daily move is unavailable":("gold is "+(Number(g.change_pct)>0?"up ":Number(g.change_pct)<0?"down ":"flat ")+Math.abs(Number(g.change_pct)).toFixed(2)+"% on the day");
   const dollar=dx.change_pct==null?"DXY reaction unavailable":("DXY "+(Number(dx.change_pct)>0?"up ":Number(dx.change_pct)<0?"down ":"flat ")+Math.abs(Number(dx.change_pct)).toFixed(2)+"%");
   const yields=y.change_pct==null?"US yield reaction unavailable":("US 10-year yield "+(Number(y.change_pct)>0?"higher":Number(y.change_pct)<0?"lower":"little changed"));
   $("event-explanation").textContent="The report is out. Actual PPI: "+fmtVal(ppi.actual)+" versus "+fmtVal(ppi.forecast)+" forecast; previous: "+fmtVal(ppi.previous)+". Current market check: "+goldMove+", "+dollar+", and "+yields+". This is the current daily move after the release, not proof PPI alone caused it. We compare actual with forecast, then check whether gold, DXY and yields confirm the same direction.";
  }
  $("event-source").innerHTML=ppi.source_url?'<a href="'+esc(ppi.source_url)+'" target="_blank" rel="noopener noreferrer">'+esc(ppi.source||"Economic calendar source")+' ↗</a>':"";
 }else{
  $("event-headline").textContent="US PPI — INFLATION RATE";
  $("event-numbers").textContent="Forecast / actual not returned by the connected calendar.";
  $("event-explanation").textContent="We are waiting for verified PPI numbers. Softer inflation can help gold if the dollar and yields ease; hotter inflation can pressure gold if they rise. No result will be guessed.";
  $("event-source").textContent="";
 }
 const future=events.filter(x=>x.datetime&&Date.parse(x.datetime)>now&&/CPI|PCE|payroll|employment|FOMC|Federal Reserve|GDP|producer price|PPI|retail sales|jobless|claims|PMI|inflation/i.test(x.event||"")).sort((a,b)=>Date.parse(a.datetime)-Date.parse(b.datetime)).slice(0,6);
 $("upcoming-events").innerHTML=future.length?future.map(x=>'<article class="future-row"><b>'+esc(x.event)+'</b><span>'+esc(stamp(x.datetime))+' · '+esc(x.impact||"US release")+'</span><small>Forecast: '+esc(fmtVal(x.forecast))+' · Previous: '+esc(fmtVal(x.previous))+'</small></article>').join(""):'<p>No verified upcoming high-impact US release is available in the connected calendar.</p>';
}
let busy=false,lastMarket=null,priceSocket=null,socketRetry=null;
async function connectLivePrice(){
 if(priceSocket&&[WebSocket.OPEN,WebSocket.CONNECTING].includes(priceSocket.readyState))return;
 try{
  priceSocket=new WebSocket(API.replace(/^https:/,"wss:").replace(/^http:/,"ws:")+"/api/stream");
  priceSocket.addEventListener("message",event=>{
   try{
    const tick=JSON.parse(event.data),price=Number(tick.price??tick.close??tick.value);
    if(!Number.isFinite(price)||price<=0)return;
    $("gold-price").textContent="$"+fmt(price);
    $("gold-source").textContent="XAU/USD · live stream";
    const ts=Number(tick.timestamp??tick.time);
    $("gold-time").textContent=Number.isFinite(ts)?"LIVE · "+stamp(new Date(ts>1e12?ts:ts*1000).toISOString()):"LIVE PRICE";
   }catch(e){console.warn("Ignored non-price stream message",e)}
  });
  priceSocket.addEventListener("close",()=>{priceSocket=null;clearTimeout(socketRetry);socketRetry=setTimeout(connectLivePrice,5000)});
  priceSocket.addEventListener("error",()=>{try{priceSocket?.close()}catch{}});
 }catch(e){console.warn("Live price stream unavailable",e);clearTimeout(socketRetry);socketRetry=setTimeout(connectLivePrice,10000)}
}
async function refresh(){
 if(busy)return;busy=true;$("updated").textContent="CONNECTING TO LIVE DATA";
 try{
  const urls=[API+"/api/terminal?ts="+Date.now(),"./research/where-gold-going-latest.json?ts="+Date.now()];
  const responses=await Promise.all(urls.map(u=>fetch(u,{cache:"no-store",signal:AbortSignal.timeout(25000)})));
  if(!responses[0].ok)throw Error("Market feed HTTP "+responses[0].status);
  const market=await responses[0].json(),research=responses[1].ok?await responses[1].json():null;
  lastMarket=market;renderMarket(market.market||{});renderBrief(market);updateMood(market.market||{},market.briefing||{},research||{});await renderEvent(market);
  if(research)renderOutlook(research);

  $("updated").textContent="UPDATED "+stamp(market.updated_at);
  $("macro-updated").textContent="UPDATED "+stamp(market.updated_at);
 }catch(e){
  $("updated").textContent="LIVE FEED RETRYING";
  console.error("Gold desk refresh:",e);
 }finally{busy=false}
}

refresh();
connectLivePrice();
setInterval(refresh,60000);
})();
