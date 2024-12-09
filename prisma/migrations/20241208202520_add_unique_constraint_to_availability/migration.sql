/*
  Warnings:

  - A unique constraint covering the columns `[userId,day]` on the table `Availability` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Availability_userId_day_key" ON "Availability"("userId", "day");
