-- CreateEnum
CREATE TYPE "ApartmentStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('ANNOUNCED', 'IN_PROGRESS', 'COMMISSIONING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ProjectClass" AS ENUM ('BUSINESS', 'PREMIUM');

-- CreateEnum
CREATE TYPE "BuildingStatus" AS ENUM ('FOUNDATION', 'FRAME', 'FACADE', 'FINISHING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "CommercialPurpose" AS ENUM ('RETAIL', 'OFFICE', 'RESTAURANT', 'SERVICE', 'SHOWROOM');

-- CreateEnum
CREATE TYPE "CommercialStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('PERMITS', 'LICENSES', 'LAND', 'CERTIFICATES', 'TECHNICAL');

-- CreateEnum
CREATE TYPE "NewsCategory" AS ENUM ('COMPANY', 'CONSTRUCTION', 'NEW_PROJECTS', 'PROMOTIONS', 'ARCHITECTURE', 'LIFESTYLE');

-- CreateEnum
CREATE TYPE "InfrastructureCategory" AS ENUM ('SCHOOL', 'KINDERGARTEN', 'CAFE', 'RESTAURANT', 'SUPERMARKET', 'SPORT', 'MEDICAL', 'PARK', 'TRANSPORT', 'METRO', 'MALL');

-- CreateEnum
CREATE TYPE "LeadType" AS ENUM ('CONSULTATION', 'VIEWING', 'BOOKING', 'CALLBACK', 'COMMERCIAL', 'PRESENTATION', 'PAYMENT_PLAN');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'VIEWING', 'RESERVED', 'WON', 'LOST');

