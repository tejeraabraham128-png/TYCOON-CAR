import React from 'react';
import {
  ArrowLeft,
  Banknote,
  Crown,
  FlaskConical,
  Home,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MONTHS_ES } from '../carGame/catalog';
import { formatCompact, formatMoney } from '../carGame/physics';
import type { CompanyState } from '../carGame/types';
import { PWAInstallButton } from './PWAInstallButton';

export type OrientationMode = 'horizontal' | 'flipped';

interface TopBarProps {
  company: CompanyState;
  subtitle?: string;
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  onHome: () => void;
  speed: number;
  onCycleSpeed: () => void;
  onToggleMute: () => void;
  orientationMode: OrientationMode;
  onCycleOrientation: () => void;
  dls5Enabled: boolean;
  onToggleDls5: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  company,
  subtitle,
  title,
  showBack = false,
  onBack,
  onHome,
  speed,
  onCycleSpeed,
  onToggleMute,
  orientationMode,
  onCycleOrientation,
  dls5Enabled,
  onToggleDls5,
}) => {
  const [isFs, setIsFs] = React.useState(false);

  React.useEffect(() => {
    const onChange = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        const orient = screen.orientation as ScreenOrientation & {
          lock?: (mode: string) => Promise<void>;
        };
        await orient?.lock?.('landscape')?.catch(() => {});
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  };

  return (
    <header className="relative z-30 flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-700/70 bg-[#08121f]/98 px-2.5 lg:h-12 lg:px-4">
      {/* Left: Back button & screen title */}
      <div className="flex min-w-0 shrink-0 items-center gap-2">
        {showBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-500/50 bg-gradient-to-b from-slate-200 to-slate-400 text-slate-900 shadow-sm transition-transform hover:brightness-105 active:scale-95 lg:h-8 lg:w-8"
          >
            <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>
        )}
        <div className="min-w-0">
          {subtitle && (
            <p className="hidden truncate text-[9px] font-medium uppercase leading-none tracking-wider text-slate-400 lg:block">
              {subtitle}
            </p>
          )}
          <h1 className="max-w-[140px] truncate font-display text-[11px] font-bold uppercase tracking-wide text-white whitespace-nowrap lg:max-w-[200px] lg:text-xs">
            {title}
          </h1>
        </div>
      </div>

      {/* Center: Compact Persistent Tycoon Metrics Strip */}
      <div className="flex items-center gap-1 overflow-x-auto lg:gap-1.5">
        <div
          className="flex shrink-0 items-center gap-1 rounded border border-slate-600/50 bg-slate-900/75 px-1.5 py-0.5 lg:px-2 lg:py-1"
          title="Popularidad de marca"
        >
          <Crown className="h-3 w-3 text-purple-400" />
          <span className="font-mono text-[10px] font-semibold text-white tabular-nums lg:text-xs">
            {Math.round(company.reputation)}%
          </span>
        </div>

        <div
          className="hidden shrink-0 items-center gap-1 rounded border border-slate-600/50 bg-slate-900/75 px-1.5 py-0.5 sm:flex lg:px-2 lg:py-1"
          title="Seguidores"
        >
          <Users className="h-3 w-3 text-amber-400" />
          <span className="font-mono text-[10px] font-semibold text-white tabular-nums lg:text-xs">
            {formatCompact(company.followers)}
          </span>
        </div>

        {/* Time & Speed */}
        <button
          type="button"
          onClick={onCycleSpeed}
          title="Cambiar velocidad del tiempo"
          className="flex shrink-0 items-center gap-1.5 rounded border border-emerald-500/45 bg-slate-900/85 px-2 py-0.5 text-white transition-colors hover:border-emerald-400 whitespace-nowrap lg:px-2.5 lg:py-1"
        >
          <span className="font-mono text-[10px] font-bold tabular-nums lg:text-xs">{company.year}</span>
          <span className="text-[10px] font-medium text-emerald-300 lg:text-[11px]">
            {MONTHS_ES[company.month]}
          </span>
          <span className="flex items-center gap-0.5 border-l border-slate-700 pl-1.5 font-mono text-[10px] text-slate-300">
            {speed === 0 ? (
              <Pause className="h-2.5 w-2.5 text-amber-400" />
            ) : (
              <>
                <Play className="h-2.5 w-2.5 fill-emerald-400 text-emerald-400" />
                {speed}x
              </>
            )}
          </span>
        </button>

        {/* Money */}
        <div
          className="flex shrink-0 items-center gap-1 rounded border border-slate-600/50 bg-slate-900/75 px-1.5 py-0.5 lg:px-2 lg:py-1"
          title="Fondos infinitos"
        >
          <Banknote className="h-3 w-3 text-emerald-400" />
          <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums lg:text-sm">
            {company.money >= 999_999_999_999 ? '∞' : formatMoney(company.money)}
          </span>
        </div>

        {/* Research Points */}
        <div
          className="flex shrink-0 items-center gap-1 rounded border border-slate-600/50 bg-slate-900/75 px-1.5 py-0.5 lg:px-2 lg:py-1"
          title="Puntos de investigación infinitos"
        >
          <FlaskConical className="h-3 w-3 text-sky-400" />
          <span className="font-mono text-xs font-bold text-sky-300 tabular-nums lg:text-sm">
            {company.researchPoints >= 999_999 ? '∞' : company.researchPoints}
          </span>
        </div>
      </div>

      {/* Right: Install + DLS5 + Orientation + Fullscreen + Audio + Home */}
      <div className="flex shrink-0 items-center gap-1">
        <PWAInstallButton />
        <button
          type="button"
          onClick={onToggleDls5}
          title={dls5Enabled ? 'DLS5 Ultra activado' : 'Activar DLS5 Ultra'}
          className={`flex h-7 items-center gap-1 rounded-md border px-1.5 text-[10px] font-extrabold tracking-wider transition-colors lg:h-8 lg:px-2 ${
            dls5Enabled
              ? 'border-sky-300 bg-sky-500/30 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
              : 'border-slate-600/60 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          <span className="hidden sm:inline">DLS5</span>
        </button>
        <button
          type="button"
          onClick={onCycleOrientation}
          title={orientationMode === 'flipped' ? 'Girar horizontal (180°)' : 'Invertir lado horizontal (180°)'}
          className="flex h-7 items-center gap-1 rounded-md border border-slate-600/60 bg-slate-800/80 px-1.5 text-[10px] font-bold text-slate-200 transition-colors hover:bg-slate-700 lg:h-8 lg:px-2"
        >
          <RotateCw className="h-3 w-3" />
          <span className="hidden md:inline">
            {orientationMode === 'flipped' ? '180°' : 'Girar'}
          </span>
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFs ? 'Salir de pantalla completa' : 'Pantalla completa'}
          title={isFs ? 'Salir de pantalla completa' : 'Pantalla completa'}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-600/60 bg-slate-800/80 text-slate-200 transition-colors hover:bg-slate-700 lg:h-8 lg:w-8"
        >
          {isFs ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={company.muted ? 'Activar sonido' : 'Silenciar'}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-600/60 bg-slate-800/80 text-slate-200 transition-colors hover:bg-slate-700 lg:h-8 lg:w-8"
        >
          {company.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={onHome}
          aria-label="Ir a la oficina principal"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-600/60 bg-slate-800/80 text-slate-200 transition-colors hover:bg-slate-700 lg:h-8 lg:w-8"
        >
          <Home className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
};
