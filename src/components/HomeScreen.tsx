import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Book, Settings, Paintbrush, Camera, Home, MoreHorizontal, Globe, Music, Mail, Calendar, Phone, MapPin, Calculator, Clock } from 'lucide-react';

interface HomeScreenProps {
  onOpenApp: (app: 'chat' | 'worldbook' | 'settings' | 'renovation') => void;
}

export function HomeScreen({ onOpenApp }: HomeScreenProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pages = [
    // Page 1
    [
      { id: 'chat', icon: <MessageSquare size={32} className="text-white" />, label: 'Chat', color: 'bg-green-500' },
      { id: 'worldbook', icon: <Book size={32} className="text-white" />, label: 'Worldbook', color: 'bg-purple-500' },
      { id: 'renovation', icon: <Paintbrush size={32} className="text-white" />, label: 'Renovation', color: 'bg-blue-400' },
    ],
    // Page 2
    [
      { id: 'browser', icon: <Globe size={32} className="text-white" />, label: 'Browser', color: 'bg-blue-600' },
      { id: 'music', icon: <Music size={32} className="text-white" />, label: 'Music', color: 'bg-pink-500' },
      { id: 'mail', icon: <Mail size={32} className="text-white" />, label: 'Mail', color: 'bg-red-400' },
      { id: 'calendar', icon: <Calendar size={32} className="text-white" />, label: 'Calendar', color: 'bg-orange-500' },
    ],
    // Page 3
    [
      { id: 'phone', icon: <Phone size={32} className="text-white" />, label: 'Phone', color: 'bg-green-600' },
      { id: 'maps', icon: <MapPin size={32} className="text-white" />, label: 'Maps', color: 'bg-emerald-500' },
      { id: 'calc', icon: <Calculator size={32} className="text-white" />, label: 'Calculator', color: 'bg-gray-500' },
      { id: 'clock', icon: <Clock size={32} className="text-white" />, label: 'Clock', color: 'bg-indigo-500' },
    ]
  ];

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -50 && currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    } else if (info.offset.x > 50 && currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* App Grid with Swipe Support */}
      <div className="flex-1 relative">
        <motion.div 
          className="absolute inset-0 flex"
          animate={{ x: `-${currentPage * 100}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
        >
          {pages.map((page, pageIdx) => (
            <div key={pageIdx} className="w-full h-full flex-shrink-0 flex flex-col">
              {/* Split Layout Clock Widget - Only on Page 1 */}
              {pageIdx === 0 && (
                <div className="pt-4 pb-10 px-8">
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-between items-end text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                  >
                    {/* Left: Weekday and Date */}
                    <div className="flex flex-col items-center">
                      <span className="text-xl font-medium tracking-wide">
                        {time.toLocaleDateString('zh-CN', { weekday: 'long' })}
                      </span>
                      <div className="text-sm font-light opacity-80 tracking-[0.18em] flex items-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                          <path d="M12 12c-4-4-10-4-10 0 0 4 6 8 10 8" />
                          <path d="M12 12c-2-2-6-2-6 0 0 2 4 4 6 4" />
                        </svg>
                        <span>{time.getMonth() + 1}月{time.getDate()}日</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="ml-2 scale-x-[-1]">
                          <path d="M12 12c-4-4-10-4-10 0 0 4 6 8 10 8" />
                          <path d="M12 12c-2-2-6-2-6 0 0 2 4 4 6 4" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Right: Time */}
                    <span className="text-6xl font-light tracking-[0.05em]">
                      {time.getHours().toString().padStart(2, '0')}:{time.getMinutes().toString().padStart(2, '0')}
                    </span>
                  </motion.div>
                </div>
              )}

              <div className={`flex-1 p-6 grid grid-cols-4 gap-4 content-start ${pageIdx !== 0 ? 'pt-16' : ''}`}>
                {page.map((app) => (
                  <AppIcon 
                    key={app.id} 
                    icon={app.icon} 
                    label={app.label} 
                    color={app.color} 
                    onClick={() => onOpenApp(app.id as any)} 
                  />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* BlackBerry Q20 Inspired Dock */}
      <div className="px-2 pb-10">
        <div className="h-14 bg-black/40 backdrop-blur-2xl rounded-[1.5rem] border border-white/10 flex items-center justify-between px-4 shadow-2xl relative overflow-hidden">
          {/* Subtle gradient overlay for a more "hardware" feel */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
          
          {/* Left: SMS */}
          <button 
            className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl transition-all active:scale-90 z-10"
            onClick={() => onOpenApp('chat')}
            title="Messages"
          >
            <MessageSquare size={24} className="text-white/90" />
          </button>

          {/* Center: Settings (Moved here), Home, Dots */}
          <div className="flex items-center space-x-3 bg-white/5 px-3 py-1.5 rounded-2xl border border-white/5 z-10">
            <button 
              className="p-1 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => onOpenApp('settings')}
              title="Settings"
            >
              <Settings size={14} className="text-white/70" />
            </button>
            <div className="w-px h-3 bg-white/10" />
            <button 
              className="p-1 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => {
                setCurrentPage(0);
                onOpenApp('home' as any);
              }}
              title="Home"
            >
              <Home size={16} className="text-white/90" />
            </button>
            <div className="w-px h-3 bg-white/10" />
            <div className="flex space-x-1 items-center">
              {pages.map((_, idx) => (
                <div 
                  key={idx}
                  className={`rounded-full transition-all duration-300 ${
                    idx === currentPage 
                      ? 'w-1.5 h-1.5 bg-white/90 shadow-[0_0_4px_rgba(255,255,255,0.5)]' 
                      : 'w-1 h-1 bg-white/20'
                  }`} 
                />
              ))}
            </div>
          </div>

          {/* Right: Camera */}
          <button 
            className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl transition-all active:scale-90 z-10"
            title="Camera"
          >
            <Camera size={24} className="text-white/90" />
          </button>
        </div>
      </div>
    </div>
  );
}

function AppIcon({ icon, label, color, onClick }: any) {
  return (
    <div className="flex flex-col items-center space-y-2 cursor-pointer group" onClick={onClick}>
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-transform ${color}`}>
        {icon}
      </div>
      <span className="text-xs text-white font-medium drop-shadow-md">{label}</span>
    </div>
  );
}
