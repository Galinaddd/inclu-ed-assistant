import { Andika, Nunito } from "next/font/google";
import "./globals.css";
import Header from "./components/Header"; // 🌟 Імпортуємо шапку сюди
import Footer from "./components/Footer";
console.log("layout  is working");

// Nunito: повна кирилиця (у Plus Jakarta Sans її не було — текст падав
// у системний шрифт), м'які округлі літери, жирність до 900
const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

// Andika (SIL): шрифт для дітей, які вчаться читати — прості, чітко різні
// літери, повна кирилиця. Для дитячого контенту (клас font-child).
const andika = Andika({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  variable: "--font-andika",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk" className={`${nunito.variable} ${andika.variable}`}>
      <body className="font-sans antialiased min-h-screen bg-[#FAF9F6] flex flex-col">
        {/* <AuthRedirectProvider> */}
        {/* 🌟 ВСТАВЛЯЄМО ШАПКУ В ЛЕЙАУТ: тепер вона головна на всьому сайті */}
        <Header />
        {/* flex-1 притискає підвал до низу екрана на коротких сторінках */}
        <div className="flex-1">{children}</div>
        <Footer />
        {/* </AuthRedirectProvider> */}
      </body>
    </html>
  );
}
