"use client";

import React from "react";
import { usePdfDocument } from "../_hooks/usePdfDocument";
import PdfPage from "./PdfPage";
import BrowsePager from "./BrowsePager";
import { Skeleton } from "@/components/ui/skeleton";

interface PdfPagesProps {
  pdfUrl: string;
  from: number; // сторінки PDF
  to: number;
  // Зсув номерів книги; null — змісту немає, номери з книги невідомі
  pageOffset: number | null;
  // Книга без змісту: гортаємо по одній сторінці (адреса без &pages=…)
  browseHref: string | null;
}

// Сторінки книги одна під одною (і на телефоні, і на комп'ютері)
export default function PdfPages({
  pdfUrl,
  from,
  to,
  pageOffset,
  browseHref,
}: PdfPagesProps) {
  const { pdf, failed } = usePdfDocument(pdfUrl);

  if (failed) {
    return (
      <p className="p-4 rounded-2xl bg-white border-2 border-slate-300 text-xs font-medium text-slate-800 leading-normal">
        Сторінки книги не вдалося відкрити. Оновіть сторінку браузера. Якщо не
        допоможе — напишіть нам через форму внизу сайту.
      </p>
    );
  }

  if (!pdf) {
    return (
      <div role="status" aria-label="Відкриваємо сторінки книги">
        <Skeleton className="w-full aspect-[210/297] rounded-xl" />
      </div>
    );
  }

  const total = pdf.numPages;
  if (from > total) {
    return (
      <p className="p-4 rounded-2xl bg-white border-2 border-slate-300 text-xs font-medium text-slate-800 leading-normal">
        У цій книзі лише {total} сторінок. Поверніться до змісту й оберіть ще раз.
      </p>
    );
  }

  const pages: number[] = [];
  for (let n = from; n <= Math.min(to, total); n++) pages.push(n);

  const labelFor = (n: number) =>
    pageOffset === null ? `Сторінка ${n} з ${total}` : `с. ${n - pageOffset}`;

  return (
    <div className="space-y-6">
      {pages.map((n) => (
        <PdfPage key={n} pdf={pdf} pageNumber={n} label={labelFor(n)} />
      ))}
      {browseHref && (
        <BrowsePager browseHref={browseHref} page={from} total={total} />
      )}
    </div>
  );
}
