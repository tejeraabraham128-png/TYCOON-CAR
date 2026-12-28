import type { CarRenderKey } from './types';

export type WorldBrandSpec = [string, number, CarRenderKey, string];

/**
 * Additional real global, historic, coachbuilder, EV, boutique, microcar,
 * and regional car brands that were missing from the base 280-brand registry.
 * Zero repeats, zero fictional filler models.
 */
export const EXTRA_WORLD_BRANDS: Record<string, WorldBrandSpec[]> = {
  // ── Classic & Modern US Independents / Boutiques ──
  Checker: [
    ['Marathon A11 Taxi', 1961, 'sedan', 'Icónico taxi de Nueva York'],
    ['Marathon A12', 1965, 'sedan', 'Berlina familiar americana'],
    ['Aerobus 12-Passenger', 1969, 'suv_boxy', 'Limusina aeropuerto clásica'],
  ],
  Franklin: [
    ['Airman Series 130', 1929, 'sedan', 'Motor bóxer refrigerado aire'],
    ['Twelve V12', 1932, 'sedan', 'Berlina de lujo 12 cil.'],
  ],
  Marmon: [
    ['Model 34', 1916, 'cabrio', 'Aluminio pionero ligero'],
    ['Sixteen V16', 1931, 'coupe', 'Coupé 16 cilindros 200 CV'],
  ],
  Peerless: [
    ['Green Dragon', 1904, 'race', 'Clásico de carreras pionero'],
    ['Master Eight', 1930, 'sedan', 'Berlina 8 cilindros'],
  ],
  Locomobile: [
    ['Old 16', 1906, 'race', 'Ganador Copa Vanderbilt'],
    ['Model 48', 1920, 'sedan', 'Limusina de lujo americana'],
  ],
  Mercer: [
    ['Type 35R Raceabout', 1911, 'cabrio', 'Primer deportivo americano'],
    ['Series 6', 1923, 'cabrio', 'Tourer clásico'],
  ],
  Reo: [
    ['Flying Cloud', 1927, 'sedan', 'Frenos hidráulicos pioneros'],
    ['Royale 8', 1931, 'sedan', 'Berlina art déco'],
  ],
  Hupmobile: [
    ['Model 20 Runabout', 1909, 'cabrio', 'Roadster pionero'],
    ['Skylark', 1940, 'sedan', 'Diseño Cord reciclado'],
  ],
  'Graham-Paige': [
    ['Blue Streak 8', 1932, 'sedan', 'Aerodinámica pionera'],
    ['Sharknose 97', 1938, 'sedan', 'Frontal icónico art déco'],
  ],
  Kaiser: [
    ['Manhattan', 1951, 'sedan', 'Berlina posguerra'],
    ['Darrin 161', 1954, 'cabrio', 'Puertas corredizas fibra'],
  ],
  Frazer: [
    ['Standard', 1947, 'sedan', 'Sedán estadounidense'],
    ['Manhattan Convertible', 1951, 'cabrio', 'Descapotable 4 puertas'],
  ],
  Crosley: [
    ['Hotshot', 1949, 'cabrio', 'Primer deportivo posguerra US'],
    ['CD Wagon', 1948, 'hatchback', 'Microauto americano'],
  ],
  Willys: [
    ['MB Jeep', 1941, 'suv_boxy', 'Origen universal del 4x4'],
    ['Aero Ace', 1952, 'sedan', 'Compacto monocasco'],
    ['CJ-3B', 1953, 'suv_boxy', 'Clásico civil todoterreno'],
  ],
  Rambler: [
    ['American', 1958, 'sedan', 'Compacto eficiente'],
    ['Classic 770', 1963, 'sedan', 'Familiar americana'],
    ['SC/Rambler', 1969, 'coupe', 'Muscle car Hurst 390'],
  ],
  Avanti: [
    ['Studebaker Avanti R2', 1963, 'coupe', 'Diseño Raymond Loewy'],
    ['Avanti II', 1970, 'coupe', 'Coupé artesanal V8'],
  ],
  Mosler: [
    ['MT900S', 2005, 'mega_track', 'Supercar americano V8 LS7'],
    ['MT900 GTR', 2007, 'race', 'Versión circuito ligera'],
    ['Consulier GTP', 1988, 'sport_coupe', 'Monocasco compuesto'],
  ],
  Rossion: [
    ['Q1', 2009, 'sport_coupe', 'Evolución V6 biturbo'],
    ['Q1R', 2013, 'race', 'Versión track aligerada'],
  ],
  Excalibur: [
    ['SS Phaeton', 1965, 'cabrio', 'Neoclásico estilo Mercedes SSK'],
    ['Series IV Roadster', 1982, 'cabrio', 'Lujo artesanal retro'],
  ],
  Zimmer: [
    ['Golden Spirit', 1980, 'coupe', 'Neoclásico americano'],
    ['Quicksilver', 1986, 'coupe', 'Coupé motor central'],
  ],
  Fisker: [
    ['Karma EcoChic', 2012, 'sedan', 'Berlina híbrida eléctrica'],
    ['Ocean Extreme', 2023, 'suv', 'SUV eléctrica techo solar'],
  ],
  Bollinger: [
    ['B1 SUV', 2020, 'suv_boxy', 'Todoterreno eléctrico angular'],
    ['B2 Pickup', 2020, 'pickup', 'Camioneta eléctrica trabajo'],
  ],
  Canoo: [
    ['Lifestyle Vehicle', 2024, 'suv_boxy', 'Monovolumen EV modular'],
    ['American Bulldog', 2024, 'pickup', 'Pickup eléctrica compacta'],
  ],
  'Local Motors': [
    ['Rally Fighter', 2010, 'suv', 'Baja legal de calle'],
    ['Strati', 2014, 'cabrio', 'Primer auto impreso en 3D'],
  ],
  'Equus Automotive': [
    ['Bass 770', 2014, 'coupe', 'Muscle de lujo artesanal V8'],
    ['Throwback', 2018, 'sport_coupe', 'Homenaje Corvette clásico'],
  ],
  'Alpha Motor': [
    ['Wolf EV', 2024, 'pickup', 'Pickup compacta retro EV'],
    ['Ace Coupe', 2024, 'coupe', 'Coupé eléctrico vintage'],
  ],

  // ── Classic & Boutique United Kingdom ──
  Bristol: [
    ['400', 1947, 'coupe', 'Gran turismo posguerra'],
    ['411', 1969, 'coupe', 'Coupé V8 Chrysler artesanal'],
    ['Fighter T', 2006, 'sport_coupe', 'V10 biturbo puertas gaviota'],
  ],
  Alvis: [
    ['Speed 20', 1932, 'cabrio', 'Clásico deportivo inglés'],
    ['TF 21', 1966, 'coupe', 'Último gran turismo Alvis'],
  ],
  Riley: [
    ['Nine Brooklands', 1928, 'cabrio', 'Clásico competición'],
    ['1.5', 1958, 'sedan', 'Berlina deportiva británica'],
    ['Elf', 1961, 'hatchback', 'Mini de lujo con maletero'],
  ],
  Wolseley: [
    ['Hornet', 1930, 'sedan', 'Clásico 6 cilindros'],
    ['15/60', 1958, 'sedan', 'Diseño Farina inglés'],
    ['6/99', 1959, 'sedan', 'Berlina ejecutiva'],
  ],
  'Standard Motor': [
    ['Flying Nine', 1936, 'sedan', 'Clásico preguerra inglés'],
    ['Vanguard Phase I', 1948, 'sedan', 'Sedán posguerra'],
  ],
  Humber: [
    ['Super Snipe', 1952, 'sedan', 'Berlina ministerial inglesa'],
    ['Sceptre', 1963, 'sedan', 'Sedán deportivo'],
  ],
  'Armstrong Siddeley': [
    ['Sapphire 346', 1952, 'sedan', 'Lujo pre-selector'],
    ['Star Sapphire', 1958, 'sedan', 'Limusina ejecutiva'],
  ],
  'Frazer Nash': [
    ['Le Mans Replica', 1949, 'cabrio', 'Roadster ganador carreras'],
    ['Mille Miglia', 1951, 'cabrio', 'Competición clásica'],
  ],
  'Gordon-Keeble': [
    ['GT', 1964, 'coupe', 'Diseño Bertone motor V8'],
  ],
  'Panther Westwinds': [
    ['J72', 1972, 'cabrio', 'Roadster aluminio artesanal'],
    ['Six', 1977, 'cabrio', '6 ruedas V8 biturbo'],
    ['Kallista', 1982, 'cabrio', 'Roadster retro inglés'],
  ],
  Westfield: [
    ['SEiW', 1988, 'cabrio', 'Ligero estilo Lotus Seven'],
    ['XTR2', 2001, 'race', 'Sport prototipo Hayabusa'],
  ],
  Bowler: [
    ['Wildcat 200', 2000, 'suv', 'Raid todoterreno extremo'],
    ['EXR S', 2012, 'suv', 'Dakar legal para calle'],
  ],
  Zenos: [
    ['E10 R', 2016, 'cabrio', 'Roadster circuito ultraligero'],
  ],
  Elemental: [
    ['Rp1', 2016, 'race', 'Track day carbono'],
  ],
  McMurtry: [
    ['Spéirling PURE', 2024, 'race', 'Ventilador récord Goodwood'],
  ],
  Brabham: [
    ['BT62', 2019, 'race', 'V8 atmosférico pista'],
    ['BT62R', 2020, 'mega_track', 'Versión calle 700 CV'],
  ],
  Lola: [
    ['T70 Mk IIIB', 1969, 'race', 'Icono resistencia V8'],
    ['T90', 1966, 'race', 'Ganador Indy 500'],
  ],
  Chevron: [
    ['B8', 1968, 'race', 'GT clásico británico'],
    ['B16', 1970, 'race', 'Prototipo deportivo'],
  ],
  Elva: [
    ['Mk VII', 1963, 'race', 'Barchetta ultraligera'],
    ['Courier', 1958, 'cabrio', 'Roadster fibra vidrio'],
  ],
  'Eadon Green': [
    ['Black Cuillin', 2017, 'coupe', 'Coupé artesanal V12'],
    ['ZRR', 2019, 'coupe', 'Gran turismo retro'],
  ],

  // ── Classic & Boutique France ──
  'De Dion-Bouton': [
    ['Vis-à-Vis Type D', 1899, 'cabrio', 'Uno de los primeros autos'],
    ['Type Q', 1903, 'cabrio', 'Voiturette pionera'],
  ],
  'Lorraine-Dietrich': [
    ['B3-6 Sport', 1925, 'race', 'Ganador Le Mans 1925'],
    ['Type 15', 1912, 'cabrio', 'Turismo lujo francés'],
  ],
  Hotchkiss: [
    ['AM80', 1928, 'sedan', 'Berlina lujo francesa'],
    ['686 GS Riviera', 1938, 'coupe', 'Ganador Montecarlo'],
  ],
  Salmson: [
    ['GS8 Grand Sport', 1926, 'cabrio', 'Deportivo doble árbol'],
    ['2300 S', 1953, 'coupe', 'Gran turismo francés'],
  ],
  Amilcar: [
    ['CGSS', 1926, 'cabrio', 'Cyclecar de carreras'],
    ['C6', 1927, 'race', 'Compresor 6 cilindros'],
  ],
  Ballot: [
    ['2LS', 1921, 'cabrio', 'Deportivo clásico francés'],
    ['RH3', 1929, 'sedan', '8 cilindros lujo'],
  ],
  Mors: [
    ['60 HP Racer', 1902, 'race', 'Pionero carreras París'],
  ],
  PGO: [
    ['Speedster II', 2003, 'cabrio', 'Roadster retro francés'],
    ['Cévennes', 2005, 'cabrio', 'Coupé/cabrio artesanal'],
  ],
  Hommell: [
    ['Berlinette RS2', 2000, 'sport_coupe', 'Deportivo ligero francés'],
  ],
  Secma: [
    ['F16 Turbo', 2016, 'cabrio', 'Ligero diversión pura'],
  ],
  Mega: [
    ['Track', 1992, 'suv', 'Superdeportivo 4x4 V12'],
    ['Monte Carlo', 1996, 'sport_coupe', 'Coupé V12 francés'],
  ],

  // ── Classic & Boutique Germany / Austria / Switzerland ──
  Adler: [
    ['Trumpf Junior', 1934, 'sedan', 'Tracción delantera pionera'],
    ['Autobahn 2.5L', 1937, 'coupe', 'Aerodinámica alemana'],
  ],
  'Auto Union': [
    ['Type C', 1936, 'race', 'Flecha de plata V16'],
    ['Type D', 1938, 'race', 'V12 sobrealimentado'],
  ],
  Glas: [
    ['Goggomobil T250', 1955, 'hatchback', 'Microauto popular alemán'],
    ['1700 GT', 1965, 'coupe', 'Diseño Frua clásico'],
    ['2600 V8', 1966, 'coupe', 'Glaserati V8'],
  ],
  Hanomag: [
    ['2/10 PS Kommissbrot', 1924, 'hatchback', 'Microauto pionero'],
    ['Rekord', 1934, 'sedan', 'Berlina alemana'],
  ],
  Lloyd: [
    ['LP 300', 1950, 'sedan', 'Económico posguerra'],
    ['Arabella', 1959, 'sedan', 'Bóxer agua 4 cilindros'],
  ],
  Wanderer: [
    ['W25 K', 1936, 'cabrio', 'Roadster compresor'],
    ['W23', 1937, 'sedan', 'Berlina clásica'],
  ],
  Melkus: [
    ['RS 1000', 1969, 'sport_coupe', 'Alas de gaviota RDA'],
    ['RS 2000', 2009, 'sport_coupe', 'Renacimiento moderno'],
  ],
  Isdera: [
    ['Imperator 108i', 1984, 'wedge_v12', 'Retrovisor periscopio V8'],
    ['Commendatore 112i', 1993, 'mega_track', 'V12 Mercedes 400 km/h'],
  ],
  Gumpert: [
    ['Apollo Sport', 2007, 'race', 'Récord Nürburgring 2009'],
    ['Nathalie', 2020, 'sport_coupe', 'Eléctrico pila metanol'],
  ],
  Artega: [
    ['GT', 2009, 'sport_coupe', 'Coupé VR6 diseño Fisker'],
  ],
  Bitter: [
    ['CD', 1973, 'coupe', 'GT alemán motor V8'],
    ['SC', 1981, 'coupe', 'Coupé lujo artesanal'],
  ],
  Veritas: [
    ['RS', 1948, 'race', 'Competición posguerra'],
    ['RS III', 2009, 'cabrio', 'Roadster V10 BMW'],
  ],
  'Steyr-Puch': [
    ['500', 1957, 'hatchback', 'Clásico bóxer austríaco'],
    ['Haflinger', 1959, 'suv_boxy', 'Mini 4x4 alpino'],
    ['Pinzgauer 710', 1971, 'suv_boxy', 'Todoterreno expedición'],
  ],
  'Austro-Daimler': [
    ['Sascha', 1922, 'race', 'Diseñado por Porsche'],
    ['ADR 8', 1930, 'sedan', 'Lujo 8 cilindros'],
  ],
  Monteverdi: [
    ['High Speed 375 S', 1967, 'coupe', 'GT suizo V8 HEMI'],
    ['Hai 450 SS', 1970, 'wedge_v12', 'Supercar suizo central'],
    ['Sierra', 1977, 'sedan', 'Berlina lujo suiza'],
  ],
  Sbarro: [
    ['Super Twelve', 1982, 'hatchback', '12 cilindros transversal'],
    ['GT8', 2006, 'sport_coupe', 'Concepto artesanal'],
  ],
  Rinspeed: [
    ['sQuba', 2008, 'cabrio', 'Concepto submarino suizo'],
    ['Splash', 2004, 'cabrio', 'Hidroala anfibio'],
  ],

  // ── Classic & Boutique Italy ──
  ATS: [
    ['2500 GT', 1963, 'sport_coupe', 'Primer italiano motor central'],
    ['GT Launch Edition', 2019, 'italian_mid', 'Supercar moderno V8'],
  ],
  OSCA: [
    ['MT4', 1948, 'race', 'Barchetta hermanos Maserati'],
    ['1600 GT', 1960, 'coupe', 'GT italiano artesanal'],
  ],
  Siata: [
    ['208S', 1953, 'cabrio', 'Spider V8 clásico'],
    ['Daina', 1950, 'coupe', 'Coupé artesanal'],
  ],
  Stanguellini: [
    ['1100 Sport', 1948, 'race', 'Barchetta italiana carreras'],
    ['Formula Junior', 1958, 'race', 'Monoplaza leyenda'],
  ],
  Bandini: [
    ['750 Sport Siluro', 1950, 'race', 'Competición artesanal'],
    ['1000/66', 1966, 'race', 'Coupé carreras clásico'],
  ],
  Moretti: [
    ['750 Grand Sport', 1954, 'coupe', 'Mini GT italiano'],
    ['Minimaxi', 1970, 'suv_boxy', 'Buggy playa italiano'],
  ],
  Intermeccanica: [
    ['Italia GFX', 1967, 'coupe', 'GT cuerpo italiano V8'],
    ['Indra', 1971, 'cabrio', 'Cabrio Opel-V8'],
  ],
  Bertone: [
    ['GB110', 2024, 'mega_track', 'Hipercar 1124 CV biocomb.'],
    ['Freeclimber', 1989, 'suv_boxy', '4x4 lujo motor BMW'],
  ],
  'Puritalia Automobili': [
    ['Berlinetta', 2019, 'sport_coupe', 'Híbrido artesanal 965 CV'],
    ['427', 2015, 'cabrio', 'Roadster V8 italiano'],
  ],
  'Totem Automobili': [
    ['GT Electric', 2023, 'coupe', 'Restomod Giulia eléctrico'],
    ['GT Super', 2024, 'coupe', 'Restomod V6 biturbo'],
  ],
  'DR Automobiles': [
    ['DR 5.0', 2023, 'suv', 'SUV compacta italiana'],
    ['DR 7.0', 2024, 'suv', 'SUV 7 plazas'],
  ],
  Tazzari: [
    ['Zero', 2010, 'hatchback', 'Microauto eléctrico italiano'],
  ],
  Microlino: [
    ['Microlino 2.0', 2023, 'hatchback', 'Microauto eléctrico puerta frontal'],
  ],

  // ── Benelux / Eastern Europe / Nordics ──
  Minerva: [
    ['Type AK', 1927, 'sedan', 'Lujo real belga'],
    ['AL 40CV', 1931, 'sedan', 'Limusina artesanal'],
  ],
  Gillet: [
    ['Vertigo .5 Spirit', 2008, 'sport_coupe', 'Récord aceleración belga'],
  ],
  Vencer: [
    ['Sarthe', 2014, 'sport_coupe', 'Supercar holandés V8'],
  ],
  Lightyear: [
    ['0', 2022, 'sedan', 'Eléctrico solar aerodinámico'],
  ],
  'Laurin & Klement': [
    ['Voiturette A', 1905, 'cabrio', 'Origen de Škoda'],
    ['Type S', 1911, 'sedan', 'Clásico bohemio'],
  ],
  Velorex: [
    ['Oskar 16/350', 1951, 'cabrio', 'Triciclo tela icónico'],
  ],
  ARO: [
    ['244', 1972, 'suv_boxy', 'Todoterreno rumano clásico'],
    ['10', 1980, 'suv_boxy', 'Compacto 4x4'],
  ],
  Oltcit: [
    ['Club 11', 1981, 'hatchback', 'Compacto franco-rumano'],
  ],
  Syrena: [
    ['105', 1972, 'sedan', 'Clásico popular polaco'],
    ['Sport', 1960, 'cabrio', 'Prototipo deportivo legendario'],
  ],
  Marussia: [
    ['B1', 2010, 'sport_coupe', 'Supercar ruso V6'],
    ['B2', 2012, 'wedge_v12', 'Evolución angular'],
  ],
  ZAZ: [
    ['Zaporozhets 968', 1971, 'sedan', 'Popular motor trasero'],
    ['Tavria 1102', 1987, 'hatchback', 'Compacto soviético'],
  ],
  LuAZ: [
    ['969M', 1979, 'suv_boxy', '4x4 anfibio ligero'],
  ],
  Arrinera: [
    ['Hussarya GT', 2016, 'race', 'Supercar polaco V8'],
  ],
  NEVS: [
    ['9-3 EV', 2019, 'sedan', 'Legado eléctrico de Saab'],
  ],
  Valmet: [
    ['Raceabout', 2005, 'cabrio', 'Roadster finlandés'],
  ],
  Toroidion: [
    ['1MW', 2015, 'sport_coupe', 'Hipercar EV finlandés'],
  ],

  // ── Latin America ──
  Troller: [
    ['T4', 2014, 'suv_boxy', '4x4 brasileño extremo'],
    ['TX4', 2020, 'suv_boxy', 'Edición aventura automática'],
  ],
  'Miura (Brasil)': [
    ['Sport', 1977, 'coupe', 'Coupé lujo fibra brasileño'],
    ['Targa', 1982, 'cabrio', 'Deportivo brasileño'],
    ['X8', 1987, 'coupe', 'Faros retráctiles brasileño'],
  ],
  Bianco: [
    ['Bianco S', 1976, 'sport_coupe', 'Deportivo brasileño icónico'],
  ],
  'Santa Matilde': [
    ['SM 4.1', 1977, 'coupe', 'Gran turismo brasileño'],
  ],
  Lobini: [
    ['H1', 2006, 'cabrio', 'Roadster deportivo brasileño'],
  ],
  IKA: [
    ['Torino 380W', 1966, 'coupe', 'Icono argentino Nürburgring'],
    ['Estanciera', 1957, 'suv_boxy', 'Familiar clásica argentina'],
    ['Kaiser Carabela', 1958, 'sedan', 'Berlina lujo argentina'],
  ],
  'Siam Di Tella': [
    ['1500', 1960, 'sedan', 'Clásico taxi argentino'],
    ['Argenta', 1962, 'pickup', 'Pickup argentina clásica'],
  ],
  IAME: [
    ['Justicialista Sport', 1953, 'cabrio', 'Deportivo fibra argentino'],
    ['Rastrojero P63', 1963, 'pickup', 'Pickup leyenda del campo'],
  ],
  Mastretta: [
    ['MXT', 2011, 'sport_coupe', 'Deportivo mexicano motor central'],
  ],
  Dina: [
    ['Dina 200', 1954, 'sedan', 'Clásico histórico México'],
  ],

  // ── Asia / Japan / China / Korea / India / SE Asia ──
  Aspark: [
    ['Owl', 2023, 'mega_track', 'Hipercar EV 2012 CV'],
    ['Owl SP600', 2024, 'mega_track', 'Récord velocidad EV 438 km/h'],
  ],
  GLM: [
    ['G4', 2017, 'sport_coupe', 'Supercar EV japonés'],
    ['Tommykaira ZZ EV', 2014, 'cabrio', 'Roadster eléctrico'],
  ],
  HiPhi: [
    ['X', 2022, 'suv', 'SUV puertas alas NT'],
    ['Z', 2023, 'sedan', 'GT futurista chino'],
    ['A', 2024, 'sedan', 'Berlina tri-motor 1305 CV'],
  ],
  Aiways: [
    ['U5', 2020, 'suv', 'SUV eléctrica europea'],
    ['U6', 2022, 'suv', 'SUV coupé EV'],
  ],
  Qoros: [
    ['3 Sedan', 2014, 'sedan', '5 estrellas Euro NCAP'],
    ['5 SUV', 2016, 'suv', 'SUV compacta'],
  ],
  Weltmeister: [
    ['EX5', 2019, 'suv', 'SUV eléctrica urbana'],
    ['W6', 2021, 'suv', 'SUV estacionamiento aut.'],
  ],
  'Hindustan Motors': [
    ['Ambassador Classic', 1958, 'sedan', 'Icono eterno de la India'],
    ['Contessa', 1984, 'sedan', 'Berlina clásica india'],
  ],
  'Premier Automobiles': [
    ['Padmini', 1973, 'sedan', 'Clásico popular de Bombay'],
  ],
  'San Motors': [
    ['Storm', 1998, 'cabrio', 'Roadster indio clásico'],
  ],
  Daewoo: [
    ['Lanos', 1997, 'hatchback', 'Compacto global coreano'],
    ['Matiz', 1998, 'hatchback', 'Urbano diseño Giugiaro'],
    ['Leganza', 1997, 'sedan', 'Berlina ejecutiva'],
    ['Tico', 1991, 'hatchback', 'Microauto popular'],
  ],
  'Oullim Motors': [
    ['Spirra Turbo', 2010, 'sport_coupe', 'Supercar coreano V6'],
  ],

  // ── Australia / Africa / Middle East / Turkey ──
  Bolwell: [
    ['Nagari', 1970, 'coupe', 'Deportivo australiano V8'],
    ['Mk X Nagari', 2008, 'sport_coupe', 'Renacimiento moderno'],
  ],
  Elfin: [
    ['MS8 Streamliner', 2004, 'cabrio', 'Roadster V8 australiano'],
    ['T5 Clubman', 2008, 'cabrio', 'Ligero pista'],
  ],
  HSV: [
    ['GTS Maloo', 2014, 'pickup', 'Pickup V8 compresor'],
    ['W427', 2008, 'sedan', 'Berlina LS7 7.0L'],
  ],
  FPV: [
    ['GT-F 351', 2014, 'sedan', 'Falcon V8 final'],
    ['F6 Typhoon', 2005, 'sedan', 'Barra 6 cil. turbo'],
  ],
  Bufori: [
    ['Geneva', 2010, 'sedan', 'Limusina artesanal Malasia'],
    ['La Joya', 2004, 'coupe', 'Coupé neoclásico'],
  ],
  Laraki: [
    ['Fulgura', 2002, 'wedge_v12', 'Supercar marroquí V12'],
    ['Epitome', 2013, 'mega_track', 'Hipercar V8 1750 CV'],
  ],
  Wallyscar: [
    ['Izis', 2009, 'suv_boxy', 'Buggy todoterreno Túnez'],
    ['Iris', 2017, 'suv_boxy', 'Compacto 4x4 africano'],
  ],
  Kantanka: [
    ['Onantefo', 2016, 'suv_boxy', 'SUV ensamblada en Ghana'],
    ['Mensah', 2019, 'sedan', 'Sedán ghanés'],
  ],
  Anadol: [
    ['A1', 1966, 'sedan', 'Primer auto masivo turco'],
    ['STC-16', 1973, 'coupe', 'Deportivo clásico turco'],
  ],
  'Devel Motors': [
    ['Sixteen', 2017, 'mega_track', 'Concepto V16 5000 CV'],
    ['Sixty', 2018, 'suv_boxy', '6x6 todoterreno extremo'],
  ],
};

