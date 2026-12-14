const W = 760, H = 540;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const ANIMALS = {
  fox:  { name: 'Red Fox',   color: '#b85028', clue: '4 narrow toes, small pad, no claws', fact: 'Red foxes use Earth\'s magnetic field to judge distance when pouncing on prey.' },
  deer: { name: 'White-tail Deer', color: '#7d5a3c', clue: 'Split cloven hoof, pointed tips', fact: 'White-tailed deer can sprint up to 30 mph and leap over 8-foot fences.' },
  bear: { name: 'Black Bear', color: '#3b332e', clue: 'Wide palm pad, 5 toes with claws', fact: 'Black bears have a sense of smell seven times stronger than a bloodhound.' },
  wolf: { name: 'Gray Wolf', color: '#5b6166', clue: '4 broad toes, heavy claw marks', fact: 'Gray wolves can travel over 30 miles in a single day following pack scent trails.' },
  lynx: { name: 'Bobcat / Lynx', color: '#8a7254', clue: '4 round toes, wide pad, retracted claws', fact: 'Lynxes keep their claws retracted while walking, leaving clean, clawless prints.' }
};

const DESTS = {
  water:   { name: 'Water Hole',     color: '#3c8dc4', pos: [120, 105] },
  den:     { name: 'Den',            color: '#7a5c43', pos: [640, 105] },
  feeding: { name: 'Feeding Ground', color: '#5c943e', pos: [125, 435] },
  nest:    { name: 'Nest',           color: '#b58938', pos: [635, 435] }
};

const THEMES = {
  forest: {
    label: 'Forest',
    ground: '#4c7342',
    patch: '#43673a',
    decorColor: '#628e53',
    decorStyle: 'forest',
    treeOuter: '#2d4d28',
    treeInner: '#3b6334',
    landmarks: {
      water: '#3b8ec4', waterRing: '#9dd4f5', lily: '#4e8a45',
      den: '#75573d', denCave: '#241a13',
      feeding: '#4e8537', berry: '#d9483b',
      nest: '#9c7333', nestInner: '#634821', egg: '#f2e8cf'
    },
    particle: 'leaf',
    particleColors: ['#69a84f', '#89c45b', '#d9a441']
  },
  desert: {
    label: 'Desert',
    ground: '#d6b172',
    patch: '#c79e5b',
    decorColor: '#4c8c4a',
    decorStyle: 'desert',
    treeOuter: '#3c7a3e',
    treeInner: '#8b775c',
    landmarks: {
      water: '#3d99b8', waterRing: '#a6e1f2', lily: '#6ea854',
      den: '#8c6239', denCave: '#2b1c10',
      feeding: '#8b9e3b', berry: '#d66033',
      nest: '#ad8442', nestInner: '#6e5023', egg: '#f7efd9'
    },
    particle: 'sand',
    particleColors: ['#ebd09b', '#d4ae6a', '#c29753']
  },
  arctic: {
    label: 'Arctic',
    ground: '#d9e9f2',
    patch: '#c2dae8',
    decorColor: '#eef7fc',
    decorStyle: 'arctic',
    treeOuter: '#7ea8c2',
    treeInner: '#f4fbff',
    landmarks: {
      water: '#2b7ba8', waterRing: '#ccefff', lily: '#9ecae0',
      den: '#7a8a99', denCave: '#1d2730',
      feeding: '#5d8a87', berry: '#d4506a',
      nest: '#8c99a6', nestInner: '#4e5d6b', egg: '#f7fcff'
    },
    particle: 'snow',
    particleColors: ['#ffffff', '#e3f3fc', '#cbe6f7']
  },
  jungle: {
    label: 'Jungle',
    ground: '#2d5c32',
    patch: '#214826',
    decorColor: '#489644',
    decorStyle: 'jungle',
    treeOuter: '#173d1c',
    treeInner: '#2e7032',
    landmarks: {
      water: '#2b8f9e', waterRing: '#88e3eb', lily: '#48b058',
      den: '#5e4934', denCave: '#1a120b',
      feeding: '#3c8532', berry: '#f05a47',
      nest: '#8f6b2e', nestInner: '#4f3817', egg: '#f2edd7'
    },
    particle: 'leaf',
    particleColors: ['#43a047', '#7cb342', '#aed581']
  },
  nightSafari: {
    label: 'Night Safari',
    ground: '#1a222e',
    patch: '#141a24',
    decorColor: '#3a4b63',
    decorStyle: 'night',
    treeOuter: '#121821',
    treeInner: '#212d3d',
    glowPrints: true,
    printColor: '#7ff7b2',
    printGlow: '#3be389',
    landmarks: {
      water: '#24668f', waterRing: '#76c9f5', lily: '#357a5b',
      den: '#544a42', denCave: '#0d0f14',
      feeding: '#2d6346', berry: '#ff6e5e',
      nest: '#756343', nestInner: '#3b301f', egg: '#eaf2e3'
    },
    particle: 'firefly',
    particleColors: ['#d7ff70', '#8cff9e', '#ffe978']
  }
};

const DIFFS = {
  easy:   { label: 'Easy',   lives: 5, timeMul: 1.35, predMul: 0.78, hitR: 40 },
  normal: { label: 'Normal', lives: 3, timeMul: 1.0,  predMul: 1.0,  hitR: 36 },
  hard:   { label: 'Hard',   lives: 3, timeMul: 0.78, predMul: 1.25, hitR: 32 }
};

// Generic level configs: Levels 1-10
const LEVELS = [
  {
    id: 1,
    name: 'Meadow Basics',
    newMechanic: 'Tutorial: Follow sequential footprints',
    desc: 'Step on each print in order without skipping. Identify the animal and destination at the end.',
    trails: 1,
    animals: ['fox', 'deer', 'bear'],
    trailLength: 6,
    fadeTime: 0.35,
    hazards: [],
    timer: 85,
    special: { tutorial: true, highlightNext: true, winding: 0.25 },
    tips: [
      'Use WASD or Arrow Keys to walk onto the glowing print #1.',
      'Follow the prints strictly in order. Skipping a print costs a life!',
      'Compare the print shape to the Field Guide before you reach the end.'
    ]
  },
  {
    id: 2,
    name: 'Crossing Paths',
    newMechanic: 'Overlapping trails, Mud zones & Patrolling Predator',
    desc: 'Two trails cross on the map! Stay on your active trail, avoid mud slowdowns, and stay out of the predator cone.',
    trails: 2,
    animals: ['deer', 'bear', 'fox'],
    trailLength: 8,
    fadeTime: 0.28,
    hazards: [
      { type: 'mud', count: 2, radius: 48, slow: 0.45 },
      { type: 'predator', speed: 78, coneAngle: 0.7, coneRange: 135 }
    ],
    timer: 105,
    special: { overlap: true, highlightNext: false, winding: 0.5 }
  },
  {
    id: 3,
    name: 'Silent Stalkers',
    newMechanic: 'Similar paw prints & fading tracks',
    desc: 'Three similar canines/felines leave winding trails whose prints fade slowly over time.',
    trails: 3,
    animals: ['fox', 'wolf', 'lynx'],
    trailLength: 9,
    fadeTime: 0.24,
    hazards: [
      { type: 'mud', count: 2, radius: 46, slow: 0.45 },
      { type: 'predator', speed: 92, coneAngle: 0.75, coneRange: 140 },
      { type: 'predator', speed: 80, coneAngle: 0.65, coneRange: 125 }
    ],
    timer: 130,
    special: { overlap: true, printLife: 7.5, winding: 0.8 }
  },
  {
    id: 4,
    name: 'Fading Memories',
    newMechanic: 'Quick-fade trails: memorize the path order',
    desc: 'Footprints vanish within a few seconds! Memorize the trail order before the prints disappear.',
    trails: 2,
    animals: ['fox', 'deer', 'bear', 'lynx'],
    trailLength: 7,
    fadeTime: 0.28,
    hazards: [],
    timer: 105,
    special: { overlap: true, printLife: 2.8, fadeOutZero: true, winding: 0.55 }
  },
  {
    id: 5,
    name: 'Night Watch',
    newMechanic: 'Night mode & flashlight radius',
    desc: 'Darkness falls over the reserve. Prints are only visible inside your flashlight beam.',
    trails: 2,
    animals: ['fox', 'wolf', 'deer'],
    trailLength: 7,
    fadeTime: 0.25,
    hazards: [],
    timer: 115,
    special: { night: 165, overlap: true, winding: 0.55 }
  },
  {
    id: 6,
    name: 'Mist & Stalkers',
    newMechanic: 'Dense fog & two patrolling predators',
    desc: 'Rolling mist clouds obscure the meadow while two predators patrol the trails.',
    trails: 2,
    animals: ['bear', 'wolf', 'lynx'],
    trailLength: 8,
    fadeTime: 0.24,
    hazards: [
      { type: 'predator', speed: 88, coneAngle: 0.72, coneRange: 138 },
      { type: 'predator', speed: 82, coneAngle: 0.68, coneRange: 130 }
    ],
    timer: 120,
    special: { fog: 0.72, overlap: true, winding: 0.6 }
  },
  {
    id: 7,
    name: 'River Crossing',
    newMechanic: 'River & stepping stones',
    desc: 'Cross the central river using the mossy stepping stones to follow tracks on the far bank.',
    trails: 2,
    animals: ['deer', 'bear', 'fox'],
    trailLength: 8,
    fadeTime: 0.26,
    hazards: [],
    timer: 115,
    special: { river: true, overlap: true, winding: 0.45 }
  },
  {
    id: 8,
    name: 'Storm Front',
    newMechanic: 'Wind gusts & rain-erased gaps',
    desc: 'Telegraphed wind gusts push you off course, while rain washes out middle prints—infer the gap!',
    trails: 2,
    animals: ['fox', 'wolf', 'deer', 'lynx'],
    trailLength: 8,
    fadeTime: 0.25,
    hazards: [
      { type: 'wind', interval: 6.5, duration: 2.2, force: 90 }
    ],
    timer: 120,
    special: { rainGap: true, overlap: true, winding: 0.45 }
  },
  {
    id: 9,
    name: 'Grand Census',
    newMechanic: 'Four overlapping trails at once',
    desc: 'Four distinct animals crossed paths! Track and classify all four trails before time runs out.',
    trails: 4,
    animals: ['fox', 'deer', 'bear', 'wolf'],
    trailLength: 7,
    fadeTime: 0.22,
    hazards: [
      { type: 'mud', count: 2, radius: 44, slow: 0.5 }
    ],
    timer: 165,
    special: { overlap: true, winding: 0.65 }
  },
  {
    id: 10,
    name: 'Midnight Apex',
    newMechanic: 'Final: Night + Fog + Predators',
    desc: 'Navigate dark fog-choked woods with patrolling predators and classify three trails in a row!',
    trails: 3,
    animals: ['fox', 'wolf', 'lynx', 'bear'],
    trailLength: 9,
    fadeTime: 0.22,
    hazards: [
      { type: 'predator', speed: 92, coneAngle: 0.72, coneRange: 140 },
      { type: 'predator', speed: 84, coneAngle: 0.68, coneRange: 130 }
    ],
    timer: 155,
    special: { night: 170, fog: 0.6, overlap: true, winding: 0.75 }
  },
  {
    id: 11,
    name: 'Forked Trail',
    newMechanic: 'Branching trails: pick the real path',
    desc: 'Each trail splits into a false fork mid-way. Stay on the real animal prints to reach the destination.',
    trails: 2,
    animals: ['fox', 'deer', 'bear'],
    trailLength: 8,
    fadeTime: 0.25,
    hazards: [],
    timer: 115,
    special: { branch: true, overlap: true, winding: 0.5 }
  },
  {
    id: 12,
    name: 'False Scent',
    newMechanic: 'Decoy prints from another animal cross the trail',
    desc: 'Another animal walked right across your trail! Check print shapes carefully before stepping.',
    trails: 2,
    animals: ['fox', 'wolf', 'lynx'],
    trailLength: 8,
    fadeTime: 0.24,
    hazards: [
      { type: 'predator', speed: 84, coneAngle: 0.7, coneRange: 132 }
    ],
    timer: 125,
    special: { decoy: true, overlap: true, winding: 0.6 }
  },
  {
    id: 13,
    name: 'Backtrack Loop',
    newMechanic: 'Animals double back before continuing',
    desc: 'Clever wildlife loops backward to confuse trackers. Follow the print direction carefully!',
    trails: 2,
    animals: ['fox', 'deer', 'lynx'],
    trailLength: 9,
    fadeTime: 0.24,
    hazards: [
      { type: 'mud', count: 2, radius: 46, slow: 0.45 }
    ],
    timer: 130,
    special: { doubleBack: true, overlap: true, winding: 0.55 }
  },
  {
    id: 14,
    name: 'Twilight Fork',
    newMechanic: 'Night + River stones + Branching trails',
    desc: 'Cross the dark river by flashlight and ignore false forked tracks while evading a stalker.',
    trails: 2,
    animals: ['fox', 'wolf', 'deer', 'bear'],
    trailLength: 8,
    fadeTime: 0.24,
    hazards: [
      { type: 'predator', speed: 86, coneAngle: 0.7, coneRange: 135 }
    ],
    timer: 145,
    special: { night: 170, river: true, branch: true, overlap: true, winding: 0.45 }
  },
  {
    id: 15,
    name: 'Phantom Apex',
    newMechanic: 'Final: Night + Fog + Decoys + Predators',
    desc: 'Conquer darkness, fog, decoy prints, backtracks, and two predators across three final trails!',
    trails: 3,
    animals: ['fox', 'wolf', 'lynx', 'bear'],
    trailLength: 9,
    fadeTime: 0.22,
    hazards: [
      { type: 'predator', speed: 92, coneAngle: 0.72, coneRange: 140 },
      { type: 'predator', speed: 85, coneAngle: 0.68, coneRange: 130 }
    ],
    timer: 170,
    special: { night: 175, fog: 0.55, decoy: true, doubleBack: true, overlap: true, winding: 0.6 }
  }
];

