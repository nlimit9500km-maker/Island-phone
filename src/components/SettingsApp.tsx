import { ChevronLeft } from 'lucide-react';
import { AppSettings } from '../types';

interface Props {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  onBack: () => void;
}

export function SettingsApp({ settings, setSettings, onBack }: Props) {
  const handleChange = (field: keyof AppSettings, value: string) => {
    setSettings({ ...settings, [field]: value });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 text-black">
      <div className="pt-12 pb-3 flex items-center px-4 border-b bg-white shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 text-blue-500 flex items-center">
          <ChevronLeft size={24} />
          <span>Back</span>
        </button>
        <h1 className="font-semibold text-lg mx-auto pr-8">Settings</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-12">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500 uppercase ml-2">API Configuration</label>
          <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
            <div className="p-3 border-b">
              <label className="text-sm font-medium">API URL</label>
              <input
                type="text"
                placeholder="Leave blank for default Gemini"
                className="w-full mt-1 outline-none text-gray-700 bg-transparent"
                value={settings.apiUrl}
                onChange={(e) => handleChange('apiUrl', e.target.value)}
              />
            </div>
            <div className="p-3 border-b">
              <label className="text-sm font-medium">API Key</label>
              <input
                type="password"
                placeholder="sk-..."
                className="w-full mt-1 outline-none text-gray-700 bg-transparent"
                value={settings.apiKey}
                onChange={(e) => handleChange('apiKey', e.target.value)}
              />
            </div>
            <div className="p-3">
              <label className="text-sm font-medium">Model Name</label>
              <input
                type="text"
                placeholder="e.g. gpt-4o or gemini-3.1-flash-preview"
                className="w-full mt-1 outline-none text-gray-700 bg-transparent"
                value={settings.model}
                onChange={(e) => handleChange('model', e.target.value)}
              />
            </div>
          </div>
          <p className="text-xs text-gray-400 ml-2 mt-1 leading-relaxed">
            If using a custom proxy (OpenAI format), fill in the URL. Otherwise, leave URL blank to use the built-in Gemini SDK.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500 uppercase ml-2">Persona</label>
          <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
            <div className="p-3">
              <label className="text-sm font-medium">System Prompt</label>
              <textarea
                rows={4}
                placeholder="You are a helpful assistant..."
                className="w-full mt-1 outline-none text-gray-700 resize-none bg-transparent"
                value={settings.systemPrompt}
                onChange={(e) => handleChange('systemPrompt', e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