/**
 * Extra real models & special requested editions added to existing brands.
 * Includes the user-requested "Patrón Koenigsegg Agarra R 2013".
 */
export const EXTRA_MODEL_BACKFILL: Record<string, WorldBrandSpec[]> = {
  Koenigsegg: [
    ['Agera R 2013', 2013, 'mega_track', 'V8 biturbo E85 1140 CV · Rines Aircore'],
    ['Agera RS1', 2017, 'mega_track', 'Edición especial blanca'],
    ['CCXR Edition', 2008, 'mega_track', 'Bioetanol fibra expuesta'],
    ['CCX Edition', 2008, 'sport_coupe', 'Chasis carbono circuito'],
    ['Jesko Odin', 2024, 'mega_track', 'Especificación carbono oro'],
    ['Agera HH', 2014, 'mega_track', 'Edición única azul'],
    ['Agera XS', 2016, 'mega_track', 'Alerón trasero gigante'],
  ],
  Bugatti: [
    ['Veyron 16.4 Pur Sang', 2007, 'hyper_oval', 'Aluminio pulido y carbono'],
    ['Veyron 16.4 Sang Noir', 2008, 'hyper_oval', 'Edición negra artesanal'],
    ['Chiron Noire', 2020, 'hyper_oval', 'Homenaje La Voiture Noire'],
    ['Chiron Super Sport', 2022, 'hyper_oval', 'Cola larga 440 km/h'],
    ['Type 41 Royale', 1929, 'sedan', 'Limusina legendaria 12.7L'],
    ['Type 51', 1931, 'race', 'Grand Prix compresor'],
    ['Type 55 Super Sport', 1932, 'cabrio', 'Roadster Jean Bugatti'],
  ],
  Pagani: [
    ['Zonda HP Barchetta', 2018, 'cabrio', 'Solo 3 unidades V12'],
    ['Zonda Tricolore', 2010, 'mega_track', 'Homenaje Frecce Tricolori'],
    ['Zonda Revolucion', 2013, 'race', 'Final pista V12 800 CV'],
    ['Zonda C12', 1999, 'mega_track', 'El primer Pagani'],
    ['Huayra Dinastia', 2015, 'mega_track', 'Dragones carbono azul'],
    ['Huayra Tempesta', 2016, 'mega_track', 'Pack aerodinámico Tempesta'],
  ],
  Lamborghini: [
    ['Aventador LP 750-4 SV', 2015, 'wedge_v12', 'SuperVeloce ligero V12'],
    ['Aventador Ultimae', 2022, 'wedge_v12', 'Despedida V12 puro'],
    ['Huracán Performante', 2018, 'wedge_v12', 'Récord Nürburgring ALA'],
    ['Murciélago R-GT', 2004, 'race', 'GT1 carreras V12'],
    ['Gallardo Superleggera', 2011, 'wedge_v12', 'V10 carbono aligerado'],
    ['Countach 25th Anniversary', 1988, 'wedge_v12', 'Diseño Horacio Pagani'],
    ['Diablo GT', 1999, 'wedge_v12', 'Solo 80 unidades V12'],
    ['Urraco P300', 1974, 'coupe', 'Coupé 2+2 V8 clásico'],
    ['Silhouette', 1976, 'coupe', 'Targa V8 raro'],
  ],
  Ferrari: [
    ['F12tdf', 2016, 'sport_coupe', 'Tour de France V12'],
    ['550 Maranello', 1996, 'coupe', 'GT V12 frontal clásico'],
    ['575M Maranello', 2002, 'coupe', 'Gran turismo V12'],
    ['360 Challenge Stradale', 2003, 'italian_mid', 'V8 pista purista'],
    ['430 Scuderia', 2008, 'italian_mid', 'Desarrollado con Schumacher'],
    ['355 Berlinetta', 1994, 'italian_mid', 'V8 5 válvulas sonido'],
    ['328 GTS', 1986, 'cabrio', 'Clásico targa ochentero'],
    ['308 GTB', 1975, 'italian_mid', 'Icono diseño Pininfarina'],
    ['512 BB', 1976, 'italian_mid', 'Berlinetta Boxer flat-12'],
    ['250 Testa Rossa', 1957, 'race', 'Leyenda Le Mans'],
    ['250 GT Lusso', 1963, 'coupe', 'GT clásico elegante'],
    ['FXX', 2005, 'race', 'Base Enzo pista'],
  ],
  Porsche: [
    ['911 GT1 Straßenversion', 1998, 'mega_track', 'Homologación Le Mans'],
    ['911 (997) GT3 RS 4.0', 2011, 'gt_rear', 'Último Mezger legendario'],
    ['911 (996) GT2', 2001, 'gt_rear', 'El hacedor de viudas'],
    ['911 (993) Turbo S', 1997, 'gt_rear', 'Último turbo aire'],
    ['911 (964) RS 3.8', 1993, 'gt_rear', 'Coleccionable extremo'],
    ['968 Club Sport', 1993, 'coupe', 'Equilibrio transaxle'],
    ['924 Carrera GT', 1980, 'coupe', 'Homologación Le Mans'],
    ['914/6', 1970, 'cabrio', 'Central 6 cilindros'],
    ['904 Carrera GTS', 1964, 'race', 'Fibra de vidrio carreras'],
  ],
  McLaren: [
    ['F1 LM', 1995, 'mega_track', 'Solo 5 unidades naranja'],
    ['F1 GT Longtail', 1997, 'mega_track', 'Homologación GT1'],
    ['P1 GTR', 2015, 'race', '1000 CV pista híbrido'],
    ['600LT Spider', 2019, 'cabrio', 'Escapes superiores'],
    ['12C', 2011, 'sport_coupe', 'Regreso moderno McLaren'],
    ['M8D Can-Am', 1970, 'race', 'Dominador absoluto V8'],
  ],
  Nissan: [
    ['Skyline GT-R Nismo Z-Tune (R34)', 2005, 'coupe', 'Solo 19 unidades RB28'],
    ['Skyline GT-R V-Spec II Nür (R34)', 2002, 'coupe', 'Última joya R34'],
    ['Skyline 2000GT-R Hakosuka', 1969, 'coupe', 'Origen del GT-R'],
    ['Skyline 2000GT-R Kenmeri', 1973, 'coupe', 'Solo 197 unidades'],
    ['Silvia S13 K’s', 1988, 'coupe', 'Clásico drift CA18/SR20'],
    ['Silvia S14 Kouki', 1997, 'coupe', 'Coupé drift agresivo'],
    ['GT-R50 by Italdesign', 2020, 'coupe', '50 aniversario exclusivo'],
    ['Pulsar GTI-R', 1990, 'hatchback', 'Mini Godzilla WRC'],
  ],
  Toyota: [
    ['GT-One (TS020)', 1998, 'race', 'Prototipo Le Mans calle'],
    ['Celica GT-Four ST185', 1992, 'coupe', 'Doble campeón WRC'],
    ['MR2 AW11', 1985, 'coupe', 'Primera gen motor central'],
    ['Supra A70 Turbo A', 1988, 'coupe', 'Homologación Grupo A'],
    ['Mark II Tourer V (JZX100)', 1996, 'sedan', 'Berlina 1JZ-GTE'],
    ['Aristo V300', 1998, 'sedan', 'Sedán 2JZ biturbo'],
    ['Sera', 1990, 'coupe', 'Puertas mariposa compacto'],
    ['Mega Cruiser', 1996, 'suv_boxy', 'Hummer japonés 4WS'],
  ],
  Honda: [
    ['Civic Type R (FD2)', 2007, 'sedan', 'Sedán K20A japonés'],
    ['Civic Type R (FK8)', 2017, 'hatchback', 'Hot hatch agresivo'],
    ['NSX-R (NA2)', 2002, 'sport_coupe', 'Última obra maestra NA2'],
    ['S2000 AP1', 1999, 'cabrio', '9000 RPM originales'],
    ['Integra Type R (DC5)', 2001, 'coupe', 'K20A 220 CV'],
    ['Accord Euro R (CL7)', 2003, 'sedan', 'Berlina VTEC K20A'],
  ],
  Mazda: [
    ['Cosmo Sport 110S', 1967, 'coupe', 'Primer rotativo doble'],
    ['Eunos Cosmo 20B', 1990, 'coupe', 'Único tri-rotor producción'],
    ['RX-7 Savanna SA22C', 1978, 'coupe', 'Primera generación RX-7'],
    ['RX-7 Infini IV (FC)', 1990, 'coupe', 'Edición especial ligera'],
    ['Autozam AZ-1', 1992, 'sport_coupe', 'Kei alas de gaviota'],
    ['Mazdaspeed 3', 2010, 'hatchback', 'Hot hatch turbo 263 CV'],
  ],
  BMW: [
    ['M3 GTR Strassenversion (E46)', 2001, 'race', 'V8 homologación ALMS'],
    ['M3 Evolution II (E36)', 1996, 'coupe', '6 cil. 321 CV'],
    ['M5 (E39)', 1998, 'sedan', 'La berlina V8 eterna'],
    ['M5 (E60)', 2005, 'sedan', 'V10 atmosférico F1'],
    ['850CSi (E31)', 1993, 'coupe', 'V12 manual faros ocultos'],
    ['Z3 M Coupe', 1999, 'hatchback', 'Clown shoe legendario'],
    ['3.0 CSL Batmobile', 1973, 'coupe', 'Icono aerodinámico touring'],
    ['507 Roadster', 1957, 'cabrio', 'El BMW más bello'],
  ],
  'Mercedes-Benz': [
    ['CLK 63 AMG Black Series', 2007, 'coupe', 'V8 ensanchado puro'],
    ['SL 65 AMG Black Series', 2009, 'coupe', 'V12 biturbo 670 CV'],
    ['500 E (W124)', 1991, 'sedan', 'Desarrollado por Porsche'],
    ['300 SEL 6.3', 1968, 'sedan', 'Primera superberlina'],
    ['C111-II', 1970, 'wedge_v12', 'Prototipo rotativo naranja'],
    ['SSK', 1928, 'cabrio', 'Compresor preguerra'],
  ],
  Audi: [
    ['RS2 Avant', 1994, 'hatchback', 'Co-desarrollado por Porsche'],
    ['RS4 (B7)', 2006, 'sedan', 'V8 8250 RPM manual'],
    ['RS6 Plus (C6)', 2008, 'hatchback', 'Familiar V10 biturbo'],
    ['R8 GT (Type 42)', 2011, 'italian_mid', 'Aligerado V10 manual'],
    ['Ur-Quattro', 1980, 'coupe', 'Revolución tracción AWD'],
    ['R18 e-tron quattro', 2014, 'race', 'Dominador Le Mans'],
  ],
  Ford: [
    ['Mustang Boss 429', 1969, 'coupe', 'Motor semi-hemi NASCAR'],
    ['Shelby Cobra 427 S/C', 1965, 'cabrio', 'Leyenda Carroll Shelby'],
    ['GT40 Mk I', 1964, 'race', 'Origen mito Le Mans'],
    ['Ford GT (2005)', 2005, 'sport_coupe', 'Homenaje V8 compresor'],
    ['Escort Mk1 RS1600', 1970, 'coupe', 'Leyenda rally clásico'],
    ['RS1700T', 1982, 'coupe', 'Prototipo Grupo B'],
    ['F-150 SVT Lightning', 2001, 'pickup', 'Pickup deportiva V8'],
  ],
  Chevrolet: [
    ['Corvette Grand Sport (C2)', 1963, 'race', 'Solo 5 originales'],
    ['Corvette ZL-1 (C3)', 1969, 'coupe', 'Aluminio 427 raro'],
    ['Corvette ZR-1 (C4)', 1990, 'coupe', 'King of the Hill LT5'],
    ['Camaro COPO 427', 1969, 'coupe', 'Muscle dragster fábrica'],
    ['Camaro IROC-Z', 1987, 'coupe', 'Icono ochentero V8'],
    ['SS Sedan', 2014, 'sedan', 'Holden Commodore V8'],
    ['TrailBlazer SS', 2006, 'suv', 'SUV V8 LS2'],
  ],
  Dodge: [
    ['Charger 500 Hemi', 1969, 'coupe', 'Homologación NASCAR 426 Hemi'],
    ['Viper GTS-R GT2', 1998, 'race', 'Campeón Le Mans'],
    ['Ram SRT-10', 2004, 'pickup', 'Pickup con V10 Viper'],
    ['Challenger T/A 340', 1970, 'coupe', 'Homologación Trans-Am'],
    ['Spirit R/T', 1991, 'sedan', 'Turbo Lotus noventero'],
  ],
  Mitsubishi: [
    ['Lancer Evolution III', 1995, 'sedan', 'Clásico WRC ligero'],
    ['Lancer Evolution VIII MR', 2004, 'sedan', 'Techo aluminio Bilstein'],
    ['Lancer Evolution IX', 2006, 'sedan', 'MIVEC 4G63 dorado'],
    ['Galant VR-4', 1988, 'sedan', 'Abuelo del Evo'],
    ['Starion ESI-R', 1988, 'coupe', 'Coupé turbo ancho'],
    ['FTO GPX', 1994, 'coupe', 'V6 MIVEC japonés'],
  ],
  Subaru: [
    ['Impreza WRX STI (GC8)', 1996, 'sedan', 'Primera era WRC'],
    ['Impreza WRX STI Spec C (GDB)', 2004, 'sedan', 'Homologación pista'],
    ['Legacy RS Turbo', 1990, 'sedan', 'Predecesor Impreza rally'],
    ['SVX', 1992, 'coupe', 'Ventanas avión bóxer 6'],
    ['22B-STi Prototype', 1997, 'coupe', 'Ancho WRC azul'],
  ],
  'Aston Martin': [
    ['V8 Vantage V600', 1998, 'coupe', 'Doble compresor bestia'],
    ['Vanquish S (2004)', 2004, 'coupe', 'GT V12 James Bond'],
    ['Vulcan', 2015, 'race', 'V12 pista solo 24'],
    ['DB4 GT Zagato', 1960, 'coupe', 'Obra maestra carreras'],
    ['DBR9', 2005, 'race', 'Ganador Le Mans GT1'],
  ],
  Jaguar: [
    ['D-Type', 1955, 'race', 'Tricampeón Le Mans'],
    ['C-Type', 1951, 'race', 'Frenos disco pioneros'],
    ['XJR-15', 1991, 'mega_track', 'V12 carbono calle'],
    ['XKSS', 1957, 'cabrio', 'D-Type legal de calle'],
    ['XFR-S', 2014, 'sedan', 'Berlina V8 compresor'],
  ],
  Lancia: [
    ['Delta S4 Stradale', 1985, 'hatchback', 'Turbo + compresor Grupo B'],
    ['Fulvia Coupé HF', 1966, 'coupe', 'Ganador Montecarlo'],
    ['Thema 8.32', 1986, 'sedan', 'Berlina motor Ferrari V8'],
    ['Aurelia B24 Spider', 1955, 'cabrio', 'Clásico diseño Pininfarina'],
  ],
  'Alfa Romeo': [
    ['Giulia Sprint GTA', 1965, 'coupe', 'Aligerado aluminio carreras'],
    ['SZ Zagato', 1989, 'coupe', 'Il Mostro V6 Busso'],
    ['155 V6 TI DTM', 1993, 'race', 'Dominador DTM AWD'],
    ['Montreal', 1970, 'coupe', 'GT V8 diseño Gandini'],
    ['GTAm', 2021, 'sedan', 'Alerón carbono pista'],
  ],
  Maserati: [
    ['250F', 1954, 'race', 'F1 leyenda Fangio'],
    ['3500 GT', 1957, 'coupe', 'Primer GT masivo'],
    ['Bora', 1971, 'wedge_v12', 'V8 central Giugiaro'],
    ['Shamal', 1990, 'coupe', 'V8 biturbo Gandini'],
  ],
  Volkswagen: [
    ['Golf GTI Mk1', 1976, 'hatchback', 'Padre de los hot hatch'],
    ['Golf GTI Mk2 16v', 1986, 'hatchback', 'Icono europeo 80s'],
    ['Polo R WRC', 2013, 'hatchback', 'Homologación 4x4 WRC'],
    ['W12 Nardo', 2001, 'mega_track', 'Récord 24h W12'],
    ['XL1', 2013, 'coupe', '0.9 L/100 km aerodinámico'],
  ],
  Renault: [
    ['Sport Spider', 1996, 'cabrio', 'Roadster sin parabrisas'],
    ['Alpine A610', 1991, 'sport_coupe', 'GT V6 turbo'],
    ['Espace F1', 1995, 'suv', 'Monovolumen motor V10 F1'],
    ['Williams Clio', 1993, 'hatchback', 'Doradas rally clásico'],
  ],
  Peugeot: [
    ['405 T16 Pikes Peak', 1988, 'race', 'Leyenda Ari Vatanen'],
    ['905 Evo 1 Bis', 1992, 'race', 'Ganador Le Mans V10'],
    ['306 Rallye', 1998, 'hatchback', 'Chasis delantero mágico'],
    ['RCZ R', 2014, 'coupe', 'Coupé turbo 270 CV'],
  ],
  Lexus: [
    ['LFA Nürburgring Package', 2012, 'race', 'V10 carbono alerón fijo'],
    ['IS F', 2008, 'sedan', 'Primera berlina V8 F'],
    ['SC300', 1992, 'coupe', 'Coupé 2JZ atmosférico'],
    ['GX 460', 2023, 'suv_boxy', 'V8 todoterreno confiable'],
  ],
  Volvo: [
    ['240 Turbo', 1981, 'sedan', 'Ladrillo ganador touring'],
    ['V70 R', 2004, 'hatchback', 'Familiar 300 CV AWD'],
    ['S60 Polestar', 2014, 'sedan', 'Azul Rebelde turbo'],
  ],
  Jeep: [
    ['Grand Wagoneer SJ', 1984, 'suv_boxy', 'Paneles madera icónicos'],
    ['Willys CJ-7', 1976, 'suv_boxy', 'Clásico todoterreno'],
    ['Comanche', 1986, 'pickup', 'Pickup compacta 4x4'],
  ],
};
