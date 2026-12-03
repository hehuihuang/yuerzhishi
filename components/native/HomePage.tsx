import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { MonthlyGuideTool } from "./MonthlyGuideTool";
import { GrowthBandTool } from "./GrowthBandTool";
import { CtaBand, DataTable, FaqList, ItemList, Prose, SectionHead, StepList } from "./PageParts";
import type { FaqEntry, PlainCta, Section } from "./PageParts";

const toolId = "monthly-guide";

type Figure = { src: string; alt: string; caption: string };

export function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const t = uiStringsFor(config.language);
  const chrome = config as unknown as ComponentProps<typeof SiteHeader>["config"];
  const sections = content.sections as unknown as Section[];
  const faq = (content.faq ?? []) as unknown as FaqEntry[];
  const ctas = ((content.ctas ?? []) as unknown as PlainCta[]).map((c, i) =>
    i === 0 ? { ...c, href: "#" + toolId, action: "anchor" } : c,
  );

  // A picture only where it shows the sentence beside it: the notebook at the
  // page that says write the numbers down, the play mat at the stages, the
  // night room at the visit. Each one breaks the run of prose it belongs to.
  const figures: Record<string, Figure> = {
    record: { src: "/images/record-notebook.png", alt: t.figRecordAlt, caption: t.figRecordCaption },
    stages: { src: "/images/stages-floor.png", alt: t.figStagesAlt, caption: t.figStagesCaption },
    visit: { src: "/images/visit-nightstand.png", alt: t.figVisitAlt, caption: t.figVisitCaption },
  };

  return (
    <>
      <SiteHeader config={chrome} current={route.path} />
      <main id="main">
        <section className="hero">
          <div className="hero-inner container">
            <div className="hero-copy">
              <h1>{content.h1}</h1>
              <p className="hero-note">{t.heroNote}</p>
            </div>
            <section className="hero-card">
              <MonthlyGuideTool t={t} />
            </section>
          </div>
        </section>

        <section className="hero-lede-band">
          <div className="container band-inner">
            <div className="hero-lede">
              <Prose text={content.heroText} />
            </div>
            <figure className="hero-figure">
              <img src="/images/measure-length.png" alt={t.heroFigureAlt} width={880} height={660} />
              <figcaption>{t.heroFigureCaption}</figcaption>
            </figure>
          </div>
        </section>

        <section className="home-growth" id="shengao" data-section="shengao">
          <div className="container">
            <div className="grow-card">
              <GrowthBandTool t={t} idPrefix="home-growth" />
            </div>
          </div>
        </section>

        <article className="container">
          {sections.map((s, i) => (
            <section className={"section" + (i % 3 === 1 ? " section-tint" : "")} key={s.id} id={s.id} data-section={s.id}>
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
            <a href={"#" + toolId}>{t.homeRun}</a>
          </p>
        </article>
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
