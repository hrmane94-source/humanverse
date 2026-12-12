import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DISTRICTS, DNA_CONNECTIONS } from '../data/dna';
import type { IssueId } from '../data/stats';

export type QualityMode = 'auto' | 'high' | 'low';

export interface CitySceneCallbacks {
  onSelectDistrict: (id: IssueId) => void;
  onHoverDistrict: (id: IssueId | null) => void;
  onOpenSocialDna: () => void;
  onProjectLabels: (projected: Record<IssueId, { x: number; y: number; visible: boolean }>) => void;
  onQualityChange: (effective: 'high' | 'low') => void;
  onWebglLost: (lost: boolean) => void;
}

export interface CitySceneHandle {
  setDayMode: (isDay: boolean) => void;
  setTransit: (enabled: boolean) => void;
  setPaused: (paused: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQualityMode: (mode: QualityMode) => void;
  setSocialDnaOpen: (open: boolean) => void;
  setHoveredDistrict: (id: IssueId | null) => void;
  flyToDistrict: (id: IssueId) => void;
  resetView: () => void;
  dispose: () => void;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ok = !!gl;
    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

// Single-accent clean regular grid texture for hero buildings
function createRegularWindowTexture(
  wallHex: string,
  windowHex: string,
  cols: number,
  rows: number,
  maxAniso: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle vertical architectural bands
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.fillRect(0, 0, size, 8);
  ctx.fillRect(0, size - 8, size, 8);

  const padX = 18;
  const padY = 18;
  const stepX = (size - padX * 2) / cols;
  const stepY = (size - padY * 2) / rows;
  const winW = stepX * 0.62;
  const winH = stepY * 0.56;

  ctx.fillStyle = windowHex;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * stepX + (stepX - winW) * 0.5;
      const wy = padY + r * stepY + (stepY - winH) * 0.5;
      ctx.fillRect(wx, wy, winW, winH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

// Subtle dark teal-olive ground grid texture
function createGroundGridTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#152524';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(60, 244, 255, 0.08)';
  ctx.lineWidth = 2;
  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

// Hexagon grid texture for The Firewall
function createHexFacadeTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#261414';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#ff5a36';
  ctx.lineWidth = 3;
  const r = 20;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);

  for (let row = -1; row < 10; row++) {
    for (let col = -1; col < 10; col++) {
      const cx = col * dx + 12;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5) + 10;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const px = cx + (r - 3) * Math.cos(ang);
        const py = cy + (r - 3) * Math.sin(ang);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function createGlowPoolTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.32, 'rgba(255,255,255,0.46)');
  grad.addColorStop(0.68, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Clean single-accent colours & symmetric octagon slot assignments
interface HeroSpec {
  id: IssueId;
  accentHex: number;
  wallHex: string;
  winHex: string;
  slotAngle: number; // angle around octagonal ring (radians)
  labelHeight: number;
}

const RING_RADIUS = 23.5;

// Front-left/right carry low/stepped icons so all 8 silhouettes stay unobscured from camera (0, 35, 48)
const HERO_SPECS: Record<IssueId, HeroSpec> = {
  elderly: {
    id: 'elderly',
    accentHex: 0xffa463, // Soft peach/orange
    wallHex: '#2f2019',
    winHex: '#ffa463',
    slotAngle: Math.PI * 0.625, // front-left
    labelHeight: 6.2,
  },
  education: {
    id: 'education',
    accentHex: 0xffc83d, // Warm gold (flagship)
    wallHex: '#2c2414',
    winHex: '#ffc83d',
    slotAngle: Math.PI * 0.375, // front-right
    labelHeight: 13.8,
  },
  mental: {
    id: 'mental',
    accentHex: 0xa97bff, // Violet
    wallHex: '#221a35',
    winHex: '#a97bff',
    slotAngle: Math.PI * 0.875, // mid-left
    labelHeight: 9.0,
  },
  digital: {
    id: 'digital',
    accentHex: 0x38f6ff, // Cyan (playable)
    wallHex: '#132732',
    winHex: '#38f6ff',
    slotAngle: Math.PI * 0.125, // mid-right
    labelHeight: 15.2,
  },
  poverty: {
    id: 'poverty',
    accentHex: 0x45ff98, // Green
    wallHex: '#162920',
    winHex: '#45ff98',
    slotAngle: -Math.PI * 0.875, // back-mid-left
    labelHeight: 11.4,
  },
  accessibility: {
    id: 'accessibility',
    accentHex: 0xbde8ff, // Blue-white
    wallHex: '#1c2836',
    winHex: '#d2f1ff',
    slotAngle: -Math.PI * 0.125, // back-mid-right
    labelHeight: 13.4,
  },
  women: {
    id: 'women',
    accentHex: 0xff4fd8, // Magenta
    wallHex: '#2d152a',
    winHex: '#ff4fd8',
    slotAngle: -Math.PI * 0.625, // back-left
    labelHeight: 15.2,
  },
  cybercrime: {
    id: 'cybercrime',
    accentHex: 0xff5a36, // Red-orange
    wallHex: '#2d1714',
    winHex: '#ff5a36',
    slotAngle: -Math.PI * 0.375, // back-right
    labelHeight: 12.8,
  },
};

export function mountCityScene(
  container: HTMLElement,
  initial: {
    isDay: boolean;
    transit: boolean;
    reducedMotion: boolean;
    qualityMode: QualityMode;
    socialDnaOpen?: boolean;
  },
  callbacks: CitySceneCallbacks,
): CitySceneHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = false; // Strictly disabled

  let qualityMode: QualityMode = initial.qualityMode;
  let autoDroppedLow = isSoftwareGl;
  let effectiveLow = qualityMode === 'low' || (qualityMode === 'auto' && autoDroppedLow);
  const getTargetRatio = () =>
    isSoftwareGl || effectiveLow ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

  renderer.setPixelRatio(getTargetRatio());
  renderer.setSize(
    container.clientWidth || window.innerWidth,
    container.clientHeight || window.innerHeight,
  );
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const nightBg = new THREE.Color(0x111f30);
  const dayBg = new THREE.Color(0x88b4dc);
  const nightFogColor = new THREE.Color(0x16283c);
  const dayFogColor = new THREE.Color(0x98bfe2);

  scene.background = (initial.isDay ? dayBg : nightBg).clone();
  const fog = new THREE.FogExp2(
    initial.isDay ? dayFogColor.getHex() : nightFogColor.getHex(),
    initial.isDay ? 0.0046 : 0.0062,
  );
  scene.fog = fog;

  // Elevated ~37 degree camera framing all 8 buildings & central Social DNA plaza
  const camera = new THREE.PerspectiveCamera(
    44,
    (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight),
    0.5,
    360,
  );
  const defaultCamPos = new THREE.Vector3(0, 35, 47);
  const defaultTarget = new THREE.Vector3(0, 2.2, 0);
  camera.position.copy(defaultCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(defaultTarget);
  controls.enableDamping = !isSoftwareGl && !initial.reducedMotion;
  controls.dampingFactor = 0.06;
  controls.minPolarAngle = 0.36;
  controls.maxPolarAngle = 1.22;
  controls.minDistance = 24;
  controls.maxDistance = 98;
  controls.panSpeed = 0.65;

  // Dusk-blue sky dome
  const skyUniforms = {
    uTop: { value: new THREE.Color(initial.isDay ? 0x457cb5 : 0x0b1526) },
    uHorizon: { value: new THREE.Color(initial.isDay ? 0xb7d7f0 : 0x243b55) },
  };
  const skyGeo = new THREE.SphereGeometry(200, 24, 14);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vLocal;
      void main() {
        vLocal = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      varying vec3 vLocal;
      void main() {
        float h = clamp(vLocal.y * 1.45 + 0.08, 0.0, 1.0);
        vec3 col = mix(uHorizon, uTop, pow(h, 0.72));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Lighting
  const hemiLight = new THREE.HemisphereLight(
    initial.isDay ? 0xe4f3ff : 0x6286b8,
    initial.isDay ? 0x3b4d3c : 0x122222,
    initial.isDay ? 1.15 : 0.85,
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(
    initial.isDay ? 0xfff6e3 : 0x99c4ff,
    initial.isDay ? 1.25 : 0.9,
  );
  keyLight.position.set(36, 58, 34);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7c66ff, initial.isDay ? 0.16 : 0.35);
  rimLight.position.set(-40, 28, -36);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const createdTextures: THREE.Texture[] = [];
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    createdTextures.push(t);
    return t;
  };

  // Dark teal-olive ground with faint grid
  const groundGridTex = trackTex(createGroundGridTexture(maxAniso));
  const groundMat = new THREE.MeshStandardMaterial({
    color: initial.isDay ? 0x426158 : 0x203a38,
    map: groundGridTex,
    roughness: 0.94,
    metalness: 0.04,
  });
  const groundMesh = new THREE.Mesh(new THREE.CircleGeometry(145, 48), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  scene.add(groundMesh);

  // Smooth low-poly mountain ring + tiny pines around horizon
  const rand = seededRandom(40219);
  const mountainGeo = new THREE.ConeGeometry(1, 1, 7);
  const mPos = mountainGeo.attributes.position;
  const mColors = new Float32Array(mPos.count * 3);
  const peakCol = new THREE.Color(0x6d8494);
  const slopeCol = new THREE.Color(0x273832);
  for (let i = 0; i < mPos.count; i++) {
    const col = mPos.getY(i) > 0.24 ? peakCol : slopeCol;
    mColors[i * 3] = col.r;
    mColors[i * 3 + 1] = col.g;
    mColors[i * 3 + 2] = col.b;
  }
  mountainGeo.setAttribute('color', new THREE.BufferAttribute(mColors, 3));
  const mountainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.92,
    metalness: 0.02,
  });
  const mountainCount = 24;
  const mountainInst = new THREE.InstancedMesh(mountainGeo, mountainMat, mountainCount);
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  for (let i = 0; i < mountainCount; i++) {
    const angle = (i / mountainCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const dist = 68 + rand() * 18;
    const scaleXZ = 16 + rand() * 10;
    const scaleY = 10 + rand() * 9;
    dummy.position.set(Math.cos(angle) * dist, scaleY * 0.42, Math.sin(angle) * dist);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ * 0.85);
    dummy.updateMatrix();
    mountainInst.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(i % 2 === 0 ? 0x8ea098 : 0x7e8a80);
    mountainInst.setColorAt(i, tmpColor);
  }
  mountainInst.instanceMatrix.needsUpdate = true;
  if (mountainInst.instanceColor) mountainInst.instanceColor.needsUpdate = true;
  scene.add(mountainInst);

  // Tiny pines along outer foothills
  const pineCount = 72;
  const pineGeo = new THREE.ConeGeometry(0.55, 1.9, 6);
  pineGeo.translate(0, 0.95, 0);
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x264836,
    flatShading: true,
    roughness: 0.9,
  });
  const pineInst = new THREE.InstancedMesh(pineGeo, pineMat, pineCount);
  for (let i = 0; i < pineCount; i++) {
    const angle = (i / pineCount) * Math.PI * 2 + (rand() - 0.5) * 0.15;
    const dist = 48 + rand() * 12;
    const s = 0.8 + rand() * 0.7;
    dummy.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineInst.setMatrixAt(i, dummy.matrix);
  }
  pineInst.instanceMatrix.needsUpdate = true;
  scene.add(pineInst);

  // Low, dim, desaturated filler blocks outside the ring (max 50, instanced, no bright windows)
  const FILLER_COUNT = 46;
  const fillerGeo = new THREE.BoxGeometry(1, 1, 1);
  fillerGeo.translate(0, 0.5, 0);
  const fillerMat = new THREE.MeshStandardMaterial({
    color: initial.isDay ? 0x5c6d78 : 0x24313d,
    roughness: 0.92,
    metalness: 0.08,
  });
  const fillerInst = new THREE.InstancedMesh(fillerGeo, fillerMat, FILLER_COUNT);
  for (let i = 0; i < FILLER_COUNT; i++) {
    const angle = (i / FILLER_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const dist = 34.5 + rand() * 11;
    const w = 1.6 + rand() * 2.0;
    const d = 1.6 + rand() * 2.0;
    const h = 1.4 + rand() * 2.4; // Hero buildings are 2-4x taller or larger
    dummy.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
    dummy.rotation.set(0, -angle, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    fillerInst.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(i % 3 === 0 ? 0x6f7f8c : i % 3 === 1 ? 0x5f727d : 0x7b8994);
    fillerInst.setColorAt(i, tmpColor);
  }
  fillerInst.instanceMatrix.needsUpdate = true;
  if (fillerInst.instanceColor) fillerInst.instanceColor.needsUpdate = true;
  scene.add(fillerInst);

  // Octagonal Central Plaza
  const plazaMat = new THREE.MeshStandardMaterial({
    color: initial.isDay ? 0x455360 : 0x162230,
    roughness: 0.85,
    metalness: 0.12,
  });
  const plazaGeo = new THREE.CylinderGeometry(7.2, 7.6, 0.24, 8);
  const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
  plazaMesh.rotation.y = Math.PI / 8;
  plazaMesh.position.y = 0.08;
  scene.add(plazaMesh);

  const plazaTrimMat = new THREE.MeshBasicMaterial({
    color: 0x3cf4ff,
    transparent: true,
    opacity: 0.55,
  });
  const plazaRim = new THREE.Mesh(new THREE.RingGeometry(7.05, 7.32, 8), plazaTrimMat);
  plazaRim.rotation.x = -Math.PI / 2;
  plazaRim.rotation.z = Math.PI / 8;
  plazaRim.position.y = 0.21;
  scene.add(plazaRim);

  // Ring Road (radius 14.5) + 8 Straight Spokes from plaza edge (7.2) to each hero building (20.5)
  const ROAD_RADIUS = 14.5;
  const roadMat = new THREE.MeshStandardMaterial({
    color: initial.isDay ? 0x353f4b : 0x101824,
    roughness: 0.88,
    metalness: 0.1,
  });
  const ringRoadMesh = new THREE.Mesh(new THREE.RingGeometry(ROAD_RADIUS - 1.35, ROAD_RADIUS + 1.35, 64), roadMat);
  ringRoadMesh.rotation.x = -Math.PI / 2;
  ringRoadMesh.position.y = 0.02;
  scene.add(ringRoadMesh);

  // Transit glowing lanes on ring road
  const transitRingMat = new THREE.MeshBasicMaterial({
    color: 0x38f6ff,
    transparent: true,
    opacity: initial.transit ? 0.85 : 0.18,
  });
  const transitRingOuter = new THREE.Mesh(
    new THREE.RingGeometry(ROAD_RADIUS + 1.18, ROAD_RADIUS + 1.32, 64),
    transitRingMat,
  );
  transitRingOuter.rotation.x = -Math.PI / 2;
  transitRingOuter.position.y = 0.035;
  const transitRingInner = new THREE.Mesh(
    new THREE.RingGeometry(ROAD_RADIUS - 1.32, ROAD_RADIUS - 1.18, 64),
    transitRingMat,
  );
  transitRingInner.rotation.x = -Math.PI / 2;
  transitRingInner.position.y = 0.035;
  scene.add(transitRingOuter, transitRingInner);

  const spokeGeo = new THREE.PlaneGeometry(1.8, RING_RADIUS - 9.0);
  spokeGeo.rotateX(-Math.PI / 2);

  // Neat rows of round low-poly trees along the roads & small lit lamp posts
  const treeCoords: Array<{ x: number; z: number; scale: number }> = [];
  const lampCoords: Array<{ x: number; z: number }> = [];

  for (let i = 0; i < 8; i++) {
    const ang = i * (Math.PI / 4) + Math.PI / 8;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    // Spoke road
    const spoke = new THREE.Mesh(spokeGeo, roadMat);
    const midR = (7.2 + RING_RADIUS - 2.4) * 0.5;
    spoke.position.set(cos * midR, 0.015, sin * midR);
    spoke.rotation.y = -ang + Math.PI / 2;
    scene.add(spoke);

    // 2 trees flanking each outer spoke & 2 on outer ring midpoints
    const perpX = -sin;
    const perpZ = cos;
    treeCoords.push(
      { x: cos * 18.2 + perpX * 2.1, z: sin * 18.2 + perpZ * 2.1, scale: 0.95 },
      { x: cos * 18.2 - perpX * 2.1, z: sin * 18.2 - perpZ * 2.1, scale: 0.95 },
    );

    const midAng = ang + Math.PI / 8;
    treeCoords.push(
      { x: Math.cos(midAng) * 17.6, z: Math.sin(midAng) * 17.6, scale: 1.05 },
      { x: Math.cos(midAng) * 11.4, z: Math.sin(midAng) * 11.4, scale: 0.85 },
    );

    // Small lit lamp posts flanking plaza & ring road
    lampCoords.push(
      { x: cos * 9.5 + perpX * 1.4, z: sin * 9.5 + perpZ * 1.4 },
      { x: cos * 17.2 - perpX * 1.45, z: sin * 17.2 - perpZ * 1.45 },
    );
  }

  // Instanced neat trees
  const trunkGeo = new THREE.CylinderGeometry(0.09, 0.13, 0.75, 6);
  trunkGeo.translate(0, 0.375, 0);
  const canopyGeo = new THREE.IcosahedronGeometry(0.55, 1);
  canopyGeo.translate(0, 1.05, 0);
  const trunkInst = new THREE.InstancedMesh(
    trunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.92 }),
    treeCoords.length,
  );
  const canopyInst = new THREE.InstancedMesh(
    canopyGeo,
    new THREE.MeshStandardMaterial({ color: 0x388549, flatShading: true, roughness: 0.85 }),
    treeCoords.length,
  );
  treeCoords.forEach((t, idx) => {
    dummy.position.set(t.x, 0, t.z);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    canopyInst.setMatrixAt(idx, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  scene.add(trunkInst, canopyInst);

  // Instanced lit lamp posts
  const poleGeo = new THREE.CylinderGeometry(0.04, 0.06, 1.65, 6);
  poleGeo.translate(0, 0.825, 0);
  const bulbGeo = new THREE.SphereGeometry(0.14, 8, 6);
  bulbGeo.translate(0, 1.7, 0);
  const poleInst = new THREE.InstancedMesh(
    poleGeo,
    new THREE.MeshStandardMaterial({ color: 0x455568, roughness: 0.5 }),
    lampCoords.length,
  );
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffebb5 });
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCoords.length);
  lampCoords.forEach((l, idx) => {
    dummy.position.set(l.x, 0, l.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);
    bulbInst.setMatrixAt(idx, dummy.matrix);
  });
  poleInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  scene.add(poleInst, bulbInst);

  // =========================================================================
  // CENTRAL LANDMARK: Glowing Glass Speech-Bubble + Rotating Double Helix
  // =========================================================================
  const helixLandmark = new THREE.Group();
  helixLandmark.position.set(0, 0.25, 0);

  // Pedestal
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x261a44,
    roughness: 0.45,
    metalness: 0.35,
  });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 0.8, 8), pedestalMat);
  pedestal.position.y = 0.4;
  helixLandmark.add(pedestal);

  // Glowing glass speech-bubble shell (squashed translucent sphere + tail cone + neon rim)
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0x995eff,
    emissive: 0x4d1888,
    emissiveIntensity: 0.72,
    transparent: true,
    opacity: 0.26,
    roughness: 0.14,
    metalness: 0.25,
    depthWrite: false,
  });
  const bubbleSphere = new THREE.Mesh(new THREE.SphereGeometry(3.45, 24, 18), bubbleMat);
  bubbleSphere.position.y = 4.45;
  bubbleSphere.scale.set(1.12, 0.92, 0.92);
  helixLandmark.add(bubbleSphere);

  const bubbleRimMat = new THREE.MeshBasicMaterial({
    color: 0xd088ff,
    transparent: true,
    opacity: 0.65,
  });
  const bubbleRim = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.08, 8, 36), bubbleRimMat);
  bubbleRim.position.y = 4.45;
  helixLandmark.add(bubbleRim);

  // Speech bubble tail pointer
  const tailGeo = new THREE.ConeGeometry(0.65, 1.35, 4);
  tailGeo.rotateZ(Math.PI * 0.78);
  const bubbleTail = new THREE.Mesh(tailGeo, bubbleMat);
  bubbleTail.position.set(-2.15, 1.45, 0.5);
  helixLandmark.add(bubbleTail);

  // Double Helix inside the glass speech bubble
  const helixSpinGroup = new THREE.Group();
  helixSpinGroup.position.y = 4.45;
  const strandAMat = new THREE.MeshBasicMaterial({ color: 0x38f6ff });
  const strandBMat = new THREE.MeshBasicMaterial({ color: 0xff4fd8 });
  const rungMat = new THREE.MeshBasicMaterial({ color: 0xe9d8ff, transparent: true, opacity: 0.75 });
  const nodeGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const rungGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.75, 6);
  rungGeo.rotateZ(Math.PI / 2);

  const HELIX_STEPS = 12;
  for (let i = 0; i < HELIX_STEPS; i++) {
    const t = i / (HELIX_STEPS - 1) - 0.5;
    const y = t * 4.1;
    const ang = t * Math.PI * 2.5;
    const rx = Math.cos(ang) * 0.92;
    const rz = Math.sin(ang) * 0.92;

    const nA = new THREE.Mesh(nodeGeo, strandAMat);
    nA.position.set(rx, y, rz);
    const nB = new THREE.Mesh(nodeGeo, strandBMat);
    nB.position.set(-rx, y, -rz);
    helixSpinGroup.add(nA, nB);

    if (i % 2 === 0) {
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.set(0, y, 0);
      rung.rotation.y = -ang;
      helixSpinGroup.add(rung);
    }
  }
  helixLandmark.add(helixSpinGroup);

  // Invisible raycast proxy for central Social DNA landmark (layer 1)
  const helixHit = new THREE.Mesh(
    new THREE.SphereGeometry(4.1, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  helixHit.position.y = 4.45;
  helixHit.layers.set(1);
  helixHit.userData.isHelix = true;
  helixLandmark.add(helixHit);
  scene.add(helixLandmark);

  // =========================================================================
  // 8 HERO BUILDINGS (distinct silhouettes, single accent colour each)
  // =========================================================================
  const glowTex = trackTex(createGlowPoolTexture());
  const glowPlaneGeo = new THREE.PlaneGeometry(1, 1);
  glowPlaneGeo.rotateX(-Math.PI / 2);

  interface HeroRuntime {
    id: IssueId;
    playable: boolean;
    group: THREE.Group;
    pos: THREE.Vector3;
    labelHeight: number;
    accentHex: number;
    glowPool: THREE.Mesh;
    glowPoolMat: THREE.MeshBasicMaterial;
    baseRingMat?: THREE.MeshBasicMaterial;
    baseRingMesh?: THREE.Mesh;
    windowMats: THREE.MeshStandardMaterial[];
    emissiveMats: Array<{ mat: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial; base: number }>;
    // Custom animated parts
    signalRings?: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }>;
    lighthouseBeam?: THREE.Group;
    mindDomeMat?: THREE.MeshStandardMaterial;
  }

  const heroMap = new Map<IssueId, HeroRuntime>();
  const raycastTargets: THREE.Mesh[] = [helixHit];
  const heroHitMat = new THREE.MeshBasicMaterial({ visible: false });

  for (const district of DISTRICTS) {
    const spec = HERO_SPECS[district.id];
    const cos = Math.cos(spec.slotAngle);
    const sin = Math.sin(spec.slotAngle);
    const bx = cos * RING_RADIUS;
    const bz = sin * RING_RADIUS;

    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    // Orient front face toward the central plaza
    bGroup.rotation.y = Math.atan2(-bx, -bz);

    const windowMats: THREE.MeshStandardMaterial[] = [];
    const emissiveMats: Array<{ mat: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial; base: number }> = [];

    const baseEmissive = district.playable ? 0.92 : 0.62; // Opening soon slightly dimmer
    const accentColor = new THREE.Color(spec.accentHex);

    const makeWinMat = (cols: number, rows: number, repX = 1, repY = 1) => {
      const tex = trackTex(createRegularWindowTexture(spec.wallHex, spec.winHex, cols, rows, maxAniso));
      tex.repeat.set(repX, repY);
      const m = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: accentColor,
        emissiveMap: tex,
        emissiveIntensity: initial.isDay ? 0.08 : baseEmissive,
        roughness: 0.45,
        metalness: 0.18,
      });
      windowMats.push(m);
      return m;
    };

    const makeEdgeMat = (baseOp = 0.9) => {
      const m = new THREE.MeshBasicMaterial({
        color: spec.accentHex,
        transparent: true,
        opacity: district.playable ? baseOp : baseOp * 0.72,
      });
      emissiveMats.push({ mat: m, base: district.playable ? baseOp : baseOp * 0.72 });
      return m;
    };

    const trimMat = new THREE.MeshStandardMaterial({
      color: spec.wallHex,
      roughness: 0.65,
      metalness: 0.25,
    });
    const greeneryMat = new THREE.MeshStandardMaterial({ color: 0x358c4b, roughness: 0.88 });

    // Thin glowing path of light on the spoke road marking building entrance
    const pathMat = new THREE.MeshBasicMaterial({
      color: spec.accentHex,
      transparent: true,
      opacity: district.playable ? 0.72 : 0.45,
    });
    emissiveMats.push({ mat: pathMat, base: district.playable ? 0.72 : 0.45 });
    const pathStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 12.2), pathMat);
    pathStrip.rotation.x = -Math.PI / 2;
    pathStrip.position.set(0, 0.035, 9.6);
    bGroup.add(pathStrip);

    // Soft circular ground light pool in accent colour
    const glowPoolMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: spec.accentHex,
      transparent: true,
      opacity: initial.isDay ? 0.1 : district.playable ? 0.68 : 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowPool = new THREE.Mesh(glowPlaneGeo, glowPoolMat);
    glowPool.position.set(0, 0.04, 0);
    glowPool.scale.setScalar(9.6);
    bGroup.add(glowPool);

    // Playable buildings get a gently pulsing accent ring at the base
    let baseRingMesh: THREE.Mesh | undefined;
    let baseRingMat: THREE.MeshBasicMaterial | undefined;
    if (district.playable) {
      baseRingMat = new THREE.MeshBasicMaterial({
        color: spec.accentHex,
        transparent: true,
        opacity: 0.85,
      });
      baseRingMesh = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.85, 32), baseRingMat);
      baseRingMesh.rotation.x = -Math.PI / 2;
      baseRingMesh.position.y = 0.06;
      bGroup.add(baseRingMesh);
    }

    const heroRuntime: HeroRuntime = {
      id: district.id,
      playable: district.playable,
      group: bGroup,
      pos: new THREE.Vector3(bx, 0, bz),
      labelHeight: spec.labelHeight,
      accentHex: spec.accentHex,
      glowPool,
      glowPoolMat,
      baseRingMesh,
      baseRingMat,
      windowMats,
      emissiveMats,
    };

    // --- Distinct 8 Silhouettes ---
    if (district.id === 'education') {
      // 1. "The School Tower" (warm gold): stepped tower topped by an open-book shape
      const mBase = makeWinMat(6, 5, 1, 1);
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.8, 4.6), mBase);
      t1.position.y = 1.9;
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.6, 3.6), makeWinMat(5, 4));
      t2.position.y = 5.6;
      const t3 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), makeWinMat(4, 4));
      t3.position.y = 9.0;
      bGroup.add(t1, t2, t3);

      // Rooftop greenery terrace
      const garden = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 4.3), greeneryMat);
      garden.position.y = 3.85;
      bGroup.add(garden);

      // Gold vertical edge ribs
      const edgeMat = makeEdgeMat(0.95);
      for (const sx of [-1.42, 1.42]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 10.6, 0.14), edgeMat);
        rib.position.set(sx, 5.3, 1.42);
        bGroup.add(rib);
      }

      // Open-book crown (two angled slabs)
      const bookMat = makeEdgeMat(0.96);
      const pageLeft = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 2.1), bookMat);
      pageLeft.position.set(-0.78, 11.4, 0);
      pageLeft.rotation.z = 0.44;
      const pageRight = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 2.1), bookMat);
      pageRight.position.set(0.78, 11.4, 0);
      pageRight.rotation.z = -0.44;
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 2.2), trimMat);
      spine.position.set(0, 10.9, 0);
      bGroup.add(pageLeft, pageRight, spine);
    } else if (district.id === 'digital') {
      // 2. "The Signal Tower" (cyan): slim tall spire with antenna & 2 outward-pulsing rings
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 2.4, 8), makeWinMat(6, 3));
      base.position.y = 1.2;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.65, 8.8, 8), makeWinMat(4, 9));
      spire.position.y = 6.8;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.2, 6), makeEdgeMat(0.95));
      mast.position.y = 12.8;
      bGroup.add(base, spire, mast);

      const stripMat = makeEdgeMat(0.9);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 8.6, 0.12), stripMat);
        fin.position.set(Math.cos(a) * 1.28, 6.7, Math.sin(a) * 1.28);
        bGroup.add(fin);
      }

      // Two glowing rings pulsing outward
      heroRuntime.signalRings = [];
      for (let r = 0; r < 2; r++) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: spec.accentHex,
          transparent: true,
          opacity: 0.85,
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.08, 8, 28), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 12.2 + r * 1.1;
        bGroup.add(ring);
        heroRuntime.signalRings.push({ mesh: ring, mat: ringMat, phase: r * 0.5 });
      }
    } else if (district.id === 'elderly') {
      // 3. "The Courtyard House" (soft peach/orange): wide low warm-lit wings around courtyard + big tree + lamp
      const winM = makeWinMat(6, 2);
      const backWing = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.7, 1.8), winM);
      backWing.position.set(0, 1.35, -2.0);
      const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.5, 4.0), makeWinMat(4, 2));
      leftWing.position.set(-2.3, 1.25, 0.6);
      const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.5, 4.0), makeWinMat(4, 2));
      rightWing.position.set(2.3, 1.25, 0.6);
      bGroup.add(backWing, leftWing, rightWing);

      // Warm glowing roof trim strips
      const roofTrim = makeEdgeMat(0.9);
      const trimB = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 1.95), roofTrim);
      trimB.position.set(0, 2.78, -2.0);
      const trimL = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.16, 4.15), roofTrim);
      trimL.position.set(-2.3, 2.58, 0.6);
      const trimR = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.16, 4.15), roofTrim);
      trimR.position.set(2.3, 2.58, 0.6);
      bGroup.add(trimB, trimL, trimR);

      // Big courtyard tree + courtyard lantern lamp
      const cTrunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.25, 1.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x593d2c, roughness: 0.9 }),
      );
      cTrunk.position.set(-0.35, 0.7, 0.35);
      const cCanopy = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 1),
        new THREE.MeshStandardMaterial({ color: 0x4ca358, flatShading: true, roughness: 0.85 }),
      );
      cCanopy.position.set(-0.35, 2.15, 0.35);
      const cLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 6), trimMat);
      cLampPole.position.set(0.95, 1.0, 1.2);
      const cLampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), makeEdgeMat(0.95));
      cLampGlow.position.set(0.95, 2.1, 1.2);
      bGroup.add(cTrunk, cCanopy, cLampPole, cLampGlow);
    } else if (district.id === 'women') {
      // 4. "The Beacon" (magenta): lighthouse-style tower with rotating light beam
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 1.8, 12), trimMat);
      plinth.position.y = 0.9;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.95, 8.8, 12), makeWinMat(6, 7));
      shaft.position.y = 6.2;
      const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 0.45, 12), makeEdgeMat(0.85));
      gallery.position.y = 10.75;
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.4, 12), makeEdgeMat(0.95));
      lantern.position.y = 11.65;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.1, 12), trimMat);
      cap.position.y = 12.9;
      bGroup.add(plinth, shaft, gallery, lantern, cap);

      // Rotating beam on top
      const beamGroup = new THREE.Group();
      beamGroup.position.y = 11.7;
      const beamMat = new THREE.MeshBasicMaterial({
        color: spec.accentHex,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const coneGeo = new THREE.ConeGeometry(1.6, 7.5, 12, 1, true);
      coneGeo.translate(0, -3.75, 0);
      coneGeo.rotateZ(Math.PI / 2);
      const beamA = new THREE.Mesh(coneGeo, beamMat);
      const beamB = new THREE.Mesh(coneGeo, beamMat);
      beamB.rotation.y = Math.PI;
      beamGroup.add(beamA, beamB);
      bGroup.add(beamGroup);
      heroRuntime.lighthouseBeam = beamGroup;
    } else if (district.id === 'mental') {
      // 5. "The Mind Dome" (violet): rounded glass dome on a short drum with soft breathing glow
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 2.8, 18), makeWinMat(8, 3));
      drum.position.y = 1.4;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.14, 8, 32), makeEdgeMat(0.85));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.85;
      const domeMat = new THREE.MeshStandardMaterial({
        color: spec.accentHex,
        emissive: spec.accentHex,
        emissiveIntensity: initial.isDay ? 0.18 : 0.62,
        transparent: true,
        opacity: 0.72,
        roughness: 0.18,
        metalness: 0.3,
      });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.95, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
      dome.position.y = 2.8;
      // Inner glowing core
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10), makeEdgeMat(0.88));
      core.position.y = 3.8;
      // Garden skirt
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.0, 0.25, 18), greeneryMat);
      skirt.position.y = 0.125;
      bGroup.add(skirt, drum, rim, dome, core);
      heroRuntime.mindDomeMat = domeMat;
    } else if (district.id === 'poverty') {
      // 6. "The Granary" (green): cluster of 3 silos of different heights with small wheat crown
      const siloSpecs = [
        { x: -1.3, z: 0.4, r: 1.1, h: 6.2 },
        { x: 0.35, z: -0.9, r: 1.25, h: 8.4 },
        { x: 1.55, z: 0.65, r: 0.98, h: 5.0 },
      ];
      siloSpecs.forEach((s, idx) => {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, s.h, 12), makeWinMat(4, idx === 1 ? 6 : 4));
        body.position.set(s.x, s.h * 0.5, s.z);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(s.r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), trimMat);
        cap.position.set(s.x, s.h, s.z);
        const band = new THREE.Mesh(new THREE.TorusGeometry(s.r + 0.03, 0.07, 6, 20), makeEdgeMat(0.85));
        band.rotation.x = Math.PI / 2;
        band.position.set(s.x, s.h - 0.15, s.z);
        bGroup.add(body, cap, band);
      });
      // Wheat-shaped crown atop the tallest silo
      const wheatMat = makeEdgeMat(0.95);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), wheatMat);
      stalk.position.set(0.35, 9.6, -0.9);
      bGroup.add(stalk);
      for (let g = 0; g < 3; g++) {
        for (const side of [-1, 1]) {
          const grain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.18), wheatMat);
          grain.position.set(0.35 + side * 0.28, 9.2 + g * 0.52, -0.9);
          grain.rotation.z = side * -0.55;
          bGroup.add(grain);
        }
      }
      const planter = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 3.8), greeneryMat);
      planter.position.y = 0.11;
      bGroup.add(planter);
    } else if (district.id === 'accessibility') {
      // 7. "The Ramp Tower" (blue-white): cylindrical tower with spiral ramp wrapped around it
      const core = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 9.8, 16), makeWinMat(6, 7));
      core.position.y = 4.9;
      const topCrown = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.12, 8, 24), makeEdgeMat(0.92));
      topCrown.rotation.x = Math.PI / 2;
      topCrown.position.y = 9.9;
      bGroup.add(core, topCrown);

      // Spiral of boxes wrapping around the cylinder
      const rampMat = makeEdgeMat(0.82);
      const STEP_COUNT = 28;
      const stepGeo = new THREE.BoxGeometry(0.95, 0.2, 1.05);
      for (let s = 0; s < STEP_COUNT; s++) {
        const t = s / (STEP_COUNT - 1);
        const theta = t * Math.PI * 4.2;
        const r = 2.05;
        const step = new THREE.Mesh(stepGeo, s % 2 === 0 ? rampMat : trimMat);
        step.position.set(Math.cos(theta) * r, 0.5 + t * 8.6, Math.sin(theta) * r);
        step.rotation.y = -theta;
        step.rotation.x = -0.22;
        bGroup.add(step);
      }
    } else if (district.id === 'cybercrime') {
      // 8. "The Firewall" (red-orange): broad shield-shaped facade with hexagon pattern
      const hexTex = trackTex(createHexFacadeTexture(maxAniso));
      const hexMat = new THREE.MeshStandardMaterial({
        map: hexTex,
        emissive: accentColor,
        emissiveMap: hexTex,
        emissiveIntensity: initial.isDay ? 0.12 : baseEmissive,
        roughness: 0.4,
        metalness: 0.25,
      });
      windowMats.push(hexMat);

      const shieldCenter = new THREE.Mesh(new THREE.BoxGeometry(4.6, 8.6, 2.0), hexMat);
      shieldCenter.position.y = 4.3;
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.8, 1.6), hexMat);
      wingL.position.set(-2.6, 3.8, -0.35);
      wingL.rotation.y = 0.26;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.8, 1.6), hexMat);
      wingR.position.set(2.6, 3.8, -0.35);
      wingR.rotation.y = -0.26;
      const crest = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.0, 4), makeEdgeMat(0.9));
      crest.rotation.y = Math.PI / 4;
      crest.position.y = 9.6;
      const frontHex = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.22, 6), makeEdgeMat(0.88));
      frontHex.rotation.x = Math.PI / 2;
      frontHex.position.set(0, 5.2, 1.1);
      bGroup.add(shieldCenter, wingL, wingR, crest, frontHex);
    }

    // Raycast proxy cylinder covering the hero building (layer 1)
    const hitProxy = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, spec.labelHeight + 1.5, 8), heroHitMat);
    hitProxy.position.y = (spec.labelHeight + 1.5) * 0.5;
    hitProxy.layers.set(1);
    hitProxy.userData.districtId = district.id;
    bGroup.add(hitProxy);
    raycastTargets.push(hitProxy);

    heroMap.set(district.id, heroRuntime);
    scene.add(bGroup);
  }

  // =========================================================================
  // SOCIAL DNA ARCS (thin glowing arcs connecting related hero buildings)
  // =========================================================================
  const dnaArcGroup = new THREE.Group();
  interface DnaArcItem {
    line: THREE.Line;
    mat: THREE.LineBasicMaterial;
    a: IssueId;
    b: IssueId;
  }
  const dnaArcs: DnaArcItem[] = [];
  for (const conn of DNA_CONNECTIONS) {
    const hA = heroMap.get(conn.a);
    const hB = heroMap.get(conn.b);
    if (!hA || !hB) continue;

    const p0 = new THREE.Vector3(hA.pos.x, 4.2, hA.pos.z);
    const p2 = new THREE.Vector3(hB.pos.x, 4.2, hB.pos.z);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y = conn.strength === 'strong' ? 13.5 : conn.strength === 'medium' ? 11.0 : 9.0;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const pts = curve.getPoints(24);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const arcMat = new THREE.LineBasicMaterial({
      color: conn.strength === 'strong' ? 0xff62d8 : 0x38f6ff,
      transparent: true,
      opacity: 0,
    });
    const line = new THREE.Line(arcGeo, arcMat);
    dnaArcGroup.add(line);
    dnaArcs.push({ line, mat: arcMat, a: conn.a, b: conn.b });
  }
  dnaArcGroup.visible = Boolean(initial.socialDnaOpen);
  scene.add(dnaArcGroup);

  // =========================================================================
  // CARS ON RING ROAD (at most 12 gliding along the octagonal/ring road)
  // =========================================================================
  const MAX_CARS = 12;
  const carGeo = new THREE.BoxGeometry(0.45, 0.24, 0.85);
  carGeo.translate(0, 0.16, 0);
  const carMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42 });
  const carInst = new THREE.InstancedMesh(carGeo, carMat, MAX_CARS);
  carInst.frustumCulled = false;

  const headGeo = new THREE.BoxGeometry(0.32, 0.1, 0.12);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
  const headInst = new THREE.InstancedMesh(headGeo, headMat, MAX_CARS);
  headInst.frustumCulled = false;

  interface RingCar {
    angle: number;
    laneRadius: number;
    dir: 1 | -1;
    angularSpeed: number;
  }
  const cars: RingCar[] = [];
  const carPalette = [0x38f6ff, 0xff4fd8, 0xffc83d, 0x45ff98, 0xd8e8ff];
  for (let i = 0; i < MAX_CARS; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    cars.push({
      angle: (i / MAX_CARS) * Math.PI * 2,
      laneRadius: ROAD_RADIUS + (dir > 0 ? 0.55 : -0.55),
      dir,
      angularSpeed: 0.22 + (i % 3) * 0.05,
    });
    carInst.setColorAt(i, tmpColor.setHex(carPalette[i % carPalette.length]));
  }
  if (carInst.instanceColor) carInst.instanceColor.needsUpdate = true;
  scene.add(carInst, headInst);

  // Runtime state
  let isDay = initial.isDay;
  let transitOn = initial.transit;
  let paused = false;
  let reducedMotion = initial.reducedMotion;
  let socialDnaOpen = Boolean(initial.socialDnaOpen);
  let hoveredDistrict: IssueId | null = null;
  let hoveredHelix = false;
  let dnaArcBlend = socialDnaOpen ? 1 : 0;
  let idleOrbitEnabled = !initial.reducedMotion;
  let activeFly: { camPos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointerNdc = new THREE.Vector2();
  const _projVec = new THREE.Vector3();
  let pointerDownPos = { x: 0, y: 0 };
  let needsStaticRender = true;
  let lastLabelProjectKey = '';

  const applyEffectiveQuality = () => {
    const nextLow = qualityMode === 'low' || (qualityMode === 'auto' && autoDroppedLow);
    if (nextLow !== effectiveLow) {
      effectiveLow = nextLow;
      callbacks.onQualityChange(effectiveLow ? 'low' : 'high');
    }
    renderer.setPixelRatio(getTargetRatio());
    needsStaticRender = true;
  };

  const syncCars = (dt: number) => {
    const speedMul = transitOn ? 1.75 : 1.0;
    carInst.count = MAX_CARS;
    headInst.count = MAX_CARS;
    for (let i = 0; i < MAX_CARS; i++) {
      const c = cars[i];
      if (dt > 0) {
        c.angle += c.dir * c.angularSpeed * speedMul * dt;
      }
      const x = Math.cos(c.angle) * c.laneRadius;
      const z = Math.sin(c.angle) * c.laneRadius;
      const heading = -c.angle + (c.dir > 0 ? 0 : Math.PI);

      dummy.position.set(x, 0.03, z);
      dummy.rotation.set(0, heading, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      carInst.setMatrixAt(i, dummy.matrix);

      const hx = x + Math.sin(heading) * 0.44;
      const hz = z + Math.cos(heading) * 0.44;
      dummy.position.set(hx, 0.14, hz);
      dummy.updateMatrix();
      headInst.setMatrixAt(i, dummy.matrix);
    }
    carInst.instanceMatrix.needsUpdate = true;
    headInst.instanceMatrix.needsUpdate = true;
  };

  syncCars(0);

  const projectDistrictLabels = (force = false) => {
    const w = renderer.domElement.clientWidth || window.innerWidth;
    const h = renderer.domElement.clientHeight || window.innerHeight;
    const key = `${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)},${controls.target.x.toFixed(2)},${controls.target.z.toFixed(2)},${w}x${h}`;
    if (!force && key === lastLabelProjectKey) return;
    lastLabelProjectKey = key;

    const out = {} as Record<IssueId, { x: number; y: number; visible: boolean }>;
    for (const d of DISTRICTS) {
      const hInfo = heroMap.get(d.id);
      if (!hInfo) continue;
      _projVec.set(hInfo.pos.x, hInfo.labelHeight, hInfo.pos.z).project(camera);
      const visible = _projVec.z >= -1 && _projVec.z <= 1;
      out[d.id] = {
        x: ((_projVec.x + 1) * 0.5) * w,
        y: ((-_projVec.y + 1) * 0.5) * h,
        visible,
      };
    }
    callbacks.onProjectLabels(out);
  };

  // Input handlers — slow idle auto-orbit stops permanently once user interacts
  const onUserControlStart = () => {
    activeFly = null;
    idleOrbitEnabled = false;
  };
  controls.addEventListener('start', onUserControlStart);
  controls.addEventListener('change', () => {
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -26, 26);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -26, 26);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 10);
    needsStaticRender = true;
  });

  const onPointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    idleOrbitEnabled = false;
  };

  let lastHoverCheck = 0;
  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 50) return;
    lastHoverCheck = now;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);

    let nextDistrict: IssueId | null = null;
    let nextHelix = false;
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.isHelix) nextHelix = true;
      else if (data.districtId) nextDistrict = data.districtId as IssueId;
    }

    if (nextHelix !== hoveredHelix) {
      hoveredHelix = nextHelix;
      needsStaticRender = true;
    }
    if (nextDistrict !== hoveredDistrict) {
      hoveredDistrict = nextDistrict;
      callbacks.onHoverDistrict(nextDistrict);
      needsStaticRender = true;
    }
    renderer.domElement.style.cursor = nextDistrict || nextHelix ? 'pointer' : 'grab';
  };

  const onPointerUp = (e: PointerEvent) => {
    const distMoved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (distMoved > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.isHelix) {
        callbacks.onOpenSocialDna();
      } else if (data.districtId) {
        callbacks.onSelectDistrict(data.districtId as IssueId);
      }
    }
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onWebglLost(true);
  };
  const onContextRestored = () => {
    callbacks.onWebglLost(false);
    needsStaticRender = true;
  };
  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetRatio());
    renderer.setSize(w, h);
    needsStaticRender = true;
    projectDistrictLabels(true);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  window.addEventListener('resize', onResize);

  // Frame loop with 30fps motion cap + on-demand static rendering when paused or reduced-motion
  let frameId = 0;
  let disposed = false;
  let lastNow = performance.now();
  let animAccum = 0;
  let elapsedAnim = 0;
  let slowFrames = 0;

  const updateVisualEffects = (timeSec: number, stepDt: number) => {
    // Rotate double helix inside central speech bubble
    helixSpinGroup.rotation.y = timeSec * 0.42;

    // Fade Social DNA connection arcs smoothly in/out
    const targetArc = socialDnaOpen || hoveredHelix ? 1 : 0;
    if (reducedMotion) {
      dnaArcBlend = targetArc;
    } else if (Math.abs(dnaArcBlend - targetArc) > 0.01) {
      dnaArcBlend = THREE.MathUtils.damp(dnaArcBlend, targetArc, 7.0, stepDt || 0.033);
    } else {
      dnaArcBlend = targetArc;
    }
    dnaArcGroup.visible = dnaArcBlend > 0.02;
    if (dnaArcGroup.visible) {
      for (const arc of dnaArcs) {
        const highlight =
          hoveredDistrict && (arc.a === hoveredDistrict || arc.b === hoveredDistrict);
        arc.mat.opacity = dnaArcBlend * (highlight ? 0.95 : 0.65);
      }
    }

    // Update hero highlights, pulsing base rings, Signal rings, Beacon beam, Mind Dome glow
    for (const hero of heroMap.values()) {
      const isHovered = hoveredDistrict === hero.id;
      const basePoolOp = isDay ? 0.1 : hero.playable ? 0.68 : 0.4;
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.4);

      hero.glowPoolMat.opacity = isHovered
        ? Math.min(0.98, basePoolOp + 0.25 + pulse * 0.16)
        : basePoolOp;
      hero.glowPool.scale.setScalar(isHovered ? 10.8 + pulse * 1.1 : 9.6);

      const targetEmissive = isDay
        ? isHovered
          ? 0.35
          : 0.1
        : isHovered
          ? 1.38
          : hero.playable
            ? 0.95
            : 0.62;
      for (const wm of hero.windowMats) {
        wm.emissiveIntensity = targetEmissive;
      }

      if (hero.baseRingMat && hero.baseRingMesh) {
        const ringPulse = 0.5 + 0.5 * Math.sin(timeSec * 2.4);
        hero.baseRingMat.opacity = isHovered ? 0.98 : 0.45 + ringPulse * 0.4;
        const sc = isHovered ? 1.08 : 0.98 + ringPulse * 0.08;
        hero.baseRingMesh.scale.setScalar(sc);
      }

      if (hero.signalRings) {
        for (const sr of hero.signalRings) {
          const p = (timeSec * 0.45 + sr.phase) % 1;
          sr.mesh.scale.setScalar(0.65 + p * 1.65);
          sr.mat.opacity = (1 - p) * 0.88;
        }
      }

      if (hero.lighthouseBeam) {
        hero.lighthouseBeam.rotation.y = timeSec * 1.05;
      }

      if (hero.mindDomeMat) {
        const breath = 0.5 + 0.5 * Math.sin(timeSec * 1.8);
        hero.mindDomeMat.emissiveIntensity = (isDay ? 0.15 : 0.48) + breath * 0.4 + (isHovered ? 0.3 : 0);
      }
    }
  };

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick(now: number) {
    if (disposed) return;
    const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;

    let flew = false;
    if (activeFly) {
      if (reducedMotion) {
        camera.position.copy(activeFly.camPos);
        controls.target.copy(activeFly.target);
        activeFly = null;
        flew = true;
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, activeFly.camPos.x, 6.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, activeFly.camPos.y, 6.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, activeFly.camPos.z, 6.2, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, activeFly.target.x, 6.2, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, activeFly.target.y, 6.2, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, activeFly.target.z, 6.2, dt);
        flew = true;
        if (
          camera.position.distanceTo(activeFly.camPos) < 0.25 &&
          controls.target.distanceTo(activeFly.target) < 0.15
        ) {
          activeFly = null;
        }
      }
      needsStaticRender = true;
    }

    // Slow idle auto-orbit that stops on user input and is disabled for reduced motion
    if (idleOrbitEnabled && !paused && !reducedMotion && !activeFly && !document.hidden) {
      const angle = dt * 0.065;
      const dx = camera.position.x - controls.target.x;
      const dz = camera.position.z - controls.target.z;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      camera.position.x = controls.target.x + dx * cos - dz * sin;
      camera.position.z = controls.target.z + dx * sin + dz * cos;
      needsStaticRender = true;
    }

    const dampingChanged = controls.update();
    if (dampingChanged) needsStaticRender = true;

    let animatedStep = false;
    const canAnimateMotion = !paused && !document.hidden && !reducedMotion;
    if (canAnimateMotion) {
      animAccum += dt;
      if (animAccum >= 1 / 30) {
        const step = animAccum;
        animAccum = 0;
        elapsedAnim += step;
        syncCars(step);
        updateVisualEffects(elapsedAnim, step);
        animatedStep = true;
      }
    }

    if (needsStaticRender || animatedStep || flew) {
      if (!animatedStep) updateVisualEffects(elapsedAnim, 0);
      const t0 = performance.now();
      renderer.render(scene, camera);
      const drawMs = performance.now() - t0;
      needsStaticRender = false;
      projectDistrictLabels();

      if (qualityMode === 'auto' && !isSoftwareGl && !autoDroppedLow) {
        if (drawMs > 28) slowFrames++;
        else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 14) {
          autoDroppedLow = true;
          applyEffectiveQuality();
        }
      }
    }

    if (isSoftwareGl) {
      afterDraw(() => {
        if (!disposed) tick(performance.now());
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Initial render
  updateVisualEffects(0, 0);
  renderer.render(scene, camera);
  projectDistrictLabels(true);
  if (isSoftwareGl) {
    afterDraw(() => {
      if (!disposed) tick(performance.now());
    });
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return {
    setDayMode(nextDay: boolean) {
      isDay = nextDay;
      (scene.background as THREE.Color).copy(isDay ? dayBg : nightBg);
      fog.color.copy(isDay ? dayFogColor : nightFogColor);
      fog.density = isDay ? 0.0046 : 0.0062;
      skyUniforms.uTop.value.setHex(isDay ? 0x457cb5 : 0x0b1526);
      skyUniforms.uHorizon.value.setHex(isDay ? 0xb7d7f0 : 0x243b55);
      groundMat.color.setHex(isDay ? 0x426158 : 0x203a38);
      plazaMat.color.setHex(isDay ? 0x455360 : 0x162230);
      roadMat.color.setHex(isDay ? 0x353f4b : 0x101824);
      fillerMat.color.setHex(isDay ? 0x5c6d78 : 0x24313d);
      hemiLight.color.setHex(isDay ? 0xe4f3ff : 0x6286b8);
      hemiLight.groundColor.setHex(isDay ? 0x3b4d3c : 0x122222);
      hemiLight.intensity = isDay ? 1.15 : 0.85;
      keyLight.color.setHex(isDay ? 0xfff6e3 : 0x99c4ff);
      keyLight.intensity = isDay ? 1.25 : 0.9;
      rimLight.intensity = isDay ? 0.16 : 0.35;
      headMat.color.setHex(isDay ? 0xffe49c : 0xfff4c2);
      needsStaticRender = true;
    },
    setTransit(enabled: boolean) {
      transitOn = enabled;
      transitRingMat.opacity = enabled ? 0.85 : 0.18;
      syncCars(0);
      needsStaticRender = true;
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      if (!paused) needsStaticRender = true;
    },
    setReducedMotion(nextReduced: boolean) {
      reducedMotion = nextReduced;
      if (reducedMotion) idleOrbitEnabled = false;
      controls.enableDamping = !isSoftwareGl && !reducedMotion;
      needsStaticRender = true;
    },
    setQualityMode(nextMode: QualityMode) {
      qualityMode = nextMode;
      if (nextMode !== 'auto') autoDroppedLow = false;
      applyEffectiveQuality();
    },
    setSocialDnaOpen(open: boolean) {
      socialDnaOpen = open;
      dnaArcBlend = open ? 1 : 0;
      updateVisualEffects(elapsedAnim, 0);
      needsStaticRender = true;
      renderer.render(scene, camera);
    },
    setHoveredDistrict(id: IssueId | null) {
      if (hoveredDistrict !== id) {
        hoveredDistrict = id;
        updateVisualEffects(elapsedAnim, 0);
        needsStaticRender = true;
      }
    },
    flyToDistrict(id: IssueId) {
      const hero = heroMap.get(id);
      if (!hero) return;
      idleOrbitEnabled = false;
      const radialDir = hero.pos.clone().normalize();
      const target = new THREE.Vector3(hero.pos.x, 3.8, hero.pos.z);
      // Camera hovers inward-looking slightly elevated from outside-in or plaza-side-in
      const camPos = hero.pos
        .clone()
        .addScaledVector(radialDir, 15.5)
        .add(new THREE.Vector3(4.5, 13.5, 4.5));
      if (reducedMotion) {
        camera.position.copy(camPos);
        controls.target.copy(target);
        controls.update();
        needsStaticRender = true;
        projectDistrictLabels(true);
      } else {
        activeFly = { camPos, target };
      }
    },
    resetView() {
      idleOrbitEnabled = !reducedMotion;
      if (reducedMotion) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();
        needsStaticRender = true;
        projectDistrictLabels(true);
      } else {
        activeFly = { camPos: defaultCamPos.clone(), target: defaultTarget.clone() };
      }
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onUserControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      for (const tex of createdTextures) tex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
