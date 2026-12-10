import { Response } from 'express';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const caseIncludes = {
  alert: { include: { transaction: true, ruleVersion: true } },
  notes: { orderBy: { createdAt: 'asc' as const }, take: 100 },
};

export const listCases = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cases = await prisma.investigationCase.findMany({
      where: { organisationId: req.user!.organisationId },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
      take: 100,
      include: caseIncludes,
    });
    return res.json(cases);
  } catch {
    return res.status(500).json({ error: 'Unable to load investigation cases.' });
  }
};

export const getCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const item = await prisma.investigationCase.findFirst({
      where: { id: req.params.id, organisationId: req.user!.organisationId },
      include: caseIncludes,
    });
    if (!item) return res.status(404).json({ error: 'Case not found.' });
    return res.json(item);
  } catch {
    return res.status(500).json({ error: 'Unable to load case.' });
  }
};

export const assignCase = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const assignedToUserId = req.body?.assignedToUserId;
  if (typeof assignedToUserId !== 'string' || !assignedToUserId) {
    return res.status(400).json({ error: 'assignedToUserId is required.' });
  }
  try {
    const member = await prisma.membership.findFirst({
      where: {
        userId: assignedToUserId,
        organisationId: actor.organisationId,
        status: 'active',
        role: { in: ['admin', 'analyst', 'compliance_officer'] },
      },
    });
    if (!member) return res.status(400).json({ error: 'Assignee must be an active investigator in this organisation.' });
    const item = await prisma.investigationCase.findFirst({
      where: { id: req.params.id, organisationId: actor.organisationId },
    });
    if (!item) return res.status(404).json({ error: 'Case not found.' });
    if (item.status === 'closed') return res.status(409).json({ error: 'Closed cases cannot be reassigned.' });

    const updated = await prisma.$transaction(async (db) => {
      const changed = await db.investigationCase.updateMany({
        where: { id: item.id, organisationId: actor.organisationId, status: { not: 'closed' } },
        data: { assignedToUserId, updatedAt: new Date() },
      });
      if (changed.count !== 1) throw new Error('CASE_NO_LONGER_ASSIGNABLE');
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'case.assigned',
        resourceType: 'case',
        resourceId: item.id,
        metadata: { assignedToUserId },
      } });
      return db.investigationCase.findUniqueOrThrow({ where: { id: item.id } });
    });
    return res.json(updated);
  } catch (error: any) {
    if (error?.message === 'CASE_NO_LONGER_ASSIGNABLE') return res.status(409).json({ error: 'Case was closed before assignment completed.' });
    return res.status(500).json({ error: 'Unable to assign case.' });
  }
};

export const addCaseNote = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > 10000) return res.status(400).json({ error: 'Note must contain 1 to 10,000 characters.' });
  try {
    const item = await prisma.investigationCase.findFirst({
      where: { id: req.params.id, organisationId: actor.organisationId },
      select: { id: true, status: true },
    });
    if (!item) return res.status(404).json({ error: 'Case not found.' });
    if (item.status === 'closed') return res.status(409).json({ error: 'Closed cases do not accept new notes.' });
    const note = await prisma.$transaction(async (db) => {
      const editable = await db.investigationCase.updateMany({
        where: { id: item.id, organisationId: actor.organisationId, status: { not: 'closed' } },
        data: { updatedAt: new Date() },
      });
      if (editable.count !== 1) throw new Error('CASE_CLOSED');
      const created = await db.investigationNote.create({ data: {
        organisationId: actor.organisationId,
        caseId: item.id,
        authorUserId: actor.userId,
        body,
      } });
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'case.note_added',
        resourceType: 'case',
        resourceId: item.id,
        metadata: { noteId: created.id },
      } });
      return created;
    });
    return res.status(201).json(note);
  } catch (error: any) {
    if (error?.message === 'CASE_CLOSED') return res.status(409).json({ error: 'Case was closed before the note could be added.' });
    return res.status(500).json({ error: 'Unable to add case note.' });
  }
};

export const transitionCase = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const { status, disposition } = req.body ?? {};
  const allowedDispositions = ['false_positive', 'policy_action', 'referred_for_compliance_review', 'other'];
  if (!['investigating', 'escalated', 'closed'].includes(status)) {
    return res.status(400).json({ error: 'status must be investigating, escalated, or closed.' });
  }
  if (status === 'closed' && !allowedDispositions.includes(disposition)) {
    return res.status(400).json({ error: 'Closing a case requires an approved disposition.' });
  }
  if (status !== 'closed' && disposition !== undefined) {
    return res.status(400).json({ error: 'Disposition can only be recorded when closing a case.' });
  }
  if (status === 'closed' && !['admin', 'compliance_officer'].includes(actor.role)) {
    return res.status(403).json({ error: 'Only an administrator or compliance officer may close a case.' });
  }
  try {
    const item = await prisma.investigationCase.findFirst({
      where: { id: req.params.id, organisationId: actor.organisationId },
      include: { alert: { select: { id: true } } },
    });
    if (!item) return res.status(404).json({ error: 'Case not found.' });
    const allowedTransitions: Record<string, string[]> = {
      open: ['investigating', 'escalated'],
      investigating: ['escalated', 'closed'],
      escalated: ['investigating', 'closed'],
    };
    if (!allowedTransitions[item.status]?.includes(status)) {
      return res.status(409).json({ error: `Cannot move a ${item.status} case to ${status}.` });
    }
    if (['investigating', 'escalated'].includes(status) && !['admin', 'analyst', 'compliance_officer'].includes(actor.role)) {
      return res.status(403).json({ error: 'Your role cannot move a case into this state.' });
    }

    const updated = await prisma.$transaction(async (db) => {
      const changed = await db.investigationCase.updateMany({
        where: { id: item.id, organisationId: actor.organisationId, status: item.status },
        data: {
        status,
        disposition: status === 'closed' ? disposition : null,
        closedAt: status === 'closed' ? new Date() : null,
        updatedAt: new Date(),
      } });
      if (changed.count !== 1) throw new Error('CASE_STATE_CHANGED');
      await db.alert.update({ where: { id: item.alert.id }, data: { status } });
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'case.status_changed',
        resourceType: 'case',
        resourceId: item.id,
        metadata: { from: item.status, to: status, disposition: status === 'closed' ? disposition : null },
      } });
      return db.investigationCase.findUniqueOrThrow({ where: { id: item.id } });
    });
    return res.json(updated);
  } catch (error: any) {
    if (error?.message === 'CASE_STATE_CHANGED') return res.status(409).json({ error: 'Case changed while you were reviewing it. Refresh and retry.' });
    return res.status(500).json({ error: 'Unable to update case status.' });
  }
};
