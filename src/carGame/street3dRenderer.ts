import * as THREE from 'three';
import { buildVehicle3D, type BuiltVehicle3D } from './street3dCarBuilder';
import { createStreetTexturePack, type StreetTexturePack } from './street3dTextures';
import { COAST_X, WORLD_SIZE, type CityData } from './streetCity';
import type { StreetVehicleConfig, StreetWorldState, TimeOfDay } from './streetEngine';

export type CameraMode3D = 'chase' | 'close' | 'hood' | 'elevated';

// Shared coordinate mapping: 2D (x, y) -> 3D (x * W2M, 0, y * W2M)
// With heading angle = 0 -> +X, rotation.y = -angle -> +angle turns toward +Z (screen-RIGHT from behind!)
const W2M = 0.115;

// Zero-GC scratch helpers
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _lookCurr = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const MAX_SKIDS = 520;
const MAX_SPARKS = 40;

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

interface TrafficMesh {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  brakeMat: THREE.MeshStandardMaterial;
  headMat: THREE.MeshStandardMaterial;
  lastX: number;
  lastZ: number;
  wheelSpin: number;
}

interface PuffSprite {
  sprite: THREE.Sprite;
  active: boolean;
}

interface SparkParticle {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export class Street3DRenderer {
  public readonly isSoftwareGl: boolean;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  private textures: StreetTexturePack;
  private pmrem: THREE.PMREMGenerator;
  private envRTDay: THREE.WebGLRenderTarget;
  private envRTSunset: THREE.WebGLRenderTarget;
  private envRTNight: THREE.WebGLRenderTarget;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private headlightL: THREE.SpotLight;
  private headlightR: THREE.SpotLight;
  private headTargetL: THREE.Object3D;
  private headTargetR: THREE.Object3D;
  private headCones: THREE.Mesh[] = [];
  private underglowLight: THREE.PointLight;
  private activeUnderglowHex = '';

  private skyMat: THREE.ShaderMaterial;
  private oceanMat: THREE.ShaderMaterial;
  private glassMat: THREE.MeshStandardMaterial;
  private stoneMat: THREE.MeshStandardMaterial;
  private lampBulbMat: THREE.MeshStandardMaterial;
  private lampGlowPoolMat: THREE.MeshBasicMaterial;
  private beaconRedMat: THREE.MeshBasicMaterial;
  private lampPoolsMesh: THREE.InstancedMesh | null = null;
  private fountainRing: THREE.Mesh | null = null;

  private playerCar: BuiltVehicle3D;
  private carHandlingNorm: number;
  private trafficMeshes: TrafficMesh[] = [];
  private puffs: PuffSprite[] = [];
  private sparks: SparkParticle[] = [];

  // 3D persistent tire skidmark ring buffer
  private skidMesh: THREE.InstancedMesh;
  private skidHead = 0;
  private prevSkidLX = 0;
  private prevSkidLZ = 0;
  private prevSkidRX = 0;
  private prevSkidRZ = 0;
  private wasSkidding = false;

  // Suspension, wheel kinematics & dynamic camera physics state
  private wheelSpin = 0;
  private lastCarX = 0;
  private lastCarZ = 0;
  private camInitialized = false;
  private currentTimeOfDay: TimeOfDay = 'day';
  private rollDamp = 0;
  private pitchDamp = 0;
  private heaveDamp = 0;
  private heaveVel = 0;
  private camRollDamp = 0;
  private shakeIntensity = 0;
  private brakeHeat = 0;
  private prevSpeedMs = 0;
  private prevAngle = 0;

  private disposables: { dispose: () => void }[] = [];
  private onContextLost?: () => void;

  constructor(
    container: HTMLElement,
    city: CityData,
    car: StreetVehicleConfig,
    initialTime: TimeOfDay,
    onContextLost?: () => void
  ) {
    this.onContextLost = onContextLost;
    this.isSoftwareGl = detectSoftwareGl();
    this.carHandlingNorm = Math.max(0.5, Math.min(1.4, (car.specs.handling || 75) / 80));

    const renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xc4dced, 0.0022);
    this.scene = scene;

    const aspect = Math.max(0.5, container.clientWidth / Math.max(1, container.clientHeight));
    this.camera = new THREE.PerspectiveCamera(56, aspect, 0.25, 960);

    // Procedural high-detail PBR textures + outdoor sky reflection environments
    this.textures = createStreetTexturePack(renderer.capabilities.getMaxAnisotropy());
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.pmrem.compileEquirectangularShader();
    this.envRTDay = this.pmrem.fromEquirectangular(this.textures.envDay);
    this.envRTSunset = this.pmrem.fromEquirectangular(this.textures.envSunset);
    this.envRTNight = this.pmrem.fromEquirectangular(this.textures.envNight);
    scene.environment = this.envRTDay.texture;

