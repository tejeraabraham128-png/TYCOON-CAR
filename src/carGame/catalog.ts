import type {
  BodyId,
  CarClassId,
  EngineLayout,
  ResearchCategory,
  ResearchItem,
} from './types';

export interface OptionItem {
  id: string;
  name: string;
  cost: number;
  weight?: number;
  researchId?: string;
  handlingMod?: number;
  offroadMod?: number;
  comfortMod?: number;
  prestigeMod?: number;
  appealMod?: number;
  safetyMod?: number;
  reliabilityMod?: number;
  gripMod?: number;
  consumptionMod?: number;
  emissionsMod?: number;
  powerMod?: number;
  torqueMod?: number;
  brakePower?: number;
  desc?: string;
}

export const MONTHS_ES = [
  'Ene.',
  'Feb.',
  'Mar.',
  'Abr.',
  'May.',
  'Jun.',
  'Jul.',
  'Ago.',
  'Sep.',
  'Oct.',
  'Nov.',
  'Dic.',
];

export const CAR_CLASSES: {
  id: CarClassId;
  name: string;
  color: string;
  targetWeights: {
    handling: number;
    offroad: number;
    comfort: number;
    prestige: number;
    appeal: number;
    safety: number;
    economy: number;
  };
  idealPrice: number;
  marketSize: number;
}[] = [
  {
    id: 'economico',
    name: 'Económico',
    color: '#E5E7EB',
    targetWeights: { handling: 0.1, offroad: 0.05, comfort: 0.18, prestige: 0.02, appeal: 0.12, safety: 0.18, economy: 0.35 },
    idealPrice: 15000,
    marketSize: 2.2,
  },
  {
    id: 'medio',
    name: 'Medio',
    color: '#93C5FD',
    targetWeights: { handling: 0.18, offroad: 0.05, comfort: 0.22, prestige: 0.1, appeal: 0.15, safety: 0.18, economy: 0.12 },
    idealPrice: 28000,
    marketSize: 1.75,
  },
  {
    id: 'todoterreno',
    name: 'Todoterreno',
    color: '#D6B894',
    targetWeights: { handling: 0.1, offroad: 0.4, comfort: 0.12, prestige: 0.06, appeal: 0.1, safety: 0.15, economy: 0.07 },
    idealPrice: 36000,
    marketSize: 1.25,
  },
  {
    id: 'premium',
    name: 'Premium',
    color: '#FCD34D',
    targetWeights: { handling: 0.18, offroad: 0.03, comfort: 0.26, prestige: 0.22, appeal: 0.16, safety: 0.12, economy: 0.03 },
    idealPrice: 54000,
    marketSize: 0.92,
  },
  {
    id: 'lujoso',
    name: 'Lujoso',
    color: '#C4B5FD',
    targetWeights: { handling: 0.1, offroad: 0.02, comfort: 0.34, prestige: 0.3, appeal: 0.14, safety: 0.08, economy: 0.02 },
    idealPrice: 105000,
    marketSize: 0.52,
  },
  {
    id: 'deportivo',
    name: 'Deportivo',
    color: '#FCA5A5',
    targetWeights: { handling: 0.34, offroad: 0.0, comfort: 0.08, prestige: 0.18, appeal: 0.3, safety: 0.08, economy: 0.02 },
    idealPrice: 78000,
    marketSize: 0.72,
  },
  {
    id: 'carreras',
    name: 'De carreras',
    color: '#86EFAC',
    targetWeights: { handling: 0.45, offroad: 0.0, comfort: 0.02, prestige: 0.2, appeal: 0.25, safety: 0.08, economy: 0.0 },
    idealPrice: 165000,
    marketSize: 0.38,
  },
];

export interface BodySpec {
  id: BodyId;
  name: string;
  tagline: string;
  capacityL: number;
  baseWeight: number;
  toolingCost: number;
  baseCost: number;
  baseAeroDrag: number;
  handlingMod: number;
  offroadMod: number;
  comfortMod: number;
  prestigeMod: number;
  appealMod: number;
  researchId?: string;
}

export const CAR_BODIES: BodySpec[] = [
  {
    id: 'sedan',
    name: 'Sedán',
    tagline: 'Carrocería clásica',
    capacityL: 6.0,
    baseWeight: 820,
    toolingCost: 145000,
    baseCost: 4200,
    baseAeroDrag: 0.31,
    handlingMod: 10,
    offroadMod: 5,
    comfortMod: 18,
    prestigeMod: 8,
    appealMod: 16,
  },
  {
    id: 'hatchback',
    name: 'Hatchback',
    tagline: 'Ágil y urbano',
    capacityL: 4.4,
    baseWeight: 710,
    toolingCost: 120000,
    baseCost: 3400,
    baseAeroDrag: 0.32,
    handlingMod: 16,
    offroadMod: 4,
    comfortMod: 12,
    prestigeMod: 4,
    appealMod: 18,
  },
  {
    id: 'coupe',
    name: 'Coupé',
    tagline: 'Silueta elegante',
    capacityL: 5.2,
    baseWeight: 780,
    toolingCost: 220000,
    baseCost: 5600,
    baseAeroDrag: 0.27,
    handlingMod: 22,
    offroadMod: 2,
    comfortMod: 14,
    prestigeMod: 18,
    appealMod: 28,
  },
  {
    id: 'suv',
    name: 'SUV Todoterreno',
    tagline: 'Alto y versátil',
    capacityL: 7.2,
    baseWeight: 1120,
    toolingCost: 360000,
    baseCost: 7200,
    baseAeroDrag: 0.39,
    handlingMod: 4,
    offroadMod: 34,
    comfortMod: 22,
    prestigeMod: 14,
    appealMod: 20,
    researchId: 'body_suv',
  },
  {
    id: 'pickup',
    name: 'Camioneta',
    tagline: 'Trabajo pesado',
    capacityL: 7.6,
    baseWeight: 1210,
    toolingCost: 340000,
    baseCost: 6800,
    baseAeroDrag: 0.41,
    handlingMod: 2,
    offroadMod: 38,
    comfortMod: 12,
    prestigeMod: 8,
    appealMod: 16,
    researchId: 'body_pickup',
  },
  {
    id: 'sport_coupe',
    name: 'Cupé deportivo',
    tagline: 'Motor central aerodinámico',
    capacityL: 6.4,
    baseWeight: 740,
    toolingCost: 1400000,
    baseCost: 15500,
    baseAeroDrag: 0.24,
    handlingMod: 36,
    offroadMod: 0,
    comfortMod: 8,
    prestigeMod: 34,
    appealMod: 42,
    researchId: 'body_sport_coupe',
  },
  {
    id: 'cabrio',
    name: 'Cabrio',
    tagline: 'Descapotable de placer',
    capacityL: 5.0,
    baseWeight: 840,
    toolingCost: 650000,
    baseCost: 9200,
    baseAeroDrag: 0.34,
    handlingMod: 18,
    offroadMod: 0,
    comfortMod: 18,
    prestigeMod: 28,
    appealMod: 36,
    researchId: 'body_cabrio',
  },
  {
    id: 'race',
    name: 'Prototipo GT',
    tagline: 'Solo pista y competición',
    capacityL: 8.2,
    baseWeight: 680,
    toolingCost: 2600000,
    baseCost: 28000,
    baseAeroDrag: 0.21,
    handlingMod: 48,
    offroadMod: 0,
    comfortMod: 2,
    prestigeMod: 40,
    appealMod: 48,
    researchId: 'body_race',
  },
];

