/*
  Warnings:

  - You are about to drop the column `document_image_path` on the `host_verifications` table. All the data in the column will be lost.
  - You are about to drop the column `document_number` on the `host_verifications` table. All the data in the column will be lost.
  - Added the required column `space_type` to the `host_profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vacancies` to the `host_profiles` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `document_type` on the `host_verifications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "space_type" AS ENUM ('private_room', 'shared_room', 'whole_place');

-- CreateEnum
CREATE TYPE "document_type" AS ENUM ('national_id', 'passport');

-- DropForeignKey
ALTER TABLE "emigrant_profiles" DROP CONSTRAINT "emigrant_profiles_user_id_fkey";

-- DropForeignKey
ALTER TABLE "host_profiles" DROP CONSTRAINT "host_profiles_user_id_fkey";

-- DropForeignKey
ALTER TABLE "host_verifications" DROP CONSTRAINT "host_verifications_host_id_fkey";

-- DropForeignKey
ALTER TABLE "onboarding_drafts" DROP CONSTRAINT "onboarding_drafts_user_id_fkey";

-- AlterTable
ALTER TABLE "host_profiles" ADD COLUMN     "description" TEXT,
ADD COLUMN     "space_type" "space_type" NOT NULL,
ADD COLUMN     "vacancies" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "host_verifications" DROP COLUMN "document_image_path",
DROP COLUMN "document_number",
ADD COLUMN     "document_back_path" TEXT,
ADD COLUMN     "document_front_path" TEXT,
ADD COLUMN     "document_number_encrypted" TEXT,
DROP COLUMN "document_type",
ADD COLUMN     "document_type" "document_type" NOT NULL;

-- DropEnum
DROP TYPE "document_types";

-- CreateTable
CREATE TABLE "host_addresses" (
    "host_id" UUID NOT NULL,
    "address_line" TEXT NOT NULL,
    "postal_code" TEXT,

    CONSTRAINT "host_addresses_pkey" PRIMARY KEY ("host_id")
);

-- CreateIndex
CREATE INDEX "emigrant_profiles_destination_region_id_idx" ON "emigrant_profiles"("destination_region_id");

-- CreateIndex
CREATE INDEX "emigrant_profiles_current_region_id_idx" ON "emigrant_profiles"("current_region_id");

-- CreateIndex
CREATE INDEX "host_profiles_city_id_idx" ON "host_profiles"("city_id");

-- CreateIndex
CREATE INDEX "host_verifications_status_idx" ON "host_verifications"("status");

-- CreateIndex
CREATE INDEX "onboarding_drafts_expires_at_idx" ON "onboarding_drafts"("expires_at");

-- CreateIndex
CREATE INDEX "regions_country_code_idx" ON "regions"("country_code");

-- AddForeignKey
ALTER TABLE "onboarding_drafts" ADD CONSTRAINT "onboarding_drafts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emigrant_profiles" ADD CONSTRAINT "emigrant_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "host_profiles" ADD CONSTRAINT "host_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "host_addresses" ADD CONSTRAINT "host_addresses_host_id_fkey" FOREIGN KEY ("host_id") REFERENCES "host_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "host_verifications" ADD CONSTRAINT "host_verifications_host_id_fkey" FOREIGN KEY ("host_id") REFERENCES "host_profiles"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
