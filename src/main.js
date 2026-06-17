import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FlyControls } from "three/addons/controls/FlyControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutlinePass } from "three/addons/postprocessing/OutlinePass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Lensflare, LensflareElement } from "three/addons/objects/Lensflare.js";
import { VRButton } from "three/addons/webxr/VRButton.js";

// -----------------------------------------------------------------------------
// Constants and content
// -----------------------------------------------------------------------------
const UNIVERSE_AGE = 13.8;
const SOLAR_FORMATION = 9.2;
const SOLAR_POSITION = new THREE.Vector3(42, 1, 12);
const BLACK_HOLE_POSITION = new THREE.Vector3(-76, 9, -36);

const ERAS = [
  {
    start: 0,
    end: 0.38,
    title: "El Big Bang",
    description: "La expansión inicial transforma un estado extremadamente caliente y denso en un universo en crecimiento.",
    structure: "Plasma primordial"
  },
  {
    start: 0.38,
    end: 0.55,
    title: "Edades oscuras",
    description: "El universo se vuelve transparente. La gravedad amplifica pequeñas variaciones de densidad antes de que existan estrellas.",
    structure: "Hidrógeno neutro"
  },
  {
    start: 0.55,
    end: 1.2,
    title: "Primeras estrellas",
    description: "Las primeras estrellas se encienden, producen luz y comienzan a fabricar elementos más pesados.",
    structure: "Luz estelar inicial"
  },
  {
    start: 1.2,
    end: 5,
    title: "Formación de galaxias",
    description: "Las galaxias jóvenes crecen mediante formación estelar y fusiones, organizándose en estructuras cada vez mayores.",
    structure: "Galaxias jóvenes"
  },
  {
    start: 5,
    end: 9.2,
    title: "Universo maduro",
    description: "Las galaxias adquieren formas reconocibles y la Vía Láctea continúa evolucionando dentro de la red cósmica.",
    structure: "Red cósmica"
  },
  {
    start: 9.2,
    end: 13.81,
    title: "Sistema Solar y presente",
    description: "El Sol y los planetas se forman a partir de un disco de gas y polvo. La Tierra emerge como un mundo oceánico.",
    structure: "Estrellas y planetas"
  }
];

const PLANETS = [
  { name: "Mercurio", key: "mercury", type: "Planeta rocoso", radius: 0.22, semiMajor: 1.18, eccentricity: 0.205, inclination: 7.0, period: 0.24, rotation: 58.6, description: "El planeta más cercano al Sol. Su superficie está cubierta de cráteres y soporta cambios extremos de temperatura." },
  { name: "Venus", key: "venus", type: "Planeta rocoso", radius: 0.33, semiMajor: 1.78, eccentricity: 0.007, inclination: 3.4, period: 0.62, rotation: -243, description: "Un mundo cubierto por una atmósfera densa de dióxido de carbono y nubes de ácido sulfúrico." },
  { name: "Tierra", key: "earth", type: "Planeta rocoso", radius: 0.35, semiMajor: 2.48, eccentricity: 0.017, inclination: 0, period: 1, rotation: 1, description: "Nuestro mundo oceánico, con tectónica activa, atmósfera protectora y la única biosfera conocida." },
  { name: "Marte", key: "mars", type: "Planeta rocoso", radius: 0.27, semiMajor: 3.18, eccentricity: 0.093, inclination: 1.85, period: 1.88, rotation: 1.03, description: "Un planeta desértico frío con enormes volcanes, cañones profundos y señales de agua antigua." },
  { name: "Júpiter", key: "jupiter", type: "Gigante gaseoso", radius: 0.73, semiMajor: 4.72, eccentricity: 0.049, inclination: 1.3, period: 11.86, rotation: 0.41, description: "El planeta más grande. Sus bandas atmosféricas, tormentas y lunas forman un sistema planetario en miniatura." },
  { name: "Saturno", key: "saturn", type: "Gigante gaseoso", radius: 0.64, semiMajor: 6.18, eccentricity: 0.057, inclination: 2.49, period: 29.46, rotation: 0.45, rings: true, description: "Un gigante de baja densidad rodeado por un complejo sistema de anillos de hielo y roca." },
  { name: "Urano", key: "uranus", type: "Gigante de hielo", radius: 0.48, semiMajor: 7.42, eccentricity: 0.046, inclination: 0.77, period: 84.0, rotation: -0.72, description: "Un gigante de hielo que gira prácticamente de lado, probablemente debido a una antigua colisión." },
  { name: "Neptuno", key: "neptune", type: "Gigante de hielo", radius: 0.47, semiMajor: 8.72, eccentricity: 0.011, inclination: 1.77, period: 164.8, rotation: 0.67, description: "El planeta principal más lejano, con una atmósfera azul y algunos de los vientos más rápidos del Sistema Solar." }
];

const CAMERA_PRESETS = {
  universe: { position: [88, 50, 112], target: [0, 0, 0], label: "Universo", minAge: 0 },
  galaxy: { position: [20, 40, 66], target: [0, 0, 0], label: "Vía Láctea", minAge: 1.2 },
  solar: { position: [51, 12, 31], target: [42, 1, 12], label: "Sistema Solar", minAge: SOLAR_FORMATION },
  earth: { position: [45.2, 3.3, 15.6], target: [42, 1, 12], label: "Tierra", minAge: SOLAR_FORMATION },
  blackhole: { position: [-61, 17, -18], target: [-76, 9, -36], label: "Agujero negro", minAge: 2.0 },
  localgroup: { position: [145, 82, 188], target: [0, 0, 0], label: "Grupo Local", minAge: 1.2 },
  surface: { position: [44.1, 2.3, 13.7], target: [42, 1, 12], label: "Órbita terrestre baja", minAge: SOLAR_FORMATION }
};

// -----------------------------------------------------------------------------
// DOM
// -----------------------------------------------------------------------------
const viewport = document.querySelector("#viewport");
const loadingScreen = document.querySelector("#loadingScreen");
const loadingText = document.querySelector("#loadingText");
const loadingProgress = document.querySelector("#loadingProgress");
const timelineInput = document.querySelector("#timelineInput");
const playBtn = document.querySelector("#playBtn");
const resetBtn = document.querySelector("#resetBtn");
const speedSelect = document.querySelector("#speedSelect");
const ageReadout = document.querySelector("#ageReadout");
const eraNumber = document.querySelector("#eraNumber");
const eraTitle = document.querySelector("#eraTitle");
const eraDescription = document.querySelector("#eraDescription");
const ageMetric = document.querySelector("#ageMetric");
const lookbackMetric = document.querySelector("#lookbackMetric");
const structureMetric = document.querySelector("#structureMetric");
const viewMetric = document.querySelector("#viewMetric");
const infoPanel = document.querySelector("#infoPanel");
const selectedCard = document.querySelector("#selectedCard");
const selectedType = document.querySelector("#selectedType");
const selectedName = document.querySelector("#selectedName");
const selectedDescription = document.querySelector("#selectedDescription");
const focusSelected = document.querySelector("#focusSelected");
const followSelected = document.querySelector("#followSelected");
const clearSelectionBtn = document.querySelector("#clearSelection");
const flyBtn = document.querySelector("#flyBtn");
const tourBtn = document.querySelector("#tourBtn");
const labelsBtn = document.querySelector("#labelsBtn");
const audioBtn = document.querySelector("#audioBtn");
const qualityBtn = document.querySelector("#qualityBtn");
const fullscreenBtn = document.querySelector("#fullscreenBtn");
const fpsValue = document.querySelector("#fpsValue");
const drawValue = document.querySelector("#drawValue");
const objectValue = document.querySelector("#objectValue");
const helpPanel = document.querySelector("#helpPanel");
const scrollIntro = document.querySelector("#scrollIntro");
const introProgressBar = document.querySelector("#introProgress");
const searchPanel = document.querySelector("#searchPanel");
const sciencePanel = document.querySelector("#sciencePanel");
const storyPanel = document.querySelector("#storyPanel");
const searchInput = document.querySelector("#searchInput");
const searchResults = document.querySelector("#searchResults");
const toast = document.querySelector("#toast");

// -----------------------------------------------------------------------------
// Renderer, scene, cameras and post-processing
// -----------------------------------------------------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010208);
scene.fog = new THREE.FogExp2(0x010208, 0.00165);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.02, 1500);
camera.position.set(...CAMERA_PRESETS.universe.position);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", logarithmicDepthBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
viewport.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(innerWidth, innerHeight);
labelRenderer.domElement.className = "label-layer";
viewport.appendChild(labelRenderer.domElement);

const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.055;
orbitControls.rotateSpeed = 0.48;
orbitControls.zoomSpeed = 0.8;
orbitControls.panSpeed = 0.6;
orbitControls.minDistance = 0.35;
orbitControls.maxDistance = 340;
orbitControls.target.set(0, 0, 0);

const flyControls = new FlyControls(camera, renderer.domElement);
flyControls.movementSpeed = 18;
flyControls.rollSpeed = Math.PI / 9;
flyControls.dragToLook = true;
flyControls.autoForward = false;
flyControls.enabled = false;

const renderPass = new RenderPass(scene, camera);
const outlinePass = new OutlinePass(new THREE.Vector2(innerWidth, innerHeight), scene, camera);
outlinePass.edgeStrength = 4.5;
outlinePass.edgeGlow = 0.7;
outlinePass.edgeThickness = 1.2;
outlinePass.visibleEdgeColor.set(0x71e8ff);
outlinePass.hiddenEdgeColor.set(0x502d8f);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .88, 0.68, 0.42);
const afterimagePass = new AfterimagePass(0.86);
afterimagePass.enabled = false;
const outputPass = new OutputPass();
const composer = new EffectComposer(renderer);
composer.addPass(renderPass);
composer.addPass(outlinePass);
composer.addPass(bloomPass);
composer.addPass(afterimagePass);
composer.addPass(outputPass);

const vrButton = VRButton.createButton(renderer);
document.querySelector("#vrMount").appendChild(vrButton);

scene.add(new THREE.AmbientLight(0x5576a8, 0.18));
scene.add(new THREE.HemisphereLight(0x738ec1, 0x04050c, 0.15));

