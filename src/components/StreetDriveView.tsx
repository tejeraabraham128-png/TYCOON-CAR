import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
  Volume2,
  VolumeX,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { LIVERY_OPTIONS, RIM_TINT_OPTIONS, UNDERGLOW_PRESETS } from '../carGame/catalog';
import { CAR_MODEL_VARIANTS } from '../carGame/models100';
import { findAnyVariant, MOTO_MODEL_VARIANTS } from '../carGame/motos100';
import { createDefaultDraft } from '../carGame/physics';
import { StreetAudio } from '../carGame/streetAudio';
import { buildCity, COAST_X, DISTRICT_LABELS, WORLD_SIZE, type CityData } from '../carGame/streetCity';
import {
  createStreetWorldState,
  getStreetSnapshot,
  loadStreetRecords,
  respawnOnNearestRoad,
  saveStreetRecords,
  stepStreetWorld,
  type CameraZoom,
  type InputState,
  type StreetRecords,
  type StreetSnapshot,
  type StreetVehicleConfig,
  type StreetWorldState,
  type TimeOfDay,
} from '../carGame/streetEngine';
import { Street3DRenderer, type CameraMode3D } from '../carGame/street3dRenderer';
import { StreetRenderer } from '../carGame/streetRenderer';
import type { CarDraft, CompanyState, EngineLayout, LaunchedCar } from '../carGame/types';
import { CarVisualizer } from './CarVisualizer';

const CAMERA_3D_LABELS: Record<CameraMode3D, string> = {
  chase: 'Trasera',
  close: 'Cercana',
  hood: 'Capó',
  elevated: 'Elevada',
};

const TUNE_POWER_STAGES = [
  { id: 'stock', label: 'Stock', mult: 1.0, spdMult: 1.0 },
  { id: 'sport', label: 'Sport', mult: 1.25, spdMult: 1.1 },
  { id: 'stage2', label: 'Stage 2', mult: 1.55, spdMult: 1.22 },
  { id: 'extreme', label: 'Extreme', mult: 1.9, spdMult: 1.35 },
] as const;

const TUNE_SUSPENSIONS = [
  { id: 'stock', label: 'Calle', handling: 74, stanceId: 'stock' },
  { id: 'sport', label: 'Sport', handling: 88, stanceId: 'sport_low' },
  { id: 'drift', label: 'Drift', handling: 64, stanceId: 'slammed' },
  { id: 'track', label: 'Circuito', handling: 98, stanceId: 'slammed' },
] as const;

const TUNE_FINISHES = [
  { id: 'metallic', label: 'Metálico' },
  { id: 'matte', label: 'Mate' },
  { id: 'pearl', label: 'Perla' },
] as const;

interface StreetDriveViewProps {
  company: CompanyState;
  initialCarId?: string | null;
  onExit: () => void;
  onClickSound: () => void;
}

const BUILTIN_SPOILER_KEYS = new Set(['wedge_v12', 'italian_mid', 'hyper_oval', 'gt_rear', 'mega_track', 'race']);

function findEngineLayout(company: CompanyState, engineId: string): EngineLayout {
  return company.engines.find((e) => e.id === engineId)?.layout ?? 'V8';
}

