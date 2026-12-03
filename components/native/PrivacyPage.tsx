import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqList, ItemList, Prose } from "./PageParts";
import type { FaqEntry, Section } from "./PageParts";

/**
 * The privacy page: one question per row — the short answer on the left, the
 * detail on the right — so a parent can find "does it upload my child's file"
 * without reading the whole document.
 */
export function PrivacyPage({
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
        <section className="page-hero">
          <div className="container page-hero-inner">
            <div>
              <h1>{content.h1}</h1>
              <div className="page-lede">
                <Prose text={content.heroText} />
              </div>
            </div>
            <nav className="doc-index" aria-label={content.h1}>
              <ul>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={"#" + s.id}>{s.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        <article className="container doc-rows">
          {sections.map((s) => (
            <section className="doc-row" id={s.id} key={s.id}>
              <h2 className="doc-row-title">{s.title}</h2>
              <div className="doc-row-body">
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
