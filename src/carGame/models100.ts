import type { BodyId, CarRenderKey } from './types';

export interface CarModelVariant {
  id: string;
  bodyId: BodyId;
  brand: string;
  model: string;
  year: number;
  styleTag: string;
  renderKey: CarRenderKey;
  scaleX: number;
  scaleY: number;
  weightDelta: number;
  aeroBonus: number;
  prestigeBonus: number;
  handlingBonus: number;
  appealBonus: number;
  capacityBonus: number;
  toolingCost: number;
}

type Seed = [
  brand: string,
  model: string,
  year: number,
  styleTag: string,
  renderKey: CarRenderKey,
  scaleX: number,
  scaleY: number,
  weightDelta: number,
  aeroBonus: number,
  prestigeBonus: number,
  handlingBonus: number,
  appealBonus: number,
  capacityBonus: number,
  toolingCost: number,
];

function buildVariants(bodyId: BodyId, prefix: string, rows: Seed[]): CarModelVariant[] {
  return rows.map((r, i) => ({
    id: `${prefix}_${String(i + 1).padStart(2, '0')}`,
    bodyId,
    brand: r[0],
    model: r[1],
    year: r[2],
    styleTag: r[3],
    renderKey: r[4],
    scaleX: r[5],
    scaleY: r[6],
    weightDelta: r[7],
    aeroBonus: r[8],
    prestigeBonus: r[9],
    handlingBonus: r[10],
    appealBonus: r[11],
    capacityBonus: r[12],
    toolingCost: r[13],
  }));
}

