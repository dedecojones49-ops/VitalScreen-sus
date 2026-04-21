'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, Activity, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AccessGuard({ children }: { children: React.ReactNode }) {
  const [accessGranted, setAccessGranted] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  // O código padrão é SUS2024 (pode ser alterado nos Secrets depois)
  const MASTER_CODE = process.env.NEXT_PUBLIC_ACCESS_CODE || 'SUS2024';

  useEffect(() => {
    setMounted(true);
    const isUnlocked = localStorage.getItem('app_unlocked') === 'true';
    if (isUnlocked) setAccessGranted(true);
  }, []);

  const handleVerify = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (code.toUpperCase() === MASTER_CODE.toUpperCase()) {
      localStorage.setItem('app_unlocked', 'true');
      setAccessGranted(true);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
      setCode('');
    }
  };

  return (
    <div className="relative min-h-screen">
      <AnimatePresence mode="wait">
        {!accessGranted && mounted && (
          <motion.div 
            key="guard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100] bg-slate-900 flex items-center justify-center p-6"
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
              <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
            </div>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-md w-full bg-white/10 backdrop-blur-3xl p-10 rounded-[44px] border border-white/10 shadow-2xl relative z-10 text-center"
            >
              <div className="w-20 h-20 bg-primary rounded-[28px] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-primary/20">
                <Activity className="text-white w-10 h-10" />
              </div>

              <h1 className="text-3xl font-black text-white tracking-tight mb-2">VitalScan SUS</h1>
              <p className="text-slate-400 text-sm font-medium mb-10">Acesso restrito a profissionais e unidades autorizadas.</p>

              <form onSubmit={handleVerify} className="space-y-6">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-6 flex items-center text-slate-500 group-focus-within:text-primary transition-colors">
                    <Lock size={20} />
                  </div>
                  <input 
                    type="text" 
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Código de Acesso"
                    className={`w-full bg-white/5 border-2 ${error ? 'border-rose-500 animate-shake' : 'border-white/10 focus:border-primary'} py-5 pl-14 pr-6 rounded-[24px] text-white font-bold placeholder:text-slate-600 outline-none transition-all uppercase tracking-[0.3em]`}
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-5 bg-primary text-white rounded-[24px] font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  Entrar no Sistema
                  <ArrowRight size={20} />
                </button>
              </form>

              <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-2">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Conexão Criptografada SSL</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className={!accessGranted && mounted ? 'blur-xl pointer-events-none' : ''}>
        {children}
      </div>
    </div>
  );
}
