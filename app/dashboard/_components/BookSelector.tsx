"use client";

import React from "react";

interface BookData {
  id: string;
  title: string;
  publisher: string | null;
  publishing_year: number | null;
}

interface BookSelectorProps {
  subjectName: string;
  books: BookData[];
  activeBook: BookData | null;
  setActiveBook: (book: BookData | null) => void;
  setIsUploadOpen: (open: boolean) => void;
}

// Полиця підручників предмета. Кожну книгу можна відкрити одразу:
// без змісту вона гортається посторінково (зміст будується пізніше, Крок 3).
export default function BookSelector({
  subjectName,
  books,
  activeBook,
  setActiveBook,
  setIsUploadOpen,
}: BookSelectorProps) {
  // М'які дитячі градієнти для обкладинок (без різких кольорів)
  const getCoverBg = (title: string) => {
    const colors = [
      "bg-linear-to-br from-amber-400 to-orange-400 text-amber-950",
      "bg-linear-to-br from-emerald-400 to-teal-500 text-emerald-950",
      "bg-linear-to-br from-sky-400 to-blue-500 text-sky-950",
      "bg-linear-to-br from-indigo-400 to-purple-500 text-indigo-950",
    ];
    const index = title.length % colors.length;
    return colors[index];
  };

  return (
    <div className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs text-left w-full space-y-3 animate-in fade-in duration-200">
      <h2 className="text-sm font-bold text-slate-800">
        <span aria-hidden>📖</span> Підручники з предмета «{subjectName}»
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {books.map((book) => {
          const isBookActive = activeBook?.id === book.id;
          return (
            <button
              key={book.id}
              type="button"
              onClick={() => setActiveBook(book)}
              className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-4 focus:outline-hidden ${
                isBookActive
                  ? "bg-amber-50 border-amber-400 text-slate-900 shadow-3xs font-bold cursor-pointer scale-[1.01]"
                  : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 cursor-pointer active:scale-98"
              }`}
            >
              {/* Візуальна обкладинка підручника (Титулка) */}
              <div
                className={`w-12 h-16 rounded-xl shrink-0 flex flex-col justify-between p-1.5 shadow-xs border border-black/5 overflow-hidden ${getCoverBg(book.title)}`}
              >
                <div className="text-caption font-bold uppercase tracking-tighter line-clamp-2 leading-tight">
                  {book.title}
                </div>
                <div className="text-[6px] font-medium text-black/50 text-right uppercase">
                  Книга
                </div>
              </div>

              {/* Інформація */}
              <div className="truncate w-full space-y-0.5">
                <p className="text-xs font-bold text-slate-950 truncate">
                  {book.title}
                </p>
                <p
                  className={`text-caption font-medium ${isBookActive ? "text-amber-800/90" : "text-slate-600"}`}
                >
                  {book.publisher || "Глобальний каталог"}
                </p>
                {book.publishing_year && (
                  <p className="text-caption font-medium text-slate-600">
                    Рік: {book.publishing_year}
                  </p>
                )}
              </div>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsUploadOpen(true)}
          className="p-3 min-h-22 rounded-2xl border-2 border-dashed border-slate-200 bg-white/40 hover:bg-white hover:border-slate-300 text-left transition-all cursor-pointer flex items-center gap-4 text-slate-600 font-bold text-xs focus:outline-hidden active:scale-98"
        >
          <div className="w-12 h-16 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 flex items-center justify-center font-bold text-lg text-slate-600 shrink-0">
            +
          </div>
          <span>Додати новий підручник</span>
        </button>
      </div>
    </div>
  );
}
