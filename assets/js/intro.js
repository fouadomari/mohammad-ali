/*
 * Node-network portrait intro, with a Syrian-flag prologue.
 *
 * Scatter -> nodes assemble the Syrian flag (woven mesh) -> the solid flag fades in and holds
 * -> the same nodes leave the flag and converge into the portrait (scan sweep + weave)
 * -> the photograph resolves in front of the waving flag, and holds
 * -> flag, photo and mesh disperse; nodes break off and regather into the council logo
 * -> the logo resolves out of its nodes -> hold -> logo disperses + portfolio hand-off.
 *
 * Portrait node data is generated offline by tools/build_intro_nodes.py and lazy-loaded from
 * here, so a visitor who never sees the intro (reduced motion, no JS) never downloads it.
 * The flag is vector art, so its node targets are generated once at start from a small
 * offscreen render (no photo is sampled at runtime).
 */
(function () {
  'use strict';

  var html = document.documentElement;
  var overlay = document.getElementById('intro');
  // Replay (footer button): the intro is one-shot, so replaying reloads the page at the top.
  window.Intro = { play: function () { try { history.scrollRestoration = 'manual'; } catch (e) {} window.scrollTo(0, 0); location.reload(); } };
  // The page's own scripts listen for this to reveal the hero once the intro hands over.
  var doneSent = false;
  function announceDone() { if (doneSent) return; doneSent = true; window.dispatchEvent(new Event('intro:done')); }
  if (!overlay) { announceDone(); return; }
  var CFG = (window.SITE_CONFIG && window.SITE_CONFIG.intro) || {};
  if (CFG.enabled === false) html.classList.remove('intro-active');

  // Where the intro hands off. <html data-after="https://..."> names the platform; without it
  // the intro fades into this page's own portfolio. data-after-mode picks how it is shown:
  //   "redirect" - the browser moves to the platform (its address replaces ours)
  //   "frame"    - the platform fills this page in a full-screen frame; our address stays, so
  //                every refresh replays the intro. Needs the platform to allow framing.
  //   "button"   - the intro ends on a closing screen (logo, name, title) with a button that
  //                opens the platform. Our address stays, so every refresh replays the intro.
  // ?after=frame|redirect|button in the address overrides the mode, for previewing.
  var AFTER = html.getAttribute('data-after') || '';
  var MODE = html.getAttribute('data-after-mode') || 'redirect';
  try { var qm = new URLSearchParams(location.search).get('after'); if (qm === 'frame' || qm === 'redirect' || qm === 'button') MODE = qm; } catch (e) {}
  var FRAME = !!AFTER && MODE === 'frame';
  var BUTTON = !!AFTER && MODE === 'button';
  var ended = false;
  var platformFrame = null;
  function goAfter() { window.location.replace(AFTER); }

  // The platform frame is created right away, under the overlay, so it loads during the intro
  // and is ready (with its own animations running) the moment the overlay lifts.
  function mountFrame() {
    if (platformFrame) return;
    platformFrame = document.createElement('iframe');
    platformFrame.className = 'platform-frame';
    platformFrame.src = AFTER;
    platformFrame.title = 'Platform';
    platformFrame.setAttribute('allow', 'fullscreen; clipboard-write; camera; microphone; geolocation; payment');
    platformFrame.setAttribute('allowfullscreen', '');
    document.body.appendChild(platformFrame);
    html.classList.add('has-platform');
  }
  function showFrame() { mountFrame(); html.classList.add('platform-shown'); }

  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (FRAME) mountFrame();
  if (reduceMotion && FRAME) {
    showFrame();
    overlay.parentNode.removeChild(overlay);
    html.classList.remove('intro-active');
    return;
  }
  if (reduceMotion && AFTER && !BUTTON) { goAfter(); return; }
  if (BUTTON) html.classList.add('intro-active');   // closing screen is shown even with reduced motion
  if ((reduceMotion && !BUTTON) || !html.classList.contains('intro-active')) {
    overlay.parentNode.removeChild(overlay);
    html.classList.remove('intro-active');
    announceDone();
    return;
  }

  // ---- timeline (ms from start) ---------------------------------------------------------
  var T = {
    fly: 420, flagStagger: 650, flagFlight: 1000,      // nodes assemble the flag
    flagFill: 1750, flagFillDur: 700,                  // solid flag fades in under the nodes
    morph: 3750,                                       // nodes leave the flag for the portrait
    stagger: 900, flight: 1050, edgeFade: 170,
    photoGap: 350, photoFade: 950, showHold: 1600,      // flag + photo held clearly
    outDur: 900,                                       // flag + photo + mesh disperse
    logoLead: 380, logoStagger: 500, logoFlight: 1150, logoGap: 150, logoFade: 700,
    hold: 1200, handoff: 900
  };
  T.meshDone = T.morph + T.stagger + T.flight + T.edgeFade;     // ~5870
  T.photo = T.meshDone + T.photoGap;                             // ~6220
  T.out = T.photo + T.photoFade + T.showHold;                    // ~8770
  T.logo = T.out + T.logoLead;                                   // ~9150: nodes regather
  T.logoImg = T.logo + T.logoStagger + T.logoFlight + T.logoGap; // ~10950
  T.holdEnd = T.logoImg + T.logoFade + T.hold;                   // ~12850
  T.end = T.holdEnd + T.handoff;                                 // ~13750
  var DATA_TIMEOUT = 3000;
  var SAFETY = DATA_TIMEOUT + T.end + 1500;                    // always ends the intro

  // ---- look -----------------------------------------------------------------------------
  // Portrait tints, matched to the council logo: cream-gold highlights, gold mid-tones,
  // leaf greens for the suit, warm skin.
  var BRAND = ['#F3E6BE', '#E2C784', '#9FD3A8', '#5FB57A', '#C9A84C', '#E9BEB4'];
  var SKIN = 5;
  // Syrian flag: green / white / black stripes, three red five-pointed stars in the white
  // stripe. Node + stroke tints are brightened so they still glow additively; the black stripe
  // uses a steel tint or it would vanish. Class order: 0 green, 1 white, 2 black, 3 red stars.
  var FLAG_FILL = { green: '#007A3D', white: '#FFFFFF', black: '#0B0B0D', red: '#CE1126' };
  var FLAG_NODE = [[40, 190, 110], [245, 245, 248], [122, 131, 150], [236, 58, 72]];
  var FLAG_STROKE = ['#2FC57A', '#F2F2F5', '#8A93A6', '#F0505E'];
  var STARS_X = [0.3, 0.5, 0.7];   // star centres, fraction of the flag width
  var STAR_R = 0.4;                // star outer radius, fraction of the stripe height
  // Portrait frame (matches the hero portrait): dark mat, hairline gold border, gold corners.
  var FRAME_PAD = 0.035;           // mat width, fraction of the framed height / column width

  var SPRITE_PX = 24;
  var MIN_R = 0.95;            // minimum node radius in CSS px, never scaled below this
  var GLOW = 2.3;              // sprite diameter = radius * 2 * GLOW
  var EDGE_RADIUS = 22;        // neighbour search radius in data (760-wide) units
  var LOGO_EDGE_RADIUS = 14;   // per 320 units of logo width (scaled to the data)
  var MAX_LINKS = 3;
  var EDGE_ALPHA = 0.34;
  var TIERS = 4;
  var SETTLE_GATE = 0.9;       // edges gate on raw settle progress, never on visual alpha
  var MESH_DIM = 0.12;
  var PORTRAIT_SIDE = 'right';   // side of the flag the portrait sits on (wide screens)
  var FLAG_REL = 1;             // flag height relative to the portrait height (wide screens): equal, so the pair lines up
  var FW = 760, FH = FW * 2 / 3;   // flag node space (same scale as portrait data)
  var WAVE_K = Math.PI * 2 * 1.1, WAVE_W = 0.0022, WAVE_SLICES = 56;

  var canvas = overlay.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var caption = overlay.querySelector('.intro-caption');
  var bar = overlay.querySelector('.intro-progress span');

  var pendingHash = location.hash;
  var finished = false, handedOff = false, rafId = 0, t0 = 0, resizeTimer = 0;
  var photo = null, photoReady = false, logoImg = null, logoReady = false;

  var safetyTimer = setTimeout(function () { finish(true); }, SAFETY);
  var dataTimer = setTimeout(function () { if (!N) finish(true); }, DATA_TIMEOUT);
  var cta = overlay.querySelector('.intro-cta');
  if (cta && AFTER) cta.setAttribute('href', AFTER);
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.scrollTo(0, 0);

  // ---- state (allocated only after the data lands) ---------------------------------------
  var N = 0, W = 0, H = 0, headX = 0, headY = 0;
  var dx, dy, palIdx, lum;                          // portrait data space
  var fu, fv, flagCls;                              // flag space (fu,fv in FW x FH units)
  var angle, distF, delayA, delayB, wobA, wobF, wobP;
  var sx, sy, tx, ty, gx, gy, rad;                  // screen space (start, portrait, flag)
  var settle, flagGate, cx, cy;                     // per-frame
  var sprites = [], flagSprites = [], brandOf = [];
  var pEdges = null, fEdges = null;
  var flagCanvas = null, waveCanvas = null, nodeLayer = null, L = {};
  // logo act
  var LN = 0, LW = 0, LH = 0, ldx, ldy, lpal, lang, ldist, ldelay, lwobA, lwobF, lwobP;
  var lsx, lsy, ltx, lty, lcx, lcy, lsettle, lSprites = [], lStroke = [], lEdges = null;

  // ---- load ------------------------------------------------------------------------------
  function loadData() {
    var s = document.createElement('script');
    s.src = overlay.getAttribute('data-nodes');
    s.async = true;
    s.onload = function () {
      var d = window.__INTRO_NODES__;
      if (!d || finished) { finish(true); return; }
      clearTimeout(dataTimer);
      init(d);
    };
    s.onerror = function () { finish(true); };
    document.head.appendChild(s);

    photo = new Image();
    photo.decoding = 'async';
    photo.onload = function () { photoReady = true; };
    photo.onerror = function () { photoReady = false; };   // mesh simply holds; safety net still ends it
    photo.src = overlay.getAttribute('data-photo');

    var logoSrc = overlay.getAttribute('data-logo');
    if (logoSrc) {
      logoImg = new Image();
      logoImg.decoding = 'async';
      logoImg.onload = function () { logoReady = true; if (ended && N) render(T.holdEnd); };
      logoImg.src = logoSrc;
    }
  }

  function b64bytes(str) {
    var bin = atob(str), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function init(d) {
    N = d.n; W = d.w; H = d.h; headX = d.head[0]; headY = d.head[1];
    var pos = new Int16Array(b64bytes(d.pos).buffer);
    palIdx = b64bytes(d.pal);
    var lumB = b64bytes(d.lum);

    var F = function () { return new Float32Array(N); };
    dx = F(); dy = F(); lum = F(); fu = F(); fv = F(); flagCls = new Uint8Array(N);
    angle = F(); distF = F(); delayA = F(); delayB = F(); wobA = F(); wobF = F(); wobP = F();
    sx = F(); sy = F(); tx = F(); ty = F(); gx = F(); gy = F(); rad = F();
    settle = F(); flagGate = F(); cx = F(); cy = F();

    var q = d.q || 8, maxD = 0, i;
    for (i = 0; i < N; i++) {
      dx[i] = pos[i * 2] / q; dy[i] = pos[i * 2 + 1] / q; lum[i] = lumB[i] / 255;
      var hd = Math.hypot(dx[i] - headX, (dy[i] - headY) * 1.15);
      delayB[i] = hd; if (hd > maxD) maxD = hd;
    }
    var rnd = mulberry32(1337);
    assignFlagTargets(rnd);
    for (i = 0; i < N; i++) {
      // Flag: assembles left to right (hoist first). Portrait: face first, body outward.
      delayA[i] = T.fly + T.flagStagger * Math.min(1, (fu[i] / FW) * 0.85 + rnd() * 0.15);
      delayB[i] = T.morph + T.stagger * Math.min(1, (delayB[i] / maxD) * 0.9 + rnd() * 0.1);
      angle[i] = rnd() * Math.PI * 2;
      distF[i] = 0.75 + rnd() * 0.7;
      wobA[i] = 10 + rnd() * 26;
      wobF[i] = 7 + rnd() * 7;
      wobP[i] = rnd() * Math.PI * 2;
    }

    if (d.logo) initLogo(d.logo, rnd);
    buildPalette(d.palette);
    for (i = 0; i < FLAG_NODE.length; i++) flagSprites[i] = makeSprite(FLAG_NODE[i]);
    layout();
    caption.classList.add('is-live');
    t0 = performance.now();
    // Reduced motion (button mode only gets here): no animation, straight to the closing screen.
    // Also if the closing screen came up before the data arrived: draw the logo now under it.
    if (ended) { render(T.holdEnd); placeEndCaption(); return; }
    if (reduceMotion && BUTTON) { showEnd(); return; }
    rafId = requestAnimationFrame(frame);
    window.addEventListener('resize', onResize);
  }

  function initLogo(lg, rnd) {
    LN = lg.n; LW = lg.w; LH = lg.h;
    // positions: one byte per axis (scale lg.pq), or legacy Int16 at 1/q px
    var pos = lg.pq ? b64bytes(lg.pos) : new Int16Array(b64bytes(lg.pos).buffer);
    var q = lg.pq || lg.q || 8, i;
    lpal = b64bytes(lg.pal);
    var F = function () { return new Float32Array(LN); };
    ldx = F(); ldy = F(); lang = F(); ldist = F(); ldelay = F(); lwobA = F(); lwobF = F(); lwobP = F();
    lsx = F(); lsy = F(); ltx = F(); lty = F(); lcx = F(); lcy = F(); lsettle = F();
    var maxD = 0;
    for (i = 0; i < LN; i++) {
      ldx[i] = pos[i * 2] / q; ldy[i] = pos[i * 2 + 1] / q;
      ldelay[i] = Math.hypot(ldx[i] - LW / 2, ldy[i] - LH / 2);
      if (ldelay[i] > maxD) maxD = ldelay[i];
    }
    for (i = 0; i < LN; i++) {
      // centre (crescent + book) lands first, the calligraphy ring last
      ldelay[i] = T.logo + T.logoStagger * Math.min(1, (ldelay[i] / maxD) * 0.85 + rnd() * 0.15);
      lang[i] = rnd() * Math.PI * 2; ldist[i] = 0.2 + rnd() * 0.25;
      lwobA[i] = 6 + rnd() * 16; lwobF[i] = 7 + rnd() * 7; lwobP[i] = rnd() * Math.PI * 2;
    }
    lSprites = []; lStroke = [];
    for (var p = 0; p < lg.palette.length; p++) {
      var c = hexRgb(lg.palette[p]), m = Math.max(c[0], c[1], c[2]);
      if (m < 170) { var up = 170 / Math.max(m, 1); c = c.map(function (v) { return Math.min(255, Math.round(v * up)); }); }
      lSprites[p] = makeSprite(c);
      lStroke[p] = 'rgb(' + c.join(',') + ')';
    }
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---- flag ------------------------------------------------------------------------------
  // Paint the flag (stripes + stars) at width w. Used for both sampling and display.
  function star(g, x, y, R) {
    var r = R * 0.382;   // regular five-pointed star
    g.beginPath();
    for (var k = 0; k < 10; k++) {
      var a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r : R;
      if (k) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  }
  function paintFlag(g, w, h, sheen) {
    var sh = h / 3;
    g.fillStyle = FLAG_FILL.green; g.fillRect(0, 0, w, sh + 0.5);
    g.fillStyle = FLAG_FILL.white; g.fillRect(0, sh, w, sh + 0.5);
    g.fillStyle = FLAG_FILL.black; g.fillRect(0, sh * 2, w, h - sh * 2);
    g.fillStyle = FLAG_FILL.red;
    for (var i = 0; i < STARS_X.length; i++) star(g, w * STARS_X[i], sh * 1.5 + sh * 0.03, sh * STAR_R);
    if (sheen) {
      // Fabric sheen: soft diagonal light bands, so the black stripe still reads on a dark page.
      var lg = g.createLinearGradient(0, 0, w, h * 0.6);
      for (var k = 0; k <= 6; k++) lg.addColorStop(k / 6, 'rgba(255,255,255,' + (k % 2 ? 0.09 : 0) + ')');
      g.fillStyle = lg; g.fillRect(0, 0, w, h);
      var vg = g.createLinearGradient(0, 0, 0, h);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.18)');
      g.fillStyle = vg; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 1;
      g.strokeRect(0.5, 0.5, w - 1, h - 1);
    }
  }

  // Weighted sample of flag positions + colour classes, then match them to portrait nodes
  // by rank (top-to-bottom bands, left-to-right inside a band) so the morph flows smoothly.
  function assignFlagTargets(rnd) {
    var sw = 300, shh = 200, cv = document.createElement('canvas');
    cv.width = sw; cv.height = shh;
    var g = cv.getContext('2d');
    paintFlag(g, sw, shh, false);
    var px = g.getImageData(0, 0, sw, shh).data;
    var cum = new Float64Array(sw * shh), cls = new Uint8Array(sw * shh), acc = 0, i;
    for (i = 0; i < sw * shh; i++) {
      var r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2], c = 255, wgt = 0;
      if (r > 150 && gg < 90) { c = 3; wgt = 6; }                  // red stars: dense, so they read
      else if (gg > r + 40 && gg > b) { c = 0; wgt = 1; }          // green
      else if (r > 200 && gg > 200 && b > 200) { c = 1; wgt = 0.85; }
      else if (r < 50 && gg < 50 && b < 50) { c = 2; wgt = 0.95; }
      acc += wgt; cum[i] = acc; cls[i] = c;
    }
    var su = new Float32Array(N), sv = new Float32Array(N), sc = new Uint8Array(N);
    for (i = 0; i < N; i++) {
      var target = rnd() * acc, lo = 0, hi = cum.length - 1;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (cum[mid] < target) lo = mid + 1; else hi = mid; }
      su[i] = ((lo % sw) + rnd()) * (FW / sw);
      sv[i] = (((lo / sw) | 0) + rnd()) * (FH / shh);
      sc[i] = cls[lo];
    }
    var bands = 36, per = Math.ceil(N / bands);
    var byY = function (ys) { var o = []; for (var k = 0; k < N; k++) o.push(k); o.sort(function (a, b) { return ys[a] - ys[b]; }); return o; };
    var po = byY(dy), fo = byY(sv);
    for (var bi = 0; bi < bands; bi++) {
      var a = po.slice(bi * per, (bi + 1) * per).sort(function (m, n) { return dx[m] - dx[n]; });
      var f = fo.slice(bi * per, (bi + 1) * per).sort(function (m, n) { return su[m] - su[n]; });
      for (var j = 0; j < a.length; j++) { fu[a[j]] = su[f[j]]; fv[a[j]] = sv[f[j]]; flagCls[a[j]] = sc[f[j]]; }
    }
  }

  function renderFlagCanvas(fw, fh, dpr) {
    var pad = 2;
    flagCanvas = document.createElement('canvas');
    flagCanvas.width = Math.round((fw + pad * 2) * dpr);
    flagCanvas.height = Math.round((fh + pad * 2) * dpr);
    var g = flagCanvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    paintFlag(g, fw, fh, true);
    flagCanvas.pad = pad;
    flagCanvas.dpr = dpr;
    var m = Math.ceil(L.waveA + 2);
    waveCanvas = document.createElement('canvas');
    waveCanvas.width = flagCanvas.width;
    waveCanvas.height = Math.round((fh + pad * 2 + m * 2) * dpr);
    waveCanvas.ctx = waveCanvas.getContext('2d');
  }

  function wave(u, t) { return L.waveA * (u / FW) * Math.sin((u / FW) * WAVE_K - t * WAVE_W); }

  // Waving flag: vertical slices, each displaced by the same wave the nodes follow. Slices are
  // composited at full opacity into an offscreen buffer first, then blitted once with alpha,
  // so the slight slice overlap never shows as seams when the flag is semi-transparent.
  function drawFlag(t, alpha, scale) {
    if (alpha < 0.004) return;
    var pad = flagCanvas.pad, dpr = flagCanvas.dpr, m = Math.ceil(L.waveA + 2);
    var wc = waveCanvas, wg = waveCanvas.ctx;
    wg.setTransform(1, 0, 0, 1, 0, 0);
    wg.clearRect(0, 0, wc.width, wc.height);
    var sw = flagCanvas.width / WAVE_SLICES;
    for (var i = 0; i < WAVE_SLICES; i++) {
      var u = ((i + 0.5) / WAVE_SLICES) * FW;
      wg.drawImage(flagCanvas, i * sw, 0, sw + 1, flagCanvas.height, i * sw, (m + wave(u, t)) * dpr, sw + 1, flagCanvas.height);
    }
    var fw = (L.fw + pad * 2) * scale, fh = (L.fh + pad * 2 + m * 2) * scale;
    var x0 = L.fx - pad * scale - (L.fw * (scale - 1)) / 2;
    var y0 = L.fy - (pad + m) * scale - (L.fh * (scale - 1)) * 0.3;
    ctx.globalAlpha = alpha;
    ctx.drawImage(wc, x0, y0, fw, fh);
    ctx.globalAlpha = 1;
  }

  // ---- colour ----------------------------------------------------------------------------
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  function brandIndex(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = 0, hue = 0;
    if (mx !== mn) {
      var dd = mx - mn;
      s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      hue = mx === r ? ((g - b) / dd + (g < b ? 6 : 0)) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
      hue *= 60;
    }
    if ((hue < 45 || hue > 340) && s > 0.14 && l > 0.22 && l < 0.85) return SKIN;
    if (l >= 0.72) return 0;
    if (l >= 0.45) return 1;
    if (b > r + 0.03) return l >= 0.2 ? 2 : 3;
    return l >= 0.2 ? 1 : 4;
  }

  function buildPalette(pal) {
    sprites = []; brandOf = [];
    for (var p = 0; p < pal.length; p++) {
      var src = hexRgb(pal[p]), bi = brandIndex(src), br = hexRgb(BRAND[bi]);
      var c = [0, 1, 2].map(function (k) { return Math.round(br[k] * 0.72 + src[k] * 0.28); });
      var m = Math.max(c[0], c[1], c[2]);
      if (m < 150) { var up = 150 / Math.max(m, 1); c = c.map(function (v) { return Math.min(255, Math.round(v * up)); }); }
      brandOf[p] = bi;
      sprites[p] = makeSprite(c);
    }
  }

  function makeSprite(c) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = SPRITE_PX;
    var g = cv.getContext('2d'), r = SPRITE_PX / 2;
    var grd = g.createRadialGradient(r, r, 0, r, r, r);
    var rgb = c[0] + ',' + c[1] + ',' + c[2];
    grd.addColorStop(0, 'rgba(' + rgb + ',0.92)');
    grd.addColorStop(0.32, 'rgba(' + rgb + ',0.70)');
    grd.addColorStop(0.62, 'rgba(' + rgb + ',0.22)');
    grd.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
    return cv;
  }

  // ---- layout + edges ----------------------------------------------------------------------
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Flag and portrait sit side by side (portrait on PORTRAIT_SIDE), centred as one group at
    // 42% of the height. Narrow / tall screens stack them: flag on top, portrait below.
    var ccx = vw / 2, ccy = 0.42 * vh, far = Math.hypot(vw, vh) * 0.62;
    var aspect = W / H, s, pw, ph, ox, oy, fw, fh, fx, fy, pad = 0;
    var side = vw >= 700 && vw / vh >= 1.05;
    if (side) {
      var gap = Math.max(32, 0.045 * vw);
      // Portrait and flag share one height and one centre line, so they read as a tidy pair.
      var hp = Math.min(0.56 * vh, (0.86 * vw - gap) / (aspect + 1.5 * FLAG_REL));
      pad = Math.max(8, Math.round(FRAME_PAD * hp));   // framed portrait: outer height = hp
      ph = hp - 2 * pad; pw = ph * aspect; s = ph / H;
      fh = hp * FLAG_REL; fw = fh * 1.5;
      var left = (vw - (pw + 2 * pad + gap + fw)) / 2;
      if (PORTRAIT_SIDE === 'right') { fx = left; ox = left + fw + gap + pad; }
      else { ox = left + pad; fx = left + pw + 2 * pad + gap; }
      oy = ccy - ph / 2;
      fy = ccy - fh / 2;
    } else {
      // Stacked: flag on top, portrait below, both the same width and centred.
      var gapV = Math.max(18, 0.025 * vh);
      var colW = Math.min(0.84 * vw, 460);
      var fit = function (cw) { var p = Math.max(8, Math.round(FRAME_PAD * cw)), iw = cw - 2 * p; return { fw: cw, fh: cw * 2 / 3, pw: iw, ph: iw / aspect, p: p }; };
      var g = fit(colW);
      var room = 0.74 * vh;
      if (g.fh + gapV + g.ph + g.p * 2 > room) g = fit(colW * room / (g.fh + gapV + g.ph + g.p * 2));
      fw = g.fw; fh = g.fh; pw = g.pw; ph = g.ph; pad = g.p; s = ph / H;
      var top = ccy - (fh + gapV + ph + g.p * 2) / 2;
      fx = (vw - fw) / 2; fy = Math.max(56, top);
      ox = (vw - pw) / 2; oy = fy + fh + gapV + g.p;
    }
    L = { vw: vw, vh: vh, s: s, pw: pw, ph: ph, ox: ox, oy: oy, pad: pad, cx: ccx, cy: ccy, far: far,
          fw: fw, fh: fh, fx: fx, fy: fy, fs: fw / FW, waveA: 0.016 * fh };
    L.nodeGain = Math.max(0.55, Math.min(1, s * 1.25));
    L.lineW = Math.max(0.5, 0.75 * s);
    L.flagR = Math.max(MIN_R, L.fs * 1.45);

    for (var i = 0; i < N; i++) {
      tx[i] = ox + dx[i] * s; ty[i] = oy + dy[i] * s;
      gx[i] = fx + fu[i] * L.fs; gy[i] = fy + fv[i] * L.fs;
      var dist = far * distF[i];
      sx[i] = ccx + Math.cos(angle[i]) * dist; sy[i] = ccy + Math.sin(angle[i]) * dist;
      rad[i] = Math.max(MIN_R, s * (1.15 + 1.05 * lum[i]));
    }
    renderFlagCanvas(fw, fh, dpr);
    nodeLayer = null;   // cached settled-node layer is rebuilt for the new size

    // Logo act: centred where the portrait was. Each logo node starts where a portrait node is
    // at that moment of the dispersal (plus a little scatter), so the mesh visibly breaks up
    // and regathers into the logo.
    if (LN) {
      var S = Math.min((vw < 620 ? 0.8 : 0.62) * vw, 0.5 * vh, 440), ls = S / Math.max(LW, LH);
      L.ls = ls; L.lx = (vw - LW * ls) / 2; L.ly = ccy - (LH * ls) / 2;
      L.lcx = vw / 2; L.lcy = ccy;
      L.logoR = Math.max(MIN_R, ls * (LW / 320) * 1.5);   // sized per 320 logo units
      var k0 = clamp01(T.logoLead / T.outDur), push0 = k0 * k0 * k0 * far * 0.9;
      for (var li = 0; li < LN; li++) {
        ltx[li] = L.lx + ldx[li] * ls; lty[li] = L.ly + ldy[li] * ls;
        var j0 = Math.floor((li * N) / LN);
        var rx0 = tx[j0] - ccx, ry0 = ty[j0] - ccy, rl0 = Math.sqrt(rx0 * rx0 + ry0 * ry0) || 1;
        var ld = push0 + far * ldist[li] * 0.5;
        lsx[li] = tx[j0] + (rx0 / rl0) * ld + Math.cos(lang[li]) * 12;
        lsy[li] = ty[j0] + (ry0 / rl0) * ld + Math.sin(lang[li]) * 12;
      }
      lEdges = buildEdges(ldx, ldy, LN, LW, LH, LOGO_EDGE_RADIUS * (LW / 320), function (k) { return lpal[k]; }, lStroke.length);
    }
    var capTop = Math.max(oy + ph, fy + fh + L.waveA) + 22;
    caption.style.top = Math.round(Math.min(capTop, vh - caption.offsetHeight - 24)) + 'px';
    pEdges = buildEdges(dx, dy, N, W, H, EDGE_RADIUS, function (k) { return brandOf[palIdx[k]]; }, BRAND.length);
    fEdges = buildEdges(fu, fv, N, FW, FH, EDGE_RADIUS, function (k) { return flagCls[k]; }, FLAG_STROKE.length);
  }

  // Spatial hash with cells the size of the search radius; nearest-first, capped at MAX_LINKS.
  // Returns per-colour edge index arrays so each edge is touched a couple of times per frame.
  function buildEdges(px, py, N, w, h, r, colorOf, nColors) {
    var r2 = r * r;
    var cols = Math.ceil(w / r) + 1, rows = Math.ceil(h / r) + 1;
    var head = new Int32Array(cols * rows).fill(-1), next = new Int32Array(N), cellOf = new Int32Array(N), i;
    for (i = 0; i < N; i++) {
      var c = Math.min(cols - 1, Math.max(0, (px[i] / r) | 0)) + Math.min(rows - 1, Math.max(0, (py[i] / r) | 0)) * cols;
      cellOf[i] = c; next[i] = head[c]; head[c] = i;
    }
    var pa = [], pb = [], pd = [];
    for (i = 0; i < N; i++) {
      var ci = cellOf[i] % cols, cj = (cellOf[i] / cols) | 0;
      for (var oj = -1; oj <= 1; oj++) {
        var rj = cj + oj; if (rj < 0 || rj >= rows) continue;
        for (var oi = -1; oi <= 1; oi++) {
          var ri = ci + oi; if (ri < 0 || ri >= cols) continue;
          for (var j = head[ri + rj * cols]; j !== -1; j = next[j]) {
            if (j <= i) continue;
            var ddx = px[j] - px[i], ddy = py[j] - py[i], d2 = ddx * ddx + ddy * ddy;
            if (d2 < r2) { pa.push(i); pb.push(j); pd.push(d2); }
          }
        }
      }
    }
    var order = new Uint32Array(pd.length);
    for (i = 0; i < order.length; i++) order[i] = i;
    order.sort(function (a, b) { return pd[a] - pd[b]; });

    var deg = new Uint8Array(N), A = new Int32Array(N * MAX_LINKS), B = new Int32Array(N * MAX_LINKS), n = 0;
    for (i = 0; i < order.length; i++) {
      var k = order[i], a = pa[k], b = pb[k];
      if (deg[a] >= MAX_LINKS || deg[b] >= MAX_LINKS) continue;
      deg[a]++; deg[b]++; A[n] = a; B[n] = b; n++;
    }
    var counts = new Int32Array(nColors), fill = new Int32Array(nColors), byColor = [], buckets = [];
    for (i = 0; i < n; i++) counts[colorOf(A[i])]++;
    for (var c2 = 0; c2 < nColors; c2++) byColor[c2] = new Int32Array(counts[c2]);
    for (i = 0; i < n; i++) { var bc = colorOf(A[i]); byColor[bc][fill[bc]++] = i; }
    var maxC = Math.max.apply(null, counts);
    for (var t = 0; t < TIERS; t++) buckets[t] = new Int32Array(maxC);
    return { A: A, B: B, byColor: byColor, buckets: buckets };
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!N) return;
      if (ended) { layout(); render(T.holdEnd); placeEndCaption(); }
      else if (!finished) layout();
    }, 160);
  }

  // ---- frame -------------------------------------------------------------------------------
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }

  // Preview aid: ?introAt=6800 freezes the intro at that moment (ms) for checking a frame.
  var FREEZE = -1;
  try { var fz = new URLSearchParams(location.search).get('introAt'); if (fz !== null) FREEZE = +fz; } catch (e) {}
  function frame(now) {
    if (finished || ended) return;
    var t = FREEZE >= 0 ? FREEZE : now - t0;
    if (FREEZE >= 0) { render(t); rafId = requestAnimationFrame(frame); return; }
    // Button mode: the intro stops on the fully resolved logo and shows the closing screen.
    if (BUTTON && t >= T.holdEnd) { showEnd(); return; }
    render(t);
    if (t >= T.end) { finish(false); return; }
    rafId = requestAnimationFrame(frame);
  }

  // Closing screen (button mode): last logo frame stays, caption moves under the logo, the
  // progress bar gives way to the platform button. Nothing animates any more.
  function showEnd() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(rafId);
    clearTimeout(safetyTimer); clearTimeout(dataTimer);
    if (N) render(T.holdEnd);
    html.classList.add('intro-end');
    caption.classList.add('is-live');
    placeEndCaption();
  }

  function placeEndCaption() {
    var vh = window.innerHeight;
    var top = LN && L.ls ? L.ly + LH * L.ls + 28 : vh * 0.62;
    caption.style.top = Math.round(Math.max(16, Math.min(top, vh - caption.offsetHeight - 24))) + 'px';
  }

  function render(t) {
    var vw = L.vw, vh = L.vh;
    ctx.clearRect(0, 0, vw, vh);

    var k = clamp01((t - T.holdEnd) / T.handoff), kE = k * k * k;    // final hand-off (logo)
    if (k > 0 && !handedOff) {
      handedOff = true;
      if (FRAME) { showFrame(); html.classList.add('intro-handoff'); }
      else html.classList.add(AFTER ? 'intro-exit' : 'intro-handoff');
      if (!AFTER) announceDone();
    }
    var kOut = clamp01((t - T.out) / T.outDur);                       // flag + photo + mesh leave

    if (kOut < 1) drawActOne(t, vw, vh, kOut, kOut * kOut * kOut);
    if (LN && t > T.logo) drawLogo(t, k, kE);

    bar.style.transform = 'scaleX(' + clamp01(t / (BUTTON ? T.holdEnd : T.end)).toFixed(4) + ')';
  }

  // Framed portrait: dark green mat + hairline gold border + gold corner brackets, the same
  // look as the hero portrait frame. `a` is opacity, `sc` scales it about its centre.
  function drawFrame(a, sc) {
    if (a <= 0.003) return;
    var p = L.pad, w = (L.pw + 2 * p) * sc, h = (L.ph + 2 * p) * sc;
    var x = L.ox + L.pw / 2 - w / 2, y = L.oy + L.ph / 2 - h / 2;
    var c = Math.max(14, 0.075 * Math.min(w, h)), lw = Math.max(1.5, 0.004 * h);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 0.08 * h; ctx.shadowOffsetY = 0.03 * h;
    ctx.fillStyle = 'rgba(8,26,18,0.92)';
    ctx.fillRect(x, y, w, h);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(201,168,76,0.38)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.strokeStyle = 'rgba(201,168,76,0.22)';
    ctx.strokeRect(x + p - 0.5, y + p - 0.5, w - 2 * p + 1, h - 2 * p + 1);   // inner hairline
    ctx.strokeStyle = '#C9A84C'; ctx.lineWidth = lw; ctx.lineCap = 'square';
    var o = lw / 2;
    ctx.beginPath();
    ctx.moveTo(x + o, y + c); ctx.lineTo(x + o, y + o); ctx.lineTo(x + c, y + o);
    ctx.moveTo(x + w - c, y + o); ctx.lineTo(x + w - o, y + o); ctx.lineTo(x + w - o, y + c);
    ctx.moveTo(x + o, y + h - c); ctx.lineTo(x + o, y + h - o); ctx.lineTo(x + c, y + h - o);
    ctx.moveTo(x + w - c, y + h - o); ctx.lineTo(x + w - o, y + h - o); ctx.lineTo(x + w - o, y + h - c);
    ctx.stroke();
    ctx.restore();
  }

  // Act one: flag -> portrait -> photo in front of the flag, then all of it disperses
  // (k/kE here are the act-one dispersal, not the final hand-off).
  function drawActOne(t, vw, vh, k, kE) {
    var photoT = photoReady ? smooth((t - T.photo) / T.photoFade) : 0;

    // Solid flag: fades in under the nodes once they have assembled it.
    // The portrait now forms beside the flag, not over it, so the flag stays at full strength.
    var flagT = smooth((t - T.flagFill) / T.flagFillDur);
    var flagLevel = flagT * (1 - k);

    // Scan band: sweeps the portrait while it forms. Lighting only.
    var scanT = clamp01((t - T.morph) / (T.meshDone - T.morph));
    var scanOn = scanT > 0 && scanT < 1;
    var bandY = L.oy - 0.12 * L.ph + scanT * 1.24 * L.ph;
    var bandW = Math.max(18, 0.07 * L.ph), invBand = 1 / (bandW * bandW);
    var scanFade = Math.sin(Math.PI * scanT);

    var push = kE * L.far * 0.9;
    var meshAlpha = (1 - (1 - MESH_DIM) * photoT) * (1 - k) * L.nodeGain;

    // positions + settle progress (two legs: start -> flag, flag -> portrait)
    for (var i = 0; i < N; i++) {
      var pA = clamp01((t - delayA[i]) / T.flagFlight), eA = 1 - (1 - pA) * (1 - pA) * (1 - pA);
      var pB = clamp01((t - delayB[i]) / T.flight), eB = 1 - (1 - pB) * (1 - pB) * (1 - pB);
      var flx = gx[i], fly = gy[i] + wave(fu[i], t);
      var x0, y0, x1, y1, e, p, amp;
      if (eB <= 0) { x0 = sx[i]; y0 = sy[i]; x1 = flx; y1 = fly; e = eA; p = pA; amp = 1; }
      else { x0 = flx; y0 = fly; x1 = tx[i]; y1 = ty[i]; e = eB; p = pB; amp = 0.6; }
      var x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
      if (e < 1 && p > 0) {                           // wobble decays as it lands
        var wob = amp * wobA[i] * (1 - e) * (1 - e) * Math.sin(p * wobF[i] + wobP[i]);
        var ax = x1 - x0, ay = y1 - y0, al = Math.sqrt(ax * ax + ay * ay) || 1;
        x += (-ay / al) * wob; y += (ax / al) * wob;
      }
      if (push > 0) {
        var rx = tx[i] - L.cx, ry = ty[i] - L.cy, rl = Math.sqrt(rx * rx + ry * ry) || 1;
        x += (rx / rl) * push; y += (ry / rl) * push;
      }
      cx[i] = x; cy[i] = y;
      settle[i] = eB;                                  // raw settle progress (portrait edges)
      flagGate[i] = eB > 0 ? 0 : eA;                   // flag edges drop as soon as a node leaves
    }

    drawFlag(t, flagLevel, 1 + 0.06 * k);

    // Frame: fades in while the portrait forms, so the mesh assembles inside it.
    var frameT = smooth((t - T.morph) / (T.meshDone - T.morph));
    if (frameT > 0) drawFrame(frameT * (1 - k), 1 + 0.06 * k);

    // edges: gated on settle progress only, batched by colour x alpha tier
    var flagEdgeGain = EDGE_ALPHA * 1.1 * (1 - 0.55 * flagT) * (1 - smooth((t - T.morph) / 350));
    if (flagEdgeGain > 0.004) drawEdges(fEdges, FLAG_STROKE, flagGate, flagEdgeGain, Math.max(0.5, 0.75 * L.fs), cx, cy);
    var edgeGain = EDGE_ALPHA * (1 - photoT) * (1 - k);
    if (edgeGain > 0.004 && t > T.morph) drawEdges(pEdges, BRAND, settle, edgeGain, L.lineW, cx, cy);

    // photo (full picture with its background, inside the frame): scales up ~6% with the
    // frame while fading during hand-off
    if (photoT > 0) {
      var ps = 1 + 0.06 * k, pw = L.pw * ps, ph = L.ph * ps;
      ctx.save();
      ctx.globalAlpha = photoT * (1 - k);
      var px0 = L.ox - (pw - L.pw) / 2, py0 = L.oy - (ph - L.ph) / 2;
      ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
      ctx.drawImage(photo, px0, py0, pw, ph);
      ctx.restore();
    }

    // nodes: additive bloom. Crossfade flag tint -> portrait tint while a node travels.
    var flagNodeDim = (1 - 0.6 * flagT) * L.nodeGain * (1 - k);
    // Once the portrait mesh has settled (and until dispersal) its nodes are static: paint them
    // once into a cached layer and blit that, instead of ~3,300 sprite draws per frame.
    if (t >= T.meshDone && k === 0) {
      if (!nodeLayer) paintNodeLayer();
      if (meshAlpha > 0.003) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = meshAlpha;
        ctx.drawImage(nodeLayer, 0, 0, vw, vh);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    } else if (meshAlpha > 0.003 || flagNodeDim > 0.003) {
      ctx.globalCompositeOperation = 'lighter';
      var fr = L.flagR;
      // One draw per node: flag tint for the first half of the flight to the portrait, portrait
      // tint for the second half (the swap happens mid-flight, where motion hides it).
      for (var j = 0; j < N; j++) {
        var eb = settle[j], a, r = fr + (rad[j] - fr) * eb, spr;
        if (eb < 0.5) {
          var ea = eb > 0 ? 1 : flagGate[j];
          a = (0.18 + 0.82 * ea) * 0.85 * flagNodeDim * (1 - eb * 0.6);
          spr = flagSprites[flagCls[j]];
        } else {
          a = (0.18 + 0.82 * eb) * (0.55 + 0.45 * lum[j]);
          if (scanOn) {
            var by = cy[j] - bandY, boost = Math.exp(-by * by * invBand) * scanFade;
            a += boost * 0.9; r *= 1 + 0.6 * boost;
          }
          a *= meshAlpha;
          spr = sprites[palIdx[j]];
        }
        if (a < 0.01) continue;
        ctx.globalAlpha = a > 1 ? 1 : a;
        var dsz = r * 2 * GLOW;
        ctx.drawImage(spr, cx[j] - dsz / 2, cy[j] - dsz / 2, dsz, dsz);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    if (scanOn) drawScan(bandY, scanFade);
  }

  // Logo act: nodes regather into the woven logo, then the logo image resolves out of them.
  function drawLogo(t, k, kE) {
    var imgT = logoReady ? smooth((t - T.logoImg) / T.logoFade) : 0;
    var push = kE * L.far * 0.9, i;
    for (i = 0; i < LN; i++) {
      var p = clamp01((t - ldelay[i]) / T.logoFlight), e = 1 - (1 - p) * (1 - p) * (1 - p);
      var x0 = lsx[i], y0 = lsy[i], x1 = ltx[i], y1 = lty[i];
      var x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e;
      if (e < 1 && p > 0) {
        var wob = lwobA[i] * (1 - e) * (1 - e) * Math.sin(p * lwobF[i] + lwobP[i]);
        var ax = x1 - x0, ay = y1 - y0, al = Math.sqrt(ax * ax + ay * ay) || 1;
        x += (-ay / al) * wob; y += (ax / al) * wob;
      }
      if (push > 0) {
        var rx = x1 - L.lcx, ry = y1 - L.lcy, rl = Math.sqrt(rx * rx + ry * ry) || 1;
        x += (rx / rl) * push; y += (ry / rl) * push;
      }
      lcx[i] = x; lcy[i] = y; lsettle[i] = e;
    }

    var eg = EDGE_ALPHA * 1.15 * (1 - imgT) * (1 - k);
    if (eg > 0.004) drawEdges(lEdges, lStroke, lsettle, eg, Math.max(0.5, 0.9 * L.ls * (LW / 320)), lcx, lcy);

    if (imgT > 0) {
      var sc = 1 + 0.06 * k, w = LW * L.ls * sc, h = LH * L.ls * sc;
      ctx.globalAlpha = imgT * (1 - k);
      ctx.drawImage(logoImg, L.lcx - w / 2, L.lcy - h / 2, w, h);
      ctx.globalAlpha = 1;
    }

    var na = (1 - imgT) * (1 - k);   // nodes hand over fully, so the logo stays crisp
    if (na > 0.004) {
      ctx.globalCompositeOperation = 'lighter';
      var r = L.logoR, dsz = r * 2 * GLOW;
      for (i = 0; i < LN; i++) {
        if (t < ldelay[i]) continue;
        ctx.globalAlpha = (0.18 + 0.82 * lsettle[i]) * 0.95 * na;
        ctx.drawImage(lSprites[lpal[i]], lcx[i] - dsz / 2, lcy[i] - dsz / 2, dsz, dsz);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // Settled portrait nodes at full strength (meshAlpha is applied when the layer is blitted).
  function paintNodeLayer() {
    nodeLayer = document.createElement('canvas');
    nodeLayer.width = canvas.width; nodeLayer.height = canvas.height;
    var g = nodeLayer.getContext('2d'), dpr = canvas.width / L.vw;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'lighter';
    for (var j = 0; j < N; j++) {
      g.globalAlpha = 0.55 + 0.45 * lum[j];
      var dsz = rad[j] * 2 * GLOW;
      g.drawImage(sprites[palIdx[j]], tx[j] - dsz / 2, ty[j] - dsz / 2, dsz, dsz);
    }
  }

  function drawEdges(set, colors, gate, gain, lineW, X, Y) {
    var A = set.A, B = set.B, bk = set.buckets, span = 1 - SETTLE_GATE;
    ctx.lineWidth = lineW;
    for (var c = 0; c < colors.length; c++) {
      var list = set.byColor[c], n0 = 0, n1 = 0, n2 = 0, n3 = 0, b0 = bk[0], b1 = bk[1], b2 = bk[2], b3 = bk[3];
      for (var q = 0; q < list.length; q++) {
        var ei = list[q], sa = gate[A[ei]], sb = gate[B[ei]];
        var sm = sa < sb ? sa : sb;
        if (sm <= SETTLE_GATE) continue;
        var f = (sm - SETTLE_GATE) / span;            // 0..1 fade-in with settle progress
        var tier = f >= 0.999 ? 3 : (f * TIERS) | 0;
        if (tier === 0) b0[n0++] = ei; else if (tier === 1) b1[n1++] = ei; else if (tier === 2) b2[n2++] = ei; else b3[n3++] = ei;
      }
      ctx.strokeStyle = colors[c];
      strokeTier(A, B, b0, n0, gain * 0.25, X, Y);
      strokeTier(A, B, b1, n1, gain * 0.5, X, Y);
      strokeTier(A, B, b2, n2, gain * 0.75, X, Y);
      strokeTier(A, B, b3, n3, gain, X, Y);
    }
    ctx.globalAlpha = 1;
  }

  function strokeTier(A, B, bucket, n, alpha, X, Y) {
    if (!n || alpha < 0.004) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var e = bucket[i], a = A[e], b = B[e];
      ctx.moveTo(X[a], Y[a]); ctx.lineTo(X[b], Y[b]);
    }
    ctx.stroke();
  }

  // HUD scan band: a soft glow, a hairline, and corner ticks at the portrait edges.
  function drawScan(y, fade) {
    var x0 = L.ox - 0.06 * L.pw, x1 = L.ox + 1.06 * L.pw, h = Math.max(14, 0.05 * L.ph);
    var g = ctx.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, 'rgba(212,175,55,0)');
    g.addColorStop(0.5, 'rgba(212,175,55,0.10)');
    g.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.globalAlpha = fade;
    ctx.fillStyle = g;
    ctx.fillRect(x0, y - h, x1 - x0, h * 2);
    var lg = ctx.createLinearGradient(x0, 0, x1, 0);
    lg.addColorStop(0, 'rgba(229,210,154,0)');
    lg.addColorStop(0.15, 'rgba(229,210,154,0.55)');
    lg.addColorStop(0.85, 'rgba(229,210,154,0.55)');
    lg.addColorStop(1, 'rgba(229,210,154,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(x0, y - 0.5, x1 - x0, 1);
    ctx.fillStyle = 'rgba(229,210,154,0.8)';
    ctx.fillRect(x0, y - 4, 1, 8); ctx.fillRect(x1 - 1, y - 4, 1, 8);
    ctx.fillRect(x0, y - 0.5, 10, 1); ctx.fillRect(x1 - 10, y - 0.5, 10, 1);
    ctx.globalAlpha = 1;
  }

  // ---- end -----------------------------------------------------------------------------------
  function finish(early) {
    // Button mode never leaves the page on its own: the safety net and a failed load both
    // land on the closing screen (with the logo if the data arrived).
    if (BUTTON) { if (N && !ended) { t0 = performance.now() - T.holdEnd; } showEnd(); return; }
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    clearTimeout(safetyTimer); clearTimeout(dataTimer); clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    if (FRAME) showFrame();
    if (AFTER && !FRAME) {
      // Keep the backdrop up (no flash of an empty page) and go straight to the platform.
      html.classList.add('intro-exit');
      if (early) { canvas.style.transition = 'opacity .35s ease'; canvas.style.opacity = '0'; setTimeout(goAfter, 350); }
      else goAfter();
      return;
    }
    html.classList.add('intro-handoff');
    announceDone();
    var cleanup = function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      html.classList.remove('intro-active', 'intro-handoff');
      try { delete window.__INTRO_NODES__; } catch (e) { window.__INTRO_NODES__ = undefined; }
      // Scrolling was locked during the intro: re-apply any #section deep link now.
      if (pendingHash && pendingHash.length > 1) {
        var el = null;
        try { el = document.querySelector(pendingHash); } catch (e) {}
        if (el) el.scrollIntoView();
      }
    };
    if (early) { overlay.classList.add('is-leaving'); setTimeout(cleanup, 600); }
    else cleanup();
  }


  loadData();
})();
