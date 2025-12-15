import React from 'react';
import { X, Activity } from './Icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export const PACSViewerModal: React.FC<Props> = ({ isOpen, onClose, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col text-white">
      {/* Viewer Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900 border-b border-gray-700">
        <div className="flex flex-col">
           <span className="font-semibold text-lg">{title}</span>
           <span className="text-xs text-gray-400">PACS Viewer v2.0 - BVĐK Đông Anh</span>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full">
          <X size={24} className="text-white" />
        </button>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 flex relative">
         {/* Tools Sidebar */}
         <div className="w-14 bg-gray-900 border-r border-gray-700 flex flex-col items-center py-4 gap-6">
            <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center cursor-pointer hover:bg-secondary text-xs">WW/WL</div>
            <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center cursor-pointer hover:bg-secondary text-xs">Zoom</div>
            <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center cursor-pointer hover:bg-secondary text-xs">Pan</div>
            <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center cursor-pointer hover:bg-secondary text-xs">Ruler</div>
         </div>

         {/* Image Area */}
         <div className="flex-1 bg-black flex items-center justify-center relative overflow-hidden">
            {/* Grid lines simulating medical imaging grid */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" 
                 style={{backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
            </div>
            
            <div className="text-center">
              <div className="w-64 h-64 border-2 border-gray-700 rounded-lg flex items-center justify-center bg-gray-900 mx-auto mb-4">
                 <img 
                   src="https://picsum.photos/400/400?grayscale" 
                   alt="X-Ray Placeholder" 
                   className="opacity-70 max-w-full max-h-full"
                 />
              </div>
              <p className="text-gray-500 text-sm animate-pulse">Loading High-Res DICOM Stream...</p>
            </div>

            {/* Overlays */}
            <div className="absolute top-4 left-4 text-xs text-yellow-400 font-mono">
               <p>KV: 120</p>
               <p>mAs: 150</p>
            </div>
            <div className="absolute bottom-4 right-4 text-xs text-white font-mono text-right">
               <p>Img: 5/124</p>
               <p>Series: 2</p>
            </div>
         </div>
      </div>
    </div>
  );
};