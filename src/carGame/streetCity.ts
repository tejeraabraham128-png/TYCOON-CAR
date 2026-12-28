// Open-world city map (6,400 x 6,400 world units, ~1 unit = 1 meter scale feel)
// Carefully designed for high-speed runs, downtown cruising, roundabout drifting, park & coast.

export const WORLD_SIZE = 6400;
export const COAST_X = 680; // Ocean west of x=680, beach strip between 680 and 860

export type DistrictId =
  | 'costa'
  | 'centro'
  | 'avenida'
  | 'parque'
  | 'residencial'
  | 'puerto'
  | 'autopista';

export const DISTRICT_LABELS: Record<DistrictId, string> = {
  costa: 'Autopista Costera',
  centro: 'Centro Financiero',
  avenida: 'Avenida Principal',
  parque: 'Parque Central',
  residencial: 'Barrio Jardín',
  puerto: 'Recta del Puerto',
  autopista: 'Periférico Norte',
};

export interface RoadSegment {
  id: string;
  orientation: 'h' | 'v';
  // Centerline coordinate on perpendicular axis (y for 'h', x for 'v')
  axis: number;
  start: number;
  end: number;
  width: number;
  lanes: number; // total lanes (half each direction)
  hasMedian?: boolean;
  speedLimit: number;
  kind: 'highway' | 'avenue' | 'street';
}

export interface Roundabout {
  x: number;
  y: number;
  innerRadius: number;
  outerRadius: number;
}

export interface Building {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  height: number; // 2.5D parallax extrusion height
  style: 'glass' | 'stone' | 'terracotta' | 'industrial' | 'modern' | 'house';
  roofColor: string;
  wallColor: string;
  windowTint: string;
  hasHelipad?: boolean;
  hasSkylight?: boolean;
  hasPool?: boolean;
}

export interface Tree {
  x: number;
  y: number;
  r: number;
  kind: 'oak' | 'palm' | 'cypress';
  shade: number;
}

export interface ParkZone {
  x: number;
  y: number;
  w: number;
  h: number;
  pond?: { cx: number; cy: number; rx: number; ry: number };
}

export interface SpeedTrap {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  orientation: 'h' | 'v';
}

export interface StreetLight {
  x: number;
  y: number;
  side: 'n' | 's' | 'e' | 'w';
}

export interface CityData {
  roads: RoadSegment[];
  roundabout: Roundabout;
  buildings: Building[];
  trees: Tree[];
  parks: ParkZone[];
  speedTraps: SpeedTrap[];
  streetLights: StreetLight[];
  piers: { x: number; y: number; w: number; h: number }[];
  dockContainers: { x: number; y: number; w: number; h: number; color: string }[];
  spawn: { x: number; y: number; angle: number };
}

