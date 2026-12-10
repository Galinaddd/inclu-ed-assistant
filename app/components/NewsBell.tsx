"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { LATEST_NEWS_ID } from "@/app/news/_content/news";
import { useLastSeenNewsId } from "@/app/news/_hooks/useNewsSeen";

// Кнопка «Що нового» в шапці. Зелена крапка — є новина, яку людина ще не бачила.
export default function NewsBell() {
  const lastSeenId = useLastSeenNewsId();
  const hasUnread =
    lastSeenId !== undefined &&
    !!LATEST_NEWS_ID &&
    lastSeenId !== LATEST_NEWS_ID;

  return (
    <Link
      href="/news"
      aria-label={hasUnread ? "Що нового — є нові новини" : "Що нового"}
      className="relative inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-chrome-line bg-card px-3 text-xs font-black text-slate-700 shadow-xs transition-colors hover:border-slate-300 hover:text-slate-900"
    >
      <Bell className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">Що нового</span>
      {hasUnread && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-chrome"
        />
      )}
    </Link>
  );
}
