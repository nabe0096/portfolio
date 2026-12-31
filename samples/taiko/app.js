/* 乱舞：赤い丸（送ると動く）・最初の画面・たたける太鼓・時間割・月謝・舞台・出張演奏 */
(() => {
  'use strict';
  const K = window.Kit, R = window.Ranbu, { $, $$, el, calm } = K, root = document.documentElement;
  if (location.hash || scrollY > 40) root.classList.add('seen');
  const wide = matchMedia('(min-width:900px)'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * t * (t * (t * 6 - 15) + 10);

  /* ── つぎの体験 ── */
  ['sho', 'otona', 'senior'].forEach((c, i) => { const s = R.next(c), li = $$('#tk li')[i]; if (!s) return; $('.tk-d', li).innerHTML = `${K.md(s.d)}<small>（${K.w(s.d)}）</small>`; $('.tk-t', li).textContent = s.t; $('a', li).href = `taiken.html?c=${c}&d=${K.iso(s.d)}`; });
  $$('[data-next]').forEach(e => { const s = R.next(e.dataset.next); if (s) e.textContent = `${K.mdw(s.d)} ${s.t}`; });

  /* ── 時間割 ── */
  const tt = $('#tt'), ORD = [1, 2, 3, 4, 5, 6, 0], BAND = [['朝', 0, 720], ['昼', 720, 960], ['夕方', 960, 1140], ['夜', 1140, 1440]], today = K.now().getDay();
  let age = '', day = null;
  $('thead tr', tt).innerHTML = '<td></td>' + ORD.map(w => { const d = R.day(w); return `<th scope="col"><button type="button" data-w="${w}" aria-pressed="false">${w === today ? '<span class="kb" data-maru="kyo"></span>' : ''}<b>${R.W[w]}</b><small>${d ? `${d.getMonth() + 1}/${d.getDate()}` : '休み'}</small></button></th>`; }).join('');
  /* 空きの印は、上に書いた日の分（予約のページと同じ計算） */
  const seat = (w, t, c, s) => { const d = R.day(w), x = d && R.slots(d).find(z => z.t === t && z.c === c); return x ? x.s : s; };
  $('tbody', tt).innerHTML = BAND.map(([n, a, b]) => `<tr><th scope="row">${n}</th>${ORD.map(w => `<td data-w="${w}">${R.TT[w].filter(([t]) => K.mins(t) >= a && K.mins(t) < b).map(([t, c, s]) => `<a class="ko" data-c="${c}" href="taiken.html?c=${c}&w=${w}"><b>${t}</b><span>${R.C[c].n}</span>${R.mark(seat(w, t, c, s))}</a>`).join('')}</td>`).join('')}</tr>`).join('');
  $$('.jk-m span').forEach(s => s.insertAdjacentHTML('afterbegin', R.mark(+s.dataset.o)));
  $(`thead [data-w="${today}"]`, tt).closest('th').classList.add('kyo');
  const has = w => R.TT[w].some(([, c]) => !age || c === age);
  const draw = () => {
    if (!wide.matches && (day === null || !has(day))) { const at = ORD.indexOf(day === null ? today : day); day = [...ORD.slice(at), ...ORD.slice(0, at)].find(has); }
    $$('#jk-f button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === age));
    $$('thead button', tt).forEach(b => { const w = +b.dataset.w; b.setAttribute('aria-pressed', w === day); b.classList.toggle('dim', !has(w)); });
    $$('.ko', tt).forEach(k => { const no = (age && k.dataset.c !== age) || (wide.matches && day !== null && +k.closest('td').dataset.w !== day); k.classList.toggle('no', !!no); k.tabIndex = no ? -1 : 0; });
    $$('tbody td', tt).forEach(t => t.classList.toggle('on', +t.dataset.w === day));
    $$('tbody tr', tt).forEach(r => r.classList.toggle('emp', !$(`td[data-w="${day}"] .ko${age ? `[data-c="${age}"]` : ''}`, r)));
  };
  $('#jk-f').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { age = b.dataset.c; draw(); } });
  $('thead', tt).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const w = +b.dataset.w; if (wide.matches) day = day === w || w === 1 ? null : w; else if (has(w)) day = w; draw(); });
  document.addEventListener('click', e => { const a = e.target.closest('[data-age]'); if (a) { age = a.dataset.age; if (wide.matches) day = null; draw(); } });
  wide.addEventListener('change', () => { day = null; draw(); }); draw();

  /* ── 月謝 ── */
  const ge = $('#ge-r'), v = (box, n) => +$(`input[name=${n}]:checked`, box).value;
  const roll = (e, to) => { const from = +e.textContent.replace(/\D/g, ''); clearInterval(e._t); if (calm || from === to) { e.textContent = K.yen(to); return; } const t0 = performance.now(); e._t = setInterval(() => { const t = clamp((performance.now() - t0) / 320); e.textContent = K.yen(Math.round((from + (to - from) * (1 - (1 - t) ** 3)) / 100) * 100); if (t === 1) { clearInterval(e._t); e.textContent = K.yen(to); } }, 24); };
  const fee = () => {
    const w = v(ge, 'w') === 1 ? 3500 : 6000, n = v(ge, 'n'), b = v(ge, 'b') * 1800 * n, h = v(ge, 'h') * 4500 * n, m = w + (n - 1) * (w - 500);
    roll($('#ge-m'), m); roll($('#ge-f'), m + 5000 + b + h);
    $('#ge-u').innerHTML = [[n > 1 ? `月謝 ${n}人` : '月謝', m], ['入会金', 5000], b && [`バチ ${n}組`, b], h && [`はっぴ ${n}枚`, h]].filter(Boolean).map(([a, y]) => `<li>${a}<b>${K.yen(y)}円</b></li>`).join('');
    $('#ge-h').dataset.n = n; $$('#ge-h img').forEach((i, k) => i.classList.toggle('on', k < n));
  };
  ge.addEventListener('change', fee); fee();

  /* ── 1年の舞台 ── */
  const EV = [['夏まつり', y => R.nthDay(y, 8, 6, 1)], ['初売り', y => new Date(y, 0, 2)], ['発表会', y => R.nthDay(y, 3, 0, 2)], ['こどもの日', y => new Date(y, 4, 5)], ['敬老の日', y => R.nthDay(y, 9, 1, 3)]];
  const t0 = K.day(0), ev = EV.map(([n, f], i) => { let d = f(t0.getFullYear()); if (d < t0) d = f(t0.getFullYear() + 1); return { n, d, i, in: Math.round((d - t0) / 864e5) }; }), nx = [...ev].sort((a, b) => a.d - b.d)[0];
  $('#bu-nx').innerHTML = nx.in ? `つぎは ${nx.n}<br>${K.mdw(nx.d)}　あと${nx.in}日` : `きょうは ${nx.n}<br>会場でお待ちしています`;
  const stage = i => { $$('#bu-p picture').forEach((p, k) => p.classList.toggle('on', k === i)); $$('#bu-l button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); };
  $('#bu-l').addEventListener('click', e => { const b = e.target.closest('button'); if (b) stage(+b.dataset.i); }); stage(nx.i);
  K.see('#butai', () => $$('#bu-p img').forEach(i => { i.loading = 'eager'; }), { margin: '900px 0px', th: 0 });

  /* ── 出張演奏 ── */
  const so = $('#sh-o'), REC = [[3, 10], [8, 20], [3, 10], [5, 30], [8, 10]]; let ba = 0;
  const POS = { 3: [[1.1, 1.8], [2.5, 1.3], [3.9, 1.8]], 5: [[1.3, 2.8], [3.5, 3], [5.7, 2.8], [2.4, 1.3], [4.6, 1.3]], 8: [[1.4, 3.6], [3.8, 3.8], [6.2, 3.8], [8.6, 3.6], [1.4, 1.6], [3.8, 1.4], [6.2, 1.4], [8.6, 1.6]] };
  /* 1マス＝1m の床に、要る広さと太鼓を描く */
  const plan = n => {
    const [w, d] = R.HIRO[n], s = 56, x0 = 20, y0 = 16, x = x0 + (10 - w) * s / 2, y = y0 + (5 - d) * s, L = [];
    for (let i = 0; i <= 10; i++) L.push(`M${x0 + i * s} ${y0}v${5 * s}`); for (let i = 0; i <= 5; i++) L.push(`M${x0} ${y0 + i * s}h${10 * s}`);
    $('#sh-f').innerHTML = `<path d="${L.join('')}" stroke="#d2d2d2" stroke-width="2" fill="none"/><rect x="${x}" y="${y}" width="${w * s}" height="${d * s}" fill="#fff" stroke="#141414" stroke-width="5"/>` + POS[n].map(([a, b]) => { const u = x + a * s, v = y + b * s; return `<ellipse cx="${u}" cy="${v - 27}" rx="24" ry="9" fill="#141414"/><circle cx="${u}" cy="${v - 29}" r="11" fill="#141414" stroke="#fff" stroke-width="3"/><circle cx="${u}" cy="${v + 6}" r="24" fill="#e0261b"/><circle cx="${u}" cy="${v + 6}" r="17" fill="none" stroke="#fff" stroke-width="3"/>`; }).join('') + `<path d="M${x} ${y0 + 5 * s + 22}h${w * s}M${x} ${y0 + 5 * s + 13}v18M${x + w * s} ${y0 + 5 * s + 13}v18" stroke="#141414" stroke-width="4" fill="none"/><text x="${x0 + 5 * s}" y="${y0 + 5 * s + 66}" text-anchor="middle">横 ${w}m × 奥 ${d}m</text>`;
    $('#sh-f').setAttribute('aria-label', `${n}人なら、横${w}メートル、奥ゆき${d}メートルの広さが要ります`);
  };
  const quote = () => { const n = v(so, 'sn'), t = v(so, 'st'); roll($('#sh-y'), R.YEN[n][t]); plan(n); $('#sh-a').href = `taiken.html?b=${ba}&n=${n}&t=${t}#shuccho`; };
  const scene = i => { ba = i; $$('#sh-p img').forEach((p, k) => p.classList.toggle('on', k === i)); $$('#sh-l button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const [n, t] = REC[i]; $(`input[name=sn][value="${n}"]`, so).checked = true; $(`input[name=st][value="${t}"]`, so).checked = true; quote(); };
  $('#sh-l').addEventListener('click', e => { const b = e.target.closest('button'); if (b) scene(+b.dataset.i); }); so.addEventListener('change', quote); scene(0);
  K.see('#shuccho', () => $$('#sh-p img').forEach(i => { i.loading = 'eager'; }), { margin: '700px 0px', th: 0 });

  /* ── 最初の画面：人が入れ替わる ── */
  const hs = $$('.hito img'), hb = $$('.hero-s button'), hm = $('.hero-m'); let hi = 0, hand = false;
  const pulse = e => { if (calm) return; e.classList.remove('don'); void e.offsetWidth; e.classList.add('don'); };
  const person = i => { if (i === hi) return; hs[hi].classList.remove('on', 'pop'); hb[hi].setAttribute('aria-pressed', false); hi = i; hs[i].classList.add('on', 'pop'); hb[i].setAttribute('aria-pressed', true); pulse(hm); };
  hb.forEach((b, i) => b.addEventListener('click', () => { hand = true; person(i); }));
  const turn = () => { if (!calm) setInterval(() => { if (!hand && !document.hidden && scrollY < innerHeight * .5 && !$('dialog[open]')) person((hi + 1) % 3); }, 3600); };

  /* ── 太鼓の音：押したときに作る。ページを開いただけでは鳴らない ── */
  let ctx, out, noise, on = true;
  const ready = () => {
    if (!on) return null; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    if (!ctx) { ctx = new AC(); wire(ctx); } if (ctx.state !== 'running' && ctx.resume) ctx.resume(); return ctx;
  };
  const wire = c => { const cp = c.createDynamicsCompressor(); cp.threshold.value = -10; cp.ratio.value = 5; cp.attack.value = .002; cp.release.value = .12; out = c.createGain(); out.gain.value = .9; out.connect(cp); cp.connect(c.destination); noise = c.createBuffer(1, c.sampleRate * .3, c.sampleRate); const n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1; };
  const tone = (c, t, type, f0, f1, ft, g, dur) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + ft); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + .02); };
  const hiss = (c, t, type, f, q, g, dur) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(a); a.connect(out); s.start(t); s.stop(t + dur + .02); };
  const SOUND = {
    /* 下のひびき＋スマホの小さいスピーカーでも聞こえる中くらいの高さ＋皮にあたる音 */
    d: (c, t, g = 1) => { tone(c, t, 'sine', 176, 74, .1, .9 * g, 1.05); tone(c, t, 'sine', 300, 180, .08, .55 * g, .7); tone(c, t, 'triangle', 460, 318, .06, .36 * g, .6); hiss(c, t, 'lowpass', 950, .7, .8 * g, .06); },
    k: (c, t, g = 1) => { hiss(c, t, 'bandpass', 2500, 1.1, 1.5 * g, .05); tone(c, t, 'triangle', 1120, 980, .03, .8 * g, .1); tone(c, t, 'sine', 1820, 1700, .02, .45 * g, .07); tone(c, t, 'sine', 640, 560, .03, .4 * g, .09); }
  };
  const ring = (k, g) => { const c = ready(); if (c) SOUND[k](c, c.currentTime + .001, g); };

  /* ── たたく ── */
  const ta = $('#ta'), sk = $('.ta-d', ta), tm = $('.ta-m', ta), cnt = $('#cnt'), sticks = $$('.ba', ta); let n = 0, side = 0, last = -1e9;
  const boom = (k, x = .5, y = k === 'd' ? .52 : .09, g = 1, mine = true) => {
    ring(k, g); ta.classList.add('go');
    if (mine) { n++; cnt.textContent = n; judge(k); }
    if (calm) return;
    sk.classList.remove('d', 'k'); void sk.offsetWidth; sk.classList.add(k);
    const D = ta.offsetWidth, px = x * D, py = y * D, s = sticks[side ^= 1], a = (side ? 1 : -1) * (22 + Math.abs(x - .5) * 26);
    s.style.left = px + 'px'; s.style.top = py + 'px'; s.style.setProperty('--a', a + 'deg'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
    const add = (h, box, ms) => { const e = el(h); box.append(e); setTimeout(() => e.remove(), ms); };
    if (k === 'd') { add(`<span class="kubo" style="background:radial-gradient(circle at ${px}px ${py}px,rgba(60,36,10,.5),rgba(60,36,10,0) ${D * .2}px)"></span>`, sk, 320); add(`<span class="nami" style="left:${px}px;top:${py}px"></span>`, sk, 700); add('<span class="wa"></span>', ta, 620); pulse(tm); }
    add(`<span class="oto oto--${k}" style="left:${clamp(x + (side ? .13 : -.13), k === 'd' ? .33 : .2, k === 'd' ? .67 : .8) * 100}%;top:${clamp(y - .2, .1, .7) * 100}%;--ro:${side ? 7 : -7}deg">${k === 'd' ? 'ドン' : 'カッ'}</span>`, ta, 580);
  };
  const at = e => { const r = sk.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return [Math.hypot(x - .5, y - .5) < .36 ? 'd' : 'k', x, y]; };
  /* 指で送り始めただけでは鳴らさない（しばらくさわっていないときは、押して離したときに鳴る）。押したときに鳴った指は、離したときに二重に数えない */
  let eat = 0; const rung = new Set(), up = e => { if (rung.delete(e.pointerId)) eat = performance.now(); };
  sk.addEventListener('pointerdown', e => { if (e.button) return; const now = performance.now(); if (e.pointerType === 'touch' && now - last > 3500 && !play) return; last = now; rung.add(e.pointerId); boom(...at(e)); });
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  sk.addEventListener('click', e => { const now = performance.now(); if (now - eat < 500 && e.detail) return; last = now; if (!e.detail) boom('d'); else boom(...at(e)); });
  sk.addEventListener('contextmenu', e => e.preventDefault()); sk.addEventListener('dragstart', e => e.preventDefault());
  $('#snd').addEventListener('click', e => { on = !on; const b = e.currentTarget; b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? '音 入' : '音 切'; if (on) ring('d', .7); });
  let seen = false; new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .4; }, { threshold: [0, .4, 1] }).observe(ta);
  addEventListener('keydown', e => { if (!seen || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName) || $('dialog[open]')) return; const k = { f: 'd', j: 'd', d: 'k', k: 'k' }[e.key.toLowerCase()]; if (k) boom(k, { f: .42, j: .58, d: .13, k: .87 }[e.key.toLowerCase()], k === 'd' ? .54 : .27); });

  /* ── 最初に習うリズム：見本 → まねして → いくつ合ったか ── */
  const RZ = [
    { t: 620, s: 'やさしい', g: [[[0, 'd', 'ドン'], [1, 'd', 'ドン'], [2, 'd', 'ドン'], [3, 'k', 'カッ']]] },
    { t: 640, s: 'ふつう', g: [[[0, 'd', 'ドン'], [1, 'd', 'ド', 1], [1.5, 'd', 'コ', 1]], [[2, 'd', 'ドン'], [3, 'd', 'ド', 1], [3.5, 'd', 'コ', 1]]] },
    { t: 430, s: '三三七拍子', g: [[[0, 'd', 'ドン'], [1, 'd', 'ドン'], [2, 'k', 'カッ']], [[4, 'd', 'ドン'], [5, 'd', 'ドン'], [6, 'k', 'カッ']], [[8, 'd', 'ドン'], [9, 'd', 'ドン'], [10, 'd', 'ドン'], [11, 'd', 'ドン'], [12, 'd', 'ドン'], [13, 'd', 'ドン'], [14, 'k', 'カッ']]] }
  ];
  const rz = $('#rz'), say = $('#rz-say'), PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>'; let play = null;
  rz.innerHTML = RZ.map((r, i) => `<li class="rz-i"><button class="rz-b" type="button" aria-label="${i + 1}つめのリズムの見本を聞く">${PLAY}</button><div class="rz-m" aria-label="${r.g.map(g => g.map(m => m[2]).join('')).join('、')}">${r.g.map(g => `<span class="kg">${g.map(m => `<span class="mk${m[1] === 'k' ? ' mk--k' : ''}${m[3] ? ' mk--s' : ''}"><i></i>${m[2]}</span>`).join('')}</span>`).join('')}</div><p class="rz-s">${r.s}</p></li>`).join('');
  const rows = $$('.rz-i', rz), word = (i, s) => { $('.rz-s', rows[i]).textContent = s; };
  const stop = (keep) => { if (!play) return; const { i, raf } = play; cancelAnimationFrame(raf); rows[i].classList.remove('go', 'mane'); $('.rz-b', rows[i]).innerHTML = PLAY; $$('.mk', rows[i]).forEach(m => m.classList.remove('lit')); if (!keep) word(i, RZ[i].s); play = null; };
  const start = i => {
    const same = play && play.i === i; stop(); if (same) return;
    ready(); rows.forEach((r, k) => { r.classList.remove('fin'); $$('.mk', r).forEach(m => m.classList.remove('ok')); word(k, RZ[k].s); });
    const row = rows[i], ms = $$('.mk', row), notes = RZ[i].g.flat().map(([b, k, , sm], j) => ({ at: b * RZ[i].t, k, sm, e: ms[j], hit: false, lit: false }));
    row.classList.add('go'); $('.rz-b', row).innerHTML = STOP; word(i, '見本'); say.textContent = '見本です。聞いてください';
    /* 太鼓と、選んだリズムが一緒に見える所まで送る */
    const b = row.getBoundingClientRect().bottom + 14 - ($('.obi').getBoundingClientRect().top), t = ta.getBoundingClientRect().top; if (b > 0 || t < -40) scrollBy({ top: b > 0 ? b : t - 14, behavior: calm ? 'auto' : 'smooth' });
    const end = notes[notes.length - 1].at + RZ[i].t; play = { i, notes, end, mode: 'mihon', t: performance.now() + 520, raf: 0 };
    const loop = () => {
      const p = play; if (!p) return; const now = performance.now() - p.t;
      if (p.mode === 'mihon') {
        for (const m of p.notes) { if (!m.lit && now >= m.at) { m.lit = true; m.e.classList.add('lit'); boom(m.k, .5 + (m.sm ? .05 : 0) * (p.notes.indexOf(m) % 2 ? 1 : -1), m.k === 'd' ? .52 : .1, m.sm ? .62 : 1, false); } if (m.lit && now > m.at + Math.min(RZ[i].t * .46, 260)) m.e.classList.remove('lit'); }
        if (now > p.end) { p.mode = 'mane'; p.t = null; p.wait = performance.now(); row.classList.add('mane'); word(i, 'まねして'); say.textContent = 'まねして、たたいてください'; }
      } else if (p.t === null) { if (performance.now() - p.wait > 9000) return stop(); }
      else { for (const m of p.notes) m.e.classList.toggle('lit', !m.hit && Math.abs(now - m.at) < RZ[i].t * .2); if (now > p.notes[p.notes.length - 1].at + RZ[i].t * .75) return done(); }
      p.raf = requestAnimationFrame(loop);
    };
    play.raf = requestAnimationFrame(loop);
  };
  const judge = k => {
    const p = play; if (!p || p.mode !== 'mane') return; const now = performance.now(); if (p.t === null) p.t = now; const T = RZ[p.i].t, tol = Math.max(150, T * .3), x = now - p.t;
    const m = p.notes.filter(m => !m.hit && m.k === k && Math.abs(m.at - x) <= tol).sort((a, b) => Math.abs(a.at - x) - Math.abs(b.at - x))[0]; if (m) { m.hit = true; m.e.classList.remove('lit'); m.e.classList.add('ok'); if (p.notes.every(m => m.hit)) setTimeout(() => { if (play === p) done(); }, 260); }
  };
  const done = () => { const p = play, i = p.i, all = p.notes.length, ok = p.notes.filter(m => m.hit).length; stop(true); rows[i].classList.add('fin'); const s = ok === all ? 'できた！' : `${all}つのうち${ok}つ`; word(i, s); say.textContent = s; if (ok === all && !calm) { const e = el('<span class="oto oto--ok" style="left:50%;top:50%;--ro:-6deg">できた！</span>'); ta.append(e); setTimeout(() => e.remove(), 1500); } };
  rows.forEach((r, i) => $('.rz-b', r).addEventListener('click', () => start(i)));
  Object.assign(R, { hit: (k = 'd', x, y) => boom(k, x, y), play: start, SOUND, wire });

  /* ── 赤い丸：画面に1つ。送ると、つぎの場所へ動く ── */
  const maru = $('.maru'), kw = $('.kan--w'), hero = $('.hero'), obi = $('.obi'), bu = $('#butai'), bs = $('.bu-s'), links = $$('.obi a[href^="#"]:not(.obi-n)').map(a => [a, $(a.getAttribute('href'))]), mh = $('.mihon');
  let S = [], H = innerHeight, Wd = innerWidth, cur;
  const measure = () => {
    Wd = root.clientWidth; H = maru.offsetHeight || innerHeight; const y = scrollY;
    S = $$('[data-maru]').filter(e => e.offsetParent !== null || e.dataset.maru === 'full').map(e => {
      const r = e.getBoundingClientRect(), t = r.top + y, k = e.dataset.maru;
      if (k === 'full') { const to = e.dataset.to && $(e.dataset.to); return { e, k, t, a: t - H * .06, b: to ? to.getBoundingClientRect().top + y + H * .06 : Infinity, cut: !!to }; }
      const cy = t + r.height / 2; return { e, k, x: r.left + r.width / 2, y: cy, r: r.width / 2, a: k === 'hero' ? -Infinity : cy - H * .8, b: k === 'hero' ? H * .1 : cy - H * .1 };
    });
    for (let i = 1; i < S.length; i++) {
      const p = S[i - 1], s = S[i]; if (p.cut) { s.a = p.b; continue; }
      /* 赤い地の欄の前： 丸は下へ落ち、欄が下から見えはじめるのに合わせて、巨大な丸になって上がってくる */
      if (s.k === 'full') { s.f = s.t - H * 1.04; p.b = Math.max(p.a + 1, Math.min(Math.max(p.b, s.f - H * .5), s.f - H * .24)); s.f = Math.max(s.f, p.b + 1); s.a = Math.max(s.a, s.f + 1); continue; }
      /* つぎまで遠いときは、画面の上に消えるまで元の場所に居て、近づいてから落ちてくる */
      const need = H * .4; if (s.a - p.b < need) { const m = (s.a + p.b) / 2; p.b = Math.max(p.a, m - need / 2); s.a = Math.min(s.b, m + need / 2); if (s.a <= p.b) s.a = p.b + 1; } else p.b = Math.max(p.b, s.a - H * .6);
    }
    $$('[data-maru].on').forEach(e => { if (e.dataset.maru !== 'pin') e.classList.remove('on'); }); cur = undefined; paint();
  };
  const clip = (x, y, r) => { maru.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; };
  const set = s => { if (s === cur) return; if (cur && cur.k !== 'pin') cur.e.classList.remove('on'); cur = s; if (s) s.e.classList.add('on'); };
  const paint = () => {
    const y = scrollY, full = Math.hypot(Wd, H) / 2 + 4;
    if (!calm && S.length) {
      let i = S.findIndex(s => y <= s.b); if (i < 0) i = S.length - 1; const s = S[i];
      if (y >= s.a) { set(s); if (s.k === 'full') clip(Wd / 2, H / 2, full); else clip(0, 0, 0); kw.style.clipPath = ''; }
      else if (s.k === 'full') {
        const p = S[i - 1], r0 = 60; set(null); kw.style.clipPath = '';
        if (y < s.f) { const t = clamp((y - p.b) / (s.f - p.b)), py = Math.max(p.y - p.b, -p.r - 6); clip(p.x + (Wd / 2 - p.x) * smooth(t), py + (H * 1.04 + r0 - py) * t * t, p.r + (r0 - p.r) * t); }
        else { const st = s.t - y, u = clamp((H * 1.04 - st) / (H * .5)), r = r0 + (Wd * 3 - r0) * Math.pow(u, 1.5); clip(Wd / 2, st - (H * .06 + Wd * .045 + 10) * u + r, r); }
      } else {
        const p = S[i - 1], t = smooth(clamp((y - p.b) / (s.a - p.b))), P = p.k === 'full' ? [Wd / 2, H / 2, full] : [p.x, Math.max(p.y - p.b, -p.r - 6), p.r], Q = s.k === 'full' ? [Wd / 2, H / 2, full] : [s.x, s.y - s.a, s.r];
        const x = P[0] + (Q[0] - P[0]) * t, yy = P[1] + (Q[1] - P[1]) * t, r = P[2] * Math.pow(Q[2] / P[2], t); set(null); clip(x, yy, r);
        if (p.k === 'hero' && y < H * 1.2) kw.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${(yy + y).toFixed(1)}px)`;
      }
      const br = bu.getBoundingClientRect().top; if (br < H * 1.1 && br > -H) { const t = clamp((H * .82 - br) / (H * .82)), e = t * t * (3 - 2 * t), w = bs.offsetWidth, h = bs.offsetHeight, r0 = Math.min(w, h) * .2, r1 = Math.hypot(w / 2, h * .54) + 4; bs.style.clipPath = t >= 1 ? 'none' : `circle(${(r0 + (r1 - r0) * e).toFixed(1)}px at 50% 46%)`; }
    }
    let now = null; for (const [a, s] of links) if (s.getBoundingClientRect().top < H * .45) now = a; for (const [a] of links) { a.classList.toggle('now', a === now); if (a === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
    obi.classList.toggle('off', mh.getBoundingClientRect().top < H * .82);
  };
  let q = 0; const req = () => { if (!q) q = requestAnimationFrame(() => { q = 0; paint(); }); };
  if (!calm) root.classList.add('mv');
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); if (window.ResizeObserver) new ResizeObserver(measure).observe($('main')); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  K.start({ min: 950, max: 2600 }).then(turn);
})();
