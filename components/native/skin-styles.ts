// The inner pages' finish: the quiet brand band that opens a page, the two
// documents, the contact card and the plan grid. It loads last, so it also
// settles the phone order of the home's first screen (headline, tool, lede,
// photo) where the tool must stay above the fold.

export const skinStyles = `
/* ---------- inner-page hero band: a tone step of the brand, not a wash ---------- */
.page-hero{padding-block:clamp(22px,3vw,36px) clamp(18px,2.6vw,28px);background:#F1F7F5}
.page-hero-inner{display:grid;gap:var(--sp2)}
.page-hero h1{font-family:var(--font-display);font-size:clamp(26px,3vw,38px);line-height:1.24;letter-spacing:-0.01em;margin:0;max-width:22em;color:#12211F}
.page-hero .page-lede{margin:0;max-width:36em;font-size:17px;line-height:1.75;color:#3A4B48}
.page-hero .cta-row{margin-top:var(--sp2)}
.page-hero .page-meta,.page-hero .table-date{margin:0;font-size:13px;color:#546663}

/* the growth page opens with the same band, a touch warmer */
.grow-hero{padding-block:clamp(22px,3vw,34px) clamp(14px,2vw,22px);background:#F1F7F5}
.grow-hero h1{font-family:var(--font-display);font-size:clamp(25px,2.8vw,34px);line-height:1.24;margin:0 0 10px;color:#12211F}
.grow-hero p{margin:0;max-width:36em;font-size:16px;line-height:1.75;color:#3A4B48}

/* ---------- documents: an index, then numbered clauses in one reading column ---------- */
.doc-index{display:flex;flex-wrap:wrap;gap:8px 10px;margin:0;padding:0;list-style:none}
.doc-index a{display:inline-flex;align-items:center;min-height:34px;padding:0 14px;border-radius:999px;background:#FFFFFF;color:#0F6B62;font-size:14px;text-decoration:none}
.doc-index a:hover,.doc-index a:focus-visible{background:#DDEDE9;text-decoration:underline;outline:none}
.doc-index a:focus-visible{box-shadow:0 0 0 2px #0F6B62 inset}

.doc-flow-head{margin:0 0 var(--sp3);max-width:38em}
.doc-flow-head h2{font-family:var(--font-display);font-size:clamp(22px,2.2vw,28px);line-height:1.3;margin:0 0 10px}
.doc-flow-head p{margin:0;font-size:16px;line-height:1.8;color:#3A4B48}
.doc-flow{max-width:820px}
.doc-clause{display:grid;grid-template-columns:30px minmax(0,1fr);column-gap:var(--sp2);padding-block:var(--sp3)}
.doc-clause:first-of-type{padding-top:var(--sp2)}
.doc-clause-num{font-family:var(--font-body);font-variant-numeric:tabular-nums;font-size:13px;line-height:1.9;color:#546663}
.doc-clause-body{min-width:0}
.doc-clause h3{font-family:var(--font-display);font-size:18px;line-height:1.45;margin:0 0 6px}
.doc-clause p{margin:0 0 8px;font-size:16px;line-height:1.85;color:#2C3B39}
.doc-clause p:last-child{margin-bottom:0}

/* ---------- contact: the form is the page's one object ---------- */
.contact-card{background:#FFFFFF;border-radius:var(--radius-lg);padding:clamp(20px,2.6vw,30px);margin:0}
.contact-card-title{font-family:var(--font-display);font-size:21px;line-height:1.35;margin:0 0 var(--sp3)}
.contact-block{padding-block:var(--sp3)}
.contact-block:first-of-type{padding-top:0}
.contact-block h3{font-family:var(--font-display);font-size:17px;margin:0 0 6px}
.contact-block p{margin:0;font-size:15.5px;line-height:1.8;color:#3A4B48}

/* ---------- pricing: the plan grid and its one free column ---------- */
.plan-section{margin-top:var(--sp4)}
.plans-shell{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp3);align-items:start}
.plan-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:6px}
.plan-free{font-size:13px;color:#546663}

/* ---------- small parts shared by the tools ---------- */
.step{display:grid;grid-template-columns:26px minmax(0,1fr);column-gap:10px;align-items:start}
.result-title{font-family:var(--font-display);font-size:19px;line-height:1.4;margin:0 0 10px}
.field-hint{margin:6px 0 0;font-size:13px;line-height:1.6;color:#546663}

@media (max-width:1020px){
  /* the tool card comes before the photo, and the lede follows the tool so the
     first field sits in the upper half of a 390x844 screen */
  .hero-inner{display:flex;flex-direction:column;gap:var(--sp3)}
  .hero-card{margin:0}
  .hero-lede{margin:0;max-width:none}
  .hero-figure{margin:var(--sp3) 0 0}
  .page-hero{padding-block:18px 16px}
  .page-hero h1{font-size:24px}
  .page-hero .page-lede{font-size:15.5px}
  .doc-clause{grid-template-columns:22px minmax(0,1fr);column-gap:8px}
  .plans-shell{grid-template-columns:1fr}
}

/* the growth page's own first screen: headline, tool, then the lede below the
   tool on a phone; two columns on a desktop with the lede under the headline */
.grow-grid{display:flex;flex-direction:column;gap:var(--sp3)}
.grow-head h1{margin:0}
.grow-lede{margin:0;color:#33443F}
@media (min-width:900px){
  .grow-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,620px);grid-template-areas:"head panel" "lede panel";column-gap:clamp(24px,3vw,48px);align-items:start}
  .grow-head{grid-area:head}
  .grow-panel{grid-area:panel}
  .grow-lede{grid-area:lede}
}
.billing-row .billing-btn{min-height:44px;min-width:78px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center}

/* HOME HERO v2: headline and one short line at the left, the tool card at the
   right; the lead paragraph and the taped photo sit under the tool so the
   first screen belongs to the tool. */
.hero-note{margin-top:var(--sp3);color:#E4F1EE;font-size:17px;line-height:1.7;max-width:26em}
.hero-lede-band{background:var(--surface,#fff);border-block:1px solid rgba(15,107,98,.10)}
.hero-lede-band .band-inner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:clamp(20px,3vw,48px);align-items:center;padding-block:clamp(22px,3vw,40px)}
.hero-lede-band .hero-lede,.hero-lede-band .hero-lede p{color:var(--ink-soft)}
.hero-lede-band .hero-lede{max-width:34em;margin:0}
.hero-lede-band .hero-figure{margin:0}
.grow-lede-band .hero-lede,.grow-lede-band .hero-lede p{color:var(--ink-soft)}
.section-figure{margin:var(--sp4) 0 0;max-width:760px}
.section-figure img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;display:block;border-radius:18px}
.section-figure figcaption{margin-top:8px;color:var(--ink-soft);font-size:var(--fs-small);line-height:1.6}
@media (prefers-reduced-motion:no-preference){.section-figure img{transition:opacity .2s}}
@media (max-width:900px){
  .hero-lede-band .band-inner{grid-template-columns:1fr}
  .hero-lede-band .hero-figure{margin-top:var(--sp2)}
}

/* the contact page closes on what the site cannot help with, as its own band,
   so the page does not end under the form */
.contact-band{background:#EDF5F3;padding-block:clamp(36px,5vw,64px)}
.contact-band-inner{max-width:var(--measure)}
.contact-band h2{margin:0 0 var(--sp2);font-size:22px;color:var(--ink)}
.contact-aside{display:grid;gap:var(--sp5);align-content:start}
@media (max-width:760px){.contact-band h2{font-size:20px}}


/* ---------- pricing: the popular marker sits on the price row, not above it ---------- */
.plan-price-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 var(--sp3)}
.plan-price-row .plan-price{margin:0}
.plan-price-row .plan-cny{font-size:1rem;font-weight:600;color:var(--muted);white-space:nowrap}
.plan-badge{display:inline-block;padding:4px 11px;border-radius:999px;background:var(--accent);color:#fff;font-size:13px;font-weight:600;line-height:1.4}
.plan-head{gap:10px}

.section-tint .section-figure{margin:var(--sp3) 0 0}
.footer-updated{margin:10px 0 0;font-size:13px;color:var(--footer-ink-soft)}
.footer-updated time{font-variant-numeric:tabular-nums}
.plan-soon{margin:14px 0 0;font-size:14px;color:var(--ink-soft);background:var(--surface);border-radius:10px;padding:10px 12px;text-align:center}
`;
