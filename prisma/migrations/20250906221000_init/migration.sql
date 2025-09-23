-- CreateTable
CREATE TABLE "TierDiscount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "gid" TEXT,
    "startsAt" DATETIME,
    "endsAt" DATETIME,
    "discountType" TEXT NOT NULL DEFAULT 'quantity',
    "discountSubType" TEXT,
    "tiers" TEXT NOT NULL,
    "additionalConfig" TEXT,
    "combinesWithOrder" BOOLEAN NOT NULL DEFAULT false,
    "combinesWithProduct" BOOLEAN NOT NULL DEFAULT true,
    "combinesWithShipping" BOOLEAN NOT NULL DEFAULT false,
    "usageLimit" INTEGER,
    "appliesOncePerCustomer" BOOLEAN NOT NULL DEFAULT false,
    "customerTags" TEXT,
    "customerSelection" TEXT NOT NULL DEFAULT 'all',
    "timeBasedConfig" TEXT,
    "customerSegmentConfig" TEXT,
    "subscriptionConfig" TEXT,
    "minimumOrderValue" REAL,
    "maximumOrderValue" REAL,
    "productIds" TEXT,
    "collectionIds" TEXT,
    "variantIds" TEXT,
    "totalUsage" INTEGER NOT NULL DEFAULT 0,
    "totalSavings" REAL NOT NULL DEFAULT 0,
    "lastUsedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CustomerSegment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discountId" TEXT,
    "criteria" TEXT NOT NULL,
    "discountPercentage" REAL,
    "discountAmount" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CustomerSegment_discountId_fkey" FOREIGN KEY ("discountId") REFERENCES "TierDiscount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DiscountUsage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "discountId" TEXT NOT NULL,
    "customerId" TEXT,
    "customerEmail" TEXT,
    "orderId" TEXT,
    "discountAmount" REAL NOT NULL,
    "originalAmount" REAL NOT NULL,
    "savingsAmount" REAL NOT NULL,
    "appliedTier" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DiscountUsage_discountId_fkey" FOREIGN KEY ("discountId") REFERENCES "TierDiscount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" DATETIME,
    "accessToken" TEXT NOT NULL,
    "userId" INTEGER,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false
);