export const BODY_MATERIALS: OptionItem[] = [
  { id: 'steel', name: 'Acero estampado', cost: 800, weight: 0, safetyMod: 12, reliabilityMod: 8, prestigeMod: 0 },
  { id: 'galv_steel', name: 'Acero reforzado', cost: 1800, weight: 35, safetyMod: 22, reliabilityMod: 12, prestigeMod: 4 },
  { id: 'aluminum', name: 'Aluminio', cost: 4200, weight: -110, safetyMod: 18, reliabilityMod: 6, prestigeMod: 14, researchId: 'mat_aluminum' },
  { id: 'fiberglass', name: 'Fibra de vidrio', cost: 3400, weight: -155, safetyMod: 8, reliabilityMod: -4, prestigeMod: 10, researchId: 'mat_fiberglass' },
  { id: 'carbon', name: 'Fibra de carbono', cost: 14500, weight: -245, safetyMod: 28, reliabilityMod: 4, prestigeMod: 30, appealMod: 12, researchId: 'mat_carbon' },
];

export const AIRBAGS: OptionItem[] = [
  { id: 'none', name: 'Ninguno', cost: 0, weight: 0, safetyMod: 0 },
  { id: 'front', name: 'Frontales', cost: 650, weight: 10, safetyMod: 18 },
  { id: 'side', name: 'Frontales + Laterales', cost: 1400, weight: 18, safetyMod: 30, researchId: 'sec_airbags' },
  { id: 'full', name: 'Envolventes 360°', cost: 2800, weight: 28, safetyMod: 42, prestigeMod: 8, researchId: 'sec_airbags_pro' },
];

export const PASSIVE_SAFETY: OptionItem[] = [
  { id: 'none', name: 'Básica', cost: 0, weight: 0, safetyMod: 8 },
  { id: 'belts', name: 'Pretensores reforzados', cost: 550, weight: 8, safetyMod: 20 },
  { id: 'cage', name: 'Célula de seguridad', cost: 3100, weight: 42, safetyMod: 38, handlingMod: 6, researchId: 'sec_cage' },
];

export const ENGINE_LAYOUTS: {
  id: EngineLayout;
  name: string;
  cylinders: number;
  basePowerPerL: number;
  baseTorquePerL: number;
  baseWeight: number;
  volumeFactor: number;
  baseCost: number;
  maxDisp: number;
  minDisp: number;
  researchId?: string;
}[] = [
  { id: 'I4', name: '4 en línea (I4)', cylinders: 4, basePowerPerL: 62, baseTorquePerL: 92, baseWeight: 125, volumeFactor: 1.0, baseCost: 1800, minDisp: 1.0, maxDisp: 2.8 },
  { id: 'V6', name: 'V6', cylinders: 6, basePowerPerL: 74, baseTorquePerL: 104, baseWeight: 175, volumeFactor: 1.08, baseCost: 3400, minDisp: 2.4, maxDisp: 4.5 },
  { id: 'V8', name: 'V8', cylinders: 8, basePowerPerL: 84, baseTorquePerL: 118, baseWeight: 235, volumeFactor: 1.12, baseCost: 5800, minDisp: 3.6, maxDisp: 7.0, researchId: 'eng_v8' },
  { id: 'V10', name: 'V10', cylinders: 10, basePowerPerL: 96, baseTorquePerL: 112, baseWeight: 265, volumeFactor: 1.16, baseCost: 9200, minDisp: 4.5, maxDisp: 6.5, researchId: 'eng_v10' },
  { id: 'V12', name: 'V12', cylinders: 12, basePowerPerL: 104, baseTorquePerL: 124, baseWeight: 305, volumeFactor: 1.18, baseCost: 13800, minDisp: 5.2, maxDisp: 7.6, researchId: 'eng_v12' },
  { id: 'EV', name: 'Eléctrico Dual', cylinders: 0, basePowerPerL: 112, baseTorquePerL: 165, baseWeight: 310, volumeFactor: 0.72, baseCost: 11500, minDisp: 2.0, maxDisp: 6.0, researchId: 'eng_ev' },
];

export const ENGINE_MATERIALS: OptionItem[] = [
  { id: 'cast_iron', name: 'Hierro fundido', cost: 400, weight: 45, reliabilityMod: 10, powerMod: 1.0 },
  { id: 'alu_block', name: 'Aluminio', cost: 1450, weight: -25, reliabilityMod: 4, powerMod: 1.06 },
  { id: 'forged_alu', name: 'Aleación forjada', cost: 3400, weight: -48, reliabilityMod: 12, powerMod: 1.14, researchId: 'eng_forged' },
];

export const ASPIRATIONS: OptionItem[] = [
  { id: 'na', name: 'Atmosférico', cost: 0, weight: 0, powerMod: 1.0, torqueMod: 1.0, reliabilityMod: 8, consumptionMod: 1.0 },
  { id: 'turbo', name: 'Turbo', cost: 1600, weight: 18, powerMod: 1.28, torqueMod: 1.32, reliabilityMod: -4, consumptionMod: 1.08 },
  { id: 'biturbo', name: 'Biturbo', cost: 3900, weight: 32, powerMod: 1.52, torqueMod: 1.55, reliabilityMod: -10, consumptionMod: 1.16, researchId: 'eng_biturbo' },
];

