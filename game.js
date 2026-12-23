(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const hud = document.getElementById('hud');
  const controls = document.getElementById('controls');
  const touchControls = document.getElementById('touchControls');
  const touchLeft = document.getElementById('touchLeft');
  const touchRight = document.getElementById('touchRight');
  const touchPressDec = document.getElementById('touchPressDec');
  const touchPressInc = document.getElementById('touchPressInc');
  const touchGateDown = document.getElementById('touchGateDown');
  const touchGateUp = document.getElementById('touchGateUp');
  const touchRigBtns = Array.from(document.querySelectorAll('.touch-rig-btn'));
  const startOverlay = document.getElementById('startOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const levelCompleteOverlay = document.getElementById('levelCompleteOverlay');
  const victoryOverlay = document.getElementById('victoryOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const toastEl = document.getElementById('toast');

  const startBtn = document.getElementById('startBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const restartPauseBtn = document.getElementById('restartPauseBtn');
  const pauseMenuBtn = document.getElementById('pauseMenuBtn');
  const restartHudBtn = document.getElementById('restartHudBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const lcReplayBtn = document.getElementById('lcReplayBtn');
  const vicPlayAgainBtn = document.getElementById('vicPlayAgainBtn');
  const vicMenuBtn = document.getElementById('vicMenuBtn');
  const retryBtn = document.getElementById('retryBtn');
  const goMenuBtn = document.getElementById('goMenuBtn');
  const startLevelName = document.getElementById('startLevelName');
  const levelBtns = Array.from(document.querySelectorAll('.lvl-btn'));

  const lcTitle = document.getElementById('lcTitle');
  const lcDesc = document.getElementById('lcDesc');
  const lcScore = document.getElementById('lcScore');
  const lcBest = document.getElementById('lcBest');
  const lcTime = document.getElementById('lcTime');
  const lcIce = document.getElementById('lcIce');

  const vicScore = document.getElementById('vicScore');
  const vicBest = document.getElementById('vicBest');
  const vicTime = document.getElementById('vicTime');
  const vicIce = document.getElementById('vicIce');
  const muteBtn = document.getElementById('muteBtn');
  const motionBtn = document.getElementById('motionBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const purgeBtn = document.getElementById('purgeBtn');

  const hudPressure = document.getElementById('hudPressure');
  const hudTrend = document.getElementById('hudTrend');
  const pressureBar = document.getElementById('pressureBar');
  const hudOutput = document.getElementById('hudOutput');
  const hudTarget = document.getElementById('hudTarget');
  const targetZone = document.getElementById('targetZone');
  const outputBar = document.getElementById('outputBar');
  const phaseBadge = document.getElementById('phaseBadge');
  const hudScore = document.getElementById('hudScore');
  const hudCountdown = document.getElementById('hudCountdown');
  const timerPill = document.getElementById('timerPill');
  const hudTime = document.getElementById('hudTime');
  const hudBalanced = document.getElementById('hudBalanced');
  const balancedPips = Array.from(document.querySelectorAll('#balancedPips .rig-pip'));
  const hudWarnings = document.getElementById('hudWarnings');
  const integrityPips = Array.from(document.querySelectorAll('#integrityPips .pip'));

  const startBest = document.getElementById('startBest');
  const failTag = document.getElementById('failTag');
  const failTitle = document.getElementById('failTitle');
  const failDesc = document.getElementById('failDesc');
  const finalScore = document.getElementById('finalScore');
  const finalBest = document.getElementById('finalBest');
  const finalTime = document.getElementById('finalTime');
  const finalIce = document.getElementById('finalIce');

  const purgeStatus = document.getElementById('purgeStatus');
  const purgeFill = document.getElementById('purgeFill');

  const gateSliders = [0, 1, 2].map((i) => document.getElementById(`gateSlider${i}`));
  const gateVals = [0, 1, 2].map((i) => document.getElementById(`gateVal${i}`));
  const gateStates = [0, 1, 2].map((i) => document.getElementById(`gateState${i}`));
  const rigPressVals = [0, 1, 2].map((i) => document.getElementById(`rigPress${i}`));
  const rigDecBtns = [0, 1, 2].map((i) => document.getElementById(`rigDec${i}`));
  const rigIncBtns = [0, 1, 2].map((i) => document.getElementById(`rigInc${i}`));
  const gatePanels = Array.from(document.querySelectorAll('.gate-panel'));

  // ---------------------------------------------------------------------------
  // Constants & Tuning
  // ---------------------------------------------------------------------------
  const BEST_KEY = 'fjord_pressure_control_best_v1';
  const MUTE_KEY = 'fjord_sound_muted_v1';
  const MOTION_KEY = 'fjord_reduced_motion_v1';
  const GATE_CONFIG = [
    { name: 'WEST SLUICE', bleed: 0.24, power: 0.22, color: '#6fe3ff', xNorm: 0.28 },
    { name: 'CORE TURBINE', bleed: 0.18, power: 0.62, color: '#f5c15d', xNorm: 0.50 },
    { name: 'EAST SPILLWAY', bleed: 0.42, power: 0.11, color: '#58e19b', xNorm: 0.72 },
  ];

  const PHASES = [
    { name: 'CALM MELT', minInflow: 14, maxInflow: 21, rain: 0.05, snow: 0.35, targetMin: 36, targetMax: 58, iceRate: 0.14 },
    { name: 'RAIN SQUALL', minInflow: 20, maxInflow: 29, rain: 0.65, snow: 0.1, targetMin: 46, targetMax: 72, iceRate: 0.2 },
    { name: 'GLACIAL SURGE', minInflow: 26, maxInflow: 36, rain: 0.3, snow: 0.55, targetMin: 55, targetMax: 84, iceRate: 0.28 },
    { name: 'ICE JAM', minInflow: 22, maxInflow: 32, rain: 0.2, snow: 0.8, targetMin: 44, targetMax: 78, iceRate: 0.48 },
    { name: 'STORM PEAK', minInflow: 30, maxInflow: 43, rain: 0.95, snow: 0.3, targetMin: 58, targetMax: 92, iceRate: 0.32 },
  ];

  const PURGE_DURATION = 1.6;
  const PURGE_COOLDOWN = 9.0;
  const PHASE_DURATION = 22;
  const SHIFT_DURATION = 120; // 2:00 countdown shift timer
  const ALL_BALANCED_WIN_TIME = 3.0; // Hold all 3 rigs balanced with clear routes to win

  // Five solvable levels with escalating difficulty, calving rate, and faster icebergs
  const LEVELS = [
    {
      name: 'CALM INLET',
      duration: 120,
      gates: [32, 42, 24],
      rigPressures: [44, 54, 42],
      basePressure: 48,
      climbBase: 0.55,
      inflowBonus: 0,
      calveInterval: 15,
      startBlockage: 8,
      icebergs: [
        { xNorm: 0.39, vx: 0.022, halfW: 22, height: 38 },
        { xNorm: 0.61, vx: -0.020, halfW: 24, height: 42 },
      ],
    },
    {
      name: 'DRIFT PASSAGE',
      duration: 110,
      gates: [28, 48, 22],
      rigPressures: [38, 62, 40],
      basePressure: 52,
      climbBase: 0.78,
      inflowBonus: 2.5,
      calveInterval: 12.5,
      startBlockage: 14,
      icebergs: [
        { xNorm: 0.36, vx: 0.036, halfW: 23, height: 40 },
        { xNorm: 0.64, vx: -0.034, halfW: 26, height: 44 },
      ],
    },
    {
      name: 'NARROW GORGE',
      duration: 100,
      gates: [26, 52, 28],
      rigPressures: [34, 68, 36],
      basePressure: 56,
      climbBase: 1.02,
      inflowBonus: 5.0,
      calveInterval: 10.5,
      startBlockage: 20,
      icebergs: [
        { xNorm: 0.39, vx: 0.052, halfW: 22, height: 42 },
        { xNorm: 0.61, vx: -0.048, halfW: 20, height: 36 },
        { xNorm: 0.80, vx: -0.054, halfW: 22, height: 44 },
      ],
    },
    {
      name: 'CALVING FRONT',
      duration: 90,
      gates: [44, 26, 38],
      rigPressures: [72, 32, 66],
      basePressure: 60,
      climbBase: 1.28,
      inflowBonus: 7.5,
      calveInterval: 8.5,
      startBlockage: 26,
      icebergs: [
        { xNorm: 0.19, vx: 0.068, halfW: 20, height: 42 },
        { xNorm: 0.39, vx: 0.062, halfW: 21, height: 39 },
        { xNorm: 0.61, vx: -0.070, halfW: 22, height: 46 },
      ],
    },
    {
      name: 'POLAR SURGE',
      duration: 80,
      gates: [48, 34, 42],
      rigPressures: [76, 28, 70],
      basePressure: 64,
      climbBase: 1.52,
      inflowBonus: 10.0,
      calveInterval: 7.0,
      startBlockage: 30,
      icebergs: [
        { xNorm: 0.19, vx: 0.086, halfW: 19, height: 40 },
        { xNorm: 0.39, vx: -0.080, halfW: 20, height: 42 },
        { xNorm: 0.61, vx: 0.084, halfW: 20, height: 44 },
        { xNorm: 0.80, vx: -0.090, halfW: 20, height: 46 },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Procedural Web Audio Engine
  // ---------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
      this.waterGain = null;
      this.waterFilter = null;
      this.alarmTimer = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.setupAmbient();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setupAmbient() {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 2.5;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      this.waterFilter = this.ctx.createBiquadFilter();
      this.waterFilter.type = 'lowpass';
      this.waterFilter.frequency.value = 340;

      this.waterGain = this.ctx.createGain();
      this.waterGain.gain.value = 0.0;

      source.connect(this.waterFilter);
      this.waterFilter.connect(this.waterGain);
      this.waterGain.connect(this.ctx.destination);
      source.start();
    }

    updateAmbient(flowNorm, purging, active) {
      if (!this.ctx || !this.waterGain) return;
      const now = this.ctx.currentTime;
      const targetVol = this.muted || !active ? 0 : Math.min(0.24, 0.03 + flowNorm * 0.14 + (purging ? 0.09 : 0));
      const targetFreq = 240 + flowNorm * 680 + (purging ? 520 : 0);
      this.waterGain.gain.setTargetAtTime(targetVol, now, 0.12);
      this.waterFilter.frequency.setTargetAtTime(targetFreq, now, 0.12);
    }

    playClick(pitch = 1) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(80 * pitch, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playIceBreak() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [980, 1460, 2120].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.02);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.18 + idx * 0.03);
        gain.gain.setValueAtTime(0.065, now + idx * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22 + idx * 0.03);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.02);
        osc.stop(now + 0.25 + idx * 0.03);
      });
    }

    playPurge() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.75);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.82);
    }

    playBalance() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.06, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + idx * 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + 0.3 + idx * 0.06);
      });
    }

    playCalve() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.9);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.05);
    }

    playBlowout() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      // Deep valve pop
      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.42);
      oGain.gain.setValueAtTime(0.22, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(oGain);
      oGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);

      // High-pressure steam hiss burst
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sr * 0.55), sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1400, now);
      filt.frequency.exponentialRampToValueAtTime(520, now + 0.52);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.16, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
      noise.connect(filt);
      filt.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    }

    playDamage() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(42, now + 0.35);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.42);
    }

    tickAlarm(dt, active) {
      if (!active || this.muted || !this.ctx) {
        this.alarmTimer = 0;
        return;
      }
      this.alarmTimer -= dt;
      if (this.alarmTimer <= 0) {
        this.alarmTimer = 0.72;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.setValueAtTime(520, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      return this.muted;
    }
  }

  const audio = new SoundEngine();

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  let width = 1280;
  let height = 720;
  let dpr = 1;

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const savedMotion = localStorage.getItem(MOTION_KEY);

  const state = {
    mode: 'title', // 'title' | 'playing' | 'paused' | 'gameover'
    reducedMotion: savedMotion !== null ? savedMotion === '1' : prefersReduced,
    levelIndex: 0,
    time: 0,
    elapsed: 0,
    timeLeft: SHIFT_DURATION,
    pressureEscalation: 0,
    allBalancedTimer: 0,
    score: 0,
    best: parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0,
    pressure: 50,
    pressureVel: 0,
    output: 32,
    targetOutput: 46,
    nextTargetTimer: 6,
    phaseIndex: 0,
    phaseTimer: PHASE_DURATION,
    inflow: 18,
    integrity: 3,
    graceTimer: 0,
    purgeTimer: 0,
    purgeCooldown: 0,
    iceCleared: 0,
    iceSpawnTimer: 3.5,
    shake: 0,
    flashRed: 0,
    blowoutFlash: 0,
    blowouts: 0,
    toastTimer: 0,
    keys: {},
    dragGate: -1,
    gates: [
      { opening: 30, target: 30, jammed: false, flow: 0.3 },
      { opening: 40, target: 40, jammed: false, flow: 0.4 },
      { opening: 20, target: 20, jammed: false, flow: 0.2 },
    ],
    activeRig: 1,
    rigs: [
      { id: 0, label: 'RIG A', xNorm: 0.28, vx: 0, tilt: 0, bobOffset: 0.0, color: '#6fe3ff', wakeTimer: 0, steamTimer: 0.2, pressure: 48, targetPressure: 48, balanced: false, blowoutTimer: 0, blowoutCooldown: 0 },
      { id: 1, label: 'RIG B', xNorm: 0.50, vx: 0, tilt: 0, bobOffset: 2.1, color: '#f5c15d', wakeTimer: 0, steamTimer: 0.6, pressure: 54, targetPressure: 54, balanced: false, blowoutTimer: 0, blowoutCooldown: 0 },
      { id: 2, label: 'RIG C', xNorm: 0.72, vx: 0, tilt: 0, bobOffset: 4.2, color: '#58e19b', wakeTimer: 0, steamTimer: 1.0, pressure: 42, targetPressure: 42, balanced: false, blowoutTimer: 0, blowoutCooldown: 0 },
    ],
    manifoldLinks: [
      { a: 0, b: 1, flow: 0, pulse: 0 },
      { a: 1, b: 2, flow: 0, pulse: 0 },
    ],
    shockwaves: [],
    wakes: [],
    icebergs: [
      { id: 0, xNorm: 0.39, vx: 0.024, halfW: 24, height: 42, bobOffset: 0.8, blocking: false, blockCooldown: 0 },
      { id: 1, xNorm: 0.61, vx: -0.020, halfW: 28, height: 48, bobOffset: 3.1, blocking: false, blockCooldown: 0 },
    ],
    channelBlockage: 14, // 0..100% gradually choked by calving glacier slabs
    calvingTimer: 7.5,
    calving: null,       // { phase: 'crack'|'fall', t: 0, dur: 1.0, xNorm: 0.5, y: 0, vy: 0, rot: 0, size: 22 }
    iceFloes: [],
    spray: [],
    weather: [],
    floats: [],
    stars: [],
  };

  startBest.textContent = String(state.best);

  function syncAccessibilityUI() {
    if (muteBtn) {
      muteBtn.textContent = audio.muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-pressed', String(audio.muted));
      muteBtn.classList.toggle('active', audio.muted);
    }
    document.body.classList.toggle('reduced-motion', state.reducedMotion);
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', String(state.reducedMotion));
      motionBtn.classList.toggle('active', state.reducedMotion);
      motionBtn.title = state.reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF';
    }
  }
  syncAccessibilityUI();

  // ---------------------------------------------------------------------------
  // Responsive Sizing
  // ---------------------------------------------------------------------------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (state.stars.length === 0) {
      for (let i = 0; i < 64; i++) {
        state.stars.push({
          x: Math.random(),
          y: Math.random() * 0.42,
          r: 0.6 + Math.random() * 1.4,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    }
    if (state.weather.length === 0) {
      for (let i = 0; i < 120; i++) {
        state.weather.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: 0.5 + Math.random() * 1.2,
          size: 1 + Math.random() * 2.2,
        });
      }
    }
  }

  window.addEventListener('resize', resize);
  resize();

  // Compute key world coordinates dynamically from viewport
  function getLayout() {
    const damTop = height * 0.40;
    const damBottom = height * 0.74;
    const damLeft = width * 0.14;
    const damRight = width * 0.86;
    const damW = damRight - damLeft;
    const waterMinY = damTop + (damBottom - damTop) * 0.28;
    const waterMaxY = damTop - 16;
    const waterLevelY = waterMinY - (state.pressure / 100) * (waterMinY - waterMaxY);
    const gateW = Math.max(46, Math.min(92, damW * 0.095));
    const gateH = Math.max(58, (damBottom - damTop) * 0.42);
    const gateY = damTop + (damBottom - damTop) * 0.34;
    const tailraceY = damBottom + (height - damBottom) * 0.08;

    return { damTop, damBottom, damLeft, damRight, damW, waterLevelY, gateW, gateH, gateY, tailraceY };
  }

  // ---------------------------------------------------------------------------
  // Helpers & Notifications
  // ---------------------------------------------------------------------------
  function showToast(msg, duration = 2.0) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    state.toastTimer = duration;
  }

  function addFloatText(x, y, text, color = '#fff') {
    state.floats.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function setGateTarget(index, value, fromSlider = false) {
    const gate = state.gates[index];
    if (!gate) return;
    if (gate.jammed) {
      if (fromSlider) gateSliders[index].value = String(Math.round(gate.target));
      return;
    }
    const clamped = Math.max(0, Math.min(100, value));
    if (Math.abs(clamped - gate.target) >= 0.5 && fromSlider) {
      audio.playClick(0.85 + index * 0.14);
    }
    gate.target = clamped;
    if (!fromSlider) {
      gateSliders[index].value = String(Math.round(clamped));
    }
  }

  function triggerPurge() {
    if (state.mode !== 'playing') return;
    if (state.purgeCooldown > 0 || state.purgeTimer > 0) return;
    audio.unlock();
    state.purgeTimer = PURGE_DURATION;
    state.purgeCooldown = PURGE_COOLDOWN;
    state.shake = Math.max(state.shake, 10);
    audio.playPurge();
    // Emergency Purge blasts back drifting channel ice blockage
    if (state.channelBlockage > 0) {
      state.channelBlockage = Math.max(0, state.channelBlockage - 28);
    }
    if (state.icebergs.length > 2) {
      const removed = state.icebergs.pop();
      const bx = width * removed.xNorm;
      const by = getLayout().waterLevelY - 12;
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 140;
        state.spray.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 60,
          size: 3 + Math.random() * 5,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          color: '#d8f8ff',
        });
      }
    }
    showToast('EMERGENCY PURGE · ICE CLEARED', 1.8);
    addFloatText(width * 0.5, height * 0.34, '−PRESSURE PURGE', '#ff9c42');
  }

  // ---------------------------------------------------------------------------
  // Game Lifecycle
  // ---------------------------------------------------------------------------
  function resetGame() {
    const lvl = LEVELS[state.levelIndex] || LEVELS[0];
    state.elapsed = 0;
    state.timeLeft = lvl.duration;
    state.pressureEscalation = 0;
    state.allBalancedTimer = 0;
    state.score = 0;
    state.pressure = lvl.basePressure;
    state.pressureVel = 0;
    state.phaseIndex = Math.min(state.levelIndex, PHASES.length - 1);
    state.phaseTimer = PHASE_DURATION;
    state.inflow = 17 + lvl.inflowBonus;
    state.targetOutput = 46;
    state.nextTargetTimer = 7;
    state.integrity = 3;
    state.graceTimer = 0;
    state.purgeTimer = 0;
    state.purgeCooldown = 0;
    state.iceCleared = 0;
    state.iceSpawnTimer = Math.max(2.0, 4.0 - state.levelIndex * 0.4);
    state.shake = 0;
    state.flashRed = 0;
    state.blowoutFlash = 0;
    state.blowouts = 0;
    state.shockwaves = [];
    state.iceFloes = [];
    state.spray = [];
    state.floats = [];
    state.dragGate = -1;

    const starts = lvl.gates;
    state.gates.forEach((g, i) => {
      g.opening = starts[i];
      g.target = starts[i];
      g.flow = starts[i] / 100;
      g.jammed = false;
      gateSliders[i].value = String(starts[i]);
      gateSliders[i].disabled = false;
      gatePanels[i].classList.remove('jammed');
      gateStates[i].textContent = 'OK';
      gateStates[i].classList.remove('jammed');
    });

    const rigStartX = [0.28, 0.50, 0.72];
    const rigStartP = lvl.rigPressures;
    state.activeRig = 1;
    state.wakes = [];
    state.rigs.forEach((rig, i) => {
      rig.xNorm = rigStartX[i];
      rig.vx = 0;
      rig.tilt = 0;
      rig.wakeTimer = 0;
      rig.steamTimer = i * 0.35;
      rig.pressure = rigStartP[i];
      rig.targetPressure = rigStartP[i];
      rig.balanced = false;
      rig.blowoutTimer = 0;
      rig.blowoutCooldown = 0;
    });
    state.manifoldLinks.forEach((link) => {
      link.flow = 0;
      link.pulse = 0;
      link.blocked = false;
    });
    state.icebergs = lvl.icebergs.map((b, idx) => ({
      id: idx,
      xNorm: b.xNorm,
      vx: b.vx,
      halfW: b.halfW,
      height: b.height,
      bobOffset: idx * 2.1,
      blocking: false,
      blockCooldown: 0,
    }));
    state.channelBlockage = lvl.startBlockage;
    state.calvingTimer = lvl.calveInterval * 0.7;
    state.calving = null;

    syncHUD();
  }

  function selectLevel(idx) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    levelBtns.forEach((btn, i) => btn.classList.toggle('active', i === state.levelIndex));
    if (startLevelName) {
      startLevelName.textContent = `LEVEL ${state.levelIndex + 1} · ${LEVELS[state.levelIndex].name}`;
    }
  }

  function hideAllOverlays() {
    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    if (levelCompleteOverlay) levelCompleteOverlay.classList.add('hidden');
    if (victoryOverlay) victoryOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
  }

  function showMenu() {
    state.mode = 'title';
    audio.updateAmbient(0, false, false);
    hud.classList.add('hidden');
    controls.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');
    if (hudWarnings) hudWarnings.classList.add('hidden');
    hideAllOverlays();
    startOverlay.classList.remove('hidden');
  }

  function startGame() {
    audio.unlock();
    resetGame();
    state.mode = 'playing';
    hideAllOverlays();
    hud.classList.remove('hidden');
    controls.classList.remove('hidden');
    if (touchControls) touchControls.classList.remove('hidden');
    const lvl = LEVELS[state.levelIndex];
    showToast(`LVL ${state.levelIndex + 1} · ${lvl.name}`, 2.2);
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
      audio.updateAmbient(0, false, false);
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      pauseOverlay.classList.add('hidden');
    }
  }

  function endGame(reason) {
    const won = reason === 'complete' || reason === 'all_balanced';
    const isFinalVictory = won && state.levelIndex >= LEVELS.length - 1;
    state.mode = won ? (isFinalVictory ? 'victory' : 'level_complete') : 'gameover';

    audio.updateAmbient(0, false, false);
    if (won) {
      audio.playBalance();
    } else {
      audio.playDamage();
    }

    hud.classList.add('hidden');
    controls.classList.add('hidden');
    if (touchControls) touchControls.classList.add('hidden');
    if (hudWarnings) hudWarnings.classList.add('hidden');
    hideAllOverlays();

    if (reason === 'all_balanced') {
      const timeBonus = Math.round(state.timeLeft) * 15;
      const integrityBonus = state.integrity * 300;
      state.score += 1000 + timeBonus + integrityBonus;
    } else if (reason === 'complete') {
      state.score += state.integrity * 500;
    }

    const roundedScore = Math.floor(state.score);
    if (roundedScore > state.best) {
      state.best = roundedScore;
      localStorage.setItem(BEST_KEY, String(state.best));
    }
    startBest.textContent = state.best.toLocaleString();

    if (isFinalVictory && victoryOverlay) {
      vicScore.textContent = roundedScore.toLocaleString();
      vicBest.textContent = state.best.toLocaleString();
      vicTime.textContent = formatTime(state.timeLeft);
      vicIce.textContent = String(state.iceCleared);
      victoryOverlay.classList.remove('hidden');
      return;
    }

    if (won && levelCompleteOverlay) {
      lcTitle.textContent = reason === 'all_balanced' ? `Level ${state.levelIndex + 1} Balanced!` : `Level ${state.levelIndex + 1} Complete!`;
      lcDesc.textContent =
        reason === 'all_balanced'
          ? `All 3 U-tubes held equal with ${formatTime(state.timeLeft)} remaining.`
          : `Countdown reached 00:00 with ${state.integrity} integrity remaining.`;
      lcScore.textContent = roundedScore.toLocaleString();
      lcBest.textContent = state.best.toLocaleString();
      lcTime.textContent = formatTime(state.timeLeft);
      lcIce.textContent = String(state.iceCleared);
      levelCompleteOverlay.classList.remove('hidden');
      return;
    }

    gameOverOverlay.classList.remove('hidden');
    if (reason === 'blocked') {
      failTag.textContent = 'CHANNEL FROZEN';
      failTag.classList.remove('success');
      failTag.classList.add('danger');
      failTitle.textContent = 'Routes Blocked';
      failDesc.textContent = 'Calving glacier ice completely choked the fjord channel before all rigs balanced.';
    } else if (reason === 'high') {
      failTag.textContent = 'DAM BREACH';
      failTag.classList.remove('success');
      failTag.classList.add('danger');
      failTitle.textContent = 'Over-Pressure Failure';
      failDesc.textContent = 'The glacial reservoir exceeded structural containment.';
    } else {
      failTag.textContent = 'GRID COLLAPSE';
      failTag.classList.remove('success');
      failTag.classList.add('danger');
      failTitle.textContent = 'Turbine Dry-Out';
      failDesc.textContent = 'Reservoir pressure dropped too low to drive the fjord turbines.';
    }

    finalScore.textContent = roundedScore.toLocaleString();
    finalBest.textContent = state.best.toLocaleString();
    finalTime.textContent = formatTime(state.elapsed);
    finalIce.textContent = String(state.iceCleared);
  }

  // ---------------------------------------------------------------------------
  // Event Listeners
  // ---------------------------------------------------------------------------
  startBtn.addEventListener('click', startGame);
  retryBtn.addEventListener('click', startGame);
  if (restartHudBtn) restartHudBtn.addEventListener('click', startGame);
  if (pauseMenuBtn) pauseMenuBtn.addEventListener('click', showMenu);
  if (lcReplayBtn) lcReplayBtn.addEventListener('click', startGame);
  if (goMenuBtn) goMenuBtn.addEventListener('click', showMenu);
  if (vicPlayAgainBtn) {
    vicPlayAgainBtn.addEventListener('click', () => {
      selectLevel(0);
      startGame();
    });
  }
  if (vicMenuBtn) vicMenuBtn.addEventListener('click', showMenu);
  if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
      selectLevel(state.levelIndex + 1);
      startGame();
    });
  }
  levelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playClick(1.1);
      selectLevel(parseInt(btn.dataset.level || '0', 10));
    });
  });
  resumeBtn.addEventListener('click', togglePause);
  restartPauseBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  purgeBtn.addEventListener('click', triggerPurge);

  muteBtn.addEventListener('click', () => {
    audio.unlock();
    audio.toggleMute();
    syncAccessibilityUI();
    showToast(audio.muted ? 'SOUND OFF' : 'SOUND ON', 1.1);
  });

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      localStorage.setItem(MOTION_KEY, state.reducedMotion ? '1' : '0');
      syncAccessibilityUI();
      showToast(state.reducedMotion ? 'REDUCED MOTION ON' : 'FULL MOTION ON', 1.2);
    });
  }

  gateSliders.forEach((slider, i) => {
    slider.addEventListener('input', (e) => {
      audio.unlock();
      setGateTarget(i, parseFloat(e.target.value), true);
    });
  });

  function adjustRigPressure(index, delta) {
    const rig = state.rigs[index];
    if (!rig) return;
    audio.unlock();
    state.activeRig = index;
    const next = Math.max(0, Math.min(100, rig.targetPressure + delta));
    const applied = next - rig.targetPressure;
    rig.targetPressure = next;

    // Ripple pressure changes into directly connected neighboring rigs via manifold pipes
    const coupling = 0.32;
    const L = getLayout();
    state.manifoldLinks.forEach((link) => {
      if (link.a === index || link.b === index) {
        const neighborIdx = link.a === index ? link.b : link.a;
        const neighbor = state.rigs[neighborIdx];
        if (!neighbor) return;
        const transfer = applied * coupling;
        neighbor.targetPressure = Math.max(0, Math.min(100, neighbor.targetPressure + transfer));
        const dir = link.a === index ? 1 : -1;
        link.flow = dir * Math.sign(applied || delta);
        link.pulse = 1.0;
        if (Math.abs(transfer) >= 1) {
          addFloatText(
            width * neighbor.xNorm,
            L.waterLevelY - 46,
            `${transfer > 0 ? '+' : ''}${Math.round(transfer)}%`,
            'rgba(182, 232, 250, 0.85)'
          );
        }
      }
    });

    // Also nudge overall reservoir pressure slightly so the controls feel connected
    state.pressure = Math.max(0, Math.min(100, state.pressure + delta * 0.16));
    audio.playClick(delta > 0 ? 1.15 : 0.78);
    addFloatText(
      width * rig.xNorm,
      L.waterLevelY - 58,
      `${delta > 0 ? '+' : ''}${delta}% PSI`,
      delta > 0 ? '#ff9c42' : '#6fe3ff'
    );
    syncHUD();
  }

  rigDecBtns.forEach((btn, i) => {
    if (!btn) return;
    btn.addEventListener('click', () => adjustRigPressure(i, -10));
  });

  rigIncBtns.forEach((btn, i) => {
    if (!btn) return;
    btn.addEventListener('click', () => adjustRigPressure(i, 10));
  });

  // Mobile touch hold bindings for rig movement & gate adjustments
  function bindTouchHold(el, keyCode) {
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      audio.unlock();
      state.keys[keyCode] = true;
      el.classList.add('pressed');
    };
    const release = () => {
      state.keys[keyCode] = false;
      el.classList.remove('pressed');
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  bindTouchHold(touchLeft, 'ArrowLeft');
  bindTouchHold(touchRight, 'ArrowRight');
  bindTouchHold(touchGateUp, 'ArrowUp');
  bindTouchHold(touchGateDown, 'ArrowDown');

  if (touchPressDec) {
    touchPressDec.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      adjustRigPressure(state.activeRig, -10);
    });
  }
  if (touchPressInc) {
    touchPressInc.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      adjustRigPressure(state.activeRig, 10);
    });
  }
  touchRigBtns.forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio.unlock();
      const idx = parseInt(btn.dataset.rig || '0', 10);
      state.activeRig = idx;
      audio.playClick(0.95 + idx * 0.14);
      showToast(`${state.rigs[idx].label} SELECTED`, 0.9);
      syncHUD();
    });
  });

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Tab'
    ) {
      e.preventDefault();
    }
    state.keys[code] = true;

    if (code === 'KeyP' || code === 'Escape') {
      if (state.mode === 'playing' || state.mode === 'paused') togglePause();
    } else if (code === 'KeyR' && (state.mode === 'playing' || state.mode === 'paused')) {
      startGame();
    } else if (code === 'KeyM') {
      audio.toggleMute();
      syncAccessibilityUI();
    } else if (code === 'Tab' && state.mode === 'playing') {
      state.activeRig = (state.activeRig + (e.shiftKey ? 2 : 1)) % state.rigs.length;
      audio.playClick(0.95 + state.activeRig * 0.14);
      showToast(`${state.rigs[state.activeRig].label} SELECTED`, 1.1);
    } else if ((code === 'Digit1' || code === 'Digit2' || code === 'Digit3') && state.mode === 'playing') {
      const idx = code === 'Digit1' ? 0 : code === 'Digit2' ? 1 : 2;
      state.activeRig = idx;
      audio.playClick(0.95 + idx * 0.14);
      showToast(`${state.rigs[idx].label} SELECTED`, 1.1);
    } else if ((code === 'Equal' || code === 'NumpadAdd') && state.mode === 'playing') {
      adjustRigPressure(state.activeRig, 5);
    } else if ((code === 'Minus' || code === 'NumpadSubtract') && state.mode === 'playing') {
      adjustRigPressure(state.activeRig, -5);
    } else if (code === 'Space') {
      if (state.mode === 'title') {
        startGame();
      } else if (state.mode === 'playing') {
        triggerPurge();
      }
    } else if (code === 'Enter' && (state.mode === 'title' || state.mode === 'gameover')) {
      startGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    state.keys[e.code] = false;
  });

  // Canvas interactions: click ice floes to shatter, or drag directly on a gate
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    audio.unlock();
    const pos = getCanvasPos(e);

    // 1. Check ice floes (generous hit radius for snappy tapping)
    for (let i = state.iceFloes.length - 1; i >= 0; i--) {
      const floe = state.iceFloes[i];
      const dx = pos.x - floe.x;
      const dy = pos.y - floe.y;
      if (dx * dx + dy * dy <= (floe.r + 18) * (floe.r + 18)) {
        shatterIce(i);
        return;
      }
    }

    // 1b. Check floating glacier-floe rig on-canvas -/+ pressure buttons & selection
    const L = getLayout();
    for (let i = 0; i < state.rigs.length; i++) {
      const rig = state.rigs[i];
      const rx = width * rig.xNorm;
      const waveAmp = 2.2 + (state.pressure / 100) * 5.8 + (state.purgeTimer > 0 ? 4 : 0);
      const waterY =
        L.waterLevelY +
        Math.sin(rx * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(rx * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      const bobY = waterY + Math.sin(state.time * 2.2 + rig.bobOffset) * 2.6;
      const btnY = bobY + 20;

      if (Math.hypot(pos.x - (rx - 28), pos.y - btnY) <= 13) {
        adjustRigPressure(i, -10);
        return;
      }
      if (Math.hypot(pos.x - (rx + 28), pos.y - btnY) <= 13) {
        adjustRigPressure(i, 10);
        return;
      }

      if (Math.abs(pos.x - rx) <= 44 && pos.y >= bobY - 64 && pos.y <= bobY + 12) {
        state.activeRig = i;
        audio.playClick(0.95 + i * 0.14);
        showToast(`${rig.label} SELECTED`, 1.0);
        return;
      }
    }

    // 2. Check direct gate drag
    for (let i = 0; i < 3; i++) {
      const gx = width * GATE_CONFIG[i].xNorm;
      if (
        Math.abs(pos.x - gx) <= L.gateW * 0.65 &&
        pos.y >= L.gateY - 10 &&
        pos.y <= L.gateY + L.gateH + 14
      ) {
        if (!state.gates[i].jammed) {
          state.dragGate = i;
          const pct = (1 - (pos.y - L.gateY) / L.gateH) * 100;
          setGateTarget(i, pct);
        } else {
          showToast('SHATTER ICE TO UNJAM GATE', 1.2);
        }
        return;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (state.dragGate < 0 || state.mode !== 'playing') return;
    const pos = getCanvasPos(e);
    const L = getLayout();
    const pct = (1 - (pos.y - L.gateY) / L.gateH) * 100;
    setGateTarget(state.dragGate, pct);
  });

  window.addEventListener('pointerup', () => {
    state.dragGate = -1;
  });

  // ---------------------------------------------------------------------------
  // Ice Floes (Debris Hazard)
  // ---------------------------------------------------------------------------
  function spawnIceFloe() {
    const gateIdx = Math.floor(Math.random() * 3);
    const targetX = width * GATE_CONFIG[gateIdx].xNorm;
    const startLeft = Math.random() < 0.5;
    const startX = startLeft ? width * 0.08 : width * 0.92;
    const L = getLayout();
    const floe = {
      x: startX,
      y: L.waterLevelY - 4,
      targetX,
      gateIdx,
      r: 18 + Math.random() * 9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.6,
      speed: 26 + Math.random() * 18 + state.phaseIndex * 4,
      jammed: false,
      points: [],
    };
    const verts = 6 + Math.floor(Math.random() * 3);
    for (let i = 0; i < verts; i++) {
      const a = (i / verts) * Math.PI * 2;
      const rad = floe.r * (0.76 + Math.random() * 0.34);
      floe.points.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.68 });
    }
    state.iceFloes.push(floe);
  }

  function shatterIce(index) {
    const floe = state.iceFloes[index];
    if (!floe) return;

    if (floe.jammed) {
      const g = state.gates[floe.gateIdx];
      g.jammed = false;
      gateSliders[floe.gateIdx].disabled = false;
      gatePanels[floe.gateIdx].classList.remove('jammed');
      gateStates[floe.gateIdx].textContent = 'OK';
      gateStates[floe.gateIdx].classList.remove('jammed');
      addFloatText(floe.x, floe.y - 18, 'GATE CLEARED +150', '#58e19b');
      state.score += 150;
    } else {
      addFloatText(floe.x, floe.y - 18, '+75', '#6fe3ff');
      state.score += 75;
    }

    state.iceCleared += 1;
    state.shake = Math.max(state.shake, 4);
    audio.playIceBreak();

    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 170;
      state.spray.push({
        x: floe.x,
        y: floe.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        size: 3 + Math.random() * 5,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color: i % 2 === 0 ? '#d8f8ff' : '#6fe3ff',
      });
    }

    state.iceFloes.splice(index, 1);
  }

  // ---------------------------------------------------------------------------
  // Simulation Step
  // ---------------------------------------------------------------------------
  function updateSimulation(dt) {
    state.time += dt;

    // Gentle animated background on title / gameover
    if (state.mode !== 'playing') {
      updateWeather(dt, PHASES[0]);
      emitWaterfallSpray(dt, 0.35);
      updateIcebergs(dt);
      updateRigsAmbient(dt);
      updateParticles(dt);
      return;
    }

    const lvl = LEVELS[state.levelIndex] || LEVELS[0];
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    state.pressureEscalation = Math.min(1, state.elapsed / lvl.duration);

    // Countdown shift complete!
    if (state.timeLeft <= 0) {
      endGame('complete');
      return;
    }

    // Lose condition if calving ice completely blocks fjord channel before victory
    if (state.channelBlockage >= 100) {
      endGame('blocked');
      return;
    }

    // Win condition: hold all 3 rigs balanced while manifold routes are open
    const allRigsBalanced = state.rigs.every((r) => r.balanced);
    const routesClear = state.manifoldLinks.every((l) => !l.blocked);
    if (allRigsBalanced && routesClear) {
      state.allBalancedTimer += dt;
      if (state.allBalancedTimer >= ALL_BALANCED_WIN_TIME) {
        endGame('all_balanced');
        return;
      }
    } else {
      state.allBalancedTimer = Math.max(0, state.allBalancedTimer - dt * 1.5);
    }

    // Toast fade
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }

    // Keyboard smooth gate adjustments
    const keyRate = 68;
    if (state.keys.KeyQ) setGateTarget(0, state.gates[0].target + keyRate * dt);
    if (state.keys.KeyA) setGateTarget(0, state.gates[0].target - keyRate * dt);
    if (state.keys.KeyW) setGateTarget(1, state.gates[1].target + keyRate * dt);
    if (state.keys.KeyS) setGateTarget(1, state.gates[1].target - keyRate * dt);
    if (state.keys.KeyE) setGateTarget(2, state.gates[2].target + keyRate * dt);
    if (state.keys.KeyD) setGateTarget(2, state.gates[2].target - keyRate * dt);

    // Arrow key navigation for the selected floating glacier-floe rig
    updateIcebergs(dt);
    updateCalving(dt);
    updateRigs(dt);

    // Phase progression
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phaseIndex = (state.phaseIndex + 1) % PHASES.length;
      state.phaseTimer = PHASE_DURATION;
      showToast(`INCOMING: ${PHASES[state.phaseIndex].name}`, 2.4);
    }
    const phase = PHASES[state.phaseIndex];

    // Smoothly shift inflow inside phase band and ramp upward as countdown progresses
    const waveMod = Math.sin(state.elapsed * 0.45) * 0.5 + 0.5;
    const rampBonus = Math.min(10, state.elapsed * 0.045) + lvl.inflowBonus + state.pressureEscalation * 8.5 + (state.channelBlockage / 100) * 4.5;
    const desiredInflow = phase.minInflow + (phase.maxInflow - phase.minInflow) * waveMod + rampBonus;
    state.inflow += (desiredInflow - state.inflow) * Math.min(1, dt * 1.4);

    // Target MW shifts periodically
    state.nextTargetTimer -= dt;
    if (state.nextTargetTimer <= 0) {
      state.nextTargetTimer = 6.5 + Math.random() * 4.5;
      state.targetOutput = Math.round(phase.targetMin + Math.random() * (phase.targetMax - phase.targetMin));
    }

    // Purge timers
    if (state.purgeTimer > 0) state.purgeTimer = Math.max(0, state.purgeTimer - dt);
    if (state.purgeCooldown > 0) state.purgeCooldown = Math.max(0, state.purgeCooldown - dt);

    // Gate actuation & flow calculations
    let totalBleed = 0;
    let rawPower = 0;
    let totalFlowNorm = 0;
    const headFactor = 0.7 + (state.pressure / 100) * 0.65;

    state.gates.forEach((g, i) => {
      const cfg = GATE_CONFIG[i];
      g.opening += (g.target - g.opening) * Math.min(1, dt * 8);
      g.flow = g.opening / 100;
      totalBleed += g.opening * cfg.bleed * headFactor;
      rawPower += g.opening * cfg.power * headFactor;
      totalFlowNorm += g.flow;
    });

    const purgeBleed = state.purgeTimer > 0 ? 34 : 0;
    const netDelta = (state.inflow - totalBleed - purgeBleed) * 0.38;
    state.pressureVel = netDelta;
    state.pressure = Math.max(0, Math.min(100, state.pressure + netDelta * dt));
    state.output = state.output + (Math.min(100, rawPower) - state.output) * Math.min(1, dt * 6);

    // Score ticks: reward staying in output target band & safe pressure
    const diff = Math.abs(state.output - state.targetOutput);
    const inTargetBand = diff <= 11;
    const inSafePressure = state.pressure >= 18 && state.pressure <= 84;
    if (inTargetBand && inSafePressure) {
      state.score += 36 * dt;
    } else if (inSafePressure) {
      state.score += 10 * dt;
    }

    // Critical pressure & damage handling
    if (state.graceTimer > 0) state.graceTimer -= dt;
    const criticalHigh = state.pressure >= 90;
    const criticalLow = state.pressure <= 8;
    audio.tickAlarm(dt, criticalHigh || criticalLow);

    if (criticalHigh) {
      state.shake = Math.max(state.shake, 3.5);
      state.flashRed = Math.min(0.6, state.flashRed + dt * 1.4);
    } else {
      state.flashRed = Math.max(0, state.flashRed - dt * 1.8);
    }

    if ((state.pressure >= 99.6 || state.pressure <= 0.4) && state.graceTimer <= 0) {
      state.integrity -= 1;
      state.graceTimer = 2.6;
      state.shake = 14;
      state.flashRed = 0.75;
      audio.playDamage();

      if (state.integrity <= 0) {
        endGame(state.pressure >= 99.6 ? 'high' : 'low');
        return;
      }

      if (state.pressure >= 99.6) {
        triggerBlowout(width * 0.5, getLayout().damTop + 28, 'DAM CREST', -1);
        state.pressure = 76;
        showToast('STRUCTURAL BLOWOUT! INTEGRITY DAMAGED', 2.4);
      } else {
        state.pressure = 24;
        showToast('RESERVOIR REFILL! INTEGRITY DAMAGED', 2.2);
      }
    }

    // Ice floe spawning & movement
    state.iceSpawnTimer -= dt;
    if (state.iceSpawnTimer <= 0 && state.iceFloes.length < 4) {
      spawnIceFloe();
      const base = 1 / Math.max(0.12, phase.iceRate);
      state.iceSpawnTimer = Math.max(2.6, base * (0.75 + Math.random() * 0.55));
    }

    const L = getLayout();
    for (let i = state.iceFloes.length - 1; i >= 0; i--) {
      const floe = state.iceFloes[i];
      floe.y = L.waterLevelY - 2 + Math.sin(state.time * 3 + i) * 3;
      if (!floe.jammed) {
        const dx = floe.targetX - floe.x;
        if (Math.abs(dx) < 8) {
          floe.x = floe.targetX;
          floe.jammed = true;
          const g = state.gates[floe.gateIdx];
          if (!g.jammed) {
            g.jammed = true;
            g.target = Math.max(0, Math.min(g.target, 12));
            gateSliders[floe.gateIdx].disabled = true;
            gatePanels[floe.gateIdx].classList.add('jammed');
            gateStates[floe.gateIdx].textContent = 'JAMMED';
            gateStates[floe.gateIdx].classList.add('jammed');
            audio.playDamage();
            showToast(`${GATE_CONFIG[floe.gateIdx].name} JAMMED! CLICK ICE`, 2.2);
          }
        } else {
          floe.x += Math.sign(dx) * floe.speed * dt;
          floe.angle += floe.spin * dt;
        }
      }
    }

    // Ambient sound & visuals
    audio.updateAmbient(totalFlowNorm / 3, state.purgeTimer > 0, true);
    updateWeather(dt, phase);
    emitWaterfallSpray(dt, totalFlowNorm / 3 + (state.purgeTimer > 0 ? 0.8 : 0));
    updateParticles(dt);

    state.shake = Math.max(0, state.shake - dt * 26);

    syncHUD();
  }

  function updateWeather(dt, phase) {
    const isRain = phase.rain > phase.snow;
    for (const p of state.weather) {
      if (isRain) {
        p.x -= 45 * dt * p.speed;
        p.y += 420 * dt * p.speed;
      } else {
        p.x += Math.sin(state.time * 1.4 + p.size) * 28 * dt;
        p.y += 58 * dt * p.speed;
      }
      if (p.y > height + 10) {
        p.y = -10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
    }
  }

  function emitWaterfallSpray(dt, intensity) {
    const L = getLayout();
    const spawnCount = state.mode === 'playing' ? 1 : 0;

    for (let i = 0; i < 3; i++) {
      const flow = state.mode === 'playing' ? state.gates[i].flow : 0.25;
      if (flow < 0.05) continue;
      const gx = width * GATE_CONFIG[i].xNorm;
      const count = Math.ceil(flow * 3.2) + spawnCount;
      for (let k = 0; k < count; k++) {
        if (state.spray.length > 260) break;
        state.spray.push({
          x: gx + (Math.random() - 0.5) * L.gateW * 0.75 * flow,
          y: L.tailraceY - 4 + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * (65 + flow * 95),
          vy: -(28 + Math.random() * 68 * flow),
          size: 2.5 + Math.random() * (4.5 * flow + 1.5),
          life: 0.4 + Math.random() * 0.45,
          maxLife: 0.85,
          color: 'rgba(218, 246, 255, 0.85)',
        });
      }
    }

    if (state.purgeTimer > 0) {
      for (let k = 0; k < 6; k++) {
        if (state.spray.length > 320) break;
        state.spray.push({
          x: width * 0.5 + (Math.random() - 0.5) * 90,
          y: L.tailraceY - 12,
          vx: (Math.random() - 0.5) * 260,
          vy: -(60 + Math.random() * 140),
          size: 5 + Math.random() * 7,
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          color: 'rgba(255, 224, 186, 0.9)',
        });
      }
    }
    void dt;
    void intensity;
  }

  function updateParticles(dt) {
    for (let i = state.spray.length - 1; i >= 0; i--) {
      const p = state.spray[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.spray.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 170 * dt;
    }

    for (let i = state.floats.length - 1; i >= 0; i--) {
      const f = state.floats[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) state.floats.splice(i, 1);
    }

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      sw.r += sw.speed * dt;
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }

    if (state.blowoutFlash > 0) {
      state.blowoutFlash = Math.max(0, state.blowoutFlash - dt * 2.4);
    }
  }

  function triggerBlowout(x, y, label, rigIndex = -1) {
    state.blowouts += 1;
    state.shake = Math.max(state.shake, rigIndex >= 0 ? 12 : 16);
    state.flashRed = Math.max(state.flashRed, 0.72);
    state.blowoutFlash = 0.65;
    audio.playBlowout();

    // Expanding shockwave rings
    state.shockwaves.push({ x, y, r: 10, speed: 240, life: 0.65, maxLife: 0.65, color: '#ff9c42' });
    state.shockwaves.push({ x, y, r: 4, speed: 170, life: 0.55, maxLife: 0.55, color: '#ff4f5e' });

    // Steam geyser + flying sparks & mist burst
    for (let i = 0; i < 28; i++) {
      const isSpark = i % 3 === 0;
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * (isSpark ? 1.55 : 0.85);
      const speed = isSpark ? 120 + Math.random() * 210 : 80 + Math.random() * 185;
      state.spray.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isSpark ? 2.5 + Math.random() * 2.5 : 5 + Math.random() * 6,
        life: isSpark ? 0.5 + Math.random() * 0.35 : 0.75 + Math.random() * 0.45,
        maxLife: 1.2,
        color: isSpark ? (i % 2 === 0 ? '#ffd073' : '#ff5f6d') : 'rgba(240, 249, 255, 0.9)',
      });
    }

    addFloatText(x, y - 28, 'BLOWOUT!', '#ff4f5e');

    if (rigIndex >= 0) {
      const rig = state.rigs[rigIndex];
      rig.blowoutTimer = 1.2;
      rig.blowoutCooldown = 4.2;
      rig.targetPressure = 52;
      rig.pressure = Math.min(rig.pressure, 66);
      rig.balanced = false;
      state.score = Math.max(0, state.score - 120);
      showToast(`PRESSURE BLOWOUT — ${label} VENTING!`, 2.2);

      // Pressure blowdown ripples gently into connected neighbors
      state.manifoldLinks.forEach((link) => {
        if (link.a === rigIndex || link.b === rigIndex) {
          const nIdx = link.a === rigIndex ? link.b : link.a;
          const neighbor = state.rigs[nIdx];
          if (neighbor) {
            neighbor.targetPressure = Math.max(0, neighbor.targetPressure - 12);
          }
          link.flow = link.a === rigIndex ? -1 : 1;
          link.pulse = 1.0;
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // HUD Sync
  // ---------------------------------------------------------------------------
  function syncHUD() {
    const p = Math.round(state.pressure);
    hudPressure.textContent = `${p}%`;
    pressureBar.style.width = `${p}%`;

    if (p >= 85 || p <= 15) {
      pressureBar.style.background = 'linear-gradient(90deg, #ff4f5e, #ff9c42)';
      hudPressure.style.color = '#ff727f';
    } else if (p >= 70 || p <= 28) {
      pressureBar.style.background = 'linear-gradient(90deg, #f5c15d, #ff9c42)';
      hudPressure.style.color = '#f5c15d';
    } else {
      pressureBar.style.background = 'linear-gradient(90deg, #6fe3ff, #58e19b)';
      hudPressure.style.color = '#edf6f9';
    }

    hudTrend.textContent = state.pressureVel > 0.6 ? '↑' : state.pressureVel < -0.6 ? '↓' : '→';
    hudTrend.style.color = state.pressureVel > 0.6 ? '#ff9c42' : state.pressureVel < -0.6 ? '#6fe3ff' : '#58e19b';

    hudOutput.textContent = String(Math.round(state.output));
    hudTarget.textContent = `${state.targetOutput} MW`;
    outputBar.style.width = `${Math.min(100, Math.max(0, state.output))}%`;
    targetZone.style.left = `${Math.max(0, state.targetOutput - 11)}%`;
    targetZone.style.width = '22%';

    phaseBadge.textContent = `LVL ${state.levelIndex + 1} · ${LEVELS[state.levelIndex].name}`;
    hudScore.textContent = Math.floor(state.score).toLocaleString();
    hudTime.textContent = formatTime(state.elapsed);
    if (hudCountdown) {
      hudCountdown.textContent = formatTime(state.timeLeft);
    }
    if (timerPill) {
      timerPill.classList.toggle('warn', state.timeLeft <= 30 && state.timeLeft > 15);
      timerPill.classList.toggle('crit', state.timeLeft <= 15);
    }

    integrityPips.forEach((pip, i) => {
      pip.classList.toggle('active', i < state.integrity);
    });

    // Balanced rigs summary & status pips
    const balancedCount = state.rigs.filter((r) => r.balanced).length;
    if (hudBalanced) {
      hudBalanced.textContent = `${balancedCount} / ${state.rigs.length}`;
      hudBalanced.style.color = balancedCount === state.rigs.length ? '#58e19b' : '#edf6f9';
    }
    balancedPips.forEach((pip, i) => {
      const rig = state.rigs[i];
      pip.classList.toggle('balanced', Boolean(rig && rig.balanced));
    });

    touchRigBtns.forEach((btn, i) => {
      btn.classList.toggle('active', i === state.activeRig);
    });

    // Live prioritized warnings strip
    if (hudWarnings) {
      const warnings = [];
      if (state.allBalancedTimer > 0.05 && state.mode === 'playing') {
        const remain = Math.max(0, ALL_BALANCED_WIN_TIME - state.allBalancedTimer);
        warnings.push({ level: 'win', text: `✓ HOLD ALL BALANCED · WIN IN ${remain.toFixed(1)}s` });
      }
      if (state.pressure >= 82) {
        warnings.push({ level: 'crit', text: '⚠ HIGH PRESSURE CRITICAL' });
      } else if (state.pressure <= 14) {
        warnings.push({ level: 'crit', text: '⚠ LOW PRESSURE CRITICAL' });
      } else if (state.pressure >= 68) {
        warnings.push({ level: 'warn', text: 'PRESSURE ELEVATED' });
      }

      const blowoutRisk = state.rigs.find((r) => r.pressure >= 85);
      if (blowoutRisk) {
        warnings.push({ level: 'crit', text: `⚠ ${blowoutRisk.label} BLOWOUT RISK` });
      }

      state.gates.forEach((g, i) => {
        if (g.jammed) {
          warnings.push({ level: 'crit', text: `⚠ ${GATE_CONFIG[i].name} JAMMED` });
        }
      });

      if (state.manifoldLinks.some((l) => l.blocked)) {
        warnings.push({ level: 'warn', text: 'ICEBERG BLOCKING ROUTE' });
      }

      if (state.channelBlockage >= 65) {
        warnings.push({ level: 'warn', text: `CHANNEL ICE ${Math.round(state.channelBlockage)}%` });
      }

      if (state.timeLeft <= 20 && state.mode === 'playing') {
        warnings.push({ level: 'crit', text: 'FINAL SECONDS' });
      }

      if (warnings.length === 0 || state.mode !== 'playing') {
        hudWarnings.classList.add('hidden');
      } else {
        hudWarnings.classList.remove('hidden');
        hudWarnings.innerHTML = warnings
          .slice(0, 3)
          .map((w) => `<span class="warn-chip ${w.level}">${w.text}</span>`)
          .join('');
      }
    }

    state.gates.forEach((g, i) => {
      gateVals[i].textContent = `${Math.round(g.opening)}%`;
      if (!g.jammed && state.dragGate === i) {
        gateSliders[i].value = String(Math.round(g.target));
      }
      const rig = state.rigs[i];
      if (rig && rigPressVals[i]) {
        const rp = Math.round(rig.pressure);
        rigPressVals[i].textContent = rig.balanced ? `${rp}% ✓` : `${rp}%`;
        rigPressVals[i].style.color = rig.balanced
          ? '#58e19b'
          : rp >= 85
          ? '#ff727f'
          : rp >= 68
          ? '#ff9c42'
          : rig.color;
      }
      if (!g.jammed && rig) {
        if (rig.balanced) {
          gateStates[i].textContent = 'EQUAL';
          gateStates[i].classList.add('balanced');
          gatePanels[i].classList.add('balanced');
        } else {
          gateStates[i].textContent = 'OFFSET';
          gateStates[i].classList.remove('balanced');
          gatePanels[i].classList.remove('balanced');
        }
      } else if (g.jammed) {
        gateStates[i].classList.remove('balanced');
        gatePanels[i].classList.remove('balanced');
      }
    });

    if (state.purgeTimer > 0) {
      purgeBtn.disabled = true;
      purgeStatus.textContent = 'PURGING';
      purgeFill.style.transform = `scaleY(${state.purgeTimer / PURGE_DURATION})`;
    } else if (state.purgeCooldown > 0) {
      purgeBtn.disabled = true;
      purgeStatus.textContent = `${Math.ceil(state.purgeCooldown)}s`;
      purgeFill.style.transform = `scaleY(${1 - state.purgeCooldown / PURGE_COOLDOWN})`;
    } else {
      purgeBtn.disabled = false;
      purgeStatus.textContent = 'READY';
      purgeFill.style.transform = 'scaleY(1)';
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function render() {
    ctx.save();

    if (state.shake > 0.2 && !state.reducedMotion) {
      const sx = (Math.random() - 0.5) * state.shake * 2;
      const sy = (Math.random() - 0.5) * state.shake * 2;
      ctx.translate(sx, sy);
    }

    const L = getLayout();

    drawSkyAndAurora();
    drawArcticMountainsAndGlaciers();
    drawNarrowChannelWater(L);
    drawCalvingAndBlockage(L);
    drawReservoir(L);
    drawGlacierFloeRigs(L);
    drawIcebergs(L);
    drawIceFloes();
    drawDamStructure(L);
    drawGatesAndWaterfalls(L);
    drawTailrace(L);
    drawSprayParticles();
    drawShockwaves();
    drawWeather();
    drawFloatingText();
    drawWarningVignette();

    ctx.restore();
  }

  function drawSkyAndAurora() {
    const grad = ctx.createLinearGradient(0, 0, 0, height * 0.56);
    grad.addColorStop(0, '#05101d');
    grad.addColorStop(0.38, '#0c2538');
    grad.addColorStop(0.75, '#194156');
    grad.addColorStop(1, '#2b5d72');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle stars
    for (const s of state.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(state.time * 1.8 + s.twinkle));
      ctx.fillStyle = `rgba(220, 245, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Arctic moon glow above the glacier saddle
    const moonX = width * 0.51;
    const moonY = height * 0.13;
    const halo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, width * 0.12);
    halo.addColorStop(0, 'rgba(224, 248, 255, 0.32)');
    halo.addColorStop(0.45, 'rgba(130, 212, 240, 0.1)');
    halo.addColorStop(1, 'rgba(130, 212, 240, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, width * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(235, 250, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, Math.max(10, Math.min(18, width * 0.013)), 0, Math.PI * 2);
    ctx.fill();

    // Nordic Aurora ribbons
    ctx.save();
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      const baseY = height * (0.11 + b * 0.055);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= width; x += 26) {
        const y =
          baseY +
          Math.sin(x * 0.0042 + state.time * (0.28 + b * 0.06) + b * 2.1) * (22 + b * 4) +
          Math.cos(x * 0.009 - state.time * 0.2 + b) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, baseY + 68);
      ctx.lineTo(0, baseY + 68);
      ctx.closePath();

      const ag = ctx.createLinearGradient(0, baseY - 26, 0, baseY + 68);
      ag.addColorStop(0, 'rgba(72, 232, 180, 0)');
      ag.addColorStop(
        0.5,
        b === 0
          ? 'rgba(72, 232, 185, 0.16)'
          : b === 1
          ? 'rgba(92, 206, 255, 0.11)'
          : 'rgba(130, 170, 255, 0.07)'
      );
      ag.addColorStop(1, 'rgba(72, 232, 180, 0)');
      ctx.fillStyle = ag;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawArcticMountainsAndGlaciers() {
    // 1. Far misty Arctic range
    const farPts = [
      [0.0, 0.28], [0.09, 0.17], [0.19, 0.24], [0.31, 0.13], [0.40, 0.22],
      [0.48, 0.18], [0.56, 0.21], [0.67, 0.12], [0.78, 0.23], [0.89, 0.15], [1.0, 0.26],
    ];
    const farGrad = ctx.createLinearGradient(0, height * 0.12, 0, height * 0.42);
    farGrad.addColorStop(0, '#2a4c60');
    farGrad.addColorStop(1, '#122b3d');
    ctx.fillStyle = farGrad;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.44);
    farPts.forEach(([px, py]) => ctx.lineTo(width * px, height * py));
    ctx.lineTo(width, height * 0.44);
    ctx.closePath();
    ctx.fill();

    // Sunlit/moonlit snow ridges on distant peaks
    for (let i = 1; i < farPts.length - 1; i += 2) {
      const [px, py] = farPts[i];
      const [lx, ly] = farPts[i - 1];
      const [rx, ry] = farPts[i + 1];
      const cx = width * px;
      const cy = height * py;
      // Bright snow slope (right side catching moonlight)
      ctx.fillStyle = 'rgba(220, 244, 255, 0.32)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (width * rx - cx) * 0.58, cy + (height * ry - cy) * 0.58);
      ctx.lineTo(cx + width * 0.01, cy + height * 0.09);
      ctx.closePath();
      ctx.fill();
      // Shaded blue-slate slope (left side)
      ctx.fillStyle = 'rgba(130, 185, 212, 0.16)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - (cx - width * lx) * 0.5, cy + (height * ly - cy) * 0.5);
      ctx.lineTo(cx + width * 0.01, cy + height * 0.09);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Central Tidewater Glacier cascading down between the snowy peaks
    const glTopY = height * 0.21;
    const glBaseY = height * 0.365;
    const glGrad = ctx.createLinearGradient(0, glTopY, 0, glBaseY);
    glGrad.addColorStop(0, '#dff7ff');
    glGrad.addColorStop(0.42, '#8ed8f2');
    glGrad.addColorStop(0.78, '#4199be');
    glGrad.addColorStop(1, '#226587');

    ctx.fillStyle = glGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.39, glBaseY);
    ctx.lineTo(width * 0.43, height * 0.24);
    ctx.lineTo(width * 0.48, glTopY);
    ctx.lineTo(width * 0.54, height * 0.22);
    ctx.lineTo(width * 0.59, height * 0.27);
    ctx.lineTo(width * 0.62, glBaseY);
    ctx.closePath();
    ctx.fill();

    // Faceted glacier ice faces & crevasses
    const crevasses = [0.43, 0.465, 0.495, 0.525, 0.555, 0.585];
    for (let i = 0; i < crevasses.length; i++) {
      const topX = width * (0.44 + i * 0.024);
      const botX = width * crevasses[i];
      ctx.fillStyle = i % 2 === 0 ? 'rgba(230, 250, 255, 0.28)' : 'rgba(24, 92, 128, 0.24)';
      ctx.beginPath();
      ctx.moveTo(topX, glTopY + 14 + (i % 2) * 8);
      ctx.lineTo(topX + width * 0.018, glTopY + 18);
      ctx.lineTo(botX + width * 0.022, glBaseY);
      ctx.lineTo(botX, glBaseY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(20, 72, 102, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(topX + 4, glTopY + 20 + (i % 3) * 6);
      ctx.lineTo(botX + 6, glBaseY - 4);
      ctx.stroke();
    }

    // Calving ice wall front edge along water horizon
    ctx.fillStyle = 'rgba(210, 245, 255, 0.65)';
    ctx.fillRect(width * 0.39, glBaseY - 4, width * 0.23, 5);

    // 3. Soft valley mist band drifting across base of glacier
    const mistDrift = Math.sin(state.time * 0.18) * width * 0.02;
    const mistGrad = ctx.createLinearGradient(0, height * 0.28, 0, height * 0.42);
    mistGrad.addColorStop(0, 'rgba(182, 226, 242, 0)');
    mistGrad.addColorStop(0.5, 'rgba(182, 226, 242, 0.16)');
    mistGrad.addColorStop(1, 'rgba(182, 226, 242, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(mistDrift - 30, height * 0.28, width + 60, height * 0.14);

    // 4. Midground snowy headlands forming the narrowing upper fjord channel
    // Left headland + hanging side glacier
    const leftRock = ctx.createLinearGradient(0, height * 0.18, width * 0.36, height * 0.42);
    leftRock.addColorStop(0, '#182b3a');
    leftRock.addColorStop(1, '#0e1d29');
    ctx.fillStyle = leftRock;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.22);
    ctx.lineTo(width * 0.14, height * 0.17);
    ctx.lineTo(width * 0.26, height * 0.25);
    ctx.lineTo(width * 0.37, height * 0.31);
    ctx.lineTo(width * 0.43, height * 0.355);
    ctx.lineTo(width * 0.34, height * 0.43);
    ctx.lineTo(0, height * 0.45);
    ctx.closePath();
    ctx.fill();

    // Left snow blanket & side glacier tongue
    ctx.fillStyle = 'rgba(214, 240, 252, 0.46)';
    ctx.beginPath();
    ctx.moveTo(width * 0.14, height * 0.17);
    ctx.lineTo(width * 0.26, height * 0.25);
    ctx.lineTo(width * 0.34, height * 0.31);
    ctx.lineTo(width * 0.22, height * 0.29);
    ctx.lineTo(width * 0.12, height * 0.24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(130, 212, 238, 0.52)';
    ctx.beginPath();
    ctx.moveTo(width * 0.22, height * 0.26);
    ctx.lineTo(width * 0.29, height * 0.29);
    ctx.lineTo(width * 0.38, height * 0.348);
    ctx.lineTo(width * 0.33, height * 0.352);
    ctx.closePath();
    ctx.fill();

    // Right headland + hanging side glacier
    const rightRock = ctx.createLinearGradient(width, height * 0.18, width * 0.64, height * 0.42);
    rightRock.addColorStop(0, '#162836');
    rightRock.addColorStop(1, '#0c1b26');
    ctx.fillStyle = rightRock;
    ctx.beginPath();
    ctx.moveTo(width, height * 0.20);
    ctx.lineTo(width * 0.85, height * 0.16);
    ctx.lineTo(width * 0.72, height * 0.25);
    ctx.lineTo(width * 0.61, height * 0.315);
    ctx.lineTo(width * 0.57, height * 0.355);
    ctx.lineTo(width * 0.66, height * 0.43);
    ctx.lineTo(width, height * 0.45);
    ctx.closePath();
    ctx.fill();

    // Right snow blanket & side glacier tongue
    ctx.fillStyle = 'rgba(214, 240, 252, 0.48)';
    ctx.beginPath();
    ctx.moveTo(width * 0.85, height * 0.16);
    ctx.lineTo(width * 0.72, height * 0.25);
    ctx.lineTo(width * 0.66, height * 0.305);
    ctx.lineTo(width * 0.76, height * 0.285);
    ctx.lineTo(width * 0.88, height * 0.23);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(122, 206, 236, 0.48)';
    ctx.beginPath();
    ctx.moveTo(width * 0.77, height * 0.265);
    ctx.lineTo(width * 0.70, height * 0.295);
    ctx.lineTo(width * 0.62, height * 0.348);
    ctx.lineTo(width * 0.67, height * 0.352);
    ctx.closePath();
    ctx.fill();

    // 5. Steep Foreground Fjord Cliff Walls (framing the entire narrow gorge)
    const cliffL = ctx.createLinearGradient(0, height * 0.22, width * 0.18, height);
    cliffL.addColorStop(0, '#142533');
    cliffL.addColorStop(0.5, '#0d1a24');
    cliffL.addColorStop(1, '#081118');
    ctx.fillStyle = cliffL;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.18);
    ctx.lineTo(width * 0.085, height * 0.24);
    ctx.lineTo(width * 0.13, height * 0.35);
    ctx.lineTo(width * 0.17, height * 0.47);
    ctx.lineTo(width * 0.14, height * 0.74);
    ctx.lineTo(width * 0.11, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    const cliffR = ctx.createLinearGradient(width, height * 0.2, width * 0.82, height);
    cliffR.addColorStop(0, '#122230');
    cliffR.addColorStop(0.5, '#0b1822');
    cliffR.addColorStop(1, '#071016');
    ctx.fillStyle = cliffR;
    ctx.beginPath();
    ctx.moveTo(width, height * 0.16);
    ctx.lineTo(width * 0.915, height * 0.23);
    ctx.lineTo(width * 0.87, height * 0.34);
    ctx.lineTo(width * 0.83, height * 0.47);
    ctx.lineTo(width * 0.86, height * 0.74);
    ctx.lineTo(width * 0.89, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Snow ledges & icy rim highlights on foreground cliffs
    ctx.strokeStyle = 'rgba(182, 228, 245, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.18);
    ctx.lineTo(width * 0.085, height * 0.24);
    ctx.lineTo(width * 0.13, height * 0.35);
    ctx.lineTo(width * 0.17, height * 0.47);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width, height * 0.16);
    ctx.lineTo(width * 0.915, height * 0.23);
    ctx.lineTo(width * 0.87, height * 0.34);
    ctx.lineTo(width * 0.83, height * 0.47);
    ctx.stroke();

    // Vertical glacial rock striations on canyon walls
    ctx.strokeStyle = 'rgba(120, 178, 206, 0.09)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const lx = width * (0.025 + i * 0.024);
      ctx.beginPath();
      ctx.moveTo(lx, height * (0.28 + i * 0.04));
      ctx.lineTo(lx + width * 0.014, height * (0.58 + i * 0.06));
      ctx.stroke();

      const rx = width * (0.975 - i * 0.024);
      ctx.beginPath();
      ctx.moveTo(rx, height * (0.26 + i * 0.04));
      ctx.lineTo(rx - width * 0.014, height * (0.56 + i * 0.06));
      ctx.stroke();
    }
  }

  function drawNarrowChannelWater(L) {
    // Distant glacial fjord channel narrowing between the headlands toward the glacier
    const topY = height * 0.35;
    const botY = Math.max(L.waterLevelY + 12, height * 0.44);
    const chGrad = ctx.createLinearGradient(0, topY, 0, botY);
    chGrad.addColorStop(0, '#2a7f9e');
    chGrad.addColorStop(0.55, '#195f7d');
    chGrad.addColorStop(1, '#0f3f57');

    ctx.fillStyle = chGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.40, topY);
    ctx.lineTo(width * 0.60, topY);
    ctx.lineTo(width * 0.86, botY);
    ctx.lineTo(width * 0.14, botY);
    ctx.closePath();
    ctx.fill();

    // Animated moon/aurora reflection path rippling down the narrow channel
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const t = i / 9;
      const y = topY + t * (botY - topY);
      const halfW = (width * 0.02 + t * width * 0.065) * (0.75 + 0.25 * Math.sin(state.time * 2.2 + i * 1.4));
      const shiftX = Math.sin(state.time * 1.6 + i * 0.9) * (6 + t * 14);
      ctx.fillStyle = i % 2 === 0
        ? `rgba(195, 244, 255, ${0.18 - t * 0.08})`
        : `rgba(92, 232, 192, ${0.14 - t * 0.06})`;
      ctx.fillRect(width * 0.5 + shiftX - halfW, y, halfW * 2, 2 + t * 2);
    }

    // Distant drifting brash icebergs floating down the narrow channel
    for (let i = 0; i < 5; i++) {
      const progress = ((state.time * 0.04 + i * 0.21) % 1);
      const y = topY + 6 + progress * (Math.max(8, L.waterLevelY - topY - 10));
      const laneOffset = Math.sin(i * 2.7) * (0.045 + progress * 0.16);
      const bx = width * (0.5 + laneOffset) + Math.sin(state.time * 1.2 + i) * 4;
      const bw = 6 + progress * 14;
      const bh = 2.5 + progress * 4.5;
      ctx.fillStyle = `rgba(218, 246, 255, ${0.35 + progress * 0.45})`;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.5, y);
      ctx.lineTo(bx - bw * 0.2, y - bh);
      ctx.lineTo(bx + bw * 0.25, y - bh * 0.65);
      ctx.lineTo(bx + bw * 0.5, y);
      ctx.closePath();
      ctx.fill();
    }

    // Channel shoreline foam gently pulsing along the converging headlands
    ctx.strokeStyle = 'rgba(204, 244, 255, 0.26)';
    ctx.lineWidth = 1.6;
    const foamShift = Math.sin(state.time * 2.4) * 2.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.405 + foamShift, topY + 2);
    ctx.lineTo(width * 0.16 + foamShift * 1.5, botY - 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width * 0.595 - foamShift, topY + 2);
    ctx.lineTo(width * 0.84 - foamShift * 1.5, botY - 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawReservoir(L) {
    const waveAmp = 2.2 + (state.pressure / 100) * 5.8 + (state.purgeTimer > 0 ? 4 : 0);
    const resGrad = ctx.createLinearGradient(0, L.waterLevelY - 10, 0, L.damTop + 22);
    resGrad.addColorStop(0, state.pressure > 82 ? '#296e87' : '#217ea1');
    resGrad.addColorStop(0.5, '#134d68');
    resGrad.addColorStop(1, '#092636');

    ctx.fillStyle = resGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.12, height * 0.5);
    for (let x = width * 0.12; x <= width * 0.88; x += 16) {
      const wy =
        L.waterLevelY +
        Math.sin(x * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(x * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(width * 0.88, height * 0.5);
    ctx.closePath();
    ctx.fill();

    // Animated subsurface glacial current streaks & shimmer bands
    ctx.save();
    for (let r = 0; r < 6; r++) {
      const bandY = L.waterLevelY + 6 + r * 5.5;
      if (bandY > L.damTop + 14) break;
      const offset = (state.time * (28 + r * 6) + r * 140) % (width * 0.72);
      const sx = width * 0.14 + offset;
      const len = 34 + (r % 3) * 26;
      ctx.strokeStyle = `rgba(170, 236, 255, ${0.18 - r * 0.022})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, bandY);
      ctx.lineTo(Math.min(width * 0.86, sx + len), bandY + Math.sin(state.time * 2 + r) * 1.5);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing foam crest line
    ctx.strokeStyle = state.pressure > 85 ? 'rgba(255, 165, 120, 0.78)' : 'rgba(172, 238, 255, 0.68)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = width * 0.12; x <= width * 0.88; x += 16) {
      const wy =
        L.waterLevelY +
        Math.sin(x * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(x * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      if (x === width * 0.12) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  function updateCalving(dt) {
    if (!state.calving) {
      state.calvingTimer -= dt;
      if (state.calvingTimer <= 0) {
        state.calving = {
          phase: 'crack',
          t: 0,
          dur: 1.05,
          xNorm: 0.43 + Math.random() * 0.14,
          y: height * 0.255,
          vy: 0,
          rot: 0,
          size: 16 + Math.random() * 10,
        };
        state.shake = Math.max(state.shake, 4.5);
        audio.playCalve();
        showToast('GLACIER CALVING!', 1.8);
      }
      return;
    }

    const c = state.calving;
    c.t += dt;
    const splashY = height * 0.365;

    if (c.phase === 'crack') {
      // Shed fine ice dust down the calving face during fracture
      if (Math.random() < 0.65 && state.spray.length < 320) {
        state.spray.push({
          x: width * c.xNorm + (Math.random() - 0.5) * 18,
          y: height * (0.24 + Math.random() * 0.11),
          vx: (Math.random() - 0.5) * 28,
          vy: 25 + Math.random() * 45,
          size: 2 + Math.random() * 3,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          color: 'rgba(220, 248, 255, 0.85)',
        });
      }
      if (c.t >= c.dur) {
        c.phase = 'fall';
        c.t = 0;
        c.y = height * 0.27;
        c.vy = 20;
      }
    } else if (c.phase === 'fall') {
      c.vy += 320 * dt;
      c.y += c.vy * dt;
      c.rot += 1.45 * dt;

      if (c.y >= splashY) {
        const sx = width * c.xNorm;
        state.shake = Math.max(state.shake, 9);
        state.shockwaves.push({ x: sx, y: splashY, r: 6, speed: 190, life: 0.6, maxLife: 0.6, color: '#a8ebff' });

        // Tall calving splash plume into the upper fjord channel
        for (let i = 0; i < 24; i++) {
          const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.15;
          const spd = 75 + Math.random() * 145;
          state.spray.push({
            x: sx + (Math.random() - 0.5) * 16,
            y: splashY,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            size: 3.5 + Math.random() * 5.5,
            life: 0.55 + Math.random() * 0.45,
            maxLife: 1.0,
            color: i % 2 === 0 ? '#eafaff' : '#8edcf5',
          });
        }

        // Gradually increase fjord channel ice blockage
        state.channelBlockage = Math.min(100, state.channelBlockage + 18);
        addFloatText(sx, splashY - 18, '+18% CHANNEL ICE', '#9ee6f7');

        // Spawn a new drifting iceberg into the reservoir (capped at 5)
        if (state.icebergs.length < 5) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          state.icebergs.push({
            id: Date.now() % 100000,
            xNorm: Math.max(0.24, Math.min(0.76, c.xNorm)),
            vx: dir * (0.016 + Math.random() * 0.014),
            halfW: 19 + Math.random() * 8,
            height: 34 + Math.random() * 12,
            bobOffset: Math.random() * Math.PI * 2,
            blocking: false,
            blockCooldown: 0,
          });
        }

        // Glacial surge nudges inflow/pressure slightly upward
        state.pressure = Math.min(96, state.pressure + 4.5);

        state.calving = null;
        state.calvingTimer = (LEVELS[state.levelIndex]?.calveInterval || 11) + Math.random() * 3.5;
      }
    }
  }

  function drawCalvingAndBlockage(L) {
    const topY = height * 0.35;
    const botY = Math.max(L.waterLevelY + 6, height * 0.42);
    const blk = state.channelBlockage / 100;

    // 1. Gradually encroaching glacial ice pack wedges narrowing the upper fjord channel
    if (blk > 0.02) {
      const encroach = (width * 0.16) * blk;
      ctx.save();
      ctx.fillStyle = 'rgba(204, 240, 252, 0.55)';
      ctx.strokeStyle = 'rgba(130, 214, 242, 0.72)';
      ctx.lineWidth = 1.4;

      // Left channel ice shelf wedge
      ctx.beginPath();
      ctx.moveTo(width * 0.14, botY);
      ctx.lineTo(width * 0.39, topY + 2);
      ctx.lineTo(width * 0.39 + encroach * 0.55, topY + 8);
      ctx.lineTo(width * 0.25 + encroach, (topY + botY) * 0.52);
      ctx.lineTo(width * 0.18 + encroach * 0.85, botY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right channel ice shelf wedge
      ctx.beginPath();
      ctx.moveTo(width * 0.86, botY);
      ctx.lineTo(width * 0.61, topY + 2);
      ctx.lineTo(width * 0.61 - encroach * 0.55, topY + 8);
      ctx.lineTo(width * 0.75 - encroach, (topY + botY) * 0.52);
      ctx.lineTo(width * 0.82 - encroach * 0.85, botY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Compact Channel Blockage bar just beneath the glacier wall
      const barW = Math.min(180, width * 0.18);
      const barX = width * 0.5 - barW * 0.5;
      const barY = height * 0.31;
      ctx.fillStyle = 'rgba(7, 19, 28, 0.78)';
      ctx.strokeStyle = blk >= 0.7 ? '#ff9c42' : 'rgba(148, 204, 224, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 13, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = blk >= 0.7 ? '#ff9c42' : '#7fdcf7';
      ctx.beginPath();
      ctx.roundRect(barX + 2, barY + 2, Math.max(4, (barW - 4) * blk), 9, 4);
      ctx.fill();

      ctx.fillStyle = '#edf8fc';
      ctx.font = '800 8px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`CHANNEL ICE ${Math.round(state.channelBlockage)}%`, width * 0.5, barY + 6.8);
      ctx.restore();
    }

    // 2. Active Calving Animation (fracture glow & falling glacier slab)
    const c = state.calving;
    if (!c) return;
    const cx = width * c.xNorm;

    if (c.phase === 'crack') {
      const flicker = 0.5 + 0.5 * Math.sin(state.time * 32);
      ctx.save();
      ctx.strokeStyle = `rgba(225, 252, 255, ${0.55 + flicker * 0.45})`;
      ctx.lineWidth = 2.5 + flicker * 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 4, height * 0.22);
      ctx.lineTo(cx + 5, height * 0.265);
      ctx.lineTo(cx - 3, height * 0.305);
      ctx.lineTo(cx + 4, height * 0.355);
      ctx.stroke();
      ctx.restore();
    } else if (c.phase === 'fall') {
      ctx.save();
      ctx.translate(cx, c.y);
      ctx.rotate(c.rot);
      const s = c.size;
      ctx.fillStyle = '#dff8ff';
      ctx.strokeStyle = '#6ad4f5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s * 0.45);
      ctx.lineTo(s * 0.2, -s * 0.72);
      ctx.lineTo(s * 0.75, -s * 0.15);
      ctx.lineTo(s * 0.45, s * 0.58);
      ctx.lineTo(-s * 0.55, s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function updateIcebergs(dt) {
    state.icebergs.forEach((berg) => {
      berg.xNorm += berg.vx * dt;
      if (berg.xNorm < 0.21) {
        berg.xNorm = 0.21;
        berg.vx = Math.abs(berg.vx);
      } else if (berg.xNorm > 0.79) {
        berg.xNorm = 0.79;
        berg.vx = -Math.abs(berg.vx);
      }
      if (berg.blockCooldown > 0) berg.blockCooldown = Math.max(0, berg.blockCooldown - dt);
      berg.blocking = false;
    });
  }

  function updateRigsAmbient(dt) {
    const L = getLayout();
    state.rigs.forEach((rig) => {
      rig.tilt *= Math.pow(0.2, dt);
      rig.steamTimer -= dt;
      if (rig.steamTimer <= 0 && state.spray.length < 240) {
        rig.steamTimer = 0.45 + Math.random() * 0.35;
        const rx = width * rig.xNorm;
        const ry = L.waterLevelY - 46;
        state.spray.push({
          x: rx + (Math.random() - 0.5) * 8,
          y: ry,
          vx: (Math.random() - 0.5) * 14,
          vy: -(24 + Math.random() * 18),
          size: 3 + Math.random() * 3.5,
          life: 0.7 + Math.random() * 0.4,
          maxLife: 1.1,
          color: 'rgba(220, 244, 255, 0.38)',
        });
      }
    });
    for (let i = state.wakes.length - 1; i >= 0; i--) {
      state.wakes[i].life -= dt;
      if (state.wakes[i].life <= 0) state.wakes.splice(i, 1);
    }
  }

  // Shared U-tube differential balance calculator
  // Returns ~0 when both liquid columns are equal in height.
  function getRigBalanceDiff(rig, gate) {
    const pNorm = (typeof rig.pressure === 'number' ? rig.pressure : state.pressure) / 100;
    const flowNorm = state.mode === 'playing' ? gate.flow : 0.3;
    const purgeKick = state.purgeTimer > 0 ? Math.sin(state.time * 28) * 0.12 + 0.18 : 0;
    const eqPressure = 0.5 - (flowNorm - 0.35) * 0.38;
    return (pNorm - eqPressure) * 1.1 + purgeKick;
  }

  function updateRigs(dt) {
    const rig = state.rigs[state.activeRig];
    const moveAccel = 0.92;
    const maxSpeed = 0.34;
    let thrust = 0;
    if (state.keys.ArrowLeft) thrust -= 1;
    if (state.keys.ArrowRight) thrust += 1;

    if (thrust !== 0) {
      rig.vx += thrust * moveAccel * dt;
      rig.vx = Math.max(-maxSpeed, Math.min(maxSpeed, rig.vx));
    } else {
      rig.vx *= Math.pow(0.06, dt);
      if (Math.abs(rig.vx) < 0.002) rig.vx = 0;
    }

    // ArrowUp / ArrowDown adjusts the active rig's linked sluice gate
    const gateRate = 68;
    if (state.keys.ArrowUp) setGateTarget(state.activeRig, state.gates[state.activeRig].target + gateRate * dt);
    if (state.keys.ArrowDown) setGateTarget(state.activeRig, state.gates[state.activeRig].target - gateRate * dt);

    const L = getLayout();
    state.rigs.forEach((r) => {
      if (r.id === state.activeRig) {
        r.xNorm += r.vx * dt;
        r.xNorm = Math.max(0.18, Math.min(0.82, r.xNorm));
        r.tilt += (r.vx * 0.42 - r.tilt) * Math.min(1, dt * 8);
      } else {
        r.vx *= Math.pow(0.04, dt);
        r.tilt *= Math.pow(0.15, dt);
      }

      // Collision detection against drifting icebergs (solid route blocks)
      const rigHalfW = 36;
      state.icebergs.forEach((berg) => {
        const rigX = width * r.xNorm;
        const bergX = width * berg.xNorm;
        const minSep = rigHalfW + berg.halfW;
        const dx = rigX - bergX;
        if (Math.abs(dx) < minSep) {
          const pushDir = dx === 0 ? (r.vx >= 0 ? -1 : 1) : Math.sign(dx);
          const clampedX = bergX + pushDir * minSep;
          r.xNorm = Math.max(0.18, Math.min(0.82, clampedX / width));
          r.vx = -r.vx * 0.25 + pushDir * 0.02;
          berg.blocking = true;

          if (berg.blockCooldown <= 0 && state.mode === 'playing') {
            berg.blockCooldown = 1.1;
            state.shake = Math.max(state.shake, 3.5);
            audio.playClick(0.55);
            addFloatText(bergX, L.waterLevelY - berg.height - 14, 'ROUTE BLOCKED', '#ff9c42');
            for (let s = 0; s < 6; s++) {
              state.spray.push({
                x: bergX + pushDir * berg.halfW,
                y: L.waterLevelY - 4,
                vx: pushDir * (28 + Math.random() * 65),
                vy: -(32 + Math.random() * 55),
                size: 2.5 + Math.random() * 2.5,
                life: 0.35 + Math.random() * 0.25,
                maxLife: 0.6,
                color: '#d8f6ff',
              });
            }
          }
        }
      });

      // Gradually increase each rig's simulated pressure as the level & countdown escalate
      if (state.mode === 'playing') {
        const lvl = LEVELS[state.levelIndex] || LEVELS[0];
        const rigFactor = 0.85 + r.id * 0.16;
        const blockageBoost = (state.channelBlockage / 100) * 0.65;
        const climbRate = (lvl.climbBase + state.pressureEscalation * 1.4 + blockageBoost) * rigFactor;
        r.targetPressure = Math.min(100, r.targetPressure + climbRate * dt);
      }

      // Smoothly move each rig's simulated pressure toward its target
      r.pressure += (r.targetPressure - r.pressure) * Math.min(1, dt * 6);
      // Slight gentle drift back toward reservoir equilibrium during emergency purge
      if (state.purgeTimer > 0) {
        r.targetPressure = Math.max(0, r.targetPressure - 18 * dt);
      }

      // Blowout cooldown & venting geyser plume
      if (r.blowoutCooldown > 0) r.blowoutCooldown = Math.max(0, r.blowoutCooldown - dt);
      if (r.blowoutTimer > 0) {
        r.blowoutTimer = Math.max(0, r.blowoutTimer - dt);
        if (state.spray.length < 340) {
          state.spray.push({
            x: width * r.xNorm - 18 + (Math.random() - 0.5) * 10,
            y: L.waterLevelY - 40,
            vx: (Math.random() - 0.5) * 55,
            vy: -(120 + Math.random() * 110),
            size: 4 + Math.random() * 5,
            life: 0.45 + Math.random() * 0.25,
            maxLife: 0.7,
            color: 'rgba(240, 248, 255, 0.85)',
          });
        }
      }

      // Simulated blowout when a rig's own pressure hits critical over-limit (>= 96%)
      if (r.pressure >= 96 && r.blowoutCooldown <= 0) {
        triggerBlowout(width * r.xNorm - 18, L.waterLevelY - 36, r.label, r.id);
      }

      // Check U-tube column balance
      const gate = state.gates[r.id];
      const baseDiff = getRigBalanceDiff(r, gate);
      const nowBalanced = !gate.jammed && Math.abs(baseDiff) <= 0.09;
      if (nowBalanced && !r.balanced) {
        audio.playBalance();
        addFloatText(width * r.xNorm, L.waterLevelY - 72, 'BALANCED ✓', '#58e19b');
      }
      r.balanced = nowBalanced;
      if (nowBalanced) {
        state.score += 18 * dt;
      }

      // Emit water wake ripples when gliding
      if (Math.abs(r.vx) > 0.025) {
        r.wakeTimer -= dt;
        if (r.wakeTimer <= 0 && state.wakes.length < 48) {
          r.wakeTimer = 0.08;
          state.wakes.push({
            x: width * r.xNorm - Math.sign(r.vx) * 28,
            y: L.waterLevelY + 2,
            w: 14 + Math.abs(r.vx) * 40,
            life: 0.75,
            maxLife: 0.75,
          });
        }
      }

      // Auto-shatter drifting ice floes when the rig sails into them
      const rx = width * r.xNorm;
      const ry = L.waterLevelY - 2;
      for (let i = state.iceFloes.length - 1; i >= 0; i--) {
        const floe = state.iceFloes[i];
        const dx = floe.x - rx;
        const dy = floe.y - ry;
        if (dx * dx + dy * dy <= (floe.r + 30) * (floe.r + 30)) {
          shatterIce(i);
        }
      }
    });

    updateRigsAmbient(dt);

    // Continuous hydrostatic coupling across connected manifold pipes
    const eqRate = 0.08; // Gentle transfer rate between adjacent tanks
    state.manifoldLinks.forEach((link) => {
      const ra = state.rigs[link.a];
      const rb = state.rigs[link.b];
      if (!ra || !rb) return;

      // Check if a drifting iceberg sits between the two connected rigs (blocking the route!)
      const minX = Math.min(ra.xNorm, rb.xNorm);
      const maxX = Math.max(ra.xNorm, rb.xNorm);
      const isBlocked = state.icebergs.some((b) => {
        const halfNorm = b.halfW / Math.max(1, width);
        return b.xNorm + halfNorm > minX + 0.02 && b.xNorm - halfNorm < maxX - 0.02 && b.xNorm > minX && b.xNorm < maxX;
      });
      link.blocked = isBlocked;
      if (isBlocked) {
        state.icebergs.forEach((b) => {
          if (b.xNorm > minX && b.xNorm < maxX) b.blocking = true;
        });
      }

      const diff = ra.pressure - rb.pressure;
      const effectiveRate = isBlocked ? eqRate * 0.15 : eqRate;
      const transfer = diff * effectiveRate * dt;
      ra.targetPressure = Math.max(0, Math.min(100, ra.targetPressure - transfer));
      rb.targetPressure = Math.max(0, Math.min(100, rb.targetPressure + transfer));

      // Blend live visual flow with recent impulse pulses
      link.pulse = Math.max(0, link.pulse - dt * 1.4);
      const steadyFlow = Math.max(-1, Math.min(1, diff / 22)) * (isBlocked ? 0.2 : 1);
      link.flow += (steadyFlow - link.flow) * Math.min(1, dt * (link.pulse > 0.1 ? 1.2 : 4.5));
    });

    // Extra bonus when all 3 floating rig U-tubes are equal simultaneously
    if (state.rigs.every((r) => r.balanced)) {
      state.score += 40 * dt;
    }
  }

  function drawUTubeManometer(x, y, rig, gate) {
    ctx.save();
    ctx.translate(x, y);

    const armHalf = 6.5;   // Half-distance between left and right vertical tube centers
    const tubeTop = -28;   // Top of glass U-tube relative to deck
    const bendY = -6;      // Center of bottom U-bend arc
    const tubeOuter = 5.4;
    const tubeInner = 3.2;

    // Backing plate behind the U-tube so fluid stays crisp against bright sky/aurora
    const baseDiff = getRigBalanceDiff(rig, gate);
    const isBalanced = !gate.jammed && Math.abs(baseDiff) <= 0.09;

    if (isBalanced) {
      ctx.fillStyle = 'rgba(88, 225, 155, 0.22)';
      ctx.beginPath();
      ctx.roundRect(-armHalf - 8, tubeTop - 6, (armHalf + 8) * 2, 38, 4);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(8, 19, 28, 0.9)';
    ctx.strokeStyle = isBalanced ? '#58e19b' : 'rgba(148, 204, 224, 0.35)';
    ctx.lineWidth = isBalanced ? 1.6 : 1;
    ctx.beginPath();
    ctx.rect(-armHalf - 5, tubeTop - 3, (armHalf + 5) * 2, 32);
    ctx.fill();
    ctx.stroke();

    // Small status indicator LED on top edge of the manometer frame
    ctx.fillStyle = isBalanced ? '#58e19b' : gate.jammed ? '#ff4f5e' : '#f5c15d';
    ctx.beginPath();
    ctx.arc(0, tubeTop - 1.2, isBalanced ? 2.2 : 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Graduation tick marks along the scale between the two arms
    ctx.strokeStyle = 'rgba(210, 236, 248, 0.42)';
    ctx.lineWidth = 0.8;
    for (let t = 0; t < 5; t++) {
      const ty = tubeTop + 4 + t * 4.8;
      ctx.beginPath();
      ctx.moveTo(-2, ty);
      ctx.lineTo(2, ty);
      ctx.stroke();
    }

    // Outer glass U-tube silhouette
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(195, 238, 255, 0.65)';
    ctx.lineWidth = tubeOuter;
    ctx.beginPath();
    ctx.moveTo(-armHalf, tubeTop);
    ctx.lineTo(-armHalf, bendY);
    ctx.arc(0, bendY, armHalf, Math.PI, 0, true);
    ctx.lineTo(armHalf, tubeTop);
    ctx.stroke();

    // Dark hollow glass interior
    ctx.strokeStyle = '#091824';
    ctx.lineWidth = tubeInner + 0.6;
    ctx.beginPath();
    ctx.moveTo(-armHalf, tubeTop + 1);
    ctx.lineTo(-armHalf, bendY);
    ctx.arc(0, bendY, armHalf, Math.PI, 0, true);
    ctx.lineTo(armHalf, tubeTop + 1);
    ctx.stroke();

    // Compute live differential liquid levels (classic U-tube physics driven by each rig's own pressure)
    const pNorm = (typeof rig.pressure === 'number' ? rig.pressure : state.pressure) / 100;
    const slosh =
      Math.sin(state.time * (3.2 + pNorm * 2.8) + rig.bobOffset) * (isBalanced ? 0.025 : 0.075 + pNorm * 0.075) +
      rig.tilt * 0.42 +
      rig.vx * 0.32;

    // Pressure differential pushes down left arm and lifts right arm (equal when baseDiff === 0)
    const diff = baseDiff + slosh;
    const midY = -16.5;
    const maxShift = 9.5;
    const leftY = Math.max(tubeTop + 2.5, Math.min(bendY - 1, midY + diff * maxShift));
    const rightY = Math.max(tubeTop + 2.5, Math.min(bendY - 1, midY - diff * maxShift));

    // Reactive manometer liquid color (bright green when columns are equal!)
    const isCritical = pNorm >= 0.85 || gate.jammed;
    const isElevated = pNorm >= 0.68;
    const fluidColor = isBalanced ? '#58e19b' : isCritical ? '#ff4f5e' : isElevated ? '#ff9c42' : rig.color;

    // Glowing liquid column path inside the U-tube
    ctx.save();
    ctx.shadowColor = fluidColor;
    ctx.shadowBlur = isBalanced ? 12 : isCritical ? 14 : 7;
    ctx.strokeStyle = fluidColor;
    ctx.lineWidth = tubeInner;
    ctx.beginPath();
    ctx.moveTo(-armHalf, leftY);
    ctx.lineTo(-armHalf, bendY);
    ctx.arc(0, bendY, armHalf, Math.PI, 0, true);
    ctx.lineTo(armHalf, rightY);
    ctx.stroke();
    ctx.restore();

    // Bright meniscus highlights at the top of both liquid columns
    ctx.fillStyle = isBalanced ? '#d6ffea' : '#ffffff';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(-armHalf, leftY, 1.4, 0, Math.PI * 2);
    ctx.arc(armHalf, rightY, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Equal-level green reference hairline connecting both arms when balanced
    if (isBalanced) {
      ctx.strokeStyle = 'rgba(88, 225, 155, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-armHalf - 2, midY);
      ctx.lineTo(armHalf + 2, midY);
      ctx.stroke();
    }

    // Animated micro-bubbles rising inside the higher-pressure arm
    for (let b = 0; b < 2; b++) {
      const progress = (state.time * (0.65 + pNorm * 0.7) + b * 0.5 + rig.id * 0.3) % 1;
      const bubbleY = bendY - 1 - progress * Math.max(2, bendY - 1 - rightY);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(armHalf + Math.sin(state.time * 8 + b) * 0.6, bubbleY, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Specular glass glare streaks along both vertical arms
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-armHalf - 1.2, tubeTop + 2);
    ctx.lineTo(-armHalf - 1.2, bendY - 1);
    ctx.moveTo(armHalf - 1.2, tubeTop + 2);
    ctx.lineTo(armHalf - 1.2, bendY - 1);
    ctx.stroke();

    // Brass pressure caps at top of each glass arm
    ctx.fillStyle = '#d4a657';
    ctx.fillRect(-armHalf - 3, tubeTop - 2.5, 6, 3);
    ctx.fillRect(armHalf - 3, tubeTop - 2.5, 6, 3);

    // Base mounting collar into the rig deck
    ctx.fillStyle = '#5a7385';
    ctx.fillRect(-armHalf - 2, -1, (armHalf + 2) * 2, 3);

    ctx.restore();
  }

  function drawManifoldPipes(L) {
    const waveAmp = 2.2 + (state.pressure / 100) * 5.8 + (state.purgeTimer > 0 ? 4 : 0);

    const getRigAnchor = (rig) => {
      const rx = width * rig.xNorm;
      const waterY =
        L.waterLevelY +
        Math.sin(rx * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(rx * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      const bobY = waterY + Math.sin(state.time * 2.2 + rig.bobOffset) * 2.6;
      return { x: rx, y: bobY - 11 };
    };

    const evalQuad = (x0, y0, cx, cy, x1, y1, t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
        y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
      };
    };

    state.manifoldLinks.forEach((link) => {
      const ra = state.rigs[link.a];
      const rb = state.rigs[link.b];
      if (!ra || !rb) return;

      const pa = getRigAnchor(ra);
      const pb = getRigAnchor(rb);
      const leftToRight = pa.x <= pb.x;
      const x0 = pa.x + (leftToRight ? 24 : -24);
      const y0 = pa.y;
      const x1 = pb.x + (leftToRight ? -24 : 24);
      const y1 = pb.y;
      const cx = (x0 + x1) * 0.5;
      const span = Math.abs(x1 - x0);
      const sag = Math.min(26, Math.max(10, span * 0.14));
      const cy = Math.max(y0, y1) + sag;

      const diff = ra.pressure - rb.pressure;
      const isEqualized = Math.abs(diff) <= 5;
      const isHigh = Math.max(ra.pressure, rb.pressure) >= 82;
      const coreColor = link.blocked
        ? '#ff9c42'
        : isEqualized
        ? '#58e19b'
        : isHigh
        ? '#ff9c42'
        : diff >= 0
        ? ra.color
        : rb.color;

      ctx.save();
      ctx.lineCap = 'round';

      // Outer armored flexible pipe casing
      ctx.strokeStyle = '#182834';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      // Subtle highlight rim along pipe casing
      ctx.strokeStyle = isEqualized ? 'rgba(88, 225, 155, 0.5)' : 'rgba(148, 204, 224, 0.32)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      // Pressurized inner fluid conduit
      ctx.strokeStyle = `${coreColor}44`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      // Animated directional pressure-transfer pulses traveling along the pipe
      const flowMag = Math.abs(link.flow);
      const speed = 0.25 + flowMag * 0.95 + link.pulse * 0.85;
      const dir = link.flow >= 0 ? 1 : -1;
      for (let p = 0; p < 4; p++) {
        const raw = (state.time * speed * dir + p * 0.25) % 1;
        const t = raw < 0 ? raw + 1 : raw;
        const pt = evalQuad(x0, y0, cx, cy, x1, y1, t);
        ctx.fillStyle = coreColor;
        ctx.globalAlpha = isEqualized ? 0.55 : 0.9;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isEqualized ? 1.8 : 2.5 + link.pulse * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Brass union flange collars where the pipe couples into each rig tank
      ctx.fillStyle = '#d4a657';
      ctx.beginPath();
      ctx.arc(x0, y0, 3.6, 0, Math.PI * 2);
      ctx.arc(x1, y1, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Inline pressure-direction valve badge at pipe midpoint
      const mid = evalQuad(x0, y0, cx, cy, x1, y1, 0.5);
      ctx.fillStyle = 'rgba(7, 19, 28, 0.9)';
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mid.x, mid.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.font = '800 9px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const arrow = link.blocked ? '✕' : isEqualized ? '=' : link.flow >= 0 ? (leftToRight ? '▸' : '◂') : (leftToRight ? '◂' : '▸');
      ctx.fillText(arrow, mid.x, mid.y + 0.5);

      ctx.restore();
    });
  }

  function drawGlacierFloeRigs(L) {
    // Draw trailing water wakes beneath the floating rigs
    ctx.save();
    for (const wk of state.wakes) {
      const a = Math.max(0, wk.life / wk.maxLife);
      ctx.strokeStyle = `rgba(210, 246, 255, ${a * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wk.x - wk.w * 0.5, wk.y);
      ctx.lineTo(wk.x + wk.w * 0.5, wk.y);
      ctx.stroke();
    }
    ctx.restore();

    // Draw pressurized manifold pipes linking neighboring rig tanks
    drawManifoldPipes(L);

    const waveAmp = 2.2 + (state.pressure / 100) * 5.8 + (state.purgeTimer > 0 ? 4 : 0);

    state.rigs.forEach((rig) => {
      const isSelected = rig.id === state.activeRig && state.mode === 'playing';
      const gate = state.gates[rig.id];
      const rx = width * rig.xNorm;
      const waterY =
        L.waterLevelY +
        Math.sin(rx * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(rx * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      const bobY = waterY + Math.sin(state.time * 2.2 + rig.bobOffset) * 2.6;
      const tilt = rig.tilt + Math.cos(state.time * 1.7 + rig.bobOffset) * 0.028;

      ctx.save();
      ctx.translate(rx, bobY);
      ctx.rotate(tilt);

      // Soft selection glow under active rig
      if (isSelected) {
        const glow = ctx.createRadialGradient(0, -14, 8, 0, -14, 58);
        glow.addColorStop(0, `${rig.color}44`);
        glow.addColorStop(1, `${rig.color}00`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -14, 58, 0, Math.PI * 2);
        ctx.fill();
      }

      // Submerged glacial ice keel
      ctx.fillStyle = 'rgba(62, 168, 202, 0.58)';
      ctx.beginPath();
      ctx.moveTo(-34, 4);
      ctx.lineTo(-22, 18);
      ctx.lineTo(4, 22);
      ctx.lineTo(25, 16);
      ctx.lineTo(35, 4);
      ctx.closePath();
      ctx.fill();

      // Power/pressure tether cable descending into the reservoir
      ctx.strokeStyle = gate.jammed ? 'rgba(255, 79, 94, 0.65)' : 'rgba(130, 212, 235, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(Math.sin(state.time * 2 + rig.id) * 4, 28);
      ctx.stroke();

      // Floating Glacier-Floe Hull Sprite (faceted bright Arctic ice)
      const iceGrad = ctx.createLinearGradient(0, -8, 0, 8);
      iceGrad.addColorStop(0, '#eefaff');
      iceGrad.addColorStop(0.55, '#a8e3f5');
      iceGrad.addColorStop(1, '#58a9c8');
      ctx.fillStyle = iceGrad;
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(180, 238, 255, 0.85)';
      ctx.lineWidth = isSelected ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(-40, 2);
      ctx.lineTo(-32, -8);
      ctx.lineTo(32, -8);
      ctx.lineTo(41, 2);
      ctx.lineTo(28, 7);
      ctx.lineTo(-28, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Steel Deck Platform mounted on the glacier floe
      ctx.fillStyle = '#2a3c4a';
      ctx.fillRect(-26, -15, 52, 8);
      ctx.fillStyle = gate.jammed ? '#ff4f5e' : '#f5c15d';
      ctx.fillRect(-25, -10, 50, 2);

      // Left animated U-tube manometer mounted prominently on the rig deck
      drawUTubeManometer(-20, -16, rig, gate);

      // Center illuminated pressure core dome (color-coded to rig/gate)
      ctx.fillStyle = '#12222e';
      ctx.beginPath();
      ctx.arc(0, -22, 10, Math.PI, 0);
      ctx.lineTo(10, -15);
      ctx.lineTo(-10, -15);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = gate.jammed ? '#ff4f5e' : rig.color;
      ctx.globalAlpha = 0.72 + 0.25 * Math.sin(state.time * 4 + rig.id);
      ctx.beginPath();
      ctx.arc(0, -21, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Right steel truss derrick tower
      ctx.strokeStyle = '#9ab8c9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, -15);
      ctx.lineTo(17, -44);
      ctx.lineTo(23, -15);
      ctx.moveTo(14, -26);
      ctx.lineTo(21, -26);
      ctx.moveTo(15, -35);
      ctx.lineTo(20, -35);
      ctx.stroke();

      // Blinking navigation beacon atop the tower
      const beaconOn = Math.sin(state.time * (gate.jammed ? 10 : 3.2) + rig.id * 1.7) > 0.1;
      ctx.fillStyle = gate.jammed ? '#ff4f5e' : beaconOn ? rig.color : '#2e4a59';
      ctx.beginPath();
      ctx.arc(17, -46, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (beaconOn || gate.jammed) {
        ctx.fillStyle = gate.jammed ? 'rgba(255, 79, 94, 0.35)' : `${rig.color}55`;
        ctx.beginPath();
        ctx.arc(17, -46, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lapping white foam collar around the floe hull
      ctx.strokeStyle = 'rgba(235, 250, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-43, 3);
      ctx.lineTo(-22, 5 + Math.sin(state.time * 4 + rig.id) * 1.2);
      ctx.lineTo(18, 4 - Math.cos(state.time * 3.8 + rig.id) * 1.2);
      ctx.lineTo(44, 3);
      ctx.stroke();

      // Active Rig overhead chevron & label badge
      if (isSelected) {
        const cy = -58 + Math.sin(state.time * 6) * 3;
        ctx.fillStyle = rig.color;
        ctx.beginPath();
        ctx.moveTo(0, cy + 7);
        ctx.lineTo(-7, cy);
        ctx.lineTo(7, cy);
        ctx.closePath();
        ctx.fill();
      }

      ctx.font = '800 10px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isSelected ? '#ffffff' : 'rgba(220, 242, 252, 0.8)';
      ctx.fillText(rig.label, 0, -56 + (isSelected ? -9 : 8));

      ctx.restore();

      // Upright on-canvas interactive - / + pressure buttons beneath each floating rig
      if (state.mode === 'playing') {
        const btnY = bobY + 20;
        const rp = Math.round(rig.pressure);
        const rpColor = rig.balanced ? '#58e19b' : rp >= 85 ? '#ff727f' : rp >= 68 ? '#ff9c42' : rig.color;

        ctx.save();
        // Pill backdrop connecting -  [PSI]  +
        ctx.fillStyle = rig.balanced ? 'rgba(10, 36, 26, 0.92)' : 'rgba(7, 19, 28, 0.88)';
        ctx.strokeStyle = rig.balanced ? '#58e19b' : isSelected ? rig.color : 'rgba(148, 204, 224, 0.35)';
        ctx.lineWidth = rig.balanced || isSelected ? 1.6 : 1;
        ctx.beginPath();
        ctx.roundRect(rx - 40, btnY - 10, 80, 20, 10);
        ctx.fill();
        ctx.stroke();

        // Decrease (-) button
        ctx.fillStyle = 'rgba(24, 58, 80, 0.95)';
        ctx.beginPath();
        ctx.arc(rx - 28, btnY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#edf6f9';
        ctx.font = '800 13px "Inter", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('−', rx - 28, btnY + 0.5);

        // Increase (+) button
        ctx.fillStyle = 'rgba(24, 58, 80, 0.95)';
        ctx.beginPath();
        ctx.arc(rx + 28, btnY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#edf6f9';
        ctx.fillText('+', rx + 28, btnY + 0.5);

        // Center live pressure readout
        ctx.fillStyle = rpColor;
        ctx.font = '800 10px "Inter", system-ui, sans-serif';
        ctx.fillText(`${rp}%`, rx, btnY + 0.5);
        ctx.restore();
      }
    });
  }

  function drawIcebergs(L) {
    const waveAmp = 2.2 + (state.pressure / 100) * 5.8 + (state.purgeTimer > 0 ? 4 : 0);

    state.icebergs.forEach((berg) => {
      const bx = width * berg.xNorm;
      const waterY =
        L.waterLevelY +
        Math.sin(bx * 0.025 + state.time * 2.6) * waveAmp +
        Math.cos(bx * 0.052 - state.time * 1.9) * (waveAmp * 0.45);
      const bobY = waterY + Math.sin(state.time * 1.5 + berg.bobOffset) * 3.0;
      const hw = berg.halfW;
      const h = berg.height;

      ctx.save();
      ctx.translate(bx, bobY);

      // Submerged glacial blue keel silhouette
      ctx.fillStyle = 'rgba(42, 140, 178, 0.52)';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.92, 2);
      ctx.lineTo(-hw * 0.65, 16);
      ctx.lineTo(0, 22);
      ctx.lineTo(hw * 0.7, 15);
      ctx.lineTo(hw * 0.95, 2);
      ctx.closePath();
      ctx.fill();

      // Main towering multi-faceted iceberg body (shaded left face)
      const shadeGrad = ctx.createLinearGradient(-hw, -h, hw, 4);
      shadeGrad.addColorStop(0, '#c8f0ff');
      shadeGrad.addColorStop(0.55, '#68b8d6');
      shadeGrad.addColorStop(1, '#2f7ea1');
      ctx.fillStyle = shadeGrad;
      ctx.beginPath();
      ctx.moveTo(-hw, 3);
      ctx.lineTo(-hw * 0.72, -h * 0.52);
      ctx.lineTo(-hw * 0.25, -h * 0.88);
      ctx.lineTo(hw * 0.14, -h);
      ctx.lineTo(hw * 0.62, -h * 0.58);
      ctx.lineTo(hw, 3);
      ctx.closePath();
      ctx.fill();

      // Bright sunlit snow/ice facet (right peak slope)
      ctx.fillStyle = 'rgba(238, 252, 255, 0.82)';
      ctx.beginPath();
      ctx.moveTo(hw * 0.14, -h);
      ctx.lineTo(hw * 0.62, -h * 0.58);
      ctx.lineTo(hw * 0.82, 2);
      ctx.lineTo(hw * 0.08, 2);
      ctx.lineTo(-hw * 0.06, -h * 0.45);
      ctx.closePath();
      ctx.fill();

      // Secondary crystalline ridge facet
      ctx.fillStyle = 'rgba(182, 236, 252, 0.5)';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.25, -h * 0.88);
      ctx.lineTo(-hw * 0.06, -h * 0.45);
      ctx.lineTo(-hw * 0.52, 2);
      ctx.lineTo(-hw * 0.72, -h * 0.52);
      ctx.closePath();
      ctx.fill();

      // Crisp outline (pulses amber/red when blocking a rig or manifold route!)
      const pulse = 0.6 + 0.4 * Math.sin(state.time * 8);
      ctx.strokeStyle = berg.blocking ? `rgba(255, 156, 66, ${pulse})` : 'rgba(214, 246, 255, 0.75)';
      ctx.lineWidth = berg.blocking ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.moveTo(-hw, 3);
      ctx.lineTo(-hw * 0.72, -h * 0.52);
      ctx.lineTo(-hw * 0.25, -h * 0.88);
      ctx.lineTo(hw * 0.14, -h);
      ctx.lineTo(hw * 0.62, -h * 0.58);
      ctx.lineTo(hw, 3);
      ctx.stroke();

      // Lapping foam collar along iceberg waterline
      ctx.strokeStyle = 'rgba(232, 250, 255, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw - 4, 3);
      ctx.lineTo(-hw * 0.2, 5 + Math.sin(state.time * 3.5 + berg.id) * 1.4);
      ctx.lineTo(hw * 0.4, 4 - Math.cos(state.time * 3.2 + berg.id) * 1.4);
      ctx.lineTo(hw + 4, 3);
      ctx.stroke();

      // Blocked-route warning badge hovering above obstructing iceberg
      if (berg.blocking) {
        const badgeY = -h - 14;
        ctx.fillStyle = 'rgba(26, 14, 8, 0.9)';
        ctx.strokeStyle = '#ff9c42';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-26, badgeY - 8, 52, 16, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffb566';
        ctx.font = '800 8px "Inter", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BLOCKED', 0, badgeY + 0.5);
      }

      ctx.restore();
    });
  }

  function drawIceFloes() {
    for (const floe of state.iceFloes) {
      ctx.save();
      ctx.translate(floe.x, floe.y);
      ctx.rotate(floe.angle);

      ctx.fillStyle = floe.jammed ? '#ffe0e3' : '#d2f4ff';
      ctx.strokeStyle = floe.jammed ? '#ff4f5e' : '#6fe3ff';
      ctx.lineWidth = floe.jammed ? 3 : 2;
      ctx.beginPath();
      floe.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner crystal sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(-floe.r * 0.2, -floe.r * 0.16, floe.r * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Tap indicator ring on jammed or close floes
      if (floe.jammed || state.mode === 'playing') {
        const pulse = 0.4 + 0.4 * Math.sin(state.time * 6);
        ctx.strokeStyle = floe.jammed ? `rgba(255, 79, 94, ${pulse})` : `rgba(111, 227, 255, ${pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(floe.x, floe.y, floe.r + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawDamStructure(L) {
    // Concrete dam face with slight perspective bevel
    const damGrad = ctx.createLinearGradient(0, L.damTop, 0, L.damBottom);
    damGrad.addColorStop(0, '#445866');
    damGrad.addColorStop(0.18, '#344652');
    damGrad.addColorStop(1, '#1d2a34');

    ctx.fillStyle = damGrad;
    ctx.beginPath();
    ctx.moveTo(L.damLeft, L.damTop);
    ctx.lineTo(L.damRight, L.damTop);
    ctx.lineTo(L.damRight - width * 0.025, L.damBottom);
    ctx.lineTo(L.damLeft + width * 0.025, L.damBottom);
    ctx.closePath();
    ctx.fill();

    // Concrete horizontal expansion seams
    ctx.strokeStyle = 'rgba(10, 18, 25, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) {
      const y = L.damTop + ((L.damBottom - L.damTop) * i) / 6;
      ctx.beginPath();
      ctx.moveTo(L.damLeft + 10, y);
      ctx.lineTo(L.damRight - 10, y);
      ctx.stroke();
    }

    // Top deck walkway
    ctx.fillStyle = '#5a707f';
    ctx.fillRect(L.damLeft - 6, L.damTop - 10, L.damW + 12, 14);
    ctx.fillStyle = 'rgba(245, 193, 93, 0.65)';
    ctx.fillRect(L.damLeft, L.damTop + 2, L.damW, 3);

    // Warm glowing control room windows
    const winY = L.damTop + 22;
    const winCount = 5;
    for (let i = 0; i < winCount; i++) {
      const wx = L.damLeft + L.damW * (0.14 + i * 0.18) - 10;
      ctx.fillStyle = 'rgba(255, 210, 128, 0.72)';
      ctx.fillRect(wx, winY, 20, 10);
      ctx.fillStyle = 'rgba(255, 210, 128, 0.14)';
      ctx.fillRect(wx - 4, winY - 4, 28, 18);
    }

    // Prominent Central Pressure Gauge with Green, Yellow, and Critical Red Zones
    const gaugeX = width * 0.5;
    const gaugeY = L.damTop + 44;
    const gaugeR = Math.max(30, Math.min(44, width * 0.036));
    const pNorm = Math.max(0, Math.min(1, state.pressure / 100));
    const isCritZone = pNorm >= 0.8;
    const isWarnZone = pNorm >= 0.55 && !isCritZone;
    const zoneColor = isCritZone ? '#ff4f5e' : isWarnZone ? '#f5c15d' : '#58e19b';
    const zoneLabel = isCritZone ? 'CRIT' : isWarnZone ? 'WARN' : 'SAFE';

    ctx.save();

    // Outer zone-reactive radial glow around the central pressure gauge
    const glowPulse = isCritZone ? 0.34 + 0.24 * Math.sin(state.time * 10) : isWarnZone ? 0.22 + 0.08 * Math.sin(state.time * 4) : 0.16;
    const dialGlow = ctx.createRadialGradient(gaugeX, gaugeY, gaugeR * 0.55, gaugeX, gaugeY, gaugeR + 22);
    dialGlow.addColorStop(0, isCritZone ? `rgba(255, 79, 94, ${glowPulse})` : isWarnZone ? `rgba(245, 193, 93, ${glowPulse})` : `rgba(88, 225, 155, ${glowPulse})`);
    dialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = dialGlow;
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, gaugeR + 22, 0, Math.PI * 2);
    ctx.fill();

    // Brushed-steel outer bezel
    const bezelGrad = ctx.createLinearGradient(gaugeX - gaugeR, gaugeY - gaugeR, gaugeX + gaugeR, gaugeY + gaugeR);
    bezelGrad.addColorStop(0, '#6a8292');
    bezelGrad.addColorStop(0.5, '#2b3e4b');
    bezelGrad.addColorStop(1, '#12202a');
    ctx.fillStyle = bezelGrad;
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, gaugeR + 6, 0, Math.PI * 2);
    ctx.fill();

    // Dark recessed dial face
    ctx.fillStyle = '#0a1822';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, gaugeR + 1, 0, Math.PI * 2);
    ctx.fill();

    // 3 Color-Coded Arc Zones: Green (0–55%), Yellow (55–80%), Critical Red (80–100%)
    const startA = Math.PI * 0.75;
    const sweep = Math.PI * 1.5;
    const arcR = gaugeR - 6;
    const arcW = Math.max(6, gaugeR * 0.19);
    const greenEnd = startA + sweep * 0.55;
    const yellowEnd = startA + sweep * 0.80;
    const redEnd = startA + sweep;

    ctx.lineCap = 'butt';
    ctx.lineWidth = arcW;

    // Green safe zone
    ctx.save();
    if (!isCritZone && !isWarnZone) {
      ctx.shadowColor = '#58e19b';
      ctx.shadowBlur = 12;
    }
    ctx.strokeStyle = isCritZone || isWarnZone ? 'rgba(88, 225, 155, 0.42)' : '#58e19b';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, arcR, startA, greenEnd - 0.02);
    ctx.stroke();
    ctx.restore();

    // Yellow caution zone
    ctx.save();
    if (isWarnZone) {
      ctx.shadowColor = '#f5c15d';
      ctx.shadowBlur = 14;
    }
    ctx.strokeStyle = isWarnZone ? '#f5c15d' : 'rgba(245, 193, 93, 0.42)';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, arcR, greenEnd + 0.02, yellowEnd - 0.02);
    ctx.stroke();
    ctx.restore();

    // Critical red zone
    ctx.save();
    if (isCritZone) {
      ctx.shadowColor = '#ff4f5e';
      ctx.shadowBlur = 16;
    }
    ctx.strokeStyle = isCritZone ? '#ff4f5e' : 'rgba(255, 79, 94, 0.48)';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, arcR, yellowEnd + 0.02, redEnd);
    ctx.stroke();
    ctx.restore();

    // Radial tick marks every 10%
    for (let t = 0; t <= 10; t++) {
      const ta = startA + sweep * (t / 10);
      const major = t % 2 === 0;
      const rIn = arcR - arcW * 0.5 - (major ? 4.5 : 2.5);
      const rOut = arcR + arcW * 0.5 - 0.5;
      ctx.strokeStyle = major ? 'rgba(235, 248, 255, 0.82)' : 'rgba(200, 228, 240, 0.4)';
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(gaugeX + Math.cos(ta) * rIn, gaugeY + Math.sin(ta) * rIn);
      ctx.lineTo(gaugeX + Math.cos(ta) * rOut, gaugeY + Math.sin(ta) * rOut);
      ctx.stroke();
    }

    // Dial needle (with subtle tremor when in critical red zone)
    const jitter = isCritZone ? Math.sin(state.time * 42) * 0.028 : 0;
    const na = startA + sweep * pNorm + jitter;
    const needleLen = arcR - 2;
    ctx.strokeStyle = isCritZone ? '#ff7a86' : '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gaugeX - Math.cos(na) * 6, gaugeY - Math.sin(na) * 6);
    ctx.lineTo(gaugeX + Math.cos(na) * needleLen, gaugeY + Math.sin(na) * needleLen);
    ctx.stroke();

    // Center brass pivot hub
    ctx.fillStyle = '#d4a657';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182834';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, 2, 0, Math.PI * 2);
    ctx.fill();

    // Numeric percentage & status label at bottom of dial
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = zoneColor;
    ctx.font = `800 ${Math.max(10, Math.round(gaugeR * 0.30))}px "Inter", system-ui, sans-serif`;
    ctx.fillText(`${Math.round(state.pressure)}%`, gaugeX, gaugeY + gaugeR * 0.42);

    ctx.font = '800 7px "Inter", system-ui, sans-serif';
    ctx.fillStyle = zoneColor;
    ctx.fillText(zoneLabel, gaugeX, gaugeY + gaugeR * 0.68);

    // Corner bezel rivets
    ctx.fillStyle = 'rgba(220, 238, 248, 0.45)';
    for (let r = 0; r < 4; r++) {
      const ra = Math.PI * 0.25 + r * Math.PI * 0.5;
      ctx.beginPath();
      ctx.arc(gaugeX + Math.cos(ra) * (gaugeR + 3.5), gaugeY + Math.sin(ra) * (gaugeR + 3.5), 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glass dome reflection crescent across top half of gauge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY - gaugeR * 0.12, gaugeR * 0.78, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Emergency Purge Blast Jet
    if (state.purgeTimer > 0) {
      const jetGrad = ctx.createLinearGradient(0, L.damTop + 70, 0, L.tailraceY);
      jetGrad.addColorStop(0, 'rgba(255, 232, 196, 0.92)');
      jetGrad.addColorStop(1, 'rgba(255, 165, 92, 0.25)');
      ctx.fillStyle = jetGrad;
      ctx.fillRect(width * 0.5 - 32, L.damTop + 76, 64, L.tailraceY - (L.damTop + 70));
    }
  }

  function drawGatesAndWaterfalls(L) {
    for (let i = 0; i < 3; i++) {
      const cfg = GATE_CONFIG[i];
      const gate = state.gates[i];
      const gx = width * cfg.xNorm;
      const xLeft = gx - L.gateW / 2;

      // Dark sluice cavity
      ctx.fillStyle = '#09151e';
      ctx.fillRect(xLeft, L.gateY, L.gateW, L.gateH);

      // Steel frame
      ctx.strokeStyle = gate.jammed ? '#ff4f5e' : cfg.color;
      ctx.lineWidth = gate.jammed ? 3 : 2;
      ctx.strokeRect(xLeft, L.gateY, L.gateW, L.gateH);

      // Pouring waterfall stream
      const flow = state.mode === 'playing' ? gate.flow : 0.25;
      if (flow > 0.03) {
        const streamW = L.gateW * (0.24 + flow * 0.72);
        const streamTop = L.gateY + L.gateH * (1 - flow);
        const sGrad = ctx.createLinearGradient(gx, streamTop, gx, L.tailraceY);
        sGrad.addColorStop(0, 'rgba(218, 248, 255, 0.92)');
        sGrad.addColorStop(0.55, 'rgba(116, 212, 240, 0.85)');
        sGrad.addColorStop(1, 'rgba(195, 242, 255, 0.7)');

        ctx.fillStyle = sGrad;
        ctx.fillRect(gx - streamW / 2, streamTop, streamW, L.tailraceY - streamTop + 4);

        // Moving white streak highlights inside waterfall
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        for (let s = 0; s < 3; s++) {
          const offset = ((state.time * (180 + flow * 240) + s * 62) % (L.tailraceY - streamTop));
          ctx.fillRect(
            gx - streamW * 0.32 + s * (streamW * 0.28),
            streamTop + offset,
            Math.max(2, streamW * 0.08),
            18
          );
        }
      }

      // Steel vertical shutter gate (lowers as closing)
      const shutterH = L.gateH * (1 - flow);
      if (shutterH > 2) {
        const sg = ctx.createLinearGradient(xLeft, L.gateY, xLeft, L.gateY + shutterH);
        sg.addColorStop(0, '#5f7482');
        sg.addColorStop(1, '#364957');
        ctx.fillStyle = sg;
        ctx.fillRect(xLeft + 2, L.gateY + 1, L.gateW - 4, shutterH);

        // Hazard stripe at bottom edge of shutter
        ctx.fillStyle = gate.jammed ? '#ff4f5e' : 'rgba(245, 193, 93, 0.8)';
        ctx.fillRect(xLeft + 2, L.gateY + Math.max(1, shutterH - 5), L.gateW - 4, 4);
      }

      // Percentage readout badge right above gate
      ctx.font = '700 12px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = gate.jammed ? '#ff727f' : '#e6f6fc';
      ctx.fillText(gate.jammed ? 'JAM!' : `${Math.round(gate.opening)}%`, gx, L.gateY - 8);
    }
  }

  function drawTailrace(L) {
    const grad = ctx.createLinearGradient(0, L.tailraceY - 12, 0, height);
    grad.addColorStop(0, '#227292');
    grad.addColorStop(0.28, '#114259');
    grad.addColorStop(0.7, '#082334');
    grad.addColorStop(1, '#04121c');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, L.tailraceY);
    for (let x = 0; x <= width; x += 22) {
      const wy =
        L.tailraceY +
        Math.sin(x * 0.03 - state.time * 3.4) * 4.5 +
        Math.cos(x * 0.06 + state.time * 2.1) * 1.8;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Animated layered tailrace wave crests & rushing foam ribbons
    for (let row = 0; row < 5; row++) {
      const ry = L.tailraceY + 12 + row * ((height - L.tailraceY) / 5.5);
      const speed = 2.6 - row * 0.35;
      const amp = 2.2 + row * 0.7;
      ctx.strokeStyle = `rgba(176, 236, 255, ${0.24 - row * 0.038})`;
      ctx.lineWidth = 1.6 + row * 0.25;
      ctx.beginPath();
      for (let x = width * 0.08; x <= width * 0.92; x += 26) {
        const wy = ry + Math.sin(x * (0.028 - row * 0.002) - state.time * speed + row * 1.3) * amp;
        if (x === width * 0.08) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Churning white foam line at the base of the dam
    ctx.strokeStyle = 'rgba(218, 248, 255, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 22) {
      const wy =
        L.tailraceY +
        Math.sin(x * 0.03 - state.time * 3.4) * 4.5 +
        Math.cos(x * 0.06 + state.time * 2.1) * 1.8;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Re-frame the foreground lower canyon rock edges so the tailrace feels carved in a narrow gorge
    ctx.fillStyle = '#08121a';
    ctx.beginPath();
    ctx.moveTo(0, L.tailraceY - 12);
    ctx.lineTo(width * 0.14, L.tailraceY - 12);
    ctx.lineTo(width * 0.10, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, L.tailraceY - 12);
    ctx.lineTo(width * 0.86, L.tailraceY - 12);
    ctx.lineTo(width * 0.90, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawSprayParticles() {
    for (const p of state.spray) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawShockwaves() {
    for (const sw of state.shockwaves) {
      const a = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 2 + a * 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWeather() {
    const phase = PHASES[state.phaseIndex];
    const isRain = phase.rain > phase.snow;
    if (isRain) {
      ctx.save();
      ctx.strokeStyle = 'rgba(182, 228, 248, 0.38)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (const p of state.weather) {
        const len = 10 + p.speed * 8;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4.5, p.y + len);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      // Layered parallax Arctic snowfall with soft depth halos & gentle twinkle
      ctx.save();
      for (const p of state.weather) {
        const twinkle = 0.72 + 0.28 * Math.sin(state.time * 2.8 + p.x * 0.05);
        const alpha = (0.28 + (p.size / 3.2) * 0.5) * twinkle;

        if (p.size > 2.2) {
          ctx.fillStyle = `rgba(180, 234, 255, ${alpha * 0.28})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(238, 250, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingText() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 14px "Inter", system-ui, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    for (const f of state.floats) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.strokeStyle = 'rgba(5, 14, 22, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  function drawWarningVignette() {
    if (state.blowoutFlash > 0.01 && !state.reducedMotion) {
      ctx.fillStyle = `rgba(255, 212, 165, ${state.blowoutFlash * 0.34})`;
      ctx.fillRect(0, 0, width, height);
    }
    if (state.flashRed <= 0.01) return;
    const vg = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.28,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.65
    );
    vg.addColorStop(0, 'rgba(255, 45, 65, 0)');
    vg.addColorStop(1, `rgba(255, 45, 65, ${state.flashRed * 0.72})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, width, height);
  }

  // ---------------------------------------------------------------------------
  // Main Loop
  // ---------------------------------------------------------------------------
  let lastTs = performance.now();

  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (state.mode !== 'paused') {
      updateSimulation(dt);
    }
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
