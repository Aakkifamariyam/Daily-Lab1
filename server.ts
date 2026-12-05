import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Helper to dynamically check API key and initialize client per request
  function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      throw new Error('GEMINI_API_KEY is missing or set to placeholder. Please configure your valid Gemini API key in the AI Studio Secrets panel.');
    }
    return new GoogleGenAI({ apiKey });
  }

  // Retry helper with exponential backoff for temporary 503 / UNAVAILABLE / overloaded errors
  async function retryWithBackoff<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      const errMsg = error?.message || '';
      const isUnavailable = errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('overloaded') || errMsg.includes('temporarily unavailable');
      if (retries > 0 && isUnavailable) {
        console.warn(`Gemini API temporary 503 UNAVAILABLE detected. Retrying in ${delay}ms... (${retries} retries remaining). Error: ${errMsg}`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return retryWithBackoff(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  // General Chat & Feature Assistant API
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, mode, language } = req.body;
      const ai = getGeminiClient();

      const model = 'gemini-flash-lite-latest';

      let systemInstruction = "You are Daily Lab, an intelligent, friendly AI learning, study, and research assistant designed for college students, researchers, and learners. Provide clear, accurate, well-structured answers with markdown formatting, explain difficult topics simply, and suggest relevant next steps when appropriate.";
      
      if (mode === 'summarize') {
        systemInstruction += " You are in Summarize mode. Provide structured summaries with key bullet points, concise explanations, and exam-oriented notes.";
      } else if (mode === 'research') {
        systemInstruction += " You are in Research Assistant mode. Analyze research topics or papers, explain objectives and methodology, identify important findings, and suggest research gaps.";
      } else if (mode === 'project') {
        systemInstruction += " You are in Project & Startup Idea Generator mode. Suggest innovative college project ideas, real-world problems and solutions, tech stacks, and step-by-step building guidance.";
      }

      if (language && language !== 'English') {
        systemInstruction += ` CRITICAL REQUIREMENT: You must respond entirely, fluently, and naturally in ${language}. Ensure proper Unicode rendering and correct native script usage for Indian or global languages.`;
      }

      const chat = ai.chats.create({
        model,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
        history: history ? history.map((h: any) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        })) : []
      });

      const response = await retryWithBackoff(() => chat.sendMessage({ message }));
      const text = response.text || '';
      res.json({ text });
    } catch (error: any) {
      console.error('Gemini chat error:', error);
      res.status(500).json({ error: error.message || 'Failed to communicate with Gemini API' });
    }
  });

  // Quiz Generation API
  app.post('/api/quiz', async (req, res) => {
    try {
      const { topic, count = 5, language } = req.body;
      const ai = getGeminiClient();

      const langInstruction = language && language !== 'English' 
        ? ` Generate all quiz questions, options, explanations, and title entirely in ${language} using proper Unicode and native script.` 
        : '';

      const prompt = `Generate an interactive quiz on the topic or text: "${topic}" with exactly ${count} multiple choice questions.${langInstruction}
Return ONLY valid JSON (no extra markdown outside the JSON object, or parseable JSON) matching this exact schema:
{
  "title": "Quiz Title",
  "questions": [
    {
      "id": 1,
      "question": "Question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Detailed explanation."
    }
  ]
}`;

      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.5
        }
      }));

      const text = response.text || '';
      const quizData = JSON.parse(text || '{}');
      res.json(quizData);
    } catch (error: any) {
      console.error('Quiz generation error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate quiz' });
    }
  });

  // Flashcards Generation API
  app.post('/api/flashcards', async (req, res) => {
    try {
      const { topic, count = 8, language } = req.body;
      const ai = getGeminiClient();

      const langInstruction = language && language !== 'English' 
        ? ` Generate all flashcard fronts, backs, and title entirely in ${language} using proper Unicode and native script.` 
        : '';

      const prompt = `Generate ${count} study flashcards for the topic or text: "${topic}".${langInstruction}
Return ONLY valid JSON matching this exact schema:
{
  "title": "Flashcards Title",
  "cards": [
    {
      "id": 1,
      "front": "Question or term on front",
      "back": "Answer or explanation on back"
    }
  ]
}`;

      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.6
        }
      }));

      const text = response.text || '';
      const flashcardsData = JSON.parse(text || '{}');
      res.json(flashcardsData);
    } catch (error: any) {
      console.error('Flashcards generation error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate flashcards' });
    }
  });

  // Vite middleware for development & static serving for production
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
