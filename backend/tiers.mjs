// The pricing contract as code, shared by the pages (lib/plans.ts imports the
// same JSON) and by the Worker's /api/pay/plan. One source, so a price the page
// prints and a price checkout charges cannot drift.

import tiers from "../lib/plans.json" with { type: "json" };

export default tiers;
export const TIERS = tiers.tiers;
export const byId = (id) => TIERS.find((tier) => tier.id === id) || null;
