'use strict';
/* Zonefall procedural art: terrain, props, cover and animated fighters.
   Everything here is drawn with canvas paths, gradients and seeded noise.
   No photographs and no sprite sheets. */
(function () {
  const ZFArt = {};
  window.ZFArt = ZFArt;

  // ---------- colour helpers ----------
  function rgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = rgb(hex);
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
    return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return '#' + [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join('');
  }
  function alpha(hex, a) {
    const [r, g, b] = rgb(hex);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }
  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  ZFArt.shade = shade;
  ZFArt.mix = mix;
  ZFArt.alpha = alpha;

  // ---------- terrain ----------
  function blob(f, x, y, rad, color, a) {
    const g = f.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, alpha(color, a));
    g.addColorStop(0.65, alpha(color, a * 0.45));
    g.addColorStop(1, alpha(color, 0));
    f.fillStyle = g;
    f.beginPath();
    f.arc(x, y, rad, 0, 6.2832);
    f.fill();
  }

  function lift(st) {
    const s = st.style;
    if (GRASSY[s]) return mix(st.ground, '#7d9a55', 0.42);
    if (SNOWY[s]) return mix(st.ground, '#dceaf2', 0.35);
    if (s === 'desert') return mix(st.ground, '#e0bd82', 0.3);
    if (s === 'lava') return mix(st.ground, '#6b3a35', 0.3);
    if (s === 'crystal') return mix(st.ground, '#6a6d9a', 0.28);
    if (s === 'ruins') return mix(st.ground, '#8e8b76', 0.3);
    if (s === 'swamp') return mix(st.ground, '#5d7a55', 0.35);
    return mix(st.ground, '#7e8b96', 0.22);
  }

  const GRASSY = { forest: 1, swamp: 1, coast: 1 };
  const SNOWY = { snow: 1 };
  const ROCKY = { lava: 1, crystal: 1, ruins: 1, desert: 1 };

  function paintBase(f, W, H, st, r) {
    const base = lift(st);
    const g = f.createLinearGradient(0, 0, W * 0.7, H);
    g.addColorStop(0, shade(base, 0.2));
    g.addColorStop(0.55, base);
    g.addColorStop(1, shade(base, -0.2));
    f.fillStyle = g;
    f.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const c = r() < 0.5 ? shade(base, -0.14) : shade(base, 0.14);
      blob(f, r() * W, r() * H, 120 + r() * 420, c, 0.16);
    }
  }

  function tufts(f, W, H, r, colors, count, size) {
    for (let i = 0; i < count; i++) {
      const x = r() * W, y = r() * H;
      const c = colors[(r() * colors.length) | 0];
      f.strokeStyle = c;
      f.lineWidth = 1 + r() * 1.4;
      f.beginPath();
      const blades = 2 + ((r() * 3) | 0);
      for (let b = 0; b < blades; b++) {
        const a = -1.9 + r() * 1.2;
        const len = size * (0.5 + r());
        f.moveTo(x + b * 1.6, y);
        f.lineTo(x + b * 1.6 + Math.cos(a) * len, y + Math.sin(a) * len);
      }
      f.stroke();
    }
  }

  function stones(f, W, H, r, base, count, maxR) {
    for (let i = 0; i < count; i++) {
      const x = r() * W, y = r() * H, rad = 1.5 + r() * maxR;
      f.fillStyle = alpha(shade(base, -0.35), 0.5);
      f.beginPath();
      f.ellipse(x + 1, y + 1.5, rad, rad * 0.8, r() * 3, 0, 6.2832);
      f.fill();
      f.fillStyle = alpha(shade(base, 0.22), 0.75);
      f.beginPath();
      f.ellipse(x, y, rad, rad * 0.8, r() * 3, 0, 6.2832);
      f.fill();
    }
  }

  function cracks(f, W, H, r, color, count, width) {
    f.strokeStyle = color;
    f.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      let x = r() * W, y = r() * H, a = r() * 6.2832;
      f.lineWidth = width * (0.5 + r());
      f.beginPath();
      f.moveTo(x, y);
      const steps = 3 + ((r() * 5) | 0);
      for (let s = 0; s < steps; s++) {
        a += (r() - 0.5) * 1.5;
        x += Math.cos(a) * (12 + r() * 40);
        y += Math.sin(a) * (12 + r() * 40);
        f.lineTo(x, y);
      }
      f.stroke();
    }
    f.lineCap = 'butt';
  }

  function paintStyleTexture(f, W, H, st, r) {
    const style = st.style;
    if (GRASSY[style]) {
      const base = lift(st);
      const greens = [shade(base, 0.18), shade(base, 0.34), shade(base, -0.2), st.accent, mix(base, '#cfe07a', 0.5)];
      tufts(f, W, H, r, greens, 9000, 8);
      for (let i = 0; i < 220; i++) blob(f, r() * W, r() * H, 40 + r() * 120, r() < 0.55 ? shade(base, 0.3) : shade(base, -0.28), 0.2);
      if (style === 'swamp') {
        for (let i = 0; i < 40; i++) {
          const x = r() * W, y = r() * H, rad = 40 + r() * 130;
          f.fillStyle = alpha('#20302c', 0.75);
          f.beginPath();
          f.ellipse(x, y, rad, rad * 0.65, r() * 3, 0, 6.2832);
          f.fill();
          f.strokeStyle = alpha('#7fb7a0', 0.35);
          f.lineWidth = 2;
          f.beginPath();
          f.ellipse(x - rad * 0.1, y - rad * 0.1, rad * 0.7, rad * 0.42, r() * 3, 3.3, 5.9);
          f.stroke();
        }
      }
      if (style === 'coast') {
        for (let i = 0; i < 26; i++) blob(f, r() * W, r() * H, 60 + r() * 160, '#c9d8a0', 0.16);
      }
      stones(f, W, H, r, st.ground, 90, 5);
    } else if (SNOWY[style]) {
      for (let i = 0; i < 700; i++) {
        const x = r() * W, y = r() * H, rad = 30 + r() * 110;
        f.fillStyle = alpha(r() < 0.5 ? '#ffffff' : '#9fc0cf', 0.1 + r() * 0.12);
        f.beginPath();
        f.ellipse(x, y, rad, rad * 0.55, r() * 3, 0, 6.2832);
        f.fill();
      }
      for (let i = 0; i < 60; i++) {
        const x = r() * W, y = r() * H, rad = 26 + r() * 70;
        f.fillStyle = alpha('#8fc3d8', 0.22);
        f.beginPath();
        f.ellipse(x, y, rad, rad * 0.6, r() * 3, 0, 6.2832);
        f.fill();
      }
      for (let i = 0; i < 900; i++) {
        f.fillStyle = alpha('#ffffff', 0.5 + r() * 0.4);
        f.fillRect(r() * W, r() * H, 1.5, 1.5);
      }
    } else if (style === 'lava') {
      for (let i = 0; i < 120; i++) blob(f, r() * W, r() * H, 60 + r() * 200, '#1b1214', 0.4);
      cracks(f, W, H, r, alpha(st.accent, 0.55), 90, 3.2);
      cracks(f, W, H, r, alpha('#ff7a2f', 0.35), 70, 1.6);
      for (let i = 0; i < 500; i++) {
        f.fillStyle = alpha('#ffb066', 0.15 + r() * 0.5);
        f.fillRect(r() * W, r() * H, 2, 2);
      }
      stones(f, W, H, r, '#2a1c1e', 140, 7);
    } else if (style === 'crystal') {
      for (let i = 0; i < 90; i++) blob(f, r() * W, r() * H, 50 + r() * 170, shade(st.ground, -0.22), 0.35);
      for (let i = 0; i < 420; i++) {
        const x = r() * W, y = r() * H, s = 2 + r() * 6;
        f.fillStyle = alpha(st.accent, 0.2 + r() * 0.4);
        f.beginPath();
        f.moveTo(x, y - s);
        f.lineTo(x + s * 0.5, y);
        f.lineTo(x, y + s * 0.7);
        f.lineTo(x - s * 0.5, y);
        f.closePath();
        f.fill();
      }
      stones(f, W, H, r, st.ground, 120, 6);
    } else if (style === 'ruins') {
      for (let i = 0; i < 320; i++) {
        const x = r() * W, y = r() * H, w = 14 + r() * 46, h = 10 + r() * 40;
        f.fillStyle = alpha(r() < 0.5 ? shade(st.ground, -0.14) : shade(st.ground, 0.12), 0.55);
        f.save();
        f.translate(x, y);
        f.rotate((r() - 0.5) * 0.6);
        f.fillRect(-w / 2, -h / 2, w, h);
        f.strokeStyle = alpha('#000000', 0.25);
        f.lineWidth = 1.4;
        f.strokeRect(-w / 2, -h / 2, w, h);
        f.restore();
      }
      stones(f, W, H, r, st.ground, 220, 8);
      tufts(f, W, H, r, [shade(st.ground, 0.2), st.accent], 1200, 6);
    } else if (style === 'desert') {
      for (let i = 0; i < 160; i++) blob(f, r() * W, r() * H, 80 + r() * 220, r() < 0.5 ? '#d8b884' : '#8d7146', 0.22);
      f.lineCap = 'round';
      for (let i = 0; i < 520; i++) {
        const x = r() * W, y = r() * H, rad = 14 + r() * 30;
        f.strokeStyle = alpha(r() < 0.5 ? '#e5cfa2' : '#8f7449', 0.35);
        f.lineWidth = 1.6;
        f.beginPath();
        f.arc(x, y, rad, 0.4 + r(), 2.6 + r());
        f.stroke();
      }
      stones(f, W, H, r, '#7d6642', 200, 5);
    } else {
      // built-up ground: city, industrial, cargo, solar, space
      const slab = shade(st.ground, 0.05);
      const step = style === 'solar' ? 150 : 110;
      for (let x = 0; x < W; x += step) {
        for (let y = 0; y < H; y += step) {
          const v = hash2(x, y);
          f.fillStyle = alpha(v < 0.5 ? slab : shade(st.ground, -0.08), 0.5);
          f.fillRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
      f.strokeStyle = alpha('#000000', 0.22);
      f.lineWidth = 1.5;
      for (let x = 0; x <= W; x += step) {
        f.beginPath();
        f.moveTo(x, 0);
        f.lineTo(x, H);
        f.stroke();
      }
      for (let y = 0; y <= H; y += step) {
        f.beginPath();
        f.moveTo(0, y);
        f.lineTo(W, y);
        f.stroke();
      }
      cracks(f, W, H, r, alpha('#000000', 0.3), 70, 2);
      for (let i = 0; i < 60; i++) blob(f, r() * W, r() * H, 40 + r() * 120, '#000000', 0.14);
      for (let i = 0; i < 1200; i++) {
        f.fillStyle = alpha(r() < 0.5 ? '#ffffff' : '#000000', 0.05);
        f.fillRect(r() * W, r() * H, 2 + r() * 6, 1 + r() * 3);
      }
      if (style === 'space' || style === 'solar') {
        for (let i = 0; i < 26; i++) {
          const x = r() * W, y = r() * H;
          f.fillStyle = alpha(st.accent, 0.22);
          f.fillRect(x, y, 4, 120 + r() * 240);
        }
      }
    }
  }

  function paintRoad(f, W, H, st, r, center) {
    const paved = { city: 1, industrial: 1, cargo: 1, space: 1 }[st.style];
    const half = st.style === 'space' ? 84 : 96;
    const road = paved ? '#2b3238' : shade(st.ground, -0.28);
    f.fillStyle = alpha(road, paved ? 0.95 : 0.8);
    f.fillRect(0, center - half, W, half * 2);
    f.fillRect(center - half, 0, half * 2, H);
    if (paved) {
      for (let i = 0; i < 2600; i++) {
        const along = r() * W, across = center - half + r() * half * 2;
        f.fillStyle = alpha(r() < 0.5 ? '#ffffff' : '#000000', 0.05);
        f.fillRect(along, across, 2 + r() * 10, 1 + r() * 3);
        f.fillRect(across, along, 2 + r() * 10, 1 + r() * 3);
      }
      cracks(f, W, H, r, alpha('#000000', 0.35), 26, 2);
      f.fillStyle = alpha('#000000', 0.16);
      for (let i = 0; i < 24; i++) blob(f, r() * W, center - half * 0.6 + r() * half * 1.2, 20 + r() * 60, '#000000', 0.25);
    } else {
      for (let i = 0; i < 1400; i++) {
        const along = r() * W, across = center - half + r() * half * 2;
        f.fillStyle = alpha(shade(st.ground, r() < 0.5 ? 0.1 : -0.18), 0.35);
        f.beginPath();
        f.arc(along, across, 3 + r() * 12, 0, 6.2832);
        f.fill();
      }
      // soft edges so the path does not look ruled
      for (let i = 0; i < 260; i++) {
        const along = r() * W;
        for (const edge of [center - half, center + half]) {
          f.fillStyle = alpha(st.ground, 0.75);
          f.beginPath();
          f.arc(along, edge, 8 + r() * 20, 0, 6.2832);
          f.fill();
        }
      }
    }
    // kerbs and centre line
    f.fillStyle = alpha(shade(road, paved ? 0.45 : 0.3), 0.5);
    f.fillRect(0, center - half - 4, W, 5);
    f.fillRect(0, center + half - 1, W, 5);
    f.fillRect(center - half - 4, 0, 5, H);
    f.fillRect(center + half - 1, 0, 5, H);
    f.strokeStyle = alpha('#f2e3a8', paved ? 0.55 : 0.25);
    f.lineWidth = 3;
    f.setLineDash([34, 40]);
    f.beginPath();
    f.moveTo(0, center);
    f.lineTo(W, center);
    f.moveTo(center, 0);
    f.lineTo(center, H);
    f.stroke();
    f.setLineDash([]);
  }

  ZFArt.bakeTerrain = function (opts) {
    const W = opts.w, H = opts.h;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const f = canvas.getContext('2d');
    const st = {
      style: opts.style,
      ground: opts.ground,
      cover: opts.cover,
      accent: opts.accent,
    };
    const r = makeRng(opts.seed || 1);
    paintBase(f, W, H, st, r);
    paintStyleTexture(f, W, H, st, r);
    paintRoad(f, W, H, st, r, opts.center);
    // grain
    for (let i = 0; i < 9000; i++) {
      f.fillStyle = alpha(r() < 0.5 ? '#ffffff' : '#000000', 0.045);
      f.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
    }
    // arena stencil on the ground
    f.save();
    f.translate(opts.center + 210, opts.center - 60);
    f.rotate(-0.04);
    f.fillStyle = alpha('#ffffff', 0.1);
    f.font = 'bold 54px Arial Black, Arial, sans-serif';
    f.fillText('ZONE ' + String(opts.arena + 1).padStart(2, '0'), 0, 0);
    f.restore();
    return canvas;
  };

  // ---------- props (non-blocking decor) ----------
  function shadowEllipse(ctx, x, y, rx, ry, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / Math.max(rx, ry));
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(rx, ry), 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  function drawTree(ctx, x, y, size, st, sway, dry) {
    const v = hash2(x * 1.3, y * 0.7);
    shadowEllipse(ctx, x + size * 0.2, y + size * 0.32, size * 0.72, size * 0.44, 0.4);
    const leaf = dry
      ? mix('#9c8342', st.accent, 0.15)
      : mix(mix(st.ground, '#4c7a3a', 0.75), v < 0.5 ? '#82b356' : '#3f6b39', v);
    const layers = [
      { rad: 0.62, tone: shade(leaf, -0.26), n: 8 },
      { rad: 0.48, tone: shade(leaf, -0.02), n: 7 },
      { rad: 0.32, tone: shade(leaf, 0.18), n: 6 },
    ];
    for (const layer of layers) {
      for (let i = 0; i < layer.n; i++) {
        const a = (i / layer.n) * 6.2832 + v * 3;
        const d = size * layer.rad * 0.55;
        const cx = x + Math.cos(a) * d + sway * size * 0.05;
        const cy = y + Math.sin(a) * d * 0.82;
        ctx.fillStyle = layer.tone;
        ctx.beginPath();
        ctx.arc(cx, cy, size * layer.rad * 0.58, 0, 6.2832);
        ctx.fill();
      }
    }
    // sunlit crown and a rim on the upper left
    ctx.fillStyle = alpha(shade(leaf, 0.42), 0.55);
    ctx.beginPath();
    ctx.arc(x - size * 0.12, y - size * 0.16, size * 0.2, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = alpha(shade(leaf, 0.5), 0.35);
    ctx.lineWidth = Math.max(1.5, size * 0.035);
    ctx.beginPath();
    ctx.arc(x, y, size * 0.58, 3.5, 5.7);
    ctx.stroke();
    // a couple of darker gaps so the canopy is not a flat disc
    ctx.fillStyle = alpha(shade(leaf, -0.45), 0.35);
    for (let i = 0; i < 3; i++) {
      const a = 2.2 + i * 2.1 + v;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * size * 0.3, y + Math.sin(a) * size * 0.26, size * 0.13, 0, 6.2832);
      ctx.fill();
    }
    if (dry) {
      ctx.strokeStyle = alpha(shade(leaf, 0.3), 0.5);
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.35 + sway;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.52);
        ctx.stroke();
      }
    }
  }

  function drawPine(ctx, x, y, size, st, sway) {
    shadowEllipse(ctx, x + size * 0.24, y + size * 0.28, size * 0.5, size * 0.34, 0.32);
    const green = mix(st.ground, '#2f5f4c', 0.6);
    for (let layer = 3; layer >= 0; layer--) {
      const rad = size * (0.3 + layer * 0.1);
      const tone = shade(green, 0.1 * layer - 0.05);
      ctx.fillStyle = tone;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.2832 + sway * 0.15;
        const rr = i % 2 ? rad : rad * 0.62;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr * 0.92;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = alpha('#ffffff', 0.5);
    ctx.beginPath();
    ctx.arc(x - size * 0.12, y - size * 0.14, size * 0.1, 0, 6.2832);
    ctx.fill();
  }

  function drawPalm(ctx, x, y, size, st, sway) {
    shadowEllipse(ctx, x + size * 0.2, y + size * 0.26, size * 0.55, size * 0.34, 0.3);
    ctx.strokeStyle = shade(st.ground, -0.4);
    ctx.lineWidth = size * 0.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size * 0.12, y - size * 0.1);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.2832 + sway * 0.2;
      ctx.strokeStyle = mix(st.ground, '#4f8a4a', 0.65);
      ctx.lineWidth = size * 0.09;
      ctx.beginPath();
      ctx.moveTo(x + size * 0.12, y - size * 0.1);
      ctx.quadraticCurveTo(
        x + Math.cos(a) * size * 0.4,
        y + Math.sin(a) * size * 0.3 - size * 0.18,
        x + Math.cos(a) * size * 0.62,
        y + Math.sin(a) * size * 0.5 - size * 0.05,
      );
      ctx.stroke();
    }
  }

  function drawRock(ctx, x, y, size, st) {
    shadowEllipse(ctx, x + size * 0.2, y + size * 0.24, size * 0.55, size * 0.36, 0.3);
    const base = shade(st.cover, -0.05);
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.5, y + size * 0.2);
    ctx.lineTo(x - size * 0.25, y - size * 0.4);
    ctx.lineTo(x + size * 0.15, y - size * 0.5);
    ctx.lineTo(x + size * 0.5, y - size * 0.1);
    ctx.lineTo(x + size * 0.35, y + size * 0.35);
    ctx.lineTo(x - size * 0.2, y + size * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha(shade(base, 0.28), 0.9);
    ctx.beginPath();
    ctx.moveTo(x - size * 0.22, y - size * 0.38);
    ctx.lineTo(x + size * 0.12, y - size * 0.46);
    ctx.lineTo(x + size * 0.02, y - size * 0.05);
    ctx.lineTo(x - size * 0.3, y + size * 0.02);
    ctx.closePath();
    ctx.fill();
  }

  function drawBarrel(ctx, x, y, size, st, hot) {
    shadowEllipse(ctx, x + size * 0.18, y + size * 0.22, size * 0.42, size * 0.26, 0.34);
    ctx.fillStyle = hot ? '#8a4a33' : '#4d6152';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.34, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = alpha('#000000', 0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.24, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = alpha('#ffffff', 0.18);
    ctx.beginPath();
    ctx.arc(x - size * 0.1, y - size * 0.12, size * 0.1, 0, 6.2832);
    ctx.fill();
  }

  function drawBush(ctx, x, y, size, st) {
    shadowEllipse(ctx, x + size * 0.14, y + size * 0.18, size * 0.42, size * 0.26, 0.28);
    const base = mix(st.ground, '#5c8f4d', 0.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.2832;
      ctx.fillStyle = i % 2 ? shade(base, -0.1) : shade(base, 0.12);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * size * 0.2, y + Math.sin(a) * size * 0.16, size * 0.24, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawShard(ctx, x, y, size, st) {
    shadowEllipse(ctx, x + size * 0.2, y + size * 0.22, size * 0.45, size * 0.3, 0.3);
    for (let i = 0; i < 4; i++) {
      const a = -1.2 + i * 0.6;
      const len = size * (0.4 + (i % 2) * 0.25);
      ctx.fillStyle = alpha(st.accent, 0.55 + i * 0.08);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * size * 0.1, y + Math.sin(a) * size * 0.1);
      ctx.lineTo(x + Math.cos(a + 0.22) * len, y + Math.sin(a + 0.22) * len);
      ctx.lineTo(x + Math.cos(a - 0.1) * size * 0.34, y + Math.sin(a - 0.1) * size * 0.34);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawRubble(ctx, x, y, size, st) {
    shadowEllipse(ctx, x + size * 0.16, y + size * 0.2, size * 0.45, size * 0.28, 0.26);
    for (let i = 0; i < 7; i++) {
      const a = i * 1.7;
      const rad = size * (0.1 + (i % 3) * 0.06);
      const px = x + Math.cos(a) * size * 0.26;
      const py = y + Math.sin(a) * size * 0.2;
      ctx.fillStyle = alpha(i % 2 ? shade(st.ground, 0.2) : shade(st.ground, -0.15), 0.9);
      ctx.beginPath();
      ctx.ellipse(px, py, rad, rad * 0.8, a, 0, 6.2832);
      ctx.fill();
    }
  }

  ZFArt.drawProp = function (ctx, d, st, clock) {
    const style = st.style;
    const sway = Math.sin(clock * 0.7 + d.rotation * 4) * 0.5;
    const size = 46 + d.size * 2.4;
    if (style === 'forest' || style === 'swamp') drawTree(ctx, d.x, d.y, size, st, sway, style === 'swamp');
    else if (style === 'snow') drawPine(ctx, d.x, d.y, size, st, sway);
    else if (style === 'coast') drawPalm(ctx, d.x, d.y, size, st, sway);
    else if (style === 'desert') drawTree(ctx, d.x, d.y, size * 0.8, st, sway, true);
    else if (style === 'crystal') drawShard(ctx, d.x, d.y, size, st);
    else if (style === 'ruins') drawRubble(ctx, d.x, d.y, size, st);
    else if (style === 'lava') drawRock(ctx, d.x, d.y, size * 0.7, st);
    else if (style === 'cargo' || style === 'industrial') drawBarrel(ctx, d.x, d.y, size * 0.8, st, style === 'industrial');
    else drawBush(ctx, d.x, d.y, size * 0.62, st);
  };

  // ---------- cover (blocks movement and bullets) ----------
  function slab(ctx, o, fill, edge, lift) {
    const v = hash2(o.x, o.y);
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.fillRect(o.x + 10, o.y + 13, o.w, o.h);
    ctx.fillStyle = fill;
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = alpha(edge, 0.85);
    ctx.fillRect(o.x, o.y, o.w, Math.max(3, o.h * 0.12));
    ctx.fillStyle = alpha('#000000', 0.18);
    ctx.fillRect(o.x, o.y + o.h - Math.max(3, o.h * 0.14), o.w, Math.max(3, o.h * 0.14));
    ctx.fillStyle = alpha('#ffffff', 0.1);
    ctx.fillRect(o.x, o.y, Math.max(3, o.w * 0.08), o.h);
    return v;
  }

  function detailBunker(ctx, o, st, v) {
    slab(ctx, o, shade(st.cover, 0.02), shade(st.cover, 0.3));
    ctx.strokeStyle = alpha('#000000', 0.22);
    ctx.lineWidth = 2;
    ctx.strokeRect(o.x + 7, o.y + 7, o.w - 14, o.h - 14);
    // sandbags along the two long edges
    const along = o.w >= o.h;
    const n = Math.max(2, Math.round((along ? o.w : o.h) / 26));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const cx = along ? o.x + t * o.w : o.x + o.w * 0.5;
      const cy = along ? o.y + o.h * 0.5 : o.y + t * o.h;
      ctx.fillStyle = alpha(shade(st.cover, 0.16 + (i % 2) * 0.05), 0.9);
      ctx.beginPath();
      ctx.ellipse(cx, cy, along ? 12 : o.w * 0.42, along ? o.h * 0.3 : 12, 0, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = alpha('#000000', 0.18);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = alpha(st.accent, 0.25);
    ctx.fillRect(o.x + o.w * 0.5 - 6, o.y + o.h * 0.5 - 6, 12, 12);
  }

  function detailBuilding(ctx, o, st, v) {
    slab(ctx, o, shade(st.cover, -0.05), shade(st.cover, 0.22));
    // parapet
    ctx.strokeStyle = alpha(shade(st.cover, 0.3), 0.8);
    ctx.lineWidth = 5;
    ctx.strokeRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6);
    // gravel
    for (let i = 0; i < 40; i++) {
      const x = o.x + 8 + hash2(o.x + i, o.y) * (o.w - 16);
      const y = o.y + 8 + hash2(o.y + i, o.x) * (o.h - 16);
      ctx.fillStyle = alpha('#ffffff', 0.07);
      ctx.fillRect(x, y, 2, 2);
    }
    // rooftop unit + vent
    const uw = Math.min(o.w * 0.42, 46), uh = Math.min(o.h * 0.36, 34);
    const ux = o.x + o.w * 0.3, uy = o.y + o.h * 0.34;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(ux + 5, uy + 6, uw, uh);
    ctx.fillStyle = shade(st.cover, 0.18);
    ctx.fillRect(ux, uy, uw, uh);
    ctx.strokeStyle = alpha('#000000', 0.3);
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(ux + (uw * i) / 4, uy + 3);
      ctx.lineTo(ux + (uw * i) / 4, uy + uh - 3);
      ctx.stroke();
    }
    ctx.fillStyle = alpha('#8fd0e6', 0.4);
    ctx.beginPath();
    ctx.arc(ux + uw * 0.5, uy + uh * 0.5, Math.min(uw, uh) * 0.18, 0, 6.2832);
    ctx.fill();
    // antenna
    ctx.strokeStyle = alpha('#0d1418', 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w - 14, o.y + o.h - 12);
    ctx.lineTo(o.x + o.w - 22, o.y + 14);
    ctx.stroke();
  }

  function detailContainer(ctx, o, st, v) {
    const tone = mix(st.cover, ['#7d5a4a', '#4a6d7d', '#6d7d4a'][(v * 3) | 0], 0.45);
    slab(ctx, o, tone, shade(tone, 0.28));
    ctx.strokeStyle = alpha('#000000', 0.25);
    ctx.lineWidth = 2;
    for (let x = o.x + 8; x < o.x + o.w - 6; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, o.y + 5);
      ctx.lineTo(x, o.y + o.h - 5);
      ctx.stroke();
    }
    ctx.fillStyle = alpha('#000000', 0.2);
    ctx.fillRect(o.x + o.w - 16, o.y + 4, 4, o.h - 8);
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.font = 'bold 11px Arial';
    ctx.fillText('ZF' + Math.round(v * 89 + 10), o.x + 8, o.y + o.h * 0.55);
  }

  function detailRock(ctx, o, st, v) {
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(cx + 9, cy + 12, o.w * 0.55, o.h * 0.55, 0, 0, 6.2832);
    ctx.fill();
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.2832;
      const k = 0.82 + hash2(o.x + i * 13, o.y + i * 7) * 0.32;
      pts.push([cx + Math.cos(a) * o.w * 0.5 * k, cy + Math.sin(a) * o.h * 0.5 * k]);
    }
    ctx.fillStyle = shade(st.cover, -0.1);
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha(shade(st.cover, 0.22), 0.9);
    ctx.beginPath();
    ctx.moveTo(cx - o.w * 0.3, cy - o.h * 0.1);
    ctx.lineTo(cx - o.w * 0.05, cy - o.h * 0.42);
    ctx.lineTo(cx + o.w * 0.18, cy - o.h * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alpha('#000000', 0.2);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - o.w * 0.2, cy + o.h * 0.15);
    ctx.lineTo(cx + o.w * 0.05, cy + o.h * 0.3);
    ctx.stroke();
  }

  function detailHut(ctx, o, st, v) {
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, cy + 10, o.w * 0.56, o.h * 0.56, 0, 0, 6.2832);
    ctx.fill();
    const thatch = mix(st.cover, '#8a7340', 0.5);
    ctx.fillStyle = thatch;
    ctx.beginPath();
    ctx.ellipse(cx, cy, o.w * 0.52, o.h * 0.52, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = alpha('#000000', 0.22);
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.2832;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * o.w * 0.1, cy + Math.sin(a) * o.h * 0.1);
      ctx.lineTo(cx + Math.cos(a) * o.w * 0.5, cy + Math.sin(a) * o.h * 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = alpha(shade(thatch, 0.3), 0.9);
    ctx.beginPath();
    ctx.ellipse(cx, cy, o.w * 0.14, o.h * 0.14, 0, 0, 6.2832);
    ctx.fill();
  }

  function detailStation(ctx, o, st, v) {
    slab(ctx, o, shade(st.cover, -0.08), shade(st.cover, 0.26));
    ctx.fillStyle = alpha('#8fd8ef', 0.25);
    ctx.fillRect(o.x + 6, o.y + o.h * 0.5 - 3, o.w - 12, 6);
    ctx.fillStyle = alpha('#ffffff', 0.5);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(o.x + 10 + (i * (o.w - 20)) / 3, o.y + 8, 2, 0, 6.2832);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(o.x + 10 + (i * (o.w - 20)) / 3, o.y + o.h - 8, 2, 0, 6.2832);
      ctx.fill();
    }
    ctx.strokeStyle = alpha('#000000', 0.3);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(o.x + 5, o.y + 5, o.w - 10, o.h - 10);
    ctx.fillStyle = alpha(st.accent, 0.5);
    ctx.beginPath();
    ctx.arc(o.x + o.w * 0.5, o.y + o.h * 0.5, Math.min(o.w, o.h) * 0.16, 0, 6.2832);
    ctx.fill();
  }

  function detailPanel(ctx, o, st, v) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(o.x + 8, o.y + 10, o.w, o.h);
    ctx.fillStyle = '#1d2b3c';
    ctx.fillRect(o.x, o.y, o.w, o.h);
    const cols = Math.max(2, Math.round(o.w / 30)), rows = Math.max(1, Math.round(o.h / 24));
    for (let c = 0; c < cols; c++) {
      for (let rw = 0; rw < rows; rw++) {
        const w = o.w / cols, h = o.h / rows;
        ctx.fillStyle = alpha('#2f6f9a', 0.75);
        ctx.fillRect(o.x + c * w + 3, o.y + rw * h + 3, w - 6, h - 6);
        ctx.fillStyle = alpha('#9fe0ff', 0.16);
        ctx.fillRect(o.x + c * w + 3, o.y + rw * h + 3, w - 6, (h - 6) * 0.4);
      }
    }
    ctx.strokeStyle = alpha(st.accent, 0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
  }

  function detailFactory(ctx, o, st, v) {
    slab(ctx, o, shade(st.cover, 0.04), shade(st.cover, 0.24));
    for (let i = 0; i < 2; i++) {
      const cx = o.x + o.w * (0.3 + i * 0.4), cy = o.y + o.h * 0.45;
      const rad = Math.min(o.w, o.h) * 0.22;
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.arc(cx + 4, cy + 5, rad, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = shade(st.cover, 0.2);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = alpha('#000000', 0.28);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 0.6, 0, 6.2832);
      ctx.stroke();
    }
    ctx.strokeStyle = alpha(st.accent, 0.5);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + 6, o.y + o.h - 8);
    ctx.lineTo(o.x + o.w - 6, o.y + o.h - 8);
    ctx.stroke();
  }

  function detailRuin(ctx, o, st, v) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(o.x + 8, o.y + 11, o.w, o.h);
    ctx.fillStyle = shade(st.cover, -0.04);
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.h);
    ctx.lineTo(o.x, o.y + o.h * 0.22);
    ctx.lineTo(o.x + o.w * 0.3, o.y + o.h * 0.34);
    ctx.lineTo(o.x + o.w * 0.55, o.y);
    ctx.lineTo(o.x + o.w * 0.72, o.y + o.h * 0.26);
    ctx.lineTo(o.x + o.w, o.y + o.h * 0.16);
    ctx.lineTo(o.x + o.w, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha(shade(st.cover, 0.26), 0.85);
    ctx.fillRect(o.x + 4, o.y + o.h * 0.22, o.w - 8, 4);
    for (let i = 0; i < 8; i++) {
      const x = o.x + hash2(o.x + i, o.y + i * 3) * o.w;
      const y = o.y + o.h - 6 - hash2(o.y + i, o.x) * 12;
      ctx.fillStyle = alpha(shade(st.ground, i % 2 ? 0.2 : -0.1), 0.9);
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 3), 0, 6.2832);
      ctx.fill();
    }
  }

  ZFArt.drawWall = function (ctx, o, st) {
    const v = hash2(o.x * 1.7, o.y * 2.3);
    switch (o.kind) {
      case 'building': return detailBuilding(ctx, o, st, v);
      case 'container': return detailContainer(ctx, o, st, v);
      case 'rock': return detailRock(ctx, o, st, v);
      case 'hut': return detailHut(ctx, o, st, v);
      case 'station': return detailStation(ctx, o, st, v);
      case 'panel': return detailPanel(ctx, o, st, v);
      case 'factory': return detailFactory(ctx, o, st, v);
      case 'ruin': return detailRuin(ctx, o, st, v);
      case 'crystal': return detailRock(ctx, o, st, v);
      default: return detailBunker(ctx, o, st, v);
    }
  };

  // ---------- fighters ----------
  function limb(ctx, x1, y1, x2, y2, w1, w2, color) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(a);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -w1 / 2);
    ctx.lineTo(len, -w2 / 2);
    ctx.arc(len, 0, w2 / 2, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, w1 / 2);
    ctx.arc(0, 0, w1 / 2, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const MONSTERS = {
    ghoul: { body: '#6b7f52', dark: '#3c4a2e', trim: '#b7c98a', eye: '#ffe07a', scale: 1, reach: 1 },
    brute: { body: '#7d5a52', dark: '#452f2b', trim: '#c99a86', eye: '#ff8a6a', scale: 1.24, reach: 1.1 },
    elite: { body: '#5d5470', dark: '#322c42', trim: '#a99fd0', eye: '#8fe6ff', scale: 1.42, reach: 1.16 },
  };

  // Three-quarter view: the body stands upright and the weapon swings to the
  // aim angle, so legs, arms and hands all read at phone size.
  function drawHumanoid(ctx, p, cfg) {
    const monster = cfg.monster;
    const kind = monster ? cfg.kind || 'ghoul' : null;
    const spec = monster ? MONSTERS[kind] || MONSTERS.ghoul : null;
    const scale = (monster ? spec.scale : 1) * (cfg.boss ? 1.16 : 1) * (cfg.scale || 1);
    const main = monster ? spec.body : cfg.suit.color;
    const dark = monster ? spec.dark : cfg.suit.dark;
    const trim = monster ? spec.trim : cfg.suit.trim || '#d8f3a5';
    const ph = cfg.clock * (cfg.moving ? (monster ? 9 : 11.5) : 2.1) + (p.phase || 0);
    const step = Math.sin(ph);
    const facing = Math.cos(p.angle) >= 0 ? 1 : -1;
    const aimUp = -Math.sin(p.angle);
    const recoil = cfg.recoil || 0;
    const crouch = cfg.moving ? Math.abs(Math.cos(ph)) * 2.2 : Math.sin(cfg.clock * 2 + (p.phase || 0)) * 0.8;
    const legColor = monster ? shade(main, -0.3) : shade(dark, 0.24);
    const skin = '#cf9c7c';
    const footY = 15 * scale;

    // shadow and team ring on the ground
    ctx.save();
    ctx.translate(p.x, p.y + footY);
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19 * scale, 7.5 * scale, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = monster ? 'rgba(255,96,86,0.45)' : 'rgba(193,239,125,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21 * scale, 8.5 * scale, 0, 0, 6.2832);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y + footY);
    ctx.scale(scale * facing, scale);

    // ---- legs ----
    for (const side of [-1, 1]) {
      const s = side > 0 ? step : -step;
      const hipX = side * 6.5, hipY = -28;
      const kneeX = side * 7 + s * 5.5, kneeY = -14;
      const fx = side * 7 + s * 9.5, fy = -Math.max(0, s) * 3;
      limb(ctx, hipX, hipY, kneeX, kneeY, 10.5, 8.4, legColor);
      limb(ctx, kneeX, kneeY, fx, fy, 8.4, 6.6, legColor);
      ctx.fillStyle = monster ? shade(spec.dark, -0.05) : '#18242e';
      ctx.beginPath();
      ctx.ellipse(fx + 1.5, fy - 1.5, 6.4, 4.2, 0, 0, 6.2832);
      ctx.fill();
    }

    // ---- torso ----
    ctx.save();
    ctx.translate(0, -crouch);
    if (monster) {
      ctx.fillStyle = shade(main, -0.22);
      ctx.beginPath();
      ctx.ellipse(-11, -38, 7, 13, -0.2, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.moveTo(-12, -30);
      ctx.quadraticCurveTo(-14, -48, 0, -53);
      ctx.quadraticCurveTo(14, -48, 12, -30);
      ctx.quadraticCurveTo(0, -24, -12, -30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = alpha(shade(main, 0.32), 0.5);
      ctx.beginPath();
      ctx.ellipse(3, -44, 6.5, 7, 0.3, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = alpha(spec.dark, 0.8);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -38);
      ctx.quadraticCurveTo(0, -34, 7, -38);
      ctx.stroke();
      if (kind === 'brute' || kind === 'elite') {
        ctx.fillStyle = spec.trim;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 11, -46);
          ctx.lineTo(side * 19, -50);
          ctx.lineTo(side * 13, -39);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else {
      // backpack
      ctx.fillStyle = shade(dark, 0.1);
      roundRect(ctx, -16, -50, 9, 21, 4);
      ctx.fill();
      ctx.fillStyle = alpha(trim, 0.28);
      ctx.fillRect(-14, -46, 5, 12);
      // torso + vest
      ctx.fillStyle = main;
      roundRect(ctx, -12, -53, 24, 30, 9);
      ctx.fill();
      ctx.fillStyle = alpha('#000000', 0.14);
      roundRect(ctx, 2, -53, 10, 30, 9);
      ctx.fill();
      ctx.fillStyle = dark;
      roundRect(ctx, -8, -49, 16, 19, 5);
      ctx.fill();
      ctx.fillStyle = alpha(trim, 0.85);
      ctx.fillRect(-3, -45, 6, 5);
      ctx.fillStyle = '#0e1720';
      ctx.fillRect(-12, -27, 24, 4);
      ctx.strokeStyle = alpha('#000000', 0.35);
      ctx.lineWidth = 1.5;
      roundRect(ctx, -12, -53, 24, 30, 9);
      ctx.stroke();
      // rim light
      ctx.strokeStyle = alpha(shade(main, 0.65), 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-1, -38, 13, 3.4, 5.9);
      ctx.stroke();
    }
    ctx.restore();

    // ---- arms ----
    const handY = -38 - aimUp * 5;
    if (monster) {
      for (const side of [-1, 1]) {
        const s = side > 0 ? -step : step;
        const sx = side * 10, sy = -46;
        const ex = side * 15 + s * 2, ey = -34;
        const hx = side * 15 + s * 4 + (cfg.attacking ? 6 : 0), hy = -24;
        limb(ctx, sx, sy, ex, ey, 8, 6.6, shade(main, -0.12));
        limb(ctx, ex, ey, hx, hy, 6.6, 5, shade(main, -0.04));
        ctx.fillStyle = spec.trim;
        for (let c = -1; c <= 1; c++) {
          ctx.beginPath();
          ctx.moveTo(hx, hy + c * 1.4);
          ctx.lineTo(hx + side * (2 + c * 2), hy + 7);
          ctx.lineTo(hx + side * (5 + c * 2), hy + 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = shade(spec.dark, 0.05);
        ctx.beginPath();
        ctx.arc(hx, hy, 3.8, 0, 6.2832);
        ctx.fill();
      }
    }

    // ---- head ----
    const headY = -63 - crouch;
    if (monster) {
      ctx.fillStyle = shade(main, 0.22);
      ctx.beginPath();
      ctx.ellipse(1, headY, 10, 8.6, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = shade(spec.dark, 0.1);
      ctx.beginPath();
      ctx.moveTo(4, headY + 2);
      ctx.lineTo(14, headY + 5);
      ctx.lineTo(4, headY + 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = spec.eye;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(4, headY + side * 3.4, 2.1, 0, 6.2832);
        ctx.fill();
      }
      if (kind === 'elite') {
        ctx.strokeStyle = spec.trim;
        ctx.lineWidth = 2.2;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(1, headY + side * 7);
          ctx.quadraticCurveTo(9, headY + side * 12, 3, headY + side * 17);
          ctx.stroke();
        }
      }
    } else {
      const hooded = cfg.suit.shape === 'hood';
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(1, headY, 10, 0, 6.2832);
      ctx.fill();
      // combat helmet
      ctx.fillStyle = hooded ? shade(dark, 0.3) : shade(main, 0.12);
      ctx.beginPath();
      ctx.arc(1, headY - 1.2, 10.4, Math.PI * 0.98, 6.2832 * 1.02);
      ctx.fill();
      ctx.fillStyle = alpha('#000000', 0.18);
      ctx.beginPath();
      ctx.arc(1, headY - 1.2, 10.4, Math.PI * 1.15, 6.2832 * 1.35);
      ctx.fill();
      ctx.fillStyle = '#9fd8ef';
      roundRect(ctx, 5.5, headY - 3.6, 5.6, 7.2, 2.2);
      ctx.fill();
      ctx.fillStyle = alpha('#ffffff', 0.35);
      ctx.fillRect(6.4, headY - 2.6, 2.4, 1.4);
      ctx.strokeStyle = alpha('#000000', 0.3);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(1, headY, 10.4, 0, 6.2832);
      ctx.stroke();
    }
    ctx.restore();

    // ---- weapon and the arms that hold it, in world space ----
    if (!monster) {
      const gx = p.x + facing * 9 * scale;
      const gy = p.y + footY + handY * scale + 4 * scale;
      const kickW = recoil * 20 * scale;
      const g1 = { x: gx - Math.cos(p.angle) * kickW, y: gy - Math.sin(p.angle) * kickW };
      const g2 = { x: g1.x + Math.cos(p.angle) * 12 * scale, y: g1.y + Math.sin(p.angle) * 12 * scale };
      const shY = p.y + footY + (-47 - crouch) * scale;
      limb(ctx, p.x - facing * 8 * scale, shY, g2.x, g2.y, 8.4 * scale, 6.2 * scale, shade(main, 0.08));
      ctx.save();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(g2.x, g2.y, 4 * scale, 0, 6.2832);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(p.angle);
      ctx.scale(scale, scale);
      const kick = recoil * 20;
      ctx.translate(-kick, 0);
      ctx.fillStyle = '#0f1922';
      roundRect(ctx, -6, -3, 34, 6.4, 2);
      ctx.fill();
      ctx.fillStyle = '#233340';
      roundRect(ctx, 2, 3, 9, 7.5, 2);
      ctx.fill();
      ctx.fillStyle = alpha('#cfdee6', 0.95);
      ctx.fillRect(14, -1.8, 14, 2.4);
      ctx.fillStyle = alpha(trim, 0.9);
      ctx.fillRect(4, -5, 6, 2.4);
      ctx.fillStyle = alpha('#82939e', 0.9);
      roundRect(ctx, 20, -1.4, 7, 3.4, 1.4);
      ctx.fill();
      if (recoil > 0.055) {
        const fx = 29;
        ctx.fillStyle = alpha('#ffe9a3', 0.95);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * 6.2832;
          const rad = i % 2 ? 3.6 : 9;
          const px = fx + Math.cos(a) * rad, py = Math.sin(a) * rad;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = alpha('#fff6d0', 0.85);
        ctx.beginPath();
        ctx.arc(fx, 0, 3.6, 0, 6.2832);
        ctx.fill();
      }
      ctx.restore();
      limb(ctx, p.x + facing * 8 * scale, shY, g1.x, g1.y, 8.8 * scale, 6.6 * scale, shade(main, -0.05));
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(g1.x, g1.y, 4.2 * scale, 0, 6.2832);
      ctx.fill();
    }
  }

  ZFArt.drawFighter = function (ctx, p, cfg) {
    drawHumanoid(ctx, p, cfg);
    if (cfg.monster) return;
    // healing ring
    if (cfg.healing > 0) {
      ctx.strokeStyle = '#c6f49b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cfg.healing / 1.8));
      ctx.stroke();
    }
  };

  ZFArt.monsterKind = function (level, boss) {
    if (boss) return 'elite';
    if (level >= 7) return 'brute';
    return 'ghoul';
  };
})();
