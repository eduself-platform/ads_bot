# Entity Relationship Diagram (ERD)
## Telegram Advertising Marketplace

Diagram konseptual modelni ko'rsatadi. Yakuniy Prisma field type, optionality va delete policy implementation vaqtida alohida migration review'dan o'tadi.

## 1. Core ERD

```mermaid
erDiagram
  USER ||--o| USER_PROFILE : has
  USER ||--o{ TELEGRAM_ACCOUNT : links
  USER ||--o{ SESSION : owns
  USER ||--o{ USER_ROLE : assigned
  ROLE ||--o{ USER_ROLE : grants
  ROLE ||--o{ ROLE_PERMISSION : contains
  PERMISSION ||--o{ ROLE_PERMISSION : included

  USER ||--o{ CHANNEL : owns
  CHANNEL_CATEGORY ||--o{ CHANNEL : classifies
  CHANNEL ||--o{ CHANNEL_STATISTICS : snapshots

  USER ||--o{ ADVERTISEMENT : creates
  ADVERTISEMENT_CATEGORY ||--o{ ADVERTISEMENT : classifies
  ADVERTISEMENT_PACKAGE ||--o{ ADVERTISEMENT : configures
  ADVERTISEMENT_PACKAGE ||--o{ PACKAGE_CHANNEL_CATEGORY : targets
  CHANNEL_CATEGORY ||--o{ PACKAGE_CHANNEL_CATEGORY : eligible
  ADVERTISEMENT ||--o{ ADVERTISEMENT_MEDIA : contains
  ADVERTISEMENT ||--o{ ADVERTISEMENT_BUTTON : contains

  ADVERTISEMENT ||--o{ ADVERTISEMENT_OFFER : receives
  CHANNEL ||--o{ ADVERTISEMENT_OFFER : offered_to
  USER ||--o{ ADVERTISEMENT_OFFER : publisher
  ADVERTISEMENT_OFFER ||--o{ ADVERTISEMENT_PLACEMENT : results_in
  CHANNEL ||--o{ ADVERTISEMENT_PLACEMENT : hosts

  ADVERTISEMENT ||--o{ PAYMENT : paid_by
  USER ||--o{ PAYMENT : payer
  PAYMENT_METHOD ||--o{ PAYMENT : method
  PAYMENT ||--o{ PAYMENT_RECEIPT : proves
  PAYMENT ||--o{ TRANSACTION : ledger

  USER ||--o{ SUPPORT_TICKET : opens
  SUPPORT_CATEGORY ||--o{ SUPPORT_TICKET : classifies
  SUPPORT_TICKET ||--o{ SUPPORT_MESSAGE : contains
  USER ||--o{ SUPPORT_MESSAGE : sends

  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ AUDIT_LOG : acts
```

## 2. Relation cardinality va constraints

| Relation | Cardinality | Constraint |
|---|---|---|
| User — UserProfile | 1:0..1 | UserProfile.userId unique |
| User — TelegramAccount | 1:N | telegramUserId unique |
| User — Role | M:N | UserRole composite unique |
| Role — Permission | M:N | RolePermission composite unique |
| User — Channel | 1:N | Channel.telegramChatId unique |
| Channel — ChannelStatistics | 1:N | channelId + sampledAt index |
| User — Advertisement | 1:N | advertiserId FK |
| Advertisement — Media/Button | 1:N | advertisementId FK |
| Advertisement — Offer | 1:N | advertisementId + channelId uniqueness policy |
| Offer — Placement | 1:N | retry/history uchun |
| Advertisement — Payment | 1:N | multiple payment attempt history |
| Payment — Receipt | 1:N | receipt resubmission history |
| Payment — Transaction | 1:N | append-only ledger |
| Ticket — Message | 1:N | chronological messages |

## 3. Muhim model fieldlari (logical)

### User & identity

