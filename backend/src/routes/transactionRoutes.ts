import { Router } from 'express';
import { createTransaction, getTransactions } from '../controllers/transactionController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';
import { rateLimit } from '../middleware/rateLimiter';

const router = Router();

// Existing JWT routes for dashboard
router.post('/', rateLimit(120, 60 * 1000), authenticateToken, requireRole('admin', 'business_owner', 'operations_officer'), createTransaction);
router.get('/', authenticateToken, requireRole('admin', 'business_owner', 'operations_officer', 'analyst', 'compliance_officer', 'auditor'), getTransactions);

export default router;
