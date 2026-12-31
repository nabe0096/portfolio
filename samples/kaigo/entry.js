/* 応募・見学・質問：1問ずつ聞いて、答えは上に積む。「なおす」でその問いだけ開き直す。どこにも送らない・控えない */
(function () {
  'use strict';
  const { $, $$, el, calm } = Kit, D = document, talk = $('#talk'), now = Kit.now(), mon = n => new Date(now.getFullYear(), now.getMonth() + n, 1).getMonth() + 1 + '月から';
  const JOB = { kaigo: '介護職（正社員）', part: '介護職（パート）', yakin: '夜勤専従', kango: '看護職', chori: '調理', sogei: '送迎の運転', jimu: '事務' };
  const NAME = { id: 'name', k: 'お名前', q: 'お名前を教えてください', t: 'text', auto: 'name', ph: '見本 花子' }, TEL = { id: 'tel', k: '電話番号', q: '電話番号を教えてください', t: 'tel', auto: 'tel', ph: '09000000000' };
  const M = {
    oubo: { ttl: '応募する', hi: '施設長の日向です。履歴書はまだいりません。7つだけ聞かせてください。', st: [
      { id: 'job', k: '仕事', q: 'どの仕事に興味がありますか？', o: [...Object.values(JOB), '決めていない'] },
      { id: 'way', k: '働き方', q: 'どのくらい働きたいですか？', o: ['フルタイム', '週3〜4日', '週1〜2日', '相談して決めたい'] },
      { id: 'shi', k: '資格', q: '持っている資格はありますか？', many: 1, o: ['なし', '初任者研修', '実務者研修', '介護福祉士', '看護師・准看護師', '普通自動車の免許'] },
      { id: 'when', k: '始める時期', q: 'いつから働けますか？', o: ['すぐに', mon(1), mon(2), 'もっと後', 'まだ分からない'] },
      NAME, TEL, { id: 'time', k: '電話の時間', q: '何時ごろ電話していいですか？', o: ['いつでも', '9:00〜12:00', '12:00〜13:00', '13:00〜15:00', '15:00〜17:00', '17:00より後'] }] },
    kengaku: { ttl: '見学だけ', hi: '施設長の日向です。30分くらいで案内します。応募しなくてもかまいません。', st: [
      { id: 'day', k: '日', q: 'いつ来ますか？', day: 1 },
      { id: 'hour', k: '時間', q: '何時がいいですか？', o: [['10:00', 'お茶の時間'], ['11:30', '昼ごはんの時間'], ['14:00', '体操の時間'], ['15:00', 'おやつの時間']] }, NAME, TEL] },
    shitsumon: { ttl: '質問だけ', hi: '看護職の山本です。どんなことでも聞いてください。', st: [
      { id: 'ask', k: '質問', q: '何を聞きたいですか？', t: 'area', ph: '例：子どもが熱を出した日は休めますか' }, { ...NAME, q: 'お名前を教えてください', ph: 'ニックネームでもかまいません' }, { id: 'to', k: '返事の先', q: '返事はどこに送りますか？', t: 'to', ph: '電話番号かメール' }] }
  };
  let mode = 'oubo', open = null, done = false; const A = { oubo: {}, kengaku: {}, shitsumon: {} };
  const job = JOB[new URLSearchParams(location.search).get('job')]; if (job) A.oubo.job = job;

  const face = () => `<img src="images/${mode === 'shitsumon' ? 'av3' : 'av'}.webp" width="176" height="176" alt="">`, esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const days = v => { const s = Kit.day(-now.getDay()), out = []; for (let i = 0; i < 28; i++) { const d = new Date(s); d.setDate(d.getDate() + i); const n = Math.round((d - Kit.day()) / 864e5), m = d.getMonth() + 1, k = d.getDate(), no = n < (now.getHours() < 17 ? 1 : 2) || n > 21 || !d.getDay() || (m === 12 && k > 28) || (m === 1 && k < 4), t = Kit.mdw(d); out.push(`<button type="button" ${no ? 'disabled' : ''} data-v="${t}" class="${v === t ? 'was' : ''}" aria-label="${t}">${d.getDate() === 1 || !i ? `<small>${d.getMonth() + 1}月</small>` : ''}${d.getDate()}</button>`); } return `<div class="q-d">${[...'日月火水木金土'].map(w => `<p>${w}</p>`).join('')}${out.join('')}</div>`; };
  const body = (s, v) => {
    if (s.day) return days(v);
    if (s.many) return `<form class="q-f"><div class="q-o">${s.o.map((o, i) => `<label><input type="checkbox" value="${o}" ${v && v.split('、').includes(o) ? 'checked' : ''}${i ? '' : ' data-none'}>${o}</label>`).join('')}</div><p class="f-err" role="alert"></p><button class="btn" type="submit">これで決める</button></form>`;
    if (s.o) return `<div class="q-o">${s.o.map(o => { const [a, b] = [].concat(o); return `<button type="button" data-v="${a}" class="${v === a ? 'was' : ''}">${b ? `<span>${a}<small>${b}</small></span>` : a}</button>`; }).join('')}</div>`;
    const at = `aria-label="${s.k}" placeholder="${s.ph}"`; return `<form class="q-f"><div class="f" data-name="${s.k}" data-req>${s.t === 'area' ? `<textarea ${at} rows="4" maxlength="400">${esc(v || '')}</textarea>` : `<input type="${s.t === 'to' ? 'text' : s.t}" ${s.t === 'to' ? 'inputmode="email" autocomplete="off"' : `autocomplete="${s.auto}"`} ${at} maxlength="60" value="${esc(v || '')}">`}</div><button class="btn" type="submit">これで決める</button>${s.t === 'area' ? '' : '<p class="q-m">見本なので、入れた内容はどこにも送りません。</p>'}</form>`;
  };

  function draw(first) {
    const { st, hi } = M[mode], a = A[mode], cur = open !== null ? open : st.findIndex(s => !a[s.id]), n = st.filter(s => a[s.id]).length; talk.replaceChildren();
    $('#prog').innerHTML = st.map((s, i) => `<i class="${done || i < n ? 'on' : ''}"></i>`).join('');
    $$('#tab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); $('#ttl').textContent = M[mode].ttl; $$('.en-p').forEach(p => p.classList.toggle('on', p.dataset.p === mode));
    if (done) return fin();
    if (cur < 0) talk.append(el(`<div class="q-h top">${face()}<h2 tabindex="-1">この内容でいいですか？</h2></div>`)); else if (!n) talk.append(el(`<p class="hi1">${hi}</p>`));
    st.forEach((s, i) => {
      if (i === cur) { const q = el(`<section class="q new"><div class="q-h">${face()}<h2 tabindex="-1">${s.q}</h2></div>${body(s, a[s.id])}</section>`); talk.append(q); ask(q, s); }
      else if (a[s.id]) { const r = el(`<button type="button" class="a"><span></span><b class="jp"></b><i>なおす</i></button>`); $('span', r).textContent = s.k; $('b', r).textContent = a[s.id].length > 46 ? a[s.id].slice(0, 45) + '…' : a[s.id]; r.setAttribute('aria-label', `${s.k} ${a[s.id]} をなおす`); r.onclick = () => { open = i; draw(); }; talk.append(r); }
    });
    if (cur < 0) { const c = el(`<div class="ck"><button class="btn" type="button">${mode === 'oubo' ? '応募する' : mode === 'kengaku' ? '見学を申し込む' : '質問を送る'}</button></div>`); talk.append(c); $('button', c).onclick = e => { e.currentTarget.disabled = true; e.currentTarget.textContent = '送っています'; setTimeout(() => { done = true; draw(); }, calm ? 0 : 700); }; }
    if (!first) { const q = $('.q', talk) || $('.q-h', talk), h = $('h2', talk), box = $('.q input:not([type=checkbox]),.q textarea', talk); (box || h).focus({ preventScroll: true }); show(q); }
  }
  function show(e) { const head = parseInt(getComputedStyle(D.documentElement).scrollPaddingTop) || 0, r = e.getBoundingClientRect(), top = innerWidth < 1000 ? head + 34 : head + 20, low = innerHeight - 24; if (r.top >= top && r.bottom <= low) return; const y = scrollY + (r.top < top || r.height > low - top ? r.top - top : Math.min(r.top - top, r.bottom - low)); scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' }); }
  const put = (s, v) => { A[mode][s.id] = v; open = null; draw(); };
  function ask(q, s) {
    q.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) put(s, b.dataset.v); });
    const f = $('form', q); if (!f) return; const box = $('.f', f), er = $('.f-err', f);
    if (s.many) f.addEventListener('change', e => { er.style.display = ''; if (!e.target.checked) return; $$('input', f).forEach(i => { if (i !== e.target && ('none' in e.target.dataset || 'none' in i.dataset)) i.checked = false; }); });
    if (box) box.addEventListener('input', () => { if (box.classList.contains('bad')) test(s, box); });
    f.noValidate = true; f.addEventListener('submit', e => { e.preventDefault(); if (s.many) { const v = $$('input:checked', f).map(i => i.value).join('、'); if (!v) { er.textContent = '1つえらんでください。ない人は「なし」です'; er.style.display = 'block'; return; } return put(s, v); } if (test(s, box)) put(s, Kit.value(box)); else $('input,textarea', box).focus(); });
  }
  const test = (s, box) => { const ok = Kit.check(box); if (!ok || s.t !== 'to') return ok; const v = Kit.value(box), n = v.replace(/[-\s()ー－]/g, '').replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)), good = /^0\d{9,10}$/.test(n) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); if (!good) { $('.f-err', box).textContent = '電話番号かメールの形で入れてください'; box.classList.add('bad'); } return good; };
  function fin() {
    const a = A[mode], mh = '<p class="mh">見本なので、どこにも送っていません。本番では、施設の採用係に届きます。</p><a class="btn" href="index.html">最初のページにもどる</a>', H = {
      oubo: `<h2 tabindex="-1">応募を受けつけました</h2><ol><li><b>電話</b><span class="jp">明日までに、施設長の日向から電話します。</span></li><li><b>見学と話</b><span class="jp">30分くらい。ふだんの服で来てください。</span></li><li><b>はじめる</b><span class="jp">入る日は、いっしょに決めます。</span></li></ol>`,
      kengaku: `<h2 tabindex="-1">見学を受けつけました</h2><div class="fuda"><b>${a.day} ${a.hour}</b><p>玄関で「見学です」と言ってください。持ち物はありません。</p></div>`,
      shitsumon: `<h2 tabindex="-1">質問を受けつけました</h2><ol><li><b>返事</b><span class="jp">明日までに、看護職の山本から返します。</span></li></ol>` };
    const o = el(`<div class="ok q new">${H[mode]}${mh}</div>`); talk.append(o); A[mode] = {}; $('h2', o).focus({ preventScroll: true }); show(o);
  }
  const go = (m, first) => { mode = M[m] ? m : 'oubo'; open = null; done = false; draw(first); };
  $('#tab').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; history.replaceState(null, '', b.dataset.m === 'oubo' ? location.pathname + location.search : '#' + b.dataset.m); go(b.dataset.m, true); });
  addEventListener('hashchange', () => { const m = location.hash.slice(1); if (M[m]) go(m, true); });
  const h = Kit.hours(Array(7).fill([['9:00', '17:00']])); $('#uke').textContent = h.open ? '採用の電話　' + h.until + 'まで受付中' : '採用の電話　' + (h.in ? '明日' : '今日') + ' ' + h.next + 'から';
  go(location.hash.slice(1), true); Kit.start();
})();
