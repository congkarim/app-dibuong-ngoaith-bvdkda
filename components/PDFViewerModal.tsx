import React from 'react';
import { X, Download, FileText } from './Icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export const PDFViewerModal: React.FC<Props> = ({ isOpen, onClose, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white w-full h-[90vh] max-w-2xl rounded-lg shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-800 truncate pr-4">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Content (Simulated PDF) */}
        <div className="flex-1 bg-gray-100 overflow-y-auto p-4 flex flex-col items-center">
          <div className="bg-white shadow-md p-8 w-full min-h-[500px] mb-4">
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold">DA</div>
                <div>
                  <div className="text-xs text-gray-500">BVĐK ĐÔNG ANH</div>
                  <div className="font-bold text-sm">PHIẾU KẾT QUẢ XÉT NGHIỆM</div>
                </div>
              </div>
              <div className="text-xs text-right">
                <div>Mã BN: 240901</div>
                <div>Ngày: 21/05/2024</div>
              </div>
            </div>
            
            <div className="space-y-4">
               <div className="h-4 bg-gray-200 w-3/4 rounded animate-pulse"></div>
               <div className="h-4 bg-gray-200 w-full rounded animate-pulse"></div>
               <div className="h-4 bg-gray-200 w-5/6 rounded animate-pulse"></div>
               <div className="h-32 bg-gray-100 border border-gray-200 rounded p-4 flex items-center justify-center text-gray-400">
                  <FileText size={48} />
                  <span className="ml-2">Nội dung kết quả chi tiết...</span>
               </div>
               <div className="h-4 bg-gray-200 w-1/2 rounded animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end gap-3 bg-white">
           <button className="flex items-center gap-2 px-4 py-2 text-primary font-medium border border-primary rounded-lg hover:bg-green-50">
             <Download size={18} /> Tải về
           </button>
           <button onClick={onClose} className="px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-green-700">
             Đóng
           </button>
        </div>
      </div>
    </div>
  );
};