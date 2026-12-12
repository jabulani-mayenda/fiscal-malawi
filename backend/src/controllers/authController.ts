import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'crypto';
import prisma from '../utils/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || normalizedEmail.length > 254) return res.status(400).json({ error: 'A valid email address is required.' });
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || Buffer.byteLength(jwtSecret, 'utf8') < 32) {
      return res.status(503).json({ error: 'Authentication is not configured with a sufficiently strong secret.' });
    }

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user || user.status !== 'active') {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const memberships = await prisma.membership.findMany({
      where: { userId: user.id, status: 'active', organisation: { status: 'active' } },
      include: { organisation: true },
      orderBy: { createdAt: 'asc' },
    });
    const membership = memberships[0];
    if (!membership) return res.status(403).json({ error: 'No active organisation membership.' });

    const token = jwt.sign(
      { userId: user.id, role: membership.role, email: user.email, organisationId: membership.organisationId },
      jwtSecret,
      { expiresIn: '15m', issuer: 'fiscal-malawi-api', audience: 'fiscal-malawi-web' }
    );

    await prisma.auditEvent.create({ data: {
      organisationId: membership.organisationId, actorUserId: user.id,
      action: 'auth.login', resourceType: 'user', resourceId: user.id,
    } });
    res.json({ token, user: { id: user.id, email: user.email, role: membership.role, organisationId: membership.organisationId, organisationName: membership.organisation.name }, organisations: memberships.map((item) => ({ id: item.organisationId, name: item.organisation.name, role: item.role })) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const registerOrganisation = async (req: Request, res: Response) => {
  const organisationName = typeof req.body?.organisationName === 'string' ? req.body.organisationName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (organisationName.length < 2 || organisationName.length > 120) {
    return res.status(400).json({ error: 'Organisation name must be between 2 and 120 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) {
    return res.status(400).json({ error: 'Choose a password with at least 12 characters.' });
  }
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    return res.status(503).json({ error: 'Authentication is not configured with a sufficiently strong secret.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { organisation, user } = await prisma.$transaction(async (db) => {
      const organisation = await db.organisation.create({
        data: {
          name: organisationName,
          memberships: {
            create: {
              role: 'admin',
              user: { create: { email, password: passwordHash } },
            },
          },
        },
        include: { memberships: { include: { user: true } } },
      });
      const user = organisation.memberships[0].user;
      await db.auditEvent.create({ data: {
        organisationId: organisation.id,
        actorUserId: user.id,
        action: 'organisation.registered',
        resourceType: 'organisation',
        resourceId: organisation.id,
      } });
      return { organisation, user };
    });

    const token = jwt.sign(
      { userId: user.id, role: 'admin', email: user.email, organisationId: organisation.id },
      jwtSecret,
      { expiresIn: '15m', issuer: 'fiscal-malawi-api', audience: 'fiscal-malawi-web' }
    );
    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, role: 'admin', organisationId: organisation.id, organisationName: organisation.name },
    });
  } catch (error: any) {
    if (error?.code === 'P2002') return res.status(409).json({ error: 'An account with this email already exists. Sign in or use a different email.' });
    return res.status(500).json({ error: 'Unable to create your organisation right now.' });
  }
};

export const changePassword = async (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 256) {
    return res.status(400).json({ error: 'Enter your current password and a new password of at least 12 characters.' });
  }
  if (currentPassword === newPassword) return res.status(400).json({ error: 'Choose a new password different from your current password.' });

  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user || user.status !== 'active' || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const password = await bcrypt.hash(newPassword, 12);
    await prisma.$transaction(async (db) => {
      await db.user.update({ where: { id: user.id }, data: { password } });
      await db.auditEvent.create({ data: {
        organisationId: req.user!.organisationId,
        actorUserId: user.id,
        action: 'auth.password_changed',
        resourceType: 'user',
        resourceId: user.id,
      } });
    });
    return res.json({ message: 'Password changed successfully.' });
  } catch {
    return res.status(500).json({ error: 'Unable to change password right now.' });
  }
};

