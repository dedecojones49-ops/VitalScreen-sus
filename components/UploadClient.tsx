'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ScanSearch,
  History,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { analyzeHealthMedia, AnalysisResponse } from '@/lib/gemini';
import Image from 'next/image';

interface HistoryItem {
  id: string;
  fileName: string;
  status: 'normal' | 'caution' | 'warning';
  result: string;
  details: string;
  timestamp: number;
}

export default function UploadClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const savedHistory = localStorage.getItem('vitalscan_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  if (!mounted) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!preview || !file) return;
    
    setIsAnalyzing(true);
    setResult(null);
    
    try {
      const [headerPart, base64Part] = preview.split(',');
      if (!base64Part) throw new Error('Dados do arquivo inválidos');
      
      const mimeType = headerPart.split(':')[1]?.split(';')[0] || 'application/octet-stream';
      
      const analysis = await analyzeHealthMedia(base64Part, 'general', mimeType);
      setResult(analysis);

      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        fileName: file.name,
        status: analysis.status,
        result: analysis.result,
        details: analysis.details,
        timestamp: Date.now(),
      };
      
      const updatedHistory = [newItem, ...history].slice(0, 20); // Keep last 20
      setHistory(updatedHistory);
      localStorage.setItem('vitalscan_history', JSON.stringify(updatedHistory));

    } catch (error: unknown) {
      console.error('Analysis error:', error);
      const errorObj = error as { message?: string };
      setResult({
        result: 'Erro na análise',
        status: 'caution',
        details: `Ocorreu um erro ao processar o arquivo: ${errorObj.message || 'Tente novamente.'}`
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem('vitalscan_history', JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    if (confirm('Deseja limpar todo o histórico de análises?')) {
      setHistory([]);
      localStorage.removeItem('vitalscan_history');
    }
  };

  const viewHistoryDetail = (item: HistoryItem) => {
    setResult({
      result: item.result,
      status: item.status,
      details: item.details
    });
    // Scroll to top to see biological result
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Also clear current file preview if we're viewing an old result
    // since we don't store the base64 in history (to avoid storage bloat)
    setPreview(null);
    setFile(null);
  };

  const isPDF = file?.type === 'application/pdf';

  return (
    <div className="min-h-screen bg-bg-main flex flex-col">
      <header className="p-6 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-3 bg-slate-50 rounded-2xl text-slate-600 active:scale-95 transition-transform">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-black text-text-main tracking-tight">Análise de Documentos e Fotos</h1>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full flex flex-col gap-8">
        {!preview ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col"
          >
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex flex-col items-center justify-center border-4 border-dashed border-slate-200 rounded-[64px] bg-white p-12 text-center group hover:border-primary/30 hover:bg-primary-soft/30 transition-all cursor-pointer shadow-xl shadow-slate-100"
            >
              <div className="w-24 h-24 bg-primary-soft text-primary rounded-[32px] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                <Upload size={48} />
              </div>
              <h2 className="text-3xl font-black text-text-main mb-4 tracking-tight">Importar Imagem ou PDF</h2>
              <p className="text-text-sub font-bold text-lg max-w-sm">
                Selecione uma foto da galeria ou um arquivo PDF de exame médico.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4 text-xs font-black uppercase tracking-widest text-primary">
                <span className="px-4 py-2 bg-white rounded-full border border-slate-100 shadow-sm">JPG</span>
                <span className="px-4 py-2 bg-white rounded-full border border-slate-100 shadow-sm">PNG</span>
                <span className="px-4 py-2 bg-white rounded-full border border-primary text-primary shadow-sm bg-primary-soft/10 font-black">PDF</span>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*,application/pdf" 
              className="hidden" 
            />
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="vibrant-card overflow-hidden bg-white">
              <div className="relative aspect-video bg-slate-100 flex items-center justify-center">
                {isPDF ? (
                   <div className="flex flex-col items-center gap-4">
                    <div className="p-8 bg-rose-50 rounded-3xl text-rose-500 shadow-inner">
                      <FileText size={64} />
                    </div>
                    <p className="text-text-main font-black uppercase tracking-widest">Documento PDF Pronto</p>
                  </div>
                ) : (
                  <Image 
                    src={preview} 
                    alt="Preview" 
                    fill 
                    unoptimized
                    className="object-contain p-4"
                    referrerPolicy="no-referrer"
                  />
                )}
                <button 
                  onClick={clearFile}
                  className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-md rounded-2xl text-rose-500 shadow-xl hover:scale-110 active:scale-90 transition-all border border-rose-100"
                >
                  <X size={20} />
                </button>
              </div>
              
              {!result && (
                <div className="p-8 flex flex-col gap-6 items-center">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center shrink-0">
                      <FileText className="text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-text-main truncate uppercase tracking-tighter">
                        {file?.name}
                      </p>
                      <p className="text-xs font-bold text-text-sub uppercase tracking-widest opacity-60">
                        {(file!.size / (1024 * 1024)).toFixed(2)} MB • Pronto para Análise
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full py-6 bg-primary text-white rounded-[32px] font-black text-xl shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="animate-spin" size={24} />
                        Analisando com IA...
                      </>
                    ) : (
                      <>
                        <ScanSearch size={24} />
                        Começar Análise Técnica
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className={`p-8 rounded-[40px] border shadow-xl ${
                    result.status === 'normal' ? 'bg-success-soft border-success/20 text-success-text shadow-success/10' :
                    result.status === 'caution' ? 'bg-warning-soft border-warning/20 text-warning-text shadow-warning/10' :
                    'bg-error-soft border-error/20 text-error-text shadow-error/10'
                  }`}>
                    <div className="flex items-start gap-4 mb-6">
                      <div className={`p-4 rounded-[20px] ${
                        result.status === 'normal' ? 'bg-success' :
                        result.status === 'caution' ? 'bg-warning' :
                        'bg-error'
                      } text-white shadow-lg`}>
                        {result.status === 'normal' ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
                      </div>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-[0.2em] opacity-60">Resultado da IA</h3>
                        <p className="text-3xl font-black tracking-tighter leading-tight mt-1">{result.result}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <p className="font-bold text-lg leading-relaxed opacity-90">{result.details}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={clearFile}
                      className="p-6 bg-white border border-slate-200 text-slate-600 rounded-[32px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                    >
                      <History size={16} />
                      Nova Análise
                    </button>
                    <button 
                      onClick={() => router.push('/concierge')}
                      className="p-6 bg-primary text-white rounded-[32px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all"
                    >
                      <FileText size={16} />
                      Falar com IA
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {history.length > 0 && (
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 space-y-6"
          >
            <div className="flex items-center justify-between px-4">
              <h2 className="text-xl font-black text-text-main flex items-center gap-2">
                <History className="text-primary" size={24} />
                Histórico de Análises
              </h2>
              <button 
                onClick={clearHistory}
                className="text-xs font-bold text-rose-500 uppercase tracking-widest hover:underline flex items-center gap-1"
              >
                <Trash2 size={14} />
                Limpar Tudo
              </button>
            </div>

            <div className="space-y-3">
              {history.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => viewHistoryDetail(item)}
                  className="vibrant-card p-5 bg-white border border-slate-100 flex items-center justify-between group cursor-pointer hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      item.status === 'normal' ? 'bg-success-soft text-success' :
                      item.status === 'caution' ? 'bg-warning-soft text-warning' :
                      'bg-error-soft text-error'
                    }`}>
                      {item.status === 'normal' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-text-main truncate group-hover:text-primary transition-colors">
                        {item.fileName}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          item.status === 'normal' ? 'bg-success-soft text-success-text' :
                          item.status === 'caution' ? 'bg-warning-soft text-warning-text' :
                          'bg-error-soft text-error-text'
                        }`}>
                          {item.status}
                        </span>
                        <span className="text-[10px] font-bold text-text-sub uppercase tracking-widest">
                          • {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 pl-4">
                    <button className="p-3 text-slate-300 group-hover:text-primary transition-colors">
                      <ExternalLink size={18} />
                    </button>
                    <button 
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                      className="p-3 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
