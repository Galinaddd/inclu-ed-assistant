// Колонка підвалу «Контакти» та «Документи».
// ⚠️ ЗАГЛУШКА: оферта з'явиться разом з оплатою (Крок 4).
// Контакти — FooterContacts.tsx (дані в app/utils/contacts.ts),
// політика конфіденційності — /privacy.

import Link from "next/link";
import FooterContacts from "./FooterContacts";

// href: null — документ ще готується
const DOCUMENTS = [
  { title: "Політика конфіденційності", href: "/privacy" },
  { title: "Публічна оферта", href: null },
];

// Спільний стиль заголовків колонок підвалу (без капсу — легше для дислексії)
export const footerHeadingClass =
  "mb-2 flex items-center gap-2 text-sm font-black text-foreground";

export default function FooterInfo({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="flex flex-col gap-6">
      <FooterContacts isLoggedIn={isLoggedIn} />

      <div>
        <h2 className={footerHeadingClass}>
          <span aria-hidden="true">📄</span> Документи
        </h2>
        <ul className="flex flex-col gap-1.5">
          {DOCUMENTS.map((doc) => (
            <li key={doc.title} className="text-xs font-bold text-slate-600">
              {doc.href ? (
                <Link
                  href={doc.href}
                  className="font-black text-emerald-800 underline underline-offset-4 hover:text-emerald-950 transition-colors"
                >
                  {doc.title}
                </Link>
              ) : (
                <>
                  {doc.title} <span className="text-slate-500">— скоро</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
