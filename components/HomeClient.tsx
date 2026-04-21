'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Eye, 
  Wind, 
  LayoutDashboard, 
  ChevronRight, 
  AlertCircle,
  Activity,
  CreditCard,
  Heart,
  Phone,
  MapPin,
  ShieldCheck,
  Zap,
  Clock,
  Upload,
  AlertTriangle,
  Download,
  Droplets,
  X
} from 'lucide-react';
import { isAIConfigured } from '@/lib/gemini';

const SCAN_TYPES = [
  {
    id: 'skin',
    title: 'Triagem de Pele',
    subtitle: 'Textura, palidez e manchas',
    icon: Camera,
    color: 'bg-primary',
    href: '/scan/skin'
  },
  {
    id: 'eyes',
    title: 'Exame de Olhos',
    subtitle: 'Vasos, icterícia e pupila',
    icon: Eye,
    color: 'bg-indigo-500',
    href: '/scan/eyes'
  },
  {
    id: 'breath',
    title: 'Sinais Respiratórios',
    subtitle: 'IA para detecção de RPM',
    icon: Wind,
    color: 'bg-success',
    href: '/scan/breath'
  },
  {
    id: 'blood',
    title: 'Exame de Sangue',
    subtitle: 'Análise de hemogramas por IA',
    icon: Droplets,
    color: 'bg-error',
    href: '/scan/blood'
  },
  {
    id: 'blood-pressure',
    title: 'Pressão Arterial',
    subtitle: 'Níveis sistólicos e diastólicos',
    icon: Zap,
    color: 'bg-warning',
    href: '/scan/blood-pressure'
  },
  {
    id: 'map',
    title: 'Unidades SUS Próximas',
    subtitle: 'Mapas de UPAs e Hospitais',
    icon: MapPin,
    color: 'bg-blue-600',
    href: '/map'
  },
  {
    id: 'concierge',
    title: 'Atendimento SUS AI',
    subtitle: 'Pré-atendimento e triagem',
    icon: Activity,
    color: 'bg-primary',
    href: '/concierge'
  },
  {
    id: 'upload',
    title: 'Importar Imagens',
    subtitle: 'Análise de fotos e exames',
    icon: Upload,
    color: 'bg-slate-900',
    href: '/upload'
  },
  {
    id: 'dashboard',
    title: 'Meu Dashboard',
    subtitle: 'Histórico e tendências de saúde',
    icon: LayoutDashboard,
    color: 'bg-primary',
    href: '/'
  }
];

