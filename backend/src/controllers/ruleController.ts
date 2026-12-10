import { Response } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const AMOUNT_RULE = 'amount_threshold';

export const listRuleVersions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const versions = await prisma.ruleVersion.findMany({
      where: { organisationId: req.user!.organisationId },
      orderBy: [{ code: 'asc' }, { version: 'desc' }],
    });
    return res.json(versions);
  } catch {
    return res.status(500).json({ error: 'Unable to load rule versions.' });
  }
};

export const createAmountRuleDraft = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const { currency, thresholdAmount, priority } = req.body ?? {};
  const threshold = typeof thresholdAmount === 'number' ? String(thresholdAmount) : thresholdAmount;
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
    return res.status(400).json({ error: 'currency must be a three-letter uppercase code.' });
  }
  if (typeof threshold !== 'string' || !/^\d{1,18}(\.\d{1,2})?$/.test(threshold) || Number(threshold) <= 0) {
    return res.status(400).json({ error: 'thresholdAmount must be positive and have at most two decimal places.' });
  }
  if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
    return res.status(400).json({ error: 'priority must be an integer from 1 (highest) to 5 (lowest).' });
  }

  try {
    const latest = await prisma.ruleVersion.findFirst({
      where: { organisationId: actor.organisationId, code: AMOUNT_RULE },
      orderBy: { version: 'desc' },
      select: { version: true },
    });
    const version = (latest?.version ?? 0) + 1;
    const rule = await prisma.$transaction(async (db) => {
      const created = await db.ruleVersion.create({ data: {
        organisationId: actor.organisationId,
        code: AMOUNT_RULE,
        version,
        currency,
        thresholdAmount: new Prisma.Decimal(threshold),
        priority,
        createdByUserId: actor.userId,
        status: 'draft',
      } });
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'rule.draft_created',
        resourceType: 'rule_version',
        resourceId: created.id,
        metadata: { code: created.code, version, currency, thresholdAmount: threshold, priority },
      } });
      return created;
    });
    return res.status(201).json(rule);
  } catch (error: any) {
    if (error?.code === 'P2002') return res.status(409).json({ error: 'A rule version was created concurrently. Please retry.' });
    return res.status(500).json({ error: 'Unable to create rule draft.' });
  }
};

export const approveRuleVersion = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  try {
    const draft = await prisma.ruleVersion.findFirst({
      where: { id: req.params.id, organisationId: actor.organisationId },
    });
    if (!draft) return res.status(404).json({ error: 'Rule version not found.' });
    if (draft.status !== 'draft') return res.status(409).json({ error: 'Only draft rule versions can be approved.' });
    if (draft.createdByUserId === actor.userId) {
      return res.status(403).json({ error: 'A different administrator must approve this rule version.' });
    }

    const approved = await prisma.$transaction(async (db) => {
      await db.ruleVersion.updateMany({
        where: { organisationId: actor.organisationId, code: draft.code, status: 'approved' },
        data: { status: 'retired' },
      });
      const changed = await db.ruleVersion.updateMany({
        where: { id: draft.id, organisationId: actor.organisationId, status: 'draft' },
        data: { status: 'approved', approvedByUserId: actor.userId, approvedAt: new Date() },
      });
      if (changed.count !== 1) throw new Error('Draft status changed during approval.');
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'rule.approved',
        resourceType: 'rule_version',
        resourceId: draft.id,
        metadata: { code: draft.code, version: draft.version, createdByUserId: draft.createdByUserId },
      } });
      return db.ruleVersion.findUniqueOrThrow({ where: { id: draft.id } });
    });
    return res.json(approved);
  } catch (error: any) {
    if (error?.code === 'P2025' || error?.message === 'Draft status changed during approval.') {
      return res.status(409).json({ error: 'Rule version changed during approval. Refresh and retry.' });
    }
    if (error?.code === 'P2002') return res.status(409).json({ error: 'Another approved version exists. Refresh and retry.' });
    return res.status(500).json({ error: 'Unable to approve rule version.' });
  }
};
