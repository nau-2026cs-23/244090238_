import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../lib/api';
import { toast } from 'sonner';
import { Eye, EyeOff, BookOpen, Loader2 } from 'lucide-react';

const Signup = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated === true) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password || !confirmPassword) {
      setError('请填写所有必填项');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少需要6位字符');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.signup(name, email, password, confirmPassword, studentId || undefined);
      if (res.success && res.data?.token) {
        login(res.data.token);
        toast.success('注册成功', { description: `欢迎加入 StudySpace，${name}！` });
        navigate('/', { replace: true });
      } else {
        setError(res.message || '注册失败，请重试');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#1a3a5c] rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-[#f59e0b]" />
            </div>
            <div className="text-left">
              <div className="text-2xl font-bold text-[#1a3a5c]" style={{ fontFamily: 'Georgia, serif' }}>StudySpace</div>
              <div className="text-xs text-[#5a7a96]">校园自习室预约系统</div>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-[#0f1f2e]">创建账号</h1>
          <p className="text-[#5a7a96] text-sm mt-1">使用学号注册，开始预约自习室</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#d1dde8] p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">姓名 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入真实姓名"
                className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">学号（选填）</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="请输入学号"
                className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">邮箱地址 <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入邮箱"
                className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">密码 <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少6位字符"
                  className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 pr-10 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a7a96] hover:text-[#1a3a5c]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">确认密码 <span className="text-red-500">*</span></label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
                className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
                autoComplete="new-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a3a5c] text-white font-semibold py-3 rounded-xl hover:bg-[#2d6a9f] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2 min-h-[44px] mt-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? '注册中...' : '立即注册'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#5a7a96]">
              已有账号？{' '}
              <Link to="/login" className="text-[#1a3a5c] font-semibold hover:underline">
                立即登录
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-[#5a7a96] mt-6">
          © 2026 StudySpace 校园自习室预约系统
        </p>
      </div>
    </div>
  );
};

export default Signup;
