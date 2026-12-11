"use client";

import React, { useState } from "react";
import Link from "next/link";
import { readerHref } from "@/app/utils/books/reader-params";
import type { BookStructure } from "@/app/utils/books/structure/types";
import TocItem from "./TocItem";
import TocSection from "./TocSection";
import { groupToc, pagesParam } from "./group-toc";

interface BookTocProps {
  childId: string;
  bookId: string;
  structure: BookStructure | null;
  currentPages: string | null; // «9-12»: пункт, з якого людина повернулася
}

// Зміст книги на дашборді. Клік по пункту → окрема сторінка-читалка.
// Розділи згорнуті; розгорнутий той, де людина була востаннє.
export default function BookToc({
  childId,
  bookId,
  structure,
  currentPages,
}: BookTocProps) {
  const groups = structure ? groupToc(structure.items) : [];
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(() => {
    const index = groups.findIndex((g) =>
      g.entries.some((e) => pagesParam(e.item) === currentPages),
    );
    return new Set(index === -1 ? [] : [index]);
  });

  const makeHref = (pages: string) => readerHref(childId, bookId, pages);

  // Змісту немає — книгу гортаємо по одній сторінці, з першої
  if (!structure) {
    return (
      <div className="bg-white border-2 border-slate-300 p-5 rounded-3xl space-y-3">
        <p className="text-xs font-medium text-slate-800 leading-normal">
          Змісту в цій книзі поки немає. Її можна гортати по одній сторінці.
        </p>
        <Link
          href={makeHref("1-1")}
          className="min-h-11 px-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          Гортати книгу <span aria-hidden>→</span>
        </Link>
      </div>
    );
  }

  const toggle = (index: number) =>
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <section className="w-full space-y-2" aria-labelledby="book-toc-title">
      <div className="pl-1">
        <h2 id="book-toc-title" className="text-sm font-bold text-slate-900">
          Зміст підручника
        </h2>
        <p className="text-caption font-medium text-slate-600">
          Оберіть тему або параграф
        </p>
      </div>

      {groups.map((group, index) =>
        // Розділ без вкладених пунктів натискається сам
        group.section && group.entries.length === 0 ? (
          <TocItem
            key={index}
            item={group.section}
            pageOffset={structure.page_offset}
            href={makeHref(pagesParam(group.section))}
            isCurrent={currentPages === pagesParam(group.section)}
          />
        ) : (
          <TocSection
            key={index}
            group={group}
            pageOffset={structure.page_offset}
            isOpen={openIndexes.has(index)}
            onToggle={() => toggle(index)}
            currentPages={currentPages}
            makeHref={makeHref}
          />
        ),
      )}
    </section>
  );
}
