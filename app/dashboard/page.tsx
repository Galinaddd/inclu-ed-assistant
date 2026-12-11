import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { createServerConnection } from "../utils/supabase/server";
import {
  getChildrenProfiles,
  getUserRole,
} from "../utils/supabase/dashboard-queries";

import { DashboardNavigationProvider } from "./_components/DashboardNavigation";
import ChildrenPanel from "./_components/ChildrenPanel";
import LibrarySection, {
  LibrarySectionSkeleton,
} from "./_components/LibrarySection";
import SourceSwitch from "./_components/SourceSwitch";
import type { MaterialSource } from "./types";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// ?child=…&subject=…&book=… → рядок або null
function readParam(value: string | string[] | undefined) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [userRole, children] = await Promise.all([
    getUserRole(supabase, user.id),
    getChildrenProfiles(supabase, user.id),
  ]);

  // Дитина з адреси; якщо її немає, а дитина одна — обираємо її автоматично
  const childParam = readParam(params.child);
  const activeChild =
    children.find((c) => c.id === childParam) ??
    (children.length === 1 ? children[0] : null);
  // Звідки матеріал: з адреси, інакше за замовчуванням —
  // вчитель з учнем → підручник; батьки й рідна дитина вчителя → свій
  const sourceParam = readParam(params.source);
  const source: MaterialSource =
    sourceParam === "book" || sourceParam === "own"
      ? sourceParam
      : userRole === "teacher" && !activeChild?.is_own_child
        ? "book"
        : "own";
  // Предмет і книга мають сенс лише для шляху «з підручника»
  const subjectId =
    activeChild && source === "book" ? readParam(params.subject) : null;
  const bookId = subjectId ? readParam(params.book) : null;
  // ?at=9-12 — пункт змісту, з якого повернулися з читалки («✓ Ви тут»)
  const atParam = readParam(params.at);
  const currentPages =
    bookId && atParam && /^\d+-\d+$/.test(atParam) ? atParam : null;

  return (
    <DashboardNavigationProvider
      current={{ childId: activeChild?.id ?? null, source, subjectId, bookId }}
    >
      <div className="bg-background font-sans text-foreground">
        <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
          <ChildrenPanel
            childrenList={children}
            activeChildId={activeChild?.id ?? null}
            accountRole={userRole === "teacher" ? "teacher" : "parent"}
          />

          {/* ПРАВА ПАНЕЛЬ — ГОЛОВНА РОБОЧА ЗОНА */}
          <div className="lg:col-span-8 flex flex-col gap-5 w-full">
            {activeChild && <SourceSwitch source={source} />}
            {activeChild ? (
              <Suspense
                fallback={
                  <LibrarySectionSkeleton
                    child={activeChild}
                    source={source}
                    hasSubject={!!subjectId}
                  />
                }
              >
                <LibrarySection
                  child={activeChild}
                  source={source}
                  subjectId={subjectId}
                  bookId={bookId}
                  currentPages={currentPages}
                  userRole={userRole}
                />
              </Suspense>
            ) : (
              <div className="bg-card border-2 border-border p-10 rounded-3xl text-center text-slate-600 font-medium text-sm shadow-xs">
                <span aria-hidden>🧒</span> Оберіть картку дитини, щоб почати роботу.
              </div>
            )}
          </div>
        </main>
      </div>
    </DashboardNavigationProvider>
  );
}
