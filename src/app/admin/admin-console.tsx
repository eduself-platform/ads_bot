"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, react/no-unescaped-entities */
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Row = Record<string, any>;
async function request(url: string, options?: RequestInit) {
  const response = await fetch(url, { ...options, headers: { "content-type": "application/json", ...(options?.headers as Record<string,string> || {}) } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
const panel = "rounded-2xl border border-[var(--border)] bg-white p-5";
const input = "w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm";
const primary = "rounded-xl bg-[#7657f6] px-3 py-2 text-sm font-semibold text-white";
const neutral = "rounded-xl border border-[var(--border)] px-3 py-2 text-sm";
export function AdminConsole() {
  const [users,setUsers]=useState<Row[]>([]);
  const [tickets,setTickets]=useState<Row[]>([]);
  const [methods,setMethods]=useState<Row[]>([]);
  const [categoryName,setCategoryName]=useState("");
  const [categoryType,setCategoryType]=useState("advertisement");
  const [methodLabel,setMethodLabel]=useState("");
  const [methodAccount,setMethodAccount]=useState("");
  const [methodInstructions,setMethodInstructions]=useState("");
  const [reply,setReply]=useState<Record<string,string>>({});
  const [message,setMessage]=useState("");
  async function refresh(){
    const [u,t,m]=await Promise.all([request("/api/admin/users"),request("/api/admin/support"),request("/api/admin/payment-methods")]);
    setUsers(u.users||[]);setTickets(t.tickets||[]);setMethods(m.methods||[]);
  }
  useEffect(()=>{refresh().catch(e=>setMessage(e.message));},[]);
  async function action(url:string,body:Row){
    try{await request(url,{method:"PATCH",body:JSON.stringify(body)});await refresh();setMessage("O'zgarish saqlandi.");}
    catch(e){setMessage(e instanceof Error?e.message:"Xatolik");}
  }
  async function createCategory(e:FormEvent){
    e.preventDefault();try{await request("/api/admin/categories",{method:"POST",body:JSON.stringify({name:categoryName,type:categoryType})});setCategoryName("");setMessage("Kategoriya yaratildi.");}
    catch(e){setMessage(e instanceof Error?e.message:"Xatolik");}
  }
  async function configureCors(){try{const result=await request("/api/admin/storage/cors",{method:"POST"});setMessage("Storage CORS sozlandi: "+result.allowedOrigins.join(", "));}catch(e){setMessage(e instanceof Error?e.message:"Xatolik");}}
  async function createMethod(e:FormEvent){
    e.preventDefault();try{await request("/api/admin/payment-methods",{method:"POST",body:JSON.stringify({label:methodLabel,maskedAccount:methodAccount,instructions:methodInstructions})});setMethodLabel("");setMethodAccount("");setMethodInstructions("");await refresh();setMessage("To'lov usuli yaratildi.");}
    catch(e){setMessage(e instanceof Error?e.message:"Xatolik");}
  }
  return <main className="mx-auto max-w-7xl px-5 py-10">
    <header className="mb-8 flex items-center justify-between"><div><p className="text-sm font-semibold text-[#7657f6]">AdsBot</p><h1 className="text-3xl font-semibold">Admin panel</h1></div><a href="/dashboard" className={neutral}>Kabinetga qaytish</a></header>
    {message&&<p className="mb-5 rounded-xl bg-[#f4f1ff] p-3 text-sm text-[#6245d9]">{message}</p>}
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={panel}><h2 className="text-xl font-semibold">Foydalanuvchilar</h2><div className="mt-4 max-h-[520px] space-y-3 overflow-auto">{users.map(u=><div key={u.id} className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3"><div><p className="font-medium">{u.profile?.fullName||u.telegram||"Telegram user"}</p><p className="text-xs text-[var(--muted)]">{u.status} · {u.roles.join(", ")}</p></div><button className={neutral} onClick={()=>action("/api/admin/users/"+u.id,{status:u.status==="BLOCKED"?"ACTIVE":"BLOCKED"})}>{u.status==="BLOCKED"?"Faollashtirish":"Bloklash"}</button></div>)}</div></section>
      <section className={panel}><h2 className="text-xl font-semibold">Support murojaatlari</h2><div className="mt-4 max-h-[520px] space-y-4 overflow-auto">{tickets.map(t=><div key={t.id} className="border-b border-[var(--border)] pb-4"><div className="flex justify-between gap-2"><p className="font-medium">{t.subject}</p><span className="text-xs text-[var(--muted)]">{t.status}</span></div><p className="text-xs text-[var(--muted)]">{t.user?.profile?.fullName}</p><div className="mt-2 space-y-1">{t.messages.map((m:Row)=><p key={m.id} className="rounded-lg bg-[var(--background)] p-2 text-sm">{m.body}</p>)}</div><textarea className={input+" mt-2"} placeholder="Javob yozish" value={reply[t.id]||""} onChange={e=>setReply(v=>({...v,[t.id]:e.target.value}))}/><div className="mt-2 flex flex-wrap gap-2"><button className={primary} onClick={()=>action("/api/admin/support/"+t.id,{reply:reply[t.id]||"",status:"UNDER_REVIEW"})}>Javob yuborish</button><button className={neutral} onClick={()=>action("/api/admin/support/"+t.id,{status:"RESOLVED"})}>Yakunlash</button></div></div>)}</div></section>
      <section className={panel}><h2 className="text-xl font-semibold">Object Storage</h2><p className="mt-2 text-sm text-[var(--muted)]">Brauzerdan private Neon bucketga presigned upload ishlashi uchun CORS ruxsatlarini sozlang.</p><button className={primary+" mt-4"} onClick={configureCors}>Storage CORS sozlash</button></section>
      <section className={panel}><h2 className="text-xl font-semibold">Kategoriyalar</h2><form onSubmit={createCategory} className="mt-4 space-y-3"><input className={input} placeholder="Kategoriya nomi" value={categoryName} onChange={e=>setCategoryName(e.target.value)} required/><select className={input} value={categoryType} onChange={e=>setCategoryType(e.target.value)}><option value="advertisement">Reklama kategoriyasi</option><option value="channel">Kanal kategoriyasi</option></select><button className={primary}>Kategoriya qo'shish</button></form></section>
      <section className={panel}><h2 className="text-xl font-semibold">To'lov usullari</h2><form onSubmit={createMethod} className="mt-4 space-y-3"><input className={input} placeholder="Masalan: Bank o'tkazmasi" value={methodLabel} onChange={e=>setMethodLabel(e.target.value)} required/><input className={input} placeholder="Maskalangan hisob / karta" value={methodAccount} onChange={e=>setMethodAccount(e.target.value)}/><textarea className={input} placeholder="To'lov bo'yicha ko'rsatma" value={methodInstructions} onChange={e=>setMethodInstructions(e.target.value)}/><button className={primary}>To'lov usulini qo'shish</button></form><div className="mt-4 space-y-2">{methods.map(m=><div key={m.id} className="rounded-lg border border-[var(--border)] p-3"><p className="font-medium">{m.label}</p><p className="text-xs text-[var(--muted)]">{m.maskedAccount}</p><p className="text-sm">{m.instructions}</p></div>)}</div></section>
    </div>
  </main>;
}