/* pixel-hero.js — procedural animated pixel-art hero scene.
   Peaceful dusk landscape (sky, moon, clouds, hills, lake, trees, swing,
   falling leaves, fireflies) with an integrated code window. Every colour
   comes from the site palette: #7741CF #00A8E0 #9DB2EB #003459 #14BAC4
   (alpha tints of those five only). Rendered to a small buffer and upscaled
   with image-rendering: pixelated for the retro look. */
(function () {
  "use strict";

  var canvas = document.getElementById("pixel-canvas");
  if (!canvas || !canvas.getContext) return;

  var W = 480, H = 270;
  canvas.width = W;
  canvas.height = H;
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  var NAVY = "#003459", PURPLE = "#7741CF", CYAN = "#00A8E0", SOFT = "#9DB2EB", TEAL = "#14BAC4";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var perfMode = document.documentElement.hasAttribute("data-perf-mode") ||
                 document.documentElement.hasAttribute("data-marie-kondo");

  /* deterministic pseudo-random */
  function rand(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  var stars = [];
  for (var i = 0; i < 70; i++) {
    stars.push({ x: rand(i) * W, y: rand(i + 100) * H * 0.42, s: rand(i + 200) > 0.8 ? 2 : 1, p: rand(i + 300) * 6.28 });
  }

  var clouds = [];
  for (var c = 0; c < 4; c++) {
    clouds.push({ x: rand(c + 11) * W, y: 18 + rand(c + 22) * 60, w: 40 + rand(c + 33) * 50, sp: 2 + rand(c + 44) * 4 });
  }

  var leaves = [];
  for (var l = 0; l < 16; l++) {
    leaves.push({
      x: rand(l + 55) * W, y: rand(l + 66) * H,
      sp: 6 + rand(l + 77) * 10, sway: 6 + rand(l + 88) * 14, ph: rand(l + 99) * 6.28,
      col: [PURPLE, CYAN, SOFT, TEAL][l % 4]
    });
  }

  var fireflies = [];
  for (var f = 0; f < 12; f++) {
    fireflies.push({ x: 30 + rand(f + 7) * (W - 60), y: H * 0.55 + rand(f + 17) * H * 0.3, ph: rand(f + 27) * 6.28, sp: 0.4 + rand(f + 37) * 0.8 });
  }

  var SNIPPETS = [
    'const me = {\n  name: "Your Name",\n  field: "Computer Science",\n  loves: "building things"\n};',
    'function hireMe() {\n  return skills.map(practice)\n    .filter(p => p.ships);\n}',
    'while (true) {\n  learn();\n  build();\n  ship();\n}'
  ];

  function drawSky(t) {
    var g = ctx.createLinearGradient(0, 0, 0, H * 0.66);
    g.addColorStop(0, NAVY);
    g.addColorStop(0.55, PURPLE);
    g.addColorStop(1, CYAN);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.66 + 1);

    /* stars */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.p));
      ctx.fillStyle = "rgba(157,178,235," + a.toFixed(3) + ")";
      ctx.fillRect(s.x | 0, s.y | 0, s.s, s.s);
    }

    /* moon with halo */
    var mx = W * 0.72, my = H * 0.26, mr = 24;
    var halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 2.6);
    halo.addColorStop(0, "rgba(20,186,196,0.55)");
    halo.addColorStop(0.5, "rgba(119,65,207,0.25)");
    halo.addColorStop(1, "rgba(119,65,207,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    ctx.fillStyle = TEAL;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.284); ctx.fill();
    ctx.fillStyle = "rgba(0,52,89,0.35)";
    ctx.beginPath(); ctx.arc(mx - 7, my - 5, 5, 0, 6.284); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 6, my + 8, 3.5, 0, 6.284); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 9, my - 9, 2.5, 0, 6.284); ctx.fill();

    /* clouds */
    ctx.fillStyle = "rgba(157,178,235,0.5)";
    for (var c = 0; c < clouds.length; c++) {
      var cl = clouds[c];
      var cx = ((cl.x + t * cl.sp) % (W + cl.w)) - cl.w;
      var cy = cl.y;
      ctx.fillRect(cx, cy, cl.w, 6);
      ctx.fillRect(cx + cl.w * 0.2, cy - 4, cl.w * 0.5, 5);
      ctx.fillRect(cx + cl.w * 0.45, cy + 6, cl.w * 0.4, 4);
    }
  }

  function drawHills() {
    var horizon = H * 0.62;
    /* far hills */
    ctx.fillStyle = "rgba(0,52,89,0.85)";
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (var x = 0; x <= W; x += 16) {
      ctx.lineTo(x, horizon - 14 - Math.sin(x * 0.02 + 1) * 12 - rand(x) * 6);
    }
    ctx.lineTo(W, horizon + 2); ctx.lineTo(0, horizon + 2); ctx.closePath(); ctx.fill();
    /* near bank */
    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, horizon + 18);
    for (var x2 = 0; x2 <= W; x2 += 20) {
      ctx.lineTo(x2, horizon + 14 + Math.sin(x2 * 0.03) * 5);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }

  function drawLake(t) {
    var top = H * 0.66, bottom = H * 0.88;
    var g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(0,168,224,0.55)");
    g.addColorStop(0.4, "rgba(0,52,89,0.9)");
    g.addColorStop(1, NAVY);
    ctx.fillStyle = g;
    ctx.fillRect(0, top, W, bottom - top);

    /* moon reflection: wobbling vertical dashes */
    var mx = W * 0.72;
    for (var y = top + 4; y < bottom; y += 5) {
      var wob = Math.sin(t * 1.6 + y * 0.35) * 4;
      var w = 10 + (y - top) * 0.25;
      ctx.fillStyle = "rgba(20,186,196," + (0.5 - (y - top) / (bottom - top) * 0.35).toFixed(3) + ")";
      ctx.fillRect(mx - w / 2 + wob, y, w, 2);
    }
    /* shimmer lines */
    for (var i = 0; i < 26; i++) {
      var yy = top + rand(i + 5) * (bottom - top);
      var xx = (rand(i + 15) * W + t * (4 + rand(i + 25) * 8)) % (W + 40) - 20;
      var len = 8 + rand(i + 35) * 22;
      ctx.fillStyle = i % 3 === 0 ? "rgba(0,168,224,0.5)" : (i % 3 === 1 ? "rgba(20,186,196,0.4)" : "rgba(157,178,235,0.35)");
      ctx.fillRect(xx, yy, len, 1);
    }
  }

  function drawTree(x, baseY, scale, sway, t) {
    ctx.fillStyle = NAVY;
    ctx.fillRect(x - 2 * scale, baseY - 26 * scale, 4 * scale, 26 * scale);
    var ox = Math.round(Math.sin(t * 0.9 + x) * sway);
    /* canopy: stacked pixel rects, teal with purple shadow side */
    ctx.fillStyle = TEAL;
    ctx.fillRect(x - 14 * scale + ox, baseY - 52 * scale, 28 * scale, 14 * scale);
    ctx.fillRect(x - 18 * scale + ox, baseY - 42 * scale, 36 * scale, 12 * scale);
    ctx.fillRect(x - 10 * scale + ox, baseY - 60 * scale, 20 * scale, 10 * scale);
    ctx.fillStyle = "rgba(0,52,89,0.45)";
    ctx.fillRect(x + 4 * scale + ox, baseY - 52 * scale, 10 * scale, 14 * scale);
    ctx.fillRect(x + 8 * scale + ox, baseY - 42 * scale, 10 * scale, 12 * scale);
    ctx.fillStyle = "rgba(157,178,235,0.5)";
    ctx.fillRect(x - 12 * scale + ox, baseY - 58 * scale, 8 * scale, 4 * scale);
  }

  function drawSwing(x, baseY, t) {
    /* branch */
    ctx.fillStyle = NAVY;
    ctx.fillRect(x - 40, baseY - 58, 44, 4);
    var ang = Math.sin(t * 0.8) * 0.28;
    var px = x + 14, py = baseY - 56;
    var len = 30;
    var ex = px + Math.sin(ang) * len, ey = py + Math.cos(ang) * len;
    ctx.strokeStyle = SOFT;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(ex - 6, ey); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 6, py); ctx.lineTo(ex + 6, ey); ctx.stroke();
    ctx.fillStyle = PURPLE;
    ctx.fillRect(ex - 9, ey, 18, 3);
  }

  function drawCodeWindow(t, typing) {
    var wx = W - 178, wy = 20, ww = 164, wh = 96;
    /* frame */
    ctx.fillStyle = "rgba(0,32,58,0.92)";
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = SOFT;
    ctx.lineWidth = 1;
    ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
    /* title bar */
    ctx.fillStyle = "rgba(157,178,235,0.25)";
    ctx.fillRect(wx + 1, wy + 1, ww - 2, 11);
    ctx.fillStyle = PURPLE; ctx.fillRect(wx + 5, wy + 4, 4, 4);
    ctx.fillStyle = CYAN; ctx.fillRect(wx + 12, wy + 4, 4, 4);
    ctx.fillStyle = TEAL; ctx.fillRect(wx + 19, wy + 4, 4, 4);
    ctx.fillStyle = SOFT;
    ctx.font = "6px monospace";
    ctx.fillText("hello.js", wx + 30, wy + 9);

    /* code lines with typing reveal */
    var snippet = SNIPPETS[typing.snippet];
    var chars = Math.floor(typing.progress);
    var text = snippet.slice(0, chars);
    ctx.font = "7px monospace";
    var lines = text.split("\n");
    var colors = { kw: TEAL, str: CYAN, base: SOFT, pn: "rgba(157,178,235,0.7)" };
    for (var i = 0; i < lines.length && i < 9; i++) {
      var line = lines[i];
      var x = wx + 7;
      var y = wy + 22 + i * 8;
      /* naive syntax colouring per token */
      var tokens = line.split(/("[^"]*")/);
      for (var k = 0; k < tokens.length; k++) {
        var tok = tokens[k];
        if (!tok) continue;
        if (tok[0] === '"') ctx.fillStyle = colors.str;
        else if (/^(const|function|return|while|let|if|new)\b/.test(tok)) ctx.fillStyle = colors.kw;
        else ctx.fillStyle = colors.base;
        ctx.fillText(tok, x, y);
        x += ctx.measureText(tok).width;
      }
    }
    /* caret */
    if (Math.floor(t * 2) % 2 === 0) {
      var lastLine = lines[lines.length - 1] || "";
      ctx.fillStyle = CYAN;
      ctx.fillRect(wx + 7 + ctx.measureText(lastLine).width, wy + 15 + (lines.length - 1) * 8, 4, 7);
    }
  }

  function drawParticles(t) {
    /* falling leaves */
    for (var i = 0; i < leaves.length; i++) {
      var lf = leaves[i];
      var y = (lf.y + t * lf.sp) % (H + 10) - 5;
      var x = lf.x + Math.sin(t * 1.2 + lf.ph) * lf.sway;
      ctx.fillStyle = lf.col;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x | 0, y | 0, 3, 2);
      ctx.globalAlpha = 1;
    }
    /* fireflies */
    for (var f = 0; f < fireflies.length; f++) {
      var ff = fireflies[f];
      var a = Math.max(0, Math.sin(t * ff.sp * 2 + ff.ph));
      if (a < 0.15) continue;
      ctx.fillStyle = "rgba(20,186,196," + a.toFixed(3) + ")";
      ctx.fillRect(ff.x + Math.sin(t * ff.sp + ff.ph) * 8, ff.y + Math.cos(t * ff.sp * 0.7 + ff.ph) * 5, 2, 2);
      ctx.fillStyle = "rgba(157,178,235," + (a * 0.4).toFixed(3) + ")";
      ctx.fillRect(ff.x - 1 + Math.sin(t * ff.sp + ff.ph) * 8, ff.y - 1 + Math.cos(t * ff.sp * 0.7 + ff.ph) * 5, 4, 4);
    }
  }

  function drawVignette() {
    var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, "rgba(0,52,89,0)");
    g.addColorStop(1, "rgba(0,32,58,0.55)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  var typing = { snippet: 0, progress: 0 };

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    drawSky(t);
    drawHills();
    drawLake(t);
    /* trees on the near bank */
    var bankY = H * 0.88;
    drawTree(52, bankY, 1.15, 2, t);
    drawTree(96, bankY + 4, 0.8, 1.5, t + 1);
    drawTree(W - 70, bankY, 1.0, 2, t + 2);
    drawSwing(120, bankY - 6, t);
    drawParticles(t);
    /* code window typing state */
    var cycle = 9; /* seconds per snippet */
    var inCycle = t % (cycle * SNIPPETS.length);
    typing.snippet = Math.floor(inCycle / cycle) % SNIPPETS.length;
    typing.progress = Math.min(SNIPPETS[typing.snippet].length, (inCycle % cycle) * 14);
    drawCodeWindow(t, typing);
    drawVignette();
  }

  if (reduceMotion || perfMode) {
    frame(3.2); /* one static, fully-drawn frame */
    return;
  }

  var raf = 0;
  var start = performance.now();
  var lastT = 0;
  function loop(now) {
    lastT = (now - start) / 1000;
    frame(lastT);
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      start = performance.now() - lastT * 1000;
      raf = requestAnimationFrame(loop);
    }
  });
  raf = requestAnimationFrame(loop);
})();
