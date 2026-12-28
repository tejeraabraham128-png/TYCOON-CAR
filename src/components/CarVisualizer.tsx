import React, { useEffect, useState } from 'react';
import { RIM_TINT_OPTIONS, STANCE_OPTIONS } from '../carGame/catalog';
import type { BodyId, CarRenderKey } from '../carGame/types';
import { getWhiteCutout, getWindowGlassMask } from './cutoutCache';
import { InteriorCockpitSvg } from './InteriorCockpitSvg';

type SpoilerStyle = 'deck_gt' | 'roof_lip' | 'bed_wing' | 'moto_tail';

interface VehicleAnchor {
  src: string;
  flipX?: boolean;
  scale?: number;
  isMoto?: boolean;
  hasBuiltInSpoiler: boolean;
  // Exact pixel coordinates inside 1376x768 (post-flip, rear ALWAYS on LEFT, front ALWAYS on RIGHT)
  rearWheel: [number, number, number];
  frontWheel: [number, number, number];
  spoiler: [number, number];
  spoilerAngle?: number;
  spoilerScale?: number;
  spoilerStyle: SpoilerStyle;
  headlight: [number, number];
  exhaust: [number, number];
  groundY: number;
}

const RENDER_IMAGES: Record<CarRenderKey, VehicleAnchor> = {
  sedan: {
    src: '/src/assets/images/car_sedan_studio_1798318734784.jpg',
    scale: 1.0,
    hasBuiltInSpoiler: false,
    rearWheel: [349, 550, 92],
    frontWheel: [1068, 550, 92],
    spoiler: [148, 366],
    spoilerAngle: -2,
    spoilerScale: 0.92,
    spoilerStyle: 'deck_gt',
    headlight: [1292, 434],
    exhaust: [96, 588],
    groundY: 642,
  },
  hatchback: {
    src: '/src/assets/images/car_hatchback_studio_1798319012940.jpg',
    scale: 0.99,
    hasBuiltInSpoiler: true, // Already has molded roof lip spoiler
    rearWheel: [276, 540, 100],
    frontWheel: [1074, 540, 100],
    spoiler: [204, 198],
    spoilerStyle: 'roof_lip',
    headlight: [1268, 436],
    exhaust: [100, 560],
    groundY: 640,
  },
  coupe: {
    src: '/src/assets/images/car_coupe_studio_1798319013722.jpg',
    flipX: true,
    scale: 1.01,
    hasBuiltInSpoiler: false,
    rearWheel: [364, 492, 92],
    frontWheel: [1068, 492, 92],
    spoiler: [152, 342],
    spoilerAngle: 3,
    spoilerScale: 0.94,
    spoilerStyle: 'deck_gt',
    headlight: [1264, 412],
    exhaust: [88, 520],
    groundY: 584,
  },
  suv: {
    src: '/src/assets/images/car_suv_studio_1798319014746.jpg',
    flipX: true,
    scale: 1.0,
    hasBuiltInSpoiler: true, // Already has molded upper tailgate spoiler
    rearWheel: [322, 542, 106],
    frontWheel: [1038, 542, 106],
    spoiler: [172, 168],
    spoilerStyle: 'roof_lip',
    headlight: [1248, 362],
    exhaust: [90, 540],
    groundY: 648,
  },
  suv_boxy: {
    src: '/src/assets/images/variant_luxury_boxy_suv_1798320201832.jpg',
    scale: 0.99,
    hasBuiltInSpoiler: false,
    rearWheel: [396, 550, 102],
    frontWheel: [1074, 550, 102],
    spoiler: [294, 168],
    spoilerAngle: 0,
    spoilerScale: 1.05,
    spoilerStyle: 'roof_lip',
    headlight: [1242, 382],
    exhaust: [576, 566],
    groundY: 652,
  },
  pickup: {
    src: '/src/assets/images/car_pickup_studio_1798319014692.jpg',
    scale: 1.0,
    hasBuiltInSpoiler: false,
    rearWheel: [316, 548, 104],
    frontWheel: [1128, 548, 104],
    spoiler: [120, 286],
    spoilerAngle: -1,
    spoilerScale: 1.02,
    spoilerStyle: 'bed_wing',
    headlight: [1298, 368],
    exhaust: [104, 556],
    groundY: 652,
  },
  sport_coupe: {
    src: '/src/assets/images/car_supercar_studio_1798319014900.jpg',
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has integrated active rear lip spoiler
    rearWheel: [318, 456, 98],
    frontWheel: [1062, 456, 98],
    spoiler: [126, 316],
    spoilerStyle: 'deck_gt',
    headlight: [1264, 376],
    exhaust: [86, 488],
    groundY: 552,
  },
  wedge_v12: {
    src: '/src/assets/images/variant_wedge_v12_1798320199689.jpg',
    flipX: true,
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has large rear wing
    rearWheel: [288, 490, 102],
    frontWheel: [1044, 490, 102],
    spoiler: [142, 266],
    spoilerStyle: 'deck_gt',
    headlight: [1264, 412],
    exhaust: [82, 512],
    groundY: 592,
  },
  italian_mid: {
    src: '/src/assets/images/variant_italian_mid_1798320200448.jpg',
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has integrated ducktail rear spoiler
    rearWheel: [310, 490, 102],
    frontWheel: [1024, 490, 102],
    spoiler: [152, 316],
    spoilerStyle: 'deck_gt',
    headlight: [1266, 404],
    exhaust: [108, 512],
    groundY: 592,
  },
  hyper_oval: {
    src: '/src/assets/images/variant_hyper_oval_1798320200322.jpg',
    scale: 1.02,
    hasBuiltInSpoiler: false,
    rearWheel: [312, 524, 104],
    frontWheel: [1072, 524, 104],
    spoiler: [144, 374],
    spoilerAngle: -4,
    spoilerScale: 1.05,
    spoilerStyle: 'deck_gt',
    headlight: [1274, 444],
    exhaust: [86, 540],
    groundY: 628,
  },
  gt_rear: {
    src: '/src/assets/images/variant_gt_rear_1798320201568.jpg',
    flipX: true,
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has massive GT3 RS wing
    rearWheel: [338, 514, 102],
    frontWheel: [1022, 514, 102],
    spoiler: [166, 260],
    spoilerStyle: 'deck_gt',
    headlight: [1252, 434],
    exhaust: [92, 536],
    groundY: 616,
  },
  mega_track: {
    src: '/src/assets/images/variant_mega_track_1798320201830.jpg',
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has huge carbon top-mount wing
    rearWheel: [358, 502, 102],
    frontWheel: [1018, 502, 102],
    spoiler: [190, 274],
    spoilerStyle: 'deck_gt',
    headlight: [1246, 424],
    exhaust: [126, 516],
    groundY: 604,
  },
  cabrio: {
    src: '/src/assets/images/car_cabrio_studio_1798319422372.jpg',
    flipX: true,
    scale: 1.02,
    hasBuiltInSpoiler: false,
    rearWheel: [274, 492, 100],
    frontWheel: [1038, 492, 100],
    spoiler: [148, 308],
    spoilerAngle: -2,
    spoilerScale: 1.0,
    spoilerStyle: 'deck_gt',
    headlight: [1266, 444],
    exhaust: [84, 514],
    groundY: 592,
  },
  race: {
    src: '/src/assets/images/car_race_studio_1798319014917.jpg',
    scale: 1.02,
    hasBuiltInSpoiler: true, // Already has giant GT3 R race wing
    rearWheel: [358, 470, 98],
    frontWheel: [1052, 470, 98],
    spoiler: [130, 200],
    spoilerStyle: 'deck_gt',
    headlight: [1258, 404],
    exhaust: [96, 492],
    groundY: 568,
  },
  moto_superbike: {
    src: '/src/assets/images/moto_superbike_studio_1798321447789.jpg',
    scale: 0.98,
    isMoto: true,
    hasBuiltInSpoiler: true, // Already has carbon MotoGP front winglets & aero tail
    rearWheel: [272, 540, 192],
    frontWheel: [1148, 540, 192],
    spoiler: [288, 128],
    spoilerStyle: 'moto_tail',
    headlight: [1180, 240],
    exhaust: [336, 250],
    groundY: 732,
  },
  moto_cruiser: {
    src: '/src/assets/images/moto_cruiser_studio_1798321447864.jpg',
    scale: 0.98,
    isMoto: true,
    hasBuiltInSpoiler: false,
    rearWheel: [224, 524, 180],
    frontWheel: [1156, 524, 180],
    spoiler: [222, 326],
    spoilerAngle: -10,
    spoilerScale: 0.95,
    spoilerStyle: 'moto_tail',
    headlight: [996, 212],
    exhaust: [412, 588],
    groundY: 704,
  },
  moto_adventure: {
    src: '/src/assets/images/moto_adventure_studio_1798321447133.jpg',
    scale: 0.98,
    isMoto: true,
    hasBuiltInSpoiler: false,
    rearWheel: [320, 544, 184],
    frontWheel: [1096, 544, 184],
    spoiler: [236, 214],
    spoilerAngle: -6,
    spoilerScale: 1.0,
    spoilerStyle: 'moto_tail',
    headlight: [1062, 224],
    exhaust: [380, 412],
    groundY: 728,
  },
};

