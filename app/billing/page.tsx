import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerConnection } from "../utils/supabase/server";

const HOW_IT_WORKS = [
  { icon: "🎁", text: "Після реєстрації ви отримуєте 5 кредитів у подарунок." },
  { icon: "✨", text: "Кредити витрачаються на адаптацію матеріалів для дитини." },
  {
    icon: "💳",
    text: "Коли подарункові кредити закінчаться, їх можна буде докупити тут.",
  },
];

// Сторінка «Тарифи та кредити». Поки пакетів немає — пояснення і «скоро».
// Тут з'явиться купівля кредитів (Крок 4: billing_plans + еквайринг).
export default async function BillingPage() {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("ai_credits_left")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 py-4 space-y-5 text-left">
      <Link
        href="/dashboard"
        className="inline-block text-xs font-black text-slate-500 hover:text-slate-800 transition"
      >
        ← До кабінету
      </Link>

      <h1 className="text-2xl font-black text-slate-900">
        💳 Тарифи та кредити
      </h1>

      <section className="bg-card border-2 border-border p-5 md:p-6 rounded-3xl shadow-xs">
        <p className="text-sm font-black text-slate-500">Ваш баланс</p>
        <p className="mt-1 text-3xl font-black text-slate-900">
          🎁 {profile?.ai_credits_left ?? 0} спроб
        </p>
      </section>

      <section className="bg-card border-2 border-border p-5 md:p-6 rounded-3xl shadow-xs">
        <h2 className="mb-3 text-base font-black text-slate-900">
          Як працюють кредити
        </h2>
        <ul className="space-y-2">
          {HOW_IT_WORKS.map((item) => (
            <li key={item.text} className="flex gap-2 text-sm font-bold text-slate-700">
              <span aria-hidden="true">{item.icon}</span>
              {item.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border-2 border-dashed border-emerald-300 bg-emerald-50 p-5 md:p-6 text-center">
        <p className="text-base font-black text-emerald-950">
          🌱 Пакети кредитів з&apos;являться найближчим часом
        </p>
        <p className="mt-1 text-xs font-bold text-emerald-900">
          Зараз ми готуємо зручні тарифи для батьків і вчителів.
        </p>
      </section>
    </main>
  );
}
