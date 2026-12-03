// Late fixes to the site's stylesheet: the comparison table on the pricing page,
// the phone measurements of the home's first screen, and the wrap rules for
// running text. Kept apart from the recipe so the design's own rules stay
// readable; recipe-styles.ts adds it last.

export const fixStyles = `
/* ---------- comparison table (pricing) ---------- */
table.data{width:100%;border-collapse:collapse;font-size:var(--fs-small);background:var(--surface)}
table.data thead th{background:var(--teal-tint,#E7F1EF);color:var(--ink);font-weight:600;text-align:left;
  padding:12px 14px;border-bottom:1px solid var(--line-strong);white-space:nowrap}
table.data thead th:first-child{border-top-left-radius:var(--radius);border-top-right-radius:0}
table.data tbody th{text-align:left;font-weight:600;padding:12px 14px;border-bottom:1px solid var(--line);
  background:var(--surface-2,#F4F7F5);white-space:nowrap}
table.data tbody td{padding:12px 14px;border-bottom:1px solid var(--line);color:var(--ink)}
table.data tbody td+td,table.data thead th+th{text-align:left}
table.data tbody tr:last-child th,table.data tbody tr:last-child td{border-bottom:0}
table.data tbody tr:nth-child(even) td{background:rgba(15,107,98,.04)}
table.data td .num{font-variant-numeric:tabular-nums}
.table-wrap{overflow-x:auto;border:1px solid var(--line-strong);border-radius:var(--radius);background:var(--surface)}

/* ---------- wrap ---------- */
.page-lede,.lead,p.lead{text-wrap:pretty;max-width:60ch}
h1,h2,h3{text-wrap:balance}

/* ---------- phone: the tool is the first screen ---------- */
@media (max-width:760px){
  .site-header{min-height:56px}
  .site-header .brand-name{font-size:18px}
  .hero{padding-top:12px}
  .hero-title{font-size:24px;line-height:1.28;letter-spacing:0}
  .hero-copy{gap:8px}
  .tool-card{padding:14px}
  .tool-head{margin-bottom:10px}
  .tool-head h2,.tool-head .tool-title{font-size:19px;margin-bottom:2px}
  .tool-head p,.tool-head .tool-sub{font-size:14px;line-height:1.5}
  .hero-figure{margin-top:16px}
}
.capability-actions{display:block;margin:0 0 10px}
.capability-actions .tool-submit{width:100%}

.section-tint .section-figure{margin:var(--sp3) 0 0}
.footer-updated{margin:10px 0 0;font-size:13px;color:var(--footer-ink-soft)}
.footer-updated time{font-variant-numeric:tabular-nums}
.plan-soon{margin:14px 0 0;font-size:14px;color:var(--ink-soft);background:var(--surface);border-radius:10px;padding:10px 12px;text-align:center}

/* ---------- the tool card keeps an edge on every ground ---------- */
/* On the phone the hero's accent ground is gone, so a white card on the page's
   white ground read as no box at all: its border has to show all round. */
.hero-card{border:1px solid rgba(12,59,55,.18);box-shadow:0 16px 34px -28px rgba(12,59,55,.55)}

/* ---------- the home growth block shares the hero's column line ---------- */
/* The card's own inset pushed its text 26px right of every other block and its
   tool panel 38px left of the hero card's edge; on the home the tool carries its
   own surface, so the wrapper adds no padding and the grid matches the hero. */
.home-growth .grow-card{padding:0;background:transparent;border:0;box-shadow:none}
@media (min-width:1021px){
  .home-growth .grow-grid{grid-template-columns:minmax(0,1fr) minmax(0,600px);column-gap:clamp(20px,3.4vw,52px)}
}

/* Terms document: the clause numbers hang in a gutter, so the page head and the
   questions line up with the clause text instead of the numbers. */
.doc-flow>.doc-flow-head,.doc-flow>.faq{padding-left:42px}
@media (max-width:1020px){.doc-flow>.doc-flow-head,.doc-flow>.faq{padding-left:30px}}

/* ---------- phone: faq answers read on two lines, not one word a line ---------- */
@media (max-width:520px){
  .faq-item{padding-left:10px;padding-right:10px}
  .faq-item .faq-a{font-size:14px}
}
`;
