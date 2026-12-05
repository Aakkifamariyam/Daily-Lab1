import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Sparkles, Loader2, Play, Square } from 'lucide-react';
import { AppSettings, ChatMode } from '../types';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSendMessageAndGetResponse: (message: string, mode: ChatMode) => Promise<string>;
  currentMode: ChatMode;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSendMessageAndGetResponse,
  currentMode
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [statusText, setStatusText] = useState('Tap Start Voice to begin conversation');
  const [isSessionActive, setIsSessionActive] = useState(false);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const isDark = settings.theme === 'dark';

  // Map language to speech recognition / synthesis locale
  const getLangCode = (lang: string): string => {
    switch (lang) {
      case 'English (India)': return 'en-IN';
      case 'Tamil': return 'ta-IN';
      case 'Hindi': return 'hi-IN';
      case 'Telugu': return 'te-IN';
      case 'Malayalam': return 'ml-IN';
      case 'Kannada': return 'kn-IN';
      case 'Bengali': return 'bn-IN';
      case 'Marathi': return 'mr-IN';
      case 'Gujarati': return 'gu-IN';
      case 'Punjabi': return 'pa-IN';
      case 'Odia': return 'or-IN';
      case 'Assamese': return 'as-IN';
      case 'Urdu': return 'ur-PK';
      case 'Kashmiri': return 'ks-IN';
      case 'Nepali': return 'ne-NP';
      case 'Spanish': return 'es-ES';
      case 'French': return 'fr-FR';
      case 'German': return 'de-DE';
      case 'Mandarin': return 'zh-CN';
      default: return 'en-US';
    }
  };

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    return () => {
      stopSession();
    };
  }, []);

  const speakText = (text: string) => {
    if (!synthRef.current || isMuted) return;
    synthRef.current.cancel(); // stop any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLangCode(settings.language);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setStatusText('AI is speaking...');
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (isSessionActive && !isMuted) {
        startListening();
      }
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      if (isSessionActive && !isMuted) {
        startListening();
      }
    };

    synthRef.current.speak(utterance);
  };

  const startListening = () => {
    if (!isSessionActive || isMuted || isSpeaking) return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusText('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = getLangCode(settings.language);
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusText(`Listening in ${settings.language}... Speak now.`);
      };

      recognition.onresult = async (event: any) => {
        const spokenText = event.results[0][0].transcript;
        setTranscript(spokenText);
        setIsListening(false);
        setStatusText('Processing your question...');

        try {
          const reply = await onSendMessageAndGetResponse(spokenText, currentMode);
          setAiResponse(reply);
          speakText(reply);
        } catch (err: any) {
          setStatusText('Error getting AI response. Trying again...');
          setTimeout(() => {
            if (isSessionActive) startListening();
          }, 2000);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (isSessionActive && !isMuted && !isSpeaking) {
          // restart listening after short delay
          setTimeout(() => {
            if (isSessionActive && !isListening && !isSpeaking) {
              startListening();
            }
          }, 1500);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error('Failed to start recognition:', e);
      setIsListening(false);
    }
  };

  const startSession = () => {
    setIsSessionActive(true);
    setTranscript('');
    setAiResponse('');
    setStatusText('Voice session started. Listening...');
    startListening();
  };

  const stopSession = () => {
    setIsSessionActive(false);
    setIsListening(false);
    setIsSpeaking(false);
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setStatusText('Voice session ended.');
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      if (isSessionActive && !isSpeaking) {
        startListening();
      }
    } else {
      setIsMuted(true);
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      setIsListening(false);
      setIsSpeaking(false);
      setStatusText('Voice assistant muted.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
        isDark ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'
      }`}>
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/15 text-indigo-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Daily Lab Voice Assistant</h3>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Language: {settings.language}</p>
            </div>
          </div>
          <button
            onClick={() => { stopSession(); onClose(); }}
            className={`p-2 rounded-xl border transition-colors ${
              isDark ? 'border-gray-800 bg-gray-800 hover:bg-gray-700 text-gray-300' : 'border-gray-200 bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Voice Visualizer */}
        <div className="p-8 flex flex-col items-center justify-center space-y-8 text-center min-h-[320px]">
          {/* Animated Waveform / Status Orb */}
          <div className="relative flex items-center justify-center">
            {isListening && (
              <div className="absolute w-36 h-36 rounded-full bg-indigo-500/20 animate-ping" />
            )}
            {isSpeaking && (
              <div className="absolute w-36 h-36 rounded-full bg-emerald-500/25 animate-pulse" />
            )}
            <div className={`w-28 h-28 rounded-full flex items-center justify-center shadow-xl transition-all ${
              isListening ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white scale-105' :
              isSpeaking ? 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white scale-105' :
              isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'
            }`}>
              {isListening ? (
                <Mic className="w-10 h-10 animate-bounce" />
              ) : isSpeaking ? (
                <Volume2 className="w-10 h-10 animate-pulse" />
              ) : (
                <MicOff className="w-10 h-10" />
              )}
            </div>
          </div>

          {/* Status & Transcript */}
          <div className="space-y-3 max-w-md w-full">
            <p className="text-sm font-semibold tracking-wide text-indigo-500 uppercase">
              {statusText}
            </p>

            {transcript && (
              <div className={`p-3 rounded-xl border text-xs text-left ${
                isDark ? 'bg-gray-950 border-gray-800 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'
              }`}>
                <span className="font-bold opacity-75">You said:</span> "{transcript}"
              </div>
            )}

            {aiResponse && (
              <div className={`p-3 rounded-xl border text-xs text-left ${
                isDark ? 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200' : 'bg-indigo-50 border-indigo-100 text-indigo-900'
              }`}>
                <span className="font-bold opacity-75">AI Answer:</span> "{aiResponse}"
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className={`p-6 border-t border-inherit flex items-center justify-center space-x-4 ${
          isDark ? 'bg-gray-950/50' : 'bg-gray-50/50'
        }`}>
          {!isSessionActive ? (
            <button
              onClick={startSession}
              className="py-3 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-lg shadow-indigo-500/25 flex items-center space-x-2 transition-transform transform active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Voice Conversation</span>
            </button>
          ) : (
            <>
              <button
                onClick={toggleMute}
                className={`p-3.5 rounded-2xl border font-medium flex items-center space-x-2 transition-all ${
                  isMuted 
                    ? 'bg-red-500/15 border-red-500/30 text-red-500' 
                    : isDark ? 'border-gray-700 bg-gray-800 text-white hover:bg-gray-700' : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-100'
                }`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                <span className="text-xs">{isMuted ? 'Unmute' : 'Mute'}</span>
              </button>

              <button
                onClick={stopSession}
                className="py-3 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-medium shadow-md flex items-center space-x-2 transition-all"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>End Voice</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
