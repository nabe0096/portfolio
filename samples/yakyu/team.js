/* さくら台イーグルス：2ページで使う物（パタッと替わる札・日付ごとの予定・試合の結果） */
(() => {
  'use strict';
  const K = window.Kit, { calm } = K;

  /* 札を上下に分けて、パタッと入れ替える。wait＝何ミリ秒あとに */
  const flap = (e, t, wait = 0) => {
    t = String(t); clearTimeout(e._w); const done = () => { e.classList.remove('fl'); e.textContent = t; };
    if (calm) { e.dataset.t = t; return done(); }
    e._w = setTimeout(() => {
      const o = e.dataset.t ?? e.textContent; e.dataset.t = t; if (o === t) return done();
      e.innerHTML = '<i class="u"></i><i class="d"></i><i class="u a"></i><i class="d z"></i>'; const c = e.children;
      c[0].textContent = c[3].textContent = t; c[1].textContent = c[2].textContent = o; e.classList.add('fl'); e._w = setTimeout(done, 330);
    }, wait);
  };

  /* 予定：曜日と「第◯」だけで決まる。年が変わっても、そのまま使える */
  const nth = d => Math.ceil(d.getDate() / 7), HOME = '見本小学校のグラウンド', GYM = '見本小学校の体育館';
  const off = d => { const m = d.getMonth() + 1, n = d.getDate(); return m === 12 && n > 28 || m === 1 && n < 4 ? '年末年始' : m === 8 && n > 11 && n < 17 ? 'お盆' : d.getDay() === 0 && n > 28 ? '第5日曜' : ''; };
  const EV = {
    '1-0-2': ['もちつき', '9:00〜12:00', HOME, 'お皿・はし・グローブ', '家族のみなさんもどうぞ'], '2-0-3': ['体力測定', '9:00〜11:30', GYM, '体育館の靴・水筒', '50m走と遠投の記録をつけます'], '3-0-4': ['卒団式', '10:00〜13:00', GYM, 'ユニフォーム', '6年生を送る親子試合があります'],
    '4-0-1': ['入団式', '10:00〜12:00', HOME, 'グローブ・水筒', '新しいユニフォームをわたします'], '5-0-2': ['市民大会', '8:00〜16:00', '見本町の市民球場', 'ユニフォーム・お弁当・水筒2本', '応援は、だれでも入れます', 1], '6-0-3': ['親子野球', '9:00〜12:00', HOME, '動ける服・グローブ', '父の日です。大人も打席に立ちます'],
    '7-0-1': ['市民大会', '8:00〜16:00', '見本町の市民球場', 'ユニフォーム・お弁当・水筒2本', '応援は、だれでも入れます', 1], '7-6-4': ['夏合宿', '土曜9:00〜日曜12:00', '見本山キャンプ場', '寝袋・着がえ・水筒', '1泊2日。飯ごうでごはんを炊きます'], '8-6-4': ['すいか割り', '9:00〜11:00', HOME, 'グローブ・水筒', '練習のあと、木かげで食べます'],
    '9-6-2': ['体験会', '9:00〜11:00', HOME, '運動靴・帽子・水筒', 'はじめての子が20人くらい来ます', 0, 1], '10-0-2': ['リーグ戦', '8:00〜16:00', '見本町の市民球場', 'ユニフォーム・お弁当・水筒2本', '10月と11月の2か月で5試合', 1], '11-0-3': ['親子野球', '9:00〜13:00', HOME, 'グローブ・おわん・はし', '昼は大きな鍋で豚汁です'], '12-0-3': ['納会', '10:00〜12:00', GYM, '体育館の靴', '1年の表彰と、大そうじ'],
  };
  /* 1日ぶんの予定。k … r練習 s試合 e行事 f自由参加 x休み */
  const plan = d => {
    const o = off(d), w = d.getDay(), m = d.getMonth() + 1, y = K.day(-1, d); if (o) return { k: 'x', n: '休み', why: o };
    if (m === 7 && w === 0 && y.getDay() === 6 && nth(y) === 4 || m === 8 && d.getDate() === 1 && w === 0 && nth(y) === 4) return { k: 'e', n: '夏合宿', ev: EV['7-6-4'] };
    const e = EV[m + '-' + w + '-' + nth(d)]; if (e) return { k: e[5] ? 's' : 'e', n: e[0], ev: e, trial: !!e[6] };
    if (w === 6) return { k: 'r', n: '練習', help: nth(d) === 1 ? 'グラウンドの草取り 8:30〜9:00' : '', trial: true };
    if (w === 3) return { k: 'f', n: '自由参加' };
    if (w === 0) {   // 4週より先は、相手がまだ決まっていない。体験は、うちのグラウンドの日だけ
      const g = games.get(K.iso(d)), open = d >= K.day(28), home = nth(d) % 2 === 0; if (open) return { k: 's', n: '募集中', open };
      return { k: 's', n: '試合', game: g, opp: g ? g.opp : opp(d), home, help: home ? '得点板の係' : '', trial: home };
    }
    return { k: '' };
  };
  const TOWN = ['川東', '三本松', '港', '山手', '北町'], opp = d => TOWN[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 6048e5) % 5];

  /* 最近の5試合。日付は、今日より前の「試合の日曜」を新しい順に当てる。top＝先攻がさくら台、m＝はじめに見せる場面 */
  const G = [
    { opp: '北町', m: 0, o: [0, 1, 0, 2, 0, 0], u: [0, 0, 3, 0, 1, '×'], h: [6, 7], e: [1, 1], s: [[3, 'hit', '2アウトから、3人続けて打ちました。', '打つ瞬間の選手'], [5, 'slide', '二塁から一気に走って、すべりこみました。', 'ホームへすべりこむ選手']] },
    { opp: '川東', top: 1, u: [2, 0, 0, 1, 0, 4], o: [0, 0, 1, 0, 1, 0], h: [4, 9], e: [2, 0], s: [[1, 'run', '先頭の選手が、内野安打で一塁へ。', '一塁へ走る選手'], [6, 'cheer', 'ベンチの声が、いちばん大きかった回です。', 'ベンチで声を出す選手たち']] },
    { opp: '三本松', o: [1, 0, 2, 0, 0, 2], u: [0, 2, 0, 0, 1, 0], h: [9, 5], e: [0, 2], s: [[2, 'swing', '低い球をうまく打って、2点を返しました。', 'バットを振る選手'], [5, 'bow', '5回にも1点。負けても、礼はきちんと。', '向かい合って礼をする両チーム']] },
    { opp: '港', top: 1, u: [0, 0, 1, 0, 0, 1], o: [0, 1, 0, 0, 1, 0], h: [5, 6], e: [1, 1], s: [[3, 'touch', 'はじめてヒットを打った子を、全員でむかえました。', 'ハイタッチをする選手たち'], [6, 'catch', '追いついたあと、このフライを捕って引き分けです。', 'フライを捕る選手']] },
    { opp: '山手', o: [0, 0, 0, 1, 0, 0], u: [1, 0, 2, 0, 2, '×'], h: [3, 8], e: [3, 1], s: [[1, 'lineup', 'はじめの整列から、よく声が出ていました。', '整列した選手たち'], [3, 'pitch', '点を取ったあと、3人の投手で1点におさえました。', 'マウンドから投げる選手']] },
  ];
  const sum = a => a.reduce((x, y) => x + (+y || 0), 0), games = new Map(), now = K.now();
  for (const g of G) { g.m = g.m ?? 1; g.us = sum(g.u); g.op = sum(g.o); g.r = g.us > g.op ? '勝ち' : g.us < g.op ? '負け' : '引き分け'; }
  for (let i = now.getHours() < 15 ? 1 : 0, j = 0; j < 5 && i < 200; i++) { const d = K.day(-i); if (d.getDay() === 0 && !off(d) && !EV[(d.getMonth() + 1) + '-0-' + nth(d)]) { G[j].d = d; games.set(K.iso(d), G[j++]); } }

  /* 次に体験できる日（土日の練習と試合。今日の分は、始まる前まで） */
  const trials = (n = 6) => { const a = []; for (let i = now.getHours() < 9 ? 0 : 1; a.length < n && i < 120; i++) { const d = K.day(i), p = plan(d); if (p.trial) a.push({ d, p, t: p.k === 'r' ? '9:00〜12:00' : p.k === 'e' ? '9:00〜11:00' : '9:00〜11:00', w: p.k === 'r' ? '練習' : p.k === 'e' ? '体験会' : '試合の前の練習' }); } return a; };
  /* いま・次の練習 */
  const TIME = { r: ['9:00', '12:00', HOME], s: ['9:00', '15:00', ''], f: ['17:00', '18:30', GYM] };
  const next = () => { const m = now.getHours() * 60 + now.getMinutes(); for (let i = 0; i < 40; i++) { const d = K.day(i), p = plan(d); if (!p.k || p.k === 'x') continue; const e = p.ev, camp = e && !/^\d/.test(e[1]), sun = d.getDay() === 0, t = e ? (camp ? sun ? ['0:00', '12:00'] : ['9:00', '24:00'] : e[1].split('〜')).concat(e[2]) : TIME[p.k].slice(); if (p.k === 's' && !e) t[2] = p.home ? HOME : p.opp + 'のグラウンド'; if (i === 0 && m >= K.mins(t[1])) continue; return { d, p, a: t[0], b: camp && !sun ? '日曜12:00' : t[1], at: t[2], on: i === 0 && m >= K.mins(t[0]), n: i }; } };

  window.Team = { flap, plan, trials, next, G, games, HOME, GYM, now };
})();