export default function HomeClient() {
  const [greeting, setGreeting] = React.useState('Olá');
  const [mounted, setMounted] = React.useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bom dia');
    else if (hour < 18) setGreeting('Boa tarde');
    else setGreeting('Boa noite');
  }, []);

  return (
    <div className="md:max-w-7xl mx-auto p-8 md:p-12 mb-24">
        {mounted && !isAIConfigured && (
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8 p-6 bg-warning-soft border border-warning/20 rounded-[32px] flex flex-col md:flex-row items-center gap-6 shadow-sm"
        >
          <div className="w-14 h-14 bg-warning/10 text-warning-text rounded-[20px] flex items-center justify-center shrink-0">
            <AlertTriangle size={32} />
          </div>
              <div className="flex-1 text-center md:text-left">
                <h4 className="text-lg font-black text-warning-text tracking-tight">IA pendente de configuração</h4>
                <p className="text-warning-text/70 font-semibold text-sm leading-relaxed">
                  O Concierge e as Análises Visuais precisam de uma chave de API para funcionar. 
                  Vá em <span className="text-warning-text font-black">Settings (ícone no topo ou menu lateral) &rarr; Secrets</span> e adicione a variável <span className="bg-warning/10 px-1 rounded">NEXT_PUBLIC_GEMINI_API_KEY</span>.
                  <br/><span className="text-[10px] text-error mt-2 block italic">Dica: Se você receber erro de &quot;Chave Inválida&quot;, certifique-se de que não há espaços extras e que a chave vem do Google AI Studio.</span>
                </p>
              </div>
          <div className="flex flex-wrap gap-3">
             <button className="px-5 py-3 bg-warning text-warning-text font-bold rounded-2xl text-[10px] uppercase tracking-widest shadow-lg shadow-warning/20 active:scale-95 transition-transform">
               Como configurar?
             </button>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8 p-8 bg-slate-900 rounded-[44px] text-white flex flex-col md:flex-row items-center gap-8 overflow-hidden relative shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="w-16 h-16 bg-primary rounded-3xl flex items-center justify-center shrink-0 shadow-lg relative z-10">
          <Download size={32} />
        </div>
        <div className="flex-1 relative z-10 text-center md:text-left">
          <h3 className="text-2xl font-black mb-2 tracking-tight">Baixar Aplicativo VitalScan</h3>
          <p className="text-slate-400 font-medium leading-relaxed italic">
            Não é necessário ir à loja! Toque em <span className="text-white font-bold">&quot;Compartilhar&quot;</span> e selecione <span className="text-white font-bold">&quot;Adicionar à Tela de Início&quot;</span> para instalar. Use o código da unidade para entrar sem senhas pessoais.
          </p>
        </div>
        <div className="relative z-10 flex gap-4">
          <div className="px-5 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">Sem Login</div>
          <div className="px-5 py-2 bg-success/20 text-success rounded-full text-[10px] font-black uppercase tracking-widest border border-success/20">Instalação Direta</div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12">
        {/* Left Content */}
        <div className="flex flex-col gap-10">
          <header>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">
                Plataforma VitalScan
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-full uppercase tracking-widest border border-slate-200">
                Rede SUS Integrada
              </span>
            </div>
            <motion.h1 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-5xl font-black tracking-tight text-text-main leading-tight"
            >
              {greeting}, Cidadão
            </motion.h1>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-text-sub text-xl mt-4 font-medium max-w-2xl leading-relaxed"
            >
              Tecnologia de ponta para a saúde pública: Triagem visual por IA e apoio imediato ao atendimento.
            </motion.p>
          </header>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="vibrant-card overflow-hidden bg-slate-900 border-none shadow-2xl relative"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/50 backdrop-blur-md relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg text-primary">
                  <Activity size={20} />
                </div>
                <h3 className="font-bold text-white tracking-tight">Conheça o VitalScan SUS</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Vídeo de Introdução</span>
              </div>
            </div>
            <div className="aspect-video w-full bg-black relative flex items-center justify-center group">
              <video 
                className="w-full h-full object-cover"
                controls
                loop
                poster="https://picsum.photos/seed/vitalscan-intro/1280/720?blur=2"
              >
                <source src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4" type="video/mp4" />
                Seu navegador não suporta vídeos.
              </video>
              <div className="absolute inset-0 bg-black/40 group-hover:opacity-0 transition-opacity flex items-center justify-center pointer-events-none">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/30">
                  <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-white border-b-[12px] border-b-transparent ml-2" />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-800/50 text-slate-400 text-xs font-semibold leading-relaxed border-t border-white/5">
              Assista como nossa IA está transformando a triagem preventiva nas Unidades Básicas de Saúde.
            </div>
          </motion.div>

          <div className="grid gap-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring' }}
            >
              <button
                onClick={() => setShowEmergencyModal(true)}
                className="w-full text-left flex items-center p-6 bg-gradient-to-br from-rose-600 via-rose-500 to-rose-700 text-white rounded-[40px] transition-all active:scale-[0.98] shadow-2xl shadow-rose-200 group relative overflow-hidden ring-4 ring-rose-100"
              >
                <div className="absolute top-[-20px] right-[-20px] w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                <div className="p-5 rounded-[24px] bg-white/20 mr-6 shadow-inner">
                  <Phone size={40} fill="white" className="animate-bounce" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Canal de Emergência</span>
                  </div>
                  <h3 className="text-3xl font-black leading-tight uppercase tracking-tighter">
                    SAMU 192
                  </h3>
                  <p className="text-white/80 font-bold text-sm mt-1">
                    Toque para ligar agora. Casos de urgência grave.
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/10 border border-white/20 backdrop-blur-sm group-hover:rotate-12 transition-transform">
                  <Zap size={24} className="text-white" />
                </div>
              </button>
            </motion.div>

            <AnimatePresence>
              {showEmergencyModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="w-full max-w-lg bg-white rounded-[44px] overflow-hidden shadow-2xl relative"
                  >
                    <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-rose-500 via-rose-400 to-rose-600" />
                    <button 
                      onClick={() => setShowEmergencyModal(false)}
                      className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                    >
                      <X size={24} />
                    </button>

                    <div className="p-10 pt-16">
                      <div className="w-20 h-20 bg-rose-50 rounded-[28px] flex items-center justify-center mb-8 text-rose-500 shadow-inner">
                        <AlertTriangle size={40} />
                      </div>
                      
                      <h2 className="text-3xl font-black text-text-main tracking-tight leading-tight mb-4">
                        Ligar para Emergência?
                      </h2>
                      
                      <p className="text-text-sub text-lg font-medium leading-relaxed italic mb-10">
                        Você tem certeza que deseja ligar para o <span className="text-rose-500 font-black">SAMU 192</span>? Esta ação é para emergências médicas graves.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <button
                          onClick={() => setShowEmergencyModal(false)}
                          className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-[28px] hover:bg-slate-200 transition-colors uppercase tracking-widest text-xs"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => {
                            window.location.href = 'tel:192';
                            setShowEmergencyModal(false);
                          }}
                          className="flex-1 py-5 bg-rose-500 text-white font-black rounded-[28px] shadow-xl shadow-rose-200 active:scale-95 transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-3"
                        >
                          <Phone size={18} fill="white" />
                          Ligar Agora
                        </button>
                      </div>
                    </div>
                    
                    <div className="px-10 py-5 bg-rose-50/50 text-rose-500/60 text-[10px] font-black uppercase tracking-[0.2em] text-center border-t border-rose-100">
                      Rede de Atendimento Emergencial SUS
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              <a
                href="https://conectesus-paciente.saude.gov.br"
                target="_blank"
                rel="noopener noreferrer"
                className="vibrant-card flex items-center p-6 bg-white hover:border-[#0066CC] transition-all active:scale-[0.98] group"
              >
                <div className="p-4 rounded-[20px] bg-blue-50 text-[#0066CC] mr-6">
                  <CreditCard size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-text-main leading-tight">
                      Meu Conecte SUS
                    </h3>
                    <div className="px-2 py-0.5 bg-blue-100 text-[#0066CC] text-[8px] font-bold rounded uppercase tracking-widest">Portal Oficial</div>
                  </div>
                  <p className="text-text-sub mt-1 font-medium text-sm">
                    Histórico clínico, vacinas e agendamentos.
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full flex items-center justify-center bg-slate-50 group-hover:bg-blue-50 transition-colors">
                  <ChevronRight className="text-slate-300 group-hover:text-[#0066CC] transition-colors" size={24} />
                </div>
              </a>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SCAN_TYPES.map((type, index) => (
                <motion.div
                  key={type.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <Link
                    href={type.id === 'dashboard' ? '/' : type.href}
                    className="vibrant-card group flex flex-col p-6 hover:border-primary transition-all active:scale-[0.98] h-full"
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${type.id === 'map' ? 'bg-primary/10 text-primary' : 'bg-success-soft text-success'} mb-6 group-hover:scale-110 transition-transform`}>
                      <type.icon size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-text-main leading-tight mb-2">
                        {type.title}
                      </h3>
                      <p className="text-text-sub text-sm font-medium opacity-80 leading-relaxed">
                        {type.subtitle}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-8">
          <div className="bg-primary p-8 rounded-[40px] text-white shadow-xl shadow-primary/20 relative overflow-hidden group border-4 border-white/20">
            <div className="absolute top-[-20px] right-[-20px] w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
            <div className="flex items-start justify-between mb-8 relative z-10">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md border border-white/20">
                <ShieldCheck size={24} />
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Cartão Digital</p>
                <div className="flex items-center gap-1 justify-end">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                  <p className="text-xs font-bold font-mono tracking-wider">ATIVO</p>
                </div>
              </div>
            </div>
            <div className="space-y-1 relative z-10">
              <h4 className="text-3xl font-black tracking-tight leading-none">Cidadão SUS</h4>
              <p className="text-sm opacity-80 font-bold uppercase tracking-widest text-success-soft">700 0000 0000 0000</p>
            </div>
            <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <Clock size={14} className="opacity-60" />
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Última Ref: Hoje</span>
              </div>
              <Image 
                src="https://picsum.photos/seed/qr/100/100" 
                alt="QR Code" 
                width={48} 
                height={48} 
                className="rounded-lg opacity-40 brightness-0 invert"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="vibrant-card p-10 bg-white">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 rounded-lg">
                  <Heart size={20} className="text-rose-500" />
                </div>
                <span className="text-xs font-black text-text-main uppercase tracking-widest">Ritmo Respiratório</span>
              </div>
              <Activity size={16} className="text-primary opacity-20" />
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-5xl font-black text-primary tracking-tighter">16</div>
              <div className="text-lg font-bold text-text-sub">RPM</div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-bold text-success-text bg-success-soft px-4 py-2 rounded-full self-start">
              <span className="w-2 h-2 bg-success rounded-full" />
              Padrão Normal Detectado
            </div>
          </div>

          <div className="bg-warning p-8 rounded-[40px] border border-black/5 shadow-inner">
            <h4 className="flex items-center gap-2 text-warning-text font-black text-sm mb-4">
              <AlertCircle size={20} />
              DIRETRIZ DE SEGURANÇA
            </h4>
            <p className="text-xs text-warning-text/80 leading-relaxed font-bold uppercase tracking-wide">
              Este sistema é parte da Rede de Tecnologia Preventiva. Os dados coletados são confidenciais. Em caso de necessidade clínica, dirija-se à Unidade Básica de Saúde mais próxima levando seu Cartão SUS.
            </p>
          </div>
        </aside>
      </div>

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 20 }}
        className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3"
      >
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="bg-white px-5 py-3 rounded-full shadow-2xl border border-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] pointer-events-none"
        >
          Pré-Atendimento Ativo
        </motion.div>
        <Link
          href="/concierge"
          className="w-20 h-20 bg-primary text-white rounded-[1.5rem] shadow-2xl shadow-primary/40 flex items-center justify-center group active:scale-90 transition-all relative"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.25, 1],
              opacity: [0.4, 0.1, 0.4]
            }}
            transition={{ 
              duration: 2.5, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-primary rounded-[1.5rem]"
          />
          <Activity size={40} className="relative z-10 group-hover:rotate-12 transition-transform" />
        </Link>
      </motion.div>
    </div>
  );
}
