"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

const DESKTOP = "(min-width: 1024px)"; // lg — список дітей вертикальний

// Висота списку = рівно `visible` цілих карток (картки різної висоти,
// тому міряємо справжні). Карток не більше — обмеження немає.
// На телефоні список іде стрічкою вбік — там не міряємо.
export function useVisibleCardsHeight(
  listRef: RefObject<HTMLElement | null>,
  count: number,
  visible = 4,
): number | null {
  const [height, setHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const last = list.children[visible - 1] as HTMLElement | undefined;
      if (count <= visible || !last || !window.matchMedia(DESKTOP).matches) {
        setHeight(null);
        return;
      }
      const top = list.getBoundingClientRect().top - list.scrollTop;
      setHeight(Math.ceil(last.getBoundingClientRect().bottom - top));
    };

    measure();
    // Перемірюємо, якщо змінилася ширина вікна чи висота перших карток
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    Array.from(list.children)
      .slice(0, visible)
      .forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [listRef, count, visible]);

  return height;
}
