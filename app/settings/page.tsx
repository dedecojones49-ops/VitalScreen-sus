'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, Mic, Moon, Globe } from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();

  return (
    <div className="max-w-md mx-auto p-8 space-y-10">
      <header className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-3 bg-white rounded-2xl border border-black/5 shadow-sm">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-2xl font-extrabold text-text-main tracking-tight">Configurações</h1>
      </header>

      <div className="space-y-6">
        <section>
          <h3 className="text-[10px] font-bold text-text-sub uppercase tracking-[0.2em] mb-4 px-2">Hardware</h3>
          <div className="space-y-3">
            <div className="vibrant-card flex items-center justify-between p-5">
              <div className="flex items-center gap-4 font-bold text-text-main">
                <Camera size={20} className="text-slate-400" />
                Câmera IA
              </div>
              <div className="w-12 h-6 bg-primary rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
            <div className="vibrant-card flex items-center justify-between p-5">
              <div className="flex items-center gap-4 font-bold text-text-main">
                <Mic size={20} className="text-slate-400" />
                Entrada de Voz
              </div>
              <div className="w-12 h-6 bg-primary rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-text-sub uppercase tracking-[0.2em] mb-4 px-2">Interface</h3>
          <div className="space-y-3">
            <div className="vibrant-card flex items-center justify-between p-5">
              <div className="flex items-center gap-4 font-bold text-text-main">
                <Moon size={20} className="text-slate-400" />
                Modo Escuro
              </div>
              <div className="w-12 h-6 bg-slate-200 rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
              </div>
            </div>
            <div className="vibrant-card flex items-center justify-between p-5">
              <div className="flex items-center gap-4 font-bold text-text-main">
                <Globe size={20} className="text-slate-400" />
                Idioma
              </div>
              <span className="text-xs font-bold text-primary px-3 py-1 bg-primary-soft rounded-lg">Português-BR</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