function buildShowcaseVehicles(company: CompanyState): StreetVehicleConfig[] {
  const baseDraft = createDefaultDraft(company);

  const pickCar = (match: RegExp, fallbackIdx: number) =>
    CAR_MODEL_VARIANTS.find((v) => match.test(`${v.brand} ${v.model}`)) ?? CAR_MODEL_VARIANTS[fallbackIdx] ?? CAR_MODEL_VARIANTS[0];

  const sedanVar = pickCar(/Civic|Corolla|Golf|Camry/i, 0);
  const muscleVar = pickCar(/Mustang|Camaro|Charger/i, 12);
  const hyperVar = pickCar(/Chiron|Agera|Valkyrie|Jesko|Revuelto/i, 30);
  const motoVar = MOTO_MODEL_VARIANTS[0];

  const mkConfig = (
    id: string,
    name: string,
    variant: typeof sedanVar,
    overrides: Partial<CarDraft>,
    specOverrides: Partial<StreetVehicleConfig['specs']>,
    engineLayout: EngineLayout,
    engineName: string
  ): StreetVehicleConfig => {
    const draft: CarDraft = {
      ...baseDraft,
      name,
      bodyId: variant.bodyId,
      modelVariantId: variant.id,
      vehicleType: variant.renderKey.startsWith('moto_') ? 'moto' : 'car',
      ...overrides,
    };
    return {
      id,
      name,
      draft,
      engineLayout,
      engineName,
      renderKey: variant.renderKey,
      hasBuiltInSpoiler: BUILTIN_SPOILER_KEYS.has(variant.renderKey),
      specs: {
        powerHp: 220,
        torqueNm: 280,
        engineVolumeL: 2.0,
        bodyCapacityL: 4.0,
        fuelConsumption: 7.4,
        reliability: 88,
        emissions: 145,
        repairCost: 650,
        weightKg: 1320,
        maxRpm: 6800,
        zeroToHundred: 7.4,
        topSpeedKmh: 215,
        safety: 78,
        handling: 74,
        offroad: 25,
        comfort: 72,
        prestige: 52,
        appeal: 70,
        techScore: 68,
        productionCost: 18500,
        toolingCost: 240000,
        brakeEfficiency: 88,
        brakeWarning: null,
        braking100To0M: 36,
        tractionLossPct: 4,
        engineFits: true,
        overallScore: 76,
        ...specOverrides,
      },
    };
  };

  return [
    mkConfig(
      'bench_hyper',
      `${hyperVar.brand} ${hyperVar.model}`,
      hyperVar,
      {
        paintHue: 214,
        paintSat: 78,
        paintLight: 36,
        paintFinishId: 'metallic',
        drivetrainId: 'awd',
        gears: 7,
        hasSpoiler: true,
        liveryId: 'stripes',
      },
      {
        powerHp: 1280,
        torqueNm: 1180,
        weightKg: 1480,
        maxRpm: 8800,
        zeroToHundred: 2.4,
        topSpeedKmh: 425,
        handling: 96,
        braking100To0M: 29,
      },
      'V12',
      'V12 Twin-Turbo 6.5L'
    ),
    mkConfig(
      'bench_muscle',
      `${muscleVar.brand} ${muscleVar.model}`,
      muscleVar,
      {
        paintHue: 6,
        paintSat: 76,
        paintLight: 38,
        paintFinishId: 'metallic',
        drivetrainId: 'rwd',
        gears: 6,
        hasSpoiler: false,
      },
      {
        powerHp: 520,
        torqueNm: 610,
        weightKg: 1620,
        maxRpm: 6900,
        zeroToHundred: 3.9,
        topSpeedKmh: 288,
        handling: 76,
        braking100To0M: 34,
      },
      'V8',
      'V8 Atmosférico 5.2L'
    ),
    mkConfig(
      'bench_daily',
      `${sedanVar.brand} ${sedanVar.model}`,
      sedanVar,
      {
        paintHue: 204,
        paintSat: 14,
        paintLight: 72,
        paintFinishId: 'metallic',
        drivetrainId: 'fwd',
        gears: 6,
        hasSpoiler: false,
      },
      {
        powerHp: 158,
        torqueNm: 220,
        weightKg: 1280,
        maxRpm: 6500,
        zeroToHundred: 8.6,
        topSpeedKmh: 204,
        handling: 72,
        braking100To0M: 38,
      },
      'I4',
      'I4 Turbo 1.5L'
    ),
    mkConfig(
      'bench_moto',
      `${motoVar.brand} ${motoVar.model}`,
      motoVar,
      {
        paintHue: 4,
        paintSat: 84,
        paintLight: 42,
        paintFinishId: 'metallic',
        drivetrainId: 'rwd',
        gears: 6,
      },
      {
        powerHp: 218,
        torqueNm: 112,
        weightKg: 196,
        maxRpm: 14500,
        zeroToHundred: 2.8,
        topSpeedKmh: 312,
        handling: 95,
        braking100To0M: 31,
      },
      'V10',
      'V4 Desmodrómico 1.0L'
    ),
  ];
}

function launchedToConfig(car: LaunchedCar, company: CompanyState): StreetVehicleConfig {
  const vType = car.draft.vehicleType ?? 'car';
  const variant = findAnyVariant(car.draft.modelVariantId, vType);
  return {
    id: car.id,
    name: car.draft.name,
    draft: car.draft,
    specs: car.specs,
    engineLayout: findEngineLayout(company, car.draft.engineId),
    engineName: car.engineName,
    renderKey: variant.renderKey,
    hasBuiltInSpoiler: BUILTIN_SPOILER_KEYS.has(variant.renderKey),
  };
}

