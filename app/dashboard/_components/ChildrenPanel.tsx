"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import ChildCard from "./ChildCard";
import ChildCardActions from "./ChildCardActions";
import ChildFormModal from "./ChildFormModal";
import DeleteChildDialog from "./DeleteChildDialog";
import { useDashboardNavigation } from "./DashboardNavigation";
import { PARENT_CHILDREN_LIMIT, type ChildProfile } from "../types";

interface ChildrenPanelProps {
  childrenList: ChildProfile[];
  activeChildId: string | null;
  accountRole: "teacher" | "parent";
}

// Ліва панель дашборду — список карток учнів (дані приходять із сервера)
export default function ChildrenPanel({
  childrenList,
  activeChildId,
  accountRole,
}: ChildrenPanelProps) {
  const router = useRouter();
  const { selectChild } = useDashboardNavigation();
  const [editingChild, setEditingChild] = useState<ChildProfile | null>(null);
  const [deletingChild, setDeletingChild] = useState<ChildProfile | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Ліміт дітей діє лише для батьків
  const limitReached =
    accountRole === "parent" && childrenList.length >= PARENT_CHILDREN_LIMIT;

  const handleDeleted = () => {
    setDeletingChild(null);
    // Скидаємо вибір в адресі, щоб не лишилось посилання на видалену дитину
    router.replace("/dashboard", { scroll: false });
  };

  return (
    <div className="lg:col-span-4 flex flex-col gap-4 w-full">
      <div className="bg-card border-2 border-border p-5 rounded-3xl shadow-xs text-left w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-black text-base text-foreground flex items-center gap-2">
            🧠 Налаштування ШІ-адаптації
          </h2>
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            disabled={limitReached}
            className="text-[11px] font-black bg-secondary hover:bg-secondary/80 text-foreground px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Додати
          </button>
        </div>
        {limitReached && (
          <p className="-mt-2 mb-3 text-[11px] font-bold text-muted-foreground/70">
            Ліміт: {PARENT_CHILDREN_LIMIT} дитини. Щоб додати нову, видаліть
            одну з карток.
          </p>
        )}

        {childrenList.length > 0 ? (
          <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto pb-3 lg:pb-0 max-h-none lg:max-w-none lg:max-h-[500px] snap-x snap-mandatory pr-1 scrollbar-thin">
            {childrenList.map((child) => {
              const isActive = activeChildId === child.id;
              return (
                <div
                  key={child.id}
                  className="relative snap-center shrink-0 w-[260px] lg:w-full"
                >
                  <ChildCard
                    child={child}
                    isActive={isActive}
                    showOwnChildBadge={
                      accountRole === "teacher" && !!child.is_own_child
                    }
                    onSelect={(c) => selectChild(c.id)}
                  />
                  {isActive && (
                    <ChildCardActions
                      childName={child.child_name}
                      onEdit={() => setEditingChild(child)}
                      onDelete={() => setDeletingChild(child)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-xs font-bold text-muted-foreground/60">
            Немає доданих профілів дітей.
          </div>
        )}
      </div>

      {isAdding && (
        <ChildFormModal
          mode="create"
          accountRole={accountRole}
          onClose={() => setIsAdding(false)}
          // Нова дитина одразу стає обраною
          onCreated={(childId) => selectChild(childId)}
        />
      )}
      {editingChild && (
        <ChildFormModal
          mode="edit"
          child={editingChild}
          accountRole={accountRole}
          onClose={() => setEditingChild(null)}
        />
      )}
      {deletingChild && (
        <DeleteChildDialog
          child={deletingChild}
          onClose={() => setDeletingChild(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
