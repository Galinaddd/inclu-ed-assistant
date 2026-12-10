// Розмір тексту дитячого контенту (результат адаптації) залежно від класу.
// 1 клас — лист ІМЗО № 21/08-132 від 09.11.2022 «Про основні вимоги до шрифтового
//   оформлення підручників і навчальних посібників для 1 класу»: основний текст
//   18 пт (післябукварний період) ≈ 24px.
// 2–4 класи — 20px (між вимогою для 1 класу та мінімумом BDA).
// 5–11 класи — 18px (BDA Dyslexia Style Guide: 12–14 пт ≈ 16–19px).
// Розміри фіксовані (за нормами), а не від базового розміру зони.
export function getChildTextClass(schoolClass?: number | null): string {
  if (schoolClass === 1) return "text-[24px] leading-relaxed";
  if (schoolClass && schoolClass <= 4) return "text-[20px] leading-relaxed";
  return "text-[18px] leading-relaxed";
}