const ui = {
  level: document.getElementById('hud-level'),
  trail: document.getElementById('hud-trail'),
  lives: document.getElementById('hud-lives'),
  score: document.getElementById('hud-score'),
  timer: document.getElementById('hud-timer'),
  obj: document.getElementById('objective-text'),
  overlay: document.getElementById('overlay'),
  card: document.getElementById('overlay-card'),
  tip: document.getElementById('tip-banner'),
  guideAnimals: document.getElementById('guide-animals'),
  guideDests: document.getElementById('guide-dests'),
  fieldGuide: document.getElementById('field-guide'),
  stageWrap: document.getElementById('stage-wrap'),
  quizPanel: document.getElementById('quiz-panel'),
  touchControls: document.getElementById('touch-controls'),
  touchJoystick: document.getElementById('touch-joystick'),
  joyKnob: document.getElementById('joy-knob'),
  touchSprint: document.getElementById('touch-sprint'),
  btnHome: document.getElementById('btn-home'),
  btnLevels: document.getElementById('btn-levels'),
  btnGuide: document.getElementById('btn-guide'),
  btnSettings: document.getElementById('btn-settings'),
  btnGuideClose: document.getElementById('btn-guide-close'),
  btnMute: document.getElementById('btn-mute'),
  btnPause: document.getElementById('btn-pause'),
  btnRestart: document.getElementById('btn-restart')
};

const state = {
  mode: 'MENU', // MENU, INTRO, PLAYING, PAUSED, LEVEL_DONE, WIN, OVER
  diff: 'normal',
  theme: 'forest',
  levelIdx: 0,
  score: 0,
  lives: 3,
  timer: 0,
  muted: false,
  settings: { volume: 0.8, shake: true, largeText: false, highContrast: false, hints: true },
  progress: { unlocked: 1, stars: {}, best: {}, highScores: { easy: [], normal: [], hard: [] } },
  prevMode: null,
  guideOpen: true,
  keys: {},
  joy: { x: 0, y: 0, sprint: false },
  player: { x: 380, y: 270, vx: 0, vy: 0, angle: 0, walk: 0, invuln: 0 },
  trails: [],
  activeTrail: 0,
  hazards: [],
  stones: [],
  decor: [],
  particles: [],
  ambient: [],
  elapsed: 0,
  idlePrintTimer: 0,
  hintsUsed: 0,
  hintCounted: false,
  lastStars: 0,
  levelStartScore: 0,
  wrongFlash: 0,
  shakeTime: 0,
  quiz: null,
  replay: null,
  overReason: '',
  lastTime: 0,
  view: { cw: W, ch: H, dpr: 1, scale: 1, offX: 0, offY: 0 }
};

function getTheme() { return THEMES[state.theme] || THEMES.forest; }

function applyTheme(id, save = true) {
  if (THEMES[id]) state.theme = id;
  if (ui.stageWrap?.style) ui.stageWrap.style.background = getTheme().ground;
  if (save) {
    try { localStorage.setItem('wildlife_theme', state.theme); } catch {}
  }
}

function resizeCanvas() {
  const uiScale = Math.min((window.innerWidth || W) / W, (window.innerHeight || H) / H);
  const rootEl = document.documentElement;
  if (rootEl?.style) {
    rootEl.style.setProperty('--ui-scale', uiScale.toFixed(4));
    const mul = state.settings?.largeText ? 1.2 : 1;
    rootEl.style.fontSize = `${clamp(16 * uiScale * mul, 14, 32).toFixed(2)}px`;
  }
  if (!ui.stageWrap?.getBoundingClientRect) return;
  const r = ui.stageWrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(r.width * dpr);
  canvas.height = Math.round(r.height * dpr);

  let availW = r.width, availH = r.height, padX = 0, padY = 0;
  if (state.guideOpen && ui.fieldGuide?.getBoundingClientRect) {
    const gr = ui.fieldGuide.getBoundingClientRect();
    if (r.width >= r.height && gr.width > 0) {
      padX = gr.width + 16;
      availW = Math.max(200, r.width - padX);
    } else if (r.height > r.width && gr.height > 0) {
      padY = gr.height + 16;
      availH = Math.max(200, r.height - padY);
    }
  }
  const scale = Math.min(availW / W, availH / H);
  state.view = {
    cw: r.width,
    ch: r.height,
    dpr,
    scale,
    offX: (availW - W * scale) / 2,
    offY: padY + (availH - H * scale) / 2
  };
}

function toggleGuide(force) {
  state.guideOpen = typeof force === 'boolean' ? force : !state.guideOpen;
  ui.fieldGuide.classList.toggle('hidden', !state.guideOpen);
  ui.btnGuide.classList.toggle('btn-active', state.guideOpen);
  resizeCanvas();
}

const AudioMgr = {
  ctx: null,
  master: null,
  init() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.syncGain();
      }
      return true;
    } catch { return false; }
  },
  resume() {
    if (!this.init()) return;
    try { if (this.ctx.state === 'suspended') this.ctx.resume(); } catch {}
  },
  syncGain() {
    if (!this.master || !this.ctx) return;
    const v = state.muted ? 0 : (state.settings?.volume ?? 0.8);
    this.master.gain.setValueAtTime(v, this.ctx.currentTime);
  },
  tone(freq, dur = 0.09, type = 'sine', vol = 0.08, delay = 0) {
    if (state.muted || (state.settings?.volume ?? 0.8) <= 0.001 || !this.init()) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur);
    } catch {}
  },
  playStep() { this.tone(110 + Math.random() * 28, 0.045, 'triangle', 0.025); },
  playCorrect() { this.tone(523, 0.09, 'sine', 0.08, 0); this.tone(659, 0.09, 'sine', 0.08, 0.07); this.tone(784, 0.14, 'sine', 0.09, 0.14); },
  playWrong() { this.tone(240, 0.12, 'sawtooth', 0.08, 0); this.tone(165, 0.18, 'sawtooth', 0.09, 0.1); },
  playWarn() { this.tone(720, 0.07, 'triangle', 0.075, 0); this.tone(860, 0.09, 'triangle', 0.075, 0.09); },
  playClear() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.085, i * 0.09)); },
  ambCd: 0,
  tickAmbient(dt, themeId) {
    if (!this.ctx || this.ctx.state !== 'running' || state.muted) return;
    this.ambCd -= dt;
    if (this.ambCd > 0) return;
    this.ambCd = themeId === 'nightSafari' ? 1.4 : 1.9;
    const banks = {
      forest: [392, 440, 523, 659],
      desert: [196, 220, 247],
      arctic: [784, 880, 1046],
      jungle: [330, 392, 494, 587],
      nightSafari: [262, 294, 1180]
    };
    const notes = banks[themeId] || banks.forest;
    const f = notes[Math.floor(Math.random() * notes.length)];
    this.tone(f, f > 900 ? 0.04 : 0.35, themeId === 'desert' ? 'triangle' : 'sine', 0.015);
  }
};

function beep(freq, dur = 0.09, type = 'sine', vol = 0.08) {
  AudioMgr.tone(freq, dur, type, vol);
}

function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function rand(lo, hi) { return lo + Math.random() * (hi - lo); }

const MAX_PARTICLES = 90;
function addParticle(p) {
  if (state.particles.length >= MAX_PARTICLES) state.particles.shift();
  state.particles.push(p);
}

function spawnParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2), s = rand(30, 110);
    addParticle({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), max: 0.7, color, r: rand(2, 4.5) });
  }
}

