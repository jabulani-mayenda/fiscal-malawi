CREATE TABLE "RuleVersion" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "thresholdAmount" DECIMAL(20,2) NOT NULL,
  "priority" INTEGER NOT NULL DEFAULT 3,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "createdByUserId" TEXT NOT NULL,
  "approvedByUserId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "approvedAt" TIMESTAMP(3),
  CONSTRAINT "RuleVersion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Alert" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "transactionId" TEXT NOT NULL,
  "ruleVersionId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "priority" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Alert_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InvestigationCase" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "priority" INTEGER NOT NULL,
  "disposition" TEXT,
  "assignedToUserId" TEXT,
  "openedByUserId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "closedAt" TIMESTAMP(3),
  "alertId" TEXT NOT NULL,
  CONSTRAINT "InvestigationCase_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "InvestigationNote" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "caseId" TEXT NOT NULL,
  "authorUserId" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InvestigationNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Invitation" (
  "id" TEXT NOT NULL,
  "organisationId" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "createdByUserId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "acceptedAt" TIMESTAMP(3),
  "revokedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RuleVersion_organisationId_code_version_key" ON "RuleVersion"("organisationId", "code", "version");
CREATE INDEX "RuleVersion_organisationId_code_status_idx" ON "RuleVersion"("organisationId", "code", "status");
CREATE UNIQUE INDEX "RuleVersion_one_approved_per_code" ON "RuleVersion"("organisationId", "code") WHERE "status" = 'approved';
CREATE UNIQUE INDEX "Alert_organisationId_transactionId_ruleVersionId_key" ON "Alert"("organisationId", "transactionId", "ruleVersionId");
CREATE INDEX "Alert_organisationId_status_priority_createdAt_idx" ON "Alert"("organisationId", "status", "priority", "createdAt");
CREATE UNIQUE INDEX "InvestigationCase_alertId_key" ON "InvestigationCase"("alertId");
CREATE INDEX "InvestigationCase_organisationId_status_priority_createdAt_idx" ON "InvestigationCase"("organisationId", "status", "priority", "createdAt");
CREATE INDEX "InvestigationCase_organisationId_assignedToUserId_status_idx" ON "InvestigationCase"("organisationId", "assignedToUserId", "status");
CREATE INDEX "InvestigationNote_organisationId_caseId_createdAt_idx" ON "InvestigationNote"("organisationId", "caseId", "createdAt");
CREATE UNIQUE INDEX "Invitation_tokenHash_key" ON "Invitation"("tokenHash");
CREATE INDEX "Invitation_organisationId_email_acceptedAt_idx" ON "Invitation"("organisationId", "email", "acceptedAt");

ALTER TABLE "RuleVersion" ADD CONSTRAINT "RuleVersion_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_ruleVersionId_fkey" FOREIGN KEY ("ruleVersionId") REFERENCES "RuleVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "InvestigationCase" ADD CONSTRAINT "InvestigationCase_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InvestigationCase" ADD CONSTRAINT "InvestigationCase_alertId_fkey" FOREIGN KEY ("alertId") REFERENCES "Alert"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InvestigationNote" ADD CONSTRAINT "InvestigationNote_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "InvestigationCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "Organisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE FUNCTION "reject_immutable_record_change"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'This record is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "AuditEvent_immutable" BEFORE UPDATE OR DELETE ON "AuditEvent"
FOR EACH ROW EXECUTE FUNCTION "reject_immutable_record_change"();
CREATE TRIGGER "InvestigationNote_immutable" BEFORE UPDATE OR DELETE ON "InvestigationNote"
FOR EACH ROW EXECUTE FUNCTION "reject_immutable_record_change"();
