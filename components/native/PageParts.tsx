import Link from "next/link";
import { tierId } from "@/lib/plans";
import { InlineText } from "./RichText";

// The shapes the approved copy uses. Sections are rendered from
// content.<page>.sections in the array's own order; these helpers only decide
// how a shape (items, steps, a table, prose) is drawn on this site.
export type SectionItem = { title?: string; body?: string };
export type SectionStep = { title?: string; body?: string };
export type SectionRow = { cells?: string[]; status?: string; recordKey?: string };
export type SectionTable = {
  columns?: string[];
  rows?: SectionRow[];
  caption?: string;
  note?: string;
};
export type Section = {
  id: string;
  title?: string;
  body?: string;
  items?: SectionItem[];
  steps?: SectionStep[];
  table?: SectionTable;
};
export type FaqEntry = { question: string; answer: string };
export type PlainCta = {
  label?: string;
  href?: string;
  action?: string;
  product?: string;
  style?: string;
};

export function SectionHead({ title }: { title?: string }) {
  if (!title) return null;
  return <h2 className="section-title">{title}</h2>;
}

export function Prose({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="section-body">
      <InlineText text={text} />
    </p>
  );
}

export function ItemList({ items }: { items?: SectionItem[] }) {
  if (!items?.length) return null;
  return (
    <ul className="info-list">
      {items.map((item, index) => (
        <li key={index}>
          {item.title ? <span className="info-list-title">{item.title}</span> : null}
          {item.body ? (
            <span className="info-list-body">
              <InlineText text={item.body} />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function StepList({ steps }: { steps?: SectionStep[] }) {
  if (!steps?.length) return null;
  return (
    <ol className="steps">
      {steps.map((step, index) => (
        <li className="step" key={index}>
          <span className="step-num" aria-hidden="true">
            {index + 1}
          </span>
          <div>
            <p className="step-title">{step.title}</p>
            <p className="step-body">
              <InlineText text={step.body ?? ""} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function DataTable({ table }: { table: SectionTable }) {
  const columns = table.columns ?? [];
  const rows = table.rows ?? [];
  if (!columns.length || !rows.length) return null;
  return (
    <div className="table-wrap">
      <table className="data">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th scope="col" key={index}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {(row.cells ?? []).map((cell, cellIndex) => (
                <td key={cellIndex} data-label={columns[cellIndex] ?? ""}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note ? <p className="table-note">{table.note}</p> : null}
    </div>
  );
}

export function FaqList({ items, heading }: { items?: FaqEntry[]; heading: string }) {
  if (!items?.length) return null;
  return (
    <section className="faq" aria-labelledby="faq-heading">
      <h2 className="section-title" id="faq-heading">
        {heading}
      </h2>
      <dl className="faq-list">
        {items.map((entry, index) => (
          <div className="faq-item" key={index}>
            <dt className="faq-q">{entry.question}</dt>
            <dd className="faq-a">
              <InlineText text={entry.answer} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * A paid tier's call to action.
 *
 * The site launches free first: the reading needs no account and happens on the
 * visitor's device, and the owner's sign-in and payment platform are not
 * connected, so nothing is for sale today. A tier therefore states what it will
 * sell and that it opens later, as a plain note — never a control that looks
 * clickable and is not. When sign-in and payments are turned on, this becomes
 * that tier's checkout anchor (the pay checkout route with the tier as its
 * plan, carrying the checkout and product markers), and every call site picks
 * it up unchanged.
 */
export function CheckoutLink({
  product,
  label,
  pendingLabel = "即将开放",
}: {
  product: string;
  label: string;
  pendingLabel?: string;
}) {
  return (
    <p className="plan-soon" data-plan={tierId(product) ?? product}>
      {label}
      {" · "}
      {pendingLabel}
    </p>
  );
}

export function CtaBand({ ctas, quiet = false }: { ctas?: PlainCta[]; quiet?: boolean }) {
  const list = (ctas ?? []).filter((cta) => cta.label);
  if (!list.length) return null;
  return (
    <div className="cta-row">
      {list.map((cta, index) => {
        const primary = index === 0 && !quiet;
        const className = primary ? "btn btn-primary" : "btn btn-quiet";
        if (cta.product) {
          return (
            <CheckoutLink
              key={index}
              product={cta.product ?? ""}
              label={cta.label ?? ""}
            />
          );
        }
        const href = cta.href ?? "/";
        if (href.startsWith("/") && !href.startsWith("/api/")) {
          return (
            <Link key={index} className={className} href={href}>
              {cta.label}
            </Link>
          );
        }
        return (
          <a key={index} className={className} href={href}>
            {cta.label}
          </a>
        );
      })}
    </div>
  );
}
