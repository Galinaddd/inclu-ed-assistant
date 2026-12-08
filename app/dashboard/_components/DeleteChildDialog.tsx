"use client";

import React, { useState } from "react";
import ModalShell from "./ModalShell";
import { deleteChildAction } from "../children-actions";
import type { ChildProfile } from "../types";

interface DeleteChildDialogProps {
  child: ChildProfile;
  onClose: () => void;
  onDeleted: () => void;
}

// Вікно-підтвердження «🗑️ Видалити»
export default function DeleteChildDialog({
  child,
  onClose,
  onDeleted,
}: DeleteChildDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    const result = await deleteChildAction(child.id);
    if (result.success) {
      onDeleted();
    } else {
      setError(result.error || "Не вдалося видалити профіль.");
      setDeleting(false);
    }
  };

  return (
    <ModalShell
      label={`Видалення профілю ${child.child_name}`}
      onClose={onClose}
      closeDisabled={deleting}
    >
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 text-left max-w-md mx-auto">
        <h2 className="text-lg font-black text-slate-900">
          🗑️ Видалити профіль {child.child_name}?
        </h2>
        <p className="text-sm font-medium text-slate-600">
          Картку дитини буде видалено. Цю дію не можна скасувати.
        </p>

        {error && (
          <div
            className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold"
            role="alert"
          >
            ⚠️ {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex-1 py-2.5 border-2 border-slate-200 bg-white text-slate-700 text-xs font-black rounded-xl hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Скасувати
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            {deleting ? "Видаляємо..." : "Так, видалити"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
