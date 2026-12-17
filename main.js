import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// =====================================================================
// 120 LANGUAGES — index 0 = English, index 1 = Bangla
// =====================================================================
const LANGUAGES = [
  'I love you', 'আমি তোমাকে ভালোবাসি', 'Te quiero', "Je t'aime",
  'Ich liebe dich', 'Ti amo', 'Eu te amo', 'Я тебя люблю',
  '愛してる', '사랑해', '我爱你', '我愛你',
  'أحبك', 'मैं तुमसे प्यार करता हूँ', 'Seni seviyorum', 'Ik hou van je',
  'Kocham cię', 'Jag älskar dig', 'Jeg elsker deg', 'Jeg elsker dig',
  'Rakastan sinua', "Σ' αγαπώ", 'Miluji tě', 'Szeretlek',
  'Te iubesc', 'Я тебе кохаю', 'אני אוהב אותך', 'ฉันรักเธอ',
  'Anh yêu em', 'Aku cinta kamu', 'Saya cintakan awak', 'Mahal kita',
  'Nakupenda', 'دوستت دارم', 'میں تم سے پیار کرتا ہوں', 'நான் உன்னை காதலிக்கிறேன்',
  'నేను నిన్ను ప్రేమిస్తున్నాను', 'मी तुझ्यावर प्रेम करतो', 'હું તને પ્રેમ કરું છું', 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ',
  'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', 'म तिमीलाई माया गर्छु', 'මම ඔයාට ආදරෙයි',
  'ချစ်တယ်', 'ខ្ញុំស្រលាញ់អ្នក', 'ຂ້ອຍຮັກເຈົ້າ', 'Ég elska þig',
  'Is breá liom tú', "Rwy'n dy garu di", 'Tha gaol agam ort', 'Maite zaitut',
  "T'estimo", 'Quérote', 'Volim te', 'Волим те',
  'Обичам те', 'Ľúbim ťa', 'Ljubim te', 'Aš tave myliu',
  'Es tevi mīlu', 'Ma armastan sind', 'Të dua', 'Те сакам',
  'Ja te volim', 'Я цябе кахаю', 'მე შენ მიყვარხარ', 'Ես քեզ սիրում եմ',
  'Səni sevirəm', 'Мен сені сүйемін', 'Men seni sevaman', 'Би чамд хайртай',
  'ང་ཁྱེད་རང་ལ་དགའ་པོ་ཡོད།', 'እወድሃለሁ', 'Mo nifẹ rẹ', "Ahụrụ m gị n'anya",
  'Ina sonka', 'Ngiyakuthanda', 'Ndiyakuthanda', 'Ek is lief vir jou',
  'Waan ku jeclahay', 'Tiako ianao', 'Aloha au ia ʻoe', 'Kei te aroha au ki a koe',
  'Ou te alofa ia te oe', 'Palangga ta ka', 'Aku tresna karo kowe', 'Abdi bogoh ka anjeun',
  'Gihigugma ko ikaw', 'Ech hunn dech gär', 'Inħobbok', 'Ti tengu caru',
  "T'amí", 'Ik hâld fan dy', 'איך האב דיך ליב', 'Mi amas vin',
  'Te adoro', 'Φιλῶ σε', 'त्वां कामयामि', 'Nalingi yo',
  'Ndagukunda', 'Ndinokuda', 'Ke a go rata', 'Aroha ana ahau ki a koe',
  'Me dɔ wo', 'Nop naa la', "N'b'i fɛ", 'Mi yiɗi ma',
  'የፍቅረኪ እየ', 'Sin jaalladha', 'Munakuyki', 'Che ahayhu nde',
  'Nimitztlazohtla', 'Ayóó ánóshní', 'ᎬᎨᏳᎢ', 'Asavakkit',
  'ᓇᒡᓕᒋᕙᒋᑦ', 'بحبك', 'كنبغيك', 'Mwen renmen ou'
];

// =====================================================================
// CONFIG
// =====================================================================
const ALONG_PER_PETAL  = 4;
const ACROSS_PER_PETAL = 10;

const FLOWER_Y = 1.55;
const ROTATION_SPEED = 0.20;
const CINEMATIC_END = 20.5;

// Atlas layout: 8 cols x 16 rows = 4096 x 2048 power-of-two
const ATLAS_COLS = 8;
const ATLAS_ROWS = 16;
const ATLAS_CELL_W = 512;
const ATLAS_CELL_H = 128;
const ATLAS_ASPECT = ATLAS_CELL_W / ATLAS_CELL_H; // 4.0

// =====================================================================
// STATE
// =====================================================================
let scene, camera, renderer, composer, glitchPass, controls;
let roseGroup, flower, sepals = [];
let atlasTex;
let clock;
let elapsed = 0;
let mode = 'cinematic';
let glitchIntensity = 0;
let introComplete = false;
const curlUniform = { value: 0 };

const CAMERA_KEYS = [
  { t: 0.0,  pos: [0.0,  1.45, 6.80], target: [0.0, 0.90, 0.0] },
  { t: 2.0,  pos: [0.25, 1.45, 6.45], target: [0.0, 0.95, 0.0] },
  { t: 5.8,  pos: [0.45, 1.65, 5.10], target: [0.0, 1.24, 0.0] },
  { t: 7.8,  pos: [0.15, 1.60, 5.15], target: [0.0, 1.34, 0.0] },
  { t: 9.5,  pos: [1.30, 1.95, 2.85], target: [0.15, 1.66, 0.05] },
  { t: 11.5, pos: [1.55, 2.00, 1.75], target: [0.10, 1.72, 0.10] },
  { t: 14.5, pos: [-1.45, 1.80, 2.00], target: [0.0, 1.64, 0.0] },
  { t: 17.2, pos: [-0.95, 1.65, 3.70], target: [0.0, 1.35, 0.0] },
  { t: 20.5, pos: [0.0,  1.45, 6.80], target: [0.0, 0.95, 0.0] }
];

// =====================================================================
// INTRO TYPEWRITER SEQUENCE
// =====================================================================
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function typeText(text, el, speedMs) {
  el.textContent = '';
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    el.textContent += chars[i];
    await sleep(speedMs);
  }
}

async function runIntroSequence() {
  const overlay = document.getElementById('intro-overlay');
  const box = document.getElementById('intro-text');
  const typed = document.getElementById('intro-typed');

  await sleep(500);

  // ---------- Popup 1 ----------
  box.classList.add('visible');
  await typeText("Someone said they won't accept any flowers......", typed, 55);
  await sleep(1500);

  box.classList.remove('visible');
  box.classList.add('fade-out');
  await sleep(1150);

  // ---------- Popup 2 ----------
  typed.textContent = '';
  box.classList.remove('fade-out');
  await sleep(250);
  box.classList.add('visible');

  await typeText("What about now??", typed, 70);
  await sleep(1600);

  box.classList.remove('visible');
  box.classList.add('fade-out');
  await sleep(1150);

  // ---------- Finish intro ----------
  overlay.style.opacity = '0';
  overlay.style.pointerEvents = 'none';
  await sleep(650);
  overlay.style.display = 'none';

  const ui = document.querySelector('.ui');
  if (ui) ui.classList.add('show');

  introComplete = true;
}

