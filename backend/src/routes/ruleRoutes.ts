import { Router } from 'express';
import { approveRuleVersion, createAmountRuleDraft, listRuleVersions } from '../controllers/ruleController';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateToken);
router.get('/', requireAdmin, listRuleVersions);
router.post('/amount-threshold', requireAdmin, createAmountRuleDraft);
router.post('/:id/approve', requireAdmin, approveRuleVersion);

export default router;
