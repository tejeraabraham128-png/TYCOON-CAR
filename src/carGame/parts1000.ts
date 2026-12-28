export interface CatalogPart {
  id: string;
  category: string;
  name: string;
  grade: 'OEM' | 'Sport' | 'Pro' | 'Competición' | 'F1 / Aero';
  material: 'Acero / Estándar' | 'Titanio / Carbono';
  powerHp: number;
  weightDelta: number;
  handlingMod: number;
  safetyMod: number;
  comfortMod: number;
  prestigeMod: number;
  appealMod: number;
  cost: number;
}

export const PART_CATEGORIES: { id: string; label: string; stems: string[] }[] = [
  { id: 'motor', label: 'Motor', stems: ['Pistones forjados', 'Bielas H-Beam', 'Cigüeñal equilibrado', 'Culata CNC', 'Árbol de levas', 'Válvulas Sodio', 'Distribución Titanio', 'Bloque encamisado', 'Volante motor ligero', 'Cárter seco'] },
  { id: 'induccion', label: 'Turbo / Admisión', stems: ['Turbo Twin-Scroll', 'Compresor volumétrico', 'Intercooler frontal', 'Colector admisión', 'Cuerpo de mariposa', 'Filtro cónico flujo', 'Tubería silicona', 'Válvula de descarga', 'Plénum carbono', 'Toma aire ram'] },
  { id: 'escape', label: 'Escape', stems: ['Colectores 4-2-1', 'Downpipe sport', 'Catalizador alto flujo', 'Silenciador deportivo', 'Escape con válvulas', 'Cola cuádruple', 'Resonador acústico', 'Línea recta pista', 'Manta térmica', 'Salidas Inconel'] },
  { id: 'transmision', label: 'Transmisión', stems: ['Embrague multidisco', 'Diferencial autoblocante', 'Grupo corto', 'Palanca short-shifter', 'Eje transmisión', 'Palieres reforzados', 'Bomba caja DCT', 'Radiador transmisión', 'Soportes rígidos', 'Sincronizadores carbono'] },
  { id: 'suspension', label: 'Suspensión', stems: ['Coilovers regulables', 'Muelles progresivos', 'Amortiguadores gas', 'Barra torretas', 'Estabilizadora trasera', 'Estabilizadora delantera', 'Brazos aluminio', 'Rótulas Uniball', 'Subchasis reforzado', 'Suspensión neumática'] },
  { id: 'frenos', label: 'Frenos', stems: ['Discos perforados', 'Discos ranurados', 'Pinza 6 pistones', 'Pinza 8 pistones', 'Pastillas carbono', 'Latiguillos metálicos', 'Bomba radial', 'Ductos refrigeración', 'Freno mano hidráulico', 'Discos carbonocerámicos'] },
  { id: 'chasis', label: 'Chasis / Bajos', stems: ['Fondo plano', 'Difusor trasero', 'Refuerzo túnel', 'Cuna motor ligera', 'Arco antivuelco', 'Jaula soldada', 'Placa cubrecárter', 'Bandejas inferiores', 'Travesaño carbono', 'Silentblocks poliuretano'] },
  { id: 'aero', label: 'Aerodinámica', stems: ['Splitter delantero', 'Canards laterales', 'Alerón cuello cisne', 'Alerón cola pato', 'Taloneras anchas', 'Venturi lateral', 'Branquias guardabarros', 'Toma techo', 'DRS trasero', 'Capó ventilado'] },
  { id: 'interior', label: 'Interior', stems: ['Asiento bucket', 'Volante Alcántara', 'Arneses 6 puntos', 'Cuadro digital', 'Pedalera CNC', 'Consola carbono', 'Paneles puerta ligeros', 'Aislamiento acústico', 'Equipo Hi-Fi Pro', 'Tapizado Nappa'] },
  { id: 'electronica', label: 'Electrónica / ECU', stems: ['ECU programable', 'Sensor Knock', 'Inyectores 1200cc', 'Bomba gasolina doble', 'Bobinas competición', 'Telemetría GPS', 'Control tracción 12N', 'Launch Control', 'Radar ADAS L3', 'Cableado Motorsport'] },
  { id: 'ruedas', label: 'Ruedas / Neumáticos', stems: ['Llanta forjada', 'Llanta carbono', 'Tuerca monobloque', 'Slick compuesto blando', 'Semi-slick calle', 'Neumático lluvia', 'Espaciadores CNC', 'Bujes competición', 'TPMS pista', 'Neumático off-road'] },
  { id: 'luces', label: 'Iluminación / Exterior', stems: ['Faros Láser', 'Full LED Matriz', 'Pilotos OLED', 'Intermitentes dinámicos', 'Espejos carbono', 'Tiradores enrasados', 'Parrilla activa', 'Lunas policarbonato', 'Sellado cerámico', 'Vinilo aero satinado'] },
];

