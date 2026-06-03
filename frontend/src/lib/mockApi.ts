// ============================================
// Mock API - 替代真实后端的完整模拟层
// 支持登录、注册、预约、管理等全部操作
// ============================================
import type {
  ApiResponse,
  StudyRoom,
  Seat,
  Reservation,
  ReservationWithDetails,
  Violation,
  ViolationWithUser,
  Announcement,
  AdminUser,
  SystemStats,
  AdminStats,
  AuthUser,
} from '../types';
import {
  mockUsers,
  mockRooms,
  mockSeats,
  mockReservations,
  mockViolations,
  mockViolationsWithUser,
  mockAnnouncements,
  mockSystemStats,
  mockAdminStats,
  mockAuthUser,
} from './mockData';

// ---- Simple JWT-like token ----
const MOCK_TOKEN = 'mock-studyspace-token-2026';
const MOCK_ADMIN_TOKEN = 'mock-studyspace-admin-token-2026';

function ok<T>(data: T, message?: string): ApiResponse<T> {
  return { success: true, data, message };
}

function fail<T>(message: string): ApiResponse<T> {
  return { success: false, data: null as T, message };
}

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// In-memory state (resets on page reload, which is fine for demo)
let _rooms = [...mockRooms];
let _seats = { ...mockSeats };
let _reservations = [...mockReservations];
let _violations = [...mockViolationsWithUser];
let _announcements = [...mockAnnouncements];
let _users = [...mockUsers];
let _currentUser: AuthUser | null = null;

// ============================================
// Auth Mock API
// ============================================
export const authApi = {
  login: async (email: string, _password: string): Promise<ApiResponse<{ token: string; user: AuthUser }>> => {
    await delay();
    // Accept any email/password for demo
    const isAdmin = email.toLowerCase().includes('admin') || email === 'zhangsan@campus.edu';
    const user: AuthUser = {
      ...mockAuthUser,
      email,
      name: isAdmin ? '张三（管理员）' : '同学',
      role: isAdmin ? 'admin' : 'student',
    };
    _currentUser = user;
    const token = isAdmin ? MOCK_ADMIN_TOKEN : MOCK_TOKEN;
    localStorage.setItem('_mockUser', JSON.stringify(user));
    return ok({ token, user });
  },

  signup: async (name: string, email: string, _password: string, _confirmPassword: string, studentId?: string): Promise<ApiResponse<{ token: string; user: AuthUser }>> => {
    await delay();
    const user: AuthUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      studentId,
      role: 'student',
      creditScore: 100,
      isDisabled: false,
    };
    _currentUser = user;
    localStorage.setItem('_mockUser', JSON.stringify(user));
    return ok({ token: MOCK_TOKEN, user });
  },

  me: async (): Promise<ApiResponse<{ user: AuthUser }>> => {
    await delay(100);
    if (!_currentUser) {
      const stored = localStorage.getItem('_mockUser');
      if (stored) _currentUser = JSON.parse(stored);
    }
    if (_currentUser) return ok({ user: _currentUser });
    return fail('Unauthorized');
  },
};

