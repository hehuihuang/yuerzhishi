"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { uiStringsFor } from "@/lib/ui-strings";
import { CONTENT_LAST_UPDATED } from "@/lib/content-meta";

type NavLink = { label: string; href: string };
type FooterGroup = { title: string; links: NavLink[] };

export type SiteChromeConfig = {
  brandName?: string;
  brandLogo?: string | null;
  nav?: NavLink[];
  footerGroups?: FooterGroup[];
  footerNote?: string;
  language?: string;
  pricingHref?: string;
};

const FALLBACK_NAV: NavLink[] = [
  { label: "当月指引", href: "/" },
  { label: "身高体重对照", href: "/shengao-tizhong/" },
  { label: "价格", href: "/pricing/" },
  { label: "联系我们", href: "/contact/" },
];

const FALLBACK_FOOTER_GROUPS: FooterGroup[] = [
  {
    title: "工具",
    links: [
      { label: "当月指引", href: "/" },
      { label: "身高体重对照", href: "/shengao-tizhong/" },
    ],
  },
  {
    title: "关于",
    links: [
      { label: "价格", href: "/pricing/" },
      { label: "联系我们", href: "/contact/" },
    ],
  },
  {
    title: "条款",
    links: [
      { label: "隐私政策", href: "/privacy/" },
      { label: "使用条款", href: "/terms/" },
    ],
  },
];

function isCurrent(currentPath: string, href: string) {
  if (!currentPath) return false;
  if (href === "/") return currentPath === "/";
  return currentPath === href || currentPath.startsWith(href);
}

function Mark({ src }: { src?: string | null }) {
  return (
    <span className="brand-mark" aria-hidden="true">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="brand-logo" src={src} alt="" width={30} height={30} />
      ) : (
        <svg viewBox="0 0 30 30" width={30} height={30} role="presentation">
          <circle cx="15" cy="15" r="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M15 6.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" opacity="0.9" />
          <circle cx="19.5" cy="11" r="1.6" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

export function SiteHeader({ config = {}, current }: { config?: SiteChromeConfig; current?: string }) {
  const pathname = usePathname();
  const t = uiStringsFor(config.language ?? "zh-CN");
  const nav = config.nav?.length ? config.nav : FALLBACK_NAV;
  const brand = config.brandName ?? t.brandName;
  const currentPath = current ?? pathname ?? "";

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <header className="site-header">
      <div className="wrap head-inner">
        <Link className="brand" href="/" aria-label={t.homeLink}>
          {config.brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="brand-logo" src={config.brandLogo} alt="" width={30} height={30} />
          ) : (
            <Mark />
          )}
          <span className="brand-text">
            <span className="brand-name">{brand}</span>
            <span className="brand-tag">{t.brandTagline}</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label={t.navLabel}>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link"
              aria-current={isCurrent(currentPath, item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <Link className="btn btn-primary head-cta" href="/#monthly-guide">
            {t.homeRun}
          </Link>
        </nav>

        <details className="phone-menu">
          <summary aria-label={t.openMenu}>
            <span className="phone-menu-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="phone-menu-word">{t.menuOpen}</span>
          </summary>
          <div className="phone-menu-panel">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent(currentPath, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/#monthly-guide" className="btn btn-primary">
              {t.homeRun}
            </Link>
          </div>
        </details>
      </div>
      </header>
    </>
  );
}

export function SiteFooter({ config = {} }: { config?: SiteChromeConfig }) {
  const t = uiStringsFor(config.language ?? "zh-CN");
  const groups: FooterGroup[] = config.footerGroups?.length ? config.footerGroups : FALLBACK_FOOTER_GROUPS;
  const brand = config.brandName ?? t.brandName;

  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <p className="foot-name">{brand}</p>
          <p className="foot-note">{config.footerNote}</p>
          <p className="foot-note foot-built">
            <a href="https://shipsite.ai" rel="noopener noreferrer">
              由 ShipSite 构建
            </a>
          </p>
        </div>
        {groups.map((group) => (
          <nav className="foot-group" key={group.title} aria-label={group.title}>
            <p className="foot-title">{group.title}</p>
            <ul>
              {group.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="footer-updated"><span>{t.lastUpdatedLabel}</span>{" "}<time dateTime={CONTENT_LAST_UPDATED}>{t.lastUpdatedDate}</time></p>
      </div>
    </footer>
  );
}

export function SiteShell({
  children,
  config,
  current,
}: {
  children: ReactNode;
  config?: SiteChromeConfig;
  current?: string;
}) {
  const t = uiStringsFor(config?.language ?? "zh-CN");
  return (
    <>
      <SiteHeader config={config} current={current} />
      {children}
      <SiteFooter config={config} />
    </>
  );
}