export const FUELS: OptionItem[] = [
  { id: 'gasoline', name: 'Gasolina', cost: 0, powerMod: 1.0, torqueMod: 1.0, emissionsMod: 1.0, consumptionMod: 1.0 },
  { id: 'premium_gas', name: 'Gasolina 98', cost: 450, powerMod: 1.09, torqueMod: 1.07, emissionsMod: 0.96, consumptionMod: 0.95 },
  { id: 'diesel', name: 'Diésel', cost: 600, powerMod: 0.86, torqueMod: 1.28, emissionsMod: 1.12, consumptionMod: 0.78 },
  { id: 'electric', name: 'Batería Ion-Litio', cost: 3200, powerMod: 1.15, torqueMod: 1.35, emissionsMod: 0.0, consumptionMod: 0.0 },
];

export const GEARBOX_TYPES: OptionItem[] = [
  { id: 'manual', name: 'Manual', cost: 500, weight: 0, handlingMod: 8, comfortMod: 2, reliabilityMod: 10 },
  { id: 'auto', name: 'Automática', cost: 1450, weight: 24, handlingMod: 3, comfortMod: 14, reliabilityMod: 4 },
  { id: 'dct', name: 'Doble embrague', cost: 3200, weight: 16, handlingMod: 18, comfortMod: 10, reliabilityMod: -2, researchId: 'tra_dct' },
  { id: 'seq', name: 'Secuencial', cost: 4800, weight: -10, handlingMod: 24, comfortMod: -6, reliabilityMod: -4, researchId: 'tra_seq' },
];

export const DIFFERENTIALS: OptionItem[] = [
  { id: 'open', name: 'Normal', cost: 300, handlingMod: 0, offroadMod: 0, gripMod: 0 },
  { id: 'lsd', name: 'Autoblocante', cost: 1200, handlingMod: 12, offroadMod: 10, gripMod: 10 },
  { id: 'torsen', name: 'Deportivo Torsen', cost: 2400, handlingMod: 20, offroadMod: 14, gripMod: 16, researchId: 'tra_diff_pro' },
  { id: 'active', name: 'Vectorial activo', cost: 4100, handlingMod: 28, offroadMod: 20, gripMod: 22, researchId: 'tra_diff_pro' },
];

export const DRIVETRAINS: OptionItem[] = [
  { id: 'rwd', name: 'Tracción trasera', cost: 650, weight: 18, handlingMod: 12, offroadMod: 4, gripMod: 0 },
  { id: 'fwd', name: 'Tracción delantera', cost: 450, weight: 0, handlingMod: 6, offroadMod: 8, gripMod: 6 },
  { id: 'awd', name: 'Tracción total (AWD)', cost: 2800, weight: 62, handlingMod: 18, offroadMod: 32, gripMod: 24 },
];

export const TRACTION_ASSISTS: OptionItem[] = [
  { id: 'none', name: 'Ninguno', cost: 0, weight: 0, safetyMod: 0, gripMod: 0, handlingMod: 0 },
  { id: 'abs', name: 'ABS', cost: 600, weight: 8, safetyMod: 12, gripMod: 6, handlingMod: 6 },
  { id: 'esp', name: 'ABS + Control de tracción', cost: 1550, weight: 14, safetyMod: 22, gripMod: 16, handlingMod: 12, researchId: 'tra_esp' },
];

export const SUSPENSIONS: OptionItem[] = [
  { id: 'normal', name: 'Normal', cost: 500, weight: 0, handlingMod: 6, offroadMod: 6, comfortMod: 8 },
  { id: 'comfort', name: 'Confort hidráulica', cost: 1400, weight: 12, handlingMod: 4, offroadMod: 8, comfortMod: 24 },
  { id: 'sport', name: 'Deportiva', cost: 1900, weight: -8, handlingMod: 24, offroadMod: -4, comfortMod: -2 },
  { id: 'offroad', name: 'Todoterreno elevada', cost: 2100, weight: 28, handlingMod: -4, offroadMod: 34, comfortMod: 6 },
  { id: 'adaptive', name: 'Neumática adaptativa', cost: 4200, weight: 18, handlingMod: 28, offroadMod: 20, comfortMod: 28, researchId: 'cha_adaptive' },
];

export const BRAKE_TYPES: OptionItem[] = [
  { id: 'drum', name: 'Tambores', cost: 250, weight: 0, brakePower: 38, reliabilityMod: 6 },
  { id: 'disc', name: 'Discos sólidos', cost: 650, weight: 6, brakePower: 66, reliabilityMod: 4 },
  { id: 'vent_disc', name: 'Discos ventilados', cost: 1450, weight: 12, brakePower: 92, reliabilityMod: 6 },
  { id: 'slotted', name: 'Perforados flotantes', cost: 2650, weight: 8, brakePower: 112, handlingMod: 4, reliabilityMod: 8 },
  { id: 'ceramic', name: 'Carbonocerámicos', cost: 4800, weight: -12, brakePower: 138, handlingMod: 6, reliabilityMod: 10, researchId: 'cha_ceramic' },
  { id: 'f1_carbon', name: 'Carbono-Carbono F1', cost: 9200, weight: -24, brakePower: 168, handlingMod: 10, prestigeMod: 10, reliabilityMod: 8, researchId: 'cha_ceramic' },
];

export const BRAKE_CALIPERS: OptionItem[] = [
  { id: 'none', name: 'Estándar', cost: 0, brakePower: 0, appealMod: 0 },
  { id: 'sport_2', name: '2 pistones plata', cost: 420, brakePower: 14, appealMod: 4 },
  { id: 'sport_4', name: '4 pistones roja', cost: 980, brakePower: 28, appealMod: 10 },
  { id: 'race_6', name: '6 pistones dorada', cost: 2150, brakePower: 46, appealMod: 16, researchId: 'cha_ceramic' },
  { id: 'endurance_8', name: '8 pistones azul', cost: 3400, brakePower: 62, handlingMod: 4, appealMod: 20, researchId: 'cha_ceramic' },
  { id: 'f1_10', name: '10 pistones F1 lima', cost: 5200, brakePower: 82, handlingMod: 8, appealMod: 24, prestigeMod: 8, researchId: 'cha_ceramic' },
];

