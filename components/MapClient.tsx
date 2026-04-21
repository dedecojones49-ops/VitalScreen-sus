'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  PhoneCall, 
  Info,
  Map as MapIcon,
  Activity
} from 'lucide-react';

export default function MapClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const getInitialLocation = () => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
          },
          (err) => {
            console.error('Geolocation error:', err);
            setError('Não foi possível obter sua localização. Por favor, permita o acesso.');
          }
        );
      } else {
        setError('Geolocalização não é suportada pelo seu navegador.');
      }
    };
    
    getInitialLocation();
  }, []);

  const getMapUrl = () => {
    if (location) {
      return `https://www.google.com/maps/embed/v1/search?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ''}&q=UPA+Hospital+nearby&center=${location.lat},${location.lng}&zoom=14`;
    }
    return `https://www.google.com/maps/embed/v1/search?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ''}&q=UPA+Hospital+Brasil&zoom=4`;
  };

  const directMapUrl = location 
    ? `https://www.google.com/maps/search/UPA+e+Hospitais/@${location.lat},${location.lng},14z`
    : `https://www.google.com/maps/search/UPA+e+Hospitais/`;

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-bg-main flex flex-col">
      <header className="p-6 flex items-center justify-between border-b border-black/5 bg-white sticky top-0 z-20">
        <button 
          onClick={() => router.back()}
          className="p-3 bg-slate-100 rounded-2xl text-text-main active:scale-95 transition-transform"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-extrabold text-text-main tracking-tight flex items-center gap-2">
          <MapIcon className="text-primary" size={24} />
          Unidades SUS Próximas
        </h1>
        <div className="w-12 h-12" />
      </header>

      <main className="flex-1 p-6 md:p-12 flex flex-col gap-8">
        <div className="vibrant-card p-6 bg-primary-soft border-primary/10">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary rounded-2xl text-white">
              <Activity size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-main">Localizando Pontos de Atendimento</h3>
              <p className="text-sm text-text-sub mt-1">
                {location 
                  ? 'Localização detectada com sucesso. Exibindo UPAs e Hospitais próximos.' 
                  : error || 'Aguardando permissão de localização...'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-slate-200 rounded-[40px] overflow-hidden shadow-inner relative min-h-[400px] border border-black/5">
          {process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ? (
            <iframe
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={getMapUrl()}
              title="Nearby Units Map"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                <MapPin className="text-primary" size={48} />
              </div>
              <h4 className="text-2xl font-extrabold text-text-main mb-4">Ver Unidades no Mapa</h4>
              <p className="text-text-sub font-medium mb-8 max-w-sm">
                Para sua segurança e melhor precisão, abra o mapa completo para encontrar a UPA ou Hospital mais rápido.
              </p>
              <a 
                href={directMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-10 py-5 bg-primary text-white rounded-[32px] font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3"
              >
                <Navigation size={24} />
                Abrir Maps Completo
              </a>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-white rounded-[32px] border border-black/5 flex items-center gap-4">
            <div className="w-12 h-12 bg-rose-100 text-rose-500 rounded-2xl flex items-center justify-center shrink-0">
              <PhoneCall size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-text-sub uppercase tracking-widest">Atendimento Móvel</p>
              <p className="text-lg font-bold text-rose-500 tracking-tight">Ligue 192 (SAMU)</p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-[32px] border border-black/5 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-500 rounded-2xl flex items-center justify-center shrink-0">
              <Info size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-text-sub uppercase tracking-widest">Tipo de Unidade</p>
              <p className="text-lg font-bold text-blue-500 tracking-tight leading-tight">UPA (24h) ou Hospitais</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