- User: id, status, createdAt, updatedAt, deletedAt
- UserProfile: userId, fullName, phoneNumber, photoUrl, username, latitude, longitude, locationLabel
- TelegramAccount: userId, telegramUserId, username, firstName, lastName, linkedAt
- Session: userId, tokenHash, expiresAt, revokedAt, userAgent, ipAddress

### Access control

- Role: id, key, name, description
- Permission: id, key, description
- UserRole: userId, roleId, assignedAt
- RolePermission: roleId, permissionId

### Publisher

- Channel: id, ownerUserId, telegramChatId, type, title, username, inviteUrl, categoryId, description, subscriberCount, botMembershipStatus, status, verifiedAt
- ChannelCategory: id, name, slug, isActive
- ChannelStatistics: id, channelId, subscriberCount, sampledAt, source, metadata

### Advertiser

- Advertisement: id, advertiserId, categoryId, packageId, title, caption, status, budget, currency, submittedAt, approvedAt
- AdvertisementCategory: id, name, slug, isActive
- AdvertisementPackage: id, name, description, duration, pricingModel, price, currency, minSubscribers, maxSubscribers, isActive
- PackageChannelCategory: packageId, channelCategoryId
- AdvertisementMedia: id, advertisementId, mediaType, telegramFileId, storageKey, mimeType, fileSize, sortOrder
- AdvertisementButton: id, advertisementId, label, url, rowIndex, sortOrder

### Distribution

- AdvertisementOffer: id, advertisementId, channelId, publisherId, offeredPrice, currency, duration, status, expiresAt, respondedAt
- AdvertisementPlacement: id, offerId, channelId, telegramMessageId, status, publishedAt, scheduledDeleteAt, errorCode, errorMessage

### Finance

- PaymentMethod: id, label, maskedAccount, instructions, secretReference, isActive
- Payment: id, advertisementId, payerUserId, methodId, amount, currency, status, reviewedBy, reviewedAt
- PaymentReceipt: id, paymentId, storageKey, submittedAt, reviewNote, reviewedAt
- Transaction: id, userId, paymentId, type, amount, currency, status, reference, createdAt

### Support & platform

- SupportCategory: id, name, isActive
- SupportTicket: id, userId, categoryId, subject, status, assignedAdminId, createdAt, closedAt
- SupportMessage: id, ticketId, senderUserId, body, attachmentKey, createdAt
- Notification: id, recipientUserId, channel, templateKey, payload, status, sentAt
- OutboxEvent: id, aggregateType, aggregateId, eventType, payload, status, attempts, availableAt, processedAt
- BotSettings: id, key, value, updatedAt
- AdminSettings: id, key, value, updatedAt
- AuditLog: id, actorId, action, entityType, entityId, before, after, createdAt

## 4. Data integrity rules

1. Telegram account ID va chat ID unique.
2. Bir user bir role'ni takroran ololmaydi.
3. Bitta kampaniya/kanal uchun bir xil active offer dublikat bo'lmaydi.
4. Payment amount musbat va Decimal bo'ladi.
5. Payment tasdiqlanmasdan offer yaratilmaydi.
6. Placement faqat accepted offer'dan yaratiladi.
7. Audit va transaction yozuvlari o'chirilmaydi.
8. Channel/Advertisement soft delete qilinganda tarixiy payment va placementlar saqlanadi.
9. Status transitionlar faqat tegishli application service orqali.
10. Har bir vaqt UTC timestamptz.

## 5. ERD bo'yicha muhim eslatma

Promptdagi `ChannelStatistics` kanal statistikasi tarixini saqlashi uchun snapshot jadvali sifatida modellashtirildi. `AdvertisementPackageChannelCategory` ko'pdan-ko'p targeting munosabatini normalizatsiya qiladi. `OutboxEvent` esa Telegram API'ga yuboriladigan bildirishnoma va postlarni ishonchli qayta ishlash uchun qo'shimcha texnik entity hisoblanadi.
