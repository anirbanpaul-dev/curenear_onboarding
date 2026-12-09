-- Provider self-service onboarding.
--
-- A service provider can register itself and keep its own login. The new role
-- carries only own-scope provider permissions. `owner_user_id` points at that
-- login; `assigned_staff_user_id` is the staff member the admin hands the
-- provider to (one staff member handles many providers). Both are nullable, so
-- existing rows and staff-created providers keep working unchanged.

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PROVIDER';

ALTER TABLE "provider_organizations"
    ADD COLUMN "owner_user_id" UUID,
    ADD COLUMN "assigned_staff_user_id" UUID;

CREATE INDEX "provider_organizations_owner_user_id_idx"
    ON "provider_organizations"("owner_user_id");

CREATE INDEX "provider_organizations_assigned_staff_user_id_idx"
    ON "provider_organizations"("assigned_staff_user_id");

ALTER TABLE "provider_organizations"
    ADD CONSTRAINT "provider_organizations_owner_user_id_fkey"
    FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "provider_organizations"
    ADD CONSTRAINT "provider_organizations_assigned_staff_user_id_fkey"
    FOREIGN KEY ("assigned_staff_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