export const BRAKE_LINE_OPTIONS: OptionItem[] = [
  { id: 'rubber', name: 'Goma OEM + DOT 4', cost: 0, brakePower: 0, reliabilityMod: 0 },
  { id: 'braided', name: 'Acero trenzado + DOT 5.1', cost: 580, brakePower: 14, safetyMod: 4, reliabilityMod: 4 },
  { id: 'titanium', name: 'Titanio Racing 600°F', cost: 1480, brakePower: 28, safetyMod: 8, handlingMod: 4, reliabilityMod: 6 },
  { id: 'bywire', name: 'Brake-by-Wire F1', cost: 3200, brakePower: 46, safetyMod: 14, handlingMod: 10, prestigeMod: 8, reliabilityMod: 8 },
];

export const BRAKE_COOLING_OPTIONS: OptionItem[] = [
  { id: 'none', name: 'Sin ductos extra', cost: 0, brakePower: 0, weight: 0 },
  { id: 'alu_ducts', name: 'Canalizadores aluminio', cost: 520, brakePower: 12, weight: 2, reliabilityMod: 4 },
  { id: 'carbon_naca', name: 'Ductos carbono NACA', cost: 1450, brakePower: 24, weight: 3, handlingMod: 4, appealMod: 4, reliabilityMod: 6 },
  { id: 'active_cooling', name: 'Refrigeración activa', cost: 2900, brakePower: 38, weight: 6, handlingMod: 6, prestigeMod: 6, reliabilityMod: 10 },
];

export interface TireSupplier {
  id: string;
  name: string;
  accent: string;
  handlingMod: number;
  offroadMod: number;
  gripMod: number;
  priceMult: number;
  pros: string[];
  cons: string[];
}

export const TIRE_SUPPLIERS: TireSupplier[] = [
  {
    id: 'fireri',
    name: 'FIRERI',
    accent: '#DC2626',
    handlingMod: 16,
    offroadMod: -6,
    gripMod: 22,
    priceMult: 1.35,
    pros: ['Manejo excelente', 'Excelente agarre'],
    cons: ['Precio', 'Todoterreno'],
  },
  {
    id: 'bichelin',
    name: 'BICHELIN',
    accent: '#2563EB',
    handlingMod: 10,
    offroadMod: -2,
    gripMod: 14,
    priceMult: 1.15,
    pros: ['Buen manejo', 'Buen agarre'],
    cons: ['Precio', 'Todoterreno'],
  },
  {
    id: 'ridgestones',
    name: 'RIDGESTONES',
    accent: '#E2E8F0',
    handlingMod: -2,
    offroadMod: 20,
    gripMod: 4,
    priceMult: 0.9,
    pros: ['Todoterreno', 'Precio'],
    cons: ['Manejo', 'Agarre'],
  },
  {
    id: 'yoodygear',
    name: 'YOODYGEAR',
    accent: '#EAB308',
    handlingMod: 8,
    offroadMod: 12,
    gripMod: 8,
    priceMult: 0.95,
    pros: ['Buen manejo', 'Precio'],
    cons: ['Agarre medio'],
  },
];

export const TIRE_TYPES: OptionItem[] = [
  { id: 'ordinary', name: 'Ordinarios', cost: 400, handlingMod: 0, offroadMod: 4, gripMod: 0, comfortMod: 8 },
  { id: 'eco', name: 'Ecológicos', cost: 550, handlingMod: 2, offroadMod: 2, gripMod: 2, consumptionMod: 0.93 },
  { id: 'sport', name: 'Deportivos', cost: 1350, handlingMod: 22, offroadMod: -8, gripMod: 24, comfortMod: -2 },
  { id: 'offroad', name: 'Todoterreno M+T', cost: 1250, handlingMod: -6, offroadMod: 32, gripMod: 8, comfortMod: -4 },
  { id: 'semislick', name: 'Semi-slicks', cost: 2600, handlingMod: 36, offroadMod: -16, gripMod: 40, comfortMod: -8, researchId: 'cha_slicks' },
];

export const PAINT_FINISHES: OptionItem[] = [
  { id: 'solid', name: 'Sólido', cost: 250, appealMod: 6, prestigeMod: 2 },
  { id: 'metallic', name: 'Metálico', cost: 850, appealMod: 16, prestigeMod: 8 },
  { id: 'matte', name: 'Satinado mate', cost: 1600, appealMod: 24, prestigeMod: 14, researchId: 'app_matte' },
  { id: 'pearl', name: 'Perlado tricapa', cost: 2400, appealMod: 30, prestigeMod: 20, researchId: 'app_pearl' },
];

export const RIM_STYLES: OptionItem[] = [
  { id: 'steel_cap', name: 'Clásicos acero', cost: 300, appealMod: 4, weight: 8 },
  { id: 'alloy_5', name: 'Aleación 5 radios', cost: 900, appealMod: 14, weight: -4 },
  { id: 'mesh', name: 'Multirradio', cost: 1450, appealMod: 22, weight: -8 },
  { id: 'forged_star', name: 'Forjados deportivos', cost: 2800, appealMod: 30, weight: -18, handlingMod: 6, researchId: 'app_forged_rims' },
];

export const INTERIOR_LEVELS: OptionItem[] = [
  { id: 'basic', name: 'Básico', cost: 600, comfortMod: 10, prestigeMod: 2 },
  { id: 'standard', name: 'Estándar', cost: 1450, comfortMod: 20, prestigeMod: 10 },
  { id: 'premium', name: 'Premium', cost: 3200, comfortMod: 32, prestigeMod: 24 },
  { id: 'luxury', name: 'Gran lujo', cost: 6800, comfortMod: 46, prestigeMod: 42, researchId: 'int_luxury' },
  { id: 'sport_int', name: 'Deportivo tipo bucket', cost: 4200, comfortMod: 18, prestigeMod: 28, handlingMod: 6, weight: -24, researchId: 'int_sport' },
];

export const INTERIOR_MATERIALS: OptionItem[] = [
  { id: 'cloth', name: 'Tela', cost: 250, comfortMod: 6, prestigeMod: 0 },
  { id: 'vinyl', name: 'Vinilo', cost: 420, comfortMod: 8, prestigeMod: 4 },
  { id: 'leather', name: 'Cuero', cost: 1650, comfortMod: 18, prestigeMod: 16 },
  { id: 'alcantara', name: 'Alcántara', cost: 2400, comfortMod: 14, prestigeMod: 22, handlingMod: 4, researchId: 'int_alcantara' },
  { id: 'nappa', name: 'Cuero Nappa', cost: 3800, comfortMod: 26, prestigeMod: 32, researchId: 'int_luxury' },
];

