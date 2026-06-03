// ============================================
// Mock Data for StudySpace - 校园自习室预约系统
// ============================================
import type {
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

const now = new Date().toISOString();
const today = new Date().toISOString().split('T')[0];

// ============ Users ============
export const mockUsers: AdminUser[] = [
  {
    id: 'u1',
    name: '张三',
    email: 'zhangsan@campus.edu',
    studentId: '2021001001',
    role: 'admin',
    creditScore: 100,
    isDisabled: false,
    createdAt: now,
  },
  {
    id: 'u2',
    name: '李四',
    email: 'lisi@campus.edu',
    studentId: '2021001002',
    role: 'student',
    creditScore: 95,
    isDisabled: false,
    createdAt: now,
  },
  {
    id: 'u3',
    name: '王五',
    email: 'wangwu@campus.edu',
    studentId: '2021001003',
    role: 'student',
    creditScore: 80,
    isDisabled: false,
    createdAt: now,
  },
  {
    id: 'u4',
    name: '赵六',
    email: 'zhaoliu@campus.edu',
    studentId: '2021001004',
    role: 'student',
    creditScore: 60,
    isDisabled: true,
    createdAt: now,
  },
];

export const mockAuthUser: AuthUser = {
  id: 'u1',
  name: '张三',
  email: 'admin@campus.edu',
  studentId: '2021001001',
  role: 'admin',
  creditScore: 100,
  isDisabled: false,
};

// ============ Rooms ============
export const mockRooms: (StudyRoom & { availableSeats: number })[] = [
  {
    id: 'r1',
    name: '图书馆 A 区自习室',
    location: '主图书馆三楼',
    building: '图书馆',
    floor: '3F',
    totalSeats: 60,
    availableSeats: 38,
    openTime: '07:00',
    closeTime: '22:00',
    status: 'open',
    imageUrl: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&q=80',
    description: '安静舒适的学习环境，配备充电插座和自然采光。',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'r2',
    name: '教学楼 B 栋自习室',
    location: '第三教学楼二楼',
    building: '教学楼',
    floor: '2F',
    totalSeats: 40,
    availableSeats: 12,
    openTime: '08:00',
    closeTime: '21:30',
    status: 'open',
    imageUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&q=80',
    description: '靠近教室，方便课间自习，设有小组讨论区。',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'r3',
    name: '工科楼研究生自习室',
    location: '工科楼五楼',
    building: '工科楼',
    floor: '5F',
    totalSeats: 30,
    availableSeats: 21,
    openTime: '06:00',
    closeTime: '23:00',
    status: 'open',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&q=80',
    description: '面向研究生开放，配备高性能电脑和专业参考书库。',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'r4',
    name: '文科楼阅览室',
    location: '文科楼一楼',
    building: '文科楼',
    floor: '1F',
    totalSeats: 50,
    availableSeats: 0,
    openTime: '09:00',
    closeTime: '20:00',
    status: 'maintenance',
    imageUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&q=80',
    description: '人文类藏书丰富，安静的阅读氛围。',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'r5',
    name: '学生活动中心自修区',
    location: '学生活动中心二楼',
    building: '活动中心',
    floor: '2F',
    totalSeats: 80,
    availableSeats: 45,
    openTime: '08:00',
    closeTime: '22:00',
    status: 'open',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80',
    description: '宽敞明亮，可容纳大型学习团队，有咖啡吧。',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'r6',
    name: '理科楼实验读书室',
    location: '理科楼四楼',
    building: '理科楼',
    floor: '4F',
    totalSeats: 25,
    availableSeats: 8,
    openTime: '07:30',
    closeTime: '21:00',
    status: 'open',
    imageUrl: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80',
    description: '理工科专用，配备科研数据库访问权限。',
    createdAt: now,
    updatedAt: now,
  },
];

// ============ Seats ============
function generateSeats(roomId: string, count: number): Seat[] {
  const seats: Seat[] = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const cols = 8;
  const seatTypes: Seat['seatType'][] = ['normal', 'window', 'power'];
  const statusOptions: Seat['status'][] = ['available', 'reserved', 'occupied', 'available', 'available'];

  for (let i = 0; i < count; i++) {
    const rowIdx = Math.floor(i / cols);
    const col = (i % cols) + 1;
    const row = rows[rowIdx] || rows[rows.length - 1];
    const seatType = col === 1 || col === 8 ? 'window' : col % 3 === 0 ? 'power' : 'normal';
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    seats.push({
      id: `${roomId}-seat-${i + 1}`,
      roomId,
      seatNumber: `${row}${col.toString().padStart(2, '0')}`,
      row,
      col,
      seatType: seatType as Seat['seatType'],
      status: status as Seat['status'],
      createdAt: now,
      updatedAt: now,
    });
  }
  return seats;
}

export const mockSeats: Record<string, Seat[]> = {
  r1: generateSeats('r1', 60),
  r2: generateSeats('r2', 40),
  r3: generateSeats('r3', 30),
  r4: generateSeats('r4', 50),
  r5: generateSeats('r5', 80),
  r6: generateSeats('r6', 25),
};

// ============ Reservations ============
export const mockReservations: ReservationWithDetails[] = [
  {
    reservation: {
      id: 'res1',
      userId: 'u1',
      seatId: 'r1-seat-5',
      roomId: 'r1',
      reservationDate: today,
      startTime: '09:00',
      endTime: '12:00',
      status: 'checked_in',
      checkedInAt: new Date().toISOString(),
      createdAt: now,
      updatedAt: now,
    },
    seat: mockSeats['r1'][4],
    room: mockRooms[0],
    user: { id: 'u1', name: '张三', email: 'admin@campus.edu' },
  },
  {
    reservation: {
      id: 'res2',
      userId: 'u1',
      seatId: 'r2-seat-10',
      roomId: 'r2',
      reservationDate: today,
      startTime: '14:00',
      endTime: '17:00',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    seat: mockSeats['r2'][9],
    room: mockRooms[1],
    user: { id: 'u1', name: '张三', email: 'admin@campus.edu' },
  },
  {
    reservation: {
      id: 'res3',
      userId: 'u1',
      seatId: 'r3-seat-3',
      roomId: 'r3',
      reservationDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '13:00',
      status: 'completed',
      checkedInAt: new Date(Date.now() - 90000000).toISOString(),
      checkedOutAt: new Date(Date.now() - 79200000).toISOString(),
      createdAt: now,
      updatedAt: now,
    },
    seat: mockSeats['r3'][2],
    room: mockRooms[2],
    user: { id: 'u1', name: '张三', email: 'admin@campus.edu' },
  },
];

// ============ Violations ============
export const mockViolations: Violation[] = [
  {
    id: 'v1',
    userId: 'u1',
    reservationId: 'res3',
    type: 'no_show',
    description: '预约后未能及时签到（超时30分钟）',
    pointsDeducted: 5,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const mockViolationsWithUser: ViolationWithUser[] = [
  {
    violation: mockViolations[0],
    user: { id: 'u1', name: '张三', email: 'admin@campus.edu' },
  },
  {
    violation: {
      id: 'v2',
      userId: 'u3',
      type: 'early_leave',
      description: '提前离开但未签退，占用座位资源',
      pointsDeducted: 10,
      createdAt: now,
    },
    user: { id: 'u3', name: '王五', email: 'wangwu@campus.edu' },
  },
];

// ============ Announcements ============
export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann1',
    title: '图书馆A区延长开放时间',
    content: '为迎接期末考试，图书馆A区自习室将从6月1日起延长开放至次日凌晨1点，请同学们合理安排学习时间。',
    authorId: 'u1',
    isActive: true,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: now,
  },
  {
    id: 'ann2',
    title: '预约规则更新通知',
    content: '自6月15日起，每人每天最多可预约2个时间段，每次预约不超过4小时。违规三次将暂停预约资格一周。',
    authorId: 'u1',
    isActive: true,
    expiresAt: new Date(Date.now() + 60 * 86400000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: now,
  },
  {
    id: 'ann3',
    title: '文科楼阅览室维护公告',
    content: '文科楼阅览室将于本周进行设备维护升级，预计停用3天，给大家带来不便敬请谅解。',
    authorId: 'u1',
    isActive: false,
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: now,
  },
];

// ============ Stats ============
export const mockSystemStats: SystemStats = {
  totalRooms: 6,
  availableSeats: 124,
  todayReservations: 47,
  usageRate: 72,
};

export const mockAdminStats: AdminStats = {
  totalUsers: mockUsers.length,
  totalRooms: mockRooms.length,
  totalReservations: mockReservations.length,
  totalViolations: mockViolationsWithUser.length,
  todayReservations: 47,
};