// =====================================================================
// INIT
// =====================================================================
async function init() {
  await document.fonts.ready;
  try {
    await Promise.all([
      document.fonts.load('700 80px "Noto Sans Bengali"', 'আমি তোমাকে ভালোবাসি'),
      document.fonts.load('700 80px "Noto Sans"', 'I love you')
    ]);
  } catch (e) { /* continue with fallback fonts */ }

  const stage = document.getElementById('stage');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.03,
    120
  );
  camera.position.set(...CAMERA_KEYS[0].pos);
  camera.lookAt(...CAMERA_KEYS[0].target);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.touchAction = 'none';
  stage.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));

  const hemi = new THREE.HemisphereLight(0xffeef6, 0x3a5c34, 0.75);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe6f0, 1.85);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff9ec8, 1.0);
  rimLight.position.set(-5, 3.5, -4);
  scene.add(rimLight);

  const stemLight = new THREE.PointLight(0xffffff, 1.6, 12, 1.2);
  stemLight.position.set(1.5, 0.2, 3.0);
  scene.add(stemLight);

  atlasTex = buildAtlas();

  roseGroup = new THREE.Group();
  scene.add(roseGroup);

  buildFlower();
  buildStemLeavesThorns();

  setupComposer();
  setupControls();

  clock = new THREE.Clock();
  window.addEventListener('resize', onResize);

  const activate = (e) => {
    if (e && e.cancelable && e.type === 'touchstart') e.preventDefault();
    if (!introComplete) return;
    if (mode === 'cinematic') switchToInteractive();
  };
  renderer.domElement.addEventListener('pointerdown', activate);
  renderer.domElement.addEventListener('touchstart', activate, { passive: false });

  animate();

  // Start typewriter intro
  runIntroSequence();
}

