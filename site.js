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
 const p=d.positioning||{},mm=p.managed_money||p,groups=mm.groups||{},etf=p.etf_flows||{},cb=p.central_bank||{},china=p.china||{};
 const card=(head,value,status,tone,copy,source)=>'<article class="scenario-card '+(tone==="up"?"buyers":tone==="down"?"sellers":"")+'"><div class="scenario-kicker">'+esc(head)+'</div><div class="scenario-price">'+esc(value)+'</div><h3>'+esc(status)+'</h3><p>'+esc(copy)+'<br><small>'+esc(source)+'</small></p></article>';
 const groupCard=(key,title)=>{const x=groups[key]||{},delta=Number(x.weekly_net_change),has=x.weekly_net_change!==null&&x.weekly_net_change!==undefined&&Number.isFinite(delta),tone=has?(delta>0?"up":delta<0?"down":"flat"):"flat",word=has?(delta>0?"BUYING THIS WEEK":delta<0?"SELLING / CUTTING THIS WEEK":"NO WEEKLY CHANGE"):"NO VERIFIED WEEKLY CHANGE";return card(title,x.net==null?"Not reported":Number(x.net).toLocaleString("en-US")+" net contracts",word,tone,(has?"Weekly net-position change: "+(delta>0?"+":"")+delta.toLocaleString("en-US")+" contracts. ":"")+"This is positioning, not live execution.","CFTC · "+(mm.report_date||"report date unavailable"));};
 const rows=[groupCard("managed_money","COMEX · MANAGED MONEY (HEDGE FUNDS / CTAs)"),groupCard("swap_dealers","COMEX · SWAP DEALERS (BANK INTERMEDIARIES)")];
 const cbTone=Number(cb.net_purchases_tonnes)>0?"up":Number(cb.net_purchases_tonnes)<0?"down":"flat";
 rows.push(card("CHINA · PBOC CENTRAL BANK",china.pboc_buying_streak|| (cb.net_purchases_tonnes!=null?fmt(cb.net_purchases_tonnes,1)+" tonnes net":"Not reported"),china.pboc_buying_streak?"BUYING · 25TH SUCCESSIVE MONTH":(cb.net_purchases_tonnes!=null?(cbTone==="up"?"BUYING · LATEST REPORTED DATA":cbTone==="down"?"NET SELLING · LATEST REPORT":"NO NET CHANGE"):"NO VERIFIED MONTHLY CHANGE"),china.pboc_buying_streak?"up":cbTone,"Official reserve disclosure; delayed, not a live order.",china.pboc_as_of||cb.stats_as_of||"World Gold Council / official reserve data"));
 const ch=String(china.etf_summary||""),chTone=/outflow|shed|redemption/i.test(ch)?"down":/inflow|added|increase/i.test(ch)?"up":"flat";
 rows.push(card("CHINA · GOLD ETF INVESTORS",china.etf_tonnes!=null?fmt(china.etf_tonnes,1)+" tonnes":china.etf_status||"Not reported",chTone==="down"?"SELLING · REPORTED OUTFLOWS":chTone==="up"?"BUYING · REPORTED INFLOWS":"NO VERIFIED DIRECTION",chTone,ch||"No dated Chinese ETF flow report connected.",china.report_date||"World Gold Council · monthly"));
 const es=String(etf.summary||""),et=/outflow|redemptions|net selling/i.test(es)?"down":/inflow|net buying|added holdings/i.test(es)?"up":"flat";
 rows.push(card("GLOBAL · GOLD ETF FUNDS",etf.report||"Not reported",et==="down"?"SELLING · REPORTED OUTFLOWS":et==="up"?"BUYING · REPORTED INFLOWS":"REPORT ONLY",et,es||"No dated flow summary available.",[etf.published,etf.data_as_of].filter(Boolean).join(" · ")||"World Gold Council · weekly/monthly"));
 rows.push(card("BULLION BANKS · OTHER INSTITUTIONS","No public live tape","NOT VERIFIED","flat","No public source confirms named bullion-bank XAU orders in real time. No made-up buy/sell calls.","No verified public trade disclosure"));
 $("whale-list").innerHTML=rows.join("");
 $("source-health").innerHTML=(d.sources||[]).filter(x=>/Gold spot|DXY|US 10Y|WTI|Silver/.test(x.name)).map(x=>'<span class="health-chip '+(x.status==="ok"?"ok":x.status==="stale"?"stale":"")+'">'+esc(x.name)+": "+esc(x.freshness||x.status)+'</span>').join("");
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
let busy=false,lastMarket=null;
async function refresh(){
 if(busy)return;busy=true;$("connection").textContent="UPDATING";
 try{
  const urls=[API+"/api/terminal?ts="+Date.now(),"./research/where-gold-going-latest.json?ts="+Date.now()];
  const responses=await Promise.all(urls.map(u=>fetch(u,{cache:"no-store",signal:AbortSignal.timeout(25000)})));
  if(!responses[0].ok)throw Error("Market feed HTTP "+responses[0].status);
  const market=await responses[0].json(),research=responses[1].ok?await responses[1].json():null;
  lastMarket=market;renderMarket(market.market||{});renderBrief(market);updateMood(market.market||{},market.briefing||{},research||{});await renderEvent(market);
  if(research)renderOutlook(research);
  $("connection").textContent=market.status==="ok"?"LIVE DATA":"PARTIAL DATA";
  $("updated").textContent="UPDATED "+stamp(market.updated_at);
  $("macro-updated").textContent="UPDATED "+stamp(market.updated_at);
 }catch(e){
  $("connection").textContent="RETRYING";$("updated").textContent="LIVE FEED RETRYING";
  console.error("Gold desk refresh:",e);
 }finally{busy=false}
}
$("refresh").addEventListener("click",refresh);
refresh();
setInterval(refresh,60000);
// Stream XAU/USD ticks when the provider grants WebSocket access; REST refresh remains the fallback.
let socket,retryDelay=3000;
function connectGoldStream(){
 try{
  socket=new WebSocket(API.replace(/^https:/,"wss:")+"/api/stream");
  socket.addEventListener("open",()=>{retryDelay=3000;});
  socket.addEventListener("message",event=>{
   try{const tick=JSON.parse(event.data),price=Number(tick.price??tick.close??tick.value);if(!Number.isFinite(price)||price<=0)return;
    $("gold-price").textContent="$"+fmt(price);
    $("gold-time").textContent="Streaming quote · "+stamp(new Date().toISOString());
    $("buyer-status").textContent=price>3710?"ABOVE $3,710 · HOLD / RETEST STILL NEEDED":"WAITING FOR BREAK ABOVE $3,710";
    $("seller-status").textContent=price<3705?"BELOW $3,705 · HOLD / RETEST STILL NEEDED":"WAITING FOR BREAK BELOW $3,705";
    $("buyer-status").classList.toggle("active",price>3710);$("seller-status").classList.toggle("active",price<3705);
   }catch{}
  });
  socket.addEventListener("close",()=>{setTimeout(connectGoldStream,retryDelay);retryDelay=Math.min(30000,retryDelay*2)});
  socket.addEventListener("error",()=>{try{socket.close()}catch{}});
 }catch{setTimeout(connectGoldStream,retryDelay)}
}
connectGoldStream();
})();