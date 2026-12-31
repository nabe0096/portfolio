/* 炭火酒場 囲 の動き。下へ送ると串が左から順に焼ける・短冊・串の皿・宴会の計算・席の図・酒の棚 */
(function () {
  'use strict';
  const { $, $$, el, calm, yen } = Kit, root = document.documentElement, NOW = Kit.now(), TODAY = Kit.day();
  const phone = matchMedia('(max-width:899px)');
  const O = [['17:00', '23:30']], WEEK = [O, [], O, O, O, O, O];
  const off = d => d.getDay() === 1, kashi = d => d.getDay() === 3 && d.getDate() > 7 && d.getDate() < 15;   // 月曜はお休み・第2水曜は貸切
  const Ka = window.Kakoi = { WEEK, off, kashi, yasumi: d => off(d) || kashi(d) };

  /* ── 営業中か ── */
  const st = Kit.hours(WEEK, Ka.yasumi);
  $$('.eigyo').forEach(p => { const [b, s] = [$('b', p), $('span', p)]; if (st.open) { p.classList.add('on'); b.textContent = '営業中'; s.textContent = st.until + 'まで'; } else if (st.in === 0) { b.textContent = '今日は' + st.next + 'から'; s.textContent = '23:30まで'; } else { b.textContent = '次は' + Kit.mdw(st.date); s.textContent = st.next + 'から'; } });
  const wk = $('#wkd');
  if (wk) wk.innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = Kit.day(i), x = off(d) ? '休み' : kashi(d) ? '貸切' : ''; return `<li class="${i ? '' : 'today'} ${x ? 'x' : ''}"><span>${Kit.w(d)}</span><b>${d.getDate()}</b><i>${x || '17:00'}</i></li>`; }).join('');

  /* ── のれん：送ると短くなる。最初の画面を過ぎたら店の印と、下のボタンを出す ── */
  const yaki = $('.yaki');
  if (yaki) {
    let tk; const f = () => { tk = 0; root.classList.toggle('sm', scrollY > 24); root.classList.toggle('past', yaki.getBoundingClientRect().bottom < innerHeight * .55); };
    addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(f); }, { passive: true }); f();
    if ('IntersectionObserver' in window) { const on = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); root.classList.toggle('owari', on.size > 0); }); $$('.mise,.ft,.mihon').forEach(e => io.observe(e)); }
  }

  /* ── 串が焼ける。yaki.webp の濃さ＝その場所が焼ける順番（0〜1）。順番より進みが先へ行った所だけ、焼けた写真を重ねる ── */
  let hajime = () => {};
  if (yaki && root.classList.contains('mv') && !calm) {
    const ph = $('.yk-ph'), lay = $('.yk-mv'), ok = $('.yk-done'), cv = $('.yk-c'), ec = $('.yk-e'), cx = cv.getContext('2d'), ex = ec.getContext('2d'), na = $$('.yk-n li');
    const MW = 480, MH = 270, ord = new Uint8Array(MW * MH), mk = document.createElement('canvas'); mk.width = MW; mk.height = MH;
    const mx = mk.getContext('2d', { willReadFrequently: true }), md = mx.createImageData(MW, MH), m32 = new Uint32Array(md.data.buffer), lut = new Uint32Array(256);
    let W = 0, H = 0, mw = 0, mh = 0, ready = false, vis = true, cur = 0, intro = 0, drawn = -1, last = 0, raf = 0;
    const goal = () => { const r = yaki.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
    const size = () => { W = ph.clientWidth; H = ph.clientHeight; mw = lay.offsetWidth; mh = lay.offsetHeight; const w = Math.min(1920, Math.round(mw * Math.min(devicePixelRatio || 1, 2))); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * mh / mw); } ec.width = W; ec.height = H; drawn = -1; };
    const paint = c => {
      for (let i = 0; i < 256; i++) { let q = (c - i / 255) / .0375; q = q < 0 ? 0 : q > 1 ? 1 : q; lut[i] = (Math.round(q * q * (3 - 2 * q) * 255) << 24) >>> 0; }
      for (let i = 0; i < ord.length; i++) m32[i] = lut[ord[i]];
      mx.putImageData(md, 0, 0); cx.globalCompositeOperation = 'copy'; cx.drawImage(mk, 0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'source-in'; cx.drawImage(ok, 0, 0, cv.width, cv.height);
    };
    /* 火の粉と煙 */
    const spr = (r, f) => { const c = document.createElement('canvas'); c.width = c.height = r * 2; f(c.getContext('2d'), r); return c; };
    const blob = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); a.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const HI = spr(14, (g, r) => blob(g, r, r, r, [[0, 'rgba(255,240,200,1)'], [.16, 'rgba(255,176,76,.95)'], [.42, 'rgba(255,92,24,.34)'], [1, 'rgba(255,60,0,0)']]));
    const KE = spr(128, (g, r) => { for (let i = 0; i < 26; i++) { const a = i * .7, d = 10 + i * 2.6, s = 26 + (i * 37 % 30); blob(g, r + Math.cos(a) * d, r + Math.sin(a * 1.3) * d, s, [[0, 'rgba(206,216,232,.2)'], [1, 'rgba(206,216,232,0)']]); } });
    const P = [], S = []; let acc = 0, acs = 0;
    const fire = (dt, now, c, px) => {
      ex.clearRect(0, 0, W, H); const lit = Math.min(1, c + .04) * mw - px, few = W < 700;
      if (lit > 10) {   // 焼けている所の炭が、ゆっくり明るくなったり暗くなったりする
        const w = Math.min(W, lit), k = .1 + .035 * Math.sin(now / 420) + .03 * Math.sin(now / 173); ex.globalCompositeOperation = 'lighter'; const g = ex.createLinearGradient(0, mh * .24, 0, mh * .66); g.addColorStop(0, 'rgba(255,70,10,0)'); g.addColorStop(.6, `rgba(255,78,16,${k})`); g.addColorStop(1, 'rgba(255,70,10,0)'); ex.fillStyle = g; ex.fillRect(0, mh * .24, w, mh * .42);
        acc += dt * (few ? 15 : 26); while (acc > 1) { acc--; if (P.length < 70) P.push({ x: Math.random() * w, y: mh * (.3 + Math.random() * .32), vx: (Math.random() - .5) * 16, vy: -(26 + Math.random() * 74), r: .9 + Math.random() * (few ? 1.5 : 2.1), l: 0, t: 1.1 + Math.random() * 2, s: Math.random() * 9 }); }
        acs += dt * (few ? 1.3 : 2.1); while (acs > 1) { acs--; if (S.length < 16) S.push({ x: Math.random() * w, y: mh * (.24 + Math.random() * .2), v: 24 + Math.random() * 22, s: mh * (.2 + Math.random() * .16), l: 0, t: 4 + Math.random() * 2.4, a: Math.random() * 6, d: (Math.random() - .5) * .4 }); }
      }
      ex.globalCompositeOperation = 'source-over';
      for (let i = S.length; i--;) { const p = S[i]; p.l += dt; if (p.l > p.t) { S.splice(i, 1); continue; } const q = p.l / p.t; p.y -= p.v * dt; p.x += Math.sin(p.l * .9 + p.a) * 7 * dt; const z = p.s * (.6 + q * 1.1); ex.globalAlpha = Math.sin(q * Math.PI) * .5; ex.save(); ex.translate(p.x, p.y); ex.rotate(p.a + p.d * p.l); ex.drawImage(KE, -z / 2, -z / 2, z, z); ex.restore(); }
      ex.globalCompositeOperation = 'lighter';
      for (let i = P.length; i--;) { const p = P[i]; p.l += dt; if (p.l > p.t) { P.splice(i, 1); continue; } const q = p.l / p.t; p.x += (p.vx + Math.sin(now / 260 + p.s) * 13) * dt; p.y += p.vy * dt * (1 - q * .35); ex.globalAlpha = (1 - q) * (.65 + .35 * Math.sin(now / 60 + p.s)); const z = p.r * 7 * (1 - q * .4); ex.drawImage(HI, p.x - z / 2, p.y - z / 2, z, z); }
      ex.globalAlpha = 1; ex.globalCompositeOperation = 'source-over';
    };
    const tick = now => {
      raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      const g = goal(); cur += (g - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(g - cur) < .0004) cur = g;
      const q = Math.min(1, cur / .93), c = .135 * intro + (1 - .135 * intro) * q, e = q * q * (3 - 2 * q), px = Math.max(0, mw - W) * (q * .5 + e * .5);
      lay.style.transform = `translate3d(${-px.toFixed(1)}px,0,0)`; if (Math.abs(c - drawn) > .0008) { paint(c); drawn = c; na.forEach((n, i) => n.classList.toggle('on', c > (i + .62) / 8)); yaki.classList.toggle('done', c > .985); }
      fire(dt, now, c, px); raf = requestAnimationFrame(tick);
    };
    const go = () => { if (ready && vis && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    hajime = () => { const t0 = performance.now(), f = t => { intro = Math.min(1, Math.max(0, (t - t0) / 1000)); if (intro < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    const mp = new Image(); mp.src = 'images/yaki.webp';
    const deco = i => i.decode ? i.decode().catch(() => new Promise(r => { if (i.complete) r(); else i.onload = i.onerror = r; })) : Promise.resolve();
    Promise.all([deco(mp), deco(ok)]).then(() => { if (!mp.naturalWidth || !ok.naturalWidth) return yaki.classList.add('plain', 'done'); const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d'); g.drawImage(mp, 0, 0, MW, MH); const d = g.getImageData(0, 0, MW, MH).data; for (let i = 0; i < ord.length; i++) ord[i] = d[i * 4]; size(); if (scrollY > 40) { intro = 1; cur = goal(); } yaki.classList.add('live'); ready = true; go(); });
    new ResizeObserver(() => { size(); }).observe(ph); new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(); }).observe($('.yk')); document.addEventListener('visibilitychange', go);
  }

  /* ── 酒の瓶（線で描く） ── */
  const BIN = {
    isho: ['M41 20V66C41 88 20 92 20 118V228Q20 236 28 236H72Q80 236 80 228V118C80 92 59 88 59 66V20Z', 'M39 8h22v12H39z', [27, 134, 46, 80], 128],
    yon: ['M42 54V92C42 108 23 112 23 134V228Q23 236 31 236H69Q77 236 77 228V134C77 112 58 108 58 92V54Z', 'M40 42h20v12H40z', [29, 150, 42, 68], 142],
    kame: ['M36 88H64V102C86 110 92 134 92 162C92 200 82 236 72 236H28C18 236 8 200 8 162C8 134 14 110 36 102Z', 'M32 76h36v12H32z', [29, 134, 42, 74], 130],
    beer: ['M43 36V84C43 104 27 110 27 134V228Q27 236 34 236H66Q73 236 73 228V134C73 110 57 104 57 84V36Z', 'M41 26h18v10H41z', [32, 152, 36, 62], 120],
    jokki: ['M16 132H74V228Q74 236 66 236H24Q16 236 16 228ZM74 150H86Q96 150 96 160V198Q96 208 86 208H74', 'M12 132c-4-16 14-24 20-13 3-13 21-13 24 0 7-10 25-4 20 13z', null, 140],
    ume: ['M24 100H76V112C90 116 92 126 92 138V226Q92 236 82 236H18Q8 236 8 226V138C8 126 10 116 24 112Z', 'M22 84h56v16H22z', [29, 146, 42, 68], 130]
  };
  const SAKE = Ka.SAKE = {
    kuro: ['芋焼酎', '黒麹', 'isho', 550, 'どっしりとして、香ばしい。', 'お湯割り・ロック', 'jidori', '黒麹', '芋焼酎'], shiro: ['芋焼酎', '白麹', 'isho', 550, 'まろやかで、飲みやすい。', '水割り・お湯割り', 'onigiri', '白麹', '芋焼酎'],
    murasaki: ['芋焼酎', '紫芋', 'yon', 600, '花のような、はなやかな香り。', 'ソーダ割り', 'nanban', '紫芋', '芋焼酎'], mugi: ['麦焼酎', '麦', 'isho', 500, '軽くて、すっきり。', 'ソーダ割り・水割り', 'nasu', '麦', '麦焼酎'],
    kome: ['米焼酎', '米', 'yon', 550, '日本酒に近い、ほのかな甘さ。', 'ロック', 'hiya', '米', '米焼酎'], soba: ['そば焼酎', 'そば', 'isho', 550, 'そばの実の香りが、ふわっと。', 'そば湯割り', 'tsukune', 'そば', 'そば焼酎'],
    kuri: ['栗焼酎', '栗', 'kame', 650, 'ほんのり甘く、やわらかい。', 'ロック', 'edamame', '栗', '栗焼酎'], kokuto: ['黒糖焼酎', '黒糖', 'kame', 600, '黒糖の香りで、後口は軽い。', 'ロック・ソーダ割り', 'nanban', '黒糖', '黒糖焼酎'],
    junmai: ['日本酒', '純米', 'isho', 680, '米のうまみが、しっかり。', '冷や・ぬる燗', 'dashi', '純米', '日本酒'], ginjo: ['日本酒', '純米吟醸', 'yon', 780, '果物のような香り。', '冷や', 'sushi', '吟醸', '日本酒'],
    honjozo: ['日本酒', '本醸造', 'isho', 580, 'きりっと辛口。', '熱燗・冷や', 'sashi', '本醸造', '日本酒'], nigori: ['日本酒', 'にごり', 'yon', 680, 'とろりとして、甘い。', '冷や', 'nasu', 'にごり', '日本酒'],
    nama: ['ビール', '生ビール', 'jokki', 580, 'きめの細かい泡で、一杯目に。', '中ジョッキ', 'edamame', '', '生ビール'], bin: ['ビール', '瓶ビール', 'beer', 650, '苦みがきいた、中瓶です。', '中瓶 500ml', 'potato', '麦酒', '瓶ビール'],
    ume: ['果実酒', '梅酒', 'ume', 580, '三年寝かせた、自家製です。', 'ロック・ソーダ割り', 'keihan', '三年', '梅酒'], hebesu: ['果実酒', 'へべす酒', 'ume', 580, '宮崎のへべすを、皮ごと漬けました。', 'ソーダ割り', 'jidori', 'へべす', '果実酒']
  };
  let bid = 0;
  Ka.bin = k => { const [, , t, , , , , fuda] = SAKE[k], [body, cap, lb, ly] = BIN[t], id = 'bn' + (++bid), cs = [...fuda], fs = Math.min(27, lb ? (lb[3] - 8) / cs.length : 0), y0 = lb ? lb[1] + (lb[3] - fs * cs.length) / 2 + fs * .85 : 0; return `<svg viewBox="0 0 100 240" aria-hidden="true"><clipPath id="${id}"><path d="${body}"/></clipPath><rect class="b-l" clip-path="url(#${id})" x="0" y="${ly}" width="100" height="${240 - ly}"/><path class="b-b" d="${body}"/><path class="b-c" d="${cap}"/>${lb ? `<rect class="b-r" x="${lb[0]}" y="${lb[1]}" width="${lb[2]}" height="${lb[3]}"/>${cs.map((c, i) => `<text x="${lb[0] + lb[2] / 2}" y="${(y0 + fs * i).toFixed(1)}" font-size="${fs.toFixed(1)}">${c}</text>`).join('')}` : ''}</svg>`; };

  /* ── 品書き：短冊を押すと、机の上の料理が替わる ── */
  const DISH = Ka.DISH = {
    jidori: ['地鶏の炭火焼き', 1280, '備長炭の強火で、一気に焼きます。皮はぱりっと、中はふっくら。', 'kuro'], tsukune: ['つくね 月見', 780, '軟骨の歯ごたえを残しました。卵の黄身をからめてどうぞ。', 'nama'],
    sushi: ['宮崎牛の炙り寿司', 980, '表面だけを、さっと炙ります。甘めの醤油を塗って、二貫。', 'ginjo'], sashi: ['刺身の盛り合わせ', 1580, 'その日の朝に入った魚を、六種ほど盛ります。', 'honjozo'],
    dashi: ['出汁巻き卵', 680, '鰹と昆布の出汁をたっぷり。注文のあとに巻きます。', 'junmai'], nanban: ['チキン南蛮', 880, '甘酢にくぐらせた鶏に、自家製のタルタルをたっぷり。', 'kokuto'],
    nasu: ['焼きなす', 580, '皮ごと炭で真っ黒に焼いて、熱いうちにむきます。', 'mugi'], edamame: ['焼き枝豆', 480, 'ゆでずに、炭火で焼きます。皮の香ばしさがうつります。', 'nama'],
    potato: ['ポテトサラダ', 480, '粗くつぶした芋に、半熟の味玉。黒こしょうを強めに。', 'bin'], hiya: ['冷や汁', 780, 'ごまと味噌の冷たい汁を、麦ごはんに。宮崎の郷土料理です。', 'kome'],
    keihan: ['〆の鶏飯', 880, '地鶏からとった黄金色の出汁を、たっぷりかけて。', 'shiro'], onigiri: ['焼きおにぎり', 380, '醤油を塗っては焼いて、三度くり返します。', 'shiro']
  };
  const shr = $('#shr');
  if (shr) {
    const bs = $$('.tz', shr), keys = bs.map(b => b.dataset.k), box = $('#shph a'), info = $('#shd'), pics = { jidori: $('img', box) }; let now;
    const sd = TODAY.getMonth() * 31 + TODAY.getDate(), gone = new Set([1 + sd * 5 % 11, ...(sd % 3 ? [] : [1 + (sd * 5 + 4) % 11])].map(i => keys[i]));   // 本日おわり：日付で1〜2枚
    bs.forEach(b => { if (gone.has(b.dataset.k)) { b.classList.add('gone'); b.append(el('<em class="tate">本日<br>おわり</em>')); } });
    const show = k => {
      if (k === now) return; now = k; const [n, y, t, s] = DISH[k]; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); box.href = `images/d-${k}.webp`; box.dataset.cap = `${n}　${yen(y)}円`;
      if (!pics[k]) { pics[k] = el(`<img src="images/d-${k}.webp" width="1680" height="945" alt="${n}">`); box.append(pics[k]); }
      const im = pics[k], go = () => { if (now === k) for (const j in pics) pics[j].classList.toggle('on', j === k); }; im.complete ? requestAnimationFrame(go) : im.addEventListener('load', go, { once: true });
      info.innerHTML = `<div class="sh-t"><h3>${n}</h3><p>${t}</p>${gone.has(k) ? '<p class="sh-x">今日の分は終わりました</p>' : ''}</div><button class="sh-s" type="button">${Ka.bin(s)}<span><small>合う酒</small><b>${SAKE[s][0] === 'ビール' ? SAKE[s][1] : SAKE[s][0] + ' ' + SAKE[s][1]}</b></span></button>`;
      $('.sh-s', info).onclick = () => { Ka.sake && Ka.sake(s); $('#sake').scrollIntoView(); };
    };
    let moved = 0; bs.forEach(b => b.addEventListener('click', () => { if (moved > 6) return; show(b.dataset.k); if (shr.scrollWidth > shr.clientWidth + 4) shr.scrollTo({ left: b.offsetLeft - (shr.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); })); show('jidori'); Ka.dish = show;
    /* マウスでもつかんで動かせる。動かすと短冊がゆれる */
    let x0 = null, s0 = 0; shr.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = shr.scrollLeft; }); addEventListener('pointermove', e => { if (x0 === null) return; moved = Math.max(moved, Math.abs(e.clientX - x0)); if (moved > 6) { shr.classList.add('drag'); shr.scrollLeft = s0 - (e.clientX - x0); } }); addEventListener('pointerup', () => { x0 = null; shr.classList.remove('drag'); });
    if (!calm) { let l = 0, a = 0, v = 0, r = 0; const sw = () => { r = 0; const d = shr.scrollLeft - l; l = shr.scrollLeft; v += Math.max(-5, Math.min(5, d * .35)) * .3 - a * .09; v *= .9; a += v; shr.style.setProperty('--sw', a.toFixed(2)); if (Math.abs(a) + Math.abs(v) > .03) r = requestAnimationFrame(sw); else shr.style.setProperty('--sw', 0); }; shr.addEventListener('scroll', () => { if (!r) r = requestAnimationFrame(sw); }, { passive: true }); Kit.see($('.sh-st'), () => { v = .85; if (!r) r = requestAnimationFrame(sw); }, { th: .3 }); }
    Kit.see(shr, () => { if (!navigator.connection || !navigator.connection.saveData) keys.forEach(k => { new Image().src = `images/d-${k}.webp`; }); }, { margin: '500px 0px' });
  }

  /* ── 串の盛り合わせ：押すと1本ふえて、正の字と合計が変わる。皿の串を押すと1本へる ── */
  const KUSHI = Ka.KUSHI = [['ねぎま', 220], ['つくね', 260], ['鶏皮', 190], ['ししとう', 180], ['手羽先', 280], ['砂肝', 210], ['椎茸', 230], ['豚バラ', 270]];
  const kur = $('#kur');
  if (kur) {
    const bs = $$('button', kur), sara = $('#sara'), n = KUSHI.map(() => 0), MAX = 20; let aji = '塩', shown = 0;
    const SEI = ['M4 5H30', 'M17 5V30', 'M17 17H28', 'M8 14V30', 'M2 30H32'];
    const sei = c => { let h = ''; for (let i = 0; i < c; i += 5) h += `<svg viewBox="0 0 34 35">${SEI.slice(0, Math.min(5, c - i)).map(d => `<path d="${d}"/>`).join('')}</svg>`; return h; };
    bs.forEach((b, i) => { b.append(el('<span class="sei" aria-hidden="true"></span>'), el('<span class="sr"></span>')); b.onclick = () => add(i, true); });
    const sum = () => { const h = n.reduce((a, b) => a + b, 0), g = n.reduce((a, c, i) => a + c * KUSHI[i][1], 0); $('#kuh').textContent = h + '本'; const from = shown, t0 = performance.now(), o = $('#kug'); shown = g; const f = t => { if (shown !== g) return; const p = Math.min(1, (t - t0) / 260); o.textContent = yen(from + (g - from) * p); if (p < 1) requestAnimationFrame(f); }; calm ? o.textContent = yen(g) : requestAnimationFrame(f); sara.style.setProperty('--n', Math.max(8, h)); Kit.keep('kushi', h ? { n, aji, h, g } : null); $('#kuc').disabled = !h; };
    const mark = i => { const b = bs[i], c = n[i]; $('.sei', b).innerHTML = sei(c); $('.sr', b).textContent = c + '本'; };
    const add = (i, mv) => { if (n.reduce((a, b) => a + b, 0) >= MAX) return Kit.toast(`お皿は${MAX}本までです`); n[i]++; const s = el(`<button type="button" class="${mv ? 'new' : ''}" aria-label="${KUSHI[i][0]}を1本へらす"><img src="images/k${i + 1}.webp" alt="" width="190" height="760"></button>`); s.onclick = () => { if (s.dataset.out) return; s.dataset.out = 1; n[i]--; s.classList.add('out'); setTimeout(() => s.remove(), calm ? 0 : 220); mark(i); sum(); }; sara.append(s); mark(i); sum(); if (mv && !calm) { const im = $('img', bs[i]); im.getAnimations && im.getAnimations().forEach(a => a.cancel()); im.animate && im.animate([{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); } };
    KUSHI.forEach((_, i) => add(i));
    $$('[data-y]').forEach(b => { b.onclick = () => { aji = b.dataset.y; $$('[data-y]').forEach(x => x.setAttribute('aria-checked', x === b)); sara.classList.toggle('tare', aji === 'たれ'); sum(); }; });
    $('#kuc').onclick = () => { n.fill(0); sara.replaceChildren(); n.forEach((_, i) => mark(i)); sum(); };
  }

  /* ── 人数だけ皿がならぶ机（宴会と予約のページで使う） ── */
  Ka.heya = n => n <= 4 ? ['半個室', 'koshitsu'] : n <= 24 ? ['座敷', 'zashiki'] : ['貸切', 'counter'];
  Ka.taku = (box, n0, wide = 20) => {
    let per, n = n0; const draw = () => { per = phone.matches ? 10 : wide; let h = ''; const rows = Math.ceil(20 / per); for (let r = 0; r < rows; r++) h += `<rect class="tk-t" x="6" y="${46 + r * 178}" width="${per * 46 + 6}" height="80" rx="3"/>`; for (let i = 0; i < 40; i++) { const c = Math.floor(i / 2), x = 32 + (c % per) * 46, y = Math.floor(c / per) * 178, s = i % 2; h += `<g style="--d:${(c % 5) * 25}ms" transform="translate(${x} ${y})"><rect class="tk-z" x="-17" y="${s ? 138 : 8}" width="34" height="28" rx="3"/><g><circle class="tk-s" cy="${s ? 106 : 66}" r="11"/><path class="tk-h" d="M-13 ${s ? 121 : 51}H13"/></g></g>`; } box.innerHTML = `<svg viewBox="0 0 ${per * 46 + 18} ${rows * 178 - 4}" aria-hidden="true">${h}</svg>`; set(n); };
    const set = v => { n = v; $$('g[style]', box).forEach((g, i) => g.classList.toggle('on', i < n)); };
    draw(); phone.addEventListener && phone.addEventListener('change', draw); return { set };
  };

  /* ── 宴会：コース×人数×飲み放題 ── */
  const COURSE = Ka.COURSE = { kakoi: ['囲コース', 4500], kisetsu: ['季節のコース', 5500], settai: ['接待コース', 6500] }; Ka.NOMI = 1500;
  const SHUN = [['寒ぶりの炭火焼き', '大根と地鶏の炊き合わせ'], ['初鰹の炭火たたき', '新玉ねぎと地鶏の炊き合わせ'], ['鱧の炭火焼き', '冬瓜と地鶏の冷やし鉢'], ['戻り鰹の炭火たたき', 'きのこと地鶏の炊き合わせ']][Math.floor((TODAY.getMonth() + 1) % 12 / 3)]; Ka.SHUN = SHUN;
  const enk = $('#enn');
  if (enk) {
    const s = { c: 'kakoi', n: 8, h: false }, li = $$('#k-kisetsu li'), tk = Ka.taku($('#tk'), 8), tabs = $$('.kon-t button'); li[2].textContent = SHUN[0]; li[3].textContent = SHUN[1];
    const sum = () => { const [r, im] = Ka.heya(s.n), one = COURSE[s.c][1] + (s.h ? Ka.NOMI : 0), a = $('#enm'); tk.set(s.n); enk.value = s.n; enk.style.setProperty('--p', (s.n - 2) / 38); enk.setAttribute('aria-valuetext', s.n + '人'); $('#enw').innerHTML = `<b>${s.n}人</b><span>${r}</span>`; if (a.dataset.k !== im) { a.dataset.k = im; a.href = `images/${im}.webp`; a.dataset.cap = r; a.innerHTML = `<img src="images/${im}.webp" width="1300" height="975" alt="${r}">`; } $('#eng').textContent = yen(one * s.n); $('#ene').textContent = `1人 ${yen(one)}円`; $('#enb').href = `yoyaku.html?n=${s.n}&c=${s.c}${s.h ? '&h=1' : ''}`; };
    const pick = i => { s.c = tabs[i].dataset.c; tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); $$('.kon-p').forEach(p => p.classList.toggle('on', p.id === 'k-' + s.c)); sum(); };
    tabs.forEach((t, i) => { t.onclick = () => pick(i); t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 2 : 0; if (d) { const j = (i + d) % 3; pick(j); tabs[j].focus(); } }); });
    enk.addEventListener('input', () => { s.n = +enk.value; sum(); }); $$('.en-n [data-n]').forEach(b => { b.onclick = () => { s.n = Math.max(2, Math.min(40, s.n + +b.dataset.n)); sum(); }; }); $('#enh').addEventListener('change', e => { s.h = e.target.checked; sum(); }); pick(0);
    if (!calm) { tk.set(0); Kit.see($('#tk'), () => { if (s.n === 8) tk.set(8); }, { th: .4 }); }
  }

  /* ── 席：コの字のカウンター（上から見た図）・半個室・座敷 ── */
  const SEAT = Ka.SEAT = [
    ['い', 72, 112, 20.8, 33, '左のはし', 'いちばん奥の壁ぎわ。ひとりでも落ち着く席です。'], ['ろ', 72, 199, 16.8, 38.4, '左の列', '焼き場を横からながめる席です。'], ['は', 72, 286, 12.3, 44.4, '左の列', '焼き場を横からながめる席です。'], ['に', 72, 373, 6.6, 53.3, '左の角', '角をはさんで、ふたりで話しやすい席です。'],
    ['ほ', 166, 506, 21.1, 72.8, '正面の左', '角をはさんで、ふたりで話しやすい席です。'], ['へ', 262, 506, 40.8, 73, '焼き場の正面', '串の焼けるところが、いちばん近くで見えます。'], ['と', 358, 506, 60.1, 73, '焼き場の正面', '串の焼けるところが、いちばん近くで見えます。'], ['ち', 454, 506, 79.8, 72.8, '正面の右', '角をはさんで、ふたりで話しやすい席です。'],
    ['り', 548, 373, 93.5, 53.9, '右の角', '角をはさんで、ふたりで話しやすい席です。'], ['ぬ', 548, 286, 87.9, 44.6, '右の列', '焼き場を横からながめる席です。'], ['る', 548, 199, 83.3, 38.3, '右の列', '焼き場を横からながめる席です。'], ['を', 548, 112, 79.5, 33, '右のはし', 'いちばん奥の壁ぎわ。ひとりでも落ち着く席です。']];
  const ROOM = Ka.ROOM = { koshitsu: ['半個室', '4人まで', '格子の向こうに焼き場が見えます。'], zashiki: ['座敷', '24人まで', '足をのばせる掘りごたつです。'] };
  Ka.plan = (box, { radio, any, pick } = {}) => {
    const role = radio ? 'radio' : 'button', at = radio ? 'aria-checked' : 'aria-pressed', net = [0, 1, 2, 3, 4, 5, 6].map(i => `M${246 + i * 21} 176v82`).join('') + [0, 1, 2].map(i => `M240 ${196 + i * 21}h140`).join('');
    const zabu = [0, 1, 2, 3, 4, 5].map(i => `<rect class="z" x="${17 + i * 32}" y="14" width="24" height="20"/><rect class="z" x="${17 + i * 32}" y="86" width="24" height="20"/>`).join('');
    box.innerHTML = `<svg class="pl-c" viewBox="16 14 588 548" ${radio ? '' : 'role="group" aria-label="カウンターの席"'}><rect class="ta" x="150" y="26" width="320" height="26"/><path class="ct" d="M112 72H200V378H420V72H508V466H112Z"/><rect class="yb" x="230" y="166" width="160" height="102"/><path class="ym" d="${net}"/><path class="yh" d="M250 250q9-12 18 0t18 0 18 0 18 0 18 0 18 0"/><text class="yt" x="310" y="318">焼き場</text>
      ${SEAT.map(([k, x, y, , , t], i) => `<g data-s="${i}" role="${role}" tabindex="0" aria-label="${k}の席　${t}" ${at}="false"><rect class="hit" x="${x - 44}" y="${y - 44}" width="88" height="88"/><circle cx="${x}" cy="${y}" r="31"/><text x="${x}" y="${y + 10}">${k}</text></g>`).join('')}</svg>
      <button type="button" class="pl-r" data-s="koshitsu" ${radio ? 'role="radio"' : ''} ${at}="false"><svg viewBox="0 0 220 120" aria-hidden="true"><path class="ko" d="M8 8H212V112H8Z"/><rect class="d" x="70" y="34" width="80" height="52"/><rect class="z" x="38" y="38" width="22" height="18"/><rect class="z" x="38" y="66" width="22" height="18"/><rect class="z" x="160" y="38" width="22" height="18"/><rect class="z" x="160" y="66" width="22" height="18"/></svg><b>半個室</b><i>4席</i></button>
      <button type="button" class="pl-r" data-s="zashiki" ${radio ? 'role="radio"' : ''} ${at}="false"><svg viewBox="0 0 220 120" aria-hidden="true"><path class="ko" d="M4 4H216V116H4ZM75 4V40M146 4V40M75 80V116M146 80V116"/><rect class="d" x="14" y="42" width="192" height="36"/>${zabu}</svg><b>座敷</b><i>24席</i></button>${any ? `<button type="button" class="pl-r pl-a" data-s="any" role="radio" ${at}="false"><b>おまかせ</b></button>` : ''}`;
    const gs = $$('[data-s]', box), set = k => { const v = [].concat(k).map(String); gs.forEach(g => g.setAttribute(at, v.includes(g.dataset.s))); };
    gs.forEach(g => { const f = () => { if (g.getAttribute('aria-disabled') === 'true') return; set(g.dataset.s); pick && pick(g.dataset.s); }; g.addEventListener('click', f); if (g.tagName !== 'BUTTON') g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
    return { set, allow: f => gs.forEach(g => { const no = !f(g.dataset.s); g.setAttribute('aria-disabled', no); if (g.tagName === 'BUTTON') g.disabled = no; else g.tabIndex = no ? -1 : 0; }) };
  };
  Ka.seki = s => ROOM[s] ? { n: ROOM[s][0], t: ROOM[s][1], p: ROOM[s][2], im: s } : { n: SEAT[s][0] + 'の席', t: SEAT[s][5], p: SEAT[s][6], im: 'counter', x: SEAT[s][3], y: SEAT[s][4], k: SEAT[s][0] };
  const sep = $('#sep');
  if (sep) {
    const a = $('#seph'), d = $('#sed'), show = s => { const z = Ka.seki(s); if (a.dataset.k !== z.im) { a.dataset.k = z.im; a.href = `images/${z.im}.webp`; a.dataset.cap = z.im === 'counter' ? 'コの字のカウンター' : z.n; $('img', a).replaceWith(el(`<img src="images/${z.im}.webp" width="${z.im === 'counter' ? 1600 : 1300}" height="${z.im === 'counter' ? 900 : 975}" alt="${a.dataset.cap}">`)); } let m = $('.mk', a); if (z.k) { if (!m) a.append(m = el('<i class="mk"></i>')); m.textContent = z.k; m.style.left = z.x + '%'; m.style.top = z.y + '%'; } else if (m) m.remove(); d.innerHTML = `<h3>${z.n}<small>${z.t}</small></h3><p>${z.p}</p><a class="btn" href="yoyaku.html?s=${s}">この席で予約する</a>`; };
    const p = Ka.plan(sep, { pick: show }); p.set(5); show(5);
  }

  /* ── 酒の棚 ── */
  const ta = $('#ta');
  if (ta) {
    ta.innerHTML = Object.entries(SAKE).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false" aria-label="${v[0]}　${v[1]}">${Ka.bin(k)}<span aria-hidden="true">${v[8]}</span></button>`).join('');
    const bs = $$('button', ta), sad = $('#sad'); Ka.sake = k => { const [t, n, , y, s, how, f] = SAKE[k]; bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); sad.innerHTML = `<div class="sa-t"><h3>${t === 'ビール' ? n : /^(麦|米|そば|栗|黒糖)/.test(t) ? t : t + ' ' + n}</h3><p>${s}</p><dl><dt>飲み方</dt><dd>${how}</dd><dt>値段</dt><dd>${yen(y)}円</dd></dl></div><button class="sa-f" type="button"><i><img src="images/d-${f}.webp" width="1680" height="945" alt=""></i><span><small>合う料理</small><b>${DISH[f][0]}</b></span></button>`; $('.sa-f', sad).onclick = () => { Ka.dish(f); $('#shina').scrollIntoView(); }; };
    const home = sad.parentElement, put = () => { if (phone.matches) { const i = Math.max(0, bs.findIndex(b => b.getAttribute('aria-pressed') === 'true')); ta.append(sad); sad.style.order = Math.floor(i / 4) * 10 + 9; } else { home.append(sad); sad.style.order = ''; } };
    bs.forEach((b, i) => { b.style.order = Math.floor(i / 4) * 10 + i % 4; b.onclick = () => { const y = b.getBoundingClientRect().top; Ka.sake(b.dataset.k); put(); const d = b.getBoundingClientRect().top - y; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); }; }); Ka.sake('kuro'); put(); phone.addEventListener && phone.addEventListener('change', put); Kit.see(ta, () => ta.classList.add('in'), { th: .15 });
  }

  /* ── 場所：駅から歩く線・お知らせ ── */
  const mc = $('#mc'); if (mc) Kit.see(mc, () => mc.classList.add('in'), { th: .35 });
  const nw = $('#news');
  if (nw) {
    let k = null; for (let i = 0; i < 45 && !k; i++) if (kashi(Kit.day(i))) k = Kit.day(i); const sun = Kit.day((7 - TODAY.getDay()) % 7 + 7);
    nw.innerHTML = [[0, `季節のコースは「${SHUN[0]}」です`], [0, `${Kit.mdw(sun)} 焼酎の会を開きます。18:00から、20人まで`], [0, `${Kit.mdw(k)}は貸切のため、お休みします`]].map(x => `<li>${x[1]}</li>`).join('');
  }

  /* ── はじまり ── */
  Kit.start({ min: 700 }).then(() => setTimeout(hajime, root.classList.contains('seen') ? 200 : 650));
})();
