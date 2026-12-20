import { en, type Messages } from "./en";
import type { SiteLocale } from "../i18n-prefix-seo";

const cache = new Map<SiteLocale, Messages>([["en", en]]);

const loaders: Record<Exclude<SiteLocale, "en">, () => Promise<Messages>> = {
  zh: () => import("./zh").then((m) => m.zh),
  "zh-tw": () => import("./locales/zh-tw").then((m) => m.messages),
  es: () => import("./locales/es").then((m) => m.messages),
  de: () => import("./locales/de").then((m) => m.messages),
  fr: () => import("./locales/fr").then((m) => m.messages),
  ja: () => import("./locales/ja").then((m) => m.messages),
  ko: () => import("./locales/ko").then((m) => m.messages),
  pt: () => import("./locales/pt").then((m) => m.messages),
  it: () => import("./locales/it").then((m) => m.messages),
  nl: () => import("./locales/nl").then((m) => m.messages),
  ru: () => import("./locales/ru").then((m) => m.messages),
  pl: () => import("./locales/pl").then((m) => m.messages),
  tr: () => import("./locales/tr").then((m) => m.messages),
  vi: () => import("./locales/vi").then((m) => m.messages),
  id: () => import("./locales/id").then((m) => m.messages),
};

export function getCachedMessages(locale: SiteLocale): Messages {
  return cache.get(locale) ?? en;
}

export function registerMessages(locale: SiteLocale, messages: Messages): void {
  cache.set(locale, messages);
}

export async function loadMessages(locale: SiteLocale): Promise<Messages> {
  if (cache.has(locale)) return cache.get(locale)!;
  if (locale === "en") return en;
  const loaded = await loaders[locale]().catch(() => en);
  cache.set(locale, loaded);
  return loaded;
}

export type { Messages };
