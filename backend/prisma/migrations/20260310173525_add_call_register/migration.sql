-- CreateEnum
CREATE TYPE "CallRegisterStatus" AS ENUM ('PENDING', 'CALLED', 'NOT_RESPOND');

-- CreateTable
CREATE TABLE "CallRegister" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "engineOilDueDate" DATE NOT NULL,
    "transmissionOilDueDate" DATE NOT NULL,
    "status" "CallRegisterStatus" NOT NULL DEFAULT 'PENDING',
    "note" TEXT,
    "calledAt" TIMESTAMP(3),
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CallRegister_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CallRegister_serviceId_key" ON "CallRegister"("serviceId");

-- AddForeignKey
ALTER TABLE "CallRegister" ADD CONSTRAINT "CallRegister_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallRegister" ADD CONSTRAINT "CallRegister_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