export const ENTERTAINMENT_OPTIONS: OptionItem[] = [
  { id: 'radio', name: 'Radio FM', cost: 180, comfortMod: 4, prestigeMod: 0 },
  { id: 'bt', name: 'Pantalla Bluetooth', cost: 720, comfortMod: 12, prestigeMod: 8 },
  { id: 'nav_pro', name: 'Navegador 12"', cost: 1650, comfortMod: 18, prestigeMod: 18, researchId: 'int_tech' },
  { id: 'cockpit', name: 'Cabina digital total', cost: 2950, comfortMod: 24, prestigeMod: 28, researchId: 'int_tech' },
];

export const ACOUSTICS_OPTIONS: OptionItem[] = [
  { id: 'basic', name: '2 altavoces', cost: 120, comfortMod: 3, prestigeMod: 0 },
  { id: 'hifi', name: 'Hi-Fi 6 altavoces', cost: 580, comfortMod: 10, prestigeMod: 6 },
  { id: 'studio', name: 'Envolvente 14 alt.', cost: 1850, comfortMod: 18, prestigeMod: 16, researchId: 'int_tech' },
];

export const INTERIOR_FEATURES: OptionItem[] = [
  { id: 'basic', name: 'Básicas', cost: 150, comfortMod: 4, prestigeMod: 0 },
  { id: 'ac', name: 'Climatización bizona', cost: 920, comfortMod: 14, prestigeMod: 8 },
  { id: 'massage', name: 'Asientos calef. y masaje', cost: 2600, comfortMod: 26, prestigeMod: 22, researchId: 'int_luxury' },
];

// ── 12 Complete Real-Car Mechanical, Chassis, Aero & Electronics Part Systems ──
export const EXHAUST_OPTIONS: OptionItem[] = [
  { id: 'std', name: 'Acero estándar', cost: 220, weight: 8, powerMod: 1.0, torqueMod: 1.0, appealMod: 0, reliabilityMod: 4 },
  { id: 'sport_dual', name: 'Doble escape deportivo', cost: 880, weight: -2, powerMod: 1.04, torqueMod: 1.03, appealMod: 6, prestigeMod: 4 },
  { id: 'valved', name: 'Escape con válvulas', cost: 1850, weight: -5, powerMod: 1.06, torqueMod: 1.05, comfortMod: 4, appealMod: 10, prestigeMod: 8 },
  { id: 'titanium', name: 'Titanio competición', cost: 3600, weight: -18, powerMod: 1.09, torqueMod: 1.07, handlingMod: 4, appealMod: 14, prestigeMod: 12 },
  { id: 'inconel', name: 'Inconel F1', cost: 6200, weight: -26, powerMod: 1.13, torqueMod: 1.09, handlingMod: 6, appealMod: 18, prestigeMod: 18 },
];

export const CLUTCH_OPTIONS: OptionItem[] = [
  { id: 'organic', name: 'Disco orgánico', cost: 260, weight: 0, handlingMod: 0, comfortMod: 6, reliabilityMod: 6 },
  { id: 'kevlar', name: 'Reforzado Kevlar', cost: 890, weight: -2, handlingMod: 6, comfortMod: 2, reliabilityMod: 4 },
  { id: 'ceramic', name: 'Cerámico de pista', cost: 1950, weight: -6, handlingMod: 12, comfortMod: -4, reliabilityMod: 0 },
  { id: 'carbon_twin', name: 'Doble disco carbono', cost: 3800, weight: -11, handlingMod: 18, comfortMod: -6, prestigeMod: 8 },
];

export const COOLING_OPTIONS: OptionItem[] = [
  { id: 'basic', name: 'Radiador estándar', cost: 240, weight: 0, powerMod: 1.0, reliabilityMod: 0 },
  { id: 'alu_triple', name: 'Aluminio triple núcleo', cost: 920, weight: 4, powerMod: 1.02, reliabilityMod: 8 },
  { id: 'air_water', name: 'Intercooler aire-agua', cost: 2100, weight: 9, powerMod: 1.06, torqueMod: 1.05, reliabilityMod: 10 },
  { id: 'cryo', name: 'Crio-refrigeración pista', cost: 4200, weight: 12, powerMod: 1.1, torqueMod: 1.08, reliabilityMod: 14, prestigeMod: 6 },
];

export const ECU_OPTIONS: OptionItem[] = [
  { id: 'carb', name: 'Carburación clásica', cost: 120, powerMod: 0.96, consumptionMod: 1.08, reliabilityMod: 4 },
  { id: 'efi', name: 'Inyección multipunto EFI', cost: 680, powerMod: 1.02, consumptionMod: 0.96, reliabilityMod: 6 },
  { id: 'direct', name: 'Inyección directa + Mapa', cost: 1650, powerMod: 1.06, torqueMod: 1.05, consumptionMod: 0.92, reliabilityMod: 4 },
  { id: 'race_e85', name: 'ECU Motorsport E85', cost: 3100, powerMod: 1.12, torqueMod: 1.1, consumptionMod: 1.02, handlingMod: 4 },
  { id: 'ai_tele', name: 'Telemetría adaptativa', cost: 4900, powerMod: 1.14, torqueMod: 1.12, handlingMod: 8, prestigeMod: 10, safetyMod: 6 },
];

export const VALVETRAIN_OPTIONS: OptionItem[] = [
  { id: 'sohc', name: 'SOHC 2 válvulas', cost: 180, powerMod: 0.98, reliabilityMod: 8 },
  { id: 'dohc', name: 'DOHC 4 válvulas', cost: 640, powerMod: 1.04, torqueMod: 1.02, reliabilityMod: 4 },
  { id: 'vvt', name: 'Distribución variable VVT', cost: 1480, powerMod: 1.08, torqueMod: 1.06, consumptionMod: 0.93, reliabilityMod: 6 },
  { id: 'race_cam', name: 'Levas agresivas pista', cost: 2850, powerMod: 1.13, torqueMod: 1.04, reliabilityMod: -2, appealMod: 4 },
];

export const DRIVESHAFT_OPTIONS: OptionItem[] = [
  { id: 'steel', name: 'Eje de acero', cost: 200, weight: 14, handlingMod: 0, reliabilityMod: 6 },
  { id: 'alu', name: 'Aluminio forjado', cost: 820, weight: -4, handlingMod: 5, reliabilityMod: 4 },
  { id: 'carbon', name: 'Fibra de carbono', cost: 2450, weight: -16, handlingMod: 12, prestigeMod: 8, reliabilityMod: 2 },
];

