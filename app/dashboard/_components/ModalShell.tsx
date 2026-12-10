"use client";

import React, { useEffect } from "react";

interface ModalShellProps {
  label: string; // Назва вікна для екранних зчитувачів
  onClose: () => void;
  closeDisabled?: boolean; // Не закривати, поки йде збереження
  children: React.ReactNode;
}

// Спільна «рамка» модального вікна: затемнений фон, Escape, клік поза вікном
export default function ModalShell({
  label,
  onClose,
  closeDisabled = false,
  children,
}: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !closeDisabled) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, closeDisabled]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={() => !closeDisabled && onClose()}
      />
      <div className="relative z-10 w-full max-w-xl max-h-[95vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        {children}
      </div>
    </div>
  );
}
