import type { Metadata } from "next";
import BackHomeLink from "@/app/components/BackHomeLink";
import PolicySectionBlock from "./_components/PolicySectionBlock";
import { SECTIONS_DATA } from "./_content/sections-data";
import { SECTIONS_RIGHTS } from "./_content/sections-rights";
import { PRIVACY_UPDATED_AT } from "./_content/types";

export const metadata: Metadata = {
  title: "Політика конфіденційності — IncluEdAssistant.ai",
};

const SECTIONS = [...SECTIONS_DATA, ...SECTIONS_RIGHTS];

// Публічна сторінка (доступна і гостям — див. PUBLIC_PAGES у proxy.ts)
export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-4 space-y-5 text-left">
      <BackHomeLink />

      <article className="bg-card border-2 border-border p-6 md:p-10 rounded-3xl shadow-xs space-y-6">
        <header className="space-y-1 text-center">
          <h1 className="text-xl md:text-2xl font-bold uppercase tracking-wide text-slate-900">
            Політика конфіденційності
          </h1>
          <p className="text-sm font-medium text-slate-700">
            вебсервісу IncluEdAssistant.ai
          </p>
          <p className="text-xs font-medium text-slate-600">
            Редакція від {PRIVACY_UPDATED_AT}
          </p>
        </header>

        <p className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-sm font-medium leading-relaxed text-emerald-950">
          Коротко: ми збираємо лише ті дані, що необхідні для адаптації
          навчальних матеріалів, не продаємо їх і не використовуємо для
          реклами. Відомості про дитину в Сервісі доступні лише вам. Зараз
          Сервіс працює в тестовому режимі та безкоштовно.
        </p>

        {SECTIONS.map((section) => (
          <PolicySectionBlock key={section.title} section={section} />
        ))}
      </article>

      <BackHomeLink />
    </main>
  );
}
