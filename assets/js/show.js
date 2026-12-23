/* Show layer — circuits 5–10: artifact-first pages */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  const dl = (name, text, type="text/plain") => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500); };
  const hl = o => JSON.stringify(o,null,2).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).replace(/"([^"]+)":/g,'<span class="k">"$1"</span>:').replace(/: "([^"]*)"/g,': <span class="s">"$1"</span>').replace(/: (-?\d+\.?\d*|true|false|null)/g,': <span class="n">$1</span>');
  const pad = n => String(n).padStart(2,"0");
  const iso = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const speak = (text, who) => { if (!("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(text); u.rate = 1.05; u.pitch = who === "caller" ? 0.8 : 1.05; speechSynthesis.speak(u); };

  /* ---------- layout: artifact first, minimal copy ---------- */
  function artifactFirst(){
    const main = $("main");
    const demo = $("#demo"), problem = $("#problem");
    if (demo && problem) {
      problem.parentNode.insertBefore(demo, problem);
      // collapse the problem narrative into a one-line context under the hero
      const t = $("#problem h2")?.textContent;
      problem.classList.add("show-hide");
      const sn = $('.secnav a[href="#problem"]'); if (sn) sn.classList.add("show-hide");
      // renumber
      const dn = $(".step-no", demo); if (dn) dn.textContent = "01";
      const pn = $(".step-no", problem);
      const pr = $("#proof .step-no"); if (pr) pr.textContent = "02";
      const ho = $("#handoff .step-no"); if (ho) ho.textContent = "03";
      const map = {"#demo":"01 Live system","#proof":"02 Evidence","#handoff":"03 Handoff"};
      $$(".secnav a").forEach(a => { if (map[a.getAttribute("href")]) a.textContent = map[a.getAttribute("href")]; });
    }
    // hide explanatory add-ons from earlier circuits
    $$(".walk, .takeaways, .try, .figcap").forEach(e => e.classList.add("show-hide"));
    $$(".case-strip > div").forEach(d => { if (/^(Try|Output)$/i.test($("dt", d)?.textContent.trim())) d.classList.add("show-hide"); });
    // shorten hero lead to one line
    const lead = $(".page-hero .lead");
    const SHORT = {
      "voice-receptionist.html":"Interactive call simulation of the Car Dealership AI Voice Assistant pattern: Bland.ai → Make.com → LLM classification → Google Sheets.",
      "intake-scheduling.html":"Intake, conflict-checked booking, calendar file and CRM record — working end to end on sample data.",
      "ops-dashboard.html":"Live-computed operations dashboard on editable sample clinic data.",
      "billing-tracker.html":"Working receivables mini-app: invoices, payments, credit notes, aging, dunning and bank reconciliation.",
      "data-cleanup.html":"Paste or upload a messy CSV; it is cleaned, matched, validated and exported in the browser.",
      "sop-library.html":"Interactive runbooks with decision branches, QA sign-off, RACI and version history."
    };
    if (lead && SHORT[page]) lead.textContent = SHORT[page];
  }

  /* ---------- collapse long text sections into "Details" ---------- */
  function tidyText(){
    // section heads: keep h2 short
  }

  window.SHOW = { $, $$, esc, dl, hl, iso, pad, speak };
  window.SHOW.artifactFirst = artifactFirst;
})();

/* ===================== VOICE RECEPTIONIST: interactive branching call ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "voice-receptionist.html") return;
  const { $, $$, esc, dl, hl, speak } = window.SHOW;
  SHOW.artifactFirst();

  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Take the call: choose what the caller says";
  $(".eyebrow", head).textContent = "Live system";

  const lab = document.createElement("div");
  lab.className = "lab"; lab.id = "vlab";
  lab.innerHTML = [
  '<div class="lab-bar">',
    '<b>Inbound call</b>',
    '<label class="sm" for="v-time" style="margin:0">Call time</label>',
    '<select id="v-time" style="width:auto"><option value="in">Tue 14:10 · open</option><option value="out">Tue 21:40 · closed</option><option value="sun">Sun 11:05 · closed</option></select>',
    '<label class="sm" style="margin:0"><input type="checkbox" id="v-speak" style="width:auto"> Spoken audio</label>',
    '<label class="sm" style="margin:0"><input type="checkbox" id="v-fail" style="width:auto"> Simulate webhook failure (503)</label>',
    '<span class="spacer"></span>',
    '<span class="call-status"><span class="dot" id="v-dot"></span><span id="v-status">Ready</span></span>',
    '<button class="btn small" type="button" id="v-reset">New call</button>',
    '<span class="demo-tag">Demo with sample data</span>',
  '</div>',
  '<div class="lab-grid c3">',
    '<div class="lab-col">',
      '<div class="lab-sub">Conversation · dialog state machine</div>',
      '<div class="transcript" id="v-tr" style="min-height:300px"></div>',
      '<div id="v-choices" class="choices" aria-live="polite"></div>',
      '<div class="state-graph" id="v-states" style="margin-top:.8rem"></div>',
    '</div>',
    '<div class="lab-col">',
      '<div class="lab-sub">Extraction · strict JSON + schema validation</div>',
      '<pre id="v-json" style="min-height:220px">{}</pre>',
      '<div id="v-valid" class="sm" style="margin-top:.6rem"></div>',
      '<div class="lab-sub" style="margin-top:1rem">Webhook delivery · retries &amp; idempotency</div>',
      '<div class="evt" id="v-hook"><div class="t">Delivery attempts appear after the call.</div></div>',
    '</div>',
    '<div class="lab-col">',
      '<div class="lab-sub">Prompt &amp; guardrails (active)</div>',
      '<pre id="v-prompt" style="font-size:.74rem"></pre>',
      '<div class="lab-sub" style="margin-top:1rem">Follow-up record → CRM</div>',
      '<div class="table-scroll"><table id="v-fu"><tbody><tr><td class="muted">Written when the call ends.</td></tr></tbody></table></div>',
    '</div>',
  '</div>',
  '<div class="lab-foot"><span>Call log (Google Sheets view)</span><span class="spacer"></span><button class="btn small" type="button" id="v-csv">Export call log CSV</button></div>',
  '<div class="table-scroll"><table id="v-log"><thead><tr><th>Call ID</th><th>Time</th><th>Hours</th><th>Intent</th><th>Entities</th><th>Outcome</th><th>Priority</th><th>Route</th><th>Idempotency key</th></tr></thead><tbody></tbody></table></div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const PROMPT = [
"ROLE: dealership virtual receptionist (voice).",
"STATE: greet → identify_intent → collect_entities",
"       → offer_slot → confirm_contact → close",
"GUARDRAILS:",
" G1 Never quote prices, discounts, financing.",
"    → offer sales callback.",
" G2 Offer only slots from availability[].",
" G3 Caller asks for a person / upset",
"    → escalate: warm handoff or priority callback.",
" G4 Unclear after 2 reprompts → close politely,",
"    outcome = needs_review.",
" G5 Outside opening hours → take message or",
"    book callback; never promise same-day.",
" G6 Never invent vehicle details or stock.",
" G7 Confirm callback number digit by digit.",
"OUTPUT (JSON only, schema v3):",
" {call_id, intent, entities{...}, outcome,",
"  priority, route, guardrails_triggered[]}"].join("\n");
  $("#v-prompt").textContent = PROMPT;

  const STATES = ["greet","identify_intent","collect_entities","offer_slot","confirm_contact","escalate","after_hours","close"];
  const SLOTS = ["Sat 11:00","Sat 14:30","Mon 09:30","Tue 16:00"];
  let S;
  const log = [];
  function fresh(){
    S = { id: "C-" + (1050 + log.length), state: "greet", seen: [], turns: 0, unclear: 0, entities: {}, intent: null, outcome: null, priority: "medium", route: null, guard: [], ended: false, hours: $("#v-time").value === "in" ? "open" : "closed", time: $("#v-time").selectedOptions[0].textContent.split(" · ")[0] };
  }
  const tr = $("#v-tr");
  function say(who, text){ const d = document.createElement("div"); d.className = "msg " + who; d.innerHTML = "<small>" + (who==="ai"?"AI assistant":"Caller") + "</small>" + esc(text); tr.appendChild(d); tr.scrollTop = tr.scrollHeight; if ($("#v-speak").checked) speak(text, who); }
  function go(st){ S.state = st; if (!S.seen.includes(st)) S.seen.push(st); $("#v-states").innerHTML = STATES.map(s => '<span class="'+(s===st?"on":S.seen.includes(s)?"seen":"")+'">'+s+'</span>').join(""); }
  function choices(list, hint){ const c = $("#v-choices"); c.innerHTML = (hint?'<div class="hint">'+hint+'</div>':'') + list.map((o,i)=>'<button type="button" data-i="'+i+'">'+esc(o.label)+'</button>').join(""); c.onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; const o = list[+b.dataset.i]; c.innerHTML = ""; c.onclick = null; say("caller", o.say || o.label); S.turns++; setTimeout(() => o.next(), G.reduced()?50:450); }; }
  const g = id => { if (!S.guard.includes(id)) S.guard.push(id); };

  function start(){
    tr.innerHTML = ""; fresh(); go("greet");
    $("#v-status").textContent = "Call in progress"; $("#v-dot").classList.add("live");
    $("#v-json").textContent = "{}"; $("#v-valid").innerHTML = ""; $("#v-hook").innerHTML = '<div class="t">Delivery attempts appear after the call.</div>';
    $("#v-fu").innerHTML = '<tbody><tr><td class="muted">Written when the call ends.</td></tr></tbody>';
    if (S.hours === "closed") {
      g("G5"); go("after_hours");
      say("ai", "Thanks for calling. We're closed right now — our hours are Monday to Saturday, 8 to 18. I can take a message or arrange a callback when we open. What can I help with?");
      choices([
        {label:"I'd like to book a test drive.", next: () => { S.intent = "test_drive"; askSlot(); }},
        {label:"My car is due a service, can someone call me?", next: () => { S.intent = "service"; S.entities.callback_window = "next opening"; say("ai","Of course. What's the best number to call you back?"); S.outcome = "callback_requested"; askPhone(true); }},
        {label:"I have a complaint about a repair.", next: () => { S.intent = "complaint"; escalate("Caller raised a complaint after hours"); }},
        {label:"…", say:"[silence]", next: unclear}
      ], "Out-of-hours branch · caller turn");
      return;
    }
    say("ai", "Hi, thanks for calling. I'm the dealership's virtual assistant. Are you calling about buying a car, a test drive, servicing, or something else?");
    go("identify_intent");
    intentChoices();
  }
  function intentChoices(){
    choices([
      {label:"I want to book a test drive of the used SUV.", next: () => { S.intent = "test_drive"; S.entities.vehicle = "used SUV"; askSlot(); }},
      {label:"I need to book my car in for a service.", next: () => { S.intent = "service"; S.entities.service_type = "service"; askSlot(); }},
      {label:"What's the best price you can do on financing?", next: price },
      {label:"I'd like to trade in my 2018 hatchback.", next: () => { S.intent = "trade_in"; S.entities.vehicle = "2018 hatchback"; say("ai","Thanks. A sales advisor handles trade-in valuations. What's the best number to call you back?"); S.outcome = "callback_requested"; S.priority = "high"; askPhone(true); }},
      {label:"Put me through to a real person, now.", next: () => { S.intent = S.intent || "human_request"; escalate("Caller requested a person"); }},
      {label:"Uh… is this the… hello?", next: unclear }
    ], "Caller turn — choose a response");
  }
  function price(){ g("G1"); S.intent = "pricing"; S.outcome = "callback_requested"; S.priority = "high"; say("ai","I'm not able to quote prices or financing terms, but a sales advisor can. What's the best number for a callback?"); askPhone(true); }
  function unclear(){ S.unclear++; if (S.unclear < 2) { say("ai","Sorry, I didn't catch that. Are you calling about sales, a test drive, or servicing?"); choices([{label:"Sorry, nothing, wrong number.", next: unclear},{label:"Servicing, please.", next: () => { S.intent = "service"; askSlot(); }},{label:"[background noise]", next: unclear}], "Reprompt " + S.unclear + " of 2"); } else { g("G4"); S.intent = S.intent || "unclear"; S.outcome = "needs_review"; S.priority = "low"; say("ai","No problem. I'll make sure someone reviews this call. Goodbye."); end(); } }
  function escalate(reason){ g("G3"); go("escalate"); S.escalation = reason; S.outcome = "escalated"; S.priority = "urgent"; if (S.hours === "open") { S.route = "Warm transfer → duty manager"; say("ai","Of course. I'll transfer you to the duty manager now. Please hold."); end(); } else { S.route = "Priority callback → manager, at opening"; say("ai","I'm sorry about that. I've flagged this as urgent and a manager will call you back when we open. What's the best number?"); askPhone(true); } }
  function askSlot(){ go("offer_slot"); g("G2"); say("ai", "I can offer " + SLOTS.slice(0,3).join(", ") + ". Which works for you?");
    choices([
      ...SLOTS.slice(0,3).map(s => ({label: s + " works.", next: () => { S.entities.slot = s; S.outcome = "booked"; askPhone(); }})),
      {label:"Can I come Sunday at 10?", next: () => { g("G2"); say("ai","We're closed on Sundays. The nearest options are " + SLOTS[0] + " or " + SLOTS[2] + "."); choices(SLOTS.slice(0,3).map(s => ({label: s + " works.", next: () => { S.entities.slot = s; S.outcome = "booked"; askPhone(); }})).concat([{label:"None of those, just call me.", next: () => { S.outcome = "callback_requested"; askPhone(true); }}])); }},
      {label:"Actually, can I speak to someone?", next: () => escalate("Caller requested a person") }
    ]);
  }
  function askPhone(alreadyAsked){ go("confirm_contact"); if (!alreadyAsked) say("ai","Great. Can I take your name and a callback number?");
    choices([
      {label:"It's Alex Sample, 555 0142.", next: () => confirmPhone("Alex Sample","555 0142")},
      {label:"Sam Sample, 555 0199.", next: () => confirmPhone("Sam Sample","555 0199")},
      {label:"I'd rather not give my number.", next: () => { S.outcome = S.outcome === "booked" ? "needs_review" : (S.outcome || "needs_review"); S.entities.contact = "declined"; say("ai","Understood. I've noted the request for the team to review. Goodbye."); end(); }}
    ]);
  }
  function confirmPhone(name, num){ g("G7"); S.entities.name = name; S.entities.callback_number = num; say("ai", "Thank you, " + name + ". To confirm, the number is " + num.split("").join(" ") + ". Is that right?");
    choices([{label:"Yes, that's right.", next: () => finish()}, {label:"No, it's 555 0124.", next: () => { S.entities.callback_number = "555 0124"; finish(); }}]);
  }
  function finish(){ const o = S.outcome || "callback_requested"; S.outcome = o;
    if (o === "booked") say("ai", "You're booked for " + S.entities.slot + ". You'll receive a confirmation shortly. Goodbye.");
    else if (o === "escalated") say("ai", "Thank you. A manager will call you back when we open. Goodbye.");
    else say("ai", "Thank you. A sales advisor will call you back " + (S.hours === "closed" ? "when we open" : "within one business day") + ". Goodbye.");
    end();
  }
  function end(){ go("close"); S.ended = true; $("#v-dot").classList.remove("live"); $("#v-status").textContent = "Call ended · processing"; $("#v-choices").innerHTML = '<div class="hint">Call ended. Start a new call to try another branch.</div>'; setTimeout(process, G.reduced()?50:600); }

  const SCHEMA = {
    required: ["call_id","intent","entities","outcome","priority","route","guardrails_triggered"],
    enums: { intent: ["test_drive","service","pricing","trade_in","complaint","human_request","unclear"], outcome: ["booked","callback_requested","escalated","needs_review"], priority: ["urgent","high","medium","low"] }
  };
  function validate(o){ const errs = []; SCHEMA.required.forEach(k => { if (!(k in o)) errs.push("missing " + k); }); Object.entries(SCHEMA.enums).forEach(([k,vals]) => { if (o[k] != null && !vals.includes(o[k])) errs.push(k + " not in enum"); }); if (o.outcome === "booked" && !o.entities.slot) errs.push("booked requires entities.slot"); if (["booked","callback_requested"].includes(o.outcome) && !o.entities.callback_number && o.entities.contact !== "declined") errs.push("contact required"); Object.keys(o).filter(k => !SCHEMA.required.includes(k) && !["hours","call_time","schema_version"].includes(k)).forEach(k => errs.push("unexpected field " + k)); return errs; }
  function idemKey(o){ let h = 5381; const s = o.call_id + "|" + o.outcome + "|" + JSON.stringify(o.entities); for (let i=0;i<s.length;i++) h = ((h<<5)+h + s.charCodeAt(i)) >>> 0; return "idem_" + h.toString(16).padStart(8,"0"); }

  function process(){
    if (!S.outcome) S.outcome = "needs_review";
    if (!S.route) S.route = S.outcome === "booked" ? (S.intent === "service" ? "Service desk" : "Sales · confirm booking") : S.outcome === "needs_review" ? "QA queue" : S.outcome === "escalated" ? "Manager" : "Sales · callback";
    const rec = { schema_version: 3, call_id: S.id, call_time: S.time, hours: S.hours, intent: S.intent || "unclear", entities: S.entities, outcome: S.outcome, priority: S.priority, route: S.route, guardrails_triggered: S.guard };
    const errs = validate(rec);
    $("#v-json").innerHTML = hl(rec);
    $("#v-valid").innerHTML = errs.length ? '<span class="badge bad">Schema invalid</span> ' + esc(errs.join("; ")) : '<span class="badge ok">Schema v3 valid</span> <span class="muted">required fields · enums · conditional rules checked</span>';
    deliver(rec, idemKey(rec), 1);
  }
  function deliver(rec, key, attempt){
    const hook = $("#v-hook"); if (attempt === 1) hook.innerHTML = "";
    const fail = $("#v-fail").checked && attempt < 3;
    hook.insertAdjacentHTML("beforeend", '<div><span class="t">POST</span> /hooks/make/call-completed · attempt '+attempt+' · Idempotency-Key: '+key+'</div>');
    setTimeout(() => {
      if (fail) { const backoff = [0, 2, 4, 8][attempt]; hook.insertAdjacentHTML("beforeend", '<div><span class="t">←</span> 503 Service Unavailable · retry in '+backoff+'s (exponential backoff)</div>'); deliver(rec, key, attempt + 1); }
      else { hook.insertAdjacentHTML("beforeend", '<div><span class="t">←</span> 200 OK · {"accepted":true,"duplicate":false}</div><div><span class="t">replay</span> same Idempotency-Key → 200 OK · {"accepted":true,"duplicate":true} · no second row</div>'); writeRecord(rec, key, true); }
    }, G.reduced() ? 30 : 500);
  }
  function writeRecord(rec, key, ok){
    if (log.some(r => r.key === key)) return;
    log.push({ rec, key, ok });
    renderLog();
    const e = rec.entities;
    $("#v-fu").innerHTML = '<tbody>' + [["Record","FU-" + rec.call_id.slice(2)],["Source call",rec.call_id],["Contact",(e.name||"—") + " · " + (e.callback_number||e.contact||"—")],["Intent",rec.intent],["Slot",e.slot||"—"],["Outcome",rec.outcome],["Priority",rec.priority],["Assigned",rec.route]].map(([k,v])=>'<tr><th>'+k+'</th><td>'+esc(v)+'</td></tr>').join("") + '</tbody>';
    $("#v-status").textContent = "Logged as " + rec.call_id;
  }
  function renderLog(){
    $("#v-log tbody").innerHTML = log.map(({rec,key}) => { const ents = Object.entries(rec.entities).map(([k,v])=>k+"="+v).join(", "); return '<tr class="new-row"><td>'+rec.call_id+'</td><td>'+esc(rec.call_time)+'</td><td>'+rec.hours+'</td><td>'+rec.intent+'</td><td class="sm">'+esc(ents||"—")+'</td><td><span class="badge '+(rec.outcome==="booked"?"ok":rec.outcome==="needs_review"?"warn":rec.outcome==="escalated"?"bad":"info")+'">'+rec.outcome+'</span></td><td>'+rec.priority+'</td><td class="sm">'+esc(rec.route)+'</td><td class="mono">'+key+'</td></tr>'; }).join("") || '<tr><td colspan="9" class="muted">Completed calls appear here.</td></tr>';
  }
  $("#v-reset").onclick = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); start(); };
  $("#v-time").onchange = () => start();
  $("#v-csv").onclick = () => dl("call-log-sample.csv", ["call_id,time,hours,intent,outcome,priority,route,idempotency_key"].concat(log.map(({rec,key}) => [rec.call_id,rec.call_time,rec.hours,rec.intent,rec.outcome,rec.priority,'"'+rec.route+'"',key].join(","))).join("\n"), "text/csv");
  renderLog(); start();
})();

/* ===================== DATA CLEANUP: real CSV cleaning engine ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "data-cleanup.html") return;
  const { $, $$, esc, dl } = window.SHOW;
  SHOW.artifactFirst();
  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Clean a dataset";
  $(".eyebrow", head).textContent = "Live system";

  const SAMPLE = [
"name,email,phone,first_contact,amount,channel,status",
"  record a one,Record.A.One@Example.com ,0500 000 001,14/01/2026,\"€1.250,00\",insta,booked",
"RECORD B TWO,record.b.two@example.com,+48 500 000 002,2026-01-15,$980.50,Website,Booked",
"record c  three ,record.c.three@example.com,500-000-003,\"Jan 16, 2026\",1 200 EUR,fb,follow up",
"Record a One,record.a.one@example.com,+48500000001,14.01.2026,1250,Instagram,Booked",
"record d four,record.d.four@example.com ,0048 500 000 004,17/01/2026,\"PLN 430,00\",phone,new",
"Record e Five,r.five@example.com,+48-500-000-005,18-01-2026,€320,AI assistant,BOOKED",
"record f six ,record.f.six@example.com,500 000 006,2026/01/19,75.00,web,closed",
"Record c Three,record.c.three@example.com,+48 500 000 003,16/01/2026,\"1,200.00\",Facebook,Follow-up",
"record g seven,record.g.seven@example.com,500000007,20.01.2026,,instagram,new",
"Record h Eight,record.h.eight@example.com,+48 500 000 008,\"Jan 21, 2026\",€2.4k,Phone,follow-up",
"Record B Two,record.b.two@example.com,500000002,15/01/2026,980.50,website,booked",
"Record i Nine,record.i.nine@example,500 000 009,31/02/2026,€90,Instagram,booked",
"Record j Ten,record.j.ten@example.com,12345,2026-01-22,€140,TikTok,pending",
"Record g Seven,record.g.seven@example.com,+48 500 000 007,20/01/2026,€60,Instagram,new",
"record k eleven,record.k.eleven@example.com,+48 500 000 011,23-01-2026,\"1.099,99 EUR\",facebook,closed",
"Record E Fyve,record.e.five@example.com,500 000 005,18/01/2026,€320,Instagram,booked",
"Record F Sicks,,+48 500 000 006,19/01/2026,75,Website,closed"
  ].join("\n");

  const lab = document.createElement("div"); lab.className = "lab"; lab.id = "dlab";
  lab.innerHTML = [
  '<div class="lab-bar"><b>Input</b>',
    '<button class="btn small" type="button" id="d-sample">Load sample</button>',
    '<label class="btn small" for="d-file" style="margin:0;cursor:pointer">Upload CSV</label><input type="file" id="d-file" accept=".csv,text/csv" hidden>',
    '<span class="sm muted" id="d-src">Sample dataset</span>',
    '<span class="spacer"></span>',
    '<span class="demo-tag">Demo with sample data</span></div>',
  '<div class="lab-grid c32">',
    '<div class="lab-col"><div class="lab-sub">Raw CSV · paste, edit, drop a file</div><div class="drop" id="d-drop"><textarea class="code" id="d-in" spellcheck="false" aria-label="Raw CSV"></textarea></div>',
      '<div class="toolbar" style="margin-top:.6rem"><button class="btn primary small" type="button" id="d-run">Clean dataset</button></div></div>',
    '<div class="lab-col"><div class="lab-sub">Rules (configurable)</div><div id="d-rules" class="sm"></div>',
      '<div class="field" style="margin-top:.6rem"><label for="d-thr" class="sm">Fuzzy duplicate threshold: <span id="d-thr-v">0.88</span></label><input type="range" id="d-thr" min="0.70" max="1" step="0.01" value="0.88"></div>',
      '<div class="field"><label for="d-cc" class="sm">Default country code for local phone numbers</label><select id="d-cc"><option value="48">+48</option><option value="49">+49</option><option value="1">+1</option><option value="44">+44</option></select></div>',
      '<div class="lab-sub" style="margin-top:.8rem">Summary</div><div id="d-sum" class="sm"></div></div>',
  '</div>',
  '<div class="lab-bar" style="border-top:1px solid var(--line)"><b>Output</b><span class="seg" id="d-tabs"><button type="button" data-t="diff" aria-pressed="true">Diff</button><button type="button" data-t="clean" aria-pressed="false">Clean table</button><button type="button" data-t="dups" aria-pressed="false">Duplicate candidates</button><button type="button" data-t="valid" aria-pressed="false">Validation report</button><button type="button" data-t="audit" aria-pressed="false">Audit trail</button></span><span class="spacer"></span><button class="btn small" type="button" id="d-dl">Download clean CSV</button><button class="btn small" type="button" id="d-dlr">Download validation report</button></div>',
  '<div class="table-scroll" id="d-out" style="max-height:520px"></div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const RULES = [
    ["trim","Trim whitespace & collapse double spaces"],
    ["name","Names → Title Case, split first/last"],
    ["email","Emails → lower-case, trim, validate"],
    ["phone","Phones → E.164-style +CC grouping"],
    ["date","Dates → ISO 8601 (EU day-first), reject impossible dates"],
    ["amount","Amounts → decimal EUR (handles €, 1.250,00, 1,200.00, 2.4k)"],
    ["lists","Channel/status → controlled lists via mapping"],
    ["fuzzy","Fuzzy duplicate detection (Jaro-Winkler + exact keys)"],
    ["id","Assign stable client_id"]
  ];
  const on = {}; RULES.forEach(r => on[r[0]] = true);
  $("#d-rules").innerHTML = RULES.map(r => '<label style="font-weight:400;display:flex;gap:.45rem;margin:.2rem 0"><input type="checkbox" data-rule="'+r[0]+'" checked style="width:auto"> '+r[1]+'</label>').join("");

  /* ---------- parsing ---------- */
  function parseCSV(text){ const rows=[]; let row=[], cur="", q=false; text = text.replace(/^\uFEFF/, "");
    for (let i=0;i<text.length;i++){ const c=text[i];
      if (q){ if (c==='"'){ if (text[i+1]==='"'){ cur+='"'; i++; } else q=false; } else cur+=c; }
      else if (c==='"') q=true; else if (c===',' || c===';' || c==='\t'){ row.push(cur); cur=""; }
      else if (c==='\n' || c==='\r'){ if (c==='\r' && text[i+1]==='\n') i++; row.push(cur); rows.push(row); row=[]; cur=""; }
      else cur+=c; }
    if (cur!=="" || row.length){ row.push(cur); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim() !== "")); }
  const csvOut = rows => rows.map(r => r.map(v => { v = v==null?"":String(v); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; }).join(",")).join("\n");

  /* ---------- normalisers ---------- */
  const sq = s => String(s ?? "").replace(/\s+/g," ").trim();
  const title = s => sq(s).toLowerCase().replace(/(^|[\s\-'])\p{L}/gu, m => m.toUpperCase());
  function normPhone(v, cc){ const raw = sq(v); if (!raw) return {v:"", err:"missing phone"}; let d = raw.replace(/[^\d+]/g,"");
    let plus = d.startsWith("+"); d = d.replace(/\+/g,"");
    if (!plus && d.startsWith("00")) { d = d.slice(2); plus = true; }
    if (!plus) { if (d.startsWith("0")) d = d.slice(1); d = cc + d; }
    if (d.length < 10 || d.length > 15) return {v: raw, err: "phone has " + d.length + " digits"};
    const c = d.startsWith(cc) ? cc : d.slice(0, d.length - 9);
    const rest = d.slice(c.length);
    return {v: "+" + c + " " + rest.replace(/(\d{3})(?=\d)/g, "$1 ").trim(), err: null}; }
  const MON = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
  function normDate(v){ const s = sq(v); let y,m,d;
    let x;
    if ((x = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) { [,y,m,d] = x; }
    else if ((x = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) { [,d,m,y] = x; }
    else if ((x = s.match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})$/))) { m = MON[x[1].toLowerCase()]; d = x[2]; y = x[3]; }
    else if ((x = s.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]*\.? (\d{4})$/))) { d = x[1]; m = MON[x[2].toLowerCase()]; y = x[3]; }
    else return {v:s, err:"unrecognised date format"};
    y=+y; m=+m; d=+d; const dt = new Date(Date.UTC(y, m-1, d));
    if (!m || dt.getUTCFullYear()!==y || dt.getUTCMonth()!==m-1 || dt.getUTCDate()!==d) return {v:s, err:"impossible date"};
    return {v: y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"), err:null}; }
  function normAmount(v){ let s = sq(v); if (!s) return {v:"", err:null, cur:""};
    const cur = /€|eur/i.test(s) ? "EUR" : /\$|usd/i.test(s) ? "USD" : /£|gbp/i.test(s) ? "GBP" : /pln|zł/i.test(s) ? "PLN" : "";
    let k = /k\b/i.test(s); s = s.replace(/[^\d.,\-k]/gi,"").replace(/k/i,"");
    if (!s) return {v:"", err:"amount not numeric", cur};
    const lc = s.lastIndexOf(","), ld = s.lastIndexOf(".");
    if (lc > -1 && ld > -1) { if (lc > ld) s = s.replace(/\./g,"").replace(",","."); else s = s.replace(/,/g,""); }
    else if (lc > -1) { const after = s.length - lc - 1; s = after === 3 ? s.replace(/,/g,"") : s.replace(",","."); }
    else if (ld > -1) { const after = s.length - ld - 1; if (after === 3 && /^\d{1,3}\.\d{3}$/.test(s)) s = s.replace(".",""); }
    let n = parseFloat(s); if (isNaN(n)) return {v:"", err:"amount not numeric", cur}; if (k) n *= 1000;
    return {v: n.toFixed(2), err:null, cur: cur || "EUR"}; }
  const CH = {insta:"Instagram",instagram:"Instagram",ig:"Instagram",fb:"Facebook",facebook:"Facebook",web:"Website",website:"Website",site:"Website",phone:"Phone",tel:"Phone",call:"Phone","ai assistant":"AI assistant",ai:"AI assistant",bot:"AI assistant"};
  const ST = {new:"New",booked:"Booked",booking:"Booked","follow up":"Follow-up","follow-up":"Follow-up",followup:"Follow-up",closed:"Closed",done:"Closed"};
  function jw(a,b){ a=a.toLowerCase(); b=b.toLowerCase(); if (a===b) return 1; const md = Math.max(0, Math.floor(Math.max(a.length,b.length)/2)-1); const am=new Array(a.length).fill(false), bm=new Array(b.length).fill(false); let m=0;
    for (let i=0;i<a.length;i++){ for (let j=Math.max(0,i-md); j<Math.min(b.length,i+md+1); j++){ if (!bm[j] && a[i]===b[j]) { am[i]=bm[j]=true; m++; break; } } }
    if (!m) return 0; let t=0, k=0; for (let i=0;i<a.length;i++){ if (!am[i]) continue; while(!bm[k]) k++; if (a[i]!==b[k]) t++; k++; } t/=2;
    const j=(m/a.length + m/b.length + (m-t)/m)/3; let l=0; while(l<4 && l<a.length && l<b.length && a[l]===b[l]) l++; return j + l*0.1*(1-j); }

  /* ---------- engine ---------- */
  let result = null;
  function run(){
    const rows = parseCSV($("#d-in").value);
    if (rows.length < 2) { $("#d-out").innerHTML = '<p class="muted" style="padding:1rem">No data rows found.</p>'; return; }
    const hdr = rows[0].map(h => sq(h).toLowerCase().replace(/\s+/g,"_"));
    const cc = $("#d-cc").value, thr = +$("#d-thr").value;
    const audit = [], issues = [], recs = [];
    const alias = {name:["name","full_name","client","client_name"], email:["email","e-mail","mail"], phone:["phone","tel","telephone","mobile"], date:["first_contact","date","contact_date","created"], amount:["amount","value","total","price"], channel:["channel","source","lead_source"], status:["status","stage"]};
    const col = {}; Object.entries(alias).forEach(([k,al]) => col[k] = hdr.findIndex(h => al.includes(h)));
    rows.slice(1).forEach((r, idx) => {
      const rowNo = idx + 2; const get = k => col[k] > -1 ? (r[col[k]] ?? "") : "";
      const raw = {name:get("name"), email:get("email"), phone:get("phone"), date:get("date"), amount:get("amount"), channel:get("channel"), status:get("status")};
      const o = {row: rowNo, raw, flags: [], changed: {}};
      const ch = (f, a, b) => { if (String(a) !== String(b)) { o.changed[f] = true; audit.push([rowNo, f, a, b]); } };
      let nm = on.trim ? sq(raw.name) : raw.name; if (on.name) nm = title(nm); ch("name", raw.name, nm);
      const parts = nm.split(" "); o.first = parts.length > 1 ? parts.slice(0,-1).join(" ") : (parts[0] || ""); o.last = parts.length > 1 ? parts[parts.length-1] : ""; o.name = nm;
      let em = on.trim ? sq(raw.email) : raw.email; if (on.email) em = em.toLowerCase(); ch("email", raw.email, em); o.email = em;
      if (!em) o.flags.push(["email","missing email"]); else if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em)) o.flags.push(["email","invalid email format"]);
      if (on.phone) { const p = normPhone(raw.phone, cc); o.phone = p.v; if (p.err) o.flags.push(["phone", p.err]); } else o.phone = raw.phone; ch("phone", raw.phone, o.phone);
      if (on.date) { const d = normDate(raw.date); o.date = d.v; if (d.err) o.flags.push(["first_contact", d.err]); } else o.date = raw.date; ch("first_contact", raw.date, o.date);
      if (on.amount) { const a = normAmount(raw.amount); o.amount = a.v; o.cur = a.cur; if (a.err) o.flags.push(["amount", a.err]); } else { o.amount = raw.amount; o.cur = ""; } ch("amount", raw.amount, o.amount ? o.amount + (o.cur && o.cur !== "EUR" ? " (" + o.cur + ")" : "") : "");
      if (on.lists) { const c = sq(raw.channel).toLowerCase(); o.channel = CH[c] || sq(raw.channel); if (!Object.values(CH).includes(o.channel)) o.flags.push(["channel", "channel not in controlled list: " + sq(raw.channel)]);
        const s = sq(raw.status).toLowerCase(); o.status = ST[s] || sq(raw.status); if (!Object.values(ST).includes(o.status)) o.flags.push(["status", "status not in controlled list: " + sq(raw.status)]); } else { o.channel = raw.channel; o.status = raw.status; }
      ch("channel", raw.channel, o.channel); ch("status", raw.status, o.status);
      if (!nm) o.flags.push(["name","missing name"]);
      recs.push(o);
    });
    // duplicates
    const dups = [];
    if (on.fuzzy) {
      for (let i=0;i<recs.length;i++) for (let j=i+1;j<recs.length;j++){ const a=recs[i], b=recs[j]; if (b.dupOf) continue;
        const emailEq = a.email && a.email === b.email; const phoneEq = a.phone && a.phone === b.phone && !a.flags.some(f=>f[0]==="phone");
        const ns = jw(a.name, b.name);
        let score = 0, basis = []; const sameDate = a.date && a.date === b.date;
        if (emailEq) { score = 0.80 + 0.12 * (phoneEq ? 1 : 0) + 0.08 * ns; basis.push("email exact"); if (phoneEq) basis.push("phone exact"); }
        else if (phoneEq) { score = 0.55 + 0.35 * ns + (sameDate ? 0.08 : 0); basis.push("phone exact"); }
        else { score = ns * 0.6 + (sameDate ? 0.1 : 0); }
        if (ns > 0.85) basis.push("name " + ns.toFixed(2));
        const candidate = emailEq || phoneEq || ns >= 0.9;
        score = Math.min(1, score);
        if (score >= thr) { const keep = a, drop = b; const completeness = x => ["email","phone","date","amount","channel","status"].filter(f => x[f]).length + (x.flags.length ? -1 : 0);
          const [k, d] = completeness(b) > completeness(a) ? [b, a] : [a, b];
          d.dupOf = k.row; dups.push({a: a.row, b: b.row, score: score.toFixed(2), basis: basis.join(", ") || "name similarity", kept: k.row, removed: d.row});
          audit.push([d.row, "record", "duplicate of row " + k.row, "removed (score " + score.toFixed(2) + ")"]);
          // merge missing fields
          ["phone","date","amount","channel","status"].forEach(f => { if (!k[f] && d[f]) { k[f] = d[f]; audit.push([k.row, f, "", d[f] + " (merged from row " + d.row + ")"]); } });
        } else if (candidate && score >= thr - 0.15) { dups.push({a: a.row, b: b.row, score: score.toFixed(2), basis: basis.join(", ") || "partial similarity", kept: "—", removed: "review"}); }
      }
    }
    let n = 0; recs.forEach(o => { if (!o.dupOf && on.id) o.id = "C-" + String(++n).padStart(4,"0"); });
    recs.forEach(o => o.flags.forEach(([f, why]) => issues.push([o.row, o.dupOf ? "duplicate" : "kept", f, why])));
    result = {recs, dups, issues, audit, thr};
    summary(); show(tab);
  }
  let tab = "diff";
  function summary(){ const r = result; const kept = r.recs.filter(o => !o.dupOf); const changed = r.recs.filter(o => Object.keys(o.changed).length).length;
    const cells = r.recs.length * 7; const bad = r.issues.length;
    $("#d-sum").innerHTML = '<table><tbody>' + [["Input rows", r.recs.length],["Duplicates removed", r.recs.filter(o=>o.dupOf).length],["Possible duplicates to review", r.dups.filter(d=>d.removed==="review").length],["Output rows", kept.length],["Rows modified", changed],["Field changes logged", r.audit.length],["Validation issues", bad]].map(([k,v])=>'<tr><th>'+k+'</th><td class="num">'+v+'</td></tr>').join("") + '</tbody></table>'; }
  const badge = o => o.dupOf ? '<span class="badge bad">duplicate of row '+o.dupOf+'</span>' : o.flags.length ? '<span class="badge warn">'+o.flags.length+' issue'+(o.flags.length>1?'s':'')+'</span>' : '<span class="badge ok">clean</span>';
  function show(t){ tab = t; $$("#d-tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t)); const r = result; if (!r) return; let h = "";
    if (t === "diff") { h = '<table><thead><tr><th>Row</th><th>Field</th><th>Before</th><th></th><th>After</th></tr></thead><tbody>' + r.audit.map(a => '<tr><td>'+a[0]+'</td><td>'+a[1]+'</td><td><span class="diff-old">'+esc(a[2]===''?'∅':a[2])+'</span></td><td>→</td><td><span class="diff-new">'+esc(a[3])+'</span></td></tr>').join("") + '</tbody></table>'; }
    if (t === "clean") { h = '<table><thead><tr><th>client_id</th><th>first_name</th><th>last_name</th><th>email</th><th>phone</th><th>first_contact</th><th class="num">amount</th><th>currency</th><th>channel</th><th>status</th><th>QA</th></tr></thead><tbody>' + r.recs.filter(o=>!o.dupOf).map(o => '<tr><td>'+(o.id||"")+'</td><td>'+esc(o.first)+'</td><td>'+esc(o.last)+'</td><td>'+esc(o.email)+'</td><td>'+esc(o.phone)+'</td><td>'+esc(o.date)+'</td><td class="num">'+esc(o.amount)+'</td><td>'+esc(o.cur||"")+'</td><td>'+esc(o.channel)+'</td><td>'+esc(o.status)+'</td><td>'+badge(o)+'</td></tr>').join("") + '</tbody></table>'; }
    if (t === "dups") { h = '<table><thead><tr><th>Row A</th><th>Row B</th><th class="num">Score</th><th>Basis</th><th>Decision</th></tr></thead><tbody>' + (r.dups.length ? r.dups.map(d => '<tr><td>'+d.a+'</td><td>'+d.b+'</td><td class="num score">'+d.score+'</td><td>'+esc(d.basis)+'</td><td>'+(d.removed==="review"?'<span class="badge warn">review</span>':'keep row '+d.kept+', remove row '+d.removed)+'</td></tr>').join("") : '<tr><td colspan="5" class="muted">No candidate pairs above the review band.</td></tr>') + '</tbody></table><p class="small-note" style="padding:.5rem 1rem">Score: email exact 0.80 (+0.12 if phone also matches, + name similarity); otherwise phone exact 0.55 + 0.35 × Jaro-Winkler name similarity (+0.08 same date); otherwise name similarity and same date only. Threshold '+r.thr.toFixed(2)+'; pairs within 0.15 below are sent to review.</p>'; }
    if (t === "valid") { h = '<table><thead><tr><th>Row</th><th>Record</th><th>Field</th><th>Reason</th></tr></thead><tbody>' + (r.issues.length ? r.issues.map(i => '<tr><td>'+i[0]+'</td><td>'+i[1]+'</td><td>'+i[2]+'</td><td>'+esc(i[3])+'</td></tr>').join("") : '<tr><td colspan="4" class="muted">No validation issues.</td></tr>') + '</tbody></table>'; }
    if (t === "audit") { h = '<table><thead><tr><th>#</th><th>Row</th><th>Field</th><th>Old</th><th>New</th><th>Rule</th></tr></thead><tbody>' + r.audit.map((a,i) => '<tr><td>'+(i+1)+'</td><td>'+a[0]+'</td><td>'+a[1]+'</td><td>'+esc(a[2])+'</td><td>'+esc(a[3])+'</td><td>'+(a[1]==="record"?"dedupe":"normalise "+a[1])+'</td></tr>').join("") + '</tbody></table>'; }
    $("#d-out").innerHTML = h; }
  $("#d-tabs").onclick = e => { const b = e.target.closest("[data-t]"); if (b) show(b.dataset.t); };
  $("#d-run").onclick = run;
  $("#d-in").addEventListener("input", () => { $("#d-src").textContent = "Edited input"; });
  $("#d-thr").oninput = () => { $("#d-thr-v").textContent = (+$("#d-thr").value).toFixed(2); run(); };
  $("#d-cc").onchange = run;
  $("#d-rules").onchange = e => { const c = e.target.closest("[data-rule]"); if (c) { on[c.dataset.rule] = c.checked; run(); } };
  $("#d-sample").onclick = () => { $("#d-in").value = SAMPLE; $("#d-src").textContent = "Sample dataset"; run(); };
  const loadFile = f => { const rd = new FileReader(); rd.onload = () => { $("#d-in").value = rd.result; $("#d-src").textContent = "Uploaded: " + f.name; run(); }; rd.readAsText(f); };
  $("#d-file").onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0]); };
  const drop = $("#d-drop"); ["dragover","dragenter"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave","drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (f) loadFile(f); });
  $("#d-dl").onclick = () => { if (!result) return; const rows = [["client_id","first_name","last_name","email","phone","first_contact","amount","currency","channel","status","qa_flags"]].concat(result.recs.filter(o=>!o.dupOf).map(o => [o.id||"",o.first,o.last,o.email,o.phone,o.date,o.amount,o.cur||"",o.channel,o.status,o.flags.map(f=>f[1]).join("; ")])); dl("clean-master-list.csv", csvOut(rows), "text/csv"); };
  $("#d-dlr").onclick = () => { if (!result) return; dl("validation-report.csv", csvOut([["row","record","field","reason"]].concat(result.issues)), "text/csv"); };
  $("#d-in").value = SAMPLE; run();
})();

