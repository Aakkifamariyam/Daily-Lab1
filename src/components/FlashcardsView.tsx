import React, { useState } from 'react';
import { Layers, Sparkles, Loader2, RotateCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { FlashcardsData, AppSettings } from '../types';

interface FlashcardsViewProps {
  settings: AppSettings;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState<number>(8);
  const [flashcardsData, setFlashcardsData] = useState<FlashcardsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const isDark = settings.theme === 'dark';

  const handleGenerateFlashcards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setFlashcardsData(null);
    setCurrentIndex(0);
    setIsFlipped(false);

    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, count, language: settings.language })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate flashcards');
      if (!data.cards || data.cards.length === 0) {
        throw new Error('AI returned empty flashcards. Please try again.');
      }
      setFlashcardsData(data);
    } catch (err: any) {
      setError(err.message || 'Error generating flashcards');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (!flashcardsData) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.min(flashcardsData.cards.length - 1, prev + 1));
  };

  const handlePrev = () => {
    if (!flashcardsData) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-pink-600/10 text-pink-500 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Flashcards</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Generate interactive study flashcards for quick revision and deep memorization.
            </p>
          </div>
        </div>

        {!flashcardsData ? (
          /* Generator Form */
          <form onSubmit={handleGenerateFlashcards} className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-6 ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="space-y-2">
              <label className="block text-sm font-semibold">Topic, Subject, or Material</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Data Structures, Cell Biology, Macroeconomics, Spanish Grammar..."
                className={`w-full p-4 rounded-xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all ${
                  isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold">Number of Cards</label>
              <div className="grid grid-cols-3 gap-3">
                {[6, 10, 15].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCount(num)}
                    className={`py-2.5 px-3 rounded-xl border text-xs md:text-sm font-medium transition-all ${
                      count === num
                        ? 'bg-pink-600 border-pink-600 text-white shadow-sm'
                        : isDark ? 'border-gray-800 bg-gray-950 text-gray-300 hover:bg-gray-800' : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {num} Cards
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!topic.trim() || isLoading}
              className="w-full py-3.5 px-6 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-medium shadow-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Flashcards...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Create Flashcards</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Flashcard Deck View */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{flashcardsData.title}</h3>
              <div className={`text-xs font-semibold px-3 py-1 rounded-full ${
                isDark ? 'bg-gray-800 text-pink-400' : 'bg-pink-50 text-pink-700'
              }`}>
                Card {currentIndex + 1} of {flashcardsData.cards.length}
              </div>
            </div>

            {/* Flip Card Container */}
            <div
              onClick={handleFlip}
              className={`w-full h-80 md:h-96 rounded-3xl border shadow-md cursor-pointer transition-all p-8 flex flex-col items-center justify-center text-center relative select-none group ${
                isDark ? 'bg-gray-900 border-gray-800 hover:border-pink-500/50' : 'bg-white border-gray-200 hover:border-pink-300'
              }`}
            >
              <div className={`absolute top-4 left-4 text-xs font-medium uppercase tracking-wider px-3 py-1 rounded-lg ${
                isFlipped ? 'bg-emerald-500/10 text-emerald-500' : 'bg-pink-500/10 text-pink-500'
              }`}>
                {isFlipped ? 'Answer (Back)' : 'Question (Front)'}
              </div>

              <div className="absolute top-4 right-4 opacity-40 group-hover:opacity-100 transition-opacity flex items-center space-x-1 text-xs">
                <RotateCw className="w-4 h-4" />
                <span>Click to flip</span>
              </div>

              <div className="max-w-xl">
                <p className="text-xl md:text-2xl font-medium leading-relaxed">
                  {isFlipped ? flashcardsData.cards[currentIndex].back : flashcardsData.cards[currentIndex].front}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`py-2.5 px-5 rounded-xl border text-sm font-medium flex items-center space-x-2 transition-colors disabled:opacity-30 ${
                  isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={handleFlip}
                className="py-2.5 px-6 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-medium text-sm shadow-sm transition-all flex items-center space-x-2"
              >
                <RotateCw className="w-4 h-4" />
                <span>Flip Card</span>
              </button>

              <button
                onClick={handleNext}
                disabled={currentIndex === flashcardsData.cards.length - 1}
                className={`py-2.5 px-5 rounded-xl border text-sm font-medium flex items-center space-x-2 transition-colors disabled:opacity-30 ${
                  isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center pt-4">
              <button
                onClick={() => setFlashcardsData(null)}
                className={`text-xs underline ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}
              >
                Generate a new deck
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
