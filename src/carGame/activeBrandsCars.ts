import type { RealSpecTuple } from './expandedCarModels';

// Additional active global automotive brands (Europe, Asia, China, Americas, India, Middle East, Africa, boutique & commercial)
export const ACTIVE_EXTRA_CAR_MODELS: Record<string, RealSpecTuple[]> = {
  // ── China & Global EV Giants ──
  Geely: [
    ['Coolray / Binyue', 2024, 'suv', 'SUV compacta turbo'],
    ['Monjaro / Xingyue L', 2024, 'suv', 'SUV insignia CMA'],
    ['Preface / Xingrui', 2024, 'sedan', 'Berlina elegante'],
    ['Tugella / Xingyue', 2024, 'suv', 'SUV coupé AWD'],
    ['Okavango', 2024, 'suv_boxy', 'SUV 7 plazas'],
    ['Galaxy E8', 2024, 'sedan', 'Berlina eléctrica aerodinámica'],
    ['Emgrand', 2024, 'sedan', 'Sedán popular global'],
  ],
  Chery: [
    ['Tiggo 8 Pro Max', 2024, 'suv', 'SUV 7 plazas AWD'],
    ['Tiggo 7 Pro', 2024, 'suv', 'SUV compacta'],
    ['Tiggo 4 Pro', 2024, 'suv', 'SUV urbana'],
    ['Arrizo 8', 2024, 'sedan', 'Berlina ejecutiva'],
    ['Fulwin A9', 2025, 'sedan', 'Híbrida enchufable'],
  ],
  Omoda: [
    ['Omoda 5 / C5', 2024, 'suv', 'Crossover futurista'],
    ['Omoda E5', 2024, 'suv', 'SUV 100% eléctrica'],
    ['Omoda 7', 2025, 'suv', 'SUV mediana híbrida'],
    ['Omoda 9', 2025, 'suv', 'Buque insignia PHEV'],
  ],
  Jaecoo: [
    ['Jaecoo 7', 2024, 'suv_boxy', 'SUV aventurera AWD'],
    ['Jaecoo 8', 2024, 'suv_boxy', 'SUV grande lujo'],
    ['Jaecoo 5', 2025, 'suv_boxy', 'SUV compacta cuadrada'],
  ],
  Jetour: [
    ['Traveller / T2', 2024, 'suv_boxy', '4x4 estilo robusto'],
    ['Dashing', 2024, 'suv', 'SUV deportiva'],
    ['X70 Plus', 2024, 'suv', 'SUV 7 plazas'],
    ['X90 Plus', 2024, 'suv', 'SUV familiar grande'],
  ],
  Exeed: [
    ['TXL', 2024, 'suv', 'SUV premium Chery'],
    ['VX', 2024, 'suv_boxy', 'SUV 7 plazas lujo'],
    ['RX / Yaoguang', 2024, 'suv', 'SUV coupé moderna'],
    ['Sterra ES', 2024, 'sedan', 'Berlina eléctrica 800V'],
  ],
  Changan: [
    ['UNI-V', 2024, 'sedan', 'Fastback deportiva'],
    ['UNI-K', 2024, 'suv', 'SUV futurista'],
    ['UNI-T', 2024, 'suv', 'Crossover angular'],
    ['CS75 Plus', 2024, 'suv', 'SUV superventas'],
    ['Hunter REEV', 2024, 'pickup', 'Pickup rango extendido'],
  ],
  Deepal: [
    ['SL03', 2024, 'sedan', 'Fastback eléctrica RWD'],
    ['S07', 2024, 'suv', 'SUV eléctrica/REEV'],
    ['G318', 2024, 'suv_boxy', 'Todoterreno rango extendido'],
  ],
  Avatr: [
    ['Avatr 11', 2024, 'suv', 'SUV coupé Huawei-CATL'],
    ['Avatr 12', 2024, 'sedan', 'Gran turismo sin luneta'],
    ['Avatr 07', 2025, 'suv', 'SUV mediana inteligente'],
  ],
  'Great Wall (GWM)': [
    ['Poer / Cannon', 2024, 'pickup', 'Pickup global 4x4'],
    ['Shanhai Poer', 2024, 'pickup', 'Pickup lujo híbrida'],
    ['Wingle 7', 2024, 'pickup', 'Pickup de trabajo'],
  ],
  Haval: [
    ['H6 GT', 2024, 'suv', 'SUV coupé híbrida'],
    ['Jolion', 2024, 'suv', 'SUV compacta'],
    ['Dargo / Big Dog', 2024, 'suv_boxy', 'SUV aventurera'],
    ['H9', 2025, 'suv_boxy', '4x4 chasis escalera'],
  ],
  Tank: [
    ['Tank 300', 2024, 'suv_boxy', '4x4 bloqueos reales'],
    ['Tank 400 Hi4-T', 2024, 'suv_boxy', 'Todoterreno ciber-híbrido'],
    ['Tank 500', 2024, 'suv_boxy', 'SUV lujo V6 biturbo'],
    ['Tank 700 Hi4-T', 2024, 'suv_boxy', 'Buque insignia off-road'],
  ],
  Ora: [
    ['Ora 03 / Funky Cat', 2024, 'hatchback', 'Eléctrico retro'],
    ['Ora 07 / Lightning Cat', 2024, 'sedan', 'Fastback eléctrica'],
  ],
  Wey: [
    ['Wey 05 / Coffee 01', 2024, 'suv', 'SUV PHEV autonomía larga'],
    ['Wey 03 / Coffee 02', 2024, 'suv', 'SUV compacta premium'],
  ],
  Hongqi: [
    ['H9', 2024, 'sedan', 'Limusina lujo china'],
    ['E-HS9', 2024, 'suv_boxy', 'SUV eléctrica monumental'],
    ['S9', 2023, 'mega_track', 'Hipercar híbrido V8'],
    ['H5', 2024, 'sedan', 'Berlina ejecutiva'],
    ['L5', 2024, 'sedan', 'Berlina de Estado retro'],
  ],
  'GAC Aion': [
    ['Hyper SSR', 2024, 'sport_coupe', 'Supercar eléctrico 1225 CV'],
    ['Hyper GT', 2024, 'sedan', 'Berlina puertas tijera'],
    ['Aion Y Plus', 2024, 'suv', 'SUV urbana eléctrica'],
    ['Aion V', 2025, 'suv', 'SUV global EV'],
  ],
  Trumpchi: [
    ['GS8', 2024, 'suv_boxy', 'SUV 7 plazas híbrida'],
    ['Empow R', 2024, 'sedan', 'Berlina deportiva turbo'],
    ['M8 Master', 2024, 'suv_boxy', 'MPV de lujo'],
  ],
  Dongfeng: [
    ['Rich 7', 2024, 'pickup', 'Pickup trabajo 4x4'],
    ['Box / Nammi 01', 2024, 'hatchback', 'Urbano eléctrico'],
    ['Huge', 2024, 'suv', 'SUV híbrida'],
  ],
  Voyah: [
    ['Free 318', 2024, 'suv', 'SUV eléctrica premium'],
    ['Dreamer', 2024, 'suv_boxy', 'MPV lujo AWD'],
    ['Passion / Zhuiguang', 2024, 'sedan', 'Berlina ejecutiva EV'],
  ],
  'M-Hero': [
    ['M-Hero 917', 2024, 'suv_boxy', 'Todoterreno eléctrico 1088 CV'],
  ],
  BAIC: [
    ['BJ40 Plus', 2024, 'suv_boxy', '4x4 descapotable'],
    ['BJ80', 2024, 'suv_boxy', 'SUV grande cuadrada'],
    ['EU5', 2024, 'sedan', 'Berlina eléctrica'],
  ],
  Arcfox: [
    ['Alpha S', 2024, 'sedan', 'Berlina inteligente EV'],
    ['Alpha T5', 2024, 'suv', 'SUV 800V'],
  ],
  Roewe: [
    ['D7 EV', 2024, 'sedan', 'Berlina eléctrica'],
    ['RX5', 2024, 'suv', 'SUV compacta'],
  ],
  Maxus: [
    ['T90 EV', 2024, 'pickup', 'Pickup eléctrica'],
    ['Terron 9', 2025, 'pickup', 'Pickup grande AWD'],
    ['Mifa 9', 2024, 'suv_boxy', 'MPV eléctrica lujo'],
  ],
  'IM Motors': [
    ['IM L6', 2024, 'sedan', 'Berlina batería estado sólido'],
    ['IM LS6', 2024, 'suv', 'SUV coupé 800V'],
  ],
  Leapmotor: [
    ['C10', 2024, 'suv', 'SUV global eléctrica'],
    ['T03', 2024, 'hatchback', 'Urbano eléctrico'],
    ['C16', 2024, 'suv', 'SUV 6 plazas'],
  ],
  'Li Auto': [
    ['Li L9', 2024, 'suv_boxy', 'SUV familiar rango extendido'],
    ['Li L7', 2024, 'suv', 'SUV 5 plazas premium'],
    ['Li MEGA', 2024, 'suv_boxy', 'MPV aerodinámica 5C'],
  ],
  Neta: [
    ['Neta GT', 2024, 'coupe', 'Coupé eléctrico accesible'],
    ['Neta X', 2024, 'suv', 'SUV eléctrica'],
  ],
  Denza: [
    ['Z9 GT', 2025, 'hatchback', 'Shooting brake 965 CV'],
    ['D9', 2024, 'suv_boxy', 'MPV lujo BYD-Mercedes'],
    ['N7', 2024, 'suv', 'SUV coupé rápida'],
  ],
  'Fang Cheng Bao': [
    ['Bao 5 (Leopard 5)', 2024, 'suv_boxy', '4x4 híbrido 687 CV'],
    ['Bao 8 (Leopard 8)', 2025, 'suv_boxy', 'SUV aventura extrema'],
  ],
  'Lynk & Co': [
    ['03+ Cyan Edition', 2023, 'sedan', 'Berlina deportiva WTCR'],
    ['01', 2024, 'suv', 'SUV híbrida enchufable'],
    ['08', 2024, 'suv', 'SUV PHEV 200 km EV'],
    ['Z10', 2025, 'sedan', 'Berlina eléctrica'],
  ],
  Smart: [
    ['#1 Brabus', 2024, 'suv', 'SUV compacta 428 CV'],
    ['#3 Brabus', 2024, 'suv', 'SUV coupé eléctrica'],
    ['#5 Brabus', 2025, 'suv_boxy', 'SUV aventura EV'],
    ['ForTwo Brabus', 2021, 'hatchback', 'Microauto urbano'],
  ],
  Aito: [
    ['M9', 2024, 'suv_boxy', 'SUV lujo HarmonyOS'],
    ['M7', 2024, 'suv', 'SUV familiar rango extendido'],
  ],
  Luxeed: [
    ['S7', 2024, 'sedan', 'Berlina eléctrica Huawei'],
    ['R7', 2025, 'suv', 'SUV coupé eléctrica'],
  ],
  Onvo: [
    ['L60', 2025, 'suv', 'SUV eléctrica intercambiable'],
  ],
  Wuling: [
    ['Hongguang Mini EV', 2024, 'hatchback', 'Microauto eléctrico récord'],
    ['Bingo', 2024, 'hatchback', 'Urbano retro EV'],
  ],
  Baojun: [
    ['Yep Plus', 2024, 'suv_boxy', 'Mini Jimny eléctrico'],
  ],
  JMC: [
    ['Grand Avenue', 2024, 'pickup', 'Pickup aventura'],
    ['Vigus Plus', 2024, 'pickup', 'Pickup trabajo'],
  ],
  Seres: [
    ['Seres 5', 2024, 'suv', 'SUV eléctrica AWD'],
  ],
  'FAW Bestune': [
    ['B70', 2024, 'sedan', 'Fastback ejecutiva'],
    ['T77', 2024, 'suv', 'SUV compacta'],
  ],

  // ── India & Southeast Asia ──
  'Tata Motors': [
    ['Sierra EV', 2025, 'suv_boxy', 'Regreso clásico eléctrico'],
    ['Harrier EV', 2025, 'suv', 'SUV mediana AWD'],
    ['Safari', 2024, 'suv_boxy', 'SUV 7 plazas'],
    ['Nexon EV', 2024, 'suv', 'SUV eléctrica líder India'],
    ['Punch EV', 2024, 'suv', 'Micro SUV'],
    ['Curvv', 2024, 'suv', 'SUV coupé'],
  ],
  Mahindra: [
    ['Thar Roxx', 2024, 'suv_boxy', '4x4 5 puertas clásico'],
    ['Scorpio-N', 2024, 'suv_boxy', 'Todoterreno robusto'],
    ['XUV700', 2024, 'suv', 'SUV tecnológica'],
    ['BE 6e', 2025, 'suv', 'SUV eléctrica futurista'],
    ['Bolero Neo', 2024, 'suv_boxy', 'Utilitario resistente'],
  ],
  'Maruti Suzuki': [
    ['Jimny 5-Door', 2024, 'suv_boxy', 'Mini 4x4 5 puertas'],
    ['Fronx', 2024, 'suv', 'Crossover urbano'],
    ['Swift', 2024, 'hatchback', 'Compacto económico'],
    ['Ertiga', 2024, 'suv_boxy', 'MPV familiar'],
  ],
  'Force Motors': [
    ['Gurkha 5-Door', 2024, 'suv_boxy', 'Todoterreno snorkel'],
  ],
  VinFast: [
    ['VF 9', 2024, 'suv_boxy', 'SUV eléctrica 7 plazas'],
    ['VF 8', 2024, 'suv', 'SUV mediana EV'],
    ['VF 3', 2024, 'suv_boxy', 'Mini 4x4 urbano EV'],
  ],
  Proton: [
    ['X70', 2024, 'suv', 'SUV malaya'],
    ['S70', 2024, 'sedan', 'Sedán turbo'],
    ['Satria Neo R3', 2012, 'hatchback', 'Hot hatch malayo'],
  ],
  Perodua: [
    ['Myvi', 2024, 'hatchback', 'Superventas Malasia'],
    ['Ativa', 2024, 'suv', 'SUV compacta turbo'],
  ],

  // ── Japan & Korea Extras ──
  Mitsuoka: [
    ['Orochi', 2010, 'sport_coupe', 'Diseño escultura japonesa'],
    ['M55', 2024, 'coupe', 'Civic vestido de muscle'],
    ['Buddy', 2024, 'suv_boxy', 'RAV4 estilo Blazer 80s'],
    ['Himiko', 2024, 'cabrio', 'Roadster retro largo'],
  ],
  'KG Mobility (SsangYong)': [
    ['Torres EVX', 2024, 'suv_boxy', 'SUV robusta coreana'],
    ['Rexton', 2024, 'suv_boxy', 'SUV chasis escalera'],
    ['Musso Khan', 2024, 'pickup', 'Pickup 4x4'],
    ['Actyon', 2025, 'suv', 'SUV coupé moderna'],
  ],
  'Renault Korea': [
    ['Grand Koleos', 2024, 'suv', 'SUV híbrida'],
    ['XM3', 2024, 'suv', 'SUV coupé'],
  ],

  // ── Europe Active & Boutique / Hypercars ──
  'DS Automobiles': [
    ['DS 9 E-Tense', 2024, 'sedan', 'Berlina lujo francesa'],
    ['DS 7', 2024, 'suv', 'SUV vanguardista'],
    ['DS 4', 2024, 'hatchback', 'Compacto artesanal'],
    ['DS N°8', 2025, 'suv', 'Fastback eléctrica lujo'],
  ],
  Alpina: [
    ['B5 GT', 2023, 'sedan', 'Berlina 634 CV artesanal'],
    ['B3 GT', 2024, 'sedan', 'Compacta 529 CV'],
    ['B8 Gran Coupé', 2024, 'sedan', 'GT V8 exclusivo'],
    ['XB7', 2024, 'suv_boxy', 'SUV lujo 640 CV'],
    ['B12 5.7 Coupé', 1994, 'coupe', 'Clásico E31 V12'],
  ],
  Ruf: [
    ['CTR Yellowbird', 1987, 'gt_rear', 'Icono velocidad alemán'],
    ['CTR Anniversary', 2019, 'coupe', 'Chasis carbono moderno'],
    ['SCR', 2021, 'coupe', 'Atmosférico 510 CV'],
    ['Rodeo', 2024, 'gt_rear', '911 estilo western AWD'],
  ],
  Brabus: [
    ['Rocket 1000', 2024, 'sedan', 'GT 4 puertas 1000 CV'],
    ['G 900 Crawler', 2023, 'suv_boxy', 'Buggy carbono dunas'],
    ['Rocket GTS', 2025, 'hatchback', 'Shooting brake 1000 CV'],
    ['800 Adventure XLP', 2023, 'pickup', 'Clase G pickup 6x6/4x4'],
  ],
  Mansory: [
    ['Stallone GTS', 2023, 'sport_coupe', 'Ferrari carbono forjado'],
    ['Gronos 6x6', 2023, 'pickup', 'Clase G extremo'],
    ['Venatus Evo S', 2023, 'suv', 'Urus radical 900 CV'],
  ],
  Dallara: [
    ['Stradale', 2020, 'race', 'Barchetta carbono 855 kg'],
    ['EXP', 2022, 'race', 'Solo circuito extrema'],
  ],
  Praga: [
    ['Bohema', 2024, 'race', 'Hipercar carbono 982 kg'],
    ['R1R', 2016, 'race', 'Prototipo legal calle'],
  ],
  Radical: [
    ['SR10 XXR', 2024, 'race', 'Prototipo pista puro'],
    ['RXC GT', 2020, 'race', 'Coupé pista legal'],
  ],
  Ginetta: [
    ['G56 GTA', 2024, 'race', 'GT pista británico'],
    ['Akula', 2024, 'race', 'V8 atmosférico carbono'],
  ],
  Noble: [
    ['M600', 2015, 'sport_coupe', 'V8 biturbo analógico'],
    ['M500', 2023, 'sport_coupe', 'V6 manual sin ayudas'],
  ],
  'AC Cars': [
    ['Cobra GT Roadster', 2024, 'cabrio', 'Cobra moderna carbono'],
    ['Cobra 427', 1965, 'cabrio', 'Leyenda Shelby británica'],
    ['Cobra GT Coupé', 2025, 'coupe', 'Coupé V8 británico'],
  ],
  Ultima: [
    ['RS', 2023, 'race', 'Kit car V8 1200 CV'],
    ['Evolution', 2018, 'race', 'Supercar peso pluma'],
  ],
  Lister: [
    ['LFT-666', 2019, 'coupe', 'Jaguar F-Type extremo'],
    ['Knobbly', 2020, 'cabrio', 'Clásico carreras 50s'],
  ],
  'KTM (Auto)': [
    ['X-Bow GT-XR', 2024, 'race', 'GT2 legal de calle'],
    ['X-Bow R', 2018, 'race', 'Chasis carbono abierto'],
  ],
  Wiesmann: [
    ['GT MF5', 2011, 'coupe', 'V10 BMW artesanal'],
    ['Project Thunderball', 2024, 'cabrio', 'Roadster eléctrico RWD'],
  ],
  'Hispano Suiza': [
    ['Carmen Boulogne', 2022, 'sport_coupe', 'Hipercar eléctrico español'],
    ['Carmen Sagrera', 2024, 'sport_coupe', 'Edición 120 aniversario'],
  ],
  'Kimera Automobili': [
    ['EVO37', 2022, 'sport_coupe', 'Restomod Lancia 037'],
    ['EVO38', 2024, 'sport_coupe', 'Integral 600 CV'],
  ],
  'Singer Vehicle Design': [
    ['Dynamics & Lightweighting Study', 2022, 'coupe', '911 perfeccionado 9000 RPM'],
    ['Turbo Study', 2023, 'gt_rear', 'Clásico 964 biturbo'],
  ],
  'Gunther Werks': [
    ['400R', 2021, 'coupe', '993 carbono atmosférico'],
    ['Speedster', 2023, 'cabrio', 'Open-top extremo'],
  ],
  'Touring Superleggera': [
    ['Arese RH95', 2022, 'italian_mid', 'Coachbuild italiano'],
    ['Disco Volante', 2014, 'coupe', 'Obra maestra aluminio'],
  ],
  Bizzarrini: [
    ['5300 GT Corsa Revival', 2022, 'race', 'Clásico renacido'],
    ['Giotto', 2025, 'sport_coupe', 'V12 atmosférico'],
  ],
  'Ares Design': [
    ['Panther ProgettoUno', 2021, 'wedge_v12', 'Homenaje De Tomaso'],
    ['S1 Project', 2023, 'sport_coupe', 'Diseño carbono V8'],
  ],
  Arash: [
    ['AF10', 2017, 'mega_track', 'Híper híbrido 2080 CV'],
  ],
  Aixam: [
    ['City GTI', 2024, 'hatchback', 'Cuadriciclo ligero urbano'],
  ],
  Ligier: [
    ['JS50', 2024, 'hatchback', 'Microauto sin carnet'],
    ['JS2 R', 2023, 'race', 'GT competición Ligier'],
  ],

  // ── Americas Active & Boutique / Restomods ──
  'Shelby American': [
    ['Super Snake', 2024, 'coupe', 'Mustang 830 CV'],
    ['GT500 Code Red', 2023, 'coupe', 'Biturbo 1300 CV'],
    ['Cobra 427 S/C', 1966, 'cabrio', 'Icono eterno americano'],
    ['Daytona Coupe', 1965, 'coupe', 'Campeón FIA GT'],
  ],
  Roush: [
    ['Stage 3 Mustang', 2022, 'coupe', 'V8 compresor 750 CV'],
    ['F-150 Nitemare', 2020, 'pickup', 'Pickup calle V8'],
  ],
  Callaway: [
    ['Sledgehammer Corvette', 1988, 'coupe', 'Récord 410 km/h'],
    ['AeroWagen C7', 2019, 'hatchback', 'Corvette shooting brake'],
  ],
  Rezvani: [
    ['Vengeance', 2024, 'suv_boxy', 'SUV blindada táctica'],
    ['Tank X', 2023, 'suv_boxy', '4x4 1000 CV'],
    ['Beast', 2024, 'italian_mid', 'C8 biturbo 1000 CV'],
  ],
  'Scuderia Cameron Glickenhaus': [
    ['SCG 004S', 2023, 'race', 'Tres asientos central'],
    ['SCG 007 LMH', 2023, 'race', 'Prototipo Le Mans'],
    ['Boot', 2022, 'suv_boxy', 'Todoterreno Baja'],
  ],
  Panoz: [
    ['Esperante GTR-1', 1998, 'race', 'V8 frontal Le Mans'],
    ['Avezzano', 2019, 'coupe', 'GT artesanal EEUU'],
  ],
  Karma: [
    ['Kaveya', 2025, 'sport_coupe', 'GT eléctrico 1000 CV'],
    ['Revero', 2024, 'sedan', 'Híbrido rango extendido'],
  ],
  'Faraday Future': [
    ['FF 91 2.0 Futurist', 2024, 'suv', 'SUV eléctrica 1050 CV'],
  ],
  Aptera: [
    ['Launch Edition', 2025, 'sport_coupe', 'Solar aerodinámico 3 ruedas'],
  ],
  'Scout Motors': [
    ['Traveler', 2027, 'suv_boxy', '4x4 retro eléctrico'],
    ['Terra', 2027, 'pickup', 'Pickup robusta EV'],
  ],
  Drako: [
    ['Dragon', 2025, 'suv', 'SUV eléctrica 2000 CV'],
    ['GTE', 2022, 'sedan', 'Berlina 1200 CV'],
  ],
  'ICON 4x4': [
    ['FJ40 Old School', 2024, 'suv_boxy', 'Land Cruiser artesanal'],
    ['Bronco BR', 2024, 'suv_boxy', 'Clásico perfeccionado'],
  ],
  VUHL: [
    ['05RR', 2023, 'race', 'Deportivo mexicano pista'],
  ],
  Felino: [
    ['cB7R', 2022, 'race', 'Supercar canadiense'],
  ],
  Zacua: [
    ['MX3', 2024, 'hatchback', 'Eléctrico urbano México'],
  ],
  'Factory Five': [
    ['GTM Supercar', 2023, 'sport_coupe', 'Kit V8 central'],
    ['Type 65 Coupe', 2024, 'coupe', 'Réplica Daytona'],
  ],

  // ── Eastern Europe, Middle East, Turkey & Africa ──
  Togg: [
    ['T10X', 2024, 'suv', 'SUV eléctrica turca'],
    ['T10F', 2025, 'sedan', 'Fastback eléctrica turca'],
  ],
  Lada: [
    ['Niva Legend', 2024, 'suv_boxy', '4x4 eterno ruso'],
    ['Vesta Sportline', 2024, 'sedan', 'Sedán compacto'],
    ['Granta', 2024, 'sedan', 'Económico popular'],
  ],
  UAZ: [
    ['Hunter', 2024, 'suv_boxy', 'Todoterreno militar civil'],
    ['Patriot', 2024, 'suv_boxy', 'SUV ruda 4x4'],
    ['Bukhanka 452', 2024, 'suv_boxy', 'Van 4x4 inmortal'],
  ],
  Aurus: [
    ['Senat', 2024, 'sedan', 'Limusina lujo blindada'],
    ['Komendant', 2024, 'suv_boxy', 'SUV lujo V8'],
  ],
  Jannarelly: [
    ['Design-1', 2022, 'cabrio', 'Roadster retro carbono'],
  ],
  'Innoson Vehicle Manufacturing': [
    ['IVM G80', 2024, 'suv_boxy', 'SUV nigeriana'],
    ['IVM Granite', 2024, 'pickup', 'Pickup africana'],
  ],
  'Mobius Motors': [
    ['Mobius 3', 2024, 'suv_boxy', 'SUV robusta Kenia'],
  ],
  'Iran Khodro (IKCO)': [
    ['Tara', 2024, 'sedan', 'Sedán iraní moderno'],
    ['Dena+', 2024, 'sedan', 'Berlina turbo'],
  ],
  Maybach: [
    ['57S', 2008, 'sedan', 'Limusina V12 biturbo'],
    ['62 Landaulet', 2009, 'cabrio', 'Techo abierto atrás'],
    ['Exelero', 2005, 'coupe', 'Coupé único V12'],
    ['S 680 Haute Voiture', 2024, 'sedan', 'Alta costura lujo'],
  ],

  // ── Commercial & Expedition Heavy Trucks (Active) ──
  Scania: [
    ['770 S V8', 2024, 'pickup', 'Camión V8 rey carretera'],
  ],
  'Volvo Trucks': [
    ['FH16 780', 2024, 'pickup', 'Camión más potente Europa'],
  ],
  Kenworth: [
    ['W990', 2024, 'pickup', 'Clásico morro largo EEUU'],
  ],
  Peterbilt: [
    ['389', 2024, 'pickup', 'Icono autopistas EEUU'],
  ],
  Mack: [
    ['Anthem', 2024, 'pickup', 'Camión americano icónico'],
  ],
  Tatra: [
    ['Force 8x8', 2024, 'pickup', 'Todoterreno Dakar'],
  ],
  'AM General': [
    ['Humvee H1 Alpha', 2006, 'suv_boxy', 'Leyenda militar civil'],
  ],
  EarthRoamer: [
    ['LTi', 2024, 'pickup', 'Camper carbono expedición'],
  ],
  Torsus: [
    ['Praetorian 4x4', 2024, 'suv_boxy', 'Autobús off-road extremo'],
  ],
  MAN: [
    ['TGX Individual Lion S', 2024, 'pickup', 'Tractora lujo alemana'],
  ],
  Iveco: [
    ['S-Way', 2024, 'pickup', 'Camión carretera'],
  ],
  DAF: [
    ['XG+', 2024, 'pickup', 'Cabina XL carretera'],
  ],
  Kamaz: [
    ['43509 Dakar', 2023, 'pickup', 'Dominador Rally Dakar'],
  ],
  Hino: [
    ['500 Series Dakar', 2024, 'pickup', 'Camión rally japonés'],
  ],
};
