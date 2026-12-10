CREATE TABLE "Organisation" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Organisation_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "User" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';
ALTER TABLE "User" DROP COLUMN "apiKey";
ALTER TABLE "User" DROP COLUMN "paychanguSecretKey";

CREATE TABLE "Membership" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'business_owner',
  "status" TEXT NOT NULL DEFAULT 'active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

CREATE TEMP TABLE "migration_user_org_map" AS
SELECT "id" AS "userId", gen_random_uuid()::text AS "organisationId"
FROM "User";

INSERT INTO "Organisation" ("id", "name")
SELECT m."organisationId", u."email" || ' workspace'
FROM "migration_user_org_map" m JOIN "User" u ON u."id" = m."userId";

INSERT INTO "Membership" ("id", "userId", "organisationId", "role", "status")
SELECT gen_random_uuid()::text, u."id", m."organisationId", u."role", 'active'
FROM "User" u JOIN "migration_user_org_map" m ON m."userId" = u."id";

ALTER TABLE "Transaction" ADD COLUMN "organisationId" TEXT;
UPDATE "Transaction" t
SET "organisationId" = m."organisationId"
FROM "migration_user_org_map" m
WHERE t."userId" = m."userId";
ALTER TABLE "Transaction" ALTER COLUMN "organisationId" SET NOT NULL;
ALTER TABLE "Transaction" ADD COLUMN "sourceReference" TEXT;
ALTER TABLE "Transaction" ADD COLUMN "currency" TEXT;
ALTER TABLE "Transaction" ALTER COLUMN "amount" TYPE DECIMAL(20,2) USING "amount"::DECIMAL(20,2);
ALTER TABLE "User" DROP COLUMN "role";

CREATE TABLE "AuditEvent" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "actorUserId" TEXT,
  "action" TEXT NOT NULL,
  "resourceType" TEXT NOT NULL,
  "resourceId" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Membership_userId_organisationId_key" ON "Membership"("userId", "organisationId");
CREATE INDEX "Membership_organisationId_status_idx" ON "Membership"("organisationId", "status");
CREATE UNIQUE INDEX "Transaction_organisationId_sourceReference_key" ON "Transaction"("organisationId", "sourceReference");
CREATE INDEX "Transaction_organisationId_createdAt_idx" ON "Transaction"("organisationId", "createdAt");
CREATE INDEX "AuditEvent_organisationId_createdAt_idx" ON "AuditEvent"("organisationId", "createdAt");
CREATE INDEX "AuditEvent_actorUserId_createdAt_idx" ON "AuditEvent"("actorUserId", "createdAt");

ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

DROP TABLE "migration_user_org_map";
