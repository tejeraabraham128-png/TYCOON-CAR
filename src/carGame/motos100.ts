import type { BodyId, CarRenderKey } from './types';
import { CAR_MODEL_VARIANTS, type CarModelVariant } from './models100';
import {
  ALL_WORLD_CAR_BRANDS,
  ALL_WORLD_MOTO_BRANDS,
  decodeGeneratedVariant,
  generateBrandModelAt,
  getDefaultModelForBrand,
  getModelIndexInBrand,
  getRealBrandModelCount,
  getRealModelsForBrand,
} from './brandsRegistry';

type MotoSeed = [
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
  toolingCost: number,
];

function buildMotos(rows: MotoSeed[]): CarModelVariant[] {
  return rows.map((r, i) => ({
    id: `mt_${String(i + 1).padStart(3, '0')}`,
    bodyId: (r[4] === 'moto_cruiser' ? 'cabrio' : r[4] === 'moto_adventure' ? 'suv' : 'sport_coupe') as BodyId,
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
    capacityBonus: 0,
    toolingCost: r[12],
  }));
}

// 100 iconic motorcycles across 24 world brands
export const MOTO_MODEL_VARIANTS: CarModelVariant[] = buildMotos([
  // Ducati (6)
  ['Ducati', 'Panigale V4 R', 2024, 'Superbike MotoGP', 'moto_superbike', 1.0, 1.0, -520, 22, 26, 26, 27, 420000],
  ['Ducati', 'Panigale V2', 2024, 'Twin deportivo', 'moto_superbike', 0.98, 1.0, -540, 18, 22, 24, 24, 340000],
  ['Ducati', 'Streetfighter V4 S', 2024, 'Naked agresiva', 'moto_adventure', 0.98, 0.98, -530, 14, 23, 25, 25, 360000],
  ['Ducati', 'Multistrada V4 Pikes Peak', 2024, 'Trail deportiva', 'moto_adventure', 1.02, 1.01, -490, 12, 22, 22, 21, 350000],
  ['Ducati', 'Diavel V4', 2024, 'Muscle cruiser italiana', 'moto_cruiser', 1.01, 0.98, -480, 11, 23, 19, 25, 370000],
  ['Ducati', 'Monster SP', 2024, 'Naked clásica', 'moto_adventure', 0.96, 0.98, -550, 11, 19, 23, 21, 270000],

  // Yamaha (6)
  ['Yamaha', 'YZF-R1M', 2024, 'Superbike carbono', 'moto_superbike', 1.0, 1.0, -530, 20, 23, 25, 25, 380000],
  ['Yamaha', 'YZF-R6 Race', 2024, 'Supersport 600 cc', 'moto_superbike', 0.96, 0.99, -565, 19, 19, 26, 22, 260000],
  ['Yamaha', 'MT-10 SP', 2024, 'Hyper naked CP4', 'moto_adventure', 0.98, 0.99, -525, 13, 18, 23, 22, 290000],
  ['Yamaha', 'MT-09', 2024, 'Tricilíndrica ágil', 'moto_adventure', 0.95, 0.99, -555, 11, 15, 24, 19, 220000],
  ['Yamaha', 'Ténéré 700', 2024, 'Rally raid ligera', 'moto_adventure', 1.02, 1.03, -535, 8, 15, 20, 18, 210000],
  ['Yamaha', 'VMAX 1700', 2020, 'Power cruiser V4', 'moto_cruiser', 1.04, 1.01, -430, 9, 21, 14, 24, 330000],

  // Kawasaki (6)
  ['Kawasaki', 'Ninja H2R', 2024, 'Compresor 310 CV', 'moto_superbike', 1.04, 0.99, -495, 26, 29, 25, 29, 680000],
  ['Kawasaki', 'Ninja ZX-10RR', 2024, 'WSBK homologada', 'moto_superbike', 1.0, 1.0, -528, 21, 22, 25, 24, 360000],
  ['Kawasaki', 'Ninja ZX-6R', 2024, 'Deportiva media', 'moto_superbike', 0.97, 0.99, -555, 17, 17, 24, 21, 240000],
  ['Kawasaki', 'Z H2', 2024, 'Hypernaked turbo', 'moto_adventure', 1.0, 1.0, -505, 14, 20, 22, 23, 310000],
  ['Kawasaki', 'Z900', 2024, 'Naked 4 cilindros', 'moto_adventure', 0.96, 0.98, -540, 11, 15, 22, 19, 215000],
  ['Kawasaki', 'Vulcan S', 2024, 'Cruiser urbana', 'moto_cruiser', 1.0, 0.99, -500, 6, 13, 15, 16, 195000],

  // Honda (6)
  ['Honda', 'CBR1000RR-R Fireblade SP', 2024, 'Superbike HRC', 'moto_superbike', 1.0, 1.0, -530, 22, 24, 26, 25, 390000],
  ['Honda', 'CBR600RR', 2024, 'Supersport clásica', 'moto_superbike', 0.96, 0.99, -560, 18, 18, 25, 22, 250000],
  ['Honda', 'CB1000R Black', 2024, 'Neo Sports Café', 'moto_adventure', 0.97, 0.98, -530, 12, 18, 22, 21, 265000],
  ['Honda', 'Africa Twin 1100', 2024, 'Aventura Dakar', 'moto_adventure', 1.03, 1.04, -505, 8, 18, 19, 19, 290000],
  ['Honda', 'Gold Wing Tour', 2024, 'Touring 6 cil.', 'moto_cruiser', 1.06, 1.03, -360, 11, 23, 12, 20, 410000],
  ['Honda', 'Rebel 1100', 2024, 'Bobber moderna', 'moto_cruiser', 0.99, 0.98, -505, 6, 14, 16, 18, 215000],

  // Suzuki (5)
  ['Suzuki', 'Hayabusa GSX-1300R', 2024, 'Hiperdeportiva 300+', 'moto_superbike', 1.05, 0.99, -485, 25, 25, 21, 26, 420000],
  ['Suzuki', 'GSX-R1000R', 2024, 'Gixxer circuito', 'moto_superbike', 1.0, 1.0, -530, 20, 20, 25, 23, 330000],
  ['Suzuki', 'GSX-S1000', 2024, 'Streetfighter japonesa', 'moto_adventure', 0.98, 0.98, -530, 12, 16, 22, 19, 235000],
  ['Suzuki', 'V-Strom 1050DE', 2024, 'Trail aventurera', 'moto_adventure', 1.02, 1.03, -500, 8, 14, 18, 16, 240000],
  ['Suzuki', 'Boulevard M109R', 2023, 'Cruiser muscular', 'moto_cruiser', 1.04, 1.01, -420, 6, 17, 12, 21, 285000],

  // BMW Motorrad (6)
  ['BMW Motorrad', 'M 1000 RR', 2024, 'Superbike alerones M', 'moto_superbike', 1.01, 1.0, -535, 23, 27, 26, 27, 470000],
  ['BMW Motorrad', 'S 1000 RR', 2024, 'Superbike asimétrica', 'moto_superbike', 1.0, 1.0, -530, 21, 24, 25, 25, 390000],
  ['BMW Motorrad', 'M 1000 R', 2024, 'Hypernaked 210 CV', 'moto_adventure', 0.98, 0.98, -525, 14, 24, 25, 24, 380000],
  ['BMW Motorrad', 'R 1300 GS', 2024, 'Reina trail boxer', 'moto_adventure', 1.03, 1.02, -495, 10, 23, 21, 21, 370000],
  ['BMW Motorrad', 'R 18 Transcontinental', 2024, 'Cruiser boxer 1.8', 'moto_cruiser', 1.05, 1.02, -370, 8, 22, 12, 21, 360000],
  ['BMW Motorrad', 'K 1600 GTL', 2024, 'GT 6 cilindros', 'moto_cruiser', 1.05, 1.02, -390, 12, 24, 14, 20, 390000],

  // Aprilia (4)
  ['Aprilia', 'RSV4 Factory', 2024, 'V4 Noale pista', 'moto_superbike', 1.0, 1.0, -530, 22, 24, 26, 25, 390000],
  ['Aprilia', 'Tuono V4 Factory', 2024, 'Supernaked V4', 'moto_adventure', 0.98, 0.98, -525, 14, 22, 24, 23, 330000],
  ['Aprilia', 'RS 660 Extrema', 2024, 'Bicilíndrica ligera', 'moto_superbike', 0.96, 0.99, -565, 17, 19, 25, 22, 250000],
  ['Aprilia', 'Tuareg 660', 2024, 'Enduro media', 'moto_adventure', 1.01, 1.02, -540, 8, 16, 21, 18, 230000],

  // KTM (5)
  ['KTM', 'RC 8C', 2024, 'Pista carbono', 'moto_superbike', 0.98, 0.99, -580, 23, 26, 27, 26, 520000],
  ['KTM', '1390 Super Duke R', 2024, 'La Bestia naked', 'moto_adventure', 0.99, 0.98, -525, 14, 22, 25, 24, 340000],
  ['KTM', '1290 Super Adventure R', 2024, 'Off-road extrema', 'moto_adventure', 1.03, 1.04, -500, 9, 20, 20, 20, 320000],
  ['KTM', '890 Duke R', 2024, 'Escalpelo urbano', 'moto_adventure', 0.96, 0.98, -555, 11, 17, 24, 20, 240000],
  ['KTM', '450 Rally Replica', 2024, 'Dakar oficial', 'moto_adventure', 1.01, 1.06, -575, 7, 22, 22, 22, 350000],

  // Triumph (5)
  ['Triumph', 'Speed Triple 1200 RR', 2024, 'Café racer semicarenada', 'moto_superbike', 0.99, 0.99, -530, 17, 22, 24, 24, 340000],
  ['Triumph', 'Street Triple 765 RS', 2024, 'Naked Moto2', 'moto_adventure', 0.96, 0.98, -555, 12, 19, 25, 22, 260000],
  ['Triumph', 'Rocket 3 Storm', 2024, 'Motor 2.500 cc', 'moto_cruiser', 1.04, 1.0, -440, 9, 24, 16, 25, 390000],
  ['Triumph', 'Tiger 1200 Rally', 2024, 'Trail británica', 'moto_adventure', 1.03, 1.03, -495, 8, 19, 19, 18, 310000],
  ['Triumph', 'Bonneville Bobber', 2024, 'Clásica británica', 'moto_cruiser', 0.98, 0.98, -500, 5, 18, 15, 22, 250000],

  // Harley-Davidson (6)
  ['Harley-Davidson', 'CVO Road Glide', 2024, 'Bagger de lujo', 'moto_cruiser', 1.06, 1.03, -380, 9, 24, 11, 24, 440000],
  ['Harley-Davidson', 'Fat Boy 114', 2024, 'Icono cromado', 'moto_cruiser', 1.02, 1.01, -430, 5, 22, 12, 24, 340000],
  ['Harley-Davidson', 'Low Rider ST', 2024, 'Club style V-Twin', 'moto_cruiser', 1.02, 1.01, -445, 7, 20, 14, 22, 310000],
  ['Harley-Davidson', 'Sportster S', 2024, 'Cruiser moderna', 'moto_cruiser', 0.98, 0.97, -505, 8, 19, 18, 22, 290000],
  ['Harley-Davidson', 'Breakout 117', 2024, 'Chopper ancha', 'moto_cruiser', 1.04, 1.0, -440, 5, 21, 12, 24, 330000],
  ['Harley-Davidson', 'Pan America 1250', 2024, 'Adventure americana', 'moto_adventure', 1.03, 1.03, -495, 8, 18, 18, 19, 300000],

  // Indian (4)
  ['Indian', 'Challenger Elite', 2024, 'Bagger PowerPlus', 'moto_cruiser', 1.05, 1.02, -390, 9, 23, 12, 22, 390000],
  ['Indian', 'Scout Bobber', 2024, 'Bobber baja', 'moto_cruiser', 0.98, 0.97, -500, 6, 18, 17, 21, 260000],
  ['Indian', 'Chief Dark Horse', 2024, 'Clásica oscura', 'moto_cruiser', 1.02, 1.0, -445, 5, 20, 13, 22, 310000],
  ['Indian', 'FTR R Carbon', 2024, 'Flat track carbono', 'moto_adventure', 0.98, 0.99, -520, 12, 21, 22, 23, 300000],

  // MV Agusta (4)
  ['MV Agusta', 'Superveloce 1000 Serie Oro', 2024, 'Obra de arte italiana', 'moto_superbike', 1.0, 0.99, -535, 21, 29, 25, 29, 580000],
  ['MV Agusta', 'Brutale 1000 RR', 2024, 'Naked artesanal', 'moto_adventure', 0.98, 0.98, -535, 15, 27, 24, 27, 460000],
  ['MV Agusta', 'F3 RR', 2024, 'Supersport tricilíndrica', 'moto_superbike', 0.96, 0.99, -560, 19, 24, 25, 25, 360000],
  ['MV Agusta', 'Rush 1000', 2024, 'Dragster carbono', 'moto_cruiser', 1.0, 0.98, -525, 15, 28, 22, 28, 510000],

  // Moto Guzzi (3)
  ['Moto Guzzi', 'V100 Mandello S', 2024, 'Aero activa', 'moto_adventure', 1.0, 1.0, -510, 12, 19, 20, 20, 270000],
  ['Moto Guzzi', 'V7 Stone', 2024, 'Clásica italiana V2', 'moto_cruiser', 0.96, 0.98, -535, 5, 15, 17, 19, 190000],
  ['Moto Guzzi', 'Stelvio', 2024, 'Touring alpina', 'moto_adventure', 1.02, 1.02, -500, 8, 17, 18, 18, 260000],

  // Royal Enfield (4)
  ['Royal Enfield', 'Continental GT 650', 2024, 'Café racer retro', 'moto_cruiser', 0.96, 0.98, -530, 5, 13, 17, 18, 150000],
  ['Royal Enfield', 'Interceptor 650', 2024, 'Clásica bicilíndrica', 'moto_cruiser', 0.96, 0.99, -530, 4, 12, 16, 17, 145000],
  ['Royal Enfield', 'Himalayan 450', 2024, 'Trail económica', 'moto_adventure', 1.0, 1.02, -540, 6, 11, 18, 16, 140000],
  ['Royal Enfield', 'Super Meteor 650', 2024, 'Cruiser accesible', 'moto_cruiser', 1.01, 0.99, -500, 5, 14, 15, 18, 165000],

  // Vespa (2)
  ['Vespa', 'GTS 300 SuperTech', 2024, 'Scooter icono urbano', 'moto_cruiser', 0.88, 0.96, -595, 5, 15, 17, 20, 130000],
  ['Vespa', '946 Dragon', 2024, 'Edición coleccionista', 'moto_cruiser', 0.87, 0.96, -605, 6, 22, 16, 24, 240000],

  // Benelli (3)
  ['Benelli', 'TRK 702 X', 2024, 'Trail viajera', 'moto_adventure', 1.02, 1.02, -505, 7, 12, 17, 16, 175000],
  ['Benelli', 'Leoncino 800', 2024, 'Scrambler moderna', 'moto_adventure', 0.97, 0.98, -530, 8, 13, 19, 17, 185000],
  ['Benelli', 'TNT 600i', 2023, 'Naked 4 cilindros', 'moto_adventure', 0.96, 0.98, -535, 10, 13, 20, 17, 190000],

  // Husqvarna (3)
  ['Husqvarna', 'Norden 901 Expedition', 2024, 'Trail nórdica', 'moto_adventure', 1.02, 1.03, -515, 8, 18, 20, 20, 270000],
  ['Husqvarna', 'Svartpilen 801', 2024, 'Scrambler minimalista', 'moto_adventure', 0.96, 0.98, -555, 10, 18, 22, 22, 230000],
  ['Husqvarna', '701 Supermoto', 2024, 'Supermotard radical', 'moto_adventure', 0.97, 1.02, -585, 8, 17, 25, 21, 220000],

  // GasGas (2)
  ['GasGas', 'SM 700', 2024, 'Supermoto roja', 'moto_adventure', 0.97, 1.02, -585, 8, 15, 25, 20, 200000],
  ['GasGas', 'ES 700', 2024, 'Enduro polivalente', 'moto_adventure', 1.0, 1.04, -580, 7, 14, 23, 18, 195000],

  // Norton (2)
  ['Norton', 'V4SV', 2024, 'Superbike británica', 'moto_superbike', 1.0, 0.99, -535, 20, 28, 24, 27, 520000],
  ['Norton', 'Commando 961 SP', 2024, 'Café racer clásica', 'moto_cruiser', 0.98, 0.98, -515, 6, 23, 18, 24, 340000],

  // Zero (3)
  ['Zero', 'SR/S', 2024, 'Deportiva eléctrica', 'moto_superbike', 0.99, 1.0, -510, 18, 19, 21, 21, 310000],
  ['Zero', 'SR/F', 2024, 'Naked eléctrica', 'moto_adventure', 0.97, 0.98, -515, 13, 18, 22, 20, 280000],
  ['Zero', 'DSR/X', 2024, 'Trail eléctrica', 'moto_adventure', 1.02, 1.02, -490, 9, 19, 19, 19, 300000],

  // Energica (3)
  ['Energica', 'Ego+ RS', 2024, 'Superbike eléctrica', 'moto_superbike', 1.01, 1.0, -490, 21, 24, 22, 24, 410000],
  ['Energica', 'Eva Ribelle RS', 2024, 'Streetfighter EV', 'moto_adventure', 0.98, 0.99, -495, 14, 22, 22, 22, 370000],
  ['Energica', 'Experia', 2024, 'Touring eléctrica', 'moto_adventure', 1.02, 1.02, -480, 11, 22, 20, 20, 360000],

  // Bajaj (2)
  ['Bajaj', 'Dominar 400', 2024, 'Sport touring ágil', 'moto_adventure', 0.95, 0.98, -550, 7, 9, 18, 14, 110000],
  ['Bajaj', 'Pulsar NS200', 2024, 'Urbana deportiva', 'moto_adventure', 0.92, 0.97, -575, 6, 8, 19, 14, 95000],

  // CFMoto (3)
  ['CFMoto', '450SR-S', 2024, 'Deportiva con alerones', 'moto_superbike', 0.95, 0.98, -565, 16, 13, 22, 19, 160000],
  ['CFMoto', '800NK Advanced', 2024, 'Naked futurista', 'moto_adventure', 0.96, 0.98, -545, 12, 14, 22, 19, 180000],
  ['CFMoto', '800MT Explore', 2024, 'Trail equipada', 'moto_adventure', 1.02, 1.02, -505, 8, 14, 18, 17, 195000],

  // Arch (3)
  ['Arch', 'KRGT-1', 2024, 'Cruiser de autor', 'moto_cruiser', 1.02, 0.99, -490, 9, 29, 18, 28, 620000],
  ['Arch', '1s', 2024, 'Sport cruiser carbono', 'moto_cruiser', 1.01, 0.98, -500, 12, 30, 21, 29, 690000],
  ['Arch', 'Method 143', 2024, 'Hipermoto artesanal', 'moto_superbike', 1.02, 0.98, -505, 16, 30, 23, 30, 740000],
]);