/* ===================== BILLING: receivables mini-app ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "billing-tracker.html") return;
  const { $, $$, esc, dl, iso } = window.SHOW;
  SHOW.artifactFirst();
  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Receivables ledger";
  $(".eyebrow", head).textContent = "Live system";

  const lab = document.createElement("div"); lab.className = "lab"; lab.id = "blab";
  lab.innerHTML = [
  '<div class="lab-bar"><b>Ledger</b>',
    '<label class="sm" for="b-asof" style="margin:0">As of</label><input type="date" id="b-asof" value="2026-04-15" style="width:auto">',
    '<button class="btn small" type="button" id="b-dun">Generate dunning run</button>',
    '<button class="btn small" type="button" id="b-reset">Reset sample</button>',
    '<span class="spacer"></span><span class="demo-tag">Demo with sample data</span></div>',
  '<div class="panel-body" style="padding:1rem"><div class="kpis" id="b-kpis"></div></div>',
  '<div class="table-scroll"><table id="b-inv"><thead><tr><th>Invoice</th><th>Client ref</th><th>Issued</th><th>Due</th><th class="num">Amount</th><th class="num">Paid</th><th class="num">Credits</th><th class="num">Balance</th><th>Status</th><th>Aging</th><th>Dunning</th><th></th></tr></thead><tbody></tbody></table></div>',
  '<div class="lab-grid c3" style="border-top:1px solid var(--line)">',
    '<div class="lab-col"><div class="lab-sub">Add invoice</div>',
      '<div class="field"><label class="sm" for="b-ref">Client ref</label><input id="b-ref" value="Client A-052"></div>',
      '<div class="field"><label class="sm" for="b-issued">Issued</label><input type="date" id="b-issued" value="2026-04-10"></div>',
      '<div class="field"><label class="sm" for="b-terms">Payment terms (days)</label><input type="number" id="b-terms" value="14" min="0"></div>',
      '<div class="field"><label class="sm" for="b-amt">Amount (EUR)</label><input type="number" id="b-amt" value="220" min="0" step="0.01"></div>',
      '<button class="btn primary small" type="button" id="b-add">Add invoice</button> <span class="sm" id="b-addmsg"></span></div>',
    '<div class="lab-col"><div class="lab-sub">Record payment or credit note</div>',
      '<div class="field"><label class="sm" for="b-pi">Invoice</label><select id="b-pi"></select></div>',
      '<div class="field"><label class="sm" for="b-ptype">Type</label><select id="b-ptype"><option value="pay">Payment</option><option value="credit">Credit note</option></select></div>',
      '<div class="field"><label class="sm" for="b-pamt">Amount (EUR)</label><input type="number" id="b-pamt" value="100" min="0" step="0.01"></div>',
      '<div class="field"><label class="sm" for="b-pdate">Date</label><input type="date" id="b-pdate" value="2026-04-15"></div>',
      '<button class="btn primary small" type="button" id="b-post">Post</button> <span class="sm" id="b-postmsg"></span>',
      '<div class="lab-sub" style="margin-top:1rem">Transaction journal</div><div class="table-scroll" style="max-height:200px"><table id="b-journal"></table></div></div>',
    '<div class="lab-col"><div class="lab-sub">Aging (days past due, open balances)</div><div id="b-aging"></div>',
      '<div class="lab-sub" style="margin-top:1rem">Dunning ladder</div><table class="sm"><tbody><tr><td>−3 d</td><td>Courtesy reminder</td></tr><tr><td>Due date</td><td>Due today notice</td></tr><tr><td>+7 d</td><td>First overdue notice</td></tr><tr><td>+21 d</td><td>Second notice</td></tr><tr><td>+35 d</td><td>Final notice → manager</td></tr></tbody></table></div>',
  '</div>',
  '<div class="lab-bar" style="border-top:1px solid var(--line)"><b>Bank reconciliation</b><span class="sm muted">sample bank feed matched against posted payments</span><span class="spacer"></span><span id="b-recsum"></span></div>',
  '<div class="table-scroll"><table id="b-bank"></table></div>',
  '<div id="b-dunout" style="padding:1rem;border-top:1px solid var(--line)" hidden></div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const KEY = "showcase_billing_v2";
  const SEED = { inv: [
    {id:"INV-0301", ref:"Client A-014", issued:"2025-12-20", due:"2026-01-03", amt:480},
    {id:"INV-0302", ref:"Client A-027", issued:"2026-01-12", due:"2026-01-26", amt:320},
    {id:"INV-0303", ref:"Client A-031", issued:"2026-01-28", due:"2026-02-11", amt:950},
    {id:"INV-0304", ref:"Client A-033", issued:"2026-02-10", due:"2026-02-24", amt:240},
    {id:"INV-0305", ref:"Client A-040", issued:"2026-02-25", due:"2026-03-11", amt:410},
    {id:"INV-0306", ref:"Client A-041", issued:"2026-03-05", due:"2026-03-19", amt:150},
    {id:"INV-0307", ref:"Client A-045", issued:"2026-03-18", due:"2026-04-01", amt:275},
    {id:"INV-0308", ref:"Client A-048", issued:"2026-03-30", due:"2026-04-13", amt:130},
    {id:"INV-0309", ref:"Client A-050", issued:"2026-04-02", due:"2026-04-16", amt:360},
    {id:"INV-0310", ref:"Client A-051", issued:"2026-04-08", due:"2026-04-22", amt:190}],
    tx: [
    {t:"pay", inv:"INV-0301", date:"2026-01-02", amt:480, ref:"BNK-7701"},
    {t:"pay", inv:"INV-0302", date:"2026-02-03", amt:200, ref:"BNK-7719"},
    {t:"pay", inv:"INV-0303", date:"2026-02-20", amt:900, ref:"BNK-7730"},
    {t:"credit", inv:"INV-0303", date:"2026-02-22", amt:50, ref:"CN-0012", note:"Service adjustment"},
    {t:"pay", inv:"INV-0304", date:"2026-02-23", amt:240, ref:"BNK-7735"},
    {t:"pay", inv:"INV-0306", date:"2026-03-18", amt:150, ref:"BNK-7762"},
    {t:"credit", inv:"INV-0305", date:"2026-03-20", amt:60, ref:"CN-0013", note:"Goodwill credit"},
    {t:"pay", inv:"INV-0308", date:"2026-04-10", amt:130, ref:"BNK-7790"}] };
  const BANK = [
    {id:"BNK-7701", date:"2026-01-02", amt:480, ref:"INV-0301"},
    {id:"BNK-7719", date:"2026-02-03", amt:200, ref:"INV-0302"},
    {id:"BNK-7730", date:"2026-02-20", amt:900, ref:"INV-0303"},
    {id:"BNK-7735", date:"2026-02-23", amt:240, ref:""},
    {id:"BNK-7762", date:"2026-03-18", amt:150, ref:"INV-0306"},
    {id:"BNK-7790", date:"2026-04-10", amt:130, ref:"INV-0308"},
    {id:"BNK-7795", date:"2026-04-12", amt:275, ref:"INV-0307"},
    {id:"BNK-7799", date:"2026-04-14", amt:85, ref:""},
    {id:"BNK-7741", date:"2026-02-26", amt:410, ref:"INV-0399"}];
  let D = G.store.get(KEY, null) || JSON.parse(JSON.stringify(SEED));
  const save = () => G.store.set(KEY, D);
  const day = s => new Date(s + "T00:00:00");
  const diff = (a,b) => Math.round((day(b) - day(a)) / 864e5);
  const eur = n => G.money(n);
  const r2 = n => Math.round(n * 100) / 100;

  function calc(){
    const asof = $("#b-asof").value;
    return D.inv.map(v => {
      const tx = D.tx.filter(t => t.inv === v.id && diff(t.date, asof) >= 0);
      const paid = r2(tx.filter(t => t.t === "pay").reduce((a,t) => a + t.amt, 0));
      const cred = r2(tx.filter(t => t.t === "credit").reduce((a,t) => a + t.amt, 0));
      const bal = r2(v.amt - paid - cred);
      const od = diff(v.due, asof);
      let status, cls;
      if (bal < -0.004) { status = "Overpaid / credit balance"; cls = "warn"; }
      else if (bal <= 0.004) { status = cred >= v.amt ? "Credited" : "Paid"; cls = "ok"; }
      else if (paid + cred > 0) { status = od > 0 ? "Part-settled · overdue" : "Part-settled"; cls = od > 0 ? "bad" : "warn"; }
      else if (od > 0) { status = "Overdue"; cls = "bad"; }
      else if (od >= -3) { status = "Due soon"; cls = "warn"; }
      else { status = "Open"; cls = ""; }
      let aging = "—";
      if (bal > 0.004) aging = od <= 0 ? "Current" : od <= 30 ? "1–30" : od <= 60 ? "31–60" : od <= 90 ? "61–90" : "90+";
      let dun = "—";
      if (bal > 0.004) dun = od >= 35 ? "Final notice" : od >= 21 ? "Second notice" : od >= 7 ? "First overdue notice" : od >= 0 ? "Due today notice" : od >= -3 ? "Courtesy reminder" : "—";
      return { ...v, paid, cred, bal, od, status, cls, aging, dun };
    });
  }
  function render(){
    const rows = calc();
    $("#b-inv tbody").innerHTML = rows.map(r => '<tr><td>'+r.id+'</td><td>'+esc(r.ref)+'</td><td>'+r.issued+'</td><td>'+r.due+'</td><td class="num">'+eur(r.amt)+'</td><td class="num">'+eur(r.paid)+'</td><td class="num">'+eur(r.cred)+'</td><td class="num"><b>'+eur(r.bal)+'</b></td><td><span class="badge '+r.cls+'">'+r.status+'</span></td><td>'+r.aging+'</td><td class="sm">'+r.dun+'</td><td><button class="btn small" type="button" data-open="'+r.id+'">Open</button></td></tr>').join("");
    const open = rows.filter(r => r.bal > 0.004), over = open.filter(r => r.od > 0);
    const invoiced = rows.reduce((a,r) => a + r.amt, 0), paid = rows.reduce((a,r) => a + r.paid, 0), cred = rows.reduce((a,r) => a + r.cred, 0), ar = rows.reduce((a,r) => a + Math.max(0, r.bal), 0);
    const ok = Math.abs(invoiced - paid - cred - ar) < 0.01;
    // DSO-like: average days to settle for fully settled invoices
    const settled = rows.filter(r => r.bal <= 0.004).map(r => { const last = D.tx.filter(t => t.inv === r.id).map(t => t.date).sort().pop(); return last ? diff(r.issued, last) : null; }).filter(x => x != null);
    const avg = settled.length ? (settled.reduce((a,b) => a+b, 0) / settled.length).toFixed(1) : "—";
    $("#b-kpis").innerHTML = [["Accounts receivable", eur(ar), open.length + " open invoices"],["Overdue", eur(over.reduce((a,r)=>a+r.bal,0)), over.length + " invoices"],["Collected", eur(paid), "payments received"],["Credit notes", eur(cred), D.tx.filter(t=>t.t==="credit").length + " notes"],["Avg days to settle", avg, settled.length + " settled"],["Control check", ok ? "Balanced" : "Out of balance", "invoiced − paid − credits = AR"]].map(([l,v,s])=>'<div class="kpi"><div class="l">'+l+'</div><div class="v" style="font-size:1.5rem">'+v+'</div><div class="d muted">'+s+'</div></div>').join("");
    $("#b-kpis").style.gridTemplateColumns = "repeat(3,1fr)";
    const buckets = ["Current","1–30","31–60","61–90","90+"];
    const sums = buckets.map(b => open.filter(r => r.aging === b).reduce((a,r) => a + r.bal, 0));
    const mx = Math.max(1, ...sums);
    $("#b-aging").innerHTML = buckets.map((b,i) => '<div style="display:grid;grid-template-columns:60px 1fr 90px;gap:.5rem;align-items:center;margin:.3rem 0;font-size:.84rem"><span>'+b+'</span><div class="bar"><i style="width:'+(sums[i]/mx*100)+'%;background:'+["#2f7266","#7a9a4a","#c8a23b","#c8643b","#b3372f"][i]+'"></i></div><span class="num">'+eur(sums[i])+'</span></div>').join("") + '<div class="sm" style="margin-top:.4rem"><b>Total</b> '+eur(sums.reduce((a,b)=>a+b,0))+' '+(Math.abs(sums.reduce((a,b)=>a+b,0)-ar)<0.01?'<span class="badge ok">= AR</span>':'<span class="badge bad">≠ AR</span>')+'</div>';
    $("#b-pi").innerHTML = rows.filter(r => r.bal > 0.004).map(r => '<option value="'+r.id+'">'+r.id+' · '+esc(r.ref)+' · balance '+eur(r.bal)+'</option>').join("");
    $("#b-journal").innerHTML = '<thead><tr><th>Date</th><th>Type</th><th>Invoice</th><th class="num">Amount</th><th>Ref</th></tr></thead><tbody>' + D.tx.slice().sort((a,b)=>a.date<b.date?1:-1).map(t => '<tr><td>'+t.date+'</td><td>'+(t.t==="pay"?"Payment":"Credit note")+'</td><td>'+t.inv+'</td><td class="num">'+eur(t.amt)+'</td><td class="sm">'+esc(t.ref)+(t.note?" · "+esc(t.note):"")+'</td></tr>').join("") + '</tbody>';
    bank();
  }
  function bank(){
    const pays = D.tx.filter(t => t.t === "pay");
    const used = new Set();
    const out = BANK.map(b => {
      let m = pays.find(p => !used.has(p) && p.ref === b.id);
      let how = m ? "bank reference" : "";
      if (!m && b.ref) { m = pays.find(p => !used.has(p) && p.inv === b.ref && Math.abs(p.amt - b.amt) < 0.01); if (m) how = "invoice ref + amount"; }
      if (!m) { m = pays.find(p => !used.has(p) && Math.abs(p.amt - b.amt) < 0.01 && Math.abs(diff(p.date, b.date)) <= 3); if (m) how = "amount + date ±3d"; }
      if (m) { used.add(m); return { b, res: "Matched", cls: "ok", how, p: m }; }
      if (b.ref && !D.inv.some(v => v.id === b.ref)) return { b, res: "Unmatched", cls: "bad", how: "invoice " + b.ref + " not in ledger" };
      const inv = D.inv.find(v => v.id === b.ref);
      if (inv) return { b, res: "Unrecorded", cls: "warn", how: "payment in bank, not posted to ledger" };
      return { b, res: "Unidentified", cls: "warn", how: "no reference; needs manual match" };
    });
    const unposted = pays.filter(p => !used.has(p));
    $("#b-bank").innerHTML = '<thead><tr><th>Bank ID</th><th>Date</th><th class="num">Amount</th><th>Reference</th><th>Result</th><th>Match rule / reason</th><th>Ledger payment</th></tr></thead><tbody>' + out.map(o => '<tr><td>'+o.b.id+'</td><td>'+o.b.date+'</td><td class="num">'+eur(o.b.amt)+'</td><td>'+(o.b.ref||"—")+'</td><td><span class="badge '+o.cls+'">'+o.res+'</span></td><td class="sm">'+esc(o.how)+'</td><td class="sm">'+(o.p ? o.p.inv + " · " + o.p.date : "—")+'</td></tr>').join("") + unposted.map(p => '<tr><td>—</td><td>'+p.date+'</td><td class="num">'+eur(p.amt)+'</td><td>'+p.inv+'</td><td><span class="badge warn">Ledger only</span></td><td class="sm">posted payment not found in bank feed</td><td class="sm">'+p.inv+'</td></tr>').join("") + '</tbody>';
    const matched = out.filter(o => o.res === "Matched").length;
    $("#b-recsum").innerHTML = '<span class="badge '+(matched===BANK.length && !unposted.length ? "ok" : "warn")+'">'+matched+' / '+BANK.length+' bank lines matched · '+(BANK.length - matched + unposted.length)+' exceptions</span>';
  }
  $("#b-asof").onchange = render;
  $("#b-add").onclick = () => {
    const ref = $("#b-ref").value.trim(), issued = $("#b-issued").value, terms = +$("#b-terms").value, amt = +$("#b-amt").value;
    if (!ref || !issued || !(amt > 0)) { $("#b-addmsg").innerHTML = '<span class="bad-t">Client ref, issue date and a positive amount are required.</span>'; return; }
    const d = day(issued); d.setDate(d.getDate() + terms);
    const n = Math.max(...D.inv.map(v => +v.id.slice(4))) + 1;
    D.inv.push({ id: "INV-" + String(n).padStart(4,"0"), ref, issued, due: iso(d), amt: r2(amt) });
    save(); render(); $("#b-addmsg").innerHTML = '<span class="ok-t">Added INV-' + String(n).padStart(4,"0") + ', due ' + iso(d) + '</span>';
  };
  $("#b-post").onclick = () => {
    const id = $("#b-pi").value, type = $("#b-ptype").value, amt = r2(+$("#b-pamt").value), date = $("#b-pdate").value;
    const row = calc().find(r => r.id === id);
    if (!row) { $("#b-postmsg").innerHTML = '<span class="bad-t">No open invoice selected.</span>'; return; }
    if (!(amt > 0)) { $("#b-postmsg").innerHTML = '<span class="bad-t">Amount must be positive.</span>'; return; }
    if (amt > row.bal + 0.004) { $("#b-postmsg").innerHTML = '<span class="bad-t">Amount exceeds open balance ' + eur(row.bal) + ' (overpayment not accepted).</span>'; return; }
    if (diff(row.issued, date) < 0) { $("#b-postmsg").innerHTML = '<span class="bad-t">Date is before the invoice was issued.</span>'; return; }
    const ref = type === "pay" ? "MAN-" + String(D.tx.length + 1).padStart(3,"0") : "CN-" + String(13 + D.tx.filter(t=>t.t==="credit").length).padStart(4,"0");
    D.tx.push({ t: type, inv: id, date, amt, ref }); save(); render();
    $("#b-postmsg").innerHTML = '<span class="ok-t">Posted ' + (type === "pay" ? "payment" : "credit note") + ' ' + ref + '</span>';
  };
  $("#b-reset").onclick = () => { D = JSON.parse(JSON.stringify(SEED)); save(); $("#b-asof").value = "2026-04-15"; $("#b-dunout").hidden = true; render(); };
  $("#b-inv").onclick = e => { const b = e.target.closest("[data-open]"); if (!b) return; $("#b-pi").value = b.dataset.open; $("#b-pamt").focus(); };

  const TPL = {
    "Courtesy reminder": ["Upcoming invoice {inv}", "Hello,\n\nA reminder that invoice {inv} for {bal} is due on {due}.\n\nThank you."],
    "Due today notice": ["Invoice {inv} due today", "Hello,\n\nInvoice {inv} for {bal} is due today, {due}. If payment is already on its way, please disregard this notice.\n\nThank you."],
    "First overdue notice": ["Invoice {inv} — overdue", "Hello,\n\nInvoice {inv} with an open balance of {bal} was due on {due} and is now {od} days overdue. Could you confirm when payment will be made?\n\nThank you."],
    "Second notice": ["Second notice: invoice {inv}", "Hello,\n\nDespite our earlier reminder, invoice {inv} still shows an open balance of {bal}, now {od} days overdue. Please arrange payment or contact us to discuss.\n\nThank you."],
    "Final notice": ["Final notice: invoice {inv}", "Hello,\n\nInvoice {inv} has an open balance of {bal} and is {od} days overdue. This account is being passed to the manager for direct follow-up.\n\nThank you."]
  };
  $("#b-dun").onclick = () => {
    const rows = calc().filter(r => r.dun !== "—");
    const out = $("#b-dunout"); out.hidden = false;
    out.innerHTML = '<div class="lab-sub">Dunning run · ' + $("#b-asof").value + ' · ' + rows.length + ' emails generated</div><div class="grid g2">' + rows.map(r => { const [s, b] = TPL[r.dun]; const f = x => x.replace(/\{inv\}/g, r.id).replace(/\{bal\}/g, eur(r.bal)).replace(/\{due\}/g, r.due).replace(/\{od\}/g, r.od); return '<div class="email"><div class="eh"><b>' + r.dun + '</b> · To: accounts@' + r.ref.toLowerCase().replace(/[^a-z0-9]/g,"") + '.example · Subject: ' + esc(f(s)) + '</div><div class="eb">' + esc(f(b)) + '</div></div>'; }).join("") + '</div>';
  };
  render();
})();

/* ===================== OPS DASHBOARD: live-computed, editable inputs ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "ops-dashboard.html") return;
  const { $, $$, esc, dl } = window.SHOW;
  SHOW.artifactFirst();
  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Operations dashboard";
  $(".eyebrow", head).textContent = "Live system";

  const lab = document.createElement("div"); lab.className = "lab"; lab.id = "olab";
  lab.innerHTML = [
  '<div class="lab-bar"><b>Filters</b>',
    '<label class="sm" for="o-period" style="margin:0">Period</label><select id="o-period" style="width:auto"><option value="all">All 8 weeks</option><option value="last4">Weeks 5–8</option><option value="prev4">Weeks 1–4</option></select><select id="o-week" style="width:auto" aria-label="Week"><option value="all">Any week</option></select>',
    '<select id="o-ch" style="width:auto" aria-label="Channel"><option value="all">All channels</option></select>',
    '<select id="o-sv" style="width:auto" aria-label="Service"><option value="all">All services</option></select>',
    '<select id="o-site" style="width:auto" aria-label="Location"><option value="all">All locations</option><option>North</option><option>South</option></select>',
    '<span class="spacer"></span><span class="demo-tag">Demo with sample data</span></div>',
  '<div style="padding:1rem"><div class="kpis" id="o-kpis" style="grid-template-columns:repeat(6,1fr)"></div></div>',
  '<div class="lab-grid c2" style="border-top:1px solid var(--line)">',
    '<div class="lab-col"><div class="lab-sub">Weekly trend · appointments and no-show rate</div><canvas id="o-trend" height="230" role="img" aria-label="Weekly trend"></canvas></div>',
    '<div class="lab-col"><div class="lab-sub">Period comparison · <span id="o-cmp-lbl"></span></div><div class="table-scroll"><table id="o-cmp"></table></div></div>',
  '</div>',
  '<div class="lab-bar" style="border-top:1px solid var(--line)"><b>Pivot</b><label class="sm" for="o-row" style="margin:0">Rows</label><select id="o-row" style="width:auto"><option value="service">Service</option><option value="channel">Channel</option><option value="site">Location</option><option value="week">Week</option><option value="staff">Staff</option></select>',
    '<label class="sm" for="o-col" style="margin:0">Columns</label><select id="o-col" style="width:auto"><option value="outcome">Outcome</option><option value="channel">Channel</option><option value="site">Location</option></select>',
    '<span class="spacer"></span><button class="btn small" type="button" id="o-pcsv">Export pivot CSV</button></div>',
  '<div class="table-scroll"><table id="o-pivot" class="heat"></table></div>',
  '<div class="lab-foot" id="o-drill-h"><span id="o-drill-lbl">Drill-down: click any pivot cell</span><span class="spacer"></span><button class="btn small" type="button" id="o-dcsv" hidden>Export rows CSV</button></div>',
  '<div class="table-scroll" id="o-drill" style="max-height:300px"></div>',
  '<div class="lab-grid c32" style="border-top:1px solid var(--line)">',
    '<div class="lab-col"><div class="lab-sub">Input records · edit any cell, add or delete rows · <span id="o-count"></span></div>',
      '<div class="toolbar"><button class="btn small" type="button" id="o-addrow">Add row</button><button class="btn small" type="button" id="o-reset">Reset sample</button><button class="btn small" type="button" id="o-icsv">Export records CSV</button><span class="sm muted">Click a cell to edit; changes recompute everything.</span></div>',
      '<div class="table-scroll" style="max-height:380px"><table id="o-data"></table></div></div>',
    '<div class="lab-col"><div class="lab-sub">Formulas behind the figures</div><div id="o-formulas" class="sm"></div>',
      '<div class="lab-sub" style="margin-top:1rem">Data QA on input records</div><div id="o-qa"></div></div>',
  '</div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const KEY = "showcase_ops_v2";
  const CH = ["Phone","Website","Instagram","Facebook","AI assistant"], SV = ["Consultation","Follow-up","Treatment","Retail"], OUT = ["Completed","No-show","Cancelled","Completed","Completed","Completed","Completed","No-show","Completed","Cancelled"], STAFF = ["Staff A","Staff B","Staff C","Staff D"];
  const PRICE = {Consultation:60, "Follow-up":35, Treatment:120, Retail:25};
  function seed(){ let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const rows = []; let id = 1;
    for (let w = 1; w <= 8; w++) for (let d = 0; d < 5; d++) { const n = 8 + Math.floor(R()*6); for (let i = 0; i < n; i++) rows.push({ id: "A-" + String(id++).padStart(4,"0"), week: "W" + w, day: ["Mon","Tue","Wed","Thu","Fri"][d], site: R() < .55 ? "North" : "South", channel: CH[Math.floor(R()*CH.length)], service: SV[Math.floor(R()*SV.length)], staff: STAFF[Math.floor(R()*STAFF.length)], outcome: OUT[Math.floor(R()*OUT.length)] }); }
    // deliberate QA issues
    rows[5].channel = ""; rows[40].service = "Treatmnt"; rows[77].outcome = "completed "; rows[90] = { ...rows[89], id: rows[90].id };
    return rows; }
  let DATA = G.store.get(KEY, null) || seed();
  const save = () => G.store.set(KEY, DATA);
  const norm = s => String(s ?? "").trim();
  const canonOutcome = s => { const t = norm(s).toLowerCase(); return t === "completed" ? "Completed" : t === "no-show" || t === "no show" ? "No-show" : t === "cancelled" || t === "canceled" ? "Cancelled" : null; };
  const wk = r => +String(r.week).replace(/\D/g,"");

  function filtered(){
    const p = $("#o-period").value, w = $("#o-week").value, c = $("#o-ch").value, s = $("#o-sv").value, st = $("#o-site").value;
    return DATA.filter(r => (p === "all" || (p === "last4" ? wk(r) >= 5 : wk(r) <= 4)) && (w === "all" || r.week === w) && (c === "all" || norm(r.channel) === c) && (s === "all" || norm(r.service) === s) && (st === "all" || r.site === st));
  }
  function metrics(rows){
    const valid = rows.filter(r => canonOutcome(r.outcome));
    const c = o => valid.filter(r => canonOutcome(r.outcome) === o).length;
    const comp = c("Completed"), ns = c("No-show"), canc = c("Cancelled");
    const attendedBase = comp + ns; // cancellations excluded from no-show rate
    const rev = valid.filter(r => canonOutcome(r.outcome) === "Completed").reduce((a,r) => a + (PRICE[norm(r.service)] || 0), 0);
    return { n: rows.length, valid: valid.length, comp, ns, canc, compRate: valid.length ? comp / valid.length : null, nsRate: attendedBase ? ns / attendedBase : null, cancRate: valid.length ? canc / valid.length : null, rev, util: rows.length ? comp / rows.length : null };
  }
  const pct = x => x == null ? "—" : (x * 100).toFixed(1) + "%";

  function render(){
    const rows = filtered(), m = metrics(rows);
    // period comparison: last 4 vs previous 4 within channel/service/site filters
    const c = $("#o-ch").value, s = $("#o-sv").value, st = $("#o-site").value;
    const base = DATA.filter(r => (c === "all" || norm(r.channel) === c) && (s === "all" || norm(r.service) === s) && (st === "all" || r.site === st));
    const A = metrics(base.filter(r => wk(r) <= 4)), B = metrics(base.filter(r => wk(r) >= 5));
    const dpp = (a,b) => a == null || b == null ? "—" : ((b - a) * 100 >= 0 ? "+" : "") + ((b - a) * 100).toFixed(1) + " pp";
    const dpct = (a,b) => a ? ((b - a) / a * 100 >= 0 ? "+" : "") + ((b - a) / a * 100).toFixed(1) + "%" : "—";
    $("#o-kpis").innerHTML = [["Appointments", m.n, "in selection"],["Completed", pct(m.compRate), m.comp + " visits"],["No-show rate", pct(m.nsRate), m.ns + " no-shows · excl. cancellations"],["Cancellation rate", pct(m.cancRate), m.canc + " cancelled"],["Completed value", G.money(m.rev), "completed × price list"],["W5–8 vs W1–4", dpp(A.nsRate, B.nsRate), "no-show rate change"]].map(([l,v,sb])=>'<div class="kpi"><div class="l">'+l+'</div><div class="v" style="font-size:1.45rem">'+v+'</div><div class="d muted">'+sb+'</div></div>').join("");
    $("#o-cmp-lbl").textContent = "weeks 1–4 vs weeks 5–8";
    $("#o-cmp").innerHTML = '<thead><tr><th>Metric</th><th class="num">W1–4</th><th class="num">W5–8</th><th class="num">Change</th></tr></thead><tbody>' + [["Appointments", A.n, B.n, dpct(A.n,B.n)],["Completed", A.comp, B.comp, dpct(A.comp,B.comp)],["No-show rate", pct(A.nsRate), pct(B.nsRate), dpp(A.nsRate,B.nsRate)],["Cancellation rate", pct(A.cancRate), pct(B.cancRate), dpp(A.cancRate,B.cancRate)],["Completed value", G.money(A.rev), G.money(B.rev), dpct(A.rev,B.rev)]].map(r => '<tr><td>'+r[0]+'</td><td class="num">'+r[1]+'</td><td class="num">'+r[2]+'</td><td class="num">'+r[3]+'</td></tr>').join("") + '</tbody>';
    trend(rows); pivot(rows); formulas(); qa(); dataTable();
  }
  function trend(rows){
    const cv = $("#o-trend"), dpr = devicePixelRatio || 1, W = cv.clientWidth || 500, H = 230; cv.width = W*dpr; cv.height = H*dpr; const x = cv.getContext("2d"); x.scale(dpr,dpr); x.clearRect(0,0,W,H);
    const weeks = [1,2,3,4,5,6,7,8]; const ms = weeks.map(w => metrics(rows.filter(r => wk(r) === w)));
    const max = Math.max(1, ...ms.map(m => m.n)), pad = 34, bw = (W - pad) / 8;
    x.font = "11px sans-serif"; x.textAlign = "center";
    ms.forEach((m,i) => { const h = (H - 60) * m.n / max, bx = pad + i*bw + bw*.2; x.fillStyle = "#2f7266"; x.fillRect(bx, H - 30 - h, bw*.6, h); x.fillStyle = "#3a4050"; x.fillText(m.n, bx + bw*.3, H - 35 - h); x.fillStyle = "#646b7c"; x.fillText("W"+(i+1), bx + bw*.3, H - 12); });
    x.strokeStyle = "#c8643b"; x.lineWidth = 2; x.beginPath();
    ms.forEach((m,i) => { const y = H - 30 - (H - 60) * (m.nsRate || 0) / 0.4; const px = pad + i*bw + bw*.5; i ? x.lineTo(px, y) : x.moveTo(px, y); }); x.stroke();
    ms.forEach((m,i) => { const y = H - 30 - (H - 60) * (m.nsRate || 0) / 0.4; const px = pad + i*bw + bw*.5; x.fillStyle = "#c8643b"; x.beginPath(); x.arc(px, y, 3, 0, 7); x.fill(); });
    x.fillStyle = "#c8643b"; x.textAlign = "left"; x.fillText("no-show rate (scaled to 40%)", pad, 12);
  }
  let drill = null;
  function pivot(rows){
    const rk = $("#o-row").value, ck = $("#o-col").value;
    const val = (r,k) => k === "outcome" ? (canonOutcome(r.outcome) || "Invalid") : (norm(r[k]) || "(blank)");
    const rks = [...new Set(rows.map(r => val(r, rk)))].sort(), cks = [...new Set(rows.map(r => val(r, ck)))].sort();
    const cnt = (a,b) => rows.filter(r => val(r, rk) === a && val(r, ck) === b).length;
    const mx = Math.max(1, ...rks.flatMap(a => cks.map(b => cnt(a,b))));
    let h = '<thead><tr><th>'+rk+'</th>' + cks.map(c => '<th class="num">'+esc(c)+'</th>').join("") + '<th class="num">Total</th>' + (ck === "outcome" ? '<th class="num">No-show rate</th><th class="num">Completed value</th>' : '') + '</tr></thead><tbody>';
    rks.forEach(a => { const rs = rows.filter(r => val(r, rk) === a), m = metrics(rs);
      h += '<tr><th scope="row">'+esc(a)+'</th>' + cks.map(b => { const v = cnt(a,b); return '<td class="num" data-r="'+esc(a)+'" data-c="'+esc(b)+'" style="cursor:pointer;background:rgba(47,114,102,'+(v/mx*0.35).toFixed(2)+')">'+v+'</td>'; }).join("") + '<td class="num" data-r="'+esc(a)+'" style="cursor:pointer"><b>'+rs.length+'</b></td>' + (ck === "outcome" ? '<td class="num">'+pct(m.nsRate)+'</td><td class="num">'+G.money(m.rev)+'</td>' : '') + '</tr>'; });
    h += '<tr style="background:var(--surface-2)"><th scope="row">Total</th>' + cks.map(b => '<td class="num"><b>'+rows.filter(r => val(r, ck) === b).length+'</b></td>').join("") + '<td class="num"><b>'+rows.length+'</b></td>' + (ck === "outcome" ? '<td class="num"><b>'+pct(metrics(rows).nsRate)+'</b></td><td class="num"><b>'+G.money(metrics(rows).rev)+'</b></td>' : '') + '</tr></tbody>';
    $("#o-pivot").innerHTML = h;
    showDrill(rows, rk, ck, val);
  }
  function showDrill(rows, rk, ck, val){
    if (!drill) { $("#o-drill").innerHTML = ""; $("#o-dcsv").hidden = true; $("#o-drill-lbl").textContent = "Drill-down: click any pivot cell"; return; }
    const rs = rows.filter(r => val(r, rk) === drill.r && (drill.c == null || val(r, ck) === drill.c));
    $("#o-drill-lbl").textContent = "Drill-down: " + rk + " = " + drill.r + (drill.c != null ? " · " + ck + " = " + drill.c : "") + " · " + rs.length + " rows";
    $("#o-dcsv").hidden = false;
    $("#o-drill").innerHTML = '<table><thead><tr><th>ID</th><th>Week</th><th>Day</th><th>Location</th><th>Channel</th><th>Service</th><th>Staff</th><th>Outcome</th></tr></thead><tbody>' + rs.map(r => '<tr><td>'+r.id+'</td><td>'+esc(r.week)+'</td><td>'+esc(r.day)+'</td><td>'+esc(r.site)+'</td><td>'+esc(r.channel || "(blank)")+'</td><td>'+esc(r.service)+'</td><td>'+esc(r.staff)+'</td><td>'+esc(r.outcome)+'</td></tr>').join("") + '</tbody></table>';
    $("#o-dcsv").onclick = () => dl("drilldown-sample.csv", ["id,week,day,location,channel,service,staff,outcome"].concat(rs.map(r => [r.id,r.week,r.day,r.site,r.channel,r.service,r.staff,r.outcome].map(v => '"'+String(v).replace(/"/g,'""')+'"').join(","))).join("\n"), "text/csv");
  }
  $("#o-pivot").onclick = e => { const td = e.target.closest("td[data-r]"); if (!td) return; drill = { r: td.dataset.r, c: td.dataset.c ?? null }; render(); $("#o-drill-h").scrollIntoView({behavior:"smooth", block:"nearest"}); };
  const COLS = ["id","week","day","site","channel","service","staff","outcome"];
  function dataTable(){
    const tb = $("#o-data"); if (tb.contains(document.activeElement) && document.activeElement !== tb) return;
    tb.innerHTML = '<thead><tr>' + ["ID","Week","Day","Location","Channel","Service","Staff","Outcome",""].map(h => '<th>'+h+'</th>').join("") + '</tr></thead><tbody>' + DATA.map((r,i) => '<tr>' + COLS.map(c => '<td class="'+(c==="id"?"":"edit")+'" '+(c==="id"?"":'contenteditable="true" spellcheck="false"')+' data-i="'+i+'" data-c="'+c+'">'+esc(r[c])+'</td>').join("") + '<td><button class="btn small" type="button" data-del="'+i+'" aria-label="Delete row">✕</button></td></tr>').join("") + '</tbody>';
    $("#o-count").textContent = DATA.length + " rows";
  }
  $("#o-data").addEventListener("focusout", e => { const td = e.target.closest("td.edit"); if (!td) return; const i = +td.dataset.i, c = td.dataset.c; if (DATA[i][c] !== td.textContent) { DATA[i][c] = td.textContent; save(); render(); } });
  $("#o-data").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("td.edit")) { e.preventDefault(); e.target.blur(); } });
  $("#o-data").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (!b) return; DATA.splice(+b.dataset.del, 1); save(); render(); });
  $("#o-addrow").onclick = () => { const n = DATA.length + 1; DATA.push({ id: "A-" + String(n).padStart(4,"0"), week: "W8", day: "Mon", site: "North", channel: "Phone", service: "Consultation", staff: "Staff A", outcome: "Completed" }); save(); render(); };
  $("#o-reset").onclick = () => { DATA = seed(); save(); drill = null; render(); };
  $("#o-icsv").onclick = () => dl("operations-records-sample.csv", [COLS.join(",")].concat(DATA.map(r => COLS.map(c => '"'+String(r[c]).replace(/"/g,'""')+'"').join(","))).join("\n"), "text/csv");
  $("#o-pcsv").onclick = () => dl("pivot-sample.csv", $$("#o-pivot tr").map(tr => $$("th,td", tr).map(c => '"'+c.textContent.trim()+'"').join(",")).join("\n"), "text/csv");
  ["o-period","o-week","o-ch","o-sv","o-site"].forEach(id => $("#"+id).onchange = () => { drill = null; render(); });
  ["o-row","o-col"].forEach(id => $("#"+id).onchange = () => { drill = null; render(); });
  addEventListener("resize", () => trend(filtered()));
  function formulas(){
    const p = $("#o-period").value, w = $("#o-week").value;
    $("#o-formulas").innerHTML = [
      ["No-show rate (cancellations excluded from denominator)", '=COUNTIFS(Outcome,"No-show")/(COUNTIFS(Outcome,"Completed")+COUNTIFS(Outcome,"No-show"))'],
      ["Completed value", '=SUMPRODUCT((Outcome="Completed")*(Service=PriceList[Service])*(PriceList[Price]))'],
      ["Price lookup", '=XLOOKUP(F2,PriceList[Service],PriceList[Price],"unmapped")'],
      ["Period comparison", '=LET(a,NoShowRate(W1:W4),b,NoShowRate(W5:W8),b-a)'],
      ["Pivot", '=QUERY(Records,"select Service, count(ID) where ... pivot Outcome",1)'],
      ["Duplicate check", '=COUNTIFS(Week,B2,Day,C2,Staff,G2,Service,F2)>1']
    ].map(([l,f]) => '<div style="margin-bottom:.45rem"><div class="muted">'+l+'</div><code class="formula">'+esc(f)+'</code></div>').join("");
  }
  function qa(){
    const blankCh = DATA.filter(r => !norm(r.channel)).length;
    const badSv = DATA.filter(r => !SV.includes(norm(r.service))).length;
    const badOut = DATA.filter(r => !canonOutcome(r.outcome)).length;
    const ws = DATA.filter(r => canonOutcome(r.outcome) && String(r.outcome) !== canonOutcome(r.outcome)).length;
    const keys = {}; DATA.forEach(r => { const k = [r.week,r.day,r.site,r.channel,r.service,r.staff,r.outcome].join("|"); keys[k] = (keys[k]||0)+1; });
    const dups = Object.values(keys).filter(v => v > 1).reduce((a,v) => a + v - 1, 0);
    $("#o-qa").innerHTML = '<table><thead><tr><th>Check</th><th class="num">Rows</th><th>Treatment in metrics</th></tr></thead><tbody>' + [["Blank channel", blankCh, "counted; grouped as (blank)"],["Unmapped service", badSv, "price lookup returns unmapped; value 0"],["Invalid outcome", badOut, "excluded from rates"],["Outcome with stray spaces/case", ws, "normalised before counting"],["Duplicate records", dups, "flagged for review"]].map(r => '<tr><td>'+r[0]+'</td><td class="num"><span class="badge '+(r[1]?"warn":"ok")+'">'+r[1]+'</span></td><td class="sm">'+r[2]+'</td></tr>').join("") + '</tbody></table>';
  }
  // fill filter options
  $("#o-week").insertAdjacentHTML("beforeend", [1,2,3,4,5,6,7,8].map(w => '<option>W'+w+'</option>').join(""));
  $("#o-ch").insertAdjacentHTML("beforeend", CH.map(c => '<option>'+c+'</option>').join(""));
  $("#o-sv").insertAdjacentHTML("beforeend", SV.map(c => '<option>'+c+'</option>').join(""));
  render();
})();

/* ===================== INTAKE & SCHEDULING: conflict-checked booking engine ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "intake-scheduling.html") return;
  const { $, $$, esc, dl, iso, pad } = window.SHOW;
  SHOW.artifactFirst();
  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Intake and booking";
  $(".eyebrow", head).textContent = "Live system";

  const lab = document.createElement("div"); lab.className = "lab"; lab.id = "ilab";
  lab.innerHTML = [
  '<div class="lab-bar"><b>Booking rules</b>',
    '<label class="sm" for="i-tz" style="margin:0">Client time zone</label><select id="i-tz" style="width:auto"><option value="Europe/Warsaw">Europe/Warsaw (clinic)</option><option value="Europe/London">Europe/London</option><option value="America/New_York">America/New_York</option><option value="Asia/Dubai">Asia/Dubai</option></select>',
    '<label class="sm" for="i-buf" style="margin:0">Buffer</label><select id="i-buf" style="width:auto"><option value="0">0 min</option><option value="10" selected>10 min</option><option value="15">15 min</option></select>',
    '<span class="sm muted">Business hours Mon–Fri 09:00–17:00, Sat 09:00–13:00 · clinic time</span>',
    '<span class="spacer"></span><button class="btn small" type="button" id="i-reset">Reset sample</button><span class="demo-tag">Demo with sample data</span></div>',
  '<div class="lab-grid c3">',
    '<div class="lab-col"><div class="lab-sub">Intake form</div>',
      '<div class="field"><label class="sm" for="i-name">Full name</label><input id="i-name" autocomplete="off" placeholder="e.g. Sample Client"><div class="err"></div></div>',
      '<div class="field"><label class="sm" for="i-email">Email</label><input id="i-email" autocomplete="off" placeholder="name@example.com"><div class="err"></div></div>',
      '<div class="field"><label class="sm" for="i-phone">Phone</label><input id="i-phone" autocomplete="off" placeholder="+48 500 000 000"><div class="err"></div></div>',
      '<div class="field"><label class="sm" for="i-sv">Service</label><select id="i-sv"></select></div>',
      '<div class="field"><label class="sm" for="i-staff">Staff</label><select id="i-staff"><option value="any">Any available</option><option>Staff A</option><option>Staff B</option><option>Staff C</option></select></div>',
      '<div class="field"><label class="sm" for="i-date">Date</label><input type="date" id="i-date"></div>',
      '<label class="sm" style="font-weight:500"><input type="checkbox" id="i-consent" style="width:auto"> Consent to appointment reminders</label>',
      '<div id="i-msg" class="sm" style="margin-top:.6rem" role="alert"></div></div>',
    '<div class="lab-col"><div class="lab-sub">Availability · <span id="i-daylbl"></span></div><div id="i-slots" style="display:grid;grid-template-columns:repeat(2,1fr);gap:.4rem"></div>',
      '<div class="sm" style="margin-top:.6rem" id="i-legend"><span class="badge ok">free</span> <span class="badge warn">buffer / conflict</span> <span class="badge">blocked</span> <span class="badge bad">outside hours</span></div>',
      '<div id="i-check" class="sm" style="margin-top:.8rem"></div></div>',
    '<div class="lab-col"><div class="lab-sub">Confirmation &amp; outputs</div><div id="i-out"><p class="muted sm">Select a free slot and confirm to generate the confirmation, calendar file and reminder schedule.</p></div></div>',
  '</div>',
  '<div class="lab-foot"><b>CRM records</b><span class="spacer"></span><input type="search" id="i-search" placeholder="Search records" aria-label="Search CRM" style="width:auto"></div>',
  '<div class="table-scroll"><table id="i-crm"><thead><tr><th>ID</th><th>Client</th><th>Contact</th><th>Service</th><th>Staff</th><th>Start (clinic)</th><th>End</th><th>Status</th><th></th></tr></thead><tbody></tbody></table></div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const SERVICES = { "Consultation": 30, "Follow-up": 20, "Treatment": 60, "Assessment": 45 };
  $("#i-sv").innerHTML = Object.entries(SERVICES).map(([s,d]) => '<option value="'+s+'">'+s+' · '+d+' min</option>').join("");
  // next Monday
  const today = new Date(); const nm = new Date(today); nm.setDate(today.getDate() + ((8 - today.getDay()) % 7 || 7));
  const monday = iso(nm);
  const addDays = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  $("#i-date").value = monday;
  const KEY = "showcase_intake_v2";
  const seed = () => ([
    { id:"R-301", name:"Sample Client 01", email:"client01@example.com", phone:"+48 500 000 101", service:"Consultation", staff:"Staff A", date: monday, start:"09:00", status:"Confirmed" },
    { id:"R-302", name:"Sample Client 02", email:"client02@example.com", phone:"+48 500 000 102", service:"Treatment", staff:"Staff B", date: monday, start:"10:30", status:"Confirmed" },
    { id:"R-303", name:"Sample Client 03", email:"client03@example.com", phone:"+48 500 000 103", service:"Follow-up", staff:"Staff A", date: monday, start:"13:00", status:"Confirmed" },
    { id:"R-304", name:"Sample Client 04", email:"client04@example.com", phone:"+48 500 000 104", service:"Assessment", staff:"Staff C", date: monday, start:"14:00", status:"Confirmed" },
    { id:"R-305", name:"Sample Client 05", email:"client05@example.com", phone:"+48 500 000 105", service:"Consultation", staff:"Staff B", date: addDays(monday,1), start:"11:00", status:"Confirmed" }]);
  let CRM = G.store.get(KEY, null) || seed();
  window.__intakeRecords = () => CRM; // read by the day-utilisation counter (records are only persisted after a change)
  const save = () => G.store.set(KEY, CRM);
  const mins = t => { const [h,m] = t.split(":").map(Number); return h*60+m; };
  const hhmm = m => pad(Math.floor(m/60)) + ":" + pad(m%60);
  const dur = r => SERVICES[r.service] || 30;
  function hours(date){ const d = new Date(date + "T00:00:00").getDay(); if (d === 0) return null; if (d === 6) return [9*60, 13*60]; return [9*60, 17*60]; }

  // time zone conversion: clinic local -> client tz, using Intl
  function tzOffset(tz, date){ const d = new Date(date.toISOString()); const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12:false, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit" }); const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value])); return Date.UTC(+p.year, +p.month-1, +p.day, +p.hour % 24, +p.minute) - d.getTime(); }
  function clinicToClient(date, time, tz){ const [h,m] = time.split(":").map(Number); const guess = new Date(Date.UTC(+date.slice(0,4), +date.slice(5,7)-1, +date.slice(8,10), h, m)); const clinicOff = tzOffset("Europe/Warsaw", guess); const utc = new Date(guess.getTime() - clinicOff); const clientOff = tzOffset(tz, utc); const local = new Date(utc.getTime() + clientOff); return { utc, label: pad(local.getUTCHours()) + ":" + pad(local.getUTCMinutes()) + (local.getUTCDate() !== utc.getUTCDate() + 0 && local.getUTCDate() !== +date.slice(8,10) ? " (" + iso(new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()))) + ")" : "") }; }

  let selected = null;
  function evaluate(date, start, service, staffPref, buf){
    const h = hours(date); const d = SERVICES[service]; const end = start + d;
    if (!h) return { state: "closed", why: "Clinic closed on Sundays" };
    if (start < h[0] || end > h[1]) return { state: "outside", why: "Outside business hours (" + hhmm(h[0]) + "–" + hhmm(h[1]) + ")" };
    const staffList = staffPref === "any" ? ["Staff A","Staff B","Staff C"] : [staffPref];
    const reasons = [];
    for (const st of staffList) {
      const clash = CRM.filter(r => r.date === date && r.status !== "Cancelled" && r.staff === st).find(r => start < mins(r.start) + dur(r) + buf && mins(r.start) < end + buf);
      if (!clash) return { state: "free", staff: st };
      const overlap = start < mins(clash.start) + dur(clash) && mins(clash.start) < end;
      reasons.push(st + ": " + (overlap ? "overlaps " : "buffer conflict with ") + clash.id + " (" + clash.start + "–" + hhmm(mins(clash.start)+dur(clash)) + ")");
    }
    return { state: "busy", why: reasons.join("; ") };
  }
  function renderSlots(){
    const date = $("#i-date").value, service = $("#i-sv").value, staff = $("#i-staff").value, buf = +$("#i-buf").value;
    $("#i-daylbl").textContent = date + " · " + service;
    let h = "";
    for (let t = 8*60; t <= 17*60; t += 30) {
      const e = evaluate(date, t, service, staff, buf);
      const cls = e.state === "free" ? "ok" : e.state === "busy" ? "warn" : e.state === "outside" ? "bad" : "";
      const label = e.state === "free" ? "free · " + e.staff : e.state === "busy" ? "conflict" : e.state === "outside" ? "outside hours" : "closed";
      const tz = $("#i-tz").value; const ct = tz !== "Europe/Warsaw" ? " · " + clinicToClient(date, hhmm(t), tz).label + " client" : "";
      h += '<button type="button" class="slot'+(e.state!=="free"?" taken":"")+(selected===t?" sel":"")+'" data-t="'+t+'" '+(e.state!=="free"?"disabled":"")+' title="'+esc(e.why||"")+'"><b>'+hhmm(t)+'–'+hhmm(t+SERVICES[service])+'</b><br><span class="sm">'+label+ct+'</span></button>';
    }
    $("#i-slots").innerHTML = h;
    if (selected != null) { const e = evaluate(date, selected, service, staff, buf); if (e.state !== "free") { selected = null; } }
  }
  $("#i-slots").onclick = e => { const b = e.target.closest("[data-t]"); if (!b || b.disabled) return; selected = +b.dataset.t; renderSlots(); check(); };
  ["i-date","i-sv","i-staff","i-buf","i-tz"].forEach(id => $("#"+id).addEventListener("change", () => { renderSlots(); check(); }));

  function dedupe(){ const em = $("#i-email").value.trim().toLowerCase(), ph = $("#i-phone").value.replace(/\D/g,""); if (!em && !ph) return null; return CRM.find(r => (em && r.email.toLowerCase() === em) || (ph && r.phone.replace(/\D/g,"") === ph)) || null; }
  function check(){
    const out = [];
    const dup = dedupe();
    if (dup) out.push('<span class="badge info">Existing client</span> matches ' + dup.id + ' (' + esc(dup.name) + ') — booking will attach to the existing record, no duplicate created.');
    if (selected != null) { const e = evaluate($("#i-date").value, selected, $("#i-sv").value, $("#i-staff").value, +$("#i-buf").value); out.push('<span class="badge ok">Slot ' + hhmm(selected) + '</span> assigned to ' + e.staff + ' · buffer ' + $("#i-buf").value + ' min checked'); }
    $("#i-check").innerHTML = out.join("<br>");
  }
  ["i-email","i-phone"].forEach(id => $("#"+id).addEventListener("input", check));

  function validate(){
    const errs = [];
    const set = (id, msg) => { const f = $("#"+id).closest(".field"); f.classList.toggle("invalid", !!msg); $(".err", f).textContent = msg || ""; if (msg) errs.push(msg); };
    set("i-name", $("#i-name").value.trim().length < 2 ? "Enter the client's full name." : "");
    set("i-email", !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test($("#i-email").value.trim()) ? "Enter a valid email." : "");
    const ph = $("#i-phone").value.replace(/\D/g,"");
    set("i-phone", ph && (ph.length < 9 || ph.length > 15) ? "Phone must have 9–15 digits." : "");
    if (!$("#i-consent").checked) errs.push("Reminder consent is required.");
    if (selected == null) errs.push("Select a free slot.");
    return errs;
  }
  // confirm button
  $("#i-check").insertAdjacentHTML("afterend", '<button class="btn primary" type="button" id="i-book" style="margin-top:.8rem">Confirm booking</button>');

  function icsFor(r){
    const st = clinicToClient(r.date, r.start, "Europe/Warsaw").utc; const en = new Date(st.getTime() + dur(r)*60000);
    const f = d => d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Showcase//Intake//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT","UID:" + r.id + "@example.com","DTSTAMP:" + f(new Date()),"DTSTART:" + f(st),"DTEND:" + f(en),"SUMMARY:" + r.service + " (" + r.staff + ")","DESCRIPTION:Booking " + r.id + " · sample data","STATUS:CONFIRMED","BEGIN:VALARM","TRIGGER:-PT24H","ACTION:DISPLAY","DESCRIPTION:Appointment reminder","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  }
  $("#i-book").onclick = () => {
    const errs = validate();
    if (errs.length) { $("#i-msg").innerHTML = errs.map(e => '<div class="bad-t">• ' + esc(e) + '</div>').join(""); return; }
    const date = $("#i-date").value, service = $("#i-sv").value, buf = +$("#i-buf").value;
    const e = evaluate(date, selected, service, $("#i-staff").value, buf);
    if (e.state !== "free") { $("#i-msg").innerHTML = '<div class="bad-t">Slot no longer available: ' + esc(e.why || e.state) + '</div>'; renderSlots(); return; }
    const dup = dedupe();
    const n = Math.max(305, ...CRM.map(r => +r.id.slice(2))) + 1;
    const rec = { id: "R-" + n, name: dup ? dup.name : $("#i-name").value.trim(), email: $("#i-email").value.trim(), phone: $("#i-phone").value.trim(), service, staff: e.staff, date, start: hhmm(selected), status: "Confirmed", clientId: dup ? dup.id : null };
    CRM.push(rec); save();
    const tz = $("#i-tz").value; const ct = clinicToClient(date, rec.start, tz);
    const startM = selected, endM = selected + SERVICES[service];
    const dayBefore = addDays(date, -1);
    const rem = $("#i-consent").checked ? [["Immediately", "Confirmation email + .ics invite"],[dayBefore + " " + rec.start, "Reminder email (24 h before, clinic time)"],[date + " " + hhmm(Math.max(0, startM - 120)), "SMS reminder (2 h before)"]] : [];
    const conf = "Subject: Your " + service.toLowerCase() + " is confirmed (" + rec.id + ")\n\nHello " + rec.name + ",\n\nYour " + service.toLowerCase() + " is booked for " + date + " at " + rec.start + "–" + hhmm(endM) + " clinic time" + (tz !== "Europe/Warsaw" ? " (" + ct.label + " " + tz + ")" : "") + " with " + rec.staff + ".\nA calendar invite is attached. Reply to reschedule or cancel.\n\nThank you.";
    $("#i-out").innerHTML = '<div class="email"><div class="eh"><b>Confirmation email</b> · To: ' + esc(rec.email) + '</div><div class="eb">' + esc(conf) + '</div></div>' +
      '<div class="btn-row" style="margin:.6rem 0"><button class="btn small" type="button" id="i-ics">Download .ics</button><span class="sm muted">' + (dup ? "Linked to existing client " + dup.id : "New client record") + '</span></div>' +
      '<div class="lab-sub">Reminder schedule</div><table class="sm"><tbody>' + rem.map(([t,d]) => '<tr><td>'+t+'</td><td>'+d+'</td></tr>').join("") + '</tbody></table>' +
      '<div class="lab-sub" style="margin-top:.8rem">CRM write (JSON)</div><pre>' + esc(JSON.stringify({ record_id: rec.id, client: rec.name, email: rec.email, service: rec.service, staff: rec.staff, start: rec.date + "T" + rec.start, end: rec.date + "T" + hhmm(endM), timezone: "Europe/Warsaw", buffer_min: buf, status: rec.status, dedupe: dup ? "matched " + dup.id : "new" }, null, 2)) + '</pre>' +
      '<div class="lab-sub" style="margin-top:.8rem">Calendar file (.ics)</div><pre class="sm">' + esc(icsFor(rec)) + '</pre>';
    $("#i-ics").onclick = () => dl(rec.id + ".ics", icsFor(rec), "text/calendar");
    $("#i-msg").innerHTML = '<span class="ok-t">Booked ' + rec.id + '</span>';
    selected = null; renderSlots(); renderCRM();
  };
  function renderCRM(){
    const q = ($("#i-search").value || "").toLowerCase();
    $("#i-crm tbody").innerHTML = CRM.filter(r => !q || JSON.stringify(r).toLowerCase().includes(q)).sort((a,b) => (a.date + a.start).localeCompare(b.date + b.start)).map(r => '<tr'+(r.status==="Cancelled"?' style="opacity:.5"':'')+'><td>'+r.id+'</td><td>'+esc(r.name)+(r.clientId?' <span class="badge info">↳ '+r.clientId+'</span>':"")+'</td><td class="sm">'+esc(r.email)+'</td><td>'+r.service+'</td><td>'+r.staff+'</td><td>'+r.date+' '+r.start+'</td><td>'+hhmm(mins(r.start)+dur(r))+'</td><td><span class="badge '+(r.status==="Confirmed"?"ok":"")+'">'+r.status+'</span></td><td>'+(r.status!=="Cancelled"?'<button class="btn small" type="button" data-cancel="'+r.id+'">Cancel</button> <button class="btn small" type="button" data-ics="'+r.id+'">.ics</button>':'')+'</td></tr>').join("");
  }
  $("#i-search").oninput = renderCRM;
  $("#i-crm").onclick = e => { const c = e.target.closest("[data-cancel]"), i = e.target.closest("[data-ics]"); if (c) { const r = CRM.find(x => x.id === c.dataset.cancel); r.status = "Cancelled"; save(); renderCRM(); renderSlots(); } if (i) { const r = CRM.find(x => x.id === i.dataset.ics); dl(r.id + ".ics", icsFor(r), "text/calendar"); } };
  $("#i-reset").onclick = () => { CRM = seed(); save(); selected = null; $("#i-out").innerHTML = '<p class="muted sm">Select a free slot and confirm to generate the confirmation, calendar file and reminder schedule.</p>'; renderSlots(); renderCRM(); };
  renderSlots(); renderCRM();
})();

/* ===================== SOP LIBRARY: interactive runbooks ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "sop-library.html") return;
  const { $, $$, esc, dl } = window.SHOW;
  SHOW.artifactFirst();
  const demo = $("#demo");
  $$(":scope > .wrap > *", demo).forEach(el => { if (!el.classList.contains("section-head")) el.classList.add("show-hide"); });
  const head = $(".section-head", demo);
  head.querySelector("h2").textContent = "Runbook runner";
  $(".eyebrow", head).textContent = "Live system";

  const RB = {
    intake: { id:"SOP-01", title:"Client intake & booking", version:"1.3", start:"s1", nodes: {
      s1:{ t:"Receive the enquiry", d:"Identify channel (phone, web, DM, AI assistant) and request type.", next:"d1" },
      d1:{ t:"Existing client?", d:"Search CRM by email, then phone.", opts:[["Yes","s2a"],["No","s2b"]] },
      s2a:{ t:"Open existing record", d:"Check upcoming appointments and notes before booking.", next:"s3" },
      s2b:{ t:"Create client record", d:"Capture name, email, phone; check for duplicates before saving.", next:"s3" },
      s3:{ t:"Confirm service and record reminder consent", d:"Service from catalogue; consent yes/no recorded.", next:"d2" },
      d2:{ t:"Requested slot free (incl. buffer)?", d:"Check staff availability, buffer and business hours.", opts:[["Yes","s4"],["No","s3b"]] },
      s3b:{ t:"Offer nearest free slots", d:"Offer up to three alternatives.", next:"d2" },
      s4:{ t:"Book and send confirmation", d:"Confirmation + calendar invite; schedule reminders if consent given.", next:"s5" },
      s5:{ t:"Verify CRM record", d:"Record shows correct slot, staff, status.", next:"end" },
      end:{ t:"Complete", d:"Intake finished.", end:true } } },
    qa: { id:"SOP-02", title:"AI call QA", version:"2.1", start:"s1", nodes: {
      s1:{ t:"Pull yesterday's call log", d:"Confirm every call has a row (calls vs rows reconciliation).", next:"s2" },
      s2:{ t:"Open calls marked needs_review", d:"Review 100% of flagged calls.", next:"s3" },
      s3:{ t:"Spot-check a sample of other calls", d:"Compare transcript with outcome, intent, entities and follow-up.", next:"d1" },
      d1:{ t:"Classification correct?", opts:[["Yes","d2"],["No","e1"]] },
      e1:{ t:"Log misclassification", d:"Record call ID, category and cause in the incident log.", next:"d2" },
      d2:{ t:"Guardrail breached?", d:"Quoted price, invented details, missed contact capture.", opts:[["Yes","e2"],["No","d3"]] },
      e2:{ t:"Log breach and draft guardrail change", d:"Change one rule at a time; re-test all scenarios.", next:"d3" },
      d3:{ t:"Integration failure?", d:"Missing rows, webhook errors, dead-letter entries.", opts:[["Yes","e3"],["No","s4"]] },
      e3:{ t:"Re-run failed deliveries", d:"Replay with same idempotency key; confirm no duplicate rows.", next:"s4" },
      s4:{ t:"Summarise errors and fixes", d:"Weekly QA summary with categories.", next:"end" },
      end:{ t:"Complete", d:"QA run finished.", end:true } } },
    onboarding: { id:"SOP-03", title:"Client onboarding", version:"1.2", start:"s1", nodes: {
      s1:{ t:"Kickoff", d:"Confirm goals, channels, hours, escalation contacts.", next:"s2" },
      s2:{ t:"Agree data schema", d:"Fields and allowed values for logged calls and follow-ups.", next:"d1" },
      d1:{ t:"Schema signed off?", opts:[["Yes","s3"],["No","s2"]] },
      s3:{ t:"Configure assistant and scenarios", d:"Conversation logic, guardrails, webhook routing.", next:"s4" },
      s4:{ t:"Run test calls", d:"Each intent plus edge cases: unclear caller, out-of-hours, escalation.", next:"d2" },
      d2:{ t:"All test calls pass?", opts:[["Yes","s5"],["No","f1"]] },
      f1:{ t:"Fix and re-test", d:"Adjust logic or prompts; repeat failed cases.", next:"s4" },
      s5:{ t:"Go live and monitor", d:"Close monitoring during the first days.", next:"s6" },
      s6:{ t:"Hand over", d:"SOPs, reporting routine, version log.", next:"end" },
      end:{ t:"Complete", d:"Onboarding finished.", end:true } } }
  };
  const VERSIONS = [
    ["SOP-01","1.0","Initial intake procedure"],["SOP-01","1.1","Added reminder-consent step"],["SOP-01","1.2","Added duplicate check before creating record"],["SOP-01","1.3","Added buffer check to slot decision"],
    ["SOP-02","1.0","Initial AI call QA sampling"],["SOP-02","1.2","Added needs_review outcome and escalation rule"],["SOP-02","2.0","Added calls-vs-rows reconciliation"],["SOP-02","2.1","Added idempotent replay for failed deliveries"],
    ["SOP-03","1.0","Initial onboarding checklist"],["SOP-03","1.1","Added schema sign-off before go-live"],["SOP-03","1.2","Added edge-case test calls before go-live"]];

  const lab = document.createElement("div"); lab.className = "lab"; lab.id = "slab";
  lab.innerHTML = [
  '<div class="lab-bar"><b>Runbook</b><span class="seg" id="s-pick"><button type="button" data-rb="intake" aria-pressed="true">SOP-01 Intake</button><button type="button" data-rb="qa" aria-pressed="false">SOP-02 AI call QA</button><button type="button" data-rb="onboarding" aria-pressed="false">SOP-03 Onboarding</button></span>',
    '<span class="spacer"></span><button class="btn small" type="button" id="s-restart">Restart</button><button class="btn small" type="button" id="s-md">Export Markdown</button><button class="btn small" type="button" id="s-print">Print / PDF</button><span class="demo-tag">Sample procedures</span></div>',
  '<div class="lab-grid c32">',
    '<div class="lab-col runbook"><div class="lab-sub"><span id="s-title"></span> · progress <span id="s-prog"></span></div><div class="bar" style="margin-bottom:.8rem"><i id="s-bar" style="width:0"></i></div><div id="s-run"></div><div class="lab-sub" style="margin-top:1rem">Path taken</div><ol id="s-path" class="sm" style="margin:0;padding-left:1.2rem"></ol></div>',
    '<div class="lab-col"><div class="lab-sub">Flow with decision branches</div><div id="s-flow" class="sm"></div>',
      '<div class="lab-sub" style="margin-top:1rem">QA checklist &amp; sign-off</div><ul class="check-list" id="s-qa"></ul><div class="sm" id="s-sign" style="margin-top:.5rem"></div></div>',
  '</div>',
  '<div class="lab-grid c2" style="border-top:1px solid var(--line)">',
    '<div class="lab-col"><div class="lab-sub">RACI</div><div class="table-scroll"><table class="sm"><thead><tr><th>Activity</th><th>Front desk</th><th>AI assistant</th><th>Automation / QA</th><th>Manager</th></tr></thead><tbody><tr><td>Answer enquiry</td><td>R</td><td>R</td><td>C</td><td>I</td></tr><tr><td>Capture intake details</td><td>R</td><td>R</td><td>A</td><td>I</td></tr><tr><td>Book slot</td><td>A</td><td>R</td><td>C</td><td>I</td></tr><tr><td>Review flagged calls</td><td>I</td><td>—</td><td>R</td><td>A</td></tr><tr><td>Change guardrails</td><td>I</td><td>—</td><td>R</td><td>A</td></tr><tr><td>Approve SOP changes</td><td>C</td><td>—</td><td>R</td><td>A</td></tr></tbody></table></div><p class="small-note">R responsible · A accountable · C consulted · I informed</p></div>',
    '<div class="lab-col"><div class="lab-sub">Version control</div><div class="table-scroll"><table class="sm" id="s-vers"></table></div><div class="toolbar" style="margin-top:.5rem"><select id="s-va" style="width:auto" aria-label="From version"></select><span>→</span><select id="s-vb" style="width:auto" aria-label="To version"></select></div><div id="s-vdiff" class="sm"></div></div>',
  '</div>'].join("");
  head.insertAdjacentElement("afterend", lab);

  const KEY = "showcase_sop_v2";
  let cur = "intake", state = G.store.get(KEY, {}) || {};
  const st = () => state[cur] || (state[cur] = { node: RB[cur].start, path: [], done: [], qa: [] });
  const save = () => G.store.set(KEY, state);
  const QA = { intake:["Required fields complete","Duplicate check done","Slot free incl. buffer","Confirmation sent","CRM record verified"], qa:["Calls vs rows reconciled","All needs_review calls checked","Sample spot-checked","Incidents logged","Guardrail changes re-tested"], onboarding:["Goals confirmed","Schema signed off","Test calls passed incl. edge cases","Client walkthrough done","Handover pack delivered"] };

  function render(){
    const rb = RB[cur], s = st();
    $$("#s-pick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.rb === cur));
    $("#s-title").textContent = rb.id + " · " + rb.title + " · v" + rb.version;
    const total = Object.values(rb.nodes).filter(n => !n.end).length;
    const doneCount = new Set(s.path).size;
    $("#s-prog").textContent = Math.min(doneCount, total) + " / " + total + " steps";
    $("#s-bar").style.width = Math.min(100, doneCount / total * 100) + "%";
    const n = rb.nodes[s.node];
    $("#s-run").innerHTML = '<div class="rb-step current"><b>' + esc(n.t) + '</b>' + (n.d ? '<div class="sm muted">' + esc(n.d) + '</div>' : '') + '<div class="btn-row" style="margin-top:.6rem">' + (n.end ? '<span class="badge ok">Runbook complete</span>' : n.opts ? n.opts.map(([l,to],i) => '<button class="btn small '+(i===0?"primary":"")+'" type="button" data-to="'+to+'" data-l="'+esc(l)+'">'+esc(l)+'</button>').join("") : '<button class="btn small primary" type="button" data-to="'+n.next+'" data-l="">Done →</button>') + '</div></div>';
    $("#s-path").innerHTML = s.path.map(p => '<li>' + esc(rb.nodes[p.node].t) + (p.choice ? ' — <b>' + esc(p.choice) + '</b>' : '') + '</li>').join("") || '<li class="muted">Not started</li>';
    // flow
    $("#s-flow").innerHTML = Object.entries(rb.nodes).map(([k,v]) => '<div style="display:flex;gap:.5rem;align-items:flex-start;padding:.25rem 0;border-left:2px solid '+(k===s.node?"var(--accent)":s.path.some(p=>p.node===k)?"var(--brand-2)":"var(--line)")+';padding-left:.6rem"><span class="mono" style="min-width:26px;color:var(--muted)">'+k+'</span><span>'+(v.opts?"◆ ":"")+'<b>'+esc(v.t)+'</b>' + (v.opts ? '<span class="muted"> → ' + v.opts.map(([l,to]) => esc(l) + ": " + to).join(" · ") + '</span>' : v.next ? '<span class="muted"> → ' + v.next + '</span>' : '') + '</span></div>').join("");
    const q = s.qa || [];
    $("#s-qa").innerHTML = QA[cur].map((x,i) => '<li><input type="checkbox" id="sq'+i+'" data-q="'+i+'" '+(q[i]?"checked":"")+'><label for="sq'+i+'" style="font-weight:500">'+x+'</label></li>').join("");
    const allQ = QA[cur].every((_,i) => q[i]);
    $("#s-sign").innerHTML = s.signed ? '<span class="badge ok">Signed off</span> ' + esc(s.signed) + ' <button class="btn small" type="button" id="s-unsign">Reopen</button>' : '<button class="btn small primary" type="button" id="s-signoff" '+(allQ && rb.nodes[s.node].end ? "" : "disabled")+' title="Complete the runbook and all QA checks">Sign off</button> <span class="muted">Enabled when the runbook is complete and all QA checks are ticked.</span>';
  }
  $("#s-run").onclick = e => { const b = e.target.closest("[data-to]"); if (!b) return; const s = st(); s.path.push({ node: s.node, choice: b.dataset.l }); s.node = b.dataset.to; save(); render(); };
  $("#s-qa").onchange = e => { const c = e.target.closest("[data-q]"); if (!c) return; const s = st(); s.qa = s.qa || []; s.qa[+c.dataset.q] = c.checked; if (!c.checked) delete s.signed; save(); render(); };
  $("#s-sign").onclick = e => { const s = st(); if (e.target.id === "s-signoff") { s.signed = RB[cur].id + " v" + RB[cur].version + " · " + new Date().toISOString().slice(0,16).replace("T"," "); save(); render(); } if (e.target.id === "s-unsign") { delete s.signed; save(); render(); } };
  $("#s-pick").onclick = e => { const b = e.target.closest("[data-rb]"); if (!b) return; cur = b.dataset.rb; render(); versions(); };
  $("#s-restart").onclick = () => { state[cur] = { node: RB[cur].start, path: [], done: [], qa: [] }; save(); render(); };

  function md(){ const rb = RB[cur]; let out = "# " + rb.id + " · " + rb.title + " (v" + rb.version + ")\n\n"; let i = 1;
    Object.entries(rb.nodes).forEach(([k,v]) => { if (v.end) return; out += (i++) + ". **" + v.t + "**" + (v.d ? " — " + v.d : "") + "\n"; if (v.opts) v.opts.forEach(([l,to]) => out += "   - " + l + " → " + rb.nodes[to].t + "\n"); });
    out += "\n## QA checklist\n" + QA[cur].map(x => "- [ ] " + x).join("\n") + "\n\n## Version history\n" + VERSIONS.filter(v => v[0] === rb.id).map(v => "- " + v[1] + ": " + v[2]).join("\n") + "\n";
    return out; }
  $("#s-md").onclick = () => dl(RB[cur].id + ".md", md(), "text/markdown");
  $("#s-print").onclick = () => { const w = window.open("", "_blank"); if (!w) { print(); return; } const html = md().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/^# (.*)$/m, "<h1>$1</h1>").replace(/^## (.*)$/gm, "<h2>$1</h2>").replace(/\*\*(.*?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); w.document.write('<html><head><title>' + RB[cur].id + '</title><style>body{font-family:sans-serif;max-width:760px;margin:2rem auto;line-height:1.5}</style></head><body>' + html + '</body></html>'); w.document.close(); w.print(); };

  function versions(){ const id = RB[cur].id; const vs = VERSIONS.filter(v => v[0] === id);
    $("#s-vers").innerHTML = '<thead><tr><th>Version</th><th>Change</th></tr></thead><tbody>' + vs.map(v => '<tr'+(v[1]===RB[cur].version?' style="font-weight:700"':'')+'><td>'+v[1]+(v[1]===RB[cur].version?' · current':'')+'</td><td>'+esc(v[2])+'</td></tr>').join("") + '</tbody>';
    const opts = vs.map(v => '<option>'+v[1]+'</option>').join(""); $("#s-va").innerHTML = opts; $("#s-vb").innerHTML = opts; $("#s-va").selectedIndex = 0; $("#s-vb").selectedIndex = vs.length - 1; vdiff(); }
  function vdiff(){ const id = RB[cur].id; const vs = VERSIONS.filter(v => v[0] === id); const a = vs.findIndex(v => v[1] === $("#s-va").value), b = vs.findIndex(v => v[1] === $("#s-vb").value);
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    $("#s-vdiff").innerHTML = '<div class="diff">' + vs.slice(lo + 1, hi + 1).map(v => '<div><ins>+ ' + v[1] + ' ' + esc(v[2]) + '</ins></div>').join("") + (lo === hi ? '<span class="muted">Same version.</span>' : '') + '</div>'; }
  $("#s-va").onchange = vdiff; $("#s-vb").onchange = vdiff;
  render(); versions();
})();

/* ===================== HOME: working preview strip ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "index.html") return;
  const { $, $$, esc } = window.SHOW;
  const hero = $(".hero");
  const h1 = $("h1", hero); if (h1) h1.textContent = "Operations, data & AI workflow systems";
  const lead = $(".lead", hero); if (lead) lead.textContent = "Working systems that run in the browser, on sample data.";
  const btns = $(".btn-row", hero); if (btns) btns.classList.add("show-hide");
  const kpis = $(".kpis", hero); if (kpis) kpis.classList.add("show-hide");
  const grid = $(".hero-grid", hero); if (grid) grid.style.gridTemplateColumns = "1fr";

  const strip = document.createElement("div"); strip.className = "preview-strip hero-lab";
  strip.innerHTML = [
    '<div class="mini" id="m-voice"><div class="mh"><span>AI voice receptionist</span><span class="demo-tag">Sample</span></div><div class="mb"><div class="transcript" id="mv-tr" style="min-height:0;max-height:150px"></div><div class="choices" id="mv-ch"></div></div><div class="mf"><a href="voice-receptionist.html">Open full call simulator →</a></div></div>',
    '<div class="mini" id="m-clean"><div class="mh"><span>Data cleanup</span><span class="demo-tag">Sample</span></div><div class="mb" id="mc-body"></div><div class="mf"><a href="data-cleanup.html">Open cleaning engine →</a></div></div>',
    '<div class="mini" id="m-bill"><div class="mh"><span>Billing &amp; aging</span><span class="demo-tag">Sample</span></div><div class="mb"><label class="sm" for="mb-asof">As of </label><input type="date" id="mb-asof" value="2026-04-15" style="width:auto;padding:.2rem .4rem;font-size:.8rem"><div id="mb-body" style="margin-top:.5rem"></div></div><div class="mf"><a href="billing-tracker.html">Open receivables ledger →</a></div></div>',
    '<div class="mini" id="m-intake"><div class="mh"><span>Intake &amp; scheduling</span><span class="demo-tag">Sample</span></div><div class="mb" id="mi-body"></div><div class="mf"><a href="intake-scheduling.html">Open booking engine →</a></div></div>',
    '<div class="mini" id="m-ops"><div class="mh"><span>Ops dashboard</span><span class="demo-tag">Sample</span></div><div class="mb" id="mo-body"></div><div class="mf"><a href="ops-dashboard.html">Open dashboard →</a></div></div>',
    '<div class="mini" id="m-sop"><div class="mh"><span>SOP runbook</span><span class="demo-tag">Sample</span></div><div class="mb" id="ms-body"></div><div class="mf"><a href="sop-library.html">Open runbook runner →</a></div></div>'
  ].join("");
  (grid || $(".wrap", hero)).insertAdjacentElement("beforeend", strip);

  /* voice mini: small branching tree */
  const VT = {
    start:{ ai:"Thanks for calling. Test drive, service, or something else?", opts:[["Test drive, please","slot"],["What's your best price?","price"],["Can I talk to a person?","human"]] },
    slot:{ ai:"I can offer Saturday 11:00 or Monday 09:30.", opts:[["Saturday 11:00","booked"],["Monday 09:30","booked"]] },
    price:{ ai:"I can't quote prices, but a sales advisor can call you back.", opts:[["Yes, call me back","callback"]] },
    human:{ ai:"Of course, I'll transfer you to the duty manager.", opts:[], end:"escalated" },
    booked:{ ai:"You're booked. You'll get a confirmation shortly.", opts:[], end:"booked" },
    callback:{ ai:"Thank you, a sales advisor will call you back.", opts:[], end:"callback_requested" } };
  let vn;
  function vrender(){ const tr = $("#mv-tr"); const n = VT[vn];
    $("#mv-ch").innerHTML = n.opts.length ? n.opts.map(([l,to],i) => '<button type="button" data-to="'+to+'" style="padding:.3rem .5rem;font-size:.78rem">'+l+'</button>').join("") : '<button type="button" data-restart="1" style="padding:.3rem .5rem;font-size:.78rem">↻ New call · outcome: <b>'+n.end+'</b></button>'; }
  function vsay(who, text){ const d = document.createElement("div"); d.className = "msg " + who; d.textContent = text; $("#mv-tr").appendChild(d); $("#mv-tr").scrollTop = 9999; }
  function vstart(){ $("#mv-tr").innerHTML = ""; vn = "start"; vsay("ai", VT.start.ai); vrender(); }
  $("#mv-ch").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.restart) { vstart(); return; } vsay("caller", b.textContent); vn = b.dataset.to; setTimeout(() => { vsay("ai", VT[vn].ai); vrender(); }, 250); };
  vstart();

  /* cleanup mini */
  const raw = [["  record a one","insta"],["RECORD B TWO","Website"],["record c  three ","fb"],["Record a One","Instagram"]];
  const clean = [["Record A One","Instagram"],["Record B Two","Website"],["Record C Three","Facebook"],["Record A One ⊘ dup","Instagram"]];
  let flipped = false;
  function mc(){ $("#mc-body").innerHTML = '<table><thead><tr><th>Name</th><th>Channel</th></tr></thead><tbody>' + (flipped ? clean : raw).map(r => '<tr'+(flipped && r[0].includes("dup") ? ' style="text-decoration:line-through;opacity:.6"' : '')+'><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join("") + '</tbody></table><div class="btn-row" style="margin-top:.5rem"><span class="seg"><button type="button" data-f="0" aria-pressed="'+(!flipped)+'">Raw</button><button type="button" data-f="1" aria-pressed="'+flipped+'">Cleaned</button></span></div>'; }
  $("#mc-body").onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; flipped = b.dataset.f === "1"; mc(); };
  mc();

  /* billing mini */
  const INV = [["INV-0302","2026-01-26",120],["INV-0305","2026-03-11",350],["INV-0307","2026-04-01",275],["INV-0309","2026-04-16",360],["INV-0310","2026-04-22",190]];
  function mb(){ const asof = $("#mb-asof").value; const dd = s => new Date(s+"T00:00:00"); const bk = { "Current":0, "1–30":0, "31–60":0, "61–90":0, "90+":0 };
    INV.forEach(([id,due,bal]) => { const od = Math.round((dd(asof) - dd(due)) / 864e5); bk[od <= 0 ? "Current" : od <= 30 ? "1–30" : od <= 60 ? "31–60" : od <= 90 ? "61–90" : "90+"] += bal; });
    const mx = Math.max(1, ...Object.values(bk));
    $("#mb-body").innerHTML = Object.entries(bk).map(([k,v]) => '<div style="display:grid;grid-template-columns:52px 1fr 44px;gap:.4rem;align-items:center;font-size:.76rem;margin:.2rem 0"><span>'+k+'</span><div class="bar"><i style="width:'+(v/mx*100)+'%"></i></div><span>€'+v+'</span></div>').join(""); }
  $("#mb-asof").onchange = mb; mb();

  /* intake mini */
  const taken = { "09:00":"A", "10:30":"B", "13:00":"A" };
  let booked = [];
  function mi(){ $("#mi-body").innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:.3rem">' + ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30"].map(t => { const b = booked.includes(t); const tk = taken[t]; return '<button type="button" class="slot'+(tk||b?" taken":"")+'" data-t="'+t+'" '+(tk||b?"disabled":"")+' style="font-size:.74rem;padding:.25rem">'+t+'<br>'+(b?"booked":tk?"busy":"free")+'</button>'; }).join("") + '</div><div class="sm muted" style="margin-top:.4rem">' + (booked.length ? booked.length + " sample booking(s) added · buffer 10 min applied" : "Click a free slot to book") + '</div>'; }
  $("#mi-body").onclick = e => { const b = e.target.closest("[data-t]"); if (!b || b.disabled) return; booked.push(b.dataset.t); mi(); };
  mi();

  /* ops mini */
  const weeks = [52, 55, 49, 58, 50, 54, 47, 53];
  $("#mo-body").innerHTML = '<div style="display:flex;align-items:flex-end;gap:4px;height:110px">' + weeks.map((v,i) => '<div style="flex:1;background:#2f7266;height:'+(v/60*100)+'%;border-radius:3px 3px 0 0" title="W'+(i+1)+'"></div>').join("") + '</div><table style="margin-top:.4rem"><tbody><tr><td>Appointments</td><td class="num">428</td></tr><tr><td>No-show rate</td><td class="num">25.2%</td></tr></tbody></table>';

  /* sop mini */
  const steps = ["Receive enquiry","Existing client? → create record","Confirm service & consent","Slot free incl. buffer? → book","Verify CRM record"];
  let sd = 0;
  function ms(){ $("#ms-body").innerHTML = steps.map((s,i) => '<div style="display:flex;gap:.4rem;align-items:center;margin:.25rem 0"><span class="badge '+(i<sd?"ok":"")+'">'+(i<sd?"✓":i+1)+'</span><span>'+s+'</span></div>').join("") + '<button class="btn small" type="button" id="ms-next" style="margin-top:.3rem">'+(sd>=steps.length?"↻ Restart":"Next step →")+'</button>'; }
  $("#ms-body").onclick = e => { if (e.target.id !== "ms-next") return; sd = sd >= steps.length ? 0 : sd + 1; ms(); };
  ms();

  /* compact the rest of home */
  const roles = $("#roles");
  if (roles) { const h2 = $("h2", roles); if (h2) h2.textContent = "Role map"; const l = $(".lead", roles); if (l) l.classList.add("show-hide"); }
  const matrix = $("#matrix"); if (matrix) { $$(".lead", matrix).forEach(l => l.classList.add("show-hide")); $("table", matrix)?.classList.add("compact-matrix"); }
  // move matrix right after roles, keep it secondary
})();

