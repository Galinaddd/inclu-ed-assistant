// Читання текстового шару PDF у браузері (pdf.js). Лише для Структуризатора:
// дістаємо рядки сторінки й числа біля країв (номер сторінки з книги).
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { PageLines } from "./types";

// Частка висоти сторінки зверху й знизу, де шукаємо номер сторінки
const EDGE_ZONE = 0.1;

interface PositionedText {
  str: string;
  x: number;
  y: number;
  width: number;
}

export async function openPdf(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  }
  // Копія буфера: pdf.js забирає його у воркер, а файл ще потрібен для R2
  return pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) }).promise;
}

export async function readPageLines(
  pdf: PDFDocumentProxy,
  pdfPage: number,
): Promise<PageLines> {
  const page = await pdf.getPage(pdfPage);
  const height = page.getViewport({ scale: 1 }).height;
  const content = await page.getTextContent();

  const texts: PositionedText[] = [];
  for (const item of content.items) {
    if (!("str" in item) || !item.str.trim()) continue;
    texts.push({
      str: item.str,
      x: item.transform[4],
      y: item.transform[5],
      width: item.width,
    });
  }

  const edgeNumbers = texts
    .filter((t) => /^\d{1,3}$/.test(t.str.trim()))
    .filter((t) => t.y < height * EDGE_ZONE || t.y > height * (1 - EDGE_ZONE))
    .map((t) => Number(t.str.trim()));

  return { pdfPage, lines: groupIntoLines(texts), edgeNumbers };
}

// Шматки тексту з однаковою висотою (±3) — один рядок; зверху вниз, зліва направо
function groupIntoLines(texts: PositionedText[]): string[] {
  const rows: PositionedText[][] = [];
  const sorted = [...texts].sort((a, b) => b.y - a.y || a.x - b.x);
  for (const t of sorted) {
    const row = rows.find((r) => Math.abs(r[0].y - t.y) <= 3);
    if (row) row.push(t);
    else rows.push([t]);
  }

  return rows
    .map((row) => {
      row.sort((a, b) => a.x - b.x);
      let line = "";
      let prevEnd = -Infinity;
      for (const t of row) {
        // Великий проміжок між шматками — пробіл, щільно — одне слово
        line += line && t.x - prevEnd > 1.5 ? ` ${t.str}` : t.str;
        prevEnd = t.x + t.width;
      }
      return line.replace(/\s+/g, " ").trim();
    })
    .filter(Boolean);
}