export const StreetDriveView: React.FC<StreetDriveViewProps> = ({
  company,
  initialCarId,
  onExit,
  onClickSound,
}) => {
  const cityRef = useRef<CityData | null>(null);
  if (!cityRef.current) cityRef.current = buildCity();

  const userConfigs = useMemo(
    () => company.cars.map((c) => launchedToConfig(c, company)),
    [company]
  );
  const benchConfigs = useMemo(() => buildShowcaseVehicles(company), [company]);
  const allVehicles = useMemo(() => [...userConfigs, ...benchConfigs], [userConfigs, benchConfigs]);

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialCarId && allVehicles.some((v) => v.id === initialCarId)) return initialCarId;
    return userConfigs[0]?.id ?? benchConfigs[0]?.id ?? '';
  });
  const [phase, setPhase] = useState<'picker' | 'driving'>(() =>
    initialCarId ? 'driving' : 'picker'
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [cameraMode3d, setCameraMode3d] = useState<CameraMode3D>('chase');
  const [cameraZoom, setCameraZoom] = useState<CameraZoom>('medium');
  const [audioMuted, setAudioMuted] = useState<boolean>(company.muted);
  const [webglFallbackNotice, setWebglFallbackNotice] = useState<boolean>(false);
  const [showTouch, setShowTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  });
  const [records, setRecords] = useState<StreetRecords>(() => loadStreetRecords());
  const [snap, setSnap] = useState<StreetSnapshot>(() => ({
    speedKmh: 0,
    rpm: 950,
    maxRpm: 6800,
    gear: 1,
    totalGears: 6,
    district: 'avenida',
    tripKm: 0,
    peakSpeedKmh: 0,
    lastZeroToHundred: null,
    accelRunning: false,
    accelElapsed: 0,
    slip: 0,
    onOffroad: false,
    boostCharge: 100,
    boosting: false,
    tireTempC: 32,
    brakeTempC: 32,
    engineTempC: 72,
    banner: null,
  }));
  const [showTune, setShowTune] = useState<boolean>(false);
  const [tunePowerStage, setTunePowerStage] = useState<string>('stock');
  const [tuneSusp, setTuneSusp] = useState<string>('stock');

  const selectedCar = useMemo(
    () => allVehicles.find((v) => v.id === selectedId) ?? allVehicles[0],
    [allVehicles, selectedId]
  );
  const [tunedCar, setTunedCar] = useState<StreetVehicleConfig>(() => selectedCar);
  const activeCarRef = useRef<StreetVehicleConfig>(selectedCar);
  const baseCarRef = useRef<StreetVehicleConfig>(selectedCar);

  useEffect(() => {
    baseCarRef.current = selectedCar;
    activeCarRef.current = selectedCar;
    setTunedCar(selectedCar);
    setTunePowerStage('stock');
    setTuneSusp('stock');
  }, [selectedCar]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const threeMountRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<StreetWorldState | null>(null);
  const rendererRef = useRef<StreetRenderer | null>(null);
  const renderer3dRef = useRef<Street3DRenderer | null>(null);
  const audioRef = useRef<StreetAudio | null>(null);
  const inputRef = useRef<InputState>({
    throttle: false,
    brake: false,
    left: false,
    right: false,
    handbrake: false,
    boost: false,
  });
  const recordsRef = useRef<StreetRecords>(records);
  const timeRef = useRef<TimeOfDay>(timeOfDay);
  const zoomRef = useRef<CameraZoom>(cameraZoom);
  const viewModeRef = useRef<'3d' | '2d'>(viewMode);
  const cam3dRef = useRef<CameraMode3D>(cameraMode3d);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);
  useEffect(() => {
    timeRef.current = timeOfDay;
    renderer3dRef.current?.applyTimeOfDay(timeOfDay);
  }, [timeOfDay]);
  useEffect(() => {
    zoomRef.current = cameraZoom;
  }, [cameraZoom]);
  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);
  useEffect(() => {
    cam3dRef.current = cameraMode3d;
  }, [cameraMode3d]);
  useEffect(() => {
    audioRef.current?.setMuted(audioMuted);
  }, [audioMuted]);

  const handleNewRecord = useCallback((next: StreetRecords) => {
    recordsRef.current = next;
    setRecords(next);
    saveStreetRecords(next);
  }, []);

  // Mount & cleanly dispose 3D WebGL renderer without resetting physics world on 2D/3D toggle
  useEffect(() => {
    if (phase !== 'driving' || viewMode !== '3d' || !selectedCar || !cityRef.current) return;
    const mountEl = threeMountRef.current;
    if (!mountEl) return;

    let r3d: Street3DRenderer | null = null;
    try {
      r3d = new Street3DRenderer(
        mountEl,
        cityRef.current,
        activeCarRef.current,
        timeRef.current,
        () => {
          setWebglFallbackNotice(true);
          setViewMode('2d');
        }
      );
      renderer3dRef.current = r3d;
    } catch {
      setWebglFallbackNotice(true);
      setViewMode('2d');
      return;
    }

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        r3d?.resize(rect.width, rect.height);
      }
    });
    ro.observe(mountEl);

    return () => {
      ro.disconnect();
      if (renderer3dRef.current === r3d) renderer3dRef.current = null;
      r3d?.dispose();
    };
  }, [phase, viewMode, selectedCar]);

  // Driving loop (60 FPS requestAnimationFrame; shared physics world for both 3D & 2D)
  useEffect(() => {
    if (phase !== 'driving' || !selectedCar || !cityRef.current) return;

    const city = cityRef.current;
    const world = createStreetWorldState(city);
    worldRef.current = world;
    const renderer = new StreetRenderer();
    rendererRef.current = renderer;

    const audio = new StreetAudio(audioMuted);
    audio.start(selectedCar.engineLayout);
    audioRef.current = audio;

    // Keyboard bindings
    const setKey = (code: string, down: boolean) => {
      const inp = inputRef.current;
      if (code === 'KeyW' || code === 'ArrowUp') inp.throttle = down;
      if (code === 'KeyS' || code === 'ArrowDown') inp.brake = down;
      if (code === 'KeyA' || code === 'ArrowLeft') inp.left = down;
      if (code === 'KeyD' || code === 'ArrowRight') inp.right = down;
      if (code === 'Space') inp.handbrake = down;
      if (code === 'ShiftLeft' || code === 'ShiftRight') inp.boost = down;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyR' && worldRef.current) {
        respawnOnNearestRoad(worldRef.current, city);
      }
      if (e.code === 'KeyV' && !e.repeat) {
        setViewMode((m) => (m === '3d' ? '2d' : '3d'));
      }
      if (e.code === 'KeyT' && !e.repeat) {
        setShowTune((s) => !s);
      }
      if (e.code === 'KeyC' && !e.repeat) {
        if (viewModeRef.current === '3d') {
          setCameraMode3d((cm) =>
            cm === 'chase' ? 'close' : cm === 'close' ? 'hood' : cm === 'hood' ? 'elevated' : 'chase'
          );
        } else {
          setCameraZoom((z) => (z === 'close' ? 'medium' : z === 'medium' ? 'far' : 'close'));
        }
      }
      setKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => setKey(e.code, false);

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const activeCar = activeCarRef.current;
      stepStreetWorld(world, city, activeCar, inputRef.current, zoomRef.current, recordsRef.current, handleNewRecord, dt);

      if (world.didShiftPop) audio.shiftPop();
      if (world.didTurboWhoosh) audio.turboWhoosh();
      if (world.didCrashIntensity > 0) audio.crash(world.didCrashIntensity);
      if (world.didRadarFlash) audio.radarFlash();
      audio.update(
        world.rpm,
        activeCar.specs.maxRpm || 6800,
        inputRef.current.throttle || inputRef.current.boost ? 1 : 0,
        world.speedKmh,
        world.slip
      );

      if (viewModeRef.current === '3d' && renderer3dRef.current) {
        renderer3dRef.current.updateAndRender(world, cam3dRef.current, dt);
      } else {
        const canvas = canvasRef.current;
        if (canvas) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const w = canvas.clientWidth;
          const h = canvas.clientHeight;
          if (w > 0 && h > 0 && (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr))) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }
          const ctx = canvas.getContext('2d');
          if (ctx && w > 0 && h > 0) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            renderer.render(ctx, w, h, city, world, activeCar, timeRef.current);
          }
        }
      }

      // Draw crisp city minimap at full 60 FPS directly to canvas (zero React overhead)
      const mm = minimapRef.current;
      if (mm) {
        const mctx = mm.getContext('2d');
        if (mctx) drawMinimap(mctx, mm.width, mm.height, city, world, timeRef.current);
      }

      hudTimer += dt;
      if (hudTimer >= 0.065) {
        hudTimer = 0;
        setSnap(getStreetSnapshot(world, activeCar));
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      audio.dispose();
      audioRef.current = null;
      inputRef.current = { throttle: false, brake: false, left: false, right: false, handbrake: false, boost: false };
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, selectedCar, handleNewRecord]);

  const applyLiveTune = useCallback(
    (
      draftPatch: Partial<CarDraft>,
      specPatch?: Partial<StreetVehicleConfig['specs']>,
      rebuild3d = true
    ) => {
      const prev = activeCarRef.current;
      const next: StreetVehicleConfig = {
        ...prev,
        draft: { ...prev.draft, ...draftPatch },
        specs: specPatch ? { ...prev.specs, ...specPatch } : prev.specs,
      };
      activeCarRef.current = next;
      setTunedCar(next);
      if (rebuild3d) {
        renderer3dRef.current?.rebuildPlayerCar(next);
      }
    },
    []
  );

  const selectTunePower = useCallback(
    (stageId: string) => {
      onClickSound();
      setTunePowerStage(stageId);
      const st = TUNE_POWER_STAGES.find((s) => s.id === stageId) ?? TUNE_POWER_STAGES[0];
      const base = baseCarRef.current;
      applyLiveTune(
        {},
        {
          powerHp: Math.round(base.specs.powerHp * st.mult),
          topSpeedKmh: Math.round(base.specs.topSpeedKmh * st.spdMult),
          zeroToHundred: Math.max(1.4, Number((base.specs.zeroToHundred / Math.pow(st.mult, 0.42)).toFixed(2))),
        },
        false
      );
    },
    [applyLiveTune, onClickSound]
  );

  const selectTuneSusp = useCallback(
    (suspId: string) => {
      onClickSound();
      setTuneSusp(suspId);
      const sp = TUNE_SUSPENSIONS.find((s) => s.id === suspId) ?? TUNE_SUSPENSIONS[0];
      applyLiveTune({ stanceId: sp.stanceId }, { handling: sp.handling }, true);
    },
    [applyLiveTune, onClickSound]
  );

  const bindTouch = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[key] = true;
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
    },
  });

  const cycleTime = () => {
    onClickSound();
    setTimeOfDay((t) => (t === 'day' ? 'sunset' : t === 'sunset' ? 'night' : 'day'));
  };

  const cycleCamera = () => {
    onClickSound();
    if (viewMode === '3d') {
      setCameraMode3d((cm) =>
        cm === 'chase' ? 'close' : cm === 'close' ? 'hood' : cm === 'hood' ? 'elevated' : 'chase'
      );
    } else {
      setCameraZoom((z) => (z === 'close' ? 'medium' : z === 'medium' ? 'far' : 'close'));
    }
  };

  const toggleViewMode = (mode?: '3d' | '2d') => {
    onClickSound();
    setWebglFallbackNotice(false);
    setViewMode((prev) => mode ?? (prev === '3d' ? '2d' : '3d'));
  };

  // --- PHASE 1: SHOWROOM CAR PICKER ---
  if (phase === 'picker') {
    const selectedVariant = findAnyVariant(
      selectedCar.draft.modelVariantId,
      selectedCar.draft.vehicleType ?? 'car'
    );
    const driveLabel =
      selectedCar.draft.drivetrainId === 'awd'
        ? 'AWD'
        : selectedCar.draft.drivetrainId === 'fwd'
          ? 'FWD'
          : 'RWD';

    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#101317] text-slate-100">
        <div className="pan-viewport mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 p-4 lg:p-6">
          {/* Header line */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-700/60 pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white lg:text-3xl">
                Salir a la calle
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Elige un vehículo y conduce libremente por la ciudad, autopista costera y recta del puerto.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400 tabular-nums">
              <span>Récord velocidad: <strong className="font-mono text-white">{records.topSpeedKmh} km/h</strong></span>
              {records.bestZeroToHundredS !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Mejor 0–100: <strong className="font-mono text-white">{records.bestZeroToHundredS.toFixed(2)} s</strong></span>
                </>
              )}
            </div>
          </div>

          {/* Hero preview + primary launch control */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-xl border border-slate-700/60 bg-[#171b21] p-5 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-white lg:text-2xl">
                    {selectedCar.name}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {selectedCar.engineName} · {driveLabel}
                  </span>
                </div>

                <div className="my-4 flex items-center justify-center rounded-lg bg-[#0e1115] p-3">
                  <CarVisualizer
                    bodyId={selectedCar.draft.bodyId}
                    renderKey={selectedVariant.renderKey}
                    variantScaleX={selectedVariant.scaleX}
                    variantScaleY={selectedVariant.scaleY}
                    hue={selectedCar.draft.paintHue}
                    sat={selectedCar.draft.paintSat}
                    light={selectedCar.draft.paintLight}
                    finishId={selectedCar.draft.paintFinishId}
                    rimStyleId={selectedCar.draft.rimStyleId}
                    suspensionId={selectedCar.draft.suspensionId}
                    frontDiscMm={selectedCar.draft.frontDiscMm}
                    rearDiscMm={selectedCar.draft.rearDiscMm}
                    frontBrakeId={selectedCar.draft.frontBrakeId}
                    rearBrakeId={selectedCar.draft.rearBrakeId}
                    frontCaliperId={selectedCar.draft.frontCaliperId}
                    rearCaliperId={selectedCar.draft.rearCaliperId}
                    headlightsId={selectedCar.draft.headlightsId}
                    exhaustId={selectedCar.draft.exhaustId}
                    hasSpoiler={selectedCar.draft.hasSpoiler}
                    doorStyleId={selectedCar.draft.doorStyleId}
                    turboKitId={selectedCar.draft.turboKitId}
                    windowTintColor={selectedCar.draft.windowTintColor}
                    windowTintOpacity={selectedCar.draft.windowTintOpacity}
                    underglowColor={selectedCar.draft.underglowColor}
                    rimTintId={selectedCar.draft.rimTintId}
                    liveryId={selectedCar.draft.liveryId}
                    stanceId={selectedCar.draft.stanceId}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-3 border-t border-slate-700/60 pt-3.5 text-center">
                  <div>
                    <p className="text-[11px] text-slate-400">Potencia</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-white tabular-nums">
                      {selectedCar.specs.powerHp} CV
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Vel. máx.</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-white tabular-nums">
                      {selectedCar.specs.topSpeedKmh} km/h
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">0–100 km/h</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-white tabular-nums">
                      {selectedCar.specs.zeroToHundred.toFixed(1)} s
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Peso</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-white tabular-nums">
                      {selectedCar.specs.weightKg} kg
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-lg bg-[#0e1115] p-1">
                      {(['3d', '2d'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => toggleViewMode(m)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase whitespace-nowrap transition-colors ${
                            viewMode === m
                              ? 'bg-slate-200 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-[#0e1115] p-1">
                      {([
                        { id: 'day', label: 'Día', Icon: Sun },
                        { id: 'sunset', label: 'Atardecer', Icon: Sunrise },
                        { id: 'night', label: 'Noche', Icon: Moon },
                      ] as const).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            onClickSound();
                            setTimeOfDay(id);
                          }}
                          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            timeOfDay === id
                              ? 'bg-slate-200 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClickSound();
                      setPhase('driving');
                    }}
                    className="rounded-lg bg-[#d94832] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#c23b26] active:scale-[0.99]"
                  >
                    Salir a la calle
                  </button>
                </div>
              </div>
            </div>

            {/* Vehicle list */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {userConfigs.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold text-slate-300">
                    Tu garaje ({userConfigs.length})
                  </h4>
                  <div className="max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
                    {userConfigs.map((v) => {
                      const active = v.id === selectedCar.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            onClickSound();
                            setSelectedId(v.id);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-slate-200 bg-[#232931] text-white'
                              : 'border-slate-700/60 bg-[#171b21] text-slate-300 hover:border-slate-500 hover:text-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{v.name}</p>
                            <p className="truncate text-xs text-slate-400">
                              {v.specs.powerHp} CV · {v.specs.topSpeedKmh} km/h · {v.specs.zeroToHundred.toFixed(1)} s
                            </p>
                          </div>
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: `hsl(${v.draft.paintHue}, ${v.draft.paintSat}%, ${v.draft.paintLight}%)` }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-300">
                  Autos de prueba listos
                </h4>
                <div className="space-y-1.5">
                  {benchConfigs.map((v) => {
                    const active = v.id === selectedCar.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          onClickSound();
                          setSelectedId(v.id);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-slate-200 bg-[#232931] text-white'
                            : 'border-slate-700/60 bg-[#171b21] text-slate-300 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{v.name}</p>
                          <p className="truncate text-xs text-slate-400">
                            {v.specs.powerHp} CV · {v.specs.topSpeedKmh} km/h · {v.specs.zeroToHundred.toFixed(1)} s
                          </p>
                        </div>
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: `hsl(${v.draft.paintHue}, ${v.draft.paintSat}%, ${v.draft.paintLight}%)` }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Controles: W/A/S/D o flechas para conducir · Shift para Turbo · Espacio para derrape · T para Tunear · V para vista 3D/2D · C para cámara · R para volver a la calle.
          </p>
        </div>
      </div>
    );
  }

  // --- PHASE 2: FULL-BLEED OPEN-WORLD DRIVING ---
  const rpmRatio = Math.max(0, Math.min(1, snap.rpm / Math.max(3000, snap.maxRpm)));
  const needleDeg = -125 + rpmRatio * 250;
  const gearLabel = snap.gear === -1 ? 'R' : snap.gear === 0 ? 'N' : String(snap.gear);

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#0c0f13] select-none">
      {/* Main 3D WebGL mount (empty isolated sibling so React never touches Three.js DOM) */}
      <div
        ref={threeMountRef}
        className={viewMode === '3d' ? 'block h-full w-full touch-none' : 'hidden'}
      />
      {/* Main 2D Canvas */}
      <canvas
        ref={canvasRef}
        className={viewMode === '2d' ? 'block h-full w-full touch-none' : 'hidden'}
      />

      {/* Minimal Top Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-3">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-white/10 bg-[#10141a]/92 px-3 py-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setPhase('picker');
            }}
            className="text-xs font-semibold text-slate-200 hover:text-white whitespace-nowrap"
          >
            Cambiar carro
          </button>
          <span className="text-slate-600">·</span>
          <span className="max-w-[160px] truncate text-xs font-semibold text-white">
            {tunedCar.name}
          </span>
          <span className="hidden text-xs text-slate-400 tabular-nums sm:inline">
            {tunedCar.specs.powerHp} CV · {tunedCar.specs.topSpeedKmh} km/h
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141a]/92 p-1 shadow-lg">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setShowTune((s) => !s);
            }}
            title="Abrir taller en vivo (T)"
            className={`mr-0.5 flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              showTune
                ? 'bg-sky-400 text-slate-950'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Tunear</span>
          </button>
          <div className="mr-0.5 flex items-center rounded-md bg-black/40 p-0.5">
            {(['3d', '2d'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleViewMode(m)}
                title="Alternar vista 3D / 2D (V)"
                className={`h-7 rounded px-2 text-xs font-semibold uppercase whitespace-nowrap transition-colors ${
                  viewMode === m
                    ? 'bg-slate-200 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={cycleTime}
            title="Cambiar hora del día"
            className="flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            {timeOfDay === 'day' ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : timeOfDay === 'sunset' ? <Sunrise className="h-3.5 w-3.5 text-orange-300" /> : <Moon className="h-3.5 w-3.5 text-slate-300" />}
            <span className="hidden md:inline">
              {timeOfDay === 'day' ? 'Día' : timeOfDay === 'sunset' ? 'Atardecer' : 'Noche'}
            </span>
          </button>
          <button
            type="button"
            onClick={cycleCamera}
            title={viewMode === '3d' ? 'Cambiar ángulo de cámara (C)' : 'Distancia de cámara (C)'}
            className="flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {viewMode === '3d'
                ? CAMERA_3D_LABELS[cameraMode3d]
                : cameraZoom === 'close'
                  ? 'Cerca'
                  : cameraZoom === 'medium'
                    ? 'Media'
                    : 'Lejos'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              if (worldRef.current && cityRef.current) respawnOnNearestRoad(worldRef.current, cityRef.current);
            }}
            title="Volver a la carretera (R)"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-200 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setShowTouch((s) => !s);
            }}
            title="Mostrar / ocultar controles táctiles"
            className={`flex h-8 w-8 items-center justify-center rounded-md ${
              showTouch ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAudioMuted((m) => !m)}
            title={audioMuted ? 'Activar sonido del motor' : 'Silenciar motor'}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-200 hover:bg-white/10 hover:text-white"
          >
            {audioMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              onExit();
            }}
            className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            Salir
          </button>
        </div>
      </div>

      {/* Live Radar / 0-100 Event Banner */}
      {snap.banner && (
        <div
          key={snap.banner.id}
          className="animate-change-pop pointer-events-none absolute left-1/2 top-16 z-20 rounded-lg border border-white/15 bg-[#11151b]/95 px-4 py-2 text-center shadow-xl"
        >
          <p className={`text-[11px] font-medium ${snap.banner.kind === 'record' ? 'text-amber-300' : 'text-slate-300'}`}>
            {snap.banner.title}
          </p>
          <p className="font-mono text-lg font-bold text-white tabular-nums">
            {snap.banner.detail}
          </p>
        </div>
      )}

      {webglFallbackNotice && viewMode === '2d' && (
        <div className="pointer-events-none absolute left-1/2 top-16 z-20 -translate-x-1/2 rounded-lg border border-white/15 bg-[#11151b]/95 px-3.5 py-1.5 text-xs text-slate-200 shadow-lg">
          WebGL no disponible — se cambió a vista 2D.
        </div>
      )}

      {/* Live In-World Tuning Panel (Works identically in 3D & 2D without resetting physics!) */}
      {showTune && (
        <div className="pointer-events-auto absolute left-3 top-14 z-30 flex max-h-[calc(100%-156px)] w-[274px] flex-col gap-3 overflow-y-auto rounded-xl border border-white/15 bg-[#0f141c]/96 p-3.5 text-slate-100 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <Wrench className="h-4 w-4 text-sky-400" />
              <span className="font-display text-sm font-bold tracking-tight text-white">Tunear en vivo</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar panel de tuneo"
              onClick={() => {
                onClickSound();
                setShowTune(false);
              }}
              className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Potencia / Turbo */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Potencia / Turbo · <span className="text-sky-300 tabular-nums">{tunedCar.specs.powerHp} CV</span>
            </p>
            <div className="grid grid-cols-4 gap-1">
              {TUNE_POWER_STAGES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => selectTunePower(st.id)}
                  className={`rounded-md px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    tunePowerStage === st.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Suspensión */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Suspensión
            </p>
            <div className="grid grid-cols-4 gap-1">
              {TUNE_SUSPENSIONS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => selectTuneSusp(sp.id)}
                  className={`rounded-md px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
                    tuneSusp === sp.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pintura + Acabado */}
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-slate-400">Pintura</span>
              <span className="font-mono text-slate-300 tabular-nums">{Math.round(tunedCar.draft.paintHue)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={tunedCar.draft.paintHue}
              onChange={(e) =>
                applyLiveTune({ paintHue: Number(e.target.value), paintSat: Math.max(45, tunedCar.draft.paintSat) })
              }
              className="mb-2 h-2 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)',
              }}
            />
            <div className="grid grid-cols-3 gap-1">
              {TUNE_FINISHES.map((fin) => (
                <button
                  key={fin.id}
                  type="button"
                  onClick={() => {
                    onClickSound();
                    applyLiveTune({ paintFinishId: fin.id });
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    tunedCar.draft.paintFinishId === fin.id
                      ? 'bg-slate-200 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {fin.label}
                </button>
              ))}
            </div>
          </div>

          {/* Neón inferior */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Neón inferior
            </p>
            <div className="flex flex-wrap gap-1.5">
              {UNDERGLOW_PRESETS.map((ug) => {
                const active = (tunedCar.draft.underglowColor || '') === ug.color;
                return (
                  <button
                    key={ug.id}
                    type="button"
                    title={ug.name}
                    onClick={() => {
                      onClickSound();
                      applyLiveTune({ underglowColor: ug.color });
                    }}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      active ? 'scale-110 border-white' : 'border-white/25 hover:scale-105'
                    }`}
                    style={{
                      backgroundColor: ug.color || '#1e293b',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Rines */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Color de rines
            </p>
            <div className="flex flex-wrap gap-1.5">
              {RIM_TINT_OPTIONS.map((rt) => {
                const active = (tunedCar.draft.rimTintId || 'oem') === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    title={rt.name}
                    onClick={() => {
                      onClickSound();
                      applyLiveTune({ rimTintId: rt.id });
                    }}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      active ? 'scale-110 border-sky-400' : 'border-white/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: rt.color }}
                  />
                );
              })}
            </div>
          </div>

          {/* Decoración / Vinilo */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Vinilo / Decoración
            </p>
            <div className="grid grid-cols-2 gap-1">
              {LIVERY_OPTIONS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => {
                    onClickSound();
                    applyLiveTune({ liveryId: lv.id });
                  }}
                  className={`truncate rounded-md px-2 py-1 text-left text-[10px] font-semibold transition-colors ${
                    (tunedCar.draft.liveryId || 'clean') === lv.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {lv.name}
                </button>
              ))}
            </div>
          </div>

          {/* Alerón */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Alerón trasero
            </span>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                applyLiveTune({ hasSpoiler: !tunedCar.draft.hasSpoiler });
              }}
              className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                tunedCar.draft.hasSpoiler
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              {tunedCar.draft.hasSpoiler ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Left: Crisp City Minimap + District Name */}
      <div className={`pointer-events-none absolute z-20 flex flex-col gap-1.5 ${showTouch ? 'bottom-32 left-3' : 'bottom-3 left-3'}`}>
        <div className="overflow-hidden rounded-lg border border-white/15 bg-[#10151c]/92 shadow-xl">
          <canvas ref={minimapRef} width={144} height={144} className="block h-[126px] w-[126px] sm:h-[144px] sm:w-[144px]" />
        </div>
        <div className="flex items-center gap-1.5 rounded-md bg-[#10141a]/90 px-2.5 py-1 text-[11px] text-slate-200">
          <Compass className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate font-medium">{DISTRICT_LABELS[snap.district]}</span>
        </div>
      </div>

      {/* Bottom-Right: Authentic Analog/Digital Tachometer Cluster */}
      <div className={`pointer-events-none absolute z-20 flex items-end gap-2 ${showTouch ? 'bottom-32 right-3' : 'bottom-3 right-3'}`}>
        <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#0f1318]/94 px-3.5 py-2.5 shadow-xl">
          {/* Analog RPM dial */}
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <circle cx="50" cy="50" r="46" fill="#0b0e12" stroke="#2f353d" strokeWidth="2.5" />
              {/* Tick arcs */}
              <path
                d="M 19 72 A 38 38 0 1 1 81 72"
                fill="none"
                stroke="#373e47"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Redline arc */}
              <path
                d="M 74 22 A 38 38 0 0 1 81 72"
                fill="none"
                stroke="#d94832"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Moving needle */}
              <g transform={`rotate(${needleDeg} 50 50)`}>
                <line x1="50" y1="54" x2="50" y2="14" stroke="#f05a3e" strokeWidth="2.6" strokeLinecap="round" />
              </g>
              <circle cx="50" cy="50" r="4.5" fill="#d8dce2" />
            </svg>
            <div className="absolute inset-x-0 bottom-2 text-center font-mono text-sm font-bold text-white tabular-nums">
              {gearLabel}
            </div>
          </div>

          {/* Crisp numeric speed + telemetry + turbo bar */}
          <div className="min-w-[104px] text-right">
            <p className="font-mono text-3xl font-bold leading-none text-white tabular-nums sm:text-4xl">
              {snap.speedKmh}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-400">km/h</p>
            {/* Turbo boost charge bar */}
            <div className="mt-2">
              <div className="mb-0.5 flex items-center justify-between text-[10px] font-semibold">
                <span className={snap.boosting ? 'text-sky-300' : 'text-slate-400'}>TURBO</span>
                <span className="font-mono text-sky-300 tabular-nums">{snap.boostCharge}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-75 ${
                    snap.boosting ? 'bg-sky-300 shadow-[0_0_8px_#38bdf8]' : 'bg-sky-500'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, snap.boostCharge))}%` }}
                />
              </div>
            </div>
            <div className="mt-2 space-y-0.5 border-t border-white/10 pt-1.5 text-[10px] text-slate-400 tabular-nums">
              <div className="flex items-center justify-between gap-2 pb-0.5 font-mono text-[9.5px]">
                <span className={snap.tireTempC > 112 ? 'text-rose-400' : snap.tireTempC >= 74 ? 'text-emerald-300' : 'text-sky-300'}>
                  NEU {snap.tireTempC}°
                </span>
                <span className={snap.brakeTempC > 480 ? 'text-orange-400' : snap.brakeTempC > 260 ? 'text-amber-300' : 'text-slate-300'}>
                  FRE {snap.brakeTempC}°
                </span>
                <span className={snap.engineTempC > 100 ? 'text-amber-300' : 'text-slate-300'}>
                  MOT {snap.engineTempC}°
                </span>
              </div>
              <p>Máx <span className="font-mono text-slate-200">{snap.peakSpeedKmh}</span> km/h</p>
              <p>Trip <span className="font-mono text-slate-200">{snap.tripKm.toFixed(1)}</span> km</p>
              {snap.accelRunning && (
                <p className="text-amber-300">0–100 <span className="font-mono">{snap.accelElapsed.toFixed(2)}s</span></p>
              )}
              {!snap.accelRunning && snap.lastZeroToHundred !== null && (
                <p>0–100 <span className="font-mono text-slate-200">{snap.lastZeroToHundred.toFixed(2)}s</span></p>
              )}
            </div>
          </div>
        </div>
        {!showTouch && (
          <button
            type="button"
            {...bindTouch('boost')}
            title="Mantener para activar Turbo (Shift)"
            className={`pointer-events-auto flex h-12 items-center gap-1 rounded-xl border px-3 text-xs font-extrabold uppercase tracking-wider shadow-xl transition-colors ${
              snap.boosting
                ? 'border-sky-300 bg-sky-400 text-slate-950'
                : 'border-sky-400/50 bg-[#0f1318]/94 text-sky-300 hover:bg-sky-500/20'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Turbo</span>
          </button>
        )}
      </div>

      {/* Responsive Touch Controls (mobile default, toggleable on desktop) */}
      {showTouch && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex items-end justify-between px-3">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Girar izquierda"
              {...bindTouch('left')}
              className="flex h-16 w-16 items-center justify-center rounded-xl border border-white/20 bg-[#12161c]/88 text-white active:bg-white/25"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
            <button
              type="button"
              aria-label="Girar derecha"
              {...bindTouch('right')}
              className="flex h-16 w-16 items-center justify-center rounded-xl border border-white/20 bg-[#12161c]/88 text-white active:bg-white/25"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              {...bindTouch('boost')}
              className={`flex h-14 items-center justify-center gap-1 rounded-xl border px-3 text-xs font-extrabold uppercase ${
                snap.boosting
                  ? 'border-sky-200 bg-sky-400 text-slate-950'
                  : 'border-sky-400/50 bg-[#12161c]/88 text-sky-300 active:bg-sky-400/35'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Turbo</span>
            </button>
            <button
              type="button"
              {...bindTouch('handbrake')}
              className="flex h-14 items-center justify-center rounded-xl border border-amber-300/35 bg-[#12161c]/88 px-3.5 text-xs font-semibold text-amber-200 active:bg-amber-400/30"
            >
              Drift
            </button>
            <button
              type="button"
              {...bindTouch('brake')}
              className="flex h-16 w-16 items-center justify-center rounded-xl border border-rose-400/40 bg-[#12161c]/88 text-xs font-semibold text-rose-200 active:bg-rose-500/35"
            >
              Freno
            </button>
            <button
              type="button"
              {...bindTouch('throttle')}
              className="flex h-16 w-20 items-center justify-center rounded-xl border border-white/30 bg-[#d94832]/92 text-xs font-semibold text-white active:bg-[#b53724]"
            >
              Gas
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  city: CityData,
  state: StreetWorldState,
  timeOfDay: TimeOfDay
) {
  const s = w / WORLD_SIZE;
  ctx.fillStyle = timeOfDay === 'night' ? '#171c22' : '#262b31';
  ctx.fillRect(0, 0, w, h);

  // Ocean
  ctx.fillStyle = '#1b4764';
  ctx.fillRect(0, 0, COAST_X * s, h);

  // Parks
  ctx.fillStyle = '#3f5c36';
  for (const p of city.parks) {
    ctx.fillRect(p.x * s, p.y * s, p.w * s, p.h * s);
  }

  // Roads
  ctx.strokeStyle = '#6f7782';
  for (const r of city.roads) {
    ctx.lineWidth = Math.max(2, r.width * s * 1.15);
    ctx.beginPath();
    if (r.orientation === 'h') {
      ctx.moveTo(r.start * s, r.axis * s);
      ctx.lineTo(r.end * s, r.axis * s);
    } else {
      ctx.moveTo(r.axis * s, r.start * s);
      ctx.lineTo(r.axis * s, r.end * s);
    }
    ctx.stroke();
  }

  // Roundabout ring
  ctx.strokeStyle = '#8b939e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(city.roundabout.x * s, city.roundabout.y * s, ((city.roundabout.innerRadius + city.roundabout.outerRadius) * 0.5) * s, 0, Math.PI * 2);
  ctx.stroke();

  // Speed trap radar markers
  ctx.fillStyle = '#e5a93c';
  for (const tr of city.speedTraps) {
    ctx.beginPath();
    ctx.arc(tr.x * s, tr.y * s, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Traffic dots
  ctx.fillStyle = 'rgba(220,226,232,0.55)';
  for (const tc of state.traffic) {
    ctx.fillRect(tc.x * s - 1, tc.y * s - 1, 2, 2);
  }

  // Player directional arrow
  const px = state.x * s;
  const py = state.y * s;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.angle);
  ctx.fillStyle = '#ef553c';
  ctx.beginPath();
  ctx.moveTo(5.5, 0);
  ctx.lineTo(-4, -3.5);
  ctx.lineTo(-2.5, 0);
  ctx.lineTo(-4, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
