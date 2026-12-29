// The course. A lesson is a list of small steps; a step is: card (understand), watch, do (try), quiz (test).
// Cubes are made fresh every time, so a repeated test is a new example. Facelet numbers are as seen from the front in use ("fr").
(() => {
  const K = Coach, { P, ID, run, look, stage, STAGE, solvedFac, next, practice, MASK, CASES, parse, inv, MIX } = K;
  const { E, C, up, uc, fits, placed, count, U, rep, halves, sandwich, suneParts, cycleParts } = MIX;
  const rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)], mixUp = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const until = (make, ok) => { for (let i = 0; i < 3000; i++) { const x = make(); if (ok(x)) return x; } throw Error('no example found'); };
  // Goes through a shuffled list, so questions do not repeat until all were asked.
  const inTurn = list => { let q = []; return () => (q.length ? q : q = mixUp(list)).pop(); };
  const parts = l => l.filter(c => c[0].length).map(([alg, why, lit]) => ({ alg, why, lit }));
  const flat = l => l.flatMap(c => c[0]);
  const CN = ['الأبيض', 'الأحمر', 'الأخضر', 'الأصفر', 'البرتقالي', 'الأزرق'];
  const undo = (f, alg, fr = 0) => run(f, inv(alg), fr);

  /* ---------- examples: cubes solved up to a stage and mixed after it ---------- */
  const spinTop = f => run(f, U(rnd(4)));
  function twisted(f) { const r = rnd(4), k = 1 + rnd(3); return run(f, [...rep(P.twist, 2), ...U(k), ...rep(P.twist, 4), ...U(4 - k)], r); }
  const edgesDone = () => { let f = solvedFac(3); for (let i = rnd(3); i--;) f = run(f, P.cycle, rnd(4)); return Math.random() < .7 ? twisted(f) : f; };     // stage 6 or 7
  const crossDone = () => { let f = edgesDone(); for (let i = 1 + rnd(2); i--;) f = spinTop(run(f, P.sune, rnd(4))); return f; };                          // yellow cross made
  const shaped = s => spinTop(undo(crossDone(), parse(CASES.ollE[s === 'line' ? 0 : s === 'el' ? 1 : 2][1]), rnd(4)));                                     // yellow line, L or dot
  const twoLayers = () => Math.random() < .3 ? crossDone() : shaped(pick(['line', 'el', 'dot']));                                                          // two layers solved
  const oneLayer = (k = 1 + rnd(2)) => { let f = twoLayers(); while (k--) f = spinTop(undo(f, pick([P.right, P.left]), rnd(4))); return f; };              // first layer solved
  const whiteCross = (k = 1 + rnd(2)) => { let f = oneLayer(rnd(3)); while (k--) f = spinTop(run(f, rep(P.trigger, pick([1, 3, 5])), rnd(4))); return f; }; // white cross solved
  function flower() { let f = whiteCross(); for (const r of mixUp([0, 1, 2, 3])) { f = run(f, U(pick([0, 1, 2, 3].filter(k => look(run(f, U(k)), r)[7] !== 0)))); f = run(f, parse('F2'), r); } return spinTop(f); } // four petals up
  const seenFrom = (f, r) => look(f, r);

  /* ---------- shorthand for scenes and questions ---------- */
  const card = (say, why, o = {}) => ({ k: 'card', say, why, ...o });
  const show = make => [{ k: 'watch', make }, { k: 'do', lvl: 0, make }];
  const quiz = (n, make) => ({ k: 'quiz', n, make });
  const tryAll = (s, left) => ({ k: 'stage', s, lvl: 0, left }), alone = (s, left) => ({ k: 'stage', s, lvl: 2, left });
  const plan = (fac, fr = 0, o = {}) => { const p = next(fac, fr); return { fac, fr: p.fr, chunks: p.chunks, mask: MASK[p.s], ...o }; };
  const single = (list) => () => ({ fac: solvedFac(3), chunks: list.map(([a, why]) => ({ alg: parse(a), why })) });
  const memory = (say, why, alg, o = {}) => ({ q: 'turn', say, why, alg, ...o });

  /* ---------- 1: the pieces and the moves ---------- */
  const mixed = () => { let f = solvedFac(3); for (const m of K.scramble(3, 25)) f = K.turn(f, 3, m.a, m.l, m.q); return f; };
  const pairOf = (g, s) => s.map(i => g[i]), names = c => c.map(x => CN[x]);
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const kindSay = p => p.kind === 1 ? 'هذا مركز: لون واحد.' : p.kind === 2 ? 'هذه حافة: لونان.' : 'هذه زاوية: ثلاثة ألوان.';
  const basics = () => {
    const opp = inTurn([[3, 0], [2, 5], [1, 4], [0, 3], [5, 2], [4, 1]]), ctr = inTurn([[4, 3], [22, 2], [13, 4]]);
    const ed = inTurn([E[0], E[1], E[8]]), co = inTurn([C[0], C[1], C[3]]);
    const moves = list => { const next = inTurn(list); return quiz(4, () => { const a = parse(next()); return Math.random() < .5 ? { q: 'turn', alg: a, fac: solvedFac(3) } : { q: 'turn', alg: a, fac: solvedFac(3), say: 'نفّذ ما في الصورة', pic: a[0] }; }); };
    return [
      { t: 'المراكز', scenes: [
        card('من مكعب عشوائي إلى حل كامل', 'سنتقدم خطوة صغيرة بعد خطوة. في كل خطوة تشاهد، ثم تجرّب، ثم تُختبر. ولا ننتقل حتى تنجح.', { make: () => ({ fac: mixed() }), go: 'ابدأ' }),
        card('المركز لا يغيّر مكانه أبدًا', 'في وسط كل وجه مربع ثابت هو المركز. لونه هو لون الوجه كله عندما يُحل المكعب.', { lit: [4, 13, 22], mask: s => s.length === 1 }),
        card('المراكز المتقابلة ثابتة', 'الأصفر يقابل الأبيض، والأخضر يقابل الأزرق، والأحمر يقابل البرتقالي. سنمسك المكعب دائمًا والأصفر فوق.', { mask: s => s.length === 1 }),
        quiz(4, i => {
          if (i % 2) { const [a, b] = opp(); return { q: 'ask', say: `ما اللون المقابل لل${CN[a].slice(2)}؟`, fac: solvedFac(3), opts: mixUp([b, ...mixUp([0, 1, 2, 3, 4, 5].filter(c => c !== a && c !== b)).slice(0, 2)]).map(c => ({ t: CN[c], c, ok: c === b })), because: `${CN[a]} يقابل ${CN[b]} دائمًا.` }; }
          const [idx, c] = ctr(); return { q: 'tap', say: `المس مركز الوجه ${CN[c]}`, fac: mixed(), ok: p => p.kind === 1 && p.c === c, no: p => p.kind > 1 ? 'المركز هو المربع الأوسط في الوجه فقط.' : `هذا مركز الوجه ${CN[p.c]}.`, show: idx };
        })] },
      { t: 'الحواف', scenes: [
        card('الحافة قطعة لها لونان', 'تقع بين زاويتين، وعددها 12. بيت الحافة هو المكان الذي بين المركزين اللذين يحملان لونيها.', { lit: [7, 5, 23], mask: s => s.length === 2 }),
        quiz(3, i => {
          const f = mixed(); if (!i) return { q: 'tap', say: 'المس أي قطعة حافة', fac: f, ok: p => p.kind === 2, no: kindSay, show: 7 };
          const s = ed(), set = pairOf(f, s); return { q: 'tap', say: `المس الحافة التي لوناها ${names(set).join(' و')}`, fac: f, ok: p => p.kind === 2 && sameSet(p.set, set), no: p => p.kind === 2 ? `هذه الحافة لوناها ${names(p.set).join(' و')}.` : kindSay(p), show: s[0] };
        })] },
      { t: 'الزوايا', scenes: [
        card('الزاوية قطعة لها ثلاثة ألوان', 'تقع في أركان المكعب، وعددها 8. نحن نحرّك القطع لا المربعات، ولذلك نتابع القطعة كلها بألوانها.', { lit: [8, 6, 2], mask: s => s.length === 3 }),
        quiz(3, i => {
          const f = mixed(); if (!i) return { q: 'tap', say: 'المس أي قطعة زاوية', fac: f, ok: p => p.kind === 3, no: kindSay, show: 8 };
          const s = co(), set = pairOf(f, s); return { q: 'tap', say: `المس الزاوية التي ألوانها ${names(set).join(' و')}`, fac: f, ok: p => p.kind === 3 && sameSet(p.set, set), no: p => p.kind === 3 ? `هذه الزاوية ألوانها ${names(p.set).join(' و')}.` : kindSay(p), show: s[0] };
        })] },
      { t: 'العمودان: فوق وتحت', scenes: [...show(single([['R', 'العمود الأيمن يصعد. ضع إصبعك عليه واسحب إلى أعلى.'], ["R'", 'العمود نفسه ينزل، فيعود كما كان.'], ["L'", 'العمود الأيسر يصعد.'], ['L', 'العمود الأيسر ينزل.']])), moves(['R', "R'", 'L', "L'"])] },
      { t: 'الصفّان: يمين ويسار', scenes: [...show(single([['U', 'الصف العلوي يذهب إلى اليسار. ضع إصبعك عليه واسحب.'], ["U'", 'الصف العلوي إلى اليمين.'], ['D', 'الصف السفلي إلى اليمين.'], ["D'", 'الصف السفلي إلى اليسار.']])), moves(['U', "U'", 'D', "D'"])] },
      { t: 'الوجه الأمامي', scenes: [...show(single([['F', 'الوجه المقابل لك يدور كله مثل عقارب الساعة.'], ["F'", 'الآن عكس عقارب الساعة.'], ['F2', 'العلامة ×2 تعني مرتين، أي نصف لفة.']])), moves(['F', "F'", 'F2'])] },
      { t: 'الحركات الأربع', scenes: [
        card('أهم أربع حركات في المكعب', 'فوق، يسار، تحت، يمين. العمود الأيمن يصعد وينزل، والصف العلوي يذهب ويعود. ستستخدمها في كل المراحل.', { key: K.A.trigger }),
        ...show(single([[K.A.trigger, 'رددها وأنت تنفّذ: فوق، يسار، تحت، يمين.']])),
        quiz(3, () => memory('نفّذ الحركات الأربع من الذاكرة', 'فوق، يسار، تحت، يمين.', P.trigger, { fac: solvedFac(3) }))] }
    ];
  };

  /* ---------- 2: the daisy ---------- */
  const upFrom = side => { const f = flower(); return side ? { fac: undo(f, parse('R')), alg: parse('R'), lit: 23, w: 'الأيمن' } : { fac: undo(f, parse("L'")), alg: parse("L'"), lit: 21, w: 'الأيسر' }; };
  function facing(top) { // white looks at you from the upper or lower row
    let f = flower();
    if (top) { f = run(run(undo(f, parse('R')), parse('U')), parse("F'")); return { fac: f, alg: parse("F U' R"), lit: 19 }; }
    f = run(run(undo(f, parse("L'")), parse("U'")), parse("F'")); return { fac: f, alg: parse("F U L'"), lit: 25 };
  }
  const blocked = side => { const x = upFrom(side), k = 1 + rnd(3); return { ...x, fac: run(x.fac, U(k)), alg: [...U(4 - k), ...x.alg] }; };
  const m0 = { mask: MASK[0] };
  const asPlan = (x, whys) => ({ ...m0, fac: x.fac, chunks: x.alg.map((m, i) => ({ alg: [m], why: whys[i], lit: i ? null : [x.lit] })) });
  const daisy = () => [
    { t: 'ما هي الوردة؟', scenes: [
      card('الوردة: أصفر حوله أربع بتلات بيضاء', 'نجمع الحواف البيضاء الأربع حول المركز الأصفر. لا يهم ترتيبها ولا لون جانبها.', { fac: K.goal(0), lit: [1, 3, 5, 7], view: 'top', ...m0 }),
      quiz(3, () => { const f = until(mixed, f => STAGE[0](f) < 4), n = up.filter(s => f[s[0]] === 0).length; return { q: 'ask', say: 'كم بتلة جاهزة في الوردة الآن؟', why: 'عُدّ الحواف البيضاء الملاصقة للمركز الأصفر من فوق.', fac: f, view: 'top', opts: [0, 1, 2, 3].map(x => ({ t: String(x), ok: x === n })), because: n ? `البتلة هي حافة أبيضها إلى الأعلى بجوار المركز الأصفر، وعددها هنا ${n}.` : 'لا توجد حافة أبيضها إلى الأعلى بجوار المركز. الزوايا لا تُحسب.' }; })] },
    { t: 'الأبيض في الوسط: ارفعه', scenes: [
      card('الحالة الأسهل: الأبيض أمامك في الوسط', 'انظر في أي عمود تقع القطعة، ثم ارفع ذلك العمود. يصعد الأبيض ويصبح بتلة.', { make: () => { const x = upFrom(1); return { fac: x.fac, lit: [x.lit], ...m0 }; } }),
      ...show(() => asPlan(upFrom(rnd(2)), ['ارفع العمود الذي فيه القطعة.'])),
      quiz(4, i => { const x = upFrom(rnd(2)); return memory('ارفع الحافة البيضاء المعلّمة', 'حركة واحدة فقط.', x.alg, { fac: x.fac, lit: [x.lit], ...m0 }); })] },
    { t: 'المكان مشغول: أفرغه أولًا', scenes: [
      card('لا تُنزل بتلة جاهزة', 'إذا كانت فوق العمود بتلة، فأدر الصف العلوي حتى يفرغ المكان، ثم ارفع العمود.', { make: () => { const x = blocked(1); return { fac: x.fac, lit: [x.lit], ...m0 }; } }),
      ...show(() => asPlan(blocked(rnd(2)), ['ندير الصف العلوي حتى يفرغ المكان فوق العمود.', 'الآن نرفع العمود.'])),
      quiz(3, () => { const x = blocked(rnd(2)); return memory('أفرغ المكان، ثم ارفع الحافة', 'الصف العلوي أولًا، ثم العمود.', x.alg, { fac: x.fac, lit: [x.lit], ...m0 }); })] },
    { t: 'الأبيض في الأسفل: لفّتان', scenes: [
      card('الأبيض تحت المكعب', 'القطعة أمامك في الأسفل والأبيض ينظر إلى الأرض. لفّ الوجه الأمامي مرتين فتصعد إلى الوردة.', { make: () => ({ fac: undo(flower(), parse('F2')), lit: [25], view: 'under', ...m0 }) }),
      ...show(() => asPlan({ fac: undo(flower(), parse('F2')), alg: parse('F2'), lit: 25 }, ['لفّ الوجه الأمامي مرتين.'])),
      quiz(3, i => { const x = i % 2 ? upFrom(rnd(2)) : { fac: undo(flower(), parse('F2')), alg: parse('F2'), lit: 25 }; return memory('ارفع الحافة البيضاء المعلّمة', 'أين الأبيض؟ في الوسط أم في الأسفل؟', x.alg, { fac: x.fac, lit: [x.lit], ...m0 }); })] },
    { t: 'الأبيض ينظر إليك', scenes: [
      card('الأبيض أمامك في الصف العلوي أو السفلي', 'لفّ الوجه الأمامي مرة واحدة، فتنتقل القطعة إلى الوسط. وهذه حالة تعرف حلها.', { make: () => { const x = facing(1); return { fac: x.fac, lit: [x.lit], ...m0 }; } }),
      ...show(() => asPlan(facing(rnd(2)), ['نلفّ الوجه الأمامي مرة، فتصبح القطعة في الوسط.', 'نفرغ المكان فوقها.', 'نرفع العمود.'])),
      quiz(2, i => { const x = facing(i % 2); return memory('أوصل الحافة المعلّمة إلى الوردة', 'ثلاث حركات: لفّ، أفرغ، ارفع.', x.alg, { fac: x.fac, lit: [x.lit], ...m0 }); })] },
    { t: 'الوردة كاملة', scenes: [tryAll(0, 3), alone(0, 3)] }
  ];

  /* ---------- 3: the white cross ---------- */
  const m1 = { mask: MASK[1] };
  const petalAt = () => { const f = flower(), r = rnd(4), g = look(f, r), k = [1, 2, 3].find(k => { const h = run(g, U(k)); return h[7] === 0 && h[19] === h[22]; }); return { fac: f, fr: r, k }; };
  const petalOff = () => until(petalAt, x => x.k);
  const cross = () => [
    { t: 'طابق الجانب مع المركز', scenes: [
      card('لكل بتلة لون ثانٍ على جانبها', 'أدر الصف العلوي حتى يصبح لون الجانب فوق مركز بلونه نفسه.', { make: () => ({ fac: until(flower, f => f[7] === 0 && f[19] === f[22]), lit: [7, 22], ...m1 }) }),
      ...show(() => { const x = petalOff(); return { ...m1, fac: x.fac, fr: x.fr, chunks: [{ alg: U(x.k), why: 'ندير الصف العلوي حتى يطابق الجانبُ المركزَ الأمامي.', lit: [run(ID, U(x.k))[7]] }] }; }),
      quiz(3, () => { const x = petalOff(); return { q: 'until', say: 'طابق الحافة المعلّمة مع المركز الأمامي', why: 'أدر الصف العلوي، ثم أكّد.', fac: x.fac, fr: x.fr, lit: [run(ID, U(x.k))[7]], ...m1, until: g => g[7] === 0 && g[19] === g[22], because: 'يجب أن يكون لون جانب الحافة مثل لون المركز الأمامي تمامًا.' }; })] },
    { t: 'أنزلها بلفّتين', scenes: [
      card('بعد التطابق: لفّتان للأمام', 'لفّ الوجه الأمامي مرتين، فتنزل الحافة إلى الأبيض في مكانها الصحيح.', { make: () => ({ fac: until(flower, f => f[7] === 0 && f[19] === f[22]), lit: [7], ...m1 }) }),
      ...show(() => { const x = petalOff(); return { ...m1, fac: x.fac, fr: x.fr, chunks: parts([[U(x.k), 'أولًا نطابق.', [run(ID, U(x.k))[7]]], [parse('F2'), 'ثم لفّتان للوجه الأمامي.']]) }; }),
      quiz(3, () => { const x = petalOff(); return memory('طابق الحافة المعلّمة ثم أنزلها', 'الصف العلوي، ثم لفّتان للأمام.', [...U(x.k), ...parse('F2')], { fac: x.fac, fr: x.fr, lit: [run(ID, U(x.k))[7]], ...m1 }); })] },
    { t: 'الصليب كاملًا', scenes: [card('هذا هو الهدف', 'صليب أبيض في الأسفل، وجانب كل حافة يطابق مركزها.', { fac: solvedFac(3), view: 'under', lit: [28, 30, 32, 34], ...m1 }), tryAll(1, 4), alone(1, 4)] }
  ];

  /* ---------- 4: the first-layer corners ---------- */
  const m2 = { mask: MASK[2] };
  const homeOf = set => [0, 1, 2, 3].find(r => { const s = look(solvedFac(3), r); return set.includes(s[22]) && set.includes(s[13]); }); // the side from which this corner's home is front-right
  const cornerSet = (g, s) => s.map(i => g[i]);
  const looseCorner = (ok = () => true) => until(() => { const f = whiteCross(1), i = uc.findIndex(s => cornerSet(f, s).includes(0)); if (i < 0) return null; const set = cornerSet(f, uc[i]), r = homeOf(set), g = look(f, r), k = [0, 1, 2, 3].find(k => sameSet(cornerSet(run(g, U(k)), C[0]), set)); let n = 1; const h = run(g, U(k)); while (n < 7 && STAGE[2](run(h, rep(P.trigger, n))) < 4) n++; return { fac: f, fr: r, k, n, set }; }, x => x && x.n < 6 && ok(x));
  const corners = () => [
    { t: 'اعثر على زاوية بيضاء', scenes: [
      card('ابحث في الصف العلوي', 'نبدأ دائمًا بزاوية فيها أبيض وموجودة في الصف العلوي. الأبيض قد يكون إلى أعلى أو على أحد الجانبين.', { make: () => { const x = looseCorner(); return { fac: x.fac, fr: x.fr, lit: [run(ID, U(x.k))[8]] }; } }),
      quiz(3, () => { const f = until(() => whiteCross(2), f => [0, 1, 3].some(i => cornerSet(f, uc[i]).includes(0))); return { q: 'tap', say: 'المس زاوية فيها أبيض في الصف العلوي', fac: f, ok: p => p.kind === 3 && p.top && p.set.includes(0), no: p => p.kind !== 3 ? kindSay(p) : !p.set.includes(0) ? 'هذه زاوية، لكن ليس فيها أبيض.' : 'فيها أبيض، لكنها ليست في الصف العلوي.', show: uc[[0, 1, 3].find(i => cornerSet(f, uc[i]).includes(0))][0] }; })] },
    { t: 'أين بيتها؟', scenes: [
      card('بيت الزاوية بين مركزين', 'انظر إلى لوني الزاوية غير الأبيض. بيتها في الأسفل بين المركزين اللذين يحملان هذين اللونين.', { make: () => { const x = looseCorner(x => !x.k); return { fac: x.fac, fr: x.fr, lit: [8, 22, 13], ...m2 }; } }),
      quiz(3, () => {
        const f = until(() => whiteCross(2), f => cornerSet(f, C[0]).includes(0)), set = cornerSet(f, C[0]).filter(c => c), all = [[2, 4], [4, 5], [5, 1], [1, 2]], t = p => `بين ${CN[p[0]]} و${CN[p[1]]}`;
        const right = all.find(p => sameSet(p, set)); return { q: 'ask', say: 'أين بيت الزاوية المعلّمة؟', why: 'اترك الأبيض وانظر إلى اللونين الآخرين.', fac: f, lit: [8], opts: mixUp([right, ...mixUp(all.filter(p => p !== right)).slice(0, 2)]).map(p => ({ t: t(p), ok: p === right })), because: `لوناها غير الأبيض هما ${names(set).join(' و')}، فبيتها بينهما.` };
      })] },
    { t: 'ضعها فوق بيتها', scenes: [
      ...show(() => { const x = looseCorner(x => x.k); return { ...m2, fac: x.fac, fr: x.fr, chunks: [{ alg: U(x.k), why: 'ندير الصف العلوي حتى تصبح الزاوية بين المركزين اللذين يحملان لونيها.', lit: [run(ID, U(x.k))[8]] }] }; }),
      quiz(3, () => {
        const left = rnd(2), x = looseCorner(x => x.k), fr = (x.fr + (left ? 1 : 0)) % 4, slot = left ? C[1] : C[0]; // home is front-right or front-left
        const g = look(x.fac, fr), at = uc.find(s => sameSet(cornerSet(g, s), x.set));
        return { q: 'until', say: 'ضع الزاوية المعلّمة فوق بيتها', why: 'أدر الصف العلوي، ثم أكّد. انظر إلى المراكز لا إلى الأماكن.', fac: x.fac, fr, lit: [at[0]], ...m2, until: h => sameSet(cornerSet(h, slot), x.set), because: `لوناها ${names(x.set.filter(c => c)).join(' و')}، فمكانها فوق المركزين بهذين اللونين.` };
      })] },
    { t: 'أنزلها بالحركات الأربع', scenes: [
      card('أمامك على اليمين، ثم كرّر', 'نمسك المكعب وبيت الزاوية أمامنا على اليمين، ثم نكرر: فوق، يسار، تحت، يمين. تحتاج مرة أو ثلاثًا أو خمسًا حتى تستقر.', { make: () => { const x = looseCorner(x => !x.k); return { fac: x.fac, fr: x.fr, lit: [8], ...m2 }; }, key: K.A.trigger }),
      ...show(() => { const x = looseCorner(x => !x.k && x.n === 3); return { ...plan(x.fac, x.fr) }; }),
      quiz(3, i => { const x = looseCorner(x => !x.k && x.n === (i % 2 ? 3 : 1)); return memory('أنزل الزاوية المعلّمة إلى بيتها', 'كرّر الحركات الأربع حتى يستقر الأبيض في الأسفل.', rep(P.trigger, x.n), { fac: x.fac, fr: x.fr, lit: [8], ...m2 }); })] },
    { t: 'زاوية عالقة في الأسفل', scenes: [
      card('أخرجها أولًا', 'إذا لم تجد أبيض في الصف العلوي، فالزاوية عالقة في الأسفل بشكل خاطئ. ضعها أمامك على اليمين، ونفّذ الحركات الأربع مرة واحدة فتصعد.', { make: () => { const f = until(() => { let f = oneLayer(); return run(f, rep(P.trigger, 2)); }, f => STAGE[2](f) === 3 && f[29] !== 0); return { fac: f, lit: [29], ...m2 }; } }),
      ...show(() => ({ ...m2, fac: until(() => run(oneLayer(), rep(P.trigger, 2)), f => STAGE[2](f) === 3), chunks: [{ alg: P.trigger, why: 'الحركات الأربع مرة واحدة تخرجها إلى الصف العلوي.', lit: [29] }] })),
      quiz(2, () => memory('أخرج الزاوية العالقة', 'مرة واحدة فقط.', P.trigger, { fac: until(() => run(oneLayer(), rep(P.trigger, 2)), f => STAGE[2](f) === 3), lit: [29], ...m2 }))] },
    { t: 'الزوايا كلها', scenes: [tryAll(2, 2), alone(2, 3)] }
  ];

  /* ---------- 5: the middle layer ---------- */
  const m3 = { mask: MASK[3] };
  const insert = (w, r = rnd(4)) => { const f = undo(twoLayers(), P[w], r), k = rnd(4), g = run(f, U(k)); return { fac: g, fr: r, k: (4 - k) % 4, ready: f, w }; };
  const learnAlg = (w) => [
    ...show(() => { const x = insert(w); return { ...m3, fac: x.ready, fr: x.fr, chunks: parts(halves(w)) }; }),
    quiz(3, () => { const x = insert(w); return memory(w === 'right' ? 'أدخل الحافة إلى اليمين من الذاكرة' : 'أدخل الحافة إلى اليسار من الذاكرة', w === 'right' ? 'يسار، فوق، يمين، تحت، ثم من الأمام.' : 'يمين، الأيسر فوق، يسار، الأيسر تحت، ثم من الأمام.', P[w], { fac: x.ready, fr: x.fr, lit: [7], ...m3 }); })];
  const middle = () => [
    { t: 'حافة ليس فيها أصفر', scenes: [
      card('الطبقة الوسطى لا أصفر فيها', 'ابحث في الصف العلوي عن حافة ليس في لونيها أصفر. هذه فقط هي التي ننزلها.', { make: () => { const x = insert('right', 0); return { fac: x.ready, lit: [7] }; } }),
      quiz(3, () => { const good = (f, s) => !pairOf(f, s).includes(3), f = until(() => oneLayer(2), f => [0, 1].some(i => good(f, up[i])) && up.some(s => !good(f, s))); return { q: 'tap', say: 'المس حافة علوية ليس فيها أصفر', fac: f, ok: p => p.kind === 2 && p.top && !p.set.includes(3), no: p => p.kind !== 2 ? kindSay(p) : !p.top ? 'هذه ليست في الصف العلوي.' : 'هذه الحافة فيها أصفر، فمكانها في الأعلى.', show: up[[0, 1].find(i => good(f, up[i]))][0] }; })] },
    { t: 'كوّن خطًا عموديًا', scenes: [
      card('الجانب مع المركز الذي تحته', 'أدر الصف العلوي حتى يطابق جانب الحافة المركز الأمامي، فيظهر خط عمودي بلون واحد.', { make: () => { const x = insert('right', 0); return { fac: x.ready, lit: [7, 22], ...m3 }; } }),
      ...show(() => { const x = until(() => insert(pick(['right', 'left'])), x => x.k); return { ...m3, fac: x.fac, fr: x.fr, chunks: [{ alg: U(x.k), why: 'ندير الصف العلوي حتى يتكوّن الخط.', lit: [run(ID, U(x.k))[7]] }] }; }),
      quiz(3, () => { const x = until(() => insert(pick(['right', 'left'])), x => x.k); return { q: 'until', say: 'كوّن خطًا عموديًا بالحافة المعلّمة', why: 'أدر الصف العلوي، ثم أكّد.', fac: x.fac, fr: x.fr, lit: [run(ID, U(x.k))[7]], ...m3, until: g => g[19] === g[22] && g[7] !== 3, because: 'لون جانب الحافة يجب أن يطابق المركز الأمامي.' }; })] },
    { t: 'يمين أم يسار؟', scenes: [
      card('اللون العلوي يخبرك بالجهة', 'بعد الخط، انظر إلى لون الحافة من فوق. إن طابق الوجه الأيمن فاتجه يمينًا، وإلا فاتجه يسارًا.', { make: () => { const x = insert('right', 0); return { fac: x.ready, lit: [7, 13], ...m3 }; } }),
      quiz(4, () => { const w = pick(['right', 'left']), x = insert(w); return { q: 'ask', say: 'إلى أي جهة ندخل هذه الحافة؟', why: 'قارن لونها العلوي بمركز الوجه الأيمن.', fac: x.ready, fr: x.fr, lit: [7], ...m3, opts: [{ t: 'إلى اليمين', ok: w === 'right' }, { t: 'إلى اليسار', ok: w === 'left' }], because: w === 'right' ? 'لونها العلوي يطابق المركز الأيمن.' : 'لونها العلوي لا يطابق المركز الأيمن، فمكانها على اليسار.' }; })] },
    { t: 'الإدخال إلى اليمين', scenes: [card('جزءان من أربع حركات', 'الجزء الأول يبعد الحافة ويفتح المكان. الجزء الثاني يدخلها من الأمام. احفظ كل جزء وحده.', { key: K.A.right, make: () => ({ fac: insert('right', 0).ready, lit: [7], ...m3 }) }), ...learnAlg('right')] },
    { t: 'الإدخال إلى اليسار', scenes: [card('المرآة تمامًا', 'الفكرة نفسها معكوسة: نبدأ بالصف العلوي إلى اليمين، ونستخدم العمود الأيسر.', { key: K.A.left, make: () => ({ fac: insert('left', 0).ready, lit: [7], ...m3 }) }), ...learnAlg('left')] },
    { t: 'اختر الجهة ونفّذ', scenes: [quiz(3, () => { const x = insert(pick(['right', 'left'])); return memory('أدخل الحافة المعلّمة', 'انظر إلى اللون العلوي، ثم اختر الجهة.', P[x.w], { fac: x.ready, fr: x.fr, lit: [7], ...m3 }); })] },
    { t: 'حافة عالقة', scenes: [
      card('كل حواف الأعلى فيها أصفر؟', 'إذا لم تكتمل الطبقة الوسطى مع ذلك، فالحافة عالقة في مكان خاطئ. ضعها أمامك على اليمين، ونفّذ إدخال اليمين مرة فتخرج إلى الأعلى.', { make: () => ({ fac: until(() => { const f = twoLayers(); return run(run(run(f, P.right), U(2)), P.right); }, f => STAGE[3](f) < 4 && !fits(f, E[8])), lit: [23], ...m3 }) }),
      quiz(1, () => ({ q: 'ask', say: 'لا توجد حافة بلا أصفر في الأعلى، والوسط ناقص. ماذا تفعل؟', fac: solvedFac(3), opts: mixUp([{ t: 'أخرج الحافة العالقة بخوارزمية الإدخال', ok: true }, { t: 'أخلط المكعب وأبدأ من جديد' }, { t: 'أنتقل إلى الصليب الأصفر' }]), because: 'نخرجها بخوارزمية الإدخال نفسها، ثم ندخلها في مكانها الصحيح.' }))] },
    { t: 'الطبقة الوسطى كلها', scenes: [tryAll(3, 2), alone(3, 3)] }
  ];

  /* ---------- 6: the yellow cross ---------- */
  const m4 = { mask: MASK[4] };
  const held = f => { const y = i => f[i] === 3; return y(3) && (y(5) || y(1)); };
  const yellow = () => [
    { t: 'ما الشكل؟', scenes: [
      card('انظر إلى الحواف الصفراء فقط', 'تجاهل الزوايا. سترى واحدًا من ثلاثة: نقطة، أو حرف L، أو خطًا مستقيمًا.', { make: () => ({ fac: shaped('line'), view: 'top', ...m4 }) }),
      quiz(4, () => { const s = pick(['dot', 'el', 'line']); return { q: 'ask', say: 'ما الشكل الأصفر؟', fac: shaped(s), view: 'top', mask: Math.random() < .5 ? MASK[4] : null, why: 'الحواف فقط، والزوايا لا تُحسب.', opts: [{ t: 'نقطة', ok: s === 'dot' }, { t: 'حرف L', ok: s === 'el' }, { t: 'خط', ok: s === 'line' }], because: s === 'dot' ? 'لا توجد أي حافة صفراء، فهي نقطة.' : s === 'el' ? 'حافتان صفراوان متجاورتان تكوّنان حرف L.' : 'حافتان صفراوان متقابلتان تكوّنان خطًا.' }; })] },
    { t: 'اضبط الاتجاه', scenes: [
      card('الخط أفقي، وحرف L في الخلف واليسار', 'أدر الصف العلوي قبل الخوارزمية. الخط يمتد من يسارك إلى يمينك، وحرف L يشير إلى الخلف واليسار.', { make: () => ({ fac: until(() => shaped('el'), held), view: 'top', lit: [1, 3], ...m4 }) }),
      quiz(4, () => { const s = pick(['el', 'line']); return { q: 'until', say: s === 'el' ? 'ضع حرف L في مكانه الصحيح' : 'اجعل الخط أفقيًا', why: 'أدر الصف العلوي، ثم أكّد.', fac: until(() => shaped(s), f => !held(f)), view: 'top', ...m4, until: held, because: s === 'el' ? 'حرف L يكون في الخلف واليسار.' : 'الخط يمتد من اليسار إلى اليمين.' }; })] },
    { t: 'خوارزمية الصليب', scenes: [
      card('الحركات الأربع بين لفّتين', 'لفّ الأمام مع الساعة، ثم فوق، يسار، تحت، يمين، ثم أعد الأمام. لا جديد هنا إلا اللفّتان.', { key: K.A.cross, make: () => ({ fac: until(() => shaped('line'), held), ...m4 }) }),
      ...show(() => ({ ...m4, fac: until(() => shaped('line'), held), chunks: parts(sandwich()) })),
      quiz(3, () => memory('كوّن الصليب من الذاكرة', 'لفّ الأمام، الحركات الأربع، أعد الأمام.', P.cross, { fac: until(() => shaped('line'), held), ...m4 }))] },
    { t: 'كم مرة أكررها؟', scenes: [
      card('نقطة 3 مرات، L مرتان، خط مرة', 'كل تنفيذ ينقلك إلى الشكل التالي: نقطة، ثم L، ثم خط، ثم صليب. وقبل كل مرة اضبط الاتجاه.', { make: () => ({ fac: shaped('dot'), view: 'top', ...m4 }) }),
      { k: 'stage', s: 4, lvl: 0, make: () => ({ fac: shaped('dot') }) }, { k: 'stage', s: 4, lvl: 2, make: () => ({ fac: shaped('el') }) }] }
  ];

  /* ---------- 7: matching the cross to the sides ---------- */
  const matched = f => up.map((s, i) => fits(f, s) ? i : -1).filter(i => i >= 0); // 0 right, 1 front, 2 left, 3 back
  const sideMix = () => until(crossDone, f => stage(f) === 5 && [0, 1, 2, 3].every(k => count(run(f, U(k)), up) < 4));
  const twoOk = f => run(f, U([0, 1, 2, 3].find(k => matched(run(f, U(k))).length === 2)));
  const topIdx = [5, 7, 3, 1], nextTo = m => (m[1] - m[0]) % 2 === 1, sune1 = [...P.sune, ...U(1)];
  const readySune = () => undo(edgesDone(), sune1);
  const align = () => [
    { t: 'طابق حافتين', scenes: [
      card('أدر الصف العلوي وعُدّ', 'الصليب جاهز، لكن جوانبه قد لا تطابق المراكز. أدر الصف العلوي حتى تطابق حافتان مركزيهما. هذا ممكن دائمًا.', { make: () => { const f = twoOk(sideMix()); return { fac: f, lit: matched(f).map(i => topIdx[i]), mask: MASK[5] }; } }),
      quiz(3, () => { const f = until(() => spinTop(sideMix()), f => count(f, up) !== 2 && [1, 2, 3].some(k => { const m = matched(run(f, U(k))); return m.length === 2 && m.includes(1); })); return { q: 'until', say: 'أدر حتى تطابق حافتان مركزيهما', walk: 1, why: 'السهمان على جانبي المكعب يريانك الجوانب الأخرى. ثم أكّد.', fac: f, mask: MASK[5], until: g => count(g, up) === 2, because: 'نريد حافتين يطابق جانباهما المركزين تحتهما.' }; })] },
    { t: 'متجاورتان أم متقابلتان؟', scenes: [
      card('المتجاورتان هما المطلوبتان', 'إن كانت الصحيحتان متجاورتين فخوارزمية واحدة تكفي. وإن كانتا متقابلتين فنفّذها مرة، ثم أعد البحث.', { make: () => { const f = until(() => twoOk(sideMix()), f => nextTo(matched(f))); return { fac: f, view: 'top', lit: matched(f).map(i => topIdx[i]), mask: MASK[5] }; } }),
      quiz(3, () => { const want = rnd(2), f = until(() => twoOk(sideMix()), f => nextTo(matched(f)) === !!want); return { q: 'ask', say: 'الحافتان المعلّمتان مطابقتان. كيف وضعهما؟', fac: f, view: 'top', lit: matched(f).map(i => topIdx[i]), mask: MASK[5], opts: [{ t: 'متجاورتان', ok: !!want }, { t: 'متقابلتان', ok: !want }], because: want ? 'بينهما ركن واحد، فهما متجاورتان.' : 'المركز بينهما، فهما متقابلتان.' }; })] },
    { t: 'المسكة والخوارزمية', scenes: [
      card('الصحيحتان في الخلف واليمين', 'أمسك المكعب كله بحيث تكون الحافتان الصحيحتان في الخلف وعلى اليمين. ثم نفّذ: فوق، يسار، تحت، يسار، فوق، يسار مرتين، تحت، يسار.', { make: () => ({ fac: until(readySune, f => stage(f) === 5), lit: [1, 5], mask: MASK[5] }), key: K.A.sune + ' U' }),
      ...show(() => ({ fac: until(readySune, f => stage(f) === 5), mask: MASK[5], chunks: parts([...suneParts([1, 5]), [U(1), 'أخيرًا: الصف العلوي إلى اليسار، فتطابق كلها.']]) })),
      quiz(3, i => i === 0 ? { q: 'ask', say: 'أين تضع الحافتين الصحيحتين المتجاورتين؟', fac: solvedFac(3), view: 'top', opts: mixUp([{ t: 'في الخلف واليمين', ok: true }, { t: 'في الأمام واليسار' }, { t: 'في أي مكان' }]), because: 'في الخلف واليمين، لأن الخوارزمية تبدّل الأمامية واليسرى.' } : memory('طابق الحواف من الذاكرة', 'فوق، يسار، تحت، يسار، فوق، يسار مرتين، تحت، يسار.', sune1, { fac: until(readySune, f => stage(f) === 5), lit: [1, 5], mask: MASK[5] }))] },
    { t: 'المرحلة كاملة', scenes: [tryAll(5, 4), alone(5, 4)] }
  ];

  /* ---------- 8: corners to their places ---------- */
  const homes = () => [
    { t: 'هل الزاوية في مكانها؟', scenes: [
      card('قارن الألوان لا الاتجاه', 'الزاوية في مكانها إذا كانت ألوانها الثلاثة هي ألوان المراكز الثلاثة حولها، حتى لو كانت ملفوفة.', { make: () => ({ fac: until(edgesDone, f => placed(f, C[0]) && !fits(f, C[0])), lit: [8, 4, 13, 22] }) }),
      quiz(4, () => { const w = rnd(2), f = until(edgesDone, f => STAGE[6](f) < 4 && placed(f, C[0]) === !!w || w && placed(f, C[0]) && !fits(f, C[0])), set = cornerSet(f, C[0]); return { q: 'ask', say: 'هل الزاوية المعلّمة في مكانها؟', why: 'المراكز حولها: الأصفر والأخضر والبرتقالي.', fac: f, lit: [8], opts: [{ t: 'نعم، في مكانها', ok: !!w }, { t: 'لا', ok: !w }], because: w ? 'ألوانها أصفر وأخضر وبرتقالي، مثل المراكز حولها.' : `ألوانها ${names(set).join(' و')}، وهذا لا يطابق المراكز حولها.` }; })] },
    { t: 'خوارزمية التدوير', scenes: [
      card('الصحيحة أمامك على اليمين', 'أمسك المكعب بحيث تكون الزاوية الصحيحة أمامك على اليمين. الخوارزمية تثبتها وتدوّر الثلاث الباقية، وهي جزءان متشابهان.', { key: K.A.cycle, make: () => ({ fac: undo(solvedFac(3), P.cycle), lit: [8] }) }),
      ...show(() => ({ fac: undo(Math.random() < .5 ? twisted(solvedFac(3)) : solvedFac(3), P.cycle), chunks: parts(cycleParts('', [8])) })),
      quiz(3, () => memory('دوّر الزوايا من الذاكرة', 'يسار، فوق، يمين، الأيسر فوق. ثم: يسار، تحت، يمين، الأيسر تحت.', P.cycle, { fac: undo(twisted(solvedFac(3)), P.cycle), lit: [8] }))] },
    { t: 'المرحلة كاملة', scenes: [
      card('لا توجد زاوية صحيحة؟', 'نفّذ الخوارزمية مرة من أي جهة، فتظهر زاوية صحيحة. ضعها أمامك على اليمين وأعد الخوارزمية مرة أو مرتين.', { make: () => ({ fac: until(edgesDone, f => STAGE[6](f) === 0) }) }),
      tryAll(6, 4), alone(6, 4)] }
  ];

  /* ---------- 9: turning the corners ---------- */
  const unturned = (ok = () => true) => until(() => twisted(solvedFac(3)), f => f[8] !== 3 && ok(f));
  const reps = f => run(f, rep(P.twist, 2))[8] === 3 ? 2 : 4;
  const finish = () => [
    { t: 'أي زاوية لم تنتهِ؟', scenes: [
      card('الأصفر يجب أن يكون فوق', 'كل القطع في أماكنها. الزاوية التي لونها العلوي ليس أصفر تحتاج إلى لفّ.', { make: () => { const f = unturned(); return { fac: f, lit: [8] }; } }),
      quiz(3, () => { const f = twisted(solvedFac(3)); return { q: 'tap', say: 'المس زاوية تحتاج إلى لفّ', fac: f, ok: p => p.kind === 3 && p.top && p.up !== 3, no: p => p.kind !== 3 ? kindSay(p) : !p.top ? 'نلفّ زوايا الصف العلوي فقط.' : 'هذه أصفرها فوق، فقد انتهت.', show: uc.find(s => f[s[0]] !== 3)[0] }; })] },
    { t: 'لفّ زاوية واحدة', scenes: [
      card('أربع حركات بالعمود الأيمن والصف السفلي', 'تحت، ثم الصف السفلي يسار، فوق، ثم الصف السفلي يمين. كررها مرتين أو أربعًا حتى يصبح الأصفر فوق، ثم توقف.', { key: K.A.twist, make: () => ({ fac: unturned(), lit: [8] }) }),
      ...show(() => { const f = unturned(f => reps(f) === 2); return { fac: f, chunks: parts(rep([[P.twist, 'تحت، الصف السفلي يسار، فوق، الصف السفلي يمين.', [8]]], 2)) }; }),
      quiz(3, i => { const f = unturned(f => reps(f) === (i % 2 ? 4 : 2)); return memory('لفّ الزاوية المعلّمة حتى يصبح أصفرها فوق', 'كرّر الأربع كاملة، ولا تتوقف في منتصفها.', rep(P.twist, reps(f)), { fac: f, lit: [8] }); })] },
    { t: 'الانتقال إلى الزاوية التالية', scenes: [
      card('الصف العلوي فقط', 'بعد انتهاء زاوية سيبدو الأسفل متخربطًا، وهذا طبيعي. لا تغيّر المسكة. أدر الصف العلوي وحده حتى تأتي الزاوية التالية أمامك على اليمين.', { make: () => { const f = unturned(); return { fac: run(f, rep(P.twist, reps(f))) }; } }),
      quiz(3, i => i === 0 ? { q: 'ask', say: 'انتهت الزاوية الأولى والأسفل متخربط. ماذا تفعل؟', fac: (f => run(f, rep(P.twist, reps(f))))(unturned()), opts: mixUp([{ t: 'أدير الصف العلوي فقط', ok: true }, { t: 'أدير المكعب كله' }, { t: 'أصلح الأسفل أولًا' }]), because: 'الأسفل يعود وحده عند لفّ آخر زاوية، بشرط ألا تدير إلا الصف العلوي.' }
        : { q: 'until', say: 'أحضر الزاوية التالية إلى مكان اللفّ', why: 'مكان اللفّ أمامك على اليمين. ثم أكّد.', fac: (f => run(f, rep(P.twist, reps(f))))(unturned()), until: g => g[8] !== 3, because: 'يجب أن تكون أمامك على اليمين زاوية لونها العلوي ليس أصفر.' })] },
    { t: 'أنهِ المكعب', scenes: [tryAll(7, 4), alone(7, 4)] }
  ];

  /* ---------- after the beginner method ---------- */
  const fours = (alg, tip) => { const out = []; for (let i = 0; i < alg.length;) { let n = alg.length - i <= 5 ? alg.length - i : 4; out.push(alg.slice(i, i + n)); i += n; } return out.map((a, i) => ({ alg: a, why: out.length > 1 ? `الجزء ${i + 1} من ${out.length}. ${i ? '' : tip}` : tip })); };
  const caseOf = c => undo(solvedFac(3), parse(c[1]));
  const cases = (set, mask, view) => () => [
    ...CASES[set].map((c, i) => ({ t: c[0], scenes: [
      card(`الحالة ${i + 1}: ${c[0]}`, c[2], { fac: caseOf(c), mask, view, lit: set === 'f2l' ? [...pieceIdx(caseOf(c))] : null }),
      ...show(() => ({ fac: caseOf(c), mask, chunks: fours(parse(c[1]), c[2]) })),
      quiz(2, () => memory(`من الذاكرة: ${c[0]}`, c[2], parse(c[1]), { fac: caseOf(c), mask }))] })),
    { t: 'ميّز بين الحالات', scenes: [quiz(Math.min(5, CASES[set].length + 1), (next => () => { const c = next(); return { q: 'ask', say: 'ما هذه الحالة؟', fac: caseOf(c), mask, view, opts: mixUp([c, ...mixUp(CASES[set].filter(x => x !== c)).slice(0, 2)]).map(x => ({ t: x[0], ok: x === c })), because: `${c[0]}: ${c[2]}` }; })(inTurn(CASES[set])))] }
  ];
  const pieceIdx = f => [...E.filter(s => !fits(f, s) && !pairOf(f, s).includes(3)), ...C.filter(s => !fits(f, s) && !cornerSet(f, s).includes(3))].map(s => s[0]);

  /* ---------- the 2x2 ---------- */
  const { Two } = K, tee = parse(CASES.pllC[0][1]);
  const turnAll = f => look(f, rnd(4)); // the same cube held from another side, so that no colour is always in front
  const roof = () => { let f = solvedFac(3); for (let i = 2 + rnd(4); i--;) f = spinTop(run(f, pick([P.cycle, P.sune, tee, [...rep(P.twist, 2), ...U(1), ...rep(P.twist, 4), ...U(3)]]), rnd(4))); return turnAll(f); };
  const nextDoor = (ok = () => true) => until(() => { // the front-left corner is right, its neighbour is still in the top
    let f = roof(); for (let i = 1 + rnd(3); i--;) f = spinTop(run(f, rep(P.trigger, pick([1, 3, 5])), rnd(4))); f = turnAll(f);
    if (!fits(f, C[5]) || fits(f, C[4])) return null; const set = [0, f[22], f[13]], at = uc.findIndex(s => sameSet(cornerSet(f, s), set)); if (at < 0) return null;
    const k = [0, 1, 2, 3].find(k => sameSet(cornerSet(run(f, U(k)), C[0]), set)), h = run(f, U(k)); let n = 1; while (!fits(run(h, rep(P.trigger, n)), C[4])) n++;
    return { fac: f, set, at, k, n };
  }, x => x && ok(x));
  const topRight = () => turnAll(Math.random() < .6 ? twisted(solvedFac(3)) : solvedFac(3)); // every top corner in place
  const oneRight = f => Two.inPlace(f).length === 1, toOne = f => [1, 3, 2].find(k => { const p = Two.inPlace(run(f, U(k))); return p.length === 1 && p[0] !== 2; });
  const unsure = () => until(roof, f => Two.allPlaced(f) === undefined && !oneRight(f) && toOne(f));
  const unturned2 = (ok = () => true) => until(() => turnAll(twisted(solvedFac(3))), f => f[8] !== 3 && ok(f)), afterFirst = () => { const f = unturned2(); return run(f, rep(P.twist, reps(f))); };
  const twoFirst = () => [
    { t: 'المكعب كله زوايا', scenes: [
      card('ثماني زوايا فقط', 'لا حواف هنا ولا مراكز. كل قطعة زاوية لها ثلاثة ألوان.', { make: () => ({ fac: Two.mix() }) }),
      card('زاوية البداية تحدد الألوان', 'اختر أي زاوية فيها أبيض، وأمسك المكعب بحيث يكون أبيضها إلى الأسفل. لون جانبها الأمامي يصبح لون الوجه الأمامي كله.', { make: () => { const x = nextDoor(), a = cornerSet(x.fac, C[5]); return { fac: x.fac, lit: [27], view: 'under', mask: s => sameSet(s, a) }; } }),
      quiz(3, i => { const x = nextDoor(), c = x.fac[24]; return i === 0 ? { q: 'ask', say: 'كيف تعرف لون الوجه الأمامي في 2×2؟', fac: x.fac, lit: [27], opts: mixUp([{ t: 'من الزاوية التي بدأت بها', ok: true }, { t: 'من المركز' }, { t: 'من أي مربع في الوجه' }]), because: 'لا توجد مراكز هنا، فالزاوية الأولى هي المرجع.' }
        : { q: 'ask', say: 'المعلّمة هي زاوية البداية. ما لون الوجه الأمامي؟', why: 'انظر إلى جانبها الذي أمامك.', fac: x.fac, lit: [27], opts: mixUp([c, ...mixUp([1, 2, 4, 5].filter(y => y !== c)).slice(0, 2)]).map(y => ({ t: CN[y], c: y, ok: y === c })), because: `جانبها الأمامي ${CN[c].slice(2)}، فالوجه الأمامي كله سيصبح ${CN[c].slice(2)}.` }; })] },
    { t: 'من جارتها؟', scenes: [
      card('جارتها تشترك معها في لون الأمام', 'زاوية البداية في الأسفل على يسارك. مكان جارتها على يمينها، وهي الزاوية الأخرى التي فيها الأبيض ولون الوجه الأمامي نفسه.', { make: () => { const x = nextDoor(x => x.at === 0); return { fac: x.fac, lit: [27, 8], ...m2 }; } }),
      quiz(3, () => { const x = nextDoor(x => x.at !== 2), c = x.fac[24], a = cornerSet(x.fac, C[5]); return { q: 'tap', say: 'المس جارة الزاوية المعلّمة', why: `نريد زاوية فيها الأبيض و${CN[c]}.`, fac: x.fac, lit: [27], ok: p => sameSet(p.set, x.set), no: p => sameSet(p.set, a) ? 'هذه هي زاوية البداية نفسها.' : !p.set.includes(0) ? 'هذه ليس فيها أبيض.' : `فيها أبيض، لكن ليس فيها ${CN[c]}.`, show: uc[x.at][0] }; })] },
    { t: 'ضعها فوق مكانها', scenes: [
      ...show(() => { const x = nextDoor(x => x.k); return { ...m2, fac: x.fac, chunks: [{ alg: U(x.k), why: 'ندير الصف العلوي حتى تصبح الجارة أمامنا على اليمين، فوق مكانها.', lit: [run(ID, U(x.k))[8]] }] }; }),
      quiz(3, () => { const x = nextDoor(x => x.k); return { q: 'until', say: 'ضع جارة الزاوية المعلّمة فوق مكانها', why: 'ابحث عنها أولًا، ثم أدر الصف العلوي وأكّد.', fac: x.fac, lit: [27], until: g => sameSet(cornerSet(g, C[0]), x.set), because: `الجارة ألوانها ${names(x.set).join(' و')}، ومكانها أمامك على اليمين.` }; })] },
    { t: 'أنزلها بالحركات الأربع', scenes: [
      card('كرّر حتى يصبح أبيضها إلى الأسفل', 'فوق، يسار، تحت، يمين. تحتاج مرة أو ثلاثًا أو خمسًا. لا تتوقف حتى يطابق جانبها لون زاوية البداية.', { key: K.A.trigger, make: () => ({ fac: nextDoor(x => !x.k).fac, lit: [8], ...m2 }) }),
      ...show(() => { const x = nextDoor(x => !x.k && x.n === 3); return { ...m2, fac: x.fac, chunks: parts(rep([[P.trigger, 'فوق، يسار، تحت، يمين.', [8]]], 1).concat(rep([[P.trigger, 'لم تستقر بعد، فنكرر.']], 2))) }; }),
      quiz(3, i => { const x = nextDoor(x => !x.k && x.n === (i % 2 ? 3 : 1)); return memory('أنزل الزاوية المعلّمة إلى مكانها', 'كرّر الحركات الأربع حتى يستقر أبيضها في الأسفل.', rep(P.trigger, x.n), { fac: x.fac, lit: [8], ...m2 }); })] },
    { t: 'الطبقة كاملة', scenes: [
      card('أدر المكعب كله ثم كرّر', 'الزاوية التي أنزلتها تصبح على يسارك، فتبحث عن جارتها التالية. إن لم تجدها في الأعلى فهي عالقة في الأسفل: ضعها أمامك على اليمين ونفّذ الأربع مرة لتخرج.', { fac: solvedFac(3), view: 'under', ...m2 }),
      { k: 'stage', s: 2, lvl: 0 }, { k: 'stage', s: 2, lvl: 2 }] }
  ];
  const twoPlaces = () => [
    { t: 'هل الزاوية في مكانها؟', scenes: [
      card('قارنها بالتي تحتها', 'الزاوية العلوية في مكانها إذا كان لوناها غير الأصفر هما لونا جانبي الزاوية التي تحتها، ولو كانت ملفوفة.', { make: () => ({ fac: until(roof, f => Two.inPlace(f).includes(0)), lit: [8, 29] }) }),
      quiz(4, () => { const w = rnd(2), f = until(roof, f => Two.inPlace(f).includes(0) === !!w); return { q: 'ask', say: 'هل الزاوية المعلّمة في مكانها؟', why: 'قارن لونيها غير الأصفر بالزاوية التي تحتها.', fac: f, lit: [8], opts: [{ t: 'نعم، في مكانها', ok: !!w }, { t: 'لا', ok: !w }], because: `ألوانها ${names(cornerSet(f, C[0])).join(' و')}، والتي تحتها جانباها ${CN[f[26]]} و${CN[f[15]]}.` }; })] },
    { t: 'ابحث عن واحدة صحيحة', scenes: [
      card('واحدة فقط، لا أكثر', 'أدر الصف العلوي وتوقف عندما تجد زاوية واحدة فقط في مكانها. إن وجدت الأربع كلها صحيحة فقد انتهت هذه المرحلة.', { make: () => { const f = unsure(), g = run(f, U(toOne(f))); return { fac: g, lit: [uc[Two.inPlace(g)[0]][0]] }; } }),
      ...show(() => { const f = unsure(), k = toOne(f), i = Two.inPlace(run(f, U(k)))[0]; return { fac: f, chunks: [{ alg: U(k), why: 'ندير الصف العلوي حتى تطابق زاوية واحدة ما تحتها.', lit: [run(ID, U(k))[uc[i][0]]] }] }; }),
      quiz(2, () => ({ q: 'until', say: 'أدر حتى تصبح زاوية واحدة فقط في مكانها', walk: 1, why: 'السهمان على جانبي المكعب يريانك كل الجوانب. ثم أكّد.', fac: unsure(), until: oneRight, because: 'نريد زاوية واحدة فقط لوناها مثل لوني التي تحتها.' }))] },
    { t: 'خوارزمية التدوير', scenes: [
      card('الصحيحة أمامك على اليمين', 'أمسك المكعب بحيث تكون الزاوية الصحيحة أمامك على اليمين. الخوارزمية تثبتها وتدوّر الثلاث الباقية، وهي نفسها المستخدمة في 3×3.', { key: K.A.cycle, make: () => ({ fac: undo(topRight(), P.cycle), lit: [8] }) }),
      ...show(() => ({ fac: undo(topRight(), P.cycle), chunks: parts(cycleParts('', [8])) })),
      quiz(3, () => memory('دوّر الزوايا من الذاكرة', 'يسار، فوق، يمين، الأيسر فوق. ثم: يسار، تحت، يمين، الأيسر تحت.', P.cycle, { fac: undo(topRight(), P.cycle), lit: [8] }))] },
    { t: 'المرحلة كاملة', scenes: [
      card('لا تجد زاوية واحدة صحيحة؟', 'أحيانًا تدير الأعلى دورة كاملة ولا تجدها. نفّذ الخوارزمية مرة من أي جهة، ثم ابحث من جديد.', { make: () => ({ fac: until(roof, f => Two.stage(f) === 6 && ![0, 1, 2, 3].some(k => oneRight(run(f, U(k))))) }) }),
      { k: 'stage', s: 6, lvl: 0 }, { k: 'stage', s: 6, lvl: 2 }] }
  ];
  const twoFinish = () => [
    { t: 'لفّ زاوية واحدة', scenes: [
      card('حتى يصبح الأصفر فوق', 'تحت، ثم الصف السفلي يسار، فوق، ثم الصف السفلي يمين. كررها مرتين أو أربعًا حتى يصبح أصفر الزاوية فوق، ثم توقف.', { key: K.A.twist, make: () => ({ fac: unturned2(), lit: [8] }) }),
      ...show(() => ({ fac: unturned2(f => reps(f) === 2), chunks: parts(rep([[P.twist, 'تحت، الصف السفلي يسار، فوق، الصف السفلي يمين.', [8]]], 2)) })),
      quiz(4, i => { if (!i) { const f = turnAll(twisted(solvedFac(3))); return { q: 'tap', say: 'المس زاوية تحتاج إلى لفّ', fac: f, ok: p => p.top && p.up !== 3, no: p => !p.top ? 'نلفّ زوايا الصف العلوي فقط.' : 'هذه أصفرها فوق، فقد انتهت.', show: uc.find(s => f[s[0]] !== 3)[0] }; } const f = unturned2(f => reps(f) === (i % 2 ? 2 : 4)); return memory('لفّ الزاوية المعلّمة حتى يصبح أصفرها فوق', 'كرّر الأربع كاملة، ولا تتوقف في منتصفها.', rep(P.twist, reps(f)), { fac: f, lit: [8] }); })] },
    { t: 'الانتقال إلى الزاوية التالية', scenes: [
      card('الصف العلوي فقط', 'سيبدو الأسفل متخربطًا بعد أول زاوية، وهذا طبيعي. لا تغيّر المسكة، وأدر الصف العلوي وحده حتى تأتي الزاوية التالية أمامك على اليمين.', { make: () => ({ fac: afterFirst() }) }),
      quiz(3, i => i === 0 ? { q: 'ask', say: 'انتهت الزاوية الأولى والأسفل متخربط. ماذا تفعل؟', fac: afterFirst(), opts: mixUp([{ t: 'أدير الصف العلوي فقط', ok: true }, { t: 'أدير المكعب كله' }, { t: 'أصلح الأسفل أولًا' }]), because: 'الأسفل يعود وحده عند لفّ آخر زاوية، بشرط ألا تدير إلا الصف العلوي.' }
        : { q: 'until', say: 'أحضر الزاوية التالية إلى مكان اللفّ', why: 'مكان اللفّ أمامك على اليمين. ثم أكّد.', fac: afterFirst(), until: g => g[8] !== 3, because: 'يجب أن تكون أمامك على اليمين زاوية لونها العلوي ليس أصفر.' })] },
    { t: 'أنهِ المكعب', scenes: [{ k: 'stage', s: 7, lvl: 0 }, { k: 'stage', s: 7, lvl: 2 }] }
  ];
  const twoFull = () => [{ t: 'مع المدرّب', scenes: [{ k: 'full', lvl: 0 }] }, { t: 'وحدك من البداية إلى النهاية', scenes: [{ k: 'full', lvl: 2 }] }];

  const STEPS = {
    t0: twoFirst, t1: twoPlaces, t2: twoFinish, t3: twoFull,
    basics, s0: daisy, s1: cross, s2: corners, s3: middle, s4: yellow, s5: align, s6: homes, s7: finish,
    guided: () => [{ t: 'المراحل الثماني متصلة', scenes: [{ k: 'full', lvl: 0 }] }],
    solo: () => [{ t: 'من البداية إلى النهاية', scenes: [{ k: 'full', lvl: 2 }] }],
    f2l: cases('f2l', MASK[3], 'home'), ollE: cases('ollE', MASK[4], 'top'), ollC: cases('ollC', null, 'top'), pllC: cases('pllC', null, 'home'), pllE: cases('pllE', null, 'home'),
    review: () => [{ t: 'ست حالات عشوائية', scenes: [quiz(6, (next => () => { const [set, c] = next(); return memory(`من الذاكرة: ${c[0]}`, c[2], parse(c[1]), { fac: caseOf(c), mask: set === 'f2l' ? MASK[3] : null }); })(inTurn(Object.entries(CASES).flatMap(([s, l]) => l.map(c => [s, c])))))] }]
  };
  self.Course = { steps: id => STEPS[id]() };
})();
