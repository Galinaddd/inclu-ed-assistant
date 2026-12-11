"use client";

import React, { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

interface PdfPageProps {
  pdf: PDFDocumentProxy;
  pageNumber: number; // сторінка PDF
  label: string; // «с. 6» або «Сторінка 6 з 120» — лише для програм читання з екрана
}

const A4_RATIO = 297 / 210;
const MAX_PIXEL_RATIO = 2; // чіткість на телефоні без зайвої пам'яті

// Одна сторінка книги. Малюється, лише коли до неї доходить прокрутка;
// до того — сірий прямокутник того ж розміру (нічого не «стрибає»).
export default function PdfPage({ pdf, pageNumber, label }: PdfPageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(A4_RATIO);
  const [status, setStatus] = useState<"waiting" | "done" | "error">("waiting");

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    async function draw() {
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled || !wrap || !canvas) return;
        const base = page.getViewport({ scale: 1 });
        setRatio(base.height / base.width);
        const pixelRatio = Math.min(
          window.devicePixelRatio || 1,
          MAX_PIXEL_RATIO,
        );
        const viewport = page.getViewport({
          scale: (wrap.clientWidth * pixelRatio) / base.width,
        });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
        if (!cancelled) setStatus("done");
      } catch (error) {
        if (
          cancelled ||
          (error as Error)?.name === "RenderingCancelledException"
        )
          return;
        console.error(
          `Сторінка ${pageNumber} не намалювалася:`,
          (error as Error).message,
        );
        setStatus("error");
      }
    }

    // Починаємо трохи заздалегідь, щоб сторінка була готова, поки до неї гортають
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        draw();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(wrap);

    return () => {
      cancelled = true;
      observer.disconnect();
      renderTask?.cancel();
    };
  }, [pdf, pageNumber]);

  return (
    // Видимого підпису немає: номер надрукований на самій сторінці книги.
    // Номер лишається для програм читання з екрана (aria-label).
    <div
      ref={wrapRef}
      className="relative w-full rounded-xl overflow-hidden border-2 border-slate-300 bg-slate-200"
      style={{ aspectRatio: `1 / ${ratio}` }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Сторінка підручника, ${label}`}
        className={`absolute inset-0 w-full h-full bg-white ${status === "done" ? "" : "invisible"}`}
      />
      {status === "error" && (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs font-medium text-slate-800 leading-normal">
          Цю сторінку не вдалося показати. Оновіть сторінку браузера.
        </p>
      )}
    </div>
  );
}
