"use client";

import React from "react";
import BookToc from "./book-toc/BookToc";
import { PendingZone } from "./DashboardNavigation";
import type { BookData } from "../types";

// Робоча зона шляху «З підручника»: зміст обраної книги.
// Пункт змісту відкривається на окремій сторінці-читалці (/dashboard/reader).
export default function BookWorkspace({
  childId,
  activeBook,
  currentPages,
}: {
  childId: string;
  activeBook: BookData;
  currentPages: string | null;
}) {
  return (
    <PendingZone zone="workspace">
      <BookToc
        childId={childId}
        bookId={activeBook.id}
        structure={activeBook.book_structure}
        currentPages={currentPages}
      />
    </PendingZone>
  );
}
