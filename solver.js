// Cube solver: two-phase search for 3x3, shortest solution for 2x2.
// Runs as a Web Worker, or on the page itself as self.CubeSolver.
// Input: 54 colour numbers in face order U R F D L B. Colours use the same numbering (0..5).
// Output: moves as numbers, face * 3 + (quarter turns clockwise - 1).
(() => {
  // Corners: URF UFL ULB UBR DFR DLF DBL DRB. Edges: UR UF UL UB DR DF DL DB FR FL BL BR.
  const CF = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
  const EF = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
  const Z8 = [0, 0, 0, 0, 0, 0, 0, 0], Z12 = [...Z8, 0, 0, 0, 0];
  const BASE = [
    { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: Z8, ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: Z12 },
    { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: Z12 },
    { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
    { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: Z8, ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: Z12 },
    { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: Z12 },
    { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] }
  ];
  const mul = (a, b) => ({
    cp: b.cp.map(i => a.cp[i]), co: b.cp.map((p, i) => (a.co[p] + b.co[i]) % 3),
    ep: b.ep.map(i => a.ep[i]), eo: b.ep.map((p, i) => (a.eo[p] + b.eo[i]) % 2)
  });
  const MV = BASE.flatMap(m => [m, mul(m, m), mul(mul(m, m), m)]);
  const P2 = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16]; // moves that keep phase two intact
  const ident = n => Array.from({ length: n }, (_, i) => i);

  // Coordinates: a number for one aspect of the cube.
  const rTwist = a => { let r = 0; for (let i = 0; i < 7; i++) r = r * 3 + a[i]; return r; };
  const rFlip = a => { let r = 0; for (let i = 0; i < 11; i++) r = r * 2 + a[i]; return r; };
  const choose = (n, k) => { if (n < k) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  const rSlice = a => { let r = 0, x = 1; for (let j = 11; j >= 0; j--) if (a[j] >= 8) r += choose(11 - j, x++); return r; };
  const rPerm = a => { let r = 0; const n = a.length; for (let i = 0; i < n; i++) { let c = 0; for (let j = i + 1; j < n; j++) if (a[j] < a[i]) c++; r = r * (n - i) + c; } return r; };

  // Move table, filled by walking outwards from the solved state.
  function moveTable(size, start, rank, step, moves) {
    const t = new Uint16Array(size * 18), seen = new Uint8Array(size), list = [start];
    seen[rank(start)] = 1;
    for (let h = 0; h < list.length; h++) {
      const a = list[h], ra = rank(a);
      for (const m of moves) {
        const b = step(a, MV[m]), rb = rank(b);
        t[ra * 18 + m] = rb;
        if (!seen[rb]) { seen[rb] = 1; list.push(b); }
      }
    }
    return t;
  }
  // Distance table over a pair of coordinates.
  function distTable(tA, nA, tB, nB, moves) {
    const d = new Int8Array(nA * nB).fill(-1), q = new Int32Array(nA * nB);
    let h = 0, e = 1; d[0] = 0;
    while (h < e) {
      const s = q[h++], b = s % nB, a = (s - b) / nB;
      for (const m of moves) {
        const k = tA[a * 18 + m] * nB + tB[b * 18 + m];
        if (d[k] < 0) { d[k] = d[s] + 1; q[e++] = k; }
      }
    }
    return d;
  }
  const all = ident(18);
  const twistStep = (a, m) => m.cp.map((p, i) => (a[p] + m.co[i]) % 3);
  const flipStep = (a, m) => m.ep.map((p, i) => (a[p] + m.eo[i]) % 2);

  let T3, T2;
  function init3() {
    if (T3) return T3;
    const tw = moveTable(2187, Z8, rTwist, twistStep, all);
    const fl = moveTable(2048, Z12, rFlip, flipStep, all);
    const sl = moveTable(495, ident(12), rSlice, (a, m) => m.ep.map(p => a[p]), all);
    const cp = moveTable(40320, ident(8), rPerm, (a, m) => m.cp.map(p => a[p]), P2);
    const ep = moveTable(40320, ident(8), rPerm, (a, m) => a.map((_, i) => a[m.ep[i]]), P2);
    const sp = moveTable(24, ident(4), rPerm, (a, m) => a.map((_, i) => a[m.ep[i + 8] - 8]), P2);
    return T3 = {
      tw, fl, sl, cp, ep, sp,
      dT: distTable(tw, 2187, sl, 495, all), dF: distTable(fl, 2048, sl, 495, all),
      dC: distTable(cp, 40320, sp, 24, P2), dE: distTable(ep, 40320, sp, 24, P2)
    };
  }
  const skip = (last, f) => last === f || (last > 2 && last - 3 === f); // same face, or opposite face in the wrong order

  function solve3(cube, budget = 350) {
    const T = init3(), path = [];
    let best = null, limit = 31;
    const t0 = Date.now();
    let stop = false, ticks = 0;

    function phase2(c, e, s, togo, last) {
      if (togo === 0) return c === 0 && e === 0 && s === 0;
      for (const m of P2) {
        const f = m / 3 | 0;
        if (skip(last, f)) continue;
        const c2 = T.cp[c * 18 + m], e2 = T.ep[e * 18 + m], s2 = T.sp[s * 18 + m];
        if (Math.max(T.dC[c2 * 24 + s2], T.dE[e2 * 24 + s2]) >= togo) continue;
        path.push(m);
        if (phase2(c2, e2, s2, togo - 1, f)) return true;
        path.pop();
      }
      return false;
    }
    function phase1(tw, fl, sl, togo, last) {
      if (stop) return;
      if ((++ticks & 1023) === 0 && best && Date.now() - t0 > budget) { stop = true; return; }
      if (togo === 0) {
        let x = cube;
        for (const m of path) x = mul(x, MV[m]);
        const c = rPerm(x.cp), e = rPerm(x.ep.slice(0, 8)), s = rPerm(x.ep.slice(8).map(v => v - 8));
        const d1 = path.length, lo = Math.max(T.dC[c * 24 + s], T.dE[e * 24 + s]);
        for (let d = lo; d <= Math.min(best ? 10 : 12, limit - 1 - d1); d++) {
          if (phase2(c, e, s, d, last)) { best = path.slice(); limit = best.length; path.length = d1; break; }
        }
        if (best && Date.now() - t0 > budget) stop = true;
        return;
      }
      for (let m = 0; m < 18; m++) {
        const f = m / 3 | 0;
        if (skip(last, f)) continue;
        const a = T.tw[tw * 18 + m], b = T.fl[fl * 18 + m], s = T.sl[sl * 18 + m];
        if (Math.max(T.dT[a * 495 + s], T.dF[b * 495 + s]) >= togo) continue;
        path.push(m); phase1(a, b, s, togo - 1, f); path.pop();
        if (stop) return;
      }
    }
    const tw = rTwist(cube.co), fl = rFlip(cube.eo), sl = rSlice(cube.ep);
    for (let d = Math.max(T.dT[tw * 495 + sl], T.dF[fl * 495 + sl]); d < limit && !stop; d++) phase1(tw, fl, sl, d, -1);
    return best;
  }

  const M2 = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // U R F: the back-left-bottom corner never moves
  function solve2(cube) {
    if (!T2) {
      const cp = moveTable(40320, ident(8), rPerm, (a, m) => m.cp.map(p => a[p]), M2);
      const tw = moveTable(2187, Z8, rTwist, twistStep, M2), one = new Uint16Array(18);
      T2 = { cp, tw, dC: distTable(cp, 40320, one, 1, M2), dT: distTable(tw, 2187, one, 1, M2) };
    }
    const T = T2, path = [];
    const go = (c, t, togo, last) => {
      if (togo === 0) return c === 0 && t === 0;
      for (const m of M2) {
        const f = m / 3 | 0;
        if (f === last) continue;
        const c2 = T.cp[c * 18 + m], t2 = T.tw[t * 18 + m];
        if (Math.max(T.dC[c2], T.dT[t2]) >= togo) continue;
        path.push(m);
        if (go(c2, t2, togo - 1, f)) return true;
        path.pop();
      }
      return false;
    };
    const c = rPerm(cube.cp), t = rTwist(cube.co);
    for (let d = Math.max(T.dC[c], T.dT[t]); d < 15; d++) if (go(c, t, d, -1)) return path;
    return null;
  }

  const parity = p => { let s = 0; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) if (p[j] > p[i]) s ^= 1; return s; };

  // Reads the stickers. Returns {error} when no real cube can look like this.
  function parse(n, col) {
    const map = [];
    if (n === 2) { // no centres: name the colours after the back-left-bottom corner
      for (const [face, at] of [[3, 33], [5, 53], [4, 42]]) { map[col[at]] = face; map[(col[at] + 3) % 6] = (face + 3) % 6; }
    } else for (let f = 0; f < 6; f++) map[col[f * 9 + 4]] = f;
    const g = col.map(c => map[c]);
    if (n === 3) for (let f = 0; f < 6; f++) if (g.filter(x => x === f).length !== 9) return { error: 'count' };
    const cube = { cp: [], co: [], ep: [], eo: [] };
    for (const at of CF) {
      const c = at.map(i => g[i]), o = c.findIndex(x => x === 0 || x === 3);
      const k = CF.findIndex(h => h.every((i, j) => (i / 9 | 0) === c[(o + j) % 3]));
      if (o < 0 || k < 0 || cube.cp.includes(k)) return { error: 'corner' };
      cube.cp.push(k); cube.co.push(o);
    }
    if (n === 2) { cube.ep = ident(12); cube.eo = Z12; }
    else for (const [a, b] of EF) {
      let o = 0, k = EF.findIndex(h => (h[0] / 9 | 0) === g[a] && (h[1] / 9 | 0) === g[b]);
      if (k < 0) { o = 1; k = EF.findIndex(h => (h[0] / 9 | 0) === g[b] && (h[1] / 9 | 0) === g[a]); }
      if (k < 0 || cube.ep.includes(k)) return { error: 'edge' };
      cube.ep.push(k); cube.eo.push(o);
    }
    const sum = a => a.reduce((x, y) => x + y, 0);
    if (sum(cube.co) % 3) return { error: 'twist' };
    if (sum(cube.eo) % 2) return { error: 'flip' };
    if (n === 3 && parity(cube.cp) !== parity(cube.ep)) return { error: 'parity' };
    return { cube };
  }
  function solve(n, col, budget) {
    const r = parse(n, col);
    if (r.error) return r;
    return { moves: n === 2 ? solve2(r.cube) : solve3(r.cube, budget) };
  }

  self.CubeSolver = { solve, parse, init: init3 };
  if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
    onmessage = e => postMessage({ id: e.data.id, ...solve(e.data.n, e.data.col) });
    init3();
  }
})();
