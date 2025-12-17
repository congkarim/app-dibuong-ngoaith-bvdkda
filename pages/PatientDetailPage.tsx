
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, FileBarChart, Activity, Stethoscope, FileText, Bed,
  Syringe, UserCheck, Plus, Thermometer,
  StickyNote, Trash2, Star,
  CalendarCheck, Clock, Wallet, CreditCard, History,
  X, CheckCircle, Edit3, MapPin, Calendar, Phone,
  Pill, Filter, ChevronDown, User, ShieldCheck, AlertCircle,
  Landmark, Banknote, LayoutList, ArrowRight, Scalpel, UserPlus,
  Search, ImageIcon, Users, GitMerge, ArrowRightLeft, Download,
  ArrowUpRight, Mail, Send
} from '../components/Icons';
import { MOCK_VITALS, ROOM_OPTIONS, MOCK_LABS, MOCK_DOCTORS } from '../constants';
import { TimelineEvent, QuickNote, Patient, VisitHistory, LabResult, TimelineEventType, PatientNote } from '../types';
import PatientLabs from './PatientLabsPage';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PDFViewerModal } from '../components/PDFViewerModal';
import { PACSViewerModal } from '../components/PACSViewerModal';
import { db } from '../utils/db';
import { api } from '../services/api';

const PatientDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'labs' | 'timeline' | 'orders' | 'notes'>('overview');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  // Load Patient from API (fresh data) or DB (fallback)
  useEffect(() => {
    const loadPatient = async () => {
      if (!id) return;
      try {
         // Thử gọi API để lấy dữ liệu tươi (có timelineEvents)
         // Nếu offline, sẽ dùng DB (có thể chưa có timeline đầy đủ nếu chưa sync)
         let data: Patient | undefined;
         
         if (navigator.onLine) {
            data = await api.getPatientDetail(id);
         } 
         
         if (!data) {
            data = await db.getPatientById(id);
         }

         if (data) setPatient(data);
         else {
            console.warn("Patient not found");
         }
      } catch (e) {
         console.error("Error loading patient", e);
         // Fallback to local DB on error
         const localData = await db.getPatientById(id);
         if (localData) setPatient(localData);
      } finally {
         setLoading(false);
      }
    };
    loadPatient();
  }, [id]);

  if (loading) {
     return <div className="min-h-screen bg-surface flex items-center justify-center text-primary">Đang tải thông tin...</div>;
  }

  if (!patient) {
     return (
        <div className="min-h-screen bg-surface flex items-center justify-center flex-col">
           <p className="text-gray-500 mb-4">Không tìm thấy bệnh nhân</p>
           <button onClick={() => navigate('/patients')} className="text-primary font-bold">Quay lại danh sách</button>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <div className="bg-primary text-white shadow-md sticky top-0 z-40">
        <div className="flex items-start gap-2 p-3 pb-3">
          <button onClick={() => navigate('/patients')} className="p-2 -ml-1 hover:bg-white/10 rounded-full flex-shrink-0 mt-0.5">
            <ChevronLeft size={24} />
          </button>
          
          <div className="flex-1 min-w-0 flex justify-between items-start gap-2">
             {/* Left: Name and Demographics */}
             <div className="flex-1 min-w-0">
                 <div className="flex items-baseline flex-wrap gap-2 text-white">
                     <h1 className="text-lg font-bold leading-tight truncate">{patient.name}</h1>
                     <span className="text-sm font-medium opacity-90 whitespace-nowrap">
                        | {patient.age}T - {patient.gender}
                     </span>
                 </div>
                 {/* Address */}
                 <div className="flex items-center gap-1.5 text-xs text-green-100 opacity-80 mt-1 truncate">
                    <MapPin size={12} className="flex-shrink-0" />
                    <span className="truncate">{patient.address}</span>
                 </div>
             </div>

             {/* Right: Codes */}
             <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[10px] font-mono text-green-50 opacity-90 leading-tight items-center">
                <span className="text-right opacity-70">ID:</span>
                <span className="text-left">{patient.patientId || '---'}</span>
                
                <span className="text-right opacity-70">HS:</span>
                <span className="text-left">{patient.recordId || '---'}</span>
                
                <span className="text-right font-bold text-white opacity-100">BA:</span>
                <span className="text-left font-bold text-white bg-white/20 px-1 rounded">{patient.code}</span>
             </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex text-sm font-medium overflow-x-auto no-scrollbar border-t border-white/10">
          <TabButton icon={<FileText size={16}/>} label="Tổng quan" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <TabButton icon={<Stethoscope size={16}/>} label="Y lệnh" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
          <TabButton icon={<Activity size={16}/>} label="Diễn biến" active={activeTab === 'timeline'} onClick={() => setActiveTab('timeline')} />
          <TabButton icon={<FileBarChart size={16}/>} label="Xét nghiệm" active={activeTab === 'labs'} onClick={() => setActiveTab('labs')} />
          <TabButton icon={<StickyNote size={16}/>} label="Ghi chú" active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto bg-surface relative">
        {activeTab === 'labs' && <PatientLabs patient={patient} />}
        {activeTab === 'timeline' && <TimelineView patient={patient} />}
        {activeTab === 'notes' && <NotesView patient={patient} />}
        {activeTab === 'overview' && (
          <OverviewView 
            patient={patient} 
            onViewAllHistory={() => setIsHistoryModalOpen(true)}
            onUpdatePatient={(p) => setPatient(p)}
          />
        )}
        {activeTab === 'orders' && <OrdersView patient={patient} />}
      </div>

      {/* Full History Modal */}
      <VisitHistoryModal 
        isOpen={isHistoryModalOpen} 
        onClose={() => setIsHistoryModalOpen(false)} 
        history={patient.visitHistory || []} 
      />
    </div>
  );
};

const TabButton = ({ label, icon, active, onClick }: { label: string, icon: React.ReactNode, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`flex-1 min-w-[80px] py-3 flex flex-col items-center justify-center border-b-4 transition-colors ${
      active ? 'border-yellow-400 bg-white/10' : 'border-transparent text-green-100 hover:bg-white/5'
    }`}
  >
    <div className={`mb-1 ${active ? 'text-yellow-400' : ''}`}>{icon}</div>
    <span className={active ? 'text-white font-bold text-xs' : 'text-xs'}>{label}</span>
  </button>
);

