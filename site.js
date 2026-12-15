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
 setChange("gold-change",g.change_pct,"%");$("gold-source").textContent=g.source||"Source unavailable";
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
 const factors=b.factors||{},roles=[["Dollar",factors.dxy],["US yields",factors.yield],["Silver",factors.silver],["Oil",factors.oil]];
 $("driver-list").innerHTML=roles.filter(x=>x[1]).map(x=>'<div class="driver-chip"><b>'+esc(x[0])+'</b>'+esc(x[1])+'</div>').join("");
 $("briefing-meta").textContent="AI: "+(b.ai_status||"status unavailable")+" · Updated "+stamp(d.updated_at)+" · stale inputs are not treated as live";
 const p=d.positioning||{},mm=p.managed_money||p.cftc||p,etf=p.etf_flows||{},cb=p.central_bank||{};
 $("cftc-net").textContent=mm.managed_money_net==null?"Unavailable":Number(mm.managed_money_net).toLocaleString("en-US")+" contracts";
 $("cftc-meta").textContent=mm.report_date?"As of "+mm.report_date+" · weekly lag":"CFTC date unavailable";
 $("etf-flows").textContent=etf.net_flows_usd_bn==null?(etf.monthly_flow_usd_bn==null?"Unavailable":fmt(etf.monthly_flow_usd_bn)+"bn USD"):fmt(etf.net_flows_usd_bn)+"bn USD";
 $("etf-meta").textContent=etf.period||etf.report_date||"WGC monthly series";
 $("cb-data").textContent=cb.net_purchases_tonnes==null?"Unavailable":fmt(cb.net_purchases_tonnes,0)+" tonnes";
 $("cb-meta").textContent=cb.stats_as_of||cb.report_date||"Official-sector data · lagged";
 $("source-health").innerHTML=(d.sources||[]).filter(x=>/Gold spot|DXY|US 10Y|WTI|Silver/.test(x.name)).map(x=>'<span class="health-chip '+(x.status==="ok"?"ok":x.status==="stale"?"stale":"")+'">'+esc(x.name)+": "+esc(x.freshness||x.status)+'</span>').join("");
}
function renderOutlook(d){
 $("destination-bias").textContent=d.bias||"CONDITIONAL";
 $("destination-bottomline").textContent=d.bottom_line||"No current source-checked outlook is available.";
 const p=d.price_reference||{};
 $("destination-reference").textContent="Gold reference: "+(p.spot==null?"—":"$"+fmt(p.spot))+" · "+(p.quote_source||"source unavailable");
 $("research-date").textContent="Reviewed: "+stamp(d.updated_at);
 const pros=d.professional_views||[];
 const summaries=pros.map(x=>x.source+": "+x.view).filter(Boolean);
 $("professional-copy").textContent=summaries.length?summaries.join("  "):"No dated professional views available. The site will not invent a consensus.";
 $("professional-sources").innerHTML=pros.map(x=>'<a href="'+esc(x.url||"#")+'" target="_blank" rel="noopener noreferrer">'+esc(x.source||"Original research")+" · "+esc(x.published||"date unavailable")+' ↗</a>').join("");
}
async function renderEvent(d){
 const alertUrl=API+"/api/latest-independent-alert";
 try{
  const r=await fetch(alertUrl,{cache:"no-store"}),a=await r.json();
  if(r.ok&&a.available&&a.explanation){
   $("event-headline").textContent=a.source||"Independent market alert";
   $("event-explanation").textContent=a.explanation;
   $("event-source").innerHTML='<a href="'+esc(a.source_url)+'" target="_blank" rel="noopener noreferrer">Original publisher · '+esc(stamp(a.published_at))+' ↗</a>';
   return;
  }
 }catch{}
 const ev=(d.calendar||[]).find(x=>/CPI|PCE|payroll|employment|FOMC|Federal Reserve|GDP|producer price|retail sales/i.test(x.event||""));
 if(ev){$("event-headline").textContent=ev.event+" · "+(ev.impact||"Scheduled event");$("event-explanation").textContent="Scheduled "+stamp(ev.datetime)+". This can move gold through US rate expectations, Treasury yields and the dollar. The actual impact depends on the result versus expectations and gold's price reaction.";$("event-source").innerHTML=ev.source_url?'<a href="'+esc(ev.source_url)+'" target="_blank" rel="noopener noreferrer">'+esc(ev.source||"Calendar source")+' ↗</a>':"";}
 else{$("event-headline").textContent="No verified high-impact gold catalyst found";$("event-explanation").textContent="No current event or independent alert passed the relevance check. No generic headline is being presented as a gold catalyst.";$("event-source").textContent="";}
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