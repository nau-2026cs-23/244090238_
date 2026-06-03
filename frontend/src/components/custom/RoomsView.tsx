import { useState, useEffect } from 'react';
import { roomsApi, reservationsApi } from '../../lib/api';
import { toast } from 'sonner';
import type { StudyRoom, Seat } from '../../types';
import { Building2, Zap, Eye, Filter, Loader2, CheckCircle, X } from 'lucide-react';

type SeatFilter = 'all' | 'normal' | 'window' | 'power';
type BuildingFilter = 'all' | string;

type ViewType = 'home' | 'rooms' | 'my-reservations' | 'admin';

interface RoomsViewProps {
  setCurrentView: (v: ViewType) => void;
}

const RoomsView = ({ setCurrentView }: RoomsViewProps) => {
  const [rooms, setRooms] = useState<(StudyRoom & { availableSeats: number })[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<(StudyRoom & { availableSeats: number }) | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [buildingFilter, setBuildingFilter] = useState<BuildingFilter>('all');
  const [seatFilter, setSeatFilter] = useState<SeatFilter>('all');
  const [reservationDate, setReservationDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [loading, setLoading] = useState(true);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const res = await roomsApi.getAll();
      if (res.success) setRooms(res.data);
    } catch {
      toast.error('加载自习室失败');
    } finally {
      setLoading(false);
    }
  };

  const loadSeats = async (roomId: string) => {
    setSeatsLoading(true);
    setSelectedSeat(null);
    try {
      const res = await roomsApi.getSeats(roomId);
      if (res.success) setSeats(res.data);
    } catch {
      toast.error('加载座位失败');
    } finally {
      setSeatsLoading(false);
    }
  };

  const handleSelectRoom = (room: StudyRoom & { availableSeats: number }) => {
    setSelectedRoom(room);
    loadSeats(room.id);
    setShowConfirm(false);
  };

  const handleSelectSeat = (seat: Seat) => {
    if (seat.status !== 'available') return;
    setSelectedSeat(seat);
    setShowConfirm(true);
  };

  const handleReserve = async () => {
    if (!selectedRoom || !selectedSeat) return;
    if (!reservationDate || !startTime || !endTime) {
      toast.error('请填写预约日期和时间');
      return;
    }
    if (startTime >= endTime) {
      toast.error('结束时间必须晚于开始时间');
      return;
    }
    setSubmitting(true);
    try {
      const res = await reservationsApi.create({
        seatId: selectedSeat.id,
        roomId: selectedRoom.id,
        reservationDate,
        startTime,
        endTime,
      });
      if (res.success) {
        toast.success('预约成功！', { description: `${selectedRoom.name} · 座位 ${selectedSeat.seatNumber}` });
        setSelectedSeat(null);
        setShowConfirm(false);
        loadSeats(selectedRoom.id);
        loadRooms();
      } else {
        toast.error(res.message || '预约失败');
      }
    } catch {
      toast.error('预约失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const buildings = ['all', ...Array.from(new Set(rooms.map((r) => r.building)))];

  const filteredRooms = rooms.filter((r) => buildingFilter === 'all' || r.building === buildingFilter);

  const filteredSeats = seats.filter((s) => seatFilter === 'all' || s.seatType === seatFilter);

  const getSeatColor = (seat: Seat) => {
    if (selectedSeat?.id === seat.id) return 'bg-[#f59e0b] ring-2 ring-[#1a3a5c] scale-110 text-[#1a3a5c]';
    if (seat.status === 'available') return 'bg-green-500 hover:scale-110 cursor-pointer text-white';
    if (seat.status === 'reserved') return 'bg-red-500 opacity-70 cursor-not-allowed text-white';
    if (seat.status === 'occupied') return 'bg-[#2d6a9f] opacity-70 cursor-not-allowed text-white';
    return 'bg-gray-300 cursor-not-allowed text-gray-500';
  };

  const getSeatBorder = (seat: Seat) => {
    if (seat.seatType === 'power') return 'border-2 border-amber-400';
    if (seat.seatType === 'window') return 'border-2 border-blue-300';
    return '';
  };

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

  // Group seats by row
  const seatsByRow = filteredSeats.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<string, Seat[]>);

  const calcDuration = () => {
    if (!startTime || !endTime) return 0;
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    return Math.max(0, (eh * 60 + em - sh * 60 - sm) / 60);
  };

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[#f59e0b] text-sm font-semibold uppercase tracking-widest mb-2">自习室列表</p>
        <h1 className="text-3xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>选择您的学习空间</h1>
      </div>

      {/* Building Filter */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {buildings.map((b) => (
          <button
            key={b}
            onClick={() => setBuildingFilter(b)}
            className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors ${
              buildingFilter === b
                ? 'bg-[#1a3a5c] text-white'
                : 'border border-[#d1dde8] text-[#5a7a96] hover:border-[#1a3a5c] hover:text-[#1a3a5c]'
            }`}
          >
            {b === 'all' ? '全部' : b}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Room List */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#d1dde8] p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => room.status === 'open' && handleSelectRoom(room)}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    selectedRoom?.id === room.id
                      ? 'border-[#1a3a5c] shadow-lg'
                      : 'border-[#d1dde8] hover:shadow-md'
                  } ${room.status === 'open' ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}`}
                >
                  <div className="relative h-32 overflow-hidden">
                    <img
                      src={room.imageUrl || 'https://images.unsplash.com/photo-1614595908287-d1dbd7d37d4a?w=400&q=80'}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <div className="absolute top-2 right-2">
                      <span className={`${getStatusColor(room.status)} text-white text-xs font-semibold px-2 py-0.5 rounded-full`}>
                        {getStatusLabel(room.status)}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-[#0f1f2e]">{room.name}</h3>
                        <p className="text-[#5a7a96] text-xs mt-0.5">{room.building} · {room.floor} · {room.openTime}–{room.closeTime}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-xl font-bold ${room.availableSeats > 20 ? 'text-green-600' : room.availableSeats > 5 ? 'text-amber-600' : 'text-red-600'}`}>
                          {room.availableSeats}
                        </div>
                        <div className="text-xs text-[#5a7a96]">空闲</div>
                      </div>
                    </div>
                    <div className="w-full bg-[#f0f4f8] rounded-full h-1.5 mt-3">
                      <div
                        className={`h-1.5 rounded-full ${
                          room.availableSeats / room.totalSeats > 0.5 ? 'bg-green-500' :
                          room.availableSeats / room.totalSeats > 0.2 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: room.totalSeats > 0 ? `${((room.totalSeats - room.availableSeats) / room.totalSeats) * 100}%` : '0%' }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Seat Map + Reservation Form */}
        <div className="lg:col-span-3">
          {!selectedRoom ? (
            <div className="bg-white rounded-2xl border border-[#d1dde8] p-12 text-center">
              <Building2 className="w-16 h-16 text-[#d1dde8] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#0f1f2e] mb-2">请选择自习室</h3>
              <p className="text-[#5a7a96] text-sm">点击左侧列表中的自习室查看座位图</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Seat Map */}
              <div className="bg-white rounded-2xl border border-[#d1dde8] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[#f59e0b] text-xs font-semibold uppercase tracking-widest mb-1">座位图</p>
                    <h2 className="text-xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>{selectedRoom.name}</h2>
                  </div>
                  {/* Seat type filter */}
                  <div className="flex items-center gap-1">
                    {(['all', 'normal', 'window', 'power'] as SeatFilter[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setSeatFilter(f)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
                          seatFilter === f ? 'bg-[#1a3a5c] text-white' : 'bg-[#f0f4f8] text-[#5a7a96] hover:bg-[#d1dde8]'
                        }`}
                      >
                        {f === 'all' ? '全部' : f === 'normal' ? '普通' : f === 'window' ? '靠窗' : '电源'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-3 mb-5 p-3 bg-[#f0f4f8] rounded-xl border border-[#d1dde8]">
                  {[
                    { color: 'bg-green-500', label: '空闲' },
                    { color: 'bg-red-500', label: '已预约' },
                    { color: 'bg-[#2d6a9f]', label: '使用中' },
                    { color: 'bg-gray-300', label: '维护中' },
                    { color: 'bg-[#f59e0b]', label: '已选中' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-1.5">
                      <div className={`w-4 h-4 ${item.color} rounded`}></div>
                      <span className="text-xs text-[#5a7a96]">{item.label}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 bg-green-500 rounded border-2 border-amber-400"></div>
                    <span className="text-xs text-[#5a7a96]">电源位</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 bg-green-500 rounded border-2 border-blue-300"></div>
                    <span className="text-xs text-[#5a7a96]">靠窗位</span>
                  </div>
                </div>

                {seatsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-[#1a3a5c]" />
                  </div>
                ) : seats.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-[#5a7a96]">该自习室暂无座位配置</p>
                  </div>
                ) : (
                  <div className="bg-[#f0f4f8] rounded-xl p-4 border border-[#d1dde8]">
                    <div className="text-center text-xs text-[#5a7a96] mb-4 uppercase tracking-widest">— 讲台 / 前方 —</div>
                    <div className="space-y-3">
                      {Object.entries(seatsByRow)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([row, rowSeats]) => (
                          <div key={row}>
                            <div className="text-xs text-[#5a7a96] font-medium mb-1.5">{row} 排</div>
                            <div className="flex flex-wrap gap-2">
                              {rowSeats
                                .sort((a, b) => a.col - b.col)
                                .map((seat) => (
                                  <button
                                    key={seat.id}
                                    onClick={() => handleSelectSeat(seat)}
                                    disabled={seat.status !== 'available'}
                                    title={`${seat.seatNumber} - ${seat.seatType === 'power' ? '电源位' : seat.seatType === 'window' ? '靠窗位' : '普通座位'}`}
                                    className={`w-10 h-10 rounded-lg text-xs font-bold transition-all duration-150 shadow-sm ${getSeatColor(seat)} ${getSeatBorder(seat)}`}
                                  >
                                    {seat.seatNumber.replace(row, '')}
                                  </button>
                                ))}
                            </div>
                          </div>
                        ))}
                    </div>
                    <div className="text-center text-xs text-[#5a7a96] mt-4 uppercase tracking-widest">— 后方 / 出口 —</div>
                  </div>
                )}
              </div>

              {/* Reservation Form */}
              {showConfirm && selectedSeat && (
                <div className="bg-[#f0f4f8] rounded-2xl border border-[#d1dde8] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-[#0f1f2e]" style={{ fontFamily: 'Georgia, serif' }}>确认预约</h3>
                    <button onClick={() => { setShowConfirm(false); setSelectedSeat(null); }} className="text-[#5a7a96] hover:text-[#0f1f2e]">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-[#5a7a96] text-sm mb-5">
                    已选座位：<span className="font-semibold text-[#f59e0b]">{selectedSeat.seatNumber} · {selectedSeat.seatType === 'power' ? '电源位' : selectedSeat.seatType === 'window' ? '靠窗位' : '普通座位'}</span>
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">预约日期</label>
                      <input
                        type="date"
                        value={reservationDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setReservationDate(e.target.value)}
                        className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">开始时间</label>
                        <input
                          type="time"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">结束时间</label>
                        <input
                          type="time"
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="w-full border border-[#d1dde8] bg-white rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mt-5 p-4 bg-white rounded-xl border border-[#d1dde8]">
                    <div className="text-xs font-semibold text-[#5a7a96] uppercase tracking-wide mb-3">预约摘要</div>
                    <div className="space-y-2">
                      {[
                        { label: '自习室', value: selectedRoom.name },
                        { label: '座位', value: `${selectedSeat.seatNumber} ${selectedSeat.seatType === 'power' ? '电源位' : selectedSeat.seatType === 'window' ? '靠窗位' : '普通座位'}` },
                        { label: '日期', value: reservationDate },
                        { label: '时段', value: `${startTime} – ${endTime}` },
                        { label: '时长', value: `${calcDuration()} 小时` },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between text-sm">
                          <span className="text-[#5a7a96]">{item.label}</span>
                          <span className="font-medium text-[#0f1f2e]">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleReserve}
                    disabled={submitting}
                    className="w-full mt-5 bg-[#1a3a5c] text-white font-semibold py-3.5 rounded-xl hover:bg-[#2d6a9f] transition-all duration-200 hover:-translate-y-0.5 shadow-md disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? '预约中...' : '确认预约'}
                  </button>
                  <p className="text-center text-xs text-[#5a7a96] mt-3">预约后请按时签到，爽约将扣除信用积分</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomsView;
