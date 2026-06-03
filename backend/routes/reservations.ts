import { Router, Request, Response, NextFunction } from 'express';
import { reservationRepository } from '../repositories/reservations';
import { insertReservationSchema } from '../db/schema';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/reservations/my - current user's reservations
router.get('/my', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const result = await reservationRepository.findByUser(user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// GET /api/reservations - all reservations (admin)
router.get('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const result = await reservationRepository.findAll();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/reservations - create reservation
router.post('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const data = insertReservationSchema.parse({ ...req.body, userId: user.id });
    const reservation = await reservationRepository.create(data);
    res.status(201).json({ success: true, data: reservation });
  } catch (error) {
    next(error);
  }
});

// POST /api/reservations/:id/cancel - cancel reservation
router.post('/:id/cancel', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const result = await reservationRepository.cancel(req.params.id as string, user.id);
    if (!result) throw new AppError('Reservation not found or not authorized', 404);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/reservations/:id/checkin - check in
router.post('/:id/checkin', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const result = await reservationRepository.checkIn(req.params.id as string, user.id);
    if (!result) throw new AppError('Reservation not found or not authorized', 404);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/reservations/:id/checkout - check out
router.post('/:id/checkout', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const result = await reservationRepository.checkOut(req.params.id as string, user.id);
    if (!result) throw new AppError('Reservation not found or not authorized', 404);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

export default router;
