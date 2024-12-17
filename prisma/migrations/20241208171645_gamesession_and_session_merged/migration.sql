/*
  Warnings:

  - You are about to drop the `SessionDate` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `day` to the `GameSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationHours` to the `GameSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `GameSession` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SessionDate" DROP CONSTRAINT "SessionDate_sessionId_fkey";

-- AlterTable
ALTER TABLE "GameSession" ADD COLUMN     "day" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "durationHours" INTEGER NOT NULL,
ADD COLUMN     "hours" INTEGER[],
ADD COLUMN     "status" TEXT NOT NULL;

-- DropTable
DROP TABLE "SessionDate";
