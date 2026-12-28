import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Cog,
  Droplets,
  Flame,
  Gauge,
  Lock,
  Scale,
  ShieldCheck,
  Unlock,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  ASPIRATIONS,
  ENGINE_LAYOUTS,
  ENGINE_MATERIALS,
  FUELS,
} from '../carGame/catalog';
import { ENGINE_INTERNAL_SLOTS } from '../carGame/parts1000';
import { computeEngineSpecs, formatMoney } from '../carGame/physics';
import type { EngineDesign, EngineLayout } from '../carGame/types';
import { EngineVisualizer } from './EngineVisualizer';
import { StudioBackdrop } from './StudioBackdrop';

interface EngineCreatorModalProps {
  unlockedResearch: string[];
  onSave: (engine: EngineDesign) => void;
  onCancel: () => void;
  onClickSound: () => void;
}

export const EngineCreatorModal: React.FC<EngineCreatorModalProps> = ({
  unlockedResearch,
  onSave,
  onCancel,
  onClickSound,
}) => {
  const [tab, setTab] = useState<'base' | 'internos'>('base');
  const [name, setName] = useState('Titan 3.0');
  const [layout, setLayout] = useState<EngineLayout>('I4');
  const [displacementL, setDisplacementL] = useState(2.2);
  const [blockMaterialId, setBlockMaterialId] = useState('alu_block');
  const [aspirationId, setAspirationId] = useState('turbo');
  const [valves, setValves] = useState(4);
  const [fuelId, setFuelId] = useState('gasoline');
  const [rpmLimit, setRpmLimit] = useState(6800);
  const [sealed, setSealed] = useState(false);
  const [internals, setInternals] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const slot of ENGINE_INTERNAL_SLOTS) init[slot.id] = slot.options[0].id;
    return init;
  });
  const [engineFeedback, setEngineFeedback] = useState<{ id: number; text: string } | null>(null);
  const feedbackSeqRef = useRef(0);
  const feedbackTimerRef = useRef<number | null>(null);
  const engineStageRef = useRef<HTMLDivElement | null>(null);

  const flashEngineChange = useCallback((text: string) => {
    feedbackSeqRef.current += 1;
    const id = feedbackSeqRef.current;
    setEngineFeedback({ id, text });
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setEngineFeedback((cur) => (cur?.id === id ? null : cur));
    }, 1450);

    const el = engineStageRef.current;
    if (el) {
      el.classList.remove('animate-stage-pulse');
      void el.offsetWidth;
      el.classList.add('animate-stage-pulse');
    }
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const layoutDef = ENGINE_LAYOUTS.find((l) => l.id === layout) ?? ENGINE_LAYOUTS[0];
  const isUnlocked = (researchId?: string) => !researchId || unlockedResearch.includes(researchId);

  const handleSelectLayout = (next: EngineLayout) => {
    const def = ENGINE_LAYOUTS.find((l) => l.id === next);
    if (!def || !isUnlocked(def.researchId)) return;
    onClickSound();
    setLayout(next);
    setSealed(false);
    setDisplacementL(Math.min(def.maxDisp, Math.max(def.minDisp, Number(((def.minDisp + def.maxDisp) * 0.5).toFixed(1)))));
    if (next === 'EV') {
      setFuelId('electric');
      setAspirationId('na');
    } else if (fuelId === 'electric') {
      setFuelId('gasoline');
    }
    flashEngineChange(`Arquitectura: ${def.id}`);
  };

  const draftEngine: EngineDesign = useMemo(
    () => ({
      id: `eng_${Date.now()}`,
      name: name.trim() || `${layout} ${displacementL.toFixed(1)}`,
      layout,
      displacementL,
      blockMaterialId,
      aspirationId: layout === 'EV' ? 'na' : aspirationId,
      valves,
      fuelId: layout === 'EV' ? 'electric' : fuelId,
      rpmLimit: layout === 'EV' ? 16000 : rpmLimit,
      internals,
      sealed,
      createdAt: Date.now(),
    }),
    [name, layout, displacementL, blockMaterialId, aspirationId, valves, fuelId, rpmLimit, internals, sealed]
  );

  const specs = useMemo(() => computeEngineSpecs(draftEngine), [draftEngine]);

  return (
    <StudioBackdrop theme="blueprint">
      {engineFeedback && (
        <div
          key={engineFeedback.id}
          className="animate-change-pop pointer-events-none absolute left-1/2 top-4 z-40 flex items-center gap-1.5 rounded-full border border-emerald-400/70 bg-slate-950/96 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-emerald-200 shadow-lg"
        >
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="whitespace-nowrap">{engineFeedback.text}</span>
        </div>
      )}
      <div className="pan-viewport flex min-w-[680px] flex-1 flex-row items-stretch justify-between gap-3 p-3 lg:p-5">
        {/* Left: Live Specifications Panel */}
        <aside className="w-48 shrink-0 space-y-1 overflow-y-auto rounded-xl border border-slate-600/40 bg-[#0b1929]/96 p-2.5 lg:w-60 lg:p-3">
          <div className="mb-1.5 rounded-md border border-slate-300/40 bg-gradient-to-b from-slate-200 to-slate-400 px-3 py-1 text-center text-[11px] font-bold uppercase tracking-wider text-slate-900">
            Especificaciones
          </div>

          {[
            { icon: Zap, label: 'Poder', value: `${specs.powerHp} CV` },
            { icon: Cog, label: 'Par motor', value: `${specs.torqueNm} NM` },
            { icon: Gauge, label: 'Volumen', value: `${specs.volumeL.toFixed(2)} L` },
            { icon: Droplets, label: 'Consumo', value: layout === 'EV' ? '0 L/100' : `${specs.fuelConsumption} L/100` },
            { icon: ShieldCheck, label: 'Fiabilidad', value: `${specs.reliability}%` },
            { icon: Cloud, label: 'Emisiones', value: `${specs.emissions} g/km` },
            { icon: Wrench, label: 'Costo repar.', value: `$ ${formatMoney(specs.repairCost)}` },
            { icon: Scale, label: 'Peso', value: `${specs.weightKg} kg` },
            { icon: Flame, label: 'RPM Máx.', value: `${specs.maxRpm}` },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded border border-slate-700/60 bg-slate-900/70 px-2.5 py-1"
            >
              <span className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <row.icon className="h-3 w-3 text-slate-400" />
                {row.label}
              </span>
              <span className="font-mono text-[11px] font-semibold text-white tabular-nums">
                {row.value}
              </span>
            </div>
          ))}

          <div
            className={`mt-2 flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
              sealed
                ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-200'
            }`}
          >
            {sealed ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            {sealed ? 'Motor ensamblado y sellado' : 'Bloque abierto (en armado)'}
          </div>
        </aside>

        {/* Center: Metallic Engine Preview & Name */}
        <main className="flex flex-1 flex-col items-center justify-center px-2 py-1">
          <div className="mb-2 text-center">
            <p className="text-[10px] font-medium uppercase tracking-widest text-sky-200/80">
              Precio de coste total
            </p>
            <p className="font-mono text-xl font-bold text-emerald-300 tabular-nums">
              $ {formatMoney(specs.cost)}
            </p>
          </div>

          <div
            ref={engineStageRef}
            className={`relative rounded-2xl p-2 transition-shadow duration-300 ${sealed ? 'ring-2 ring-emerald-400/70 shadow-[0_0_32px_rgba(16,185,129,0.28)]' : ''}`}
          >
            <EngineVisualizer
              layout={layout}
              aspirationId={layout === 'EV' ? 'na' : aspirationId}
              blockMaterialId={blockMaterialId}
              sealed={sealed}
              className="drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
            />
          </div>

          <div className="mt-2 w-full max-w-xs">
            <label htmlFor="engine-name" className="mb-1 block text-center text-[10px] font-medium uppercase tracking-wider text-slate-300">
              Nombre del motor
            </label>
            <input
              id="engine-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-500/60 bg-slate-900/85 px-3 py-1.5 text-center font-display text-sm font-bold uppercase tracking-wide text-white focus:border-sky-400 focus:outline-none"
              placeholder="EJ. TITAN 3.0 V6"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClickSound();
                const next = !sealed;
                setSealed(next);
                flashEngineChange(next ? 'Motor ensamblado y sellado' : 'Bloque abierto para ajustes');
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider shadow transition-colors ${
                sealed
                  ? 'border-amber-400/60 bg-amber-600/30 text-amber-100 hover:bg-amber-600/45'
                  : 'border-emerald-400/70 bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {sealed ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {sealed ? 'Reabrir motor' : 'Cerrar y sellar motor'}
            </button>
          </div>
        </main>

        {/* Right: Engineering Controls (Base + 12 Full Internals) */}
        <section className="flex max-h-full w-64 shrink-0 flex-col gap-2 rounded-xl border border-slate-600/40 bg-[#0b1929]/96 p-2.5 lg:w-84 lg:p-3.5">
          <div className="flex shrink-0 gap-1 rounded-lg border border-slate-600/50 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => {
                onClickSound();
                setTab('base');
              }}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                tab === 'base' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Bloque base
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound();
                setTab('internos');
              }}
              className={`flex-1 rounded py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                tab === 'internos' ? 'bg-[#1c75bc] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Internos (12 piezas)
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
            {tab === 'base' ? (
              <>
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    Arquitectura
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ENGINE_LAYOUTS.map((l) => {
                      const locked = !isUnlocked(l.researchId);
                      const active = layout === l.id;
                      return (
                        <button
                          key={l.id}
                          type="button"
                          disabled={locked}
                          onClick={() => handleSelectLayout(l.id)}
                          className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-sky-400 bg-sky-600/85 text-white'
                              : locked
                                ? 'cursor-not-allowed border-slate-700 bg-slate-900/40 text-slate-500'
                                : 'border-slate-600/60 bg-slate-800/80 text-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {l.id}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      {layout === 'EV' ? 'Tamaño de batería' : 'Cilindrada'}
                    </span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {displacementL.toFixed(1)} L
                    </span>
                  </div>
                  <input
                    type="range"
                    min={layoutDef.minDisp}
                    max={layoutDef.maxDisp}
                    step={0.1}
                    value={displacementL}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSealed(false);
                      setDisplacementL(next);
                      flashEngineChange(
                        layout === 'EV' ? `Batería: ${next.toFixed(1)} L eq.` : `Cilindrada: ${next.toFixed(1)} L`
                      );
                    }}
                    className="w-full accent-sky-500"
                  />
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    Material del bloque
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {ENGINE_MATERIALS.map((mat) => {
                      const locked = !isUnlocked(mat.researchId);
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            onClickSound();
                            setSealed(false);
                            setBlockMaterialId(mat.id);
                            flashEngineChange(`Bloque: ${mat.name}`);
                          }}
                          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            blockMaterialId === mat.id
                              ? 'border-sky-400 bg-sky-600/35 text-white'
                              : locked
                                ? 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-500'
                                : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-slate-500'
                          }`}
                        >
                          <span>{mat.name}</span>
                          <span className="font-mono text-[11px] text-slate-300">$ {formatMoney(mat.cost)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {layout !== 'EV' && (
                  <>
                    <div>
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        Aspiración
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {ASPIRATIONS.map((asp) => {
                          const locked = !isUnlocked(asp.researchId);
                          return (
                            <button
                              key={asp.id}
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                onClickSound();
                                setSealed(false);
                                setAspirationId(asp.id);
                                flashEngineChange(`Aspiración: ${asp.name}`);
                              }}
                              className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                                aspirationId === asp.id
                                  ? 'border-sky-400 bg-sky-600/80 text-white'
                                  : 'border-slate-700 bg-slate-800/70 text-slate-200'
                              }`}
                            >
                              {asp.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                          Combustible
                        </p>
                        <select
                          value={fuelId}
                          onChange={(e) => {
                            const next = e.target.value;
                            setSealed(false);
                            setFuelId(next);
                            const fName = FUELS.find((f) => f.id === next)?.name ?? next;
                            flashEngineChange(`Combustible: ${fName}`);
                          }}
                          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-2 py-1.5 text-xs text-white"
                        >
                          {FUELS.filter((f) => f.id !== 'electric').map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                          Válvulas / cil.
                        </p>
                        <div className="grid grid-cols-3 gap-1">
                          {[2, 4, 5].map((v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => {
                                onClickSound();
                                setSealed(false);
                                setValves(v);
                                flashEngineChange(`Válvulas por cil.: ${v}`);
                              }}
                              className={`rounded border py-1.5 font-mono text-xs font-semibold ${
                                valves === v ? 'border-sky-400 bg-sky-600 text-white' : 'border-slate-700 bg-slate-800 text-slate-300'
                              }`}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">Límite de RPM</span>
                        <span className="font-mono font-semibold text-white tabular-nums">{rpmLimit} RPM</span>
                      </div>
                      <input
                        type="range"
                        min={5200}
                        max={9200}
                        step={100}
                        value={rpmLimit}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          setSealed(false);
                          setRpmLimit(next);
                          flashEngineChange(`Límite RPM: ${next}`);
                        }}
                        className="w-full accent-sky-500"
                      />
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="space-y-2">
                {ENGINE_INTERNAL_SLOTS.map((slot) => (
                  <div key={slot.id} className="rounded-lg border border-slate-700/70 bg-slate-900/65 p-2">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      {slot.label}
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {slot.options.map((opt) => {
                        const active = (internals[slot.id] ?? slot.options[0].id) === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              onClickSound();
                              setSealed(false);
                              setInternals((prev) => ({ ...prev, [slot.id]: opt.id }));
                              flashEngineChange(`${slot.label}: ${opt.name}`);
                            }}
                            className={`rounded border px-1.5 py-1 text-[10px] font-semibold leading-tight ${
                              active
                                ? 'border-sky-400 bg-sky-600/45 text-white'
                                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <div>{opt.name}</div>
                            <div className="font-mono text-[9px] text-emerald-300">
                              ${formatMoney(opt.cost)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex shrink-0 gap-2 border-t border-slate-700/60 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-200 hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onSave({ ...draftEngine, sealed: true })}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1c75bc] px-3 py-2 text-xs font-bold uppercase tracking-wide text-white shadow hover:bg-[#16609c]"
            >
              <Check className="h-4 w-4" />
              Cerrar y guardar
            </button>
          </div>
        </section>
      </div>
    </StudioBackdrop>
  );
};
