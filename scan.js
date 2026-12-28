// Reads a real 3x3 from the colours of its six faces, as a camera sees them.
// Light differs from face to face, so colours are compared by hue and not by brightness, every colour is given
// exactly nine stickers, and the result must be a cube that can exist. Faces held the wrong way round are turned back.
(() => {
  const HOME = [3, 4, 2, 0, 1, 5]; // colour of each face's centre: U R F D L B
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const cube = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  // Colour with the brightness taken out: scaled to full brightness first, then green-red and blue-yellow.
  function hue(rgb) {
    let c = rgb.map(lin); const m = Math.max(...c, .002); c = c.map(v => v / m);
    const x = cube((c[0] * .4124 + c[1] * .3576 + c[2] * .1805) / .9505), y = cube(c[0] * .2126 + c[1] * .7152 + c[2] * .0722), z = cube((c[0] * .0193 + c[1] * .1192 + c[2] * .9505) / 1.089);
    return [500 * (x - y), 200 * (y - z), 35 * y];
  }
  const TYPICAL = [[236, 238, 242], [196, 38, 42], [38, 150, 62], [222, 212, 32], [240, 124, 28], [48, 88, 188]].map(hue); // white red green yellow orange blue
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const mean = l => [0, 1, 2].map(i => l.reduce((s, v) => s + v[i], 0) / l.length);
  // A first guess for one sticker alone, for showing while the camera is open.
  const guess = rgb => { const h = hue(rgb); let b = 0; TYPICAL.forEach((t, i) => { if (gap(h, t) < gap(h, TYPICAL[b])) b = i; }); return b; };

  // Cheapest way to give each row its own column (Hungarian method).
  function assign(cost) {
    const n = cost.length, u = Array(n + 1).fill(0), v = Array(n + 1).fill(0), p = Array(n + 1).fill(0), way = Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const low = Array(n + 1).fill(Infinity), used = Array(n + 1).fill(false);
      do {
        used[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0;
        for (let j = 1; j <= n; j++) if (!used[j]) { const c = cost[i0 - 1][j - 1] - u[i0] - v[j]; if (c < low[j]) { low[j] = c; way[j] = j0; } if (low[j] < d) { d = low[j]; j1 = j; } }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else low[j] -= d;
        j0 = j1;
      } while (p[j0]);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const out = []; for (let j = 1; j <= n; j++) out[p[j] - 1] = j - 1; return out;
  }

  const TURN = [[0, 1, 2, 3, 4, 5, 6, 7, 8], [6, 3, 0, 7, 4, 1, 8, 5, 2], [8, 7, 6, 5, 4, 3, 2, 1, 0], [2, 5, 8, 1, 4, 7, 0, 3, 6]];
  // faces: six lists of nine [r, g, b], face order U R F D L B. parse: the solver's check of a finished cube.
  function read(faces, parse) {
    const h = faces.map(f => f.map(hue)), rest = [];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) if (i !== 4) rest.push([f, i]);
    let proto = TYPICAL.map((t, c) => mean([t, h[HOME.indexOf(c)][4], h[HOME.indexOf(c)][4]])), who, price;
    for (let round = 0; round < 4; round++) {
      price = rest.map(([f, i]) => proto.map(p => gap(h[f][i], p)));
      who = assign(price.map(r => Array.from({ length: 48 }, (_, j) => r[j / 8 | 0]))).map(j => j / 8 | 0);
      proto = proto.map((_, c) => mean([h[HOME.indexOf(c)][4], ...rest.map(([f, i], k) => who[k] === c ? h[f][i] : null).filter(Boolean)]));
    }
    const grid = w => { const g = HOME.map(c => Array(9).fill(c)); rest.forEach(([f, i], k) => { g[f][i] = w[k]; }); return g; };
    const join = (g, r) => g.flatMap((face, f) => TURN[r[f]].map(i => face[i]));
    const straight = [0, 0, 0, 0, 0, 0], ways = [];
    for (let k = 0; k < 4096; k++) ways.push([k & 3, k >> 2 & 3, k >> 4 & 3, k >> 6 & 3, k >> 8 & 3, k >> 10 & 3]);
    ways.sort((a, b) => a.filter(Boolean).length - b.filter(Boolean).length);
    const real = c => !parse(3, c).error;
    const held = g => { const hits = []; for (const r of ways) { if (hits.length && r.filter(Boolean).length > hits[0].filter(Boolean).length) break; if (real(join(g, r))) hits.push(r); } return hits; };

    let g = grid(who), hits = held(g); if (hits.length) return { fac: join(g, hits[0]), ok: true, sure: hits.length === 1, turned: hits[0].filter(Boolean).length, fixed: 0 };
    // Something was misread. Try exchanging the two stickers that lose least by it, then the next, then two exchanges at once.
    const swaps = []; for (let a = 0; a < 48; a++) for (let b = a + 1; b < 48; b++) if (who[a] !== who[b]) swaps.push([price[a][who[b]] + price[b][who[a]] - price[a][who[a]] - price[b][who[b]], a, b]);
    swaps.sort((x, y) => x[0] - y[0]); const near = swaps.slice(0, 90), tries = near.map(s => [s]);
    for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) if (new Set([near[i][1], near[i][2], near[j][1], near[j][2]]).size === 4) tries.push([near[i], near[j]]);
    tries.sort((x, y) => x.reduce((s, v) => s + v[0], 0) - y.reduce((s, v) => s + v[0], 0));
    const changed = t => { const w = who.slice(); for (const [, a, b] of t) [w[a], w[b]] = [w[b], w[a]]; return grid(w); };
    for (const t of tries) { const c = join(changed(t), straight); if (real(c)) return { fac: c, ok: true, sure: false, turned: 0, fixed: t.length }; }
    for (const t of tries.slice(0, 60)) { const c = changed(t), r = held(c); if (r.length) return { fac: join(c, r[0]), ok: true, sure: false, turned: r[0].filter(Boolean).length, fixed: t.length }; }
    return { fac: join(g, straight), ok: false };
  }
  // Maps the unit square onto four corners (top left, top right, bottom right, bottom left), with perspective.
  function warp([a, b, c, d]) {
    const x1 = b[0] - c[0], x2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], y1 = b[1] - c[1], y2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], det = x1 * y2 - x2 * y1 || 1e-9, g = (sx * y2 - x2 * sy) / det, h = (x1 * sy - sx * y1) / det;
    return (u, v) => { const w = g * u + h * v + 1; return [0, 1].map(k => ((b[k] - a[k] + g * b[k]) * u + (d[k] - a[k] + h * d[k]) * v + a[k]) / w); };
  }
  const mid = l => l.sort((x, y) => x - y)[l.length >> 1], light = p => .3 * p[0] + .59 * p[1] + .11 * p[2];
  // Nine sticker colours under the frame. cube: the cells are even and dark lines lie between them, so a face is really there.
  function sample(data, S, quad) {
    const H = warp(quad), px = (u, v) => { const [x, y] = H(u, v), i = 4 * (Math.min(S - 1, Math.max(0, y * S | 0)) * S + Math.min(S - 1, Math.max(0, x * S | 0))); return [data[i], data[i + 1], data[i + 2]]; };
    const rgb = [], lum = []; let even = 0;
    for (let i = 0; i < 9; i++) {
      const l = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) l.push(px((i % 3 + .5 + a * .085) / 3, ((i / 3 | 0) + .5 + b * .085) / 3));
      const m = [0, 1, 2].map(k => mid(l.map(p => p[k]))), L = light(m); rgb.push(m); lum.push(L);
      if (l.filter(p => Math.abs(light(p) - L) < 16 + L * .22).length > 38) even++;
    }
    const darkest = (u, v) => { let m = 255; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) m = Math.min(m, light(px(u + a * .012, v + b * .012))); return m; };
    let lines = 0; for (const u of [1, 2]) for (const v of [1, 2]) { const near = [0, 1].flatMap(a => [0, 1].map(b => lum[(v - 1 + b) * 3 + u - 1 + a])); if (darkest(u / 3, v / 3) < .55 * near.reduce((s, x) => s + x) / 4) lines++; }
    const all = mid(lum.slice()); return { rgb, cube: even > 7 && lines > 2 && all > 28, dark: all < 45 };
  }
  // Looks for the face near the frame: a little moved, turned, nearer or farther. Black lines must run between and around the cells.
  const LINES = [], RIM = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) (i % 3 ? LINES : RIM).push([i / 3, (j + .5) / 3], [(j + .5) / 3, i / 3]);
  function find(data, S, quad) {
    const cx = (quad[0][0] + quad[2][0]) / 2, cy = (quad[0][1] + quad[2][1]) / 2, w = quad[1][0] - quad[0][0]; let best = null;
    const lum = (x, y) => { const i = 4 * (Math.min(S - 1, Math.max(0, y * S | 0)) * S + Math.min(S - 1, Math.max(0, x * S | 0))); return .3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2]; };
    const rate = (k, dx, dy, t) => {
      const c = Math.cos(t) * w * k, n = Math.sin(t) * w * k, at = (u, v) => lum(cx + dx + (u - .5) * c - (v - .5) * n, cy + dy + (u - .5) * n + (v - .5) * c);
      let cells = 0; for (let i = 0; i < 9; i++) cells += at((i % 3 + .5) / 3, ((i / 3 | 0) + .5) / 3); cells /= 9; const lit = cells * .5;
      let score = 0, inner = 0, rim = 0; for (const [u, v] of LINES) { const d = at(u, v); score += Math.min(1, d / cells); if (d < lit) inner++; } for (const [u, v] of RIM) { const d = at(u, v); score += .6 * Math.min(1, d / cells); if (d < lit * 1.3) rim++; }
      if (!best || score < best.score) best = { score, inner, rim, k, dx, dy, t };
    };
    for (const k of [1.1, 1, .92, .84, .76]) for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) for (const t of [-.12, -.06, 0, .06, .12]) rate(k, i * .03, j * .03, t);
    const b = { ...best }; for (const k of [-.04, 0, .04]) for (const i of [-.012, 0, .012]) for (const j of [-.012, 0, .012]) for (const t of [-.03, 0, .03]) rate(b.k + k, b.dx + i, b.dy + j, b.t + t);
    const { k, dx, dy, t, inner, rim } = best, c = Math.cos(t) * w * k, n = Math.sin(t) * w * k, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => [cx + dx + (u - .5) * c - (v - .5) * n, cy + dy + (u - .5) * n + (v - .5) * c]);
    const r = sample(data, S, q); return { ...r, cube: r.cube && inner > 8 && rim > 6, quad: q };
  }
  // Could this be colour c? Room light shifts colours, so a near miss is accepted.
  const near = (rgb, c) => { const h = hue(rgb), g = guess(rgb); return g === c || gap(h, TYPICAL[c]) < 1.5 * gap(h, TYPICAL[g]) + 6; };
  self.Scan = { read, guess, near, warp, sample, find, hue, gap, TYPICAL, HOME };
})();
