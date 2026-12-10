import React from "react";

export type ChildFormVariant = "onboarding" | "create" | "edit";

const MODAL_TITLES: Record<Exclude<ChildFormVariant, "onboarding">, string> = {
  create: "➕ Нова дитина",
  edit: "✏️ Редагування профілю",
};

// Шапка форми дитини: в онбордингу — прогрес і «Крок 2», у вікнах дашборду — заголовок
export default function ChildFormHeader({
  variant,
}: {
  variant: ChildFormVariant;
}) {
  if (variant !== "onboarding") {
    return (
      <div className="text-center space-y-1">
        <h2 className="text-xl font-black text-slate-900">
          {MODAL_TITLES[variant]}
        </h2>
      </div>
    );
  }

  return (
    <>
      <div className="w-full flex gap-3" aria-hidden="true">
        <div className="h-2 flex-1 bg-emerald-700 rounded-full" />
        <div className="h-2 flex-1 bg-emerald-700 rounded-full animate-pulse" />
      </div>

      <div className="text-center space-y-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-md inline-block">
          Крок 2. Особливості учня
        </span>
        <h2 className="text-xl font-black text-slate-900">
          Налаштування профілю навчання
        </h2>
      </div>
    </>
  );
}
