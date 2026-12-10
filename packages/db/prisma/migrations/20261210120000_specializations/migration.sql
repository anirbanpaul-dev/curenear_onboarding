-- Specializations become master data: one row per narrower specialization,
-- linked to the specialty it belongs to. The doctor form reads this table.
CREATE TABLE "specializations" (
  "id" UUID NOT NULL,
  "specialty_id" UUID NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "specializations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "specializations_specialty_id_code_key"
  ON "specializations"("specialty_id", "code");
CREATE INDEX "specializations_specialty_id_idx" ON "specializations"("specialty_id");

ALTER TABLE "specializations"
  ADD CONSTRAINT "specializations_specialty_id_fkey"
  FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
