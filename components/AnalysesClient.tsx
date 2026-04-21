'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { 
  Camera, 
  Eye, 
  Wind, 
  ArrowLeft,
  ChevronRight,
  Droplets,
  Zap
} from 'lucide-react';
import { useRouter } from 'next/navigation';

const ANALYSES = [
  {
    id: 'skin',
    title: 'Análise de Pele',
    description: 'Monitoramento de textura e pigmentação.',
    icon: Camera,
    color: 'bg-primary',
    href: '/scan/skin'
  },
  {
    id: 'eyes',
    title: 'Análise dos Olhos',
    description: 'Verificação de vasos e dilatação pupilar.',
    icon: Eye,
    color: 'bg-indigo-500',
    href: '/scan/eyes'
  },
  {
    id: 'breath',
    title: 'Padrão Respiratório',
    description: 'Estimativa de frequência via movimento.',
    icon: Wind,
    color: 'bg-emerald-500',
    href: '/scan/breath'
  },
  {
    id: 'blood',
    title: 'Exames de Sangue',
    description: 'Análise de hemogramas e taxas bioquímicas.',
    icon: Droplets,
    color: 'bg-rose-500',
    href: '/scan/blood'
  },
  {
    id: 'blood-pressure',
    title: 'Pressão Arterial',
    description: 'Monitoramento de níveis sistólicos e diastólicos.',
    icon: Zap,
    color: 'bg-warning',
    href: '/scan/blood-pressure'
  }
];

export default function AnalysesClient() {
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-md mx-auto min-h-screen p-8 flex flex-col gap-10 animate-pulse">
        <div className="h-12 bg-slate-100 rounded-2xl w-1/2" />
        <div className="space-y-4">
          <div className="h-24 bg-slate-100 rounded-[40px]" />
          <div className="h-24 bg-slate-100 rounded-[40px]" />
          <div className="h-24 bg-slate-100 rounded-[40px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen p-8 flex flex-col gap-10">
      <header className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-3 bg-white rounded-2xl border border-black/5 shadow-sm">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-2xl font-extrabold text-text-main tracking-tight">Análises</h1>
      </header>

      <div className="space-y-4">
        {ANALYSES.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link 
              href={item.href}
              className="vibrant-card flex items-center p-6 hover:border-primary transition-all group"
            >
              <div className={`p-4 rounded-2xl ${item.color} text-white mr-6 shadow-lg shadow-black/5`}>
                <item.icon size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-text-main">{item.title}</h3>
                <p className="text-sm text-text-sub font-medium">{item.description}</p>
              </div>
              <ChevronRight className="text-slate-300 group-hover:text-primary transition-colors" />
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto p-8 bg-slate-900 rounded-[44px] text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="font-bold text-lg mb-2">Visão Computacional</h3>
          <p className="text-sm text-slate-400 leading-relaxed italic">
            Nossos algoritmos de IA analisam frames em tempo real para detectar sutilezas imperceptíveis ao olho humano comum.
          </p>
        </div>
        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
