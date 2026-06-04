import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Reorder } from "motion/react";
import {
  MessageSquare,
  Book,
  Settings,
  Paintbrush,
  Camera,
  Home,
  Globe,
  Music,
  Mail,
  Calendar,
  Phone,
  MapPin,
  Calculator,
  Clock,
  Plus,
  X,
  Lock,
  Unlock,
  CloudSun,
  Activity,
  Heart,
  Image as ImageIcon
} from "lucide-react";
import { useLocalStorage } from "../hooks/useLocalStorage";

interface HomeScreenProps {
  onOpenApp: (app: "chat" | "worldbook" | "settings" | "renovation" | "music") => void;
}

export function HomeScreen({ onOpenApp }: HomeScreenProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [time, setTime] = useState(new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [showWidgetModal, setShowWidgetModal] = useState(false);
  const [lockedApps, setLockedApps] = useLocalStorage<string[]>("locked_apps", []);
  const [appToUnlock, setAppToUnlock] = useState<string | null>(null);

  // Store layout in local storage
  const [pages, setPages] = useLocalStorage<any[][]>("app_layout", [
    // Page 1
    [
      {
        id: "chat",
        iconName: "MessageSquare",
        label: "Chat",
        color: "bg-green-500",
      },
      {
        id: "worldbook",
        iconName: "Book",
        label: "Worldbook",
        color: "bg-purple-500",
      },
      {
        id: "renovation",
        iconName: "Paintbrush",
        label: "Renovation",
        color: "bg-blue-400",
      },
    ],
    // Page 2
    [
      {
        id: "browser",
        iconName: "Globe",
        label: "Browser",
        color: "bg-blue-600",
      },
      { id: "music", iconName: "Music", label: "Music", color: "bg-pink-500" },
      { id: "mail", iconName: "Mail", label: "Mail", color: "bg-red-400" },
      {
        id: "calendar",
        iconName: "Calendar",
        label: "Calendar",
        color: "bg-orange-500",
      },
    ],
    // Page 3
    [
      { id: "phone", iconName: "Phone", label: "Phone", color: "bg-green-600" },
      {
        id: "maps",
        iconName: "MapPin",
        label: "Maps",
        color: "bg-emerald-500",
      },
      {
        id: "calc",
        iconName: "Calculator",
        label: "Calculator",
        color: "bg-gray-500",
      },
      {
        id: "clock",
        iconName: "Clock",
        label: "Clock",
        color: "bg-indigo-500",
      },
    ],
  ]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -50 && currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    } else if (info.offset.x > 50 && currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleRemoveApp = (pageIdx: number, appId: string) => {
    const newPages = [...pages];
    newPages[pageIdx] = newPages[pageIdx].filter((app) => app.id !== appId);
    setPages(newPages);
  };

  const handleReorder = (pageIdx: number, newOrder: any[]) => {
    const newPages = [...pages];
    newPages[pageIdx] = newOrder;
    setPages(newPages);
  };

  return (
    <div
      className="flex-1 flex flex-col h-full overflow-hidden"
      onClick={() => {
        if (isEditing) setIsEditing(false);
      }}
    >
      {showWidgetModal && (
        <WidgetModal
          onClose={() => setShowWidgetModal(false)}
          onAdd={(widgetDef: any) => {
            const newApp = {
              id: `widget_${Date.now()}`,
              type: "widget",
              widgetType: widgetDef.type,
              size: widgetDef.size,
            };
            const newPages = [...pages];
            newPages[currentPage] = [...newPages[currentPage], newApp];
            setPages(newPages);
            setShowWidgetModal(false);
          }}
        />
      )}
      {/* Edit Mode Header */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-8 left-6 z-50 bg-white/20 backdrop-blur-md w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setShowWidgetModal(true);
            }}
          >
            <Plus size={20} className="text-white" strokeWidth={2.5} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-8 right-6 z-50 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(false);
            }}
          >
            <span className="text-white text-sm font-medium">完成</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* App Grid with Swipe Support */}
      <div className="flex-1 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 flex"
          animate={{ x: `-${currentPage * 100}%` }}
          transition={{ type: "spring", stiffness: 220, damping: 26, mass: 0.8 }}
          drag={!isEditing ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          onDragEnd={handleDragEnd}
          style={{ willChange: "transform" }}
        >
        {pages.map((page, pageIdx) => (
          <div
            key={pageIdx}
            className="w-full h-full flex-shrink-0 flex flex-col"
          >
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
                      {time.toLocaleDateString("zh-CN", { weekday: "long" })}
                    </span>
                    <div className="text-sm font-light opacity-80 tracking-[0.18em] flex items-center">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mr-2"
                      >
                        <path d="M12 12c-4-4-10-4-10 0 0 4 6 8 10 8" />
                        <path d="M12 12c-2-2-6-2-6 0 0 2 4 4 6 4" />
                      </svg>
                      <span>
                        {time.getMonth() + 1}月{time.getDate()}日
                      </span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ml-2 scale-x-[-1]"
                      >
                        <path d="M12 12c-4-4-10-4-10 0 0 4 6 8 10 8" />
                        <path d="M12 12c-2-2-6-2-6 0 0 2 4 4 6 4" />
                      </svg>
                    </div>
                  </div>

                  {/* Right: Time */}
                  <span className="text-6xl font-light tracking-[0.05em]">
                    {time.getHours().toString().padStart(2, "0")}:
                    {time.getMinutes().toString().padStart(2, "0")}
                  </span>
                </motion.div>
              </div>
            )}

            <Reorder.Group
              axis="y"
              values={page}
              onReorder={(newOrder) => handleReorder(pageIdx, newOrder)}
              className={`flex-1 p-6 grid grid-cols-4 auto-rows-min gap-4 content-start ${pageIdx !== 0 ? "pt-16" : ""}`}
              style={{ listStyleType: "none", margin: 0, padding: "1.5rem" }}
            >
              {page.map((app) => (
                <Reorder.Item
                  key={app.id}
                  value={app}
                  drag={isEditing && !lockedApps.includes(app.id)}
                  className={
                    app.size === "2x2"
                      ? "col-span-2 row-span-2 min-h-[140px]"
                      : app.size === "4x2"
                        ? "col-span-4 row-span-2 min-h-[140px]"
                        : "col-span-1 row-span-1 min-h-[85px]"
                  }
                >
                  <AppIcon
                    app={app}
                    isEditing={isEditing}
                    isLocked={lockedApps.includes(app.id)}
                    onToggleLock={() => {
                      if (lockedApps.includes(app.id)) {
                        setLockedApps(lockedApps.filter((i) => i !== app.id));
                      } else {
                        setLockedApps([...lockedApps, app.id]);
                      }
                    }}
                    onLongPress={() => setIsEditing(true)}
                    onRemove={() => handleRemoveApp(pageIdx, app.id)}
                    onClick={() => {
                      if (!isEditing && app.type !== "widget") {
                        if (lockedApps.includes(app.id)) {
                          setAppToUnlock(app.id);
                        } else {
                          onOpenApp(app.id as any);
                        }
                      }
                    }}
                  />
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        ))}
      </motion.div>
    </div>

    {/* Custom Unlock Modal */}
    <AnimatePresence>
      {appToUnlock && (
        <motion.div 
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="absolute inset-0 z-[100] bg-black/50 backdrop-blur-3xl flex flex-col items-center justify-center text-white"
          onClick={() => setAppToUnlock(null)}
        >
          <div 
            className="flex flex-col items-center p-8 active:scale-95 transition-transform"
            onClick={(e) => {
              e.stopPropagation();
              onOpenApp(appToUnlock as any);
              setAppToUnlock(null);
            }}
          >
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mb-6 shadow-2xl border border-white/20 relative overflow-hidden backdrop-blur-md">
               <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
               <Lock size={32} className="text-white/90 drop-shadow-lg filter blur-[0.3px]" />
            </div>
            <h2 className="text-[22px] font-semibold mb-2 tracking-wide drop-shadow-md">应用已锁定</h2>
            <p className="text-sm font-light text-white/50 mb-10 tracking-widest uppercase">Tap to unlock</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>

      {/* BlackBerry Q20 Inspired Dock */}
      <div className="px-2 pb-10">
        <div className="h-14 bg-black/40 backdrop-blur-2xl rounded-[1.5rem] border border-white/10 flex items-center justify-between px-4 shadow-2xl relative overflow-hidden">
          {/* Subtle gradient overlay for a more "hardware" feel */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

          {/* Left: SMS */}
          <button
            className="w-12 h-12 flex items-center justify-center hover:bg-white/10 rounded-xl transition-all active:scale-90 z-10"
            onClick={() => onOpenApp("chat")}
            title="Messages"
          >
            <MessageSquare size={24} className="text-white/90" />
          </button>

          {/* Center: Settings (Moved here), Home, Dots */}
          <div className="flex items-center space-x-3 bg-white/5 px-3 py-1.5 rounded-2xl border border-white/5 z-10">
            <button
              className="p-1 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => onOpenApp("settings")}
              title="Settings"
            >
              <Settings size={14} className="text-white/70" />
            </button>
            <div className="w-px h-3 bg-white/10" />
            <button
              className="p-1 hover:bg-white/10 rounded-md transition-colors"
              onClick={() => {
                if (isEditing) setIsEditing(false);
                setCurrentPage(0);
                onOpenApp("home" as any);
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
                      ? "w-1.5 h-1.5 bg-white/90 shadow-[0_0_4px_rgba(255,255,255,0.5)]"
                      : "w-1 h-1 bg-white/20"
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

function AppIcon({ app, isEditing, isLocked, onToggleLock, onClick, onLongPress, onRemove }: any) {
  const timerRef = useRef<any>(null);

  const startLongPress = () => {
    timerRef.current = setTimeout(() => {
      onLongPress();
    }, 500);
  };

  const cancelLongPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  const randomDelay = Math.random() * -0.3;

  return (
    <motion.div
      className={`flex flex-col items-center space-y-2 cursor-pointer group relative ${app.type === "widget" ? "w-full h-full" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={startLongPress}
      onPointerUp={cancelLongPress}
      onPointerLeave={cancelLongPress}
      animate={
        isEditing
          ? {
              rotate: [-1.5, 1.5, -1.5],
              y: [-0.5, 0.5, -0.5],
            }
          : { rotate: 0, y: 0 }
      }
      transition={
        isEditing
          ? {
              duration: 0.3,
              repeat: Infinity,
              repeatType: "loop",
              ease: "linear",
              delay: randomDelay,
            }
          : {}
      }
    >
      {isEditing && (
        <div
          className="absolute -top-2 -left-2 bg-gray-200/90 backdrop-blur-md rounded-full p-1.5 shadow-md z-20 cursor-pointer active:bg-gray-300 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <X size={14} className="text-gray-700" strokeWidth={3} />
        </div>
      )}

      {isEditing && app.type !== "widget" && (
        <button
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white/30 backdrop-blur-xl border border-white/40 text-white text-[10px] font-medium px-2.5 py-1 rounded-full shadow-lg whitespace-nowrap z-20 flex items-center gap-1 active:bg-white/40 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onToggleLock();
          }}
        >
          {isLocked ? <Unlock size={10} strokeWidth={2.5} /> : <Lock size={10} strokeWidth={2.5} />}
          {isLocked ? "解锁" : "锁定"}
        </button>
      )}

      {app.type === "widget" ? (
        <WidgetRenderer app={app} isEditing={isEditing} />
      ) : (
        <>
          <div
            className="w-[62px] h-[62px] rounded-3xl flex items-center justify-center active:scale-95 transition-all overflow-hidden relative group-hover:opacity-100 opacity-90 border border-white/30 backdrop-blur-3xl bg-gradient-to-b from-white/20 to-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.12),inset_0_2px_4px_rgba(255,255,255,0.4)]"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            {React.createElement(getIconComponent(app.iconName), {
              size: 26,
              style: { color: getKoreanStyle(app.iconName) },
              className: "drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]",
            })}
            {!isEditing && isLocked && (
              <div className="absolute bottom-2 right-2 bg-black/20 backdrop-blur-xl rounded-full p-[3px] border border-white/20 shadow-sm">
                <Lock size={8} className="text-white/90" strokeWidth={3} />
              </div>
            )}
          </div>
          <span className="text-[11px] text-white/90 font-medium drop-shadow-md tracking-wider mt-2 opacity-90">
            {app.label}
          </span>
        </>
      )}
    </motion.div>
  );
}

function WidgetRenderer({ app, isEditing }: any) {
  const [isPlaying, setIsPlaying] = useState(false);
  const pointerEventsClass = isEditing
    ? "pointer-events-none"
    : "pointer-events-auto";

  if (app.widgetType === "photo") {
    return (
      <div
        className={`w-full h-full rounded-3xl overflow-hidden shadow-lg relative bg-white ${isEditing ? "disabled-drag" : ""} ${pointerEventsClass}`}
      >
        <img
          src="https://images.unsplash.com/photo-1542314831-c6a4d27ce66b?q=80&w=400&fit=crop"
          className="w-full h-full object-cover"
          alt="aesthetic"
          draggable={false}
        />
        <div className="absolute inset-x-0 bottom-0 py-3 px-4 bg-gradient-to-t from-black/50 to-transparent">
           <span className="text-white text-xs font-semibold drop-shadow-md">Memories</span>
        </div>
      </div>
    );
  }
  if (app.widgetType === "fitness") {
    return (
      <div
        className={`w-full h-full rounded-3xl bg-[#1c1c1e] shadow-[0_8px_16px_rgba(0,0,0,0.3)] p-4 flex flex-col items-center justify-center ${isEditing ? "disabled-drag" : ""} ${pointerEventsClass}`}
      >
        <div className="relative w-[85%] h-[85%]">
           {/* Outer Ring */}
           <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]">
             <circle cx="50" cy="50" r="40" fill="none" stroke="#4c1d2e" strokeWidth="12" strokeLinecap="round" />
             <circle cx="50" cy="50" r="40" fill="none" stroke="#f43f5e" strokeWidth="12" strokeDasharray="251" strokeDashoffset="50" strokeLinecap="round" className="animate-[spin_4s_ease-out_forwards]" />
             
             {/* Middle Ring */}
             <circle cx="50" cy="50" r="26" fill="none" stroke="#1f4124" strokeWidth="12" strokeLinecap="round" />
             <circle cx="50" cy="50" r="26" fill="none" stroke="#4ade80" strokeWidth="12" strokeDasharray="163" strokeDashoffset="40" strokeLinecap="round" />
             
             {/* Inner Ring */}
             <circle cx="50" cy="50" r="12" fill="none" stroke="#1e3a5f" strokeWidth="12" strokeLinecap="round" />
             <circle cx="50" cy="50" r="12" fill="none" stroke="#60a5fa" strokeWidth="12" strokeDasharray="75" strokeDashoffset="20" strokeLinecap="round" />
           </svg>
           <Activity size={12} className="absolute inset-0 m-auto text-white/90 drop-shadow-md" />
        </div>
      </div>
    );
  }
  if (app.widgetType === "weather") {
    return (
      <div
        className={`w-full h-full rounded-3xl bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg p-5 flex text-white ${isEditing ? "disabled-drag" : ""} ${pointerEventsClass}`}
      >
        <div className="flex-1 flex flex-col justify-between">
           <div>
             <span className="text-sm font-semibold tracking-wide block drop-shadow-sm">Shanghai</span>
             <span className="text-4xl font-light tracking-tighter drop-shadow-md mt-1 block">22°</span>
           </div>
           <span className="text-xs font-medium tracking-wide drop-shadow-sm">Cloudy</span>
        </div>
        <div className="flex flex-col items-end justify-between">
           <CloudSun size={36} fill="#eff6ff" className="text-yellow-300 drop-shadow-lg" strokeWidth={1} />
           <div className="flex flex-col items-end text-[11px] font-medium opacity-90 tracking-wide drop-shadow-sm">
             <span>H: 26°</span>
             <span>L: 18°</span>
           </div>
        </div>
      </div>
    );
  }
  if (app.widgetType === "quote") {
    return (
      <div
        className={`w-full h-full rounded-3xl bg-[#fff0f6] shadow-[0_8px_16px_rgba(166,30,77,0.1)] p-4 flex flex-col justify-between ${isEditing ? "disabled-drag" : ""} ${pointerEventsClass} cursor-default`}
      >
        <div className="bg-[#fcc2d7] self-start px-2 py-1 flex items-center justify-center rounded-lg text-[#a61e4d] font-bold text-[10px] tracking-widest uppercase shadow-sm">
          Vibes
        </div>
        <p className="text-[#862e9c] font-medium text-[15px] leading-tight mb-2 italic">
          "Seek magic everyday."
        </p>
        <span className="text-[#f783ac] font-mono text-[11px] uppercase tracking-wide font-medium">
          {new Date().toLocaleDateString("en-US", {
            weekday: "short",
            month: "long",
            day: "numeric",
          })}
        </span>
      </div>
    );
  }
  if (app.widgetType === "music") {
    return (
      <div
        className={`w-full h-full rounded-3xl bg-white shadow-[0_8px_20px_rgba(0,0,0,0.06)] p-5 flex items-center gap-4 ${isEditing ? "disabled-drag" : ""} ${pointerEventsClass} border border-gray-100/50`}
      >
        <div className="relative shrink-0 filter drop-shadow-md">
          <img
            src="https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=200&fit=crop"
            className={`w-20 h-20 rounded-2xl object-cover shadow-sm ${isPlaying ? "animate-[spin_8s_linear_infinite] rounded-full" : ""}`}
            alt="music"
            draggable={false}
          />
          <div
            className={`absolute inset-0 border-[3.5px] border-white/90 rounded-full ${isPlaying ? "block" : "hidden"}`}
          ></div>
          <div
            className={`absolute inset-0 m-auto w-3.5 h-3.5 bg-white rounded-full shadow-inner ${isPlaying ? "block" : "hidden"}`}
          ></div>
        </div>
        <div className="flex-1 flex flex-col justify-center min-w-0">
          <h4 className="font-semibold text-gray-800 text-[16px] line-clamp-1 mb-0.5 tracking-tight">
            Aesthetic Vibes
          </h4>
          <p className="text-pink-400 text-[13px] font-medium tracking-wide">Lofi Girl</p>
          <div className="w-full mt-3 flex items-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsPlaying(!isPlaying);
              }}
              className="w-8 h-8 flex items-center justify-center bg-gray-50 text-gray-800 rounded-full hover:bg-gray-100 focus:bg-gray-100 active:scale-95 transition-all shrink-0 border border-gray-200/50 shadow-sm"
            >
              {isPlaying ? (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="6" y="4" width="4" height="16"></rect>
                  <rect x="14" y="4" width="4" height="16"></rect>
                </svg>
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ml-1"
                >
                  <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
              )}
            </button>
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden relative">
              <div className={`w-1/3 h-full bg-pink-400 rounded-full ${isPlaying ? "animate-[pulse_1.5s_ease-in-out_infinite]" : ""}`}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-full rounded-3xl bg-white/20 backdrop-blur-md shadow-lg" />
  );
}

function getKoreanStyle(name: string) {
  const styles: any = {
    MessageSquare: "#ffadad", // Warm Peach (SMS/Chat)
    Book: "#ffd6a5",          // Creamy Sand (Diary)
    Settings: "#dee2e6",      // Chilled Steel (Settings)
    Paintbrush: "#ffccd5",    // Cherry Blossom (Themes)
    Camera: "#c1fba4",        // Matcha Pale (Camera)
    Home: "#b3e5fc",          // Powder Cyan (Home)
    Globe: "#cbf3f0",         // Mint Glass (Browser)
    Music: "#dec0f1",         // Pastel Lilac (Music App)
    Mail: "#ffe5ec",          // Blush Shell (Mail)
    Calendar: "#ffd5c2",      // Warm Apricot (Calendar)
    Phone: "#d8f3dc",         // Sage Leaf (Phone Dial)
    MapPin: "#ffef96",        // Vanilla Whipped (Maps)
    Calculator: "#ececec",    // Misty Chalk (Calculator)
    Clock: "#c5f6fa",         // Opal Ice (Time/Clock)
  };
  return styles[name] || "#ffffff";
}

function getIconComponent(name: string) {
  const icons: any = {
    MessageSquare,
    Book,
    Settings,
    Paintbrush,
    Camera,
    Home,
    Globe,
    Music,
    Mail,
    Calendar,
    Phone,
    MapPin,
    Calculator,
    Clock,
  };
  return icons[name] || Book;
}

function WidgetModal({ onClose, onAdd }: any) {
  const widgets = [
    { type: "photo", size: "2x2", name: "照片 Memories" },
    { type: "fitness", size: "2x2", name: "健身记录" },
    { type: "quote", size: "2x2", name: "每日灵感" },
    { type: "weather", size: "4x2", name: "天气" },
    { type: "music", size: "4x2", name: "音乐心情" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: "100%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="absolute bottom-0 left-0 right-0 z-[100] bg-[#1c1c1e]/95 backdrop-blur-2xl rounded-t-[2.5rem] pt-6 pb-12 px-6 flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.5)] border-t border-white/10 max-h-[85vh]"
      onClick={(e) => {
        // Prevent click from propagating to the background and closing it by mistake if background has a handler
        // but we'll let parent handle background click.
        e.stopPropagation();
      }}
    >
      <div className="w-12 h-1.5 bg-white/30 rounded-full mx-auto mb-6 shrink-0" />
      <div className="flex justify-between items-center mb-6 px-2 text-white shrink-0">
        <span className="text-2xl font-semibold tracking-tight">添加组件</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="w-8 h-8 bg-white/15 rounded-full flex items-center justify-center active:scale-95 transition-all text-white/90"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6 space-y-6 px-2">
        {widgets.map((w, i) => (
          <div
            key={i}
            className="flex flex-col items-center bg-white/5 rounded-[2rem] p-6 border border-white/10 shadow-lg relative group"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(w);
            }}
          >
            <div className="mb-4 w-full flex justify-center scale-90 origin-top pointer-events-none transition-transform duration-300">
              <div
                className={`${w.size === "4x2" ? "w-[280px] h-[140px]" : "w-[140px] h-[140px]"}`}
              >
                <AppIcon
                  app={{ type: "widget", widgetType: w.type, size: w.size }}
                  isEditing={false}
                  isLocked={false}
                  onToggleLock={() => {}}
                  onClick={() => {}}
                  onLongPress={() => {}}
                  onRemove={() => {}}
                />
              </div>
            </div>
            
            <div className="w-full flex justify-between items-center mt-2 px-2">
              <div className="text-white/80 text-[13px] font-medium tracking-wide uppercase">{w.name}</div>
              <button
                className="bg-blue-500 text-white font-semibold rounded-full py-1.5 px-4 text-xs active:scale-95 transition-all outline-none"
              >
                添加
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
