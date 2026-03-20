import { Wifi, Battery, Signal } from 'lucide-react';
import { useState, useEffect } from 'react';

export function StatusBar({ isDark = false }: { isDark?: boolean }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`w-full pt-4 pb-2 flex items-center justify-between px-8 text-[15px] font-semibold z-[70] absolute top-0 inset-x-0 pointer-events-none transition-colors duration-300 ${isDark ? 'text-black' : 'text-white'}`}>
      <div className="w-16 text-center">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
      </div>
      <div className="flex items-center space-x-1.5 w-16 justify-end">
        <Signal size={16} className="fill-current" />
        <Wifi size={16} />
        <Battery size={20} className="fill-current opacity-80" />
      </div>
    </div>
  );
}
