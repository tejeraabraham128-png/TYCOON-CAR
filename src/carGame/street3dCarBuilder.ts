import * as THREE from 'three';
import type { StreetVehicleConfig } from './streetEngine';
import type { CarRenderKey } from './types';

// Sculpted multi-part PBR 3D vehicle builder with real articulated human driver/rider,
// translucent tinted glass, sculpted interior seats matching draft.interiorMaterialId,
// rotating steering wheel, stance ride height, and ALL 12 livery decorations.
// Local axes: +X forward, +Y up, +Z right.

export interface BuiltVehicle3D {
  root: THREE.Group;
  bodyGroup: THREE.Group; // tilts gently for pitch/roll suspension feel & moto lean
  frontSteerPivots: THREE.Group[];
  wheels: THREE.Object3D[];
  steeringWheel: THREE.Group | null;
  driverHead: THREE.Object3D | null;
  driverTorso: THREE.Object3D | null;
  isMoto: boolean;
  wheelRadius: number;
  brakeLightMat: THREE.MeshStandardMaterial;
  reverseLightMat: THREE.MeshStandardMaterial;
  headLightMat: THREE.MeshStandardMaterial;
  brakeDiscMat: THREE.MeshStandardMaterial;
  flameMeshes: THREE.Mesh[];
  hoodCamOffset: THREE.Vector3;
  chaseBaseDist: number;
  chaseHeight: number;
  rearAxleX: number;
  rearTrackHalf: number;
  wheelWidth: number;
  halfLength: number;
  halfWidth: number;
  dispose: () => void;
}

interface BodyProfileSpec {
  length: number;
  width: number;
  wheelRadius: number;
  wheelWidth: number;
  frontAxleX: number;
  rearAxleX: number;
  profile: [number, number][];
  cabin?: [number, number][];
  cabinWidthRatio?: number;
  hoodOffset: number;
  roofHeight: number;
  isOpenTop?: boolean;
  hasBed?: boolean;
  isRaceWing?: boolean;
  isHyper?: boolean;
}

function getSpec(key: CarRenderKey): BodyProfileSpec {
  switch (key) {
    case 'hyper_oval':
    case 'wedge_v12':
    case 'italian_mid':
    case 'gt_rear':
    case 'mega_track':
    case 'race':
      return {
        length: 4.78,
        width: 2.08,
        wheelRadius: 0.36,
        wheelWidth: 0.32,
        frontAxleX: 1.48,
        rearAxleX: -1.42,
        profile: [
          [-2.36, 0.24],
          [-2.38, 0.72],
          [-1.92, 0.94],
          [-1.08, 0.98],
          [-0.35, 1.06],
          [0.52, 0.94],
          [1.38, 0.7],
          [2.16, 0.54],
          [2.39, 0.31],
          [2.24, 0.14],
          [-2.18, 0.14],
        ],
        cabin: [
          [-1.24, 0.84],
          [-0.52, 1.18],
          [0.34, 1.15],
          [1.08, 0.68],
          [-1.12, 0.68],
        ],
        cabinWidthRatio: 0.79,
        hoodOffset: 0.72,
        roofHeight: 1.18,
        isRaceWing: key === 'race' || key === 'mega_track' || key === 'gt_rear',
        isHyper: true,
      };

    case 'suv':
    case 'suv_boxy':
      return {
        length: 4.82,
        width: 2.02,
        wheelRadius: 0.41,
        wheelWidth: 0.27,
        frontAxleX: 1.5,
        rearAxleX: -1.48,
        profile: [
          [-2.36, 0.34],
          [-2.38, 1.04],
          [-2.16, 1.08],
          [1.12, 1.06],
          [2.12, 1.0],
          [2.38, 0.76],
          [2.32, 0.34],
          [-2.2, 0.32],
        ],
        cabin: [
          [-2.12, 1.08],
          [-2.02, 1.72],
          [0.54, 1.72],
          [1.1, 1.06],
        ],
        cabinWidthRatio: 0.88,
        hoodOffset: 1.06,
        roofHeight: 1.76,
      };

    case 'pickup':
      return {
        length: 5.25,
        width: 2.06,
        wheelRadius: 0.42,
        wheelWidth: 0.28,
        frontAxleX: 1.68,
        rearAxleX: -1.56,
        profile: [
          [-2.58, 0.38],
          [-2.6, 1.06],
          [-0.45, 1.06],
          [1.24, 1.08],
          [2.36, 1.02],
          [2.58, 0.78],
          [2.52, 0.36],
          [-2.42, 0.36],
        ],
        cabin: [
          [-0.36, 1.08],
          [-0.32, 1.72],
          [0.68, 1.72],
          [1.18, 1.08],
        ],
        cabinWidthRatio: 0.88,
        hoodOffset: 1.08,
        roofHeight: 1.76,
        hasBed: true,
      };

    case 'hatchback':
      return {
        length: 4.18,
        width: 1.86,
        wheelRadius: 0.32,
        wheelWidth: 0.22,
        frontAxleX: 1.32,
        rearAxleX: -1.28,
        profile: [
          [-2.05, 0.24],
          [-2.08, 0.86],
          [1.06, 0.88],
          [1.86, 0.74],
          [2.08, 0.5],
          [1.98, 0.22],
          [-1.92, 0.22],
        ],
        cabin: [
          [-1.76, 0.88],
          [-1.52, 1.42],
          [0.42, 1.42],
          [1.02, 0.86],
        ],
        cabinWidthRatio: 0.86,
        hoodOffset: 0.88,
        roofHeight: 1.46,
      };

    case 'cabrio':
      return {
        length: 4.55,
        width: 1.94,
        wheelRadius: 0.34,
        wheelWidth: 0.25,
        frontAxleX: 1.42,
        rearAxleX: -1.36,
        profile: [
          [-2.24, 0.24],
          [-2.26, 0.78],
          [-1.75, 0.86],
          [0.72, 0.84],
          [1.18, 0.84],
          [2.02, 0.68],
          [2.26, 0.44],
          [2.16, 0.2],
          [-2.1, 0.2],
        ],
        cabinWidthRatio: 0.84,
        hoodOffset: 0.84,
        roofHeight: 1.24,
        isOpenTop: true,
      };

    case 'coupe':
    case 'sport_coupe':
      return {
        length: 4.62,
        width: 1.96,
        wheelRadius: 0.34,
        wheelWidth: 0.26,
        frontAxleX: 1.44,
        rearAxleX: -1.38,
        profile: [
          [-2.28, 0.24],
          [-2.32, 0.82],
          [-1.72, 0.88],
          [1.18, 0.84],
          [2.08, 0.66],
          [2.32, 0.42],
          [2.2, 0.2],
          [-2.15, 0.2],
        ],
        cabin: [
          [-1.56, 0.85],
          [-0.86, 1.28],
          [0.44, 1.26],
          [1.08, 0.82],
        ],
        cabinWidthRatio: 0.83,
        hoodOffset: 0.84,
        roofHeight: 1.32,
      };

    default: // sedan
      return {
        length: 4.68,
        width: 1.92,
        wheelRadius: 0.33,
        wheelWidth: 0.24,
        frontAxleX: 1.44,
        rearAxleX: -1.38,
        profile: [
          [-2.3, 0.24],
          [-2.34, 0.86],
          [-1.7, 0.9],
          [1.08, 0.88],
          [2.05, 0.76],
          [2.34, 0.48],
          [2.22, 0.22],
          [-2.16, 0.22],
        ],
        cabin: [
          [-1.58, 0.9],
          [-0.98, 1.4],
          [0.38, 1.4],
          [1.04, 0.88],
        ],
        cabinWidthRatio: 0.85,
        hoodOffset: 0.9,
        roofHeight: 1.42,
      };
  }
}