export const getOrganisations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const memberships = await prisma.membership.findMany({
      where: { userId: req.user!.userId, status: 'active', organisation: { status: 'active' } },
      include: { organisation: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return res.json(memberships.map((item) => ({ id: item.organisationId, name: item.organisation.name, role: item.role })));
  } catch {
    return res.status(500).json({ error: 'Unable to list organisation memberships.' });
  }
};

export const selectOrganisation = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const organisationId = req.body?.organisationId;
  if (typeof organisationId !== 'string') return res.status(400).json({ error: 'organisationId is required.' });
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    return res.status(503).json({ error: 'Authentication is not configured with a sufficiently strong secret.' });
  }
  try {
    const membership = await prisma.membership.findFirst({
      where: { userId: actor.userId, organisationId, status: 'active', organisation: { status: 'active' } },
      include: { organisation: true },
    });
    if (!membership) return res.status(403).json({ error: 'Active membership in that organisation is required.' });
    const token = jwt.sign(
      { userId: actor.userId, role: membership.role, email: actor.email, organisationId },
      jwtSecret,
      { expiresIn: '15m', issuer: 'fiscal-malawi-api', audience: 'fiscal-malawi-web' }
    );
    await prisma.auditEvent.create({ data: {
      organisationId,
      actorUserId: actor.userId,
      action: 'auth.organisation_selected',
      resourceType: 'organisation',
      resourceId: organisationId,
      metadata: { previousOrganisationId: actor.organisationId },
    } });
    return res.json({ token, organisation: { id: organisationId, name: membership.organisation.name }, role: membership.role, userId: actor.userId });
  } catch {
    return res.status(500).json({ error: 'Unable to switch organisation.' });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, createdAt: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const membership = await prisma.membership.findFirst({
      where: { userId: user.id, organisationId: req.user.organisationId, status: 'active' },
      include: { organisation: { select: { id: true, name: true } } },
    });
    if (!membership) return res.status(403).json({ error: 'Active organisation membership required.' });
    res.json({ ...user, role: membership.role, organisation: membership.organisation });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};

const INVITABLE_ROLES = ['business_owner', 'operations_officer', 'analyst', 'compliance_officer', 'auditor', 'admin'];
const invitationDigest = (token: string) => createHash('sha256').update(token).digest('hex');

export const createInvitation = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const role = req.body?.role;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!INVITABLE_ROLES.includes(role)) return res.status(400).json({ error: 'Select an allowed organisation role.' });

  try {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const invitation = await prisma.$transaction(async (db) => {
      const created = await db.invitation.create({ data: {
        organisationId: actor.organisationId,
        email,
        role,
        tokenHash: invitationDigest(token),
        createdByUserId: actor.userId,
        expiresAt,
      } });
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'user.invitation_created',
        resourceType: 'invitation',
        resourceId: created.id,
        metadata: { email, role, expiresAt: expiresAt.toISOString() },
      } });
      return created;
    });
    return res.status(201).json({ invitationId: invitation.id, token, email, role, expiresAt });
  } catch {
    return res.status(500).json({ error: 'Unable to create invitation.' });
  }
};

export const listInvitations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const invitations = await prisma.invitation.findMany({
      where: { organisationId: req.user!.organisationId },
      select: { id: true, email: true, role: true, createdAt: true, expiresAt: true, acceptedAt: true, revokedAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json(invitations);
  } catch {
    return res.status(500).json({ error: 'Unable to load invitations.' });
  }
};

export const revokeInvitation = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const now = new Date();
  try {
    const result = await prisma.$transaction(async (db) => {
      const revoked = await db.invitation.updateMany({
        where: { id: req.params.id, organisationId: actor.organisationId, acceptedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now },
      });
      if (revoked.count !== 1) return false;
      await db.auditEvent.create({ data: {
        organisationId: actor.organisationId,
        actorUserId: actor.userId,
        action: 'user.invitation_revoked',
        resourceType: 'invitation',
        resourceId: req.params.id,
      } });
      return true;
    });
    if (!result) return res.status(409).json({ error: 'Invitation is no longer pending.' });
    return res.json({ message: 'Invitation revoked.' });
  } catch {
    return res.status(500).json({ error: 'Unable to revoke invitation.' });
  }
};

