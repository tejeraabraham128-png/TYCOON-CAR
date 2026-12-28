export type CarClassId =
  | 'economico'
  | 'medio'
  | 'todoterreno'
  | 'premium'
  | 'lujoso'
  | 'deportivo'
  | 'carreras';

export type BodyId =
  | 'sedan'
  | 'hatchback'
  | 'coupe'
  | 'suv'
  | 'pickup'
  | 'sport_coupe'
  | 'cabrio'
  | 'race';

export type CarRenderKey =
  | 'sedan'
  | 'hatchback'
  | 'coupe'
  | 'suv'
  | 'suv_boxy'
  | 'pickup'
  | 'sport_coupe'
  | 'wedge_v12'
  | 'italian_mid'
  | 'hyper_oval'
  | 'gt_rear'
  | 'mega_track'
  | 'cabrio'
  | 'race'
  | 'moto_superbike'
  | 'moto_cruiser'
  | 'moto_adventure';

export type VehicleType = 'car' | 'moto';

export interface FusionParts {
  frontId: string;
  rearId: string;
  doorsId: string;
  underbodyId: string;
  roofId: string;
}

export type EngineLayout = 'I4' | 'V6' | 'V8' | 'V10' | 'V12' | 'EV';

export type ResearchCategory =
  | 'motor'
  | 'carrocerias'
  | 'chasis'
  | 'apariencia'
  | 'interior'
  | 'seguridad';

export type CreatorStep =
  | 'clasificacion'
  | 'carroceria'
  | 'seguridad'
  | 'motor'
  | 'transmision'
  | 'chasis'
  | 'neumaticos'
  | 'apariencia'
  | 'interior'
  | 'aerodinamica'
  | 'finalizar';

export type AppView =
  | 'hq'
  | 'creator'
  | 'engine_creator'
  | 'research'
  | 'garage'
  | 'stats'
  | 'street';

export type ProductionTier = 'pequena' | 'media' | 'industrial';
export type MarketingTier = 'local' | 'nacional' | 'global';

export interface ResearchItem {
  id: string;
  category: ResearchCategory;
  name: string;
  description: string;
  year: number;
  moneyCost: number;
  rpCost: number;
  icon: string;
}

export interface EngineDesign {
  id: string;
  name: string;
  layout: EngineLayout;
  displacementL: number;
  blockMaterialId: string;
  aspirationId: string;
  valves: number;
  fuelId: string;
  rpmLimit: number;
  internals?: Record<string, string>;
  sealed?: boolean;
  createdAt: number;
}

export interface EngineSpecs {
  powerHp: number;
  torqueNm: number;
  volumeL: number;
  fuelConsumption: number;
  reliability: number;
  emissions: number;
  repairCost: number;
  weightKg: number;
  maxRpm: number;
  cost: number;
}

export interface CarDraft {
  name: string;
  classes: CarClassId[];
  bodyId: BodyId;
  modelVariantId?: string;
  bodyMaterialId: string;
  airbagId: string;
  passiveSafetyId: string;
  rollCageId?: string;
  adasId?: string;
  engineId: string;
  exhaustId?: string;
  clutchId?: string;
  coolingId?: string;
  ecuId?: string;
  valvetrainId?: string;
  gearboxTypeId: string;
  gears: number;
  differentialId: string;
  drivetrainId: string;
  driveshaftId?: string;
  tractionAssistId: string;
  suspensionId: string;
  swayBarId?: string;
  steeringId?: string;
  rearBrakeId: string;
  frontBrakeId: string;
  rearCaliperId: string;
  frontCaliperId: string;
  rearDiscMm: number;
  frontDiscMm: number;
  brakeLineId?: string;
  brakeCoolingId?: string;
  brakeBalance?: number;
  tireSupplierId: string;
  tireTypeId: string;
  paintHue: number;
  paintSat: number;
  paintLight: number;
  paintFinishId: string;
  rimStyleId: string;
  headlightsId?: string;
  interiorLevelId: string;
  interiorMaterialId: string;
  seats: number;
  entertainmentId: string;
  acousticsId: string;
  interiorFeaturesId: string;
  activeAeroId?: string;
  hasSpoiler?: boolean;
  turboKitId?: string;
  windowTintColor?: string;
  windowTintOpacity?: number;
  underglowColor?: string;
  rimTintId?: string;
  liveryId?: string;
  stanceId?: string;
  doorStyleId?: string;
  vehicleType?: VehicleType;
  fusion?: FusionParts;
  catalogPartIds?: string[];
  aeroBalance: number;
  salePrice: number;
  productionTier?: ProductionTier;
  marketingTier?: MarketingTier;
}

export interface CarSpecs {
  powerHp: number;
  torqueNm: number;
  engineVolumeL: number;
  bodyCapacityL: number;
  fuelConsumption: number;
  reliability: number;
  emissions: number;
  repairCost: number;
  weightKg: number;
  maxRpm: number;
  zeroToHundred: number;
  topSpeedKmh: number;
  safety: number;
  handling: number;
  offroad: number;
  comfort: number;
  prestige: number;
  appeal: number;
  techScore: number;
  productionCost: number;
  toolingCost: number;
  brakeEfficiency: number;
  brakeWarning: string | null;
  braking100To0M?: number;
  tractionLossPct: number;
  engineFits: boolean;
  overallScore: number;
}

export interface CriticBreakdown {
  diseno: number;
  prestaciones: number;
  confort: number;
  seguridad: number;
  valor: number;
  comportamiento?: number;
  tecnologia?: number;
}

export interface MagazineQuote {
  outlet: string;
  score: number;
  quote: string;
}

export interface OwnerReview {
  author: string;
  city: string;
  stars: number;
  comment: string;
}

export interface LaunchedCar {
  id: string;
  draft: CarDraft;
  specs: CarSpecs;
  engineName: string;
  launchedYear: number;
  launchedMonth: number;
  onSale: boolean;
  monthsOnSale: number;
  unitsSold: number;
  monthlySales: number;
  totalRevenue: number;
  monthlyRevenue: number;
  demandMultiplier: number;
  ratingScore: number;
  tierLabel?: string;
  criticsNote: string;
  reviewBreakdown?: CriticBreakdown;
  magazineQuotes?: MagazineQuote[];
  ownerReviews?: OwnerReview[];
  aiReview?: {
    summary: string;
    verdict: string;
    pros: string[];
    cons: string[];
    source: 'gemini' | 'physics';
  };
  recallActive?: boolean;
  recallCost?: number;
  recallReason?: string;
}

export interface SalesHistoryEntry {
  label: string;
  revenue: number;
  units: number;
}

export interface CompanyState {
  name: string;
  money: number;
  researchPoints: number;
  followers: number;
  reputation: number;
  year: number;
  month: number;
  level: number;
  unlockedResearch: string[];
  engines: EngineDesign[];
  cars: LaunchedCar[];
  salesHistory: SalesHistoryEntry[];
  nextModelNumber: number;
  muted: boolean;
  triggeredEvents?: string[];
  activeEventId?: string | null;
}
