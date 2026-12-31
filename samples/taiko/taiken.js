/* 乱舞：体験の予約・出張演奏・問い合わせ。どこにも送らない */
(() => {
  'use strict';
  const K = window.Kit, R = window.Ranbu, { $, $$, calm } = K, q = new URLSearchParams(location.search), body = document.body;
  const st = $('#yo-m'), maru = $('.maru');
  const pulse = () => { if (calm) return; st.classList.remove('don'); void st.offsetWidth; st.classList.add('don'); };

  /* ── 用件（体験・出張演奏・問い合わせ） ── */
  const tabs = $$('[role=tab]'), key = b => b.id.slice(2), F = {};
  const tab = (k, move) => { if (!tabs.some(b => key(b) === k)) k = 'taiken'; if (body.dataset.step && body.dataset.step !== 'in') Object.values(F).forEach(f => f.go('in')); tabs.forEach(b => { const on = key(b) === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#p-' + key(b)).hidden = !on; }); st.dataset.v = k; body.dataset.v = k; if (move) { pulse(); history.replaceState(null, '', location.pathname + location.search + '#' + k); } };
  tabs.forEach((b, i) => { b.addEventListener('click', () => tab(key(b), true)); b.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { const t = tabs[(i + n + 3) % 3]; tab(key(t), true); t.focus(); } }); });
  const fromHash = () => { const h = location.hash.slice(1); if (['taiken', 'shuccho', 'toi'].includes(h)) { tab(h); scrollTo({ top: 0, behavior: 'instant' }); } else if (!h) tab('taiken'); };
  addEventListener('hashchange', fromHash); fromHash(); $('.obi-go').addEventListener('click', e => { e.preventDefault(); tab('taiken', true); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });

  /* ── 年齢 → クラス → 日にち ── */
  const age = $('#age'), num = $('#ag'), cls = $('#cls'), dy = $('#dy'), nm = $('#f-name'), ppl = $$('.yo-h img');
  const FIRST = { chibi: 5, sho: 8, otona: 35, senior: 66, oyako: 7 };
  const fit = a => a < 6 ? ['chibi', 'oyako'] : a === 6 ? ['chibi', 'sho', 'oyako'] : a < 12 ? ['sho', 'oyako'] : a === 12 ? ['sho', 'otona', 'oyako'] : a < 60 ? ['otona'] : ['senior', 'otona'];
  /* own＝自分で選んだクラス。選んでいなければ、年齢に合う最初のクラスに変わる */
  let c = '', own = R.C[q.get('c')] ? q.get('c') : '', now = '', want = q.get('d'), wd = q.get('w');
  const who = () => { const a = +age.value, k = a < 7 ? 'boy' : a < 15 ? 'girl' : a < 60 ? 'woman' : 'ojii', key = c === 'oyako' ? k + '+' : k; if (key === now) return; const first = !now; now = key; ppl.forEach(i => { const on = i.dataset.p === k || (c === 'oyako' && i.dataset.p === 'woman'); if (on) i.loading = 'eager'; i.classList.toggle('on', on); }); st.classList.toggle('two', c === 'oyako'); if (!first) pulse(); };
  const days = () => {
    let l = R.list(c, 6); if (wd !== null && c) { const x = R.list(c, 4, +wd).find(s => s.s); if (x && !l.some(s => +s.d === +x.d && s.t === x.t)) l = [...l.slice(0, 5), x]; want = x ? K.iso(x.d) : want; wd = null; }
    dy.innerHTML = l.map(s => { const id = K.iso(s.d); return `<label${s.s ? '' : ' class="no"'}><input type="radio" name="day" value="${id}" data-v="${K.mdw(s.d)} ${s.t}"${s.s ? '' : ' disabled'}${want === id && s.s ? ' checked' : ''}><span><b>${K.md(s.d)}</b><i>（${K.w(s.d)}）</i><em>${s.t}</em>${R.mark(s.s)}</span></label>`; }).join('');
    want = null;
  };
  const klass = k => { c = k; const x = R.C[k]; $('#cls-m').textContent = `1回 ${x.m}分　${x.a}`; days(); who(); };
  const turn = () => {
    const a = +age.value, l = fit(a), k = l.includes(own) ? own : l[0]; num.textContent = a; num.classList.toggle('w', a > 9); age.style.setProperty('--p', (a - 4) / 81); age.setAttribute('aria-valuetext', a + '歳');
    if (cls.dataset.l !== l.join()) { cls.dataset.l = l.join(); cls.innerHTML = l.map(k => `<label><input type="radio" name="cls" value="${k}"><span>${R.C[k].n}</span></label>`).join(''); }
    $(`input[value="${k}"]`, cls).checked = true; if (k !== c) klass(k); else who();
    const kid = a < 18; nm.dataset.name = kid ? '保護者のお名前' : 'お名前'; $('label span', nm).textContent = nm.dataset.name; $('#kid').hidden = !kid;
  };
  age.addEventListener('input', () => turn()); cls.addEventListener('change', e => { own = e.target.value; klass(own); });
  $$('.ag-s button').forEach(b => b.addEventListener('click', () => { age.value = +age.value + +b.dataset.n; turn(); }));
  let stale = false; $('#f-taiken').addEventListener('reset', () => { stale = true; });
  if (own) age.value = FIRST[own]; turn();

  /* ── 出張演奏 ── */
  const fs = $('#f-shuccho'), hm = $('#hm'), hd = $('#hd'), hi = $('#f-hi'), REC = [[3, 10], [8, 20], [3, 10], [5, 30], [8, 10]], val = n => +($(`input[name=${n}]:checked`, fs) || {}).value;
  const pick = (n, v) => { const e = $(`input[name=${n}][value="${v}"]`, fs); if (e) e.checked = true; };
  const yen = () => { $('#yo-y').textContent = K.yen(R.YEN[val('sn')][val('st')]); };
  if (q.get('b')) pick('ba', q.get('b')); if (q.get('n')) pick('sn', q.get('n')); if (q.get('t')) pick('st', q.get('t')); yen();
  fs.addEventListener('change', e => { if (e.target.name === 'ba') { const [n, t] = REC[+e.target.value]; pick('sn', n); pick('st', t); } if (/^(ba|sn|st)$/.test(e.target.name)) { yen(); pulse(); } });
  const t1 = K.day(7), y0 = K.now().getFullYear();
  hm.innerHTML = '<option value="">月</option>' + Array.from({ length: 13 }, (_, i) => { const d = new Date(t1.getFullYear(), t1.getMonth() + i, 1); return `<option value="${d.getFullYear()}-${d.getMonth()}">${d.getFullYear() === y0 ? '' : d.getFullYear() + '年 '}${d.getMonth() + 1}月</option>`; }).join('');
  const fill = () => { const old = hd.value; if (!hm.value) { hd.innerHTML = '<option value="">日</option>'; hd.disabled = true; hi.dataset.v = ''; return; } hd.disabled = false; const [y, m] = hm.value.split('-').map(Number), n = new Date(y, m + 1, 0).getDate(); hd.innerHTML = '<option value="">日</option>' + Array.from({ length: n }, (_, i) => new Date(y, m, i + 1)).filter(d => d >= t1).map(d => `<option value="${d.getDate()}">${d.getDate()}日（${K.w(d)}）</option>`).join(''); if ($(`option[value="${old}"]`, hd)) hd.value = old; };
  const setDay = () => { if (!hm.value || !hd.value) { hi.dataset.v = ''; return; } const [y, m] = hm.value.split('-').map(Number), d = new Date(y, m, +hd.value); hi.dataset.v = `${y}年${K.mdw(d)}`; };
  hm.addEventListener('change', () => { fill(); setDay(); }); hd.addEventListener('change', setDay); fill(); fs.addEventListener('reset', () => setTimeout(() => { fill(); yen(); }));

  /* ── 終わり：赤い丸が、画面いっぱいになる ── */
  const owari = on => {
    const b = st.getBoundingClientRect(), W = innerWidth, H = maru.offsetHeight || innerHeight, [x, y, r] = b.width ? [b.left + b.width / 2, b.top + b.height / 2, b.width / 2] : [W / 2, innerHeight / 2, 40];
    body.classList.toggle('owari', on); if (!on) { maru.style.clipPath = ''; return; } maru.style.clipPath = 'none';
    if (!calm && maru.animate) maru.animate([{ clipPath: `circle(${r}px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(W, H) + 10}px at ${x}px ${y}px)` }], { duration: 620, easing: 'cubic-bezier(.6,0,.2,1)' });
  };
  const step = s => { owari(s === 'ok'); body.dataset.step = s; if (s === 'in') { if (stale) { stale = false; cls.dataset.l = c = own = now = ''; turn(); } } else requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' })); };
  F.taiken = K.form($('#f-taiken'), { step, done() { const i = $('input[name=day]:checked', dy); $('#ow-d').textContent = i ? i.dataset.v : ''; } });
  F.shuccho = K.form(fs, { step, extra: () => [['目安', $('#yo-y').textContent + '円＋交通費']] });
  F.toi = K.form($('#f-toi'), { step });
  const mh = $('.mihon'), ft = $('.ft'), obi = $('.obi'), edge = () => obi.classList.toggle('off', mh.getBoundingClientRect().top < innerHeight * .82); addEventListener('scroll', edge, { passive: true }); edge();
  K.start();
})();