// Deterministic seeded RNG so city is identical every load
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildCity(): CityData {
  const rng = makeRng(20261227);

  // Clean wide urban grid with real highway loop & 2.8+ km Dockyard/South speed straight!
  const roads: RoadSegment[] = [
    // Coastal Highway (west north-south) — 6 lanes divided
    { id: 'coast_hwy', orientation: 'v', axis: 1080, start: 260, end: 5980, width: 156, lanes: 6, hasMedian: true, speedLimit: 140, kind: 'highway' },

    // North Ring Freeway
    { id: 'north_ring', orientation: 'h', axis: 560, start: 1002, end: 5960, width: 148, lanes: 6, hasMedian: true, speedLimit: 150, kind: 'highway' },

    // Grand Central Boulevard (east-west main spine passing through roundabout)
    { id: 'central_blvd', orientation: 'h', axis: 2600, start: 1002, end: 5960, width: 132, lanes: 4, hasMedian: true, speedLimit: 90, kind: 'avenue' },

    // South Speedway / Recta del Puerto (unobstructed mega straight for 400+ km/h runs!)
    { id: 'port_straight', orientation: 'h', axis: 5400, start: 1002, end: 6040, width: 184, lanes: 6, hasMedian: true, speedLimit: 350, kind: 'highway' },

    // Secondary East-West avenues
    { id: 'ew_1400', orientation: 'h', axis: 1420, start: 1080, end: 5800, width: 88, lanes: 4, speedLimit: 60, kind: 'street' },
    { id: 'ew_3600', orientation: 'h', axis: 3600, start: 1080, end: 5800, width: 92, lanes: 4, speedLimit: 70, kind: 'street' },
    { id: 'ew_4520', orientation: 'h', axis: 4520, start: 1080, end: 5800, width: 96, lanes: 4, speedLimit: 80, kind: 'avenue' },

    // North-South streets & East Ring Highway
    { id: 'ns_1980', orientation: 'v', axis: 1980, start: 560, end: 5400, width: 92, lanes: 4, speedLimit: 60, kind: 'street' },
    { id: 'ns_2960', orientation: 'v', axis: 2960, start: 560, end: 5400, width: 120, lanes: 4, hasMedian: true, speedLimit: 80, kind: 'avenue' },
    { id: 'ns_3940', orientation: 'v', axis: 3940, start: 560, end: 5400, width: 92, lanes: 4, speedLimit: 60, kind: 'street' },
    { id: 'ns_4920', orientation: 'v', axis: 4920, start: 560, end: 5400, width: 92, lanes: 4, speedLimit: 70, kind: 'street' },
    { id: 'east_ring', orientation: 'v', axis: 5800, start: 486, end: 5492, width: 148, lanes: 6, hasMedian: true, speedLimit: 150, kind: 'highway' },
  ];

  const roundabout: Roundabout = {
    x: 2960,
    y: 2600,
    innerRadius: 96,
    outerRadius: 215,
  };

  // Wooden coastal piers jutting out into the ocean
  const piers = [
    { x: 380, y: 1740, w: 340, h: 68 },
    { x: 430, y: 3180, w: 290, h: 56 },
    { x: 410, y: 4680, w: 310, h: 64 },
  ];

  // Central Park + Coastal Promenade greens
  const parks: ParkZone[] = [
    {
      x: 3045,
      y: 1490,
      w: 825,
      h: 1020,
      pond: { cx: 3470, cy: 1990, rx: 195, ry: 128 },
    },
    {
      x: 3045,
      y: 2690,
      w: 825,
      h: 840,
    },
    {
      x: 840,
      y: 520,
      w: 140,
      h: 5300,
    },
  ];

  const buildings: Building[] = [];
  const trees: Tree[] = [];
  const dockContainers: { x: number; y: number; w: number; h: number; color: string }[] = [];

  const glassWalls = ['#2d3c4d', '#33485c', '#263645', '#3b5064', '#2c3d47'];
  const glassRoofs = ['#465564', '#505e6b', '#3f4c58', '#5c6a76'];
  const stoneWalls = ['#b7aea0', '#a99f91', '#c2b9aa', '#9b958b'];
  const stoneRoofs = ['#7d7973', '#8c867e', '#6f6b66', '#928a7f'];
  const houseRoofs = ['#9d5840', '#8d4c39', '#6e7378', '#5f6468', '#a96848', '#7d6e62'];
  const houseWalls = ['#dcd6cb', '#d4cec2', '#e2ddd4', '#cfc8bc', '#c8c3ba'];
  const indRoofs = ['#5a6065', '#4c5258', '#686d70', '#51575c'];
  const indWalls = ['#8c9094', '#7f8387', '#9aa0a4'];

  const isInsideRoadOrRoundabout = (x: number, y: number, w: number, h: number, pad = 26) => {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const distR = Math.hypot(cx - roundabout.x, cy - roundabout.y);
    if (distR < roundabout.outerRadius + Math.hypot(w, h) * 0.5 + 18) return true;
    for (const r of roads) {
      const half = r.width / 2 + pad;
      if (r.orientation === 'h') {
        if (x + w > r.start - pad && x < r.end + pad && y + h > r.axis - half && y < r.axis + half) return true;
      } else {
        if (y + h > r.start - pad && y < r.end + pad && x + w > r.axis - half && x < r.axis + half) return true;
      }
    }
    return false;
  };

  // Block definitions between vertical & horizontal roads
  const vRanges: [number, number][] = [
    [1200, 1900],
    [2060, 2860],
    [3060, 3860],
    [4020, 4840],
    [5000, 5690],
  ];
  const hRanges: [number, number][] = [
    [680, 1340],
    [1500, 2500],
    [2700, 3520],
    [3680, 4430],
    [4600, 5260],
  ];

  let bIdx = 0;
  for (let vi = 0; vi < vRanges.length; vi++) {
    for (let hi = 0; hi < hRanges.length; hi++) {
      const [bx0, bx1] = vRanges[vi];
      const [by0, by1] = hRanges[hi];

      // Skip Central Park blocks
      if (vi === 2 && (hi === 1 || hi === 2)) continue;

      // Determine district style per block
      const isDowntown = (vi <= 1 && hi <= 2) || (vi === 2 && hi === 0);
      const isPort = hi === 4 || (vi === 4 && hi >= 3);
      const isResidential = !isDowntown && !isPort;

      const bw = bx1 - bx0;
      const bh = by1 - by0;

      if (isDowntown) {
        // Architectural skyscrapers & mid-rise offices with courtyard setbacks
        const cols = 2 + (rng() > 0.45 ? 1 : 0);
        const rows = 2 + (rng() > 0.45 ? 1 : 0);
        const pad = 28;
        const cellW = (bw - pad * (cols + 1)) / cols;
        const cellH = (bh - pad * (rows + 1)) / rows;
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const w = cellW * (0.76 + rng() * 0.22);
            const h = cellH * (0.76 + rng() * 0.22);
            const x = bx0 + pad + c * (cellW + pad) + (cellW - w) / 2;
            const y = by0 + pad + r * (cellH + pad) + (cellH - h) / 2;
            if (isInsideRoadOrRoundabout(x, y, w, h, 28)) continue;
            const glass = rng() > 0.38;
            const height = 34 + rng() * 78;
            buildings.push({
              id: `dt_${bIdx++}`,
              x,
              y,
              w,
              h,
              height,
              style: glass ? 'glass' : 'stone',
              roofColor: glass
                ? glassRoofs[Math.floor(rng() * glassRoofs.length)]
                : stoneRoofs[Math.floor(rng() * stoneRoofs.length)],
              wallColor: glass
                ? glassWalls[Math.floor(rng() * glassWalls.length)]
                : stoneWalls[Math.floor(rng() * stoneWalls.length)],
              windowTint: glass ? '#9ec6e8' : '#e6dcc8',
              hasHelipad: glass && height > 86 && rng() > 0.65,
              hasSkylight: !glass && rng() > 0.6,
            });
          }
        }
        // Street corner trees
        for (let i = 0; i < 4; i++) {
          const tx = bx0 + 18 + rng() * (bw - 36);
          const ty = by0 + 18 + rng() * (bh - 36);
          if (!buildings.some((b) => tx > b.x - 18 && tx < b.x + b.w + 18 && ty > b.y - 18 && ty < b.y + b.h + 18)) {
            trees.push({ x: tx, y: ty, r: 16 + rng() * 9, kind: 'oak', shade: rng() });
          }
        }
      } else if (isPort) {
        // Long industrial warehouses + colorful shipping container rows
        const w1 = bw * 0.56;
        const h1 = bh * 0.38;
        const wx = bx0 + 26;
        const wy = by0 + 26;
        if (!isInsideRoadOrRoundabout(wx, wy, w1, h1, 30)) {
          buildings.push({
            id: `ind_${bIdx++}`,
            x: wx,
            y: wy,
            w: w1,
            h: h1,
            height: 22 + rng() * 14,
            style: 'industrial',
            roofColor: indRoofs[Math.floor(rng() * indRoofs.length)],
            wallColor: indWalls[Math.floor(rng() * indWalls.length)],
            windowTint: '#c9d4dc',
          });
        }
        // Container stacks
        const containerColors = ['#9e3b2e', '#28527a', '#3b6e52', '#b8762c', '#5b5e63'];
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 3; col++) {
            const cx = bx0 + 40 + col * 118;
            const cy = by0 + h1 + 65 + row * 48;
            if (cx + 96 < bx1 - 24 && cy + 28 < by1 - 28 && rng() > 0.2) {
              dockContainers.push({
                x: cx,
                y: cy,
                w: 94,
                h: 30,
                color: containerColors[Math.floor(rng() * containerColors.length)],
              });
            }
          }
        }
        if (rng() > 0.35 && bw > 550) {
          const sx = bx1 - 240;
          const sy = by0 + 36;
          if (!isInsideRoadOrRoundabout(sx, sy, 200, 140, 28)) {
            buildings.push({
              id: `ind_${bIdx++}`,
              x: sx,
              y: sy,
              w: 196,
              h: 138,
              height: 20,
              style: 'industrial',
              roofColor: '#4c5258',
              wallColor: '#7f8387',
              windowTint: '#c9d4dc',
              hasSkylight: true,
            });
          }
        }
      } else {
        // Warm Mediterranean/European residential neighborhood with villas, hedges & pools
        const cols = 3;
        const rows = 3;
        const cellW = (bw - 60) / cols;
        const cellH = (bh - 60) / rows;
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const w = cellW * (0.58 + rng() * 0.16);
            const h = cellH * (0.54 + rng() * 0.18);
            const x = bx0 + 30 + c * cellW + (cellW - w) * (0.3 + rng() * 0.4);
            const y = by0 + 30 + r * cellH + (cellH - h) * (0.3 + rng() * 0.4);
            if (isInsideRoadOrRoundabout(x, y, w, h, 32)) continue;
            buildings.push({
              id: `res_${bIdx++}`,
              x,
              y,
              w,
              h,
              height: 15 + rng() * 14,
              style: 'house',
              roofColor: houseRoofs[Math.floor(rng() * houseRoofs.length)],
              wallColor: houseWalls[Math.floor(rng() * houseWalls.length)],
              windowTint: '#d6e3ef',
              hasPool: rng() > 0.62,
            });
            // Yard trees
            if (rng() > 0.25) {
              trees.push({
                x: x + w + 18,
                y: y + h * 0.5,
                r: 14 + rng() * 10,
                kind: rng() > 0.4 ? 'oak' : 'cypress',
                shade: rng(),
              });
            }
          }
        }
      }
    }
  }

  // Lush trees inside Central Park (avoiding the pond)
  for (let i = 0; i < 160; i++) {
    const p = i < 95 ? parks[0] : parks[1];
    const tx = p.x + 36 + rng() * (p.w - 72);
    const ty = p.y + 36 + rng() * (p.h - 72);
    if (p.pond) {
      const dx = (tx - p.pond.cx) / (p.pond.rx + 36);
      const dy = (ty - p.pond.cy) / (p.pond.ry + 36);
      if (dx * dx + dy * dy < 1) continue;
    }
    trees.push({
      x: tx,
      y: ty,
      r: 20 + rng() * 16,
      kind: rng() > 0.25 ? 'oak' : 'cypress',
      shade: rng(),
    });
  }

  // Palm trees along the coastal boardwalk & beach
  for (let y = 340; y < 5900; y += 118) {
    if (Math.abs(y - 1774) < 55 || Math.abs(y - 3208) < 55 || Math.abs(y - 4712) < 55) continue;
    trees.push({ x: 928 + (rng() - 0.5) * 20, y, r: 22 + rng() * 6, kind: 'palm', shade: rng() });
    if (rng() > 0.35) {
      trees.push({ x: 830 + (rng() - 0.5) * 40, y: y + 52, r: 19 + rng() * 6, kind: 'palm', shade: rng() });
    }
  }

  // Streetlights along major avenues & highways
  const streetLights: StreetLight[] = [];
  for (let y = 680; y <= 5820; y += 260) {
    streetLights.push({ x: 1080 - 92, y, side: 'w' });
    streetLights.push({ x: 1080 + 92, y, side: 'e' });
    streetLights.push({ x: 5800 - 88, y, side: 'w' });
    streetLights.push({ x: 5800 + 88, y, side: 'e' });
  }
  for (let x = 1280; x <= 5760; x += 260) {
    streetLights.push({ x, y: 2600 - 82, side: 'n' });
    streetLights.push({ x, y: 2600 + 82, side: 's' });
    streetLights.push({ x, y: 5400 - 108, side: 'n' });
    streetLights.push({ x, y: 5400 + 108, side: 's' });
    streetLights.push({ x, y: 560 - 88, side: 'n' });
    streetLights.push({ x, y: 560 + 88, side: 's' });
  }

  // 5 Speed Traps (Radars) for top-speed testing across the city
  const speedTraps: SpeedTrap[] = [
    { id: 'radar_puerto', label: 'Recta del Puerto', x: 3800, y: 5400, radius: 112, orientation: 'h' },
    { id: 'radar_costa', label: 'Autopista Costera', x: 1080, y: 3150, radius: 98, orientation: 'v' },
    { id: 'radar_norte', label: 'Periférico Norte', x: 3500, y: 560, radius: 96, orientation: 'h' },
    { id: 'radar_este', label: 'Autopista Este', x: 5800, y: 2900, radius: 96, orientation: 'v' },
    { id: 'radar_avenida', label: 'Avenida Principal', x: 2050, y: 2600, radius: 88, orientation: 'h' },
  ];

  // Spawn right on Central Boulevard facing the Grand Roundabout with clear sightline!
  return {
    roads,
    roundabout,
    buildings,
    trees,
    parks,
    speedTraps,
    streetLights,
    piers,
    dockContainers,
    spawn: { x: 2150, y: 2634, angle: 0 },
  };
}

