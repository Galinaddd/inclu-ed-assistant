import { generateSourceKey } from "@/app/utils/r2/naming";
import { uploadTextToR2 } from "@/app/utils/r2/r2-helpers";

export interface LlamaElement {
  type: "heading" | "text" | "table" | "image" | string;
  level?: number;
  md?: string;
  value?: string;
}

export interface LlamaPageItem {
  page_number: number;
  items: LlamaElement[];
}

export interface ParagraphStructure {
  id: string;
  title: string;
  markdown_content: string;
}

export interface ChapterStructure {
  id: string;
  chapter: string;
  paragraphs: ParagraphStructure[];
}

/**
 * ⚡️ 1. СТРІМІНГ В CLOUDFLARE R2 ТА ЗАПИС В SUPABASE
 * Надійно зберігає кожну сторінку під її реальним фізичним номером.
 */
export async function processAndStreamBookStructure(
  rawBookStructure: ChapterStructure[],
  fileHash: string,
): Promise<any[]> {
  const finalizedStructure = [];

  for (const chapter of rawBookStructure) {
    const finalizedParagraphs = [];

    for (const paragraph of chapter.paragraphs) {
      // Використовуємо реальний номер сторінки книги від Лами для імені файлу в R2
      const realPageNumber = parseInt(paragraph.id, 10);

      const paragraphR2Key = generateSourceKey({
        fileHash: fileHash,
        paragraphNumber: realPageNumber,
      });

      console.log(
        `🚀 [R2-STREAM] Завантаження сторінки №${realPageNumber} в R2...`,
      );
      await uploadTextToR2(paragraphR2Key, paragraph.markdown_content);

      finalizedParagraphs.push({
        id: crypto.randomUUID(),
        title: paragraph.title,
        r2_path: paragraphR2Key,
      });
    }

    finalizedStructure.push({
      id: chapter.id,
      title: chapter.chapter,
      paragraphs: finalizedParagraphs,
    });
  }

  return finalizedStructure;
}

/**
 * ⚡️ 2. ЧИСТИЙ ПОСТОРІНКОВИЙ БУДІВНИК (БЕЗ ВГАДУВАННЯ ЗАГОЛОВКІВ)
 * Бере кожну фізичну сторінку підручника і робить з неї окремий урок.
 */
export function buildBookStructure(
  pageItems: LlamaPageItem[],
): ChapterStructure[] {
  if (!pageItems || pageItems.length === 0) return [];

  // Сортуємо сторінки книги строго по порядку
  const sortedPages = [...pageItems].sort(
    (a, b) => a.page_number - b.page_number,
  );

  // Розбиваємо сторінки на логічні групи по 10 штук для акордеона
  const PAGES_PER_GROUP = 10;
  const structure: ChapterStructure[] = [];

  sortedPages.forEach((page, index) => {
    const groupIdx = Math.floor(index / PAGES_PER_GROUP);

    if (!structure[groupIdx]) {
      const startPage = sortedPages[groupIdx * PAGES_PER_GROUP].page_number;
      const endPage =
        sortedPages[
          Math.min((groupIdx + 1) * PAGES_PER_GROUP - 1, sortedPages.length - 1)
        ].page_number;

      structure[groupIdx] = {
        id: crypto.randomUUID(),
        chapter: `📖 Сторінки ${startPage} — ${endPage}`,
        paragraphs: [],
      };
    }

    // Зшиваємо абсолютно весь контент поточної сторінки в один єдиний Markdown-текст
    const pageMarkdown =
      page.items && Array.isArray(page.items)
        ? page.items
            .map((el) => el.md || el.value || "")
            .join("\n\n")
            .trim()
        : "";

    // Назва уроку на кнопці — це перший рядок тексту або заголовок на цій сторінці
    const firstHeading = page.items?.find(
      (el) => el.type === "heading" || el.type === "text",
    );
    const cleanTitle = firstHeading
      ? (firstHeading.value || firstHeading.md || "")
          .replace(/<\/?[^>]+(>|$)/g, "")
          .replace(/^[#\s]+/, "")
          .trim()
      : "Читати сторінку повністю";

    if (pageMarkdown.length > 0) {
      structure[groupIdx].paragraphs.push({
        id: String(page.page_number), // Записуємо чесний номер сторінки в id, щоб передати в R2
        title:
          cleanTitle.length > 45 ? cleanTitle.slice(0, 45) + "..." : cleanTitle,
        markdown_content: pageMarkdown,
      });
    }
  });

  return structure.filter((ch) => ch.paragraphs.length > 0);
}
