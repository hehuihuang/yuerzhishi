import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { DataTable, FaqList, ItemList, Prose, SectionHead } from "./PageParts";
import type { FaqEntry, PlainCta, Section } from "./PageParts";
import { PricingPlans } from "./PricingPlans";

/**
 * The pricing page: what the free reading gives, the four plans side by side
 * with the billing switch, one comparison table, then the questions buyers ask.
 *
 * The site launches free first: the owner's sign-in and payment platform are
 * not connected, so no plan is for sale yet. Each plan states its price and
 * that it opens later, and the hero's plan call to action — which has no
 * destination of its own today — states the same instead of acting as a
 * button. The markup a selling site puts on that call to action is in
 * .shipsite/plan/owner-accounts.md.
 */
export function PricingPage({
  route,
  content,
  config,
}: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  const t = uiStringsFor(config.language);
  const chrome = config as unknown as ComponentProps<typeof SiteHeader>["config"];
  const sections = content.sections as unknown as Section[];
  const faq = (content.faq ?? []) as unknown as FaqEntry[];
  const ctas = (content.ctas ?? []) as unknown as PlainCta[];
  const primary = ctas[0];
  const secondary = ctas[1];
  const checked =
    (content as unknown as { lastCheckedAt?: string }).lastCheckedAt ??
    (sections.find((s) => (s as unknown as { lastCheckedAt?: string }).lastCheckedAt) as
      | { lastCheckedAt?: string }
      | undefined)?.lastCheckedAt;

  return (
    <>
      <SiteHeader config={chrome} current={route.path} />
      <main id="main">
        <section className="page-hero">
          <div className="container page-hero-inner">
            <div>
              <h1>{content.h1}</h1>
              <div className="page-lede">
                <Prose text={content.heroText} />
              </div>
            </div>
            <div className="cta-row">
              <a className="btn btn-primary" href={primary?.href ?? "/"}>
                {primary?.label ?? t.homeLink}
              </a>
              {secondary ? (
                secondary.href && secondary.href !== route.path ? (
                  <a className="btn btn-secondary" href={secondary.href}>
                    {secondary.label}
                  </a>
                ) : (
                  <p className="plan-soon hero-plan-soon">
                    {secondary.label}
                    {" · "}
                    {t.planComingSoon}
                  </p>
                )
              ) : null}
            </div>
          </div>
        </section>

        <div className="container">
          {sections.map((s) => {
            if (s.id === "plans") {
              return (
                <section className="section plan-section" key={s.id} id={s.id} data-section={s.id}>
                  <SectionHead title={s.title} />
                  <Prose text={s.body} />
                  <PricingPlans
                    items={(s.items ?? []) as { title: string; body?: string }[]}
                    language={config.language ?? "zh"}
                    freeCta={primary?.label ?? t.homeLink}
                  />
                </section>
              );
            }
            return (
              <section className="section" key={s.id} id={s.id} data-section={s.id}>
                <SectionHead title={s.title} />
                <Prose text={s.body} />
                {s.table ? (
                  <>
                    <DataTable table={s.table} />
                    {s.id === "compare" && checked ? (
                      <p className="table-date">
                        <time dateTime={checked}>{checked}</time>
                      </p>
                    ) : null}
                  </>
                ) : null}
                {s.items && s.items.length ? <ItemList items={s.items} /> : null}
                {s.id === "trust" && checked ? (
                  <p className="table-date">
                    <time dateTime={checked}>{checked}</time>
                  </p>
                ) : null}
              </section>
            );
          })}

          <FaqList items={faq} heading={t.faqHeading} />
        </div>
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
