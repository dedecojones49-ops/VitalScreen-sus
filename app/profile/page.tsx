'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Shield, CreditCard, Bell } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();

  return (
    <div className="max-w-md mx-auto p-8 space-y-10">
      <header className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-3 bg-white rounded-2xl border border-black/5 shadow-sm">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-2xl font-extrabold text-text-main tracking-tight">Perfil</h1>
      </header>

      <div className="flex flex-col items-center">
        <div className="w-24 h-24 bg-primary-soft rounded-[32px] flex items-center justify-center text-primary mb-4 relative">
          <User size={48} />
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary border-4 border-white rounded-full" />
        </div>
        <h2 className="text-xl font-bold text-text-main">Usuário Vital</h2>
        <p className="text-sm text-text-sub font-mono uppercase tracking-widest mt-1">ID: #VS-2024</p>
      </div>

      <div className="space-y-3">
        {[
          { icon: Shield, label: 'Privacidade e Segurança' },
          { icon: CreditCard, label: 'Assinatura Pro' },
          { icon: Bell, label: 'Notificações' },
        ].map((item, idx) => (
          <button key={idx} className="vibrant-card w-full flex items-center p-5 hover:bg-slate-50 transition-all font-bold text-text-main">
            <item.icon className="mr-4 text-slate-400" size={20} />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
