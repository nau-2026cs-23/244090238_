// ============================================
// API 入口 - 自动检测是否使用 Mock 模式
// 当 VITE_USE_MOCK=true 或没有后端可用时，使用 Mock 数据
// ============================================

// 直接导出 Mock API（因为没有后端）
export {
  authApi,
  roomsApi,
  reservationsApi,
  violationsApi,
  announcementsApi,
  adminApi,
} from './mockApi';
