import {
  COAST_X,
  getDistrictAt,
  getNearestRoadSpawn,
  isOnAsphalt,
  isOnGrassOrSand,
  WORLD_SIZE,
  type CityData,
  type DistrictId,
} from './streetCity';
import type { CarDraft, CarRenderKey, CarSpecs, EngineLayout } from './types';

export type TimeOfDay = 'day' | 'sunset' | 'night';
export type CameraZoom = 'close' | 'medium' | 'far';

export interface StreetVehicleConfig {
  id: string;
  name: string;
  draft: CarDraft;
  specs: CarSpecs;
  engineLayout: EngineLayout;
  engineName: string;
  renderKey: CarRenderKey;
  hasBuiltInSpoiler: boolean;
}

export interface InputState {
  throttle: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  handbrake: boolean;
  boost: boolean;
}

export interface SkidMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
  width: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  kind: 'smoke' | 'dust' | 'spark' | 'flame';
}

export interface TrafficCar {
  x: number;
  y: number;
  angle: number;
  speed: number;
  targetSpeed: number;
  roadIdx: number;
  dir: 1 | -1;
  laneOffset: number;
  length: number;
  width: number;
  color: string;
  kind: 'sedan' | 'suv' | 'taxi' | 'van' | 'coupe';
}

export interface StreetRecords {
  topSpeedKmh: number;
  bestZeroToHundredS: number | null;
  traps: Record<string, number>;
}

export interface StreetEventBanner {
  id: number;
  title: string;
  detail: string;
  kind: 'radar' | 'accel' | 'record';
  ttl: number;
}

export interface StreetSnapshot {
  speedKmh: number;
  rpm: number;
  maxRpm: number;
  gear: number; // -1 = R, 0 = N, 1..N
  totalGears: number;
  district: DistrictId;
  tripKm: number;
  peakSpeedKmh: number;
  lastZeroToHundred: number | null;
  accelRunning: boolean;
  accelElapsed: number;
  slip: number;
  onOffroad: boolean;
  boostCharge: number; // 0..100
  boosting: boolean;
  tireTempC: number;
  brakeTempC: number;
  engineTempC: number;
  banner: StreetEventBanner | null;
}

export interface StreetWorldState {
  // Player car state
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angularVel: number;
  steerAngle: number; // visual wheel steer radians
  speedMs: number;
  speedKmh: number;
  rpm: number;
  gear: number;
  shiftTimer: number;
  flameTimer: number;
  braking: boolean;
  reversing: boolean;
  slip: number;
  onOffroad: boolean;
  boostCharge: number;
  boosting: boolean;
  tireTempC: number;
  brakeTempC: number;
  engineTempC: number;
  // Camera state
  camX: number;
  camY: number;
  camZoom: number;
  shake: number;
  // Telemetry & records
  tripMeters: number;
  peakSpeedKmh: number;
  accelRunning: boolean;
  accelArmed: boolean;
  accelElapsed: number;
  lastZeroToHundred: number | null;
  banner: StreetEventBanner | null;
  bannerSeq: number;
  trapCooldowns: Record<string, number>;
  // Dynamic objects
  skids: SkidMark[];
  skidHead: number;
  particles: Particle[];
  traffic: TrafficCar[];
  prevRearLeft: { x: number; y: number } | null;
  prevRearRight: { x: number; y: number } | null;
  time: number;
  // Callbacks flags consumed per frame
  didShiftPop: boolean;
  didCrashIntensity: number;
  didRadarFlash: boolean;
  didTurboWhoosh: boolean;
}

const MAX_SKIDS = 520;
const RECORDS_KEY = 'velox_street_records_v1';

export function loadStreetRecords(): StreetRecords {
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<StreetRecords>;
      return {
        topSpeedKmh: typeof p.topSpeedKmh === 'number' ? p.topSpeedKmh : 0,
        bestZeroToHundredS: typeof p.bestZeroToHundredS === 'number' ? p.bestZeroToHundredS : null,
        traps: p.traps && typeof p.traps === 'object' ? p.traps : {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return { topSpeedKmh: 0, bestZeroToHundredS: null, traps: {} };
}

export function saveStreetRecords(rec: StreetRecords): void {
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(rec));
  } catch {
    // ignore storage errors
  }
}

export function getCarDimensions(renderKey: CarRenderKey): { length: number; width: number } {
  if (renderKey.startsWith('moto_')) return { length: 34, width: 15 };
  if (renderKey === 'pickup') return { length: 74, width: 32 };
  if (renderKey === 'suv' || renderKey === 'suv_boxy') return { length: 68, width: 32 };
  if (renderKey === 'hatchback') return { length: 56, width: 28 };
  if (renderKey === 'hyper_oval' || renderKey === 'wedge_v12' || renderKey === 'mega_track' || renderKey === 'race') {
    return { length: 66, width: 31 };
  }
  return { length: 64, width: 29 };
}

