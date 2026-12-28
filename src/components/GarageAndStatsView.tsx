import React from 'react';
import {
  AlertTriangle,
  Banknote,
  Car,
  Crown,
  RotateCcw,
  Star,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import { MONTHS_ES } from '../carGame/catalog';
import { findAnyVariant } from '../carGame/motos100';
import { formatCompact, formatMoney } from '../carGame/physics';
import type { CompanyState, LaunchedCar } from '../carGame/types';
import { CarVisualizer } from './CarVisualizer';
import { StudioBackdrop } from './StudioBackdrop';

interface GarageViewProps {
  company: CompanyState;
  onToggleSale: (carId: string) => void;
  onResolveRecall: (carId: string) => void;
  onOpenReview: (car: LaunchedCar) => void;
  onDriveCar: (carId: string) => void;
  onStartNewCar: () => void;
}

export const GarageView: React.FC<GarageViewProps> = ({
  company,
  onToggleSale,
  onResolveRecall,
  onOpenReview,
  onDriveCar,
  onStartNewCar,
}) => {
  return (
    <StudioBackdrop theme="workshop">
      <div className="pan-viewport flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Mis coches y motos fabricados
            </h2>
            <p className="text-xs text-slate-300">
              {company.cars.length} modelo{company.cars.length === 1 ? '' : 's'} diseñados ·{' '}
              {company.cars.filter((c) => c.onSale).length} en venta actualmente
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNewCar}
            className="rounded-lg bg-[#1c75bc] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-[#16609c]"
          >
            + Crear vehículo
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {company.cars.map((car) => {
            const vType = car.draft.vehicleType ?? 'car';
            const variant = findAnyVariant(car.draft.modelVariantId, vType);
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
            return (
              <div
                key={car.id}
                className="flex flex-col justify-between rounded-xl border border-slate-600/50 bg-[#0b1624]/96 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate font-display text-base font-bold uppercase tracking-wide text-white">
                          {car.draft.name}
                        </h3>
                        {vType === 'moto' && (
                          <span className="shrink-0 rounded bg-orange-500/25 px-1.5 py-0.5 text-[9px] font-bold uppercase text-orange-200">
                            Moto
                          </span>
                        )}
                        {hasFusion && (
                          <span className="shrink-0 rounded bg-purple-500/25 px-1.5 py-0.5 text-[9px] font-bold uppercase text-purple-200">
                            Fusión
                          </span>
                        )}
                        {car.aiReview && (
                          <span className="shrink-0 rounded bg-emerald-500/25 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-200">
                            IA
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        {car.engineName} · {MONTHS_ES[car.launchedMonth]} {car.launchedYear}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <div className="flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {car.ratingScore.toFixed(1)}
                      </div>
                      {car.tierLabel && (
                        <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-sky-200">
                          {car.tierLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="my-2 rounded-lg bg-gradient-to-b from-slate-800/40 to-slate-900/70 p-2">
                    <CarVisualizer
                      bodyId={car.draft.bodyId}
                      renderKey={variant.renderKey}
                      variantScaleX={variant.scaleX}
                      variantScaleY={variant.scaleY}
                      hue={car.draft.paintHue}
                      sat={car.draft.paintSat}
                      light={car.draft.paintLight}
                      finishId={car.draft.paintFinishId}
                      rimStyleId={car.draft.rimStyleId}
                      suspensionId={car.draft.suspensionId}
                      frontDiscMm={car.draft.frontDiscMm}
                      rearDiscMm={car.draft.rearDiscMm}
                      frontBrakeId={car.draft.frontBrakeId}
                      rearBrakeId={car.draft.rearBrakeId}
                      frontCaliperId={car.draft.frontCaliperId}
                      rearCaliperId={car.draft.rearCaliperId}
                      headlightsId={car.draft.headlightsId}
                      exhaustId={car.draft.exhaustId}
                      hasSpoiler={car.draft.hasSpoiler}
                      doorStyleId={car.draft.doorStyleId}
                      turboKitId={car.draft.turboKitId}
                      windowTintColor={car.draft.windowTintColor}
                      windowTintOpacity={car.draft.windowTintOpacity}
                      underglowColor={car.draft.underglowColor}
                      rimTintId={car.draft.rimTintId}
                      liveryId={car.draft.liveryId}
                      stanceId={car.draft.stanceId}
                      compact
                    />
                  </div>

                  <p className="mb-2.5 text-xs leading-snug text-slate-300">
                    {car.criticsNote}
                  </p>

                  {car.reviewBreakdown && (
                    <div className="mb-3 grid grid-cols-7 gap-0.5 rounded-lg border border-slate-700/50 bg-slate-900/60 p-1.5 text-center">
                      {[
                        { label: 'Dis', val: car.reviewBreakdown.diseno },
                        { label: 'Pot', val: car.reviewBreakdown.prestaciones },
                        { label: 'Man', val: car.reviewBreakdown.comportamiento ?? car.specs.handling / 10 },
                        { label: 'Con', val: car.reviewBreakdown.confort },
                        { label: 'Seg', val: car.reviewBreakdown.seguridad },
                        { label: 'Tec', val: car.reviewBreakdown.tecnologia ?? car.specs.techScore / 10 },
                        { label: 'Val', val: car.reviewBreakdown.valor },
                      ].map((m) => (
                        <div key={m.label}>
                          <p className="text-[8px] uppercase text-slate-400">{m.label}</p>
                          <p className="font-mono text-[10px] font-bold text-sky-300 tabular-nums">
                            {m.val.toFixed(1)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                {car.recallActive && (
                  <div className="mb-3 rounded-lg border border-rose-500/60 bg-rose-950/65 p-2.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-rose-200">
                          Llamada a revisión
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-rose-100/90">
                          {car.recallReason || 'Defecto mecánico detectado en unidades vendidas.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onResolveRecall(car.id)}
                          disabled={company.money < (car.recallCost ?? 0)}
                          className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                            company.money >= (car.recallCost ?? 0)
                              ? 'bg-rose-600 text-white hover:bg-rose-500'
                              : 'cursor-not-allowed bg-slate-700 text-slate-400'
                          }`}
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Retirar y reparar ($ {formatMoney(car.recallCost ?? 0)})
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 border-y border-slate-700/60 py-2.5 text-center">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">Potencia</p>
                    <p className="font-mono text-xs font-bold text-white tabular-nums">
                      {car.specs.powerHp} CV
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">0-100</p>
                    <p className="font-mono text-xs font-bold text-white tabular-nums">
                      {car.specs.zeroToHundred} s
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">Precio</p>
                    <p className="font-mono text-xs font-bold text-emerald-300 tabular-nums">
                      $ {formatMoney(car.draft.salePrice)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] text-slate-300">
                  <span className="font-mono font-bold text-white tabular-nums">
                    {formatCompact(car.unitsSold)}
                  </span>{' '}
                  uds ·{' '}
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">
                    $ {formatMoney(car.totalRevenue)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDriveCar(car.id)}
                    className="rounded-lg bg-[#d94832] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c23b26]"
                  >
                    Conducir
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenReview(car)}
                    className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-200 transition-colors hover:bg-amber-500/25"
                  >
                    Reseñas IA
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSale(car.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                      car.onSale
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        : 'border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {car.onSale ? 'En venta' : 'Retirado'}
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </StudioBackdrop>
  );
};

interface StatsViewProps {
  company: CompanyState;
  onResetGame: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ company, onResetGame }) => {
  const maxRev = Math.max(100000, ...company.salesHistory.map((s) => s.revenue));
  const totalSold = company.cars.reduce((acc, c) => acc + c.unitsSold, 0);
  const totalRev = company.cars.reduce((acc, c) => acc + c.totalRevenue, 0);

  return (
    <StudioBackdrop theme="blueprint">
      <div className="pan-viewport mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">{company.name}</h2>
            <p className="text-xs text-sky-200/80">
              Nivel {company.level} · {company.unlockedResearch.length} tecnologías investigadas
            </p>
          </div>
          <button
            type="button"
            onClick={onResetGame}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/70"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Nueva partida
          </button>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { icon: Banknote, label: 'Beneficio acumulado', value: `$ ${formatMoney(totalRev)}`, tone: 'text-emerald-400' },
            { icon: Car, label: 'Unidades vendidas', value: formatCompact(totalSold), tone: 'text-sky-300' },
            { icon: Users, label: 'Seguidores', value: formatCompact(company.followers), tone: 'text-amber-300' },
            { icon: Crown, label: 'Reputación', value: `${Math.round(company.reputation)}%`, tone: 'text-purple-300' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-600/45 bg-[#0b1929]/82 p-4"
            >
              <stat.icon className={`h-4 w-4 ${stat.tone}`} />
              <p className="mt-2 text-[11px] text-slate-400">{stat.label}</p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Monthly Revenue Bar Chart */}
        <section className="rounded-xl border border-slate-600/45 bg-[#0b1929]/82 p-5">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Ingresos mensuales recientes
            </h3>
          </div>

          <div className="flex h-52 items-end gap-2 sm:gap-3">
            {company.salesHistory.map((entry, idx) => {
              const pct = Math.max(4, Math.round((entry.revenue / maxRev) * 100));
              return (
                <div key={`${entry.label}-${idx}`} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                    {formatMoney(entry.revenue)}
                  </span>
                  <div className="flex h-36 w-full items-end overflow-hidden rounded-t bg-slate-800/70">
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-[#1c75bc] to-sky-400 transition-all duration-300"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-slate-300">{entry.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </StudioBackdrop>
  );
};