function drawPrintShape(c, id, x, y, angle, alpha = 1, scale = 1, glow = null) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  c.scale(scale, scale);
  c.globalAlpha = alpha;
  const th = c === ctx ? getTheme() : null;
  const hc = !!state.settings?.highContrast;
  const gCol = glow || (th?.glowPrints ? th.printGlow : hc ? '#ffffff' : null);
  if (gCol) { c.shadowColor = gCol; c.shadowBlur = glow ? 12 : hc ? 8 : 9; }
  const hcColors = { fox: '#ff5500', deer: '#ffe033', bear: '#111111', wolf: '#00d9ff', lynx: '#ff44cc' };
  c.fillStyle = th?.glowPrints ? th.printColor : hc ? (hcColors[id] || '#ffffff') : ANIMALS[id].color;
  c.strokeStyle = hc ? '#ffffff' : th?.glowPrints ? '#d9ffe9' : '#1f1710';
  c.lineWidth = hc ? 1.8 : 1;

  const oval = (ox, oy, rx, ry, rot = 0) => {
    c.save(); c.translate(ox, oy); c.rotate(rot);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill();
    if (hc) c.stroke();
    c.restore();
  };

  if (id === 'fox') {
    oval(0, 3, 3.6, 3.2);
    [[-4.5, -3.5, -0.25], [-1.6, -6.5, -0.08], [1.6, -6.5, 0.08], [4.5, -3.5, 0.25]].forEach(([tx, ty, r]) => oval(tx, ty, 1.7, 2.7, r));
  } else if (id === 'wolf') {
    oval(0, 4, 5.2, 4.5);
    [[-6.2, -3.5, -0.3], [-2.2, -7.2, -0.1], [2.2, -7.2, 0.1], [6.2, -3.5, 0.3]].forEach(([tx, ty, r]) => {
      oval(tx, ty, 2.3, 3.4, r);
      c.beginPath(); c.moveTo(tx, ty - 3.2); c.lineTo(tx + Math.sin(r) * 2.5, ty - 6.2); c.stroke();
    });
  } else if (id === 'lynx') {
    oval(0, 3.5, 5.4, 4.2);
    [[-6, -2.5, -0.35], [-2.3, -6.2, -0.12], [2.3, -6.2, 0.12], [6, -2.5, 0.35]].forEach(([tx, ty, r]) => oval(tx, ty, 2.5, 2.9, r));
  } else if (id === 'deer') {
    [-2.7, 2.7].forEach((sx, i) => {
      c.save(); c.translate(sx, 0); c.rotate(i ? -0.18 : 0.18);
      c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(3.5, 0, 1.8, 7); c.quadraticCurveTo(-1.5, 7, -1.5, 1); c.closePath(); c.fill();
      c.restore();
    });
  } else if (id === 'bear') {
    oval(0, 4, 7.2, 4.8);
    [-6.8, -3.4, 0, 3.4, 6.8].forEach((tx, i) => {
      const ty = -4.5 - (i === 2 ? 2 : i === 1 || i === 3 ? 1 : -1);
      oval(tx, ty, 1.8, 2.4);
      c.beginPath(); c.moveTo(tx, ty - 2.4); c.lineTo(tx, ty - 4.8); c.stroke();
    });
  }
  c.restore();
}

