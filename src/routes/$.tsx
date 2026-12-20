import { lazy, Suspense } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { itemBySlug } from "../lib/catalog";
import { getCachedMessages, loadMessages, registerMessages } from "../lib/i18n";
import { stripLocalePrefix } from "../lib/i18n-prefix-seo";
import { MissingPage } from "../components/missing";
import { buildCleanHead } from "./__root";
import type { BudgetScenario, ComparePair, GuideMeta } from "../data/collections";

const Subpages = {
  ToolDetailView: lazy(() => import("../components/subpages").then((m) => ({ default: m.ToolDetailView }))),
  CompareView: lazy(() => import("../components/subpages").then((m) => ({ default: m.CompareView }))),
  BudgetView: lazy(() => import("../components/subpages").then((m) => ({ default: m.BudgetView }))),
  GuidesView: lazy(() => import("../components/subpages").then((m) => ({ default: m.GuidesView }))),
};

const Pages = {
  PricingView: lazy(() => import("../components/pages").then((m) => ({ default: m.PricingView }))),
  ExportView: lazy(() => import("../components/pages").then((m) => ({ default: m.ExportView }))),
  SubmitView: lazy(() => import("../components/pages").then((m) => ({ default: m.SubmitView }))),
  AccountView: lazy(() => import("../components/pages").then((m) => ({ default: m.AccountView }))),
  MediaCreditsView: lazy(() => import("../components/pages").then((m) => ({ default: m.MediaCreditsView }))),
  LegalView: lazy(() => import("../components/pages").then((m) => ({ default: m.LegalView }))),
  FeedbackView: lazy(() => import("../components/pages").then((m) => ({ default: m.FeedbackView }))),
};

type ResolvedRoute =
  | { kind: "tool"; slug: string }
  | { kind: "compare"; slug?: string }
  | { kind: "budget"; slug?: string }
  | { kind: "guides"; slug?: string }
  | { kind: "pricing" | "export" | "submit" | "account" | "media-credits" | "privacy" | "terms" | "refund" | "feedback" };

async function resolvePath(raw: string): Promise<{ resolved: ResolvedRoute | null; pair?: ComparePair; scenario?: BudgetScenario; guide?: GuideMeta }> {
  const clean = raw.replace(/\/+$/, "") || "/";
  if (clean === "/compare") return { resolved: { kind: "compare" } };
  if (clean === "/budget") return { resolved: { kind: "budget" } };
  if (clean === "/guides") return { resolved: { kind: "guides" } };
  if (clean === "/pricing") return { resolved: { kind: "pricing" } };
  if (clean === "/export") return { resolved: { kind: "export" } };
  if (clean === "/submit") return { resolved: { kind: "submit" } };
  if (clean === "/account") return { resolved: { kind: "account" } };
  if (clean === "/media-credits") return { resolved: { kind: "media-credits" } };
  if (clean === "/privacy") return { resolved: { kind: "privacy" } };
  if (clean === "/terms") return { resolved: { kind: "terms" } };
  if (clean === "/refund") return { resolved: { kind: "refund" } };
  if (clean === "/feedback") return { resolved: { kind: "feedback" } };

  if (clean.startsWith("/tools/")) {
    const slug = clean.slice("/tools/".length);
    return { resolved: itemBySlug.has(slug) ? { kind: "tool", slug } : null };
  }
  const cols = await import("../data/collections");
  if (clean.startsWith("/compare/")) {
    const slug = clean.slice("/compare/".length);
    const pair = cols.comparePairs.find((p) => p.slug === slug);
    return { resolved: pair ? { kind: "compare", slug } : null, pair };
  }
  if (clean.startsWith("/budget/")) {
    const slug = clean.slice("/budget/".length);
    const scenario = cols.budgetScenarios.find((s) => s.slug === slug);
    return { resolved: scenario ? { kind: "budget", slug } : null, scenario };
  }
  if (clean.startsWith("/guides/")) {
    const slug = clean.slice("/guides/".length);
    const guide = cols.guides.find((g) => g.slug === slug);
    return { resolved: guide ? { kind: "guides", slug } : null, guide };
  }
  return { resolved: null };
}

