// Teaching logic: a sticker model of the cube, the beginner method step by step, and the lesson plan.
// A cube is an array of 6*n*n colours, face order U R F D L B. Colours: 0 white 1 red 2 green 3 yellow 4 orange 5 blue.
// The learner holds yellow on top and green in front. "fr" says which side is in front: 0 F, 1 R, 2 B, 3 L.
(() => {
  const AX = [[1, 1], [0, 1], [2, 1], [1, -1], [0, -1], [2, -1]]; // axis and side of U R F D L B
  const HOME = [3, 4, 2, 0, 1, 5];
  const L = 'URFDLB', SIDE = [2, 1, 5, 4];

  const at = (f, x, y, z, n) => {
    const m = n - 1;
    return f * n * n + [z * n + x, (m - y) * n + m - z, (m - y) * n + x, (m - z) * n + x, (m - y) * n + z, (m - y) * n + m - x][f];
  };
  // Turn layer l about axis a by q quarter turns (right-hand rule).
  function turn(fac, n, a, l, q) {
    const out = fac.slice(), m = n - 1, b = (a + 1) % 3, c = (a + 2) % 3;
    for (let f = 0; f < 6; f++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const [fa, fs] = AX[f], p = [0, 0, 0];
      p[fa] = fs > 0 ? m : 0; p[(fa + 1) % 3] = i; p[(fa + 2) % 3] = j;
      if (l !== null && p[a] !== l) continue;
      const r = p.slice(), v = [0, 0, 0]; v[fa] = fs;
      for (let k = (q + 4) % 4; k--;) { [r[b], r[c]] = [m - r[c], r[b]]; [v[b], v[c]] = [-v[c], v[b]]; }
      out[at(AX.findIndex(([x, s]) => v[x] === s), ...r, n)] = fac[at(f, ...p, n)];
    }
    return out;
  }
  const solvedFac = n => HOME.flatMap(c => Array(n * n).fill(c));
  const isSolved = (f, n) => f.every((c, i) => c === f[(i / n / n | 0) * n * n]);

  // Moves: {f: face number, q: 1 clockwise, -1 counter, 2 half}. Written R, R', R2.
  const parse = s => s.split(/\s+/).filter(Boolean).map(t => ({ f: L.indexOf(t[0]), q: t[1] === '2' ? 2 : t[1] === "'" ? -1 : 1 }));
  const name = m => L[m.f] + (m.q === 2 ? '2' : m.q < 0 ? "'" : '');
  const inv = ms => ms.slice().reverse().map(m => ({ f: m.f, q: m.q === 2 ? 2 : -m.q }));
  const real = (f, fr) => f === 0 || f === 3 ? f : SIDE[(SIDE.indexOf(f) + fr) % 4]; // face as held -> face on the cube
  const PERM = AX.map(([a, s], f) => turn(Array.from({ length: 54 }, (_, i) => i), 3, a, s > 0 ? 2 : 0, -s));
  const YROT = turn(Array.from({ length: 54 }, (_, i) => i), 3, 1, null, -1);
  const perm = (fac, p) => p.map(i => fac[i]);
  const run = (fac, ms, fr = 0) => { for (const m of ms) for (let k = (m.q + 4) % 4; k--;) fac = perm(fac, PERM[real(m.f, fr)]); return fac; };
  const look = (fac, fr) => { while (fr--) fac = perm(fac, YROT); return fac; };
  // Turns the whole cube until yellow is on top and green in front.
  function upright(fac) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) {
      let g = turn(fac, 3, 0, null, i); g = turn(g, 3, 1, null, j); if (k) g = turn(turn(g, 3, 2, null, 1), 3, 1, null, 0);
      for (let y = 0; y < 4; y++) { if (g[4] === 3 && g[22] === 2) return g; g = turn(g, 3, 1, null, 1); }
    }
    return fac;
  }

  // Slots by sticker position. Edges: UR UF UL UB DR DF DL DB FR FL BL BR. Corners: URF UFL ULB UBR DFR DLF DBL DRB.
  const E = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
  const C = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
  const ctr = i => (i / 9 | 0) * 9 + 4;
  const fits = (g, s) => s.every(i => g[i] === g[ctr(i)]);
  const placed = (g, s) => s.every(i => s.some(j => g[i] === g[ctr(j)]));
  const count = (g, list) => list.filter(s => fits(g, s)).length;
  const down = E.slice(4, 8), mid = E.slice(8), up = E.slice(0, 4), dc = C.slice(4), uc = C.slice(0, 4);

  const petals = g => up.filter(s => g[s[0]] === 0).length + count(g, down);
  const STAGE = [
    petals, g => count(g, down), g => count(g, dc), g => count(g, mid),
    g => up.filter(s => g[s[0]] === 3).length, g => count(g, up),
    g => uc.filter(s => placed(g, s)).length, g => count(g, uc)
  ];
  function stage(g) {
    if (STAGE[1](g) < 4) return petals(g) < 4 ? 0 : 1;
    for (let s = 2; s < 8; s++) if (STAGE[s](g) < 4) return s;
    return 8;
  }

  const A = {
    trigger: "R U R' U'", right: "U R U' R' U' F' U F", left: "U' L' U L U F U' F'",
    cross: "F R U R' U' F'", sune: "R U R' U R U2 R'", cycle: "U R U' L' U R' U' L", twist: "R' D' R D"
  };
  const P = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, parse(v)]));
  const U = k => k ? [{ f: 0, q: k === 3 ? -1 : k }] : [];
  const rep = (a, n) => Array.from({ length: n }, () => a).flat();
  const dist = (a, b) => Math.min((a - b + 4) % 4, (b - a + 4) % 4);

  // Shortest way to add one petal to the daisy: walk outwards from the white edges' places.
  function petal(g) {
    const spot = [], of = {}; E.forEach(s => s.forEach((i, k) => { of[i] = s[1 - k]; spot.push(i); }));
    const start = spot.filter(i => g[i] === 0), cols = start.map(i => g[of[i]]);
    const good = p => p.filter((i, k) => i < 9 || (i > 26 && i < 36 && g[ctr(of[i])] === cols[k])).length;
    const to = PERM.map(p => { const t = []; p.forEach((from, i) => t[from] = i); return t; });
    const need = good(start) + 1, seen = new Set([start.join()]); let list = [[start, []]];
    while (list.length) {
      const next = [];
      for (const [p, path] of list) for (const f of [2, 1, 4, 0, 5, 3]) {
        if (path.length && path[path.length - 1].f === f) continue;
        let r = p;
        for (const q of [1, 2, -1]) {
          r = r.map(i => to[f][i]);
          const key = r.join(); if (seen.has(key)) continue; seen.add(key);
          const way = [...path, { f, q }];
          if (good(r) >= need) return way;
          next.push([r, way]);
        }
      }
      list = next;
    }
  }

  // The next thing to do: which side to face, and one or more short sequences with their reason.
  function next(fac, cur = 0) {
    const s = stage(fac); let best = null;
    const offer = (cost, fr, ...chunks) => {
      cost += dist(fr, cur) * .6;
      if (!best || cost < best.cost) best = { cost, s, fr, chunks: chunks.filter(c => c[0].length).map(([alg, why]) => ({ alg, why })) };
    };
    const seen = f => { for (let r = 0; r < 4; r++) f(look(fac, r), r); };
    if (s === 0) {
      const g = look(fac, cur);
      offer(0, cur, [petal(g), 'نرفع حافة بيضاء إلى جوار المركز الأصفر، دون أن نُنزل ما رفعناه قبلها.']);
    } else if (s === 1) seen((g, r) => {
      for (let k = 0; k < 4; k++) { const h = run(g, U(k)); if (h[7] === 0 && h[19] === h[22]) offer(k ? 1 : 0, r, [U(k), 'ندير الطبقة العليا حتى يطابق جانبُ الحافة البيضاء مركزَ الوجه الأمامي.'], [parse('F2'), 'تطابق اللونان، فننزل الحافة إلى الأبيض بنصف لفة.']); }
    });
    else if (s === 2) {
      const have = STAGE[2](fac);
      seen((g, r) => {
        for (let k = 0; k < 4; k++) for (let n = 1; n < 6; n++) {
          if (STAGE[2](run(run(g, U(k)), rep(P.trigger, n))) > have) {
            offer(n * 4 + k, r, [U(k), 'نضع الزاوية البيضاء فوق مكانها الصحيح: بين المركزين اللذين يحملان لونيها الآخرين.'],
              ...Array.from({ length: n }, (_, i) => [P.trigger, i ? 'الزاوية لم تستقر بعد، فنكرر الحركات الأربع نفسها.' : 'فوق، يسار، تحت، يمين. نكررها حتى تنزل الزاوية والأبيض إلى الأسفل.']));
            break;
          }
        }
        if (!fits(g, C[4])) offer(60, r, [P.trigger, 'هذه الزاوية في مكان خاطئ. نخرجها إلى الأعلى أولًا ثم نعيد إنزالها.']);
      });
    } else if (s === 3) {
      const have = STAGE[3](fac);
      seen((g, r) => {
        for (let k = 0; k < 4; k++) for (const w of ['right', 'left']) if (STAGE[3](run(run(g, U(k)), P[w])) > have)
          offer(k, r, [U(k), 'نبحث في الأعلى عن حافة بلا أصفر، وندير حتى يطابق جانبها المركز الأمامي فيتكوّن خط عمودي.'],
            [P[w], w === 'right' ? 'لون الحافة العلوي يطابق الوجه الأيمن، فنستخدم خوارزمية اليمين.' : 'لون الحافة العلوي يطابق الوجه الأيسر، فنستخدم خوارزمية اليسار.']);
        if (!fits(g, E[8])) offer(20, r, [P.right, 'كل الحواف المتبقية في الأعلى فيها أصفر. نخرج هذه الحافة من مكانها الخاطئ أولًا.']);
      });
    } else if (s === 4) {
      const n = STAGE[4](fac);
      seen((g, r) => {
        const y = i => g[i] === 3;
        if (n === 0) offer(0, r, [P.cross, 'نقطة صفراء فقط. نطبق الخوارزمية من أي جهة فيظهر حرف L.']);
        else if (y(3) && y(5)) offer(0, r, [P.cross, 'خط أصفر: نمسكه أفقيًا ثم نطبق الخوارزمية فيكتمل الصليب.']);
        else if (y(1) && y(3)) offer(0, r, [P.cross, 'حرف L: نمسكه بحيث يشير إلى الخلف واليسار. بعدها يظهر خط.']);
      });
    } else if (s === 5) {
      seen((g, r) => {
        for (let k = 0; k < 4; k++) {
          const h = run(g, U(k)), ok = i => fits(h, E[i]);
          if (STAGE[5](h) === 4) offer(-9, r, [U(k), 'الحواف مرتبة. ندير الطبقة العليا حتى تطابق مراكزها.']);
          else if (ok(0) && ok(3)) offer(k ? .1 : 0, r, [U(k), 'ندير الأعلى حتى تطابق حافتان متجاورتان مركزيهما.'], [[...P.sune, ...U(1)], 'الحافتان الصحيحتان في الخلف واليمين. تبدّل الخوارزمية الحافتين الأخريين.']);
          else if (ok(1) && ok(3)) offer(5, r, [U(k), 'الحافتان الصحيحتان متقابلتان: واحدة أمامك وواحدة في الخلف.'], [P.sune, 'نطبق الخوارزمية مرة، فتصبح الصحيحتان متجاورتين.']);
        }
      });
    } else if (s === 6) {
      const n = STAGE[6](fac);
      seen((g, r) => {
        if (placed(g, C[0])) offer(0, r, [P.cycle, 'هذه الزاوية في مكانها الصحيح، ولو كان اتجاهها خاطئًا. نثبتها أمامنا على اليمين وندوّر الثلاث الباقية.']);
        else if (n === 0) offer(9, r, [P.cycle, 'لا توجد زاوية في مكانها. نطبق الخوارزمية مرة فتظهر واحدة صحيحة.']);
      });
    } else if (s === 7) {
      let g = look(fac, cur); const chunks = [];
      const bad = h => uc.some(c => h[c[0]] !== 3);
      while (bad(g)) {
        let k = 0; while (run(g, U(k))[8] === 3) k++;
        if (k === 3 || k) { chunks.push([U(k), 'ندير الطبقة العليا فقط لنأتي بالزاوية التالية إلى المكان نفسه. لا تغيّر مسكة المكعب.']); g = run(g, U(k)); }
        for (let i = 0; g[8] !== 3; i++) { chunks.push([P.twist, i ? 'الأصفر لم يصل إلى الأعلى بعد، فنكرر.' : 'تحت، يسار، فوق، يمين. نكررها حتى يصبح الأصفر في الأعلى، والأسفل المتخربط سيعود وحده.']); g = run(g, P.twist); }
      }
      for (let k = 1; k < 4; k++) if (isSolved(run(g, U(k)), 3)) chunks.push([U(k), 'الدوران الأخير، وينتهي المكعب.']);
      offer(0, cur, ...chunks);
    }
    return best;
  }

  const rnd = n => Math.random() * n | 0;
  function scramble(n, len) {
    const out = []; let last = -1;
    while (out.length < len) {
      const a = rnd(3), l = n === 3 ? rnd(2) * 2 : rnd(n), id = a * 9 + l;
      if (id === last || (out.length > 1 && out[out.length - 1].a === a && out[out.length - 2].a === a)) continue;
      last = id; out.push({ a, l, q: [1, -1, 2][rnd(3)] });
    }
    return out;
  }
  // A random cube solved up to stage s, with at most "left" pieces still to do in it.
  function practice(s, left = 4) {
    for (;;) {
      let f = solvedFac(3);
      for (const m of scramble(3, 25)) f = turn(f, 3, m.a, m.l, m.q);
      const go = () => { const p = next(f); f = run(f, p.chunks.flatMap(c => c.alg), p.fr); };
      while (stage(f) < s) go();
      while (s < 4 && stage(f) === s && STAGE[s](f) < 4 - left) go();
      if (stage(f) === s) return f;
    }
  }

  // Which stickers keep their colour while a stage is taught. set = colours of the piece, c = this sticker.
  const MASK = [
    (set, c) => set.length < 3 && (set.length === 1 || set.includes(0)),
    (set, c) => set.length < 3 && (set.length === 1 || set.includes(0)),
    (set, c) => set.length === 1 || set.includes(0),
    (set, c) => set.length === 1 || !set.includes(3),
    (set, c) => !set.includes(3) || c === 3 && set.length < 3,
    (set, c) => !set.includes(3) || set.length < 3,
    () => true, () => true
  ];
  // The picture of what a stage should reach.
  function goal(s) {
    if (s > 0) return solvedFac(3);
    return run(solvedFac(3), parse('F2 R2 B2 L2'));
  }

  const CASES = {
    f2l: [
      ['الزوج جاهز على اليمين', "U R U' R'", 'القطعتان ملتصقتان في الأعلى. نبعدهما، نفتح المكان، نعيدهما، ثم ننزلهما معًا.'], ['الزوج جاهز على اليسار', "U' F' U F", 'مرآة الحالة الأولى: الفكرة نفسها بالوجه الأمامي.'],
      ['منفصلان، والإدخال من اليمين', "R U R'", 'نرفع المكان بالوجه الأيمن فتلتقي القطعتان، ثم ننزلهما معًا.'], ['منفصلان، والإدخال من الأمام', "F' U' F", 'مرآة الحالة السابقة: نرفع المكان بالوجه الأمامي.'],
      ['الأبيض إلى الأعلى، من اليمين', "R U2 R' U' R U R'", 'أبيض الزاوية إلى الأعلى. نفصل القطعتين أولًا، ثم ندخلهما كالحالة الثالثة.'], ['الأبيض إلى الأعلى، من الأمام', "F' U2 F U F' U' F", 'مرآة الحالة السابقة بالوجه الأمامي.']
    ],
    ollE: [['خط أفقي', "F R U R' U' F'", 'أمسك الخط الأصفر أفقيًا.'], ['حرف L', "F U R U' R' F'", 'يشير حرف L إلى الخلف واليسار.'], ['نقطة', "F R U R' U' F' U2 F U R U' R' F'", 'المركز وحده أصفر. خوارزمية الخط، ثم نصف لفة للأعلى، ثم خوارزمية حرف L.']],
    ollC: [
      ['السمكة (Sune)', "R U R' U R U2 R'", 'زاوية صفراء واحدة في الأعلى. ضعها في الأمام يسارًا.'], ['السمكة المعكوسة (Antisune)', "R U2 R' U' R U' R'", 'زاوية صفراء واحدة في الأعلى. ضعها في الخلف يمينًا.'],
      ['H', "R U R' U R U' R' U R U2 R'", 'لا زوايا صفراء في الأعلى، وأصفران على كل من اليمين واليسار.'], ['Pi', "R U2 R2 U' R2 U' R2 U2 R", 'لا زوايا صفراء في الأعلى، وأصفران على اليسار فقط.'],
      ['المصباحان (U)', "R2 D R' U2 R D' R' U2 R'", 'زاويتان صفراوان في الخلف، والأصفران الآخران ينظران إليك.'], ['T', "L F R' F' L' F R F'", 'زاويتان صفراوان على اليمين، والآخران ينظران إلى الأمام والخلف.'], ['ربطة العنق (L)', "F' L F R' F' L' F R", 'زاويتان صفراوان متقابلتان قطريًا، وأصفر ينظر إليك من الأمام يمينًا.']
    ],
    pllC: [['زاويتان متجاورتان (T)', "R U R' U' R' F R2 U' R' U' R U R' F'", 'جانب واحد زاويتاه بلون واحد. ضعه على اليسار.'], ['زاويتان متقابلتان (Y)', "F R U' R' U' R U R' F' R U R' U' R' F R F'", 'لا يوجد جانب زاويتاه بلون واحد. نفّذها من أي جهة.']],
    pllE: [
      ['ثلاث حواف (Ua)', "R U' R U R U R U' R' U' R2", 'الجانب المكتمل في الخلف، وحافة الأمام مكانها اليمين.'], ['ثلاث حواف بالعكس (Ub)', "R2 U R U R' U' R' U' R' U R'", 'الجانب المكتمل في الخلف، وحافة الأمام مكانها اليسار.'],
      ['حافتان متقابلتان (H)', "R2 U2 R U2 R2 U2 R2 U2 R U2 R2", 'كل حافة تقابل مكانها الصحيح.'], ['حافتان متجاورتان (Z)', "R' U' R U' R U R U' R' U R U R2 U' R' U2", 'حافة الأمام مكانها اليسار، وحافة اليمين مكانها الخلف.']
    ]
  };

  const LESSONS = [
    { id: 'basics', lv: 0, t: 'تعرّف على المكعب', d: 'القطع الثلاث واتجاهات الحركة' },
    { id: 's0', lv: 0, s: 0, t: 'الوردة', d: 'أربع حواف بيضاء حول الأصفر', left: [2, 3, 4],
      idea: ['هدفنا الأول وردة: مركز أصفر حوله أربع حواف بيضاء. لا يهم ترتيبها ولا لون جانبها.', 'هذه أسهل بداية، لأنك لا تحتاج فيها إلى أي خوارزمية.'] },
    { id: 's1', lv: 0, s: 1, t: 'الصليب الأبيض', d: 'إنزال كل حافة إلى مركزها', left: [4, 4, 4],
      idea: ['ننزل كل حافة بيضاء من الوردة إلى الوجه الأبيض في الأسفل.', 'القاعدة: طابق جانب الحافة مع مركز الوجه، ثم أدر ذلك الوجه نصف لفة.'] },
    { id: 's2', lv: 0, s: 2, t: 'زوايا الطبقة الأولى', d: 'أربع حركات تتكرر: فوق، يسار، تحت، يمين', left: [1, 2, 4], key: A.trigger,
      idea: ['نضع كل زاوية بيضاء فوق مكانها أمامنا على اليمين، ثم نكرر أربع حركات حتى تنزل.', 'احفظها هكذا: فوق، يسار، تحت، يمين. ستستخدمها في كل مستوى لاحق.'] },
    { id: 's3', lv: 0, s: 3, t: 'الطبقة الوسطى', d: 'خوارزمية لليمين ومرآتها لليسار', left: [1, 2, 4], key: A.right,
      idea: ['ندخل أربع حواف ليس فيها أصفر. كوّن خطًا عموديًا مع المركز، ثم انظر إلى لون الحافة العلوي.', 'إن طابق اليمين فخوارزمية اليمين، وإن طابق اليسار فمرآتها.'] },
    { id: 's4', lv: 0, s: 4, t: 'الصليب الأصفر', d: 'من نقطة إلى L إلى خط إلى صليب', left: [4, 4, 4], key: A.cross,
      idea: ['انظر إلى الحواف الصفراء فقط في الأعلى: ستجد نقطة أو حرف L أو خطًا.', 'خوارزمية واحدة تنقلك بينها حتى يكتمل الصليب.'] },
    { id: 's5', lv: 0, s: 5, t: 'ترتيب حواف الصليب', d: 'مطابقة الحواف مع المراكز', left: [4, 4, 4], key: A.sune,
      idea: ['الصليب الأصفر جاهز، لكن جوانبه قد لا تطابق المراكز.', 'أدر الأعلى حتى تطابق حافتان متجاورتان، وضعهما في الخلف واليمين، ثم طبّق الخوارزمية.'] },
    { id: 's6', lv: 0, s: 6, t: 'أماكن الزوايا', d: 'كل زاوية في بيتها', left: [4, 4, 4], key: A.cycle,
      idea: ['ابحث عن زاوية ألوانها الثلاثة تطابق المراكز المحيطة بها، ولو كانت ملفوفة.', 'ضعها أمامك على اليمين، وطبّق الخوارزمية مرة أو مرتين.'] },
    { id: 's7', lv: 0, s: 7, t: 'لفّ الزوايا وإنهاء المكعب', d: 'أربع حركات تتكرر: تحت، يسار، فوق، يمين', left: [4, 4, 4], key: A.twist,
      idea: ['كل القطع في أماكنها، وبقي لفّ الزوايا حتى يصبح الأصفر في الأعلى.', 'سيبدو الأسفل متخربطًا أثناء العمل. هذا طبيعي: أكمل كل زاوية، ولا تدر بينها إلا الطبقة العليا.'] },
    { id: 'guided', lv: 1, t: 'حل كامل مع المدرّب', d: 'المراحل الثماني متصلة' },
    { id: 'solo', lv: 1, t: 'حل كامل وحدك', d: 'والتلميح موجود عند الحاجة' },
    { id: 'f2l', lv: 2, t: 'أزواج F2L', d: 'زاوية وحافة معًا بدل مرحلتين', cs: 'f2l', mask: 3,
      idea: ['المحترف لا يحل الزاوية ثم الحافة، بل يجمعهما زوجًا ويدخلهما معًا. هذا أكبر توفير في الوقت.', 'افهم حركة الزوج أكثر من حفظ الخطوات، وتابع القطعتين الملوّنتين بعينك.'] },
    { id: 'ollE', lv: 2, t: 'OLL: الصليب', d: '3 حالات', cs: 'ollE', mask: 4,
      idea: ['خوارزمية لكل شكل بدل تكرار خوارزمية واحدة.', 'تعرّف على الشكل أولًا، ثم نفّذ دون توقف.'] },
    { id: 'ollC', lv: 2, t: 'OLL: الوجه الأصفر', d: '7 حالات', cs: 'ollC', mask: 8,
      idea: ['بعد الصليب توجد سبع حالات للزوايا. خوارزمية واحدة تجعل الوجه كله أصفر.', 'ابدأ بالسمكة ومعكوستها، فهما الأكثر استخدامًا.'] },
    { id: 'pllC', lv: 2, t: 'PLL: الزوايا', d: 'حالتان', cs: 'pllC',
      idea: ['الوجه الأصفر كامل، وبقي ترتيب الجوانب. نبدأ بالزوايا.', 'إن وجدت جانبًا زاويتاه بلون واحد فالحالة T، وإلا فالحالة Y.'] },
    { id: 'pllE', lv: 2, t: 'PLL: الحواف', d: '4 حالات، ثم ينتهي المكعب', cs: 'pllE',
      idea: ['آخر خطوة: تبديل الحواف فقط.', 'إن وجدت جانبًا كاملًا فضعه في الخلف، والحالة Ua أو Ub.'] },
    { id: 'review', lv: 2, t: 'مراجعة من الذاكرة', d: '6 حالات عشوائية في كل مرة' }
  ];

  self.Coach = { AX, HOME, L, SIDE, at, turn, solvedFac, isSolved, parse, name, inv, real, run, look, upright, stage, STAGE, next, scramble, practice, goal, MASK, CASES, LESSONS, A };
})();
