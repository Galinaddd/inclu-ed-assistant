import React from "react";
import Link from "next/link";
import {
  formatBookPages,
  type TocItem as TocItemData,
} from "@/app/utils/books/structure/types";

interface TocItemProps {
  item: TocItemData;
  pageOffset: number;
  href: string;
  isCurrent: boolean; // пункт, з якого людина щойно повернулася
}

// Рядок змісту: назва ліворуч, «с. 6–9» праворуч. Натискається весь рядок.
export default function TocItem({
  item,
  pageOffset,
  href,
  isCurrent,
}: TocItemProps) {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "location" : undefined}
      className={`min-h-11 px-3 py-2.5 rounded-xl border-2 flex items-center justify-between gap-3 text-left transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
        isCurrent
          ? "bg-sky-50 border-sky-700"
          : "bg-white border-slate-200 hover:border-slate-400"
      }`}
    >
      <span className="text-xs font-medium text-slate-900 leading-normal">
        {item.title}
      </span>
      <span className="shrink-0 flex flex-col items-end gap-0.5">
        <span className="text-caption font-medium text-slate-600 whitespace-nowrap">
          {formatBookPages(item, pageOffset)}
        </span>
        {isCurrent && (
          <span className="text-caption font-bold text-sky-800 whitespace-nowrap">
            ✓ Ви тут
          </span>
        )}
      </span>
    </Link>
  );
}