    // Volumetric-feel sky dome shader with animated soft clouds, Mie glow, and night stars
    this.skyMat = this.track(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(0x2866b0) },
          horizonColor: { value: new THREE.Color(0xcce2f4) },
          bottomColor: { value: new THREE.Color(0x7c91a3) },
          sunDir: { value: new THREE.Vector3(0.55, 0.58, 0.35).normalize() },
          sunColor: { value: new THREE.Color(0xfff4d6) },
          cloudColor: { value: new THREE.Color(0xffffff) },
          cloudOpacity: { value: 0.42 },
          starOpacity: { value: 0.0 },
          uTime: { value: 0.0 },
        },
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(wp.xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 bottomColor;
          uniform vec3 sunDir;
          uniform vec3 sunColor;
          uniform vec3 cloudColor;
          uniform float cloudOpacity;
          uniform float starOpacity;
          uniform float uTime;
          varying vec3 vWorldDir;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p *= 2.04;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 d = normalize(vWorldDir);
            float h = d.y;
            vec3 col = h >= 0.0
              ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.5))
              : mix(horizonColor, bottomColor, clamp(-h * 3.5, 0.0, 1.0));

            // Solar disc & Mie scattering halo
            float sunAmt = max(dot(d, sunDir), 0.0);
            col += sunColor * pow(sunAmt, 240.0) * 1.4;
            col += sunColor * pow(sunAmt, 14.0) * 0.28;
            col += sunColor * pow(sunAmt, 3.0) * 0.09;

            // Soft drifting clouds above horizon
            if (h > 0.03 && cloudOpacity > 0.01) {
              vec2 uv = d.xz / (h + 0.18) * 1.65 + vec2(uTime * 0.008, uTime * 0.003);
              float n = fbm(uv);
              float mask = smoothstep(0.46, 0.78, n) * smoothstep(0.03, 0.24, h);
              vec3 cCol = mix(cloudColor, sunColor, pow(sunAmt, 6.0) * 0.45);
              col = mix(col, cCol, mask * cloudOpacity);
            }

            // Crisp twinkling stars at night
            if (h > 0.05 && starOpacity > 0.01) {
              vec2 suv = floor(d.xz / (h + 0.35) * 140.0);
              float st = hash(suv);
              if (st > 0.992) {
                float tw = 0.65 + 0.35 * sin(uTime * 2.5 + st * 90.0);
                col += vec3(0.88, 0.92, 1.0) * starOpacity * tw * smoothstep(0.05, 0.3, h);
              }
            }

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    const skyDome = new THREE.Mesh(this.track(new THREE.SphereGeometry(820, 32, 20)), this.skyMat);
    scene.add(skyDome);

    // Outdoor lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xaad0f2, 0x5c584e, 0.85);
    scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff2dc, 2.35);
    this.sunLight.position.set(60, 90, 45);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const d = 58;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.035;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // Animated shimmering ocean shader with wave sparkle + shoreline foam
    this.oceanMat = this.track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0.0 },
          deepColor: { value: new THREE.Color(0x0f3b57) },
          shallowColor: { value: new THREE.Color(0x287ea0) },
          sunColor: { value: new THREE.Color(0xfff4d6) },
          sunDir: { value: new THREE.Vector3(0.55, 0.58, 0.35).normalize() },
          coastX: { value: COAST_X * W2M },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 deepColor;
          uniform vec3 shallowColor;
          uniform vec3 sunColor;
          uniform vec3 sunDir;
          uniform float coastX;
          varying vec3 vWorldPos;

          void main() {
            vec2 p = vWorldPos.xz;
            float w1 = sin(p.x * 0.28 + uTime * 1.35 + sin(p.y * 0.14));
            float w2 = cos(p.y * 0.34 - uTime * 1.1 + p.x * 0.12);
            float w3 = sin((p.x + p.y) * 0.52 + uTime * 2.1);
            vec3 n = normalize(vec3((w1 + w3 * 0.4) * 0.12, 1.0, (w2 - w3 * 0.35) * 0.12));

            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.2);

            float shoreDist = max(0.0, coastX - vWorldPos.x);
            float shallow = smoothstep(26.0, 0.0, shoreDist);
            vec3 base = mix(deepColor, shallowColor, shallow);

            // Soft animated surf foam band along the beach
            float foamWave = sin(shoreDist * 0.85 - uTime * 2.2 + sin(p.y * 0.18) * 1.8);
            float foam = smoothstep(7.5, 0.8, shoreDist) * smoothstep(0.25, 0.85, foamWave);
            base = mix(base, vec3(0.88, 0.94, 0.98), foam * 0.65);

            // Specular sun shimmer across ripples
            vec3 halfVec = normalize(sunDir + viewDir);
            float spec = pow(max(dot(n, halfVec), 0.0), 84.0);
            vec3 col = mix(base, base + vec3(0.18, 0.24, 0.3), fresnel * 0.55) + sunColor * spec * 1.15;

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );

    // Upgraded building PBR materials (roughness/bump/emissive maps!)
    this.glassMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.glassFacade,
        roughnessMap: this.textures.glassRoughness,
        emissive: 0xffd79c,
        emissiveMap: this.textures.glassEmissive,
        emissiveIntensity: 0,
        roughness: 0.75,
        metalness: 0.68,
        envMapIntensity: 1.55,
      })
    );
    this.stoneMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.stoneFacade,
        bumpMap: this.textures.stoneBump,
        bumpScale: 0.14,
        emissive: 0xffd394,
        emissiveMap: this.textures.stoneEmissive,
        emissiveIntensity: 0,
        roughness: 0.82,
        metalness: 0.06,
      })
    );
    this.lampBulbMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d0,
        emissive: 0xffc978,
        emissiveIntensity: 0,
        roughness: 0.2,
      })
    );
    this.lampGlowPoolMat = this.track(
      new THREE.MeshBasicMaterial({
        map: this.textures.contactShadow,
        color: 0xffc978,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    this.beaconRedMat = this.track(
      new THREE.MeshBasicMaterial({ color: 0xff2c22 })
    );

    // Build entire 3D city world
    this.buildCityWorld(city);

    // Persistent 3D tire skidmarks ring buffer (InstancedMesh — single draw call!)
    const skidGeo = this.track(new THREE.PlaneGeometry(1, 1));
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = this.track(
      new THREE.MeshBasicMaterial({
        map: this.textures.skidMark,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    this.skidMesh = new THREE.InstancedMesh(skidGeo, skidMat, MAX_SKIDS);
    this.skidMesh.frustumCulled = false;
    _dummy.scale.set(0, 0, 0);
    _dummy.updateMatrix();
    for (let i = 0; i < MAX_SKIDS; i++) this.skidMesh.setMatrixAt(i, _dummy.matrix);
    this.skidMesh.instanceMatrix.needsUpdate = true;
    scene.add(this.skidMesh);

    // Player's sculpted 3D car
    this.playerCar = buildVehicle3D(car, this.textures.contactShadow, !this.isSoftwareGl);
    scene.add(this.playerCar.root);

    // Player headlights (SpotLights + subtle volumetric cones visible at dusk/night)
    this.headlightL = new THREE.SpotLight(0xfff6e0, 0, 62, Math.PI / 5.0, 0.55, 1.25);
    this.headlightR = new THREE.SpotLight(0xfff6e0, 0, 62, Math.PI / 5.0, 0.55, 1.25);
    this.headTargetL = new THREE.Object3D();
    this.headTargetR = new THREE.Object3D();
    this.headlightL.position.set(2.2, 0.68, -0.68);
    this.headlightR.position.set(2.2, 0.68, 0.68);
    this.headTargetL.position.set(24, 0.0, -2.2);
    this.headTargetR.position.set(24, 0.0, 2.2);
    this.playerCar.root.add(this.headlightL, this.headlightR, this.headTargetL, this.headTargetR);
    this.headlightL.target = this.headTargetL;
    this.headlightR.target = this.headTargetR;

    const coneGeo = this.track(new THREE.ConeGeometry(4.4, 24, 16, 1, true));
    coneGeo.rotateZ(Math.PI / 2);
    coneGeo.translate(12, 0, 0);
    const coneMat = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xfff3d6,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    for (const sz of [-0.65, 0.65]) {
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(2.15, 0.58, sz);
      cone.visible = false;
      this.playerCar.root.add(cone);
      this.headCones.push(cone);
    }

    // Real 3D neon underglow point light beneath chassis
    this.underglowLight = new THREE.PointLight(0x06b6d4, 0, 9.5, 1.5);
    this.underglowLight.position.set(0, 0.35, 0);
    this.playerCar.root.add(this.underglowLight);
    this.activeUnderglowHex = car.draft.underglowColor || '';

    // Smoke puff pool (reused sprites, zero GC)
    const puffMatBase = this.track(
      new THREE.SpriteMaterial({
        map: this.textures.smokePuff,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    for (let i = 0; i < 42; i++) {
      const sp = new THREE.Sprite(puffMatBase.clone());
      this.track(sp.material);
      sp.visible = false;
      scene.add(sp);
      this.puffs.push({ sprite: sp, active: false });
    }

    // Additive collision sparks pool
    const sparkMatBase = this.track(
      new THREE.SpriteMaterial({
        map: this.textures.sparkGlow,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    for (let i = 0; i < MAX_SPARKS; i++) {
      const sp = new THREE.Sprite(sparkMatBase.clone());
      this.track(sp.material);
      sp.visible = false;
      scene.add(sp);
      this.sparks.push({ sprite: sp, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.35 });
    }

    // Apply initial time-of-day mood & sky reflections
    this.applyTimeOfDay(initialTime);

    // Pre-compile shaders for instant stutter-free first frame on GPUs
    if (!this.isSoftwareGl) {
      renderer.compile(scene, this.camera);
    }
  }

  private track<T extends { dispose: () => void }>(d: T): T {
    this.disposables.push(d);
    return d;
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLost?.();
  };

  private buildCityWorld(city: CityData): void {
    const worldM = WORLD_SIZE * W2M;
    const coastM = COAST_X * W2M;

    // 1. Concrete urban ground slab with subtle expansion-joint bump map
    const landW = worldM - coastM + 380;
    const landGeo = this.track(new THREE.PlaneGeometry(landW, worldM + 600));
    const landMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.sidewalk,
        bumpMap: this.textures.sidewalkBump,
        bumpScale: 0.04,
        roughness: 0.9,
        metalness: 0.02,
      })
    );
    const land = new THREE.Mesh(landGeo, landMat);
    land.rotation.x = -Math.PI / 2;
    land.position.set(coastM + landW / 2 + 12, -0.04, worldM / 2);
    land.receiveShadow = true;
    this.scene.add(land);

    // 2. Beach sand strip + animated ocean extending to the western horizon
    const sandGeo = this.track(new THREE.PlaneGeometry(26, worldM + 600));
    const sandMat = this.track(new THREE.MeshStandardMaterial({ map: this.textures.sand, roughness: 0.96 }));
    const sand = new THREE.Mesh(sandGeo, sandMat);
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(coastM + 11.0, -0.06, worldM / 2);
    sand.receiveShadow = true;
    this.scene.add(sand);

    const oceanGeo = this.track(new THREE.PlaneGeometry(540, worldM + 960));
    const ocean = new THREE.Mesh(oceanGeo, this.oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(coastM - 266, -0.45, worldM / 2);
    this.scene.add(ocean);

    // Coastal steel highway guardrail separating beach from seawall
    const railMat = this.track(new THREE.MeshStandardMaterial({ color: 0xaab0b8, roughness: 0.42, metalness: 0.78 }));
    const railGeo = this.track(new THREE.BoxGeometry(0.22, 0.36, worldM * 0.92));
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(coastM + 23.2, 0.62, worldM * 0.5);
    this.scene.add(rail);

    const rPostCount = 96;
    const rPostGeo = this.track(new THREE.BoxGeometry(0.14, 0.85, 0.14));
    const rPosts = new THREE.InstancedMesh(rPostGeo, railMat, rPostCount);
    for (let i = 0; i < rPostCount; i++) {
      const rz = worldM * 0.04 + (i / rPostCount) * worldM * 0.92;
      _dummy.position.set(coastM + 23.2, 0.38, rz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      rPosts.setMatrixAt(i, _dummy.matrix);
    }
    rPosts.instanceMatrix.needsUpdate = true;
    rPosts.computeBoundingSphere();
    this.scene.add(rPosts);

    // Wooden coastal piers
    const pierMat = this.track(new THREE.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.9 }));
    for (const p of city.piers) {
      const m = new THREE.Mesh(this.track(new THREE.BoxGeometry(p.w * W2M, 0.48, p.h * W2M)), pierMat);
      m.position.set((p.x + p.w / 2) * W2M, 0.16, (p.y + p.h / 2) * W2M);
      m.receiveShadow = true;
      this.scene.add(m);
    }

    // 3. Parks, grass meadows & pond
    const grassMat = this.track(new THREE.MeshStandardMaterial({ map: this.textures.grass, roughness: 0.96 }));
    const pondMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1e5c7a, roughness: 0.1, metalness: 0.35, envMapIntensity: 1.5 }));
    for (const pk of city.parks) {
      const pm = new THREE.Mesh(this.track(new THREE.PlaneGeometry(pk.w * W2M, pk.h * W2M)), grassMat);
      pm.rotation.x = -Math.PI / 2;
      pm.position.set((pk.x + pk.w / 2) * W2M, -0.015, (pk.y + pk.h / 2) * W2M);
      pm.receiveShadow = true;
      this.scene.add(pm);

      if (pk.pond) {
        const pondGeo = this.track(new THREE.CircleGeometry(1, 28));
        const pond = new THREE.Mesh(pondGeo, pondMat);
        pond.rotation.x = -Math.PI / 2;
        pond.scale.set(pk.pond.rx * W2M, pk.pond.ry * W2M, 1);
        pond.position.set(pk.pond.cx * W2M, 0.01, pk.pond.cy * W2M);
        this.scene.add(pond);
      }
    }

    // 4. Roads (aggregate asphalt + bump/roughness + curbs + yellow medians + dashed lines)
    const curbMat = this.track(new THREE.MeshStandardMaterial({ color: 0x918c83, roughness: 0.88 }));
    const yellowMat = this.track(
      new THREE.MeshBasicMaterial({ color: 0xe0b248, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    const whiteMat = this.track(
      new THREE.MeshBasicMaterial({ color: 0xe8e8e2, polygonOffset: true, polygonOffsetFactor: -1 })
    );

    const roadMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const getRoadMat = (lenM: number, widM: number, isH: boolean) => {
      const key = `${Math.round(lenM)}_${Math.round(widM)}_${isH}`;
      const existing = roadMatCache.get(key);
      if (existing) return existing;
      const rx = isH ? lenM / 14 : widM / 14;
      const ry = isH ? widM / 14 : lenM / 14;
      const t = this.textures.asphalt.clone();
      const tr = this.textures.asphaltRoughness.clone();
      const tb = this.textures.asphaltBump.clone();
      t.repeat.set(rx, ry);
      tr.repeat.set(rx, ry);
      tb.repeat.set(rx, ry);
      t.needsUpdate = true;
      tr.needsUpdate = true;
      tb.needsUpdate = true;
      this.track(t);
      this.track(tr);
      this.track(tb);
      const rm = this.track(
        new THREE.MeshStandardMaterial({
          map: t,
          roughnessMap: tr,
          bumpMap: tb,
          bumpScale: 0.045,
          roughness: 0.88,
          metalness: 0.06,
          envMapIntensity: 0.72,
        })
      );
      roadMatCache.set(key, rm);
      return rm;
    };

    for (const r of city.roads) {
      const isH = r.orientation === 'h';
      const lenM = (r.end - r.start) * W2M;
      const widM = r.width * W2M;
      const cx = isH ? ((r.start + r.end) / 2) * W2M : r.axis * W2M;
      const cz = isH ? r.axis * W2M : ((r.start + r.end) / 2) * W2M;
      const yBase = isH ? 0.01 : 0.014;

      const mesh = new THREE.Mesh(
        this.track(new THREE.PlaneGeometry(isH ? lenM : widM, isH ? widM : lenM)),
        getRoadMat(lenM, widM, isH)
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(cx, yBase, cz);
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const medGeo = this.track(new THREE.BoxGeometry(isH ? lenM : 0.88, r.hasMedian ? 0.24 : 0.02, isH ? 0.88 : lenM));
      const med = new THREE.Mesh(medGeo, r.hasMedian ? curbMat : yellowMat);
      med.position.set(cx, r.hasMedian ? 0.12 : yBase + 0.02, cz);
      med.receiveShadow = true;
      this.scene.add(med);

      const edgeOff = widM * 0.5 - 0.55;
      const edgeGeo = this.track(new THREE.PlaneGeometry(isH ? lenM : 0.18, isH ? 0.18 : lenM));
      for (const s of [-1, 1]) {
        const em = new THREE.Mesh(edgeGeo, whiteMat);
        em.rotation.x = -Math.PI / 2;
        em.position.set(isH ? cx : cx + s * edgeOff, yBase + 0.018, isH ? cz + s * edgeOff : cz);
        this.scene.add(em);
      }

      const stepM = 7.5;
      const count = Math.floor(lenM / stepM);
      if (count > 0) {
        const dashGeo = this.track(new THREE.PlaneGeometry(isH ? 3.2 : 0.16, isH ? 0.16 : 3.2));
        const laneW = (widM - (r.hasMedian ? 1.8 : 0.6)) / r.lanes;
        const laneOffsets: number[] = [];
        for (let k = 1; k < r.lanes / 2; k++) {
          const o = (r.hasMedian ? 0.9 : 0.3) + k * laneW;
          laneOffsets.push(-o, o);
        }
        if (laneOffsets.length > 0) {
          const inst = new THREE.InstancedMesh(dashGeo, whiteMat, count * laneOffsets.length);
          let idx = 0;
          for (let i = 0; i < count; i++) {
            const p = r.start * W2M + 4 + i * stepM;
            for (const lo of laneOffsets) {
              _dummy.position.set(isH ? p : cx + lo, yBase + 0.02, isH ? cz + lo : p);
              _dummy.rotation.set(-Math.PI / 2, 0, 0);
              _dummy.scale.set(1, 1, 1);
              _dummy.updateMatrix();
              inst.setMatrixAt(idx++, _dummy.matrix);
            }
          }
          inst.instanceMatrix.needsUpdate = true;
          inst.computeBoundingSphere();
          this.scene.add(inst);
        }
      }
    }

    // 5. Grand Roundabout + central island + animated fountain monument
    const rb = city.roundabout;
    const rbRing = new THREE.Mesh(
      this.track(new THREE.RingGeometry(rb.innerRadius * W2M, rb.outerRadius * W2M, 56)),
      getRoadMat(rb.outerRadius * W2M, rb.outerRadius * W2M, true)
    );
    rbRing.rotation.x = -Math.PI / 2;
    rbRing.position.set(rb.x * W2M, 0.018, rb.y * W2M);
    rbRing.receiveShadow = true;
    this.scene.add(rbRing);

    const island = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(rb.innerRadius * W2M, rb.innerRadius * W2M, 0.38, 40)),
      grassMat
    );
    island.position.set(rb.x * W2M, 0.19, rb.y * W2M);
    island.receiveShadow = true;
    this.scene.add(island);

    const fBase = new THREE.Mesh(this.track(new THREE.CylinderGeometry(4.8, 5.1, 0.9, 28)), curbMat);
    fBase.position.set(rb.x * W2M, 0.65, rb.y * W2M);
    this.scene.add(fBase);

    const fWater = new THREE.Mesh(this.track(new THREE.CylinderGeometry(4.2, 4.2, 0.2, 24)), pondMat);
    fWater.position.set(rb.x * W2M, 1.05, rb.y * W2M);
    this.scene.add(fWater);

    const plinth = new THREE.Mesh(this.track(new THREE.CylinderGeometry(0.95, 1.35, 3.8, 16)), curbMat);
    plinth.position.set(rb.x * W2M, 2.55, rb.y * W2M);
    plinth.castShadow = !this.isSoftwareGl;
    this.scene.add(plinth);

    const fRing = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(2.2, 0.14, 8, 28)),
      this.track(new THREE.MeshBasicMaterial({ color: 0xcbeeff, transparent: true, opacity: 0.65 }))
    );
    fRing.rotation.x = Math.PI / 2;
    fRing.position.set(rb.x * W2M, 1.2, rb.y * W2M);
    this.scene.add(fRing);
    this.fountainRing = fRing;

    // 6. Architectural multi-tier buildings with lobbies, setbacks, rooftop HVAC & aviation beacons
    const indMat = this.track(new THREE.MeshStandardMaterial({ map: this.textures.industrialWall, roughness: 0.72 }));
    const houseWallMat = this.track(new THREE.MeshStandardMaterial({ color: 0xdcd5c8, roughness: 0.88 }));
    const houseRoofMat = this.track(
      new THREE.MeshStandardMaterial({
        map: this.textures.roofTile,
        bumpMap: this.textures.roofBump,
        bumpScale: 0.12,
        roughness: 0.8,
      })
    );
    const roofCapMat = this.track(new THREE.MeshStandardMaterial({ color: 0x4b5159, roughness: 0.82 }));
    const hvacMat = this.track(new THREE.MeshStandardMaterial({ color: 0x6f767e, roughness: 0.65, metalness: 0.35 }));
    const poolMat = this.track(new THREE.MeshStandardMaterial({ color: 0x2c8bb4, roughness: 0.14, metalness: 0.2 }));
    const lobbyMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1a2532, roughness: 0.18, metalness: 0.72 }));
    const beaconGeo = this.track(new THREE.SphereGeometry(0.28, 6, 6));

    for (const b of city.buildings) {
      const bw = b.w * W2M;
      const bd = b.h * W2M;
      const bh =
        b.style === 'house'
          ? 5.2 + (b.height - 15) * 0.25
          : b.style === 'industrial'
            ? 7.5 + b.height * 0.18
            : 12 + b.height * 0.48;
      const cx = (b.x + b.w / 2) * W2M;
      const cz = (b.y + b.h / 2) * W2M;

      const mat =
        b.style === 'glass'
          ? this.glassMat
          : b.style === 'stone'
            ? this.stoneMat
            : b.style === 'industrial'
              ? indMat
              : houseWallMat;

      const mesh = new THREE.Mesh(this.track(new THREE.BoxGeometry(bw, bh, bd)), mat);
      mesh.position.set(cx, bh / 2, cz);
      mesh.castShadow = !this.isSoftwareGl;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      if (b.style === 'house') {
        const roof = new THREE.Mesh(this.track(new THREE.BoxGeometry(bw + 0.65, 1.15, bd + 0.65)), houseRoofMat);
        roof.position.set(cx, bh + 0.57, cz);
        this.scene.add(roof);
        if (b.hasPool) {
          const pool = new THREE.Mesh(this.track(new THREE.BoxGeometry(Math.min(5.2, bw * 0.5), 0.14, 2.8)), poolMat);
          pool.position.set(cx, 0.06, cz + bd / 2 + 2.2);
          this.scene.add(pool);
        }
      } else {
        // Dark glass ground-floor lobby podium on skyscrapers
        if (b.style === 'glass') {
          const lobby = new THREE.Mesh(this.track(new THREE.BoxGeometry(bw + 0.22, 3.6, bd + 0.22)), lobbyMat);
          lobby.position.set(cx, 1.8, cz);
          this.scene.add(lobby);
        }

        // Parapet / roof cap
        const cap = new THREE.Mesh(this.track(new THREE.BoxGeometry(bw + 0.4, 0.65, bd + 0.4)), roofCapMat);
        cap.position.set(cx, bh + 0.32, cz);
        this.scene.add(cap);

        // Architectural setback crown + mechanical penthouse + aviation warning beacon on tall towers
        if (b.style === 'glass' && bh > 28) {
          const crownH = 5.5 + (bh - 28) * 0.18;
          const crown = new THREE.Mesh(
            this.track(new THREE.BoxGeometry(bw * 0.7, crownH, bd * 0.7)),
            this.glassMat
          );
          crown.position.set(cx, bh + 0.6 + crownH / 2, cz);
          crown.castShadow = !this.isSoftwareGl;
          this.scene.add(crown);

          const beacon = new THREE.Mesh(beaconGeo, this.beaconRedMat);
          beacon.position.set(cx, bh + crownH + 1.2, cz);
          this.scene.add(beacon);
        } else if (b.style !== 'industrial') {
          const hvac = new THREE.Mesh(
            this.track(new THREE.BoxGeometry(Math.min(3.4, bw * 0.3), 1.4, Math.min(2.8, bd * 0.28))),
            hvacMat
          );
          hvac.position.set(cx + bw * 0.16, bh + 1.3, cz - bd * 0.12);
          this.scene.add(hvac);
        }

        if (b.hasHelipad) {
          const pad = new THREE.Mesh(
            this.track(new THREE.RingGeometry(1.8, 2.35, 24)),
            this.track(new THREE.MeshBasicMaterial({ color: 0xe6c85c }))
          );
          pad.rotation.x = -Math.PI / 2;
          pad.position.set(cx, bh + 0.68, cz);
          this.scene.add(pad);
        }
      }
    }

    // 7. Shipping containers in Port district
    for (const ct of city.dockContainers) {
      const m = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(ct.w * W2M, 2.8, ct.h * W2M)),
        this.track(new THREE.MeshStandardMaterial({ color: ct.color, roughness: 0.72 }))
      );
      m.position.set((ct.x + ct.w / 2) * W2M, 1.4, (ct.y + ct.h / 2) * W2M);
      m.castShadow = !this.isSoftwareGl;
      this.scene.add(m);
    }

    // 8. Speed trap radar gantries
    const gantryMat = this.track(new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.48, metalness: 0.72 }));
    const beaconMat = this.track(new THREE.MeshStandardMaterial({ color: 0xf5b842, emissive: 0xf5a623, emissiveIntensity: 1.35 }));
    for (const trap of city.speedTraps) {
      const g = new THREE.Group();
      g.position.set(trap.x * W2M, 0, trap.y * W2M);
      if (trap.orientation === 'v') g.rotation.y = Math.PI / 2;
      const span = trap.radius * 2 * W2M;
      for (const s of [-span / 2, span / 2]) {
        const post = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.45, 7.2, 0.45)), gantryMat);
        post.position.set(0, 3.6, s);
        g.add(post);
      }
      const beam = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.65, 0.55, span + 0.4)), gantryMat);
      beam.position.set(0, 7.1, 0);
      g.add(beam);
      const beacon = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.75, 0.35, 1.6)), beaconMat);
      beacon.position.set(0, 7.1, 0);
      g.add(beacon);
      this.scene.add(g);
    }

    // 9. Realistic Trees: real multi-frond arched palm trees + layered oak/cypress foliage!
    const trunkMat = this.track(new THREE.MeshStandardMaterial({ color: 0x5c432c, roughness: 0.94 }));
    const leafMat = this.track(new THREE.MeshStandardMaterial({ color: 0x3b6935, roughness: 0.85 }));
    const palmLeafMat = this.track(new THREE.MeshStandardMaterial({ color: 0x3c7634, roughness: 0.78, side: THREE.DoubleSide }));

    const palms = city.trees.filter((t) => t.kind === 'palm');
    const others = city.trees.filter((t) => t.kind !== 'palm');

    // Non-palm trunks + layered twin canopies
    const trunkGeo = this.track(new THREE.CylinderGeometry(0.24, 0.38, 4.2, 7));
    const crownGeo = this.track(new THREE.IcosahedronGeometry(2.35, 1));
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, others.length);
    const crownInst = new THREE.InstancedMesh(crownGeo, leafMat, others.length);
    crownInst.castShadow = !this.isSoftwareGl;
    const tint = new THREE.Color();

    others.forEach((tr, i) => {
      const tx = tr.x * W2M;
      const tz = tr.y * W2M;
      const sc = Math.max(0.72, (tr.r * W2M) / 2.2);
      const isCypress = tr.kind === 'cypress';

      _dummy.position.set(tx, 2.1, tz);
      _dummy.rotation.set(0, tr.shade * Math.PI * 2, 0);
      _dummy.scale.set(sc * 0.85, 1.0, sc * 0.85);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(tx, isCypress ? 5.6 : 4.9, tz);
      _dummy.scale.set(sc * (isCypress ? 0.62 : 1.08), sc * (isCypress ? 1.95 : 0.94), sc * (isCypress ? 0.62 : 1.08));
      _dummy.updateMatrix();
      crownInst.setMatrixAt(i, _dummy.matrix);
      tint.setHSL(0.28 + (tr.shade - 0.5) * 0.05, 0.34, isCypress ? 0.24 : 0.28 + tr.shade * 0.09);
      crownInst.setColorAt(i, tint);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    this.scene.add(trunkInst, crownInst);

    // Palm trees: curved slender trunks + 6 arched radiating palm fronds per tree!
    if (palms.length > 0) {
      const pTrunkGeo = this.track(new THREE.CylinderGeometry(0.16, 0.28, 7.6, 6));
      const pTrunkInst = new THREE.InstancedMesh(pTrunkGeo, trunkMat, palms.length);
      const frondGeo = this.track(new THREE.BoxGeometry(3.4, 0.08, 0.62));
      frondGeo.translate(1.55, 0, 0);
      const frondCount = 6;
      const frondInst = new THREE.InstancedMesh(frondGeo, palmLeafMat, palms.length * frondCount);
      frondInst.castShadow = !this.isSoftwareGl;

      let fi = 0;
      palms.forEach((tr, i) => {
        const tx = tr.x * W2M;
        const tz = tr.y * W2M;
        const sc = Math.max(0.75, (tr.r * W2M) / 2.2);
        const lean = (tr.shade - 0.5) * 0.16;
        const rotY = tr.shade * Math.PI * 2;
        const topX = tx + Math.sin(lean) * 3.2;
        const topY = 7.4 * sc * 0.92;

        _dummy.position.set(tx, topY * 0.5, tz);
        _dummy.rotation.set(0, rotY, -lean);
        _dummy.scale.set(sc * 0.9, sc * 0.92, sc * 0.9);
        _dummy.updateMatrix();
        pTrunkInst.setMatrixAt(i, _dummy.matrix);

        for (let f = 0; f < frondCount; f++) {
          const ang = rotY + (f / frondCount) * Math.PI * 2;
          _dummy.position.set(topX, topY, tz);
          _dummy.rotation.set(0, ang, -0.34 - (f % 2) * 0.12);
          _dummy.scale.set(sc * 0.96, 1, sc * 0.96);
          _dummy.updateMatrix();
          frondInst.setMatrixAt(fi++, _dummy.matrix);
        }
      });
      pTrunkInst.instanceMatrix.needsUpdate = true;
      frondInst.instanceMatrix.needsUpdate = true;
      pTrunkInst.computeBoundingSphere();
      frondInst.computeBoundingSphere();
      this.scene.add(pTrunkInst, frondInst);
    }

    // 10. InstancedMesh Streetlights + glowing bulbs + ground light pools
    const poleMat = this.track(new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.48, metalness: 0.75 }));
    const poleGeo = this.track(new THREE.CylinderGeometry(0.11, 0.15, 7.6, 6));
    const bulbGeo = this.track(new THREE.SphereGeometry(0.32, 8, 8));
    const poolGeo = this.track(new THREE.PlaneGeometry(15, 15));

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, city.streetLights.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, this.lampBulbMat, city.streetLights.length);
    const pools = new THREE.InstancedMesh(poolGeo, this.lampGlowPoolMat, city.streetLights.length);

    city.streetLights.forEach((sl, i) => {
      const lx = sl.x * W2M;
      const lz = sl.y * W2M;
      _dummy.position.set(lx, 3.8, lz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      poles.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(lx, 7.7, lz);
      _dummy.updateMatrix();
      bulbs.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(lx, 0.04, lz);
      _dummy.rotation.set(-Math.PI / 2, 0, 0);
      _dummy.updateMatrix();
      pools.setMatrixAt(i, _dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    poles.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    pools.computeBoundingSphere();
    this.scene.add(poles, bulbs, pools);
    this.lampPoolsMesh = pools;
  }

  public applyTimeOfDay(timeOfDay: TimeOfDay): void {
    this.currentTimeOfDay = timeOfDay;
    const isNight = timeOfDay === 'night';
    const isSunset = timeOfDay === 'sunset';
    const fog = this.scene.fog as THREE.FogExp2;

    if (timeOfDay === 'day') {
      this.scene.environment = this.envRTDay.texture;
      this.skyMat.uniforms.topColor.value.setHex(0x2866b0);
      this.skyMat.uniforms.horizonColor.value.setHex(0xcce2f4);
      this.skyMat.uniforms.bottomColor.value.setHex(0x7e94a6);
      this.skyMat.uniforms.sunDir.value.set(0.55, 0.58, 0.35).normalize();
      this.skyMat.uniforms.sunColor.value.setHex(0xfff4d6);
      this.skyMat.uniforms.cloudColor.value.setHex(0xffffff);
      this.skyMat.uniforms.cloudOpacity.value = 0.44;
      this.skyMat.uniforms.starOpacity.value = 0.0;
      this.oceanMat.uniforms.deepColor.value.setHex(0x0f3b57);
      this.oceanMat.uniforms.shallowColor.value.setHex(0x287ea0);
      this.oceanMat.uniforms.sunColor.value.setHex(0xfff4d6);
      this.oceanMat.uniforms.sunDir.value.copy(this.skyMat.uniforms.sunDir.value);
      fog.color.setHex(0xc4dced);
      fog.density = 0.0021;
      this.hemiLight.color.setHex(0xb4d6f4);
      this.hemiLight.groundColor.setHex(0x646055);
      this.hemiLight.intensity = 0.94;
      this.sunLight.color.setHex(0xfff3de);
      this.sunLight.intensity = 2.45;
      this.renderer.toneMappingExposure = 1.08;
    } else if (isSunset) {
      this.scene.environment = this.envRTSunset.texture;
      this.skyMat.uniforms.topColor.value.setHex(0x263566);
      this.skyMat.uniforms.horizonColor.value.setHex(0xf09552);
      this.skyMat.uniforms.bottomColor.value.setHex(0x453445);
      this.skyMat.uniforms.sunDir.value.set(-0.78, 0.16, 0.25).normalize();
      this.skyMat.uniforms.sunColor.value.setHex(0xffca7a);
      this.skyMat.uniforms.cloudColor.value.setHex(0xffb584);
      this.skyMat.uniforms.cloudOpacity.value = 0.48;
      this.skyMat.uniforms.starOpacity.value = 0.18;
      this.oceanMat.uniforms.deepColor.value.setHex(0x162944);
      this.oceanMat.uniforms.shallowColor.value.setHex(0x44586f);
      this.oceanMat.uniforms.sunColor.value.setHex(0xffc978);
      this.oceanMat.uniforms.sunDir.value.copy(this.skyMat.uniforms.sunDir.value);
      fog.color.setHex(0xcc8b60);
      fog.density = 0.0027;
      this.hemiLight.color.setHex(0xeba97a);
      this.hemiLight.groundColor.setHex(0x3a323c);
      this.hemiLight.intensity = 0.72;
      this.sunLight.color.setHex(0xffb86c);
      this.sunLight.intensity = 2.05;
      this.renderer.toneMappingExposure = 1.06;
    } else {
      this.scene.environment = this.envRTNight.texture;
      this.skyMat.uniforms.topColor.value.setHex(0x050914);
      this.skyMat.uniforms.horizonColor.value.setHex(0x16243d);
      this.skyMat.uniforms.bottomColor.value.setHex(0x080e19);
      this.skyMat.uniforms.sunDir.value.set(0.35, 0.45, -0.55).normalize();
      this.skyMat.uniforms.sunColor.value.setHex(0xc4d6f4);
      this.skyMat.uniforms.cloudColor.value.setHex(0x1b2944);
      this.skyMat.uniforms.cloudOpacity.value = 0.24;
      this.skyMat.uniforms.starOpacity.value = 0.92;
      this.oceanMat.uniforms.deepColor.value.setHex(0x071422);
      this.oceanMat.uniforms.shallowColor.value.setHex(0x112a40);
      this.oceanMat.uniforms.sunColor.value.setHex(0x9ab8ea);
      this.oceanMat.uniforms.sunDir.value.copy(this.skyMat.uniforms.sunDir.value);
      fog.color.setHex(0x101c30);
      fog.density = 0.0033;
      this.hemiLight.color.setHex(0x4b689c);
      this.hemiLight.groundColor.setHex(0x181c26);
      this.hemiLight.intensity = 0.62;
      this.sunLight.color.setHex(0x88a8dc);
      this.sunLight.intensity = 0.68;
      this.renderer.toneMappingExposure = 1.26;
    }

    this.glassMat.emissiveIntensity = isNight ? 1.05 : isSunset ? 0.42 : 0;
    this.stoneMat.emissiveIntensity = isNight ? 0.9 : isSunset ? 0.3 : 0;
    this.lampBulbMat.emissiveIntensity = isNight ? 2.6 : isSunset ? 1.25 : 0;
    this.lampGlowPoolMat.opacity = isNight ? 0.4 : isSunset ? 0.16 : 0;
    if (this.lampPoolsMesh) this.lampPoolsMesh.visible = timeOfDay !== 'day';

    const spotInt = isNight ? 115 : isSunset ? 42 : 0;
    this.headlightL.intensity = spotInt;
    this.headlightR.intensity = spotInt;
    this.headCones.forEach((c) => {
      c.visible = timeOfDay !== 'day';
    });
    this.playerCar.headLightMat.emissiveIntensity = isNight ? 2.8 : isSunset ? 1.65 : 0.95;
    this.updateUnderglowIntensity();
  }

  private updateUnderglowIntensity(): void {
    if (!this.activeUnderglowHex) {
      this.underglowLight.intensity = 0;
      return;
    }
    this.underglowLight.color.set(this.activeUnderglowHex);
    this.underglowLight.intensity =
      this.currentTimeOfDay === 'night' ? 14 : this.currentTimeOfDay === 'sunset' ? 8 : 3.5;
  }

  public rebuildPlayerCar(car: StreetVehicleConfig): void {
    const oldPos = this.playerCar.root.position.clone();
    const oldRotY = this.playerCar.root.rotation.y;

    // Detach shared headlights, cones, targets & underglow before disposing old car mesh
    this.playerCar.root.remove(
      this.headlightL,
      this.headlightR,
      this.headTargetL,
      this.headTargetR,
      this.underglowLight,
      ...this.headCones
    );
    this.scene.remove(this.playerCar.root);
    this.playerCar.dispose();

    // Build and mount updated sculpted car mesh
    this.playerCar = buildVehicle3D(car, this.textures.contactShadow, !this.isSoftwareGl);
    this.carHandlingNorm = Math.max(0.5, Math.min(1.4, (car.specs.handling || 75) / 80));
    this.playerCar.root.position.copy(oldPos);
    this.playerCar.root.rotation.y = oldRotY;
    this.playerCar.root.add(
      this.headlightL,
      this.headlightR,
      this.headTargetL,
      this.headTargetR,
      this.underglowLight,
      ...this.headCones
    );
    this.activeUnderglowHex = car.draft.underglowColor || '';
    this.applyTimeOfDay(this.currentTimeOfDay);
    this.scene.add(this.playerCar.root);
  }

  private ensureTrafficMeshes(state: StreetWorldState): void {
    while (this.trafficMeshes.length < state.traffic.length) {
      const tc = state.traffic[this.trafficMeshes.length];
      const g = new THREE.Group();
      const len = tc.length * W2M * 0.78;
      const wid = tc.width * W2M * 0.72;
      const h = tc.kind === 'van' ? 2.08 : tc.kind === 'suv' ? 1.72 : 1.38;

      const bodyMat = this.track(
        new THREE.MeshPhysicalMaterial({
          color: tc.color,
          roughness: 0.28,
          metalness: 0.52,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
        })
      );
      const cabinMat = this.track(new THREE.MeshStandardMaterial({ color: 0x131f2d, roughness: 0.08, metalness: 0.45 }));
      const trimMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.8 }));
      const tireMat = this.track(new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.9 }));
      const rimMat = this.track(new THREE.MeshStandardMaterial({ color: 0xbac0c8, roughness: 0.3, metalness: 0.8 }));
      const brakeMat = this.track(new THREE.MeshStandardMaterial({ color: 0x8f1e18, emissive: 0xff281e, emissiveIntensity: 0.35 }));
      const headMat = this.track(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cf, emissiveIntensity: 0.4 }));

      // Lower body + bumpers
      const body = new THREE.Mesh(this.track(new THREE.BoxGeometry(len, h * 0.54, wid)), bodyMat);
      body.position.y = 0.34 + h * 0.27;
      body.castShadow = !this.isSoftwareGl;
      g.add(body);

      const bump = new THREE.Mesh(this.track(new THREE.BoxGeometry(len + 0.08, 0.2, wid + 0.02)), trimMat);
      bump.position.y = 0.32;
      g.add(bump);

      // Sloped glass greenhouse + painted roof cap
      const cabLen = tc.kind === 'van' ? len * 0.88 : len * 0.54;
      const cab = new THREE.Mesh(this.track(new THREE.BoxGeometry(cabLen, h * 0.42, wid * 0.85)), cabinMat);
      cab.position.set(tc.kind === 'van' ? 0 : -len * 0.06, 0.34 + h * 0.72, 0);
      g.add(cab);

      const roofCap = new THREE.Mesh(this.track(new THREE.BoxGeometry(cabLen * 0.88, 0.07, wid * 0.82)), bodyMat);
      roofCap.position.set(tc.kind === 'van' ? 0 : -len * 0.06, 0.34 + h * 0.94, 0);
      g.add(roofCap);

      // 4 actual rolling wheels
      const wr = tc.kind === 'van' ? 0.34 : tc.kind === 'suv' ? 0.38 : 0.31;
      const wGeo = this.track(new THREE.CylinderGeometry(wr, wr, 0.22, 12));
      wGeo.rotateX(Math.PI / 2);
      const rGeo = this.track(new THREE.CylinderGeometry(wr * 0.58, wr * 0.58, 0.24, 10));
      rGeo.rotateX(Math.PI / 2);
      const wheels: THREE.Object3D[] = [];
      for (const [wx, wz] of [
        [len * 0.32, wid * 0.47],
        [len * 0.32, -wid * 0.47],
        [-len * 0.32, wid * 0.47],
        [-len * 0.32, -wid * 0.47],
      ]) {
        const wg = new THREE.Group();
        wg.position.set(wx, wr, wz);
        wg.add(new THREE.Mesh(wGeo, tireMat));
        wg.add(new THREE.Mesh(rGeo, rimMat));
        g.add(wg);
        wheels.push(wg);
      }

      // Ground contact shadow
      const sh = new THREE.Mesh(
        this.track(new THREE.PlaneGeometry(len * 1.18, wid * 1.24)),
        this.track(new THREE.MeshBasicMaterial({ map: this.textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.54 }))
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      g.add(sh);

      // Headlights & taillights
      const hlGeo = this.track(new THREE.BoxGeometry(0.1, 0.14, 0.38));
      for (const sz of [-wid * 0.32, wid * 0.32]) {
        const hl = new THREE.Mesh(hlGeo, headMat);
        hl.position.set(len * 0.5, 0.64, sz);
        g.add(hl);
        const tl = new THREE.Mesh(hlGeo, brakeMat);
        tl.position.set(-len * 0.5, 0.7, sz);
        g.add(tl);
      }

      this.scene.add(g);
      this.trafficMeshes.push({
        group: g,
        wheels,
        brakeMat,
        headMat,
        lastX: tc.x * W2M,
        lastZ: tc.y * W2M,
        wheelSpin: 0,
      });
    }
  }

  private stampSkidSegment(x0: number, z0: number, x1: number, z1: number, width: number): void {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.08 || len > 5.0) return;

    _dummy.position.set((x0 + x1) * 0.5, 0.032, (z0 + z1) * 0.5);
    _dummy.rotation.set(0, -Math.atan2(dz, dx), 0);
    _dummy.scale.set(len * 1.18, 1, width);
    _dummy.updateMatrix();
    this.skidMesh.setMatrixAt(this.skidHead, _dummy.matrix);
    this.skidHead = (this.skidHead + 1) % MAX_SKIDS;
    this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  private spawnSparks(px: number, pz: number, intensity: number): void {
    const count = Math.min(18, Math.ceil(6 + intensity * 12));
    let spawned = 0;
    for (let i = 0; i < this.sparks.length && spawned < count; i++) {
      const sp = this.sparks[i];
      if (sp.life > 0) continue;
      sp.life = 0.25 + Math.random() * 0.3;
      sp.maxLife = sp.life;
      sp.sprite.position.set(px + (Math.random() - 0.5) * 1.4, 0.45 + Math.random() * 0.4, pz + (Math.random() - 0.5) * 1.4);
      const a = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 11 * Math.max(0.4, intensity);
      sp.vx = Math.cos(a) * spd;
      sp.vy = 2.5 + Math.random() * 6.5;
      sp.vz = Math.sin(a) * spd;
      sp.sprite.visible = true;
      const s = 0.24 + Math.random() * 0.3;
      sp.sprite.scale.set(s, s, 1);
      spawned++;
    }
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public updateAndRender(
    state: StreetWorldState,
    cameraMode: CameraMode3D,
    dt: number
  ): void {
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    const px = state.x * W2M;
    const pz = state.y * W2M;
    const cosA = Math.cos(state.angle);
    const sinA = Math.sin(state.angle);

    // Advance sky clouds & animated ocean waves
    this.skyMat.uniforms.uTime.value = state.time;
    this.oceanMat.uniforms.uTime.value = state.time;
    // Blink tall tower red aviation beacons slowly at dusk/night
    const blink = Math.sin(state.time * 3.2) > 0.2;
    this.beaconRedMat.color.setHex(
      this.currentTimeOfDay === 'day' ? 0x80201c : blink ? 0xff3626 : 0x451210
    );

    // 1. Update player car transform & wheel kinematics
    this.playerCar.root.position.set(px, 0, pz);
    this.playerCar.root.rotation.y = -state.angle;

    const moveDist = Math.hypot(px - this.lastCarX, pz - this.lastCarZ);
    this.lastCarX = px;
    this.lastCarZ = pz;
    const sign = cosA * state.vx + sinA * state.vy >= -0.2 ? 1 : -1;
    this.wheelSpin -= (moveDist * sign) / Math.max(0.25, this.playerCar.wheelRadius);

    for (const pv of this.playerCar.frontSteerPivots) {
      pv.rotation.y = -state.steerAngle * 0.72;
    }
    for (const wh of this.playerCar.wheels) {
      wh.rotation.z = this.wheelSpin;
    }

    // Real 3D spring-damper suspension physics:
    // accel squat / brake dive + lateral G roll + aero downforce squat + offroad heave + collision jounce!
    const accelG = Math.max(-1.4, Math.min(1.4, (state.speedMs - this.prevSpeedMs) / Math.max(0.016, clampedDt) / 11.5));
    this.prevSpeedMs = state.speedMs;
    const rawYaw = state.angle - this.prevAngle;
    this.prevAngle = state.angle;
    const normYaw = Math.atan2(Math.sin(rawYaw), Math.cos(rawYaw)) / Math.max(0.016, clampedDt);

    const stiff = 1 / this.carHandlingNorm;
    const targetPitch = accelG * 0.036 * stiff;
    const targetRoll = Math.max(-0.11, Math.min(0.11, normYaw * state.speedMs * 0.0022 * stiff));
    this.pitchDamp = THREE.MathUtils.damp(this.pitchDamp, targetPitch, 9.5, clampedDt);
    this.rollDamp = THREE.MathUtils.damp(this.rollDamp, targetRoll, 9.5, clampedDt);

    // High-speed aerodynamic downforce presses chassis slightly lower above 160 km/h
    const downforceDrop = -Math.min(0.085, Math.max(0, (state.speedKmh - 140) / 360) * 0.085);
    // Tactile offroad gravel vibration heave proportional to speed
    const offroadJolt = state.onOffroad
      ? (Math.sin(state.time * 42) + Math.cos(state.time * 67) * 0.6) * Math.min(0.06, state.speedKmh / 1800)
      : 0;

    if (state.didCrashIntensity > 0) {
      this.heaveVel += 1.45 * Math.min(1.2, state.didCrashIntensity);
      this.shakeIntensity = Math.min(0.85, this.shakeIntensity + 0.45 * state.didCrashIntensity);
      this.spawnSparks(px, pz, state.didCrashIntensity);
    }
    // Second-order spring damper for vertical body heave
    const springF = (downforceDrop + offroadJolt - this.heaveDamp) * 95 - this.heaveVel * 11;
    this.heaveVel += springF * clampedDt;
    this.heaveDamp += this.heaveVel * clampedDt;

    this.playerCar.bodyGroup.position.y = this.heaveDamp;
    this.playerCar.bodyGroup.rotation.z = this.pitchDamp;
    // Motorcycles lean realistically INTO corners; cars roll outward slightly on springs!
    if (this.playerCar.isMoto) {
      const targetMotoLean = Math.max(-0.46, Math.min(0.46, -normYaw * state.speedMs * 0.011));
      this.rollDamp = THREE.MathUtils.damp(this.rollDamp, targetMotoLean, 9.0, clampedDt);
      this.playerCar.bodyGroup.rotation.x = this.rollDamp;
    } else {
      this.playerCar.bodyGroup.rotation.x = this.rollDamp;
    }

    // Real articulated human driver & rotating steering wheel animation!
    if (this.playerCar.steeringWheel) {
      this.playerCar.steeringWheel.rotation.z = -state.steerAngle * 2.15 + 0.32;
    }
    if (this.playerCar.driverHead) {
      this.playerCar.driverHead.rotation.y = -state.steerAngle * 0.44;
    }
    if (this.playerCar.driverTorso) {
      this.playerCar.driverTorso.rotation.x = this.playerCar.isMoto
        ? -this.rollDamp * 0.36
        : Math.max(-0.12, Math.min(0.12, this.rollDamp * 1.4));
    }

    // Real thermodynamics: glowing brake rotors driven directly by real Celsius disc temperature!
    const discGlowTarget = Math.max(0, Math.min(3.2, (state.brakeTempC - 260) / 190));
    this.brakeHeat = THREE.MathUtils.damp(this.brakeHeat, discGlowTarget, 4.5, clampedDt);
    this.playerCar.brakeDiscMat.emissiveIntensity = this.brakeHeat;

    // Brake lights, reverse lights & shift/turbo exhaust flames
    this.playerCar.brakeLightMat.emissiveIntensity = state.braking ? 3.5 : this.currentTimeOfDay !== 'day' ? 1.25 : 0.35;
    this.playerCar.reverseLightMat.emissiveIntensity = state.reversing ? 2.8 : 0;
    const isBoost = state.boosting;
    const showFlames = isBoost || state.flameTimer > 0;
    for (const fl of this.playerCar.flameMeshes) {
      fl.visible = showFlames;
      if (showFlames) {
        const mat = fl.material as THREE.MeshBasicMaterial;
        mat.color.setHex(isBoost ? (Math.random() > 0.35 ? 0x38bdf8 : 0xf97316) : 0xff8b2c);
        const sLen = isBoost ? 1.45 + Math.random() * 1.15 : 0.8 + Math.random() * 0.85;
        fl.scale.set(sLen, isBoost ? 1.3 : 0.95, isBoost ? 1.3 : 0.95);
      }
    }

    // Persistent 3D rear-tire skidmarks while drifting/slipping on asphalt
    const rlx = px + cosA * this.playerCar.rearAxleX - sinA * this.playerCar.rearTrackHalf;
    const rlz = pz + sinA * this.playerCar.rearAxleX + cosA * this.playerCar.rearTrackHalf;
    const rrx = px + cosA * this.playerCar.rearAxleX + sinA * this.playerCar.rearTrackHalf;
    const rrz = pz + sinA * this.playerCar.rearAxleX - cosA * this.playerCar.rearTrackHalf;

    const skidding = !state.onOffroad && state.speedKmh > 18 && (state.slip > 0.2 || state.braking && state.slip > 0.12);
    if (skidding && this.wasSkidding) {
      this.stampSkidSegment(this.prevSkidLX, this.prevSkidLZ, rlx, rlz, this.playerCar.wheelWidth * 1.15);
      if (this.playerCar.rearTrackHalf > 0.1) {
        this.stampSkidSegment(this.prevSkidRX, this.prevSkidRZ, rrx, rrz, this.playerCar.wheelWidth * 1.15);
      }
    }
    this.prevSkidLX = rlx;
    this.prevSkidLZ = rlz;
    this.prevSkidRX = rrx;
    this.prevSkidRZ = rrz;
    this.wasSkidding = skidding;

    // Keep shadow frustum tightly anchored around player car
    const sunOff = this.currentTimeOfDay === 'sunset' ? { x: -75, y: 38, z: 32 } : { x: 55, y: 85, z: 42 };
    this.sunLight.position.set(px + sunOff.x, sunOff.y, pz + sunOff.z);
    this.sunLight.target.position.set(px, 0, pz);

    // Fountain ripple animation
    if (this.fountainRing) {
      const s = 0.65 + ((state.time * 0.55) % 1.0) * 1.15;
      this.fountainRing.scale.set(s, s, 1);
      (this.fountainRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.65 * (1 - (s - 0.65) / 1.15));
    }

    // 2. Sync sculpted 3D AI traffic + spinning wheels
    this.ensureTrafficMeshes(state);
    const lightsOn = this.currentTimeOfDay !== 'day';
    for (let i = 0; i < state.traffic.length; i++) {
      const tc = state.traffic[i];
      const tm = this.trafficMeshes[i];
      const tx = tc.x * W2M;
      const tz = tc.y * W2M;
      const td = Math.hypot(tx - tm.lastX, tz - tm.lastZ);
      tm.lastX = tx;
      tm.lastZ = tz;
      if (td < 6) {
        tm.wheelSpin -= td / 0.34;
        for (const w of tm.wheels) w.rotation.z = tm.wheelSpin;
      }
      tm.group.position.set(tx, 0, tz);
      tm.group.rotation.y = -tc.angle;
      tm.headMat.emissiveIntensity = lightsOn ? 1.9 : 0.25;
      tm.brakeMat.emissiveIntensity = lightsOn ? 1.25 : 0.28;
    }

    // 3. Sync tire smoke/dust sprites originating near rear tires
    let pi = 0;
    for (let i = state.particles.length - 1; i >= 0 && pi < this.puffs.length; i--) {
      const p = state.particles[i];
      if (p.kind !== 'smoke' && p.kind !== 'dust') continue;
      const pf = this.puffs[pi++];
      const lifeRatio = p.life / p.maxLife;
      pf.sprite.visible = true;
      pf.sprite.position.set(p.x * W2M, 0.28 + lifeRatio * 1.45, p.y * W2M);
      const sz = 0.75 + lifeRatio * 2.85;
      pf.sprite.scale.set(sz, sz, 1);
      pf.sprite.material.color.setHex(p.kind === 'dust' ? 0xb59c78 : 0xe4e4e2);
      pf.sprite.material.opacity = (1 - lifeRatio) * 0.44;
    }
    for (; pi < this.puffs.length; pi++) {
      this.puffs[pi].sprite.visible = false;
    }

    // 4. Update collision sparks physics (gravity + ground bounce)
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      if (sp.life <= 0) continue;
      sp.life -= clampedDt;
      if (sp.life <= 0) {
        sp.sprite.visible = false;
        continue;
      }
      sp.vy -= 22 * clampedDt;
      sp.sprite.position.x += sp.vx * clampedDt;
      sp.sprite.position.y += sp.vy * clampedDt;
      sp.sprite.position.z += sp.vz * clampedDt;
      if (sp.sprite.position.y < 0.08) {
        sp.sprite.position.y = 0.08;
        sp.vy *= -0.45;
      }
      sp.sprite.material.opacity = sp.life / sp.maxLife;
    }

    // 5. Smooth physics-driven 3D camera + horizon micro-roll + impact shake
    _fwd.set(cosA, 0, sinA);
    _right.set(-sinA, 0, cosA);

    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 8.5, clampedDt);
    const sx = (Math.random() - 0.5) * this.shakeIntensity * 0.45;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * 0.3;

    let fovTarget =
      54 +
      Math.min(20, state.speedKmh / 22) +
      Math.max(-2.5, Math.min(4.5, accelG * 3.0)) +
      (isBoost ? 5.5 : 0);

    if (cameraMode === 'hood') {
      _camGoal
        .set(px, 0, pz)
        .addScaledVector(_fwd, this.playerCar.hoodCamOffset.x)
        .addScaledVector(_right, this.playerCar.hoodCamOffset.z);
      _camGoal.y = this.playerCar.hoodCamOffset.y + this.heaveDamp * 0.65 + sy * 0.5;
      _lookGoal.set(px + sx, _camGoal.y - 0.14, pz).addScaledVector(_fwd, 28);
      fovTarget = 62 + Math.min(22, state.speedKmh / 18);
      this.camera.position.copy(_camGoal);
      this.camera.lookAt(_lookGoal);
    } else {
      const accelLag = Math.max(-0.55, Math.min(0.75, accelG * 0.55));
      const dist =
        cameraMode === 'close'
          ? this.playerCar.chaseBaseDist * 0.78 + accelLag * 0.7
          : cameraMode === 'elevated'
            ? this.playerCar.chaseBaseDist * 1.75
            : this.playerCar.chaseBaseDist + Math.min(1.9, state.speedKmh / 210) + accelLag;
      const height =
        cameraMode === 'close'
          ? this.playerCar.chaseHeight * 0.76
          : cameraMode === 'elevated'
            ? this.playerCar.chaseHeight * 3.1
            : this.playerCar.chaseHeight;
      const lookAhead = cameraMode === 'elevated' ? 10 : 7.8;

      _camGoal.set(px, height, pz).addScaledVector(_fwd, -dist);
      _lookGoal.set(px, cameraMode === 'elevated' ? 0.6 : 1.05, pz).addScaledVector(_fwd, lookAhead);

      if (!this.camInitialized) {
        this.camera.position.copy(_camGoal);
        _lookCurr.copy(_lookGoal);
        this.camInitialized = true;
      } else {
        const lam = cameraMode === 'elevated' ? 7 : 8.5;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camGoal.x, lam, clampedDt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camGoal.y, lam, clampedDt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camGoal.z, lam, clampedDt);
        _lookCurr.x = THREE.MathUtils.damp(_lookCurr.x, _lookGoal.x, 12, clampedDt);
        _lookCurr.y = THREE.MathUtils.damp(_lookCurr.y, _lookGoal.y, 12, clampedDt);
        _lookCurr.z = THREE.MathUtils.damp(_lookCurr.z, _lookGoal.z, 12, clampedDt);
      }

      this.camera.lookAt(_lookCurr.x + sx, _lookCurr.y + sy, _lookCurr.z);
      // Subtle dynamic horizon micro-roll during high-G drifts
      const camRollGoal = cameraMode === 'elevated' ? 0 : Math.max(-0.045, Math.min(0.045, -normYaw * state.speedMs * 0.00095));
      this.camRollDamp = THREE.MathUtils.damp(this.camRollDamp, camRollGoal, 7, clampedDt);
      this.camera.rotation.z += this.camRollDamp;
    }

    if (Math.abs(this.camera.fov - fovTarget) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fovTarget, 6.5, clampedDt);
      this.camera.updateProjectionMatrix();
    }

    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.playerCar.dispose();
    this.textures.dispose();
    this.envRTDay.dispose();
    this.envRTSunset.dispose();
    this.envRTNight.dispose();
    this.pmrem.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    this.renderer.domElement.parentNode?.removeChild(this.renderer.domElement);
  }
}