// ============================================
// Rooms Mock API
// ============================================
export const roomsApi = {
  getAll: async (): Promise<ApiResponse<(StudyRoom & { availableSeats: number })[]>> => {
    await delay(200);
    return ok(_rooms);
  },

  getById: async (id: string): Promise<ApiResponse<StudyRoom & { availableSeats: number }>> => {
    await delay();
    const room = _rooms.find((r) => r.id === id);
    if (!room) return fail('Room not found');
    return ok(room);
  },

  getSeats: async (roomId: string): Promise<ApiResponse<Seat[]>> => {
    await delay(200);
    return ok(_seats[roomId] || []);
  },

  getStats: async (): Promise<ApiResponse<SystemStats>> => {
    await delay(150);
    const totalAvailable = _rooms.reduce((sum, r) => sum + r.availableSeats, 0);
    return ok({ ...mockSystemStats, availableSeats: totalAvailable, totalRooms: _rooms.length });
  },

  create: async (data: Partial<StudyRoom>): Promise<ApiResponse<StudyRoom>> => {
    await delay();
    const room = {
      id: `r-${Date.now()}`,
      name: data.name || '新自习室',
      location: data.location || '',
      building: data.building || '',
      floor: data.floor || '1F',
      totalSeats: data.totalSeats || 20,
      availableSeats: data.totalSeats || 20,
      openTime: data.openTime || '08:00',
      closeTime: data.closeTime || '22:00',
      status: (data.status || 'open') as StudyRoom['status'],
      imageUrl: data.imageUrl,
      description: data.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _rooms = [..._rooms, room];
    return ok(room);
  },

  update: async (id: string, data: Partial<StudyRoom>): Promise<ApiResponse<StudyRoom>> => {
    await delay();
    const idx = _rooms.findIndex((r) => r.id === id);
    if (idx === -1) return fail('Room not found');
    _rooms[idx] = { ..._rooms[idx], ...data, updatedAt: new Date().toISOString() };
    return ok(_rooms[idx]);
  },

  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    await delay();
    _rooms = _rooms.filter((r) => r.id !== id);
    return ok({ message: '删除成功' });
  },

  createSeat: async (roomId: string, data: Partial<Seat>): Promise<ApiResponse<Seat>> => {
    await delay();
    const seat: Seat = {
      id: `${roomId}-seat-${Date.now()}`,
      roomId,
      seatNumber: data.seatNumber || `S${Date.now()}`,
      row: data.row || 'A',
      col: data.col || 1,
      seatType: (data.seatType || 'normal') as Seat['seatType'],
      status: 'available',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _seats[roomId] = [...(_seats[roomId] || []), seat];
    return ok(seat);
  },

  updateSeat: async (seatId: string, data: Partial<Seat>): Promise<ApiResponse<Seat>> => {
    await delay();
    for (const roomId of Object.keys(_seats)) {
      const idx = _seats[roomId].findIndex((s) => s.id === seatId);
      if (idx !== -1) {
        _seats[roomId][idx] = { ..._seats[roomId][idx], ...data, updatedAt: new Date().toISOString() };
        return ok(_seats[roomId][idx]);
      }
    }
    return fail('Seat not found');
  },
};

// ============================================
// Reservations Mock API
// ============================================
export const reservationsApi = {
  getMy: async (): Promise<ApiResponse<ReservationWithDetails[]>> => {
    await delay(250);
    return ok(_reservations);
  },

  getAll: async (): Promise<ApiResponse<ReservationWithDetails[]>> => {
    await delay(250);
    return ok(_reservations);
  },

  create: async (data: {
    seatId: string;
    roomId: string;
    reservationDate: string;
    startTime: string;
    endTime: string;
  }): Promise<ApiResponse<Reservation>> => {
    await delay(400);
    if (!_currentUser) {
      const stored = localStorage.getItem('_mockUser');
      if (stored) _currentUser = JSON.parse(stored);
    }
    const room = _rooms.find((r) => r.id === data.roomId);
    const seatList = _seats[data.roomId] || [];
    const seat = seatList.find((s) => s.id === data.seatId);

    const res: Reservation = {
      id: `res-${Date.now()}`,
      userId: _currentUser?.id || 'u1',
      seatId: data.seatId,
      roomId: data.roomId,
      reservationDate: data.reservationDate,
      startTime: data.startTime,
      endTime: data.endTime,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Mark seat as reserved
    if (seat) {
      const idx = seatList.indexOf(seat);
      _seats[data.roomId][idx] = { ...seat, status: 'reserved' };
    }
    // Decrease available seats
    if (room) {
      const idx = _rooms.indexOf(room);
      _rooms[idx] = { ...room, availableSeats: Math.max(0, room.availableSeats - 1) };
    }

    const detail: ReservationWithDetails = {
      reservation: res,
      seat: seat || null,
      room: room || null,
      user: _currentUser ? { id: _currentUser.id, name: _currentUser.name, email: _currentUser.email } : null,
    };
    _reservations = [detail, ..._reservations];
    return ok(res);
  },

  cancel: async (id: string): Promise<ApiResponse<Reservation>> => {
    await delay(300);
    const idx = _reservations.findIndex((r) => r.reservation.id === id);
    if (idx === -1) return fail('Reservation not found');
    const detail = _reservations[idx];
    const updated = { ...detail.reservation, status: 'cancelled' as Reservation['status'], updatedAt: new Date().toISOString() };
    _reservations[idx] = { ...detail, reservation: updated };

    // Free up seat
    const { roomId, seatId } = detail.reservation;
    if (_seats[roomId]) {
      const seatIdx = _seats[roomId].findIndex((s) => s.id === seatId);
      if (seatIdx !== -1) _seats[roomId][seatIdx] = { ..._seats[roomId][seatIdx], status: 'available' };
    }
    const roomIdx = _rooms.findIndex((r) => r.id === roomId);
    if (roomIdx !== -1) _rooms[roomIdx] = { ..._rooms[roomIdx], availableSeats: _rooms[roomIdx].availableSeats + 1 };

    return ok(updated);
  },

  checkIn: async (id: string): Promise<ApiResponse<Reservation>> => {
    await delay(300);
    const idx = _reservations.findIndex((r) => r.reservation.id === id);
    if (idx === -1) return fail('Reservation not found');
    const updated = {
      ..._reservations[idx].reservation,
      status: 'checked_in' as Reservation['status'],
      checkedInAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _reservations[idx] = { ..._reservations[idx], reservation: updated };

    // Mark seat as occupied
    const { roomId, seatId } = updated;
    if (_seats[roomId]) {
      const seatIdx = _seats[roomId].findIndex((s) => s.id === seatId);
      if (seatIdx !== -1) _seats[roomId][seatIdx] = { ..._seats[roomId][seatIdx], status: 'occupied' };
    }
    return ok(updated);
  },

  checkOut: async (id: string): Promise<ApiResponse<Reservation>> => {
    await delay(300);
    const idx = _reservations.findIndex((r) => r.reservation.id === id);
    if (idx === -1) return fail('Reservation not found');
    const updated = {
      ..._reservations[idx].reservation,
      status: 'completed' as Reservation['status'],
      checkedOutAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _reservations[idx] = { ..._reservations[idx], reservation: updated };

    // Free up seat
    const { roomId, seatId } = updated;
    if (_seats[roomId]) {
      const seatIdx = _seats[roomId].findIndex((s) => s.id === seatId);
      if (seatIdx !== -1) _seats[roomId][seatIdx] = { ..._seats[roomId][seatIdx], status: 'available' };
    }
    const roomIdx = _rooms.findIndex((r) => r.id === roomId);
    if (roomIdx !== -1) _rooms[roomIdx] = { ..._rooms[roomIdx], availableSeats: _rooms[roomIdx].availableSeats + 1 };

    return ok(updated);
  },
};

// ============================================
// Violations Mock API
// ============================================
export const violationsApi = {
  getMy: async (): Promise<ApiResponse<Violation[]>> => {
    await delay(200);
    return ok(mockViolations);
  },

  getAll: async (): Promise<ApiResponse<ViolationWithUser[]>> => {
    await delay(200);
    return ok(_violations);
  },

  create: async (data: {
    userId: string;
    reservationId?: string;
    type: string;
    description: string;
    pointsDeducted?: number;
  }): Promise<ApiResponse<Violation>> => {
    await delay();
    const user = _users.find((u) => u.id === data.userId);
    const v: Violation = {
      id: `v-${Date.now()}`,
      userId: data.userId,
      reservationId: data.reservationId,
      type: data.type,
      description: data.description,
      pointsDeducted: data.pointsDeducted || 5,
      createdAt: new Date().toISOString(),
    };
    _violations = [{ violation: v, user: user ? { id: user.id, name: user.name, email: user.email } : null }, ..._violations];
    return ok(v);
  },
};

// ============================================
// Announcements Mock API
// ============================================
export const announcementsApi = {
  getActive: async (): Promise<ApiResponse<Announcement[]>> => {
    await delay(150);
    return ok(_announcements.filter((a) => a.isActive));
  },

  getAll: async (): Promise<ApiResponse<Announcement[]>> => {
    await delay(150);
    return ok(_announcements);
  },

  create: async (data: { title: string; content: string; expiresAt?: string }): Promise<ApiResponse<Announcement>> => {
    await delay();
    const ann: Announcement = {
      id: `ann-${Date.now()}`,
      title: data.title,
      content: data.content,
      authorId: _currentUser?.id || 'u1',
      isActive: true,
      expiresAt: data.expiresAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _announcements = [ann, ..._announcements];
    return ok(ann);
  },

  update: async (id: string, data: Partial<Announcement>): Promise<ApiResponse<Announcement>> => {
    await delay();
    const idx = _announcements.findIndex((a) => a.id === id);
    if (idx === -1) return fail('Announcement not found');
    _announcements[idx] = { ..._announcements[idx], ...data, updatedAt: new Date().toISOString() };
    return ok(_announcements[idx]);
  },

  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    await delay();
    _announcements = _announcements.filter((a) => a.id !== id);
    return ok({ message: '删除成功' });
  },
};

// ============================================
// Admin Mock API
// ============================================
export const adminApi = {
  getUsers: async (): Promise<ApiResponse<AdminUser[]>> => {
    await delay(200);
    return ok(_users);
  },

  toggleUserDisabled: async (id: string, isDisabled: boolean): Promise<ApiResponse<{ id: string; isDisabled: boolean }>> => {
    await delay();
    const idx = _users.findIndex((u) => u.id === id);
    if (idx !== -1) _users[idx] = { ..._users[idx], isDisabled };
    return ok({ id, isDisabled });
  },

  getStats: async (): Promise<ApiResponse<AdminStats>> => {
    await delay(150);
    return ok({ ...mockAdminStats, totalUsers: _users.length, totalRooms: _rooms.length, totalViolations: _violations.length });
  },
};
