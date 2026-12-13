# Software Architecture Document
## Telegram Advertising Marketplace

- **Repository:** `eduself-platform/ads_bot`
- **Status:** Architecture / Discovery
- **Document version:** 1.0
- **Language:** Uzbek
- **Implementation status:** Hali boshlanmagan

---

## 1. Loyiha maqsadi va chegarasi

Platforma reklama beruvchilarni Telegram kanal/guruh egalari bilan bog'laydi. Reklama beruvchi reklama kampaniyasini yaratadi, admin tekshiradi, to'lov tasdiqlanadi, tizim mos publisher kanallarini topadi va ularga offer yuboradi. Publisher offerni qabul qilsa, bot reklama postini tegishli kanalga joylashtiradi va natijani qayd etadi.

### 1.1 Asosiy rollar

| Rol | Vazifasi |
|---|---|
| Guest | Botni ishga tushirgan, hali to'liq ro'yxatdan o'tmagan foydalanuvchi |
| Advertiser | Reklama kampaniyasi yaratadi, to'lov qiladi va tarqatishni kuzatadi |
| Publisher | Kanal/guruh qo'shadi, offerlarni qabul/rad etadi va daromad oladi |
| Admin | Platforma, moderatsiya, to'lovlar, kataloglar va supportni boshqaradi |

**Muhim domain qarori:** Advertiser va Publisher alohida, o'zaro istisno qiluvchi account type bo'lmaydi. User bir nechta role/permissionga ega bo'lishi mumkin. Bitta user ikkala yo'nalishdagi funksiyalarni parallel ishlatadi.

### 1.2 Scope

- Telegram orqali ro'yxatdan o'tish, kontakt va lokatsiya olish.
- Kanal/guruhlarni ro'yxatdan o'tkazish va bot administratorlik huquqlarini tekshirish.
- Reklama kategoriyalari va paketlarini admin boshqarishi.
- Reklama materiallari, caption va inline tugmalarni saqlash.
- Reklama moderatsiyasi, to'lov rekvizitlari va cheklarni tekshirish.
- Mos kanallarni topish va offer tarqatish.
- Offer qabul qilinganda Telegram kanaliga post joylashtirish.
- Publisher va advertiser statistikasi.
- Profil, support, bildirishnomalar va admin dashboard.
- Audit log va RBAC.

### 1.3 Scope tashqarisida yoki keyingi qaror talab qiladigan masalalar

Quyidagilar dastlabki promptda batafsil belgilanmagan; ular alohida biznes qarori sifatida tasdiqlanishi kerak:

1. Publisher daromadini yechib olish/payout jarayoni va komissiya modeli.
2. Reklama joylashtirilgandan keyingi postni o'chirish yoki belgilangan muddat saqlash siyosati.
3. Reklama ko'rishlar sonini o'lchash usuli va Telegram statistikasi mavjud bo'lmagan holatlar.
4. Refund, nizolar va bekor qilingan kampaniya uchun mablag' qaytarish qoidalari.
5. Bir offer uchun javob berish muddati, offer expiration va qayta yuborish strategiyasi.
6. Soliq, fiskal chek va mahalliy to'lov provayderlari integratsiyasi.

Bu hujjat ushbu qoidalarni o'zboshimchalik bilan belgilamaydi. Ular implementation oldidan product qarori sifatida aniqlashtiriladi.

---

## 2. Tavsiya etilgan yuqori darajadagi arxitektura

Tavsiya: **modular monolith**. Bitta Next.js/TypeScript codebase va yagona domain/service qatlamidan foydalaniladi. Modullar chegaralari qat'iy bo'ladi, lekin dastlab mikroservislar ajratilmaydi.

Sabablar:
- loyiha dastlabki bosqichda; mikroservislar deployment, observability va transaction murakkabligini oshiradi;
- Telegram bot va dashboard aynan bir xil biznes qoidalaridan foydalanishi kerak;
- yagona PostgreSQL tranzaksiyalari kampaniya, offer, payment va placement holatlarini izchil saqlashga yordam beradi;
- keyinchalik yuklama oshsa, notification/worker yoki media processing alohida servisga chiqarilishi mumkin.

### 2.1 Logical architecture

