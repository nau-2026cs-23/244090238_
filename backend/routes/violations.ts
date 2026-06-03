import { Router, Request, Response, NextFunction } from 'express';
import { violationRepository } from '../repositories/violations';
import { insertViolationSchema } from '../db/schema';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/violations/my - current user's violations
router.get('/my', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const result = await violationRepository.findByUser(user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// GET /api/violations - all violations (admin)
router.get('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const result = await violationRepository.findAll();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/violations - create violation (admin)
router.post('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = insertViolationSchema.parse(req.body);
    const violation = await violationRepository.create(data);
    res.status(201).json({ success: true, data: violation });
  } catch (error) {
    next(error);
  }
});

export default router;
