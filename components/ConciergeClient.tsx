'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  MicOff, 
  Send, 
  ArrowLeft, 
  Activity, 
  Volume2, 
  VolumeX,
  Loader2,
  User,
  Bot,
  AlertTriangle,
  Video,
  VideoOff,
  X,
  PhoneCall,
  PhoneOff,
  UserCheck
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { chatWithAI, speak, isAIConfigured } from '@/lib/gemini';

interface Message {
  role: 'user' | 'model' | 'system';
  text: string;
  type?: 'text' | 'call-notification';
}

// --- Speech Recognition Type Definitions ---
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition: {
      new (): SpeechRecognition;
    };
    SpeechRecognition: {
      new (): SpeechRecognition;
    };
    webkitAudioContext: typeof AudioContext;
  }
}
// ------------------------------------------

export default function ConciergeClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Olá! Sou seu Concierge de Saúde. Como posso ajudar você hoje?' }
  ]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [callState, setCallState] = useState<'idle' | 'waiting' | 'active' | 'ended'>('idle');
  const [showVideoModal, setShowVideoModal] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedAutoSpeak = localStorage.getItem('concierge_auto_speak');
    if (savedAutoSpeak !== null) {
      setAutoSpeak(savedAutoSpeak === 'true');
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('concierge_auto_speak', autoSpeak.toString());
    }
  }, [autoSpeak, mounted]);

  const handleSpeak = useCallback(async (text: string) => {
    if (isSpeaking) {
      audioSourceRef.current?.stop();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    try {
      const audioData = await speak(text);
      if (audioData) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        if (audioContextRef.current.state === 'suspended') {
          await audioContextRef.current.resume();
        }

        const binaryString = atob(audioData.data);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        const int16Data = new Int16Array(bytes.buffer);
        const audioBuffer = audioContextRef.current.createBuffer(1, int16Data.length, 24000);
        const channelData = audioBuffer.getChannelData(0);
        
        for (let i = 0; i < int16Data.length; i++) {
          channelData[i] = int16Data[i] / 32768;
        }

        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => setIsSpeaking(false);
        
        audioSourceRef.current = source;
        source.start();
      } else {
        setIsSpeaking(false);
      }
    } catch (err: unknown) {
      console.error('TTS playback error:', err);
      const errorObj = err as { message?: string };
      setErrorStatus(errorObj.message || 'Erro na síntese de voz');
      setIsSpeaking(false);
    }
  }, [isSpeaking]);

  const startCall = useCallback(() => {
    setCallState('waiting');
    setShowVideoModal(true);
    setMessages(prev => [...prev, { 
      role: 'system', 
      text: 'Iniciando teleconsulta... Aguardando profissional de saúde.',
      type: 'call-notification'
    }]);

    // Simulate connection after a brief delay
    setTimeout(() => {
      setCallState('active');
      setMessages(prev => [...prev, { 
        role: 'system', 
        text: 'Conexão estabelecida. Você está falando com um profissional do SUS.',
        type: 'call-notification'
      }]);
    }, 3000);
  }, []);

  const endCall = useCallback(() => {
    setCallState('ended');
    setMessages(prev => [...prev, { 
      role: 'system', 
      text: 'Teleconsulta encerrada pelo usuário.',
      type: 'call-notification'
    }]);
    
    setTimeout(() => {
      setShowVideoModal(false);
      setCallState('idle');
    }, 2000);
  }, []);

  const handleSend = useCallback(async (text: string = input) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setErrorStatus(null);

    try {
      const response = await chatWithAI(text, messages.map(m => ({ 
        role: m.role, 
        parts: [{ text: m.text }] 
      })));
      
      if (response.startsWith('Erro:') || response.startsWith('ERRO CRÍTICO:')) {
        setErrorStatus(response);
      }
      
      const aiMsg: Message = { role: 'model', text: response };
      setMessages(prev => [...prev, aiMsg]);
      
      if (autoSpeak && !response.startsWith('Erro:')) {
        handleSpeak(response).catch(console.error);
      }
    } catch (err: unknown) {
      console.error(err);
      const errorObj = err as { message?: string };
      setErrorStatus(errorObj.message || 'Erro inesperado');
    } finally {
      setIsLoading(false);
    }
  }, [input, messages, autoSpeak, handleSpeak]);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      try {
        const SpeechRec = (window as unknown as { webkitSpeechRecognition: { new(): SpeechRecognition }; SpeechRecognition: { new(): SpeechRecognition } }).webkitSpeechRecognition || 
                         (window as unknown as { webkitSpeechRecognition: { new(): SpeechRecognition }; SpeechRecognition: { new(): SpeechRecognition } }).SpeechRecognition;
        recognitionRef.current = new SpeechRec();
        recognitionRef.current.lang = 'pt-BR';
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          if (event.results && event.results[0] && event.results[0][0]) {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            handleSend(transcript).catch(console.error);
            setIsListening(false);
          }
        };

        recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      } catch (e) {
        console.error('Speech recognition initialization error:', e);
      }
    }
  }, [handleSend]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-bg-main">
      <header className="p-6 bg-white border-b border-black/5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-text-main tracking-tight flex items-center gap-2">
              <Bot className="text-primary" size={20} />
              Concierge AI
            </h1>
            <p className="text-[10px] text-text-sub uppercase tracking-widest font-bold">Assistente Zelador</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              if (callState === 'idle') {
                startCall();
              } else {
                endCall();
              }
            }} 
            className={`p-3 rounded-2xl transition-all ${
              callState === 'active' ? 'bg-error text-white animate-pulse' : 
              callState === 'waiting' ? 'bg-warning-soft text-warning animate-bounce' :
              'bg-success-soft text-success'
            }`}
            title={callState === 'active' || callState === 'waiting' ? "Encerrar Chamada" : "Iniciar Teleconsulta"}
          >
            {callState === 'active' || callState === 'waiting' ? <VideoOff size={20} /> : <Video size={20} />}
          </button>
          <button 
            onClick={() => setAutoSpeak(!autoSpeak)} 
            className={`p-3 rounded-2xl transition-all ${autoSpeak ? 'bg-primary-soft text-primary' : 'bg-slate-100 text-slate-400'}`}
          >
            {autoSpeak ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
      </header>

      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 relative"
      >
        <AnimatePresence mode="popLayout">
          {showVideoModal && (
            <motion.div
              key="video-call-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/90 p-4 md:p-8 flex flex-col items-center justify-center backdrop-blur-sm"
            >
              <div className="w-full h-full max-w-4xl bg-slate-800 rounded-[40px] overflow-hidden shadow-2xl border border-white/10 flex flex-col shadow-primary/20">
                <div className="p-4 bg-slate-900 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      callState === 'active' ? 'bg-error animate-pulse' : 
                      callState === 'waiting' ? 'bg-warning animate-bounce' : 
                      'bg-slate-500'
                    }`} />
                    <span className="text-white font-bold text-sm tracking-tight">
                      {callState === 'waiting' ? 'Conectando...' : 
                       callState === 'active' ? 'Teleconsulta SUS - Ao Vivo' : 
                       'Chamada Encerrada'}
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowVideoModal(false)}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 bg-black relative flex items-center justify-center">
                  {callState === 'waiting' ? (
                    <div className="text-center text-white/60 space-y-4">
                      <Loader2 size={48} className="animate-spin mx-auto text-primary" />
                      <p className="font-bold text-lg">Aguardando profissional...</p>
                    </div>
                  ) : callState === 'active' ? (
                    <iframe 
                      src={`https://meet.jit.si/VitalScan-SUS-Teleconsulta-${typeof window !== 'undefined' ? btoa(window.location.hostname).slice(0, 8) : 'Room'}`} 
                      allow="camera; microphone; display-capture; fullscreen"
                      className="w-full h-full border-none"
                    />
                  ) : (
                    <div className="text-center text-white/60 space-y-4">
                      <PhoneOff size={48} className="mx-auto text-error" />
                      <p className="font-bold text-lg">Consulta encerrada.</p>
                      <button 
                        onClick={() => setShowVideoModal(false)}
                        className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-xs font-bold transition-all"
                      >
                        Voltar ao Chat
                      </button>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-slate-900/50 text-white/60 text-[10px] text-center font-bold uppercase tracking-widest">
                  Parceria Rede Preventiva • WebRTC Encrypted
                </div>
              </div>
            </motion.div>
          )}
          {mounted && !isAIConfigured && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-warning-soft border border-warning/20 p-6 rounded-[32px] mb-8"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-warning/10 text-warning-text rounded-2xl shadow-inner">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-warning-text uppercase tracking-widest mb-1">IA Não Configurada</h4>
                  <p className="text-xs text-warning-text/70 font-semibold leading-relaxed">
                    Olá! Para eu poder interagir com você, o desenvolvedor precisa configurar minha chave de acesso (NEXT_PUBLIC_GEMINI_API_KEY).
                  </p>
                </div>
              </div>
            </motion.div>
          )}
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${
                msg.role === 'system' ? 'justify-center py-2' : 
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'system' ? (
                <div className="bg-slate-100 text-slate-500 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 border border-slate-200">
                  {msg.text.includes('estabelecida') ? <UserCheck size={12} className="text-success" /> : <PhoneCall size={12} />}
                  {msg.text}
                </div>
              ) : (
                <div className={`max-w-[85%] p-6 rounded-[40px] shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-white text-text-main rounded-tl-none border border-slate-100'
                }`}>
                  <div className={`flex items-center gap-2 mb-3 ${msg.role === 'user' ? 'opacity-80' : 'text-primary'}`}>
                    {msg.role === 'user' ? <User size={14} /> : <Activity size={14} className="animate-pulse" />}
                    <span className="text-[10px] uppercase font-black tracking-[0.2em]">
                      {msg.role === 'user' ? 'Paciente' : 'Zelador SUS AI'}
                    </span>
                  </div>
                  <p className="leading-relaxed font-semibold text-lg">{msg.text}</p>
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => handleSpeak(msg.text)}
                      className="mt-3 p-2 bg-slate-50 rounded-xl text-primary hover:bg-primary-soft transition-colors"
                    >
                      {isSpeaking ? <Loader2 className="animate-spin" size={14} /> : <Volume2 size={14} />}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          ))}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white p-5 rounded-[32px] rounded-tl-none border border-black/5 shadow-sm">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            </motion.div>
          )}
          {errorStatus && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center"
            >
              <div className="bg-error-soft border border-error/10 p-4 rounded-2xl flex items-center gap-3 text-error-text text-sm font-medium">
                <AlertTriangle size={18} />
                {errorStatus}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-6 bg-white border-t border-black/5">
        <div className="flex items-center gap-4 bg-bg-main p-2 rounded-[32px] border border-black/5 focus-within:border-primary/30 transition-all">
          <button 
            onClick={toggleListening}
            className={`p-4 rounded-full transition-all ${
              isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-primary text-white shadow-lg shadow-primary/20'
            }`}
          >
            {isListening ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pergunte algo..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-text-main font-medium placeholder:text-text-sub/50 p-2"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="p-4 bg-slate-900 text-white rounded-full disabled:opacity-20 transition-all active:scale-95"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-center text-[10px] text-text-sub/40 uppercase font-bold tracking-widest mt-4">
          Zelador Virtual • Powered by Gemini Flash
        </p>
      </footer>
    </div>
  );
}