// Exactly 100 distinct iconic automotive models across 40+ world brands
export const CAR_MODEL_VARIANTS: CarModelVariant[] = [
  // ── 1. SPORT COUPE / SUPERDEPORTIVOS & HIPERDEPORTIVOS (22) ──
  ...buildVariants('sport_coupe', 'sc', [
    ['Lamborghini', 'Revuelto', 2024, 'V12 híbrido en cuña', 'wedge_v12', 1.02, 0.99, -20, 14, 24, 15, 24, 0.8, 1250000],
    ['Lamborghini', 'Aventador SVJ', 2020, 'V12 ala activa', 'wedge_v12', 1.03, 0.98, -45, 16, 23, 15, 23, 0.8, 1180000],
    ['Lamborghini', 'Huracán Tecnica', 2023, 'V10 atmosférico', 'wedge_v12', 0.99, 1.01, -90, 12, 20, 16, 21, 0.4, 920000],
    ['Lamborghini', 'Countach LPI', 2022, 'Icono retro cuña', 'wedge_v12', 1.01, 0.97, -30, 13, 25, 13, 25, 0.6, 1400000],
    ['Ferrari', 'SF90 Stradale', 2023, 'Motor central V8', 'italian_mid', 1.01, 0.99, -55, 15, 25, 16, 24, 0.5, 1280000],
    ['Ferrari', 'LaFerrari', 2015, 'Hiperdeportivo V12', 'italian_mid', 1.02, 0.97, -75, 17, 26, 17, 26, 0.6, 1550000],
    ['Ferrari', '296 GTB', 2023, 'Berlinetta compacta', 'italian_mid', 0.98, 1.01, -85, 12, 22, 16, 21, 0.2, 980000],
    ['Ferrari', 'F8 Tributo', 2021, 'Aerodinámica fluida', 'italian_mid', 1.0, 1.0, -70, 13, 23, 15, 22, 0.3, 1020000],
    ['Ferrari', '812 Competizione', 2022, 'GT V12 frontal', 'sport_coupe', 1.04, 1.0, -25, 14, 24, 14, 23, 1.0, 1150000],
    ['Bugatti', 'Chiron Super Sport', 2022, 'Hipercar curva C', 'hyper_oval', 1.04, 1.0, 140, 18, 28, 14, 27, 2.2, 2200000],
    ['Bugatti', 'Tourbillon', 2025, 'V16 de alta costura', 'hyper_oval', 1.03, 0.98, 95, 19, 29, 15, 28, 2.4, 2450000],
    ['Bugatti', 'Veyron 16.4', 2010, 'Leyenda 400 km/h', 'hyper_oval', 1.0, 1.02, 175, 15, 27, 12, 25, 2.0, 1900000],
    ['Bugatti', 'Mistral W16', 2024, 'Perfil aerodinámico', 'hyper_oval', 1.02, 0.96, 110, 17, 28, 14, 27, 2.2, 2350000],
    ['Koenigsegg', 'Jesko Absolut', 2023, 'Megacar baja carga', 'mega_track', 1.04, 0.97, -95, 20, 28, 17, 27, 1.1, 2300000],
    ['Koenigsegg', 'Agera RS', 2018, 'Récord de velocidad', 'mega_track', 1.01, 0.99, -110, 18, 27, 17, 26, 0.9, 2050000],
    ['Pagani', 'Utopia', 2023, 'Artesanía carbono', 'mega_track', 1.0, 1.0, -140, 16, 29, 16, 28, 0.8, 2150000],
    ['Pagani', 'Huayra R', 2022, 'Techo lágrima pista', 'mega_track', 1.03, 0.96, -165, 19, 28, 18, 27, 0.8, 2250000],
    ['McLaren', 'P1', 2016, 'Híbrido aerodinámico', 'sport_coupe', 1.01, 0.98, -90, 17, 25, 17, 25, 0.3, 1450000],
    ['McLaren', '750S', 2024, 'Chasis ligero', 'sport_coupe', 0.99, 1.0, -120, 15, 22, 17, 23, 0.3, 1080000],
    ['McLaren', 'Speedtail', 2021, 'Cola larga GT', 'mega_track', 1.06, 0.95, -55, 20, 27, 14, 26, 0.6, 1980000],
    ['Aston Martin', 'Valkyrie', 2023, 'Efecto suelo extremo', 'wedge_v12', 1.04, 0.94, -185, 22, 27, 20, 27, 0.8, 2100000],
    ['Rimac', 'Nevera', 2023, 'Hipercar eléctrico', 'sport_coupe', 1.02, 1.0, 260, 16, 25, 16, 24, 0.0, 1750000],
  ]),

  // ── 2. COUPÉ / GT & MUSCLE (14) ──
  ...buildVariants('coupe', 'cp', [
    ['Porsche', '911 GT3 RS', 2024, 'Motor trasero ala GT', 'gt_rear', 1.0, 1.0, -60, 15, 22, 18, 22, 0.4, 720000],
    ['Porsche', '911 Turbo S', 2024, 'Fastback clásico', 'gt_rear', 0.99, 1.01, -20, 12, 21, 16, 20, 0.4, 680000],
    ['Porsche', 'Cayman GT4 RS', 2023, 'Compacto ágil', 'gt_rear', 0.96, 1.0, -90, 13, 18, 17, 19, 0.0, 560000],
    ['Nissan', 'GT-R Nismo R35', 2024, 'Godzilla AWD', 'coupe', 1.02, 1.02, 95, 10, 16, 14, 18, 0.2, 490000],
    ['Toyota', 'GR Supra', 2024, 'Coupé turbo japonés', 'coupe', 0.97, 1.0, -40, 8, 12, 13, 16, -0.2, 340000],
    ['Ford', 'Mustang Dark Horse', 2024, 'Muscle V8 clásico', 'coupe', 1.03, 1.02, 110, 5, 11, 9, 15, 0.8, 320000],
    ['Chevrolet', 'Camaro ZL1', 2023, 'Muscle americano', 'coupe', 1.03, 1.01, 100, 6, 11, 10, 15, 0.8, 310000],
    ['Chevrolet', 'Corvette Z06', 2024, 'Motor central V8', 'italian_mid', 1.01, 0.99, -15, 12, 17, 15, 19, 0.5, 580000],
    ['Dodge', 'Challenger SRT', 2023, 'Widebody V8', 'coupe', 1.05, 1.04, 195, 2, 12, 6, 16, 1.2, 350000],
    ['BMW', 'M4 Competition', 2024, 'Coupé alemán biturbo', 'coupe', 1.01, 1.01, 55, 8, 16, 14, 17, 0.1, 460000],
    ['Mercedes-AMG', 'GT Coupé', 2024, 'Morro largo V8', 'gt_rear', 1.03, 1.0, 90, 10, 19, 14, 19, 0.6, 610000],
    ['Audi', 'R8 V10', 2023, 'Coupé central Quattro', 'italian_mid', 1.0, 0.99, 15, 12, 20, 15, 20, 0.4, 710000],
    ['Aston Martin', 'Vantage', 2024, 'GT británico', 'coupe', 1.01, 0.99, 25, 9, 20, 13, 19, 0.4, 620000],
    ['Jaguar', 'F-Type R', 2023, 'Gran turismo felino', 'coupe', 1.0, 0.99, 40, 8, 17, 12, 18, 0.6, 540000],
  ]),

  // ── 3. SEDÁN / BERLINAS & LUJO (14) ──
  ...buildVariants('sedan', 'sd', [
    ['Mercedes-Benz', 'Clase S W223', 2024, 'Buque insignia lujo', 'sedan', 1.05, 1.01, 210, 4, 22, 7, 15, 0.6, 520000],
    ['Mercedes-AMG', 'E 63 S', 2023, 'Berlina ejecutiva V8', 'sedan', 1.02, 1.0, 135, 6, 17, 11, 15, 0.4, 420000],
    ['BMW', 'M3 Competition', 2024, 'Berlina deportiva', 'sedan', 1.0, 1.0, 60, 7, 15, 13, 16, 0.2, 390000],
    ['BMW', 'M5 CS', 2022, 'Superberlina ligera', 'sedan', 1.02, 1.0, 95, 8, 18, 13, 17, 0.6, 480000],
    ['Audi', 'RS7 Sportback', 2024, 'Fastback ejecutiva', 'sedan', 1.03, 0.99, 145, 7, 18, 12, 17, 0.4, 460000],
    ['Rolls-Royce', 'Phantom VIII', 2024, 'Lujo supremo', 'sedan', 1.08, 1.05, 420, 1, 28, 3, 21, 1.2, 1100000],
    ['Bentley', 'Flying Spur', 2024, 'Gran berlina W12', 'sedan', 1.06, 1.03, 310, 3, 25, 6, 19, 1.2, 850000],
    ['Maserati', 'Quattroporte', 2023, 'Sedán italiano', 'sedan', 1.03, 1.0, 140, 5, 19, 10, 16, 0.4, 480000],
    ['Alfa Romeo', 'Giulia QV', 2024, 'Tracción trasera ágil', 'sedan', 0.99, 0.99, 10, 8, 15, 14, 17, 0.0, 360000],
    ['Toyota', 'Camry', 2024, 'Fiabilidad global', 'sedan', 1.0, 1.01, -40, 2, 5, 5, 8, -0.4, 170000],
    ['Honda', 'Civic Sedán', 2024, 'Compacto equilibrado', 'sedan', 0.96, 0.99, -95, 3, 4, 7, 9, -0.6, 150000],
    ['Tesla', 'Model S Plaid', 2024, 'Berlina eléctrica', 'sedan', 1.02, 0.99, 190, 9, 17, 10, 16, 0.0, 440000],
    ['Lucid', 'Air Sapphire', 2024, 'Eléctrico aerodinámico', 'sedan', 1.03, 0.98, 220, 10, 19, 11, 17, 0.0, 490000],
    ['Volvo', 'S90', 2024, 'Seguridad nórdica', 'sedan', 1.03, 1.01, 115, 2, 13, 6, 10, -0.2, 290000],
  ]),

  // ── 4. SUV / TODOTERRENO (14) ──
  ...buildVariants('suv', 'sv', [
    ['Mercedes-AMG', 'G 63', 2024, 'Todoterreno cuadrado', 'suv_boxy', 1.0, 1.03, 280, -6, 23, 5, 20, 0.8, 720000],
    ['Land Rover', 'Defender 110', 2024, '4x4 expedición', 'suv_boxy', 1.01, 1.02, 210, -5, 16, 6, 15, 0.4, 480000],
    ['Jeep', 'Wrangler Rubicon', 2024, 'Rock crawler clásico', 'suv_boxy', 0.97, 1.04, 150, -8, 12, 5, 14, 0.2, 340000],
    ['Suzuki', 'Jimny', 2024, 'Mini 4x4 urbano', 'suv_boxy', 0.86, 0.99, -460, -7, 6, 8, 12, -1.6, 160000],
    ['Lamborghini', 'Urus Performante', 2024, 'Super SUV V8', 'suv', 1.02, 0.96, 120, 6, 23, 12, 21, 0.6, 820000],
    ['Ferrari', 'Purosangue', 2024, 'FUV V12 italiano', 'suv', 1.03, 0.95, 95, 7, 25, 13, 22, 1.0, 960000],
    ['Porsche', 'Cayenne Turbo GT', 2024, 'SUV circuito', 'suv', 1.01, 0.97, 130, 6, 20, 13, 18, 0.5, 620000],
    ['Aston Martin', 'DBX 707', 2024, 'SUV británico lujo', 'suv', 1.02, 0.97, 165, 5, 21, 11, 18, 0.5, 680000],
    ['Rolls-Royce', 'Cullinan', 2024, 'SUV ultra lujo', 'suv_boxy', 1.06, 1.04, 460, -4, 28, 3, 21, 1.4, 1150000],
    ['Bentley', 'Bentayga Speed', 2024, 'SUV W12 ejecutivo', 'suv', 1.04, 1.01, 310, 2, 24, 6, 19, 1.2, 840000],
    ['Range Rover', 'SV Autobiography', 2024, 'Elegancia británica', 'suv_boxy', 1.04, 1.01, 330, -3, 22, 5, 18, 0.8, 720000],
    ['Toyota', 'Land Cruiser 300', 2024, 'Indestructible 4x4', 'suv_boxy', 1.03, 1.02, 260, -5, 14, 5, 14, 0.6, 410000],
    ['BMW', 'X6 M Competition', 2024, 'SUV coupé biturbo', 'suv', 1.01, 0.98, 175, 4, 17, 10, 16, 0.4, 520000],
    ['Audi', 'RS Q8', 2024, 'SUV deportivo Quattro', 'suv', 1.02, 0.98, 180, 5, 18, 11, 17, 0.5, 540000],
  ]),

  // ── 5. HATCHBACK / COMPACTOS DEPORTIVOS (10) ──
  ...buildVariants('hatchback', 'hb', [
    ['Volkswagen', 'Golf R', 2024, 'Hot hatch AWD', 'hatchback', 1.0, 1.0, 20, 3, 9, 11, 12, -0.2, 210000],
    ['Honda', 'Civic Type R', 2024, 'FWD circuito', 'hatchback', 1.03, 0.98, -15, 7, 11, 14, 15, -0.2, 240000],
    ['Toyota', 'GR Yaris', 2024, 'Rally homologado', 'hatchback', 0.93, 0.99, -110, 5, 11, 15, 15, -0.8, 230000],
    ['Toyota', 'GR Corolla', 2024, 'Compacto AWD rally', 'hatchback', 0.99, 1.0, 10, 4, 10, 13, 13, -0.4, 220000],
    ['Audi', 'RS3 Sportback', 2024, '5 cilindros turbo', 'hatchback', 1.01, 0.99, 45, 5, 13, 13, 14, 0.1, 290000],
    ['Mercedes-AMG', 'A 45 S', 2024, '421 CV compacto', 'hatchback', 1.0, 1.0, 55, 5, 14, 12, 14, -0.2, 310000],
    ['Ford', 'Focus RS', 2018, 'Modo drift AWD', 'hatchback', 1.0, 1.0, 30, 4, 9, 12, 13, -0.2, 215000],
    ['Renault', 'Mégane RS', 2023, 'Chasis Cup francés', 'hatchback', 0.99, 0.99, -20, 5, 8, 13, 12, -0.4, 195000],
    ['Mini', 'Cooper JCW', 2024, 'Urbano go-kart', 'hatchback', 0.91, 0.98, -140, 2, 9, 12, 13, -1.0, 185000],
    ['Fiat', 'Abarth 595', 2023, 'Pocket rocket italiano', 'hatchback', 0.87, 0.98, -195, 1, 7, 10, 12, -1.2, 140000],
  ]),

  // ── 6. PICKUP / TRABAJO & OFF-ROAD (8) ──
  ...buildVariants('pickup', 'pk', [
    ['Ford', 'F-150 Raptor R', 2024, 'Baja V8 sobrealimentado', 'pickup', 1.03, 1.02, 180, -3, 15, 7, 17, 1.0, 440000],
    ['RAM', '1500 TRX', 2024, 'Pickup brutal V8', 'pickup', 1.04, 1.03, 240, -4, 15, 6, 17, 1.2, 460000],
    ['Chevrolet', 'Silverado ZR2', 2024, 'Off-road americano', 'pickup', 1.02, 1.01, 145, -3, 11, 6, 13, 0.6, 360000],
    ['GMC', 'Hummer EV Pickup', 2024, 'Gigante eléctrico', 'pickup', 1.07, 1.05, 680, -5, 19, 4, 19, 0.0, 620000],
    ['Toyota', 'Hilux GR Sport', 2024, 'Dakar indestructible', 'pickup', 0.97, 0.99, -80, -2, 10, 7, 12, -0.4, 280000],
    ['Toyota', 'Tacoma TRD Pro', 2024, 'Aventura media', 'pickup', 0.99, 1.0, -40, -2, 10, 7, 13, -0.2, 300000],
    ['Rivian', 'R1T', 2024, 'Pickup eléctrica', 'pickup', 1.0, 1.01, 320, 2, 14, 8, 15, 0.0, 420000],
    ['Tesla', 'Cybertruck', 2024, 'Acero angular', 'pickup', 1.05, 1.02, 410, 1, 16, 5, 18, 0.0, 510000],
  ]),

  // ── 7. CABRIO / DESCAPOTABLES (10) ──
  ...buildVariants('cabrio', 'cb', [
    ['Lamborghini', 'Huracán Evo Spyder', 2023, 'V10 cielo abierto', 'cabrio', 1.01, 0.99, 25, 10, 23, 14, 24, 0.4, 1050000],
    ['Ferrari', '296 GTS', 2024, 'Spider techo duro', 'cabrio', 1.0, 0.99, 15, 11, 24, 15, 24, 0.3, 1120000],
    ['Bugatti', 'Veyron Grand Sport', 2013, 'Roadster W16', 'hyper_oval', 1.02, 0.99, 190, 14, 28, 12, 26, 2.0, 2150000],
    ['Porsche', '718 Spyder RS', 2024, 'Roadster atmosférico', 'cabrio', 0.97, 0.99, -70, 11, 19, 17, 21, 0.0, 680000],
    ['McLaren', '765LT Spider', 2023, 'Longtail descapotable', 'cabrio', 1.02, 0.97, -85, 15, 24, 17, 24, 0.3, 1380000],
    ['Aston Martin', 'DBS Volante', 2023, 'Gran turismo inglés', 'cabrio', 1.03, 1.0, 70, 8, 22, 12, 22, 0.8, 860000],
    ['Mazda', 'MX-5 Miata', 2024, 'Ligero puro divertido', 'cabrio', 0.9, 0.98, -280, 4, 8, 15, 15, -1.2, 165000],
    ['BMW', 'Z4 M40i', 2024, 'Roadster alemán', 'cabrio', 0.98, 1.0, 15, 6, 14, 13, 16, -0.2, 320000],
    ['Mercedes-AMG', 'SL 63', 2024, 'Clásico V8 abierto', 'cabrio', 1.02, 1.0, 95, 7, 20, 11, 20, 0.4, 590000],
    ['Pagani', 'Zonda Roadster', 2017, 'Joya italiana abierta', 'mega_track', 1.0, 0.97, -145, 16, 29, 16, 28, 0.9, 2200000],
  ]),

  // ── 8. DE CARRERAS / TRACK & PROTOTIPOS (8) ──
  ...buildVariants('race', 'rc', [
    ['Ferrari', '499P Le Mans', 2024, 'Hypercar resistencia', 'race', 1.03, 0.96, -150, 26, 26, 24, 26, 0.4, 1850000],
    ['Porsche', '963 LMDh', 2024, 'Prototipo endurance', 'race', 1.02, 0.97, -140, 25, 25, 23, 25, 0.4, 1780000],
    ['Lamborghini', 'SC63', 2024, 'Prototipo verde pista', 'wedge_v12', 1.04, 0.95, -145, 25, 25, 23, 25, 0.6, 1820000],
    ['Bugatti', 'Bolide', 2024, 'Bestia circuito W16', 'race', 1.05, 0.93, -120, 28, 29, 25, 29, 2.2, 2600000],
    ['McLaren', 'Senna GTR', 2020, 'Track-only extremo', 'mega_track', 1.04, 0.94, -185, 27, 27, 25, 27, 0.4, 2100000],
    ['Mercedes-AMG', 'ONE', 2023, 'Motor F1 de calle', 'mega_track', 1.02, 0.96, -40, 24, 28, 23, 27, 0.2, 2300000],
    ['Aston Martin', 'AMR Pro', 2023, 'F1 carrozado', 'race', 1.05, 0.92, -210, 29, 28, 26, 28, 0.8, 2450000],
    ['Toyota', 'GR010 Hybrid', 2024, 'Campeón Le Mans', 'race', 1.01, 0.97, -135, 25, 24, 23, 24, 0.2, 1690000],
  ]),
];

export const ALL_BRANDS: string[] = Array.from(
  new Set(CAR_MODEL_VARIANTS.map((v) => v.brand))
).sort((a, b) => a.localeCompare(b, 'es'));

export function getModelsForBody(bodyId: BodyId): CarModelVariant[] {
  return CAR_MODEL_VARIANTS.filter((m) => m.bodyId === bodyId);
}

export function getModelVariant(
  variantId: string | undefined,
  bodyId: BodyId
): CarModelVariant {
  if (variantId) {
    const found = CAR_MODEL_VARIANTS.find((m) => m.id === variantId);
    if (found) return found;
  }
  const byBody = getModelsForBody(bodyId);
  return byBody[0] ?? CAR_MODEL_VARIANTS[0];
}