export function hasRenderBuiltInSpoiler(
  renderKey: CarRenderKey | undefined,
  bodyId: BodyId
): boolean {
  const resolved: CarRenderKey = renderKey ?? bodyId;
  return Boolean((RENDER_IMAGES[resolved] ?? RENDER_IMAGES.sedan).hasBuiltInSpoiler);
}

const ENGINE_SRC = '/src/assets/images/engine_ultra_real_1798338014363.jpg';

export type VisualizerMode =
  | 'normal'
  | 'body_only'
  | 'chassis_naked'
  | 'jack_stands_xray'
  | 'interior_xray'
  | 'wind_tunnel';

interface CarVisualizerProps {
  bodyId: BodyId;
  renderKey?: CarRenderKey;
  variantScaleX?: number;
  variantScaleY?: number;
  hue: number;
  sat: number;
  light: number;
  finishId?: string;
  rimStyleId?: string;
  suspensionId?: string;
  frontDiscMm?: number;
  rearDiscMm?: number;
  frontCaliperId?: string;
  rearCaliperId?: string;
  headlightsId?: string;
  exhaustId?: string;
  aeroBalance?: number;
  seats?: number;
  interiorMaterialId?: string;
  hasSpoiler?: boolean;
  doorStyleId?: string;
  showDoorOverlay?: boolean;
  turboKitId?: string;
  windowTintColor?: string;
  windowTintOpacity?: number;
  underglowColor?: string;
  rimTintId?: string;
  liveryId?: string;
  stanceId?: string;
  frontBrakeId?: string;
  rearBrakeId?: string;
  zoom?: number;
  flipView?: boolean;
  brakeGlow?: boolean;
  turboBurst?: boolean;
  showGrid?: boolean;
  nightMode?: boolean;
  mode?: VisualizerMode;
  className?: string;
  compact?: boolean;
}

function buildPaintFilter(hue: number, sat: number, light: number, finishId: string): string {
  const neutralSilver = sat < 14;
  if (neutralSilver) {
    const b = 0.68 + (light / 100) * 0.66;
    const c =
      finishId === 'matte'
        ? 0.92
        : finishId === 'chrome'
          ? 1.26
          : finishId === 'pearl'
            ? 1.12
            : 1.08;
    return `grayscale(1) brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)})`;
  }
  const s =
    (finishId === 'matte' ? 0.36 : finishId === 'chrome' ? 1.12 : 0.48) +
    (sat / 100) * (finishId === 'matte' ? 1.65 : 2.35);
  const b = 0.68 + (light / 100) * (finishId === 'chrome' ? 0.62 : 0.52);
  const c =
    finishId === 'matte'
      ? 0.92
      : finishId === 'pearl'
        ? 1.16
        : finishId === 'chrome'
          ? 1.3
          : 1.09;
  const rot = Math.round(hue - 38);
  return `sepia(0.86) hue-rotate(${rot}deg) saturate(${s.toFixed(2)}) brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)})`;
}

function caliperColor(id?: string): { fill: string; pistons: number } | null {
  switch (id) {
    case 'sport_2':
    case 'single':
      return { fill: '#cbd5e1', pistons: 2 };
    case 'sport_4':
    case 'twin':
      return { fill: '#ef4444', pistons: 4 };
    case 'race_6':
    case 'four':
      return { fill: '#f59e0b', pistons: 6 };
    case 'endurance_8':
    case 'six':
      return { fill: '#2563eb', pistons: 8 };
    case 'f1_10':
      return { fill: '#84cc16', pistons: 10 };
    default:
      return null;
  }
}

function rotorPalette(brakeId?: string): { stroke: string; rim: string; isCarbon: boolean; isDrilled: boolean } {
  switch (brakeId) {
    case 'f1_carbon':
      return { stroke: '#334155', rim: '#64748b', isCarbon: true, isDrilled: true };
    case 'ceramic':
      return { stroke: '#475569', rim: '#94a3b8', isCarbon: true, isDrilled: true };
    case 'slotted':
      return { stroke: '#cbd5e1', rim: '#f1f5f9', isCarbon: false, isDrilled: true };
    case 'vent_disc':
      return { stroke: '#cbd5e1', rim: '#e2e8f0', isCarbon: false, isDrilled: false };
    case 'disc':
      return { stroke: '#94a3b8', rim: '#cbd5e1', isCarbon: false, isDrilled: false };
    default:
      return { stroke: '#64748b', rim: '#94a3b8', isCarbon: false, isDrilled: false };
  }
}