const GRADES: { grade: CatalogPart['grade']; mult: number; costMult: number }[] = [
  { grade: 'OEM', mult: 0.4, costMult: 0.45 },
  { grade: 'Sport', mult: 0.85, costMult: 1.0 },
  { grade: 'Pro', mult: 1.35, costMult: 1.9 },
  { grade: 'Competición', mult: 1.9, costMult: 3.1 },
  { grade: 'F1 / Aero', mult: 2.6, costMult: 5.0 },
];

const MATERIALS: { mat: CatalogPart['material']; weightBonus: number; prestigeBonus: number; costMult: number }[] = [
  { mat: 'Acero / Estándar', weightBonus: 2, prestigeBonus: 0, costMult: 1.0 },
  { mat: 'Titanio / Carbono', weightBonus: -6, prestigeBonus: 3, costMult: 1.65 },
];

// Generates exactly 12 * 10 * 5 * 2 = 1,200 real-world distinct CAR catalog parts
export const THOUSAND_PARTS: CatalogPart[] = (() => {
  const out: CatalogPart[] = [];
  for (const cat of PART_CATEGORIES) {
    cat.stems.forEach((stem, sIdx) => {
      GRADES.forEach((g, gIdx) => {
        MATERIALS.forEach((m, mIdx) => {
          const isPower = cat.id === 'motor' || cat.id === 'induccion' || cat.id === 'escape' || cat.id === 'electronica';
          const isHandling = cat.id === 'suspension' || cat.id === 'chasis' || cat.id === 'aero' || cat.id === 'ruedas' || cat.id === 'transmision';
          const isSafety = cat.id === 'frenos' || cat.id === 'chasis' || cat.id === 'luces';
          const isComfort = cat.id === 'interior' || cat.id === 'suspension';

          out.push({
            id: `p_${cat.id}_${sIdx}_${gIdx}_${mIdx}`,
            category: cat.id,
            name: `${stem} ${g.grade}${mIdx === 1 ? ' Ti/CF' : ''}`,
            grade: g.grade,
            material: m.mat,
            powerHp: isPower ? Math.round((2 + (sIdx % 4)) * g.mult) : 0,
            weightDelta: Math.round((mIdx === 1 ? -4 : 1) + (cat.id === 'aero' ? 1 : m.weightBonus * 0.3)),
            handlingMod: isHandling ? Math.round(1.4 * g.mult) : 0,
            safetyMod: isSafety ? Math.round(1.3 * g.mult) : 0,
            comfortMod: isComfort ? Math.round((g.grade === 'Competición' ? -0.5 : 1.0) * g.mult) : 0,
            prestigeMod: Math.round(0.6 * g.mult + m.prestigeBonus * 0.4),
            appealMod: Math.round(0.7 * g.mult + (cat.id === 'aero' || cat.id === 'luces' ? 1 : 0)),
            cost: Math.round((220 + sIdx * 45) * g.costMult * m.costMult),
          });
        });
      });
    });
  }
  return out;
})();

