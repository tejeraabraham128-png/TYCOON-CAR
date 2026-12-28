import type { CarClassId } from './types';

export interface HistoricalEvent {
  id: string;
  year: number;
  title: string;
  description: string;
  effectLabel: string;
  demandMods: Partial<Record<CarClassId, number>>;
  rpBonus?: number;
}

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  {
    id: 'oil_crisis_1973',
    year: 1973,
    title: 'Crisis del petróleo',
    description: 'El precio del combustible se dispara en todo el mundo. Los compradores priorizan autos compactos y eficientes.',
    effectLabel: 'Demanda: Económico ×1.4 · Deportivo ×0.75',
    demandMods: { economico: 1.4, medio: 1.15, deportivo: 0.75, lujoso: 0.85 },
    rpBonus: 10,
  },
  {
    id: 'turbo_era_1982',
    year: 1982,
    title: 'Fiebre del Turbo',
    description: 'Los deportivos compactos y berlinas turboalimentadas conquistan las revistas especializadas.',
    effectLabel: 'Demanda: Deportivo ×1.35 · De carreras ×1.3',
    demandMods: { deportivo: 1.35, carreras: 1.3, economico: 0.95 },
    rpBonus: 12,
  },
  {
    id: 'safety_wave_1990',
    year: 1990,
    title: 'Nueva normativa de seguridad',
    description: 'Los gobiernos exigen pruebas de choque más estrictas y airbags en las nuevas gamas.',
    effectLabel: 'Demanda: Medio ×1.25 · Premium ×1.25',
    demandMods: { medio: 1.25, premium: 1.25, lujoso: 1.15 },
    rpBonus: 14,
  },
  {
    id: 'suv_boom_1998',
    year: 1998,
    title: 'Auge mundial de los SUV',
    description: 'Las familias buscan vehículos elevados con tracción total y espacio para aventuras.',
    effectLabel: 'Demanda: Todoterreno ×1.45 · Premium ×1.2',
    demandMods: { todoterreno: 1.45, premium: 1.2 },
    rpBonus: 15,
  },
  {
    id: 'hypercar_era_2005',
    year: 2005,
    title: 'Era de los superdeportivos',
    description: 'Récords de velocidad y fibra de carbono dominan los salones internacionales.',
    effectLabel: 'Demanda: Deportivo ×1.35 · Lujoso ×1.3',
    demandMods: { deportivo: 1.35, lujoso: 1.3, carreras: 1.4 },
    rpBonus: 18,
  },
  {
    id: 'eco_shift_2015',
    year: 2015,
    title: 'Transición ecológica y eléctrica',
    description: 'Nuevos impuestos a emisiones disparan el interés por autos eficientes y propulsión eléctrica.',
    effectLabel: 'Demanda: Económico ×1.35 · Premium ×1.2',
    demandMods: { economico: 1.35, medio: 1.25, premium: 1.2 },
    rpBonus: 22,
  },
];
