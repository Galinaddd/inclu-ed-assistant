// pdf.js у браузері: підвантажуємо бібліотеку лише коли треба й один раз
// вказуємо воркер. Спільне для Структуризатора й читалки.

export async function getPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  }
  return pdfjs;
}
