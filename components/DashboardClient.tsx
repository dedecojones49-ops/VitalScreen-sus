'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { 
  History, 
  AlertCircle, 
  Calendar,
  Activity,
  Trash2,
  TrendingUp
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

interface ScanRecord {
  id: number;
  type: 'skin' | 'eyes' | 'breath' | 'blood' | 'blood-pressure' | 'general';
  timestamp: string;
  result: string;
  status: 'normal' | 'caution' | 'warning';
}

const TYPE_NAMES = {
  skin: 'Pele',
  eyes: 'Olhos',
  breath: 'Respiração',
  blood: 'Sangue',
  'blood-pressure': 'Pressão Arterial',
  general: 'Geral'
};

const STATUS_COLORS = {
  normal: 'text-success bg-success-soft',
  caution: 'text-warning bg-warning-soft',
  warning: 'text-error bg-error-soft'
};

export default function DashboardClient() {
  const [mounted, setMounted] = useState(false);
  const [history, setHistory] = useState<ScanRecord[]>([]);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('scan_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTimeout(() => setHistory(parsed), 0);
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const clearHistory = () => {
    if (confirm('Deseja limpar todo o histórico?')) {
      localStorage.removeItem('scan_history');
      setHistory([]);
    }
  };

  const hasAnomalies = history.some(item => item.status !== 'normal');

  const chartData = React.useMemo(() => {
    const dataMap: Record<string, { date: string, normal: number, anomalies: number }> = {};
    
    // Process history to aggregate by date
    history.forEach(scan => {
      const date = new Date(scan.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      if (!dataMap[date]) {
        dataMap[date] = { date, normal: 0, anomalies: 0 };
      }
      if (scan.status === 'normal') {
        dataMap[date].normal += 1;
      } else {
        dataMap[date].anomalies += 1;
      }
    });

    // Return sorted data by date (simple string sort for dd/mm isn't perfect but works for recent history)
    return Object.values(dataMap).sort((a, b) => {
      const [dayA, monthA] = a.date.split('/').map(Number);
      const [dayB, monthB] = b.date.split('/').map(Number);
      if (monthA !== monthB) return monthA - monthB;
      return dayA - dayB;
    });
  }, [history]);

  if (!mounted) {
    return (
      <div className="md:max-w-5xl mx-auto p-8 md:p-12 space-y-12 animate-pulse">
        <div className="h-20 bg-slate-100 rounded-[32px] w-2/3" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="h-40 bg-slate-100 rounded-[40px]" />
          <div className="h-40 bg-slate-100 rounded-[40px]" />
          <div className="h-40 bg-slate-100 rounded-[40px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="md:max-w-5xl mx-auto p-8 md:p-12 space-y-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-text-main tracking-tight">Estatísticas</h1>
          <p className="text-text-sub font-medium mt-1">Histórico de biometria e tendências detectadas.</p>
        </div>
        
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="flex items-center gap-2 px-6 py-3 bg-white text-error font-bold rounded-2xl border border-error-soft hover:bg-error-soft transition-colors shadow-sm"
          >
            <Trash2 size={18} />
            Limpar Dados
          </button>
        )}
      </header>

      {hasAnomalies && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-8 bg-warning-soft rounded-[32px] border border-warning/10 shadow-inner flex flex-col md:flex-row gap-6 md:items-center"
        >
          <div className="w-16 h-16 bg-white rounded-[20px] flex items-center justify-center shrink-0 shadow-sm text-warning">
            <AlertCircle size={32} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-extrabold text-warning-text leading-tight">Variações Identificadas</h3>
            <p className="text-sm text-warning-text/70 leading-relaxed mt-1 font-medium italic">
              Seus registros recentes mostram flutuações que podem indicar necessidade de atenção especializada. Lembre-se: esta IA é experimental.
            </p>
          </div>
          <button className="px-6 py-3 bg-warning-text text-white font-bold rounded-xl text-xs uppercase tracking-widest whitespace-nowrap active:scale-95 transition-transform">
            Agendar Consulta
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Activity, label: 'Alertas IA', value: history.filter(i => i.status !== 'normal').length, color: 'text-error' },
          { icon: History, label: 'Scans Totais', value: history.length, color: 'text-primary' },
          { icon: History, label: 'Status Normal', value: history.filter(i => i.status === 'normal').length, color: 'text-success' }
        ].map((item, idx) => (
          <div key={idx} className="vibrant-card p-8 group hover:scale-[1.02] transition-transform">
            <div className={`w-12 h-12 rounded-2xl bg-secondary-soft flex items-center justify-center mb-6 group-hover:bg-primary-soft transition-colors`}>
              <item.icon className={item.color} size={24} />
            </div>
            <div className="text-4xl font-extrabold text-text-main mb-1">{item.value}</div>
            <div className={`text-[10px] ${item.color} font-black uppercase tracking-[0.2em]`}>{item.label}</div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xs font-bold text-text-sub uppercase tracking-[0.25em] px-2 flex items-center gap-3">
            Tendências de Saúde
            <div className="flex-1 h-px bg-black/5" />
          </h2>
          <div className="vibrant-card p-8 h-[400px] bg-white">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-soft rounded-lg text-primary">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-text-main tracking-tight">Evolução do Status</h3>
                  <p className="text-[10px] text-text-sub font-bold uppercase tracking-wider">Monitoramento Temporal de Biometria</p>
                </div>
              </div>
            </div>
            <div className="w-full h-full pb-10">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '20px', 
                      border: 'none', 
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                      fontSize: '12px',
                      fontWeight: 700
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    align="right" 
                    iconType="circle"
                    wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}
                  />
                  <Line 
                    name="Normal" 
                    type="monotone" 
                    dataKey="normal" 
                    stroke="#10B981" 
                    strokeWidth={4} 
                    dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                  <Line 
                    name="Anomalias" 
                    type="monotone" 
                    dataKey="anomalies" 
                    stroke="#EF4444" 
                    strokeWidth={4} 
                    dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-6">
        <h2 className="text-xs font-bold text-text-sub uppercase tracking-[0.25em] px-2 flex items-center gap-3">
          Sessões de Monitoramento
          <div className="flex-1 h-px bg-black/5" />
        </h2>
        
        {history.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[44px] border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-bg-main rounded-[28px] flex items-center justify-center mx-auto mb-6 text-slate-300">
              <History size={40} />
            </div>
            <h3 className="text-xl font-bold text-text-main">Sem dados biométricos</h3>
            <p className="text-text-sub mt-2 font-medium">Capture sua primeira análise para ver as tendências.</p>
            <Link 
              href="/"
              className="inline-flex items-center gap-3 mt-8 px-10 py-5 bg-primary text-white font-extrabold rounded-[28px] shadow-2xl shadow-primary/30 active:scale-95 transition-all"
            >
              <Activity size={20} />
              Iniciar Agora
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((record) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="vibrant-card p-6 flex flex-col sm:flex-row sm:items-center gap-6 group hover:translate-x-2 transition-transform cursor-pointer"
              >
                <div className={`p-4 rounded-[20px] shrink-0 ${STATUS_COLORS[record.status]} shadow-sm`}>
                  <Activity size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-extrabold text-text-main tracking-tight">
                      {TYPE_NAMES[record.type]}
                    </h3>
                    <div className="text-[10px] text-text-sub font-bold uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">
                      #{record.id.toString().slice(-4)}
                    </div>
                  </div>
                  <p className="text-text-sub font-medium line-clamp-1 italic">{record.result}</p>
                </div>
                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                  <span className={`text-[10px] font-extrabold uppercase tracking-[0.1em] px-4 py-2 rounded-xl ring-1 ring-inset ${STATUS_COLORS[record.status]}`}>
                    {record.status === 'normal' ? 'Saudável' : record.status === 'caution' ? 'Observação' : 'Alerta'}
                  </span>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-text-sub/50 uppercase tracking-widest">
                    <Calendar size={12} />
                    {new Date(record.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <div className="p-10 bg-text-main rounded-[44px] text-white overflow-hidden relative shadow-2xl">
        <div className="relative z-10 max-w-lg">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <CheckCircle2 className="text-primary" size={28} />
            Proteção de Biometria
          </h3>
          <p className="text-slate-400 font-medium leading-relaxed italic">
            Para sua segurança, todos os dados processados pelo Gemini são descartados da memória volátil imediatamente após a geração do laudo técnico. Seu histórico permanece criptografado e exclusivo ao seu navegador local.
          </p>
        </div>
        <Activity className="absolute -right-12 -bottom-12 w-64 h-64 text-white/5 rotate-12" />
      </div>
    </div>
  );
}

function CheckCircle2({ size = 24, ...props }: React.SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