function makeRoundedShape(pts: [number, number][]): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    s.lineTo(pts[i][0], pts[i][1]);
  }
  s.closePath();
  return s;
}

function createCaliperColor(id: string | undefined): number {
  if (!id) return 0xb91c1c;
  if (/yellow|gold|amber/i.test(id)) return 0xd9a11b;
  if (/blue|cyan/i.test(id)) return 0x2563eb;
  if (/green|lime/i.test(id)) return 0x16a34a;
  if (/orange/i.test(id)) return 0xea580c;
  if (/black|dark/i.test(id)) return 0x1f2937;
  if (/silver|chrome|grey/i.test(id)) return 0x9ca3af;
  return 0xc82820;
}

function getSeatColor(interiorMaterialId: string | undefined): number {
  switch (interiorMaterialId) {
    case 'nappa':
      return 0x5c311f;
    case 'leather':
      return 0x704127;
    case 'alcantara':
      return 0x2b323e;
    default:
      return 0x475569;
  }
}

function getStanceOffsetY(stanceId: string | undefined): number {
  switch (stanceId) {
    case 'sport_low':
      return -0.055;
    case 'slammed':
      return -0.095;
    case 'rally_lift':
      return 0.09;
    default:
      return 0;
  }
}

function createCamoTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 29) % 256, (i * 19) % 128);
      ctx.lineTo(((i * 29) % 256) + 38, ((i * 19) % 128) + 12);
      ctx.lineTo(((i * 29) % 256) + 22, ((i * 19) % 128) + 42);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 10; i++) {
      ctx.fillRect((i * 41) % 230, (i * 31) % 108, 28, 16);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a realistic sculpted 3D human driver seated inside a car (oriented facing +X).
 * Returns references to head & torso so the renderer turns the head into corners and shifts weight!
 */
function buildCarDriver3D(
  x: number,
  y: number,
  z: number,
  isRaceSuit: boolean,
  suitColorHex: number,
  track: <T extends { dispose: () => void }>(d: T) => T
): { group: THREE.Group; head: THREE.Group; torso: THREE.Group } {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xc99674, roughness: 0.72, metalness: 0.04 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: 0x221a16, roughness: 0.85 }));
  const jacketMat = track(
    new THREE.MeshStandardMaterial({
      color: isRaceSuit ? suitColorHex : 0x1e293b,
      roughness: isRaceSuit ? 0.56 : 0.78,
      metalness: 0.08,
    })
  );
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: isRaceSuit ? 0xe5e7eb : 0xcbd5e1, roughness: 0.82 }));
  const helmetMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.16, metalness: 0.25, clearcoat: 1.0 })
  );
  const visorMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x09131e, roughness: 0.05, metalness: 0.85, clearcoat: 1.0 })
  );

  // Pelvis / seated base
  const pelvis = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.14, 0.34)), jacketMat);
  pelvis.position.set(0, 0.07, 0);
  group.add(pelvis);

  // Upper body pivot (tilts subtly under lateral G forces)
  const torso = new THREE.Group();
  torso.position.set(-0.02, 0.12, 0);
  group.add(torso);

  // Sculpted torso slightly reclined back
  const chest = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.14, 0.3, 4, 10)), jacketMat);
  chest.position.set(-0.04, 0.22, 0);
  chest.scale.set(0.78, 1.0, 1.24);
  chest.rotation.z = 0.22;
  torso.add(chest);

  // Shoulder line & collar detail
  const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 10)), shirtMat);
  collar.position.set(-0.08, 0.42, 0);
  torso.add(collar);

  // Arms reaching forward onto steering wheel (bent shoulder -> forearm -> gloved hands)
  const armGeo = track(new THREE.CapsuleGeometry(0.048, 0.26, 4, 8));
  const handGeo = track(new THREE.SphereGeometry(0.044, 8, 8));
  for (const side of [-1, 1]) {
    const upperArm = new THREE.Mesh(armGeo, jacketMat);
    upperArm.position.set(0.09, 0.32, side * 0.2);
    upperArm.rotation.z = -1.1;
    upperArm.rotation.y = side * 0.14;
    torso.add(upperArm);

    const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.04, 0.24, 4, 8)), jacketMat);
    forearm.position.set(0.28, 0.28, side * 0.16);
    forearm.rotation.z = -1.42;
    forearm.rotation.y = side * 0.12;
    torso.add(forearm);

    const hand = new THREE.Mesh(handGeo, isRaceSuit ? jacketMat : skinMat);
    hand.position.set(0.41, 0.28, side * 0.145);
    torso.add(hand);
  }

  // Head pivot (turns smoothly toward steering direction!)
  const head = new THREE.Group();
  head.position.set(-0.08, 0.49, 0);
  torso.add(head);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.058, 0.08, 10)), skinMat);
  neck.position.y = -0.02;
  head.add(neck);

  if (isRaceSuit) {
    // Full-face glossy racing helmet with dark reflective visor
    const shell = new THREE.Mesh(track(new THREE.SphereGeometry(0.128, 16, 14)), helmetMat);
    shell.scale.set(1.1, 1.0, 0.96);
    shell.position.set(0.01, 0.08, 0);
    head.add(shell);

    const visor = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.068, 0.17)), visorMat);
    visor.position.set(0.095, 0.085, 0);
    head.add(visor);
  } else {
    // Realistic human head, nose hint, hair & dark sunglasses
    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.106, 14, 12)), skinMat);
    skull.scale.set(1.06, 1.12, 0.94);
    skull.position.set(0.01, 0.08, 0);
    head.add(skull);

    const hair = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat
    );
    hair.scale.set(1.08, 1.05, 0.98);
    hair.position.set(0.0, 0.09, 0);
    head.add(hair);

    const glasses = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.032, 0.145)), visorMat);
    glasses.position.set(0.105, 0.085, 0);
    head.add(glasses);
  }

  return { group, head, torso };
}

