import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { getCachedMessages } from "../lib/i18n";

export function MissingPage({ locale = "en" }: { locale?: SiteLocale }) {
  const t = getCachedMessages(locale);
  return (
    <main className="fp-wrap fp-page">
      <h1>{t.notFoundTitle}</h1>
      <p className="fp-lead">{t.notFoundDesc}</p>
      <a className="fp-btn fp-btn-primary" href={localizePath("/", locale)}>
        {t.notFoundBack}
      </a>
    </main>
  );
}
