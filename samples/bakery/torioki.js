/* 取り置き：パンと数 → 受け取り日 → 時刻（焼き上がる前は選べない）→ 名前と電話。どこにも送らない */
(function () {
  'use strict';
  const K = window.Kit, { $, $$, el } = K, H = window.Hine, fa = $('#p-to'), fb = $('#p-in'), F = n => $(`.f[data-name="${n}"]`, fa), mini = $('#mini');
  const N = K.day(), i0 = H.first(), mon = K.day(i0).getMonth() + 1, mid = 'm' + mon, st = { day: null, tm: '' };
  const hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), again = f => f.classList.contains('bad') && K.check(f);
  /* 今月のパンも棚に並べる。前の月のパンがかごに残っていたら出す */
  Object.keys(H.cart.all()).forEach(id => { if (id[0] === 'm' && id !== mid) H.cart.set(id, 0); });
  { const c = H.item(mid), li = $('#mn-m'), s = c.n.replace('焼きとうもろこしのフォカッチャ', 'フォカッチャ').replace('いちじくとくるみのカンパーニュ', 'いちじくのパン').replace('さくらんぼのデニッシュ', 'さくらんぼ').replace('いちごのデニッシュ', 'いちご').replace('ガレット・デ・ロワ', 'ガレット').replace('パン・オ・ショコラ', 'ショコラ').replace('栗のデニッシュ', '栗'); li.dataset.p = mid; li.hidden = false; li.innerHTML = `<span class="mn-i"><img src="${c.img.replace('.webp', '-t.webp')}" alt=""></span><span class="mn-r"><b>${s}</b><i>${K.yen(c.y)}円</i><span class="mn-n"><button type="button" data-n="-1" aria-label="${c.n}を1つへらす">−</button><output aria-label="${c.n}の数">0</output><button type="button" data-n="1" aria-label="${c.n}を1つふやす">＋</button></span></span>`; }
  const list = () => $$('.mn', mini).map(l => l.dataset.p).filter(id => H.cart.get(id)).map(id => ({ ...H.item(id), k: H.cart.get(id) }));
  const ready = () => list().reduce((a, c) => Math.max(a, c.m), 0);
  mini.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const id = b.closest('.mn').dataset.p; H.cart.set(id, H.cart.get(id) + +b.dataset.n); if (+b.dataset.n > 0 && !K.calm) { const i = $('.mn-i img', b.closest('.mn')); i.classList.remove('pop'); i.offsetWidth; i.classList.add('pop'); } });
  /* 受け取り日：4週目の土曜まで。休みと、もう間に合わない今日は選べない。今月のパンは、その月のあいだだけ */
  const box = $('#hi'), can = d => { const i = Math.round((d - N) / 864e5); if (H.isOff(d) || i < i0) return false; if (i === 0 && slot(0) > H.LAST + 30) return false; return !(H.cart.get(mid) && d.getMonth() + 1 !== mon); };
  const slot = i => { const r = Math.max(ready(), H.OPEN), n = i === 0 ? Math.ceil((H.nowM() + 20) / 30) * 30 : 0; return Math.max(r, n); };
  const days = () => { let h = [...'日月火水木金土'].map(w => `<span aria-hidden="true">${w}</span>`).join('') + '<i></i>'.repeat(N.getDay()); for (let i = 0; i < 28 - N.getDay(); i++) { const d = K.day(i), off = H.isOff(d), no = !can(d), t = off ? '休み' : i === 0 ? 'きょう' : i === 1 ? 'あした' : d.getDate() === 1 ? (d.getMonth() + 1) + '月' : ''; h += `<button type="button" data-d="${i}" ${no ? 'disabled' : ''} aria-pressed="${st.day === i}" aria-label="${K.mdw(d)}${off ? ' 休み' : ''}" ${t ? `data-s="${t}"` : ''}>${d.getDate()}</button>`; } box.innerHTML = h; };
  box.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; st.day = +b.dataset.d; sync(); if (K.keys) $(`[data-d="${st.day}"]`, box).focus({ preventScroll: true }); again(F('受け取り日')); });
  /* 時刻：かごの中でいちばん遅い焼き上がりから */
  const tb = $('#jikan'), times = () => { const min = slot(st.day), hot = new Set(list().map(c => c.m)); let h = ''; for (let m = H.OPEN; m <= H.LAST + 30; m += 30) h += `<button type="button" data-t="${hm(m)}" ${m < min ? 'disabled' : ''} aria-pressed="${st.tm === hm(m)}">${hm(m)}${hot.has(m) && m >= min ? '<small>焼きたて</small>' : ''}</button>`; tb.innerHTML = h; const late = list().sort((a, b) => b.m - a.m)[0]; $('#jn').textContent = late && late.m > H.OPEN && late.m >= min ? `${late.n}が${late.t}に焼き上がるので、${late.t}からお渡しできます。` : st.day === 0 && min > H.OPEN ? `きょうは、${hm(min)}からお渡しできます。` : ''; };
  tb.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; st.tm = b.dataset.t; sync(); if (K.keys) $(`[data-t="${st.tm}"]`, tb).focus({ preventScroll: true }); again(F('時刻')); });
  /* まとめ（紙袋の下） */
  const sum = () => { const l = list(), y = l.reduce((a, c) => a + c.y * c.k, 0), d = st.day === null ? '' : K.mdw(K.day(st.day)); $('#sum').innerHTML = (l.length ? `<ul>${l.map(c => `<li><span>${c.n} ${c.k}個</span><span>${K.yen(c.y * c.k)}円</span></li>`).join('')}</ul><p class="kei"><span>合計</span><span>${K.yen(y)}円</span></p>` : '<p class="no">まだ何も入っていません</p>') + (d ? `<p><span>受け取り</span><span>${d} ${st.tm}</span></p>` : ''); };
  const put = (f, v) => { if (v) f.dataset.v = v; else delete f.dataset.v; };
  const sync = () => {
    if (st.day !== null && !can(K.day(st.day))) st.day = null; if (st.tm && K.mins(st.tm) < slot(st.day)) st.tm = '';
    $$('.mn', mini).forEach(l => { const n = H.cart.get(l.dataset.p); l.classList.toggle('on', !!n); $('output', l).textContent = n; $('[data-n="-1"]', l).disabled = !n; });
    const at = $('#atsu'), had = !at.hidden; at.hidden = !H.cart.get('shoku'); if (had && at.hidden) $$('input', at).forEach(i => { i.checked = false; });
    const l = list(); F('パン').dataset.v = l.map(c => `${c.n} ${c.k}個`).join('\n'); put(F('受け取り日'), st.day === null ? '' : K.mdw(K.day(st.day))); put(F('時刻'), st.tm); if (l.length) again(F('パン')); days(); times(); sum();
  };
  F('受け取り日').dataset.v = ''; F('時刻').dataset.v = ''; document.addEventListener('cart', sync); sync();
  K.form(fa, { valid: bad => { const p = F('パン'); if (bad[0] !== p) return true; p.scrollIntoView({ block: 'start', behavior: K.calm ? 'auto' : 'smooth' }); $('[data-n="1"]', mini).focus({ preventScroll: true }); return false; }, extra: () => [['お支払い', K.yen(list().reduce((a, c) => a + c.y * c.k, 0)) + '円\n受け取りのとき']], step: s => { if (s === 'ok') H.flap($('#ban2'), String(20 + N.getDate()), { via: ['08', '17', '31'], wait: 250 }); }, done: () => { H.cart.clear(); st.day = null; st.tm = ''; sync(); } });
  K.form(fb);
  /* 2つの用件の切りかえ */
  const tabs = $$('[role=tab]'), go = i => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); fa.hidden = i !== 0; fb.hidden = i !== 1; }, at = () => location.hash === '#toi' ? 1 : 0;
  tabs.forEach((t, i) => { t.addEventListener('click', () => { go(i); history.replaceState(null, '', i ? '#toi' : location.pathname + location.search); }); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { go(1 - i); tabs[1 - i].focus(); } }); });
  go(at()); addEventListener('hashchange', () => { if (/^#(toi)?$/.test(location.hash) || !location.hash) go(at()); else { go(0); const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); } });
  K.start();
})();
