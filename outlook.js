(()=>{"use strict";
const $=id=>document.getElementById(id);
const api=()=>{try{let u=localStorage.getItem("why-gold-api-base")||"https://why-is-gold-movingm.appsfor319.workers.dev";while(u.endsWith("/"))u=u.slice(0,-1);return u}catch{return"https://why-is-gold-movingm.appsfor319.workers.dev"}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const money=n=>n==null||!Number.isFinite(Number(n))?"—":"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const stamp=x=>x?new Date(x).toLocaleString("en-GB",{timeZone:"Africa/Algiers",hour12:false})+" Algeria time":"Timestamp unavailable";
let busy=false,last=null;
function marketContext(d){const m=d?.market||{},g=m.gold||{};return{price:g.value,change_pct:g.change_pct,change_period:g.change_period,updated_at:d?.updated_at,dxy:m.dxy,yield:m.yield,silver:m.silver,oil:m.oil,briefing:d?.briefing,news:(d?.news||[]).slice(0,15),calendar:(d?.calendar||[]).slice(0,8),positioning:d?.positioning,sources:d?.sources};}
function sourceCard(s){const url=s.url||s.source_url||"",valid=url.startsWith("https://")||url.startsWith("http://");return'<article class="outlook-source"><div class="outlook-source-meta">'+esc(s.source||s.author||"Source")+' · '+esc(stamp(s.published_at||s.timestamp))+'</div><h4>'+esc(s.title||s.headline||"Market source")+'</h4><p>'+esc(s.summary||s.reason||"")+'</p>'+(valid?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open original ↗</a>':'<span class="fine">Source link unavailable</span>')+'</article>'}
function render(o,d){
 const direction=String(o.direction||"").toLowerCase(),label=direction.includes("bull")?"BULLISH":direction.includes("bear")?"BEARISH":direction.includes("neutral")?"NEUTRAL":direction||"UNASSESSED";
 $("outlook-direction").textContent=label;$("outlook-direction").className=(direction.includes("bull")?"bull ":direction.includes("bear")?"bear ":"")+directionClass(direction);
 $("outlook-confidence").textContent=o.confidence!=null?"Confidence: "+o.confidence+(typeof o.confidence==="number"?"%":""):"Confidence not provided";
 $("outlook-summary").textContent=o.summary||o.headline||"No summary supplied.";
 $("outlook-why-title").textContent=o.why_title||"Main drivers";
 $("outlook-why").textContent=o.why||o.drivers_explanation||"No verified causal explanation returned.";
 $("outlook-stuck-title").textContent=o.obstacle||o.resistance_support||"Current obstacle not identified";
 $("outlook-stuck").textContent=o.obstacle_reason||o.why_stuck||"No verified reason supplied for the current stall.";
 const target=o.next_target; $("outlook-next-target").textContent=typeof target==="object"?money(target.price):target==null?"—":String(target);
 $("outlook-next-reason").textContent=o.next_target_reason||o.target_reason||"Target reasoning not supplied.";
 const levels=Array.isArray(o.levels)?o.levels:[];
 $("outlook-levels").innerHTML=levels.length?levels.map(l=>'<article class="outlook-level"><span class="level-kind">'+esc(l.type||l.label||"Level")+'</span><strong>'+esc(money(l.price))+'</strong><p>'+esc(l.reason||"Reason not supplied")+'</p><small>'+esc(l.consensus_count==null?"Independent sources not counted":l.consensus_count+" independent mentions")+'</small></article>').join(""):'<div class="empty">No verified price levels in the response. Do not invent them.</div>';
 const scenarios=Array.isArray(o.scenarios)?o.scenarios:[];
 $("outlook-scenarios").innerHTML=scenarios.length?scenarios.map(s=>'<article class="outlook-scenario"><h4>'+esc(s.name||s.direction||"Scenario")+'</h4><p><b>Trigger:</b> '+esc(s.trigger||"Not specified")+'</p><p><b>Path / target:</b> '+esc(s.target||s.path||"Not specified")+'</p><p><b>Why:</b> '+esc(s.reason||"Not explained")+'</p><p><b>Invalidation:</b> '+esc(s.invalidation||"Not specified")+'</p></article>').join(""):'<div class="empty">No scenarios returned.</div>';
 const c=o.consensus||{},opinions=Array.isArray(c.opinions)?c.opinions:[];
const verified=Array.isArray(o.verified_analysts)?o.verified_analysts:(Array.isArray(c.verified_analysts)?c.verified_analysts:[]);const vbox=$("outlook-verified-scorecards");if(vbox){vbox.textContent="";if(verified.length){verified.forEach(a=>{const card=node("article","outlook-source");card.append(node("div","outlook-source-meta",(a.institution||"Research institution")+" · "+(a.status||"AUDIT STATUS")),node("h4",null,a.name||"Analyst"),node("p",null,a.summary||""));const metrics=node("div","scorecard-metrics");["sample_size","direction_accuracy","target_hit_rate","mean_error","benchmark","timeframe"].forEach(k=>{if(a[k]!=null)metrics.append(node("span",null,k.replaceAll("_"," ")+": "+a[k]));});card.append(metrics);if(a.url&&a.url.startsWith("https://")){const link=node("a",null,"Audit record ↗");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);}vbox.append(card);});}else{vbox.append(node("div","empty","No individual win-rate records are independently audited yet. Published opinions are not ranked by accuracy until a forecast history is verified."));}}
 $("outlook-consensus").innerHTML=(c.sources_analyzed!=null?'<div class="consensus-count"><strong>'+esc(c.sources_analyzed)+'</strong><span>sources analyzed</span><strong>'+esc(c.bullish_count??"—")+'</strong><span>bullish</span><strong>'+esc(c.bearish_count??"—")+'</strong><span>bearish</span><strong>'+esc(c.neutral_count??"—")+'</strong><span>neutral</span></div>':'')+(c.summary?'<p class="consensus-summary">'+esc(c.summary)+'</p>':'')+(opinions.length?opinions.map(sourceCard).join(""):'<div class="empty">No individual professional opinions supplied. Counts are withheld until sources are available and deduplicated.</div>');
 const src=Array.isArray(o.sources)?o.sources:[];$("outlook-sources").innerHTML=src.length?src.map(sourceCard).join(""):'<div class="empty">No source list returned.</div>';
 $("outlook-status").textContent="Outlook updated "+stamp(o.updated_at||d?.updated_at)+" · "+(o.engine||"analysis engine")+" · "+(o.data_freshness||"freshness not specified");
}
function directionClass(value){const s=String(value??"").toLowerCase();if(/bear|downside|negative|short|sell/.test(s))return"direction-bearish";if(/bull|upside|positive|recovery|long|buy/.test(s))return"direction-bullish";return"direction-neutral"}
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function renderResearchSnapshot(s,id){
 if(!s)return;const pane=$("pane-outlook");if(!pane)return;
 const live=!!s.live;const sectionId=id||(live?"live-research-snapshot":"claude-research-snapshot");
 let section=$(sectionId);if(!section){section=node("section","outlook-section");section.id=sectionId;pane.insertBefore(section,pane.querySelector(".outlook-foot"))}
 section.textContent="";
 const head=node("div","outlook-section-head");head.append(node("p","eyebrow",live?"AUTO-REFRESHED · HEURISTIC, NOT AI":"IMPORTED RESEARCH · NOT LIVE"));head.append(node("h3",null,(live?"Automatic market snapshot":"Claude research snapshot")+" · "+s.snapshot_date));section.append(head);
 const warning=node("div","outlook-snapshot-warning",s.caveat||"Imported snapshot; not independently verified.");section.append(warning);
 const overview=node("div","outlook-snapshot-grid");section.append(overview);
 const overviewCards=live?[["Short-term lean",s.short_term_direction,s.short_term_confidence],["Current gold",money(s.price),"Latest quote · auto-refresh"],["5-day range",s.range_usd?.map(v=>money(v)).join(" – ")||"Not supplied","Observed high / low"],["Engine",s.engine||"Heuristic","Not a calibrated model"]]:[["Short-term",s.short_term_direction,s.short_term_confidence],["6–12 months",s.long_term_direction,"Long-horizon view"],["Snapshot price",s.price_range_usd?.map(v=>money(v)).join(" – ")||"Not supplied","USD range at time of research"],["Likely range",s.range_usd?.map(v=>money(v)).join(" – ")||"Not supplied","Snapshot scenario range"]];
 overviewCards.forEach(([a,b,c])=>{const card=node("article","outlook-card");card.append(node("span","outlook-label",a.toUpperCase()),node("h3",null,b||"Not stated"),node("p",null,c||""));overview.append(card)});
 const sum=node("p","outlook-snapshot-summary",s.summary||"");section.append(sum);
 if(s.market_inputs){const mi=s.market_inputs,data=node("div","outlook-snapshot-grid");section.append(node("h4",null,"Market inputs at research time"),data);const freshness=q=>{const raw=q?.as_of||q?.timestamp||null,parsed=raw?Date.parse(raw):NaN;if(!Number.isFinite(parsed))return q?.freshness==="stale"?"STALE · timestamp unavailable":"FRESHNESS UNKNOWN";const age=(Date.now()-parsed)/1000,seconds=Math.max(0,age),ageText=seconds<60?Math.round(seconds)+"s":seconds<3600?Math.floor(seconds/60)+"m":Math.floor(seconds/3600)+"h "+Math.floor(seconds%3600/60)+"m",stale=q?.freshness==="stale"||age>21600||age< -3600,state=stale?"STALE":seconds>1800?"AGING":"CURRENT";return state+" · "+(age< -3600?"future timestamp":ageText+" old")+" · "+stamp(raw)};const card=(label,value,q)=>{const c=node("article","outlook-level");c.append(node("span","level-kind",label),node("strong",null,String(value)),node("p","fine",freshness(q)));data.append(c)};card("Gold · 5-day change",mi.gold?.change_5d_pct!=null?mi.gold.change_5d_pct.toFixed(2)+"%":"Unavailable",mi.gold);card("DXY",mi.dxy?.price!=null?String(mi.dxy.price)+(mi.dxy.change_5d_pct!=null?" ("+mi.dxy.change_5d_pct.toFixed(2)+"%)":""):"Unavailable",mi.dxy);card("Silver",mi.silver?.price!=null?money(mi.silver.price)+(mi.silver.change_5d_pct!=null?" ("+mi.silver.change_5d_pct.toFixed(2)+"%)":""):"Unavailable",mi.silver);card("US 10Y nominal yield",mi.us10y?.value!=null?mi.us10y.value.toFixed(2)+"%"+(mi.us10y.change_5d_points!=null?" ("+mi.us10y.change_5d_points.toFixed(2)+" points)":""):"Unavailable",mi.us10y);card("10Y real yield · FRED",mi.real_yield_10y?.value!=null?mi.real_yield_10y.value.toFixed(2)+"%":"Not supplied",mi.real_yield_10y);card("Oil · WTI",mi.oil?.price!=null?money(mi.oil.price)+(mi.oil.change_5d_pct!=null?" ("+mi.oil.change_5d_pct.toFixed(2)+"%)":""):"Unavailable",mi.oil);}
 if(s.market_inputs?.headlines?.length){const news=node("div","outlook-sources");section.append(node("h4",null,live?"Fresh headlines (RSS)":"Headlines from research sources"),news);s.market_inputs.headlines.slice(0,8).forEach(n=>{const c=node("article","outlook-source");c.append(node("div","outlook-source-meta",n.source||"News feed"),node("h4",null,n.title));if(n.published_at)c.append(node("p",null,n.published_at));if(n.url){const a=node("a",null,"Open Google News article ↗");a.href=n.url;a.target="_blank";a.rel="noopener noreferrer";c.append(a)}if(n.publisher_home){try{const u=new URL(n.publisher_home);if(["https:","http:"].includes(u.protocol)){const a=node("a",null,"Publisher website ↗");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";c.append(a)}}catch{}}news.append(c)});if(live&&s.headline_link_note)section.append(node("p","fine",s.headline_link_note));}
 const levels=node("div","outlook-snapshot-grid");section.append(node("h4",null,live?"Range-derived levels (auto-updated)":"Snapshot levels (not refreshed)"),levels);
 [["Near resistance",s.near_resistance],["Support",s.support],["Major resistance",[s.major_resistance]],["Upside targets",s.upside_targets],["Downside targets",s.downside_targets]].forEach(([label,vals])=>{if(!Array.isArray(vals)||!vals.length)return;const card=node("article","outlook-level");card.append(node("span","level-kind",label),node("strong",null,vals.map(v=>money(v)).join(" · ")));levels.append(card)});
 const scenarios=node("div","outlook-scenarios");section.append(node("h4",null,"Conditional paths"),scenarios);
 (s.scenarios||[]).forEach(x=>{const card=node("article","outlook-scenario");card.append(node("h4",null,x.name),node("p",null,"Trigger: "+x.trigger),node("p",null,"Path: "+x.path),node("p",null,"Why: "+x.reason),node("p",null,"Invalidation: "+x.invalidation));scenarios.append(card)});
 const drivers=node("div","outlook-snapshot-grid");section.append(node("h4",null,live?"Signals used by the heuristic":"Drivers cited in the snapshot"),drivers);
 (s.drivers||[]).forEach(x=>{const card=node("article","outlook-card "+directionClass(x.bias||x.title||x.detail));card.append(node("span","outlook-label",x.bias||"MIXED"),node("h3",null,x.title),node("p",null,x.detail));drivers.append(card)});
 const consensus=node("div","outlook-snapshot-grid");section.append(node("h4",null,live?"Analyst consensus (not connected)":"Analyst views · all unverified in this snapshot"),consensus);
 const cc=s.analyst_consensus||{};const c1=node("article","outlook-card");c1.append(node("span","outlook-label","SHORT TERM"),node("p",null,cc.short_term||"No verified consensus."));consensus.append(c1);
 const c2=node("article","outlook-card");c2.append(node("span","outlook-label","LONG TERM"),node("p",null,cc.long_term||"No verified consensus."));consensus.append(c2);
 (cc.unverified_opinions||[]).forEach(x=>{const card=node("article","outlook-source");card.append(node("div","outlook-source-meta",x.status),node("h4",null,x.source),node("p",null,x.view),node("p",null,x.levels));consensus.append(card)});
 const src=node("div","outlook-sources");section.append(node("h4",null,live?"Data-source notes":"Sources attached to the imported research"),src);
 (s.sources||[]).forEach(x=>{const card=node("article","outlook-source");card.append(node("div","outlook-source-meta",x.source),node("h4",null,x.title));const a=node("a",null,"Open source ↗");a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";card.append(a);src.append(card)});
}
function renderDestination(d){
 if(!d)return;const $d=id=>document.getElementById(id);const pane=$d("pane-outlook");const fmt=n=>"$"+Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
 $d("destination-updated").textContent=d.snapshot_label+" · Ref quote "+fmt(d.price_reference.low)+"–"+fmt(d.price_reference.high);
 $d("destination-bias").textContent=d.bias;$d("destination-bias").className="destination-bias "+directionClass(d.bias);
 $d("destination-bottomline").textContent=d.bottom_line;$d("destination-bottomline").className="destination-bottomline "+directionClass(d.bias);
 const lev=$d("destination-levels");lev.textContent="";
 (d.levels||[]).forEach(l=>{const c=node("article","destination-level");c.append(node("span","level-label",l.label),node("strong",null,fmt(l.price)),node("p",null,l.note));lev.append(c)});
 const paths=$d("destination-paths");paths.textContent="";
 (d.paths||[]).forEach(p=>{const c=node("article","destination-path "+directionClass(p.name+" "+(p.bias||"")));c.append(node("h4",null,p.name),node("p",null,"Trigger: "+p.trigger),node("p",null,"Path: "+p.target),node("p",null,"Invalidation: "+p.invalidation));paths.append(c)});
 function sourceCards(id,items){const el=$d(id);el.textContent="";(items||[]).forEach(a=>{const c=node("article","destination-source "+directionClass(a.short_term_bias||a.bias||a.direction||a.view));c.append(node("div","destination-source-label",a.horizon||a.label||a.published||a.source),node("h4",null,a.source),node("p",null,a.view));const link=node("a",null,"Read source ↗");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";c.append(link);el.append(c)})}
 sourceCards("destination-pros",(d.professional_views||[]).filter(isShortHorizon));sourceCards("destination-community",d.community_views);
 function extraSection(id,title){let sec=$d(id);if(!sec){sec=node("section","outlook-section");sec.id=id;const foot=pane.querySelector(".outlook-foot");pane.insertBefore(sec,foot||null)}sec.textContent="";sec.append(node("h3",null,title));return sec}
 const horizons=Array.isArray(d.horizon_outlook)?d.horizon_outlook:[];
 if(horizons.length){const hs=extraSection("destination-horizon-section","Forecast by timeframe");const cards=node("div","outlook-snapshot-grid");hs.append(cards);horizons.forEach(h=>{const c=node("article","outlook-card "+directionClass(h.bias||h.view));c.append(node("span","outlook-label",h.horizon||"Timeframe"),node("h4",null,h.bias||"No directional view"),node("p",null,h.view||""),node("p",null,"Trigger: "+(h.trigger||"Not supplied")),node("p",null,"Target: "+(h.target||"Not supplied")),node("p",null,"Invalidation: "+(h.invalidation||"Not supplied")));cards.append(c)})}
 const pd=d.positioning_data;
 if(pd){const ps=extraSection("destination-positioning-section","Institutional positioning (weekly, delayed)");const cards=node("div","outlook-snapshot-grid");ps.append(cards);[[ "CFTC non-commercial net",pd.noncommercial_net==null?"Unavailable":Number(pd.noncommercial_net).toLocaleString()+" contracts"],["Weekly change",pd.noncommercial_change==null?"Unavailable":Number(pd.noncommercial_change).toLocaleString()+" contracts"],["Managed Money net",pd.managed_money_net==null?"Unavailable":Number(pd.managed_money_net).toLocaleString()+" contracts"],["Managed Money weekly change",pd.managed_money_change==null?"Unavailable":Number(pd.managed_money_change).toLocaleString()+" contracts"],["Open interest",pd.open_interest==null?"Unavailable":Number(pd.open_interest).toLocaleString()+" contracts"],["Data as of",pd.report_date||"Unknown"]].forEach(([k,v])=>{const c=node("article","outlook-level");c.append(node("span","level-kind",k),node("strong",null,String(v)));cards.append(c)});const note=node("p","outlook-snapshot-summary","Source: "+(pd.source||"CFTC")+" · Next release: "+(pd.next_release||"Not known")+" · "+(pd.note||"Weekly report; not live whale flow."));ps.append(note)}

 $d("destination-positioning").textContent=d.positioning;
 const src=$d("destination-sources");src.textContent="";(d.sources||[]).forEach(s=>{const a=node("a",null,s.name);a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";src.append(a)});
 $d("destination-limitations").textContent=d.limitations||"Views are source summaries, not recommendations. Quote may be delayed.";
}

let liveDeskBusy=false,liveDeskRefreshPending=false,liveIdeasLast=0;
const liveApiBase=()=>{try{let u=localStorage.getItem("why-gold-api-base")||"https://why-is-gold-movingm.appsfor319.workers.dev";while(u.endsWith("/"))u=u.slice(0,-1);return u}catch{return"https://why-is-gold-movingm.appsfor319.workers.dev"}};
const liveTime=x=>{if(!x)return"Timestamp unavailable";const d=new Date(x);return Number.isFinite(d.getTime())?d.toLocaleString("en-GB",{timeZone:"Africa/Algiers",hour12:false})+" Algeria time":"Timestamp unavailable"};
function renderLiveIdeas(data){
 const root=$("live-tradingview-ideas"),status=$("tradingview-feed-status");if(!root||!status)return;
 const ideas=Array.isArray(data?.ideas)?data.ideas:[];
 status.textContent=data?.status==="ok"?"Feed checked "+liveTime(data.updated_at):data?.status==="stale"?"Feed stale · "+liveTime(data.updated_at):"Feed unavailable";
 if(!ideas.length){root.innerHTML='<div class="empty">'+esc(data?.error||"No recent gold/XAUUSD ideas were returned by the public feed.")+'</div>';return;}
 const newest=ideas[0]?ideas[0].url+"|"+ideas[0].published_at:"";if(newest&&newest!==window.goldTradingViewIdeaKey){window.goldTradingViewIdeaKey=newest;window.goldTradingViewIdeas=ideas.slice(0,8);window.dispatchEvent(new Event("gold-tradingview-ideas-updated"));}
 root.innerHTML=ideas.slice(0,10).map(x=>'<article class="live-idea-card '+directionClass(x.bias)+'"><div class="live-idea-meta">'+esc(x.author||"TradingView author")+' · '+esc(liveTime(x.published_at))+' · '+esc(x.classification||"Community idea")+'</div><h4>'+esc(x.title)+'</h4><p>'+esc(x.description||"No preview supplied by the RSS feed.")+'</p><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open original TradingView idea ↗</a></article>').join("");
}
function renderLiveNews(data){
 const root=$("live-gold-news"),status=$("live-news-status");if(!root||!status)return;
 const rows=(data?.news||[]).filter(x=>x.published_at&&Date.now()-Date.parse(x.published_at)<48*3600000).slice(0,8);
 status.textContent=rows.length?rows.length+" recent reports · "+liveTime(data.updated_at):"No fresh reports";
 if(!rows.length){root.innerHTML='<div class="empty">No timestamped gold/macro reports in the current feed. Nothing old is substituted.</div>';return;}
 root.innerHTML=rows.map(x=>{const b=typeof goldBias==="function"?goldBias(x):String(x.gold_bias||"").toLowerCase(),dir=/bull|positive|support/.test(b)?"direction-bullish":/bear|negative|pressure/.test(b)?"direction-bearish":"direction-neutral";return'<article class="live-news-card '+dir+'"><div class="live-idea-meta">'+esc(x.source||"Publisher")+' · '+esc(liveTime(x.published_at))+'</div><h4>'+esc(x.title)+'</h4><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open report ↗</a></article>'}).join("");
}
async function refreshLiveIntelligence(force=false){
 if(liveDeskBusy)return;liveDeskBusy=true;
 const status=$("live-intelligence-status"),price=$("live-intelligence-price"),priceTime=$("live-intelligence-price-time"),change=$("live-intelligence-change"),changeTime=$("live-intelligence-change-time");
 try{
  if(force&&typeof window.refreshGoldTerminal==="function")await window.refreshGoldTerminal();
  const api=liveApiBase(),terminal=window.goldTerminalData||{};
  const quote=terminal.market?.gold||{},chart=window.goldChartSummary||null;
  const domPrice=Number(String($("chart-last-price")?.textContent||"").replace(/[^0-9.]/g,""));
  const chartPrice=Number(chart?.last?.close),tickAt=Number(window.goldLastTickAt),nowSeconds=Date.now()/1000;
  const tickAge=nowSeconds-tickAt,tickFresh=Number.isFinite(tickAt)&&tickAge>=-30&&tickAge<120;
  const candleAt=Number(chart?.last?.time),candleAge=nowSeconds-candleAt;
  const candleLimit=chart?.timeframe==="1h"?70*60:chart?.timeframe==="30min"?40*60:chart?.timeframe==="15min"?25*60:15*60;
  const chartFresh=Number.isFinite(candleAt)&&candleAge>=-120&&candleAge<candleLimit;
  const quoteAt=Date.parse(quote.timestamp||"")/1000,quoteAge=nowSeconds-quoteAt;
  const quoteFresh=Number.isFinite(quoteAt)&&quoteAge>=-30&&quoteAge<15*60&&!quote.stale&&quote.freshness!=="stale";
  const shown=tickFresh&&Number.isFinite(Number(window.goldLastTickPrice))?Number(window.goldLastTickPrice):chartFresh?(Number.isFinite(domPrice)&&domPrice>0?domPrice:chartPrice):quoteFresh?quote.value:null;
  const quoteDate=tickFresh?new Date(tickAt*1000).toISOString():chartFresh?new Date(candleAt*1000).toISOString():quoteFresh?quote.timestamp:null;
  if(price)price.textContent=shown?money(shown):"FRESH QUOTE UNAVAILABLE";
  if(priceTime)priceTime.textContent=(tickFresh?"Twelve Data live tick":chartFresh?"Latest "+(chart?.timeframe||"chart")+" candle":quoteFresh?quote.source:"No fresh quote source")+" · "+liveTime(quoteDate)+(shown==null?" · stale readings hidden":"");
  const pct=chart?.last?.change_pct;
  if(change){change.textContent=pct==null?"Waiting for 5m candle":(pct>0?"+":"")+Number(pct).toFixed(2)+"%";change.className=pct>0?"direction-bullish":pct<0?"direction-bearish":"direction-neutral"}
  if(changeTime)changeTime.textContent=chart?.timeframe?chart.timeframe+" candle · chart feed":"Latest available chart move";
  renderLiveNews(terminal);
  const [ideasResponse]=await Promise.all([fetch(api+"/api/tradingview-gold-ideas",{cache:"no-store",signal:AbortSignal.timeout(12000)})]);
  const ideas=ideasResponse.ok?await ideasResponse.json():{status:"unavailable",ideas:[],error:"TradingView feed HTTP "+ideasResponse.status};
  renderLiveIdeas(ideas);
  if(status)status.textContent="Live quote and chart context · news "+(terminal.updated_at?liveTime(terminal.updated_at):"not refreshed")+" · ideas "+(ideas.updated_at?liveTime(ideas.updated_at):"not available");
  const analysisText=$("chart-ai-context")?.innerText||"";
  if(!chart&&$("live-move-headline")&&analysisText){$("live-move-headline").textContent="Chart context";$("live-move-explainer").textContent=analysisText;$("live-move-time").textContent="Mirrored from the live chart analysis"}
 }catch(error){if(status)status.textContent="Live intelligence update failed: "+error.message}
 finally{liveDeskBusy=false;if(liveDeskRefreshPending){liveDeskRefreshPending=false;refreshLiveIntelligence(false)}}
}
function requestLiveDeskRefresh(){if(liveDeskBusy){liveDeskRefreshPending=true;return}refreshLiveIntelligence(false)}
window.addEventListener("gold-terminal-updated",requestLiveDeskRefresh);
window.addEventListener("gold-chart-analysis-updated",requestLiveDeskRefresh);
refreshLiveIntelligence(true);
setInterval(()=>refreshLiveIntelligence(false),60000);

let publishedResearch=null;

function isLongHorizon(p){return /long|medium|3.?6 months|12\+|late 2027|months/i.test(String(p.horizon||""))}
function isShortHorizon(p){return /short|intraday|swing|near.?term|1.?4 weeks/i.test(String(p.horizon||""))||!isLongHorizon(p)}
function renderLongHorizon(d){
 const root=$("horizon-long-panel");if(!root)return;root.textContent="";
 const horizons=(d.horizon_outlook||[]).filter(h=>/medium|long|weeks|months/i.test(h.horizon||""));
 const pros=(d.professional_views||[]).filter(isLongHorizon);
 const long=horizons.find(h=>/long/i.test(h.horizon||""))||horizons[horizons.length-1];
 const medium=horizons.find(h=>/medium/i.test(h.horizon||""));
 const intro=node("section","horizon-long-intro");
 intro.append(node("span","outlook-label","LONG-HORIZON SYNTHESIS"),node("h3",null,d.long_term_bias||long?.bias||"Long-term view not supplied"),node("p",null,d.long_term_summary||long?.view||"No long-term synthesis supplied."),node("p",null,"Confidence: "+(d.long_term_confidence||"Not independently calibrated")+" · Targets are sourced analyst scenarios, not guarantees."),node("p","fine","Research snapshot: "+(d.snapshot_label||stamp(d.updated_at))+" · Analyst publication dates are shown on each source."));
 root.append(intro);
 const hs=node("div","horizon-long-grid");root.append(hs);
 [medium,long].filter(Boolean).forEach(h=>{const c=node("article","horizon-long-card "+directionClass(h.bias));c.append(node("span","outlook-label",h.horizon||"Long horizon"),node("h4",null,h.bias||"Mixed"),node("p",null,h.view||""),node("p",null,"Trigger: "+(h.trigger||"Not supplied")),node("p",null,"Analyst target zone: "+(h.target||"Not supplied")),node("p",null,"Invalidation: "+(h.invalidation||"Not supplied")));hs.append(c)});
 const section=node("section","horizon-long-section");section.append(node("h3",null,"Professional forecasts supporting the long-term view"));const cards=node("div","horizon-long-sources");section.append(cards);root.append(section);
 if(pros.length){pros.forEach(p=>{const c=node("article","horizon-long-card "+directionClass(p.long_term_bias||p.bias||p.view));c.append(node("span","outlook-label",(p.horizon||"Long horizon")+" · "+(p.published||"Date not supplied")),node("h4",null,p.source||"Professional source"),node("p",null,p.view||""));if(p.url){const a=node("a",null,"Open original source ↗");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";c.append(a)}cards.append(c)})}else cards.append(node("div","empty","No professional long-term forecasts were supplied in this refresh."));
 const pd=d.positioning_data||{};const pos=node("section","horizon-long-section");pos.append(node("h3",null,"Institutional positioning — CFTC, not live whale orders"));const pg=node("div","horizon-long-grid");pos.append(pg);[
 ["Managed Money net",pd.managed_money_net],["Weekly Managed Money change",pd.managed_money_change],["Non-commercial net",pd.noncommercial_net],["Weekly non-commercial change",pd.noncommercial_change],["Open interest",pd.open_interest],["Report date",pd.report_date]
 ].forEach(([k,v])=>{const numeric=typeof v==="number"?v:null;const cls=numeric==null?"":numeric>0?"direction-bullish":numeric<0?"direction-bearish":"direction-neutral";const c=node("article","horizon-long-card "+cls);c.append(node("span","outlook-label",k),node("h4",null,v==null?"Unavailable":typeof v==="number"?v.toLocaleString("en-US"):String(v)));pg.append(c)});
 pos.append(node("p","fine",(pd.note||"Weekly positioning is delayed and cannot prove live institutional buying.")+" Source: "+(pd.source||"CFTC")+". Next report: "+(pd.next_release||"Not specified")+"."));
 const cftc=node("a",null,"Open official CFTC report ↗");cftc.href="https://www.cftc.gov/dea/futures/deacmxlf.htm";cftc.target="_blank";cftc.rel="noopener noreferrer";pos.append(cftc);root.append(pos);
 const flowSection=node("section","horizon-long-section");flowSection.append(node("h3",null,"ETF and official-sector positioning"));const flowGrid=node("div","horizon-long-grid");flowSection.append(flowGrid);
 const addFlow=(label,title,detail,url)=>{const c=node("article","horizon-long-card");c.append(node("span","outlook-label",label),node("h4",null,title),node("p",null,detail));if(url){const a=node("a",null,"Open source ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";c.append(a)}flowGrid.append(c)};
 if(pd.wgc_weekly)addFlow("Weekly · WGC","ETF flows to "+(pd.wgc_weekly.week_ending||"latest"),"Net flows: "+(pd.wgc_weekly.net_flows_usd/1e9).toFixed(2)+"bn USD; holdings "+pd.wgc_weekly.holdings_change_tonnes+"t to "+pd.wgc_weekly.holdings_tonnes+"t. "+(pd.wgc_weekly.source||""),"https://www.gold.org/download/file/21413/WMM-23-Nov-2026-AI-reckoning.pdf");
 if(pd.wgc_weekly_secondary)addFlow("Secondary cross-check","Weekly ETF figures differ slightly","Informist: "+(pd.wgc_weekly_secondary.net_flows_usd/1e9).toFixed(2)+"bn; holdings "+pd.wgc_weekly_secondary.holdings_change_tonnes+"t to "+pd.wgc_weekly_secondary.holdings_tonnes+"t. Coverage/completion may differ.","https://www.informistmedia.com/CommodityWire/65381/Global-gold-ETFs-see-net-outflows-of-2-15-billion-in-week-to-Friday-says-WGC");
 if(pd.wgc_monthly)addFlow("Monthly · October","ETF flows: "+pd.wgc_monthly.month,"Net flows: "+(pd.wgc_monthly.net_flows_usd/1e9).toFixed(2)+"bn USD; holdings +"+pd.wgc_monthly.holdings_change_tonnes+"t to "+pd.wgc_monthly.holdings_tonnes+"t.","https://www.gold.org/goldhub/research/gold-etfs-holdings-and-flows/2026/11");
 if(pd.central_bank_q3)addFlow("Q3 2026","Central-bank demand",pd.central_bank_q3.tonnes+"t bought in Q3, "+pd.central_bank_q3.year_over_year_change_pct+"% y/y; "+pd.central_bank_q3.ytd_tonnes+"t YTD.","https://www.gold.org/news-and-events/press-releases/central-bank-buying-and-etf-inflows-support-gold-demand-q3");
 if(pd.china_october)addFlow("October 2026","China official buying",pd.china_october.tonnes+"t added; "+pd.china_october.consecutive_months_of_increases+" consecutive months of increases.","https://www.gold.org/goldhub/gold-focus/2026/11/china-gold-market-update-robust-demand-october");
 root.append(flowSection);
 const social=d.x_social||{},posts=d.social_posts||[];const socialSection=node("section","horizon-long-section");socialSection.append(node("h3",null,"Authenticated X / social posts"));socialSection.append(node("p","fine",social.status||"Not checked"));if(posts.length){posts.forEach(p=>{const c=node("article","horizon-long-card");c.append(node("h4",null,p.account||"Account not verified"),node("p",null,p.claim||p.summary||""),node("p","fine",(p.timestamp||"Timestamp unavailable")+" · "+(p.identity_status||"Identity status not supplied")));if(p.url){const a=node("a",null,"Original post ↗");a.href=p.url;a.target="_blank";a.rel="noopener noreferrer";c.append(a)}socialSection.append(c)})}else socialSection.append(node("div","empty","No authenticated original accessible X posts were verified in this review. Search results are not treated as posts."));root.append(socialSection);
 const drv=(d.drivers||[]).filter(x=>/central|bank|rate|inflation|yield|dollar|dxy|demand/i.test(x.name+" "+x.detail));if(drv.length){const ds=node("section","horizon-long-section");ds.append(node("h3",null,"Macro forces that can confirm or weaken the thesis"));const grid=node("div","horizon-long-grid");ds.append(grid);drv.forEach(x=>{const c=node("article","horizon-long-card "+directionClass(x.bias));c.append(node("span","outlook-label",x.bias||"Mixed"),node("h4",null,x.name),node("p",null,x.detail));grid.append(c)});root.append(ds)}
 const src=node("section","horizon-long-section");src.append(node("h3",null,"Long-term source library"));const sg=node("div","horizon-long-sources");src.append(sg);(d.sources||[]).filter(x=>/Reuters|CFTC|LBMA|TD|forecast|survey|central/i.test(x.name+" "+x.url)).forEach(x=>{const c=node("article","horizon-long-card");c.append(node("h4",null,x.name),node("p",null,x.published||"Publication date not supplied"));const a=node("a",null,"Original source ↗");a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";c.append(a);sg.append(c)});root.append(src);
}
function setupHorizonTabs(){document.querySelectorAll(".horizon-tab").forEach(b=>{if(b.dataset.bound)return;b.dataset.bound="1";b.addEventListener("click",()=>{const long=b.dataset.horizon==="long";document.querySelectorAll(".horizon-tab").forEach(x=>{const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-selected",String(active))});$("horizon-short-panel").hidden=long;$("horizon-long-panel").hidden=!long;});});}
setupHorizonTabs();
function renderPublishedResearch(d){
 if(!d)return;publishedResearch=d;
 const $d=id=>document.getElementById(id),fmt=n=>"$"+Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
 const levels=d.levels||[],paths=d.paths||[],allPros=d.professional_views||[],pros=allPros.filter(isShortHorizon),community=d.community_views||[];
 const shortBox=$("short-term-synthesis");if(shortBox){shortBox.textContent="";const call=node("article","short-term-call "+directionClass(d.short_term_bias||d.bias));call.append(node("span","outlook-label","SHORT-TERM DESK CONCLUSION"),node("h3",null,d.short_term_bias||d.bias||"No short-term direction supplied"),node("p",null,d.short_term_summary||d.bottom_line||""),node("p","short-target","Conditional destination: "+(d.short_term_target||"No sourced target supplied")),node("small","fine","Confidence: "+(d.short_term_confidence||d.confidence||"Not stated")));shortBox.append(call);}
 const current=Number(d.price_reference?.high??d.price_reference?.low);
 const bearish=paths.find(p=>/bear/i.test(p.name)),bullish=paths.find(p=>/bull|recovery|countertrend/i.test(p.name)),base=paths.find(p=>/base|range/i.test(p.name));
 const next=(/bearish|downside/i.test(d.bias||"")?bearish:base)||bearish||bullish;
 const decision=levels.find(l=>/decision|pivot|confirmation/i.test(l.label))||levels[0];
 if($d("outlook-stuck-title"))$d("outlook-stuck-title").textContent=decision?decision.label:"Decision level";
 if($d("outlook-stuck"))$d("outlook-stuck").textContent=decision?decision.note+" Current reference: "+fmt(current)+". This is a conditional level, not a guaranteed barrier.":d.bottom_line||"No sourced obstacle.";
 if($d("outlook-next-target"))$d("outlook-next-target").textContent=next?.target||"No conditional destination supplied";
 if($d("outlook-next-reason"))$d("outlook-next-reason").textContent=next?"Scenario: "+next.name+". Trigger: "+next.trigger+" Invalidation: "+next.invalidation:"A destination is shown only if the published research supplies one.";
 if($d("outlook-levels"))$d("outlook-levels").innerHTML=levels.length?levels.map(l=>'<article class="outlook-level"><span class="level-kind">'+esc(l.label)+'</span><strong>'+esc(fmt(l.price))+'</strong><p>'+esc(l.note||"")+'</p></article>').join(""):'<div class="empty">No sourced levels in the latest published research.</div>';
 if($d("outlook-scenarios"))$d("outlook-scenarios").innerHTML=paths.length?paths.map(p=>'<article class="outlook-scenario '+directionClass(p.name+" "+(p.bias||""))+'"><h4>'+esc(p.name)+'</h4><p><b>Trigger:</b> '+esc(p.trigger)+'</p><p><b>Path / destination:</b> '+esc(p.target)+'</p><p><b>Invalidation:</b> '+esc(p.invalidation)+'</p></article>').join(""):'<div class="empty">No conditional paths in the latest published research.</div>';
 if($("outlook-consensus"))$("outlook-consensus").innerHTML='<p class="consensus-summary"><b>'+pros.length+' short-horizon professional views collected.</b> These are source summaries, not a statistical consensus or audited win-rate. Longer-horizon forecasts are separated into the Long Term tab.</p>'+pros.map(p=>'<article class="outlook-source '+directionClass(p.short_term_bias||p.bias||p.view)+'"><div class="outlook-source-meta">'+esc(p.horizon||p.published||"Horizon not specified")+'</div><h4>'+esc(p.source)+'</h4><p>'+esc(p.view)+'</p><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">Original source ↗</a></article>').join("")+(community.length?'<h4>Community ideas — not professional consensus</h4>'+community.map(p=>'<article class="outlook-source '+directionClass(p.bias||p.direction||p.view)+'"><div class="outlook-source-meta">'+esc([p.label||"Community idea",p.published||"Publication date not exposed",p.visible_engagement||""].filter(Boolean).join(" · "))+'</div><h4>'+esc(p.source)+'</h4><p>'+esc(p.view)+'</p><a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">Original idea ↗</a></article>').join(""):'');
 if($d("outlook-verified-scorecards"))$d("outlook-verified-scorecards").innerHTML='<div class="empty">Forecast scorecards are being built from dated calls and recorded outcomes. No analyst win-rates are claimed until audited.</div>';
 renderLongHorizon(d);
 const sources=d.sources||[];if($d("outlook-sources"))$d("outlook-sources").innerHTML=sources.length?sources.map(s=>'<article class="outlook-source"><h4>'+esc(s.name)+'</h4><p>'+esc(s.published||s.note||"")+'</p><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">Source ↗</a></article>').join(""):'<div class="empty">No source links supplied.</div>';
 if($d("outlook-status"))$d("outlook-status").textContent="Published research · "+stamp(d.updated_at)+" · source-checked outlook";
 if($d("outlook-direction")){$d("outlook-direction").textContent=d.bias||"UNASSESSED";$d("outlook-direction").className=directionClass(d.bias);}
 if($d("destination-bias")){$d("destination-bias").textContent=d.bias||"UNASSESSED";$d("destination-bias").className="destination-bias "+directionClass(d.bias);}
 if($d("outlook-summary"))$d("outlook-summary").textContent=d.bottom_line||"No executive outlook supplied.";
 if($d("outlook-why"))$d("outlook-why").textContent=(d.drivers||[]).map(x=>x.name+": "+x.detail).join(" ");
}
async function refreshPublishedResearch(){
 const stamp=Date.now();
 const latest=await fetch("./research/where-gold-going-latest.json?v="+stamp,{cache:"no-store"});
 if(!latest.ok)throw Error("published long-term research HTTP "+latest.status);
 const research=await latest.json();
 renderPublishedResearch(research);
}
refreshPublishedResearch().catch(e=>{const el=document.getElementById("destination-bottomline");if(el)el.textContent="Published outlook unavailable: "+e.message});
setInterval(()=>refreshPublishedResearch().catch(e=>console.warn("Published research refresh failed:",e)),5*60*1000);
function renderFallback(d){
 const ctx=marketContext(d),g=ctx.price,change=ctx.change_pct,brief=ctx.briefing||{};
 $("outlook-direction").textContent=change==null?"UNASSESSED":Number(change)>0?"GOLD UP TODAY":Number(change)<0?"GOLD DOWN TODAY":"FLAT TODAY";
 $("outlook-direction").className=change==null?"":Number(change)>0?"bull":"bear";
 $("outlook-confidence").textContent="Market snapshot only · no forecast engine connected";
 $("outlook-summary").textContent=brief.headline||brief.body||"Live market readings are available, but the forecast/research endpoint has not been connected.";
 $("outlook-why-title").textContent="Current market briefing";
 $("outlook-why").textContent=brief.body||"The existing Why Is Gold Moving? briefing is the only verified explanation currently available.";
 $("outlook-stuck-title").textContent="No verified obstacle level";
 $("outlook-stuck").textContent="This site currently has no dedicated live consensus/price-level research endpoint. We will not invent resistance, support, or targets.";
 $("outlook-next-target").textContent="Not available";
 $("outlook-next-reason").textContent="The forecast engine must return sourced levels before this can be populated.";
 $("outlook-levels").innerHTML='<div class="empty">No sourced support/resistance levels yet.</div>';
 $("outlook-scenarios").innerHTML='<div class="empty">Scenario analysis is not active until the Worker outlook endpoint is added.</div>';
 $("outlook-consensus").innerHTML='<div class="empty">Professional/social consensus collection is not connected. No counts or fake agreement displayed.</div>';
 const headlines=(ctx.news||[]).slice(0,8).map(n=>({source:n.source,title:n.title,summary:n.summary,published_at:n.published_at,url:n.url}));
 $("outlook-sources").innerHTML=headlines.length?headlines.map(sourceCard).join(""):'<div class="empty">No news sources in current data.</div>';
 if(publishedResearch)renderPublishedResearch(publishedResearch); $("outlook-status").textContent=publishedResearch?"Published source-checked research · "+stamp(publishedResearch.updated_at)+" · live AI endpoint unavailable":"Snapshot "+stamp(d?.updated_at)+" · forecast/research backend not connected";
}
async function load(force=false){
 if(busy)return;busy=true;
 $("outlook-status").textContent="Loading published research…";
 try{
  const r=await fetch("./research/where-gold-going-latest.json?refresh="+Date.now(),{cache:"no-store"});
  if(!r.ok)throw Error("Research file HTTP "+r.status);
  const d=await r.json();
  renderPublishedResearch(d);
  $("outlook-status").textContent="Published research loaded · "+stamp(d.updated_at)+" · automated review runs daily; live quotes refresh separately";
  last=Date.now();
 }catch(e){
  $("outlook-status").textContent="Research file unavailable: "+e.message;
  console.warn("Published research refresh failed",e);
 }
 busy=false;
}
window.addEventListener("gold-terminal-updated",()=>{if($("pane-outlook")?.classList.contains("active"))load(false)});
document.querySelectorAll(".tab").forEach(b=>{if(b.dataset.tab==="outlook")b.addEventListener("click",()=>load(false))});
setInterval(()=>{if($("pane-outlook")?.classList.contains("active")&&(!last||Date.now()-last>15*60*1000))load(false)},60000);
if($("pane-outlook")?.classList.contains("active"))load(false);
})();