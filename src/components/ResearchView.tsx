import React, { useState } from 'react';
import {
  Armchair,
  Banknote,
  Car,
  Check,
  Cog,
  Disc,
  Flag,
  FlaskConical,
  Layers,
  Palette,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { RESEARCH_CATEGORIES, RESEARCH_TREE } from '../carGame/catalog';
import { formatMoney } from '../carGame/physics';
import type { CompanyState, ResearchCategory, ResearchItem } from '../carGame/types';
import { StudioBackdrop } from './StudioBackdrop';

interface ResearchViewProps {
  company: CompanyState;
  onUnlock: (item: ResearchItem) => void;
  onClickSound: () => void;
}

const CategoryIcon: React.FC<{ id: ResearchCategory }> = ({ id }) => {
  switch (id) {
    case 'motor':
      return <Cog className="h-4 w-4" />;
    case 'carrocerias':
      return <Car className="h-4 w-4" />;
    case 'chasis':
      return <Wrench className="h-4 w-4" />;
    case 'apariencia':
      return <Palette className="h-4 w-4" />;
    case 'interior':
      return <Armchair className="h-4 w-4" />;
    case 'seguridad':
      return <ShieldCheck className="h-4 w-4" />;
  }
};

const ItemIcon: React.FC<{ icon: string }> = ({ icon }) => {
  switch (icon) {
    case 'bolt':
      return <Zap className="h-7 w-7 text-sky-300" />;
    case 'car':
      return <Car className="h-7 w-7 text-slate-200" />;
    case 'flag':
      return <Flag className="h-7 w-7 text-emerald-300" />;
    case 'shield':
      return <ShieldCheck className="h-7 w-7 text-sky-300" />;
    case 'disc':
      return <Disc className="h-7 w-7 text-amber-300" />;
    case 'palette':
      return <Palette className="h-7 w-7 text-rose-300" />;
    case 'seat':
      return <Armchair className="h-7 w-7 text-amber-200" />;
    case 'layers':
      return <Layers className="h-7 w-7 text-slate-200" />;
    default:
      return <Cog className="h-7 w-7 text-slate-200" />;
  }
};

export const ResearchView: React.FC<ResearchViewProps> = ({
  company,
  onUnlock,
  onClickSound,
}) => {
  const [category, setCategory] = useState<ResearchCategory>('motor');
  const items = RESEARCH_TREE.filter((r) => r.category === category);

  return (
    <StudioBackdrop theme="blueprint">
      <div className="pan-viewport flex flex-1 flex-col gap-4 p-4 lg:flex-row lg:p-6">
        {/* Left Category Tabs with Progress Bars */}
        <aside className="flex shrink-0 gap-2 overflow-x-auto lg:w-60 lg:flex-col lg:overflow-visible">
          {RESEARCH_CATEGORIES.map((cat) => {
            const catItems = RESEARCH_TREE.filter((r) => r.category === cat.id);
            const doneCount = catItems.filter((r) =>
              company.unlockedResearch.includes(r.id)
            ).length;
            const pct = catItems.length ? Math.round((doneCount / catItems.length) * 100) : 0;
            const active = category === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onClickSound();
                  setCategory(cat.id);
                }}
                className={`flex min-w-[140px] flex-col gap-1.5 rounded-lg border px-3.5 py-2.5 text-left transition-all lg:w-full ${
                  active
                    ? 'border-white bg-gradient-to-r from-slate-100 to-slate-200 text-slate-900 shadow-lg'
                    : 'border-slate-600/40 bg-[#0b1929]/75 text-slate-200 hover:border-sky-400/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
                    <CategoryIcon id={cat.id} />
                    {cat.label}
                  </span>
                  <span className="font-mono text-[10px] font-semibold tabular-nums opacity-80">
                    {doneCount}/{catItems.length}
                  </span>
                </div>
                <div
                  className={`h-1.5 w-full overflow-hidden rounded-full ${
                    active ? 'bg-slate-400/40' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      active ? 'bg-[#1c75bc]' : 'bg-sky-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Blueprint Cards Grid */}
        <main className="pan-viewport grid flex-1 grid-cols-1 gap-3 pr-1 sm:grid-cols-2 xl:grid-cols-3 content-start">
          {items.map((item) => {
            const unlocked = company.unlockedResearch.includes(item.id);
            const canAffordMoney = company.money >= item.moneyCost;
            const canAffordRp = company.researchPoints >= item.rpCost;
            const canBuy = !unlocked && canAffordMoney && canAffordRp;

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-sky-400/50 bg-sky-950/45'
                    : 'border-slate-500/35 bg-[#0e2645]/82'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-500/40 bg-slate-900/60">
                    <ItemIcon icon={item.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="rounded bg-[#1c75bc] px-1.5 py-0.5 font-bold text-white">
                        {item.year}
                      </span>
                      <span className={unlocked ? 'text-emerald-300 font-semibold' : 'text-slate-300'}>
                        {unlocked ? '100%' : 'Disponible'}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-white">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>

                {!unlocked && (
                  <div className="flex items-center justify-center gap-4 border-t border-slate-600/40 pt-2.5 text-xs font-mono font-semibold tabular-nums">
                    <span className={`flex items-center gap-1 ${canAffordRp ? 'text-sky-300' : 'text-rose-400'}`}>
                      <FlaskConical className="h-3.5 w-3.5" />
                      {item.rpCost}
                    </span>
                    <span className={`flex items-center gap-1 ${canAffordMoney ? 'text-emerald-300' : 'text-rose-400'}`}>
                      <Banknote className="h-3.5 w-3.5" />
                      {formatMoney(item.moneyCost)}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canBuy && !unlocked}
                  onClick={() => {
                    if (canBuy) onUnlock(item);
                  }}
                  className={`flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                    unlocked
                      ? 'cursor-default border border-sky-400/50 bg-[#1c75bc]/80 text-white'
                      : canBuy
                        ? 'bg-[#1c75bc] text-white shadow hover:bg-[#16609c]'
                        : 'cursor-not-allowed border border-slate-600/50 bg-slate-800/70 text-slate-400'
                  }`}
                >
                  {unlocked ? (
                    <>
                      <Check className="h-4 w-4" />
                      Investigado
                    </>
                  ) : (
                    'Investigar'
                  )}
                </button>
              </div>
            );
          })}
        </main>
      </div>
    </StudioBackdrop>
  );
};
