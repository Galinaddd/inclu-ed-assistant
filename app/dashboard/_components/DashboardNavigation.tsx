"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import type { MaterialSource } from "../types";

// Рівень, з якого почалося перемикання: все, що нижче, стає напівпрозорим
type NavLevel = "child" | "source" | "subject" | "book";
// Зона дашборду, яка питає «чи я зараз оновлююсь?»
type DashboardZone = "subjects" | "books" | "workspace";

const ZONE_DIMMED_BY: Record<DashboardZone, NavLevel[]> = {
  subjects: ["child", "source"],
  books: ["child", "source", "subject"],
  workspace: ["child", "source", "subject", "book"],
};

interface SelectionIds {
  childId: string | null;
  source: MaterialSource | null;
  subjectId: string | null;
  bookId: string | null;
}

interface DashboardNavigationValue {
  selectChild: (childId: string) => void;
  selectSource: (source: MaterialSource) => void;
  selectSubject: (subjectId: string) => void;
  selectBook: (bookId: string) => void;
  refresh: () => void;
  isZonePending: (zone: DashboardZone) => boolean;
  pendingLevel: NavLevel | null;
}

const DashboardNavigationContext =
  createContext<DashboardNavigationValue | null>(null);

function buildUrl(ids: Partial<SelectionIds>) {
  const params = new URLSearchParams();
  if (ids.childId) params.set("child", ids.childId);
  if (ids.source) params.set("source", ids.source);
  if (ids.subjectId) params.set("subject", ids.subjectId);
  if (ids.bookId) params.set("book", ids.bookId);
  const query = params.toString();
  return query ? `/dashboard?${query}` : "/dashboard";
}

export function DashboardNavigationProvider({
  current,
  children,
}: {
  current: SelectionIds;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingLevel, setPendingLevel] = useState<NavLevel | null>(null);

  const navigate = useCallback(
    (level: NavLevel, ids: Partial<SelectionIds>) => {
      setPendingLevel(level);
      startTransition(() => {
        router.push(buildUrl(ids), { scroll: false });
      });
    },
    [router],
  );

  // Стабільна функція: від неї залежить Realtime-підписка в BookSelector
  // Фонове оновлення нічого не затемнює, тому скидаємо рівень
  const refresh = useCallback(() => {
    setPendingLevel(null);
    startTransition(() => router.refresh());
  }, [router]);

  // Нова дитина → source скидається (у кожної дитини своє «за замовчуванням»)
  // Зміна source → предмет і книгу забуваємо, починаємо шлях з початку
  const { childId, source, subjectId } = current;
  const value = useMemo<DashboardNavigationValue>(
    () => ({
      selectChild: (id) => navigate("child", { childId: id }),
      selectSource: (src) => navigate("source", { childId, source: src }),
      selectSubject: (id) =>
        navigate("subject", { childId, source, subjectId: id }),
      selectBook: (id) =>
        navigate("book", { childId, source, subjectId, bookId: id }),
      refresh,
      isZonePending: (zone) =>
        isPending &&
        !!pendingLevel &&
        ZONE_DIMMED_BY[zone].includes(pendingLevel),
      pendingLevel: isPending ? pendingLevel : null,
    }),
    [navigate, refresh, childId, source, subjectId, isPending, pendingLevel],
  );

  return (
    <DashboardNavigationContext.Provider value={value}>
      {children}
    </DashboardNavigationContext.Provider>
  );
}

export function useDashboardNavigation() {
  const ctx = useContext(DashboardNavigationContext);
  if (!ctx) {
    throw new Error(
      "useDashboardNavigation має викликатися всередині DashboardNavigationProvider",
    );
  }
  return ctx;
}

// Обгортка, що робить блок напівпрозорим, поки він оновлюється
export function PendingZone({
  zone,
  children,
}: {
  zone: DashboardZone;
  children: React.ReactNode;
}) {
  const { isZonePending } = useDashboardNavigation();
  const pending = isZonePending(zone);
  return (
    <div
      aria-busy={pending}
      className={`transition-opacity duration-200 ${
        pending ? "opacity-50 pointer-events-none" : "opacity-100"
      }`}
    >
      {children}
    </div>
  );
}
