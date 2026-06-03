import { db } from '../db';
import { violations, users, reservations, InsertViolation } from '../db/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';
import { insertViolationSchema } from '../db/schema';

type CreateViolationInput = z.infer<typeof insertViolationSchema>;

export class ViolationRepository {
  async create(data: CreateViolationInput) {
    const [violation] = await db.insert(violations).values(data as InsertViolation).returning();
    // Deduct credit score from user
    const user = await db.select().from(users).where(eq(users.id, data.userId));
    if (user[0]) {
      const newScore = Math.max(0, user[0].creditScore - (data.pointsDeducted ?? 10));
      await db.update(users).set({ creditScore: newScore, updatedAt: new Date() }).where(eq(users.id, data.userId));
    }
    return violation;
  }

  async findByUser(userId: string) {
    return db.select().from(violations).where(eq(violations.userId, userId)).orderBy(desc(violations.createdAt));
  }

  async findAll() {
    const result = await db
      .select({
        violation: violations,
        user: { id: users.id, name: users.name, email: users.email },
      })
      .from(violations)
      .leftJoin(users, eq(violations.userId, users.id))
      .orderBy(desc(violations.createdAt));
    return result;
  }
}

export const violationRepository = new ViolationRepository();
