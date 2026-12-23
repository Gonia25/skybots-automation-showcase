/* Shared site behaviour: nav, footer, helpers */
function initChrome(){
  const PAGES = [
    ["index.html","Home"],["voice-receptionist.html","Voice receptionist"],["intake-scheduling.html","Intake & scheduling"],
    ["ops-dashboard.html","Ops dashboard"],["billing-tracker.html","Billing tracker"],["data-cleanup.html","Data cleanup"],
    ["sop-library.html","SOP library"],["about.html","Approach"]
  ];
  const here = (location.pathname.split("/").pop() || "index.html");
  const nav = document.querySelector("[data-nav]");
  if (nav){
    nav.className = "nav";
    nav.innerHTML = '<div class="wrap"><a class="logo" href="index.html"><span class="mark" aria-hidden="true">◎</span><span>Operations · Data · AI Workflows</span></a>'+
      '<button class="menu-btn" aria-expanded="false" aria-controls="site-menu">Menu</button>'+
      '<ul id="site-menu">'+PAGES.map(([h,t])=>'<li><a class="lnk" href="'+h+'"'+(h===here?' aria-current="page"':'')+'>'+t+'</a></li>').join("")+'</ul></div>';
    const b = nav.querySelector(".menu-btn"), ul = nav.querySelector("ul");
    b.addEventListener("click",()=>{const o=ul.classList.toggle("open");b.setAttribute("aria-expanded",o);});
  }
  const foot = document.querySelector("[data-footer]");
  if (foot){
    foot.className = "site";
    foot.innerHTML = '<div class="wrap"><div class="cols"><div><a class="logo" href="index.html"><span class="mark" aria-hidden="true">◎</span><span>Operations · Data · AI Workflows</span></a>'+
      '<p class="muted" style="margin-top:.8rem">Operations, Data &amp; AI Workflow Specialist · Capability showcase</p>'+
      '<p class="muted">Every demo on this site runs on sample data created for illustration. Outcome figures are drawn from professional experience.</p></div>'+
      '<div><b>Projects</b><ul>'+PAGES.slice(1,7).map(([h,t])=>'<li><a href="'+h+'">'+t+'</a></li>').join("")+'</ul></div>'+
      '<div><b>More</b><ul><li><a href="about.html">Approach &amp; capabilities</a></li><li><a href="index.html#roles">Role map</a></li><li><a href="https://skybots.ai" rel="noopener">skybots.ai</a></li></ul></div></div></div>';
  }
  // prev / next
  const pn = document.querySelector("[data-prevnext]");
  if (pn){
    const i = PAGES.findIndex(p=>p[0]===here);
    const prev = PAGES[(i-1+PAGES.length)%PAGES.length], next = PAGES[(i+1)%PAGES.length];
    pn.className="next-prev";
    pn.innerHTML = '<a class="btn" href="'+prev[0]+'">← '+prev[1]+'</a><a class="btn primary" href="'+next[0]+'">'+next[1]+' →</a>';
  }
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", initChrome); else initChrome();
window.G = {
  esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));},
  money(n){return new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR"}).format(n);},
  sleep(ms){return new Promise(r=>setTimeout(r,ms));},
  store:{
    get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
    set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  },
  reduced(){return matchMedia("(prefers-reduced-motion: reduce)").matches;}
};
