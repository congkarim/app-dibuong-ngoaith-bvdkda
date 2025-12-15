import React, { useState } from 'react';
import { MOCK_LABS } from '../constants';
import { LabResult, LabCategory, Patient } from '../types';
import { 
  FileText, Activity, AlertCircle, CheckCircle, Clock, 
  ImageIcon, ArrowUpRight, Calendar
} from '../components/Icons';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { PDFViewerModal } from '../components/PDFViewerModal';
import { PACSViewerModal } from '../components/PACSViewerModal';

interface Props {
  patient: Patient;
}

type TimeRange = 'All' | 'Today' | '48h' | '7d';

const PatientLabsPage: React.FC<Props> = ({ patient }) => {
  const [filter, setFilter] = useState<LabCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Abnormal'>('All');
  const [timeFilter, setTimeFilter] = useState<TimeRange>('All');
  const [selectedLabPDF, setSelectedLabPDF] = useState<LabResult | null>(null);
  const [selectedLabPACS, setSelectedLabPACS] = useState<LabResult | null>(null);

  const stats = {
    total: MOCK_LABS.length,
    waiting: MOCK_LABS.filter(l => l.status === 'Waiting').length,
    abnormal: MOCK_LABS.filter(l => l.status === 'Abnormal').length,
  };

  // Helper to parse "HH:mm DD/MM" string to Date object
  // Assumes current year (2024 from mock data context)
  const parseLabDate = (timeStr: string) => {
    try {
      const [time, datePart] = timeStr.split(' ');
      const [day, month] = datePart.split('/');
      // Mock year 2024
      return new Date(2024, parseInt(month) - 1, parseInt(day), ...time.split(':').map(Number));
    } catch (e) {
      return new Date(); // Fallback
    }
  };

  const filteredLabs = MOCK_LABS.filter(lab => {
    // 1. Category Filter
    if (filter !== 'All' && lab.category !== filter) return false;
    
    // 2. Status Filter
    if (statusFilter === 'Abnormal' && lab.status !== 'Abnormal') return false;
    
    // 3. Time Filter
    if (timeFilter !== 'All') {
       const labDate = parseLabDate(lab.requestTime);
       // Mock "Current Time" as noon on May 21st, 2024 (matching mock data)
       const NOW = new Date(2024, 4, 21, 12, 0); 
       const diffHours = (NOW.getTime() - labDate.getTime()) / (1000 * 60 * 60);

       if (timeFilter === 'Today') {
          return labDate.getDate() === NOW.getDate() && labDate.getMonth() === NOW.getMonth();
       }
       if (timeFilter === '48h') {
          return diffHours <= 48 && diffHours >= 0;
       }
       if (timeFilter === '7d') {
          return diffHours <= (7 * 24) && diffHours >= 0;
       }
    }

    return true;
  });

  return (
    <div className="bg-surface min-h-full pb-20">
      
      {/* A. Overview Dashboard */}
      <div className="bg-white p-4 mb-2 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Tổng quan (24h)</h3>
        <div className="grid grid-cols-3 gap-3 mb-4">
           <StatCard label="Tổng số" value={stats.total} color="bg-blue-50 text-blue-700" />
           <StatCard label="Chờ KQ" value={stats.waiting} color="bg-gray-100 text-gray-600" />
           <StatCard label="Bất thường" value={stats.abnormal} color="bg-red-50 text-red-600" alert />
        </div>
        
        {/* Quick Trend Sparkline */}
        <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
           <div className="flex-1">
              <span className="text-xs text-gray-500 block">WBC (Bạch cầu)</span>
              <span className="text-lg font-bold text-red-600">18.5 <span className="text-xs font-normal text-gray-400">G/L</span></span>
           </div>
           <div className="w-24 h-10">
              <Sparkline data={[10, 12, 14, 15, 18.5]} color="#DC2626" />
           </div>
           <div className="w-[1px] h-8 bg-gray-200"></div>
           <div className="flex-1">
              <span className="text-xs text-gray-500 block">CRP</span>
              <span className="text-lg font-bold text-red-600">125 <span className="text-xs font-normal text-gray-400">mg/L</span></span>
           </div>
           <div className="w-24 h-10">
              <Sparkline data={[40, 60, 90, 110, 125]} color="#DC2626" />
           </div>
        </div>
      </div>

      {/* B. Filter Controls */}
      <div className="sticky top-0 bg-surface z-10 pt-2 pb-2 px-4 shadow-sm backdrop-blur-sm bg-opacity-90">
         
         {/* Time Filter Row */}
         <div className="flex gap-2 overflow-x-auto no-scrollbar mb-2 pb-1 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 self-center flex-shrink-0 mr-1 flex items-center gap-1">
              <Calendar size={12}/> Thời gian:
            </span>
            <FilterPill label="Tất cả" active={timeFilter === 'All'} onClick={() => setTimeFilter('All')} />
            <FilterPill label="Hôm nay" active={timeFilter === 'Today'} onClick={() => setTimeFilter('Today')} />
            <FilterPill label="48 giờ" active={timeFilter === '48h'} onClick={() => setTimeFilter('48h')} />
            <FilterPill label="7 ngày" active={timeFilter === '7d'} onClick={() => setTimeFilter('7d')} />
         </div>

         {/* Category Filter Row */}
         <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <FilterPill label="Tất cả" active={filter === 'All'} onClick={() => setFilter('All')} />
            <FilterPill label="Huyết học" active={filter === 'Hematology'} onClick={() => setFilter('Hematology')} />
            <FilterPill label="Sinh hoá" active={filter === 'Biochemistry'} onClick={() => setFilter('Biochemistry')} />
            <FilterPill label="CĐHA" active={filter === 'Imaging'} onClick={() => setFilter('Imaging')} />
         </div>

         <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">Kết quả ({filteredLabs.length})</span>
            <button 
              onClick={() => setStatusFilter(prev => prev === 'All' ? 'Abnormal' : 'All')}
              className={`text-xs flex items-center gap-1 px-2 py-1 rounded border ${statusFilter === 'Abnormal' ? 'bg-red-100 border-red-200 text-red-700' : 'bg-white border-gray-300 text-gray-600'}`}
            >
               <AlertCircle size={12} /> Chỉ xem bất thường
            </button>
         </div>
      </div>

      {/* C. Lab List */}
      <div className="px-4 space-y-3 mt-2">
        {filteredLabs.map(lab => (
          <LabCard 
            key={lab.id} 
            lab={lab} 
            onOpenPDF={() => setSelectedLabPDF(lab)}
            onOpenPACS={() => setSelectedLabPACS(lab)}
          />
        ))}
        {filteredLabs.length === 0 && (
          <div className="text-center py-10 text-gray-400">
             <FileText className="mx-auto mb-2 opacity-30" size={40} />
             <p>Không tìm thấy kết quả phù hợp</p>
          </div>
        )}
      </div>

      {/* D. Modals */}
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

/* --- Sub Components --- */

const StatCard = ({ label, value, color, alert }: { label: string, value: number, color: string, alert?: boolean }) => (
  <div className={`rounded-xl p-3 flex flex-col items-center justify-center border border-transparent ${color} ${alert ? 'border-red-100' : ''}`}>
    <span className="text-2xl font-bold">{value}</span>
    <span className="text-xs font-medium opacity-80">{label}</span>
  </div>
);

const Sparkline = ({ data, color }: { data: number[], color: string }) => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={data.map((v, i) => ({ i, v }))}>
      <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
    </LineChart>
  </ResponsiveContainer>
);

const FilterPill = ({ label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
      active ? 'bg-secondary text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'
    }`}
  >
    {label}
  </button>
);

interface LabCardProps {
  lab: LabResult;
  onOpenPDF: () => void;
  onOpenPACS: () => void;
}

const LabCard: React.FC<LabCardProps> = ({ lab, onOpenPDF, onOpenPACS }) => {
  const isAbnormal = lab.status === 'Abnormal';
  const isWaiting = lab.status === 'Waiting';

  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${
      isAbnormal ? 'border-l-red-500' : isWaiting ? 'border-l-gray-300' : 'border-l-green-500'
    }`}>
       {/* Top Row: Name + Status Icon */}
       <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className={`font-bold text-gray-800 ${isAbnormal ? 'text-red-700' : ''}`}>{lab.name}</h4>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
               <Clock size={12} />
               <span>Chỉ định: {lab.requestTime}</span>
            </div>
          </div>
          <div>
            {isAbnormal && <AlertCircle className="text-red-500" size={20} />}
            {lab.status === 'Completed' && <CheckCircle className="text-green-500" size={20} />}
            {isWaiting && <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-gray-500 animate-spin"></div>}
          </div>
       </div>

       {/* Middle: Value & Conclusion */}
       {!isWaiting && (
         <div className="mb-3 bg-gray-50 p-2 rounded border border-gray-100">
            {lab.value && (
              <div className="flex justify-between items-baseline mb-1">
                 <span className="text-sm font-medium text-gray-600">Kết quả:</span>
                 <span className={`text-lg font-bold ${isAbnormal ? 'text-red-600' : 'text-gray-900'}`}>
                    {lab.value} <span className="text-xs font-normal text-gray-500">{lab.unit}</span>
                 </span>
              </div>
            )}
            {lab.conclusion && (
               <p className={`text-xs italic ${isAbnormal ? 'text-red-600' : 'text-gray-500'}`}>
                  "{lab.conclusion}"
               </p>
            )}
         </div>
       )}

       {/* Actions */}
       <div className="flex gap-2 justify-end mt-2 pt-2 border-t border-gray-50">
          {lab.hasPDF && (
            <button onClick={onOpenPDF} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-secondary text-xs font-bold rounded hover:bg-blue-100 transition">
               <FileText size={14} />
               Xem PDF
            </button>
          )}
          {lab.hasPACS && (
            <button onClick={onOpenPACS} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 text-white text-xs font-bold rounded hover:bg-black transition">
               <ImageIcon size={14} />
               Xem PACS
            </button>
          )}
          {isWaiting && <span className="text-xs text-gray-400 italic py-1.5">Đang xử lý...</span>}
       </div>
    </div>
  );
};

export default PatientLabsPage;