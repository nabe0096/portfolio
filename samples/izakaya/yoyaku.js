/* 席と宴会の予約：人数→料理→日→時刻→席→名前。人数で選べる席と合計が変わる。どこにも送らない */
(function () {
  'use strict';
  const { $, $$, yen, calm } = Kit, Ka = Kakoi, root = document.documentElement, q = new URLSearchParams(location.search), fy = $('#p-yo'), fk = $('#p-ki'), F = n => $(`.f[data-name="${n}"]`, fy);
  const now = Kit.now(), nm = now.getHours() * 60 + now.getMinutes(), n0 = Kit.day(), last = Kit.day(90), hm = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  const st = { n: 2, c: '', h: false, day: null, t: '', s: 'any' }; let ku = Kit.keep('kushi');
  const again = n => { const f = F(n); if (f.classList.contains('bad')) Kit.check(f); };

  /* ── 席：人数で選べる所が変わる。2人のカウンターは、となりの席とふたつ ── */
  const plan = Ka.plan($('#pl'), { radio: true, any: true, pick: s => { st.s = /^\d+$/.test(s) ? +s : s; seat(); } });
  const ok = s => s === 'any' ? st.n < 5 : s === 'koshitsu' ? st.n > 1 && st.n < 5 : s === 'zashiki' ? st.n > 2 && st.n < 25 : st.n < 3;
  const pair = i => i === 11 ? [10, 11] : [i, i + 1];
  const seat = () => {
    if (!ok(st.s)) st.s = st.n > 24 ? 'kashi' : st.n > 4 ? 'zashiki' : 'any'; plan.allow(ok);
    const z = typeof st.s === 'number', two = z && st.n === 2 ? pair(st.s) : [st.s]; plan.set(two); const k = z ? two.map(i => Ka.SEAT[i][0]).join('・') + 'の席' : '';
    F('席').dataset.v = z ? `カウンター ${k}` : st.s === 'any' ? 'おまかせ' : st.s === 'kashi' ? 'お店ごと貸切' : Ka.ROOM[st.s][0];
    $('#plt').textContent = z ? `${k}　${Ka.SEAT[st.s][5]}` : st.s === 'any' ? 'お店で、いちばんよい席をご用意します' : st.s === 'kashi' ? '25人からは、お店ごと貸切になります' : st.n > 4 ? '5人からは、座敷へご案内します' : `${Ka.ROOM[st.s][0]}　${Ka.ROOM[st.s][2]}`;
    slip();
  };

  /* ── 人数 ── */
  const nir = $('#nir'), nin = v => { st.n = Math.max(1, Math.min(40, v)); nir.value = st.n; nir.style.setProperty('--p', (st.n - 1) / 39); nir.setAttribute('aria-valuetext', st.n + '人'); $('#nin').textContent = st.n; F('人数').dataset.v = st.n + '人'; const one = st.n < 2; $$('#ryo input').forEach(i => { if (i.value) i.disabled = one; }); if (one && st.c) { st.c = ''; $('#ryo input').checked = true; } food(); seat(); };
  nir.addEventListener('input', () => nin(+nir.value)); $$('[data-n]', fy).forEach(b => { b.onclick = () => nin(st.n + +b.dataset.n); });

  /* ── 料理：コースは前の日まで・2人から ── */
  const food = () => { $('#nob').hidden = !st.c; if (!st.c) { st.h = false; $('#no').checked = false; } if (st.c && st.day && +st.day === +n0) { st.day = null; delete F('日にち').dataset.v; Kit.toast('コースは、前の日までの予約です'); } F('料理').dataset.v = st.c ? Ka.COURSE[st.c][0] + (st.h ? '・飲み放題' : '') : '料理は当日' + (ku ? `・串 ${ku.h}本（${ku.aji}）` : ''); $('#kb').hidden = !ku || !!st.c; if (cal.innerHTML) { draw(); koku(); } slip(); };
  $$('#ryo input').forEach(i => i.addEventListener('change', () => { st.c = i.value; food(); })); $('#no').addEventListener('change', e => { st.h = e.target.checked; food(); });
  if (ku) { const kb = $('#kb'); kb.innerHTML = `<div class="kb-s">${ku.n.map((c, i) => `<img src="images/k${i + 1}.webp" alt="" width="190" height="760">`.repeat(c)).join('')}</div><p>串 ${ku.h}本（${ku.aji}）<b>${yen(ku.g)}円</b></p><button type="button">はずす</button>`; kb.classList.toggle('tare', ku.aji === 'たれ'); $('button', kb).onclick = () => { ku = null; Kit.keep('kushi', null); food(); }; }

  /* ── 日にち：月曜と貸切の日は選べない。90日先まで ── */
  const cal = $('#cal'), late = nm > 21 * 60, A = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; let k = 0;
  const no = d => d < n0 || d > last || Ka.off(d) || Ka.kashi(d) || (+d === +n0 && (late || !!st.c)), day0 = i => new Date(n0.getFullYear(), n0.getMonth(), n0.getDate() - n0.getDay() + i);
  /* 今週から5週間ずつ。月の変わり目でも、選べる日がならんで見える */
  const draw = () => {
    const ds = Array.from({ length: 35 }, (_, i) => day0(k * 35 + i)), ms = [...new Set(ds.map(d => d.getMonth() + 1))];
    cal.innerHTML = `<div class="cal-h"><button type="button" aria-label="前の5週間" ${k ? '' : 'disabled'}>${A('M15 4l-8 8 8 8')}</button><p>${ms.map(m => m + '月').join('・')}</p><button type="button" aria-label="次の5週間" ${day0((k + 1) * 35) <= last ? '' : 'disabled'}>${A('M9 4l8 8-8 8')}</button></div><table><thead><tr>${[...'日月火水木金土'].map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${[0, 7, 14, 21, 28].map(r => `<tr>${ds.slice(r, r + 7).map(d => { const x = d < n0 ? '' : Ka.off(d) ? '休み' : Ka.kashi(d) ? '貸切' : '', m = d.getMonth() + 1; return `<td class="${ms.indexOf(m) % 2 ? 'm2' : ''}"><button type="button" data-d="${Kit.iso(d)}" ${no(d) ? 'disabled' : ''} class="${x ? 'x' : ''}" aria-pressed="${!!st.day && +st.day === +d}" aria-label="${Kit.mdw(d)}${x ? '　' + x : ''}"><b>${d.getDate() === 1 ? m + '/1' : d.getDate()}</b>${x ? `<i>${x}</i>` : +d === +n0 ? '<i class="kyo">今日</i>' : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
    const b = $$('.cal-h button', cal); b[0].onclick = () => { k--; draw(); }; b[1].onclick = () => { k++; draw(); };
  };
  cal.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const [y, m, d] = b.dataset.d.split('-'); st.day = new Date(y, m - 1, d); F('日にち').dataset.v = Kit.mdw(st.day); draw(); $(`[data-d="${b.dataset.d}"]`, cal).focus({ preventScroll: true }); koku(); slip(); again('日にち'); });

  /* ── 時刻：17:00から30分おき。コースは21:00まで ── */
  const kb2 = $('#koku'), koku = () => { const from = st.day && +st.day === +n0 ? nm + 30 : 0, to = st.c ? 1260 : 1320; let h = ''; for (let t = 1020; t <= 1320; t += 30) { const s = hm(t), no = t < from || t > to; if (no && st.t === s) { st.t = ''; delete F('時刻').dataset.v; } h += `<button type="button" role="radio" data-t="${s}" aria-checked="${st.t === s}" ${no ? 'disabled' : ''}>${s}</button>`; } kb2.innerHTML = h; };
  kb2.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; st.t = b.dataset.t; F('時刻').dataset.v = st.t; $$('button', kb2).forEach(x => x.setAttribute('aria-checked', x === b)); slip(); again('時刻'); });

  /* ── 予約の札：選んだ順に、縦書きで埋まっていく ── */
  const T = s => s.replace(/\d+/g, m => `<span class="tcy">${m}</span>`), money = () => st.c ? (Ka.COURSE[st.c][1] + (st.h ? Ka.NOMI : 0)) : 0;
  const slip = () => {
    const one = money(), g = one ? one * st.n : ku ? ku.g : 0, z = F('席').dataset.v || '', row = (a, v) => `<div class="${v ? 'on' : ''}"><dt>${a}</dt><dd>${v ? T(v) : ''}</dd></div>`, [h, m] = st.t.split(':');
    $('#den').innerHTML = `<img src="images/in.webp" width="560" height="560" alt=""><dl class="tate">${row('人数', st.n + '人')}${row('料理', st.c ? Ka.COURSE[st.c][0] : '当日')}${row('日にち', st.day ? Kit.md(st.day) + ' ' + Kit.w(st.day) + '曜' : '')}${row('時刻', st.t ? `${h}時${+m ? m + '分' : ''}` : '')}${row('席', z.replace('カウンター ', ''))}</dl><p>${g ? `<b>${yen(g)}</b>円<span>${one ? `1人 ${yen(one)}円${st.h ? '・飲み放題つき' : ''}` : `串 ${ku.h}本`}</span>` : '<span>料理の代金は当日です</span>'}</p>`;
    $('#shs').innerHTML = `<span>${st.n}人${st.c ? '・' + Ka.COURSE[st.c][0] : ''}</span>${g ? `<b>${yen(g)}円</b>` : ''}`;
  };

  /* ── 前のページで選んだ物を引きつぐ ── */
  const s0 = q.get('s'); if (Ka.ROOM[s0]) st.s = s0; else if (/^\d+$/.test(s0 || '') && Ka.SEAT[+s0]) st.s = +s0;
  if (Ka.COURSE[q.get('c')]) { st.c = q.get('c'); $(`#ryo input[value="${st.c}"]`).checked = true; if (q.get('h')) { st.h = true; $('#no').checked = true; } }
  draw(); koku(); nin(+q.get('n') || (s0 === 'zashiki' ? 4 : 2));

  Kit.form(fy, { step: s => { root.classList.toggle('owari', s !== 'in'); if (s === 'ck') $('#den2').innerHTML = $('#den').innerHTML; }, extra: () => { const one = money(); return one ? [['合計', `${yen(one * st.n)}円（1人 ${yen(one)}円）`]] : ku ? [['串の合計', yen(ku.g) + '円']] : []; }, done: () => { Object.assign(st, { c: '', h: false, day: null, t: '', s: 'any' }); ['日にち', '時刻'].forEach(n => delete F(n).dataset.v); } });
  Kit.form(fk);
  /* 2つの用件の切りかえ */
  const tabs = $$('.yo-tab [role=tab]'), go = i => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); fy.hidden = i !== 0; fk.hidden = i !== 1; $('#shs').style.visibility = i ? 'hidden' : ''; };
  tabs.forEach((t, i) => { t.addEventListener('click', () => { go(i); history.replaceState(null, '', i ? '#kiku' : location.pathname + location.search); }); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { go(1 - i); tabs[1 - i].focus(); } }); });
  go(location.hash === '#kiku' ? 1 : 0); addEventListener('hashchange', () => { if (location.hash === '#kiku') go(1); });
  /* 下の帯は、終わりの方では引っこめる */
  if ('IntersectionObserver' in window) { const on = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); root.classList.toggle('owari', on.size > 0 || fy.dataset.step !== 'in'); }); $$('#go,.ft,.mihon').forEach(e => io.observe(e)); }
})();