```mermaid
flowchart TB
  subgraph Clients["Presentation"]
    TG["Telegram Users"]
    WEB["Next.js Web App"]
    ADMIN["Admin Dashboard"]
  end

  subgraph Entry["Entry points"]
    WH["Telegram Webhook Route"]
    API["Next.js Route Handlers"]
    SA["Server Actions"]
  end

  subgraph App["Application / Service Layer"]
    AUTH["Identity & Access"]
    USERS["User & Profile"]
    CHANNELS["Channel Management"]
    ADS["Advertisement Management"]
    PAY["Payment & Moderation"]
    OFFERS["Offer & Placement"]
    SUPPORT["Support"]
    STATS["Statistics"]
    NOTIFY["Notification"]
  end

  subgraph Infra["Infrastructure"]
    GRAMMY["grammY Adapter"]
    REPO["Prisma Repositories"]
    QUEUE["Durable Job / Outbox"]
    LOG["Audit & Observability"]
  end

  DB[("Neon PostgreSQL")]
  TGAPI["Telegram Bot API"]

  TG --> TGAPI --> WH
  WEB --> API
  ADMIN --> API
  WEB --> SA
  WH --> GRAMMY
  WH --> AUTH
  API --> AUTH
  SA --> AUTH
  AUTH --> USERS
  GRAMMY --> USERS
  GRAMMY --> CHANNELS
  GRAMMY --> ADS
  GRAMMY --> OFFERS
  API --> CHANNELS
  API --> ADS
  API --> PAY
  API --> SUPPORT
  API --> STATS
  ADMIN --> API
  USERS --> REPO
  CHANNELS --> REPO
  ADS --> REPO
  PAY --> REPO
  OFFERS --> REPO
  SUPPORT --> REPO
  STATS --> REPO
  NOTIFY --> QUEUE
  REPO --> DB
  QUEUE --> DB
  GRAMMY --> TGAPI
  App --> LOG
```

### 2.2 Modullar

| Modul | Mas'uliyat |
|---|---|
| Identity & Access | Telegram identity, session, role va permission tekshiruvi |
| Users & Profiles | F.I.SH, telefon, username, lokatsiya, profil va account status |
| Channels | Kanal/guruh, kategoriya, bot membership/admin rights, statistika |
| Advertisement | Kampaniya, material, media, inline tugmalar, paket va targeting |
| Moderation | Reklama va kanalni ko'rib chiqish, approve/reject, izoh |
| Payments | Payment instruction, payment receipt, admin verification, ledger |
| Offers | Mos publisherlarni tanlash, offer lifecycle va expiry |
| Placements | Telegram post yuborish, message ID va joylashtirish holati |
| Notifications | Telegram xabarlari, retry va delivery status |
| Support | Ticket, category, message va admin javobi |
| Statistics | Advertiser/publisher dashboard agregatlari |
| Admin | CRUD, konfiguratsiya, audit va bloklash |

---

## 3. Texnologik qarorlar

| Qism | Tanlov | Asos |
|---|---|---|
| Web | Next.js App Router + React + TypeScript | UI va server endpointlar bitta TypeScript loyihasida |
| UI | Tailwind CSS + shadcn/ui + Lucide | Tez, izchil va boshqariladigan admin interfeysi |
| Forms | React Hook Form + Zod | Client va serverda umumiy validatsiya sxemalari |
| Backend | Route Handlers + Service Layer | HTTP qatlamini biznes qoidalaridan ajratish |
| Database | Neon PostgreSQL | Relational data, transaction, constraints va managed serverless Postgres |
| ORM | Prisma | Type-safe data access va migration history |
| Bot | grammY | TypeScript ekotizimida webhook bot |
| Session | Server-side session, HttpOnly cookie | Revocation va session boshqaruvi |
| Background work | DB Outbox + qayta ishlovchi worker | Telegram API chaqiruvlarini request lifecycle'dan ajratish va retry |
| Hosting | Vercel | Next.js deployment va preview/prod environments |

**Neon ulanishlari:** runtime uchun pooled connection string, Prisma CLI/migration uchun direct connection string ishlatiladi. Ikkalasi alohida environment variable bo'ladi. Connection string hech qachon `NEXT_PUBLIC_*` bilan boshlanmaydi.

---

## 4. Folder structure

Quyidagi tuzilma maqsadli arxitektura. Hozircha bu papkalar va source fayllar yaratilmaydi; implementatsiya roadmap bo'yicha amalga oshiriladi.

