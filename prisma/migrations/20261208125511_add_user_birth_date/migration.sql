/*
  Warnings:

  - You are about to drop the column `adult_confirmed_at` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "users" DROP COLUMN "adult_confirmed_at",
ADD COLUMN     "birth_date" DATE;
