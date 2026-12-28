// Client-side studio background remover for pure-white & off-white studio renders.
// Handles:
// 1) Aggressive exterior BFS flood-fill (removes off-white #f6f6f3 sweeps & soft corners)
// 2) Bottom floor shadow band cleanup (removes flat gray/white studio shadow strips)
// 3) Interior enclosed white pocket removal (clears moto spoked wheels, trellis frames & wing strut triangles)
// 4) 2-pass anti-halo edge feathering (prevents white/tinted outlines after paint filters)

export interface CutoutResult {
  url: string;
  width: number;
  height: number;
}

const cutoutCache = new Map<string, Promise<CutoutResult>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function getWhiteCutout(
  src: string,
  threshold = 220,
  isMoto = false
): Promise<CutoutResult> {
  const key = `v3|${src}|${threshold}|${isMoto ? 'm' : 'c'}`;
  const existing = cutoutCache.get(key);
  if (existing) return existing;

  const promise = (async () => {
    const img = await loadImage(src);
    const maxW = 1040;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { url: src, width: w, height: h };

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const total = w * h;

    // Helper: is neutral very bright studio backdrop pixel
    const isNearWhite = (idx: number, minLum: number, maxSpread: number): boolean => {
      const i = idx * 4;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      return minC >= minLum && maxC - minC <= maxSpread;
    };

    // 1) Exterior BFS flood fill from all 4 outer edges
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const pushEdge = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (visited[idx]) return;
      // Allow slightly lower threshold near bottom studio floor sweep
      const isFloorZone = y > h * 0.74;
      const ok = isFloorZone
        ? isNearWhite(idx, Math.max(185, threshold - 26), 24)
        : isNearWhite(idx, threshold, 22);
      if (!ok) return;
      visited[idx] = 1;
      queue[tail++] = idx;
    };

    for (let x = 0; x < w; x++) {
      pushEdge(x, 0);
      pushEdge(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushEdge(0, y);
      pushEdge(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      d[idx * 4 + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) pushEdge(x - 1, y);
      if (x + 1 < w) pushEdge(x + 1, y);
      if (y > 0) pushEdge(x, y - 1);
      if (y + 1 < h) pushEdge(x, y + 1);
    }

    // 2) Interior enclosed pure-white pocket remover
    // Clears trapped white gaps inside motorcycle spokes/frames/forks and car wing struts/clear windows
    const pocketMinLum = isMoto ? 226 : 239;
    const pocketMaxSpread = isMoto ? 18 : 11;
    const minPocketPixels = isMoto ? 6 : 20;
    const pocketVisited = new Uint8Array(total);
    const pocketQueue = new Int32Array(total);

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const start = y * w + x;
        if (d[start * 4 + 3] === 0 || pocketVisited[start]) continue;
        if (!isNearWhite(start, pocketMinLum, pocketMaxSpread)) continue;

        let ph = 0;
        let pt = 0;
        pocketVisited[start] = 1;
        pocketQueue[pt++] = start;

        while (ph < pt) {
          const cur = pocketQueue[ph++];
          const cx = cur % w;
          const cy = (cur - cx) / w;

          if (cx > 0) {
            const n = cur - 1;
            if (!pocketVisited[n] && d[n * 4 + 3] !== 0 && isNearWhite(n, pocketMinLum - 6, pocketMaxSpread + 4)) {
              pocketVisited[n] = 1;
              pocketQueue[pt++] = n;
            }
          }
          if (cx + 1 < w) {
            const n = cur + 1;
            if (!pocketVisited[n] && d[n * 4 + 3] !== 0 && isNearWhite(n, pocketMinLum - 6, pocketMaxSpread + 4)) {
              pocketVisited[n] = 1;
              pocketQueue[pt++] = n;
            }
          }
          if (cy > 0) {
            const n = cur - w;
            if (!pocketVisited[n] && d[n * 4 + 3] !== 0 && isNearWhite(n, pocketMinLum - 6, pocketMaxSpread + 4)) {
              pocketVisited[n] = 1;
              pocketQueue[pt++] = n;
            }
          }
          if (cy + 1 < h) {
            const n = cur + w;
            if (!pocketVisited[n] && d[n * 4 + 3] !== 0 && isNearWhite(n, pocketMinLum - 6, pocketMaxSpread + 4)) {
              pocketVisited[n] = 1;
              pocketQueue[pt++] = n;
            }
          }
        }

        // Remove if pocket is big enough to be background gap (never touches tiny specular chrome dots)
        if (pt >= minPocketPixels) {
          for (let k = 0; k < pt; k++) {
            d[pocketQueue[k] * 4 + 3] = 0;
          }
        }
      }
    }

    // 3) Clear faint residual horizontal shadow band along bottom edges (disconnected gray specks)
    const floorStartY = Math.floor(h * 0.85);
    for (let y = floorStartY; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const i = idx * 4;
        if (d[i + 3] === 0) continue;
        if (isNearWhite(idx, 185, 16)) {
          d[i + 3] = 0;
        }
      }
    }

    // 4) Two-pass soft anti-alias & white-fringe cleanup so paint filters never turn edges bright yellow/white
    for (let pass = 0; pass < 2; pass++) {
      const fadeList: number[] = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const i = idx * 4;
          if (d[i + 3] === 0) continue;
          const touchesEmpty =
            d[(idx - 1) * 4 + 3] === 0 ||
            d[(idx + 1) * 4 + 3] === 0 ||
            d[(idx - w) * 4 + 3] === 0 ||
            d[(idx + w) * 4 + 3] === 0;
          if (touchesEmpty) {
            const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
            const spread = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
            if (lum > (pass === 0 ? 192 : 212) && spread < 26) {
              fadeList.push(idx);
            }
          }
        }
      }
      for (let k = 0; k < fadeList.length; k++) {
        const i = fadeList[k] * 4;
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (lum >= 224) {
          d[i + 3] = 0;
        } else {
          d[i + 3] = Math.round(d[i + 3] * Math.max(0.15, (232 - lum) / 48));
          // Slightly darken halo pixel to blend seamlessly into dark workshop/showroom
          d[i] = Math.round(d[i] * 0.72);
          d[i + 1] = Math.round(d[i + 1] * 0.72);
          d[i + 2] = Math.round(d[i + 2] * 0.72);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    return {
      url: canvas.toDataURL('image/png'),
      width: w,
      height: h,
    };
  })();

  cutoutCache.set(key, promise);
  return promise;
}