/**
 * Builds sculpted automotive seat inside 3D cabin (cushion, reclined bolster backrest, chrome posts, headrest).
 */
function buildCarSeat3D(
  x: number,
  y: number,
  z: number,
  seatMat: THREE.Material,
  darkTrimMat: THREE.Material,
  chromeMat: THREE.Material,
  isBucket: boolean,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  // Cushion base
  const cush = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.11, 0.48)), seatMat);
  cush.position.set(0.12, 0.06, 0);
  g.add(cush);

  // Side bolsters on seat bottom
  const bGeo = track(new THREE.BoxGeometry(0.46, 0.14, 0.07));
  for (const sz of [-0.22, 0.22]) {
    const b = new THREE.Mesh(bGeo, seatMat);
    b.position.set(0.12, 0.09, sz);
    g.add(b);
  }

  // Reclined backrest
  const backGrp = new THREE.Group();
  backGrp.position.set(-0.08, 0.1, 0);
  backGrp.rotation.z = 0.24;
  g.add(backGrp);

  const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.54, 0.46)), seatMat);
  back.position.set(0, 0.27, 0);
  backGrp.add(back);

  const shell = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.52, 0.44)), darkTrimMat);
  shell.position.set(-0.065, 0.27, 0);
  backGrp.add(shell);

  // Side wings for true bucket depth
  if (isBucket) {
    const wGeo = track(new THREE.BoxGeometry(0.16, 0.48, 0.08));
    for (const sz of [-0.22, 0.22]) {
      const w = new THREE.Mesh(wGeo, seatMat);
      w.position.set(0.04, 0.28, sz);
      backGrp.add(w);
    }
  }

  // Twin chrome headrest posts + contoured headrest cushion
  const postGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6));
  for (const pz of [-0.07, 0.07]) {
    const post = new THREE.Mesh(postGeo, chromeMat);
    post.position.set(0, 0.57, pz);
    backGrp.add(post);
  }
  const hr = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.18, 0.24)), seatMat);
  hr.position.set(0.01, 0.66, 0);
  backGrp.add(hr);

  return g;
}

