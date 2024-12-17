/*
  Warnings:

  - You are about to drop the column `availability` on the `UserCalendar` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserCalendar" DROP COLUMN "availability";

-- CreateTable
CREATE TABLE "Availability" (
    "id" TEXT NOT NULL,
    "day" TIMESTAMP(3) NOT NULL,
    "userCalendarId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Availability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HourState" (
    "id" TEXT NOT NULL,
    "hour" INTEGER NOT NULL,
    "state" TEXT NOT NULL,
    "availabilityId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HourState_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Availability" ADD CONSTRAINT "Availability_userCalendarId_fkey" FOREIGN KEY ("userCalendarId") REFERENCES "UserCalendar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HourState" ADD CONSTRAINT "HourState_availabilityId_fkey" FOREIGN KEY ("availabilityId") REFERENCES "Availability"("id") ON DELETE CASCADE ON UPDATE CASCADE;
