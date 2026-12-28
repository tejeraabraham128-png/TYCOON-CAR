import React, { useMemo, useState } from 'react';
import { Building2, Car, Check, Search, X } from 'lucide-react';
import type { CarModelVariant } from '../carGame/models100';
import {
  getBrandModelCount,
  getBrandModels,
  getBrandsForType,
} from '../carGame/motos100';

interface BrandExplorerModalProps {
  vehicleType: 'car' | 'moto';
  activeBrand: string;
  onSelectBrand: (brand: string) => void;
  onClose: () => void;
}

const LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const BrandExplorerModal: React.FC<BrandExplorerModalProps> = ({
  vehicleType,
  activeBrand,
  onSelectBrand,
  onClose,
}) => {
  const brands = useMemo(() => getBrandsForType(vehicleType), [vehicleType]);
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('ALL');
  const [limit, setLimit] = useState(96);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (q && !b.toLowerCase().includes(q)) return false;
      if (letter !== 'ALL') {
        const first = b[0]?.toUpperCase() ?? '';
        if (letter === '#') return !/[A-Z]/.test(first);
        return first === letter;
      }
      return true;
    });
  }, [brands, query, letter]);

  const visible = filtered.slice(0, limit);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-panel flex max-h-[90dvh] w-full max-w-4xl flex-col rounded-2xl border border-amber-400/55 bg-[#0b1829] p-4 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-700/60 pb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Building2 className="h-4 w-4" />
              <span>
                Todas las marcas de {vehicleType === 'moto' ? 'motos' : 'carros'} ({brands.length})
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Modelos reales y únicos creados por cada marca (sin repeticiones)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Cerrar selector de marcas"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex shrink-0 flex-col gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(96);
              }}
              placeholder={
                vehicleType === 'moto'
                  ? 'Buscar marca (ej. Ducati, Yamaha, Kawasaki, Harley, KTM...)'
                  : 'Buscar marca (ej. Lamborghini, Ferrari, Bugatti, Chevrolet, Toyota...)'
              }
              className="w-full rounded-xl border border-slate-600/80 bg-slate-900/90 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setLetter('ALL');
                setLimit(96);
              }}
              className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                letter === 'ALL'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Todas ({brands.length})
            </button>
            {LETTERS.map((lt) => (
              <button
                key={lt}
                type="button"
                onClick={() => {
                  setLetter(lt);
                  setLimit(96);
                }}
                className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold ${
                  letter === lt
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {lt}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          {visible.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No se encontraron marcas con «{query}».
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
              {visible.map((brand) => {
                const isActive = brand === activeBrand;
                const count = getBrandModelCount(brand, vehicleType);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => {
                      onSelectBrand(brand);
                      onClose();
                    }}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-all active:scale-95 ${
                      isActive
                        ? 'border-amber-400 bg-amber-500/20 text-white'
                        : 'border-slate-700/70 bg-slate-900/75 text-slate-200 hover:border-amber-400/50 hover:bg-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{brand}</p>
                      <p className="font-mono text-[9px] text-amber-300/80">
                        {count} {count === 1 ? 'modelo' : 'modelos'}
                      </p>
                    </div>
                    {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                  </button>
                );
              })}
            </div>
          )}

          {filtered.length > visible.length && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + 96)}
                className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
              >
                Mostrar más marcas ({filtered.length - visible.length} restantes)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ModelExplorerModalProps {
  vehicleType: 'car' | 'moto';
  brand: string;
  activeVariantId: string;
  onSelectModel: (variant: CarModelVariant) => void;
  onClose: () => void;
}

type EraFilter = 'all' | 'classic' | 'mid' | 'modern';

export const ModelExplorerModal: React.FC<ModelExplorerModalProps> = ({
  vehicleType,
  brand,
  activeVariantId,
  onSelectModel,
  onClose,
}) => {
  const models = useMemo(() => getBrandModels(brand, vehicleType), [brand, vehicleType]);
  const [query, setQuery] = useState('');
  const [era, setEra] = useState<EraFilter>('all');
  const [limit, setLimit] = useState(60);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (era === 'classic' && m.year >= 2000) return false;
      if (era === 'mid' && (m.year < 2000 || m.year >= 2020)) return false;
      if (era === 'modern' && m.year < 2020) return false;
      if (!q) return true;
      return (
        m.model.toLowerCase().includes(q) ||
        m.styleTag.toLowerCase().includes(q) ||
        String(m.year).includes(q)
      );
    });
  }, [models, query, era]);

  const visible = filtered.slice(0, limit);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-panel flex max-h-[90dvh] w-full max-w-4xl flex-col rounded-2xl border border-sky-400/55 bg-[#0b1829] p-4 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-700/60 pb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-300">
              <Car className="h-4 w-4" />
              <span>
                Modelos de {brand} ({models.length.toLocaleString('es-ES')})
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Catálogo real de {brand} — {models.length} {models.length === 1 ? 'modelo único' : 'modelos únicos'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Cerrar selector de modelos"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(60);
              }}
              placeholder={`Buscar en ${brand} (ej. GT, RS, Turbo, 2024, Carbon...)`}
              className="w-full rounded-xl border border-slate-600/80 bg-slate-900/90 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-1">
            {[
              { id: 'all' as EraFilter, label: 'Todos' },
              { id: 'classic' as EraFilter, label: 'Clásicos' },
              { id: 'mid' as EraFilter, label: '2000–2019' },
              { id: 'modern' as EraFilter, label: '2020–2026' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEra(item.id);
                  setLimit(60);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase ${
                  era === item.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          {visible.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No se encontraron modelos de {brand} con «{query}».
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((m) => {
                const isActive = m.id === activeVariantId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectModel(m);
                      onClose();
                    }}
                    className={`flex flex-col rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] ${
                      isActive
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-slate-700/70 bg-slate-900/75 text-slate-200 hover:border-sky-400/50 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold leading-tight">{m.model}</span>
                      <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {m.year}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-400">{m.styleTag}</p>
                    <div className="mt-1.5 flex items-center gap-2 font-mono text-[9px] text-emerald-300/90">
                      <span>Aero +{m.aeroBonus}</span>
                      <span>Prest +{m.prestigeBonus}</span>
                      <span>Man +{m.handlingBonus}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {filtered.length > visible.length && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((l) => l + 60)}
                className="rounded-lg border border-sky-400/50 bg-sky-500/15 px-4 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25"
              >
                Mostrar más modelos ({filtered.length - visible.length} restantes)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
