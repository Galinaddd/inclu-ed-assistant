"use client";

import React from "react";
import { Pencil, Trash2 } from "lucide-react";

interface ChildCardActionsProps {
  childName: string;
  onEdit: () => void;
  onDelete: () => void;
}

const ICON_BUTTON =
  "h-8 w-8 rounded-lg bg-white/80 border border-slate-200 flex items-center justify-center " +
  "opacity-75 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-emerald-600/50 " +
  "transition-opacity cursor-pointer focus:outline-hidden";

// Бліді значки ✏️ 🗑️ у куті обраної картки; яскравішають при наведенні/фокусі.
// Стоять ПОРУЧ із кнопкою картки, а не всередині неї (без «кнопки в кнопці»).
export default function ChildCardActions({
  childName,
  onEdit,
  onDelete,
}: ChildCardActionsProps) {
  return (
    <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
      <button
        type="button"
        onClick={onEdit}
        className={`${ICON_BUTTON} text-slate-700`}
        aria-label={`Редагувати профіль ${childName}`}
        title="Редагувати"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className={`${ICON_BUTTON} text-rose-600`}
        aria-label={`Видалити профіль ${childName}`}
        title="Видалити"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
