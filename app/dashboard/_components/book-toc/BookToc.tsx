"use client";

import React, { useState } from "react";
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

  if (!structure) {
    return (
      <div className="bg-amber-50 border-2 border-dashed border-amber-300 p-5 rounded-3xl text-xs font-medium text-amber-900 leading-normal">
        Зміст цієї книги ще готується. Коли він буде готовий, тут можна буде
        обрати тему чи параграф.
      </div>
    );
  }

  const makeHref = (pages: string) =>
    `/dashboard/reader?${new URLSearchParams({
      child: childId,
      book: bookId,
      pages,
    })}`;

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
