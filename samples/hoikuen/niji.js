/* 最初の画面：切り紙の虹。帯を押すと、その帯がのびて、組の写真と中身が出る */
(function () {
  'use strict';
  const { $, $$, el, calm } = Kit, { KUMI, wob } = Niji, box = $('#niji'); if (!box) return;
  const NS = 'http://www.w3.org/2000/svg', svg = $('svg', box), ph = $('.niji-ph', box), land = $('#land'), nm = $('.hero-n'), N = 6, edge = Array.from({ length: 7 }, (_, i) => wob(31 + i * 17, 1));
  const S = { on: -1, w: null, sw: Array(N).fill(calm ? 1 : 0), tx: Array(N).fill(calm ? 1 : 0), W: 0 }, G = {};
  const mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  /* 部品を作る（内側から順に重ねる＝外側の紙がいちばん上） */
  svg.replaceChildren(); const defs = mk('defs', {}, svg); defs.innerHTML = '<pattern id="kami" width="256" height="256" patternUnits="userSpaceOnUse"><image href="images/kami.webp" width="256" height="256"/></pattern>';
  const B = []; for (let i = N - 1; i >= 0; i--) { const k = KUMI[i], g = mk('g', { role: 'button', tabindex: 0, 'aria-pressed': 'false', 'aria-label': k.a + '歳 ' + k.n, 'data-k': i, class: 'ob' }, svg); B[i] = { g, s: [[15, .035], [9, .055], [4, .12]].map(([w, o]) => mk('path', { fill: 'none', stroke: '#3a2412', 'stroke-width': w, 'stroke-opacity': o }, g)), f: mk('path', { fill: k.c }, g), t: mk('path', { fill: 'url(#kami)' }, g), h: mk('path', { class: 'rim', fill: 'none', stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': 1 }, g), p: mk('path', { id: 'ob' + i, fill: 'none' }, defs) };
    const t = mk('text', { fill: [0, 4, 5].includes(i) ? '#fff' : '#3a322d', 'text-anchor': 'middle' }, g), tp = mk('textPath', { href: '#ob' + i, startOffset: '50%' }, t); tp.textContent = k.a + '歳　' + k.n; B[i].x = t; }
  /* 大きさ：横長の画面＝虹が全部入る。縦長の画面＝写真が画面の幅いっぱい、虹ははみ出す */
  const fit = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; const tall = matchMedia('(max-width:899px)').matches; let R, b, leg;
    if (tall) { b = Math.max(34, Math.min(56, W * .088)); const ri = W / 2 + 2; leg = Math.max(0, H - 14 - ri - b * 6); R = ri + b * 6; }
    else { leg = Math.round(H * .03); R = Math.min(W / 2 + 26, H - leg - 36); b = Math.min(62, R * .079); }
    Object.assign(G, { W, H, R, b, leg, cx: tall ? W / 2 : W / 2 + Math.min(W * .02, Math.max(0, W / 2 - R - 16)), cy: H - leg, ri: R - b * 6, fs: tall ? Math.max(18, b * .47) : Math.max(16, b * .4) }); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    ph.style.cssText = `left:${G.cx - G.ri - 8}px;width:${G.ri * 2 + 16}px;height:${G.ri + leg + 8}px;border-radius:${G.ri + 8}px ${G.ri + 8}px 0 0`; S.w = goal(); draw();
    /* 園の名前：虹の左上のあいた所に入る、いちばん大きい字 */
    if (!tall && nm) { const x0 = parseFloat(getComputedStyle(nm).left) || 56, y0 = nm.offsetTop; let f = 122; for (; f > 40; f -= 2) { const hit = (r, b) => Math.hypot(G.cx - (x0 + r * f), G.cy - (y0 + b * f)) < R + 26; if (!hit(4.12, 1.12) && !hit(3.1, 2.26)) break; } nm.style.fontSize = f + 'px'; } else if (nm) nm.style.fontSize = '';
  };
  const goal = () => { const b = G.b, big = b * 1.62; return Array.from({ length: N }, (_, i) => S.on < 0 ? b : i === S.on ? big : (b * 6 - big) / 5); };
  const pt = (r, t) => (G.cx + Math.cos(t) * r).toFixed(1) + ' ' + (G.cy - Math.sin(t) * r).toFixed(1), M = 60;
  const draw = () => {
    const { cx, cy, R, leg } = G, bot = cy + leg + 4; let ro = R;
    for (let i = 0; i < N; i++) {
      const ri = ro - S.w[i], sw = S.sw[i], o = B[i]; o.g.style.visibility = sw > .001 ? '' : 'hidden'; if (sw <= .001) { ro = ri; continue; }
      const end = Math.PI * (1 - sw), oo = t => ro + (i ? 9 : 0) + edge[i](t), ii = t => ri + edge[i + 1](t), A = [], C = [], full = sw > .999;
      for (let j = 0; j <= M; j++) { const t = Math.PI - (Math.PI - end) * j / M; A.push(pt(oo(t), t)); C.push(pt(ii(t), t)); }
      const L = (cx - oo(Math.PI)).toFixed(1), l = (cx - ii(Math.PI)).toFixed(1), Rr = (cx + oo(0)).toFixed(1), rr = (cx + ii(0)).toFixed(1);
      const inner = `M${l} ${bot}L${C.join('L')}` + (full ? `L${rr} ${bot}` : ''), d = `M${L} ${bot}L${A.join('L')}` + (full ? `L${Rr} ${bot}L${rr} ${bot}L` : 'L') + C.slice().reverse().join('L') + `L${l} ${bot}Z`;
      o.f.setAttribute('d', d); o.t.setAttribute('d', d); o.s.forEach(p => { p.setAttribute('d', inner); p.setAttribute('transform', 'translate(1 2)'); }); o.h.setAttribute('d', inner);
      const big = S.w[i] / G.b, fs = G.fs * (.82 + .18 * Math.min(1, big) + Math.max(0, big - 1) * .72), rm = (ro + ri) / 2 - fs * .36; o.p.setAttribute('d', `M${(cx - rm).toFixed(1)} ${cy}A${rm.toFixed(1)} ${rm.toFixed(1)} 0 0 1 ${(cx + rm).toFixed(1)} ${cy}`); o.x.setAttribute('font-size', fs.toFixed(2)); o.x.style.opacity = S.tx[i];
      ro = ri;
    }
  };
  /* 動き：0〜1 を ms かけて進める */
  let raf = 0; const run = (ms, step, done) => { cancelAnimationFrame(raf); if (calm) { step(1); draw(); if (done) done(); return; } const t0 = performance.now(), f = n => { const t = Math.min(1, (n - t0) / ms); step(t); draw(); if (t < 1) raf = requestAnimationFrame(f); else if (done) done(); }; raf = requestAnimationFrame(f); };
  const ease = t => 1 - Math.pow(1 - t, 3), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cl = t => Math.max(0, Math.min(1, t));
  /* 立ち上がり：内側の帯から順に、左の足もとから右へ */
  const rise = () => run(1150, t => { for (let i = 0; i < N; i++) { const q = cl((t * 1150 - (N - 1 - i) * 95) / 640); S.sw[i] = io(q); S.tx[i] = cl((q - .62) / .3); } }, () => { S.sw.fill(1); S.tx.fill(1); draw(); setTimeout(wave, 260); });
  /* 押せる合図：帯が1回だけ、内側から外へ順にふくらむ */
  const wave = () => { if (S.on >= 0 || calm) return; const b = G.b; run(900, t => { const v = Array.from({ length: N }, (_, i) => { const x = (t * 7.6 - .8) - (N - 1 - i); return Math.abs(x) < 1.3 ? Math.pow(Math.cos(x / 1.3 * Math.PI / 2), 2) : 0; }), s = v.reduce((a, c) => a + c, 0); S.w = v.map(x => b + b * .42 * (x - s / N)); }, () => { S.w = goal(); draw(); }); };
  /* 組を選ぶ */
  /* 押していない間は、ほかの組の文を読み上げから外す */
  $$('.ob-i', land).forEach(s => s.setAttribute('aria-hidden', +s.dataset.k !== -1));
  const im = {}; const load = i => { if (im[i]) return im[i]; const k = KUMI[i], e = el(`<img src="images/c${i}.webp" width="1240" height="930" alt="${k.alt}" style="object-position:${k.p}">`); return im[i] = e; };
  const pick = i => {
    if (i === S.on) i = -1; S.on = i; const from = S.w.slice(), to = goal(); S.sw.fill(1); S.tx.fill(1); run(460, t => { const e = ease(t); S.w = from.map((v, j) => v + (to[j] - v) * e); });
    B.forEach((o, j) => o.g.setAttribute('aria-pressed', j === i)); const base = $('img', ph);
    const show = e => { if (S.on !== i) return; ph.append(e); if (!calm) e.animate([{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(118% at 50% 100%)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => { if (S.on === i) $$('img', ph).forEach(x => { if (x !== e) x.remove(); }); }; else $$('img', ph).forEach(x => { if (x !== e) x.remove(); }); };
    if (i < 0) show(im.base); else { const e = load(i); (e.decode ? e.decode() : Promise.resolve()).then(() => show(e), () => show(e)); }
    ground(i);
  }; im.base = $('img', ph);
  /* 虹の下の紙：その組の色の紙が、帯の足もとから広がる */
  const ground = i => { const k = KUMI[i], bg = el('<i class="land-bg"></i>'), r = land.getBoundingClientRect(), b = box.getBoundingClientRect(); bg.style.backgroundColor = k ? k.c : ''; let x = r.width / 2; if (k) { let ro = G.R; const w = goal(); for (let j = 0; j < i; j++) ro -= w[j]; x = Math.min(r.width - 30, b.left - r.left + G.cx + ro - w[i] / 2); }
    const old = $$('.land-bg', land); land.prepend(bg); old.forEach(o => { land.prepend(o); }); if (!calm) bg.animate([{ clipPath: `inset(0 ${Math.max(0, r.width - x - 24)}px 0 ${Math.max(0, x - 24)}px)` }, { clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => old.forEach(o => o.remove()); else old.forEach(o => o.remove());
    land.dataset.k = i; $$('.ob-i', land).forEach(s => { const on = +s.dataset.k === i; s.classList.toggle('on', on); s.setAttribute('aria-hidden', !on); }); };
  /* 押す・なぞる：中心からの遠さで、どの帯か決める */
  const at = e => { const r = svg.getBoundingClientRect(), q = Math.hypot(e.clientX - r.left - G.cx, Math.min(0, e.clientY - r.top - G.cy)); let ro = G.R; if (q > ro + 2 || S.sw[0] < 1) return -1; for (let i = 0; i < N; i++) { ro -= S.w[i]; if (q > ro) return i; } return -1; };
  svg.addEventListener('click', e => { clearTimeout(ht); const i = at(e); if (i >= 0 && !(i === S.on && e.detail && hover)) pick(i); }); let hover = false, ht = 0;
  svg.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = at(e); clearTimeout(ht); if (i < 0 || i === S.on) return; ht = setTimeout(() => { hover = true; if (i !== S.on) pick(i); }, S.on < 0 ? 140 : 45); }); svg.addEventListener('pointerleave', () => { clearTimeout(ht); hover = false; });
  svg.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('[data-k]'); if (g) { e.preventDefault(); pick(+g.dataset.k); } });
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box); else addEventListener('resize', fit); fit();
  Niji.rise = () => { if (calm) { draw(); return; } rise(); }; Niji.pick = pick; Niji.S = S;
  addEventListener('load', () => setTimeout(() => KUMI.forEach((_, i) => load(i)), 1800));
})();