// -----------------------------------------------------------------------------
// Loading and textures
// -----------------------------------------------------------------------------
const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => {
  const pct = Math.round((loaded / Math.max(1, total)) * 100);
  loadingProgress.style.width = `${pct}%`;
  loadingText.textContent = `Cargando recursos… ${pct}%`;
};
manager.onLoad = () => {
  loadingProgress.style.width = "100%";
  loadingText.textContent = "Universo listo";
  setTimeout(() => loadingScreen.classList.add("hidden"), 550);
};
manager.onError = (url) => console.warn("No se pudo cargar:", url);

const textureLoader = new THREE.TextureLoader(manager);
const texturePath = "./assets/textures/";
function loadTexture(file, { color = true, repeat = false } = {}) {
  const texture = textureLoader.load(texturePath + file);
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  return texture;
}
const textures = {
  sun: loadTexture("sun.jpg"),
  mercury: loadTexture("mercury.jpg"),
  mercuryBump: loadTexture("mercury_bump.png", { color: false }),
  venus: loadTexture("venus_surface.jpg"),
  venusClouds: loadTexture("venus_atmosphere.jpg"),
  venusBump: loadTexture("venus_bump.png", { color: false }),
  earth: loadTexture("earth_day.jpg"),
  earthNight: loadTexture("earth_night.jpg"),
  earthClouds: loadTexture("earth_clouds.png"),
  earthBump: loadTexture("earth_bump.png", { color: false }),
  earthRoughness: loadTexture("earth_roughness.png", { color: false }),
  mars: loadTexture("mars.jpg"),
  marsBump: loadTexture("mars_bump.png", { color: false }),
  jupiter: loadTexture("jupiter.jpg"),
  saturn: loadTexture("saturn.jpg"),
  saturnRing: loadTexture("saturn_ring.png", { color: false }),
  uranus: loadTexture("uranus.jpg"),
  neptune: loadTexture("neptune.jpg"),
  moon: loadTexture("moon.jpg"),
  moonBump: loadTexture("moon_bump.png", { color: false }),
  flare: loadTexture("flare.png")
};

// -----------------------------------------------------------------------------
// Shared utilities
// -----------------------------------------------------------------------------
const selectableObjects = [];
const animatedUniforms = [];
const labels = [];
const planetSystems = [];
const tempMatrix = new THREE.Matrix4();
const tempObject = new THREE.Object3D();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();

function clamp01(value) { return THREE.MathUtils.clamp(value, 0, 1); }
function smoothstep(min, max, value) {
  const x = clamp01((value - min) / (max - min));
  return x * x * (3 - 2 * x);
}
function seeded(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
function gaussian() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(Math.PI * 2 * v);
}
function createLabel(text, offset = 0.6) {
  const element = document.createElement("div");
  element.className = "planet-label";
  element.textContent = text;
  const label = new CSS2DObject(element);
  label.position.set(0, offset, 0);
  labels.push(label);
  return label;
}
function formatAge(age) {
  if (age < 0.000001) return "0 años";
  if (age < 0.001) return `${Math.max(1, Math.round(age * 1_000_000))} mil años`;
  if (age < 1) return `${(age * 1000).toFixed(age < 0.01 ? 1 : 0)} millones de años`;
  return `${age.toFixed(age < 10 ? 2 : 1).replace(".", ",")} mil millones de años`;
}
function getEra(age) {
  let index = ERAS.findIndex((era) => age >= era.start && age < era.end);
  if (index < 0) index = ERAS.length - 1;
  return { index, era: ERAS[index] };
}
function setGroupOpacity(group, opacity) {
  group.visible = opacity > 0.002;
  group.traverse((child) => {
    if (!child.material) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (material.userData.baseOpacity === undefined) material.userData.baseOpacity = material.opacity ?? 1;
      if (material.userData.baseDepthWrite === undefined) material.userData.baseDepthWrite = material.depthWrite;
      material.transparent = true;
      material.opacity = material.userData.baseOpacity * opacity;
      material.depthWrite = opacity > 0.93 ? material.userData.baseDepthWrite : false;
      if (material.uniforms?.uOpacity) material.uniforms.uOpacity.value = opacity;
    }
  });
}
function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.08, "rgba(220,245,255,.95)");
  gradient.addColorStop(0.32, "rgba(120,185,255,.48)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const glowTexture = createGlowTexture();

// -----------------------------------------------------------------------------
// Star fields, nebula and galaxy
// -----------------------------------------------------------------------------
function createStarField(count, radius, size, seedOffset = 0) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const cool = new THREE.Color(0x8db6ff);
  const warm = new THREE.Color(0xffd3a1);
  const white = new THREE.Color(0xffffff);
  for (let i = 0; i < count; i++) {
    const direction = new THREE.Vector3(gaussian(), gaussian(), gaussian()).normalize();
    const distance = radius * (0.3 + Math.pow(Math.random(), 0.34) * 0.7);
    positions.set([direction.x * distance, direction.y * distance, direction.z * distance], i * 3);
    let color = white.clone();
    const temperature = seeded(i * 2.73 + seedOffset);
    if (temperature < 0.25) color.lerp(cool, 0.4 + Math.random() * 0.4);
    if (temperature > 0.85) color.lerp(warm, 0.35 + Math.random() * 0.45);
    const brightness = 0.55 + Math.random() * 0.45;
    colors.set([color.r * brightness, color.g * brightness, color.b * brightness], i * 3);
    scales[i] = 0.5 + Math.random() * 1.7;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSize: { value: size }, uPixelRatio: { value: renderer.getPixelRatio() }, uOpacity: { value: 1 } },
    vertexShader: `
      attribute float aScale;
      varying vec3 vColor;
      uniform float uTime;
      uniform float uSize;
      uniform float uPixelRatio;
      void main(){
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + position.x * .21 + position.z * .17);
        gl_PointSize = uSize * aScale * uPixelRatio * twinkle * (130.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      uniform float uOpacity;
      void main(){
        float d = distance(gl_PointCoord, vec2(.5));
        float alpha = smoothstep(.5, .05, d) * uOpacity;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  animatedUniforms.push(material.uniforms.uTime);
  const points = new THREE.Points(geometry, material);
  points.userData.opacityUniform = material.uniforms.uOpacity;
  return points;
}

const deepStars = createStarField(22000, 360, 1.2, 3);
const nearStars = createStarField(5500, 145, 1.7, 19);
scene.add(deepStars, nearStars);

function createNebula(count = 8500) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color(0x4b2a91), new THREE.Color(0x1d75a7), new THREE.Color(0xa3408f), new THREE.Color(0x2450a2)];
  for (let i = 0; i < count; i++) {
    const t = Math.random() * Math.PI * 2;
    const radius = 25 + Math.random() * 72;
    const branch = Math.sin(t * 2.0) * 18;
    const x = Math.cos(t) * radius + gaussian() * 10;
    const y = gaussian() * 10 + branch * 0.22;
    const z = Math.sin(t) * radius * 0.62 + gaussian() * 14;
    positions.set([x, y, z], i * 3);
    const color = palette[i % palette.length].clone().multiplyScalar(0.25 + Math.random() * 0.45);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 1.3, map: glowTexture, vertexColors: true, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  material.userData.keepDepthWriteOff = true;
  return new THREE.Points(geometry, material);
}
const nebula = createNebula();
scene.add(nebula);

function createGalaxy(count = 16000, radius = 39, arms = 4) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const inner = new THREE.Color(0xffe1b5);
  const outer = new THREE.Color(0x668cff);
  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 1.85) * radius;
    const branchAngle = (i % arms) / arms * Math.PI * 2;
    const spin = (r / radius) * Math.PI * 3.3;
    const angle = branchAngle + spin + gaussian() * ((1 - r / radius) * 0.55 + 0.13);
    positions[i * 3] = Math.cos(angle) * (r + gaussian() * (0.15 + r * 0.025));
    positions[i * 3 + 1] = gaussian() * (0.34 + r / radius * 1.8);
    positions[i * 3 + 2] = Math.sin(angle) * (r + gaussian() * (0.15 + r * 0.025));
    const color = inner.clone().lerp(outer, r / radius).multiplyScalar(0.65 + Math.random() * 0.45);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.42, map: glowTexture, vertexColors: true, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  material.userData.keepDepthWriteOff = true;
  const group = new THREE.Group();
  const points = new THREE.Points(geometry, material);
  group.add(points);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffcf8d, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.setScalar(radius * 0.26);
  group.add(core);
  return group;
}
const galaxy = createGalaxy();
galaxy.rotation.x = 0.12;
scene.add(galaxy);

// Neighbor galaxies for the Local Group multiscale view.
const andromeda = createGalaxy(7200, 22, 3);
andromeda.position.set(116, 24, -72);
andromeda.scale.set(1.35, .64, 1.35);
andromeda.rotation.set(.48, -.42, .18);
scene.add(andromeda);
const triangulum = createGalaxy(3600, 12, 3);
triangulum.position.set(-104, -26, 88);
triangulum.scale.set(.82, .58, .82);
triangulum.rotation.set(-.3, .7, -.12);
scene.add(triangulum);

// Cosmic filaments
const filamentGroup = new THREE.Group();
for (let i = 0; i < 28; i++) {
  const a = new THREE.Vector3((Math.random() - .5) * 210, (Math.random() - .5) * 90, (Math.random() - .5) * 210);
  const b = new THREE.Vector3((Math.random() - .5) * 210, (Math.random() - .5) * 90, (Math.random() - .5) * 210);
  const mid = a.clone().lerp(b, .5).add(new THREE.Vector3(gaussian() * 22, gaussian() * 16, gaussian() * 22));
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
  const material = new THREE.LineBasicMaterial({ color: i % 2 ? 0x3c5799 : 0x61387f, transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false });
  material.userData.keepDepthWriteOff = true;
  filamentGroup.add(new THREE.Line(geometry, material));
}
scene.add(filamentGroup);

// -----------------------------------------------------------------------------
// Big Bang and early-universe particles
// -----------------------------------------------------------------------------
const bigBangGroup = new THREE.Group();
scene.add(bigBangGroup);
const bigBangCore = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
bigBangGroup.add(bigBangCore);
const bangLight = new THREE.PointLight(0xffb178, 32, 100, 2);
bigBangGroup.add(bangLight);
const bangCount = 11000;
const bangGeometry = new THREE.BufferGeometry();
const bangPositions = new Float32Array(bangCount * 3);
const bangDirections = [];
const bangColors = new Float32Array(bangCount * 3);
const bangPalette = [new THREE.Color(0xffffff), new THREE.Color(0xffa85d), new THREE.Color(0xdf77ff), new THREE.Color(0x638cff)];
for (let i = 0; i < bangCount; i++) {
  const direction = new THREE.Vector3(gaussian(), gaussian(), gaussian()).normalize();
  bangDirections.push(direction);
  const c = bangPalette[i % bangPalette.length].clone().multiplyScalar(.65 + Math.random() * .35);
  bangColors.set([c.r, c.g, c.b], i * 3);
}
bangGeometry.setAttribute("position", new THREE.BufferAttribute(bangPositions, 3));
bangGeometry.setAttribute("color", new THREE.BufferAttribute(bangColors, 3));
const bangMaterial = new THREE.PointsMaterial({ size: .55, map: glowTexture, vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
const bangParticles = new THREE.Points(bangGeometry, bangMaterial);
bigBangGroup.add(bangParticles);

// -----------------------------------------------------------------------------
// Sun shader, lens flare and Solar System
// -----------------------------------------------------------------------------
const solarSystem = new THREE.Group();
solarSystem.position.copy(SOLAR_POSITION);
solarSystem.scale.setScalar(1.0);
scene.add(solarSystem);

const sunUniforms = { uTime: { value: 0 }, uMap: { value: textures.sun }, uOpacity: { value: 1 } };
const sunMaterial = new THREE.ShaderMaterial({
  uniforms: sunUniforms,
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldNormal;
    void main(){
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uMap;
    uniform float uTime;
    uniform float uOpacity;
    varying vec2 vUv;
    varying vec3 vNormal;
    void main(){
      vec2 uv = vUv;
      uv.x += sin(uv.y * 38.0 + uTime * .55) * .0035;
      uv.y += sin(uv.x * 31.0 - uTime * .43) * .0025;
      vec3 surface = texture2D(uMap, uv).rgb;
      float pulse = .88 + .12 * sin(uTime * 2.1 + uv.y * 30.0);
      float rim = pow(1.0 - max(dot(normalize(vNormal), vec3(0.0,0.0,1.0)),0.0), 2.0);
      vec3 color = surface * (.82 + pulse * .22) + vec3(1.0,.33,.03) * rim * .72;
      gl_FragColor = vec4(color, uOpacity);
    }
  `,
  transparent: true,
  depthWrite: true
});
animatedUniforms.push(sunUniforms.uTime);
const sun = new THREE.Mesh(new THREE.SphereGeometry(0.92, 72, 72), sunMaterial);
sun.userData = { selectable: true, name: "Sol", type: "Estrella de tipo G", description: "La estrella central del Sistema Solar. La fusión nuclear en su núcleo produce la energía que ilumina y calienta los planetas.", focusDistance: 4.0 };
solarSystem.add(sun);
selectableObjects.push(sun);
sun.add(createLabel("SOL", 1.3));

const sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xff9f43, transparent: true, opacity: .38, blending: THREE.AdditiveBlending, depthWrite: false }));
sunCorona.scale.setScalar(4.35);
solarSystem.add(sunCorona);
const sunLight = new THREE.PointLight(0xffe0b4, 4.1, 48, 1.45);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
solarSystem.add(sunLight);

const lensflare = new Lensflare();
lensflare.addElement(new LensflareElement(textures.flare, 155, 0, new THREE.Color(0xffcf78)));
lensflare.addElement(new LensflareElement(textures.flare, 38, .55, new THREE.Color(0x7cb5ff)));
lensflare.addElement(new LensflareElement(textures.flare, 18, .83, new THREE.Color(0xb788ff)));
sunLight.add(lensflare);

function planetMaterial(data) {
  const common = { color: 0xffffff, roughness: .86, metalness: 0, transparent: true, opacity: 1 };
  if (data.key === "mercury") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.mercury, bumpMap: textures.mercuryBump, bumpScale: .05, roughness: .95 });
  if (data.key === "venus") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.venus, bumpMap: textures.venusBump, bumpScale: .025, roughness: 1 });
  if (data.key === "earth") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.earth, bumpMap: textures.earthBump, bumpScale: .028, roughnessMap: textures.earthRoughness, roughness: .76, clearcoat: .25, clearcoatRoughness: .42, emissiveMap: textures.earthNight, emissive: new THREE.Color(0xffb55c), emissiveIntensity: .45 });
  if (data.key === "mars") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.mars, bumpMap: textures.marsBump, bumpScale: .04, roughness: .94 });
  if (data.key === "jupiter") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.jupiter, roughness: 1 });
  if (data.key === "saturn") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.saturn, roughness: 1 });
  if (data.key === "uranus") return new THREE.MeshPhysicalMaterial({ ...common, map: textures.uranus, roughness: .88, sheen: .22, sheenColor: new THREE.Color(0xa5ffff) });
  return new THREE.MeshPhysicalMaterial({ ...common, map: textures.neptune, roughness: .88, sheen: .2, sheenColor: new THREE.Color(0x7ca8ff) });
}