function buildFieldGuide(level) {
  ui.guideAnimals.innerHTML = '';
  level.animals.forEach(id => {
    const row = document.createElement('div');
    row.className = 'guide-item';
    const mc = document.createElement('canvas');
    mc.width = 96; mc.height = 96;
    drawPrintShape(mc.getContext('2d'), id, 48, 50, -Math.PI / 2, 1, 3.2);
    const info = document.createElement('div');
    info.className = 'guide-info';
    info.innerHTML = `<strong>${ANIMALS[id].name}</strong><span>${ANIMALS[id].clue}</span><em>${ANIMALS[id].fact}</em>`;
    row.append(mc, info);
    ui.guideAnimals.appendChild(row);
  });

  if (!ui.guideDests.children.length) {
    Object.entries(DESTS).forEach(([k, d]) => {
      const chip = document.createElement('div');
      chip.className = 'dest-chip';
      chip.innerHTML = `<span style="width:0.75em;height:0.75em;border-radius:50%;background:${d.color};display:inline-block;flex-shrink:0"></span>${d.name}`;
      ui.guideDests.appendChild(chip);
    });
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateTrails(lv, stones) {
  const animalPool = shuffle(lv.animals);
  const destPool = shuffle(Object.keys(DESTS));
  const trails = [];
  const allPoints = [];
  const isRiver = !!lv.special?.river;

  for (let t = 0; t < lv.trails; t++) {
    const animal = animalPool[t % animalPool.length];
    const dest = destPool[t % destPool.length];
    const [dx, dy] = DESTS[dest].pos;

    let sx, sy;
    for (let tries = 0; tries < 30; tries++) {
      sx = isRiver ? (dx > W / 2 ? rand(85, 285) : rand(475, W - 85)) : rand(90, W - 90);
      sy = rand(85, H - 85);
      if (dist(sx, sy, dx, dy) > 290 && Object.values(DESTS).every(d => dist(sx, sy, d.pos[0], d.pos[1]) > 85)) break;
    }

    const ang = Math.atan2(dy - sy, dx - sx);
    const ex = dx - Math.cos(ang) * 56;
    const ey = dy - Math.sin(ang) * 56;
    const perpX = -Math.sin(ang), perpY = Math.cos(ang);
    const wind = (lv.special?.winding || 0.4) * 95 * (t % 2 ? 1 : -1);
    const phase = rand(0.8, 1.8);
    const stone = isRiver ? stones.reduce((a, b) => Math.abs(b.y - (sy + ey) / 2) < Math.abs(a.y - (sy + ey) / 2) ? b : a) : null;
    const midIdx = Math.floor(lv.trailLength / 2);

    const prints = [];
    for (let i = 0; i < lv.trailLength; i++) {
      let px, py;
      if (isRiver && stone) {
        if (i === midIdx) {
          px = stone.x; py = stone.y;
        } else if (i < midIdx) {
          const f = i / midIdx;
          const bx = stone.x + (sx < stone.x ? -54 : 54);
          px = clamp(sx + (bx - sx) * f, 54, W - 54);
          py = clamp(sy + (stone.y - sy) * f + Math.sin(f * Math.PI) * 28 * (t % 2 ? 1 : -1), 54, H - 54);
        } else {
          const f = (i - midIdx) / (lv.trailLength - 1 - midIdx);
          const bx = stone.x + (ex > stone.x ? 54 : -54);
          px = clamp(bx + (ex - bx) * f, 54, W - 54);
          py = clamp(stone.y + (ey - stone.y) * f + Math.sin(f * Math.PI) * 28 * (t % 2 ? -1 : 1), 54, H - 54);
        }
      } else {
        const f = i / (lv.trailLength - 1);
        const back = lv.special?.doubleBack ? Math.sin(f * Math.PI * 3) * 0.16 : 0;
        const prog = clamp(f - back, 0, 1);
        const wave = Math.sin(f * Math.PI * phase) * wind + Math.sin(f * Math.PI * 2.2) * (wind * 0.35) + (lv.special?.doubleBack ? Math.sin(f * Math.PI * 2) * 52 : 0);
        px = clamp(sx + (ex - sx) * prog + perpX * wave, 54, W - 54);
        py = clamp(sy + (ey - sy) * prog + perpY * wave, 54, H - 54);
      }
      if (!(isRiver && i === midIdx)) {
        for (const op of allPoints) {
          if (dist(px, py, op.x, op.y) < 42) {
            px = clamp(px + perpX * 36, 54, W - 54);
            py = clamp(py + perpY * 36, 54, H - 54);
          }
        }
        if (isRiver && px > 332 && px < 428) px = px < 380 ? 326 : 434;
      }
      const erased = !!lv.special?.rainGap && (i === Math.floor(lv.trailLength * 0.4) || i === Math.floor(lv.trailLength * 0.4) + 1);
      const p = { x: px, y: py, angle: ang, appearAt: i * lv.fadeTime, stepped: false, stamp: 0, fadeTimer: 0, hitCd: 0, wrongDwell: 0, erased };
      prints.push(p);
      allPoints.push(p);
    }
    for (let i = 0; i < prints.length; i++) {
      const next = prints[Math.min(i + 1, prints.length - 1)];
      const prev = prints[Math.max(i - 1, 0)];
      prints[i].angle = Math.atan2(next.y - prev.y, next.x - prev.x);
    }
    const decoys = [];
    if (lv.special?.branch) {
      const fp = prints[Math.floor(prints.length * 0.45)];
      const bAng = fp.angle + (t % 2 ? 0.75 : -0.75);
      const bAnimal = lv.animals.find(a => a !== animal) || animal;
      for (let k = 1; k <= 3; k++) {
        const bx = clamp(fp.x + Math.cos(bAng) * k * 48, 54, W - 54);
        const by = clamp(fp.y + Math.sin(bAng) * k * 48, 54, H - 54);
        if (prints.every(pr => dist(bx, by, pr.x, pr.y) >= 44) && !(isRiver && bx > 332 && bx < 428)) {
          decoys.push({ x: bx, y: by, angle: bAng, animal: bAnimal, appearAt: fp.appearAt + k * 0.2, hitCd: 0, wrongDwell: 0 });
        }
      }
    }
    if (lv.special?.decoy) {
      const mid = prints[Math.floor(prints.length * 0.5)];
      const dAng = mid.angle + Math.PI / 2;
      const dAnimal = lv.animals.find(a => a !== animal) || animal;
      for (let k = -2; k <= 2; k++) {
        if (k === 0) continue;
        const bx = clamp(mid.x + Math.cos(dAng) * k * 46, 54, W - 54);
        const by = clamp(mid.y + Math.sin(dAng) * k * 46, 54, H - 54);
        if (prints.every(pr => dist(bx, by, pr.x, pr.y) >= 44)) {
          decoys.push({ x: bx, y: by, angle: dAng, animal: dAnimal, appearAt: mid.appearAt + Math.abs(k) * 0.18, hitCd: 0, wrongDwell: 0 });
        }
      }
    }
    trails.push({ animal, dest, prints, decoys, nextIdx: 0, done: false, startTime: 0 });
  }
  return trails;
}

function buildLevel(idx) {
  const lv = LEVELS[idx];
  const df = DIFFS[state.diff];
  state.levelIdx = idx;
  state.levelStartScore = state.score;
  state.timer = Math.round(lv.timer * df.timeMul);
  state.elapsed = 0;
  state.idlePrintTimer = 0;
  state.hintsUsed = 0;
  state.hintCounted = false;
  state.wrongFlash = 0;
  state.quiz = null;
  state.replay = null;
  ui.quizPanel.classList.add('hidden');
  ui.quizPanel.innerHTML = '';
  state.activeTrail = 0;
  state.particles = [];
  state.stones = lv.special?.river ? [{ x: 380, y: 125, r: 32 }, { x: 380, y: 270, r: 32 }, { x: 380, y: 415, r: 32 }] : [];
  state.trails = generateTrails(lv, state.stones);
  state.trails[0].startTime = 0;
  toggleGuide(idx === 0);
  resizeCanvas();

  const p0 = state.trails[0].prints[0];
  let px = clamp(p0.x + (p0.x < W / 2 ? -42 : 42), 40, W - 40);
  if (lv.special?.river && px > 330 && px < 430) px = p0.x < W / 2 ? 315 : 445;
  state.player = { x: px, y: clamp(p0.y, 40, H - 40), vx: 0, vy: 0, angle: 0, walk: 0, lastStep: 0, invuln: 0 };

  state.hazards = [];
  for (const h of lv.hazards) {
    if (h.type === 'mud') {
      for (let i = 0; i < h.count; i++) {
        let mx, my;
        for (let k = 0; k < 25; k++) {
          mx = rand(120, W - 120); my = rand(100, H - 100);
          if (dist(mx, my, state.player.x, state.player.y) > 95 && dist(mx, my, p0.x, p0.y) > 70) break;
        }
        state.hazards.push({ type: 'mud', x: mx, y: my, r: h.radius, slow: h.slow, telegraph: 1.5 });
      }
    } else if (h.type === 'predator') {
      const pts = [[rand(180, 320), rand(130, 230)], [rand(440, 580), rand(130, 230)], [rand(440, 580), rand(310, 420)], [rand(180, 320), rand(310, 420)]];
      const startPt = pts.find(pt => dist(pt[0], pt[1], state.player.x, state.player.y) > 170) || pts[2];
      state.hazards.push({
        type: 'predator', x: startPt[0], y: startPt[1], pts, target: 1,
        speed: h.speed * df.predMul, coneAngle: h.coneAngle, coneRange: h.coneRange,
        angle: 0, telegraph: 1.5, alertTimer: 0
      });
    } else if (h.type === 'wind') {
      state.hazards.push({
        type: 'wind', interval: h.interval, duration: h.duration, force: h.force,
        cd: 2.5, telegraph: 0, active: 0, dirX: 1, dirY: 0
      });
    }
  }

  // Procedural background decor (grass tufts, rocks, border trees)
  state.decor = [];
  for (let i = 0; i < 65; i++) state.decor.push({ kind: 'tuft', x: rand(25, W - 25), y: rand(25, H - 25), s: rand(0.7, 1.3) });
  for (let i = 0; i < 16; i++) {
    const edge = i % 4;
    const x = edge === 0 ? rand(15, W - 15) : edge === 1 ? rand(15, W - 15) : edge === 2 ? rand(10, 35) : rand(W - 35, W - 10);
    const y = edge === 0 ? rand(10, 32) : edge === 1 ? rand(H - 32, H - 10) : rand(30, H - 30);
    state.decor.push({ kind: 'tree', x, y, r: rand(14, 21) });
  }

  buildFieldGuide(lv);
  updateHUD();
}

function updateHUD() {
  const lv = LEVELS[state.levelIdx];
  const tr = state.trails[state.activeTrail];
  ui.level.textContent = `Lv ${lv.id}/15`;
  ui.trail.textContent = `Trail ${state.activeTrail + 1}/${lv.trails}`;
  ui.lives.textContent = '♥'.repeat(Math.max(0, state.lives)) || '—';
  ui.score.textContent = `Score: ${state.score}`;
  ui.timer.textContent = `Time: ${Math.ceil(state.timer)}s`;
  ui.timer.classList.toggle('low', state.timer <= 15);

  if (tr) {
    const step = Math.min(tr.nextIdx + 1, tr.prints.length);
    const label = lv.trails > 1 ? `Trail ${state.activeTrail + 1}` : 'the trail';
    ui.obj.textContent = state.quiz
      ? `Identify the animal & destination`
      : `Follow ${label}: print ${step} of ${tr.prints.length}`;
  }

  // Tutorial tips driven generically by level.tips
  if (state.settings.hints && state.mode === 'PLAYING' && lv.tips && !state.quiz && tr) {
    const tipIdx = tr.nextIdx === 0 ? 0 : tr.nextIdx < tr.prints.length - 1 ? 1 : 2;
    ui.tip.textContent = lv.tips[Math.min(tipIdx, lv.tips.length - 1)];
    ui.tip.classList.remove('hidden');
  } else {
    ui.tip.classList.add('hidden');
  }
}

function showOverlay(html, wide = false) {
  ui.card.classList.toggle('card-wide', wide);
  ui.card.innerHTML = html;
  ui.card.style && (ui.card.style.animation = 'none', void ui.card.offsetWidth, ui.card.style.animation = '');
  ui.overlay.classList.remove('hidden');
}
function hideOverlay() { ui.overlay.classList.add('hidden'); }

function saveSettings() {
  try { localStorage.setItem('wildlife_settings', JSON.stringify(state.settings)); } catch {}
}

function loadSettings() {
  try {
    const raw = localStorage.getItem('wildlife_settings');
    if (raw) Object.assign(state.settings, JSON.parse(raw));
  } catch {}
}

function calcStars(lv) {
  const maxT = lv.timer * DIFFS[state.diff].timeMul;
  const maxL = DIFFS[state.diff].lives;
  let stars = 1;
  if (state.timer >= maxT * 0.28 && state.lives >= Math.max(1, maxL - 1)) stars++;
  if (state.timer >= maxT * 0.45 && state.lives >= maxL && state.hintsUsed === 0) stars++;
  return stars;
}

function recordHighScore() {
  if (state.score <= 0) return;
  if (!state.progress.highScores) state.progress.highScores = { easy: [], normal: [], hard: [] };
  const list = state.progress.highScores[state.diff] || [];
  list.push({ score: state.score, level: LEVELS[state.levelIdx].id });
  list.sort((a, b) => b.score - a.score);
  state.progress.highScores[state.diff] = list.slice(0, 5);
  saveProgress();
}

function renderHighScores(tab = state.diff) {
  state.mode = 'MENU';
  const tabs = Object.entries(DIFFS).map(([k, d]) =>
    `<button class="diff-btn ${tab === k ? 'active' : ''}" data-htab="${k}">${d.label}</button>`
  ).join('');
  const list = (state.progress.highScores?.[tab] || []);
  const rows = list.length
    ? list.map((e, i) => `<div class="setting-row"><span>#${i + 1} &nbsp; Lv ${e.level}</span><b>${e.score}</b></div>`).join('')
    : `<p style="font-size:0.84rem;color:#5a4d3b">No scores recorded yet for ${DIFFS[tab].label}.</p>`;
  showOverlay(`
    <h2>High Scores</h2>
    <div class="diff-row">${tabs}</div>
    <div class="settings-list">${rows}</div>
    <div class="menu-actions"><button class="btn-sec" id="act-hs-home">Back to Home</button></div>
  `);
  ui.card.querySelectorAll('[data-htab]').forEach(b => b.onclick = () => renderHighScores(b.dataset.htab));
  document.getElementById('act-hs-home').onclick = renderMenu;
}

function saveProgress() {
  try { localStorage.setItem('wildlife_progress', JSON.stringify(state.progress)); } catch {}
}

function loadProgress() {
  try {
    const raw = localStorage.getItem('wildlife_progress');
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') Object.assign(state.progress, p);
    }
  } catch {}
}

function openSettings() {
  if (state.mode !== 'PAUSED' && state.mode !== 'SETTINGS') state.prevMode = state.mode;
  state.mode = 'SETTINGS';
  showOverlay(`
    <h2>Settings</h2>
    <div class="settings-list" id="settings-rows">
      <div class="setting-row"><span>Sound</span><button class="btn-sm" id="set-mute">${state.muted ? 'Muted' : 'On'}</button></div>
      <div class="setting-row"><span>Volume (<span id="set-vol-lbl">${Math.round(state.settings.volume * 100)}%</span>)</span><input type="range" id="set-vol" min="0" max="100" value="${Math.round(state.settings.volume * 100)}"></div>
      <div class="setting-row"><span>Screen Shake</span><button class="btn-sm ${state.settings.shake ? 'btn-active' : ''}" id="set-shake">${state.settings.shake ? 'On' : 'Off'}</button></div>
      <div class="setting-row"><span>Large UI Text</span><button class="btn-sm ${state.settings.largeText ? 'btn-active' : ''}" id="set-large">${state.settings.largeText ? 'On' : 'Off'}</button></div>
      <div class="setting-row"><span>High Contrast</span><button class="btn-sm ${state.settings.highContrast ? 'btn-active' : ''}" id="set-hc">${state.settings.highContrast ? 'On' : 'Off'}</button></div>
      <div class="setting-row"><span>Hints</span><button class="btn-sm ${state.settings.hints ? 'btn-active' : ''}" id="set-hints">${state.settings.hints ? 'On' : 'Off'}</button></div>
    </div>
    <div class="menu-actions">
      <button class="btn-primary" id="act-set-close">Done</button>
    </div>
  `);
  document.getElementById('set-mute').onclick = () => { ui.btnMute.click(); openSettings(); };
  document.getElementById('set-vol').oninput = e => {
    state.settings.volume = Number(e.target.value) / 100;
    document.getElementById('set-vol-lbl').textContent = `${e.target.value}%`;
    AudioMgr.syncGain();
    saveSettings();
  };
  document.getElementById('set-shake').onclick = () => { state.settings.shake = !state.settings.shake; saveSettings(); openSettings(); };
  document.getElementById('set-large').onclick = () => { state.settings.largeText = !state.settings.largeText; saveSettings(); resizeCanvas(); openSettings(); };
  document.getElementById('set-hc').onclick = () => { state.settings.highContrast = !state.settings.highContrast; saveSettings(); buildFieldGuide(LEVELS[state.levelIdx]); openSettings(); };
  document.getElementById('set-hints').onclick = () => { state.settings.hints = !state.settings.hints; saveSettings(); updateHUD(); openSettings(); };
  document.getElementById('act-set-close').onclick = closeSettings;
}

function closeSettings() {
  const prev = state.prevMode || 'MENU';
  state.prevMode = null;
  if (prev === 'MENU') renderMenu();
  else if (prev === 'INTRO') startLevel(state.levelIdx);
  else {
    state.mode = prev === 'PAUSED' ? 'PLAYING' : prev;
    ui.btnPause.textContent = 'Pause';
    hideOverlay();
  }
}

function openHelp(fromPause = false) {
  showOverlay(`
    <h2>Controls &amp; Help</h2>
    <div class="settings-list">
      <div class="setting-row"><span>Move Ranger</span><b>WASD / Arrow Keys (or Touch Joystick)</b></div>
      <div class="setting-row"><span>Sprint (1.5x)</span><b>Shift</b></div>
      <div class="setting-row"><span>Field Guide</span><b>G key or Guide button</b></div>
      <div class="setting-row"><span>Pause / Mute</span><b>P (or Esc) / M</b></div>
    </div>
    <p style="font-size:0.82rem;text-align:left">
      <b>How to Play:</b> Step on footprints strictly in order without dwelling on wrong or decoy prints (0.5s warning grace). Avoid mud slowdowns and predator vision cones. At the trail end, classify the animal and destination using the Field Guide!
    </p>
    <div class="menu-actions">
      <button class="btn-primary" id="act-help-back">Back</button>
    </div>
  `);
  document.getElementById('act-help-back').onclick = () => {
    if (fromPause) { state.mode = 'PLAYING'; togglePause(); }
    else renderMenu();
  };
}

function renderMenu() {
  state.mode = 'MENU';
  state.quiz = null;
  state.replay = null;
  ui.btnPause.textContent = 'Pause';
  ui.quizPanel.classList.add('hidden');
  updateHUD();
  resizeCanvas();
  const diffBtns = Object.entries(DIFFS).map(([k, d]) =>
    `<button class="diff-btn ${state.diff === k ? 'active' : ''}" data-diff="${k}">${d.label}</button>`
  ).join('');
  const themeBtns = Object.entries(THEMES).map(([k, t]) =>
    `<button class="diff-btn ${state.theme === k ? 'active' : ''}" data-theme="${k}">${t.label}</button>`
  ).join('');
  showOverlay(`
    <h1>Wildlife Tracker</h1>
    <p>Follow sequential animal tracks across the reserve, dodge hazards, and identify each creature and its destination using your Field Guide.</p>
    <div class="quiz-label">Difficulty</div>
    <div class="diff-row">${diffBtns}</div>
    <div class="quiz-label">Theme</div>
    <div class="diff-row">${themeBtns}</div>
    <p style="font-size:0.78rem;color:#5a4d3b">Move: <b>WASD / Arrows</b> &nbsp;|&nbsp; Sprint: <b>Shift</b> &nbsp;|&nbsp; Guide: <b>G</b> &nbsp;|&nbsp; Pause: <b>P</b> &nbsp;|&nbsp; Mute: <b>M</b></p>
    <div class="menu-actions">
      <button class="btn-primary" id="act-start">Start Expedition</button>
      <button class="btn-sec" id="act-levels">Choose Level</button>
      <button class="btn-sec" id="act-scores">High Scores</button>
      <button class="btn-sec" id="act-help">Help</button>
    </div>
  `);
  ui.card.querySelectorAll('.diff-btn').forEach(b => b.onclick = () => {
    if (b.dataset.diff) state.diff = b.dataset.diff;
    if (b.dataset.theme) applyTheme(b.dataset.theme);
    renderMenu();
  });
  document.getElementById('act-start').onclick = () => {
    state.score = 0;
    state.lives = DIFFS[state.diff].lives;
    startLevel(0);
  };
  document.getElementById('act-levels').onclick = renderLevelSelect;
  document.getElementById('act-scores').onclick = () => renderHighScores(state.diff);
  document.getElementById('act-help').onclick = () => openHelp(false);
}

function renderLevelSelect() {
  state.mode = 'MENU';
  state.quiz = null;
  state.replay = null;
  ui.btnPause.textContent = 'Pause';
  ui.quizPanel.classList.add('hidden');
  updateHUD();
  resizeCanvas();
  const lvlBtns = LEVELS.map((lv, idx) => {
    const locked = lv.id > state.progress.unlocked;
    const st = state.progress.stars[lv.id] || 0;
    const best = state.progress.best[lv.id] || 0;
    const badge = locked ? '🔒' : (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '▶');
    const sub = best ? `${lv.newMechanic} • Best: ${best}` : lv.newMechanic;
    return `<button class="lvl-btn ${locked ? 'locked' : ''}" data-lvl="${idx}" ${locked ? 'disabled' : ''}><strong><span>Lv ${lv.id}: ${lv.name}</span><span style="color:#b87414">${badge}</span></strong><span>${sub}</span></button>`;
  }).join('');
  showOverlay(`
    <h2>Choose Level</h2>
    <p style="font-size:0.82rem;margin-bottom:0.4rem">Difficulty: <b>${DIFFS[state.diff].label}</b> (${DIFFS[state.diff].lives} hearts)</p>
    <div class="level-grid">${lvlBtns}</div>
    <div class="menu-actions">
      <button class="btn-sec" id="act-home">Back to Home</button>
    </div>
  `, true);
  ui.card.querySelectorAll('.lvl-btn').forEach(b => b.onclick = () => {
    const idx = Number(b.dataset.lvl);
    if (LEVELS[idx].id > state.progress.unlocked) return;
    state.score = 0;
    state.lives = DIFFS[state.diff].lives;
    startLevel(idx);
  });
  document.getElementById('act-home').onclick = renderMenu;
}

function startLevel(idx) {
  buildLevel(idx);
  const lv = LEVELS[idx];
  state.mode = 'INTRO';
  showOverlay(`
    <span class="badge-new">Level ${lv.id}: ${lv.newMechanic}</span>
    <h2>${lv.name}</h2>
    <p>${lv.desc}</p>
    <p style="font-size:0.85rem"><b>Trails:</b> ${lv.trails} &nbsp;•&nbsp; <b>Time:</b> ${state.timer}s</p>
    <div class="menu-actions">
      <button class="btn-primary" id="act-go">Begin Level</button>
      <button class="btn-sec" id="act-lvls">Levels</button>
      <button class="btn-sec" id="act-home">Home</button>
    </div>
  `);
  document.getElementById('act-go').onclick = () => {
    state.mode = 'PLAYING';
    hideOverlay();
    beep(520, 0.12);
    updateHUD();
  };
  document.getElementById('act-lvls').onclick = renderLevelSelect;
  document.getElementById('act-home').onclick = renderMenu;
}

function openQuiz() {
  const lv = LEVELS[state.levelIdx];
  const tr = state.trails[state.activeTrail];
  state.quiz = { animal: null, dest: null, retried: false, hint: '' };
  state.replay = null;
  updateHUD();

  const renderQuiz = () => {
    const aBtns = lv.animals.map(k =>
      `<button class="choice-btn ${state.quiz.animal === k ? 'selected' : ''}" data-a="${k}">${ANIMALS[k].name}</button>`
    ).join('');
    const dBtns = Object.keys(DESTS).map(k =>
      `<button class="choice-btn ${state.quiz.dest === k ? 'selected' : ''}" data-d="${k}">${DESTS[k].name}</button>`
    ).join('');
    const hintHtml = state.quiz.hint ? `<div class="quiz-hint">${state.quiz.hint}</div>` : '';
    ui.quizPanel.innerHTML = `
      ${hintHtml}
      <div class="quiz-col">
        <div class="quiz-label">1. Animal (Trail ${state.activeTrail + 1})</div>
        <div class="choice-grid">${aBtns}</div>
      </div>
      <div class="quiz-col">
        <div class="quiz-label">2. Destination</div>
        <div class="choice-grid">${dBtns}</div>
      </div>
      <div class="quiz-actions">
        <button class="btn-sec" id="act-replay">Replay trail</button>
        <button class="btn-primary" id="act-submit" ${state.quiz.animal && state.quiz.dest ? '' : 'disabled style="opacity:0.5"'}>Confirm</button>
      </div>
    `;
    ui.quizPanel.classList.remove('hidden');
    resizeCanvas();
    ui.quizPanel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { state.quiz.animal = b.dataset.a; renderQuiz(); });
    ui.quizPanel.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { state.quiz.dest = b.dataset.d; renderQuiz(); });
    document.getElementById('act-replay').onclick = () => {
      state.replay = { idx: state.activeTrail, timer: 0, lastBeep: -1 };
      beep(500, 0.08);
    };
    document.getElementById('act-submit').onclick = () => {
      if (state.quiz.animal === tr.animal && state.quiz.dest === tr.dest) {
        AudioMgr.playCorrect();
        const pts = 150 + lv.trailLength * 10;
        state.score += state.quiz.retried ? Math.round(pts / 2) : pts;
        tr.done = true;
        state.quiz = null;
        state.replay = null;
        ui.quizPanel.classList.add('hidden');
        resizeCanvas();
        if (state.activeTrail + 1 < state.trails.length) {
          state.activeTrail++;
          state.idlePrintTimer = 0;
          state.hintCounted = false;
          if (!lv.special?.overlap) state.trails[state.activeTrail].startTime = state.elapsed;
          state.player.invuln = 1.0;
          updateHUD();
        } else {
          AudioMgr.playClear();
          state.progress.unlocked = Math.max(state.progress.unlocked, Math.min(LEVELS.length, lv.id + 1));
          const stars = calcStars(lv);
          state.lastStars = stars;
          state.progress.stars[lv.id] = Math.max(state.progress.stars[lv.id] || 0, stars);
          const timeBonus = Math.round(state.timer * 4);
          state.score += timeBonus;
          const lvlScore = state.score - state.levelStartScore;
          state.progress.best[lv.id] = Math.max(state.progress.best[lv.id] || 0, lvlScore);
          saveProgress();
          const fact = ANIMALS[tr.animal].fact;
          const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
          if (state.levelIdx + 1 < LEVELS.length) {
            state.mode = 'LEVEL_DONE';
            showOverlay(`
              <h2>Level ${lv.id} Complete!</h2>
              <p style="font-size:1.5rem;color:#d9822b;letter-spacing:0.2rem;margin-bottom:0.35rem">${starStr}</p>
              <p>Time Bonus: <b>+${timeBonus}</b> &nbsp;|&nbsp; Level Score: <b>${lvlScore}</b> (Best: ${state.progress.best[lv.id]})</p>
              <p style="font-size:0.84rem;background:#eadfc9;padding:0.5rem;border-radius:0.4rem"><b>Wildlife Fact:</b> ${fact}</p>
              <div class="menu-actions">
                <button class="btn-primary" id="act-next">Next Level</button>
                <button class="btn-sec" id="act-lvls">Levels</button>
                <button class="btn-sec" id="act-home">Home</button>
              </div>
            `);
            document.getElementById('act-next').onclick = () => startLevel(state.levelIdx + 1);
            document.getElementById('act-lvls').onclick = renderLevelSelect;
            document.getElementById('act-home').onclick = renderMenu;
          } else {
            recordHighScore();
            state.mode = 'WIN';
            showOverlay(`
              <h2>Expedition Complete!</h2>
              <p style="font-size:1.5rem;color:#d9822b;letter-spacing:0.2rem;margin-bottom:0.35rem">${starStr}</p>
              <p>All ${LEVELS.length} wildlife levels tracked and classified on <b>${DIFFS[state.diff].label}</b> difficulty.</p>
              <p style="font-size:0.84rem;background:#eadfc9;padding:0.5rem;border-radius:0.4rem"><b>Wildlife Fact:</b> ${fact}</p>
              <p style="font-size:1.15rem;font-weight:800;color:#2b5e2b">Final Score: ${state.score}</p>
              <div class="menu-actions">
                <button class="btn-primary" id="act-again">Home</button>
                <button class="btn-sec" id="act-lvls">Choose Level</button>
              </div>
            `);
            document.getElementById('act-again').onclick = renderMenu;
            document.getElementById('act-lvls').onclick = renderLevelSelect;
          }
        }
      } else if (lv.special?.tutorial) {
        state.quiz.retried = true;
        state.hintsUsed++;
        const aHint = state.quiz.animal !== tr.animal ? `Look for: ${ANIMALS[tr.animal].clue}.` : '';
        const dHint = state.quiz.dest !== tr.dest ? `Follow the pulsing final print to the nearby ${DESTS[tr.dest].name}.` : '';
        state.quiz.hint = `Hint (retry for half points): ${[aHint, dHint].filter(Boolean).join(' ')}`;
        AudioMgr.playWrong();
        renderQuiz();
      } else {
        damagePlayer('Wrong identification! Check the Field Guide and landmark.');
        if (state.mode === 'PLAYING') renderQuiz();
      }
    };
  };
  renderQuiz();
}

