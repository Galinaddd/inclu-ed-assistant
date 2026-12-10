"use client";

import { useSyncExternalStore } from "react";
import { NEWS_SEEN_EVENT, NEWS_SEEN_KEY } from "../_content/news";

// Підписка на зміни «останньої переглянутої новини» (інші вкладки + ця вкладка)
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(NEWS_SEEN_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(NEWS_SEEN_EVENT, onChange);
  };
}

function readSeenId() {
  try {
    return localStorage.getItem(NEWS_SEEN_KEY);
  } catch {
    return null; // приватний режим / заборонене сховище
  }
}

// id останньої переглянутої новини (null — ще жодної не бачили).
// undefined — сервер / перший рендер: ще невідомо, тож крапку не показуємо,
// щоб вона не «блимала» в тих, хто вже все прочитав.
export function useLastSeenNewsId(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(
    subscribe,
    readSeenId,
    () => undefined,
  );
}

// Позначити новини переглянутими
export function markNewsSeen(latestId: string) {
  try {
    localStorage.setItem(NEWS_SEEN_KEY, latestId);
    window.dispatchEvent(new Event(NEWS_SEEN_EVENT));
  } catch {
    // сховище недоступне — просто не запам'ятовуємо
  }
}
