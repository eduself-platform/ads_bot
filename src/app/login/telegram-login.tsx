"use client";

import { useState } from "react";
import Script from "next/script";

declare global {
  interface Window { Telegram?: { WebApp?: { initData: string; ready: () => void; expand: () => void } } }
}

export function TelegramLogin() {
  const [message, setMessage] = useState("Telegram orqali kirish uchun bot ichidagi Web App tugmasini bosing.");
  const [busy, setBusy] = useState(false);
  async function login() {
    const webApp = window.Telegram?.WebApp;
    if (!webApp?.initData) {
      setMessage("Bu sahifani Telegram bot ichidagi Web App orqali oching.");
      return;
    }
    setBusy(true);
    webApp.ready();
    webApp.expand();
    try {
      const response = await fetch("/api/auth/telegram", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: webApp.initData }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Login failed");
      window.location.href = "/dashboard";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed");
      setBusy(false);
    }
  }
  return <main className="flex min-h-screen items-center justify-center px-5 py-12">
    <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
    <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-white p-8 shadow-sm">
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7657f6] text-xl font-bold text-white">A</div>
      <p className="text-sm font-semibold text-[#7657f6]">AdsBot Marketplace</p>
      <h1 className="mt-2 text-3xl font-semibold">Hisobingizga kiring</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{message}</p>
      <button onClick={login} disabled={busy} className="mt-7 w-full rounded-xl bg-[#7657f6] px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Tekshirilmoqda..." : "Telegram orqali kirish"}</button>
    </div>
  </main>;
}