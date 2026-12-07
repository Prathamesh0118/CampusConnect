-- AlterTable
ALTER TABLE "Event" ADD COLUMN "category" TEXT;
ALTER TABLE "Event" ADD COLUMN "department" TEXT;
ALTER TABLE "Event" ADD COLUMN "eligibility" TEXT;
ALTER TABLE "Event" ADD COLUMN "skills" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN "department" TEXT;
ALTER TABLE "User" ADD COLUMN "interests" TEXT;
ALTER TABLE "User" ADD COLUMN "semester" INTEGER;
ALTER TABLE "User" ADD COLUMN "skills" TEXT;
