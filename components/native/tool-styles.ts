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

/* ---- one white card holds the whole loop: headline above, answer in place ---- */
.hero{padding-top:12px}
.hero h1{font-size:clamp(24px,2.3vw,34px);line-height:1.24;max-width:none}
.hero-note{margin:8px 0 0;color:#E6F1EF;font-size:15px;line-height:1.6;max-width:24em}
.hero-card{margin-bottom:0}
.tool-compact .tool-head{margin-bottom:6px;display:block}
.tool-compact .tool-title{font-size:18px;margin:0;line-height:1.35}
.tool-compact .tool-sub{margin:2px 0 0;font-size:13px;line-height:1.5;color:var(--ink-soft)}
.tool-compact .tool-form{margin-top:10px;gap:6px}
.tool-compact .field-row{gap:8px}
.tool-compact .field-label{font-size:13px;margin-bottom:3px}
.tool-compact .input,.tool-compact .select{min-height:42px;padding:8px 10px;font-size:15px}
.tool-compact .field-hint{margin:0;font-size:12px;line-height:1.4;color:var(--muted)}
.tool-more{margin:0;font-size:13px;color:var(--accent-deep)}
.tool-more summary{cursor:pointer;padding:4px 0;font-weight:600;list-style-position:inside}
.tool-more-fields{margin-top:6px;gap:8px}
.tool-compact .capability-actions{display:flex;gap:8px;margin-top:2px}
.tool-compact .capability-actions .btn{min-height:44px}
.tool-compact .capability-actions .btn-primary{flex:1 1 60%}
.tool-compact .tool-privacy{margin:0;font-size:12px;line-height:1.5}
.tool-compact .result{margin-top:8px;padding-top:8px}
.tool-compact .result-head{gap:4px 10px;align-items:center;justify-content:space-between}
.tool-compact .result-age{font-size:19px;display:flex;align-items:baseline;gap:4px}
.tool-compact .result-age strong{font-size:26px;font-variant-numeric:tabular-nums}
.tool-compact .result-badge{background:var(--accent-tint);color:var(--accent-deep);border-radius:999px;padding:2px 8px;font-size:12px;font-weight:600}
.tool-compact .result-meta{font-size:12px}
.tool-compact .result-actions{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
.tool-compact .result-actions .btn{min-height:30px;padding:0 9px;font-size:12.5px}
.tool-compact .result-head{padding-bottom:2px}
.tool-compact .result-age strong{font-size:22px}
.tool-compact .result-blocks{gap:8px}
.tool-compact .result-blocks h3,.tool-compact .result-block-title{font-size:12.5px;margin:0 0 3px}
.tool-compact .result-blocks li{font-size:12.5px;line-height:1.42}
.tool-compact .result-source,.tool-compact .source-line{font-size:10.5px;margin-top:2px;line-height:1.35}
.tool-compact .red-flags{padding:5px 8px;margin-top:6px}
.tool-compact .red-flags h3,.tool-compact .red-flag-title{font-size:12.5px;margin:0 0 2px}
.tool-compact .red-flag-list{gap:0 10px;line-height:1.35}
.tool-compact .red-flag-list li,.tool-compact .red-flag-text{font-size:12px}
.tool-compact .red-flag-note{font-size:11px;line-height:1.3;margin-top:3px}
.tool-compact .bands{margin-top:8px;padding-top:6px}
.tool-compact .bands-title{font-size:12.5px;margin:0 0 2px}
.tool-compact .bands-track,.tool-compact .band-track{height:8px}
.tool-compact .band-scale{font-size:9.5px;margin-top:1px}
.tool-compact .band-head{font-size:11.5px}
.tool-compact .remind{margin-top:6px;padding-top:5px}
.tool-compact .print-btn{background:var(--surface);border-color:var(--line-strong)}
.tool-compact .result-blocks{margin-top:8px;gap:10px}
.tool-compact .result-block h3{font-size:13px;margin:0 0 3px;color:var(--accent-deep);font-weight:700;font-family:inherit}
.tool-compact .result-block ul{margin:0;padding-left:1em;font-size:13px;line-height:1.5}
.tool-compact .result-block li{margin-bottom:3px}
.tool-compact .block-source{margin:3px 0 0;font-size:11px;line-height:1.45;color:var(--muted)}
.tool-compact .block-source a{color:var(--accent-deep)}
.tool-compact .bands{margin-top:8px;gap:4px}
.tool-compact .bands-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.tool-compact .bands-title{font-size:13px;margin:0 0 2px}
.tool-compact .band{gap:2px}
.tool-compact .band-head{font-size:12px;flex-wrap:wrap;gap:0 4px}
.tool-compact .band-track{height:10px;margin:3px 0 2px}
.tool-compact .band-dot{width:14px;height:14px;border-width:2px}
.tool-compact .band-scale{font-size:10px;gap:2px}
.tool-compact .remind{margin-top:8px;padding-top:6px;border-top:1px dashed var(--line);font-size:13px}
.tool-compact .remind-toggle{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--ink-soft)}
.tool-compact .remind-toggle input{width:16px;height:16px;accent-color:var(--accent)}
.tool-compact .remind-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px}
.tool-compact .remind-row .input{min-height:38px;max-width:220px;font-size:14px}
.tool-compact .remind-row .btn{min-height:38px;font-size:13px}
.tool-compact .remind-note{font-size:12px;color:var(--muted)}
.tool-compact .remind-msg{margin:4px 0 0;font-size:12px;color:var(--accent-deep)}
.result-empty{margin:10px 0 0;font-size:13px;color:var(--muted)}
.result-note{margin:10px 0 0;font-size:13px;line-height:1.55;color:var(--ink-soft)}
.print-head{display:none}
.home-growth{padding-block:var(--sp4) 0}
.grow-card{background:var(--surface);border-radius:var(--radius-lg);padding:clamp(18px,2vw,26px)}
@media (max-width:760px){
  .tool-compact .result-blocks{grid-template-columns:1fr;gap:8px}
  .tool-compact .field-row{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
  .tool-compact .field-hint{font-size:11px}
  .tool-compact .result-actions{margin-left:0;gap:4px}
  .tool-compact .result-actions .btn{min-height:32px;padding:0 8px;font-size:12px}
  .tool-compact .result-block li{margin-bottom:2px;font-size:12.5px;line-height:1.45}
  .tool-compact .block-source{font-size:10.5px;margin-top:2px}
  .tool-compact .remind{margin-top:6px}
  .hero h1{font-size:clamp(21px,5.6vw,26px)}
  .hero-note{font-size:14px}
}
.tool-compact .red-flags{margin-top:6px;padding:6px 10px;border:1px solid color-mix(in srgb,var(--accent) 34%,#ffffff);border-left:4px solid var(--accent);border-radius:10px;background:color-mix(in srgb,var(--accent) 6%,#ffffff)}
.tool-compact .red-flags h3{font-size:12.5px;margin:0 0 2px;color:var(--accent-deep);font-weight:700;font-family:inherit;letter-spacing:.01em}
.tool-compact .red-flag-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px;row-gap:0;margin:0;padding:0;list-style:none;font-size:12.5px;line-height:1.38}
.tool-compact .red-flag-list li{margin:0;min-width:0}
@media (max-width:560px){.tool-compact .red-flag-list{grid-template-columns:1fr}}
.tool-compact .red-flag-domain{color:var(--accent-deep);font-weight:700}
.tool-compact .red-flag-note{margin:3px 0 0;font-size:11.5px;line-height:1.35;color:var(--ink-soft,#43524f)}
@media print{
  .tool-compact .red-flags{break-inside:avoid;border-color:color-mix(in srgb,var(--accent) 45%,#ffffff)}
  .site-header,.site-footer,.hero-copy,.tool-head,.tool-form,.result-actions,.remind,.result-empty,.result-note,.home-growth,.section,.end-tool,.faq-list,.cta-band{display:none!important}
  .hero{background:#fff;color:#000;padding:0}
  .hero-inner{display:block}
  .hero-card{border:1px solid #cfe3df;box-shadow:0 8px 24px rgba(9,60,54,.10);padding:0;margin:0}
  .result{border-top:0;margin:0;padding:0}
  .print-head{display:block;font-size:12px;margin:0 0 8px;color:#333}
  .band-track{display:none}
  .tool-compact .result-blocks{grid-template-columns:repeat(3,minmax(0,1fr))}
}
`;