// =====================================================================
// HIGH-RES TEXT ATLAS — 4096 x 2048 (8 x 16 cells of 512 x 128)
// =====================================================================
function buildAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * ATLAS_CELL_W;
  canvas.height = ATLAS_ROWS * ATLAS_CELL_H;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  const fontStack =
    '"Noto Sans Bengali", "Bangla Sangam MN", "Kohinoor Bangla", "Noto Sans", "Hiragino Sans", "PingFang SC", "Geeza Pro", sans-serif';

  LANGUAGES.forEach((phrase, i) => {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cx = col * ATLAS_CELL_W + ATLAS_CELL_W / 2;
    const cy = row * ATLAS_CELL_H + ATLAS_CELL_H / 2;

    let fontSize = 76;
    ctx.font = `700 ${fontSize}px ${fontStack}`;
    let w = ctx.measureText(phrase).width;
    const maxW = ATLAS_CELL_W * 0.88;

    if (w > maxW) {
      fontSize = Math.max(24, Math.floor(fontSize * (maxW / w)));
      ctx.font = `700 ${fontSize}px ${fontStack}`;
    }

    const metrics = ctx.measureText(phrase);
    const maxH = ATLAS_CELL_H * 0.76;
    const totalH = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    if (totalH > maxH) {
      const scale = maxH / totalH;
      fontSize = Math.max(20, Math.floor(fontSize * scale));
      ctx.font = `700 ${fontSize}px ${fontStack}`;
    }

    ctx.fillText(phrase, cx, cy);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

// =====================================================================
// ROSE PETAL GEOMETRY MATH
// =====================================================================
function makeSpine(spec, isBud) {
  const N = 48;
  const rArr = new Float32Array(N + 1);
  const yArr = new Float32Array(N + 1);
  const aArr = new Float32Array(N + 1);

  const elev = isBud ? spec.budElev : spec.elevOpen;
  const curveIn = isBud ? spec.budCurveIn : spec.curveInOpen;
  const tipDrop = isBud ? -0.05 : spec.tipDropOpen;
  const length = isBud ? spec.length * 1.12 : spec.length;
  const rStart = isBud ? spec.r0 * 0.36 + 0.018 : spec.r0;
  const yStart = isBud ? -0.14 + spec.r0 * 0.06 : -0.14 + spec.r0 * 0.14;

  let r = rStart;
  let y = yStart;
  const ds = length / N;

  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const alpha =
      elev +
      curveIn * t +
      tipDrop * Math.pow(t, 2.5) +
      0.03 * Math.sin(t * Math.PI * 1.4 + spec.seed);
    rArr[i] = r;
    yArr[i] = y;
    aArr[i] = alpha;
    r += Math.cos(alpha) * ds;
    y += Math.sin(alpha) * ds;
  }
  return { rArr, yArr, aArr, N };
}

function sampleSpine(spine, t) {
  const u = Math.max(0, Math.min(1, t)) * spine.N;
  const i = Math.floor(u);
  const f = u - i;
  const j = Math.min(spine.N, i + 1);
  return {
    r: spine.rArr[i] + (spine.rArr[j] - spine.rArr[i]) * f,
    y: spine.yArr[i] + (spine.yArr[j] - spine.yArr[i]) * f,
    a: spine.aArr[i] + (spine.aArr[j] - spine.aArr[i]) * f
  };
}

function roseSurfacePoint(spec, spine, t, v, isBud) {
  const sp = sampleSpine(spine, t);
  const wrap = isBud ? spec.budWrap : spec.wrapOpen;
  const cup = isBud ? spec.budCup : spec.cupOpen;
  const twist = isBud ? spec.budTwist : 0.0;

  const tClamped = Math.max(0.0001, Math.min(0.9999, t));
  const sinT = Math.sin(Math.PI * tClamped);

  const wProf = 0.13 * (1 - tClamped) + 0.96 * Math.pow(sinT, 0.46);

  const halfW = spec.width * 0.5 * wProf;
  const u = v * halfW;

  const rNorm = Math.max(sp.r, 0.15);
  const phiLocal = (u / rNorm) * wrap;
  const totalAngle = spec.azimuth + phiLocal + twist * t;

  const nR = -Math.sin(sp.a);
  const nY = Math.cos(sp.a);

  const cupEnvelope = 0.35 + 0.65 * sinT;
  const cupDisp = cup * (v * v) * spec.width * 0.34 * cupEnvelope;

  const ruffleAmp = isBud ? 0.006 : 0.04;
  const ruffle =
    ruffleAmp *
    Math.sin(v * Math.PI * 1.4 + spec.seed * 2.0) *
    Math.pow(tClamped, 2.8) *
    (0.4 + 0.6 * Math.abs(v));

  const rPos = Math.max(0.012, sp.r + cupDisp * nR * 0.95);
  const yPos = sp.y + cupDisp * nY + ruffle;

  return [
    rPos * Math.cos(totalAngle),
    yPos,
    rPos * Math.sin(totalAngle)
  ];
}

function computePetalFrame(spec, spine, t, v, isBud) {
  const p = roseSurfacePoint(spec, spine, t, v, isBud);

  const t1 = Math.min(0.98, t + 0.012);
  const t0 = Math.max(0.01, t - 0.012);
  const pt = roseSurfacePoint(spec, spine, t1, v, isBud);
  const pt0 = roseSurfacePoint(spec, spine, t0, v, isBud);

  let tanT = [pt[0] - pt0[0], pt[1] - pt0[1], pt[2] - pt0[2]];
  let lT = Math.hypot(tanT[0], tanT[1], tanT[2]);
  if (lT < 1e-5) tanT = [0, 1, 0];
  else tanT = [tanT[0] / lT, tanT[1] / lT, tanT[2] / lT];

  const v1 = Math.min(0.98, v + 0.03);
  const v0 = Math.max(-0.98, v - 0.03);
  const pv = roseSurfacePoint(spec, spine, t, v1, isBud);
  const pv0 = roseSurfacePoint(spec, spine, t, v0, isBud);

  let tanV = [pv[0] - pv0[0], pv[1] - pv0[1], pv[2] - pv0[2]];
  let lV = Math.hypot(tanV[0], tanV[1], tanV[2]);
  if (lV < 1e-5) tanV = [-Math.sin(spec.azimuth), 0, Math.cos(spec.azimuth)];
  else tanV = [tanV[0] / lV, tanV[1] / lV, tanV[2] / lV];

  const dot = tanV[0] * tanT[0] + tanV[1] * tanT[1] + tanV[2] * tanT[2];
  tanV = [
    tanV[0] - tanT[0] * dot,
    tanV[1] - tanT[1] * dot,
    tanV[2] - tanT[2] * dot
  ];
  lV = Math.hypot(tanV[0], tanV[1], tanV[2]);
  if (lV < 1e-5) tanV = [0, 0, 1];
  else tanV = [tanV[0] / lV, tanV[1] / lV, tanV[2] / lV];

  const nx = tanV[1] * tanT[2] - tanV[2] * tanT[1];
  const ny = tanV[2] * tanT[0] - tanV[0] * tanT[2];
  const nz = tanV[0] * tanT[1] - tanV[1] * tanT[0];
  const ln = Math.hypot(nx, ny, nz);
  const n = ln < 1e-5 ? [0, 1, 0] : [nx / ln, ny / ln, nz / ln];

  return { p, tanT, tanV, n };
}

// =====================================================================
// BUILD FLOWER — 82 petals in 6 rings
// =====================================================================
function buildFlower() {
  flower = new THREE.Group();
  flower.position.set(0, FLOWER_Y, 0);
  roseGroup.add(flower);

  const D = Math.PI / 180;

  const rings = [
    {
      count: 6, length: 0.44, width: 0.40, r0: 0.035,
      elevOpen: 80 * D, curveInOpen: 0.50, tipDropOpen: -0.12,
      wrapOpen: 0.90, cupOpen: 0.35,
      budElev: 86 * D, budCurveIn: 0.55, budWrap: 1.06, budCup: 0.40
    },
    {
      count: 9, length: 0.64, width: 0.58, r0: 0.075,
      elevOpen: 66 * D, curveInOpen: 0.50, tipDropOpen: -0.30,
      wrapOpen: 0.92, cupOpen: 0.33,
      budElev: 84 * D, budCurveIn: 0.48, budWrap: 1.09, budCup: 0.40
    },
    {
      count: 12, length: 0.86, width: 0.82, r0: 0.14,
      elevOpen: 48 * D, curveInOpen: 0.40, tipDropOpen: -0.55,
      wrapOpen: 0.90, cupOpen: 0.28,
      budElev: 82 * D, budCurveIn: 0.40, budWrap: 1.10, budCup: 0.38
    },
    {
      count: 15, length: 1.06, width: 1.04, r0: 0.23,
      elevOpen: 30 * D, curveInOpen: 0.30, tipDropOpen: -0.78,
      wrapOpen: 0.86, cupOpen: 0.22,
      budElev: 80 * D, budCurveIn: 0.30, budWrap: 1.10, budCup: 0.36
    },
    {
      count: 18, length: 1.28, width: 1.24, r0: 0.32,
      elevOpen: 15 * D, curveInOpen: 0.20, tipDropOpen: -0.92,
      wrapOpen: 0.82, cupOpen: 0.16,
      budElev: 78 * D, budCurveIn: 0.22, budWrap: 1.08, budCup: 0.34
    },
    {
      count: 22, length: 1.48, width: 1.40, r0: 0.41,
      elevOpen: 6 * D, curveInOpen: 0.12, tipDropOpen: -1.00,
      wrapOpen: 0.76, cupOpen: 0.11,
      budElev: 75 * D, budCurveIn: 0.16, budWrap: 1.06, budCup: 0.32
    }
  ];

  const quad = new THREE.PlaneGeometry(1, 1);

  rings.forEach((ring, ringIdx) => {
    const ringNorm = ringIdx / (rings.length - 1);
    const azOffset = ringIdx * 0.38;

    for (let i = 0; i < ring.count; i++) {
      const seed = Math.random() * Math.PI * 2;
      const azimuth =
        (i / ring.count) * Math.PI * 2 +
        azOffset +
        (i % 2) * 0.12 +
        (Math.random() - 0.5) * 0.06;

      const sizeJitter = 0.92 + Math.random() * 0.16;

      const spec = {
        azimuth,
        seed,
        r0: ring.r0,
        length: ring.length * sizeJitter,
        width: ring.width * (0.94 + Math.random() * 0.12),
        elevOpen: ring.elevOpen + (Math.random() - 0.5) * 0.05,
        curveInOpen: ring.curveInOpen + (Math.random() - 0.5) * 0.04,
        tipDropOpen: ring.tipDropOpen + (Math.random() - 0.5) * 0.08,
        wrapOpen: ring.wrapOpen,
        cupOpen: ring.cupOpen + (Math.random() - 0.5) * 0.03,
        budElev: ring.budElev + (Math.random() - 0.5) * 0.04,
        budCurveIn: ring.budCurveIn + (Math.random() - 0.5) * 0.04,
        budWrap: ring.budWrap,
        budCup: ring.budCup,
        budTwist: 1.75 + ringIdx * 0.08
      };

      const spineOpen = makeSpine(spec, false);
      const spineBud  = makeSpine(spec, true);
      const center = roseSurfacePoint(spec, spineOpen, 0.5, 0, false);

      const shell = buildPetalShell(spec, spineOpen, spineBud, center, ringNorm);
      shell.position.set(center[0], center[1], center[2]);
      flower.add(shell);

      const poolSize = ALONG_PER_PETAL * ACROSS_PER_PETAL;
      const pool = [];
      for (let k = 0; k < 6; k++) pool.push(0);
      for (let k = 0; k < 6; k++) pool.push(1);
      while (pool.length < poolSize) {
        pool.push(Math.floor(Math.random() * LANGUAGES.length));
      }
      for (let j = pool.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [pool[j], pool[k]] = [pool[k], pool[j]];
      }

      const textMesh = buildPetalText(
        spec, spineOpen, spineBud, center, ringNorm, pool, quad
      );
      textMesh.position.set(center[0], center[1], center[2]);
      flower.add(textMesh);
    }
  });

  // ---------- Receptacle: soft glowing green shell + green text ----------
  const recCenterY = -0.13;
  const recShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.116, 20, 14),
    makeGreenShellMaterial(0.48, true)
  );
  recShell.scale.set(1, 0.85, 1);
  recShell.position.set(0, recCenterY, 0);
  flower.add(recShell);

  const recText = buildReceptacleText();
  recText.position.set(0, recCenterY, 0);
  flower.add(recText);

  // ---------- 5 Sepals: sculpted glowing green shells + green text ----------
  const openAngles = [-0.26, -0.38, -0.30, -0.42, -0.28];
  const budAngles  = [1.15, 1.00, 1.10, 0.95, 1.05];

  for (let i = 0; i < 5; i++) {
    const az = (i / 5) * Math.PI * 2 + 0.35;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(az) * 0.045, -0.14, Math.sin(az) * 0.045);

    const sepalLen = 0.58 + (i % 2) * 0.06;
    const sepalHalfW = 0.115;

    const shell = new THREE.Mesh(
      buildLeafShellGeometry(sepalLen, sepalHalfW),
      makeGreenShellMaterial(0.42, false)
    );
    pivot.add(shell);

    const textMesh = buildLeafText(sepalLen, sepalHalfW, 4, 2);
    textMesh.position.z += 0.006;
    pivot.add(textMesh);

    pivot.userData.az = az;
    pivot.userData.openElev = openAngles[i];
    pivot.userData.budElev = budAngles[i];
    pivot.rotation.set(0, -az, openAngles[i]);

    flower.add(pivot);
    sepals.push(pivot);
  }
}

