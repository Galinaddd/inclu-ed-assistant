// Один розділ політики: заголовок, абзаци та (необов'язково) список пунктів
export interface PolicySection {
  title: string;
  paragraphs?: string[];
  items?: string[];
  after?: string[]; // абзаци після списку
}

import { CONTACT_EMAIL } from "@/app/utils/contacts";

// Володілець — фізична особа (бета-тест безкоштовний, ФОП поки не потрібен).
// Назва сайту юридично не підходить (ст. 2 Закону «Про захист персональних даних»).
// Перед запуском оплати: замінити на ФОП і оновити пункт 1.5 політики.
export const PRIVACY_OPERATOR = "фізична особа Halyna Danylko — розробник Сервісу";
export const PRIVACY_EMAIL = CONTACT_EMAIL;
export const PRIVACY_UPDATED_AT = "10 грудня 2026 року";
