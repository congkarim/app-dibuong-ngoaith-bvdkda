
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, User, LogOut, Shield, Smartphone, 
  Mail, MapPin, Calendar, Settings, Camera, Stethoscope,
  ArrowRightLeft, CheckCircle
} from '../components/Icons';
import { User as UserType, Department } from '../types';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  
  // State for user and departments
  const [user, setUser] = useState<UserType | null>(null);
  const [currentDept, setCurrentDept] = useState<Department | null>(null);

  useEffect(() => {
    // Load User info
    const userStr = localStorage.getItem('user_info');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
    // Load Current Dept
    const deptStr = localStorage.getItem('current_department');
    if (deptStr) {
      setCurrentDept(JSON.parse(deptStr));
    }
  }, []);

  const handleLogout = () => {
    // In a real app, clear tokens/session here
    localStorage.clear();
    navigate('/login');
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSwitchDepartment = () => {
    navigate('/select-department');
  };

  const handleSetDefaultDepartment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !currentDept) return;
    
    // Toggle Default
    const isChecked = e.target.checked;
    const newDefaultId = isChecked ? currentDept.id : undefined;

    const updatedUser = { ...user, defaultDepartmentId: newDefaultId };
    setUser(updatedUser);
    localStorage.setItem('user_info', JSON.stringify(updatedUser));
    
    // In real app, call API to save setting
    // api.updateUser(updatedUser);
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <div className="bg-primary text-white p-4 sticky top-0 z-30 shadow-md flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="font-bold text-lg">Thông tin tài khoản</h1>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-green-50 to-white z-0"></div>
          
          <div className="relative z-10 mb-4 group cursor-pointer" onClick={handleAvatarClick}>
            <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 border-white shadow-lg overflow-hidden ${!avatar ? 'bg-green-100 text-primary' : 'bg-gray-100'}`}>
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} />
              )}
            </div>
            {/* Camera Overlay */}
            <div className="absolute bottom-0 right-0 bg-gray-900 text-white p-2 rounded-full border-2 border-white shadow-sm hover:bg-primary transition-colors">
              <Camera size={14} />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div className="relative z-10">
            <h2 className="text-xl font-bold text-gray-800">{user?.fullName || '---'}</h2>
            <span className="bg-blue-50 text-secondary px-3 py-1 rounded-full text-xs font-bold mt-2 inline-block">
              {user?.role === 'Doctor' ? 'Bác sĩ điều trị' : 'Điều dưỡng'}
            </span>
          </div>
        </div>

        {/* Current Department Context */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-100">
           <div className="flex justify-between items-start mb-2">
              <span className="text-xs text-gray-500 font-bold uppercase">Khoa làm việc hiện tại</span>
              {currentDept?.id === user?.defaultDepartmentId && (
                 <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                    <CheckCircle size={10} /> Mặc định
                 </span>
              )}
           </div>
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-primary">
                 <Stethoscope size={20} />
              </div>
              <div className="flex-1">
                 <h3 className="font-bold text-gray-800">{currentDept?.name || 'Chưa chọn'}</h3>
                 <p className="text-xs text-gray-500">{currentDept?.code || '---'}</p>
              </div>
              <button 
                 onClick={handleSwitchDepartment}
                 className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg text-sm font-bold border border-gray-200 hover:bg-white hover:border-primary hover:text-primary transition flex items-center gap-1"
              >
                 <ArrowRightLeft size={16} /> Chuyển
              </button>
           </div>
           
           {/* Set Default Toggle */}
           {currentDept && (
             <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-sm text-gray-600">Đặt khoa này làm mặc định khi đăng nhập</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={user?.defaultDepartmentId === currentDept.id}
                    onChange={handleSetDefaultDepartment}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
             </div>
           )}
        </div>

        {/* Details */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-1">
          <InfoRow icon={<Shield size={18} />} label="Mã nhân viên" value={user?.id || '---'} />
          <InfoRow icon={<User size={18} />} label="Tuổi" value="38" />
          <InfoRow icon={<MapPin size={18} />} label="Địa chỉ" value="Uy Nỗ, Đông Anh, Hà Nội" />
          <InfoRow icon={<Smartphone size={18} />} label="Số điện thoại" value="0988 xxx xxx" />
          <InfoRow icon={<Mail size={18} />} label="Email" value="hung.nv@benhvien.donganh.vn" />
          <InfoRow icon={<Calendar size={18} />} label="Ngày tham gia" value="15/10/2018" />
        </div>

        {/* Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
           <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition group">
              <div className="flex items-center gap-3 text-gray-700 font-medium group-hover:text-primary transition-colors">
                 <Settings size={20} /> Cài đặt ứng dụng
              </div>
              <ChevronLeft size={16} className="rotate-180 text-gray-400 group-hover:text-primary transition-colors" />
           </button>
        </div>

        {/* Logout */}
        <button 
          onClick={handleLogout}
          className="w-full bg-white border border-red-100 text-red-600 font-bold py-4 rounded-xl shadow-sm hover:bg-red-50 transition flex items-center justify-center gap-2 mt-6"
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
        
        <p className="text-center text-xs text-gray-400 mt-4 pb-6">
          BVĐK Đông Anh - Đi Buồng v2.2.0<br/>
          Last login: 08:00 21/05/2024
        </p>
      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center py-3 border-b border-gray-50 last:border-0">
    <div className="text-gray-400 w-10 flex justify-center">{icon}</div>
    <div className="flex-1">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  </div>
);

export default ProfilePage;
