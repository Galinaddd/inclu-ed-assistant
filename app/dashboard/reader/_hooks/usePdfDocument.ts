"use client";

import { useEffect, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { getPdfjs } from "@/app/utils/books/get-pdfjs";

// Відкриває PDF книги за тимчасовим посиланням. Не вантажить файл цілком:
// pdf.js бере з R2 лише шматки потрібних сторінок (Range-запити).
export function usePdfDocument(url: string) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;

    (async () => {
      try {
        const pdfjs = await getPdfjs();
        if (cancelled) return;
        const loading = pdfjs.getDocument({
          url,
          disableAutoFetch: true, // не докачувати решту книги у фоні
          disableStream: true, // лише шматками, а не потоком усього файлу
        });
        task = loading;
        const doc = await loading.promise;
        if (!cancelled) setPdf(doc);
      } catch (error) {
        if (cancelled) return;
        console.error("Не вдалося відкрити PDF книги:", (error as Error).message);
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      task?.destroy();
    };
  }, [url]);

  return { pdf, failed };
}
