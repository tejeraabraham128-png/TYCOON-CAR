import { COAST_X, WORLD_SIZE, type Building, type CityData, type Tree } from './streetCity';
import {
  getCarDimensions,
  type StreetVehicleConfig,
  type StreetWorldState,
  type TimeOfDay,
  type TrafficCar,
} from './streetEngine';
import type { CarRenderKey } from './types';

// Procedural crisp offscreen surface textures cached once — realistic grain without network assets or lag.
interface SurfacePatterns {
  asphalt: CanvasPattern | null;
  grass: CanvasPattern | null;
  sidewalk: CanvasPattern | null;
  sand: CanvasPattern | null;
  ocean: CanvasPattern | null;
}

function makeNoiseTile(
  size: number,
  base: string,
  speckleFn: (ctx: CanvasRenderingContext2D, rng: () => number, size: number) => void,
  seed: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  let s = seed >>> 0;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  speckleFn(ctx, rng, size);
  return c;
}

export class StreetRenderer {
  private patterns: SurfacePatterns | null = null;

  private ensurePatterns(ctx: CanvasRenderingContext2D): SurfacePatterns {
    if (this.patterns) return this.patterns;

    const asphaltTile = makeNoiseTile(
      128,
      '#2f3236',
      (g, rng, sz) => {
        for (let i = 0; i < 1900; i++) {
          const v = 32 + Math.floor(rng() * 34);
          g.fillStyle = `rgba(${v},${v + 1},${v + 3},${0.22 + rng() * 0.25})`;
          g.fillRect(rng() * sz, rng() * sz, 1.5, 1.5);
        }
        // Subtle weathered streaks
        for (let i = 0; i < 16; i++) {
          g.fillStyle = `rgba(20,22,25,0.1)`;
          g.fillRect(0, rng() * sz, sz, 2 + rng() * 4);
        }
      },
      101
    );

    const grassTile = makeNoiseTile(
      128,
      '#4f6b41',
      (g, rng, sz) => {
        for (let i = 0; i < 950; i++) {
          const warm = rng() > 0.5;
          g.fillStyle = warm ? 'rgba(104,128,72,0.28)' : 'rgba(54,78,44,0.32)';
          g.fillRect(rng() * sz, rng() * sz, 2 + rng() * 3, 2 + rng() * 2);
        }
      },
      202
    );

    const sidewalkTile = makeNoiseTile(
      96,
      '#a8a39a',
      (g, rng, sz) => {
        g.strokeStyle = 'rgba(78,74,68,0.28)';
        g.lineWidth = 1;
        for (let i = 0; i < sz; i += 24) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i, sz);
          g.moveTo(0, i);
          g.lineTo(sz, i);
          g.stroke();
        }
        for (let i = 0; i < 380; i++) {
          const v = 135 + Math.floor(rng() * 55);
          g.fillStyle = `rgba(${v},${v - 2},${v - 6},0.16)`;
          g.fillRect(rng() * sz, rng() * sz, 1.5, 1.5);
        }
      },
      303
    );

    const sandTile = makeNoiseTile(
      128,
      '#d5c199',
      (g, rng, sz) => {
        for (let i = 0; i < 1100; i++) {
          g.fillStyle = rng() > 0.5 ? 'rgba(232,216,184,0.34)' : 'rgba(176,154,116,0.28)';
          g.fillRect(rng() * sz, rng() * sz, 2, 1.5);
        }
      },
      404
    );

    const oceanTile = makeNoiseTile(
      160,
      '#1e4c6b',
      (g, rng, sz) => {
        for (let i = 0; i < 18; i++) {
          const y = rng() * sz;
          g.strokeStyle = `rgba(110,175,212,${0.08 + rng() * 0.08})`;
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(0, y);
          g.bezierCurveTo(sz * 0.33, y - 5, sz * 0.66, y + 5, sz, y);
          g.stroke();
        }
      },
      505
    );

    this.patterns = {
      asphalt: ctx.createPattern(asphaltTile, 'repeat'),
      grass: ctx.createPattern(grassTile, 'repeat'),
      sidewalk: ctx.createPattern(sidewalkTile, 'repeat'),
      sand: ctx.createPattern(sandTile, 'repeat'),
      ocean: ctx.createPattern(oceanTile, 'repeat'),
    };
    return this.patterns;
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    city: CityData,
    state: StreetWorldState,
    car: StreetVehicleConfig,
    timeOfDay: TimeOfDay
  ): void {
    const patterns = this.ensurePatterns(ctx);
    const zoom = state.camZoom;

    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const camX = state.camX + shakeX;
    const camY = state.camY + shakeY;

    const halfW = width / (2 * zoom) + 220;
    const halfH = height / (2 * zoom) + 220;
    const minX = camX - halfW;
    const maxX = camX + halfW;
    const minY = camY - halfH;
    const maxY = camY + halfH;

    // Sun shadow direction shifts naturally by time of day
    const sunDx = timeOfDay === 'day' ? 16 : timeOfDay === 'sunset' ? 32 : 12;
    const sunDy = timeOfDay === 'day' ? 18 : timeOfDay === 'sunset' ? 20 : 12;
    const shadowAlpha = timeOfDay === 'day' ? 0.32 : timeOfDay === 'sunset' ? 0.38 : 0.25;

    ctx.save();
    ctx.fillStyle = timeOfDay === 'night' ? '#0d1520' : '#9c968b';
    ctx.fillRect(0, 0, width, height);

    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    // 1. Base urban sidewalk / concrete slab canvas
    ctx.fillStyle = patterns.sidewalk || '#a8a39a';
    ctx.fillRect(Math.max(COAST_X + 180, minX), Math.max(0, minY), Math.min(WORLD_SIZE, maxX) - Math.max(COAST_X + 180, minX), Math.min(WORLD_SIZE, maxY) - Math.max(0, minY));

    // 2. Beach sand strip + shimmering ocean on the west coast
    if (minX < COAST_X + 200) {
      ctx.fillStyle = patterns.sand || '#d5c199';
      ctx.fillRect(COAST_X, minY, 190, maxY - minY);

      ctx.fillStyle = patterns.ocean || '#1e4c6b';
      ctx.fillRect(minX, minY, COAST_X - minX + 10, maxY - minY);

      // Gentle animated foam shoreline wave
      const waveOff = Math.sin(state.time * 1.4) * 7;
      ctx.fillStyle = timeOfDay === 'night' ? 'rgba(130,175,205,0.2)' : 'rgba(235,244,248,0.52)';
      ctx.beginPath();
      ctx.moveTo(COAST_X - 18, minY);
      for (let y = Math.floor(minY / 80) * 80; y <= maxY + 80; y += 80) {
        const xw = COAST_X + waveOff + Math.sin(y * 0.015 + state.time * 1.1) * 9;
        ctx.lineTo(xw, y);
      }
      ctx.lineTo(COAST_X - 18, maxY + 80);
      ctx.closePath();
      ctx.fill();

      // Wooden coastal piers
      for (const pier of city.piers) {
        if (pier.y + pier.h < minY || pier.y > maxY) continue;
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(pier.x + 6, pier.y + 8, pier.w, pier.h);
        ctx.fillStyle = '#7a6148';
        ctx.fillRect(pier.x, pier.y, pier.w, pier.h);
        ctx.strokeStyle = 'rgba(42,30,18,0.35)';
        ctx.lineWidth = 2;
        for (let px = pier.x + 10; px < pier.x + pier.w; px += 14) {
          ctx.beginPath();
          ctx.moveTo(px, pier.y);
          ctx.lineTo(px, pier.y + pier.h);
          ctx.stroke();
        }
        ctx.strokeStyle = '#523f2e';
        ctx.lineWidth = 3;
        ctx.strokeRect(pier.x, pier.y, pier.w, pier.h);
      }
    }

    // 3. Parks & meadows
    for (const p of city.parks) {
      if (p.x + p.w < minX || p.x > maxX || p.y + p.h < minY || p.y > maxY) continue;
      ctx.fillStyle = patterns.grass || '#4f6b41';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#6c7a62';
      ctx.lineWidth = 6;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Gravel footpaths inside Central Park
      if (p.pond) {
        ctx.strokeStyle = '#b9ad99';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + p.h * 0.5);
        ctx.lineTo(p.x + p.w, p.y + p.h * 0.5);
        ctx.moveTo(p.x + p.w * 0.5, p.y);
        ctx.lineTo(p.x + p.w * 0.5, p.y + p.h);
        ctx.stroke();

        // Park pond
        ctx.fillStyle = '#2d627d';
        ctx.beginPath();
        ctx.ellipse(p.pond.cx, p.pond.cy, p.pond.rx, p.pond.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8b8375';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(180,220,235,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.pond.cx - 18, p.pond.cy - 12, p.pond.rx * 0.65, p.pond.ry * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 4. Roads (curb borders + weathered asphalt)
    for (const r of city.roads) {
      const hw = r.width / 2;
      if (r.orientation === 'h') {
        if (r.axis + hw < minY || r.axis - hw > maxY || r.end < minX || r.start > maxX) continue;
        // Concrete curb shoulder
        ctx.fillStyle = '#8b877f';
        ctx.fillRect(r.start - 6, r.axis - hw - 8, r.end - r.start + 12, r.width + 16);
        // Asphalt
        ctx.fillStyle = patterns.asphalt || '#2f3236';
        ctx.fillRect(r.start, r.axis - hw, r.end - r.start, r.width);
      } else {
        if (r.axis + hw < minX || r.axis - hw > maxX || r.end < minY || r.start > maxY) continue;
        ctx.fillStyle = '#8b877f';
        ctx.fillRect(r.axis - hw - 8, r.start - 6, r.width + 16, r.end - r.start + 12);
        ctx.fillStyle = patterns.asphalt || '#2f3236';
        ctx.fillRect(r.axis - hw, r.start, r.width, r.end - r.start);
      }
    }

    // Roundabout asphalt ring
    const rb = city.roundabout;
    if (rb.x + rb.outerRadius > minX && rb.x - rb.outerRadius < maxX && rb.y + rb.outerRadius > minY && rb.y - rb.outerRadius < maxY) {
      ctx.fillStyle = '#8b877f';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, rb.outerRadius + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = patterns.asphalt || '#2f3236';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, rb.outerRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Crisp painted lane markings & medians (drawn after asphalt so intersections merge cleanly)
    for (const r of city.roads) {
      const hw = r.width / 2;
      if (r.orientation === 'h') {
        if (r.axis + hw < minY || r.axis - hw > maxY || r.end < minX || r.start > maxX) continue;
        const sX = Math.max(r.start, minX);
        const eX = Math.min(r.end, maxX);
        // Solid edge lines
        ctx.strokeStyle = 'rgba(232,232,226,0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sX, r.axis - hw + 6);
        ctx.lineTo(eX, r.axis - hw + 6);
        ctx.moveTo(sX, r.axis + hw - 6);
        ctx.lineTo(eX, r.axis + hw - 6);
        ctx.stroke();

        // Center double yellow / median
        if (r.hasMedian) {
          ctx.fillStyle = '#6c7276';
          ctx.fillRect(sX, r.axis - 4, eX - sX, 8);
          ctx.strokeStyle = 'rgba(220,178,76,0.72)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sX, r.axis - 6);
          ctx.lineTo(eX, r.axis - 6);
          ctx.moveTo(sX, r.axis + 6);
          ctx.lineTo(eX, r.axis + 6);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(220,178,76,0.78)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sX, r.axis - 2.5);
          ctx.lineTo(eX, r.axis - 2.5);
          ctx.moveTo(sX, r.axis + 2.5);
          ctx.lineTo(eX, r.axis + 2.5);
          ctx.stroke();
        }

        // Dashed white lane dividers
        const laneW = (r.width - (r.hasMedian ? 16 : 6)) / r.lanes;
        ctx.strokeStyle = 'rgba(236,236,232,0.58)';
        ctx.lineWidth = 2;
        ctx.setLineDash([24, 24]);
        for (let k = 1; k < r.lanes / 2; k++) {
          const off = (r.hasMedian ? 8 : 3) + k * laneW;
          ctx.beginPath();
          ctx.moveTo(sX, r.axis - off);
          ctx.lineTo(eX, r.axis - off);
          ctx.moveTo(sX, r.axis + off);
          ctx.lineTo(eX, r.axis + off);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      } else {
        if (r.axis + hw < minX || r.axis - hw > maxX || r.end < minY || r.start > maxY) continue;
        const sY = Math.max(r.start, minY);
        const eY = Math.min(r.end, maxY);
        ctx.strokeStyle = 'rgba(232,232,226,0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(r.axis - hw + 6, sY);
        ctx.lineTo(r.axis - hw + 6, eY);
        ctx.moveTo(r.axis + hw - 6, sY);
        ctx.lineTo(r.axis + hw - 6, eY);
        ctx.stroke();

        if (r.hasMedian) {
          ctx.fillStyle = '#6c7276';
          ctx.fillRect(r.axis - 4, sY, 8, eY - sY);
          ctx.strokeStyle = 'rgba(220,178,76,0.72)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(r.axis - 6, sY);
          ctx.lineTo(r.axis - 6, eY);
          ctx.moveTo(r.axis + 6, sY);
          ctx.lineTo(r.axis + 6, eY);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(220,178,76,0.78)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(r.axis - 2.5, sY);
          ctx.lineTo(r.axis - 2.5, eY);
          ctx.moveTo(r.axis + 2.5, sY);
          ctx.lineTo(r.axis + 2.5, eY);
          ctx.stroke();
        }

        const laneW = (r.width - (r.hasMedian ? 16 : 6)) / r.lanes;
        ctx.strokeStyle = 'rgba(236,236,232,0.58)';
        ctx.lineWidth = 2;
        ctx.setLineDash([24, 24]);
        for (let k = 1; k < r.lanes / 2; k++) {
          const off = (r.hasMedian ? 8 : 3) + k * laneW;
          ctx.beginPath();
          ctx.moveTo(r.axis - off, sY);
          ctx.lineTo(r.axis - off, eY);
          ctx.moveTo(r.axis + off, sY);
          ctx.lineTo(r.axis + off, eY);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }

    // Roundabout inner plaza + architectural fountain monument
    if (rb.x + rb.outerRadius > minX && rb.x - rb.outerRadius < maxX && rb.y + rb.outerRadius > minY && rb.y - rb.outerRadius < maxY) {
      ctx.strokeStyle = 'rgba(236,236,232,0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([16, 18]);
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, (rb.innerRadius + rb.outerRadius) * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Stone curb & lawn island
      ctx.fillStyle = '#b4aea4';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, rb.innerRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = patterns.grass || '#4f6b41';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, rb.innerRadius - 12, 0, Math.PI * 2);
      ctx.fill();
      // Fountain pool
      ctx.fillStyle = '#387696';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d3cdc2';
      ctx.lineWidth = 5;
      ctx.stroke();
      // Fountain ripple
      const ripple = 14 + (state.time * 18) % 24;
      ctx.strokeStyle = `rgba(220,242,252,${0.48 - (ripple - 14) * 0.018})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, ripple, 0, Math.PI * 2);
      ctx.stroke();
      // Monument plinth
      ctx.fillStyle = '#dfd9ce';
      ctx.beginPath();
      ctx.arc(rb.x, rb.y, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Port shipping containers
    for (const ct of city.dockContainers) {
      if (ct.x + ct.w < minX || ct.x > maxX || ct.y + ct.h < minY || ct.y > maxY) continue;
      ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`;
      ctx.fillRect(ct.x + 8, ct.y + 8, ct.w, ct.h);
      ctx.fillStyle = ct.color;
      ctx.fillRect(ct.x, ct.y, ct.w, ct.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.5;
      for (let rx = ct.x + 8; rx < ct.x + ct.w; rx += 10) {
        ctx.beginPath();
        ctx.moveTo(rx, ct.y + 2);
        ctx.lineTo(rx, ct.y + ct.h - 2);
        ctx.stroke();
      }
    }

    // 7. Speed trap ground gates (clean understated white road markings + camera gantry)
    for (const trap of city.speedTraps) {
      if (trap.x + 140 < minX || trap.x - 140 > maxX || trap.y + 140 < minY || trap.y - 140 > maxY) continue;
      ctx.save();
      ctx.translate(trap.x, trap.y);
      if (trap.orientation === 'v') ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(245, 194, 66, 0.22)';
      ctx.fillRect(-10, -trap.radius + 10, 20, (trap.radius - 10) * 2);
      ctx.strokeStyle = 'rgba(245, 194, 66, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(0, -trap.radius + 10);
      ctx.lineTo(0, trap.radius - 10);
      ctx.stroke();
      ctx.setLineDash([]);
      // Roadside radar box
      ctx.fillStyle = '#25292e';
      ctx.fillRect(-10, -trap.radius - 10, 20, 14);
      ctx.fillStyle = '#e5a93c';
      ctx.fillRect(-4, -trap.radius - 4, 8, 4);
      ctx.restore();
    }

    // 8. Tire skidmarks persisted on asphalt
    ctx.lineCap = 'round';
    for (const sk of state.skids) {
      if (sk.x1 < minX && sk.x2 < minX) continue;
      if (sk.x1 > maxX && sk.x2 > maxX) continue;
      if (sk.y1 < minY && sk.y2 < minY) continue;
      if (sk.y1 > maxY && sk.y2 > maxY) continue;
      ctx.strokeStyle = `rgba(14,15,17,${sk.alpha})`;
      ctx.lineWidth = sk.width;
      ctx.beginPath();
      ctx.moveTo(sk.x1, sk.y1);
      ctx.lineTo(sk.x2, sk.y2);
      ctx.stroke();
    }

    // 9. Headlight cones (drawn on road before cars at sunset/night)
    if (timeOfDay !== 'day') {
      const beamAlpha = timeOfDay === 'night' ? 0.34 : 0.14;
      for (const tc of state.traffic) {
        if (tc.x < minX - 180 || tc.x > maxX + 180 || tc.y < minY - 180 || tc.y > maxY + 180) continue;
        drawHeadlightBeam(ctx, tc.x, tc.y, tc.angle, tc.length * 0.48, 175, 58, beamAlpha * 0.72, '#fff0c8');
      }
      const pDims = getCarDimensions(car.renderKey);
      drawHeadlightBeam(ctx, state.x, state.y, state.angle, pDims.length * 0.46, 360, 118, beamAlpha * 1.15, '#eef5ff');
    }

    // 10. Ground smoke, dust & spark particles underneath/around car
    for (const p of state.particles) {
      const t = p.life / p.maxLife;
      if (p.kind === 'smoke') {
        ctx.fillStyle = `rgba(218,220,222,${(1 - t) * 0.42})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'dust') {
        ctx.fillStyle = `rgba(176,154,116,${(1 - t) * 0.42})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'flame') {
        ctx.fillStyle = t < 0.4 ? `rgba(255,220,120,${1 - t})` : `rgba(235,98,32,${1 - t})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255,210,115,${1 - t})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 11. Traffic cars
    for (const tc of state.traffic) {
      if (tc.x < minX - 80 || tc.x > maxX + 80 || tc.y < minY - 80 || tc.y > maxY + 80) continue;
      drawTrafficCar(ctx, tc, sunDx * 0.25, sunDy * 0.25, shadowAlpha, timeOfDay !== 'day');
    }

    // 12. Player's full detailed car matching exact paint, body style, wheels, spoiler & livery!
    drawPlayerVehicle(ctx, state, car, sunDx * 0.28, sunDy * 0.28, shadowAlpha, timeOfDay !== 'day');

    // 13. Trees (with realistic soft layered canopy & directional shadows)
    for (const tr of city.trees) {
      if (tr.x + tr.r * 2 < minX || tr.x - tr.r * 2 > maxX || tr.y + tr.r * 2 < minY || tr.y - tr.r * 2 > maxY) continue;
      drawTree(ctx, tr, sunDx * 0.45, sunDy * 0.45, shadowAlpha);
    }

    // 14. 2.5D Architectural Buildings (directional shadows + extruded side walls + detailed rooftops)
    for (const b of city.buildings) {
      if (b.x + b.w + 100 < minX || b.x - 100 > maxX || b.y + b.h + 100 < minY || b.y - 100 > maxY) continue;
      drawBuilding25D(ctx, b, camX, camY, sunDx, sunDy, shadowAlpha, timeOfDay);
    }

    // 15. Warm streetlight ground pools at sunset/night
    if (timeOfDay !== 'day') {
      const lampAlpha = timeOfDay === 'night' ? 0.24 : 0.09;
      for (const sl of city.streetLights) {
        if (sl.x < minX - 100 || sl.x > maxX + 100 || sl.y < minY - 100 || sl.y > maxY + 100) continue;
        const g = ctx.createRadialGradient(sl.x, sl.y, 4, sl.x, sl.y, 92);
        g.addColorStop(0, `rgba(255,214,142,${lampAlpha})`);
        g.addColorStop(1, 'rgba(255,190,105,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, 92, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // 16. Subtle cinematic color grading overlay by time of day (crisp, natural, zero neon!)
    if (timeOfDay === 'sunset') {
      ctx.fillStyle = 'rgba(205, 118, 48, 0.14)';
      ctx.fillRect(0, 0, width, height);
    } else if (timeOfDay === 'night') {
      ctx.fillStyle = 'rgba(8, 18, 36, 0.44)';
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle high-speed wind-streak vignette past 220 km/h
    if (state.speedKmh > 210) {
      const amt = Math.min(0.32, (state.speedKmh - 210) / 560);
      const vg = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.36, width / 2, height / 2, Math.max(width, height) * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(6,10,16,${amt})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, width, height);
    }
  }
}

function drawHeadlightBeam(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  frontOff: number,
  length: number,
  halfSpread: number,
  alpha: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(frontOff, 0, frontOff + length, 0);
  g.addColorStop(0, color.startsWith('#eef') ? `rgba(238,245,255,${alpha})` : `rgba(255,240,200,${alpha})`);
  g.addColorStop(1, 'rgba(255,245,220,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(frontOff, -10);
  ctx.lineTo(frontOff + length, -halfSpread);
  ctx.lineTo(frontOff + length, halfSpread);
  ctx.lineTo(frontOff, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBuilding25D(
  ctx: CanvasRenderingContext2D,
  b: Building,
  camX: number,
  camY: number,
  sunDx: number,
  sunDy: number,
  shadowAlpha: number,
  timeOfDay: TimeOfDay
) {
  // Architectural shadow cast onto streets/sidewalks
  const shScale = b.height / 52;
  ctx.fillStyle = `rgba(10,14,18,${shadowAlpha})`;
  ctx.fillRect(b.x + sunDx * shScale, b.y + sunDy * shScale, b.w, b.h);

  // Subtle 2.5D roof parallax away from camera center (authentic skyscraper height feel!)
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const pFactor = b.height * 0.00145;
  const rx = b.x + Math.max(-28, Math.min(28, (cx - camX) * pFactor));
  const ry = b.y + Math.max(-28, Math.min(28, (cy - camY) * pFactor));

  // Side extrusion wall faces linking base footprint to offset roof
  ctx.fillStyle = b.wallColor;
  // Bottom/Top visible wall
  if (ry > b.y) {
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + b.w, b.y);
    ctx.lineTo(rx + b.w, ry);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + b.h);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.lineTo(rx + b.w, ry + b.h);
    ctx.lineTo(rx, ry + b.h);
    ctx.closePath();
    ctx.fill();
  }
  // Left/Right visible wall
  if (rx > b.x) {
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x, b.y + b.h);
    ctx.lineTo(rx, ry + b.h);
    ctx.lineTo(rx, ry);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(b.x + b.w, b.y);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.lineTo(rx + b.w, ry + b.h);
    ctx.lineTo(rx + b.w, ry);
    ctx.closePath();
    ctx.fill();
  }

  // Roof top surface
  ctx.fillStyle = b.roofColor;
  ctx.fillRect(rx, ry, b.w, b.h);

  // Subtle parapet rim around roof
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rx + 2, ry + 2, b.w - 4, b.h - 4);

  if (b.style === 'house') {
    // Realistic gabled roof ridge highlight
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(rx, ry, b.w, b.h * 0.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry + b.h * 0.5);
    ctx.lineTo(rx + b.w, ry + b.h * 0.5);
    ctx.stroke();

    // Small backyard swimming pool
    if (b.hasPool) {
      ctx.fillStyle = '#3885a8';
      ctx.fillRect(b.x + b.w * 0.25, b.y + b.h + 10, Math.min(46, b.w * 0.48), 22);
      ctx.strokeStyle = '#dfd9cf';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x + b.w * 0.25, b.y + b.h + 10, Math.min(46, b.w * 0.48), 22);
    }
  } else if (b.hasHelipad) {
    const hcx = rx + b.w / 2;
    const hcy = ry + b.h / 2;
    const hr = Math.min(b.w, b.h) * 0.3;
    ctx.strokeStyle = 'rgba(232,202,90,0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hcx, hcy, hr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(236,236,232,0.82)';
    ctx.font = `bold ${Math.round(hr * 0.9)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', hcx, hcy + 1);
  } else if (b.hasSkylight) {
    ctx.fillStyle = timeOfDay === 'night' ? 'rgba(245,205,130,0.45)' : 'rgba(130,175,205,0.48)';
    ctx.fillRect(rx + b.w * 0.22, ry + b.h * 0.24, b.w * 0.56, b.h * 0.52);
    ctx.strokeStyle = 'rgba(40,48,58,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + b.w * 0.22, ry + b.h * 0.24, b.w * 0.56, b.h * 0.52);
  } else {
    // Realistic rooftop mechanical HVAC units
    ctx.fillStyle = 'rgba(30,36,42,0.34)';
    ctx.fillRect(rx + 12, ry + 12, Math.min(26, b.w * 0.24), Math.min(18, b.h * 0.2));
    if (b.w > 90) {
      ctx.fillRect(rx + b.w - 34, ry + 14, 20, 14);
    }
    if (timeOfDay !== 'day' && b.style === 'glass') {
      // Soft architectural warm window band
      ctx.fillStyle = 'rgba(242,208,140,0.22)';
      ctx.fillRect(rx + 6, ry + b.h - 10, b.w - 12, 4);
    }
  }
}

function drawTree(ctx: CanvasRenderingContext2D, tr: Tree, sdx: number, sdy: number, shadowAlpha: number) {
  ctx.fillStyle = `rgba(12,18,12,${shadowAlpha})`;
  ctx.beginPath();
  ctx.arc(tr.x + sdx, tr.y + sdy, tr.r * 0.96, 0, Math.PI * 2);
  ctx.fill();

  if (tr.kind === 'palm') {
    ctx.strokeStyle = '#3f6934';
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + tr.shade * 2;
      ctx.beginPath();
      ctx.moveTo(tr.x, tr.y);
      ctx.lineTo(tr.x + Math.cos(a) * tr.r, tr.y + Math.sin(a) * tr.r);
      ctx.stroke();
    }
    ctx.fillStyle = '#588547';
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const baseG = tr.kind === 'cypress' ? '#2e4d30' : tr.shade > 0.5 ? '#3b5d34' : '#466a38';
  const hiG = tr.kind === 'cypress' ? '#436941' : '#5f8748';
  ctx.fillStyle = baseG;
  ctx.beginPath();
  ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hiG;
  ctx.beginPath();
  ctx.arc(tr.x - tr.r * 0.24, tr.y - tr.r * 0.24, tr.r * 0.58, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawTrafficCar(
  ctx: CanvasRenderingContext2D,
  tc: TrafficCar,
  sdx: number,
  sdy: number,
  shadowAlpha: number,
  lightsOn: boolean
) {
  const hl = tc.length / 2;
  const hw = tc.width / 2;
  ctx.save();
  ctx.translate(tc.x, tc.y);
  ctx.rotate(tc.angle);

  // Soft directional ground shadow
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha + 0.08})`;
  drawRoundedRect(ctx, -hl + sdx, -hw + sdy, tc.length, tc.width, 6);
  ctx.fill();

  // Body shell
  ctx.fillStyle = tc.color;
  drawRoundedRect(ctx, -hl, -hw, tc.length, tc.width, tc.kind === 'van' ? 5 : 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Glass cabin & roof
  ctx.fillStyle = '#1b2633';
  const glassFront = tc.kind === 'van' ? hl - 9 : hl * 0.42;
  const glassRear = tc.kind === 'van' ? -hl + 14 : -hl * 0.56;
  drawRoundedRect(ctx, glassRear, -hw + 3.5, glassFront - glassRear, tc.width - 7, 4);
  ctx.fill();

  ctx.fillStyle = tc.color;
  const roofStart = tc.kind === 'van' ? -hl + 16 : -hl * 0.34;
  const roofEnd = tc.kind === 'van' ? hl - 14 : hl * 0.14;
  drawRoundedRect(ctx, roofStart, -hw + 5, roofEnd - roofStart, tc.width - 10, 3);
  ctx.fill();

  if (tc.kind === 'taxi') {
    ctx.fillStyle = '#f8f8f5';
    ctx.fillRect(-5, -4, 8, 8);
  }

  // Headlights & taillights
  ctx.fillStyle = lightsOn ? '#fff8d6' : '#e6e8ec';
  ctx.fillRect(hl - 2.5, -hw + 4, 2.5, 5);
  ctx.fillRect(hl - 2.5, hw - 9, 2.5, 5);
  ctx.fillStyle = lightsOn ? '#ff3a30' : '#a12a26';
  ctx.fillRect(-hl, -hw + 4, 2.2, 5.5);
  ctx.fillRect(-hl, hw - 9.5, 2.2, 5.5);

  ctx.restore();
}

function drawPlayerVehicle(
  ctx: CanvasRenderingContext2D,
  state: StreetWorldState,
  car: StreetVehicleConfig,
  sdx: number,
  sdy: number,
  shadowAlpha: number,
  lightsOn: boolean
) {
  const { renderKey, draft } = car;
  const dims = getCarDimensions(renderKey);
  const hl = dims.length / 2;
  const hw = dims.width / 2;

  const isMoto = renderKey.startsWith('moto_');
  const finish = draft.paintFinishId || 'metallic';
  const hue = draft.paintHue ?? 210;
  const sat = draft.paintSat ?? 75;
  const light = draft.paintLight ?? 44;

  const baseColor = `hsl(${hue}, ${sat}%, ${light}%)`;
  const hiColor = `hsl(${hue}, ${Math.max(0, sat - 12)}%, ${Math.min(86, light + 20)}%)`;
  const darkColor = `hsl(${hue}, ${Math.min(100, sat + 5)}%, ${Math.max(12, light - 18)}%)`;

  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.rotate(state.angle);

  // Neon underglow halo underneath chassis
  if (draft.underglowColor) {
    ctx.save();
    ctx.shadowColor = draft.underglowColor;
    ctx.shadowBlur = lightsOn ? 22 : 11;
    ctx.fillStyle = draft.underglowColor;
    ctx.globalAlpha = lightsOn ? 0.55 : 0.28;
    drawRoundedRect(ctx, -hl + 1, -hw + 1, dims.length - 2, dims.width - 2, isMoto ? 5 : 8);
    ctx.fill();
    ctx.restore();
  }

  // Soft directional drop shadow + contact ambient occlusion
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha + 0.12})`;
  drawRoundedRect(ctx, -hl + sdx * 1.2, -hw + sdy * 1.2, dims.length, dims.width, isMoto ? 6 : 9);
  ctx.fill();

  if (isMoto) {
    drawTopDownMoto(ctx, hl, hw, baseColor, hiColor, darkColor, state.steerAngle, state.braking, lightsOn);
    ctx.restore();
    return;
  }

  // Steerable front wheels protruding slightly under turn
  ctx.fillStyle = '#181a1d';
  const fwx = hl * 0.62;
  const rwx = -hl * 0.62;
  // Front left & right
  for (const wy of [-hw + 1.5, hw - 1.5]) {
    ctx.save();
    ctx.translate(fwx, wy);
    ctx.rotate(state.steerAngle * 0.72);
    drawRoundedRect(ctx, -6.5, -2.8, 13, 5.6, 2);
    ctx.fill();
    ctx.restore();
  }
  // Rear wheels
  for (const wy of [-hw + 1.5, hw - 1.5]) {
    drawRoundedRect(ctx, rwx - 6.5, wy - 2.8, 13, 5.6, 2);
    ctx.fill();
  }

  // Main painted body silhouette with authentic metallic/pearl/matte shading
  const bodyGrad = ctx.createLinearGradient(0, -hw, 0, hw);
  if (finish === 'matte') {
    bodyGrad.addColorStop(0, darkColor);
    bodyGrad.addColorStop(0.5, baseColor);
    bodyGrad.addColorStop(1, darkColor);
  } else {
    bodyGrad.addColorStop(0, darkColor);
    bodyGrad.addColorStop(0.28, baseColor);
    bodyGrad.addColorStop(0.5, hiColor);
    bodyGrad.addColorStop(0.75, baseColor);
    bodyGrad.addColorStop(1, darkColor);
  }

  ctx.fillStyle = bodyGrad;
  const radius = renderKey === 'suv_boxy' || renderKey === 'pickup' ? 5 : renderKey === 'hyper_oval' || renderKey === 'wedge_v12' ? 11 : 8;
  drawRoundedRect(ctx, -hl, -hw, dims.length, dims.width, radius);
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.42)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Livery / visual decorations matching appearance selector
  const liv = draft.liveryId;
  if (liv && liv !== 'clean' && liv !== 'none') {
    if (liv === 'stripes' || liv === 'gt_pack') {
      ctx.fillStyle = 'rgba(245,245,242,0.84)';
      ctx.fillRect(-hl + 2, -4.5, dims.length - 4, 2.8);
      ctx.fillRect(-hl + 2, 1.7, dims.length - 4, 2.8);
    } else if (liv === 'side_line') {
      ctx.fillStyle = 'rgba(245,245,242,0.75)';
      ctx.fillRect(-hl + 4, -hw + 1.4, dims.length - 8, 1.8);
      ctx.fillRect(-hl + 4, hw - 3.2, dims.length - 8, 1.8);
    } else if (liv === 'carbon_hood') {
      ctx.fillStyle = 'rgba(20,24,29,0.85)';
      drawRoundedRect(ctx, hl * 0.25, -hw + 3, hl * 0.68, dims.width - 6, 3);
      ctx.fill();
    } else if (liv === 'two_tone') {
      ctx.fillStyle = 'rgba(15,18,22,0.85)';
      drawRoundedRect(ctx, -hl * 0.45, -hw + 2.5, hl * 0.9, dims.width - 5, 4);
      ctx.fill();
    } else if (liv === 'flames') {
      ctx.fillStyle = 'rgba(249,115,22,0.88)';
      drawRoundedRect(ctx, hl * 0.15, -hw + 2, hl * 0.72, dims.width - 4, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(250,204,21,0.85)';
      ctx.fillRect(hl * 0.45, -4, hl * 0.38, 8);
    } else if (liv === 'drift_jp') {
      ctx.fillStyle = 'rgba(244,63,94,0.85)';
      ctx.fillRect(-hl * 0.25, -hw + 1.5, 5, dims.width - 3);
      ctx.fillStyle = 'rgba(248,250,252,0.88)';
      ctx.fillRect(-hl * 0.05, -hw + 1.5, 3, dims.width - 3);
    } else if (liv === 'gold_royal') {
      ctx.fillStyle = 'rgba(234,179,8,0.88)';
      ctx.fillRect(-hl + 2, -2, dims.length - 4, 4);
      ctx.fillRect(-hl + 4, -hw + 1.5, dims.length - 8, 1.4);
      ctx.fillRect(-hl + 4, hw - 2.9, dims.length - 8, 1.4);
    } else if (liv === 'camo_urban') {
      ctx.fillStyle = 'rgba(30,41,59,0.55)';
      ctx.fillRect(-hl * 0.6, -hw + 2, 12, 8);
      ctx.fillRect(hl * 0.1, 1, 14, 7);
      ctx.fillStyle = 'rgba(203,213,225,0.45)';
      ctx.fillRect(-hl * 0.15, -hw + 4, 10, 6);
    } else if (liv === 'cyber_neon') {
      ctx.fillStyle = 'rgba(6,182,212,0.88)';
      ctx.fillRect(-hl + 3, -hw + 1.5, dims.length - 6, 2);
      ctx.fillStyle = 'rgba(217,70,239,0.88)';
      ctx.fillRect(-hl + 3, hw - 3.5, dims.length - 6, 2);
    } else if (liv === 'rally_tri') {
      ctx.fillStyle = 'rgba(220,38,38,0.88)';
      ctx.fillRect(-hl + 2, -5.2, dims.length - 4, 2.4);
      ctx.fillStyle = 'rgba(248,250,252,0.9)';
      ctx.fillRect(-hl + 2, -1.2, dims.length - 4, 2.4);
      ctx.fillStyle = 'rgba(37,99,235,0.88)';
      ctx.fillRect(-hl + 2, 2.8, dims.length - 4, 2.4);
    }
  }

  // Side mirrors
  ctx.fillStyle = darkColor;
  ctx.fillRect(hl * 0.14, -hw - 3, 5.5, 3.2);
  ctx.fillRect(hl * 0.14, hw - 0.2, 5.5, 3.2);

  // Hood sculpted creases / vents for sports & hypercars
  const isSporty: boolean = ['sport_coupe', 'wedge_v12', 'italian_mid', 'hyper_oval', 'gt_rear', 'mega_track', 'race'].includes(renderKey);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(hl * 0.34, -hw + 5);
  ctx.lineTo(hl - 6, -hw + 7);
  ctx.moveTo(hl * 0.34, hw - 5);
  ctx.lineTo(hl - 6, hw - 7);
  ctx.stroke();
  if (isSporty) {
    ctx.fillStyle = 'rgba(18,20,24,0.68)';
    ctx.fillRect(hl * 0.56, -6, 6.5, 4);
    ctx.fillRect(hl * 0.56, 2, 6.5, 4);
  }

  // Pickup truck cargo bed with ribs
  if (renderKey === 'pickup') {
    ctx.fillStyle = '#1f2226';
    drawRoundedRect(ctx, -hl + 3, -hw + 3.5, dims.length * 0.36, dims.width - 7, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let y = -hw + 6; y < hw - 5; y += 4.5) {
      ctx.beginPath();
      ctx.moveTo(-hl + 4, y);
      ctx.lineTo(-hl + dims.length * 0.36, y);
      ctx.stroke();
    }
  }

  // Windshield + rear glass (cabrio shows interior seats!)
  const glassFront = renderKey === 'suv' || renderKey === 'suv_boxy' ? hl * 0.44 : hl * 0.38;
  const glassRear = renderKey === 'pickup' ? -hl * 0.08 : renderKey === 'suv' || renderKey === 'suv_boxy' || renderKey === 'hatchback' ? -hl * 0.78 : -hl * 0.62;

  const glassGrad = ctx.createLinearGradient(glassRear, -hw, glassFront, hw);
  glassGrad.addColorStop(0, '#0f1722');
  glassGrad.addColorStop(0.5, '#25384d');
  glassGrad.addColorStop(1, '#101924');
  ctx.fillStyle = glassGrad;
  drawRoundedRect(ctx, glassRear, -hw + 3.8, glassFront - glassRear, dims.width - 7.6, 5);
  ctx.fill();

  if (renderKey === 'cabrio') {
    // Open-top cockpit showing dark leather seats & steering wheel
    ctx.fillStyle = '#382a20';
    drawRoundedRect(ctx, -hl * 0.36, -hw + 5.5, hl * 0.56, dims.width - 11, 4);
    ctx.fill();
    ctx.fillStyle = '#5c4434';
    ctx.fillRect(-hl * 0.24, -hw + 7, 9, 6);
    ctx.fillRect(-hl * 0.24, hw - 13, 9, 6);
  } else {
    // Roof panel with clearcoat specular reflection
    const roofStart = renderKey === 'pickup' ? -hl * 0.04 : renderKey === 'suv' || renderKey === 'suv_boxy' ? -hl * 0.68 : -hl * 0.38;
    const roofEnd = hl * 0.14;
    const roofGrad = ctx.createLinearGradient(roofStart, -hw, roofEnd, hw);
    roofGrad.addColorStop(0, darkColor);
    roofGrad.addColorStop(0.5, hiColor);
    roofGrad.addColorStop(1, baseColor);
    ctx.fillStyle = roofGrad;
    drawRoundedRect(ctx, roofStart, -hw + 5.4, roofEnd - roofStart, dims.width - 10.8, 3.5);
    ctx.fill();
    // Crisp clearcoat diagonal shine
    if (finish !== 'matte') {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(roofStart + 3, -hw + 7, (roofEnd - roofStart) * 0.42, 2.2);
    }
  }

  // Spoiler / GT wing if equipped or built-in
  if (car.hasBuiltInSpoiler || draft.hasSpoiler || renderKey === 'race' || renderKey === 'mega_track') {
    ctx.fillStyle = '#181b1f';
    ctx.fillRect(-hl + 1.5, -hw + 1, 5.5, dims.width - 2);
    ctx.strokeStyle = hiColor;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-hl + 1.5, -hw + 1, 5.5, dims.width - 2);
  }

  // Crisp LED headlights
  ctx.fillStyle = lightsOn ? '#fffbe8' : '#e8eef5';
  ctx.fillRect(hl - 3.2, -hw + 3.5, 3.2, 6);
  ctx.fillRect(hl - 3.2, hw - 9.5, 3.2, 6);

  // Brake lights & reverse lights
  if (state.braking) {
    ctx.fillStyle = '#ff2c24';
    ctx.shadowColor = '#ff2c24';
    ctx.shadowBlur = 10;
    ctx.fillRect(-hl - 0.5, -hw + 3.5, 3.2, 7.2);
    ctx.fillRect(-hl - 0.5, hw - 10.7, 3.2, 7.2);
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = lightsOn ? '#f0342a' : '#96221e';
    ctx.fillRect(-hl, -hw + 3.8, 2.6, 6.2);
    ctx.fillRect(-hl, hw - 10, 2.6, 6.2);
  }
  if (state.reversing) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-hl, -4, 2.2, 3);
    ctx.fillRect(-hl, 1, 2.2, 3);
  }

  // Turbo boost / shift exhaust flames
  if (state.boosting || state.flameTimer > 0) {
    const isBoost = state.boosting;
    const len = isBoost ? 14 + Math.random() * 10 : 7 + Math.random() * 6;
    for (const fy of [-4.5, 4.5]) {
      ctx.save();
      ctx.fillStyle = isBoost ? '#38bdf8' : '#fb923c';
      ctx.shadowColor = isBoost ? '#38bdf8' : '#f97316';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-hl, fy - (isBoost ? 2.6 : 1.8));
      ctx.lineTo(-hl - len, fy);
      ctx.lineTo(-hl, fy + (isBoost ? 2.6 : 1.8));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawTopDownMoto(
  ctx: CanvasRenderingContext2D,
  hl: number,
  hw: number,
  base: string,
  hi: string,
  dark: string,
  steer: number,
  braking: boolean,
  lightsOn: boolean
) {
  // Rear tire
  ctx.fillStyle = '#181a1d';
  drawRoundedRect(ctx, -hl, -3.5, 11, 7, 2);
  ctx.fill();
  // Steerable front tire
  ctx.save();
  ctx.translate(hl - 5, 0);
  ctx.rotate(steer * 0.75);
  drawRoundedRect(ctx, -5.5, -2.8, 11, 5.6, 2);
  ctx.fill();
  ctx.restore();

  // Fairing / tank body
  ctx.fillStyle = base;
  drawRoundedRect(ctx, -hl + 5, -hw + 2.5, hl * 1.55, hw * 2 - 5, 5);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Handlebars
  ctx.strokeStyle = '#c4cbd4';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(hl * 0.25, -hw);
  ctx.lineTo(hl * 0.25, hw);
  ctx.stroke();

  // Rider shoulders & glossy helmet
  ctx.fillStyle = '#242930';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 7, hw * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hi;
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();

  // Lights
  ctx.fillStyle = lightsOn ? '#fff8d6' : '#e8eef5';
  ctx.fillRect(hl - 2, -2, 2.5, 4);
  ctx.fillStyle = braking ? '#ff2c24' : '#96221e';
  ctx.fillRect(-hl, -2, 2.5, 4);
}
