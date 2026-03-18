-- AlterTable
ALTER TABLE "CallRegister" ALTER COLUMN "engineOilDueDate" DROP NOT NULL,
ALTER COLUMN "transmissionOilDueDate" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Service" ALTER COLUMN "engineOilDueDate" DROP NOT NULL,
ALTER COLUMN "transmissionOilDueDate" DROP NOT NULL;
