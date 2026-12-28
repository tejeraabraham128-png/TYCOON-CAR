import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Car,
  ChevronRight,
  Compass,
  FastForward,
  FlaskConical,
  Plus,
  X,
} from 'lucide-react';
import { HISTORICAL_EVENTS } from '../carGame/events';
import { formatMoney } from '../carGame/physics';
import type { AppView, CompanyState } from '../carGame/types';

const HQ_IMAGE = '/src/assets/images/hq_studio_ultra_1798319421897.jpg';

interface StudioHQProps {
  company: CompanyState;
  onNavigate: (view: AppView) => void;
  onStartNewCar: () => void;
  onAdvanceMonth: () => void;
  onDismissEvent?: () => void;
  onClickSound: () => void;
}

export const StudioHQ: React.FC<StudioHQProps> = ({
  company,
  onNavigate,
  onStartNewCar,
  onAdvanceMonth,
  onDismissEvent,
  onClickSound,
}) => {
  const activeCars = company.cars.filter((c) => c.onSale);
  const recallCount = company.cars.filter((c) => c.recallActive).length;
  const activeEvent = company.activeEventId
    ? HISTORICAL_EVENTS.find((ev) => ev.id === company.activeEventId) ?? null
    : null;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-[#07111e]">
      {/* Full-bleed Ultra-HD Panoramic Automotive Design Studio */}
      <img
        src={HQ_IMAGE}
        alt="Estudio de diseño automotriz Velox Motors"
        referrerPolicy="no-referrer"
        className="animate-hq-drift pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06101e]/35 via-transparent to-[#06101e]/86"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06101e]/86 via-transparent to-[#06101e]/35"
        aria-hidden="true"
      />

      {/* Active Sales Sidebar Panel & Historical Event Banner */}
      <div className="pan-viewport relative z-10 flex min-h-0 flex-1 items-start justify-between gap-4 p-4 lg:p-6">
        <div className="flex max-w-sm flex-col gap-2.5">
          {activeEvent && (
            <div className="animate-panel rounded-xl border border-amber-400/50 bg-[#091628]/96 p-3.5 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Evento · {activeEvent.year}</span>
                </div>
                {onDismissEvent && (
                  <button
                    type="button"
                    aria-label="Cerrar evento"
                    onClick={() => {
                      onClickSound();
                      onDismissEvent();
                    }}
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <h3 className="mt-1 font-display text-sm font-bold text-white">
                {activeEvent.title}
              </h3>
              <p className="mt-1 text-[11px] leading-snug text-slate-300">
                {activeEvent.description}
              </p>
              <p className="mt-2 rounded border border-amber-400/30 bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-semibold text-amber-200">
                {activeEvent.effectLabel}
              </p>
            </div>
          )}
        </div>

        <aside className="flex w-full max-w-xs shrink-0 flex-col gap-3 self-center">
          {recallCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onClickSound();
                onNavigate('garage');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl border border-rose-500/65 bg-rose-950/95 px-3.5 py-2.5 text-left shadow-xl transition-colors hover:bg-rose-900"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-rose-100">
                  {recallCount} llamada{recallCount === 1 ? '' : 's'} a revisión
                </p>
                <p className="text-[10px] text-rose-200/90">
                  Toca para revisar y reparar en el garaje
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-rose-300" />
            </button>
          )}

          <div className="rounded-xl border border-slate-400/25 bg-[#091628]/96 p-2.5 shadow-2xl lg:p-3.5">
            <h2 className="mb-2 text-center font-display text-[11px] font-bold uppercase tracking-widest text-slate-200 lg:mb-3 lg:text-xs">
              Ventas
            </h2>

            {activeCars.length === 0 ? (
              <div className="py-3 text-center text-[11px] text-slate-300 lg:py-6 lg:text-xs">
                No tienes modelos a la venta. Crea tu primer auto para generar ingresos.
              </div>
            ) : (
              <div className="max-h-[195px] space-y-1.5 overflow-y-auto pr-0.5 lg:max-h-[320px] lg:space-y-2">
                {activeCars.slice(0, 7).map((car) => (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => {
                      onClickSound();
                      onNavigate('garage');
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-500/35 bg-slate-900/72 px-2.5 py-2 text-left transition-colors hover:border-sky-400/80 hover:bg-slate-800/80 lg:px-3 lg:py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[11px] font-bold uppercase tracking-wide text-white lg:text-xs">
                        {car.draft.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 lg:mt-1 lg:gap-2">
                        <span className="font-mono text-[11px] font-semibold text-emerald-400 tabular-nums lg:text-xs">
                          $ {formatMoney(car.totalRevenue)}
                        </span>
                        <span className="rounded bg-[#1c75bc] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white tabular-nums lg:text-[10px]">
                          x{car.demandMultiplier.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-500/50 bg-slate-200 text-slate-900 lg:h-8 lg:w-8">
                      <ChevronRight className="h-3.5 w-3.5 stroke-[2.5] lg:h-4 lg:w-4" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Action Bar — single horizontal row, all labels visible */}
      <footer className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-t border-slate-600/40 bg-[#08121f]/97 px-2.5 py-1.5 lg:px-5 lg:py-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto lg:gap-2">
          <button
            type="button"
            onClick={() => {
              onClickSound();
              onNavigate('research');
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-500/50 bg-slate-800/85 px-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-100 whitespace-nowrap transition-colors hover:border-sky-400 hover:bg-slate-700 lg:h-10 lg:px-3.5 lg:text-xs"
          >
            <FlaskConical className="h-3.5 w-3.5 text-sky-400 lg:h-4 lg:w-4" />
            <span>I+D</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClickSound();
              onNavigate('stats');
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-500/50 bg-slate-800/85 px-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-100 whitespace-nowrap transition-colors hover:border-sky-400 hover:bg-slate-700 lg:h-10 lg:px-3.5 lg:text-xs"
          >
            <BarChart3 className="h-3.5 w-3.5 text-emerald-400 lg:h-4 lg:w-4" />
            <span>Mercado</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClickSound();
              onNavigate('garage');
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-500/50 bg-slate-800/85 px-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-100 whitespace-nowrap transition-colors hover:border-sky-400 hover:bg-slate-700 lg:h-10 lg:px-3.5 lg:text-xs"
          >
            <Car className="h-3.5 w-3.5 text-amber-400 lg:h-4 lg:w-4" />
            <span>Garaje ({company.cars.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClickSound();
              onNavigate('street');
            }}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-400/50 bg-[#1a222b] px-2.5 text-[11px] font-bold uppercase tracking-wide text-white whitespace-nowrap transition-colors hover:border-white/70 hover:bg-[#242f3b] lg:h-10 lg:px-3.5 lg:text-xs"
          >
            <Compass className="h-3.5 w-3.5 text-[#f06449] lg:h-4 lg:w-4" />
            <span>Calle</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClickSound();
              onAdvanceMonth();
            }}
            className="flex h-9 shrink-0 items-center gap-1 rounded-lg border border-slate-500/50 bg-slate-800/85 px-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-100 whitespace-nowrap transition-colors hover:border-emerald-400 hover:bg-slate-700 lg:h-10 lg:px-3.5 lg:text-xs"
            title="Simular un mes inmediatamente"
          >
            <FastForward className="h-3.5 w-3.5 text-emerald-300 lg:h-4 lg:w-4" />
            <span>+1 Mes</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onClickSound();
            onStartNewCar();
          }}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1c75bc] px-4 text-xs font-bold uppercase tracking-wider text-white whitespace-nowrap shadow-lg transition-all hover:bg-[#16609c] active:scale-[0.98] lg:h-11 lg:px-7 lg:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[2.8]" />
          <span>Crear vehículo</span>
        </button>
      </footer>
    </div>
  );
};
