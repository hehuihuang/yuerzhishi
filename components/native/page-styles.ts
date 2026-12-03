// Styles for the pages designed on top of the home's system: the pricing page,
// the two documents, and the contact page. Tokens and chrome come from
// recipe-styles.ts; nothing here repeats a token.
export const pageStyles = `
.container{max-width:1200px;margin-inline:auto;padding-inline:clamp(16px,4vw,32px)}

/* ---------- inner-page head ---------- */
.page-head{padding-block:var(--sp5) var(--sp4)}
.page-head h1{font-size:var(--fs-display);max-width:22em}
.page-lede{margin-top:var(--sp3);max-width:46em;color:var(--ink-soft);font-size:18px;line-height:1.8}
.page-lede a{color:var(--accent)}
.cta-row{display:flex;flex-wrap:wrap;gap:var(--sp2);margin-top:var(--sp4)}

/* ---------- pricing ---------- */
.pricing-body{padding-bottom:var(--sp4)}
.billing-row{display:inline-flex;gap:4px;padding:4px;background:var(--surface-2);border-radius:999px}
.billing-btn{min-height:40px;padding:0 18px;border:0;border-radius:999px;background:none;color:var(--ink-soft);font-family:inherit;font-size:15px;font-weight:600;cursor:pointer}
.billing-btn:hover{color:var(--accent-deep);background:var(--surface)}
.billing-btn[aria-pressed="true"]{background:var(--surface);color:var(--accent-deep)}
.billing-btn:focus-visible{outline:3px solid #17786D;outline-offset:2px}
.plan-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--sp3)}
.plan-card{display:flex;flex-direction:column;gap:var(--sp2);background:var(--surface);border-radius:var(--radius-lg);padding:var(--sp4) var(--sp3);border:2px solid transparent}
.plan-card.is-popular{border-color:var(--accent);background:var(--accent-tint)}
.plan-name{font-size:var(--fs-h3);line-height:1.4}
.plan-badge{margin:0;font-size:var(--fs-small);font-weight:600;color:var(--accent-deep)}
.plan-price{margin:0;display:flex;align-items:baseline;gap:2px}
.plan-amount{font-family:var(--font-display);font-size:34px;font-weight:700;line-height:1.1;color:var(--ink)}
.plan-per{font-size:var(--fs-small);color:var(--muted)}
.plan-note{margin:0;font-size:var(--fs-small);color:var(--accent-deep);line-height:1.6}
.plan-body{margin:0;font-size:var(--fs-small);color:var(--ink-soft);line-height:1.75;flex:1}
.plan-cta{width:100%;margin-top:var(--sp2)}
.table-date{margin:var(--sp2) 0 0;font-size:var(--fs-small);color:var(--muted)}
.table-wrap{overflow-x:auto}

/* ---------- documents ---------- */
.doc-rows{display:grid;gap:var(--sp5);padding-bottom:var(--sp4)}
.doc-row{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:var(--sp4);align-items:start}
.doc-row-title{font-size:var(--fs-h2)}
.doc-row-body{color:var(--ink);max-width:40em}
.doc-toc{padding:var(--sp3);background:var(--surface);border-radius:var(--radius);align-self:start}
.doc-toc ul{list-style:none;margin:0;padding:0}
.doc-toc li{margin-bottom:8px}
.doc-toc a{color:var(--ink-soft);font-size:15px;text-decoration:none;display:inline-flex;align-items:center;min-height:28px}
.doc-toc a:hover{color:var(--accent-deep);text-decoration:underline}
.read-col{max-width:40em}
.read-col-wide{max-width:46em}
.doc-flow{display:grid;gap:var(--sp4);padding-bottom:var(--sp4)}
.doc-flow h2{font-size:var(--fs-h2);display:flex;gap:10px;align-items:baseline}
.doc-num{font-family:var(--font-body);font-size:var(--fs-small);color:var(--accent);font-weight:700}

/* ---------- contact ---------- */
.contact-grid{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--sp4);align-items:start}
.contact-form{background:var(--surface);border-radius:var(--radius-lg);padding:var(--sp4)}
.field{display:block;margin-bottom:var(--sp3)}
.field-label{display:block;font-weight:600;margin-bottom:6px;font-size:15px}
.field input,.field textarea{width:100%;min-height:48px;padding:12px 14px;border:1.5px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--surface);color:var(--ink);font-family:inherit;font-size:16px;line-height:1.6}
.field textarea{min-height:170px;resize:vertical}
.field input:hover,.field textarea:hover{border-color:var(--accent)}
.field input:focus-visible,.field textarea:focus-visible{border-color:var(--accent);outline:3px solid var(--accent-tint-2);outline-offset:1px}
.contact-submit{width:100%}
.status-line{margin:var(--sp3) 0 0;font-size:var(--fs-small);color:var(--ink-soft);min-height:1.6em}
.status-line[data-state="ok"]{color:var(--accent-deep)}
.status-line[data-state="error"]{color:var(--warn)}
.contact-aside{display:grid;gap:var(--sp3)}
.aside-block{background:var(--surface);border-radius:var(--radius);padding:var(--sp3) var(--sp4)}
.aside-block h2{font-size:var(--fs-h3);margin-bottom:var(--sp1)}
.aside-block p,.aside-block li{font-size:15px;color:var(--ink-soft);line-height:1.75}

@media (max-width:1040px){
  .plan-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:900px){
  .doc-row{grid-template-columns:1fr;gap:var(--sp2)}
  .contact-grid{grid-template-columns:1fr}
  .page-head{padding-block:var(--sp4) var(--sp3)}
}
@media (max-width:560px){
  .plan-grid{grid-template-columns:1fr}
  .page-lede{font-size:17px}
  .plan-amount{font-size:30px}
}
@media (prefers-reduced-motion:reduce){
  *{transition-duration:.001ms !important;animation-duration:.001ms !important}
}

.section-tint .section-figure{margin:var(--sp3) 0 0}
.footer-updated{margin:10px 0 0;font-size:13px;color:var(--footer-ink-soft)}
.footer-updated time{font-variant-numeric:tabular-nums}
.plan-soon{margin:14px 0 0;font-size:14px;color:var(--ink-soft);background:var(--surface);border-radius:10px;padding:10px 12px;text-align:center}
.page-hero .cta-row .hero-plan-soon{margin:0;align-self:center;text-align:left}
`;
