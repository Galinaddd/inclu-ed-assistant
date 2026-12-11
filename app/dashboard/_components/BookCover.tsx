import React from "react";
import type { BookData } from "../types";

// М'які кольори для книги без обкладинки (без різких контрастів)
const PLACEHOLDER_COLORS = [
  "bg-linear-to-br from-amber-400 to-orange-400 text-amber-950",
  "bg-linear-to-br from-emerald-400 to-teal-500 text-emerald-950",
  "bg-linear-to-br from-sky-400 to-blue-500 text-sky-950",
  "bg-linear-to-br from-indigo-400 to-purple-500 text-indigo-950",
];

// lg — полиця (вчитель обирає книгу за обкладинкою), sm — шапка читалки
const SIZES = {
  // На всю ширину картки, пропорції сторінки A4 (1 : 1.414)
  lg: { box: "w-full aspect-[1/1.414]", width: 360, height: 509 },
  sm: { box: "w-14 h-20", width: 56, height: 80 },
} as const;

// Обкладинка: перша сторінка PDF, а якщо її немає — кольоровий прямокутник.
// Декоративна (alt=""): назва книги написана поруч текстом.
export default function BookCover({
  book,
  size = "sm",
}: {
  book: BookData;
  size?: keyof typeof SIZES;
}) {
  const { box, width, height } = SIZES[size];

  if (book.cover_src) {
    return (
      // Звичайний <img>: картинка вже маленька, а next/image вимагав би
      // окремих налаштувань для тимчасових посилань R2
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={book.cover_src}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        className={`${box} rounded-xl shrink-0 object-cover object-top shadow-xs border border-black/10 bg-white`}
      />
    );
  }

  const color = PLACEHOLDER_COLORS[book.title.length % PLACEHOLDER_COLORS.length];
  return (
    <div
      aria-hidden
      className={`${box} rounded-xl shrink-0 p-2 shadow-xs border border-black/5 overflow-hidden ${color}`}
    >
      <div className="text-caption font-bold uppercase tracking-tighter line-clamp-4 leading-tight">
        {book.title}
      </div>
    </div>
  );
}
