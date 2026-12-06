import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROUTES_DATA, TASHKENT_HUB } from '../lib/routesData';
import type { RippleItem } from '../lib/forecastEngine';

export type CameraPresetId = 'tashkent' | 'east_asia' | 'middle_east' | 'global';

export interface SceneStateSnapshot {
  selectedRouteId: string;
  rippleMap: Record<string, RippleItem>;
  cameraPreset: CameraPresetId;
  paused: boolean;
}

const GLOBE_RADIUS = 2.45;

// Scratch math objects pre-allocated outside render loop (zero GC per frame)
const _pos = new THREE.Vector3();
const _nextPos = new THREE.Vector3();
const _up = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _lookMatrix = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _color = new THREE.Color();

export function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Generates procedural dark-aerospace Earth albedo & micro-relief bump textures
 * with stylized Eurasian, Middle East, European, and Asian continental masses.
 */
function createProceduralEarthTextures(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Deep stratospheric ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#091529');
  oceanGrad.addColorStop(0.5, '#0B1D36');
  oceanGrad.addColorStop(1, '#081325');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, width, height);

  const project = (lat: number, lon: number): [number, number] => {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    return [x, y];
  };

  // Simplified geographic continental polygons (lon, lat) focusing on Eurasia / MENA / Africa / Americas
  const continents: Array<Array<[number, number]>> = [
    // Europe & Scandinavia
    [
      [-9, 36], [-9, 43], [-2, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 69],
      [28, 70], [42, 66], [60, 68], [60, 52], [44, 46], [36, 46], [29, 41], [23, 38],
      [15, 38], [12, 43], [5, 43], [-5, 36],
    ],
    // UK & Ireland
    [[-6, 50], [-5, 58], [1, 57], [2, 51]],
    // Asia & Russia & Central Asia & China & India & SE Asia
    [
      [42, 66], [60, 70], [95, 73], [135, 70], [168, 65], [160, 56], [142, 54],
      [135, 44], [129, 35], [121, 39], [122, 31], [118, 24], [109, 20], [105, 10],
      [101, 2], [98, 12], [92, 22], [82, 16], [77, 8], [72, 20], [66, 25], [56, 26],
      [48, 30], [40, 37], [36, 41], [44, 46], [58, 52],
    ],
    // Japan
    [[130, 31], [136, 35], [141, 41], [145, 44], [139, 37], [132, 33]],
    // Indonesia / Maritime SE Asia
    [[96, 5], [105, -6], [116, -8], [118, -1], [109, 1]],
    // Arabian Peninsula
    [[35, 30], [48, 30], [56, 25], [59, 22], [53, 16], [44, 13], [39, 21], [35, 28]],
    // Africa
    [
      [-17, 15], [-13, 28], [-6, 35], [10, 37], [25, 32], [33, 31], [38, 22], [43, 12],
      [51, 11], [41, -2], [39, -15], [32, -28], [20, -35], [14, -22], [9, -2], [2, 6],
      [-8, 5], [-16, 11],
    ],
    // Australia
    [[114, -22], [129, -14], [142, -12], [153, -26], [149, -37], [137, -35], [115, -34]],
    // North America
    [
      [-165, 62], [-140, 69], [-95, 68], [-65, 58], [-60, 46], [-76, 35], [-82, 25],
      [-97, 22], [-105, 19], [-117, 32], [-125, 48], [-150, 60],
    ],
    // South America
    [
      [-79, 9], [-62, 10], [-50, 0], [-35, -8], [-42, -23], [-57, -38], [-68, -53],
      [-74, -44], [-71, -18], [-81, -4],
    ],
  ];

  // Draw landmasses with refined cartographic elevation styling
  for (const poly of continents) {
    ctx.beginPath();
    bCtx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const [x, y] = project(lat, lon);
      if (i === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    });
    ctx.closePath();
    bCtx.closePath();

    ctx.fillStyle = '#182B47';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    bCtx.fillStyle = '#808080';
    bCtx.fill();
  }

  // Highlight Uzbekistan Silk Road Region softly
  const [uzX, uzY] = project(TASHKENT_HUB.lat, TASHKENT_HUB.lon);
  const uzGlow = ctx.createRadialGradient(uzX, uzY, 2, uzX, uzY, 34);
  uzGlow.addColorStop(0, 'rgba(20, 184, 166, 0.55)');
  uzGlow.addColorStop(0.5, 'rgba(14, 165, 233, 0.22)');
  uzGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = uzGlow;
  ctx.beginPath();
  ctx.arc(uzX, uzY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Subtle precision latitude/longitude graticule
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
  ctx.lineWidth = 0.7;
  for (let lon = -180; lon <= 180; lon += 15) {
    const [x] = project(0, lon);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const [, y] = project(lat, 0);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAnisotropy;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.anisotropy = maxAnisotropy;
  bump.needsUpdate = true;

  return { albedo, bump };
}

/**
 * Builds a composite 8-part procedural Uzbekistan Airways Boeing 787-8 Dreamliner (THREE.Group)
 * with varied PBR roughness/metalness across primary hull, swept wings, turbofans, tailfin, and canopy.
 */
function createDreamlinerMesh(): THREE.Group {
  const aircraft = new THREE.Group();

  const fuselageMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.24,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.36,
    metalness: 0.68,
  });
  const engineMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.18,
    metalness: 0.86,
  });
  const liveryTealMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.32,
    metalness: 0.28,
  });
  const liveryGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.62,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.92,
  });

  // 1. Primary silhouette: tapered Dreamliner fuselage via LatheGeometry oriented along +Z
  const lathePoints = [
    new THREE.Vector2(0.0, -0.26),
    new THREE.Vector2(0.012, -0.21),
    new THREE.Vector2(0.032, -0.10),
    new THREE.Vector2(0.036, 0.08),
    new THREE.Vector2(0.032, 0.16),
    new THREE.Vector2(0.018, 0.22),
    new THREE.Vector2(0.0, 0.25),
  ];
  const fuselageGeo = new THREE.LatheGeometry(lathePoints, 18);
  fuselageGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
  aircraft.add(fuselage);

  // 2. Cockpit glass visor
  const cockpitGeo = new THREE.SphereGeometry(0.025, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const cockpit = new THREE.Mesh(cockpitGeo, canopyMat);
  cockpit.scale.set(0.95, 0.62, 1.35);
  cockpit.position.set(0, 0.014, 0.17);
  aircraft.add(cockpit);

  // 3. Swept beveled main wings (ExtrudeGeometry)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.05);
  wingShape.lineTo(0.26, -0.075);
  wingShape.lineTo(0.275, -0.098);
  wingShape.lineTo(0.24, -0.105);
  wingShape.lineTo(0, -0.04);
  wingShape.lineTo(-0.24, -0.105);
  wingShape.lineTo(-0.275, -0.098);
  wingShape.lineTo(-0.26, -0.075);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.009,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);
  const wings = new THREE.Mesh(wingGeo, alloyMat);
  wings.position.set(0, 0.002, 0.02);
  aircraft.add(wings);

  // 4. Raked Dreamliner wingtips (turquoise accent)
  const tipGeo = new THREE.BoxGeometry(0.028, 0.007, 0.022);
  const leftTip = new THREE.Mesh(tipGeo, liveryTealMat);
  leftTip.position.set(-0.255, 0.01, -0.068);
  leftTip.rotation.z = -0.42;
  aircraft.add(leftTip);

  const rightTip = new THREE.Mesh(tipGeo, liveryTealMat);
  rightTip.position.set(0.255, 0.01, -0.068);
  rightTip.rotation.z = 0.42;
  aircraft.add(rightTip);

  // 5. Twin underwing turbofan engine nacelles
  const engineGeo = new THREE.CylinderGeometry(0.017, 0.015, 0.075, 14);
  engineGeo.rotateX(Math.PI / 2);
  const leftEngine = new THREE.Mesh(engineGeo, engineMat);
  leftEngine.position.set(-0.092, -0.022, 0.015);
  aircraft.add(leftEngine);

  const rightEngine = new THREE.Mesh(engineGeo, engineMat);
  rightEngine.position.set(0.092, -0.022, 0.015);
  aircraft.add(rightEngine);

  // 6. Horizontal tail stabilizers
  const hStabShape = new THREE.Shape();
  hStabShape.moveTo(0, 0.02);
  hStabShape.lineTo(0.095, -0.032);
  hStabShape.lineTo(0.088, -0.052);
  hStabShape.lineTo(0, -0.022);
  hStabShape.lineTo(-0.088, -0.052);
  hStabShape.lineTo(-0.095, -0.032);
  hStabShape.closePath();
  const hStabGeo = new THREE.ExtrudeGeometry(hStabShape, {
    depth: 0.006,
    bevelEnabled: false,
  });
  hStabGeo.rotateX(Math.PI / 2);
  const hStab = new THREE.Mesh(hStabGeo, alloyMat);
  hStab.position.set(0, 0.006, -0.2);
  aircraft.add(hStab);

  // 7. Vertical tailfin in Uzbekistan Airways turquoise livery
  const vFinShape = new THREE.Shape();
  vFinShape.moveTo(0, 0);
  vFinShape.lineTo(-0.095, 0);
  vFinShape.lineTo(-0.12, 0.095);
  vFinShape.lineTo(-0.085, 0.095);
  vFinShape.closePath();
  const vFinGeo = new THREE.ExtrudeGeometry(vFinShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  vFinGeo.rotateY(Math.PI / 2);
  const vFin = new THREE.Mesh(vFinGeo, liveryTealMat);
  vFin.position.set(-0.004, 0.014, -0.145);
  aircraft.add(vFin);

  // 8. Gold livery cheatline accent ring around fuselage
  const stripeGeo = new THREE.TorusGeometry(0.0355, 0.0032, 8, 20);
  const stripe = new THREE.Mesh(stripeGeo, liveryGoldMat);
  stripe.position.set(0, 0, -0.12);
  aircraft.add(stripe);

  aircraft.scale.setScalar(0.88);
  return aircraft;
}

