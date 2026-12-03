import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqList, ItemList, Prose } from "./PageParts";
import type { FaqEntry, Section } from "./PageParts";

/**
 * The terms page reads as one document: a narrow column, numbered clauses in
 * the order the copy gives them, and the questions a reader asks at the end.
 */
export function TermsPage({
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

  return (
    <>
      <SiteHeader config={chrome} current={route.path} />
      <main id="main">
        <article className="container doc-flow">
          <header className="doc-flow-head">
            <h1>{content.h1}</h1>
            <Prose text={content.heroText} />
          </header>

          {sections.map((s, i) => (
            <section className="doc-clause" id={s.id} key={s.id}>
              <span className="doc-clause-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="doc-clause-body">
                <h2>{s.title}</h2>
                <Prose text={s.body} />
                {s.items && s.items.length ? <ItemList items={s.items} /> : null}
              </div>
            </section>
          ))}

          <FaqList items={faq} heading={t.faqHeading} />
        </article>
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
