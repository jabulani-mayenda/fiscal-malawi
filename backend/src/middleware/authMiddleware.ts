import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/db';

export interface AuthenticatedRequest extends Request {
  user?: { userId: string; role: string; email?: string; organisationId: string };
}

export const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token is required' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    return res.status(503).json({ error: 'Authentication is not configured with a sufficiently strong secret.' });
  }

  let payload: jwt.JwtPayload & { userId?: string; organisationId?: string };
  try {
    payload = jwt.verify(token, jwtSecret, {
      issuer: 'fiscal-malawi-api', audience: 'fiscal-malawi-web', algorithms: ['HS256'],
    }) as jwt.JwtPayload & { userId?: string; organisationId?: string };
  } catch {
    return res.status(401).json({ error: 'Invalid or expired access token.' });
  }
  if (!payload.userId || !payload.organisationId) return res.status(401).json({ error: 'Invalid access token.' });

  try {
    const membership = await prisma.membership.findFirst({
      where: {
        userId: payload.userId,
        organisationId: payload.organisationId,
        status: 'active',
        user: { status: 'active' },
        organisation: { status: 'active' },
      },
      select: { role: true, user: { select: { email: true } } },
    });
    if (!membership) return res.status(403).json({ error: 'Active organisation membership required.' });

    req.user = {
      userId: payload.userId,
      organisationId: payload.organisationId,
      role: membership.role,
      email: membership.user.email,
    };
    return next();
  } catch {
    return res.status(503).json({ error: 'Unable to verify organisation access right now.' });
  }
};

export const requireRole = (...roles: string[]) => (req: Request, res: Response, next: NextFunction) => {
  const actor = (req as AuthenticatedRequest).user;
  if (!actor || !roles.includes(actor.role)) return res.status(403).json({ error: 'Your organisation role cannot perform this action.' });
  return next();
};

export const requireAdmin = requireRole('admin');
