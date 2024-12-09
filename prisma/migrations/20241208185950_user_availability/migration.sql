/*
  Warnings:

  - You are about to drop the column `userCalendarId` on the `Availability` table. All the data in the column will be lost.
  - You are about to drop the `UserCalendar` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `userId` to the `Availability` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Availability" DROP CONSTRAINT "Availability_userCalendarId_fkey";

-- DropForeignKey
ALTER TABLE "UserCalendar" DROP CONSTRAINT "UserCalendar_userId_fkey";

-- AlterTable
ALTER TABLE "Availability" DROP COLUMN "userCalendarId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- DropTable
DROP TABLE "UserCalendar";

-- AddForeignKey
ALTER TABLE "Availability" ADD CONSTRAINT "Availability_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