export function buildVehicle3D(
  car: StreetVehicleConfig,
  contactShadowTex: THREE.Texture,
  castShadow: boolean
): BuiltVehicle3D {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const { draft, renderKey } = car;
  const finish = draft.paintFinishId || 'metallic';
  const paintColor = new THREE.Color().setHSL(
    ((draft.paintHue ?? 210) % 360) / 360,
    Math.max(0, Math.min(1, (draft.paintSat ?? 75) / 100)),
    Math.max(0.08, Math.min(0.92, (draft.paintLight ?? 44) / 100))
  );

  const paintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: finish === 'metallic' ? 0.68 : finish === 'pearl' ? 0.58 : finish === 'matte' ? 0.14 : 0.25,
      roughness: finish === 'matte' ? 0.62 : finish === 'solid' ? 0.26 : 0.18,
      clearcoat: finish === 'matte' ? 0.08 : 1.0,
      clearcoatRoughness: finish === 'matte' ? 0.65 : 0.07,
      envMapIntensity: 1.35,
    })
  );

  const darkTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.78, metalness: 0.24 })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.15, metalness: 0.94 })
  );
  const rubberMat = track(
    new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.88, metalness: 0.05 })
  );
  const rimColorMap: Record<string, number> = {
    oem: 0xd0d6dc,
    black: 0x16191e,
    graphite: 0x4b5563,
    gold: 0xc9932c,
    bronze: 0x8f5623,
    white: 0xf1f5f9,
    red: 0xdc2626,
    blue: 0x2563eb,
    chrome: 0xeef2f7,
  };
  const rimTintHex = rimColorMap[draft.rimTintId || 'oem'] ?? 0xd0d6dc;
  const rimMat = track(
    new THREE.MeshStandardMaterial({
      color: rimTintHex,
      roughness: draft.rimTintId === 'chrome' ? 0.08 : draft.rimTintId === 'black' ? 0.45 : 0.22,
      metalness: draft.rimTintId === 'white' ? 0.25 : 0.9,
    })
  );
  const discMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x737980,
      emissive: 0xff3b14,
      emissiveIntensity: 0,
      roughness: 0.34,
      metalness: 0.86,
    })
  );
  const caliperMat = track(
    new THREE.MeshStandardMaterial({ color: createCaliperColor(draft.frontCaliperId), roughness: 0.35, metalness: 0.45 })
  );

  // Translucent tinted glass so the real driver, seats & steering wheel show clearly inside!
  const tintOpacityPct = Math.max(0, Math.min(100, draft.windowTintOpacity ?? 0));
  const glassOpacity = Math.min(0.84, 0.32 + (tintOpacityPct / 100) * 0.52);
  const glassTintColor = tintOpacityPct > 10 && draft.windowTintColor ? draft.windowTintColor : '#1a2f44';
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: glassTintColor,
      transparent: true,
      opacity: glassOpacity,
      depthWrite: false,
      roughness: 0.06,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
      side: THREE.DoubleSide,
    })
  );

  const headLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff5d8,
      emissiveIntensity: 0.95,
      roughness: 0.1,
    })
  );
  const brakeLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8f1a16,
      emissive: 0xff2218,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
  );
  const reverseLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd0d4da,
      emissive: 0xffffff,
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const flameMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xff8b2c,
      transparent: true,
      opacity: 0.92,
    })
  );
  const seatMat = track(
    new THREE.MeshStandardMaterial({
      color: getSeatColor(draft.interiorMaterialId),
      roughness: draft.interiorMaterialId === 'alcantara' ? 0.92 : 0.68,
      metalness: 0.06,
    })
  );

  // Motorcycle path
  if (renderKey.startsWith('moto_')) {
    return buildMoto3D(
      root,
      bodyGroup,
      paintMat,
      darkTrimMat,
      chromeMat,
      rubberMat,
      rimMat,
      headLightMat,
      brakeLightMat,
      reverseLightMat,
      discMat,
      flameMat,
      seatMat,
      contactShadowTex,
      castShadow,
      track,
      disposables
    );
  }

  const spec = getSpec(renderKey);
  const hw = spec.width / 2;
  const frontSteerPivots: THREE.Group[] = [];
  const wheels: THREE.Object3D[] = [];
  const stanceY = getStanceOffsetY(draft.stanceId);
  bodyGroup.position.y = stanceY;

  // Ground contact shadow decal
  const shGeo = track(new THREE.PlaneGeometry(spec.length * 1.18, spec.width * 1.24));
  const shMat = track(
    new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.62 })
  );
  const shMesh = new THREE.Mesh(shGeo, shMat);
  shMesh.rotation.x = -Math.PI / 2;
  shMesh.position.y = 0.03;
  root.add(shMesh);

  // 1. Primary sculpted beveled body shell
  const bodyShape = makeRoundedShape(spec.profile);
  const bevel = 0.095;
  const bodyGeo = track(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: spec.width - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.72,
      bevelSegments: 3,
      curveSegments: 8,
    })
  );
  bodyGeo.translate(0, 0, -(spec.width - bevel * 2) / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  bodyMesh.castShadow = castShadow;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // Apply carbon_hood or camo_urban accent surface wraps cleanly over lower shell
  if (draft.liveryId === 'camo_urban') {
    const camoMat = track(
      new THREE.MeshStandardMaterial({
        map: createCamoTexture(),
        roughness: 0.58,
        metalness: 0.15,
        transparent: true,
        opacity: 0.52,
      })
    );
    const wrap = new THREE.Mesh(bodyGeo, camoMat);
    wrap.scale.set(1.003, 1.003, 1.004);
    bodyGroup.add(wrap);
  }

  // 2. Dark lower side skirts / front splitter / rear diffuser / grille / emblem / plates
  const skirtGeo = track(new THREE.BoxGeometry(spec.length * 0.88, 0.12, spec.width + 0.02));
  const skirt = new THREE.Mesh(skirtGeo, darkTrimMat);
  skirt.position.set(0, spec.profile[spec.profile.length - 1][1] + 0.02, 0);
  bodyGroup.add(skirt);

  // Front grille + chrome emblem badge
  const grille = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.24, spec.width * 0.62)),
    darkTrimMat
  );
  grille.position.set(spec.length * 0.5 - 0.03, 0.4, 0);
  bodyGroup.add(grille);

  const badge = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12)),
    chromeMat
  );
  badge.rotation.z = Math.PI / 2;
  badge.position.set(spec.length * 0.5 + 0.02, 0.56, 0);
  bodyGroup.add(badge);

  // Door seam lines & chrome door handles (makes it look like a real manufactured car!)
  const handleGeo = track(new THREE.BoxGeometry(0.16, 0.035, 0.04));
  const seamGeo = track(new THREE.BoxGeometry(0.015, 0.44, 0.015));
  for (const side of [-1, 1]) {
    const h = new THREE.Mesh(handleGeo, chromeMat);
    h.position.set(-0.22, spec.hoodOffset - 0.08, side * (hw + 0.01));
    bodyGroup.add(h);
    for (const sx of [0.58, -0.52]) {
      const seam = new THREE.Mesh(seamGeo, darkTrimMat);
      seam.position.set(sx, spec.hoodOffset - 0.22, side * (hw + 0.005));
      bodyGroup.add(seam);
    }
  }

  // Rear license plate
  const plateMat = track(new THREE.MeshStandardMaterial({ color: 0xeeeef0, roughness: 0.4 }));
  const plate = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.14, 0.46)), plateMat);
  plate.position.set(-spec.length * 0.5 - 0.005, 0.56, 0);
  bodyGroup.add(plate);

  // Rear diffuser + aero fins
  const diffuser = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.22, spec.width * 0.78)),
    darkTrimMat
  );
  diffuser.position.set(-spec.length * 0.5 + 0.02, 0.34, 0);
  bodyGroup.add(diffuser);
  const finGeo = track(new THREE.BoxGeometry(0.24, 0.2, 0.03));
  for (const fz of [-0.52, -0.22, 0.22, 0.52]) {
    const fin = new THREE.Mesh(finGeo, darkTrimMat);
    fin.position.set(-spec.length * 0.5 - 0.01, 0.31, fz);
    bodyGroup.add(fin);
  }

  // Front aerodynamic splitter lip
  const splitter = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.05, spec.width * 0.94)),
    darkTrimMat
  );
  splitter.position.set(spec.length * 0.5 + 0.02, 0.2, 0);
  bodyGroup.add(splitter);

  // Wheel-well inner dark arches
  const wellGeo = track(
    new THREE.CylinderGeometry(spec.wheelRadius + 0.06, spec.wheelRadius + 0.06, spec.wheelWidth + 0.08, 16)
  );
  wellGeo.rotateX(Math.PI / 2);
  for (const [wx, wz] of [
    [spec.frontAxleX, hw - spec.wheelWidth * 0.52],
    [spec.frontAxleX, -(hw - spec.wheelWidth * 0.52)],
    [spec.rearAxleX, hw - spec.wheelWidth * 0.52],
    [spec.rearAxleX, -(hw - spec.wheelWidth * 0.52)],
  ]) {
    const well = new THREE.Mesh(wellGeo, darkTrimMat);
    well.position.set(wx, spec.wheelRadius + 0.04, wz);
    bodyGroup.add(well);
  }

  // 3. Full sculpted interior cabin + rotating steering wheel + real HUMAN DRIVER!
  let steeringWheel: THREE.Group | null = null;
  let driverHead: THREE.Object3D | null = null;
  let driverTorso: THREE.Object3D | null = null;
  const cWidth = spec.width * (spec.cabinWidthRatio ?? 0.84);
  const intFloorY = spec.cabin ? spec.cabin[0][1] - 0.28 : 0.52;
  const isRaceCar = Boolean(spec.isRaceWing || spec.isHyper || renderKey === 'sport_coupe');
  const isBucket = isRaceCar || (draft.seats ?? 5) <= 2 || draft.interiorMaterialId === 'alcantara';
  const driverZ = -cWidth * 0.24; // Left-hand drive seat (driver on LEFT from behind!)
  const seatX = spec.isHyper ? -0.18 : -0.14;

  // Interior floor tub
  const floorTub = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.75, 0.14, cWidth * 0.88)),
    darkTrimMat
  );
  floorTub.position.set(-0.22, intFloorY, 0);
  bodyGroup.add(floorTub);

  // Dashboard cowl + glowing digital instrument screen + center console
  const dash = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.28, cWidth * 0.88)),
    darkTrimMat
  );
  dash.position.set(0.68, intFloorY + 0.28, 0);
  bodyGroup.add(dash);

  const gaugeScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.28, 0.1)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  gaugeScreen.position.set(0.445, intFloorY + 0.34, driverZ);
  gaugeScreen.rotation.y = -Math.PI / 2;
  bodyGroup.add(gaugeScreen);

  const consoleMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.12, 0.22, 0.2)),
    darkTrimMat
  );
  consoleMesh.position.set(0.05, intFloorY + 0.15, 0);
  bodyGroup.add(consoleMesh);

  // Rotating 3-spoke sport steering wheel attached to steering column
  const swColumn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.03, 0.32, 8)),
    chromeMat
  );
  swColumn.rotation.z = 1.25;
  swColumn.position.set(0.42, intFloorY + 0.36, driverZ);
  bodyGroup.add(swColumn);

  const swGroup = new THREE.Group();
  swGroup.position.set(0.28, intFloorY + 0.4, driverZ);
  swGroup.rotation.z = 0.32;
  swGroup.rotation.y = Math.PI / 2;
  const swRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.145, 0.022, 8, 18)),
    darkTrimMat
  );
  swGroup.add(swRim);
  const swCenter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10)), chromeMat);
  swCenter.rotation.x = Math.PI / 2;
  swGroup.add(swCenter);
  for (let sp = 0; sp < 3; sp++) {
    const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.13, 0.018)), chromeMat);
    spoke.rotation.z = (sp * Math.PI * 2) / 3 + Math.PI / 2;
    spoke.position.y = Math.cos((sp * Math.PI * 2) / 3 + Math.PI / 2) * 0.06;
    spoke.position.x = -Math.sin((sp * Math.PI * 2) / 3 + Math.PI / 2) * 0.06;
    swGroup.add(spoke);
  }
  bodyGroup.add(swGroup);
  steeringWheel = swGroup;

  // Front sculpted seats (Driver + Passenger) matching draft.interiorMaterialId
  bodyGroup.add(buildCarSeat3D(seatX, intFloorY + 0.02, driverZ, seatMat, darkTrimMat, chromeMat, isBucket, track));
  bodyGroup.add(buildCarSeat3D(seatX, intFloorY + 0.02, -driverZ, seatMat, darkTrimMat, chromeMat, isBucket, track));

  // Rear seats if draft.seats >= 4 and not open-top 2-seater
  if ((draft.seats ?? 5) >= 4 && !spec.isHyper && !spec.isOpenTop) {
    const rearBench = buildCarSeat3D(seatX - 0.78, intFloorY + 0.02, 0, seatMat, darkTrimMat, chromeMat, false, track);
    rearBench.scale.set(0.92, 0.94, 2.1);
    bodyGroup.add(rearBench);
  }

  // Real articulated 3D human driver seated firmly inside the driver seat!
  const driverBuilt = buildCarDriver3D(
    seatX - 0.01,
    intFloorY + 0.1,
    driverZ,
    isRaceCar,
    paintColor.getHex(),
    track
  );
  bodyGroup.add(driverBuilt.group);
  driverHead = driverBuilt.head;
  driverTorso = driverBuilt.torso;

  // 4. Glass greenhouse cabin (translucent!) + real A/B/C pillars + roof cap
  if (spec.cabin) {
    const cabinShape = makeRoundedShape(spec.cabin);
    const cabinGeo = track(
      new THREE.ExtrudeGeometry(cabinShape, {
        depth: cWidth,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
      })
    );
    cabinGeo.translate(0, 0, -cWidth / 2);
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
    cabinMesh.renderOrder = 3;
    bodyGroup.add(cabinMesh);

    // Painted solid roof cap
    const roofMat = draft.liveryId === 'two_tone' || draft.liveryId === 'carbon_hood' ? darkTrimMat : paintMat;
    const roofGeo = track(
      new THREE.BoxGeometry(Math.abs(spec.cabin[2][0] - spec.cabin[1][0]) * 0.96, 0.075, cWidth * 0.95)
    );
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set((spec.cabin[1][0] + spec.cabin[2][0]) / 2, spec.roofHeight - 0.02, 0);
    roof.castShadow = castShadow;
    bodyGroup.add(roof);

    // Structural A-pillars and C-pillars connecting roof down to body shoulder
    const pillarGeo = track(new THREE.BoxGeometry(0.06, 0.56, 0.055));
    for (const side of [-1, 1]) {
      const aP = new THREE.Mesh(pillarGeo, roofMat);
      aP.position.set((spec.cabin[2][0] + spec.cabin[3][0]) / 2, (spec.cabin[2][1] + spec.cabin[3][1]) / 2, side * (cWidth * 0.48));
      aP.rotation.z = 0.72;
      bodyGroup.add(aP);

      const cP = new THREE.Mesh(pillarGeo, roofMat);
      cP.position.set((spec.cabin[0][0] + spec.cabin[1][0]) / 2, (spec.cabin[0][1] + spec.cabin[1][1]) / 2, side * (cWidth * 0.48));
      cP.rotation.z = -0.68;
      bodyGroup.add(cP);
    }
  } else if (spec.isOpenTop) {
    // Open-top cabrio translucent slanted windshield with chrome frame
    const ws = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.44, spec.width * 0.84)), glassMat);
    ws.position.set(0.92, 1.05, 0);
    ws.rotation.z = 0.64;
    ws.renderOrder = 3;
    bodyGroup.add(ws);

    const frameTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.04, spec.width * 0.86)), chromeMat);
    frameTop.position.set(0.79, 1.24, 0);
    bodyGroup.add(frameTop);
  }

  // Pickup truck cargo bed
  if (spec.hasBed) {
    const bed = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.16, spec.width * 0.84)), darkTrimMat);
    bed.position.set(-1.52, 1.04, 0);
    bodyGroup.add(bed);
  }

  // 5. All 12 matching Livery Decorations!
  const liv = draft.liveryId;
  if (liv && liv !== 'clean' && liv !== 'none') {
    const stripeMat = (hex: number) =>
      track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.24, metalness: 0.25 }));

    if (liv === 'stripes' || liv === 'gt_pack') {
      const m = stripeMat(0xf4f5f7);
      const sGeo = track(new THREE.BoxGeometry(spec.length * 0.88, 0.025, 0.15));
      for (const sz of [-0.15, 0.15]) {
        const sMesh = new THREE.Mesh(sGeo, m);
        sMesh.position.set(0, spec.hoodOffset + 0.03, sz);
        bodyGroup.add(sMesh);
      }
      if (liv === 'gt_pack') {
        const sideM = stripeMat(0xef4444);
        const sideGeo = track(new THREE.BoxGeometry(spec.length * 0.72, 0.06, 0.02));
        for (const side of [-1, 1]) {
          const sm = new THREE.Mesh(sideGeo, sideM);
          sm.position.set(0, 0.48, side * (hw + 0.015));
          bodyGroup.add(sm);
        }
      }
    } else if (liv === 'side_line') {
      const m = stripeMat(0xf8fafc);
      const sideGeo = track(new THREE.BoxGeometry(spec.length * 0.76, 0.045, 0.02));
      for (const side of [-1, 1]) {
        const sm = new THREE.Mesh(sideGeo, m);
        sm.position.set(0, spec.hoodOffset - 0.18, side * (hw + 0.015));
        bodyGroup.add(sm);
      }
    } else if (liv === 'carbon_hood') {
      const hood = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.04, spec.width * 0.82)), darkTrimMat);
      hood.position.set(spec.length * 0.28, spec.hoodOffset + 0.01, 0);
      bodyGroup.add(hood);
    } else if (liv === 'flames') {
      const mO = stripeMat(0xf97316);
      const mY = stripeMat(0xfacc15);
      for (const side of [-1, 1]) {
        const f1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 0.16, 0.025)), mO);
        f1.position.set(0.75, 0.56, side * (hw + 0.015));
        bodyGroup.add(f1);
        const f2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.09, 0.03)), mY);
        f2.position.set(1.02, 0.58, side * (hw + 0.018));
        bodyGroup.add(f2);
      }
    } else if (liv === 'drift_jp') {
      const mR = stripeMat(0xf43f5e);
      const mW = stripeMat(0xf8fafc);
      for (const side of [-1, 1]) {
        const d1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.34, 0.025)), mR);
        d1.position.set(-0.35, 0.58, side * (hw + 0.015));
        d1.rotation.z = -0.35;
        bodyGroup.add(d1);
        const d2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.34, 0.028)), mW);
        d2.position.set(0.08, 0.58, side * (hw + 0.018));
        d2.rotation.z = -0.35;
        bodyGroup.add(d2);
      }
    } else if (liv === 'gold_royal') {
      const mG = stripeMat(0xeab308);
      const top = new THREE.Mesh(track(new THREE.BoxGeometry(spec.length * 0.88, 0.025, 0.18)), mG);
      top.position.set(0, spec.hoodOffset + 0.03, 0);
      bodyGroup.add(top);
      for (const side of [-1, 1]) {
        const gs = new THREE.Mesh(track(new THREE.BoxGeometry(spec.length * 0.78, 0.05, 0.022)), mG);
        gs.position.set(0, 0.52, side * (hw + 0.015));
        bodyGroup.add(gs);
      }
    } else if (liv === 'cyber_neon') {
      const mC = track(new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.75 }));
      const mP = track(new THREE.MeshStandardMaterial({ color: 0xd946ef, emissive: 0xd946ef, emissiveIntensity: 0.75 }));
      for (const [side, mat] of [[-1, mC], [1, mP]] as const) {
        const cs = new THREE.Mesh(track(new THREE.BoxGeometry(spec.length * 0.8, 0.055, 0.024)), mat);
        cs.position.set(0, 0.44, side * (hw + 0.015));
        bodyGroup.add(cs);
      }
    } else if (liv === 'rally_tri') {
      const colors = [0xdc2626, 0xf8fafc, 0x2563eb];
      colors.forEach((col, i) => {
        const rm = stripeMat(col);
        const s = new THREE.Mesh(track(new THREE.BoxGeometry(spec.length * 0.88, 0.025, 0.11)), rm);
        s.position.set(0, spec.hoodOffset + 0.03, (i - 1) * 0.12);
        bodyGroup.add(s);
      });
    }
  }

  // 6. Side mirrors with reflective glass
  const mirrorGeo = track(new THREE.BoxGeometry(0.22, 0.11, 0.24));
  const mirrorGlass = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.05, metalness: 0.98 }));
  for (const side of [-1, 1]) {
    const m = new THREE.Mesh(mirrorGeo, paintMat);
    m.position.set(0.75, spec.hoodOffset + 0.08, side * (hw + 0.09));
    bodyGroup.add(m);
    const mg = new THREE.Mesh(track(new THREE.PlaneGeometry(0.18, 0.08)), mirrorGlass);
    mg.rotation.y = -Math.PI / 2;
    mg.position.set(0.638, spec.hoodOffset + 0.08, side * (hw + 0.09));
    bodyGroup.add(mg);
  }

  // 7. Rear spoiler / GT wing
  if (car.hasBuiltInSpoiler || draft.hasSpoiler || spec.isRaceWing) {
    const wingY = spec.profile[1][1] + (spec.isRaceWing ? 0.36 : 0.22);
    const wing = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.055, spec.width * 0.96)), darkTrimMat);
    wing.position.set(-spec.length * 0.45, wingY, 0);
    wing.castShadow = castShadow;
    bodyGroup.add(wing);

    const strutGeo = track(new THREE.BoxGeometry(0.16, wingY - spec.profile[1][1] + 0.08, 0.06));
    for (const sz of [-0.48, 0.48]) {
      const st = new THREE.Mesh(strutGeo, darkTrimMat);
      st.position.set(-spec.length * 0.45, spec.profile[1][1] + (wingY - spec.profile[1][1]) * 0.5, sz);
      bodyGroup.add(st);
    }
    const endGeo = track(new THREE.BoxGeometry(0.38, 0.18, 0.03));
    for (const sz of [-spec.width * 0.48, spec.width * 0.48]) {
      const ep = new THREE.Mesh(endGeo, paintMat);
      ep.position.set(-spec.length * 0.45, wingY, sz);
      bodyGroup.add(ep);
    }
  }

  // 8. Dual-projector headlights + LED DRL strip + rear brake lightbar & reverse lights
  const hlGeo = track(new THREE.BoxGeometry(0.12, 0.12, 0.46));
  const drlGeo = track(new THREE.BoxGeometry(0.08, 0.035, 0.5));
  for (const sz of [-hw * 0.66, hw * 0.66]) {
    const hl = new THREE.Mesh(hlGeo, headLightMat);
    hl.position.set(spec.length * 0.495, spec.profile[spec.profile.length - 3][1] - 0.02, sz);
    bodyGroup.add(hl);
    const drl = new THREE.Mesh(drlGeo, headLightMat);
    drl.position.set(spec.length * 0.502, spec.profile[spec.profile.length - 3][1] - 0.09, sz);
    bodyGroup.add(drl);
  }

  const tlGeo = track(new THREE.BoxGeometry(0.1, 0.11, 0.52));
  for (const sz of [-hw * 0.64, hw * 0.64]) {
    const tl = new THREE.Mesh(tlGeo, brakeLightMat);
    tl.position.set(-spec.length * 0.498, spec.profile[1][1] - 0.08, sz);
    bodyGroup.add(tl);
  }
  const lightBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.045, spec.width * 0.72)), brakeLightMat);
  lightBar.position.set(-spec.length * 0.501, spec.profile[1][1] - 0.08, 0);
  bodyGroup.add(lightBar);

  const revGeo = track(new THREE.BoxGeometry(0.08, 0.07, 0.22));
  for (const sz of [-0.32, 0.32]) {
    const rv = new THREE.Mesh(revGeo, reverseLightMat);
    rv.position.set(-spec.length * 0.5, spec.profile[1][1] - 0.18, sz);
    bodyGroup.add(rv);
  }

  // 9. Dual exhaust pipes + boost/shift flame cones
  const exGeo = track(new THREE.CylinderGeometry(0.06, 0.065, 0.22, 12));
  exGeo.rotateZ(Math.PI / 2);
  const flameGeo = track(new THREE.ConeGeometry(0.08, 0.58, 8));
  flameGeo.rotateZ(Math.PI / 2);
  const flameMeshes: THREE.Mesh[] = [];
  for (const sz of [-0.46, 0.46]) {
    const ex = new THREE.Mesh(exGeo, chromeMat);
    ex.position.set(-spec.length * 0.5 - 0.02, 0.3, sz);
    bodyGroup.add(ex);

    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(-spec.length * 0.5 - 0.36, 0.3, sz);
    fl.visible = false;
    bodyGroup.add(fl);
    flameMeshes.push(fl);
  }

  // 10. Multi-spoke rotating wheels with glowing brake discs & colored calipers
  const tireGeo = track(new THREE.CylinderGeometry(spec.wheelRadius, spec.wheelRadius, spec.wheelWidth, 24));
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = track(
    new THREE.CylinderGeometry(spec.wheelRadius * 0.68, spec.wheelRadius * 0.68, spec.wheelWidth + 0.015, 16)
  );
  rimGeo.rotateX(Math.PI / 2);
  const spokeGeo = track(new THREE.BoxGeometry(spec.wheelRadius * 1.24, 0.06, spec.wheelWidth + 0.025));
  const discGeo = track(new THREE.CylinderGeometry(spec.wheelRadius * 0.52, spec.wheelRadius * 0.52, 0.05, 16));
  discGeo.rotateX(Math.PI / 2);
  const calGeo = track(new THREE.BoxGeometry(0.14, 0.22, 0.09));

  const axleConfigs: [number, number, boolean][] = [
    [spec.frontAxleX, hw - spec.wheelWidth * 0.42, true],
    [spec.frontAxleX, -(hw - spec.wheelWidth * 0.42), true],
    [spec.rearAxleX, hw - spec.wheelWidth * 0.42, false],
    [spec.rearAxleX, -(hw - spec.wheelWidth * 0.42), false],
  ];

  for (const [ax, az, isFront] of axleConfigs) {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(ax, spec.wheelRadius, az);

    const cal = new THREE.Mesh(calGeo, caliperMat);
    cal.position.set(isFront ? -spec.wheelRadius * 0.32 : spec.wheelRadius * 0.32, 0.08, az > 0 ? -0.02 : 0.02);
    steerPivot.add(cal);

    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, rubberMat);
    tire.castShadow = castShadow;
    spinGroup.add(tire);
    spinGroup.add(new THREE.Mesh(rimGeo, rimMat));
    spinGroup.add(new THREE.Mesh(discGeo, discMat));
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.z = (s * Math.PI) / 3;
      spinGroup.add(sp);
    }

    steerPivot.add(spinGroup);
    root.add(steerPivot);
    if (isFront) frontSteerPivots.push(steerPivot);
    wheels.push(spinGroup);
  }

  return {
    root,
    bodyGroup,
    frontSteerPivots,
    wheels,
    steeringWheel,
    driverHead,
    driverTorso,
    isMoto: false,
    wheelRadius: spec.wheelRadius,
    brakeLightMat,
    reverseLightMat,
    headLightMat,
    brakeDiscMat: discMat,
    flameMeshes,
    hoodCamOffset: new THREE.Vector3(0.75, spec.hoodOffset + 0.36 + stanceY, 0),
    chaseBaseDist: spec.length * 1.44 + 1.15,
    chaseHeight: spec.roofHeight + 1.32,
    rearAxleX: spec.rearAxleX,
    rearTrackHalf: hw - spec.wheelWidth * 0.42,
    wheelWidth: spec.wheelWidth,
    halfLength: spec.length * 0.5,
    halfWidth: hw,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

function buildMoto3D(
  root: THREE.Group,
  bodyGroup: THREE.Group,
  paintMat: THREE.MeshPhysicalMaterial,
  darkTrimMat: THREE.MeshStandardMaterial,
  chromeMat: THREE.MeshStandardMaterial,
  rubberMat: THREE.MeshStandardMaterial,
  rimMat: THREE.MeshStandardMaterial,
  headLightMat: THREE.MeshStandardMaterial,
  brakeLightMat: THREE.MeshStandardMaterial,
  reverseLightMat: THREE.MeshStandardMaterial,
  brakeDiscMat: THREE.MeshStandardMaterial,
  flameMat: THREE.MeshBasicMaterial,
  seatMat: THREE.MeshStandardMaterial,
  contactShadowTex: THREE.Texture,
  castShadow: boolean,
  track: <T extends { dispose: () => void }>(d: T) => T,
  disposables: { dispose: () => void }[]
): BuiltVehicle3D {
  const wheelRadius = 0.31;
  const sh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 1.0)),
    track(new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.58 }))
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.03;
  root.add(sh);

  // Sculpted sportbike silhouette fairing
  const fairingShape = makeRoundedShape([
    [-1.08, 0.94],
    [-0.45, 0.88],
    [0.12, 1.02],
    [0.54, 1.08],
    [0.86, 0.88],
    [0.82, 0.52],
    [0.24, 0.36],
    [-0.55, 0.46],
    [-0.95, 0.8],
  ]);
  const fairingGeo = track(
    new THREE.ExtrudeGeometry(fairingShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  fairingGeo.translate(0, 0, -0.17);
  const fairing = new THREE.Mesh(fairingGeo, paintMat);
  fairing.castShadow = castShadow;
  bodyGroup.add(fairing);

  // Translucent bubble windscreen
  const windMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x0f1f30, transparent: true, opacity: 0.45, roughness: 0.06, clearcoat: 1.0 })
  );
  const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.04, 0.28)), windMat);
  screen.position.set(0.62, 1.15, 0);
  screen.rotation.z = -0.68;
  bodyGroup.add(screen);

  // Contoured saddle matching draft.interiorMaterialId
  const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.12, 0.28)), seatMat);
  seat.position.set(-0.34, 0.86, 0);
  bodyGroup.add(seat);

  // USD gold front forks + clip-on handlebars
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xd9a11b, roughness: 0.24, metalness: 0.88 }));
  const forkGeo = track(new THREE.CylinderGeometry(0.025, 0.022, 0.72, 8));
  for (const sz of [-0.11, 0.11]) {
    const fork = new THREE.Mesh(forkGeo, goldMat);
    fork.position.set(0.64, 0.62, sz);
    fork.rotation.z = 0.42;
    bodyGroup.add(fork);
  }
  const barGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8));
  barGeo.rotateX(Math.PI / 2);
  const bar = new THREE.Mesh(barGeo, chromeMat);
  bar.position.set(0.46, 1.02, 0);
  bodyGroup.add(bar);

  // Rear exhaust muffler
  const exGeo = track(new THREE.CylinderGeometry(0.055, 0.065, 0.65, 10));
  exGeo.rotateZ(Math.PI / 2);
  const ex = new THREE.Mesh(exGeo, chromeMat);
  ex.position.set(-0.62, 0.45, 0.26);
  bodyGroup.add(ex);

  // Fully articulated REAL HUMAN MOTORCYCLE RIDER (jacket + armor + limbs + boots + visor helmet!)
  const riderSuitMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.62, metalness: 0.12 }));
  const bootMat = track(new THREE.MeshStandardMaterial({ color: 0x0f1216, roughness: 0.78 }));
  const visorMat = track(new THREE.MeshPhysicalMaterial({ color: 0x060b12, roughness: 0.05, metalness: 0.9, clearcoat: 1.0 }));
  const helmetMat = track(new THREE.MeshPhysicalMaterial({ color: paintMat.color, roughness: 0.14, metalness: 0.45, clearcoat: 1.0 }));

  const driverTorso = new THREE.Group();
  driverTorso.position.set(-0.26, 0.94, 0);
  bodyGroup.add(driverTorso);

  const torso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.155, 0.34, 4, 10)), riderSuitMat);
  torso.position.set(0.14, 0.28, 0);
  torso.rotation.z = -0.78;
  torso.scale.set(0.84, 1.0, 1.18);
  torso.castShadow = castShadow;
  driverTorso.add(torso);

  // Aero race hump on back of jacket
  const hump = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.11, 0.18)), paintMat);
  hump.position.set(-0.02, 0.38, 0);
  hump.rotation.z = 0.78;
  driverTorso.add(hump);

  // Arms gripping clip-on handlebars
  const armGeo = track(new THREE.CapsuleGeometry(0.05, 0.28, 4, 8));
  for (const side of [-1, 1]) {
    const uArm = new THREE.Mesh(armGeo, riderSuitMat);
    uArm.position.set(0.42, 0.3, side * 0.23);
    uArm.rotation.z = -0.95;
    driverTorso.add(uArm);
    const fArm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.042, 0.24, 4, 8)), riderSuitMat);
    fArm.position.set(0.62, 0.16, side * 0.29);
    fArm.rotation.z = -1.42;
    driverTorso.add(fArm);
    // Gloved hand on bar
    const glove = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), bootMat);
    glove.position.set(0.72, 0.08, side * 0.31);
    driverTorso.add(glove);

    // Thigh + knee + shin + riding boot firmly on footpeg
    const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.3, 4, 8)), riderSuitMat);
    thigh.position.set(0.16, -0.04, side * 0.21);
    thigh.rotation.z = -1.05;
    driverTorso.add(thigh);
    const shin = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.05, 0.28, 4, 8)), riderSuitMat);
    shin.position.set(0.06, -0.26, side * 0.24);
    shin.rotation.z = 0.32;
    driverTorso.add(shin);
    const boot = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.08, 0.09)), bootMat);
    boot.position.set(-0.04, -0.4, side * 0.25);
    driverTorso.add(boot);
  }

  // Head pivot with full-face aerodynamic helmet + dark visor
  const driverHead = new THREE.Group();
  driverHead.position.set(0.38, 0.52, 0);
  driverTorso.add(driverHead);
  const helmet = new THREE.Mesh(track(new THREE.SphereGeometry(0.155, 16, 14)), helmetMat);
  helmet.scale.set(1.14, 1.0, 0.94);
  helmet.castShadow = castShadow;
  driverHead.add(helmet);
  const visor = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.085, 0.2)), visorMat);
  visor.position.set(0.11, 0.01, 0);
  driverHead.add(visor);

  // Lights
  bodyGroup.add(
    (() => {
      const hl = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.12, 0.22)), headLightMat);
      hl.position.set(0.86, 0.88, 0);
      return hl;
    })()
  );
  bodyGroup.add(
    (() => {
      const tl = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.09, 0.18)), brakeLightMat);
      tl.position.set(-1.12, 0.98, 0);
      return tl;
    })()
  );

  const flameGeo = track(new THREE.ConeGeometry(0.065, 0.48, 8));
  flameGeo.rotateZ(Math.PI / 2);
  const fl = new THREE.Mesh(flameGeo, flameMat);
  fl.position.set(-1.14, 0.45, 0.26);
  fl.visible = false;
  bodyGroup.add(fl);

  const tireGeo = track(new THREE.TorusGeometry(wheelRadius - 0.055, 0.075, 10, 22));
  const rimGeo = track(new THREE.CylinderGeometry(wheelRadius - 0.08, wheelRadius - 0.08, 0.08, 14));
  rimGeo.rotateX(Math.PI / 2);

  const frontSteerPivots: THREE.Group[] = [];
  const wheels: THREE.Object3D[] = [];
  for (const [ax, isFront] of [[0.78, true], [-0.76, false]] as const) {
    const pv = new THREE.Group();
    pv.position.set(ax, wheelRadius, 0);
    const sp = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, rubberMat);
    tire.castShadow = castShadow;
    sp.add(tire);
    sp.add(new THREE.Mesh(rimGeo, rimMat));
    pv.add(sp);
    root.add(pv);
    if (isFront) frontSteerPivots.push(pv);
    wheels.push(sp);
  }

  return {
    root,
    bodyGroup,
    frontSteerPivots,
    wheels,
    steeringWheel: null,
    driverHead,
    driverTorso,
    isMoto: true,
    wheelRadius,
    brakeLightMat,
    reverseLightMat,
    headLightMat,
    brakeDiscMat,
    flameMeshes: [fl],
    hoodCamOffset: new THREE.Vector3(0.45, 1.48, 0),
    chaseBaseDist: 5.2,
    chaseHeight: 2.25,
    rearAxleX: -0.76,
    rearTrackHalf: 0.01,
    wheelWidth: 0.16,
    halfLength: 1.05,
    halfWidth: 0.42,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
