import * as THREE from 'three';

// High-detail procedural PBR textures (albedo + roughness + bump + emissive + sky reflection map).
// Cached once per renderer — zero network calls, zero 404s, razor-sharp grazing angles.

export interface StreetTexturePack {
  asphalt: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  glassFacade: THREE.CanvasTexture;
  glassRoughness: THREE.CanvasTexture;
  glassEmissive: THREE.CanvasTexture;
  stoneFacade: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  stoneEmissive: THREE.CanvasTexture;
  industrialWall: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  smokePuff: THREE.CanvasTexture;
  sparkGlow: THREE.CanvasTexture;
  skidMark: THREE.CanvasTexture;
  envDay: THREE.CanvasTexture;
  envSunset: THREE.CanvasTexture;
  envNight: THREE.CanvasTexture;
  dispose: () => void;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mkCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function cfgTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createSkyEnvTexture(
  zenith: string,
  midSky: string,
  horizon: string,
  citySil: string,
  ground: string,
  sunCol: string,
  sunX: number,
  sunY: number
): THREE.CanvasTexture {
  const [c, g] = mkCanvas(512, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, zenith);
  grad.addColorStop(0.32, midSky);
  grad.addColorStop(0.49, horizon);
  grad.addColorStop(0.52, citySil);
  grad.addColorStop(0.65, ground);
  grad.addColorStop(1.0, '#181a1e');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  // Crisp bright sun reflection lobe for automotive clearcoat highlights
  const sg = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, 72);
  sg.addColorStop(0, sunCol);
  sg.addColorStop(0.22, 'rgba(255,244,218,0.65)');
  sg.addColorStop(1, 'rgba(255,244,218,0)');
  g.fillStyle = sg;
  g.fillRect(0, 0, 512, 256);

