/* 相談のページ。用件で聞く欄が変わる → 確かめる → 終わり。どこにも送らない */
(function () {
  'use strict';
  const { $, $$, el } = Kit, S = window.Sumi, form = $('#mf'), box = $('.fm-in', form), q = new URLSearchParams(location.search);
  const f1 = n => n.toFixed(2).replace(/0$/, '') + 'm', nav = $('#step'), mp = document.body.appendChild(el('<div class="mp" aria-hidden="true"><i></i></div>')); let sig = '', sel = [], up = false;

  /* ── 電話をする日＝あしたからで、いちばん早い仕事の日。選べる日＝その次の日から、休みをとばして8日 ── */
  const work = d => d.getDay() && !S.rest(d), days = []; let i0 = 1; while (!work(Kit.day(i0))) i0++; const nd = Kit.day(i0); for (let i = i0 + 1; days.length < 8; i++) { const d = Kit.day(i); if (work(d)) days.push(d); }
  const dn = d => `<b>${d.getMonth() + 1}/${d.getDate()}</b>${Kit.w(d)}`;
  $('#days').innerHTML = days.map((d, i) => `<label><input type="radio" name="hb" value="${i}" data-v="${Kit.mdw(d)}"><span>${dn(d)}</span></label>`).join('');
  const we = S.donichi(); $('#kdays').innerHTML = we.map((d, i) => `<label><input type="radio" name="kd" value="${i}" data-v="${Kit.mdw(d)}"><span>${dn(d)}</span></label>`).join('');
  /* 見学会の時刻：30分に1組。うまった組は選べない（見本なので、日付から決めている） */
  const T = []; for (let h = 10; h < 16; h++) T.push(h + ':00', h + ':30');
  const times = () => { const c = $('[name=kd]:checked', form), k = c ? +c.value : 0, now = $('[name=kt]:checked', form), was = now && now.value, full = [1, 4, 5].map(x => (x * 5 + we[k].getDate() * 3 + k * 2) % 12); const nw = Kit.now(), lim = +we[k] === +Kit.day(0) ? nw.getHours() * 60 + nw.getMinutes() + 60 : 0; $('#ktime').innerHTML = T.map((t, i) => { const old = 600 + i * 30 < lim, x = old || full.includes(i); return `<label><input type="radio" name="kt" value="${i}" data-v="${t}"${x ? ' disabled' : ''}${!x && was === String(i) ? ' checked' : ''}><span>${t}${x ? `<small>${old ? '終わり' : '満員'}</small>` : ''}</span></label>`; }).join(''); }; times();
  const nin = [2, 0], nf = $('#f-ni'), nshow = () => { $$('output', nf).forEach((o, i) => { o.textContent = nin[i]; }); nf.dataset.v = `大人${nin[0]}人` + (nin[1] ? `・子ども${nin[1]}人` : ''); }; $('#nin').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const i = +b.dataset.n; nin[i] = Math.max(i ? 0 : 1, Math.min(6, nin[i] + +b.dataset.s)); nshow(); prog(); }); nshow();

  /* ── 建て方と広さ：絵は1階の幅（奥行きは2階建て7.28m・平屋9.1mとして）に合わせてのびる。人は身長170cm ── */
  const ts = $('#tsubo'), hf = $('#f-hi');
  const elev = (tb, k) => { const m2 = tb * 3.306, w = Math.max(4.55, Math.round(m2 / k / (k === 2 ? 7.28 : 9.1) / .455) * .455), u = 26, gl = 262, W = w * u, x = 330 - W / 2 + 14, h1 = 2.8 * u, h2 = (k === 2 ? 2.7 : 0) * u, top = gl - h1 - h2, e = .9 * u, rise = Math.min(1.75, (w / 2 + .9) * .3) * u, r = v => v.toFixed(1); let s = '';
    const roof = (y, a, b, rs) => `<path d="M${r(a)} ${r(y + 5)}L${r((a + b) / 2)} ${r(y - rs)} ${r(b)} ${r(y + 5)}v7L${r((a + b) / 2)} ${r(y - rs + 9)} ${r(a)} ${r(y + 12)}z"/>`; const win = (X, Y, ww, hh, n) => { let t = `<path class="g" d="M${r(X)} ${r(Y)}h${r(ww)}v${r(hh)}h${r(-ww)}z"/><path class="n" d="`; for (let i = 1; i < n; i++) t += `M${r(X + ww * i / n)} ${r(Y)}v${r(hh)}`; return t + '"/>'; };
    s += `<path d="M${r(x)} ${r(gl - 8)}V${r(top + 6)}L${r(x + W / 2)} ${r(top - rise + 14)} ${r(x + W)} ${r(top + 6)}V${r(gl - 8)}z"/>`; let l = ''; const vt = k === 2 ? gl - h1 : top + 8, hy = X => top + 6 - (rise - 8) * (1 - Math.abs(X - x - W / 2) / (W / 2)); if (k === 2) for (let X = x + 9; X < x + W; X += 9) l += `M${r(X)} ${r(hy(X))}V${r(vt - 6)}`; s += `<path class="l" d="${l}"/>`;
    if (k === 2) { const n = Math.max(1, Math.floor(w / 3.2)), g = W / n; for (let i = 0; i < n; i++) s += win(x + g * i + g / 2 - 22, top + 18, 44, 28, 2); s += `<path d="M${r(x - e)} ${r(gl - h1 + 4)}L${r(x + 6)} ${r(gl - h1 - 7)}H${r(x + W - 6)}L${r(x + W + e)} ${r(gl - h1 + 4)}v5H${r(x - e)}z"/>`; }
    s += roof(top, x - e, x + W + e, rise); const dw = 26, dx = x + W - dw - 16; s += `<path d="M${r(dx)} ${gl - 8}v-54h${dw}v54z"/><path class="n" d="M${r(dx + 6)} ${gl - 40}v10M${r(dx - 8)} ${gl - 4}h${dw + 16}"/>`; const ow = Math.max(34, dx - x - 34), on = Math.max(2, Math.round(ow / 46)); s += win(x + 16, gl - 62, ow, 52, on) + `<path d="M${r(x + 8)} ${gl - 10}h${r(ow + 16)}v5h${r(-ow - 16)}z"/>`;
    const tg = k === 2 ? 42 : 56; return `<svg class="el el--${k}" viewBox="${k === 2 ? '109 62 470 258' : '64 14 560 306'}" role="img" aria-label="${k === 2 ? '2階建て' : '平屋'}、横${f1(w)}の家の絵"><g class="l2"><path d="M${r(x - e - 34)} ${gl}v-58m0 26l-15-22m15 6l13-19"/><path d="M${r(x - e - 34)} ${gl - 116}c22-3 34 14 28 30 7 18-10 34-28 31-20 4-34-13-28-31-7-16 8-33 28-30z"/></g><path class="n" d="M20 ${gl}H668" stroke-width="2.6"/>${s}<g class="hu"><circle cx="${r(x + W + e + 12)}" cy="${gl - 40}" r="4.6"/><path d="M${r(x + W + e + 12)} ${gl - 34}c6 0 7.500 2.500 7 8l-2 9-1.500 17h-7l-1.500-17-2-9c-.5-5.500 1-8 7-8z"/></g><path class="n" d="M${r(x)} ${gl + 10}v34M${r(x + W)} ${gl + 10}v34M${r(x - 7)} ${gl + 36}H${r(x + W / 2 - tg)}M${r(x + W / 2 + tg)} ${gl + 36}H${r(x + W + 7)}M${r(x - 5)} ${gl + 41}l10-10M${r(x + W - 5)} ${gl + 41}l10-10" stroke-width="1.2"/><text x="${r(x + W / 2)}" y="${gl + 42}">${f1(w)}</text></svg>`; };
  const nf0 = n => Math.round(n / 50) * 50, house = () => { const t = +ts.value, k = +$('[name=kai]:checked', form).value; $('#ele').innerHTML = elev(t, k); $('#tb').textContent = t; $('#hei').textContent = Math.round(t * 3.306) + '㎡'; const a = nf0(t * (k === 2 ? 76 : 80)), b = nf0(t * (k === 2 ? 95 : 100)), y = `${a.toLocaleString('ja-JP')}万〜${b.toLocaleString('ja-JP')}万円`; $('#yen').textContent = y; hf.dataset.v = `${k === 2 ? '2階建て' : '平屋'}・${t}坪（${Math.round(t * 3.306)}㎡）\n費用の目安 ${y}`; ts.setAttribute('aria-valuetext', t + '坪'); };
  ts.addEventListener('input', house); $$('[name=kai]', form).forEach(i => i.addEventListener('change', house)); house();
  const hy = Kit.day(180); $('#hayaku').textContent = `${hy.getFullYear()}年${hy.getMonth() + 1}月`; $('#ji1').dataset.v = `いちばん早く（${hy.getFullYear()}年${hy.getMonth() + 1}月ごろ）`;

  /* ── もとにする例（施工例の窓から来たとき）と、直したい所 ── */
  const rei = S.W[q.get('rei')], rf = $('#f-rei'); if (rei) { rf.hidden = false; $('img', rf).src = `images/${rei.img || 'w-' + q.get('rei')}-s.webp`; $('b', rf).textContent = rei.t; rf.dataset.v = rei.t; $('button', rf).addEventListener('click', () => { rf.remove(); }); }
  const pf = $('#f-ba'); S.me($('#me'), { form: true, sel: rei && rei.m ? [[rei.m, 1, 1]] : Kit.keep('kenchiku-me') || [], on: s => { sel = s; const c = S.calc(s); pf.dataset.v = s.length ? s.map(S.say).concat(`合計の目安 ${c.lo}万〜${c.hi}万円（工期${c.day}日）`).join('\n') : ''; if (pf.classList.contains('bad')) Kit.check(pf); prog(); } });

  /* ── 左の物差し：次に入れる所を、針がさす ── */
  const need = () => Kit.fields(box).filter(f => f.hasAttribute('data-req')), ok = f => f.id === 'f-hb' ? $$(':checked', f).length > 1 : !!Kit.value(f);

  let fs = []; function prog() { if (!up) return; if ((form.dataset.step || 'in') === 'in') fs = need(); const n = fs.length, s = fs.map(f => f.id).join(); if (s !== sig) { sig = s; nav.innerHTML = fs.map(f => `<a href="#${f.id}">${f.dataset.name}</a>`).join('') + '<a href="#kakunin">確かめる</a><i class="rul-f" aria-hidden="true"></i><i class="rul-p" aria-hidden="true"></i>'; }
    const st = form.dataset.step, as = $$('a', nav); let i = st && st !== 'in' ? n : fs.findIndex(f => !ok(f)); if (i < 0) i = n; as.forEach((a, k) => a.classList.toggle('ok', st && st !== 'in' ? k <= (st === 'ok' ? n : n - 1) : k < n && ok(fs[k]))); const h = nav.offsetHeight, y = as[i].offsetTop + as[i].offsetHeight / 2; if (h) { nav.style.setProperty('--y', (st === 'ok' ? h : y).toFixed(1) + 'px'); nav.style.setProperty('--g', st === 'ok' ? 1 : (y / h).toFixed(4)); } mp.style.setProperty('--g', st === 'ok' ? 1 : (st === 'ck' ? n : fs.filter(ok).length) / (n + 1)); }
  nav.addEventListener('click', e => { if (form.dataset.step === 'in' && e.target.hash === '#kakunin') { e.preventDefault(); form.requestSubmit(); } }); addEventListener('resize', prog);

  /* ── 用件 ── */
  const now = () => { const c = $('[name=yo]:checked', form); return c ? c.value : ''; }, sw = () => { const v = now(); $$('[data-for]', box).forEach(d => { d.hidden = !d.dataset.for.split(' ').includes(v); }); if (rf.isConnected && rei) rf.hidden = v === 'kengaku'; $('#f-hb').dataset.name = $('#l-hb').textContent = v === 'shin' ? '話をする日' : 'うかがう日'; prog(); };
  up = true; const want = $(`[name=yo][value="${CSS.escape(q.get('for') || '')}"]`, form); if (want) want.checked = true; $$('[name=yo]', form).forEach(i => i.addEventListener('change', sw)); sw();
  form.addEventListener('change', e => { if (e.target.name === 'kd') times(); prog(); }); form.addEventListener('input', prog);
  /* 日と時間は、2つそろってから次へ */
  const hb = $('#f-hb'), chk = () => { const n = $$(':checked', hb).length; if (n === 1) { hb.dataset.v = ''; } else delete hb.dataset.v; }; hb.dataset.join = ' '; hb.addEventListener('change', chk);

  const pick = nm => { const c = $(`[name=${nm}]:checked`, form); return c; };

  Kit.form(form, {
    step: s => {
      const v = now(), p = $('#ckp'); if (s === 'ck') { p.innerHTML = v === 're' ? '<div class="me-h">' + $('#me .ie').outerHTML + '</div>' : v === 'shin' ? $('#ele').innerHTML : '<img src="images/open.webp" width="1500" height="844" alt="見学する家の居間">'; }
      if (s === 'ok') { const L = []; if (v === 'kengaku') { const d = we[+pick('kd').value], c = Kit.day(-1, d); L.push([+c <= +Kit.day(0) ? '今日' : Kit.mdw(c), '電話で場所をお知らせします'], [`${Kit.mdw(d)}${pick('kt').dataset.v}`, '見学会']); } else { const d = days[+pick('hb').value]; let e = Kit.day(v === 're' ? 10 : 14, d); while (!work(e)) e = Kit.day(1, e); L.push([Kit.mdw(nd) + 'まで', '電話で時刻を決めます'], [Kit.mdw(d), v === 're' ? '家を見にうかがいます' : 'お話を聞きにうかがいます'], [Kit.mdw(e) + 'ごろ', v === 're' ? '見積もりが届きます' : '間取りと見積もりが届きます']); } $('#nx').style.gridTemplateColumns = matchMedia('(max-width:899px)').matches ? '' : `repeat(${L.length},minmax(0,1fr))`; $('#nx').innerHTML = L.map(([a, b]) => `<li><b class="jp">${a}</b><span class="jp">${b}</span></li>`).join(''); }
      prog();
    },
    done: () => { Kit.keep('kenchiku-me', null); }
  });
  prog();
})();
