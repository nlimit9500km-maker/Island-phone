import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { StatusBar } from "./components/StatusBar";
import { HomeScreen } from "./components/HomeScreen";
import { ChatApp } from "./components/ChatApp";
import { WorldbookApp } from "./components/WorldbookApp";
import { SettingsApp } from "./components/SettingsApp";
import { RenovationApp } from "./components/RenovationApp";
import { LockScreen } from "./components/LockScreen";
import { MusicApp } from "./components/MusicApp";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { AppSettings, WorldbookEntry, Message, Friend } from "./types";

export default function App() {
  const [activeApp, setActiveApp] = useState<
    "home" | "chat" | "worldbook" | "settings" | "renovation" | "music"
  >("home");
  const [isLocked, setIsLocked] = useState(true);

  const [settings, setSettings] = useLocalStorage<AppSettings>("app_settings", {
    apiUrl: "",
    apiKey: "",
    model: "",
    systemPrompt: "You are a helpful AI assistant.",
  });

  const [worldbook, setWorldbook] = useLocalStorage<WorldbookEntry[]>(
    "app_worldbook",
    [],
  );
  const [messages, setMessages] = useLocalStorage<Message[]>(
    "app_messages",
    [],
  );
  const [friends, setFriends] = useLocalStorage<Friend[]>("app_friends", [
    {
      id: "default",
      name: "AI Assistant",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=AI",
      bio: "I am a helpful AI assistant.",
    },
  ]);
  const [wallpaper, setWallpaper] = useLocalStorage<string>(
    "app_wallpaper_new",
    "https://i.postimg.cc/pXh7Z0bF/wei-xin-tu-pian-20260324001947-25-4.png",
  );
  const [lockScreenBlur, setLockScreenBlur] = useLocalStorage<number>(
    "app_lock_blur",
    0,
  );
  const [homeScreenBlur, setHomeScreenBlur] = useLocalStorage<number>(
    "app_home_blur",
    0,
  );
  const [sharedSong, setSharedSong] = useLocalStorage<any>(
    "app_shared_song",
    null,
  );

  const [globalTrack, setGlobalTrack] = useLocalStorage<any>("app_global_track", {
    platform: "netease",
    id: "1974443814",
    title: "Ditto",
    artist: "NewJeans",
    cover: "https://p2.music.126.net/46vSgWlS1fEwAsY9E02S2g==/109951168128362624.jpg",
  });
  const [isGlobalPlaying, setIsGlobalPlaying] = useLocalStorage<boolean>(
    "app_global_playing",
    false,
  );

  // Check if current window is Spotify OAuth Callback Popup
  if (typeof window !== "undefined" && window.opener && window.location.hash.includes("access_token")) {
    window.opener.postMessage(
      { type: "SPOTIFY_OAUTH_SUCCESS", hash: window.location.hash },
      "*"
    );
    window.close();
  }

  // Handle cross-window Spotify callback messages
  useState(() => {
    if (typeof window !== "undefined") {
      const handleMessage = (e: MessageEvent) => {
        if (e.data?.type === "SPOTIFY_OAUTH_SUCCESS") {
          const hash = e.data.hash;
          const params = new URLSearchParams(hash.substring(1));
          const token = params.get("access_token");
          if (token) {
            localStorage.setItem("spotify_access_token", token);
            window.dispatchEvent(new Event("storage"));
            // trigger small visual reload
            setIsGlobalPlaying(false);
            setTimeout(() => setIsGlobalPlaying(true), 200);
          }
        }
      };
      window.addEventListener("message", handleMessage);
      return () => window.removeEventListener("message", handleMessage);
    }
  });

  const handleBack = () => setActiveApp("home");

  return (
    <div className="w-full h-screen bg-gray-200 overflow-hidden flex justify-center items-center p-4">
      {/* iPhone Hardware Frame */}
      <div className="relative w-[393px] h-[852px] bg-black rounded-[3.5rem] p-[8px] shadow-2xl ring-1 ring-gray-900/20 flex-shrink-0">
        {/* Hardware Buttons (Volume & Power) */}
        <div className="absolute top-[115px] -left-[2px] w-[3px] h-[32px] bg-gray-800 rounded-l-md"></div>
        <div className="absolute top-[175px] -left-[2px] w-[3px] h-[60px] bg-gray-800 rounded-l-md"></div>
        <div className="absolute top-[250px] -left-[2px] w-[3px] h-[60px] bg-gray-800 rounded-l-md"></div>
        <div
          className="absolute top-[200px] -right-[2px] w-[3px] h-[90px] bg-gray-800 rounded-r-md cursor-pointer hover:bg-gray-700 active:bg-gray-600"
          onClick={() => setIsLocked(true)}
          title="Lock Screen"
        ></div>

        {/* Screen */}
        <div className="w-full h-full bg-black relative overflow-hidden rounded-[3rem]">
          {/* Dynamic Wallpaper Background with Fluid Hardware-Accelerated Blur & Scale */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-500 ease-out"
            style={{
              backgroundImage: `url("${wallpaper}")`,
              filter: `blur(${isLocked ? lockScreenBlur : homeScreenBlur}px)`,
              transform: (isLocked ? lockScreenBlur : homeScreenBlur) > 0 ? "scale(1.1)" : "scale(1.0)",
            }}
          />

          {/* Invisible Persisted Audio Engine for Global Music */}
          {isGlobalPlaying && globalTrack && (
            <div className="hidden absolute w-0 h-0 pointer-events-none opacity-0">
              {globalTrack.platform === "apple" && globalTrack.previewUrl && (
                <audio
                  src={globalTrack.previewUrl}
                  autoPlay
                  loop
                  ref={(el) => {
                    if (el) el.volume = 0.5;
                  }}
                />
              )}
              {globalTrack.platform === "netease" && (
                <iframe
                  key={globalTrack.id}
                  frameBorder="no"
                  border="0"
                  marginWidth={0}
                  marginHeight={0}
                  width="1"
                  height="1"
                  src={`https://music.163.com/outchain/player?type=2&id=${globalTrack.id}&auto=1&height=66`}
                ></iframe>
              )}
              {globalTrack.platform === "spotify" && (
                <iframe
                  key={globalTrack.id}
                  src={`https://open.spotify.com/embed/track/${globalTrack.id}?utm_source=generator&autoplay=1`}
                  width="1"
                  height="1"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                ></iframe>
              )}
            </div>
          )}

          {/* Dynamic Island */}
          {activeApp !== "chat" && (
            <motion.div
              layout
              onClick={() => {
                if (globalTrack) {
                  setActiveApp("music");
                }
              }}
              className={`absolute top-3 left-1/2 -translate-x-1/2 bg-black rounded-full z-[85] flex items-center justify-between px-3 text-white cursor-pointer select-none transition-all duration-300 ${
                isGlobalPlaying && globalTrack
                  ? "w-[220px] h-[36px] shadow-lg border border-white/5 active:scale-95"
                  : "w-[120px] h-[35px]"
              }`}
            >
              {isGlobalPlaying && globalTrack ? (
                <div className="flex items-center justify-between w-full">
                  {/* Album Cover spinning */}
                  <img
                    src={globalTrack.cover || "https://api.dicebear.com/7.x/identicon/svg?seed=Music"}
                    alt="Cover"
                    className="w-6 h-6 rounded-full object-cover animate-[spin_6s_linear_infinite]"
                  />
                  {/* Title & wave */}
                  <div className="flex-1 min-w-0 mx-2 text-left">
                    <p className="text-[10px] font-bold text-white truncate leading-tight">
                      {globalTrack.title}
                    </p>
                    <p className="text-[8px] text-gray-400 truncate leading-tight">
                      {globalTrack.artist || "网易云音乐"}
                    </p>
                  </div>
                  {/* Dynamic Equalizer animations */}
                  <div className="flex items-end gap-0.5 h-3">
                    <div className="w-0.5 bg-[#1DB954] rounded-sm animate-[bounce_0.8s_infinite_alternate_100ms] h-2"></div>
                    <div className="w-0.5 bg-[#D43C33] rounded-sm animate-[bounce_1.2s_infinite_alternate_300ms] h-3"></div>
                    <div className="w-0.5 bg-[#1DB954] rounded-sm animate-[bounce_0.6s_infinite_alternate_200ms] h-1.5"></div>
                    <div className="w-0.5 bg-[#D43C33] rounded-sm animate-[bounce_1s_infinite_alternate_400ms] h-2.5"></div>
                  </div>
                </div>
              ) : (
                <div className="w-full flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#111] mr-1.5 border border-white/5"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1a1a1a] border border-white/5"></div>
                </div>
              )}
            </motion.div>
          )}

          <StatusBar
            isDark={activeApp !== "home" && !isLocked}
            isLockScreen={isLocked}
          />

          <AnimatePresence>
            {isLocked ? (
              <LockScreen
                key="lock-screen"
                onUnlock={() => setIsLocked(false)}
                blur={0} // Master background is already smoothly blurred!
              />
            ) : (
              <motion.div
                key="home-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                {/* Clean Container overlay */}
                <div className="absolute inset-0 pt-20 flex flex-col">
                  <HomeScreen onOpenApp={setActiveApp} />
                </div>

                {/* Apps */}
                <AnimatePresence>
                  {activeApp !== "home" && (
                    <motion.div
                      initial={{ y: "100%", opacity: 0.5 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "100%", opacity: 0.5 }}
                      transition={{
                        type: "spring",
                        damping: 25,
                        stiffness: 200,
                      }}
                      className="absolute inset-0 z-40 bg-white"
                    >
                      {activeApp === "chat" && (
                        <ChatApp
                          messages={messages}
                          setMessages={setMessages}
                          settings={settings}
                          worldbook={worldbook}
                          friends={friends}
                          setFriends={setFriends}
                          onBack={handleBack}
                          sharedSong={sharedSong}
                        />
                      )}
                      {activeApp === "worldbook" && (
                        <WorldbookApp
                          worldbook={worldbook}
                          setWorldbook={setWorldbook}
                          onBack={handleBack}
                        />
                      )}
                      {activeApp === "settings" && (
                        <SettingsApp
                          settings={settings}
                          setSettings={setSettings}
                          onBack={handleBack}
                        />
                      )}
                      {activeApp === "renovation" && (
                        <RenovationApp
                          currentWallpaper={wallpaper}
                          setWallpaper={setWallpaper}
                          lockScreenBlur={lockScreenBlur}
                          setLockScreenBlur={setLockScreenBlur}
                          homeScreenBlur={homeScreenBlur}
                          setHomeScreenBlur={setHomeScreenBlur}
                          onBack={handleBack}
                        />
                      )}
                      {activeApp === "music" && (
                        <MusicApp
                          onBack={handleBack}
                          sharedSong={sharedSong}
                          setSharedSong={setSharedSong}
                          globalTrack={globalTrack}
                          setGlobalTrack={setGlobalTrack}
                          isGlobalPlaying={isGlobalPlaying}
                          setIsGlobalPlaying={setIsGlobalPlaying}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Home Indicator (Bottom Bar) */}
          <div
            className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-[130px] h-[5px] rounded-full z-[100] cursor-pointer transition-colors ${activeApp === "home" || isLocked ? "bg-white/80 hover:bg-white" : "bg-black/80 hover:bg-black"}`}
            onClick={() => {
              if (!isLocked) handleBack();
            }}
          />
        </div>
      </div>
    </div>
  );
}
