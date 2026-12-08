"use client";

import React, { useState } from "react";
import BookSelector from "./BookSelector";
import BookSelectorSkeleton from "./BookSelectorSkeleton";
import UploadBookModal from "./UploadBookModal";
import { PendingZone, useDashboardNavigation } from "./DashboardNavigation";
import type { BookData, ChildProfile, SubjectData } from "../types";

interface BooksPanelProps {
  child: ChildProfile;
  subject: SubjectData;
  books: BookData[];
  activeBook: BookData | null;
}

// Полиця підручників обраного предмета + модалка додавання книги
export default function BooksPanel({
  child,
  subject,
  books,
  activeBook,
}: BooksPanelProps) {
  const { selectBook, refresh } = useDashboardNavigation();
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  return (
    <>
      <PendingZone zone="books">
        <BookSelector
          subjectName={subject.subject_name}
          books={books}
          activeBook={activeBook}
          setActiveBook={(book) => book && selectBook(book.id)}
          setIsUploadOpen={setIsUploadOpen}
          // Realtime сповістив, що книга оновилася: перечитуємо дані з сервера
          onBookUpdate={refresh}
        />
      </PendingZone>

      <UploadBookModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        subjectId={subject.id}
        subjectName={subject.subject_name}
        schoolClass={child.school_class || 0}
        programId={child.program_id || null}
      />
    </>
  );
}

// Показується, коли предмет щойно обрали вперше і книги ще вантажаться
export function PendingBooksSkeleton() {
  const { pendingLevel } = useDashboardNavigation();
  return pendingLevel === "subject" ? <BookSelectorSkeleton /> : null;
}
