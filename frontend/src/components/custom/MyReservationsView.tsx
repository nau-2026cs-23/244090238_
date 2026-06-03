import { useState, useEffect } from 'react';
import { reservationsApi, violationsApi } from '../../lib/api';
import { toast } from 'sonner';
import type { ReservationWithDetails, Violation } from '../../types';
import { Calendar, Shield, AlertTriangle, CheckCircle, Clock, Loader2, QrCode, X } from 'lucide-react';

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: '待签到', className: 'bg-amber-100 text-amber-700' },
  checked_in: { label: '已签到', className: 'bg-blue-100 text-blue-700' },
  completed: { label: '已完成', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-600' },
  violated: { label: '违约', className: 'bg-red-100 text-red-700' },
};

const MyReservationsView = () => {
  const [reservations, setReservations] = useState<ReservationWithDetails[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'reservations' | 'violations'>('reservations');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<{ name: string; creditScore: number; email: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resRes, violRes] = await Promise.all([
        reservationsApi.getMy(),
        violationsApi.getMy(),
      ]);
      if (resRes.success) setReservations(resRes.data);
      if (violRes.success) setViolations(violRes.data);

      // Get user info
      const token = localStorage.getItem('token');
      if (token) {
        const meRes = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const meData = await meRes.json();
        if (meData.success) {
          setUserInfo({
            name: meData.data.user.name,
            creditScore: meData.data.user.creditScore ?? 100,
            email: meData.data.user.email,
          });
        }
      }
    } catch {
      toast.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    setActionLoading(id + '-cancel');
    try {
      const res = await reservationsApi.cancel(id);
      if (res.success) {
        toast.success('预约已取消');
        loadData();
      } else {
        toast.error(res.message || '取消失败');
      }
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckIn = async (id: string) => {
    setActionLoading(id + '-checkin');
    try {
      const res = await reservationsApi.checkIn(id);
      if (res.success) {
        toast.success('签到成功！', { description: '祝您学习愉快！' });
        loadData();
      } else {
        toast.error(res.message || '签到失败');
      }
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCheckOut = async (id: string) => {
    setActionLoading(id + '-checkout');
    try {
      const res = await reservationsApi.checkOut(id);
      if (res.success) {
        toast.success('签退成功！', { description: '感谢您的使用！' });
        loadData();
      } else {
        toast.error(res.message || '签退失败');
      }
    } catch {
      toast.error('操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  const monthReservations = reservations.filter((r) => {
    const d = new Date(r.reservation.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[#f59e0b] text-sm font-semibold uppercase tracking-widest mb-2">个人中心</p>
        <h1 className="text-3xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>我的预约记录</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-[#d1dde8] p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#1a3a5c] rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1a3a5c]" style={{ fontFamily: 'Georgia, serif' }}>
              {userInfo?.creditScore ?? 100}
            </div>
            <div className="text-sm text-[#5a7a96]">信用积分</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#d1dde8] p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Calendar className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#1a3a5c]" style={{ fontFamily: 'Georgia, serif' }}>{monthReservations}</div>
            <div className="text-sm text-[#5a7a96]">本月预约次数</div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#d1dde8] p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600" style={{ fontFamily: 'Georgia, serif' }}>{violations.length}</div>
            <div className="text-sm text-[#5a7a96]">违规记录</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('reservations')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'reservations' ? 'bg-[#1a3a5c] text-white' : 'bg-white border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c]'
          }`}
        >
          预约记录
        </button>
        <button
          onClick={() => setActiveTab('violations')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'violations' ? 'bg-[#1a3a5c] text-white' : 'bg-white border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c]'
          }`}
        >
          违规记录
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#1a3a5c]" />
        </div>
      ) : activeTab === 'reservations' ? (
        <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
          {/* Table Header - Desktop */}
          <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-4 bg-[#f0f4f8] border-b border-[#d1dde8] text-xs font-semibold text-[#5a7a96] uppercase tracking-wide">
            <div className="col-span-2">自习室 / 座位</div>
            <div>日期</div>
            <div>时段</div>
            <div>状态</div>
            <div>操作</div>
          </div>

          {reservations.length === 0 ? (
            <div className="text-center py-16">
              <Calendar className="w-12 h-12 text-[#d1dde8] mx-auto mb-3" />
              <p className="text-[#5a7a96]">暂无预约记录</p>
            </div>
          ) : (
            reservations.map((item) => (
              <div
                key={item.reservation.id}
                className="grid grid-cols-2 md:grid-cols-6 gap-4 px-6 py-4 border-b border-[#d1dde8] last:border-0 items-center hover:bg-[#f0f4f8] transition-colors"
              >
                <div className="col-span-2">
                  <div className="font-medium text-sm text-[#0f1f2e]">{item.room?.name ?? '未知自习室'}</div>
                  <div className="text-xs text-[#5a7a96] mt-0.5">
                    座位 {item.seat?.seatNumber ?? '-'} · {item.seat?.seatType === 'power' ? '电源位' : item.seat?.seatType === 'window' ? '靠窗位' : '普通座位'}
                  </div>
                </div>
                <div className="text-sm text-[#0f1f2e]">
                  {item.reservation.reservationDate}
                </div>
                <div className="text-sm text-[#0f1f2e]">
                  {item.reservation.startTime}–{item.reservation.endTime}
                </div>
                <div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    statusConfig[item.reservation.status]?.className ?? 'bg-gray-100 text-gray-600'
                  }`}>
                    {statusConfig[item.reservation.status]?.label ?? item.reservation.status}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {item.reservation.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleCheckIn(item.reservation.id)}
                        disabled={actionLoading === item.reservation.id + '-checkin'}
                        className="text-xs text-[#2d6a9f] font-medium hover:underline disabled:opacity-50 flex items-center gap-1"
                      >
                        {actionLoading === item.reservation.id + '-checkin' ? <Loader2 className="w-3 h-3 animate-spin" /> : <QrCode className="w-3 h-3" />}
                        签到
                      </button>
                      <button
                        onClick={() => handleCancel(item.reservation.id)}
                        disabled={actionLoading === item.reservation.id + '-cancel'}
                        className="text-xs text-red-600 font-medium hover:underline disabled:opacity-50 flex items-center gap-1"
                      >
                        {actionLoading === item.reservation.id + '-cancel' ? <Loader2 className="w-3 h-3 animate-spin" /> : <X className="w-3 h-3" />}
                        取消
                      </button>
                    </>
                  )}
                  {item.reservation.status === 'checked_in' && (
                    <button
                      onClick={() => handleCheckOut(item.reservation.id)}
                      disabled={actionLoading === item.reservation.id + '-checkout'}
                      className="text-xs text-green-600 font-medium hover:underline disabled:opacity-50 flex items-center gap-1"
                    >
                      {actionLoading === item.reservation.id + '-checkout' ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                      签退
                    </button>
                  )}
                  {(item.reservation.status === 'completed' || item.reservation.status === 'cancelled' || item.reservation.status === 'violated') && (
                    <span className="text-xs text-[#5a7a96]">已完成</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#d1dde8] overflow-hidden">
          {violations.length === 0 ? (
            <div className="text-center py-16">
              <Shield className="w-12 h-12 text-green-200 mx-auto mb-3" />
              <p className="text-[#5a7a96]">暂无违规记录，请保持良好使用习惯</p>
            </div>
          ) : (
            violations.map((v) => (
              <div key={v.id} className="px-6 py-4 border-b border-[#d1dde8] last:border-0 hover:bg-[#f0f4f8] transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-sm text-[#0f1f2e]">{v.type}</div>
                    <div className="text-xs text-[#5a7a96] mt-0.5">{v.description}</div>
                    <div className="text-xs text-[#5a7a96] mt-1">{new Date(v.createdAt).toLocaleDateString('zh-CN')}</div>
                  </div>
                  <span className="bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0">
                    -{v.pointsDeducted} 分
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MyReservationsView;
