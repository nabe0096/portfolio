/* app.js — トップページの動き。中身（値段・休み・空き）は salon.js */
(() => {
  'use strict';
  const K = window.Kit, S = window.Salon, { $, $$, el } = K, root = document.documentElement, pc = matchMedia('(min-width:1000px)');
  const yen = K.yen, span = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? `<b>${h}</b>時間` : '') + (r ? `<b>${r}</b>分` : ''); };

  /* ── 髪の色 ── */
  const pics = Object.fromEntries($$('.st-c picture').map(p => [p.dataset.c, p])), tb = $$('.ts button'), cl = $('#cl');
  let color = 'beige', z = 0;
  $('#wk').innerHTML = '<i></i>'.repeat(8);
  const wear = (i, on) => { const c = S.COLORS[color].wear[i], b = $$('#wear button'); b.forEach((x, k) => x.setAttribute('aria-pressed', on && k === i)); if (on && c[1]) { cl.style.setProperty('--cl', c[1]); cl.classList.add('on'); } else cl.classList.remove('on'); };
  const info = c => {
    const d = S.COLORS[c], t = S.sum(['color'], { color: c });
    $('#cdn').textContent = d.n; $('#cwk').textContent = d.wk; $('#cbr').textContent = d.br || 'なし'; $('#cbr').className = d.br ? '' : 'nasi'; $('#cbu').textContent = d.br ? '回' : '';
    $('#cti').innerHTML = span(t.min); $('#cye').textContent = yen(t.yen); $('#cgo').href = 'yoyaku.html?color=' + c;
    $$('#wk i').forEach((x, i) => { x.classList.toggle('on', i < d.wk); x.style.setProperty('--o', (1 - i / d.wk * .74).toFixed(2)); });
    $('#wear').replaceChildren(...d.wear.map(([n, v], i) => { const b = el(`<button type="button" aria-pressed="false" style="--c:${v || '#efe9e0'}"><i></i><span>${n}</span></button>`); b.onclick = () => wear(i, b.getAttribute('aria-pressed') !== 'true'); return b; }));
    cl.classList.remove('on');
  };
  const dye = (c, quick) => {
    const p = pics[c]; if (!p) return; const was = color; color = c; K.keep('biyou-color', c); S.paint(c);
    tb.forEach(b => { const on = b.dataset.c === c; b.setAttribute('aria-pressed', on); if (on && !quick && !K.calm) { b.classList.remove('go'); b.offsetWidth; b.classList.add('go'); } });
    info(c); if (was === c && p.classList.contains('on') && !p.classList.contains('in')) return;
    const done = () => { if (color !== c) return; Object.values(pics).forEach(x => { x.classList.toggle('on', x === p); x.classList.remove('in'); x.firstElementChild.nextElementSibling.style.zIndex = ''; }); };
    if (quick || K.calm) { color = c; return done(); }
    const im = $('img', p), run = () => { if (color !== c) return; p.classList.remove('in'); im.offsetWidth; im.style.zIndex = 2 + (z = (z + 1) % 2); p.classList.add('in'); im.addEventListener('animationend', done, { once: true }); };
    im.decode ? im.decode().then(run, run) : run();
  };
  tb.forEach(b => b.addEventListener('click', () => { stage('color'); dye(b.dataset.c); }));

  /* ── 左の写真：右の欄が替わると、写真も替わる（PCだけ） ── */
  const stp = $('#stp'), have = {}; let now = 'color', hold = 0;
  const load = k => { if (k === 'color' || !k) return null; if (!have[k]) { have[k] = el(`<img src="images/${k}.webp" alt="" decoding="async">`); stp.append(have[k]); } return have[k]; };
  const POS = { cut: '50% 74%', salon: '50% 70%', 'm-color': '50% 50%', 'm-treat': '50% 30%', 'spa-p': '50% 78%', recruit: '40% 20%' };
  function stage(k) {
    if (!pc.matches || !k || k === now) return; now = k; const im = load(k); if (im && POS[k]) im.style.objectPosition = POS[k];
    const show = () => { if (now !== k) return; Object.values(have).forEach(x => x.classList.toggle('on', x === im)); };
    if (im && !im.complete) im.decode().then(show, show); else requestAnimationFrame(show);
  }
  const ph = $$('[data-ph]'), nav = $$('.nv a[href^="#"]:not([data-demo])'), sec = nav.map(a => $(a.getAttribute('href'))), mark = $('#nvm');
  const cur = i => { nav.forEach((a, k) => { a.classList.toggle('on', k === i); k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); const a = nav[i]; if (a && pc.matches) { const h = Math.min(a.offsetHeight, 96); mark.style.height = h + 'px'; mark.style.transform = `translateY(${a.offsetTop + (a.offsetHeight - h) / 2}px)`; } };
  let tick = 0, ci = -1;
  const look = () => {
    tick = 0; root.classList.toggle('moved', scrollY > 24); const y = innerHeight * .5; let k = 0; sec.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) k = i; }); if (k !== ci) cur(ci = k);
    if (!pc.matches || performance.now() < hold) return;
    let best = ph[0], bt = -1e9; for (const e of ph) { if (e.hidden) continue; const t = e.getBoundingClientRect().top; if (t <= y && t >= bt) { bt = t; best = e; } } stage(best.dataset.ph);
    const n = ph[ph.indexOf(best) + 1]; if (n) load(n.dataset.ph);
  };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(look); }, { passive: true }); addEventListener('resize', () => { ci = -1; look(); });

  /* ── スタイル：長さ・悩みで絞る ── */
  const cards = $$('.sc'), fb = $$('#fl button');
  const lay = pop => { const v = cards.filter(c => !c.hidden); v.forEach((c, i) => { c.classList.toggle('alt', i % 2 === 1); c.classList.toggle('big', i % 3 === 0 || (i === v.length - 1 && i % 3 === 1)); if (pop && !K.calm) { c.classList.remove('pop'); c.offsetWidth; c.style.animationDelay = i * .05 + 's'; c.classList.add('pop'); } }); };
  lay();
  fb.forEach(b => b.addEventListener('click', () => { const f = b.dataset.f; fb.forEach(x => x.setAttribute('aria-pressed', x === b)); cards.forEach(c => { c.hidden = !!f && c.dataset.len !== f && !c.dataset.w.split(' ').includes(f); }); lay(true); const v = cards.find(c => !c.hidden); if (v) { hold = performance.now() + 700; stage(v.dataset.ph); } }));
  if (matchMedia('(hover:hover)').matches) cards.forEach(c => c.addEventListener('pointerenter', () => { hold = performance.now() + 900; stage(c.dataset.ph); }));
  $('#sg').addEventListener('focusin', e => { const c = e.target.closest('.sc'); if (c && K.keys) { hold = performance.now() + 900; stage(c.dataset.ph); } });

  /* スタイルの窓 */
  const sd = $('#sd'); let list = [], si = 0;
  const showS = k => {
    const s = S.STYLES[k], w = S.WHO[s.who], t = S.sum(s.menu); $('#sdi').src = `images/s-${k}.webp`; $('#sdi').alt = s.alt; $('#sdl').textContent = s.len; $('#sdn').textContent = s.n;
    const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    $('#sdd').innerHTML = row('担当', `<img src="images/st-${s.who}-m.webp" alt="" width="44" height="44"><span class="en" style="font-size:20px">${w.full}</span>`) + row('メニュー', s.menu.map(x => S.M[x].n).join('・')) + row('時間', `<span>${span(t.min)}</span>`) + row('値段', `<span><b>${yen(t.yen)}</b>円${t.from ? '〜' : ''}</span>`) + (s.care ? row('手入れのしやすさ', `<span class="care" role="img" aria-label="5つのうち${s.care}">${'<i class="on"></i>'.repeat(s.care)}${'<i></i>'.repeat(5 - s.care)}</span>`) + row('朝のセット', `<span><b>${s.morning}</b>分</span>`) + row('次に切る目安', `<span><b>${s.next}</b>週間</span>`) : '');
    $('#sdg').href = 'yoyaku.html?style=' + k; if (sd.open) { sd.scrollTop = 0; $('.sd-t').scrollTop = 0; }
  };
  const openS = (k, all) => { list = all; si = list.indexOf(k); $('.sd-m').hidden = list.length < 2; showS(k); K.open(sd); sd.scrollTop = 0; $('.sd-t').scrollTop = 0; };
  const step = n => { si = (si + n + list.length) % list.length; showS(list[si]); };
  $('#sg').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) openS(b.dataset.k, cards.filter(c => !c.hidden).map(c => $('button', c).dataset.k)); });
  $$('.who-s').forEach(u => u.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) openS(b.dataset.k, $$('[data-k]', u).map(x => x.dataset.k)); }));
  $('#sdp').onclick = () => step(-1); $('#sdx').onclick = () => step(1); sd.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

  /* ── 美容師：次に空いている日と、7日ぶんの空き ── */
  $$('[data-next]').forEach(b => {
    const w = b.dataset.next, n = S.next(w); if (!n) return;
    const days = Array.from({ length: 7 }, (_, i) => K.day(i)).map(d => { const lab = `<b>${d.getDate()}</b><span class="sr">日</span>${K.w(d)}`; if (!S.dayOK(w, d)) return `<span>${lab}<i>休み</i></span>`; const s = S.slots(w, d, 60).filter(x => x.ok).length; return s ? `<a href="yoyaku.html?who=${w}&day=${K.iso(d)}">${lab}<i>${s > 5 ? '○' : '△'}</i></a>` : `<span>${lab}<i>×</i></span>`; });
    b.innerHTML = `<p class="nx"><span>次に空いている日</span><b><span>${n.d.getMonth() + 1}</span>月<span>${n.d.getDate()}</span>日（${K.w(n.d)}）<span>${S.t(n.m)}</span></b></p><div class="dy">${days.join('')}</div>`;
  });

  /* ── 値段：足すと、合計と終わる時刻 ── */
  const mb = $$('#mn button'), fst = $('#fst'), pick = new Set(), rng = $('#bst'); let first = false, start = 600;
  const calc = () => {
    const ks = S.MENU.map(m => m.k).filter(k => pick.has(k)), t = S.sum(ks, { first }); $('#tot').hidden = !ks.length; if (!ks.length) return;
    mb.forEach(b => b.setAttribute('aria-pressed', pick.has(b.dataset.m))); fst.setAttribute('aria-pressed', t.set);
    $('#ty').textContent = yen(t.yen); $('#tf').hidden = !t.from; const max = Math.max(S.OPEN, S.CLOSE - t.min); start = Math.min(start, Math.floor((max - 600) / 30) * 30 + 600); rng.value = start; rng.setAttribute('aria-valuetext', S.t(start));
    const bar = $('#bar'), W = S.CLOSE - S.OPEN; let at = start; const old = Object.fromEntries($$('span', bar).map(s => [s.dataset.k, s]));
    ks.forEach((k, i) => { const m = S.M[k].min; let s = old[k]; if (!s) { s = el(`<span data-k="${k}"></span>`); s.style.left = (at - 600) / W * 100 + '%'; s.style.width = '0'; bar.append(s); s.offsetWidth; } delete old[k]; const lab = S.M[k].n.replace('髪質改善', '').replace('ヘッド', '').replace('ヘア', ''); s.textContent = m / W * bar.clientWidth > lab.length * 14 + 8 ? lab : ''; s.style.left = (at - 600) / W * 100 + '%'; s.style.width = m / W * 100 + '%'; s.classList.toggle('b2', i % 2 === 1); at += m; });
    Object.values(old).forEach(s => s.remove());
    const over = 600 + t.min > S.CLOSE; $('#t0').textContent = S.t(start); $('#t1').textContent = over ? '19:00' : S.t(start + t.min); $('.tot-e').classList.toggle('over', over);
    $('#tgo').href = 'yoyaku.html?menu=' + ks.join(',') + (t.set ? '&first=1' : '');
  };
  const SHOW = { cut: 'cut', color: 'm-color', treat: 'm-treat', spa: 'spa-p', perm: 's-perm', straight: 's-long', set: 's-arrange' };
  const clear = () => { mb.forEach(b => b.setAttribute('aria-pressed', pick.has(b.dataset.m))); fst.setAttribute('aria-pressed', 'false'); };
  mb.forEach(b => b.addEventListener('click', () => { const k = b.dataset.m; if (pick.has(k)) pick.delete(k); else { const v = S.VS[k], t = S.sum([...pick].filter(x => x !== v).concat(k)); if (t.min > S.CLOSE - S.OPEN) return K.toast('1日では終わらない組み合わせです。2回に分けてご予約ください。'); if (pick.delete(v)) K.toast(S.VSM); pick.add(k); } if (S.FIRST.menus.includes(k) && !pick.has(k)) first = false; if (pick.has(k)) { hold = performance.now() + 1500; stage(SHOW[k]); } clear(); calc(); }));
  fst.addEventListener('click', () => { first = fst.getAttribute('aria-pressed') !== 'true'; S.FIRST.menus.forEach(k => first ? pick.add(k) : pick.delete(k)); clear(); calc(); });
  rng.addEventListener('input', () => { start = +rng.value; calc(); });
  pick.add('cut'); calc();

  /* ── 場所：今日と、これから7日 ── */
  const h = K.hours(S.week, S.closed), n = $('#now');
  n.innerHTML = h.open ? `<b>ただいま営業中</b><span>今日は${h.until}までです</span>` : `<b>${h.in ? (h.in === 1 ? '明日' : K.mdw(h.date)) + ' ' + h.next + 'に開きます' : '今日は' + h.next + 'に開きます'}</b><span>${S.closed(K.now()) ? '今日はお休みです' : h.in ? '今日の営業は終わりました' : 'ただいま準備中です'}</span>`;
  $('#w7').innerHTML = Array.from({ length: 7 }, (_, i) => K.day(i)).map(d => S.closed(d) ? `<li class="off">${K.w(d)}<b>${d.getDate()}</b><i>休み</i></li>` : `<li>${K.w(d)}<b>${d.getDate()}</b><i>10–19</i></li>`).join('');

  K.see('#obi', e => e.classList.add('in'), { th: .6 });

  /* ── はじまり：幕が開いたら、黒から選んだ色へ、上から染まる ── */
  const kept = K.keep('biyou-color'), to = S.COLORS[kept] && kept !== 'black' ? kept : 'beige', seen = root.classList.contains('seen');
  if (K.calm || seen) dye(S.COLORS[kept] ? kept : 'beige', true); else { dye('black', true); K.keep('biyou-color', to); }
  look();
  K.start({ min: 620, max: 2400 }).then(() => { if (!K.calm && !seen) setTimeout(() => { if (color === 'black') dye(to); }, 420); });
})();
