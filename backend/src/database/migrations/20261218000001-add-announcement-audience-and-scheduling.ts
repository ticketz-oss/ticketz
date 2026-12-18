import { QueryInterface } from "sequelize";

export async function up(db: QueryInterface): Promise<void> {
  await db.sequelize.transaction(async transaction => {
    await db.sequelize.query(
      `ALTER TABLE "Announcements"
 ADD COLUMN "targetAudience" VARCHAR(20) NOT NULL DEFAULT 'all'
 CHECK ("targetAudience" IN ('all','admins','users')),
 ADD COLUMN "scheduledAt" TIMESTAMPTZ,
 ADD COLUMN "expiresAt" TIMESTAMPTZ,
 ADD CONSTRAINT announcement_dates CHECK ("expiresAt" > "scheduledAt")`,
      { transaction }
    );
  });
}

export async function down(db: QueryInterface): Promise<void> {
  await db.sequelize.query(`ALTER TABLE "Announcements"
 DROP COLUMN "targetAudience", DROP COLUMN "scheduledAt", DROP COLUMN "expiresAt"`);
}