const windowMaskCache = new Map<string, Promise<string | null>>();

/**
 * Generates a cached pixel-accurate alpha mask PNG covering the vehicle's upper-cabin
 * dark window glass (matching raw source orientation before any flipX).
 * Uses the exact same vehicle silhouette flood-fill so tint NEVER bleeds onto background,
 * bright body paint, chrome trim, or tires/lower grilles.
 */
export function getWindowGlassMask(
  src: string,
  isMoto = false
): Promise<string | null> {
  const key = `win|v1|${src}|${isMoto ? 'm' : 'c'}`;
  const existing = windowMaskCache.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const img = await loadImage(src);
      // Use a slightly smaller working resolution for crisp, instant masking
      const maxW = 760;
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;

      ctx.drawImage(img, 0, 0, w, h);
      const srcData = ctx.getImageData(0, 0, w, h).data;
      const total = w * h;

      // 1) Identify exterior white studio background so we never touch background pixels
      const isBg = new Uint8Array(total);
      const queue = new Int32Array(total);
      let qh = 0;
      let qt = 0;

      const isNearWhite = (idx: number, minLum: number, maxSpread: number): boolean => {
        const i = idx * 4;
        const r = srcData[i];
        const g = srcData[i + 1];
        const b = srcData[i + 2];
        const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
        const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
        return minC >= minLum && maxC - minC <= maxSpread;
      };

      const pushBg = (x: number, y: number) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const idx = y * w + x;
        if (isBg[idx]) return;
        if (!isNearWhite(idx, 218, 22)) return;
        isBg[idx] = 1;
        queue[qt++] = idx;
      };

      for (let x = 0; x < w; x++) {
        pushBg(x, 0);
        pushBg(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        pushBg(0, y);
        pushBg(w - 1, y);
      }
      while (qh < qt) {
        const cur = queue[qh++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        if (cx > 0) pushBg(cx - 1, cy);
        if (cx + 1 < w) pushBg(cx + 1, cy);
        if (cy > 0) pushBg(cx, cy - 1);
        if (cy + 1 < h) pushBg(cx, cy + 1);
      }

      // 2) Candidate window glass mask strictly inside upper cabin (excludes tires/grilles/mirrors edges)
      const minX = Math.floor(w * (isMoto ? 0.56 : 0.16));
      const maxX = Math.ceil(w * (isMoto ? 0.90 : 0.84));
      const minY = Math.floor(h * (isMoto ? 0.08 : 0.14));
      const maxY = Math.ceil(h * (isMoto ? 0.34 : 0.445));

      const rawMask = new Uint8Array(total);
      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          const idx = y * w + x;
          if (isBg[idx]) continue;
          // Exclude silhouette outer fringe pixels (keeps window frame border crisp)
          if (
            x > 1 &&
            x < w - 2 &&
            y > 1 &&
            y < h - 2 &&
            (isBg[idx - 2] || isBg[idx + 2] || isBg[idx - w * 2] || isBg[idx + w * 2])
          ) {
            continue;
          }
          const i = idx * 4;
          const r = srcData[i];
          const g = srcData[i + 1];
          const b = srcData[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const spread = Math.max(r, g, b) - Math.min(r, g, b);
          // Dark-to-mid neutral glass & slightly blue-green laminated glass reflections
          const glassMaxLum = isMoto ? 105 : 122;
          if (lum >= 6 && lum <= glassMaxLum && spread <= 38) {
            rawMask[idx] = 1;
          }
        }
      }

      // 3) Connected-component filter: keep only genuine window panes (discard tiny trim/gap specks)
      const visited = new Uint8Array(total);
      const keep = new Uint8Array(total);
      const compQueue = new Int32Array(total);
      const minArea = isMoto ? 40 : Math.max(110, Math.round(total * 0.00045));

      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          const start = y * w + x;
          if (!rawMask[start] || visited[start]) continue;
          let ch = 0;
          let ct = 0;
          visited[start] = 1;
          compQueue[ct++] = start;
          let sumY = 0;
          while (ch < ct) {
            const cur = compQueue[ch++];
            const cx = cur % w;
            const cy = (cur - cx) / w;
            sumY += cy;
            if (cx > minX && rawMask[cur - 1] && !visited[cur - 1]) {
              visited[cur - 1] = 1;
              compQueue[ct++] = cur - 1;
            }
            if (cx + 1 < maxX && rawMask[cur + 1] && !visited[cur + 1]) {
              visited[cur + 1] = 1;
              compQueue[ct++] = cur + 1;
            }
            if (cy > minY && rawMask[cur - w] && !visited[cur - w]) {
              visited[cur - w] = 1;
              compQueue[ct++] = cur - w;
            }
            if (cy + 1 < maxY && rawMask[cur + w] && !visited[cur + w]) {
              visited[cur + w] = 1;
              compQueue[ct++] = cur + w;
            }
          }
          // Reject super-flat horizontal roof drip rails or tiny specks
          if (ct >= minArea && sumY / ct < maxY - 2) {
            for (let k = 0; k < ct; k++) {
              keep[compQueue[k]] = 1;
            }
          }
        }
      }

      // 4) Render soft feathered white mask PNG (CSS mask-image uses alpha channel)
      const out = ctx.createImageData(w, h);
      const od = out.data;
      let anyHit = false;
      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          const idx = y * w + x;
          // 3x3 box feather around kept glass pixels for smooth laminated glass edges
          let count = 0;
          for (let dy = -1; dy <= 1; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= h) continue;
            const row = ny * w;
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              if (nx >= 0 && nx < w && keep[row + nx]) count++;
            }
          }
          if (count === 0) continue;
          anyHit = true;
          const i = idx * 4;
          const srcLum = 0.299 * srcData[i] + 0.587 * srcData[i + 1] + 0.114 * srcData[i + 2];
          // Slightly stronger tint on darker glass, softer on bright sky reflection streaks
          const reflPreserve = Math.max(0.45, Math.min(1, 1.18 - srcLum / 165));
          const alpha = Math.round((count / 9) * 255 * reflPreserve);
          od[i] = 255;
          od[i + 1] = 255;
          od[i + 2] = 255;
          od[i + 3] = alpha;
        }
      }

      if (!anyHit) return null;
      ctx.putImageData(out, 0, 0);
      return canvas.toDataURL('image/png');
    } catch {
      return null;
    }
  })();

  windowMaskCache.set(key, promise);
  return promise;
}

