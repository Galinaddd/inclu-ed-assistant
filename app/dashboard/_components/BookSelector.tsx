"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookCover from "./BookCover";
import { useHorizontalScroll } from "../_hooks/useHorizontalScroll";
import type { BookData } from "../types";

// Видимий фокус клавіатури (правило 3.1: outline не прибираємо без заміни)
const FOCUS =
  "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700";
// Однакова форма для книги й кнопки «Додати»: обкладинка зверху, підпис під нею
const CARD = `w-full h-full p-3 rounded-2xl border-2 text-left transition-colors cursor-pointer flex flex-col items-center gap-2 ${FOCUS}`;
// Стрілка без рамки: стовпчик на всю висоту картки поруч зі стрічкою (не поверх
// обкладинок) — велика ціль (WCAG 2.5.5); іконка посередині, контраст ≥ 3:1;
// при наведенні сіріє весь стовпчик; видимий фокус (WCAG 1.4.11)
const ARROW = `w-10 self-stretch shrink-0 rounded-2xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 cursor-pointer flex items-center justify-center ${FOCUS}`;

interface BookSelectorProps {
  subjectName: string;
  books: BookData[];
  activeBook: BookData | null;
  setActiveBook: (book: BookData | null) => void;
  setIsUploadOpen: (open: boolean) => void;
}

// Полиця підручників предмета: книги стоять одним рядком і гортаються
// стрілками ← → (на телефоні — й пальцем). Вчитель упізнає книгу
// за обкладинкою, тому обкладинка — головне на картці, назва під нею повністю.
export default function BookSelector({
  subjectName,
  books,
  activeBook,
  setActiveBook,
  setIsUploadOpen,
}: BookSelectorProps) {
  const {
    ref: stripRef,
    canPrev,
    canNext,
    prev,
    next,
  } = useHorizontalScroll<HTMLDivElement>();

  return (
    <div className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs text-left w-full space-y-3 animate-in fade-in duration-200">
      <h2 className="text-sm font-bold text-slate-800">
        <span aria-hidden>📖</span> Підручники з предмета «{subjectName}»
      </h2>

      {/* Стрілки по боках стрічки, поруч із книгами (не поверх обкладинок).
          Видно завжди; ховаємо лише ту, якою нікуди гортати (invisible —
          місце лишається, тож стрічка не стрибає). */}
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={prev}
          aria-label="Попередній підручник"
          title="Попередній підручник"
          className={`${ARROW} ${canPrev ? "" : "invisible"}`}
        >
          <ChevronLeft className="h-7 w-7" strokeWidth={2.5} aria-hidden />
        </button>

        <div
          ref={stripRef}
          className="flex-1 min-w-0 overflow-x-auto snap-x snap-mandatory pb-2"
        >
          <ul className="flex gap-3 w-max">
            {books.map((book) => {
              const isBookActive = activeBook?.id === book.id;
              return (
                <li key={book.id} className="w-36 sm:w-40 shrink-0 snap-start">
                  <button
                    type="button"
                    onClick={() => setActiveBook(book)}
                    aria-pressed={isBookActive}
                    className={`${CARD} ${
                      // Обрана книга: колір + товща рамка (видно й без розрізнення
                      // кольорів); для читачів з екрана — aria-pressed
                      isBookActive
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-500"
                        : "bg-white border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <BookCover book={book} size="lg" />
                    {/* Назву показуємо повністю: переноситься, а не обрізається */}
                    <span className="w-full text-xs font-bold text-slate-950 leading-snug break-words">
                      {book.title}
                    </span>
                  </button>
                </li>
              );
            })}

            {/* Остання в ряду: після неї стрілки «→» немає */}
            <li className="w-36 sm:w-40 shrink-0 snap-start">
              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className={`${CARD} border-dashed border-slate-300 bg-white/40 hover:bg-white hover:border-slate-400`}
              >
                <span
                  aria-hidden
                  className="w-full aspect-[1/1.414] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 flex items-center justify-center font-bold text-2xl text-slate-600 shrink-0"
                >
                  +
                </span>
                <span className="w-full text-xs font-bold text-slate-700 leading-snug">
                  Додати новий підручник
                </span>
              </button>
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Наступний підручник"
          title="Наступний підручник"
          className={`${ARROW} ${canNext ? "" : "invisible"}`}
        >
          <ChevronRight className="h-7 w-7" strokeWidth={2.5} aria-hidden />
        </button>
      </div>
    </div>
  );
}