-- CreateEnum
CREATE TYPE "CrmSyncStatus" AS ENUM ('PENDING', 'SYNCED', 'FAILED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "MediaCategory" AS ENUM ('EXTERIOR', 'TERRITORY', 'LOBBY', 'APARTMENTS', 'VIEWS', 'EVENING');

-- CreateEnum
CREATE TYPE "ApartmentPlanKind" AS ENUM ('SCHEMATIC', 'FURNISHED', 'VISUAL_3D');

-- CreateEnum
CREATE TYPE "OfferKind" AS ENUM ('DOWN_PAYMENT_DISCOUNT', 'PAYMENT_PLAN', 'PARKING_GIFT', 'LIMITED_COLLECTION', 'READY_APARTMENTS');

-- CreateTable
CREATE TABLE "Developer" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "about" TEXT NOT NULL,
    "founded" INTEGER NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "yearsOnMarket" INTEGER NOT NULL,
    "completedHouses" INTEGER NOT NULL,
    "familiesHoused" INTEGER NOT NULL,
    "squareMetres" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Developer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manager" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "photoUrl" TEXT,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "developerId" TEXT NOT NULL,
    "projectId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Manager_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameUk" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "developerId" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL,
    "class" "ProjectClass" NOT NULL,
    "concept" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "architect" TEXT NOT NULL,
    "buildingsCount" INTEGER NOT NULL,
    "floorsMin" INTEGER NOT NULL,
    "floorsMax" INTEGER NOT NULL,
    "apartmentsTotal" INTEGER NOT NULL,
    "completionYear" INTEGER NOT NULL,
    "completionQuarter" INTEGER NOT NULL,
    "landAreaHa" DECIMAL(6,2) NOT NULL,
    "greenAreaHa" DECIMAL(6,2) NOT NULL,
    "parkingPlaces" INTEGER NOT NULL,
    "ceilingHeight" DECIMAL(3,2) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "heroImage" TEXT NOT NULL,
    "masterplanImage" TEXT NOT NULL,
    "cardImage" TEXT NOT NULL,
    "ogImage" TEXT NOT NULL,
    "masterplanViewBox" TEXT NOT NULL DEFAULT '0 0 1600 1000',
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectHighlight" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectHighlight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectImage" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "category" "MediaCategory" NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "caption" TEXT,
    "projectId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectFaq" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectFaq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Building" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "BuildingStatus" NOT NULL,
    "floorsCount" INTEGER NOT NULL,
    "sectionsCount" INTEGER NOT NULL,
    "completionYear" INTEGER NOT NULL,
    "completionQuarter" INTEGER NOT NULL,
    "shapePoints" TEXT NOT NULL,
    "labelX" DOUBLE PRECISION NOT NULL,
    "labelY" DOUBLE PRECISION NOT NULL,
    "facadeImage" TEXT,
    "facadeViewBox" TEXT NOT NULL DEFAULT '0 0 900 1200',
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Building_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Section" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "buildingId" TEXT NOT NULL,
    "floorsCount" INTEGER NOT NULL,
    "facadeX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "facadeWidth" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Floor" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "sectionId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "planImage" TEXT NOT NULL,
    "planViewBox" TEXT NOT NULL DEFAULT '0 0 1200 900',
    "apartmentsCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Floor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Apartment" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "buildingId" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "floorId" TEXT NOT NULL,
    "rooms" INTEGER NOT NULL,
    "area" DECIMAL(6,2) NOT NULL,
    "livingArea" DECIMAL(6,2),
    "kitchenArea" DECIMAL(6,2),
    "balconyArea" DECIMAL(6,2),
    "terraceArea" DECIMAL(6,2),
    "floorNumber" INTEGER NOT NULL,
    "ceilingHeight" DECIMAL(3,2) NOT NULL,
    "priceMinor" BIGINT NOT NULL,
    "pricePerSquareMeterMinor" BIGINT NOT NULL,
    "status" "ApartmentStatus" NOT NULL DEFAULT 'AVAILABLE',
    "hasBalcony" BOOLEAN NOT NULL DEFAULT false,
    "hasTerrace" BOOLEAN NOT NULL DEFAULT false,
    "isDuplex" BOOLEAN NOT NULL DEFAULT false,
    "view" TEXT,
    "orientation" TEXT,
    "planImage" TEXT NOT NULL,
    "furnishedPlanImage" TEXT,
    "visual3dImage" TEXT,
    "shapePoints" TEXT,
    "completionYear" INTEGER NOT NULL,
    "completionQuarter" INTEGER NOT NULL,
    "soldAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Apartment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApartmentFeature" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ApartmentFeature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApartmentImage" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ApartmentImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApartmentPlan" (
    "id" TEXT NOT NULL,
    "kind" "ApartmentPlanKind" NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ApartmentPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommercialUnit" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "buildingCode" TEXT NOT NULL,
    "purpose" "CommercialPurpose" NOT NULL,
    "status" "CommercialStatus" NOT NULL DEFAULT 'AVAILABLE',
    "area" DECIMAL(7,2) NOT NULL,
    "floorNumber" INTEGER NOT NULL,
    "ceilingHeight" DECIMAL(3,2) NOT NULL,
    "priceMinor" BIGINT NOT NULL,
    "pricePerSquareMeterMinor" BIGINT NOT NULL,
    "hasSeparateEntrance" BOOLEAN NOT NULL DEFAULT true,
    "hasShopWindow" BOOLEAN NOT NULL DEFAULT false,
    "hasVentilation" BOOLEAN NOT NULL DEFAULT false,
    "powerKw" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "planImage" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommercialUnit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InfrastructurePoint" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "InfrastructureCategory" NOT NULL,
    "projectId" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "walkMinutes" INTEGER NOT NULL,
    "driveMinutes" INTEGER,
    "distanceM" INTEGER NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "InfrastructurePoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConstructionUpdate" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "buildingCode" TEXT,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "overallProgress" INTEGER NOT NULL,
    "videoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConstructionUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConstructionStage" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "progress" INTEGER NOT NULL,
    "updateId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ConstructionStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConstructionImage" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "updateId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ConstructionImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "DocumentCategory" NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "number" TEXT,
    "projectId" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "previewImage" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedFile" (
    "id" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "checksum" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "OfferKind" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "conditions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3),
    "badge" TEXT,
    "image" TEXT NOT NULL,
    "projectId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsArticle" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" "NewsCategory" NOT NULL,
    "coverImage" TEXT NOT NULL,
    "coverAlt" TEXT NOT NULL,
    "gallery" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "readMinutes" INTEGER NOT NULL DEFAULT 3,
    "projectId" TEXT,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsArticle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "comment" TEXT,
    "type" "LeadType" NOT NULL,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "source" TEXT NOT NULL,
    "projectId" TEXT,
    "apartmentId" TEXT,
    "commercialUnitId" TEXT,
    "managerId" TEXT,
    "pageUrl" TEXT,
    "referrer" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    "crmStatus" "CrmSyncStatus" NOT NULL DEFAULT 'PENDING',
    "crmId" TEXT,
    "crmError" TEXT,
    "crmSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadInterest" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadAuditEntry" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadAuditEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ApartmentOffers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ApartmentOffers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Developer_slug_key" ON "Developer"("slug");

-- CreateIndex
CREATE INDEX "Manager_developerId_idx" ON "Manager"("developerId");

-- CreateIndex
CREATE INDEX "Manager_projectId_idx" ON "Manager"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE INDEX "Project_status_idx" ON "Project"("status");

-- CreateIndex
CREATE INDEX "Project_isPublished_sortOrder_idx" ON "Project"("isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "ProjectHighlight_projectId_idx" ON "ProjectHighlight"("projectId");

-- CreateIndex
CREATE INDEX "ProjectImage_projectId_category_idx" ON "ProjectImage"("projectId", "category");

-- CreateIndex
CREATE INDEX "ProjectFaq_projectId_idx" ON "ProjectFaq"("projectId");

-- CreateIndex
CREATE INDEX "Building_projectId_idx" ON "Building"("projectId");

-- CreateIndex
CREATE INDEX "Building_status_idx" ON "Building"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Building_projectId_code_key" ON "Building"("projectId", "code");

-- CreateIndex
CREATE INDEX "Section_buildingId_idx" ON "Section"("buildingId");

-- CreateIndex
CREATE UNIQUE INDEX "Section_buildingId_code_key" ON "Section"("buildingId", "code");

-- CreateIndex
CREATE INDEX "Floor_buildingId_idx" ON "Floor"("buildingId");

-- CreateIndex
CREATE INDEX "Floor_sectionId_idx" ON "Floor"("sectionId");

-- CreateIndex
CREATE INDEX "Floor_number_idx" ON "Floor"("number");

-- CreateIndex
CREATE UNIQUE INDEX "Floor_sectionId_number_key" ON "Floor"("sectionId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "Apartment_publicId_key" ON "Apartment"("publicId");

-- CreateIndex
CREATE INDEX "Apartment_projectId_idx" ON "Apartment"("projectId");

-- CreateIndex
CREATE INDEX "Apartment_buildingId_idx" ON "Apartment"("buildingId");

-- CreateIndex
CREATE INDEX "Apartment_sectionId_idx" ON "Apartment"("sectionId");

-- CreateIndex
CREATE INDEX "Apartment_floorId_idx" ON "Apartment"("floorId");

-- CreateIndex
CREATE INDEX "Apartment_rooms_idx" ON "Apartment"("rooms");

-- CreateIndex
CREATE INDEX "Apartment_priceMinor_idx" ON "Apartment"("priceMinor");

-- CreateIndex
CREATE INDEX "Apartment_area_idx" ON "Apartment"("area");

-- CreateIndex
CREATE INDEX "Apartment_status_idx" ON "Apartment"("status");

-- CreateIndex
CREATE INDEX "Apartment_floorNumber_idx" ON "Apartment"("floorNumber");

-- CreateIndex
CREATE INDEX "Apartment_projectId_status_idx" ON "Apartment"("projectId", "status");

-- CreateIndex
CREATE INDEX "Apartment_status_rooms_priceMinor_idx" ON "Apartment"("status", "rooms", "priceMinor");

-- CreateIndex
CREATE INDEX "ApartmentFeature_apartmentId_idx" ON "ApartmentFeature"("apartmentId");

-- CreateIndex
CREATE INDEX "ApartmentImage_apartmentId_idx" ON "ApartmentImage"("apartmentId");

-- CreateIndex
CREATE INDEX "ApartmentPlan_apartmentId_kind_idx" ON "ApartmentPlan"("apartmentId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "CommercialUnit_publicId_key" ON "CommercialUnit"("publicId");

-- CreateIndex
CREATE INDEX "CommercialUnit_projectId_idx" ON "CommercialUnit"("projectId");

-- CreateIndex
CREATE INDEX "CommercialUnit_purpose_idx" ON "CommercialUnit"("purpose");

-- CreateIndex
CREATE INDEX "CommercialUnit_status_idx" ON "CommercialUnit"("status");

-- CreateIndex
CREATE INDEX "CommercialUnit_priceMinor_idx" ON "CommercialUnit"("priceMinor");

-- CreateIndex
CREATE INDEX "CommercialUnit_area_idx" ON "CommercialUnit"("area");

-- CreateIndex
CREATE INDEX "InfrastructurePoint_projectId_category_idx" ON "InfrastructurePoint"("projectId", "category");

-- CreateIndex
CREATE INDEX "ConstructionUpdate_projectId_year_month_idx" ON "ConstructionUpdate"("projectId", "year", "month");

-- CreateIndex
CREATE INDEX "ConstructionUpdate_projectId_idx" ON "ConstructionUpdate"("projectId");

-- CreateIndex
CREATE INDEX "ConstructionStage_updateId_idx" ON "ConstructionStage"("updateId");

-- CreateIndex
CREATE INDEX "ConstructionImage_updateId_idx" ON "ConstructionImage"("updateId");

-- CreateIndex
CREATE INDEX "Document_projectId_category_idx" ON "Document"("projectId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "UploadedFile_storageKey_key" ON "UploadedFile"("storageKey");

-- CreateIndex
CREATE INDEX "UploadedFile_mimeType_idx" ON "UploadedFile"("mimeType");

-- CreateIndex
CREATE UNIQUE INDEX "Offer_slug_key" ON "Offer"("slug");

-- CreateIndex
CREATE INDEX "Offer_isActive_sortOrder_idx" ON "Offer"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "Offer_projectId_idx" ON "Offer"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "NewsArticle_slug_key" ON "NewsArticle"("slug");

-- CreateIndex
CREATE INDEX "NewsArticle_category_idx" ON "NewsArticle"("category");

-- CreateIndex
CREATE INDEX "NewsArticle_publishedAt_idx" ON "NewsArticle"("publishedAt");

-- CreateIndex
CREATE INDEX "NewsArticle_isPublished_publishedAt_idx" ON "NewsArticle"("isPublished", "publishedAt");

-- CreateIndex
CREATE INDEX "Lead_status_idx" ON "Lead"("status");

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");

-- CreateIndex
CREATE INDEX "Lead_projectId_idx" ON "Lead"("projectId");

-- CreateIndex
CREATE INDEX "Lead_type_idx" ON "Lead"("type");

-- CreateIndex
CREATE INDEX "Lead_crmStatus_idx" ON "Lead"("crmStatus");

-- CreateIndex
CREATE INDEX "LeadInterest_apartmentId_idx" ON "LeadInterest"("apartmentId");

-- CreateIndex
CREATE UNIQUE INDEX "LeadInterest_leadId_apartmentId_key" ON "LeadInterest"("leadId", "apartmentId");

-- CreateIndex
CREATE INDEX "LeadAuditEntry_leadId_idx" ON "LeadAuditEntry"("leadId");

-- CreateIndex
CREATE INDEX "LeadAuditEntry_createdAt_idx" ON "LeadAuditEntry"("createdAt");

-- CreateIndex
CREATE INDEX "_ApartmentOffers_B_index" ON "_ApartmentOffers"("B");

-- AddForeignKey
ALTER TABLE "Manager" ADD CONSTRAINT "Manager_developerId_fkey" FOREIGN KEY ("developerId") REFERENCES "Developer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manager" ADD CONSTRAINT "Manager_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_developerId_fkey" FOREIGN KEY ("developerId") REFERENCES "Developer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectHighlight" ADD CONSTRAINT "ProjectHighlight_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectImage" ADD CONSTRAINT "ProjectImage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectFaq" ADD CONSTRAINT "ProjectFaq_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Building" ADD CONSTRAINT "Building_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Section" ADD CONSTRAINT "Section_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Floor" ADD CONSTRAINT "Floor_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Floor" ADD CONSTRAINT "Floor_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartment" ADD CONSTRAINT "Apartment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartment" ADD CONSTRAINT "Apartment_buildingId_fkey" FOREIGN KEY ("buildingId") REFERENCES "Building"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartment" ADD CONSTRAINT "Apartment_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartment" ADD CONSTRAINT "Apartment_floorId_fkey" FOREIGN KEY ("floorId") REFERENCES "Floor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartmentFeature" ADD CONSTRAINT "ApartmentFeature_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartmentImage" ADD CONSTRAINT "ApartmentImage_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartmentPlan" ADD CONSTRAINT "ApartmentPlan_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommercialUnit" ADD CONSTRAINT "CommercialUnit_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InfrastructurePoint" ADD CONSTRAINT "InfrastructurePoint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConstructionUpdate" ADD CONSTRAINT "ConstructionUpdate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConstructionStage" ADD CONSTRAINT "ConstructionStage_updateId_fkey" FOREIGN KEY ("updateId") REFERENCES "ConstructionUpdate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConstructionImage" ADD CONSTRAINT "ConstructionImage_updateId_fkey" FOREIGN KEY ("updateId") REFERENCES "ConstructionUpdate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsArticle" ADD CONSTRAINT "NewsArticle_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_commercialUnitId_fkey" FOREIGN KEY ("commercialUnitId") REFERENCES "CommercialUnit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadInterest" ADD CONSTRAINT "LeadInterest_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadInterest" ADD CONSTRAINT "LeadInterest_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeadAuditEntry" ADD CONSTRAINT "LeadAuditEntry_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ApartmentOffers" ADD CONSTRAINT "_ApartmentOffers_A_fkey" FOREIGN KEY ("A") REFERENCES "Apartment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ApartmentOffers" ADD CONSTRAINT "_ApartmentOffers_B_fkey" FOREIGN KEY ("B") REFERENCES "Offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
