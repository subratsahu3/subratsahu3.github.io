/**
 * Subrat Sahu (@subratsahu3) — Premium 60fps Anime VFX & Liquid Glass Motion Engine
 * Powers: Bankai Blast, Kyoka Suigetsu (Aizen), Tengai Shinsei (Madara), Tsukuyomi Crows (Itachi),
 * Raikiri (Kakashi), Samurai Iaijutsu, Kunai Barrage, Rasenshuriken, plus click sparks & reveal motion.
 */
(function () {
  if (window.__ANIME_FX_INIT__) return;
  window.__ANIME_FX_INIT__ = true;

  // 1. Inject Core VFX & Animation Styles (Works cleanly across index.html, /systems/, and /shiroe/)
  const style = document.createElement('style');
  style.textContent = `
    #anime-vfx-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 99990;
      pointer-events: none;
    }
    #anime-vfx-flash {
      position: fixed;
      inset: 0;
      z-index: 99989;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.16s ease-out;
    }
    #anime-vfx-banner {
      position: fixed;
      top: 15%;
      left: 50%;
      transform: translate(-50%, -18px) scale(0.92);
      z-index: 99992;
      pointer-events: none;
      padding: 14px 28px;
      border-radius: 999px;
      background: rgba(6, 7, 12, 0.84);
      border: 1px solid rgba(255, 255, 255, 0.24);
      backdrop-filter: blur(22px) saturate(180%);
      -webkit-backdrop-filter: blur(22px) saturate(180%);
      box-shadow: 0 20px 55px rgba(0, 0, 0, 0.85);
      text-align: center;
      opacity: 0;
      transition: opacity 0.14s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
      max-width: min(92vw, 560px);
    }
    #anime-vfx-banner.active {
      opacity: 1;
      transform: translate(-50%, 0) scale(1);
    }
    .avfx-jp {
      font-family: "Noto Sans JP", "Orbitron", sans-serif;
      font-weight: 900;
      font-size: clamp(1rem, 2.5vw, 1.45rem);
      letter-spacing: 0.16em;
      color: #fff;
      text-shadow: 0 0 18px currentColor;
      white-space: nowrap;
    }
    .avfx-sub {
      font-family: "JetBrains Mono", "Fira Code", monospace;
      font-size: 0.72rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #e2e8f0;
      margin-top: 3px;
    }
    @keyframes fxScreenShake {
      0%, 100% { transform: translate(0, 0); }
      15% { transform: translate(-7px, 4px); }
      30% { transform: translate(7px, -5px); }
      45% { transform: translate(-5px, -4px); }
      60% { transform: translate(6px, 5px); }
      75% { transform: translate(-3px, 2px); }
    }
    .fx-shake { animation: fxScreenShake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97); }
    .fx-aizen-warp {
      backdrop-filter: hue-rotate(48deg) contrast(1.22) saturate(1.4);
      -webkit-backdrop-filter: hue-rotate(48deg) contrast(1.22) saturate(1.4);
    }
    .fx-tsukuyomi {
      backdrop-filter: sepia(0.45) hue-rotate(-40deg) contrast(1.32) brightness(0.84);
      -webkit-backdrop-filter: sepia(0.45) hue-rotate(-40deg) contrast(1.32) brightness(0.84);
    }

    /* Shared Premium Interaction Ripple & Output Pulse */
    @keyframes fxOutputPop {
      0% { transform: scale(0.985); box-shadow: 0 0 0 rgba(0, 240, 255, 0); }
      45% { transform: scale(1.005); box-shadow: 0 0 26px rgba(255, 77, 42, 0.32); }
      100% { transform: scale(1); box-shadow: 0 0 0 rgba(0, 240, 255, 0); }
    }
    .fx-pulse { animation: fxOutputPop 0.52s cubic-bezier(0.16, 1, 0.3, 1); }

    /* Floating Mini Anime Launcher (Only auto-shown when page has #subpage-vfx-mount) */
    .vfx-dock-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }
    .vfx-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(255, 255, 255, 0.055);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #e2e8f0;
      font-family: "JetBrains Mono", "Fira Code", monospace;
      font-size: 0.72rem;
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
      backdrop-filter: blur(14px);
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s, box-shadow 0.2s, color 0.2s;
    }
    .vfx-pill:hover {
      transform: translateY(-2px) scale(1.03);
      color: #fff;
      border-color: var(--vc, #ff4d2a);
      box-shadow: 0 0 18px var(--vs, rgba(255, 77, 42, 0.42));
    }
    .vfx-pill:active { transform: scale(0.96); }
  `;
  document.head.appendChild(style);

  // 2. Canvas & DOM Overlays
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
  let W = window.innerWidth, H = window.innerHeight;
  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // 3. Multi-Voice Web Audio Synthesizer for Anime Impact SFX
  let fxAudioCtx = null;
  function getAudio() {
    if (window.sfxEnabled === false) return null;
    try {
      if (!fxAudioCtx) fxAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (fxAudioCtx.state === 'suspended') fxAudioCtx.resume();
      return fxAudioCtx;
    } catch (e) { return null; }
  }
  function synthAnimeSfx(type) {
    const ac = getAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = (freqStart, freqEnd, dur, wave = 'sawtooth', vol = 0.08, delay = 0) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freqStart, now + delay);
      o.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(now + delay); o.stop(now + delay + dur);
    };
    if (type === 'bankai' || type === 'madara') {
      osc(140, 36, 0.55, 'sawtooth', 0.11, 0);
      osc(520, 95, 0.28, 'triangle', 0.08, 0.04);
    } else if (type === 'aizen' || type === 'itachi') {
      osc(880, 310, 0.45, 'sine', 0.06, 0);
      osc(1320, 620, 0.35, 'triangle', 0.04, 0.07);
    } else if (type === 'kakashi') {
      osc(1800, 240, 0.18, 'square', 0.06, 0);
      osc(2200, 380, 0.16, 'sawtooth', 0.05, 0.08);
      osc(1500, 190, 0.22, 'square', 0.05, 0.16);
    } else if (type === 'samurai' || type === 'kunai') {
      osc(1450, 280, 0.14, 'triangle', 0.07, 0);
      osc(1750, 340, 0.12, 'triangle', 0.06, 0.11);
      osc(2050, 420, 0.13, 'sine', 0.05, 0.21);
    } else {
      osc(320, 820, 0.32, 'sine', 0.07, 0);
      osc(640, 120, 0.28, 'triangle', 0.06, 0.22);
    }
  }

  // 4. Particle & Entity Engine
  const entities = [];
  let running = false;
  let bannerTimer = null;

  function showBanner(jp, sub, color) {
    ensureOverlays();
    const jpEl = document.getElementById('avfx-jp');
    const subEl = document.getElementById('avfx-sub');
    if (jpEl) { jpEl.textContent = jp; jpEl.style.color = color; }
    if (subEl) subEl.textContent = sub;
    banner.style.borderColor = color;
    banner.style.boxShadow = `0 18px 50px rgba(0,0,0,0.85), 0 0 36px ${color}44`;
    banner.classList.add('active');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => banner.classList.remove('active'), 1900);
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
    setTimeout(() => document.body.classList.remove('fx-shake'), 460);
  }

  function addSpark(x, y, vx, vy, color, size = 3, life = 38, gravity = 0.06) {
    entities.push({ kind: 'spark', x, y, vx, vy, color, size, life, maxLife: life, gravity });
  }

  function addRing(x, y, maxR, color, life = 34, lineWidth = 4) {
    entities.push({ kind: 'ring', x, y, r: 10, maxR, color, life, maxLife: life, lineWidth });
  }

  // --- SIGNATURE ANIME TECHNIQUES ---
  function spawnBankai() {
    showBanner('卍解 · 天鎖斬月', 'BANKAI // GETSUGA TENSHO BLAST', '#ff2a3c');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(255,32,56,0.45), rgba(0,0,0,0.65))', 220);
    shakeScreen();
    synthAnimeSfx('bankai');

    // Massive Sweeping Getsuga Tensho Crescent Wave
    entities.push({ kind: 'getsuga', x: -120, y: H * 0.72, vx: W / 24, vy: -H / 38, angle: -0.45, life: 42, maxLife: 42 });
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.75, '#ff2a3c', 42, 7);
    addRing(W * 0.5, H * 0.5, Math.max(W, H) * 0.55, '#111111', 38, 14);

    // Rising Black & Crimson Reiatsu Pillars
    for (let i = 0; i < 60; i++) {
      addSpark(
        W * 0.15 + Math.random() * W * 0.7,
        H + 10,
        (Math.random() - 0.5) * 3,
        -9 - Math.random() * 14,
        i % 3 === 0 ? '#111118' : i % 3 === 1 ? '#ff1f3a' : '#ff6b4a',
        3 + Math.random() * 5,
        48 + Math.random() * 22,
        -0.12
      );
    }
  }

  function spawnAizen() {
    showBanner('砕けろ · 鏡花水月', 'AIZEN SOSUKE // KYOKA SUIGETSU ILLUSION', '#c084fc');
    screenFlash('radial-gradient(circle at 50% 50%, rgba(168,85,247,0.22), rgba(15,23,42,0.38))', 820);
    synthAnimeSfx('aizen');

    flash.classList.add('fx-aizen-warp');
    setTimeout(() => flash.classList.remove('fx-aizen-warp'), 820);

    // Mirror Shatter Glass Polygons
    for (let i = 0; i < 34; i++) {
      const cx = Math.random() * W, cy = Math.random() * H;
      const s = 18 + Math.random() * 44;
      entities.push({
        kind: 'shard',
        x: cx, y: cy,
        vx: (cx - W / 2) * 0.025 + (Math.random() - 0.5) * 4,
        vy: (cy - H / 2) * 0.025 + Math.random() * 4 + 2,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 0.18,
        size: s,
        color: i % 2 === 0 ? '#e9d5ff' : '#a855f7',
        life: 62, maxLife: 62
      });
    }
    // Hell Butterflies (Jigokucho) swarming
    for (let i = 0; i < 24; i++) {
      entities.push({
        kind: 'butterfly',
        x: Math.random() * W,
        y: H * (0.2 + Math.random() * 0.7),
        vx: (Math.random() - 0.5) * 4.5,
        vy: -1.8 - Math.random() * 3,
        phase: Math.random() * 6.28,
        size: 7 + Math.random() * 7,
        color: i % 3 === 0 ? '#38bdf8' : '#c084fc',
        life: 95, maxLife: 95
      });
    }
  }

  function spawnSamurai() {
    showBanner('一閃 · 侍斬撃', 'CYBER SAMURAI // TRIPLE IAIJUTSU SLASH', '#38bdf8');
    screenFlash('rgba(255,255,255,0.22)', 110);
    shakeScreen();
    synthAnimeSfx('samurai');

    // Dashing Samurai Silhouette
    entities.push({ kind: 'samuraiRunner', x: -90, y: H * 0.56, vx: W / 22 + 12, life: 42, maxLife: 42 });

    // Triple Crossing Luminous Katana Slash Arcs
    const slashes = [
      { x1: W * 0.12, y1: H * 0.72, x2: W * 0.88, y2: H * 0.24, delay: 4, col: '#ffffff' },
      { x1: W * 0.18, y1: H * 0.22, x2: W * 0.85, y2: H * 0.76, delay: 11, col: '#38bdf8' },
      { x1: W * 0.06, y1: H * 0.48, x2: W * 0.94, y2: H * 0.50, delay: 18, col: '#ff4d2a' }
    ];
    for (const s of slashes) {
      entities.push({ kind: 'katanaSlash', ...s, life: 44, maxLife: 44 });
    }
    // Blossom petals + blade sparks
    for (let i = 0; i < 42; i++) {
      addSpark(
        Math.random() * W,
        H * (0.25 + Math.random() * 0.5),
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 6,
        i % 2 === 0 ? '#f43f5e' : '#38bdf8',
        4 + Math.random() * 3,
        55, 0.05
      );
    }
  }

  function spawnKunai(ox, oy) {
    showBanner('苦無・瞬身', 'SHINOBI KUNAI BARRAGE // CUT MATRIX', '#facc15');
    synthAnimeSfx('kunai');
    const tx = ox || W * 0.5, ty = oy || H * 0.5;
    for (let i = 0; i < 10; i++) {
      const fromLeft = i % 2 === 0;
      const sx = fromLeft ? -40 : W + 40;
      const sy = H * (0.1 + Math.random() * 0.8);
      const aimX = tx + (Math.random() - 0.5) * 260;
      const aimY = ty + (Math.random() - 0.5) * 180;
      const ang = Math.atan2(aimY - sy, aimX - sx);
      const spd = 28 + Math.random() * 14;
      entities.push({
        kind: 'kunai',
        x: sx, y: sy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        angle: ang,
        tag: i % 3 === 0,
        life: 46, maxLife: 46
      });
    }
  }

  function spawnMadara() {
    showBanner('天碍震星 · 須佐能乎', 'MADARA UCHIHA // TENGAI SHINSEI METEOR', '#3b82f6');
    screenFlash('radial-gradient(circle at 60% 35%, rgba(59,130,246,0.35), rgba(220,38,38,0.28))', 260);
    shakeScreen();
    synthAnimeSfx('madara');

    // Dual Giant Rinnegan + Eternal Mangekyo Seal in background
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.42, maxR: Math.min(W, H) * 0.34, color: '#a855f7', mode: 'rinnegan', life: 78, maxLife: 78 });
    // Susanoo Ribs/Blades
    entities.push({ kind: 'katanaSlash', x1: W * 0.14, y1: H * 0.85, x2: W * 0.78, y2: H * 0.15, delay: 4, col: '#60a5fa', life: 52, maxLife: 52 });
    entities.push({ kind: 'katanaSlash', x1: W * 0.86, y1: H * 0.85, x2: W * 0.22, y2: H * 0.15, delay: 9, col: '#38bdf8', life: 52, maxLife: 52 });
    // Falling Meteor
    entities.push({ kind: 'meteor', x: W * 0.78, y: -120, tx: W * 0.44, ty: H * 0.62, r: 58, life: 56, maxLife: 56 });
  }

  function spawnItachi() {
    showBanner('月読 · 烏分身', 'ITACHI UCHIHA // TSUKUYOMI & CROWS', '#ef4444');
    screenFlash('radial-gradient(circle at 50% 40%, rgba(220,38,38,0.28), rgba(0,0,0,0.48))', 860);
    synthAnimeSfx('itachi');

    flash.classList.add('fx-tsukuyomi');
    setTimeout(() => flash.classList.remove('fx-tsukuyomi'), 860);

    // Blood Moon Mangekyo Sharingan
    entities.push({ kind: 'eyeSeal', x: W * 0.5, y: H * 0.38, maxR: Math.min(W, H) * 0.3, color: '#dc2626', mode: 'sharingan', life: 82, maxLife: 82 });

    // Swarm of 28 Black Tsukuyomi Crows dispersing outward
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 8;
      entities.push({
        kind: 'crow',
        x: W * 0.5 + (Math.random() - 0.5) * 90,
        y: H * 0.45 + (Math.random() - 0.5) * 90,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        wing: Math.random() * 6.28,
        scale: 0.7 + Math.random() * 0.7,
        life: 84, maxLife: 84
      });
    }
    // Amaterasu dark flames
    for (let i = 0; i < 36; i++) {
      addSpark(Math.random() * W, H * 0.92, (Math.random() - 0.5) * 2, -4 - Math.random() * 7, i % 2 === 0 ? '#050508' : '#ef4444', 5 + Math.random() * 5, 55, -0.05);
    }
  }

  function spawnKakashi(ox, oy) {
    showBanner('雷切 · 千鳥', 'KAKASHI HATAKE // RAIKIRI LIGHTNING BLADE', '#00f0ff');
    screenFlash('rgba(0, 240, 255, 0.34)', 140);
    shakeScreen();
    synthAnimeSfx('kakashi');

    const cx = ox || W * 0.5, cy = oy || H * 0.5;
    addRing(cx, cy, Math.max(W, H) * 0.45, '#00f0ff', 28, 5);
    for (let b = 0; b < 11; b++) {
      const ang = (b / 11) * Math.PI * 2 + Math.random() * 0.3;
      const len = 260 + Math.random() * Math.max(W, H) * 0.35;
      entities.push({ kind: 'lightning', x: cx, y: cy, ex: cx + Math.cos(ang) * len, ey: cy + Math.sin(ang) * len, life: 24 + Math.floor(Math.random() * 12), maxLife: 36 });
    }
    for (let i = 0; i < 45; i++) {
      const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 13;
      addSpark(cx, cy, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? '#ffffff' : '#00f0ff', 2.5 + Math.random() * 2.5, 34, 0.14);
    }
  }

  function spawnNaruto(ox, oy) {
    showBanner('風遁 · 螺旋手裏剣', 'NARUTO SAGE // RASENSHURIKEN BLAST', '#ff8c00');
    screenFlash('rgba(255, 140, 0, 0.25)', 180);
    shakeScreen();
    synthAnimeSfx('naruto');

    const cx = ox || W * 0.5, cy = oy || H * 0.48;
    entities.push({ kind: 'rasenshuriken', x: cx, y: cy, rot: 0, life: 54, maxLife: 54 });
    addRing(cx, cy, Math.max(W, H) * 0.55, '#ff8c00', 44, 6);
    addRing(cx, cy, Math.max(W, H) * 0.38, '#38bdf8', 38, 4);
    for (let i = 0; i < 48; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 12;
      addSpark(cx, cy, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? '#ff8c00' : '#38bdf8', 3 + Math.random() * 3, 46, 0.04);
    }
  }

  // 5. Render Frame Loop
  function drawLightningSeg(x1, y1, x2, y2, disp) {
    if (disp < 6) { ctx.lineTo(x2, y2); return; }
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * disp;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * disp;
    drawLightningSeg(x1, y1, mx, my, disp / 2);
    drawLightningSeg(mx, my, x2, y2, disp / 2);
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = entities.length - 1; i >= 0; i--) {
      const e = entities[i];
      e.life--;
      const alpha = Math.max(0, e.life / e.maxLife);

      if (e.kind === 'spark') {
        e.x += e.vx; e.y += e.vy; e.vy += e.gravity;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = e.color;
        ctx.shadowColor = e.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.size * (0.4 + alpha * 0.6), 0, Math.PI * 2); ctx.fill();
      } else if (e.kind === 'ring') {
        const prog = 1 - alpha;
        e.r = e.maxR * Math.pow(prog, 0.55);
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = e.lineWidth * alpha;
        ctx.shadowColor = e.color; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.stroke();
      } else if (e.kind === 'getsuga') {
        e.x += e.vx; e.y += e.vy;
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.angle);
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        // Outer Crimson Glow + Core Pitch Black Crescent
        ctx.shadowColor = '#ff1f3a'; ctx.shadowBlur = 35;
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
        if (Math.random() < 0.7) addSpark(e.x, e.y, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, '#ff2a3c', 4, 24, 0.05);
      } else if (e.kind === 'shard') {
        e.x += e.vx; e.y += e.vy; e.rot += e.vrot;
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = e.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -e.size * 0.6);
        ctx.lineTo(e.size * 0.5, e.size * 0.4);
        ctx.lineTo(-e.size * 0.4, e.size * 0.5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'butterfly') {
        e.x += e.vx + Math.sin(e.phase * 2) * 1.4;
        e.y += e.vy;
        e.phase += 0.32;
        const wingSpan = Math.abs(Math.cos(e.phase)) * e.size;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = e.color;
        ctx.shadowColor = e.color; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.ellipse(-wingSpan * 0.55, 0, wingSpan * 0.6, e.size * 0.9, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(wingSpan * 0.55, 0, wingSpan * 0.6, e.size * 0.9, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'samuraiRunner') {
        e.x += e.vx;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 20;
        // Stylized Anime Samurai Silhouette + Haori + Katana
        ctx.beginPath();
        ctx.arc(0, -48, 12, 0, Math.PI * 2); // head/kabuto
        ctx.moveTo(-18, -56); ctx.lineTo(0, -44); ctx.lineTo(18, -56); // kabuto horns
        ctx.moveTo(-10, -34); ctx.lineTo(-55, 22); ctx.lineTo(12, 14); ctx.lineTo(20, -28); ctx.closePath(); // flowing cloak
        ctx.fill(); ctx.stroke();
        // Drawn Katana trail
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(95, -52); ctx.stroke();
        ctx.restore();
        addSpark(e.x - 15, e.y, -4, (Math.random() - 0.5) * 4, '#38bdf8', 2.5, 18, 0.02);
      } else if (e.kind === 'katanaSlash') {
        if (e.delay > 0) { e.delay--; e.life++; continue; }
        const prog = Math.min(1, (e.maxLife - e.life) / 8);
        const cx2 = e.x1 + (e.x2 - e.x1) * prog;
        const cy2 = e.y1 + (e.y2 - e.y1) * prog;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = e.col;
        ctx.shadowColor = e.col; ctx.shadowBlur = 24;
        ctx.lineWidth = 6 * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(cx2, cy2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * alpha;
        ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(cx2, cy2); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'kunai') {
        e.x += e.vx; e.y += e.vy;
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.angle);
        ctx.globalAlpha = alpha;
        // Cut line streak
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-85, 0); ctx.lineTo(0, 0); ctx.stroke();
        // Kunai Triangle Blade + Grip + Ring
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(4, -7); ctx.lineTo(-2, 0); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#334155'; ctx.fillRect(-16, -2.5, 15, 5);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(-20, 0, 4.5, 0, Math.PI * 2); ctx.stroke();
        if (e.tag) {
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-14, 3, 14, 7);
        }
        ctx.restore();
      } else if (e.kind === 'eyeSeal') {
        const scale = Math.min(1, (e.maxLife - e.life) / 14);
        const r = e.maxR * scale;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = e.color;
        ctx.shadowColor = e.color; ctx.shadowBlur = 26;
        if (e.mode === 'rinnegan') {
          for (let k = 1; k <= 4; k++) {
            ctx.lineWidth = k === 4 ? 3 : 1.5;
            ctx.beginPath(); ctx.arc(0, 0, r * (k * 0.24), 0, Math.PI * 2); ctx.stroke();
          }
        } else {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Spinning 3-Tomoe / Mangekyo curves
          ctx.rotate((e.maxLife - e.life) * 0.08);
          for (let t = 0; t < 3; t++) {
            ctx.save(); ctx.rotate((t * Math.PI * 2) / 3);
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.arc(r * 0.45, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      } else if (e.kind === 'meteor') {
        const prog = 1 - alpha;
        const cx = e.x + (e.tx - e.x) * prog;
        const cy = e.y + (e.ty - e.y) * prog;
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 1.4);
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, e.r * 1.6);
        grad.addColorStop(0, '#fff7ed');
        grad.addColorStop(0.35, '#fb923c');
        grad.addColorStop(0.7, '#dc2626');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy, e.r * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e1b2e';
        ctx.beginPath(); ctx.arc(cx, cy, e.r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        addSpark(cx + (Math.random() - 0.5) * 40, cy + (Math.random() - 0.5) * 40, 2, -3, '#fb923c', 5, 22, 0.04);
        if (e.life === 1) {
          addRing(e.tx, e.ty, Math.max(W, H) * 0.5, '#fb923c', 36, 8);
          shakeScreen();
        }
      } else if (e.kind === 'crow') {
        e.x += e.vx; e.y += e.vy; e.wing += 0.35;
        const flap = Math.sin(e.wing) * 14 * e.scale;
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.globalAlpha = Math.min(1, alpha * 1.3);
        ctx.strokeStyle = '#09090b'; ctx.fillStyle = '#dc2626';
        ctx.shadowColor = '#dc2626'; ctx.shadowBlur = 10;
        ctx.lineWidth = 4.2 * e.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22 * e.scale, flap);
        ctx.quadraticCurveTo(-8 * e.scale, -10 * e.scale, 0, 0);
        ctx.quadraticCurveTo(8 * e.scale, -10 * e.scale, 22 * e.scale, flap);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 3 * e.scale, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'lightning') {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 22;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); drawLightningSeg(e.x, e.y, e.ex, e.ey, 85); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); drawLightningSeg(e.x, e.y, e.ex, e.ey, 50); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'rasenshuriken') {
        e.rot += 0.38;
        ctx.save();
        ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.globalAlpha = Math.min(1, alpha * 1.35);
        const rad = 115 * Math.min(1, (e.maxLife - e.life) / 10);
        // 4 Wind Shuriken Blades
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 28;
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(rad * 0.55, -rad * 0.25, rad, 0);
          ctx.quadraticCurveTo(rad * 0.45, rad * 0.18, 0, 0);
          ctx.fill();
        }
        // Spinning Rasengan Core
        const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, rad * 0.34);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.5, '#38bdf8');
        cg.addColorStop(1, '#ff8c00');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (e.life <= 0) entities.splice(i, 1);
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (entities.length > 0) requestAnimationFrame(tick);
    else running = false;
  }

  function kickLoop() {
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  window.triggerAnimeVfx = function (name, ox, oy) {
    const key = String(name || '').toLowerCase();
    if (key.includes('bankai') || key.includes('bleach') || key.includes('blast') || key.includes('ichigo')) spawnBankai();
    else if (key.includes('aizen') || key.includes('kyoka') || key.includes('illusion')) spawnAizen();
    else if (key.includes('samurai') || key.includes('katana') || key.includes('slash')) spawnSamurai();
    else if (key.includes('kunai') || key.includes('cut')) spawnKunai(ox, oy);
    else if (key.includes('madara') || key.includes('uchiha') || key.includes('meteor') || key.includes('susanoo')) spawnMadara();
    else if (key.includes('itachi') || key.includes('crow') || key.includes('tsukuyomi') || key.includes('amaterasu')) spawnItachi();
    else if (key.includes('kakashi') || key.includes('chidori') || key.includes('raikiri') || key.includes('lightning')) spawnKakashi(ox, oy);
    else if (key.includes('naruto') || key.includes('jutsu') || key.includes('rasen') || key.includes('sage')) spawnNaruto(ox, oy);
    else spawnBankai();
    kickLoop();
  };

  window.spawnClickSparks = function (x, y, color = '#ff4d2a') {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, s = 2.5 + Math.random() * 5.5;
      addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 2 === 0 ? color : '#38bdf8', 2.4, 24, 0.08);
    }
    kickLoop();
  };

  // 6. Universal Premium Micro-Animations + Subpage Dock Helper
  window.bindPremiumPageFX = function (mountSelector) {
    // Scroll Reveal any .reveal, .system-card, .panel, .repo-item
    const targets = document.querySelectorAll('.reveal, .system-card, .panel, .lab-panel');
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.style.opacity = '1';
            en.target.style.transform = 'translateY(0) scale(1)';
            en.target.classList.add('visible');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.06 });
      targets.forEach((el, idx) => {
        if (!el.classList.contains('reveal') && !el.classList.contains('panel')) {
          el.style.opacity = '0';
          el.style.transform = 'translateY(22px) scale(0.985)';
          el.style.transition = `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${(idx % 4) * 55}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${(idx % 4) * 55}ms`;
        }
        obs.observe(el);
      });
      setTimeout(() => targets.forEach(el => {
        el.style.opacity = '1'; el.style.transform = ''; el.classList.add('visible');
      }), 800);
    }

    // Global Subtle Click Sparkle on Buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, .btn, .btn-pill, .nav-btn, .tab-btn, .vfx-pill, .jutsu-btn, .ai-tab, .ps-chip, .q-chip, .mode-btn, .nav-link, .service-row');
      if (btn && e.clientX) {
        window.spawnClickSparks(e.clientX, e.clientY, '#ff4d2a');
      }
    });

    if (mountSelector) {
      const mount = document.querySelector(mountSelector);
      if (mount) {
        mount.innerHTML = `
          <div class="vfx-dock-row">
            <button class="vfx-pill" style="--vc:#ff2a3c;--vs:rgba(255,42,60,0.45)" onclick="triggerAnimeVfx('bankai')">⚔️ Bankai Blast</button>
            <button class="vfx-pill" style="--vc:#c084fc;--vs:rgba(192,132,252,0.45)" onclick="triggerAnimeVfx('aizen')">🌀 Aizen Illusion</button>
            <button class="vfx-pill" style="--vc:#3b82f6;--vs:rgba(59,130,246,0.45)" onclick="triggerAnimeVfx('madara')">☄️ Madara Meteor</button>
            <button class="vfx-pill" style="--vc:#ef4444;--vs:rgba(239,68,68,0.45)" onclick="triggerAnimeVfx('itachi')">🐦‍⬛ Itachi Crows</button>
            <button class="vfx-pill" style="--vc:#00f0ff;--vs:rgba(0,240,255,0.45)" onclick="triggerAnimeVfx('kakashi')">⚡ Kakashi Raikiri</button>
            <button class="vfx-pill" style="--vc:#38bdf8;--vs:rgba(56,189,248,0.45)" onclick="triggerAnimeVfx('samurai')">🗡️ Samurai Slash</button>
            <button class="vfx-pill" style="--vc:#facc15;--vs:rgba(250,204,21,0.45)" onclick="triggerAnimeVfx('kunai')">🔱 Kunai Cut</button>
            <button class="vfx-pill" style="--vc:#ff8c00;--vs:rgba(255,140,0,0.45)" onclick="triggerAnimeVfx('naruto')">🌪️ Sage Jutsu</button>
          </div>
        `;
      }
    }
  };

  // Optional direct query trigger (e.g. ?fx=bankai or ?fx=madara)
  try {
    const qFx = new URLSearchParams(window.location.search).get('fx');
    if (qFx) setTimeout(() => window.triggerAnimeVfx && window.triggerAnimeVfx(qFx), 1350);
  } catch (e) {}
})();
