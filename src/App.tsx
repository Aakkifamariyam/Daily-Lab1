/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TabType, ChatMode, Conversation, ChatMessage, AppSettings } from './types';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { SummarizerView } from './components/SummarizerView';
import { QuizView } from './components/QuizView';
import { FlashcardsView } from './components/FlashcardsView';
import { ResearchView } from './components/ResearchView';
import { ProjectIdeaView } from './components/ProjectIdeaView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { LibraryView } from './components/LibraryView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('chat');
  const [currentMode, setCurrentMode] = useState<ChatMode>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('dailylab_settings');
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      language: 'English',
      autoSuggest: true,
      soundEnabled: false
    };
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('dailylab_conversations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [activeConversationId, setActiveConversationId] = useState<string>(() => {
    return conversations[0]?.id || '';
  });

  // Save settings & conversations to localStorage
  useEffect(() => {
    localStorage.setItem('dailylab_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('dailylab_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Ensure active conversation exists
  const activeConversation = conversations.find(c => c.id === activeConversationId) || null;
  const messages = activeConversation ? activeConversation.messages : [];

  const handleNewChat = () => {
    const newConv: Conversation = {
      id: Date.now().toString(),
      title: 'New Study Session',
      messages: [],
      createdAt: Date.now(),
      mode: currentMode
    };
    setConversations(prev => [newConv, ...prev]);
    setActiveConversationId(newConv.id);
    setCurrentTab('chat');
  };

  const handleSendMessageAndGetResponse = async (text: string, mode: ChatMode): Promise<string> => {
    setError(null);
    let convId = activeConversationId;
    let updatedConversations = [...conversations];
    let currentConv = updatedConversations.find(c => c.id === convId);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    if (!currentConv) {
      // Create new conversation
      const title = text.length > 30 ? text.substring(0, 30) + '...' : text;
      currentConv = {
        id: Date.now().toString(),
        title,
        messages: [userMsg],
        createdAt: Date.now(),
        mode
      };
      updatedConversations = [currentConv, ...updatedConversations];
      convId = currentConv.id;
      setActiveConversationId(convId);
    } else {
      // Update existing
      updatedConversations = updatedConversations.map(c => {
        if (c.id === convId) {
          const title = c.messages.length === 0 && text.length <= 30 ? text : c.title;
          return {
            ...c,
            title,
            messages: [...c.messages, userMsg]
          };
        }
        return c;
      });
    }

    setConversations(updatedConversations);
    setIsLoading(true);

    try {
      // Format history for API request
      const activeHist = updatedConversations.find(c => c.id === convId)?.messages || [];
      const historyPayload = activeHist.slice(0, -1).map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          mode,
          language: settings.language
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from AI assistant');
      }

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.text,
        timestamp: Date.now(),
        suggestions: [
          "Generate a Quiz on this",
          "Create Flashcards",
          "Summarize Key Points",
          "Explain in Simple Terms"
        ]
      };

      setConversations(prev => prev.map(c => {
        if (c.id === convId) {
          return {
            ...c,
            messages: [...c.messages, assistantMsg]
          };
        }
        return c;
      }));

      return data.text;
    } catch (err: any) {
      setError(err.message || 'Network error communicating with server');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string, mode: ChatMode) => {
    await handleSendMessageAndGetResponse(text, mode);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    setCurrentTab('chat');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversationId === id) {
      const remaining = conversations.filter(c => c.id !== id);
      setActiveConversationId(remaining[0]?.id || '');
    }
  };

  const handleClearHistory = () => {
    setConversations([]);
    setActiveConversationId('');
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans ${settings.theme === 'dark' ? 'dark bg-gray-950 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onNewChat={handleNewChat}
        settings={settings}
      />

      {/* Main Content Router */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {currentTab === 'chat' && (
          <ChatView
            messages={messages}
            onSendMessage={handleSendMessage}
            onSendMessageAndGetResponse={handleSendMessageAndGetResponse}
            isLoading={isLoading}
            settings={settings}
            currentMode={currentMode}
            onSetMode={setCurrentMode}
            error={error}
          />
        )}
        {currentTab === 'summarize' && <SummarizerView settings={settings} />}
        {currentTab === 'quiz' && <QuizView settings={settings} />}
        {currentTab === 'flashcards' && <FlashcardsView settings={settings} />}
        {currentTab === 'research' && <ResearchView settings={settings} />}
        {currentTab === 'projects' && <ProjectIdeaView settings={settings} />}
        {currentTab === 'planner' && <StudyPlannerView settings={settings} />}
        {currentTab === 'library' && (
          <LibraryView
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onDeleteConversation={handleDeleteConversation}
            settings={settings}
          />
        )}
        {currentTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(newSet) => setSettings(prev => ({ ...prev, ...newSet }))}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>
    </div>
  );
}
