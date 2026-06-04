import { ChevronLeft, Plus, Trash2, Book } from 'lucide-react';
import { useState } from 'react';
import { WorldbookEntry } from '../types';

interface Props {
  worldbook: WorldbookEntry[];
  setWorldbook: (w: WorldbookEntry[]) => void;
  onBack: () => void;
}

export function WorldbookApp({ worldbook, setWorldbook, onBack }: Props) {
  const [isAdding, setIsAdding] = useState(false);
  const [keywords, setKeywords] = useState('');
  const [content, setContent] = useState('');

  const handleAdd = () => {
    if (!keywords.trim() || !content.trim()) return;
    const newEntry: WorldbookEntry = {
      id: Date.now().toString(),
      keywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
      content: content.trim()
    };
    setWorldbook([...worldbook, newEntry]);
    setKeywords('');
    setContent('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    setWorldbook(worldbook.filter(w => w.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 text-black">
      <div className="pt-[60px] pb-3 flex items-center px-4 border-b bg-white shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 text-blue-500 flex items-center">
          <ChevronLeft size={24} />
          <span>Back</span>
        </button>
        <h1 className="font-semibold text-lg mx-auto">Worldbook</h1>
        <button onClick={() => setIsAdding(true)} className="p-2 -mr-2 text-blue-500">
          <Plus size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-12">
        {isAdding && (
          <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase">Keywords (comma separated)</label>
              <input
                type="text"
                className="w-full border-b pb-1 mt-1 outline-none bg-transparent"
                placeholder="e.g. magic, hogwarts, spell"
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase">Content</label>
              <textarea
                className="w-full border rounded-lg p-2 mt-1 outline-none resize-none h-24 bg-transparent"
                placeholder="Describe the lore here..."
                value={content}
                onChange={e => setContent(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button onClick={() => setIsAdding(false)} className="px-4 py-1.5 text-sm text-gray-500 font-medium">Cancel</button>
              <button onClick={handleAdd} className="px-4 py-1.5 text-sm bg-blue-500 text-white rounded-lg font-medium shadow-sm">Save</button>
            </div>
          </div>
        )}

        {worldbook.length === 0 && !isAdding && (
          <div className="text-center text-gray-400 mt-16">
            <Book size={48} className="mx-auto mb-3 opacity-20" />
            <p className="font-medium">No worldbook entries yet.</p>
            <p className="text-sm mt-1">Add lore to enhance AI memory.</p>
          </div>
        )}

        {worldbook.map(entry => (
          <div key={entry.id} className="bg-white p-4 rounded-xl border shadow-sm relative">
            <button onClick={() => handleDelete(entry.id)} className="absolute top-3 right-3 text-red-400 hover:text-red-600 transition-colors">
              <Trash2 size={18} />
            </button>
            <div className="flex flex-wrap gap-1.5 mb-3 pr-6">
              {entry.keywords.map((kw, i) => (
                <span key={i} className="bg-purple-100 text-purple-700 text-xs px-2.5 py-1 rounded-full font-medium">
                  {kw}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{entry.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