function atmosphereMaterial(color, intensity = 1.0) {
  const uniforms = { glowColor: { value: new THREE.Color(color) }, intensity: { value: intensity }, uOpacity: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      void main(){
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPosition = modelMatrix * vec4(position,1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 glowColor;
      uniform float intensity;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      void main(){
        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(viewDirection, normalize(vNormal)),0.0), 3.0);
        gl_FragColor = vec4(glowColor, fresnel * intensity * uOpacity);
      }
    `,
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  material.userData.keepDepthWriteOff = true;
  return material;
}

function createOrbitLine(data) {
  const points = [];
  const a = data.semiMajor;
  const b = a * Math.sqrt(1 - data.eccentricity * data.eccentricity);
  for (let i = 0; i <= 220; i++) {
    const theta = i / 220 * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(theta) * a - a * data.eccentricity, 0, Math.sin(theta) * b));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: 0x6684af, transparent: true, opacity: .19, depthWrite: false });
  material.userData.keepDepthWriteOff = true;
  const line = new THREE.LineLoop(geometry, material);
  line.rotation.z = THREE.MathUtils.degToRad(data.inclination);
  return line;
}

for (let index = 0; index < PLANETS.length; index++) {
  const data = PLANETS[index];
  const orbitalPlane = new THREE.Group();
  orbitalPlane.rotation.z = THREE.MathUtils.degToRad(data.inclination);
  solarSystem.add(orbitalPlane);
  const orbitLine = createOrbitLine(data);
  solarSystem.add(orbitLine);

  const planet = new THREE.Mesh(new THREE.SphereGeometry(data.radius, 56, 56), planetMaterial(data));
  planet.castShadow = true;
  planet.receiveShadow = true;
  planet.userData = { selectable: true, ...data, focusDistance: Math.max(1.4, data.radius * 5.4) };
  orbitalPlane.add(planet);
  planet.add(createLabel(data.name.toUpperCase(), data.radius + .42));
  selectableObjects.push(planet);

  let clouds = null;
  let atmosphere = null;
  if (data.key === "earth") {
    clouds = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.014, 56, 56), new THREE.MeshPhysicalMaterial({ map: textures.earthClouds, alphaMap: textures.earthClouds, transparent: true, opacity: .78, depthWrite: false, roughness: 1, side: THREE.DoubleSide }));
    clouds.material.userData.keepDepthWriteOff = true;
    planet.add(clouds);
    atmosphere = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.09, 56, 56), atmosphereMaterial(0x62bbff, 1.5));
    planet.add(atmosphere);
  }
  if (data.key === "venus") {
    clouds = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.018, 56, 56), new THREE.MeshPhysicalMaterial({ map: textures.venusClouds, transparent: true, opacity: .82, depthWrite: false, roughness: 1 }));
    clouds.material.userData.keepDepthWriteOff = true;
    planet.add(clouds);
    atmosphere = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.075, 56, 56), atmosphereMaterial(0xffbd72, 1.08));
    planet.add(atmosphere);
  }
  if (["uranus", "neptune"].includes(data.key)) {
    atmosphere = new THREE.Mesh(new THREE.SphereGeometry(data.radius * 1.06, 48, 48), atmosphereMaterial(data.key === "uranus" ? 0x8ff4ff : 0x597eff, .9));
    planet.add(atmosphere);
  }

  if (data.rings) {
    const ringMaterial = new THREE.MeshPhysicalMaterial({ map: textures.saturnRing, alphaMap: textures.saturnRing, color: 0xf0dfb7, transparent: true, opacity: .88, side: THREE.DoubleSide, depthWrite: false, roughness: .92 });
    ringMaterial.userData.keepDepthWriteOff = true;
    const rings = new THREE.Mesh(new THREE.RingGeometry(data.radius * 1.35, data.radius * 2.4, 160, 2), ringMaterial);
    rings.rotation.x = Math.PI / 2.65;
    planet.add(rings);
    planet.userData.rings = rings;
  }

  planetSystems.push({ data, orbitalPlane, planet, clouds, atmosphere, orbitLine, phase: index * 1.38 + .47 });
}

// Earth Moon
const earthSystem = planetSystems.find((system) => system.data.key === "earth");
const moonOrbit = new THREE.Group();
earthSystem.planet.add(moonOrbit);
const moon = new THREE.Mesh(new THREE.SphereGeometry(.092, 40, 40), new THREE.MeshPhysicalMaterial({ map: textures.moon, bumpMap: textures.moonBump, bumpScale: .02, roughness: .98 }));
moon.position.x = .68;
moon.castShadow = true;
moon.userData = { selectable: true, name: "Luna", type: "Satélite natural", description: "El satélite natural de la Tierra. Estabiliza su inclinación y produce las mareas más importantes.", focusDistance: .55 };
moon.add(createLabel("LUNA", .19));
moonOrbit.add(moon);
selectableObjects.push(moon);

// Galilean moons
const jupiterSystem = planetSystems.find((system) => system.data.key === "jupiter");
const galilean = [
  ["Ío", .09, 1.05, 0xffc85d], ["Europa", .075, 1.35, 0xe9e2c4], ["Ganímedes", .11, 1.7, 0x9f8f78], ["Calisto", .105, 2.05, 0x6d665d]
];
const jovianMoons = [];
for (let i = 0; i < galilean.length; i++) {
  const [name, radius, distance, color] = galilean[i];
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 24), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  mesh.position.x = distance;
  mesh.userData = { selectable: true, name, type: "Luna de Júpiter", description: `${name} es una de las cuatro grandes lunas galileanas de Júpiter.`, focusDistance: .55 };
  pivot.add(mesh);
  jupiterSystem.planet.add(pivot);
  jovianMoons.push({ pivot, speed: 1.2 + i * .36 });
  selectableObjects.push(mesh);
}

// Instanced asteroid and Kuiper belts
function createInstancedBelt(count, inner, outer, sizeMin, sizeMax, color, verticalSpread, seedOffset = 0) {
  const geometry = new THREE.DodecahedronGeometry(1, 0);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: .03, transparent: true, opacity: .88 });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < count; i++) {
    const angle = seeded(i * 2.11 + seedOffset) * Math.PI * 2;
    const radius = inner + seeded(i * 4.31 + 7 + seedOffset) * (outer - inner);
    const scale = sizeMin + seeded(i * 6.71 + 17 + seedOffset) * (sizeMax - sizeMin);
    tempObject.position.set(Math.cos(angle) * radius, gaussian() * verticalSpread, Math.sin(angle) * radius);
    tempObject.rotation.set(seeded(i * 1.7) * Math.PI, seeded(i * 2.8) * Math.PI, seeded(i * 3.9) * Math.PI);
    tempObject.scale.setScalar(scale);
    tempObject.updateMatrix();
    mesh.setMatrixAt(i, tempObject.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}
const asteroidBelt = createInstancedBelt(1800, 3.55, 4.12, .012, .045, 0x8f8071, .08, 5);
const kuiperBelt = createInstancedBelt(2300, 9.6, 13.5, .016, .06, 0x6f8295, .26, 23);
solarSystem.add(asteroidBelt, kuiperBelt);

// Comet with dynamic trail
const cometGroup = new THREE.Group();
const cometNucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(.12, 2), new THREE.MeshStandardMaterial({ color: 0xadb8be, roughness: 1 }));
const cometGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xa7e9ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
cometGlow.scale.setScalar(.9);
cometGroup.add(cometNucleus, cometGlow);
const trailCount = 90;
const trailGeometry = new THREE.BufferGeometry();
const trailPositions = new Float32Array(trailCount * 3);
trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
const cometTrail = new THREE.Points(trailGeometry, new THREE.PointsMaterial({ map: glowTexture, color: 0xa8e8ff, size: .13, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
solarSystem.add(cometGroup, cometTrail);

// -----------------------------------------------------------------------------
// Black hole and accretion disk shaders
// -----------------------------------------------------------------------------
const blackHoleGroup = new THREE.Group();
blackHoleGroup.position.copy(BLACK_HOLE_POSITION);
scene.add(blackHoleGroup);
const blackHole = new THREE.Mesh(new THREE.SphereGeometry(3.0, 72, 72), new THREE.MeshBasicMaterial({ color: 0x000000 }));
blackHole.userData = { selectable: true, name: "Agujero negro", type: "Objeto compacto", description: "Una región donde la gravedad es tan intensa que, dentro del horizonte de sucesos, ni siquiera la luz puede escapar.", focusDistance: 12 };
blackHoleGroup.add(blackHole);
selectableObjects.push(blackHole);
blackHole.add(createLabel("AGUJERO NEGRO", 4.1));

const diskUniforms = { uTime: { value: 0 }, uOpacity: { value: 1 } };
const diskMaterial = new THREE.ShaderMaterial({
  uniforms: diskUniforms,
  vertexShader: `
    varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uOpacity;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
    void main(){
      vec2 p=vUv-.5;
      float r=length(p)*2.0;
      float a=atan(p.y,p.x);
      float bands=.5+.5*sin(a*13.0-r*34.0-uTime*4.2);
      float noise=hash(floor((p+uTime*.004)*120.0));
      float glow=smoothstep(1.0,.12,r)*smoothstep(.08,.32,r);
      vec3 cold=vec3(.35,.13,.95);
      vec3 hot=vec3(1.4,.42,.04);
      vec3 color=mix(cold,hot,clamp((1.0-r)*1.35+bands*.28,0.0,1.0));
      float alpha=glow*(.48+bands*.45+noise*.12)*uOpacity;
      gl_FragColor=vec4(color*2.1,alpha);
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide
});
diskMaterial.userData.keepDepthWriteOff = true;
animatedUniforms.push(diskUniforms.uTime);
const accretionDisk = new THREE.Mesh(new THREE.RingGeometry(3.4, 10.8, 192, 8), diskMaterial);
accretionDisk.rotation.x = Math.PI / 2.55;
blackHoleGroup.add(accretionDisk);
const photonRing = new THREE.Mesh(new THREE.TorusGeometry(3.18, .12, 20, 180), new THREE.MeshBasicMaterial({ color: 0xffa34f, transparent: true, opacity: .88, blending: THREE.AdditiveBlending }));
photonRing.rotation.x = Math.PI / 2.55;
blackHoleGroup.add(photonRing);
const lensingHalo = new THREE.Mesh(new THREE.SphereGeometry(4.15, 64, 64), atmosphereMaterial(0x8e77ff, 1.35));
blackHoleGroup.add(lensingHalo);

// -----------------------------------------------------------------------------
// Selection, labels and camera transitions
// -----------------------------------------------------------------------------
let selectedObject = null;
let followObject = false;
let cameraFlight = null;
let activeView = "universe";
let flyMode = false;
let tourMode = false;
let tourIndex = 0;
let tourTimer = 0;

function objectWorldPosition(object) {
  const result = new THREE.Vector3();
  object.getWorldPosition(result);
  return result;
}
function selectObject(object) {
  selectedObject = object;
  outlinePass.selectedObjects = object ? [object] : [];
  followObject = false;
  followSelected.textContent = "Seguir";
  if (!object) {
    selectedCard.classList.add("hidden");
    return;
  }
  selectedType.textContent = object.userData.type?.toUpperCase() || "OBJETO CELESTE";
  selectedName.textContent = object.userData.name || "Objeto";
  selectedDescription.textContent = object.userData.description || "";
  selectedCard.classList.remove("hidden");
}
function focusOnObject(object) {
  if (!object) return;
  const target = objectWorldPosition(object);
  const direction = camera.position.clone().sub(orbitControls.target).normalize();
  const distance = object.userData.focusDistance || 3;
  startCameraFlight(target.clone().add(direction.multiplyScalar(distance)), target, 1.15);
}
function startCameraFlight(position, target, duration = 1.35) {
  flyMode = false;
  flyControls.enabled = false;
  orbitControls.enabled = true;
  flyBtn.classList.remove("active");
  cameraFlight = {
    startPosition: camera.position.clone(),
    startTarget: orbitControls.target.clone(),
    endPosition: position.clone(),
    endTarget: target.clone(),
    elapsed: 0,
    duration
  };
}
function setCameraPreset(name, forceAge = true) {
  const preset = CAMERA_PRESETS[name];
  if (!preset) return;
  if (forceAge && currentAge < preset.minAge) {
    currentAge = preset.minAge;
    updateCosmicState();
  }
  activeView = name;
  viewMetric.textContent = preset.label;
  document.querySelectorAll(".camera-dock [data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  startCameraFlight(new THREE.Vector3(...preset.position), new THREE.Vector3(...preset.target));
  if (name === "earth") {
    selectObject(earthSystem.planet);
  } else if (name === "blackhole") {
    selectObject(blackHole);
  }
}
function updateCameraFlight(delta) {
  if (!cameraFlight) return;
  cameraFlight.elapsed += delta;
  const t = clamp01(cameraFlight.elapsed / cameraFlight.duration);
  const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  camera.position.lerpVectors(cameraFlight.startPosition, cameraFlight.endPosition, eased);
  orbitControls.target.lerpVectors(cameraFlight.startTarget, cameraFlight.endTarget, eased);
  if (t >= 1) cameraFlight = null;
}

renderer.domElement.addEventListener("pointerup", (event) => {
  if (flyMode) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(selectableObjects, true);
  if (!hits.length) return;
  let object = hits[0].object;
  while (object && !object.userData.selectable) object = object.parent;
  if (object) selectObject(object);
});

// -----------------------------------------------------------------------------
// Audio through THREE.AudioListener + WebAudio nodes
// -----------------------------------------------------------------------------
const listener = new THREE.AudioListener();
camera.add(listener);
const cosmicAudio = new THREE.Audio(listener);
let audioReady = false;
let audioOn = false;
function initializeAudio() {
  if (audioReady) return;
  const context = listener.context;
  const master = context.createGain();
  master.gain.value = .018;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.Q.value = .7;
  const oscillatorA = context.createOscillator();
  const oscillatorB = context.createOscillator();
  oscillatorA.type = "sine";
  oscillatorB.type = "triangle";
  oscillatorA.frequency.value = 55;
  oscillatorB.frequency.value = 82.4;
  const gainA = context.createGain();
  const gainB = context.createGain();
  gainA.gain.value = .56;
  gainB.gain.value = .16;
  oscillatorA.connect(gainA).connect(filter);
  oscillatorB.connect(gainB).connect(filter);
  filter.connect(master);
  cosmicAudio.setNodeSource(master);
  oscillatorA.start();
  oscillatorB.start();
  cosmicAudio.userData.master = master;
  audioReady = true;
}
async function toggleAudio() {
  initializeAudio();
  await listener.context.resume();
  audioOn = !audioOn;
  cosmicAudio.userData.master.gain.setTargetAtTime(audioOn ? .018 : 0, listener.context.currentTime, .12);
  audioBtn.classList.toggle("active", audioOn);
  audioBtn.textContent = audioOn ? "♪" : "♫";
}

// -----------------------------------------------------------------------------
// Timeline and cosmic state
// -----------------------------------------------------------------------------
let currentAge = 0;
let playing = false;
let playbackSpeed = Number(speedSelect.value);
let previousEra = -1;

// =============================================================================
// COSMIC NEXUS INFINITY — Advanced systems
// =============================================================================
const PLANET_FACTS = {
  mercury: { mass: "0,055 M⊕", diameter: "4.879 km", temperature: "167 °C", moons: 0, massRatio: 1.66e-7 },
  venus: { mass: "0,815 M⊕", diameter: "12.104 km", temperature: "464 °C", moons: 0, massRatio: 2.45e-6 },
  earth: { mass: "1,000 M⊕", diameter: "12.742 km", temperature: "15 °C", moons: 1, massRatio: 3.00e-6 },
  mars: { mass: "0,107 M⊕", diameter: "6.779 km", temperature: "−63 °C", moons: 2, massRatio: 3.23e-7 },
  jupiter: { mass: "317,8 M⊕", diameter: "139.820 km", temperature: "−110 °C", moons: 95, massRatio: 9.54e-4 },
  saturn: { mass: "95,2 M⊕", diameter: "116.460 km", temperature: "−140 °C", moons: 146, massRatio: 2.86e-4 },
  uranus: { mass: "14,5 M⊕", diameter: "50.724 km", temperature: "−195 °C", moons: 28, massRatio: 4.37e-5 },
  neptune: { mass: "17,1 M⊕", diameter: "49.244 km", temperature: "−200 °C", moons: 16, massRatio: 5.15e-5 }
};

let sunMassFactor = 1;
let physicsSpeedFactor = 1;
let autoQualityEnabled = true;
let advancedElapsed = 0;
let lastAutoQualityChange = 0;
let currentScale = "universe";
let introProgressValue = 0;
let introComplete = sessionStorage.getItem("cosmicIntroSeen") === "1";
let storyStep = 0;
let solarStormTimer = 0;
let supernovaTimer = -1;
let probeActive = false;
let probeVelocity = new THREE.Vector3();
const advancedTmp = new THREE.Vector3();
const advancedTmp2 = new THREE.Vector3();

// Cinematic Local Group labels
function addStaticCosmicLabel(object, text, offset) {
  const label = createLabel(text, offset);
  label.element?.classList?.add("physics-label");
  object.add(label);
}
addStaticCosmicLabel(andromeda, "ANDRÓMEDA", 8);
addStaticCosmicLabel(triangulum, "TRIÁNGULO", 5);

// Real-star inspired navigation catalog. Positions are compressed for exploration.
const STAR_CATALOG = [
  { name: "Sirius", type: "Estrella A1V", color: 0xbfd8ff, position: [25, 16, -58], distance: "8,6 años luz", temperature: "9.940 K" },
  { name: "Betelgeuse", type: "Supergigante roja", color: 0xff7f50, position: [-44, 29, 62], distance: "≈642 años luz", temperature: "3.500 K" },
  { name: "Vega", type: "Estrella A0V", color: 0xc8dcff, position: [63, -12, -48], distance: "25 años luz", temperature: "9.600 K" },
  { name: "Polaris", type: "Supergigante amarilla", color: 0xffe4ae, position: [-20, 72, -25], distance: "≈433 años luz", temperature: "6.015 K" },
  { name: "Proxima Centauri", type: "Enana roja", color: 0xff785f, position: [47, -18, 44], distance: "4,24 años luz", temperature: "3.042 K" }
];
const catalogObjects = [];
for (const entry of STAR_CATALOG) {
  const star = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 20), new THREE.MeshBasicMaterial({ color: entry.color }));
  star.position.set(...entry.position);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: entry.color, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(4.2);
  star.add(halo);
  star.userData = { selectable: true, name: entry.name, type: entry.type, description: `${entry.name}: ${entry.distance} de la Tierra; temperatura aproximada ${entry.temperature}. Posición comprimida para navegación educativa.`, focusDistance: 4, catalog: true };
  star.add(createLabel(entry.name.toUpperCase(), .75));
  scene.add(star);
  selectableObjects.push(star);
  catalogObjects.push(star);
}

