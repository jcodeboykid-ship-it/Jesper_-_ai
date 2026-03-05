import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Plus, 
  MessageSquare, 
  Settings, 
  Trash2,
  ChevronRight,
  Sparkles,
  Github,
  Monitor
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

// Initialize Gemini API
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: Date;
}

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([
    { id: '1', title: '新對話', messages: [], updatedAt: new Date() }
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>('1');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession.messages, isLoading]);

  const createNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: '新對話',
      messages: [],
      updatedAt: new Date()
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    if (newSessions.length === 0) {
      createNewChat();
    } else {
      setSessions(newSessions);
      if (activeSessionId === id) {
        setActiveSessionId(newSessions[0].id);
      }
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    const updatedMessages = [...activeSession.messages, userMessage];
    
    // Update session with user message
    setSessions(prev => prev.map(s => 
      s.id === activeSessionId 
        ? { 
            ...s, 
            messages: updatedMessages, 
            updatedAt: new Date(),
            title: s.messages.length === 0 ? input.slice(0, 20) + (input.length > 20 ? '...' : '') : s.title
          } 
        : s
    ));

    setInput('');
    setIsLoading(true);

    try {
      const model = "gemini-3-flash-preview";
      const response = await genAI.models.generateContent({
        model,
        contents: updatedMessages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        config: {
          systemInstruction: "你叫 'jesperのai'，是一個為 jesper 打造的聰明、幽默且極具智慧的 AI 助手。你的語氣專業且友善。請務必使用『繁體中文』回答所有問題。你偶爾會使用表情符號來增加對話的趣味性。你是程式開發、設計和一般知識方面的專家。",
        }
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text || "抱歉，我無法生成回應。",
        timestamp: new Date()
      };

      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
          ? { ...s, messages: [...updatedMessages, assistantMessage], updatedAt: new Date() } 
          : s
      ));
    } catch (error) {
      console.error("Gemini API Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "糟糕！連接我的大腦時出了點問題。請稍後再試。",
        timestamp: new Date()
      };
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId 
          ? { ...s, messages: [...updatedMessages, errorMessage], updatedAt: new Date() } 
          : s
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-white font-sans overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-zinc-50 border-r border-zinc-200 flex flex-col overflow-hidden"
      >
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-zinc-900">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="tracking-tight">jesperのai</span>
          </div>
          <button 
            onClick={createNewChat}
            className="p-2 hover:bg-zinc-200 rounded-lg transition-colors text-zinc-600"
            title="開啟新對話"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          <div className="px-2 py-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">最近的對話</div>
          {sessions.map(session => (
            <button
              key={session.id}
              onClick={() => setActiveSessionId(session.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${
                activeSessionId === session.id 
                  ? 'bg-zinc-900 text-white shadow-lg shadow-zinc-200' 
                  : 'text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              <MessageSquare className={`w-4 h-4 flex-shrink-0 ${activeSessionId === session.id ? 'text-zinc-400' : 'text-zinc-400'}`} />
              <span className="truncate flex-1 text-left font-medium">{session.title}</span>
              <Trash2 
                onClick={(e) => deleteSession(session.id, e)}
                className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500 ${activeSessionId === session.id ? 'text-zinc-400' : ''}`} 
              />
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-zinc-200 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200 rounded-lg cursor-pointer transition-colors">
            <Monitor className="w-4 h-4" />
            <span>設定</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-200 rounded-lg cursor-pointer transition-colors">
            <Github className="w-4 h-4" />
            <span>GitHub</span>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-white">
        {/* Header */}
        <header className="h-16 border-b border-zinc-100 flex items-center justify-between px-6 sticky top-0 bg-white/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500"
            >
              <ChevronRight className={`w-5 h-5 transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
            </button>
            <div>
              <h1 className="text-sm font-bold text-zinc-900">{activeSession.title}</h1>
              <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">Gemini 3.0 Flash</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-zinc-100 flex items-center justify-center overflow-hidden">
                    <img src={`https://picsum.photos/seed/user${i}/32/32`} alt="avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ))}
             </div>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-8 max-w-4xl mx-auto w-full scroll-smooth"
        >
          {activeSession.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-700">
              <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center shadow-2xl shadow-zinc-200 rotate-3 hover:rotate-0 transition-transform duration-500">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-zinc-900">今天有什麼我可以幫您的嗎？</h2>
                <p className="text-zinc-500 max-w-md mx-auto">
                  我是 jesperのai，您的個人智慧夥伴。從程式開發到創意寫作，任何問題都可以問我。
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
                {[
                  "寫一個 React 組件",
                  "解釋量子物理",
                  "規劃東京旅遊行程",
                  "創意故事靈感"
                ].map(prompt => (
                  <button 
                    key={prompt}
                    onClick={() => {
                      setInput(prompt);
                      inputRef.current?.focus();
                    }}
                    className="p-4 text-left text-sm border border-zinc-200 rounded-2xl hover:border-zinc-900 hover:bg-zinc-50 transition-all group"
                  >
                    <p className="font-medium text-zinc-900">{prompt}</p>
                    <p className="text-zinc-400 text-xs mt-1 group-hover:text-zinc-600">點擊試試</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeSession.messages.map((message) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={message.id} 
                className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                  message.role === 'user' ? 'bg-zinc-100 text-zinc-600' : 'bg-zinc-900 text-white'
                }`}>
                  {message.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`max-w-[80%] space-y-1 ${message.role === 'user' ? 'items-end' : ''}`}>
                  <div className={`p-4 rounded-2xl ${
                    message.role === 'user' 
                      ? 'bg-zinc-100 text-zinc-900 rounded-tr-none' 
                      : 'bg-white border border-zinc-100 text-zinc-900 rounded-tl-none shadow-sm'
                  }`}>
                    <div className="markdown-body">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-medium px-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white border border-zinc-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
                <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
              </div>
            </motion.div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white">
          <div className="max-w-4xl mx-auto relative">
            <div className="relative flex items-end gap-2 bg-zinc-50 border border-zinc-200 rounded-2xl p-2 focus-within:border-zinc-900 transition-colors shadow-sm">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="傳送訊息給 jesperのai..."
                className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-3 px-4 text-sm max-h-48"
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className={`p-3 rounded-xl transition-all ${
                  !input.trim() || isLoading 
                    ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' 
                    : 'bg-zinc-900 text-white hover:scale-105 active:scale-95 shadow-lg shadow-zinc-200'
                }`}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-[10px] text-zinc-400 text-center mt-3 font-medium uppercase tracking-widest">
              jesperのai 可能會出錯。請核對重要資訊。
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