function makeTraffic(city: CityData): TrafficCar[] {
  const palette = [
    '#d8dce0', '#2f3842', '#707880', '#96342b', '#264463',
    '#4c594f', '#b4a996', '#3c3f42', '#e4e1d8', '#6b3e33',
  ];
  const cars: TrafficCar[] = [];
  let s = 918273;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const count = 38;
  for (let i = 0; i < count; i++) {
    const roadIdx = i % city.roads.length;
    const road = city.roads[roadIdx];
    const dir: 1 | -1 = rng() > 0.5 ? 1 : -1;
    const halfLanes = Math.max(1, Math.floor(road.lanes / 2));
    const laneIdx = Math.floor(rng() * halfLanes);
    const laneW = (road.width - (road.hasMedian ? 16 : 6)) / road.lanes;
    const offsetMag = (road.hasMedian ? 10 : 4) + laneW * (laneIdx + 0.5);
    // Right-hand traffic
    const laneOffset = road.orientation === 'h'
      ? (dir === 1 ? offsetMag : -offsetMag)
      : (dir === 1 ? -offsetMag : offsetMag);

    const pos = road.start + 180 + rng() * (road.end - road.start - 360);
    // Skip right on spawn spot
    const x = road.orientation === 'h' ? pos : road.axis + laneOffset;
    const y = road.orientation === 'h' ? road.axis + laneOffset : pos;
    if (Math.hypot(x - city.spawn.x, y - city.spawn.y) < 380) continue;

    const rKind = rng();
    const kind: TrafficCar['kind'] = rKind < 0.14
      ? 'taxi'
      : rKind < 0.30
        ? 'van'
        : rKind < 0.56
          ? 'suv'
          : rKind < 0.70
            ? 'coupe'
            : 'sedan';

    const dims =
      kind === 'van'
        ? { length: 68, width: 30 }
        : kind === 'suv'
          ? { length: 64, width: 30 }
          : kind === 'coupe'
            ? { length: 58, width: 27 }
            : { length: 60, width: 27 };

    const targetSpeed =
      road.kind === 'highway'
        ? 24 + rng() * 14 // ~86-137 km/h
        : road.kind === 'avenue'
          ? 14 + rng() * 8
          : 10 + rng() * 6;

    const angle =
      road.orientation === 'h'
        ? dir === 1 ? 0 : Math.PI
        : dir === 1 ? Math.PI / 2 : -Math.PI / 2;

    cars.push({
      x,
      y,
      angle,
      speed: targetSpeed * 0.85,
      targetSpeed,
      roadIdx,
      dir,
      laneOffset,
      length: dims.length,
      width: dims.width,
      color: kind === 'taxi' ? '#e3b232' : palette[Math.floor(rng() * palette.length)],
      kind,
    });
  }
  return cars;
}

export function createStreetWorldState(city: CityData): StreetWorldState {
  return {
    x: city.spawn.x,
    y: city.spawn.y,
    vx: 0,
    vy: 0,
    angle: city.spawn.angle,
    angularVel: 0,
    steerAngle: 0,
    speedMs: 0,
    speedKmh: 0,
    rpm: 950,
    gear: 1,
    shiftTimer: 0,
    flameTimer: 0,
    braking: false,
    reversing: false,
    slip: 0,
    onOffroad: false,
    boostCharge: 100,
    boosting: false,
    tireTempC: 32,
    brakeTempC: 32,
    engineTempC: 72,
    camX: city.spawn.x,
    camY: city.spawn.y,
    camZoom: 1.0,
    shake: 0,
    tripMeters: 0,
    peakSpeedKmh: 0,
    accelRunning: false,
    accelArmed: true,
    accelElapsed: 0,
    lastZeroToHundred: null,
    banner: null,
    bannerSeq: 1,
    trapCooldowns: {},
    skids: [],
    skidHead: 0,
    particles: [],
    traffic: makeTraffic(city),
    prevRearLeft: null,
    prevRearRight: null,
    time: 0,
    didShiftPop: false,
    didCrashIntensity: 0,
    didRadarFlash: false,
    didTurboWhoosh: false,
  };
}

function getZoomTarget(mode: CameraZoom, speedKmh: number): number {
  const base = mode === 'close' ? 1.24 : mode === 'far' ? 0.78 : 1.02;
  // Pull back smoothly as speed climbs so high-speed driving has great forward sightline
  const speedPullback = Math.min(0.32, Math.max(0, (speedKmh - 80) / 880));
  return Math.max(0.56, base - speedPullback);
}

// World-unit scale factor: 1 world unit ≈ 1/13.5 car scale -> visually crisp, fast-feeling speed!
// Moving at speedMs (real m/s) scaled by PIXELS_PER_METER gives authentic real-world speed sensation.
const PIXELS_PER_METER = 11.2;

