/*
  Warnings:

  - You are about to drop the column `region_id` on the `host_profiles` table. All the data in the column will be lost.
  - Added the required column `city_id` to the `host_profiles` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "host_profiles" DROP CONSTRAINT "host_profiles_region_id_fkey";

-- AlterTable
ALTER TABLE "host_profiles" DROP COLUMN "region_id",
ADD COLUMN     "city_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "cities" (
    "id" UUID NOT NULL,
    "region_id" UUID NOT NULL,
    "geoname_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "population" INTEGER,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cities_geoname_id_key" ON "cities"("geoname_id");

-- CreateIndex
CREATE INDEX "cities_region_id_idx" ON "cities"("region_id");

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_region_id_fkey" FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "host_profiles" ADD CONSTRAINT "host_profiles_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
