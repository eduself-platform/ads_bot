# Business Workflows
## Telegram Advertising Marketplace

Ushbu hujjat foydalanuvchi promptidagi biznes jarayonlarni saqlagan holda ularning texnik oqimini ko'rsatadi.

---

## 1. Registration workflow

```mermaid
flowchart TD
  A["User /start"] --> B{"User mavjudmi?"}
  B -->|Ha| C["Asosiy menyu"]
  B -->|Yo'q| D["F.I.SH so'rash"]
  D --> E["Telegram Contact so'rash"]
  E --> F["Telegram Location so'rash"]
  F --> G["Profilni saqlash"]
  G --> H["Guest → registered user"]
  H --> I["Advertiser / Publisher funksiyalariga kirish"]
```

Contact va location faqat foydalanuvchi roziligi bilan Telegram tugmalari orqali olinadi. Har bir bosqichda bekor qilish va qayta boshlash yo'li bo'ladi.

## 2. Channel/group registration

```mermaid
flowchart TD
  A["Publisher: kanal qo'shish"] --> B["Kanal/guruhni botga admin qilish"]
  B --> C["Telegram getChatMember / getChat"]
  C --> D{"Bot admin va post huquqi bormi?"}
  D -->|Yo'q| E["Huquq berish bo'yicha ko'rsatma"]
  E --> B
  D -->|Ha| F["Kanal ma'lumotlari + kategoriya"]
  F --> G["Narx va joylashtirish shartlari"]
  G --> H["Pending moderation"]
  H --> I{"Admin qarori"}
  I -->|Approve| J["Approved / offerga yaroqli"]
  I -->|Reject| K["Rejected + izoh"]
```

## 3. Advertisement creation and moderation

```mermaid
flowchart TD
  A["Advertiser: yangi reklama"] --> B["Kategoriya tanlash"]
  B --> C["Media / matn / caption / tugmalar"]
  C --> D["Advertisement package tanlash"]
  D --> E["Targeting va narxni ko'rish"]
  E --> F["Preview va submit"]
  F --> G["Pending review"]
  G --> H{"Admin tekshiruvi"}
  H -->|Approve| I["To'lov ko'rsatmasi yuboriladi"]
  H -->|Reject| J["Rad etish sababi yuboriladi"]
  H -->|Edit request| K["Tahrir talab qilinadi"]
  K --> C
```

## 4. Payment verification

```mermaid
flowchart TD
  A["Admin tasdiqlagan reklama"] --> B["Payment instruction yuborish"]
  B --> C["Advertiser to'lov qiladi"]
  C --> D["Chekni yuboradi"]
  D --> E["Payment: receipt_submitted"]
  E --> F["Admin tekshiradi"]
  F --> G{"To'lov haqiqiymi?"}
  G -->|Yo'q| H["Rejected + izoh"]
  H --> C
  G -->|Ha| I["Payment confirmed"]
  I --> J["Transaction + audit"]
  J --> K["Offer matching event"]
```

Offer matching faqat payment confirmed bo'lgandan keyin boshlanadi.

## 5. Matching and offer dispatch

```mermaid
flowchart TD
  A["Payment confirmed"] --> B["Approved channels query"]
  B --> C["Package targeting rules"]
  C --> D["Category + subscriber range + bot rights"]
  D --> E["Eligible channels"]
  E --> F["Create offers"]
  F --> G["Outbox notification events"]
  G --> H["Publisher Telegram bot message"]
  H --> I{"Publisher response"}
  I -->|Accept| J["Offer accepted"]
  I -->|Reject| K["Offer rejected"]
  I -->|No response| L["Offer expires"]
```

Matching shartlari package va kanalning tasdiqlangan snapshot ma'lumotlariga asoslanadi. Bloklangan, pending yoki bot permissioni yo'q kanallar eligible bo'lmaydi.

## 6. Offer acceptance and placement

```mermaid
flowchart TD
  A["Publisher accepts offer"] --> B["Atomic status transition"]
  B --> C{"Offer hali pendingmi?"}
  C -->|Yo'q| D["Already handled / expired"]
  C -->|Ha| E["Create placement + outbox"]
  E --> F["Worker rechecks bot permissions"]
  F --> G{"Bot post qila oladimi?"}
  G -->|Yo'q| H["Placement failed + admin notification"]
  G -->|Ha| I["Send Telegram post"]
  I --> J{"Telegram API result"}
  J -->|Success| K["Store message ID + publishedAt"]
  J -->|Failure| L["Retry / dead letter"]
```

Bir offer uchun qabul qilish operatsiyasi idempotent. Parallel callbacklar ikki marta post yuborishiga yo'l qo'yilmaydi.

## 7. Support workflow

```mermaid
stateDiagram-v2
  [*] --> Unread
  Unread --> UnderReview: Admin ticketni oladi
  UnderReview --> Resolved: Admin javob beradi / muammo hal
  Resolved --> Closed: Ticket yopiladi
  UnderReview --> Closed: Admin yopadi
  Resolved --> UnderReview: User qayta murojaat qiladi
```

Admin javobi avval DB'da saqlanadi, keyin outbox orqali foydalanuvchiga Telegram'dan yuboriladi.

## 8. Admin moderation lifecycle

- Kanal: Pending → Approved yoki Rejected; keyinchalik Blocked.
- Reklama: Pending Review → Approved / Rejected / Changes Requested.
- Payment: Receipt Submitted → Under Review → Confirmed yoki Rejected.
- User: Active ↔ Blocked; alohida Deactivated holati.
- Har bir qaror admin actor, timestamp va reason bilan audit qilinadi.

## 9. User role behavior

```mermaid
flowchart TD
  U["Bitta User"] --> R1["Advertiser permissions"]
  U --> R2["Publisher permissions"]
  R1 --> A["Campaigns / Payments / Ad stats"]
  R2 --> P["Channels / Offers / Earnings / Channel stats"]
  A --> BOTH["Bir xil profil va Telegram identity"]
  P --> BOTH
```

Advertiser va Publisher uchun ikki xil account yaratish talab qilinmaydi. Bitta user ikkala modulga ham kira oladi.

## 10. Failure and retry cases

| Holat | Tizim reaksiyasi |
|---|---|
| Telegram webhook update takror keldi | Update ID dedupe |
| Bot kanal adminligidan chiqarildi | Permission recheck, placementni to'xtatish |
| Telegram API vaqtincha xato berdi | Exponential backoff bilan retry |
| Telegram API permanent xato berdi | Placement failed, admin notification |
| Payment receipt rad etildi | Sabab yuboriladi, qayta chek topshirish |
| Offer muddati tugadi | Offer expired; callback rad etiladi |
| Ikki marta accept callback | Atomic transition; bitta placement |
| Notification yuborilmadi | Outbox retry va dead-letter |
| User bloklandi | Yangi campaign/offer operatsiyalari taqiqlanadi |