export function stepStreetWorld(
  state: StreetWorldState,
  city: CityData,
  car: StreetVehicleConfig,
  input: InputState,
  cameraZoom: CameraZoom,
  records: StreetRecords,
  onNewRecord: (r: StreetRecords) => void,
  dt: number
): void {
  const clampedDt = Math.min(0.05, Math.max(0.001, dt));
  state.time += clampedDt;
  state.didShiftPop = false;
  state.didCrashIntensity = 0;
  state.didRadarFlash = false;
  state.didTurboWhoosh = false;

  const isMoto = car.renderKey.startsWith('moto_');
  const dims = getCarDimensions(car.renderKey);
  const topSpeedKmh = Math.max(115, Math.min(540, car.specs.topSpeedKmh || 210));
  const topSpeedMs = topSpeedKmh / 3.6;
  const zeroTo100 = Math.max(1.5, Math.min(18, car.specs.zeroToHundred || 7.5));
  const maxRpm = Math.max(4200, car.specs.maxRpm || 6800);
  const gears = Math.max(4, Math.min(8, car.draft.gears || 6));
  const brakingM = Math.max(24, Math.min(58, car.specs.braking100To0M || 38));
  const handlingNorm = Math.max(0.35, Math.min(1.5, (car.specs.handling || 65) / 80));
  const drivetrain = car.draft.drivetrainId || 'rwd';

  // Exact physics derived directly from the player's car specs ("que corra lo que es")!
  // Compute real low-end acceleration from 0-100 km/h (27.78 m/s / zeroTo100)
  const baseAccelMs2 = (27.78 / zeroTo100) * 1.12;
  const brakeDecelMs2 = (27.78 * 27.78) / (2 * brakingM);

  const cosA = Math.cos(state.angle);
  const sinA = Math.sin(state.angle);

  // Decompose velocity into car-local forward (f) and lateral (l) speed in real m/s
  let vFwd = state.vx * cosA + state.vy * sinA;
  let vLat = -state.vx * sinA + state.vy * cosA;

  const asphalt = isOnAsphalt(city, state.x, state.y);
  const ground = isOnGrassOrSand(city, state.x, state.y);
  state.onOffroad = !asphalt && ground !== null;
  const surfaceGrip = asphalt ? 1.0 : ground === 'sand' ? 0.58 : 0.72;
  const surfaceDrag = asphalt ? 0 : ground === 'sand' ? 0.24 : 0.14;

  // Real tire rubber thermodynamics (cold -> optimal sticky 80–104°C -> overheated grease >116°C)
  const tireTempFactor =
    state.tireTempC >= 74 && state.tireTempC <= 106
      ? 1.08
      : state.tireTempC > 116
        ? Math.max(0.84, 1.0 - (state.tireTempC - 116) * 0.008)
        : 0.94 + Math.min(0.14, Math.max(0, state.tireTempC - 30) / 360);
  const isCeramicBrakes =
    /ceramic|carbon/i.test(car.draft.frontBrakeId || '') || /ceramic|carbon/i.test(car.draft.rearBrakeId || '');
  const brakeFadeThreshold = isCeramicBrakes ? 760 : 500;
  const brakeThermalFactor =
    state.brakeTempC > brakeFadeThreshold
      ? Math.max(0.68, 1 - (state.brakeTempC - brakeFadeThreshold) / 680)
      : 1.0;

  // Steering input with smooth speed-sensitive wheel lock
  const steerTarget = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const steerSpeed = steerTarget === 0 ? 9.5 : 7.2;
  state.steerAngle += (steerTarget * 0.58 - state.steerAngle) * Math.min(1, steerSpeed * clampedDt);

  // Throttle / Brake / Reverse state
  let throttle = input.throttle ? 1 : 0;
  let braking = false;
  let reverseThrottle = 0;

  if (input.brake) {
    if (vFwd > 1.2) {
      braking = true;
    } else {
      reverseThrottle = 1;
    }
  }
  state.braking = braking || input.handbrake;
  state.reversing = reverseThrottle > 0 && vFwd <= 0.5;

  // Gear selection (automatic sporty shift matching car's actual top speed & gears!)
  const gearMaxSpeeds: number[] = [];
  for (let g = 1; g <= gears; g++) {
    // Realistic exponential gear spacing
    const frac = Math.pow(g / gears, 1.28);
    gearMaxSpeeds.push(topSpeedMs * frac);
  }

  let nextGear = state.gear;
  if (state.reversing || vFwd < -0.6) {
    nextGear = -1;
  } else if (Math.abs(vFwd) < 0.35 && !input.throttle && !input.brake) {
    nextGear = 1;
  } else {
    const absF = Math.max(0, vFwd);
    let g = 1;
    while (g < gears && absF > gearMaxSpeeds[g - 1] * 0.94) g++;
    nextGear = g;
  }

  if (nextGear !== state.gear) {
    if (nextGear > state.gear && state.gear >= 1 && throttle > 0 && car.engineLayout !== 'EV') {
      state.shiftTimer = 0.085;
      state.flameTimer = car.specs.powerHp > 420 ? 0.16 : 0.07;
      state.didShiftPop = true;
    }
    state.gear = nextGear;
  }

  if (state.shiftTimer > 0) state.shiftTimer = Math.max(0, state.shiftTimer - clampedDt);
  if (state.flameTimer > 0) state.flameTimer = Math.max(0, state.flameTimer - clampedDt);

  // RPM curve matching current gear
  const idleRpm = car.engineLayout === 'EV' ? 0 : 950;
  let targetRpm = idleRpm;
  if (state.gear === -1) {
    targetRpm = idleRpm + Math.min(1, Math.abs(vFwd) / 14) * (maxRpm * 0.65);
  } else {
    const gHigh = gearMaxSpeeds[Math.max(0, state.gear - 1)] || topSpeedMs;
    const gLow = state.gear <= 1 ? 0 : gearMaxSpeeds[state.gear - 2] * 0.56;
    const ratio = Math.max(0, Math.min(1.03, (vFwd - gLow) / Math.max(6, gHigh - gLow)));
    targetRpm = idleRpm + ratio * (maxRpm - idleRpm);
    if (throttle > 0 && vFwd < 1.2) {
      targetRpm = Math.max(targetRpm, maxRpm * 0.36);
    }
  }
  state.rpm += (targetRpm - state.rpm) * Math.min(1, 12 * clampedDt);

  // Turbo / Boost activation & recharge (works in both 3D and 2D!)
  const wasBoosting = state.boosting;
  const canBoost = input.boost && state.boostCharge > (wasBoosting ? 1.5 : 10) && !state.reversing && !state.braking;
  state.boosting = canBoost;
  if (canBoost) {
    if (!wasBoosting) state.didTurboWhoosh = true;
    state.boostCharge = Math.max(0, state.boostCharge - 32 * clampedDt);
    state.flameTimer = Math.max(state.flameTimer, 0.08);
    if (throttle < 0.8) throttle = 1;
  } else {
    const rechargeRate = input.handbrake || state.braking ? 26 : state.slip > 0.2 ? 22 : 14;
    state.boostCharge = Math.min(100, state.boostCharge + rechargeRate * clampedDt);
  }

  const effectiveTopMs = canBoost ? topSpeedMs * 1.18 : topSpeedMs;

  // Longitudinal acceleration curve (strong low-end pull tapering naturally to exact topSpeedMs!)
  const speedRatio = Math.max(0, Math.min(1.05, Math.abs(vFwd) / effectiveTopMs));
  // Smooth realistic aerodynamic drag balance so car hits EXACT topSpeedKmh cleanly
  const driveMult = (state.shiftTimer > 0 ? 0.18 : 1.0) * (canBoost ? 1.62 : 1.0);
  if (throttle > 0) {
    const torqueCurve = car.engineLayout === 'EV'
      ? Math.max(0.08, 1 - Math.pow(speedRatio, 2.2))
      : Math.max(0.06, (1 - Math.pow(speedRatio, 1.45)) * (0.86 + 0.18 * (state.rpm / maxRpm)));
    const gripCap = drivetrain === 'awd' ? 1.08 : drivetrain === 'rwd' ? 0.96 : 0.92;
    const accel = baseAccelMs2 * torqueCurve * gripCap * surfaceGrip * driveMult;
    vFwd += accel * clampedDt;
  }

  if (braking) {
    vFwd = Math.max(0, vFwd - brakeDecelMs2 * surfaceGrip * brakeThermalFactor * clampedDt);
  } else if (reverseThrottle > 0) {
    const revMax = Math.min(18, topSpeedMs * 0.24);
    if (vFwd > -revMax) {
      vFwd -= baseAccelMs2 * 0.55 * clampedDt;
    }
  }

  if (input.handbrake) {
    vFwd *= Math.pow(0.28, clampedDt);
  }

  // Rolling & aerodynamic drag
  const aeroDrag = 0.015 + 0.08 * speedRatio * speedRatio + surfaceDrag;
  vFwd *= Math.max(0, 1 - (throttle === 0 && reverseThrottle === 0 ? aeroDrag + 0.16 : aeroDrag * 0.35) * clampedDt);
  if (vFwd > effectiveTopMs) {
    vFwd += (effectiveTopMs - vFwd) * Math.min(1, 2.5 * clampedDt);
  }

  // Lateral grip & authentic drivetrain drift behavior (modulated by tire temp!)
  const isDrifting = input.handbrake || (Math.abs(vLat) > 4.5 && Math.abs(vFwd) > 8);
  const lateralGripBase =
    (drivetrain === 'awd' ? 9.4 : drivetrain === 'fwd' ? 8.2 : 7.6) *
    handlingNorm *
    surfaceGrip *
    tireTempFactor *
    (input.handbrake ? 0.28 : isDrifting ? 0.58 : 1.0);

  // Rotate car with velocity-aware steering rate + angular momentum decay from impacts
  const absSpeed = Math.abs(vFwd);
  const steerDir = vFwd >= -0.25 ? 1 : -1;
  const lowSpeedScale = Math.min(1, absSpeed / 7.5);
  const highSpeedDamp = 1 / (1 + Math.max(0, absSpeed - 22) * 0.017);
  const yawRate =
    state.steerAngle *
    steerDir *
    (isMoto ? 3.55 : 2.95) *
    handlingNorm *
    lowSpeedScale *
    highSpeedDamp *
    (input.handbrake ? 1.48 : 1.0);

  state.angularVel *= Math.exp(-5.5 * clampedDt);
  state.angle += (yawRate + state.angularVel) * clampedDt;

  // Gentle rear-wheel-drive kick-out under heavy throttle + turn
  if (drivetrain === 'rwd' && throttle > 0 && Math.abs(state.steerAngle) > 0.32 && vFwd > 14 && vFwd < 48) {
    vLat += -state.steerAngle * (car.specs.powerHp / 520) * 10.5 * clampedDt;
  }

  // Damp lateral slip by tire grip
  vLat *= Math.exp(-lateralGripBase * clampedDt);

  // Recombine to world velocity (real m/s)
  const nCos = Math.cos(state.angle);
  const nSin = Math.sin(state.angle);
  state.vx = vFwd * nCos - vLat * nSin;
  state.vy = vFwd * nSin + vLat * nCos;

  // Integrate position using world pixel scale
  const dx = state.vx * PIXELS_PER_METER * clampedDt;
  const dy = state.vy * PIXELS_PER_METER * clampedDt;
  state.x += dx;
  state.y += dy;
  state.tripMeters += Math.hypot(state.vx, state.vy) * clampedDt;

  // Ocean & map border clamp
  const minX = COAST_X + 26;
  const maxX = WORLD_SIZE - 80;
  const minY = 120;
  const maxY = WORLD_SIZE - 120;
  if (state.x < minX) {
    state.x = minX;
    state.vx = Math.abs(state.vx) * 0.25;
  } else if (state.x > maxX) {
    state.x = maxX;
    state.vx = -Math.abs(state.vx) * 0.25;
  }
  if (state.y < minY) {
    state.y = minY;
    state.vy = Math.abs(state.vy) * 0.25;
  } else if (state.y > maxY) {
    state.y = maxY;
    state.vy = -Math.abs(state.vy) * 0.25;
  }

  // Real 2-circle (front + rear bumper) oriented collision hull against buildings & roundabout!
  const carRadius = Math.max(10.5, dims.width * 0.52);
  const bumperOff = Math.max(0, dims.length * 0.28);
  const playerMass = Math.max(180, car.specs.weightKg || 1400);
  const rb = city.roundabout;
  const drb = Math.hypot(state.x - rb.x, state.y - rb.y);
  if (drb < rb.innerRadius + carRadius - 12) {
    const nx = (state.x - rb.x) / Math.max(1, drb);
    const ny = (state.y - rb.y) / Math.max(1, drb);
    state.x = rb.x + nx * (rb.innerRadius + carRadius - 12);
    state.y = rb.y + ny * (rb.innerRadius + carRadius - 12);
    const dot = state.vx * nx + state.vy * ny;
    if (dot < 0) {
      state.vx -= 1.32 * dot * nx;
      state.vy -= 1.32 * dot * ny;
      state.vx *= 0.65;
      state.vy *= 0.65;
      if (Math.abs(dot) > 4) {
        state.didCrashIntensity = Math.min(1, Math.abs(dot) / 34);
        state.shake = Math.min(9, Math.abs(dot) * 0.28);
      }
    }
  }

  for (const b of city.buildings) {
    // Test front and rear hull circles for accurate nose/tail corner impacts + spin torque
    for (const endSign of [1, -1]) {
      const px = state.x + nCos * bumperOff * endSign;
      const py = state.y + nSin * bumperOff * endSign;
      const cx = Math.max(b.x, Math.min(px, b.x + b.w));
      const cy = Math.max(b.y, Math.min(py, b.y + b.h));
      const bdx = px - cx;
      const bdy = py - cy;
      const distSq = bdx * bdx + bdy * bdy;
      if (distSq < carRadius * carRadius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = bdx / dist;
        const ny = bdy / dist;
        const pen = carRadius - dist;
        state.x += nx * pen;
        state.y += ny * pen;
        const dot = state.vx * nx + state.vy * ny;
        if (dot < 0) {
          const restitution = 0.28;
          const j = -(1 + restitution) * dot;
          state.vx += j * nx;
          state.vy += j * ny;
          state.vx *= 0.64;
          state.vy *= 0.64;
          // Torque impulse from off-center bumper impact (r x J)
          const rx = nCos * endSign;
          const ry = nSin * endSign;
          const cross = rx * ny - ry * nx;
          state.angularVel += cross * Math.min(4.2, Math.abs(dot) * 0.14);
          if (Math.abs(dot) > 3.2) {
            state.didCrashIntensity = Math.max(state.didCrashIntensity, Math.min(1, Math.abs(dot) / 28));
            state.shake = Math.min(10, Math.abs(dot) * 0.34);
            spawnSparks(state, cx, cy, 9);
          }
        }
      }
    }
  }

  // Update AI traffic & check collisions
  for (let i = 0; i < state.traffic.length; i++) {
    const tc = state.traffic[i];
    const road = city.roads[tc.roadIdx];

    // Look ahead for slower traffic in same lane
    let desired = tc.targetSpeed;
    for (let j = 0; j < state.traffic.length; j++) {
      if (i === j) continue;
      const other = state.traffic[j];
      if (other.roadIdx !== tc.roadIdx || other.dir !== tc.dir) continue;
      const gap = road.orientation === 'h'
        ? (other.x - tc.x) * tc.dir
        : (other.y - tc.y) * tc.dir;
      if (gap > 0 && gap < 145) desired = Math.min(desired, other.speed * 0.85);
      if (gap > 0 && gap < 85) desired = 0;
    }

    tc.speed += (desired - tc.speed) * Math.min(1, 3.2 * clampedDt);
    const stepPx = tc.speed * PIXELS_PER_METER * 0.72 * clampedDt * tc.dir;
    if (road.orientation === 'h') {
      tc.x += stepPx;
      if (tc.dir === 1 && tc.x > road.end - 80) tc.x = road.start + 80;
      if (tc.dir === -1 && tc.x < road.start + 80) tc.x = road.end - 80;
    } else {
      tc.y += stepPx;
      if (tc.dir === 1 && tc.y > road.end - 80) tc.y = road.start + 80;
      if (tc.dir === -1 && tc.y < road.start + 80) tc.y = road.end - 80;
    }

    // Player <-> Traffic real mass-weighted momentum & angular impulse!
    const tdx = state.x - tc.x;
    const tdy = state.y - tc.y;
    const minSep = carRadius + tc.width * 0.62;
    if (Math.abs(tdx) < minSep * 1.45 && Math.abs(tdy) < minSep * 1.45) {
      const dist = Math.hypot(tdx, tdy);
      if (dist > 0.001 && dist < minSep) {
        const nx = tdx / dist;
        const ny = tdy / dist;
        const tcMass = tc.kind === 'van' ? 2450 : tc.kind === 'suv' ? 2150 : tc.kind === 'taxi' ? 1550 : tc.kind === 'coupe' ? 1520 : 1450;
        const invP = 1 / playerMass;
        const invT = 1 / tcMass;
        const pen = minSep - dist;
        state.x += nx * pen * (invP / (invP + invT));
        state.y += ny * pen * (invP / (invP + invT));
        tc.x -= nx * pen * (invT / (invP + invT));
        tc.y -= ny * pen * (invT / (invP + invT));

        const tCos = Math.cos(tc.angle);
        const tSin = Math.sin(tc.angle);
        const tvx = tCos * tc.speed;
        const tvy = tSin * tc.speed;
        const rvx = state.vx - tvx;
        const rvy = state.vy - tvy;
        const relVn = rvx * nx + rvy * ny;
        if (relVn < 0) {
          const restitution = 0.34;
          const j = (-(1 + restitution) * relVn) / (invP + invT);
          state.vx += j * invP * nx;
          state.vy += j * invP * ny;
          const pushedSpeed = Math.max(0, tc.speed - (j * invT * (tCos * nx + tSin * ny)));
          tc.speed = pushedSpeed * 0.55;
          // Angular spin impulse on player car
          const cross = nCos * ny - nSin * nx;
          state.angularVel += cross * Math.min(3.4, (j * invP) * 0.14);
          const impactMag = Math.abs(relVn);
          state.didCrashIntensity = Math.max(state.didCrashIntensity, Math.min(1, impactMag / 32));
          state.shake = Math.min(10, 2.5 + impactMag * 0.22);
          spawnSparks(state, (state.x + tc.x) / 2, (state.y + tc.y) / 2, 10);
        }
      }
    }
  }

  // Final displayed speed
  state.speedMs = Math.hypot(state.vx, state.vy);
  state.speedKmh = state.speedMs * 3.6;
  if (state.speedKmh > state.peakSpeedKmh) state.peakSpeedKmh = state.speedKmh;

  // Slip factor for skid marks, smoke & tire screech
  const rawSlip = Math.min(1.5, Math.abs(vLat) / 14 + (input.handbrake && state.speedKmh > 22 ? 0.65 : 0));
  state.slip = rawSlip;

  // Update real thermal states (tire rubber heat, brake disc heat, engine heat)
  const tireHeatGain = rawSlip * 19 + (state.speedMs / 60) * 2.2 + (canBoost ? 4.5 : 0);
  const tireCool = (state.tireTempC - 28) * (0.045 + state.speedMs * 0.0014);
  state.tireTempC = Math.max(28, Math.min(145, state.tireTempC + (tireHeatGain - tireCool) * clampedDt));

  const brakeHeatGain = braking && state.speedMs > 4 ? state.speedMs * 10.5 + (input.handbrake ? 14 : 0) : 0;
  const brakeCool = (state.brakeTempC - 28) * (0.14 + state.speedMs * 0.004);
  state.brakeTempC = Math.max(28, Math.min(820, state.brakeTempC + (brakeHeatGain - brakeCool) * clampedDt));

  const engineTargetC = canBoost ? 104 : throttle > 0 ? 92 + (state.rpm / maxRpm) * 7 : 86;
  state.engineTempC += (engineTargetC - state.engineTempC) * Math.min(1, 0.35 * clampedDt);

  // Skid marks & smoke particles from rear wheels
  const rearOffset = -dims.length * 0.33;
  const trackHalf = isMoto ? 0 : dims.width * 0.38;
  const rlX = state.x + nCos * rearOffset - nSin * trackHalf;
  const rlY = state.y + nSin * rearOffset + nCos * trackHalf;
  const rrX = state.x + nCos * rearOffset + nSin * trackHalf;
  const rrY = state.y + nSin * rearOffset - nCos * trackHalf;

  if ((state.slip > 0.26 || state.onOffroad) && state.speedKmh > 18) {
    if (state.prevRearLeft && state.prevRearRight && asphalt) {
      const alpha = Math.min(0.46, (state.slip - 0.18) * 0.55);
      pushSkid(state, state.prevRearLeft.x, state.prevRearLeft.y, rlX, rlY, alpha, isMoto ? 3 : 4.2);
      if (!isMoto) {
        pushSkid(state, state.prevRearRight.x, state.prevRearRight.y, rrX, rrY, alpha, 4.2);
      }
    }
    if (Math.random() < (state.onOffroad ? 0.55 : 0.7)) {
      state.particles.push({
        x: Math.random() > 0.5 ? rlX : rrX,
        y: Math.random() > 0.5 ? rlY : rrY,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.35,
        size: 6 + Math.random() * 8,
        kind: state.onOffroad ? 'dust' : 'smoke',
      });
    }
  }
  state.prevRearLeft = { x: rlX, y: rlY };
  state.prevRearRight = { x: rrX, y: rrY };

  // Exhaust flame particles on upshift
  if (state.flameTimer > 0 && Math.random() < 0.8) {
    const exX = state.x - nCos * (dims.length * 0.52);
    const exY = state.y - nSin * (dims.length * 0.52);
    state.particles.push({
      x: exX,
      y: exY,
      vx: -nCos * 90 + (Math.random() - 0.5) * 20,
      vy: -nSin * 90 + (Math.random() - 0.5) * 20,
      life: 0,
      maxLife: 0.12,
      size: 6 + Math.random() * 5,
      kind: 'flame',
    });
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life += clampedDt;
    if (p.life >= p.maxLife) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * clampedDt;
    p.y += p.vy * clampedDt;
    if (p.kind === 'smoke' || p.kind === 'dust') p.size += 22 * clampedDt;
  }

  // Live 0-100 km/h timer
  if (state.speedKmh < 2.2) {
    state.accelArmed = true;
    state.accelRunning = false;
    state.accelElapsed = 0;
  } else if (state.accelArmed && !state.accelRunning && throttle > 0 && state.speedKmh > 3) {
    state.accelRunning = true;
    state.accelArmed = false;
    state.accelElapsed = 0;
  }
  if (state.accelRunning) {
    state.accelElapsed += clampedDt;
    if (state.speedKmh >= 100) {
      state.accelRunning = false;
      state.lastZeroToHundred = Number(state.accelElapsed.toFixed(2));
      const isNewBest = records.bestZeroToHundredS === null || state.lastZeroToHundred < records.bestZeroToHundredS;
      state.banner = {
        id: state.bannerSeq++,
        title: isNewBest ? 'Récord 0-100 km/h' : 'Prueba 0-100 km/h',
        detail: `${state.lastZeroToHundred.toFixed(2)} s (ficha: ${car.specs.zeroToHundred.toFixed(1)} s)`,
        kind: isNewBest ? 'record' : 'accel',
        ttl: 3.4,
      };
      if (isNewBest) {
        onNewRecord({ ...records, bestZeroToHundredS: state.lastZeroToHundred });
      }
    } else if (state.accelElapsed > 20) {
      state.accelRunning = false;
    }
  }

  // Speed trap radars
  for (const trap of city.speedTraps) {
    const cd = (state.trapCooldowns[trap.id] || 0) - clampedDt;
    if (cd > 0) {
      state.trapCooldowns[trap.id] = cd;
      continue;
    }
    if (Math.hypot(state.x - trap.x, state.y - trap.y) < trap.radius && state.speedKmh >= 60) {
      state.trapCooldowns[trap.id] = 6.0;
      const spd = Math.round(state.speedKmh);
      const prev = records.traps[trap.id] || 0;
      const newRec = spd > prev;
      state.didRadarFlash = true;
      state.banner = {
        id: state.bannerSeq++,
        title: newRec ? `Récord en radar · ${trap.label}` : `Radar · ${trap.label}`,
        detail: `${spd} km/h`,
        kind: newRec ? 'record' : 'radar',
        ttl: 3.2,
      };
      if (newRec || spd > records.topSpeedKmh) {
        onNewRecord({
          ...records,
          topSpeedKmh: Math.max(records.topSpeedKmh, spd),
          traps: { ...records.traps, [trap.id]: Math.max(prev, spd) },
        });
      }
    }
  }

  // Banner timer
  if (state.banner) {
    state.banner.ttl -= clampedDt;
    if (state.banner.ttl <= 0) state.banner = null;
  }

  // Smooth camera follow with velocity look-ahead and speed zoom
  const lookAhead = Math.min(185, state.speedMs * 2.15);
  const targetCamX = state.x + nCos * lookAhead * 0.65 + state.vx * 1.4;
  const targetCamY = state.y + nSin * lookAhead * 0.65 + state.vy * 1.4;
  state.camX += (targetCamX - state.camX) * Math.min(1, 7.5 * clampedDt);
  state.camY += (targetCamY - state.camY) * Math.min(1, 7.5 * clampedDt);

  const zTarget = getZoomTarget(cameraZoom, state.speedKmh);
  state.camZoom += (zTarget - state.camZoom) * Math.min(1, 3.2 * clampedDt);
  state.shake = Math.max(0, state.shake - 22 * clampedDt);
}

