import React, { useState } from 'react';
import { Library as FolderLibrary, Search, Trash2, MessageSquare, ArrowRight } from 'lucide-react';
import { Conversation, AppSettings } from '../types';

interface LibraryViewProps {
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  settings: AppSettings;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  settings
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isDark = settings.theme === 'dark';

  const filteredConversations = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.messages.some(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-500 flex items-center justify-center">
            <FolderLibrary className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Conversation Library</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Access, search, and manage your past AI study sessions and research discussions.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className={`absolute left-4 top-3.5 w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chat history by title or content..."
            className={`w-full py-3.5 pl-12 pr-4 rounded-2xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
              isDark ? 'bg-gray-900 border-gray-800 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
            }`}
          />
        </div>

        {/* Conversations List */}
        {filteredConversations.length === 0 ? (
          <div className={`p-12 rounded-2xl border text-center space-y-3 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <MessageSquare className="w-10 h-10 text-gray-400 mx-auto" />
            <h3 className="font-semibold text-lg">No conversations found</h3>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {searchQuery ? 'Try a different search keyword.' : 'Start a new chat in the AI Assistant to build your library.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredConversations.map(conv => {
              const isActive = conv.id === activeConversationId;
              const messageCount = conv.messages.length;
              const dateStr = new Date(conv.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

              return (
                <div
                  key={conv.id}
                  className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between transition-all group ${
                    isActive
                      ? isDark ? 'bg-indigo-950/20 border-indigo-500/50' : 'bg-indigo-50/60 border-indigo-200'
                      : isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-4 flex-1 min-w-0 pr-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-indigo-600 text-white' : isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base truncate">{conv.title}</h3>
                      <div className={`flex items-center space-x-3 text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        <span>{messageCount} messages</span>
                        <span>•</span>
                        <span>{dateStr}</span>
                        <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400">
                          {conv.mode}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onSelectConversation(conv.id)}
                      className={`py-2 px-4 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition-colors ${
                        isActive
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                          : isDark ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteConversation(conv.id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
