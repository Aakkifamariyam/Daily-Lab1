import React, { useState } from 'react';
import { Lightbulb, Sparkles, Loader2, Copy, Check } from 'lucide-react';
import { AppSettings } from '../types';

interface ProjectIdeaViewProps {
  settings: AppSettings;
}

export const ProjectIdeaView: React.FC<ProjectIdeaViewProps> = ({ settings }) => {
  const [domain, setDomain] = useState('');
  const [ideaResult, setIdeaResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isDark = settings.theme === 'dark';

  const handleGenerateIdeas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please generate innovative college project and startup ideas for the domain or interest: "${domain}".
Provide a structured breakdown including:
1. Innovative Project & Startup Concepts
2. Real-World Problems Addressed & Solutions
3. Recommended Tech Stack & Tools (Frontend, Backend, AI/DB)
4. Step-by-Step Implementation Roadmap
5. Key Features to Implement`,
          mode: 'project',
          language: settings.language
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate project ideas');
      setIdeaResult(data.text);
    } catch (err: any) {
      setError(err.message || 'Error generating project ideas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!ideaResult) return;
    navigator.clipboard.writeText(ideaResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-600/10 text-amber-500 flex items-center justify-center">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Project & Startup Idea Generator</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Brainstorm innovative college projects, startup concepts, tech stacks, and step-by-step roadmaps.
            </p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleGenerateIdeas} className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-6 ${
          isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
        }`}>
          <div className="space-y-2">
            <label className="block text-sm font-semibold">Domain, Interest, or Technology</label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. Artificial Intelligence, EdTech, Healthcare, Blockchain, IoT, Sustainable Energy..."
              className={`w-full p-4 rounded-xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!domain.trim() || isLoading}
            className="w-full py-3.5 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Brainstorming Ideas...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate Project & Startup Ideas</span>
              </>
            )}
          </button>
        </form>

        {/* Result */}
        {ideaResult && (
          <div className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-4 relative ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <div className="flex items-center space-x-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-lg">Project Blueprint & Roadmap</h3>
              </div>
              <button
                onClick={handleCopy}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center space-x-1.5 transition-colors ${
                  isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Blueprint'}</span>
              </button>
            </div>
            <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
              {ideaResult}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
