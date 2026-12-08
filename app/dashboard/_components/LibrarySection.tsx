import React from "react";
import { createAdminServerConnection } from "@/app/utils/supabase/server";
import {
  getBooksForSubject,
  getSubjectsForChild,
} from "@/app/utils/supabase/dashboard-queries";
import SubjectPicker from "./SubjectPicker";
import SubjectSelectorSkeleton from "./SubjectSelectorSkeleton";
import BookSelectorSkeleton from "./BookSelectorSkeleton";
import BooksPanel, { PendingBooksSkeleton } from "./BooksPanel";
import AdaptationWorkspace from "./AdaptationWorkspace";
import type { ChildProfile, DashboardUserRole } from "../types";

interface LibrarySectionProps {
  child: ChildProfile;
  subjectId: string | null;
  bookId: string | null;
  userRole: DashboardUserRole;
}

// Серверна частина правої панелі: предмети, підручники, робоча зона.
// Предмети й книги вантажаться паралельно, бо обидва id вже є в адресі.
export default async function LibrarySection({
  child,
  subjectId,
  bookId,
  userRole,
}: LibrarySectionProps) {
  // Як і раніше в екшенах: довідники читаються адмінським клієнтом
  const supabase = await createAdminServerConnection();
  const [subjects, books] = await Promise.all([
    getSubjectsForChild(supabase, child),
    subjectId && child.school_class
      ? getBooksForSubject(supabase, subjectId, child.school_class)
      : Promise.resolve([]),
  ]);

  // Довіряємо адресі лише тоді, коли такий предмет/книга справді є у списку
  const activeSubject = subjects.find((s) => s.id === subjectId) ?? null;
  const activeBook = activeSubject
    ? (books.find((b) => b.id === bookId) ?? null)
    : null;

  // Рідна дитина вчителя отримує формат «для дому», як у батьків
  const outputRole: DashboardUserRole =
    userRole === "teacher" && child.is_own_child ? "family" : userRole;

  return (
    <div className="space-y-5 w-full">
      <SubjectPicker
        childName={child.child_name}
        subjects={subjects}
        activeSubject={activeSubject}
      />

      {activeSubject ? (
        <BooksPanel
          child={child}
          subject={activeSubject}
          books={books}
          activeBook={activeBook}
        />
      ) : (
        <PendingBooksSkeleton />
      )}

      <AdaptationWorkspace
        key={`${child.id}-${activeSubject?.id ?? ""}-${activeBook?.id ?? ""}`}
        activeChild={child}
        activeSubject={activeSubject}
        activeBook={activeBook}
        userRole={outputRole}
      />
    </div>
  );
}

// Заглушка для першого завантаження правої панелі
export function LibrarySectionSkeleton({
  child,
  hasSubject,
}: {
  child: ChildProfile;
  hasSubject: boolean;
}) {
  return (
    <div className="space-y-5 w-full">
      <SubjectSelectorSkeleton schoolClass={child.school_class} />
      {hasSubject && <BookSelectorSkeleton />}
    </div>
  );
}
