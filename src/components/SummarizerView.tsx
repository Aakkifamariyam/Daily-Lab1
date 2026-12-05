import React, { useState } from 'react';
import { BookOpen, Sparkles, Loader2, Copy, Check, FileText } from 'lucide-react';
import { AppSettings } from '../types';

interface SummarizerViewProps {
  settings: AppSettings;
}

export const SummarizerView: React.FC<SummarizerViewProps> = ({ settings }) => {
  const [inputText, setInputText] = useState('');
  const [depth, setDepth] = useState<'short' | 'medium' | 'detailed'>('medium');
  const [includeExamNotes, setIncludeExamNotes] = useState(true);
  const [summaryResult, setSummaryResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isDark = settings.theme === 'dark';

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please summarize the following text or topic with depth "${depth}". ${includeExamNotes ? 'Include exam-oriented revision notes and key takeaways.' : ''}\n\nContent:\n${inputText}`,
          mode: 'summarize',
          language: settings.language
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate summary');
      setSummaryResult(data.text);
    } catch (err: any) {
      setError(err.message || 'Error generating summary');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summaryResult) return;
    navigator.clipboard.writeText(summaryResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-500 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Summarizer & Notes</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Paste articles, notes, or topics to get structured summaries and exam-oriented revision notes.
            </p>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSummarize} className={`p-6 rounded-2xl border shadow-sm space-y-6 ${
          isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
        }`}>
          <div className="space-y-2">
            <label className="block text-sm font-semibold">Topic, Article, or Study Material</label>
            <textarea
              rows={5}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste long text, research abstract, or type a topic (e.g., Photosynthesis, Theory of Relativity, Microeconomics)..."
              className={`w-full p-4 rounded-xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold">Summary Depth</label>
              <div className="grid grid-cols-3 gap-2">
                {(['short', 'medium', 'detailed'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDepth(d)}
                    className={`py-2 px-3 rounded-xl border text-xs md:text-sm font-medium capitalize transition-all ${
                      depth === d
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : isDark ? 'border-gray-800 bg-gray-950 text-gray-300 hover:bg-gray-800' : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-6">
              <input
                type="checkbox"
                id="examNotes"
                checked={includeExamNotes}
                onChange={(e) => setIncludeExamNotes(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="examNotes" className="text-sm font-medium cursor-pointer">
                Include Exam-Oriented Key Takeaways
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating Summary...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate Smart Summary</span>
              </>
            )}
          </button>
        </form>

        {/* Output Result */}
        {summaryResult && (
          <div className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-4 relative ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-lg">Summary Results</h3>
              </div>
              <button
                onClick={handleCopy}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center space-x-1.5 transition-colors ${
                  isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Summary'}</span>
              </button>
            </div>
            <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
              {summaryResult}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
