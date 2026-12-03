// Second half of the site's stylesheet: tool cards and their result, the
// pricing tiers, legal documents, the contact form, and the responsive rule
// that puts the tool card before the photo on a phone.
export const toolStyles = `
.tool{background:transparent;border:0;border-radius:0;padding:0}
.tool-form{display:grid;gap:var(--sp2);margin-top:var(--sp3)}
.field-row{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:var(--sp2)}
.field-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp2)}
.tool-privacy{margin:0;font-size:var(--fs-small);line-height:1.55;color:var(--ink-soft)}
.result-days{font-size:var(--fs-small);color:var(--ink-soft);font-variant-numeric:tabular-nums}
.bands-title{margin:0 0 var(--sp2);font-size:var(--fs-h3);color:var(--ink)}
.band-caption{margin:var(--sp2) 0 0;max-width:62ch;font-size:var(--fs-small);line-height:1.55;color:var(--ink-soft)}
.result-reset{margin-top:var(--sp3)}
.input,.select,textarea.input{width:100%;min-height:44px;border:1px solid var(--line-strong);border-radius:var(--radius-sm);background:var(--surface);color:var(--ink);padding:9px 12px;font-family:inherit;font-size:var(--fs-body)}
textarea.input{min-height:150px;line-height:1.6;resize:vertical}
.input:focus-visible,.select:focus-visible,.btn:focus-visible,a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 20px;border-radius:var(--radius);border:1px solid transparent;font-family:inherit;font-size:var(--fs-body);font-weight:600;text-decoration:none;cursor:pointer}
.btn-primary{background:var(--accent);color:var(--accent-ink)}
.btn-primary:hover{background:var(--accent-deep)}
.btn-primary:active{background:var(--accent-press);transform:translateY(1px)}
.btn-primary[aria-disabled="true"]{background:var(--accent);color:var(--accent-ink);opacity:.62;cursor:not-allowed}
.btn-quiet{background:transparent;color:var(--accent-deep);border-color:var(--line-strong)}
.btn-quiet:hover{background:var(--accent-tint);border-color:var(--accent)}
.btn-link{background:none;border:0;padding:6px 2px;min-height:28px;color:var(--accent-deep);text-decoration:underline;text-underline-offset:3px;font-family:inherit;font-size:var(--fs-small);cursor:pointer}
.end-tool{margin:var(--sp5) 0 0;text-align:center}
.end-tool a{color:var(--accent-deep);font-weight:700;text-decoration:underline;text-underline-offset:4px;font-size:var(--fs-h3)}
.faq-list{margin:0;display:grid;gap:var(--sp3)}
.info-list{list-style:none;margin:0;padding:0;display:grid;gap:var(--sp3)}
.info-list li{display:grid;gap:4px;padding-left:14px;border-left:3px solid var(--accent-tint-2)}
.info-list-title{font-weight:700;color:var(--ink)}
.info-list-body{color:var(--ink-soft);line-height:1.7}
.page-head{max-width:var(--measure);margin:0 auto}
.legal-body{display:grid;gap:var(--sp4);max-width:var(--measure)}
.legal-body h2{font-size:var(--fs-h2)}
.contact-form{display:grid;gap:var(--sp2);max-width:620px}
.contact-form .btn{justify-self:start}
.billing-row{display:inline-flex;gap:4px;padding:4px;margin:var(--sp3) 0 0;background:var(--surface-2);border:1px solid var(--line);border-radius:999px}
.billing-row button{min-height:44px;min-width:78px;padding:0 20px;border:0;border-radius:999px;background:transparent;color:var(--ink-soft);font-family:inherit;font-size:var(--fs-small);font-weight:600;cursor:pointer}
.billing-row button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.plan-cta{width:100%;margin-top:var(--sp3)}
.plan-note{margin:var(--sp2) 0 0;font-size:var(--fs-small);color:var(--ink-soft)}
@media (min-width:761px){
  .hero-inner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,600px);gap:var(--sp3) var(--sp4);align-items:start}
  .hero-inner .hero-lede{margin:0}
  .hero-inner .hero-figure{margin:0}
}
@media (max-width:760px){
  .hero-inner{display:flex;flex-direction:column;gap:var(--sp3)}
  .hero-lede{margin:0}
  .hero-figure{margin:0}
  .field-row,.field-3{grid-template-columns:1fr}
  .result-blocks{grid-template-columns:1fr}
  .plan-grid{grid-template-columns:1fr}
  .table-wrap table,.table-wrap thead,.table-wrap tbody,.table-wrap tr,.table-wrap td,.table-wrap th{display:block;width:100%}
  .table-wrap thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .table-wrap tr{padding:10px 0;border-bottom:1px solid var(--line)}
  .table-wrap td{border:0;padding:2px 0;display:grid;grid-template-columns:7.5em minmax(0,1fr);gap:8px}
  .table-wrap td::before{content:attr(data-label);color:var(--ink-soft);font-size:var(--fs-small)}
}
@media (prefers-reduced-motion:reduce){
  .result-enter{animation:none}
  .btn-primary:active{transform:none}
}

/* PHONE-HERO-FINAL: the DOM order is the phone order — headline, tool, lede,
   photo — so the first field of the tool sits in the upper half of the screen */
@media (max-width:760px){
  .hero-inner{display:flex;flex-direction:column;gap:16px}
  .hero-copy{gap:8px}
  .hero-card{margin:0}
  .hero-lede{margin:0;max-width:none}
  .hero-figure{margin:16px 0 0}
}

.section-tint .section-figure{margin:var(--sp3) 0 0}
.footer-updated{margin:10px 0 0;font-size:13px;color:var(--footer-ink-soft)}
.footer-updated time{font-variant-numeric:tabular-nums}
.plan-soon{margin:14px 0 0;font-size:14px;color:var(--ink-soft);background:var(--surface);border-radius:10px;padding:10px 12px;text-align:center}
`;
