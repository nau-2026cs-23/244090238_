import { db } from '../db';
import { reservations, seats, studyRooms, users, InsertReservation } from '../db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';
import { insertReservationSchema } from '../db/schema';

type CreateReservationInput = z.infer<typeof insertReservationSchema>;

export class ReservationRepository {
  async create(data: CreateReservationInput) {
    // Mark seat as reserved
    await db.update(seats).set({ status: 'reserved', updatedAt: new Date() }).where(eq(seats.id, data.seatId));
    const [reservation] = await db.insert(reservations).values(data as InsertReservation).returning();
    return reservation;
  }

  async findByUser(userId: string) {
    const result = await db
      .select({
        reservation: reservations,
        seat: seats,
        room: studyRooms,
      })
      .from(reservations)
      .leftJoin(seats, eq(reservations.seatId, seats.id))
      .leftJoin(studyRooms, eq(reservations.roomId, studyRooms.id))
      .where(eq(reservations.userId, userId))
      .orderBy(desc(reservations.createdAt));
    return result;
  }

  async findAll() {
    const result = await db
      .select({
        reservation: reservations,
        seat: seats,
        room: studyRooms,
        user: { id: users.id, name: users.name, email: users.email },
      })
      .from(reservations)
      .leftJoin(seats, eq(reservations.seatId, seats.id))
      .leftJoin(studyRooms, eq(reservations.roomId, studyRooms.id))
      .leftJoin(users, eq(reservations.userId, users.id))
      .orderBy(desc(reservations.createdAt));
    return result;
  }

  async findById(id: string) {
    const [result] = await db
      .select({
        reservation: reservations,
        seat: seats,
        room: studyRooms,
      })
      .from(reservations)
      .leftJoin(seats, eq(reservations.seatId, seats.id))
      .leftJoin(studyRooms, eq(reservations.roomId, studyRooms.id))
      .where(eq(reservations.id, id));
    return result;
  }

  async cancel(id: string, userId: string) {
    const [res] = await db.select().from(reservations).where(and(eq(reservations.id, id), eq(reservations.userId, userId)));
    if (!res) return null;
    // Free the seat
    await db.update(seats).set({ status: 'available', updatedAt: new Date() }).where(eq(seats.id, res.seatId));
    const [updated] = await db
      .update(reservations)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();
    return updated;
  }

  async checkIn(id: string, userId: string) {
    const [res] = await db.select().from(reservations).where(and(eq(reservations.id, id), eq(reservations.userId, userId)));
    if (!res) return null;
    await db.update(seats).set({ status: 'occupied', updatedAt: new Date() }).where(eq(seats.id, res.seatId));
    const [updated] = await db
      .update(reservations)
      .set({ status: 'checked_in', checkedInAt: new Date(), updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();
    return updated;
  }

  async checkOut(id: string, userId: string) {
    const [res] = await db.select().from(reservations).where(and(eq(reservations.id, id), eq(reservations.userId, userId)));
    if (!res) return null;
    await db.update(seats).set({ status: 'available', updatedAt: new Date() }).where(eq(seats.id, res.seatId));
    const [updated] = await db
      .update(reservations)
      .set({ status: 'completed', checkedOutAt: new Date(), updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();
    return updated;
  }

  async updateStatus(id: string, status: string) {
    const [updated] = await db
      .update(reservations)
      .set({ status, updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();
    return updated;
  }
}

export const reservationRepository = new ReservationRepository();