function damagePlayer(reason) {
  state.lives--;
  state.player.invuln = 1.2;
  if (state.settings.shake) state.shakeTime = 0.25;
  AudioMgr.playWrong();
  spawnParticles(state.player.x, state.player.y, '#e04f3e', 14);
  if (state.lives <= 0) {
    state.quiz = null;
    state.replay = null;
    ui.quizPanel.classList.add('hidden');
    resizeCanvas();
    state.mode = 'OVER';
    state.overReason = reason;
    recordHighScore();
    showOverlay(`
      <h2 style="color:#a33128">Trail Lost</h2>
      <p>${reason}</p>
      <p>Final Score: <b>${state.score}</b></p>
      <div class="menu-actions">
        <button class="btn-primary" id="act-retry">Home</button>
        <button class="btn-sec" id="act-lvls">Choose Level</button>
      </div>
    `);
    document.getElementById('act-retry').onclick = renderMenu;
    document.getElementById('act-lvls').onclick = renderLevelSelect;
  }
  updateHUD();
}

function togglePause() {
  if (state.mode === 'PLAYING' && !state.quiz) {
    state.mode = 'PAUSED';
    ui.btnPause.textContent = 'Resume';
    showOverlay(`
      <h2>Paused</h2>
      <p>Take a breather, Ranger.</p>
      <div class="menu-actions">
        <button class="btn-primary" id="act-res">Resume</button>
        <button class="btn-sec" id="act-phelp">Help</button>
        <button class="btn-sec" id="act-lvls">Levels</button>
        <button class="btn-sec" id="act-home">Home</button>
      </div>
    `);
    document.getElementById('act-res').onclick = togglePause;
    document.getElementById('act-phelp').onclick = () => openHelp(true);
    document.getElementById('act-lvls').onclick = renderLevelSelect;
    document.getElementById('act-home').onclick = renderMenu;
  } else if (state.mode === 'PAUSED') {
    state.mode = 'PLAYING';
    ui.btnPause.textContent = 'Pause';
    hideOverlay();
  }
}

