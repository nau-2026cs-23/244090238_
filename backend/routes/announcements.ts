import { Router, Request, Response, NextFunction } from 'express';
import { announcementRepository } from '../repositories/announcements';
import { insertAnnouncementSchema, updateAnnouncementSchema } from '../db/schema';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/announcements - active announcements (public)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await announcementRepository.findActive();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// GET /api/announcements/all - all announcements (admin)
router.get('/all', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const result = await announcementRepository.findAll();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/announcements - create announcement (admin)
router.post('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = insertAnnouncementSchema.parse({ ...req.body, authorId: user.id });
    const announcement = await announcementRepository.create(data);
    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
});

// PUT /api/announcements/:id - update announcement (admin)
router.put('/:id', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = updateAnnouncementSchema.parse(req.body);
    const announcement = await announcementRepository.update(req.params.id as string, data);
    if (!announcement) throw new AppError('Announcement not found', 404);
    res.json({ success: true, data: announcement });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/announcements/:id - delete announcement (admin)
router.delete('/:id', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const deleted = await announcementRepository.delete(req.params.id as string);
    if (!deleted) throw new AppError('Announcement not found', 404);
    res.json({ success: true, data: { message: 'Announcement deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