export const SWAY_BAR_OPTIONS: OptionItem[] = [
  { id: 'std', name: 'Estándar', cost: 180, weight: 0, handlingMod: 0, comfortMod: 4 },
  { id: 'sport', name: 'Deportiva regulable', cost: 740, weight: 3, handlingMod: 10, comfortMod: -2 },
  { id: 'active', name: 'Activa hidráulica', cost: 2650, weight: 10, handlingMod: 18, comfortMod: 10, offroadMod: 6 },
];

export const STEERING_OPTIONS: OptionItem[] = [
  { id: 'manual', name: 'Cremallera mecánica', cost: 150, weight: -6, handlingMod: 4, comfortMod: -6 },
  { id: 'hydraulic', name: 'Hidráulica directa', cost: 580, weight: 4, handlingMod: 10, comfortMod: 4 },
  { id: 'eps', name: 'Eléctrica variable EPS', cost: 1250, weight: 2, handlingMod: 12, comfortMod: 10, safetyMod: 4 },
  { id: 'aws', name: '4 ruedas direccionales', cost: 3400, weight: 14, handlingMod: 22, comfortMod: 8, offroadMod: 6, prestigeMod: 10 },
];

export const HEADLIGHT_OPTIONS: OptionItem[] = [
  { id: 'halogen', name: 'Halógenos clásicos', cost: 140, safetyMod: 2, appealMod: 0 },
  { id: 'xenon', name: 'Xenón HID', cost: 560, safetyMod: 8, appealMod: 6, prestigeMod: 4 },
  { id: 'matrix_led', name: 'Full LED Matriz', cost: 1450, safetyMod: 14, appealMod: 12, prestigeMod: 10 },
  { id: 'laser', name: 'Láser adaptativo', cost: 2850, safetyMod: 18, appealMod: 18, prestigeMod: 16 },
];

export const ACTIVE_AERO_OPTIONS: OptionItem[] = [
  { id: 'fixed', name: 'Carrocería fija', cost: 0, handlingMod: 0, appealMod: 0 },
  { id: 'retract', name: 'Alerón retráctil', cost: 1650, weight: 8, handlingMod: 10, appealMod: 10, prestigeMod: 8 },
  { id: 'drs', name: 'DRS activo pista', cost: 3900, weight: 12, handlingMod: 18, appealMod: 16, prestigeMod: 14 },
  { id: 'venturi', name: 'Efecto suelo Venturi', cost: 6800, weight: 14, handlingMod: 26, appealMod: 22, prestigeMod: 22 },
];

export const ROLL_CAGE_OPTIONS: OptionItem[] = [
  { id: 'none', name: 'Sin refuerzos extra', cost: 0, weight: 0, safetyMod: 0, handlingMod: 0 },
  { id: 'strut', name: 'Barras entre torretas', cost: 520, weight: 6, safetyMod: 4, handlingMod: 6 },
  { id: 'half', name: 'Arco antivuelco', cost: 1450, weight: 22, safetyMod: 14, handlingMod: 10, comfortMod: -4 },
  { id: 'fia', name: 'Jaula FIA completa', cost: 3200, weight: 38, safetyMod: 26, handlingMod: 16, comfortMod: -10, prestigeMod: 6 },
];

export const ADAS_OPTIONS: OptionItem[] = [
  { id: 'none', name: 'Asistencia básica', cost: 0, safetyMod: 0, comfortMod: 0 },
  { id: 'cruise', name: 'Control crucero + Sens.', cost: 720, safetyMod: 8, comfortMod: 8 },
  { id: 'l2', name: 'Pack ADAS Nivel 2', cost: 1850, safetyMod: 18, comfortMod: 14, prestigeMod: 8 },
  { id: 'l3', name: 'Piloto autónomo N3', cost: 4200, safetyMod: 26, comfortMod: 22, prestigeMod: 18 },
];

export const DOOR_STYLES: OptionItem[] = [
  { id: 'standard', name: 'Normales', cost: 0, weight: 0, prestigeMod: 0, appealMod: 0 },
  { id: 'scissor', name: 'Tijera (Lambo)', cost: 2400, weight: 14, prestigeMod: 14, appealMod: 16 },
  { id: 'butterfly', name: 'Mariposa (McLaren)', cost: 2900, weight: 12, prestigeMod: 16, appealMod: 18 },
  { id: 'gullwing', name: 'Alas de gaviota', cost: 3400, weight: 18, prestigeMod: 20, appealMod: 20 },
  { id: 'suicide', name: 'Apertura inversa', cost: 1800, weight: 10, prestigeMod: 12, appealMod: 10 },
];

export const TURBO_KIT_OPTIONS: OptionItem[] = [
  { id: 'none', name: 'Atmosférico (Sin turbo)', cost: 0, weight: 0, powerMod: 1.0, torqueMod: 1.0, consumptionMod: 1.0, reliabilityMod: 6, appealMod: 0, prestigeMod: 0 },
  { id: 'stage1_street', name: 'Turbo Street Stage 1', cost: 2200, weight: 14, powerMod: 1.24, torqueMod: 1.22, consumptionMod: 1.08, reliabilityMod: 0, appealMod: 8, prestigeMod: 6 },
  { id: 'stage2_sport', name: 'Turbo Sport Stage 2', cost: 4400, weight: 18, powerMod: 1.42, torqueMod: 1.38, consumptionMod: 1.15, reliabilityMod: -4, appealMod: 14, prestigeMod: 10 },
  { id: 'twin_turbo', name: 'Biturbo (Twin-Turbo)', cost: 7200, weight: 28, powerMod: 1.62, torqueMod: 1.56, consumptionMod: 1.22, reliabilityMod: -6, appealMod: 20, prestigeMod: 18 },
  { id: 'quad_turbo', name: 'Quad-Turbo Híper', cost: 12500, weight: 42, powerMod: 1.88, torqueMod: 1.78, consumptionMod: 1.34, reliabilityMod: -10, appealMod: 28, prestigeMod: 26 },
  { id: 'supercharger', name: 'Compresor Mecánico', cost: 5800, weight: 32, powerMod: 1.48, torqueMod: 1.54, consumptionMod: 1.25, reliabilityMod: -2, appealMod: 18, prestigeMod: 14 },
  { id: 'antilag_wrc', name: 'Turbo Anti-Lag WRC', cost: 9800, weight: 24, powerMod: 1.72, torqueMod: 1.65, consumptionMod: 1.3, reliabilityMod: -12, appealMod: 26, prestigeMod: 20 },
];