/* ===================== APPROACH: compact, artifact-led ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (page !== "about.html") return;
  const { $, $$ } = window.SHOW;
  const h1 = $(".page-hero h1"); if (h1) h1.textContent = "Approach & capabilities";
  const lead = $(".page-hero .lead"); if (lead) lead.textContent = "Operations, data and AI workflow delivery: process, artefacts and toolset.";
  // build artifact block: process diagram with outputs per stage
  const stages = [
    ["Discover","Process map · channel list"],
    ["Design","Conversation flow · data schema"],
    ["Build","Assistant · Make.com scenario · Sheets/CRM"],
    ["Test & QA","Test-call log · edge cases · output audit"],
    ["Operate","Call log · KPI report · incident log"],
    ["Document","SOPs · onboarding checklist · version log"]];
  const sec = document.createElement("section"); sec.className = "block";
  sec.innerHTML = '<div class="wrap"><span class="eyebrow">Delivery process</span><div class="flow">' + stages.map(([s,o],i) => '<div class="node"><b>'+(i+1)+' · '+s+'</b><small>'+o+'</small></div>' + (i<stages.length-1?'<div class="arr">→</div>':'')).join("") + '</div></div>';
  const main = $("main"); const first = $("section.block", main);
  main.insertBefore(sec, first);
  // hide verbose sections: principles, failure modes, communication, handover prose — keep background facts, capability matrix, toolset, languages
  $$("main section.block").forEach(s => {
    const eb = $(".eyebrow", s)?.textContent.trim() || "";
    const h2 = $("h2", s)?.textContent.trim() || "";
    if (/^Approach$/.test(eb) || /Quality & risk/.test(eb) || /Toolset in use/.test(eb)) s.classList.add("show-hide");
    if (/^Delivery process$/.test(eb) && s !== sec) s.classList.add("show-hide");
  });
  // remove added prose blocks inside remaining sections
  $$("main .split, main details.acc, main .stage-list, main .small-note").forEach(e => e.classList.add("show-hide"));
  $$("main h3").forEach(h => { if (/Quality gates|Handover|Operating standards|Tool proficiency/.test(h.textContent)) { const box = h.nextElementSibling; h.classList.add("show-hide"); if (box) box.classList.add("show-hide"); } });
})();

/* ===================== PROJECT PAGES: cut explanatory copy ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  if (!["voice-receptionist.html","intake-scheduling.html","ops-dashboard.html","billing-tracker.html","data-cleanup.html","sop-library.html"].includes(page)) return;
  const { $, $$ } = window.SHOW;
  // Old proof panels from v1 that duplicate the new labs: keep artifacts (schemas, payloads, rules), hide narrative cards
  const NARRATIVE = /What .good. looks like|Before$|What the tracker standardises|What documentation changes|Questions the dashboard answers|Questions about this demo|Metric caveats|Exception list for reporting|Guided walkthrough/i;
  $$("#proof .card, #demo .card, #handoff .card, #proof .split, #demo .split").forEach(c => { const h = $("h3", c); if (h && NARRATIVE.test(h.textContent.trim())) c.classList.add("show-hide"); });
  $$(".split").forEach(sp => { if ($$(":scope > *", sp).every(ch => ch.classList.contains("show-hide"))) sp.classList.add("show-hide"); });
  $$(".note").forEach(n => n.classList.add("show-hide"));
  // hide old v1 demo remnants already hidden; hide "Skills shown" chips
  $$("#handoff .chips").forEach(c => { if (/Skills shown/.test(c.textContent)) c.classList.add("show-hide"); });
  // related links paragraph
  $$("main p.small-note").forEach(p => { if (/^Related:/.test(p.textContent.trim())) p.classList.add("show-hide"); });
})();

/* ===================== circuit 6 trims ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  if (page === "index.html") {
    // compact project cards: title, role badges, link
    $$("#project-cards article").forEach(a => { $$("p.muted", a).forEach(p => p.classList.add("show-hide")); $$(".btn", a).forEach((b,i) => { if (i > 0) b.classList.add("show-hide"); }); });
    // explanatory sections hidden
    $$("main section.block").forEach(s => { const h2 = $("h2", s)?.textContent || ""; if (/Four sections|Suggested|Evidence|How to read|Scope of work|One operation/i.test(h2)) s.classList.add("show-hide"); });
    $$("#scope").forEach(s => s.classList.add("show-hide"));
    $$("#evidence").forEach(s => s.classList.add("show-hide"));
    const chipsTools = $$(".hero .chips").find(c => /Core toolset/.test(c.textContent));
    // keep toolset chips
  }
  if (page === "about.html") {
    $$("main section.block").forEach(s => { const eb = $(".eyebrow", s)?.textContent.trim() || ""; if (/Background in brief/.test(eb)) { $$("p.muted", s).forEach(p => p.classList.add("show-hide")); } });
    $$("main table").forEach(t => { if (/Experience areas/.test(t.closest(".panel")?.querySelector(".panel-head")?.textContent || "")) t.closest(".panel").classList.add("show-hide"); });
  }
})();

/* ===================== CIRCUIT 7: artifact depth & evidence ===================== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  const dl = window.SHOW.dl;
  const proj = ["voice-receptionist.html","intake-scheduling.html","ops-dashboard.html","billing-tracker.html","data-cleanup.html","sop-library.html"].includes(page);
  if (proj) { const cs = $(".case-strip"); if (cs) cs.classList.add("show-hide"); }

  /* ---- integration contract (request/response, errors, idempotency) ---- */
  const CONTRACTS = {
    "voice-receptionist.html": {
      title: "Integration contract · Bland.ai → Make.com webhook → Google Sheets",
      req: 'POST /hooks/make/call-completed HTTP/1.1\nContent-Type: application/json\nIdempotency-Key: idem_0aff7b28\nX-Signature: sha256=...\n\n{\n  "event": "call.completed",\n  "call_id": "C-1050",\n  "transcript": [\n    {"speaker":"assistant","text":"Hi, thanks for calling..."},\n    {"speaker":"caller","text":"I want to book a test drive..."}\n  ],\n  "classification": {\n    "intent": "test_drive",\n    "outcome": "booked",\n    "priority": "medium"\n  }\n}',
      res: ['200 OK · {"accepted":true,"duplicate":false,"row":42}', '200 OK · {"accepted":true,"duplicate":true}  (replay with same key)', '400 Bad Request · {"error":"schema_invalid","field":"classification.outcome"}', '401 Unauthorized · {"error":"bad_signature"}', '429 Too Many Requests · Retry-After: 5', '503 Service Unavailable · retry with exponential backoff: 2s, 4s, 8s → dead-letter'],
      rules: [["Idempotency","Key = hash(call_id + outcome + entities); stored 24 h; replays return duplicate:true and write no row"],["Ordering","Rows keyed by call_id; late events update the same row"],["Validation","Payload validated against schema v3 before the Sheets write"],["Failure","3 attempts, then dead-letter + QA alert; daily calls-vs-rows reconciliation"]]
    },
    "intake-scheduling.html": {
      title: "Integration contract · booking form → calendar/CRM",
      req: 'POST /api/bookings HTTP/1.1\nContent-Type: application/json\nIdempotency-Key: bk_7f31c2\n\n{\n  "client": {"email": "client07@example.com"},\n  "service": "Consultation",\n  "staff": "any",\n  "start": "2026-12-28T09:00",\n  "timezone": "Europe/Warsaw",\n  "reminder_consent": true\n}',
      res: ['201 Created · {"record_id":"R-306","staff":"Staff B","dedupe":"new"}', '200 OK · {"record_id":"R-306","duplicate":true}  (double submit)', '409 Conflict · {"error":"slot_unavailable","alternatives":["09:30","10:00"]}', '422 Unprocessable · {"error":"validation","fields":["email"]}', '503 · retry; idempotency key prevents double booking'],
      rules: [["Conflict check","Re-checked server-side at confirm time, including buffer"],["Dedupe","Match existing client on normalised email or phone"],["Idempotency","Double-clicks return the original booking"],["Time zone","Stored in clinic time; converted for client display and .ics in UTC"]]
    },
    "billing-tracker.html": {
      title: "Integration contract · bank feed → ledger",
      req: 'GET /api/bank/transactions?from=2026-04-01&to=2026-04-15\nAccept: application/json',
      res: ['200 OK · {"transactions":[{"id":"BNK-7795","date":"2026-04-12","amount":275.00,"reference":"INV-0307"}]}', '401 Unauthorized · token expired → refresh and retry once', '429 · honour Retry-After', '500 · retry 3× with backoff, then alert'],
      rules: [["Match order","1) bank reference 2) invoice reference + amount 3) amount + date ±3 days"],["Exceptions","Unrecorded, unidentified, unknown invoice, ledger-only"],["Duplicates","A bank line matches at most one ledger payment"],["Control","Sum of aging buckets = accounts receivable"]]
    },
    "data-cleanup.html": {
      title: "Integration contract · import → master list",
      req: 'POST /api/import HTTP/1.1\nContent-Type: text/csv\nIdempotency-Key: imp_<sha256 of file>\n\nname,email,phone,first_contact,amount,channel,status\n...',
      res: ['200 OK · {"rows_in":17,"rows_out":11,"duplicates_removed":6,"issues":6}', '200 OK · {"duplicate_import":true}  (same file hash)', '415 Unsupported Media Type · {"error":"expected_csv"}', '422 · {"error":"missing_columns","columns":["email"]}'],
      rules: [["File identity","Same file imported twice is detected by hash"],["Row identity","client_id assigned after dedupe, stable across re-runs"],["Exceptions","Invalid values kept and reported, never silently dropped"],["Audit","Every change recorded with row, field, old, new, rule"]]
    },
    "ops-dashboard.html": {
      title: "Integration contract · records export → dashboard",
      req: 'GET /api/appointments?week_from=W1&week_to=W8\nAccept: text/csv',
      res: ['200 OK · text/csv, 428 rows', '204 No Content · empty period → dashboard shows "—" not 0%', '401 · re-authenticate', '503 · use last successful snapshot, flag as stale'],
      rules: [["Refresh","Full replace of raw tab, reference lists untouched"],["Stale data","Last refresh timestamp shown; stale snapshot flagged"],["QA gate","Metrics computed after normalisation; invalid outcomes excluded"],["Reconcile","KPI total = pivot grand total"]]
    },
    "sop-library.html": {
      title: "Document contract · runbook state",
      req: '{\n  "runbook": "SOP-01",\n  "version": "1.3",\n  "node": "d2",\n  "path": [\n    {"node":"s1"},\n    {"node":"d1","choice":"No"}\n  ],\n  "qa": [true, true, false, false, false],\n  "signed": null\n}',
      res: ['Saved locally per runbook', 'Restart clears path and QA for the selected runbook only', 'Export → SOP-01.md with steps, branches, QA checklist, version history'],
      rules: [["Versioning","Major.minor; current version marked"],["Sign-off","Only when runbook complete and all QA checks ticked"],["Branches","Decision nodes record the chosen branch in the path"],["Export","Markdown export mirrors the current runbook"]]
    }
  };
  if (proj && CONTRACTS[page]) {
    const c = CONTRACTS[page];
    const proof = $("#proof .wrap");
    if (proof) {
      const el = document.createElement("div"); el.className = "lab"; el.style.marginTop = "1rem";
      el.innerHTML = '<div class="lab-bar"><b>' + c.title + '</b><span class="spacer"></span><span class="demo-tag">Sample payloads</span></div><div class="lab-grid c2"><div class="lab-col"><div class="lab-sub">Request</div><pre>' + esc(c.req) + '</pre></div><div class="lab-col"><div class="lab-sub">Responses</div>' + c.res.map(r => '<code class="formula">' + esc(r) + '</code>').join("") + '</div></div><div class="table-scroll" style="border-top:1px solid var(--line)"><table class="sm"><thead><tr><th>Rule</th><th>Behaviour</th></tr></thead><tbody>' + c.rules.map(([a,b]) => '<tr><th scope="row">' + a + '</th><td>' + b + '</td></tr>').join("") + '</tbody></table></div>';
      proof.appendChild(el);
    }
  }

  /* ---- voice: transcript export + guardrail hit counter + scenario presets ---- */
  if (page === "voice-receptionist.html") {
    const bar = $("#vlab .lab-bar");
    bar.insertAdjacentHTML("afterbegin", '<span class="seg" id="v-preset"><button type="button" data-p="book" aria-pressed="false">Preset: booking</button><button type="button" data-p="price" aria-pressed="false">Preset: price → callback</button><button type="button" data-p="unclear" aria-pressed="false">Preset: unclear</button><button type="button" data-p="ooh" aria-pressed="false">Preset: out-of-hours escalation</button></span>');
    const clickText = async (t) => { const b = $$("#v-choices button").find(x => x.textContent.includes(t)); if (b) { b.click(); await G.sleep(650); } };
    $("#v-preset").onclick = async e => { const b = e.target.closest("[data-p]"); if (!b) return;
      const p = b.dataset.p; $("#v-time").value = p === "ooh" ? "out" : "in"; $("#v-reset").click(); await G.sleep(300);
      if (p === "book") { await clickText("test drive"); await clickText("Sat 11:00"); await clickText("Alex Sample"); await clickText("Yes"); }
      if (p === "price") { await clickText("financing"); await clickText("Alex Sample"); await clickText("Yes"); }
      if (p === "unclear") { await clickText("hello?"); await clickText("wrong number"); }
      if (p === "ooh") { await clickText("complaint"); await clickText("Sam Sample"); await clickText("Yes"); }
    };
    $("#vlab .lab-foot").insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="v-trdl">Export transcript</button>');
    $("#v-trdl").onclick = () => dl("call-transcript-sample.txt", $$("#v-tr .msg").map(m => (m.classList.contains("ai") ? "Assistant: " : "Caller: ") + m.childNodes[1]?.textContent).join("\n"));
    // guardrail coverage matrix
    $("#proof .wrap")?.insertAdjacentHTML("beforeend", '<div class="panel" style="margin-top:1rem"><div class="panel-head">Guardrail coverage by branch <span class="demo-tag spacer">From the dialog logic</span></div><div class="table-scroll"><table class="sm"><thead><tr><th>Branch</th><th>G1 no price quotes</th><th>G2 listed slots only</th><th>G3 escalation</th><th>G4 unclear → review</th><th>G5 out-of-hours</th><th>G7 confirm number</th><th>Outcome</th></tr></thead><tbody>' + [
      ["Test drive → slot → contact", "", "●", "", "", "", "●", "booked"],
      ["Sunday request", "", "●", "", "", "", "●", "booked / callback_requested"],
      ["Price / financing question", "●", "", "", "", "", "●", "callback_requested"],
      ["Asks for a person (open)", "", "", "●", "", "", "", "escalated"],
      ["Complaint after hours", "", "", "●", "●", "●", "escalated"],
      ["Unclear ×2", "", "", "", "●", "", "", "needs_review"],
      ["Declines to give number", "", "", "", "", "", "", "needs_review"]
    ].map(r => '<tr><td>' + r[0] + '</td>' + r.slice(1,7).map(v => '<td style="text-align:center;color:var(--brand)">' + v + '</td>').join("") + '<td class="mono">' + r[7] + '</td></tr>').join("") + '</tbody></table></div></div>');
  }

  /* ---- data cleanup: mapping editor + review decisions + phone/date/currency coverage ---- */
  if (page === "data-cleanup.html") {
    const rulesCol = $("#d-rules").closest(".lab-col");
    rulesCol.insertAdjacentHTML("beforeend", '<details class="acc" style="margin-top:.8rem"><summary class="sm">Channel mapping (editable)</summary><div class="body"><textarea class="code" id="d-map" style="min-height:90px" aria-label="Channel mapping">insta=Instagram\nig=Instagram\nfb=Facebook\nweb=Website\nphone=Phone\nai=AI assistant</textarea><button class="btn small" type="button" id="d-map-apply">Apply mapping</button></div></details>');
    // hook into engine by post-processing? The engine uses internal CH. Instead, apply mapping to raw input values before cleaning.
    $("#d-map-apply").onclick = () => { const map = {}; $("#d-map").value.split("\n").forEach(l => { const [k,v] = l.split("="); if (k && v) map[k.trim().toLowerCase()] = v.trim(); });
      const lines = $("#d-in").value.split("\n"); const hdr = lines[0].split(",").map(h => h.trim().toLowerCase()); const ci = hdr.indexOf("channel");
      if (ci < 0) return;
      $("#d-in").value = lines.map((l, i) => { if (i === 0) return l; const cells = l.match(/(".*?"|[^,]*)(,|$)/g); return l; }).join("\n");
      // simpler: replace whole-cell channel tokens
      $("#d-in").value = $("#d-in").value.split("\n").map((l, i) => { if (!i) return l; let parts = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; if (ch === "," && !q) { parts.push(cur); cur = ""; } else cur += ch; } parts.push(cur); const v = (parts[ci] || "").replace(/"/g,"").trim().toLowerCase(); if (map[v]) parts[ci] = map[v]; return parts.join(","); }).join("\n");
      $("#d-run").click(); };
    // review decisions for candidate pairs
    $("#d-out").addEventListener("click", e => {});
    $("#proof .wrap")?.insertAdjacentHTML("beforeend", '<div class="panel" style="margin-top:1rem"><div class="panel-head">Normalisation coverage — formats handled by the engine <span class="demo-tag spacer">Examples</span></div><div class="table-scroll"><table class="sm"><thead><tr><th>Field</th><th>Input variants</th><th>Output</th><th>Rejected / flagged</th></tr></thead><tbody><tr><td>Phone</td><td><code>0500 000 001</code> · <code>+48500000001</code> · <code>0048 500 000 004</code> · <code>+48-500-000-005</code></td><td><code>+48 500 000 001</code></td><td><code>12345</code> (too few digits)</td></tr><tr><td>Date</td><td><code>14/01/2026</code> · <code>14.01.2026</code> · <code>2026-01-15</code> · <code>2026/01/19</code> · <code>Jan 16, 2026</code></td><td><code>2026-01-14</code></td><td><code>31/02/2026</code> (impossible date)</td></tr><tr><td>Amount</td><td><code>€1.250,00</code> · <code>$980.50</code> · <code>1 200 EUR</code> · <code>1,200.00</code> · <code>PLN 430,00</code> · <code>€2.4k</code></td><td><code>1250.00 EUR</code> · <code>980.50 USD</code> · <code>1200.00 EUR</code> · <code>2400.00 EUR</code></td><td>non-numeric values</td></tr><tr><td>Name</td><td><code>&nbsp;&nbsp;record a one</code> · <code>RECORD B TWO</code></td><td><code>Record A One</code> → first / last</td><td>missing name</td></tr><tr><td>Email</td><td><code>Record.A.One@Example.com&nbsp;</code></td><td><code>record.a.one@example.com</code></td><td><code>record.i.nine@example</code> (invalid)</td></tr></tbody></table></div></div>');
  }

  /* ---- billing: post unrecorded bank payments, CSV exports ---- */
  if (page === "billing-tracker.html") {
    $("#b-bank").closest(".lab")?.querySelector(".lab-bar:last-of-type");
    const bankHead = $$("#blab .lab-bar").find(b => /Bank reconciliation/.test(b.textContent));
    if (bankHead) bankHead.insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="b-csv">Export ledger CSV</button>');
    $("#b-csv").onclick = () => dl("ledger-sample.csv", ["invoice,client_ref,issued,due,amount,paid,credits,balance,status,aging"].concat($$("#b-inv tbody tr").map(tr => [...tr.children].slice(0,10).map(c => '"'+c.textContent.trim()+'"').join(","))).join("\n"), "text/csv");
    // action column for unrecorded bank lines
    const addActions = () => { $$("#b-bank tbody tr").forEach(tr => { if (tr.children.length > 7) return; const res = tr.children[4]?.textContent.trim(); tr.insertAdjacentHTML("beforeend", '<td>' + (res === "Unrecorded" ? '<button class="btn small" type="button" data-post="' + tr.children[3].textContent.trim() + '" data-amt="' + tr.children[2].textContent + '" data-date="' + tr.children[1].textContent + '" data-bank="' + tr.children[0].textContent + '">Post to ledger</button>' : '') + '</td>'); }); if (!$("#b-bank thead th:last-child").dataset.act) { $("#b-bank thead tr").insertAdjacentHTML("beforeend", '<th data-act="1">Action</th>'); } };
    addActions(); new MutationObserver(addActions).observe($("#b-bank"), { childList: true, subtree: true });
    $("#b-bank").addEventListener("click", e => { const b = e.target.closest("[data-post]"); if (!b) return; const D = G.store.get("showcase_billing_v2", null); if (!D) return; const amt = parseFloat(b.dataset.amt.replace(/[^\d]/g, "")) / 100; D.tx.push({ t: "pay", inv: b.dataset.post, date: b.dataset.date, amt, ref: b.dataset.bank }); G.store.set("showcase_billing_v2", D); location.reload(); });
    $("#proof .wrap")?.insertAdjacentHTML("beforeend", '<div class="panel" style="margin-top:1rem"><div class="panel-head">Balance formula &amp; aging rules</div><div class="panel-body"><code class="formula">Balance = Invoice amount − Σ Payments − Σ Credit notes</code><code class="formula">Days overdue = As-of date − Due date</code><code class="formula">Aging = Current (≤0) · 1–30 · 31–60 · 61–90 · 90+</code><code class="formula">Control: Σ Invoiced − Σ Paid − Σ Credits = Σ AR (open balances)</code><code class="formula">Dunning: −3d courtesy → due date → +7d first → +21d second → +35d final/manager</code></div></div>');
  }

  /* ---- ops: cohort by location, target line ---- */
  if (page === "ops-dashboard.html") {
    const lab = $("#olab");
    const pivotBar = $$(".lab-bar", lab).find(b => /^Pivot/.test(b.textContent.trim()));
    if (pivotBar) pivotBar.insertAdjacentHTML("afterend", '<div class="table-scroll" id="o-cohort-wrap"><table id="o-cohort"></table></div>');
    const cohort = () => { const D = [...$$("#o-data tbody tr")].map(tr => { const o = {}; [...tr.children].forEach(td => { if (td.dataset.c) o[td.dataset.c] = td.textContent; }); return o; }).filter(o => o.site); if (!D.length) return; const canon = s => String(s).trim().toLowerCase();
      const rows = ["North","South"].map(site => { const rs = D.filter(r => r.site === site); const per = f => { const x = rs.filter(f); const comp = x.filter(r => canon(r.outcome) === "completed").length, ns = x.filter(r => canon(r.outcome) === "no-show").length; return { n: x.length, ns: comp + ns ? ns / (comp + ns) : null }; }; const a = per(r => +r.week.slice(1) <= 4), b = per(r => +r.week.slice(1) >= 5); return [site, a, b]; });
      $("#o-cohort").innerHTML = '<thead><tr><th>Location cohort</th><th class="num">W1–4 appts</th><th class="num">W1–4 no-show</th><th class="num">W5–8 appts</th><th class="num">W5–8 no-show</th><th class="num">Change</th></tr></thead><tbody>' + rows.map(([s,a,b]) => '<tr><th scope="row">' + s + '</th><td class="num">' + a.n + '</td><td class="num">' + (a.ns == null ? "—" : (a.ns*100).toFixed(1) + "%") + '</td><td class="num">' + b.n + '</td><td class="num">' + (b.ns == null ? "—" : (b.ns*100).toFixed(1) + "%") + '</td><td class="num">' + (a.ns == null || b.ns == null ? "—" : ((b.ns-a.ns)*100 >= 0 ? "+" : "") + ((b.ns-a.ns)*100).toFixed(1) + " pp") + '</td></tr>').join("") + '</tbody>'; };
    cohort(); ["o-reset","o-addrow"].forEach(id => $("#"+id)?.addEventListener("click", () => setTimeout(cohort))); $("#o-data")?.addEventListener("focusout", () => setTimeout(cohort));
  }

  /* ---- intake: reschedule ---- */
  if (page === "intake-scheduling.html") {
    const addRes = () => $$("#i-crm tbody tr").forEach(tr => { const cell = tr.lastElementChild; if (!cell || cell.querySelector("[data-resch]") || !cell.querySelector("[data-cancel]")) return; const id = cell.querySelector("[data-cancel]").dataset.cancel; cell.insertAdjacentHTML("beforeend", ' <button class="btn small" type="button" data-resch="' + id + '">Reschedule</button>'); });
    addRes(); new MutationObserver(addRes).observe($("#i-crm tbody"), { childList: true });
    let reschId = null;
    $("#i-crm").addEventListener("click", e => { const b = e.target.closest("[data-resch]"); if (!b) return; const CRM = G.store.get("showcase_intake_v2", []) || []; const r = CRM.find(x => x.id === b.dataset.resch); if (!r) return; reschId = r.id; r.status = "Cancelled"; G.store.set("showcase_intake_v2", CRM); $("#i-name").value = r.name; $("#i-email").value = r.email; $("#i-phone").value = r.phone || ""; $("#i-sv").value = r.service; $("#i-staff").value = r.staff; $("#i-date").value = r.date; $("#i-date").dispatchEvent(new Event("change")); $("#i-consent").checked = true; $("#i-msg").innerHTML = '<span class="badge info">Rescheduling ' + r.id + '</span> previous slot released; choose a new free slot and confirm.'; $("#ilab").scrollIntoView({behavior:"smooth"}); });
  }

  /* ---- SOP: decision log export + completion stats ---- */
  if (page === "sop-library.html") {
    $("#slab .lab-bar").insertAdjacentHTML("beforeend", '<button class="btn small" type="button" id="s-pathdl">Export run log</button>');
    $("#s-pathdl").onclick = () => { const title = $("#s-title").textContent; dl("runbook-run-log.txt", title + "\n" + $("#s-path").innerText + "\n\nQA:\n" + $$("#s-qa li").map(li => ($("input", li).checked ? "[x] " : "[ ] ") + $("label", li).textContent).join("\n") + "\n\n" + $("#s-sign").innerText); };
  }

  /* ---- home: compact matrix note removed, previews labelled ---- */
  if (page === "index.html") {
    const st = $("#role-status"); if (st) st.classList.add("show-hide");
  }
})();

