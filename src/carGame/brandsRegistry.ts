import { CAR_MODEL_VARIANTS, type CarModelVariant } from './models100';
import type { BodyId, CarRenderKey } from './types';
import { EXPANDED_CAR_MODELS } from './expandedCarModels';
import { EXPANDED_MOTO_MODELS } from './expandedMotoModels';
import { ACTIVE_EXTRA_CAR_MODELS } from './activeBrandsCars';
import { ACTIVE_EXTRA_MOTO_MODELS } from './activeBrandsMotos';
import { HISTORIC_BACKFILL_MODELS, HISTORIC_EXTRA_CAR_BRANDS } from './historicBrandsAndModels';
import { EXTRA_MODEL_BACKFILL, EXTRA_WORLD_BRANDS } from './worldMissingBrandsAndModels';
import { VERIFIED_CAR_EXPANSION } from './verifiedCarExpansion';

// Each tuple: [modelName, year, renderKey, styleTag]
type RealSpec = [string, number, CarRenderKey, string];

function bodyFromRender(rk: CarRenderKey): BodyId {
  switch (rk) {
    case 'wedge_v12':
    case 'italian_mid':
    case 'hyper_oval':
    case 'mega_track':
    case 'sport_coupe':
    case 'moto_superbike':
      return 'sport_coupe';
    case 'gt_rear':
    case 'coupe':
      return 'coupe';
    case 'suv':
    case 'suv_boxy':
    case 'moto_adventure':
      return 'suv';
    case 'cabrio':
    case 'moto_cruiser':
      return 'cabrio';
    case 'hatchback':
      return 'hatchback';
    case 'pickup':
      return 'pickup';
    case 'race':
      return 'race';
    default:
      return 'sedan';
  }
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// ── REAL, DISTINCT AUTOMOTIVE MODELS BY BRAND (NO REPEATS, NO FILLER) ──
const REAL_CAR_MODELS: Record<string, RealSpec[]> = {
  Lamborghini: [
    ['Temerario', 2025, 'wedge_v12', 'V8 híbrido twin-turbo'],
    ['Revuelto', 2024, 'wedge_v12', 'V12 híbrido en cuña'],
    ['Aventador SVJ', 2020, 'wedge_v12', 'V12 ala activa ALA 2.0'],
    ['Aventador LP 700-4', 2012, 'wedge_v12', 'V12 puertas tijera'],
    ['Huracán Tecnica', 2023, 'wedge_v12', 'V10 atmosférico RWD'],
    ['Huracán STO', 2021, 'race', 'Track homologado V10'],
    ['Huracán Sterrato', 2023, 'wedge_v12', 'Superdeportivo rally'],
    ['Huracán Evo Spyder', 2023, 'cabrio', 'V10 cielo abierto'],
    ['Countach LPI 800-4', 2022, 'wedge_v12', 'Homenaje híbrido V12'],
    ['Countach LP400', 1974, 'wedge_v12', 'Icono original en cuña'],
    ['Diablo SV', 1998, 'wedge_v12', 'Clásico V12 de los 90'],
    ['Diablo VT 6.0', 2001, 'wedge_v12', 'Evolución final Diablo'],
    ['Murciélago LP 670-4 SV', 2010, 'wedge_v12', 'SuperVeloce V12'],
    ['Gallardo LP 560-4', 2013, 'wedge_v12', 'V10 compacto histórico'],
    ['Miura P400 SV', 1971, 'sport_coupe', 'Primer supercar central'],
    ['Urus Performante', 2024, 'suv', 'Super SUV V8 biturbo'],
    ['Urus SE', 2025, 'suv', 'Super SUV híbrido enchufable'],
    ['Sesto Elemento', 2011, 'race', 'Chasis carbono 999 kg'],
    ['Veneno', 2013, 'mega_track', 'Hipercar exclusivo'],
    ['Centenario LP 770-4', 2016, 'wedge_v12', 'Edición aniversario'],
    ['Sián FKP 37', 2020, 'wedge_v12', 'Supercondensador V12'],
    ['Reventón', 2008, 'wedge_v12', 'Diseño caza furtivo'],
    ['Essenza SCV12', 2021, 'race', 'Solo circuito V12'],
    ['Espada', 1970, 'coupe', 'Gran turismo 4 plazas'],
    ['LM002', 1986, 'suv_boxy', 'Todoterreno V12 clásico'],
    ['Jalpa', 1985, 'coupe', 'Targa V8 ochentero'],
    ['SC63', 2024, 'race', 'Prototipo Le Mans LMDh'],
  ],
  Ferrari: [
    ['F80', 2025, 'mega_track', 'Hipercar V6 híbrido 1200 CV'],
    ['12Cilindri', 2025, 'sport_coupe', 'GT V12 atmosférico'],
    ['SF90 Stradale', 2023, 'italian_mid', 'Híbrido enchufable 1000 CV'],
    ['SF90 XX Stradale', 2024, 'race', 'Versión circuito con alerón'],
    ['LaFerrari', 2015, 'italian_mid', 'Hiperdeportivo híbrido V12'],
    ['296 GTB', 2023, 'italian_mid', 'Berlinetta V6 biturbo'],
    ['296 GTS', 2024, 'cabrio', 'Spider V6 techo duro'],
    ['F8 Tributo', 2021, 'italian_mid', 'V8 biturbo homenaje'],
    ['812 Competizione', 2022, 'sport_coupe', 'V12 frontal 9500 RPM'],
    ['812 Superfast', 2018, 'sport_coupe', 'Gran turismo V12'],
    ['488 Pista', 2019, 'italian_mid', 'V8 circuito aligerado'],
    ['458 Italia', 2012, 'italian_mid', 'Último V8 atmosférico'],
    ['458 Speciale', 2014, 'italian_mid', 'V8 icónico de pista'],
    ['F40', 1987, 'italian_mid', 'Leyenda biturbo analógica'],
    ['F50', 1995, 'cabrio', 'V12 derivado de F1'],
    ['Enzo', 2002, 'mega_track', 'Hipercar V12 carbono'],
    ['Testarossa', 1984, 'italian_mid', 'Icono flat-12 de los 80'],
    ['288 GTO', 1984, 'italian_mid', 'Homologación Grupo B'],
    ['250 GTO', 1962, 'coupe', 'Clásico más cotizado'],
    ['Daytona SP3', 2023, 'mega_track', 'Serie Icona V12'],
    ['Monza SP2', 2020, 'cabrio', 'Barchetta sin parabrisas'],
    ['Purosangue', 2024, 'suv', '4 puertas V12 atmosférico'],
    ['Roma', 2023, 'coupe', 'Coupé elegante V8'],
    ['Portofino M', 2022, 'cabrio', 'Descapotable GT V8'],
    ['599 GTO', 2011, 'sport_coupe', 'V12 frontal extremo'],
    ['FXX-K Evo', 2018, 'race', 'Laboratorio circuito V12'],
    ['499P Le Mans', 2024, 'race', 'Ganador Le Mans'],
    ['California T', 2016, 'cabrio', 'Gran turismo V8 turbo'],
    ['GTC4Lusso', 2018, 'hatchback', 'Shooting brake V12 AWD'],
  ],
  Bugatti: [
    ['Tourbillon', 2025, 'hyper_oval', 'V16 atmosférico híbrido'],
    ['Chiron Super Sport 300+', 2022, 'hyper_oval', 'Récord 490 km/h W16'],
    ['Chiron Pur Sport', 2021, 'mega_track', 'Enfoque curvas alerón fijo'],
    ['Chiron Profilee', 2023, 'hyper_oval', 'Edición única cola pato'],
    ['Mistral W16', 2024, 'cabrio', 'Roadster final W16'],
    ['Bolide', 2024, 'race', 'Bestia de pista 1850 CV'],
    ['Divo', 2020, 'mega_track', 'Aerodinámica extrema W16'],
    ['Centodieci', 2022, 'hyper_oval', 'Homenaje al EB110'],
    ['La Voiture Noire', 2019, 'hyper_oval', 'Pieza única alta costura'],
    ['Veyron 16.4', 2006, 'hyper_oval', 'Leyenda de los 407 km/h'],
    ['Veyron Super Sport', 2011, 'hyper_oval', 'W16 1200 CV'],
    ['Veyron Grand Sport Vitesse', 2013, 'cabrio', 'Descapotable más rápido'],
    ['EB110 Super Sport', 1992, 'sport_coupe', 'V12 quad-turbo noventero'],
    ['Type 57SC Atlantic', 1938, 'coupe', 'Obra maestra art déco'],
    ['Type 35 Grand Prix', 1924, 'race', 'Clásico de carreras'],
  ],
  Porsche: [
    ['911 GT3 RS (992)', 2024, 'gt_rear', 'Alerón DRS de pista'],
    ['911 GT3 (992)', 2023, 'gt_rear', 'Flat-6 atmosférico 9000 RPM'],
    ['911 Turbo S', 2024, 'gt_rear', 'Aceleración brutal AWD'],
    ['911 Carrera GTS', 2025, 'coupe', 'T-Hybrid deportivo'],
    ['911 S/T', 2024, 'coupe', '60 aniversario manual'],
    ['911 Dakar', 2023, 'gt_rear', '911 elevado off-road'],
    ['911 GT2 RS (991)', 2018, 'gt_rear', 'Biturbo extremo 700 CV'],
    ['911 Carrera RS 2.7', 1973, 'coupe', 'Clásico cola de pato'],
    ['911 (930) Turbo', 1978, 'gt_rear', 'Clásico alerón ancho'],
    ['718 Cayman GT4 RS', 2023, 'gt_rear', 'Motor central 9000 RPM'],
    ['718 Spyder RS', 2024, 'cabrio', 'Roadster atmosférico'],
    ['Taycan Turbo GT', 2025, 'sedan', 'Eléctrico 1000+ CV'],
    ['Panamera Turbo E-Hybrid', 2024, 'sedan', 'Berlina ejecutiva V8'],
    ['Cayenne Turbo GT', 2024, 'suv', 'SUV deportivo de circuito'],
    ['Macan Electric', 2025, 'suv', 'SUV compacto EV'],
    ['Carrera GT', 2004, 'cabrio', 'V10 analógico carbono'],
    ['918 Spyder', 2015, 'sport_coupe', 'Hipercar híbrido V8'],
    ['959', 1987, 'coupe', 'Tecnología Grupo B AWD'],
    ['944 Turbo', 1988, 'coupe', 'Transaxle equilibrado'],
    ['928 GTS', 1994, 'coupe', 'GT V8 frontal'],
    ['356 Speedster', 1956, 'cabrio', 'Origen de la marca'],
    ['550 Spyder', 1955, 'cabrio', 'Clásico ligero carreras'],
    ['917K', 1970, 'race', 'Leyenda de Le Mans'],
    ['963 LMDh', 2024, 'race', 'Prototipo resistencia'],
  ],
  Chevrolet: [
    ['Corvette ZR1 (C8)', 2025, 'italian_mid', 'V8 biturbo 1064 CV'],
    ['Corvette Z06 (C8)', 2024, 'italian_mid', 'V8 plano 8600 RPM'],
    ['Corvette E-Ray', 2024, 'italian_mid', 'Híbrido AWD motor central'],
    ['Corvette Stingray (C8)', 2022, 'italian_mid', 'V8 atmosférico'],
    ['Corvette ZR1 (C7)', 2019, 'gt_rear', 'V8 LT5 755 CV'],
    ['Corvette Z06 (C6)', 2009, 'coupe', 'V8 LS7 7.0 litros'],
    ['Corvette Sting Ray (C2)', 1963, 'coupe', 'Ventana dividida clásica'],
    ['Camaro ZL1 1LE', 2023, 'coupe', 'Muscle de circuito V8'],
    ['Camaro SS', 2023, 'coupe', 'Muscle americano V8'],
    ['Camaro Z/28', 1969, 'coupe', 'Icono pony car'],
    ['Silverado ZR2', 2024, 'pickup', 'Pickup off-road V8'],
    ['Silverado EV', 2025, 'pickup', 'Pickup 100% eléctrica'],
    ['Colorado ZR2 Bison', 2024, 'pickup', 'Pickup media aventura'],
    ['Suburban High Country', 2024, 'suv_boxy', 'SUV gigante 8 plazas'],
    ['Tahoe Z71', 2024, 'suv_boxy', 'SUV familiar V8 4x4'],
    ['Blazer EV SS', 2024, 'suv', 'SUV eléctrica deportiva'],
    ['Trailblazer RS', 2024, 'suv', 'Crossover urbano'],
    ['Equinox EV', 2025, 'suv', 'SUV eléctrica accesible'],
    ['Traverse Z71', 2024, 'suv', 'SUV 3 filas'],
    ['Malibu', 2024, 'sedan', 'Sedán mediano clásico'],
    ['Impala SS', 1996, 'sedan', 'Berlina V8 LT1'],
    ['Impala', 1964, 'coupe', 'Clásico americano cromado'],
    ['Chevelle SS 454', 1970, 'coupe', 'Leyenda muscle car'],
    ['Bel Air', 1957, 'sedan', 'Icono aletas traseras'],
    ['El Camino SS', 1970, 'pickup', 'Coupé utilitario clásico'],
    ['Nova SS', 1969, 'coupe', 'Compacto muscle V8'],
    ['Monte Carlo SS', 1987, 'coupe', 'Aerocoupé NASCAR'],
    ['Caprice', 1994, 'sedan', 'Sedán tamaño completo'],
    ['Cobalt SS', 2009, 'coupe', 'Compacto turbo FWD'],
    ['Cruze RS', 2018, 'sedan', 'Compacto global turbo'],
    ['Bolt EV', 2023, 'hatchback', 'Eléctrico urbano'],
    ['Spark', 2022, 'hatchback', 'Subcompacto económico'],
    ['Avalanche', 2013, 'pickup', 'Pickup modular'],
    ['Corvair Monza', 1965, 'coupe', 'Motor trasero refrigerado aire'],
    ['Onix RS', 2024, 'hatchback', 'Compacto turbo LATAM'],
    ['Montana RS', 2024, 'pickup', 'Pickup compacta urbana'],
  ],
  Ford: [
    ['Mustang GTD', 2025, 'race', 'Mustang superdeportivo 800 CV'],
    ['Mustang Dark Horse', 2024, 'coupe', 'V8 Coyote 500 CV'],
    ['Mustang Shelby GT500', 2022, 'coupe', 'V8 compresor 760 CV'],
    ['Mustang Mach 1', 1969, 'coupe', 'Muscle fastback clásico'],
    ['Mustang Boss 302', 1970, 'coupe', 'Icono Trans-Am'],
    ['Ford GT', 2022, 'mega_track', 'V6 EcoBoost Le Mans'],
    ['GT40 Mk II', 1966, 'race', 'Campeón Le Mans 1966'],
    ['F-150 Raptor R', 2024, 'pickup', 'V8 sobrealimentado Baja'],
    ['F-150 Lightning', 2024, 'pickup', 'Pickup eléctrica AWD'],
    ['Ranger Raptor', 2024, 'pickup', 'Pickup media rally'],
    ['Maverick Tremor', 2024, 'pickup', 'Pickup compacta AWD'],
    ['Bronco Raptor', 2024, 'suv_boxy', 'Todoterreno desierto'],
    ['Bronco Clásico', 1973, 'suv_boxy', '4x4 vintage icónico'],
    ['Focus RS Mk3', 2018, 'hatchback', 'Hot hatch drift AWD'],
    ['Focus ST', 2023, 'hatchback', 'Compacto turbo ágil'],
    ['Fiesta ST', 2023, 'hatchback', 'Subcompacto deportivo'],
    ['RS200', 1985, 'hatchback', 'Leyenda rally Grupo B'],
    ['Sierra RS500 Cosworth', 1987, 'coupe', 'Homologación turismo'],
    ['Escort RS Cosworth', 1994, 'hatchback', 'Alerón cola ballena'],
    ['Capri 280', 1987, 'coupe', 'Coupé europeo clásico'],
    ['Explorer ST', 2024, 'suv', 'SUV familiar V6 biturbo'],
    ['Expedition Timberline', 2024, 'suv_boxy', 'SUV grande off-road'],
    ['Mustang Mach-E GT', 2024, 'suv', 'SUV eléctrica deportiva'],
    ['Thunderbird', 1957, 'cabrio', 'Clásico descapotable'],
    ['Crown Victoria', 2010, 'sedan', 'Sedán icónico americano'],
    ['Fusion Sport', 2019, 'sedan', 'Berlina V6 biturbo'],
  ],
  Dodge: [
    ['Challenger SRT Demon 170', 2023, 'coupe', 'Dragster de calle 1025 CV'],
    ['Challenger SRT Hellcat', 2022, 'coupe', 'Muscle V8 717 CV'],
    ['Charger Daytona EV', 2025, 'coupe', 'Muscle eléctrico AWD'],
    ['Charger SRT Hellcat Redeye', 2023, 'sedan', 'Berlina muscle 797 CV'],
    ['Charger R/T', 1969, 'coupe', 'Clásico cine americano'],
    ['Viper ACR', 2017, 'race', 'V10 8.4L récord circuito'],
    ['Viper GTS', 1996, 'coupe', 'V10 analógico azul'],
    ['Durango SRT Hellcat', 2024, 'suv', 'SUV 3 filas 710 CV'],
    ['Hornet R/T', 2024, 'suv', 'SUV híbrida enchufable'],
    ['Neon SRT-4', 2005, 'sedan', 'Compacto turbo culto'],
    ['Stealth R/T Twin Turbo', 1995, 'coupe', 'AWD japonés-americano'],
    ['Super Bee', 1970, 'coupe', 'Clásico Mopar'],
  ],
  Toyota: [
    ['GR Supra A90', 2024, 'coupe', 'Coupé turbo 6 cilindros'],
    ['Supra MK4 RZ (A80)', 1997, 'coupe', 'Leyenda 2JZ-GTE'],
    ['GR Yaris', 2024, 'hatchback', 'Homologación WRC AWD'],
    ['GR Corolla Morizo', 2024, 'hatchback', 'Compacto rally 3 cil.'],
    ['GR86', 2024, 'coupe', 'Bóxer ligero RWD'],
    ['AE86 Sprinter Trueno', 1986, 'coupe', 'Clásico del drift'],
    ['MR2 Turbo (SW20)', 1993, 'sport_coupe', 'Motor central japonés'],
    ['Celica GT-Four ST205', 1994, 'coupe', 'Icono rally AWD'],
    ['2000GT', 1967, 'coupe', 'Joya clásica japonesa'],
    ['Land Cruiser 300', 2024, 'suv_boxy', 'Indestructible 4x4'],
    ['Land Cruiser 250 Prado', 2025, 'suv_boxy', 'Todoterreno retro'],
    ['Land Cruiser FJ40', 1975, 'suv_boxy', 'Clásico expedición'],
    ['4Runner TRD Pro', 2025, 'suv_boxy', 'Off-road americana'],
    ['Hilux GR Sport', 2024, 'pickup', 'Pickup indestructible'],
    ['Tacoma TRD Pro', 2024, 'pickup', 'Pickup aventura'],
    ['Tundra TRD Pro', 2024, 'pickup', 'Pickup grande híbrida'],
    ['RAV4 Prime', 2024, 'suv', 'SUV híbrida enchufable'],
    ['Camry TRD', 2024, 'sedan', 'Sedán V6 confiable'],
    ['Corolla', 2024, 'sedan', 'Más vendido del mundo'],
    ['Prius Prime', 2024, 'hatchback', 'Híbrido aerodinámico'],
    ['Crown Sport', 2024, 'suv', 'Ejecutivo japonés'],
    ['Century SUV', 2024, 'suv_boxy', 'Ultra lujo japonés'],
    ['GR010 Hybrid', 2024, 'race', 'Campeón Le Mans'],
    ['Chaser Tourer V', 1998, 'sedan', 'Berlina drift 1JZ'],
  ],
  Nissan: [
    ['GT-R Nismo (R35)', 2024, 'coupe', 'Godzilla biturbo AWD'],
    ['Skyline GT-R (R34)', 1999, 'coupe', 'Leyenda RB26DETT'],
    ['Skyline GT-R (R33)', 1996, 'coupe', 'Coupé turbo japonés'],
    ['Skyline GT-R (R32)', 1990, 'coupe', 'El Godzilla original'],
    ['Nissan Z Nismo', 2024, 'coupe', 'V6 biturbo RWD'],
    ['370Z Nismo', 2020, 'coupe', 'V6 atmosférico'],
    ['350Z', 2006, 'coupe', 'Clásico drift moderno'],
    ['300ZX Twin Turbo (Z32)', 1994, 'coupe', 'Deportivo noventero'],
    ['Fairlady Z (240Z)', 1971, 'coupe', 'Clásico japonés'],
    ['Silvia S15 Spec-R', 2000, 'coupe', 'Reina del drift SR20DET'],
    ['180SX Type X', 1996, 'coupe', 'Faros retráctiles JDM'],
    ['Patrol Nismo', 2024, 'suv_boxy', 'SUV V8 desierto'],
    ['Frontier Pro-4X', 2024, 'pickup', 'Pickup media 4x4'],
    ['Titan Pro-4X', 2024, 'pickup', 'Pickup V8 americana'],
    ['Pathfinder Rock Creek', 2024, 'suv', 'SUV familiar AWD'],
    ['Sentra SR', 2024, 'sedan', 'Compacto urbano'],
    ['Ariya Nismo', 2025, 'suv', 'SUV eléctrica deportiva'],
    ['R390 GT1', 1998, 'mega_track', 'Homologación Le Mans'],
  ],
  Honda: [
    ['Civic Type R (FL5)', 2024, 'hatchback', 'FWD récord Nürburgring'],
    ['Civic Type R (EK9)', 1998, 'hatchback', 'Clásico VTEC 8400 RPM'],
    ['Civic Sedán Si', 2024, 'sedan', 'Compacto manual turbo'],
    ['NSX Type S', 2022, 'sport_coupe', 'Híbrido AWD motor central'],
    ['NSX-R (NA1)', 1992, 'sport_coupe', 'Desarrollado con Senna'],
    ['S2000 CR', 2008, 'cabrio', 'Roadster 9000 RPM'],
    ['Integra Type R (DC2)', 1999, 'coupe', 'Chasis legendario FWD'],
    ['Prelude Type SH', 2025, 'coupe', 'Regreso coupé híbrido'],
    ['CR-X SiR', 1991, 'hatchback', 'Pocket rocket VTEC'],
    ['Accord Touring', 2024, 'sedan', 'Berlina equilibrada'],
    ['CR-V Hybrid', 2024, 'suv', 'SUV familiar líder'],
    ['Pilot TrailSport', 2024, 'suv_boxy', 'SUV 3 filas aventura'],
    ['Ridgeline', 2024, 'pickup', 'Pickup cómoda AWD'],
    ['Honda e', 2023, 'hatchback', 'Eléctrico retro urbano'],
    ['Beat', 1992, 'cabrio', 'Kei car motor central'],
    ['S660', 2021, 'cabrio', 'Mini roadster japonés'],
  ],
  BMW: [
    ['M3 Competition (G80)', 2024, 'sedan', 'Berlina deportiva biturbo'],
    ['M3 CSL (E46)', 2003, 'coupe', 'Icónico 6 cil. atmosférico'],
    ['M3 Sport Evolution (E30)', 1990, 'coupe', 'Clásico DTM homologación'],
    ['M4 CSL', 2023, 'coupe', 'Coupé aligerado carbono'],
    ['M2 (G87)', 2024, 'coupe', 'Compacto RWD puro'],
    ['M5 (G90)', 2025, 'sedan', 'Berlina V8 híbrida 727 CV'],
    ['M5 CS (F90)', 2022, 'sedan', 'La mejor superberlina'],
    ['M8 Competition', 2024, 'coupe', 'Gran turismo V8'],
    ['M1', 1979, 'wedge_v12', 'Supercar BMW clásico'],
    ['i8', 2020, 'sport_coupe', 'Híbrido futurista puertas ala'],
    ['i7 M70', 2024, 'sedan', 'Lujo eléctrico ejecutivo'],
    ['i4 M50', 2024, 'sedan', 'Gran coupé eléctrico'],
    ['Z4 M40i', 2024, 'cabrio', 'Roadster 6 cilindros'],
    ['Z8', 2002, 'cabrio', 'Roadster V8 clásico'],
    ['X5 M Competition', 2024, 'suv', 'SUV V8 biturbo'],
    ['X6 M Competition', 2024, 'suv', 'SUV coupé deportivo'],
    ['XM Label Red', 2024, 'suv', 'SUV híbrida 748 CV'],
    ['2002 Turbo', 1974, 'coupe', 'Primer turbo europeo'],
  ],
  'Mercedes-Benz': [
    ['Clase S W223 S580', 2024, 'sedan', 'Referencia de lujo mundial'],
    ['Clase E', 2024, 'sedan', 'Berlina ejecutiva'],
    ['Clase C', 2024, 'sedan', 'Sedán compacto premium'],
    ['Clase G 580 EQ', 2025, 'suv_boxy', 'Todoterreno eléctrico'],
    ['300SL Gullwing', 1955, 'coupe', 'Icono alas de gaviota'],
    ['SLS AMG', 2012, 'coupe', 'V8 atmosférico alas gaviota'],
    ['SLR McLaren', 2006, 'sport_coupe', 'V8 compresor legendario'],
    ['190E 2.5-16 Evo II', 1990, 'sedan', 'Clásico DTM alerón alto'],
    ['EQS 580', 2024, 'sedan', 'Aerodinámica eléctrica'],
    ['GLE 450', 2024, 'suv', 'SUV ejecutiva'],
    ['GLS 580', 2024, 'suv_boxy', 'SUV lujo 7 plazas'],
    ['CLK GTR', 1998, 'mega_track', 'Hipercar homologación GT1'],
    ['600 Pullman', 1966, 'sedan', 'Limusina histórica'],
    ['Unimog U5023', 2024, 'pickup', 'Camión todoterreno extremo'],
  ],
  'Mercedes-AMG': [
    ['AMG ONE', 2023, 'mega_track', 'Motor real de Fórmula 1'],
    ['AMG GT 63 PRO', 2025, 'gt_rear', 'Coupé V8 circuito'],
    ['AMG GT Black Series', 2021, 'race', 'V8 plano alerón doble'],
    ['G 63', 2024, 'suv_boxy', 'Icono cuadrado V8 biturbo'],
    ['SL 63', 2024, 'cabrio', 'Roadster V8 clásico'],
    ['C 63 S E Performance', 2024, 'sedan', 'Híbrido F1 compacto'],
    ['E 63 S Final Edition', 2023, 'sedan', 'Berlina V8 biturbo'],
    ['A 45 S', 2024, 'hatchback', 'Hot hatch 421 CV'],
    ['CLA 45 S', 2024, 'sedan', 'Coupé 4 puertas turbo'],
  ],
  Audi: [
    ['R8 V10 Performance', 2023, 'italian_mid', 'Motor central atmosférico'],
    ['RS6 Avant GT', 2025, 'hatchback', 'Familiar V8 biturbo'],
    ['RS7 Performance', 2024, 'sedan', 'Fastback ejecutiva V8'],
    ['RS3 Sportback', 2024, 'hatchback', '5 cilindros turbo único'],
    ['RS4 Avant', 2024, 'hatchback', 'Familiar deportiva V6'],
    ['RS5 Competition', 2024, 'coupe', 'Coupé Quattro'],
    ['RS Q8 Performance', 2025, 'suv', 'SUV récord Nürburgring'],
    ['RS e-tron GT', 2025, 'sedan', 'Gran turismo eléctrico'],
    ['TT RS Iconic', 2023, 'coupe', 'Coupé compacto 5 cil.'],
    ['Sport Quattro S1', 1985, 'coupe', 'Leyenda rally Grupo B'],
    ['S8', 2024, 'sedan', 'Berlina de lujo rápida'],
    ['Q7', 2024, 'suv', 'SUV familiar Quattro'],
  ],
  Volkswagen: [
    ['Golf R (Mk8.5)', 2025, 'hatchback', 'Hot hatch AWD 333 CV'],
    ['Golf GTI Clubsport', 2024, 'hatchback', 'Icono compacto turbo'],
    ['Golf R32 (Mk4)', 2003, 'hatchback', 'VR6 sonido inolvidable'],
    ['Scirocco R', 2016, 'hatchback', 'Coupé compacto europeo'],
    ['Beetle Clásico', 1967, 'hatchback', 'Icono mundial'],
    ['Touareg R', 2024, 'suv', 'SUV híbrida AWD'],
    ['Amarok V6', 2024, 'pickup', 'Pickup trabajo y ocio'],
    ['ID. Buzz GTX', 2025, 'suv_boxy', 'Furgoneta retro eléctrica'],
    ['Arteon R', 2024, 'sedan', 'Fastback elegante'],
    ['Passat W8', 2003, 'sedan', 'Berlina rara 8 cilindros'],
    ['Corrado VR6', 1994, 'coupe', 'Clásico alemán 90s'],
    ['Phaeton W12', 2006, 'sedan', 'Lujo secreto 12 cil.'],
  ],
  McLaren: [
    ['W1', 2025, 'mega_track', 'Sucesor híbrido del P1'],
    ['P1', 2016, 'sport_coupe', 'Santísima trinidad híbrida'],
    ['F1', 1994, 'mega_track', 'Leyenda V12 asiento central'],
    ['Senna', 2019, 'race', 'Aerodinámica pura pista'],
    ['Senna GTR', 2020, 'race', 'Solo circuito extremo'],
    ['Speedtail', 2021, 'mega_track', 'Cola larga 403 km/h'],
    ['750S', 2024, 'sport_coupe', 'Supercar ligero V8'],
    ['765LT Spider', 2023, 'cabrio', 'Longtail descapotable'],
    ['720S', 2019, 'sport_coupe', 'Referencia V8 biturbo'],
    ['675LT', 2016, 'sport_coupe', 'Longtail analógico'],
    ['Artura Spider', 2025, 'cabrio', 'Híbrido V6 carbono'],
    ['GTS', 2024, 'coupe', 'Gran turismo ligero'],
    ['Elva', 2021, 'cabrio', 'Speedster sin techo'],
    ['Solus GT', 2023, 'race', 'Monoplaza V10 pista'],
  ],
  Koenigsegg: [
    ['Jesko Absolut', 2023, 'mega_track', 'Baja resistencia 500+ km/h'],
    ['Jesko Attack', 2023, 'race', 'Alta carga pista'],
    ['Gemera', 2025, 'sport_coupe', 'Mega-GT 4 plazas híbrido'],
    ['CC850', 2024, 'sport_coupe', 'Manual/auto revolucionario'],
    ['Regera', 2019, 'mega_track', 'Sin caja tradicional'],
    ['Agera RS', 2018, 'mega_track', 'Récord velocidad 447 km/h'],
    ['One:1', 2015, 'mega_track', '1 MW por tonelada'],
    ['CCXR Trevita', 2010, 'mega_track', 'Carbono blanco diamante'],
    ['CC8S', 2002, 'sport_coupe', 'Primer Koenigsegg'],
  ],
  Pagani: [
    ['Utopia', 2023, 'mega_track', 'V12 biturbo manual'],
    ['Utopia Roadster', 2025, 'cabrio', 'Descapotable artesanal'],
    ['Huayra R Evo', 2024, 'race', 'V12 atmosférico pista'],
    ['Huayra Codalunga', 2022, 'mega_track', 'Cola larga exclusiva'],
    ['Huayra BC', 2017, 'mega_track', 'Carbono-titanio'],
    ['Zonda Cinque', 2009, 'mega_track', 'Solo 5 unidades'],
    ['Zonda R', 2010, 'race', 'Bestia circuito V12'],
    ['Zonda F', 2006, 'mega_track', 'Clásico moderno italiano'],
    ['Imola', 2020, 'mega_track', 'Pista homologada calle'],
  ],
  'Aston Martin': [
    ['Valkyrie', 2023, 'wedge_v12', 'V12 efecto suelo F1'],
    ['Valkyrie AMR Pro', 2023, 'race', 'Solo circuito extremo'],
    ['Valour', 2024, 'coupe', 'V12 manual aniversario'],
    ['Valhalla', 2025, 'italian_mid', 'Motor central V8 híbrido'],
    ['Vantage', 2024, 'coupe', 'GT británico biturbo'],
    ['DB12', 2024, 'coupe', 'Super tourer V8'],
    ['DBS 770 Ultimate', 2023, 'coupe', 'Último gran V12 DBS'],
    ['DB5', 1964, 'coupe', 'Clásico icono británico'],
    ['DBX 707', 2024, 'suv', 'SUV lujo 707 CV'],
    ['Victor', 2020, 'coupe', 'Pieza única V12 manual'],
    ['One-77', 2011, 'coupe', 'Exclusivo V12 7.3L'],
  ],
  'Rolls-Royce': [
    ['Phantom VIII', 2024, 'sedan', 'Cumbre del lujo mundial'],
    ['Cullinan Series II', 2025, 'suv_boxy', 'SUV ultra lujo V12'],
    ['Spectre', 2024, 'coupe', 'Coupé 100% eléctrico'],
    ['Ghost Extended', 2024, 'sedan', 'Elegancia silenciosa V12'],
    ['Wraith Black Badge', 2023, 'coupe', 'Fastback V12 oscura'],
    ['Dawn', 2023, 'cabrio', 'Descapotable lujo'],
    ['Boat Tail', 2022, 'cabrio', 'Coachbuild artesanal'],
    ['Silver Cloud III', 1963, 'sedan', 'Clásico real británico'],
  ],
  Bentley: [
    ['Continental GT Speed', 2025, 'coupe', 'Gran turismo V8 híbrido'],
    ['Flying Spur', 2024, 'sedan', 'Berlina de lujo 782 CV'],
    ['Bentayga EWB', 2024, 'suv', 'SUV ejecutiva larga'],
    ['Batur', 2024, 'coupe', 'Despedida del motor W12'],
    ['Bacalar', 2021, 'cabrio', 'Barchetta Mulliner'],
    ['Mulsanne Speed', 2020, 'sedan', 'Buque insignia clásico'],
    ['Turbo R', 1991, 'sedan', 'Clásico ejecutivo británico'],
  ],
  Tesla: [
    ['Model S Plaid', 2024, 'sedan', 'Tri-motor 1020 CV'],
    ['Model 3 Performance', 2024, 'sedan', 'Berlina eléctrica ágil'],
    ['Model X Plaid', 2024, 'suv', 'SUV puertas ala halcón'],
    ['Model Y Performance', 2024, 'suv', 'SUV eléctrica global'],
    ['Cybertruck Cyberbeast', 2024, 'pickup', 'Acero inoxidable angular'],
    ['Roadster (2010)', 2010, 'cabrio', 'Primer Tesla histórico'],
  ],
  Subaru: [
    ['WRX STI S209', 2019, 'sedan', 'Rally bóxer turbo AWD'],
    ['Impreza 22B STI', 1998, 'coupe', 'Leyenda rally azul'],
    ['BRZ tS', 2024, 'coupe', 'Coupé ligero RWD'],
    ['WRX TR', 2024, 'sedan', 'Sedán turbo AWD'],
    ['Forester Wilderness', 2024, 'suv_boxy', 'SUV aventura AWD'],
    ['Outback Wilderness', 2024, 'suv', 'Familiar todoterreno'],
  ],
  Mazda: [
    ['MX-5 Miata (ND3)', 2024, 'cabrio', 'Roadster ligero puro'],
    ['RX-7 Spirit R (FD3S)', 2002, 'coupe', 'Rotativo biturbo icónico'],
    ['RX-7 FC Turbo II', 1989, 'coupe', 'Clásico rotativo ochentero'],
    ['RX-8 Spirit R', 2012, 'coupe', 'Rotativo puertas suicidas'],
    ['Mazda3 Turbo AWD', 2024, 'hatchback', 'Compacto elegante'],
    ['CX-50 Meridian', 2024, 'suv', 'SUV aventura'],
    ['787B', 1991, 'race', 'Rotativo ganador Le Mans'],
  ],
  Mitsubishi: [
    ['Lancer Evolution X', 2015, 'sedan', 'Último Evo turbo AWD'],
    ['Lancer Evolution VI TME', 2000, 'sedan', 'Edición Tommi Mäkinen'],
    ['3000GT VR-4', 1998, 'coupe', 'Biturbo AWD tecnológico'],
    ['Eclipse GSX', 1999, 'coupe', 'Icono tuning noventero'],
    ['Pajero Evolution', 1998, 'suv_boxy', 'Homologación Dakar'],
    ['L200 Triton', 2024, 'pickup', 'Pickup trabajo 4x4'],
  ],
  Suzuki: [
    ['Jimny Sierra', 2024, 'suv_boxy', 'Mini 4x4 indestructible'],
    ['Swift Sport', 2024, 'hatchback', 'Compacto ligero ágil'],
    ['Escudo Pikes Peak', 1996, 'race', 'Leyenda subida montaña'],
    ['Cappuccino', 1994, 'cabrio', 'Kei roadster turbo'],
  ],
  Jeep: [
    ['Wrangler Rubicon 392', 2024, 'suv_boxy', '4x4 extremo V8 HEMI'],
    ['Gladiator Mojave', 2024, 'pickup', 'Pickup desierto 4x4'],
    ['Grand Cherokee Trackhawk', 2021, 'suv', 'SUV Hellcat 707 CV'],
    ['Wagoneer S', 2025, 'suv', 'SUV eléctrica 600 CV'],
    ['Cherokee XJ', 1998, 'suv_boxy', 'Clásico indestructible'],
  ],
  'Land Rover': [
    ['Defender 110 Octa', 2025, 'suv_boxy', '4x4 V8 635 CV'],
    ['Defender 90 V8', 2024, 'suv_boxy', 'Corto clásico moderno'],
    ['Discovery', 2024, 'suv_boxy', 'SUV familiar aventura'],
    ['Series I', 1948, 'suv_boxy', 'Origen británico 4x4'],
  ],
  'Range Rover': [
    ['SV Autobiography', 2024, 'suv_boxy', 'Lujo británico supremo'],
    ['Sport SV', 2024, 'suv', 'SUV V8 biturbo'],
    ['Velar', 2024, 'suv', 'Diseño minimalista'],
  ],
  Maserati: [
    ['MC20 Cielo', 2024, 'cabrio', 'Motor central Nettuno V6'],
    ['MC20', 2023, 'italian_mid', 'Supercar italiano carbono'],
    ['GranTurismo Trofeo', 2024, 'coupe', 'GT italiano elegante'],
    ['Quattroporte Trofeo', 2023, 'sedan', 'Berlina V8 biturbo'],
    ['Grecale Trofeo', 2024, 'suv', 'SUV deportiva italiana'],
    ['MC12', 2005, 'mega_track', 'Hipercar V12 carreras'],
  ],
  'Alfa Romeo': [
    ['33 Stradale', 2024, 'italian_mid', 'Obra maestra moderna'],
    ['Giulia Quadrifoglio', 2024, 'sedan', 'Berlina V6 biturbo RWD'],
    ['Giulia GTA', 2021, 'sedan', 'Aligerada de circuito'],
    ['Stelvio Quadrifoglio', 2024, 'suv', 'SUV italiana ágil'],
    ['4C Spider', 2019, 'cabrio', 'Monocasco carbono ligero'],
    ['8C Competizione', 2008, 'coupe', 'Escultura V8 italiana'],
    ['GTV6', 1984, 'coupe', 'Clásico transaxle V6'],
  ],
  Fiat: [
    ['500e', 2024, 'hatchback', 'Urbano eléctrico italiano'],
    ['Panda 4x4', 2023, 'hatchback', 'Pequeño todoterreno'],
    ['Uno Turbo i.e.', 1990, 'hatchback', 'Clásico pocket rocket'],
    ['Barchetta', 1998, 'cabrio', 'Roadster italiano ligero'],
    ['124 Spider', 2019, 'cabrio', 'Descapotable retro'],
  ],
  Abarth: [
    ['695 Competizione', 2024, 'hatchback', 'Urbano radical turbo'],
    ['500e Scorpionissima', 2024, 'hatchback', 'Eléctrico deportivo'],
    ['124 Rally', 2018, 'cabrio', 'Tracción trasera rally'],
  ],
  Lancia: [
    ['Delta HF Integrale Evo II', 1993, 'hatchback', 'Rey histórico de rally'],
    ['Stratos HF', 1974, 'wedge_v12', 'Cuña mítica de rally'],
    ['037 Stradale', 1983, 'sport_coupe', 'Último RWD campeón rally'],
  ],
  Renault: [
    ['5 E-Tech', 2025, 'hatchback', 'Regreso eléctrico retro'],
    ['Mégane RS Ultime', 2023, 'hatchback', 'Hot hatch francés'],
    ['Clio V6 Phase 2', 2004, 'hatchback', 'V6 central salvaje'],
    ['5 Turbo 2', 1984, 'hatchback', 'Homologación Grupo B'],
    ['R.S.01', 2016, 'race', 'Prototipo circuito V6'],
  ],
  Alpine: [
    ['A110 R Ultime', 2025, 'sport_coupe', 'Coupé ultraligero carbono'],
    ['A110 1600S', 1971, 'coupe', 'Clásico rally Montecarlo'],
    ['A290 GTS', 2025, 'hatchback', 'Hot hatch eléctrico'],
  ],
  Peugeot: [
    ['205 T16', 1985, 'hatchback', 'Leyenda Grupo B'],
    ['205 GTI 1.9', 1990, 'hatchback', 'Clásico hot hatch'],
    ['308 GTi', 2021, 'hatchback', 'Compacto turbo ágil'],
    ['408 GT', 2024, 'sedan', 'Fastback moderna'],
    ['9X8', 2024, 'race', 'Prototipo Le Mans'],
  ],
  Citroën: [
    ['DS 21', 1968, 'sedan', 'Suspensión hidroneumática'],
    ['SM', 1972, 'coupe', 'GT motor Maserati'],
    ['2CV', 1960, 'hatchback', 'Icono popular francés'],
    ['ZX Rallye-Raid', 1994, 'suv', 'Múltiple ganador Dakar'],
  ],
  Cupra: [
    ['Formentor VZ5', 2024, 'suv', 'SUV 5 cilindros turbo'],
    ['Leon VZ', 2024, 'hatchback', 'Compacto deportivo'],
    ['Born VZ', 2025, 'hatchback', 'Eléctrico deportivo'],
  ],
  SEAT: [
    ['León Cupra R', 2019, 'hatchback', 'Compacto español rápido'],
    ['Ibiza FR', 2024, 'hatchback', 'Urbano juvenil'],
    ['Ateca FR', 2024, 'suv', 'SUV compacta'],
  ],
  Škoda: [
    ['Octavia RS', 2024, 'sedan', 'Berlina práctica turbo'],
    ['Enyaq Coupe RS', 2024, 'suv', 'SUV coupé eléctrica'],
    ['Superb', 2024, 'sedan', 'Buque insignia checo'],
  ],
  Opel: [
    ['Manta 400', 1983, 'coupe', 'Clásico rally europeo'],
    ['Astra GSe', 2024, 'hatchback', 'Híbrido deportivo'],
    ['GT', 1970, 'coupe', 'Mini Corvette europeo'],
  ],
  Volvo: [
    ['V60 Polestar Engineered', 2024, 'hatchback', 'Familiar sueca híbrida'],
    ['S90 Recharge', 2024, 'sedan', 'Seguridad nórdica'],
    ['XC90', 2025, 'suv_boxy', 'SUV lujo escandinavo'],
    ['EX30 Twin Motor', 2024, 'suv', 'SUV eléctrica rápida'],
    ['850 T-5R', 1995, 'hatchback', 'Ladrillo volador turbo'],
    ['P1800', 1966, 'coupe', 'Clásico atemporal sueco'],
  ],
  Polestar: [
    ['Polestar 1', 2021, 'coupe', 'GT híbrido carbono'],
    ['Polestar 2 BST', 2024, 'sedan', 'Berlina EV de pista'],
    ['Polestar 3', 2024, 'suv', 'SUV eléctrica nórdica'],
    ['Polestar 4', 2025, 'suv', 'SUV coupé sin luneta'],
  ],
  Saab: [
    ['900 Turbo SPG', 1989, 'hatchback', 'Clásico turbo sueco'],
    ['9-3 Viggen', 2000, 'coupe', 'Turbo potente FWD'],
  ],
  Jaguar: [
    ['E-Type Series 1', 1963, 'coupe', 'El auto más bello'],
    ['XJ220', 1993, 'mega_track', 'Hipercar V6 biturbo'],
    ['F-Type R75', 2024, 'coupe', 'Despedida V8 británico'],
    ['F-Pace SVR', 2024, 'suv', 'SUV V8 sobrealimentada'],
    ['XKR-S', 2013, 'coupe', 'GT felino V8'],
  ],
  Lotus: [
    ['Emira V6', 2024, 'sport_coupe', 'Último Lotus gasolina'],
    ['Evija', 2024, 'mega_track', 'Hipercar EV 2000 CV'],
    ['Elise S2', 2005, 'cabrio', 'Pureza ultraligera'],
    ['Exige Cup 430', 2019, 'sport_coupe', 'Bala de circuito'],
    ['Esprit V8', 2000, 'wedge_v12', 'Clásico en cuña inglés'],
    ['Eletre R', 2024, 'suv', 'Hiper-SUV eléctrica'],
  ],
  Mini: [
    ['Cooper JCW', 2025, 'hatchback', 'Go-kart urbano moderno'],
    ['Cooper S Clásico', 1965, 'hatchback', 'Ganador Montecarlo'],
  ],
  Lexus: [
    ['LFA', 2012, 'sport_coupe', 'V10 sonido sinfónico'],
    ['LC 500', 2024, 'coupe', 'GT V8 atmosférico'],
    ['IS 500 F Sport', 2024, 'sedan', 'Sedán V8 japonés'],
    ['RC F Track Edition', 2024, 'coupe', 'Coupé V8 carbono'],
    ['GX 550 Overtrail', 2024, 'suv_boxy', 'Todoterreno lujo'],
  ],
  Acura: [
    ['NSX Type S', 2022, 'sport_coupe', 'Supercar híbrido'],
    ['Integra Type S', 2024, 'hatchback', 'Manual turbo 320 CV'],
    ['TLX Type S', 2024, 'sedan', 'Berlina V6 turbo AWD'],
  ],
  Infiniti: [
    ['Q60 Red Sport 400', 2022, 'coupe', 'Coupé V6 biturbo'],
    ['Q50 Red Sport', 2024, 'sedan', 'Berlina turbo 400 CV'],
    ['FX50 S', 2012, 'suv', 'SUV V8 deportiva'],
  ],
  Hyundai: [
    ['Ioniq 5 N', 2024, 'hatchback', 'Eléctrico divertido 650 CV'],
    ['Elantra N', 2024, 'sedan', 'Compacto circuito'],
    ['N Vision 74', 2024, 'coupe', 'Concepto retro hidrógeno'],
    ['Santa Fe', 2024, 'suv_boxy', 'SUV familiar cuadrada'],
    ['Palisade', 2024, 'suv', 'SUV 3 filas lujo'],
  ],
  Kia: [
    ['EV6 GT', 2024, 'suv', 'Crossover EV 585 CV'],
    ['Stinger GT', 2023, 'sedan', 'Gran turismo V6 biturbo'],
    ['EV9 GT-Line', 2024, 'suv_boxy', 'SUV eléctrica 3 filas'],
    ['Telluride', 2024, 'suv_boxy', 'SUV familiar líder'],
  ],
  Genesis: [
    ['G70 3.3T', 2024, 'sedan', 'Berlina deportiva RWD'],
    ['G90', 2024, 'sedan', 'Buque insignia coreano'],
    ['GV80 Coupé', 2025, 'suv', 'SUV coupé de lujo'],
  ],
  Cadillac: [
    ['CT5-V Blackwing', 2024, 'sedan', 'Berlina V8 manual'],
    ['CT4-V Blackwing', 2024, 'sedan', 'Compacta de pista'],
    ['Escalade-V', 2024, 'suv_boxy', 'SUV gigante 682 CV'],
    ['Celestiq', 2025, 'sedan', 'Lujo eléctrico artesanal'],
    ['Eldorado Biarritz', 1959, 'cabrio', 'Aletas cromadas icónicas'],
  ],
  GMC: [
    ['Hummer EV Pickup', 2024, 'pickup', 'Gigante eléctrico 1000 CV'],
    ['Sierra 1500 AT4X', 2024, 'pickup', 'Pickup lujo 4x4'],
    ['Yukon Denali', 2024, 'suv_boxy', 'SUV americana de lujo'],
  ],
  RAM: [
    ['1500 TRX', 2024, 'pickup', 'Pickup V8 702 CV'],
    ['1500 RHO', 2025, 'pickup', 'Off-road biturbo'],
    ['2500 Power Wagon', 2024, 'pickup', 'Trabajo extremo 4x4'],
  ],
  Pontiac: [
    ['Firebird Trans Am', 1977, 'coupe', 'Icono del águila dorada'],
    ['GTO Judge', 1969, 'coupe', 'Padre de los muscle cars'],
    ['G8 GXP', 2009, 'sedan', 'Berlina V8 LS3'],
  ],
  Chrysler: [
    ['300C HEMI', 2023, 'sedan', 'Berlina americana V8'],
    ['Viper (concepto)', 1991, 'cabrio', 'Base del deportivo V10'],
    ['ME Four-Twelve', 2004, 'mega_track', 'Hipercar V12 quad-turbo'],
  ],
  Buick: [
    ['GNX Grand National', 1987, 'coupe', 'V6 turbo leyenda negra'],
    ['Riviera Boattail', 1971, 'coupe', 'Diseño cola náutica'],
  ],
  Lincoln: [
    ['Continental 1961', 1961, 'sedan', 'Puertas suicidas clásicas'],
    ['Navigator Black Label', 2025, 'suv_boxy', 'SUV lujo americana'],
  ],
  Rivian: [
    ['R1T Quad-Motor', 2024, 'pickup', 'Pickup eléctrica aventura'],
    ['R1S', 2024, 'suv_boxy', 'SUV eléctrica 7 plazas'],
    ['R3X', 2026, 'hatchback', 'Compacta rally EV'],
  ],
  Lucid: [
    ['Air Sapphire', 2024, 'sedan', 'Berlina EV 1234 CV'],
    ['Gravity', 2025, 'suv', 'SUV eléctrica 7 plazas'],
  ],
  Rimac: [
    ['Nevera R', 2025, 'sport_coupe', 'Hipercar EV 2107 CV'],
    ['Nevera', 2023, 'sport_coupe', 'Récords de aceleración EV'],
    ['Concept One', 2016, 'sport_coupe', 'Primer hipercar EV croata'],
  ],
  Hennessey: [
    ['Venom F5', 2023, 'mega_track', 'V8 1817 CV rumbo 500 km/h'],
    ['Venom F5 Roadster', 2024, 'cabrio', 'Descapotable extremo'],
    ['Venom GT', 2014, 'sport_coupe', 'Chasis Lotus V8 biturbo'],
  ],
  'SSC North America': [
    ['Tuatara', 2022, 'mega_track', 'Hipercar V8 aerodinámico'],
    ['Ultimate Aero TT', 2007, 'sport_coupe', 'Ex-récord mundial'],
  ],
  Zenvo: [
    ['Aurora Tur', 2025, 'mega_track', 'V12 quad-turbo híbrido'],
    ['TSR-S', 2020, 'race', 'Alerón trasero inclinable'],
  ],
  'Gordon Murray Automotive': [
    ['T.50', 2024, 'mega_track', 'V12 12.100 RPM ventilador'],
    ['T.33', 2025, 'sport_coupe', 'GT analógico ultraligero'],
  ],
  Czinger: [
    ['21C V Max', 2024, 'mega_track', 'Chasis impreso en 3D'],
  ],
  'De Tomaso': [
    ['P72', 2024, 'sport_coupe', 'Escultura retro V8 manual'],
    ['Pantera GT5', 1984, 'wedge_v12', 'Diseño italiano motor Ford'],
  ],
  Spyker: [
    ['C8 Aileron', 2011, 'sport_coupe', 'Artesanía aviación'],
  ],
  'Apollo Automobil': [
    ['Intensa Emozione', 2020, 'race', 'V12 atmosférico radical'],
  ],
  'Automobili Pininfarina': [
    ['Battista', 2023, 'sport_coupe', 'Hipercar EV 1900 CV'],
    ['B95', 2024, 'cabrio', 'Barchetta eléctrica'],
  ],
  'W Motors': [
    ['Lykan HyperSport', 2014, 'wedge_v12', 'Faros con diamantes'],
    ['Fenyr SuperSport', 2019, 'wedge_v12', 'Evolución extrema'],
  ],
  Caterham: [
    ['Seven 620R', 2023, 'cabrio', 'Pluma de circuito puro'],
  ],
  Morgan: [
    ['Super 3', 2024, 'cabrio', 'Tres ruedas clásico moderno'],
    ['Plus Six', 2024, 'cabrio', 'Chasis madera y turbo'],
  ],
  TVR: [
    ['Sagaris', 2005, 'coupe', 'Bruto británico analógico'],
    ['Griffith', 2023, 'coupe', 'V8 Cosworth manual'],
  ],
  Ariel: [
    ['Atom 4R', 2024, 'race', 'Exoesqueleto pista'],
    ['Nomad 2', 2025, 'suv_boxy', 'Buggy rally extremo'],
  ],
  BAC: [
    ['Mono R', 2023, 'race', 'Monoplaza legal calle'],
  ],
  Donkervoort: [
    ['F22', 2023, 'cabrio', '500 CV para 750 kg'],
  ],
  DeLorean: [
    ['DMC-12', 1981, 'wedge_v12', 'Acero inoxidable ala gaviota'],
  ],
  Saleen: [
    ['S7 Twin Turbo', 2005, 'mega_track', 'Supercar americano puro'],
  ],
  BYD: [
    ['YangWang U9', 2024, 'sport_coupe', 'Supercar eléctrico que salta'],
    ['YangWang U8', 2024, 'suv_boxy', 'SUV anfibia 1200 CV'],
    ['Seal', 2024, 'sedan', 'Berlina eléctrica rápida'],
    ['Han EV', 2024, 'sedan', 'Ejecutivo eléctrico'],
    ['Tang', 2024, 'suv', 'SUV eléctrica 7 plazas'],
    ['Shark', 2024, 'pickup', 'Pickup híbrida enchufable'],
    ['Dolphin', 2024, 'hatchback', 'Urbano eléctrico'],
  ],
  NIO: [
    ['EP9', 2017, 'race', 'Récord eléctrico Nürburgring'],
    ['ET7', 2024, 'sedan', 'Berlina batería intercambiable'],
    ['ES8', 2024, 'suv', 'SUV eléctrica lujo'],
  ],
  XPeng: [
    ['P7i', 2024, 'sedan', 'Berlina EV aerodinámica'],
    ['G9', 2024, 'suv', 'SUV carga ultrarrápida'],
  ],
  'Xiaomi Auto': [
    ['SU7 Ultra', 2025, 'sedan', 'Tri-motor 1548 CV'],
    ['SU7 Max', 2024, 'sedan', 'Berlina EV aerodinámica'],
  ],
  Zeekr: [
    ['001 FR', 2024, 'hatchback', 'Shooting brake 1265 CV'],
    ['007', 2024, 'sedan', 'Berlina 800V'],
  ],
  MG: [
    ['Cyberster', 2024, 'cabrio', 'Roadster EV puertas tijera'],
    ['MG4 XPower', 2024, 'hatchback', 'Hot hatch eléctrico AWD'],
  ],
  Holden: [
    ['HSV GTSR W1', 2017, 'sedan', 'Berlina australiana V8'],
    ['Ute Maloo', 2016, 'pickup', 'Pickup deportiva V8'],
  ],
  'Ineos Automotive': [
    ['Grenadier', 2024, 'suv_boxy', 'Todoterreno mecánico puro'],
  ],
  Dacia: [
    ['Duster 4x4', 2024, 'suv_boxy', 'SUV accesible robusta'],
    ['Sandero Stepway', 2024, 'hatchback', 'Urbano económico'],
  ],
  Isuzu: [
    ['D-Max Arctic Trucks', 2024, 'pickup', 'Pickup expedición'],
    ['Trooper', 1998, 'suv_boxy', '4x4 clásico'],
  ],
  Daihatsu: [
    ['Copen GR Sport', 2024, 'cabrio', 'Mini roadster japonés'],
    ['Rocky', 2024, 'suv', 'SUV compacta'],
  ],
};

// ── REAL, DISTINCT MOTORCYCLE MODELS BY BRAND (NO REPEATS, NO FILLER) ──
const REAL_MOTO_MODELS: Record<string, RealSpec[]> = {
  Ducati: [
    ['Panigale V4 R', 2024, 'moto_superbike', 'Superbike MotoGP winglets'],
    ['Panigale V4 S', 2025, 'moto_superbike', 'Basculante simétrico nuevo'],
    ['Panigale V2', 2024, 'moto_superbike', 'Bicilíndrica ágil pista'],
    ['Desmosedici RR', 2008, 'moto_superbike', 'MotoGP de calle V4'],
    ['916 SPS', 1997, 'moto_superbike', 'La moto más icónica'],
    ['1098 R', 2008, 'moto_superbike', 'Clásica bicilíndrica'],
    ['Streetfighter V4 S', 2024, 'moto_adventure', 'Naked 208 CV'],
    ['Multistrada V4 Pikes Peak', 2024, 'moto_adventure', 'Trail deportiva'],
    ['DesertX Rally', 2024, 'moto_adventure', 'Enduro raid profesional'],
    ['Diavel V4', 2024, 'moto_cruiser', 'Muscle cruiser italiana'],
    ['XDiavel Nera', 2023, 'moto_cruiser', 'Cruiser diseño italiano'],
    ['Monster SP', 2024, 'moto_adventure', 'Naked ligera'],
    ['Hypermotard 950 SP', 2024, 'moto_adventure', 'Supermoto radical'],
    ['Scrambler Icon', 2024, 'moto_cruiser', 'Clásica moderna'],
  ],
  Yamaha: [
    ['YZF-R1M', 2024, 'moto_superbike', 'Superbike crossplane carbono'],
    ['YZF-R1 (1998)', 1998, 'moto_superbike', 'Revolución liter bike'],
    ['YZF-R9', 2025, 'moto_superbike', 'Tricilíndrica deportiva'],
    ['YZF-R6 Race', 2024, 'moto_superbike', 'Supersport 600 cc'],
    ['YZF-R7', 2024, 'moto_superbike', 'Bicilíndrica divertida'],
    ['MT-10 SP', 2024, 'moto_adventure', 'Hyper naked CP4'],
    ['MT-09 SP', 2024, 'moto_adventure', 'Tricilíndrica ágil'],
    ['MT-07', 2024, 'moto_adventure', 'Best-seller bicilíndrica'],
    ['Ténéré 700 Extreme', 2024, 'moto_adventure', 'Rally raid pura'],
    ['Tracer 9 GT+', 2024, 'moto_adventure', 'Sport touring radar'],
    ['XSR900 GP', 2024, 'moto_superbike', 'Homenaje 500cc años 80'],
    ['VMAX 1700', 2020, 'moto_cruiser', 'Power cruiser V4 200 CV'],
    ['TMAX Tech MAX', 2024, 'moto_cruiser', 'Maxiscooter deportivo'],
  ],
  Kawasaki: [
    ['Ninja H2R', 2024, 'moto_superbike', 'Compresor 310 CV pista'],
    ['Ninja H2 Carbon', 2024, 'moto_superbike', 'Hipermoto calle turbo'],
    ['Ninja ZX-10RR', 2024, 'moto_superbike', 'WSBK homologada'],
    ['Ninja ZX-6R', 2024, 'moto_superbike', 'Supersport 636 cc'],
    ['Ninja ZX-4RR', 2024, 'moto_superbike', '4 cilindros 16.000 RPM'],
    ['Z H2 SE', 2024, 'moto_adventure', 'Hypernaked compresor'],
    ['Z900', 2024, 'moto_adventure', 'Naked 4 cilindros'],
    ['Z1000', 2020, 'moto_adventure', 'Streetfighter agresiva'],
    ['Vulcan S', 2024, 'moto_cruiser', 'Cruiser urbana'],
    ['KLR650 Adventure', 2024, 'moto_adventure', 'Trail indestructible'],
    ['W800 Café', 2024, 'moto_cruiser', 'Clásica japonesa'],
    ['GPZ900R', 1984, 'moto_superbike', 'La primera Ninja'],
  ],
  Honda: [
    ['CBR1000RR-R Fireblade SP', 2024, 'moto_superbike', 'Superbike HRC MotoGP'],
    ['CBR900RR (1992)', 1992, 'moto_superbike', 'Fireblade original'],
    ['CBR600RR', 2024, 'moto_superbike', 'Supersport 4 cil.'],
    ['RC213V-S', 2016, 'moto_superbike', 'MotoGP artesanal calle'],
    ['NR750', 1992, 'moto_superbike', 'Pistones ovales V4'],
    ['CB1000R Black Edition', 2024, 'moto_adventure', 'Neo Sports Café'],
    ['CB750 Hornet', 2024, 'moto_adventure', 'Naked ágil'],
    ['Africa Twin 1100 Adventure', 2024, 'moto_adventure', 'Trail espíritu Dakar'],
    ['Transalp 750', 2024, 'moto_adventure', 'Aventura media'],
    ['Gold Wing Tour DCT', 2024, 'moto_cruiser', 'Touring 6 cilindros'],
    ['Rebel 1100', 2024, 'moto_cruiser', 'Bobber moderna DCT'],
    ['X-ADV 750', 2024, 'moto_adventure', 'Scooter aventura'],
  ],
  Suzuki: [
    ['Hayabusa GSX-1300R', 2024, 'moto_superbike', 'Hiperdeportiva 300+ km/h'],
    ['GSX-R1000R', 2024, 'moto_superbike', 'Gixxer circuito'],
    ['GSX-R750', 2024, 'moto_superbike', 'Equilibrio perfecto'],
    ['GSX-8R', 2024, 'moto_superbike', 'Deportiva bicilíndrica'],
    ['GSX-S1000', 2024, 'moto_adventure', 'Streetfighter 4 cil.'],
    ['Katana', 2024, 'moto_adventure', 'Diseño retro japonés'],
    ['V-Strom 1050DE', 2024, 'moto_adventure', 'Trail viajera'],
    ['Boulevard M109R', 2023, 'moto_cruiser', 'Cruiser muscular 1.8L'],
  ],
  'BMW Motorrad': [
    ['M 1000 RR', 2024, 'moto_superbike', 'Superbike alerones M'],
    ['S 1000 RR', 2024, 'moto_superbike', 'Superbike alemana'],
    ['HP4 Race', 2018, 'moto_superbike', 'Chasis carbono circuito'],
    ['M 1000 R', 2024, 'moto_adventure', 'Hypernaked 210 CV'],
    ['M 1000 XR', 2024, 'moto_adventure', 'Sport touring 201 CV'],
    ['R 1300 GS', 2024, 'moto_adventure', 'Reina trail boxer'],
    ['R 1250 GS Adventure', 2023, 'moto_adventure', 'Expedición global'],
    ['R 18 Transcontinental', 2024, 'moto_cruiser', 'Cruiser boxer 1.8L'],
    ['R nineT', 2023, 'moto_cruiser', 'Café racer boxer'],
    ['K 1600 GTL', 2024, 'moto_cruiser', 'GT 6 cilindros lujo'],
  ],
  Aprilia: [
    ['RSV4 Factory', 2024, 'moto_superbike', 'V4 Noale de pista'],
    ['Tuono V4 Factory', 2024, 'moto_adventure', 'Supernaked V4'],
    ['RS 660 Extrema', 2024, 'moto_superbike', 'Bicilíndrica ligera'],
    ['RS 457', 2024, 'moto_superbike', 'Deportiva A2'],
    ['Tuareg 660', 2024, 'moto_adventure', 'Enduro ligera'],
    ['RS 250', 1998, 'moto_superbike', 'Clásica 2 tiempos'],
  ],
  KTM: [
    ['RC 8C', 2024, 'moto_superbike', 'Pista carbono artesanal'],
    ['RC 390', 2024, 'moto_superbike', 'Deportiva ligera'],
    ['1390 Super Duke R Evo', 2024, 'moto_adventure', 'La Bestia V-Twin'],
    ['1290 Super Adventure R', 2024, 'moto_adventure', 'Off-road extrema'],
    ['990 Duke', 2024, 'moto_adventure', 'Escalpelo urbano'],
    ['890 Duke R', 2024, 'moto_adventure', 'Naked ligera'],
    ['450 Rally Replica', 2024, 'moto_adventure', 'Dakar oficial'],
    ['690 SMC R', 2024, 'moto_adventure', 'Supermoto potente'],
  ],
  Triumph: [
    ['Speed Triple 1200 RR', 2024, 'moto_superbike', 'Café racer semicarenada'],
    ['Street Triple 765 RS', 2024, 'moto_adventure', 'Naked motor Moto2'],
    ['Daytona 675R', 2016, 'moto_superbike', 'Tricilíndrica leyenda'],
    ['Rocket 3 Storm', 2024, 'moto_cruiser', 'Motor 2.500 cc'],
    ['Tiger 1200 Rally Explorer', 2024, 'moto_adventure', 'Trail británica'],
    ['Bonneville Bobber', 2024, 'moto_cruiser', 'Clásica británica'],
    ['Thruxton RS', 2024, 'moto_cruiser', 'Café racer pura'],
  ],
  'Harley-Davidson': [
    ['CVO Road Glide ST', 2024, 'moto_cruiser', 'Bagger de lujo'],
    ['Street Glide', 2024, 'moto_cruiser', 'Touring americana'],
    ['Fat Boy 114', 2024, 'moto_cruiser', 'Icono cromado'],
    ['Low Rider ST', 2024, 'moto_cruiser', 'Club style V-Twin'],
    ['Breakout 117', 2024, 'moto_cruiser', 'Chopper rueda ancha'],
    ['Sportster S', 2024, 'moto_cruiser', 'Cruiser moderna'],
    ['Pan America 1250', 2024, 'moto_adventure', 'Adventure americana'],
  ],
  Indian: [
    ['Challenger Elite', 2024, 'moto_cruiser', 'Bagger PowerPlus'],
    ['Scout 101', 2025, 'moto_cruiser', 'Bobber deportiva'],
    ['Chief Dark Horse', 2024, 'moto_cruiser', 'Clásica oscura'],
    ['FTR R Carbon', 2024, 'moto_adventure', 'Flat track carbono'],
  ],
  'MV Agusta': [
    ['Superveloce 1000 Serie Oro', 2024, 'moto_superbike', 'Obra arte italiana'],
    ['Brutale 1000 RR', 2024, 'moto_adventure', 'Naked artesanal 208 CV'],
    ['F4 Claudio', 2019, 'moto_superbike', 'Icono Tamburini'],
    ['F3 RR', 2024, 'moto_superbike', 'Supersport tricilíndrica'],
    ['Rush 1000', 2024, 'moto_cruiser', 'Dragster carbono'],
  ],
  'Moto Guzzi': [
    ['V100 Mandello S', 2024, 'moto_adventure', 'Aerodinámica activa'],
    ['V7 Stone', 2024, 'moto_cruiser', 'Clásica italiana V2'],
    ['Stelvio', 2024, 'moto_adventure', 'Touring alpina'],
  ],
  'Royal Enfield': [
    ['Continental GT 650', 2024, 'moto_cruiser', 'Café racer retro'],
    ['Interceptor 650', 2024, 'moto_cruiser', 'Clásica bicilíndrica'],
    ['Himalayan 450', 2024, 'moto_adventure', 'Trail accesible'],
    ['Super Meteor 650', 2024, 'moto_cruiser', 'Cruiser clásica'],
  ],
  Vespa: [
    ['GTS 300 SuperTech', 2024, 'moto_cruiser', 'Scooter icono urbano'],
    ['946 Dragon', 2024, 'moto_cruiser', 'Edición coleccionista'],
    ['Sprint 150', 2024, 'moto_cruiser', 'Clásica italiana'],
  ],
  Benelli: [
    ['TRK 702 X', 2024, 'moto_adventure', 'Trail viajera'],
    ['Leoncino 800', 2024, 'moto_adventure', 'Scrambler moderna'],
    ['TNT 600i', 2023, 'moto_adventure', 'Naked 4 cilindros'],
  ],
  Husqvarna: [
    ['Norden 901 Expedition', 2024, 'moto_adventure', 'Trail nórdica'],
    ['Svartpilen 801', 2024, 'moto_adventure', 'Scrambler minimalista'],
    ['701 Supermoto', 2024, 'moto_adventure', 'Supermotard radical'],
  ],
  GasGas: [
    ['SM 700', 2024, 'moto_adventure', 'Supermoto roja'],
    ['ES 700', 2024, 'moto_adventure', 'Enduro polivalente'],
  ],
  Norton: [
    ['V4SV', 2024, 'moto_superbike', 'Superbike británica'],
    ['Commando 961 SP', 2024, 'moto_cruiser', 'Café racer clásica'],
  ],
  Zero: [
    ['SR/S', 2024, 'moto_superbike', 'Deportiva eléctrica'],
    ['SR/F', 2024, 'moto_adventure', 'Naked eléctrica'],
    ['DSR/X', 2024, 'moto_adventure', 'Trail eléctrica'],
  ],
  Energica: [
    ['Ego+ RS', 2024, 'moto_superbike', 'Superbike eléctrica'],
    ['Eva Ribelle RS', 2024, 'moto_adventure', 'Streetfighter EV'],
    ['Experia', 2024, 'moto_adventure', 'Touring eléctrica'],
  ],
  Bajaj: [
    ['Dominar 400', 2024, 'moto_adventure', 'Sport touring ágil'],
    ['Pulsar NS400Z', 2024, 'moto_adventure', 'Urbana deportiva'],
  ],
  CFMoto: [
    ['675SR-R', 2025, 'moto_superbike', 'Deportiva tricilíndrica'],
    ['450SR-S', 2024, 'moto_superbike', 'Deportiva con alerones'],
    ['800NK Advanced', 2024, 'moto_adventure', 'Naked futurista'],
    ['800MT Explore', 2024, 'moto_adventure', 'Trail equipada'],
  ],
  Arch: [
    ['KRGT-1', 2024, 'moto_cruiser', 'Cruiser de autor'],
    ['1s', 2024, 'moto_cruiser', 'Sport cruiser carbono'],
    ['Method 143', 2024, 'moto_superbike', 'Hipermoto artesanal'],
  ],
  Bimota: [
    ['Tesi H2 Carbon', 2024, 'moto_superbike', 'Dirección alternativa turbo'],
    ['KB998 Rimini', 2025, 'moto_superbike', 'Superbike WSBK'],
  ],
  'Moto Morini': [
    ['X-Cape 650', 2024, 'moto_adventure', 'Trail italiana'],
    ['Seiemmezzo SCR', 2024, 'moto_adventure', 'Scrambler retro'],
  ],
  Kymco: [
    ['AK 550 Premium', 2024, 'moto_cruiser', 'Maxiscooter deportivo'],
  ],
  Beta: [
    ['RR 300 Racing', 2024, 'moto_adventure', 'Enduro 2 tiempos'],
  ],
  Sherco: [
    ['300 SE Factory', 2024, 'moto_adventure', 'Enduro competición'],
  ],
  Cagiva: [
    ['Mito 125 Evo', 2002, 'moto_superbike', 'Mini Ducati 2 tiempos'],
    ['Elefant 900', 1994, 'moto_adventure', 'Campeona Dakar'],
  ],
  Ural: [
    ['Gear Up 2WD', 2024, 'moto_cruiser', 'Sidecar clásico 2x2'],
  ],
  LiveWire: [
    ['S2 Del Mar', 2024, 'moto_adventure', 'Flat track eléctrica'],
    ['One', 2023, 'moto_adventure', 'Naked eléctrica'],
  ],
  'Brough Superior': [
    ['SS100', 2024, 'moto_cruiser', 'Alta costura británica'],
    ['AMB 001 Pro', 2024, 'moto_superbike', 'Aston Martin turbo pista'],
  ],
  Buell: [
    ['Hammerhead 1190', 2024, 'moto_superbike', 'Superbike V-Twin EEUU'],
  ],
  'Stark Varg': [
    ['Varg EX', 2025, 'moto_adventure', 'Enduro eléctrica 80 CV'],
  ],
  Kove: [
    ['450 Rally', 2024, 'moto_adventure', 'Rally raid ligera'],
    ['450RR', 2024, 'moto_superbike', '4 cilindros deportiva'],
  ],
  Voge: [
    ['900DSX', 2024, 'moto_adventure', 'Trail aventurera'],
  ],
};

function makeVariant(
  id: string,
  brand: string,
  spec: RealSpec,
  isMoto: boolean
): CarModelVariant {
  const [model, year, renderKey, styleTag] = spec;
  const seed = hashStr(`${isMoto ? 'm' : 'c'}:${brand}:${model}`);
  const isHyper = renderKey === 'hyper_oval' || renderKey === 'mega_track' || renderKey === 'race';
  const isSuper = renderKey === 'wedge_v12' || renderKey === 'italian_mid' || renderKey === 'sport_coupe' || renderKey === 'moto_superbike';
  const costBase = isMoto
    ? isSuper
      ? 380000
      : 210000
    : isHyper
      ? 1950000
      : isSuper
        ? 1050000
        : renderKey === 'suv_boxy' || renderKey === 'gt_rear'
          ? 640000
          : 340000;

  return {
    id,
    bodyId: bodyFromRender(renderKey),
    brand,
    model,
    year,
    styleTag,
    renderKey,
    scaleX: Number((0.97 + ((seed % 7) / 100)).toFixed(2)),
    scaleY: Number((0.97 + (((seed >> 4) % 6) / 100)).toFixed(2)),
    weightDelta: isMoto ? -550 + (seed % 140) : -140 + (seed % 340),
    aeroBonus: isHyper ? 22 + (seed % 8) : isSuper ? 14 + (seed % 9) : 4 + (seed % 11),
    prestigeBonus: isHyper ? 26 + (seed % 4) : isSuper ? 20 + (seed % 7) : 10 + (seed % 12),
    handlingBonus: isSuper || renderKey === 'gt_rear' ? 16 + (seed % 8) : 7 + (seed % 10),
    appealBonus: isHyper ? 26 + (seed % 4) : isSuper ? 21 + (seed % 6) : 12 + (seed % 10),
    capacityBonus: isMoto ? 0 : Number((-0.3 + ((seed % 12) * 0.14)).toFixed(1)),
    toolingCost: Math.round(costBase * (0.86 + ((seed % 34) / 100))),
  };
}

// Frozen base brand orders keep existing rx__/ex__ saved IDs 100% intact across catalog expansions
const BASE_CAR_BRANDS: string[] = Array.from(
  new Set([
    ...CAR_MODEL_VARIANTS.map((v) => v.brand),
    ...Object.keys(REAL_CAR_MODELS),
  ])
).sort((a, b) => a.localeCompare(b, 'es'));

const BASE_MOTO_BRANDS: string[] = Array.from(
  new Set(Object.keys(REAL_MOTO_MODELS))
).sort((a, b) => a.localeCompare(b, 'es'));

const EXTRA_CAR_KEYS: string[] = Object.keys(ACTIVE_EXTRA_CAR_MODELS);
const EXTRA_MOTO_KEYS: string[] = Object.keys(ACTIVE_EXTRA_MOTO_MODELS);
const HISTORIC_CAR_KEYS: string[] = Object.keys(HISTORIC_EXTRA_CAR_BRANDS);
const HISTORIC_BACKFILL_KEYS: string[] = Object.keys(HISTORIC_BACKFILL_MODELS);
const WORLD_EXTRA_CAR_KEYS: string[] = Object.keys(EXTRA_WORLD_BRANDS);
const WORLD_BACKFILL_KEYS: string[] = Object.keys(EXTRA_MODEL_BACKFILL);
const VERIFIED_EXPANSION_KEYS: string[] = Object.keys(VERIFIED_CAR_EXPANSION);

// Sorted list of ALL active + historic brands that have genuine, unique models (no fake fillers!)
export const ALL_WORLD_CAR_BRANDS: string[] = Array.from(
  new Set([...BASE_CAR_BRANDS, ...EXTRA_CAR_KEYS, ...HISTORIC_CAR_KEYS, ...WORLD_EXTRA_CAR_KEYS])
).sort((a, b) => a.localeCompare(b, 'es'));

export const ALL_WORLD_MOTO_BRANDS: string[] = Array.from(
  new Set([...BASE_MOTO_BRANDS, ...EXTRA_MOTO_KEYS])
).sort((a, b) => a.localeCompare(b, 'es'));

// Per-brand cache of strictly unique real models (handcrafted iconic variants first, deduplicated by model name)
const realBrandCache = new Map<string, CarModelVariant[]>();

function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function tokenSortKey(s: string): string {
  const toks = s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort();
  return toks.join('|');
}

// Explicit aliases for real duplicate cars written with different wording/codes
const BRAND_ALIAS_CANON: Record<string, string> = {
  'astonmartin:amrpro': 'astonmartin:valkyrieamrpro',
  'audi:urquattro': 'audi:quattrourquattro',
  'bmw:m4competitiong82': 'bmw:m4competition',
  'bmw:m3competitiong80': 'bmw:m3competition',
  'bmw:m5csf90': 'bmw:m5cs',
  'bugatti:veyron164pursang': 'bugatti:veyronpursang',
  'chevrolet:corvettez06c8': 'chevrolet:corvettez06',
  'chevrolet:belair19551955': 'chevrolet:belair1955',
  'chevrolet:belair19571957': 'chevrolet:belair1957',
  'chevrolet:impala19641964': 'chevrolet:impala1964',
  'chevrolet:impalass19961996': 'chevrolet:impalass1996',
  'chevrolet:cobaltss2009': 'chevrolet:cobaltssturbo',
  'dodge:challengerta340': 'dodge:challengerta',
  'ferrari:355berlinetta': 'ferrari:f355berlinetta',
  'ford:focusrsmk3': 'ford:focusrs',
  'ford:escortmk1rs1600': 'ford:escortrs1600',
  'ford:modela19281928': 'ford:modela1928',
  'honda:civictyperfl5': 'honda:civictyper',
  'lamborghini:countachlpi': 'lamborghini:countachlpi8004',
  'lancia:deltas4stradale': 'lancia:deltas4',
  'lexus:lfanurburgringpackage': 'lexus:lfanurburgring',
  'lexus:sc300': 'lexus:sc300400',
  'mazda:mx5miatand3': 'mazda:mx5miata',
  'mazda:eunoscosmo20b': 'mazda:eunoscosmo',
  'alfaromeo:szzagato': 'alfaromeo:szilmostro',
  'mercedesbenz:clasesw223s580': 'mercedesbenz:clasesw223',
  'opel:astrajopc': 'opel:astraopc',
  'porsche:911gt3rs992': 'porsche:911gt3rs',
  'porsche:718caymangt4rs': 'porsche:caymangt4rs',
  'toyota:grsupraa90': 'toyota:grsupra',
  'toyota:markiitourervjzx100': 'toyota:markiitourerv',
  'toyota:supraa70turboa': 'toyota:supramk3turboa70',
  // Nissan real-model deduping (no repeated Zs, R34s, S13s, Jukes, or badge twins)
  'nissan:350znismo': 'nissan:350z',
  'nissan:370z': 'nissan:370znismo',
  'nissan:skylinegtrnismoztuner34': 'nissan:skylinegtrr34',
  'nissan:skylinegtrvspeciinurr34': 'nissan:skylinegtrr34',
  'nissan:silvias13ks': 'nissan:silvias13',
  'nissan:jukenismors': 'nissan:juker',
  'nissan:patroly62': 'nissan:patrolnismo',
  'nissan:rogue': 'nissan:xtrail',
  'nissan:teana': 'nissan:altimasrvcturbo',
  'nissan:navarapro4x': 'nissan:frontierpro4x',
};

const EXCLUDED_MODEL_KEYS = new Set<string>([
  'nissan:austina40licencia',
]);

function makeDeduper(brand: string) {
  const bKey = normalizeName(brand);
  const seenFlat = new Set<string>();
  const seenTok = new Set<string>();
  const seenAlias = new Set<string>();

  const keysFor = (model: string) => {
    const flat = normalizeName(model);
    const tok = tokenSortKey(model);
    const full = `${bKey}:${flat}`;
    const alias = BRAND_ALIAS_CANON[full] ?? full;
    return { flat, tok, alias };
  };

  return {
    has(model: string): boolean {
      const { flat, tok, alias } = keysFor(model);
      const full = `${bKey}:${flat}`;
      if (EXCLUDED_MODEL_KEYS.has(full)) return true;
      return seenFlat.has(flat) || seenTok.has(tok) || seenAlias.has(alias);
    },
    add(model: string): void {
      const { flat, tok, alias } = keysFor(model);
      seenFlat.add(flat);
      seenTok.add(tok);
      seenAlias.add(alias);
    },
  };
}

export function getRealModelsForBrand(
  brand: string,
  vehicleType: 'car' | 'moto',
  motoPool: CarModelVariant[]
): CarModelVariant[] {
  const key = `${vehicleType}:${brand}`;
  const hit = realBrandCache.get(key);
  if (hit) return hit;

  const isMoto = vehicleType === 'moto';
  const baseBrands = isMoto ? BASE_MOTO_BRANDS : BASE_CAR_BRANDS;
  const extraKeys = isMoto ? EXTRA_MOTO_KEYS : EXTRA_CAR_KEYS;
  const baseBrandIdx = baseBrands.indexOf(brand);
  const extraBrandIdx = extraKeys.indexOf(brand);
  const handcrafted = (isMoto ? motoPool : CAR_MODEL_VARIANTS).filter((m) => m.brand === brand);
  const dedup = makeDeduper(brand);
  const out: CarModelVariant[] = [];
  for (const m of handcrafted) {
    if (dedup.has(m.model)) continue;
    dedup.add(m.model);
    out.push(m);
  }

  if (baseBrandIdx !== -1) {
    const baseSpecs = (isMoto ? REAL_MOTO_MODELS[brand] : REAL_CAR_MODELS[brand]) ?? [];
    baseSpecs.forEach((spec, idx) => {
      if (dedup.has(spec[0])) return;
      dedup.add(spec[0]);
      out.push(makeVariant(`rx__${isMoto ? 'm' : 'c'}__${baseBrandIdx}__${idx}`, brand, spec, isMoto));
    });

    const expandedSpecs = (isMoto ? EXPANDED_MOTO_MODELS[brand] : EXPANDED_CAR_MODELS[brand]) ?? [];
    expandedSpecs.forEach((spec, idx) => {
      if (dedup.has(spec[0])) return;
      dedup.add(spec[0]);
      out.push(makeVariant(`ex__${isMoto ? 'm' : 'c'}__${baseBrandIdx}__${idx}`, brand, spec, isMoto));
    });
  }

  if (extraBrandIdx !== -1) {
    const newSpecs = (isMoto ? ACTIVE_EXTRA_MOTO_MODELS[brand] : ACTIVE_EXTRA_CAR_MODELS[brand]) ?? [];
    newSpecs.forEach((spec, idx) => {
      if (dedup.has(spec[0])) return;
      dedup.add(spec[0]);
      out.push(makeVariant(`nb__${isMoto ? 'm' : 'c'}__${extraBrandIdx}__${idx}`, brand, spec, isMoto));
    });
  }

  if (!isMoto) {
    const histBrandIdx = HISTORIC_CAR_KEYS.indexOf(brand);
    if (histBrandIdx !== -1) {
      const histSpecs = HISTORIC_EXTRA_CAR_BRANDS[brand] ?? [];
      histSpecs.forEach((spec, idx) => {
        if (dedup.has(spec[0])) return;
        dedup.add(spec[0]);
        out.push(makeVariant(`hb__c__${histBrandIdx}__${idx}`, brand, spec, false));
      });
    }

    const backfillIdx = HISTORIC_BACKFILL_KEYS.indexOf(brand);
    if (backfillIdx !== -1) {
      const backSpecs = HISTORIC_BACKFILL_MODELS[brand] ?? [];
      backSpecs.forEach((spec, idx) => {
        if (dedup.has(spec[0])) return;
        dedup.add(spec[0]);
        out.push(makeVariant(`ha__c__${backfillIdx}__${idx}`, brand, spec, false));
      });
    }

    const worldBrandIdx = WORLD_EXTRA_CAR_KEYS.indexOf(brand);
    if (worldBrandIdx !== -1) {
      const wbSpecs = EXTRA_WORLD_BRANDS[brand] ?? [];
      wbSpecs.forEach((spec, idx) => {
        if (dedup.has(spec[0])) return;
        dedup.add(spec[0]);
        out.push(makeVariant(`wb__c__${worldBrandIdx}__${idx}`, brand, spec, false));
      });
    }

    const worldBackfillIdx = WORLD_BACKFILL_KEYS.indexOf(brand);
    if (worldBackfillIdx !== -1) {
      const wmSpecs = EXTRA_MODEL_BACKFILL[brand] ?? [];
      wmSpecs.forEach((spec, idx) => {
        if (dedup.has(spec[0])) return;
        dedup.add(spec[0]);
        out.push(makeVariant(`wm__c__${worldBackfillIdx}__${idx}`, brand, spec, false));
      });
    }

    const vxIdx = VERIFIED_EXPANSION_KEYS.indexOf(brand);
    if (vxIdx !== -1) {
      const vxSpecs = VERIFIED_CAR_EXPANSION[brand] ?? [];
      vxSpecs.forEach((spec, idx) => {
        if (dedup.has(spec[0])) return;
        dedup.add(spec[0]);
        out.push(makeVariant(`vx__c__${vxIdx}__${idx}`, brand, spec, false));
      });
    }
  }

  realBrandCache.set(key, out);
  return out;
}

export function getRealBrandModelCount(
  brand: string,
  vehicleType: 'car' | 'moto',
  motoPool: CarModelVariant[]
): number {
  return getRealModelsForBrand(brand, vehicleType, motoPool).length;
}

export function generateBrandModelAt(
  brand: string,
  index: number,
  vehicleType: 'car' | 'moto',
  motoPool: CarModelVariant[]
): CarModelVariant {
  const list = getRealModelsForBrand(brand, vehicleType, motoPool);
  if (list.length === 0) return (vehicleType === 'moto' ? motoPool : CAR_MODEL_VARIANTS)[0];
  const wrapped = ((index % list.length) + list.length) % list.length;
  return list[wrapped];
}

export function decodeGeneratedVariant(
  id: string,
  _motoPool: CarModelVariant[]
): CarModelVariant | null {
  const isHistoricBrand = id.startsWith('hb__');
  const isHistoricBackfill = id.startsWith('ha__');
  const isWorldBrand = id.startsWith('wb__');
  const isWorldBackfill = id.startsWith('wm__');
  const isVerifiedExp = id.startsWith('vx__');
  const isNewBrand = id.startsWith('nb__');
  const isExpanded = id.startsWith('ex__');
  if (
    !id.startsWith('rx__') &&
    !isExpanded &&
    !isNewBrand &&
    !isHistoricBrand &&
    !isHistoricBackfill &&
    !isWorldBrand &&
    !isWorldBackfill &&
    !isVerifiedExp
  ) {
    return null;
  }
  const parts = id.split('__');
  if (parts.length !== 4) return null;
  const isMoto = parts[1] === 'm';
  const brandIdx = Number.parseInt(parts[2], 10);
  const specIdx = Number.parseInt(parts[3], 10);
  if (Number.isNaN(brandIdx) || Number.isNaN(specIdx)) return null;

  if (isHistoricBrand && !isMoto) {
    const brand = HISTORIC_CAR_KEYS[brandIdx];
    const spec = brand ? HISTORIC_EXTRA_CAR_BRANDS[brand]?.[specIdx] : undefined;
    return brand && spec ? makeVariant(id, brand, spec, false) : null;
  }

  if (isHistoricBackfill && !isMoto) {
    const brand = HISTORIC_BACKFILL_KEYS[brandIdx];
    const spec = brand ? HISTORIC_BACKFILL_MODELS[brand]?.[specIdx] : undefined;
    return brand && spec ? makeVariant(id, brand, spec, false) : null;
  }

  if (isWorldBrand && !isMoto) {
    const brand = WORLD_EXTRA_CAR_KEYS[brandIdx];
    const spec = brand ? EXTRA_WORLD_BRANDS[brand]?.[specIdx] : undefined;
    return brand && spec ? makeVariant(id, brand, spec, false) : null;
  }

  if (isWorldBackfill && !isMoto) {
    const brand = WORLD_BACKFILL_KEYS[brandIdx];
    const spec = brand ? EXTRA_MODEL_BACKFILL[brand]?.[specIdx] : undefined;
    return brand && spec ? makeVariant(id, brand, spec, false) : null;
  }

  if (isVerifiedExp && !isMoto) {
    const brand = VERIFIED_EXPANSION_KEYS[brandIdx];
    const spec = brand ? VERIFIED_CAR_EXPANSION[brand]?.[specIdx] : undefined;
    return brand && spec ? makeVariant(id, brand, spec, false) : null;
  }

  const brands = isNewBrand
    ? isMoto
      ? EXTRA_MOTO_KEYS
      : EXTRA_CAR_KEYS
    : isMoto
      ? BASE_MOTO_BRANDS
      : BASE_CAR_BRANDS;
  const brand = brands[brandIdx];
  if (!brand) return null;

  const map = isNewBrand
    ? isMoto
      ? ACTIVE_EXTRA_MOTO_MODELS
      : ACTIVE_EXTRA_CAR_MODELS
    : isExpanded
      ? isMoto
        ? EXPANDED_MOTO_MODELS
        : EXPANDED_CAR_MODELS
      : isMoto
        ? REAL_MOTO_MODELS
        : REAL_CAR_MODELS;
  const specs = map[brand] ?? [];
  const spec = specs[specIdx];
  if (!spec) return null;
  return makeVariant(id, brand, spec, isMoto);
}

export function getModelIndexInBrand(
  variantId: string,
  brand: string,
  vehicleType: 'car' | 'moto',
  motoPool: CarModelVariant[]
): number {
  const list = getRealModelsForBrand(brand, vehicleType, motoPool);
  const pos = list.findIndex((m) => m.id === variantId);
  return pos === -1 ? 0 : pos;
}

export function getDefaultModelForBrand(
  brand: string,
  vehicleType: 'car' | 'moto',
  motoPool: CarModelVariant[]
): CarModelVariant {
  return generateBrandModelAt(brand, 0, vehicleType, motoPool);
}
