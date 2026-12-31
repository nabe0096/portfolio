/* 席の予約：席（間取り）→日→時刻→人数。どこにも送らない */
(function () {
  'use strict';
  const { $, $$ } = Kit, q = new URLSearchParams(location.search), fy = $('#p-yo'), fk = $('#p-ki'), F = n => $(`.f[data-name="${n}"]`, fy);
  const st = { seki: '', day: null, tm: '', nin: 2 };
  const err = f => f.classList.contains('bad') && Kit.check(f);
  /* 席 */
  const plan = Lum.plan($('#plan2'), { role: 'radio', pick: k => { st.seki = k; F('席').dataset.v = Lum.ZONE[k].n; sum(); err(F('席')); if (st.day) Lum.time(mins(st.tm) || 720); } });
  if (Lum.ZONE[q.get('seki')]) { st.seki = q.get('seki'); plan.set(st.seki); F('席').dataset.v = Lum.ZONE[st.seki].n; }
  const mins = t => t ? Kit.mins(t) : 0;
  /* 日にち：今日から2か月先まで。お休みと、もう間に合わない今日は選べない */
  const now = Kit.now(), n0 = Kit.day(), last = Kit.day(60); let k = new Date(n0.getFullYear(), n0.getMonth() + 1, 0).getDate() - n0.getDate() < 4 ? 1 : 0;   // 月末は、来月から見せる
  const today0 = now.getHours() * 60 + now.getMinutes() > 960; const box = $('#cal2'), A = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const draw = () => { const d0 = new Date(n0.getFullYear(), n0.getMonth() + k, 1); box.innerHTML = `<div class="cal-h"><button type="button" aria-label="前の月" ${k ? '' : 'disabled'}>${A('M15 4l-8 8 8 8')}</button><span>${d0.getFullYear()}年${d0.getMonth() + 1}月</span><button type="button" aria-label="次の月" ${k < 2 ? '' : 'disabled'}>${A('M9 4l8 8-8 8')}</button></div><table><thead><tr>${[...'日月火水木金土'].map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${Kit.month(d0.getFullYear(), d0.getMonth()).map(w => `<tr>${w.map(d => { if (!d) return '<td></td>'; const off = Lum.isOff(d), no = d < n0 || d > last || off || (+d === +n0 && today0); return `<td><button type="button" data-d="${Kit.iso(d)}" ${no ? 'disabled' : ''} aria-pressed="${st.day && +st.day === +d}" aria-label="${Kit.mdw(d)}${off ? ' 休み' : ''}">${d.getDate()}${off ? '<small>休み</small>' : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
    const b = $$('.cal-h button', box); b[0].onclick = () => { k--; draw(); }; b[1].onclick = () => { k++; draw(); }; };
  box.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const [y, m, d] = b.dataset.d.split('-'); st.day = new Date(y, m - 1, d); F('日にち').dataset.v = Kit.mdw(st.day); draw(); $(`[data-d="${b.dataset.d}"]`, box).focus({ preventScroll: true }); times(); sum(); err(F('日にち')); });
  /* 時刻：30分おき。選ぶと、ページの光もその時刻になる */
  const tb = $('#tm2'), times = () => { const m = st.day && +st.day === +n0 ? now.getHours() * 60 + now.getMinutes() + 30 : 0; let h = ''; for (let t = 480; t <= 1020; t += 30) { const s = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); if (t < m && st.tm === s) { st.tm = ''; delete F('時刻').dataset.v; } h += `<button type="button" data-t="${s}" aria-pressed="${st.tm === s}" ${t < m ? 'disabled' : ''}>${s}</button>`; } tb.innerHTML = h; };
  tb.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; st.tm = b.dataset.t; F('時刻').dataset.v = st.tm; $$('button', tb).forEach(x => x.setAttribute('aria-pressed', x === b)); Lum.time(mins(st.tm)); sum(); err(F('時刻')); });
  /* 人数 */
  F('人数').dataset.v = '2人'; $$('[data-n]', fy).forEach(b => b.addEventListener('click', () => { st.nin = Math.max(1, Math.min(8, st.nin + +b.dataset.n)); $('#nin').textContent = st.nin + '人'; F('人数').dataset.v = st.nin + '人'; sum(); }));
  /* 右のまとめ */
  const sum = () => { const z = Lum.ZONE[st.seki], row = (a, v, no) => `<div><dt>${a}</dt><dd${v ? '' : ' class="no"'}>${v || no}</dd></div>`; $('#sum').innerHTML = `<img src="images/${z ? z.img : 'seat-maru'}.webp" width="1200" height="900" alt=""><dl>${row('席', z && z.n, 'まだ選んでいません')}${row('日にち', st.day && Kit.mdw(st.day), 'まだ選んでいません')}${row('時刻', st.tm, 'まだ選んでいません')}${row('人数', st.nin + '人')}</dl>`; };
  draw(); times(); sum(); Kit.form(fy, { done: () => { st.seki = st.tm = ''; st.day = null; ['席', '日にち', '時刻'].forEach(n => delete F(n).dataset.v); } }); Kit.form(fk);
  /* 2つの用件の切りかえ */
  const tabs = $$('[role=tab]'), go = i => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); fy.hidden = i !== 0; fk.hidden = i !== 1; };
  tabs.forEach((t, i) => { t.addEventListener('click', () => { go(i); history.replaceState(null, '', i ? '#kiku' : location.pathname + location.search); }); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { go(1 - i); tabs[1 - i].focus(); } }); });
  go(location.hash === '#kiku' ? 1 : 0); addEventListener('hashchange', () => go(location.hash === '#kiku' ? 1 : 0));
})();
