const { chromium, devices } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const base = process.env.SITE_URL || "https://appsfor319-lang.github.io/why-is-gold-moving/";
const out = path.resolve("audit-output");
fs.mkdirSync(out, { recursive: true });

const evidence = {
  url: base,
  started_at: new Date().toISOString(),
  page_errors: [],
  console_errors: [],
  failed_requests: [],
  bad_responses: [],
  checks: [],
};

function check(name, pass, detail) {
  evidence.checks.push({ name, pass: Boolean(pass), detail: detail ?? null });
  console.log((pass ? "PASS " : "FAIL ") + name + (detail ? " — " + detail : ""));
}

(async () => {
  // The Pages deployment and this audit are triggered by the same push.
  // Wait until the public CDN is serving the exact fixed renderer before testing.
  const expectedRendererMarker = 'async function refreshLiveIntelligence(force=false)';
  let deploymentReady = false, deployedChartSource = "";
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      const asset = new URL("outlook.js?v=live15&deploy_audit=" + Date.now(), base);
      const chartAsset = new URL("chart.js?v=analysis-overlay3&deploy_audit=" + Date.now(), base);
      const [homeResponse, response, chartResponse] = await Promise.all([
        fetch(base + "?deploy_audit=" + Date.now(), { cache: "no-store" }),
        fetch(asset, { cache: "no-store" }),
        fetch(chartAsset, { cache: "no-store" })
      ]);
      const [home, source, chartSource] = await Promise.all([
        homeResponse.ok ? homeResponse.text() : Promise.resolve(""),
        response.ok ? response.text() : Promise.resolve(""),
        chartResponse.ok ? chartResponse.text() : Promise.resolve("")
      ]);
      deployedChartSource = chartSource;
      const htmlReady = home.includes("outlook.js?v=live15") && home.includes("chart.js?v=analysis-overlay3") && home.includes("app.js?v=chart6");
      if (homeResponse.ok && htmlReady && response.ok && chartResponse.ok && source.includes(expectedRendererMarker) && chartSource.includes("lastGoldShockAnalysisAt") && chartSource.includes("drawAnalysisOverlay") && chartSource.includes("CONSENSUS CHECK")) {
        deploymentReady = true;
        console.log("PASS Public Pages is serving the fixed outlook renderer");
        break;
      }
      console.log("Waiting for Pages deployment (" + attempt + "/30) · HTTP " + response.status);
    } catch (error) {
      console.log("Waiting for Pages deployment (" + attempt + "/30) · " + error.message);
    }
    await new Promise(resolve => setTimeout(resolve, 10000));
  }
  if (!deploymentReady) throw new Error("GitHub Pages did not publish the fixed outlook renderer within five minutes");

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    page.on("pageerror", e => evidence.page_errors.push(String(e.stack || e)));
    page.on("console", msg => { if (msg.type() === "error") evidence.console_errors.push(msg.text()); });
    page.on("requestfailed", req => evidence.failed_requests.push({ url: req.url(), error: req.failure()?.errorText }));
    page.on("response", res => { if (res.status() >= 400) evidence.bad_responses.push({ status: res.status(), url: res.url() }); });

    let response;
    for (let attempt = 1; attempt <= 8; attempt++) {
      try {
        response = await page.goto(base + "?audit=" + Date.now(), { waitUntil: "domcontentloaded", timeout: 45000 });
        if (response && response.ok()) break;
      } catch (e) {
        if (attempt === 8) throw e;
      }
      await page.waitForTimeout(5000);
    }
    check("Live website responds", !!response && response.ok(), response ? "HTTP " + response.status() : "No response");
    await page.waitForTimeout(12000);
    await page.waitForFunction(() => !!window.goldTerminalData?.market, null, { timeout: 30000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelectorAll("#live-gold-news .live-news-card").length > 0, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    // Activate the Outlook top-level pane before testing its nested horizon tabs.
    const outlookNav = page.locator('.research-tabs button[data-tab="outlook"]');
    if (await outlookNav.count()) await outlookNav.click();
    await page.waitForFunction(() => {
      const pane = document.getElementById("pane-outlook");
      return pane?.classList.contains("active") && getComputedStyle(pane).display !== "none";
    }, null, { timeout: 10000 });

    const snapshot = await page.evaluate(async () => {
      const ids = ["outlook-status","destination-updated","destination-bias","destination-bottomline",
        "outlook-direction","outlook-summary","outlook-stuck","outlook-next-target",
        "outlook-levels","outlook-scenarios","outlook-consensus","outlook-sources","chart-feed-status","chart-last-price","short-term-synthesis","horizon-long-panel","live-intelligence","live-intelligence-price","live-move-headline","live-tradingview-ideas","tradingview-feed-status","live-news-status"];
      const text = id => document.getElementById(id)?.innerText?.trim() || "";
      let research = null, researchStatus = null, liveResearch = null, liveResearchStatus = null, outlookCode = "";
      try {
        const r = await fetch("./research/where-gold-going-latest.json?browser_audit=" + Date.now(), { cache: "no-store" });
        researchStatus = r.status;
        if (r.ok) research = await r.json();
      } catch (e) { researchStatus = String(e); }
      try {
        const r = await fetch("./research/live-market-outlook.json?browser_audit=" + Date.now(), { cache: "no-store" });
        liveResearchStatus = r.status;
        if (r.ok) liveResearch = await r.json();
      } catch (e) { liveResearchStatus = String(e); }
      try {
        const r = await fetch("./outlook.js?browser_audit=" + Date.now(), { cache: "no-store" });
        if (r.ok) outlookCode = await r.text();
      } catch (e) { outlookCode = String(e); }
      return {
        title: document.title,
        heading: document.querySelector("h1")?.innerText || "",
        script: [...document.scripts].map(s => s.src).filter(Boolean),
        researchStatus,
        research: research ? {
          updated_at: research.updated_at,
          bias: research.bias,
          levels: research.levels?.length || 0,
          paths: research.paths?.length || 0,
          professional_views: research.professional_views?.length || 0,
          community_views: research.community_views?.length || 0,
          sources: research.sources?.length || 0,
          short_term_bias: research.short_term_bias,
          short_term_target: research.short_term_target
        } : null,
        liveResearchStatus,
        liveResearch: liveResearch ? {
          updated_at: liveResearch.updated_at,
          snapshot_type: liveResearch.snapshot_type,
          market_inputs: liveResearch.market_inputs,
          data_quality: liveResearch.data_quality,
          headline_link_note: liveResearch.headline_link_note
        } : null,
        outlookCode,
        newsSourceNote: text("news-source-note"),
        newsSourceNoteVisible: document.getElementById("news-source-note")?.hidden === false,
        newsItems: document.querySelectorAll("#news-list .story").length,
        panels: Object.fromEntries(ids.map(id => [id, text(id)])),
        chart: { status: text("chart-feed-status"), price: text("chart-last-price"), canvases: document.querySelectorAll("#xau-chart canvas").length, analysisOverlay: !!document.querySelector("#xau-chart .analysis-overlay-layer svg"), consensusOverlay: document.querySelector("#xau-chart .chart-consensus-overlay")?.innerText || "" },
        liveNewsEmptyState: text("live-gold-news"),
        liveCounts: { ideas: document.querySelectorAll("#live-tradingview-ideas .live-idea-card").length, news: document.querySelectorAll("#live-gold-news .live-news-card").length },
        tabCount: document.querySelectorAll(".horizon-tab").length,
        longHidden: document.getElementById("horizon-long-panel")?.hidden === true,
        horizonButtonMetrics: [...document.querySelectorAll(".horizon-tab")].map(b => ({ id: b.id, visible: b.offsetParent !== null, height: Math.round(b.getBoundingClientRect().height), display: getComputedStyle(b).display, visibility: getComputedStyle(b).visibility, parentClass: b.parentElement?.className, paneClass: document.getElementById("pane-outlook")?.className })),
        horizonButtonsVisible: [...document.querySelectorAll(".horizon-tab")].every(b => getComputedStyle(b).display !== "none" && b.getBoundingClientRect().height > 30),
        livePanelVisible: !!document.getElementById("live-intelligence") && getComputedStyle(document.getElementById("live-intelligence")).display !== "none",
        staticShortSnapshotHidden: getComputedStyle(document.getElementById("gold-destination")).display === "none",
        counts: {
          levels: document.querySelectorAll("#outlook-levels .outlook-level").length,
          scenarios: document.querySelectorAll("#outlook-scenarios .outlook-scenario").length,
          consensusCards: document.querySelectorAll("#outlook-consensus .outlook-source").length,
          sourceCards: document.querySelectorAll("#outlook-sources .outlook-source").length
        },
        visible: {
          outlook: !!document.querySelector("#pane-outlook") && getComputedStyle(document.querySelector("#pane-outlook")).display !== "none",
          levels: !!document.querySelector("#outlook-levels"),
          scenarios: !!document.querySelector("#outlook-scenarios")
        }
      };
    });
    evidence.snapshot = snapshot;

    check("Correct page title", /why is gold moving/i.test(snapshot.title), snapshot.title);
    check("Published research JSON loads", snapshot.researchStatus === 200, String(snapshot.researchStatus));
    check("Live heuristic snapshot JSON loads", snapshot.liveResearchStatus === 200 && snapshot.liveResearch?.snapshot_type === "live_heuristic", String(snapshot.liveResearchStatus));
    check("Snapshot market inputs carry per-source freshness", !!snapshot.liveResearch?.market_inputs?.gold?.freshness && ["dxy","silver","us10y","oil"].every(k => !snapshot.liveResearch.market_inputs[k] || (snapshot.liveResearch.market_inputs[k].freshness && (snapshot.liveResearch.market_inputs[k].as_of || Number.isFinite(snapshot.liveResearch.market_inputs[k].age_seconds)))), JSON.stringify(snapshot.liveResearch?.data_quality?.stale_inputs || []));
    check("Nominal yield is not presented as real yield", /US 10Y nominal yield/.test(snapshot.outlookCode) && snapshot.liveResearch?.market_inputs?.us10y?.source === "Yahoo Finance" && snapshot.liveResearch?.market_inputs?.real_yield_10y === null, "Yahoo ^TNX nominal yield is identified; real yield is not supplied");
    check("Google News link limitation is disclosed", !!snapshot.liveResearch?.headline_link_note && /Google News RSS/.test(snapshot.liveResearch.headline_link_note) && /original-article links/.test(snapshot.liveResearch.headline_link_note), snapshot.liveResearch?.headline_link_note || "Missing disclosure");
    check("Live news publisher concentration is disclosed", snapshot.newsItems === 0 || (snapshot.newsSourceNoteVisible && /publisher|coverage/i.test(snapshot.newsSourceNote)), snapshot.newsSourceNote || (snapshot.newsItems ? "No publisher coverage note shown" : "No headline cards loaded"));
    check("Dashboard scripts are loaded", snapshot.script.some(s => /outlook\.js\?v=live15/.test(s)) && snapshot.script.some(s => /app\.js\?v=chart6/.test(s)) && snapshot.script.some(s => /chart\.js\?v=analysis-overlay3/.test(s)), snapshot.script.join(", "));
    check("Research timestamp appears in live UI", !!snapshot.panels["outlook-status"] && /Published research/i.test(snapshot.panels["outlook-status"]), snapshot.panels["outlook-status"]);
    check("Short-term conclusion and conditional target render", !!snapshot.research?.short_term_bias && !!snapshot.research?.short_term_target && snapshot.panels["short-term-synthesis"].includes(snapshot.research.short_term_bias) && snapshot.panels["short-term-synthesis"].includes(snapshot.research.short_term_target), snapshot.panels["short-term-synthesis"]);
    check("Long-term analyst forecasts and COT positioning render", /Professional forecasts supporting the long-term view/.test(snapshot.panels["horizon-long-panel"]) && /Managed Money net/.test(snapshot.panels["horizon-long-panel"]), snapshot.panels["horizon-long-panel"].slice(0, 500));
    check("Both horizon tabs are present", snapshot.tabCount === 2 && snapshot.longHidden === true, "Short and long term tabs");
    check("Outlook pane is active and visible", snapshot.visible.outlook, snapshot.visible.outlook ? "Active top-level research pane" : "Pane is not visible");
    check("Both horizon controls are visibly rendered", snapshot.horizonButtonsVisible, JSON.stringify(snapshot.horizonButtonMetrics));
    check("TradingView gold idea cards render", snapshot.liveCounts.ideas > 0, snapshot.liveCounts.ideas + " current community ideas");
    const newsEmptyStateDisclosed = snapshot.panels["live-news-status"].includes("No fresh reports") && /No timestamped gold\/macro reports/.test(snapshot.liveNewsEmptyState);
    check("Fresh gold/news cards or explicit empty-feed state render", snapshot.liveCounts.news > 0 || newsEmptyStateDisclosed, snapshot.liveCounts.news + " timestamped reports; empty state " + (newsEmptyStateDisclosed ? "disclosed" : "not disclosed"));

    check("Live intelligence panel is visible", snapshot.livePanelVisible, snapshot.panels["live-intelligence"].slice(0, 180));
    check("Dated short-term snapshot is hidden from live view", snapshot.staticShortSnapshotHidden, "Old snapshot price map is not presented as current");
    await page.locator("#tab-long-term").scrollIntoViewIfNeeded();
    await page.locator("#tab-long-term").click({ timeout: 10000 });
    const longTabWorks = await page.locator("#horizon-long-panel").evaluate(el => !el.hidden && getComputedStyle(el).display !== "none");
    await page.screenshot({ path: path.join(out, "long-term-tab.png"), fullPage: true });
    await page.locator("#tab-short-term").click();
    const shortTabWorks = await page.locator("#horizon-short-panel").evaluate(el => !el.hidden && getComputedStyle(el).display !== "none");
    check("Horizon tabs switch panels in both directions", longTabWorks && shortTabWorks, "Long panel opens and short panel returns");


    check("Price levels render", snapshot.counts.levels >= 1 && snapshot.counts.levels === snapshot.research?.levels, snapshot.counts.levels + " rendered / " + snapshot.research?.levels + " in JSON");
    check("Scenarios render", snapshot.counts.scenarios >= 1 && snapshot.counts.scenarios === snapshot.research?.paths, snapshot.counts.scenarios + " rendered / " + snapshot.research?.paths + " in JSON");
    check("Professional/community views render", snapshot.counts.consensusCards >= (snapshot.research?.professional_views || 0), snapshot.counts.consensusCards + " cards");
    check("Source links render", snapshot.counts.sourceCards >= 1 && snapshot.counts.sourceCards === snapshot.research?.sources, snapshot.counts.sourceCards + " rendered / " + snapshot.research?.sources + " in JSON");
    check("No old empty-state placeholders remain", !/No sourced levels yet|No scenarios loaded|No source list yet|Scenario analysis is not active|Professional\/social consensus collection is not connected/i.test(
      [snapshot.panels["outlook-levels"], snapshot.panels["outlook-scenarios"], snapshot.panels["outlook-consensus"], snapshot.panels["outlook-sources"]].join("\n")
    ), "Checks the four research panels");
    check("Chart canvas renders", snapshot.chart.canvases >= 1, snapshot.chart.canvases + " canvas elements");
    check("Chart receives candle data", snapshot.chart.price !== "—" && !/FEED ERROR|Connecting/i.test(snapshot.chart.status), snapshot.chart.status + " · " + snapshot.chart.price);
    check("Chart draws the new live analysis overlay", snapshot.chart.analysisOverlay, snapshot.chart.consensusOverlay);
    check("Old session timeline lines are removed", !/source\.setData\(\[\{time:r\.start,value:r\.high\}/.test(deployedChartSource) && !/result\.ranges\.forEach\(r=>\{const mid=/.test(deployedChartSource), "Session timeline drawings removed; session sweeps remain");
    check("No uncaught browser JavaScript errors", evidence.page_errors.length === 0, evidence.page_errors.slice(0, 3).join(" | ") || "None");

    await page.screenshot({ path: path.join(out, "desktop-full.png"), fullPage: true });
    await page.screenshot({ path: path.join(out, "desktop-top.png"), fullPage: false });

    const mobile = await browser.newPage({ ...devices["iPhone 13"] });
    mobile.on("pageerror", e => evidence.page_errors.push("MOBILE: " + String(e.stack || e)));
    await mobile.goto(base + "?audit_mobile=" + Date.now(), { waitUntil: "domcontentloaded", timeout: 45000 });
    await mobile.waitForTimeout(10000);
    await mobile.screenshot({ path: path.join(out, "mobile-full.png"), fullPage: true });
    evidence.mobile = await mobile.evaluate(() => ({
      width: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 2,
      title: document.title
    }));
    check("Mobile layout has no horizontal overflow", !evidence.mobile.horizontalOverflow,
      evidence.mobile.width + "px viewport / " + evidence.mobile.documentWidth + "px document");

    evidence.finished_at = new Date().toISOString();
    evidence.result = evidence.checks.every(c => c.pass) ? "PASS" : "FAIL";
    fs.writeFileSync(path.join(out, "audit-report.json"), JSON.stringify(evidence, null, 2));
    fs.writeFileSync(path.join(out, "audit-report.txt"),
      "LIVE WEBSITE AUDIT: " + evidence.result + "\n" +
      evidence.checks.map(c => (c.pass ? "PASS " : "FAIL ") + c.name + (c.detail ? " — " + c.detail : "")).join("\n") +
      "\n\nPAGE ERRORS\n" + (evidence.page_errors.join("\n") || "None") +
      "\n\nCONSOLE ERRORS\n" + (evidence.console_errors.join("\n") || "None") +
      "\n\nFAILED REQUESTS\n" + (JSON.stringify(evidence.failed_requests, null, 2)) +
      "\n\nBAD HTTP RESPONSES\n" + (JSON.stringify(evidence.bad_responses, null, 2)) +
      "\n\nMOBILE\n" + JSON.stringify(evidence.mobile, null, 2) + "\n");
    if (evidence.result !== "PASS") process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch(error => {
  evidence.fatal_error = String(error.stack || error);
  evidence.result = "ERROR";
  evidence.finished_at = new Date().toISOString();
  fs.writeFileSync(path.join(out, "audit-report.json"), JSON.stringify(evidence, null, 2));
  console.error(error);
  process.exitCode = 1;
});
