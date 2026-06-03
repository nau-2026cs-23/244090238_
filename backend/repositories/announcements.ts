import { db } from '../db';
import { announcements, InsertAnnouncement } from '../db/schema';
import { eq, desc, and, gte, or, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { insertAnnouncementSchema, updateAnnouncementSchema } from '../db/schema';

type CreateAnnouncementInput = z.infer<typeof insertAnnouncementSchema>;
type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;

export class AnnouncementRepository {
  async findActive() {
    const now = new Date();
    return db
      .select()
      .from(announcements)
      .where(
        and(
          eq(announcements.isActive, true),
          or(isNull(announcements.expiresAt), gte(announcements.expiresAt, now))
        )
      )
      .orderBy(desc(announcements.createdAt));
  }

  async findAll() {
    return db.select().from(announcements).orderBy(desc(announcements.createdAt));
  }

  async create(data: CreateAnnouncementInput) {
    const [announcement] = await db.insert(announcements).values(data as InsertAnnouncement).returning();
    return announcement;
  }

  async update(id: string, data: UpdateAnnouncementInput) {
    const [announcement] = await db
      .update(announcements)
      .set({ ...data as Partial<InsertAnnouncement>, updatedAt: new Date() })
      .where(eq(announcements.id, id))
      .returning();
    return announcement;
  }

  async delete(id: string) {
    const result = await db.delete(announcements).where(eq(announcements.id, id)).returning();
    return result.length > 0;
  }
}

export const announcementRepository = new AnnouncementRepository();
