"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Стрічка, що гортається вбік стрілками ← → (полиця підручників).
// canPrev / canNext — чи є куди гортати: якщо ні, стрілку не показуємо.
// Гортає лише після натискання людини.
export function useHorizontalScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    // Зміна ширини екрана чи кількості книг — перераховуємо стрілки
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update]);

  // Одне натискання — рівно одна картка, одразу, без плавного руху
  // (передбачувано: РАС, COGA; рішення 11.12.2026)
  const scrollBy = (direction: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const list = el.firstElementChild as HTMLElement | null;
    const card = list?.firstElementChild as HTMLElement | null;
    if (!list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    el.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: "auto",
    });
  };

  return {
    ref,
    canPrev,
    canNext,
    prev: () => scrollBy(-1),
    next: () => scrollBy(1),
  };
}
