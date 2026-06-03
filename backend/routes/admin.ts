import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../db';
import { users, reservations, violations, studyRooms } from '../db/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/admin/users - list all users
router.get('/users', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const allUsers = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      studentId: users.studentId,
      role: users.role,
      creditScore: users.creditScore,
      isDisabled: users.isDisabled,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));
    res.json({ success: true, data: allUsers });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/users/:id/disable - disable/enable user
router.put('/users/:id/disable', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const { isDisabled } = req.body;
    const [updated] = await db
      .update(users)
      .set({ isDisabled: Boolean(isDisabled), updatedAt: new Date() })
      .where(eq(users.id, req.params.id as string))
      .returning();
    if (!updated) throw new AppError('User not found', 404);
    res.json({ success: true, data: { id: updated.id, isDisabled: updated.isDisabled } });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/stats - dashboard stats
router.get('/stats', authenticateJWT, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    if (user.role !== 'admin') throw new AppError('Forbidden', 403);
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    const totalRooms = await db.select({ count: sql<number>`count(*)` }).from(studyRooms);
    const totalReservations = await db.select({ count: sql<number>`count(*)` }).from(reservations);
    const totalViolations = await db.select({ count: sql<number>`count(*)` }).from(violations);
    const todayStr = new Date().toISOString().split('T')[0];
    const todayReservations = await db
      .select({ count: sql<number>`count(*)` })
      .from(reservations)
      .where(eq(reservations.reservationDate, todayStr));
    res.json({
      success: true,
      data: {
        totalUsers: Number(totalUsers[0]?.count ?? 0),
        totalRooms: Number(totalRooms[0]?.count ?? 0),
        totalReservations: Number(totalReservations[0]?.count ?? 0),
        totalViolations: Number(totalViolations[0]?.count ?? 0),
        todayReservations: Number(todayReservations[0]?.count ?? 0),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