// --- HELPER COMPONENT: ACCORDION CARD ---
const AccordionCard = ({ 
  title, 
  icon, 
  children, 
  defaultOpen = false, 
  rightElement 
}: { 
  title: string; 
  icon: React.ReactNode; 
  children: React.ReactNode; 
  defaultOpen?: boolean;
  rightElement?: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div 
        onClick={() => setIsOpen(!isOpen)} 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition select-none"
      >
        <div className="flex items-center gap-2 font-bold text-gray-800">
          {icon}
          {title}
        </div>
        <div className="flex items-center gap-2">
          {rightElement}
          <ChevronDown size={20} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>
      
      {isOpen && (
        <div className="p-4 pt-0 border-t-0 border-gray-100 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
};

// --- VIEW COMPONENTS ---

const NotesView = ({ patient }: { patient: Patient }) => {
  const CURRENT_USER_ID = 'bs.hung'; // Simulated logged-in user
  const CURRENT_USER_NAME = 'BS.CKII Nguyễn Văn Hùng';

  const [notes, setNotes] = useState<PatientNote[]>([]);
  const [content, setContent] = useState('');
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'All' | string>('All'); // 'All' or specific date string

  // Load notes
  const loadNotes = async () => {
    try {
      const data = await db.getPatientNotes(patient.id, CURRENT_USER_ID);
      setNotes(data);
    } catch (e) {
      console.error("Failed to load notes", e);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [patient.id]);

  const handleAddNote = async (type: 'General' | 'Vitals' = 'General', specificContent = '', vitalsData?: any) => {
    const finalContent = specificContent || content;
    if (!finalContent && !vitalsData) return;

    const newNote: PatientNote = {
      id: Date.now().toString(),
      patientId: patient.id,
      userId: CURRENT_USER_ID,
      authorName: CURRENT_USER_NAME,
      content: finalContent,
      createdAt: Date.now(),
      type: type,
      vitalsData: vitalsData
    };

    await db.saveNote(newNote);
    setContent('');
    loadNotes();
  };

  const handleDelete = async (noteId: string) => {
    if (confirm('Bạn có chắc muốn xóa ghi chú này?')) {
      await db.deleteNote(noteId);
      loadNotes();
    }
  };

  const handleQuickTag = (tag: string) => {
    setContent(prev => prev ? prev + ' ' + tag : tag);
  };

  const handleVitalsSave = (data: any) => {
    // Format content for list view display
    const summary = `Mạch: ${data.hr || '-'}, T: ${data.temp || '-'}, HA: ${data.bp || '-'}, SpO2: ${data.spo2 || '-'}`;
    handleAddNote('Vitals', summary, data);
    setIsVitalsModalOpen(false);
  };

  // Group notes by Date
  const groupedNotes = useMemo(() => {
     const groups: Record<string, PatientNote[]> = {};
     notes.forEach(note => {
        const date = new Date(note.createdAt);
        const dateKey = `${date.getDate().toString().padStart(2,'0')}/${(date.getMonth()+1).toString().padStart(2,'0')}/${date.getFullYear()}`;
        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(note);
     });
     
     // Filter if needed
     if (viewMode !== 'All') {
        return { [viewMode]: groups[viewMode] || [] };
     }
     return groups;
  }, [notes, viewMode]);

  const dates = Object.keys(groupedNotes).sort((a,b) => {
      // Sort keys desc (DD/MM/YYYY)
      const [da, ma, ya] = a.split('/').map(Number);
      const [db, mb, yb] = b.split('/').map(Number);
      return new Date(yb, mb-1, db).getTime() - new Date(ya, ma-1, da).getTime();
  }).reverse(); // Latest first

  return (
    <div className="bg-surface flex flex-col h-full pb-20 relative">
      
      {/* 1. Input Area (Sticky Top) */}
      <div className="bg-white p-3 shadow-sm border-b border-gray-100 sticky top-0 z-10">
         <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập ghi chú nhanh..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 pr-10 text-sm text-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none h-20"
            ></textarea>
            <button 
               onClick={() => handleAddNote('General')}
               className={`absolute right-2 bottom-2 p-2 rounded-full transition-all ${content.trim() ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-gray-400'}`}
               disabled={!content.trim()}
            >
               <Send size={18} />
            </button>
         </div>
         
         {/* Quick Actions */}
         <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            <button onClick={() => setIsVitalsModalOpen(true)} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-full text-xs font-bold border border-red-100 whitespace-nowrap">
               <Activity size={14} /> DHST
            </button>
            <QuickTag label="Xét ra viện" onClick={() => handleQuickTag('Xét ra viện.')} />
            <QuickTag label="Rút dẫn lưu" onClick={() => handleQuickTag('Đã rút dẫn lưu, dịch trong.')} />
            <QuickTag label="Thay băng" onClick={() => handleQuickTag('Đã thay băng, vết mổ khô.')} />
            <QuickTag label="Ăn nhẹ" onClick={() => handleQuickTag('Đã ăn nhẹ, không nôn.')} />
         </div>
      </div>

      {/* 2. Timeline Filter */}
      <div className="px-4 py-2 flex items-center justify-between">
         <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select 
               value={viewMode}
               onChange={(e) => setViewMode(e.target.value)}
               className="bg-transparent text-sm font-bold text-gray-600 outline-none"
            >
               <option value="All">Toàn bộ thời gian</option>
               {Object.keys(groupedNotes).map(d => (
                  <option key={d} value={d}>{d}</option>
               ))}
            </select>
         </div>
         <span className="text-xs text-gray-400 italic">Chỉ lưu trên thiết bị này</span>
      </div>

      {/* 3. Notes Timeline */}
      <div className="flex-1 px-4 space-y-6 overflow-y-auto">
         {dates.length > 0 ? dates.map(dateKey => (
            <div key={dateKey}>
               <div className="sticky top-0 z-0 flex items-center gap-2 mb-3">
                  <span className="bg-gray-200 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{dateKey}</span>
                  <div className="h-[1px] bg-gray-200 flex-1"></div>
               </div>
               
               <div className="space-y-3 pl-2 border-l-2 border-gray-100 ml-2">
                  {groupedNotes[dateKey].map((note) => (
                     <NoteCard key={note.id} note={note} onDelete={() => handleDelete(note.id)} />
                  ))}
               </div>
            </div>
         )) : (
            <div className="text-center py-10 text-gray-400">
               <StickyNote className="mx-auto mb-2 opacity-20" size={48} />
               <p>Chưa có ghi chú nào.</p>
            </div>
         )}
      </div>

      {/* Vitals Modal */}
      {isVitalsModalOpen && (
         <VitalsInputModal 
            onClose={() => setIsVitalsModalOpen(false)} 
            onSave={handleVitalsSave} 
         />
      )}
    </div>
  );
};

const QuickTag = ({ label, onClick }: { label: string, onClick: () => void }) => (
   <button 
      onClick={onClick}
      className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-full text-xs font-medium hover:bg-gray-50 whitespace-nowrap"
   >
      {label}
   </button>
);

const NoteCard: React.FC<{ note: PatientNote, onDelete: () => void }> = ({ note, onDelete }) => {
   const timeStr = new Date(note.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
   
   return (
      <div className="relative group bg-white p-3 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition">
         <div className="flex justify-between items-start mb-1">
            <div className="flex items-center gap-2">
               <span className="text-xs font-bold text-gray-400 bg-gray-50 px-1.5 rounded">{timeStr}</span>
               {note.type === 'Vitals' && (
                  <span className="text-[10px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded uppercase flex items-center gap-1">
                     <Activity size={10} /> DHST
                  </span>
               )}
            </div>
            <button onClick={onDelete} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition">
               <Trash2 size={14} />
            </button>
         </div>
         
         {note.type === 'Vitals' && note.vitalsData ? (
            <div className="grid grid-cols-4 gap-2 mt-2">
               <VitalItem label="Mạch" value={note.vitalsData.hr} unit="l/p" />
               <VitalItem label="Nhiệt" value={note.vitalsData.temp} unit="°C" />
               <VitalItem label="HA" value={note.vitalsData.bp} unit="mmHg" />
               <VitalItem label="SpO2" value={note.vitalsData.spo2} unit="%" />
            </div>
         ) : (
            <p className="text-sm text-gray-700 whitespace-pre-line">{note.content}</p>
         )}
      </div>
   );
};

const VitalItem = ({ label, value, unit }: any) => (
   <div className="text-center bg-gray-50 rounded p-1">
      <div className="text-[10px] text-gray-400 uppercase">{label}</div>
      <div className="font-bold text-gray-800 text-sm">{value || '--'}</div>
      <div className="text-[10px] text-gray-400">{unit}</div>
   </div>
);

const VitalsInputModal = ({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) => {
   const [data, setData] = useState({ hr: '', temp: '', bp: '', spo2: '', resp: '' });

   const handleChange = (field: string, val: string) => {
      setData(prev => ({ ...prev, [field]: val }));
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fade-in">
         <div className="bg-white w-full max-w-sm rounded-xl shadow-xl animate-slide-up">
            <div className="bg-red-500 text-white p-4 flex justify-between items-center rounded-t-xl">
               <h3 className="font-bold flex items-center gap-2"><Activity size={20} /> Nhập Dấu hiệu sinh tồn</h3>
               <button onClick={onClose}><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
               <div className="grid grid-cols-2 gap-4">
                  <InputGroup label="Mạch (lần/phút)" value={data.hr} onChange={v => handleChange('hr', v)} placeholder="VD: 80" type="number" />
                  <InputGroup label="Nhiệt độ (°C)" value={data.temp} onChange={v => handleChange('temp', v)} placeholder="VD: 37.5" type="number" />
                  <InputGroup label="Huyết áp (mmHg)" value={data.bp} onChange={v => handleChange('bp', v)} placeholder="VD: 120/80" />
                  <InputGroup label="SpO2 (%)" value={data.spo2} onChange={v => handleChange('spo2', v)} placeholder="VD: 98" type="number" />
                  <InputGroup label="Nhịp thở (lần/phút)" value={data.resp} onChange={v => handleChange('resp', v)} placeholder="VD: 20" type="number" />
               </div>
               <button 
                  onClick={() => onSave(data)}
                  className="w-full bg-red-500 text-white font-bold py-3 rounded-xl mt-2 shadow-md hover:bg-red-600 active:scale-95 transition"
               >
                  Lưu chỉ số
               </button>
            </div>
         </div>
      </div>
   );
};

const InputGroup = ({ label, value, onChange, placeholder, type = 'text' }: any) => (
   <div>
      <label className="block text-xs font-bold text-gray-500 mb-1">{label}</label>
      <input 
         type={type} 
         value={value} 
         onChange={(e) => onChange(e.target.value)}
         className="w-full border border-gray-300 rounded-lg p-2 font-bold text-gray-800 text-center focus:ring-2 focus:ring-red-200 outline-none"
         placeholder={placeholder}
      />
   </div>
);

const TimelineView = ({ patient }: { patient: Patient }) => {
  // Use timeline from patient object (API) instead of global MOCK
  const events = patient.timelineEvents || [];
  
  // Get Dates present in data
  const uniqueDates = useMemo(() => {
     if (!events.length) return ['21/05']; // Fallback
     
     // Sort dates descending
     const dates = Array.from(new Set(events.map(e => e.date)));
     return dates.sort((a, b) => {
        const [dayA, monthA] = a.split('/').map(Number);
        const [dayB, monthB] = b.split('/').map(Number);
        if (monthA !== monthB) return monthB - monthA;
        return dayB - dayA;
     });
  }, [events]);

  // Default to latest date
  const [selectedDate, setSelectedDate] = useState<string>(uniqueDates[0] || '21/05');
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  
  // Update selected date if uniqueDates change (e.g. data loaded)
  useEffect(() => {
     if (uniqueDates.length > 0 && !uniqueDates.includes(selectedDate)) {
        setSelectedDate(uniqueDates[0]);
     }
  }, [uniqueDates, selectedDate]);

  // Helper: Calculate Day N relative to admission
  const getTreatmentDay = (dateStr: string) => {
    try {
      const currentYear = new Date().getFullYear();
      const [day, month] = dateStr.split('/').map(Number);
      const eventDate = new Date(currentYear, month - 1, day);
      const admission = new Date(patient.admissionDate);
      eventDate.setHours(0,0,0,0);
      admission.setHours(0,0,0,0);
      const diffTime = eventDate.getTime() - admission.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays + 1; // Day 1 is admission day
    } catch (e) {
      return 1;
    }
  };

  const displayedEvents = useMemo(() => {
    return events
       .filter(e => e.date === selectedDate)
       .sort((a, b) => b.time.localeCompare(a.time));
  }, [selectedDate, events]);
  
  return (
    <div className="bg-surface pb-20 relative min-h-full">
      {/* 1. Date Selector Bar */}
      <div className="sticky top-0 bg-white z-20 shadow-sm border-b border-gray-100 py-2 px-3">
         <div className="flex items-center justify-between" onClick={() => setIsDateModalOpen(true)}>
            <div className="flex items-center gap-2">
               <div className="bg-primary/10 text-primary p-2 rounded-lg">
                  <CalendarCheck size={20} />
               </div>
               <div>
                  <span className="text-xs text-gray-500 uppercase font-bold block">Ngày điều trị thứ {getTreatmentDay(selectedDate)}</span>
                  <div className="flex items-center gap-1 font-bold text-gray-800 text-lg">
                     {selectedDate} <ChevronDown size={16} className="text-gray-400" />
                  </div>
               </div>
            </div>
            <button className="text-primary text-sm font-bold bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
               Chọn ngày
            </button>
         </div>
      </div>

      {/* 2. Vertical Timeline */}
      <div className="p-5">
        {displayedEvents.length > 0 ? (
           <div className="relative border-l-2 border-gray-200 ml-3 space-y-6 pb-2">
              {displayedEvents.map((event) => {
                 // Determine Icon and Color based on Type
                 let IconComp = Activity;
                 let colorClass = 'bg-gray-500';
                 let label = 'Sự kiện';

                 switch(event.type) {
                    case 'LabOrder': 
                       IconComp = FileBarChart; colorClass = 'bg-purple-500'; label = 'Chỉ định CLS'; break;
                    case 'Medication': 
                       IconComp = Pill; colorClass = 'bg-orange-500'; label = 'Thuốc'; break;
                    case 'ClinicalNote': 
                       IconComp = Stethoscope; colorClass = 'bg-blue-500'; label = 'Diễn biến LS'; break;
                    case 'Consultation': 
                       IconComp = Users; colorClass = 'bg-indigo-500'; label = 'Hội chẩn'; break;
                    case 'Transfer': 
                       IconComp = ArrowRightLeft; colorClass = 'bg-pink-500'; label = 'Chuyển khoa'; break;
                    case 'CombinedTreatment': 
                       IconComp = GitMerge; colorClass = 'bg-teal-500'; label = 'Điều trị kết hợp'; break;
                    case 'NurseCare': 
                       IconComp = Syringe; colorClass = 'bg-green-500'; label = 'Chăm sóc'; break;
                 }

                 return (
                    <div 
                       key={event.id} 
                       className="relative pl-8 cursor-pointer group"
                       onClick={() => setSelectedEvent(event)}
                    >
                       {/* Timeline Dot */}
                       <div className={`absolute -left-[11px] top-0 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center text-white ${colorClass} z-10`}>
                          <IconComp size={12} strokeWidth={3} />
                       </div>

                       {/* Time */}
                       <span className="absolute -left-[60px] top-0.5 text-xs font-bold text-gray-400 w-10 text-right">
                          {event.time}
                       </span>

                       {/* Content Card */}
                       <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm group-hover:shadow-md group-hover:border-primary/30 transition-all">
                          <div className="flex justify-between items-start mb-1">
                             <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded text-white ${colorClass}`}>
                                {label}
                             </span>
                             <span className="text-xs text-gray-400 flex items-center gap-1">
                                <UserCheck size={12} /> {event.performer}
                             </span>
                          </div>
                          <h4 className="font-bold text-gray-800 text-sm mb-1">{event.title}</h4>
                          <p className="text-xs text-gray-500 line-clamp-2">{event.content}</p>
                       </div>
                    </div>
                 );
              })}
           </div>
        ) : (
           <div className="text-center py-12 text-gray-400">
             <Calendar size={48} className="mx-auto mb-3 opacity-20"/>
             <p>Không có dữ liệu cho ngày {selectedDate}.</p>
           </div>
        )}
      </div>

      {/* 3. Date Selection Modal */}
      {isDateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl overflow-hidden">
             <div className="bg-gray-100 p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                   <CalendarCheck size={20} className="text-primary"/> Chọn ngày điều trị
                </h3>
                <button onClick={() => setIsDateModalOpen(false)} className="p-1 hover:bg-gray-200 rounded-full">
                   <X size={20}/>
                </button>
             </div>
             <div className="p-2 grid grid-cols-1 gap-1 max-h-[60vh] overflow-y-auto">
                {uniqueDates.map(date => {
                   const dayNum = getTreatmentDay(date);
                   const isSelected = selectedDate === date;
                   return (
                      <button 
                         key={date}
                         onClick={() => { setSelectedDate(date); setIsDateModalOpen(false); }}
                         className={`p-3 rounded-lg border text-left transition flex items-center justify-between group ${
                            isSelected 
                            ? 'bg-primary text-white border-primary shadow-md' 
                            : 'bg-white text-gray-700 border-transparent hover:bg-gray-50'
                         }`}
                      >
                         <div>
                            <span className={`block text-xs uppercase font-bold mb-0.5 ${isSelected ? 'text-green-100' : 'text-gray-400'}`}>
                               Ngày thứ {dayNum}
                            </span>
                            <span className="text-lg font-bold">{date}</span>
                         </div>
                         {isSelected && <CheckCircle size={20}/>}
                      </button>
                   );
                })}
             </div>
          </div>
        </div>
      )}

      {/* 4. Event Detail Modal */}
      {selectedEvent && (
         <TimelineDetailModal 
            event={selectedEvent} 
            onClose={() => setSelectedEvent(null)} 
         />
      )}

      <button className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-green-700 active:scale-95 transition z-40">
        <Plus size={28} />
      </button>
    </div>
  );
};

// --- Timeline Detail Modal Component ---
const TimelineDetailModal = ({ event, onClose }: { event: TimelineEvent, onClose: () => void }) => {
   const [showPDF, setShowPDF] = useState(false);

   let IconComp = Activity;
   let colorClass = 'text-gray-500';
   let label = 'Sự kiện';

   switch(event.type) {
      case 'LabOrder': IconComp = FileBarChart; colorClass = 'text-purple-600'; label = 'Chỉ định Cận lâm sàng'; break;
      case 'Medication': IconComp = Pill; colorClass = 'text-orange-600'; label = 'Y lệnh thuốc'; break;
      case 'ClinicalNote': IconComp = Stethoscope; colorClass = 'text-blue-600'; label = 'Diễn biến lâm sàng'; break;
      case 'Consultation': IconComp = Users; colorClass = 'text-indigo-600'; label = 'Biên bản hội chẩn'; break;
      case 'Transfer': IconComp = ArrowRightLeft; colorClass = 'text-pink-600'; label = 'Phiếu chuyển khoa'; break;
      case 'CombinedTreatment': IconComp = GitMerge; colorClass = 'text-teal-600'; label = 'Điều trị kết hợp'; break;
      case 'NurseCare': IconComp = Syringe; colorClass = 'text-green-600'; label = 'Phiếu chăm sóc'; break;
   }

   return (
      <>
         <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black bg-opacity-60 animate-fade-in p-0 sm:p-4">
            <div className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh] animate-slide-up">
               
               {/* Header */}
               <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-start">
                  <div className="flex gap-3">
                     <div className={`p-2 rounded-full bg-white shadow-sm ${colorClass}`}>
                        <IconComp size={24} />
                     </div>
                     <div>
                        <span className="text-xs font-bold text-gray-500 uppercase block">{label}</span>
                        <h3 className="font-bold text-lg text-gray-800 leading-tight">{event.title}</h3>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                           <Clock size={12} /> {event.time} - {event.date}
                        </div>
                     </div>
                  </div>
                  <button onClick={onClose} className="p-2 bg-white rounded-full hover:bg-gray-200 text-gray-500 border border-gray-100">
                     <X size={20} />
                  </button>
               </div>

               {/* Content */}
               <div className="p-5 overflow-y-auto space-y-4">
                  
                  {/* Performer */}
                  <div className="flex items-center gap-2 text-sm text-gray-700 bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                     <UserCheck size={16} className="text-primary"/>
                     Người chỉ định/Thực hiện: <span className="font-bold">{event.performer}</span>
                  </div>

                  {/* Main Content Text */}
                  <div>
                     <span className="text-xs font-bold text-gray-400 uppercase mb-1 block">Nội dung</span>
                     <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded-lg border border-gray-100">
                        {event.content}
                     </p>
                  </div>

                  {/* Dynamic Details based on Type */}
                  {event.details && event.details.length > 0 && (
                     <div>
                        <span className="text-xs font-bold text-gray-400 uppercase mb-2 block">Chi tiết</span>
                        <div className="grid gap-2">
                           {event.details.map((item, idx) => (
                              <div key={idx} className={`flex justify-between items-center p-3 rounded-lg text-sm border ${item.alert ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100 shadow-sm'}`}>
                                 <span className="text-gray-500">{item.label}</span>
                                 <span className={`font-bold ${item.alert ? 'text-red-600' : 'text-gray-800'}`}>{item.value}</span>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}

                  {/* PDF Link Button */}
                  {event.linkPDF && (
                     <div className="pt-4 mt-2 border-t border-gray-100">
                        <button 
                           onClick={() => setShowPDF(true)}
                           className="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 font-bold py-3 rounded-xl transition border border-primary/20"
                        >
                           <FileText size={18} /> Xem văn bản gốc (PDF) trên HIS
                        </button>
                        <p className="text-center text-[10px] text-gray-400 mt-2">
                           Dữ liệu được trích xuất từ Hệ thống thông tin bệnh viện (HIS)
                        </p>
                     </div>
                  )}
               </div>
            </div>
         </div>

         {/* Reusing existing PDF Viewer */}
         <PDFViewerModal 
            isOpen={showPDF} 
            onClose={() => setShowPDF(false)} 
            title={`Văn bản: ${event.title}`}
         />
      </>
   );
};

const Chip: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
      active 
      ? 'bg-primary text-white border-primary shadow-sm' 
      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
    }`}
  >
    {label}
  </button>
);

const OrdersView = ({ patient }: { patient: Patient }) => {
  const [selectedLabPDF, setSelectedLabPDF] = useState<LabResult | null>(null);
  const [selectedLabPACS, setSelectedLabPACS] = useState<LabResult | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);

  // Filter labs for "Today" (Mock date 21/05)
  // Logic: In real app, this should compare dates. Here we mock check string includes.
  const todayLabs = MOCK_LABS.filter(l => l.requestTime.includes('21/05'));

  const activeMeds = [
     { name: 'Ceftriaxone 1g', dose: '2 lọ', route: 'Tiêm TM', time: '08h - 16h' },
     { name: 'Paracetamol 1g', dose: '1 chai', route: 'Truyền TM', time: 'Khi đau/sốt' },
     { name: 'Natri Clorid 0.9%', dose: '500ml', route: 'Truyền TM', time: 'xx giọt/phút' },
  ];
  
  // Try to find clinical note from patient.timelineEvents (API) or fall back to mock global
  const events = patient.timelineEvents || [];
  const latestClinicalNote = events.find(e => e.type === 'ClinicalNote' || e.type === 'NurseCare');

  return (
     <div className="bg-surface pb-20">
        {/* Summary Block (Keeping clinical context) */}
        <div className="bg-white p-4 mb-3 shadow-sm">
           <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-700 uppercase flex items-center gap-2">
                 <CalendarCheck size={16} className="text-primary"/> 
                 Hôm nay (21/05)
              </h3>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">Ngày ĐT: 4</span>
           </div>
           <div className="grid gap-3">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                 <div className="flex items-center gap-2 mb-2 text-blue-800">
                    <Activity size={16} />
                    <span className="text-xs font-bold uppercase">Diễn biến lâm sàng</span>
                 </div>
                 {latestClinicalNote ? (
                    <div>
                       <p className="text-sm font-medium text-gray-800 line-clamp-2">{latestClinicalNote.content}</p>
                       {latestClinicalNote.content.length > 50 && (
                          <button 
                            onClick={() => setShowNoteModal(true)}
                            className="text-xs font-bold text-blue-600 mt-1 hover:underline flex items-center gap-1"
                          >
                             Xem thêm
                          </button>
                       )}
                       <div className="mt-2 flex gap-3 text-xs text-gray-500">
                          <span>Mạch: <b className="text-gray-800">88</b></span>
                          <span>HA: <b className="text-gray-800">120/80</b></span>
                          <span>SpO2: <b className="text-gray-800">98%</b></span>
                       </div>
                    </div>
                 ) : (
                    <span className="text-sm text-gray-500 italic">Chưa có ghi nhận lâm sàng.</span>
                 )}
              </div>
              <div className="bg-orange-50 border border-orange-100 rounded-lg p-3">
                 <div className="flex items-center gap-2 mb-2 text-orange-800">
                    <Pill size={16} />
                    <span className="text-xs font-bold uppercase">Thuốc đang dùng</span>
                 </div>
                 <div className="space-y-2">
                    {activeMeds.map((med, idx) => (
                       <div key={idx} className="flex justify-between items-center text-sm border-b border-orange-200/50 last:border-0 pb-1 last:pb-0">
                          <div>
                             <span className="font-bold text-gray-800">{med.name}</span>
                             <div className="text-xs text-gray-500">{med.route}</div>
                          </div>
                          <div className="text-right">
                             <span className="font-bold text-gray-800">{med.dose}</span>
                             <div className="text-xs text-orange-600">{med.time}</div>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        {/* Lab Orders Section */}
        <div className="bg-white min-h-[400px] shadow-sm p-4">
           <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
              <FileBarChart size={18} className="text-purple-600" />
              <h3 className="font-bold text-gray-800">Cận lâm sàng trong ngày</h3>
              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-bold ml-auto">{todayLabs.length}</span>
           </div>

           <div className="space-y-3">
              {todayLabs.length > 0 ? todayLabs.map((lab) => (
                 <div key={lab.id} className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                       <h4 className="font-bold text-gray-800 text-sm flex-1 mr-2">{lab.name}</h4>
                       {lab.status === 'Waiting' ? (
                          <div className="w-2 h-2 rounded-full bg-gray-400 mt-1.5" title="Đang chờ"></div>
                       ) : lab.status === 'Abnormal' ? (
                          <AlertCircle size={16} className="text-red-500 mt-0.5" />
                       ) : (
                          <CheckCircle size={16} className="text-green-500 mt-0.5" />
                       )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                       <div className="flex items-center gap-1.5">
                          <Clock size={12} /> {lab.requestTime.split(' ')[0]}
                       </div>
                       <div className="flex items-center gap-1.5 truncate">
                          <UserCheck size={12} /> {lab.doctor || 'BS. Chỉ định'}
                       </div>
                    </div>

                    <div className="pt-2 border-t border-gray-50 flex gap-2">
                       {lab.hasPDF || lab.hasPACS ? (
                          <>
                             {lab.hasPDF && (
                                <button 
                                   onClick={() => setSelectedLabPDF(lab)}
                                   className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded hover:bg-blue-100 transition"
                                >
                                   <FileText size={14} /> Xem PDF
                                </button>
                             )}
                             {lab.hasPACS && (
                                <button 
                                   onClick={() => setSelectedLabPACS(lab)}
                                   className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-gray-800 text-white text-xs font-bold rounded hover:bg-gray-900 transition"
                                >
                                   <ImageIcon size={14} /> Xem PACS
                                </button>
                             )}
                          </>
                       ) : (
                          <div className="w-full text-center py-1.5 bg-gray-100 text-gray-500 text-xs italic rounded">
                             Đang chờ kết quả gửi lên HIS...
                          </div>
                       )}
                    </div>
                 </div>
              )) : (
                 <div className="text-center py-8 text-gray-400">
                    <p>Không có chỉ định CLS nào trong ngày.</p>
                 </div>
              )}
           </div>
        </div>

        {/* Modals for Lab Viewing */}
        <PDFViewerModal 
           isOpen={!!selectedLabPDF} 
           onClose={() => setSelectedLabPDF(null)} 
           title={selectedLabPDF?.name || 'Chi tiết xét nghiệm'}
        />
        
        <PACSViewerModal
           isOpen={!!selectedLabPACS}
           onClose={() => setSelectedLabPACS(null)}
           title={selectedLabPACS?.name || 'Chẩn đoán hình ảnh'}
        />

        {/* Clinical Note Modal (New) */}
        {showNoteModal && latestClinicalNote && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4 animate-fade-in">
              <div className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[80vh]">
                 {/* Header */}
                 <div className="bg-blue-50 p-4 border-b border-blue-100 flex justify-between items-center">
                    <h3 className="font-bold text-blue-800 flex items-center gap-2">
                       <Activity size={20}/> Diễn biến lâm sàng
                    </h3>
                    <button onClick={() => setShowNoteModal(false)} className="p-1 hover:bg-blue-100 rounded-full text-blue-600">
                       <X size={20}/>
                    </button>
                 </div>
                 
                 {/* Body */}
                 <div className="p-5 overflow-y-auto text-gray-800 text-base leading-relaxed whitespace-pre-line flex-1">
                    {latestClinicalNote.content}
                    
                    <div className="mt-6 pt-4 border-t border-gray-100">
                       <span className="text-xs font-bold text-gray-400 uppercase mb-2 block">Dấu hiệu sinh tồn</span>
                       <div className="grid grid-cols-3 gap-2">
                           <div className="bg-gray-50 p-2 rounded text-center border border-gray-100">
                              <span className="text-xs text-gray-500 block">Mạch</span>
                              <span className="font-bold text-gray-800">88</span>
                           </div>
                           <div className="bg-gray-50 p-2 rounded text-center border border-gray-100">
                              <span className="text-xs text-gray-500 block">Huyết áp</span>
                              <span className="font-bold text-gray-800">120/80</span>
                           </div>
                           <div className="bg-gray-50 p-2 rounded text-center border border-gray-100">
                              <span className="text-xs text-gray-500 block">SpO2</span>
                              <span className="font-bold text-gray-800">98%</span>
                           </div>
                       </div>
                    </div>
                 </div>

                 {/* Footer - Clear Close Button */}
                 <div className="p-4 border-t border-gray-100 bg-gray-50">
                    <button 
                       onClick={() => setShowNoteModal(false)}
                       className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition active:scale-[0.98]"
                    >
                       Đóng
                    </button>
                 </div>
              </div>
           </div>
        )}
        
        <button className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-green-700 active:scale-95 transition z-50">
           <Plus size={28} />
        </button>
     </div>
  );
};

const OverviewView = ({ patient, onViewAllHistory, onUpdatePatient }: { 
   patient: Patient, 
   onViewAllHistory: () => void,
   onUpdatePatient: (p: Patient) => void
}) => {
   const [attendingDoctor, setAttendingDoctor] = useState(patient.attendingDoctors?.[0] || '---');
   const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);

   // Update local state when prop changes
   useEffect(() => {
      setAttendingDoctor(patient.attendingDoctors?.[0] || '---');
   }, [patient]);

   const handleSaveDoctor = async (newDoctor: string) => {
      // 1. Update UI locally
      setAttendingDoctor(newDoctor);
      setIsDoctorModalOpen(false);
      
      // 2. Update Object
      const updatedDocs = [newDoctor, ...(patient.attendingDoctors || []).filter(d => d !== newDoctor)];
      const updatedPatient = { ...patient, attendingDoctors: updatedDocs };
      
      // 3. Update Parent State
      onUpdatePatient(updatedPatient);

      // 4. Persist to DB
      await db.updatePatient(updatedPatient);
   };

   // Fake extended data for the demo as these fields aren't in the base type yet
   const extendedPatient = {
      ...patient,
      // Fallbacks if new fields are empty in existing mock
      insuranceCard: patient.insuranceCard || 'CN 3 01 001 0012345',
      insuranceExpiry: patient.insuranceExpiry || '31/12/2024',
      admittingDoctor: 'BS.CKI Phạm Thị Lan',
      surgeon: patient.surgeryDate ? 'BS.CKII Nguyễn Văn Hùng' : '---',
      // Calculate days roughly
      treatmentDays: Math.ceil((new Date().getTime() - new Date(patient.admissionDate).getTime()) / (1000 * 3600 * 24)),
      topServices: [
         { name: 'Phẫu thuật nội soi cắt ruột thừa', cost: 3500000, date: '19/05', performer: 'BS.CKII Nguyễn Văn Hùng' },
         { name: 'Gây mê nội khí quản', cost: 1500000, date: '19/05', performer: 'BS. Trần Minh Tuấn' },
         { name: 'Giường Hồi sức ngoại (3 ngày)', cost: 1800000, date: '21/05', performer: '---' }
      ]
   };

   // Financial calc
   const total = extendedPatient.totalCost || 0;
   const paid = extendedPatient.paidAmount || 0;
   const remaining = total - paid;
   const percentPaid = total > 0 ? (paid / total) * 100 : 0;

   return (
      <div className="bg-surface p-4 space-y-4 pb-20">
         
         {/* 1. THÔNG TIN ĐIỀU TRỊ (Expanded Default) */}
         <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
            <div className="bg-blue-50/50 p-3 border-b border-blue-100 flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <Activity size={18} />
               </div>
               <h3 className="font-bold text-blue-800">Thông tin điều trị</h3>
               <span className="ml-auto text-xs font-bold bg-white text-blue-600 px-2 py-1 rounded border border-blue-200">
                  Ngày thứ {extendedPatient.treatmentDays}
               </span>
            </div>
            
            <div className="p-4 space-y-4">
               <div>
                  <span className="text-xs text-gray-500 uppercase font-bold mb-1 block">Chẩn đoán chính</span>
                  <p className="font-bold text-gray-800 text-lg leading-snug">{extendedPatient.diagnosis}</p>
               </div>
               
               {extendedPatient.secondaryDiagnoses && extendedPatient.secondaryDiagnoses.length > 0 && (
                  <div>
                     <span className="text-xs text-gray-500 uppercase font-bold mb-1 block">Bệnh kèm theo</span>
                     <div className="flex flex-wrap gap-1">
                        {extendedPatient.secondaryDiagnoses.map((d, i) => (
                           <span key={i} className="text-sm bg-gray-50 text-gray-700 px-2 py-1 rounded border border-gray-200">
                              {d}
                           </span>
                        ))}
                     </div>
                  </div>
               )}

               <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                  <InfoBlock icon={<Calendar size={14}/>} label="Ngày nhập viện" value={extendedPatient.admissionDate} />
                  <InfoBlock icon={<Clock size={14}/>} label="Ngày phẫu thuật" value={extendedPatient.surgeryDate || '---'} />
               </div>

               <div className="space-y-2 pt-2 border-t border-gray-100">
                  <DoctorRow 
                     role="BS Điều trị" 
                     name={attendingDoctor} 
                     icon={<Stethoscope size={16}/>} 
                     onEdit={() => setIsDoctorModalOpen(true)}
                  />
                  <DoctorRow role="BS Phẫu thuật" name={extendedPatient.surgeon} icon={<Scalpel size={16}/>} />
                  <DoctorRow role="BS Vào viện" name={extendedPatient.admittingDoctor} icon={<UserPlus size={16}/>} />
               </div>
            </div>
         </div>

         {/* 2. LỊCH SỬ KHÁM (Accordian) */}
         <AccordionCard 
            title="Lịch sử khám" 
            icon={<History size={20} className="text-purple-500" />}
            rightElement={
                <button 
                  onClick={(e) => { e.stopPropagation(); onViewAllHistory(); }}
                  className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                >
                  Xem tất cả
                </button>
            }
         >
            <div className="relative pl-4 border-l-2 border-gray-100 space-y-5">
               {extendedPatient.visitHistory?.slice(0, 3).map((visit, idx) => (
                  <div key={idx} className="relative cursor-pointer hover:bg-gray-50 p-2 -ml-2 rounded-lg transition" onClick={onViewAllHistory}>
                     <div className={`absolute -left-[13px] top-3 w-3 h-3 rounded-full border-2 border-white ${visit.type === 'Nội trú' ? 'bg-purple-500' : 'bg-blue-400'}`}></div>
                     <div className="flex justify-between items-start">
                        <div>
                           <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white mb-1 inline-block ${visit.type === 'Nội trú' ? 'bg-purple-500' : 'bg-blue-400'}`}>
                              {visit.type}
                           </span>
                           <p className="font-bold text-gray-800 text-sm">{visit.diagnosis}</p>
                           <p className="text-xs text-gray-500 mt-0.5">Khoa Ngoại TH • {visit.date}</p>
                        </div>
                        <span className="text-xs font-medium text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                           {idx === 0 ? 'Lần này' : 'Cũ'}
                        </span>
                     </div>
                  </div>
               ))}
               {(!extendedPatient.visitHistory || extendedPatient.visitHistory.length === 0) && <p className="text-gray-400 text-sm italic">Chưa có lịch sử khám.</p>}
            </div>
         </AccordionCard>

         {/* 3. THÔNG TIN HÀNH CHÍNH (Accordian) */}
         <AccordionCard 
            title="Hành chính & Bảo hiểm" 
            icon={<ShieldCheck size={20} className="text-primary" />}
         >
            <div className="grid grid-cols-2 gap-y-4 gap-x-2">
               <div>
                  <span className="text-xs text-gray-400 block mb-0.5">Đối tượng</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-xs inline-block ${extendedPatient.insuranceType === 'BHYT' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                     {extendedPatient.insuranceType || 'Thu phí'}
                  </span>
               </div>
               <div>
                  <span className="text-xs text-gray-400 block mb-0.5">Hạn thẻ BHYT</span>
                  <span className="text-sm font-medium text-gray-800">{extendedPatient.insuranceExpiry}</span>
               </div>
               <div className="col-span-2">
                  <span className="text-xs text-gray-400 block mb-0.5">Số thẻ BHYT</span>
                  <span className="font-mono text-sm font-medium text-gray-800 tracking-wide bg-gray-50 px-2 py-1 rounded border border-gray-100 block w-full">
                     {extendedPatient.insuranceCard}
                  </span>
               </div>
               <div className="col-span-2">
                  <span className="text-xs text-gray-400 block mb-0.5">Địa chỉ</span>
                  <div className="flex items-start gap-1">
                     <MapPin size={14} className="mt-0.5 text-gray-400 flex-shrink-0" />
                     <span className="text-sm text-gray-800">{extendedPatient.address}</span>
                  </div>
               </div>
            </div>

            {/* Relative Info */}
            {extendedPatient.relativeInfo && (
               <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 mt-2">
                  <div className="flex justify-between items-start">
                     <div>
                        <span className="text-xs text-gray-500 block">Người nhà ({extendedPatient.relativeInfo.relationship})</span>
                        <span className="font-bold text-gray-800">{extendedPatient.relativeInfo.name}</span>
                        <a href={`tel:${extendedPatient.relativeInfo.phone}`} className="flex items-center gap-1 text-primary font-bold text-sm mt-1">
                           <Phone size={14}/> {extendedPatient.relativeInfo.phone}
                        </a>
                     </div>
                     <button className="bg-white p-2 rounded-full shadow-sm text-primary hover:bg-green-50 border border-green-100">
                        <Phone size={20} />
                     </button>
                  </div>
               </div>
            )}
         </AccordionCard>

         {/* 4. THÔNG TIN VIỆN PHÍ (Accordian) */}
         <AccordionCard 
            title="Thông tin viện phí" 
            icon={<Wallet size={20} className="text-orange-500" />}
            rightElement={<span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">Tạm tính</span>}
         >
            {/* Financial Summary */}
            <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-xl p-4 text-white mb-4 shadow-lg relative overflow-hidden">
               <div className="relative z-10">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-gray-300 text-sm">Tổng chi phí</span>
                      <span className="text-2xl font-bold">{total.toLocaleString()} đ</span>
                   </div>
                   
                   {/* Progress Bar */}
                   <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${Math.min(percentPaid, 100)}%` }}></div>
                   </div>
                   
                   <div className="flex justify-between text-xs">
                      <div>
                         <span className="block text-gray-400">Đã tạm thu</span>
                         <span className="font-bold text-green-400">{paid.toLocaleString()} đ</span>
                      </div>
                      <div className="text-right">
                         <span className="block text-gray-400">Còn thiếu</span>
                         <span className="font-bold text-orange-400">{remaining.toLocaleString()} đ</span>
                      </div>
                   </div>
               </div>
               <Banknote className="absolute right-[-10px] bottom-[-10px] text-white opacity-5 w-24 h-24" />
            </div>

            {/* Top Services */}
            <div>
               <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">3 Dịch vụ cao nhất</h4>
               <div className="space-y-2">
                  {extendedPatient.topServices.map((svc, idx) => (
                     <div key={idx} className="flex justify-between items-start text-sm border-b border-gray-50 pb-2 last:border-0 last:pb-0">
                        <div className="flex-1 mr-2">
                           <span className="text-gray-800 font-medium line-clamp-1">{svc.name}</span>
                           <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <span>{svc.date}</span> • <span>{svc.performer}</span>
                           </div>
                        </div>
                        <span className="font-bold text-gray-700 whitespace-nowrap">{svc.cost.toLocaleString()}</span>
                     </div>
                  ))}
               </div>
            </div>
         </AccordionCard>

         {/* Change Doctor Modal */}
         {isDoctorModalOpen && (
            <ChangeDoctorModal 
               isOpen={isDoctorModalOpen}
               onClose={() => setIsDoctorModalOpen(false)}
               currentDoctor={attendingDoctor}
               onSave={handleSaveDoctor}
            />
         )}

      </div>
   );
};

const InfoBlock = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
   <div>
      <span className="text-xs text-gray-400 flex items-center gap-1 mb-0.5">{icon} {label}</span>
      <span className="text-sm font-medium text-gray-800">{value}</span>
   </div>
);

const DoctorRow = ({ role, name, icon, onEdit }: { role: string, name: string, icon: React.ReactNode, onEdit?: () => void }) => (
   <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2 text-gray-500">
         <span className="text-gray-400">{icon}</span>
         <span className="text-xs">{role}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-medium text-gray-800">{name}</span>
        {onEdit && (
            <button onClick={onEdit} className="text-primary hover:bg-green-50 p-1 rounded transition-colors">
                <Edit3 size={14} />
            </button>
        )}
      </div>
   </div>
);

const VisitHistoryModal = ({ isOpen, onClose, history }: { isOpen: boolean, onClose: () => void, history: VisitHistory[] }) => {
   const [selectedLabPDF, setSelectedLabPDF] = useState<LabResult | null>(null);
   const [selectedLabPACS, setSelectedLabPACS] = useState<LabResult | null>(null);

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fade-in">
         <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-slide-up">
            <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
               <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <History size={20} className="text-purple-500"/> Lịch sử khám chữa bệnh
               </h3>
               <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full">
                  <X size={20}/>
               </button>
            </div>
            
            <div className="p-4 overflow-y-auto space-y-4 bg-gray-50/30 flex-1">
               {history && history.length > 0 ? (
                  history.map((visit) => (
                     <div key={visit.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 relative overflow-hidden">
                        <div className={`absolute top-0 left-0 bottom-0 w-1 ${visit.type === 'Nội trú' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
                        
                        <div className="flex justify-between items-start mb-2 pl-2">
                           <div>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white mb-1 inline-block ${visit.type === 'Nội trú' ? 'bg-purple-500' : 'bg-blue-400'}`}>
                                 {visit.type}
                              </span>
                              <span className="text-xs text-gray-500 ml-2">{visit.date} {visit.dischargeDate ? `- ${visit.dischargeDate}` : ''}</span>
                           </div>
                           <span className="font-bold text-gray-800 text-sm whitespace-nowrap">
                              {visit.totalCost.toLocaleString()} đ
                           </span>
                        </div>

                        <div className="pl-2 space-y-1">
                           <h4 className="font-bold text-gray-800 text-sm leading-tight">{visit.diagnosis}</h4>
                           <p className="text-xs text-gray-500">
                              {visit.department} • BS. {visit.doctor}
                           </p>
                           {visit.dischargeStatus && (
                              <p className="text-xs text-gray-500 italic">
                                 Kết quả: {visit.dischargeStatus}
                              </p>
                           )}
                        </div>

                        {/* NEW: Lab Results List */}
                        {visit.labResults && visit.labResults.length > 0 && (
                           <div className="mt-3 pt-2 border-t border-gray-50">
                               <span className="text-[10px] uppercase font-bold text-gray-400 mb-2 block">Kết quả CLS ({visit.labResults.length})</span>
                               <div className="space-y-2">
                                   {visit.labResults.map(lab => (
                                       <div key={lab.id} className="bg-gray-50 rounded p-2 border border-gray-100 flex justify-between items-center">
                                            <div className="flex-1 mr-2">
                                                <div className="text-xs font-bold text-gray-700">{lab.name}</div>
                                                <div className="text-[10px] text-gray-500">{lab.conclusion || lab.value || 'Đã có kết quả'}</div>
                                            </div>
                                            <div className="flex gap-1">
                                                {lab.hasPDF && (
                                                    <button 
                                                        onClick={() => setSelectedLabPDF(lab)}
                                                        className="p-1.5 bg-white border border-blue-200 text-blue-600 rounded hover:bg-blue-50"
                                                        title="Xem PDF"
                                                    >
                                                        <FileText size={14} />
                                                    </button>
                                                )}
                                                {lab.hasPACS && (
                                                    <button 
                                                        onClick={() => setSelectedLabPACS(lab)}
                                                        className="p-1.5 bg-gray-800 border border-gray-900 text-white rounded hover:bg-gray-700"
                                                        title="Xem PACS"
                                                    >
                                                        <ImageIcon size={14} />
                                                    </button>
                                                )}
                                            </div>
                                       </div>
                                   ))}
                               </div>
                           </div>
                        )}
                        
                        {/* Fallback to counts if labResults details are missing but summary exists (legacy support) */}
                        {(!visit.labResults || visit.labResults.length === 0) && visit.labs && visit.labs.length > 0 && (
                           <div className="mt-3 pt-2 border-t border-gray-50 flex gap-2 pl-2 overflow-x-auto no-scrollbar">
                              {visit.labs.map((lab, idx) => (
                                 <div key={idx} className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded border border-gray-100 flex-shrink-0">
                                    <span className="text-[10px] text-gray-500">{lab.category}</span>
                                    <span className="text-xs font-bold text-gray-800">{lab.count}</span>
                                 </div>
                              ))}
                           </div>
                        )}
                     </div>
                  ))
               ) : (
                  <div className="text-center py-10 text-gray-400">
                     <History className="mx-auto mb-2 opacity-30" size={40} />
                     <p>Chưa có lịch sử khám.</p>
                  </div>
               )}
            </div>
            
            {/* Footer with Close Button */}
            <div className="p-3 bg-white border-t border-gray-100">
                <button 
                    onClick={onClose}
                    className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition"
                >
                    Đóng
                </button>
            </div>
         </div>

         {/* Sub Modals */}
         <PDFViewerModal 
            isOpen={!!selectedLabPDF} 
            onClose={() => setSelectedLabPDF(null)} 
            title={selectedLabPDF?.name || 'Chi tiết xét nghiệm'}
         />
         
         <PACSViewerModal
            isOpen={!!selectedLabPACS}
            onClose={() => setSelectedLabPACS(null)}
            title={selectedLabPACS?.name || 'Chẩn đoán hình ảnh'}
         />
      </div>
   );
};

const ChangeDoctorModal = ({ isOpen, onClose, currentDoctor, onSave }: { 
   isOpen: boolean; 
   onClose: () => void; 
   currentDoctor: string; 
   onSave: (doctor: string) => void;
}) => {
   const [selected, setSelected] = useState(currentDoctor);

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fade-in">
         <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl overflow-hidden animate-slide-up">
            <div className="bg-primary text-white p-4 flex justify-between items-center">
               <h3 className="font-bold text-lg flex items-center gap-2">
                  <UserCheck size={20}/> Đổi Bác sĩ điều trị
               </h3>
               <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full">
                  <X size={20} />
               </button>
            </div>
            
            <div className="p-4 max-h-[60vh] overflow-y-auto">
               <p className="text-sm text-gray-500 mb-3">Chọn bác sĩ phụ trách mới:</p>
               <div className="space-y-2">
                  {MOCK_DOCTORS.map((doc, idx) => (
                     <button
                        key={idx}
                        onClick={() => setSelected(doc)}
                        className={`w-full text-left p-3 rounded-lg border flex items-center justify-between transition ${
                           selected === doc 
                           ? 'bg-green-50 border-primary text-primary font-bold' 
                           : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                     >
                        <span className="flex items-center gap-2">
                           <User size={16} className={selected === doc ? 'text-primary' : 'text-gray-400'}/>
                           {doc}
                        </span>
                        {selected === doc && <CheckCircle size={18} className="text-primary"/>}
                     </button>
                  ))}
               </div>
               
               <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                  <button 
                     onClick={onClose}
                     className="flex-1 py-2.5 rounded-lg border border-gray-300 text-gray-600 font-medium hover:bg-gray-50"
                  >
                     Hủy
                  </button>
                  <button 
                     onClick={() => onSave(selected)}
                     className="flex-1 py-2.5 rounded-lg bg-primary text-white font-bold hover:bg-green-700 shadow-sm"
                  >
                     Lưu thay đổi
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export default PatientDetailPage;
