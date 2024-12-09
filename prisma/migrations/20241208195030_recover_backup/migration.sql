/*
  Warnings:

  - You are about to drop the column `adminId` on the `GameSession` table. All the data in the column will be lost.
  - You are about to drop the column `day` on the `GameSession` table. All the data in the column will be lost.
  - You are about to drop the column `durationHours` on the `GameSession` table. All the data in the column will be lost.
  - You are about to drop the column `hours` on the `GameSession` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `GameSession` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `GameSession` table. All the data in the column will be lost.
  - The primary key for the `Team` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `adminId` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `avatarUrl` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `createdBy` on the `Team` table. All the data in the column will be lost.
  - The `id` column on the `Team` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `Availability` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HourState` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TeamCalendar` table. If the table is not empty, all the data it contains will be lost.
  - Changed the type of `teamId` on the `GameSession` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `image` to the `Team` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `teamId` on the `TeamUser` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "Availability" DROP CONSTRAINT "Availability_userId_fkey";

-- DropForeignKey
ALTER TABLE "GameSession" DROP CONSTRAINT "GameSession_teamId_fkey";

-- DropForeignKey
ALTER TABLE "HourState" DROP CONSTRAINT "HourState_availabilityId_fkey";

-- DropForeignKey
ALTER TABLE "TeamCalendar" DROP CONSTRAINT "TeamCalendar_teamId_fkey";

-- DropForeignKey
ALTER TABLE "TeamUser" DROP CONSTRAINT "TeamUser_teamId_fkey";

-- AlterTable
ALTER TABLE "GameSession" DROP COLUMN "adminId",
DROP COLUMN "day",
DROP COLUMN "durationHours",
DROP COLUMN "hours",
DROP COLUMN "status",
DROP COLUMN "updatedAt",
DROP COLUMN "teamId",
ADD COLUMN     "teamId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Team" DROP CONSTRAINT "Team_pkey",
DROP COLUMN "adminId",
DROP COLUMN "avatarUrl",
DROP COLUMN "createdBy",
ADD COLUMN     "image" TEXT NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Team_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "TeamUser" DROP COLUMN "teamId",
ADD COLUMN     "teamId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "Availability";

-- DropTable
DROP TABLE "HourState";

-- DropTable
DROP TABLE "TeamCalendar";

-- CreateIndex
CREATE UNIQUE INDEX "TeamUser_teamId_userId_key" ON "TeamUser"("teamId", "userId");

-- AddForeignKey
ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamUser" ADD CONSTRAINT "TeamUser_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
