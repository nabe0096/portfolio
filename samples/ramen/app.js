/* 麺屋 黒鐵 — 最初のページの動き（どんぶり・湯気・券売機・混み具合・募集の計算）。共通の部品は kit.js */
(function () {
  'use strict';
  const K = window.Kit, { $, $$, el, calm } = K, root = document.documentElement;
  const DAY = [['11:00', '15:00'], ['18:00', '21:00']], WEEK = [DAY, DAY, DAY, [], DAY, DAY, DAY], NOW = K.now(), H = K.hours(WEEK);
  const hm = d => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  const dayWord = n => n === 0 ? '今日' : n === 1 ? 'あす' : K.mdw(K.day(n));

  /* ── 営業中の灯り（右の板・混み具合の欄） ── */
  const st = H.open ? ['営業中', H.until + 'まで'] : [H.in === 0 ? '準備中' : NOW.getDay() === 3 ? 'お休み' : '本日終了', dayWord(H.in) + ' ' + H.next + 'から'];
  const lamp = $('#lamp'); if (lamp) { lamp.innerHTML = `<span class="dot${H.open ? ' on' : ''}"></span>${st[0]}`; lamp.classList.toggle('on', H.open); }
  $('#open').innerHTML = `<b><span class="dot${H.open ? ' on' : ''}"></span>${st[0]}</b><span>${st[1]}</span>`;

  /* ── どんぶり：スクロールの進みで、回りながら真ん中へ。止まってから具の名前が出る ── */
  const cur = { x: 0, y: 0, d: 0 };
  (function stage() {
    const one = $('.one'), stg = $('.stg'), bowl = $('.bowl'), nm = $('.nm'), nr = $('.nm-r'), ln = $('.ln'), lis = $$('.gu li');
    const at = () => { cur.d = bowl.offsetWidth; cur.x = bowl.offsetLeft + cur.d / 2; cur.y = bowl.offsetTop + cur.d / 2; };
    if (calm) { at(); return; }
    const R0 = 118, q = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))), ez = t => .5 - Math.cos(Math.PI * t) / 2, by = c => lis.find(l => l.classList.contains(c));
    const LY = { g1: -.72, g2: -.08, g3: .6, g4: -.6, g5: -.17, g6: .23, g7: .66 };
    let W, Hh, A, B, run, p = 0, to = 0, on = false, lines = [];
    const fit = () => {
      bowl.style.transform = 'none'; at(); A = { ...cur }; W = stg.clientWidth; Hh = stg.clientHeight; run = one.offsetHeight - Hh;
      const cs = getComputedStyle(root), hd = parseInt(cs.getPropertyValue('--head')) || 0, ft = parseInt(cs.getPropertyValue('--foot')) || 0, av = Hh - hd - ft, wide = W > av * 1.05, NS = 'http://www.w3.org/2000/svg';
      ln.setAttribute('viewBox', `0 0 ${W} ${Hh}`); ln.replaceChildren(); lines = [];
      const put = (li, x, y, pts, i) => {
        li.style.left = x + 'px'; li.style.top = y + 'px'; const g = document.createElementNS(NS, 'g'), dd = 'M' + pts.map(a => a.map(v => v.toFixed(1)).join(' ')).join('L');
        g.innerHTML = `<path class="u" pathLength="1" d="${dd}"/><path pathLength="1" d="${dd}"/><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="8"/><circle class="c" cx="${pts[0][0]}" cy="${pts[0][1]}" r="3.5"/>`; ln.append(g); lines.push({ li, g, ps: [...g.querySelectorAll('path')], cs: [...g.querySelectorAll('circle')], i });
      };
      if (wide) {
        const d = Math.min(av * .82, W * .52); B = { d, x: W / 2, y: hd + av / 2 }; const gap = Math.min(70, Math.max(18, W * .045)), lw = Math.min(250, (W - d) / 2 - gap - 14);
        ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'].forEach((c, i) => { const li = by(c), L = i < 3, [a, b] = li.dataset.p.split(',').map(Number); li.className = c + (L ? ' l' : ' r'); li.style.setProperty('--lw', lw + 'px'); const ax = B.x + a * d / 2, ay = B.y + b * d / 2, ly = B.y + LY[c] * d / 2, e = L ? B.x - d / 2 - gap : B.x + d / 2 + gap, s = L ? -1 : 1, bx = ax + s * Math.min(Math.abs(ay - ly), Math.abs(e - ax)); const h = li.offsetHeight; put(li, L ? e - 14 - lw : e + 14, ly - Math.min(h / 2, h * .36), [[ax, ay], [bx, ly], [e, ly]], i); });
      } else {
        const t = ['g1', 'g5', 'g4'], b = ['g2', 'g3', 'g7', 'g6'], m = W < 500 ? 8 : W * .06; let ht = 0, hb = 0;
        [[t, 3], [b, 4]].forEach(([s, n]) => s.forEach(c => { const li = by(c); li.className = c + ' c'; li.style.setProperty('--lw', (W - m * 2) / n - 4 + 'px'); })); t.forEach(c => { ht = Math.max(ht, by(c).offsetHeight); }); b.forEach(c => { hb = Math.max(hb, by(c).offsetHeight); });
        const g = Math.max(20, Math.min(46, av * .05)), d = Math.min(W * .93, av - ht - hb - g * 2 - 24), top = hd + (av - (ht + hb + g * 2 + d)) / 2; B = { d, x: W / 2, y: top + ht + g + d / 2 };
        t.forEach((c, i) => { const li = by(c), [a, k] = li.dataset.s.split(',').map(Number), w = (W - m * 2) / 3, cx = m + w * (i + .5), ax = B.x + a * d / 2, ay = B.y + k * d / 2, y0 = top + ht + 6; put(li, cx - w / 2 + 2, top + ht - li.offsetHeight, [[ax, ay], [cx, Math.max(y0, ay - Math.abs(ax - cx))], [cx, y0]], i); });
        b.forEach((c, i) => { const li = by(c), [a, k] = li.dataset.s.split(',').map(Number), w = (W - m * 2) / 4, cx = m + w * (i + .5), ax = B.x + a * d / 2, ay = B.y + k * d / 2, y0 = B.y + d / 2 + g - 6; put(li, cx - w / 2 + 2, B.y + d / 2 + g, [[ax, ay], [cx, Math.min(y0, ay + Math.abs(ax - cx))], [cx, y0]], i + 3); });
      }
      goal(); p = to; draw();
    };
    const draw = () => {
      const t = ez(q(p, 0, .56)), s = 1 + (B.d / A.d - 1) * t; cur.x = A.x + (B.x - A.x) * t; cur.y = A.y + (B.y - A.y) * t; cur.d = A.d * s;
      bowl.style.transform = `translate3d(${(cur.x - A.x).toFixed(2)}px,${(cur.y - A.y).toFixed(2)}px,0) rotate(${(R0 * (1 - t)).toFixed(3)}deg) scale(${s.toFixed(5)})`;
      const o = 1 - q(p, .08, .38); nm.style.opacity = nr.style.opacity = o; nm.style.transform = nr.style.transform = `translate3d(${(-60 * (1 - o)).toFixed(1)}px,0,0)`;
      lines.forEach(l => { const k = q(p, .57 + l.i * .016, .69 + l.i * .016), z = 1 - k; l.ps.forEach(e => { e.style.strokeDasharray = 1; e.style.strokeDashoffset = z; }); l.cs.forEach(e => { e.style.opacity = q(k, 0, .2); }); l.li.style.opacity = q(k, .55, 1); });
    };
    const goal = () => { to = Math.min(1, Math.max(0, -one.getBoundingClientRect().top / run)); };
    const loop = () => { const d = to - p; p = Math.abs(d) < .0006 ? to : p + d * .2; draw(); if (p !== to) requestAnimationFrame(loop); else on = false; };
    addEventListener('scroll', () => { goal(); if (!on && p !== to) { on = true; requestAnimationFrame(loop); } }, { passive: true });
    let rw = 0, rh = 0; const re = () => { if (Math.abs(innerWidth - rw) < 1 && Math.abs(stg.clientHeight - rh) < 1) return; rw = innerWidth; rh = stg.clientHeight; fit(); }; re(); addEventListener('resize', re); if (document.fonts) document.fonts.ready.then(fit);
  })();

  /* ── 湯気：小さい絵を大きくのばして、うすく重ねるだけ（見えている間だけ動かす） ── */
  (function steam() {
    const c = $('.stm'); if (calm || !c) return; const g = c.getContext('2d'), S = .4; let w = 0, h = 0, live = false, last = 0, T = 0;
    const sp = document.createElement('canvas'); sp.width = sp.height = 96; const x = sp.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48); gr.addColorStop(0, 'rgba(255,248,236,1)'); gr.addColorStop(.4, 'rgba(255,248,236,.42)'); gr.addColorStop(1, 'rgba(255,248,236,0)'); x.fillStyle = gr; x.fillRect(0, 0, 96, 96);
    /* 1本の湯気＝うすい丸を、ゆらぐ線の上に並べた物。生まれて、のびて、消える */
    const WX = [-.27, .02, .25, -.1, .14, -.36, .34], WY = [.1, -.02, .14, .26, -.2, -.14, -.1], ws = WX.map((v, i) => ({ x: v, y: WY[i], z: 6.5 + i % 3 * 1.7, t: i * 2.3, k: i * 1.9 })), M = 26;
    const size = () => { w = c.width = Math.round(c.clientWidth * S); h = c.height = Math.round(c.clientHeight * S); };
    const tick = now => {
      if (!live) return; requestAnimationFrame(tick); if (now - last < 32) return; const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; g.clearRect(0, 0, w, h); const D = cur.d * S;
      ws.forEach(o => {
        const f = ((T + o.t) % o.z) / o.z, life = Math.sin(Math.PI * f), len = .2 + .42 * f;
        for (let i = 0; i < M; i++) { const u = i / (M - 1), sw = (.012 + u * .085) * Math.sin(o.k + u * 5.2 - T * 1.05) + u * .05 * Math.sin(o.k * 2 + T * .35), r = (.022 + u * .062) * D; g.globalAlpha = life * Math.sin(Math.PI * Math.min(1, u * 1.04 + .06)) * .075; g.drawImage(sp, cur.x * S + (o.x + sw) * D - r, cur.y * S + (o.y - u * len - f * .1) * D - r * 1.3, r * 2, r * 2.6); }
      });
    };
    size(); addEventListener('resize', size); new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe($('.stg'));
  })();

  /* ── 券売機 ── */
  (function machine() {
    const mc = $('#mc'), sel = new Map(), msg = $('#ledt'), yen = $('#ledy'), go = $('#go'), bill = $('.bill', mc), tray = $('#tray'), tt = $('#tt'), barr = $('.bar-r'), RA = ['豚骨醤油ラーメン', '焼豚ラーメン', '辛味噌ラーメン'];
    let last = null, busy = false, shown = 0, raf = 0;
    const sum = () => [...sel].reduce((a, [k, n]) => a + k.dataset.y * n, 0);
    const count = v => { cancelAnimationFrame(raf); const a = shown, t0 = performance.now(); if (calm) { shown = v; yen.textContent = K.yen(v); return; } const f = t => { const k = Math.min(1, (t - t0) / 220); shown = Math.round(a + (v - a) * k); yen.textContent = K.yen(shown); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    const say = s => { msg.textContent = s; };
    const show = () => { const s = sum(); count(s); go.classList.toggle('lit', s > 0); barr.textContent = s ? K.yen(s) + '円　食券を出す' : '食券を買う'; };
    const clear = () => { sel.forEach((_, k) => { k.classList.remove('on'); k.setAttribute('aria-pressed', 'false'); $('em', k).textContent = ''; }); sel.clear(); show(); };
    $$('.kb:not(:disabled)', mc).forEach(k => { k.setAttribute('aria-pressed', 'false'); k.addEventListener('click', () => { if (busy) return; const n = (sel.get(k) || 0) + 1; if (n > 5) return say('5つまでです'); sel.set(k, n); k.classList.add('on'); k.setAttribute('aria-pressed', 'true'); $('em', k).textContent = n; say(k.dataset.k + (n > 1 ? ' ×' + n : '')); show(); }); });
    $('#cx').addEventListener('click', () => { if (busy) return; clear(); say('ボタンを押してください'); });
    const html = (o, big) => { const ls = big || o.items.length < 3 ? o.items : o.items.slice(0, 1).concat([['ほか ' + (o.items.length - 1) + '品', o.sum - o.items[0][1]]]); return `<span class="tk-h"><b>麺屋 黒鐵</b><i>${o.no}</i></span><span class="tk-l">${ls.map(([a, b]) => `<span><span>${a}</span><span>${K.yen(b)}円</span></span>`).join('')}</span>${o.pre ? `<span class="tk-k">${o.pre.map(s => `<span>${s}</span>`).join('')}</span>` : ''}<span class="tk-f"><span>${o.when}</span><b>${K.yen(o.sum)}円</b></span>`; };
    let now = null;
    const issue = () => {
      if (busy) return; const its = [...sel]; if (!its.length) { say('食べたい物のボタンを押してください'); return; }
      const ra = its.some(([k]) => RA.includes(k.dataset.k)); if (!ra && its.some(([k]) => k.dataset.k === '大盛')) { say('大盛は、ラーメンと一緒に'); return; }
      busy = true; go.classList.add('dn'); setTimeout(() => go.classList.remove('dn'), 160); let n = (K.keep('ramen-no') || 100 + (NOW.getHours() * 7 + NOW.getMinutes()) % 60) + 1; K.keep('ramen-no', n);
      const v = s => $(`input[name=${s}]:checked`, mc).value;
      now = { no: n, sum: sum(), items: its.map(([k, c]) => [k.dataset.k + (c > 1 ? ' ×' + c : ''), k.dataset.y * c]), pre: ra ? ['麺 ' + v('men'), '脂 ' + v('abu'), '味 ' + v('aji')] : null, when: H.open ? K.mdw(NOW) + ' ' + hm(NOW) : K.mdw(H.date) + ' ' + H.next + 'から' };
      say('お待ちください'); tt.hidden = true; tray.classList.remove('has'); bill.classList.remove('in'); bill.offsetWidth; bill.classList.add('in');
      const r = tray.getBoundingClientRect(), low = innerHeight - (innerWidth < 900 ? 64 : 0) - 14; if (r.bottom > low || r.top < 60) scrollBy({ top: r.bottom - low, behavior: calm ? 'auto' : 'smooth' });
      setTimeout(() => { tt.innerHTML = `<span class="sr">食券を大きく見る</span><span class="tk">${html(now, false)}</span>`; tt.hidden = false; tray.classList.add('has'); tt.classList.remove('out'); tt.offsetWidth; tt.classList.add('out'); say('食券を押すと大きくなります'); clear(); busy = false; }, calm ? 0 : 640);
    };
    go.addEventListener('click', issue); tt.addEventListener('click', () => { $('#tkl').innerHTML = html(now, true); K.open($('#tkd')); });
    barr.addEventListener('click', e => { if (sel.size) { e.preventDefault(); issue(); } });
    /* 店が開いていない時間は、いつ使えるかを先に出す */
    if (!H.open) say(st[1] + '使えます');
  })();

  /* ── 混み具合とスープ ── */
  (function crowd() {
    const T = ['11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'], A = [3, 6, 11, 12, 9, 6, 4, 2, 3, 6, 10, 11, 7, 3], Z = [5, 9, 13, 13, 12, 10, 7, 5, 5, 9, 12, 12, 9, 5];
    const mn = NOW.getHours() * 60 + NOW.getMinutes(), d = H.open || H.in === 0 ? NOW : H.date, V = [0, 6].includes(d.getDay()) ? Z : A, inn = H.open || H.in === 0 ? 0 : H.in;
    let i0 = 0; if (H.open) T.forEach((t, i) => { if (mn >= K.mins(t)) i0 = i; }); else if (H.in === 0) i0 = T.indexOf(H.next);
    const seat = $('#seat'), txt = $('#seatt'), OR = [2, 6, 0, 4, 7, 1, 5, 3];
    seat.innerHTML = `<div class="ct" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 97 % 360}deg"><img src="images/bowl-s.webp" width="200" height="200" alt="" loading="lazy"></i>`).join('')}</div>`;
    const bars = el('<div class="bars" role="group" aria-label="時間ごとの混み具合"></div>'), max = Math.max(...V);
    T.forEach((t, i) => { if (i === 8) bars.append(el('<span></span>')); const b = el(`<button type="button" style="--v:${Math.round(V[i] / max * 100)}" aria-label="${t}ごろ"><u></u><s>${t.endsWith(':00') ? +t.split(':')[0] + '時' : ''}</s></button>`); if (H.open && i === i0) b.classList.add('nowb'); b.addEventListener('click', () => pick(i)); bars.append(b); });
    const bs = $$('button', bars), cs = $$('.ct i', seat);
    const pick = i => { bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const n = Math.min(8, V[i]), w = V[i] - n; cs.forEach((c, k) => c.classList.toggle('f', OR.indexOf(k) < n)); txt.textContent = (H.open && i === i0 ? 'いま ' : (inn ? dayWord(inn) + ' ' : '') + T[i] + 'ごろ ') + (n < 8 ? 'あき' + (8 - n) + '席' : w ? '満席・' + w + '人待ち' : '満席'); };
    txt.after(bars); if (calm) pick(i0); else { cs.forEach(c => c.classList.remove('f')); txt.innerHTML = '&nbsp;'; K.see(seat, () => pick(i0), { th: .4 }); }
    /* スープ：開店で100%、来た人の数だけ減る。店が閉まったら次の日の分 */
    const tot = V.reduce((a, b) => a + b, 0); let used = 0; if (H.open || (H.in === 0 && mn >= 900)) T.forEach((t, i) => { used += V[i] * Math.min(1, Math.max(0, (mn - K.mins(t)) / 30)); });
    const L = Math.max(5, Math.round(100 - used / tot * 94)), top = 306 - 196 * L / 100, cap = H.open ? 'スープのこり' : H.in === 0 && mn >= 900 ? '夜の分' : (inn ? dayWord(inn) : '今日') + 'の分';
    $('#pot').innerHTML = `<svg viewBox="0 0 400 420" role="img" aria-label="${cap} ${L}パーセント"><defs><linearGradient id="pm" x1="0" x2="1"><stop offset="0" stop-color="#171513"/><stop offset=".1" stop-color="#4a453f"/><stop offset=".2" stop-color="#8d857a"/><stop offset=".3" stop-color="#4a453f"/><stop offset=".72" stop-color="#2b2825"/><stop offset=".9" stop-color="#5e574f"/><stop offset="1" stop-color="#171513"/></linearGradient><linearGradient id="pq" x1="0" x2="1"><stop offset="0" stop-color="#0b0a09" stop-opacity=".62"/><stop offset=".28" stop-color="#0b0a09" stop-opacity="0"/><stop offset=".72" stop-color="#0b0a09" stop-opacity="0"/><stop offset="1" stop-color="#0b0a09" stop-opacity=".62"/></linearGradient><clipPath id="pc"><rect x="92" y="104" width="216" height="206" rx="3"/></clipPath></defs>
      <path d="M46 150H18a8 8 0 0 0-8 8v34a8 8 0 0 0 8 8h28M354 150h28a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8h-28" fill="none" stroke="#6b645b" stroke-width="11"/>
      <path d="M44 62h312v278q0 14-14 14H58q-14 0-14-14z" fill="url(#pm)"/><path d="M36 50h328v18H36z" fill="#8d857a"/><path d="M36 50h328v5H36z" fill="#d6cfc3"/>
      <rect x="84" y="96" width="232" height="222" rx="4" fill="#0b0a09"/><g clip-path="url(#pc)"><image href="images/soup.webp" x="92" y="${top}" width="216" height="216" preserveAspectRatio="xMidYMin slice"/><rect x="92" y="${top}" width="216" height="220" fill="url(#pq)"/><path d="M92 ${top}h216v5H92z" fill="#fff4dc" opacity=".75"/></g>
      <path d="M92 153h14M92 202h22M92 251h14" stroke="#f1ece2" stroke-width="2.5"/>
      <g class="fire">${[78, 122, 166, 210, 254, 298].map((x, i) => `<path style="--k:${i * .13}s" d="M${x} 398q-4-18 12-36 16 18 12 36z" fill="#d9401c"/>`).join('')}</g><path d="M30 398h340v12H30z" fill="#4a453f"/></svg><p class="nw-l"><span>${cap}</span><b>${L}<small>%</small></b></p>`;
  })();

  /* ── 仕込み：横に送る ── */
  (function () { const l = $('.sk-l'), [a, b] = $$('.sk-a button'); if (!a) return; const step = d => l.scrollBy({ left: d * l.children[0].offsetWidth * 1.05, behavior: calm ? 'auto' : 'smooth' }), set = () => { a.disabled = l.scrollLeft < 4; b.disabled = l.scrollLeft > l.scrollWidth - l.clientWidth - 4; }; a.onclick = () => step(-1); b.onclick = () => step(1); l.addEventListener('scroll', set, { passive: true }); addEventListener('resize', set); set(); })();

  /* ── 募集：1か月でいくらになるか ── */
  (function () { const b = $('#pay2'), y = $('#payy'); let d = 3, h = 5; const set = () => { y.textContent = K.yen(Math.round(1200 * h * d * 52 / 12 / 1000) * 1000); K.keep('ramen-work', { d, h }); }; b.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; $$('button', t.parentElement).forEach(x => x.setAttribute('aria-pressed', x === t)); if (t.dataset.d) d = +t.dataset.d; else h = +t.dataset.h; set(); }); })();

  /* ── 地図の道・今いる欄・上の帯 ── */
  const way = $('#mway'); if (!calm) { way.setAttribute('pathLength', 1); way.style.cssText = 'stroke-dasharray:1;stroke-dashoffset:1'; K.see(way.closest('svg'), () => { way.style.cssText = 'stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset .95s ease-out'; }, { th: .4 }); }
  const as = $$('.side a[href^="#"]:not(.side-n)'), ts = as.map(a => $(a.getAttribute('href'))).concat($$('#first,#owner,#ig,.ft')), hd = $('.hd'); let q = false;
  const mark = () => { q = false; hd.classList.toggle('on', scrollY > innerHeight * .55); const y = innerHeight * .42; let k = -1, best = -1e9; ts.forEach((t, i) => { const v = t.getBoundingClientRect().top; if (v <= y && v > best) { best = v; k = i; } }); as.forEach((a, i) => a.classList.toggle('on', i === k)); };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(mark); } }, { passive: true }); mark();

  K.start({ min: 620, max: 2200, px: 48 });
})();