// Habitable zone visualizer
const habitableZone = new THREE.Mesh(
  new THREE.RingGeometry(2.08, 3.22, 160),
  new THREE.MeshBasicMaterial({ color: 0x60ffab, transparent: true, opacity: .12, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
);
habitableZone.rotation.x = -Math.PI / 2;
habitableZone.visible = false;
solarSystem.add(habitableZone);
const habitableInner = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:129},(_,i)=>{const a=i/128*Math.PI*2;return new THREE.Vector3(Math.cos(a)*2.08,0,Math.sin(a)*2.08)})),new THREE.LineBasicMaterial({color:0x67ffc0,transparent:true,opacity:.45}));
const habitableOuter = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:129},(_,i)=>{const a=i/128*Math.PI*2;return new THREE.Vector3(Math.cos(a)*3.22,0,Math.sin(a)*3.22)})),new THREE.LineBasicMaterial({color:0x67ffc0,transparent:true,opacity:.35}));
habitableInner.visible = habitableOuter.visible = false;
solarSystem.add(habitableInner, habitableOuter);

// Gravity vector field
const gravityField = new THREE.Group();
for (let ring = 1; ring <= 4; ring++) {
  const count = 8 + ring * 6;
  const radius = 1.4 + ring * 1.45;
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2;
    const origin = new THREE.Vector3(Math.cos(angle) * radius, .06, Math.sin(angle) * radius);
    const direction = origin.clone().multiplyScalar(-1).normalize();
    const arrow = new THREE.ArrowHelper(direction, origin, .28 + .55 / ring, 0x79e8ff, .1, .06);
    gravityField.add(arrow);
  }
}
gravityField.visible = false;
solarSystem.add(gravityField);

// Velocity vectors for planets
const orbitalVectors = new THREE.Group();
const vectorArrows = [];
for (const system of planetSystems) {
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(0,0,1), new THREE.Vector3(), Math.max(.3, system.data.radius * 1.4), 0xffc65c, .12, .07);
  orbitalVectors.add(arrow);
  vectorArrows.push({ arrow, system });
}
orbitalVectors.visible = false;
solarSystem.add(orbitalVectors);

// Aurora ribbons around Earth
const auroraGroup = new THREE.Group();
for (let band = 0; band < 4; band++) {
  const geometry = new THREE.TorusGeometry(earthSystem.data.radius * (1.02 + band * .012), .004 + band * .001, 8, 128, Math.PI * (1.25 + band * .08));
  const material = new THREE.MeshBasicMaterial({ color: band % 2 ? 0x6ee8ff : 0x75ffad, transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false });
  const ribbon = new THREE.Mesh(geometry, material);
  ribbon.rotation.set(Math.PI/2 + band*.04, band*.7, .2 + band*.15);
  auroraGroup.add(ribbon);
}
earthSystem.planet.add(auroraGroup);

// Procedural solar flare arcs
const solarFlares = new THREE.Group();
for (let i = 0; i < 9; i++) {
  const a = i / 9 * Math.PI * 2;
  const p0 = new THREE.Vector3(Math.cos(a)*.84, Math.sin(a)*.84, 0);
  const p1 = new THREE.Vector3(Math.cos(a+.22)*1.5, Math.sin(a+.22)*1.5, .25*Math.sin(i));
  const p2 = new THREE.Vector3(Math.cos(a+.52)*.86, Math.sin(a+.52)*.86, 0);
  const curve = new THREE.QuadraticBezierCurve3(p0,p1,p2);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve,36,.012,5,false),new THREE.MeshBasicMaterial({color:i%2?0xff8b3e:0xffd079,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false}));
  solarFlares.add(tube);
}
solarSystem.add(solarFlares);

// N-body probe and trail
const probe = new THREE.Mesh(new THREE.ConeGeometry(.055,.19,10),new THREE.MeshPhysicalMaterial({color:0xe8f6ff,metalness:.75,roughness:.18,emissive:0x156b8e,emissiveIntensity:.35}));
probe.rotation.z = -Math.PI/2;
probe.visible = false;
probe.userData = { selectable:true,name:"Sonda Nexus",type:"Sonda gravitacional",description:"Sonda experimental integrada mediante gravedad del Sol y de los planetas gigantes.",focusDistance:.55 };
solarSystem.add(probe);
selectableObjects.push(probe);
const probeTrailMax = 420;
const probeTrailPositions = new Float32Array(probeTrailMax*3);
const probeTrail = new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x63e9ff,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false}));
probeTrail.geometry.setAttribute("position",new THREE.BufferAttribute(probeTrailPositions,3));
probeTrail.geometry.setDrawRange(0,0);
solarSystem.add(probeTrail);
let probeTrailCount = 0;

