import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { roomsApi, announcementsApi, authApi } from '../lib/api';
import { toast } from 'sonner';
import { Toaster } from '../components/ui/sonner';
import OmniflowBadge from '../components/custom/OmniflowBadge';
import RoomsView from '../components/custom/RoomsView';
import MyReservationsView from '../components/custom/MyReservationsView';
import AdminView from '../components/custom/AdminView';
import type { StudyRoom, Announcement, SystemStats } from '../types';
import {
  BookOpen, Menu, X, LogOut,
  Building2, CheckCircle, Clock, TrendingUp, ChevronRight,
  Eye, Bell, Shield, QrCode
} from 'lucide-react';

type View = 'home' | 'rooms' | 'my-reservations' | 'admin';

const Index = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<View>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rooms, setRooms] = useState<(StudyRoom & { availableSeats: number })[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [userRole, setUserRole] = useState<string>('student');

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    setLoadingRooms(true);
    try {
      const [roomsRes, announcementsRes, statsRes] = await Promise.all([
        roomsApi.getAll(),
        announcementsApi.getActive(),
        roomsApi.getStats(),
      ]);
      if (roomsRes.success) setRooms(roomsRes.data);
      if (announcementsRes.success) setAnnouncements(announcementsRes.data);
      if (statsRes.success) setStats(statsRes.data);

      const token = localStorage.getItem('token');
      if (token) {
        const meData = await authApi.me();
        if (meData.success) setUserRole(meData.data.user.role);
      }
    } catch {
      // silently fail
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('已退出登录');
    navigate('/login', { replace: true });
  };

  const navItems: { key: View; label: string }[] = [
    { key: 'home', label: '首页' },
    { key: 'rooms', label: '自习室' },
    { key: 'my-reservations', label: '我的预约' },
    ...(userRole === 'admin' ? [{ key: 'admin' as View, label: '管理后台' }] : []),
  ];

  const getStatusColor = (status: string) => {
    if (status === 'open') return 'bg-green-500';
    if (status === 'maintenance') return 'bg-red-500';
    return 'bg-gray-400';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'open') return '开放中';
    if (status === 'maintenance') return '维护中';
    return '已关闭';
  };

  const getAvailabilityColor = (available: number, total: number) => {
    if (total === 0) return 'text-gray-400';
    const ratio = available / total;
    if (ratio > 0.5) return 'text-green-600';
    if (ratio > 0.2) return 'text-amber-600';
    return 'text-red-600';
  };

  const getProgressColor = (available: number, total: number) => {
    if (total === 0) return 'bg-gray-300';
    const ratio = available / total;
    if (ratio > 0.5) return 'bg-green-500';
    if (ratio > 0.2) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const renderHome = () => (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#1a3a5c] pb-20 pt-16">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#2d6a9f] rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#f59e0b] rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-white/80 text-xs font-medium tracking-wide uppercase">实时座位状态更新</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-6" style={{ fontFamily: 'Georgia, serif' }}>
                智能预约，<br />
                <span className="text-[#f59e0b]">高效自习</span>
              </h1>
              <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-lg">
                告别占座烦恼，通过数字化预约系统公平分配自习室资源。提前锁定心仪座位，专注学习不再受打扰。
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setCurrentView('rooms')}
                  className="bg-[#f59e0b] text-[#1a3a5c] font-semibold px-8 py-3.5 rounded-xl hover:bg-amber-400 transition-all duration-300 hover:-translate-y-1 shadow-lg"
                >
                  立即预约座位
                </button>
                <button
                  onClick={() => setCurrentView('rooms')}
                  className="border border-white/30 text-white font-medium px-8 py-3.5 rounded-xl hover:bg-white/10 transition-all duration-300"
                >
                  查看自习室
                </button>
              </div>
              <div className="flex items-center gap-6 mt-10">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>5,000+</div>
                  <div className="text-white/50 text-xs mt-1">注册学生</div>
                </div>
                <div className="w-px h-10 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>{stats?.totalRooms ?? 12}</div>
                  <div className="text-white/50 text-xs mt-1">自习室</div>
                </div>
                <div className="w-px h-10 bg-white/20"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>70%</div>
                  <div className="text-white/50 text-xs mt-1">预约率</div>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1614595908287-d1dbd7d37d4a?w=600&q=80"
                  alt="自习室"
                  className="rounded-2xl shadow-2xl w-full object-cover h-80"
                />
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl border border-[#d1dde8]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0f1f2e]">预约成功</div>
                      <div className="text-xs text-[#5a7a96]">图书馆 A区 · 座位 A-12</div>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-[#f59e0b] rounded-2xl p-3 shadow-lg">
                  <div className="text-[#1a3a5c] font-bold text-lg" style={{ fontFamily: 'Georgia, serif' }}>{stats?.availableSeats ?? 86}</div>
                  <div className="text-[#1a3a5c]/70 text-xs">空闲座位</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div className="bg-[#f59e0b]/10 border-b border-[#f59e0b]/20">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center gap-3">
              <span className="bg-[#f59e0b] text-[#1a3a5c] text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide flex-shrink-0">公告</span>
              <p className="text-sm text-[#0f1f2e] truncate">📢 {announcements[0].content}</p>
              <span className="text-xs text-[#5a7a96] flex-shrink-0 ml-auto">
                {new Date(announcements[0].createdAt).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <section className="py-12 bg-white border-b border-[#d1dde8]">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Building2 className="w-6 h-6 text-[#2d6a9f]" />, bg: 'bg-blue-100', value: stats?.totalRooms ?? 12, label: '开放自习室' },
              { icon: <CheckCircle className="w-6 h-6 text-green-600" />, bg: 'bg-green-100', value: stats?.availableSeats ?? 486, label: '当前空闲座位' },
              { icon: <Clock className="w-6 h-6 text-amber-600" />, bg: 'bg-amber-100', value: stats?.todayReservations ?? 0, label: '今日预约次数' },
              { icon: <TrendingUp className="w-6 h-6 text-purple-600" />, bg: 'bg-purple-100', value: `${stats?.usageRate ?? 92}%`, label: '平均使用率' },
            ].map((item, i) => (
              <div key={i} className="text-center p-6 rounded-2xl bg-[#f0f4f8] border border-[#d1dde8] hover:shadow-md transition-all duration-300">
                <div className={`w-12 h-12 ${item.bg} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  {item.icon}
                </div>
                <div className="text-3xl font-bold text-[#1a3a5c]" style={{ fontFamily: 'Georgia, serif' }}>{item.value}</div>
                <div className="text-sm text-[#5a7a96] mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rooms Preview */}
      <section className="py-16">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[#f59e0b] text-sm font-semibold uppercase tracking-widest mb-2">自习室列表</p>
              <h2 className="text-3xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>选择您的学习空间</h2>
            </div>
            <button
              onClick={() => setCurrentView('rooms')}
              className="hidden sm:flex items-center gap-2 text-[#1a3a5c] font-medium text-sm hover:underline"
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {loadingRooms ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden animate-pulse">
                  <div className="h-44 bg-gray-200"></div>
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-2 bg-gray-200 rounded"></div>
                    <div className="h-10 bg-gray-200 rounded-xl"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.slice(0, 3).map((room) => (
                <div
                  key={room.id}
                  className="group bg-white rounded-2xl border border-[#d1dde8] overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={room.imageUrl || 'https://images.unsplash.com/photo-1614595908287-d1dbd7d37d4a?w=500&q=80'}
                      alt={room.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <div className="absolute top-3 right-3">
                      <span className={`${getStatusColor(room.status)} text-white text-xs font-semibold px-2.5 py-1 rounded-full`}>
                        {getStatusLabel(room.status)}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span className="text-white font-semibold text-sm">{room.building} · {room.floor}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-[#0f1f2e] text-lg">{room.name}</h3>
                        <p className="text-[#5a7a96] text-sm mt-0.5">{room.openTime} – {room.closeTime}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getAvailabilityColor(room.availableSeats, room.totalSeats)}`} style={{ fontFamily: 'Georgia, serif' }}>
                          {room.availableSeats}
                        </div>
                        <div className="text-xs text-[#5a7a96]">/ {room.totalSeats} 空闲</div>
                      </div>
                    </div>
                    <div className="w-full bg-[#f0f4f8] rounded-full h-2 mb-4">
                      <div
                        className={`${getProgressColor(room.availableSeats, room.totalSeats)} h-2 rounded-full transition-all`}
                        style={{ width: room.totalSeats > 0 ? `${((room.totalSeats - room.availableSeats) / room.totalSeats) * 100}%` : '0%' }}
                      ></div>
                    </div>
                    <button
                      onClick={() => setCurrentView('rooms')}
                      disabled={room.status !== 'open'}
                      className="w-full bg-[#1a3a5c] text-white font-semibold py-2.5 rounded-xl hover:bg-[#2d6a9f] transition-colors duration-200 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      {room.status === 'open' ? '选择座位' : '暂不可用'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-[#1a3a5c]">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-[#f59e0b] text-sm font-semibold uppercase tracking-widest mb-3">系统特性</p>
            <h2 className="text-3xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>为什么选择 StudySpace？</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Eye className="w-6 h-6 text-[#1a3a5c]" />, title: '实时座位可视化', desc: '3秒内刷新座位状态，可视化座位图让您一目了然选择最佳位置。' },
              { icon: <QrCode className="w-6 h-6 text-[#1a3a5c]" />, title: '扫码签到签退', desc: '到达自习室扫描二维码即可完成签到，系统自动记录实际使用时间。' },
              { icon: <Bell className="w-6 h-6 text-[#1a3a5c]" />, title: '智能提醒通知', desc: '预约开始前系统自动发送提醒，确保您不会错过预约时段。' },
              { icon: <Shield className="w-6 h-6 text-[#1a3a5c]" />, title: '信用积分机制', desc: '违规扣分制度约束不文明行为，将爽约率控制在10%以下。' },
            ].map((f, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300">
                <div className="w-12 h-12 bg-[#f59e0b] rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{f.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f1f2e] py-12">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-[#f59e0b] rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#1a3a5c]" />
                </div>
                <span className="text-white font-bold text-lg" style={{ fontFamily: 'Georgia, serif' }}>StudySpace</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed max-w-xs">校园自习室数字化预约管理系统，让每一个学习时刻都有保障。</p>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-4">快速导航</h4>
              <ul className="space-y-2">
                {['自习室列表', '在线预约', '我的预约', '系统公告'].map((item) => (
                  <li key={item}><span className="text-white/50 text-sm">{item}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-4">帮助支持</h4>
              <ul className="space-y-2">
                {['使用指南', '预约规则', '违规说明', '联系管理员'].map((item) => (
                  <li key={item}><span className="text-white/50 text-sm">{item}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/30 text-xs">© 2026 StudySpace 校园自习室预约系统. 保留所有权利.</p>
            <p className="text-white/30 text-xs">系统响应时间 &lt; 200ms · 座位状态实时更新</p>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      {/* Navbar */}
      <nav className="bg-[#1a3a5c] shadow-lg sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button onClick={() => setCurrentView('home')} className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#f59e0b] rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#1a3a5c]" />
              </div>
              <div>
                <span className="text-white font-bold text-lg" style={{ fontFamily: 'Georgia, serif' }}>StudySpace</span>
                <span className="text-white/50 text-xs ml-2 hidden sm:inline">校园自习室预约</span>
              </div>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setCurrentView(item.key)}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    currentView === item.key ? 'text-[#f59e0b]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>退出</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-white p-1"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#1a3a5c] border-t border-white/10 px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => { setCurrentView(item.key); setMobileMenuOpen(false); }}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentView === item.key ? 'bg-white/20 text-[#f59e0b]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> 退出登录
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>
        {currentView === 'home' && renderHome()}
        {currentView === 'rooms' && <RoomsView setCurrentView={(v) => setCurrentView(v as View)} />}
        {currentView === 'my-reservations' && <MyReservationsView />}
        {currentView === 'admin' && <AdminView />}
      </main>

      <OmniflowBadge />
      <Toaster />
    </div>
  );
};

export default Index;
