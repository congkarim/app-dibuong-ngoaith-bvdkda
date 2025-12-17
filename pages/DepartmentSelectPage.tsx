
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Department } from '../types';
import { Scalpel, Activity, Stethoscope, Pill, CheckCircle, ChevronRight, LogOut, Shield } from '../components/Icons';

const DepartmentSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    // Load user info from localStorage
    const userStr = localStorage.getItem('user_info');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const userData = JSON.parse(userStr);
    setUser(userData);
    
    // Nếu user đã có default, pre-select
    if (userData.defaultDepartmentId) {
      setSelectedDeptId(userData.defaultDepartmentId);
      setIsDefault(true);
    }
  }, [navigate]);

  const handleSelect = (deptId: string) => {
    setSelectedDeptId(deptId);
  };

  const handleConfirm = () => {
    if (!selectedDeptId || !user) return;

    // 1. Lưu khoa hiện tại vào LocalStorage để các trang khác dùng
    const selectedDept = user.availableDepartments.find(d => d.id === selectedDeptId);
    if (selectedDept) {
      localStorage.setItem('current_department', JSON.stringify(selectedDept));
    }

    // 2. Nếu chọn làm mặc định, cập nhật user info (Giả lập gọi API update user)
    if (isDefault) {
      const updatedUser = { ...user, defaultDepartmentId: selectedDeptId };
      localStorage.setItem('user_info', JSON.stringify(updatedUser));
      // TODO: Call API to persist this setting on server
    }

    navigate('/patients');
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Helper to render icon
  const renderIcon = (iconName?: string) => {
    switch(iconName) {
      case 'scalpel': return <Scalpel size={24} />;
      case 'activity': return <Activity size={24} />;
      case 'stethoscope': return <Stethoscope size={24} />;
      case 'pill': return <Pill size={24} />;
      default: return <Shield size={24} />;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
           <h1 className="text-2xl font-bold text-gray-800 mb-2">Xin chào, {user.fullName}</h1>
           <p className="text-gray-500">Vui lòng chọn Khoa/Phòng làm việc để tiếp tục</p>
        </div>

        {/* List */}
        <div className="space-y-3 mb-6">
          {user.availableDepartments.map((dept: Department) => {
            const isSelected = selectedDeptId === dept.id;
            return (
              <div 
                key={dept.id}
                onClick={() => handleSelect(dept.id)}
                className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                  isSelected 
                  ? 'bg-green-50 border-primary shadow-md' 
                  : 'bg-white border-transparent shadow-sm hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'}`}>
                    {renderIcon(dept.icon)}
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg ${isSelected ? 'text-primary' : 'text-gray-700'}`}>{dept.name}</h3>
                    <p className={`text-sm ${isSelected ? 'text-green-600' : 'text-gray-400'}`}>{dept.code}</p>
                  </div>
                </div>
                
                {isSelected && (
                  <div className="text-primary animate-fade-in">
                    <CheckCircle size={28} fill="currentColor" className="text-primary" stroke="white" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Options */}
        {selectedDeptId && (
          <div className="flex items-center justify-center mb-6 animate-fade-in">
             <label className="flex items-center gap-2 cursor-pointer select-none text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm">
                <input 
                  type="checkbox" 
                  checked={isDefault} 
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-5 h-5 rounded text-primary focus:ring-primary border-gray-300" 
                />
                <span className="font-medium text-sm">Đặt làm mặc định cho lần sau</span>
             </label>
          </div>
        )}

        {/* Action Buttons */}
        <button 
          onClick={handleConfirm}
          disabled={!selectedDeptId}
          className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-md flex items-center justify-center gap-2 transition-all ${
            selectedDeptId 
            ? 'bg-primary hover:bg-green-700 active:scale-95' 
            : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
           Tiếp tục <ChevronRight size={20} />
        </button>

        <button 
          onClick={handleLogout}
          className="w-full mt-4 py-3 text-gray-400 font-medium hover:text-red-500 transition flex items-center justify-center gap-2"
        >
          <LogOut size={18} /> Đăng xuất
        </button>

      </div>
    </div>
  );
};

export default DepartmentSelectPage;
