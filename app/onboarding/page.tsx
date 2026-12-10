"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClientConnection } from "../utils/supabase/client";

import RoleForm from "./_components/RoleForm";
import ChildForm from "./_components/ChildForm";
import { submitOnboardingAction } from "./actions";
import { useReferenceLists } from "./_hooks/useReferenceLists";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClientConnection();

  // Керування кроками/формами
  const [step, setStep] = useState<1 | 2>(1);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Списки довідників МОН
  const {
    diagnosesList,
    supportLevelsList,
    programsList,
    loadingRefs,
    refsError,
  } = useReferenceLists();

  // Головний стейт ролі
  const [role, setRole] = useState<"teacher" | "parent" | null>(null);

  const [childName, setChildName] = useState<string>("");
  const [childProfile, setChildProfile] = useState<string | null>(null);
  const [supportLevel, setSupportLevel] = useState<number | null>(null);
  const [programId, setProgramId] = useState<string | null>(null);
  const [childAge, setChildAge] = useState<string>("");
  const [schoolClass, setSchoolClass] = useState<string>("1");

  const handleRoleComplete = (chosenRole: "teacher" | "parent") => {
    setRole(chosenRole);
    setErrorMessage(null);
    setStep(2);
  };

  const handleChildComplete = async (childData: {
    childName: string;
    childProfile: string;
    supportLevel: number;
    childAge: number | null;
    schoolClass: number;
    programId: string | null;
    isOwnChild: boolean;
  }) => {
    setSubmitLoading(true);
    setErrorMessage(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Користувача не знайдено.");

      if (!role) {
        setStep(1);
        throw new Error("Втрачено роль користувача. Оберіть її заново.");
      }

      const response = await submitOnboardingAction({
        userId: user.id,
        role: role,
        childName: childData.childName,
        childProfile: childData.childProfile,
        supportLevel: childData.supportLevel,
        childAge: childData.childAge,
        schoolClass: childData.schoolClass,
        programId: childData.programId,
        isOwnChild: childData.isOwnChild,
      });

      if (response.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setErrorMessage(response.error || "Сталася помилка при збереженні.");
        setSubmitLoading(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Помилка з'єднання з сервером.");
      setSubmitLoading(false);
    }
  };

  return (
    <main
      className="min-h-[calc(100vh-88px)] bg-[#FAF9F6] font-sans text-slate-900 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden"
      aria-label="Сторінка налаштування інклюзивного кабінету"
    >
      <h1 className="sr-only">IncluEdAssistant.ai — Налаштування</h1>

      {(errorMessage || refsError) && (
        <div
          className="w-full max-w-xl mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium text-left animate-in fade-in"
          role="alert"
        >
          ⚠️ {errorMessage || refsError}
        </div>
      )}

      {step === 1 && (
        <RoleForm onComplete={handleRoleComplete} initialRole={role} />
      )}

      {step === 2 && (
        <ChildForm
          role={role!}
          diagnosesList={diagnosesList}
          supportLevelsList={supportLevelsList}
          programsList={programsList}
          loadingRefs={loadingRefs}
          submitLoading={submitLoading}
          onBack={() => setStep(1)}
          onComplete={handleChildComplete}
          initialValues={{
            childProfile,
            supportLevel,
            childAge,
            schoolClass,
            programId,
          }}
          onChangeValues={(vals) => {
            if (vals.childName !== undefined) setChildName(vals.childName);
            if (vals.childProfile !== undefined)
              setChildProfile(vals.childProfile);
            if (vals.supportLevel !== undefined)
              setSupportLevel(vals.supportLevel);
            if (vals.childAge !== undefined) setChildAge(vals.childAge);
            if (vals.schoolClass !== undefined)
              setSchoolClass(vals.schoolClass);
            if (vals.programId !== undefined) setProgramId(vals.programId);
          }}
        />
      )}
    </main>
  );
}
