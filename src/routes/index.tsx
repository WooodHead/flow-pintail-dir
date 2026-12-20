import { createFileRoute } from "@tanstack/react-router";
import { DirectoryHome } from "../components/directory";
import { loadMessages, registerMessages } from "../lib/i18n";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  component: IndexRoute,
});

function IndexRoute() {
  const { locale, messages } = Route.useLoaderData();
  registerMessages(locale, messages);
  return <DirectoryHome locale={locale} t={messages} />;
}
