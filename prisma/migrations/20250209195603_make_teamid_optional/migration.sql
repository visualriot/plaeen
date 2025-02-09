-- AlterTable
ALTER TABLE "favouritedGame" ADD COLUMN     "teamId" INTEGER;

-- AddForeignKey
ALTER TABLE "favouritedGame" ADD CONSTRAINT "favouritedGame_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
