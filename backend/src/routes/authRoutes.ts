import { Router } from 'express';
import { login, registerOrganisation, changePassword, getProfile, getOrganisations, selectOrganisation, createInvitation, listInvitations, revokeInvitation, acceptInvitation, acceptInvitationForExistingUser } from '../controllers/authController';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';
import { rateLimit } from '../middleware/rateLimiter';

const router = Router();
const loginLimiter = rateLimit(10, 15 * 60 * 1000);
const invitationLimiter = rateLimit(10, 60 * 60 * 1000);
const registrationLimiter = rateLimit(5, 60 * 60 * 1000);

router.post('/login', loginLimiter, login);
router.post('/register', registrationLimiter, registerOrganisation);
router.post('/change-password', authenticateToken, changePassword);
router.get('/me', authenticateToken, getProfile);
router.get('/organisations', authenticateToken, getOrganisations);
router.post('/select-organisation', authenticateToken, selectOrganisation);
router.post('/invitations', invitationLimiter, authenticateToken, requireAdmin, createInvitation);
router.get('/invitations', authenticateToken, requireAdmin, listInvitations);
router.post('/invitations/:id/revoke', invitationLimiter, authenticateToken, requireAdmin, revokeInvitation);
router.post('/invitations/accept', invitationLimiter, acceptInvitation);
router.post('/invitations/accept-existing', invitationLimiter, authenticateToken, acceptInvitationForExistingUser);

export default router;
