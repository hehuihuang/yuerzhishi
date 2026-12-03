import Link from "next/link";
import type { ReactNode } from "react";

// Approved copy carries inline links as [label](href). Rendering them as text
// would put brackets on the page, so every paragraph goes through this.

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function InlineText({ text }: { text: string }) {
  const value = String(text ?? "");
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of value.matchAll(TOKEN)) {
    const start = match.index ?? 0;
    if (start > last) out.push(value.slice(last, start));
    const label = match[1];
    const href = match[2];
    if (/^https?:\/\//i.test(href)) {
      out.push(
        <a key={`l${key++}`} href={href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>,
      );
    } else {
      out.push(
        <Link key={`l${key++}`} href={href}>
          {label}
        </Link>,
      );
    }
    last = start + match[0].length;
  }
  if (last < value.length) out.push(value.slice(last));
  return <>{out}</>;
}