export const WINDOW_TINT_PRESETS: { id: string; name: string; color: string; opacity: number }[] = [
  { id: 'clear', name: 'Cristal claro', color: '#bae6fd', opacity: 0 },
  { id: 'smoke', name: 'Humo medio', color: '#0f172a', opacity: 42 },
  { id: 'limo', name: 'Negro Limo', color: '#020617', opacity: 82 },
  { id: 'blue', name: 'Azul espejo', color: '#0284c7', opacity: 64 },
  { id: 'cyan', name: 'Cian hielo', color: '#06b6d4', opacity: 56 },
  { id: 'red', name: 'Rojo carmesí', color: '#dc2626', opacity: 54 },
  { id: 'emerald', name: 'Verde esmeralda', color: '#059669', opacity: 56 },
  { id: 'gold', name: 'Oro solar', color: '#d97706', opacity: 56 },
  { id: 'purple', name: 'Morado camaleón', color: '#7c3aed', opacity: 58 },
  { id: 'silver', name: 'Plata espejo', color: '#cbd5e1', opacity: 62 },
];

export const UNDERGLOW_PRESETS: { id: string; name: string; color: string }[] = [
  { id: 'none', name: 'Apagado', color: '' },
  { id: 'cyan', name: 'Cian neón', color: '#06b6d4' },
  { id: 'blue', name: 'Azul eléctrico', color: '#3b82f6' },
  { id: 'red', name: 'Rojo fuego', color: '#ef4444' },
  { id: 'green', name: 'Verde ácido', color: '#22c55e' },
  { id: 'purple', name: 'Morado cyber', color: '#a855f7' },
  { id: 'pink', name: 'Rosa fucsia', color: '#ec4899' },
  { id: 'amber', name: 'Ámbar lava', color: '#f59e0b' },
  { id: 'white', name: 'Blanco LED', color: '#f8fafc' },
];

export const RIM_TINT_OPTIONS: { id: string; name: string; color: string }[] = [
  { id: 'oem', name: 'Plata OEM', color: '#e2e8f0' },
  { id: 'black', name: 'Negro mate', color: '#111827' },
  { id: 'graphite', name: 'Grafito titanio', color: '#475569' },
  { id: 'gold', name: 'Oro champán', color: '#d97706' },
  { id: 'bronze', name: 'Bronce racing', color: '#92400e' },
  { id: 'white', name: 'Blanco rally', color: '#f8fafc' },
  { id: 'red', name: 'Rojo anodizado', color: '#dc2626' },
  { id: 'blue', name: 'Azul anodizado', color: '#2563eb' },
  { id: 'chrome', name: 'Cromo espejo', color: '#f1f5f9' },
];

export const LIVERY_OPTIONS: { id: string; name: string; cost: number; appealMod: number; prestigeMod: number }[] = [
  { id: 'clean', name: 'Limpio fábrica', cost: 0, appealMod: 0, prestigeMod: 0 },
  { id: 'stripes', name: 'Franjas Racing', cost: 650, appealMod: 8, prestigeMod: 4 },
  { id: 'side_line', name: 'Línea Sport', cost: 480, appealMod: 6, prestigeMod: 2 },
  { id: 'carbon_hood', name: 'Capó + Techo Carbono', cost: 1650, appealMod: 12, prestigeMod: 10 },
  { id: 'two_tone', name: 'Bicolor Techo Negro', cost: 1200, appealMod: 10, prestigeMod: 8 },
  { id: 'gt_pack', name: 'Paquete GT Pista', cost: 2400, appealMod: 16, prestigeMod: 12 },
  { id: 'flames', name: 'Llamas Fuego', cost: 1450, appealMod: 15, prestigeMod: 6 },
  { id: 'drift_jp', name: 'Drift JDM Lateral', cost: 1850, appealMod: 18, prestigeMod: 10 },
  { id: 'gold_royal', name: 'Línea Oro Edición', cost: 2200, appealMod: 14, prestigeMod: 16 },
  { id: 'camo_urban', name: 'Camuflaje Urbano', cost: 1950, appealMod: 15, prestigeMod: 8 },
  { id: 'cyber_neon', name: 'Cyber Neón Gradiente', cost: 2100, appealMod: 19, prestigeMod: 11 },
  { id: 'rally_tri', name: 'Tricolor Rally WRC', cost: 1750, appealMod: 16, prestigeMod: 12 },
];

export const STANCE_OPTIONS: { id: string; name: string; offsetY: number; handlingMod: number; offroadMod: number; appealMod: number }[] = [
  { id: 'stock', name: 'Fábrica', offsetY: 0, handlingMod: 0, offroadMod: 0, appealMod: 0 },
  { id: 'sport_low', name: 'Rebajada Sport', offsetY: 8, handlingMod: 6, offroadMod: -6, appealMod: 8 },
  { id: 'slammed', name: 'Stance al suelo', offsetY: 16, handlingMod: 8, offroadMod: -16, appealMod: 14 },
  { id: 'rally_lift', name: 'Elevada Rally 4x4', offsetY: -12, handlingMod: -4, offroadMod: 16, appealMod: 6 },
];

export const RESEARCH_CATEGORIES: { id: ResearchCategory; label: string }[] = [
  { id: 'motor', label: 'Motor' },
  { id: 'carrocerias', label: 'Carrocerías' },
  { id: 'chasis', label: 'Chasis' },
  { id: 'apariencia', label: 'Apariencia' },
  { id: 'interior', label: 'Interior' },
  { id: 'seguridad', label: 'Seguridad' },
];

