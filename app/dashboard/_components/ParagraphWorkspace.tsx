// 📂 Шлях до файлу: app/components/ParagraphWorkspace.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Volume2, Copy, Check } from "lucide-react";
import { Marked } from "marked";
import DOMPurify from "dompurify";

interface ParagraphWorkspaceProps {
  activeParagraph: any | null;
  extractedText: string;
  loadingTextFromR2: boolean;
}

const markedInstance = new Marked({
  breaks: true,
  gfm: true,
});

export default function ParagraphWorkspace({
  activeParagraph,
  extractedText,
  loadingTextFromR2,
}: ParagraphWorkspaceProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeParagraph]);

  // 🔥 РЕНДЕРЕР ЧИСТОГО ОРИГІНАЛЬНОГО МАРКДАУНУ З ЛАМИ
  const formattedHtml = useMemo(() => {
    if (!extractedText || !activeParagraph) return "";
    try {
      const publicDomain = process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN || "";
      const cleanDomain = publicDomain.endsWith("/")
        ? publicDomain.slice(0, -1)
        : publicDomain;

      const currentPathUrl =
        activeParagraph.raw_text || activeParagraph.r2_path || "";
      const bookBaseMatch = currentPathUrl.match(/(books\/content\/[^/]+)/);
      const bookBasePath = bookBaseMatch ? bookBaseMatch : "";

      // Єдина дія: підставляємо абсолютний шлях до твого R2 сховища для картинок
      const fixedMarkdown = extractedText.replace(
        /!\[([^\]]*)\]\((.*?)\)/g,
        (match, alt, src) => {
          if (src.startsWith("http://") || src.startsWith("https://")) {
            return match;
          }
          const imageName = src.split("/").pop() || src;
          return `![${alt}](${cleanDomain}/${bookBasePath}/images/${imageName})`;
        },
      );

      // Чистий, безпечний синхронний парсинг без модифікації емодзі чи схем
      const rawHtml = markedInstance.parse(fixedMarkdown);
      return DOMPurify.sanitize(rawHtml as string);
    } catch (err) {
      console.error("Помилка відображення оригінального маркдауну:", err);
      return extractedText;
    }
  }, [extractedText, activeParagraph]);

  if (!activeParagraph) return null;

  const handleCopy = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Не вдалося скопіювати текст:", err);
    }
  };

  const handleSpeech = () => {
    if (
      !extractedText ||
      typeof window === "undefined" ||
      !window.speechSynthesis
    )
      return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const cleanText = extractedText.replace(/[#*`\-_[\]()]/g, "").trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "uk-UA";

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-card border-2 border-slate-200 p-6 rounded-3xl shadow-xs text-left w-full space-y-4 mt-2 animate-in zoom-in-95 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
            {activeParagraph.chapter_title || "Розділ"}
          </span>
          <h4 className="font-black text-base text-slate-900 mt-1.5">
            📄 Матеріал: Параграф №{activeParagraph.paragraph_number || ""}
          </h4>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSpeech}
            disabled={loadingTextFromR2 || !extractedText}
            className={`text-xs font-bold px-3 py-2 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-1.5 focus:outline-hidden ${
              isSpeaking
                ? "bg-red-500/10 border-red-500 text-red-600 hover:bg-red-500/20 font-black animate-pulse"
                : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700"
            }`}
          >
            <Volume2 className="h-4 w-4" />
            {isSpeaking ? "Зупинити" : "Озвучити"}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={loadingTextFromR2 || !extractedText}
            className="text-xs font-bold bg-white border-slate-200 hover:bg-slate-100 text-slate-700 px-3 py-2 rounded-xl border-2 transition-colors cursor-pointer flex items-center gap-1.5 focus:outline-hidden"
          >
            {isCopied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {isCopied ? "Скопійовано!" : "Копіювати"}
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-h-[550px] overflow-y-auto scrollbar-thin shadow-inner">
        {loadingTextFromR2 ? (
          <div className="space-y-4 py-4 animate-pulse">
            <div className="h-5 bg-slate-200 rounded-md w-3/4"></div>
            <div className="h-4 bg-slate-100 rounded-md w-full"></div>
            <div className="h-4 bg-slate-100 rounded-md w-11/12"></div>
          </div>
        ) : extractedText ? (
          <article
            className="
              text-lg lg:text-xl tracking-wide leading-relaxed lg:leading-loose text-slate-800 select-text
              [&_h1]:text-2xl [&_h1]:lg:text-3xl [&_h1]:font-black [&_h1]:mt-6 [&_h1]:mb-4 [&_h1]:text-slate-900
              [&_h2]:text-xl [&_h2]:lg:text-2xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-slate-900
              [&_p]:mb-4 [&_p]:text-pretty
              [&_strong]:font-black [&_strong]:text-blue-700
              [&_ul]:list-disc [&_ul]:list-inside [&_ul]:my-4 [&_ul]:space-y-1.5
              [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:my-4 [&_ol]:space-y-1.5
              [&_table]:w-full [&_table]:border-collapse [&_table]:my-6 [&_table]:rounded-xl [&_table]:overflow-hidden
              [&_th]:bg-slate-50 [&_th]:font-bold [&_th]:p-3 [&_th]:border-b-2 [&_th]:border-slate-200
              [&_td]:p-3 [&_td]:border-b [&_td]:border-slate-100
              [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:bg-blue-50/50 [&_blockquote]:p-3 [&_blockquote]:my-4 [&_blockquote]:rounded-r-lg
              
              /* Чистий рендер картинок та вбудованих емодзі Букваря */
              [&_img]:mx-auto [&_img]:my-6 [&_img]:inline-block [&_img]:max-w-full [&_img]:h-auto
              [&_img]:rounded-2xl [&_img]:border-4 [&_img]:border-slate-100 [&_img]:shadow-md
            "
            dangerouslySetInnerHTML={{ __html: formattedHtml }}
          />
        ) : (
          <p className="text-sm font-bold text-slate-400 text-center py-6">
            Матеріал уроку завантажується...
          </p>
        )}
      </div>
    </div>
  );
}
