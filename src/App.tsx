/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Bike, Car, Loader2, Sparkles, Star, X } from 'lucide-react';
import { WorkshopAudio } from './carGame/audio';
import { HISTORICAL_EVENTS } from './carGame/events';
import { CAR_MODEL_VARIANTS } from './carGame/models100';
import { findAnyVariant, MOTO_MODEL_VARIANTS } from './carGame/motos100';
import {
  computeCarSpecs,
  createDefaultDraft,
  evaluateCarLaunch,
  formatMoney,
  INFINITE_MONEY,
  INFINITE_RP,
  MARKETING_TIERS,
  PRODUCTION_TIERS,
  tickCompanyMonth,
} from './carGame/physics';
import { loadCompany, resetCompany, saveCompany } from './carGame/storage';
import type {
  AppView,
  CarDraft,
  CompanyState,
  CreatorStep,
  EngineDesign,
  LaunchedCar,
  ResearchItem,
  VehicleType,
} from './carGame/types';
import { CarCreatorWizard, STEP_ORDER } from './components/CarCreatorWizard';
import { CarVisualizer } from './components/CarVisualizer';
import { EngineCreatorModal } from './components/EngineCreatorModal';
import { GarageView, StatsView } from './components/GarageAndStatsView';
import { ResearchView } from './components/ResearchView';
import { StreetDriveView } from './components/StreetDriveView';
import { StudioHQ } from './components/StudioHQ';
import { TopBar, type OrientationMode } from './components/TopBar';
import { OfflineIndicator } from './components/PWAInstallButton';

const SPEED_CYCLE = [1, 2, 4, 0];
const ORIENTATION_STORAGE_KEY = 'velox_orientation_v2';
const DLS5_STORAGE_KEY = 'velox_dls5_v1';

