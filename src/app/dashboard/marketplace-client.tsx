"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Item = Record<string, any>;
async function api(url: string, options?: RequestInit) {
  const response = await fetch(url, { ...options, headers: { "content-type": "application/json", ...(options?.headers || {}) } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
const card = "rounded-2xl border border-[var(--border)] bg-white p-5";
const button = "rounded-xl bg-[#7657f6] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const secondary = "rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-medium";
const field = "w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#7657f6]";

export function MarketplaceConsole() {
  const [user, setUser] = useState<Item | null>(null);
  const [ads, setAds] = useState<Item[]>([]);
  const [channels, setChannels] = useState<Item[]>([]);
  const [offers, setOffers] = useState<Item[]>([]);
  const [payments, setPayments] = useState<Item[]>([]);
  const [tickets, setTickets] = useState<Item[]>([]);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [categories, setCategories] = useState<Item>({ advertisementCategories: [], channelCategories: [], packages: [] });
  const [adCategoryId, setAdCategoryId] = useState("");
  const [channelCategoryId, setChannelCategoryId] = useState("");
  const [adminData, setAdminData] = useState<Item | null>(null);
  const [pendingAds, setPendingAds] = useState<Item[]>([]);
  const [pendingChannels, setPendingChannels] = useState<Item[]>([]);
  const [pendingPayments, setPendingPayments] = useState<Item[]>([]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [budget, setBudget] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [channelRef, setChannelRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function refresh() {
    const session = await api("/api/auth/session");
    setUser(session.user);
    const [a,c,o,p,cat,t] = await Promise.all([api("/api/ads"), api("/api/channels"), api("/api/offers"), api("/api/payments"), api("/api/categories"), api("/api/support/tickets")]);
    setAds(a.ads || []); setChannels(c.channels || []); setOffers(o.offers || []); setPayments(p.payments || []); setCategories(cat); setTickets(t.tickets || []);
    if (session.user.roles.includes("admin")) {
      const [overview, pa, pc, pp] = await Promise.all([api("/api/admin/overview"), api("/api/admin/ads"), api("/api/admin/channels"), api("/api/admin/payments")]);
      setAdminData(overview); setPendingAds(pa.ads || []); setPendingChannels(pc.channels || []); setPendingPayments(pp.payments || []);
    }
  }
  useEffect(() => { refresh().catch(e => setNotice(e.message)); }, []);

  async function createAd(event: FormEvent) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const result = await api("/api/ads", { method: "POST", body: JSON.stringify({ title, caption, budget, categoryId: adCategoryId || undefined }) });
      if (mediaFile) {
        const uploadInfo = await api("/api/media/upload-url", { method: "POST", body: JSON.stringify({ advertisementId: result.ad.id, contentType: mediaFile.type, size: mediaFile.size }) });
        const uploaded = await fetch(uploadInfo.uploadUrl, { method: "PUT", headers: uploadInfo.headers, body: mediaFile });
        if (!uploaded.ok) throw new Error("Media faylni storage'ga yuklash amalga oshmadi");
        await api("/api/media/complete", { method: "POST", body: JSON.stringify({ advertisementId: result.ad.id, storageKey: uploadInfo.storageKey }) });
      }
      setTitle(""); setCaption(""); setBudget(""); setMediaFile(null);
      await refresh(); setNotice("Reklama qoralama sifatida saqlandi: " + result.ad.id);
    } catch (e) { setNotice(e instanceof Error ? e.message : "Xatolik"); }
    finally { setBusy(false); }
  }
  async function addChannel(event: FormEvent) {
    event.preventDefault(); setBusy(true); setNotice("");
    try { await api("/api/channels", { method: "POST", body: JSON.stringify({ chat: channelRef, categoryId: channelCategoryId || undefined }) }); setChannelRef(""); await refresh(); setNotice("Kanal moderatsiyaga yuborildi."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Xatolik"); }
    finally { setBusy(false); }
  }
  async function createTicket(event: FormEvent) { event.preventDefault(); setBusy(true); try { await api("/api/support/tickets", { method: "POST", body: JSON.stringify({ subject: ticketSubject, message: ticketMessage }) }); setTicketSubject(""); setTicketMessage(""); await refresh(); setNotice("Murojaat yuborildi."); } catch(e) { setNotice(e instanceof Error ? e.message : "Xatolik"); } finally { setBusy(false); } }
  async function openReceipt(paymentId: string) { try { const data = await api("/api/admin/payments/"+paymentId+"/receipt-download"); window.open(data.url, "_blank", "noopener,noreferrer"); } catch(e) { setNotice(e instanceof Error ? e.message : "Chekni ochib bo'lmadi"); } }
  async function act(url: string, method: string, body: Item) {
    setBusy(true); setNotice("");
    try { await api(url, { method, body: JSON.stringify(body) }); await refresh(); setNotice("Amal muvaffaqiyatli bajarildi."); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Xatolik"); }
    finally { setBusy(false); }
  }
  async function uploadReceipt(paymentId: string, file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const response = await fetch("/api/payments/" + paymentId + "/receipt-upload-url", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Upload URL failed");
      const upload = await fetch(data.uploadUrl, { method: "PUT", headers: data.headers, body: file });
      if (!upload.ok) throw new Error("Storage upload failed");
      await api("/api/payments/" + paymentId + "/receipt", { method: "POST", body: JSON.stringify({ storageKey: data.storageKey }) });
      await refresh(); setNotice("To'lov cheki yuborildi.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Upload failed"); }
    finally { setBusy(false); }
  }

  if (!user) return <main className="mx-auto max-w-6xl px-5 py-12"><p>{notice || "Yuklanmoqda..."}</p><a className="text-[#7657f6]" href="/login">Telegram orqali kirish</a></main>;
  const isAdmin = user.roles.includes("admin");
  return <main className="mx-auto max-w-6xl px-5 py-10">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
      <div><p className="text-sm font-semibold text-[#7657f6]">AdsBot Marketplace</p><h1 className="mt-1 text-3xl font-semibold">Boshqaruv paneli</h1><p className="mt-1 text-sm text-[var(--muted)]">{user.profile?.fullName} · {user.roles.join(", ")}</p></div>
      <button className={secondary} onClick={async()=>{await api("/api/auth/session",{method:"DELETE"});location.href="/login";}}>Chiqish</button>
    </header>
    {notice && <p className="mb-5 rounded-xl bg-[#f4f1ff] p-3 text-sm text-[#6245d9]">{notice}</p>}
    {isAdmin && adminData && <section className="mb-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {Object.entries({Foydalanuvchilar:adminData.users,Kanallar:adminData.channels,Reklamalar:adminData.ads,"Moderatsiya":adminData.pendingAds,"To'lovlar":adminData.pendingPayments,"E'lon qilingan":adminData.publishedPlacements}).map(([k,v])=><div className={card} key={k}><p className="text-xs text-[var(--muted)]">{k}</p><p className="mt-2 text-2xl font-semibold">{v}</p></div>)}
    </section>}
    <div className="grid gap-6 lg:grid-cols-2">
      <section className={card}>
        <h2 className="text-xl font-semibold">Reklama yaratish</h2><p className="mt-1 text-sm text-[var(--muted)]">Qoralama yarating, keyin moderatsiyaga yuboring.</p>
        <form onSubmit={createAd} className="mt-5 space-y-3">
          <input className={field} placeholder="Reklama sarlavhasi" value={title} onChange={e=>setTitle(e.target.value)} required />
          <select className={field} value={adCategoryId} onChange={e=>setAdCategoryId(e.target.value)}><option value="">Umumiy kategoriya</option>{categories.advertisementCategories.map((x: Item)=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <textarea className={field} placeholder="Post matni / caption" value={caption} onChange={e=>setCaption(e.target.value)} rows={3}/>
          <input className={field} placeholder="Budjet (UZS)" type="number" min="1" value={budget} onChange={e=>setBudget(e.target.value)} required />
          <label className="block text-sm text-[var(--muted)]">Rasm yoki video (ixtiyoriy)<input className="mt-2 block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" onChange={e=>setMediaFile(e.target.files?.[0] || null)} /></label>
          <button className={button} disabled={busy}>Qoralama yaratish</button>
        </form>
      </section>
      <section className={card}>
        <h2 className="text-xl font-semibold">Telegram kanal ulash</h2><p className="mt-1 text-sm text-[var(--muted)]">Botni kanalga administrator qilib qo'shing.</p>
        <form onSubmit={addChannel} className="mt-5 flex gap-2">
          <input className={field} placeholder="@kanal_username" value={channelRef} onChange={e=>setChannelRef(e.target.value)} required />
          <select className={field} value={channelCategoryId} onChange={e=>setChannelCategoryId(e.target.value)}><option value="">Umumiy kategoriya</option>{categories.channelCategories.map((x: Item)=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <button className={button} disabled={busy}>Ulash</button>
        </form>
      </section>
    </div>
    <section className="mt-8 grid gap-6 lg:grid-cols-2">
      <div className={card}><h2 className="text-xl font-semibold">Mening reklamalarim</h2><div className="mt-4 space-y-3">{ads.map(ad=><div key={ad.id} className="rounded-xl border border-[var(--border)] p-3"><div className="flex items-start justify-between gap-3"><div><p className="font-medium">{ad.title}</p><p className="text-xs text-[var(--muted)]">{ad.status} · {ad.budget || ad.package?.price || "Narx belgilanmagan"} UZS</p></div>{["DRAFT","CHANGES_REQUESTED"].includes(ad.status)&&<button className={secondary} onClick={()=>act("/api/ads/"+ad.id+"/submit","POST",{})}>Yuborish</button>}</div></div>)}{!ads.length&&<p className="text-sm text-[var(--muted)]">Hozircha reklama yo'q.</p>}</div></div>
      <div className={card}><h2 className="text-xl font-semibold">Mening kanallarim</h2><div className="mt-4 space-y-3">{channels.map(ch=><div key={ch.id} className="rounded-xl border border-[var(--border)] p-3"><p className="font-medium">{ch.title}</p><p className="text-xs text-[var(--muted)]">{ch.status} · {ch.subscriberCount ?? 0} obunachi</p></div>)}{!channels.length&&<p className="text-sm text-[var(--muted)]">Hozircha kanal yo'q.</p>}</div></div>
      <div className={card}><h2 className="text-xl font-semibold">Reklama takliflari</h2><div className="mt-4 space-y-3">{offers.map(offer=><div key={offer.id} className="rounded-xl border border-[var(--border)] p-3"><p className="font-medium">{offer.advertisement.title}</p><p className="text-xs text-[var(--muted)]">{offer.channel.title} · {offer.offeredPrice} {offer.currency} · {offer.status}</p>{offer.status==="PENDING"&&<div className="mt-3 flex gap-2"><button className={button} onClick={()=>act("/api/offers/"+offer.id,"POST",{action:"accept"})}>Qabul qilish</button><button className={secondary} onClick={()=>act("/api/offers/"+offer.id,"POST",{action:"reject"})}>Rad etish</button></div>}</div>)}{!offers.length&&<p className="text-sm text-[var(--muted)]">Yangi takliflar yo'q.</p>}</div></div>
      <div className={card}><h2 className="text-xl font-semibold">To'lovlar</h2><div className="mt-4 space-y-3">{payments.map(payment=><div key={payment.id} className="rounded-xl border border-[var(--border)] p-3"><p className="font-medium">{payment.advertisement.title}</p><p className="text-xs text-[var(--muted)]">{payment.amount} {payment.currency} · {payment.status}</p>{payment.method && <p className="mt-2 whitespace-pre-line text-sm">{payment.method.label}: {payment.method.maskedAccount} {payment.method.instructions}</p>}{payment.status==="AWAITING_RECEIPT"&&<label className="mt-3 block text-sm">Chek yuklash<input className="mt-2 block w-full text-sm" type="file" accept="image/*,application/pdf" onChange={e=>uploadReceipt(payment.id,e.target.files?.[0])}/></label>}</div>)}{!payments.length&&<p className="text-sm text-[var(--muted)]">To'lovlar yo'q.</p>}</div></div>
    </section>
    {isAdmin && <section className="mt-8 grid gap-6 lg:grid-cols-3">
      <div className={card}><h2 className="text-lg font-semibold">Reklama moderatsiyasi</h2><div className="mt-4 space-y-3">{pendingAds.map(ad=><div key={ad.id} className="border-b border-[var(--border)] pb-3"><p className="font-medium">{ad.title}</p><div className="mt-2 flex flex-wrap gap-2"><button className={button} onClick={()=>act("/api/admin/ads/"+ad.id,"PATCH",{action:"approve"})}>Tasdiqlash</button><button className={secondary} onClick={()=>act("/api/admin/ads/"+ad.id,"PATCH",{action:"request_changes",note:"Tahrir talab qilinadi"})}>Tahrir</button><button className={secondary} onClick={()=>act("/api/admin/ads/"+ad.id,"PATCH",{action:"reject",note:"Rad etildi"})}>Rad etish</button></div></div>)}</div></div>
      <div className={card}><h2 className="text-lg font-semibold">Kanal moderatsiyasi</h2><div className="mt-4 space-y-3">{pendingChannels.map(ch=><div key={ch.id} className="border-b border-[var(--border)] pb-3"><p className="font-medium">{ch.title}</p><button className={button+" mt-2"} onClick={()=>act("/api/admin/channels/"+ch.id,"PATCH",{action:"approve"})}>Tasdiqlash</button></div>)}</div></div>
      <div className={card}><h2 className="text-lg font-semibold">To'lov tekshiruvi</h2><div className="mt-4 space-y-3">{pendingPayments.map(p=><div key={p.id} className="border-b border-[var(--border)] pb-3"><p className="font-medium">{p.advertisement.title}</p><p className="text-xs text-[var(--muted)]">{p.amount} {p.currency}</p><div className="mt-2 flex gap-2"><button className={secondary} onClick={()=>openReceipt(p.id)}>Chekni ko‘rish</button><button className={button} onClick={()=>act("/api/admin/payments/"+p.id,"PATCH",{action:"confirm"})}>Tasdiqlash</button><button className={secondary} onClick={()=>act("/api/admin/payments/"+p.id,"PATCH",{action:"reject"})}>Rad etish</button></div></div>)}</div></div>
    </section>}
    <section className={card+" mt-8"}><h2 className="text-xl font-semibold">Yordam va murojaatlar</h2><form onSubmit={createTicket} className="mt-4 grid gap-3 md:grid-cols-3"><input className={field} placeholder="Murojaat mavzusi" value={ticketSubject} onChange={e=>setTicketSubject(e.target.value)} required/><textarea className={field} placeholder="Xabar matni" value={ticketMessage} onChange={e=>setTicketMessage(e.target.value)} required/><button className={button} disabled={busy}>Yuborish</button></form><div className="mt-4 space-y-2">{tickets.map(t=><div key={t.id} className="rounded-xl border border-[var(--border)] p-3"><p className="font-medium">{t.subject}</p><p className="text-xs text-[var(--muted)]">{t.status}</p>{t.messages.map((m: Item)=><p key={m.id} className="mt-2 text-sm">{m.body}</p>)}</div>)}</div></section>
  </main>;
}