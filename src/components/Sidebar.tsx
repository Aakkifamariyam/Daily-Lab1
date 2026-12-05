import React from 'react';
import { 
  MessageSquare, 
  BookOpen, 
  HelpCircle, 
  Layers, 
  FileSearch, 
  Lightbulb, 
  Calendar, 
  Library as FolderLibrary, 
  Settings as SettingsIcon, 
  Sparkles,
  Plus
} from 'lucide-react';
import { TabType, AppSettings } from '../types';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onNewChat: () => void;
  settings: AppSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  onNewChat,
  settings
}) => {
  const isDark = settings.theme === 'dark';

  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'chat', label: 'AI Assistant', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'summarize', label: 'Summarizer', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'quiz', label: 'Quiz Mode', icon: <HelpCircle className="w-5 h-5" />, badge: 'AI' },
    { id: 'flashcards', label: 'Flashcards', icon: <Layers className="w-5 h-5" /> },
    { id: 'research', label: 'Research Assistant', icon: <FileSearch className="w-5 h-5" /> },
    { id: 'projects', label: 'Project & Ideas', icon: <Lightbulb className="w-5 h-5" /> },
    { id: 'planner', label: 'Study Planner', icon: <Calendar className="w-5 h-5" /> },
    { id: 'library', label: 'Library', icon: <FolderLibrary className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  return (
    <aside className={`w-72 flex flex-col border-r shrink-0 transition-colors duration-200 ${
      isDark ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-gray-200 text-gray-800'
    }`}>
      {/* Brand Header */}
      <div className="p-5 border-b border-inherit flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Daily Lab
            </h1>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>AI Learning & Research</p>
          </div>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-sm transition-all transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <div className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Workspace
        </div>
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                isActive
                  ? isDark
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                    : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                  : isDark
                    ? 'text-gray-300 hover:bg-gray-800/60 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={isActive ? 'text-indigo-500' : ''}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 uppercase tracking-wide">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className={`p-4 border-t ${isDark ? 'border-gray-800 text-gray-400' : 'border-gray-100 text-gray-500'} text-xs flex items-center justify-between`}>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
          <span>Gemini 2.5 Flash</span>
        </div>
        <span className="text-[10px] opacity-75 font-mono">v1.0</span>
      </div>
    </aside>
  );
};
