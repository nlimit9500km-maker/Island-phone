import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { Check, X } from "lucide-react";

interface LockScreenProps {
  onUnlock: () => void;
  blur?: number;
  key?: string;
}

export function LockScreen({ onUnlock, blur = 0 }: LockScreenProps) {
  const [time, setTime] = useState(new Date());

  const [timeStyle, setTimeStyle] = useLocalStorage("app_lock_style_v4", {
    timeFont: "sans-serif",
    timeWeight: "font-light",
    timeColor: "#ffffff",
    dateStyle: "glass",
    dateColor: "#ffffff",
    timeFormat: "classic", // "classic" | "stack" | "spaced" | "outline"
    letterSpacing: "tracking-tight", // "tracking-tighter" | "tracking-tight" | "tracking-wide" | "tracking-widest"
    alignment: "left", // "left" | "center"
    timeGlow: false,
  });

  const [showStyleMenu, setShowStyleMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<"preset" | "line1" | "both">(
    "preset",
  );
  const pressTimer = useRef<any>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatHours = (date: Date) => date.getHours().toString().padStart(2, "0");
  const formatMinutes = (date: Date) => date.getMinutes().toString().padStart(2, "0");

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      weekday: "short",
    };
    return date.toLocaleDateString("zh-CN", options);
  };

  const applyPreset = (presetId: number) => {
    switch (presetId) {
      case 1: // 极简黑白 (Minimalist B&W)
        setTimeStyle({
          timeFont: "sans-serif",
          timeWeight: "font-light",
          timeColor: "#ffffff",
          dateStyle: "glass",
          dateColor: "#ffffff",
          timeFormat: "classic",
          letterSpacing: "tracking-tight",
          alignment: "left",
          timeGlow: false,
        });
        break;
      case 2: // 雅致深灰 (Elegant Dark Gray)
        setTimeStyle({
          timeFont: "serif",
          timeWeight: "font-bold",
          timeColor: "#e5e5e5",
          dateStyle: "transparent",
          dateColor: "#d4d4d4",
          timeFormat: "spaced",
          letterSpacing: "tracking-wide",
          alignment: "center",
          timeGlow: false,
        });
        break;
      case 3: // 极客纯粹 (Pure Mono)
        setTimeStyle({
          timeFont: "monospace",
          timeWeight: "font-medium",
          timeColor: "#ffffff",
          dateStyle: "solid",
          dateColor: "#000000",
          timeFormat: "stack",
          letterSpacing: "tracking-normal",
          alignment: "left",
          timeGlow: true,
        });
        break;
      case 4: // 现代无印 (Modern Muji)
        setTimeStyle({
          timeFont: "sans-serif",
          timeWeight: "font-bold",
          timeColor: "#f5f5f5",
          dateStyle: "glass",
          dateColor: "#f5f5f5",
          timeFormat: "classic",
          letterSpacing: "tracking-tighter",
          alignment: "center",
          timeGlow: false,
        });
        break;
      case 5: // 轮廓留白 (Outline Space)
        setTimeStyle({
          timeFont: "sans-serif",
          timeWeight: "font-bold",
          timeColor: "#ffffff",
          dateStyle: "glass",
          dateColor: "#ffffff",
          timeFormat: "outline",
          letterSpacing: "tracking-widest",
          alignment: "center",
          timeGlow: true,
        });
        break;
      case 6: // 盐系冷灰 (Salt Light Gray)
        setTimeStyle({
          timeFont: "monospace",
          timeWeight: "font-light",
          timeColor: "#d4d4d4",
          dateStyle: "transparent",
          dateColor: "#e5e5e5",
          timeFormat: "spaced",
          letterSpacing: "tracking-wide",
          alignment: "left",
          timeGlow: false,
        });
        break;
    }
  };

  const startPress = (e: any) => {
    e.stopPropagation();
    pressTimer.current = setTimeout(() => {
      setShowStyleMenu(true);
    }, 500);
  };

  const cancelPress = (e: any) => {
    e.stopPropagation();
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
  };

  const colors = [
    "#ffffff", // White
    "#f5f5f5", // Light Gray
    "#e5e5e5", // Medium Light Gray
    "#d4d4d4", // Medium Gray
    "#a3a3a3", // Gray
    "#737373", // Dark Gray
    "#000000", // Black
  ];
  const fonts = [
    { id: "sans-serif", label: "无衬线 (Sans)" },
    { id: "serif", label: "衬线体 (Serif)" },
    { id: "monospace", label: "像素等宽 (Mono)" },
    { id: "cursive", label: "韩文手写 (Cursive)" },
  ];

  const letterSpacings = [
    { id: "tracking-tighter", label: "极紧" },
    { id: "tracking-tight", label: "紧凑" },
    { id: "tracking-normal", label: "标准" },
    { id: "tracking-wide", label: "宽松" },
    { id: "tracking-widest", label: "极宽" },
  ];

  const timeFormats = [
    { id: "classic", label: "经典 (12:34)" },
    { id: "spaced", label: "空格 (12 34)" },
    { id: "outline", label: "空心轮廓" },
    { id: "stack", label: "双层堆叠" },
  ];

  const glowStyle = timeStyle.timeGlow 
    ? { textShadow: `0 0 12px ${timeStyle.timeColor}ee, 0 0 4px ${timeStyle.timeColor}aa` } 
    : {};

  return (
    <motion.div
      className="absolute inset-0 z-50 flex flex-col items-start justify-between pb-8 pt-16 cursor-grab active:cursor-grabbing bg-black/10 text-white"
      style={{
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
      }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={(event, info) => {
        if (info.offset.y < -100 || info.velocity.y < -500) {
          if (!showStyleMenu) onUnlock();
        }
      }}
      exit={{
        y: "-100%",
        opacity: 0,
        transition: { duration: 0.4, cubicBezier: [0.36, 0.66, 0.04, 1] },
      }}
      onClick={() => {
        if (!showStyleMenu) onUnlock();
      }}
    >
      {/* Top: Date & Time in Custom Layout Alignments */}
      <div
        className={`absolute top-20 px-8 w-full drop-shadow-md z-10 cursor-pointer flex flex-col ${timeStyle.alignment === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {/* Step 1: Hour/Min Display Layouts */}
        {timeStyle.timeFormat === "stack" ? (
          <div className="flex flex-col leading-[0.8] items-center mb-2">
            <div 
              className={`text-[62px] font-bold`} 
              style={{ fontFamily: timeStyle.timeFont, color: timeStyle.timeColor, ...glowStyle }}
            >
              {formatHours(time)}
            </div>
            <div 
              className={`text-[62px] font-bold`} 
              style={{ fontFamily: timeStyle.timeFont, color: timeStyle.timeColor, ...glowStyle }}
            >
              {formatMinutes(time)}
            </div>
          </div>
        ) : (
          <div
            className={`text-[70px] font-semibold leading-none ${timeStyle.timeWeight} ${timeStyle.letterSpacing}`}
            style={{ 
              fontFamily: timeStyle.timeFont, 
              WebkitTextStroke: timeStyle.timeFormat === 'outline' ? `1.5px ${timeStyle.timeColor}` : 'none',
              color: timeStyle.timeFormat === 'outline' ? 'transparent' : timeStyle.timeColor,
              ...glowStyle
            }}
          >
            {timeStyle.timeFormat === "spaced" 
              ? `${formatHours(time)} ${formatMinutes(time)}` 
              : `${formatHours(time)}:${formatMinutes(time)}`
            }
          </div>
        )}

          {/* Step 2: Date Caps */}
          <div className="mt-3 flex flex-col gap-2 items-inherit">
            <div
              className={`text-[13px] font-semibold px-3.5 py-1.5 rounded-full border shadow-sm transition-colors duration-300 inline-block`}
            style={{
              color: timeStyle.dateColor,
              backgroundColor:
                timeStyle.dateStyle === "glass"
                  ? "rgba(255,255,255,0.18)"
                  : timeStyle.dateStyle === "solid"
                    ? "rgba(255,255,255,0.92)"
                    : "transparent",
              backdropFilter:
                timeStyle.dateStyle === "glass" ? "blur(12px)" : "none",
              borderColor:
                timeStyle.dateStyle === "glass"
                  ? "rgba(255,255,255,0.25)"
                  : timeStyle.dateStyle === "solid"
                    ? "transparent"
                    : "rgba(255,255,255,0.3)",
            }}
          >
            {formatDate(time)}
          </div>
        </div>
      </div>

      {/* Style Menu */}
      <AnimatePresence>
        {showStyleMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/50 backdrop-blur-md flex items-end justify-center pointer-events-auto pb-8 px-4"
            onClick={(e) => {
              e.stopPropagation();
              setShowStyleMenu(false);
            }}
          >
            <motion.div
              initial={{ y: 150, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 150, opacity: 0 }}
              className="bg-white/95 backdrop-blur-2xl rounded-[36px] p-6 w-full max-h-[85%] flex flex-col gap-4 text-black shadow-2xl overflow-y-auto no-scrollbar relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-1 border-b border-gray-100 pb-3">
                <div className="flex flex-col">
                  <h3 className="font-bold text-lg text-gray-900">
                    定制锁屏美学
                  </h3>
                  <span className="text-xs text-gray-400">长按时间面板唤醒此菜单</span>
                </div>
                <button
                  onClick={() => setShowStyleMenu(false)}
                  className="bg-gray-100 p-2 rounded-full hover:bg-gray-200"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex bg-gray-200/50 p-1.5 rounded-2xl overflow-x-auto no-scrollbar">
                <button
                  className={`flex-shrink-0 px-4 rounded-xl py-2 font-medium text-[14px] transition-all ${activeTab === "preset" ? "bg-white shadow-sm" : "text-gray-500"}`}
                  onClick={() => setActiveTab("preset")}
                >
                  经典预设
                </button>
                <button
                  className={`flex-shrink-0 px-4 rounded-xl py-2 font-medium text-[14px] transition-all ${activeTab === "line1" ? "bg-white shadow-sm" : "text-gray-500"}`}
                  onClick={() => setActiveTab("line1")}
                >
                  第一行 (时间)
                </button>
                <button
                  className={`flex-shrink-0 px-4 rounded-xl py-2 font-medium text-[14px] transition-all ${activeTab === "both" ? "bg-white shadow-sm" : "text-gray-500"}`}
                  onClick={() => setActiveTab("both")}
                >
                  第二行 (日期)
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === "preset" ? (
                <div className="flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="grid grid-cols-3 gap-3">
                    {/* Preset 1 */}
                    <button
                      onClick={() => applyPreset(1)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-black rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-white font-light text-xl leading-none">
                          10:09
                        </span>
                        <span className="text-[7px] text-white bg-white/20 px-1 rounded-full mt-1.5 backdrop-blur-md">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        极简黑白
                      </span>
                    </button>

                    {/* Preset 2 */}
                    <button
                      onClick={() => applyPreset(2)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-zinc-900 rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-[#e5e5e5] font-serif font-bold text-xl leading-none tracking-wider">
                          10 09
                        </span>
                        <span className="text-[7px] text-[#d4d4d4] mt-1">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        雅致深灰
                      </span>
                    </button>

                    {/* Preset 3 */}
                    <button
                      onClick={() => applyPreset(3)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-black rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-white font-mono font-bold text-lg leading-[0.9] text-center" style={{ textShadow: "0 0 5px #ffffff" }}>
                          10<br/>09
                        </span>
                        <span className="text-[6px] text-black bg-white px-1 rounded-full mt-1">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        极客纯粹
                      </span>
                    </button>

                    {/* Preset 4 */}
                    <button
                      onClick={() => applyPreset(4)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-neutral-800 rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-[#f5f5f5] font-bold text-xl leading-none tracking-tighter">
                          10:09
                        </span>
                        <span className="text-[7px] text-neutral-800 bg-[#f5f5f5]/80 px-1 rounded-full mt-1">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        现代无印
                      </span>
                    </button>

                    {/* Preset 5 */}
                    <button
                      onClick={() => applyPreset(5)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-stone-900 rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-transparent font-extrabold text-xl leading-none tracking-widest" style={{ WebkitTextStroke: "1px #ffffff" }}>
                          10:09
                        </span>
                        <span className="text-[7px] text-white bg-white/10 px-1 rounded-full mt-1.5">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        轮廓留白
                      </span>
                    </button>

                    {/* Preset 6 */}
                    <button
                      onClick={() => applyPreset(6)}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-gray-100 hover:border-gray-300 hover:bg-gray-50/50 transition-all"
                    >
                      <div className="w-full aspect-[4/5] bg-gray-100 rounded-xl relative overflow-hidden flex flex-col items-center justify-center">
                        <span className="text-gray-800 font-monospace font-light text-xl leading-none">
                          10:09
                        </span>
                        <span className="text-[7px] text-gray-600 mt-1">
                          周一 24
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-700">
                        盐系冷灰
                      </span>
                    </button>
                  </div>
                </div>
              ) : activeTab === "line1" ? (
                <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      颜色
                    </span>
                    <div className="flex justify-between gap-2">
                      {colors.map((c) => (
                        <button
                          key={c}
                          onClick={() =>
                            setTimeStyle((s) => ({ ...s, timeColor: c }))
                          }
                          className="w-8 h-8 rounded-full border-2 border-transparent focus:border-blue-400 focus:outline-none flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                          style={{
                            backgroundColor: c,
                            borderColor:
                              timeStyle.timeColor === c
                                ? "#3b82f6"
                                : c === "#ffffff"
                                  ? "#e5e7eb"
                                  : "transparent",
                          }}
                        >
                          {timeStyle.timeColor === c && (
                            <Check
                              size={16}
                              className={
                                c === "#ffffff" ? "text-black" : "text-white"
                              }
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      字体款式
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {fonts.map((f) => (
                        <button
                          key={f.id}
                          className={`rounded-xl py-2.5 text-[14px] font-medium border transition-colors ${timeStyle.timeFont === f.id ? "bg-black border-black text-white font-semibold shadow-md" : "bg-gray-50 border-gray-100 text-gray-700 hover:bg-gray-100"}`}
                          onClick={() =>
                            setTimeStyle((s) => ({ ...s, timeFont: f.id }))
                          }
                          style={{ fontFamily: f.id }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      时间显示格式
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {timeFormats.map((tf) => (
                        <button
                          key={tf.id}
                          className={`rounded-xl py-2 font-medium text-[13px] border transition-colors ${timeStyle.timeFormat === tf.id ? "bg-black border-black text-white font-semibold" : "bg-gray-50 border-gray-100 text-gray-700"}`}
                          onClick={() =>
                            setTimeStyle((s) => ({ ...s, timeFormat: tf.id }))
                          }
                        >
                          {tf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      对齐方式 与 效果
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button
                          className={`flex-1 rounded-lg py-1 text-[12px] font-semibold transition-all ${timeStyle.alignment === "left" ? "bg-white shadow-sm text-black" : "text-gray-500 hover:text-black"}`}
                          onClick={() => setTimeStyle((s) => ({ ...s, alignment: "left" }))}
                        >
                          居左
                        </button>
                        <button
                          className={`flex-1 rounded-lg py-1 text-[12px] font-semibold transition-all ${timeStyle.alignment === "center" ? "bg-white shadow-sm text-black" : "text-gray-500 hover:text-black"}`}
                          onClick={() => setTimeStyle((s) => ({ ...s, alignment: "center" }))}
                        >
                          居中
                        </button>
                      </div>

                      <button
                        className={`rounded-xl py-1.5 px-3 text-[12px] font-semibold border flex items-center justify-center gap-1.5 transition-all outline-none ${timeStyle.timeGlow ? "bg-black border-black text-white" : "bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100"}`}
                        onClick={() => setTimeStyle((s) => ({ ...s, timeGlow: !s.timeGlow }))}
                      >
                        <span className={`w-2 h-2 rounded-full ${timeStyle.timeGlow ? "bg-white" : "bg-gray-300"}`}></span>
                        高对比发光
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      字体粗细
                    </span>
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                      <button
                        className={`flex-1 rounded-lg py-1.5 text-[13px] font-bold ${timeStyle.timeWeight === "font-bold" ? "bg-white shadow-sm text-black" : "text-gray-500 font-normal hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({
                            ...s,
                            timeWeight: "font-bold",
                          }))
                        }
                      >
                        粗体
                      </button>
                      <button
                        className={`flex-1 rounded-lg py-1.5 text-[13px] font-medium ${timeStyle.timeWeight === "font-medium" ? "bg-white shadow-sm text-black" : "text-gray-500 font-normal hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({
                            ...s,
                            timeWeight: "font-medium",
                          }))
                        }
                      >
                        常规
                      </button>
                      <button
                        className={`flex-1 rounded-lg py-1.5 text-[13px] font-light ${timeStyle.timeWeight === "font-light" ? "bg-white shadow-sm text-black" : "text-gray-500 font-normal hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({
                            ...s,
                            timeWeight: "font-light",
                          }))
                        }
                      >
                        细体
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      字间距
                    </span>
                    <div className="grid grid-cols-5 gap-1 bg-gray-100 p-1 rounded-xl">
                      {letterSpacings.map((ls) => (
                        <button
                          key={ls.id}
                          className={`rounded-lg py-1.5 text-[11px] font-semibold text-center transition-all ${timeStyle.letterSpacing === ls.id ? "bg-white shadow-sm text-black" : "text-gray-500 hover:text-black"}`}
                          onClick={() => setTimeStyle((s) => ({ ...s, letterSpacing: ls.id }))}
                        >
                          {ls.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-left-4 duration-300">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      第二行 (日期及随行)
                    </span>
                    <div className="flex justify-between gap-2">
                      {colors.map((c) => (
                        <button
                          key={c}
                          onClick={() =>
                            setTimeStyle((s) => ({ ...s, dateColor: c }))
                          }
                          className="w-8 h-8 rounded-full border-2 border-transparent focus:border-blue-400 focus:outline-none flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                          style={{
                            backgroundColor: c,
                            borderColor:
                              timeStyle.dateColor === c
                                ? "#000000"
                                : c === "#ffffff"
                                  ? "#e5e7eb"
                                  : "transparent",
                          }}
                        >
                          {timeStyle.dateColor === c && (
                            <Check
                              size={16}
                              className={
                                c === "#ffffff" || c === "#f5f5f5" || c === "#e5e5e5" ? "text-gray-900" : "text-white"
                              }
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                      日历背板背景样式
                    </span>
                    <div className="flex gap-2 bg-gray-100 p-1.5 rounded-xl">
                      <button
                        className={`flex-1 rounded-lg py-2.5 text-[14px] flex items-center justify-center gap-2 transition-all ${timeStyle.dateStyle === "glass" ? "bg-white shadow-sm font-semibold text-black" : "text-gray-500 hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({ ...s, dateStyle: "glass" }))
                        }
                      >
                        毛玻璃
                      </button>
                      <button
                        className={`flex-1 rounded-lg py-2.5 text-[14px] flex items-center justify-center gap-2 transition-all ${timeStyle.dateStyle === "solid" ? "bg-white shadow-sm font-semibold text-black" : "text-gray-500 hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({ ...s, dateStyle: "solid" }))
                        }
                      >
                        实底
                      </button>
                      <button
                        className={`flex-1 rounded-lg py-2.5 text-[14px] flex items-center justify-center gap-2 transition-all ${timeStyle.dateStyle === "transparent" ? "bg-white shadow-sm font-semibold text-black" : "text-gray-500 hover:text-black"}`}
                        onClick={() =>
                          setTimeStyle((s) => ({
                            ...s,
                            dateStyle: "transparent",
                          }))
                        }
                      >
                        透明
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Text */}
      <div className="flex flex-col w-full items-center pointer-events-none mb-4 mt-auto opacity-80 animate-pulse">
        <span className="text-[15px] font-normal tracking-wider drop-shadow-md">
          向上轻扫或点按以打开
        </span>
      </div>
    </motion.div>
  );
}
