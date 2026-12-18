import { QueryInterface } from "sequelize";

export async function up(db: QueryInterface): Promise<void> {
  await db.sequelize.transaction(async transaction => {
    await db.sequelize.query(
      `ALTER TABLE "Announcements"
 ADD COLUMN content TEXT,
 ADD COLUMN "headerImagePath" TEXT,
 ADD COLUMN footer VARCHAR(120),
 ADD COLUMN "actionButtons" JSONB CHECK (
 CASE WHEN "actionButtons" IS NULL THEN TRUE
 WHEN jsonb_typeof("actionButtons") = 'array' THEN jsonb_array_length("actionButtons") <= 3
 ELSE FALSE END)`,
      { transaction }
    );
  });
}

export async function down(db: QueryInterface): Promise<void> {
  await db.sequelize.query(`ALTER TABLE "Announcements"
 DROP COLUMN content, DROP COLUMN "headerImagePath", DROP COLUMN footer, DROP COLUMN "actionButtons"`);
}
