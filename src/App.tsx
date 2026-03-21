import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StatusBar } from './components/StatusBar';
import { HomeScreen } from './components/HomeScreen';
import { ChatApp } from './components/ChatApp';
import { WorldbookApp } from './components/WorldbookApp';
import { SettingsApp } from './components/SettingsApp';
import { RenovationApp } from './components/RenovationApp';
import { LockScreen } from './components/LockScreen';
import { useLocalStorage } from './hooks/useLocalStorage';
import { AppSettings, WorldbookEntry, Message, Friend } from './types';

export default function App() {
  const [activeApp, setActiveApp] = useState<'home' | 'chat' | 'worldbook' | 'settings' | 'renovation'>('home');
  const [isLocked, setIsLocked] = useState(true);

  const [settings, setSettings] = useLocalStorage<AppSettings>('app_settings', {
    apiUrl: '',
    apiKey: '',
    model: '',
    systemPrompt: 'You are a helpful AI assistant.',
  });

  const [worldbook, setWorldbook] = useLocalStorage<WorldbookEntry[]>('app_worldbook', []);
  const [messages, setMessages] = useLocalStorage<Message[]>('app_messages', []);
  const [friends, setFriends] = useLocalStorage<Friend[]>('app_friends', [
    { id: 'default', name: 'AI Assistant', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=AI', bio: 'I am a helpful AI assistant.' }
  ]);
  const [wallpaper, setWallpaper] = useLocalStorage<string>('app_wallpaper', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop');

  const handleBack = () => setActiveApp('home');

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
        <div className="w-full h-full bg-cover bg-center relative overflow-hidden rounded-[3rem]"
             style={{ backgroundImage: `url("${wallpaper}")` }}>

          {/* Dynamic Island */}
          {activeApp !== 'chat' && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-black rounded-full z-[80]"></div>
          )}

          <StatusBar isDark={activeApp !== 'home' && !isLocked} isLockScreen={isLocked} />

          <AnimatePresence>
            {isLocked ? (
              <LockScreen key="lock-screen" onUnlock={() => setIsLocked(false)} />
            ) : (
              <motion.div
                key="home-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                {/* Home Screen */}
                <div className="absolute inset-0 pt-20 flex flex-col">
                  <HomeScreen onOpenApp={setActiveApp} />
                </div>

                {/* Apps */}
                <AnimatePresence>
                  {activeApp !== 'home' && (
                    <motion.div
                      initial={{ y: '100%', opacity: 0.5 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: '100%', opacity: 0.5 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                      className="absolute inset-0 z-40 bg-white"
                    >
                      {activeApp === 'chat' && (
                        <ChatApp messages={messages} setMessages={setMessages} settings={settings} worldbook={worldbook} friends={friends} setFriends={setFriends} onBack={handleBack} />
                      )}
                      {activeApp === 'worldbook' && (
                        <WorldbookApp worldbook={worldbook} setWorldbook={setWorldbook} onBack={handleBack} />
                      )}
                      {activeApp === 'settings' && (
                        <SettingsApp settings={settings} setSettings={setSettings} onBack={handleBack} />
                      )}
                      {activeApp === 'renovation' && (
                        <RenovationApp currentWallpaper={wallpaper} setWallpaper={setWallpaper} onBack={handleBack} />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Home Indicator (Bottom Bar) */}
          <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 w-[130px] h-[5px] rounded-full z-[100] cursor-pointer transition-colors ${activeApp === 'home' || isLocked ? 'bg-white/80 hover:bg-white' : 'bg-black/80 hover:bg-black'}`} onClick={() => {
            if (!isLocked) handleBack();
          }} />
        </div>
      </div>
    </div>
  );
}