export const Route = createFileRoute("/$")({
  loader: async ({ location, context }) => {
    const raw = stripLocalePrefix(location.pathname);
    const { resolved, pair, scenario, guide } = await resolvePath(raw);
    if (!resolved) throw notFound({ routeId: "/$" });
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages, resolved, raw, pair, scenario, guide };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const t = loaderData?.messages ?? getCachedMessages(locale);
    const r = loaderData?.resolved;
    const raw = loaderData?.raw ?? "/";
    const isZh = locale === "zh" || locale === "zh-tw";

    let title = `${t.navDirectory} | FlowPintail`;
    let desc = t.heroLead;
    if (r?.kind === "tool") {
      const tool = itemBySlug.get(r.slug);
      title = `${tool?.name ?? r.slug} Pricing & Models | FlowPintail`;
      desc = tool?.summary ?? desc;
    } else if (r?.kind === "compare") {
      const p = loaderData?.pair;
      title = `${p ? (isZh ? p.titleZh : p.titleEn) : t.compareTitle} | FlowPintail`;
      desc = p ? (isZh ? p.angleZh : p.angleEn) : t.compareLead;
    } else if (r?.kind === "budget") {
      const s = loaderData?.scenario;
      title = `${s ? (isZh ? s.titleZh : s.titleEn) : t.budgetTitle} | FlowPintail`;
      desc = s ? (isZh ? s.summaryZh : s.summaryEn) : t.budgetLead;
    } else if (r?.kind === "guides") {
      const g = loaderData?.guide;
      title = `${g ? (isZh ? g.titleZh : g.titleEn) : t.guidesTitle} | FlowPintail`;
      desc = g ? (isZh ? g.summaryZh : g.summaryEn) : t.guidesLead;
    } else if (r?.kind === "pricing") title = `${t.pricingTitle} | FlowPintail`;
    else if (r?.kind === "export") title = `${t.exportTitle} | FlowPintail`;
    else if (r?.kind === "submit") title = `${t.submitTitle} | FlowPintail`;
    else if (r?.kind === "account") title = `${t.accountTitle} | FlowPintail`;

    return buildCleanHead({ locale, pathname: raw, title, description: desc });
  },
  component: CatchAllRoute,
  notFoundComponent: () => <MissingPage />,
});

function CatchAllRoute() {
  const { locale, messages, resolved: r } = Route.useLoaderData();
  registerMessages(locale, messages);
  return (
    <Suspense fallback={<main className="fp-wrap fp-page"><p className="fp-lead">{messages.loadingLabel}</p></main>}>
      {r.kind === "tool" && <Subpages.ToolDetailView slug={r.slug} locale={locale} t={messages} />}
      {r.kind === "compare" && <Subpages.CompareView pairSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "budget" && <Subpages.BudgetView scenarioSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "guides" && <Subpages.GuidesView guideSlug={r.slug} locale={locale} t={messages} />}
      {r.kind === "pricing" && <Pages.PricingView locale={locale} t={messages} />}
      {r.kind === "export" && <Pages.ExportView locale={locale} t={messages} />}
      {r.kind === "submit" && <Pages.SubmitView locale={locale} t={messages} />}
      {r.kind === "account" && <Pages.AccountView locale={locale} t={messages} />}
      {r.kind === "media-credits" && <Pages.MediaCreditsView t={messages} />}
      {r.kind === "privacy" && <Pages.LegalView kind="privacy" locale={locale} t={messages} />}
      {r.kind === "terms" && <Pages.LegalView kind="terms" locale={locale} t={messages} />}
      {r.kind === "refund" && <Pages.LegalView kind="refund" locale={locale} t={messages} />}
      {r.kind === "feedback" && <Pages.FeedbackView locale={locale} t={messages} />}
    </Suspense>
  );
}