export const RESEARCH_TREE: ResearchItem[] = [
  // Motor
  { id: 'eng_v8', category: 'motor', name: 'Bloque V8', description: 'Desbloquea arquitectura V8 de alto par.', year: 1975, moneyCost: 180000, rpCost: 14, icon: 'engine' },
  { id: 'eng_forged', category: 'motor', name: 'Aleación forjada', description: 'Bloques más ligeros y fiables con mayor potencia.', year: 1982, moneyCost: 260000, rpCost: 18, icon: 'piston' },
  { id: 'eng_biturbo', category: 'motor', name: 'Biturbo', description: 'Doble turbocompresor para máxima aceleración.', year: 1988, moneyCost: 420000, rpCost: 26, icon: 'turbo' },
  { id: 'eng_v10', category: 'motor', name: 'Bloque V10', description: 'Motor atmosférico de 10 cilindros de altas RPM.', year: 1995, moneyCost: 680000, rpCost: 34, icon: 'engine' },
  { id: 'eng_v12', category: 'motor', name: 'Bloque V12', description: 'La cumbre del prestigio y potencia térmica.', year: 2002, moneyCost: 1100000, rpCost: 44, icon: 'engine' },
  { id: 'eng_ev', category: 'motor', name: 'Propulsión Eléctrica', description: 'Motores eléctricos duales con cero emisiones.', year: 2016, moneyCost: 1900000, rpCost: 58, icon: 'bolt' },

  // Carrocerías
  { id: 'body_suv', category: 'carrocerias', name: 'SUV Todoterreno', description: 'Carrocería elevada con gran capacidad de motor.', year: 1980, moneyCost: 220000, rpCost: 16, icon: 'car' },
  { id: 'body_pickup', category: 'carrocerias', name: 'Camioneta Pickup', description: 'Chasis reforzado para máximo desempeño todoterreno.', year: 1984, moneyCost: 260000, rpCost: 18, icon: 'car' },
  { id: 'body_cabrio', category: 'carrocerias', name: 'Cabrio', description: 'Descapotable de alto atractivo y prestigio.', year: 1989, moneyCost: 480000, rpCost: 24, icon: 'car' },
  { id: 'body_sport_coupe', category: 'carrocerias', name: 'Cupé Deportivo', description: 'Aerodinámica extrema con perfil de superdeportivo.', year: 1996, moneyCost: 1200000, rpCost: 40, icon: 'car' },
  { id: 'body_race', category: 'carrocerias', name: 'Prototipo GT', description: 'Silueta pura de competición para pista.', year: 2008, moneyCost: 2400000, rpCost: 56, icon: 'flag' },

  // Chasis
  { id: 'tra_dct', category: 'chasis', name: 'Doble embrague (DCT)', description: 'Cambios instantáneos con mejor paso por curva.', year: 1994, moneyCost: 340000, rpCost: 20, icon: 'gear' },
  { id: 'tra_esp', category: 'chasis', name: 'Control de tracción + ESP', description: 'Reduce pérdida de tracción y mejora seguridad.', year: 1996, moneyCost: 290000, rpCost: 18, icon: 'shield' },
  { id: 'tra_diff_pro', category: 'chasis', name: 'Diferenciales activos', description: 'Torsen y vectorial activo para agarre extremo.', year: 2000, moneyCost: 520000, rpCost: 28, icon: 'gear' },
  { id: 'tra_seq', category: 'chasis', name: 'Caja secuencial', description: 'Transmisión de carreras ultraligera.', year: 2004, moneyCost: 680000, rpCost: 32, icon: 'gear' },
  { id: 'cha_adaptive', category: 'chasis', name: 'Suspensión adaptativa', description: 'Combina confort supremo y firmeza deportiva.', year: 2006, moneyCost: 620000, rpCost: 30, icon: 'spring' },
  { id: 'cha_ceramic', category: 'chasis', name: 'Frenos carbonocerámicos', description: 'Frenada inagotable con pinzas de 6 pistones.', year: 2008, moneyCost: 840000, rpCost: 36, icon: 'disc' },
  { id: 'cha_slicks', category: 'chasis', name: 'Neumáticos semi-slicks', description: 'Máximo agarre en asfalto para superdeportivos.', year: 2002, moneyCost: 420000, rpCost: 22, icon: 'wheel' },

  // Apariencia
  { id: 'app_matte', category: 'apariencia', name: 'Pintura satinada mate', description: 'Acabados modernos que elevan el atractivo.', year: 1998, moneyCost: 180000, rpCost: 12, icon: 'palette' },
  { id: 'app_pearl', category: 'apariencia', name: 'Pintura perlada tricapa', description: 'Brillo profundo de alta gama.', year: 2002, moneyCost: 310000, rpCost: 18, icon: 'palette' },
  { id: 'app_forged_rims', category: 'apariencia', name: 'Rines forjados', description: 'Menor peso no suspendido y estética deportiva.', year: 1995, moneyCost: 260000, rpCost: 16, icon: 'wheel' },

  // Interior
  { id: 'int_alcantara', category: 'interior', name: 'Acabado Alcántara', description: 'Tapicería de competición ligera y suave.', year: 1992, moneyCost: 210000, rpCost: 14, icon: 'seat' },
  { id: 'int_sport', category: 'interior', name: 'Interior tipo bucket', description: 'Asientos envolventes más ligeros.', year: 1995, moneyCost: 280000, rpCost: 16, icon: 'seat' },
  { id: 'int_tech', category: 'interior', name: 'Cabina digital y audio', description: 'Navegadores grandes y sonido envolvente.', year: 2008, moneyCost: 490000, rpCost: 26, icon: 'screen' },
  { id: 'int_luxury', category: 'interior', name: 'Gran lujo artesanal', description: 'Cuero Nappa, masaje y máxima comodidad.', year: 2004, moneyCost: 690000, rpCost: 34, icon: 'crown' },

  // Seguridad
  { id: 'mat_fiberglass', category: 'seguridad', name: 'Fibra de vidrio', description: 'Carrocería muy ligera para modelos ágiles.', year: 1982, moneyCost: 240000, rpCost: 14, icon: 'layers' },
  { id: 'mat_aluminum', category: 'seguridad', name: 'Chasis de aluminio', description: 'Reduce peso y mejora prestigio y rigidez.', year: 1992, moneyCost: 520000, rpCost: 24, icon: 'layers' },
  { id: 'sec_airbags', category: 'seguridad', name: 'Airbags laterales', description: 'Protección integral para pasajeros.', year: 1996, moneyCost: 260000, rpCost: 16, icon: 'shield' },
  { id: 'sec_cage', category: 'seguridad', name: 'Célula de seguridad', description: 'Jaula estructural para autos extremos.', year: 2000, moneyCost: 440000, rpCost: 22, icon: 'shield' },
  { id: 'sec_airbags_pro', category: 'seguridad', name: 'Airbags envolventes 360°', description: 'Calificación de seguridad sobresaliente.', year: 2010, moneyCost: 580000, rpCost: 28, icon: 'shield' },
  { id: 'mat_carbon', category: 'seguridad', name: 'Fibra de carbono', description: 'Ultra ligera, ultra rígida y de máximo prestigio.', year: 2012, moneyCost: 1600000, rpCost: 48, icon: 'layers' },
];
