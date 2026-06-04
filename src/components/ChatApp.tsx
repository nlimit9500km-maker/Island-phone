import {
  ChevronLeft,
  Loader2,
  Plus,
  MoreHorizontal,
  Mic,
  Smile,
  PlusCircle,
  MessageCircle,
  Users,
  Compass,
  User,
  Link,
  Send,
  Edit3,
  Star,
  Settings,
  ChevronRight,
  Aperture,
  Smartphone,
  Frown,
  Meh,
  Briefcase,
  Coffee,
  Activity,
  Moon,
  Music,
  Search,
  Upload,
  Image as ImageIcon,
  Camera,
  MapPin,
  Folder,
  Headphones,
  Keyboard,
  Waves,
  X,
  FolderPlus,
  Link2,
} from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { Message, AppSettings, WorldbookEntry, Friend } from "../types";
import { GoogleGenAI } from "@google/genai";

interface Props {
  messages: Message[];
  setMessages: (m: Message[] | ((prev: Message[]) => Message[])) => void;
  settings: AppSettings;
  worldbook: WorldbookEntry[];
  friends: Friend[];
  setFriends: (f: Friend[]) => void;
  onBack: () => void;
  sharedSong?: any;
}

const PickerColumn = ({
  options,
  value,
  onChange,
  suffix = "",
}: {
  options: string[];
  value: string;
  onChange: (val: string) => void;
  suffix?: string;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemHeight = 40;
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    if (scrollRef.current) {
      const index = options.indexOf(value);
      if (index !== -1) {
        scrollRef.current.scrollTop = index * itemHeight;
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    const index = Math.round(top / itemHeight);
    const selectedOpt = options[index];
    if (selectedOpt && selectedOpt !== localValue) {
      setLocalValue(selectedOpt);
      onChange(selectedOpt);
    }
  };

  return (
    <div className="relative w-24 h-[200px] overflow-hidden">
      <div className="absolute top-1/2 -translate-y-1/2 w-full h-[40px] bg-gray-100 rounded-lg pointer-events-none z-0"></div>
      <div className="absolute inset-x-0 top-0 h-[80px] bg-gradient-to-b from-white via-white/90 to-transparent pointer-events-none z-10"></div>
      <div className="absolute inset-x-0 bottom-0 h-[80px] bg-gradient-to-t from-white via-white/90 to-transparent pointer-events-none z-10"></div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto snap-y snap-mandatory relative z-20 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
        style={{ paddingBottom: "80px", paddingTop: "80px" }}
      >
        {options.map((opt) => (
          <div
            key={opt}
            className={`h-[40px] flex items-center justify-center snap-center text-[17px] transition-all duration-200 ${localValue === opt ? "text-black font-semibold scale-110" : "text-gray-400 scale-100"}`}
          >
            {opt}
            {suffix}
          </div>
        ))}
      </div>
    </div>
  );
};

export function ChatApp({
  messages,
  setMessages,
  settings,
  worldbook,
  friends,
  setFriends,
  onBack,
  sharedSong,
}: Props) {
  const [view, setView] = useState<
    | "list"
    | "chat"
    | "add"
    | "settings"
    | "status"
    | "custom_status"
    | "settings_search"
    | "setting_detail"
    | "about"
    | "profile"
    | "edit_name"
    | "edit_pat"
    | "qr_code"
    | "edit_bio"
    | "edit_island_id"
  >("list");
  const [tab, setTab] = useState<"chats" | "contacts" | "discover" | "me">(
    "chats",
  );
  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
  const [customStatusText, setCustomStatusText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSettingTitle, setActiveSettingTitle] = useState("");
  const [profileName, setProfileName] = useState(
    () => localStorage.getItem("profileName") || "Island User",
  );
  const [profilePat, setProfilePat] = useState(
    () => localStorage.getItem("profilePat") || "",
  );
  const [profileAvatar, setProfileAvatar] = useState(
    () =>
      localStorage.getItem("profileAvatar") ||
      "https://picsum.photos/seed/me/200/200",
  );
  const [profileGender, setProfileGender] = useState(
    () => localStorage.getItem("profileGender") || "设置",
  );
  const [profileBio, setProfileBio] = useState(
    () =>
      localStorage.getItem("profileBio") ||
      "记录生活，记录你。这里是我的个人小宇宙。✨",
  );
  const [profileBirthday, setProfileBirthday] = useState(
    () => localStorage.getItem("profileBirthday") || "设置",
  );
  const [islandId, setIslandId] = useState(
    () => localStorage.getItem("islandId") || "island_12345",
  );
  const [showAvatarOptions, setShowAvatarOptions] = useState(false);
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [showAvatarUrlModal, setShowAvatarUrlModal] = useState(false);
  const [tempAvatarUrl, setTempAvatarUrl] = useState("");
  const [showBirthdayPicker, setShowBirthdayPicker] = useState(false);
  const [tempBirthday, setTempBirthday] = useState({
    year: "2000",
    month: "1",
    day: "1",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileBackground, setProfileBackground] = useState(
    () => localStorage.getItem("profileBackground") || "",
  );
  const [showBgOptions, setShowBgOptions] = useState(false);
  const [showBgUrlModal, setShowBgUrlModal] = useState(false);
  const [tempBgUrl, setTempBgUrl] = useState("");
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const SETTINGS_ITEMS = [
    { title: "个人资料", category: "账号" },
    { title: "启动界面", category: "账号" },
    { title: "通知", category: "通用" },
    { title: "界面与显示", category: "通用" },
    { title: "聊天背景", category: "功能" },
    { title: "聊天记录管理", category: "功能" },
    { title: "Discover管理", category: "功能" },
  ];

  // Add Friend State
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState("");
  const [newBio, setNewBio] = useState("");

  // Chat State
  const [input, setInput] = useState("");
  const [bottomPanel, setBottomPanel] = useState<"none" | "plus" | "emoji" | "voice">("none");
  const [plusPage, setPlusPage] = useState(0);
  const [voiceMode, setVoiceMode] = useState<"none" | "recording" | "cancel">("none");
  const [showVoiceTextInput, setShowVoiceTextInput] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  
  // Voice & Speech recognition
  const voiceStartYRef = useRef<number>(0);
  const voiceTranscriptRef = useRef<string>("");
  const voiceTimerRef = useRef<any>(null);
  const isLongPressRef = useRef<boolean>(false);

  // Emoji Custom Groups & Dynamic uploads (Starts completely blank)
  const [stickerGroups, setStickerGroups] = useState<{ id: string; name: string; emojis: string[] }[]>(() => {
    try {
      const saved = localStorage.getItem("stickerGroups_v4");
      return saved ? JSON.parse(saved) : [
         { id: "my_emojis", name: "我的表情包", emojis: [] }
      ];
    } catch(e) {
      return [
         { id: "my_emojis", name: "我的表情包", emojis: [] }
      ];
    }
  });
  
  const [activeGroupId, setActiveGroupId] = useState<string>("my_emojis");
  const [showCreateGroupInline, setShowCreateGroupInline] = useState(false);
  const [newGroupNameInline, setNewGroupNameInline] = useState("");
  const [showImportDialog, setShowImportDialog] = useState<"none" | "url" | "file">("none");
  const [pastedUrlInline, setPastedUrlInline] = useState("");

  const emojiImageFileInputRef = useRef<HTMLInputElement>(null);
  const emojiDocFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("stickerGroups_v4", JSON.stringify(stickerGroups));
  }, [stickerGroups]);

  const recognitionRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
       const SpeechRecognition = (window as any).webkitSpeechRecognition;
       const recognition = new SpeechRecognition();
       recognition.continuous = true;
       recognition.interimResults = true;
       recognition.lang = 'zh-CN';
       
       recognition.onresult = (event: any) => {
          let transcript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
             transcript += event.results[i][0].transcript;
          }
          if (transcript) {
             setInput(transcript); // live update input
             voiceTranscriptRef.current = transcript;
          }
       };
       recognitionRef.current = recognition;
    }
  }, []);

  const activeFriend = friends.find((f) => f.id === activeFriendId);
  const currentMessages = messages.filter(
    (m) =>
      m.friendId === activeFriendId ||
      (!m.friendId && activeFriendId === "default"),
  );
  const myAvatar =
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Me&backgroundColor=b6e3f4";

  const STATUS_OPTIONS = [
    {
      category: "心情想法",
      items: [
        {
          text: "美滋滋",
          icon: "Smile",
          color: "text-orange-500",
          bg: "bg-orange-50",
        },
        {
          text: "郁闷",
          icon: "Frown",
          color: "text-blue-500",
          bg: "bg-blue-50",
        },
        { text: "发呆", icon: "Meh", color: "text-gray-500", bg: "bg-gray-50" },
      ],
    },
    {
      category: "工作学习",
      items: [
        {
          text: "上班",
          icon: "Briefcase",
          color: "text-amber-600",
          bg: "bg-amber-50",
        },
        {
          text: "摸鱼",
          icon: "Coffee",
          color: "text-green-500",
          bg: "bg-green-50",
        },
      ],
    },
    {
      category: "活动",
      items: [
        {
          text: "运动",
          icon: "Activity",
          color: "text-red-500",
          bg: "bg-red-50",
        },
        {
          text: "听歌",
          icon: "Music",
          color: "text-purple-500",
          bg: "bg-purple-50",
        },
      ],
    },
    {
      category: "休息",
      items: [
        {
          text: "睡觉",
          icon: "Moon",
          color: "text-indigo-500",
          bg: "bg-indigo-50",
        },
      ],
    },
  ];

  const getStatusIcon = (iconName: string, props: any) => {
    const icons: any = {
      Smile,
      Frown,
      Meh,
      Briefcase,
      Coffee,
      Activity,
      Moon,
      Music,
      Edit3,
    };
    const Icon = icons[iconName] || Smile;
    return <Icon {...props} />;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (view === "chat") {
      scrollToBottom();
    }
  }, [currentMessages.length, isLoading, view]);

  useEffect(() => {
    localStorage.setItem("profileName", profileName);
    localStorage.setItem("profilePat", profilePat);
    localStorage.setItem("profileAvatar", profileAvatar);
    localStorage.setItem("profileGender", profileGender);
    localStorage.setItem("profileBio", profileBio);
    localStorage.setItem("profileBirthday", profileBirthday);
    localStorage.setItem("islandId", islandId);
    localStorage.setItem("profileBackground", profileBackground);
  }, [
    profileName,
    profilePat,
    profileAvatar,
    profileGender,
    profileBio,
    profileBirthday,
    islandId,
    profileBackground,
  ]);

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileBackground(reader.result as string);
        setShowBgOptions(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgUrl = () => {
    setShowBgOptions(false);
    setShowBgUrlModal(true);
  };

  const handleAddFriend = () => {
    if (!newName.trim()) return;
    const newFriend: Friend = {
      id: Date.now().toString(),
      name: newName.trim(),
      avatar:
        newAvatar.trim() ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(newName.trim())}&backgroundColor=c0aede`,
      bio: newBio.trim(),
    };
    setFriends([...friends, newFriend]);
    setView("list");
    setNewName("");
    setNewAvatar("");
    setNewBio("");
  };

  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    Array.from(files).forEach((file: any) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          setStickerGroups(prev => prev.map(g => {
            if (g.id === activeGroupId) {
              return { ...g, emojis: [...g.emojis, base64] };
            }
            return g;
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handlePasteUrlConfirm = () => {
     if (!pastedUrlInline.trim()) return;
     const target = pastedUrlInline.trim();
     setStickerGroups(prev => prev.map(g => {
       if (g.id === activeGroupId) {
         return { ...g, emojis: [...g.emojis, target] };
       }
       return g;
     }));
     setPastedUrlInline("");
     setShowImportDialog("none");
  };

  const handleCreateGroup = () => {
    if (!newGroupNameInline.trim()) return;
    const newGroup = {
      id: "group_" + Date.now().toString(),
      name: newGroupNameInline.trim(),
      emojis: []
    };
    setStickerGroups(prev => [...prev, newGroup]);
    setActiveGroupId(newGroup.id);
    setNewGroupNameInline("");
    setShowCreateGroupInline(false);
  };

  const handleFileUploadAndParse = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
       const text = event.target?.result as string;
       if (text) {
          const urlRegex = /(https?:\/\/[^\s"'<>\[\]\(\)]+)/gi;
          const urls = text.match(urlRegex) || [];
          if (urls.length > 0) {
             setStickerGroups(prev => prev.map(g => {
                if (g.id === activeGroupId) {
                   return { ...g, emojis: [...g.emojis, ...urls] };
                }
                return g;
             }));
             alert(`成功从文件中识别并导入了 ${urls.length} 个表情包 URL！`);
          } else {
             alert("未在文件中找到任何有效的表情包 URL！");
          }
       }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSend = async (messageType: "text" | "voice" = "text", explicitContent?: string) => {
    const textToSend = explicitContent !== undefined ? explicitContent : input;
    if (!textToSend.trim() || isLoading || !activeFriendId) return;

    const voiceSeconds = messageType === "voice" ? Math.max(1, Math.min(60, Math.round(textToSend.trim().length * 0.4) + 1)) : undefined;

    const userMsg: Message = {
      id: Date.now().toString(),
      friendId: activeFriendId,
      role: "user",
      content: textToSend.trim(),
      type: messageType,
      voiceDuration: voiceSeconds,
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      // Process Worldbook
      const recentText = currentMessages
        .slice(-2)
        .concat(userMsg)
        .map((m) => m.content)
        .join("\n");
      const activeWb = worldbook.filter((wb) =>
        wb.keywords.some((kw) => recentText.includes(kw)),
      );

      let systemContent =
        settings.systemPrompt || "You are a helpful AI assistant.";
      if (activeFriend?.bio) {
        systemContent = `You are playing the role of ${activeFriend.name}. ${activeFriend.bio}\n\n${systemContent}`;
      }

      if (sharedSong) {
        systemContent += `\n\n[Shared Context]\nThe user is currently listening to a song: ${sharedSong.title} (${sharedSong.platform}). You are listening to it with them. Feel free to naturally react to this if the user brings it up or it makes sense in context.`;
      }

      if (activeWb.length > 0) {
        systemContent +=
          "\n\n[Worldbook Context]\n" +
          activeWb.map((w) => w.content).join("\n\n");
      }

      let replyText = "";

      if (settings.apiUrl) {
        const apiMessages = [
          { role: "system", content: systemContent },
          ...newMessages
            .filter(
              (m) =>
                m.friendId === activeFriendId ||
                (!m.friendId && activeFriendId === "default"),
            )
            .map((m) => ({
              role: m.role === "model" ? "assistant" : m.role,
              content: m.content,
            })),
        ];

        const res = await fetch(settings.apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(settings.apiKey
              ? { Authorization: `Bearer ${settings.apiKey}` }
              : {}),
          },
          body: JSON.stringify({
            model: settings.model || "gpt-3.5-turbo",
            messages: apiMessages,
          }),
        });

        if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
        const data = await res.json();
        replyText = data.choices[0].message.content;
      } else {
        const ai = new GoogleGenAI({
          apiKey: settings.apiKey || process.env.GEMINI_API_KEY,
        });
        const contents = newMessages
          .filter(
            (m) =>
              m.friendId === activeFriendId ||
              (!m.friendId && activeFriendId === "default"),
          )
          .map((m) => ({
            role: m.role,
            parts: [{ text: m.content }],
          }));

        const response = await ai.models.generateContent({
          model: settings.model || "gemini-3.5-flash",
          contents: contents,
          config: {
            systemInstruction: systemContent,
          },
        });
        replyText = response.text || "";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          friendId: activeFriendId,
          role: "model",
          content: replyText,
        },
      ]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          friendId: activeFriendId,
          role: "model",
          content: `**Error:** ${error.message}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (view === "list") {
    return (
      <div className="flex flex-col h-full bg-white text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-200">
          <button
            onClick={onBack}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto">
            {tab === "chats"
              ? "Island"
              : tab === "contacts"
                ? "通讯录"
                : tab === "discover"
                  ? "发现"
                  : ""}
          </h1>
          {tab === "me" ? (
            <button className="p-2 -mr-2 text-gray-800">
              <Send size={24} />
            </button>
          ) : (
            <button
              onClick={() => setView("add")}
              className={`p-2 -mr-2 text-gray-800 ${tab !== "chats" && tab !== "contacts" ? "opacity-0 pointer-events-none" : ""}`}
            >
              <Plus size={24} />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto bg-white pb-4">
          {tab === "chats" && (
            <>
              {/* Pinned Slogan Banner */}
              <div className="flex items-center justify-center py-1.5 px-3 bg-transparent border-b border-gray-100 text-[12px] text-gray-400 space-x-1.5">
                <Link size={14} className="text-gray-400" />
                <span>你我开始链接，在此刻。✌️( ˶ˆ꒳ˆ˵ )-</span>
              </div>
              {friends.map((friend) => {
                const friendMsgs = messages.filter(
                  (m) =>
                    m.friendId === friend.id ||
                    (!m.friendId && friend.id === "default"),
                );
                const lastMsg = friendMsgs[friendMsgs.length - 1];
                return (
                  <div
                    key={friend.id}
                    onClick={() => {
                      setActiveFriendId(friend.id);
                      setView("chat");
                    }}
                    className="flex items-center p-3 border-b border-gray-100 bg-white active:bg-gray-200 cursor-pointer transition-colors"
                  >
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                      className="w-12 h-12 rounded-md bg-gray-200 object-cover shrink-0"
                    />
                    <div className="ml-3 flex-1 overflow-hidden">
                      <div className="flex justify-between items-center">
                        <h3 className="font-normal text-[16px] text-gray-900 truncate">
                          {friend.name}
                        </h3>
                        <span className="text-[12px] text-gray-400">12:00</span>
                      </div>
                      <p className="text-[13px] text-gray-500 truncate mt-0.5">
                        {lastMsg ? lastMsg.content : friend.bio || "暂无消息"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === "me" && (
            <div className="min-h-full bg-[#FAFAFA]">
              {/* iCity style profile */}
              <div
                className="h-32 relative flex justify-center bg-cover bg-center"
                style={{
                  backgroundImage: profileBackground
                    ? `url(${profileBackground})`
                    : "linear-gradient(to right, #e0eafc, #cfdef3)",
                }}
              >
                <div className="absolute -bottom-10">
                  <img
                    src={profileAvatar}
                    alt="My Avatar"
                    className="w-20 h-20 rounded-full border-4 border-white bg-white object-cover shadow-sm"
                  />
                </div>
              </div>
              <div className="pt-[60px] px-6 pb-6 bg-white border-b border-gray-100 flex flex-col items-center text-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {profileName}
                </h2>
                <p className="text-sm text-gray-500 mt-1">ID: {islandId}</p>
                <p className="text-[14px] text-gray-700 mt-3 w-full px-2 whitespace-normal break-words leading-relaxed">
                  {profileBio}
                </p>
                <div className="flex justify-center gap-3 mt-6 w-full">
                  <div
                    className="flex-1 flex items-center justify-center space-x-1.5 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg py-2.5 border border-gray-100 cursor-pointer"
                    onClick={() => setShowBgOptions(true)}
                  >
                    <Edit3 size={16} className="text-gray-600" />
                    <span className="text-[13px] text-gray-700 font-medium">
                      修改背景
                    </span>
                  </div>
                  <div className="flex-1 flex items-center justify-center space-x-1.5 bg-orange-50 hover:bg-orange-100 transition-colors rounded-lg py-2.5 border border-orange-100/50 cursor-pointer">
                    <Star size={16} className="text-orange-500" />
                    <span className="text-[13px] text-gray-700 font-medium">
                      收藏
                    </span>
                  </div>
                  <div
                    onClick={() => setView("settings")}
                    className="flex-1 flex items-center justify-center space-x-1.5 bg-blue-50 hover:bg-blue-100 transition-colors rounded-lg py-2.5 border border-blue-100/50 cursor-pointer"
                  >
                    <Settings size={16} className="text-blue-500" />
                    <span className="text-[13px] text-gray-700 font-medium">
                      设置
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2 bg-white border-y border-gray-100">
                <div className="flex items-center px-4 py-3.5 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors">
                  <Aperture size={22} className="text-blue-500 mr-4" />
                  <span className="text-[16px] text-gray-900 flex-1">
                    Moments
                  </span>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
                <div className="flex items-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors">
                  <Smile size={22} className="text-orange-500 mr-4" />
                  <span className="text-[16px] text-gray-900 flex-1">
                    Sticker Gallery
                  </span>
                  <ChevronRight size={20} className="text-gray-400" />
                </div>
              </div>
            </div>
          )}

          {tab !== "chats" && tab !== "me" && (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
              {tab} 页面开发中...
            </div>
          )}

          {/* Background Options Action Sheet */}
          {showBgOptions && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setShowBgOptions(false)}
              ></div>
              <div className="bg-[#F2F2F7] rounded-t-xl pb-8 relative z-10">
                <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                  <div className="py-3 text-center border-b border-gray-100 text-[13px] text-gray-500">
                    修改背景
                  </div>
                  <button
                    className="w-full py-4 text-[17px] text-blue-500 bg-white border-b border-gray-100 active:bg-gray-50"
                    onClick={() => bgFileInputRef.current?.click()}
                  >
                    从图库中选择
                  </button>
                  <button
                    className="w-full py-4 text-[17px] text-blue-500 bg-white active:bg-gray-50"
                    onClick={handleBgUrl}
                  >
                    上传URL链接
                  </button>
                </div>
                <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                  <button
                    className="w-full py-4 text-[17px] text-blue-500 font-semibold bg-white active:bg-gray-50"
                    onClick={() => setShowBgOptions(false)}
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Background URL Modal */}
          {showBgUrlModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setShowBgUrlModal(false)}
              ></div>
              <div className="bg-white rounded-xl w-[85%] max-w-sm p-6 relative z-10 shadow-xl">
                <h3 className="text-[17px] font-semibold text-center mb-4">
                  填写图片链接
                </h3>
                <input
                  type="text"
                  placeholder="https://..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-3 mb-5 outline-none focus:border-blue-500 text-[15px]"
                  value={tempBgUrl}
                  onChange={(e) => setTempBgUrl(e.target.value)}
                  autoFocus
                />
                <div className="flex justify-between gap-3">
                  <button
                    className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium active:bg-gray-200 text-[15px]"
                    onClick={() => setShowBgUrlModal(false)}
                  >
                    取消
                  </button>
                  <button
                    className="flex-1 py-2.5 bg-[#07C160] text-white rounded-lg font-medium active:bg-[#06ad56] disabled:opacity-50 text-[15px]"
                    disabled={!tempBgUrl.trim()}
                    onClick={() => {
                      if (tempBgUrl.trim()) {
                        setProfileBackground(tempBgUrl.trim());
                        setShowBgUrlModal(false);
                        setTempBgUrl("");
                      }
                    }}
                  >
                    确定
                  </button>
                </div>
              </div>
            </div>
          )}

          <input
            type="file"
            ref={bgFileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleBgUpload}
          />
        </div>

        {/* Bottom Navigation */}
        <div className="bg-[#F7F7F7] border-t border-gray-200 flex justify-around items-center pt-2 pb-8 shrink-0">
          <div
            onClick={() => setTab("chats")}
            className={`flex flex-col items-center justify-center w-16 cursor-pointer ${tab === "chats" ? "text-[#07C160]" : "text-gray-900"}`}
          >
            <MessageCircle
              size={24}
              fill={tab === "chats" ? "currentColor" : "none"}
              className="mb-0.5"
            />
            <span className="text-[10px] font-medium">Chats</span>
          </div>
          <div
            onClick={() => setTab("contacts")}
            className={`flex flex-col items-center justify-center w-16 cursor-pointer ${tab === "contacts" ? "text-[#07C160]" : "text-gray-900"}`}
          >
            <Users
              size={24}
              fill={tab === "contacts" ? "currentColor" : "none"}
              className="mb-0.5"
            />
            <span className="text-[10px] font-medium">Contacts</span>
          </div>
          <div
            onClick={() => setTab("discover")}
            className={`flex flex-col items-center justify-center w-16 cursor-pointer ${tab === "discover" ? "text-[#07C160]" : "text-gray-900"}`}
          >
            <Compass
              size={24}
              fill={tab === "discover" ? "currentColor" : "none"}
              className="mb-0.5"
            />
            <span className="text-[10px] font-medium">Discover</span>
          </div>
          <div
            onClick={() => setTab("me")}
            className={`flex flex-col items-center justify-center w-16 cursor-pointer ${tab === "me" ? "text-[#07C160]" : "text-gray-900"}`}
          >
            <User
              size={24}
              fill={tab === "me" ? "currentColor" : "none"}
              className="mb-0.5"
            />
            <span className="text-[10px] font-medium">Me</span>
          </div>
        </div>
      </div>
    );
  }

  if (view === "add") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("list")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">添加朋友</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-12">
          <div className="bg-white rounded-lg overflow-hidden">
            <div className="p-3 border-b border-gray-100 flex items-center">
              <label className="text-[16px] w-20 text-gray-900">昵称</label>
              <input
                type="text"
                placeholder="例如：张三"
                className="flex-1 outline-none text-gray-900 bg-transparent text-[16px]"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="p-3 border-b border-gray-100 flex items-center">
              <label className="text-[16px] w-20 text-gray-900">头像</label>
              <input
                type="text"
                placeholder="图片URL (选填)"
                className="flex-1 outline-none text-gray-900 bg-transparent text-[16px]"
                value={newAvatar}
                onChange={(e) => setNewAvatar(e.target.value)}
              />
            </div>
            <div className="p-3 flex items-start">
              <label className="text-[16px] w-20 text-gray-900 pt-1">
                人设
              </label>
              <textarea
                rows={4}
                placeholder="描述Ta的性格、说话方式等..."
                className="flex-1 outline-none text-gray-900 resize-none bg-transparent text-[16px] pt-1"
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
              />
            </div>
          </div>
          <button
            onClick={handleAddFriend}
            disabled={!newName.trim()}
            className="w-full py-3 bg-[#07C160] text-white rounded-lg font-medium text-[17px] disabled:opacity-50 disabled:bg-[#A9E9C2] transition-colors active:bg-[#06AD56]"
          >
            添加到通讯录
          </button>
        </div>
      </div>
    );
  }

  if (view === "settings_search") {
    const filteredSettings = SETTINGS_ITEMS.filter((item) =>
      item.title.includes(searchQuery),
    );

    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-2 flex items-center px-3 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <div className="flex-1 bg-white rounded-md flex items-center px-3 py-1.5 mr-3">
            <Search size={16} className="text-gray-400 mr-1.5" />
            <input
              type="text"
              className="flex-1 outline-none bg-transparent text-[15px] text-gray-900"
              placeholder="搜索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
          <button
            onClick={() => {
              setView("settings");
              setSearchQuery("");
            }}
            className="text-[15px] text-[#576B95] font-medium active:opacity-70"
          >
            取消
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white">
          {searchQuery ? (
            filteredSettings.length > 0 ? (
              <div className="pl-4">
                {filteredSettings.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 pr-4 border-b border-gray-100 flex items-center active:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setActiveSettingTitle(item.title);
                      setView("setting_detail");
                    }}
                  >
                    <div className="flex-1">
                      <div className="text-[16px] text-gray-900">
                        {item.title}
                      </div>
                      <div className="text-[12px] text-gray-500 mt-0.5">
                        {item.category}
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="pt-[60px] text-center text-gray-500 text-[15px]">
                无搜索结果
              </div>
            )
          ) : (
            <div className="pt-[60px] text-center text-gray-400 text-[14px]">
              输入设置项名称进行搜索
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === "setting_detail") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("settings")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">
            {activeSettingTitle}
          </h1>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500 text-[15px]">
          {activeSettingTitle} 设置页面开发中...
        </div>
      </div>
    );
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileAvatar(reader.result as string);
        setShowAvatarOptions(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUrl = () => {
    setShowAvatarOptions(false);
    setShowAvatarUrlModal(true);
  };

  if (view === "profile") {
    return (
      <div className="flex flex-col h-full bg-[#F2F2F7] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#F2F2F7] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("settings")}
            className="p-2 -ml-2 text-blue-500 flex items-center"
          >
            <ChevronLeft size={24} />
            <span className="text-[17px]">设置</span>
          </button>
          <h1 className="font-semibold text-[17px] mx-auto pr-16">个人资料</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-12">
          {/* Avatar Section - Polaroid Style */}
          <div className="flex flex-col items-center pt-8 pb-8">
            <div
              className="bg-white p-3 pb-5 shadow-md border border-gray-200 transform -rotate-2 cursor-pointer active:scale-95 transition-transform hover:shadow-lg"
              onClick={() => setShowAvatarOptions(true)}
            >
              <div className="w-32 h-32 bg-gray-200 overflow-hidden mb-3 border border-gray-100">
                <img
                  src={profileAvatar}
                  alt="avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-center text-[15px] text-gray-700 font-medium tracking-wide">
                修改头像
              </div>
            </div>
          </div>

          {/* Info Sections */}
          <div className="bg-white border-y border-gray-200/60">
            <div
              className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setView("edit_name")}
            >
              <span className="text-[16px] text-gray-900 w-24">昵称</span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2">
                {profileName}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setView("edit_island_id")}
            >
              <span className="text-[16px] text-gray-900 w-24">Island ID</span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2">
                {islandId}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setShowGenderOptions(true)}
            >
              <span className="text-[16px] text-gray-900 w-24">性别</span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2">
                {profileGender}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setView("edit_bio")}
            >
              <span className="text-[16px] text-gray-900 w-24">简言</span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2 truncate">
                {profileBio}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setView("edit_pat")}
            >
              <span className="text-[16px] text-gray-900 w-24">拍一拍</span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2">
                {profilePat || "设置"}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setShowBirthdayPicker(true)}
            >
              <span className="text-[16px] text-gray-900 w-36">
                我在某日降临人间
              </span>
              <span className="text-[16px] text-gray-500 flex-1 text-right mr-2">
                {profileBirthday}
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>
        </div>

        {/* Avatar Options Action Sheet */}
        {showAvatarOptions && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowAvatarOptions(false)}
            ></div>
            <div className="bg-[#F2F2F7] rounded-t-xl pb-8 relative z-10">
              <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                <div className="py-3 text-center border-b border-gray-100 text-[13px] text-gray-500">
                  修改头像
                </div>
                <button
                  className="w-full py-4 text-[17px] text-blue-500 bg-white border-b border-gray-100 active:bg-gray-50"
                  onClick={() => fileInputRef.current?.click()}
                >
                  从图库中选择
                </button>
                <button
                  className="w-full py-4 text-[17px] text-blue-500 bg-white active:bg-gray-50"
                  onClick={handleAvatarUrl}
                >
                  上传URL链接
                </button>
              </div>
              <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                <button
                  className="w-full py-4 text-[17px] text-blue-500 font-semibold bg-white active:bg-gray-50"
                  onClick={() => setShowAvatarOptions(false)}
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Gender Options Action Sheet */}
        {showGenderOptions && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowGenderOptions(false)}
            ></div>
            <div className="bg-[#F2F2F7] rounded-t-xl pb-8 relative z-10">
              <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                <div className="py-3 text-center border-b border-gray-100 text-[13px] text-gray-500">
                  选择性别
                </div>
                {["女", "男", "其他"].map((g) => (
                  <button
                    key={g}
                    className="w-full py-4 text-[17px] text-blue-500 bg-white border-b border-gray-100 active:bg-gray-50"
                    onClick={() => {
                      setProfileGender(g);
                      setShowGenderOptions(false);
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="bg-white rounded-xl mx-2 mt-2 overflow-hidden">
                <button
                  className="w-full py-4 text-[17px] text-blue-500 font-semibold bg-white active:bg-gray-50"
                  onClick={() => setShowGenderOptions(false)}
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Avatar URL Modal */}
        {showAvatarUrlModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowAvatarUrlModal(false)}
            ></div>
            <div className="bg-white rounded-xl w-[85%] max-w-sm p-6 relative z-10 shadow-xl">
              <h3 className="text-[17px] font-semibold text-center mb-4">
                填写图片链接
              </h3>
              <input
                type="text"
                placeholder="https://..."
                className="w-full border border-gray-200 rounded-lg px-3 py-3 mb-5 outline-none focus:border-blue-500 text-[15px]"
                value={tempAvatarUrl}
                onChange={(e) => setTempAvatarUrl(e.target.value)}
                autoFocus
              />
              <div className="flex justify-between gap-3">
                <button
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium active:bg-gray-200 text-[15px]"
                  onClick={() => setShowAvatarUrlModal(false)}
                >
                  取消
                </button>
                <button
                  className="flex-1 py-2.5 bg-[#07C160] text-white rounded-lg font-medium active:bg-[#06ad56] disabled:opacity-50 text-[15px]"
                  disabled={!tempAvatarUrl.trim()}
                  onClick={() => {
                    if (tempAvatarUrl.trim()) {
                      setProfileAvatar(tempAvatarUrl.trim());
                      setShowAvatarUrlModal(false);
                      setTempAvatarUrl("");
                    }
                  }}
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Birthday Picker Modal */}
        {showBirthdayPicker && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowBirthdayPicker(false)}
            ></div>
            <div className="bg-white rounded-t-xl pb-8 relative z-10">
              <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
                <button
                  className="text-[16px] text-gray-500"
                  onClick={() => setShowBirthdayPicker(false)}
                >
                  取消
                </button>
                <span className="text-[16px] font-medium">选择出生日期</span>
                <button
                  className="text-[16px] text-[#07C160] font-medium"
                  onClick={() => {
                    setProfileBirthday(
                      `${tempBirthday.year}-${tempBirthday.month.padStart(2, "0")}-${tempBirthday.day.padStart(2, "0")}`,
                    );
                    setShowBirthdayPicker(false);
                  }}
                >
                  确定
                </button>
              </div>
              <div className="flex justify-center items-center gap-2 px-4 py-6">
                <PickerColumn
                  options={Array.from({ length: 100 }, (_, i) =>
                    (new Date().getFullYear() - i).toString(),
                  )}
                  value={tempBirthday.year}
                  onChange={(val) =>
                    setTempBirthday((prev) => ({ ...prev, year: val }))
                  }
                  suffix="年"
                />
                <PickerColumn
                  options={Array.from({ length: 12 }, (_, i) =>
                    (i + 1).toString(),
                  )}
                  value={tempBirthday.month}
                  onChange={(val) =>
                    setTempBirthday((prev) => ({ ...prev, month: val }))
                  }
                  suffix="月"
                />
                <PickerColumn
                  options={Array.from({ length: 31 }, (_, i) =>
                    (i + 1).toString(),
                  )}
                  value={tempBirthday.day}
                  onChange={(val) =>
                    setTempBirthday((prev) => ({ ...prev, day: val }))
                  }
                  suffix="日"
                />
              </div>
            </div>
          </div>
        )}

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleAvatarUpload}
        />
      </div>
    );
  }

  if (view === "edit_bio") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-gray-900 w-12 text-left"
          >
            取消
          </button>
          <h1 className="font-medium text-[17px] mx-auto">更改简言</h1>
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-white bg-[#07C160] px-3 py-1 rounded-md font-medium disabled:opacity-50"
          >
            保存
          </button>
        </div>
        <div className="mt-4 bg-white px-4 py-3 border-y border-gray-200/60">
          <textarea
            value={profileBio}
            onChange={(e) => setProfileBio(e.target.value)}
            className="w-full outline-none text-[16px] text-gray-900 bg-transparent resize-none h-24"
            placeholder="介绍一下自己吧..."
            autoFocus
          />
        </div>
        <p className="px-4 mt-2 text-[13px] text-gray-500">
          简言将展示在你的个人主页上。
        </p>
      </div>
    );
  }

  if (view === "edit_name") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-gray-900 w-12 text-left"
          >
            取消
          </button>
          <h1 className="font-medium text-[17px] mx-auto">更改名字</h1>
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-white bg-[#07C160] px-3 py-1 rounded-md font-medium disabled:opacity-50"
          >
            保存
          </button>
        </div>
        <div className="mt-4 bg-white px-4 py-3 border-y border-gray-200/60">
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full outline-none text-[16px] text-gray-900 bg-transparent"
            autoFocus
          />
        </div>
        <p className="px-4 mt-2 text-[13px] text-gray-500">
          好名字可以让你的朋友更容易记住你。
        </p>
      </div>
    );
  }

  if (view === "edit_island_id") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-gray-900 w-12 text-left"
          >
            取消
          </button>
          <h1 className="font-medium text-[17px] mx-auto">更改 Island ID</h1>
          <button
            onClick={() => setView("profile")}
            className="text-[16px] text-white bg-[#07C160] px-3 py-1 rounded-md font-medium disabled:opacity-50"
          >
            保存
          </button>
        </div>
        <div className="mt-4 bg-white px-4 py-3 border-y border-gray-200/60">
          <input
            type="text"
            value={islandId}
            onChange={(e) => setIslandId(e.target.value)}
            className="w-full outline-none text-[16px] text-gray-900 bg-transparent"
            autoFocus
          />
        </div>
        <p className="px-4 mt-2 text-[13px] text-gray-500">
          Island ID 是你在岛上的唯一凭证，请谨慎修改。
        </p>
      </div>
    );
  }

  if (view === "edit_pat") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("profile")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">拍一拍</h1>
        </div>
        <div className="mt-8 flex flex-col items-center px-8">
          <p className="text-[14px] text-gray-500 mb-6 text-center">
            设置拍一拍后缀
          </p>
          <div className="flex items-center justify-center space-x-2 w-full">
            <span className="text-[16px] text-gray-900 shrink-0">
              朋友拍了拍我
            </span>
            <div className="bg-white px-3 py-2 rounded-md border border-gray-200 flex-1">
              <input
                type="text"
                value={profilePat}
                onChange={(e) => setProfilePat(e.target.value)}
                className="w-full outline-none text-[16px] text-gray-900 bg-transparent"
                placeholder="的..."
              />
            </div>
          </div>
          <button
            onClick={() => setView("profile")}
            className="mt-8 w-48 py-2.5 bg-[#07C160] text-white rounded-lg font-medium text-[16px]"
          >
            完成
          </button>
        </div>
      </div>
    );
  }

  if (view === "qr_code") {
    return (
      <div className="flex flex-col h-full bg-gray-900 text-white">
        <div className="pt-[60px] pb-3 flex items-center px-4 shrink-0">
          <button
            onClick={() => setView("profile")}
            className="p-2 -ml-2 text-white flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">二维码名片</h1>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 text-black shadow-lg">
            <div className="flex items-center mb-6">
              <img
                src="https://picsum.photos/seed/me/200/200"
                alt="avatar"
                className="w-14 h-14 rounded-md object-cover mr-3"
              />
              <div>
                <h2 className="text-[17px] font-medium text-gray-900">
                  {profileName}
                </h2>
                <p className="text-[13px] text-gray-500 mt-0.5">地区：未知</p>
              </div>
            </div>
            <div className="aspect-square w-full bg-gray-100 rounded-lg flex items-center justify-center mb-6">
              <Aperture size={120} className="text-gray-400" />
            </div>
            <p className="text-center text-[13px] text-gray-500">
              扫一扫上面的二维码图案，加我为朋友
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (view === "about") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("settings")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center pt-16">
          {/* App Icon */}
          <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-5">
            <Compass size={44} className="text-blue-500" />
          </div>

          {/* App Name */}
          <h2 className="text-[22px] font-bold text-gray-900 mb-1">Island</h2>

          {/* Version */}
          <p className="text-[14px] text-gray-500 mb-12">Version 1.0</p>

          {/* Divider */}
          <div className="w-full h-[1px] bg-gray-200/80"></div>

          {/* Release Notes Button */}
          <div className="w-full bg-white">
            <div
              className="flex items-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("版本小记");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">版本小记</span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "settings") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <style>{`
          @keyframes float-horizontal {
            0%, 100% { transform: translateX(-15px); }
            50% { transform: translateX(15px); }
          }
          .animate-float-horizontal {
            animation: float-horizontal 5s ease-in-out infinite;
          }
        `}</style>
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50">
          <button
            onClick={() => setView("list")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">设置</h1>
        </div>
        <div className="flex-1 overflow-y-auto flex flex-col pb-8">
          {/* Search Bar */}
          <div className="px-3 py-2 bg-[#EDEDED] shrink-0">
            <div
              className="bg-white rounded-md flex items-center justify-center px-3 py-1.5 text-gray-400 cursor-pointer active:bg-gray-50 transition-colors"
              onClick={() => setView("settings_search")}
            >
              <Search size={16} className="mr-1.5" />
              <span className="text-[15px]">搜索</span>
            </div>
          </div>

          {/* Section 1: 账号 */}
          <div className="text-[13px] text-gray-500 px-4 h-10 flex items-center shrink-0">
            账号
          </div>
          <div className="bg-white border-y border-gray-200/60 shrink-0">
            <div
              className="flex items-center px-4 py-3.5 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setView("profile")}
            >
              <span className="text-[16px] text-gray-900 flex-1">个人资料</span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("启动界面");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">启动界面</span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>

          {/* Section 2: 通用 */}
          <div className="text-[13px] text-gray-500 px-4 h-10 flex items-center shrink-0">
            通用
          </div>
          <div className="bg-white border-y border-gray-200/60 shrink-0">
            <div
              className="flex items-center px-4 py-3.5 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("通知");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">通知</span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("界面与显示");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">
                界面与显示
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>

          {/* Section 3: 功能 */}
          <div className="text-[13px] text-gray-500 px-4 h-10 flex items-center shrink-0">
            功能
          </div>
          <div className="bg-white border-y border-gray-200/60 shrink-0">
            <div
              className="flex items-center px-4 py-3.5 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("聊天背景");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">聊天背景</span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3.5 border-b border-gray-100 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("聊天记录管理");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">
                聊天记录管理
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
            <div
              className="flex items-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => {
                setActiveSettingTitle("Discover管理");
                setView("setting_detail");
              }}
            >
              <span className="text-[16px] text-gray-900 flex-1">
                Discover管理
              </span>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </div>

          {/* Island Animation Section */}
          <div className="mt-auto bg-white border-y border-gray-200/60 flex flex-col py-4 relative overflow-hidden shrink-0 min-h-[180px]">
            {/* Top Bar inside Island Section */}
            <div className="w-full flex justify-between items-center px-4 mb-2 z-10 relative">
              <button
                onClick={() => setView("about")}
                className="text-[14px] text-[#576B95] active:opacity-70 w-16 text-left"
              >
                关于
              </button>
              <span className="text-[16px] font-semibold tracking-wider text-gray-800 absolute left-1/2 -translate-x-1/2 ml-2">
                Island
              </span>
              <span className="text-[14px] text-gray-400 w-16 text-right">
                版本1.0
              </span>
            </div>

            {/* Floating Island SVG */}
            <div className="animate-float-horizontal flex-1 flex items-center justify-center pointer-events-none">
              <svg
                width="180"
                height="120"
                viewBox="0 0 180 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Water ripples */}
                <ellipse
                  cx="90"
                  cy="95"
                  rx="70"
                  ry="15"
                  fill="#E0F2FE"
                  opacity="0.6"
                />
                <ellipse
                  cx="90"
                  cy="95"
                  rx="50"
                  ry="8"
                  fill="#BAE6FD"
                  opacity="0.8"
                />

                {/* Island Base */}
                <path
                  d="M30 80 C 30 80, 50 100, 90 100 C 130 100, 150 80, 150 80 C 150 80, 130 70, 90 70 C 50 70, 30 80, 30 80 Z"
                  fill="#D4D4D8"
                />
                <path
                  d="M30 80 C 30 80, 50 65, 90 65 C 130 65, 150 80, 150 80 C 150 80, 130 70, 90 70 C 50 70, 30 80, 30 80 Z"
                  fill="#A7F3D0"
                />

                {/* Mountain 1 */}
                <path d="M50 70 L 80 30 L 110 70 Z" fill="#9CA3AF" />
                <path d="M80 30 L 110 70 L 80 70 Z" fill="#6B7280" />
                {/* Snow cap */}
                <path
                  d="M80 30 L 65 50 L 75 48 L 80 55 L 85 48 L 95 50 Z"
                  fill="#F3F4F6"
                />

                {/* Mountain 2 */}
                <path d="M90 75 L 120 40 L 140 75 Z" fill="#D1D5DB" />
                <path d="M120 40 L 140 75 L 120 75 Z" fill="#9CA3AF" />

                {/* Trees */}
                <circle cx="60" cy="65" r="8" fill="#10B981" />
                <circle cx="70" cy="70" r="6" fill="#059669" />
                <circle cx="125" cy="68" r="7" fill="#34D399" />

                {/* Sun */}
                <circle cx="130" cy="30" r="12" fill="#FCD34D" />

                {/* Clouds */}
                <path
                  d="M30 40 Q 35 30 45 35 Q 55 30 60 40 Q 65 45 55 50 L 35 50 Q 25 45 30 40 Z"
                  fill="#FFFFFF"
                  opacity="0.8"
                />
                <path
                  d="M140 50 Q 145 45 150 48 Q 155 45 160 50 Q 165 55 155 58 L 145 58 Q 135 55 140 50 Z"
                  fill="#FFFFFF"
                  opacity="0.6"
                />
              </svg>
            </div>
          </div>

          {/* Section 4: 切换账号 */}
          <div className="mt-2 bg-white border-y border-gray-200/60 shrink-0">
            <div className="flex items-center justify-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors">
              <span className="text-[16px] text-gray-900">切换账号</span>
            </div>
          </div>

          {/* Section 5: 退出登录 */}
          <div className="mt-2 bg-white border-y border-gray-200/60 shrink-0 mb-8">
            <div className="flex items-center justify-center px-4 py-3.5 active:bg-gray-50 cursor-pointer transition-colors">
              <span className="text-[16px] text-red-500 font-medium">
                退出登录
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "custom_status") {
    return (
      <div className="flex flex-col h-full bg-white text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 shrink-0 z-10">
          <button
            onClick={() => setView("status")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center space-x-1 ml-1">
            <Edit3 size={18} className="text-gray-700" />
            <span className="font-medium text-[17px] text-gray-800">
              自定义状态
            </span>
          </div>
          <div className="flex-1"></div>
        </div>

        <div className="flex-1 px-6 pt-4 flex flex-col">
          <textarea
            value={customStatusText}
            onChange={(e) => setCustomStatusText(e.target.value)}
            placeholder="说点什么..."
            className="w-full bg-transparent outline-none resize-none text-[16px] leading-relaxed min-h-[120px]"
            autoFocus
          />

          <div
            className="inline-flex items-center space-x-1 bg-gray-100/80 px-3 py-1.5 rounded-full self-start cursor-pointer active:opacity-70 mt-2"
            onClick={() => setCustomStatusText((prev) => prev + "#")}
          >
            <span className="text-blue-500 font-medium text-[14px]">#</span>
            <span className="text-[13px] text-gray-600">话题</span>
          </div>

          <div className="mt-auto pb-8 flex items-end justify-between">
            <div className="flex space-x-5">
              <div className="flex flex-col items-center cursor-pointer active:opacity-70">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-1.5">
                  <Aperture size={18} className="text-gray-600" />
                </div>
                <span className="text-[10px] text-gray-500">背景</span>
              </div>
              <div className="flex flex-col items-center cursor-pointer active:opacity-70">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-1.5">
                  <Compass size={18} className="text-gray-600" />
                </div>
                <span className="text-[10px] text-gray-500">位置</span>
              </div>
              <div className="flex flex-col items-center cursor-pointer active:opacity-70">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-1.5">
                  <Users size={18} className="text-gray-600" />
                </div>
                <span className="text-[10px] text-gray-500">公开</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (activeFriendId) {
                  setFriends(
                    friends.map((f) =>
                      f.id === activeFriendId
                        ? {
                            ...f,
                            status: {
                              text: customStatusText.trim() || "自定义",
                              icon: "Edit3",
                            },
                          }
                        : f,
                    ),
                  );
                  setView("chat");
                  setCustomStatusText("");
                }
              }}
              className="bg-[#07C160] text-white px-7 py-2.5 rounded-lg font-medium text-[15px] active:bg-[#06AD56] transition-colors shadow-sm shadow-green-500/20"
            >
              完成
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "status") {
    return (
      <div className="flex flex-col h-full bg-[#EDEDED] text-black">
        <div className="pt-[60px] pb-3 flex items-center px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50 z-10">
          <button
            onClick={() => setView("chat")}
            className="p-2 -ml-2 text-gray-800 flex items-center"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-medium text-[17px] mx-auto pr-8">设置状态</h1>
        </div>

        <div className="flex-1 overflow-y-auto pb-12">
          <div
            className="bg-white mt-2 mb-4 py-3 px-4 flex items-center cursor-pointer active:bg-gray-50"
            onClick={() => setView("custom_status")}
          >
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mr-3">
              <Edit3 size={20} className="text-gray-600" />
            </div>
            <span className="text-[15px] text-gray-800 flex-1">自定义状态</span>
            <ChevronRight size={20} className="text-gray-400" />
          </div>

          {STATUS_OPTIONS.map((group, idx) => (
            <div key={idx} className="mt-4">
              <h3 className="text-[13px] text-gray-500 px-4 mb-2">
                {group.category}
              </h3>
              <div className="bg-white border-y border-gray-200/60 grid grid-cols-3 gap-y-4 py-4">
                {group.items.map((item, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      if (activeFriendId) {
                        setFriends(
                          friends.map((f) =>
                            f.id === activeFriendId
                              ? {
                                  ...f,
                                  status: { text: item.text, icon: item.icon },
                                }
                              : f,
                          ),
                        );
                        setView("chat");
                      }
                    }}
                    className="flex flex-col items-center justify-center cursor-pointer active:opacity-70"
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 ${item.bg}`}
                    >
                      {getStatusIcon(item.icon, {
                        size: 24,
                        className: item.color,
                      })}
                    </div>
                    <span className="text-[13px] text-gray-700">
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Chat View
  const plusItems = [
    { icon: <ImageIcon size={26} />, label: "照片", bg: "bg-white" },
    { icon: <Camera size={26} />, label: "拍摄", bg: "bg-white" },
    { icon: <Headphones size={26} />, label: "与你同听", bg: "bg-pink-50", text: "text-pink-500" },
    { icon: <MapPin size={26} />, label: "位置", bg: "bg-white" },
    { icon: <Folder size={26} />, label: "文件", bg: "bg-white" },
    { icon: <div className="text-orange-500">¥</div>, label: "转账", bg: "bg-white", isText: true },
    { icon: <div className="font-bold">0</div>, label: "零距离", bg: "bg-white", isText: true },
    { icon: <span className="text-red-400">🎁</span>, label: "礼物", bg: "bg-white", isText: true },
    { icon: <span className="text-yellow-500 text-xl">★</span>, label: "收藏", bg: "bg-white", isText: true },
  ];

  return (
    <div className="flex flex-col h-full w-full bg-[#EDEDED] text-black relative z-50">
      <div className="pt-[60px] pb-2 flex justify-between items-start px-4 bg-[#EDEDED] shrink-0 border-b border-gray-300/50 z-10 relative min-h-[100px]">
        <button
          onClick={() => setView("list")}
          className="p-2 -ml-2 text-gray-800 flex items-center relative z-20"
        >
          <ChevronLeft size={24} />
        </button>

        <div
          className="flex flex-col items-center cursor-pointer active:opacity-70 transition-opacity z-10 mt-0.5"
          onClick={() => setView("status")}
        >
          <img
            src={activeFriend?.avatar}
            alt="avatar"
            className="w-9 h-9 rounded-md mb-1 object-cover"
          />
          <h1 className="font-medium text-[15px] truncate max-w-[200px] text-center leading-tight">
            {activeFriend?.name}
          </h1>

          {activeFriend?.status ? (
            <div className="flex items-center text-[10px] text-gray-500 mt-0.5 space-x-1 bg-white/60 px-1.5 py-0.5 rounded-full border border-gray-200/50">
              {getStatusIcon(activeFriend.status.icon, {
                size: 10,
                className: "text-gray-600",
              })}
              <span>{activeFriend.status.text}</span>
              <ChevronRight size={10} className="text-gray-400 -ml-0.5" />
            </div>
          ) : (
            <div className="flex items-center text-[10px] text-gray-500 mt-0.5 space-x-1 bg-white/60 px-1.5 py-0.5 rounded-full border border-gray-200/50">
              <Smile size={10} className="text-gray-400" />
              <span>添加状态</span>
              <ChevronRight size={10} className="text-gray-400 -ml-0.5" />
            </div>
          )}
        </div>

        <button className="p-2 -mr-2 text-gray-800 relative z-20">
          <MoreHorizontal size={24} />
        </button>
      </div>

      {sharedSong && (
        <div className="bg-white/80 backdrop-blur-md px-4 py-2 border-b border-gray-100 flex items-center justify-between text-xs sticky top-[60px] z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-500 animate-[spin_4s_linear_infinite]">
              <Music size={14} />
            </div>
            <div>
              <p className="font-semibold text-gray-800 line-clamp-1">
                {sharedSong.platform === "netease" ? "网易云音乐" : "Spotify"}
              </p>
              <p className="text-gray-500 line-clamp-1">
                正在同听: 歌曲 ID {sharedSong.id}
              </p>
            </div>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1 bg-pink-400 rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 8 + 4}px`,
                  animationDelay: `${i * 0.2}s`,
                }}
              ></div>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-12">
        {currentMessages.length === 0 && (
          <div className="text-center text-gray-400 mt-10 text-[13px]">
            打个招呼吧！
          </div>
        )}
        {currentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-start`}
          >
            {msg.role === "model" && (
              <img
                src={activeFriend?.avatar}
                alt="avatar"
                className="w-10 h-10 rounded-md mr-3 object-cover bg-gray-200 shrink-0"
              />
            )}
            {msg.type === "voice" ? (
               <div
                 onClick={() => {
                    if ("speechSynthesis" in window) {
                       window.speechSynthesis.cancel();
                       const utterance = new SpeechSynthesisUtterance(msg.content);
                       utterance.lang = "zh-CN";
                       window.speechSynthesis.speak(utterance);
                    }
                    const el = document.getElementById(`voice-anim-${msg.id}`);
                    if (el) {
                       el.classList.add("animate-pulse");
                       setTimeout(() => el.classList.remove("animate-pulse"), (msg.voiceDuration || 2)*1000);
                    }
                 }}
                 className={`relative rounded-lg px-4 py-2.5 flex items-center justify-between cursor-pointer select-none active:brightness-95 transition-all text-black border border-gray-300/20 shadow-sm ${
                   msg.role === "user" ? "bg-[#95EC69] self-end mr-3" : "bg-white self-start ml-3"
                 }`}
                 style={{ width: `${80 + Math.min(160, (msg.voiceDuration || 1) * 3)}px` }}
               >
                 <div className={`absolute top-3.5 w-2 h-2 rotate-45 ${msg.role === "user" ? "bg-[#95EC69] -right-1" : "bg-white -left-1"}`}></div>
                 {msg.role === "user" ? (
                    <>
                      <span className="text-sm font-medium pr-2 text-gray-700">{msg.voiceDuration}"</span>
                      <div id={`voice-anim-${msg.id}`} className="flex items-center space-x-1.5 shrink-0">
                        <div className="w-[3px] h-3 bg-gray-800 rounded-full"></div>
                        <div className="w-[3px] h-4 bg-gray-800 rounded-full"></div>
                        <div className="w-[3px] h-5 bg-gray-800 rounded-full"></div>
                      </div>
                    </>
                 ) : (
                    <>
                      <div id={`voice-anim-${msg.id}`} className="flex items-center space-x-1.5 shrink-0">
                        <div className="w-[3px] h-5 bg-gray-800 rounded-full"></div>
                        <div className="w-[3px] h-4 bg-gray-800 rounded-full"></div>
                        <div className="w-[3px] h-3 bg-gray-800 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium pl-2 text-gray-700">{msg.voiceDuration}"</span>
                    </>
                 )}
               </div>
            ) : msg.content.includes("[表情:") ? (
               (() => {
                  const match = msg.content.match(/\[表情:(.+?)\]/);
                  const imageUrl = match ? match[1] : "";
                  return imageUrl ? (
                     <img src={imageUrl} alt="Sticker" className="max-w-[120px] max-h-[120px] rounded-lg bg-transparent object-contain select-none active:scale-95 transition-all outline-none" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  ) : (
                     <div className="relative max-w-[65%] rounded-lg px-3.5 py-2.5 text-[16px] bg-white text-black leading-relaxed whitespace-pre-wrap">
                        <div className="absolute top-3.5 w-2 h-2 rotate-45 bg-white -left-1"></div>
                        <span className="relative z-10 break-words">{msg.content}</span>
                     </div>
                  );
               })()
            ) : (
              <div
                className={`relative max-w-[65%] rounded-lg px-3.5 py-2.5 text-[16px] leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-[#95EC69] text-black"
                    : "bg-white text-black"
                }`}
              >
                {/* WeChat Tail */}
                <div
                  className={`absolute top-3.5 w-2 h-2 rotate-45 ${msg.role === "user" ? "bg-[#95EC69] -right-1" : "bg-white -left-1"}`}
                ></div>
                <span className="relative z-10 break-words">{msg.content}</span>
              </div>
            )}
            {msg.role === "user" && (
              <img
                src={myAvatar}
                alt="my avatar"
                className="w-10 h-10 rounded-md ml-3 object-cover bg-gray-200 shrink-0"
              />
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start items-start">
            <img
              src={activeFriend?.avatar}
              alt="avatar"
              className="w-10 h-10 rounded-md mr-3 object-cover bg-gray-200 shrink-0"
            />
            <div className="relative bg-white rounded-lg px-4 py-3">
              <div className="absolute top-3.5 w-2 h-2 rotate-45 bg-white -left-1"></div>
              <Loader2
                size={18}
                className="animate-spin text-gray-400 relative z-10"
              />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={`bg-[#F5F5F5] border-t border-gray-300/50 shrink-0 flex flex-col transition-all ${bottomPanel === "none" ? "pb-8" : "pb-0"}`}>
        <div className={`p-2 px-3 flex items-end space-x-1.5 relative ${bottomPanel !== "none" ? "pb-3" : ""}`}>
          <button onClick={() => setBottomPanel(p => p === "plus" ? "none" : "plus")} className="p-2 text-gray-700 shrink-0 mb-0.5 pointer-events-auto">
            <PlusCircle size={28} strokeWidth={1.5} className={bottomPanel === "plus" ? "text-blue-500" : ""} />
          </button>
          
          {bottomPanel === "voice" ? (
            <div className="flex-1 relative mb-0.5"
                 onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    voiceStartYRef.current = e.clientY;
                    voiceTranscriptRef.current = "";
                    isLongPressRef.current = false;
                    clearTimeout(voiceTimerRef.current);
                    voiceTimerRef.current = setTimeout(() => {
                       isLongPressRef.current = true;
                       setVoiceMode("recording");
                       if (recognitionRef.current) {
                          setInput("");
                          try { recognitionRef.current.start(); } catch(err){}
                       }
                    }, 250);
                 }}
                 onPointerMove={(e) => {
                    if (voiceMode !== "none") {
                       const deltaY = voiceStartYRef.current - e.clientY;
                       if (deltaY > 65) {
                          setVoiceMode("cancel");
                       } else {
                          setVoiceMode("recording");
                       }
                    }
                 }}
                 onPointerUp={(e) => {
                    clearTimeout(voiceTimerRef.current);
                    e.currentTarget.releasePointerCapture(e.pointerId);
                    const isLong = isLongPressRef.current;
                    
                    if (recognitionRef.current) {
                       try { recognitionRef.current.stop(); } catch(err){}
                    }

                    if (!isLong) {
                       setShowVoiceTextInput(true);
                       setBottomPanel("none");
                    } else if (voiceMode === "recording") {
                       setTimeout(() => {
                          const speechText = voiceTranscriptRef.current || input;
                          if (speechText.trim()) {
                             handleSend("voice", speechText.trim());
                          } else {
                             handleSend("voice", "好的，我听到你说话了");
                          }
                          voiceTranscriptRef.current = "";
                          setInput("");
                       }, 200);
                    } else if (voiceMode === "cancel") {
                       setInput("");
                       voiceTranscriptRef.current = "";
                    }
                    setVoiceMode("none");
                 }}
            >
              <div className={`w-full min-h-[40px] rounded-md flex items-center justify-center text-[16px] font-bold select-none transition-colors duration-100 ${voiceMode !== "none" ? "bg-gray-300 text-gray-800" : "bg-white text-gray-700 shadow-sm border border-gray-300/50"}`}>
                 {voiceMode === "cancel" ? "松开手指，取消发送" : (voiceMode === "recording" ? "松开 发送" : "按住 说话")}
              </div>
            </div>
          ) : (
            <div className="flex-1 relative mb-0.5 flex bg-white rounded-md items-center shadow-sm border border-gray-300/50 pr-2">
              <textarea
                className="flex-1 max-h-32 min-h-[40px] bg-transparent outline-none resize-none pl-3 py-2 text-[16px] leading-relaxed"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={1}
              />
              <button onClick={() => setBottomPanel(p => p === "voice" ? "none" : "voice")} className="text-gray-400 hover:text-gray-700 p-1 shrink-0">
                <Mic size={24} strokeWidth={1.75} className={bottomPanel === "voice" ? "text-[#07C160]" : ""} />
              </button>
            </div>
          )}

          {input.trim() && bottomPanel !== "voice" ? (
            <button
              onClick={handleSend}
              disabled={isLoading}
              className="px-4 py-[9px] bg-[#07C160] text-white rounded-md disabled:opacity-50 shrink-0 mb-0.5 font-medium text-[15px] active:bg-[#06AD56] transition-colors shadow-sm"
            >
              发送
            </button>
          ) : (
            <>
              {/* Smile button */}
              <button onClick={() => setBottomPanel(p => p === "emoji" ? "none" : "emoji")} className="p-2 text-gray-700 shrink-0 mb-0.5 pointer-events-auto">
                <Smile size={28} strokeWidth={1.5} className={bottomPanel === "emoji" ? "text-blue-500" : ""} />
              </button>
              {/* Upload button */}
              <button className="p-2 text-gray-700 shrink-0 mb-0.5">
                <Upload size={28} strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>

        {/* Bottom Panels block */}
        {(bottomPanel === "plus" || bottomPanel === "emoji") && (
          <div className="h-[290px] pb-8 bg-[#F5F5F5] w-full px-4 pt-4 overflow-hidden relative">
             {bottomPanel === "plus" && (
                <div className="relative h-full flex flex-col">
                  <div className="flex-1 w-full overflow-hidden relative">
                    <div className="flex w-[200%] h-full transition-transform duration-300" style={{ transform: `translateX(-${plusPage * 50}%)` }}>
                      <div className="w-1/2 grid grid-cols-4 gap-y-6 gap-x-2 place-items-start content-start">
                        {plusItems.slice(0, 8).map((item, idx) => (
                          <div key={idx} className="flex flex-col items-center w-full">
                            <div className={`w-14 h-14 ${item.bg} rounded-2xl flex items-center justify-center shadow-sm mb-2 active:scale-95 transition-transform text-gray-700 ${item.text || ""}`}>
                              {item.icon}
                            </div>
                            <span className="text-[12px] text-gray-500">{item.label}</span>
                          </div>
                        ))}
                      </div>
                      <div className="w-1/2 grid grid-cols-4 gap-y-6 gap-x-2 place-items-start content-start">
                        {plusItems.slice(8).map((item, idx) => (
                          <div key={idx} className="flex flex-col items-center w-full">
                            <div className={`w-14 h-14 ${item.bg} rounded-2xl flex items-center justify-center shadow-sm mb-2 active:scale-95 transition-transform text-gray-700 ${item.text || ""}`}>
                              {item.icon}
                            </div>
                            <span className="text-[12px] text-gray-500">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-center gap-2 pb-6 pt-2">
                     <button onClick={() => setPlusPage(0)} className={`w-2 h-2 rounded-full transition-colors ${plusPage === 0 ? "bg-gray-400" : "bg-gray-300"}`} />
                     <button onClick={() => setPlusPage(1)} className={`w-2 h-2 rounded-full transition-colors ${plusPage === 1 ? "bg-gray-400" : "bg-gray-300"}`} />
                  </div>
                </div>
             )}
             {bottomPanel === "emoji" && (
                <div className="flex flex-col h-full space-y-2">
                   {/* Top navigation with Create Group and Action Tabs */}
                   <div className="flex items-center justify-between gap-1.5 border-b border-gray-200 pb-2">
                     <div className="flex items-center space-x-1.5 overflow-x-auto py-1 max-w-[60%] select-none scrollbar-none">
                       {stickerGroups.map(g => (
                         <button
                           key={g.id}
                           onClick={() => {
                             setActiveGroupId(g.id);
                             setShowImportDialog("none");
                             setShowCreateGroupInline(false);
                           }}
                           className={`px-2.5 py-1 text-[12px] font-bold rounded-lg shrink-0 transition-all ${activeGroupId === g.id ? "bg-[#07C160] text-white" : "bg-white text-gray-700 border border-gray-200"}`}
                         >
                           {g.name}
                         </button>
                       ))}
                     </div>
                     
                     <div className="flex items-center space-x-1 shrink-0">
                       <button onClick={() => {
                          setShowCreateGroupInline(prev => !prev);
                          setShowImportDialog("none");
                       }} className="p-1 px-1.5 rounded-lg bg-white border border-gray-200 text-orange-500 font-bold text-[11px] flex items-center gap-0.5 active:scale-95 transition-all outline-none">
                         <FolderPlus size={12} />
                         分组
                       </button>
                       <button onClick={() => emojiImageFileInputRef.current?.click()} className="p-1 px-1.5 rounded-lg bg-blue-500 text-white font-bold text-[11px] flex items-center gap-0.5 active:scale-95 transition-all outline-none">
                         <Upload size={12} />
                         上传
                       </button>
                       <button onClick={() => {
                          setShowImportDialog(p => p === "url" ? "none" : "url");
                          setShowCreateGroupInline(false);
                       }} className="p-1 px-1.5 rounded-lg bg-green-500 text-white font-bold text-[11px] flex items-center gap-0.5 active:scale-95 transition-all outline-none">
                         <Link2 size={12} />
                         导入
                       </button>
                     </div>
                   </div>

                   {showCreateGroupInline && (
                      <div className="bg-white border border-gray-200 rounded-xl p-2.5 flex gap-2 items-center">
                        <input
                          autoFocus
                          type="text"
                          className="flex-1 bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-green-400"
                          placeholder="输入分组名称..."
                          value={newGroupNameInline}
                          onChange={e => setNewGroupNameInline(e.target.value)}
                        />
                        <button onClick={handleCreateGroup} className="bg-[#07C160] text-white px-3 py-1 rounded-lg text-xs font-bold active:scale-95 transition-all">创建</button>
                        <button onClick={() => setShowCreateGroupInline(false)} className="text-gray-400 text-xs px-2 py-1 flex items-center justify-center">取消</button>
                      </div>
                   )}

                   {showImportDialog === "url" && (
                      <div className="bg-white border border-gray-200 rounded-xl p-2.5 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-gray-700">导入方式：</span>
                          <button onClick={() => emojiDocFileInputRef.current?.click()} className="text-[10px] text-blue-500 font-semibold underline">或上传 TXT/Word</button>
                        </div>
                        <div className="flex gap-2 bg-white">
                          <input
                            autoFocus
                            type="text"
                            className="flex-1 bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-green-400"
                            placeholder="粘贴表情 URL 链接"
                            value={pastedUrlInline}
                            onChange={e => setPastedUrlInline(e.target.value)}
                          />
                          <button onClick={handlePasteUrlConfirm} className="bg-[#07C160] text-white px-3 py-1 rounded-lg text-xs font-bold active:scale-95 transition-all">确定</button>
                        </div>
                      </div>
                   )}

                   <input type="file" className="hidden" ref={emojiImageFileInputRef} accept="image/*" multiple onChange={handleLocalImageUpload} />
                   <input type="file" className="hidden" ref={emojiDocFileInputRef} accept=".txt,.doc,.docx" onChange={handleFileUploadAndParse} />

                   <div className="flex-1 overflow-y-auto pb-4 pt-1">
                     {(() => {
                        const currentGroup = stickerGroups.find(g => g.id === activeGroupId);
                        const groupEmojis = currentGroup?.emojis || [];
                        if (groupEmojis.length === 0) {
                           return (
                             <div className="flex flex-col items-center justify-center py-6 text-center space-y-1">
                               <p className="text-gray-400 text-[12px] italic font-medium">✨ 表情包空白中</p>
                               <p className="text-gray-400 text-[10px] max-w-[240px]">可以点击右上方的「上传」加入本地照片，或「导入」粘贴图片 URL 和 TXT/Word 提取文字链接！</p>
                             </div>
                           );
                        }
                        return (
                           <div className="grid grid-cols-4 gap-3">
                             {groupEmojis.map((url, i) => (
                                <img
                                  key={i}
                                  src={url}
                                  alt="sticker"
                                  className="w-[60px] h-[60px] object-contain rounded-lg bg-white border border-gray-200 shadow-sm cursor-pointer active:scale-95 transition-transform"
                                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                                  onClick={() => {
                                     handleSend("text", `[表情:${url}]`);
                                     setBottomPanel("none");
                                  }}
                                />
                             ))}
                           </div>
                        );
                     })()}
                   </div>
                </div>
             )}
          </div>
        )}
      </div>

      {voiceMode !== "none" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none pb-20">
           <div className={`w-36 h-36 rounded-2xl flex flex-col items-center justify-center text-white space-y-3 shadow-2xl transition-colors duration-200 ${voiceMode === "cancel" ? "bg-red-500/95" : "bg-black/75 backdrop-blur-sm"}`}>
             <span className="text-4xl">{voiceMode === "cancel" ? "❌" : "🎙️"}</span>
             <span className="text-sm font-semibold tracking-wide">{voiceMode === "cancel" ? "松开手指，取消发送" : "手指上滑，取消发送"}</span>
           </div>
        </div>
      )}

      {showVoiceTextInput && (
        <div className="absolute inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-end p-4 pb-8" onClick={() => setShowVoiceTextInput(false)}>
           <div className="bg-white w-full rounded-2xl shadow-2xl p-5 border border-gray-100 flex flex-col gap-4 animate-in slide-in-from-bottom-8 mb-8" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                 <span className="text-[16px] font-bold text-gray-800 tracking-wide">文字转语音发送</span>
                 <button onClick={() => setShowVoiceTextInput(false)} className="text-gray-400 bg-gray-100 rounded-full p-1"><X size={16}/></button>
              </div>
              <textarea 
                autoFocus
                className="w-full bg-gray-50 rounded-xl p-4 text-[15px] outline-none resize-none h-28 border border-gray-100 focus:border-green-400 transition-colors"
                placeholder="输入你想说的话，我们将自动转换为语音发送..."
                value={voiceText}
                onChange={e => setVoiceText(e.target.value)}
              />
              <button 
                className="w-full bg-[#07C160] text-white font-bold py-3.5 rounded-xl active:scale-95 transition-all text-[15px] shadow-sm shadow-green-500/20"
                onClick={() => {
                   if(voiceText.trim()) { 
                     setInput(voiceText); 
                     handleSend(); 
                     setVoiceText(""); 
                     setShowVoiceTextInput(false); 
                   }
                }}
              >
                生成并发送
              </button>
           </div>
        </div>
      )}
    </div>
  );
}
