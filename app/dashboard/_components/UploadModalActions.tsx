"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface UploadModalActionsProps {
  canStart: boolean;
  isProcessing: boolean;
  wasRead: boolean; // файл уже читали — кнопка пропонує повторити
  onCancel: () => void;
  onStart: () => void;
}

// Нижня панель вікна «Додати підручник»: «Скасувати» і головна дія
export function UploadModalActions({
  canStart,
  isProcessing,
  wasRead,
  onCancel,
  onStart,
}: UploadModalActionsProps) {
  return (
    <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-3 shrink-0">
      <button
        type="button"
        onClick={onCancel}
        disabled={isProcessing}
        className="w-full sm:w-1/3 py-3 border-2 border-slate-200 text-slate-700 bg-white font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer text-center active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Скасувати
      </button>

      <button
        type="button"
        onClick={onStart}
        disabled={!canStart || isProcessing}
        className="w-full sm:w-2/3 py-3 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 text-white disabled:text-slate-500 font-bold text-xs uppercase tracking-wider rounded-xl shadow-md disabled:shadow-none transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
      >
        {isProcessing ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
            <span>Аналіз підручника...</span>
          </div>
        ) : wasRead ? (
          <span>Перезапустити процес</span>
        ) : (
          <span>Оцифрувати та валідувати підручник</span>
        )}
      </button>
    </div>
  );
}
