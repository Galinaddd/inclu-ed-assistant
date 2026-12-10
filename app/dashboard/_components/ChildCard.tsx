"use client";

import React from "react";
import type { ChildProfile } from "../types";

interface ChildCardProps {
  child: ChildProfile;
  isActive: boolean;
  showOwnChildBadge: boolean; // 🏠 лише на рідній дитині вчителя
  onSelect: (child: ChildProfile) => void;
}

// Кнопка вибору дитини. Ширину й прокрутку задає обгортка в ChildrenPanel.
export default function ChildCard({
  child,
  isActive,
  showOwnChildBadge,
  onSelect,
}: ChildCardProps) {
  return (
    <button
      onClick={() => onSelect(child)}
      aria-pressed={isActive}
      className={`w-full h-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col gap-1.5 focus:outline-hidden ${
        isActive
          ? // pr-12: праворуч місце під вертикальну колонку значків ✏️ 🗑️
            "pr-12 bg-emerald-active/10 border-emerald-active shadow-xs"
          : "bg-card border-border hover:border-foreground/10"
      }`}
    >
      <p className="text-sm font-bold text-foreground flex justify-between items-center gap-2">
        <span className="truncate"><span aria-hidden>🧒</span> {child.child_name}</span>
        {isActive && (
          <span className="text-caption bg-emerald-active text-background px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider shrink-0">
            Активний
          </span>
        )}
      </p>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-caption font-medium text-slate-600">
        {child.child_age && <span>🎂 Вік: {child.child_age} р.</span>}
        {child.school_class && <span>Клас: {child.school_class}</span>}
        {showOwnChildBadge && (
          <span className="text-emerald-800">🏠 Моя дитина</span>
        )}
      </div>

      {/* Діагноз до 2 рядків; повна назва — у підказці при наведенні */}
      <p
        className="text-xs font-medium text-foreground/80 line-clamp-2 leading-snug pt-1 border-t border-dashed border-border w-full text-left"
        title={child.ref_diagnoses?.title || undefined}
      >
        <span aria-hidden>📋</span> {child.ref_diagnoses?.title || "Діагноз не вказано"}
      </p>
    </button>
  );
}
