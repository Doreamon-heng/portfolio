-- CreateTable
CREATE TABLE "SiteConfiguration" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "resumeEnabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SiteConfiguration_pkey" PRIMARY KEY ("id")
);
