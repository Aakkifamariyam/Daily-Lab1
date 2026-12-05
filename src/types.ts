export type TabType = 
  | 'chat'
  | 'summarize'
  | 'quiz'
  | 'flashcards'
  | 'research'
  | 'projects'
  | 'planner'
  | 'library'
  | 'settings';

export type ChatMode = 'general' | 'summarize' | 'research' | 'project';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestions?: string[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  mode: ChatMode;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizData {
  title: string;
  questions: QuizQuestion[];
}

export interface FlashcardItem {
  id: number;
  front: string;
  back: string;
}

export interface FlashcardsData {
  title: string;
  cards: FlashcardItem[];
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  date: string;
  type: 'exam' | 'assignment' | 'study';
  completed: boolean;
}

export interface StudySubject {
  id: string;
  name: string;
  color: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: string;
  autoSuggest: boolean;
  soundEnabled: boolean;
}
