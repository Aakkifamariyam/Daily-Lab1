import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  FileSearch, 
  Lightbulb, 
  Code, 
  Bot, 
  User, 
  Loader2, 
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
  Mic
} from 'lucide-react';
import { ChatMessage, ChatMode, AppSettings } from '../types';
import { VoiceModal } from './VoiceModal';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, mode: ChatMode) => Promise<void>;
  onSendMessageAndGetResponse: (message: string, mode: ChatMode) => Promise<string>;
  isLoading: boolean;
  settings: AppSettings;
  currentMode: ChatMode;
  onSetMode: (mode: ChatMode) => void;
  error: string | null;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  onSendMessageAndGetResponse,
  isLoading,
  settings,
  currentMode,
  onSetMode,
  error
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isDark = settings.theme === 'dark';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    await onSendMessage(text, currentMode);
  };

  const handleSuggestedPrompt = async (promptText: string) => {
    if (isLoading) return;
    await onSendMessage(promptText, currentMode);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const suggestedPrompts = [
    { text: "Summarize quantum computing in simple terms", icon: <BookOpen className="w-4 h-4 text-indigo-500" /> },
    { text: "Generate a 5-question quiz on machine learning basics", icon: <HelpCircle className="w-4 h-4 text-purple-500" /> },
    { text: "Analyze key findings in recent AI research papers", icon: <FileSearch className="w-4 h-4 text-pink-500" /> },
    { text: "Suggest innovative college project ideas with tech stacks", icon: <Lightbulb className="w-4 h-4 text-amber-500" /> },
    { text: "Explain a Python binary search coding problem", icon: <Code className="w-4 h-4 text-emerald-500" /> },
  ];

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      {/* Top Header / Mode selector & Voice Mode Button */}
      <div className={`px-6 py-3 border-b flex items-center justify-between ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-white/50'} backdrop-blur-md`}>
        <div className="flex items-center space-x-3">
          <span className="font-semibold text-sm">AI Mode:</span>
          <div className={`flex rounded-lg p-1 border ${isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-100'}`}>
            {(['general', 'summarize', 'research', 'project'] as ChatMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => onSetMode(mode)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                  currentMode === mode
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode === 'general' ? 'Chat Assistant' : mode}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Mode Button */}
        <button
          onClick={() => setIsVoiceModalOpen(true)}
          className="flex items-center space-x-2 py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs md:text-sm font-medium shadow-md shadow-indigo-500/20 transition-all transform active:scale-95"
        >
          <Mic className="w-4 h-4 animate-pulse" />
          <span>Voice Mode</span>
        </button>
      </div>

      {/* Error Alert if any */}
      {error && (
        <div className="mx-6 mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center justify-between">
          <span>{error}</span>
          <span className="text-xs font-mono">Check API Key in AI Studio secrets</span>
        </div>
      )}

      {/* Chat Messages or Welcome Screen */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
        {messages.length === 0 ? (
          <div className="max-w-3xl mx-auto text-center py-12 md:py-20 space-y-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                Welcome to Daily Lab
              </h2>
              <p className={`text-base md:text-lg max-w-xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Your intelligent AI study, learning, and research assistant. Ask any question, analyze papers, generate quizzes, or start a Voice Conversation.
              </p>
            </div>

            {/* Suggested Prompt Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto pt-4">
              {suggestedPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedPrompt(item.text)}
                  className={`p-3.5 rounded-xl border flex items-center space-x-3 transition-all text-sm group ${
                    isDark 
                      ? 'border-gray-800 bg-gray-900/60 hover:bg-gray-800 hover:border-indigo-500/40 text-gray-300' 
                      : 'border-gray-200 bg-white hover:bg-gray-50 hover:border-indigo-300 text-gray-700 shadow-sm'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-100'} group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <span className="flex-1 line-clamp-1">{item.text}</span>
                  <ArrowRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex space-x-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}
                  <div className={`group relative max-w-[85%] md:max-w-[75%] rounded-2xl px-5 py-4 shadow-sm ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : isDark
                        ? 'bg-gray-900 border border-gray-800 text-gray-100 rounded-tl-none'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                  }`}>
                    <div className="whitespace-pre-wrap text-sm md:text-base leading-relaxed">
                      {msg.content}
                    </div>

                    {/* Copy button for assistant responses */}
                    {!isUser && (
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isDark ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'
                          }`}
                          title="Copy text"
                        >
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}

                    {/* Smart Follow-up suggestions if present */}
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-inherit flex flex-wrap gap-2">
                        <span className={`text-xs font-semibold w-full ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                          Suggested next steps:
                        </span>
                        {msg.suggestions.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => handleSuggestedPrompt(sug)}
                            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                              isDark
                                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-indigo-600/30 hover:border-indigo-500 hover:text-white'
                                : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700'
                            }`}
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className={`mt-2 text-[10px] ${isUser ? 'text-indigo-200' : isDark ? 'text-gray-500' : 'text-gray-400'} text-right`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  {isUser && (
                    <div className="w-9 h-9 rounded-xl bg-gray-700 flex items-center justify-center text-white shrink-0 shadow-md">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex space-x-4 justify-start">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md animate-bounce">
                  <Bot className="w-5 h-5" />
                </div>
                <div className={`rounded-2xl px-5 py-4 shadow-sm flex items-center space-x-3 ${
                  isDark ? 'bg-gray-900 border border-gray-800 text-gray-300' : 'bg-white border border-gray-200 text-gray-600'
                }`}>
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                  <span className="text-sm">Daily Lab is thinking and formulating response...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input Bar */}
      <div className={`p-4 md:p-6 border-t ${isDark ? 'border-gray-800 bg-gray-900/80' : 'border-gray-200 bg-white'} backdrop-blur-md`}>
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask Daily Lab anything in ${currentMode} mode...`}
            disabled={isLoading}
            className={`w-full py-3.5 pl-4 pr-14 rounded-2xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm ${
              isDark
                ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-500'
                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 transition-all shadow-md`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className={`text-center mt-2 text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Daily Lab can make mistakes. Verify important study facts and research references.
        </div>
      </div>

      {/* Voice Assistant Modal */}
      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        settings={settings}
        onSendMessageAndGetResponse={onSendMessageAndGetResponse}
        currentMode={currentMode}
      />
    </div>
  );
};