// Supernova particle system
const supernovaCount = 5200;
const supernovaDirections = [];
const supernovaPositions = new Float32Array(supernovaCount*3);
const supernovaColors = new Float32Array(supernovaCount*3);
for(let i=0;i<supernovaCount;i++){
  const d=new THREE.Vector3(gaussian(),gaussian(),gaussian()).normalize();supernovaDirections.push(d);
  const c=new THREE.Color(i%3===0?0xffffff:i%3===1?0x79c9ff:0xff7e42);supernovaColors.set([c.r,c.g,c.b],i*3);
}
const supernovaGeometry=new THREE.BufferGeometry();supernovaGeometry.setAttribute("position",new THREE.BufferAttribute(supernovaPositions,3));supernovaGeometry.setAttribute("color",new THREE.BufferAttribute(supernovaColors,3));
const supernovaMaterial=new THREE.PointsMaterial({size:.42,map:glowTexture,vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const supernova=new THREE.Points(supernovaGeometry,supernovaMaterial);supernova.position.set(-44,29,62);supernova.visible=false;scene.add(supernova);
const supernovaShell=new THREE.Mesh(new THREE.SphereGeometry(1,48,48),new THREE.MeshBasicMaterial({color:0x9ed9ff,transparent:true,opacity:0,wireframe:true,blending:THREE.AdditiveBlending}));supernovaShell.position.copy(supernova.position);scene.add(supernovaShell);

const STORY_STEPS = [
  { age:.01, view:"universe", icon:"✹", eyebrow:"CAPÍTULO 1 · 13,8 Ga", title:"El comienzo", text:"El universo temprano era extremadamente caliente y denso. La expansión convirtió pequeñas fluctuaciones cuánticas en las semillas de toda estructura futura." },
  { age:.7, view:"universe", icon:"✦", eyebrow:"CAPÍTULO 2 · PRIMERA LUZ", title:"Nacen las primeras estrellas", text:"La gravedad concentró hidrógeno y helio hasta encender las primeras estrellas. En sus núcleos comenzaron a formarse elementos más pesados." },
  { age:2.2, view:"localgroup", icon:"◎", eyebrow:"CAPÍTULO 3 · ESTRUCTURA", title:"Galaxias y red cósmica", text:"Las galaxias crecieron mediante fusiones y formación estelar, organizándose en grupos conectados por filamentos de materia." },
  { age:6.8, view:"galaxy", icon:"✧", eyebrow:"CAPÍTULO 4 · VÍA LÁCTEA", title:"Nuestro hogar galáctico", text:"La Vía Láctea desarrolló brazos espirales, una barra central y cientos de miles de millones de estrellas." },
  { age:9.25, view:"solar", icon:"☀", eyebrow:"CAPÍTULO 5 · 4,6 Ga ATRÁS", title:"Se forma el Sistema Solar", text:"Una nube de gas y polvo colapsó. El Sol se encendió y el material restante formó planetas, lunas, asteroides y cometas." },
  { age:13.8, view:"earth", icon:"⊕", eyebrow:"CAPÍTULO 6 · PRESENTE", title:"La Tierra observa el cosmos", text:"Desde un pequeño mundo oceánico, la materia del universo desarrolló la capacidad de estudiar su propio origen." },
  { age:13.8, view:"blackhole", icon:"●", eyebrow:"EPÍLOGO · FRONTERAS", title:"Los límites de la física", text:"Los agujeros negros unen gravedad, espacio y tiempo en condiciones extremas. Siguen siendo laboratorios naturales para las preguntas más profundas." }
];

function showToast(message, duration=2300){
  toast.textContent=message;toast.classList.add("visible");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("visible"),duration);
}

function setIntroProgress(value){
  introProgressValue=THREE.MathUtils.clamp(value,0,1);
  document.documentElement.style.setProperty("--intro-progress",introProgressValue.toFixed(3));
  document.documentElement.style.setProperty("--portal-size",`${Math.pow(introProgressValue,1.65)*125}vmax`);
  if(introProgressValue>=.995){
    introComplete=true;scrollIntro.classList.add("completed");sessionStorage.setItem("cosmicIntroSeen","1");
    currentAge=Math.max(currentAge,6.5);updateCosmicState();setCameraPreset("galaxy",false);showToast("Bienvenido a Cosmic Nexus Infinity");
  }
}
if(introComplete){scrollIntro.classList.add("completed");setIntroProgress(1)}else{setIntroProgress(0)}
let introTouchY=0;
scrollIntro.addEventListener("wheel",e=>{e.preventDefault();setIntroProgress(introProgressValue+e.deltaY*.00075)},{passive:false});
scrollIntro.addEventListener("touchstart",e=>{introTouchY=e.touches[0].clientY},{passive:true});
scrollIntro.addEventListener("touchmove",e=>{const y=e.touches[0].clientY;setIntroProgress(introProgressValue+(introTouchY-y)*.004);introTouchY=y;e.preventDefault()},{passive:false});
document.querySelector("#skipIntro").addEventListener("click",()=>setIntroProgress(1));

function togglePanel(panel){
  for(const candidate of [searchPanel,sciencePanel,storyPanel]) if(candidate!==panel) candidate.classList.add("hidden");
  panel.classList.toggle("hidden");
  if(panel===searchPanel&&!panel.classList.contains("hidden")){setTimeout(()=>searchInput.focus(),50);renderSearchResults("")}
}
document.querySelector("#searchBtn").addEventListener("click",()=>togglePanel(searchPanel));
document.querySelector("#labBtn").addEventListener("click",()=>togglePanel(sciencePanel));
document.querySelector("#storyBtn").addEventListener("click",()=>togglePanel(storyPanel));
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>document.querySelector(`#${btn.dataset.close}`).classList.add("hidden")));

const VIEW_SEARCH = [
  {name:"Universo observable",type:"Vista",view:"universe",icon:"◉"},{name:"Grupo Local",type:"Vista",view:"localgroup",icon:"◎"},{name:"Vía Láctea",type:"Vista",view:"galaxy",icon:"✦"},{name:"Sistema Solar",type:"Vista",view:"solar",icon:"☀"},{name:"Órbita terrestre",type:"Vista",view:"surface",icon:"⊕"},{name:"Agujero negro",type:"Vista",view:"blackhole",icon:"●"}
];
function searchEntries(){
  const objects=selectableObjects.map(object=>({name:object.userData.name||object.name||"Objeto",type:object.userData.type||"Objeto celeste",object,icon:object===sun?"☀":object.userData.catalog?"✦":"●"}));
  return [...VIEW_SEARCH,...objects];
}
function renderSearchResults(query){
  const q=query.trim().toLocaleLowerCase("es");
  const entries=searchEntries().filter(e=>!q||`${e.name} ${e.type}`.toLocaleLowerCase("es").includes(q)).slice(0,12);
  searchResults.innerHTML=entries.map((e,i)=>`<button class="search-result" data-result="${i}"><span class="result-icon">${e.icon}</span><span><b>${e.name}</b><small>${e.type}</small></span><em>${e.view?"VIAJAR":"ENFOCAR"}</em></button>`).join("")||`<div class="search-result"><span class="result-icon">?</span><span><b>Sin resultados</b><small>Prueba otro nombre</small></span></div>`;
  searchResults.querySelectorAll("[data-result]").forEach((button)=>button.addEventListener("click",()=>{
    const entry=entries[Number(button.dataset.result)];
    searchPanel.classList.add("hidden");
    if(entry.view){setScale(entry.view)}else if(entry.object){currentAge=UNIVERSE_AGE;updateCosmicState();selectObject(entry.object);focusOnObject(entry.object)}
  }));
}
searchInput.addEventListener("input",()=>renderSearchResults(searchInput.value));

function setScale(name){
  currentScale=name;
  document.querySelectorAll("[data-scale]").forEach(b=>b.classList.toggle("active",b.dataset.scale===name));
  document.querySelector("#scaleTelemetry").textContent=({universe:"Cosmológica",localgroup:"Intergaláctica",galaxy:"Galáctica",solar:"Planetaria",earth:"Orbital",surface:"Órbita baja",blackhole:"Relativista"})[name]||name;
  if(name==="earth"||name==="surface"){
    currentAge=UNIVERSE_AGE;updateCosmicState();selectObject(earthSystem.planet);focusOnObject(earthSystem.planet);
    if(name==="surface") setTimeout(()=>startCameraFlight(objectWorldPosition(earthSystem.planet).add(new THREE.Vector3(.55,.28,.55)),objectWorldPosition(earthSystem.planet),1.7),150);
  }else setCameraPreset(name);
}
document.querySelectorAll("[data-scale]").forEach(button=>button.addEventListener("click",()=>setScale(button.dataset.scale)));

// Lab controls
const habitableToggle=document.querySelector("#habitableToggle");
const gravityToggle=document.querySelector("#gravityToggle");
const vectorsToggle=document.querySelector("#vectorsToggle");
const orbitsToggle=document.querySelector("#orbitsToggle");
const autoQualityToggle=document.querySelector("#autoQualityToggle");
habitableToggle.addEventListener("change",()=>{habitableZone.visible=habitableInner.visible=habitableOuter.visible=habitableToggle.checked;showToast(habitableToggle.checked?"Zona habitable activada":"Zona habitable ocultada")});
gravityToggle.addEventListener("change",()=>gravityField.visible=gravityToggle.checked);
vectorsToggle.addEventListener("change",()=>orbitalVectors.visible=vectorsToggle.checked);
orbitsToggle.addEventListener("change",()=>planetSystems.forEach(s=>s.orbitLine.visible=orbitsToggle.checked));
autoQualityToggle.addEventListener("change",()=>{autoQualityEnabled=autoQualityToggle.checked;showToast(autoQualityEnabled?"Calidad adaptativa activada":"Calidad adaptativa desactivada")});
document.querySelector("#sunMassRange").addEventListener("input",e=>{sunMassFactor=Number(e.target.value);document.querySelector("#sunMassOutput").textContent=`${sunMassFactor.toFixed(2).replace(".",",")} M☉`;sunLight.intensity=4.1*Math.pow(sunMassFactor,.72)});
document.querySelector("#physicsSpeedRange").addEventListener("input",e=>{physicsSpeedFactor=Number(e.target.value);document.querySelector("#physicsSpeedOutput").textContent=`${physicsSpeedFactor.toFixed(1).replace(".0","")}×`});
document.querySelector("#exposureRange").addEventListener("input",e=>{renderer.toneMappingExposure=Number(e.target.value);document.querySelector("#exposureOutput").textContent=Number(e.target.value).toFixed(2).replace(".",",")});

function launchProbe(){
  currentAge=UNIVERSE_AGE;updateCosmicState();probeActive=true;probe.visible=true;probe.position.set(2.72,.04,0);probeVelocity.set(0,0,1.02*Math.sqrt(sunMassFactor));probeTrailCount=0;probeTrail.geometry.setDrawRange(0,0);selectObject(probe);setCameraPreset("solar",false);showToast("Sonda N-body lanzada");
}
function clearProbe(){probeActive=false;probe.visible=false;probeTrailCount=0;probeTrail.geometry.setDrawRange(0,0);if(selectedObject===probe)selectObject(null);document.querySelector("#probeSpeed").textContent="—";document.querySelector("#probeDistance").textContent="—"}
document.querySelector("#launchProbeBtn").addEventListener("click",launchProbe);document.querySelector("#clearProbeBtn").addEventListener("click",clearProbe);

function detonateSupernova(){
  supernovaTimer=0;supernova.visible=true;supernovaShell.visible=true;bloomPass.strength=1.7;afterimagePass.enabled=true;showToast("Supernova iniciada cerca de Betelgeuse",3200);setCameraPreset("universe",false);startCameraFlight(new THREE.Vector3(-25,38,90),supernova.position,1.8);
}
document.querySelector("#supernovaBtn").addEventListener("click",detonateSupernova);
document.querySelector("#solarStormBtn").addEventListener("click",()=>{solarStormTimer=8;currentAge=UNIVERSE_AGE;updateCosmicState();setCameraPreset("solar",false);showToast("Tormenta solar: actividad coronal elevada",3200)});

