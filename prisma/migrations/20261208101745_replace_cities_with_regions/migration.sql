/*
  Warnings:

  - You are about to drop the column `current_city_id` on the `emigrant_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `destination_city_id` on the `emigrant_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `city_id` on the `host_profiles` table. All the data in the column will be lost.
  - You are about to drop the `cities` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `current_region_id` to the `emigrant_profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `destination_region_id` to the `emigrant_profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `region_id` to the `host_profiles` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "cities" DROP CONSTRAINT "cities_region_id_fkey";

-- DropForeignKey
ALTER TABLE "emigrant_profiles" DROP CONSTRAINT "emigrant_profiles_current_city_id_fkey";

-- DropForeignKey
ALTER TABLE "emigrant_profiles" DROP CONSTRAINT "emigrant_profiles_destination_city_id_fkey";

-- DropForeignKey
ALTER TABLE "host_profiles" DROP CONSTRAINT "host_profiles_city_id_fkey";

-- AlterTable
ALTER TABLE "emigrant_profiles" DROP COLUMN "current_city_id",
DROP COLUMN "destination_city_id",
ADD COLUMN     "current_region_id" UUID NOT NULL,
ADD COLUMN     "destination_region_id" UUID NOT NULL;

-- AlterTable
ALTER TABLE "host_profiles" DROP COLUMN "city_id",
ADD COLUMN     "region_id" UUID NOT NULL;

-- DropTable
DROP TABLE "cities";

-- AddForeignKey
ALTER TABLE "emigrant_profiles" ADD CONSTRAINT "emigrant_profiles_destination_region_id_fkey" FOREIGN KEY ("destination_region_id") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "emigrant_profiles" ADD CONSTRAINT "emigrant_profiles_current_region_id_fkey" FOREIGN KEY ("current_region_id") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "host_profiles" ADD CONSTRAINT "host_profiles_region_id_fkey" FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
