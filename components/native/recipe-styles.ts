import { fixStyles } from "./fix-styles";
// The site's stylesheet. The platform ships none: every rule the pages use is here.
// Tokens first, then chrome, then the language the pages share (sections, cards,
// tables, fields), then the two tools, then the phone rules.

import { toolStyles } from "./tool-styles";
import { pageStyles } from "./page-styles";

const baseStyles = `
:root{
  --bg:#F1F4F3;--surface:#FFFFFF;--surface-2:#E7EEEC;
  --ink:#10292B;--ink-soft:#33504F;--muted:#4E6462;
  --accent:#0F6B62;--accent-deep:#0A4F49;--accent-press:#073B37;--accent-ink:#FFFFFF;
  --accent-tint:#E3EFEC;--accent-tint-2:#CFE4DF;
  --line:#D3DEDC;--line-strong:#6E8885;--warn:#B4413C;--warn-tint:#FAECEA;
  --font-display:"Noto Serif SC","Songti SC","STSong","Source Han Serif SC",SimSun,serif;
  --font-body:"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,-apple-system,"Segoe UI",sans-serif;
  --fs-display:clamp(30px,3.05vw,42px);--fs-h2:clamp(22px,1.9vw,26px);--fs-h3:18px;--fs-body:17px;--fs-small:14px;
  --sp1:8px;--sp2:12px;--sp3:20px;--sp4:32px;--sp5:52px;--sp6:80px;
  --radius-lg:22px;--radius:16px;--radius-sm:10px;
  --measure:36em;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-body);font-size:var(--fs-body);line-height:1.8;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{font-family:var(--font-display);font-weight:700;line-height:1.32;margin:0;text-wrap:balance;letter-spacing:0}
p{margin:0 0 0.9em;text-wrap:pretty}
p:last-child{margin-bottom:0}
ul,ol{margin:0 0 0.9em;padding-left:1.15em}
li{margin-bottom:0.45em}
li:last-child{margin-bottom:0}
a{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
a:hover{color:var(--accent-deep)}
img{max-width:100%;height:auto;display:block}
strong{font-weight:700}
:focus-visible{outline:3px solid #17786D;outline-offset:2px;border-radius:4px}
.wrap{max-width:1200px;margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}
.skip-link{position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;background:var(--surface);color:var(--ink);border-radius:0 0 var(--radius-sm) 0;z-index:60}
.skip-link:focus{width:auto;height:auto;overflow:visible;clip-path:none;padding:10px 16px}

/* ---- chrome ---- */
.site-header{background:var(--surface);position:relative;z-index:30}
.head-inner{display:flex;align-items:center;gap:var(--sp3);min-height:74px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)}
.brand:hover{color:var(--ink)}
.brand-mark{width:38px;height:38px;border-radius:12px;background:var(--accent-tint);display:grid;place-items:center;flex:none}
.brand-mark img{width:24px;height:24px}
.brand-text{display:block;line-height:1.15}
.brand-name{display:block;font-family:var(--font-display);font-size:19px;font-weight:700}
.brand-tag{display:block;font-size:13px;color:var(--muted);margin-top:2px}
.site-nav{display:flex;align-items:center;gap:2px;margin-left:auto}
.nav-link{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:var(--radius-sm);color:var(--ink-soft);text-decoration:none;font-size:15px}
.nav-link:hover{background:var(--accent-tint);color:var(--accent-deep)}
.nav-link[aria-current="page"]{color:var(--accent);font-weight:600}
.head-cta{margin-left:var(--sp2)}
.phone-menu{display:none}
.phone-menu-panel{position:absolute;left:0;right:0;top:100%;background:var(--surface);padding:var(--sp2) clamp(16px,4vw,32px) var(--sp3);box-shadow:0 18px 32px rgba(16,41,43,.14)}
.phone-menu-panel a{display:flex;align-items:center;min-height:46px;padding:0 4px;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
.phone-menu-panel a:last-of-type{border-bottom:0}
.phone-menu-panel .btn{width:100%;margin-top:var(--sp2);border-bottom:0}

.site-footer{background:#0C3B37;color:#D7E6E3;margin-top:var(--sp6)}
.foot-grid{display:grid;grid-template-columns:1.7fr 1fr 1fr 1fr;gap:var(--sp4);padding-block:var(--sp5) var(--sp4)}
.foot-brand{max-width:34ch}
.foot-name{font-family:var(--font-display);font-size:20px;color:#fff;margin-bottom:var(--sp2)}
.foot-note{color:#BFD5D1;font-size:14px;line-height:1.7}
.foot-note a{color:#CFE2DF;text-decoration-color:rgba(207,226,223,.55)}
.foot-note a:hover{color:#fff}
.foot-title{font-size:14px;font-weight:600;color:#fff;margin:0 0 var(--sp2)}
.foot-group ul{list-style:none;margin:0;padding:0}
.foot-group li{margin-bottom:10px}
.foot-group a{color:#CFE2DF;text-decoration:none;min-height:24px;display:inline-flex;align-items:center}
.foot-group a:hover{color:#fff;text-decoration:underline}
.foot-legal{display:flex;flex-wrap:wrap;gap:var(--sp3);color:#9FBAB6;font-size:13px;padding-block:var(--sp3) var(--sp4);border-top:1px solid rgba(255,255,255,.14)}
.foot-legal a{color:#CFE2DF;text-decoration:none}

/* ---- buttons ---- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border-radius:12px;border:1.5px solid transparent;background:none;color:var(--ink);font-family:inherit;font-size:16px;font-weight:600;line-height:1;cursor:pointer;text-decoration:none;transition:background-color .16s ease,color .16s ease,border-color .16s ease}
.btn-primary{background:var(--accent);color:var(--accent-ink)}
.btn-primary:hover{background:var(--accent-deep);color:#fff}
.btn-primary:active{background:var(--accent-press)}
.btn-primary[aria-disabled="true"]{background:var(--accent);color:var(--accent-ink);opacity:.55;cursor:not-allowed}
.btn-secondary{background:var(--surface);border-color:var(--line-strong);color:var(--ink)}
.btn-secondary:hover{background:var(--accent-tint);border-color:var(--accent);color:var(--accent-deep)}
.btn-secondary:active{background:var(--accent-tint-2)}
.btn-quiet{background:none;color:var(--accent-deep);text-decoration:underline;text-underline-offset:3px;padding:0 4px;min-height:44px;border:0}
.btn-block{width:100%}

/* ---- first screen ---- */
.hero{background:var(--accent);color:#fff;padding-top:clamp(20px,2.4vw,34px);overflow:hidden}
.hero-inner{display:flex;flex-direction:column;gap:var(--sp3)}
@media (min-width:761px){.hero-inner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,600px);gap:clamp(20px,3.4vw,52px);align-items:start}}
.hero-copy{display:flex;flex-direction:column;min-width:0}
.hero h1{font-size:var(--fs-display);color:#fff;max-width:14em}
.hero .hero-lede{margin-top:var(--sp3);color:#E6F1EF;font-size:17px;line-height:1.75;max-width:26em}
.hero-figure{margin:var(--sp4) 0 0;border-radius:18px 18px 0 0;overflow:hidden;max-width:100%}
.hero-figure img{width:100%;aspect-ratio:16/9;object-fit:cover}
.hero-card{background:var(--surface);border-radius:var(--radius-lg);padding:clamp(18px,2vw,26px);color:var(--ink);margin-bottom:var(--sp5)}

/* ---- tool card ---- */
.tool-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp2);margin-bottom:var(--sp2)}
.tool-title{font-size:20px;font-family:var(--font-display)}
.tool-badge{font-size:13px;color:var(--accent-deep);background:var(--accent-tint);border-radius:999px;padding:3px 10px;white-space:nowrap}
.field{display:block;margin-bottom:calc(var(--sp2) + 2px)}
.field-label{display:flex;align-items:baseline;gap:6px;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:5px}
.field-unit{font-weight:400;color:var(--muted)}
.field-optional{font-weight:400;color:var(--muted);font-size:13px}
.input,.select{width:100%;min-height:46px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line-strong);background:var(--surface);color:var(--ink);font-family:inherit;font-size:16px;line-height:1.4;appearance:none}
.input::placeholder{color:#69807E}
.input:hover,.select:hover{border-color:var(--accent)}
.input:focus,.select:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(15,107,98,.22)}
.select{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%2333504F' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}
.field-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp2)}
.field-3 .field{margin-bottom:var(--sp2)}
.tool-submit{margin-top:var(--sp2)}
.tool-hint{font-size:13px;color:var(--muted);margin-top:var(--sp2);line-height:1.6}
.tool-error{margin-top:var(--sp2);color:var(--warn);background:var(--warn-tint);border-radius:10px;padding:10px 12px;font-size:15px}

/* ---- result ---- */
.result{margin-top:var(--sp3);padding-top:var(--sp3);border-top:1px solid var(--line)}
.result-enter{animation:rise .32s ease-out both}
@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.result-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px}
.result-age{font-family:var(--font-display);font-size:24px;font-weight:700;margin:0}
.result-meta{font-size:14px;color:var(--muted)}
.result-stage{background:var(--accent-tint);color:var(--accent-deep);border-radius:999px;padding:3px 10px;font-size:13px;font-weight:600}
.result-blocks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp2);margin-top:var(--sp3)}
.result-block h4{font-size:15px;font-family:var(--font-body);font-weight:700;margin:0 0 6px;color:var(--accent-deep)}
.result-block ul{margin:0;padding-left:1.05em;font-size:15px;line-height:1.65}
.result-block li{margin-bottom:5px}

/* ---- growth bands ---- */
.bands{margin-top:var(--sp3);display:grid;gap:var(--sp3)}
.band{display:grid;gap:6px}
.band-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp2);font-size:15px}
.band-name{font-weight:700;color:var(--ink)}
.band-now{font-variant-numeric:tabular-nums;color:var(--accent-deep);font-weight:700}
.band-track{position:relative;height:14px;border-radius:7px;background:var(--accent-tint);margin:6px 0 4px}
.band-range{position:absolute;top:0;bottom:0;background:var(--accent-tint-2);border-radius:7px}
.band-median{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--accent)}
.band-dot{position:absolute;top:50%;width:18px;height:18px;border-radius:50%;background:var(--warn);border:3px solid var(--surface);transform:translate(-50%,-50%)}
.band-scale{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.band-verdict{font-size:15px;line-height:1.65;margin-top:2px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}

/* ---- page sections ---- */
.section{padding-block:var(--sp5)}
.section-tint{background:var(--surface);padding:clamp(20px,3vw,36px);border-radius:18px}
.lede-band{padding-block:var(--sp5) 0}
.lede-text{max-width:var(--measure);font-size:18px;line-height:1.9;color:var(--ink-soft);margin:0}
.section-split{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start}
.section-title{font-size:var(--fs-h2);margin:0}
.section-title-sm{font-size:var(--fs-h2);margin:0 0 var(--sp2)}
.section-body{max-width:var(--measure)}
.section-body p{color:var(--ink-soft)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--sp3);margin-top:var(--sp3)}
.card{background:var(--surface);border-radius:var(--radius);padding:var(--sp3)}
.card h3{font-size:var(--fs-h3);margin-bottom:6px}
.card p{font-size:15px;color:var(--ink-soft);line-height:1.75}
.section-tint .card{background:var(--bg)}
.steps{list-style:none;margin:var(--sp3) 0 0;padding:0;display:grid;gap:var(--sp3);max-width:var(--measure)}
.steps li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:var(--sp2);align-items:start}
.step-num{width:28px;height:28px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:3px}
.step-title{font-weight:700;margin-bottom:2px}
.step-body{color:var(--ink-soft);font-size:15px}

/* ---- tables ---- */
.table-wrap{overflow-x:auto;margin-top:var(--sp3);border-radius:var(--radius);background:var(--surface);padding:4px}
table.data{width:100%;border-collapse:collapse;font-size:14px;min-width:640px}
table.data caption{text-align:left;font-size:14px;color:var(--muted);padding:10px 12px 8px}
table.data th,table.data td{text-align:left;padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.55}
table.data thead th{font-weight:700;color:var(--ink);background:var(--surface-2)}
table.data tbody tr:last-child td{border-bottom:0}
table.data td:first-child,table.data th:first-child{font-weight:600;color:var(--ink)}
.table-note{font-size:13px;color:var(--muted);margin-top:var(--sp1)}

/* ---- plans ---- */
.plan-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(236px,1fr));gap:var(--sp3);margin-top:var(--sp3)}
.plan{background:var(--surface);border-radius:var(--radius-lg);padding:var(--sp3);display:flex;flex-direction:column;gap:var(--sp2)}
.plan-name{font-family:var(--font-display);font-size:19px;margin:0}
.plan-body{font-size:15px;color:var(--ink-soft);line-height:1.7;flex:1}
.plan-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.plan-figure{font-size:32px;font-family:var(--font-display);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.plan-period{font-size:14px;color:var(--muted)}
.plan-then{font-size:13px;color:var(--muted)}
.plan-list{list-style:none;margin:0;padding:0;font-size:15px;color:var(--ink-soft)}
.plan-list li{display:flex;gap:8px;margin-bottom:7px}
.plan-list li::before{content:"·";color:var(--accent);font-weight:700}
.plan .btn{width:100%}

/* ---- faq ---- */
.faq{display:grid;gap:var(--sp2);margin-top:var(--sp3);max-width:56em}
.faq-item{background:var(--surface);border-radius:var(--radius);padding:var(--sp2) var(--sp3)}
.faq-q{font-weight:700;font-size:16px;margin:0}
.faq-a{margin:6px 0 0;color:var(--ink-soft);font-size:15px;line-height:1.75}

/* ---- documents (privacy, terms, contact) ---- */
.doc-head{background:var(--accent);color:#fff;padding-block:clamp(28px,4vw,52px)}
.doc-head h1{color:#fff;font-size:clamp(28px,2.7vw,36px);max-width:20em}
.doc-head p{color:#E4EFED;margin-top:var(--sp2);max-width:var(--measure);font-size:16px}
.doc-grid{display:grid;grid-template-columns:minmax(0,232px) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start;padding-block:var(--sp5)}
.doc-toc{position:sticky;top:var(--sp3);font-size:14px}
.doc-toc-title{font-weight:700;margin-bottom:var(--sp1);color:var(--ink)}
.doc-toc ol{list-style:none;margin:0;padding:0;counter-reset:toc;display:grid;gap:2px}
.doc-toc a{display:block;padding:6px 0;color:var(--ink-soft);text-decoration:none;min-height:32px}
.doc-toc a:hover{color:var(--accent-deep);text-decoration:underline}
.doc-body{max-width:var(--measure)}
.doc-body section{margin-bottom:var(--sp4)}
.doc-body h2{font-size:var(--fs-h2);margin-bottom:var(--sp2)}
.doc-body p{color:var(--ink-soft)}
.doc-body ul{color:var(--ink-soft)}

/* ---- contact ---- */
.contact-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:clamp(20px,4vw,56px);align-items:start;padding-block:var(--sp5)}
.contact-form{background:var(--surface);border-radius:var(--radius-lg);padding:var(--sp3)}
.contact-form textarea{min-height:150px;resize:vertical;padding-top:10px}
.contact-form .field{margin-bottom:var(--sp2)}
.status-line{font-size:15px;margin-top:var(--sp2);min-height:1.6em;color:var(--accent-deep)}
.status-line[data-state="error"]{color:var(--warn)}
.contact-aside{background:var(--surface);border-radius:var(--radius-lg);padding:var(--sp3);font-size:15px}
.contact-aside h2{font-size:var(--fs-h3);margin-bottom:var(--sp2)}

/* ---- growth page ---- */
.grow-head{padding-block:clamp(26px,3.4vw,44px) var(--sp4);background:var(--surface)}
.grow-head h1{font-size:clamp(27px,3vw,38px);max-width:20em}
.grow-head .lede{color:var(--ink-soft);margin-top:var(--sp2);max-width:var(--measure);font-size:17px}
.grow-panel{background:var(--surface);border-radius:var(--radius-lg);padding:clamp(18px,2.4vw,28px);margin-top:calc(-1 * var(--sp4));position:relative;z-index:2}
.grow-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp2) var(--sp3);align-items:start}
.grow-form .field{margin-bottom:0}
.grow-form .span-2{grid-column:1 / -1}
.grow-submit{grid-column:1 / -1;margin-top:var(--sp1)}

/* ---- closing ---- */
.closing{background:var(--accent);color:#fff;padding-block:var(--sp5);margin-top:var(--sp5)}
.closing h2{color:#fff;font-size:var(--fs-h2)}
.closing p{color:#DCEBE8;margin-top:var(--sp2);max-width:var(--measure)}
.closing .btn-primary{background:#fff;color:var(--accent-deep);margin-top:var(--sp3)}
.closing .btn-primary:hover{background:var(--accent-tint)}

/* ---- phone ---- */
@media (max-width:1020px){
  .hero-inner{grid-template-columns:1fr}
  .hero-card{margin-bottom:var(--sp3)}
  .hero-figure{margin-top:var(--sp3);border-radius:16px 16px 0 0}
  .hero-lede{max-width:none}
  .foot-grid{grid-template-columns:1fr 1fr}
  .section-split{grid-template-columns:1fr;gap:var(--sp2)}
  .doc-grid,.contact-grid{grid-template-columns:1fr}
  .doc-toc{position:static}
  .doc-toc ol{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
  .result-blocks{grid-template-columns:1fr}
}
@media (max-width:860px){
  .site-nav{display:none}
  .phone-menu{display:block;margin-left:auto}
  .phone-menu summary{list-style:none;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid var(--line-strong);cursor:pointer;font-weight:600;font-size:15px}
  .phone-menu summary::-webkit-details-marker{display:none}
  .phone-menu summary:hover{background:var(--accent-tint);border-color:var(--accent)}
  .head-inner{gap:var(--sp2)}
  .brand-tag{display:none}
}
@media (max-width:640px){
  body{font-size:16px}
  :root{--sp5:40px;--sp6:56px}
  .hero{padding-top:var(--sp3)}
  .hero h1{font-size:28px}
  .field-3{grid-template-columns:1fr}
  .grow-form{grid-template-columns:1fr}
  .grow-panel{margin-top:0;border-radius:var(--radius-lg)}
  .result-age{font-size:21px}
  .foot-grid{grid-template-columns:1fr;gap:var(--sp3)}
  .plan-grid{grid-template-columns:1fr}
  table.data{min-width:0}
  .table-wrap{overflow-x:auto}
  .hero-figure img{aspect-ratio:4/3}
}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.001ms !important;transition-duration:.001ms !important}
}
.section-tint .section-figure{margin:var(--sp3) 0 0}
.footer-updated{margin:10px 0 0;font-size:13px;color:var(--footer-ink-soft)}
.footer-updated time{font-variant-numeric:tabular-nums}
.plan-soon{margin:14px 0 0;font-size:14px;color:var(--ink-soft);background:var(--surface);border-radius:10px;padding:10px 12px;text-align:center}
`;

import { skinStyles } from "./skin-styles";
// PageRenderer imports this named export, so every chunk of the site's sheet
// must be in it (the default is the same text for the emit script).
export const recipeStyles = baseStyles + toolStyles + pageStyles + fixStyles + skinStyles;
export default recipeStyles;
