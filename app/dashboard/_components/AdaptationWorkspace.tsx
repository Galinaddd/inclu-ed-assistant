"use client";

import React, { useState } from "react";
import MainFormContainer from "./MainFormContainer";
import { PendingZone } from "./DashboardNavigation";
import { useAdaptation } from "../_hooks/useAdaptation";
import type {
  AdaptationFormData,
  ChildProfile,
  DashboardUserRole,
} from "../types";

interface AdaptationWorkspaceProps {
  activeChild: ChildProfile;
  userRole: DashboardUserRole;
}

// Робоча зона шляху «Свій матеріал»: форма (текст / фото / питання) і результат.
// Предмет не обирається — ШІ сам визначає, що це за матеріал.
// Батько передає key з id дитини, тож при зміні дитини стан скидається сам.
export default function AdaptationWorkspace({
  activeChild,
  userRole,
}: AdaptationWorkspaceProps) {
  const [inputText, setInputText] = useState("");
  const adaptation = useAdaptation();

  const handleFormSubmit = (formData: AdaptationFormData) =>
    adaptation.submitAdaptation(formData, {
      activeChild,
      activeSubject: null,
      userRole,
    });

  return (
    <PendingZone zone="workspace">
      <MainFormContainer
        inputText={inputText}
        setInputText={setInputText}
        loadingTextFromR2={false}
        isGenerating={adaptation.isGenerating}
        userRole={userRole}
        schoolClass={activeChild.school_class}
        onSubmit={handleFormSubmit}
        aiResponse={adaptation.aiResponse}
        errorMessage={adaptation.aiErrorMessage}
      />
    </PendingZone>
  );
}