const CarVisualizerInner: React.FC<CarVisualizerProps> = ({
  bodyId,
  renderKey,
  variantScaleX = 1,
  variantScaleY = 1,
  hue,
  sat,
  light,
  finishId = 'metallic',
  rimStyleId = 'steel',
  suspensionId = 'normal',
  frontDiscMm = 280,
  rearDiscMm = 260,
  frontCaliperId = 'none',
  rearCaliperId = 'none',
  headlightsId = 'halogen',
  exhaustId = 'std',
  aeroBalance = 50,
  seats = 5,
  interiorMaterialId = 'cloth',
  hasSpoiler = false,
  doorStyleId = 'standard',
  showDoorOverlay = false,
  turboKitId = 'none',
  windowTintColor = '#0f172a',
  windowTintOpacity = 0,
  underglowColor = '',
  rimTintId = 'oem',
  liveryId = 'clean',
  stanceId = 'stock',
  frontBrakeId = 'vent_disc',
  rearBrakeId = 'disc',
  zoom = 1,
  flipView = false,
  brakeGlow = false,
  turboBurst = false,
  showGrid = false,
  nightMode = false,
  mode = 'normal',
  className = '',
  compact = false,
}) => {
  const resolvedKey: CarRenderKey = renderKey ?? bodyId;
  const meta = RENDER_IMAGES[resolvedKey] ?? RENDER_IMAGES.sedan;
  const isMoto = Boolean(meta.isMoto);
  // NEVER render a duplicate aftermarket spoiler on a vehicle whose studio render already includes one
  const showCustomSpoiler = hasSpoiler && !meta.hasBuiltInSpoiler;

  const [carUrl, setCarUrl] = useState<string | null>(null);
  const [windowMaskUrl, setWindowMaskUrl] = useState<string | null>(null);
  const [engineUrl, setEngineUrl] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getWhiteCutout(meta.src, isMoto ? 224 : 220, isMoto)
      .then((res) => {
        if (mounted) setCarUrl(res.url);
      })
      .catch(() => {
        if (mounted) setCarUrl(meta.src);
      });
    return () => {
      mounted = false;
    };
  }, [meta.src, isMoto]);

  useEffect(() => {
    let mounted = true;
    if (windowTintOpacity <= 0 || mode === 'body_only' || mode === 'chassis_naked') {
      setWindowMaskUrl(null);
      return;
    }
    getWindowGlassMask(meta.src, isMoto)
      .then((url) => {
        if (mounted) setWindowMaskUrl(url);
      })
      .catch(() => {
        if (mounted) setWindowMaskUrl(null);
      });
    return () => {
      mounted = false;
    };
  }, [meta.src, isMoto, windowTintOpacity > 0, mode]);

  useEffect(() => {
    let mounted = true;
    if (mode !== 'jack_stands_xray') return;
    getWhiteCutout(ENGINE_SRC, 226, true)
      .then((res) => {
        if (mounted) setEngineUrl(res.url);
      })
      .catch(() => {
        if (mounted) setEngineUrl(ENGINE_SRC);
      });
    return () => {
      mounted = false;
    };
  }, [mode]);

  const showJackStands = !isMoto && (mode === 'body_only' || mode === 'chassis_naked' || mode === 'jack_stands_xray');
  const isXrayTrans = mode === 'jack_stands_xray';
  const isXrayInt = mode === 'interior_xray';
  const showFloorReflection = !compact && !showJackStands && !isXrayInt;

  const stanceObj = STANCE_OPTIONS.find((s) => s.id === stanceId) ?? STANCE_OPTIONS[0];
  const stanceOffsetY = isMoto ? Math.round(stanceObj.offsetY * 0.45) : stanceObj.offsetY;

  const rideY =
    (suspensionId === 'offroad'
      ? -10
      : suspensionId === 'sport'
        ? 5
        : suspensionId === 'adaptive'
          ? 2
          : 0) + stanceOffsetY;

  // Detect whether chosen window tint is neutral dark (smoke/limo) vs colored mirror film
  const isNeutralDarkTint = (() => {
    const clean = (windowTintColor || '#0f172a').replace('#', '');
    if (clean.length !== 6) return true;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return maxC - minC < 28 && maxC < 120;
  })();

  const rimTintObj = RIM_TINT_OPTIONS.find((r) => r.id === rimTintId) ?? RIM_TINT_OPTIONS[0];
  const showRimTint = rimTintId !== 'oem' && mode !== 'body_only';
  const isDarkRimTint = rimTintId === 'black' || rimTintId === 'graphite' || rimTintId === 'bronze';

  const hasTurbo = Boolean(turboKitId && turboKitId !== 'none');
  const turboFlamePower =
    turboKitId === 'quad_turbo'
      ? 1.38
      : turboKitId === 'antilag_wrc'
        ? 1.28
        : turboKitId === 'twin_turbo'
          ? 1.12
          : turboKitId === 'supercharger'
            ? 0.9
            : turboKitId === 'stage2_sport'
              ? 0.85
              : turboKitId === 'stage1_street'
                ? 0.65
                : 0;
  const showTurboVisuals = !compact && hasTurbo && mode !== 'body_only' && mode !== 'chassis_naked';
  const showUnderglow = !compact && Boolean(underglowColor) && mode !== 'body_only' && !isXrayInt;
  const showLivery =
    liveryId !== 'clean' && mode !== 'body_only' && mode !== 'chassis_naked' && !isXrayTrans && !isXrayInt && Boolean(carUrl);
  const flipTransform = meta.flipX ? 'scaleX(-1)' : undefined;
  const silhouetteMaskStyle: React.CSSProperties | undefined = carUrl
    ? {
        WebkitMaskImage: `url(${carUrl})`,
        maskImage: `url(${carUrl})`,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        transform: flipTransform,
      }
    : undefined;

  const paintFilter =
    mode === 'body_only' || mode === 'chassis_naked'
      ? 'grayscale(1) brightness(1.06) contrast(1.08)'
      : buildPaintFilter(hue, sat, light, finishId);

  const downforcePct = Math.round(aeroBalance);
  const liftPct = 100 - downforcePct;
  const imgScale = meta.scale ?? 1;

  const rearCal = caliperColor(rearCaliperId);
  const frontCal = caliperColor(frontCaliperId);
  const rearRotor = rotorPalette(rearBrakeId);
  const frontRotor = rotorPalette(frontBrakeId);
  const showLightBeam = !compact && mode !== 'body_only' && (headlightsId !== 'halogen' || nightMode);
  const headlightColor =
    headlightsId === 'laser'
      ? '#22d3ee'
      : headlightsId === 'matrix_led' || headlightsId === 'led_matrix'
        ? '#e0f2fe'
        : headlightsId === 'xenon'
          ? '#fef3c7'
          : '#fde68a';

  const showExhaustAccent = !compact && exhaustId !== 'std' && mode !== 'body_only';
  const exhaustColor =
    exhaustId === 'titanium' || exhaustId === 'valved'
      ? '#38bdf8'
      : exhaustId === 'quad' || exhaustId === 'sport'
        ? '#fb923c'
        : '#94a3b8';

  const showRimOverlay = !compact && rimStyleId !== 'steel' && mode !== 'body_only';
  const rimRingColor =
    rimStyleId === 'forged'
      ? '#fbbf24'
      : rimStyleId === 'carbon'
        ? '#38bdf8'
        : rimStyleId === 'aero'
          ? '#e2e8f0'
          : rimStyleId === 'sport'
            ? '#cbd5e1'
            : '#94a3b8';

  const [wx, wy] = meta.spoiler;
  const wAngle = meta.spoilerAngle ?? 0;
  const wScale = meta.spoilerScale ?? 1;

  const shadowBottomPct = Math.max(4, Math.min(28, ((768 - meta.groundY) / 768) * 100));

  return (
    <div
      className={`gpu-layer relative flex w-full items-center justify-center select-none ${
        compact ? 'aspect-[2.3/1]' : 'aspect-[16/6.6] stage-car-height'
      } ${className}`}
    >
      {/* Wind Tunnel Animated Streamlines */}
      {mode === 'wind_tunnel' && (
        <svg
          viewBox="0 0 640 280"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const yBase = 52 + idx * 21;
            const curveDip = (aeroBalance - 50) * 0.36;
            const d = `M12,${yBase} C155,${yBase} 195,${yBase - (idx < 3 ? 30 - idx * 8 : 6)} 320,${56 + idx * 17 + (idx === 0 ? curveDip * 0.25 : 0)} C430,${yBase - (idx < 3 ? 14 : 4) + curveDip * 0.4} 500,${yBase + 8} 628,${yBase + (idx < 2 ? curveDip * 0.48 : 0)}`;
            return (
              <path
                key={idx}
                d={d}
                fill="none"
                stroke={idx === 1 || idx === 2 ? 'rgba(186,230,253,0.75)' : 'rgba(226,232,240,0.44)'}
                strokeWidth={idx === 1 || idx === 2 ? 2.4 : 1.5}
                strokeDasharray="24 14"
                className="animate-wind"
                style={{ animationDuration: `${0.64 + idx * 0.08}s` }}
              />
            );
          })}

          <g transform="translate(132, 30)">
            <line
              x1="0"
              y1={96}
              x2="0"
              y2={Math.max(8, 84 - liftPct * 0.72)}
              stroke="#f1f5f9"
              strokeWidth="2.8"
            />
            <polygon
              points={`0,${Math.max(0, 78 - liftPct * 0.72)} -6,${Math.max(12, 90 - liftPct * 0.72)} 6,${Math.max(12, 90 - liftPct * 0.72)}`}
              fill="#f1f5f9"
            />
          </g>

          <g transform="translate(498, 30)">
            <line
              x1="0"
              y1={8}
              x2="0"
              y2={Math.min(104, 24 + downforcePct * 0.76)}
              stroke="#7dd3fc"
              strokeWidth="2.8"
            />
            <polygon
              points={`0,${Math.min(112, 30 + downforcePct * 0.76)} -6,${Math.min(100, 18 + downforcePct * 0.76)} 6,${Math.min(100, 18 + downforcePct * 0.76)}`}
              fill="#7dd3fc"
            />
          </g>
        </svg>
      )}

      {/* 1:1 Image-Locked Stage (EXACT 1376x768 aspect ratio so overlays NEVER drift or float!) */}
      <div
        className="gpu-layer relative z-10 flex h-full max-h-[98%] aspect-[1376/768] max-w-[96%] items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(0, ${rideY}px, 0) scaleX(${(flipView ? -1 : 1) * imgScale * variantScaleX * zoom}) scaleY(${imgScale * variantScaleY * zoom})`,
        }}
      >
        {/* Optional Blueprint Alignment & Stance Measurement Grid */}
        {showGrid && !compact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 rounded-lg border border-sky-400/25"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.16) 1px, transparent 1px)',
              backgroundSize: '8% 12%',
            }}
          >
            <div
              className="absolute inset-x-0 border-b border-dashed border-amber-300/65"
              style={{ top: `${(meta.groundY / 768) * 100}%` }}
            />
            <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-sky-300/55" />
          </div>
        )}
        {/* Underglow Neon Floor Reflection (Multi-Layer Studio Bounce) */}
        {showUnderglow && (
          <>
            <div
              className="pointer-events-none absolute left-[8%] right-[8%] h-[18%] rounded-full blur-2xl"
              style={{
                bottom: `${Math.max(0, shadowBottomPct - 9)}%`,
                background: `radial-gradient(ellipse at center, ${underglowColor}aa 0%, ${underglowColor}44 46%, transparent 74%)`,
                opacity: 0.9,
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-[18%] right-[18%] h-[5%] rounded-full blur-md"
              style={{
                bottom: `${Math.max(0, shadowBottomPct - 2)}%`,
                background: `linear-gradient(90deg, transparent 0%, ${underglowColor} 20%, #ffffff 50%, ${underglowColor} 80%, transparent 100%)`,
                opacity: 0.85,
              }}
              aria-hidden="true"
            />
          </>
        )}

        {/* Dynamic Ray-Traced Paint Bounce Glow on Studio Floor */}
        {!compact && mode === 'normal' && sat >= 14 && !showUnderglow && (
          <div
            className="pointer-events-none absolute left-[10%] right-[10%] h-[14%] rounded-full blur-2xl"
            style={{
              bottom: `${Math.max(1, shadowBottomPct - 6)}%`,
              background: `radial-gradient(ellipse at center, hsla(${hue}, ${Math.min(82, sat)}%, ${Math.max(38, Math.min(60, light))}%, 0.24), transparent 72%)`,
            }}
            aria-hidden="true"
          />
        )}

        {/* Multi-Layer Photographic Ground Ambient Occlusion & Contact Shadow anchored to exact tire GroundY */}
        <div
          className="pointer-events-none absolute left-[7%] right-[7%] h-[7%] rounded-full bg-black/70 blur-xl"
          style={{ bottom: `${Math.max(0, shadowBottomPct - 2.5)}%` }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-[11%] right-[11%] h-[3.2%] rounded-full bg-black/86 blur-[4px]"
          style={{ bottom: `${Math.max(0, shadowBottomPct - 0.8)}%` }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-[15%] right-[15%] h-[1.4%] rounded-full bg-black/92 blur-[1.2px]"
          style={{ bottom: `${Math.max(0, shadowBottomPct - 0.2)}%` }}
          aria-hidden="true"
        />

        {/* Mirror-Gloss Showroom Floor Reflection */}
        {showFloorReflection && carUrl && (
          <img
            src={carUrl}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="car-reflection pointer-events-none absolute inset-0 z-0 h-full w-full object-fill blur-[1px]"
            style={{
              transformOrigin: `50% ${(meta.groundY / 768) * 100}%`,
              transform: `scaleX(${meta.flipX ? -1 : 1}) scaleY(-0.42)`,
              filter: `${paintFilter} brightness(0.75)`,
              opacity: finishId === 'matte' ? 0.2 : finishId === 'chrome' ? 0.56 : 0.38,
            }}
          />
        )}

        {/* Base Vehicle Studio Render + Silhouette-Masked Studio Softbox / Livery / Window Tint */}
        {carUrl ? (
          <div className="relative z-20 h-full w-full overflow-hidden">
            <img
              src={carUrl}
              alt={isMoto ? 'Vista previa de la motocicleta' : 'Vista previa del automóvil'}
              draggable={false}
              className="gpu-layer h-full w-full object-fill drop-shadow-[0_14px_22px_rgba(0,0,0,0.42)] transition-opacity duration-150"
              style={{
                transform: flipTransform,
                filter: paintFilter,
                opacity: isXrayTrans ? 0.56 : isXrayInt ? 0.44 : mode === 'chassis_naked' ? 0.74 : 1,
              }}
            />

            {/* Silhouette-Masked Liveries, Racing Stripes, Carbon Hood & Two-Tone Roof */}
            {showLivery && silhouetteMaskStyle && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={silhouetteMaskStyle}
              >
                {liveryId === 'stripes' && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(108deg, transparent 43%, rgba(248,250,252,0.72) 43.5%, rgba(248,250,252,0.72) 47.5%, transparent 48%, transparent 50%, rgba(248,250,252,0.72) 50.5%, rgba(248,250,252,0.72) 54.5%, transparent 55%)',
                      mixBlendMode: 'overlay',
                      opacity: 0.9,
                    }}
                  />
                )}
                {liveryId === 'side_line' && (
                  <div
                    className="absolute inset-x-[12%] h-[3.2%]"
                    style={{
                      bottom: isMoto ? '38%' : '29%',
                      transform: 'skewX(-18deg)',
                      background:
                        'linear-gradient(90deg, transparent 0%, #f8fafc 12%, #38bdf8 55%, #f8fafc 88%, transparent 100%)',
                      boxShadow: '0 0 8px rgba(255,255,255,0.45)',
                      opacity: 0.84,
                    }}
                  />
                )}
                {liveryId === 'carbon_hood' && (
                  <>
                    {/* Hood/front deck & roof woven carbon */}
                    <div
                      className="absolute inset-x-0 top-[14%] h-[22%]"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(45deg, rgba(10,14,22,0.88) 0px, rgba(10,14,22,0.88) 3px, rgba(44,54,70,0.82) 3px, rgba(44,54,70,0.82) 6px)',
                        clipPath: isMoto
                          ? 'polygon(52% 0%, 88% 12%, 82% 85%, 48% 60%)'
                          : 'polygon(18% 0%, 82% 0%, 92% 95%, 10% 95%)',
                        opacity: 0.62,
                        mixBlendMode: 'multiply',
                      }}
                    />
                    <div
                      className="absolute inset-x-[58%] top-[36%] h-[18%]"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(45deg, rgba(10,14,22,0.9) 0px, rgba(10,14,22,0.9) 3px, rgba(48,58,76,0.82) 3px, rgba(48,58,76,0.82) 6px)',
                        clipPath: 'polygon(0% 10%, 100% 42%, 100% 100%, 8% 100%)',
                        opacity: 0.68,
                        mixBlendMode: 'multiply',
                      }}
                    />
                  </>
                )}
                {liveryId === 'two_tone' && (
                  <div
                    className="absolute inset-x-0 top-0"
                    style={{
                      height: isMoto ? '38%' : '41%',
                      background: 'linear-gradient(180deg, rgba(2,6,23,0.92) 0%, rgba(15,23,42,0.88) 78%, rgba(15,23,42,0) 100%)',
                      mixBlendMode: 'multiply',
                      opacity: 0.9,
                    }}
                  />
                )}
                {liveryId === 'gt_pack' && (
                  <>
                    <div
                      className="absolute inset-x-0 top-[14%] h-[22%]"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(45deg, rgba(10,14,22,0.88) 0px, rgba(10,14,22,0.88) 3px, rgba(48,58,76,0.85) 3px, rgba(48,58,76,0.85) 6px)',
                        opacity: 0.58,
                        mixBlendMode: 'multiply',
                      }}
                    />
                    <div
                      className="absolute inset-x-[12%] h-[2.6%]"
                      style={{
                        bottom: isMoto ? '36%' : '27%',
                        background:
                          'linear-gradient(90deg, transparent 0%, #ef4444 15%, #f59e0b 52%, #ef4444 85%, transparent 100%)',
                        opacity: 0.9,
                      }}
                    />
                    {!isMoto && (
                      <div
                        className="absolute flex items-center justify-center rounded-full border-2 border-slate-900/90 bg-white/90 font-mono text-[clamp(8px,1.7vw,16px)] font-black tracking-tighter text-slate-950 shadow-sm"
                        style={{
                          left: '43%',
                          top: '48%',
                          width: '6.8%',
                          aspectRatio: '1/1',
                        }}
                      >
                        07
                      </div>
                    )}
                  </>
                )}
                {liveryId === 'flames' && (
                  <div
                    className="absolute inset-x-[10%] bottom-[22%] h-[34%]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(239,68,68,0) 0%, #f59e0b 28%, #ef4444 58%, #b91c1c 82%, transparent 100%)',
                      clipPath: 'polygon(12% 100%, 28% 36%, 40% 62%, 56% 18%, 68% 58%, 84% 26%, 96% 100%)',
                      mixBlendMode: 'screen',
                      opacity: 0.85,
                    }}
                  />
                )}
                {liveryId === 'drift_jp' && (
                  <>
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(125deg, transparent 26%, rgba(244,63,94,0.75) 27%, rgba(244,63,94,0.75) 34%, transparent 35%, transparent 39%, rgba(248,250,252,0.8) 40%, rgba(248,250,252,0.8) 43%, transparent 44%)',
                        opacity: 0.82,
                      }}
                    />
                    <div
                      className="absolute inset-x-[18%] h-[3%]"
                      style={{
                        bottom: isMoto ? '42%' : '32%',
                        background: 'linear-gradient(90deg, transparent, #f43f5e 20%, #f8fafc 55%, #0ea5e9 85%, transparent)',
                        opacity: 0.88,
                      }}
                    />
                  </>
                )}
                {liveryId === 'gold_royal' && (
                  <>
                    <div
                      className="absolute inset-x-[8%] h-[2.4%]"
                      style={{
                        bottom: isMoto ? '40%' : '31%',
                        background: 'linear-gradient(90deg, transparent 0%, #facc15 18%, #fef08a 50%, #d97706 82%, transparent 100%)',
                        opacity: 0.92,
                      }}
                    />
                    <div
                      className="absolute inset-x-[8%] h-[1.2%]"
                      style={{
                        bottom: isMoto ? '36%' : '27%',
                        background: 'linear-gradient(90deg, transparent 0%, #eab308 25%, #f59e0b 75%, transparent 100%)',
                        opacity: 0.85,
                      }}
                    />
                  </>
                )}
                {liveryId === 'camo_urban' && (
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(35deg, rgba(15,23,42,0.52) 0px, rgba(15,23,42,0.52) 18px, rgba(100,116,139,0.42) 18px, rgba(100,116,139,0.42) 34px, rgba(226,232,240,0.34) 34px, rgba(226,232,240,0.34) 48px)',
                      mixBlendMode: 'overlay',
                      opacity: 0.78,
                    }}
                  />
                )}
                {liveryId === 'cyber_neon' && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(112deg, rgba(6,182,212,0.36) 0%, rgba(168,85,247,0.4) 50%, rgba(236,72,153,0.42) 100%)',
                      mixBlendMode: 'screen',
                      opacity: 0.85,
                    }}
                  />
                )}
                {liveryId === 'rally_tri' && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(120deg, transparent 34%, rgba(37,99,235,0.82) 34.5%, rgba(37,99,235,0.82) 41%, rgba(248,250,252,0.88) 41.5%, rgba(248,250,252,0.88) 47%, rgba(239,68,68,0.84) 47.5%, rgba(239,68,68,0.84) 54%, transparent 54.5%)',
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
            )}

            {/* Pixel-Accurate Upper-Cabin Window Glass Tint Overlay */}
            {windowMaskUrl && windowTintOpacity > 0 && mode !== 'body_only' && mode !== 'chassis_naked' && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    WebkitMaskImage: `url(${windowMaskUrl})`,
                    maskImage: `url(${windowMaskUrl})`,
                    WebkitMaskSize: '100% 100%',
                    maskSize: '100% 100%',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    transform: flipTransform,
                    backgroundColor: windowTintColor || '#0f172a',
                    opacity: Math.min(0.95, windowTintOpacity / 100),
                    mixBlendMode: isNeutralDarkTint ? 'multiply' : 'color',
                  }}
                />
                {!isNeutralDarkTint && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      WebkitMaskImage: `url(${windowMaskUrl})`,
                      maskImage: `url(${windowMaskUrl})`,
                      WebkitMaskSize: '100% 100%',
                      maskSize: '100% 100%',
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      transform: flipTransform,
                      background: `linear-gradient(155deg, #ffffff 0%, ${windowTintColor} 38%, ${windowTintColor} 100%)`,
                      opacity: Math.min(0.62, (windowTintOpacity / 100) * 0.62),
                      mixBlendMode: 'overlay',
                    }}
                  />
                )}
              </>
            )}

            {/* Overhead Studio Softbox Specular Sheen & Rim Depth (strictly masked to car silhouette!) */}
            {!compact && mode === 'normal' && silhouetteMaskStyle && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  ...silhouetteMaskStyle,
                  background:
                    finishId === 'matte'
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, transparent 32%, transparent 72%, rgba(0,0,0,0.22) 100%)'
                      : 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(224,242,254,0.12) 22%, transparent 48%, rgba(255,255,255,0.08) 54%, transparent 64%, rgba(0,0,0,0.26) 100%)',
                  mixBlendMode: 'soft-light',
                }}
              />
            )}

            {/* Subtle Specular Clearcoat Sweep */}
            {!compact && mode === 'normal' && finishId !== 'matte' && silhouetteMaskStyle && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={silhouetteMaskStyle}
              >
                <div
                  className={`animate-clearcoat absolute inset-y-[10%] left-0 ${
                    finishId === 'pearl'
                      ? 'w-28 bg-gradient-to-r from-transparent via-fuchsia-200/32 to-cyan-200/32'
                      : finishId === 'chrome'
                        ? 'w-24 bg-gradient-to-r from-transparent via-white/55 to-transparent'
                        : 'w-20 bg-gradient-to-r from-transparent via-white/28 to-transparent'
                  }`}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="h-[68%] w-[78%] animate-pulse rounded-xl bg-slate-800/35" />
        )}

        {/* 1:1 Pixel-Locked SVG Layer (viewBox matches exact 1376x768 image!) */}
        <svg
          viewBox="0 0 1376 768"
          className="pointer-events-none absolute inset-0 z-[25] h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="beamFade" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={headlightColor} stopOpacity="0.62" />
              <stop offset="40%" stopColor={headlightColor} stopOpacity="0.18" />
              <stop offset="100%" stopColor={headlightColor} stopOpacity="0" />
            </linearGradient>
            <radialGradient id="headlightCore">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="42%" stopColor={headlightColor} stopOpacity="0.62" />
              <stop offset="100%" stopColor={headlightColor} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="exhaustShimmer">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="45%" stopColor={exhaustColor} stopOpacity="0.48" />
              <stop offset="100%" stopColor={exhaustColor} stopOpacity="0" />
            </radialGradient>
            <pattern id="carbonWeave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="#131a26" />
              <rect width="3" height="3" fill="#1f2a3c" />
              <rect x="3" y="3" width="3" height="3" fill="#0d131d" />
            </pattern>
            <linearGradient id="carbonAirfoil" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
              <stop offset="22%" stopColor="#1e293b" stopOpacity="0.98" />
              <stop offset="70%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="aluStrut" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="48%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="steelPillar" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="45%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="contactAO" x="-30%" y="-40%" width="160%" height="180%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          {/* Realistic sculpted cutaway automotive seats & cockpit (cars & motos!) */}
          {isXrayInt && (
            <InteriorCockpitSvg
              isMoto={isMoto}
              seats={seats}
              interiorMaterialId={interiorMaterialId}
              rearWheelX={meta.rearWheel[0]}
              frontWheelX={meta.frontWheel[0]}
              groundY={meta.groundY}
            />
          )}

          {/* Soft Volumetric Headlight Beam Cone */}
          {showLightBeam && (
            <g>
              <polygon
                points={`${meta.headlight[0]},${meta.headlight[1] - 10} 1520,${meta.headlight[1] - (nightMode ? 128 : 96)} 1520,${meta.headlight[1] + (nightMode ? 114 : 84)} ${meta.headlight[0]},${meta.headlight[1] + 10}`}
                fill="url(#beamFade)"
                filter="url(#softGlow)"
                opacity={nightMode ? 0.96 : headlightsId === 'laser' ? 0.92 : 0.68}
              />
              <circle cx={meta.headlight[0]} cy={meta.headlight[1]} r={nightMode ? 36 : 26} fill="url(#headlightCore)" />
              {nightMode && (
                <ellipse
                  cx={meta.headlight[0] + 140}
                  cy={meta.groundY - 4}
                  rx="170"
                  ry="20"
                  fill={headlightColor}
                  opacity="0.22"
                  filter="url(#softGlow)"
                />
              )}
            </g>
          )}

          {/* Soft Titanium Exhaust Thermal Glow & Turbo Backfire Flame */}
          {(showExhaustAccent || showTurboVisuals || turboBurst) && (
            <g transform={`translate(${meta.exhaust[0]}, ${meta.exhaust[1]})`}>
              {(showTurboVisuals || turboBurst) && (
                <g className={turboBurst ? '' : 'animate-pulse'}>
                  {(() => {
                    const p = Math.max(turboBurst ? 1.48 : 0, turboFlamePower);
                    const isBlue = turboBurst || turboKitId === 'antilag_wrc' || turboKitId === 'quad_turbo';
                    return (
                      <>
                        <ellipse
                          cx={-26 * p}
                          cy="0"
                          rx={58 * p}
                          ry={22 * p}
                          fill={isBlue ? '#38bdf8' : '#fb923c'}
                          opacity={turboBurst ? 0.72 : 0.46}
                          filter="url(#softGlow)"
                        />
                        <path
                          d={`M 2,-7 Q ${-36 * p},-15 ${-74 * p},0 Q ${-36 * p},15 2,7 Z`}
                          fill={isBlue ? '#3b82f6' : '#f97316'}
                          opacity="0.92"
                        />
                        <path
                          d={`M 2,-3.5 Q ${-24 * p},-8 ${-48 * p},0 Q ${-24 * p},8 2,3.5 Z`}
                          fill="#fef08a"
                          opacity="0.98"
                        />
                        <circle cx="-6" cy="0" r={8 * p} fill="#ffffff" opacity="0.98" />
                      </>
                    );
                  })()}
                </g>
              )}
              {showExhaustAccent && (
                <>
                  <ellipse cx="-6" cy="0" rx="34" ry="15" fill="url(#exhaustShimmer)" filter="url(#softGlow)" />
                  <circle cx="-10" cy="0" r="5" fill="#ffffff" opacity="0.82" />
                </>
              )}
            </g>
          )}

          {/* Front Intercooler Metallic Shimmer when Turbo Kit is Equipped (cars only) */}
          {showTurboVisuals && !isMoto && (
            <g transform={`translate(${meta.headlight[0] - 18}, ${meta.groundY - 46})`}>
              <rect x="-26" y="-12" width="38" height="18" rx="3" fill="#cbd5e1" opacity="0.42" stroke="#f8fafc" strokeWidth="1.5" />
              <line x1="-22" y1="-6" x2="8" y2="-6" stroke="#334155" strokeWidth="1.5" opacity="0.55" />
              <line x1="-22" y1="0" x2="8" y2="0" stroke="#334155" strokeWidth="1.5" opacity="0.55" />
              <ellipse cx="-6" cy="-3" rx="22" ry="11" fill="#e0f2fe" opacity="0.22" filter="url(#softGlow)" />
            </g>
          )}

          {/* Photorealistic Slotted/Drilled Brake Rotors, Sculpted Multi-Piston Calipers, Heat Glow & Rim Color Tints */}
          {!compact &&
            (
              [
                { pos: meta.rearWheel, cal: rearCal, rotor: rearRotor, mm: rearDiscMm, side: 1 },
                { pos: meta.frontWheel, cal: frontCal, rotor: frontRotor, mm: frontDiscMm, side: -1 },
              ] as const
            ).map(({ pos, cal, rotor, mm, side }, idx) => {
              const showDisc = Boolean(cal) || brakeGlow || mode === 'chassis_naked';
              if (!showDisc && !showRimOverlay && !showRimTint) return null;
              const discR = Math.min(pos[2] * 0.56, 22 + (mm - 190) * 0.13);
              const calW = Math.max(16, pos[2] * 0.22);
              return (
                <g key={idx} transform={`translate(${pos[0]}, ${pos[1]})`}>
                  {showRimTint && (
                    <circle
                      cx="0"
                      cy="0"
                      r={pos[2] * 0.62}
                      fill={rimTintObj.color}
                      opacity={isDarkRimTint ? 0.62 : 0.46}
                      style={{ mixBlendMode: isDarkRimTint ? 'multiply' : 'color' }}
                    />
                  )}
                  {showRimOverlay && (
                    <circle
                      cx="0"
                      cy="0"
                      r={pos[2] * 0.64}
                      fill="none"
                      stroke={showRimTint ? rimTintObj.color : rimRingColor}
                      strokeWidth={rimStyleId === 'aero' ? 8 : 5}
                      strokeDasharray={rimStyleId === 'multispoke' ? '10 10' : rimStyleId === 'forged' ? '26 12' : undefined}
                      opacity={0.78}
                    />
                  )}
                  {showDisc && (
                    <g>
                      {/* Red-hot glowing carbon brake heat aura during brake test */}
                      {brakeGlow && (
                        <circle
                          cx="0"
                          cy="0"
                          r={discR * 1.18}
                          fill="none"
                          stroke="#fb923c"
                          strokeWidth="12"
                          opacity="0.72"
                          filter="url(#softGlow)"
                        />
                      )}
                      {/* Metallic or Carbon-Ceramic Brake Rotor Face */}
                      <circle
                        cx="0"
                        cy="0"
                        r={discR}
                        fill="none"
                        stroke={brakeGlow ? '#f97316' : rotor.stroke}
                        strokeWidth={Math.max(8, discR * 0.34)}
                        opacity={brakeGlow ? 0.94 : mode === 'chassis_naked' ? 0.9 : rotor.isCarbon ? 0.72 : 0.54}
                      />
                      {/* Inner Machined Rotor Edge Ring */}
                      <circle
                        cx="0"
                        cy="0"
                        r={discR}
                        fill="none"
                        stroke={brakeGlow ? '#fef08a' : rotor.rim}
                        strokeWidth="1.8"
                        strokeDasharray={rotor.isDrilled ? '5 7' : undefined}
                        opacity={brakeGlow ? 0.96 : 0.66}
                      />
                      {/* Cross-drilled / slotted cooling groove ring */}
                      {rotor.isDrilled && (
                        <circle
                          cx="0"
                          cy="0"
                          r={discR * 0.92}
                          fill="none"
                          stroke={brakeGlow ? '#7c2d12' : '#0f172a'}
                          strokeWidth="2.4"
                          strokeDasharray="2 9"
                          opacity={0.8}
                        />
                      )}
                    </g>
                  )}
                  {cal && (
                    <g>
                      {/* Sculpted Brembo-style monoblock multi-piston caliper */}
                      <path
                        d={
                          side === 1
                            ? `M ${discR - calW * 0.35},${-discR * 0.52} Q ${discR + calW * 0.5},${-discR * 0.25} ${discR + calW * 0.52},0 Q ${discR + calW * 0.5},${discR * 0.28} ${discR - calW * 0.35},${discR * 0.54} L ${discR - calW * 0.55},${discR * 0.4} L ${discR - calW * 0.55},${-discR * 0.38} Z`
                            : `M ${-discR + calW * 0.35},${-discR * 0.52} Q ${-discR - calW * 0.5},${-discR * 0.25} ${-discR - calW * 0.52},0 Q ${-discR - calW * 0.5},${discR * 0.28} ${-discR + calW * 0.35},${discR * 0.54} L ${-discR + calW * 0.55},${discR * 0.4} L ${-discR + calW * 0.55},${-discR * 0.38} Z`
                        }
                        fill={cal.fill}
                        stroke="#0f172a"
                        strokeWidth="2"
                        opacity={0.96}
                      />
                      {/* Glossy specular clearcoat ridge on caliper */}
                      <line
                        x1={side * (discR + calW * 0.05)}
                        y1={-discR * 0.32}
                        x2={side * (discR + calW * 0.05)}
                        y2={discR * 0.32}
                        stroke="rgba(255,255,255,0.55)"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      {/* Piston cap detail dots */}
                      {[0, 1, 2].map((pIdx) => (
                        <circle
                          key={pIdx}
                          cx={side * (discR - calW * 0.12)}
                          cy={(pIdx - 1) * (discR * 0.24)}
                          r="2.2"
                          fill="#0f172a"
                          opacity="0.7"
                        />
                      ))}
                    </g>
                  )}
                </g>
              );
            })}

          {/* Photorealistic 1:1 Anchored Carbon-Fiber Rear Spoiler / Alerón (ONLY for vehicles WITHOUT a built-in wing!) */}
          {showCustomSpoiler && (
            <g
              opacity={isXrayInt ? 0.5 : 1}
              transform={`translate(${wx}, ${wy}) rotate(${wAngle}) scale(${wScale})`}
            >
              {meta.spoilerStyle === 'deck_gt' && (
                <g>
                  {/* Contact ambient occlusion shadow cast on trunk deck */}
                  <ellipse cx="14" cy="3" rx="46" ry="7" fill="rgba(0,0,0,0.62)" filter="url(#contactAO)" />
                  {/* CNC-machined footplates bolted directly onto trunk deck */}
                  <path d="M-12,3 L8,3 L6,-4 L-10,-4 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  <path d="M22,3 L42,3 L40,-4 L24,-4 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  {/* Dual sculpted swan-neck aluminum uprights */}
                  <path d="M-4,-3 C-10,-28 -18,-48 -6,-62 L8,-60 C0,-46 6,-26 4,-3 Z" fill="url(#aluStrut)" stroke="#0f172a" strokeWidth="1.2" />
                  <path d="M26,-3 C20,-28 12,-48 24,-62 L38,-60 C30,-46 36,-26 34,-3 Z" fill="url(#aluStrut)" stroke="#0f172a" strokeWidth="1.2" />
                  {/* Secondary lower flap shadow lip */}
                  <path d="M-54,-50 L62,-68 L64,-60 L-50,-42 Z" fill="rgba(0,0,0,0.42)" />
                  {/* Woven-carbon aerodynamic mainplane airfoil */}
                  <path d="M-58,-54 C-20,-62 24,-68 68,-74 L70,-58 C24,-51 -20,-45 -56,-39 Z" fill="url(#carbonWeave)" stroke="#334155" strokeWidth="1.2" />
                  <path d="M-58,-54 C-20,-62 24,-68 68,-74 L70,-58 C24,-51 -20,-45 -56,-39 Z" fill="url(#carbonAirfoil)" opacity="0.58" />
                  {/* Realistic clearcoat specular top highlight */}
                  <path d="M-55,-52 C-18,-60 24,-66 66,-72" fill="none" stroke="rgba(255,255,255,0.62)" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Sculpted beveled carbon endplate */}
                  <path d="M-66,-68 L-30,-64 C-26,-63 -24,-58 -25,-52 L-30,-30 C-31,-26 -35,-24 -40,-25 L-64,-29 C-68,-30 -70,-34 -69,-39 Z" fill="url(#carbonWeave)" stroke="#64748b" strokeWidth="1.4" />
                  <path d="M-64,-65 L-32,-61" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />
                  {/* Subtle titanium rivets */}
                  <circle cx="-46" cy="-54" r="1.8" fill="#cbd5e1" />
                  <circle cx="-54" cy="-37" r="1.8" fill="#cbd5e1" />
                </g>
              )}

              {meta.spoilerStyle === 'roof_lip' && (
                <g>
                  <ellipse cx="-16" cy="5" rx="48" ry="6" fill="rgba(0,0,0,0.6)" filter="url(#contactAO)" />
                  <path d="M-64,-8 L22,0 L18,14 C-12,11 -42,8 -68,3 Z" fill="url(#carbonWeave)" stroke="#475569" strokeWidth="1.4" />
                  <path d="M-64,-8 L22,0 L18,14 C-12,11 -42,8 -68,3 Z" fill="url(#carbonAirfoil)" opacity="0.52" />
                  <path d="M-62,-6 L20,2" stroke="rgba(255,255,255,0.58)" strokeWidth="2" strokeLinecap="round" />
                </g>
              )}

              {meta.spoilerStyle === 'bed_wing' && (
                <g>
                  <ellipse cx="14" cy="4" rx="42" ry="6" fill="rgba(0,0,0,0.62)" filter="url(#contactAO)" />
                  <path d="M-4,4 L10,4 L6,-22 L-8,-22 Z" fill="url(#aluStrut)" stroke="#0f172a" strokeWidth="1.2" />
                  <path d="M22,4 L36,4 L32,-22 L18,-22 Z" fill="url(#aluStrut)" stroke="#0f172a" strokeWidth="1.2" />
                  <path d="M-38,-22 L66,-34 L70,-20 L-34,-8 Z" fill="url(#carbonWeave)" stroke="#475569" strokeWidth="1.3" />
                  <path d="M-38,-22 L66,-34 L70,-20 L-34,-8 Z" fill="url(#carbonAirfoil)" opacity="0.56" />
                  <path d="M-35,-20 L64,-32" stroke="rgba(255,255,255,0.58)" strokeWidth="2" strokeLinecap="round" />
                  <path d="M-42,-32 L-16,-28 L-14,-4 L-40,-8 Z" fill="url(#carbonWeave)" stroke="#64748b" strokeWidth="1.2" />
                </g>
              )}

              {meta.spoilerStyle === 'moto_tail' && (
                <g>
                  <ellipse cx="6" cy="4" rx="28" ry="5" fill="rgba(0,0,0,0.55)" filter="url(#contactAO)" />
                  <path d="M-2,4 L8,-26 L18,-24 L8,4 Z" fill="url(#aluStrut)" stroke="#0f172a" strokeWidth="1.2" />
                  <path d="M-44,-22 C-12,-28 20,-34 44,-38 L46,-26 C20,-22 -12,-16 -42,-10 Z" fill="url(#carbonWeave)" stroke="#475569" strokeWidth="1.3" />
                  <path d="M-44,-22 C-12,-28 20,-34 44,-38 L46,-26 C20,-22 -12,-16 -42,-10 Z" fill="url(#carbonAirfoil)" opacity="0.56" />
                  <path d="M-42,-20 C-12,-26 20,-32 42,-36" stroke="rgba(255,255,255,0.58)" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M-48,-32 L-26,-28 L-24,-8 L-46,-12 Z" fill="url(#carbonWeave)" stroke="#64748b" strokeWidth="1.2" />
                </g>
              )}
            </g>
          )}

          {/* Car Door Opening Style Blueprint Arcs (NEVER shown on motorcycles) */}
          {!isMoto && showDoorOverlay && doorStyleId !== 'standard' && (
            <g>
              {doorStyleId === 'scissor' && (
                <g>
                  <path d="M590,486 L628,224 L808,278 L770,500 Z" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="4" strokeDasharray="14 9" />
                  <path d="M756,478 A185,185 0 0 0 782,284" fill="none" stroke="#7dd3fc" strokeWidth="4" />
                  <polygon points="782,274 768,298 796,298" fill="#7dd3fc" />
                  <circle cx="800" cy="438" r="9" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
                </g>
              )}
              {doorStyleId === 'butterfly' && (
                <g>
                  <path d="M572,466 L676,202 L842,290 L752,494 Z" fill="rgba(168,85,247,0.15)" stroke="#c084fc" strokeWidth="4" strokeDasharray="14 9" />
                  <path d="M736,466 Q784,348 840,296" fill="none" stroke="#d8b4fe" strokeWidth="4" />
                  <polygon points="846,288 822,292 836,312" fill="#d8b4fe" />
                  <circle cx="786" cy="408" r="9" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
                </g>
              )}
              {doorStyleId === 'gullwing' && (
                <g>
                  <path d="M590,300 L796,300 L852,126 L640,126 Z" fill="rgba(52,211,153,0.15)" stroke="#34d399" strokeWidth="4" strokeDasharray="14 9" />
                  <path d="M700,478 A170,170 0 0 1 752,140" fill="none" stroke="#6ee7b7" strokeWidth="4" />
                  <polygon points="762,130 738,144 754,158" fill="#6ee7b7" />
                  <circle cx="692" cy="300" r="9" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
                </g>
              )}
              {doorStyleId === 'suicide' && (
                <g>
                  <path d="M538,318 L718,318 L692,512 L520,512 Z" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" strokeWidth="4" strokeDasharray="14 9" />
                  <path d="M714,436 Q636,524 558,448" fill="none" stroke="#fde68a" strokeWidth="4" />
                  <polygon points="550,440 572,444 562,462" fill="#fde68a" />
                  <circle cx="534" cy="412" r="9" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
                </g>
              )}
            </g>
          )}

          {/* Brushed-Steel Precision Hydraulic Workshop Stands (cars only) */}
          {showJackStands && (
            <g>
              {[meta.rearWheel[0] + 120, meta.frontWheel[0] - 120].map((jx) => (
                <g key={jx} transform={`translate(${jx}, ${meta.groundY - 126})`}>
                  <rect x="-8" y="-16" width="16" height="54" fill="url(#steelPillar)" rx="2" />
                  <rect x="-26" y="-20" width="52" height="10" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                  <path
                    d="M-40,122 L-16,18 L16,18 L40,122 L20,122 L8,58 L-8,58 L-20,122 Z"
                    fill="url(#steelPillar)"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                  />
                  <rect x="-48" y="116" width="96" height="12" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                </g>
              ))}
            </g>
          )}
        </svg>

        {/* Engine & Drivetrain X-Ray */}
        {isXrayTrans && engineUrl && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <img
              src={engineUrl}
              alt=""
              draggable={false}
              className="w-[26%] translate-x-[48%] translate-y-[4%] opacity-90 drop-shadow-[0_0_18px_rgba(125,211,252,0.65)]"
            />
            {!isMoto && (
              <div className="absolute top-[60%] left-[29%] h-1.5 w-[28%] rounded bg-sky-300/80 shadow-[0_0_12px_rgba(125,211,252,0.85)]" />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const CarVisualizer = React.memo(CarVisualizerInner);
