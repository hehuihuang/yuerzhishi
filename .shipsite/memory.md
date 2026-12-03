# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-03 · 月龄内容里的「吃什么」任何一条都不能写毫升数；用质地、次数、食物例子写。文案承诺「不写毫升数」，验收会拿 12 个月女孩的输出去查 毫升。 — why: claim-probe 因「奶每天400到500毫升」判失败，而 PRD 与页面文案都承诺不写毫升；改回带毫升的条目会再次让这条检查失败。(from run_3e912a65-e71) (from run_3e912a65-e71)
- 2026-12-03 · While the site launches free (no domain, no Google sign-in, no payment platform), no page or chrome component may render a checkout control: no checkout marker attribute, no link to the pay checkout route, and no client-side component that fetches the auth config to decide it later. Paid tiers state "订阅这一档 · 即将开放" instead — why: The build check's free_first_entry_points finding blocked every round on exactly that marker; a "turn it on when the Worker says ready" component still ships the marker and a fetch to a state that does not exist yet. The tree is read as text, so the marker's own name in prose can trip the same scan (from run_7da652e0-3cb)

## Product decisions
- 2026-12-03 · Maker chose build: Make the built pages deliver the approved design and PRD that the build skipped, and clear every frontend blocker: 1) HOME LOOP INSIDE ONE SCREEN: on / the whol — why: All the frontend blockers are one layer: the build did not deliver what the approved plan and design already specify. The design direction (design-direction.md, variantDefaults.tool: "一张白卡包住整条闭环…结果在原位展开") and the memory entry for the home f (from run_3e912a65-e71)
- 2026-12-03 · 付费的「逐月提醒邮件」在 Worker 里实现：默认不勾的邮箱、按孩子存、按月龄进下一档的那一周发一封、一键退订；发信走 RESEND_API_KEY，密钥没加时只记意向并如实提示「提醒暂时发不出去」，绝不为这个改计划或改定价。 — why: plan S5 与 D10/D14 要求代码存在、密钥缺失时如实回答；缺密钥是站长的步骤，不是把承诺改掉的理由。(from run_3e912a65-e71) (from run_3e912a65-e71)
- 2026-12-03 · 首页首屏「答案被埋在卡片下面」是构建偏离了已批准的设计（designdirection 的 variantDefaults.tool：一张白卡包住整条闭环，结果在原位展开），不是设计没特色；下一轮若首屏仍不紧凑，先修构建，不要用 draw 重做设计。 — why: QA 截图对比：深湖蓝色场 + 白卡的外壳是对的、看起来不输竞品，但结果被渲染成了卡片下方的长页章节（result 644–1576，1440x900 上 loop 1250px），这是实现偏离而不是审美判断。(from run_3e912a65-e71) (from run_3e912a65-e71)
- 2026-12-03 · Paid tiers today render CheckoutLink's plain note ("订阅这一档 · 即将开放", a <p class="plan-soon" data-plan>) and there is no checkout control anywhere; turning sales on means making that note an anchor to the site's own pay checkout route with the tier as its plan, carrying the QA marker — why: free_first_entry_points blocks any rendered checkout control while the site launches free; the exact markup and route are written down in the plan's owner-accounts.md, which every run reads, so nothing depends on the names living in memory. (from run_7da652e0-3cb)
- 2026-12-03 · 首页首屏是「深湖蓝绿（#0F6B62）整屏色场：左侧宋体大标题 + 一句导语 + 贴角照片，右侧一张白卡就是工具；结果在同一张卡内原位展开为『要注意/吃什么/做什么』三段 + 三条区间带（体温红圆点标数值位置）；手机上工具卡必须排在照片之前。」 — why: 访客是孩子刚满月龄那晚在手机上有交代的家长；把照片排在工具前会把工具挤出 390px 首屏，直接违反「手机首屏能看到工具」，而竞品最被诟病的是「不知道填了能得到什么」（T5）。 (from run_f6593454-975-design)

## Open issues
- 2026-12-03 · /api/pay/plan 的额度必须以定价合同为准（免费版 0 张清单/0 档案、家庭版 37 张＋2 份合集＋1 个孩子、多宝版 37 张＋3 个孩子、买断 37 张＋5 次下载）；不要用改页面数字的方式去凑接口。 — why: QA 见到接口返回 免费 3 份/家庭 10/多宝 20，与定价页的 37 矛盾；页面与合同一致，错的是路由。(from run_3e912a65-e71) (from run_3e912a65-e71)

## Lessons
- 2026-12-03 · The free_first_entry_points scan reads the page's approved copy, not only the rendered DOM: a CTA object with action "checkout" / product / provider in content/*.json keeps the finding alive even when the page renders it — why: Two build checks kept failing on it after dist/ held zero data-shipsite-checkout attributes and zero checkout links; content/pricing.json's secondary CTA was the last checkout declaration in the tree. (from run_7da652e0-3cb)
