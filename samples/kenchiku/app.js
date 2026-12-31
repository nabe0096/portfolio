/* すみつけ工務店の動き。2つのページで使う（相談ページだけの物は mitsumori.js） */
(function () {
  'use strict';
  window.JP_KEEP = ['すみつけ', '見積もり', 'リフォーム', '見学会', '引き渡し', '外まわり'];
  const { $, $$, el, calm } = Kit, root = document.documentElement, S = window.Sumi = {};
  const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>', LR = '<svg viewBox="0 0 44 24" aria-hidden="true"><path d="M12 5 5 12l7 7M32 5l7 7-7 7"/></svg>';

  /* ── 日付：受付（日曜・年末年始・お盆は休み）と、次の土日の見学会 ── */
  const rest = d => { const m = d.getMonth() + 1, n = d.getDate(); return (m === 12 && n > 28) || (m === 1 && n < 5) || (m === 8 && n > 12 && n < 17); };
  const H = [['8:30', '18:00']]; S.WEEK = [[], H, H, H, H, H, H]; S.rest = rest;
  S.donichi = () => { const n = Kit.now(), w = n.getDay(); let d = Kit.day(w === 6 ? (n.getHours() < 12 ? 0 : 7) : 6 - w); while (rest(d) || rest(Kit.day(1, d))) d = Kit.day(7, d); return [d, Kit.day(1, d)]; };
  const op = $('#open');
  if (op) { const h = Kit.hours(S.WEEK, rest), n = Kit.now(); $('#opt').textContent = h.open ? 'ただいま受付中' : '次の受付'; op.innerHTML = h.open ? `今日は${h.until}まで` : `<span>${h.in === 0 ? '今日' : h.in === 1 ? '明日' : Kit.mdw(h.date)}</span> <span>${h.next}から</span>`; $('#nen').textContent = `（${n.getFullYear() - 1978 + 1}年目）`; }
  const we = S.donichi(); if ($('#ked')) { $('#ked').innerHTML = we.map(d => `<p><b>${d.getMonth() + 1}/${d.getDate()}<i>${Kit.w(d)}</i></b><span>10:00〜16:00</span></p>`).join(''); $$('.kg-s').forEach(e => { e.textContent = we.map(d => `${d.getMonth() + 1}/${d.getDate()}（${Kit.w(d)}）`).join('・'); }); }

  /* ── 左の物差し：読んでいる所まで、針が動く ── */
  const nav = $('#nav'), as = nav ? $$(':scope>a[href^="#"]', nav) : [], secs = as.map(a => $(a.getAttribute('href')));
  if (as.length) {
    let t = 0; const cl = v => Math.max(0, Math.min(1, v));
    const go = () => { t = 0; if (!nav.offsetWidth) return; const y = scrollY + innerHeight * .34, tp = secs.map(s => s.getBoundingClientRect().top + scrollY), c = as.map(a => a.offsetTop + a.offsetHeight / 2), n = as.length; let i = -1; while (i < n - 1 && y >= tp[i + 1]) i++; const a0 = i < 0 ? innerHeight * .34 : tp[i], a1 = i < n - 1 ? tp[i + 1] : root.scrollHeight, c0 = i < 0 ? 0 : c[i], c1 = i < n - 1 ? c[i + 1] : nav.offsetHeight; nav.style.setProperty('--y', (c0 + (c1 - c0) * cl((y - a0) / (a1 - a0))).toFixed(1) + 'px'); as.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
    const ask = () => { if (!t) t = requestAnimationFrame(go); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); go();
  }

  /* ── 横に動かす線（写真の上を、指・マウス・矢印キーで） ── */
  const drag = (box, on, tap) => { let id = null, x0 = 0, mv = false; const at = e => { const r = box.getBoundingClientRect(), m = Math.min(26, r.width * .04); return Math.max(0, Math.min(1, (e.clientX - r.left - m) / (r.width - m * 2))); };
    box.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x0 = e.clientX; mv = e.pointerType === 'mouse'; if (mv) { box.setPointerCapture(id); on(at(e)); e.preventDefault(); } });
    box.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!mv && Math.abs(e.clientX - x0) > 6) { mv = true; box.setPointerCapture(id); } if (mv) on(at(e)); });
    const up = e => { if (e.pointerId !== id) return; if (e.type === 'pointerup' && !mv) (tap || on)(at(e)); id = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); };
  const tween = (ms, fn, ease) => { if (calm) { fn(1); return () => {}; } let r, t0; const f = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / ms); fn(ease ? ease(p) : p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); if (p < 1) r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); };

  /* ── 最初の写真：右が図面、線のすぐ左が骨組み、その左が完成 ── */
  const st = $('#stage');
  if (st) {
    const r = $('.st-r', st), bar = $('.st-b i'), bs = $$('.st-b button'), K = 2.6; let a = calm ? 1 : 0, b = a, stop = () => {}, hand = false;
    const put = (x, y) => { a = x; b = y; st.style.setProperty('--a', (a * 100).toFixed(2) + '%'); st.style.setProperty('--b', (b * 100).toFixed(2) + '%'); bar.style.setProperty('--p', (a + b).toFixed(3)); const k = a + b < .5 ? 0 : a + b < 1.5 ? 1 : 2; bs.forEach((c, i) => c.setAttribute('aria-pressed', i === k)); r.value = Math.round(b * 100); r.setAttribute('aria-valuetext', ['図面', '骨組み', '完成'][k]); };
    const path = t => put(t ** K, t), glide = (x, y, ms = 800) => { const a0 = a, b0 = b; stop(); stop = tween(ms, p => put(a0 + (x - a0) * p, b0 + (y - b0) * p)); };
    drag(st, t => { hand = true; stop(); path(t); }, t => { hand = true; glide(t ** K, t, 500); }); r.addEventListener('input', () => { hand = true; stop(); path(r.value / 100); });
    bs.forEach((c, i) => c.addEventListener('click', () => { hand = true; glide(i === 2 ? 1 : 0, i ? 1 : 0); })); put(a, b); st.dataset.go = '';
    S.play = () => { if (calm || hand) return; const t = scrollY; if (t > innerHeight) return path(1); Promise.race([Promise.all($$('img', st).map(i => i.decode ? i.decode().catch(() => {}) : 0)), new Promise(q => setTimeout(q, 3000))]).then(() => setTimeout(() => { if (!hand) { stop(); stop = tween(2500, path, p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2); } }, 450)); };
  }

  /* ── 直す前と後 ── */
  S.cmp = (box, before, alt) => { $$('.cmp-o,i,span,b,input', box).forEach(e => e.remove()); const im = el(`<img class="cmp-o" src="${before}" width="1500" height="844" alt="${alt || '直す前'}">`); box.append(im, el('<b class="l">前</b>'), el('<b class="r">後</b>'), el('<i aria-hidden="true"></i>'), el(`<span aria-hidden="true">${LR}</span>`), el('<input type="range" min="0" max="100" value="50" aria-label="直す前と後の境目を動かす">')); const r = $('input', box), l = $('.l', box), q = $('.r', box); let stop = () => {}; const set = x => { box.style.setProperty('--x', (x * 100).toFixed(2) + '%'); r.value = Math.round(x * 100); l.style.opacity = x < .1 ? 0 : 1; q.style.opacity = x > .9 ? 0 : 1; }; box.cmp = { set, run: () => { stop(); stop = tween(900, p => set(.88 - .4 * p)); } }; if (!box.dataset.ok) { box.dataset.ok = 1; drag(box, x => { box.cmp.stop(); box.cmp.set(x); }); } box.cmp.stop = () => stop(); r.addEventListener('input', () => { stop(); set(r.value / 100); }); set(calm ? .48 : .88); };

  /* ── 施工例。s＝大きさ（m）・u＝形の呼び名 ── */
  const W = S.W = {
    hiraya: { t: '庭とつながる平屋', k: '新築', p: '見本市北町', a: '105.6㎡（32坪）', s: [15.47, 6.83], d: '5か月', y: '2,620万円', q: '階段のない家で、年をとっても暮らしたい', v: '玄関から庭まで、床を同じ高さにそろえました', f: 'shin' },
    nisetai: { t: '玄関を分けた二世帯の家', k: '新築', p: '見本市中町', a: '148.8㎡（45坪）', s: [12.74, 7.28], d: '6か月', y: '3,580万円', q: '親の近くにいたい。でも玄関は分けたい', v: '玄関も台所も2つ。1階の戸1枚で行き来できます', f: 'shin' },
    engawa: { t: '縁側のある木の家', k: '新築', p: '見本市北町', a: '129.2㎡（39坪）', s: [10.92, 7.28], d: '5か月半', y: '3,050万円', q: '庭で遊ぶ子どもを、台所からも見ていたい', v: '幅5.2mの木の窓と、長い縁側をつけました', f: 'shin', img: 'done' },
    kado: { t: '軒の深い家', k: '新築', p: '見本市東町', a: '119.2㎡（36坪）', s: [10.92, 7.28], d: '5か月半', y: '2,940万円', q: '夏の日ざしと、台風が心配', v: '軒を1.2m出して、日ざしと雨をよけます', f: 'shin' },
    ldk: { t: '続き間を広い居間に', k: 'リフォーム', p: '見本市南町', a: '36.4㎡（22畳）', s: [7.28, 5], d: '45日', y: '480万円', q: '親の家を、建て替えずに住みたい', v: '柱と梁を残して、部屋を1つにつなぎました', b: 'b-ldk', f: 're', m: 'ima' },
    kitchen: { t: 'しまう所を増やした台所', k: 'リフォーム', p: '見本市中町', a: '8.3㎡（5畳）', s: [3.64, 2.28], d: '5日', y: '148万円', q: '物が出しっぱなしで、作業する所がない', v: '引き出し式に替えて、しまえる量が1.6倍に', b: 'b-kitchen', f: 're', m: 'daidokoro' },
    bath: { t: 'あたたかい風呂と洗面', k: 'リフォーム', p: '見本市西町', a: '3.3㎡（1坪）', s: [1.82, 1.82], d: '6日', y: '135万円', q: '冬の風呂が寒くて、父が心配', v: '窓と床の寒さを止めて、手すりを2本つけました', f: 're', m: 'furo' },
    kids: { t: '和室を子ども部屋に', k: 'リフォーム', p: '見本市東町', a: '9.9㎡（6畳）', s: [3.64, 2.73], d: '10日', y: '62万円', q: '使っていない和室がある', v: '押し入れを、本棚と物入れに作り直しました', f: 're', m: 'ima' },
    ima: { t: '梁を見せた居間', k: 'リフォーム', p: '見本市南町', a: '26.5㎡（16畳）', s: [5.46, 4.85], d: '30日', y: '320万円', q: '昼でも暗い居間を、明るくしたい', v: '天井を外して梁を見せ、窓を1つ増やしました', f: 're', m: 'ima' },
    paint: { t: '外壁と屋根の塗り替え', k: '外まわり', p: '見本市西町', a: '外壁168㎡', s: [9.1, 7.28], d: '14日', y: '118万円', q: '壁にひびと、こけが出てきた', v: 'ひびを埋めて、長もちする塗料で3回塗りました', b: 'b-paint', f: 'soto', m: 'gaiheki' },
    gaiko: { t: '玄関までの道と駐車場', k: '外まわり', p: '見本市東町', a: '62.4㎡', s: [9.6, 6.5], d: '18日', y: '165万円', q: '雨の日に、くつが泥だらけになる', v: '石の道と、水のたまらない駐車場にしました', f: 'soto' },
    pan: { t: '町家のパン屋', k: '店舗', p: '見本市中町', a: '42㎡（13坪）', s: [7.28, 5.77], d: '40日', y: '680万円', q: '古い町家を、そのまま店にしたい', v: '梁と柱を残して、床と壁だけを新しくしました', f: 'mise' },
    shika: { t: '庭の見える待合室', k: '店舗', p: '見本市北町', a: '28㎡（8.5坪）', s: [5.46, 5.13], d: '21日', y: '390万円', q: '待つ時間を、ほっとできる時間にしたい', v: '受付の正面に、小さな庭を作りました', f: 'mise' }
  };
  /* 大きさの図：細い線は91cmごと。となりに同じ縮尺の1畳を置いて、広さをくらべられる */
  const foot = w => { const [a, b] = w.s, k = Math.min(300 / a, 132 / b), x = 44, y = 40, w0 = a * k, h0 = b * k, m = .91 * k, n = v => v.toFixed(2).replace(/0$/, '') + 'm', tx = x + w0 + 34, cy = y + h0 / 2; let g = ''; for (let i = 1; i * m < w0 - 2; i++) g += `M${(x + i * m).toFixed(1)} ${y}v${h0.toFixed(1)}`; for (let i = 1; i * m < h0 - 2; i++) g += `M${x} ${(y + i * m).toFixed(1)}h${w0.toFixed(1)}`; const q = v => v.toFixed(1), tk = (u, v) => `M${q(u - 5)} ${q(v + 5)}l10-10`;
    return `<svg viewBox="0 0 440 186" role="img" aria-label="大きさ 横${n(a)}、奥行き${n(b)}"><rect class="b" x="${x}" y="${y}" width="${q(w0)}" height="${q(h0)}"/><path class="g" d="${g}"/><rect x="${x}" y="${y}" width="${q(w0)}" height="${q(h0)}"/><path d="M${x} ${y - 7}V10M${q(x + w0)} ${y - 7}V10M${x - 6} 18H${q(x + w0 + 6)}${tk(x, 18)}${tk(x + w0, 18)}M${x - 7} ${y}H10M${x - 7} ${q(y + h0)}H10M18 ${y - 6}V${q(y + h0 + 6)}${tk(18, y)}${tk(18, y + h0)}"/><path class="t" d="M${q(x + w0 / 2 - 36)} 18h72M18 ${q(cy - 34)}v68"/><text x="${q(x + w0 / 2)}" y="23">${n(a)}</text><text transform="translate(23 ${q(cy)}) rotate(-90)">${n(b)}</text><rect x="${q(tx)}" y="${q(y + h0 - m)}" width="${q(m * 2)}" height="${q(m)}"/><text x="${q(tx + m)}" y="${q(y + h0 - m - 8)}">1畳</text></svg>`; };
  const wd = $('#wd'), wg = $('#wg');
  if (wg) {
    const cards = $$('.wk', wg), fi = $$('.fi button'), more = $('#more'); let list = [], all = false, now = '';
    const lay = (f, first) => { now = f; const hit = cards.filter(c => !f || c.dataset.c === f), n = !f && !all ? 6 : hit.length; list = hit.map(c => c.dataset.w); cards.forEach(c => { c.hidden = !hit.slice(0, n).includes(c); }); hit.slice(0, n).forEach((c, i) => { const one = i === n - 1 && n % 2 === 1; c.classList.toggle('o', one); c.classList.toggle('a', !one && (i % 4 === 0 || i % 4 === 3)); if (!first && !calm) c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); }); more.hidden = n >= hit.length; if (!more.hidden) more.textContent = `ほかの施工例も見る（${hit.length - n}件）`; };
    fi.forEach(b => { b.addEventListener('click', () => { fi.forEach(x => x.setAttribute('aria-pressed', x === b)); lay(b.dataset.f); }); }); more.addEventListener('click', () => { all = true; const c = cards.filter(x => x.hidden)[0]; lay(now); if (c) c.focus({ preventScroll: true }); });
    const d0 = cards[0]; d0.insertBefore(el('<i class="dim"><span>横 15.47m</span></i>'), $('b', d0)); lay('', true);
    const show = k => { const w = W[k], i = list.indexOf(k), pv = list[(i - 1 + list.length) % list.length], nx = list[(i + 1) % list.length], im = 'images/' + (w.img || 'w-' + k) + '.webp', c = $(`[data-w="${k}"] img`, wg);
      $('#wdi').innerHTML = `<div class="wd-p">${w.b ? `<div class="cmp"><img src="${im}" width="1500" height="844" alt="${c.alt}"></div>` : `<img src="${im}" width="1500" height="844" alt="${c.alt}">`}<div class="wd-f">${foot(w)}</div></div><div class="wd-t"><h3>${w.t}</h3><dl><div><dt>種類</dt><dd>${w.k}</dd></div><div><dt>場所</dt><dd>${w.p}</dd></div><div><dt>広さ</dt><dd>${w.a}</dd></div><div><dt>工期</dt><dd><b>${w.d}</b></dd></div><div><dt>費用の目安</dt><dd><b>${w.y}</b></dd></div><div><dt>困りごと</dt><dd>${w.q}</dd></div><div><dt>したこと</dt><dd>${w.v}</dd></div></dl></div><div class="wd-b"><a class="btn" href="mitsumori.html?for=${w.f === 'shin' ? 'shin' : 're'}&rei=${k}">この例をもとに相談する</a>${list.length > 1 ? `<button class="btn btn--l" type="button" data-w="${pv}">前の例</button><button class="btn btn--l" type="button" data-w="${nx}">次の例</button>` : ''}</div><button class="wd-x" type="button" data-close aria-label="閉じる">${X}</button>`;
      if (w.b) { const b = $('#wdi .cmp'); S.cmp(b, `images/${w.b}.webp`); setTimeout(() => b.cmp.run(), 250); } wd.scrollTop = 0; };
    wg.addEventListener('click', e => { const a = e.target.closest('[data-w]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); show(a.dataset.w); Kit.open(wd); }); wd.addEventListener('click', e => { const b = e.target.closest('button[data-w]'); if (b) { show(b.dataset.w); wd.focus({ preventScroll: true }); } }); wd.addEventListener('keydown', e => { if (e.target.type === 'range') return; const b = $$('button[data-w]', wd); if (b.length && e.key === 'ArrowLeft') b[0].click(); if (b.length && e.key === 'ArrowRight') b[1].click(); });
  }
  const cb = $('#cmp');
  if (cb) { const T = [['ldk', '居間', '築38年の家'], ['kitchen', '台所', '築35年の家'], ['paint', '外壁', '築20年の家']], t = $('#cmpt'), set = (k, run) => { const w = W[k]; $('img', cb).src = `images/w-${k}.webp`; $('img', cb).alt = '直した後の' + T.find(x => x[0] === k)[1]; S.cmp(cb, `images/${w.b}.webp`); $$('button', t).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); if (run) cb.cmp.run(); }; t.innerHTML = T.map(([k, n, y]) => `<button type="button" data-k="${k}"><b>${n}</b><span class="jp">${W[k].d}・${W[k].y}</span></button>`).join(''); t.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) set(b.dataset.k, true); }); set('ldk'); Kit.see(cb, () => cb.cmp.run(), { th: .5 }); }

  /* ── 費用の目安。y＝手ごろ・ふつう・上等の幅（万円）、m＝大きさの倍率、d＝日数 ── */
  const G = ['手ごろ', 'ふつう', '上等'], ie = ['30坪の家', '40坪の家', '50坪の家'];
  const ME = S.ME = {
    yane: { n: '屋根', w: ie, t: ['塗り替え', '今の屋根の上から重ねる', '全部はがして葺き替え'], y: [[35, 50], [95, 135], [150, 220]], m: [.85, 1, 1.2], d: [5, 8, 12] },
    gaiheki: { n: '外壁', w: ie, t: ['塗り替え（標準の塗料）', '塗り替え（長もちする塗料）', '新しい壁に張り替え'], y: [[75, 95], [100, 135], [190, 260]], m: [.85, 1, 1.2], d: [12, 14, 25] },
    daidokoro: { n: '台所', w: ['幅2.1m', '幅2.55m', '幅2.7m'], t: ['流しと戸だなを新しく', '引き出し式と食洗機', '向きを変えて対面に'], y: [[75, 105], [115, 165], [190, 280]], m: [.9, 1, 1.15], d: [3, 5, 12] },
    ima: { n: '居間', w: ['8畳', '12畳', '18畳'], t: ['床と壁紙を新しく', '床・壁紙と、窓の寒さ止め', '壁を外して間取りを変える'], y: [[35, 50], [80, 120], [190, 300]], m: [.75, 1, 1.4], d: [4, 8, 30] },
    furo: { n: '風呂', w: ['0.75坪', '1坪', '1.25坪'], t: ['同じ大きさで入れ替え', 'あたたかい床と浴室乾燥', '窓と壁の寒さ止めも'], y: [[75, 100], [105, 145], [160, 220]], m: [.9, 1, 1.15], d: [4, 5, 8] },
    toire: { n: 'トイレ', w: ['1か所', '2か所'], t: ['便器を新しく', '便器と、床・壁紙', '手洗いと物入れも'], y: [[14, 20], [24, 36], [42, 62]], m: [1, 1.85], d: [1, 2, 3] }
  };
  const r5 = v => v < 60 ? Math.round(v) : Math.round(v / 5) * 5, one = ([k, s, g]) => { const m = ME[k]; return [r5(m.y[g][0] * m.m[s]), r5(m.y[g][1] * m.m[s])]; }, rng = ([a, b], u = '<i>万円</i>') => `${a}〜${b}${u}`;
  S.calc = sel => { const ks = sel.map(x => x[0]), both = ks.includes('gaiheki') && ks.includes('yane'), cut = both ? 18 : 0, days = sel.map(([k, , g]) => ME[k].d[g]).sort((a, b) => b - a); return { lo: sel.reduce((t, x) => t + one(x)[0], 0) - cut, hi: sel.reduce((t, x) => t + one(x)[1], 0) - cut, cut, day: days.length ? Math.round(days[0] + days.slice(1).reduce((t, v) => t + v, 0) * .35) : 0, one }; };
  S.say = ([k, s, g]) => { const [a, b] = one([k, s, g]); return `${ME[k].n}（${ME[k].w[s]}・${G[g]}）${a}〜${b}万円`; };
  /* 場所の印：図の中の位置（%） */
  const AT = { yane: [74, 6, 52, 14], gaiheki: [90, 60, 86, 47], daidokoro: [89, 95, 79, 82], ima: [56, 104, 52, 92], furo: [-3, 95, 17, 80], toire: [-6, 61, 35, 65] };
  S.me = (box, o = {}) => {
    const pic = $('.me-h', box), bs = $('.me-b', box), out = $('.me-s', box); let sel = o.sel || [['daidokoro', 1, 1]]; pic.innerHTML = window.IE_SVG + `<svg class="ie-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Object.values(AT).map(([x, y, a, b]) => `<path d="M${x + 4} ${y}L${a} ${b}"/>`).join('')}</svg>`; const svg = $('svg', pic), parts = {};
    for (const k in ME) { parts[k] = $$('.k-' + k, svg); parts[k].forEach(p => { p.dataset.k = k; }); } bs.innerHTML = Object.keys(ME).map(k => `<button type="button" data-k="${k}" style="--x:${AT[k][0]}%;--yy:${AT[k][1]}%">${ME[k].n}</button>`).join('');
    const has = k => sel.some(x => x[0] === k), tog = k => { sel = has(k) ? sel.filter(x => x[0] !== k) : sel.concat([[k, 1 < ME[k].w.length - 1 ? 1 : 0, 1]]); draw(1); };
    const seg = (k, j, name, a, v) => `<div class="seg" role="group" aria-label="${ME[k].n}の${name}">${a.map((t, i) => `<button type="button" data-k="${k}" data-j="${j}" data-i="${i}" aria-pressed="${i === v}">${t}</button>`).join('')}</div>`;
    const save = () => Kit.keep('kenchiku-me', sel.length ? sel : null), draw = u => { if (u) save(); for (const k in ME) { const on = has(k); parts[k].forEach(p => p.classList.toggle('on', on)); svg.classList.toggle('up-' + k, on); $(`[data-k="${k}"]`, bs).setAttribute('aria-pressed', on); } const c = S.calc(sel);
      if (out) out.dataset.n = sel.length; if (out) out.innerHTML = sel.length ? sel.map(([k, s, g]) => `<div class="ro"><div class="ro-h"><b>${ME[k].n}</b><span>${rng(one([k, s, g]), '万円')}</span><button type="button" data-off="${k}" aria-label="${ME[k].n}をはずす">${X}</button></div>${seg(k, 1, '大きさ', ME[k].w, s)}${seg(k, 2, 'グレード', G, g)}<p class="ro-n">${ME[k].t[g]}。工期${ME[k].d[g]}日</p></div>`).join('') + (c.cut ? `<p class="me-o"><span class="jp">外壁と屋根をいっしょに直すと、足場が1回ですみます</span><b>−${c.cut}万円</b></p>` : '') + `<p class="me-t"><span>合計の目安</span><b>${c.lo}<i>万</i>〜${c.hi}<i>万円</i></b></p><p class="me-d">工期の目安 ${c.day}日。建物を見てから、1行ずつの見積もりを出します。</p>${o.form ? '' : '<a class="btn" href="mitsumori.html?for=re">この内容で相談する</a>'}` : '<p class="me-0">絵の中の、直したい所を押してください。</p>'; if (o.on) o.on(sel); };
    pic.addEventListener('click', e => { const p = e.target.closest('[data-k]'); if (p) tog(p.dataset.k); }); bs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) tog(b.dataset.k); });
    if (out) out.addEventListener('click', e => { const f = e.target.closest('[data-off]'), b = e.target.closest('[data-j]'); if (f) return tog(f.dataset.off); if (e.target.closest('a')) save(); if (!b) return; const { k, j, i } = b.dataset; sel = sel.map(x => { if (x[0] !== k) return x; const y = [...x]; y[+j] = +i; return y; }); draw(1); $(`[data-k="${k}"][data-j="${j}"][data-i="${i}"]`, out).focus({ preventScroll: true }); });
    draw(); return { get: () => sel };
  };
  if ($('#me')) S.me($('#me'), { sel: Kit.keep('kenchiku-me') || undefined });

  /* ── 点検：年ごとに、見る所の番号が図面に付く ── */
  const ts = $('#tes');
  if (ts) { const Y = { 1: [['窓と戸の動き', 38.5, 60], ['玄関の戸の締まり', 72.8, 62], ['床と壁紙のすき間', 60, 68]], 2: [['雨どいの落ち葉', 90, 46.5], ['縁側の木の割れ', 24, 73.6], ['水まわりのもれ', 60, 68]], 5: [['屋根のさびと浮き', 66, 13], ['外壁のひび', 79.4, 62], ['床下の白アリ', 50, 77.6], ['雨どいのかたむき', 10, 46.5]], 10: [['屋根の傷みと防水', 34, 13], ['板壁の塗り直し', 51, 34], ['外壁のひびと塗装', 79.4, 62], ['土台と床下', 50, 77.6], ['窓のすき間', 38.5, 60]] }, m = $('#tem'), dots = [0, 1, 2, 3, 4].map(i => m.appendChild(el(`<span hidden aria-hidden="true">${i + 1}</span>`)));
    const set = y => { ts.style.setProperty('--v', y / 10); if (matchMedia('(max-width:899px)').matches) ts.style.setProperty('--v', { 1: .25, 2: .5, 5: .75, 10: 1 }[y]); $$('button', ts).forEach(b => b.setAttribute('aria-pressed', b.dataset.y === String(y))); $('#tel').innerHTML = Y[y].map(x => `<li>${x[0]}</li>`).join(''); dots.forEach((d, i) => { const p = Y[y][i]; d.hidden = !p; if (p) { d.style.left = p[1] + '%'; d.style.top = p[2] + '%'; } }); }; ts.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) set(+b.dataset.y); }); set(1); }

  /* ── 見えたら線がのびる ── */
  Kit.see('.dim,.ga-w,.co-m,.m-w', e => e.classList.add('in'), { th: .25 });
  $$('.mihon a[href^="#"]').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === '#top' && S.play) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }));
  Kit.start({ min: 1150, max: 2600 }).then(() => S.play && S.play());
})();
