import { Router } from 'express';
import { addCaseNote, assignCase, getCase, listCases, transitionCase } from '../controllers/caseController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';

const router = Router();
router.use(authenticateToken, requireRole('admin', 'analyst', 'compliance_officer', 'auditor'));
router.get('/', listCases);
router.get('/:id', getCase);
router.post('/:id/assign', requireRole('admin', 'analyst', 'compliance_officer'), assignCase);
router.post('/:id/notes', requireRole('admin', 'analyst', 'compliance_officer'), addCaseNote);
router.post('/:id/transition', requireRole('admin', 'analyst', 'compliance_officer'), transitionCase);

export default router;
