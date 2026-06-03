import { Router, Request, Response, NextFunction } from 'express';
import { roomRepository } from '../repositories/rooms';
import { insertStudyRoomSchema, updateStudyRoomSchema, insertSeatSchema } from '../db/schema';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/rooms - list all rooms with available seat counts
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rooms = await roomRepository.findAll();
    res.json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
});

// GET /api/rooms/stats - system stats
router.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await roomRepository.getStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

// GET /api/rooms/:id - single room
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const room = await roomRepository.findById(req.params.id as string);
    if (!room) throw new AppError('Room not found', 404);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});

// GET /api/rooms/:id/seats - seats for a room
router.get('/:id/seats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const seatList = await roomRepository.getSeatsByRoom(req.params.id as string);
    res.json({ success: true, data: seatList });
  } catch (error) {
    next(error);
  }
});

// POST /api/rooms - create room (admin)
router.post('/', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = insertStudyRoomSchema.parse(req.body);
    const room = await roomRepository.create(data);
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});

// PUT /api/rooms/:id - update room (admin)
router.put('/:id', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = updateStudyRoomSchema.parse(req.body);
    const room = await roomRepository.update(req.params.id as string, data);
    if (!room) throw new AppError('Room not found', 404);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/rooms/:id - delete room (admin)
router.delete('/:id', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const deleted = await roomRepository.delete(req.params.id as string);
    if (!deleted) throw new AppError('Room not found', 404);
    res.json({ success: true, data: { message: 'Room deleted' } });
  } catch (error) {
    next(error);
  }
});

// POST /api/rooms/:id/seats - add seat (admin)
router.post('/:id/seats', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const data = insertSeatSchema.parse({ ...req.body, roomId: req.params.id });
    const seat = await roomRepository.createSeat(data);
    res.status(201).json({ success: true, data: seat });
  } catch (error) {
    next(error);
  }
});

// PUT /api/rooms/seats/:seatId - update seat (admin)
router.put('/seats/:seatId', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const seat = await roomRepository.updateSeat(req.params.seatId as string, req.body);
    if (!seat) throw new AppError('Seat not found', 404);
    res.json({ success: true, data: seat });
  } catch (error) {
    next(error);
  }
});

export default router;
