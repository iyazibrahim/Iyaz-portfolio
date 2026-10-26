import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { seedData } from '../content/seed/data'

const machineMonitoringChart = seedData.projects.find(
  (project) => project.slug === 'machine-monitoring-platform',
)?.mermaid

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "projects"
      ADD COLUMN IF NOT EXISTS "mermaid" varchar;
  `)

  if (!machineMonitoringChart) return

  await db.execute(sql`
    UPDATE "projects"
    SET "mermaid" = ${machineMonitoringChart}
    WHERE "slug" = 'machine-monitoring-platform'
      AND ("mermaid" IS NULL OR "mermaid" = '');
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "projects"
      DROP COLUMN IF EXISTS "mermaid";
  `)
}
