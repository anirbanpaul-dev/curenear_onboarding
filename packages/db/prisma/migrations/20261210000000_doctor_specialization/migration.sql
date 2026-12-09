-- Doctors can claim narrower specializations, kept apart from areas of interest.
ALTER TABLE "doctor_profiles"
  ADD COLUMN "specialization" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
