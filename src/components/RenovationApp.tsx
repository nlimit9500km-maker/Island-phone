import { useState } from 'react';
import { ChevronLeft, Plus, Image as ImageIcon, Smartphone } from 'lucide-react';

interface Props {
  onBack: () => void;
  currentWallpaper: string;
  setWallpaper: (url: string) => void;
}

export function RenovationApp({ onBack, currentWallpaper, setWallpaper }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUrl, setNewUrl] = useState('');

  const handleAdd = () => {
    if (newUrl.trim()) {
      setWallpaper(newUrl.trim());
      setShowAddModal(false);
      setNewUrl('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F2F2F7] text-black overflow-hidden relative">
      {/* Header */}
      <div className="pt-14 pb-3 px-4 bg-[#F2F2F7] flex items-center shrink-0 z-10">
        <button onClick={onBack} className="flex items-center text-blue-500 active:opacity-70 -ml-2">
          <ChevronLeft size={28} strokeWidth={2.5} />
          <span className="text-[17px]">设置</span>
        </button>
        <h1 className="font-semibold text-[17px] absolute left-1/2 -translate-x-1/2">墙纸</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        {/* Current Wallpaper Preview */}
        <div className="px-6 pt-6 pb-8">
          <div className="flex justify-between gap-4">
            {/* Lock Screen Preview */}
            <div className="flex-1 flex flex-col items-center">
              <div className="w-full aspect-[9/19.5] rounded-3xl overflow-hidden border-4 border-gray-200 shadow-sm relative">
                <img src={currentWallpaper} alt="Lock Screen" className="w-full h-full object-cover" />
                <div className="absolute top-8 left-0 right-0 text-center text-white drop-shadow-md">
                  <div className="text-5xl font-light tracking-tight">9:41</div>
                  <div className="text-sm font-medium mt-1">Friday, March 20</div>
                </div>
              </div>
              <span className="mt-3 text-[13px] text-gray-500 font-medium">锁定屏幕</span>
            </div>

            {/* Home Screen Preview */}
            <div className="flex-1 flex flex-col items-center">
              <div className="w-full aspect-[9/19.5] rounded-3xl overflow-hidden border-4 border-gray-200 shadow-sm relative">
                <img src={currentWallpaper} alt="Home Screen" className="w-full h-full object-cover" />
                <div className="absolute inset-0 p-3 grid grid-cols-4 gap-2 content-start">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="aspect-square rounded-xl bg-white/40 backdrop-blur-sm"></div>
                  ))}
                </div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-2/3 h-12 rounded-2xl bg-white/40 backdrop-blur-sm"></div>
              </div>
              <span className="mt-3 text-[13px] text-gray-500 font-medium">主屏幕</span>
            </div>
          </div>

          <div className="mt-8">
            <button 
              onClick={() => setShowAddModal(true)}
              className="w-full bg-white rounded-xl py-3.5 flex items-center justify-center gap-2 text-blue-500 font-medium text-[17px] active:bg-gray-50 transition-colors"
            >
              <Plus size={20} strokeWidth={2.5} />
              添加新墙纸
            </button>
          </div>
        </div>

        {/* Customize Section */}
        <div className="px-4">
          <div className="bg-white rounded-xl overflow-hidden">
            <div className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer">
              <div className="w-7 h-7 rounded-md bg-blue-500 flex items-center justify-center mr-3">
                <ImageIcon size={16} className="text-white" />
              </div>
              <span className="text-[17px] flex-1">选取新墙纸</span>
              <ChevronLeft size={20} className="text-gray-400 rotate-180" />
            </div>
            <div className="flex items-center px-4 py-3 active:bg-gray-50 cursor-pointer">
              <div className="w-7 h-7 rounded-md bg-gray-500 flex items-center justify-center mr-3">
                <Smartphone size={16} className="text-white" />
              </div>
              <span className="text-[17px] flex-1">自定当前墙纸</span>
              <ChevronLeft size={20} className="text-gray-400 rotate-180" />
            </div>
          </div>
          <p className="text-[13px] text-gray-500 mt-2 px-4">
            为锁定屏幕和主屏幕选取新墙纸。
          </p>
        </div>
      </div>

      {/* Add Wallpaper Modal */}
      {showAddModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
          <div className="bg-white rounded-2xl w-[85%] max-w-sm p-6 relative z-10 shadow-2xl">
            <h3 className="text-[17px] font-semibold text-center mb-4">添加新墙纸</h3>
            <p className="text-[13px] text-gray-500 text-center mb-4">输入图片链接以设置为新墙纸。</p>
            <input 
              type="text" 
              placeholder="https://images.unsplash.com/..."
              className="w-full border border-gray-200 rounded-xl px-3 py-3 mb-5 outline-none focus:border-blue-500 text-[15px] bg-gray-50"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              autoFocus
            />
            <div className="flex justify-between gap-3">
              <button 
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium active:bg-gray-200 text-[15px]"
                onClick={() => setShowAddModal(false)}
              >
                取消
              </button>
              <button 
                className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium active:bg-blue-600 disabled:opacity-50 text-[15px]"
                disabled={!newUrl.trim()}
                onClick={handleAdd}
              >
                设定墙纸
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
