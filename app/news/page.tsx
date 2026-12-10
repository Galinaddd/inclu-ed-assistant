import type { Metadata } from "next";
import BackHomeLink from "@/app/components/BackHomeLink";
import MarkNewsSeen from "./_components/MarkNewsSeen";
import { LATEST_NEWS_ID, NEWS } from "./_content/news";

export const metadata: Metadata = {
  title: "Що нового — IncluEdAssistant.ai",
};

function formatDate(isoDate: string) {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString("uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Публічна сторінка новин (доступна і гостям — див. PUBLIC_PAGES у proxy.ts)
export default function NewsPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 py-4 space-y-5 text-left">
      <MarkNewsSeen latestId={LATEST_NEWS_ID} />
      <BackHomeLink />

      <h1 className="text-2xl font-bold text-slate-900">🔔 Що нового</h1>

      {NEWS.map((item) => (
        <article
          key={item.id}
          className="bg-card border-2 border-border p-5 md:p-6 rounded-3xl shadow-xs space-y-2"
        >
          <p className="text-caption font-medium text-slate-600">
            {formatDate(item.date)}
          </p>
          <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
          <p className="text-sm font-medium leading-relaxed text-slate-700">
            {item.text}
          </p>
        </article>
      ))}

      {NEWS.length > 1 && <BackHomeLink />}
    </main>
  );
}