function update(dt) {
  if (state.mode !== 'PLAYING') return;
  const lv = LEVELS[state.levelIdx];
  const df = DIFFS[state.diff];

  // Update particles even while quiz is open
  state.particles = state.particles.filter(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    return p.life > 0;
  });
  if (state.quiz) {
    if (state.replay) {
      state.replay.timer += dt;
      const rTr = state.trails[state.replay.idx];
      const stepIdx = Math.floor(state.replay.timer / 0.24);
      if (stepIdx > state.replay.lastBeep && stepIdx < rTr.prints.length) {
        state.replay.lastBeep = stepIdx;
        beep(420 + stepIdx * 35, 0.06);
      }
      if (state.replay.timer > rTr.prints.length * 0.24 + 0.6) state.replay = null;
    }
    return;
  }

  state.elapsed += dt;
  state.idlePrintTimer += dt;
  if (state.settings.hints && state.idlePrintTimer >= 5.0 && !state.hintCounted) {
    state.hintCounted = true;
    state.hintsUsed++;
  }
  if (state.wrongFlash > 0) state.wrongFlash = Math.max(0, state.wrongFlash - dt);
  if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
  state.timer -= dt;
  if (state.timer <= 0) {
    state.timer = 0; state.lives = 0;
    damagePlayer('Time ran out before all trails were completed.');
    return;
  }

  // Smooth continuous player movement (accel + friction, normalized diagonals, Shift sprint)
  const pl = state.player;
  let mx = (state.keys['ArrowRight'] || state.keys['KeyD'] ? 1 : 0) - (state.keys['ArrowLeft'] || state.keys['KeyA'] ? 1 : 0);
  let my = (state.keys['ArrowDown'] || state.keys['KeyS'] ? 1 : 0) - (state.keys['ArrowUp'] || state.keys['KeyW'] ? 1 : 0);
  if (!mx && !my && (state.joy.x || state.joy.y)) { mx = state.joy.x; my = state.joy.y; }
  const sprinting = !!(state.keys['ShiftLeft'] || state.keys['ShiftRight'] || state.joy.sprint);
  let maxSpeed = 185 * (sprinting ? 1.5 : 1);
  let pushX = 0, pushY = 0;
  for (const h of state.hazards) {
    if (h.type === 'mud' && h.telegraph <= 0 && dist(pl.x, pl.y, h.x, h.y) < h.r) {
      maxSpeed *= h.slow;
      if ((Math.hypot(pl.vx, pl.vy) > 20) && Math.random() < 0.25) spawnParticles(pl.x, pl.y + 10, '#5a3d24', 1);
    } else if (h.type === 'wind' && h.active > 0) {
      pushX += h.dirX * h.force;
      pushY += h.dirY * h.force;
    }
  }
  const canWalk = (x, y) => {
    if (!lv.special?.river || x < 342 || x > 418) return true;
    return state.stones.some(s => dist(x, y, s.x, s.y) <= s.r + 6);
  };
  if (mx || my) {
    const len = Math.hypot(mx, my);
    const ix = mx / Math.max(1, len), iy = my / Math.max(1, len);
    const blend = Math.min(1, 11 * dt);
    pl.vx += (ix * maxSpeed - pl.vx) * blend;
    pl.vy += (iy * maxSpeed - pl.vy) * blend;
    pl.angle = Math.atan2(iy, ix);
    pl.walk += dt * (sprinting ? 16 : 11);
    const step = Math.floor(pl.walk / Math.PI);
    if (step > (pl.lastStep || 0)) { pl.lastStep = step; AudioMgr.playStep(); }
  } else {
    const fric = Math.exp(-11 * dt);
    pl.vx *= fric; pl.vy *= fric;
    if (Math.hypot(pl.vx, pl.vy) < 2) { pl.vx = 0; pl.vy = 0; }
  }
  const nx = clamp(pl.x + (pl.vx + pushX) * dt, 26, W - 26);
  const ny = clamp(pl.y + (pl.vy + pushY) * dt, 26, H - 26);
  if (canWalk(nx, pl.y)) pl.x = nx; else pl.vx = 0;
  if (canWalk(pl.x, ny)) pl.y = ny; else pl.vy = 0;
  if (pl.invuln > 0) pl.invuln -= dt;

  // Hazards update (every hazard telegraphs for 1.5s before acting)
  for (const h of state.hazards) {
    if (h.type === 'wind') {
      if (h.active > 0) {
        h.active -= dt;
        if (Math.random() < 0.45) addParticle({ x: h.dirX > 0 ? 10 : W - 10, y: rand(30, H - 30), vx: h.dirX * 360, vy: h.dirY * 140, life: 0.9, max: 0.9, color: '#d7ecf5', r: 2 });
      } else if (h.telegraph > 0) {
        h.telegraph -= dt;
        if (h.telegraph <= 0) { h.active = h.duration; beep(320, 0.2, 'triangle', 0.07); }
      } else {
        h.cd -= dt;
        if (h.cd <= 0) {
          const a = rand(-0.4, 0.4) + (Math.random() < 0.5 ? 0 : Math.PI);
          h.dirX = Math.cos(a); h.dirY = Math.sin(a);
          h.telegraph = 1.5; h.cd = h.interval;
          AudioMgr.playWarn();
        }
      }
      continue;
    }
    if (h.telegraph > 0) { h.telegraph -= dt; continue; }
    if (h.type === 'predator') {
      const [tx, ty] = h.pts[h.target];
      const ang = Math.atan2(ty - h.y, tx - h.x);
      h.angle = ang;
      h.x += Math.cos(ang) * h.speed * dt;
      h.y += Math.sin(ang) * h.speed * dt;
      if (dist(h.x, h.y, tx, ty) < 8) h.target = (h.target + 1) % h.pts.length;

      const d = dist(h.x, h.y, state.player.x, state.player.y);
      const aToP = Math.atan2(state.player.y - h.y, state.player.x - h.x);
      const diffA = Math.abs(Math.atan2(Math.sin(aToP - h.angle), Math.cos(aToP - h.angle)));
      if (d < h.coneRange && diffA < h.coneAngle / 2) {
        if (h.alertTimer === 0) AudioMgr.playWarn();
        h.alertTimer += dt;
        if (h.alertTimer >= 1.5 && state.player.invuln <= 0) {
          h.alertTimer = 0;
          damagePlayer('Spotted and cornered by a patrolling predator!');
          if (state.mode !== 'PLAYING') return;
        }
      } else {
        h.alertTimer = Math.max(0, h.alertTimer - dt * 1.5);
      }
    }
  }

  // Footprints fade & generous pickup / 0.5s dwell wrong-print check
  let steppedCorrectThisFrame = false;
  const activeTr = state.trails[state.activeTrail];
  if (activeTr && !activeTr.done) {
    while (activeTr.nextIdx < activeTr.prints.length && activeTr.prints[activeTr.nextIdx].erased) activeTr.nextIdx++;
    const p = activeTr.prints[activeTr.nextIdx];
    const tElapsed = state.elapsed - activeTr.startTime;
    if (p && !p.stepped && tElapsed >= p.appearAt && dist(pl.x, pl.y, p.x, p.y) < df.hitR) {
      p.stepped = true;
      p.stamp = 0.45;
      p.wrongDwell = 0;
      activeTr.nextIdx++;
      while (activeTr.nextIdx < activeTr.prints.length && activeTr.prints[activeTr.nextIdx].erased) activeTr.nextIdx++;
      state.score += 20;
      state.idlePrintTimer = 0;
      state.hintCounted = false;
      steppedCorrectThisFrame = true;
      beep(440 + activeTr.nextIdx * 35, 0.08);
      spawnParticles(p.x, p.y, '#b6e37a', 10);
      if (activeTr.nextIdx >= activeTr.prints.length) openQuiz();
    }
  }

  state.trails.forEach((trail, tIdx) => {
    if (trail.done || (!lv.special?.overlap && tIdx !== state.activeTrail)) return;
    const tElapsed = state.elapsed - trail.startTime;
    trail.prints.forEach((p, pIdx) => {
      if (p.hitCd > 0) p.hitCd -= dt;
      if (p.stamp > 0) p.stamp = Math.max(0, p.stamp - dt);
      if (tElapsed < p.appearAt || p.erased) return;
      if (tIdx === state.activeTrail && lv.special?.printLife && !p.stepped && pIdx >= trail.nextIdx) {
        p.fadeTimer += dt;
      }
      const touchingWrong = !steppedCorrectThisFrame && !p.stepped && dist(pl.x, pl.y, p.x, p.y) < df.hitR * 0.78;
      if (touchingWrong && pl.invuln <= 0 && p.hitCd <= 0) {
        if (p.wrongDwell === 0) beep(195, 0.05, 'sine', 0.04);
        p.wrongDwell += dt;
        state.wrongFlash = Math.max(state.wrongFlash, 0.2);
        if (p.wrongDwell >= 0.5) {
          p.wrongDwell = 0;
          p.hitCd = 1.2;
          damagePlayer(tIdx !== state.activeTrail ? 'Stepped on the wrong animal trail!' : 'Skipped a footprint out of order!');
        }
      } else {
        p.wrongDwell = Math.max(0, p.wrongDwell - dt * 2.5);
      }
    });
    (trail.decoys || []).forEach(d => {
      if (d.hitCd > 0) d.hitCd -= dt;
      if (tElapsed < d.appearAt) return;
      if (!steppedCorrectThisFrame && dist(pl.x, pl.y, d.x, d.y) < df.hitR * 0.78 && pl.invuln <= 0 && d.hitCd <= 0) {
        if (d.wrongDwell === 0) beep(195, 0.05, 'sine', 0.04);
        d.wrongDwell += dt;
        state.wrongFlash = Math.max(state.wrongFlash, 0.2);
        if (d.wrongDwell >= 0.5) {
          d.wrongDwell = 0; d.hitCd = 1.2;
          damagePlayer('Followed a false fork or decoy print!');
        }
      } else {
        d.wrongDwell = Math.max(0, d.wrongDwell - dt * 2.5);
      }
    });
  });

  updateHUD();
}

