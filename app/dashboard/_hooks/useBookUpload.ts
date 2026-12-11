"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadBook } from "@/app/utils/books/upload-book";

export interface BookUploadTarget {
  subjectId: string;
  subjectName: string;
  schoolClass: number;
  programId: string | null;
}

// Стан вікна «Додати підручник»: вибір файлу, хід завантаження, результат
export function useBookUpload(target: BookUploadTarget) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<
    { isDuplicate: boolean; hasToc: boolean } | null
  >(null);
  const [fileHash, setFileHash] = useState("");
  const [loadingStage, setLoadingStage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => stopTimer, []);

  const reset = () => {
    stopTimer();
    setFile(null);
    setFileHash("");
    setIsProcessing(false);
    setResult(null);
    setErrorMessage("");
    setLoadingStage("");
    setSecondsElapsed(0);
    setDragActive(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const chooseFile = (selected: File) => {
    setErrorMessage("");
    setFileHash("");
    if (selected.type === "application/pdf") setFile(selected);
    else setErrorMessage("Будь ласка, завантажте файл у форматі PDF.");
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) chooseFile(dropped);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) chooseFile(picked);
  };

  const start = async () => {
    if (!file) return;
    setIsProcessing(true);
    setResult(null);
    setErrorMessage("");
    setFileHash("");
    setSecondsElapsed(0);
    timerRef.current = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);

    try {
      const outcome = await uploadBook({
        ...target,
        file,
        onStage: setLoadingStage,
        onHash: setFileHash,
      });
      setResult({
        isDuplicate: outcome.status === "DUPLICATE",
        hasToc: outcome.status === "REGISTERED" && outcome.hasToc,
      });
      setFile(null);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        (error as Error).message ||
          "Сталася помилка під час обробки підручника.",
      );
      console.error("Помилка завантаження підручника:", error);
    } finally {
      stopTimer();
      setIsProcessing(false);
    }
  };

  return {
    file,
    dragActive,
    isProcessing,
    result,
    fileHash,
    loadingStage,
    errorMessage,
    secondsElapsed,
    fileInputRef,
    reset,
    start,
    handleDrag,
    handleDrop,
    handleFileChange,
  };
}
