"use client";

import React, { useState } from "react";
import ModalShell from "@/app/dashboard/_components/ModalShell";
import { changeRoleAction, type AccountRole } from "../actions";
import { ROLE_INFO, describeRoleChange } from "./roleInfo";

interface ConfirmRoleDialogProps {
  newRole: AccountRole;
  onCancel: () => void;
  onDone: () => void;
}

// Вікно-підтвердження зміни ролі з поясненням, що зміниться
export default function ConfirmRoleDialog({
  newRole,
  onCancel,
  onDone,
}: ConfirmRoleDialogProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const info = ROLE_INFO[newRole];

  const handleConfirm = async () => {
    setSaving(true);
    setError(null);
    const result = await changeRoleAction(newRole);
    if (result.success) {
      onDone();
    } else {
      setError(result.error || "Не вдалося змінити роль.");
      setSaving(false);
    }
  };

  return (
    <ModalShell
      label="Підтвердження зміни ролі"
      onClose={onCancel}
      closeDisabled={saving}
    >
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 text-left max-w-md mx-auto">
        <h2 className="text-lg font-black text-slate-900">
          Змінити роль на «{info.icon} {info.label}»?
        </h2>
        <ul className="space-y-2 text-sm font-medium text-slate-600 list-disc pl-5">
          {describeRoleChange(newRole).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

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
            onClick={onCancel}
            disabled={saving}
            className="flex-1 py-2.5 border-2 border-slate-200 bg-white text-slate-700 text-xs font-black rounded-xl hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Скасувати
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={saving}
            className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            {saving ? "Зберігаємо..." : "Так, змінити"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
