import { Response } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const createTransaction = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user;
  if (!actor?.userId || !actor.organisationId) {
    return res.status(403).json({ error: 'An active organisation membership is required.' });
  }

  const { amount, timestamp, paymentMethod, sourceReference, currency } = req.body ?? {};
  const amountText = typeof amount === 'number' ? String(amount) : amount;
  if (typeof amountText !== 'string' || !/^\d{1,18}(\.\d{1,2})?$/.test(amountText) || Number(amountText) <= 0) {
    return res.status(400).json({ error: 'amount must be a positive value with at most two decimal places.' });
  }
  const amountDecimal = new Prisma.Decimal(amountText);
  if (typeof paymentMethod !== 'string' || paymentMethod.trim().length === 0 || paymentMethod.length > 64) {
    return res.status(400).json({ error: 'paymentMethod is required and must be at most 64 characters.' });
  }
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
    return res.status(400).json({ error: 'currency must be an explicit three-letter uppercase currency code.' });
  }
  const eventTime = timestamp === undefined ? new Date() : new Date(timestamp);
  if (Number.isNaN(eventTime.getTime())) return res.status(400).json({ error: 'timestamp must be a valid date.' });

  const reference = sourceReference ?? req.header('idempotency-key');
  if (typeof reference !== 'string' || reference.length === 0 || reference.length > 200) {
    return res.status(400).json({ error: 'sourceReference or Idempotency-Key is required and must be at most 200 characters.' });
  }

  try {
    if (reference) {
      const existing = await prisma.transaction.findUnique({
        where: { organisationId_sourceReference: { organisationId: actor.organisationId, sourceReference: reference } },
      });
      if (existing) return res.status(200).json({ message: 'Duplicate event; existing transaction returned.', transaction: existing });
    }

    const transaction = await prisma.$transaction(async (db) => {
      const accepted = await db.transaction.create({
        data: {
          amount: amountDecimal,
          timestamp: eventTime,
          paymentMethod: paymentMethod.trim(),
          currency,
          sourceReference: reference,
          userId: actor.userId,
          organisationId: actor.organisationId,
        },
      });
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'transaction.accepted',
        resourceType: 'transaction',
        resourceId: accepted.id,
        metadata: { sourceReference: reference },
      } });

      const matchingRules = await db.ruleVersion.findMany({
        where: {
          organisationId: actor.organisationId,
          code: 'amount_threshold',
          currency,
          status: 'approved',
          thresholdAmount: { lte: amountDecimal },
        },
        orderBy: [{ priority: 'asc' }, { version: 'desc' }],
      });
      for (const rule of matchingRules) {
        const alert = await db.alert.create({ data: {
          organisationId: actor.organisationId,
          transactionId: accepted.id,
          ruleVersionId: rule.id,
          priority: rule.priority,
          reason: `Amount threshold rule matched: ${currency} ${amountText} is at or above ${currency} ${rule.thresholdAmount.toFixed(2)} (version ${rule.version}). This is a review signal, not a finding of fraud.`,
        } });
        const investigationCase = await db.investigationCase.create({ data: {
          organisationId: actor.organisationId,
          alertId: alert.id,
          priority: alert.priority,
          openedByUserId: actor.userId,
        } });
        await db.auditEvent.createMany({ data: [
          { organisationId: actor.organisationId, actorUserId: actor.userId, action: 'alert.created', resourceType: 'alert', resourceId: alert.id, metadata: { ruleVersionId: rule.id, ruleVersion: rule.version } },
          { organisationId: actor.organisationId, actorUserId: actor.userId, action: 'case.opened', resourceType: 'case', resourceId: investigationCase.id, metadata: { alertId: alert.id } },
        ] });
      }
      return accepted;
    });

    // Risk scoring is deliberately separate from transaction acceptance. The
    // durable event remains recorded if the optional scoring service is down.
    res.status(201).json({ message: 'Transaction recorded for review.', transaction });
  } catch (error: any) {
    if (error?.code === 'P2002' && reference) {
      const existing = await prisma.transaction.findUnique({
        where: { organisationId_sourceReference: { organisationId: actor.organisationId, sourceReference: reference } },
      });
      if (existing) return res.status(200).json({ message: 'Duplicate event; existing transaction returned.', transaction: existing });
    }
    console.error('Transaction ingestion failed:', error);
    res.status(500).json({ error: 'Unable to record transaction.' });
  }
};

export const getTransactions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.organisationId) return res.status(403).json({ error: 'An active organisation membership is required.' });
    const transactions = await prisma.transaction.findMany({
      where: { organisationId: req.user.organisationId },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { alerts: true },
    });
    return res.json(transactions);
  } catch {
    return res.status(500).json({ error: 'Unable to retrieve transactions.' });
  }
};

