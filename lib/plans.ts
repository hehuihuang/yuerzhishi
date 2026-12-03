// The pricing contract as code: which tiers the site sells, what checkout
// charges for each, and the tier ids the payment webhook comes back with.
// The names and the "who it suits" lines are approved copy (content/pricing.json);
// this file carries only the money and the ids.

export type Billing = "month" | "year";

export type Plan = {
  /** the tier id checkout, /api/pay/plan and the webhook carry */
  id: string;
  kind: "free" | "sub" | "one";
  monthly?: number;
  yearly?: number;
  /** the tier id of the yearly version of a monthly subscription */
  yearId?: string;
  oneTime?: number;
  popular?: boolean;
};

/** The order matches the copy's plan cards (content/pricing.json → plans.items). */
export const PLANS: Plan[] = [
  { id: "free", kind: "free" },
  { id: "pro", kind: "sub", monthly: 2.9, yearly: 29, yearId: "pro-annual", popular: true },
  { id: "family", kind: "sub", monthly: 5.9, yearly: 59, yearId: "family-annual" },
  { id: "pack", kind: "one", oneTime: 12 },
];

/** price_display.default_billing in the contract. */
export const DEFAULT_BILLING: Billing = "month";

/** What a yearly plan costs per month, the figure the card shows large. */
export function monthlyEquivalent(yearly: number): number {
  return Math.round((yearly / 12) * 100) / 100;
}

/** The share a yearly plan saves against twelve monthly payments. */
export function yearlySave(monthly: number, yearly: number): number {
  if (!monthly) return 0;
  return Math.round((1 - yearly / (monthly * 12)) * 100);
}

/**
 * Copy written before the pricing contract named its tiers ("family-monthly")
 * still points at a tier: map it to the id the contract sells.
 */
const TIER_ALIAS: Record<string, string> = {
  "family-monthly": "pro",
  "family-yearly": "pro-annual",
  "family-annual": "pro-annual",
  "multi-monthly": "family",
  "multi-yearly": "family-annual",
  "multi-annual": "family-annual",
  "bundle": "pack",
  "pack-once": "pack",
};

export function tierId(id?: string | null): string | undefined {
  if (!id) return undefined;
  return TIER_ALIAS[id] ?? id;
}

/** Every tier the site sells, for /api/pay/plan and the checkout route. */
export function sellablePlans(): Plan[] {
  return PLANS.filter((plan) => plan.kind !== "free");
}
