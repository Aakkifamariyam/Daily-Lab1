import React from 'react';
import { Settings as SettingsIcon, Sun, Moon, Globe, Trash2, Cpu } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearHistory: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearHistory
}) => {
  const isDark = settings.theme === 'dark';

  const languages = [
    { label: 'English', value: 'English' },
    { label: 'English (India)', value: 'English (India)' },
    { label: 'Tamil (தமிழ்)', value: 'Tamil' },
    { label: 'Hindi (हिन्दी)', value: 'Hindi' },
    { label: 'Telugu (తెలుగు)', value: 'Telugu' },
    { label: 'Malayalam (മലയാളം)', value: 'Malayalam' },
    { label: 'Kannada (ಕನ್ನಡ)', value: 'Kannada' },
    { label: 'Bengali (বাংলা)', value: 'Bengali' },
    { label: 'Marathi (मराठी)', value: 'Marathi' },
    { label: 'Gujarati (ગુજરાતી)', value: 'Gujarati' },
    { label: 'Punjabi (ਪੰਜਾਬੀ)', value: 'Punjabi' },
    { label: 'Odia (ଓଡ଼ିଆ)', value: 'Odia' },
    { label: 'Assamese (অসমীয়া)', value: 'Assamese' },
    { label: 'Urdu (اردو)', value: 'Urdu' },
    { label: 'Kashmiri (کٲشُر)', value: 'Kashmiri' },
    { label: 'Nepali (नेपाली)', value: 'Nepali' },
    { label: 'Spanish', value: 'Spanish' },
    { label: 'French', value: 'French' },
    { label: 'German', value: 'German' },
    { label: 'Mandarin (中文)', value: 'Mandarin' }
  ];

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-500 flex items-center justify-center">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings & Preferences</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Customize your Daily Lab experience, appearance, and AI model parameters.
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {/* Theme selection */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-base">Appearance Theme</h3>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select light or dark interface theme</p>
              </div>
              <div className={`flex rounded-xl p-1 border ${isDark ? 'border-gray-800 bg-gray-950' : 'border-gray-200 bg-gray-100'}`}>
                <button
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`flex items-center space-x-2 py-2 px-4 rounded-lg text-xs font-medium transition-all ${
                    settings.theme === 'light' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light</span>
                </button>
                <button
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`flex items-center space-x-2 py-2 px-4 rounded-lg text-xs font-medium transition-all ${
                    settings.theme === 'dark' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Language preference */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-base">Language Preference</h3>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Choose output language for AI explanations, quizzes, and notes</p>
              </div>
              <div className="flex items-center space-x-2">
                <Globe className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                <select
                  value={settings.language}
                  onChange={(e) => onUpdateSettings({ language: e.target.value })}
                  className={`p-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                >
                  <optgroup label="Global & Indian Languages">
                    {languages.map(lang => (
                      <option key={lang.value} value={lang.value}>{lang.label}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>
          </div>

          {/* AI Model Status */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-base flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span>AI Engine & Security</span>
                </h3>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Powered by Google Gemini Flash Lite via secure server proxy</p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 uppercase tracking-wide">
                Active & Secured
              </span>
            </div>
          </div>

          {/* Danger Zone: Clear History */}
          <div className={`p-6 rounded-2xl border border-red-500/20 shadow-sm space-y-4 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-bold text-base text-red-500">Clear Chat History</h3>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Permanently delete all saved conversations from local storage</p>
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
                    onClearHistory();
                  }
                }}
                className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium shadow-sm transition-all flex items-center space-x-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Chats</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
