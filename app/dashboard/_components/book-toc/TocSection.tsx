"use client";

import React, { useId } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatBookPages } from "@/app/utils/books/structure/types";
import TocItem from "./TocItem";
import { pagesParam, type TocGroup } from "./group-toc";

interface TocSectionProps {
  group: TocGroup;
  pageOffset: number;
  isOpen: boolean;
  onToggle: () => void;
  currentPages: string | null;
  makeHref: (pages: string) => string;
}

// Розділ змісту: лише розгортається; натискаються пункти всередині
export default function TocSection({
  group,
  pageOffset,
  isOpen,
  onToggle,
  currentPages,
  makeHref,
}: TocSectionProps) {
  const listId = useId();
  const { section, entries } = group;

  const list = (
    <div className="flex flex-col gap-2">
      {entries.map(({ item, isLeaf }) =>
        isLeaf ? (
          <TocItem
            key={`${item.pdf_from}-${item.title}`}
            item={item}
            pageOffset={pageOffset}
            href={makeHref(pagesParam(item))}
            isCurrent={currentPages === pagesParam(item)}
          />
        ) : (
          // Тема з параграфами всередині — підзаголовок, не кнопка
          <p
            key={`${item.pdf_from}-${item.title}`}
            className="pt-2 px-1 text-xs font-bold text-slate-800"
          >
            {item.title}
          </p>
        ),
      )}
    </div>
  );

  // Пункти без розділу показуємо одразу, без акордеона
  if (!section) return list;

  return (
    <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={listId}
        className="w-full min-h-11 p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50 transition-colors focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-sky-700"
      >
        <span className="text-xs font-bold text-slate-900 leading-normal">
          {section.title}
        </span>
        <span className="shrink-0 flex items-center gap-2 text-caption font-medium text-slate-600 whitespace-nowrap">
          {formatBookPages(section, pageOffset)}
          {isOpen ? (
            <ChevronUp className="h-4 w-4" aria-hidden />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden />
          )}
        </span>
      </button>

      {isOpen && (
        <div id={listId} className="p-3 border-t-2 border-slate-100 bg-slate-50">
          {list}
        </div>
      )}
    </div>
  );
}
