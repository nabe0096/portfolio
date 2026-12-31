/* 乱舞：クラス・時間割・日にち・値段。2つのページで同じ物を使う（日にちは、いつも今日から数える） */
/* 行の途中で切らない言葉（kit-jp.js が読む） */
window.JP_KEEP = ['輪になって', '立って打つ', 'はじめての日', '音が出る', '手をそえて', 'バチは貸し出します', 'おうちの人の席もあります', '月曜・お盆・年末年始', '価格は架空'];

window.Ranbu = (() => {
  'use strict';
  const K = window.Kit, W = '日月火水木金土';
  const C = {
    chibi: { n: 'ちびっこ', a: '4歳〜年長', m: 40 },
    sho: { n: '小学生', a: '1年生〜6年生', m: 60 },
    otona: { n: 'おとな', a: '中学生から', m: 90 },
    senior: { n: 'シニア', a: '60歳から', m: 70 },
    oyako: { n: '親子', a: '4歳〜小学生と、おうちの人', m: 60 }
  };
  /* 曜日ごとの稽古 [始まり, クラス, 空き]（1＝空きあり 2＝のこり少し 0＝キャンセル待ち） */
  const TT = {
    1: [],
    2: [['16:30', 'chibi', 1], ['17:30', 'sho', 2], ['19:30', 'otona', 1]],
    3: [['10:30', 'senior', 1], ['17:30', 'sho', 1], ['19:30', 'otona', 1]],
    4: [['16:30', 'chibi', 0], ['17:30', 'sho', 1], ['19:30', 'otona', 2]],
    5: [['10:30', 'senior', 2], ['17:30', 'sho', 0], ['19:30', 'otona', 1]],
    6: [['9:30', 'chibi', 1], ['10:30', 'oyako', 2], ['13:00', 'sho', 1], ['14:30', 'otona', 1]],
    0: [['10:00', 'oyako', 1], ['11:30', 'senior', 1]]
  };
  const nth = d => Math.ceil(d.getDate() / 7);
  /* 稽古の無い日：月曜・第4週から後・年末年始・お盆 */
  const off = d => { const m = d.getMonth() + 1, x = d.getDate(); return d.getDay() === 1 || nth(d) > 3 || (m === 12 && x > 28) || (m === 1 && x < 4) || (m === 8 && x > 12 && x < 17); };
  const hs = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const seat = (d, t, b) => { const h = hs(K.iso(d) + t) % 10, far = (d - K.day(0)) / 864e5; return b === 1 ? (h < 2 ? 2 : h === 9 ? 0 : 1) : b === 2 ? (h < 4 ? 0 : h < 8 ? 2 : 1) : far > 20 && h > 4 ? 2 : 0; };
  const slots = d => off(d) ? [] : TT[d.getDay()].map(([t, c, b]) => ({ d, t, c, s: seat(d, t, b) }));
  /* これからの体験。きょうの分は、始まる3時間前まで */
  const list = (c, n = 6, w) => { const now = K.now(), m = now.getHours() * 60 + now.getMinutes() + 180, out = []; for (let i = 0; i < 90 && out.length < n; i++) for (const s of slots(K.day(i))) if (s.c === c && (i || K.mins(s.t) >= m) && (w === undefined || s.d.getDay() === w)) out.push(s); return out.slice(0, n); };
  const next = c => list(c, 12).find(s => s.s);
  const day = w => { for (let i = 0; i < 40; i++) { const d = K.day(i); if (d.getDay() === w && !off(d)) return d; } return null; };
  const nthDay = (y, m, w, n) => { const d = new Date(y, m - 1, 1); d.setDate(1 + (w - d.getDay() + 7) % 7 + (n - 1) * 7); return d; };
  const mark = s => `<svg class="mk-o mk-${s}" viewBox="0 0 24 24" role="img" aria-label="${['キャンセル待ち', '空きあり', 'のこり少し'][s]}">${['<path d="M5 5l14 14M19 5L5 19"/>', '<circle cx="12" cy="12" r="8.500"/>', '<path d="M12 4l9 16H3z"/>'][s]}</svg>`;
  /* 出張演奏の目安（人数 × 時間）と、要る広さ（m） */
  const YEN = { 3: { 10: 30000, 20: 40000, 30: 50000 }, 5: { 10: 45000, 20: 60000, 30: 75000 }, 8: { 10: 70000, 20: 85000, 30: 100000 } };
  const HIRO = { 3: [5, 3], 5: [7, 4], 8: [10, 5] };
  const BA = ['結婚式', 'お祭り', '開店・開業', '学校・施設', '式典'];
  return { C, TT, W, off, slots, list, next, day, nthDay, mark, YEN, HIRO, BA };
})();
