import { RESEARCH_TREE } from './catalog';
import { createInitialCompany, INFINITE_MONEY, INFINITE_RP } from './physics';
import type { CompanyState } from './types';

const STORAGE_KEY = 'velox_tycoon_save_v1';

export function loadCompany(): CompanyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialCompany();
    const parsed = JSON.parse(raw) as Partial<CompanyState>;
    if (!parsed || !Array.isArray(parsed.engines) || !Array.isArray(parsed.cars)) {
      return createInitialCompany();
    }
    const base = createInitialCompany();
    return {
      ...base,
      ...parsed,
      money: INFINITE_MONEY,
      researchPoints: INFINITE_RP,
      reputation: 100,
      followers: Math.max(parsed.followers ?? 0, 25_000_000),
      level: 99,
      engines: parsed.engines.length > 0 ? parsed.engines : base.engines,
      unlockedResearch: RESEARCH_TREE.map((r) => r.id),
      salesHistory: Array.isArray(parsed.salesHistory) ? parsed.salesHistory : base.salesHistory,
    };
  } catch {
    return createInitialCompany();
  }
}

export function saveCompany(company: CompanyState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(company));
  } catch {
    // Ignore quota errors
  }
}

export function resetCompany(): CompanyState {
  const fresh = createInitialCompany();
  saveCompany(fresh);
  return fresh;
}
