-- CreateTable
CREATE TABLE "Registration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "event_id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "registration_number" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "qr_hash" TEXT NOT NULL,
    "check_in_status" BOOLEAN NOT NULL DEFAULT false,
    "check_in_timestamp" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Registration_qr_hash_key" ON "Registration"("qr_hash");
