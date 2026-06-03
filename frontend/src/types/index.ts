// ============================================
// Auth Types
// ============================================
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  role: string;
  creditScore: number;
  isDisabled: boolean;
}

// ============================================
// Study Room Types
// ============================================
export interface StudyRoom {
  id: string;
  name: string;
  location: string;
  building: string;
  floor: string;
  totalSeats: number;
  availableSeats: number;
  openTime: string;
  closeTime: string;
  status: 'open' | 'closed' | 'maintenance';
  imageUrl?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Seat Types
// ============================================
export interface Seat {
  id: string;
  roomId: string;
  seatNumber: string;
  row: string;
  col: number;
  seatType: 'normal' | 'window' | 'power';
  status: 'available' | 'reserved' | 'occupied' | 'maintenance';
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Reservation Types
// ============================================
export interface Reservation {
  id: string;
  userId: string;
  seatId: string;
  roomId: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'checked_in' | 'completed' | 'cancelled' | 'violated';
  checkedInAt?: string;
  checkedOutAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationWithDetails {
  reservation: Reservation;
  seat: Seat | null;
  room: StudyRoom | null;
  user?: { id: string; name: string; email: string } | null;
}

// ============================================
// Violation Types
// ============================================
export interface Violation {
  id: string;
  userId: string;
  reservationId?: string;
  type: string;
  description: string;
  pointsDeducted: number;
  createdAt: string;
}

export interface ViolationWithUser {
  violation: Violation;
  user: { id: string; name: string; email: string } | null;
}

// ============================================
// Announcement Types
// ============================================
export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  isActive: boolean;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Admin User Type
// ============================================
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  studentId?: string;
  role: string;
  creditScore: number;
  isDisabled: boolean;
  createdAt: string;
}

// ============================================
// Stats Types
// ============================================
export interface SystemStats {
  totalRooms: number;
  availableSeats: number;
  todayReservations: number;
  usageRate: number;
}

export interface AdminStats {
  totalUsers: number;
  totalRooms: number;
  totalReservations: number;
  totalViolations: number;
  todayReservations: number;
}

// ============================================
// API Response Type
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
