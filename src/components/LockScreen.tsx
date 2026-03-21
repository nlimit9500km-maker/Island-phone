import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Flashlight, Camera } from 'lucide-react';

interface LockScreenProps {
  onUnlock: () => void;
  key?: string;
}

export function LockScreen({ onUnlock }: LockScreenProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', weekday: 'long' };
    return date.toLocaleDateString('zh-CN', options);
  };

  return (
    <motion.div
      className="absolute inset-0 z-50 flex flex-col items-center text-white cursor-grab active:cursor-grabbing"
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={(e, info) => {
        if (info.offset.y < -100 || info.velocity.y < -500) {
          onUnlock();
        }
      }}
      exit={{ y: '-100%', opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
    >
      {/* Top: Lock Icon */}
      <div className="mt-14 mb-2">
        <Lock size={24} strokeWidth={2.5} />
      </div>

      {/* Date & Time */}
      <div className="text-xl font-medium tracking-wide drop-shadow-md">
        {formatDate(time)}
      </div>
      <div className="text-[80px] font-light leading-none tracking-tight drop-shadow-lg mt-1">
        {formatTime(time)}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-12 w-full px-12 flex justify-between">
        <div className="w-12 h-12 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center cursor-pointer active:bg-white/30 transition-colors">
          <Flashlight size={24} className="text-white" />
        </div>
        <div className="w-12 h-12 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center cursor-pointer active:bg-white/30 transition-colors">
          <Camera size={24} className="text-white" />
        </div>
      </div>

      {/* Swipe indicator text */}
      <div className="absolute bottom-6 flex flex-col items-center w-full pointer-events-none">
        <span className="text-[13px] font-medium mb-2 drop-shadow-md opacity-90 tracking-wide">向上轻扫以打开</span>
      </div>
    </motion.div>
  );
}