export const acceptInvitation = async (req: Request, res: Response) => {
  const { token, password } = req.body ?? {};
  if (typeof token !== 'string' || token.length < 32 || typeof password !== 'string' || password.length < 12 || password.length > 256) {
    return res.status(400).json({ error: 'A valid invitation token and password of at least 12 characters are required.' });
  }
  const now = new Date();
  try {
    const invitation = await prisma.invitation.findUnique({ where: { tokenHash: invitationDigest(token) } });
    if (!invitation || invitation.acceptedAt || invitation.revokedAt || invitation.expiresAt <= now) {
      return res.status(400).json({ error: 'Invitation is invalid, expired, or already used.' });
    }
    if (await prisma.user.findUnique({ where: { email: invitation.email } })) {
      return res.status(409).json({ error: 'This email already has an account. Sign in and accept the invitation while authenticated.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction(async (db) => {
      const used = await db.invitation.updateMany({
        where: { id: invitation.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { acceptedAt: now },
      });
      if (used.count !== 1) throw new Error('Invitation already used.');
      const user = await db.user.create({ data: {
        email: invitation.email,
        password: passwordHash,
        memberships: { create: { organisationId: invitation.organisationId, role: invitation.role } },
      } });
      await db.auditEvent.create({ data: {
        organisationId: invitation.organisationId,
        actorUserId: user.id,
        action: 'user.invitation_accepted',
        resourceType: 'membership',
        resourceId: user.id,
        metadata: { role: invitation.role },
      } });
    });
    return res.status(201).json({ message: 'Invitation accepted. You can now sign in.' });
  } catch (error: any) {
    if (error?.code === 'P2002' || error?.message === 'Invitation already used.') {
      return res.status(409).json({ error: 'Invitation has already been used or the account already exists.' });
    }
    return res.status(500).json({ error: 'Unable to accept invitation.' });
  }
};

export const acceptInvitationForExistingUser = async (req: AuthenticatedRequest, res: Response) => {
  const actor = req.user!;
  const { token } = req.body ?? {};
  if (typeof token !== 'string' || token.length < 32) return res.status(400).json({ error: 'A valid invitation token is required.' });
  const now = new Date();
  try {
    const invitation = await prisma.invitation.findUnique({ where: { tokenHash: invitationDigest(token) } });
    if (!invitation || invitation.acceptedAt || invitation.revokedAt || invitation.expiresAt <= now) {
      return res.status(400).json({ error: 'Invitation is invalid, expired, or already used.' });
    }
    const user = await prisma.user.findUnique({ where: { id: actor.userId }, select: { id: true, email: true } });
    if (!user || user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      return res.status(403).json({ error: 'Sign in with the email address this invitation was sent to.' });
    }
    await prisma.$transaction(async (db) => {
      const used = await db.invitation.updateMany({
        where: { id: invitation.id, acceptedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { acceptedAt: now },
      });
      if (used.count !== 1) throw new Error('Invitation already used.');
      await db.membership.create({ data: {
        userId: actor.userId,
        organisationId: invitation.organisationId,
        role: invitation.role,
      } });
      await db.auditEvent.create({ data: {
        organisationId: invitation.organisationId,
        actorUserId: actor.userId,
        action: 'user.invitation_accepted',
        resourceType: 'membership',
        resourceId: actor.userId,
        metadata: { role: invitation.role },
      } });
    });
    return res.status(201).json({ message: 'Organisation access added. Sign in again to refresh access.' });
  } catch (error: any) {
    if (error?.code === 'P2002' || error?.message === 'Invitation already used.') {
      return res.status(409).json({ error: 'Invitation has already been used or membership already exists.' });
    }
    return res.status(500).json({ error: 'Unable to accept invitation.' });
  }
};
