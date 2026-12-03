import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { GrowthBandTool } from "./GrowthBandTool";
import { CtaBand, DataTable, FaqList, ItemList, Prose, SectionHead, StepList } from "./PageParts";
import type { FaqEntry, PlainCta, Section } from "./PageParts";

const toolId = "growth-band";

export function ShengaoTizhongPage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const t = uiStringsFor(config.language);
  const chrome = config as unknown as ComponentProps<typeof SiteHeader>["config"];
  const sections = content.sections as unknown as Section[];
  const faq = (content.faq ?? []) as unknown as FaqEntry[];
  const ctas = ((content.ctas ?? []) as unknown as PlainCta[]).map((c) => ({ ...c, href: "#" + toolId }));

  // The tape is the picture the first reading section earns: a soft tape on a
  // wooden table is the thing whose number gets checked against the bands.
  const figures: Record<string, { src: string; alt: string; caption: string }> = {
    "how-to-read": { src: "/images/checkup-tape.png", alt: t.figTapeAlt, caption: t.figTapeCaption },
  };

  return (
    <>
      <SiteHeader config={chrome} current={route.path} />
      <main id="main">
        <section className="grow-hero">
          <div className="container grow-grid">
            <div className="grow-head">
              <h1>{content.h1}</h1>
            </div>
            <section className="grow-panel">
              <GrowthBandTool t={t} />
            </section>
          </div>
          <div className="container grow-lede-band">
            <div className="hero-lede grow-lede">
              <Prose text={content.heroText} />
            </div>
          </div>
        </section>

        <article className="container">
          {sections.map((s, i) => (
            <section className={i === 0 ? "section" : "section section-tint"} key={s.id} id={s.id} data-section={s.id}>
              <SectionHead title={s.title} />
              <Prose text={s.body} />
              {s.table ? <DataTable table={s.table} /> : null}
              {s.steps && s.steps.length ? <StepList steps={s.steps} /> : null}
              {s.items && s.items.length ? <ItemList items={s.items} /> : null}
              {figures[s.id] ? (
                <figure className="section-figure">
                  <img src={figures[s.id].src} alt={figures[s.id].alt} loading="lazy" />
                  <figcaption>{figures[s.id].caption}</figcaption>
                </figure>
              ) : null}
            </section>
          ))}
          <CtaBand ctas={ctas} />
          <FaqList items={faq} heading={t.faqHeading} />
          <p className="end-tool">
            <a href={"#" + toolId}>{t.growthRun}</a>
          </p>
        </article>
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
