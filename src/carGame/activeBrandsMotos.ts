import type { RealSpecTuple } from './expandedCarModels';

// Additional active global motorcycle brands (real distinct models, zero duplicates)
export const ACTIVE_EXTRA_MOTO_MODELS: Record<string, RealSpecTuple[]> = {
  'Hero MotoCorp': [
    ['Mavrick 440', 2024, 'moto_adventure', 'Roadster india 440cc'],
    ['Karizma XMR 210', 2024, 'moto_superbike', 'Deportiva carenada'],
    ['XPulse 200 4V', 2024, 'moto_adventure', 'Trail accesible'],
  ],
  'TVS Motor': [
    ['Apache RR 310', 2024, 'moto_superbike', 'Deportiva BMW-TVS'],
    ['Apache RTR 310', 2024, 'moto_adventure', 'Naked agresiva'],
    ['Ronin', 2024, 'moto_cruiser', 'Scrambler urbana'],
  ],
  SYM: [
    ['Maxsym TL 508', 2024, 'moto_cruiser', 'Maxiscooter bicilíndrico'],
    ['ADX 400', 2024, 'moto_adventure', 'Scooter aventura'],
    ['Jet X 125', 2024, 'moto_cruiser', 'Urbana moderna'],
  ],
  Piaggio: [
    ['MP3 530 Exclusive', 2024, 'moto_cruiser', '3 ruedas touring'],
    ['Beverly 400 S', 2024, 'moto_cruiser', 'Rueda alta potente'],
  ],
  Lambretta: [
    ['G350 Special', 2024, 'moto_cruiser', 'Clásico scooter italiano'],
    ['V200 Special', 2024, 'moto_cruiser', 'Diseño retro acero'],
  ],
  Fantic: [
    ['Caballero 700 Scrambler', 2024, 'moto_adventure', 'Bicilíndrica Yamaha CP2'],
    ['XE 300', 2024, 'moto_adventure', 'Enduro italiana 2T'],
  ],
  Rieju: [
    ['MR 300 Pro', 2024, 'moto_adventure', 'Enduro española 2T'],
    ['Aventura 500', 2024, 'moto_adventure', 'Trail doble depósito'],
  ],
  SWM: [
    ['Superdual T', 2024, 'moto_adventure', 'Trail ligera clásica'],
    ['SM 500 R', 2024, 'moto_adventure', 'Supermotard 500cc'],
  ],
  'FB Mondial': [
    ['Piega 452', 2024, 'moto_adventure', 'Naked bicilíndrica'],
    ['HPS 300', 2024, 'moto_cruiser', 'Café racer ligera'],
  ],
  Italjet: [
    ['Dragster 300', 2024, 'moto_adventure', 'Chasis multitubular'],
    ['Dragster 700 Twin', 2025, 'moto_superbike', 'Hiper-scooter radical'],
  ],
  'TM Racing': [
    ['EN 300 Fi 2T', 2024, 'moto_adventure', 'Enduro artesanal'],
    ['SMX 450', 2024, 'moto_adventure', 'Supermoto mundial'],
  ],
  Montesa: [
    ['Cota 4RT 301RR', 2024, 'moto_adventure', 'Reina del trial'],
  ],
  Verge: [
    ['TS Ultra', 2024, 'moto_superbike', 'Motor sin buje trasero'],
    ['TS Pro', 2024, 'moto_superbike', 'Eléctrica 1000 Nm'],
  ],
  'Ultraviolette': [
    ['F77 Mach 2', 2024, 'moto_superbike', 'Deportiva eléctrica india'],
  ],
  'Ather Energy': [
    ['450 Apex', 2024, 'moto_cruiser', 'Scooter EV rápida'],
  ],
  'Ola Electric': [
    ['Roadster Pro', 2025, 'moto_adventure', 'Eléctrica 194 km/h'],
  ],
  Maeving: [
    ['RM1S', 2024, 'moto_cruiser', 'Café racer EV británica'],
  ],
  Langen: [
    ['Two Stroke', 2024, 'moto_cruiser', '250cc 2T artesanal oro'],
    ['Lightspeed', 2025, 'moto_adventure', 'V-Twin 185 CV'],
  ],
  CCM: [
    ['Spitfire Bobber', 2024, 'moto_cruiser', 'Chasis soldado a mano'],
    ['Maverick', 2024, 'moto_adventure', 'Scrambler británica'],
  ],
  Brixton: [
    ['Cromwell 1200', 2024, 'moto_cruiser', 'Clásica europea'],
    ['Crossfire 500 XC', 2024, 'moto_adventure', 'Scrambler moderna'],
  ],
  Zontes: [
    ['703F', 2024, 'moto_adventure', 'Trail tricilíndrica'],
    ['703RR', 2025, 'moto_superbike', 'Deportiva 3 cilindros'],
    ['350E', 2024, 'moto_cruiser', 'Maxiscooter tecnológico'],
  ],
  QJMotor: [
    ['SRK 800 RR', 2024, 'moto_superbike', 'Deportiva 4 cilindros'],
    ['SRT 800 SX', 2024, 'moto_adventure', 'Trail viajera'],
  ],
  Jawa: [
    ['Perak 350', 2024, 'moto_cruiser', 'Bobber retro'],
    ['42 Bobber', 2024, 'moto_cruiser', 'Clásica renovada'],
  ],
  Hyosung: [
    ['GV300S Evo', 2024, 'moto_cruiser', 'Bobber V-Twin coreana'],
    ['GT650R', 2016, 'moto_superbike', 'Deportiva V2'],
  ],
  'Peugeot Motocycles': [
    ['XP400 GT', 2024, 'moto_adventure', 'Scooter SUV francés'],
    ['PM-01 300', 2024, 'moto_adventure', 'Naked urbana'],
  ],
  'Boss Hoss': [
    ['BHC-3 LS3 SS', 2024, 'moto_cruiser', 'Moto con motor Chevy V8'],
  ],
  Curtiss: [
    ['The One', 2024, 'moto_cruiser', 'Escultura eléctrica lujo'],
  ],
  Rokon: [
    ['Trail-Breaker', 2024, 'moto_adventure', 'Tracción 2x2 extrema'],
  ],
  'Sur-Ron': [
    ['Ultra Bee', 2024, 'moto_adventure', 'Dirt bike eléctrica'],
    ['Storm Bee', 2024, 'moto_adventure', 'Enduro eléctrica'],
  ],
  Talaria: [
    ['Sting R MX4', 2024, 'moto_adventure', 'Off-road eléctrica'],
  ],
  'Horex': [
    ['VR6 Raw', 2024, 'moto_cruiser', '6 cil. en V estrecha'],
  ],
  Gilera: [
    ['GP800', 2010, 'moto_cruiser', 'Primer mega scooter V2'],
    ['Runner 180 2T', 2001, 'moto_cruiser', 'Scooter culto 2T'],
  ],
  Derbi: [
    ['GPR 125', 2012, 'moto_superbike', 'Deportiva campeona'],
    ['Senda DRD Pro', 2018, 'moto_adventure', 'Supermoto 50cc'],
  ],
  'Damon Motors': [
    ['HyperSport Premier', 2025, 'moto_superbike', 'Eléctrica 200 CV'],
  ],
  'Janus Motorcycles': [
    ['Halcyon 450', 2024, 'moto_cruiser', 'Artesanal EEUU retro'],
  ],
  'Haojue': [
    ['DR300', 2024, 'moto_adventure', 'Naked bicilíndrica'],
  ],
  'Zongshen': [
    ['Cyclone RX6', 2024, 'moto_adventure', 'Trail motor Norton'],
  ],
};
