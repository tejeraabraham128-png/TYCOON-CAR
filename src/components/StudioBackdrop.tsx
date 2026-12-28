import React from 'react';

export type StudioTheme = 'workshop' | 'blueprint' | 'showroom' | 'windtunnel';

const WORKSHOP_BG = '/src/assets/images/workshop_ultra_real_1798338014393.jpg';
const SHOWROOM_BG = '/src/assets/images/bg_paint_showroom_ultra_1798319421782.jpg';
const WINDTUNNEL_BG = '/src/assets/images/bg_wind_tunnel_ultra_1798319422658.jpg';

export const StudioBackdrop: React.FC<{
  theme: StudioTheme;
  nightMode?: boolean;
  children: React.ReactNode;
}> = ({ theme, nightMode = false, children }) => {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#040912]">
      {/* Background Layer */}
      {theme === 'blueprint' && (
        <>
          <div className="blueprint-grid absolute inset-0" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_40%,rgba(56,189,248,0.16),transparent_72%)]"
            aria-hidden="true"
          />
        </>
      )}

      {theme === 'workshop' && (
        <div className="gpu-layer absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={WORKSHOP_BG}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.01] object-cover object-center transition-all duration-300"
            style={nightMode ? { filter: 'brightness(0.32) contrast(1.18) saturate(0.85)' } : undefined}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040810]/78 via-transparent to-[#040810]/42" />
          {!nightMode && (
            <>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_55%_at_50%_42%,rgba(255,255,255,0.11),transparent_72%)]" />
              <div className="absolute inset-x-[16%] top-0 h-[55%] bg-gradient-to-b from-white/14 via-sky-100/[0.06] to-transparent blur-2xl" />
            </>
          )}
        </div>
      )}

      {theme === 'showroom' && (
        <div className="gpu-layer absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={SHOWROOM_BG}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.01] object-cover object-center transition-all duration-300"
            style={nightMode ? { filter: 'brightness(0.28) contrast(1.22) saturate(0.8)' } : undefined}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040810]/74 via-transparent to-[#040810]/40" />
          {!nightMode && (
            <>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_50%_58%,rgba(255,255,255,0.2),transparent_70%)]" />
              <div className="absolute inset-x-[22%] top-0 h-[28%] bg-gradient-to-b from-white/16 to-transparent blur-xl" />
            </>
          )}
        </div>
      )}

      {theme === 'windtunnel' && (
        <div className="gpu-layer absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={WINDTUNNEL_BG}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.01] object-cover object-center transition-all duration-300"
            style={nightMode ? { filter: 'brightness(0.36) contrast(1.2)' } : undefined}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040810]/78 via-transparent to-[#040810]/38" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_48%_at_50%_46%,rgba(125,211,252,0.22),transparent_70%)]" />
        </div>
      )}

      {/* Subtle photographic vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_118%_96%_at_50%_50%,transparent_58%,rgba(2,6,12,0.48)_100%)]"
        aria-hidden="true"
      />

      {/* Night mode atmospheric tint so headlights, neon & glowing brakes pop */}
      {nightMode && (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020612]/55 via-[#030918]/35 to-[#02050d]/65 transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Foreground Content */}
      <div className="pan-viewport relative z-10 flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
};
