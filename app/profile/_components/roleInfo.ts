import type { AccountRole } from "../actions";

// Опис ролей: що людина отримає в результаті генерації
export const ROLE_INFO: Record<
  AccountRole,
  { label: string; icon: string; tabs: string; format: string }
> = {
  teacher: {
    label: "Вчитель / асистент",
    icon: "👩‍🏫",
    tabs: "Конспект уроку, практичні вправи, оцінювання ІПР",
    format: "для уроку",
  },
  parent: {
    label: "Батьки / родина",
    icon: "🏠",
    tabs: "Спрощений текст, покрокові картки, казка-метафора, поради батькам",
    format: "для дому",
  },
};

// Пояснення наслідків зміни ролі для вікна-підтвердження
export function describeRoleChange(newRole: AccountRole): string[] {
  const info = ROLE_INFO[newRole];
  const lines = [
    `Ваші діти, кредити та історія залишаться без змін.`,
    `Матеріали готуватимуться у форматі «${info.format}»: ${info.tabs.toLowerCase()}.`,
  ];
  if (newRole === "teacher") {
    lines.push(
      "Для рідної дитини можна поставити позначку 🏠 у її картці — тоді для неї формат буде «для дому».",
    );
  } else {
    lines.push(
      "Для батьків діє ліміт: до 3 дітей. Якщо у вас їх більше, вони залишаться, але додати нових не вийде.",
    );
  }
  return lines;
}
