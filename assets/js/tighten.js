/* Publish pass: tighten project pages (collapse secondary evidence/handoff detail) and trim home-page card descriptions. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = location.pathname.split("/").pop() || "index.html";

  if (page === "index.html" || page === "") {
    // Role cards: keep number, project title, role badges and link; drop the descriptive tag and "Try:" line.
    const trim = () => $$("#project-cards article").forEach(a => {
      $$(":scope > .badge", a).forEach(b => { if (!b.closest(".chips")) b.classList.add("pub-hide"); });
      $$(".try", a).forEach(p => p.classList.add("pub-hide"));
    });
    trim();
    const cards = $("#project-cards");
    if (cards) new MutationObserver(trim).observe(cards, { childList: true, subtree: true });
    return;
  }

  const proof = $("#proof"), handoff = $("#handoff");
  if (!proof && !handoff) return;

  const visible = el => !el.classList.contains("show-hide") && getComputedStyle(el).display !== "none";
  const labelOf = el => {
    const h = el.matches(".lab") ? $(".lab-bar b, .lab-bar", el) : ($(":scope > .panel-head", el) || $(":scope > h3, :scope > h2", el) || $(".panel-head, h3", el));
    let t = (h ? h.textContent : el.textContent).replace(/\s+/g, " ").trim();
    t = t.replace(/\s*(Sample payloads|Sample issues|Sample|Interactive|Computed here|Computed with Intl|From the dialog logic|Design targets|Rules used by the dashboard|Illustrative QA catalogue|Examples|Mirrors lab controls)\s*$/i, "").trim();
    return t.length > 110 ? t.slice(0, 107) + "…" : t;
  };
  const interactive = el => !!el.querySelector("input, select, textarea, button:not([disabled]), [contenteditable=true]");

  const hasShownContent = el => [...el.querySelectorAll("*")].some(n => n.children.length === 0 && n.textContent.trim() && !n.closest(".show-hide") && getComputedStyle(n).display !== "none" && getComputedStyle(n).visibility !== "hidden");
  function fold(el) {
    const d = document.createElement("details");
    d.className = "fold";
    const s = document.createElement("summary");
    s.textContent = labelOf(el);
    d.appendChild(s);
    el.parentNode.insertBefore(d, el);
    d.appendChild(el);
    el.classList.add("fold-inner");
    const norm = x => String(x).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const st = norm(s.textContent);
    let hd = el.matches("h3, h2") ? el : el.querySelector(":scope > h3, :scope > h2, :scope > .panel-head, :scope > .lab-bar, :scope > .card > h3, :scope > div > h3");
    if (hd) {
      const isBar = hd.matches(".panel-head, .lab-bar");
      const first = hd.childNodes[0];
      const t = norm(isBar && first && first.nodeType === 3 ? first.textContent : hd.textContent);
      if (t && (st.startsWith(t) || t.startsWith(st))) {
        if (isBar && first && first.nodeType === 3 && [...hd.children].some(c => c.textContent.trim())) { first.textContent = ""; hd.classList.add("fold-head-trim"); }
        else hd.classList.add("fold-dup");
      }
    }
    return d;
  }

  function group(detailsList, host, before, text) {
    if (!detailsList.length) return;
    const g = document.createElement("details");
    g.className = "fold-group";
    const s = document.createElement("summary");
    s.innerHTML = '<span class="fg-title"></span><span class="fg-count"></span>';
    $(".fg-title", s).textContent = text;
    $(".fg-count", s).textContent = detailsList.length + (detailsList.length === 1 ? " section" : " sections");
    g.appendChild(s);
    const body = document.createElement("div"); body.className = "fold-group-body";
    g.appendChild(body);
    host.insertBefore(g, before || null);
    detailsList.forEach(d => body.appendChild(d));
  }

  // PROOF: keep the integration/document contract visible; fold the rest.
  if (proof) {
    const wrap = $(":scope > .wrap", proof) || proof;
    const kids = [...wrap.children].filter(c => !c.classList.contains("section-head") && visible(c));
    const folded = [];
    let keptContract = false;
    kids.forEach(c => {
      const isContract = c.classList.contains("lab") && /contract/i.test(c.textContent.slice(0, 200));
      if (isContract && !keptContract) { keptContract = true; return; }
      if (interactive(c)) return; // working artifacts stay open
      if (!c.textContent.trim() || !hasShownContent(c)) return;
      folded.push(fold(c));
    });
    group(folded, wrap, null, "Supporting evidence: rules, schemas, edge cases and QA tables");
  }

  // HANDOFF: keep the SOP visible; fold the remaining handoff documents.
  if (handoff) {
    const wrap = $(":scope > .wrap", handoff) || handoff;
    const kids = [...wrap.children].filter(c => !c.classList.contains("section-head") && visible(c) && !c.classList.contains("chips"));
    const folded = [];
    let keptSop = false;
    kids.forEach(c => {
      if (!keptSop && c.classList.contains("sop")) { keptSop = true; return; }
      if (interactive(c)) return;
      if (!c.textContent.trim() || !hasShownContent(c)) return;
      folded.push(fold(c));
    });
    if (!keptSop && folded.length > 1) { const first = folded.shift(); const inner = $(".fold-inner", first); first.parentNode.insertBefore(inner, first); inner.classList.remove("fold-inner"); first.remove(); }
    group(folded, wrap, null, "Further handoff documents");
  }

  // Deep links / in-page anchors: open any folded ancestors of the target.
  function openTarget() {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    const t = document.getElementById(id); if (!t) return;
    let p = t; while (p) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; }
  }
  window.addEventListener("hashchange", openTarget); openTarget();
  document.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (!a) return; const t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return; let p = t; while (p) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; } });
})();