```text
ads_bot/
├── docs/
│   └── architecture/
│       ├── SOFTWARE_ARCHITECTURE.md
│       ├── WORKFLOWS.md
│       └── ERD.md
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── images/
│   └── icons/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   │   ├── advertiser/
│   │   │   ├── publisher/
│   │   │   └── profile/
│   │   ├── admin/
│   │   ├── api/
│   │   │   ├── telegram/webhook/route.ts
│   │   │   ├── auth/
│   │   │   └── v1/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── bot/
│   │   ├── bot.ts
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── handlers/
│   │   │   ├── start/
│   │   │   ├── registration/
│   │   │   ├── channels/
│   │   │   ├── advertisements/
│   │   │   ├── offers/
│   │   │   ├── payments/
│   │   │   └── support/
│   │   ├── conversations/
│   │   ├── keyboards/
│   │   └── formatters/
│   ├── modules/
│   │   ├── identity/
│   │   ├── users/
│   │   ├── channels/
│   │   ├── advertisements/
│   │   ├── moderation/
│   │   ├── payments/
│   │   ├── offers/
│   │   ├── placements/
│   │   ├── notifications/
│   │   ├── support/
│   │   ├── statistics/
│   │   └── admin/
│   │       └── [module]/
│   │           ├── domain/
│   │           ├── application/
│   │           ├── infrastructure/
│   │           └── presentation/
│   ├── shared/
│   │   ├── config/
│   │   ├── database/
│   │   ├── errors/
│   │   ├── logger/
│   │   ├── security/
│   │   ├── validation/
│   │   ├── telegram/
│   │   └── utils/
│   ├── components/
│   │   ├── ui/
│   │   ├── forms/
│   │   ├── charts/
│   │   └── layout/
│   ├── lib/
│   └── styles/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

### 4.1 Modul ichidagi qatlamlar

- **domain:** entity, value object, domain rule, status transition.
- **application:** use-case/service, input/output DTO, port/interface.
- **infrastructure:** Prisma repository implementatsiyasi, Telegram adapter, external service.
- **presentation:** route/controller, server action, UI adapter.

React komponenti, API route yoki grammY handler ichida biznes qoidalar yozilmaydi. Ular faqat inputni tekshiradi, tegishli use-case'ni chaqiradi va natijani formatlaydi.

---

## 5. Backend request va service qoidalari

### 5.1 Request lifecycle

1. HTTP yoki Telegram update qabul qilinadi.
2. Request signature/secret va input schema tekshiriladi.
3. Authentication aniqlanadi.
4. Use-case foydalanuvchi va resource permissionlarini tekshiradi.
5. Repository orqali kerakli transaction bajariladi.
6. Muhim tashqi side-effect uchun outbox event yaratiladi.
7. Javob qaytariladi; worker Telegram xabarlarini yuboradi.

### 5.2 Repository va transaction

- Prisma Client faqat infrastructure repository qatlamida ishlatiladi.
- Bir nechta jadvalni o'zgartiradigan domain operatsiyalar Prisma transaction ichida bajariladi.
- Bir xil offer ikki marta qabul qilinishini oldini olish uchun status transition conditional update yoki transaction + unique constraint bilan himoyalanadi.
- Telegram API chaqiruvi DB transaction ichida uzoq ushlab turilmaydi.
- Idempotency key yoki Telegram update ID qayta kelgan webhook update'ni takroran bajarishni cheklaydi.

### 5.3 State machine

Advertisement, Payment, Offer, Placement va SupportTicket statuslari aniq transition qoidalariga ega bo'ladi. Statusni ixtiyoriy qiymatga o'zgartirishga yo'l qo'yilmaydi. Har bir transition actor, vaqt va sabab bilan audit qilinadi.

---

## 6. Neon PostgreSQL database arxitekturasi

### 6.1 Database prinsiplar

- PostgreSQL — yagona asosiy source of truth.
- Barcha jadvallarda UUID primary key tavsiya etiladi.
- Vaqt qiymatlari `timestamptz` va UTC'da saqlanadi.
- Pul qiymatlari floating point emas, `Decimal`/numeric sifatida saqlanadi; currency alohida kod bilan belgilanadi.
- Katta Telegram ID qiymatlari 64-bit integer yoki string formatida xavfsiz saqlanadi.
- Ko'p ishlatiladigan FK, status, createdAt va qidiruv ustunlariga indeks qo'yiladi.
- Soft delete faqat tiklash yoki tarixiy izchillik kerak bo'lgan entitylarda qo'llanadi.
- Payment, transaction va audit yozuvlari hard delete qilinmaydi.
- JSON faqat moslashuvchan, kam query qilinadigan metadata uchun; asosiy business relationlar normalizatsiya qilinadi.

### 6.2 Asosiy jadvallar

| Domen | Modellar | Asosiy vazifasi |
|---|---|---|
| Identity | User, UserProfile, TelegramAccount, Session | Identifikatsiya va profil |
| Access | Role, Permission, UserRole, RolePermission | RBAC |
| Publisher | Channel, ChannelCategory, ChannelStatistics | Kanal/guruh va statistikasi |
| Advertiser | Advertisement, AdvertisementCategory, AdvertisementPackage, AdvertisementMedia, AdvertisementButton | Kampaniya va material |
| Matching | AdvertisementOffer, AdvertisementPlacement | Taklif va joylashtirish |
| Finance | PaymentMethod, Payment, PaymentReceipt, Transaction | To'lov va hisob-kitob |
| Support | SupportCategory, SupportTicket, SupportMessage | Murojaatlar |
| Platform | Notification, OutboxEvent, BotSettings, AdminSettings, AuditLog | Integratsiya va boshqaruv |

### 6.3 Entity tafsilotlari

**User**
- id, status, createdAt, updatedAt, deletedAt
- Bir user bir nechta role olishi mumkin.
- TelegramAccount bilan 1:N yoki biznes chekloviga ko'ra 1:1 bog'lanadi; har bir Telegram provider ID unique.

**UserProfile**
- userId, fullName, phoneNumber, username, photoUrl
- latitude, longitude, locationLabel, registeredAt
- Telefon va lokatsiya maxfiy shaxsiy ma'lumot sifatida himoyalanadi.

**Role / Permission / UserRole / RolePermission**
- Role va Permission kataloglari.
- UserRole unique(userId, roleId).
- RolePermission unique(roleId, permissionId).
- Advertiser va Publisher bir foydalanuvchiga birgalikda biriktirilishi mumkin.

**TelegramAccount**
- userId, telegramUserId, username, firstName, lastName, photoFileId, linkedAt.
- telegramUserId unique.

**Channel**
- ownerUserId, telegramChatId, type(channel/group/supergroup), title, username, inviteUrl, description, categoryId.
- status(pending/approved/rejected/blocked), botStatus, verifiedAt, createdAt.
- telegramChatId unique; ownerUserId index.
- Bot admin status va zarur post permissionlari Telegram API'dan tekshiriladi.

**ChannelStatistics**
- channelId, subscriberCount, sampledAt, source, rawMetadata.
- Tarixiy snapshot; channelId + sampledAt index.

**Advertisement**
- advertiserId, categoryId, packageId, title, status, caption, targetUrl, budget, currency, scheduledAt, submittedAt, approvedAt.
- Moderation statuslari: draft, pending_review, changes_requested, rejected, approved, awaiting_payment, paid, distributing, completed, cancelled, blocked.
- Status o'tishlari faqat service orqali.

**AdvertisementMedia**
- advertisementId, type(text/photo/video), telegramFileId, storageKey, mimeType, fileSize, sortOrder.
- Faylning o'zi Telegram file_id yoki object storage orqali boshqariladi; DB'ga binary yozilmaydi.

**AdvertisementButton**
- advertisementId, label, url, rowIndex, sortOrder.
- URL scheme va uzunlik validatsiya qilinadi.

**AdvertisementCategory / AdvertisementPackage**
- Admin boshqaradigan kataloglar.
- Package targeting qoidalari: allowed channel categories, min/max subscriber count, placement duration, pricing model, conditions.
- Murakkab ko'p qiymatli targeting uchun alohida relation/junction table ishlatiladi.

**AdvertisementOffer**
- advertisementId, channelId, publisherId, offeredPrice, currency, duration, status, expiresAt, respondedAt.
- unique(advertisementId, channelId) — bir kampaniyaga bitta kanalga takroriy active offer yuborilishini nazorat qiladi; qayta takliflar uchun version/history strategiyasi keyin aniqlanadi.
- Status: pending, accepted, rejected, expired, cancelled.

**AdvertisementPlacement**
- offerId, advertisementId, channelId, telegramMessageId, status, publishedAt, scheduledDeleteAt, errorCode, errorMessage.
- Telegram message ID va channel ID kombinatsiyasi qayd etiladi.
- Telegram API muvaffaqiyatsizligi retry policy orqali qayta ishlanadi.

**PaymentMethod**
- Admin boshqaradigan karta/rekvizit: label, maskedAccount, encrypted/secret reference, instructions, isActive.
- To'liq karta ma'lumotlarini oddiy matnda log yoki frontend bundle ichiga kiritmaslik kerak.

**Payment**
- advertisementId, payerUserId, amount, currency, methodId, status, reference, reviewedBy, reviewedAt.
- Status: awaiting_receipt, receipt_submitted, under_review, confirmed, rejected, refunded.
- Admin tasdiqlashi transaction va audit event bilan atomik bajariladi.

**PaymentReceipt**
- paymentId, fileId/storageKey, submittedAt, reviewNote, reviewedAt.
- Chek fayli private access bilan saqlanadi.

**Transaction**
- userId, paymentId, type, amount, currency, status, reference.
- Moliyaviy ledger yozuvlari append-only bo'lishi kerak; tuzatishlar reversal entry bilan.

**SupportTicket / SupportMessage**
- ticket: userId, categoryId, subject, status, assignedAdminId, createdAt, closedAt.
- message: ticketId, senderUserId, body, attachments, createdAt.
- Admin javobi outbox orqali Telegram'ga yuboriladi.

**Notification / OutboxEvent**
- Notification: recipientUserId, channel, templateKey, payload, status, sentAt, error.
- OutboxEvent: aggregateType, aggregateId, eventType, payload, status, attempts, availableAt, processedAt.
- Outbox pattern DB commit va tashqi xabar yuborish orasidagi yo'qolish xavfini kamaytiradi.

**BotSettings / AdminSettings / AuditLog**
- BotSettings: webhook/bot behavior sozlamalari (secretlar emas).
- AdminSettings: public payment instruction, support contact, moderation configuration.
- AuditLog: actorId, action, entityType, entityId, before/after JSON, ip, userAgent, createdAt.

### 6.4 Muhim indeks va constraintlar

- Unique: TelegramAccount.telegramUserId, Channel.telegramChatId, UserRole(userId, roleId), RolePermission(roleId, permissionId).
- Index: Channel(ownerUserId, status), Advertisement(advertiserId, status), Advertisement(status, createdAt), Offer(publisherId, status), Offer(advertisementId, status), Payment(status, createdAt), SupportTicket(status, createdAt).
- Foreign key delete behavior domain bo'yicha: moliyaviy/audit yozuvlari uchun RESTRICT; kataloglarda tarixiy relationlar uchun RESTRICT yoki soft delete; faqat xavfsiz child data uchun CASCADE.
- Pul ustunlari Decimal va currency bilan.
- Har bir jadvalda kerakli createdAt/updatedAt.
- Soft-delete qilingan user/channel/advertisement yangi jarayonlarga qo'shilmaydi.

---

## 7. Prisma model loyihasi

Prisma schema quyidagi model va enumlarni qamrab oladi. Bu bosqichda bu **model blueprint**, hali `schema.prisma` kodi emas.

### 7.1 Models

```text
User
UserProfile
TelegramAccount
Session
Role
Permission
UserRole
RolePermission
Channel
ChannelCategory
ChannelStatistics
Advertisement
AdvertisementCategory
AdvertisementPackage
AdvertisementPackageChannelCategory
AdvertisementMedia
AdvertisementButton
AdvertisementOffer
AdvertisementPlacement
PaymentMethod
Payment
PaymentReceipt
Transaction
SupportCategory
SupportTicket
SupportMessage
Notification
OutboxEvent
BotSettings
AdminSettings
AuditLog
```

### 7.2 Enums

```text
UserStatus: ACTIVE | BLOCKED | DEACTIVATED | PENDING
ChannelType: CHANNEL | GROUP | SUPERGROUP
ChannelStatus: PENDING | APPROVED | REJECTED | BLOCKED
BotMembershipStatus: UNKNOWN | MEMBER | ADMINISTRATOR | LEFT | KICKED
AdvertisementStatus: DRAFT | PENDING_REVIEW | CHANGES_REQUESTED | REJECTED |
  APPROVED | AWAITING_PAYMENT | PAID | DISTRIBUTING | COMPLETED | CANCELLED | BLOCKED