export const ALL_CAR_BRANDS: string[] = ALL_WORLD_CAR_BRANDS;
export const ALL_MOTO_BRANDS: string[] = ALL_WORLD_MOTO_BRANDS;

export function getVariantsForType(vehicleType: 'car' | 'moto' = 'car'): CarModelVariant[] {
  return vehicleType === 'moto' ? MOTO_MODEL_VARIANTS : CAR_MODEL_VARIANTS;
}

export function getBrandsForType(vehicleType: 'car' | 'moto' = 'car'): string[] {
  return vehicleType === 'moto' ? ALL_MOTO_BRANDS : ALL_CAR_BRANDS;
}

export function getBrandModelAt(
  brand: string,
  index: number,
  vehicleType: 'car' | 'moto' = 'car'
): CarModelVariant {
  return generateBrandModelAt(brand, index, vehicleType, MOTO_MODEL_VARIANTS);
}

export function getBrandModels(
  brand: string,
  vehicleType: 'car' | 'moto' = 'car'
): CarModelVariant[] {
  return getRealModelsForBrand(brand, vehicleType, MOTO_MODEL_VARIANTS);
}

export function getBrandModelCount(
  brand: string,
  vehicleType: 'car' | 'moto' = 'car'
): number {
  return getRealBrandModelCount(brand, vehicleType, MOTO_MODEL_VARIANTS);
}

export function getBrandModelIndex(
  variantId: string,
  brand: string,
  vehicleType: 'car' | 'moto' = 'car'
): number {
  return getModelIndexInBrand(variantId, brand, vehicleType, MOTO_MODEL_VARIANTS);
}

export function getBrandFirstModel(
  brand: string,
  vehicleType: 'car' | 'moto' = 'car'
): CarModelVariant {
  return getDefaultModelForBrand(brand, vehicleType, MOTO_MODEL_VARIANTS);
}

export function findAnyVariant(id: string | undefined, vehicleType: 'car' | 'moto' = 'car'): CarModelVariant {
  if (id) {
    const inCars = CAR_MODEL_VARIANTS.find((m) => m.id === id);
    if (inCars) return inCars;
    const inMotos = MOTO_MODEL_VARIANTS.find((m) => m.id === id);
    if (inMotos) return inMotos;
    const decoded = decodeGeneratedVariant(id, MOTO_MODEL_VARIANTS);
    if (decoded) return decoded;
  }
  const pool = getVariantsForType(vehicleType);
  return pool[0];
}
