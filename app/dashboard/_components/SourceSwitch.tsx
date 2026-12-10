"use client";

import React, { useState } from "react";
import { useDashboardNavigation } from "./DashboardNavigation";
import type { MaterialSource } from "../types";

const OPTIONS = [
  {
    id: "book",
    icon: "📚",
    title: "З підручника",
    hint: "Оберіть предмет і книгу",
    activeClass: "bg-sky-100 border-sky-400 text-sky-950",
  },
  {
    id: "own",
    icon: "📷",
    title: "Свій матеріал",
    hint: "Фото, документ або текст",
    activeClass: "bg-emerald-50 border-emerald-400 text-emerald-950",
  },
] as const;

// Перемикач «Звідки матеріал?»: показує лише один шлях — підручник або свій
export default function SourceSwitch({ source }: { source: MaterialSource }) {
  const { selectSource, pendingLevel } = useDashboardNavigation();
  // Поки сторінка оновлюється, одразу підсвічуємо натиснуту кнопку
  const [clicked, setClicked] = useState<MaterialSource | null>(null);
  const shown = pendingLevel === "source" && clicked ? clicked : source;

  const handleClick = (id: MaterialSource) => {
    if (id === shown) return;
    setClicked(id);
    selectSource(id);
  };

  return (
    <div className="bg-white border-2 border-slate-200 p-4 rounded-3xl shadow-xs w-full">
      <h2 className="text-sm font-bold text-slate-800 mb-3">
        Звідки матеріал?
      </h2>
      <div className="grid grid-cols-2 gap-2" role="radiogroup">
        {OPTIONS.map((opt) => {
          const isActive = shown === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => handleClick(opt.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-[0.98] ${
                isActive
                  ? opt.activeClass
                  : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              <span className="text-2xl shrink-0" aria-hidden>
                {opt.icon}
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider">
                  {opt.title}
                </span>
                <span className="text-caption font-medium opacity-80">
                  {opt.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
