"use client";

import { InlineText } from "./RichText";
import { CheckoutLink } from "./PageParts";
import { useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";
import {
  DEFAULT_BILLING,
  monthlyEquivalent,
  PLANS,
  yearlySave,
  type Billing,
} from "@/lib/plans";

type PlanItem = { title: string; body?: string };

// The RMB figures the pricing contract prints beside the dollar price
// (pricing.md mon-impl-1: 家庭版 $2.90 标 ¥21，多宝版 $5.90 标 ¥42；年付按同一汇率
// 写明人民币总额：$29 ≈ ¥209，$59 ≈ ¥425).
const CNY: Record<string, { month: number; year: number }> = {
  pro: { month: 21, year: 209 },
  family: { month: 42, year: 425 },
};

/**
 * The four plan cards and the billing switch above them. The figure a card
 * shows large is what the buyer pays today: the monthly amount, or the yearly
 * plan's monthly equivalent with the sum charged and the saving beside it.
 */
export function PricingPlans({
  items,
  language,
  freeCta,
}: {
  items: PlanItem[];
  language: string;
  freeCta: string;
}) {
  const t = uiStringsFor(language);
  const [billing, setBilling] = useState<Billing>(DEFAULT_BILLING);
  const yearly = billing === "year";

  // Each tier's note says which tier and period it is and what opening it will
  // bring, so the four cards do not repeat one identical line.
  const soonFor = (planId: string) => {
    switch (planId) {
      case "pro":
        return "家庭版按月，开放后在这里开通，现在免费版照常读";
      case "pro-annual":
        return "家庭版按年，开放后在这里开通：一年 $29，不用每月回来续一次";
      case "family":
        return "多宝版按月，开放后在这里开通，3 个宝宝各一份清单";
      case "family-annual":
        return "多宝版按年，开放后在这里开通：一年 $59，宝宝加到 3 个也不加价";
      default:
        return "合集买断，开放后在这里购买，365 天内可下载 5 次";
    }
  };

  return (
    <div className="plans-shell">
      <div className="billing-row" role="group" aria-label={t.billingLabel}>
        <button
          type="button"
          className="billing-btn"
          aria-pressed={!yearly}
          onClick={() => setBilling("month")}
        >
          {t.billingMonthly}
        </button>
        <button
          type="button"
          className="billing-btn"
          aria-pressed={yearly}
          onClick={() => setBilling("year")}
        >
          {t.billingYearly}
        </button>
      </div>

      <ul className="plan-grid">
        {PLANS.map((plan, i) => {
          const item = items[i] ?? { title: "" };
          const sub = plan.kind === "sub";
          const showYear = yearly && sub;
          const cny = CNY[plan.id];
          const amount = sub
            ? showYear
              ? monthlyEquivalent(plan.yearly ?? 0)
              : (plan.monthly ?? 0)
            : (plan.oneTime ?? 0);

          return (
            <li
              key={plan.id}
              className={"plan-card" + (plan.popular ? " is-popular" : "")}
              data-plan={plan.id}
            >
              <h3 className="plan-name">{item.title}</h3>

              <div className="plan-price-row">
                <p className="plan-price">
                  {plan.kind === "free" ? (
                    <span className="plan-free">{t.planFreePrice}</span>
                  ) : (
                    <>
                      <span className="plan-amount">${amount.toFixed(2)}</span>
                      <span className="plan-per">
                        {sub ? t.monthlyUnit : t.oneTimeLabel}
                      </span>
                      {cny ? (
                        <span className="plan-cny">
                          {showYear ? `（按年约 ¥${cny.year}）` : `（约 ¥${cny.month}）`}
                        </span>
                      ) : null}
                    </>
                  )}
                </p>
                {plan.popular ? <span className="plan-badge">{t.planPopular}</span> : null}
              </div>

              {showYear && sub ? (
                <p className="plan-note">
                  {t.yearlyBilled.replace("{amount}", "$" + String(plan.yearly))}
                  {"，"}
                  {t.saveLabel.replace(
                    "{percent}",
                    String(yearlySave(plan.monthly ?? 0, plan.yearly ?? 0)),
                  )}
                </p>
              ) : null}

              {item.body ? <p className="plan-body"><InlineText text={item.body} /></p> : null}

              {plan.kind === "free" ? (
                <a className="btn btn-secondary plan-cta" href="/">
                  {freeCta}
                </a>
              ) : sub ? (
                <div className="plan-actions">
                  <CheckoutLink
                    product={plan.id}
                    label={t.planSubscribe}
                    pendingLabel={soonFor(plan.id)}
                  />
                  <div style={{ display: yearly ? undefined : "none" }}>
                    <CheckoutLink
                      product={(plan as { yearId?: string }).yearId ?? plan.id + "-annual"}
                      label={t.planSubscribe}
                      pendingLabel={soonFor((plan as { yearId?: string }).yearId ?? plan.id + "-annual")}
                    />
                  </div>
                </div>
              ) : (
                <CheckoutLink
                  product={plan.id}
                  label={t.planBuyOnce}
                  pendingLabel={soonFor(plan.id)}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
