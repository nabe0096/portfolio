/* kit.js — 見本サイト共通の部品。見た目は持たない（色や形は各サイトの style.css）。
   どのサイトも同じ動きにする所だけをここに置く：幕・出方・横の流れ・写真の窓・営業中・月の表・フォーム・「本番では〜」のお知らせ
   日付と時刻は日本時間。?now=2027-01-05T12:00 を付けると、その日時の見え方を確かめられる */
(function () {
  'use strict';
  const D = document, root = D.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const $ = (s, p = D) => p.querySelector(s), $$ = (s, p = D) => [...p.querySelectorAll(s)];
  const el = h => { const t = D.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const K = window.Kit = { calm, $, $$, el };
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', P = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>', N = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';

  /* ── 日付と時刻 ── */
  const fixed = new URLSearchParams(location.search).get('now'), W = '日月火水木金土';
  K.now = () => { if (fixed) return new Date(fixed); const n = new Date(); return new Date(n.getTime() + (n.getTimezoneOffset() + 540) * 6e4); };
  K.day = (n = 0, from = K.now()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); d.setDate(d.getDate() + n); return d; };
  K.iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  K.md = d => (d.getMonth() + 1) + '月' + d.getDate() + '日';
  K.w = d => W[d.getDay()];
  K.mdw = d => K.md(d) + '（' + K.w(d) + '）';
  const mins = s => { const [a, b] = s.split(':'); return a * 60 + +b; }; K.mins = mins;
  /* 営業中か。week＝[日,月,火,水,木,金,土] の [['11:00','15:00'],…]（休みは []）。off(日付)＝その日は休み */
  K.hours = (week, off) => {
    const n = K.now(), m = n.getHours() * 60 + n.getMinutes(), of = d => off && off(d) ? [] : week[d.getDay()], today = of(n);
    for (const [a, b] of today) if (m >= mins(a) && m < mins(b)) return { open: true, until: b, left: mins(b) - m };
    const nx = today.find(([a]) => mins(a) > m); if (nx) return { open: false, next: nx[0], in: 0, date: n };
    for (let i = 1; i < 15; i++) { const d = K.day(i), t = of(d); if (t.length) return { open: false, next: t[0][0], in: i, date: d }; }
    return { open: false };
  };
  /* 月の表：日曜はじまりの週ごとの配列（ほかの月の日は null） */
  K.month = (y, m) => { const a = Array(new Date(y, m, 1).getDay()).fill(null), last = new Date(y, m + 1, 0).getDate(); for (let i = 1; i <= last; i++) a.push(new Date(y, m, i)); while (a.length % 7) a.push(null); return Array.from({ length: a.length / 7 }, (_, i) => a.slice(i * 7, i * 7 + 7)); };
  K.yen = n => Math.round(n).toLocaleString('ja-JP');

  /* ── 控え（選んだ物だけ。タブを閉じると消える。名前や電話は入れない） ── */
  K.keep = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem('mihon-' + k)); if (v === null) sessionStorage.removeItem('mihon-' + k); else sessionStorage.setItem('mihon-' + k, JSON.stringify(v)); } catch (e) { return null; } };

  /* ── 最初の幕。写真がそろうか max で外れる。2ページ目からは出さない ── */
  K.loader = (min = 700, max = 2400) => new Promise(done => {
    const l = $('.loader'), end = () => { if (root.classList.contains('ready')) return; root.classList.add('ready'); done(); if (l) setTimeout(() => { l.dataset.off = ''; }, 900); };
    if (!l || calm || root.classList.contains('seen')) { if (l) l.dataset.off = ''; return end(); }
    try { sessionStorage.setItem('mihon-seen-' + (root.dataset.site || ''), '1'); } catch (e) {}
    const t = performance.now(), go = () => setTimeout(end, Math.max(0, min - (performance.now() - t)));
    if (D.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    setTimeout(end, max);
  });

  /* ── 画面に入ったら .in を付ける ── */
  K.see = (els, fn, o = {}) => { els = typeof els === 'string' ? $$(els) : els.length === undefined ? [els] : [...els]; if (calm) return els.forEach(e => fn(e, true)); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target, true); if (o.once !== false) io.unobserve(e.target); } else if (o.once === false) fn(e.target, false); }), { threshold: o.th ?? .12, rootMargin: o.margin || '0px 0px -6% 0px' }); els.forEach(e => io.observe(e)); };
  K.reveal = (s = '.rv') => K.see(s, e => e.classList.add('in'));

  /* ── 横に流れる写真（Instagram）。.flow > .flow-tr > .flow-in。速さは1秒に進むpx ── */
  K.flow = (box, px = 44) => {
    const tr = $('.flow-tr', box), one = $('.flow-in', box); if (!tr || !one) return;
    const wake = () => $$('img', box).forEach(i => { i.loading = 'eager'; });
    if (calm) { box.classList.add('hand'); box.tabIndex = 0; return; }
    const two = el(one.outerHTML); /* cloneNode だと、後から読む絵（loading=lazy）まで、その場で全部読んでしまう */ two.setAttribute('aria-hidden', 'true'); $$('a,button', two).forEach(a => { a.tabIndex = -1; }); tr.append(two);
    let w = 0; const fit = () => { const n = one.getBoundingClientRect().width; if (n && Math.abs(n - w) > 1) { w = n; box.style.setProperty('--w', n + 'px'); box.style.setProperty('--t', n / px + 's'); } };
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(one); box.classList.add('go', 'off');
    new IntersectionObserver(([e]) => { box.classList.toggle('off', !e.isIntersecting); if (e.isIntersecting) wake(); }, { rootMargin: '500px 0px' }).observe(box);
  };

  /* ── 窓（<dialog>）：開いたら後ろを止める・外側を押すと閉じる ── */
  const lock = on => { if (on) { root.style.setProperty('--bar', (innerWidth - root.clientWidth) + 'px'); root.classList.add('lock'); } else if (!$('dialog[open]')) root.classList.remove('lock'); };
  K.open = d => { if (!d || d.open) return; const from = D.activeElement; d.tabIndex = -1; d.showModal(); d.focus({ preventScroll: true }); d.scrollTop = 0; /* 中の押しボタンに合わせて、途中から出るのを防ぐ */ lock(true); d.addEventListener('close', () => { lock(false); if (from && from.focus) { from.focus({ preventScroll: true }); if (!K.keys) from.blur(); } }, { once: true }); };
  K.keys = false; addEventListener('keydown', e => { if (e.key === 'Tab') K.keys = true; }, true); addEventListener('pointerdown', () => { K.keys = false; }, true);
  D.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); return K.open(D.getElementById(o.dataset.open)); }
    const c = e.target.closest('[data-close]'); if (c) { const d = c.closest('dialog'); if (d) { d.close(); if (!c.getAttribute('href')) e.preventDefault(); } return; }
    if (e.target.tagName === 'DIALOG' && !e.target.hasAttribute('data-stay')) { const r = e.target.getBoundingClientRect(), b = e.target.firstElementChild && e.target.firstElementChild.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom || (b && e.target.classList.contains('full') && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom))) e.target.close(); }
  });

  /* ── 写真の窓：<a href="大きい写真" data-lb="組の名前" data-cap="説明"> ── */
  K.lightbox = () => {
    if (!$('[data-lb]')) return;
    const d = el(`<dialog class="lb" aria-label="写真"><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lb-x" aria-label="閉じる">${X}</button><button type="button" class="lb-p" aria-label="前の写真">${P}</button><button type="button" class="lb-n" aria-label="次の写真">${N}</button><p class="lb-c"></p></dialog>`);
    D.body.append(d); const im = $('img', d), cap = $('figcaption', d), cnt = $('.lb-c', d); let set = [], i = 0, x0 = null;
    const show = k => { i = (k + set.length) % set.length; const a = set[i], t = $('img', a); im.src = a.getAttribute('href') || a.dataset.src || (t && t.currentSrc) || ''; im.alt = t ? t.alt : ''; cap.textContent = a.dataset.cap || ''; cnt.textContent = set.length > 1 ? (i + 1) + ' / ' + set.length : ''; const s = set.length < 2; $('.lb-p', d).hidden = $('.lb-n', d).hidden = s; const nx = set[(i + 1) % set.length]; if (nx) new Image().src = nx.getAttribute('href') || nx.dataset.src || ''; };
    D.addEventListener('click', e => { const a = e.target.closest('[data-lb]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const g = a.dataset.lb, seen = new Set(); set = $$('[data-lb]').filter(b => { const u = b.getAttribute('href') || b.dataset.src; if (b.dataset.lb !== g || b.closest('[hidden]') || seen.has(u)) return false; seen.add(u); return true; }); const u = a.getAttribute('href') || a.dataset.src; show(Math.max(0, set.findIndex(b => (b.getAttribute('href') || b.dataset.src) === u))); K.open(d); });
    $('.lb-p', d).onclick = () => show(i - 1); $('.lb-n', d).onclick = () => show(i + 1); $('.lb-x', d).onclick = () => d.close();
    d.addEventListener('click', e => { if (!e.target.closest('button')) d.close(); });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
    d.addEventListener('pointerdown', e => { x0 = e.clientX; }); d.addEventListener('pointerup', e => { const m = e.clientX - x0; if (x0 !== null && Math.abs(m) > 48 && set.length > 1) { show(i + (m < 0 ? 1 : -1)); d.addEventListener('click', v => { v.stopImmediatePropagation(); }, { capture: true, once: true }); } x0 = null; });
  };

  /* ── スマホのメニュー：<button data-menu="nav のid"> ── */
  K.menu = () => { const b = $('[data-menu]'), n = b && D.getElementById(b.dataset.menu); if (!n) return; const set = on => { root.classList.toggle('nav-open', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'メニューを閉じる' : 'メニューを開く'); }; set(false); b.addEventListener('click', () => set(!root.classList.contains('nav-open'))); n.addEventListener('click', e => { if (e.target.closest('a')) set(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('nav-open')) { set(false); b.focus(); } }); };

  /* ── 「見本です。本番では〜」：data-demo="tel|ig|map|line|mail|cal"（data-say で文を替える） ── */
  const SAY = { tel: '見本です。本番では、ここからそのまま電話がかかります。', ig: '見本です。本番では、お店のInstagramが開きます。', map: '見本です。本番では、Googleマップの道案内が開きます。', line: '見本です。本番では、お店のLINEが開きます。', mail: '見本です。本番では、お店へメールが届きます。', web: '見本です。本番では、そのページが開きます。' };
  let tt; K.toast = (s, ms = 3600) => { let t = $('.toast:not(dialog .toast)'); const host = $('dialog[open]') || D.body; if (!t || t.parentElement !== host) { if (t) t.remove(); t = el('<p class="toast" role="status"></p>'); host.append(t); t.offsetWidth; } t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
  D.addEventListener('click', e => { const a = e.target.closest('[data-demo]'); if (!a) return; e.preventDefault(); K.toast(a.dataset.say || SAY[a.dataset.demo] || SAY.web); });

  /* ── フォーム：入れる → 確かめる → 終わり。どこにも送らない ──
     <form data-form> の中に .fm-in（入れる）.fm-ck（確かめる。中に <dl>）.fm-ok（終わり）。
     1つの欄＝<div class="f" data-name="お名前"> の中に input など。必ず要る欄は data-req（選ぶ欄も同じ）。誤りの文は data-err か、決まり文 */
  K.value = f => { if (f.dataset.v !== undefined) return f.dataset.v; const out = []; $$('input,select,textarea', f).forEach(c => { if (c.disabled || c.closest('[hidden]') && !f.hidden && c.type !== 'hidden') return; if (c.type === 'radio' || c.type === 'checkbox') { if (c.checked) out.push(c.dataset.v || (c.closest('label') ? c.closest('label').textContent.trim().replace(/\s+/g, ' ') : c.value)); } else if (c.tagName === 'SELECT') { if (c.value) out.push(c.selectedOptions[0].textContent.trim()); } else if (c.value.trim()) out.push(c.value.trim() + (c.dataset.unit || '')); }); return out.join(f.dataset.join || '、'); };
  K.check = f => {
    const v = K.value(f), c = $('input:not([type=hidden]),select,textarea', f), name = f.dataset.name || ''; let msg = '';
    if (f.hasAttribute('data-req') && !v) msg = f.dataset.err || name + (c && /^(text|tel|email|)$/.test(c.type) || c && c.tagName === 'TEXTAREA' ? 'を入れてください' : 'を選んでください');
    else if (v && c && c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'メールの形が正しくないようです';
    else if (v && c && c.type === 'tel' && !/^0\d{9,10}$/.test(v.replace(/[-\s()ー－]/g, '').replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 65248)))) msg = '電話番号は、0から始まる10けたか11けたで入れてください';
    let p = $('.f-err', f); if (!p) { p = el('<p class="f-err" role="alert"></p>'); p.id = 'e' + Math.random().toString(36).slice(2, 8); f.append(p); }
    p.textContent = msg; f.classList.toggle('bad', !!msg); $$('input,select,textarea', f).forEach(x => { if (msg) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', p.id); } else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); } }); return !msg;
  };
  K.fields = form => $$('.f[data-name]', form).filter(f => !f.closest('[hidden]'));
  K.form = (form, o = {}) => {
    const box = { in: $('.fm-in', form), ck: $('.fm-ck', form), ok: $('.fm-ok', form) }, go = s => { for (const k in box) if (box[k]) box[k].hidden = k !== s; form.dataset.step = s; if (o.step) o.step(s); const y = form.getBoundingClientRect().top + scrollY - (parseInt(getComputedStyle(root).scrollPaddingTop) || 0) - 16; if (Math.abs(scrollY - y) > 40) scrollTo({ top: y, behavior: 'instant' }); const h = box[s] && $('h2,h3,[data-focus]', box[s]); if (h && s !== 'in') { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } };
    form.noValidate = true; form.dataset.step = 'in';
    /* 送る押しボタンの上に、いつも書く */
    const sd = $('[data-send]', form), wr = sd && (sd.parentElement === box.ck ? sd : sd.parentElement); if (wr && !$('.fm-note', form)) wr.before(el('<p class="fm-note">見本なので、送信も保存もされません。</p>'));
    form.addEventListener('submit', e => { e.preventDefault(); if (form.dataset.step !== 'in') return; const bad = K.fields(box.in).filter(f => !K.check(f)); if (o.valid && !o.valid(bad)) return; if (bad.length) { const c = $('input:not([type=hidden]),select,textarea,button', bad[0]); bad[0].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); if (c) c.focus({ preventScroll: true }); return; } const dl = $('dl', box.ck); dl.replaceChildren(...K.fields(box.in).map(f => [f.dataset.name, K.value(f)]).concat(o.extra ? o.extra() : []).filter(x => x[1]).flatMap(([a, b]) => { const t = D.createElement('dt'), d = D.createElement('dd'); t.textContent = a; d.textContent = b; d.style.whiteSpace = 'pre-line'; return [t, d]; })); go('ck'); });
    form.addEventListener('input', e => { const f = e.target.closest('.f'); if (f && f.classList.contains('bad')) K.check(f); });
    form.addEventListener('change', e => { const f = e.target.closest('.f'); if (f && f.classList.contains('bad')) K.check(f); });
    form.addEventListener('click', e => { if (e.target.closest('[data-back]')) go('in'); const s = e.target.closest('[data-send]'); if (s) { s.disabled = true; setTimeout(() => { s.disabled = false; if (o.done) o.done(); go('ok'); form.reset(); $$('.f', form).forEach(f => f.classList.remove('bad')); }, calm ? 0 : 650); } });
    return { go };
  };

  /* ── はじめる ── */
  K.start = (o = {}) => { K.menu(); K.lightbox(); $$('.flow').forEach(f => K.flow(f, +f.dataset.px || o.px || 44)); K.reveal(); $$('form[data-form]').forEach(f => { if (!f.hasAttribute('data-own')) K.form(f); }); return K.loader(o.min, o.max); };
})();