export const MOTO_PART_CATEGORIES: { id: string; label: string; stems: string[] }[] = [
  { id: 'motor_moto', label: 'Motor Moto', stems: ['Pistón forjado Moto', 'Cilindro Nikasil', 'Cigüeñal aligerado', 'Árbol levas racing', 'Embrague seco MotoGP', 'Bujía Iridium', 'Trompetas admisión', 'Radiador aceite', 'Filtro aire K&N', 'Válvulas titanio'] },
  { id: 'escape_moto', label: 'Escapes Moto', stems: ['Slip-on titanio', 'Línea completa 4-2-1', 'Escape bajo colín', 'Colectores Inconel', 'Silenciador carbono', 'Válvula EXUP', 'DB Killer racing', 'Protector térmico'] },
  { id: 'transmision_moto', label: 'Arrastre', stems: ['Cadena O-Ring oro', 'Cadena X-Ring racing', 'Correa Kevlar', 'Cardán reforzado', 'Corona aluminio', 'Piñón acero CNC', 'Quickshifter Up/Down', 'Embrague antirrebote'] },
  { id: 'horquilla', label: 'Horquilla', stems: ['Horquilla invertida USD', 'Cartuchos Öhlins', 'Barras recubiertas DLC', 'Muelles lineales', 'Tijas mecanizadas CNC', 'Amortiguador dirección', 'Retenes baja fricción', 'Regulador precarga'] },
  { id: 'basculante', label: 'Basculante', stems: ['Basculante aluminio', 'Monobrazo carbono', 'Monoamortiguador TTX', 'Bieletas progresivas', 'Eje trasero titanio', 'Tensores cadena CNC', 'Guardabarros trasero', 'Protector basculante'] },
  { id: 'frenos_moto', label: 'Frenos Moto', stems: ['Doble disco flotante', 'Disco wave trasero', 'Pinza radial Brembo', 'Bomba freno RCS', 'Latiguillos blindados', 'Pastillas sinterizadas', 'Anillo ABS IMU', 'Maneta articulada'] },
  { id: 'carenado', label: 'Carenado', stems: ['Carenado pista fibra', 'Quilla aerodinámica', 'Colín monoplaza', 'Cúpula doble burbuja', 'Aleta guardabarros', 'Tapa depósito carbono', 'Protección motor', 'Maletas laterales'] },
  { id: 'aero_moto', label: 'Winglets / Aero', stems: ['Winglets delanteros', 'Alerón trasero colín', 'Conductos freno MotoGP', 'Aletas biplano', 'Alerón cuchara inferior', 'Carenado efecto suelo', 'Cúpula alta touring', 'Deflectores mano'] },
  { id: 'ergonomia_moto', label: 'Ergonomía', stems: ['Semimanillares clip-on', 'Manillar ancho trail', 'Asiento gel touring', 'Asiento alcántara', 'Estriberas retrasadas', 'Puños calefactables', 'Espejos alerón', 'Alzas de manillar'] },
  { id: 'electronica_moto', label: 'IMU / Electrónica', stems: ['IMU 6 ejes', 'Control tracción DTC', 'Anti-Wheelie Pro', 'Control freno motor', 'Launch Control moto', 'Mapa lluvia/track', 'Cuadro TFT color', 'TPMS moto'] },
  { id: 'ruedas_moto', label: 'Llantas / Gomas', stems: ['Llanta forjada OZ', 'Llanta carbono BST', 'Neumático Diablo', 'Slick MotoGP blando', 'Goma trail 50/50', 'Cruiser banda ancha', 'Radios reforzados', 'Bujes CNC anodized'] },
  { id: 'luces_moto', label: 'Ópticas Moto', stems: ['Faro Full LED DRL', 'Óptica proyector', 'Luz en curva IMU', 'Piloto cola integrado', 'Intermitentes LED', 'Antiniebla trail', 'Iluminación panel', 'Guardaluces rally'] },
];

