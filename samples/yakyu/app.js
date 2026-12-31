/* さくら台イーグルス：1ページ目の動き */
(() => {
  'use strict';
  const K = window.Kit, T = window.Team, { $, $$, el, calm } = K, { flap, plan, G, HOME, GYM, now } = T, root = document.documentElement;
  const press = (g, b) => $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)), wide = matchMedia('(min-width:900px)');
  const lamps = (box, b, s, o) => $$('.so', box).forEach((p, i) => $$('.lp', p).forEach((l, j) => l.classList.toggle('on', j < [b, s, o][i])));

  /* ── 最初の画面：チーム名の札・時計・ランプ ── */
  const nm = $$('.bd-nm .pl'), tx = nm.map(p => p.textContent); if (!calm) nm.forEach(p => { p.textContent = ''; p.dataset.t = ''; });
  const so = $('.bd-so'); $('.ck-t', so).innerHTML = Array.from({ length: 12 }, (_, i) => `<path d="M60 ${i % 3 ? 10 : 9}V${i % 3 ? 15 : 19}" style="transform:rotate(${i * 30}deg)"/>`).join('');
  const tick = () => { const n = K.now(), m = n.getMinutes(), h = n.getHours() % 12; $('.ck-h').style.transform = `rotate(${h * 30 + m / 2}deg)`; $('.ck-m').style.transform = `rotate(${m * 6}deg)`; }; tick(); setInterval(tick, 15000);
  K.start({ min: 1180, max: 2600 }).then(() => { nm.forEach((p, i) => flap(p, tx[i], 40 + i * 48)); $$('.lp', so).forEach((l, i) => setTimeout(() => l.classList.add('on'), calm ? 0 : 260 + i * 80)); });

  /* 打順にマウスを当てると、真ん中の写真がその欄の写真になる */
  if (matchMedia('(hover:hover) and (min-width:900px)').matches) {
    const box = $('.bd-ph'), im = {}; let t;
    addEventListener('load', () => setTimeout(() => $$('.bd-no a').forEach(a => { const i = new Image(); i.src = `images/${a.dataset.ph}.webp`; i.alt = ''; i.className = 'sw'; im[a.dataset.ph] = i; box.append(i); }), 900));
    const show = n => { clearTimeout(t); for (const k in im) im[k].classList.toggle('on', k === n); };
    $$('.bd-no a').forEach(a => { a.addEventListener('pointerenter', () => show(a.dataset.ph)); a.addEventListener('focus', () => { if (K.keys) show(a.dataset.ph); }); a.addEventListener('blur', () => show()); });
    $('.bd-no').addEventListener('pointerleave', () => { t = setTimeout(show, 160); });
  }

  /* つぎの練習（いまやっていれば、ランプがつく） */
  const nx = T.next(); if (nx) {
    const w = { r: '練習', s: '試合', e: nx.p.n, f: '練習' }[nx.p.k], near = nx.n === 0 ? '今日' : nx.n === 1 ? '明日' : '';
    $('.nx-k span').textContent = nx.on ? `いま${nx.p.ev ? nx.p.n : w}中` : `つぎの${w}`; $('.nx-k .lp').classList.toggle('on', nx.on);
    $('.nx-t b').innerHTML = nx.on ? `${nx.b}<small> まで</small>` : `${near ? `<small>${near} </small>` : ''}${nx.d.getMonth() + 1}/${nx.d.getDate()}<small>（${K.w(nx.d)}）</small> <span class="nb">${nx.a}〜${nx.b}</span>`; $('.nx-t>span').textContent = nx.at;
  }

  /* ── 上に残る板・下の3つ・いまの打順のランプ ── */
  const first = $('.first'), foot = () => { const lim = wide.matches ? first.offsetHeight - 70 : $('.bd-ph').offsetTop + $('.bd-ph').offsetHeight * .6; root.classList.toggle('st-on', scrollY > lim); };
  addEventListener('scroll', foot, { passive: true }); addEventListener('resize', foot); foot();
  const links = $$('.st li a,.bd-no a'), ids = $$('.st li a').map(a => a.hash.slice(1)), cur = id => links.forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) cur(e.target.id); }), { rootMargin: '-42% 0px -56% 0px' }); [first, ...ids.map(i => document.getElementById(i))].forEach(e => io.observe(e));

  /* ── 1 チーム：背番号だけの選手が、守る場所へ走る ── */
  {
    const POS = [['投手', 320, 374], ['捕手', 320, 556], ['一塁', 452, 284], ['二塁', 396, 180], ['三塁', 188, 284], ['遊撃', 244, 180], ['左翼', 100, 186], ['中堅', 320, 86], ['右翼', 540, 186]], BEN = [[88, 556], [184, 556], [456, 556], [552, 556]];
    const GR = [[6, 12], [5, 13], [4, 13], [3, 12], [2, 10], [1, 8]]; let n0 = 1; for (const g of GR) { g[2] = n0; n0 += g[1]; }
    const ul = $('.fd-c'), cap = '<svg aria-hidden="true"><use href="#cap"/></svg>', li = Array.from({ length: 13 }, (_, i) => { const l = el(`<li style="--n:${i}">${cap}<b></b><span></span></li>`); ul.append(l); return l; });
    const put = (l, x, y) => { l.style.setProperty('--px', x); l.style.setProperty('--py', y); };
    const set = (i, run) => {
      const [y, n, f] = GR[i], tee = y < 3, ps = tee ? POS.slice(1) : POS;   // ティーボールは投手なし
      li.forEach((l, k) => {
        const on = k < n, p = ps[k], b = BEN[(k - ps.length) % 4] || BEN[0]; l.style.opacity = on ? 1 : 0; l.toggleAttribute('hidden', !on); if (!on) return; $('b', l).textContent = f + k; $('span', l).textContent = p ? p[0] : 'ベンチ';
        const [x, yy] = p ? [p[1], p[2]] : b; if (run && !calm && p) { l.style.transition = 'none'; put(l, 320 + (k - 4) * 26, 572); l.offsetWidth; l.style.transition = ''; } put(l, x, yy);
      });
      ul.setAttribute('aria-label', `${y}年生 ${n}人の背番号。${f}番から${f + n - 1}番`);
    };
    const gr = $('#gr'); gr.replaceChildren(...GR.map(([y, n], i) => { const l = el(`<li><button type="button" aria-pressed="${!i}"><span>${y}年</span><i class="cs" aria-hidden="true">${cap.repeat(n)}</i><b>${n}</b><i class="lp"></i></button></li>`); l.firstChild.onclick = () => { press(gr, l.firstChild); set(i, true); }; return l; }));
    set(0); K.see($('.fd-g'), () => { if ($('[aria-pressed=true]', gr) === $('button', gr)) set(0, true); }, { th: .35 });
  }

  /* ── 2 練習日：塁を1つずつ回る ── */
  {
    const M = {
      '6-1': ['tee', '帽子・水筒・運動靴', HOME, '9:00 集合とあいさつ|9:15 おにごっこ|9:45 キャッチボール|10:15 ティーボール|11:00 おわり'], '6-3': ['knock', 'グローブ・帽子・水筒', HOME, '9:00 集合と体操|9:20 キャッチボール|10:00 ノック|11:00 バッティング|12:00 おわり'], '6-5': ['hit', 'グローブ・練習着・水筒2本', HOME, '9:00 集合と走りこみ|9:30 守備|10:20 バッティング|11:20 走塁|12:00 おわり'],
      '0-3': ['pitch', 'ユニフォーム・グローブ・お弁当・水筒2本', '見本小学校か、相手のグラウンド', '9:00 集合と体操|9:40 ノック|10:30 練習試合|12:00 お弁当|15:00 おわり'], '0-5': ['slide', 'ユニフォーム・グローブ・お弁当・水筒2本', '見本小学校か、相手のグラウンド', '9:00 集合と体操|9:50 1試合目|12:00 お弁当|13:00 2試合目|15:00 おわり'],
      3: ['gym', '体育館の靴・水筒', GYM, '17:00 集合と体操|17:15 キャッチボール|17:40 素振り|18:05 体の使い方|18:30 おわり'], rain: ['gym', '体育館の靴・グローブ・水筒', GYM, '9:00 集合と体操|9:20 キャッチボール|10:00 素振り|10:30 体の使い方|11:00 おわり'], hot: ['water', '水筒2本・帽子・着がえ', HOME + 'の木かげ', '8:00 集合と体操|8:20 キャッチボール|9:00 守備|9:40 バッティング|10:30 おわり'],
    };
    const ALT = { tee: 'ティーボールを打つ1年生', knock: 'コーチのノックを受ける選手', hit: '打つ瞬間の選手', pitch: 'マウンドから投げる選手', slide: 'ホームへすべりこむ選手', gym: '体育館でキャッチボールをする選手たち', water: '木かげで水を飲む選手たち' };
    const SAY = ['行ける日だけで大丈夫です。中止のときは、朝7時までにLINEでお知らせします。', '雨の日は、体育館で2時間です。朝7時までにLINEでお知らせします。', '朝8時に早めて、10時半に終わります。暑さ指数が31以上の日は中止です。', '水曜は、来たい人だけの練習です。雨でも体育館でやります。'];
    const box = $('#rn'), [cd, cg, ct] = $$('.ch', box), S = { d: 6, g: 3, t: 0 }, path = $('.dm-w', box), man = $('.dm-r', box), len = path.getTotalLength(), lab = $$('.dm-l li', box); let raf;
    const at = p => { const q = path.getPointAtLength(p * len); man.setAttribute('transform', `translate(${q.x} ${q.y})`); }; at(0);
    const run = () => { cancelAnimationFrame(raf); if (calm) return at(0); const t0 = performance.now(), f = t => { const p = Math.min(1, (t - t0) / 1150), leg = Math.min(3, Math.floor(p * 4)), q = p * 4 - leg; at((leg + (1 - Math.cos(q * Math.PI)) / 2) / 4 % 1); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
    const draw = go => {
      const wed = S.d === 3, k = wed ? 3 : S.t === 1 ? 'rain' : S.t === 2 ? 'hot' : S.d + '-' + S.g, [ph, it, pl, st] = M[k];
      st.split('|').forEach((s, i) => { const [t, ...n] = s.split(' '), w = go ? 60 + i * 285 : 0, sp = $('span', lab[i]); flap($('b', lab[i]), t, w); if (go && !calm) setTimeout(() => { sp.textContent = n.join(' '); }, w + 150); else sp.textContent = n.join(' '); });
      const im = $('.rn-p img', box); if (!im.src.endsWith(`/${ph}.webp`)) { im.src = `images/${ph}.webp`; im.alt = ALT[ph]; }
      const dd = $$('.rn-d dd', box); dd[0].textContent = pl; dd[1].textContent = it; $('#rn-n').textContent = SAY[wed ? 3 : S.t];
      const one = $('[data-g="1"]', cg), sun = S.d === 0; one.disabled = sun; $$('button', cg).forEach(b => { if (b !== one) b.disabled = false; }); $$('button', ct).forEach(b => { b.disabled = wed && b.dataset.t !== '0'; }); if (go) run();
    };
    box.addEventListener('click', e => { const b = e.target.closest('.ch button'); if (!b) return; const { d, g, t } = b.dataset; if (d) S.d = +d; if (g) S.g = +g; if (t) S.t = +t; if (S.d === 0 && S.g === 1) S.g = 3; if (S.d === 3) S.t = 0; press(cd, $(`[data-d="${S.d}"]`, cd)); press(cg, $(`[data-g="${S.g}"]`, cg)); press(ct, $(`[data-t="${S.t}"]`, ct)); draw(true); });
    draw(); K.see($('.dm'), run, { th: .5 });
  }

  /* ── 3 今月の予定 ── */
  {
    const box = $('#cal'), day = $('#day'), [pv, nv] = $$('.cl-m button'), base = [now.getFullYear(), now.getMonth()], left = K.month(...base).flat().some(d => d && d >= K.day(0) && 'rse'.includes(plan(d).k || '-')); let m = left ? 0 : 1, sel;
    const PH = { もちつき: 'tent', 体力測定: 'gym', 卒団式: 'sotsudan', 入団式: 'five', 市民大会: 'touch', 親子野球: 'oyako', 夏合宿: 'camp', すいか割り: 'water', 体験会: 'tee', リーグ戦: 'cup', 納会: 'cup' }, ph = p => p.ev ? PH[p.n] : p.game ? p.game.s[p.game.m][1] : { r: 'lineup', f: 'gym', s: 'pitch' }[p.k];
    const back = Math.min(0, ...G.map(g => (g.d.getFullYear() - base[0]) * 12 + g.d.getMonth() - base[1])), row = (a, b) => b ? `<div><dt>${a}</dt><dd>${b.split('\n').join('<br>')}</dd></div>` : '';
    const show = d => {
      const p = plan(d), e = p.ev, g = p.game, past = d < K.day(0), h = p.open ? '試合の相手を募集中' : { r: '練習', s: '試合', e: p.n, f: '自由参加' }[p.k]; sel = K.iso(d);
      let r = e ? row('時間', e[1]) + row('集合', e[2]) + row('持ち物', e[3]) + row('ひとこと', e[4])
        : p.k === 'r' ? row('時間', '9:00〜12:00\n1・2年は11:00まで') + row('集合', HOME + '\n8:50まで') + row('持ち物', 'グローブ・帽子・水筒')
        : p.k === 'f' ? row('時間', '17:00〜18:30') + row('集合', GYM) + row('持ち物', '体育館の靴・水筒') + row('だれが', '来たい人だけ')
        : g ? row('相手', g.opp) + row('結果', `${g.us} − ${g.op}（${g.r}）`) + row('時間', '9:00〜15:00') + row('場所', p.home ? HOME : g.opp + 'のグラウンド')
        : p.open ? row('相手', 'まだ決まっていません') + row('時間', '9:00〜15:00') + row('場所', 'さくら台か、相手のグラウンド') + row('学年', '3・4年と5・6年')
        : row('相手', p.opp) + row('時間', '9:00〜15:00') + row('集合', (p.home ? HOME : p.opp + 'のグラウンド') + '\n8:30まで') + row('持ち物', 'ユニフォーム・グローブ\nお弁当・水筒2本');
      if (p.help && !past) r += row('手伝い', p.help + '\n来られる人だけ');
      const link = g ? '<a class="btn" href="#kekka">くわしい結果を見る</a>' : p.open ? `<a class="btn" href="taiken.html?p=shiai&d=${sel}">練習試合を申し込む</a>` : p.trial && !past && d >= T.trials(1)[0].d ? `<a class="btn btn--r" href="taiken.html?d=${sel}">この日に体験する</a>` : '';
      day.innerHTML = `<img src="images/${ph(p)}.webp" alt="" loading="lazy"><h3><b>${d.getMonth() + 1}/${d.getDate()}</b>（${K.w(d)}）${e && p.k === 's' ? p.n : h}</h3><dl>${r}</dl>${link}`;
      $$('.cd', box).forEach(b => { if (b.dataset.d) b.setAttribute('aria-pressed', b.dataset.d === sel); });
    };
    const draw = () => {
      const f = new Date(base[0], base[1] + m, 1), days = K.month(f.getFullYear(), f.getMonth()).flat(), t0 = K.day(0); $('#cl-t').textContent = m ? `${f.getMonth() + 1}月の予定` : '今月の予定'; pv.disabled = m <= back; nv.disabled = m >= 3;
      const g = el(`<div class="cg">${[...'日月火水木金土'].map(w => `<p class="cg-w" aria-hidden="true">${w}</p>`).join('')}</div>`); let pick;
      for (const d of days) {
        if (!d) { g.append(el('<i></i>')); continue; } const p = plan(d), id = K.iso(d), can = 'rsef'.includes(p.k || '-'), past = d < t0, l = p.game ? `${p.game.us}−${p.game.op}` : p.n || '', s = p.game ? l : p.k === 'e' ? '行事' : p.k === 'f' ? '自由' : p.ev ? '大会' : p.open ? '募集' : l;
        const c = el(`<${can ? 'button type="button"' : 'p'} class="cd d-${p.k || 0}${p.help && !past ? ' d-t' : ''}${past ? ' past' : ''}${p.open ? ' d-o' : ''}${+d === +t0 ? ' now' : ''}"${can ? ` data-d="${id}" aria-pressed="false" aria-label="${K.mdw(d)} ${p.n}"` : ''}><b>${d.getDate()}</b>${l ? `<span class="l">${l}</span><span class="m">${s}</span>` : ''}</${can ? 'button' : 'p'}>`);
        if (can) { c.onclick = () => { show(d); if (!wide.matches) { const r = day.getBoundingClientRect(); if (r.top > innerHeight - 260) day.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } }; if (!pick && !past && p.k !== 'f') pick = d; } g.append(c);
      }
      box.replaceChildren(g); $$('.cl-k li').forEach(x => { x.hidden = !$(x.dataset.k === 's' ? '.d-s:not(.d-o)' : '.d-' + x.dataset.k, g); }); pick = pick || days.filter(d => d && 'rse'.includes(plan(d).k || '-')).pop(); if (pick) show(pick);
    };
    pv.onclick = () => { m--; draw(); }; nv.onclick = () => { m++; draw(); }; draw();
  }

  /* ── 4 試合の結果：1回から順に、点がパタッと入る ── */
  {
    const gm = $('#gm'), sb = $('#sb'), rows = $$('tbody tr', sb), sp = $('#sp'), bs = $('.sp-b', sp), ph = $('.sp-p', sp); let ts = [], cur = 0, mk;
    const after = (f, t) => ts.push(setTimeout(f, calm ? 0 : t));
    const mark = c => $$('td', sb).forEach(x => x.classList.toggle('now', x === c));
    const scene = (g, i, wait = 0) => {
      const [n, img, s, alt] = g.s[i], im = $('img', ph), c = $$('td', rows[g.top ? 0 : 1])[n - 1]; $('.sp-s', sp).textContent = s; press(bs, bs.children[i]);
      clearTimeout(mk); if (wait) { mark(); mk = setTimeout(() => mark(c), wait); } else mark(c);   // 線は、その回の点が入ってから
      if (!im.src.endsWith(`/${img}.webp`)) { const x = new Image(); x.alt = alt; x.src = `images/${img}.webp`; const put = () => { if (ph.lastElementChild.src !== x.src) { while (ph.children.length > 1) ph.firstElementChild.remove(); ph.append(x); setTimeout(() => { if (ph.lastElementChild === x) while (ph.children.length > 1) ph.firstElementChild.remove(); }, 380); } }; ph._x = x; x.decode().then(() => { if (ph._x === x) put(); }, () => {}); } else ph._x = im;
    };
    const play = (i, fast) => {
      ts.forEach(clearTimeout); ts = []; cur = i; const g = G[i], two = g.top ? [['さくら台', g.u, g.h[1], g.e[1], 1], [g.opp, g.o, g.h[0], g.e[0]]] : [[g.opp, g.o, g.h[0], g.e[0]], ['さくら台', g.u, g.h[1], g.e[1], 1]];
      press(gm, gm.children[i]); $('.sp-k', sp).textContent = `${g.d.getMonth() + 1}月${g.d.getDate()}日 さくら台 ${g.us} − ${g.op} ${g.opp}`;
      bs.replaceChildren(...g.s.map(([n], k) => { const b = el(`<button type="button" aria-pressed="false"><i class="lp"></i><span>${n}回${g.top ? 'おもて' : 'うら'}</span><b>${g.u[n - 1]}点</b></button>`); b.onclick = () => scene(g, k); return b; }));
      const tot = [0, 0];
      two.forEach(([name, a, h, e, us], r) => {
        const td = $$('td', rows[r]), c = td.map(x => $('b', x)); $('th', rows[r]).textContent = name; c.forEach(x => { clearTimeout(x._w); if (!fast && !calm) { x.classList.remove('fl'); x.textContent = ''; x.dataset.t = ''; } });
        a.forEach((v, k) => { const t = fast ? 0 : 120 + (k * 2 + r) * 92; td[k].classList.toggle('pt', !!us && +v > 0); flap(c[k], v, t); if (!fast) { if (+v || !k) after(() => { tot[r] += +v || 0; flap(c[6], tot[r]); }, t + 40); else tot[r] += 0; after(() => lamps(sb, k * 2 % 4, (k + r) % 3, k * 2 + r === 11 ? 2 : (k + r * 2) % 3), t); } });
        if (fast) flap(c[6], us ? g.us : g.op); flap(c[7], h, fast ? 0 : 1240); flap(c[8], e, fast ? 0 : 1300);
      });
      if (fast) lamps(sb, 0, 0, 2); scene(g, g.m, fast || calm ? 0 : 440 + (g.s[g.m][0] * 2 - (g.top ? 2 : 1)) * 92);
    };
    gm.replaceChildren(...G.map((g, i) => { const b = el(`<button type="button" aria-pressed="false"><b>${g.d.getMonth() + 1}/${g.d.getDate()}</b><em class="${g.us > g.op ? 'w1' : ''}">${g.r}</em><i>${g.opp} ${g.us}−${g.op}</i></button>`); b.onclick = () => play(i); return b; }));
    play(0, true); K.see(sb, () => { if (!cur) play(0); }, { th: .55 });
  }

  /* ── 6 会費：道具の札を押すと、はじめの月の額が変わる ── */
  {
    const I = [['ユニフォーム', 'u', '78%', '38%', ['新品', 12000, '約12,000円'], ['おさがり', 0, '0円']], ['グローブ', 'v', '18%', '20%', ['借りる', 0, '0円'], ['買う', 5000, '約5,000円']], ['スパイク', 's', '46%', '63%', ['運動靴で', 0, '0円'], ['買う', 4000, '約4,000円']]], S = [0, 0, 0], sib = $('#ka-b');
    const calc = () => { const m = sib.checked ? 1000 : 2000; flap($('#ka-y'), K.yen(m + 6000 + I.reduce((a, x, i) => a + x[4 + S[i]][1], 0))); $('#ka-m').textContent = K.yen(m) + '円'; $('#ka-n').textContent = K.yen(m); I.forEach((x, i) => { $('#ka-' + x[1]).textContent = x[4 + S[i]][2]; }); };
    $('.ka-g').append(...I.map((x, i) => { const b = el(`<button type="button" style="--px:${x[2]};--py:${x[3]}"></button>`), d = () => { const o = x[4 + S[i]]; b.innerHTML = `<span>${o[0]}</span><b>＋${o[2].replace('約', '')}</b>`; b.setAttribute('aria-label', `${x[0]}は${o[0]}、${o[2]}。押すと${x[4 + (S[i] ^ 1)][0]}に変わります`); b.classList.toggle('buy', o[1] > 0); }; b.onclick = () => { S[i] ^= 1; d(); calc(); }; d(); return b; }));
    sib.onchange = calc; sib.checked = false;
  }

  /* ── 9 体験できる日・電話の受付 ── */
  $('#tk').replaceChildren(...T.trials(4).map(({ d, t, w }) => el(`<a href="taiken.html?d=${K.iso(d)}"><b>${d.getMonth() + 1}/${d.getDate()}<small>（${K.w(d)}）</small></b><span>${w}</span><span>${t}</span></a>`)));
  { const d = [['18:00', '21:00']], h = K.hours([[['9:00', '21:00']], d, d, d, d, d, [['9:00', '21:00']]]); $('#tel').textContent = h.open ? `いま受付中（${h.until}まで）` : `つぎの受付は、${h.in ? h.in === 1 ? '明日' : K.md(h.date) : '今日'}${h.next}から`; }
})();
