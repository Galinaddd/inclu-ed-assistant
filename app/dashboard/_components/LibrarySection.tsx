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
import BookWorkspace from "./BookWorkspace";
import type {
  ChildProfile,
  DashboardUserRole,
  MaterialSource,
} from "../types";

interface LibrarySectionProps {
  child: ChildProfile;
  source: MaterialSource;
  subjectId: string | null;
  bookId: string | null;
  currentPages: string | null; // пункт змісту, з якого повернулися з читалки
  userRole: DashboardUserRole;
}

// Рідна дитина вчителя отримує формат «для дому», як у батьків
function getOutputRole(userRole: DashboardUserRole, child: ChildProfile) {
  return userRole === "teacher" && child.is_own_child ? "family" : userRole;
}

// Серверна частина правої панелі.
// «Свій матеріал» → одразу форма, без предметів і книг.
// «З підручника» → предмети, книги, а форма — лише коли книгу обрано.
// Предмети й книги вантажаться паралельно, бо обидва id вже є в адресі.
export default async function LibrarySection({
  child,
  source,
  subjectId,
  bookId,
  currentPages,
  userRole,
}: LibrarySectionProps) {
  if (source === "own") {
    return (
      <AdaptationWorkspace
        key={`${child.id}-own`}
        activeChild={child}
        userRole={getOutputRole(userRole, child)}
      />
    );
  }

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

      {activeBook && (
        <BookWorkspace
          key={activeBook.id}
          childId={child.id}
          activeBook={activeBook}
          currentPages={currentPages}
        />
      )}
    </div>
  );
}

// Заглушка для першого завантаження правої панелі
// («Свій матеріал» нічого з бази не чекає, тож заглушка йому не потрібна)
export function LibrarySectionSkeleton({
  child,
  source,
  hasSubject,
}: {
  child: ChildProfile;
  source: MaterialSource;
  hasSubject: boolean;
}) {
  if (source === "own") return null;
  return (
    <div className="space-y-5 w-full">
      <SubjectSelectorSkeleton schoolClass={child.school_class} />
      {hasSubject && <BookSelectorSkeleton />}
    </div>
  );
}