  // Subtle reflected clouds & skyline buildings band
  const rng = makeRng(777);
  g.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    g.ellipse(rng() * 512, 34 + rng() * 58, 22 + rng() * 44, 5 + rng() * 9, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = citySil;
  for (let x = 0; x < 512; x += 12) {
    const h = 4 + rng() * 14;
    g.fillRect(x, 128 - h, 10, h + 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStreetTexturePack(maxAniso: number): StreetTexturePack {
  const all: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    all.push(t);
    return t;
  };

  // 1. Weathered aggregate asphalt (color + roughness + bump + tar cracks + tire wear polish)
  const [ac, ag] = mkCanvas(512, 512);
  const [arc, arg] = mkCanvas(512, 512);
  const [abc, abg] = mkCanvas(512, 512);
  {
    const rng = makeRng(101);
    ag.fillStyle = '#2b2e33';
    ag.fillRect(0, 0, 512, 512);
    arg.fillStyle = '#c2c2c2';
    arg.fillRect(0, 0, 512, 512);
    abg.fillStyle = '#808080';
    abg.fillRect(0, 0, 512, 512);

    // Subtle macro patches (weathered vs fresh asphalt)
    for (let i = 0; i < 24; i++) {
      const px = rng() * 512;
      const py = rng() * 512;
      const r = 40 + rng() * 90;
      const gr = ag.createRadialGradient(px, py, 6, px, py, r);
      const dark = rng() > 0.45;
      gr.addColorStop(0, dark ? 'rgba(20,22,26,0.16)' : 'rgba(62,66,72,0.14)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ag.fillStyle = gr;
      ag.fillRect(0, 0, 512, 512);
    }

    // Fine stone aggregate speckle
    for (let i = 0; i < 22000; i++) {
      const v = 26 + Math.floor(rng() * 52);
      const x = rng() * 512;
      const y = rng() * 512;
      const sz = 1 + rng() * 1.9;
      ag.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      ag.fillRect(x, y, sz, sz);
      const rv = 155 + Math.floor(rng() * 88);
      arg.fillStyle = `rgb(${rv},${rv},${rv})`;
      arg.fillRect(x, y, sz, sz);
      const bv = 72 + Math.floor(rng() * 116);
      abg.fillStyle = `rgb(${bv},${bv},${bv})`;
      abg.fillRect(x, y, sz, sz);
    }

    // Longitudinal tire-wear polished tracks
    ag.fillStyle = 'rgba(16,18,22,0.18)';
    arg.fillStyle = 'rgba(105,105,105,0.34)';
    for (const tx of [92, 168, 344, 420]) {
      ag.fillRect(tx, 0, 34, 512);
      arg.fillRect(tx, 0, 34, 512);
    }

    // Subtle hairline tar repair cracks
    ag.strokeStyle = 'rgba(15,17,20,0.45)';
    ag.lineWidth = 1.6;
    arg.strokeStyle = 'rgba(72,72,72,0.5)';
    arg.lineWidth = 2.2;
    for (let k = 0; k < 4; k++) {
      let cx = rng() * 512;
      let cy = rng() * 512;
      ag.beginPath();
      arg.beginPath();
      ag.moveTo(cx, cy);
      arg.moveTo(cx, cy);
      for (let s = 0; s < 8; s++) {
        cx += (rng() - 0.5) * 34;
        cy += (rng() - 0.5) * 34;
        ag.lineTo(cx, cy);
        arg.lineTo(cx, cy);
      }
      ag.stroke();
      arg.stroke();
    }
  }
  const asphalt = track(cfgTex(ac, 1, 1, true, maxAniso));
  const asphaltRoughness = track(cfgTex(arc, 1, 1, false, maxAniso));
  const asphaltBump = track(cfgTex(abc, 1, 1, false, maxAniso));

  // 2. Concrete sidewalk slabs (albedo + expansion-joint bump)
  const [sc, sg] = mkCanvas(256, 256);
  const [sbc, sbg] = mkCanvas(256, 256);
  {
    const rng = makeRng(202);
    sg.fillStyle = '#aba59c';
    sg.fillRect(0, 0, 256, 256);
    sbg.fillStyle = '#b4b4b4';
    sbg.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4800; i++) {
      const v = 136 + Math.floor(rng() * 58);
      const x = rng() * 256;
      const y = rng() * 256;
      sg.fillStyle = `rgba(${v},${v - 3},${v - 7},0.22)`;
      sg.fillRect(x, y, 2, 2);
      const bv = 130 + Math.floor(rng() * 68);
      sbg.fillStyle = `rgb(${bv},${bv},${bv})`;
      sbg.fillRect(x, y, 2, 2);
    }
    sg.strokeStyle = 'rgba(62,58,52,0.38)';
    sg.lineWidth = 2.2;
    sbg.strokeStyle = '#363636';
    sbg.lineWidth = 3;
    for (let p = 0; p <= 256; p += 64) {
      sg.beginPath();
      sg.moveTo(p, 0);
      sg.lineTo(p, 256);
      sg.moveTo(0, p);
      sg.lineTo(256, p);
      sg.stroke();
      sbg.beginPath();
      sbg.moveTo(p, 0);
      sbg.lineTo(p, 256);
      sbg.moveTo(0, p);
      sbg.lineTo(256, p);
      sbg.stroke();
    }
  }
  const sidewalk = track(cfgTex(sc, 32, 32, true, maxAniso));
  const sidewalkBump = track(cfgTex(sbc, 32, 32, false, maxAniso));

  // 3. Natural meadow grass with soft tonal patches
  const [gc, gg] = mkCanvas(256, 256);
  {
    const rng = makeRng(303);
    gg.fillStyle = '#48663a';
    gg.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) {
      const gr = gg.createRadialGradient(rng() * 256, rng() * 256, 4, rng() * 256, rng() * 256, 56);
      gr.addColorStop(0, rng() > 0.5 ? 'rgba(98,128,68,0.28)' : 'rgba(42,64,34,0.28)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      gg.fillStyle = gr;
      gg.fillRect(0, 0, 256, 256);
    }
    for (let i = 0; i < 6500; i++) {
      gg.fillStyle = rng() > 0.5 ? 'rgba(112,140,78,0.34)' : 'rgba(42,66,32,0.34)';
      gg.fillRect(rng() * 256, rng() * 256, 2 + rng() * 3, 2 + rng() * 2.5);
    }
  }
  const grass = track(cfgTex(gc, 8, 8, true, maxAniso));

  // 4. Rippled coastal sand
  const [sdc, sdg] = mkCanvas(256, 256);
  {
    const rng = makeRng(404);
    sdg.fillStyle = '#d9c49c';
    sdg.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 8) {
      sdg.fillStyle = y % 16 === 0 ? 'rgba(244,230,198,0.18)' : 'rgba(168,146,110,0.14)';
      sdg.fillRect(0, y, 256, 4);
    }
    for (let i = 0; i < 4800; i++) {
      sdg.fillStyle = rng() > 0.5 ? 'rgba(242,228,196,0.38)' : 'rgba(176,154,118,0.3)';
      sdg.fillRect(rng() * 256, rng() * 256, 2, 1.5);
    }
  }
  const sand = track(cfgTex(sdc, 4, 30, true, maxAniso));

  // 5. Skyscraper glass curtain wall (albedo + specular roughness + rich night emissive)
  const [fc, fg] = mkCanvas(512, 512);
  const [frc, frg] = mkCanvas(512, 512);
  const [fec, feg] = mkCanvas(512, 512);
  {
    const rng = makeRng(505);
    fg.fillStyle = '#1b2836';
    fg.fillRect(0, 0, 512, 512);
    frg.fillStyle = '#b4b4b4';
    frg.fillRect(0, 0, 512, 512);
    feg.fillStyle = '#000000';
    feg.fillRect(0, 0, 512, 512);

    const cols = 10;
    const rows = 20;
    const cw = 512 / cols;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const floorLitBias = rng() > 0.7 ? 0.35 : 0.62;
      for (let c = 0; c < cols; c++) {
        const x = c * cw + 3;
        const y = r * rh + 4;
        const w = cw - 6;
        const h = rh - 8;
        const tint = rng();
        const lit = rng() > floorLitBias;
        const grad = fg.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, tint > 0.55 ? '#6e9ac0' : tint > 0.25 ? '#4c7291' : '#3a5772');
        grad.addColorStop(0.55, '#2b4258');
        grad.addColorStop(1, '#1e2e3f');
        fg.fillStyle = grad;
        fg.fillRect(x, y, w, h);

        // Glass pane smooth, metal mullion rough
        frg.fillStyle = '#242424';
        frg.fillRect(x, y, w, h);

        // Subtle interior blinds on some windows
        if (rng() > 0.65) {
          fg.fillStyle = 'rgba(210,220,228,0.16)';
          fg.fillRect(x + 1, y + 1, w - 2, h * (0.25 + rng() * 0.35));
        }

        if (lit) {
          const warm = rng() > 0.26;
          feg.fillStyle = warm
            ? `rgba(255,${196 + Math.floor(rng() * 40)},${118 + Math.floor(rng() * 48)},${0.58 + rng() * 0.42})`
            : `rgba(178,214,248,${0.44 + rng() * 0.36})`;
          feg.fillRect(x + 1, y + 1, w - 2, h - 2);
          // Subtle interior ceiling fixture shadow band
          feg.fillStyle = 'rgba(0,0,0,0.22)';
          feg.fillRect(x + 1, y + h * 0.58, w - 2, h * 0.4);
        }
      }
      // Crisp floor spandrel beam
      fg.fillStyle = '#151f2b';
      fg.fillRect(0, r * rh, 512, 3.5);
    }
  }
  const glassFacade = track(cfgTex(fc, 2, 2, true, maxAniso));
  const glassRoughness = track(cfgTex(frc, 2, 2, false, maxAniso));
  const glassEmissive = track(cfgTex(fec, 2, 2, true, maxAniso));

