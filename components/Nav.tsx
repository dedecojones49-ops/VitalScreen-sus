'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, ClipboardList, Wind, History, User, Settings, Activity } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function Nav() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Análises', href: '/analyses', icon: ClipboardList },
    { name: 'Concierge AI', href: '/concierge', icon: Wind },
    { name: 'Histórico', href: '/dashboard', icon: History },
    { name: 'Perfil', href: '/profile', icon: User },
    { name: 'Configurações', href: '/settings', icon: Settings },
  ];

  const isScanPage = pathname?.startsWith('/scan/') || false;

  if (isScanPage) return null;

  // Render a minimal placeholder shell for server-side and initial hydration pass
  // to avoid React Hydration Error #418
  if (!mounted) {
    return (
      <>
        <aside className="hidden md:flex w-[280px] border-r border-black/5 p-10 flex-col shrink-0 sticky top-0 h-screen" />
        <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-black/5 p-4 flex justify-around items-center z-50 h-20" />
      </>
    );
  }

  return (
    <>
      <aside className="hidden md:flex w-[280px] bg-white border-r border-black/5 p-10 flex-col shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-3 text-2xl font-extrabold text-primary mb-16">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Activity className="text-white w-5 h-5" />
          </div>
          VitalScan
        </div>
        
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-6 py-4 rounded-3xl font-bold transition-all ${
                  isActive 
                    ? 'bg-primary text-white shadow-xl shadow-primary/20' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <item.icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-6 bg-primary/5 rounded-3xl border border-primary/10">
          <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Versão Pro</p>
          <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
            <div className="w-3/4 h-full bg-primary" />
          </div>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-black/5 p-4 flex justify-around items-center z-50">
        {navItems.slice(0, 3).map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`p-3 rounded-2xl transition-all ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-400'}`}
            >
              <item.icon size={24} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
