"use client";

import { useEffect, useState } from "react";
import type { ParagraphData } from "../types";

// Будує публічну URL-адресу файлу в R2
function buildR2PublicUrl(path: string) {
  const publicDomain = process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN || "";
  const cleanDomain = publicDomain.endsWith("/")
    ? publicDomain.slice(0, -1)
    : publicDomain;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanDomain}${cleanPath}`;
}

// Активний параграф + автоматичне стягування його тексту з R2
export function useParagraphText() {
  const [activeParagraph, setActiveParagraph] = useState<ParagraphData | null>(
    null,
  );
  const [extractedText, setExtractedText] = useState("");
  const [loadingTextFromR2, setLoadingTextFromR2] = useState(false);

  useEffect(() => {
    if (!activeParagraph) return;

    const abortController = new AbortController();

    const fetchR2Content = async () => {
      setLoadingTextFromR2(true);
      try {
        const path = activeParagraph.raw_text || "";

        if (path && (path.startsWith("source-books") || path.includes(".md"))) {
          const response = await fetch(buildR2PublicUrl(path), {
            signal: abortController.signal,
            mode: "cors",
          });

          if (!response.ok) {
            throw new Error(
              `Не вдалося завантажити текст параграфа (Код: ${response.status})`,
            );
          }

          setExtractedText(await response.text());
        } else {
          setExtractedText(path);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Помилка при читанні параграфа з R2:", err);
          setExtractedText(
            "Не вдалося завантажити оригінальний вміст параграфа.",
          );
        }
      } finally {
        setLoadingTextFromR2(false);
      }
    };

    fetchR2Content();

    return () => {
      abortController.abort();
    };
  }, [activeParagraph]);

  return {
    activeParagraph,
    setActiveParagraph,
    extractedText,
    setExtractedText,
    loadingTextFromR2,
  };
}
