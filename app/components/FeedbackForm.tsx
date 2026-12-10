"use client";

import React, { useState, useTransition } from "react";
import { sendFeedbackAction } from "@/app/feedback/actions";
import { footerHeadingClass } from "./FooterInfo";

const MAX_LENGTH = 2000;

// Форма у підвалі: «Якої функції вам не вистачає?» (лише для тих, хто увійшов)
export default function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await sendFeedbackAction(message);
      if (result.success) {
        setSent(true);
        setMessage("");
      } else {
        setError(result.error);
      }
    });
  };

  if (sent) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-xs font-medium leading-relaxed text-emerald-950"
      >
        <span aria-hidden="true">✅</span> Дякуємо! Ми прочитаємо вашу ідею і
        врахуємо її в розвитку платформи.
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-1 block min-h-10 text-xs font-bold text-emerald-900 underline underline-offset-4 hover:text-emerald-950 cursor-pointer"
        >
          Написати ще
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="feedback-message" className={`${footerHeadingClass} mb-0`}>
        <span aria-hidden="true">💡</span> Якої функції вам не вистачає?
      </label>
      <textarea
        id="feedback-message"
        rows={3}
        value={message}
        maxLength={MAX_LENGTH}
        disabled={isPending}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Напишіть ідею чи побажання — ми читаємо кожне повідомлення"
        className="w-full resize-none rounded-2xl border-2 border-slate-500 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-500 transition-colors hover:border-slate-700 focus:outline-hidden disabled:opacity-60"
        required
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="self-start rounded-xl bg-emerald-700 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-emerald-800 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 cursor-pointer"
      >
        {isPending ? "Надсилаємо..." : "Надіслати"}
      </button>
    </form>
  );
}
