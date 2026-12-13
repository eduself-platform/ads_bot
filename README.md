# Telegram Advertising Marketplace

Telegram kanallari va guruhlari orqali reklama sotib olish va joylashtirishni avtomatlashtiruvchi marketplace.

## Hozirgi holat

Loyiha texnik arxitektura va rejalashtirish bosqichida. Ushbu repozitoriyaga dastlabki bosqichda biznes talablarini, tizim arxitekturasini, ma'lumotlar modelini va ishlab chiqish rejasini tavsiflovchi hujjatlar joylashtirilmoqda. Amaliy ilova kodi keyingi bosqichlarda yoziladi.

## Texnologiyalar

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Next.js Route Handlers, Server Actions, service/repository qatlamlari
- **Database:** Neon Serverless PostgreSQL, Prisma ORM
- **Telegram:** grammY, Telegram Bot API, webhook
- **Validation:** Zod, React Hook Form
- **Deployment:** Vercel + Neon

## Hujjatlar

- [Software Architecture Document](docs/architecture/SOFTWARE_ARCHITECTURE.md) — texnik arxitektura, folder structure, database modeli, xavfsizlik va deployment strategiyasi.
- [Business Workflows](docs/architecture/WORKFLOWS.md) — asosiy foydalanuvchi va admin jarayonlari diagrammalari.
- [Entity Relationship Diagram](docs/architecture/ERD.md) — asosiy entitylar, munosabatlar va ma'lumotlar yaxlitligi qoidalari.

## Asosiy biznes qoidasi

Bitta foydalanuvchi bir vaqtning o'zida reklama beruvchi ham, reklama oluvchi ham bo'lishi mumkin. Advertiser va Publisher imkoniyatlari bir-birini istisno qilmaydi.

## Muhim eslatma

To'lov rekvizitlari, bot tokenlari, Neon connection string va boshqa maxfiy qiymatlar repozitoriyaga yozilmaydi. Ular Vercel Environment Variables va Neon boshqaruv panelida saqlanadi.
