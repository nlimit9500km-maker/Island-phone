import { Wifi, Battery, Signal } from 'lucide-react';
import { useState, useEffect } from 'react';

export function StatusBar({ isDark = false, isLockScreen = false }: { isDark?: boolean, isLockScreen?: boolean }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`w-full pt-3.5 pb-2 flex items-center justify-between px-6 text-[15px] font-semibold z-[70] absolute top-0 inset-x-0 pointer-events-none transition-colors duration-300 ${isDark ? 'text-black' : 'text-white'}`}>
      <div className="w-16 text-center pl-2 tracking-tight">
        {!isLockScreen && time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
      </div>
      <div className="flex items-center space-x-1.5 pr-1">
        <Signal size={16} className="fill-current" />
        <Wifi size={16} strokeWidth={2.5} />
        <div className="relative flex items-center">
          <Battery size={24} className="fill-current opacity-90" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}