  // 6. Stone/limestone mid-rise office facade (albedo + bump + warm night emissive)
  const [stc, stg] = mkCanvas(256, 256);
  const [stbc, stbg] = mkCanvas(256, 256);
  const [sec, seg] = mkCanvas(256, 256);
  {
    const rng = makeRng(606);
    stg.fillStyle = '#b9afa0';
    stg.fillRect(0, 0, 256, 256);
    stbg.fillStyle = '#c8c8c8';
    stbg.fillRect(0, 0, 256, 256);
    seg.fillStyle = '#000000';
    seg.fillRect(0, 0, 256, 256);

    const cols = 6;
    const rows = 8;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      stg.fillStyle = 'rgba(72,66,58,0.28)';
      stg.fillRect(0, r * rh, 256, 3);
      stbg.fillStyle = '#707070';
      stbg.fillRect(0, r * rh, 256, 3);
      for (let c = 0; c < cols; c++) {
        const x = c * cw + 7;
        const y = r * rh + 6;
        const w = cw - 14;
        const h = rh - 12;
        stg.fillStyle = '#293744';
        stg.fillRect(x, y, w, h);
        stg.strokeStyle = '#8b8174';
        stg.lineWidth = 1.6;
        stg.strokeRect(x, y, w, h);
        // Deep recessed window in bump map
        stbg.fillStyle = '#262626';
        stbg.fillRect(x, y, w, h);
        if (rng() > 0.6) {
          seg.fillStyle = `rgba(255,205,132,${0.5 + rng() * 0.42})`;
          seg.fillRect(x + 2, y + 2, w - 4, h - 4);
        }
      }
    }
  }
  const stoneFacade = track(cfgTex(stc, 2, 2, true, maxAniso));
  const stoneBump = track(cfgTex(stbc, 2, 2, false, maxAniso));
  const stoneEmissive = track(cfgTex(sec, 2, 2, true, maxAniso));

  // 7. Corrugated industrial warehouse wall
  const [ic, ig] = mkCanvas(128, 128);
  {
    ig.fillStyle = '#82878d';
    ig.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ig.fillStyle = 'rgba(0,0,0,0.16)';
      ig.fillRect(x, 0, 3, 128);
      ig.fillStyle = 'rgba(255,255,255,0.11)';
      ig.fillRect(x + 3, 0, 2, 128);
    }
    ig.fillStyle = '#444a50';
    ig.fillRect(0, 96, 128, 32);
  }
  const industrialWall = track(cfgTex(ic, 2, 1, true, maxAniso));

  // 8. Terracotta roof tile pattern + bump
  const [rc, rg] = mkCanvas(128, 128);
  const [rbc, rbg] = mkCanvas(128, 128);
  {
    rg.fillStyle = '#9c523b';
    rg.fillRect(0, 0, 128, 128);
    rbg.fillStyle = '#909090';
    rbg.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      rg.strokeStyle = 'rgba(48,20,10,0.38)';
      rg.lineWidth = 2;
      rg.beginPath();
      rg.moveTo(0, y);
      rg.lineTo(128, y);
      rg.stroke();
      rbg.strokeStyle = '#303030';
      rbg.lineWidth = 2.5;
      rbg.beginPath();
      rbg.moveTo(0, y);
      rbg.lineTo(128, y);
      rbg.stroke();
      for (let x = (y % 32 === 0 ? 0 : 8); x < 128; x += 16) {
        rg.fillStyle = 'rgba(255,195,156,0.11)';
        rg.fillRect(x + 2, y + 2, 10, 12);
        rbg.fillStyle = '#dcdcdc';
        rbg.fillRect(x + 3, y + 2, 8, 12);
      }
    }
  }
  const roofTile = track(cfgTex(rc, 2, 2, true, maxAniso));
  const roofBump = track(cfgTex(rbc, 2, 2, false, maxAniso));

  // 9. Soft radial contact shadow
  const [cc, cg] = mkCanvas(128, 128);
  {
    const g = cg.createRadialGradient(64, 64, 14, 64, 64, 60);
    g.addColorStop(0, 'rgba(0,0,0,0.76)');
    g.addColorStop(0.56, 'rgba(0,0,0,0.4)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cg.fillStyle = g;
    cg.fillRect(0, 0, 128, 128);
  }
  const contactShadow = track(new THREE.CanvasTexture(cc));
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 10. Soft smoke puff sprite
  const [pc, pg] = mkCanvas(64, 64);
  {
    const g = pg.createRadialGradient(32, 32, 3, 32, 32, 30);
    g.addColorStop(0, 'rgba(238,238,235,0.78)');
    g.addColorStop(0.52, 'rgba(212,212,210,0.36)');
    g.addColorStop(1, 'rgba(200,200,198,0)');
    pg.fillStyle = g;
    pg.fillRect(0, 0, 64, 64);
  }
  const smokePuff = track(new THREE.CanvasTexture(pc));
  smokePuff.colorSpace = THREE.SRGBColorSpace;

  // 11. Additive spark glow sprite
  const [spc, spg] = mkCanvas(32, 32);
  {
    const g = spg.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, 'rgba(255,255,235,1)');
    g.addColorStop(0.35, 'rgba(255,180,55,0.9)');
    g.addColorStop(1, 'rgba(255,80,0,0)');
    spg.fillStyle = g;
    spg.fillRect(0, 0, 32, 32);
  }
  const sparkGlow = track(new THREE.CanvasTexture(spc));
  sparkGlow.colorSpace = THREE.SRGBColorSpace;

  // 12. Tire skidmark decal texture
  const [skc, skg] = mkCanvas(32, 64);
  {
    const g = skg.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, 'rgba(10,10,12,0)');
    g.addColorStop(0.2, 'rgba(10,10,12,0.72)');
    g.addColorStop(0.5, 'rgba(8,8,10,0.84)');
    g.addColorStop(0.8, 'rgba(10,10,12,0.72)');
    g.addColorStop(1, 'rgba(10,10,12,0)');
    skg.fillStyle = g;
    skg.fillRect(0, 0, 32, 64);
  }
  const skidMark = track(new THREE.CanvasTexture(skc));
  skidMark.colorSpace = THREE.SRGBColorSpace;

  // 13. Realistic outdoor equirectangular sky/horizon reflection maps for Day / Sunset / Night
  const envDay = track(
    createSkyEnvTexture('#1e5fa8', '#68a2dc', '#dcebfa', '#4d5d6e', '#34383d', 'rgba(255,252,235,1)', 340, 72)
  );
  const envSunset = track(
    createSkyEnvTexture('#1d2c56', '#72466a', '#f29a58', '#332836', '#242024', 'rgba(255,215,130,1)', 115, 118)
  );
  const envNight = track(
    createSkyEnvTexture('#050914', '#0e1b33', '#1f3252', '#0b101a', '#121418', 'rgba(210,226,255,0.85)', 310, 64)
  );

  return {
    asphalt,
    asphaltRoughness,
    asphaltBump,
    sidewalk,
    sidewalkBump,
    grass,
    sand,
    glassFacade,
    glassRoughness,
    glassEmissive,
    stoneFacade,
    stoneBump,
    stoneEmissive,
    industrialWall,
    roofTile,
    roofBump,
    contactShadow,
    smokePuff,
    sparkGlow,
    skidMark,
    envDay,
    envSunset,
    envNight,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