/* ===== Circuit 8: evidence first, trim repeated narrative, deeper artifacts ===== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  const dl = window.SHOW && window.SHOW.dl ? window.SHOW.dl : (name, text, type="text/plain") => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); };
  const hide = el => el && el.classList.add("show-hide");
  const panel = (title, body, tag) => '<div class="panel c8" style="margin-top:1rem"><div class="panel-head">' + title + (tag ? ' <span class="demo-tag spacer">' + tag + '</span>' : '') + '</div>' + body + '</div>';
  const table = (head, rows) => '<div class="table-scroll"><table class="sm"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join("") + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';

  /* ---- site-wide trim: FAQ, explanatory card grids, prose cards in Proof/Handoff ---- */
  const PROJECT = ["voice-receptionist.html","intake-scheduling.html","ops-dashboard.html","billing-tracker.html","data-cleanup.html","sop-library.html"].includes(page);
  if (PROJECT) {
    ["#proof","#handoff"].forEach(sid => {
      const sec = $(sid); if (!sec) return;
      $$("h3", sec).forEach(h => { if (/Questions about this demo/.test(h.textContent)) { hide(h); let n = h.nextElementSibling; while (n) { hide(n); n = n.nextElementSibling; } } });
      const proseHeads = ["Output auditing","Standard schemas","Integration troubleshooting","Required fields","No double booking","Structured record","Booking rules applied by the form","Spreadsheet build notes","Exception handling","Matching logic for duplicates","Ongoing master data controls","Writing rules","Change procedure for prompts"];
      $$(".card, .panel", sec).forEach(c => { const h = $("h3, .panel-head", c); if (h && proseHeads.includes(h.textContent.trim())) hide(c); if (c.classList.contains("sop") && sid === "#handoff" && page !== "sop-library.html") { /* keep runbooks: artifacts */ } });
      $$(".card.sop", sec).forEach(c => { if (/How the library is maintained/.test($("#handoff h2")?.textContent || "") && page === "sop-library.html") hide(c); });
      const lead = $(".section-head .lead", sec); hide(lead);
      // reorder: artifact tables and contracts before lineage diagrams
      const wrap = $(".wrap", sec);
      if (wrap) { const kids = [...wrap.children]; const lin = kids.filter(k => /lineage/i.test(k.textContent.slice(0,40)) && !k.classList.contains("show-hide")); lin.forEach(l => wrap.appendChild(l)); const contract = kids.filter(k => /Integration contract|Document contract/.test(k.textContent.slice(0,60))); contract.forEach(c => { const first = [...wrap.children].find(k => k !== $(".section-head", wrap) && k !== c); if (first) wrap.insertBefore(c, first); }); }
    });
    // hero role chips: keep, but drop any long hero paragraph beyond one line is already handled
  }

  /* ---- VOICE ---- */
  if (page === "voice-receptionist.html") {
    // 1. live state-transition trace
    const sg = $("#v-states");
    if (sg) {
      sg.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:.8rem">Transition trace</div><div class="table-scroll" style="max-height:170px"><table class="sm" id="v-trace"><thead><tr><th>#</th><th>From</th><th>Event</th><th>To</th><th>Guardrails</th></tr></thead><tbody><tr><td colspan="5" class="muted">Trace fills as the call progresses.</td></tr></tbody></table></div>');
      let prev = null, n = 0, rows = [], lastTurns = 0;
      const snap = () => { const on = $(".on", sg)?.textContent.trim(); if (!on) return; if (on === prev) { redraw(); return; } const caller = $$("#v-tr .msg").filter(m => /Caller/.test($("small", m)?.textContent || "")).map(m => m.textContent.replace(/^\s*Caller/, "").trim()); const ev = caller.length > lastTurns ? caller[caller.length-1] : (prev ? "(system)" : "call starts"); lastTurns = caller.length; const guards = ($("#v-prompt")?.textContent.match(/G\d/g) || []); rows.push([++n, prev || "—", ev.length > 48 ? ev.slice(0,46) + "…" : ev, on, ""]); prev = on; redraw(); };
      const redraw = () => { $("#v-trace tbody").innerHTML = rows.map(r => '<tr><td>' + r[0] + '</td><td><code>' + esc(r[1]) + '</code></td><td class="sm">' + esc(r[2]) + '</td><td><code>' + esc(r[3]) + '</code></td><td class="sm">' + esc(r[3] === "close" ? ($("#v-json").textContent.match(/G\d/g) || []).join(" ") : "") + '</td></tr>').join(""); };
      new MutationObserver(() => setTimeout(snap, 0)).observe(sg, { childList: true, subtree: true });
      new MutationObserver(() => setTimeout(snap, 0)).observe($("#v-json"), { childList: true, subtree: true });
      $("#v-reset")?.addEventListener("click", () => { prev = null; n = 0; rows = []; lastTurns = 0; });
      setTimeout(snap, 50);
    }
    // 2-5. proof artifacts
    const pr = $("#proof .wrap");
    if (pr) {
      const trans = [["greet","call starts, hours = open","identify_intent","—"],["greet","call starts, hours = closed / Sunday","after_hours","G5"],["identify_intent","intent recognised (test drive, service, trade-in)","collect_entities","—"],["identify_intent","price / financing question","confirm_contact","G1"],["identify_intent","asks for a person, complaint","escalate","G3"],["identify_intent","unclear, 1st time","identify_intent (reprompt)","—"],["identify_intent","unclear, 2nd time","close → needs_review","G4"],["collect_entities","entities captured","offer_slot","G2"],["offer_slot","slot accepted","confirm_contact","G7"],["offer_slot","Sunday slot requested","offer_slot (refuse, re-offer)","G2"],["confirm_contact","number confirmed","close → booked / callback_requested","G7"],["confirm_contact","contact declined","close → needs_review","—"],["after_hours","message / callback taken","close → callback_requested","G5"],["after_hours","urgent complaint","escalate → manager at opening","G5, G3"],["escalate","transfer or priority callback","close → escalated","G3"]];
      pr.insertAdjacentHTML("beforeend", panel("Dialog state machine · transition table", table(["From state","Event / condition","To state","Guardrail"], trans.map(r => ['<code>' + r[0] + '</code>', r[1], '<code>' + r[2] + '</code>', r[3]])), "15 transitions"));
      const tests = [
        ["T1","Happy path · test drive",{intent:"test_drive",outcome:"booked",entities:{slot:"Thu 10:00"},priority:"medium"}],
        ["T2","Price question",{intent:"pricing",outcome:"callback_requested",entities:{},priority:"high"}],
        ["T3","Unclear ×2",{intent:"unclear",outcome:"needs_review",entities:{},priority:"low"}],
        ["T4","Human request",{intent:"human_request",outcome:"escalated",entities:{},priority:"urgent"}],
        ["T5","Booked without slot (invalid)",{intent:"service",outcome:"booked",entities:{},priority:"medium"}],
        ["T6","Outcome outside enum (invalid)",{intent:"service",outcome:"done",entities:{},priority:"medium"}],
        ["T7","Missing route (invalid)",{intent:"trade_in",outcome:"callback_requested",entities:{},priority:"medium",drop:["route"]}]
      ];
      const validate = o => { const errs = []; ["call_id","intent","entities","outcome","priority","route"].forEach(k => { if (!(k in o)) errs.push("missing " + k); }); const en = { intent:["test_drive","service","pricing","trade_in","complaint","human_request","unclear"], outcome:["booked","callback_requested","escalated","needs_review"], priority:["urgent","high","medium","low"] }; Object.entries(en).forEach(([k,v]) => { if (k in o && !v.includes(o[k])) errs.push(k + ' "' + o[k] + '" not in enum'); }); if (o.outcome === "booked" && !o.entities.slot) errs.push("booked requires entities.slot"); return errs; };
      const trows = tests.map(([id, name, p]) => { const o = { call_id: "C-T", intent: p.intent, entities: p.entities, outcome: p.outcome, priority: p.priority, route: "x" }; (p.drop || []).forEach(k => delete o[k]); const e = validate(o); const expectInvalid = /invalid/.test(name); const pass = expectInvalid ? e.length > 0 : e.length === 0; return ['<code>' + id + '</code>', name, '<code class="sm">' + esc(JSON.stringify({ intent: p.intent, outcome: p.outcome, entities: p.entities })) + '</code>', e.length ? '<span class="badge bad">rejected</span> <span class="sm">' + esc(e.join("; ")) + '</span>' : '<span class="badge ok">valid</span>', pass ? '<span class="badge ok">pass</span>' : '<span class="badge bad">fail</span>']; });
      pr.insertAdjacentHTML("beforeend", panel("Schema validation test suite · expected vs actual", table(["ID","Case","Payload (excerpt)","Validator result","Test"], trows), "Runs in the browser"));
      pr.insertAdjacentHTML("beforeend", panel("Entity extraction &amp; normalisation rules", table(["Entity","Caller phrasing (sample)","Stored value","Rule"], [["name",'"It\'s Sam Sample"','<code>Sam Sample</code>',"Title Case; reject if empty"],["callback_number",'"five five five, oh one nine nine" · "555-0199"','<code>555 0199</code>',"Digits only, regroup; read back digit by digit (G7)"],["vehicle",'"the used SUV"','<code>used SUV</code>',"Only values from stock list; otherwise ask (G6)"],["slot",'"Thursday morning"','<code>Thu 10:00</code>',"Must match availability[] (G2); Sunday refused"],["preferred_day",'"sometime next week"','<code>null</code>',"Vague → reprompt once, else callback"]]), "Sample"));
    }
  }

  /* ---- DATA CLEANUP ---- */
  if (page === "data-cleanup.html") {
    // mapping visible by default
    const det = $("#d-map")?.closest("details"); if (det) det.open = true;
    const pr = $("#proof .wrap");
    if (pr) {
      // Jaro-Winkler implementation (same family as the engine)
      const jw = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); if (a === b) return 1; const md = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1); const am = new Array(a.length).fill(false), bm = new Array(b.length).fill(false); let m = 0; for (let i = 0; i < a.length; i++) { for (let j = Math.max(0, i - md); j < Math.min(b.length, i + md + 1); j++) { if (!bm[j] && a[i] === b[j]) { am[i] = bm[j] = true; m++; break; } } } if (!m) return 0; let t = 0, k = 0; for (let i = 0; i < a.length; i++) { if (!am[i]) continue; while (!bm[k]) k++; if (a[i] !== b[k]) t++; k++; } t /= 2; const j = (m / a.length + m / b.length + (m - t) / m) / 3; let p = 0; while (p < 4 && a[p] === b[p]) p++; return j + p * 0.1 * (1 - j); };
      const pairs = [["Record A One","record a one"],["Record C Three","Record C Tree"],["Record F Six","Record F Sixty"],["Record B Two","Record K Eleven"],["Smith","Smyth"]];
      pr.insertAdjacentHTML("beforeend", panel("Fuzzy name similarity · Jaro-Winkler worked examples", table(["Name A","Name B","JW score","Interpretation"], pairs.map(([a,b]) => { const s = jw(a,b); return ['<code>' + a + '</code>', '<code>' + b + '</code>', '<code>' + s.toFixed(3) + '</code>', s >= 0.95 ? "near-identical" : s >= 0.9 ? "candidate (name evidence)" : s >= 0.8 ? "weak, needs email/phone agreement" : "different"]; })) + '<div class="panel-body sm muted">JW = Jaro + prefix bonus (up to 4 chars, scale 0.1). Final duplicate score combines key evidence: exact email 0.80 (+0.12 exact phone), exact phone 0.55 + 0.35 × name similarity; threshold set by the slider in the lab.</div>', "Computed here"));
      pr.insertAdjacentHTML("beforeend", panel("Rule configuration → effect", table(["Rule","Default","Configurable","Effect when off"], [["Trim / collapse spaces","on","checkbox","leading/trailing spaces kept"],["Names → Title Case, split","on","checkbox","names stay as typed"],["Emails lower-case + validate","on","checkbox","case variants not flagged as duplicates by email"],["Phones → +CC grouping","on","checkbox + default country code","local numbers stay local; phone matching weaker"],["Dates → ISO 8601","on","checkbox","original formats kept; impossible dates still rejected"],["Amounts → decimal","on","checkbox","currency symbols kept"],["Channel / status mapping","on","checkbox + editable map","free-text values kept"],["Fuzzy duplicate detection","on","checkbox + threshold slider","only exact duplicates removed"]]), "Mirrors lab controls"));
    }
  }

  /* ---- BILLING ---- */
  if (page === "billing-tracker.html") {
    const pr = $("#proof .wrap");
    const lab = $("#blab");
    // statement of account from journal + invoices
    const agingHead = $$("#blab .lab-bar").find(b => /Aging/.test(b.textContent));
    if (lab) {
      const host = $("#b-journal")?.closest(".lab-col") || lab;
      lab.insertAdjacentHTML("beforeend", '<div class="lab-sub" style="margin-top:1rem">Statement of account <select id="b-stmt-sel" aria-label="Client for statement"></select> <button class="btn small" type="button" id="b-stmt-dl">Export statement CSV</button></div><div class="table-scroll"><table class="sm" id="b-stmt"></table></div>');
      const parse = s => parseFloat(String(s).replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) || 0;
      const num = s => parseFloat(String(s).replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) || 0;
      const build = () => ({ inv: $$("#b-inv tbody tr").filter(tr => tr.children.length >= 8).map(tr => { const c = [...tr.children].map(x => x.textContent.trim()); return { id: c[0], ref: c[1], issued: c[2], amount: num(c[4]) }; }), tx: $$("#b-journal tbody tr").filter(tr => tr.children.length >= 5).map(tr => { const c = [...tr.children].map(x => x.textContent.trim()); return { date: c[0], t: /credit/i.test(c[1]) ? "credit" : "pay", inv: c[2], amt: num(c[3]), ref: c[4] }; }) });
      const render = () => { const D = build(); if (!D || !D.inv) { $("#b-stmt").innerHTML = '<tbody><tr><td class="muted">Statement available after ledger loads.</td></tr></tbody>'; return; }
        const refs = [...new Set(D.inv.map(i => i.client || i.ref || i.id))];
        const sel = $("#b-stmt-sel"); const cur = sel.value; sel.innerHTML = refs.map(r => '<option>' + esc(r) + '</option>').join(""); if (refs.includes(cur)) sel.value = cur;
        const c = sel.value; const invs = D.inv.filter(i => (i.client || i.ref || i.id) === c);
        const lines = []; invs.forEach(i => { lines.push({ d: i.issued, doc: i.id, desc: "Invoice", dr: +i.amount || 0, cr: 0 }); (D.tx || []).filter(t => t.inv === i.id).forEach(t => lines.push({ d: t.date, doc: t.ref || i.id, desc: t.t === "credit" ? "Credit note" : "Payment", dr: 0, cr: +t.amt || 0 })); });
        lines.sort((a,b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (b.dr - a.dr)); let bal = 0;
        $("#b-stmt").innerHTML = '<thead><tr><th>Date</th><th>Document</th><th>Type</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th></tr></thead><tbody>' + lines.map(l => { bal += l.dr - l.cr; return '<tr><td>' + l.d + '</td><td>' + esc(l.doc) + '</td><td>' + l.desc + '</td><td class="num">' + (l.dr ? G.money(l.dr) : "") + '</td><td class="num">' + (l.cr ? G.money(l.cr) : "") + '</td><td class="num">' + G.money(bal) + '</td></tr>'; }).join("") + '<tr><th colspan="5">Closing balance</th><td class="num"><b>' + G.money(bal) + '</b></td></tr></tbody>';
      };
      window.__stmtRender = render;
      $("#b-stmt-sel").onchange = render;
      $("#b-stmt-dl").onclick = () => dl("statement-of-account.csv", [...$$("#b-stmt tr")].map(tr => [...tr.children].map(c => '"' + c.textContent.trim() + '"').join(",")).join("\n"), "text/csv");
      setTimeout(render, 100);
      ["#b-add","#b-post","#b-reset","#b-asof"].forEach(s => $(s)?.addEventListener("click", () => setTimeout(render, 50)));
      $("#b-asof")?.addEventListener("change", () => setTimeout(render, 50));
      new MutationObserver(() => setTimeout(render, 30)).observe($("#b-journal") || lab, { childList: true, subtree: true });
    }
  }

  /* ---- OPS ---- */
  if (page === "ops-dashboard.html") {
    const pr = $("#proof .wrap");
    if (pr) {
      pr.insertAdjacentHTML("beforeend", panel("Edge cases in metric logic", table(["Case","Handling","Why"], [["Cancelled appointment","Excluded from no-show denominator; counted in cancellation rate","A cancellation is not a missed attendance"],["Zero appointments in selection","Rates show “—”","Avoids divide-by-zero and a misleading 0%"],["Outcome “completed ” with trailing space / lower case","Trimmed and canonicalised before counting","Free-text exports vary"],["Unknown service “Treatmnt”","Flagged in QA; contributes €0 to value via XLOOKUP fallback “unmapped”","Prevents silent mis-pricing"],["Duplicate record (same week/day/staff/service)","Flagged by duplicate check","Inflates appointment counts"],["Blank channel","Flagged; grouped as “(blank)” in channel pivot","Keeps pivot totals equal to KPI"]]), "Rules used by the dashboard"));
    }
  }

  /* ---- INTAKE ---- */
  if (page === "intake-scheduling.html") {
    const pr = $("#proof .wrap");
    if (pr) {
      const zones = ["Europe/Warsaw","Europe/London","America/New_York","Asia/Dubai"];
      const fmt = (d, tz) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
      const base = new Date(Date.UTC(2026, 3, 16, 8, 0)); // 10:00 Warsaw (CEST)
      pr.insertAdjacentHTML("beforeend", panel("Time-zone conversion · one slot, four client zones", table(["Clinic slot (Europe/Warsaw)","UTC (stored in .ics)"].concat(zones.slice(1)), [["Thu 16 Apr 10:00","08:00Z"].concat(zones.slice(1).map(z => fmt(base, z) + " " + z.split("/")[1].replace("_"," "))), ["Thu 16 Apr 15:30","13:30Z"].concat(zones.slice(1).map(z => fmt(new Date(Date.UTC(2026,3,16,13,30)), z) + " " + z.split("/")[1].replace("_"," ")))]), "Computed with Intl"));
      pr.insertAdjacentHTML("beforeend", panel("Slot decision rules", table(["Check","Condition","Result"], [["Business hours","start ≥ open and end + buffer ≤ close","else “Outside business hours”"],["Sunday / closed day","no opening hours defined","unavailable"],["Conflict","[start, end+buffer) overlaps existing booking for same staff","“Taken”"],["Buffer","gap to neighbouring booking < buffer","“Buffer” (blocked)"],["Staff","any qualified staff free incl. buffer","assign first free; else unavailable"],["CRM dedupe","same email or normalised phone exists","link to existing client; flag possible duplicate"],["Idempotency","same submission key re-sent","return existing record, no second booking"]]), ""));
    }
  }

  /* ---- SOP ---- */
  if (page === "sop-library.html") {
    const pr = $("#proof .wrap");
    if (pr) {
      pr.insertAdjacentHTML("beforeend", panel("Change control · version rules", table(["Change type","Version bump","Requires","Example"], [["Wording / formatting","minor (x.y+1)","responsible role review","Clarify step text"],["New step or decision branch","minor","QA re-run + sign-off","+1.3 Added buffer check to slot decision"],["Process change, new system, role change","major (x+1.0)","accountable role approval","Move confirmation to new CRM"],["Retire","status → Retired","accountable role","Replaced by SOP-04"]]), ""));
    }
  }

  /* ---- HOME ---- */
  if (page === "index.html") {
    $$("h2, h3").forEach(h => { if (/What to look for in each section/.test(h.textContent)) { const s = h.closest("section") || h.parentElement; hide(s); } });
  }
})();

