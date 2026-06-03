import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../lib/api';
import { toast } from 'sonner';
import { Eye, EyeOff, BookOpen, Loader2 } from 'lucide-react';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    if (!email || !password) {
      setError('请填写邮箱和密码');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      if (res.success && res.data?.token) {
        login(res.data.token);
        toast.success('登录成功', { description: `欢迎回来，${res.data.user?.name || ''}` });
        navigate('/', { replace: true });
      } else {
        setError(res.message || '邮箱或密码错误');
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
          <h1 className="text-2xl font-bold text-[#0f1f2e]">欢迎回来</h1>
          <p className="text-[#5a7a96] text-sm mt-1">登录您的账号以预约自习室</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#d1dde8] p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">邮箱地址</label>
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
              <label className="block text-sm font-medium text-[#0f1f2e] mb-1.5">密码</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full border border-[#d1dde8] rounded-xl px-4 py-2.5 pr-10 text-sm text-[#0f1f2e] focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent transition-all bg-[#f0f4f8]"
                  autoComplete="current-password"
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
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a3a5c] text-white font-semibold py-3 rounded-xl hover:bg-[#2d6a9f] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-2 min-h-[44px]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
            <div className="font-semibold mb-1">🎯 演示模式 - 可直接填写任意账号</div>
            <div>管理员：邮箱含 <b>admin</b>，如 <code>admin@demo.com</code>（任意密码）</div>
            <div>普通学生：任意邮箱 + 任意密码</div>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-[#5a7a96]">
              还没有账号？{' '}
              <Link to="/signup" className="text-[#1a3a5c] font-semibold hover:underline">
                立即注册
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

export default Login;
