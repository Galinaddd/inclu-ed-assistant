"use client";

import React from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

// Галочка «Це моя рідна дитина» — показується лише вчителю
export default function OwnChildCheckbox({
  registration,
  disabled,
}: {
  registration: UseFormRegisterReturn;
  disabled?: boolean;
}) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-xl border-2 border-slate-200 bg-slate-50/60 cursor-pointer hover:border-slate-300 transition">
      <input
        type="checkbox"
        {...registration}
        disabled={disabled}
        className="mt-0.5 h-4 w-4 accent-emerald-700 cursor-pointer shrink-0"
      />
      <span className="text-left">
        <span className="block text-xs font-black text-slate-800">
          🏠 Це моя рідна дитина
        </span>
        <span className="block text-[11px] font-medium text-slate-500 mt-0.5">
          Матеріали для неї готуватимуться у форматі «для дому»: спрощений
          текст, картки, казка та поради.
        </span>
      </span>
    </label>
  );
}
