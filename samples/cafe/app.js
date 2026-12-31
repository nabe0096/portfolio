/* CAFE LUMIÈRE の動き。時刻（8:00〜18:00）を1つ決めると、壁の色・窓の光・最初の写真・間取りに入る日が全部そろって変わる */
(function () {
  'use strict';
  window.JP_KEEP = ['量り売り'];
  const { $, $$, el, calm } = Kit, root = document.documentElement;
  const WEEK = [[['8:00', '18:00']], [['8:00', '18:00']], [], [['8:00', '18:00']], [['8:00', '18:00']], [['8:00', '18:00']], [['8:00', '18:00']]];
  const isOff = d => d.getDay() === 2 || (d.getDay() === 3 && d.getDate() > 7 && d.getDate() < 15);
  window.Lum = { isOff, WEEK };

  /* ── 時刻 → 色と光 ── */
  const STOP = [[480, [214, 218, 216], [250, 250, 244], '#fff3c4'], [720, [228, 222, 213], [253, 249, 238], '#ffe9a8'], [930, [226, 212, 194], [255, 241, 214], '#ffd98c'], [1050, [208, 184, 158], [255, 219, 168], '#ffb866'], [1080, [198, 172, 146], [255, 206, 148], '#ffa24d']];
  const mix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p)), smooth = (a, b, v) => { const p = Math.min(1, Math.max(0, (v - a) / (b - a))); return p * p * (3 - 2 * p); };
  const hhmm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  const SAY = m => m < 600 ? '窓の席に朝日が入ります' : m < 840 ? '中庭と丸テーブルが明るい時間です' : m < 990 ? '奥のソファまで日がとどきます' : 'ランプがともる時間です';
  let T = 720; const plans = [];
  function setTime(m) {
    T = m = Math.max(480, Math.min(1080, m)); let i = 0; while (i < STOP.length - 2 && m > STOP[i + 1][0]) i++;
    const [a, b] = [STOP[i], STOP[i + 1]], p = Math.min(1, (m - a[0]) / (b[0] - a[0])), s = root.style, q = (m - 780) / 300;   // q＝-1（朝）〜1（夕方）
    s.setProperty('--wall', `rgb(${mix(a[1], b[1], p)})`); s.setProperty('--light', `rgb(${mix(a[2], b[2], p)})`); s.setProperty('--sunc', p < .5 ? a[3] : b[3]); s.setProperty('--sunray', `rgb(${mix(a[2], b[2], p)})`);
    s.setProperty('--tp', ((m - 480) / 600).toFixed(4)); s.setProperty('--la', (-q * 36).toFixed(1) + 'deg'); s.setProperty('--lx', (q * 13).toFixed(1) + 'vw'); s.setProperty('--ls', (.92 + Math.abs(q) * .25).toFixed(2));
    const p1 = $('#p1'), p2 = $('#p2'); if (p1) { p1.style.opacity = smooth(530, 640, m); p2.style.opacity = smooth(900, 1010, m); }
    $$('.t').forEach(r => { if (+r.value !== m) r.value = m; r.setAttribute('aria-valuetext', hhmm(Math.round(m / 5) * 5)); }); $$('.tt').forEach(e => { e.textContent = hhmm(Math.round(m / 5) * 5); }); const w = $('.tm'); if (w && w.textContent !== SAY(m)) w.textContent = SAY(m);
    plans.forEach(f => f(m));
  }
  $$('.t').forEach(r => r.addEventListener('input', () => { stop = true; setTime(+r.value); }));
  let stop = false;
  function run(from, to, ms) { if (calm) return setTime(to); const t0 = performance.now(); (function f(t) { if (stop) return; const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; setTime(Math.round((from + (to - from) * e))); if (p < 1) requestAnimationFrame(f); })(t0); }

  /* 葉の影：枝を3本 */
  const leaf = $('#leaf');
  if (leaf) { let h = ''; const R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (const [x0, y0, x1, y1] of [[600, 60, 120, 330], [600, 180, 260, 520], [520, 0, 60, 140]]) { h += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#000" stroke-width="3"/>`; const dir = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI; for (let k = 0; k < 24; k++) { const p = k / 24, x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p, r = 20 + R() * 13, a = dir + (k % 2 ? 1 : -1) * (38 + R() * 26); h += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)}) scale(${(r / 26).toFixed(2)})" d="M4 0Q26 -15 54 0Q26 15 4 0z"/>`; } } leaf.innerHTML = h; }
  if (!calm) { let tick; addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; root.style.setProperty('--sy', (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(3)); }); }, { passive: true }); }
  const hero = $('.hero-ph'); if (hero && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => root.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-120px 0px 0px' }).observe(hero); else root.classList.add('past');

  /* ── 間取り。窓から入る日を、時刻の向きで描く ── */
  const ZONE = Lum.ZONE = {
    maru: { n: '丸テーブル', img: 'seat-maru', t: ['2人がけ 3卓', 'お昼がいちばん明るい席', '大きな窓の正面'], sun: [600, 900] },
    mado: { n: '窓の席', img: 'seat-window', t: ['1人の席 3つ', '朝がいちばん明るい席', 'コンセントあり'], sun: [480, 640] },
    niwa: { n: '中庭', img: 'seat-court', t: ['2人がけ 2卓', '晴れた日だけの外の席', '犬といっしょに座れます'], sun: [570, 960] },
    sofa: { n: 'ソファ', img: 'seat-sofa', t: ['4人がけ 2卓', '夕方がいちばん明るい席', '小さなお子さま用のいすあり'], sun: [860, 1080] },
    hand: { n: '淹れる前の席', img: 'seat-counter', t: ['1人の席 3つ', 'コーヒーを淹れる手もとが見えます', 'いつでも明るさが同じ席'], sun: [0, 0] }
  };
  const table = (x, y, ch) => `<circle class="fu" cx="${x}" cy="${y}" r="25"/>` + ch.map(([a, b]) => `<rect class="fu" x="${x + a - 11}" y="${y + b - 11}" width="22" height="22" rx="4"/>`).join('');
  const LR = [[-44, 0], [44, 0]];
  Lum.plan = (box, { role = 'button', pick, on } = {}) => {
    const g = (k, hit, body, tx, ty) => `<g data-z="${k}" role="${role}" tabindex="0" aria-label="${ZONE[k].n}"><rect class="hit" x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" rx="3"/>${body}<text x="${tx}" y="${ty}">${ZONE[k].n}</text></g>`;
    box.innerHTML = `<svg viewBox="0 0 1000 720" ${role === 'radio' ? 'role="radiogroup"' : 'role="group"'} aria-label="お店の間取り"><defs><clipPath id="room"><rect x="60" y="214" width="880" height="470"/></clipPath></defs>
      <rect class="fl" x="60" y="214" width="880" height="470"/><g class="rays" clip-path="url(#room)"></g>
      ${[[250, 60, 44], [330, 30, 34], [705, 44, 48], [785, 84, 32], [205, 122, 28]].map(([x, y, r]) => `<circle class="tr" cx="${x}" cy="${y}" r="${r}"/>`).join('')}
      <path class="wl" d="M60 214V684H112M206 684H940V214H60"/>
      ${[[56, 262, 9, 70], [56, 348, 9, 70], [56, 434, 9, 70], [300, 210, 92, 9], [406, 210, 92, 9], [512, 210, 92, 9], [618, 210, 92, 9], [936, 262, 9, 92], [936, 370, 9, 92]].map(([x, y, w, h]) => `<rect class="gl" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
      ${g('niwa', [370, 14, 262, 182], table(438, 72, LR) + table(566, 72, LR), 501, 158)}
      ${g('mado', [76, 244, 164, 306], `<rect class="fu" x="72" y="262" width="40" height="242" rx="3"/>` + [292, 383, 474].map(y => `<circle class="fu" cx="142" cy="${y}" r="17"/>`).join(''), 158, 540)}
      ${g('maru', [282, 244, 438, 166], [352, 501, 650].map(x => table(x, 302, LR)).join(''), 501, 386)}
      ${g('sofa', [752, 244, 176, 260], [[300], [412]].map(([y]) => `<rect class="fu" x="886" y="${y - 44}" width="38" height="88" rx="6"/><rect class="fu" x="826" y="${y - 26}" width="42" height="52" rx="3"/><rect class="fu" x="782" y="${y - 30}" width="24" height="24" rx="4"/><rect class="fu" x="782" y="${y + 6}" width="24" height="24" rx="4"/>`).join(''), 840, 494)}
      ${g('hand', [366, 436, 372, 162], [450, 552, 654].map(x => `<circle class="fu" cx="${x}" cy="520" r="17"/>`).join('') + `<rect class="fu" x="386" y="552" width="332" height="32" rx="3"/>`, 552, 486)}
      <rect class="fu" x="386" y="630" width="332" height="40" rx="3"/><circle class="fu" cx="850" cy="622" r="32"/><text x="159" y="${matchMedia('(max-width:899px)').matches ? 650 : 662}">入口</text></svg>`;
    const svg = $('svg', box), ray = $('.rays', box), gs = $$('g[data-z]', box);
    const set = k => gs.forEach(e => { const o = e.dataset.z === k; e.classList.toggle('on', o); e.setAttribute(role === 'radio' ? 'aria-checked' : 'aria-pressed', o); });
    gs.forEach(e => { const f = () => { set(e.dataset.z); pick && pick(e.dataset.z); }; e.addEventListener('click', f); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); f(); } }); });
    const W = [...[262, 348, 434].map(y => [60, y, 60, y + 70, 1, 0]), ...[300, 406, 512, 618].map(x => [x, 214, x + 92, 214, 0, 1]), ...[262, 370].map(y => [940, y, 940, y + 92, -1, 0])];
    plans.push(m => { const f = (14 + (m - 480) / 600 * 152) * Math.PI / 180, dx = Math.cos(f), dy = Math.sin(f), len = 150 + 330 * (1 - dy * .62); let h = ''; for (const [x1, y1, x2, y2, nx, ny] of W) { const k = dx * nx + dy * ny; if (k < .16) continue; for (const [q, o] of [[1, .42], [.62, .5]]) { const L = len * q; h += `<path class="ray" opacity="${(o * Math.min(1, k * 1.5)).toFixed(2)}" d="M${x1} ${y1}L${x2} ${y2}L${(x2 + dx * L).toFixed(0)} ${(y2 + dy * L).toFixed(0)}L${(x1 + dx * L).toFixed(0)} ${(y1 + dy * L).toFixed(0)}z"/>`; } } ray.innerHTML = h; gs.forEach(e => { const [a, b] = ZONE[e.dataset.z].sun; e.classList.toggle('sunny', m >= a && m <= b); }); });
    if (on) set(on); setTime(T); return { set };
  };
  const pl = $('#plan'), sd = $('#std');
  if (pl) { const show = k => { const z = ZONE[k]; sd.innerHTML = `<a class="p" href="images/${z.img}.webp" data-lb="seat" data-cap="${z.n}"><img src="images/${z.img}.webp" width="1200" height="900" alt="${z.n}の席"></a><h3>${z.n}</h3><ul>${z.t.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn" href="yoyaku.html?seki=${k}">この席を予約する</a>`; }; Lum.plan(pl, { pick: show, on: 'maru' }); show('maru'); }

  /* ── 豆 ── */
  const BEAN = [
    { n: 'エチオピア', r: '浅煎り', s: 'レモンと花の香り', v: [5, 1, 2], yen: 600, c: ['tart', '季節のフルーツタルト', 680] },
    { n: 'コスタリカ', r: '中浅煎り', s: 'はちみつの甘さ', v: [4, 2, 3], yen: 600, c: ['baked', '本日の焼き菓子', 300] },
    { n: 'グアテマラ', r: '中煎り', s: 'ナッツとりんごの香り', v: [3, 3, 3], yen: 600, c: ['sand', '厚切りタマゴサンド', 880] },
    { n: 'ルミエールブレンド', r: '中深煎り', s: 'やわらかい苦みとチョコレートの香り', v: [2, 4, 4], yen: 550, c: ['pudding', '自家焙煎珈琲のプリン', 520] },
    { n: 'マンデリン', r: '深煎り', s: 'こっくりした苦みとハーブの香り', v: [1, 5, 5], yen: 600, c: ['basque', 'バスクチーズケーキ', 620] }];
  const bd = $('#bean');
  if (bd) {
    const today = [0, 1, 2, 4][Kit.day().getDate() % 4], bs = $$('.bn-p button');
    const show = i => { const b = BEAN[i]; bs.forEach((e, k) => e.setAttribute('aria-pressed', k === i)); $('.bn-x i').style.setProperty('--at', 5 + i * 22.5 + '%');
      bd.innerHTML = `<div>${i === today ? '<span class="today">本日のシングルオリジン</span>' : ''}<h3>${b.n}</h3><p class="f1">${b.r}　${b.s}　${b.yen}円</p><dl class="pane">${['すっぱさ', '苦み', 'コク'].map((t, k) => `<div><dt>${t}</dt>${[1, 2, 3, 4, 5].map(j => `<i style="--k:${j}" ${j <= b.v[k] ? 'data-on' : ''}></i>`).join('')}<dd class="sr">5つのうち${b.v[k]}</dd></div>`).join('')}</dl></div>
      <a class="bn-c" href="images/m-${b.c[0]}.webp" data-lb="bean${i}" data-cap="${b.c[1]}"><img src="images/m-${b.c[0]}.webp" width="1200" height="1200" alt="${b.c[1]}"><span class="jp">合うもの<b>${b.c[1]}</b>${b.c[2]}円${b.c[2] === 300 ? 'から' : ''}</span></a>`;
      requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-on]', bd).forEach(e => e.classList.add('on')))); };
    bs.forEach((e, i) => e.addEventListener('click', () => show(i))); show(3);
  }

  /* ── メニュー：名前に合わせて写真を替える。スマホは、送ると真ん中の1つに替わる ── */
  const mn = $('#mn'), mph = $('#mph');
  if (mn) {
    const rows = $$('button', mn), pics = {}; let cur;
    const show = b => { if (b === cur) return; cur = b; const k = b.dataset.p, name = b.firstChild.textContent; rows.forEach(r => r.setAttribute('aria-pressed', r === b)); mph.href = `images/m-${k}.webp`; mph.dataset.cap = name + '　' + $('i', b).textContent;
      if (!pics[k]) { pics[k] = k === 'tart' ? $('img', mph) : el(`<img src="images/m-${k}.webp" width="1200" height="1200" alt="${name}">`); if (!pics[k].isConnected) mph.append(pics[k]); } const im = pics[k]; const go = () => { if (cur === b) for (const j in pics) pics[j].classList.toggle('on', j === k); }; im.complete ? requestAnimationFrame(go) : im.addEventListener('load', go, { once: true }); };
    rows.forEach(r => { r.addEventListener('click', () => show(r)); r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(r); }); r.addEventListener('focus', () => Kit.keys && show(r)); }); show(rows[4]);
    let tk; addEventListener('scroll', () => { if (tk || innerWidth > 899) return; tk = requestAnimationFrame(() => { tk = 0; const a = mn.getBoundingClientRect(); if (a.top > innerHeight * .75 || a.bottom < innerHeight * .4) return; const y = innerHeight * .68; let best, d = 1e9; rows.forEach(r => { const b = r.getBoundingClientRect(), v = Math.abs(b.top + b.height / 2 - y); if (v < d) { d = v; best = r; } }); if (best) show(best); }); }, { passive: true });
    Kit.see(mn, () => { if (!navigator.connection || !navigator.connection.saveData) rows.forEach(r => { new Image().src = `images/m-${r.dataset.p}.webp`; }); }, { margin: '600px 0px' });
  }

  /* ── 営業中・カレンダー・お知らせ ── */
  const st = Kit.hours(WEEK, isOff), ob = $('#open');
  if (ob) { const b = $('b', ob); if (st.open) { b.textContent = `営業中 ${st.until}まで`; b.className = 'on'; } else b.textContent = st.in === 0 ? `今日は${st.next}から` : `次は${Kit.mdw(st.date)} ${st.next}から`; }
  const cb = $('#calb');
  if (cb) {
    const n = Kit.day(); let k = n.getDate() > 24 ? 1 : 0; const A = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>', B = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
    const draw = () => { const d0 = new Date(n.getFullYear(), n.getMonth() + k, 1); cb.innerHTML = `<div class="cal-h"><button type="button" aria-label="前の月" ${k ? '' : 'disabled'}>${A}</button><span>${d0.getFullYear()}年${d0.getMonth() + 1}月</span><button type="button" aria-label="次の月" ${k < 2 ? '' : 'disabled'}>${B}</button></div><table><thead><tr>${[...'日月火水木金土'].map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${Kit.month(d0.getFullYear(), d0.getMonth()).map(w => `<tr>${w.map(d => !d ? '<td></td>' : `<td class="${d < n ? 'past ' : ''}${isOff(d) ? 'off' : ''}">${+d === +n ? `<b aria-label="今日 ${d.getDate()}日">${d.getDate()}</b>` : d.getDate()}${isOff(d) ? '<small>休み</small>' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`; const [p, q] = $$('button', cb); p.onclick = () => { k--; draw(); }; q.onclick = () => { k++; draw(); }; };
    draw();
    const sun = Kit.day((7 - n.getDay()) % 7 + 7), ago = d => { const x = Kit.day(-d); return `<time datetime="${Kit.iso(x)}">${x.getFullYear()}年${Kit.md(x)}</time>`; };
    $('#news').innerHTML = [['m-tart', 3, '季節のフルーツタルトが新しくなりました'], ['ig-09', 9, `${Kit.mdw(sun)} 朝の市場に店を出します`], ['ig-02', 18, 'コーヒー豆の量り売りをはじめました']].map(([i, d, t]) => `<li><img src="images/${i}.webp" width="600" height="600" alt="" loading="lazy"><div>${ago(d)}<b>${t}</b></div></li>`).join('');
  }

  /* ── はじまり：朝8時から、今の時刻（閉まっているときは昼）まで日が動く ── */
  const nw = Kit.now(), nm = nw.getHours() * 60 + nw.getMinutes(), goal = +new URLSearchParams(location.search).get('t') || (nm >= 480 && nm <= 1080 ? Math.round(nm / 5) * 5 : 720);
  Lum.time = setTime; setTime(hero && !calm && !root.classList.contains('seen') ? 480 : goal);
  Kit.start({ min: 850 }).then(() => { if (hero && !calm) setTimeout(() => run(T, goal, 1900), 350); });
})();
