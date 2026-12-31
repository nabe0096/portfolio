/* ひので坂：24時間の時計・給与明細・1か月の休み・数字の絵・向いている仕事。日付と時刻は Kit（日本時間）から */
(function () {
  'use strict';
  window.JP_KEEP = ['送り迎え'];
  const { $, $$, el, calm } = Kit, D = document, root = D.documentElement, hm = t => { const m = Math.round((((t % 24) + 24) % 24) * 60); return Math.floor(m / 60) % 24 + ':' + String(m % 60).padStart(2, '0'); };
  const roll = (n, to) => { const from = +n.textContent.replace(/,/g, ''), t0 = performance.now(); cancelAnimationFrame(n._r); if (calm || from === to) { n.textContent = Kit.yen(to); return; } const f = t => { const p = Math.min(1, (t - t0) / 300), e = 1 - Math.pow(1 - p, 3); n.textContent = Kit.yen(from + (to - from) * e); if (p < 1) n._r = requestAnimationFrame(f); }; n._r = requestAnimationFrame(f); };

  /* ── 応募の台：電話の受付（毎日 9:00〜17:00）。見本の説明が見えたら、どく ── */
  const h = Kit.hours(Array(7).fill([['9:00', '17:00']])), uke = h.open ? '採用の電話　' + h.until + 'まで受付中' : '採用の電話　' + (h.in ? '明日' : '今日') + ' ' + h.next + 'から';
  $('#uke').textContent = uke; $('#ukd').textContent = '9:00〜17:00（土日も）' + (h.open ? '　いま受付中' : '');
  new IntersectionObserver(([e]) => root.classList.toggle('end', e.isIntersecting), { rootMargin: '0px 0px -70px 0px' }).observe($('.mihon'));

  /* ── 24時間の時計。正午が上、夜中が下。t は時（16.5＝16:30）、夜勤は 33.5 まで数える ── */
  const PH = { asa: ['朝のあいさつをするスタッフ', '50% 50%'], d1: ['タブレットを見て話すスタッフ', '50% 50%'], d2: ['食事を手伝うスタッフ', '50% 50%'], d3: ['みんなで体操', '50% 50%'], d4: ['夜の廊下を見回るスタッフ', '50% 50%'], d5: ['休憩室でお茶を飲むスタッフ', '50% 50%'], d6: ['庭を散歩する入居者とスタッフ', '50% 50%'], furo: ['お風呂のしたくをするスタッフ', '50% 50%'], ocha: ['おやつの時間', '50% 50%'], yugohan: ['夕ごはん', '50% 50%'], neru: ['寝るしたくを手伝うスタッフ', '50% 50%'], kamin: ['仮眠室', '50% 50%'], kiroku: ['夜の記録', '50% 50%'], kango: ['血圧をはかる看護職', '50% 50%'] };
  const SH = {
    haya: { a: 7, b: 16, ev: [[7, '朝のあいさつ', 'カーテンを開けて、起きるのを手伝います。', 'asa'], [7.5, '朝ごはん', '食べる早さに合わせて、となりで手伝います。', 'd2'], [8.5, '申し送り', '夜の様子を聞いて、日勤とそろえます。', 'd1'], [9.5, 'お風呂', 'リフトを使うので、力はいりません。', 'furo'], [11, '休憩', '1時間。スタッフの部屋でゆっくりできます。', 'd5'], [12, '昼ごはん', 'その日の体調を見ながら手伝います。', 'd2'], [14, '体操と歌', '職員もいっしょに体を動かします。', 'd3'], [15, 'おやつ', 'お茶を飲みながら、昔の話を聞きます。', 'ocha']] },
    nichi: { a: 8.5, b: 17.5, ev: [[8.5, '申し送り', '夜の様子を、夜勤の人から聞きます。', 'd1'], [9, '体調を見る', '看護職といっしょに、血圧と体温を見ます。', 'kango'], [10, 'お風呂', 'リフトを使うので、力はいりません。', 'furo'], [12, '昼ごはん', 'となりにすわって、話しながら手伝います。', 'd2'], [13, '休憩', '1時間。スタッフの部屋でゆっくりできます。', 'd5'], [14, '体操と歌', '職員もいっしょに体を動かします。', 'd3'], [15, 'おやつ', 'お茶を飲みながら、昔の話を聞きます。', 'ocha'], [16, '庭の散歩', '天気のいい日は、車いすで庭に出ます。', 'd6']] },
    oso: { a: 10.5, b: 19.5, ev: [[10.5, 'お風呂', 'リフトを使うので、力はいりません。', 'furo'], [12, '昼ごはん', 'となりにすわって、話しながら手伝います。', 'd2'], [13.5, '休憩', '1時間。スタッフの部屋でゆっくりできます。', 'd5'], [14.5, '体操と歌', '途中から入って、最後まで見守ります。', 'd3'], [15, 'おやつ', 'お茶を飲みながら、昔の話を聞きます。', 'ocha'], [16, '庭の散歩', '天気のいい日は、車いすで庭に出ます。', 'd6'], [17.5, '夕ごはん', '1日の話を聞きながら手伝います。', 'yugohan'], [19, '寝るしたく', '着がえを手伝って、おやすみなさい。', 'neru']] },
    yakin: { a: 16.5, b: 33.5, ev: [[16.5, '申し送り', '昼の様子を、日勤の人から聞きます。', 'd1'], [17.5, '夕ごはん', '遅番の人といっしょに手伝います。', 'yugohan'], [19, '寝るしたく', '着がえを手伝って、おやすみなさい。', 'neru'], [21, '見回り', '2時間に1回、2人で部屋を回ります。', 'd4'], [24, '仮眠', '2時間。もう1人が起きて見守ります。', 'kamin'], [26, '見回りと記録', '記録はタブレットに入れるだけです。', 'kiroku'], [30, '朝のあいさつ', 'カーテンを開けて、起きるのを手伝います。', 'asa'], [31, '朝ごはん', '早番の人といっしょに手伝います。', 'd2'], [32.5, '申し送り', '日勤の人に伝えて、9:30に帰ります。', 'd1']] }
  };
  (function () {
    const box = $('#clock'), sec = $('#tokei'), ph = $('#tkph'), say = $('#tkn'), list = $('#tkl'), NS = 'http://www.w3.org/2000/svg', deg = t => (t - 12) * 15;
    const pt = (t, r) => { const a = (deg(t) - 90) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)].map(v => v.toFixed(1)); };
    const line = (t, a, b, c = '') => { const [x, y] = pt(t, a), [u, v] = pt(t, b); return `<line class="${c}" x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`; };
    let ticks = ''; for (let i = 0; i < 24; i++) { if (i % 3) ticks += line(i, 268, 278, 's'); else { const [x, y] = pt(i, 254); ticks += `<text x="${x}" y="${y}" data-t="${i}">${i}</text>`; } }
    const svg = el(`<svg viewBox="-340 -340 680 680" aria-hidden="true"><circle class="ck-r" r="300"/><path class="ck-n" d="M300 0A300 300 0 0 1-300 0"/><circle class="ck-a" r="300" pathLength="24"/><g class="ck-k">${ticks}</g><g class="ck-e"></g><g class="ck-g"><line class="ck-h" x1="0" y1="-226" x2="0" y2="-276"/></g></svg>`);
    box.prepend(svg);
    const knob = el('<div class="ck-b" role="slider" tabindex="0" aria-label="時刻" aria-valuemin="0" aria-valuemax="1439"></div>'); box.append(knob);
    const arc = $('.ck-a', svg), hand = $('.ck-g', svg), dots = $('.ck-e', svg), n = Kit.now(), start = n.getHours() + n.getMinutes() / 60; let cur = null, t = start, rot = deg(start), ev = null, imnow = true;
    const inS = (k, x) => { const s = SH[k]; return x >= s.a && x < s.b ? x : x + 24 >= s.a && x + 24 < s.b ? x + 24 : null; };
    const pick = x => ['haya', 'nichi', 'oso', 'yakin'].filter(k => inS(k, x) !== null);
    const first = x => x >= 7 && x < 8.5 ? 'haya' : x >= 8.5 && x < 17.5 ? 'nichi' : x >= 17.5 && x < 19.5 ? 'oso' : 'yakin';
    const sky = x => x >= 5 && x < 7 ? 'asa' : x >= 7 && x < 17 ? 'hiru' : x >= 17 && x < 19 ? 'yu' : 'yoru';
    const photo = k => { let i = $(`img[data-k="${k}"]`, ph); if (!i) { i = new Image(); i.dataset.k = k; i.alt = PH[k][0]; i.width = 1200; i.height = 900; i.style.objectPosition = PH[k][1]; i.src = `images/${k}.webp`; ph.append(i); i.offsetWidth; } $$('img', ph).forEach(m => m.classList.toggle('on', m === i)); ph.href = `images/${k}.webp`; };
    const fit = () => box.style.setProperty('--cw', box.clientWidth + 'px');
    $('img', ph).dataset.k = 'd2'; fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
    function shift(k) {
      if (cur === k) return; cur = k; const s = SH[k];
      arc.style.strokeDasharray = `${s.b - s.a} ${24 - s.b + s.a}`; arc.style.transform = `rotate(${deg(s.a) - 90}deg)`;
      dots.innerHTML = s.ev.map((e, i) => { const [x, y] = pt(e[0], 300); return i ? `<circle data-i="${i}" cx="${x}" cy="${y}" r="6"/>` : ''; }).join('');
      $$('#shift button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === k));
      list.replaceChildren(...s.ev.map((e, i) => { const li = el(`<li><button type="button" data-i="${i}"><i>${hm(e[0])}</i>${e[1]}</button></li>`); return li; }), el(`<li class="end"><i>${hm(s.b)}</i>帰る</li>`)); list.style.setProperty('--n', Math.ceil((s.ev.length + 1) / 2)); ev = null;
      [...new Set(s.ev.map(e => e[3]))].forEach(p => { if (sec.dataset.near) new Image().src = `images/${p}.webp`; });
    }
    function at(x, o = {}) {   // x＝0〜24。近い道をまわって針を動かす
      x = ((x % 24) + 24) % 24; const k = o.shift || (cur && inS(cur, x) !== null ? cur : first(x)); shift(k);
      const abs = inS(k, x), i = SH[k].ev.filter(e => e[0] <= abs + 1e-6).length - 1, e = SH[k].ev[i]; t = x;
      let d = deg(x) - rot; d -= Math.round(d / 360) * 360; rot += d; box.classList.toggle('mv', !!o.move);
      knob.style.setProperty('--r', rot + 'deg'); hand.style.transform = `rotate(${rot}deg)`; sec.dataset.sky = sky(x);
      $$('.ck-k text', svg).forEach(m => { const g = Math.abs(x - m.dataset.t); m.classList.toggle('off', Math.min(g, 24 - g) < 1); });   // 針の下の数字は消す
      imnow = !!o.now; const b = $('.tk-t b', say); b.textContent = hm(x); let m = $('.tk-t i', say); if (imnow && !m) $('.tk-t', say).prepend(el('<i>いま</i>')); else if (!imnow && m) m.remove();
      if (e !== ev) { ev = e; $('h3', say).textContent = e[1]; $('.tk-x', say).textContent = e[2]; ph.dataset.cap = e[1] + '　' + e[2]; photo(e[3]); $$('button', list).forEach((c, j) => j === i ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')); }
      knob.setAttribute('aria-valuenow', Math.round(x * 60)); knob.setAttribute('aria-valuetext', hm(x) + ' ' + e[1]);
    }
    const ang = e => { const r = box.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 90; return Math.round((a / 15 + 12) * 4) / 4; }, rad = e => { const r = box.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; };
    knob.addEventListener('pointerdown', e => { e.preventDefault(); knob.setPointerCapture(e.pointerId); knob.focus({ preventScroll: true }); const mv = v => at(ang(v)), up = () => { knob.removeEventListener('pointermove', mv); knob.removeEventListener('pointerup', up); knob.removeEventListener('pointercancel', up); }; knob.addEventListener('pointermove', mv); knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up); });
    box.addEventListener('click', e => { if (e.target.closest('.ck-b,.tk-ph')) return; const r = rad(e); if (r < .36 || r > .5) return; const c = e.target.closest('[data-i]'); at(c ? SH[cur].ev[c.dataset.i][0] : ang(e), { move: true }); });
    knob.addEventListener('keydown', e => { const s = { ArrowRight: .25, ArrowUp: .25, ArrowLeft: -.25, ArrowDown: -.25, PageUp: 1, PageDown: -1 }[e.key]; if (!s) return; e.preventDefault(); at(Math.round((t + s) * 4) / 4, { move: true }); });
    $('#shift').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.s; at(inS(k, t) !== null && !imnow ? t : inS(k, start) !== null ? start : SH[k].a, { shift: k, move: true, now: inS(k, start) !== null && (imnow || inS(k, t) === null) }); });
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) at(SH[cur].ev[b.dataset.i][0], { move: true }); });
    const step = s => { const E = SH[cur].ev, i = E.indexOf(ev) + s; at(E[(i + E.length) % E.length][0], { shift: cur, move: true }); };
    const nav = el('<div class="tk-m"><button type="button">前の仕事</button><button type="button">次の仕事</button></div>'); say.after(nav); $('button', nav).onclick = () => step(-1); $('button+button', nav).onclick = () => step(1);
    at(start, { now: true });
    /* 見えたら、針が3時間ぶん回って今の時刻で止まる */
    Kit.see(sec, () => { sec.dataset.near = 1; [...new Set(SH[cur].ev.map(e => e[3]))].forEach(p => { new Image().src = `images/${p}.webp`; }); }, { th: 0, margin: '600px 0px' });
    if (!calm) { const r = rot; box.classList.remove('mv'); knob.style.setProperty('--r', r - 60 + 'deg'); hand.style.transform = `rotate(${r - 60}deg)`; Kit.see(box, () => { if (rot !== r) return; box.classList.add('mv'); knob.style.setProperty('--r', r + 'deg'); hand.style.transform = `rotate(${r}deg)`; }, { th: .45 }); }
  })();

  /* ── 先輩の話：押した人がひろがる ── */
  (function () {
    const r = $('#hir'), it = $$('.hi-i', r), on = i => { r.dataset.on = i; it.forEach((a, k) => { a.classList.toggle('on', k === i); $('.hi-b', a).setAttribute('aria-expanded', k === i); $('.hi-t', a).inert = k !== i; }); };
    on(0); it.forEach((a, i) => $('.hi-b', a).addEventListener('click', () => on(i)));
    $$('[data-hito]').forEach(a => a.addEventListener('click', () => on(+a.dataset.hito))); const k = it.findIndex(a => '#' + a.id === location.hash); if (k > 0) on(k);
  })();

  /* ── 給料：基本給 168,000＋経験、処遇改善 30,000、資格、夜勤 6,000円×回。年収は賞与 3.5か月分を入れる ── */
  (function () {
    let yak = 2; const shi = [0, 5000, 10000, 17000], k = $('#kkei'), bars = $$('.slip-b i'); $('#slipm').textContent = Kit.now().getMonth() + 1 + '月分の目安';
    const go = () => {
      const s = +$('#kshi :checked').value, y = +k.value, base = 168000 + Math.round(y * 50 / 15) * 1000, v = [base, 30000, shi[s], yak * 6000], sum = v.reduce((a, b) => a + b);
      v.forEach((x, i) => { roll($('#s' + i), x); bars[i].style.width = `calc(${x / 289000 * 100}% - 2px)`; }); roll($('#st'), sum); roll($('#sy'), Math.round((sum * 12 + base * 3.5) / 10000));
      $('#s3n').textContent = yak ? `6,000円×${yak}回` : ''; $('#kyo').textContent = yak + '回'; $('#kkeio').textContent = y ? (y > 14 ? '15年以上' : y + '年') : 'はじめて'; k.style.setProperty('--p', y / 15 * 100 + '%'); k.setAttribute('aria-valuetext', $('#kkeio').textContent);
      $$('.ky-n button').forEach(b => { b.disabled = b.dataset.n < 0 ? yak < 1 : yak > 3; });
    };
    $('.ky-n').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { yak = Math.max(0, Math.min(4, yak + +b.dataset.n)); go(); } }); $('#kshi').addEventListener('change', go); k.addEventListener('input', go); go();
  })();

  /* ── 1か月の休み：休み9日（2月は8日）・夜勤の後は 明け→休み・続けて働くのは5日まで。条件に合う並びを毎月つくる ── */
  (function () {
    const n = Kit.now(), Y = n.getFullYear(), M = n.getMonth(), N = new Date(Y, M + 1, 0).getDate(), off = M === 1 ? 8 : 9, first = new Date(Y, M, 1).getDay(), sat = 1 + (6 - first + 7) % 7 + 14; let seed = 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const make = (nights, must, sd) => {   // must＝必ず休みの日
      seed = sd; let best = null, bs = -1e9;
      for (let z = 0; z < 1600; z++) {
        const a = Array(N + 1).fill(''); must.forEach(d => { a[d] = '休'; }); let y = 0, g = 0;
        while (y < nights && g++ < 40) { const d = 2 + Math.floor(rnd() * (N - 3)); if (a[d] || a[d + 1] || (d + 2 <= N && a[d + 2] && a[d + 2] !== '休') || a[d - 1] === '夜' || a[d - 1] === '明') continue; a[d] = '夜'; a[d + 1] = '明'; if (d + 2 <= N) a[d + 2] = '休'; y++; }
        if (y < nights) continue; let r = a.filter(x => x === '休').length; if (r > off) continue; g = 0;
        while (r < off && g++ < 60) { const d = 1 + Math.floor(rnd() * N); if (!a[d]) { a[d] = '休'; r++; } } if (r < off) continue;
        let run = 0, mx = 0, s = 0; for (let d = 1; d <= N; d++) { if (a[d] === '休') { if (run === 1) s -= 3; run = 0; } else { run++; mx = Math.max(mx, run); } } if (mx > 5) continue;
        const rest = []; let q = 0; for (let d = 1; d <= N + 1; d++) { if (a[d] === '休') q++; else { if (q) rest.push(q); q = 0; } } const long = Math.max(...rest); s -= mx * 2; s += must.length === 3 ? (long === 3 ? 8 : -20) : (rest.filter(x => x === 2).length >= 1 ? 4 : -6) + (long > 2 ? -9 : 0);
        const ys = a.map((x, i) => x === '夜' ? i : 0).filter(Boolean); for (let i = 1; i < ys.length; i++) s += Math.min(ys[i] - ys[i - 1], 7) * .8; if (s > bs) { bs = s; best = a; }
      }
      const c = ['早', '日', '日', '遅']; let p = ''; for (let d = 1; d <= N; d++) if (!best[d]) { let x = c[Math.floor(rnd() * 4)]; if (p === '遅' && x === '早') x = '日'; if (best[d + 1] === '夜' && x === '遅') x = '日'; best[d] = p = x; } else p = best[d]; return best;
    };
    const MODE = { futsu: [4, [], '', 7], kodomo: [4, [sat], '発表会', 11], ren: [4, [sat, sat + 1, sat + 2], '旅行', 23], nashi: [0, [], '', 5] }, memo = {}, C = { 休: 'kyu', 夜: 'yoru', 明: 'ake' }, L = { 早: '早番', 日: '日勤', 遅: '遅番', 夜: '夜勤', 明: '明け', 休: '休み' };
    const box = $('#yac'), sum = $('#yar'), draw = m => {
      const [nt, must, fuda, sd] = MODE[m], a = memo[m] || (memo[m] = make(nt, must, sd)), cells = Kit.month(Y, M).flat(); let lg = 0, q = 0; for (let d = 1; d <= N + 1; d++) { if (a[d] === '休') q++; else { lg = Math.max(lg, q); q = 0; } }
      box.innerHTML = `<div class="ro" role="img" aria-label="${M + 1}月の働き方の例。休みは${a.filter(x => x === '休').length}日、夜勤は${nt}回">` + [...'日月火水木金土'].map(w => `<p class="ro-w">${w}</p>`).join('') + cells.map(c => { if (!c) return '<div class="ro-d no"></div>'; const d = c.getDate(), s = a[d]; return `<div class="ro-d ${C[s] || ''}${must.includes(d) ? ' fuda' : ''}${d === n.getDate() ? ' now' : ''}" style="--i:${d}"${must.includes(d) ? ` data-f="${fuda}"` : ''}><small>${d}</small><b>${L[s]}</b></div>`; }).join('') + '</div>';
      const r = $('.ro', box); r.offsetWidth; r.classList.add('go'); sum.innerHTML = `<div><dt>${M + 1}月の休み</dt><dd><b>${a.filter(x => x === '休').length}</b>日</dd></div><div><dt>夜勤</dt><dd><b>${nt}</b>回</dd></div><div>${must.length === 1 ? `<dt>${must[0]}日の${fuda}</dt><dd><b>行ける</b></dd>` : `<dt>最長の連休</dt><dd><b>${lg}</b>日</dd>`}</div>`;
      $$('#yab button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    };
    $('#yab').addEventListener('click', e => { const b = e.target.closest('button'); if (b) draw(b.dataset.m); }); draw('futsu');
  })();

  /* ── 数字の絵 ── */
  (function () {
    const hito = (x, y, c, i, s = 1) => `<g class="${c}" style="--i:${i}" transform="translate(${x} ${y}) scale(${s})"><circle cx="20" cy="12" r="11"/><path d="M2 58V42a16 16 0 0 1 16-16h4a16 16 0 0 1 16 16v16z"/></g>`, put = (g, w, hh, s) => { g.innerHTML = `<svg viewBox="0 0 ${w} ${hh}">${s}</svg>`; };
    $$('.su-g').forEach(g => { const N = +g.dataset.n, O = +g.dataset.on, k = g.dataset.g; let s = '';
      if (k === 'hito') { for (let i = 0; i < N; i++) s += hito(i % 9 * 48 + (i > 17 ? 48 : 0), Math.floor(i / 9) * 70, i < O ? 'onn' : 'off', i); put(g, 424, 200, s); }
      if (k === 'fuda') { for (let i = 0; i < N; i++) s += `<rect class="${i < O ? 'onn' : 'off'}" style="--i:${i}" x="${i % 5 * 62}" y="${Math.floor(i / 5) * 40}" width="56" height="34" rx="2"/>`; put(g, 304, 194, s); }
      if (k === 'oyako') { for (let i = 0; i < N; i++) s += hito(i % 4 * 76, Math.floor(i / 4) * 78, 'onn', i * 2) + hito(i % 4 * 76 + 40, Math.floor(i / 4) * 78 + 27, 'onn', i * 2 + 1, .53); put(g, 290, 138, s); } });
    let s = '', i = 0; [[20, 13], [30, 16], [40, 11], [50, 6], [60, 2]].forEach(([a, c], k) => { for (let j = 0; j < c; j++) s += hito(k * 176 + (j % 4) * 38, 196 - Math.floor(j / 4) * 56 - 50, 'onn', i++, .78); s += `<text x="${k * 176 + 72}" y="232">${a}代</text>`; }); $('#toshi').innerHTML = `<svg viewBox="0 -30 856 270">${s}</svg>`;
    Kit.see('.su-g,.su-e', e => e.classList.add('in'), { th: .3 });
  })();

  /* ── 向いている仕事：答えると写真の高さが変わる ── */
  (function () {
    const J = { kaigo: ['介護職', '話すのが好きな人に、いちばん合います。資格がなくても始められます。', q => 1 + 2 * q[0] + .5 * q[1] + .4 * q[2]], yakin: ['夜勤専従', '夜に強い人へ。1回27,000円で、月に4回から働けます。', q => .2 * q[0] + 3 * q[1]], chori: ['調理', '作るのが好きな人へ。80人分の食事を6人で作ります。', q => -.3 * q[0] - .3 * q[1] + 3 * q[2]], sogei: ['送迎', '話すのも運転も好きな人へ。朝だけ・夕方だけもできます。', q => 1.6 * q[0] - q[1] - 1.2 * q[2]], jimu: ['事務', '静かに、こつこつ進めたい人へ。週3日からできます。', q => -2 * q[0] - q[1] - q[2]] }, bs = $$('#muk button'), out = $('#mud'); let top = 'kaigo';
    const show = k => { bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('h3', out).textContent = J[k][0]; $('p', out).textContent = J[k][1]; const a = $('a', out); a.textContent = J[k][0] + 'に応募する'; a.href = 'entry.html?job=' + k; };
    const go = () => { const q = [1, 2, 3].map(i => +$(`[name=q${i}]:checked`).value), v = Object.keys(J).map(k => [k, J[k][2](q)]), mx = Math.max(...v.map(x => x[1])), mn = Math.min(...v.map(x => x[1])); v.forEach(([k, x]) => { const b = bs.find(c => c.dataset.k === k), p = (x - mn) / (mx - mn || 1); b.style.setProperty('--v', (.5 + .5 * Math.pow(p, 1.4)).toFixed(3)); b.classList.toggle('top', x === mx); if (x === mx) top = k; }); show(top); };
    $('#muq').addEventListener('change', go); $('#muk').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); go();
  })();

  /* ── 入ったあと：先輩（紺）と新しい人（黄）の近さ ── */
  (function () {
    const man = (x, f, s = 1, st = '') => `<g transform="translate(${x} ${96 - 78 * s}) scale(${s})" fill="${f}" ${st}><circle cx="24" cy="15" r="14"/><path d="M2 78V54a20 20 0 0 1 20-20h4a20 20 0 0 1 20 20v24z"/></g>`, K = '#17233f', Y = '#ffc928', o = `stroke="${K}" stroke-width="3"`;
    const F = [man(0, K) + man(50, Y, 1, o), man(0, K) + `<path d="M84 8V96" stroke="${K}" stroke-width="7"/>` + man(120, Y, 1, o), man(0, Y, 1, o) + man(172, K, .62), man(0, Y, 1, o) + man(50, '#fff', 1, o)];
    $$('#atl svg').forEach((s, i) => { s.innerHTML = F[i]; });
  })();

  /* ── 募集している仕事：上の帯から来たら、その行を開く ── */
  const openJob = () => { const d = location.hash.length > 1 && D.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; };
  addEventListener('hashchange', openJob); openJob(); $$('.jb a').forEach(a => a.addEventListener('click', () => { const d = $(a.getAttribute('href')); if (d) d.open = true; }));

  /* ── Instagram ── */
  $('#igin').innerHTML = [['d3', '体操の時間'], ['meshi', '今日の昼ごはん'], ['d6', '庭の散歩'], ['tanjo', '誕生日のお祝い'], ['ocha', 'おやつの時間'], ['niwa', '庭の花'], ['inu', '遊びに来た犬'], ['kenshu', '新しい職員の研修'], ['chori', '調理場から'], ['d2', '昼ごはん'], ['kango', '体調を見る'], ['d5', '休憩の時間']].map(([k, c]) => `<a href="images/ig-${k}.webp" data-lb="ig" data-cap="${c}"><img src="images/ig-${k}.webp" width="640" height="640" alt="${c}" loading="lazy"></a>`).join('');

  /* ── 地図 ── */
  $('.mp-m').innerHTML = `<rect width="900" height="620" fill="#eef0f4"/><path d="M0 470Q240 430 420 470T900 430V620H0z" fill="#dfe3ea"/><path d="M-10 540Q230 500 430 540T910 500" fill="none" stroke="#fff" stroke-width="26"/>
    <g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-20 330H920" stroke-width="34"/><path d="M250-20V640" stroke-width="22"/><path d="M620 640V330Q620 210 700 150T800-20" stroke-width="22"/><path d="M-20 130H460" stroke-width="14"/><path d="M430-20V330" stroke-width="14"/></g>
    <path d="M560 130Q640 30 760 60T880 190 780 280 600 250 560 130z" fill="#ffe38a"/>
    <path d="M150 330H590Q620 330 620 300 624 214 700 160" fill="none" stroke="#17233f" stroke-width="9" stroke-dasharray="2 17" stroke-linecap="round"/>
    <path d="M-20 420H920" stroke="#17233f" stroke-width="7"/><path d="M-20 420H920" stroke="#fff" stroke-width="3.4" stroke-dasharray="20 20"/><rect x="96" y="398" width="112" height="44" fill="#17233f"/>
    <g font-size="25" font-weight="700" fill="#17233f"><text x="152" y="482" text-anchor="middle">見本駅</text><text x="360" y="300" text-anchor="middle">バスで12分</text><text class="n" x="722" y="236" text-anchor="middle" font-size="31">ひので坂</text></g>
    <g transform="translate(700 92)"><circle cx="32" cy="17" r="26" fill="#ffc928" stroke="#fff" stroke-width="5"/><path d="M-12 62V42C10 18 26 20 42 30S66 36 78 24V62z" fill="#17233f"/></g>`;

  Kit.start({ min: 720 });
})();