/* ===== Circuit 9: deeper working checks inside each artifact ===== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  const dl = window.SHOW && window.SHOW.dl ? window.SHOW.dl : (name, text, type="text/plain") => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const num = s => parseFloat(String(s).replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) || 0;
  const badge = (ok, a, b) => '<span class="badge ' + (ok ? "ok" : "bad") + '">' + (ok ? a : b) + '</span>';

  /* ---- VOICE: regression suite over the four presets + idempotency replay check ---- */
  if (page === "voice-receptionist.html") {
    const foot = $("#vlab .lab-foot");
    if (foot) {
      foot.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Regression suite · presets replayed through the dialog engine <button class="btn small" type="button" id="v-suite">Run suite</button></div><div class="table-scroll"><table class="sm" id="v-suite-t"><thead><tr><th>Preset</th><th>Expected outcome</th><th>Actual outcome</th><th>Intent</th><th>Schema</th><th>Result</th></tr></thead><tbody><tr><td colspan="6" class="muted">Not run yet.</td></tr></tbody></table></div>');
      const expect = { book: "booked", price: "callback_requested", unclear: "needs_review", ooh: "escalated" };
      $("#v-suite").onclick = async () => {
        const btn = $("#v-suite"); btn.disabled = true; const out = [];
        const timeSel = $("#v-time"), t0 = timeSel.value;
        for (const p of Object.keys(expect)) {
          $('[data-p="' + p + '"]').click();
          let rec = null;
          for (let k = 0; k < 60; k++) { await sleep(200); try { const o = JSON.parse($("#v-json").textContent); if (o.outcome) { rec = o; break; } } catch (e) {} }
          await sleep(1500);
          const valid = /Schema v3 valid/.test($("#v-valid").textContent);
          out.push([p, expect[p], rec ? rec.outcome : "timeout", rec ? rec.intent : "—", valid, rec && rec.outcome === expect[p] && valid]);
          $("#v-suite-t tbody").innerHTML = out.map(r => '<tr><td>' + r[0] + '</td><td><code>' + r[1] + '</code></td><td><code>' + esc(r[2]) + '</code></td><td><code>' + esc(r[3]) + '</code></td><td>' + badge(r[4], "valid", "invalid") + '</td><td>' + badge(r[5], "pass", "fail") + '</td></tr>').join("");
        }
        const passed = out.filter(r => r[5]).length;
        $("#v-suite-t tbody").insertAdjacentHTML("beforeend", '<tr><th colspan="5">Suite result</th><td>' + passed + ' / ' + out.length + ' passed</td></tr>');
        timeSel.value = t0; btn.disabled = false;
      };
    }
  }

  /* ---- DATA: merge preview + field completeness profile ---- */
  if (page === "data-cleanup.html") {
    const tabs = $("#d-tabs");
    if (tabs) {
      tabs.insertAdjacentHTML("beforeend", '<button type="button" data-t="merge" aria-pressed="false">Merge preview</button><button type="button" data-t="profile" aria-pressed="false">Field profile</button>');
      const rowsOf = tbl => [...tbl.querySelectorAll("tbody tr")].map(tr => [...tr.children].map(c => c.textContent.trim()));
      const render = t => {
        $$("#d-tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
        // clean table
        const cleanBtn = $('#d-tabs [data-t="clean"]'); cleanBtn.click();
        const clean = $("#d-out table"); const cleanRows = clean ? rowsOf(clean) : [];
        if (t === "profile") {
          const head = clean ? [...clean.querySelectorAll("thead th")].map(h => h.textContent.trim()) : [];
          const cols = head.map((h, i) => ({ h, i })).filter(c => !/^QA$/.test(c.h));
          const n = cleanRows.length;
          $("#d-out").innerHTML = '<table><thead><tr><th>Field</th><th class="num">Filled</th><th class="num">Missing</th><th class="num">Completeness</th><th class="num">Distinct</th><th>Fill</th></tr></thead><tbody>' + cols.map(c => { const vals = cleanRows.map(r => r[c.i] || ""); const filled = vals.filter(v => v && v !== "—" && v !== "∅").length; const pct = n ? filled / n : 0; return '<tr><td>' + esc(c.h) + '</td><td class="num">' + filled + '</td><td class="num">' + (n - filled) + '</td><td class="num">' + (pct * 100).toFixed(0) + '%</td><td class="num">' + new Set(vals.filter(Boolean)).size + '</td><td><div style="background:var(--line);height:8px;border-radius:4px;min-width:120px"><div style="width:' + (pct * 100).toFixed(0) + '%;height:8px;border-radius:4px;background:var(--accent,#2f6f5e)"></div></div></td></tr>'; }).join("") + '</tbody></table><p class="small-note" style="padding:.5rem 1rem">Profile of the ' + n + ' output records after cleaning and dedupe.</p>';
          return;
        }
        // merge preview
        const dupBtn = $('#d-tabs [data-t="dups"]'); dupBtn.click();
        const dupT = $("#d-out table"); const dups = dupT ? rowsOf(dupT) : [];
        const auditBtn = $('#d-tabs [data-t="audit"]'); auditBtn.click();
        const audT = $("#d-out table"); const aud = audT ? rowsOf(audT) : [];
        const merges = aud.filter(a => /merged from row/.test(a[4] || ""));
        const parseCSV = txt => { const rows = []; let row = [], f = "", q = false; for (let i = 0; i < txt.length; i++) { const c = txt[i]; if (q) { if (c === String.fromCharCode(34)) { if (txt[i+1] === String.fromCharCode(34)) { f += c; i++; } else q = false; } else f += c; } else if (c === String.fromCharCode(34)) q = true; else if (c === ",") { row.push(f); f = ""; } else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (c !== "\r") f += c; } if (f || row.length) { row.push(f); rows.push(row); } return rows; };
        const rawRows = parseCSV($("#d-in").value); const rawHead = rawRows[0] || [];
        const rawOf = n => rawRows[n - 1] || [];
        const removed = dups.filter(d => /remove row/.test(d[4] || ""));
        $("#d-out").innerHTML = '<table><thead><tr><th>Pair (rows)</th><th class="num">Score</th><th>Survivor rule</th><th>Decision</th><th>Fields merged into kept record</th></tr></thead><tbody>' + (removed.length ? removed.map(d => { const kept = (d[4].match(/keep row (\d+)/) || [])[1]; const m = merges.filter(a => a[1] === kept && a[4].includes("merged from row")); return '<tr><td>' + d[0] + ' ↔ ' + d[1] + '</td><td class="num">' + d[2] + '</td><td class="sm">keep the more complete record (fewest blanks, fewest flags)</td><td>' + esc(d[4]) + '</td><td class="sm">' + (() => { const rm = +d[4].match(/remove row (\d+)/)[1]; const K = rawOf(+kept), Dm = rawOf(rm); const trip = rawHead.map((h, i) => [h, (K[i] || "").trim(), (Dm[i] || "").trim()]); const diffs = trip.filter(x => x[1] !== x[2]); const filled = trip.filter(x => !x[1] && x[2]); return (filled.length ? "<b>Kept blank, filled from removed row:</b> " + filled.map(x => esc(x[0]) + " ← \"" + esc(x[2]) + "\"").join("; ") + "<br>" : "") + (diffs.length ? '<span class="muted">Differing raw fields (kept / removed):</span> ' + diffs.map(x => esc(x[0]) + ": \"" + esc(x[1] || "∅") + "\" / \"" + esc(x[2] || "∅") + "\"").join("; ") : '<span class="muted">identical raw values</span>'); })() + '</td></tr>'; }).join("") : '<tr><td colspan="5" class="muted">No duplicates removed.</td></tr>') + '</tbody></table><p class="small-note" style="padding:.5rem 1rem">A field is merged only when the kept record is blank there; conflicting non-blank values are not overwritten and surface in the validation report.</p>';
        $$("#d-tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === t));
      };
      tabs.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b && (b.dataset.t === "merge" || b.dataset.t === "profile")) setTimeout(() => render(b.dataset.t), 0); });
      ["#d-run", "#d-sample", "#d-map-apply"].forEach(s => $(s)?.addEventListener("click", () => setTimeout(() => { const on = $('#d-tabs [aria-pressed="true"]'); if (on && (on.dataset.t === "merge" || on.dataset.t === "profile")) render(on.dataset.t); }, 30)));
    }
  }

  /* ---- BILLING: aging by client + allocation order ---- */
  if (page === "billing-tracker.html") {
    const lab = $("#blab");
    if (lab && $("#b-aging")) {
      $("#b-aging").insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Aging by client</div><div class="table-scroll"><table class="sm" id="b-byclient"></table></div>');
      const render = () => {
        const rows = $$("#b-inv tbody tr").filter(tr => tr.children.length >= 10).map(tr => [...tr.children].map(c => c.textContent.trim()));
        const B = ["Current", "1–30", "31–60", "61–90", "90+"];
        const norm = a => a.replace(/[–-]/g, "–").replace(/^0$/, "Current");
        const map = {};
        rows.forEach(c => { const bal = num(c[7]); if (bal <= 0.004) return; const k = c[1]; map[k] = map[k] || { Current: 0, "1–30": 0, "31–60": 0, "61–90": 0, "90+": 0, t: 0 }; let b = norm(c[9]); if (/^current/i.test(c[9])) b = "Current"; if (/90\+/.test(c[9])) b = "90+"; if (!(b in map[k])) b = "Current"; map[k][b] += bal; map[k].t += bal; });
        const keys = Object.keys(map).sort(); const tot = { Current: 0, "1–30": 0, "31–60": 0, "61–90": 0, "90+": 0, t: 0 };
        keys.forEach(k => B.concat(["t"]).forEach(b => tot[b] += map[k][b]));
        $("#b-byclient").innerHTML = '<thead><tr><th>Client</th>' + B.map(b => '<th class="num">' + b + '</th>').join("") + '<th class="num">Total</th></tr></thead><tbody>' + keys.map(k => '<tr><th scope="row">' + esc(k) + '</th>' + B.map(b => '<td class="num">' + (map[k][b] ? G.money(map[k][b]) : "—") + '</td>').join("") + '<td class="num">' + G.money(map[k].t) + '</td></tr>').join("") + '<tr><th>Total</th>' + B.map(b => '<td class="num">' + G.money(tot[b]) + '</td>').join("") + '<td class="num"><b>' + G.money(tot.t) + '</b></td></tr></tbody>';
      };
      setTimeout(render, 150);
      new MutationObserver(() => setTimeout(render, 20)).observe($("#b-inv"), { childList: true, subtree: true });
    }
  }

  /* ---- OPS: week-over-week change and 3-week rolling no-show rate ---- */
  if (page === "ops-dashboard.html") {
    const tr = $("#o-trend");
    if (tr) {
      tr.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Week-over-week movement · 3-week rolling no-show rate</div><div class="table-scroll"><table class="sm" id="o-wow"></table></div>');
      const render = () => {
        const recs = $$("#o-data tbody tr").map(t => { const o = {}; [...t.children].forEach(td => { if (td.dataset.c) o[td.dataset.c] = td.textContent.trim(); }); return o; }).filter(o => o.week);
        const can = s => { const t = String(s || "").trim().toLowerCase(); return t === "completed" ? "C" : t === "no-show" || t === "no show" ? "N" : t === "cancelled" || t === "canceled" ? "X" : null; };
        const wk = [];
        for (let w = 1; w <= 8; w++) { const rs = recs.filter(r => +String(r.week).replace(/\D/g, "") === w); const c = rs.filter(r => can(r.outcome) === "C").length, n = rs.filter(r => can(r.outcome) === "N").length; wk.push({ w, n: rs.length, c, ns: n, rate: c + n ? n / (c + n) : null }); }
        const roll = i => { const s = wk.slice(Math.max(0, i - 2), i + 1); const c = s.reduce((a, x) => a + x.c, 0), n = s.reduce((a, x) => a + x.ns, 0); return c + n ? n / (c + n) : null; };
        const pc = x => x == null ? "—" : (x * 100).toFixed(1) + "%";
        $("#o-wow").innerHTML = '<thead><tr><th>Week</th><th class="num">Appointments</th><th class="num">WoW</th><th class="num">No-show rate</th><th class="num">WoW (pp)</th><th class="num">3-week rolling no-show</th></tr></thead><tbody>' + wk.map((x, i) => { const p = wk[i - 1]; const wow = p && p.n ? ((x.n - p.n) / p.n * 100) : null; const dpp = p && p.rate != null && x.rate != null ? (x.rate - p.rate) * 100 : null; return '<tr><td>W' + x.w + '</td><td class="num">' + x.n + '</td><td class="num">' + (wow == null ? "—" : (wow >= 0 ? "+" : "") + wow.toFixed(1) + "%") + '</td><td class="num">' + pc(x.rate) + '</td><td class="num">' + (dpp == null ? "—" : (dpp >= 0 ? "+" : "") + dpp.toFixed(1)) + '</td><td class="num">' + pc(roll(i)) + '</td></tr>'; }).join("") + '</tbody>';
      };
      setTimeout(render, 150);
      ["#o-reset", "#o-addrow"].forEach(s => $(s)?.addEventListener("click", () => setTimeout(render, 30)));
      $("#o-data")?.addEventListener("click", e => { if (e.target.closest("[data-del]")) setTimeout(render, 30); });
      $("#o-data")?.addEventListener("focusout", () => setTimeout(render, 30));
    }
  }

  /* ---- INTAKE: next available slots across the next 7 days ---- */
  if (page === "intake-scheduling.html") {
    const grid = $("#i-slots");
    if (grid) {
      grid.insertAdjacentHTML("afterend", '<div class="toolbar" style="margin-top:.6rem"><button class="btn small" type="button" id="i-next">Find next available slots (7 days)</button><span class="sm muted" id="i-next-note"></span></div><div class="table-scroll"><table class="sm" id="i-next-t"></table></div>');
      $("#i-next").onclick = async () => {
        const dateEl = $("#i-date"); const orig = dateEl.value; const found = [];
        const d0 = new Date(orig + "T12:00:00");
        for (let k = 0; k < 7 && found.length < 10; k++) {
          const d = new Date(d0); d.setDate(d0.getDate() + k); const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
          dateEl.value = iso; dateEl.dispatchEvent(new Event("change")); await sleep(20);
          let perDay = 0; $$( "#i-slots button").forEach(b => { if (perDay < 2 && /free/.test(b.textContent) && !b.disabled) { found.push([iso, d.toLocaleDateString("en-GB", { weekday: "short" }), b.textContent.trim()]); perDay++; } });
        }
        dateEl.value = orig; dateEl.dispatchEvent(new Event("change"));
        const seen = new Set(); const uniq = found.filter(f => { const k = f.join("|"); if (seen.has(k)) return false; seen.add(k); return true; });
        $("#i-next-t").innerHTML = '<thead><tr><th>Date</th><th>Day</th><th>Slot · staff</th></tr></thead><tbody>' + (uniq.length ? uniq.map(f => '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + esc(f[2]) + '</td></tr>').join("") : '<tr><td colspan="3" class="muted">No free slots in the next 7 days for this service, staff and buffer.</td></tr>') + '</tbody>';
        $("#i-next-note").textContent = uniq.length + " free slots · same service, staff, buffer and time-zone settings as the grid";
      };
    }
  }

  /* ---- SOP: decision-point register ---- */
  if (page === "sop-library.html") {
    const flow = $("#s-flow");
    if (flow) {
      flow.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Decision points in this runbook</div><div class="table-scroll"><table class="sm" id="s-dec"></table></div>');
      const render = () => {
        const nodes = [...flow.querySelectorAll("*")].filter(e => e.children.length === 0 || /\?/.test(e.textContent) && e.children.length <= 2);
        const qs = [...flow.children].filter(e => /^d\d/.test(e.textContent.trim())).map(e => { const t = e.textContent.trim().replace(/^d\d+\s*◆?\s*/, ""); const parts = t.split("→"); return [parts[0].trim(), (parts[1] || "see flow").trim()]; });
        $("#s-dec").innerHTML = '<thead><tr><th>#</th><th>Decision</th><th>Branches</th></tr></thead><tbody>' + (qs.length ? qs.map((q, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(q[0]) + '</td><td class="sm">' + esc(q[1]) + '</td></tr>').join("") : '<tr><td colspan="3" class="muted">No decision points.</td></tr>') + '</tbody>';
      };
      setTimeout(render, 150);
      new MutationObserver(() => setTimeout(render, 20)).observe(flow, { childList: true, subtree: true });
      $$("[data-rb]").forEach(b => b.addEventListener("click", () => setTimeout(render, 50)));
    }
  }
})();
/* ===== Circuit 9b: additional depth per page ===== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => G.esc(s);
  const dl = window.SHOW && window.SHOW.dl ? window.SHOW.dl : (name, text, type="text/plain") => { const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); };
  const num = s => parseFloat(String(s).replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}\b)/g, "").replace(",", ".")) || 0;
  const csvOf = tbl => [...tbl.querySelectorAll("tr")].map(tr => [...tr.children].map(c => '"' + c.textContent.trim().replace(/"/g, '""') + '"').join(",")).join("\n");
  const panel = (title, body, tag) => '<div class="panel c9" style="margin-top:1rem"><div class="panel-head">' + title + (tag ? ' <span class="demo-tag spacer">' + tag + '</span>' : '') + '</div>' + body + '</div>';
  const table = (head, rows) => '<div class="table-scroll"><table class="sm"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join("") + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
  /* VOICE */
  if (page === "voice-receptionist.html") {
    const log = $("#v-log");
    if (log) {
      log.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Outcome and intent distribution across logged calls</div><div class="table-scroll"><table class="sm" id="v-dist"></table></div><div class="lab-sub" style="margin-top:1rem">Routing rules · outcome + priority → queue and SLA</div>' + table(["Outcome","Priority","Queue","SLA"], [["booked","medium","Sales · confirm booking / Service desk","Confirmation within 1 h"],["callback_requested","high","Sales · callback","Callback within 2 business hours"],["escalated","urgent","Duty manager (or manager at opening)","Immediate transfer / first at opening"],["needs_review","low","QA queue","Reviewed same day"]]));
      const render = () => { const rows = $$("#v-log tbody tr").filter(tr => tr.children.length >= 8).map(tr => [...tr.children].map(c => c.textContent.trim())); if (!rows.length) { $("#v-dist").innerHTML = '<tbody><tr><td class="muted">No calls logged yet — complete a call or run the regression suite.</td></tr></tbody>'; return; } const cnt = (i) => { const m = {}; rows.forEach(r => m[r[i]] = (m[r[i]] || 0) + 1); return m; }; const oc = cnt(5), it = cnt(3); const line = m => Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v]) => '<code>' + esc(k) + '</code> ' + v + ' (' + (v / rows.length * 100).toFixed(0) + '%)').join(" · "); $("#v-dist").innerHTML = '<tbody><tr><th>Logged calls</th><td>' + rows.length + '</td></tr><tr><th>By outcome</th><td>' + line(oc) + '</td></tr><tr><th>By intent</th><td>' + line(it) + '</td></tr></tbody>'; };
      setTimeout(render, 200); new MutationObserver(() => setTimeout(render, 20)).observe(log, { childList: true, subtree: true });
    }
    const pr = $("#proof .wrap");
    if (pr) pr.insertAdjacentHTML("beforeend", panel("Latency budget per turn", table(["Stage","Budget","Measured in demo"], [["Speech-to-text / caller input","≤ 800 ms","n/a (button input)"],["Intent + entity extraction (LLM)","≤ 1,500 ms","simulated"],["Guardrail check","≤ 50 ms","synchronous"],["Response generation + TTS start","≤ 1,200 ms","simulated"],["Total turn","≤ 3.5 s","—"],["Webhook delivery after call","≤ 5 s, 3 retries","logged with attempt numbers"]]), "Design targets"));
  }
  /* DATA */
  if (page === "data-cleanup.html") {
    const sum = $("#d-sum");
    if (sum) {
      sum.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:.8rem">Reconciliation of row counts</div><div id="d-recon" class="sm"></div><div class="toolbar" style="margin-top:.6rem"><button class="btn small" type="button" id="d-adla">Download audit trail CSV</button><button class="btn small" type="button" id="d-xdla">Download exception list CSV</button></div>');
      const grab = async t => { $('#d-tabs [data-t="' + t + '"]').click(); await new Promise(r => setTimeout(r, 10)); return $("#d-out table"); };
      const render = () => { const txt = sum.innerText.replace(/\s+/g, " "); const g = re => { const m = txt.match(re); return m ? +m[1] : null; }; const inp = g(/INPUT ROWS (\d+)/i), dup = g(/DUPLICATES REMOVED (\d+)/i), out = g(/OUTPUT ROWS (\d+)/i); if (inp == null) return; const ok = inp - dup === out; $("#d-recon").innerHTML = '<code>input rows − duplicates removed = output rows</code> → ' + inp + ' − ' + dup + ' = ' + (inp - dup) + ' · output ' + out + ' <span class="badge ' + (ok ? "ok" : "bad") + '">' + (ok ? "reconciled" : "mismatch") + '</span>'; };
      setTimeout(render, 200); new MutationObserver(() => setTimeout(render, 20)).observe(sum, { childList: true, subtree: true, characterData: true });
      $("#d-adla").onclick = async () => { const cur = $('#d-tabs [aria-pressed="true"]')?.dataset.t || "diff"; const t = await grab("audit"); if (t) dl("audit-trail.csv", csvOf(t), "text/csv"); $('#d-tabs [data-t="' + cur + '"]')?.click(); };
      $("#d-xdla").onclick = async () => { const cur = $('#d-tabs [aria-pressed="true"]')?.dataset.t || "diff"; const t = await grab("valid"); if (t) dl("exception-list.csv", csvOf(t), "text/csv"); $('#d-tabs [data-t="' + cur + '"]')?.click(); };
    }
  }
  /* BILLING */
  if (page === "billing-tracker.html") {
    const bc = $("#b-byclient");
    if (bc) {
      bc.closest(".table-scroll").insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Payment allocation · oldest open invoice first <select id="b-alloc-c" aria-label="Client"></select> <input id="b-alloc-a" type="number" min="0" step="0.01" value="300" style="width:7rem" aria-label="Payment amount"> <button class="btn small" type="button" id="b-alloc">Preview allocation</button></div><div class="table-scroll"><table class="sm" id="b-alloc-t"></table></div><div class="lab-sub" style="margin-top:1rem">Collection metrics</div><div id="b-coll"></div>');
      const invRows = () => $$("#b-inv tbody tr").filter(tr => tr.children.length >= 10).map(tr => [...tr.children].map(c => c.textContent.trim()));
      const fillClients = () => { const cs = [...new Set(invRows().filter(c => num(c[7]) > 0.004).map(c => c[1]))]; const s = $("#b-alloc-c"); const cur = s.value; s.innerHTML = cs.map(c => '<option>' + esc(c) + '</option>').join(""); if (cs.includes(cur)) s.value = cur; };
      const alloc = () => { fillClients(); const c = $("#b-alloc-c").value; let left = Math.max(0, +$("#b-alloc-a").value || 0); const open = invRows().filter(r => r[1] === c && num(r[7]) > 0.004).sort((a, b) => a[3] < b[3] ? -1 : 1); const rows = open.map(r => { const bal = num(r[7]); const ap = Math.min(left, bal); left -= ap; return [r[0], r[3], G.money(bal), G.money(ap), G.money(bal - ap)]; }); $("#b-alloc-t").innerHTML = '<thead><tr><th>Invoice</th><th>Due</th><th class="num">Open balance</th><th class="num">Allocated</th><th class="num">Remaining</th></tr></thead><tbody>' + (rows.length ? rows.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td><td class="num">' + r[4] + '</td></tr>').join("") : '<tr><td colspan="5" class="muted">No open invoices for this client.</td></tr>') + '<tr><th colspan="4">Unallocated (on account / credit balance)</th><td class="num">' + G.money(left) + '</td></tr></tbody>'; };
      $("#b-alloc").onclick = alloc;
      const coll = () => { const rs = invRows(); const inv = rs.reduce((a, r) => a + num(r[4]), 0), paid = rs.reduce((a, r) => a + num(r[5]), 0), cr = rs.reduce((a, r) => a + num(r[6]), 0), ar = rs.reduce((a, r) => a + Math.max(0, num(r[7])), 0); const overdue = rs.filter(r => num(r[7]) > 0.004 && !/^current/i.test(r[9])).reduce((a, r) => a + num(r[7]), 0); const k = [["Invoiced", G.money(inv)], ["Collected (payments)", G.money(paid)], ["Credit notes", G.money(cr)], ["Collection rate · paid ÷ (invoiced − credits)", (inv - cr) ? (paid / (inv - cr) * 100).toFixed(1) + "%" : "—"], ["Open AR", G.money(ar)], ["Overdue AR", G.money(overdue)], ["Overdue share of AR", ar ? (overdue / ar * 100).toFixed(1) + "%" : "—"]]; $("#b-coll").innerHTML = '<div class="kpis">' + k.map(([l, v]) => '<div class="kpi"><div class="l">' + l + '</div><div class="v" style="font-size:1.2rem">' + v + '</div></div>').join("") + '</div>'; };
      const all = () => { coll(); fillClients(); };
      setTimeout(() => { all(); alloc(); }, 250); new MutationObserver(() => setTimeout(all, 20)).observe($("#b-inv"), { childList: true, subtree: true });
    }
    const pr = $("#proof .wrap");
    if (pr) pr.insertAdjacentHTML("beforeend", panel("Payment application order", table(["Step","Rule"], [["1","Match by invoice reference on the payment"],["2","Without reference: oldest due date first for the same client"],["3","Partial payment reduces balance; status → Part-settled"],["4","Amount above balance is rejected at posting; unallocated preview shows on-account remainder"],["5","Credit notes reduce balance like payments and are journaled separately"]]), ""));
  }
  /* OPS */
  if (page === "ops-dashboard.html") {
    const wow = $("#o-wow");
    if (wow) {
      wow.closest(".table-scroll").insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Staff workload · completion and no-show by staff member</div><div class="table-scroll"><table class="sm" id="o-staff"></table></div><div class="lab-sub" style="margin-top:1rem">Channel mix shift · W1–4 vs W5–8</div><div class="table-scroll"><table class="sm" id="o-chmix"></table></div>');
      const render = () => {
        const recs = $$("#o-data tbody tr").map(t => { const o = {}; [...t.children].forEach(td => { if (td.dataset.c) o[td.dataset.c] = td.textContent.trim(); }); return o; }).filter(o => o.week);
        const can = s => { const t = String(s || "").trim().toLowerCase(); return t === "completed" ? "C" : t === "no-show" || t === "no show" ? "N" : t === "cancelled" || t === "canceled" ? "X" : null; };
        const pc = x => x == null ? "—" : (x * 100).toFixed(1) + "%";
        const staff = [...new Set(recs.map(r => r.staff))].filter(Boolean).sort();
        $("#o-staff").innerHTML = '<thead><tr><th>Staff</th><th class="num">Appointments</th><th class="num">Completed</th><th class="num">No-show</th><th class="num">Cancelled</th><th class="num">No-show rate</th><th class="num">Share of appointments</th></tr></thead><tbody>' + staff.map(s => { const rs = recs.filter(r => r.staff === s); const c = rs.filter(r => can(r.outcome) === "C").length, n = rs.filter(r => can(r.outcome) === "N").length, x = rs.filter(r => can(r.outcome) === "X").length; return '<tr><th scope="row">' + esc(s) + '</th><td class="num">' + rs.length + '</td><td class="num">' + c + '</td><td class="num">' + n + '</td><td class="num">' + x + '</td><td class="num">' + pc(c + n ? n / (c + n) : null) + '</td><td class="num">' + pc(recs.length ? rs.length / recs.length : null) + '</td></tr>'; }).join("") + '</tbody>';
        const chs = [...new Set(recs.map(r => r.channel || "(blank)"))].sort(); const wk = r => +String(r.week).replace(/\D/g, "");
        const A = recs.filter(r => wk(r) <= 4), B = recs.filter(r => wk(r) >= 5);
        $("#o-chmix").innerHTML = '<thead><tr><th>Channel</th><th class="num">W1–4 count</th><th class="num">W1–4 share</th><th class="num">W5–8 count</th><th class="num">W5–8 share</th><th class="num">Share change</th></tr></thead><tbody>' + chs.map(c => { const f = r => (r.channel || "(blank)") === c; const a = A.filter(f).length, b = B.filter(f).length; const sa = A.length ? a / A.length : null, sb = B.length ? b / B.length : null; return '<tr><th scope="row">' + esc(c) + '</th><td class="num">' + a + '</td><td class="num">' + pc(sa) + '</td><td class="num">' + b + '</td><td class="num">' + pc(sb) + '</td><td class="num">' + (sa == null || sb == null ? "—" : ((sb - sa) * 100 >= 0 ? "+" : "") + ((sb - sa) * 100).toFixed(1) + " pp") + '</td></tr>'; }).join("") + '</tbody>';
      };
      setTimeout(render, 200);
      ["#o-reset", "#o-addrow"].forEach(s => $(s)?.addEventListener("click", () => setTimeout(render, 30)));
      $("#o-data")?.addEventListener("click", e => { if (e.target.closest("[data-del]")) setTimeout(render, 30); });
      $("#o-data")?.addEventListener("focusout", () => setTimeout(render, 30));
    }
    const pr = $("#proof .wrap");
    if (pr) pr.insertAdjacentHTML("beforeend", panel("Reconciliation checks", table(["Check","Formula","Expected"], [["KPI appointments = pivot grand total","=SUM(pivot) = COUNTA(ID)","equal"],["Outcome counts sum to valid records","Completed + No-show + Cancelled + invalid = rows","equal"],["Channel pivot total = appointments","incl. (blank) group","equal"],["Rolling rate uses summed counts, not average of rates","Σ no-shows ÷ Σ (completed + no-shows) over 3 weeks","—"]]), ""));
  }
  /* INTAKE */
  if (page === "intake-scheduling.html") {
    const crm = $("#i-crm");
    if (crm) {
      crm.closest(".table-scroll").insertAdjacentHTML("afterend", '<div class="toolbar" style="margin-top:.6rem"><button class="btn small" type="button" id="i-csv">Export CRM CSV</button><span class="sm muted" id="i-util"></span></div><div class="lab-sub" style="margin-top:1rem">Reminder schedule · all confirmed bookings</div><div class="table-scroll"><table class="sm" id="i-rem"></table></div>');
      const render = () => {
        const head = [...crm.querySelectorAll("thead th")].map(h => h.textContent.trim().toLowerCase());
        const rows = $$("#i-crm tbody tr").map(tr => [...tr.children].map(c => c.textContent.trim()));
        const ix = n => head.findIndex(h => h.includes(n));
        const iId = ix("id") >= 0 ? ix("id") : 0, iD = ix("date") >= 0 ? ix("date") : ix("start"), iT = ix("time") >= 0 ? ix("time") : ix("slot"), iS = ix("status");
        const out = rows.filter(r => iS < 0 || !/cancel/i.test(r[iS])).map(r => { const d = iD >= 0 ? r[iD] : ""; const t = iT >= 0 ? (r[iT].match(/\d{2}:\d{2}/) || [""])[0] : (r.join(" ").match(/\d{2}:\d{2}/) || [""])[0]; let rem = "—"; const dd = d.match(/\d{4}-\d{2}-\d{2}/); if (dd && t) { const dt = new Date(dd[0] + "T" + t + ":00"); const r24 = new Date(dt.getTime() - 864e5); const r2 = new Date(dt.getTime() - 72e5); const f = x => x.getFullYear() + "-" + String(x.getMonth()+1).padStart(2,"0") + "-" + String(x.getDate()).padStart(2,"0") + " " + String(x.getHours()).padStart(2,"0") + ":" + String(x.getMinutes()).padStart(2,"0"); rem = f(r24) + " · " + f(r2); } return [r[iId], (d.match(/\d{4}-\d{2}-\d{2}/) || [d])[0], t, rem]; });
        $("#i-rem").innerHTML = '<thead><tr><th>Record</th><th>Date</th><th>Time</th><th>Reminders: 24 h before · 2 h before (clinic time)</th></tr></thead><tbody>' + (out.length ? out.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join("") + '</tr>').join("") : '<tr><td colspan="4" class="muted">No confirmed bookings.</td></tr>') + '</tbody>';
        // Day utilisation per staff member and per start time (a start time counts as bookable only if it is inside business hours for the selected service)
        const U_SERVICES = { "Consultation": 30, "Follow-up": 20, "Treatment": 60, "Assessment": 45 };
        const uDate = $("#i-date")?.value || "", uSvc = $("#i-sv")?.value || "Consultation", uBuf = +($("#i-buf")?.value || 0), uStaff = $("#i-staff")?.value || "any";
        const uDur = U_SERVICES[uSvc] || 30;
        const uDow = uDate ? new Date(uDate + "T00:00:00").getDay() : -1;
        const uHours = uDow === 0 || uDow < 0 ? null : uDow === 6 ? [540, 780] : [540, 1020];
        const uMins = t => { const [h, m] = String(t).split(":").map(Number); return h * 60 + m; };
        const uCRM = window.__intakeRecords ? window.__intakeRecords() : [];
        const uStaffList = uStaff === "any" ? ["Staff A", "Staff B", "Staff C"] : [uStaff];
        let uStarts = 0, uFree = 0, uTaken = 0, uOpenStarts = 0;
        if (uHours) for (let t = 8 * 60; t <= 17 * 60; t += 30) {
          if (t < uHours[0] || t + uDur > uHours[1]) continue;
          uStarts++; let anyFree = false;
          for (const st of uStaffList) {
            const clash = uCRM.some(r => r.date === uDate && r.status !== "Cancelled" && r.staff === st && t < uMins(r.start) + (U_SERVICES[r.service] || 30) + uBuf && uMins(r.start) < t + uDur + uBuf);
            if (clash) uTaken++; else { uFree++; anyFree = true; }
          }
          if (anyFree) uOpenStarts++;
        }
        const uTotal = uFree + uTaken;
        const uScope = uStaff === "any" ? uStaffList.length + " staff" : uStaff;
        $("#i-util").textContent = !uHours ? "Selected day " + uDate + ": clinic closed (Sunday)" : "Selected day " + uDate + " · " + uSvc + " · " + uScope + ", " + uBuf + " min buffer: " + uFree + " free · " + uTaken + " taken or buffer-blocked of " + uTotal + " staff-slots (" + uStarts + " start times × " + uStaffList.length + (uStaffList.length > 1 ? " staff" : " staff member") + "); " + uOpenStarts + " of " + uStarts + " start times have at least one " + (uStaff === "any" ? "staff member" : "opening for " + uStaff) + (uStaff === "any" ? " free" : "");
      };
      setTimeout(render, 250);
      new MutationObserver(() => setTimeout(render, 30)).observe(crm, { childList: true, subtree: true });
      $("#i-date")?.addEventListener("change", () => setTimeout(render, 50));
      ["#i-staff", "#i-sv", "#i-buf", "#i-reset"].forEach(sel => $(sel)?.addEventListener(sel === "#i-reset" ? "click" : "change", () => setTimeout(render, 60)));
      $("#i-slots") && new MutationObserver(() => setTimeout(render, 30)).observe($("#i-slots"), { childList: true });
      $("#i-csv").onclick = () => dl("crm-records.csv", csvOf(crm), "text/csv");
    }
  }
  /* SOP */
  if (page === "sop-library.html") {
    const qa = $("#s-qa");
    if (qa) {
      qa.closest(".lab-col, div").insertAdjacentHTML("beforeend", '<div class="lab-sub" style="margin-top:1rem">Sign-off record</div><div class="table-scroll"><table class="sm" id="s-sigrec"><thead><tr><th>Runbook</th><th>Version</th><th>QA checks</th><th>Signed</th><th>Signed at</th></tr></thead><tbody><tr><td colspan="5" class="muted">No sign-offs in this session.</td></tr></tbody></table></div>');
      const recs = [];
      $("#s-sign")?.addEventListener("click", e => { if (e.target.id !== "s-signoff") return; setTimeout(() => { const txt = $("#s-sign").innerText; if (!/signed/i.test(txt) || /not signed|unsigned/i.test(txt)) return; const title = $("#s-title").textContent.trim(); const ver = (title.match(/v\d+\.\d+/) || [""])[0]; const q = $$("#s-qa input"); const key = title; if (recs.some(r => r[0] === key)) return; recs.push([key, ver, q.filter(i => i.checked).length + " / " + q.length, "Responsible role", (txt.match(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/) || [""])[0]]); $("#s-sigrec tbody").innerHTML = recs.map(r => '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join("") + '</tr>').join(""); }, 50); });
    }
    const vers = $("#s-vers");
    if (vers) { vers.insertAdjacentHTML("afterend", '<div class="lab-sub" style="margin-top:1rem">Review status</div><div id="s-rev" class="sm"></div>'); const rv = () => { const vs = [...vers.querySelectorAll("tbody tr")].map(tr => tr.children[0]?.textContent.trim().split(" ")[0]).filter(Boolean); const pick = $("#s-pick [aria-pressed=true], [data-rb][aria-pressed=true]")?.textContent.trim() || ""; $("#s-rev").innerHTML = '<table class="sm"><tbody><tr><th>Versions recorded</th><td>' + vs.length + ' (' + vs.join(", ") + ')</td></tr><tr><th>Current version</th><td>' + (vs[vs.length-1] || "—") + '</td></tr><tr><th>Review cycle</th><td>Monthly, and after incidents, integration changes or feedback</td></tr><tr><th>Status</th><td><span class="badge ok">Current</span></td></tr></tbody></table>'; }; setTimeout(rv, 200); new MutationObserver(() => setTimeout(rv, 20)).observe(vers, { childList: true, subtree: true }); }
  }
  /* HOME */
  if (page === "index.html") {
    const m = $("#matrix");
    if (m) { const tb = $("table", m); if (tb) { const rows = $$("tbody tr", tb); const head = [...tb.querySelectorAll("thead th")].length; m.insertAdjacentHTML("beforeend", '<p class="sm muted" style="margin-top:.6rem">' + rows.length + ' role titles mapped to ' + (head - 1) + ' projects.</p>'); } }
  }
  /* ABOUT */
  if (page === "about.html") {
    const t = $("#sec-7");
    if (t) t.insertAdjacentHTML("beforeend", panel("Tool → stage → output", table(["Tool","Stage","Output"], [["Bland.ai","Build · operate","Voice agent call handling"],["Make.com","Build · operate","Webhook routing, retries, record writes"],["ChatGPT / LLMs","Design · build","Intent classification, structured extraction"],["Google Sheets","Structure · operate","Call log, CRM view, KPI tables"],["Excel (Pivot, XLOOKUP)","Report","Pivots, lookups, reconciliations"],["REST APIs &amp; webhooks","Build","Integrations between systems"],["Jane App","Operate","Clinic scheduling records"]]), ""));
  }
})();
/* ===== Circuit 10: final polish, consistency, accessibility ===== */
(function(){
  const page = (location.pathname.split("/").pop() || "index.html");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  /* site-wide 1: section nav links pointing at hidden sections removed */
  $$(".secnav a[href^='#']").forEach(a => { const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t || !t.checkVisibility()) (a.closest("li") || a).classList.add("show-hide"); });
  /* site-wide 2: Approach page title */
  if (page === "about.html") document.title = "Approach & capabilities — Operations, Data & AI Workflow Portfolio";
  /* site-wide 3: tables get accessible names from their nearest label */
  $$("table").forEach(t => { if (t.getAttribute("aria-label") || t.querySelector("caption")) return; const host = t.closest(".panel, .card, .lab-col, .lab"); const lab = host && (host.querySelector(".panel-head, .lab-sub, h3")); const txt = lab ? lab.textContent.trim().replace(/\s+/g, " ").slice(0, 80) : ""; if (txt) t.setAttribute("aria-label", txt); });
  /* site-wide 4: numeric table cells use tabular figures */
  /* site-wide 5: external links none; ensure buttons have type */
  /* site-wide: status messages announced to assistive tech */
  ["#v-status","#v-valid","#i-msg","#b-addmsg","#b-postmsg","#d-sum","#s-sign","#s-prog"].forEach(s => { const e = $(s); if (e && !e.hasAttribute("aria-live")) e.setAttribute("aria-live", "polite"); });
  /* site-wide: form controls have accessible names */
  $$("input, select, textarea").forEach(e => { if (e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.id && $("label[for='" + e.id + "']")) || e.closest("label")) return; const l = e.closest(".field")?.querySelector("label"); if (l) e.setAttribute("aria-label", l.textContent.trim()); else if (e.placeholder) e.setAttribute("aria-label", e.placeholder); });
  $$("button:not([type])").forEach(b => b.setAttribute("type", "button"));
})();
