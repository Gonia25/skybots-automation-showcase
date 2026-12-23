window.X = window.X || {};
/* Enhancement layer: circuits 1–10 */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  function section(id){ return document.getElementById(id); }
  function appendTo(id, html){ const s = section(id); if(!s) return null; const w = $(".wrap", s) || s; w.insertAdjacentHTML("beforeend", html); return w.lastElementChild; }
  function prependTo(id, html){ const s = section(id); if(!s) return null; const w = $(".wrap", s) || s; w.insertAdjacentHTML("afterbegin", html); return w.firstElementChild; }
  function afterHero(html){ const h = $(".page-hero .wrap") || $(".hero .wrap"); if(h) h.insertAdjacentHTML("beforeend", html); }
  X.page = page; X.$=$; X.$$=$$; X.appendTo=appendTo; X.prependTo=prependTo; X.afterHero=afterHero;
  const dl = (name, text, type="text/csv") => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); };
  X.dl = dl;

  /* ===================== CIRCUIT 1 ===================== */
  const STRIP = {
    "voice-receptionist.html": [["Context","Real build pattern: Car Dealership AI Voice Assistant"],["Stack","Bland.ai · Make.com · ChatGPT/LLMs · REST APIs · Google Sheets"],["Output","Logged transcript, classified outcome, follow-up record"],["Try","Play 4 call scenarios"]],
    "intake-scheduling.html": [["Context","Clinic and SMB intake & scheduling"],["Stack","Forms · calendar logic · reminders · CRM records"],["Output","Validated booking, reminder sequence, CRM row"],["Try","Book a free slot"]],
    "ops-dashboard.html": [["Context","Daily clinic operations tracking"],["Stack","Spreadsheets · pivot tables · XLOOKUP · QA checks"],["Output","Filtered KPIs, charts, pivot, exception list"],["Try","Filter by week, channel, service"]],
    "billing-tracker.html": [["Context","Billing follow-up in clinic operations"],["Stack","Invoice log · status rules · reminder schedule"],["Output","Overdue flags, reminder run, days-to-paid"],["Try","Change the as-of date"]],
    "data-cleanup.html": [["Context","Client records and master data"],["Stack","Cleaning rules · deduplication · data dictionary"],["Output","Standardised master list, accuracy check"],["Try","Drag the before/after slider"]],
    "sop-library.html": [["Context","Running operations and automations for others"],["Stack","Process maps · SOPs · checklists · version log"],["Output","Documented, repeatable procedures"],["Try","Open the three SOPs"]],
  };
  if (STRIP[page]) afterHero('<dl class="case-strip">'+STRIP[page].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join("")+'</dl>');

  if (page === "index.html") {
    // 12×6 role-to-project matrix
    const roles = ["AI Automation / AI Workflow Specialist","Operations Specialist","Data Entry / Master Data Specialist","Scheduling & Intake Administrator","Billing & Invoice Administrator","CRM & Database Administrator","Data QA & Reporting Analyst","Excel / Google Sheets Reporting Analyst","SOP / Process Documentation Specialist","Prompt Engineer / LLM Workflow Specialist","Integration / API & Webhook Specialist","Client Onboarding / Account Coordinator"];
    const cols = [["voice-receptionist.html","Voice"],["intake-scheduling.html","Intake"],["ops-dashboard.html","Dashboard"],["billing-tracker.html","Billing"],["data-cleanup.html","Cleanup"],["sop-library.html","SOPs"]];
    // 2 = primary, 1 = supporting
    const M = [
      [2,0,0,0,0,0],[0,2,2,1,1,1],[0,0,1,0,2,0],[0,2,0,0,0,1],[0,0,0,2,0,0],[0,2,0,0,2,0],
      [1,0,2,1,2,0],[0,0,2,1,1,0],[0,0,0,0,0,2],[2,0,0,0,0,0],[2,0,0,0,0,0],[0,0,0,0,0,2]];
    const rows = roles.map((r,i)=>'<tr><th scope="row" style="text-transform:none;letter-spacing:0;font-size:.88rem;color:var(--ink);background:transparent">'+r+'</th>'+M[i].map(v=>'<td class="c">'+(v===2?'<span class="yes" title="Primary"></span>':v===1?'<span class="part" title="Supporting"></span>':'')+'</td>').join("")+'</tr>').join("");
    const anchor = section("roles");
    anchor.insertAdjacentHTML("afterend", '<section class="block" id="matrix"><div class="wrap"><span class="eyebrow">Coverage matrix</span><h2>Which project demonstrates which title</h2><p class="lead">A single view of the mapping, so the evidence for any of the twelve titles can be found without searching.</p><div class="panel table-scroll"><table class="matrix"><thead><tr><th>Role title</th>'+cols.map(([h,t])=>'<th class="c"><a href="'+h+'">'+t+'</a></th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="legend"><span><i class="yes"></i> Primary demonstration</span><span><i class="part"></i> Supporting demonstration</span></div></div></section>');
  }

  if (page === "voice-receptionist.html") {
    // pipeline event log
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Pipeline event log <span class="demo-tag spacer">Simulated</span></div><div class="panel-body"><div class="evt" id="evt-log" aria-live="polite"><div class="t">Events appear as a call is processed.</div></div></div></div>');
    const log = $("#evt-log"); let t0 = 0;
    const add = (src, msg) => { if(!t0){ t0 = Date.now(); log.innerHTML=""; } const t = ((Date.now()-t0)/1000).toFixed(1); log.insertAdjacentHTML("beforeend", '<div><span class="t">+'+t+'s</span> ['+src+'] '+esc(msg)+'</div>'); log.scrollTop = log.scrollHeight; };
    const status = $("#status"); let last = status.textContent;
    new MutationObserver(()=>{ const s = status.textContent; if (s===last) return; last = s;
      if (s==="Call in progress") add("Bland.ai","call started, streaming transcript");
      else if (s.startsWith("Call ended")) { add("Bland.ai","call ended, transcript posted to webhook"); add("Make.com","webhook received, scenario run started"); add("LLM","classifying outcome with guardrailed prompt"); }
      else if (s.startsWith("Logged as")) { add("Sheets","row appended to call log"); add("Make.com","follow-up record synced"); }
      else if (s==="Idle") { t0 = 0; log.innerHTML = '<div class="t">Events appear as a call is processed.</div>'; }
    }).observe(status,{childList:true,characterData:true,subtree:true});
    // outcome definitions
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Outcome taxonomy — standardised classification values</div><div class="table-scroll"><table><thead><tr><th>Outcome</th><th>Meaning</th><th>Next action</th><th>Routed to</th></tr></thead><tbody><tr><td><span class="badge ok">Booked</span></td><td>Appointment or test drive confirmed in the call</td><td>Send confirmation</td><td>Sales / service desk</td></tr><tr><td><span class="badge info">Callback requested</span></td><td>Caller wants a person, a quote or more detail</td><td>Call back within one business day</td><td>Sales</td></tr><tr><td><span class="badge warn">Needs review</span></td><td>Intent unclear, call dropped or off-topic</td><td>Manual transcript review</td><td>QA</td></tr></tbody></table></div></div>');
  }

  if (page === "intake-scheduling.html") {
    // slot duration / service length note + booking rules
    appendTo("proof", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Booking rules applied by the form</h3><ul class="muted"><li>Only free slots can be selected; taken slots are disabled.</li><li>A valid email address is required for confirmations.</li><li>Reminder consent must be recorded before booking.</li><li>Each booking receives a sequential record ID.</li></ul></div><div class="card"><h3>Status values in the CRM view</h3><div class="states"><span class="st">New</span><span class="ar">→</span><span class="st on">Confirmed</span><span class="ar">→</span><span class="st">Reminder sent</span><span class="ar">→</span><span class="st">Completed</span></div><p class="muted" style="margin-top:.8rem">A cancelled booking would release its slot; the demo keeps completed records for review.</p></div></div>');
  }

  if (page === "ops-dashboard.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>KPI definitions</h3><table><thead><tr><th>KPI</th><th>Definition</th><th>Why it matters</th></tr></thead><tbody><tr><td>Appointments</td><td>Count of records in the current selection</td><td>Volume and capacity</td></tr><tr><td>Completed</td><td>Completed ÷ appointments</td><td>Delivered service</td></tr><tr><td>No-show rate</td><td>No-shows ÷ appointments</td><td>Reminder effectiveness</td></tr><tr><td>Cancellation rate</td><td>Cancellations ÷ appointments</td><td>Scheduling friction</td></tr></tbody></table></div>');
  }

  if (page === "billing-tracker.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Status rules</h3><table><thead><tr><th>Status</th><th>Rule (relative to the as-of date)</th></tr></thead><tbody><tr><td><span class="badge">Open</span></td><td>Unpaid, more than 3 days before due date</td></tr><tr><td><span class="badge warn">Due soon</span></td><td>Unpaid, due within 3 days</td></tr><tr><td><span class="badge bad">Overdue Nd</span></td><td>Unpaid, N days past due date</td></tr><tr><td><span class="badge ok">Paid</span></td><td>Paid on or before due date</td></tr><tr><td><span class="badge info">Paid late</span></td><td>Paid after due date</td></tr></tbody></table></div>');
  }

  if (page === "data-cleanup.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Exception handling</h3><p class="muted" style="margin:0">Records that cannot be standardised automatically — an unreadable date, a missing contact method, or two duplicates with conflicting details — are not guessed. They go to an exception list with the reason, and are resolved by checking the source before the master list is handed over.</p></div>');
  }

  if (page === "sop-library.html") {
    appendTo("handoff", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>SOP template</h3><dl class="kv"><dt>ID &amp; title</dt><dd>SOP-NN · short name</dd><dt>Purpose</dt><dd>One sentence</dd><dt>Scope</dt><dd>Who follows it, when</dd><dt>Steps</dt><dd>Grouped by stage, numbered</dd><dt>Checks</dt><dd>What “done correctly” looks like</dd><dt>Version</dt><dd>Number and change note</dd></dl></div><div class="card"><h3>Writing rules</h3><ul class="muted"><li>One action per step, starting with a verb.</li><li>Name the system and field where relevant.</li><li>State the exception path, not just the happy path.</li><li>Keep screenshots and examples free of real client data.</li></ul></div></div>');
  }

  if (page === "about.html") {
    const secs = $$("main section.block");
    // principles: add operating standards
  }

  /* ---- circuit 1 continued ---- */
  if (page === "index.html") {
    const cards = $("#project-cards");
    const TRY = {"voice-receptionist.html":"Play a call scenario and watch the log row appear","intake-scheduling.html":"Book a free slot and follow the reminder sequence","ops-dashboard.html":"Filter by week and read the pivot","billing-tracker.html":"Move the as-of date and run reminders","data-cleanup.html":"Drag the slider from raw to cleaned","sop-library.html":"Switch between the three SOPs"};
    const decorate = () => $$("article", cards).forEach(a=>{ if ($(".try", a)) return; const h=$("h3 a",a).getAttribute("href"); const p=document.createElement("p"); p.className="try small-note"; p.style.margin=".7rem 0 0"; p.innerHTML="<b>Try:</b> "+TRY[h]; a.insertBefore(p, a.lastElementChild); });
    decorate(); new MutationObserver(decorate).observe(cards,{childList:true});
    $("#matrix").insertAdjacentHTML("afterend", '<section class="block" id="scope"><div class="wrap"><span class="eyebrow">Scope of work</span><h2>One operation, handled end to end</h2><div class="grid g4"><div class="card"><h3>Capture</h3><p class="muted">AI voice and chat assistants, intake forms and scheduling take in every enquiry.</p></div><div class="card"><h3>Structure</h3><p class="muted">Schemas, CRM records and master data keep each record consistent.</p></div><div class="card"><h3>Verify</h3><p class="muted">Output audits, QA checks and reporting confirm the data is right.</p></div><div class="card"><h3>Document</h3><p class="muted">SOPs, onboarding checklists and version logs make the work repeatable.</p></div></div></div></section>');
    const chips = $("#role-chips"); chips.insertAdjacentHTML("afterend", '<p class="small-note" id="role-status" aria-live="polite" style="margin:.7rem 0 0"></p>');
    const upd = () => { const on = $(".chip[aria-pressed=true]", chips); const n = $$("article", cards).filter(a=>!(a.getAttribute("style")||"").includes(".35")).length; $("#role-status").textContent = (!on || on.dataset.r==="all") ? "Showing all 6 projects." : on.textContent+": "+n+" project"+(n===1?"":"s")+" highlighted."; };
    chips.addEventListener("click", ()=>setTimeout(upd, 30)); upd();
  }
  if (page === "voice-receptionist.html") {
    const tb = $("#log tbody");
    const sum = () => { const rows = $$("tr", tb).map(r=>r.children[2].textContent.trim()); const c = o=>rows.filter(x=>x===o).length;
      let el = $("#log-summary"); if(!el){ tb.closest(".panel").insertAdjacentHTML("beforeend", '<div class="panel-body small-note" id="log-summary"></div>'); el = $("#log-summary"); }
      el.innerHTML = "<b>"+rows.length+"</b> calls logged · Booked "+c("Booked")+" · Callback requested "+c("Callback requested")+" · Needs review "+c("Needs review"); };
    sum(); new MutationObserver(sum).observe(tb,{childList:true});
    prependTo("problem", '');
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="card" style="margin-top:1.2rem"><h3>What “good” looks like</h3><div class="grid g3"><div><b>Answered</b><p class="muted small-note">Every call is picked up, including outside hours.</p></div><div><b>Structured</b><p class="muted small-note">Each call ends as a row with outcome, intent, priority and follow-up.</p></div><div><b>Actionable</b><p class="muted small-note">Sales sees who to call back and why, without re-listening.</p></div></div></div>');
  }
  if (page === "intake-scheduling.html") {
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Before</h3><ul class="muted"><li>Requests arrive by phone, DM and paper</li><li>Availability checked by hand</li><li>Reminders sent when remembered</li><li>Records re-typed into the CRM</li></ul></div><div class="card"><h3>After</h3><ul class="muted"><li>One intake form captures every field</li><li>Only free slots are offered</li><li>Confirmation and reminders follow a fixed sequence</li><li>The CRM record is written automatically</li></ul></div></div>');
    $("#crm").closest(".panel").insertAdjacentHTML("beforeend", '<div class="panel-body small-note" id="crm-sum"></div>');
    const cs = () => { const rows = $$("#crm tbody tr"); const by = {}; rows.forEach(r=>{const c=r.children[4].textContent; by[c]=(by[c]||0)+1;}); $("#crm-sum").textContent = rows.length+" records · "+Object.entries(by).map(([k,v])=>k+" "+v).join(" · "); };
    cs(); new MutationObserver(cs).observe($("#crm tbody"),{childList:true});
  }
  if (page === "ops-dashboard.html") {
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="card" style="margin-top:1.2rem"><h3>Questions the dashboard answers</h3><ul class="muted" style="margin:0"><li>How many appointments were completed, missed or cancelled this week?</li><li>Which booking channel brings the most appointments?</li><li>Which services have the highest no-show rate?</li><li>Are there data issues that would change these numbers?</li></ul></div>');
  }
  if (page === "billing-tracker.html") {
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="card" style="margin-top:1.2rem"><h3>What the tracker standardises</h3><div class="grid g3"><div><b>One log</b><p class="small-note muted">Every invoice with issue date, due date, amount and payment date.</p></div><div><b>One rule set</b><p class="small-note muted">Status and reminder step are calculated, not judged.</p></div><div><b>One month-end routine</b><p class="small-note muted">A checklist closes the month the same way every time.</p></div></div></div>');
  }
  if (page === "data-cleanup.html") {
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="panel table-scroll" style="margin-top:1.2rem"><div class="panel-head">Issue types present in the raw sample</div><table><thead><tr><th>Issue</th><th>Example (raw)</th><th>Standard</th></tr></thead><tbody><tr><td>Spacing and case</td><td><code>&nbsp;&nbsp;record a one</code></td><td>Record a One, split into first / last</td></tr><tr><td>Email case and spaces</td><td><code>record.a.one@Example.com&nbsp;</code></td><td>Lower-case, trimmed</td></tr><tr><td>Phone formats</td><td><code>500-000-003</code></td><td>+48 500 000 003</td></tr><tr><td>Date formats</td><td><code>14/01/2026</code>, <code>Jan 16, 2026</code></td><td>2026-01-14</td></tr><tr><td>Free-text lists</td><td><code>insta</code>, <code>fb</code>, <code>web</code></td><td>Controlled channel list</td></tr><tr><td>Duplicates</td><td>Same email twice</td><td>One master record</td></tr></tbody></table></div>');
  }
  if (page === "sop-library.html") {
    $("#problem .wrap").insertAdjacentHTML("beforeend", '<div class="card" style="margin-top:1.2rem"><h3>What documentation changes</h3><div class="grid g3"><div><b>Same result every time</b><p class="small-note muted">Steps and checks are written, so outcomes don\'t depend on who is on shift.</p></div><div><b>Faster onboarding</b><p class="small-note muted">New staff and clients follow a checklist from kickoff to handover.</p></div><div><b>Traceable changes</b><p class="small-note muted">The version log shows which procedure is current and why it changed.</p></div></div></div>');
  }
  if (page === "about.html") {
    const blocks = $$("main section.block");
    blocks[1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><div class="panel table-scroll"><div class="panel-head">Operating standards</div><table><thead><tr><th>Standard</th><th>In practice</th></tr></thead><tbody><tr><td>Single source of truth</td><td>One log or record per process; no parallel copies</td></tr><tr><td>Defined values</td><td>Statuses, channels and outcomes come from controlled lists</td></tr><tr><td>Exceptions are visible</td><td>Unclear cases are flagged for review, never guessed</td></tr><tr><td>Changes are logged</td><td>Prompt, schema and SOP changes go into a version log</td></tr><tr><td>Sample data only</td><td>Demonstrations and documentation never expose real client data</td></tr></tbody></table></div></div>');
    blocks[blocks.length-1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><div class="split"><div class="card"><h3>Inputs at kickoff</h3><ul class="muted"><li>Goals, channels and opening hours</li><li>Services, FAQs and escalation contacts</li><li>Existing records and their current format</li><li>Reporting needs</li></ul></div><div class="card"><h3>Outputs at handover</h3><ul class="muted"><li>Working automation with agreed schema</li><li>QA results from test calls and edge cases</li><li>SOP pack and onboarding checklist</li><li>Reporting routine and version log</li></ul></div></div></div>');
  }

  /* ---- circuit 1 site-wide ---- */
  const main = $("main");
  const bc = $(".page-hero .eyebrow");
  if (bc && page !== "index.html") { const a = document.createElement("a"); a.href = "index.html#roles"; a.textContent = "Showcase"; a.style.cssText = "color:inherit;text-decoration:none"; bc.prepend(a, document.createTextNode(" / ")); }
  const prog = document.createElement("div"); prog.setAttribute("aria-hidden","true"); prog.style.cssText = "position:fixed;top:0;left:0;height:3px;background:var(--accent);width:0;z-index:60"; document.body.appendChild(prog);
  const top = document.createElement("button"); top.className = "btn small no-print"; top.textContent = "↑ Top"; top.setAttribute("aria-label","Back to top"); top.style.cssText = "position:fixed;right:1rem;bottom:1rem;z-index:40;display:none;box-shadow:var(--shadow)"; top.onclick = ()=>scrollTo({top:0,behavior:G.reduced()?"auto":"smooth"}); document.body.appendChild(top);
  const onScroll = () => { const h = document.documentElement; const m = h.scrollHeight - innerHeight; prog.style.width = (m>0 ? h.scrollTop/m*100 : 0)+"%"; top.style.display = h.scrollTop > 700 ? "inline-flex" : "none"; };
  addEventListener("scroll", onScroll, {passive:true}); onScroll();
  const links = $$(".secnav a");
  if (links.length && "IntersectionObserver" in window) { const io = new IntersectionObserver(es=>{ es.forEach(e=>{ if(e.isIntersecting){ links.forEach(l=>l.setAttribute("aria-current", l.getAttribute("href")==="#"+e.target.id ? "location" : "false")); links.forEach(l=>{ l.style.background = l.getAttribute("aria-current")==="location" ? "var(--brand)" : ""; l.style.color = l.getAttribute("aria-current")==="location" ? "#fff" : ""; }); } }); }, {rootMargin:"-30% 0px -60% 0px"}); ["problem","demo","proof","handoff"].forEach(id=>{ const s = document.getElementById(id); if(s) io.observe(s); }); }

  /* ===================== CIRCUIT 2 ===================== */
  if (page === "index.html") {
    // role search
    const chips = $("#role-chips");
    chips.insertAdjacentHTML("beforebegin", '<div class="btn-row" style="margin-bottom:.8rem"><label for="role-search" style="margin:0">Find a title</label><input id="role-search" type="search" placeholder="e.g. billing, prompt, CRM" style="max-width:320px"></div>');
    $("#role-search").addEventListener("input", e => { const q = e.target.value.trim().toLowerCase(); $$(".chip", chips).forEach(c => { c.hidden = q && c.dataset.r !== "all" && !c.textContent.toLowerCase().includes(q); }); });
    // matrix rows filter the role map
    $$("#matrix tbody tr").forEach((tr, i) => { tr.style.cursor = "pointer"; tr.title = "Show projects for this title"; tr.addEventListener("click", () => { const c = $('#role-chips [data-r="'+i+'"]'); if (c.getAttribute("aria-pressed") !== "true") c.click(); $("#roles").scrollIntoView({behavior: G.reduced()?"auto":"smooth"}); }); });
    $("#matrix .legend").insertAdjacentHTML("beforeend", "<span>Select a row to filter the role map above.</span>");
    // viewing paths
    $("#scope").insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.6rem"><h3>Suggested viewing paths</h3><div class="grid g3"><div class="card"><b>AI automation roles</b><p class="small-note muted">Voice receptionist → SOP library (AI call QA) → Approach</p><a class="btn small" href="voice-receptionist.html">Start with the voice demo</a></div><div class="card"><b>Operations &amp; administration roles</b><p class="small-note muted">Intake &amp; scheduling → Billing tracker → SOP library</p><a class="btn small" href="intake-scheduling.html">Start with intake</a></div><div class="card"><b>Data &amp; reporting roles</b><p class="small-note muted">Data cleanup → Ops dashboard → Voice receptionist (classification schema)</p><a class="btn small" href="data-cleanup.html">Start with data cleanup</a></div></div></div>');
  }

  if (page === "voice-receptionist.html") {
    // speed + step controls
    const playBtn = $("#play");
    playBtn.insertAdjacentHTML("afterend", '<span class="seg" role="group" aria-label="Playback speed"><button type="button" data-sp="1" aria-pressed="true">1×</button><button type="button" data-sp="2" aria-pressed="false">2×</button><button type="button" data-sp="4" aria-pressed="false">Instant</button></span><button class="btn" type="button" id="step-btn">Step ▸</button>');
    $$("[data-sp]").forEach(b => b.addEventListener("click", () => { $$("[data-sp]").forEach(x => x.setAttribute("aria-pressed", x === b)); }));
    const origSleep = G.sleep.bind(G);
    let stepping = false, release = null;
    G.sleep = ms => { const sp = +($("[data-sp][aria-pressed=true]")?.dataset.sp || 1); const d = sp === 4 ? 20 : ms / sp; if (stepping && release !== null) return new Promise(r => { release = r; }); return origSleep(d); };
    $("#step-btn").addEventListener("click", () => { if (!stepping) { stepping = true; $("#step-btn").textContent = "Next line ▸"; playBtn.click(); } else if (release) { const r = release; release = null; r(); } });
    playBtn.addEventListener("click", () => { release = "pending"; });
    $("#reset").addEventListener("click", () => { stepping = false; release = null; $("#step-btn").textContent = "Step ▸"; });
    new MutationObserver(() => { if ($("#status").textContent.startsWith("Logged")) { stepping = false; release = null; $("#step-btn").textContent = "Step ▸"; } }).observe($("#status"), {childList:true, subtree:true, characterData:true});
    // export call log
    $("#log").closest(".panel").querySelector(".panel-head").insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="log-csv">Export CSV</button>');
    $("#log-csv").addEventListener("click", () => { const rows = $$("#log tr").map(tr => $$("th,td", tr).map(c => '"'+c.textContent.replace(/"/g,'""')+'"').join(",")); X.dl("call-log-sample.csv", rows.join("\n")); });
    // scenario comparison
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Scenario coverage — how each call type is classified and routed <span class="demo-tag spacer">Sample scenarios</span></div><div class="table-scroll"><table><thead><tr><th>Scenario</th><th>Caller signal</th><th>Outcome</th><th>Guardrail involved</th><th>Follow-up</th></tr></thead><tbody><tr><td>Test-drive request</td><td>Clear intent, accepts a slot</td><td><span class="badge ok">Booked</span></td><td>Only offer listed slots</td><td>Sales confirms</td></tr><tr><td>Service booking</td><td>Clear intent, accepts a slot</td><td><span class="badge ok">Booked</span></td><td>Capture contact details</td><td>Service desk reminder</td></tr><tr><td>Price question, wants a person</td><td>Asks for price or a human</td><td><span class="badge info">Callback requested</span></td><td>Never quote prices; arrange callback</td><td>Sales callback</td></tr><tr><td>Off-topic / unclear</td><td>Intent unclear, call ends</td><td><span class="badge warn">Needs review</span></td><td>Mark unclear calls for review</td><td>Manual QA</td></tr></tbody></table></div></div>');
  }

  if (page === "intake-scheduling.html") {
    // cancel bookings
    const crm = $("#crm");
    crm.querySelector("thead tr").insertAdjacentHTML("beforeend", "<th></th>");
    const addCancel = () => { $$("tbody tr", crm).forEach(tr => { if (tr.children.length > 6) return; const id = tr.children[0].textContent; const mine = id >= "R-204"; tr.insertAdjacentHTML("beforeend", '<td>'+(mine?'<button class="btn small" type="button" data-cancel="'+id+'">Cancel</button>':'<span class="small-note">sample</span>')+'</td>'); }); };
    addCancel(); new MutationObserver(addCancel).observe(crm.querySelector("tbody"), {childList:true});
    crm.addEventListener("click", e => { const b = e.target.closest("[data-cancel]"); if (!b) return; const list = G.store.get("showcase_bookings", []) || []; G.store.set("showcase_bookings", list.filter(r => r.id !== b.dataset.cancel)); location.reload(); });
    // channel filter
    crm.closest(".panel").querySelector(".panel-head").insertAdjacentHTML("beforeend", '<select id="crm-filter" aria-label="Filter CRM by channel" style="width:auto"><option value="">All channels</option></select>');
    const fillF = () => { const sel = $("#crm-filter"), cur = sel.value; const ch = [...new Set($$("#crm tbody tr").map(r => r.children[4].textContent))]; sel.innerHTML = '<option value="">All channels</option>' + ch.map(c => '<option'+(c===cur?' selected':'')+'>'+c+'</option>').join(""); applyF(); };
    const applyF = () => { const v = $("#crm-filter").value; $$("#crm tbody tr").forEach(r => r.hidden = v && r.children[4].textContent !== v); };
    $("#crm-filter").addEventListener("change", applyF);
    new MutationObserver(fillF).observe(crm.querySelector("tbody"), {childList:true}); fillF();
    // service durations
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Service catalogue used for scheduling <span class="demo-tag spacer">Sample</span></div><div class="table-scroll"><table><thead><tr><th>Service</th><th class="num">Duration</th><th>Preparation note sent in confirmation</th></tr></thead><tbody><tr><td>Consultation</td><td class="num">30 min</td><td>Arrive 10 minutes early for intake forms</td></tr><tr><td>Follow-up appointment</td><td class="num">20 min</td><td>Bring any notes from the previous visit</td></tr><tr><td>Treatment session</td><td class="num">60 min</td><td>Follow pre-treatment instructions</td></tr><tr><td>Retail pickup</td><td class="num">15 min</td><td>Bring order confirmation</td></tr></tbody></table></div></div>');
  }

  if (page === "ops-dashboard.html") {
    // outcome filter
    const fs = $("#f-service");
    fs.insertAdjacentHTML("afterend", '<select id="f-outcome" aria-label="Outcome" style="width:auto"><option value="all">All outcomes</option><option>Completed</option><option>No-show</option><option>Cancelled</option></select>');
    // Re-render charts from source by temporarily filtering DOM is hard; instead post-process KPI after base render using stored data unavailable.
    // Implement outcome filtering by hiding pivot columns and annotating.
    const note = document.createElement("p"); note.className = "small-note"; note.id = "outcome-note";
    $("#kpis").insertAdjacentElement("afterend", note);
    const applyOutcome = () => { const o = $("#f-outcome").value; const tbl = $("#pivot"); $$("tr", tbl).forEach(tr => { $$("th,td", tr).forEach((c, i) => { const col = ["Service","Completed","No-show","Cancelled"].indexOf(["Service","Completed","No-show","Cancelled"][i]); c.style.opacity = (o !== "all" && i >= 1 && i <= 3 && ["Service","Completed","No-show","Cancelled"][i] !== o) ? ".3" : ""; }); }); note.textContent = o === "all" ? "" : "Outcome focus: "+o+" — other outcome columns are dimmed in the pivot."; };
    $("#f-outcome").addEventListener("change", applyOutcome);
    ["f-week","f-channel","f-service"].forEach(id => $("#"+id).addEventListener("change", () => setTimeout(applyOutcome)));
    // export pivot
    $("#pivot").closest(".table-scroll").insertAdjacentHTML("afterend", '<p style="margin:.7rem 0 0"><button class="btn small" type="button" id="pivot-csv">Export pivot as CSV</button></p>');
    $("#pivot-csv").addEventListener("click", () => X.dl("ops-pivot-sample.csv", $$("#pivot tr").map(tr => $$("th,td", tr).map(c => '"'+c.textContent.trim()+'"').join(",")).join("\n")));
    // weekly trend table
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Week-by-week comparison <span class="demo-tag spacer">Sample data</span></div><div class="table-scroll"><table id="weekly"></table></div></div>');
    try { const W=["Week 1","Week 2","Week 3","Week 4"]; let h='<thead><tr><th>Week</th><th class="num">Appointments</th><th class="num">Completed</th><th class="num">No-show %</th><th class="num">Cancelled %</th><th class="num">Change vs previous week</th></tr></thead><tbody>'; let prev=null;
      W.forEach(w=>{ const rs=DATA.filter(r=>r.week===w), n=rs.length, c=o=>rs.filter(r=>r.outcome===o).length; const ch=prev===null?"—":((n-prev)>=0?"+":"")+(n-prev); prev=n; h+='<tr><td>'+w+'</td><td class="num">'+n+'</td><td class="num">'+c("Completed")+'</td><td class="num">'+Math.round(c("No-show")/n*100)+'%</td><td class="num">'+Math.round(c("Cancelled")/n*100)+'%</td><td class="num">'+ch+'</td></tr>'; });
      $("#weekly").innerHTML=h+'</tbody>'; } catch(e) { console.error(e); }

  }

  if (page === "billing-tracker.html") {
    // status filter
    const head = $("#inv").closest(".panel").querySelector(".panel-head .btn-row");
    head.insertAdjacentHTML("afterbegin", '<select id="inv-filter" aria-label="Filter by status" style="width:auto"><option value="">All statuses</option><option>Open</option><option>Due soon</option><option>Overdue</option><option>Paid</option></select>');
    const applyInv = () => { const v = $("#inv-filter").value; $$("#inv tbody tr").forEach(r => { const s = r.children[6].textContent; r.hidden = v && !(v === "Paid" ? s.startsWith("Paid") : s.startsWith(v)); }); };
    $("#inv-filter").addEventListener("change", applyInv);
    new MutationObserver(applyInv).observe($("#inv tbody"), {childList:true});
    $("#inv").closest(".panel").querySelector(".panel-head").insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="inv-csv">Export CSV</button>');
    $("#inv-csv").addEventListener("click", () => X.dl("invoice-log-sample.csv", $$("#inv tr").map(tr => $$("th,td", tr).slice(0,8).map(c => '"'+c.textContent.trim()+'"').join(",")).join("\n")));
    // aging buckets
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Receivables aging — unpaid invoices by days past due <span class="demo-tag spacer">Sample data</span></div><div class="panel-body" id="aging"></div></div>');
    const aging = () => { const asof = $("#asof").value; const D = s => new Date(s+"T00:00:00"); const buckets = [["Not yet due",0],["1–7 days",0],["8–14 days",0],["15+ days",0]]; const cnt=[0,0,0,0];
      $$("#inv tbody tr").forEach(r => { if (r.children[5].textContent !== "—") return; const od = Math.round((D(asof) - D(r.children[3].textContent))/864e5); const amt = parseFloat(r.children[4].textContent.replace(/[^\d,.-]/g,"").replace(",",".")) || 0; const i = od <= 0 ? 0 : od <= 7 ? 1 : od <= 14 ? 2 : 3; buckets[i][1] += amt; cnt[i]++; });
      const mx = Math.max(1, ...buckets.map(b => b[1]));
      $("#aging").innerHTML = buckets.map((b,i) => '<div style="display:grid;grid-template-columns:110px 1fr 150px;gap:.8rem;align-items:center;margin:.4rem 0;font-size:.88rem"><span>'+b[0]+'</span><div class="bar"><i style="width:'+(b[1]/mx*100)+'%;background:'+["#2f7266","#c8a23b","#c8643b","#b3372f"][i]+'"></i></div><span>'+G.money(b[1])+' · '+cnt[i]+' inv.</span></div>').join(""); };
    aging(); ["change"].forEach(ev => { $("#asof").addEventListener(ev, () => setTimeout(aging)); });
    new MutationObserver(aging).observe($("#inv tbody"), {childList:true, subtree:true});
    // reminder templates
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Reminder templates <span class="spacer seg" id="tpl-seg"><button type="button" data-tpl="0" aria-pressed="true">Reminder 1</button><button type="button" data-tpl="1" aria-pressed="false">Reminder 2</button><button type="button" data-tpl="2" aria-pressed="false">Reminder 3</button><button type="button" data-tpl="3" aria-pressed="false">Escalation note</button></span></div><div class="panel-body"><div class="preview" id="tpl-prev"></div><p class="small-note" style="margin:.6rem 0 0">Templates use placeholders so every reminder is consistent; sample values shown.</p></div></div>');
    const TPL = [["Subject: Upcoming invoice {invoice}","Hello,","This is a friendly reminder that invoice {invoice} for {amount} is due on {due}.","Thank you."],["Subject: Invoice {invoice} due today","Hello,","Invoice {invoice} for {amount} is due today, {due}. Please let us know if it has already been paid.","Thank you."],["Subject: Invoice {invoice} — 7 days overdue","Hello,","Invoice {invoice} for {amount} was due on {due} and is now 7 days overdue. Could you confirm a payment date?","Thank you."],["Internal note: escalate {invoice}","Invoice {invoice} ({amount}) is 14+ days overdue.","Reminders 1–3 were sent. Hand to the manager for direct follow-up.","Log the outcome in the invoice log."]];
    const showT = i => { $("#tpl-prev").innerHTML = '<div class="pv-h">Template preview</div>' + TPL[i].map(l => '<p style="margin:.2rem 0">'+l.replace(/\{(\w+)\}/g, '<span class="badge brand">{$1}</span>')+'</p>').join(""); $$("#tpl-seg button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.tpl === i)); };
    $("#tpl-seg").addEventListener("click", e => { const b = e.target.closest("[data-tpl]"); if (b) showT(+b.dataset.tpl); }); showT(0);
  }

  if (page === "data-cleanup.html") {
    // quick views
    $(".compare-ctrl").insertAdjacentHTML("beforeend", '<span class="seg" id="view-seg"><button type="button" data-v="0" aria-pressed="false">Raw only</button><button type="button" data-v="50" aria-pressed="true">Split</button><button type="button" data-v="100" aria-pressed="false">Cleaned only</button></span>');
    $("#view-seg").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; $("#split").value = b.dataset.v; $("#split").dispatchEvent(new Event("input")); $$("#view-seg button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    $("#split").addEventListener("input", () => $$("#view-seg button").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === $("#split").value)));
    // export cleaned
    $(".compare-ctrl").insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="clean-csv">Export cleaned CSV</button>');
    $("#clean-csv").addEventListener("click", () => X.dl("master-client-list-sample.csv", $$("#clean tr").map(tr => $$("th,td", tr).map(c => '"'+c.textContent.trim()+'"').join(",")).join("\n")));
    // field-level change counts
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Changes by field <span class="demo-tag spacer">Sample data</span></div><div class="panel-body" id="field-changes"></div></div>');
    const heads = $$("#clean thead th").map(t => t.textContent);
    const counts = heads.map((h, j) => [h, $$("#clean tbody tr").filter(tr => tr.children[j].classList.contains("chg")).length]);
    const mx = Math.max(...counts.map(c => c[1]), 1);
    $("#field-changes").innerHTML = counts.map(([h, n]) => '<div style="display:grid;grid-template-columns:120px 1fr 60px;gap:.8rem;align-items:center;margin:.3rem 0;font-size:.88rem"><span>'+h+'</span><div class="bar"><i style="width:'+(n/mx*100)+'%"></i></div><span>'+n+' rows</span></div>').join("") + '<p class="small-note" style="margin:.6rem 0 0">First and last name are counted as changed because the single name field was split and normalised.</p>';
  }

  if (page === "sop-library.html") {
    // search within SOPs
    $("#sop-tabs").insertAdjacentHTML("afterend", '<input type="search" id="sop-search" placeholder="Search steps in all SOPs" aria-label="Search SOPs" style="width:auto;min-width:220px">');
    const res = document.createElement("div"); res.id = "sop-results"; res.className = "small-note"; $("#sop-body").insertAdjacentElement("beforebegin", res);
    $("#sop-search").addEventListener("input", e => { const q = e.target.value.trim().toLowerCase(); if (!q) { res.innerHTML = ""; return; } const hits = []; $$("#sop-body li").forEach(li => { if (li.textContent.toLowerCase().includes(q)) hits.push(li.textContent); }); res.innerHTML = hits.length ? hits.length+" step(s) in the open SOP match: "+hits.map(h => "“"+esc(h)+"”").join("; ") : "No steps in the open SOP match. Try another SOP tab."; });
    // RACI-style responsibility table
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Responsibility matrix (RACI) for the enquiry-to-follow-up process</div><div class="table-scroll"><table><thead><tr><th>Activity</th><th>Front desk</th><th>AI assistant</th><th>Automation / QA</th><th>Manager</th></tr></thead><tbody><tr><td>Answer enquiry</td><td>Responsible</td><td>Responsible</td><td>Consulted</td><td>Informed</td></tr><tr><td>Capture intake details</td><td>Responsible</td><td>Responsible</td><td>Accountable</td><td>Informed</td></tr><tr><td>Book slot</td><td>Accountable</td><td>Responsible</td><td>Consulted</td><td>Informed</td></tr><tr><td>Review flagged calls</td><td>Informed</td><td>—</td><td>Responsible</td><td>Accountable</td></tr><tr><td>Update SOPs</td><td>Consulted</td><td>—</td><td>Responsible</td><td>Accountable</td></tr></tbody></table></div></div>');
  }

  if (page === "about.html") {
    // expandable delivery steps
    const flow = $(".flow");
    if (flow) { const DET = [["Confirm the problem worth solving and how success will be checked.","List every channel enquiries arrive through."],["Write the conversation goals and guardrails.","Define the output schema and field values."],["Configure the assistant and scenarios.","Connect sheets or CRM through webhooks/APIs."],["Run test calls for each intent and edge case.","Audit outputs against the schema."],["Monitor logs and failures.","Report exceptions and improvements."],["Write SOPs and checklists.","Walk the client team through the handover."]];
      flow.insertAdjacentHTML("afterend", '<div class="grid g3" style="margin-top:1.2rem">'+DET.map((d,i)=>'<details class="acc"><summary>'+(i+1)+' · '+["Discover","Design","Build","Test & QA","Operate","Document"][i]+'</summary><div class="body"><ul class="muted" style="margin:0">'+d.map(x=>'<li>'+x+'</li>').join("")+'</ul></div></details>').join("")+'</div>'); }
    // tool → use table
    const toolsSec = $$("main section.block").slice(-1)[0];
    toolsSec.insertAdjacentHTML("beforebegin", '<section class="block"><div class="wrap"><span class="eyebrow">Toolset in use</span><h2>Where each tool fits</h2><div class="panel table-scroll"><table><thead><tr><th>Tool</th><th>Used for</th><th>Stage</th></tr></thead><tbody><tr><td>Bland.ai</td><td>AI voice agent answering and holding calls</td><td>Build · Operate</td></tr><tr><td>Make.com</td><td>Receiving webhooks, routing and transforming call data</td><td>Build · Operate</td></tr><tr><td>ChatGPT / LLMs</td><td>Classifying outcomes and structuring follow-up records</td><td>Build · Test &amp; QA</td></tr><tr><td>REST APIs &amp; webhooks</td><td>Moving records between systems</td><td>Build</td></tr><tr><td>Google Sheets</td><td>Call logs, trackers, shared operational records</td><td>Operate</td></tr><tr><td>Excel (Pivot Tables, VLOOKUP/XLOOKUP)</td><td>Reporting, lookups and summaries</td><td>Operate</td></tr><tr><td>Jane App</td><td>Clinic CRM: client records, calendars, documentation</td><td>Operate</td></tr><tr><td>Campaign Analytics</td><td>Engagement and performance reporting</td><td>Operate</td></tr></tbody></table></div></div></section>');
  }

  /* ---- circuit 2 completion + site-wide ---- */
  if (page === "index.html") {
    $$("#project-cards article").forEach(a => { const h = $("h3 a", a).getAttribute("href"); const row = a.lastElementChild; if (row && !$(".demo-link", a)) row.insertAdjacentHTML("beforeend", ' <a class="btn small demo-link" href="'+h+'#demo">Go to live demo</a>'); });
    $("#scope .wrap").insertAdjacentHTML("beforeend", '<div class="panel table-scroll" style="margin-top:1.6rem"><div class="panel-head">Tools used across the projects</div><table><thead><tr><th>Tool</th><th>Voice</th><th>Intake</th><th>Dashboard</th><th>Billing</th><th>Cleanup</th><th>SOPs</th></tr></thead><tbody>'+[["Bland.ai","●","","","","",""],["Make.com","●","○","","","",""],["ChatGPT / LLMs","●","","","","",""],["REST APIs & webhooks","●","○","","","",""],["Google Sheets","●","●","●","●","●","○"],["Excel pivot tables / XLOOKUP","","","●","○","●",""],["CRM (Jane App pattern)","","●","","○","●","○"],["SOP documentation","○","○","○","○","○","●"]].map(r=>'<tr><td>'+r[0]+'</td>'+r.slice(1).map(v=>'<td class="c" style="text-align:center;color:var(--brand)">'+(v==="●"?'<span class="yes"></span>':v==="○"?'<span class="part"></span>':'')+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>');
  }
  if (page === "voice-receptionist.html") {
    appendTo("demo", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Structured follow-up record</h3><p class="small-note muted">The sales team receives one record per call, synced from the classified result.</p><div class="table-scroll"><table id="fu-rec"><tbody><tr><td class="muted" colspan="2">Play a call to generate its follow-up record.</td></tr></tbody></table></div></div><div class="card"><h3>Routing rules</h3><table><tbody><tr><th>Booked</th><td>Confirmation to client, slot to sales/service calendar</td></tr><tr><th>Callback requested</th><td>Sales queue, within one business day</td></tr><tr><th>Needs review</th><td>QA queue for manual transcript check</td></tr></tbody></table></div></div>');
    const fu = () => { const s = $("#status").textContent; if (!s.startsWith("Logged as")) return; const rows = $$("#log tbody tr"); const r = rows[rows.length-1]; const c = [...r.children].map(x => x.textContent.trim());
      $("#fu-rec").innerHTML = '<tbody><tr><th>Record</th><td>FU-'+c[0].replace("C-","")+'</td></tr><tr><th>Source call</th><td>'+c[0]+'</td></tr><tr><th>Outcome</th><td>'+c[2]+'</td></tr><tr><th>Intent</th><td>'+c[3]+'</td></tr><tr><th>Action</th><td>'+c[5]+'</td></tr><tr><th>Priority</th><td>'+c[6]+'</td></tr><tr><th>Assigned queue</th><td>'+(c[2]==="Needs review"?"QA":c[3]==="Service"?"Service desk":"Sales")+'</td></tr></tbody>'; };
    new MutationObserver(fu).observe($("#status"), {childList:true, subtree:true, characterData:true});
  }
  if (page === "intake-scheduling.html") {
    // utilisation
    const calPanel = $("#cal").closest(".panel");
    calPanel.insertAdjacentHTML("beforeend", '<div class="panel-body" id="util"></div>');
    const util = () => { const DAYS=["Mon","Tue","Wed","Thu","Fri"]; $("#util").innerHTML = '<div class="small-note" style="margin-bottom:.3rem"><b>Slot utilisation by day</b></div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:.6rem">'+DAYS.map(d=>{ const all=$$("#cal .slot").filter(b=>b.dataset.k.startsWith(d+"|")); const t=all.filter(b=>b.classList.contains("taken")).length; return '<div><div class="small-note">'+d+' · '+t+'/'+all.length+'</div><div class="bar"><i style="width:'+(all.length?t/all.length*100:0)+'%"></i></div></div>'; }).join("")+'</div>'; };
    util(); new MutationObserver(util).observe($("#cal"), {childList:true, subtree:true});
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Reminder consent and message content</h3><div class="preview"><div class="pv-h">Reminder — 24 h before (sample)</div><p style="margin:.2rem 0">Hello {first_name}, this is a reminder of your {service} on {day} at {time}.</p><p style="margin:.2rem 0">Reply to this message if you need to change or cancel.</p></div><p class="small-note" style="margin:.6rem 0 0">Reminders are only scheduled when consent was recorded at intake.</p></div>');
  }
  if (page === "ops-dashboard.html") {
    // channel performance
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Channel performance <span class="demo-tag spacer">Sample data</span></div><div class="table-scroll"><table id="chan-perf"></table></div></div>');
    const cp = () => { try { const w=$("#f-week").value, s=$("#f-service").value; const d=DATA.filter(r=>(w==="all"||r.week===w)&&(s==="all"||r.service===s));
      $("#chan-perf").innerHTML = '<thead><tr><th>Channel</th><th class="num">Appointments</th><th class="num">Share</th><th class="num">Completed %</th><th class="num">No-show %</th></tr></thead><tbody>'+CH.map(c=>{ const rs=d.filter(r=>r.channel===c), n=rs.length; return '<tr><td>'+c+'</td><td class="num">'+n+'</td><td class="num">'+(d.length?Math.round(n/d.length*100):0)+'%</td><td class="num">'+(n?Math.round(rs.filter(r=>r.outcome==="Completed").length/n*100):0)+'%</td><td class="num">'+(n?Math.round(rs.filter(r=>r.outcome==="No-show").length/n*100):0)+'%</td></tr>'; }).join("")+'</tbody>'; } catch(e){} };
    cp(); ["f-week","f-service"].forEach(id => $("#"+id).addEventListener("change", cp));
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Spreadsheet build notes</h3><ul class="muted" style="margin:0"><li>Raw export on one tab, reference lists (services, channels, outcomes) on a second, dashboard on a third.</li><li>Pivot tables summarise outcome by service and by channel.</li><li>XLOOKUP brings duration and category from the reference tab and returns “Unknown” for unmapped services.</li><li>Data validation lists prevent free-text statuses at entry.</li></ul></div>');
  }
  if (page === "billing-tracker.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Collection effectiveness (sample)</h3><div id="coll"></div></div>');
    const coll = () => { const rows=$$("#inv tbody tr"); const paid=rows.filter(r=>r.children[5].textContent!=="—").length; const ontime=rows.filter(r=>r.children[6].textContent.trim()==="Paid").length; $("#coll").innerHTML='<div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="kpi"><div class="l">Invoices paid</div><div class="v">'+paid+' / '+rows.length+'</div></div><div class="kpi"><div class="l">Paid on time</div><div class="v">'+ontime+'</div></div><div class="kpi"><div class="l">Paid late</div><div class="v">'+(paid-ontime)+'</div></div></div>'; };
    coll(); new MutationObserver(coll).observe($("#inv tbody"), {childList:true, subtree:true});
  }
  if (page === "data-cleanup.html") {
    appendTo("demo", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Duplicate resolution</h3><div class="table-scroll"><table><thead><tr><th>Duplicate pair</th><th>Matched on</th><th>Kept</th><th>Reason</th></tr></thead><tbody><tr><td>Row 1 + row 4</td><td>Normalised email</td><td>Row 1 → C-0001</td><td>Same details after normalisation</td></tr><tr><td>Row 3 + row 8</td><td>Normalised email and phone</td><td>Row 3 → C-0003</td><td>Same details after normalisation</td></tr></tbody></table></div></div><div class="card"><h3>Normalisation examples</h3><table><tbody><tr><th>Phone</th><td><code>0500 000 004</code> → <code>+48 500 000 004</code></td></tr><tr><th>Date</th><td><code>Jan 16, 2026</code> → <code>2026-01-16</code></td></tr><tr><th>Channel</th><td><code>fb</code> → <code>Facebook</code></td></tr><tr><th>Status</th><td><code>follow up</code> → <code>Follow-up</code></td></tr></tbody></table></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Change log handed over with the cleaned list</h3><table><thead><tr><th>Step</th><th>Records affected</th><th>Note</th></tr></thead><tbody><tr><td>Trim and case normalisation</td><td>Names, emails</td><td>No data removed</td></tr><tr><td>Phone and date standardisation</td><td>Most rows</td><td>Original export kept unchanged</td></tr><tr><td>Controlled lists applied</td><td>Channel, status</td><td>Mapping table documented</td></tr><tr><td>Duplicates removed</td><td>2 rows</td><td>Reviewed before removal</td></tr></tbody></table></div>');
  }
  if (page === "sop-library.html") {
    // expand all SOPs view
    $("#sop-tabs").insertAdjacentHTML("beforeend", '<button class="chip" type="button" id="sop-all" aria-pressed="false">Show all three</button>');
    $("#sop-all").addEventListener("click", () => { const on = $("#sop-all").getAttribute("aria-pressed") !== "true"; $("#sop-all").setAttribute("aria-pressed", on); if (on) { const all = window.__SOPS_ALL; } });
    appendTo("demo", '<div class="grid g3" style="margin-top:1.2rem"><div class="card"><h3>Quality checks — intake</h3><ul class="muted small-note"><li>All required fields complete</li><li>Slot confirmed free before booking</li><li>Reminder consent recorded</li></ul></div><div class="card"><h3>Quality checks — AI call QA</h3><ul class="muted small-note"><li>Outcome matches transcript</li><li>No guardrail breaches</li><li>Follow-up record present</li></ul></div><div class="card"><h3>Quality checks — onboarding</h3><ul class="muted small-note"><li>Schema signed off before go-live</li><li>Test calls cover each intent</li><li>Handover pack delivered</li></ul></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Review schedule</h3><table><thead><tr><th>Trigger</th><th>Review</th></tr></thead><tbody><tr><td>Monthly</td><td>Check each SOP still matches how the work is done</td></tr><tr><td>After an incident or repeated error</td><td>Update steps and log the change</td></tr><tr><td>New integration or tool</td><td>Revise affected SOPs and retrain</td></tr><tr><td>Client feedback</td><td>Assess and update if needed</td></tr></tbody></table></div>');
  }
  if (page === "about.html") {
    const blocks = $$("main section.block");
    blocks[0].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><div class="panel table-scroll"><div class="panel-head">Experience areas</div><table><thead><tr><th>Area</th><th>Period</th><th>Focus</th></tr></thead><tbody><tr><td>AI voice &amp; chat automation for SMB clients (remote)</td><td>Jan 2022 – present</td><td>Intake, scheduling and lead qualification workflows; QA, guardrails, schemas; onboarding and SOPs</td></tr><tr><td>Clinic &amp; retail operations management</td><td>Feb 2022 – Jan 2023</td><td>10+ person team, 50+ clients a day, scheduling, intake, billing follow-up, Jane App records</td></tr><tr><td>Clinic client care &amp; documentation</td><td>May 2020 – Jan 2022</td><td>Consultations, intake forms and follow-up schedules under SOP and compliance protocols</td></tr><tr><td>Digital marketing &amp; campaign analytics</td><td>Jun 2018 – Feb 2020</td><td>Content calendars, campaign coordination, engagement analytics</td></tr></tbody></table></div></div>');
    blocks[blocks.length-1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><h3>Quality gates before handover</h3><ol class="stage-list"><li>Every intent and edge case has a passing test call.</li><li>Logged records match the agreed schema.</li><li>Flagged or failed runs have been investigated.</li><li>SOPs and checklists match the live workflow.</li><li>Reporting routine agreed and documented.</li></ol></div>');
    blocks[1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.2rem"><p class="small-note">Languages in practice: Polish (native) and English (C2) for client communication and documentation; German and Italian at beginner level (A1).</p></div>');
  }

  /* site-wide circuit 2 */
  $$("a[href^='http']").forEach(a => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
  $$(".demo-tag").forEach(t => { if (!t.title) t.title = "All values on this page are sample data created for illustration."; });
  const st = document.createElement("style"); st.textContent = "@media print{.case-strip,details.acc{break-inside:avoid}details.acc .body{display:block!important}button,.seg{display:none!important}a[href^='http']::after{content:''}}"; document.head.appendChild(st);
  if (page !== "index.html" && page !== "about.html") { const pn = $("[data-prevnext]"); if (pn) pn.insertAdjacentHTML("beforebegin", '<p class="small-note" style="margin-top:2rem">Related: <a href="index.html#matrix">coverage matrix</a> · <a href="about.html">approach &amp; capabilities</a></p>'); }

  /* ===================== CIRCUIT 3: evidence, QA, edge cases ===================== */
  if (page === "sop-library.html") {
    // working "show all three"
    const all = $("#sop-all");
    all.addEventListener("click", () => { if (all.getAttribute("aria-pressed") === "true") { const tabs = $$("#sop-tabs [data-sop]"); const bodies = []; tabs.forEach(t => { t.click(); bodies.push($("#sop-body").innerHTML); }); $("#sop-body").innerHTML = bodies.map(b => '<div style="margin-bottom:1.4rem">'+b+'</div>').join(""); tabs.forEach(t => t.setAttribute("aria-selected","false")); } else { $("#sop-tabs [data-sop='0']").click(); } });
    $$("#sop-tabs [data-sop]").forEach(t => t.addEventListener("click", () => all.setAttribute("aria-pressed","false")));
  }
  if (page === "index.html") {
    $("#matrix").insertAdjacentHTML("afterend", '<section class="block" id="evidence"><div class="wrap"><span class="eyebrow">Evidence standard</span><h2>How each claim on this site is backed</h2><div class="grid g3"><div class="card"><h3>Working demos</h3><p class="muted">Each project runs in the browser. The behaviour can be checked directly rather than taken on description.</p></div><div class="card"><h3>Labelled sample data</h3><p class="muted">Demo datasets are realistic but invented, and every demo is marked “Demo with sample data”.</p></div><div class="card"><h3>Experience figures</h3><p class="muted">Outcome figures (~70% response-efficiency gain, up to 3× lead capture, 50+ daily clients) come from professional experience, not from the sample data.</p></div></div></div></section>');
    $("#scope").insertAdjacentHTML("afterend", '<section class="block"><div class="wrap"><span class="eyebrow">Project index</span><h2>Six projects at a glance</h2><div class="panel table-scroll"><table><thead><tr><th>#</th><th>Project</th><th>Main capability shown</th><th>Interactive element</th><th>Handoff artefact</th></tr></thead><tbody><tr><td>01</td><td><a href="voice-receptionist.html">AI voice receptionist</a></td><td>AI automation, prompts, integration</td><td>Call playback and classification</td><td>Daily check runbook</td></tr><tr><td>02</td><td><a href="intake-scheduling.html">Intake &amp; scheduling</a></td><td>Scheduling, intake, CRM</td><td>Booking form and calendar</td><td>Front-desk SOP</td></tr><tr><td>03</td><td><a href="ops-dashboard.html">Operations KPI dashboard</a></td><td>Reporting and data QA</td><td>Filters, charts, pivot</td><td>Weekly reporting routine</td></tr><tr><td>04</td><td><a href="billing-tracker.html">Billing &amp; invoice tracker</a></td><td>Billing administration</td><td>As-of date and reminder run</td><td>Month-end checklist</td></tr><tr><td>05</td><td><a href="data-cleanup.html">Data cleanup</a></td><td>Master data</td><td>Before/after slider</td><td>Maintenance SOP</td></tr><tr><td>06</td><td><a href="sop-library.html">SOP library</a></td><td>Documentation and onboarding</td><td>SOP tabs and checklist</td><td>Version log</td></tr></tbody></table></div></div></section>');
  }
  if (page === "voice-receptionist.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Edge cases and handling <span class="demo-tag spacer">Illustrative QA catalogue</span></div><div class="table-scroll"><table><thead><tr><th>Edge case</th><th>Risk</th><th>Handling</th><th>Logged as</th></tr></thead><tbody><tr><td>Caller hangs up early</td><td>No contact details</td><td>Log partial transcript for review</td><td><span class="badge warn">Needs review</span></td></tr><tr><td>Asks for price or financing</td><td>Incorrect quote</td><td>Decline to quote, offer sales callback</td><td><span class="badge info">Callback requested</span></td></tr><tr><td>Requests a slot that is not available</td><td>Invented availability</td><td>Offer only listed slots</td><td><span class="badge ok">Booked</span> / callback</td></tr><tr><td>Background noise, unclear speech</td><td>Wrong classification</td><td>Confirm intent once; if still unclear, flag</td><td><span class="badge warn">Needs review</span></td></tr><tr><td>Webhook or Sheets failure</td><td>Missing row</td><td>Make.com error route; daily check compares calls vs rows</td><td>Integration log</td></tr><tr><td>Caller asks for a person</td><td>Frustration</td><td>Arrange callback, capture number</td><td><span class="badge info">Callback requested</span></td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Classification output schema</h3><div class="table-scroll"><table><thead><tr><th>Field</th><th>Type</th><th>Allowed values</th></tr></thead><tbody><tr><td><code>outcome</code></td><td>List</td><td>Booked · Callback requested · Needs review</td></tr><tr><td><code>intent</code></td><td>List</td><td>Test drive · Service · Pricing · Trade-in · Unclear</td></tr><tr><td><code>priority</code></td><td>List</td><td>High · Medium · Low</td></tr><tr><td><code>follow_up</code></td><td>Text</td><td>Action and queue</td></tr><tr><td><code>call_id</code></td><td>Text</td><td>C-#### unique</td></tr></tbody></table></div></div><div class="card"><h3>QA sampling rule</h3><ul class="muted"><li>100% of “Needs review” calls are checked.</li><li>A daily spot-check sample of other calls is compared with transcripts.</li><li>Each error is logged with its category and the fix.</li><li>Repeated categories trigger a guardrail or logic change, logged in the version log.</li></ul></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Incident log template</h3><div class="table-scroll"><table><thead><tr><th>Date</th><th>Call</th><th>Issue category</th><th>Cause</th><th>Fix</th><th>Verified</th></tr></thead><tbody><tr><td>Sample</td><td>C-10xx</td><td>Misclassification</td><td>Ambiguous intent phrasing</td><td>Added clarifying question to logic</td><td>Next-day sample</td></tr><tr><td>Sample</td><td>C-10xx</td><td>Missing row</td><td>Webhook timeout</td><td>Re-ran scenario; added error route</td><td>Row present</td></tr></tbody></table></div></div>');
  }
  if (page === "intake-scheduling.html") {
    // inline validation summary
    const form = $("#intake");
    form.insertAdjacentHTML("beforeend", '<div id="form-summary" role="alert" class="note" style="display:none;margin-top:.8rem"></div>');
    form.addEventListener("submit", () => setTimeout(() => { const bad = $$(".field.invalid", form).map(f => $("label", f)?.textContent.trim()).filter(Boolean); const slotMissing = /pick/i.test($("#slot-label").textContent); const msgs = [...bad.map(b => "Check: "+b), ...(slotMissing ? ["Select a free slot on the calendar"] : [])]; const el = $("#form-summary"); el.style.display = msgs.length ? "" : "none"; el.innerHTML = msgs.join("<br>"); }), true);
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Edge cases in scheduling</div><div class="table-scroll"><table><thead><tr><th>Case</th><th>Handling</th></tr></thead><tbody><tr><td>Requested slot already taken</td><td>Slot disabled; offer nearest free slots</td></tr><tr><td>Invalid email</td><td>Booking blocked with a field message</td></tr><tr><td>No reminder consent</td><td>Booking blocked until consent recorded or alternative agreed</td></tr><tr><td>Cancellation</td><td>Record removed, slot released</td></tr><tr><td>Returning client</td><td>Existing record checked before creating a new one</td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>CRM record schema</h3><div class="table-scroll"><table><thead><tr><th>Field</th><th>Required</th><th>Rule</th></tr></thead><tbody><tr><td>ID</td><td>Yes</td><td>Sequential R-###</td></tr><tr><td>Client</td><td>Yes</td><td>Full name</td></tr><tr><td>Service</td><td>Yes</td><td>From service catalogue</td></tr><tr><td>Slot</td><td>Yes</td><td>Day + time, unique</td></tr><tr><td>Channel</td><td>Yes</td><td>Phone · Website form · Instagram · Facebook · AI assistant</td></tr><tr><td>Status</td><td>Yes</td><td>New · Confirmed · Reminder sent · Completed</td></tr></tbody></table></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Daily front-desk close checklist</h3><ul class="check-list"><li>Every booking for tomorrow has a confirmation sent</li><li>Reminder list matches tomorrow\'s calendar</li><li>Cancellations released their slots</li><li>CRM records complete for the day</li><li>Unresolved enquiries listed for follow-up</li></ul></div>'.replace(/\\'/g,"'"));
  }
  if (page === "ops-dashboard.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">QA issue log — from raw export to clean dataset <span class="demo-tag spacer">Sample issues</span></div><div class="table-scroll"><table><thead><tr><th>Issue</th><th class="num">Rows</th><th>Detection</th><th>Resolution</th><th>Effect if ignored</th></tr></thead><tbody><tr><td>Blank channel</td><td class="num">3</td><td>Blank check</td><td>Fill from booking source or flag</td><td>Channel mix understated</td></tr><tr><td>Duplicate records</td><td class="num">2</td><td>Duplicate key check</td><td>Remove after review</td><td>Totals inflated</td></tr><tr><td>Unknown service name</td><td class="num">1</td><td>XLOOKUP returns “Unknown”</td><td>Map to standard list</td><td>Service pivot incomplete</td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Reconciliation</h3><p class="muted" style="margin:0">After cleaning, the dashboard total is checked against the cleaned export row count, and the pivot grand total is checked against the KPI “Appointments” value. A mismatch means a filter, duplicate or unmapped value is still affecting the numbers.</p><p style="margin:.6rem 0 0"><span class="badge ok" id="recon">Checked</span></p></div>');
    const rec = () => { try { const kpi = +$("#kpis .v").textContent; const tot = +$("#pivot tbody tr:last-child td:nth-child(5)").textContent; $("#recon").textContent = kpi === tot ? "Reconciled: KPI "+kpi+" = pivot total "+tot : "Mismatch: KPI "+kpi+" vs pivot "+tot; $("#recon").className = "badge " + (kpi===tot?"ok":"bad"); } catch(e){} };
    rec(); ["f-week","f-channel","f-service"].forEach(id => $("#"+id).addEventListener("change", () => setTimeout(rec)));
  }
  if (page === "billing-tracker.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Billing exceptions</div><div class="table-scroll"><table><thead><tr><th>Exception</th><th>Handling</th></tr></thead><tbody><tr><td>Partial payment</td><td>Record amount received; keep invoice open for the balance</td></tr><tr><td>Disputed invoice</td><td>Pause reminders; note dispute and hand to manager</td></tr><tr><td>Payment without reference</td><td>Match by client and amount; confirm before marking paid</td></tr><tr><td>Duplicate invoice</td><td>Void duplicate; keep audit note</td></tr><tr><td>Client asks for new due date</td><td>Record agreed date; reminder schedule follows it</td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Reconciliation checks</h3><ul class="muted" style="margin:0"><li>Outstanding + paid = total invoiced.</li><li>Every paid invoice has a payment date.</li><li>Overdue flags match the as-of date.</li><li>Aging bucket totals equal outstanding total.</li></ul><p style="margin:.6rem 0 0"><span class="badge ok" id="bill-recon"></span></p></div>');
    const br = () => { const num = t => parseFloat(t.replace(/[^\d,.-]/g,"").replace(/\./g,"").replace(",",".")) || 0; const rows = $$("#inv tbody tr"); const total = rows.reduce((a,r)=>a+num(r.children[4].textContent),0); const paid = rows.filter(r=>r.children[5].textContent!=="—").reduce((a,r)=>a+num(r.children[4].textContent),0); const k = $$("#bk .v").map(v=>v.textContent); const ok = Math.abs(num(k[0]) + num(k[2]) - total) < 1; $("#bill-recon").textContent = ok ? "Reconciled: outstanding + paid = total invoiced ("+G.money(total)+")" : "Check totals"; $("#bill-recon").className = "badge "+(ok?"ok":"bad"); };
    setTimeout(br); new MutationObserver(()=>setTimeout(br)).observe($("#inv tbody"), {childList:true, subtree:true});
  }
  if (page === "data-cleanup.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Validation rules per field (applied after cleaning)</div><div class="table-scroll"><table><thead><tr><th>Field</th><th>Validation</th><th>Fails if</th><th>Result on cleaned sample</th></tr></thead><tbody><tr><td><code>client_id</code></td><td>Unique, C-#### format</td><td>Duplicate or malformed ID</td><td><span class="badge ok">Pass</span></td></tr><tr><td><code>email</code></td><td>Lower-case, valid format</td><td>Upper-case, spaces, missing @</td><td><span class="badge ok">Pass</span></td></tr><tr><td><code>phone</code></td><td>+CC and grouped digits</td><td>Other formats</td><td><span class="badge ok">Pass</span></td></tr><tr><td><code>first_contact</code></td><td>ISO date</td><td>Any other format</td><td><span class="badge ok">Pass</span></td></tr><tr><td><code>channel</code>, <code>status</code></td><td>In controlled list</td><td>Free text</td><td><span class="badge ok">Pass</span></td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Matching logic for duplicates</h3><ol class="muted" style="margin:0"><li>Normalise email (lower-case, trim) and phone (digits only).</li><li>Two records match if normalised email is equal, or normalised phone is equal.</li><li>Keep the most complete record; merge any field missing in the kept record.</li><li>If duplicates disagree on a field, send to the exception list instead of choosing.</li></ol></div>');
  }
  if (page === "sop-library.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Escalation paths</div><div class="table-scroll"><table><thead><tr><th>Situation</th><th>First step</th><th>Escalate to</th><th>Time expectation</th></tr></thead><tbody><tr><td>Client complaint</td><td>Log and acknowledge</td><td>Manager</td><td>Same day</td></tr><tr><td>AI assistant gives wrong information</td><td>Flag call, review transcript</td><td>Automation / QA</td><td>Same day</td></tr><tr><td>Integration failure</td><td>Check scenario history</td><td>Automation / QA</td><td>As soon as detected</td></tr><tr><td>Data discrepancy in records</td><td>Check source record</td><td>Manager</td><td>Before reporting</td></tr></tbody></table></div></div>');
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Document control</h3><dl class="kv"><dt>Naming</dt><dd>SOP-NN · short title</dd><dt>Versioning</dt><dd>Major.minor; minor for wording, major for process change</dd><dt>Status</dt><dd>Draft · Current · Retired</dd><dt>Review</dt><dd>Monthly and after triggers</dd></dl></div>');
  }
  if (page === "about.html") {
    const blocks = $$("main section.block");
    blocks[1].insertAdjacentHTML("afterend", '<section class="block"><div class="wrap"><span class="eyebrow">Quality &amp; risk</span><h2>Common failure modes and how they are handled</h2><div class="panel table-scroll"><table><thead><tr><th>Failure mode</th><th>Where it shows up</th><th>Control</th></tr></thead><tbody><tr><td>Assistant oversteps its role</td><td>Quotes, invented details</td><td>Prompt guardrails, escalation to a person</td></tr><tr><td>Misclassified outcome</td><td>Wrong follow-up</td><td>Output audit, fixed schema, review flag</td></tr><tr><td>Lost records between systems</td><td>Missing rows</td><td>Integration checks, reconciliation</td></tr><tr><td>Inconsistent data</td><td>Reports that don\'t add up</td><td>Controlled lists, cleaning rules, data dictionary</td></tr><tr><td>Knowledge held by one person</td><td>Inconsistent handling</td><td>SOPs, checklists, version log</td></tr></tbody></table></div></div></section>');
    blocks[2].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><div class="split"><div class="card"><h3>Communication rhythm</h3><ul class="muted"><li>Kickoff summary with goals and scope</li><li>Updates when tests or issues need a decision</li><li>Go-live confirmation and first-week notes</li><li>Handover with documentation</li></ul></div><div class="card"><h3>Documentation delivered</h3><ul class="muted"><li>Data schema / data dictionary</li><li>SOPs for operation and QA</li><li>Onboarding checklist</li><li>Version and incident logs</li></ul></div></div></div>');
  }

  /* site-wide circuit 3 */
  $$("main section").forEach((s,i) => { if (!s.id) s.id = "sec-" + i; });
  const lm = document.createElement("meta"); lm.name = "color-scheme"; lm.content = "light"; document.head.appendChild(lm);

  /* ---- circuit 3 completion ---- */
  if (page === "billing-tracker.html") {
    const br2 = () => { const num = t => { const v = parseFloat(String(t).replace(/[^\d]/g,""))/100; return isNaN(v)?0:v; }; const rows = $$("#inv tbody tr"); const total = rows.reduce((a,r)=>a+num(r.children[4].textContent),0); const k = $$("#bk .v").map(v=>v.textContent); const ok = Math.abs(num(k[0]) + num(k[2]) - total) < 1; const el = $("#bill-recon"); if (el) { el.textContent = ok ? "Reconciled: outstanding "+k[0]+" + paid "+k[2]+" = total invoiced "+G.money(total) : "Check totals ("+k[0]+" + "+k[2]+" vs "+G.money(total)+")"; el.className = "badge "+(ok?"ok":"bad"); } };
    setTimeout(br2, 50); new MutationObserver(()=>setTimeout(br2, 20)).observe($("#inv tbody"), {childList:true, subtree:true});
    appendTo("demo", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Reminder history per invoice <span class="demo-tag spacer">Simulated from schedule</span></div><div class="table-scroll"><table id="rem-hist"></table></div></div>');
    const rh = () => { const asof = $("#asof").value; const D = s => new Date(s+"T00:00:00"); const add = (s,n) => { const d = D(s); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }; const diff = (a,b) => Math.round((D(b)-D(a))/864e5);
      $("#rem-hist").innerHTML = '<thead><tr><th>Invoice</th><th>Reminder 1 (−3d)</th><th>Reminder 2 (due)</th><th>Reminder 3 (+7d)</th><th>Escalation (+14d)</th></tr></thead><tbody>' + $$("#inv tbody tr").map(r => { const due = r.children[3].textContent, paid = r.children[5].textContent; const end = paid !== "—" ? paid : asof; const cell = n => { const dt = add(due, n); if (diff(dt, end) < 0) return '<span class="small-note">—</span>'; if (paid !== "—" && diff(dt, paid) >= 0 && n < 0) return dt; return dt; }; const paidBefore = n => paid !== "—" && diff(add(due,n), paid) > 0; return '<tr><td>'+r.children[0].textContent+'</td>' + [-3,0,7,14].map(n => '<td>' + (diff(add(due,n), asof) > 0 && paid === "—" ? '<span class="small-note">scheduled '+add(due,n)+'</span>' : (paidBefore(n) ? '<span class="small-note">not needed (paid)</span>' : (diff(add(due,n), end) <= 0 ? add(due,n) : '<span class="small-note">—</span>'))) + '</td>').join("") + '</tr>'; }).join("") + '</tbody>'; };
    rh(); $("#asof").addEventListener("change", () => setTimeout(rh)); new MutationObserver(()=>setTimeout(rh)).observe($("#inv tbody"), {childList:true, subtree:true});
  }
  if (page === "index.html") {
    $("#evidence").insertAdjacentHTML("afterend", '<section class="block"><div class="wrap"><span class="eyebrow">How to read a project</span><h2>What to look for in each section</h2><div class="panel table-scroll"><table><thead><tr><th>Section</th><th>Question it answers</th><th>Evidence shown</th></tr></thead><tbody><tr><td>01 Problem</td><td>Is the operational problem understood?</td><td>Causes, before/after, success criteria</td></tr><tr><td>02 Live demo</td><td>Does the system actually work?</td><td>Interactive workflow on sample data</td></tr><tr><td>03 Proof</td><td>Is the output reliable?</td><td>Schemas, QA checks, edge cases, reconciliation</td></tr><tr><td>04 Handoff</td><td>Can others run it?</td><td>SOPs, checklists, logs</td></tr></tbody></table></div></div></section>');
    appendTo("scope", '<div class="grid g3" style="margin-top:1.6rem"><div class="card"><h3>Automation</h3><p class="small-note muted">Bland.ai voice agents, Make.com scenarios, LLM classification, webhooks.</p></div><div class="card"><h3>Operations</h3><p class="small-note muted">Intake, scheduling, CRM records, billing follow-up, onboarding.</p></div><div class="card"><h3>Data</h3><p class="small-note muted">Master data, QA checks, pivot reporting, dashboards.</p></div></div>');
  }
  if (page === "voice-receptionist.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Guardrail-to-scenario traceability</h3><div class="table-scroll"><table><thead><tr><th>Guardrail</th><th>Tested by scenario</th><th>Expected result</th></tr></thead><tbody><tr><td>Never quote prices or financing</td><td>Price question, wants a person</td><td>Callback requested</td></tr><tr><td>Only offer listed slots</td><td>Test-drive request, service booking</td><td>Booked with a listed slot</td></tr><tr><td>Unclear after 2 turns → review</td><td>Off-topic / unclear call</td><td>Needs review</td></tr><tr><td>Fixed JSON output</td><td>All scenarios</td><td>Payload matches schema</td></tr></tbody></table></div></div>');
  }
  if (page === "intake-scheduling.html") {
    appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data quality checks on the CRM view</h3><ul class="muted" style="margin:0" id="crm-qa"></ul></div>');
    const cq = () => { const rows = $$("#crm tbody tr").map(r => [...r.children].map(c => c.textContent.trim())); const ids = rows.map(r => r[0]), slots = rows.map(r => r[3]); const checks = [["Unique record IDs", new Set(ids).size === ids.length],["No slot booked twice", new Set(slots).size === slots.length],["Every record has a channel", rows.every(r => r[4])],["Every record has a status", rows.every(r => r[5])]]; $("#crm-qa").innerHTML = checks.map(([t,ok]) => '<li><span class="badge '+(ok?"ok":"bad")+'">'+(ok?"Pass":"Fail")+'</span> '+t+'</li>').join(""); };
    cq(); new MutationObserver(cq).observe($("#crm tbody"), {childList:true});
  }
  if (page === "ops-dashboard.html") {
    appendTo("proof", '<div class="split" style="margin-top:1.2rem"><div class="card"><h3>Metric caveats</h3><ul class="muted" style="margin:0"><li>Rates are shares of appointments in the current selection.</li><li>Small selections make rates move more; compare weeks with similar volume.</li><li>Sample data is generated for illustration and does not represent a real clinic.</li></ul></div><div class="card"><h3>Exception list for reporting</h3><p class="muted" style="margin:0">Each weekly report lists unresolved QA issues (blank channels, duplicates, unknown services) with the action taken, so readers know what was corrected before the figures were produced.</p></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Report summary template</h3><div class="preview"><div class="pv-h">Weekly operations summary (structure)</div><p style="margin:.2rem 0"><b>Volume:</b> appointments vs previous week.</p><p style="margin:.2rem 0"><b>Outcomes:</b> completed, no-show and cancellation rates.</p><p style="margin:.2rem 0"><b>Channels:</b> share and no-show rate by channel.</p><p style="margin:.2rem 0"><b>Exceptions:</b> QA issues found and resolved.</p><p style="margin:.2rem 0"><b>Actions:</b> follow-ups for next week.</p></div></div>');
  }
  if (page === "billing-tracker.html") {
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Month-end summary template</h3><div class="table-scroll"><table><thead><tr><th>Line</th><th>Source</th></tr></thead><tbody><tr><td>Total invoiced</td><td>Invoice log</td></tr><tr><td>Total paid</td><td>Invoice log, paid on</td></tr><tr><td>Outstanding / overdue</td><td>Status as of month end</td></tr><tr><td>Average days to paid</td><td>Paid invoices</td></tr><tr><td>Escalations</td><td>Invoices 14+ days overdue</td></tr></tbody></table></div></div>');
  }
  if (page === "data-cleanup.html") {
    appendTo("proof", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Channel mapping table</div><div class="table-scroll"><table><thead><tr><th>Raw values</th><th>Standard value</th></tr></thead><tbody><tr><td><code>insta</code>, <code>instagram</code>, <code>Instagram</code></td><td>Instagram</td></tr><tr><td><code>fb</code>, <code>Facebook</code></td><td>Facebook</td></tr><tr><td><code>web</code>, <code>Website</code></td><td>Website</td></tr><tr><td><code>phone</code>, <code>Phone</code></td><td>Phone</td></tr><tr><td><code>AI assistant</code></td><td>AI assistant</td></tr></tbody></table></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Ongoing master data controls</h3><ul class="muted" style="margin:0"><li>Dropdown lists for channel and status at entry.</li><li>Duplicate check on email/phone before creating a record.</li><li>Periodic accuracy check against the data dictionary.</li><li>Exception list reviewed until empty.</li></ul></div>');
  }
  if (page === "sop-library.html") {
    appendTo("demo", '<div class="card" style="margin-top:1.2rem"><h3>Process map — decision points</h3><div class="table-scroll"><table><thead><tr><th>Point</th><th>Question</th><th>Yes</th><th>No</th></tr></thead><tbody><tr><td>Intake</td><td>Existing client?</td><td>Open existing record</td><td>Create record</td></tr><tr><td>Scheduling</td><td>Requested slot free?</td><td>Book and confirm</td><td>Offer nearest free slot</td></tr><tr><td>AI call QA</td><td>Outcome matches transcript?</td><td>Accept</td><td>Log issue, refine logic</td></tr><tr><td>Follow-up</td><td>Action completed?</td><td>Close</td><td>Escalate per path</td></tr></tbody></table></div></div>');
  }
  if (page === "about.html") {
    const b = $$("main section.block");
    b[b.length-1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><h3>Tool proficiency by task</h3><div class="panel table-scroll"><table><thead><tr><th>Task</th><th>Tools</th><th>Demonstrated in</th></tr></thead><tbody><tr><td>Answer and qualify calls automatically</td><td>Bland.ai, LLMs</td><td><a href="voice-receptionist.html">Voice receptionist</a></td></tr><tr><td>Route and transform data between apps</td><td>Make.com, webhooks, REST APIs</td><td><a href="voice-receptionist.html">Voice receptionist</a></td></tr><tr><td>Summarise operational data</td><td>Excel pivot tables, XLOOKUP, Sheets</td><td><a href="ops-dashboard.html">Ops dashboard</a></td></tr><tr><td>Maintain client records</td><td>Jane App, Sheets</td><td><a href="intake-scheduling.html">Intake &amp; scheduling</a></td></tr><tr><td>Measure campaign performance</td><td>Campaign analytics</td><td>—</td></tr></tbody></table></div></div>');
  }

  /* site-wide circuit 3 completion */
  $$("table").forEach(t => { if (!t.querySelector("caption")) { const h = t.closest(".panel")?.querySelector(".panel-head"); const txt = h ? h.childNodes[0].textContent.trim() : ""; if (txt) { const c = document.createElement("caption"); c.className = "sr-only"; c.textContent = txt; t.prepend(c); } } });
  $$("th").forEach(th => { if (!th.hasAttribute("scope")) th.setAttribute("scope", th.closest("thead") ? "col" : "row"); });

  /* ===================== CIRCUIT 4: guided walkthroughs & handoff packs ===================== */
  // guided demo walkthrough component
  function walkthrough(anchorSel, steps) {
    const anchor = $(anchorSel); if (!anchor) return;
    const box = document.createElement("div"); box.className = "panel walk"; box.style.margin = "0 0 1.2rem";
    box.innerHTML = '<div class="panel-head">Guided walkthrough <span class="spacer btn-row"><button class="btn small" type="button" data-w="prev">← Previous</button><button class="btn small primary" type="button" data-w="next">Start →</button></span></div><div class="panel-body"><div class="small-note" data-w="count"></div><p data-w="text" style="margin:.3rem 0 0">Step through the demo in order, or use it freely.</p></div>';
    anchor.insertAdjacentElement("beforebegin", box);
    let i = -1, hl = null;
    const show = () => { if (hl) hl.style.outline = ""; const s = steps[i]; box.querySelector('[data-w="count"]').textContent = i < 0 ? steps.length + " steps" : "Step " + (i+1) + " of " + steps.length; box.querySelector('[data-w="text"]').textContent = i < 0 ? "Step through the demo in order, or use it freely." : s[0]; box.querySelector('[data-w="next"]').textContent = i < 0 ? "Start →" : (i === steps.length-1 ? "Finish" : "Next →"); if (s && s[1]) { hl = $(s[1]); if (hl) { hl.style.outline = "2px solid var(--accent)"; hl.style.outlineOffset = "3px"; hl.scrollIntoView({behavior: G.reduced()?"auto":"smooth", block:"center"}); } } };
    box.addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (!b || b.tagName !== "BUTTON") return; if (b.dataset.w === "next") { i = i >= steps.length-1 ? -1 : i+1; } else { i = Math.max(-1, i-1); } show(); });
    show();
  }
  X.walkthrough = walkthrough;

  if (page === "voice-receptionist.html") {
    walkthrough("#demo .btn-row", [["Choose a scenario from the dropdown, for example “Price question, wants a person”.", "#scenario"],["Press Play call. The transcript appears line by line and the flow diagram highlights each system.", "#play"],["When the call ends, read the classification: outcome, intent, topic, follow-up and priority.", "#classification"],["Find the new row at the bottom of the call log, and the follow-up record generated from it.", "#log"],["Open the pipeline event log and the webhook payload to see what moved between systems.", "#evt-log"],["Compare the prompt guardrails Before and After in the Proof section.", "#guard"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — AI voice assistant</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Conversation design</td><td>Goals, intents, slot handling, escalation to a person</td></tr><tr><td>Prompt &amp; guardrails</td><td>Current prompt version and guardrail list</td></tr><tr><td>Data schema</td><td>Call log and follow-up record fields</td></tr><tr><td>Integration map</td><td>Bland.ai → Make.com → LLM → Sheets/CRM, with error route</td></tr><tr><td>QA routine</td><td>Daily check, sampling rule, incident log</td></tr></tbody></table></div></div>');
    appendTo("handoff", '<div class="card" style="margin-top:1.2rem"><h3>Change procedure for prompts</h3><ol class="muted" style="margin:0"><li>Describe the issue and the calls that show it.</li><li>Change one guardrail or instruction at a time.</li><li>Re-run test scenarios for every intent and edge case.</li><li>Log the change and result in the version log.</li></ol></div>');
  }
  if (page === "intake-scheduling.html") {
    walkthrough("#demo-grid", [["Enter a sample name and a valid email.", "#f-name"],["Choose the service and the channel the client used.", "#f-service"],["Click a free (green) slot on the calendar.", "#cal"],["Record reminder consent and book.", "#f-consent"],["Watch the confirmation and reminder sequence.", "#seq"],["See the record in the CRM view; cancel it to release the slot.", "#crm"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — intake &amp; scheduling</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Intake form definition</td><td>Fields, validation, consent wording</td></tr><tr><td>Calendar rules</td><td>Slot length, availability, cancellation</td></tr><tr><td>Message templates</td><td>Confirmation and reminders</td></tr><tr><td>CRM schema</td><td>Record fields and statuses</td></tr><tr><td>Routines</td><td>Front-desk SOP and daily close checklist</td></tr></tbody></table></div></div>');
  }
  if (page === "ops-dashboard.html") {
    walkthrough("#demo .panel", [["Use the week, channel and service filters.", "#f-week"],["Read the KPI cards for the selection.", "#kpis"],["Compare appointments per day and bookings by channel.", "#c-day"],["Read the pivot: outcome by service.", "#pivot"],["Check reconciliation and QA issues in Proof.", "#recon"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — operations reporting</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Workbook structure</td><td>Raw, reference and dashboard tabs</td></tr><tr><td>KPI definitions</td><td>Formulas and interpretation</td></tr><tr><td>QA checks</td><td>Blank, duplicate, unknown value checks</td></tr><tr><td>Weekly routine</td><td>SOP and summary template</td></tr></tbody></table></div></div>');
  }
  if (page === "billing-tracker.html") {
    walkthrough("#demo .panel", [["Change the “as of” date and watch statuses update.", "#asof"],["Read outstanding, overdue and days-to-paid KPIs.", "#bk"],["Run the reminder sequence.", "#run-rem"],["Mark an invoice paid and see KPIs and aging change.", "#inv"],["Review the month-end checklist.", "#mec"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — billing follow-up</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Invoice log structure</td><td>Fields and status rules</td></tr><tr><td>Reminder schedule</td><td>Steps, timing and templates</td></tr><tr><td>Escalation rule</td><td>14+ days overdue to manager</td></tr><tr><td>Month-end</td><td>Checklist and summary template</td></tr></tbody></table></div></div>');
  }
  if (page === "data-cleanup.html") {
    walkthrough("#demo .panel", [["Start with Raw only to see the messy export.", "#view-seg"],["Move to Split and compare rows across the divider.", "#split"],["Switch to Cleaned only and note highlighted changed cells.", "#clean"],["Review changes by field.", "#field-changes"],["Check the accuracy figures and data dictionary in Proof.", "#acc"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — master data</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Original export</td><td>Untouched copy</td></tr><tr><td>Cleaned master list</td><td>Standardised records with IDs</td></tr><tr><td>Rules &amp; mappings</td><td>Cleaning rules, channel mapping</td></tr><tr><td>Data dictionary</td><td>Fields, types, allowed values</td></tr><tr><td>Exception list &amp; change log</td><td>Unresolved items and what changed</td></tr></tbody></table></div></div>');
  }
  if (page === "sop-library.html") {
    walkthrough("#demo .panel", [["Follow the process map from enquiry to follow-up.", "#demo svg"],["Open each SOP tab, or show all three.", "#sop-tabs"],["Search for a step, e.g. “consent”.", "#sop-search"],["Tick onboarding steps in the checklist.", "#ob"],["Review the version log and document control.", "#proof"]]);
    appendTo("handoff", '<div class="panel" style="margin-top:1.2rem"><div class="panel-head">Handover pack — documentation</div><div class="table-scroll"><table><thead><tr><th>Item</th><th>Contents</th></tr></thead><tbody><tr><td>Process map</td><td>Enquiry to follow-up, with decision points</td></tr><tr><td>SOP set</td><td>Intake, AI call QA, client onboarding</td></tr><tr><td>Checklists</td><td>Onboarding and quality checks</td></tr><tr><td>RACI &amp; escalation</td><td>Responsibilities and escalation paths</td></tr><tr><td>Version log</td><td>History of changes</td></tr></tbody></table></div></div>');
  }
  if (page === "index.html") {
    $("#evidence").insertAdjacentHTML("beforeend", '');
    appendTo("evidence", '<div class="grid g2" style="margin-top:1.2rem"><div class="card"><h3>Each project ends with a handover pack</h3><p class="muted" style="margin:0">Every project page lists what would be handed over: definitions, schemas, templates, routines and logs. This shows the work is built to be run by others.</p></div><div class="card"><h3>Guided walkthroughs</h3><p class="muted" style="margin:0">Each live demo has a step-by-step walkthrough that points to the relevant control, for readers who want a short guided pass.</p></div></div>');
  }
  if (page === "about.html") {
    const b = $$("main section.block");
    b[2].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><h3>Handover standard</h3><div class="panel table-scroll"><table><thead><tr><th>Principle</th><th>Meaning</th></tr></thead><tbody><tr><td>Runnable by others</td><td>A colleague can operate the workflow from the SOPs alone</td></tr><tr><td>Traceable</td><td>Schemas, versions and incidents are logged</td></tr><tr><td>Checked</td><td>Quality gates passed before handover</td></tr><tr><td>Maintainable</td><td>Review schedule and change procedure defined</td></tr></tbody></table></div></div>');
  }

  /* site-wide circuit 4 */
  // consistent handoff heading label
  $$("#handoff .eyebrow").forEach(e => { if (!/handoff/i.test(e.textContent)) e.textContent = "Handoff · " + e.textContent; });
  // print button on project pages
  if ($("#handoff")) { const pn = $("[data-prevnext]"); if (pn) pn.insertAdjacentHTML("beforebegin", '<p class="no-print" style="margin-top:1rem"><button class="btn small" type="button" id="print-page">Print this case study</button></p>'); const pb = $("#print-page"); if (pb) pb.onclick = () => { $$("details").forEach(d => d.open = true); print(); }; }

  /* ---- circuit 4 completion ---- */
  const FAQ = {
    "voice-receptionist.html": [["Is this connected to a real phone line?","No. It is a browser simulation of the production pattern used for the Car Dealership AI Voice Assistant, using sample calls."],["How are outcomes decided?","In production, an LLM classifies the transcript using a guardrailed prompt and a fixed output schema. The demo uses the same outcome values."],["What happens to unclear calls?","They are marked “Needs review” and checked manually."]],
    "intake-scheduling.html": [["Where are bookings stored?","Only in this browser (localStorage). Reset demo data clears them."],["Can a taken slot be booked?","No. Taken slots are disabled."],["Are reminders really sent?","No. The sequence is simulated to show the order and content."]],
    "ops-dashboard.html": [["Is this real clinic data?","No. It is generated sample data for illustration."],["How is the pivot built?","It counts records by service and outcome, the same structure a spreadsheet pivot table produces."],["What does XLOOKUP add?","It brings reference values such as duration into each row and flags unknown services."]],
    "billing-tracker.html": [["How is overdue calculated?","From the due date and the selected as-of date."],["What does marking paid do?","It sets the payment date to the as-of date and recalculates KPIs, aging and reconciliation."],["Are reminders sent?","No. The run is simulated and lists which reminder each unpaid invoice would receive."]],
    "data-cleanup.html": [["Is the data real?","No. Records are invented sample data with typical data-entry issues."],["Why are duplicates struck through?","They match another record after normalisation and were removed after review."],["What if records conflict?","They go to an exception list rather than being merged automatically."]],
    "sop-library.html": [["Are these SOPs from a specific client?","No. They are representative procedures written for this showcase."],["How are changes tracked?","Through the version log and document control rules."],["Can they be printed?","Yes, with the print button at the end of the page."]]
  };
  if (FAQ[page]) appendTo("handoff", '<div style="margin-top:1.2rem"><h3>Questions about this demo</h3>' + FAQ[page].map(([q,a]) => '<details class="acc"><summary>'+q+'</summary><div class="body"><p class="muted" style="margin:0">'+a+'</p></div></details>').join("") + '</div>');

  const GLOSS = [["Guardrail","A rule that limits what an AI assistant may say or do"],["Webhook","An automatic message sent from one system to another when an event happens"],["Schema","The agreed set of fields and formats for a record"],["Outcome","The classified result of a call"],["Master data","The single standardised list of core records"],["Pivot table","A summary table grouping and counting records"],["RACI","Responsible, Accountable, Consulted, Informed"],["Aging","Grouping unpaid invoices by how overdue they are"]];
  if (page !== "index.html") { const pn = $("[data-prevnext]"); if (pn) pn.insertAdjacentHTML("beforebegin", '<details class="acc" style="margin-top:1.2rem"><summary>Glossary of terms used on this site</summary><div class="body"><dl class="kv">'+GLOSS.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join("")+'</dl></div></details>'); }

  const SKILLS = {
    "voice-receptionist.html": ["Conversation design","Prompt guardrails","Outcome classification","Webhook integration","Output auditing","Schema design"],
    "intake-scheduling.html": ["Intake administration","Calendar management","Form validation","Reminder workflows","CRM records"],
    "ops-dashboard.html": ["KPI definition","Pivot tables","XLOOKUP","Data QA","Weekly reporting"],
    "billing-tracker.html": ["Invoice logging","Overdue follow-up","Reminder templates","Reconciliation","Month-end close"],
    "data-cleanup.html": ["Data entry","Standardisation","Deduplication","Data dictionary","Accuracy checks"],
    "sop-library.html": ["Process mapping","SOP writing","Onboarding","RACI","Version control"]
  };
  if (SKILLS[page]) { const h = $("#handoff .section-head"); if (h) h.insertAdjacentHTML("afterend", '<div class="chips" style="margin:-.6rem 0 1.2rem"><span class="small-note" style="align-self:center">Skills shown:</span>'+SKILLS[page].map(s=>'<span class="badge">'+s+'</span>').join("")+'</div>'); }

  if (page === "index.html") {
    appendTo("evidence", '<div class="panel table-scroll" style="margin-top:1.2rem"><div class="panel-head">What each project hands over</div><table><thead><tr><th>Project</th><th>Handover pack includes</th></tr></thead><tbody><tr><td><a href="voice-receptionist.html">AI voice receptionist</a></td><td>Conversation design, prompt &amp; guardrails, schema, integration map, QA routine</td></tr><tr><td><a href="intake-scheduling.html">Intake &amp; scheduling</a></td><td>Form definition, calendar rules, message templates, CRM schema, routines</td></tr><tr><td><a href="ops-dashboard.html">Ops dashboard</a></td><td>Workbook structure, KPI definitions, QA checks, weekly routine</td></tr><tr><td><a href="billing-tracker.html">Billing tracker</a></td><td>Log structure, reminder schedule, escalation rule, month-end</td></tr><tr><td><a href="data-cleanup.html">Data cleanup</a></td><td>Original export, master list, rules, data dictionary, exceptions</td></tr><tr><td><a href="sop-library.html">SOP library</a></td><td>Process map, SOP set, checklists, RACI, version log</td></tr></tbody></table></div>');
    appendTo("evidence", '<details class="acc" style="margin-top:1.2rem"><summary>Glossary of terms used on this site</summary><div class="body"><dl class="kv">'+GLOSS.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join("")+'</dl></div></details>');
  }
  if (page === "about.html") {
    const b = $$("main section.block");
    b[b.length-1].insertAdjacentHTML("beforeend", '<div class="wrap" style="margin-top:1.4rem"><h3>Handover pack checklist</h3><div class="grid g3"><div class="card"><b>Build</b><p class="small-note muted">Configuration notes, conversation logic, integration map</p></div><div class="card"><b>Data</b><p class="small-note muted">Schema, data dictionary, QA results</p></div><div class="card"><b>Operations</b><p class="small-note muted">SOPs, checklists, review schedule, version log</p></div></div></div>');
    b[b.length-1].insertAdjacentHTML("beforeend", '<div class="wrap"><details class="acc" style="margin-top:1.2rem"><summary>Glossary of terms used on this site</summary><div class="body"><dl class="kv">'+GLOSS.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join("")+'</dl></div></details></div>');
  }

  /* ===================== CIRCUIT 5: visual hierarchy & summaries ===================== */
  // key takeaways per project
  const TAKE = {
    "voice-receptionist.html": ["Every call ends as a structured row: outcome, intent, priority, follow-up.", "Guardrails stop price quotes and invented availability, and route unclear calls to review.", "The integration path and payload are documented, so failures can be traced."],
    "intake-scheduling.html": ["One form validates details, consent and slot before a booking is accepted.", "Taken slots cannot be double-booked; cancellations release them.", "Each booking produces the same CRM record structure."],
    "ops-dashboard.html": ["Filters, KPIs, charts and pivot update together.", "QA issues are identified and their effect explained.", "Totals reconcile between KPI and pivot."],
    "billing-tracker.html": ["Status and reminder step are calculated from dates, not judged.", "Aging shows where overdue value sits.", "Month-end follows a fixed checklist."],
    "data-cleanup.html": ["Cleaning rules are explicit per field.", "Duplicates are matched on normalised keys and reviewed.", "Accuracy is checked against a data dictionary."],
    "sop-library.html": ["Procedures are mapped, written and checked.", "Responsibilities and escalation paths are defined.", "Changes are versioned and reviewed."]
  };
  if (TAKE[page]) { const hero = $(".page-hero .wrap"); hero.insertAdjacentHTML("beforeend", '<div class="takeaways" style="margin-top:1.2rem;display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem">'+TAKE[page].map((t,i)=>'<div style="border-top:2px solid var(--brand);padding-top:.6rem"><span class="small-note" style="font-weight:700;letter-spacing:.08em">KEY POINT 0'+(i+1)+'</span><p style="margin:.2rem 0 0;font-size:.95rem">'+t+'</p></div>').join("")+'</div>'); }
  const st5 = document.createElement("style"); st5.textContent = "@media (max-width:800px){.takeaways{grid-template-columns:1fr!important}}"; document.head.appendChild(st5);

  // section labels in nav already; add project number chip in nav current? skip
  if (page === "index.html") {
    // number project cards
    const num = () => $$("#project-cards article").forEach((a,i) => { if ($(".pnum", a)) return; const s = document.createElement("span"); s.className = "pnum"; s.textContent = "0"+(i+1); s.style.cssText = "font-family:var(--serif);font-size:1.6rem;color:var(--accent);float:right;line-height:1"; a.prepend(s); });
    num(); new MutationObserver(num).observe($("#project-cards"), {childList:true});
    $(".hero .wrap").insertAdjacentHTML("beforeend", '<div class="chips" style="margin-top:1.6rem"><span class="small-note" style="align-self:center">Core toolset:</span>'+["Bland.ai","Make.com","ChatGPT / LLMs","REST APIs & webhooks","Google Sheets","Excel","Jane App"].map(t=>'<span class="badge">'+t+'</span>').join("")+'</div>');
  }
  if (page === "about.html") {
    $(".page-hero .wrap").insertAdjacentHTML("beforeend", '<nav class="secnav" aria-label="On this page" id="about-nav"></nav>');
    const bl = $$("main section.block"); bl.forEach((s,i) => { if (!s.id) s.id = "about-" + i; const t = $(".eyebrow", s)?.textContent || $("h2", s)?.textContent || "Section"; $("#about-nav").insertAdjacentHTML("beforeend", '<a href="#'+s.id+'">'+esc(t)+'</a>'); });
  }

  /* system diagrams: replace nothing, add compact architecture summaries */
  if (page === "voice-receptionist.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data lineage</h3><div class="flow"><div class="node"><b>Audio</b><small>caller speech</small></div><div class="arr">→</div><div class="node"><b>Transcript</b><small>Bland.ai</small></div><div class="arr">→</div><div class="node"><b>Structured JSON</b><small>LLM classification</small></div><div class="arr">→</div><div class="node"><b>Sheet row</b><small>call log</small></div><div class="arr">→</div><div class="node"><b>Follow-up record</b><small>sales / QA queue</small></div></div></div>');
  if (page === "intake-scheduling.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data lineage</h3><div class="flow"><div class="node"><b>Intake form</b><small>validated fields</small></div><div class="arr">→</div><div class="node"><b>Calendar</b><small>slot reserved</small></div><div class="arr">→</div><div class="node"><b>Messages</b><small>confirmation, reminders</small></div><div class="arr">→</div><div class="node"><b>CRM record</b><small>status tracked</small></div></div></div>');
  if (page === "ops-dashboard.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data lineage</h3><div class="flow"><div class="node"><b>Raw export</b><small>appointment records</small></div><div class="arr">→</div><div class="node"><b>QA checks</b><small>blanks, duplicates, unknowns</small></div><div class="arr">→</div><div class="node"><b>Reference lookups</b><small>XLOOKUP</small></div><div class="arr">→</div><div class="node"><b>Pivot &amp; charts</b><small>summaries</small></div><div class="arr">→</div><div class="node"><b>Weekly report</b><small>with exceptions</small></div></div></div>');
  if (page === "billing-tracker.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data lineage</h3><div class="flow"><div class="node"><b>Invoice issued</b><small>log entry</small></div><div class="arr">→</div><div class="node"><b>Status rules</b><small>as-of date</small></div><div class="arr">→</div><div class="node"><b>Reminders</b><small>schedule</small></div><div class="arr">→</div><div class="node"><b>Payment</b><small>paid on</small></div><div class="arr">→</div><div class="node"><b>Month-end</b><small>reconciliation</small></div></div></div>');
  if (page === "data-cleanup.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Data lineage</h3><div class="flow"><div class="node"><b>Raw export</b><small>untouched copy</small></div><div class="arr">→</div><div class="node"><b>Normalise</b><small>field rules</small></div><div class="arr">→</div><div class="node"><b>Map lists</b><small>controlled values</small></div><div class="arr">→</div><div class="node"><b>Deduplicate</b><small>reviewed</small></div><div class="arr">→</div><div class="node"><b>Validate</b><small>data dictionary</small></div></div></div>');
  if (page === "sop-library.html") appendTo("proof", '<div class="card" style="margin-top:1.2rem"><h3>Documentation lineage</h3><div class="flow"><div class="node"><b>Observe</b><small>how work is done</small></div><div class="arr">→</div><div class="node"><b>Map</b><small>process &amp; decisions</small></div><div class="arr">→</div><div class="node"><b>Write</b><small>SOP &amp; checks</small></div><div class="arr">→</div><div class="node"><b>Train</b><small>onboarding</small></div><div class="arr">→</div><div class="node"><b>Maintain</b><small>version log</small></div></div></div>');

  /* site-wide circuit 5: consistent figure captions for panels with sample data */
  $$(".panel").forEach(p => { const h = $(".panel-head", p); if (h && $(".demo-tag", h) && !$(".figcap", p) && p.closest("#demo")) { p.insertAdjacentHTML("beforeend", '<div class="figcap small-note" style="padding:.45rem 1rem;border-top:1px solid var(--line);background:#fbfaf7">Sample data for illustration; behaviour reflects the workflow logic.</div>'); } });
})();
