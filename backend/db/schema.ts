import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// ============================================
// Users Table
// ============================================
export const users = pgTable('Users', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  studentId: text('student_id'),
  role: text('role').notNull().default('student'),
  creditScore: integer('credit_score').notNull().default(100),
  isDisabled: boolean('is_disabled').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  studentId: z.string().optional(),
  role: z.enum(['student', 'admin']).optional(),
});

export const updateUserSchema = insertUserSchema.partial();

export const loginUserSchema = insertUserSchema.pick({
  email: true,
  password: true,
});

export const signupUserSchema = insertUserSchema
  .extend({
    confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type SignupUserInput = z.infer<typeof signupUserSchema>;

// ============================================
// Study Rooms Table
// ============================================
export const studyRooms = pgTable('StudyRooms', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  name: text('name').notNull(),
  location: text('location').notNull(),
  building: text('building').notNull(),
  floor: text('floor').notNull(),
  totalSeats: integer('total_seats').notNull().default(0),
  openTime: text('open_time').notNull().default('08:00'),
  closeTime: text('close_time').notNull().default('22:00'),
  status: text('status').notNull().default('open'),
  imageUrl: text('image_url'),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertStudyRoomSchema = createInsertSchema(studyRooms, {
  name: z.string().min(1, 'Room name is required'),
  location: z.string().min(1, 'Location is required'),
  building: z.string().min(1, 'Building is required'),
  floor: z.string().min(1, 'Floor is required'),
  totalSeats: z.coerce.number().int().positive().optional(),
  openTime: z.string().optional(),
  closeTime: z.string().optional(),
  status: z.enum(['open', 'closed', 'maintenance']).optional(),
  imageUrl: z.string().optional(),
  description: z.string().optional(),
});

export const updateStudyRoomSchema = insertStudyRoomSchema.partial();

export type StudyRoom = typeof studyRooms.$inferSelect;
export type InsertStudyRoom = typeof studyRooms.$inferInsert;

// ============================================
// Seats Table
// ============================================
export const seats = pgTable('Seats', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  roomId: text('room_id').notNull(),
  seatNumber: text('seat_number').notNull(),
  row: text('row').notNull(),
  col: integer('col').notNull(),
  seatType: text('seat_type').notNull().default('normal'),
  status: text('status').notNull().default('available'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertSeatSchema = createInsertSchema(seats, {
  roomId: z.string().min(1, 'Room ID is required'),
  seatNumber: z.string().min(1, 'Seat number is required'),
  row: z.string().min(1, 'Row is required'),
  col: z.coerce.number().int().positive(),
  seatType: z.enum(['normal', 'window', 'power']).optional(),
  status: z.enum(['available', 'reserved', 'occupied', 'maintenance']).optional(),
});

export const updateSeatSchema = insertSeatSchema.partial();

export type Seat = typeof seats.$inferSelect;
export type InsertSeat = typeof seats.$inferInsert;

// ============================================
// Reservations Table
// ============================================
export const reservations = pgTable('Reservations', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull(),
  seatId: text('seat_id').notNull(),
  roomId: text('room_id').notNull(),
  reservationDate: text('reservation_date').notNull(),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  status: text('status').notNull().default('pending'),
  checkedInAt: timestamp('checked_in_at'),
  checkedOutAt: timestamp('checked_out_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertReservationSchema = createInsertSchema(reservations, {
  userId: z.string().min(1),
  seatId: z.string().min(1),
  roomId: z.string().min(1),
  reservationDate: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  status: z.enum(['pending', 'checked_in', 'completed', 'cancelled', 'violated']).optional(),
});

export const updateReservationSchema = insertReservationSchema.partial();

export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = typeof reservations.$inferInsert;

// ============================================
// Violations Table
// ============================================
export const violations = pgTable('Violations', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  userId: text('user_id').notNull(),
  reservationId: text('reservation_id'),
  type: text('type').notNull(),
  description: text('description').notNull(),
  pointsDeducted: integer('points_deducted').notNull().default(10),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertViolationSchema = createInsertSchema(violations, {
  userId: z.string().min(1),
  reservationId: z.string().optional(),
  type: z.string().min(1, 'Violation type is required'),
  description: z.string().min(1, 'Description is required'),
  pointsDeducted: z.coerce.number().int().positive().optional(),
});

export type Violation = typeof violations.$inferSelect;
export type InsertViolation = typeof violations.$inferInsert;

// ============================================
// Announcements Table
// ============================================
export const announcements = pgTable('Announcements', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  authorId: text('author_id').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertAnnouncementSchema = createInsertSchema(announcements, {
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  authorId: z.string().min(1),
  isActive: z.boolean().optional(),
  expiresAt: z.string().optional().transform((val) => val ? new Date(val) : undefined),
});

export const updateAnnouncementSchema = insertAnnouncementSchema.partial();

export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;

// ============================================
// Uploads Table
// ============================================
export const uploads = pgTable('Uploads', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  fileType: text('file_type').notNull(),
  s3Key: text('s3_key').notNull(),
  s3Url: text('s3_url').notNull(),
  uploadId: text('upload_id'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUploadSchema = createInsertSchema(uploads, {
  fileName: z.string().min(1, 'File name is required'),
  fileSize: z.number().int().positive('File size must be positive'),
  fileType: z.string().min(1, 'File type is required'),
  s3Key: z.string().min(1, 'S3 key is required'),
  s3Url: z.string().url('Invalid S3 URL'),
  uploadId: z.string().optional(),
  status: z.enum(['pending', 'uploading', 'completed', 'failed']).optional(),
});

export const updateUploadSchema = insertUploadSchema.partial();

export type Upload = typeof uploads.$inferSelect;
export type InsertUpload = typeof uploads.$inferInsert;
