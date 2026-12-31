/* 写真で相談：最初のページで選んだ物を引きつぐ（?p=場所&s=症状／?t=坪&m=材料／?d=日にち）。
   写真は URL.createObjectURL で、この端末の中だけで表示する。何も送らない・残さない */
(function () {
  'use strict';
  const K = Kit, { $, $$, calm } = K, A = window.Aka, form = $('#sf'), Q = new URLSearchParams(location.search);
  const fp = $('#f-p'), fs = $('#f-s'), fm = $('#f-m'), ff = $('#f-f'), fd = $('#f-d'), ra = $$('.ra a');
  let P = null, S = null, est = { t: 20, m: 'galva' }; fp.dataset.v = fs.dataset.v = ff.dataset.v = fd.dataset.v = '';

  /* 段の札：入れ終わった所に色を付ける */
  const okTel = v => /^0\d{9,10}$/.test(v.replace(/[-\s()ー－]/g, '').replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)));
  const mark = () => { const on = [fp.dataset.v && (fs.hidden ? $('#mo').value.trim() : fs.dataset.v), ff.dataset.v, $('[name=sumai]:checked') && $('#na').value.trim() && okTel($('#te').value)]; ra.forEach((a, i) => { a.classList.toggle('ok', !!on[i]); if (on[i]) a.setAttribute('aria-label', a.textContent.trim() + ' 入力ずみ'); else a.removeAttribute('aria-label'); }); };

  /* ── 1 場所と症状 ── */
  const FK = { t: 'ふき替えたい', fk: 1 }, list = p => p.k === 'yane' ? p.q.concat(FK) : p.q;
  const fkCard = () => `<dl class="sg-f"><div><dt>広さ</dt><dd>${est.t}坪</dd></div><div><dt>材料</dt><dd>${A.RATE[est.m][0]}</dd></div><div><dt>費用の目安</dt><dd><span class="y">${A.price(est.t, est.m)}</span>円</dd></div></dl><a class="btn btn--l" href="index.html#hiyou">広さと材料を変える</a>`;
  const show = html => { const r = $('#sr'); r.innerHTML = html; r.classList.remove('go'); r.offsetWidth; r.classList.add('go'); };
  const sym = i => { S = list(P)[i]; fs.dataset.v = S.t; $$('#sy button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); show(S.fk ? fkCard() : A.card(S)); if (fs.classList.contains('bad')) K.check(fs); mark(); };
  const pick = p => {
    P = p || null; S = null; fs.dataset.v = ''; fs.classList.remove('bad'); $('#sr').innerHTML = ''; const un = !p; fs.hidden = un; fm.hidden = !un; fp.dataset.v = un ? 'わからない' : p.n; if (fp.classList.contains('bad')) K.check(fp);
    $('#pn').innerHTML = un ? '場所がわからない' : p.n + (p.y ? `<i>${p.y}</i>` : '');
    if (!un) $('#sy').innerHTML = list(p).map(s => `<button type="button" aria-pressed="false">${s.t}</button>`).join('');
    mark();
  };
  const ho = A.house($('#ho'), { pick: p => { pick(p); if (innerWidth < 1024) { const t = $('#pn').getBoundingClientRect(); if (t.bottom > innerHeight - 40) $('#pn').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); } } });
  $('.ho-l').insertAdjacentHTML('beforeend', '<button type="button" data-k="un" aria-pressed="false">わからない</button>');
  $('#sy').addEventListener('click', e => { const b = e.target.closest('button'); if (b) sym($$('#sy button').indexOf(b)); });

  /* ── 2 写真 ── */
  const slot = $$('.ph'), src = [null, null, null];
  const count = () => { const n = src.filter(Boolean).length; ff.dataset.v = n ? n + '枚' : ''; mark(); };
  const drop = i => { const b = slot[i]; if (src[i] && src[i].startsWith('blob:')) URL.revokeObjectURL(src[i]); src[i] = null; b.classList.remove('has', 'new'); $$('img,.ph-x', b).forEach(x => x.remove()); count(); };
  const put = (i, url) => {
    drop(i); const b = slot[i], n = $('b', b).textContent, im = new Image(); im.alt = n + 'の写真'; im.onload = () => { if (src[i] !== url) return; b.append(im); const x = document.createElement('button'); x.type = 'button'; x.className = 'ph-x'; x.setAttribute('aria-label', n + 'の写真を外す'); x.addEventListener('click', () => { drop(i); $('input', b).focus(); }); b.append(x); b.classList.add('has', 'new'); };
    im.onerror = () => { if (src[i] === url) { drop(i); K.toast('この写真は開けませんでした。ほかの写真でお試しください。'); } }; src[i] = url; im.src = url; count();
  };
  slot.forEach((b, i) => { const f = $('input', b); f.addEventListener('change', () => { if (f.files[0]) put(i, URL.createObjectURL(f.files[0])); f.value = ''; }); });
  $('#sm').addEventListener('click', () => ['so-ie', 'so-mune', 'so-shimi'].forEach((n, i) => setTimeout(() => put(i, `images/${n}.webp`), calm ? 0 : i * 130)));

  /* ── 3 連絡先：来てほしい日 ── */
  const dy = $('#dy2'); dy.innerHTML = A.days().map(({ d, v }) => v > 0 ? `<div class="${v === 2 ? 'ok' : ''}"><button type="button" data-d="${K.iso(d)}" data-t="${K.mdw(d)}" aria-pressed="false" aria-label="${K.mdw(d)} ${v === 2 ? '空き' : 'あと1軒'}"><small>${K.w(d)}</small><b>${d.getDate()}</b><i aria-hidden="true">${v === 2 ? '○' : '△'}</i></button></div>` : `<div class="full"><small>${K.w(d)}</small><b>${d.getDate()}</b><i aria-hidden="true">${v ? '休' : '×'}</i><span class="sr">${v ? 'お休み' : 'うまりました'}</span></div>`).join('');
  const day = k => $$('button', dy).forEach(b => { const on = b.dataset.d === k && b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (b.dataset.d === k) fd.dataset.v = on ? b.dataset.t : ''; });
  dy.addEventListener('click', e => { const b = e.target.closest('button'); if (b) day(b.dataset.d); });

  /* ── 引きつぎ ── */
  if (A.RATE[Q.get('m')]) { est = { t: Math.max(10, Math.min(60, Math.round(+Q.get('t')) || 20)), m: Q.get('m') }; ho.set('yane'); pick(A.find('yane')); sym(3); }
  else if (A.find(Q.get('p'))) { const p = A.find(Q.get('p')), s = +Q.get('s'); ho.set(p.k); pick(p); if (Q.has('s') && p.q[s]) sym(s); }
  if (/^\d{4}-\d\d-\d\d$/.test(Q.get('d') || '')) day(Q.get('d'));

  form.addEventListener('input', mark); form.addEventListener('change', mark); mark();
  K.form(form, {
    extra: () => S ? [['費用の目安', (S.fk ? `${est.t}坪・${A.RATE[est.m][0]} ${A.price(est.t, est.m)}` : A.man(S.c)) + '円']] : [],
    step: s => { if (s === 'ck') { $('#th').replaceChildren(...slot.map((b, i) => { if (!src[i]) return ''; const im = new Image(); im.src = src[i]; im.alt = $('b', b).textContent + 'の写真'; return im; }).filter(Boolean)); } },
    done: () => { slot.forEach((b, i) => drop(i)); $('#th').replaceChildren(); }
  });
  K.start();
})();
