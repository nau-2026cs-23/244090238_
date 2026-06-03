import { useState, useEffect } from 'react';
import { roomsApi, announcementsApi, adminApi, violationsApi, reservationsApi } from '../../lib/api';
import { toast } from 'sonner';
import type { StudyRoom, Announcement, AdminUser, ViolationWithUser, ReservationWithDetails, AdminStats } from '../../types';
import {
  Building2, Bell, Users, BarChart3, Plus, Trash2, Edit3,
  Loader2, CheckCircle, AlertTriangle, X, Save, ToggleLeft, ToggleRight
} from 'lucide-react';

type AdminTab = 'stats' | 'rooms' | 'announcements' | 'users' | 'violations' | 'reservations';

const AdminView = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('stats');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [rooms, setRooms] = useState<(StudyRoom & { availableSeats: number })[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [violations, setViolations] = useState<ViolationWithUser[]>([]);
  const [reservations, setReservations] = useState<ReservationWithDetails[]>([]);
  const [loading, setLoading] = useState(false);

  // Room form
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Partial<StudyRoom> | null>(null);
  const [roomForm, setRoomForm] = useState<{ name: string; location: string; building: string; floor: string; totalSeats: number; openTime: string; closeTime: string; status: 'open' | 'closed' | 'maintenance'; imageUrl: string; description: string }>({ name: '', location: '', building: '', floor: '', totalSeats: 0, openTime: '08:00', closeTime: '22:00', status: 'open', imageUrl: '', description: '' });

  // Announcement form
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', expiresAt: '' });

  // Violation form
  const [showViolationForm, setShowViolationForm] = useState(false);
  const [violationForm, setViolationForm] = useState({ userId: '', type: '', description: '', pointsDeducted: 10 });

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  const loadTabData = async (tab: AdminTab) => {
    setLoading(true);
    try {
      if (tab === 'stats') {
        const res = await adminApi.getStats();
        if (res.success) setStats(res.data);
      } else if (tab === 'rooms') {
        const res = await roomsApi.getAll();
        if (res.success) setRooms(res.data);
      } else if (tab === 'announcements') {
        const res = await announcementsApi.getAll();
        if (res.success) setAnnouncements(res.data);
      } else if (tab === 'users') {
        const res = await adminApi.getUsers();
        if (res.success) setUsers(res.data);
      } else if (tab === 'violations') {
        const res = await violationsApi.getAll();
        if (res.success) setViolations(res.data);
      } else if (tab === 'reservations') {
        const res = await reservationsApi.getAll();
        if (res.success) setReservations(res.data);
      }
    } catch {
      toast.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  // Room CRUD
  const handleSaveRoom = async () => {
    try {
      if (editingRoom?.id) {
        const res = await roomsApi.update(editingRoom.id, roomForm);
        if (res.success) { toast.success('自习室已更新'); loadTabData('rooms'); setShowRoomForm(false); }
      } else {
        const res = await roomsApi.create(roomForm);
        if (res.success) { toast.success('自习室已创建'); loadTabData('rooms'); setShowRoomForm(false); }
      }
    } catch { toast.error('操作失败'); }
  };

  const handleDeleteRoom = async (id: string) => {
    if (!confirm('确定要删除这个自习室吗？')) return;
    try {
      const res = await roomsApi.delete(id);
      if (res.success) { toast.success('已删除'); loadTabData('rooms'); }
    } catch { toast.error('删除失败'); }
  };

  const handleEditRoom = (room: StudyRoom & { availableSeats: number }) => {
    setEditingRoom(room);
    setRoomForm({ name: room.name, location: room.location, building: room.building, floor: room.floor, totalSeats: room.totalSeats, openTime: room.openTime, closeTime: room.closeTime, status: room.status, imageUrl: room.imageUrl || '', description: room.description || '' });
    setShowRoomForm(true);
  };

  // Announcement CRUD
  const handleSaveAnnouncement = async () => {
    if (!announcementForm.title || !announcementForm.content) { toast.error('请填写标题和内容'); return; }
    try {
      const res = await announcementsApi.create(announcementForm);
      if (res.success) { toast.success('公告已发布'); loadTabData('announcements'); setShowAnnouncementForm(false); setAnnouncementForm({ title: '', content: '', expiresAt: '' }); }
    } catch { toast.error('发布失败'); }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!confirm('确定要删除这条公告吗？')) return;
    try {
      const res = await announcementsApi.delete(id);
      if (res.success) { toast.success('已删除'); loadTabData('announcements'); }
    } catch { toast.error('删除失败'); }
  };

  const handleToggleAnnouncement = async (ann: Announcement) => {
    try {
      const res = await announcementsApi.update(ann.id, { isActive: !ann.isActive });
      if (res.success) { toast.success('已更新'); loadTabData('announcements'); }
    } catch { toast.error('操作失败'); }
  };

  // User management
  const handleToggleUser = async (user: AdminUser) => {
    try {
      const res = await adminApi.toggleUserDisabled(user.id, !user.isDisabled);
      if (res.success) { toast.success(user.isDisabled ? '用户已启用' : '用户已禁用'); loadTabData('users'); }
    } catch { toast.error('操作失败'); }
  };

  // Violation
  const handleSaveViolation = async () => {
    if (!violationForm.userId || !violationForm.type || !violationForm.description) { toast.error('请填写完整信息'); return; }
    try {
      const res = await violationsApi.create(violationForm);
      if (res.success) { toast.success('违规记录已添加'); loadTabData('violations'); setShowViolationForm(false); setViolationForm({ userId: '', type: '', description: '', pointsDeducted: 10 }); }
    } catch { toast.error('操作失败'); }
  };

  const tabs: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'stats', label: '数据概览', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'rooms', label: '自习室管理', icon: <Building2 className="w-4 h-4" /> },
    { key: 'announcements', label: '公告管理', icon: <Bell className="w-4 h-4" /> },
    { key: 'users', label: '用户管理', icon: <Users className="w-4 h-4" /> },
    { key: 'violations', label: '违规管理', icon: <AlertTriangle className="w-4 h-4" /> },
    { key: 'reservations', label: '预约记录', icon: <CheckCircle className="w-4 h-4" /> },
  ];

  const statusConfig: Record<string, { label: string; className: string }> = {
    pending: { label: '待签到', className: 'bg-amber-100 text-amber-700' },
    checked_in: { label: '已签到', className: 'bg-blue-100 text-blue-700' },
    completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
    cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
    violated: { label: '违约', className: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[#f59e0b] text-sm font-semibold uppercase tracking-widest mb-2">管理后台</p>
        <h1 className="text-3xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>系统管理控制台</h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === tab.key ? 'bg-[#1a3a5c] text-white' : 'bg-white border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c]'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3a5c]" />
        </div>
      ) : (
        <>
          {/* Stats Tab */}
          {activeTab === 'stats' && stats && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { label: '注册用户', value: stats.totalUsers, color: 'bg-blue-100', textColor: 'text-blue-700' },
                { label: '自习室数量', value: stats.totalRooms, color: 'bg-green-100', textColor: 'text-green-700' },
                { label: '总预约次数', value: stats.totalReservations, color: 'bg-amber-100', textColor: 'text-amber-700' },
                { label: '今日预约', value: stats.todayReservations, color: 'bg-purple-100', textColor: 'text-purple-700' },
                { label: '违规记录', value: stats.totalViolations, color: 'bg-red-100', textColor: 'text-red-700' },
              ].map((item) => (
                <div key={item.label} className="bg-white rounded-2xl border border-[#d1dde8] p-6">
                  <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mb-4`}>
                    <BarChart3 className={`w-6 h-6 ${item.textColor}`} />
                  </div>
                  <div className="text-3xl font-bold text-[#1a3a5c]" style={{ fontFamily: 'Georgia, serif' }}>{item.value}</div>
                  <div className="text-sm text-[#5a7a96] mt-1">{item.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Rooms Tab */}
          {activeTab === 'rooms' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0f1f2e]">自习室列表</h2>
                <button
                  onClick={() => { setEditingRoom(null); setRoomForm({ name: '', location: '', building: '', floor: '', totalSeats: 0, openTime: '08:00', closeTime: '22:00', status: 'open' as const, imageUrl: '', description: '' }); setShowRoomForm(true); }}
                  className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors"
                >
                  <Plus className="w-4 h-4" /> 添加自习室
                </button>
              </div>

              {showRoomForm && (
                <div className="bg-[#f0f4f8] rounded-2xl border border-[#d1dde8] p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#0f1f2e]">{editingRoom?.id ? '编辑自习室' : '添加自习室'}</h3>
                    <button onClick={() => setShowRoomForm(false)}><X className="w-5 h-5 text-[#5a7a96]" /></button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { label: '名称', key: 'name', type: 'text' },
                      { label: '位置', key: 'location', type: 'text' },
                      { label: '楼宇', key: 'building', type: 'text' },
                      { label: '楼层', key: 'floor', type: 'text' },
                      { label: '总座位数', key: 'totalSeats', type: 'number' },
                      { label: '开放时间', key: 'openTime', type: 'time' },
                      { label: '关闭时间', key: 'closeTime', type: 'time' },
                      { label: '图片URL', key: 'imageUrl', type: 'text' },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">{field.label}</label>
                        <input
                          type={field.type}
                          value={(roomForm as Record<string, string | number>)[field.key] as string}
                          onChange={(e) => setRoomForm({ ...roomForm, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value })}
                          className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">状态</label>
                      <select
                        value={roomForm.status}
                        onChange={(e) => setRoomForm({ ...roomForm, status: e.target.value as 'open' | 'closed' | 'maintenance' })}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      >
                        <option value="open">开放中</option>
                        <option value="closed">已关闭</option>
                        <option value="maintenance">维护中</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">描述</label>
                      <textarea
                        value={roomForm.description}
                        onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                        rows={2}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleSaveRoom} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors">
                      <Save className="w-4 h-4" /> 保存
                    </button>
                    <button onClick={() => setShowRoomForm(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c] transition-colors">
                      取消
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
                {rooms.map((room) => (
                  <div key={room.id} className="flex items-center justify-between px-6 py-4 border-b border-[#d1dde8] last:border-0 hover:bg-[#f0f4f8] transition-colors">
                    <div className="flex items-center gap-4">
                      <img src={room.imageUrl || 'https://images.unsplash.com/photo-1614595908287-d1dbd7d37d4a?w=80&q=60'} alt={room.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <div className="font-medium text-[#0f1f2e]">{room.name}</div>
                        <div className="text-xs text-[#5a7a96]">{room.building} · {room.floor} · {room.totalSeats}个座位 · {room.openTime}–{room.closeTime}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        room.status === 'open' ? 'bg-green-100 text-green-700' :
                        room.status === 'maintenance' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {room.status === 'open' ? '开放中' : room.status === 'maintenance' ? '维护中' : '已关闭'}
                      </span>
                      <button onClick={() => handleEditRoom(room)} className="text-[#2d6a9f] hover:text-[#1a3a5c] p-1">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteRoom(room.id)} className="text-red-500 hover:text-red-700 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Announcements Tab */}
          {activeTab === 'announcements' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0f1f2e]">公告列表</h2>
                <button
                  onClick={() => setShowAnnouncementForm(true)}
                  className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors"
                >
                  <Plus className="w-4 h-4" /> 发布公告
                </button>
              </div>

              {showAnnouncementForm && (
                <div className="bg-[#f0f4f8] rounded-2xl border border-[#d1dde8] p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#0f1f2e]">发布新公告</h3>
                    <button onClick={() => setShowAnnouncementForm(false)}><X className="w-5 h-5 text-[#5a7a96]" /></button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">标题</label>
                      <input
                        type="text"
                        value={announcementForm.title}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                        placeholder="公告标题"
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">内容</label>
                      <textarea
                        value={announcementForm.content}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                        placeholder="公告内容"
                        rows={3}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">到期时间（选填）</label>
                      <input
                        type="datetime-local"
                        value={announcementForm.expiresAt}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, expiresAt: e.target.value })}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleSaveAnnouncement} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors">
                      <Save className="w-4 h-4" /> 发布
                    </button>
                    <button onClick={() => setShowAnnouncementForm(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c] transition-colors">
                      取消
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
                {announcements.length === 0 ? (
                  <div className="text-center py-12 text-[#5a7a96]">暂无公告</div>
                ) : announcements.map((ann) => (
                  <div key={ann.id} className="px-6 py-4 border-b border-[#d1dde8] last:border-0 hover:bg-[#f0f4f8] transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-[#0f1f2e]">{ann.title}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ann.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {ann.isActive ? '已发布' : '已关闭'}
                          </span>
                        </div>
                        <p className="text-sm text-[#5a7a96] truncate">{ann.content}</p>
                        <p className="text-xs text-[#5a7a96] mt-1">{new Date(ann.createdAt).toLocaleDateString('zh-CN')}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => handleToggleAnnouncement(ann)} className="text-[#2d6a9f] hover:text-[#1a3a5c] p-1">
                          {ann.isActive ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                        </button>
                        <button onClick={() => handleDeleteAnnouncement(ann.id)} className="text-red-500 hover:text-red-700 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
              <div className="hidden md:grid grid-cols-5 gap-4 px-6 py-4 bg-[#f0f4f8] border-b border-[#d1dde8] text-xs font-semibold text-[#5a7a96] uppercase tracking-wide">
                <div className="col-span-2">用户</div>
                <div>学号</div>
                <div>信用积分</div>
                <div>操作</div>
              </div>
              {users.length === 0 ? (
                <div className="text-center py-12 text-[#5a7a96]">暂无用户</div>
              ) : users.map((user) => (
                <div key={user.id} className="grid grid-cols-2 md:grid-cols-5 gap-4 px-6 py-4 border-b border-[#d1dde8] last:border-0 items-center hover:bg-[#f0f4f8] transition-colors">
                  <div className="col-span-2">
                    <div className="font-medium text-sm text-[#0f1f2e]">{user.name}</div>
                    <div className="text-xs text-[#5a7a96]">{user.email}</div>
                  </div>
                  <div className="text-sm text-[#5a7a96]">{user.studentId || '-'}</div>
                  <div>
                    <span className={`text-sm font-bold ${user.creditScore >= 80 ? 'text-green-600' : user.creditScore >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                      {user.creditScore}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${user.isDisabled ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {user.isDisabled ? '已禁用' : '正常'}
                    </span>
                    <button
                      onClick={() => handleToggleUser(user)}
                      className={`text-xs font-medium hover:underline ${user.isDisabled ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {user.isDisabled ? '启用' : '禁用'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Violations Tab */}
          {activeTab === 'violations' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-[#0f1f2e]">违规记录</h2>
                <button
                  onClick={() => setShowViolationForm(true)}
                  className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors"
                >
                  <Plus className="w-4 h-4" /> 添加违规
                </button>
              </div>

              {showViolationForm && (
                <div className="bg-[#f0f4f8] rounded-2xl border border-[#d1dde8] p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#0f1f2e]">添加违规记录</h3>
                    <button onClick={() => setShowViolationForm(false)}><X className="w-5 h-5 text-[#5a7a96]" /></button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">用户ID</label>
                      <input
                        type="text"
                        value={violationForm.userId}
                        onChange={(e) => setViolationForm({ ...violationForm, userId: e.target.value })}
                        placeholder="输入用户ID"
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">违规类型</label>
                      <select
                        value={violationForm.type}
                        onChange={(e) => setViolationForm({ ...violationForm, type: e.target.value })}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      >
                        <option value="">选择违规类型</option>
                        <option value="爽约">爽约</option>
                        <option value="占座不用">占座不用</option>
                        <option value="大声喧哗">大声喧哗</option>
                        <option value="其他">其他</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">扣分数</label>
                      <input
                        type="number"
                        value={violationForm.pointsDeducted}
                        onChange={(e) => setViolationForm({ ...violationForm, pointsDeducted: Number(e.target.value) })}
                        min={1}
                        max={100}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">描述</label>
                      <textarea
                        value={violationForm.description}
                        onChange={(e) => setViolationForm({ ...violationForm, description: e.target.value })}
                        rows={2}
                        placeholder="违规详细描述"
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button onClick={handleSaveViolation} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#2d6a9f] transition-colors">
                      <Save className="w-4 h-4" /> 保存
                    </button>
                    <button onClick={() => setShowViolationForm(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c] transition-colors">
                      取消
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
                {violations.length === 0 ? (
                  <div className="text-center py-12 text-[#5a7a96]">暂无违规记录</div>
                ) : violations.map((item) => (
                  <div key={item.violation.id} className="px-6 py-4 border-b border-[#d1dde8] last:border-0 hover:bg-[#f0f4f8] transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-sm text-[#0f1f2e]">{item.user?.name ?? '未知用户'} <span className="text-[#5a7a96] font-normal">({item.user?.email})</span></div>
                        <div className="text-xs text-[#5a7a96] mt-0.5">{item.violation.type} · {item.violation.description}</div>
                        <div className="text-xs text-[#5a7a96] mt-1">{new Date(item.violation.createdAt).toLocaleDateString('zh-CN')}</div>
                      </div>
                      <span className="bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0">
                        -{item.violation.pointsDeducted} 分
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reservations Tab */}
          {activeTab === 'reservations' && (
            <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
              <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-4 bg-[#f0f4f8] border-b border-[#d1dde8] text-xs font-semibold text-[#5a7a96] uppercase tracking-wide">
                <div className="col-span-2">用户 / 自习室</div>
                <div>座位</div>
                <div>日期</div>
                <div>时段</div>
                <div>状态</div>
              </div>
              {reservations.length === 0 ? (
                <div className="text-center py-12 text-[#5a7a96]">暂无预约记录</div>
              ) : reservations.map((item) => (
                <div key={item.reservation.id} className="grid grid-cols-2 md:grid-cols-6 gap-4 px-6 py-4 border-b border-[#d1dde8] last:border-0 items-center hover:bg-[#f0f4f8] transition-colors">
                  <div className="col-span-2">
                    <div className="font-medium text-sm text-[#0f1f2e]">{item.user?.name ?? '未知用户'}</div>
                    <div className="text-xs text-[#5a7a96]">{item.room?.name ?? '-'}</div>
                  </div>
                  <div className="text-sm text-[#5a7a96]">{item.seat?.seatNumber ?? '-'}</div>
                  <div className="text-sm text-[#0f1f2e]">{item.reservation.reservationDate}</div>
                  <div className="text-sm text-[#0f1f2e]">{item.reservation.startTime}–{item.reservation.endTime}</div>
                  <div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      statusConfig[item.reservation.status]?.className ?? 'bg-gray-100 text-gray-600'
                    }`}>
                      {statusConfig[item.reservation.status]?.label ?? item.reservation.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminView;
