import Link from "next/link";
import { createServerConnection } from "@/app/utils/supabase/server";
import Logo from "./graphics/Logo";
import FeedbackForm from "./FeedbackForm";
import FooterInfo from "./FooterInfo";

// Підвал сайту: показується на всіх сторінках (підключений у app/layout.tsx).
// Форма відгуку й посилання на кредити — лише для тих, хто увійшов.
export default async function Footer() {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const year = new Date().getFullYear();

  return (
    <footer
      className="zone-footer mt-10 border-t-2 border-chrome-line bg-chrome"
      role="contentinfo"
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.4fr]">
          {/* Логотип і коротко про продукт */}
          <div className="flex flex-col items-start gap-3">
            <Logo />
            <p className="max-w-sm text-xs font-medium leading-relaxed text-slate-600">
              Адаптуємо шкільні матеріали для дітей з особливими освітніми
              потребами — з 1 по 11 клас, з урахуванням рівня підтримки.
            </p>
            {user && (
              <Link
                href="/billing"
                className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-emerald-800 underline underline-offset-4 hover:text-emerald-950 transition-colors"
              >
                <span aria-hidden="true">💳</span> Тарифи та кредити
              </Link>
            )}
          </div>

          <FooterInfo isLoggedIn={!!user} />

          {user && <FeedbackForm />}
        </div>

        {/* Нижня смуга */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-chrome-line pt-5 text-center text-caption font-medium text-slate-600 sm:flex-row sm:text-left">
          <span>© {year} IncluEdAssistant.ai</span>
          <span>Відповідає стандартам НУШ та рівням підтримки МОН України</span>
          <span>
            Створено з турботою в Україні <span aria-hidden="true">🇺🇦</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