// =====================================================================
// PINK PETAL SHELL (soft glowing backing)
// =====================================================================
function buildPetalShell(spec, spineOpen, spineBud, center, ringNorm) {
  const TN = 16;
  const VN = 10;
  const count = (TN + 1) * (VN + 1);

  const positions = new Float32Array(count * 3);
  const posBud    = new Float32Array(count * 3);
  const normals   = new Float32Array(count * 3);
  const normBud   = new Float32Array(count * 3);
  const ringT     = new Float32Array(count * 2);

  let idx = 0;
  for (let it = 0; it <= TN; it++) {
    const t = Math.max(0.01, Math.min(0.985, it / TN));
    for (let iv = 0; iv <= VN; iv++) {
      const v = (iv / VN) * 2 - 1;

      const fO = computePetalFrame(spec, spineOpen, t, v, false);
      const fB = computePetalFrame(spec, spineBud,  t, v, true);

      positions[idx * 3]     = fO.p[0] - center[0];
      positions[idx * 3 + 1] = fO.p[1] - center[1];
      positions[idx * 3 + 2] = fO.p[2] - center[2];

      posBud[idx * 3]     = fB.p[0] - center[0];
      posBud[idx * 3 + 1] = fB.p[1] - center[1];
      posBud[idx * 3 + 2] = fB.p[2] - center[2];

      normals[idx * 3]     = fO.n[0];
      normals[idx * 3 + 1] = fO.n[1];
      normals[idx * 3 + 2] = fO.n[2];

      normBud[idx * 3]     = fB.n[0];
      normBud[idx * 3 + 1] = fB.n[1];
      normBud[idx * 3 + 2] = fB.n[2];

      ringT[idx * 2]     = ringNorm;
      ringT[idx * 2 + 1] = t;

      idx++;
    }
  }

  const indices = [];
  for (let it = 0; it < TN; it++) {
    for (let iv = 0; iv < VN; iv++) {
      const a = it * (VN + 1) + iv;
      const b = a + 1;
      const c = a + (VN + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal',   new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('aPosBud',  new THREE.BufferAttribute(posBud, 3));
  geo.setAttribute('aNormBud', new THREE.BufferAttribute(normBud, 3));
  geo.setAttribute('aRingT',   new THREE.BufferAttribute(ringT, 2));
  geo.setIndex(indices);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uCurl: curlUniform },
    vertexShader: `
      attribute vec3 aPosBud;
      attribute vec3 aNormBud;
      attribute vec2 aRingT;
      uniform float uCurl;
      varying vec3 vNormalWorld;
      varying vec2 vRingT;

      void main() {
        vec3 p = mix(position, aPosBud, uCurl);
        vec3 n = normalize(mix(normal, aNormBud, uCurl));
        vRingT = aRingT;
        vec4 worldPos = modelMatrix * vec4(p, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * n);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalWorld;
      varying vec2 vRingT;

      void main() {
        vec3 n = normalize(vNormalWorld);
        vec3 lightDir = normalize(vec3(0.45, 0.78, 0.55));
        float ndl = clamp(dot(n, lightDir), 0.0, 1.0);
        float fresnel = pow(1.0 - clamp(abs(n.z), 0.0, 1.0), 1.8);

        vec3 deep  = vec3(0.68, 0.04, 0.27);
        vec3 mid   = vec3(0.96, 0.24, 0.54);
        vec3 light = vec3(1.00, 0.64, 0.82);

        float outer = clamp(vRingT.x * 0.62 + vRingT.y * 0.48, 0.0, 1.0);
        vec3 col = mix(deep, mid, smoothstep(0.0, 0.55, outer));
        col = mix(col, light, smoothstep(0.45, 1.0, outer));

        col *= (0.48 + 0.58 * ndl);
        col += vec3(0.30, 0.08, 0.18) * fresnel;

        gl_FragColor = vec4(col, 0.34);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

// =====================================================================
// PETAL TEXT (crisp high-res instanced text)
// =====================================================================
function buildPetalText(spec, spineOpen, spineBud, center, ringNorm, pool, quadTemplate) {
  const count = ALONG_PER_PETAL * ACROSS_PER_PETAL;

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', quadTemplate.attributes.position.clone());
  geo.setAttribute('uv',       quadTemplate.attributes.uv.clone());
  geo.setIndex(quadTemplate.index.clone());
  geo.instanceCount = count;

  const posOpen  = new Float32Array(count * 3);
  const posBud   = new Float32Array(count * 3);
  const tanTOpen = new Float32Array(count * 3);
  const tanTBud  = new Float32Array(count * 3);
  const tanVOpen = new Float32Array(count * 3);
  const tanVBud  = new Float32Array(count * 3);
  const scales   = new Float32Array(count * 2);
  const uvOff    = new Float32Array(count * 2);
  const uvSize   = new Float32Array(count * 2);
  const ringT    = new Float32Array(count * 2);
  const hues     = new Float32Array(count);

  let idx = 0;
  for (let c = 0; c < ALONG_PER_PETAL; c++) {
    const t = (c + 0.5) / ALONG_PER_PETAL;
    const tClamped = Math.max(0.0001, Math.min(0.9999, t));
    const wProf = 0.13 * (1 - tClamped) + 0.96 * Math.pow(Math.sin(Math.PI * tClamped), 0.46);
    const sizeFactor = Math.max(0.40, wProf);

    for (let r = 0; r < ACROSS_PER_PETAL; r++) {
      const v = ((r + 0.5) / ACROSS_PER_PETAL) * 2 - 1;

      const fO = computePetalFrame(spec, spineOpen, t, v, false);
      const fB = computePetalFrame(spec, spineBud,  t, v, true);

      posOpen[idx * 3]     = fO.p[0] - center[0];
      posOpen[idx * 3 + 1] = fO.p[1] - center[1];
      posOpen[idx * 3 + 2] = fO.p[2] - center[2];

      posBud[idx * 3]     = fB.p[0] - center[0];
      posBud[idx * 3 + 1] = fB.p[1] - center[1];
      posBud[idx * 3 + 2] = fB.p[2] - center[2];

      tanTOpen.set(fO.tanT, idx * 3);
      tanTBud.set(fB.tanT,  idx * 3);
      tanVOpen.set(fO.tanV, idx * 3);
      tanVBud.set(fB.tanV,  idx * 3);

      const scaleY = (spec.width / ACROSS_PER_PETAL) * 0.64 * sizeFactor;
      const scaleX = scaleY * ATLAS_ASPECT;

      scales[idx * 2]     = scaleX;
      scales[idx * 2 + 1] = scaleY;

      const langIdx = pool[idx % pool.length];
      const col = langIdx % ATLAS_COLS;
      const row = Math.floor(langIdx / ATLAS_COLS);

      uvOff[idx * 2]     = col / ATLAS_COLS;
      uvOff[idx * 2 + 1] = row / ATLAS_ROWS;
      uvSize[idx * 2]    = 1 / ATLAS_COLS;
      uvSize[idx * 2 + 1]= 1 / ATLAS_ROWS;

      ringT[idx * 2]     = ringNorm;
      ringT[idx * 2 + 1] = t;
      hues[idx] = Math.random();

      idx++;
    }
  }

  geo.setAttribute('aPosOpen',  new THREE.InstancedBufferAttribute(posOpen, 3));
  geo.setAttribute('aPosBud',   new THREE.InstancedBufferAttribute(posBud, 3));
  geo.setAttribute('aTanTOpen', new THREE.InstancedBufferAttribute(tanTOpen, 3));
  geo.setAttribute('aTanTBud',  new THREE.InstancedBufferAttribute(tanTBud, 3));
  geo.setAttribute('aTanVOpen', new THREE.InstancedBufferAttribute(tanVOpen, 3));
  geo.setAttribute('aTanVBud',  new THREE.InstancedBufferAttribute(tanVBud, 3));
  geo.setAttribute('aScale',    new THREE.InstancedBufferAttribute(scales, 2));
  geo.setAttribute('aUvOffset', new THREE.InstancedBufferAttribute(uvOff, 2));
  geo.setAttribute('aUvSize',   new THREE.InstancedBufferAttribute(uvSize, 2));
  geo.setAttribute('aRingT',    new THREE.InstancedBufferAttribute(ringT, 2));
  geo.setAttribute('aHue',      new THREE.InstancedBufferAttribute(hues, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      atlas: { value: atlasTex },
      uCurl: curlUniform
    },
    vertexShader: `
      attribute vec3 aPosOpen;
      attribute vec3 aPosBud;
      attribute vec3 aTanTOpen;
      attribute vec3 aTanTBud;
      attribute vec3 aTanVOpen;
      attribute vec3 aTanVBud;
      attribute vec2 aScale;
      attribute vec2 aUvOffset;
      attribute vec2 aUvSize;
      attribute vec2 aRingT;
      attribute float aHue;

      uniform float uCurl;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec2 vRingT;
      varying float vHue;

      void main() {
        vUv = aUvOffset + vec2(uv.x, 1.0 - uv.y) * aUvSize;
        vRingT = aRingT;
        vHue = aHue;

        vec3 p  = mix(aPosOpen, aPosBud, uCurl);
        vec3 tT = normalize(mix(aTanTOpen, aTanTBud, uCurl) + vec3(1e-5));
        vec3 tV = normalize(mix(aTanVOpen, aTanVBud, uCurl) + vec3(1e-5));

        tV = normalize(tV - tT * dot(tV, tT) + vec3(1e-6));
        vec3 n = normalize(cross(tV, tT));

        vec3 localPos = p
          + tT * (position.x * aScale.x)
          + tV * (position.y * aScale.y)
          + n * 0.006;

        vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * n);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D atlas;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec2 vRingT;
      varying float vHue;

      void main() {
        vec4 tex = texture2D(atlas, vUv);
        if (tex.a < 0.26) discard;

        vec3 n = normalize(vNormalWorld);
        vec3 lightDir = normalize(vec3(0.45, 0.78, 0.55));
        float ndl = clamp(dot(n, lightDir), 0.0, 1.0);
        float rim = pow(1.0 - clamp(abs(n.z), 0.0, 1.0), 1.6);

        vec3 deep  = vec3(0.94, 0.18, 0.46);
        vec3 mid   = vec3(1.00, 0.48, 0.72);
        vec3 light = vec3(1.00, 0.84, 0.93);

        float outer = clamp(vRingT.x * 0.62 + vRingT.y * 0.42 + vHue * 0.10, 0.0, 1.0);
        vec3 col = mix(deep, mid, smoothstep(0.0, 0.58, outer));
        col = mix(col, light, smoothstep(0.52, 1.0, outer));

        float shade = 0.64 + 0.56 * ndl;
        col = col * shade + vec3(0.12, 0.02, 0.06) * rim;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

// =====================================================================
// GREEN SHELL MATERIAL (soft light-green glowing volume)
// =====================================================================
function makeGreenShellMaterial(opacity = 0.42, emissiveBoost = false) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: opacity },
      uEmissive: { value: emissiveBoost ? 1.0 : 0.0 }
    },
    vertexShader: `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uEmissive;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        vec3 n = normalize(vNormalWorld);
        vec3 v = normalize(vViewDir);
        vec3 lightDir = normalize(vec3(0.45, 0.78, 0.55));

        float ndl = clamp(abs(dot(n, lightDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 1.7);

        vec3 deep  = vec3(0.14, 0.52, 0.12);
        vec3 mid   = vec3(0.38, 0.86, 0.30);
        vec3 light = vec3(0.76, 1.00, 0.68);
        vec3 glow  = vec3(0.42, 0.95, 0.32);

        vec3 col = mix(deep, mid, 0.35 + 0.40 * ndl);
        col = mix(col, light, 0.20 + 0.55 * ndl);
        col += glow * fresnel * (0.75 + 0.55 * uEmissive);
        col += vec3(0.10, 0.30, 0.08) * 0.25;

        float alpha = clamp(uOpacity + fresnel * 0.22, 0.0, 0.72);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide
  });
}

// =====================================================================
// SCULPTED LEAF / SEPAL SHELL GEOMETRY
// =====================================================================
function leafHalfWidth(t, halfW) {
  const tt = Math.max(0.0001, Math.min(0.9999, t));
  const baseEnv = Math.pow(Math.sin(Math.PI * Math.pow(tt, 0.88)), 0.72);
  const serration = 1.0 + 0.10 * Math.sin(tt * Math.PI * 14.0);
  return halfW * baseEnv * serration * (1 - 0.15 * tt);
}

function buildLeafShellGeometry(len, halfW) {
  const TN = 30;
  const VN = 12;
  const positions = [];
  const indices = [];

  for (let it = 0; it <= TN; it++) {
    const t = Math.max(0.005, Math.min(0.995, it / TN));
    const w = leafHalfWidth(t, halfW);

    for (let iv = 0; iv <= VN; iv++) {
      const v = (iv / VN) * 2 - 1;
      const x = t * len;
      const y = v * w;
      const z = -Math.abs(y) * 0.24 + 0.065 * len * Math.sin(t * Math.PI);
      positions.push(x, y, z);
    }
  }

  for (let it = 0; it < TN; it++) {
    for (let iv = 0; iv < VN; iv++) {
      const a = it * (VN + 1) + iv;
      const b = a + 1;
      const c = a + (VN + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// =====================================================================
// GREEN TEXT MESH BUILDER
// =====================================================================
function buildGreenTextMesh(entries) {
  const count = entries.length;
  const positions = new Float32Array(count * 4 * 3);
  const uvs       = new Float32Array(count * 4 * 2);
  const uvOffs    = new Float32Array(count * 4 * 2);
  const uvSizes   = new Float32Array(count * 4 * 2);
  const axisXs    = new Float32Array(count * 4 * 3);
  const axisYs    = new Float32Array(count * 4 * 3);
  const hues      = new Float32Array(count * 4);
  const indices   = [];

  entries.forEach((e, i) => {
    const { center, axX, axY, scaleX, scaleY, langIdx } = e;

    const corners = [
      [-0.5, -0.5],
      [ 0.5, -0.5],
      [ 0.5,  0.5],
      [-0.5,  0.5]
    ];

    const col = langIdx % ATLAS_COLS;
    const row = Math.floor(langIdx / ATLAS_COLS);
    const uOff = col / ATLAS_COLS;
    const vOff = row / ATLAS_ROWS;
    const uSz  = 1 / ATLAS_COLS;
    const vSz  = 1 / ATLAS_ROWS;
    const hue  = Math.random();

    corners.forEach((c, k) => {
      const vi = i * 4 + k;
      const lx = c[0] * scaleX;
      const ly = c[1] * scaleY;

      positions[vi * 3]     = center[0] + axX[0] * lx + axY[0] * ly;
      positions[vi * 3 + 1] = center[1] + axX[1] * lx + axY[1] * ly;
      positions[vi * 3 + 2] = center[2] + axX[2] * lx + axY[2] * ly;

      uvs[vi * 2]     = c[0] + 0.5;
      uvs[vi * 2 + 1] = c[1] + 0.5;

      uvOffs[vi * 2]     = uOff;
      uvOffs[vi * 2 + 1] = vOff;
      uvSizes[vi * 2]    = uSz;
      uvSizes[vi * 2 + 1]= vSz;

      axisXs.set(axX, vi * 3);
      axisYs.set(axY, vi * 3);
      hues[vi] = hue;
    });

    const base = i * 4;
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',  new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv',        new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('aUvOffset', new THREE.BufferAttribute(uvOffs, 2));
  geo.setAttribute('aUvSize',   new THREE.BufferAttribute(uvSizes, 2));
  geo.setAttribute('aAxisX',    new THREE.BufferAttribute(axisXs, 3));
  geo.setAttribute('aAxisY',    new THREE.BufferAttribute(axisYs, 3));
  geo.setAttribute('aHue',      new THREE.BufferAttribute(hues, 1));
  geo.setIndex(indices);

  const mat = new THREE.ShaderMaterial({
    uniforms: { atlas: { value: atlasTex } },
    vertexShader: `
      attribute vec2 aUvOffset;
      attribute vec2 aUvSize;
      attribute vec3 aAxisX;
      attribute vec3 aAxisY;
      attribute float aHue;

      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying float vHue;

      void main() {
        vUv = aUvOffset + vec2(uv.x, 1.0 - uv.y) * aUvSize;
        vHue = aHue;

        vec3 axX = normalize(aAxisX + vec3(1e-5));
        vec3 axY = normalize(aAxisY + vec3(1e-5));
        vec3 n = normalize(cross(axX, axY));
        vNormalWorld = normalize(mat3(modelMatrix) * n);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D atlas;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying float vHue;

      void main() {
        vec4 tex = texture2D(atlas, vUv);
        if (tex.a < 0.26) discard;

        vec3 n = normalize(vNormalWorld);
        vec3 lightDir = normalize(vec3(0.45, 0.78, 0.55));
        float ndl = clamp(abs(dot(n, lightDir)), 0.0, 1.0);

        vec3 deep  = vec3(0.22, 0.72, 0.18);
        vec3 mid   = vec3(0.52, 0.96, 0.42);
        vec3 light = vec3(0.86, 1.00, 0.78);

        vec3 col = mix(deep, mid, 0.35 + vHue * 0.35);
        col = mix(col, light, 0.25 + 0.62 * ndl);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

// =====================================================================
// LANGUAGE POOL (guarantees English + Bangla)
// =====================================================================
function makeGreenPool(n) {
  const pool = [];
  const guarantee = Math.max(2, Math.floor(n * 0.14));
  for (let k = 0; k < guarantee; k++) pool.push(0);
  for (let k = 0; k < guarantee; k++) pool.push(1);
  while (pool.length < n) {
    pool.push(Math.floor(Math.random() * LANGUAGES.length));
  }
  while (pool.length > n) pool.pop();
  for (let j = pool.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [pool[j], pool[k]] = [pool[k], pool[j]];
  }
  return pool;
}

// =====================================================================
// RECEPTACLE GREEN TEXT
// =====================================================================
function buildReceptacleText() {
  const entries = [];
  const rows = 6;
  const cols = 6;
  const pool = makeGreenPool(rows * cols);
  const radius = 0.132;

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const phi = ((r + 0.5) / rows - 0.5) * Math.PI * 0.82;
    const y = Math.sin(phi) * radius * 0.85;

    for (let c = 0; c < cols; c++) {
      const theta = (c / cols) * Math.PI * 2 + r * 0.3;
      const rr = Math.cos(phi) * radius;

      const cx = Math.cos(theta) * rr;
      const cz = Math.sin(theta) * rr;
      const cy = y;

      const nx = Math.cos(phi) * Math.cos(theta);
      const ny = Math.sin(phi) / 0.85;
      const nz = Math.cos(phi) * Math.sin(theta);

      const axX = [-Math.sin(theta), 0, Math.cos(theta)];
      let axY = [0, 1, 0];
      const dot = axY[0]*nx + axY[1]*ny + axY[2]*nz;
      axY = [axY[0] - nx*dot, axY[1] - ny*dot, axY[2] - nz*dot];

      const scaleX = 0.125;
      const scaleY = scaleX / ATLAS_ASPECT;

      entries.push({
        center: [cx * 1.03, cy * 1.03, cz * 1.03],
        axX,
        axY,
        scaleX,
        scaleY,
        langIdx: pool[idx++]
      });
    }
  }
  return buildGreenTextMesh(entries);
}

// =====================================================================
// LEAF TEXT
// =====================================================================
function leafPoint(len, halfW, t, v) {
  const w = leafHalfWidth(t, halfW);
  const x = t * len;
  const y = v * w;
  const z = -Math.abs(y) * 0.24 + 0.065 * len * Math.sin(t * Math.PI);
  return [x, y, z];
}

function buildLeafText(len, halfW, alongCount = 5, acrossCount = 4) {
  const entries = [];
  const pool = makeGreenPool(alongCount * acrossCount);

  let idx = 0;
  for (let c = 0; c < alongCount; c++) {
    const t = (c + 0.5) / alongCount;
    const wAtT = leafHalfWidth(t, halfW);

    let scaleX = (len / alongCount) * 0.86;
    let scaleY = scaleX / ATLAS_ASPECT;

    const maxRowH = (2 * wAtT / acrossCount) * 0.82;
    if (scaleY > maxRowH) {
      const f = maxRowH / scaleY;
      scaleX *= f;
      scaleY *= f;
    }

    for (let r = 0; r < acrossCount; r++) {
      const v = ((r + 0.5) / acrossCount) * 2 - 1;

      const p  = leafPoint(len, halfW, t, v);
      const pt = leafPoint(len, halfW, Math.min(0.99, t + 0.02), v);
      const pv = leafPoint(len, halfW, t, Math.min(0.99, v + 0.06));

      let axX = [pt[0]-p[0], pt[1]-p[1], pt[2]-p[2]];
      let lx = Math.hypot(axX[0], axX[1], axX[2]);
      axX = lx < 1e-5 ? [1,0,0] : [axX[0]/lx, axX[1]/lx, axX[2]/lx];

      let axY = [pv[0]-p[0], pv[1]-p[1], pv[2]-p[2]];
      let ly = Math.hypot(axY[0], axY[1], axY[2]);
      axY = ly < 1e-5 ? [0,1,0] : [axY[0]/ly, axY[1]/ly, axY[2]/ly];

      const dot = axY[0]*axX[0] + axY[1]*axX[1] + axY[2]*axX[2];
      axY = [axY[0]-axX[0]*dot, axY[1]-axX[1]*dot, axY[2]-axX[2]*dot];
      ly = Math.hypot(axY[0], axY[1], axY[2]);
      axY = ly < 1e-5 ? [0,1,0] : [axY[0]/ly, axY[1]/ly, axY[2]/ly];

      entries.push({
        center: p,
        axX,
        axY,
        scaleX,
        scaleY,
        langIdx: pool[idx++]
      });
    }
  }
  return buildGreenTextMesh(entries);
}

// =====================================================================
// STEM + LEAVES + THORNS (with soft glowing green shells + crisp text)
// =====================================================================
function buildStemLeavesThorns() {
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.18, 0),
    new THREE.Vector3(0.10, -0.45, 0.05),
    new THREE.Vector3(-0.08, 0.35, -0.04),
    new THREE.Vector3(0.03, 1.05, 0.02),
    new THREE.Vector3(0, FLOWER_Y - 0.14, 0)
  ]);

  const rStem = 0.056;
  const upVec = new THREE.Vector3(0, 1, 0);

  // ---------- Soft glowing green stem shell ----------
  const stemShell = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 64, rStem * 0.92, 16, false),
    makeGreenShellMaterial(0.48, false)
  );
  roseGroup.add(stemShell);

  // ---------- Stem wrapped in crisp green text ----------
  const STEM_ROWS = 96;
  const STEM_COLS = 4;
  const stemPool = makeGreenPool(STEM_ROWS * STEM_COLS);
  const stemEntries = [];

  const tmpN1 = new THREE.Vector3();
  const tmpN2 = new THREE.Vector3();

  const chord = 2 * rStem * Math.sin(Math.PI / STEM_COLS);
  const stemScaleX = chord * 0.92;
  const stemScaleY = stemScaleX / ATLAS_ASPECT;

  let stemIdx = 0;
  for (let i = 0; i < STEM_ROWS; i++) {
    const u = (i + 0.5) / STEM_ROWS;
    const pt = stemCurve.getPointAt(u);
    const tan = stemCurve.getTangentAt(u).normalize();

    tmpN1.crossVectors(tan, Math.abs(tan.y) < 0.9 ? upVec : new THREE.Vector3(1, 0, 0)).normalize();
    tmpN2.crossVectors(tan, tmpN1).normalize();

    for (let j = 0; j < STEM_COLS; j++) {
      const theta = (j / STEM_COLS) * Math.PI * 2 + i * 0.32;

      const radial = new THREE.Vector3()
        .addScaledVector(tmpN1, Math.cos(theta))
        .addScaledVector(tmpN2, Math.sin(theta))
        .normalize();

      const circ = new THREE.Vector3()
        .addScaledVector(tmpN1, -Math.sin(theta))
        .addScaledVector(tmpN2, Math.cos(theta))
        .normalize();

      const rText = rStem * 1.02;
      const center = [
        pt.x + radial.x * rText,
        pt.y + radial.y * rText,
        pt.z + radial.z * rText
      ];

      stemEntries.push({
        center,
        axX: [circ.x, circ.y, circ.z],
        axY: [tan.x, tan.y, tan.z],
        scaleX: stemScaleX,
        scaleY: stemScaleY,
        langIdx: stemPool[stemIdx++]
      });
    }
  }
  roseGroup.add(buildGreenTextMesh(stemEntries));

  // ---------- Leaves: sculpted green shell + crisp green text ----------
  const leafConfigs = [
    { u: 0.30, rotY:  0.85, scale: 1.00, tilt: -0.28, roll:  0.12 },
    { u: 0.50, rotY: -2.15, scale: 0.86, tilt: -0.36, roll: -0.10 },
    { u: 0.70, rotY:  2.55, scale: 0.76, tilt: -0.24, roll:  0.08 }
  ];

  leafConfigs.forEach(cfg => {
    const pt = stemCurve.getPointAt(cfg.u);

    const pivot = new THREE.Group();
    pivot.position.copy(pt);
    pivot.rotation.y = cfg.rotY;

    const leafLen = 0.88 * cfg.scale;
    const leafHalfW = 0.25 * cfg.scale;

    const petioleShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.014, 0.15, 8),
      makeGreenShellMaterial(0.45, false)
    );
    petioleShell.rotation.z = -Math.PI / 2;
    petioleShell.position.set(0.075, 0, 0);
    pivot.add(petioleShell);

    const petioleEntries = [];
    const pPool = makeGreenPool(3);
    for (let k = 0; k < 3; k++) {
      petioleEntries.push({
        center: [0.04 + k * 0.055, 0, 0],
        axX: [1, 0, 0],
        axY: [0, 0.25, 0.968],
        scaleX: 0.085,
        scaleY: 0.085 / ATLAS_ASPECT,
        langIdx: pPool[k]
      });
    }
    pivot.add(buildGreenTextMesh(petioleEntries));

    const leafGroup = new THREE.Group();
    leafGroup.position.set(0.14, 0, 0);
    leafGroup.rotation.z = cfg.tilt;
    leafGroup.rotation.x = cfg.roll;

    const leafShell = new THREE.Mesh(
      buildLeafShellGeometry(leafLen, leafHalfW),
      makeGreenShellMaterial(0.44, false)
    );
    leafGroup.add(leafShell);

    const leafTextMesh = buildLeafText(leafLen, leafHalfW, 5, 4);
    leafTextMesh.position.z += 0.008;
    leafGroup.add(leafTextMesh);

    pivot.add(leafGroup);
    roseGroup.add(pivot);
  });

  // ---------- Thorns: soft glowing green cone shell + text around ----------
  const thornUs = [0.14, 0.25, 0.36, 0.47, 0.58, 0.69, 0.80];

  thornUs.forEach((u, i) => {
    const pt = stemCurve.getPointAt(u);
    const tan = stemCurve.getTangentAt(u).normalize();
    const az = i * 2.15 + 0.4;

    const radial = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    radial.addScaledVector(tan, -radial.dot(tan)).normalize();

    const dir = radial.clone().multiplyScalar(0.95)
      .addScaledVector(tan, -0.32)
      .add(new THREE.Vector3(0, 0.18, 0))
      .normalize();

    const basePt = pt.clone().addScaledVector(radial, rStem * 0.92);

    const len = 0.125;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.023, len, 10),
      makeGreenShellMaterial(0.55, true)
    );
    cone.position.copy(basePt).addScaledVector(dir, len * 0.5);
    cone.quaternion.setFromUnitVectors(upVec, dir);
    roseGroup.add(cone);

    const thornEntries = [];
    const tPool = makeGreenPool(8);
    const sides = 4;
    const levels = 2;
    const rad = 0.026;

    const n1 = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? upVec : new THREE.Vector3(1,0,0)).normalize();
    const n2 = new THREE.Vector3().crossVectors(dir, n1).normalize();

    let eIdx = 0;
    for (let lv = 0; lv < levels; lv++) {
      const tt = (lv + 0.35) / levels;
      const rLv = rad * (1 - tt * 0.78);
      const cPos = basePt.clone().addScaledVector(dir, tt * len);

      for (let s = 0; s < sides; s++) {
        const a1 = (s / sides) * Math.PI * 2;
        const a2 = ((s + 1) / sides) * Math.PI * 2;

        const v1 = new THREE.Vector3().addScaledVector(n1, Math.cos(a1)).addScaledVector(n2, Math.sin(a1));
        const v2 = new THREE.Vector3().addScaledVector(n1, Math.cos(a2)).addScaledVector(n2, Math.sin(a2));
        const mid = v1.clone().add(v2).multiplyScalar(0.5).normalize();

        const center = [
          cPos.x + mid.x * rLv * 0.85,
          cPos.y + mid.y * rLv * 0.85,
          cPos.z + mid.z * rLv * 0.85
        ];

        const axX = v2.clone().sub(v1).normalize();
        const axY = dir.clone();

        const scaleX = 0.030;
        const scaleY = scaleX / ATLAS_ASPECT;

        thornEntries.push({
          center,
          axX: [axX.x, axX.y, axX.z],
          axY: [axY.x, axY.y, axY.z],
          scaleX,
          scaleY: scaleY * (1 - tt * 0.45),
          langIdx: tPool[eIdx++]
        });
      }
    }

    roseGroup.add(buildGreenTextMesh(thornEntries));
  });
}

