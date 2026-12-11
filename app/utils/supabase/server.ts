import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * 🔒 СТАНДАРТНИЙ КЛІЄНТ (З урахуванням RLS авторизації вчителя)
 */
export async function createServerConnection() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Очікувано для Server Components
          }
        },
      },
    },
  );
}

/**
 * 🔑 АДМІНІСТРАТИВНИЙ КЛІЄНТ (обходить RLS) — лише на сервері.
 * Чистий клієнт зі службовим ключем, БЕЗ cookie людини: якщо дати йому cookie,
 * Supabase ходить у базу від імені людини, і RLS тихо не дає змінити рядки.
 * Хто людина — завжди беремо окремо, з createServerConnection().
 */
export async function createAdminServerConnection() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
