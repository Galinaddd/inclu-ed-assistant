"use client";

import React, { useState } from "react";
import ConfirmRoleDialog from "./ConfirmRoleDialog";
import { ROLE_INFO } from "./roleInfo";
import type { AccountRole } from "../actions";

const ROLES: AccountRole[] = ["teacher", "parent"];

// Вибір ролі акаунта. Зберігається лише після підтвердження у вікні.
export default function RoleSwitcher({
  currentRole,
}: {
  currentRole: AccountRole;
}) {
  const [selected, setSelected] = useState<AccountRole>(currentRole);
  const [confirming, setConfirming] = useState(false);

  return (
    <section className="bg-card border-2 border-border p-5 md:p-6 rounded-3xl shadow-xs space-y-4">
      <h2 className="font-black text-base text-foreground">
        Я користуюся сервісом як:
      </h2>

      <div className="space-y-2" role="radiogroup" aria-label="Роль акаунта">
        {ROLES.map((role) => {
          const info = ROLE_INFO[role];
          const isSelected = selected === role;
          return (
            <label
              key={role}
              className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                isSelected
                  ? "bg-emerald-active/10 border-emerald-active"
                  : "bg-white border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="account-role"
                value={role}
                checked={isSelected}
                onChange={() => setSelected(role)}
                className="mt-1 h-4 w-4 accent-emerald-700 cursor-pointer shrink-0"
              />
              <span className="text-left">
                <span className="block text-sm font-black text-slate-900">
                  {info.icon} {info.label}
                  {role === currentRole && (
                    <span className="ml-2 text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-black uppercase tracking-wider align-middle">
                      Зараз
                    </span>
                  )}
                </span>
                <span className="block text-xs font-medium text-slate-500 mt-1">
                  Результат: {info.tabs}.
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={selected === currentRole}
        className="w-full sm:w-auto px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Змінити роль
      </button>

      {confirming && (
        <ConfirmRoleDialog
          newRole={selected}
          onCancel={() => {
            setConfirming(false);
            setSelected(currentRole);
          }}
          onDone={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
