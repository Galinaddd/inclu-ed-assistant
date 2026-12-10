"use client";

import React from "react";
import ParagraphSelector from "./ParagraphSelector";
import ParagraphWorkspace from "./ParagraphWorkspace";
import MainFormContainer from "./MainFormContainer";
import { PendingZone } from "./DashboardNavigation";
import { useParagraphText } from "../_hooks/useParagraphText";
import { useAdaptation } from "../_hooks/useAdaptation";
import type {
  AdaptationFormData,
  BookData,
  ChildProfile,
  DashboardUserRole,
  SubjectData,
} from "../types";

interface AdaptationWorkspaceProps {
  activeChild: ChildProfile;
  activeSubject: SubjectData | null;
  activeBook: BookData | null;
  userRole: DashboardUserRole;
}

// Робоча зона: параграф, його текст і форма ШІ-адаптації.
// Батько передає key з id дитини/предмета/книги, тож при зміні вибору
// цей блок монтується заново і його стан скидається сам.
export default function AdaptationWorkspace({
  activeChild,
  activeSubject,
  activeBook,
  userRole,
}: AdaptationWorkspaceProps) {
  const paragraph = useParagraphText();
  const adaptation = useAdaptation();

  const handleFormSubmit = (formData: AdaptationFormData) =>
    adaptation.submitAdaptation(formData, {
      activeChild,
      activeSubject,
      userRole,
    });

  return (
    <PendingZone zone="workspace">
      <div className="space-y-5 w-full">
        {activeBook && (
          <ParagraphSelector
            bookStructure={activeBook.book_structure}
            activeParagraph={paragraph.activeParagraph}
            setActiveParagraph={paragraph.setActiveParagraph}
            loadingParagraphs={false}
          />
        )}

        <ParagraphWorkspace
          activeParagraph={paragraph.activeParagraph}
          extractedText={paragraph.extractedText}
          loadingTextFromR2={paragraph.loadingTextFromR2}
        />

        <MainFormContainer
          inputText={paragraph.extractedText}
          setInputText={paragraph.setExtractedText}
          loadingTextFromR2={paragraph.loadingTextFromR2}
          isGenerating={adaptation.isGenerating}
          userRole={userRole}
          onSubmit={handleFormSubmit}
          aiResponse={adaptation.aiResponse}
          errorMessage={adaptation.aiErrorMessage}
        />
      </div>
    </PendingZone>
  );
}
