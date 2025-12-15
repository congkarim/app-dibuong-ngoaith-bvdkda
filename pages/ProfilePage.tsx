import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, User, LogOut, Shield, Smartphone, 
  Mail, MapPin, Calendar, Settings, Camera, Stethoscope
} from '../components/Icons';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<string | null>(null);

  const handleLogout = () => {
    // In a real app, clear tokens/session here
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
            <h2 className="text-xl font-bold text-gray-800">ThS.BS Nguyễn Văn Hùng</h2>
            <span className="bg-blue-50 text-secondary px-3 py-1 rounded-full text-xs font-bold mt-2 inline-block">
              Bác sĩ điều trị
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-1">
          <InfoRow icon={<Shield size={18} />} label="Mã nhân viên" value="BS.0892" />
          <InfoRow icon={<User size={18} />} label="Tuổi" value="38" />
          <InfoRow icon={<MapPin size={18} />} label="Địa chỉ" value="Uy Nỗ, Đông Anh, Hà Nội" />
          <InfoRow icon={<Stethoscope size={18} />} label="Khoa / Phòng" value="Khoa Ngoại Tổng Hợp" />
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
          BVĐK Đông Anh - Đi Buồng v2.1.0<br/>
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