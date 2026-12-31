/* 問い合わせ：用件のボタンで聞く欄を替える → 確かめる → 受付番号の券。どこにも送らない */
(function () {
  'use strict';
  const K = window.Kit, { $, $$, calm } = K, form = $('#cf'), F = n => $(`.f[data-name="${n}"]`, form), NOW = K.now();
  const DAY = [['11:00', '15:00'], ['18:00', '21:00']], H = K.hours([DAY, DAY, DAY, [], DAY, DAY, DAY]);
  $('#lamp').innerHTML = `<span class="dot${H.open ? ' on' : ''}"></span>${H.open ? '営業中' : H.in === 0 ? '準備中' : NOW.getDay() === 3 ? 'お休み' : '本日終了'}`; $('#lamp').classList.toggle('on', H.open);

  /* 取材は、これから来る水曜（お休みの日）だけ選べる */
  const W = []; for (let i = 3; W.length < 4; i++) { const d = K.day(i); if (d.getDay() === 3) W.push(d); }
  $('#wed').innerHTML = W.map(d => `<label><input type="checkbox" name="wed"><span>${K.mdw(d)}</span></label>`).join('');

  /* 働ける日：曜日×昼夜。選ぶと1か月の目安が出る（時給1,200円・昼5時間・夜4時間） */
  const wg = $('#wg'), wy = $('#wgy'), wf = F('働ける日');
  wg.innerHTML = [...'月火木金土日'].map(d => `<div class="wd"><b aria-hidden="true">${d}</b>${['昼', '夜'].map((t, i) => `<label><input type="checkbox" data-w="${d}${t}" data-h="${i ? 4 : 5}" aria-label="${d}曜の${t}"><span>${t}</span></label>`).join('')}</div>`).join('');
  const work = () => { const on = $$('input:checked', wg), h = on.reduce((a, c) => a + +c.dataset.h, 0); wf.dataset.v = on.map(c => c.dataset.w).join('・'); wy.innerHTML = h ? `<span>週${on.length}回</span>　1か月で 約<b>${K.yen(Math.round(1200 * h * 52 / 12 / 1000) * 1000)}</b>円` : '昼は5時間、夜は4時間です'; if (wf.classList.contains('bad')) K.check(wf); };
  wg.addEventListener('change', work);
  const pre = K.keep('ramen-work'); if (pre) [...'月火木金'].slice(0, pre.d).forEach(d => ['昼', '夜'].forEach((t, i) => { if (pre.h === 9 || pre.h === (i ? 4 : 5)) $(`[data-w="${d}${t}"]`, wg).checked = true; })); work();

  /* 用件 */
  const NAME = { shop: 'お店のこと', press: '取材・撮影', work: 'アルバイトの応募' }, bs = $$('[data-yo]', form), pp = $('#pp'), yf = F('用件'); let yo = '';
  const pick = (k, move) => {
    if (k === yo) return; yo = k; bs.forEach(b => { const on = b.dataset.yo === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); yf.dataset.v = NAME[k]; $('#pph').textContent = NAME[k];
    $$('[data-for]', form).forEach(f => { f.hidden = !f.dataset.for.split(' ').includes(k); f.classList.remove('bad'); });
    if (!calm) { pp.classList.remove('out'); pp.offsetWidth; pp.classList.add('out'); } if (move) history.replaceState(null, '', '?yo=' + k);
  };
  bs.forEach((b, i) => { b.addEventListener('click', () => pick(b.dataset.yo, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); pick(n.dataset.yo, true); }); });
  const q = new URLSearchParams(location.search).get('yo'); pick(NAME[q] ? q : 'shop');

  const two = n => String(n).padStart(2, '0');
  K.form(form, { step: s => { const p = $(s === 'in' ? '#pp' : s === 'ck' ? '.fm-ck .pp' : '.fm-ok .pp', form); if (calm || !p) return; p.classList.remove('out'); p.offsetWidth; p.classList.add('out'); }, done: () => {
    const n = (K.keep('ramen-uke') || NOW.getMinutes() % 20) + 1; K.keep('ramen-uke', n); $('#no').textContent = two(NOW.getMonth() + 1) + two(NOW.getDate()) + '-' + two(n); $('#okw').innerHTML = `<span class="k-nb">${NAME[yo]}</span><span class="k-nb">${K.mdw(NOW)} ${NOW.getHours()}:${two(NOW.getMinutes())}</span>`;
    setTimeout(() => { delete wf.dataset.v; work(); }, 0);
  } });
  K.start();
})();