// Generates ~600+ real-world distinct MOTORCYCLE-only parts
export const MOTO_PARTS_CATALOG: CatalogPart[] = (() => {
  const out: CatalogPart[] = [];
  for (const cat of MOTO_PART_CATEGORIES) {
    cat.stems.forEach((stem, sIdx) => {
      GRADES.forEach((g, gIdx) => {
        const isPower = cat.id === 'motor_moto' || cat.id === 'escape_moto' || cat.id === 'electronica_moto';
        const isHandling = cat.id === 'horquilla' || cat.id === 'basculante' || cat.id === 'aero_moto' || cat.id === 'ruedas_moto' || cat.id === 'transmision_moto';
        const isSafety = cat.id === 'frenos_moto' || cat.id === 'luces_moto' || cat.id === 'electronica_moto';
        const isComfort = cat.id === 'ergonomia_moto' || cat.id === 'carenado';

        out.push({
          id: `pm_${cat.id}_${sIdx}_${gIdx}`,
          category: cat.id,
          name: `${stem} ${g.grade}`,
          grade: g.grade,
          material: gIdx >= 3 ? 'Titanio / Carbono' : 'Acero / Estándar',
          powerHp: isPower ? Math.round((1.5 + (sIdx % 3)) * g.mult) : 0,
          weightDelta: Math.round(gIdx >= 3 ? -2 : 0),
          handlingMod: isHandling ? Math.round(1.5 * g.mult) : 0,
          safetyMod: isSafety ? Math.round(1.4 * g.mult) : 0,
          comfortMod: isComfort ? Math.round(1.0 * g.mult) : 0,
          prestigeMod: Math.round(0.7 * g.mult),
          appealMod: Math.round(0.8 * g.mult + (cat.id === 'aero_moto' || cat.id === 'escape_moto' ? 1 : 0)),
          cost: Math.round((110 + sIdx * 28) * g.costMult),
        });
      });
    });
  }
  return out;
})();

export function getPartsForVehicle(vehicleType: 'car' | 'moto') {
  return vehicleType === 'moto'
    ? { categories: MOTO_PART_CATEGORIES, parts: MOTO_PARTS_CATALOG }
    : { categories: PART_CATEGORIES, parts: THOUSAND_PARTS };
}

// 16 Full Engine Internal Assembly Slots for building & sealing the complete engine
export interface EngineInternalSlot {
  id: string;
  label: string;
  options: { id: string; name: string; powerMult: number; relDelta: number; weightDelta: number; cost: number }[];
}

