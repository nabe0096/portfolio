/* yoyaku.js — 予約。メニュー→美容師→日→時刻→お名前。どこにも送らない（見本） */
(() => {
  'use strict';
  const K = window.Kit, S = window.Salon, { $, $$, el } = K, root = document.documentElement, q = new URLSearchParams(location.search), yen = K.yen;
  const pick = new Set(), ORD = S.MENU.map(m => m.k), kept = K.keep('biyou-color');
  let color = null, first = false, style = null, who = 'any', day = null, time = null;

  /* ── 前のページで選んだ物を引きつぐ ── */
  if (S.STYLES[q.get('style')]) { style = q.get('style'); S.STYLES[style].menu.forEach(k => pick.add(k)); who = S.STYLES[style].who; }
  if (S.COLORS[q.get('color')]) { color = q.get('color'); pick.add('color'); }
  (q.get('menu') || '').split(',').forEach(k => { if (S.M[k]) pick.add(k); }); if (!pick.size) pick.add('cut');
  if (q.get('first')) { first = true; S.FIRST.menus.forEach(k => pick.add(k)); }
  if (S.WHO[q.get('who')]) who = q.get('who');
  S.paint(color || (S.COLORS[kept] ? kept : 'beige'));

  /* ── 左の写真 ── */
  const SHOW = { cut: 'cut', color: 'm-color', treat: 'm-treat', spa: 'spa-p', perm: 's-perm', straight: 's-long', set: 's-arrange', any: 'salon' }, POS = { cut: '50% 74%', salon: '50% 70%', 'm-color': '50% 50%', 'm-treat': '50% 30%', 'spa-p': '50% 86%' }, stp = $('#stp'), NOM = ['m-color', 'm-treat', 'salon', 'spa-p'];
  let shown = 'cut';
  const stage = k => {
    if (!k || k === shown) return; shown = k; $('#ubi').src = `images/${k}${NOM.includes(k) ? '' : '-m'}.webp`; if (!matchMedia('(min-width:1000px)').matches) return;
    let im = $(`img[data-k="${k}"]`, stp); if (!im) { im = el(`<img data-k="${k}" src="images/${k}.webp" alt="" decoding="async">`); im.style.objectPosition = POS[k] || '50% 12%'; stp.append(im); }
    const show = () => { if (shown === k) $$('img', stp).forEach(x => x.classList.toggle('on', x === im)); }; im.complete ? requestAnimationFrame(show) : im.decode().then(show, show);
  };

  /* ── 計算と、まとめ ── */
  const keys = () => ORD.filter(k => pick.has(k)), total = () => S.sum(keys(), { color, first }), dd = () => day && new Date(day + 'T00:00'), err = (id, s) => { $(id).textContent = s; };
  const names = () => first && total().set ? ['初めての方のセット', ...keys().filter(k => !S.FIRST.menus.includes(k)).map(k => S.M[k].n)] : keys().map(k => S.M[k].n);
  const span = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + '時間' : '') + (r ? r + '分' : ''); };
  const wname = () => who === 'any' ? 'おまかせ' : S.WHO[who].n;
  const when = () => day && time !== null ? K.mdw(dd()) + ' ' + S.t(time) : '';
  const sum = () => {
    const t = total(), n = names(), txt = n.join('・') || 'まだ選んでいません', c = pick.has('color') && color ? S.COLORS[color].n : '';
    $('#s-m').textContent = txt + (c ? '（' + c + '）' : ''); $('#s-m').style.fontSize = (txt + c).length > 26 ? '17px' : ''; $('#s-w').textContent = wname();
    $('#s-d').innerHTML = !day ? 'これから選びます' : time === null ? K.mdw(dd()) : `${K.mdw(dd())} <b>${S.t(time)}</b>`;
    $('#s-y').innerHTML = `<b>${yen(t.yen)}</b>円${t.from ? '〜' : ''}<small>${span(t.min) || '0分'}</small>`;
    $('#ubd').textContent = when() || (day ? '時刻はこれから' : '日時はこれから'); $('#ubm').textContent = txt; $('#uby').textContent = yen(t.yen); $('#ubt').textContent = span(t.min) || '0分';
    const done = [pick.size > 0, true, !!day, time !== null, false]; $$('#steps a[href^="#"]').forEach((a, i) => a.classList.toggle('done', done[i]));
  };

  /* ── 1 メニュー ── */
  const mb = $$('#mn button'), fst = $('#fst'), tb = $$('#ir .ts button');
  const menuDraw = () => {
    const t = total(); if (!t.set) first = first && S.FIRST.menus.every(k => pick.has(k)); mb.forEach(b => b.setAttribute('aria-pressed', pick.has(b.dataset.m))); fst.setAttribute('aria-pressed', first);
    $('#ir').hidden = !pick.has('color'); tb.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === color));
    const c = color && S.COLORS[color]; $('#irn').textContent = !c ? '店で相談して決める' : c.n + (c.br ? `（ブリーチ${c.br}回・＋${yen(c.br * S.BLEACH.yen)}円）` : '（ブリーチなし）');
  };
  const dye = c => { color = c; if (c) { S.paint(c); K.keep('biyou-color', c); stage('c-' + c); } };
  const changed = () => { if (pick.size) err('#e1', ''); menuDraw(); dayDraw(); timeDraw(); sum(); };
  const fits = ks => S.sum(ks, { color: ks.includes('color') ? color : null }).min <= S.CLOSE - S.OPEN, TOO = '1日では終わらない組み合わせです。2回に分けてご予約ください。';
  mb.forEach(b => b.addEventListener('click', () => { const k = b.dataset.m; if (pick.has(k)) pick.delete(k); else { const v = S.VS[k]; if (!fits([...pick].filter(x => x !== v).concat(k))) return K.toast(TOO); if (pick.delete(v)) K.toast(S.VSM); pick.add(k); stage(k === 'color' && color ? 'c-' + color : SHOW[k]); } if (!pick.has('color')) color = color && null; changed(); }));
  fst.addEventListener('click', () => { const on = !first; if (on && !fits([...new Set([...pick, ...S.FIRST.menus])])) return K.toast(TOO); first = on; S.FIRST.menus.forEach(k => on ? pick.add(k) : pick.delete(k)); if (!pick.has('color')) color = null; if (on) stage(color ? 'c-' + color : 'm-color'); changed(); });
  tb.forEach(b => b.addEventListener('click', () => { const c = b.dataset.c === color ? null : b.dataset.c, old = color; color = c; if (c && total().min > S.CLOSE - S.OPEN) { color = old; return K.toast(TOO); } dye(c); if (!K.calm && c) { b.classList.remove('go'); b.offsetWidth; b.classList.add('go'); } changed(); }));
  if (style) { const s = S.STYLES[style], a = $('#as'); a.hidden = false; a.innerHTML = `<img src="images/s-${style}-m.webp" alt="${s.alt}" width="64" height="80"><span>${s.n}<small>このスタイルで予約します</small></span>`; }

  /* ── 2 美容師 ── */
  const wb = $$('#wh button'), whoDraw = () => wb.forEach(b => b.setAttribute('aria-pressed', b.dataset.w === who));
  wb.forEach(b => b.addEventListener('click', () => { who = b.dataset.w; stage(who === 'any' ? 'salon' : 'st-' + who); whoDraw(); if (day && !open(dd())) { const n = S.next(who, total().min); day = n ? K.iso(n.d) : null; time = null; } changed(); }));

  /* ── 3 日：今週から5週ぶん。休みは選べない・いっぱいは× ── */
  const open = d => S.dayOK(who, d) && S.slots(who, d, total().min || 30).some(s => s.ok);
  const cal = $('#cal'), dayDraw = () => {
    const t0 = K.day(), st = K.day(-t0.getDay()); let h = '<table><thead><tr>' + [...'日月火水木金土'].map(w => `<th scope="col">${w}</th>`).join('') + '</tr></thead><tbody>', begun = false;
    for (let w = 0; w < 5; w++) { h += '<tr>'; for (let i = 0; i < 7; i++) { const d = K.day(w * 7 + i, st); if (d < t0) { h += '<td></td>'; continue; } const m = !begun || d.getDate() === 1 ? `<small>${d.getMonth() + 1}月</small>` : '', b = `${m}<b>${d.getDate()}</b>`; begun = true; const iso = K.iso(d);
      h += open(d) ? `<td><button type="button" data-d="${iso}" aria-pressed="${iso === day}" aria-label="${K.mdw(d)}">${b}</button></td>` : `<td><span class="no">${b}<small>${S.dayOK(who, d) ? '×' : '休'}</small></span></td>`; } h += '</tr>'; }
    const foc = document.activeElement && document.activeElement.dataset.d; cal.innerHTML = h + '</tbody></table>'; if (foc) { const b = $(`[data-d="${foc}"]`, cal); if (b) b.focus({ preventScroll: true }); }
    if (day && !open(dd())) { day = null; time = null; }
  };
  cal.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; day = b.dataset.d; time = null; err('#e3', ''); dayDraw(); timeDraw(); sum(); });

  /* ── 4 時刻：かかる時間を考えて、閉店をこえる時刻は選べない ── */
  const tm = $('#tm'), timeDraw = () => {
    if (!day) { tm.innerHTML = '<p class="tm-n">先に日を選んでください</p>'; time = null; return; }
    const len = total().min || 30, ss = S.slots(who, dd(), len), W = S.CLOSE - S.OPEN, pc = m => (m - S.OPEN) / W * 100; if (time !== null && !ss.find(s => s.m === time && s.ok)) time = null;
    const ws = who === 'any' ? Object.keys(S.WHO).filter(w => S.works(w, dd())) : [who]; let bz = ''; for (let m = S.OPEN; m < S.CLOSE; m += 30) if (ws.every(w => S.booked(w, dd()).some(([a, b]) => m >= a && m < b))) bz += `<span class="bz" style="left:${pc(m)}%;width:${30 / W * 100}%"></span>`;
    const last = ss.filter(s => s.why !== 'over').pop();
    tm.innerHTML = `<div class="bar" aria-hidden="true"><div class="bar-b">${bz}${time === null ? '' : `<span style="left:${pc(time)}%;width:${len / W * 100}%">${len / W * tm.clientWidth > 84 ? span(len) : ''}</span>`}</div><p class="bar-k"><span>10</span><span>13</span><span>16</span><span>19時</span></p></div>
      <p class="tm-e" aria-live="polite">${time === null ? `${span(len)}かかるので<b>${S.t(last ? last.m : S.OPEN)}</b>までに始めます` : `<b>${S.t(time)}</b>に始めると<b>${S.t(time + len)}</b>ごろ終わります`}</p>
      <div class="tm-g">${ss.filter(s => s.why !== 'over').map(s => s.ok ? `<button type="button" data-m="${s.m}" aria-pressed="${s.m === time}">${S.t(s.m)}</button>` : `<span>${S.t(s.m)}</span>`).join('')}</div>`;
  };
  tm.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; time = +b.dataset.m; err('#e4', ''); timeDraw(); sum(); const n = $(`[data-m="${time}"]`, tm); if (n) n.focus({ preventScroll: true }); });

  /* ── 5 確かめる → 終わり ── */
  const rows = () => { const t = total(), c = pick.has('color') ? (color ? S.COLORS[color].n : '店で相談') : ''; return [['日と時刻', when() + '〜' + S.t(time + t.min) + 'ごろ'], ['メニュー', names().join('・')], ['髪の色', c], ['スタイル', style ? S.STYLES[style].n : ''], ['美容師', wname()], ['合計', yen(t.yen) + '円' + (t.from ? '〜' : '') + '（' + span(t.min) + '）']]; };
  const fy = $('#yoyaku'), fh = $('#hoka');
  K.form(fy, {
    valid: () => { err('#e1', pick.size ? '' : 'メニューを1つ選んでください'); err('#e3', day ? '' : '日を選んでください'); err('#e4', !day || time !== null ? '' : '時刻を選んでください'); const b = [[!pick.size, '#s1'], [!day, '#s3'], [time === null, '#s4']].find(x => x[0]); if (b) $(b[1]).scrollIntoView({ behavior: K.calm ? 'auto' : 'smooth', block: 'start' }); return !b; },
    extra: rows,
    step: s => { root.classList.toggle('kaku', s !== 'in'); if (s !== 'ck') return; const dl = $('.ck', fy), n = $$('dt', dl), i = n.findIndex(x => x.textContent === '日と時刻'), head = [...dl.children].slice(0, i * 2); dl.append(...head); },
    done: () => { const t = total(); $('#okd').innerHTML = `${K.mdw(dd())} <b>${S.t(time)}</b><small class="jp">${names().join('・')}　${who === 'any' ? '美容師はおまかせ' : wname()}</small>`; }
  });
  const chips = $$('.ch button', fh); chips.forEach(b => b.addEventListener('click', () => { chips.forEach(x => x.setAttribute('aria-pressed', x === b)); const f = b.closest('.f'); f.dataset.v = b.textContent; if (f.classList.contains('bad')) K.check(f); }));
  K.form(fh, { done: () => { chips.forEach(x => x.setAttribute('aria-pressed', 'false')); delete chips[0].closest('.f').dataset.v; } });
  if (q.get('yoken') === 'kengaku') chips[0].click();

  /* ── 用件の切り替え ── */
  const tab = t => { const h = t === 'hoka'; fy.hidden = h; fh.hidden = !h; root.classList.toggle('t-hoka', h); $('.yo-h').textContent = h ? '問い合わせる' : '予約する'; $$('#tb button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); if (h) stage(q.get('yoken') === 'kengaku' ? 'recruit' : 'salon'); };
  $$('#tb button').forEach(b => b.addEventListener('click', () => tab(b.dataset.t)));
  const byHash = () => { if (location.hash === '#hoka') { tab('hoka'); scrollTo(0, 0); } else if (/^#s\d$/.test(location.hash)) tab('yoyaku'); }; addEventListener('hashchange', byHash);
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#s"]'); if (a && fy.hidden) tab('yoyaku'); if (a && fy.dataset.step !== 'in') { const b = $('[data-back]', fy); b.click(); } }, true);

  /* ── 割れ目の案内：今いる所 ── */
  const nav = $$('#steps a[href^="#"]'), sec = nav.map(a => $(a.getAttribute('href'))), mark = $('#nvm'); let tick = 0, ci = -1;
  const look = () => { tick = 0; const y = innerHeight * .45; let k = 0; sec.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) k = i; }); if (scrollY + innerHeight > $('.rd').offsetHeight - 40) k = Math.max(k, sec.length - 1); if (k === ci) return; ci = k; nav.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); }); const a = nav[k], h = Math.min(a.offsetHeight, 96); mark.style.height = h + 'px'; mark.style.transform = `translateY(${a.offsetTop + (a.offsetHeight - h) / 2}px)`; };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(look); }, { passive: true }); addEventListener('resize', () => { ci = -1; look(); });

  /* ── はじまり：いちばん近い空いている日を選んでおく ── */
  const want = q.get('day'), n = S.next(who, total().min); day = want && !isNaN(new Date(want + 'T00:00')) && new Date(want + 'T00:00') >= K.day() && open(new Date(want + 'T00:00')) ? want : n ? K.iso(n.d) : null;
  whoDraw(); menuDraw(); dayDraw(); timeDraw(); sum();
  stage(style ? 's-' + style : color ? 'c-' + color : q.get('who') ? 'st-' + who : keys()[0] === 'cut' ? 'cut' : SHOW[keys()[0]]); byHash(); look();
  K.start();
})();
