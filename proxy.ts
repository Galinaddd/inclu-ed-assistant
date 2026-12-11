import { NextResponse, type NextRequest } from "next/server";
import { createServerConnection } from "@/app/utils/supabase/server";

// Сторінки, які бачать усі без входу (юридичні документи, новини)
const PUBLIC_PAGES = ["/privacy", "/news"];

export async function proxy(request: NextRequest) {
  const supabase = await createServerConnection();
  // getClaims перевіряє підпис входу на місці (асиметричні ключі Supabase),
  // без запиту на сервер при кожному кліку; зі старими ключами — як getUser
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;

  const currentPath = request.nextUrl.pathname;
  const url = request.nextUrl.clone();

  // 1. Пропускаємо системні маршрути авторизації Next/Supabase
  //    і публічні сторінки, доступні всім (гостям, новим і старим користувачам)
  if (currentPath.startsWith("/auth") || PUBLIC_PAGES.includes(currentPath)) {
    return NextResponse.next();
  }

  // 2. ГОСТІ (Користувач НЕ увійшов)
  if (!userId) {
    if (currentPath !== "/") {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 3. АВТОРИЗОВАНІ КОРИСТУВАЧІ: Перевіряємо роль у public.profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  // Строго звіряємо значення з твоїм SQL CHECK CONSTRAINT ('teacher' або 'parent')
  const currentRole = profile?.role;
  const isRoleValid = currentRole === "teacher" || currentRole === "parent";

  // Сценарій А: Онбординг НЕ пройдено (немає валідної ролі в базі)
  if (!isRoleValid) {
    if (currentPath !== "/onboarding") {
      url.pathname = "/onboarding";
      return NextResponse.redirect(url); // Силоміць повертаємо на анкету
    }
    return NextResponse.next();
  }

  // Сценарій Б: Онбординг пройдено успішно (роль є в базі)
  // Не пускаємо назад на лендинг або анкету онбордингу: онбординг — лише
  // перший старт. Дітей додають з дашборду, роль змінюють у /profile.
  if (currentPath === "/" || currentPath === "/onboarding") {
    url.pathname = "/dashboard";
    return NextResponse.redirect(url); // Тільки на твій готовий Дашборд
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)",
  ],
};
