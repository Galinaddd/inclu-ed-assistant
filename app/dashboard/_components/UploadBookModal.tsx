"use client";

import React, { useId } from "react";
import { X, CheckCircle2, AlertCircle } from "lucide-react";

import { useBookUpload } from "../_hooks/useBookUpload";
import { UploadSuccessStage } from "./UploadSuccessStage";
import { FileDropzone } from "./FileDropzone";
import { ProcessingStage } from "./ProcessingStage";
import { UploadModalActions } from "./UploadModalActions";

interface UploadBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectName: string;
  schoolClass: number;
  subjectId: string;
  programId: string | null;
}

// Вікно «Додати підручник». Уся логіка кроків — у useBookUpload і utils/books.
export default function UploadBookModal({
  isOpen,
  onClose,
  subjectName,
  schoolClass,
  subjectId,
  programId,
}: UploadBookModalProps) {
  const fileInputId = useId();
  const upload = useBookUpload({
    subjectId,
    subjectName,
    schoolClass,
    programId,
  });

  // Під час завантаження вікно не закривається, щоб не обірвати процес
  const handleSafeClose = () => {
    if (upload.isProcessing) return;
    upload.reset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={handleSafeClose}
      />
      <div className="bg-white border-2 border-slate-200 w-full max-w-lg rounded-3xl shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-left h-auto max-h-[95vh] flex flex-col">
        {/* Хедер модалки */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
          <div>
            <h3
              id="modal-title"
              className="font-bold text-base text-slate-900 tracking-tight break-words"
            >
              {upload.result
                ? upload.result.isDuplicate
                  ? "📚 Підручник уже є"
                  : "🎉 Завантаження успішне"
                : "➕ Додати новий підручник"}
            </h3>
            <p className="text-caption font-medium text-slate-600 mt-0.5 uppercase tracking-wider">
              {subjectName} • {schoolClass} Клас
            </p>
          </div>
          <button
            type="button"
            onClick={handleSafeClose}
            className="h-8 w-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-600 transition active:scale-95 cursor-pointer"
            aria-label="Закрити вікно"
            disabled={upload.isProcessing}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {upload.result ? (
          <UploadSuccessStage
            secondsElapsed={upload.secondsElapsed}
            isDuplicate={upload.result.isDuplicate}
            hasToc={upload.result.hasToc}
            onClose={onClose}
            onResetSuccessState={upload.reset}
          />
        ) : (
          <>
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <FileDropzone
                fileInputId={fileInputId}
                fileInputRef={upload.fileInputRef}
                file={upload.file}
                dragActive={upload.dragActive}
                isProcessing={upload.isProcessing}
                handleDrag={upload.handleDrag}
                handleDrop={upload.handleDrop}
                handleFileChange={upload.handleFileChange}
              />

              {upload.fileHash && !upload.isProcessing && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Файл прочитано. Можна перевіряти.</span>
                  </div>
                </div>
              )}

              <ProcessingStage
                isProcessing={upload.isProcessing}
                loadingStage={upload.loadingStage}
                secondsElapsed={upload.secondsElapsed}
              />

              {upload.errorMessage && (
                <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium animate-in fade-in duration-200">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <span className="break-words whitespace-normal">
                    {upload.errorMessage}
                  </span>
                </div>
              )}
            </div>

            <UploadModalActions
              canStart={!!upload.file}
              isProcessing={upload.isProcessing}
              wasRead={!!upload.fileHash}
              onCancel={handleSafeClose}
              onStart={upload.start}
            />
          </>
        )}
      </div>
    </div>
  );
}
