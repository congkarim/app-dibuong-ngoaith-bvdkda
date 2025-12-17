
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, User, Menu, Bed, MoreVertical, 
  ArrowRightLeft, X, CheckCircle, UserPlus, UserCheck
} from '../components/Icons';
import { ROOM_OPTIONS } from '../constants'; // Removed MOCK_PATIENTS import
import { Patient, Department } from '../types';
import { db } from '../utils/db';

type FilterType = 'MyPatients' | 'New' | 'PostOp' | 'DischargePending' | 'All';

const PatientListPage: React.FC = () => {
  const navigate = useNavigate();
  // Init with empty array, load from DB
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('MyPatients');
  const [roomFilter, setRoomFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Department State
  const [currentDept, setCurrentDept] = useState<Department | null>(null);

  // Edit Room Modal State
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [newRoom, setNewRoom] = useState('');
  const [newBed, setNewBed] = useState('');

  // Simulated Current Logged In User
  const CURRENT_USER_NAME = 'BS.CKII Nguyễn Văn Hùng';

  // Load data from IDB & Department from LS
  const loadPatients = async () => {
    try {
      const data = await db.getAllPatients();
      setPatients(data);
    } catch (e) {
      console.error("Failed to load patients form DB", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Get Department Info
    const deptStr = localStorage.getItem('current_department');
    if (deptStr) {
      setCurrentDept(JSON.parse(deptStr));
    } else {
      // Fallback if no department selected (should theoretically redirect to select)
      navigate('/select-department');
    }

    // 2. Initial load
    loadPatients();

    // 3. Listen for sync updates
    const handleSync = () => {
      console.log('UI received sync event, reloading...');
      loadPatients();
    };
    window.addEventListener('data-synced', handleSync);
    return () => window.removeEventListener('data-synced', handleSync);
  }, [navigate]);

  const filteredPatients = patients.filter(p => {
    // DEPARTMENT FILTER
    if (currentDept && p.departmentId && p.departmentId !== currentDept.id) {
       return false;
    }

    // Search Filter
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      p.name.toLowerCase().includes(term) || 
      p.bed.includes(searchTerm) ||
      p.diagnosis.toLowerCase().includes(term);
      
    if (!matchesSearch) return false;

    // Room Filter
    if (roomFilter !== 'All' && p.room !== roomFilter) return false;

    // Status Filter
    switch (filter) {
      case 'New': return p.status === 'New';
      case 'PostOp': return p.status === 'PostOp';
      case 'DischargePending': return p.status === 'DischargePending';
      case 'MyPatients': return true; // Simulator: Show all as "mine"
      case 'All': return true;
      default: return true;
    }
  });

  const handleOpenEdit = (patient: Patient, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPatient(patient);
    setNewRoom(patient.room);
    setNewBed(patient.bed);
  };

  const handleAssignMe = async (patient: Patient, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Optimistic UI update
    const updatedPatients = patients.map(p => {
      if (p.id === patient.id) {
        const currentDocs = p.attendingDoctors || [];
        const newDocs = [CURRENT_USER_NAME, ...currentDocs.filter(d => d !== CURRENT_USER_NAME)];
        return { ...p, attendingDoctors: newDocs };
      }
      return p;
    });
    setPatients(updatedPatients);

    // Save to DB
    const updatedPatient = updatedPatients.find(p => p.id === patient.id);
    if (updatedPatient) {
      await db.updatePatient(updatedPatient);
    }
  };

  const handleSaveRoom = async () => {
    if (editingPatient) {
      const updatedPatients = patients.map(p => 
        p.id === editingPatient.id ? { ...p, room: newRoom, bed: newBed } : p
      );
      setPatients(updatedPatients);
      setEditingPatient(null);

      // Save to DB
      const updatedPatient = updatedPatients.find(p => p.id === editingPatient.id);
      if (updatedPatient) {
        await db.updatePatient(updatedPatient);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-primary font-bold animate-pulse">Đang tải dữ liệu...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Sticky Header */}
      <header className="bg-primary text-white p-4 sticky top-0 z-30 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
             <button 
               onClick={() => navigate('/profile')} 
               className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition border-2 border-transparent hover:border-green-300"
             >
               <User size={20} />
             </button>
             <div onClick={() => navigate('/profile')} className="cursor-pointer">
               {/* Display Current Department Name */}
               <h1 className="font-bold text-lg leading-tight">{currentDept ? currentDept.name : 'Khoa Ngoại TH'}</h1>
               <span className="text-xs text-green-100 opacity-90 flex items-center gap-1">
                  BS. Hùng
               </span>
             </div>
          </div>
          <button onClick={() => navigate('/profile')} className="p-2 rounded-full hover:bg-white/10 transition">
             <Menu size={24} className="opacity-80" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm tên, bệnh, số giường..." 
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-gray-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* Filters Section */}
      <div className="bg-white border-b sticky top-[128px] z-20 shadow-sm">
        {/* Room Select Row */}
        <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-3">
           <span className="text-xs font-bold text-gray-500 uppercase">Lọc theo phòng:</span>
           <select 
             value={roomFilter}
             onChange={(e) => setRoomFilter(e.target.value)}
             className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-primary focus:border-primary block p-1.5 font-medium outline-none"
           >
             <option value="All">Tất cả</option>
             {ROOM_OPTIONS.map(room => (
               <option key={room} value={room}>{room}</option>
             ))}
           </select>
        </div>

        {/* Status Chips Row */}
        <div className="px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar">
          <FilterChip label="Của tôi" active={filter === 'MyPatients'} onClick={() => setFilter('MyPatients')} />
          <FilterChip label="BN Mới" active={filter === 'New'} onClick={() => setFilter('New')} />
          <FilterChip label="Đã mổ" active={filter === 'PostOp'} onClick={() => setFilter('PostOp')} />
          <FilterChip label="Chờ ra viện" active={filter === 'DischargePending'} onClick={() => setFilter('DischargePending')} />
          <FilterChip label="Toàn bộ" active={filter === 'All'} onClick={() => setFilter('All')} />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 p-4 space-y-3 pb-20">
        <div className="text-sm text-gray-500 font-medium mb-2 flex justify-between items-center">
           <span>Danh sách bệnh nhân ({filteredPatients.length})</span>
           {roomFilter !== 'All' && <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-xs">Phòng {roomFilter}</span>}
        </div>
        
        {filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <PatientCard 
              key={patient.id} 
              patient={patient} 
              onClick={() => navigate(`/patients/${patient.id}`)} 
              onEdit={(e) => handleOpenEdit(patient, e)}
              onAssign={(e) => handleAssignMe(patient, e)}
              currentDoctorName={CURRENT_USER_NAME}
            />
          ))
        ) : (
           <div className="text-center py-10 text-gray-400">
             <p>Không tìm thấy bệnh nhân nào.</p>
             {/* Hint for demo purposes if list is empty */}
             {patients.length > 0 && (
                <p className="text-xs text-gray-300 mt-2">
                   (Bệnh nhân thuộc khoa khác đã bị ẩn)
                </p>
             )}
           </div>
        )}
      </div>

      {/* Change Room Modal */}
      {editingPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
           <div className="bg-white w-full max-w-sm rounded-xl shadow-xl overflow-hidden animate-fade-in-up">
              <div className="bg-primary text-white p-4 flex justify-between items-center">
                 <h3 className="font-bold text-lg">Đổi Phòng / Giường</h3>
                 <button onClick={() => setEditingPatient(null)} className="p-1 hover:bg-white/20 rounded-full">
                    <X size={20} />
                 </button>
              </div>
              
              <div className="p-6 space-y-4">
                 <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                    <span className="text-xs text-gray-500 uppercase block mb-1">Bệnh nhân</span>
                    <span className="font-bold text-gray-800 text-lg">{editingPatient.name}</span>
                    <div className="flex gap-2 text-sm text-gray-500 mt-1">
                       <span>Hiện tại:</span>
                       <span className="font-semibold text-gray-700">Phòng {editingPatient.room} - Giường {editingPatient.bed}</span>
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Phòng Mới</label>
                    <div className="grid grid-cols-4 gap-2">
                       {ROOM_OPTIONS.map(room => (
                          <button
                            key={room}
                            onClick={() => setNewRoom(room)}
                            className={`py-2 rounded-lg text-sm font-bold border transition ${
                               newRoom === room ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                            }`}
                          >
                             {room}
                          </button>
                       ))}
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nhập Số Giường Mới</label>
                    <input 
                      type="text"
                      value={newBed}
                      onChange={(e) => setNewBed(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-bold text-gray-800"
                      placeholder="VD: 05, 12..."
                    />
                 </div>

                 <button 
                   onClick={handleSaveRoom}
                   className="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-md hover:bg-green-700 active:scale-95 transition mt-4 flex items-center justify-center gap-2"
                 >
                    <CheckCircle size={18} /> Lưu thay đổi
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const FilterChip = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
      active ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`}
  >
    {label}
  </button>
);

interface PatientCardProps {
  patient: Patient;
  onClick: () => void;
  onEdit: (e: React.MouseEvent) => void;
  onAssign: (e: React.MouseEvent) => void;
  currentDoctorName: string;
}

const PatientCard: React.FC<PatientCardProps> = ({ patient, onClick, onEdit, onAssign, currentDoctorName }) => {
  const isCritical = patient.status === 'Critical';
  const isPostOp = patient.status === 'PostOp';
  const isNew = patient.status === 'New';
  const isDischarge = patient.status === 'DischargePending';
  
  // Check if I am the attending doctor
  const isMyPatient = patient.attendingDoctors && patient.attendingDoctors[0] === currentDoctorName;

  // Toggle state for menu (local to card)
  const [showMenu, setShowMenu] = useState(false);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleChangeRoomClick = (e: React.MouseEvent) => {
    setShowMenu(false);
    onEdit(e);
  };

  const handleAssignClick = (e: React.MouseEvent) => {
    setShowMenu(false);
    onAssign(e);
  };

  let statusColor = 'bg-primary';
  if (isCritical) statusColor = 'bg-danger';
  if (isPostOp) statusColor = 'bg-warning';
  if (isDischarge) statusColor = 'bg-purple-500';
  if (isNew) statusColor = 'bg-blue-500';

  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 active:scale-[0.99] transition transform duration-150 relative overflow-visible`}
    >
      {/* Status Strip */}
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${statusColor} rounded-l-xl`}></div>

      <div className="pl-3 relative">
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-baseline gap-2">
            <h3 className="font-bold text-gray-800 text-lg">{patient.name}</h3>
            <span className="text-sm text-gray-500">{patient.age}T - {patient.gender}</span>
          </div>
          
          {/* Room Badge + Utility Button */}
          <div className="flex items-center gap-1">
             <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-xs font-bold text-gray-700">
                <Bed size={14} /> {patient.room} - {patient.bed}
             </div>
             
             {/* Utility Button */}
             <div className="relative">
                <button 
                  onClick={handleMenuClick}
                  className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
                >
                   <MoreVertical size={18} />
                </button>

                {/* Dropdown Menu */}
                {showMenu && (
                   <div className="absolute right-0 top-8 bg-white shadow-xl rounded-lg border border-gray-100 z-10 w-48 overflow-hidden animate-fade-in">
                      <button 
                        onClick={handleChangeRoomClick}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"
                      >
                         <ArrowRightLeft size={16} className="text-blue-600" />
                         Đổi phòng
                      </button>
                      <button 
                        onClick={handleAssignClick}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium border-t border-gray-50"
                      >
                         <UserPlus size={16} className="text-primary" />
                         {isMyPatient ? 'Đã phụ trách' : 'Chọn tôi điều trị'}
                      </button>
                   </div>
                )}
             </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm line-clamp-1 mb-3 pr-6">{patient.diagnosis}</p>

        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {patient.tags.map((tag, idx) => {
              // Simple heuristic to color tags based on content
              let tagStyle = 'bg-blue-50 text-blue-700';
              if (tag === 'Nặng' || tag === 'Theo dõi sát') tagStyle = 'bg-red-100 text-red-700';
              if (tag === 'Chờ ra viện') tagStyle = 'bg-purple-100 text-purple-700';
              if (tag === 'Sau mổ' || tag.startsWith('POD')) tagStyle = 'bg-yellow-100 text-yellow-800';
              
              return (
                <span key={idx} className={`text-xs px-2 py-0.5 rounded font-medium ${tagStyle}`}>
                  {tag}
                </span>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            {isMyPatient && <UserCheck size={14} className="text-primary" />}
            <div className="text-xs text-gray-400">
              {patient.code}
            </div>
          </div>
        </div>
      </div>
      
      {/* Click outside handler overlay for menu */}
      {showMenu && (
         <div 
           className="fixed inset-0 z-0" 
           onClick={(e) => { e.stopPropagation(); setShowMenu(false); }}
         ></div>
      )}
    </div>
  );
};

export default PatientListPage;