function updateStory(){
  const s=STORY_STEPS[storyStep];document.querySelector("#storyIndex").textContent=String(storyStep+1).padStart(2,"0");document.querySelector("#storyIcon").textContent=s.icon;document.querySelector("#storyEyebrow").textContent=s.eyebrow;document.querySelector("#storyTitle").textContent=s.title;document.querySelector("#storyText").textContent=s.text;document.querySelector("#storyProgress").style.width=`${(storyStep+1)/STORY_STEPS.length*100}%`;document.querySelector("#storyPrev").disabled=storyStep===0;document.querySelector("#storyNext").textContent=storyStep===STORY_STEPS.length-1?"Reiniciar":"Siguiente";
  currentAge=s.age;updateCosmicState();setScale(s.view);
}
document.querySelector("#storyNext").addEventListener("click",()=>{storyStep=storyStep===STORY_STEPS.length-1?0:storyStep+1;updateStory()});
document.querySelector("#storyPrev").addEventListener("click",()=>{storyStep=Math.max(0,storyStep-1);updateStory()});updateStory();storyPanel.classList.add("hidden");

// Screenshot capture
function captureScene(){
  composer.render();renderer.domElement.toBlob(blob=>{if(!blob){showToast("No se pudo crear la captura");return}const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`cosmic-nexus-${Date.now()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);showToast("Captura guardada en PNG")},"image/png");
}
document.querySelector("#captureBtn").addEventListener("click",captureScene);
document.querySelector("#telemetryCollapse").addEventListener("click",()=>document.querySelector("#telemetryPanel").classList.toggle("collapsed"));

function updateProbe(delta){
  if(!probeActive)return;
  const dt=Math.min(.018,delta)*physicsSpeedFactor;
  const r=probe.position.length();
  const acceleration=probe.position.clone().multiplyScalar(-1/(r*r*r)).multiplyScalar(1.05*sunMassFactor);
  // Add perturbations from the four giant planets.
  for(const system of planetSystems.filter(s=>["jupiter","saturn","uranus","neptune"].includes(s.data.key))){
    const toPlanet=system.planet.position.clone().sub(probe.position);const dist=Math.max(.08,toPlanet.length());const ratio=PLANET_FACTS[system.data.key].massRatio*55;acceleration.add(toPlanet.multiplyScalar(ratio/(dist*dist*dist)));
  }
  probeVelocity.addScaledVector(acceleration,dt);probe.position.addScaledVector(probeVelocity,dt);probe.lookAt(probe.position.clone().add(probeVelocity));
  if(probeTrailCount<probeTrailMax){probeTrailCount++;}for(let i=probeTrailCount-1;i>0;i--){probeTrailPositions[i*3]=probeTrailPositions[(i-1)*3];probeTrailPositions[i*3+1]=probeTrailPositions[(i-1)*3+1];probeTrailPositions[i*3+2]=probeTrailPositions[(i-1)*3+2];}probeTrailPositions[0]=probe.position.x;probeTrailPositions[1]=probe.position.y;probeTrailPositions[2]=probe.position.z;probeTrail.geometry.attributes.position.needsUpdate=true;probeTrail.geometry.setDrawRange(0,probeTrailCount);
  document.querySelector("#probeSpeed").textContent=`${(probeVelocity.length()*29.8).toFixed(1)} km/s`;document.querySelector("#probeDistance").textContent=`${r.toFixed(2)} UA`;
  if(r>18||r<.5){probeActive=false;showToast(r<.5?"La sonda cayó hacia el Sol":"La sonda abandonó el sistema interior")}
}

function updateAdvancedSystems(delta,time){
  advancedElapsed+=delta;
  auroraGroup.rotation.y+=delta*.18;auroraGroup.children.forEach((r,i)=>r.material.opacity=.17+.13*Math.sin(time*1.7+i));
  solarFlares.rotation.y+=delta*.07;solarFlares.children.forEach((f,i)=>{f.material.opacity=.08+.13*(.5+.5*Math.sin(time*(1.2+i*.08)+i));f.scale.setScalar(1+(solarStormTimer>0?.18*Math.sin(time*8+i):0))});
  if(solarStormTimer>0){solarStormTimer-=delta;sunCorona.material.opacity=.38+.22*(.5+.5*Math.sin(time*8));bloomPass.strength=.95+.35*(.5+.5*Math.sin(time*5));}else if(supernovaTimer<0){sunCorona.material.opacity=.38;if(qualityModes[qualityIndex]!=="MEDIA")bloomPass.strength=qualityModes[qualityIndex]==="ULTRA"?.88:.72}
  for(const {arrow,system} of vectorArrows){const p=system.planet.position;const tangent=new THREE.Vector3(-p.z,0,p.x).normalize();arrow.position.copy(p);arrow.setDirection(tangent);arrow.setLength(Math.max(.28,system.data.radius*1.8),.11,.06)}
  updateProbe(delta);
  if(supernovaTimer>=0){supernovaTimer+=delta;const t=supernovaTimer;const pos=supernovaGeometry.attributes.position.array;for(let i=0;i<supernovaCount;i++){const d=supernovaDirections[i];const speed=.5+seeded(i*2.3)*2.6;const radius=t*speed;pos[i*3]=d.x*radius;pos[i*3+1]=d.y*radius;pos[i*3+2]=d.z*radius}supernovaGeometry.attributes.position.needsUpdate=true;supernovaMaterial.opacity=Math.max(0,1-t/7);supernovaMaterial.size=.2+Math.min(1,t)*.8;supernovaShell.scale.setScalar(1+t*2.8);supernovaShell.material.opacity=Math.max(0,.48-t*.07);if(t>7){supernovaTimer=-1;supernova.visible=false;supernovaShell.visible=false;afterimagePass.enabled=flyMode;bloomPass.strength=qualityModes[qualityIndex]==="ULTRA"?.88:.72}}
  // Telemetry and adaptive quality.
  document.querySelector("#cameraDistanceTelemetry").textContent=`${camera.position.distanceTo(orbitControls.target).toFixed(1)} u`;document.querySelector("#trackingTelemetry").textContent=followObject&&selectedObject?(selectedObject.userData.name||"Objeto"):"Ninguno";document.querySelector("#engineTelemetry").textContent=renderer.capabilities.isWebGL2?"WebGL 2 · PBR":"WebGL · Compatibilidad";
  if(autoQualityEnabled&&performance.now()-lastAutoQualityChange>6500){const fps=Number(fpsValue.textContent)||60;if(fps<38&&qualityIndex<2){qualityIndex++;applyQuality();lastAutoQualityChange=performance.now();showToast(`Calidad adaptada a ${qualityModes[qualityIndex]}`)}else if(fps>57&&qualityIndex>0){qualityIndex--;applyQuality();lastAutoQualityChange=performance.now();showToast(`Calidad elevada a ${qualityModes[qualityIndex]}`)}}
}


function updateBigBangState() {
  const progress = clamp01(currentAge / .55);
  const opacity = 1 - smoothstep(.18, .66, currentAge);
  bigBangGroup.visible = opacity > .002;
  bigBangCore.material.opacity = opacity;
  bigBangCore.scale.setScalar(.75 + progress * 2.2);
  bangLight.intensity = opacity * 30;
  bangMaterial.opacity = opacity;
  bangMaterial.size = .16 + (1 - progress) * .62;
  const positions = bangGeometry.attributes.position.array;
  const spread = 1.2 + Math.pow(progress, .56) * 48;
  for (let i = 0; i < bangCount; i++) {
    const d = bangDirections[i];
    const variation = .38 + seeded(i * 1.91) * .9;
    positions[i * 3] = d.x * spread * variation;
    positions[i * 3 + 1] = d.y * spread * variation;
    positions[i * 3 + 2] = d.z * spread * variation;
  }
  bangGeometry.attributes.position.needsUpdate = true;
}
function updateCosmicState() {
  currentAge = THREE.MathUtils.clamp(currentAge, 0, UNIVERSE_AGE);
  timelineInput.value = String(currentAge);
  const { index, era } = getEra(currentAge);
  eraNumber.textContent = `ERA ${String(index + 1).padStart(2, "0")} / ${String(ERAS.length).padStart(2, "0")}`;
  eraTitle.textContent = era.title;
  eraDescription.textContent = era.description;
  structureMetric.textContent = era.structure;
  ageMetric.textContent = formatAge(currentAge);
  lookbackMetric.textContent = currentAge >= 13.795 ? "Presente" : formatAge(UNIVERSE_AGE - currentAge);
  ageReadout.textContent = formatAge(currentAge);
  if (previousEra !== index) {
    eraTitle.animate([{ opacity: .25, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 320, easing: "ease-out" });
    previousEra = index;
  }
  updateBigBangState();
  deepStars.material.uniforms.uOpacity.value = smoothstep(.3, 1.2, currentAge) * .92;
  nearStars.material.uniforms.uOpacity.value = smoothstep(.45, 1.5, currentAge);
  setGroupOpacity(galaxy, smoothstep(.85, 2.8, currentAge));
  setGroupOpacity(andromeda, smoothstep(1.1, 3.0, currentAge));
  setGroupOpacity(triangulum, smoothstep(1.2, 3.1, currentAge));
  setGroupOpacity(filamentGroup, smoothstep(2, 6, currentAge));
  nebula.material.opacity = smoothstep(.55, 2.2, currentAge) * .18;
  setGroupOpacity(blackHoleGroup, smoothstep(1.8, 3.0, currentAge));
  const solarOpacity = smoothstep(SOLAR_FORMATION, SOLAR_FORMATION + .7, currentAge);
  setGroupOpacity(solarSystem, solarOpacity);
  lensflare.visible = solarOpacity > .15;
}
function setPlaying(value) {
  playing = value;
  playBtn.textContent = playing ? "❚❚" : "▶";
}

// -----------------------------------------------------------------------------
// Quality presets
// -----------------------------------------------------------------------------
const qualityModes = ["ULTRA", "ALTA", "MEDIA"];
let qualityIndex = 0;
function applyQuality() {
  const mode = qualityModes[qualityIndex];
  qualityBtn.textContent = mode;
  if (mode === "ULTRA") {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    bloomPass.enabled = true;
    bloomPass.strength = .88;
    renderer.shadowMap.enabled = true;
    nebula.visible = true;
  } else if (mode === "ALTA") {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
    bloomPass.enabled = true;
    bloomPass.strength = .72;
    renderer.shadowMap.enabled = true;
    nebula.visible = true;
  } else {
    renderer.setPixelRatio(1);
    bloomPass.enabled = false;
    renderer.shadowMap.enabled = false;
    nebula.visible = false;
  }
  deepStars.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  nearStars.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  composer.setSize(innerWidth, innerHeight);
}

// -----------------------------------------------------------------------------
// UI events
// -----------------------------------------------------------------------------
document.querySelectorAll(".camera-dock [data-view]").forEach((button) => button.addEventListener("click", () => { currentScale = button.dataset.view; setCameraPreset(button.dataset.view); }));
playBtn.addEventListener("click", () => {
  if (currentAge >= UNIVERSE_AGE && !playing) currentAge = 0;
  setPlaying(!playing);
  updateCosmicState();
});
resetBtn.addEventListener("click", () => {
  setPlaying(false);
  currentAge = 0;
  selectObject(null);
  setCameraPreset("universe", false);
  updateCosmicState();
});
timelineInput.addEventListener("input", () => {
  currentAge = Number(timelineInput.value);
  setPlaying(false);
  updateCosmicState();
});
speedSelect.addEventListener("change", () => playbackSpeed = Number(speedSelect.value));
focusSelected.addEventListener("click", () => focusOnObject(selectedObject));
followSelected.addEventListener("click", () => {
  if (!selectedObject) return;
  followObject = !followObject;
  followSelected.textContent = followObject ? "Dejar de seguir" : "Seguir";
});
clearSelectionBtn.addEventListener("click", () => selectObject(null));
labelsBtn.addEventListener("click", () => {
  labelsBtn.classList.toggle("active");
  labelRenderer.domElement.style.display = labelsBtn.classList.contains("active") ? "block" : "none";
});
audioBtn.addEventListener("click", toggleAudio);
qualityBtn.addEventListener("click", () => { qualityIndex = (qualityIndex + 1) % qualityModes.length; applyQuality(); });
fullscreenBtn.addEventListener("click", async () => {
  if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
  else await document.exitFullscreen();
});
flyBtn.addEventListener("click", () => {
  flyMode = !flyMode;
  tourMode = false;
  tourBtn.classList.remove("active");
  orbitControls.enabled = !flyMode;
  flyControls.enabled = flyMode;
  afterimagePass.enabled = flyMode;
  flyBtn.classList.toggle("active", flyMode);
  viewMetric.textContent = flyMode ? "Vuelo libre" : CAMERA_PRESETS[activeView].label;
});
tourBtn.addEventListener("click", () => {
  tourMode = !tourMode;
  tourTimer = 0;
  tourIndex = 0;
  flyMode = false;
  flyControls.enabled = false;
  orbitControls.enabled = true;
  flyBtn.classList.remove("active");
  tourBtn.classList.toggle("active", tourMode);
  if (tourMode) setCameraPreset(["universe", "galaxy", "solar", "earth", "blackhole"][tourIndex]);
});
document.querySelector("#collapseInfo").addEventListener("click", () => infoPanel.classList.toggle("collapsed"));
document.querySelector("#helpBtn").addEventListener("click", () => helpPanel.classList.toggle("hidden"));
document.querySelector("#closeHelp").addEventListener("click", () => helpPanel.classList.add("hidden"));

addEventListener("keydown", (event) => {
  if (event.code === "Space" && !event.repeat) {
    event.preventDefault();
    setPlaying(!playing);
  }
  const map = { Digit1: "universe", Digit2: "galaxy", Digit3: "solar", Digit4: "earth", Digit5: "blackhole" };
  if (map[event.code]) setCameraPreset(map[event.code]);
  if (event.code === "Escape") {
    helpPanel.classList.add("hidden");
    searchPanel.classList.add("hidden");
    sciencePanel.classList.add("hidden");
    storyPanel.classList.add("hidden");
    selectObject(null);
  }
  if ((event.ctrlKey || event.metaKey) && event.code === "KeyK") { event.preventDefault(); togglePanel(searchPanel); }
  if (event.code === "KeyL") togglePanel(sciencePanel);
  if (event.code === "KeyC") captureScene();
});

if (innerWidth <= 820) infoPanel.classList.add("collapsed");

// -----------------------------------------------------------------------------
// Animation
// -----------------------------------------------------------------------------
let elapsed = 0;
let fpsAccumulator = 0;
let fpsFrames = 0;
let fpsLast = performance.now();
const cometTrailHistory = Array.from({ length: trailCount }, () => new THREE.Vector3());

function updatePlanetOrbits(time) {
  const solarProgress = smoothstep(SOLAR_FORMATION, SOLAR_FORMATION + .6, currentAge);
  for (let i = 0; i < planetSystems.length; i++) {
    const system = planetSystems[i];
    const data = system.data;
    const angularSpeed = .22 * Math.sqrt(sunMassFactor) / Math.sqrt(Math.max(.2, data.period));
    const theta = system.phase + time * angularSpeed * solarProgress;
    const a = data.semiMajor;
    const b = a * Math.sqrt(1 - data.eccentricity * data.eccentricity);
    system.planet.position.set(Math.cos(theta) * a - a * data.eccentricity, 0, Math.sin(theta) * b);
    system.planet.rotation.y += .0025 / Math.max(.3, Math.abs(data.rotation));
    if (system.clouds) system.clouds.rotation.y += data.key === "earth" ? .0009 : -.0005;
  }
  moonOrbit.rotation.y = time * 1.2;
  moon.rotation.y = time * .12;
  for (const moonSystem of jovianMoons) moonSystem.pivot.rotation.y = time * moonSystem.speed;
  asteroidBelt.rotation.y = time * .008;
  kuiperBelt.rotation.y = -time * .002;
}
function updateComet(time) {
  const theta = time * .14;
  const a = 10.7;
  const b = 3.5;
  const x = Math.cos(theta) * a - 2.2;
  const z = Math.sin(theta) * b;
  const y = Math.sin(theta * .53) * 1.4;
  cometGroup.position.set(x, y, z);
  cometGroup.rotation.y += .012;
  cometTrailHistory.pop();
  cometTrailHistory.unshift(cometGroup.position.clone());
  const positions = cometTrail.geometry.attributes.position.array;
  for (let i = 0; i < trailCount; i++) {
    positions[i * 3] = cometTrailHistory[i].x;
    positions[i * 3 + 1] = cometTrailHistory[i].y;
    positions[i * 3 + 2] = cometTrailHistory[i].z;
  }
  cometTrail.geometry.attributes.position.needsUpdate = true;
}
function updateFollowCamera() {
  if (!followObject || !selectedObject || cameraFlight || flyMode) return;
  const target = objectWorldPosition(selectedObject);
  const offset = camera.position.clone().sub(orbitControls.target);
  orbitControls.target.lerp(target, .08);
  camera.position.lerp(target.clone().add(offset), .08);
}
function updateTour(delta) {
  if (!tourMode) return;
  tourTimer += delta;
  if (tourTimer > 7.5) {
    tourTimer = 0;
    tourIndex = (tourIndex + 1) % 5;
    setCameraPreset(["universe", "galaxy", "solar", "earth", "blackhole"][tourIndex]);
  }
}
function updateHud(now) {
  fpsFrames++;
  if (now - fpsLast >= 500) {
    fpsValue.textContent = String(Math.round(fpsFrames * 1000 / (now - fpsLast)));
    drawValue.textContent = String(renderer.info.render.calls);
    objectValue.textContent = String(renderer.info.memory.geometries);
    fpsFrames = 0;
    fpsLast = now;
  }
}

function animate() {
  const delta = Math.min(clock.getDelta(), .05);
  elapsed += delta;
  if (playing) {
    currentAge += delta * playbackSpeed;
    if (currentAge >= UNIVERSE_AGE) {
      currentAge = UNIVERSE_AGE;
      setPlaying(false);
    }
    updateCosmicState();
  }
  for (const uniform of animatedUniforms) uniform.value = elapsed;
  sun.rotation.y += delta * .08;
  sunCorona.material.rotation = elapsed * .03;
  galaxy.rotation.y += delta * .007;
  andromeda.rotation.y -= delta * .0025;
  triangulum.rotation.y += delta * .0035;
  nearStars.rotation.y -= delta * .0018;
  deepStars.rotation.y += delta * .0008;
  nebula.rotation.y += delta * .0014;
  filamentGroup.rotation.y += delta * .0007;
  blackHoleGroup.rotation.y += delta * .008;
  accretionDisk.rotation.z += delta * .09;
  photonRing.rotation.z -= delta * .035;
  updatePlanetOrbits(elapsed * physicsSpeedFactor);
  updateComet(elapsed * physicsSpeedFactor);
  updateAdvancedSystems(delta, elapsed);
  updateNexusRealCatalog(delta, elapsed);
  updateCameraFlight(delta);
  updateFollowCamera();
  updateTour(delta);
  if (flyMode) flyControls.update(delta);
  else orbitControls.update();

  if (renderer.xr.isPresenting) renderer.render(scene, camera);
  else composer.render(delta);
  if (!renderer.xr.isPresenting && labelsBtn.classList.contains("active")) labelRenderer.render(scene, camera);
  updateHud(performance.now());
}
renderer.setAnimationLoop(animate);

// -----------------------------------------------------------------------------
// Resize and initialization
// -----------------------------------------------------------------------------
function onResize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  labelRenderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  outlinePass.resolution.set(innerWidth, innerHeight);
  deepStars.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  nearStars.material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
}
addEventListener("resize", onResize);

updateCosmicState();
applyQuality();
objectValue.textContent = String(selectableObjects.length);

// LoadingManager can finish before all JavaScript initialization. This fallback
// keeps the app usable even if a browser serves a texture from cache instantly.
setTimeout(() => loadingScreen.classList.add("hidden"), 7000);

