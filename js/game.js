/* ============================================================
   PASSING SUMMER — game.js  (engine)
   ============================================================ */
(function () {
  let VW = 384, VH = 216;
  const TS = 16;
  const ART = window.ART, MAPS = window.MAPS;
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const el = {
    frame: document.getElementById('frame'),
    dialogue: document.getElementById('dialogue'),
    dname: document.getElementById('dname'),
    dtext: document.getElementById('dtext'),
    dhint: document.getElementById('dhint'),
    phone: document.getElementById('phone'),
    phoneBody: document.getElementById('phoneBody'),
    phoneTitle: document.getElementById('phoneTitle'),
    phoneHint: document.getElementById('phoneHint'),
    card: document.getElementById('card'),
    cardBig: document.getElementById('cardBig'),
    cardSmall: document.getElementById('cardSmall'),
    hud: document.getElementById('hud'),
    objtext: document.getElementById('objtext'),
    prompt: document.getElementById('prompt'),
    promptText: document.getElementById('promptText'),
    title: document.getElementById('title'),
    startBtn: document.getElementById('startBtn'),
    credits: document.getElementById('credits'),
    flash: document.getElementById('flash')
  };

  function resize() {
    const r = el.frame.getBoundingClientRect();
    const cssW = Math.max(160, Math.round(r.width));
    const cssH = Math.max(160, Math.round(r.height));
    let scale = Math.round(cssW / 384);
    if (!scale || scale < 2) scale = 2;
    if (scale > 4) scale = 4;
    let w = Math.round(cssW / scale);
    let h = Math.round(cssH / scale);
    // stop the view from becoming a tall sliver on portrait screens
    const maxH = Math.round(w * 1.72);
    if (h > maxH) h = maxH;
    w = Math.max(150, Math.min(560, w));
    h = Math.max(120, Math.min(430, h));
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w; cvs.height = h;
      ctx.imageSmoothingEnabled = false;
    }
    VW = w; VH = h;
    const cssCanvasH = Math.min(cssH, Math.round(h * (cssW / w)));
    cvs.style.width = '100%';
    cvs.style.height = cssCanvasH + 'px';
    const s = cssW / VW;
    document.documentElement.style.setProperty('--s', s.toFixed(3));
    document.documentElement.style.setProperty('--ui-space', Math.max(0, cssH - cssCanvasH).toFixed(0) + 'px');
    document.documentElement.style.setProperty('--game-h', cssCanvasH + 'px');
    document.body.classList.toggle('landscape', cssW > cssH);
    document.body.classList.toggle('portrait', cssW <= cssH);
    if (G.map) { centerCam(); makeWeather(); }
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));

  /* ============================================================
     AUDIO — tiny procedural sound
     ============================================================ */
  const A = { ctx: null, muted: false, amb: null, music: null };
  function actx() {
    if (!A.ctx) {
      try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { }
    }
    return A.ctx;
  }
  function tone(freq, dur, type, gain, detune) {
    const ac = actx(); if (!ac || A.muted) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    g.gain.value = 0;
    const t = ac.currentTime;
    g.gain.linearRampToValueAtTime(gain || .04, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + .02);
  }
  function noiseBurst(dur, gain, freq) {
    const ac = actx(); if (!ac || A.muted) return;
    const n = ac.sampleRate * dur;
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = .8;
    const g = ac.createGain(); g.gain.value = gain || .05;
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start();
  }
  const SFX = {
    tick: () => tone(760, .05, 'square', .012),
    step: () => noiseBurst(.07, .022, 380),
    ball: () => tone(140, .12, 'sine', .05),
    swish: () => noiseBurst(.24, .05, 2400),
    rim: () => tone(320, .12, 'triangle', .04),
    vibrate: () => { tone(120, .09, 'sine', .05); setTimeout(() => tone(120, .09, 'sine', .05), 110); },
    shutter: () => { noiseBurst(.09, .08, 3000); setTimeout(() => noiseBurst(.06, .05, 1500), 70); },
    door: () => { tone(220, .18, 'sine', .03); noiseBurst(.12, .03, 500); },
    paper: () => noiseBurst(.18, .03, 1600),
    water: () => noiseBurst(.5, .035, 700),
    cricket: () => tone(2400 + Math.random() * 500, .05, 'sine', .008),
    bird: () => {
      const f = 1500 + Math.random() * 900;
      tone(f, .07, 'sine', .014);
      setTimeout(() => tone(f * 1.22, .09, 'sine', .011), 90);
    }
  };

  /* ambient + music scheduler */
  let ambTimer = 0, musicTimer = 0, musicStep = 0;
  const PENTA = [0, 3, 5, 7, 10];
  function ambientTick(dt) {
    if (A.muted) return;
    ambTimer -= dt;
    if (ambTimer <= 0) {
      ambTimer = 4 + Math.random() * 7;
      const mode = G.mapId === 'lake' ? 'water' : (G.tintName === 'night' ? 'night' : 'day');
      if (mode === 'night') SFX.cricket();
      else if (mode === 'water') { if (Math.random() < .5) SFX.water(); else SFX.bird(); }
      else SFX.bird();
    }
    musicTimer -= dt;
    if (musicTimer <= 0) {
      musicTimer = 2.1 + Math.random() * 1.8;
      const root = 220;
      const n = PENTA[musicStep % PENTA.length];
      const oct = musicStep % 8 < 4 ? 1 : 2;
      tone(root * Math.pow(2, (n + 12 * oct) / 12), 2.6, 'sine', .012);
      if (musicStep % 4 === 0) tone(root * Math.pow(2, n / 12) * .5, 3.4, 'triangle', .008);
      musicStep++;
    }
  }

  /* ============================================================
     STATE
     ============================================================ */
  const G = {
    mode: 'title',
    t: 0,
    mapId: null, map: null, baked: null,
    props: [], solids: [], npcs: [], spots: [], exits: [],
    player: { x: 0, y: 0, dir: 'down', walk: 0, moving: false, key: 'noah', lastStep: 0 },
    touch: { active: false, x: 0, y: 0, mag: 0 },
    isTouch: false,
    cam: { x: 0, y: 0 },
    follow: null,
    tintName: 'day', tint: null,
    flags: {},
    script: null,
    fade: 0, fadeTo: 0, fadeSpeed: 3,
    target: null,
    sparkles: [],
    particles: [],
    rain: [],
    sceneId: null,
    minigame: null,
    cinematic: null,
    promptShown: false
  };

  /* ============================================================
     MAP LOADING
     ============================================================ */
  function loadMap(id, tx, ty, opts) {
    opts = opts || {};
    const m = MAPS[id];
    if (!m) { console.warn('missing map', id); return; }
    G.mapId = id; G.map = m;
    G.baked = ART.bakeMap(m);
    G.props = []; G.solids = []; G.npcs = []; G.spots = []; G.exits = [];
    G.follow = null; G.target = null;
    const decor = opts.decor || m.decor || [];
    decor.forEach(d => {
      const p = ART.makeProp(d[0], d[1], d[2]);
      if (!p) return;
      G.props.push(p);
      if (p.solid) G.solids.push(p.solid);
    });
    G.player.x = (tx * TS) + TS / 2;
    G.player.y = (ty * TS) + TS - 2;
    G.player.dir = 'down';
    G.tintName = opts.tint || m.tint || 'day';
    setTint(G.tintName);
    // water sparkles
    G.sparkles = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.tiles[y][x] === '~' && Math.random() < .35) {
        G.sparkles.push({ x: x * TS + Math.random() * 12, y: y * TS + Math.random() * 12, p: Math.random() * 6.28 });
      }
    }
    centerCam();
  }

  function setTint(name) {
    G.tintName = name || 'day';
    G.tint = ART.TINTS[G.tintName] || ART.TINTS.day;
    makeWeather();
  }
  function makeWeather() {
    G.particles = [];
    G.rain = [];
    if (G.tintName === 'rain') {
      for (let i = 0; i < 90; i++) G.rain.push({ x: Math.random() * VW, y: Math.random() * VH, s: 240 + Math.random() * 130, l: 5 + Math.random() * 5 });
    }
    const count = G.tintName === 'night' ? 0 : 26;
    for (let i = 0; i < count; i++) {
      G.particles.push({ x: Math.random() * VW, y: Math.random() * VH, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 4 - 2, p: Math.random() * 6.28, r: .6 + Math.random() * 1.1 });
    }
  }

  /* ============================================================
     COLLISION
     ============================================================ */
  function tileAt(px, py) {
    const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
    if (!G.map || tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return 'x';
    return G.map.tiles[ty][tx];
  }
  function boosted(x, y) {
    const hw = 5, hh = 4;
    const pts = [[x - hw, y - 8], [x + hw, y - 8], [x - hw, y], [x + hw, y]];
    for (let i = 0; i < pts.length; i++) {
      if (ART.SOLID.has(tileAt(pts[i][0], pts[i][1]))) return true;
    }
    for (let i = 0; i < G.solids.length; i++) {
      const s = G.solids[i];
      if (x + hw > s.x && x - hw < s.x + s.w && y > s.y && y - 8 < s.y + s.h) return true;
    }
    return false;
  }
  function blocked(x, y) { return boosted(x, y); }

  /* ============================================================
     CAMERA
     ============================================================ */
  function centerCam() {
    const mw = G.map.w * TS, mh = G.map.h * TS;
    G.cam.x = mw <= VW ? (mw - VW) / 2 : Math.max(0, Math.min(mw - VW, G.player.x - VW / 2));
    G.cam.y = mh <= VH ? (mh - VH) / 2 : Math.max(0, Math.min(mh - VH, G.player.y - VH / 2));
  }
  function updateCam() {
    const mw = G.map.w * TS, mh = G.map.h * TS;
    const tx = mw <= VW ? (mw - VW) / 2 : Math.max(0, Math.min(mw - VW, G.player.x - VW / 2));
    const ty = mh <= VH ? (mh - VH) / 2 : Math.max(0, Math.min(mh - VH, G.player.y - VH / 2 + 8));
    G.cam.x += (tx - G.cam.x) * .14;
    G.cam.y += (ty - G.cam.y) * .14;
  }

  /* ============================================================
     INPUT
     ============================================================ */
  const keys = {};
  const PREVENT = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '];
  window.addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
    if (PREVENT.includes(k)) e.preventDefault();
    if (!keys[k]) onPress(k);
    keys[k] = true;
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  function pressAction() { onPress(' '); }

  /* ============================================================
     TOUCH CONTROLS + FULLSCREEN
     ============================================================ */
  function initUI() {
    const stick = document.getElementById('stick');
    const knob = document.getElementById('knob');
    const btnA = document.getElementById('btnA');
    const fsBtn = document.getElementById('fsBtn');
    // Only treat the device as touch-first when it has no fine pointer (mouse/trackpad),
    // so laptops with a touchscreen still play keyboard-first.
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const isTouch = coarse || (('ontouchstart' in window) && !fine);
    G.isTouch = isTouch;
    if (isTouch) document.body.classList.add('touch');
    window.addEventListener('touchstart', () => {
      if (!G.isTouch) { G.isTouch = true; document.body.classList.add('touch'); resize(); }
    }, { once: true, passive: true });

    if (stick && knob) {
      let pid = null;
      const reset = () => {
        pid = null;
        G.touch.active = false; G.touch.x = 0; G.touch.y = 0; G.touch.mag = 0;
        knob.style.transform = 'translate(0px, 0px)';
      };
      const move = e => {
        const r = stick.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        const d = Math.hypot(dx, dy);
        const max = r.width * .34;
        const clamped = Math.min(d, max);
        const ux = d > .001 ? dx / d : 0, uy = d > .001 ? dy / d : 0;
        knob.style.transform = 'translate(' + (ux * clamped).toFixed(1) + 'px,' + (uy * clamped).toFixed(1) + 'px)';
        const mag = Math.min(1, d / max);
        if (mag > .12) {
          G.touch.active = true; G.touch.mag = mag;
          G.touch.x = ux * mag; G.touch.y = uy * mag;
        } else {
          G.touch.active = false; G.touch.x = 0; G.touch.y = 0; G.touch.mag = 0;
        }
      };
      stick.addEventListener('pointerdown', e => {
        e.preventDefault();
        pid = e.pointerId;
        try { stick.setPointerCapture(pid); } catch (err) { }
        move(e);
      });
      stick.addEventListener('pointermove', e => {
        if (pid === null || e.pointerId !== pid) return;
        e.preventDefault();
        move(e);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev =>
        stick.addEventListener(ev, e => { if (pid === null || e.pointerId === pid) reset(); }));
    }

    if (btnA) {
      btnA.addEventListener('pointerdown', e => { e.preventDefault(); pressAction(); });
      btnA.addEventListener('contextmenu', e => e.preventDefault());
    }

    if (fsBtn) {
      if (!document.documentElement.requestFullscreen) fsBtn.style.display = 'none';
      else fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          const p = document.documentElement.requestFullscreen();
          if (p && p.catch) p.catch(() => { });
        } else {
          const p = document.exitFullscreen();
          if (p && p.catch) p.catch(() => { });
        }
      });
    }
    document.addEventListener('fullscreenchange', () => setTimeout(resize, 150));

    // tapping the scene advances dialogue on touch devices
    el.frame.addEventListener('pointerdown', e => {
      const t = e.target;
      if (t && t.closest && t.closest('#touch, #fsBtn, #title, button, #phone')) return;
      if (G.mode === 'script' || G.mode === 'minigame') pressAction();
    });
  }

  function onPress(k) {
    if (G.mode === 'title') {
      if (k === 'enter' || k === ' ') startGame();
      return;
    }
    if (k === 'm') {
      A.muted = !A.muted;
      if (!A.muted) { tone(520, .08, 'sine', .03); }
      return;
    }
    if (G.mode === 'minigame') {
      if (k === ' ' || k === 'e' || k === 'enter') { minigameKey(); return; }
      minigameKey(k); return;
    }
    if (G.mode === 'credits') {
      if (k === 'enter' || k === ' ') location.reload();
      return;
    }
    if (k === 'e' || k === ' ' || k === 'enter') {
      if (G.script) { advance(); return; }
      if (G.mode === 'play' && G.target) interact(G.target);
    }
  }

  /* ============================================================
     SCRIPT RUNNER
     ============================================================ */
  function flatten(arr, out) {
    out = out || [];
    arr.forEach(b => {
      if (!b) return;
      if (Array.isArray(b)) flatten(b, out);
      else out.push(b);
    });
    return out;
  }
  function runScript(beats, done) {
    if (!beats) { if (done) done(); return; }
    const q = flatten(beats);
    G.script = { q: q, i: 0, done: done, wait: null, timer: 0, id: Math.random() };
    G.mode = 'script';
    hidePrompt();
    nextBeat();
  }
  function stopScript() {
    G.script = null;
    hideDialogue(); hidePhone(); hideCard();
    if (G.mode === 'script') G.mode = 'play';
  }
  function nextBeat() {
    const s = G.script;
    if (!s) return;
    if (s.i >= s.q.length) {
      const d = s.done;
      G.script = null;
      hideDialogue(); hidePhone(); hideCard();
      G.mode = 'play';
      if (d) d();
      return;
    }
    const b = s.q[s.i++];
    if (!b || !b.t) { nextBeat(); return; }
    switch (b.t) {
      case 'say': showDialogue(b.who, b.text, 'normal'); s.wait = 'line'; break;
      case 'nar': showDialogue('', b.text, 'narration'); s.wait = 'line'; break;
      case 'think': showDialogue('', b.text, 'think'); s.wait = 'line'; break;
      case 'phone': showPhone(b.msgs, b.title); s.wait = 'phone'; break;
      case 'card': showCard(b.big, b.small, b.ms); s.wait = 'card'; s.timer = (b.ms || 2400) / 1000; break;
      case 'wait': s.wait = 'time'; s.timer = (b.ms || 400) / 1000; break;
      case 'fade':
        G.fadeTo = b.to; G.fadeSpeed = 1 / Math.max(.08, (b.ms || 400) / 1000);
        s.wait = 'time'; s.timer = (b.ms || 400) / 1000 + .05; break;
      case 'go':
        loadMap(b.map, b.x, b.y, b.opts);
        if (G.script === s) nextBeat();
        break;
      case 'scene': playScene(b.id); break;
      case 'flag': G.flags[b.name] = (b.value === undefined ? true : b.value); nextBeat(); break;
      case 'obj': setObjective(b.text); nextBeat(); break;
      case 'tint': setTint(b.name); nextBeat(); break;
      case 'do': try { b.fn(); } catch (e) { console.error(e); } if (G.script === s) nextBeat(); break;
      case 'async': s.wait = 'async'; b.fn(() => { if (G.script === s) { s.wait = null; nextBeat(); } }); break;
      case 'sfx': SFX[b.name] && SFX[b.name](); nextBeat(); break;
      case 'flash': doFlash(); nextBeat(); break;
      case 'car': startCar(b.ms, b.label, b.speed); s.wait = 'time'; s.timer = (b.ms || 4000) / 1000; break;
      case 'end': showCredits(); break;
      case 'music': nextBeat(); break;
      default: nextBeat();
    }
  }
  function advance() {
    const s = G.script;
    if (!s) return;
    if (s.wait === 'line') {
      if (D.typing) { D.finish(); }
      else { hideDialogue(); s.wait = null; nextBeat(); }
    } else if (s.wait === 'phone') {
      if (P.shown < P.msgs.length) { P.flush(); }
      else { hidePhone(); s.wait = null; nextBeat(); }
    } else if (s.wait === 'card') {
      hideCard(); s.wait = null; nextBeat();
    }
  }

  /* ============================================================
     DIALOGUE UI
     ============================================================ */
  const D = { typing: false, full: '', i: 0, acc: 0, finish: null };
  function showDialogue(who, text, style) {
    el.dialogue.classList.remove('hidden');
    el.dialogue.className = style === 'narration' ? 'narration' : style === 'think' ? 'think' : '';
    if (style !== 'normal') el.dialogue.classList.add(style);
    if (who) { el.dname.textContent = who; el.dname.style.display = 'block'; }
    else { el.dname.style.display = 'none'; }
    el.dhint.classList.remove('on');
    D.full = text || ''; D.i = 0; D.acc = 0; D.typing = true;
    el.dtext.textContent = '';
    D.finish = () => {
      D.typing = false; D.i = D.full.length;
      el.dtext.textContent = D.full;
      el.dhint.classList.add('on');
    };
    if (style === 'normal' || style === 'narration' || style === 'think') { /* typewriter */ }
    if (!D.full) D.finish();
  }
  function hideDialogue() {
    el.dialogue.classList.add('hidden');
    el.dialogue.className = 'hidden';
    D.typing = false;
  }
  function tickDialogue(dt) {
    if (!D.typing) return;
    D.acc += dt * 46;
    const n = Math.min(D.full.length, Math.floor(D.acc));
    if (n !== D.i) { D.i = n; el.dtext.textContent = D.full.slice(0, n); }
    if (D.acc >= D.full.length) D.finish();
  }

  /* phone */
  const P = { msgs: [], shown: 0, t: 0, title: 'Messages', open: false };
  function showPhone(msgs, title) {
    P.msgs = msgs || []; P.shown = 0; P.t = 0; P.open = true;
    el.phone.classList.remove('hidden');
    el.phoneBody.innerHTML = '';
    el.phoneTitle.textContent = title || 'Messages';
    el.phoneHint.textContent = 'space';
    SFX.vibrate();
  }
  function phoneAppend(m) {
    const div = document.createElement('div');
    div.className = 'bubble ' + (m.me ? 'me' : 'them');
    if (m.who && !m.me) {
      const w = document.createElement('span'); w.className = 'who'; w.textContent = m.who;
      div.appendChild(w);
    }
    div.appendChild(document.createTextNode(m.text));
    el.phoneBody.appendChild(div);
    el.phoneBody.scrollTop = el.phoneBody.scrollHeight;
    tone(660, .04, 'square', .008);
  }
  function tickPhone(dt) {
    if (!el.phone.classList.contains('hidden') && P.shown < P.msgs.length) {
      P.t += dt;
      if (P.t >= .55) { P.t = 0; phoneAppend(P.msgs[P.shown++]); }
    }
  }
  P.flush = function () {
    while (P.shown < P.msgs.length) phoneAppend(P.msgs[P.shown++]);
  };
  function hidePhone() {
    el.phone.classList.add('hidden');
    P.open = false;
  }

  /* card */
  function showCard(big, small, ms) {
    el.card.classList.remove('hidden');
    el.cardBig.textContent = big || '';
    el.cardSmall.textContent = small || '';
  }
  function hideCard() { el.card.classList.add('hidden'); }

  /* objective + prompt */
  function setObjective(text) {
    if (!text) { el.hud.classList.add('hidden'); return; }
    el.objtext.textContent = text;
    el.hud.classList.remove('hidden');
    el.hud.style.opacity = 1;
  }
  let hudTimer = 0;
  function showPrompt(label) {
    if (G.promptShown === label) return;
    G.promptShown = label;
    if (!label) { el.prompt.classList.add('hidden'); return; }
    el.promptText.textContent = label;
    el.prompt.classList.remove('hidden');
  }
  function hidePrompt() { G.promptShown = null; showPrompt(null); }

  function doFlash() {
    el.flash.classList.add('on');
    SFX.shutter();
    setTimeout(() => el.flash.classList.remove('on'), 60);
  }

  /* ============================================================
     WORLD API for scenes
     ============================================================ */
  function addNPC(key, tx, ty, opt) {
    opt = opt || {};
    const n = {
      key: key, name: opt.name || key,
      x: tx * TS + TS / 2, y: ty * TS + TS - 2,
      dir: opt.dir || 'down', walk: 0, moving: false,
      beats: opt.beats || null, label: opt.label || ('Talk to ' + (opt.name || key)),
      follower: !!opt.follower, sortY: 0, idle: Math.random() * 6
    };
    G.npcs.push(n);
    if (opt.follower) G.follow = n;
    return n;
  }
  function addSpot(tx, ty, tw, th, opt) {
    opt = opt || {};
    const s = {
      x: tx * TS, y: ty * TS, w: tw * TS, h: th * TS,
      label: opt.label || 'Examine', beats: opt.beats || null,
      fn: opt.fn || null, once: !!opt.once, used: false, hidden: !!opt.hidden
    };
    G.spots.push(s);
    return s;
  }
  function addExit(tx, ty, tw, th, beats, once) {
    const e = { x: tx * TS, y: ty * TS, w: tw * TS, h: th * TS, beats: beats, once: once !== false, used: false };
    G.exits.push(e);
    return e;
  }
  function setDecor(list) {
    G.props = []; G.solids = [];
    list.forEach(d => {
      const p = ART.makeProp(d[0], d[1], d[2]);
      if (!p) return;
      G.props.push(p); if (p.solid) G.solids.push(p.solid);
    });
  }

  /* ============================================================
     INTERACTION
     ============================================================ */
  function rectDist(px, py, r) {
    const cx = Math.max(r.x, Math.min(r.x + r.w, px));
    const cy = Math.max(r.y, Math.min(r.y + r.h, py));
    return Math.hypot(px - cx, py - cy);
  }
  function findTarget() {
    let best = null, bestD = 26;
    const fx = G.player.x, fy = G.player.y - 6;
    G.npcs.forEach(n => {
      if (!n.beats) return;
      const r = { x: n.x - 8, y: n.y - 16, w: 16, h: 18 };
      const d = rectDist(fx, fy, r);
      if (d < bestD) { bestD = d; best = { kind: 'npc', ref: n, label: n.label }; }
    });
    G.spots.forEach(s => {
      if (s.hidden || (!s.beats && !s.fn) || s.used) return;
      const d = rectDist(fx, fy, s);
      if (d < bestD) { bestD = d; best = { kind: 'spot', ref: s, label: s.label }; }
    });
    return best;
  }
  function interact(t) {
    if (t.kind === 'npc') {
      const n = t.ref;
      const dx = G.player.x - n.x, dy = G.player.y - n.y;
      n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'up' : 'down');
      SFX.tick();
      if (typeof n.beats === 'function') n.beats(n);
      else runScript(n.beats);
    } else {
      const s = t.ref;
      if (s.once) s.used = true;
      SFX.tick();
      if (s.fn) s.fn();
      if (s.beats) runScript(Array.isArray(s.beats) ? s.beats : []);
    }
    hidePrompt();
  }

  /* ============================================================
     UPDATE
     ============================================================ */
  function update(dt) {
    G.t += dt;
    const fd = G.fadeTo - G.fade;
    if (Math.abs(fd) > .002) G.fade += Math.sign(fd) * Math.min(Math.abs(fd), dt * G.fadeSpeed);
    else G.fade = G.fadeTo;

    tickDialogue(dt);
    tickPhone(dt);
    if (hudTimer > 0) { hudTimer -= dt; }

    if (G.script) {
      const s = G.script;
      if (s.wait === 'time') { s.timer -= dt; if (s.timer <= 0) { s.wait = null; nextBeat(); } }
      else if (s.wait === 'card') { s.timer -= dt; if (s.timer <= 0) { hideCard(); s.wait = null; nextBeat(); } }
    }

    if (G.mode === 'play') updatePlayer(dt);
    if (G.mode === 'play' || G.mode === 'script') updateFollow(dt);
    if (G.mode === 'minigame') updateMinigame(dt);
    if (G.cinematic) updateCinematic(dt);

    // particles
    G.particles.forEach(p => {
      p.x += p.vx * dt + Math.sin(G.t * .6 + p.p) * 4 * dt;
      p.y += p.vy * dt;
      if (p.x < -4) p.x = VW + 4; if (p.x > VW + 4) p.x = -4;
      if (p.y < -4) p.y = VH + 4; if (p.y > VH + 4) p.y = -4;
    });
    if (G.tintName === 'rain') {
      G.rain.forEach(r => {
        r.y += r.s * dt; r.x -= r.s * .28 * dt;
        if (r.y > VH) { r.y = -6; r.x = Math.random() * (VW + 60); }
      });
    }

    if (G.mode === 'play') {
      ambTick(dt);
      const t = findTarget();
      G.target = t;
      if (t) showPrompt(t.label); else showPrompt(null);
      // exits
      const px = G.player.x, py = G.player.y;
      for (const e of G.exits) {
        if (e.used) continue;
        if (px > e.x && px < e.x + e.w && py > e.y && py < e.y + e.h) {
          e.used = true;
          runScript(e.beats);
          break;
        }
      }
      if (G.map) updateCam();
    } else {
      hidePrompt();
    }
    if (G.map) updateCamSoft(dt);
  }
  function ambTick(dt) { ambientTick(dt); }
  function updateCamSoft(dt) { if (G.mode !== 'play') updateCam(); }

  function updatePlayer(dt) {
    const p = G.player;
    let dx = 0, dy = 0;
    if (G.touch.active) {
      dx = G.touch.x; dy = G.touch.y;
    } else {
      if (keys['a'] || keys['arrowleft']) dx -= 1;
      if (keys['d'] || keys['arrowright']) dx += 1;
      if (keys['w'] || keys['arrowup']) dy -= 1;
      if (keys['s'] || keys['arrowdown']) dy += 1;
    }
    const len = Math.hypot(dx, dy);
    const amount = Math.min(1, len);
    const running = G.touch.active ? G.touch.mag > .9 : !!keys['shift'];
    const spd = (running ? 112 : 66) * (G.touch.active ? Math.max(.55, amount) : 1);
    if (len > .15) {
      const ux = dx / len, uy = dy / len;
      const mx = ux * spd * dt, my = uy * spd * dt;
      if (!blocked(p.x + mx, p.y)) p.x += mx;
      if (!blocked(p.x, p.y + my)) p.y += my;
      if (Math.abs(ux) > Math.abs(uy)) p.dir = ux > 0 ? 'right' : 'left';
      else p.dir = uy > 0 ? 'down' : 'up';
      p.walk += dt * (running ? 11 : 8);
      p.moving = true;
      const step = Math.floor(p.walk) % 4;
      if ((step === 1 || step === 3) && p.lastStep !== step) SFX.step();
      p.lastStep = step;
    } else {
      p.moving = false; p.walk = 0; p.lastStep = 0;
    }
  }
  function updateFollow(dt) {
    const f = G.follow; if (!f) return;
    const dx = G.player.x - f.x, dy = (G.player.y - 4) - f.y;
    const d = Math.hypot(dx, dy);
    if (d > 26) {
      const spd = Math.min(150, 70 + (d - 26) * 3);
      const mx = dx / d * spd * dt, my = dy / d * spd * dt;
      if (!blocked(f.x + mx, f.y)) f.x += mx;
      if (!blocked(f.x, f.y + my)) f.y += my;
      f.moving = true;
      f.walk += dt * 9;
      if (Math.abs(dx) > Math.abs(dy)) f.dir = dx > 0 ? 'right' : 'left';
      else f.dir = dy > 0 ? 'down' : 'up';
    } else {
      f.moving = false; f.walk = 0;
      f.dir = G.player.dir;
    }
  }

  /* ============================================================
     DRAW
     ============================================================ */
  function draw() {
    ctx.fillStyle = '#0b0f15';
    ctx.fillRect(0, 0, VW, VH);
    if (G.mode === 'title') { drawTitle(); return; }
    if (G.mode === 'credits') { ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, VW, VH); return; }

    if (!G.map) { ctx.fillStyle = '#0b0f14'; ctx.fillRect(0, 0, VW, VH); return; }

    if (G.cinematic) { drawCinematic(); drawFade(); return; }
    if (G.mode === 'minigame') { drawMinigame(); drawFade(); return; }

    ctx.save();
    ctx.translate(-Math.round(G.cam.x), -Math.round(G.cam.y));

    // ground (baked with an edge-extended border so the world fills the view)
    ctx.drawImage(G.baked, -ART.PAD * TS, -ART.PAD * TS);

    // water sparkle
    if (G.sparkles.length) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < G.sparkles.length; i++) {
        const s = G.sparkles[i];
        const sx = s.x - G.cam.x, sy = s.y - G.cam.y;
        if (sx < -8 || sy < -8 || sx > VW + 8 || sy > VH + 8) continue;
        const a = .10 + .10 * Math.sin(G.t * 1.6 + s.p);
        ctx.globalAlpha = a;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 4, 1);
      }
      ctx.globalAlpha = 1;
    }

    // drawables sorted by y
    const items = [];
    G.props.forEach(p => items.push({ y: p.sortY, kind: 'prop', p }));
    G.npcs.forEach(n => items.push({ y: n.y, kind: 'npc', n }));
    items.push({ y: G.player.y + 1, kind: 'player' });
    items.sort((a, b) => a.y - b.y);
    items.forEach(it => {
      if (it.x !== undefined) return;
      if (it.kind === 'prop') {
        const p = it.p;
        if (p.x + p.w < G.cam.x - 8 || p.x > G.cam.x + VW + 8 || p.y + p.h < G.cam.y - 8 || p.y > G.cam.y + VH + 8) return;
        ctx.drawImage(p.img, Math.round(p.x), Math.round(p.y));
      } else if (it.kind === 'npc') {
        const n = it.n;
        drawChar(n.key, n.x, n.y, n.dir, n.moving ? Math.floor(n.walk) % 4 : 0);
      } else {
        const p = G.player;
        drawChar(p.key, p.x, p.y, p.dir, p.moving ? Math.floor(p.walk) % 4 : 0);
      }
    });
    ctx.restore();

    // weather
    drawWeather();
    // tint
    drawTint();
    // vignette
    drawVignette();
    // fade
    drawFade();
  }

  function drawChar(key, x, y, dir, frame) {
    const img = ART.charSprite(key, dir, frame);
    ctx.drawImage(img, Math.round(x - 9), Math.round(y + 2 - 26));
  }

  function drawWeather() {
    if (!G.tint) return;
    // pollen motes
    ctx.globalCompositeOperation = 'lighter';
    G.particles.forEach(p => {
      const a = .16 + .12 * Math.sin(G.t * 2 + p.p);
      ctx.globalAlpha = a;
      ctx.fillStyle = G.tintName === 'golden' || G.tintName === 'dusk' ? '#ffd9a0' : '#fff6d0';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.r > 1.2 ? 2 : 1, p.r > 1.2 ? 2 : 1);
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (G.tintName === 'rain') {
      ctx.strokeStyle = 'rgba(200,220,235,0.35)';
      ctx.lineWidth = 1;
      G.rain.forEach(r => {
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 2, r.y + r.l); ctx.stroke();
      });
    }
  }

  function drawTint() {
    const t = G.tint;
    if (!t) return;
    if (t.color) { ctx.fillStyle = t.color; ctx.fillRect(0, 0, VW, VH); }
    if (t.top) {
      const grad = ctx.createLinearGradient(0, 0, 0, VH);
      grad.addColorStop(0, t.top);
      grad.addColorStop(.6, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, VW, VH);
    }
    if (G.tintName === 'night') {
      ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(G.player.x - G.cam.x, G.player.y - G.cam.y - 10, 4, G.player.x - G.cam.x, G.player.y - G.cam.y - 10, 54);
      g2.addColorStop(0, 'rgba(255,224,170,0.22)');
      g2.addColorStop(1, 'rgba(255,224,170,0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, VW, VH);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  function drawVignette() {
    const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .45, VW / 2, VH / 2, VW * .72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(8,10,16,0.45)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }

  function drawFade() {
    if (G.fade <= 0.001) return;
    ctx.globalAlpha = Math.min(1, G.fade);
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;
  }

  /* ============================================================
     TITLE SCENE
     ============================================================ */
  function drawTitle() {
    const t = G.t;
    const sky = ctx.createLinearGradient(0, 0, 0, VH);
    sky.addColorStop(0, '#2c3f5e');
    sky.addColorStop(.42, '#8a6a7c');
    sky.addColorStop(.66, '#e0916b');
    sky.addColorStop(.82, '#f0b47a');
    sky.addColorStop(1, '#6d5a4a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);

    // sun
    const sunX = VW * .70;
    const sunY = VH * .54 + Math.sin(t * .18) * 3;
    const sunR = Math.max(34, VW * .17);
    const sg = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR);
    sg.addColorStop(0, 'rgba(255,236,186,0.95)');
    sg.addColorStop(.3, 'rgba(255,196,130,0.5)');
    sg.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(sunX, sunY, Math.max(7, VW * .036), 0, 6.283); ctx.fill();

    // clouds
    for (let i = 0; i < 5; i++) {
      const cx = ((t * 4 + i * 97) % (VW + 120)) - 60;
      const cy = VH * .11 + i * VH * .065;
      ctx.fillStyle = 'rgba(255,225,215,' + (0.10 + i * 0.012) + ')';
      ctx.beginPath(); ctx.ellipse(cx, cy, 30 + i * 4, 6 + i, 0, 0, 6.283); ctx.fill();
    }

    // far hills
    ctx.fillStyle = '#4a4a5c';
    ctx.beginPath();
    ctx.moveTo(0, VH * .70);
    for (let x = 0; x <= VW; x += 8) ctx.lineTo(x, VH * .70 - Math.sin(x * .02 + 1) * VH * .04 - Math.cos(x * .043) * VH * .023);
    ctx.lineTo(VW, VH); ctx.lineTo(0, VH); ctx.fill();

    // tree line
    ctx.fillStyle = '#33394a';
    ctx.beginPath();
    ctx.moveTo(0, VH * .78);
    for (let x = 0; x <= VW; x += 6) ctx.lineTo(x, VH * .78 - Math.abs(Math.sin(x * .07)) * VH * .07 - Math.sin(x * .21) * VH * .02);
    ctx.lineTo(VW, VH); ctx.lineTo(0, VH); ctx.fill();

    // ground band
    ctx.fillStyle = '#2a2f3c'; ctx.fillRect(0, VH * .86, VW, VH);
    ctx.fillStyle = '#232833';
    for (let i = 0; i < 60; i++) {
      const x = (i * 71) % VW, y = VH * .87 + (i * 37) % Math.max(4, VH * .11);
      ctx.fillRect(x, y, 3, 1);
    }

    // four friends silhouettes
    const ppl = [['ethan', -30], ['maya', -10], ['liam', 10], ['noah', 30]];
    ctx.save();
    ctx.translate(VW * .5, VH * .95);
    ppl.forEach(([k, off]) => {
      const img = ART.charSprite(k, 'down', 0);
      ctx.globalAlpha = .92;
      ctx.save();
      ctx.translate(off, -4);
      ctx.filter = 'brightness(0.35)';
      ctx.drawImage(img, -9, -26);
      ctx.restore();
    });
    ctx.restore();
    ctx.globalAlpha = 1;

    // fireflies
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const p = i * 2.399;
      const x = (Math.sin(t * .32 + p) * .5 + .5) * VW;
      const y = VH * .52 + (Math.cos(t * .27 + p * 1.7) * .5 + .5) * VH * .44;
      const a = .25 + .5 * Math.max(0, Math.sin(t * 1.7 + p));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // bottom gradient for text legibility
    const vg = ctx.createLinearGradient(0, VH * .42, 0, VH);
    vg.addColorStop(0, 'rgba(6,8,12,0)');
    vg.addColorStop(1, 'rgba(6,8,12,0.72)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  }

  /* ============================================================
     BASKETBALL MINIGAME
     ============================================================ */
  function startBasketball(cb) {
    G.minigame = {
      cb: cb, shot: 0, made: 0, phase: 'aim', t: 0,
      power: 0, dirn: 1, ballT: 0, hit: false, msg: '', msgT: 0, flashT: 0
    };
    G.mode = 'minigame';
    el.hud.classList.add('hidden');
    hidePrompt();
  }
  function minigameKey() {
    const m = G.minigame; if (!m) return;
    if (m.phase === 'aim') {
      m.hit = Math.abs(m.power - .5) < .14;
      m.phase = 'fly'; m.ballT = 0;
      SFX.ball();
    } else if (m.phase === 'end') {
      const made = m.made;
      G.minigame = null;
      G.mode = 'play';
      if (m.cb) m.cb(made);
    }
  }
  function updateMinigame(dt) {
    const m = G.minigame; if (!m) return;
    m.t += dt;
    if (m.phase === 'aim') {
      m.power += m.dirn * dt * .74;
      if (m.power > 1) { m.power = 1; m.dirn = -1; }
      if (m.power < 0) { m.power = 0; m.dirn = 1; }
    } else if (m.phase === 'fly') {
      m.ballT += dt;
      if (m.ballT > .8) {
        if (m.hit) { m.made++; m.msg = ['SWISH.', 'BUCKETS.', 'COUNT IT.'][m.made % 3]; SFX.swish(); }
        else { m.msg = ['OFF THE RIM.', 'SHORT.', 'AIRBALL.'][Math.floor(Math.random() * 3)]; SFX.rim(); }
        m.phase = 'result'; m.msgT = 0;
      }
    } else if (m.phase === 'result') {
      m.msgT += dt;
      if (m.msgT > 1.05) {
        m.shot++;
        if (m.shot >= 5) { m.phase = 'end'; m.msg = ''; }
        else { m.phase = 'aim'; m.power = 0; m.dirn = 1; m.msg = ''; }
      }
    }
  }
  function drawMinigame() {
    const m = G.minigame; if (!m) return;
    const k = Math.max(.62, Math.min(1.15, VW / 384));
    const horizon = Math.round(VH * .56);
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, VH);
    sky.addColorStop(0, '#7fa6c4');
    sky.addColorStop(.55, '#c9c1a8');
    sky.addColorStop(1, '#e6d3a8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
    // distant houses
    const bhw = 46 * k, bgap = 14 * k;
    for (let i = 0; i < 9; i++) {
      const x = i * (bhw + bgap) - 10, h = (22 + (i % 3) * 10) * k;
      ctx.fillStyle = '#8e9aa0'; ctx.fillRect(x, horizon - h, bhw, h + 12 * k);
      ctx.fillStyle = '#7d8a92'; ctx.fillRect(x, horizon - h, bhw, 4 * k);
    }
    // fence
    ctx.strokeStyle = 'rgba(70,80,86,0.45)'; ctx.lineWidth = 2;
    const fTop = horizon - 30 * k, fBot = horizon + 6 * k;
    for (let x = 0; x < VW; x += 11 * k) { ctx.beginPath(); ctx.moveTo(x, fTop); ctx.lineTo(x, fBot); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, fTop + 6 * k); ctx.lineTo(VW, fTop + 6 * k); ctx.stroke();
    // court floor
    ctx.fillStyle = '#6b8a83'; ctx.fillRect(0, horizon + 4 * k, VW, VH);
    ctx.fillStyle = '#5e7d77';
    for (let i = 0; i < 220; i++) ctx.fillRect((i * 53) % VW, horizon + 6 * k + (i * 31) % Math.max(1, Math.round(VH - horizon)), 2, 1);
    ctx.strokeStyle = 'rgba(240,236,222,0.5)'; ctx.lineWidth = 2;
    const ftY = horizon + 26 * k;
    ctx.beginPath(); ctx.moveTo(0, ftY); ctx.lineTo(VW, ftY); ctx.stroke();
    if (VW > 250) {
      ctx.beginPath(); ctx.moveTo(VW * .62, ftY); ctx.lineTo(VW * .62, VH); ctx.stroke();
      ctx.beginPath(); ctx.arc(VW * .62, ftY + 46 * k, 36 * k, -1.5, 1.5); ctx.stroke();
    }

    // hoop
    const rimX = VW - 58 * k;
    const rimY = horizon - 16 * k;
    const bbW = 44 * k, bbH = 30 * k;
    ctx.fillStyle = '#5d646c'; ctx.fillRect(rimX + 18 * k, rimY - 14 * k, 5 * k, Math.max(30, (VH - rimY) * .7));
    ctx.fillStyle = '#e6e2d6'; ctx.fillRect(rimX - 12 * k, rimY - 20 * k, bbW, bbH);
    ctx.fillStyle = '#d3cfc2'; ctx.fillRect(rimX - 8 * k, rimY - 16 * k, bbW - 8 * k, bbH - 8 * k);
    ctx.fillStyle = '#c46b5e'; ctx.fillRect(rimX - 8 * k, rimY - 16 * k, 12 * k, 9 * k);
    // rim + net
    ctx.strokeStyle = '#cf6b2f'; ctx.lineWidth = Math.max(2, 3 * k);
    ctx.beginPath(); ctx.ellipse(rimX + 8 * k, rimY + 16 * k, 15 * k, 4 * k, 0, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,240,232,0.7)'; ctx.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      ctx.beginPath();
      ctx.moveTo(rimX - 6 * k + t * 28 * k, rimY + 17 * k);
      ctx.lineTo(rimX + t * 16 * k, rimY + 32 * k);
      ctx.stroke();
    }

    // Noah
    const nx = Math.round(VW * .29), ny = Math.round(VH - 16);
    ctx.globalAlpha = .25; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(nx, ny + 2, 12, 4, 0, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1;
    const sprite = ART.charSprite('noah', 'right', m.phase === 'aim' ? 0 : 1);
    ctx.drawImage(sprite, nx - 9, ny - 26);
    const ballR = Math.max(3, 5 * k);
    const drawBall = (bx, by, rings) => {
      ctx.fillStyle = '#d97b3a'; ctx.beginPath(); ctx.arc(bx, by, ballR, 0, 6.283); ctx.fill();
      ctx.strokeStyle = '#8f4520'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx - ballR, by); ctx.lineTo(bx + ballR, by); ctx.stroke();
      if (rings) { ctx.beginPath(); ctx.arc(bx, by, ballR, 0, 6.283); ctx.stroke(); }
    };
    if (m.phase === 'aim' || m.phase === 'result' || m.phase === 'end') drawBall(nx + 12, ny - 16, false);
    if (m.phase === 'fly') {
      const t = Math.min(1, m.ballT / .8);
      const tx2 = rimX + 8 * k, ty2 = rimY + 12 * k;
      const bx = nx + 12 + (tx2 - (nx + 12)) * t;
      const by = (ny - 16) + (ty2 - (ny - 16)) * t - Math.sin(t * Math.PI) * 78 * k;
      drawBall(bx, by, true);
    }

    // HUD
    const panelW = Math.min(118, VW * .62);
    ctx.fillStyle = 'rgba(12,16,22,0.72)';
    ctx.fillRect(8, 8, panelW, 34);
    ctx.fillStyle = '#f0c27b'; ctx.font = 'bold 9px monospace';
    ctx.fillText('SHOT ' + Math.min(5, m.shot + (m.phase === 'end' ? 0 : 1)) + ' / 5', 16, 22);
    ctx.fillStyle = '#e9e2d2'; ctx.font = '8px monospace';
    ctx.fillText('MADE  ' + m.made, 16, 34);

    // power meter
    const barW = Math.min(130, VW * .62), barY = VH - 22;
    ctx.fillStyle = 'rgba(12,16,22,0.72)'; ctx.fillRect(8, barY - 8, barW + 12, 16);
    ctx.fillStyle = '#2b3340'; ctx.fillRect(12, barY - 4, barW, 8);
    ctx.fillStyle = 'rgba(140,200,160,0.55)'; ctx.fillRect(12 + barW * .36, barY - 4, barW * .28, 8);
    ctx.fillStyle = m.phase === 'aim' ? '#f0c27b' : '#8d949c';
    ctx.fillRect(12 + barW * m.power - 1, barY - 6, 3, 12);
    if (VW > 300) {
      ctx.fillStyle = '#cfd6de'; ctx.font = '7px monospace';
      ctx.fillText(G.isTouch ? 'TAP E TO SHOOT' : 'SPACE TO SHOOT', 12 + barW + 14, barY + 3);
    }

    if (m.msg) {
      const mw = Math.min(140, VW * .72);
      ctx.fillStyle = 'rgba(12,16,22,0.8)';
      ctx.fillRect(VW / 2 - mw / 2, VH * .40, mw, 20);
      ctx.fillStyle = (m.msg === 'SWISH.' || m.msg === 'BUCKETS.' || m.msg === 'COUNT IT.') ? '#a8e0b0' : '#e8b0a8';
      ctx.font = 'bold 9px monospace';
      const w = ctx.measureText(m.msg).width;
      ctx.fillText(m.msg, VW / 2 - w / 2, VH * .40 + 14);
    }
    if (m.phase === 'end') {
      ctx.fillStyle = 'rgba(8,10,14,0.8)'; ctx.fillRect(0, 0, VW, VH);
      ctx.fillStyle = '#f4efe3'; ctx.font = 'bold 12px monospace';
      const title = 'YOU MADE ' + m.made + ' OF 5';
      ctx.fillText(title, VW / 2 - ctx.measureText(title).width / 2, VH / 2 - 10);
      ctx.fillStyle = '#f0c27b'; ctx.font = '8px monospace';
      const sub = m.made >= 4 ? 'not bad at all.' : m.made >= 2 ? 'the rim is your friend.' : 'we should practice more.';
      ctx.fillText(sub, VW / 2 - ctx.measureText(sub).width / 2, VH / 2 + 8);
      ctx.fillStyle = '#8d949c';
      const hint = G.isTouch ? 'tap E to continue' : 'press space';
      ctx.fillText(hint, VW / 2 - ctx.measureText(hint).width / 2, VH / 2 + 26);
    }
  }

  /* ============================================================
     CAR CINEMATIC
     ============================================================ */
  function startCar(ms, label, speed) {
    G.cinematic = { t: 0, dur: (ms || 4000) / 1000, label: label || '', speed: speed || 1, scroll: Math.random() * 100 };
    el.hud.classList.add('hidden');
    hidePrompt();
  }
  function updateCinematic(dt) {
    const c = G.cinematic; if (!c) return;
    c.t += dt; c.scroll += dt * 60 * c.speed;
  }
  function drawCinematic() {
    const c = G.cinematic; if (!c) return;
    const fadeIn = Math.min(1, c.t / .6);
    ctx.save();
    ctx.globalAlpha = fadeIn;
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, VH);
    sky.addColorStop(0, '#a9c6dc');
    sky.addColorStop(.5, '#d6dfe2');
    sky.addColorStop(.72, '#e8dfc8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
    // distant hills (slow)
    const s1 = (c.scroll * .18) % 260;
    ctx.fillStyle = '#a8b8b4';
    for (let i = -1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 260 - s1, 150);
      for (let x = 0; x <= 260; x += 10)
        ctx.lineTo(i * 260 - s1 + x, 150 - Math.sin((x + i * 40) * .02) * 16);
      ctx.lineTo(i * 260 - s1 + 260, 200); ctx.lineTo(i * 260 - s1, 200); ctx.fill();
    }
    // tree line (mid)
    const s2 = (c.scroll * .55) % 90;
    ctx.fillStyle = '#6d8a6a';
    for (let i = -1; i < 8; i++) {
      const x = i * 90 - s2;
      ctx.beginPath(); ctx.arc(x + 20, 146, 20, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 56, 150, 15, Math.PI, 0); ctx.fill();
    }
    // buildings occasionally
    const s3 = (c.scroll * .35) % 420;
    ctx.fillStyle = '#9aa6a0';
    for (let i = -1; i < 3; i++) {
      const x = i * 420 - s3 + 120;
      ctx.fillRect(x, 132, 60, 24);
      ctx.fillStyle = '#87938d'; ctx.fillRect(x - 3, 128, 66, 5); ctx.fillStyle = '#9aa6a0';
    }
    // road / ground near
    ctx.fillStyle = '#8d9689'; ctx.fillRect(0, 168, VW, 12);
    ctx.fillStyle = '#6f7568'; ctx.fillRect(0, 180, VW, VH - 180);
    // poles (fast)
    const s4 = (c.scroll * 1.6) % 150;
    ctx.strokeStyle = '#5c6266'; ctx.lineWidth = 3;
    for (let i = -1; i < 5; i++) {
      const x = i * 150 - s4;
      ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x, 172); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 12, 62); ctx.lineTo(x + 12, 62); ctx.stroke();
    }
    // wires
    ctx.strokeStyle = 'rgba(60,64,68,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 58);
    for (let x = 0; x <= VW; x += 6) ctx.lineTo(x, 58 + Math.sin((x + s4) * .05) * 3);
    ctx.stroke();
    // car window mask (interior frame)
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, 'rgba(30,34,40,0.9)');
    g.addColorStop(.14, 'rgba(30,34,40,0.0)');
    g.addColorStop(.82, 'rgba(30,34,40,0.0)');
    g.addColorStop(1, 'rgba(24,27,32,0.95)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#1d2127';
    ctx.fillRect(0, 0, 26, VH); ctx.fillRect(VW - 26, 0, 26, VH);
    ctx.fillRect(0, VH - 34, VW, 34);
    // door trim
    ctx.fillStyle = '#2b3038'; ctx.fillRect(0, VH - 40, VW, 7);
    ctx.fillStyle = '#3a4048'; ctx.fillRect(40, VH - 26, 46, 3);
    // Noah's head silhouette in seat
    const bob = Math.sin(c.t * 1.2) * .8;
    ctx.fillStyle = '#241f1e';
    ctx.beginPath(); ctx.arc(70, VH - 44 + bob, 12, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#3a2b28';
    ctx.beginPath(); ctx.arc(70, VH - 48 + bob, 9, 3.4, 2.9, true); ctx.fill();
    ctx.fillStyle = '#5d7f9c';
    ctx.fillRect(56, VH - 42, 28, 16);
    // photograph in hands
    ctx.fillStyle = '#c08a66'; ctx.fillRect(92, VH - 36, 9, 6);
    ctx.fillStyle = '#e6dcc6'; ctx.fillRect(96, VH - 46, 23, 17);
    ctx.fillStyle = '#a9c6d6'; ctx.fillRect(98, VH - 44, 19, 11);
    ctx.fillStyle = '#8fae7d'; ctx.fillRect(98, VH - 35, 19, 2);
    // caption
    if (c.label) {
      const a = Math.max(0, Math.min(1, c.t / 1.1, (c.dur - c.t) / 1.1));
      ctx.font = 'bold 9px monospace';
      const tw = ctx.measureText(c.label).width;
      ctx.globalAlpha = a * fadeIn;
      ctx.fillStyle = 'rgba(10,14,20,0.55)';
      ctx.fillRect(VW / 2 - tw / 2 - 9, VH - 88, tw + 18, 19);
      ctx.fillStyle = '#f4efe3';
      ctx.fillText(c.label, VW / 2 - tw / 2, VH - 75);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /* ============================================================
     SCENE MANAGEMENT
     ============================================================ */
  function playScene(id) {
    const sc = window.SCENES[id];
    if (!sc) { console.warn('missing scene', id); return; }
    stopScript();
    G.sceneId = id;
    G.script = null;
    G.cinematic = null;
    loadMap(sc.map, sc.spawn[0], sc.spawn[1], { tint: sc.tint, decor: sc.decor });
    G.mode = 'play';
    if (sc.setup) sc.setup();
    if (sc.objective) setObjective(sc.objective); else setObjective('');
    if (sc.intro) runScript(sc.intro);
  }

  /* ============================================================
     CREDITS / START
     ============================================================ */
  function showCredits() {
    G.mode = 'credits';
    G.script = null;
    hideDialogue(); hidePhone(); hideCard(); hidePrompt();
    el.hud.classList.add('hidden');
    el.credits.classList.remove('hidden');
    el.credits.innerHTML = `
      <div class="roll">
        <div class="c-title">PASSING SUMMER</div>
        <div class="c-sub">thank you for playing</div>
        <div class="c-gap"></div>
        <div class="c-line">a story about the summer Noah<br/>spent saying goodbye</div>
        <div class="c-gap"></div>
        <div class="c-sub">noah</div><div class="c-line">the one who couldn't find the words</div>
        <div class="c-sub">ethan</div><div class="c-line">the one who made everything a joke</div>
        <div class="c-sub">maya</div><div class="c-line">the one who noticed first</div>
        <div class="c-sub">liam</div><div class="c-line">the one who said it quietly</div>
        <div class="c-gap"></div>
        <div class="c-line">some summers end</div>
        <div class="c-line">some friendships stay</div>
        <div class="c-gap"></div>
        <div class="c-final">July 2016 &mdash; the summer we were sixteen</div>
        <div class="c-gap"></div>
        <div class="c-sub">press enter to play again</div>
      </div>`;
  }

  function startGame() {
    if (G.mode !== 'title') return;
    actx();
    el.title.classList.add('hidden');
    resize();
    playScene('ch1_bedroom');
  }
  el.startBtn.addEventListener('click', e => { e.stopPropagation(); startGame(); });

  /* ============================================================
     LOOP
     ============================================================ */
  let last = performance.now();
  function loop(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > .1) dt = .1;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  const say = (who, text) => ({ t: 'say', who, text });
  window.E = {
    say,
    nar: (text) => ({ t: 'nar', text }),
    think: (text) => ({ t: 'think', text }),
    phone: (msgs, title) => ({ t: 'phone', msgs, title }),
    wait: (ms) => ({ t: 'wait', ms }),
    fadeOut: (ms) => ({ t: 'fade', to: 1, ms: ms || 420 }),
    fadeIn: (ms) => ({ t: 'fade', to: 0, ms: ms || 480 }),
    card: (big, small, ms) => ({ t: 'card', big, small, ms }),
    go: (map, x, y, opts) => ({ t: 'go', map, x, y, opts }),
    scene: (id) => ({ t: 'scene', id }),
    flag: (name, value) => ({ t: 'flag', name, value }),
    obj: (text) => ({ t: 'obj', text }),
    do: (fn) => ({ t: 'do', fn }),
    async: (fn) => ({ t: 'async', fn }),
    tint: (name) => ({ t: 'tint', name }),
    sfx: (name) => ({ t: 'sfx', name }),
    flash: () => ({ t: 'flash' }),
    car: (ms, label, speed) => ({ t: 'car', ms, label, speed }),
    end: () => ({ t: 'end' }),
    travel: (map, x, y, opts) => ([
      { t: 'fade', to: 1, ms: 380 }, { t: 'wait', ms: 420 },
      { t: 'go', map, x, y, opts }, { t: 'wait', ms: 160 },
      { t: 'fade', to: 0, ms: 480 }
    ]),
    arrive: (id) => ([
      { t: 'fade', to: 1, ms: 380 }, { t: 'wait', ms: 420 },
      { t: 'scene', id }, { t: 'wait', ms: 120 }, { t: 'fade', to: 0, ms: 520 }
    ]),
    n: addNPC, spot: addSpot, exit: addExit, decor: setDecor,
    runScript, playScene, startBasketball, setTint,
    setObjective, doFlash,
    state: G
  };
  window.START = function () {
    initUI();
    resize();
    requestAnimationFrame(loop);
    setObjective('');
    el.hud.classList.add('hidden');
  };
})();
