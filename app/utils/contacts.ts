// Контакти сервісу — одне місце для всього сайту (футер, політика конфіденційності).
// ⚠️ ЗАГЛУШКА: переконатися, що ця скринька зареєстрована саме на нас.
export const CONTACT_EMAIL = "incluedassistant@gmail.com";

// Назва продукту, під якою канали показуються користувачам
export const PRODUCT_NAME = "IncluEdAssistant";

export interface SocialChannel {
  platform: "Telegram" | "Viber" | "Facebook";
  url: string;
  isLive: boolean; // false — канал ще не створено, біля посилання пишемо «скоро»
}

// Канали новин про оновлення сервісу.
// ⚠️ ЗАГЛУШКИ: адреси орієнтовні. Створивши канал, вписати справжній url
// і поставити isLive: true.
export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    platform: "Telegram",
    url: "https://t.me/incluedassistant",
    isLive: false,
  },
  {
    platform: "Viber",
    url: "https://invite.viber.com/?g2=incluedassistant",
    isLive: false,
  },
  {
    platform: "Facebook",
    url: "https://www.facebook.com/incluedassistant",
    isLive: false,
  },
];
