/* おおにじ保育園 — 切り紙の虹。Niji＝両方のページで使う物（組・紙の切りあと・お休み） */
(function () {
  'use strict';
  const { $, $$, el, calm } = Kit, D = document, root = D.documentElement;

  /* ── 6つの組 ── */
  const KUMI = [
    { a: 0, n: 'いちご組', c: '#e4574f', s: 6, t: 3, d: ['すわる', 'はいはいをする', 'つかまって立つ'], p: '50% 12%', alt: 'やわらかいボールを持つ赤ちゃんと保育士' },
    { a: 1, n: 'みかん組', c: '#f2993a', s: 12, t: 3, d: ['ひとりで歩く', 'つみきを重ねる', 'スプーンを持つ'], p: '50% 30%', alt: 'つみきを重ねる1歳の子ども2人' },
    { a: 2, n: 'ばなな組', c: '#f4c93f', s: 15, t: 3, d: ['走る', 'くつをはく', '「じぶんで」と言う'], p: '50% 60%', alt: '砂場であそぶ2歳の子ども3人' },
    { a: 3, n: 'めろん組', c: '#93c25a', s: 18, t: 2, d: ['はしを使う', '大きな絵をかく', 'ごっこあそびをする'], p: '50% 0%', alt: '手に絵の具をつけて絵をかく3歳の子ども' },
    { a: 4, n: 'ぶるーべりー組', c: '#5686c4', s: 19, t: 2, d: ['はさみを使う', '野菜を育てる', '順番を待つ'], p: '50% 35%', alt: 'ミニトマトをとる4歳の子ども2人' },
    { a: 5, n: 'ぶどう組', c: '#8b68b3', s: 20, t: 2, d: ['竹馬に乗る', '話し合って決める', '字を読んでみる'], p: '50% 10%', alt: '竹馬に乗る5歳の子どもと、応援する友だち' }
  ];

  /* ── はさみの切りあと：種で決まる、ほんの少しのゆらぎ ── */
  const rng = s => { s = (s * 48271 + 11) % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const wob = (seed, amp) => { const r = rng(seed), w = [2.2, 4.3, 8.1, 14.7].map((k, i) => [k * (.8 + r() * .5), r() * 6.283, amp * [1, .7, .5, .34][i]]); return t => w.reduce((s, [k, p, a]) => s + a * Math.sin(k * t + p), 0); };
  /* 四角い紙のふちを切る。side＝trbl のうち切る辺。a＝ゆらぎの大きさ(px) */
  const cutPath = (w, h, seed, a, side) => {
    const r = rng(seed), P = [], n = (l, m) => Math.max(1, Math.round(l / m)), has = c => side.includes(c), j = () => r() * a;
    const edge = (len, on, put) => { const k = n(len, len > 700 ? 150 : 74); for (let i = 0; i < k; i++) { const t = i ? (i + (r() - .5) * .5) / k : 0; put(t * len, on ? j() : 0); } };
    const c = [j(), j(), j(), j()];
    edge(w, has('t'), (x, y) => P.push([x || (has('l') ? c[0] : 0), y])); edge(h, has('r'), (y, x) => P.push([w - x, y || (has('t') ? c[1] : 0)]));
    edge(w, has('b'), (x, y) => P.push([w - (x || (has('r') ? c[2] : 0)), h - y])); edge(h, has('l'), (y, x) => P.push([x, h - (y || (has('b') ? c[3] : 0))]));
    return P;
  };
  let cn = 0; const ro = window.ResizeObserver && new ResizeObserver(es => es.forEach(e => cut(e.target)));
  const cut = e => { const w = e.offsetWidth, h = e.offsetHeight; if (!w || !h) return; const s = e.cutSeed || (e.cutSeed = +e.dataset.seed || ++cn * 7 + 3); e.style.clipPath = 'polygon(' + cutPath(w, h, s, +e.dataset.a || 2.4, e.dataset.cut || 'trbl').map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')'; };
  const cuts = (p = D) => $$('[data-cut]', p).forEach(e => { cut(e); if (ro) ro.observe(e); });

  /* ── お休み：日曜・祝日・年末年始（12/29〜1/3） ── */
  const hol = (() => { const memo = {}; const make = y => { const S = new Set(), k = (m, d) => m * 100 + d, add = (m, d) => S.add(k(m, d)), nth = (m, n) => { const f = new Date(y, m - 1, 1).getDay(); return 1 + (8 - f) % 7 + (n - 1) * 7; };
    const sp = Math.floor(20.8431 + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4), au = Math.floor(23.2488 + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4);
    [[1, 1], [1, nth(1, 2)], [2, 11], [2, 23], [3, sp], [4, 29], [5, 3], [5, 4], [5, 5], [7, nth(7, 3)], [8, 11], [9, nth(9, 3)], [9, au], [10, nth(10, 2)], [11, 3], [11, 23]].forEach(a => add(...a));
    if (au - nth(9, 3) === 2) add(9, au - 1);
    [...S].forEach(v => { const d = new Date(y, Math.floor(v / 100) - 1, v % 100); if (d.getDay() === 0) { do { d.setDate(d.getDate() + 1); } while (S.has(k(d.getMonth() + 1, d.getDate()))); add(d.getMonth() + 1, d.getDate()); } }); return S; };
    return d => (memo[d.getFullYear()] = memo[d.getFullYear()] || make(d.getFullYear())).has((d.getMonth() + 1) * 100 + d.getDate()); })();
  const isOff = d => { const v = (d.getMonth() + 1) * 100 + d.getDate(); return d.getDay() === 0 || v >= 1229 || v <= 103 || hol(d); };

  /* ── 学年：4月2日〜翌年の4月1日生まれが、同じ組 ── */
  const now = Kit.now(), nendo = d => d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1, NEXT = nendo(now) + 1;
  /* y年m月生まれ。first＝4月1日生まれ。bf＝生まれた学年、age(年度)＝その年度の組（0〜5） */
  const gaku = (y, m, first) => { const bf = m < 4 || (m === 4 && first) ? y - 1 : y; return { bf, age: n => n - bf - 1, school: bf + 7 }; };

  /* 上の案内：最初の画面をすぎたら、園の名前と予約の帯もおりてくる。見ている所の帯が長くなる */
  const nav = $$('.hd-nav > a'), secs = nav.map(x => { const h = x.getAttribute('href'); return h[0] === '#' ? $(h) : null; });
  const onScroll = () => { const y = scrollY, hero = $('.hero'); if (hero) root.classList.toggle('past', y > hero.offsetHeight * .72); const m = $('.mihon'); root.classList.toggle('end', !!m && m.getBoundingClientRect().top < innerHeight - 40); let on = -1; secs.forEach((s, i) => { const r = s && s.getBoundingClientRect(); if (r && r.top < innerHeight * .42) on = i && r.bottom < innerHeight * .3 ? -1 : i; }); nav.forEach((x, i) => x.setAttribute('aria-current', i === on)); };
  let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; onScroll(); }); }, { passive: true }); onScroll();
  cuts();

  window.Niji = { KUMI, rng, wob, cut, cuts, isOff, now, nendo, NEXT, gaku };
})();
