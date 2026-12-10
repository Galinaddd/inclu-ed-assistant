"use client";

import React from "react";
import ParagraphSelector from "./ParagraphSelector";
import ParagraphWorkspace from "./ParagraphWorkspace";
import { PendingZone } from "./DashboardNavigation";
import { useParagraphText } from "../_hooks/useParagraphText";
import type { BookData } from "../types";

// Робоча зона шляху «З підручника»: зміст книги і текст обраного параграфа.
// Форми вводу тут немає — матеріал береться з самого підручника.
// (Переглядач сторінок і кнопка «Адаптувати» з'являться на Кроці 3.)
export default function BookWorkspace({ activeBook }: { activeBook: BookData }) {
  const paragraph = useParagraphText();

  return (
    <PendingZone zone="workspace">
      <div className="space-y-5 w-full">
        <ParagraphSelector
          bookStructure={activeBook.book_structure}
          activeParagraph={paragraph.activeParagraph}
          setActiveParagraph={paragraph.setActiveParagraph}
          loadingParagraphs={false}
        />

        <ParagraphWorkspace
          activeParagraph={paragraph.activeParagraph}
          extractedText={paragraph.extractedText}
          loadingTextFromR2={paragraph.loadingTextFromR2}
        />
      </div>
    </PendingZone>
  );
}
