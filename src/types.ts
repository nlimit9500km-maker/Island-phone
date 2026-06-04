export interface Friend {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  status?: {
    text: string;
    icon: string;
  };
}

export interface Message {
  id: string;
  friendId?: string;
  role: 'user' | 'model';
  content: string;
  type?: 'text' | 'voice';
  voiceDuration?: number;
}

export interface WorldbookEntry {
  id: string;
  keywords: string[];
  content: string;
}

export interface AppSettings {
  apiUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
}
