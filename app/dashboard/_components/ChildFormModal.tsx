"use client";

import React, { useState } from "react";
import ModalShell from "./ModalShell";
import ChildForm from "@/app/onboarding/_components/ChildForm";
import { useReferenceLists } from "@/app/onboarding/_hooks/useReferenceLists";
import { createChildAction, updateChildAction } from "../children-actions";
import type { ChildUpdateData } from "@/app/utils/supabase/children-mutations";
import type { ChildProfile } from "../types";

type ChildFormModalProps = {
  accountRole: "teacher" | "parent";
  onClose: () => void;
} & (
  | { mode: "create"; onCreated: (childId: string) => void }
  | { mode: "edit"; child: ChildProfile }
);

// Порожні поля для нової дитини — як на кроці 2 онбордингу
const EMPTY_VALUES = {
  childProfile: null,
  supportLevel: null,
  childAge: "",
  schoolClass: "1",
  programId: null,
};

// Вікно «+ Додати» / «✏️ Редагувати»: та сама форма ChildForm, що в онбордингу.
// create — поля порожні; edit — заповнені даними дитини з бази.
export default function ChildFormModal(props: ChildFormModalProps) {
  const { accountRole, onClose } = props;
  const refs = useReferenceLists();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fail = (message?: string) => {
    setError(message || "Не вдалося зберегти дані.");
    setSaving(false);
  };

  const handleSave = async (data: ChildUpdateData) => {
    setSaving(true);
    setError(null);

    if (props.mode === "create") {
      const result = await createChildAction(data);
      if (!result.success) return fail(result.error);
      props.onCreated(result.childId);
    } else {
      const result = await updateChildAction(props.child.id, data);
      if (!result.success) return fail(result.error);
    }
    onClose();
  };

  const child = props.mode === "edit" ? props.child : null;
  const initialValues = child
    ? {
        childName: child.child_name,
        isOwnChild: !!child.is_own_child,
        childProfile: child.child_profile,
        supportLevel: child.support_level,
        childAge: child.child_age ? String(child.child_age) : "",
        schoolClass: child.school_class ? String(child.school_class) : "1",
        programId: child.program_id,
      }
    : EMPTY_VALUES;

  return (
    <ModalShell
      label={child ? `Редагування профілю ${child.child_name}` : "Нова дитина"}
      onClose={onClose}
      closeDisabled={saving}
    >
      {(error || refs.refsError) && (
        <div
          className="mb-3 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium text-left"
          role="alert"
        >
          ⚠️ {error || refs.refsError}
        </div>
      )}
      <ChildForm
        role={accountRole}
        variant={props.mode}
        diagnosesList={refs.diagnosesList}
        supportLevelsList={refs.supportLevelsList}
        programsList={refs.programsList}
        loadingRefs={refs.loadingRefs}
        submitLoading={saving}
        onBack={onClose}
        onComplete={handleSave}
        initialValues={initialValues}
        onChangeValues={() => {}}
      />
    </ModalShell>
  );
}
