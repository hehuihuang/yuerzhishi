# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-03 · While the site launches free (no domain, no Google sign-in, no payment platform), no page or chrome component may render a checkout control: no checkout marker attribute, no link to the pay checkout route, and no client-side component that fetches the auth config to decide it later. Paid tiers state "订阅这一档 · 即将开放" instead — why: The build check's free_first_entry_points finding blocked every round on exactly that marker; a "turn it on when the Worker says ready" component still ships the marker and a fetch to a state that does not exist yet. The tree is read as text, so the marker's own name in prose can trip the same scan (from run_7da652e0-3cb)

## Product decisions
- 2026-12-03 · Paid tiers today render CheckoutLink's plain note ("订阅这一档 · 即将开放", a <p class="plan-soon" data-plan>) and there is no checkout control anywhere; turning sales on means making that note an anchor to the site's own pay checkout route with the tier as its plan, carrying the QA marker — why: free_first_entry_points blocks any rendered checkout control while the site launches free; the exact markup and route are written down in the plan's owner-accounts.md, which every run reads, so nothing depends on the names living in memory. (from run_7da652e0-3cb)
- 2026-12-03 · 首页首屏是「深湖蓝绿（#0F6B62）整屏色场：左侧宋体大标题 + 一句导语 + 贴角照片，右侧一张白卡就是工具；结果在同一张卡内原位展开为『要注意/吃什么/做什么』三段 + 三条区间带（体温红圆点标数值位置）；手机上工具卡必须排在照片之前。」 — why: 访客是孩子刚满月龄那晚在手机上有交代的家长；把照片排在工具前会把工具挤出 390px 首屏，直接违反「手机首屏能看到工具」，而竞品最被诟病的是「不知道填了能得到什么」（T5）。 (from run_f6593454-975-design)

## Open issues
_(none yet)_

## Lessons
- 2026-12-03 · The free_first_entry_points scan reads the page's approved copy, not only the rendered DOM: a CTA object with action "checkout" / product / provider in content/*.json keeps the finding alive even when the page renders it — why: Two build checks kept failing on it after dist/ held zero data-shipsite-checkout attributes and zero checkout links; content/pricing.json's secondary CTA was the last checkout declaration in the tree. (from run_7da652e0-3cb)