export default function App() {
  const [company, setCompany] = useState<CompanyState>(() => loadCompany());
  const [view, setView] = useState<AppView>('hq');
  const [step, setStep] = useState<CreatorStep>('clasificacion');
  const [draft, setDraft] = useState<CarDraft>(() => createDefaultDraft(loadCompany()));
  const [speed, setSpeed] = useState<number>(1);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'success' | 'warn' } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [reviewCar, setReviewCar] = useState<LaunchedCar | null>(null);
  const [showVehiclePicker, setShowVehiclePicker] = useState(false);
  const [streetCarId, setStreetCarId] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [orientationMode, setOrientationMode] = useState<OrientationMode>(() => {
    try {
      const saved = window.localStorage.getItem(ORIENTATION_STORAGE_KEY);
      if (saved === 'horizontal' || saved === 'flipped') return saved;
    } catch {
      // ignore storage errors
    }
    return 'horizontal';
  });
  const [dls5Enabled, setDls5Enabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(DLS5_STORAGE_KEY);
      if (saved === 'false') return false;
    } catch {
      // ignore storage errors
    }
    return true;
  });

  const audioRef = useRef<WorkshopAudio | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const audio = new WorkshopAudio(company.muted);
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
    // Initialize audio once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveCompany(company);
    audioRef.current?.setMuted(company.muted);
  }, [company]);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    setToast({ text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Monthly Simulation Loop when in HQ / Garage / Stats / Research
  const prevEventRef = useRef<string | null | undefined>(company.activeEventId);
  const prevRecallCountRef = useRef<number>(company.cars.filter((c) => c.recallActive).length);

  useEffect(() => {
    if (company.activeEventId && company.activeEventId !== prevEventRef.current) {
      const ev = HISTORICAL_EVENTS.find((e) => e.id === company.activeEventId);
      if (ev) notify(`Evento ${ev.year}: ${ev.title}`, 'info');
    }
    prevEventRef.current = company.activeEventId;

    const recallsNow = company.cars.filter((c) => c.recallActive).length;
    if (recallsNow > prevRecallCountRef.current) {
      audioRef.current?.error();
      notify('¡Llamada a revisión! Revisa el garaje cuanto antes', 'warn');
    }
    prevRecallCountRef.current = recallsNow;
  }, [company.activeEventId, company.cars, notify]);

  useEffect(() => {
    if (speed === 0) return;
    if (view === 'creator' || view === 'engine_creator' || view === 'street') return;

    const intervalMs = speed === 4 ? 1300 : speed === 2 ? 2600 : 4800;
    const id = window.setInterval(() => {
      setCompany((prev) => tickCompanyMonth(prev));
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [speed, view]);

  const handleClickSound = useCallback(() => audioRef.current?.click(), []);
  const handleInstallSound = useCallback(() => audioRef.current?.install(), []);

  const handleCycleSpeed = () => {
    audioRef.current?.click();
    setSpeed((prev) => {
      const idx = SPEED_CYCLE.indexOf(prev);
      return SPEED_CYCLE[(idx + 1) % SPEED_CYCLE.length];
    });
  };

  const handleToggleMute = () => {
    setCompany((prev) => {
      const nextMuted = !prev.muted;
      audioRef.current?.setMuted(nextMuted);
      if (!nextMuted) audioRef.current?.unlock();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleCycleOrientation = () => {
    audioRef.current?.click();
    setOrientationMode((prev) => {
      const next: OrientationMode = prev === 'horizontal' ? 'flipped' : 'horizontal';
      try {
        window.localStorage.setItem(ORIENTATION_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      notify(next === 'flipped' ? 'Horizontal invertido (180°)' : 'Horizontal normal', 'info');
      return next;
    });
  };

  const handleToggleDls5 = () => {
    audioRef.current?.click();
    setDls5Enabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(DLS5_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      notify(next ? 'DLS5 Ultra activado' : 'DLS5 Ultra desactivado', 'info');
      return next;
    });
  };

  const handleStartNewCar = () => {
    audioRef.current?.click();
    setShowVehiclePicker(true);
  };

  const startCreatorForType = (type: VehicleType) => {
    audioRef.current?.click();
    const base = createDefaultDraft(company);
    const first = type === 'moto' ? MOTO_MODEL_VARIANTS[0] : CAR_MODEL_VARIANTS[0];
    setDraft({
      ...base,
      vehicleType: type,
      bodyId: first.bodyId,
      modelVariantId: first.id,
      name: `${first.brand} ${first.model}`,
      fusion: undefined,
      catalogPartIds: [],
      seats: type === 'moto' ? 1 : 4,
      gears: type === 'moto' ? 6 : 5,
      hasSpoiler: false,
    });
    setShowVehiclePicker(false);
    setStep('clasificacion');
    setView('creator');
  };

  const requestAiReview = useCallback(async (car: LaunchedCar) => {
    setAiLoading(true);
    setAiError(null);
    const vType = car.draft.vehicleType ?? 'car';
    const variant = findAnyVariant(car.draft.modelVariantId, vType);
    const eng = company.engines.find((e) => e.id === car.draft.engineId) ?? company.engines[0];
    const hasFusion = Boolean(
      car.draft.fusion &&
        new Set([
          car.draft.fusion.frontId,
          car.draft.fusion.rearId,
          car.draft.fusion.doorsId,
          car.draft.fusion.underbodyId,
          car.draft.fusion.roofId,
        ]).size > 1
    );

    try {
      const res = await fetch('/api/review-vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleType: vType,
          name: car.draft.name,
          brand: variant.brand,
          model: variant.model,
          powerHp: car.specs.powerHp,
          torqueNm: car.specs.torqueNm,
          weightKg: car.specs.weightKg,
          zeroToHundred: car.specs.zeroToHundred,
          topSpeedKmh: car.specs.topSpeedKmh,
          safety: car.specs.safety,
          reliability: car.specs.reliability,
          comfort: car.specs.comfort,
          handling: car.specs.handling,
          salePrice: car.draft.salePrice,
          ratingScore: car.ratingScore,
          hasFusion,
          engineName: car.engineName,
          engineSealed: Boolean(eng?.sealed),
          partsCount: car.draft.catalogPartIds?.length ?? 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Error del servidor (${res.status})`);
      }

      const aiReview = {
        summary: String(data.summary || ''),
        verdict: String(data.verdict || ''),
        pros: Array.isArray(data.pros) ? data.pros.map(String) : [],
        cons: Array.isArray(data.cons) ? data.cons.map(String) : [],
        source: 'gemini' as const,
      };
      const aiScore = typeof data.score === 'number' ? Math.max(1, Math.min(10, data.score)) : car.ratingScore;
      const aiQuote = { outlet: 'Crítico IA (Gemini)', score: aiScore, quote: aiReview.summary || aiReview.verdict };

      setCompany((prev) => ({
        ...prev,
        cars: prev.cars.map((c) => {
          if (c.id !== car.id) return c;
          const restQuotes = (c.magazineQuotes ?? []).filter((q) => q.outlet !== 'Crítico IA (Gemini)');
          return {
            ...c,
            aiReview,
            magazineQuotes: [aiQuote, ...restQuotes],
          };
        }),
      }));
      setReviewCar((prev) => {
        if (!prev || prev.id !== car.id) return prev;
        const restQuotes = (prev.magazineQuotes ?? []).filter((q) => q.outlet !== 'Crítico IA (Gemini)');
        return {
          ...prev,
          aiReview,
          magazineQuotes: [aiQuote, ...restQuotes],
        };
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'No se pudo conectar con el servicio de IA.');
    } finally {
      setAiLoading(false);
    }
  }, [company.engines]);

  const handleSaveEngine = (engine: EngineDesign) => {
    audioRef.current?.install();
    setCompany((prev) => ({
      ...prev,
      engines: [engine, ...prev.engines],
    }));
    setDraft((prev) => ({ ...prev, engineId: engine.id }));
    setView('creator');
    setStep('motor');
    notify(`Motor "${engine.name}" guardado e instalado`, 'success');
  };

  const handleDeleteEngine = (id: string) => {
    if (company.engines.length <= 1) return;
    audioRef.current?.click();
    setCompany((prev) => {
      const remaining = prev.engines.filter((e) => e.id !== id);
      if (draft.engineId === id && remaining.length > 0) {
        setDraft((d) => ({ ...d, engineId: remaining[0].id }));
      }
      return { ...prev, engines: remaining };
    });
    notify('Motor eliminado de la biblioteca', 'info');
  };

  const handleUnlockResearch = (item: ResearchItem) => {
    if (company.unlockedResearch.includes(item.id)) return;

    audioRef.current?.research();
    setCompany((prev) => ({
      ...prev,
      money: INFINITE_MONEY,
      researchPoints: INFINITE_RP,
      unlockedResearch: [...prev.unlockedResearch, item.id],
    }));
    notify(`Investigado: ${item.name}`, 'success');
  };

  const handleLaunchCar = () => {
    const engine = company.engines.find((e) => e.id === draft.engineId) ?? company.engines[0];
    const specs = computeCarSpecs(draft, engine);
    const prodTier = draft.productionTier ?? 'media';
    const mktTier = draft.marketingTier ?? 'local';
    const upfrontCost =
      Math.round(specs.toolingCost * PRODUCTION_TIERS[prodTier].toolingMult) +
      MARKETING_TIERS[mktTier].cost;

    if (!specs.engineFits) {
      audioRef.current?.error();
      notify('Revisa la compatibilidad del motor con esta carrocería', 'warn');
      return;
    }

    const evaluation = evaluateCarLaunch(draft, specs, company);
    const modelName = draft.name.trim() || `VELOX ${company.nextModelNumber}`;

    const launched: LaunchedCar = {
      id: `car_${Date.now()}`,
      draft: { ...draft, name: modelName, productionTier: prodTier, marketingTier: mktTier },
      specs,
      engineName: engine.name,
      launchedYear: company.year,
      launchedMonth: company.month,
      onSale: true,
      monthsOnSale: 0,
      unitsSold: 0,
      monthlySales: 0,
      totalRevenue: 0,
      monthlyRevenue: 0,
      demandMultiplier: evaluation.demandMultiplier,
      ratingScore: evaluation.ratingScore,
      tierLabel: evaluation.tierLabel,
      criticsNote: evaluation.criticsNote,
      reviewBreakdown: evaluation.reviewBreakdown,
      magazineQuotes: evaluation.magazineQuotes,
      ownerReviews: evaluation.ownerReviews,
    };

    audioRef.current?.launch();
    setCompany((prev) => ({
      ...prev,
      money: INFINITE_MONEY,
      researchPoints: INFINITE_RP,
      cars: [launched, ...prev.cars],
      nextModelNumber: prev.nextModelNumber + 1,
      reputation: 100,
    }));
    setReviewCar(launched);
    setView('garage');
    void requestAiReview(launched);
  };

  const handleToggleSale = (carId: string) => {
    audioRef.current?.click();
    setCompany((prev) => ({
      ...prev,
      cars: prev.cars.map((c) => (c.id === carId ? { ...c, onSale: !c.onSale } : c)),
    }));
  };

  const handleResolveRecall = (carId: string) => {
    const target = company.cars.find((c) => c.id === carId);
    if (!target || !target.recallActive) return;

    audioRef.current?.install();
    setCompany((prev) => ({
      ...prev,
      money: INFINITE_MONEY,
      reputation: 100,
      cars: prev.cars.map((c) =>
        c.id === carId
          ? {
              ...c,
              recallActive: false,
              recallCost: 0,
              recallReason: undefined,
              specs: {
                ...c.specs,
                reliability: Math.max(c.specs.reliability, 74),
                brakeEfficiency: Math.max(c.specs.brakeEfficiency, 70),
              },
            }
          : c
      ),
    }));
    notify(`Revisión completada en ${target.draft.name}`, 'success');
  };

  const handleDismissEvent = () => {
    setCompany((prev) => ({ ...prev, activeEventId: null }));
  };

  const handleAdvanceMonth = () => {
    setCompany((prev) => tickCompanyMonth(prev));
    notify('Mes simulado: ventas e investigación actualizadas', 'info');
  };

  const handleConfirmReset = () => {
    const fresh = resetCompany();
    setCompany(fresh);
    setDraft(createDefaultDraft(fresh));
    setConfirmReset(false);
    setView('hq');
    notify('Nueva compañía creada', 'info');
  };

  // TopBar Titles & Back Behavior
  const stepIdx = STEP_ORDER.findIndex((s) => s.id === step);
  const topTitle =
    view === 'hq'
      ? company.name
      : view === 'research'
        ? 'Investigación'
        : view === 'garage'
          ? 'Garaje y modelos'
          : view === 'stats'
            ? 'Mercado y empresa'
            : view === 'engine_creator'
              ? 'Crear motor'
              : view === 'street'
                ? 'Ciudad abierta'
                : STEP_ORDER[stepIdx]?.label ?? 'Crear coche';

  const topSubtitle =
    view === 'hq'
      ? 'Oficina principal'
      : view === 'creator'
        ? stepIdx > 0
          ? STEP_ORDER[stepIdx - 1].label
          : 'Menú'
        : view === 'engine_creator'
          ? 'Motor'
          : view === 'street'
            ? 'En la calle'
            : 'Menú';

  const handleBack = () => {
    audioRef.current?.click();
    if (view === 'engine_creator') {
      setView('creator');
      setStep('motor');
    } else if (view === 'creator') {
      if (stepIdx > 0) setStep(STEP_ORDER[stepIdx - 1].id);
      else setView('hq');
    } else {
      setView('hq');
    }
  };

  return (
    <div
      data-orientation="horizontal"
      data-flip={orientationMode === 'flipped' ? 'true' : 'false'}
      className={`landscape-shell flex flex-col overflow-hidden bg-[#07111e] text-slate-100 ${
        dls5Enabled ? 'dls5-ultra' : ''
      }`}
    >
      <TopBar
        company={company}
        subtitle={topSubtitle}
        title={topTitle}
        showBack={view !== 'hq'}
        onBack={handleBack}
        onHome={() => {
          audioRef.current?.click();
          setView('hq');
        }}
        speed={speed}
        onCycleSpeed={handleCycleSpeed}
        onToggleMute={handleToggleMute}
        orientationMode={orientationMode}
        onCycleOrientation={handleCycleOrientation}
        dls5Enabled={dls5Enabled}
        onToggleDls5={handleToggleDls5}
      />

      {/* Active View */}
      <div className="flex min-h-0 flex-1 flex-col">
        {view === 'hq' && (
          <StudioHQ
            company={company}
            onNavigate={(next) => {
              if (next === 'street') setStreetCarId(null);
              setView(next);
            }}
            onStartNewCar={handleStartNewCar}
            onAdvanceMonth={handleAdvanceMonth}
            onDismissEvent={handleDismissEvent}
            onClickSound={handleClickSound}
          />
        )}

        {view === 'creator' && (
          <CarCreatorWizard
            company={company}
            draft={draft}
            step={step}
            onChangeDraft={setDraft}
            onChangeStep={setStep}
            onOpenEngineCreator={() => setView('engine_creator')}
            onDeleteEngine={handleDeleteEngine}
            onGoToResearch={() => setView('research')}
            onLaunchCar={handleLaunchCar}
            onClickSound={handleClickSound}
            onInstallSound={handleInstallSound}
          />
        )}

        {view === 'engine_creator' && (
          <EngineCreatorModal
            unlockedResearch={company.unlockedResearch}
            onSave={handleSaveEngine}
            onCancel={() => {
              audioRef.current?.click();
              setView('creator');
              setStep('motor');
            }}
            onClickSound={handleClickSound}
          />
        )}

        {view === 'research' && (
          <ResearchView
            company={company}
            onUnlock={handleUnlockResearch}
            onClickSound={handleClickSound}
          />
        )}

        {view === 'garage' && (
          <GarageView
            company={company}
            onToggleSale={handleToggleSale}
            onResolveRecall={handleResolveRecall}
            onOpenReview={(car) => {
              audioRef.current?.click();
              setAiError(null);
              setReviewCar(car);
            }}
            onDriveCar={(carId) => {
              audioRef.current?.click();
              setStreetCarId(carId);
              setView('street');
            }}
            onStartNewCar={handleStartNewCar}
          />
        )}

        {view === 'street' && (
          <StreetDriveView
            company={company}
            initialCarId={streetCarId}
            onExit={() => {
              setStreetCarId(null);
              setView('hq');
            }}
            onClickSound={handleClickSound}
          />
        )}

        {view === 'stats' && (
          <StatsView
            company={company}
            onResetGame={() => setConfirmReset(true)}
          />
        )}
      </div>

      {/* Inline Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4">
          <div
            className={`animate-panel rounded-lg border px-4 py-2 text-xs font-semibold shadow-xl ${
              toast.tone === 'success'
                ? 'border-emerald-400/60 bg-emerald-950/92 text-emerald-100'
                : toast.tone === 'warn'
                  ? 'border-amber-400/60 bg-amber-950/92 text-amber-100'
                  : 'border-sky-400/60 bg-slate-900/92 text-sky-100'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      <OfflineIndicator />

      {/* Auto Critic Review Modal */}
      {reviewCar && (() => {
        const reviewVariant = findAnyVariant(reviewCar.draft.modelVariantId, reviewCar.draft.vehicleType ?? 'car');
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3"
            role="dialog"
            aria-modal="true"
          >
            <div className="animate-panel flex max-h-[92%] w-full max-w-4xl flex-col rounded-2xl border border-slate-500/60 bg-[#0b1829] p-4 shadow-2xl">
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-700/60 pb-2.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    <Award className="h-3.5 w-3.5" />
                    <span>Evaluación y reseñas automotrices</span>
                    {reviewCar.tierLabel && (
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                        {reviewCar.tierLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 font-display text-lg font-bold uppercase tracking-wide text-white lg:text-xl">
                    {reviewCar.draft.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {reviewCar.engineName} · {reviewCar.specs.powerHp} CV · 0-100 en {reviewCar.specs.zeroToHundred} s · {reviewCar.specs.topSpeedKmh} km/h · $ {formatMoney(reviewCar.draft.salePrice)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Cerrar reseña"
                  onClick={() => setReviewCar(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto py-3 md:grid-cols-2">
                {/* Left Column: Car Preview + Score + 7-Axis Breakdown */}
                <div className="flex flex-col gap-2.5">
                  <div className="rounded-xl border border-slate-700/60 bg-gradient-to-b from-slate-800/50 to-slate-950/80 p-2">
                    <CarVisualizer
                      bodyId={reviewCar.draft.bodyId}
                      renderKey={reviewVariant.renderKey}
                      variantScaleX={reviewVariant.scaleX}
                      variantScaleY={reviewVariant.scaleY}
                      hue={reviewCar.draft.paintHue}
                      sat={reviewCar.draft.paintSat}
                      light={reviewCar.draft.paintLight}
                      finishId={reviewCar.draft.paintFinishId}
                      rimStyleId={reviewCar.draft.rimStyleId}
                      suspensionId={reviewCar.draft.suspensionId}
                      frontDiscMm={reviewCar.draft.frontDiscMm}
                      rearDiscMm={reviewCar.draft.rearDiscMm}
                      frontBrakeId={reviewCar.draft.frontBrakeId}
                      rearBrakeId={reviewCar.draft.rearBrakeId}
                      frontCaliperId={reviewCar.draft.frontCaliperId}
                      rearCaliperId={reviewCar.draft.rearCaliperId}
                      headlightsId={reviewCar.draft.headlightsId}
                      exhaustId={reviewCar.draft.exhaustId}
                      hasSpoiler={reviewCar.draft.hasSpoiler}
                      doorStyleId={reviewCar.draft.doorStyleId}
                      turboKitId={reviewCar.draft.turboKitId}
                      windowTintColor={reviewCar.draft.windowTintColor}
                      windowTintOpacity={reviewCar.draft.windowTintOpacity}
                      underglowColor={reviewCar.draft.underglowColor}
                      rimTintId={reviewCar.draft.rimTintId}
                      liveryId={reviewCar.draft.liveryId}
                      stanceId={reviewCar.draft.stanceId}
                      compact
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
                        Puntuación global
                      </p>
                      <p className="text-xs leading-snug text-slate-200">{reviewCar.criticsNote}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 font-mono text-2xl font-extrabold text-amber-300 tabular-nums lg:text-3xl">
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400 lg:h-6 lg:w-6" />
                      {reviewCar.ratingScore.toFixed(1)}
                    </div>
                  </div>

                  {reviewCar.reviewBreakdown && (
                    <div className="space-y-1.5 rounded-xl border border-slate-700/60 bg-slate-900/55 p-3">
                      {[
                        { label: 'Diseño y atractivo', value: reviewCar.reviewBreakdown.diseno },
                        { label: 'Prestaciones', value: reviewCar.reviewBreakdown.prestaciones },
                        { label: 'Comportamiento', value: reviewCar.reviewBreakdown.comportamiento ?? reviewCar.specs.handling / 10 },
                        { label: 'Confort interior', value: reviewCar.reviewBreakdown.confort },
                        { label: 'Seguridad', value: reviewCar.reviewBreakdown.seguridad },
                        { label: 'Tecnología', value: reviewCar.reviewBreakdown.tecnologia ?? reviewCar.specs.techScore / 10 },
                        { label: 'Calidad / Precio', value: reviewCar.reviewBreakdown.valor },
                      ].map((bar) => (
                        <div key={bar.label} className="flex items-center gap-2.5 text-[11px]">
                          <span className="w-28 shrink-0 text-slate-300">{bar.label}</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full transition-all duration-300 ${
                                bar.value >= 8
                                  ? 'bg-emerald-400'
                                  : bar.value >= 6
                                    ? 'bg-sky-400'
                                    : bar.value >= 4.5
                                      ? 'bg-amber-400'
                                      : 'bg-rose-500'
                              }`}
                              style={{ width: `${Math.max(5, Math.min(100, bar.value * 10))}%` }}
                            />
                          </div>
                          <span className="w-8 text-right font-mono font-bold text-white tabular-nums">
                            {bar.value.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: AI Critic + Press Quotes + Owner Reviews */}
                <div className="flex flex-col gap-2.5">
                  <div className="rounded-xl border border-purple-400/50 bg-purple-950/35 p-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-purple-200">
                        <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                        <span>Reseña de Crítico IA (Gemini)</span>
                      </p>
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => void requestAiReview(reviewCar)}
                        className="rounded border border-purple-400/60 bg-purple-600/35 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-100 hover:bg-purple-600/60 disabled:opacity-60"
                      >
                        {aiLoading ? 'Analizando…' : reviewCar.aiReview ? 'Reevaluar' : 'Evaluar con IA'}
                      </button>
                    </div>
                    {aiLoading && (
                      <div className="flex items-center gap-2 text-xs text-purple-200">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Analizando prestaciones, seguridad, precio y piezas…</span>
                      </div>
                    )}
                    {!aiLoading && aiError && (
                      <p className="rounded border border-rose-500/50 bg-rose-950/60 px-2.5 py-1.5 text-[11px] text-rose-200">
                        Error de IA: {aiError}
                      </p>
                    )}
                    {!aiLoading && reviewCar.aiReview && (
                      <div className="space-y-1.5 text-[11px]">
                        {reviewCar.aiReview.verdict && (
                          <p className="font-bold text-amber-200">{reviewCar.aiReview.verdict}</p>
                        )}
                        <p className="leading-snug text-slate-200">{reviewCar.aiReview.summary}</p>
                        <div className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-2">
                          {reviewCar.aiReview.pros.length > 0 && (
                            <div className="rounded bg-emerald-950/50 p-1.5 text-emerald-200">
                              <p className="mb-0.5 text-[9px] font-bold uppercase">Puntos fuertes</p>
                              {reviewCar.aiReview.pros.map((p, i) => (
                                <p key={i}>▲ {p}</p>
                              ))}
                            </div>
                          )}
                          {reviewCar.aiReview.cons.length > 0 && (
                            <div className="rounded bg-rose-950/50 p-1.5 text-rose-200">
                              <p className="mb-0.5 text-[9px] font-bold uppercase">A mejorar</p>
                              {reviewCar.aiReview.cons.map((c, i) => (
                                <p key={i}>▼ {c}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    {!aiLoading && !aiError && !reviewCar.aiReview && (
                      <p className="text-[11px] text-slate-300">
                        Pulsa «Evaluar con IA» para obtener el veredicto detallado de este vehículo.
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-700/60 bg-slate-900/55 p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-sky-300">
                      Reseñas de la prensa
                    </p>
                    <div className="space-y-2">
                      {(reviewCar.magazineQuotes && reviewCar.magazineQuotes.length > 0
                        ? reviewCar.magazineQuotes
                        : [
                            { outlet: 'Motor Mundial', score: reviewCar.ratingScore, quote: reviewCar.criticsNote },
                          ]
                      ).map((mq) => (
                        <div
                          key={mq.outlet}
                          className="rounded-lg border border-slate-700/50 bg-[#0b1624]/85 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-white">{mq.outlet}</span>
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                              {mq.score.toFixed(1)} / 10
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] italic leading-snug text-slate-300">
                            “{mq.quote}”
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-700/60 bg-slate-900/55 p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                      Opiniones de propietarios
                    </p>
                    <div className="space-y-2">
                      {(reviewCar.ownerReviews && reviewCar.ownerReviews.length > 0
                        ? reviewCar.ownerReviews
                        : [
                            {
                              author: 'Cliente verificado',
                              city: 'Madrid',
                              stars: Math.max(1, Math.min(5, Math.round(reviewCar.ratingScore / 2))),
                              comment: 'Muy satisfecho con el acabado general y la respuesta en carretera.',
                            },
                          ]
                      ).map((rev, idx) => (
                        <div
                          key={`${rev.author}-${idx}`}
                          className="rounded-lg border border-slate-700/50 bg-[#0b1624]/85 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-white">
                              {rev.author} <span className="text-slate-400">· {rev.city}</span>
                            </span>
                            <span className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, sIdx) => (
                                <Star
                                  key={sIdx}
                                  className={`h-3 w-3 ${
                                    sIdx < rev.stars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-600'
                                  }`}
                                />
                              ))}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-300">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-700/60 pt-2.5">
                <div className="text-xs text-slate-300">
                  Demanda inicial:{' '}
                  <span className="rounded bg-[#1c75bc] px-1.5 py-0.5 font-mono font-bold text-white tabular-nums">
                    ×{reviewCar.demandMultiplier.toFixed(2)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReviewCar(null);
                      setView('hq');
                    }}
                    className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Ir a oficina
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewCar(null);
                      setView('garage');
                    }}
                    className="rounded-lg bg-[#1c75bc] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#16609c]"
                  >
                    Ver en garaje
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Car or Moto Picker Modal */}
      {showVehiclePicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-panel w-full max-w-2xl rounded-2xl border border-slate-500/60 bg-[#0b1829] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  ¿Qué deseas crear hoy?
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  Elige entre diseñar un carro o una motocicleta, con fusión modular y más de 1.200 piezas
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar selector"
                onClick={() => setShowVehiclePicker(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => startCreatorForType('car')}
                className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-sky-400/55 bg-gradient-to-b from-sky-900/55 to-[#0d1f36] p-6 text-center transition-all hover:scale-[1.02] hover:border-sky-300"
              >
                <Car className="h-12 w-12 text-sky-300 transition-transform group-hover:scale-110" />
                <span className="font-display text-lg font-extrabold uppercase tracking-wider text-white">
                  Crear Carro
                </span>
                <span className="text-[11px] text-sky-200/85">
                  413 marcas · 3.395 modelos reales · puertas, alerón y fusión
                </span>
              </button>

              <button
                type="button"
                onClick={() => startCreatorForType('moto')}
                className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-orange-400/55 bg-gradient-to-b from-orange-900/50 to-[#0d1f36] p-6 text-center transition-all hover:scale-[1.02] hover:border-orange-300"
              >
                <Bike className="h-12 w-12 text-orange-300 transition-transform group-hover:scale-110" />
                <span className="font-display text-lg font-extrabold uppercase tracking-wider text-white">
                  Crear Moto
                </span>
                <span className="text-[11px] text-orange-200/85">
                  74 marcas · 434 motocicletas reales · carenado y fusión
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Reset Confirmation Modal (no window.confirm) */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-600 bg-[#0d1f36] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-white">¿Reiniciar empresa?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Se borrarán tus coches, motores e investigaciones guardadas para empezar desde cero.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
