-- Migration: Add Study Room Reservation System Tables

-- Add new columns to Users table
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "student_id" TEXT;
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'student';
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "credit_score" INTEGER NOT NULL DEFAULT 100;
ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "is_disabled" BOOLEAN NOT NULL DEFAULT FALSE;

-- Study Rooms Table
CREATE TABLE IF NOT EXISTS "StudyRooms" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "building" TEXT NOT NULL,
    "floor" TEXT NOT NULL,
    "total_seats" INTEGER NOT NULL DEFAULT 0,
    "open_time" TEXT NOT NULL DEFAULT '08:00',
    "close_time" TEXT NOT NULL DEFAULT '22:00',
    "status" TEXT NOT NULL DEFAULT 'open',
    "image_url" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Seats Table
CREATE TABLE IF NOT EXISTS "Seats" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "room_id" TEXT NOT NULL,
    "seat_number" TEXT NOT NULL,
    "row" TEXT NOT NULL,
    "col" INTEGER NOT NULL,
    "seat_type" TEXT NOT NULL DEFAULT 'normal',
    "status" TEXT NOT NULL DEFAULT 'available',
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Reservations Table
CREATE TABLE IF NOT EXISTS "Reservations" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "user_id" TEXT NOT NULL,
    "seat_id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "reservation_date" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "checked_in_at" TIMESTAMP,
    "checked_out_at" TIMESTAMP,
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Violations Table
CREATE TABLE IF NOT EXISTS "Violations" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "user_id" TEXT NOT NULL,
    "reservation_id" TEXT,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "points_deducted" INTEGER NOT NULL DEFAULT 10,
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Announcements Table
CREATE TABLE IF NOT EXISTS "Announcements" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
    "expires_at" TIMESTAMP,
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Seed initial study rooms
INSERT INTO "StudyRooms" ("id", "name", "location", "building", "floor", "total_seats", "open_time", "close_time", "status", "image_url", "description")
VALUES
  (gen_random_uuid(), '图书馆自习区 A', '图书馆 3楼', '图书馆', '3楼', 120, '08:00', '22:00', 'open', 'https://images.unsplash.com/photo-1614595908287-d1dbd7d37d4a?w=500&q=80', '安静舒适的学习环境，配备靠窗座位和电源插座'),
  (gen_random_uuid(), '综合教学楼 B区', '教学楼 2楼', '综合教学楼', '2楼', 80, '07:30', '21:30', 'open', 'https://images.unsplash.com/photo-1758270704787-615782711641?w=500&q=80', '宽敞明亮的自习空间，适合小组学习'),
  (gen_random_uuid(), '理工科研自习室', '实验楼 1楼', '实验楼', '1楼', 60, '09:00', '20:00', 'maintenance', 'https://images.unsplash.com/photo-1758270704384-9df36d94a29d?w=500&q=80', '专为理工科学生设计，配备专业设备'),
  (gen_random_uuid(), '文科阅览室', '人文楼 2楼', '人文楼', '2楼', 100, '08:00', '21:00', 'open', 'https://images.unsplash.com/photo-1766506075730-f1d871df530a?w=500&q=80', '安静的阅览环境，藏书丰富'),
  (gen_random_uuid(), '研究生自习室', '研究生院 3楼', '研究生院', '3楼', 50, '08:00', '23:00', 'open', 'https://images.unsplash.com/photo-1656882905378-5c2795cf7733?w=500&q=80', '专为研究生提供的高端学习空间');
