/* あかがね板金 — 2つのページで使う物（症状の一覧・受付の時間・差し色）と、最初のページの動き
   値段と日数は見本の数字。絵の上の位置は house.webp（1600×1200）の点で書く */
(function () {
  'use strict';
  const K = Kit, { $, $$, el, calm } = K, root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

  /* ── 差し色：銅をふいてからの年数で変わる ── */
  const STOP = [[0, [193, 113, 63]], [1, [174, 97, 55]], [5, [143, 86, 58]], [10, [124, 92, 72]], [15, [109, 122, 104]], [21, [97, 146, 131]], [30, [95, 160, 143]]];
  const lum = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const tint = y => { let i = 1; while (i < STOP.length - 1 && y > STOP[i][0]) i++; const [a, b] = [STOP[i - 1], STOP[i]], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), c = a[1].map((v, k) => Math.round(mix(v, b[1][k], t))), L = lum(c); root.style.setProperty('--cu', `rgb(${c})`); root.style.setProperty('--on', L < .18 ? '#fff' : L < .216 ? '#000' : '#14181a'); };
  const y0 = K.keep('yane-y') || 0; if (y0) tint(y0);

  /* ── 今できること（線の絵） ── */
  const I = {
    no: ['屋根に登らない', '<path d="M4 20 19 7l15 13"/><path d="M13 34V17M25 34V17M13 22h12M13 28h12"/><path class="no" d="M5 35 33 5"/>'],
    ph: ['離れて写真を撮る', '<path d="M5 12h7l2.5-4h9L26 12h7v19H5z"/><circle cx="19" cy="21" r="6"/>'],
    ba: ['バケツを置く', '<path d="M8 17h22l-3 17H11z"/><path d="M8 17c2-7 20-7 22 0"/><path d="M19 2c-2 3-2.6 4-2.6 5.2a2.6 2.6 0 0 0 5.2 0C21.600 6 21 5 19 2z"/>'],
    ch: ['下に近づかない', '<path d="M19 5 33 32H5z"/><path d="M19 14v9M19 27v.6"/>'],
    de: ['部屋の電気を切る', '<path d="M8 4h22v30H8z"/><path d="M20.500 10 14 20h5l-1.500 8L24 18h-5z"/>'],
    hi: ['気づいた日を書いておく', '<path d="M5 9h28v25H5zM5 16h28M12 5v7M26 5v7"/><path d="m13 25 4 4 8-8"/>'],
    ta: ['窓を閉めてタオルを当てる', '<path d="M6 5h26v18H6zM19 5v18"/><path d="M4 28c3-3 5 3 8 0s5 3 8 0 5 3 8 0 4 2 6 0M4 34c3-3 5 3 8 0s5 3 8 0 5 3 8 0 4 2 6 0"/>'],
    ha: ['排水口のごみを取る', '<circle cx="19" cy="21" r="13"/><path d="M12 17h14M10 21h18M12 25h14"/><path d="M27 3v6"/>'],
    ma: ['ようすを見てよい', '<path d="M3 20c7-11 25-11 32 0-7 11-25 11-32 0z"/><circle cx="19" cy="20" r="5"/>']
  };
  const LV = { 3: 'すぐに電話を', 2: '1か月のうちに', 1: '半年のうちに' };
  /* k＝鍵 n＝名前 y＝読み d＝印の位置 s＝札を置く側 e＝札の端 */
  const PART = [
    { k: 'mune', n: '棟', y: 'むね', d: [1000, 92], s: 't', e: 6, r: 1, sh: '<path d="M353 124 1366 66 1371 85 356 148z"/>', q: [
      ['板が浮いている', 3, '次の強い風で飛ぶことがあります', 'no ch ph', '下の木を替えて、板を付け直す', 8, 28, '1〜2日'],
      ['くぎが抜けている', 2, '板が浮く前ぶれです', 'no ph hi', 'ねじで留め直して、頭をふさぐ', 3, 9, '半日'],
      ['つなぎ目が開いている', 2, '雨が入るすき間になります', 'no ph hi', 'つなぎ目の板を重ね直す', 3, 10, '半日〜1日']] },
    { k: 'yane', n: '屋根の面', y: '', d: [600, 204], s: 'l', e: 214, r: 1, sh: '<path d="M356 148 1360 90 1210 331 126 370z"/>', q: [
      ['さびて色がはげている', 1, '放っておくと穴になります', 'no ph hi', 'さびを落として塗り直す', 40, 90, '5〜8日'],
      ['穴があいている', 3, '下の木がくさり始めます', 'no ba ph', '穴をふさいで、その板を張り替える', 3, 15, '半日〜2日'],
      ['風で板がばたつく', 3, '板が飛ぶ前ぶれです', 'no ch ph', 'めくれた板を張り替えて、留め直す', 5, 25, '1〜2日']] },
    { k: 'hashi', n: '屋根の端', y: 'けらば', d: [1322, 156], s: 'r', e: 1450, sh: '<path class="ln" style="stroke-width:20" d="M1364 88 1212 343"/><path class="ln" style="stroke-width:14" d="M1370 86 1500 398"/>', q: [
      ['板がめくれている', 3, '風が入ると、一気にはがれます', 'no ch ph', '端の板を付け直す', 4, 15, '1日'],
      ['木が見えている', 2, '雨にぬれて、くさっていきます', 'no ph hi', '下の木を替えて、板で包み直す', 8, 25, '1〜3日'],
      ['雨だれのあとがある', 1, '水が裏へ回り始めています', 'ma ph hi', '水を切る板を足す', 3, 10, '半日〜1日']] },
    { k: 'nokiura', n: '軒の裏', y: 'のきのうら', d: [1450, 338], s: 'r', e: 1524, sh: '<path d="M1364 98 1490 392 1428 398 1334 168z"/>', q: [
      ['黒いしみがある', 2, '屋根の中へ雨が回っています', 'ph hi no', '入口をさがして止め、板を張り替える', 5, 20, '1〜3日'],
      ['板が落ちそう', 3, '真下を通らないでください', 'ch ph no', '軒の裏の板を張り替える', 4, 18, '1〜2日'],
      ['穴から鳥が入る', 1, '巣ができる前にふさぎます', 'ma ph no', '板で穴をふさぐ', 2, 6, '半日']] },
    { k: 'toi', n: '雨どい', y: '', d: [134, 377], s: 'l', e: 84, r: 1, sh: '<path class="ln" d="M118 379 1212 343"/><path class="ln" d="M1156 356 1172 392 1176 1148"/>', q: [
      ['雨水があふれる', 1, '落ち葉や泥がつまっています', 'no ph hi', '中を掃除して、かたむきを直す', 2, 5, '半日'],
      ['外れた・折れた', 2, '壁がぬれ続けます', 'ch ph no', 'こわれた所のといを替える', 3, 15, '半日〜1日'],
      ['かたむいている', 1, '水が片方にたまります', 'ma ph no', '留め金を付け直す', 2, 8, '半日']] },
    { k: 'heya', n: '部屋の天井', y: '', d: [470, 488], s: 'l', e: 192, sh: '<path d="M341 404 579 398 579 567 341 572z"/>', q: [
      ['水がたれている', 3, '天井の裏に水がたまっています', 'ba de no', 'その日はシートで止め、入口をさがして直す', 3, 30, '1〜3日'],
      ['しみが出た', 2, '雨の日に広がるなら、雨もりです', 'ph hi no', '水をかけて入口をさがし、直す', 3, 30, '1〜3日'],
      ['天井がたわんでいる', 3, '落ちることがあります。下に入らない', 'ch ph no', '天井板を外して、入口から直す', 8, 35, '2〜4日']] },
    { k: 'veranda', n: 'ベランダ', y: '', d: [694, 632], s: 'l', e: 192, sh: '<path d="M657 541 1125 531 1165 540 1162 724 657 727z"/>', q: [
      ['下の部屋にしみ', 3, '床の防水が切れています', 'ha ba ph', '床の防水をやり直す', 8, 25, '2〜4日'],
      ['手すりの板のすき間', 2, '壁の中へ雨が入ります', 'ph hi ma', '手すりの上の板を替える', 4, 15, '1日'],
      ['水がたまる', 1, 'まず排水口を見てください', 'ha ph hi', '排水口と床のかたむきを直す', 1, 10, '半日〜2日']] },
    { k: 'mado', n: '窓まわり', y: '', d: [346, 768], s: 'l', e: 192, sh: '<path class="ln" style="stroke-width:16" d="M346 410 573 404 573 563 346 566zM340 760H599V1058H340zM1285 414 1308 416V558L1285 556zM1382 440 1403 442V572L1382 570zM1250 776 1281 776V914L1250 918zM1343 779 1363 779V888L1343 891z"/>', q: [
      ['窓の上から水が入る', 3, '壁の中がぬれています', 'ta ph hi', '水を切る板を入れ直す', 4, 18, '1〜2日'],
      ['まわりのゴムが切れた', 2, '10年くらいで切れてきます', 'ph hi ma', 'ゴムを打ち直す', 2, 8, '1日'],
      ['窓の下にしみ', 1, '雨水の通り道ができています', 'ma ph hi', '下の角をふさいで、水を外へ出す', 2, 8, '半日〜1日']] },
    { k: 'kabe', n: '外壁', y: 'がいへき', d: [1310, 664], s: 'r', e: 1462, sh: '<path fill-rule="evenodd" d="M222 392 778 374 780 500 657 541 657 727 838 727 838 1078 226 1072zM340 402H580V573H340zM331 750H607V1067H331zM1184 354 1334 168 1426 398 1426 1024 1184 1078zM1278 407H1314V565H1278zM1375 433H1410V578H1375zM1244 768H1287V925H1244zM1336 772H1370V896H1336z"/>', q: [
      ['つなぎ目が切れている', 2, '板と板のあいだのゴムの寿命です', 'ph hi ma', 'つなぎ目のゴムを打ち直す', 15, 40, '3〜5日'],
      ['さわると白い粉', 1, '塗料が弱ってきたしるしです', 'ma ph hi', '塗り直すか、金属の板で包む', 60, 140, '10〜14日'],
      ['さびや穴がある', 2, '中の木がぬれる前に', 'ph hi ma', 'その板だけ張り替える', 5, 25, '1〜3日']] }
  ];
  PART.forEach(p => { p.t = p.n + (p.y && p.k !== 'kabe' ? '（' + p.y + '）' : ''); p.q = p.q.map(a => ({ t: a[0], u: a[1], l: a[2], d: a[3].split(' '), f: a[4], c: [a[5], a[6]], h: a[7] })); });
  const find = k => PART.find(p => p.k === k), man = ([a, b]) => `${a}万〜${b}万`;

  /* 1つの症状の中身：急ぎの度合い（急ぎなら電話の押しボタンも）・今できること・直し方 */
  const card = s => `<div class="u" data-u="${s.u}"><div class="u-g" aria-hidden="true"><i></i><i></i><i></i></div><div><b>${s.u === 3 && !st.open ? when + ' 8:00に電話を' : LV[s.u]}</b><span class="jp">${s.l}</span></div></div>${s.u === 3 ? '<a class="btn" href="#" data-demo="tel">0986-00-0000</a>' : ''}<ul class="do">${s.d.map(k => `<li><svg viewBox="0 0 38 38" aria-hidden="true">${I[k][1]}</svg>${I[k][0]}</li>`).join('')}</ul><dl class="sg-f"><div><dt>直し方</dt><dd>${s.f}</dd></div><div><dt>費用の目安</dt><dd><span class="y">${man(s.c)}</span>円</dd></div><div><dt>日数</dt><dd>${s.h}</dd></div></dl>`;
  /* ふき替えの目安：1㎡の手間と材料＋足場と片づけ */
  const RATE = { steel: ['カラー鋼板', 5600], galva: ['ガルバリウム', 8200], copper: ['銅', 24500] }, price = (T, mt) => { const m2 = Math.round(T * 3.3058), b = m2 * (5900 + RATE[mt][1]) + 15e4, f = v => { v /= 1e4; return v < 100 ? Math.round(v) : Math.round(v / 5) * 5; }; return man([f(b * .87), f(b * 1.16)]); };

  /* 家の絵：印と札を置く。o.pick(部分)＝選んだとき */
  const house = (box, o) => {
    const b = $('.ho-b', box), X = v => v / 16 + '%', Y = v => v / 12 + '%';
    const g = f => PART.filter(f).map(p => `<g data-k="${p.k}">${p.sh}</g>`).join('');
    b.insertAdjacentHTML('beforeend', `<svg class="ho-p" viewBox="0 0 1600 1200" aria-hidden="true">${g(p => !p.r)}</svg><svg class="ho-r" viewBox="0 0 1600 1200" aria-hidden="true">${g(p => p.r)}</svg><svg class="ho-n" viewBox="0 0 1600 1200" aria-hidden="true">${PART.map(p => { const [x, y] = p.d; return `<path data-k="${p.k}" d="${p.s === 't' ? `M${x} ${y - 14}V${p.e + 34}` : `M${p.s === 'l' ? x - 14 : x + 14} ${y}H${p.s === 'l' ? p.e + 6 : p.e - 6}`}"/>`; }).join('')}</svg><div class="ho-d">${PART.map(p => `<button type="button" data-k="${p.k}" aria-hidden="true" tabindex="-1" style="left:${X(p.d[0])};top:${Y(p.d[1])}"></button>`).join('')}</div>`);
    box.append(el(`<div class="ho-l" role="group" aria-label="気になる所">${PART.map(p => `<button type="button" class="${p.s}" data-k="${p.k}" aria-pressed="false" style="${p.s === 't' ? `left:${X(p.d[0])};top:${Y(p.e)}` : `--e:${X(p.e)};top:${Y(p.d[1])}`}">${p.n}</button>`).join('')}</div>`));
    const set = k => { $$('[data-k]', box).forEach(e => { const on = e.dataset.k === k; e.classList.toggle('on', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on); }); };
    box.addEventListener('click', e => { const t = e.target.closest('button[data-k]'); if (t) { set(t.dataset.k); o.pick(find(t.dataset.k)); } });
    const hv = e => { const t = e.target.closest && e.target.closest('button[data-k]'); $$('.ho-p g,.ho-r g', box).forEach(x => x.classList.toggle('hv', !!t && e.type !== 'pointerout' && x.dataset.k === t.dataset.k)); };
    if (matchMedia('(hover:hover)').matches) { box.addEventListener('pointerover', hv); box.addEventListener('pointerout', hv); }
    return { set };
  };

  /* ── 受付：急ぎの電話は毎日 8:00〜18:00 ── */
  const st = K.hours(Array(7).fill([['8:00', '18:00']])), when = st.in ? 'あす' : 'きょう';
  if ($('#open')) $('#open').textContent = st.open ? 'いま受付中 18:00まで' : `受付は${when} 8:00から`;
  if ($('#nowb')) { $('#nowb').textContent = st.open ? 'いま電話を受付中' : `電話は${when} 8:00から`; $('#nows').textContent = st.open ? 'きょうは18:00まで' : '写真はいまも送れます'; $('.now-o').classList.toggle('on', st.open); }
  /* 工事と点検のお休み：日曜・年末年始・お盆 */
  const isOff = d => { const m = d.getMonth() + 1, n = d.getDate(); return !d.getDay() || (m === 12 && n >= 30) || (m === 1 && n <= 3) || (m === 8 && n >= 13 && n <= 15); };
  /* 点検の空き：日付から決まる見本の空き（2＝空き 1＝あと1軒 0＝うまり -1＝お休み） */
  const free = d => { if (isOff(d)) return -1; const n = Math.round(d / 864e5); return [2, 0, 2, 1, 2, 0, 1][((n * 5 + (n >> 3)) % 7 + 7) % 7]; };
  const days = (n = 14) => { const s = K.now().getHours() < 14 ? 0 : 1, a = Array.from({ length: n }, (_, i) => { const d = K.day(i + s); return { d, v: free(d) }; }), w = a.filter(x => x.v >= 0); if (w.length && !w.some(x => x.v === 2)) w[w.length - 1].v = 2; return a; };
  window.Aka = { PART, find, man, house, card, days, price, RATE };

  /* ── 帯だけ残して、案内は下へ進むとしまう ── */
  let ly = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) < 6) return; root.classList.toggle('dn', y > ly && y > 260); ly = y; }, { passive: true });
  const bar = $('#bar'); if (bar && $('.mihon')) K.see('.mihon', (e, on) => { if (!calm) bar.classList.toggle('off', on); }, { once: false, th: 0, margin: '0px' });
  const fill = r => r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%');

  $$('.ld i').forEach((e, i) => e.style.setProperty('--i', innerWidth < 700 ? Math.abs(i - 6) * 1.7 : i)); if (!$('.hero')) return;
  K.start({ min: innerWidth < 700 ? 640 : 900, max: 2600 });

  /* ── 雨：写真の継ぎ目の向きに合わせて、水が溝を流れる ── */
  (() => {
    const box = $('#rain'), im = $('img', box), cv = $('canvas', box); if (calm || !cv.getContext) return;
    const c = cv.getContext('2d'), SE = [[345, -3.52], [490, -2.13], [632, -1.109], [775, .129], [930, 1.155], [1075, 2.33], [1225, 3.57]], R = Math.random;
    let W = 0, H = 0, S = 1, ox = 0, oy = 0, run = [], rip = [], drop = [], on = false, last = 0;
    const fit = () => { const b = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.6), m = /hero-m/.test(im.currentSrc), iw = m ? 666.7 : 1600, x0 = m ? 446.7 : 0; W = b.width; H = b.height; if (!W) return; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); S = Math.max(W / iw, H / 900); ox = (W - iw * S) * .5 - x0 * S; oy = (H - 900 * S) * .22; };
    const X = (j, f, y) => { const a = SE[j], b = SE[j + 1], t = y - 165; return ox + mix(a[0] + a[1] * t, b[0] + b[1] * t, f) * S; }, Yz = z => 39 + 126 / z, Y = y => oy + y * S;
    const nr = o => Object.assign(o, { j: 1 + Math.floor(R() * 4), f: .17 + R() * .66, z: 1 + R() * .3, v: .1 + R() * .12, l: .05 + R() * .1, a: R() * 9, k: 16 + R() * 26, w: .012 + R() * .022, b: .5 + R() * .5 });
    const seed = () => { const n = W < 700 ? 13 : 26; run = Array.from({ length: n }, () => { const o = nr({}); o.z = .16 + R() * .9; return o; }); rip = Array.from({ length: W < 700 ? 16 : 34 }, () => ({ t: 1 + R() })); drop = Array.from({ length: W < 700 ? 60 : 130 }, () => ({ x: R(), y: R(), s: .4 + R() * .8 })); };
    const frame = now => {
      if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; c.clearRect(0, 0, W, H); c.lineCap = 'round';
      for (const o of run) {
        o.z -= o.v * dt * (.35 + o.z); if (o.z < .135) nr(o); if (o.z > 1) continue;
        const pts = []; for (let i = 0; i <= 12; i++) { const z = Math.min(1, o.z + o.l * i / 12), y = Yz(z); pts.push([X(o.j, o.f + Math.sin(z * o.k + o.a) * o.w, y), Y(y), 1 / z]); }
        for (let i = 0; i < 12; i++) { const p = pts[i], q = pts[i + 1], t = 1 - i / 12; c.strokeStyle = `rgba(222,234,241,${.3 * t * o.b})`; c.lineWidth = Math.max(.7, p[2] * S * 1.25 * (.45 + t * .55)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.strokeStyle = `rgba(255,255,255,${.5 * t * o.b})`; c.lineWidth = Math.max(.4, p[2] * S * .3); c.beginPath(); c.moveTo(p[0] - p[2] * S * .35, p[1]); c.lineTo(q[0] - q[2] * S * .35, q[1]); c.stroke(); }
        const h = pts[0]; c.fillStyle = `rgba(238,245,249,${.62 * o.b})`; c.beginPath(); c.ellipse(h[0], h[1], h[2] * S * .95, h[2] * S * 1.3, 0, 0, 7); c.fill();
      }
      for (const o of rip) { o.t += dt * 2.3; if (o.t > 1) { if (R() < .5) continue; o.t = 0; o.z = .15 + R() * R() * .8; o.x = X(1 + Math.floor(R() * 4), R(), Yz(o.z)); } const s = S / o.z, r = o.t * 5.2 * s, y = Y(Yz(o.z)); c.strokeStyle = `rgba(235,243,248,${.55 * (1 - o.t)})`; c.lineWidth = Math.max(.6, .26 * s); c.beginPath(); c.ellipse(o.x, y, r, r * .36, 0, 0, 7); c.stroke(); if (o.t < .45) { const u = o.t / .45, h = 4.4 * s * 4 * u * (1 - u) * .7; c.fillStyle = `rgba(245,250,252,${.8 * (1 - u)})`; for (const d of [-1, .2, 1.1]) { c.beginPath(); c.arc(o.x + d * r * 1.2, y - h * (1.2 - Math.abs(d) * .4), Math.max(.6, .28 * s), 0, 7); c.fill(); } } }
      c.lineWidth = 1; for (const d of drop) { d.y += dt * (1.5 + d.s); if (d.y > 1.06) { d.y = -.06; d.x = R(); } const l = (14 + 34 * d.s) * (W < 700 ? .8 : 1), x = d.x * (W + 60) - d.y * 26; c.strokeStyle = `rgba(232,240,245,${.08 + .15 * d.s})`; c.beginPath(); c.moveTo(x, d.y * H); c.lineTo(x - l * .05, d.y * H + l); c.stroke(); }
      requestAnimationFrame(frame);
    };
    const go = v => { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(frame); } };
    const init = () => { fit(); seed(); let vis = true; new ResizeObserver(fit).observe(box); new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(vis && !document.hidden); }).observe(box); document.addEventListener('visibilitychange', () => go(vis && !document.hidden)); };
    if (im.complete) init(); else im.addEventListener('load', init, { once: true });
  })();

  /* ── 家の絵から症状をさがす ── */
  (() => {
    const fd = $('#fd'); fd.setAttribute('aria-live', 'polite'); let P = PART[0];
    const res = i => { const s = P.q[i], r = $('.sg-r', fd); $$('.sy button', fd).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); r.innerHTML = card(s) + `<a class="btn${s.u === 3 ? ' btn--l' : ''}" href="soudan.html?p=${P.k}&s=${i}">この症状で相談する</a>`; r.classList.remove('go'); r.offsetWidth; r.classList.add('go'); };
    const show = p => { P = p; fd.innerHTML = `<h3>${p.n}${p.y ? `<i>${p.y}</i>` : ''}</h3><div class="sy" role="group" aria-label="症状">${p.q.map(s => `<button type="button" aria-pressed="false">${s.t}</button>`).join('')}</div><div class="sg-r"></div>`; res(0); };
    fd.addEventListener('click', e => { const b = e.target.closest('.sy button'); if (b) res($$('.sy button', fd).indexOf(b)); });
    house($('#ho'), { pick: show }).set('mune'); show(P);
  })();

  /* ── 銅の10年20年：緑青が、まだらに広がる（WebGL。使えない機械では重ねた写真の濃さで） ── */
  (() => {
    const w = $('#cuw'), im = $$('img', w), r = $('#cur'), n = $('#cuy'), t = $('#cut'), qs = $$('#cuq button'); let y = +y0, gl, pg, U = {}, raf = 0, ok = false;
    const SAY = [[.4, 'ふいた日のあかがね色'], [3, 'つやが消えて茶色に'], [11, '落ち着いたこげ茶色'], [21, '青い色が出はじめる'], [99, '緑青がおおう']];
    const draw = () => { raf = 0; if (!ok) { im[1].style.opacity = clamp(y / 6, 0, 1); im[2].style.opacity = clamp((y - 9) / 20, 0, 1); return; } const c = gl.canvas, b = w.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); if (c.width !== Math.round(b.width * d) || c.height !== Math.round(b.height * d)) { c.width = Math.round(b.width * d); c.height = Math.round(b.height * d); } gl.viewport(0, 0, c.width, c.height); const a = c.width / c.height / (4 / 3); gl.uniform2f(U.k, a > 1 ? 1 : a, a > 1 ? 1 / a : 1); gl.uniform1f(U.y, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const set = (v, keep) => { y = v; r.value = v; fill(r); n.textContent = Math.round(v); t.textContent = SAY.find(s => v <= s[0])[1]; r.setAttribute('aria-valuetext', Math.round(v) + '年 ' + t.textContent); qs.forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.y - v) < .3)); tint(v); if (keep !== false) K.keep('yane-y', Math.round(v * 10) / 10); ask(); };
    let an = 0; const run = to => { cancelAnimationFrame(an); if (calm) return set(to); const from = y, s = performance.now(), T = 500 + Math.abs(to - from) * 32, f = m => { const k = clamp((m - s) / T, 0, 1), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; set(mix(from, to, e)); if (k < 1) an = requestAnimationFrame(f); }; an = requestAnimationFrame(f); };
    r.addEventListener('input', () => { cancelAnimationFrame(an); set(+r.value); }); qs.forEach(b => b.addEventListener('click', () => run(+b.dataset.y)));
    const start = () => {
      const c = document.createElement('canvas'); gl = c.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return; const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D a,b,c;uniform vec2 k;uniform float y;
        float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        float m(vec2 p){float s=0.,g=.5;for(int i=0;i<5;i++){s+=g*n(p);p=p*2.03+17.;g*=.5;}return s;}
        void main(){vec2 p=(v-.5)*k+.5;vec3 A=texture2D(a,p).rgb,B=texture2D(b,p).rgb,C=texture2D(c,p).rgb;
        float e=1.-smoothstep(.05,.3,dot(B,vec3(.333)));
        float f=clamp(m(p*vec2(9.,6.))*1.05+(m(p*vec2(46.,5.))-.5)*.55,0.,1.);
        float s=smoothstep(0.,.42,y/5.4*1.42-f), g=smoothstep(0.,.3,(y-8.5)/19.5*1.34-f*.92-.04+e*.1);
        vec3 q=mix(mix(A,B,s),C,g);gl_FragColor=vec4(q,1.);}`));
      gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return; gl.useProgram(pg);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try { im.forEach((i, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.uniform1i(gl.getUniformLocation(pg, 'abc'[j]), j); }); } catch (e) { return; }
      U = { k: gl.getUniformLocation(pg, 'k'), y: gl.getUniformLocation(pg, 'y') }; c.addEventListener('webglcontextlost', () => { ok = false; c.remove(); draw(); }); ok = true; c.setAttribute('aria-hidden', 'true'); w.append(c); draw(); new ResizeObserver(ask).observe(w);
    };
    set(y, false); new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); im.forEach(i => { i.loading = 'eager'; }); Promise.all(im.map(i => i.complete && i.naturalWidth ? 0 : new Promise((a, b) => { i.addEventListener('load', a, { once: true }); i.addEventListener('error', b, { once: true }); }))).then(start).catch(() => {}); }, { rootMargin: '900px 0px' }).observe(w);
  })();

  /* ── 直す前と直したあと ── */
  (() => {
    const b = $('#ba'), r = $('.ba-r', b); let drag = false; const set = v => { v = clamp(v, 0, 100); b.style.setProperty('--x', v + '%'); r.value = v; }, at = e => { const q = b.getBoundingClientRect(); set((e.clientX - q.left) / q.width * 100); };
    b.addEventListener('pointerdown', e => { if (e.button) return; drag = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} at(e); }); b.addEventListener('pointermove', e => { if (drag) at(e); }); ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { drag = false; })); r.addEventListener('input', () => set(+r.value));
    if (!calm) K.see(b, () => { const s = performance.now(), f = m => { if (drag) return; const k = clamp((m - s) / 900, 0, 1), e = 1 - (1 - k) ** 3; set(mix(96, 46, e)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { th: .4 });
  })();

  /* ── 費用の目安：広さで板の枚数が、材料で色が変わる ── */
  (() => {
    const r = $('#tsubo'), sv = $('#rf'), NS = 'http://www.w3.org/2000/svg'; let mt = 'galva';
    sv.innerHTML = '<defs><linearGradient id="g-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7b72"/><stop offset="1" stop-color="#38554e"/></linearGradient><linearGradient id="g-galva" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d9da"/><stop offset="1" stop-color="#8f999c"/></linearGradient></defs><path class="gd" d="M-40 410H740" stroke="rgba(255,255,255,.3)" stroke-width="1.5"/><path class="wa" fill="#ccd1ce"/><path class="wb" fill="#eceeeb"/><g class="wi"></g><path class="sh" fill="rgba(20,24,26,.26)"/><g class="pp"></g><path class="gt" fill="none" stroke="#14181a" stroke-width="6"/><path class="rg1" fill="none" stroke-width="8" stroke-linecap="round"/><path class="rg2" fill="none" stroke="#14181a" stroke-width="7"/><g class="hu" fill="#eff0ee"><circle r="6.6"/><path d="M-8.5 10h17l2 23H6V54H1V37h-2v17h-5V33h-4.5z"/></g><text x="700" y="440" text-anchor="end"></text>';
    const q = s => $(s, sv), draw = first => {
      const T = +r.value, A = T * 3.3058, L = Math.sqrt(A * 1.01), SL = A / 2 / L, M = 31 * (60 / T) ** .34, l = L * M, dx = SL * M * .54, dy = SL * M * .84, bx = dx * .86, H = 2.6 * M, y = 410 - H, x = (700 - (l + dx + bx)) / 2 + 14, n = Math.round(L / .43), pp = q('.pp');
      const x1 = x + l - 5, x2 = x + l + dx + bx - 13, gw = x2 - x1, up = 14 / gw, N = Math.max(2, Math.round(L / 2.8)), ww = M * 1.55, wh = M * 1.15, wy = y + M * .62;
      q('.wa').setAttribute('d', `M${x + 12} ${y + 2}H${x1}V410H${x + 12}z`); q('.wb').setAttribute('d', `M${x1} ${y}L${x + l + dx} ${y - dy + 12}L${x2} ${y + 4}V396L${x1} 410z`); q('.sh').setAttribute('d', `M${x + 12} ${y}H${x1}V${y + M * .34}H${x + 12}z`);
      q('.wi').innerHTML = Array.from({ length: N }, (_, i) => { const c = x + 12 + (l - 17) * (i + .5) / N; return i === 1 ? `<path fill="#7d5a3d" d="M${c - M * .5} ${410 - M * 2.05}h${M}V410h${-M}z"/><path fill="#e9d9c4" d="M${c + M * .28} ${410 - M * 1.15}h${M * .08}v${M * .4}h${-M * .08}z"/>` : `<path fill="#4c575c" stroke="#f4f5f3" stroke-width="${M * .09}" d="M${c - ww / 2} ${wy}h${ww}v${wh}h${-ww}zM${c} ${wy}v${wh}"/>`; }).join('') + `<path fill="#4c575c" stroke="#fff" stroke-width="${M * .08}" d="M${x1 + gw * .33} ${wy + M * .1 - gw * .33 * up}l${gw * .2} ${-gw * .2 * up}v${wh}l${-gw * .2} ${gw * .2 * up}z"/>`;
      while (pp.childElementCount > n) pp.lastElementChild.remove();
      for (let i = 0; i < n; i++) { let g = pp.children[i]; if (!g) { g = document.createElementNS(NS, 'path'); if (!first && !calm) g.setAttribute('class', 'pn'); g.style.transition = `fill .3s ${i * 9}ms`; pp.append(g); } const a = x + l * i / n, b = x + l * (i + 1) / n; g.setAttribute('d', `M${a} ${y + 5}L${a + dx} ${y - dy}H${b + dx}L${b} ${y + 5}z`); g.setAttribute('stroke', mt === 'galva' ? 'rgba(20,24,26,.42)' : 'rgba(10,12,13,.42)'); g.setAttribute('stroke-width', 1.4); g.style.fill = mt === 'copper' ? 'var(--cu)' : `url(#g-${mt})`; }
      q('.gt').setAttribute('d', `M${x - 3} ${y + 7}H${x1 + 6}`); q('text').textContent = `立ハゼの板 ${n * 2}枚`; q('.rg1').setAttribute('d', `M${x + dx - 3} ${y - dy - 1}H${x + l + dx + 4}`); q('.rg1').style.stroke = mt === 'copper' ? 'var(--cu)' : mt === 'galva' ? '#a7b0b2' : '#47665d'; q('.rg2').setAttribute('d', `M${x + l + dx + 5} ${y - dy + 1}L${x + l + dx + bx} ${y + 8}`); q('.hu').setAttribute('transform', `translate(${x - .8 * M} ${410 - 1.72 * M}) scale(${M / 33})`);
      const m2 = Math.round(A);
      $('#ts').innerHTML = `<b>${T}</b>坪<small>${m2}㎡</small>`; $('#pr').textContent = price(T, mt); $('#cob').href = `soudan.html?t=${T}&m=${mt}`; r.setAttribute('aria-valuetext', `${T}坪 ${m2}平方メートル`); fill(r);
    };
    r.addEventListener('input', () => draw()); $('#mt').addEventListener('change', e => { mt = e.target.value; draw(); }); draw(true);
  })();

  /* ── 工事の流れ ── */
  (() => { const li = $$('#fl li'), pc = matchMedia('(min-width:1024px)'); li.forEach(l => $('button', l).addEventListener('click', () => { const was = l.classList.contains('on'); li.forEach(x => { const on = x === l && (pc.matches || !was); x.classList.toggle('on', on); $('button', x).setAttribute('aria-expanded', on); }); if (!pc.matches && !was) requestAnimationFrame(() => { const t = l.getBoundingClientRect().top; if (t < 60) scrollTo({ top: scrollY + t - 120, behavior: 'smooth' }); }); })); })();

  /* ── くぎの穴がない屋根：2枚の板のかみ合わせ ── */
  (() => {
    const b = $('#hz'), sv = $('svg', b), A = $('.hz-a', b), B = $('.hz-b', b), D = $('.hz-d', b), li = $$('li', b), rad = Math.PI / 180, ez = t => { t = clamp(t, 0, 1); return t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; }; sv.setAttribute('viewBox', '66 118 390 168');
    const line = (x, y, seg) => { let d = `M${x} ${y}`; for (const [l, h] of seg) { x += Math.cos(h * rad) * l; y += Math.sin(h * rad) * l; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
    const pose = t => { const a = ez(t / .3) * 90, m = ez((t - .34) / .22), v = ez((t - .5) / .16), f = ez((t - .74) / .26) * 90, ox = (1 - m) * 92, oy = -(1 - v) * 74 * ez(t / .3); A.setAttribute('d', line(0, 240, [[256, 0], [40, -a], [24, -a - f]])); B.setAttribute('d', line(560 + ox, 240 + oy, [[297, 180], [46, 180 + a], [36, 180 + a - f], [14, 180 + a - f - a], [26, 180 + a - f - 2 * a]])); const s = t < .34 ? 0 : t < .74 ? 1 : 2; li.forEach((x, i) => x.classList.toggle('on', i === s)); };
    let id = 0; const rain = () => { if (calm) return; const s = performance.now(), n = ++id, ds = Array.from({ length: 11 }, (_, i) => ({ x: 84 + i * 35.5, d: (i * 7 % 11) * .075 })), f = m => { if (n !== id) return; const k = (m - s) / 1000; let h = ''; for (const o of ds) { const u = (k - o.d) / .34, fl = o.x > 222 && o.x < 270 ? 190 : 235; if (u < 0) continue; if (u < 1) h += `<ellipse cx="${o.x}" cy="${mix(104, fl, u * u)}" rx="2.2" ry="5"/>`; else if (u < 2) { const e = u - 1; h += `<g opacity="${1 - e}"><circle cx="${o.x - 9 * e}" cy="${fl - 16 * e * (1.3 - e)}" r="1.900"/><circle cx="${o.x + 9 * e}" cy="${fl - 13 * e * (1.4 - e)}" r="1.900"/></g>`; } } D.innerHTML = h; if (k < 1.5) requestAnimationFrame(f); else D.innerHTML = ''; }; requestAnimationFrame(f); };
    const play = () => { if (calm) return pose(1); const s = performance.now(), n = ++id, f = m => { if (n !== id) return; const k = clamp((m - s) / 1900, 0, 1); pose(k); if (k < 1) requestAnimationFrame(f); else rain(); }; D.innerHTML = ''; requestAnimationFrame(f); };
    pose(1); K.see(sv, play, { th: .6 }); $('.hz-p', b).addEventListener('click', play); if (calm) $('.hz-p', b).hidden = true;
  })();

  /* ── 台風のあとの点検：地域と日にち ── */
  (() => {
    const sv = $('#ar svg'), CX = 352, CY = 276, Z = [['x', '見本市の中心', '約20分', 1, CX, CY, -30], ['n', '見本市の北', '約35分', 2, 318, 132, -18], ['s', '見本市の南', '約35分', 2, 404, 424, 36], ['w', '西どなりの町', '約50分', 3, 104, 306, -18], ['e', '東どなりの町', '約50分', 3, 604, 222, -18]];
    /* 会社から車で着くまでの時間の輪。道にそって、先へ長くのびる */
    const ring = (R, s) => { let d = ''; for (let i = 0; i < 120; i++) { const t = i / 120 * Math.PI * 2, w = [[-.2, .3], [2.96, .3], [-1.72, .24], [1.3, .24]].reduce((v, [c, k]) => { let e = Math.abs(t - (c + 6.2832) % 6.2832); e = Math.min(e, 6.2832 - e); return v + k * Math.exp(-((e / .3) ** 2)); }, 0), r = R * (.88 + w + .035 * Math.sin(5 * t + s) + .022 * Math.sin(9 * t + s * 2.3)); d += (i ? 'L' : 'M') + (CX + Math.cos(t) * r * 1.12).toFixed(1) + ' ' + (CY + Math.sin(t) * r * .92).toFixed(1); } return d + 'z'; };
    sv.innerHTML = `<path class="z z3" data-r="3" d="${ring(258, 1)}"/><path class="z z2" data-r="2" d="${ring(164, 2)}"/><path class="z z1" data-r="1" d="${ring(82, 4)}"/><path class="rv1" d="M-10 414C90 392 128 352 214 356S330 384 408 340 470 250 566 262 668 330 712 322"/><path class="ro" d="M-10 330C120 300 240 286 352 276S560 236 712 198M330-10C322 100 336 180 352 276S400 450 424 570M352 276 566 470 640 570M352 276C260 220 160 120 96-10"/>` + Z.map(z => `<g class="to t${z[3]}" data-z="${z[0]}" tabindex="0" role="button" aria-label="${z[1]} ${z[2]}"><rect x="${z[4] - 92}" y="${z[5] + (z[6] > 0 ? -30 : z[6] - 46)}" width="184" height="96" fill="transparent"/><path d="M${z[4]} ${z[5] - 11}l11 11-11 11-11-11z"/><text x="${z[4]}" y="${z[5] + z[6]}">${z[1]}</text></g>`).join('') + '<g class="mi"><text x="446" y="340">20分</text><text x="250" y="428">35分</text><text x="146" y="498">50分</text></g>';
    const pick = k => { const z = Z.find(v => v[0] === k); $$('.z', sv).forEach(e => e.classList.toggle('on', +e.dataset.r === z[3])); $$('.to', sv).forEach(e => { e.classList.toggle('on', e.dataset.z === k); e.setAttribute('aria-pressed', e.dataset.z === k); }); sv.dataset.on = z[3]; $('#ara').innerHTML = `<span>${z[1]}まで</span><b>${z[2]}</b>`; };
    $$('.to', sv).forEach(e => { e.addEventListener('click', () => pick(e.dataset.z)); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); pick(e.dataset.z); } }); }); $$('.z', sv).forEach(e => e.addEventListener('click', () => pick(['x', 'n', 'w'][e.dataset.r - 1]))); sv.setAttribute('role', 'group'); pick('x');
    $('#dy').innerHTML = days().map(({ d, v }) => `<div class="${v === 2 ? 'ok' : v === 1 ? '' : 'full'}">${v > 0 ? `<a href="soudan.html?d=${K.iso(d)}" aria-label="${K.mdw(d)} ${v === 2 ? '空き' : 'あと1軒'}">` : ''}<small>${K.w(d)}</small><b>${d.getDate()}</b><i aria-hidden="true">${['休', '×', '△', '○'][v + 1]}</i>${v > 0 ? '</a>' : `<span class="sr">${v ? 'お休み' : 'うまりました'}</span>`}</div>`).join('');
    $('#dy').insertAdjacentHTML('afterend', '<p class="dy-n">○ 空き　△ あと1軒　× うまりました</p>');
  })();
})();
