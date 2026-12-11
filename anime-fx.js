/**
 * Subrat Sahu (@subratsahu3) — Ultra-Smooth 60-144fps Bleach & Naruto Character VFX Engine
 * dt-normalized physics + HiDPI scaling + additive luminous bloom + selection & new-tab FX.
 */
(function () {
  if (window.__ANIME_FX_INIT__) return;
  window.__ANIME_FX_INIT__ = true;

  // 1. Character Metadata Registry (8 Bleach + 10 Naruto + Samurai & Kunai)
  const ROSTER = {
    // --- BLEACH ---
    ichigo:     { group: 'bleach',  label: 'Ichigo (Bankai)',     jp: '卍解 · 天鎖斬月',     sub: 'ICHIGO KUROSAKI // GETSUGA TENSHO BLAST', color: '#ff2a3c' },
    aizen:      { group: 'bleach',  label: 'Aizen (Kyoka)',       jp: '砕けろ · 鏡花水月',    sub: 'SOSUKE AIZEN // KYOKA SUIGETSU ILLUSION', color: '#c084fc' },
    byakuya:    { group: 'bleach',  label: 'Byakuya (Petals)',    jp: '散れ · 千本桜景厳',    sub: 'BYAKUYA KUCHIKI // SENBONZAKURA KAGEYOSHI', color: '#f472b6' },
    hitsugaya:  { group: 'bleach',  label: 'Toshiro (Ice)',       jp: '霜天に坐せ · 氷輪丸',   sub: 'TOSHIRO HITSUGAYA // DAIGUREN HYORINMARU', color: '#38bdf8' },
    kenpachi:   { group: 'bleach',  label: 'Kenpachi (Slash)',    jp: '呑め · 野晒',         sub: 'KENPACHI ZARAKI // DEMON REIATSU CLEAVE', color: '#facc15' },
    yamamoto:   { group: 'bleach',  label: 'Yamamoto (Flame)',    jp: '万象一切 · 残火の太刀', sub: 'CAPTAIN YAMAMOTO // ZANKA NO TACHI', color: '#ff5e1a' },
    urahara:    { group: 'bleach',  label: 'Urahara (Benihime)',  jp: '観音開紅姫改メ',       sub: 'KISUKE URAHARA // CRIMSON SEAM RESTRUCTURE', color: '#fb7185' },
    ulquiorra:  { group: 'bleach',  label: 'Ulquiorra (Cero)',    jp: '黒虚閃 · 雷霆の槍',     sub: 'ULQUIORRA CIFER // CERO OSCURAS', color: '#10b981' },

    // --- NARUTO ---
    naruto:     { group: 'naruto',  label: 'Naruto (Sage)',       jp: '風遁 · 螺旋手裏剣',    sub: 'NARUTO UZUMAKI // BARYON RASENSHURIKEN', color: '#ff8c00' },
    sasuke:     { group: 'naruto',  label: 'Sasuke (Kirin)',      jp: '麒麟 · インドラの矢',   sub: 'SASUKE UCHIHA // INDRA ARROW & KIRIN', color: '#818cf8' },
    madara:     { group: 'naruto',  label: 'Madara (Meteor)',     jp: '天碍震星 · 須佐能乎',   sub: 'MADARA UCHIHA // TENGAI SHINSEI & SUSANOO', color: '#3b82f6' },
    itachi:     { group: 'naruto',  label: 'Itachi (Tsukuyomi)',  jp: '月読 · 烏分身',       sub: 'ITACHI UCHIHA // TSUKUYOMI & CROWS', color: '#ef4444' },
    kakashi:    { group: 'naruto',  label: 'Kakashi (Raikiri)',   jp: '雷切 · 神威',         sub: 'KAKASHI HATAKE // RAIKIRI & KAMUI', color: '#00f0ff' },
    minato:     { group: 'naruto',  label: 'Minato (Hiraishin)',  jp: '飛雷神 · 二の段',      sub: 'MINATO NAMIKAZE // FLYING RAIJIN FLASH', color: '#fde047' },
    gaara:      { group: 'naruto',  label: 'Gaara (Sand Seal)',   jp: '砂漠層大葬',          sub: 'GAARA // DESERT IMPERIAL FUNERAL', color: '#eab308' },
    guy:        { group: 'naruto',  label: 'Might Guy (8 Gates)', jp: '夜ガイ · 八門遁甲',     sub: 'MIGHT GUY // EIGHTH GATE NIGHT DRAGON', color: '#f43f5e' },
    hashirama:  { group: 'naruto',  label: 'Hashirama (Sage)',    jp: '仙法 · 真数千手',      sub: 'HASHIRAMA SENJU // WOOD STYLE SAGE ART', color: '#34d399' },
    pain:       { group: 'naruto',  label: 'Pain (Almighty)',     jp: '神羅天征',            sub: 'PAIN NAGATO // SHINRA TENSEI', color: '#a78bfa' },

    // --- TACTICAL / CLASSIC ---
    samurai:    { group: 'shinobi', label: 'Samurai Blitz',       jp: '一閃 · 侍斬撃',       sub: 'CYBER SAMURAI // TRIPLE IAIJUTSU SLASH', color: '#38bdf8' },
    kunai:      { group: 'shinobi', label: 'Kunai Cut',           jp: '苦無 · 瞬身斬',       sub: 'SHINOBI KUNAI BARRAGE // CUT MATRIX', color: '#facc15' }
  };

  const isMobilePerf = window.matchMedia('(max-width: 900px), (hover: none), (pointer: coarse)').matches;
  const pScale = (n) => (isMobilePerf ? Math.max(4, Math.ceil(n * 0.45)) : n);

  // 2. Smooth Hardware-Accelerated CSS
  const style = document.createElement('style');
  style.textContent = `
    #anime-vfx-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 99990;
      pointer-events: none;
      will-change: transform;
    }
    #anime-vfx-flash {
      position: fixed;
      inset: 0;
      z-index: 99989;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      will-change: opacity;
    }
    #anime-vfx-banner {
      position: fixed;
      top: 14%;
      left: 50%;
      transform: translate3d(-50%, -16px, 0) scale(0.94);
      z-index: 99992;
      pointer-events: none;
      padding: 13px 26px;
      border-radius: 999px;
      background: rgba(6, 7, 13, 0.86);
      border: 1.5px solid rgba(255, 255, 255, 0.25);
      backdrop-filter: blur(22px) saturate(185%);
      -webkit-backdrop-filter: blur(22px) saturate(185%);
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.86);
      text-align: center;
      opacity: 0;
      transition: opacity 0.14s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
      max-width: min(92vw, 580px);
      will-change: transform, opacity;
    }
    #anime-vfx-banner.active {
      opacity: 1;
      transform: translate3d(-50%, 0, 0) scale3d(1, 1, 1);
    }
    .avfx-jp {
      font-family: "Noto Sans JP", "Orbitron", sans-serif;
      font-weight: 900;
      font-size: clamp(1rem, 2.5vw, 1.42rem);
      letter-spacing: 0.15em;
      color: #fff;
      text-shadow: 0 0 18px currentColor;
      white-space: nowrap;
    }
    .avfx-sub {
      font-family: "JetBrains Mono", "Fira Code", monospace;
      font-size: 0.7rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #e2e8f0;
      margin-top: 3px;
    }
    @keyframes fxScreenShake {
      0%, 100% { transform: translate3d(0, 0, 0); }
      18% { transform: translate3d(-6px, 3px, 0); }
      36% { transform: translate3d(6px, -4px, 0); }
      54% { transform: translate3d(-4px, -3px, 0); }
      72% { transform: translate3d(4px, 4px, 0); }
    }
    .fx-shake { animation: fxScreenShake 0.36s cubic-bezier(0.36, 0.07, 0.19, 0.97); }
    .fx-aizen-warp {
      background: radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.34), rgba(56, 189, 248, 0.14), rgba(10, 6, 24, 0.45)) !important;
    }
    .fx-tsukuyomi {
      background: radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.38), rgba(0, 0, 0, 0.62)) !important;
    }
    @media (max-width: 900px), (hover: none), (pointer: coarse) {
      #anime-vfx-banner {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background: rgba(8, 9, 16, 0.95);
      }
      .vfx-pill {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background: rgba(255, 255, 255, 0.08);
      }
    }
    @keyframes fxOutputPop {
      0% { transform: translate3d(0, 0, 0) scale3d(0.96, 1.03, 1); box-shadow: 0 0 0 rgba(0, 240, 255, 0); }
      45% { transform: translate3d(0, 0, 0) scale3d(1.015, 0.99, 1); box-shadow: 0 0 24px rgba(255, 77, 42, 0.28); }
      100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); box-shadow: 0 0 0 rgba(0, 240, 255, 0); }
    }
    .fx-pulse { animation: fxOutputPop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1); }

    /* Universal Squash & Stretch + Anticipation + Spring Follow-Through for Controls */
    button, .btn, .btn-pill, .nav-btn, .tab-btn, .ai-tab, .ps-chip, .q-chip, .mode-btn {
      transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease, box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, background 0.2s ease;
    }
    button:active, .btn:active, .btn-pill:active, .nav-btn:active, .tab-btn:active, .ai-tab:active, .ps-chip:active, .q-chip:active, .mode-btn:active {
      transform: scale3d(1.07, 0.90, 1) translate3d(0, 2px, 0) !important;
      transition-duration: 0.08s;
    }

    /* Shared Roster Bar Styles (used on subpages & index cleanly) */
    .vfx-roster-wrap { display: flex; flex-direction: column; gap: 10px; width: 100%; }
    .vfx-filter-tabs { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
    .vfx-ftab {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #94a3b8;
      font-family: "JetBrains Mono", monospace;
      font-size: 0.68rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .vfx-ftab.active, .vfx-ftab:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: #00f0ff;
      color: #fff;
    }
    .vfx-dock-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      align-items: center;
    }
    .vfx-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.13);
      color: #e2e8f0;
      font-family: "JetBrains Mono", "Fira Code", monospace;
      font-size: 0.7rem;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
      backdrop-filter: blur(12px);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s, box-shadow 0.2s, color 0.2s;
      will-change: transform;
    }
    .vfx-pill:hover {
      transform: translate3d(0, -2px, 0) scale(1.04);
      color: #fff;
      border-color: var(--vc, #ff4d2a);
      box-shadow: 0 0 18px var(--vs, rgba(255, 77, 42, 0.4));
    }
    .vfx-pill:active { transform: scale(0.95); }
    .vfx-pill.hidden-pill { display: none; }
  `;
  document.head.appendChild(style);

  // 3. HiDPI Canvas Setup
  const canvas = document.createElement('canvas');
  canvas.id = 'anime-vfx-canvas';
  const flash = document.createElement('div');
  flash.id = 'anime-vfx-flash';
  const banner = document.createElement('div');
  banner.id = 'anime-vfx-banner';
  banner.innerHTML = `<div class="avfx-jp" id="avfx-jp"></div><div class="avfx-sub" id="avfx-sub"></div>`;

  function ensureOverlays() {
    if (!document.body) return;
    if (!canvas.parentNode) document.body.appendChild(canvas);
    if (!flash.parentNode) document.body.appendChild(flash);
    if (!banner.parentNode) document.body.appendChild(banner);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureOverlays);
  else ensureOverlays();

  const ctx = canvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight, DPR = 1;
  function resizeCanvas() {
    DPR = isMobilePerf ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // 4. Multi-Voice Web Audio Synth
  let fxAudioCtx = null;
  function getAudio() {
    if (window.sfxEnabled === false) return null;
    try {
      if (!fxAudioCtx) fxAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (fxAudioCtx.state === 'suspended') fxAudioCtx.resume();
      return fxAudioCtx;
    } catch (e) { return null; }
  }
  function playTone(f1, f2, dur, wave = 'sawtooth', vol = 0.065, delay = 0) {
    const ac = getAudio();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur);
  }

  // 5. Entity Pool & Smooth Overlay Helpers
  const entities = [];
  let running = false;
  let lastTs = 0;
  let bannerTimer = null;

  function showMetaBanner(id) {
    const meta = ROSTER[id] || ROSTER.ichigo;
    showBanner(meta.jp, meta.sub, meta.color);
  }
  function showBanner(jp, sub, color) {
    ensureOverlays();
    const jpEl = document.getElementById('avfx-jp');
    const subEl = document.getElementById('avfx-sub');
    if (jpEl) { jpEl.textContent = jp; jpEl.style.color = color; }
    if (subEl) subEl.textContent = sub;
    banner.style.borderColor = color;
    banner.style.boxShadow = `0 18px 52px rgba(0,0,0,0.86), 0 0 34px ${color}44`;
    banner.classList.add('active');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => banner.classList.remove('active'), 1800);
  }

  function screenFlash(rgba, ms = 180) {
    ensureOverlays();
    flash.style.background = rgba;
    flash.style.opacity = '1';
    setTimeout(() => { flash.style.opacity = '0'; }, ms);
  }

  function shakeScreen() {
    document.body.classList.remove('fx-shake');
    void document.body.offsetWidth;
    document.body.classList.add('fx-shake');
    setTimeout(() => document.body.classList.remove('fx-shake'), 380);
  }

  function addSpark(x, y, vx, vy, color, size = 3, life = 38, gravity = 0.05) {
    entities.push({ kind: 'spark', x, y, vx, vy, color, size, life, maxLife: life, gravity });
  }
  function addRing(x, y, maxR, color, life = 34, lineWidth = 4, rStart = 10) {
    entities.push({ kind: 'ring', x, y, r: rStart, rStart, maxR, color, life, maxLife: life, lineWidth });
  }
  // 02. Anticipation Wind-Up (inward contracting chakra ring) + 03. Staging Vignette
  function stageWindup(x, y, color) {
    entities.push({ kind: 'ring', x, y, r: 170, rStart: 170, maxR: 8, color, life: 10, maxLife: 10, lineWidth: 5 });
    screenFlash(`radial-gradient(circle at 50% 48%, transparent 22%, rgba(0,0,0,0.48) 100%)`, 360);
  }

  // ==================== BLEACH ALL CHARACTERS (8) ====================
  function castIchigo() {
    showMetaBanner('ichigo');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(255,32,56,0.42), rgba(0,0,0,0.62))', 220);
    shakeScreen();
    playTone(135, 34, 0.55, 'sawtooth', 0.09); playTone(520, 95, 0.25, 'triangle', 0.06, 0.04);
    entities.push({ kind: 'getsuga', x: -120, y: H * 0.74, vx: W / 22, vy: -H / 32, angle: -0.46, life: 42, maxLife: 42 });
    entities.push({ kind: 'getsuga', x: W + 100, y: H * 0.72, vx: -W / 24, vy: -H / 34, angle: Math.PI + 0.44, life: 40, maxLife: 40 });
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.72, '#ff2a3c', 42, 7);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.5, '#09090d', 36, 12);
    for (let i = 0; i < pScale(65); i++) {
      addSpark(W * 0.1 + Math.random() * W * 0.8, H + 8, (Math.random() - 0.5) * 3, -9 - Math.random() * 14, i % 3 === 0 ? '#09090f' : i % 3 === 1 ? '#ff2a3c' : '#ff7b54', 3 + Math.random() * 4.5, 48 + Math.random() * 20, -0.1);
    }
  }

  function castAizen() {
    showMetaBanner('aizen');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(168,85,247,0.24), rgba(15,23,42,0.42))', 820);
    playTone(880, 310, 0.45, 'sine', 0.06); playTone(1320, 620, 0.35, 'triangle', 0.04, 0.07);
    flash.classList.add('fx-aizen-warp');
    setTimeout(() => flash.classList.remove('fx-aizen-warp'), 820);
    for (let i = 0; i < pScale(36); i++) {
      const cx = Math.random() * W, cy = Math.random() * H;
      entities.push({ kind: 'shard', x: cx, y: cy, vx: (cx - W / 2) * 0.024 + (Math.random() - 0.5) * 4, vy: (cy - H / 2) * 0.024 + Math.random() * 3.5 + 1.5, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.16, size: 16 + Math.random() * 40, color: i % 2 === 0 ? '#f3e8ff' : '#a855f7', life: 60, maxLife: 60 });
    }
    for (let i = 0; i < pScale(26); i++) {
      entities.push({ kind: 'butterfly', x: Math.random() * W, y: H * (0.2 + Math.random() * 0.7), vx: (Math.random() - 0.5) * 4, vy: -1.8 - Math.random() * 2.8, phase: Math.random() * 6.28, size: 7 + Math.random() * 6, color: i % 3 === 0 ? '#38bdf8' : '#c084fc', life: 92, maxLife: 92 });
    }
  }

  function castByakuya() {
    showMetaBanner('byakuya');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(244,114,182,0.28), transparent)', 240);
    playTone(1100, 520, 0.4, 'sine', 0.05); playTone(1540, 740, 0.35, 'triangle', 0.04, 0.08);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.48, '#f472b6', 44, 3);
    for (let i = 0; i < pScale(115); i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 240;
      entities.push({
        kind: 'sakuraBlade',
        x: W * 0.5 + Math.cos(ang) * dist,
        y: H * 0.5 + Math.sin(ang) * dist,
        ang: ang,
        orbitSpd: 0.045 + Math.random() * 0.04,
        rad: dist,
        radVel: 3.2 + Math.random() * 4.5,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 0.25,
        size: 5 + Math.random() * 6,
        color: i % 3 === 0 ? '#fdf2f8' : i % 3 === 1 ? '#f472b6' : '#ec4899',
        life: 68 + Math.random() * 24, maxLife: 92
      });
    }
  }

  function castHitsugaya() {
    showMetaBanner('hitsugaya');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(56,189,248,0.34), rgba(14,165,233,0.12))', 240);
    playTone(1680, 620, 0.42, 'sine', 0.06); playTone(2100, 980, 0.3, 'triangle', 0.04, 0.06);
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.48, maxR: Math.min(W, H) * 0.36, color: '#38bdf8', mode: 'frost', life: 68, maxLife: 68 });
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.6, '#bae6fd', 42, 4);
    for (let i = 0; i < pScale(55); i++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 10;
      entities.push({ kind: 'shard', x: W * 0.5, y: H * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 0.14, size: 10 + Math.random() * 24, color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8', life: 58, maxLife: 58 });
    }
  }

  function castKenpachi() {
    showMetaBanner('kenpachi');
    screenFlash('rgba(250,204,21,0.34)', 150);
    shakeScreen();
    playTone(95, 28, 0.5, 'sawtooth', 0.11); playTone(720, 110, 0.25, 'square', 0.05, 0.03);
    entities.push({ kind: 'katanaSlash', x1: W * 0.06, y1: H * 0.12, x2: W * 0.94, y2: H * 0.88, delay: 0, col: '#facc15', life: 48, maxLife: 48 });
    entities.push({ kind: 'katanaSlash', x1: W * 0.92, y1: H * 0.14, x2: W * 0.08, y2: H * 0.86, delay: 5, col: '#f59e0b', life: 48, maxLife: 48 });
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.68, '#facc15', 38, 9);
    for (let i = 0; i < pScale(65); i++) {
      addSpark(W * 0.5 + (Math.random() - 0.5) * W * 0.5, H * 0.95, (Math.random() - 0.5) * 5, -10 - Math.random() * 14, i % 2 === 0 ? '#fde047' : '#f59e0b', 4 + Math.random() * 4, 46, -0.09);
    }
  }

  function castYamamoto() {
    showMetaBanner('yamamoto');
    screenFlash('radial-gradient(circle at 50% 80%, rgba(255,94,26,0.45), rgba(153,27,27,0.3))', 280);
    shakeScreen();
    playTone(120, 42, 0.6, 'sawtooth', 0.09); playTone(380, 140, 0.4, 'triangle', 0.06, 0.06);
    addRing(W * 0.5, H * 0.65, Math.max(W, H) * 0.65, '#ff5e1a', 46, 8);
    for (let i = 0; i < pScale(95); i++) {
      addSpark(Math.random() * W, H + Math.random() * 20, (Math.random() - 0.5) * 4.5, -7 - Math.random() * 15, i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#ff5e1a' : '#dc2626', 3.5 + Math.random() * 5.5, 52 + Math.random() * 24, -0.11);
    }
  }

  function castUrahara() {
    showMetaBanner('urahara');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(251,113,133,0.3), transparent)', 210);
    playTone(620, 980, 0.25, 'triangle', 0.06); playTone(980, 320, 0.25, 'sine', 0.06, 0.14);
    for (let s = 0; s < 5; s++) {
      const y = H * (0.18 + s * 0.16);
      entities.push({ kind: 'seamCut', x1: 0, y1: y + (Math.random() - 0.5) * 70, x2: W, y2: y + (Math.random() - 0.5) * 70, col: '#fb7185', life: 52, maxLife: 52 });
    }
    for (let i = 0; i < 42; i++) {
      addSpark(Math.random() * W, Math.random() * H, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, i % 2 === 0 ? '#fb7185' : '#fecdd3', 3.2, 42, 0.02);
    }
  }

  function castUlquiorra() {
    showMetaBanner('ulquiorra');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(16,185,129,0.42), rgba(0,0,0,0.75))', 240);
    shakeScreen();
    playTone(180, 48, 0.55, 'sawtooth', 0.09); playTone(920, 180, 0.35, 'square', 0.05, 0.03);
    entities.push({ kind: 'ceroBeam', y: H * 0.5, life: 44, maxLife: 44 });
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.55, '#10b981', 38, 7);
    for (let i = 0; i < 52; i++) {
      addSpark(Math.random() * W, H * 0.5 + (Math.random() - 0.5) * 90, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, i % 2 === 0 ? '#34d399' : '#050508', 3.5 + Math.random() * 3.5, 40, 0.02);
    }
  }

  // ==================== NARUTO ALL CHARACTERS (10) ====================
  function castNaruto(ox, oy) {
    showMetaBanner('naruto');
    screenFlash('rgba(255,140,0,0.26)', 180);
    shakeScreen();
    playTone(320, 820, 0.3, 'sine', 0.07); playTone(640, 120, 0.3, 'triangle', 0.06, 0.2);
    const cx = ox || W * 0.5, cy = oy || H * 0.48;
    entities.push({ kind: 'rasenshuriken', x: cx, y: cy, rot: 0, life: 54, maxLife: 54 });
    addRing(cx, cy, Math.max(W, H) * 0.56, '#ff8c00', 44, 6);
    addRing(cx, cy, Math.max(W, H) * 0.4, '#38bdf8', 38, 4);
    for (let i = 0; i < 50; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 12;
      addSpark(cx, cy, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? '#ff8c00' : '#38bdf8', 3 + Math.random() * 3, 46, 0.04);
    }
  }

  function castSasuke(ox, oy) {
    showMetaBanner('sasuke');
    screenFlash('rgba(129,140,248,0.34)', 180);
    shakeScreen();
    playTone(1700, 180, 0.28, 'sawtooth', 0.07); playTone(980, 120, 0.3, 'square', 0.05, 0.09);
    const cx = ox || W * 0.5, cy = oy || H * 0.54;
    entities.push({ kind: 'eyeSeal', x: cx, y: cy * 0.72, maxR: Math.min(W, H) * 0.25, color: '#818cf8', mode: 'rinnegan', life: 60, maxLife: 60 });
    for (let b = 0; b < 7; b++) {
      const sx = W * (0.2 + Math.random() * 0.6);
      entities.push({ kind: 'lightning', x: sx, y: -10, ex: cx + (Math.random() - 0.5) * 140, ey: H * 0.92, col: '#a78bfa', life: 28 + b * 2, maxLife: 40 });
    }
    addRing(cx, cy, Math.max(W, H) * 0.48, '#818cf8', 36, 5);
  }

  function castMadara() {
    showMetaBanner('madara');
    screenFlash('radial-gradient(circle at 60% 35%, rgba(59,130,246,0.34), rgba(220,38,38,0.26))', 260);
    shakeScreen();
    playTone(140, 36, 0.55, 'sawtooth', 0.09); playTone(520, 95, 0.28, 'triangle', 0.07, 0.04);
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.42, maxR: Math.min(W, H) * 0.34, color: '#a855f7', mode: 'rinnegan', life: 74, maxLife: 74 });
    entities.push({ kind: 'katanaSlash', x1: W * 0.14, y1: H * 0.85, x2: W * 0.78, y2: H * 0.15, delay: 3, col: '#60a5fa', life: 50, maxLife: 50 });
    entities.push({ kind: 'katanaSlash', x1: W * 0.86, y1: H * 0.85, x2: W * 0.22, y2: H * 0.15, delay: 8, col: '#38bdf8', life: 50, maxLife: 50 });
    entities.push({ kind: 'meteor', x: W * 0.78, y: -120, tx: W * 0.44, ty: H * 0.62, r: 58, life: 54, maxLife: 54 });
  }

  function castItachi() {
    showMetaBanner('itachi');
    screenFlash('radial-gradient(circle at 50% 40%, rgba(220,38,38,0.28), rgba(0,0,0,0.48))', 860);
    playTone(880, 310, 0.45, 'sine', 0.06); playTone(440, 180, 0.4, 'triangle', 0.05, 0.05);
    flash.classList.add('fx-tsukuyomi');
    setTimeout(() => flash.classList.remove('fx-tsukuyomi'), 860);
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.38, maxR: Math.min(W, H) * 0.3, color: '#dc2626', mode: 'sharingan', life: 78, maxLife: 78 });
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 4 + Math.random() * 8;
      entities.push({ kind: 'crow', x: W * 0.5 + (Math.random() - 0.5) * 80, y: H * 0.44 + (Math.random() - 0.5) * 80, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.1, wing: Math.random() * 6.28, scale: 0.7 + Math.random() * 0.65, life: 80, maxLife: 80 });
    }
    for (let i = 0; i < 36; i++) addSpark(Math.random() * W, H * 0.94, (Math.random() - 0.5) * 2, -4 - Math.random() * 7, i % 2 === 0 ? '#050508' : '#ef4444', 4.5 + Math.random() * 4, 52, -0.05);
  }

  function castKakashi(ox, oy) {
    showMetaBanner('kakashi');
    screenFlash('rgba(0,240,255,0.34)', 140);
    shakeScreen();
    playTone(1800, 240, 0.18, 'square', 0.06); playTone(2200, 380, 0.16, 'sawtooth', 0.05, 0.08);
    const cx = ox || W * 0.5, cy = oy || H * 0.5;
    addRing(cx, cy, Math.max(W, H) * 0.45, '#00f0ff', 28, 5);
    for (let b = 0; b < 11; b++) {
      const ang = (b / 11) * Math.PI * 2 + Math.random() * 0.3, len = 260 + Math.random() * Math.max(W, H) * 0.35;
      entities.push({ kind: 'lightning', x: cx, y: cy, ex: cx + Math.cos(ang) * len, ey: cy + Math.sin(ang) * len, col: '#00f0ff', life: 24 + Math.floor(Math.random() * 12), maxLife: 36 });
    }
    for (let i = 0; i < 45; i++) {
      const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 13;
      addSpark(cx, cy, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? '#ffffff' : '#00f0ff', 2.5 + Math.random() * 2.5, 34, 0.12);
    }
  }

  function castMinato() {
    showMetaBanner('minato');
    screenFlash('rgba(253,224,71,0.38)', 130);
    playTone(1500, 2400, 0.12, 'sine', 0.06); playTone(2200, 620, 0.18, 'triangle', 0.06, 0.09);
    let px = W * 0.15, py = H * 0.78;
    for (let i = 0; i < 6; i++) {
      const nx = W * (0.14 + Math.random() * 0.72), ny = H * (0.16 + Math.random() * 0.68);
      entities.push({ kind: 'katanaSlash', x1: px, y1: py, x2: nx, y2: ny, delay: i * 3, col: '#fde047', life: 36, maxLife: 36 });
      const ang = Math.atan2(ny - py, nx - px);
      entities.push({ kind: 'kunai', x: px, y: py, vx: Math.cos(ang) * 32, vy: Math.sin(ang) * 32, angle: ang, tag: true, life: 36, maxLife: 36 });
      px = nx; py = ny;
    }
  }

  function castGaara() {
    showMetaBanner('gaara');
    screenFlash('rgba(234,179,8,0.22)', 200);
    shakeScreen();
    playTone(220, 75, 0.45, 'triangle', 0.07);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.45, '#eab308', 46, 5);
    for (let i = 0; i < pScale(110); i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * Math.max(W, H) * 0.45;
      entities.push({ kind: 'sakuraBlade', x: W * 0.5 + Math.cos(a) * dist, y: H * 0.5 + Math.sin(a) * dist, ang: a, orbitSpd: 0.06, rad: dist, radVel: -5.2, rot: a, vrot: 0.2, size: 3.5 + Math.random() * 3.5, color: i % 2 === 0 ? '#fde047' : '#ca8a04', life: 62, maxLife: 62 });
    }
  }

  function castGuy() {
    showMetaBanner('guy');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(244,63,94,0.44), rgba(0,0,0,0.65))', 220);
    shakeScreen();
    playTone(110, 35, 0.52, 'sawtooth', 0.11); playTone(460, 140, 0.3, 'square', 0.06, 0.05);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.72, '#f43f5e', 40, 9);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.42, '#fb7185', 34, 6);
    entities.push({ kind: 'katanaSlash', x1: -20, y1: H * 0.65, x2: W + 20, y2: H * 0.35, delay: 0, col: '#f43f5e', life: 42, maxLife: 42 });
    for (let i = 0; i < pScale(70); i++) {
      const a = Math.random() * Math.PI * 2, sp = 6 + Math.random() * 14;
      addSpark(W * 0.5, H * 0.5, Math.cos(a) * sp, Math.sin(a) * sp, i % 2 === 0 ? '#f43f5e' : '#fecdd3', 4 + Math.random() * 4, 42, 0.03);
    }
  }

  function castHashirama() {
    showMetaBanner('hashirama');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(52,211,153,0.28), transparent)', 240);
    playTone(440, 220, 0.48, 'sine', 0.06); playTone(880, 440, 0.35, 'triangle', 0.04, 0.08);
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.5, maxR: Math.min(W, H) * 0.34, color: '#34d399', mode: 'sageRing', life: 68, maxLife: 68 });
    for (let i = 0; i < pScale(55); i++) {
      addSpark(Math.random() * W, H + 5, (Math.random() - 0.5) * 3, -5 - Math.random() * 10, i % 2 === 0 ? '#34d399' : '#d9f99d', 3.5 + Math.random() * 3.5, 58, -0.04);
    }
  }

  function castPain() {
    showMetaBanner('pain');
    screenFlash('rgba(167,139,250,0.42)', 190);
    shakeScreen();
    playTone(240, 32, 0.62, 'sawtooth', 0.11); playTone(980, 90, 0.4, 'sine', 0.06, 0.04);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.9, '#c4b5fd', 44, 10, 8);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.68, '#ffffff', 38, 4, 4);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.45, '#8b5cf6', 32, 6, 2);
  }

  // ==================== SAMURAI & KUNAI ====================
  function castSamurai() {
    showMetaBanner('samurai');
    screenFlash('rgba(255,255,255,0.22)', 110);
    shakeScreen();
    playTone(1450, 280, 0.14, 'triangle', 0.07); playTone(1850, 360, 0.13, 'triangle', 0.06, 0.1);
    entities.push({ kind: 'samuraiRunner', x: -90, y: H * 0.56, vx: W / 20 + 12, life: 42, maxLife: 42 });
    const slashes = [
      { x1: W * 0.12, y1: H * 0.72, x2: W * 0.88, y2: H * 0.24, delay: 4, col: '#ffffff' },
      { x1: W * 0.18, y1: H * 0.22, x2: W * 0.85, y2: H * 0.76, delay: 10, col: '#38bdf8' },
      { x1: W * 0.06, y1: H * 0.48, x2: W * 0.94, y2: H * 0.50, delay: 16, col: '#ff4d2a' }
    ];
    for (const s of slashes) entities.push({ kind: 'katanaSlash', ...s, life: 44, maxLife: 44 });
    for (let i = 0; i < 42; i++) addSpark(Math.random() * W, H * (0.25 + Math.random() * 0.5), (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6, i % 2 === 0 ? '#f43f5e' : '#38bdf8', 3.5 + Math.random() * 2.5, 52, 0.04);
  }

  function castKunai(ox, oy) {
    showMetaBanner('kunai');
    playTone(1650, 320, 0.12, 'triangle', 0.06); playTone(1950, 400, 0.11, 'sine', 0.05, 0.09);
    const tx = ox || W * 0.5, ty = oy || H * 0.5;
    for (let i = 0; i < 10; i++) {
      const fromLeft = i % 2 === 0;
      const sx = fromLeft ? -40 : W + 40, sy = H * (0.1 + Math.random() * 0.8);
      const aimX = tx + (Math.random() - 0.5) * 260, aimY = ty + (Math.random() - 0.5) * 180;
      const ang = Math.atan2(aimY - sy, aimX - sx), spd = 28 + Math.random() * 14;
      entities.push({ kind: 'kunai', x: sx, y: sy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, angle: ang, tag: i % 3 === 0, life: 44, maxLife: 44 });
    }
  }

  // ==================== 6. DT-NORMALIZED RENDER LOOP ====================
  function drawLightningSeg(x1, y1, x2, y2, disp) {
    if (disp < 7) { ctx.lineTo(x2, y2); return; }
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * disp;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * disp;
    drawLightningSeg(x1, y1, mx, my, disp / 2);
    drawLightningSeg(mx, my, x2, y2, disp / 2);
  }

  function tick(now) {
    if (document.hidden) {
      running = false;
      lastTs = 0;
      return;
    }
    if (!lastTs) lastTs = now;
    const dt = Math.min(2.2, Math.max(0.25, (now - lastTs) / 16.667));
    lastTs = now;

    ctx.clearRect(0, 0, W, H);
    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      e.life -= dt;
      const alpha = Math.max(0, e.life / e.maxLife);

      if (e.kind === 'spark') {
        e.x += e.vx * dt; e.y += e.vy * dt; e.vy += e.gravity * dt;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = e.color;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.size * (0.45 + alpha * 0.55), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'ring') {
        const prog = 1 - alpha;
        e.r = e.rStart + (e.maxR - e.rStart) * (1 - Math.pow(1 - prog, 3));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = Math.max(1, e.lineWidth * alpha);
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'getsuga') {
        e.x += e.vx * dt; e.y += e.vy * dt;
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.angle);
        ctx.globalAlpha = Math.min(1, alpha * 1.45);
        ctx.fillStyle = '#ff1f3a';
        ctx.beginPath();
        ctx.arc(0, 0, 210, -Math.PI * 0.42, Math.PI * 0.42, false);
        ctx.arc(-48, 0, 195, Math.PI * 0.39, -Math.PI * 0.39, true);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#07070c';
        ctx.beginPath();
        ctx.arc(-8, 0, 185, -Math.PI * 0.36, Math.PI * 0.36, false);
        ctx.arc(-44, 0, 175, Math.PI * 0.34, -Math.PI * 0.34, true);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'shard') {
        e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vrot * dt;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.globalAlpha = alpha * 0.85; ctx.fillStyle = e.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, -e.size * 0.6); ctx.lineTo(e.size * 0.5, e.size * 0.4); ctx.lineTo(-e.size * 0.4, e.size * 0.5); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      } else if (e.kind === 'butterfly') {
        e.x += (e.vx + Math.sin(e.phase * 2) * 1.3) * dt; e.y += e.vy * dt; e.phase += 0.32 * dt;
        const wing = Math.abs(Math.cos(e.phase)) * e.size;
        ctx.save(); ctx.translate(e.x, e.y); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.88; ctx.fillStyle = e.color;
        ctx.beginPath(); ctx.ellipse(-wing * 0.55, 0, wing * 0.6, e.size * 0.9, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(wing * 0.55, 0, wing * 0.6, e.size * 0.9, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'sakuraBlade') {
        e.ang += e.orbitSpd * dt; e.rad = Math.max(8, e.rad + e.radVel * dt); e.rot += e.vrot * dt;
        const px = W * 0.5 + Math.cos(e.ang) * e.rad, py = H * 0.5 + Math.sin(e.ang) * e.rad;
        ctx.save(); ctx.translate(px, py); ctx.rotate(e.rot);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.9; ctx.fillStyle = e.color;
        ctx.beginPath(); ctx.ellipse(0, 0, e.size, e.size * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'seamCut') {
        const prog = Math.min(1, (e.maxLife - e.life) / 14);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
        ctx.strokeStyle = e.col; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x1 + (e.x2 - e.x1) * prog, e.y1 + (e.y2 - e.y1) * prog); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'ceroBeam') {
        const halfH = 42 * alpha;
        ctx.save(); ctx.globalAlpha = Math.min(1, alpha * 1.35);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.45)'; ctx.fillRect(0, e.y - halfH * 1.9, W, halfH * 3.8);
        ctx.fillStyle = '#042f2e'; ctx.fillRect(0, e.y - halfH, W, halfH * 2);
        ctx.fillStyle = '#6ee7b7'; ctx.fillRect(0, e.y - halfH * 0.25, W, halfH * 0.5);
        ctx.restore();
      } else if (e.kind === 'samuraiRunner') {
        e.x += e.vx * dt;
        ctx.save(); ctx.translate(e.x, e.y); ctx.globalAlpha = Math.min(1, alpha * 1.4);
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -48, 12, 0, Math.PI * 2);
        ctx.moveTo(-18, -56); ctx.lineTo(0, -44); ctx.lineTo(18, -56);
        ctx.moveTo(-10, -34); ctx.lineTo(-55, 22); ctx.lineTo(12, 14); ctx.lineTo(20, -28); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(95, -52); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'katanaSlash') {
        if (e.delay > 0) { e.delay -= dt; e.life += dt; continue; }
        const prog = Math.min(1, (e.maxLife - e.life) / 8);
        const cx2 = e.x1 + (e.x2 - e.x1) * prog, cy2 = e.y1 + (e.y2 - e.y1) * prog;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
        ctx.strokeStyle = e.col; ctx.lineWidth = 7 * alpha; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(cx2, cy2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2 * alpha;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(cx2, cy2); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'kunai') {
        e.x += e.vx * dt; e.y += e.vy * dt;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle); ctx.globalAlpha = alpha;
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.58)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-85, 0); ctx.lineTo(0, 0); ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(4, -7); ctx.lineTo(-2, 0); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#334155'; ctx.fillRect(-16, -2.5, 15, 5);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-20, 0, 4.5, 0, Math.PI * 2); ctx.stroke();
        if (e.tag) { ctx.fillStyle = '#ef4444'; ctx.fillRect(-14, 3, 14, 7); }
        ctx.restore();
      } else if (e.kind === 'eyeSeal') {
        const scale = Math.min(1, (e.maxLife - e.life) / 12);
        const r = e.maxR * scale;
        ctx.save(); ctx.translate(e.x, e.y); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.56; ctx.strokeStyle = e.color;
        if (e.mode === 'rinnegan' || e.mode === 'sageRing') {
          for (let k = 1; k <= 4; k++) { ctx.lineWidth = k === 4 ? 3 : 1.5; ctx.beginPath(); ctx.arc(0, 0, r * (k * 0.24), 0, Math.PI * 2); ctx.stroke(); }
        } else if (e.mode === 'frost') {
          ctx.rotate((e.maxLife - e.life) * 0.025);
          for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0); ctx.stroke(); }
          ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(220,38,38,0.16)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.rotate((e.maxLife - e.life) * 0.08);
          for (let t = 0; t < 3; t++) { ctx.save(); ctx.rotate((t * Math.PI * 2) / 3); ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(r * 0.45, 0, r * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        }
        ctx.restore();
      } else if (e.kind === 'meteor') {
        const prog = 1 - alpha;
        const cx = e.x + (e.tx - e.x) * prog, cy = e.y + (e.ty - e.y) * prog;
        ctx.save(); ctx.globalAlpha = Math.min(1, alpha * 1.4);
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, e.r * 1.6);
        grad.addColorStop(0, '#fff7ed'); grad.addColorStop(0.35, '#fb923c'); grad.addColorStop(0.7, '#dc2626'); grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(cx, cy, e.r * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e1b2e'; ctx.beginPath(); ctx.arc(cx, cy, e.r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (e.life <= dt && !e.impacted) { e.impacted = true; addRing(e.tx, e.ty, Math.max(W, H) * 0.52, '#fb923c', 36, 8); shakeScreen(); }
      } else if (e.kind === 'crow') {
        e.x += e.vx * dt; e.y += e.vy * dt; e.wing += 0.35 * dt;
        const flap = Math.sin(e.wing) * 14 * e.scale;
        ctx.save(); ctx.translate(e.x, e.y); ctx.globalAlpha = Math.min(1, alpha * 1.3);
        ctx.strokeStyle = '#09090b'; ctx.fillStyle = '#dc2626'; ctx.lineWidth = 4.2 * e.scale; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-22 * e.scale, flap); ctx.quadraticCurveTo(-8 * e.scale, -10 * e.scale, 0, 0); ctx.quadraticCurveTo(8 * e.scale, -10 * e.scale, 22 * e.scale, flap); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 3 * e.scale, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'lightning') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
        ctx.strokeStyle = e.col || '#00f0ff'; ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); drawLightningSeg(e.x, e.y, e.ex, e.ey, 80); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); drawLightningSeg(e.x, e.y, e.ex, e.ey, 45); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'rasenshuriken') {
        e.rot += 0.38 * dt;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, alpha * 1.35);
        const rad = 115 * Math.min(1, (e.maxLife - e.life) / 10);
        ctx.fillStyle = 'rgba(224,242,254,0.85)';
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(rad * 0.55, -rad * 0.25, rad, 0); ctx.quadraticCurveTo(rad * 0.45, rad * 0.18, 0, 0); ctx.fill();
        }
        const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, rad * 0.34);
        cg.addColorStop(0, '#fff'); cg.addColorStop(0.5, '#38bdf8'); cg.addColorStop(1, '#ff8c00');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, rad * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (e.life <= 0) entities.splice(i, 1);
    }

    if (entities.length > 0) requestAnimationFrame(tick);
    else { running = false; lastTs = 0; }
  }

  function kickLoop() {
    if (!running && !document.hidden) { running = true; lastTs = 0; requestAnimationFrame(tick); }
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && entities.length > 0) kickLoop();
  });

  // ==================== 7. UNIFIED DISPATCHER + ALIASES ====================
  const DISPATCH = {
    ichigo: castIchigo, bankai: castIchigo, bleach: castIchigo, blast: castIchigo,
    aizen: castAizen, kyoka: castAizen, illusion: castAizen,
    byakuya: castByakuya, senbonzakura: castByakuya, petals: castByakuya,
    hitsugaya: castHitsugaya, toshiro: castHitsugaya, ice: castHitsugaya, hyorinmaru: castHitsugaya,
    kenpachi: castKenpachi, zaraki: castKenpachi,
    yamamoto: castYamamoto, zanka: castYamamoto,
    urahara: castUrahara, kisuke: castUrahara, benihime: castUrahara,
    ulquiorra: castUlquiorra, cero: castUlquiorra,
    naruto: castNaruto, sage: castNaruto, rasen: castNaruto, jutsu: castNaruto,
    sasuke: castSasuke, kirin: castSasuke, indra: castSasuke,
    madara: castMadara, uchiha: castMadara, meteor: castMadara, susanoo: castMadara,
    itachi: castItachi, crow: castItachi, tsukuyomi: castItachi, amaterasu: castItachi,
    kakashi: castKakashi, chidori: castKakashi, raikiri: castKakashi, kamui: castKakashi,
    minato: castMinato, hiraishin: castMinato,
    gaara: castGaara, sand: castGaara,
    guy: castGuy, nightguy: castGuy, gates: castGuy,
    hashirama: castHashirama, mokuton: castHashirama,
    pain: castPain, shinra: castPain,
    samurai: castSamurai, katana: castSamurai, slash: castSamurai,
    kunai: castKunai, cut: castKunai
  };

  window.ANIME_ROSTER = ROSTER;
  window.triggerAnimeVfx = function (name, ox, oy) {
    const low = String(name || 'bankai').toLowerCase();
    for (const k of Object.keys(DISPATCH)) {
      if (low.includes(k)) {
        const meta = ROSTER[k] || ROSTER.ichigo;
        stageWindup(ox || W * 0.5, oy || H * 0.48, meta.color);
        DISPATCH[k](ox, oy);
        kickLoop();
        return k;
      }
    }
    stageWindup(ox || W * 0.5, oy || H * 0.48, '#ff2a3c');
    castIchigo(ox, oy); kickLoop(); return 'ichigo';
  };

  window.spawnClickSparks = function (x, y, color = '#ff4d2a', count = 11) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = 2.2 + Math.random() * 5.2;
      addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? color : '#38bdf8', 2.4, 24, 0.06);
    }
    kickLoop();
  };

  // Smooth Roster Filter Helper
  window.filterRosterBar = function (group, tabBtn, rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll('.vfx-ftab').forEach(b => b.classList.remove('active'));
    if (tabBtn) tabBtn.classList.add('active');
    scope.querySelectorAll('[data-vfx-group]').forEach(btn => {
      btn.classList.toggle('hidden-pill', group !== 'all' && btn.getAttribute('data-vfx-group') !== group);
    });
  };

  // ==================== 8. PAGE INTERACTION, TEXT-SELECTION & NEW-TAB FX ====================
  const TAB_FX_CYCLE = ['kunai', 'minato', 'kakashi', 'samurai', 'byakuya', 'ichigo', 'aizen', 'itachi'];
  let tabCycleIdx = 0;

  window.bindPremiumPageFX = function (mountSelector) {
    // 1. Scroll Reveal for cards & sections
    const targets = document.querySelectorAll('.reveal, .system-card, .panel, .lab-panel');
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.style.opacity = '1';
            en.target.style.transform = 'translate3d(0,0,0) scale(1)';
            en.target.classList.add('visible');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.06 });
      targets.forEach((el, idx) => {
        if (!el.classList.contains('reveal') && !el.classList.contains('panel')) {
          el.style.opacity = '0';
          el.style.transform = 'translate3d(0,20px,0) scale(0.985)';
          el.style.transition = `opacity 0.6s cubic-bezier(0.16,1,0.3,1) ${(idx % 4) * 50}ms, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${(idx % 4) * 50}ms`;
        }
        obs.observe(el);
      });
      setTimeout(() => targets.forEach(el => { el.style.opacity = '1'; el.style.transform = ''; el.classList.add('visible'); }), 850);
    }

    // 2. Click Sparks on controls + Signature VFX on ANY link opening in a new tab (target="_blank")
    document.addEventListener('click', (e) => {
      const newTabLink = e.target.closest('a[target="_blank"]');
      if (newTabLink) {
        const fx = TAB_FX_CYCLE[tabCycleIdx++ % TAB_FX_CYCLE.length];
        window.triggerAnimeVfx(fx, e.clientX, e.clientY);
        return;
      }
      const ctrl = e.target.closest('button, .btn, .btn-pill, .nav-btn, .tab-btn, .vfx-pill, .jutsu-btn, .ai-tab, .ps-chip, .q-chip, .mode-btn, .nav-link, .service-row');
      if (ctrl && e.clientX) {
        window.spawnClickSparks(e.clientX, e.clientY, '#ff4d2a', 12);
        // If switching UI tabs, also cast a quick crisp kunai/lightning spark ring
        if (ctrl.classList.contains('tab-btn') || ctrl.classList.contains('ai-tab') || ctrl.classList.contains('service-row')) {
          addRing(e.clientX, e.clientY, 72, '#00f0ff', 22, 2.5, 4);
          kickLoop();
        }
      }
    });

    // 3. Anime Slash Sparkle when Selecting Text across any Page
    document.addEventListener('mouseup', () => {
      try {
        const sel = window.getSelection();
        const txt = sel ? sel.toString().trim() : '';
        if (txt.length >= 3 && sel.rangeCount > 0) {
          const r = sel.getRangeAt(0).getBoundingClientRect();
          if (r.width > 6 && r.height > 2) {
            entities.push({ kind: 'katanaSlash', x1: r.left, y1: r.bottom - 2, x2: r.right, y2: r.top + 2, delay: 0, col: '#38bdf8', life: 22, maxLife: 22 });
            window.spawnClickSparks(r.right, r.top + r.height / 2, '#ff4d2a', 10);
          }
        }
      } catch (err) {}
    });

    // 4. Mount Full Tabbed Roster on Subpages (#subpage-vfx-mount)
    if (mountSelector) {
      const mount = document.querySelector(mountSelector);
      if (mount) {
        const entries = Object.entries(ROSTER);
        const tabsHtml = `
          <div class="vfx-filter-tabs">
            <button class="vfx-ftab active" onclick="filterRosterBar('all', this, this.closest('#subpage-vfx-mount'))">All (${entries.length})</button>
            <button class="vfx-ftab" onclick="filterRosterBar('bleach', this, this.closest('#subpage-vfx-mount'))">Bleach All (8)</button>
            <button class="vfx-ftab" onclick="filterRosterBar('naruto', this, this.closest('#subpage-vfx-mount'))">Naruto All (10)</button>
            <button class="vfx-ftab" onclick="filterRosterBar('shinobi', this, this.closest('#subpage-vfx-mount'))">Samurai &amp; Kunai (2)</button>
          </div>`;
        const pillsHtml = entries.map(([id, m]) =>
          `<button class="vfx-pill" data-vfx-group="${m.group}" style="--vc:${m.color};--vs:${m.color}66" onclick="triggerAnimeVfx('${id}')">${m.label}</button>`
        ).join('');
        mount.innerHTML = `<div class="vfx-roster-wrap">${tabsHtml}<div class="vfx-dock-row">${pillsHtml}</div></div>`;
      }
    }
  };

  // Optional direct URL query trigger (?fx=...)
  try {
    const qFx = new URLSearchParams(window.location.search).get('fx');
    if (qFx) setTimeout(() => window.triggerAnimeVfx && window.triggerAnimeVfx(qFx), 1350);
  } catch (e) {}
})();