function drawDestination(key, d) {
  const [x, y] = d.pos;
  const lm = getTheme().landmarks;
  ctx.save(); ctx.translate(x, y); ctx.scale(1.4, 1.4);
  if (key === 'water') {
    ctx.fillStyle = lm.water; ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lm.waterRing; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-4, -2, 18, 11, 0.1, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = lm.lily; ctx.beginPath(); ctx.arc(16, -6, 5, 0, Math.PI * 2); ctx.fill();
  } else if (key === 'den') {
    ctx.fillStyle = lm.den; ctx.beginPath(); ctx.arc(0, 4, 28, Math.PI, 0); ctx.lineTo(28, 14); ctx.lineTo(-28, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lm.denCave; ctx.beginPath(); ctx.arc(0, 12, 13, Math.PI, 0); ctx.fill();
  } else if (key === 'feeding') {
    ctx.fillStyle = lm.feeding; [[-14, 2, 15], [12, 4, 14], [0, -8, 16]].forEach(([bx, by, r]) => { ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = lm.berry; [[-15, -2], [-8, 6], [10, 0], [3, -10], [16, 7]].forEach(([bx, by]) => { ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill(); });
  } else if (key === 'nest') {
    ctx.fillStyle = lm.nest; ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lm.nestInner; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lm.egg; ctx.beginPath(); ctx.ellipse(-4, -1, 4, 5, 0.2, 0, Math.PI * 2); ctx.ellipse(4, 2, 4, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  if (state.settings?.highContrast) {
    ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#111111'; ctx.lineWidth = 2;
    ctx.beginPath();
    if (key === 'water') { ctx.moveTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0); ctx.closePath(); }
    else if (key === 'den') { ctx.moveTo(0, -10); ctx.lineTo(10, 8); ctx.lineTo(-10, 8); ctx.closePath(); }
    else if (key === 'feeding') { ctx.rect(-9, -9, 18, 18); }
    else { ctx.arc(0, 0, 10, 0, Math.PI * 2); }
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(key[0].toUpperCase(), 0, 3.5);
  }
  ctx.fillStyle = 'rgba(20, 28, 20, 0.82)'; ctx.fillRect(-46, 22, 92, 15);
  ctx.fillStyle = '#f3ebd9'; ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(d.name, 0, 32);
  ctx.restore();
}

function draw() {
  const lv = LEVELS[state.levelIdx];
  const pl = state.player;
  const th = getTheme();
  const nightR = lv.special?.night;
  const v = state.view;
  const vx0 = -v.offX / v.scale, vy0 = -v.offY / v.scale;
  const vw = v.cw / v.scale, vh = v.ch / v.scale;

  ctx.save();
  const sx = state.shakeTime > 0 ? rand(-6, 6) * (state.shakeTime / 0.25) : 0;
  const sy = state.shakeTime > 0 ? rand(-6, 6) * (state.shakeTime / 0.25) : 0;
  ctx.setTransform(v.dpr * v.scale, 0, 0, v.dpr * v.scale, (v.offX + sx) * v.dpr, (v.offY + sy) * v.dpr);

  // Full-viewport themed ground (no dark side bars)
  ctx.fillStyle = th.ground;
  ctx.fillRect(vx0, vy0, vw, vh);
  ctx.fillStyle = th.patch;
  for (let i = -2; i < 8; i++) {
    ctx.beginPath(); ctx.ellipse(110 + i * 125, 260 + (i % 2 ? 75 : -65), 85, 50, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // Extra side-margin bushes & trees when viewport is wider/taller than WxH
  if (vx0 < -10) {
    for (let y = 40; y < H; y += 90) {
      for (const tx of [vx0 + 35, W - vx0 - 35]) {
        ctx.fillStyle = th.treeOuter; ctx.beginPath(); ctx.arc(tx, y, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.treeInner; ctx.beginPath(); ctx.arc(tx - 4, y - 4, 15, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // River & stepping stones
  if (lv.special?.river) {
    ctx.fillStyle = '#2d76ad';
    ctx.fillRect(342, vy0, 76, vh);
    ctx.strokeStyle = '#6eb4e3'; ctx.lineWidth = 2;
    for (let y = Math.floor(vy0 / 55) * 55; y < vy0 + vh; y += 55) {
      const off = Math.sin(state.elapsed * 2 + y) * 6;
      ctx.beginPath(); ctx.moveTo(362 + off, y); ctx.lineTo(362 + off, y + 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(398 - off, y + 18); ctx.lineTo(398 - off, y + 38); ctx.stroke();
    }
    for (const s of state.stones) {
      ctx.fillStyle = '#7e877e'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9aa396'; ctx.beginPath(); ctx.arc(s.x - 3, s.y - 3, s.r * 0.72, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Mud hazards
  for (const h of state.hazards) {
    if (h.type !== 'mud') continue;
    ctx.save(); ctx.translate(h.x, h.y);
    ctx.fillStyle = h.telegraph > 0 ? 'rgba(90,61,36,0.4)' : '#573b23';
    ctx.beginPath(); ctx.ellipse(0, 0, h.r, h.r * 0.78, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d2817'; ctx.lineWidth = 2; ctx.stroke();
    if (h.telegraph > 0) drawTelegraph(0, 0, h.telegraph);
    ctx.restore();
  }

  // Decor & Destinations
  for (const d of state.decor) {
    if (d.kind === 'tuft') {
      if (th.decorStyle === 'desert') {
        ctx.fillStyle = th.decorColor;
        ctx.fillRect(d.x - 2 * d.s, d.y - 10 * d.s, 4 * d.s, 11 * d.s);
        ctx.fillRect(d.x - 6 * d.s, d.y - 7 * d.s, 4 * d.s, 3 * d.s);
      } else if (th.decorStyle === 'arctic') {
        ctx.fillStyle = th.decorColor;
        ctx.beginPath(); ctx.ellipse(d.x, d.y, 10 * d.s, 4 * d.s, 0.1, 0, Math.PI * 2); ctx.fill();
      } else if (th.decorStyle === 'jungle') {
        ctx.fillStyle = th.decorColor;
        ctx.beginPath(); ctx.ellipse(d.x, d.y, 8 * d.s, 4 * d.s, 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(d.x + 5 * d.s, d.y - 3 * d.s, 6 * d.s, 3 * d.s, -0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = th.decorColor; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3 * d.s, d.y - 6 * d.s);
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 3 * d.s, d.y - 5 * d.s); ctx.stroke();
      }
    }
  }
  Object.entries(DESTS).forEach(([k, d]) => drawDestination(k, d));

  // Trails
  state.trails.forEach((tr, tIdx) => {
    if (tr.done || (!lv.special?.overlap && tIdx !== state.activeTrail)) return;
    const tElapsed = state.elapsed - tr.startTime;
    const isActive = tIdx === state.activeTrail;
    const showFullQuiz = !!state.quiz && isActive;

    tr.prints.forEach((p, pIdx) => {
      if (!showFullQuiz && tElapsed < p.appearAt) return;
      if (nightR && !showFullQuiz && dist(pl.x, pl.y, p.x, p.y) > nightR) return;
      if (p.erased) {
        ctx.strokeStyle = 'rgba(130, 185, 220, 0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 11, 7, 0.2, 0, Math.PI * 2); ctx.stroke();
        return;
      }

      const fadeIn = clamp((tElapsed - p.appearAt) / 0.35, 0, 1);
      let alpha = showFullQuiz ? 0.92 : p.stepped ? 0.25 : fadeIn;
      if (!showFullQuiz && lv.special?.printLife && !p.stepped && pIdx >= tr.nextIdx) {
        const minA = lv.special?.fadeOutZero ? (pIdx === 0 && tr.nextIdx === 0 ? 0.85 : 0.02) : 0.08;
        alpha *= Math.max(minA, 1 - p.fadeTimer / lv.special.printLife);
      }
      if (state.replay && isActive) {
        const rStep = state.replay.timer / 0.24;
        alpha = pIdx <= rStep ? 1 : 0.2;
      }

      const isLastQuiz = showFullQuiz && pIdx === tr.prints.length - 1;
      const isReplayHead = state.replay && isActive && Math.floor(state.replay.timer / 0.24) === pIdx;
      const isNext = !showFullQuiz && isActive && pIdx === tr.nextIdx;
      const hintGlow = state.settings.hints && isNext && state.idlePrintTimer >= 5.0;
      const pulse = (isNext || isLastQuiz || isReplayHead) ? 1 + Math.sin(state.elapsed * 7) * 0.16 : p.stamp > 0 ? 1 + (p.stamp / 0.45) * 0.35 : 1;
      const glow = (isLastQuiz || isReplayHead || hintGlow || (isNext && ((state.settings.hints && lv.special?.highlightNext) || pIdx === 0))) ? '#ffe066' : null;
      if (p.stamp > 0) {
        const t = 1 - p.stamp / 0.45;
        ctx.strokeStyle = `rgba(182, 227, 122, ${(1 - t) * 0.9})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, 16 + t * 28, 0, Math.PI * 2); ctx.stroke();
      }
      if (glow) {
        ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, 26 * pulse, 0, Math.PI * 2); ctx.stroke();
      }
      if (p.wrongDwell > 0) {
        ctx.strokeStyle = '#ff5247'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(p.wrongDwell / 0.5, 0, 1)); ctx.stroke();
      }
      drawPrintShape(ctx, tr.animal, p.x, p.y, p.angle, alpha, pulse * 2.25, glow);
      if (!showFullQuiz && isActive && pIdx === 0 && !p.stepped) {
        ctx.fillStyle = '#ffe066'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('START', p.x, p.y - 30);
      }
    });
    if (!showFullQuiz) {
      (tr.decoys || []).forEach(d => {
        if (tElapsed < d.appearAt) return;
        if (nightR && dist(pl.x, pl.y, d.x, d.y) > nightR) return;
        const fadeIn = clamp((tElapsed - d.appearAt) / 0.35, 0, 1);
        if (d.wrongDwell > 0) {
          ctx.strokeStyle = '#ff5247'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(d.x, d.y, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(d.wrongDwell / 0.5, 0, 1)); ctx.stroke();
        }
        drawPrintShape(ctx, d.animal, d.x, d.y, d.angle, fadeIn * 0.9, 2.25);
      });
    }
  });

  // Predators + Vision Cones
  for (const h of state.hazards) {
    if (h.type !== 'predator') continue;
    ctx.save(); ctx.translate(h.x, h.y);
    if (h.telegraph <= 0) {
      ctx.fillStyle = h.alertTimer > 0 ? 'rgba(225, 65, 50, 0.34)' : 'rgba(240, 175, 55, 0.22)';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, h.coneRange, h.angle - h.coneAngle / 2, h.angle + h.coneAngle / 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.rotate(h.angle);
    ctx.scale(1.75, 1.75);
    ctx.fillStyle = '#4f4640'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#362f2b'; ctx.beginPath(); ctx.arc(11, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcc4d'; ctx.fillRect(13, -3, 2, 2); ctx.fillRect(13, 1, 2, 2);
    ctx.restore();
    if (h.telegraph > 0) drawTelegraph(h.x, h.y - 30, h.telegraph);
    else if (h.alertTimer > 0) drawTelegraph(h.x, h.y - 32, 1.5 - h.alertTimer, '#ff4d4d');
  }

  // Player Ranger
  if (pl.invuln <= 0 || Math.floor(pl.invuln * 12) % 2 === 0) {
    ctx.save(); ctx.translate(pl.x, pl.y); ctx.rotate(pl.angle); ctx.scale(1.75, 1.75);
    const moving = Math.hypot(pl.vx, pl.vy) > 12;
    const stride = moving ? Math.sin(pl.walk) : 0;
    const bob = stride * 1.8;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 4, 13, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2b1b';
    ctx.beginPath(); ctx.ellipse(stride * 5, -7, 4, 2.5, 0, 0, Math.PI * 2); ctx.ellipse(-stride * 5, 7, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c6e3b'; ctx.beginPath(); ctx.arc(-3, bob * 0.5, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a8f54';
    ctx.beginPath(); ctx.arc(-stride * 3, -9.5, 3, 0, Math.PI * 2); ctx.arc(stride * 3, 9.5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b5844c'; ctx.beginPath(); ctx.arc(2, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#755029'; ctx.beginPath(); ctx.arc(2, bob * 0.3, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Border trees & particles
  for (const d of state.decor) {
    if (d.kind === 'tree') {
      if (th.decorStyle === 'desert') {
        ctx.fillStyle = th.treeInner;
        ctx.beginPath(); ctx.ellipse(d.x, d.y + 4, d.r * 0.9, d.r * 0.65, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.treeOuter;
        ctx.beginPath(); ctx.roundRect(d.x - 4, d.y - d.r * 0.9, 8, d.r, 4); ctx.fill();
      } else if (th.decorStyle === 'arctic') {
        ctx.fillStyle = th.treeOuter; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 1.15, d.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.treeInner; ctx.beginPath(); ctx.ellipse(d.x - 2, d.y - 3, d.r * 0.85, d.r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (th.decorStyle === 'jungle') {
        ctx.fillStyle = th.treeOuter; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.treeInner; ctx.beginPath(); ctx.arc(d.x - 3, d.y - 3, d.r * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#5da84e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(d.x, d.y + d.r * 0.6); ctx.quadraticCurveTo(d.x + 6, d.y + d.r * 1.3, d.x - 2, d.y + d.r * 1.7); ctx.stroke();
      } else {
        ctx.fillStyle = th.treeOuter; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.treeInner; ctx.beginPath(); ctx.arc(d.x - 3, d.y - 3, d.r * 0.72, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const a of state.ambient) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.fillStyle = a.color;
    if (th.particle === 'firefly') {
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(state.elapsed * 3 + a.phase));
      ctx.shadowColor = a.color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(0, 0, a.r, 0, Math.PI * 2); ctx.fill();
    } else if (th.particle === 'sand') {
      ctx.globalAlpha = 0.45;
      ctx.fillRect(-a.r * 2, -0.7, a.r * 4, 1.5);
    } else if (th.particle === 'snow') {
      ctx.globalAlpha = 0.65;
      ctx.beginPath(); ctx.arc(0, 0, a.r, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.globalAlpha = 0.6;
      ctx.rotate(a.phase + state.elapsed);
      ctx.beginPath(); ctx.ellipse(0, 0, a.r * 1.6, a.r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Rain visuals
  if (lv.special?.rainGap) {
    ctx.strokeStyle = 'rgba(175, 220, 245, 0.28)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 48; i++) {
      const rx = vx0 + ((i * 97 + state.elapsed * 130) % vw);
      const ry = vy0 + ((i * 53 + state.elapsed * 320) % vh);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 14); ctx.stroke();
    }
  }

  // Fog overlay
  if (lv.special?.fog) {
    const fogAlpha = state.quiz ? 0.18 : lv.special.fog;
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const fx = vx0 + ((i * 210 + state.elapsed * (12 + i * 3)) % (vw + 240)) - 120;
      const fy = 60 + i * 90;
      ctx.fillStyle = `rgba(215, 225, 220, ${fogAlpha * 0.48})`;
      ctx.beginPath(); ctx.ellipse(fx, fy, 185, 68, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = `rgba(205, 218, 212, ${fogAlpha * 0.35})`;
    ctx.fillRect(vx0, vy0, vw, vh);
    ctx.restore();
  }

  // Night flashlight overlay
  if (nightR) {
    const dim = state.quiz ? 0.28 : 0.94;
    const rad = state.quiz ? Math.max(vw, vh) : nightR;
    ctx.save();
    ctx.beginPath(); ctx.rect(vx0, vy0, vw, vh);
    ctx.arc(pl.x, pl.y, rad, 0, Math.PI * 2, true);
    ctx.fillStyle = `rgba(6, 10, 14, ${dim})`;
    ctx.fill('evenodd');
    if (!state.quiz) {
      const grad = ctx.createRadialGradient(pl.x, pl.y, rad * 0.45, pl.x, pl.y, rad);
      grad.addColorStop(0, 'rgba(6, 10, 14, 0)');
      grad.addColorStop(1, 'rgba(6, 10, 14, 0.94)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, rad, 0, Math.PI * 2); ctx.fill();
      const tr = state.trails[state.activeTrail];
      if (tr && tr.nextIdx === 0 && dist(pl.x, pl.y, tr.prints[0].x, tr.prints[0].y) > rad) {
        const a = Math.atan2(tr.prints[0].y - pl.y, tr.prints[0].x - pl.x);
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(pl.x + Math.cos(a) * (rad - 10), pl.y + Math.sin(a) * (rad - 10), 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Per-level edge vignette lighting
  if (!nightR) {
    const vigA = state.quiz ? 0.14 : Math.min(0.55, 0.14 + lv.id * 0.025 + (lv.special?.fog ? 0.12 : 0) + (lv.special?.rainGap ? 0.1 : 0));
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.36, W / 2, H / 2, Math.max(vw, vh) * 0.68);
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, `rgba(8, 12, 10, ${vigA.toFixed(2)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(vx0, vy0, vw, vh);
  }

  // Wind telegraph banner
  for (const h of state.hazards) {
    if (h.type === 'wind' && h.telegraph > 0) {
      drawTelegraph(W / 2, 42, h.telegraph);
      ctx.fillStyle = '#ffe066'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`WIND GUST ${h.dirX > 0 ? '→' : '←'}`, W / 2, 74);
    }
  }

  // 5-second idle arrow hint pointing to next print
  const activeTr = state.trails[state.activeTrail];
  if (state.settings.hints && state.mode === 'PLAYING' && !state.quiz && state.idlePrintTimer >= 5.0 && activeTr && !activeTr.done) {
    const np = activeTr.prints[activeTr.nextIdx];
    if (np) {
      const a = Math.atan2(np.y - pl.y, np.x - pl.x);
      ctx.save();
      ctx.translate(pl.x + Math.cos(a) * 40, pl.y + Math.sin(a) * 40);
      ctx.rotate(a);
      ctx.globalAlpha = 0.75 + Math.sin(state.elapsed * 6) * 0.25;
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-6, -7); ctx.lineTo(-3, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  // Brief red flash feedback on wrong print graze
  if (state.wrongFlash > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(235, 58, 48, ${clamp(state.wrongFlash * 3, 0, 0.7)})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(vx0 + 7, vy0 + 7, vw - 14, vh - 14);
    ctx.restore();
  }
  ctx.restore();
}

function drawTelegraph(x, y, rem, col = '#ffbe3d') {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(12, 8); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b140d'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('!', 0, 5);
  ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(rem / 1.5, 0, 1)); ctx.stroke();
  ctx.restore();
}

function updateAmbient(dt) {
  const th = getTheme();
  const cols = th.particleColors || ['#ffffff'];
  while (state.ambient.length < 24) {
    state.ambient.push({
      x: rand(0, W), y: rand(0, H),
      r: rand(1.8, 3.6), phase: rand(0, Math.PI * 2),
      vx: th.particle === 'sand' ? rand(45, 95) : th.particle === 'firefly' ? rand(-16, 16) : rand(-14, 14),
      vy: th.particle === 'sand' ? rand(-8, 12) : th.particle === 'firefly' ? rand(-16, 16) : rand(14, 34),
      color: cols[Math.floor(Math.random() * cols.length)]
    });
  }
  if (state.ambient.length > 24) state.ambient.length = 24;
  for (const a of state.ambient) {
    a.x += (a.vx + (th.particle === 'leaf' ? Math.sin(state.elapsed * 2 + a.phase) * 12 : 0)) * dt;
    a.y += a.vy * dt;
    if (a.x > W + 10) a.x = -10;
    if (a.x < -10) a.x = W + 10;
    if (a.y > H + 10) a.y = -10;
    if (a.y < -10) a.y = H + 10;
  }
}

let rafId = 0;
function loop(ts) {
  if (document.hidden) { rafId = 0; return; }
  const dt = Math.min(0.05, (ts - state.lastTime) / 1000 || 0);
  state.lastTime = ts;
  updateAmbient(dt);
  if (state.mode === 'PLAYING') AudioMgr.tickAmbient(dt, state.theme);
  update(dt);
  draw();
  rafId = requestAnimationFrame(loop);
}

document.addEventListener?.('visibilitychange', () => {
  if (document.hidden) {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    state.keys = {};
  } else if (!rafId) {
    state.lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }
});

window.addEventListener('keydown', e => {
  state.keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'KeyM') ui.btnMute.click();
  if (e.code === 'KeyG') toggleGuide();
});
window.addEventListener('keyup', e => state.keys[e.code] = false);
window.addEventListener('resize', resizeCanvas);
ui.btnHome.onclick = renderMenu;
ui.btnLevels.onclick = renderLevelSelect;
ui.btnGuide.onclick = () => toggleGuide();
ui.btnSettings.onclick = openSettings;
ui.btnGuideClose.onclick = () => toggleGuide(false);
ui.btnPause.onclick = togglePause;
ui.btnMute.onclick = () => {
  state.muted = !state.muted;
  ui.btnMute.textContent = state.muted ? '🔇' : '🔊';
  AudioMgr.syncGain();
  try { localStorage.setItem('wildlife_muted', state.muted ? '1' : '0'); } catch {}
};
window.addEventListener('pointerdown', () => AudioMgr.resume(), { once: true });
window.addEventListener('keydown', () => AudioMgr.resume(), { once: true });
ui.btnRestart.onclick = () => {
  ui.btnPause.textContent = 'Pause';
  if (state.mode === 'MENU') renderMenu();
  else { state.score = 0; state.lives = DIFFS[state.diff].lives; startLevel(0); }
};

if (window.matchMedia?.('(pointer: coarse)').matches) ui.touchControls?.classList.remove('hidden');
window.addEventListener('touchstart', () => ui.touchControls?.classList.remove('hidden'), { once: true, passive: true });
if (ui.touchJoystick) {
  const moveJoy = t => {
    const r = ui.touchJoystick.getBoundingClientRect();
    const dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
    const maxR = 36, d = Math.hypot(dx, dy), c = Math.min(d, maxR) / (d || 1);
    const kx = dx * c, ky = dy * c;
    state.joy.x = kx / maxR; state.joy.y = ky / maxR;
    ui.joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
  };
  const endJoy = () => { state.joy.x = 0; state.joy.y = 0; ui.joyKnob.style.transform = 'translate(0,0)'; };
  ui.touchJoystick.addEventListener('touchstart', e => { e.preventDefault(); moveJoy(e.touches[0]); }, { passive: false });
  ui.touchJoystick.addEventListener('touchmove', e => { e.preventDefault(); moveJoy(e.touches[0]); }, { passive: false });
  ui.touchJoystick.addEventListener('touchend', endJoy);
  ui.touchJoystick.addEventListener('touchcancel', endJoy);
  ui.touchSprint.addEventListener('touchstart', e => { e.preventDefault(); state.joy.sprint = true; ui.touchSprint.classList.add('active'); }, { passive: false });
  ui.touchSprint.addEventListener('touchend', () => { state.joy.sprint = false; ui.touchSprint.classList.remove('active'); });
}

loadSettings();
loadProgress();
try {
  const savedTheme = localStorage.getItem('wildlife_theme');
  if (savedTheme && THEMES[savedTheme]) state.theme = savedTheme;
  if (localStorage.getItem('wildlife_muted') === '1') {
    state.muted = true;
    ui.btnMute.textContent = '🔇';
  }
} catch {}
applyTheme(state.theme, false);
buildLevel(0);
renderMenu();
resizeCanvas();
rafId = requestAnimationFrame(loop);
