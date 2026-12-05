import React, { useState } from 'react';
import { HelpCircle, Sparkles, Loader2, CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { QuizData, AppSettings } from '../types';

interface QuizViewProps {
  settings: AppSettings;
}

export const QuizView: React.FC<QuizViewProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState<number>(5);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const isDark = settings.theme === 'dark';

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setQuizData(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, count, language: settings.language })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate quiz');
      if (!data.questions || data.questions.length === 0) {
        throw new Error('AI returned empty quiz data. Please try again.');
      }
      setQuizData(data);
    } catch (err: any) {
      setError(err.message || 'Error generating quiz');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const calculateScore = () => {
    if (!quizData) return 0;
    let score = 0;
    quizData.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        score++;
      }
    });
    return score;
  };

  const handleReset = () => {
    setQuizData(null);
    setTopic('');
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/10 text-purple-500 flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">AI Quiz Studio</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Test your knowledge with AI-generated multiple choice questions and instant explanations.
            </p>
          </div>
        </div>

        {!quizData ? (
          /* Generator Form */
          <form onSubmit={handleGenerateQuiz} className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-6 ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="space-y-2">
              <label className="block text-sm font-semibold">Topic, Subject, or Study Notes</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. World War II, React Hooks, Organic Chemistry, Microeconomics..."
                className={`w-full p-4 rounded-xl border text-sm md:text-base focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${
                  isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                }`}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold">Quiz Length</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Quick (5)', value: 5 },
                  { label: 'Practice (10)', value: 10 },
                  { label: 'Exam Prep (20)', value: 20 },
                  { label: 'Custom (8)', value: 8 }
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setCount(item.value)}
                    className={`py-2.5 px-3 rounded-xl border text-xs md:text-sm font-medium transition-all ${
                      count === item.value
                        ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                        : isDark ? 'border-gray-800 bg-gray-950 text-gray-300 hover:bg-gray-800' : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {item.label}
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
              className="w-full py-3.5 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium shadow-sm transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Quiz Questions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Start AI Quiz</span>
                </>
              )}
            </button>
          </form>
        ) : isSubmitted ? (
          /* Results View */
          <div className={`p-8 rounded-2xl border shadow-sm space-y-6 text-center ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="w-20 h-20 rounded-full bg-purple-600/10 text-purple-500 mx-auto flex items-center justify-center">
              <Award className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Quiz Completed!</h2>
              <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                You scored <span className="font-bold text-purple-500">{calculateScore()}</span> out of <span className="font-bold">{quizData.questions.length}</span>
              </p>
            </div>

            <div className="pt-4 flex justify-center space-x-4">
              <button
                onClick={() => { setIsSubmitted(false); setSelectedAnswers({}); }}
                className={`py-3 px-6 rounded-xl border font-medium text-sm transition-colors ${
                  isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                Review Answers
              </button>
              <button
                onClick={handleReset}
                className="py-3 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm shadow-sm transition-all flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Quiz</span>
              </button>
            </div>
          </div>
        ) : (
          /* Quiz Questions Gameplay */
          <div className={`p-6 md:p-8 rounded-2xl border shadow-sm space-y-6 ${
            isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <h3 className="font-bold text-lg">{quizData.title}</h3>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                isDark ? 'bg-gray-800 text-purple-400' : 'bg-purple-50 text-purple-700'
              }`}>
                Question {currentQuestionIndex + 1} of {quizData.questions.length}
              </span>
            </div>

            {(() => {
              const q = quizData.questions[currentQuestionIndex];
              return (
                <div className="space-y-6">
                  <h4 className="text-lg font-medium leading-relaxed">{q.question}</h4>

                  <div className="space-y-3">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedAnswers[currentQuestionIndex] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(currentQuestionIndex, optIdx)}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between text-sm md:text-base ${
                            isSelected
                              ? 'bg-purple-600/15 border-purple-500 text-purple-400 font-medium'
                              : isDark
                                ? 'bg-gray-950 border-gray-800 hover:bg-gray-800/60 text-gray-200'
                                : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800'
                          }`}
                        >
                          <span>{opt}</span>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isSelected ? 'bg-purple-600 border-purple-600 text-white' : isDark ? 'border-gray-700' : 'border-gray-300'
                          }`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Navigation footer */}
            <div className="pt-6 border-t border-inherit flex items-center justify-between">
              <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className={`py-2 px-4 rounded-xl border text-sm font-medium transition-colors disabled:opacity-30 ${
                  isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                Previous
              </button>

              {currentQuestionIndex < quizData.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex(prev => Math.min(quizData.questions.length - 1, prev + 1))}
                  className="py-2 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm shadow-sm transition-all"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={() => setIsSubmitted(true)}
                  className="py-2 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm shadow-sm transition-all flex items-center space-x-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Quiz</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