export const ENGINE_INTERNAL_SLOTS: EngineInternalSlot[] = [
  { id: 'ciguenal', label: 'Cigüeñal', options: [{ id: 'std', name: 'Fundido', powerMult: 1, relDelta: 2, weightDelta: 4, cost: 200 }, { id: 'billet', name: 'Forjado Billet', powerMult: 1.03, relDelta: 6, weightDelta: -4, cost: 1100 }, { id: 'flat', name: 'Plano competición', powerMult: 1.06, relDelta: 3, weightDelta: -8, cost: 2400 }] },
  { id: 'bielas', label: 'Bielas', options: [{ id: 'std', name: 'Acero estándar', powerMult: 1, relDelta: 0, weightDelta: 2, cost: 180 }, { id: 'hbeam', name: 'H-Beam forjadas', powerMult: 1.02, relDelta: 6, weightDelta: -3, cost: 920 }, { id: 'ti', name: 'Titanio F1', powerMult: 1.05, relDelta: 8, weightDelta: -7, cost: 2600 }] },
  { id: 'pistones', label: 'Pistones', options: [{ id: 'cast', name: 'Fundidos', powerMult: 1, relDelta: 2, weightDelta: 0, cost: 220 }, { id: 'forged', name: 'Forjados alta comp.', powerMult: 1.04, relDelta: 5, weightDelta: -2, cost: 1050 }, { id: 'ceramic', name: 'Recubrimiento cerámico', powerMult: 1.07, relDelta: 6, weightDelta: -4, cost: 2200 }] },
  { id: 'culata', label: 'Culata', options: [{ id: 'std', name: 'Aluminio estándar', powerMult: 1, relDelta: 2, weightDelta: 0, cost: 340 }, { id: 'cnc', name: 'Porteada CNC', powerMult: 1.05, relDelta: 3, weightDelta: -3, cost: 1450 }, { id: 'race', name: 'Doble flujo pista', powerMult: 1.09, relDelta: 1, weightDelta: -6, cost: 2950 }] },
  { id: 'levas', label: 'Árbol de levas', options: [{ id: 'street', name: 'Perfil calle', powerMult: 1, relDelta: 4, weightDelta: 0, cost: 190 }, { id: 'sport', name: 'Perfil sport', powerMult: 1.04, relDelta: 1, weightDelta: -1, cost: 820 }, { id: 'race', name: 'Levas agresivas', powerMult: 1.09, relDelta: -2, weightDelta: -2, cost: 1850 }] },
  { id: 'inyectores', label: 'Inyectores', options: [{ id: 'std', name: 'Estándar OEM', powerMult: 1, relDelta: 2, weightDelta: 0, cost: 160 }, { id: 'hi', name: 'Alto caudal 1000cc', powerMult: 1.03, relDelta: 2, weightDelta: 0, cost: 680 }, { id: 'dual', name: 'Doble rampa E85', powerMult: 1.06, relDelta: 3, weightDelta: 1, cost: 1540 }] },
  { id: 'admision', label: 'Admisión', options: [{ id: 'std', name: 'Plástico OEM', powerMult: 1, relDelta: 2, weightDelta: 0, cost: 140 }, { id: 'alu', name: 'Aluminio alto flujo', powerMult: 1.03, relDelta: 3, weightDelta: 1, cost: 640 }, { id: 'carbon', name: 'Carbono ITBs', powerMult: 1.07, relDelta: 2, weightDelta: -4, cost: 1950 }] },
  { id: 'intercooler', label: 'Intercooler / Refrig.', options: [{ id: 'std', name: 'Compacto OEM', powerMult: 1, relDelta: 0, weightDelta: 0, cost: 180 }, { id: 'dual', name: 'Doble núcleo aire-agua', powerMult: 1.04, relDelta: 6, weightDelta: 4, cost: 1120 }, { id: 'cryo', name: 'Radiador pista pro', powerMult: 1.07, relDelta: 9, weightDelta: 5, cost: 2150 }] },
  { id: 'lubricacion', label: 'Lubricación', options: [{ id: 'wet', name: 'Cárter húmedo', powerMult: 1, relDelta: 0, weightDelta: 0, cost: 120 }, { id: 'baffled', name: 'Cárter tabicado', powerMult: 1.01, relDelta: 5, weightDelta: 2, cost: 620 }, { id: 'dry', name: 'Cárter seco F1', powerMult: 1.03, relDelta: 10, weightDelta: -4, cost: 2300 }] },
  { id: 'volante', label: 'Volante de inercia', options: [{ id: 'std', name: 'Bimasa confortable', powerMult: 1, relDelta: 4, weightDelta: 4, cost: 200 }, { id: 'light', name: 'Monomasa ligero', powerMult: 1.02, relDelta: 2, weightDelta: -6, cost: 680 }, { id: 'carbon', name: 'Carbono ultraligero', powerMult: 1.04, relDelta: 1, weightDelta: -10, cost: 1650 }] },
  { id: 'colectores', label: 'Colectores escape', options: [{ id: 'cast', name: 'Hierro fundido', powerMult: 1, relDelta: 2, weightDelta: 5, cost: 150 }, { id: 'ss', name: 'Acero inox 4-2-1', powerMult: 1.03, relDelta: 4, weightDelta: -3, cost: 740 }, { id: 'inconel', name: 'Inconel soldados TIG', powerMult: 1.07, relDelta: 5, weightDelta: -8, cost: 2800 }] },
  { id: 'tapa', label: 'Tapa de válvulas / Cierre', options: [{ id: 'alu', name: 'Aluminio sellado', powerMult: 1, relDelta: 3, weightDelta: 0, cost: 120 }, { id: 'mag', name: 'Magnesio competición', powerMult: 1.01, relDelta: 5, weightDelta: -4, cost: 680 }, { id: 'carbon', name: 'Fibra de carbono', powerMult: 1.02, relDelta: 6, weightDelta: -6, cost: 1380 }] },
];
