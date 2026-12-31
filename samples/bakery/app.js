/* パン屋 ヒネモス。棚・引き出し・焼き上がりの案内板・今月のパン・取り置きのかご */
(function () {
  'use strict';
  const K = window.Kit, { $, $$, el } = K, D = document;

  /* ── 店の中身 ── */
  const PAN = { shoku: ['湯種食パン', 480, '8:30'], campagne: ['カンパーニュ', 650, '10:00'], baguette: ['バゲット', 380, '10:00'], croissant: ['クロワッサン', 280, '7:00'], shio: ['塩パン', 180, '7:00'], curry: ['牛すじカレーパン', 320, '11:30'], an: ['あんぱん', 240, '13:00'], cream: ['クリームパン', 260, '13:00'] };
  const MON = [null,
    ['ガレット・デ・ロワ', 2800, '1台（直径20cm）', 'アーモンドクリームのパイ。切り分けて、中から小さな陶器の人形が出た人が、その日の王さまです。'],
    ['パン・オ・ショコラ', 320, '1個', '少し苦いチョコレートを2本。あたためると、中でとけます。'],
    ['桜あんぱん', 260, '1個', '塩漬けの桜の花と、桜の葉を混ぜたあん。3月のあいだだけ焼きます。'],
    ['いちごのデニッシュ', 420, '1個', '朝つみのいちごを、その日のうちに。カスタードの上に山盛りです。'],
    ['よもぎあんぱん', 260, '1個', '春につんだよもぎを生地に練りこみ、粒あんを包みました。'],
    ['さくらんぼのデニッシュ', 440, '1個', '種をぬいたさくらんぼを、たっぷり。1日12個だけ焼きます。'],
    ['焼きとうもろこしのフォカッチャ', 340, '1切れ', 'ゆでずに焼いて、甘みをとじこめたとうもろこし。トマトのスープと一緒に。'],
    ['夏野菜のパン', 380, '1個', 'トマト、なす、ズッキーニ。近くの畑の野菜を、チーズと一緒に焼きます。'],
    ['さつまいものパン', 280, '1個', '蒸したさつまいもを、皮ごとごろごろ。黒ごまの香りです。'],
    ['栗のデニッシュ', 460, '1個', '渋皮煮の栗を、まるごと1つ。栗のクリームをしぼりました。'],
    ['いちじくとくるみのカンパーニュ', 520, '半分', '赤ワインにつけたいちじくと、くるみ。うすく切って、チーズと。'],
    ['シュトレン', 2400, '1本', 'ひと月ねかせてから店に出します。うすく切って、少しずつ。2週間おいしく食べられます。']];
  const BAKE = [['7:00', 'クロワッサン', ['croissant', 'shio']], ['8:30', '湯種食パン', ['shoku']], ['10:00', 'バゲット', ['baguette', 'campagne']], ['11:30', 'カレーパン', ['curry']], ['13:00', 'あんぱん', ['an', 'cream']], ['14:30', '今月のパン', ['m']], ['16:00', 'おまけパン', ['shio', 'an']]].map(([t, n, p]) => ({ t, n, p, m: K.mins(t) }));
  const OPEN = 420, CLOSE = 1020, LAST = 960;                                   // 7:00〜17:00。取り置きの受け取りは16:30まで
  const isOff = d => d.getDay() === 3 || (d.getDay() === 4 && Math.ceil(d.getDate() / 7) === 2);   // 水曜・第2木曜
  const nowM = () => { const n = K.now(); return n.getHours() * 60 + n.getMinutes(); };
  const nextDay = (from = 0) => { for (let i = from; i < 20; i++) if (!isOff(K.day(i))) return i; return from; };
  /* 今日まだ受け取れるか。だめなら次の営業日 */
  const first = () => !isOff(K.day()) && nowM() < LAST ? 0 : nextDay(1);
  const item = id => id[0] === 'm' ? { id, n: MON[+id.slice(1)][0], y: MON[+id.slice(1)][1], t: '14:30', m: 870, mon: +id.slice(1), img: `images/m${id.slice(1).padStart(2, '0')}.webp` } : { id, n: PAN[id][0], y: PAN[id][1], t: PAN[id][2], m: K.mins(PAN[id][2]), img: `images/b-${id}-w.webp` };

  /* ── 取り置きのかご（選んだパンと数だけ。タブを閉じると消える） ── */
  const cart = { all: () => K.keep('bakery-cart') || {}, get: id => cart.all()[id] || 0, set(id, n) { const c = cart.all(); n = Math.max(0, Math.min(20, n)); if (n) c[id] = n; else delete c[id]; K.keep('bakery-cart', c); cart.show(); D.dispatchEvent(new CustomEvent('cart', { detail: id })); }, clear() { K.keep('bakery-cart', null); cart.show(); D.dispatchEvent(new CustomEvent('cart')); }, sum: () => Object.values(cart.all()).reduce((a, b) => a + b, 0), show() { const n = cart.sum(); $$('.kazu').forEach(k => { k.hidden = !n; k.textContent = n; k.setAttribute('aria-label', n + '個'); }); } };

  /* ── めくれる札 ── */
  const flap = (e, to, { via = [], wait = 0 } = {}) => {
    if (!e || e.dataset.to === (to = String(to))) return; const same = !e.dataset.to && e.textContent === to && !via.length; e.dataset.to = to;
    if (same) return; if (K.calm) { e.textContent = to; return; }
    const seq = via.concat(to); let i = 0, at = e.dataset.at || e.textContent;
    const step = () => { if (e.dataset.to !== to) return; const b = seq[i++]; e.replaceChildren(D.createTextNode(b), ...[['fo', at], ['ft1', at], ['fb1', b]].map(([c, s]) => { const x = D.createElement('i'); x.className = c; x.textContent = s; x.setAttribute('aria-hidden', 'true'); return x; })); at = e.dataset.at = b; setTimeout(() => { if (e.dataset.to !== to) return; if (i < seq.length) step(); else { e.textContent = to; delete e.dataset.at; } }, 160); };
    setTimeout(step, wait);
  };
  const names = BAKE.map(b => b.n), some = n => Array.from({ length: n }, (_, i) => names[(i * 3 + 1) % names.length]);

  /* ── つぎの焼き上がり ── */
  const coming = () => { const out = [], m = nowM(); for (let i = 0; i < 20 && out.length < 2; i++) { if (isOff(K.day(i))) continue; for (const b of BAKE) if ((i || b.m > m) && out.length < 2) out.push({ ...b, i, left: i ? null : b.m - m }); } return out; };
  const rest = c => c.i === 0 ? (c.left < 100 ? 'あと' + c.left + '分' : 'きょう') : c.i === 1 ? 'あした' : c.i === 2 ? 'あさって' : K.md(K.day(c.i));
  let turn = 0;
  const strip = () => { const c = coming()[turn % 2]; if (!c) return; const l = $('.obi-l'); if (l) l.firstChild.textContent = turn % 2 ? 'あとの' : 'つぎの'; flap($('.obi .nx-t'), c.t); flap($('.obi .nx-n'), c.n, { via: K.calm ? [] : some(2).filter(x => x !== c.n), wait: 60 }); flap($('.obi .nx-r'), rest(c), { wait: 120 }); const s = $('.shita .nx-t'); if (s) s.textContent = coming()[0].t; };

  window.Hine = { PAN, MON, BAKE, OPEN, CLOSE, LAST, isOff, nowM, nextDay, first, item, cart, flap };
  cart.show(); strip(); if (!K.calm) setInterval(() => { turn++; strip(); }, 7000); else setInterval(strip, 30000);

  /* ── 棚：押すと割れて、その段のすぐ下に引き出し ── */
  const tana = $('#tana');
  if (tana) {
    const cells = $$('.pan', tana); cells.forEach((c, i) => c.style.setProperty('--i', i));
    const dial = m => { const a = m / 5 * 300 * Math.PI / 180, x = 50 + 40 * Math.sin(a), y = 50 - 40 * Math.cos(a), tk = [0, 1, 2, 3, 4, 5].map(i => { const r = i * Math.PI / 3; return `<path d="M${50 + 40 * Math.sin(r)} ${50 - 40 * Math.cos(r)}L${50 + 33 * Math.sin(r)} ${50 - 33 * Math.cos(r)}"/>`; }).join(''); return m ? `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#4a2a16"/><circle cx="50" cy="50" r="40" fill="#fff"/><path d="M50 50V10A40 40 0 ${m > 3 ? 1 : 0} 1 ${x} ${y}Z" fill="#ffcf3f"/><g stroke="#4a2a16" stroke-width="3">${tk}</g><path d="M50 50L${50 + 27 * Math.sin(a)} ${50 - 27 * Math.cos(a)}" stroke="#4a2a16" stroke-width="7"/><circle cx="50" cy="50" r="7" fill="#4a2a16"/></svg>` : '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#4a2a16" d="M22 4h56v92H22z"/><path fill="#fff" d="M28 10h44v24H28zM28 40h44v50H28z"/><path fill="#4a2a16" d="M60 18h6v10h-6zM60 47h6v18h-6z"/></svg>'; };
    $$('.dial', tana).forEach(d => { d.innerHTML = dial(+d.dataset.m); });
    const hiki = el('<li class="hiki"><div class="hiki-o"><div class="hiki-in"><div class="hiki-c"></div><button type="button" class="hiki-x">とじる</button></div></div></li>'), box = $('.hiki-c', hiki); let cur = null;
    const go = id => { const n = cart.get(id), p = $('.dt-go', box); if (!p) return; p.innerHTML = n ? `<span class="nin"><button type="button" data-n="-1" aria-label="1つへらす">−</button><output>${n}個</output><button type="button" data-n="1" aria-label="1つふやす">＋</button></span><a class="btn" href="torioki.html">取り置きのページへ</a>` : '<button type="button" class="btn" data-n="1">取り置きに入れる</button>'; };
    const when = id => { const c = item(id), m = nowM(), i = nextDay(), today = i === 0 && m < CLOSE; return !today ? (i === 1 || (i === 0 && nextDay(1) === 1) ? 'つぎは、あしたの' + c.t : 'つぎは、' + K.md(K.day(i || nextDay(1)))) : m < c.m ? 'あと' + (c.m - m >= 60 ? Math.floor((c.m - m) / 60) + '時間' + ((c.m - m) % 60 ? (c.m - m) % 60 + '分' : '') : c.m - m + '分') : m < c.m + 30 ? '焼きたてです' : 'きょうの分が焼けています'; };
    /* 断面の絵の用意ができてから入れ替える（一瞬、何も無くなるのを防ぐ） */
    const ware = li => { const i = $('.cut', li), go = () => { if (cur === li && li.classList.contains('on')) li.classList.add('wa'); }; Promise.race([i.decode ? i.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 400))]).then(go); };
    const shut = () => { if (!cur) return; cur.classList.remove('on', 'wa'); cur.classList.add('off'); $('.pan-b', cur).setAttribute('aria-expanded', 'false'); $('.dt-keep', cur)?.remove(); const d = $('.dt', box); if (d) cur.append(d); cur = null; };
    const open = li => {
      const y0 = li.getBoundingClientRect().top; shut(); hiki.classList.remove('on'); hiki.remove();
      const top = li.offsetTop; let last = li; for (let n = li.nextElementSibling; n && Math.abs(n.offsetTop - top) < 6; n = n.nextElementSibling) last = n;
      cur = li; li.classList.remove('off'); li.classList.add('on'); ware(li); $('.pan-b', li).setAttribute('aria-expanded', 'true');
      box.replaceChildren($('.dt', li)); go(li.dataset.p); $('.yo', box).textContent = when(li.dataset.p); last.after(hiki);
      const d = li.getBoundingClientRect().top - y0; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' });
      hiki.offsetHeight; hiki.classList.add('on');
      setTimeout(() => { const b = hiki.getBoundingClientRect(), top = Math.min($('.pan-b', li).getBoundingClientRect().top, $('.cut', li).getBoundingClientRect().top), foot = innerWidth < 820 ? 84 : 12, head = innerWidth < 820 ? 6 : 70, over = b.bottom - (innerHeight - foot); if (over > 0) scrollBy({ top: Math.min(over, top - head), behavior: K.calm ? 'auto' : 'smooth' }); }, K.calm ? 0 : 380);
    };
    tana.addEventListener('click', e => {
      if (e.target.closest('.hiki-x')) { const b = cur && $('.pan-b', cur); hiki.classList.remove('on'); setTimeout(() => { if (!hiki.classList.contains('on')) { shut(); hiki.remove(); } }, K.calm ? 0 : 340); if (b && K.keys) b.focus(); return; }
      const n = e.target.closest('[data-n]'); if (n && cur) { const id = cur.dataset.p, was = cart.get(id); cart.set(id, was + +n.dataset.n); if (+n.dataset.n > 0) fly($('.whl', cur)); go(id); const f = $(`[data-n="${n.dataset.n}"]`, box) || $('[data-n]', box); if (f && K.keys) f.focus(); return; }
      const b = e.target.closest('.pan-b'); if (!b) return; const li = b.parentElement;
      if (li === cur) { hiki.classList.remove('on'); setTimeout(() => { if (!hiki.classList.contains('on')) { shut(); hiki.remove(); } }, K.calm ? 0 : 340); cur.classList.remove('on', 'wa'); cur.classList.add('off'); b.setAttribute('aria-expanded', 'false'); } else open(li);
    });
    /* 向きや幅が変わると段の区切りが変わるので、いったん閉じる */
    let w = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - w) > 8) { w = innerWidth; if (cur) { hiki.classList.remove('on'); shut(); hiki.remove(); } } });
    const fresh = () => { const m = nowM(), on = !isOff(K.day()); cells.forEach(c => { const t = K.mins(PAN[c.dataset.p][2]); c.toggleAttribute('data-now', on && m >= t && m < t + 30); }); }; fresh(); setInterval(fresh, 30000);
    addEventListener('load', () => setTimeout(() => $$('.cut', tana).forEach(i => i.decode && i.decode().catch(() => {})), 1200));
    const id = location.hash.slice(3); if (location.hash.startsWith('#p-') && PAN[id]) setTimeout(() => open($('#p-' + id)), 300);
  }
  /* 入れたパンが、取り置きの所へ飛ぶ */
  const fly = im => { if (K.calm || !im || !im.animate) return; const to = $$('.obi-go,.shita a[href^="torioki"]').find(a => a.offsetParent || getComputedStyle(a).position === 'fixed' || a.getClientRects().length), a = im.getBoundingClientRect(); if (!to || !a.width) return; const b = to.getBoundingClientRect(), c = im.cloneNode(); c.removeAttribute('class'); Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: 'auto', maxWidth: 'none', zIndex: 80, pointerEvents: 'none', opacity: 1 }); D.body.append(c); const k = Math.min(.3, 46 / a.width); c.animate([{ transform: 'none' }, { transform: `translate(${(b.left + b.width / 2 - a.left - a.width / 2) * .5}px,${Math.min(0, b.top - a.top) * .5 - 60}px) scale(.62)`, offset: .45 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${k})`, opacity: .9 }], { duration: 520, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = () => c.remove(); };

  /* ── 焼き上がりの案内板 ── */
  const rows = $('#rows');
  if (rows) {
    const li = $$('li', rows), jkp = $('#jkp'), st = i => $('.fl-s', li[i]); let sel = -1, touched = false, seen = false;
    const CM = { shoku: [21.27, 638, 492], campagne: [22.77, 683, 583], baguette: [46.29, 1296, 257], croissant: [18.47, 554, 265], shio: [17.47, 524, 289], curry: [18.27, 548, 291], an: [16.63, 499, 305], cream: [18.27, 548, 318] };
    const pick = i => { if (i === sel) return; sel = i; $$('button', rows).forEach((b, j) => b.setAttribute('aria-pressed', i === j)); jkp.innerHTML = BAKE[i].p.map(id => { if (id === 'm') { const m = K.day(first()).getMonth() + 1; return `<img src="images/m${String(m).padStart(2, '0')}.webp" alt="" style="--cw:24">`; } const [c, w, h] = CM[id]; return `<img src="images/b-${id}-w.webp" width="${w}" height="${h}" alt="" style="--cw:${c}">`; }).join(''); };
    const draw = () => {
      const m = nowM(), today = !isOff(K.day()) && m < CLOSE, i0 = today ? 0 : nextDay(1), d = K.day(i0);
      $('#banday').textContent = (today ? 'きょう ' : i0 === 1 ? 'あした ' : 'つぎの営業日 ') + K.mdw(d); const y = $('#bany'), yt = isOff(K.day()) ? 'きょうは休みです' : m >= CLOSE ? 'きょうの分は終わりました' : ''; y.hidden = !yt; if (yt) y.textContent = yt; $('#banow').hidden = false; const h = K.now(); flap($('#banow .fl'), h.getHours() + ':' + String(h.getMinutes()).padStart(2, '0'));
      let nx = -1; BAKE.forEach((b, i) => { const past = today && m >= b.m + 30, now = today && m >= b.m && m < b.m + 30, next = nx < 0 && !past && !now; if (next) nx = i; li[i].className = past ? 'past' : now ? 'now' : next ? 'next' : ''; const s = past ? '焼けました' : now ? '焼きたて' : next ? (today ? (b.m - m < 100 ? 'あと' + (b.m - m) + '分' : 'つぎ') : 'つぎ') : ''; if (seen) flap(st(i), s, { via: s && !st(i).textContent ? ['じゅんび中'] : [], wait: i * 60 }); else st(i).textContent = ''; });
      if (!touched) { const n = li.findIndex(x => x.className === 'now'); pick(n >= 0 ? n : nx >= 0 ? nx : BAKE.length - 1); }
    };
    draw(); setInterval(draw, 20000);
    K.see($('#ban'), () => { if (seen) return; seen = true; if (!K.calm) li.forEach((x, i) => { const n = $('.fl-n', x), t = n.textContent; n.dataset.to = ''; flap(n, t, { via: some(3).slice(0, 2), wait: i * 60 }); }); draw(); }, { th: .25 });
    rows.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; touched = true; pick(li.indexOf(b.parentElement)); });
  }

  /* ── 今月のパン ── */
  const tkm = $('#tkm');
  if (tkm) {
    const m0 = K.day(first()).getMonth() + 1; let m = 0;
    const show = (k, pop) => { m = k; const [n, y, u, s] = MON[k], im = $('#tki'); $('#tkn').textContent = k; im.parentElement.classList.toggle('two', k > 9); im.src = `images/m${String(k).padStart(2, '0')}.webp`; im.removeAttribute('width'); im.removeAttribute('height'); im.alt = n; if (pop) { im.classList.remove('pop'); im.offsetWidth; im.classList.add('pop'); }
      $('#tkt').innerHTML = `<h3>${n}</h3><p class="tk-y"><b>${K.yen(y)}円</b><span>${u}</span></p><p>${s}</p><div class="tk-go"></div>`; go(); $$('button', tkm).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === k)); };
    const go = () => { const id = 'm' + m, n = cart.get(id); $('.tk-go').innerHTML = m !== m0 ? `<p class="tk-w">${m}月になると店に並びます</p>` : n ? `<span class="nin"><button type="button" data-n="-1" aria-label="1つへらす">−</button><output>${n}個</output><button type="button" data-n="1" aria-label="1つふやす">＋</button></span><a class="btn" href="torioki.html">取り置きのページへ</a>` : '<button type="button" class="btn" data-n="1">取り置きに入れる</button>'; };
    tkm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const y = b.getBoundingClientRect().top; show(+b.dataset.m, true); const d = b.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); });
    $('#tk').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const id = 'm' + m; cart.set(id, cart.get(id) + +b.dataset.n); if (+b.dataset.n > 0) fly($('#tki')); go(); });
    show(m0); K.see($('#tk'), () => $$('img', tkm).forEach(i => { i.loading = 'eager'; }), { th: 0, margin: '400px 0px' });
  }

  /* ── できるまで：見えたら時刻がめくれる ── */
  K.see('.dk .fl', e => { const t = e.dataset.to; if (!K.calm) { e.dataset.to = ''; flap(e, t, { via: ['0:00', '2:15'] }); } }, { th: .6 });

  /* ── いま・今月の休み ── */
  const ima = $('#ima');
  if (ima) {
    const day = [['7:00', '17:00']], s = K.hours([day, day, day, day, day, day, day], isOff); const t = s.open ? `あいています<br>17:00まで` : s.in === 0 ? '開店前です<br>7:00から' : `きょうは${isOff(K.day()) ? '休みです' : '閉店しました'}<br>つぎは${s.in === 1 ? 'あした' : K.mdw(s.date)}の7:00から`; ima.innerHTML = `<b>${t}</b>`;
    const n = K.now(), last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), left = []; for (let i = n.getDate(); i <= last; i++) { const d = new Date(n.getFullYear(), n.getMonth(), i); if (isOff(d)) left.push(i); }
    const mo = n.getMonth() + 1; let list = left, k = mo; if (!left.length) { k = mo % 12 + 1; const nn = new Date(n.getFullYear(), n.getMonth() + 1, 1), l2 = new Date(nn.getFullYear(), nn.getMonth() + 1, 0).getDate(); list = []; for (let i = 1; i <= l2; i++) if (isOff(new Date(nn.getFullYear(), nn.getMonth(), i))) list.push(i); }
    $('#yasumi').innerHTML = `水曜・第2木曜<br>${k}月は ${list.map(x => x + '日').join('・')}`;
  }
  if ($("#top")) K.start({ min: 1000, max: 2600 });
})();
