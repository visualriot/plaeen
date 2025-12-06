/*
  Warnings:

  - You are about to drop the `favouritedGame` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "TeamUser" DROP CONSTRAINT "TeamUser_userId_fkey";

-- DropForeignKey
ALTER TABLE "favouritedGame" DROP CONSTRAINT "favouritedGame_teamId_fkey";

-- DropForeignKey
ALTER TABLE "favouritedGame" DROP CONSTRAINT "favouritedGame_userId_fkey";

-- AlterTable
ALTER TABLE "Availability" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "GameSession" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- DropTable
DROP TABLE "favouritedGame";

-- CreateTable
CREATE TABLE "FavouritedGame" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "gameId" INTEGER NOT NULL,
    "gameName" TEXT NOT NULL,
    "backgroundImage" TEXT,
    "genres" TEXT[],
    "platforms" TEXT[],
    "rating" DOUBLE PRECISION,
    "favouritedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teamId" INTEGER,

    CONSTRAINT "FavouritedGame_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Availability_userId_idx" ON "Availability"("userId");

-- AddForeignKey
ALTER TABLE "TeamUser" ADD CONSTRAINT "TeamUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FavouritedGame" ADD CONSTRAINT "FavouritedGame_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FavouritedGame" ADD CONSTRAINT "FavouritedGame_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
