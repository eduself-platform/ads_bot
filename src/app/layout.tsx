import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdsBot — Telegram Advertising Marketplace",
  description:
    "Telegram kanallari va reklama beruvchilarni bog'lovchi reklama marketplace platformasi."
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