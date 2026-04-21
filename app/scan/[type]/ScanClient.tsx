'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Camera, 
  RefreshCcw, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Loader2
} from 'lucide-react';
import { analyzeHealthMedia, AnalysisResponse } from '@/lib/gemini';

const INSTRUCTIONS = {
  skin: 'Posicione a pele a 15cm da câmera traseira. Garanta boa iluminação.',
  eyes: 'Olhe para a câmera frontal. Evite luz forte direta e reflexos.',
  breath: 'Respire normalmente. Mantenha o peito e abdômen visíveis.',
  blood: 'Posicione o laudo de exame de sangue de forma legível e com foco.',
  'blood-pressure': 'Posicione o monitor de pressão ou o laudo com os valores de forma clara.',
  general: 'Posicione o documento, exame ou área de interesse de forma clara.'
};

const TITLES = {
  skin: 'Scan de Pele',
  eyes: 'Scan de Olhos',
  breath: 'Padrão Respiratório',
  blood: 'Exame de Sangue',
  'blood-pressure': 'Pressão Arterial',
  general: 'Análise Geral'
};

export default function ScanClient({ type }: { type: 'skin' | 'eyes' | 'breath' | 'general' | 'blood' | 'blood-pressure' }) {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      // Manage constraints based on type
      const preferredFacingMode = type === 'eyes' ? 'user' : 'environment';
      
      const constraintsList = [
        {
          video: {
            facingMode: { ideal: preferredFacingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        },
        {
          video: {
            facingMode: preferredFacingMode
          }
        },
        {
          video: {
            facingMode: preferredFacingMode === 'user' ? 'environment' : 'user'
          }
        },
        {
          video: true
        }
      ];

      let newStream = null;
      let lastError = null;

      // Ensure previous tracks are fully stopped before trying new ones
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        activeStreamRef.current = null;
      }

      for (const constraints of constraintsList) {
        try {
          // Small delay to let hardware release
          await new Promise(resolve => setTimeout(resolve, 150));
          newStream = await navigator.mediaDevices.getUserMedia(constraints);
          if (newStream) break;
        } catch (err) {
          lastError = err;
          console.warn(`Failed with constraints:`, constraints, err);
        }
      }

      if (!newStream) {
        throw lastError || new Error('All camera configurations failed');
      }

      activeStreamRef.current = newStream;
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(e => console.error('Video play error:', e));
        };
      }
      setError(null);
    } catch (err: unknown) {
      console.error('Camera Error:', err);
      const errorObj = err as { name?: string; message?: string };
      if (errorObj.name === 'NotAllowedError') {
        setError('Acesso à câmera negado. Libere as permissões no seu navegador.');
      } else if (errorObj.name === 'NotReadableError' || errorObj.message?.includes('video source')) {
        setError('Câmera ocupada. Verifique se outro app ou aba está usando a câmera.');
      } else if (errorObj.name === 'OverconstrainedError' || errorObj.name === 'NotFoundError') {
        setError('Câmera não encontrada ou modo de captura não suportado.');
      } else {
        setError(`Erro na câmera: ${errorObj.message || 'Falha ao iniciar captura.'}`);
      }
    }
  }, [type]);

  useEffect(() => {
    startCamera();
    
    return () => {
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [type, startCamera]);

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    setResult(null);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      
      try {
        const analysis = await analyzeHealthMedia(base64Image, type);
        setResult(analysis);
        
        // Save to temporary history (localStorage for persistence)
        try {
          const history = JSON.parse(localStorage.getItem('scan_history') || '[]');
          history.unshift({
            id: Date.now(),
            type,
            timestamp: new Date().toISOString(),
            ...analysis
          });
          localStorage.setItem('scan_history', JSON.stringify(history.slice(0, 20)));
        } catch (storageErr: unknown) {
          console.error('Local storage error:', storageErr);
        }
      } catch (err: unknown) {
        console.error('AI Analysis Error:', err);
        const errorObj = err as { message?: string };
        if (errorObj.message?.includes('API key')) {
          setError('Chave de API do Gemini não configurada. Vá em Settings (ícone de engrenagem) -> Secrets e adicione NEXT_PUBLIC_GEMINI_API_KEY.');
        } else {
          setError(`Falha na análise: ${errorObj.message || 'Tente novamente.'}`);
        }
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20 p-6 flex items-center justify-between pointer-events-none">
        <button 
          onClick={() => router.back()}
          className="p-3 bg-black/40 backdrop-blur-xl rounded-2xl text-white pointer-events-auto active:scale-95 transition-transform"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="px-4 py-2 bg-black/40 backdrop-blur-xl rounded-xl text-xs font-mono uppercase tracking-widest pointer-events-none">
          {TITLES[type]}
        </div>
        <div className="w-12 h-12" /> {/* Spacer */}
      </header>

      {/* Camera View */}
      <div className="flex-1 relative bg-black">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-700 ${result ? 'opacity-40' : 'opacity-100'}`}
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Overlay Guides */}
        {!result && !isAnalyzing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`border-2 border-white/30 rounded-[40px] transition-all duration-500 ${
              type === 'eyes' ? 'w-64 h-32' : 'w-64 h-64'
            } border-dashed`} />
          </div>
        )}

        {/* Instructions / Results Bottom Sheet */}
        <div className="absolute bottom-0 left-0 right-0 z-30 pointer-events-none">
          <div className="max-w-md mx-auto p-6 pointer-events-auto">
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div
                  key="analyzing"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  className="bg-primary/95 backdrop-blur-xl p-8 rounded-[40px] text-center shadow-2xl"
                >
                  <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-1">Processando Visão</h3>
                  <p className="text-white/80 text-sm">O Gemini está analisando os padrões biométricos...</p>
                </motion.div>
              ) : result ? (
                <motion.div
                  key="result"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="bg-white text-text-main p-8 rounded-[44px] shadow-2xl border border-primary/10"
                >
                  <div className="flex items-center gap-5 mb-8">
                    <div className={`p-4 rounded-[24px] ${
                      result.status === 'normal' ? 'bg-success-soft text-success' :
                      result.status === 'caution' ? 'bg-warning-soft text-warning' :
                      'bg-error-soft text-error'
                    }`}>
                      {result.status === 'normal' ? <CheckCircle2 size={36} /> :
                       result.status === 'caution' ? <Info size={36} /> :
                       <AlertTriangle size={36} />}
                    </div>
                    <div>
                      <h3 className="text-3xl font-extrabold leading-tight tracking-tight">
                        {result.status === 'normal' ? 'Saudável' :
                         result.status === 'caution' ? 'Observação' : 'Alerta'}
                      </h3>
                      <p className="text-xs font-bold text-text-sub uppercase tracking-[0.2em] mt-1">{TITLES[type]}</p>
                    </div>
                  </div>

                  <div className="space-y-5 mb-10">
                    <p className="text-xl font-bold leading-snug">
                      {result.result}
                    </p>
                    <div className="p-6 bg-bg-main/50 rounded-3xl text-sm text-text-sub leading-relaxed font-medium border border-black/5">
                      {result.details}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => setResult(null)}
                      className="flex-1 py-5 bg-slate-50 rounded-[28px] font-bold text-text-main border border-slate-200 active:scale-95 transition-all hover:bg-white"
                    >
                      Refazer Scan
                    </button>
                    <button
                      onClick={() => router.push('/dashboard')}
                      className="flex-1 py-5 bg-primary text-white rounded-[28px] font-bold shadow-xl shadow-primary/20 active:scale-95 transition-all hover:brightness-110"
                    >
                      Dashboard
                    </button>
                  </div>

                  <p className="mt-8 text-[10px] text-text-sub/60 text-center leading-relaxed font-bold uppercase tracking-wider">
                    * Protótipo educacional • IA Experimental
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="pre-scan"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="bg-white/10 backdrop-blur-3xl p-8 rounded-[44px] border border-white/20 shadow-2xl"
                >
                  <p className="text-center text-white text-lg mb-10 font-bold leading-relaxed tracking-tight">
                    {INSTRUCTIONS[type]}
                  </p>
                  
                  {error && (
                    <div className="mb-8 p-5 bg-error/20 border border-error/50 rounded-3xl text-white text-center text-sm font-bold">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={captureAndAnalyze}
                    className="w-full py-6 bg-primary text-white rounded-[32px] font-extrabold text-xl shadow-2xl shadow-primary/40 flex items-center justify-center gap-4 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <Camera size={28} />
                    Capturar Bio-Dados
                  </button>
                  
                  <button
                    onClick={startCamera}
                    className="w-full mt-6 py-4 text-white/60 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] hover:text-white transition-colors"
                  >
                    <RefreshCcw size={16} />
                    Sincronizar Lente
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