// =====================================================================
// POST-PROCESSING (glitch pass — no reserved GLSL words)
// =====================================================================
function setupComposer() {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const glitchShader = {
    uniforms: {
      tDiffuse:  { value: null },
      time:      { value: 0 },
      intensity: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float time;
      uniform float intensity;
      varying vec2 vUv;

      float rand(vec2 co) {
        return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        vec2 uv = vUv;

        float band = floor(uv.y * 64.0);
        float bandRnd = rand(vec2(band, floor(time * 18.0)));
        float stripMask = step(0.72, bandRnd);
        uv.x += (bandRnd - 0.5) * stripMask * intensity * 0.09;

        float colBand = floor(uv.x * 24.0);
        float colRnd = rand(vec2(colBand, floor(time * 12.0) + 7.0));
        uv.y += (colRnd - 0.5) * step(0.88, colRnd) * intensity * 0.03;

        float ca = intensity * 0.012;
        vec4 r = texture2D(tDiffuse, uv + vec2(ca, 0.0));
        vec4 g = texture2D(tDiffuse, uv);
        vec4 b = texture2D(tDiffuse, uv - vec2(ca, 0.0));

        vec3 col = vec3(r.r, g.g, b.b);

        float scan = sin(uv.y * 900.0 + time * 40.0) * 0.5 + 0.5;
        col *= 1.0 - intensity * 0.18 * scan;

        float slice = step(0.96, rand(vec2(floor(uv.y * 140.0), floor(time * 24.0))));
        col += slice * intensity * vec3(1.0, 0.35, 0.65) * 0.55;

        gl_FragColor = vec4(col, g.a);
      }
    `
  };

  glitchPass = new ShaderPass(glitchShader);
  composer.addPass(glitchPass);
}

// =====================================================================
// CONTROLS
// =====================================================================
function setupControls() {
  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.90, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 0.35;
  controls.maxDistance = 18;
  controls.zoomSpeed = 1.3;
  controls.rotateSpeed = 0.85;
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.panSpeed = 0.8;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_ROTATE
  };
  controls.enabled = false;
  controls.update();
}

function switchToInteractive() {
  mode = 'interactive';
  controls.enabled = true;
  controls.target.set(0, 0.90, 0);
  controls.update();
  document.getElementById('hint').classList.add('visible');
}

// =====================================================================
// TIMELINE
// =====================================================================
function smoothstep(u) {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
}

function evalKeyframes(t) {
  if (t <= CAMERA_KEYS[0].t) return CAMERA_KEYS[0];
  if (t >= CAMERA_KEYS[CAMERA_KEYS.length - 1].t) {
    return CAMERA_KEYS[CAMERA_KEYS.length - 1];
  }

  for (let i = 0; i < CAMERA_KEYS.length - 1; i++) {
    const a = CAMERA_KEYS[i];
    const b = CAMERA_KEYS[i + 1];
    if (t >= a.t && t <= b.t) {
      const u = smoothstep((t - a.t) / (b.t - a.t));
      return {
        pos: [
          a.pos[0] + (b.pos[0] - a.pos[0]) * u,
          a.pos[1] + (b.pos[1] - a.pos[1]) * u,
          a.pos[2] + (b.pos[2] - a.pos[2]) * u
        ],
        target: [
          a.target[0] + (b.target[0] - a.target[0]) * u,
          a.target[1] + (b.target[1] - a.target[1]) * u,
          a.target[2] + (b.target[2] - a.target[2]) * u
        ]
      };
    }
  }
  return CAMERA_KEYS[CAMERA_KEYS.length - 1];
}

function updateTimeline() {
  const t = elapsed;

  let curl;
  if      (t < 1.8)  curl = 0;
  else if (t < 5.8)  curl = smoothstep((t - 1.8) / 4.0);
  else if (t < 10.2) curl = 1;
  else if (t < 13.8) curl = 1 - smoothstep((t - 10.2) / 3.6);
  else               curl = 0;

  curlUniform.value = curl;

  if (t >= 6.2 && t < 8.2) {
    glitchIntensity = Math.sin(((t - 6.2) / 2.0) * Math.PI);
  } else {
    glitchIntensity = 0;
  }

  for (const pivot of sepals) {
    const elev = pivot.userData.openElev +
      (pivot.userData.budElev - pivot.userData.openElev) * curl;
    pivot.rotation.set(0, -pivot.userData.az, elev);
  }

  if (mode === 'cinematic') {
    const kf = evalKeyframes(t);

    const aspect = camera.aspect;
    const viewScale = Math.max(1, 0.84 / aspect);

    const tx = kf.target[0];
    const ty = kf.target[1];
    const tz = kf.target[2];

    const px = tx + (kf.pos[0] - tx) * viewScale;
    const py = ty + (kf.pos[1] - ty) * viewScale;
    const pz = tz + (kf.pos[2] - tz) * viewScale;

    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);

    if (t >= CINEMATIC_END) switchToInteractive();
  }
}

// =====================================================================
// ANIMATE
// =====================================================================
function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);

  // Hold the rose at its opening frame until the typewriter intro finishes
  if (introComplete) {
    elapsed += dt;
  }

  roseGroup.rotation.y = elapsed * ROTATION_SPEED;

  updateTimeline();

  glitchPass.uniforms.time.value = elapsed;
  glitchPass.uniforms.intensity.value = glitchIntensity;

  if (mode === 'interactive') {
    controls.update();
  }

  composer.render();
}

// =====================================================================
// RESIZE
// =====================================================================
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  composer.setSize(w, h);
}

// =====================================================================
// GO
// =====================================================================
init().catch(err => {
  console.error(err);
  document.body.innerHTML =
    `<pre style="color:#f88;padding:20px;font-family:monospace">${err.stack}</pre>`;
});