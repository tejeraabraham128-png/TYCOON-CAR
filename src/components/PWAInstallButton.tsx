import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Instalar Velox Motors como app en tu dispositivo"
        className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-emerald-400/70 bg-emerald-600/25 px-1.5 text-[10px] font-bold text-emerald-100 transition-colors hover:bg-emerald-500/35 whitespace-nowrap lg:h-8 lg:px-2"
      >
        <Download className="h-3 w-3" />
        <span className="hidden sm:inline">Instalar</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Instalar en iPhone / iPad"
          className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-emerald-400/60 bg-emerald-600/20 px-1.5 text-[10px] font-bold text-emerald-100 transition-colors hover:bg-emerald-500/30 whitespace-nowrap lg:h-8 lg:px-2"
        >
          <Smartphone className="h-3 w-3" />
          <span className="hidden sm:inline">Instalar</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
            <div className="w-full max-w-sm rounded-xl border border-slate-600 bg-[#0b1829] p-5 text-slate-100 shadow-2xl">
              <h3 className="font-display text-base font-bold text-white">
                Instalar en iPhone / iPad
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                1. Pulsa el botón <strong>Compartir</strong> en Safari.<br />
                2. Selecciona <strong>Añadir a pantalla de inicio</strong>.<br />
                3. Abre <strong>VeloxMotors</strong> a pantalla completa.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg border border-slate-500 bg-slate-800 py-2 text-xs font-bold text-white hover:bg-slate-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-50 flex items-center gap-1.5 rounded-md border border-amber-400/60 bg-amber-950/92 px-2.5 py-1 text-[11px] font-semibold text-amber-100 shadow-lg">
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      <span>Sin conexión — Modo offline activo</span>
    </div>
  );
};
