import type { ComponentProps } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { ContactForm } from "./ContactForm";
import { ItemList, Prose, SectionHead, type Section } from "./PageParts";

/**
 * The contact page: the form where the eye lands, with what to send beside it,
 * and the one thing this site cannot help with closing the page as its own
 * band (a visitor should not wait on an inbox when the child needs a doctor).
 */
export function ContactPage({
  route,
  content,
  config,
}: {
  route: Route;
  content: PageContent;
  config: SiteConfig;
}) {
  const chrome = config as unknown as ComponentProps<typeof SiteHeader>["config"];
  const sections = content.sections as unknown as Section[];
  const closing = sections.length > 1 ? sections[sections.length - 1] : null;
  const beside = closing ? sections.slice(0, -1) : sections;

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
          </div>
        </section>

        <section className="contact-body">
          <div className="container contact-grid">
            <div className="contact-card">
              <ContactForm language={config.language} />
            </div>
            <article className="contact-aside">
              {beside.map((s) => (
                <section className="contact-block" id={s.id} data-section={s.id} key={s.id}>
                  <SectionHead title={s.title} />
                  <Prose text={s.body} />
                  <ItemList items={s.items} />
                </section>
              ))}
            </article>
          </div>
        </section>

        {closing ? (
          <section className="contact-band" id={closing.id} data-section={closing.id}>
            <div className="container contact-band-inner">
              <SectionHead title={closing.title} />
              <Prose text={closing.body} />
              <ItemList items={closing.items} />
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
