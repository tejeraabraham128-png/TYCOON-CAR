import React, { useEffect, useRef, useState } from 'react';
import { getWhiteCutout } from './cutoutCache';

export type CarAngleId = 'side_left' | 'front' | 'side_right' | 'rear' | 'top' | 'bottom';

interface AngleAsset {
  id: CarAngleId;
  label: string;
  src: string;
  flipX?: boolean;
  clipPath?: string;
  scale?: number;
  floating?: boolean; // top & bottom views sit suspended slightly above the floor shadow
}

const SEDAN_ANGLES: AngleAsset[] = [
  {
    id: 'side_left',
    label: 'Izq',
    src: '/src/assets/images/car_sedan_studio_1798318734784.jpg',
    scale: 1.0,
  },
  {
    id: 'front',
    label: 'Frente',
    src: '/src/assets/images/car_sedan_front_1798397887599.jpg',
    scale: 0.96,
  },
  {
    id: 'side_right',
    label: 'Der',
    src: '/src/assets/images/car_sedan_studio_1798318734784.jpg',
    flipX: true,
    scale: 1.0,
  },
  {
    id: 'rear',
    label: 'Atrás',
    src: '/src/assets/images/car_sedan_rear_clean_1798398160088.jpg',
    scale: 0.98,
  },
  {
    id: 'top',
    label: 'Arriba',
    src: '/src/assets/images/car_sedan_top_1798397889633.jpg',
    scale: 0.94,
    floating: true,
  },
  {
    id: 'bottom',
    label: 'Abajo',
    src: '/src/assets/images/car_sedan_bottom_1798397888269.jpg',
    scale: 0.96,
    floating: true,
  },
];

const HORIZONTAL_RING: CarAngleId[] = ['side_left', 'front', 'side_right', 'rear'];

interface MultiAngleCarViewProps {
  onClickSound?: () => void;
  className?: string;
}

const MultiAngleCarViewInner: React.FC<MultiAngleCarViewProps> = ({
  onClickSound,
  className = '',
}) => {
  const [angle, setAngle] = useState<CarAngleId>('side_left');
  const [cutouts, setCutouts] = useState<Record<string, string>>({});
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hintHidden, setHintHidden] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    switched: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    switched: false,
  });

  // Preload & cut out white studio backgrounds for all real angles
  useEffect(() => {
    let mounted = true;
    const uniqueSrcs = Array.from(new Set(SEDAN_ANGLES.map((a) => a.src)));
    for (const src of uniqueSrcs) {
      getWhiteCutout(src, 220, false)
        .then((res) => {
          if (mounted) setCutouts((prev) => ({ ...prev, [src]: res.url }));
        })
        .catch(() => {
          if (mounted) setCutouts((prev) => ({ ...prev, [src]: src }));
        });
    }
    return () => {
      mounted = false;
    };
  }, []);

  const stepHorizontal = (delta: 1 | -1) => {
    setAngle((cur) => {
      const idx = HORIZONTAL_RING.indexOf(cur);
      if (idx === -1) return 'side_left';
      return HORIZONTAL_RING[(idx + delta + HORIZONTAL_RING.length) % HORIZONTAL_RING.length];
    });
    onClickSound?.();
  };

  const stepVertical = (dir: 'up' | 'down') => {
    setAngle((cur) => {
      if (dir === 'up') {
        if (cur === 'bottom') return 'side_left';
        return 'top';
      } else {
        if (cur === 'top') return 'side_left';
        return 'bottom';
      }
    });
    onClickSound?.();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      switched: false,
    };
    setIsDragging(true);
    setHintHidden(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setDragOffset({
      x: Math.max(-28, Math.min(28, dx * 0.25)),
      y: Math.max(-18, Math.min(18, dy * 0.2)),
    });

    if (dragRef.current.switched) return;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absX > 52 && absX > absY * 1.15) {
      stepHorizontal(dx < 0 ? 1 : -1);
      dragRef.current.switched = true;
      dragRef.current.startX = e.clientX;
      dragRef.current.startY = e.clientY;
    } else if (absY > 48 && absY > absX * 1.15) {
      stepVertical(dy > 0 ? 'up' : 'down');
      dragRef.current.switched = true;
      dragRef.current.startX = e.clientX;
      dragRef.current.startY = e.clientY;
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    dragRef.current.switched = false;
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const active = SEDAN_ANGLES.find((a) => a.id === angle) ?? SEDAN_ANGLES[0];

  return (
    <div className={`relative flex w-full flex-col items-center justify-center ${className}`}>
      {/* Direct finger/mouse swipe area over the photorealistic car */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ touchAction: 'none' }}
        className={`relative flex aspect-[16/6.6] stage-car-height w-full select-none items-center justify-center overflow-hidden ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Ground contact shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 rounded-full blur-xl transition-all duration-300"
          style={{
            width: active.id === 'front' || active.id === 'rear' ? '40%' : '68%',
            height: active.floating ? '24%' : '12%',
            background: active.floating
              ? 'radial-gradient(ellipse at center, rgba(15,23,42,0.52) 0%, transparent 72%)'
              : 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 52%, transparent 76%)',
          }}
        />

        {/* Real studio angle images with silky crossfade */}
        <div
          className={`relative z-10 flex h-full max-h-[96%] aspect-[1376/768] max-w-[96%] items-center justify-center ${
            isDragging ? '' : 'transition-transform duration-300 ease-out'
          }`}
          style={{
            transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
          }}
        >
          {SEDAN_ANGLES.map((item) => {
            const url = cutouts[item.src] ?? item.src;
            const isActive = item.id === angle;
            const sc = item.scale ?? 1;
            return (
              <img
                key={item.id}
                src={url}
                alt={`Vista ${item.label}`}
                draggable={false}
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ease-out ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  clipPath: item.clipPath,
                  filter: isActive ? 'brightness(1.03) contrast(1.06)' : undefined,
                  visibility: isActive ? 'visible' : 'hidden',
                  transform: `translate3d(0,0,0) scaleX(${(item.flipX ? -1 : 1) * sc}) scaleY(${sc})`,
                }}
              />
            );
          })}
        </div>

        {/* Quiet first-use swipe instruction */}
        {!hintHidden && (
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 -translate-x-1/2 rounded-md bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-medium text-slate-200 whitespace-nowrap">
            Desliza ← → para lados/frente/atrás · ↑ ↓ para arriba/abajo
          </div>
        )}
      </div>

      {/* Compact direct angle selector row */}
      <div className="mt-1 flex items-center gap-1 rounded-lg border border-slate-700/60 bg-[#091220]/85 p-0.5">
        {SEDAN_ANGLES.map((item) => {
          const isActive = item.id === angle;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClickSound?.();
                setHintHidden(true);
                setAngle(item.id);
              }}
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const MultiAngleCarView = React.memo(MultiAngleCarViewInner);