interface RouteVisualHandle {
  routeId: string;
  curve: THREE.QuadraticBezierCurve3;
  arcMesh: THREE.Mesh;
  arcMat: THREE.MeshStandardMaterial;
  columnMesh: THREE.Mesh;
  columnMat: THREE.MeshStandardMaterial;
  nodeSurfacePos: THREE.Vector3;
  surfaceNormal: THREE.Vector3;
  pulseMesh: THREE.Mesh;
  pulseOffset: number;
  currentHeight: number;
  targetHeight: number;
  proxyCollider: THREE.Mesh;
}

export class AviationNetworkScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  private globeGroup: THREE.Group;
  private dreamliner: THREE.Group;
  private routeHandles = new Map<string, RouteVisualHandle>();
  private interactables: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private lastHoverCheck = 0;

  private state: SceneStateSnapshot;
  private onSelectRoute: (routeId: string) => void;
  private onHoverRoute: (routeId: string | null) => void;

  private flightProgress = 0.25;
  private cameraAnimating = false;
  private targetCamPresetPos = new THREE.Vector3();
  private targetCamPresetLook = new THREE.Vector3(0, 0, 0);

  private resizeObserver: ResizeObserver;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;

  constructor(
    container: HTMLElement,
    initialState: SceneStateSnapshot,
    callbacks: {
      onSelectRoute: (routeId: string) => void;
      onHoverRoute: (routeId: string | null) => void;
    },
  ) {
    this.container = container;
    this.state = initialState;
    this.onSelectRoute = callbacks.onSelectRoute;
    this.onHoverRoute = callbacks.onHoverRoute;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060d1a);
    this.scene.fog = new THREE.FogExp2(0x060d1a, 0.048);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const initialCam = this.getCameraPositionForPreset(initialState.cameraPreset);
    this.camera.position.copy(initialCam);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    // Mandatory studio environment map via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Warm/Cool 3-point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.9);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(6, 7, 5);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x14b8a6, 1.15);
    rimLight.position.set(-6, -2, -5);
    this.scene.add(rimLight);

    // Orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.1;
    this.controls.maxDistance = 9.5;
    this.controls.target.set(0, 0, 0);
    this.controls.addEventListener('start', () => {
      // Cancel scripted camera transition immediately so user controls never fight presets
      this.cameraAnimating = false;
    });

    this.globeGroup = new THREE.Group();
    this.scene.add(this.globeGroup);

    this.buildStarfield();
    this.buildGlobeAndRings();
    this.buildTashkentHub();
    this.buildRoutes();

    this.dreamliner = createDreamlinerMesh();
    this.globeGroup.add(this.dreamliner);

    this.applyStateVisuals(initialState, true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Event listeners
    this.boundPointerMove = this.handlePointerMove.bind(this);
    this.boundPointerDown = this.handlePointerDown.bind(this);
    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.stopLoop();
    };
    this.boundContextRestored = () => {
      if (!this.disposed) this.startLoop();
    };

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.boundPointerMove);
    dom.addEventListener('pointerdown', this.boundPointerDown);
    dom.addEventListener('webglcontextlost', this.boundContextLost);
    dom.addEventListener('webglcontextrestored', this.boundContextRestored);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.startLoop();
  }

  private buildStarfield(): void {
    const count = 240;
    const starGeo = new THREE.IcosahedronGeometry(0.018, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stars = new THREE.InstancedMesh(starGeo, starMat, count);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random golden spiral distribution
      const t = (i + 0.5) / count;
      const inc = Math.acos(1 - 2 * t);
      const az = Math.PI * (1 + Math.sqrt(5)) * i;
      const dist = 9.5 + (i % 7) * 0.9;
      dummy.position.set(
        dist * Math.sin(inc) * Math.cos(az),
        dist * Math.cos(inc),
        dist * Math.sin(inc) * Math.sin(az),
      );
      const scale = 0.6 + ((i * 17) % 10) * 0.08;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);

      const tint = i % 5 === 0 ? 0x38bdf8 : i % 7 === 0 ? 0x5eead4 : 0x94a3b8;
      _color.setHex(tint);
      stars.setColorAt(i, _color);
    }

    stars.instanceMatrix.needsUpdate = true;
    if (stars.instanceColor) stars.instanceColor.needsUpdate = true;
    stars.computeBoundingSphere();
    this.scene.add(stars);
  }

  private buildGlobeAndRings(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const { albedo, bump } = createProceduralEarthTextures(maxAniso);

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: albedo,
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.58,
      metalness: 0.14,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.globeGroup.add(earthMesh);

    // Subtle atmospheric horizon shell
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.045, 36, 28);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.085,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    this.globeGroup.add(atmoMesh);

    // Precision aerospace gyroscope orbital rings
    const outerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.24, 0.008, 12, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.28,
      metalness: 0.82,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.44;
    outerRing.rotation.y = 0.25;
    this.globeGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.15, 0.0045, 10, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.45,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI * 0.52;
    innerRing.rotation.z = -0.18;
    this.globeGroup.add(innerRing);
  }

  private buildTashkentHub(): void {
    const hubPos = latLonToVec3(TASHKENT_HUB.lat, TASHKENT_HUB.lon, GLOBE_RADIUS);
    const normal = hubPos.clone().normalize();
    const hubGroup = new THREE.Group();
    hubGroup.position.copy(hubPos);
    hubGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    // Architectural composite hub marker (base plinth + inner beacon + outer radar ring)
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.072, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.85 }),
    );
    plinth.position.y = 0.02;
    hubGroup.add(plinth);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.028, 0.14, 14),
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.4,
      }),
    );
    spire.position.y = 0.09;
    hubGroup.add(spire);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.085, 0.115, 28),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.022;
    hubGroup.add(ring);

    this.globeGroup.add(hubGroup);
  }

  private buildRoutes(): void {
    const originVec = latLonToVec3(TASHKENT_HUB.lat, TASHKENT_HUB.lon, GLOBE_RADIUS + 0.02);
    const pulseGeo = new THREE.SphereGeometry(0.028, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const proxyGeo = new THREE.SphereGeometry(0.18, 10, 10);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    ROUTES_DATA.forEach((route, index) => {
      const destSurface = latLonToVec3(route.lat, route.lon, GLOBE_RADIUS + 0.02);
      const normal = destSurface.clone().normalize();
      const distance = originVec.distanceTo(destSurface);

      // Elevated spherical quadratic Bezier arc
      const midPoint = originVec
        .clone()
        .add(destSurface)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS + Math.max(0.28, Math.min(1.05, distance * 0.34)));

      const curve = new THREE.QuadraticBezierCurve3(originVec, midPoint, destSurface);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.014, 6, false);
      const arcMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.35,
        transparent: true,
        opacity: 0.72,
      });
      const arcMesh = new THREE.Mesh(tubeGeo, arcMat);
      this.globeGroup.add(arcMesh);

      // Radial 3D demand surge column pivoted at base (bottom-center flush on globe surface)
      const colGeo = new THREE.CylinderGeometry(0.022, 0.036, 1, 10);
      colGeo.translate(0, 0.5, 0);
      const columnMat = new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0f766e,
        emissiveIntensity: 0.4,
        roughness: 0.28,
        metalness: 0.55,
      });
      const columnMesh = new THREE.Mesh(colGeo, columnMat);
      columnMesh.position.copy(destSurface);
      columnMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      columnMesh.scale.set(1, 0.2, 1);
      this.globeGroup.add(columnMesh);

      // Crisp surface ring around each destination hub
      const nodeRing = new THREE.Mesh(
        new THREE.RingGeometry(0.048, 0.068, 20),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6,
        }),
      );
      nodeRing.position.copy(destSurface).addScaledVector(normal, 0.008);
      nodeRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      this.globeGroup.add(nodeRing);

      // Data pulse orb traveling along corridor
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      this.globeGroup.add(pulseMesh);

      // Invisible simplified raycast collider at destination node
      const proxyCollider = new THREE.Mesh(proxyGeo, proxyMat);
      proxyCollider.position.copy(destSurface).addScaledVector(normal, 0.08);
      proxyCollider.userData.routeId = route.id;
      this.globeGroup.add(proxyCollider);
      this.interactables.push(proxyCollider);

      this.routeHandles.set(route.id, {
        routeId: route.id,
        curve,
        arcMesh,
        arcMat,
        columnMesh,
        columnMat,
        nodeSurfacePos: destSurface,
        surfaceNormal: normal,
        pulseMesh,
        pulseOffset: (index * 0.13) % 1,
        currentHeight: 0.2,
        targetHeight: 0.2,
        proxyCollider,
      });
    });
  }

  private getCameraPositionForPreset(preset: CameraPresetId): THREE.Vector3 {
    // Frame the full Eurasian hemisphere and orbital gyroscope rings cleanly
    switch (preset) {
      case 'east_asia':
        return latLonToVec3(35, 96, 6.45);
      case 'middle_east':
        return latLonToVec3(28, 52, 6.25);
      case 'global':
        return latLonToVec3(38, 66, 8.1);
      case 'tashkent':
      default:
        return latLonToVec3(38, 66, 6.55);
    }
  }

  public updateState(next: SceneStateSnapshot): void {
    const presetChanged = next.cameraPreset !== this.state.cameraPreset;
    const routeChanged = next.selectedRouteId !== this.state.selectedRouteId;
    this.state = next;

    if (presetChanged) {
      this.targetCamPresetPos.copy(this.getCameraPositionForPreset(next.cameraPreset));
      this.cameraAnimating = true;
    } else if (routeChanged) {
      const route = ROUTES_DATA.find((r) => r.id === next.selectedRouteId);
      if (route) {
        // Gently frame midpoint between Tashkent and the selected destination
        const midLat = (TASHKENT_HUB.lat + route.lat) * 0.5;
        const midLon = (TASHKENT_HUB.lon + route.lon) * 0.5;
        this.targetCamPresetPos.copy(latLonToVec3(midLat + 6, midLon, 5.85));
        this.cameraAnimating = true;
      }
    }

    this.applyStateVisuals(next, false);
  }

  private applyStateVisuals(snapshot: SceneStateSnapshot, immediate: boolean): void {
    this.routeHandles.forEach((handle, routeId) => {
      const isSelected = routeId === snapshot.selectedRouteId;
      const ripple = snapshot.rippleMap[routeId];
      const pct = ripple ? ripple.ripplePercent : 0;

      // Height responds to passenger surge / ripple %
      const height = Math.max(0.14, Math.min(0.82, 0.18 + Math.abs(pct) * 0.013 + (isSelected ? 0.14 : 0)));
      handle.targetHeight = height;
      if (immediate) {
        handle.currentHeight = height;
        handle.columnMesh.scale.set(isSelected ? 1.35 : 1, height, isSelected ? 1.35 : 1);
      }

      if (isSelected) {
        handle.arcMat.color.setHex(0xf59e0b);
        handle.arcMat.emissive.setHex(0xd97706);
        handle.arcMat.emissiveIntensity = 0.95;
        handle.arcMat.opacity = 1.0;

        handle.columnMat.color.setHex(0xf59e0b);
        handle.columnMat.emissive.setHex(0xb45309);
        handle.columnMat.emissiveIntensity = 0.85;
      } else if (pct >= 12) {
        handle.arcMat.color.setHex(0x14b8a6);
        handle.arcMat.emissive.setHex(0x0d9488);
        handle.arcMat.emissiveIntensity = 0.65;
        handle.arcMat.opacity = 0.85;

        handle.columnMat.color.setHex(0x2dd4bf);
        handle.columnMat.emissive.setHex(0x0f766e);
        handle.columnMat.emissiveIntensity = 0.6;
      } else if (pct < 0) {
        handle.arcMat.color.setHex(0xf43f5e);
        handle.arcMat.emissive.setHex(0xbe123c);
        handle.arcMat.emissiveIntensity = 0.55;
        handle.arcMat.opacity = 0.78;

        handle.columnMat.color.setHex(0xfb7185);
        handle.columnMat.emissive.setHex(0x9f1239);
        handle.columnMat.emissiveIntensity = 0.5;
      } else {
        handle.arcMat.color.setHex(0x38bdf8);
        handle.arcMat.emissive.setHex(0x0369a1);
        handle.arcMat.emissiveIntensity = 0.35;
        handle.arcMat.opacity = 0.52;

        handle.columnMat.color.setHex(0x38bdf8);
        handle.columnMat.emissive.setHex(0x0369a1);
        handle.columnMat.emissiveIntensity = 0.3;
      }
    });
  }

  private updatePointer(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove(event: PointerEvent): void {
    const now = performance.now();
    if (now - this.lastHoverCheck < 55) return;
    this.lastHoverCheck = now;

    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (hits.length > 0) {
      const routeId = hits[0].object.userData.routeId as string;
      this.renderer.domElement.style.cursor = 'pointer';
      this.onHoverRoute(routeId);
    } else {
      this.renderer.domElement.style.cursor = 'grab';
      this.onHoverRoute(null);
    }
  }

  private handlePointerDown(event: PointerEvent): void {
    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (hits.length > 0) {
      const routeId = hits[0].object.userData.routeId as string;
      this.onSelectRoute(routeId);
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 300);
    const height = Math.max(this.container.clientHeight, 300);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 90);
    }
  }

  private startLoop(): void {
    this.clock.start();
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.getElapsedTime();

      // Smooth exponential camera preset glide
      if (this.cameraAnimating) {
        const alpha = 1 - Math.exp(-4.2 * dt);
        _targetCamPos.copy(this.targetCamPresetPos);
        this.camera.position.lerp(_targetCamPos, alpha);
        _targetLookAt.copy(this.targetCamPresetLook);
        this.controls.target.lerp(_targetLookAt, alpha);
        if (this.camera.position.distanceTo(_targetCamPos) < 0.04) {
          this.cameraAnimating = false;
        }
      }

      if (!this.state.paused) {
        this.flightProgress = (this.flightProgress + dt * 0.16) % 1;
      }

      // Update demand columns & corridor pulses
      this.routeHandles.forEach((handle, routeId) => {
        const isSelected = routeId === this.state.selectedRouteId;
        handle.currentHeight = THREE.MathUtils.damp(
          handle.currentHeight,
          handle.targetHeight,
          6,
          dt,
        );
        const radiusScale = isSelected ? 1.35 : 1.0;
        handle.columnMesh.scale.set(radiusScale, handle.currentHeight, radiusScale);

        const t = (elapsed * (isSelected ? 0.28 : 0.16) + handle.pulseOffset) % 1;
        handle.curve.getPointAt(t, _pos);
        handle.pulseMesh.position.copy(_pos);
        handle.pulseMesh.scale.setScalar(isSelected ? 1.45 : 0.85);
      });

      // Fly composite 3D Boeing 787-8 Dreamliner smoothly along active route corridor
      const activeHandle = this.routeHandles.get(this.state.selectedRouteId);
      if (activeHandle) {
        const t = this.flightProgress;
        const nextT = Math.min(0.999, t + 0.015);
        activeHandle.curve.getPointAt(t, _pos);
        activeHandle.curve.getPointAt(nextT, _nextPos);

        // Elevate aircraft slightly above tube arc so it cruises cleanly in airspace
        _up.copy(_pos).normalize();
        _pos.addScaledVector(_up, 0.085);
        _nextPos.addScaledVector(_up, 0.085);

        this.dreamliner.position.copy(_pos);
        _lookMatrix.lookAt(_nextPos, _pos, _up);
        _targetQuat.setFromRotationMatrix(_lookMatrix);
        this.dreamliner.quaternion.slerp(_targetQuat, Math.min(1, dt * 10 + 0.25));
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    tick();
  }

  private stopLoop(): void {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.boundPointerMove);
    dom.removeEventListener('pointerdown', this.boundPointerDown);
    dom.removeEventListener('webglcontextlost', this.boundContextLost);
    dom.removeEventListener('webglcontextrestored', this.boundContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
