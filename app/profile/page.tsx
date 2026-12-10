import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerConnection } from "../utils/supabase/server";
import RoleSwitcher from "./_components/RoleSwitcher";
import type { AccountRole } from "./actions";

// Сторінка «👤 Мій профіль»: ім'я, email, кредити та зміна ролі
export default async function ProfilePage() {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, ai_credits_left")
    .eq("id", user.id)
    .maybeSingle();

  // Без ролі людина ще не пройшла онбординг
  const role = profile?.role as AccountRole | undefined;
  if (role !== "teacher" && role !== "parent") redirect("/onboarding");

  const name =
    profile?.full_name?.trim() || user.user_metadata?.full_name || "—";

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 py-4 space-y-5 text-left">
      <Link
        href="/dashboard"
        className="inline-block text-xs font-bold text-slate-600 hover:text-slate-800 transition"
      >
        ← До кабінету
      </Link>

      <h1 className="text-2xl font-bold text-slate-900">👤 Мій профіль</h1>

      <section className="bg-card border-2 border-border p-5 md:p-6 rounded-3xl shadow-xs">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <dt className="font-bold text-slate-600">Ім&apos;я</dt>
          <dd className="font-medium text-slate-900 break-words">{name}</dd>

          <dt className="font-bold text-slate-600">Email</dt>
          <dd className="font-medium text-slate-900 break-all">{user.email}</dd>

          <dt className="font-bold text-slate-600">Кредити</dt>
          <dd className="font-medium text-slate-900">
            🎁 {profile?.ai_credits_left ?? 0} спроб
          </dd>
        </dl>
      </section>

      <RoleSwitcher currentRole={role} />
    </main>
  );
}