MediaType: TEXT | PHOTO | VIDEO
OfferStatus: PENDING | ACCEPTED | REJECTED | EXPIRED | CANCELLED
PlacementStatus: QUEUED | PUBLISHING | PUBLISHED | FAILED | REMOVED
PaymentStatus: AWAITING_RECEIPT | RECEIPT_SUBMITTED | UNDER_REVIEW |
  CONFIRMED | REJECTED | REFUNDED
TicketStatus: UNREAD | UNDER_REVIEW | RESOLVED | CLOSED
NotificationStatus: PENDING | SENT | FAILED
OutboxStatus: PENDING | PROCESSING | PROCESSED | FAILED
TransactionType: PAYMENT_IN | PUBLISHER_EARNING | PLATFORM_FEE | REFUND | ADJUSTMENT
```

Enumlar status o'tishlarini o'z-o'zidan kafolatlamaydi; transition qoidalari domain service va database constraintlar bilan nazorat qilinadi.

### 7.3 Muhim relationlar

- User 1:N UserRole, Channel, Advertisement, SupportTicket, Notification, Session.
- User 1:1 UserProfile (profile ixtiyoriy bo'lishi mumkin).
- User 1:N TelegramAccount (agar bir nechta Telegram identity qo'llab-quvvatlansa).
- Role M:N Permission, User M:N Role.
- Channel N:1 ChannelCategory; Channel 1:N ChannelStatistics, AdvertisementOffer, AdvertisementPlacement.
- Advertisement N:1 User, Category, Package; Advertisement 1:N Media, Button, Offer, Placement, Payment.
- Offer N:1 Advertisement, Channel, Publisher(User); Offer 0..1:N Placement (qayta urinish strategiyasiga qarab).
- Payment 1:N Receipt va 1:N Transaction.
- SupportTicket 1:N SupportMessage.
- OutboxEvent mustaqil transactional event jadvali.

---

## 8. Authentication va authorization

### 8.1 Telegram Web App authentication

Agar web dashboard Telegram Mini App ichida ochilsa:
1. Client `Telegram.WebApp.initData` ni serverga yuboradi.
2. Server Telegram hujjatlaridagi HMAC-SHA-256 algoritmi bilan hash/signature tekshiradi.
3. `auth_date` eskirmaganini tekshiradi.
4. Faqat tekshirilgan Telegram user ma'lumotlari identity sifatida qabul qilinadi.
5. Server session yaratib, opaque session ID'ni HttpOnly, Secure, SameSite cookie orqali beradi.
6. `initDataUnsafe` hech qachon ishonchli manba deb qabul qilinmaydi.

Bot ichidagi oddiy chat update'lari uchun Telegram update'dagi sender ID olinadi; webhook secret token tekshiriladi.

### 8.2 RBAC

- Har bir API/use-case server tomonda permission tekshiradi.
- UI'da tugmani yashirish authorization o'rnini bosmaydi.
- Resource ownership tekshiriladi: advertiser faqat o'z reklamalarini; publisher faqat o'z kanallari va offerlarini ko'radi.
- Admin permissionlari ham granular bo'ladi: `users.read`, `users.manage`, `ads.moderate`, `payments.review`, `catalog.manage`, `support.reply`, `settings.manage`.
- Admin operatsiyalarining barchasi audit logga yoziladi.

### 8.3 Session

Session DB'da hash qilingan token bilan saqlanadi. Logout/revoke sessionni bekor qiladi. Session expiry, rotation va device metadata qo'llab-quvvatlanadi. Cookie ichida Telegram bot token yoki DB credential bo'lmaydi.

---

## 9. Telegram bot va Next.js integratsiyasi

### 9.1 Bitta service layer

Bot handlerlar va Next.js dashboard aynan bir application service'larni chaqiradi. Bot uchun alohida Python/Django backend bo'lmaydi.

```mermaid
flowchart LR
  TG["Telegram Update"] --> WH["/api/telegram/webhook"]
  WH --> MW["Webhook secret + update dedupe"]
  MW --> BOT["grammY middleware / handler"]
  BOT --> UC["Application Use Case"]
  UI["Next.js UI / API"] --> UC
  UC --> DOM["Domain rules"]
  UC --> PORT["Repository / Telegram ports"]
  PORT --> DB[("Neon via Prisma")]
  PORT --> TGA["Telegram Bot API"]
