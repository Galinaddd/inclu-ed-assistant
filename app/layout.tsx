// Шрифти лежать у проєкті (пакети Fontsource, ліцензія SIL OFL), а не тягнуться
// з Google: next/font/google у Turbopack на Windows ламав збірку і гальмував dev.
// Браузер вантажить лише потрібні літери (unicode-range у CSS пакетів).
// Nunito (змінна жирність): повна кирилиця, м'які округлі літери — кабінет.
import "@fontsource-variable/nunito/wght.css";
// Andika (SIL): для дітей, які вчаться читати, — дитячий контент (font-child).
import "@fontsource/andika/400.css";
import "@fontsource/andika/700.css";
import "./globals.css";
import Header from "./components/Header"; // 🌟 Імпортуємо шапку сюди
import Footer from "./components/Footer";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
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
