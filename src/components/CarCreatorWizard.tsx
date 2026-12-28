import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Armchair,
  Banknote,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Cog,
  Compass,
  Diamond,
  Disc,
  Droplets,
  Flag,
  FlaskConical,
  Flame,
  FlipHorizontal2,
  Gauge,
  Gem,
  Grid3X3,
  Layers,
  Lock,
  Minus,
  Moon,
  Mountain,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Shuffle,
  Star,
  Sun,
  Trash2,
  Wrench,
  Zap,
  ZoomIn,
  ZoomOut,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import {
  ACOUSTICS_OPTIONS,
  ACTIVE_AERO_OPTIONS,
  ADAS_OPTIONS,
  AIRBAGS,
  BODY_MATERIALS,
  BRAKE_CALIPERS,
  BRAKE_COOLING_OPTIONS,
  BRAKE_LINE_OPTIONS,
  BRAKE_TYPES,
  CAR_BODIES,
  CAR_CLASSES,
  CLUTCH_OPTIONS,
  COOLING_OPTIONS,
  DIFFERENTIALS,
  DOOR_STYLES,
  DRIVESHAFT_OPTIONS,
  DRIVETRAINS,
  ECU_OPTIONS,
  ENTERTAINMENT_OPTIONS,
  EXHAUST_OPTIONS,
  GEARBOX_TYPES,
  HEADLIGHT_OPTIONS,
  INTERIOR_FEATURES,
  INTERIOR_LEVELS,
  INTERIOR_MATERIALS,
  LIVERY_OPTIONS,
  PAINT_FINISHES,
  PASSIVE_SAFETY,
  RIM_STYLES,
  RIM_TINT_OPTIONS,
  ROLL_CAGE_OPTIONS,
  STANCE_OPTIONS,
  STEERING_OPTIONS,
  SUSPENSIONS,
  SWAY_BAR_OPTIONS,
  TIRE_SUPPLIERS,
  TIRE_TYPES,
  TRACTION_ASSISTS,
  TURBO_KIT_OPTIONS,
  UNDERGLOW_PRESETS,
  VALVETRAIN_OPTIONS,
  WINDOW_TINT_PRESETS,
} from '../carGame/catalog';
import {
  findAnyVariant,
  getBrandFirstModel,
  getBrandModelAt,
  getBrandModelCount,
  getBrandModelIndex,
  getBrandsForType,
} from '../carGame/motos100';
import { getPartsForVehicle } from '../carGame/parts1000';
import {
  computeCarSpecs,
  computeEngineSpecs,
  evaluateCarLaunch,
  formatMoney,
  MARKETING_TIERS,
  PRODUCTION_TIERS,
} from '../carGame/physics';
import type {
  CarClassId,
  CarDraft,
  CompanyState,
  CreatorStep,
  MarketingTier,
  ProductionTier,
} from '../carGame/types';
import { BrandExplorerModal, ModelExplorerModal } from './BrandModelExplorerModal';
import { CarVisualizer, hasRenderBuiltInSpoiler, type VisualizerMode } from './CarVisualizer';
import { EngineVisualizer } from './EngineVisualizer';
import { FusionModal, PartsCatalogModal } from './PartsAndFusionPanels';
import { MultiAngleCarView } from './MultiAngleCarView';
import { StudioBackdrop, type StudioTheme } from './StudioBackdrop';

export const STEP_ORDER: { id: CreatorStep; label: string }[] = [
  { id: 'clasificacion', label: 'Clasificación' },
  { id: 'carroceria', label: 'Carrocería' },
  { id: 'seguridad', label: 'Seguridad' },
  { id: 'motor', label: 'Motor' },
  { id: 'transmision', label: 'Transmisión' },
  { id: 'chasis', label: 'Chasis' },
  { id: 'neumaticos', label: 'Neumáticos' },
  { id: 'apariencia', label: 'Apariencia' },
  { id: 'interior', label: 'Interior' },
  { id: 'aerodinamica', label: 'Aerodinámica' },
  { id: 'finalizar', label: 'Finalizar' },
];

interface CarCreatorWizardProps {
  company: CompanyState;
  draft: CarDraft;
  step: CreatorStep;
  onChangeDraft: (updater: (prev: CarDraft) => CarDraft) => void;
  onChangeStep: (step: CreatorStep) => void;
  onOpenEngineCreator: () => void;
  onDeleteEngine: (id: string) => void;
  onGoToResearch: () => void;
  onLaunchCar: () => void;
  onClickSound: () => void;
  onInstallSound: () => void;
}

const ClassShape: React.FC<{ id: CarClassId; color: string }> = ({ id, color }) => {
  switch (id) {
    case 'economico':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12">
          <polygon points="32,12 54,50 10,50" fill={color} />
        </svg>
      );
    case 'medio':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12">
          <polygon points="32,10 52,38 42,38 32,24 22,38 12,38" fill={color} />
          <polygon points="32,28 48,52 16,52" fill={color} />
        </svg>
      );
    case 'todoterreno':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12">
          <polygon points="32,8 56,32 32,56 8,32" fill={color} />
        </svg>
      );
    case 'premium':
      return <Star className="h-12 w-12 fill-current" style={{ color }} />;
    case 'lujoso':
      return <Gem className="h-12 w-12" style={{ color }} />;
    case 'deportivo':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12">
          <polygon points="24,10 38,30 22,54 12,34" fill={color} />
          <polygon points="40,10 52,30 38,54 26,34" fill={color} opacity="0.85" />
        </svg>
      );
    case 'carreras':
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12">
          <rect x="14" y="14" width="12" height="12" fill={color} />
          <rect x="38" y="14" width="12" height="12" fill={color} />
          <rect x="26" y="26" width="12" height="12" fill={color} />
          <rect x="14" y="38" width="12" height="12" fill={color} />
          <rect x="38" y="38" width="12" height="12" fill={color} />
        </svg>
      );
  }
};

function cycleOption<T extends { id: string; researchId?: string }>(
  list: T[],
  currentId: string,
  dir: 1 | -1,
  unlocked: string[]
): T {
  const available = list.filter((item) => !item.researchId || unlocked.includes(item.researchId));
  if (available.length === 0) return list[0];
  const idx = available.findIndex((i) => i.id === currentId);
  const nextIdx = idx === -1 ? 0 : (idx + dir + available.length) % available.length;
  return available[nextIdx];
}

