// 📂 Шлях до файлу: app/dashboard/upload/route.ts
// Додавання підручника, два виклики з UploadBookModal:
//   ЕТАП 1 — перевірки прев'ю (назва файлу, програма НУШ, титулка, дублікати SHA-256);
//   ЕТАП 2 — PDF уже в R2: записуємо картку книги в public.books.
// Парсинг через Llama Cloud прибрано (стара версія — в історії git).

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  parseMetadataFromFilename,
  validateNushMetadata,
  parsePdfTitlePage,
  checkFileHashOnly,
} from "@/app/utils/supabase/upload-helpers";
import { getBookCoverKey } from "@/app/utils/r2/naming";

export const dynamic = "force-dynamic";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const fileHash = formData.get("fileHash") as string;
    const originalName = formData.get("originalName") as string;
    const subjectId = formData.get("subjectId") as string;
    const schoolClass = Number(formData.get("schoolClass"));
    const programId = (formData.get("programId") as string) || null;
    const clientFileKey = formData.get("fileKey") as string;

    // 🔄 ЕТАП 2: PDF уже лежить у R2 — реєструємо книгу в бібліотеці
    if (clientFileKey) {
      const cleanBookTitle = originalName
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]/g, " ");

      const { data: inserted, error: insertError } = await supabaseAdmin
        .from("books")
        .insert({
          file_hash: fileHash,
          title: cleanBookTitle,
          subject_id: subjectId,
          school_class: schoolClass,
          program_id: programId,
          publishing_year: 2026,
          publisher: "Видавництво НУШ",
          // Ключ обкладинки в R2 (не адреса): посилання видає сервер при показі
          cover_url: formData.get("hasCover") ? getBookCoverKey(fileHash) : null,
          parent_book_id: null,
          book_structure: null, // зміст будує браузер одразу після реєстрації
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(
          `Помилка створення картки в таблиці books: ${insertError.message}`,
        );
      }

      return NextResponse.json({
        success: true,
        status: "REGISTERED",
        bookId: inserted.id,
      });
    }

    // ====================================================
    // 🔍 ЕТАП 1: Перевірки прев'ю файлу, метаданих НУШ та дедуплікація
    // ====================================================
    const miniPreviewFile = formData.get("file") as File;
    const expectedSubjectName =
      (formData.get("subjectName") as string) || "Предмет НУШ";

    if (!miniPreviewFile || !fileHash) {
      return NextResponse.json(
        { success: false, error: "Критичні дані файлу відсутні." },
        { status: 400 },
      );
    }

    const fromFilename = parseMetadataFromFilename(originalName);
    const serverNodeBuffer = Buffer.from(await miniPreviewFile.arrayBuffer());
    const safeServerFile = new File([serverNodeBuffer], originalName, {
      type: "application/pdf",
    });
    const fromContent = await parsePdfTitlePage(safeServerFile, fileHash);

    if (
      fromFilename.detectedSubject &&
      fromContent.detectedSubject &&
      fromFilename.detectedSubject !== fromContent.detectedSubject
    ) {
      throw new Error(
        `Назва файлу і вміст сторінок вказують на різні предмети. Перевірте, чи це правильний файл.`,
      );
    }

    const finalDetectedClass =
      fromContent.detectedClass || fromFilename.detectedClass || schoolClass;
    const finalDetectedSubject =
      fromContent.detectedSubject ||
      fromFilename.detectedSubject ||
      expectedSubjectName;
    const finalDetectedYear =
      fromContent.detectedYear ||
      fromFilename.detectedYear ||
      new Date().getFullYear();

    validateNushMetadata(
      {
        detectedClass: finalDetectedClass,
        detectedSubject: finalDetectedSubject,
      },
      schoolClass,
      expectedSubjectName,
    );

    const duplicateResult = await checkFileHashOnly(supabaseAdmin, {
      fileHash,
      subjectId,
      schoolClass,
      programId,
    });

    if (duplicateResult.isDuplicate) {
      return NextResponse.json({
        success: true,
        status: "DUPLICATE",
        data: duplicateResult.data,
      });
    }

    return NextResponse.json({
      success: true,
      status: "VALIDATED",
      detectedYear: finalDetectedYear,
    });
  } catch (error) {
    const message = (error as Error).message || "Невідома помилка";
    console.error("❌ [КРИТИЧНИЙ ЗБІЙ РОУТУ]:", message);
    const isValidationError =
      message.includes("Перевірте") ||
      message.includes("Помилка") ||
      message.includes("відповідності");
    return NextResponse.json(
      { success: false, error: message },
      { status: isValidationError ? 422 : 500 },
    );
  }
}
