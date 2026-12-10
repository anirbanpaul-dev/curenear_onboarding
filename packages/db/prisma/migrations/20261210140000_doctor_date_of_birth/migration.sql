-- Doctors can record their date of birth on the profile. Optional: profiles
-- saved before this column keep working with NULL.
ALTER TABLE "doctor_profiles" ADD COLUMN "date_of_birth" DATE;
