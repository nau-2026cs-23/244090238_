import { db } from '../db';
import { studyRooms, seats, reservations, InsertStudyRoom, InsertSeat } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { z } from 'zod';
import { insertStudyRoomSchema, insertSeatSchema, updateStudyRoomSchema } from '../db/schema';

type CreateRoomInput = z.infer<typeof insertStudyRoomSchema>;
type UpdateRoomInput = z.infer<typeof updateStudyRoomSchema>;
type CreateSeatInput = z.infer<typeof insertSeatSchema>;

export class RoomRepository {
  async findAll() {
    const rooms = await db.select().from(studyRooms);
    // For each room, count available seats
    const roomsWithCounts = await Promise.all(
      rooms.map(async (room) => {
        const availableSeats = await db
          .select({ count: sql<number>`count(*)` })
          .from(seats)
          .where(and(eq(seats.roomId, room.id), eq(seats.status, 'available')));
        return {
          ...room,
          availableSeats: Number(availableSeats[0]?.count ?? 0),
        };
      })
    );
    return roomsWithCounts;
  }

  async findById(id: string) {
    const [room] = await db.select().from(studyRooms).where(eq(studyRooms.id, id));
    if (!room) return null;
    const availableSeats = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats)
      .where(and(eq(seats.roomId, id), eq(seats.status, 'available')));
    return { ...room, availableSeats: Number(availableSeats[0]?.count ?? 0) };
  }

  async create(data: CreateRoomInput) {
    const [room] = await db.insert(studyRooms).values(data as InsertStudyRoom).returning();
    return room;
  }

  async update(id: string, data: UpdateRoomInput) {
    const [room] = await db
      .update(studyRooms)
      .set({ ...data as Partial<InsertStudyRoom>, updatedAt: new Date() })
      .where(eq(studyRooms.id, id))
      .returning();
    return room;
  }

  async delete(id: string) {
    const result = await db.delete(studyRooms).where(eq(studyRooms.id, id)).returning();
    return result.length > 0;
  }

  async getSeatsByRoom(roomId: string) {
    return db.select().from(seats).where(eq(seats.roomId, roomId));
  }

  async createSeat(data: CreateSeatInput) {
    const [seat] = await db.insert(seats).values(data as InsertSeat).returning();
    return seat;
  }

  async updateSeat(id: string, data: Partial<CreateSeatInput>) {
    const [seat] = await db
      .update(seats)
      .set({ ...data as Partial<InsertSeat>, updatedAt: new Date() })
      .where(eq(seats.id, id))
      .returning();
    return seat;
  }

  async deleteSeat(id: string) {
    const result = await db.delete(seats).where(eq(seats.id, id)).returning();
    return result.length > 0;
  }

  async getStats() {
    const totalRooms = await db.select({ count: sql<number>`count(*)` }).from(studyRooms);
    const availableSeatsCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats)
      .where(eq(seats.status, 'available'));
    const todayReservations = await db
      .select({ count: sql<number>`count(*)` })
      .from(reservations)
      .where(eq(reservations.reservationDate, new Date().toISOString().split('T')[0]));
    const totalSeats = await db.select({ count: sql<number>`count(*)` }).from(seats);
    const occupiedSeats = await db
      .select({ count: sql<number>`count(*)` })
      .from(seats)
      .where(eq(seats.status, 'occupied'));
    const totalCount = Number(totalSeats[0]?.count ?? 0);
    const occupiedCount = Number(occupiedSeats[0]?.count ?? 0);
    const usageRate = totalCount > 0 ? Math.round((occupiedCount / totalCount) * 100) : 0;
    return {
      totalRooms: Number(totalRooms[0]?.count ?? 0),
      availableSeats: Number(availableSeatsCount[0]?.count ?? 0),
      todayReservations: Number(todayReservations[0]?.count ?? 0),
      usageRate,
    };
  }
}

export const roomRepository = new RoomRepository();
