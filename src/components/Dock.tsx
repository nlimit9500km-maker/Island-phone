import { MessageSquare, Camera, Home, MoreHorizontal } from 'lucide-react';
import { motion } from 'motion/react';

interface DockProps {
  onHomeClick: () => void;
  onSmsClick: () => void;
  onCameraClick: () => void;
  currentPage: number;
  totalPages: number;
}

export function Dock({ onHomeClick, onSmsClick, onCameraClick, currentPage, totalPages }: DockProps) {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/80 to-black/40 backdrop-blur-xl border-t border-white/5 flex items-end justify-between px-2 pb-6">
      {/* Left: Large SMS Action Button */}
      <button 
        onClick={onSmsClick}
        className="flex flex-col items-center justify-center w-20 h-16 active:scale-95 transition-transform group"
      >
        <div className="bg-white/10 hover:bg-white/20 p-3 rounded-xl border border-white/10 shadow-inner transition-colors">
          <MessageSquare size={24} className="text-white/90" />
        </div>
        <span className="text-[10px] text-white/60 mt-1 font-light">Messages</span>
      </button>

      {/* Center: Utility Area */}
      <div className="flex-1 flex flex-col items-center justify-center mb-2">
        <div className="flex items-center space-x-6 mb-3">
          <button onClick={onSmsClick} className="text-white/40 hover:text-white active:scale-90 transition-all">
            <MessageSquare size={14} />
          </button>
          <button onClick={onHomeClick} className="text-white/40 hover:text-white active:scale-90 transition-all">
            <Home size={14} />
          </button>
        </div>
        
        {/* Page Indicator */}
        <div className="flex space-x-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <div 
              key={i} 
              className={`w-1 h-1 rounded-full transition-all duration-500 ${
                i === currentPage ? 'bg-white scale-125 shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'bg-white/20'
              }`} 
            />
          ))}
        </div>
      </div>

      {/* Right: Large Camera Action Button */}
      <button 
        onClick={onCameraClick}
        className="flex flex-col items-center justify-center w-20 h-16 active:scale-95 transition-transform group"
      >
        <div className="bg-white/10 hover:bg-white/20 p-3 rounded-xl border border-white/10 shadow-inner transition-colors">
          <Camera size={24} className="text-white/90" />
        </div>
        <span className="text-[10px] text-white/60 mt-1 font-light">Camera</span>
      </button>
    </div>
  );
}
