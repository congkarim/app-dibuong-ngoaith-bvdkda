
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from '../components/Icons';
import { api } from '../services/api';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('bs.hung');
  const [password, setPassword] = useState('password');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Gọi API Gateway để lấy Token
      const data = await api.login(username, password);
      
      // Lưu Token và thông tin User
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user_info', JSON.stringify(data.user));
      
      console.log('Login success:', data.user.fullName);

      // --- LOGIC CHỌN KHOA ---
      // Nếu User đã có khoa mặc định -> Vào thẳng danh sách
      if (data.user.defaultDepartmentId) {
        // Tìm department object tương ứng để lưu vào session hiện tại
        const defaultDept = data.user.availableDepartments.find(d => d.id === data.user.defaultDepartmentId);
        if (defaultDept) {
          localStorage.setItem('current_department', JSON.stringify(defaultDept));
          navigate('/patients');
          return;
        }
      }

      // Nếu User có nhiều khoa và chưa set mặc định -> Chuyển hướng sang trang chọn khoa
      if (data.user.availableDepartments && data.user.availableDepartments.length > 0) {
        // Nếu chỉ có 1 khoa -> Tự động chọn luôn
        if (data.user.availableDepartments.length === 1) {
          localStorage.setItem('current_department', JSON.stringify(data.user.availableDepartments[0]));
          navigate('/patients');
        } else {
          // Nhiều khoa -> Trang chọn khoa
          navigate('/select-department');
        }
      } else {
        // Fallback: Không có khoa nào (Admin?) -> Vào list (hoặc trang lỗi)
        navigate('/patients');
      }

    } catch (err: any) {
      setError(err.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4 text-white shadow-lg">
            <Activity size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 text-center uppercase">BVĐK Đông Anh</h1>
          <p className="text-gray-500 font-medium mt-1">Hệ thống Đi Buồng Thông Minh</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 text-center">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tài khoản</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              placeholder="Nhập tài khoản HIS"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              placeholder="••••••"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-3.5 rounded-lg text-white font-semibold text-lg shadow-md transition transform active:scale-95 ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-green-700'}`}
          >
            {loading ? 'Đang xác thực...' : 'ĐĂNG NHẬP'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">Phiên bản 2.2.0 (Gateway) • Hỗ trợ: 1900 xxxx</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