```

### 9.2 Webhook

- Production webhook HTTPS bo'ladi.
- Telegram `secret_token` webhook header orqali tekshiriladi.
- Update ID dedupe qilinadi.
- Tez javob qaytarish uchun uzoq ishlar outbox/worker'ga uzatiladi.
- Bot API xatolari structured log va retry policy bilan qayd etiladi.
- Telegram rate limitlariga mos throttling/backoff qo'llanadi.
- Webhook endpoint token, database URL yoki shaxsiy ma'lumotlarni log qilmaydi.

### 9.3 Bot conversation FSM

Har bir user uchun mustaqil conversation state saqlanadi. State faqat process memory'da qolmaydi; serverless instance almashishi yoki restartdan keyin ham davom etishi uchun DB'da persist qilinadi.

Conversation flow misollari:
- Registration: full name → contact → location → confirmation.
- Channel registration: chat selection/forward → bot admin check → category → pricing/conditions → moderation.
- Advertisement: category → material → package → preview → submit.
- Support: category → subject/message → confirmation.

FSM state'ga TTL va cancel/back komandasi beriladi. Har bir bosqich Zod bilan tekshiriladi.

### 9.4 Channel admin verification

Bot kanal/guruhga qo'shilganda Telegram API orqali:
- bot membership status;
- post qilish uchun administrator huquqi;
- zarur bo'lsa boshqa minimal huquqlar tekshiriladi.

Bot admin bo'lmasa, kanal tasdiqlanmaydi yoki offerga yaroqli hisoblanmaydi. Huquq keyinchalik olib tashlansa, channel status stale deb belgilanadi va yangi placementdan oldin qayta tekshiriladi.

### 9.5 Auto placement

Offer qabul qilingach:
1. Offer status transaction ichida PENDING → ACCEPTED o'tadi.
2. Placement va outbox event yaratiladi.
3. Worker Telegram API orqali post yuboradi.
4. Muvaffaqiyatda message ID va publishedAt saqlanadi.
5. Xatoda retryable/permanent error tasniflanadi.
6. Qayta urinish idempotency va duplicate post himoyasi bilan bajariladi.

---

## 10. Admin Dashboard arxitekturasi

### 10.1 Navigatsiya

- Overview
- Users
- Roles & Permissions
- Channels / Groups
- Channel Categories
- Advertisements
- Advertisement Categories
- Packages & Pricing
- Offers & Placements
- Payments / Receipts / Payment Methods
- Support Categories / Tickets
- Notifications / Templates
- Bot Settings
- Admin Settings
- Audit Logs

### 10.2 Dashboard KPI

- Umumiy foydalanuvchilar, advertiser va publisher soni
- Tasdiqlangan/pending kanallar
- Reklamalar statuslari bo'yicha
- Kutilayotgan to'lov tekshiruvlari
- Faol kampaniyalar va offerlar
- Placement success/failure
- Umumiy to'lov va publisher earning (aniq moliyaviy ta'rif tasdiqlangandan keyin)

### 10.3 CRUD va moderation

CRUD endpointlari har bir modul uchun alohida permission bilan himoyalanadi. Delete operatsiyasi moliyaviy yoki tarixiy ma'lumotni buzmasligi kerak; zarur joyda archive/soft-delete ishlatiladi. Moderation ekranida before/after, admin izohi va audit trail ko'rsatiladi.

### 10.4 UI tuzilishi

- Responsive sidebar + topbar
- Search, filter, sort, pagination
- Data table va detail drawer/page
- Form validation va server error state
- Status badge va timeline
- Confirmation dialog destructive action uchun
- Chartlar faqat aniq hisoblangan agregat endpointlardan keladi

---

## 11. Security va privacy

1. Telegram Web App initData signature validation.
2. Webhook secret token validation.
3. Server-side RBAC va resource ownership checks.
4. Zod input validation; Prisma parametrizatsiyasi.
5. Login, webhook va sensitive endpointlar uchun rate limit.
6. Secure, HttpOnly, SameSite cookie; session rotation/revocation.
7. CSRF himoyasi cookie-based mutation endpointlarida.
8. Secure HTTP headers va CSP.
9. Bot token, Neon URL, webhook secret va encryption key faqat server env'da.
10. Loglarda token, full phone, payment details va raw receipt URL bo'lmasligi.
11. Receipt/media fayllari private storage yoki access-controlled URL bilan.
12. Audit log append-only va admin action uchun majburiy.
13. Admin MFA/strong authentication keyingi hardening talabi.
14. Dependency lockfile, automated vulnerability scan va code review.
15. Backup/restore rejasi va migration rollback strategiyasi.

---

## 12. Background processing va ishonchlilik

Vercel serverless request ichida uzoq davom etuvchi bot broadcast yoki retry loop bajarilmaydi. Database Outbox pattern ishlatiladi. Worker Vercel Cron yoki tashqi scheduler orqali kichik batchlarda pending eventlarni oladi.

- Atomic claim: eventni parallel workerlar bir vaqtda olmasligi.
- Retry: exponential backoff + jitter.
- Dead-letter: ko'p urinishdan keyin FAILED va admin ko'rishi.
- Idempotency: update/event/placement uchun unique business key.
- Observability: correlation ID, event ID, user ID (PII'siz), latency, error category.

Vercel Cron har bir execution vaqt chegarasiga ega; batch hajmi va timeout real platforma limitlariga mos belgilanadi. Agar doimiy worker zarur bo'lsa, alohida worker hosting tanlanadi, lekin domain/service qatlam o'zgarmaydi.

---

## 13. Statistics va reporting

### Publisher

- Ro'yxatdan o'tgan kanallar soni
- Kanal bo'yicha subscriber snapshot
- Kelgan, qabul qilingan, rad etilgan offerlar
- Published placements
- Kutilayotgan va tasdiqlangan earning
- Placement tarixi

### Advertiser

- Yaratilgan, tasdiqlangan va rad etilgan reklamalar
- To'lovlar va umumiy xarajat
- Targetlangan, taklif yuborilgan va joylashtirilgan kanallar
- Kampaniya progress va placement tarixi

Statistikalar source transactionlardan hisoblanadi. Dashboard uchun kerak bo'lsa materialized/summary table yoki cache qo'shiladi. Pul statistikasi Payment va Transaction ledger bilan mos kelishi shart.

---

## 14. Testing strategy

| Test turi | Qamrov |
|---|---|
| Unit | Domain rules, status transition, matching rules, validation |
| Integration | Prisma repositories, transaction, outbox, Telegram adapter |
| API | Auth, RBAC, ownership, input validation, rate limits |
| Bot | FSM transitions, callback authorization, duplicate updates |
| E2E | Registration, channel approval, ad review, payment, offer, placement |
| Security | IDOR, privilege escalation, webhook spoofing, CSRF, secret leakage |
| Load | Offer dispatch, statistics queries, Telegram throttling |

Har bir modul tugagach testlar va lint/typecheck bajariladi. Real Telegram bot testlari alohida test bot va test kanal bilan bajariladi; production kanalga avtomatik test post yuborilmaydi.

---

## 15. Development roadmap

| Bosqich | Natija | Qabul mezoni |
|---|---|---|
| 0. Architecture | Ushbu hujjatlar, ERD, workflows, qarorlar | Product qarorlari va entitylar ko'rib chiqilgan |
| 1. Foundation | Next.js, TypeScript, lint, env validation, Prisma, Neon | App build, DB connection, migration ishlaydi |
| 2. Identity | Telegram webhook, registration, profile, session, RBAC | Telegram user xavfsiz aniqlanadi |
| 3. Channel | Channel/group registration, admin verification, categories | Bot permission tekshiriladi va channel moderationga tushadi |
| 4. Catalog | Ad categories, packages, targeting, payment methods | Admin CRUD va server-side validation |
| 5. Advertisement | Campaign wizard, media/buttons, preview, moderation | Reklama pending review holatiga o'tadi |
| 6. Payments | Payment instruction, receipt upload, admin review | Tasdiqlanmaguncha offer yuborilmaydi |
| 7. Matching & Offers | Matching engine, offer delivery, accept/reject/expiry | Mos publisherlarga offer yuboriladi |
| 8. Placement | Telegram publish, retry, placement history | Qabul qilingan offer kanalga post qilinadi |
| 9. Support & Notifications | Ticket, reply, templates, outbox | Admin javobi Telegramga yetkaziladi |
| 10. Dashboards | Advertiser/publisher/admin stats va charts | KPIlar source data bilan mos |
| 11. Hardening | Security, performance, backup, monitoring, E2E | Release checklist o'tadi |
| 12. Production | Vercel + Neon production | Health checks va rollback rejasi tayyor |

Har bir bosqich alohida PR/commit, test va yakuniy hisobot bilan yopiladi.

---

## 16. Deployment strategiyasi

### 16.1 Environments

- Local: local development, Neon development branch yoki local Postgres.
- Preview: Vercel preview deployment + alohida Neon branch.
- Production: Vercel production + Neon production branch.

Preview va production ma'lumotlari aralashtirilmaydi. Production migrationlar release jarayonida nazorat ostida bajariladi.

### 16.2 Environment variables

```text
DATABASE_URL=                 # Neon pooled runtime connection
DIRECT_URL=                   # Neon direct connection, Prisma migrations
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=
TELEGRAM_WEBHOOK_URL=
APP_URL=
SESSION_SECRET=
ENCRYPTION_KEY=
CRON_SECRET=
LOG_LEVEL=
```

Bu nomlar namuna; qiymatlar repozitoriyaga kiritilmaydi. `.env.example` faqat bo'sh placeholderlarni saqlaydi. Secretlar Vercel project settings'da Development/Preview/Production bo'yicha alohida belgilanadi.

### 16.3 Release flow

1. Feature branch va PR.
2. CI: lint, typecheck, unit/integration tests, Prisma schema validation.
3. Preview deploy + preview Neon branch.
4. Review va E2E smoke test.
5. Backup/restore readiness va migration review.
6. Production migration.
7. Production deploy.
8. Telegram webhook setWebhook/verify.
9. Smoke test: bot start, registration, admin notification.
10. Monitoring va rollback readiness.

### 16.4 Database migration

- Prisma migrationlar source control'da saqlanadi.
- Production migration deploydan oldin tekshiriladi.
- Destructive schema change expand-migrate-contract usulida.
- Production data ustida seed yoki reset avtomatik bajarilmaydi.
- Neon backup/restore imkoniyatlari va recovery point maqsadlari operatsion hujjatda belgilanadi.

### 16.5 Telegram webhook setup

Deploydan so'ng webhook Telegram Bot API orqali HTTPS URL va secret token bilan o'rnatiladi. Webhook health check, last update time va bot membership verification monitoring qilinadi. Bot token faqat server-side ishlatiladi.

---

## 17. Open decisions / product confirmation

Implementationdan oldin quyidagi savollar biznes egasi tomonidan tasdiqlanishi kerak:

1. Platforma komissiyasi va publisher payout modeli qanday?
2. Publisherga daromad qachon hisoblanadi: post muvaffaqiyatli chiqqanda yoki kampaniya tugaganda?
3. Reklama postini publisher belgilangan muddatdan oldin o'chirsa qanday qoida ishlaydi?
4. Bitta kampaniyada bir kanalga takroriy offer yuborish mumkinmi?
5. Offer qancha vaqt amal qiladi?
6. Reklama narxi paket bo'yicha qat'iymi yoki publisher o'z narxini belgilaydimi?
7. Obunachi soni qanchalik tez-tez tekshiriladi va minimum/maksimum chegarasi qachon snapshot qilinadi?
8. Rasm/video fayllari Telegram file_id bilan cheklanadimi yoki object storage ham kerakmi?
9. Support attachment va payment receipt uchun qaysi storage ishlatiladi?
10. Dashboard uchun alohida web login bo'ladimi yoki faqat Telegram Mini App authenticationmi?

---

## 18. Arxitektura yakuniy qarorlari

- Modular monolith, Next.js + TypeScript.
- Neon PostgreSQL — yagona transactional database.
- Prisma ORM va migration history.
- grammY bot webhook orqali ishlaydi.
- Bot va dashboard bir xil application service qatlamidan foydalanadi.
- Advertiser va Publisher bir user uchun birgalikda faollashtiriladi.
- Payment tasdiqlanmaguncha offer dispatch boshlanmaydi.
- Offer acceptance va placement idempotent bo'ladi.
- Tashqi Telegram side-effectlar outbox/worker orqali boshqariladi.
- Admin CRUD va moderation audit qilinadi.
- Ushbu hujjat arxitektura bosqichi; application source code keyingi roadmap bosqichlarida yaratiladi.
