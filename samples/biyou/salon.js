/* salon.js — écrin の中身（色・スタイル・美容師・値段・休み・空き）。index.html と yoyaku.html で同じ物を使う。
   値段や休みを変えるときは、ここだけ直す（index.html に書いてある値段の表は、JSなしでも読めるように同じ数字を置いてある） */
window.Salon = (K => {
  'use strict';
  /* 髪の色：wk＝もちの週・br＝ブリーチの回数・ac＝線とボタンの色・wear＝似合う服の色（null は元の生成り） */
  const COLORS = {
    black: { n: 'つやのある黒', wk: 8, br: 0, ac: '#2c2728', soft: '#f0eeed', wear: [['赤', '#b8372f'], ['紺', '#35497a'], ['灰色', '#a5a8aa'], ['生成り', null]] },
    choco: { n: 'チョコブラウン', wk: 8, br: 0, ac: '#6e4431', soft: '#f5ece6', wear: [['深緑', '#33594a'], ['からし', '#cf963c'], ['えんじ', '#82313a'], ['生成り', null]] },
    beige: { n: 'ミルクティーベージュ', wk: 4, br: 2, ac: '#876a50', soft: '#f5efe7', wear: [['紺', '#3c5688'], ['ピンク', '#d6a5a2'], ['水色', '#abc7d8'], ['生成り', null]] },
    olive: { n: 'オリーブグレージュ', wk: 5, br: 1, ac: '#65624a', soft: '#efeee6', wear: [['からし', '#cf963c'], ['れんが', '#b3603f'], ['黒', '#36363a'], ['生成り', null]] },
    pink: { n: 'ピンクブラウン', wk: 6, br: 0, ac: '#8a525b', soft: '#f6ecec', wear: [['緑', '#8d9b8a'], ['うす紫', '#b9abc9'], ['紺', '#35497a'], ['生成り', null]] },
    blue: { n: 'ブルーアッシュ', wk: 4, br: 1, ac: '#33446c', soft: '#ebeef4', wear: [['黄色', '#e6c768'], ['灰色', '#a5a8aa'], ['水色', '#abc7d8'], ['生成り', null]] }
  };
  /* メニュー：from＝「〜」が付く */
  const MENU = [
    { k: 'cut', n: 'カット', yen: 6600, min: 60 },
    { k: 'color', n: 'カラー', yen: 8800, min: 90, from: 1 },
    { k: 'treat', n: 'トリートメント', yen: 4400, min: 30, from: 1 },
    { k: 'spa', n: 'ヘッドスパ', yen: 5500, min: 40, from: 1 },
    { k: 'perm', n: 'パーマ', yen: 9900, min: 90, from: 1 },
    { k: 'straight', n: '髪質改善ストレート', yen: 16500, min: 150, from: 1 },
    { k: 'set', n: 'ヘアセット', yen: 5500, min: 60 }
  ];
  const M = Object.fromEntries(MENU.map(m => [m.k, m]));
  const BLEACH = { yen: 6600, min: 75 };                                  /* ブリーチ1回 */
  const VS = { perm: 'straight', straight: 'perm' }, VSM = 'パーマとストレートは同じ日にできないため、入れかえました。';   /* 同じ日に両方はできない組 */
  const FIRST = { menus: ['cut', 'color', 'treat'], yen: 12800 };          /* 初めての方のセット */
  /* 美容師：off＝休みの曜日（0が日曜）。月曜は店の休み */
  const WHO = {
    miki: { n: 'MIKI', full: 'MIKI KATO', good: 'ボブ・ショート', off: [4] },
    haruto: { n: 'HARUTO', full: 'HARUTO MORI', good: 'メンズ・パーマ', off: [3] },
    yui: { n: 'YUI', full: 'YUI TANAKA', good: 'ロング・髪質改善', off: [5] }
  };
  /* スタイル：care＝手入れのしやすさ（5がらく）・morning＝朝のセットの分・next＝次に切る目安の週 */
  const STYLES = {
    long: { n: 'つやのロング', len: 'ロング', who: 'yui', menu: ['cut', 'straight'], care: 4, morning: 3, next: 10, alt: 'まっすぐな黒髪のロング' },
    short: { n: '耳かけショート', len: 'ショート', who: 'miki', menu: ['cut'], care: 5, morning: 3, next: 5, alt: '耳にかけた茶色のショート' },
    bob: { n: 'まっすぐボブ', len: 'ボブ', who: 'miki', menu: ['cut', 'treat'], care: 4, morning: 4, next: 6, alt: 'あごの長さの黒いボブ' },
    perm: { n: 'ふんわりパーマ', len: 'ミディアム', who: 'haruto', menu: ['cut', 'perm'], care: 4, morning: 5, next: 10, alt: '肩までの明るい茶色のパーマ' },
    layer: { n: '顔まわりレイヤー', len: 'ロング', who: 'yui', menu: ['cut', 'color'], care: 3, morning: 10, next: 8, alt: '顔まわりに段を入れた栗色の巻き髪' },
    mens: { n: '動きのあるショート', len: 'メンズ', who: 'haruto', menu: ['cut'], care: 5, morning: 2, next: 5, alt: '自然な動きのある黒髪の男性' },
    gray: { n: '白髪を生かすショート', len: 'ショート', who: 'miki', menu: ['cut', 'color'], care: 5, morning: 3, next: 6, alt: '銀色まじりの上品なショートの女性' },
    mens2: { n: 'メンズのゆるパーマ', len: 'メンズ', who: 'haruto', menu: ['cut', 'perm'], care: 4, morning: 3, next: 8, alt: '上だけにゆるいパーマをかけた黒髪の男性' },
    high: { n: '白髪をぼかすハイライト', len: 'ミディアム', who: 'miki', menu: ['cut', 'color'], care: 4, morning: 5, next: 10, alt: '茶色の髪に細い明るい筋を入れた女性' },
    bob2: { n: '外ハネボブ', len: 'ボブ', who: 'miki', menu: ['cut', 'color'], care: 3, morning: 7, next: 6, alt: '毛先が外にはねた明るい茶色のボブ' },
    arrange: { n: '成人式の編みこみ', len: 'ヘアセット', who: 'yui', menu: ['set'], alt: '編みこみのまとめ髪に白い花' },
    half: { n: '結婚式のハーフアップ', len: 'ヘアセット', who: 'yui', menu: ['set'], alt: 'パールのピンを留めた栗色のハーフアップ' }
  };
  /* ── 休み：月曜・第3日曜・12月31日〜1月3日 ── */
  const OPEN = 600, CLOSE = 1140;                                          /* 10:00〜19:00 */
  const nenmatsu = d => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 3);
  const closed = d => d.getDay() === 1 || (d.getDay() === 0 && Math.ceil(d.getDate() / 7) === 3) || nenmatsu(d);
  const week = Array.from({ length: 7 }, (_, i) => i === 1 ? [] : [['10:00', '19:00']]);
  const works = (w, d) => !closed(d) && !WHO[w].off.includes(d.getDay());
  const t = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  const long = m => (m >= 60 ? Math.floor(m / 60) + '時間' : '') + (m % 60 ? m % 60 + '分' : '');
  /* ── 埋まり（見本なので、日と人から決まる作り物。いつ見ても同じ日は同じ埋まり方） ── */
  const cache = {};
  const booked = (w, d) => {
    const id = w + K.iso(d); if (cache[id]) return cache[id];
    let s = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const near = Math.round((d - K.day()) / 864e5) < 6, wk = d.getDay() === 0 || d.getDay() === 6, out = []; r();
    if (r() < (near ? .34 : wk ? .4 : .1)) return cache[id] = [[OPEN, CLOSE]];                     /* その日はもういっぱい */
    if (r() < .34) return cache[id] = [r() < .5 ? [OPEN, OPEN + 60] : [CLOSE - 90, CLOSE]];        /* すいている日（長いメニューも入る） */
    const n = near || wk ? 4 : 2;
    for (let i = 0; i < n; i++) { const a = OPEN + Math.floor(r() * 15) * 30, len = [60, 90, 150][Math.floor(r() * 3)]; out.push([a, Math.min(CLOSE, a + len)]); }
    return cache[id] = out;
  };
  const past = (d, m) => { const n = K.now(); return K.iso(d) === K.iso(n) && m < n.getHours() * 60 + n.getMinutes() + 60; };
  const freeAt = (w, d, m, len) => works(w, d) && !booked(w, d).some(([a, b]) => m < b && m + len > a);
  /* 1日の時刻：{m, ok, why:'over'(閉店をこえる)|'busy'(埋まり)|'past'} */
  const slots = (who, d, len) => { const ws = who === 'any' ? Object.keys(WHO) : [who], out = []; for (let m = OPEN; m < CLOSE; m += 30) { const why = past(d, m) ? 'past' : m + len > CLOSE ? 'over' : ws.some(w => freeAt(w, d, m, len)) ? '' : 'busy'; out.push({ m, ok: !why, why }); } return out; };
  const dayOK = (who, d) => !closed(d) && (who === 'any' || works(who, d));
  const next = (who, len = 60) => { for (let i = 0; i < 45; i++) { const d = K.day(i); if (!dayOK(who, d)) continue; const s = slots(who, d, len).find(x => x.ok); if (s) return { d, m: s.m }; } return null; };
  const anyone = (d, m, len) => Object.keys(WHO).find(w => freeAt(w, d, m, len));
  /* ── 足し算 ── */
  const sum = (ks, o = {}) => {
    let yen = 0, min = 0; ks.forEach(k => { yen += M[k].yen; min += M[k].min; });
    const br = o.color && ks.includes('color') ? COLORS[o.color].br : 0; yen += br * BLEACH.yen; min += br * BLEACH.min;
    const set = o.first && FIRST.menus.every(k => ks.includes(k)); let was = 0;
    if (set) { was = yen; yen -= FIRST.menus.reduce((a, k) => a + M[k].yen, 0) - FIRST.yen; }
    return { yen, min, br, set, was, from: !set && ks.some(k => M[k].from) && !(o.color && ks.every(k => k === 'color' || !M[k].from)) };
  };
  const paint = c => { const r = document.documentElement.style; r.setProperty('--ac', COLORS[c].ac); r.setProperty('--soft', COLORS[c].soft); r.setProperty('--tress', `url(images/t-${c}.webp)`); };
  return { COLORS, MENU, M, BLEACH, FIRST, VS, VSM, WHO, STYLES, OPEN, CLOSE, closed, week, works, slots, dayOK, next, anyone, booked, sum, paint, t, long };
})(window.Kit);
