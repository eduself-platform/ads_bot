import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdsBot — Telegram reklama marketplace",
  description:
    "Reklama beruvchilar va Telegram kanal egalarini bir joyga jamlaydigan marketplace. Reklama kampaniyalarini yarating, mos takliflarni oling va joylashtirish jarayonini kuzating.",
  applicationName: "AdsBot",
  openGraph: {
    title: "AdsBot — Telegram reklama marketplace",
    description:
      "Telegram reklamasini joylashtirish va kanal auditoriyasini monetizatsiya qilish uchun yagona marketplace.",
    type: "website",
    locale: "uz_UZ"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
