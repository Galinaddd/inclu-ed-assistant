import {
  CONTACT_EMAIL,
  PRODUCT_NAME,
  SOCIAL_CHANNELS,
} from "@/app/utils/contacts";
import { Mail } from "lucide-react";
import { footerHeadingClass } from "./FooterInfo";
import { FacebookIcon, TelegramIcon, ViberIcon } from "./graphics/BrandIcons";

// Впізнавана фірмова іконка для кожного каналу
const CHANNEL_ICONS = {
  Telegram: TelegramIcon,
  Viber: ViberIcon,
  Facebook: FacebookIcon,
};

const itemClass = "flex items-center gap-2";

const linkClass =
  "font-bold text-emerald-800 underline underline-offset-4 hover:text-emerald-950 transition-colors";

// Блок підвалу «Контакти»: пошта + канали новин (Telegram, Viber, Facebook).
// Канал, який ще не створено (isLive: false), позначається «— скоро».
export default function FooterContacts({
  isLoggedIn,
}: {
  isLoggedIn: boolean;
}) {
  return (
    <div>
      <h2 className={footerHeadingClass}>
        <span aria-hidden="true">📬</span> Контакти
      </h2>

      <ul className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
        <li className={itemClass}>
          <Mail
            className="h-4 w-4 shrink-0 text-slate-600"
            aria-hidden="true"
          />
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={`${linkClass} break-all`}
          >
            {CONTACT_EMAIL}
          </a>
        </li>
        {SOCIAL_CHANNELS.map((channel) => {
          const Icon = CHANNEL_ICONS[channel.platform];
          return (
            <li key={channel.platform} className={itemClass}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>
                {channel.platform}:{" "}
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {PRODUCT_NAME}
                </a>
                {!channel.isLive && (
                  <span className="text-slate-600"> — скоро</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {isLoggedIn && (
        <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600">
          Ідеї щодо нових функцій зручно надсилати через форму поруч.
        </p>
      )}
    </div>
  );
}
