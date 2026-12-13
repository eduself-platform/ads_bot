CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'BLOCKED', 'DEACTIVATED', 'PENDING');
CREATE TYPE "ChannelType" AS ENUM ('CHANNEL', 'GROUP', 'SUPERGROUP');
CREATE TYPE "ChannelStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'BLOCKED');
CREATE TYPE "AdvertisementStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'CHANGES_REQUESTED', 'REJECTED', 'APPROVED', 'AWAITING_PAYMENT', 'PAID', 'DISTRIBUTING', 'COMPLETED', 'CANCELLED', 'BLOCKED');
CREATE TYPE "MediaType" AS ENUM ('TEXT', 'PHOTO', 'VIDEO');
CREATE TYPE "OfferStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED');
CREATE TYPE "PlacementStatus" AS ENUM ('QUEUED', 'PUBLISHING', 'PUBLISHED', 'FAILED', 'REMOVED');
CREATE TYPE "PaymentStatus" AS ENUM ('AWAITING_RECEIPT', 'RECEIPT_SUBMITTED', 'UNDER_REVIEW', 'CONFIRMED', 'REJECTED', 'REFUNDED');
CREATE TYPE "TicketStatus" AS ENUM ('UNREAD', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED');
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');
CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PROCESSING', 'PROCESSED', 'FAILED');
CREATE TYPE "TransactionType" AS ENUM ('PAYMENT_IN', 'PUBLISHER_EARNING', 'PLATFORM_FEE', 'REFUND', 'ADJUSTMENT');

CREATE TABLE "User" (
  "id" UUID NOT NULL,
  "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  "deletedAt" TIMESTAMPTZ(6),
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "UserProfile" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "fullName" TEXT NOT NULL,
  "phoneNumber" TEXT,
  "username" TEXT,
  "photoUrl" TEXT,
  "latitude" DECIMAL(10,7),
  "longitude" DECIMAL(10,7),
  "locationLabel" TEXT,
  "registeredAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "UserProfile_userId_key" UNIQUE ("userId"),
  CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "TelegramAccount" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "telegramUserId" BIGINT NOT NULL,
  "username" TEXT,
  "firstName" TEXT,
  "lastName" TEXT,
  "linkedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TelegramAccount_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "TelegramAccount_telegramUserId_key" UNIQUE ("telegramUserId"),
  CONSTRAINT "TelegramAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Session" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ(6) NOT NULL,
  "revokedAt" TIMESTAMPTZ(6),
  "userAgent" TEXT,
  "ipAddress" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Session_tokenHash_key" UNIQUE ("tokenHash"),
  CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Role" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  CONSTRAINT "Role_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Role_key_key" UNIQUE ("key")
);
CREATE TABLE "Permission" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "description" TEXT,
  CONSTRAINT "Permission_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Permission_key_key" UNIQUE ("key")
);
CREATE TABLE "UserRole" (
  "userId" UUID NOT NULL,
  "roleId" UUID NOT NULL,
  "assignedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserRole_pkey" PRIMARY KEY ("userId", "roleId"),
  CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "RolePermission" (
  "roleId" UUID NOT NULL,
  "permissionId" UUID NOT NULL,
  CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId", "permissionId"),
  CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "ChannelCategory" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ChannelCategory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ChannelCategory_name_key" UNIQUE ("name"),
  CONSTRAINT "ChannelCategory_slug_key" UNIQUE ("slug")
);
CREATE TABLE "Channel" (
  "id" UUID NOT NULL,
  "ownerUserId" UUID NOT NULL,
  "telegramChatId" BIGINT NOT NULL,
  "type" "ChannelType" NOT NULL,
  "title" TEXT NOT NULL,
  "username" TEXT,
  "inviteUrl" TEXT,
  "description" TEXT,
  "categoryId" UUID,
  "subscriberCount" INTEGER,
  "botMembershipStatus" TEXT NOT NULL DEFAULT 'UNKNOWN',
  "status" "ChannelStatus" NOT NULL DEFAULT 'PENDING',
  "verifiedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "Channel_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Channel_telegramChatId_key" UNIQUE ("telegramChatId"),
  CONSTRAINT "Channel_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Channel_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ChannelCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "ChannelStatistics" (
  "id" UUID NOT NULL,
  "channelId" UUID NOT NULL,
  "subscriberCount" INTEGER NOT NULL,
  "sampledAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "source" TEXT,
  "metadata" JSONB,
  CONSTRAINT "ChannelStatistics_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ChannelStatistics_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "AdvertisementCategory" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdvertisementCategory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdvertisementCategory_name_key" UNIQUE ("name"),
  CONSTRAINT "AdvertisementCategory_slug_key" UNIQUE ("slug")
);
CREATE TABLE "AdvertisementPackage" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "durationHours" INTEGER,
  "pricingModel" TEXT NOT NULL,
  "price" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "minSubscribers" INTEGER,
  "maxSubscribers" INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdvertisementPackage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "AdvertisementPackageChannelCategory" (
  "packageId" UUID NOT NULL,
  "channelCategoryId" UUID NOT NULL,
  CONSTRAINT "AdvertisementPackageChannelCategory_pkey" PRIMARY KEY ("packageId", "channelCategoryId"),
  CONSTRAINT "AdvertisementPackageChannelCategory_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "AdvertisementPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "AdvertisementPackageChannelCategory_channelCategoryId_fkey" FOREIGN KEY ("channelCategoryId") REFERENCES "ChannelCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "Advertisement" (
  "id" UUID NOT NULL,
  "advertiserId" UUID NOT NULL,
  "categoryId" UUID,
  "packageId" UUID,
  "title" TEXT NOT NULL,
  "caption" TEXT,
  "targetUrl" TEXT,
  "status" "AdvertisementStatus" NOT NULL DEFAULT 'DRAFT',
  "budget" DECIMAL(14,2),
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "scheduledAt" TIMESTAMPTZ(6),
  "submittedAt" TIMESTAMPTZ(6),
  "approvedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "Advertisement_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Advertisement_advertiserId_fkey" FOREIGN KEY ("advertiserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Advertisement_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "AdvertisementCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "Advertisement_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "AdvertisementPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "AdvertisementMedia" (
  "id" UUID NOT NULL,
  "advertisementId" UUID NOT NULL,
  "mediaType" "MediaType" NOT NULL,
  "telegramFileId" TEXT,
  "storageKey" TEXT,
  "mimeType" TEXT,
  "fileSize" BIGINT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "AdvertisementMedia_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdvertisementMedia_advertisementId_fkey" FOREIGN KEY ("advertisementId") REFERENCES "Advertisement"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "AdvertisementButton" (
  "id" UUID NOT NULL,
  "advertisementId" UUID NOT NULL,
  "label" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "rowIndex" INTEGER NOT NULL DEFAULT 0,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "AdvertisementButton_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdvertisementButton_advertisementId_fkey" FOREIGN KEY ("advertisementId") REFERENCES "Advertisement"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "AdvertisementOffer" (
  "id" UUID NOT NULL,
  "advertisementId" UUID NOT NULL,
  "channelId" UUID NOT NULL,
  "publisherId" UUID NOT NULL,
  "offeredPrice" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "durationHours" INTEGER,
  "status" "OfferStatus" NOT NULL DEFAULT 'PENDING',
  "expiresAt" TIMESTAMPTZ(6),
  "respondedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdvertisementOffer_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdvertisementOffer_advertisementId_channelId_key" UNIQUE ("advertisementId", "channelId"),
  CONSTRAINT "AdvertisementOffer_advertisementId_fkey" FOREIGN KEY ("advertisementId") REFERENCES "Advertisement"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AdvertisementOffer_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AdvertisementOffer_publisherId_fkey" FOREIGN KEY ("publisherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "AdvertisementPlacement" (
  "id" UUID NOT NULL,
  "offerId" UUID NOT NULL,
  "advertisementId" UUID NOT NULL,
  "channelId" UUID NOT NULL,
  "telegramMessageId" BIGINT,
  "status" "PlacementStatus" NOT NULL DEFAULT 'QUEUED',
  "publishedAt" TIMESTAMPTZ(6),
  "scheduledDeleteAt" TIMESTAMPTZ(6),
  "errorCode" TEXT,
  "errorMessage" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdvertisementPlacement_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdvertisementPlacement_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "AdvertisementOffer"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AdvertisementPlacement_advertisementId_fkey" FOREIGN KEY ("advertisementId") REFERENCES "Advertisement"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AdvertisementPlacement_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "PaymentMethod" (
  "id" UUID NOT NULL,
  "label" TEXT NOT NULL,
  "maskedAccount" TEXT,
  "instructions" TEXT,
  "secretReference" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Payment" (
  "id" UUID NOT NULL,
  "advertisementId" UUID NOT NULL,
  "payerUserId" UUID NOT NULL,
  "methodId" UUID,
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "status" "PaymentStatus" NOT NULL DEFAULT 'AWAITING_RECEIPT',
  "reference" TEXT,
  "reviewedBy" UUID,
  "reviewedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Payment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Payment_reference_key" UNIQUE ("reference"),
  CONSTRAINT "Payment_advertisementId_fkey" FOREIGN KEY ("advertisementId") REFERENCES "Advertisement"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Payment_payerUserId_fkey" FOREIGN KEY ("payerUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Payment_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "PaymentMethod"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "PaymentReceipt" (
  "id" UUID NOT NULL,
  "paymentId" UUID NOT NULL,
  "storageKey" TEXT NOT NULL,
  "submittedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewNote" TEXT,
  "reviewedAt" TIMESTAMPTZ(6),
  CONSTRAINT "PaymentReceipt_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PaymentReceipt_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "Transaction" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "paymentId" UUID,
  "type" "TransactionType" NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "status" TEXT NOT NULL DEFAULT 'POSTED',
  "reference" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Transaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Transaction_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "SupportCategory" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "SupportCategory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SupportCategory_name_key" UNIQUE ("name")
);
CREATE TABLE "SupportTicket" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "categoryId" UUID,
  "subject" TEXT NOT NULL,
  "status" "TicketStatus" NOT NULL DEFAULT 'UNREAD',
  "assignedAdminId" UUID,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "closedAt" TIMESTAMPTZ(6),
  CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SupportTicket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "SupportTicket_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SupportCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE TABLE "SupportMessage" (
  "id" UUID NOT NULL,
  "ticketId" UUID NOT NULL,
  "senderUserId" UUID NOT NULL,
  "body" TEXT NOT NULL,
  "attachmentKey" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SupportMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "SupportMessage_senderUserId_fkey" FOREIGN KEY ("senderUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "Notification" (
  "id" UUID NOT NULL,
  "recipientUserId" UUID NOT NULL,
  "channel" TEXT NOT NULL,
  "templateKey" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
  "sentAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Notification_recipientUserId_fkey" FOREIGN KEY ("recipientUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "OutboxEvent" (
  "id" UUID NOT NULL,
  "aggregateType" TEXT NOT NULL,
  "aggregateId" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "availableAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMPTZ(6),
  "lastError" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "BotSettings" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "BotSettings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "BotSettings_key_key" UNIQUE ("key")
);
CREATE TABLE "AdminSettings" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "AdminSettings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdminSettings_key_key" UNIQUE ("key")
);
CREATE TABLE "AuditLog" (
  "id" UUID NOT NULL,
  "actorId" UUID,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "before" JSONB,
  "after" JSONB,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "TelegramAccount_userId_idx" ON "TelegramAccount"("userId");
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");
CREATE INDEX "UserRole_roleId_idx" ON "UserRole"("roleId");
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");
CREATE INDEX "Channel_ownerUserId_status_idx" ON "Channel"("ownerUserId", "status");
CREATE INDEX "Channel_categoryId_status_idx" ON "Channel"("categoryId", "status");
CREATE INDEX "ChannelStatistics_channelId_sampledAt_idx" ON "ChannelStatistics"("channelId", "sampledAt");
CREATE INDEX "AdvertisementPackageChannelCategory_channelCategoryId_idx" ON "AdvertisementPackageChannelCategory"("channelCategoryId");
CREATE INDEX "Advertisement_advertiserId_status_idx" ON "Advertisement"("advertiserId", "status");
CREATE INDEX "Advertisement_status_createdAt_idx" ON "Advertisement"("status", "createdAt");
CREATE INDEX "AdvertisementMedia_advertisementId_sortOrder_idx" ON "AdvertisementMedia"("advertisementId", "sortOrder");
CREATE INDEX "AdvertisementButton_advertisementId_rowIndex_sortOrder_idx" ON "AdvertisementButton"("advertisementId", "rowIndex", "sortOrder");
CREATE INDEX "AdvertisementOffer_publisherId_status_idx" ON "AdvertisementOffer"("publisherId", "status");
CREATE INDEX "AdvertisementOffer_advertisementId_status_idx" ON "AdvertisementOffer"("advertisementId", "status");
CREATE INDEX "AdvertisementPlacement_channelId_status_idx" ON "AdvertisementPlacement"("channelId", "status");
CREATE INDEX "AdvertisementPlacement_advertisementId_status_idx" ON "AdvertisementPlacement"("advertisementId", "status");
CREATE INDEX "Payment_status_createdAt_idx" ON "Payment"("status", "createdAt");
CREATE INDEX "Payment_payerUserId_status_idx" ON "Payment"("payerUserId", "status");
CREATE INDEX "PaymentReceipt_paymentId_submittedAt_idx" ON "PaymentReceipt"("paymentId", "submittedAt");
CREATE INDEX "Transaction_userId_createdAt_idx" ON "Transaction"("userId", "createdAt");
CREATE INDEX "Transaction_paymentId_idx" ON "Transaction"("paymentId");
CREATE INDEX "SupportTicket_status_createdAt_idx" ON "SupportTicket"("status", "createdAt");
CREATE INDEX "SupportTicket_userId_createdAt_idx" ON "SupportTicket"("userId", "createdAt");
CREATE INDEX "SupportMessage_ticketId_createdAt_idx" ON "SupportMessage"("ticketId", "createdAt");
CREATE INDEX "Notification_recipientUserId_status_createdAt_idx" ON "Notification"("recipientUserId", "status", "createdAt");
CREATE INDEX "OutboxEvent_status_availableAt_idx" ON "OutboxEvent"("status", "availableAt");
CREATE INDEX "OutboxEvent_aggregateType_aggregateId_idx" ON "OutboxEvent"("aggregateType", "aggregateId");
CREATE INDEX "AuditLog_entityType_entityId_createdAt_idx" ON "AuditLog"("entityType", "entityId", "createdAt");
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");