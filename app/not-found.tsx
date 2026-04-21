import React from 'react';
import Link from 'next/link';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-12 rounded-[44px] shadow-vibrant border border-slate-100">
        <div className="w-20 h-20 bg-rose-50 rounded-[28px] flex items-center justify-center mx-auto mb-8 text-rose-500">
          <AlertCircle size={40} />
        </div>
        <h1 className="text-3xl font-black text-text-main mb-4 tracking-tight">404</h1>
        <p className="text-text-sub font-medium mb-10 leading-relaxed">
          Ops! Não encontramos a página que você está procurando no VitalScan.
        </p>
        <Link 
          href="/"
          className="inline-flex items-center gap-3 px-10 py-5 bg-primary text-white font-extrabold rounded-[28px] shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Home size={20} />
          Voltar ao Início
        </Link>
      </div>
    </div>
  );
}
