"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { adaptMaterialAction } from "../actions";
import { NO_SUBJECT } from "@/app/utils/ai/prompt-templates";
import type {
  AdaptationFormData,
  ChildProfile,
  DashboardUserRole,
  SubjectData,
} from "../types";

interface AdaptationContext {
  activeChild: ChildProfile | null;
  activeSubject: SubjectData | null;
  userRole: DashboardUserRole;
}

// Стан і запуск ШІ-адаптації матеріалу
export function useAdaptation() {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [aiResponse, setAiResponse] = useState<string>("");
  const [aiErrorMessage, setAiErrorMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const submitAdaptation = async (
    formData: AdaptationFormData,
    { activeChild, activeSubject, userRole }: AdaptationContext,
  ) => {
    if (!activeChild) return;

    setIsGenerating(true);
    setAiErrorMessage(null);
    setAiResponse("");

    startTransition(async () => {
      try {
        const refDiag = activeChild.ref_diagnoses;

        const result = await adaptMaterialAction({
          text: formData.tab === "text" ? formData.text : `[Файл завантажено]`,
          userRole: userRole,
          subjectName: activeSubject
            ? activeSubject.subject_name
            : NO_SUBJECT,
          contentType: formData.tab as "text" | "attachment" | "test",
          clientChildData: {
            id: activeChild.id,
            school_class: activeChild.school_class || 1,
            support_level: activeChild.support_level || 1,
            child_age: activeChild.child_age || 7,
            diagnosis_code: refDiag?.code || "NONE",
            diagnosis_title: refDiag?.title || "Без особливих освітніх потреб",
          },
        });

        if (result.success && result.aiText) {
          setAiResponse(result.aiText);
          router.refresh(); // новий баланс кредитів у шапці
        } else {
          setAiErrorMessage(
            result.error || "Сталася помилка під час генерації ШІ.",
          );
        }
      } catch (err) {
        setAiErrorMessage(
          (err as Error).message || "Непередбачена помилка сервера.",
        );
      } finally {
        setIsGenerating(false);
      }
    });
  };

  return {
    aiResponse,
    aiErrorMessage,
    isGenerating,
    submitAdaptation,
  };
}