function pushSkid(state: StreetWorldState, x1: number, y1: number, x2: number, y2: number, alpha: number, width: number) {
  const item: SkidMark = { x1, y1, x2, y2, alpha, width };
  if (state.skids.length < MAX_SKIDS) {
    state.skids.push(item);
  } else {
    state.skids[state.skidHead] = item;
    state.skidHead = (state.skidHead + 1) % MAX_SKIDS;
  }
}

function spawnSparks(state: StreetWorldState, x: number, y: number, count: number) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 70 + Math.random() * 140;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0,
      maxLife: 0.25 + Math.random() * 0.18,
      size: 2.5 + Math.random() * 2,
      kind: 'spark',
    });
  }
}

export function getStreetSnapshot(state: StreetWorldState, car: StreetVehicleConfig): StreetSnapshot {
  return {
    speedKmh: Math.round(state.speedKmh),
    rpm: Math.round(state.rpm),
    maxRpm: car.specs.maxRpm || 6800,
    gear: state.gear,
    totalGears: car.draft.gears || 6,
    district: getDistrictAt(state.x, state.y),
    tripKm: state.tripMeters / 1000,
    peakSpeedKmh: Math.round(state.peakSpeedKmh),
    lastZeroToHundred: state.lastZeroToHundred,
    accelRunning: state.accelRunning,
    accelElapsed: state.accelElapsed,
    slip: state.slip,
    onOffroad: state.onOffroad,
    boostCharge: Math.round(state.boostCharge),
    boosting: state.boosting,
    tireTempC: Math.round(state.tireTempC),
    brakeTempC: Math.round(state.brakeTempC),
    engineTempC: Math.round(state.engineTempC),
    banner: state.banner ? { ...state.banner } : null,
  };
}

export function respawnOnNearestRoad(state: StreetWorldState, city: CityData): void {
  const spot = getNearestRoadSpawn(city, state.x, state.y);
  state.x = spot.x;
  state.y = spot.y;
  state.angle = spot.angle;
  state.vx = 0;
  state.vy = 0;
  state.speedMs = 0;
  state.speedKmh = 0;
  state.prevRearLeft = null;
  state.prevRearRight = null;
}
