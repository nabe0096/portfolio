/* さくら台イーグルス：申し込みのページ。どこにも送らない */
(() => {
  'use strict';
  const K = window.Kit, T = window.Team, { $, $$, el } = K, q = new URLSearchParams(location.search), keep = location.search.includes('now=') ? '&now=' + q.get('now') : '';
  const NAMES = { taiken: '体験の申し込み', toi: '問い合わせ', shiai: '練習試合の申し込み' }, KEY = Object.keys(NAMES), tabs = $$('[role=tab]');

  /* 用件の切りかえ */
  const go = (k, push) => { KEY.forEach((n, i) => { const on = n === k; $('#p-' + n).hidden = !on; tabs[i].setAttribute('aria-selected', on); tabs[i].tabIndex = on ? 0 : -1; $('.lp', tabs[i]).classList.toggle('on', on); }); $('#ttl').textContent = NAMES[k]; document.body.dataset.step = $('#p-' + k).dataset.step || 'in'; if (push) history.replaceState(null, '', k === 'taiken' ? 'taiken.html' + (keep ? '?' + keep.slice(1) : '') : '?p=' + k + keep); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => go(KEY[i], true)); t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 2 : 0; if (d) { const j = (i + d) % 3; go(KEY[j], true); tabs[j].focus(); } }); });
  go(KEY.includes(q.get('p')) ? q.get('p') : 'taiken');

  /* 来る日：これからの土日の練習だけ。予定の表から来たときは、その日が選ばれている */
  const days = T.trials(6), want = q.get('d'), wi = days.findIndex(x => K.iso(x.d) === want); if (want && wi < 0) { const x = T.trials(24).find(y => K.iso(y.d) === want); if (x) { days.pop(); days.push(x); } }
  $('#hi').append(...days.map(({ d, t, w }) => el(`<label><input type="radio" name="d" value="${K.iso(d)}" data-v="${K.mdw(d)} ${t}"${K.iso(d) === want ? ' checked' : ''}><span><b>${d.getMonth() + 1}/${d.getDate()}<small>（${K.w(d)}）</small></b>${w}</span></label>`)));

  /* 当日の券：選んだことが、その場で入っていく */
  const fm = $('#p-taiken'), val = n => K.value($(`.f[data-name="${n}"]`, fm)); let last = '';
  const ticket = () => {
    const c = $('[name=d]:checked', fm), x = c && days.find(y => K.iso(y.d) === c.value), g = val('学年'), b = val('借りたい物'), row = (a, v) => v ? `<div><dt>${a}</dt><dd>${v}</dd></div>` : '';
    return `<div class="ken-a"><p class="ken-h"><b>体験の券</b><span>Eagles</span></p>${x ? `<p class="ken-d">${x.d.getMonth() + 1}/${x.d.getDate()}<small>（${K.w(x.d)}）</small></p><p class="ken-t">${x.t} <small>${x.w}</small></p>` : '<p class="ken-d no raw"><span class="nb">来る日を</span><wbr><span class="nb">選んでください</span></p>'}<dl>${row('集合', '見本小学校のグラウンド<br>8:50まで')}${row('学年', g)}${row('借りる物', b)}${row('持ち物', '運動靴・帽子・水筒'.replace(b.includes('帽子') ? '・帽子' : '\0', ''))}</dl></div><p class="ken-b"><span>何回でも<br>無料</span><b>体験</b></p>`;
  };
  const draw = () => { const h = ticket(); if (h !== last) { last = h; $('#ken').innerHTML = h; } }; fm.addEventListener('change', draw); draw();
  const step = s => { document.body.dataset.step = s; queueMicrotask(() => scrollTo({ top: 0, behavior: 'instant' })); };
  const F = K.form(fm, { step: s => { step(s); if (s === 'in') draw(); }, done: () => { $('#ken2').innerHTML = last; } });

  /* 問い合わせ：返事の方法で、入れる欄が替わる */
  const how = $('#how'), sw = () => { const m = $('input:checked', how).value; $('#h-tel').hidden = m !== 'tel'; $('#h-mail').hidden = m !== 'mail'; }; how.addEventListener('change', sw); sw(); K.form($('#p-toi'), { step });

  /* 練習試合：まだ相手の決まっていない日曜（4週より先）。予定の表から来たときは、その日が選ばれている */
  const sun = []; for (let i = 28; i < 130; i++) { const d = K.day(i); if (T.plan(d).open && (sun.length < 6 || K.iso(d) === want)) { if (sun.length > 5) sun.pop(); sun.push(d); } }
  $('#nichi').append(...sun.map(d => el(`<label><input type="checkbox" data-v="${K.mdw(d)}"${K.iso(d) === want ? ' checked' : ''}><span><b>${d.getMonth() + 1}/${d.getDate()}<small>（日）</small></b></span></label>`)));
  K.form($('#p-shiai'), { step });
  $('.mihon a[href$="#ken"]').addEventListener('click', () => { if (!fm.hidden && fm.dataset.step !== 'in') F.go('in'); });
  K.start();
})();
