import React, { useEffect, useState } from 'react';
import type { EngineLayout } from '../carGame/types';
import { getWhiteCutout } from './cutoutCache';

const ENGINE_SRC = '/src/assets/images/engine_ultra_real_1798338014363.jpg';

interface EngineVisualizerProps {
  layout: EngineLayout;
  aspirationId: string;
  blockMaterialId: string;
  sealed?: boolean;
  className?: string;
}

export const EngineVisualizer: React.FC<EngineVisualizerProps> = ({
  layout,
  aspirationId,
  blockMaterialId,
  sealed = false,
  className = '',
}) => {
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWhiteCutout(ENGINE_SRC, 226, true)
      .then((res) => {
        if (active) setCutoutUrl(res.url);
      })
      .catch(() => {
        if (active) setCutoutUrl(ENGINE_SRC);
      });
    return () => {
      active = false;
    };
  }, []);

  const scaleX =
    layout === 'V12'
      ? 1.09
      : layout === 'V10'
        ? 1.05
        : layout === 'V8'
          ? 1.01
          : layout === 'V6'
            ? 0.95
            : layout === 'EV'
              ? 0.92
              : 0.89;

  const filter =
    layout === 'EV'
      ? 'hue-rotate(175deg) saturate(1.45) brightness(1.06) contrast(1.12)'
      : blockMaterialId === 'carbon_block'
        ? 'brightness(0.76) contrast(1.24) saturate(0.82)'
        : blockMaterialId === 'forged_alu'
          ? 'brightness(1.12) contrast(1.12) saturate(1.05)'
          : blockMaterialId === 'cast_iron'
            ? 'brightness(0.82) contrast(1.16) saturate(0.68)'
            : aspirationId === 'biturbo'
              ? 'contrast(1.14) saturate(1.18) brightness(1.04)'
              : 'contrast(1.08) brightness(1.02)';

  const accentGlow =
    layout === 'EV'
      ? 'rgba(34,211,238,0.34)'
      : sealed
        ? 'rgba(52,211,153,0.28)'
        : aspirationId === 'biturbo' || aspirationId === 'turbo'
          ? 'rgba(56,189,248,0.28)'
          : 'rgba(251,191,36,0.18)';

  return (
    <div className={`relative flex w-full max-w-[430px] items-center justify-center ${className}`}>
      {/* Studio keylight halo */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full blur-2xl transition-colors duration-300"
        style={{ background: `radial-gradient(ellipse at center, ${accentGlow}, transparent 72%)` }}
        aria-hidden="true"
      />
      {/* Contact shadow */}
      <div
        className="pointer-events-none absolute bottom-2 h-8 w-[76%] rounded-full bg-black/68 blur-lg"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-3 h-3 w-[64%] rounded-full bg-black/82 blur-[3px]"
        aria-hidden="true"
      />
      {cutoutUrl ? (
        <img
          src={cutoutUrl}
          alt={`Motor ${layout}`}
          draggable={false}
          className="relative z-10 h-auto w-full object-contain drop-shadow-[0_20px_32px_rgba(0,0,0,0.62)] transition-all duration-200"
          style={{
            transform: `scaleX(${scaleX})`,
            filter,
          }}
        />
      ) : (
        <div className="h-[220px] w-full animate-pulse rounded-xl bg-slate-800/40" />
      )}
    </div>
  );
};
