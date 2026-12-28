import React, { useMemo, useState } from 'react';
import { Check, Layers, Search, Wrench, X } from 'lucide-react';
import { findAnyVariant, getVariantsForType } from '../carGame/motos100';
import { getPartsForVehicle } from '../carGame/parts1000';
import { formatMoney } from '../carGame/physics';
import type { FusionParts, VehicleType } from '../carGame/types';

interface PartsCatalogModalProps {
  vehicleType: VehicleType;
  selectedIds: string[];
  onTogglePart: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const PartsCatalogModal: React.FC<PartsCatalogModalProps> = ({
  vehicleType,
  selectedIds,
  onTogglePart,
  onClearAll,
  onClose,
}) => {
  const { categories, parts } = useMemo(() => getPartsForVehicle(vehicleType), [vehicleType]);
  const [cat, setCat] = useState<string>('todas');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parts.filter((p) => {
      if (cat !== 'todas' && p.category !== cat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.grade.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 120);
  }, [parts, cat, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-panel flex max-h-[90dvh] w-full max-w-5xl flex-col rounded-2xl border border-slate-500/60 bg-[#0b1829] p-4 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-700/60 pb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
              <Wrench className="h-4 w-4" />
              <span>
                {vehicleType === 'moto'
                  ? `Piezas exclusivas de moto (${parts.length})`
                  : `Catálogo maestro de carro (${parts.length})`}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {selectedIds.length} pieza{selectedIds.length === 1 ? '' : 's'} instalada{selectedIds.length === 1 ? '' : 's'} en {vehicleType === 'moto' ? 'esta moto' : 'este carro'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-lg border border-rose-500/50 bg-rose-950/60 px-3 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-900/70"
              >
                Quitar todas
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar catálogo"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-2.5 flex shrink-0 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                vehicleType === 'moto'
                  ? 'Buscar Akrapovic, Öhlins, Brembo, winglets, cadena...'
                  : 'Buscar turbo, carbono, escape, frenos, F1...'
              }
              className="w-full rounded-lg border border-slate-600 bg-slate-900 py-1.5 pr-3 pl-8 text-xs text-white focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="flex max-w-full items-center gap-1 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setCat('todas')}
              className={`shrink-0 rounded px-2.5 py-1 text-[10px] font-bold uppercase ${
                cat === 'todas' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Todas
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded px-2.5 py-1 text-[10px] font-bold uppercase ${
                  cat === c.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((part) => {
            const equipped = selectedIds.includes(part.id);
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => onTogglePart(part.id)}
                className={`flex flex-col justify-between rounded-xl border p-2.5 text-left transition-colors ${
                  equipped
                    ? 'border-emerald-400 bg-emerald-950/45 ring-1 ring-emerald-400/50'
                    : 'border-slate-700/70 bg-slate-900/70 hover:border-sky-400/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{part.name}</p>
                    <p className="text-[10px] text-slate-400">{part.material}</p>
                  </div>
                  {equipped && <Check className="h-4 w-4 shrink-0 text-emerald-400" />}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px]">
                  <span className="font-mono text-sky-300">
                    {part.powerHp > 0 ? `+${part.powerHp} CV ` : ''}
                    {part.handlingMod > 0 ? `+${part.handlingMod} Man ` : ''}
                    {part.safetyMod > 0 ? `+${part.safetyMod} Seg ` : ''}
                    {part.weightDelta !== 0 ? `${part.weightDelta > 0 ? '+' : ''}${part.weightDelta}kg` : ''}
                  </span>
                  <span className="font-mono font-bold text-emerald-300">
                    ${formatMoney(part.cost)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface FusionModalProps {
  vehicleType: VehicleType;
  baseVariantId: string;
  fusion: FusionParts | undefined;
  onApply: (next: FusionParts, hybridName: string) => void;
  onReset: () => void;
  onClose: () => void;
}

const ZONE_LABELS: { key: keyof FusionParts; label: string; motoLabel: string }[] = [
  { key: 'frontId', label: 'Parte delantera', motoLabel: 'Frontal / Horquilla' },
  { key: 'rearId', label: 'Parte trasera', motoLabel: 'Colín / Basculante' },
  { key: 'doorsId', label: 'Puertas / Laterales', motoLabel: 'Carenado lateral' },
  { key: 'underbodyId', label: 'Parte de abajo / Chasis', motoLabel: 'Chasis inferior / Escape' },
  { key: 'roofId', label: 'Parte de arriba / Techo', motoLabel: 'Depósito / Cúpula' },
];

export const FusionModal: React.FC<FusionModalProps> = ({
  vehicleType,
  baseVariantId,
  fusion,
  onApply,
  onReset,
  onClose,
}) => {
  const basePool = useMemo(() => getVariantsForType(vehicleType), [vehicleType]);
  const [draftFusion, setDraftFusion] = useState<FusionParts>(
    fusion ?? {
      frontId: baseVariantId,
      rearId: baseVariantId,
      doorsId: baseVariantId,
      underbodyId: baseVariantId,
      roofId: baseVariantId,
    }
  );
  const pool = useMemo(() => {
    const known = new Set(basePool.map((m) => m.id));
    const extras = [
      baseVariantId,
      draftFusion.frontId,
      draftFusion.rearId,
      draftFusion.doorsId,
      draftFusion.underbodyId,
      draftFusion.roofId,
    ]
      .filter((id, i, arr) => id && !known.has(id) && arr.indexOf(id) === i)
      .map((id) => findAnyVariant(id, vehicleType));
    return extras.length > 0 ? [...extras, ...basePool] : basePool;
  }, [basePool, baseVariantId, draftFusion, vehicleType]);

  const handleSave = () => {
    const front = pool.find((v) => v.id === draftFusion.frontId) ?? findAnyVariant(draftFusion.frontId, vehicleType);
    const rear = pool.find((v) => v.id === draftFusion.rearId) ?? findAnyVariant(draftFusion.rearId, vehicleType);
    const hybridName =
      front.brand === rear.brand
        ? `${front.brand} ${front.model} Fusion`
        : `${front.brand} × ${rear.brand} Hybrid`;
    onApply(draftFusion, hybridName);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-panel flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-2xl border border-purple-400/55 bg-[#0b1829] p-4 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-700/60 pb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-purple-300">
              <Layers className="h-4 w-4" />
              <span>Fusión modular de {vehicleType === 'moto' ? 'motos' : 'carros'}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Combina delantera, trasera, puertas, parte de abajo y parte de arriba de distintas marcas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5 overflow-y-auto pr-1">
          {ZONE_LABELS.map((zone) => (
            <div
              key={zone.key}
              className="flex flex-col gap-1.5 rounded-xl border border-slate-700/70 bg-slate-900/70 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
                {vehicleType === 'moto' ? zone.motoLabel : zone.label}
              </span>
              <select
                value={draftFusion[zone.key]}
                onChange={(e) => setDraftFusion((p) => ({ ...p, [zone.key]: e.target.value }))}
                className="w-full rounded-lg border border-slate-600 bg-[#0b1522] px-2.5 py-1.5 text-xs font-semibold text-white sm:w-72"
              >
                {pool.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.brand} {m.model} ({m.year})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="mt-4 flex shrink-0 flex-wrap justify-between gap-2 border-t border-slate-700/60 pt-3">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Quitar fusión
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-purple-500"
            >
              <Check className="h-4 w-4" />
              Aplicar fusión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
