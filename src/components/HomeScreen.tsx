import { MessageSquare, Book, Settings, Paintbrush } from 'lucide-react';

interface Props {
  onOpenApp: (app: 'chat' | 'worldbook' | 'settings' | 'renovation') => void;
}

export function HomeScreen({ onOpenApp }: Props) {
  return (
    <div className="flex-1 p-6 grid grid-cols-4 gap-4 content-start">
      <AppIcon icon={<MessageSquare size={32} className="text-white" />} label="Chat" color="bg-green-500" onClick={() => onOpenApp('chat')} />
      <AppIcon icon={<Book size={32} className="text-white" />} label="Worldbook" color="bg-purple-500" onClick={() => onOpenApp('worldbook')} />
      <AppIcon icon={<Settings size={32} className="text-white" />} label="Settings" color="bg-gray-600" onClick={() => onOpenApp('settings')} />
      <AppIcon icon={<Paintbrush size={32} className="text-white" />} label="Renovation" color="bg-blue-400" onClick={() => onOpenApp('renovation')} />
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
