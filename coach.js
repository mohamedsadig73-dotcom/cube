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
  // Long sequences in short parts, each with words to remember it by.
  const halves = w => w === 'right'
    ? [[P.right.slice(0, 4), 'لونها العلوي يطابق اليمين. نبعدها ونفتح المكان: يسار، فوق، يمين، تحت.', [7]], [P.right.slice(4), 'ندخلها من الأمام: يمين، لفّ عكس الساعة، يسار، لفّ مع الساعة.']]
    : [[P.left.slice(0, 4), 'لونها العلوي يطابق اليسار. نبعدها ونفتح المكان: يمين، الأيسر فوق، يسار، الأيسر تحت.', [7]], [P.left.slice(4), 'ندخلها من الأمام: يسار، لفّ مع الساعة، يمين، لفّ عكس الساعة.']];
  const sandwich = (say = '') => [[P.cross.slice(0, 1), say + 'نلفّ الوجه الأمامي مع الساعة.'], [P.trigger, 'الحركات الأربع التي تعرفها: فوق، يسار، تحت، يمين.'], [P.cross.slice(5), 'نعيد الوجه الأمامي كما كان.']];
  const suneParts = lit => [[P.sune.slice(0, 4), 'الجزء الأول: فوق، يسار، تحت، يسار.', lit], [P.sune.slice(4), 'الجزء الثاني: فوق، يسار مرتين، تحت.']];
  const cycleParts = (say = '', lit) => [[P.cycle.slice(0, 4), say + 'يسار، فوق، يمين، ثم الأيسر فوق.', lit], [P.cycle.slice(4), 'يسار، تحت، يمين، ثم الأيسر تحت.']];
  const rep = (a, n) => Array.from({ length: n }, () => a).flat();
  const dist = (a, b) => Math.min((a - b + 4) % 4, (b - a + 4) % 4);

  const ID = Array.from({ length: 54 }, (_, i) => i);
  const cameFrom = (alg, i) => run(ID, alg)[i]; // where the sticker now at i was before alg
  // Turns of the top row that leave no petal above a column.
  const empty = (g, slot) => U([0, 1, 3, 2].find(k => run(g, U(k))[slot] !== 0));

  // The next thing to do: which side to face, and one or more short sequences with their reason.
  function next(fac, cur = 0) {
    const s = stage(fac); let best = null;
    const offer = (cost, fr, ...chunks) => {
      cost += dist(fr, cur) * .6;
      if (!best || cost < best.cost) best = { cost, s, fr, chunks: chunks.filter(c => c[0].length).map(([alg, why, lit]) => ({ alg, why, lit })) };
    };
    const seen = f => { for (let r = 0; r < 4; r++) f(look(fac, r), r); };
    if (s === 0) {
      const busyUp = 'المكان فوقها فيه بتلة. ندير الصف العلوي حتى يفرغ.';
      seen((g, r) => {
        const add = (cost, lit, ...c) => { const list = c.filter(x => x[0].length); list[0].push([lit]); offer(cost + list.length, r, ...list); };
        if (g[23] === 0) add(0, 23, [empty(g, 5), busyUp], [parse('R'), 'الأبيض أمامك في الطبقة الوسطى. نرفع العمود الذي فيه القطعة.']);
        if (g[21] === 0) add(0, 21, [empty(g, 3), busyUp], [parse("L'"), 'الأبيض أمامك في الطبقة الوسطى. نرفع العمود الذي فيه القطعة.']);
        if (g[28] === 0 && !fits(g, E[5])) add(.5, 28, [empty(g, 7), busyUp], [parse('F2'), 'الأبيض في أسفل المكعب. نلفّ الوجه الأمامي مرتين فيصعد.']);
        for (const [at, k, slot, up, c] of [[19, [], 5, 'R', 1], [25, empty(g, 7), 3, "L'", 1.2]]) if (g[at] === 0) {
          const h = run(run(g, k), parse('F'));
          add(c, at, [k, busyUp], [parse('F'), 'الأبيض ينظر إليك من ' + (at === 19 ? 'الأعلى' : 'الأسفل') + '. نلفّ الوجه الأمامي مرة ليصبح في الوسط.'], [empty(h, slot), busyUp], [parse(up), 'أصبحت في الوسط. نرفع العمود الذي هي فيه.']);
        }
      });
    } else if (s === 1) seen((g, r) => {
      for (let k = 0; k < 4; k++) { const h = run(g, U(k)); if (h[7] === 0 && h[19] === h[22]) offer(k ? 1 : 0, r, [U(k), 'ندير الصف العلوي حتى يطابق جانبُ الحافة المركزَ الذي تحته.', [cameFrom(U(k), 7)]], [parse('F2'), 'تطابق اللونان، فنلفّ الوجه الأمامي مرتين وتنزل الحافة.', [7]]); }
    });
    else if (s === 2) {
      const have = STAGE[2](fac);
      seen((g, r) => {
        for (let k = 0; k < 4; k++) for (let n = 1; n < 6; n++) {
          if (STAGE[2](run(run(g, U(k)), rep(P.trigger, n))) > have) {
            offer(n * 4 + k, r, [U(k), 'نضع الزاوية البيضاء فوق بيتها: بين المركزين اللذين يحملان لونيها.', [cameFrom(U(k), 8)]],
              ...Array.from({ length: n }, (_, i) => [P.trigger, i ? 'الزاوية لم تستقر بعد، فنكرر الحركات الأربع نفسها.' : 'فوق، يسار، تحت، يمين. نكررها حتى تنزل الزاوية والأبيض إلى الأسفل.', i ? null : [8]]));
            break;
          }
        }
        if (!fits(g, C[4])) offer(60, r, [P.trigger, 'هذه الزاوية عالقة في الأسفل. نخرجها إلى الأعلى أولًا، ثم نعيدها إلى بيتها.', [29]]);
      });
    } else if (s === 3) {
      const have = STAGE[3](fac);
      seen((g, r) => {
        for (let k = 0; k < 4; k++) for (const w of ['right', 'left']) if (STAGE[3](run(run(g, U(k)), P[w])) > have)
          offer(k, r, [U(k), 'حافة بلا أصفر. ندير الصف العلوي حتى يطابق جانبها المركز الأمامي.', [cameFrom(U(k), 7)]],
            ...halves(w));
        if (!fits(g, E[8])) offer(20, r, [P.right, 'كل حواف الأعلى فيها أصفر. نخرج هذه الحافة العالقة أولًا بخوارزمية اليمين.', [23]]);
      });
    } else if (s === 4) {
      const n = STAGE[4](fac), g = look(fac, cur);
      for (const k of [0, 1, 3, 2]) {
        const h = run(g, U(k)), y = i => h[i] === 3;
        if (n === 0) { if (!k) offer(0, cur, ...sandwich('نقطة صفراء فقط. نبدأ من أي جهة: ')); }
        else if (y(3) && y(5)) offer(k ? 1 : 0, cur, [U(k), 'خط أصفر. ندير الصف العلوي حتى يصبح الخط أفقيًا.'], ...sandwich('الخط أفقي. '));
        else if (y(1) && y(3)) offer(k ? 1 : 0, cur, [U(k), 'حرف L. ندير الصف العلوي حتى يصبح في الخلف واليسار.'], ...sandwich('حرف L في مكانه. '));
      }
    } else if (s === 5) {
      seen((g, r) => {
        for (let k = 0; k < 4; k++) {
          const h = run(g, U(k)), ok = i => fits(h, E[i]);
          if (STAGE[5](h) === 4) offer(-9, r, [U(k), 'الحواف مرتبة. ندير الطبقة العليا حتى تطابق مراكزها.']);
          else if (ok(0) && ok(3)) offer(k ? .1 : 0, r, [U(k), 'ندير الصف العلوي حتى تطابق حافتان متجاورتان مركزيهما.', [cameFrom(U(k), 1), cameFrom(U(k), 5)]], ...suneParts(k ? null : [1, 5]), [U(1), 'أخيرًا: الصف العلوي إلى اليسار حتى تطابق كلها.']);
          else if (ok(1) && ok(3)) offer(5, r, [U(k), 'الحافتان الصحيحتان متقابلتان: واحدة أمامك وواحدة في الخلف.'], ...suneParts());
        }
      });
    } else if (s === 6) {
      const n = STAGE[6](fac);
      seen((g, r) => {
        if (placed(g, C[0])) offer(0, r, ...cycleParts('هذه الزاوية في مكانها، فنثبتها هنا وندوّر الثلاث الباقية. ', [8]));
        else if (n === 0) offer(9, r, ...cycleParts('لا توجد زاوية في مكانها. ننفذها مرة فتظهر واحدة صحيحة. '));
      });
    } else if (s === 7) {
      let g = look(fac, cur); const chunks = [];
      const bad = h => uc.some(c => h[c[0]] !== 3);
      while (bad(g)) {
        let k = 0; while (run(g, U(k))[8] === 3) k++;
        if (k === 3 || k) { chunks.push([U(k), 'ندير الصف العلوي فقط لنأتي بالزاوية التالية إلى المكان نفسه، ولا نغيّر المسكة.']); g = run(g, U(k)); }
        let first = [8];
        for (let i = 0; g[8] !== 3; i++) { chunks.push([P.twist, i ? 'الأصفر لم يصل إلى الأعلى بعد، فنكرر.' : 'تحت، ثم الصف السفلي يسار، فوق، ثم الصف السفلي يمين. نكررها حتى يصبح الأصفر فوق.', first]); first = null; g = run(g, P.twist); }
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
    { id: 's0', rec: 'ابدأ بالأبيض الذي في الوسط، ثم الذي في الأسفل، ثم الذي ينظر إليك.', lv: 0, s: 0, t: 'الوردة', d: 'أربع حواف بيضاء حول الأصفر' },
    { id: 's1', rec: 'طابق جانب الحافة مع مركزها، ثم لفّتان للوجه الأمامي.', lv: 0, s: 1, t: 'الصليب الأبيض', d: 'إنزال كل حافة إلى مركزها' },
    { id: 's2', rec: 'زاوية بيضاء فوق بيتها، وبيتها أمامك على اليمين، ثم كرّر الأربع.', lv: 0, s: 2, t: 'زوايا الطبقة الأولى', d: 'أربع حركات تتكرر: فوق، يسار، تحت، يمين', key: A.trigger },
    { id: 's3', rec: 'حافة بلا أصفر، ثم خط عمودي، ثم انظر إلى لونها العلوي لتعرف الجهة.', lv: 0, s: 3, t: 'الطبقة الوسطى', d: 'خوارزمية لليمين ومرآتها لليسار', key: A.right },
    { id: 's4', rec: 'اضبط الخط أو حرف L أولًا، ثم نفّذ الخوارزمية، وكرّر حتى يكتمل الصليب.', lv: 0, s: 4, t: 'الصليب الأصفر', d: 'من نقطة إلى L إلى خط إلى صليب', key: A.cross },
    { id: 's5', rec: 'أدر حتى تطابق حافتان، ضعهما في الخلف واليمين، ثم نفّذ.', lv: 0, s: 5, t: 'ترتيب حواف الصليب', d: 'مطابقة الحواف مع المراكز', key: A.sune },
    { id: 's6', rec: 'ضع الزاوية الصحيحة أمامك على اليمين، ثم نفّذ.', lv: 0, s: 6, t: 'أماكن الزوايا', d: 'كل زاوية في بيتها', key: A.cycle },
    { id: 's7', rec: 'كرّر الأربع حتى يصبح الأصفر فوق، ثم أدر الصف العلوي فقط إلى التالية.', lv: 0, s: 7, t: 'لفّ الزوايا وإنهاء المكعب', d: 'أربع حركات تتكرر: تحت، يسار، فوق، يمين', key: A.twist },
    { id: 'guided', lv: 1, t: 'حل كامل مع المدرّب', d: 'المراحل الثماني متصلة' },
    { id: 'solo', lv: 1, t: 'حل كامل وحدك', d: 'والتلميح موجود عند الحاجة' },
    { id: 'f2l', lv: 2, t: 'أزواج F2L', d: 'زاوية وحافة معًا بدل مرحلتين', cs: 'f2l', mask: 3 },
    { id: 'ollE', lv: 2, t: 'OLL: الصليب', d: '3 حالات', cs: 'ollE', mask: 4 },
    { id: 'ollC', lv: 2, t: 'OLL: الوجه الأصفر', d: '7 حالات', cs: 'ollC', mask: 8 },
    { id: 'pllC', lv: 2, t: 'PLL: الزوايا', d: 'حالتان', cs: 'pllC' },
    { id: 'pllE', lv: 2, t: 'PLL: الحواف', d: '4 حالات، ثم ينتهي المكعب', cs: 'pllE' },
    { id: 'review', lv: 2, t: 'مراجعة من الذاكرة', d: '6 حالات عشوائية في كل مرة' }
  ];

  self.Coach = { AX, HOME, L, SIDE, at, turn, solvedFac, isSolved, parse, name, inv, real, run, look, upright, stage, STAGE, next, scramble, practice, goal, MASK, CASES, LESSONS, A, P, ID, MIX: { E, C, up, uc, fits, placed, count, U, rep, halves, sandwich, suneParts, cycleParts } };
})();
