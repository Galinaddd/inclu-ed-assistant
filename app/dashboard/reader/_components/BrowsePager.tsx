import React from "react";
import Link from "next/link";

interface BrowsePagerProps {
  browseHref: string; // адреса читалки без &pages=…
  page: number; // поточна сторінка PDF
  total: number; // сторінок у книзі
}

const LINK =
  "min-h-11 p-3 rounded-xl border-2 border-slate-300 bg-white hover:border-slate-500 transition-colors flex flex-col gap-0.5 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700";

// Книга без змісту: гортаємо по одній сторінці. Стрілку, якою нікуди
// гортати, не показуємо (як і в «Попередня / Наступна тема»).
export default function BrowsePager({ browseHref, page, total }: BrowsePagerProps) {
  const hrefFor = (n: number) => `${browseHref}&pages=${n}-${n}`;

  return (
    <nav
      aria-label="Сусідні сторінки книги"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={`${LINK} text-left`}>
          <span className="text-xs font-bold text-slate-900">
            <span aria-hidden>←</span> Попередня сторінка
          </span>
          <span className="text-caption font-medium text-slate-600">
            Сторінка {page - 1} з {total}
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}

      {page < total && (
        <Link href={hrefFor(page + 1)} className={`${LINK} text-right items-end`}>
          <span className="text-xs font-bold text-slate-900">
            Наступна сторінка <span aria-hidden>→</span>
          </span>
          <span className="text-caption font-medium text-slate-600">
            Сторінка {page + 1} з {total}
          </span>
        </Link>
      )}
    </nav>
  );
}
