import { useEffect, useState } from "react";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useLocation } from "@tanstack/react-router";
import cssUrl from "../styles/site.css?url";
import {
  buildLocaleSwitchHref,
  buildMultilingualSeoHead,
  LOCALE_DESCRIPTORS,
  localizePath,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import { getCachedMessages, loadMessages, registerMessages, type Messages } from "../lib/i18n";
import { MissingPage } from "../components/missing";
import { initTelemetry } from "../lib/telemetry";
import type { RouterContext } from "../router";

const PROD_ORIGIN = "https://flowpintail.windseed.app";

export function buildCleanHead(input: { locale: SiteLocale; pathname: string; title: string; description: string }) {
  const head = buildMultilingualSeoHead({
    origin: PROD_ORIGIN,
    locale: input.locale,
    pathname: input.pathname,
    title: input.title,
    description: input.description,
  });
  return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...head.meta.filter((m) => m.property !== "og:image" && m.name !== "twitter:image"),
    ],
    links: [{ rel: "stylesheet", href: cssUrl }, ...head.links],
  };
}

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const messages = loaderData?.messages ?? getCachedMessages(locale);
    return buildCleanHead({
      locale,
      pathname: "/",
      title: `${messages.heroTitle} | FlowPintail`,
      description: messages.heroLead,
    });
  },
  component: RootLayout,
  notFoundComponent: () => <MissingPage />,
});

function RootLayout() {
  const { locale, messages } = Route.useLoaderData();
  registerMessages(locale, messages);
  const location = useLocation();
  const rawPath = stripLocalePrefix(location.pathname);
  const [t, setT] = useState<Messages>(messages);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setT(messages); }, [messages]);
  useEffect(() => { initTelemetry(); }, []);

  const navLinks = [
    { to: "/", label: t.navDirectory },
    { to: "/compare", label: t.navCompare },
    { to: "/budget", label: t.navBudget },
    { to: "/guides", label: t.navGuides },
    { to: "/export", label: t.navExport },
    { to: "/pricing", label: t.navPricing },
    { to: "/submit", label: t.navSubmit },
  ];

  function onSwitchLocale(next: SiteLocale) {
    window.location.href = buildLocaleSwitchHref(next, localizePath(rawPath, locale), location.searchStr || "");
  }

  return (
    <html lang={LOCALE_DESCRIPTORS[locale].htmlLang}>
      <head><HeadContent /></head>
      <body>
        <header className="fp-header-outer">
          <div className="fp-header">
            <a className="fp-brand" href={localizePath("/", locale)}>
              <span className="fp-mark" aria-hidden="true">FP</span>
              <span>FlowPintail</span>
            </a>
            <nav className="fp-nav" aria-label="Main navigation">
              {navLinks.map((n) => (
                <a key={n.to} href={localizePath(n.to, locale)} data-active={rawPath === n.to || (n.to !== "/" && rawPath.startsWith(n.to))}>
                  {n.label}
                </a>
              ))}
            </nav>
            <div className="fp-header-actions">
              <select className="fp-lang-select" aria-label={t.languageLabel} value={locale} onChange={(e) => onSwitchLocale(e.target.value as SiteLocale)}>
                {SUPPORTED_LOCALES.map((code) => <option key={code} value={code}>{LOCALE_DESCRIPTORS[code].nativeLabel}</option>)}
              </select>
              <a className="fp-btn fp-btn-primary fp-btn-sm" href={localizePath("/account", locale)}>{t.navAccount}</a>
              <button type="button" className="fp-menu-btn" aria-label={t.mobileMenuLabel} onClick={() => setMenuOpen(true)}>☰</button>
            </div>
          </div>
        </header>

        <div className="fp-mobile-drawer" data-open={menuOpen} onClick={(e) => { if (e.target === e.currentTarget) setMenuOpen(false); }}>
          <div className="fp-mobile-sheet" role="dialog" aria-label={t.mobileMenuLabel}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontFamily: "var(--fp-font-display)", fontWeight: 700, fontSize: 18, color: "var(--fp-slate)" }}>FlowPintail</span>
              <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => setMenuOpen(false)}>{t.closeLabel}</button>
            </div>
            {navLinks.map((n) => <a key={n.to} href={localizePath(n.to, locale)} onClick={() => setMenuOpen(false)}>{n.label}</a>)}
            <a href={localizePath("/account", locale)} onClick={() => setMenuOpen(false)}>{t.navAccount}</a>
          </div>
        </div>

        <Outlet />

        <footer className="fp-footer">
          <div className="fp-wrap fp-footer-grid">
            <div style={{ maxWidth: 460 }}>
              <p style={{ margin: "0 0 6px", fontWeight: 600, color: "#f6f7f5" }}>FlowPintail</p>
              <p style={{ margin: "0 0 6px" }}>{t.footerNote}</p>
              <p style={{ margin: 0, color: "#94a3b8" }}>{t.footerLegal}</p>
            </div>
            <div className="fp-footer-links">
              <a href={localizePath("/privacy", locale)}>{t.footerPrivacy}</a>
              <a href={localizePath("/terms", locale)}>{t.footerTerms}</a>
              <a href={localizePath("/refund", locale)}>{t.footerRefund}</a>
              <a href={localizePath("/media-credits", locale)}>{t.footerCredits}</a>
              <a href={localizePath("/feedback", locale)}>{t.footerFeedback}</a>
            </div>
          </div>
        </footer>
        <Scripts />
      </body>
    </html>
  );
}