const MeterBar: React.FC<{ icon: React.ReactNode; label: string; value: number }> = ({
  icon,
  label,
  value,
}) => (
  <div className="min-w-[130px]">
    <div className="mb-1 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-100">
      {icon}
      <span>{label}</span>
    </div>
    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 tabular-nums">
      <span className={value < 20 ? 'text-rose-400 font-semibold' : 'text-white font-semibold'}>
        {Math.round(value)}%
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all duration-200 ${
            value < 25 ? 'bg-rose-500' : value < 55 ? 'bg-amber-400' : value < 80 ? 'bg-sky-400' : 'bg-emerald-400'
          }`}
          style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
        />
      </div>
      <span className="text-slate-400">100%</span>
    </div>
  </div>
);

export const CarCreatorWizard: React.FC<CarCreatorWizardProps> = ({
  company,
  draft,
  step,
  onChangeDraft,
  onChangeStep,
  onOpenEngineCreator,
  onDeleteEngine,
  onGoToResearch,
  onLaunchCar,
  onClickSound,
  onInstallSound,
}) => {
  const [transmissionTab, setTransmissionTab] = useState<'transmision' | 'asistencia'>('transmision');
  const [chassisTab, setChassisTab] = useState<'suspension' | 'frenos' | 'tamanos'>('suspension');
  const [tireTab, setTireTab] = useState<'proveedor' | 'tipo'>('proveedor');
  const [interiorTab, setInteriorTab] = useState<'interior' | 'equipamiento'>('interior');
  const [motorRightTab, setMotorRightTab] = useState<'motor' | 'piezas'>('motor');
  const [showParts, setShowParts] = useState(false);
  const [showFusion, setShowFusion] = useState(false);
  const [showBrandExplorer, setShowBrandExplorer] = useState(false);
  const [showModelExplorer, setShowModelExplorer] = useState(false);
  // Workshop Interactive Tools
  const [studioZoom, setStudioZoom] = useState(1);
  const [flipView, setFlipView] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [overrideMode, setOverrideMode] = useState<VisualizerMode | null>(null);
  const [testBrakeActive, setTestBrakeActive] = useState(false);
  const [testTurboActive, setTestTurboActive] = useState(false);
  const brakeTimerRef = useRef<number | null>(null);
  const turboTimerRef = useRef<number | null>(null);
  const [changeFeedback, setChangeFeedback] = useState<{ id: number; text: string } | null>(null);
  const feedbackSeqRef = useRef(0);
  const feedbackTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const flashChange = useCallback((text: string) => {
    feedbackSeqRef.current += 1;
    const id = feedbackSeqRef.current;
    setChangeFeedback({ id, text });
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setChangeFeedback((cur) => (cur?.id === id ? null : cur));
    }, 1450);

    const el = stageRef.current;
    if (el) {
      el.classList.remove('animate-stage-pulse');
      // Force reflow so rapid consecutive clicks always replay the crisp pulse without remounting images
      void el.offsetWidth;
      el.classList.add('animate-stage-pulse');
    }
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (brakeTimerRef.current !== null) window.clearTimeout(brakeTimerRef.current);
      if (turboTimerRef.current !== null) window.clearTimeout(turboTimerRef.current);
    };
  }, []);

  const triggerBrakeTest = () => {
    onClickSound();
    setTestBrakeActive(true);
    if (brakeTimerRef.current !== null) window.clearTimeout(brakeTimerRef.current);
    flashChange(`Prueba de frenos · 100→0 km/h en ${specs.braking100To0M ?? 34.0} m`);
    brakeTimerRef.current = window.setTimeout(() => setTestBrakeActive(false), 1800);
  };

  const triggerTurboBurst = () => {
    onInstallSound();
    setTestTurboActive(true);
    if (turboTimerRef.current !== null) window.clearTimeout(turboTimerRef.current);
    flashChange(`Escape / Turbo · ${specs.powerHp} CV`);
    turboTimerRef.current = window.setTimeout(() => setTestTurboActive(false), 1400);
  };

  const vehicleType = draft.vehicleType ?? 'car';
  const brandsList = useMemo(() => getBrandsForType(vehicleType), [vehicleType]);

  const unlocked = company.unlockedResearch;
  const activeEngine =
    company.engines.find((e) => e.id === draft.engineId) ?? company.engines[0];
  const engineSpecs = useMemo(() => computeEngineSpecs(activeEngine), [activeEngine]);
  const specs = useMemo(() => computeCarSpecs(draft, activeEngine), [draft, activeEngine]);
  const launchEval = useMemo(
    () => evaluateCarLaunch(draft, specs, company),
    [draft, specs, company]
  );

  const currentBodyIdx = Math.max(
    0,
    CAR_BODIES.findIndex((b) => b.id === draft.bodyId)
  );
  const currentBody = CAR_BODIES[currentBodyIdx];
  const bodyUnlocked = vehicleType === 'moto' || !currentBody.researchId || unlocked.includes(currentBody.researchId);

  const activeVariant = useMemo(
    () => findAnyVariant(draft.modelVariantId, vehicleType),
    [draft.modelVariantId, vehicleType]
  );
  const currentBrand = activeVariant.brand;
  const activeBrandIdx = Math.max(0, brandsList.indexOf(currentBrand));
  const activeBrandModelIdx = useMemo(
    () => getBrandModelIndex(activeVariant.id, currentBrand, vehicleType),
    [activeVariant.id, currentBrand, vehicleType]
  );
  const brandModelCount = useMemo(
    () => getBrandModelCount(currentBrand, vehicleType),
    [currentBrand, vehicleType]
  );
  const hasBuiltInSpoiler = useMemo(
    () => hasRenderBuiltInSpoiler(activeVariant.renderKey, currentBody.id),
    [activeVariant.renderKey, currentBody.id]
  );
  const hasFusion = Boolean(
    draft.fusion &&
      new Set([
        draft.fusion.frontId,
        draft.fusion.rearId,
        draft.fusion.doorsId,
        draft.fusion.underbodyId,
        draft.fusion.roofId,
      ]).size > 1
  );
  const equippedPartsCount = draft.catalogPartIds?.length ?? 0;
  const activePartsPoolCount = useMemo(
    () => getPartsForVehicle(vehicleType).parts.length,
    [vehicleType]
  );

  const stepLabel = (id: CreatorStep, fallback: string) => {
    if (vehicleType !== 'moto') return fallback;
    switch (id) {
      case 'carroceria':
        return 'Moto / Marca';
      case 'seguridad':
        return 'Protección';
      case 'interior':
        return 'Ergonomía';
      default:
        return fallback;
    }
  };

  const doorStyleList = DOOR_STYLES;
  const activeDoorIdx = Math.max(
    0,
    doorStyleList.findIndex((d) => d.id === (draft.doorStyleId ?? 'standard'))
  );
  const activeDoor = doorStyleList[activeDoorIdx] ?? doorStyleList[0];

  const applyVariant = (
    found: { id: string; bodyId: CarDraft['bodyId']; renderKey?: typeof activeVariant.renderKey; brand: string; model: string },
    labelPrefix?: string
  ) => {
    const builtIn = hasRenderBuiltInSpoiler(found.renderKey, found.bodyId);
    onChangeDraft((p) => ({
      ...p,
      bodyId: found.bodyId,
      modelVariantId: found.id,
      fusion: undefined,
      hasSpoiler: builtIn ? false : p.hasSpoiler,
      name: `${found.brand} ${found.model}`,
    }));
    flashChange(labelPrefix ? `${labelPrefix}: ${found.brand} ${found.model}` : `${found.brand} ${found.model}`);
  };

  const selectBrandByName = (brandName: string) => {
    const first = getBrandFirstModel(brandName, vehicleType);
    const count = getBrandModelCount(brandName, vehicleType);
    applyVariant(first, `Marca (${count} ${count === 1 ? 'modelo' : 'modelos'})`);
  };

  const selectBrandByIdx = (nextIdx: number) => {
    const wrapped = (nextIdx + brandsList.length) % brandsList.length;
    selectBrandByName(brandsList[wrapped]);
  };

  const selectBrandModelByIdx = (nextIdx: number) => {
    const model = getBrandModelAt(currentBrand, nextIdx, vehicleType);
    applyVariant(model, 'Modelo');
  };

  const currentEngIdx = Math.max(
    0,
    company.engines.findIndex((e) => e.id === activeEngine.id)
  );

  const stepIndex = STEP_ORDER.findIndex((s) => s.id === step);

  const goNext = () => {
    onClickSound();
    if (stepIndex < STEP_ORDER.length - 1) {
      onChangeStep(STEP_ORDER[stepIndex + 1].id);
    }
  };

  const backdropTheme: StudioTheme =
    step === 'clasificacion' || step === 'motor'
      ? 'blueprint'
      : step === 'apariencia' || step === 'interior'
        ? 'showroom'
        : step === 'aerodinamica'
          ? 'windtunnel'
          : 'workshop';

  const carMode: VisualizerMode =
    overrideMode ??
    (step === 'carroceria'
      ? 'body_only'
      : step === 'seguridad'
        ? 'chassis_naked'
        : step === 'transmision'
          ? 'jack_stands_xray'
          : step === 'interior'
            ? 'interior_xray'
            : step === 'aerodinamica'
              ? 'wind_tunnel'
              : 'normal');

  const toggleClass = (cid: CarClassId) => {
    onClickSound();
    const clsName = CAR_CLASSES.find((c) => c.id === cid)?.name ?? cid;
    const removing = draft.classes.includes(cid);
    onChangeDraft((prev) => {
      if (prev.classes.includes(cid)) {
        return { ...prev, classes: prev.classes.filter((c) => c !== cid) };
      }
      if (prev.classes.length >= 2) {
        return { ...prev, classes: [prev.classes[1], cid] };
      }
      return { ...prev, classes: [...prev.classes, cid] };
    });
    flashChange(`${removing ? 'Clase quitada' : 'Clase'}: ${clsName}`);
  };

  const randomizeAppearance = () => {
    onClickSound();
    const hues = [0, 18, 38, 130, 195, 215, 245, 340, 200];
    const hue = hues[Math.floor(Math.random() * hues.length)] + Math.floor(Math.random() * 14 - 7);
    const finishes = PAINT_FINISHES.filter((f) => !f.researchId || unlocked.includes(f.researchId));
    const rims = RIM_STYLES.filter((r) => !r.researchId || unlocked.includes(r.researchId));
    const chosenFinish = finishes[Math.floor(Math.random() * finishes.length)];
    const chosenRim = rims[Math.floor(Math.random() * rims.length)];
    onChangeDraft((prev) => ({
      ...prev,
      paintHue: (hue + 360) % 360,
      paintSat: 40 + Math.floor(Math.random() * 52),
      paintLight: 24 + Math.floor(Math.random() * 44),
      paintFinishId: chosenFinish.id,
      rimStyleId: chosenRim.id,
    }));
    flashChange(`Apariencia aleatoria: ${chosenFinish.name}`);
  };

  const renderSpecsColumn = () => (
    <aside className="hidden w-44 shrink-0 flex-col gap-1 overflow-y-auto pr-1 lg:flex xl:w-52">
      <div className="mb-0.5 rounded border border-slate-300/50 bg-gradient-to-b from-slate-200 to-slate-400 px-2 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-900">
        Especificaciones
      </div>
      {[
        { icon: Zap, label: 'Poder', value: `${specs.powerHp} CV` },
        { icon: Cog, label: 'Par motor', value: `${specs.torqueNm} NM` },
        { icon: Gauge, label: 'Volumen', value: `${specs.engineVolumeL.toFixed(1)} L` },
        { icon: Droplets, label: 'Consumo', value: specs.fuelConsumption === 0 ? '0 EV' : `${specs.fuelConsumption} L/100` },
        { icon: ShieldCheck, label: 'Fiabilidad', value: `${specs.reliability}%` },
        { icon: Cloud, label: 'Emisiones', value: `${specs.emissions} g/km` },
        { icon: Wrench, label: 'Reparación', value: `$ ${formatMoney(specs.repairCost)}` },
        { icon: Scale, label: 'Peso', value: `${specs.weightKg} kg` },
        { icon: Flame, label: 'RPM Máx.', value: `${specs.maxRpm}` },
        { icon: Flag, label: '0-100 km/h', value: `${specs.zeroToHundred} s` },
        { icon: Star, label: 'Tecnología', value: `${specs.techScore}%` },
      ].map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between rounded border border-slate-700/70 bg-[#0b1522]/86 px-2 py-1 text-[10px] xl:text-xs"
        >
          <span className="flex items-center gap-1 text-slate-300">
            <row.icon className="h-3 w-3 text-slate-400" />
            {row.label}
          </span>
          <span className="font-mono font-semibold text-white tabular-nums">{row.value}</span>
        </div>
      ))}
    </aside>
  );

  const renderCycleCard = (
    label: string,
    list: { id: string; name: string; researchId?: string; cost?: number }[],
    currentId: string,
    onSelect: (id: string) => void
  ) => {
    const active = list.find((i) => i.id === currentId) ?? list[0];
    const availableCount = list.filter((i) => !i.researchId || unlocked.includes(i.researchId)).length;
    const activeIdx = list
      .filter((i) => !i.researchId || unlocked.includes(i.researchId))
      .findIndex((i) => i.id === active.id);

    return (
      <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
        <p className="text-[11px] font-medium text-slate-400">{label}</p>
        <p className="mt-0.5 truncate text-xs font-bold uppercase tracking-wide text-white">
          {active.name}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              const next = cycleOption(list, currentId, -1, unlocked);
              onSelect(next.id);
              flashChange(`${label}: ${next.name}`);
            }}
            className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-slate-200 transition-transform hover:bg-slate-700 active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs text-slate-300 tabular-nums">
            {activeIdx + 1}/{availableCount}
          </span>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              const next = cycleOption(list, currentId, 1, unlocked);
              onSelect(next.id);
              flashChange(`${label}: ${next.name}`);
            }}
            className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-slate-200 transition-transform hover:bg-slate-700 active:scale-95"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderRightControls = () => {
    if (step === 'transmision') {
      return (
        <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
          <div className="flex items-center gap-1 rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-1">
            <button
              type="button"
              onClick={() => setTransmissionTab('transmision')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                transmissionTab === 'transmision' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Transmisión
            </button>
            <button
              type="button"
              onClick={() => setTransmissionTab('asistencia')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                transmissionTab === 'asistencia' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Asistencias
            </button>
          </div>

          {transmissionTab === 'transmision' ? (
            <>
              {renderCycleCard(
                vehicleType === 'moto' ? 'Caja de cambios moto' : 'Caja de cambios',
                GEARBOX_TYPES,
                draft.gearboxTypeId,
                (id) => onChangeDraft((p) => ({ ...p, gearboxTypeId: id }))
              )}
              <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Marchas</span>
                  <span className="font-mono font-bold text-white tabular-nums">{draft.gears}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClickSound();
                      const next = Math.max(vehicleType === 'moto' ? 4 : 3, draft.gears - 1);
                      onChangeDraft((p) => ({ ...p, gears: next }));
                      flashChange(`Marchas: ${next}`);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="range"
                    min={vehicleType === 'moto' ? 4 : 3}
                    max={vehicleType === 'moto' ? 6 : 8}
                    value={Math.min(vehicleType === 'moto' ? 6 : 8, draft.gears)}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      onChangeDraft((p) => ({ ...p, gears: next }));
                      flashChange(`Marchas: ${next}`);
                    }}
                    className="flex-1 accent-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onClickSound();
                      const next = Math.min(vehicleType === 'moto' ? 6 : 8, draft.gears + 1);
                      onChangeDraft((p) => ({ ...p, gears: next }));
                      flashChange(`Marchas: ${next}`);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {renderCycleCard(
                vehicleType === 'moto' ? 'Transmisión final (Cadena / Cardán)' : 'Diferencial',
                DIFFERENTIALS,
                draft.differentialId,
                (id) => onChangeDraft((p) => ({ ...p, differentialId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Quickshifter / Modo' : 'Tracción',
                DRIVETRAINS,
                draft.drivetrainId,
                (id) => onChangeDraft((p) => ({ ...p, drivetrainId: id }))
              )}
              {vehicleType === 'car' &&
                renderCycleCard('Eje de transmisión', DRIVESHAFT_OPTIONS, draft.driveshaftId ?? 'steel', (id) =>
                  onChangeDraft((p) => ({ ...p, driveshaftId: id }))
                )}
            </>
          ) : (
            renderCycleCard(
              vehicleType === 'moto' ? 'Control tracción / Anti-Wheelie' : 'Ayudas de tracción',
              TRACTION_ASSISTS,
              draft.tractionAssistId,
              (id) => onChangeDraft((p) => ({ ...p, tractionAssistId: id }))
            )
          )}
        </div>
      );
    }

    if (step === 'chasis') {
      return (
        <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
          <div className="flex items-center gap-1 rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-1">
            {[
              { id: 'suspension', label: 'Suspensión' },
              { id: 'frenos', label: 'Frenos' },
              { id: 'tamanos', label: 'Discos' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setChassisTab(t.id as 'suspension' | 'frenos' | 'tamanos')}
                className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                  chassisTab === t.id ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {chassisTab === 'suspension' && (
            <>
              {renderCycleCard(
                vehicleType === 'moto' ? 'Horquilla delantera / Öhlins' : 'Suspensión',
                SUSPENSIONS,
                draft.suspensionId,
                (id) => onChangeDraft((p) => ({ ...p, suspensionId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Basculante trasero' : 'Barra estabilizadora',
                SWAY_BAR_OPTIONS,
                draft.swayBarId ?? 'std',
                (id) => onChangeDraft((p) => ({ ...p, swayBarId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Manillar / Semimanillares' : 'Dirección',
                STEERING_OPTIONS,
                draft.steeringId ?? 'hydraulic',
                (id) => onChangeDraft((p) => ({ ...p, steeringId: id }))
              )}
            </>
          )}

          {chassisTab === 'frenos' && (
            <>
              {renderCycleCard('Frenos traseros', BRAKE_TYPES, draft.rearBrakeId, (id) =>
                onChangeDraft((p) => ({ ...p, rearBrakeId: id }))
              )}
              {renderCycleCard('Frenos delanteros', BRAKE_TYPES, draft.frontBrakeId, (id) =>
                onChangeDraft((p) => ({ ...p, frontBrakeId: id }))
              )}
              {renderCycleCard('Pinza trasera', BRAKE_CALIPERS, draft.rearCaliperId, (id) =>
                onChangeDraft((p) => ({ ...p, rearCaliperId: id }))
              )}
              {renderCycleCard('Pinza delantera', BRAKE_CALIPERS, draft.frontCaliperId, (id) =>
                onChangeDraft((p) => ({ ...p, frontCaliperId: id }))
              )}
              {renderCycleCard('Latiguillos y líquido', BRAKE_LINE_OPTIONS, draft.brakeLineId ?? 'rubber', (id) =>
                onChangeDraft((p) => ({ ...p, brakeLineId: id }))
              )}
              {renderCycleCard('Refrigeración frenos', BRAKE_COOLING_OPTIONS, draft.brakeCoolingId ?? 'none', (id) =>
                onChangeDraft((p) => ({ ...p, brakeCoolingId: id }))
              )}
              <button
                type="button"
                onClick={triggerBrakeTest}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-orange-400/60 bg-orange-600/25 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-orange-100 transition-colors hover:bg-orange-600/40 active:scale-95"
              >
                <Disc className="h-3.5 w-3.5" />
                Probar frenos (100→0)
              </button>
            </>
          )}

          {chassisTab === 'tamanos' && (
            <>
              {[
                { label: 'Tamaño disco trasero', key: 'rearDiscMm' as const, value: draft.rearDiscMm },
                { label: 'Tamaño disco delantero', key: 'frontDiscMm' as const, value: draft.frontDiscMm },
              ].map((d) => (
                <div key={d.key} className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{d.label}</span>
                    <span className="font-mono font-bold text-white tabular-nums">{d.value} mm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClickSound();
                        const next = Math.max(190, d.value - 10);
                        onChangeDraft((p) => ({ ...p, [d.key]: next }));
                        flashChange(`${d.label}: ${next} mm`);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="range"
                      min={190}
                      max={450}
                      step={5}
                      value={d.value}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        onChangeDraft((p) => ({ ...p, [d.key]: next }));
                        flashChange(`${d.label}: ${next} mm`);
                      }}
                      className="flex-1 accent-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onClickSound();
                        const next = Math.min(450, d.value + 10);
                        onChangeDraft((p) => ({ ...p, [d.key]: next }));
                        flashChange(`${d.label}: ${next} mm`);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded border border-slate-600 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Reparto delantero</span>
                  <span className="font-mono font-bold text-sky-300 tabular-nums">{draft.brakeBalance ?? 64}%</span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={80}
                  value={draft.brakeBalance ?? 64}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    onChangeDraft((p) => ({ ...p, brakeBalance: next }));
                  }}
                  className="w-full accent-orange-400"
                />
                <div className="mt-0.5 flex justify-between text-[9px] text-slate-400">
                  <span>Trasero</span>
                  <span>Óptimo 64%</span>
                  <span>Delantero</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-2.5 text-center">
                  <p className="text-[9px] uppercase text-slate-400">Eficiencia</p>
                  <p
                    className={`font-mono text-xl font-bold tabular-nums ${
                      specs.brakeEfficiency < 50 ? 'text-rose-400' : specs.brakeEfficiency < 70 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {specs.brakeEfficiency}%
                  </p>
                </div>
                <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-2.5 text-center">
                  <p className="text-[9px] uppercase text-slate-400">100→0 km/h</p>
                  <p className="font-mono text-xl font-bold text-sky-300 tabular-nums">
                    {(specs.braking100To0M ?? 34.0).toFixed(1)}m
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={triggerBrakeTest}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-orange-400/60 bg-orange-600/25 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-orange-100 transition-colors hover:bg-orange-600/40 active:scale-95"
              >
                <Disc className="h-3.5 w-3.5" />
                Calentar discos
              </button>
            </>
          )}
        </div>
      );
    }

    if (step === 'neumaticos') {
      return (
        <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
          <div className="flex items-center gap-1 rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-1">
            <button
              type="button"
              onClick={() => setTireTab('proveedor')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                tireTab === 'proveedor' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Proveedor
            </button>
            <button
              type="button"
              onClick={() => setTireTab('tipo')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                tireTab === 'tipo' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Neumáticos
            </button>
          </div>

          {tireTab === 'proveedor' ? (
            <div className="space-y-2 overflow-y-auto">
              {TIRE_SUPPLIERS.map((sup) => {
                const active = draft.tireSupplierId === sup.id;
                return (
                  <button
                    key={sup.id}
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, tireSupplierId: sup.id }));
                      flashChange(`Neumáticos: ${sup.name}`);
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-950/75 ring-1 ring-sky-400/60'
                        : 'border-slate-700 bg-[#0b1522]/85 hover:border-slate-500'
                    }`}
                  >
                    <p
                      className="font-display text-sm font-extrabold tracking-widest"
                      style={{ color: sup.accent }}
                    >
                      {sup.name}
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-1 text-[10px] font-medium">
                      <div className="space-y-0.5 text-emerald-400">
                        {sup.pros.map((pro) => (
                          <div key={pro}>▲ {pro}</div>
                        ))}
                      </div>
                      <div className="space-y-0.5 text-rose-400">
                        {sup.cons.map((con) => (
                          <div key={con}>▼ {con}</div>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            renderCycleCard('Tipo de neumáticos', TIRE_TYPES, draft.tireTypeId, (id) =>
              onChangeDraft((p) => ({ ...p, tireTypeId: id }))
            )
          )}
        </div>
      );
    }

    if (step === 'interior') {
      return (
        <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
          <div className="flex items-center gap-1 rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-1">
            <button
              type="button"
              onClick={() => setInteriorTab('interior')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                interiorTab === 'interior' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Interior
            </button>
            <button
              type="button"
              onClick={() => setInteriorTab('equipamiento')}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                interiorTab === 'equipamiento' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Equipamiento
            </button>
          </div>

          {interiorTab === 'interior' ? (
            <>
              {renderCycleCard(
                vehicleType === 'moto' ? 'Carenado / Cúpula' : 'Interior',
                INTERIOR_LEVELS,
                draft.interiorLevelId,
                (id) => onChangeDraft((p) => ({ ...p, interiorLevelId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Tapizado asiento' : 'Material interior',
                INTERIOR_MATERIALS,
                draft.interiorMaterialId,
                (id) => onChangeDraft((p) => ({ ...p, interiorMaterialId: id }))
              )}
              <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
                <p className="mb-2 text-[11px] font-medium text-slate-400">
                  {vehicleType === 'moto' ? 'Plazas del asiento' : 'Número de asientos'}
                </p>
                <div className={`grid gap-1.5 ${vehicleType === 'moto' ? 'grid-cols-2' : 'grid-cols-4'}`}>
                  {(vehicleType === 'moto' ? [1, 2] : [2, 4, 5, 7]).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => {
                        onClickSound();
                        onChangeDraft((p) => ({ ...p, seats: cnt }));
                        flashChange(
                          vehicleType === 'moto'
                            ? `Asiento: ${cnt === 1 ? 'Monoplaza' : 'Biplaza'}`
                            : `Plazas: ${cnt}`
                        );
                      }}
                      className={`rounded border py-1.5 font-mono text-xs font-bold ${
                        draft.seats === cnt
                          ? 'border-sky-400 bg-sky-600 text-white'
                          : 'border-slate-700 bg-slate-800 text-slate-300'
                      }`}
                    >
                      {vehicleType === 'moto' ? (cnt === 1 ? 'Monoplaza' : 'Biplaza') : cnt}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {renderCycleCard(
                vehicleType === 'moto' ? 'Maletas / Puños calef.' : 'Funciones interiores',
                INTERIOR_FEATURES,
                draft.interiorFeaturesId,
                (id) => onChangeDraft((p) => ({ ...p, interiorFeaturesId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Cuadro TFT / GPS' : 'Entretenimiento',
                ENTERTAINMENT_OPTIONS,
                draft.entertainmentId,
                (id) => onChangeDraft((p) => ({ ...p, entertainmentId: id }))
              )}
              {renderCycleCard(
                vehicleType === 'moto' ? 'Intercomunicador / Audio' : 'Acústica',
                ACOUSTICS_OPTIONS,
                draft.acousticsId,
                (id) => onChangeDraft((p) => ({ ...p, acousticsId: id }))
              )}
            </>
          )}
        </div>
      );
    }

    if (step === 'finalizar') {
      const unitProfit = draft.salePrice - specs.productionCost;
      const prodTier: ProductionTier = draft.productionTier ?? 'media';
      const mktTier: MarketingTier = draft.marketingTier ?? 'local';
      const prodCfg = PRODUCTION_TIERS[prodTier];
      const mktCfg = MARKETING_TIERS[mktTier];
      const toolingTotal = Math.round(specs.toolingCost * prodCfg.toolingMult);
      const upfrontCost = toolingTotal + mktCfg.cost;
      const canAfford = company.money >= upfrontCost;
      const canLaunch = specs.engineFits && canAfford && draft.classes.length > 0;

      return (
        <div className="flex max-h-full w-60 shrink-0 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-600/50 bg-[#0b1522]/90 p-3 lg:w-68 xl:w-76 xl:p-3.5">
          <div className="space-y-2">
            <MeterBar icon={<Compass className="h-3.5 w-3.5" />} label="Manejabilidad" value={specs.handling} />
            <MeterBar icon={<Mountain className="h-3.5 w-3.5" />} label="Todoterreno" value={specs.offroad} />
            <MeterBar icon={<Armchair className="h-3.5 w-3.5" />} label="Comodidad" value={specs.comfort} />
            <MeterBar icon={<Diamond className="h-3.5 w-3.5" />} label="Prestigio" value={specs.prestige} />
            <MeterBar icon={<Flame className="h-3.5 w-3.5" />} label="Atractivo" value={specs.appeal} />
          </div>

          <div className="border-t border-slate-700/70 pt-2.5">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-slate-400">Valoración estimada</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {launchEval.ratingScore.toFixed(1)} / 10
              </span>
            </div>
            <p className="text-[11px] leading-snug text-slate-300">{launchEval.criticsNote}</p>
          </div>

          <div className="space-y-2 border-t border-slate-700/70 pt-2.5">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Volumen de producción
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(['pequena', 'media', 'industrial'] as ProductionTier[]).map((tier) => {
                  const cfg = PRODUCTION_TIERS[tier];
                  const active = prodTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        onClickSound();
                        onChangeDraft((p) => ({ ...p, productionTier: tier }));
                        flashChange(`Producción: ${cfg.label}`);
                      }}
                      className={`rounded border px-1.5 py-1.5 text-center transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-600/40 text-white'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">{cfg.label}</div>
                      <div className="font-mono text-[9px] text-slate-300 tabular-nums">
                        ×{cfg.volumeMult.toFixed(2)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Campaña de marketing
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(['local', 'nacional', 'global'] as MarketingTier[]).map((tier) => {
                  const cfg = MARKETING_TIERS[tier];
                  const active = mktTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        onClickSound();
                        onChangeDraft((p) => ({ ...p, marketingTier: tier }));
                        flashChange(`Marketing: ${cfg.label}`);
                      }}
                      className={`rounded border px-1.5 py-1.5 text-center transition-colors ${
                        active
                          ? 'border-emerald-400 bg-emerald-600/35 text-white'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-bold">{cfg.label}</div>
                      <div className="font-mono text-[9px] text-emerald-300 tabular-nums">
                        {cfg.cost === 0 ? 'Gratis' : `$${formatMoney(cfg.cost)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-slate-700/70 pt-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Precio de venta</span>
              <span className="font-mono font-bold text-white tabular-nums">
                $ {formatMoney(draft.salePrice)}
              </span>
            </div>
            <input
              type="range"
              min={Math.max(6000, Math.round(specs.productionCost * 0.9))}
              max={Math.round(specs.productionCost * 3.2)}
              step={500}
              value={draft.salePrice}
              onChange={(e) => {
                const next = Number(e.target.value);
                onChangeDraft((p) => ({ ...p, salePrice: next }));
                flashChange(`Precio venta: $ ${formatMoney(next)}`);
              }}
              className="w-full accent-emerald-400"
            />
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Margen por unidad</span>
              <span className={`font-mono font-semibold tabular-nums ${unitProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {unitProfit >= 0 ? '+' : ''}$ {formatMoney(unitProfit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Inversión inicial</span>
              <span className={`font-mono font-semibold tabular-nums ${canAfford ? 'text-slate-200' : 'text-rose-400'}`}>
                $ {formatMoney(upfrontCost)}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={!canLaunch}
            onClick={onLaunchCar}
            className={`mt-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wider shadow-lg transition-colors ${
              canLaunch
                ? 'bg-[#1c75bc] text-white hover:bg-[#16609c]'
                : 'cursor-not-allowed bg-slate-700 text-slate-400'
            }`}
          >
            <Check className="h-4 w-4" />
            {!specs.engineFits
              ? 'Motor muy grande'
              : !canAfford
                ? 'Fondos insuficientes'
                : 'Lanzar al mercado'}
          </button>
        </div>
      );
    }

    if (step === 'aerodinamica') {
      return (
        <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
          {renderCycleCard('Aerodinámica activa', ACTIVE_AERO_OPTIONS, draft.activeAeroId ?? 'fixed', (id) =>
            onChangeDraft((p) => ({ ...p, activeAeroId: id }))
          )}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Túnel de viento
            </p>
            <div className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Vel. máxima</span>
                <span className="font-mono font-bold text-white tabular-nums">{specs.topSpeedKmh} km/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">0-100 km/h</span>
                <span className="font-mono font-bold text-sky-300 tabular-nums">{specs.zeroToHundred} s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Manejabilidad</span>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">{specs.handling}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Pérdida tracción</span>
                <span className={`font-mono font-bold tabular-nums ${specs.tractionLossPct > 20 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {specs.tractionLossPct}%
                </span>
              </div>
            </div>
          </div>
          {renderCycleCard('Faros / Iluminación', HEADLIGHT_OPTIONS, draft.headlightsId ?? 'halogen', (id) =>
            onChangeDraft((p) => ({ ...p, headlightsId: id }))
          )}
        </div>
      );
    }

    if (step === 'apariencia') {
      const tintColor = draft.windowTintColor ?? '#0f172a';
      const tintOpacity = draft.windowTintOpacity ?? 0;
      const underglow = draft.underglowColor ?? '';
      const rimTint = draft.rimTintId ?? 'oem';
      const livery = draft.liveryId ?? 'clean';
      const stance = draft.stanceId ?? 'stock';
      const activeTurbo = TURBO_KIT_OPTIONS.find((t) => t.id === (draft.turboKitId ?? 'none')) ?? TURBO_KIT_OPTIONS[0];
      const turboGainPct = Math.round(((activeTurbo.powerMod ?? 1) - 1) * 100);

      return (
        <div className="flex max-h-full w-60 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-68 xl:w-76">
          {/* Turbo / Sobrealimentación */}
          {renderCycleCard('Turbo / Potencia', TURBO_KIT_OPTIONS, draft.turboKitId ?? 'none', (id) =>
            onChangeDraft((p) => ({ ...p, turboKitId: id }))
          )}
          {turboGainPct > 0 && (
            <div className="-mt-1 flex items-center justify-between rounded-md border border-amber-400/40 bg-amber-500/12 px-2.5 py-1 text-[11px]">
              <span className="font-semibold text-amber-200">Boost activo</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">+{turboGainPct}% CV · Llama escape</span>
            </div>
          )}

          {/* Color y polarizado de ventanas */}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-2.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Ventanas / Polarizado
              </span>
              <span className="font-mono text-[11px] font-bold text-sky-300 tabular-nums">{tintOpacity}%</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {WINDOW_TINT_PRESETS.map((preset) => {
                const active = tintColor.toLowerCase() === preset.color.toLowerCase() && tintOpacity === preset.opacity;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({
                        ...p,
                        windowTintColor: preset.color,
                        windowTintOpacity: preset.opacity,
                      }));
                      flashChange(`Ventanas: ${preset.name}`);
                    }}
                    className={`h-6 rounded border transition-transform active:scale-95 ${
                      active ? 'scale-105 border-white ring-1 ring-sky-400' : 'border-slate-600/80 hover:border-slate-300'
                    }`}
                    style={{
                      background:
                        preset.opacity === 0
                          ? 'linear-gradient(135deg, #e0f2fe 0%, #94a3b8 100%)'
                          : preset.color,
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <label className="flex shrink-0 cursor-pointer items-center gap-1 rounded border border-slate-600 bg-slate-800/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-sky-400">
                <input
                  type="color"
                  value={tintColor}
                  onChange={(e) => {
                    const col = e.target.value;
                    onChangeDraft((p) => ({
                      ...p,
                      windowTintColor: col,
                      windowTintOpacity: Math.max(45, p.windowTintOpacity ?? 55),
                    }));
                  }}
                  className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                Libre
              </label>
              <input
                type="range"
                min={0}
                max={95}
                value={tintOpacity}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  onChangeDraft((p) => ({ ...p, windowTintOpacity: next }));
                }}
                className="flex-1 accent-sky-400"
                title="Intensidad del polarizado"
              />
            </div>
          </div>

          {/* Color de Rines */}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-2.5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
              Color de rines
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {RIM_TINT_OPTIONS.map((opt) => {
                const active = rimTint === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.name}
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, rimTintId: opt.id }));
                      flashChange(`Rines: ${opt.name}`);
                    }}
                    className={`flex h-6 items-center justify-center rounded border transition-transform active:scale-95 ${
                      active ? 'scale-105 border-white ring-1 ring-sky-400' : 'border-slate-600/80 hover:border-slate-300'
                    }`}
                    style={{ backgroundColor: opt.color }}
                  >
                    {active && (
                      <Check
                        className={`h-3 w-3 ${
                          opt.id === 'white' || opt.id === 'oem' || opt.id === 'chrome' ? 'text-slate-900' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Neón Inferior (Underglow) */}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-2.5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
              Luz neón inferior
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {UNDERGLOW_PRESETS.map((opt) => {
                const active = underglow === opt.color;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.name}
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, underglowColor: opt.color }));
                      flashChange(`Neón: ${opt.name}`);
                    }}
                    className={`flex h-6 items-center justify-center rounded border text-[9px] font-bold transition-transform active:scale-95 ${
                      active ? 'scale-105 border-white ring-1 ring-sky-400' : 'border-slate-600/80 hover:border-slate-300'
                    }`}
                    style={{
                      backgroundColor: opt.color || '#0f172a',
                      boxShadow: opt.color && active ? `0 0 10px ${opt.color}` : undefined,
                    }}
                  >
                    {!opt.color && <span className="text-slate-400">OFF</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vinilo / Franjas / Carbono */}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-2.5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
              Vinilo / Carbono
            </p>
            <div className="grid grid-cols-2 gap-1">
              {LIVERY_OPTIONS.map((opt) => {
                const active = livery === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, liveryId: opt.id }));
                      flashChange(`Diseño: ${opt.name}`);
                    }}
                    className={`rounded border px-2 py-1 text-left text-[10px] font-semibold leading-tight transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-600/40 text-white'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Altura / Stance */}
          <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-2.5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
              Altura / Stance
            </p>
            <div className="grid grid-cols-2 gap-1">
              {STANCE_OPTIONS.map((opt) => {
                const active = stance === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, stanceId: opt.id }));
                      flashChange(`Stance: ${opt.name}`);
                    }}
                    className={`rounded border px-2 py-1 text-left text-[10px] font-semibold leading-tight transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-600/40 text-white'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <StudioBackdrop theme={backdropTheme} nightMode={nightMode}>
      {/* Horizontal Step Breadcrumb Strip + Quick Fusion / Parts Actions */}
      <nav className="flex shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-slate-700/60 bg-[#0b1522]/96 px-2 py-1 lg:px-3 lg:py-1.5">
        <div className="flex items-center gap-0.5 lg:gap-1">
          <span
            className={`mr-1 shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
              vehicleType === 'moto'
                ? 'bg-orange-500/25 text-orange-200 border border-orange-400/40'
                : 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
            }`}
          >
            {vehicleType === 'moto' ? 'Moto' : 'Carro'}
          </span>
          {STEP_ORDER.map((s, idx) => {
            const active = s.id === step;
            const done = idx < stepIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onClickSound();
                  onChangeStep(s.id);
                }}
                className={`flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors lg:px-2.5 lg:text-[11px] ${
                  active
                    ? 'border-b-2 border-sky-400 bg-sky-500/15 text-white'
                    : done
                      ? 'text-sky-300/90 hover:text-white'
                      : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {done && <Check className="h-3 w-3 text-sky-400" />}
                <span>{stepLabel(s.id, s.label)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pl-2">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setShowFusion(true);
            }}
            className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
              hasFusion
                ? 'border-purple-400 bg-purple-600/35 text-purple-100'
                : 'border-purple-400/45 bg-purple-950/50 text-purple-200 hover:bg-purple-900/60'
            }`}
          >
            <Layers className="h-3 w-3" />
            <span>{hasFusion ? 'Fusión activa' : 'Fusionar'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound();
              setShowParts(true);
            }}
            className="flex shrink-0 items-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-950/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-900/60"
          >
            <Wrench className="h-3 w-3" />
            <span>
              {vehicleType === 'moto' ? 'Piezas Moto' : 'Piezas'} ({equippedPartsCount}/{activePartsPoolCount})
            </span>
          </button>
        </div>
      </nav>

      {/* Live Confirmation Badge for Every Control Tap */}
      {changeFeedback && (
        <div
          key={changeFeedback.id}
          className="animate-change-pop pointer-events-none absolute left-1/2 top-12 z-40 flex items-center gap-1.5 rounded-full border border-emerald-400/70 bg-slate-950/96 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-emerald-200 shadow-lg"
        >
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="whitespace-nowrap">{changeFeedback.text}</span>
        </div>
      )}

      {/* Main Step Workspace — free pan up/down & left/right in horizontal */}
      <div className="animate-panel pan-viewport flex min-h-0 flex-1 flex-col p-2 lg:p-3.5">
        {/* STEP 1: CLASIFICACIÓN */}
        {step === 'clasificacion' && (
          <div className="pan-viewport mx-auto flex h-full w-full max-w-6xl min-w-[640px] flex-1 flex-col justify-between gap-2 py-1 lg:gap-4">
            {/* Two target slot bays */}
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((slotIdx) => {
                const cid = draft.classes[slotIdx];
                const cls = CAR_CLASSES.find((c) => c.id === cid);
                return (
                  <div
                    key={slotIdx}
                    className={`relative flex min-h-[82px] flex-col items-center justify-center rounded-xl border p-2.5 text-center transition-colors lg:min-h-[140px] lg:p-5 ${
                      cls
                        ? 'border-sky-400/70 bg-[#102744]/85'
                        : 'border-dashed border-slate-500/50 bg-[#0d1f36]/65'
                    }`}
                  >
                    {cls ? (
                      <button
                        type="button"
                        onClick={() => toggleClass(cls.id)}
                        className="flex flex-col items-center gap-2"
                      >
                        <ClassShape id={cls.id} color={cls.color} />
                        <span className="font-display text-sm font-bold uppercase tracking-wider text-white">
                          {cls.name}
                        </span>
                        <span className="text-[11px] text-slate-300">Toca para quitar</span>
                      </button>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-300">
                          {slotIdx === 0 ? 'Selecciona la clasificación principal' : 'Añade 2.ª tarjeta (opcional)'}
                        </p>
                        {slotIdx === 1 && draft.classes.length === 1 && (
                          <span className="mt-3 rounded bg-rose-900/50 px-3 py-1 text-[11px] text-rose-200">
                            Combina dos segmentos para mayor mercado
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <h2 className="mb-2 font-display text-sm font-bold uppercase tracking-widest text-white lg:mb-3 lg:text-xl">
                {vehicleType === 'moto' ? 'Clasificación de la motocicleta' : 'Clasificación del automóvil'}
              </h2>
              <div className="grid grid-cols-7 gap-1.5 lg:gap-2.5">
                {CAR_CLASSES.map((cls) => {
                  const selected = draft.classes.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => toggleClass(cls.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-1.5 transition-all hover:-translate-y-0.5 lg:gap-2.5 lg:rounded-xl lg:p-3.5 ${
                        selected
                          ? 'border-sky-400 bg-sky-600/35 ring-1 ring-sky-400'
                          : 'border-slate-400/30 bg-slate-500/20 hover:bg-slate-400/30'
                      }`}
                    >
                      <div className="scale-75 lg:scale-100">
                        <ClassShape id={cls.id} color={cls.color} />
                      </div>
                      <span className="truncate text-[9px] font-bold uppercase tracking-wide text-white lg:text-[11px]">
                        {cls.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex justify-center lg:mt-5">
                <button
                  type="button"
                  disabled={draft.classes.length === 0}
                  onClick={goNext}
                  className={`flex min-h-[38px] items-center gap-2 rounded-lg px-7 py-2 text-xs font-bold uppercase tracking-wider shadow-lg lg:min-h-[44px] lg:text-sm ${
                    draft.classes.length > 0
                      ? 'bg-[#1c75bc] text-white hover:bg-[#16609c]'
                      : 'cursor-not-allowed bg-slate-700 text-slate-400'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  Continuar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: CARROCERÍA */}
        {step === 'carroceria' && (
          <div className="pan-viewport mx-auto flex h-full min-h-0 w-full max-w-6xl min-w-[640px] flex-1 flex-col items-center justify-between gap-1 py-0.5">
            {/* Top Bar: Quick Brand Jump + Cost + Active Category */}
            <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => {
                  onClickSound();
                  setShowBrandExplorer(true);
                }}
                className="flex items-center gap-2 rounded-lg border border-amber-400/55 bg-[#0b1522]/92 px-3 py-1.5 text-left transition-all hover:border-amber-300 hover:bg-amber-950/40 active:scale-95"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Marca:
                </span>
                <span className="text-xs font-bold text-white">{currentBrand}</span>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 tabular-nums">
                  {activeBrandIdx + 1}/{brandsList.length}
                </span>
              </button>

              <div className="text-center">
                <p className="text-[9px] font-medium uppercase tracking-wider text-slate-300">
                  Costo de equipamiento
                </p>
                <p className="flex items-center justify-center gap-1 font-mono text-base font-bold text-white tabular-nums lg:text-xl">
                  <Banknote className="h-4 w-4 text-emerald-400" />
                  {formatMoney(specs.toolingCost)}
                </p>
              </div>

              <div className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-sky-200 tabular-nums">
                {vehicleType === 'moto' ? 'Moto' : currentBody.name} · {activeVariant.year} · Motor máx. {specs.bodyCapacityL.toFixed(1)} L
              </div>
            </div>

            {/* Center Stage with MAIN ARROWS = CHANGE CAR BRAND */}
            <div className="relative flex min-h-0 w-full flex-1 items-center justify-between gap-2 lg:gap-4">
              <button
                type="button"
                aria-label="Marca anterior"
                onClick={() => {
                  onClickSound();
                  selectBrandByIdx(activeBrandIdx - 1);
                }}
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-amber-300/70 bg-slate-100/95 text-slate-900 shadow-lg hover:bg-white lg:h-12 lg:w-12"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
                {!bodyUnlocked && (
                  <p className="mb-0.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400 lg:text-base">
                    <Lock className="h-4 w-4" />
                    Carrocería no investigada
                  </p>
                )}
                {bodyUnlocked && (
                  <div className="mb-0.5 flex flex-wrap items-center justify-center gap-2 text-center">
                    <span className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 font-display text-xs font-extrabold uppercase tracking-widest text-amber-200 lg:text-sm">
                      {currentBrand}
                    </span>
                    <p className="font-display text-sm font-bold tracking-wide text-white/95 lg:text-xl">
                      {activeVariant.model}
                      <span className="ml-2 text-xs font-medium text-sky-300 lg:text-sm">
                        · {activeVariant.styleTag}
                      </span>
                    </p>
                  </div>
                )}
                {hasFusion && (
                  <div className="mb-1 rounded-full border border-purple-400/60 bg-purple-950/75 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-200">
                    Fusión modular activa · {draft.name}
                  </div>
                )}
                <div ref={stageRef} className="flex w-full justify-center">
                  {activeVariant.renderKey === 'sedan' ? (
                    <MultiAngleCarView onClickSound={onClickSound} className="max-w-4xl" />
                  ) : (
                    <CarVisualizer
                      bodyId={currentBody.id}
                      renderKey={activeVariant.renderKey}
                      variantScaleX={activeVariant.scaleX}
                      variantScaleY={activeVariant.scaleY}
                      hue={210}
                      sat={6}
                      light={78}
                      hasSpoiler={draft.hasSpoiler}
                      doorStyleId={draft.doorStyleId}
                      stanceId={draft.stanceId}
                      showDoorOverlay={vehicleType === 'car'}
                      mode="body_only"
                      className="max-w-4xl"
                    />
                  )}
                </div>
              </div>

              <button
                type="button"
                aria-label="Siguiente marca"
                onClick={() => {
                  onClickSound();
                  selectBrandByIdx(activeBrandIdx + 1);
                }}
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-amber-300/70 bg-slate-100/95 text-slate-900 shadow-lg hover:bg-white lg:h-12 lg:w-12"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            {/* Bottom Controls: Puertas + SECOND ARROW (Estilo/Modelo de la marca) + Alerón Sí/No + Continuar */}
            <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-700/50 pt-1.5">
              {/* Puertas Selector (solo carros) */}
              {vehicleType === 'car' && (
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-600/60 bg-[#0b1522]/90 px-2 py-1">
                  <button
                    type="button"
                    aria-label="Puerta anterior"
                    onClick={() => {
                      onClickSound();
                      const prevDoor = doorStyleList[(activeDoorIdx - 1 + doorStyleList.length) % doorStyleList.length];
                      onChangeDraft((p) => ({ ...p, doorStyleId: prevDoor.id }));
                      flashChange(`Puertas: ${prevDoor.name}`);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-500 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="w-28 text-center lg:w-32">
                    <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">
                      Puertas ({activeDoorIdx + 1}/{doorStyleList.length})
                    </p>
                    <p className="truncate text-[11px] font-bold text-white">
                      {activeDoor.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Siguiente puerta"
                    onClick={() => {
                      onClickSound();
                      const nextDoor = doorStyleList[(activeDoorIdx + 1) % doorStyleList.length];
                      onChangeDraft((p) => ({ ...p, doorStyleId: nextDoor.id }));
                      flashChange(`Puertas: ${nextDoor.name}`);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-500 bg-slate-800 text-white transition-transform hover:bg-slate-700 active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* SECOND ARROW CAROUSEL: Change real unique MODELO of the brand */}
              <div className="flex items-center gap-1.5 rounded-xl border border-sky-400/65 bg-[#0d1f36]/94 px-2 py-1 shadow-lg">
                <button
                  type="button"
                  aria-label="Modelo anterior"
                  onClick={() => {
                    onClickSound();
                    selectBrandModelByIdx(activeBrandModelIdx - 1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/60 bg-sky-500/20 text-white transition-transform hover:bg-sky-500/40 active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    setShowModelExplorer(true);
                  }}
                  className="flex min-w-[140px] max-w-[235px] flex-col items-center rounded-lg px-2 py-0.5 text-center transition-colors hover:bg-sky-500/15"
                  title={`Explorar los ${brandModelCount} ${brandModelCount === 1 ? 'modelo real' : 'modelos reales'} de ${currentBrand}`}
                >
                  <span className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-widest text-sky-300">
                    <Search className="h-2.5 w-2.5" />
                    Modelo ({activeBrandModelIdx + 1}/{brandModelCount})
                  </span>
                  <span className="w-full truncate font-display text-xs font-bold uppercase tracking-wide text-white lg:text-sm">
                    {activeVariant.model}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="Siguiente modelo"
                  onClick={() => {
                    onClickSound();
                    selectBrandModelByIdx(activeBrandModelIdx + 1);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/60 bg-sky-500/20 text-white transition-transform hover:bg-sky-500/40 active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Alerón / Winglets Sí / No Toggle — hidden completely when the vehicle already has a built-in wing */}
              {!hasBuiltInSpoiler && (
                <div className="flex items-center gap-1 rounded-xl border border-slate-600/60 bg-[#0b1522]/90 p-1">
                  <span className="px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-300">
                    {vehicleType === 'moto' ? 'Winglets' : 'Alerón'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, hasSpoiler: true }));
                      flashChange(vehicleType === 'moto' ? 'Winglets: Activados' : 'Alerón: Activado');
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition-all active:scale-95 ${
                      draft.hasSpoiler
                        ? 'bg-emerald-500 text-slate-950 shadow'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    Sí
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onChangeDraft((p) => ({ ...p, hasSpoiler: false }));
                      flashChange(vehicleType === 'moto' ? 'Winglets: Quitados' : 'Alerón: Quitado');
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition-all active:scale-95 ${
                      !draft.hasSpoiler
                        ? 'bg-rose-500 text-white shadow'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    No
                  </button>
                </div>
              )}

              {/* Continue Button */}
              {bodyUnlocked ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="flex min-h-[38px] items-center gap-2 rounded-lg bg-[#1c75bc] px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:bg-[#16609c] lg:min-h-[40px]"
                >
                    <Check className="h-4 w-4" />
                    Continuar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGoToResearch}
                    className="flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-gradient-to-b from-slate-100 to-slate-300 px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 shadow hover:brightness-105"
                  >
                    <FlaskConical className="h-4 w-4 text-sky-600" />
                    Ir a investigación
                  </button>
                )}
            </div>
          </div>
        )}

        {/* STEP 3: SEGURIDAD */}
        {step === 'seguridad' && (
          <div className="flex h-full min-h-0 min-w-[680px] flex-1 flex-col justify-between gap-2">
            <div className="flex min-h-0 flex-1 flex-row items-center gap-3">
              <div className="flex flex-1 flex-col items-center justify-center">
                <div className="mb-2 flex items-center gap-8 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Precio de coste</p>
                    <p className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
                      $ {formatMoney(specs.productionCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">Equipamiento</p>
                    <p className="font-mono text-lg font-bold text-white tabular-nums">
                      $ {formatMoney(specs.toolingCost)}
                    </p>
                  </div>
                </div>
                <div ref={stageRef} className="flex w-full justify-center">
                  <CarVisualizer
                    bodyId={draft.bodyId}
                    renderKey={activeVariant.renderKey}
                    variantScaleX={activeVariant.scaleX}
                    variantScaleY={activeVariant.scaleY}
                    hue={draft.paintHue}
                    sat={draft.paintSat}
                    light={draft.paintLight}
                    hasSpoiler={draft.hasSpoiler}
                    doorStyleId={draft.doorStyleId}
                    stanceId={draft.stanceId}
                    mode="chassis_naked"
                    className="max-w-4xl"
                  />
                </div>
              </div>

              <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
                {renderCycleCard(
                  vehicleType === 'moto' ? 'Frenos ABS Moto' : 'Airbags',
                  AIRBAGS,
                  draft.airbagId,
                  (id) => onChangeDraft((p) => ({ ...p, airbagId: id }))
                )}
                {renderCycleCard(
                  vehicleType === 'moto' ? 'Defensas y Sliders' : 'Seguridad pasiva',
                  PASSIVE_SAFETY,
                  draft.passiveSafetyId,
                  (id) => onChangeDraft((p) => ({ ...p, passiveSafetyId: id }))
                )}
                {renderCycleCard(
                  vehicleType === 'moto' ? 'Amortiguador dirección' : 'Jaula / Refuerzos',
                  ROLL_CAGE_OPTIONS,
                  draft.rollCageId ?? 'none',
                  (id) => onChangeDraft((p) => ({ ...p, rollCageId: id }))
                )}
                {renderCycleCard(
                  vehicleType === 'moto' ? 'IMU 6 ejes / Radar' : 'ADAS / Asistencia',
                  ADAS_OPTIONS,
                  draft.adasId ?? 'none',
                  (id) => onChangeDraft((p) => ({ ...p, adasId: id }))
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-700/50 pt-2">
              <div className="flex flex-wrap justify-center gap-2">
                {BODY_MATERIALS.map((mat) => {
                  const locked = mat.researchId && !unlocked.includes(mat.researchId);
                  const active = draft.bodyMaterialId === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      disabled={Boolean(locked)}
                      onClick={() => {
                        onClickSound();
                        onChangeDraft((p) => ({ ...p, bodyMaterialId: mat.id }));
                        flashChange(`Material: ${mat.name}`);
                      }}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-all active:scale-95 ${
                        active
                          ? 'border-sky-400 bg-sky-600/40 text-white'
                          : locked
                            ? 'cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-500'
                            : 'border-slate-600/60 bg-slate-800/80 text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="font-bold">{mat.name}</div>
                      <div className="font-mono text-[10px] text-slate-300">
                        {locked ? 'I+D requerido' : `${(mat.weight ?? 0) >= 0 ? '+' : ''}${mat.weight ?? 0} kg`}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-6">
                <MeterBar icon={<ShieldCheck className="h-3.5 w-3.5" />} label="Seguridad" value={specs.safety} />
                <div className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">Peso total</p>
                  <p className="font-mono text-sm font-bold text-white tabular-nums">{specs.weightKg} kg</p>
                </div>
                <button
                  type="button"
                  onClick={goNext}
                  className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1c75bc] px-6 py-2 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#16609c]"
                >
                  <Check className="h-4 w-4" />
                  Continuar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: MOTOR */}
        {step === 'motor' && (
          <div className="flex h-full min-h-0 min-w-[680px] flex-1 flex-row items-center gap-3">
            {renderSpecsColumn()}

            <div className="flex flex-1 flex-col items-center justify-center">
              <p className="text-[11px] font-medium uppercase tracking-widest text-sky-200/80">
                Coste del motor
              </p>
              <p className="mb-2 font-mono text-xl font-bold text-emerald-300 tabular-nums">
                $ {formatMoney(engineSpecs.cost)}
              </p>

              <div ref={stageRef} className="flex justify-center">
                <EngineVisualizer
                  layout={activeEngine.layout}
                  aspirationId={activeEngine.aspirationId}
                  blockMaterialId={activeEngine.blockMaterialId}
                  sealed={activeEngine.sealed}
                  className="my-2 drop-shadow-[0_16px_28px_rgba(0,0,0,0.45)]"
                />
              </div>

              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    const prev = company.engines[(currentEngIdx - 1 + company.engines.length) % company.engines.length];
                    onChangeDraft((p) => ({ ...p, engineId: prev.id }));
                    flashChange(`Motor: ${prev.name}`);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/60 bg-slate-200 text-slate-900 transition-transform hover:bg-white active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="text-center">
                  <span className="rounded bg-slate-900/70 px-2.5 py-0.5 font-mono text-xs text-slate-300 tabular-nums">
                    {currentEngIdx + 1} / {company.engines.length}
                  </span>
                  <p className="mt-1 font-display text-lg font-bold uppercase tracking-wide text-white">
                    {activeEngine.name}
                  </p>
                  <p className="font-mono text-[11px] text-sky-300">
                    {activeEngine.layout} · {engineSpecs.powerHp} CV · {engineSpecs.torqueNm} Nm
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    const next = company.engines[(currentEngIdx + 1) % company.engines.length];
                    onChangeDraft((p) => ({ ...p, engineId: next.id }));
                    flashChange(`Motor: ${next.name}`);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-400/60 bg-slate-200 text-slate-900 transition-transform hover:bg-white active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClickSound();
                    onOpenEngineCreator();
                  }}
                  className="flex items-center gap-2 rounded-lg border border-slate-300 bg-gradient-to-b from-slate-100 to-slate-300 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-900 shadow hover:brightness-105"
                >
                  <Wrench className="h-4 w-4" />
                  Crear motor
                </button>

                {company.engines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteEngine(activeEngine.id)}
                    aria-label="Eliminar motor"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-rose-500/40 bg-rose-950/50 text-rose-300 hover:bg-rose-900/70"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex max-h-full w-56 shrink-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:w-64 xl:w-72">
              <div className="flex items-center gap-1 rounded-lg border border-slate-600/50 bg-[#0b1522]/90 p-1">
                <button
                  type="button"
                  onClick={() => setMotorRightTab('motor')}
                  className={`flex-1 rounded py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                    motorRightTab === 'motor' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Bloque
                </button>
                <button
                  type="button"
                  onClick={() => setMotorRightTab('piezas')}
                  className={`flex-1 rounded py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                    motorRightTab === 'piezas' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Piezas motor
                </button>
              </div>

              {motorRightTab === 'motor' ? (
                <div className="rounded-lg border border-slate-600/50 bg-[#0b1522]/85 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                    Capacidad de carrocería
                  </p>
                  <div className="mt-2 flex items-center gap-2 font-mono text-xs tabular-nums">
                    <span className={specs.engineFits ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-bold'}>
                      {engineSpecs.volumeL.toFixed(2)} L
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full ${specs.engineFits ? 'bg-emerald-400' : 'bg-rose-500'}`}
                        style={{
                          width: `${Math.min(100, (engineSpecs.volumeL / specs.bodyCapacityL) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-slate-300">{specs.bodyCapacityL.toFixed(1)} L</span>
                  </div>
                  {!specs.engineFits && (
                    <p className="mt-2 text-[11px] text-rose-300">
                      Este motor excede el vano motor de {activeVariant.brand} {activeVariant.model}. Elige uno más compacto o cambia de modelo.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {renderCycleCard('Escape', EXHAUST_OPTIONS, draft.exhaustId ?? 'std', (id) =>
                    onChangeDraft((p) => ({ ...p, exhaustId: id }))
                  )}
                  {renderCycleCard('Embrague', CLUTCH_OPTIONS, draft.clutchId ?? 'organic', (id) =>
                    onChangeDraft((p) => ({ ...p, clutchId: id }))
                  )}
                  {renderCycleCard('Refrigeración', COOLING_OPTIONS, draft.coolingId ?? 'basic', (id) =>
                    onChangeDraft((p) => ({ ...p, coolingId: id }))
                  )}
                  {renderCycleCard('ECU / Inyección', ECU_OPTIONS, draft.ecuId ?? 'efi', (id) =>
                    onChangeDraft((p) => ({ ...p, ecuId: id }))
                  )}
                  {renderCycleCard('Distribución', VALVETRAIN_OPTIONS, draft.valvetrainId ?? 'dohc', (id) =>
                    onChangeDraft((p) => ({ ...p, valvetrainId: id }))
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={!specs.engineFits}
                onClick={() => {
                  onInstallSound();
                  goNext();
                }}
                className={`mt-auto flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold uppercase tracking-wider shadow-lg ${
                  specs.engineFits
                    ? 'bg-[#1c75bc] text-white hover:bg-[#16609c]'
                    : 'cursor-not-allowed bg-slate-700 text-slate-400'
                }`}
              >
                <Check className="h-4 w-4" />
                Instalar motor
              </button>
            </div>
          </div>
        )}

        {/* STEPS 5..11: SHARED CAR STAGE LAYOUT */}
        {step !== 'clasificacion' && step !== 'carroceria' && step !== 'seguridad' && step !== 'motor' && (
          <div className="flex h-full min-h-0 min-w-max flex-1 flex-row items-stretch justify-between gap-2.5 lg:min-w-0 lg:gap-4">
            {renderSpecsColumn()}

            {/* Center Car Stage */}
            <div className="pan-viewport flex min-h-0 min-w-[340px] flex-1 flex-col items-center justify-between gap-1.5">
              <div className="flex shrink-0 flex-col items-center">
                <div className="rounded-lg border border-slate-500/40 bg-[#0b1522]/96 px-3.5 py-1 text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-widest text-slate-300 lg:text-[10px]">
                    Precio de coste
                  </p>
                  <p className="font-mono text-sm font-bold text-emerald-400 tabular-nums lg:text-lg">
                    $ {formatMoney(specs.productionCost)}
                  </p>
                </div>
                {specs.tractionLossPct >= 22 && step === 'apariencia' && (
                  <div className="mt-2 rounded border border-amber-400/70 bg-amber-950/95 px-3 py-1 text-xs font-semibold text-amber-200">
                    Pérdida de tracción: {specs.tractionLossPct}%. Mejora los neumáticos o reduce la potencia.
                  </div>
                )}
              </div>

              <div className="relative flex w-full max-w-4xl flex-col items-center">
                {step === 'aerodinamica' && (
                  <div className="mb-1 flex w-full items-center justify-between px-4 text-center">
                    <div>
                      <p className="flex items-center gap-1 font-mono text-2xl font-bold text-white tabular-nums">
                        <ArrowUp className="h-5 w-5 text-slate-200" />
                        {100 - draft.aeroBalance}%
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        Sustentación
                      </p>
                    </div>
                    <div>
                      <p className="flex items-center justify-end gap-1 font-mono text-2xl font-bold text-sky-300 tabular-nums">
                        <ArrowDown className="h-5 w-5 text-sky-300" />
                        {draft.aeroBalance}%
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                        Fuerza de apoyo
                      </p>
                    </div>
                  </div>
                )}

                {/* Interactive Workshop Tools Strip */}
                <div className="mb-1 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-600/55 bg-[#091220]/96 px-2 py-1 shadow-lg">
                  <button
                    type="button"
                    title="Alejar zoom"
                    onClick={() => {
                      onClickSound();
                      setStudioZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400 hover:text-white"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Restablecer zoom"
                    onClick={() => {
                      onClickSound();
                      setStudioZoom(1);
                      setFlipView(false);
                      setOverrideMode(null);
                    }}
                    className="flex h-7 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-1.5 font-mono text-[10px] font-bold text-sky-300 tabular-nums hover:border-sky-400"
                  >
                    {Math.round(studioZoom * 100)}%
                    {(studioZoom !== 1 || flipView || overrideMode) && <RotateCcw className="h-2.5 w-2.5" />}
                  </button>
                  <button
                    type="button"
                    title="Acercar zoom"
                    onClick={() => {
                      onClickSound();
                      setStudioZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))));
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400 hover:text-white"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <span className="mx-0.5 h-4 w-px bg-slate-700" />
                  <button
                    type="button"
                    title="Voltear 180°"
                    onClick={() => {
                      onClickSound();
                      setFlipView((f) => !f);
                    }}
                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold uppercase ${
                      flipView
                        ? 'border-sky-400 bg-sky-600/40 text-white'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">180°</span>
                  </button>
                  <button
                    type="button"
                    title={nightMode ? 'Luces de estudio ON' : 'Modo noche (resalta faros y neón)'}
                    onClick={() => {
                      onClickSound();
                      setNightMode((n) => !n);
                    }}
                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold uppercase ${
                      nightMode
                        ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {nightMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{nightMode ? 'Noche' : 'Día'}</span>
                  </button>
                  <button
                    type="button"
                    title="Cuadrícula de alineación y stance"
                    onClick={() => {
                      onClickSound();
                      setShowGrid((g) => !g);
                    }}
                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold uppercase ${
                      showGrid
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                        : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                  </button>
                  <span className="mx-0.5 h-4 w-px bg-slate-700" />
                  <button
                    type="button"
                    title="Probar frenos (calentar discos)"
                    onClick={triggerBrakeTest}
                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold uppercase transition-transform active:scale-95 ${
                      testBrakeActive
                        ? 'border-orange-400 bg-orange-600/50 text-white'
                        : 'border-orange-500/45 bg-orange-950/50 text-orange-200 hover:bg-orange-900/60'
                    }`}
                  >
                    <Disc className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Frenos</span>
                  </button>
                  <button
                    type="button"
                    title="Probar escape / turbo"
                    onClick={triggerTurboBurst}
                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-bold uppercase transition-transform active:scale-95 ${
                      testTurboActive
                        ? 'border-sky-400 bg-sky-600/50 text-white'
                        : 'border-sky-500/45 bg-sky-950/50 text-sky-200 hover:bg-sky-900/60'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Escape</span>
                  </button>
                  <span className="mx-0.5 hidden h-4 w-px bg-slate-700 lg:inline-block" />
                  <div className="hidden items-center gap-0.5 lg:flex">
                    {(
                      [
                        { id: null, label: 'Auto' },
                        { id: 'normal' as VisualizerMode, label: 'Normal' },
                        { id: 'jack_stands_xray' as VisualizerMode, label: 'RX' },
                        { id: 'wind_tunnel' as VisualizerMode, label: 'Aire' },
                      ]
                    ).map((vm) => {
                      const active = overrideMode === vm.id;
                      return (
                        <button
                          key={vm.label}
                          type="button"
                          onClick={() => {
                            onClickSound();
                            setOverrideMode(vm.id);
                          }}
                          className={`rounded px-1.5 py-1 text-[9px] font-bold uppercase ${
                            active
                              ? 'bg-sky-600 text-white'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {vm.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div ref={stageRef} className="flex w-full justify-center">
                  <CarVisualizer
                    bodyId={draft.bodyId}
                    renderKey={activeVariant.renderKey}
                    variantScaleX={activeVariant.scaleX}
                    variantScaleY={activeVariant.scaleY}
                    hue={draft.paintHue}
                    sat={draft.paintSat}
                    light={draft.paintLight}
                    finishId={draft.paintFinishId}
                    rimStyleId={draft.rimStyleId}
                    suspensionId={draft.suspensionId}
                    frontDiscMm={draft.frontDiscMm}
                    rearDiscMm={draft.rearDiscMm}
                    frontBrakeId={draft.frontBrakeId}
                    rearBrakeId={draft.rearBrakeId}
                    frontCaliperId={draft.frontCaliperId}
                    rearCaliperId={draft.rearCaliperId}
                    headlightsId={draft.headlightsId}
                    exhaustId={draft.exhaustId}
                    aeroBalance={draft.aeroBalance}
                    seats={draft.seats}
                    interiorMaterialId={draft.interiorMaterialId}
                    hasSpoiler={draft.hasSpoiler}
                    doorStyleId={draft.doorStyleId}
                    turboKitId={draft.turboKitId}
                    windowTintColor={draft.windowTintColor}
                    windowTintOpacity={draft.windowTintOpacity}
                    underglowColor={draft.underglowColor}
                    rimTintId={draft.rimTintId}
                    liveryId={draft.liveryId}
                    stanceId={draft.stanceId}
                    zoom={studioZoom}
                    flipView={flipView}
                    brakeGlow={testBrakeActive}
                    turboBurst={testTurboActive}
                    showGrid={showGrid}
                    nightMode={nightMode}
                    mode={carMode}
                  />
                </div>

                {specs.brakeWarning && (
                  <div className="warning-stripe mt-1 flex items-center gap-2 rounded border border-rose-400/70 px-4 py-1.5 text-xs font-semibold text-white shadow">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{specs.brakeWarning}</span>
                  </div>
                )}
              </div>

              {/* Step-specific bottom strip */}
              <div className="flex w-full shrink-0 flex-row flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-600/45 bg-[#0b1522]/96 px-3 py-2 lg:gap-3 lg:px-4">
                {step === 'apariencia' && (
                  <div className="flex w-full min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                        Color principal · Tono / Saturación / Brillo
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={draft.paintHue}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          onChangeDraft((p) => ({ ...p, paintHue: next }));
                          flashChange(`Tono de pintura: ${next}°`);
                        }}
                        className="h-5 w-full appearance-none rounded-full"
                        style={{
                          background:
                            'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)',
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={draft.paintSat}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            onChangeDraft((p) => ({ ...p, paintSat: next }));
                            flashChange(`Saturación: ${next}%`);
                          }}
                          className="h-4 flex-1 accent-slate-200"
                          title="Saturación"
                        />
                        <input
                          type="range"
                          min={16}
                          max={82}
                          value={draft.paintLight}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            onChangeDraft((p) => ({ ...p, paintLight: next }));
                            flashChange(`Brillo de pintura: ${next}%`);
                          }}
                          className="h-4 flex-1 accent-slate-200"
                          title="Brillo"
                        />
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5 touch-pan-x">
                      {renderCycleCard('Acabado', PAINT_FINISHES, draft.paintFinishId, (id) =>
                        onChangeDraft((p) => ({ ...p, paintFinishId: id }))
                      )}
                      {renderCycleCard('Rines', RIM_STYLES, draft.rimStyleId, (id) =>
                        onChangeDraft((p) => ({ ...p, rimStyleId: id }))
                      )}
                      {renderCycleCard('Faros', HEADLIGHT_OPTIONS, draft.headlightsId ?? 'halogen', (id) =>
                        onChangeDraft((p) => ({ ...p, headlightsId: id }))
                      )}
                      <button
                        type="button"
                        onClick={randomizeAppearance}
                        className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 text-xs font-bold uppercase text-slate-900 whitespace-nowrap hover:bg-white active:scale-95"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        Aleatoria
                      </button>
                    </div>
                  </div>
                )}

                {step === 'aerodinamica' && (
                  <div className="flex w-full max-w-md flex-col gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Balance aerodinámico (Sustentación ↔ Apoyo)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draft.aeroBalance}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        onChangeDraft((p) => ({ ...p, aeroBalance: next }));
                        flashChange(`Apoyo aerodinámico: ${next}%`);
                      }}
                      className="w-full accent-sky-400"
                    />
                    <span className="text-[11px] text-slate-300">
                      Vel. máx. estimada: <strong className="font-mono text-white">{specs.topSpeedKmh} km/h</strong>
                    </span>
                  </div>
                )}

                {step === 'finalizar' && (
                  <div className="flex w-full max-w-md items-center gap-2">
                    <Car className="h-4 w-4 text-sky-300" />
                    <input
                      type="text"
                      maxLength={24}
                      value={draft.name}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, name: e.target.value }))}
                      className="flex-1 rounded-lg border border-slate-500/70 bg-[#0b1522]/90 px-3 py-2 font-display text-sm font-bold uppercase tracking-wide text-white focus:border-sky-400 focus:outline-none"
                      placeholder="Nombre del modelo"
                    />
                  </div>
                )}

                {(step === 'transmision' || step === 'chasis' || step === 'neumaticos') && (
                  <div className="flex items-center gap-6">
                    <MeterBar icon={<Compass className="h-3.5 w-3.5" />} label="Manejabilidad" value={specs.handling} />
                    <MeterBar icon={<Mountain className="h-3.5 w-3.5" />} label="Todoterreno" value={specs.offroad} />
                  </div>
                )}

                {step === 'interior' && (
                  <div className="flex items-center gap-6">
                    <MeterBar icon={<Armchair className="h-3.5 w-3.5" />} label="Comodidad" value={specs.comfort} />
                    <MeterBar icon={<Diamond className="h-3.5 w-3.5" />} label="Prestigio" value={specs.prestige} />
                  </div>
                )}

                {step === 'apariencia' && (
                  <MeterBar icon={<Flame className="h-3.5 w-3.5" />} label="Atractivo" value={specs.appeal} />
                )}

                {step !== 'finalizar' && (
                  <button
                    type="button"
                    onClick={goNext}
                    className="flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1c75bc] px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:bg-[#16609c]"
                  >
                    <Check className="h-4 w-4" />
                    Continuar
                  </button>
                )}
              </div>
            </div>

            {renderRightControls()}
          </div>
        )}
      </div>

      {showParts && (
        <PartsCatalogModal
          vehicleType={vehicleType}
          selectedIds={draft.catalogPartIds ?? []}
          onTogglePart={(partId) => {
            onClickSound();
            const wasEquipped = (draft.catalogPartIds ?? []).includes(partId);
            onChangeDraft((p) => {
              const cur = p.catalogPartIds ?? [];
              const next = cur.includes(partId) ? cur.filter((id) => id !== partId) : [...cur, partId];
              return { ...p, catalogPartIds: next };
            });
            flashChange(wasEquipped ? 'Pieza quitada del vehículo' : 'Pieza instalada correctamente');
          }}
          onClearAll={() => {
            onClickSound();
            onChangeDraft((p) => ({ ...p, catalogPartIds: [] }));
            flashChange('Piezas del catálogo reiniciadas');
          }}
          onClose={() => setShowParts(false)}
        />
      )}

      {showFusion && (
        <FusionModal
          vehicleType={vehicleType}
          baseVariantId={activeVariant.id}
          fusion={draft.fusion}
          onApply={(nextFusion, hybridName) => {
            onInstallSound();
            onChangeDraft((p) => ({
              ...p,
              fusion: nextFusion,
              name: hybridName,
            }));
            flashChange(`Fusión aplicada: ${hybridName}`);
          }}
          onReset={() => {
            onClickSound();
            onChangeDraft((p) => ({
              ...p,
              fusion: undefined,
              name: `${activeVariant.brand} ${activeVariant.model}`,
            }));
            flashChange('Fusión restablecida');
          }}
          onClose={() => setShowFusion(false)}
        />
      )}
      {showBrandExplorer && (
        <BrandExplorerModal
          vehicleType={vehicleType}
          activeBrand={currentBrand}
          onSelectBrand={(brandName) => {
            onClickSound();
            selectBrandByName(brandName);
          }}
          onClose={() => setShowBrandExplorer(false)}
        />
      )}

      {showModelExplorer && (
        <ModelExplorerModal
          vehicleType={vehicleType}
          brand={currentBrand}
          activeVariantId={activeVariant.id}
          onSelectModel={(variant) => {
            onClickSound();
            applyVariant(variant, 'Modelo');
          }}
          onClose={() => setShowModelExplorer(false)}
        />
      )}
    </StudioBackdrop>
  );
};