export function getDistrictAt(x: number, y: number): DistrictId {
  if (x < 1260) return 'costa';
  if (y < 820) return 'autopista';
  if (y > 4980) return 'puerto';
  if (x > 3020 && x < 3920 && y > 1460 && y < 3560) return 'parque';
  if (Math.abs(y - 2600) < 200 || Math.hypot(x - 2960, y - 2600) < 260) return 'avenida';
  if (x < 3020 && y < 3620) return 'centro';
  return 'residencial';
}

export function isOnAsphalt(city: CityData, x: number, y: number): boolean {
  const dr = Math.hypot(x - city.roundabout.x, y - city.roundabout.y);
  if (dr >= city.roundabout.innerRadius && dr <= city.roundabout.outerRadius) return true;
  for (const r of city.roads) {
    const hw = r.width / 2 + 4;
    if (r.orientation === 'h') {
      if (x >= r.start - 4 && x <= r.end + 4 && Math.abs(y - r.axis) <= hw) return true;
    } else {
      if (y >= r.start - 4 && y <= r.end + 4 && Math.abs(x - r.axis) <= hw) return true;
    }
  }
  return false;
}

export function isOnGrassOrSand(city: CityData, x: number, y: number): 'sand' | 'grass' | null {
  if (x < COAST_X + 185 && x >= COAST_X) return 'sand';
  for (const p of city.parks) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return 'grass';
  }
  return null;
}

export function getNearestRoadSpawn(city: CityData, x: number, y: number): { x: number; y: number; angle: number } {
  let best = city.spawn;
  let bestDist = Infinity;
  for (const r of city.roads) {
    if (r.orientation === 'h') {
      const cx = Math.max(r.start + 120, Math.min(r.end - 120, x));
      const cy = r.axis + r.width * 0.22;
      const d = Math.hypot(x - cx, y - cy);
      if (d < bestDist) {
        bestDist = d;
        best = { x: cx, y: cy, angle: 0 };
      }
    } else {
      const cy = Math.max(r.start + 120, Math.min(r.end - 120, y));
      const cx = r.axis + r.width * 0.22;
      const d = Math.hypot(x - cx, y - cy);
      if (d < bestDist) {
        bestDist = d;
        best = { x: cx, y: cy, angle: -Math.PI / 2 };
      }
    }
  }
  return best;
}
