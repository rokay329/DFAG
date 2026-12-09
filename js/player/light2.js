'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/light2.js — v4.26 코드 재분류 (옛 light2.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// v4.14 빛의 각인 개편 — 평타 성질 · 잔탄 · 강화 (문서 「빛의 각인 — 평타 성질 · 잔탄 · 강화 설계」)
// 예전 각인 30종(G.eng)은 비워 두어 꺼지고, 빛의 샘 카드 · 각인 동작은 이 파일이 맡는다. 되돌리려면 index.html에서 이 파일 줄만 지우면 된다.
(() => {
  // ---------------------------------------------------------------- 데이터
  const T = { // 성질 (그 색을 처음 고르면)
    r: { n: STR('player.light2.T.r.n'), d: STR('player.light2.T.r.d') },
    b: { n: STR('player.light2.T.b.n'), d: STR('player.light2.T.b.d') },
    g: { n: STR('player.light2.T.g.n'), d: STR('player.light2.T.g.d') } };
  const U = { // 강화 후보 (같은 색을 다시 고르면)
    r: [['r_cap', STR('player.light2.U.r.0.1'), STR('player.light2.U.r.0.2')], ['r_chg', STR('player.light2.U.r.1.1'), STR('player.light2.U.r.1.2')], ['r_pow', STR('player.light2.U.r.2.1'), STR('player.light2.U.r.2.2')], ['r_far', STR('player.light2.U.r.3.1'), STR('player.light2.U.r.3.2')], ['r_chain', STR('player.light2.U.r.4.1'), STR('player.light2.U.r.4.2')]],
    b: [['b_cap', STR('player.light2.U.b.0.1'), STR('player.light2.U.b.0.2')], ['b_chg', STR('player.light2.U.b.1.1'), STR('player.light2.U.b.1.2')], ['b_pow', STR('player.light2.U.b.2.1'), STR('player.light2.U.b.2.2')], ['b_foot', STR('player.light2.U.b.3.1'), STR('player.light2.U.b.3.2')], ['b_fast', STR('player.light2.U.b.4.1'), STR('player.light2.U.b.4.2')]],
    g: [['g_cap', STR('player.light2.U.g.0.1'), STR('player.light2.U.g.0.2')], ['g_chg', STR('player.light2.U.g.1.1'), STR('player.light2.U.g.1.2')], ['g_pierce', STR('player.light2.U.g.2.1'), STR('player.light2.U.g.2.2')], ['g_split', STR('player.light2.U.g.3.1'), STR('player.light2.U.g.3.2')], ['g_sense', STR('player.light2.U.g.4.1'), STR('player.light2.U.g.4.2')]] };
  const F = { // 완성 (같은 색 세 번째)
    r: { n: STR('player.light2.F.r.n'), d: STR('player.light2.F.r.d') },
    b: { n: STR('player.light2.F.b.n'), d: STR('player.light2.F.b.d') },
    g: { n: STR('player.light2.F.g.n'), d: STR('player.light2.F.g.d') } };
  const R2 = { rb: [STR('player.light2.R2.rb.0'), STR('player.light2.R2.rb.1')], bg: [STR('player.light2.R2.bg.0'), STR('player.light2.R2.bg.1')], gr: [STR('player.light2.R2.gr.0'), STR('player.light2.R2.gr.1')] };
  const CHN = { r: STR('player.light2.CHN.r'), b: STR('player.light2.CHN.b'), g: STR('player.light2.CHN.g') }, PRICE = [15, 30, 45, 60], CS = ['r', 'b', 'g'];
  const W = '#ffffff', B1 = '#e8f6ff', B2 = '#a8d8ff', B3 = '#5aa8ff', B4 = '#2a5a9a';
  const G1 = '#f4ffe0', G2 = '#c8f8a0', G3 = '#6ad84a', G4 = '#3a8a2a';
  const RY = '#ffe0c8', RO = '#ff8a5a', RR = '#ff3a2a', RD = '#c8281c', RK = '#5a0c08';
  // ---------------------------------------------------------------- 아이콘 (v4.14 · 16칸 도트, 기존 각인 아이콘과 같은 그리기 규칙)
  const ICON = {
    L_r: [['r', 13, 1, 15, 14, 'D'], ['d', 14, 5, 'K'], ['d', 14, 10, 'K'], ['c', 6.5, 8, 3.6, 'M'], ['c', 5.5, 7, 1.5, 'L'], ['r', 0, 6, 2, 6, 'L'], ['r', 0, 9, 1, 9, 'L'], ['r', 1, 12, 3, 12, 'L'], ['d', 11, 8, 'W'], ['d', 11, 6, 'W'], ['d', 11, 10, 'W'], ['d', 10, 7, 'W'], ['d', 10, 9, 'W']],
    L_r_cap: [['p', [[8, 1], [13, 9], [12, 13], [8, 15], [4, 13], [3, 9]], 'M'], ['p', [[6, 7], [8, 4], [8, 9], [6, 11]], 'L'], ['d', 6, 8, 'W']],
    L_r_chg: [['p', [[2, 15], [3, 8], [5, 11], [5, 15]], 'M'], ['p', [[6, 15], [8, 2], [10, 10], [10, 15]], 'M'], ['p', [[11, 15], [13, 6], [14, 11], [14, 15]], 'M'], ['p', [[7, 15], [8, 8], [9, 15]], 'L'], ['d', 8, 12, 'W']],
    L_r_pow: [['p', [[8.0, 0.5], [9.1, 5.2], [13.3, 2.7], [10.8, 6.9], [15.5, 8.0], [10.8, 9.1], [13.3, 13.3], [9.1, 10.8], [8.0, 15.5], [6.9, 10.8], [2.7, 13.3], [5.2, 9.1], [0.5, 8.0], [5.2, 6.9], [2.7, 2.7], [6.9, 5.2]], 'M'], ['c', 8, 8, 2.2, 'L'], ['d', 8, 8, 'W'], ['d', 1, 2, 'L'], ['d', 14, 13, 'L'], ['d', 2, 13, 'D'], ['d', 13, 2, 'D']],
    L_r_far: [['a', 8, 14, 7, Math.PI * 1.05, Math.PI * 1.62, 'D'], ['c', 12.5, 8, 2.8, 'M'], ['c', 11.5, 7, 1.2, 'L'], ['d', 15, 4, 'W'], ['d', 15, 12, 'W']],
    L_r_chain: [['c', 3, 12.5, 2.3, 'M'], ['c', 8, 8, 2.3, 'M'], ['c', 13, 3.5, 2.3, 'M'], ['d', 5, 10, 'W'], ['d', 10, 5, 'W'], ['d', 2, 11, 'L'], ['d', 7, 7, 'L'], ['d', 12, 2, 'L']],
    L_r_fin: [['r', 0, 13, 15, 15, 'D'], ['l', 7, 13, 5, 10, 'L'], ['l', 8, 13, 11, 10, 'L'], ['p', [[8.0, 1.0], [9.4, 4.6], [13.0, 6.0], [9.4, 7.4], [8.0, 11.0], [6.6, 7.4], [3.0, 6.0], [6.6, 4.6]], 'M'], ['c', 8, 6, 1.6, 'L'], ['d', 8, 6, 'W']],
    L_b: [['a', 3.5, 8, 6.5, -1.15, 1.15, 'D'], ['a', 9.5, 8, 6.5, -1.15, 1.15, 'M'], ['d', 15, 8, 'W']],
    L_b_cap: [['c', 2, 8, 1.6, 'W'], ['a', 2, 8, 5, -0.9, 0.9, 'M'], ['a', 2, 8, 9, -0.7, 0.7, 'L'], ['a', 2, 8, 13, -0.5, 0.5, 'D']],
    L_b_chg: [['w', 1, 4, 'L'], ['w', 1, 8, 'M'], ['w', 1, 12, 'D']],
    L_b_pow: [['c', 5, 5, 2.5, 'D'], ['p', [[2, 15], [3, 9], [7, 9], [8, 15]], 'D'], ['c', 10.5, 4, 2.5, 'M'], ['p', [[7, 15], [8, 8], [13, 8], [14, 15]], 'M'], ['r', 10, 9, 11, 12, 'L']],
    L_b_foot: [['p', [[2, 9], [5, 8], [6, 11], [5, 15], [2, 15], [1, 12]], 'M'], ['d', 2, 6, 'M'], ['d', 4, 5, 'M'], ['d', 6, 6, 'M'], ['p', [[9, 4], [12, 3], [13, 6], [12, 10], [9, 10], [8, 7]], 'L'], ['d', 9, 1, 'L'], ['d', 11, 0, 'L'], ['d', 13, 1, 'L']],
    L_b_fast: [['r', 0, 4, 3, 4, 'D'], ['r', 0, 8, 4, 8, 'D'], ['r', 0, 12, 3, 12, 'D'], ['a', 6.5, 8, 6.5, -1.1, 1.1, 'L'], ['a', 8.5, 8, 6.5, -1.1, 1.1, 'M']],
    L_b_fin: [['o', 8, 8, 7.8, 'L'], ['c', 8, 5.5, 2.3, 'M'], ['r', 6, 8, 10, 13, 'M'], ['r', 7, 9, 7, 11, 'W']],
    L_g: [['r', 2, 14, 15, 15, 'L'], ['l', 1, 2, 7, 11, 'D'], ['l', 9, 11, 12, 4, 'M'], ['p', [[10, 2], [15, 0], [14, 6]], 'M'], ['d', 8, 12, 'W'], ['d', 8, 13, 'W']],
    L_g_cap: [['r', 5, 2, 10, 3, 'D'], ['r', 4, 4, 11, 12, 'M'], ['r', 6, 6, 9, 10, 'L'], ['d', 7, 7, 'W'], ['d', 8, 8, 'W'], ['r', 5, 13, 10, 14, 'D'], ['r', 14, 0, 14, 4, 'L'], ['r', 12, 2, 15, 2, 'L']],
    L_g_chg: [['r', 1, 1, 4, 15, 'D'], ['r', 11, 1, 14, 15, 'D'], ['c', 7.5, 8, 2, 'W'], ['r', 5, 4, 9, 4, 'L'], ['r', 5, 12, 9, 12, 'L']],
    L_g_pierce: [['o', 8, 8, 5.5, 'M'], ['l', 0, 14, 13, 2, 'L'], ['p', [[11, 0], [16, 0], [16, 5]], 'L']],
    L_g_split: [['l', 0, 8, 6, 8, 'M'], ['l', 6, 8, 13, 2, 'L'], ['l', 6, 8, 14, 8, 'L'], ['l', 6, 8, 13, 14, 'L'], ['d', 6, 8, 'W'], ['d', 7, 8, 'W']],
    L_g_sense: [['p', [[0, 8], [4, 4], [8, 3], [12, 4], [16, 8], [12, 12], [8, 13], [4, 12]], 'M'], ['c', 8, 8, 3, 'D'], ['c', 8, 8, 1.5, 'K'], ['d', 9, 7, 'W']],
    L_g_fin: [['c', 8, 15, 6.5, 'M'], ['c', 8, 15, 3.5, 'L'], ['l', 7, 0, 7, 4, 'L'], ['l', 1, 3, 3, 6, 'L'], ['l', 14, 3, 12, 6, 'L'], ['r', 0, 15, 15, 15, 'D']] };
  for (const id in ICON) { const c = id[2]; ENG_ART[id] = ICON[id]; ENG[id] = { c, t: 'x', n: id, d: '', x: '' }; } // t:'x' — 예전 각인 뽑기에는 안 나옴
  const iconId = (c, o) => o.kind === 't' ? 'L_' + c : o.kind === 'u' ? 'L_' + o.k : 'L_' + c + '_fin';
  // ---------------------------------------------------------------- 상태
  const fresh = () => ({ r: { lv: 0, up: [], fin: false }, b: { lv: 0, up: [], fin: false }, g: { lv: 0, up: [], fin: false }, ch: { r: 0, b: 0, g: 0 }, cnt: 0, acc: 0, lastAtk: -9, lastEcho: -9, hk: null, flash: { r: -9, b: -9, g: -9 }, use: { r: -9, b: -9, g: -9 }, room: null, fillAt: 0, foot: null, cd: null });
  const LT = () => { if (!G.lt) G.lt = fresh(); return G.lt; };
  const has = c => !!(G && G.lt && G.lt[c].lv > 0);
  const up = k => !!(G && G.lt && G.lt[k[0]].up.includes(k));
  const fin = c => !!(G && G.lt && G.lt[c].fin);
  const cap = c => Math.min(5, 3 + (up(c + '_cap') ? 1 : 0));
  const isR = () => G.cls === 'mage' || G.cls === 'gunner';
  const heavy = () => G.cls === 'gunner' && ['blunder', 'cannon'].includes(wSkill());
  function syncHope() { const P = G.player; if (!P) return; if (has('g')) { P.hope = Math.min(3, G.lt.ch.g); P.hopeT = time + 99; } }
  function add(c, n = 1) { const L = LT(); const m = cap(c); if (L.ch[c] >= m) return; L.ch[c] = Math.min(m, L.ch[c] + n); L.flash[c] = time; if (c === 'g') syncHope(); }
  function use(c, n = 1) { const L = LT(); if (L.ch[c] < n) return false; L.ch[c] -= n; L.use[c] = time; if (c === 'g') syncHope(); return true; }
  // ---------------------------------------------------------------- 그리기 도구
  const P2 = (x, y, c, a = 1) => pxE(x, y, c, a);
  const eo = q => 1 - Math.pow(1 - q, 3), ph = () => Math.floor(time * 10) * 2;
  const LL = []; const light = (x, y, r, c, a) => LL.push({ x, y, r, a, c, ca: a * 0.35 });
  const FX = [], EM = [], RF = [], AFTER = [], ECHO = [];
  const glowC = (x, y, R, k, pal) => { const p = ph(); for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const d = Math.hypot(xx, yy / 0.85) / R; if (d > 1) continue; if (bayE(Math.round(x + xx + p), Math.round(y + yy)) > Math.pow(1 - d, 1.5) * k) continue; P2(x + xx, y + yy, d < 0.2 ? pal[0] : d < 0.45 ? pal[1] : d < 0.7 ? pal[2] : pal[3]); } };
  const GP = [G1, G2, G3, G4];
  function gpop(x, y, s) { FX.push({ k: 'gpop', x, y, s, t0: time, d: 0.32 + 0.2 * s }); for (let i = 0; i < 6 + 8 * s; i++) { const an = Math.random() * TAU, sp = 60 + Math.random() * 100 * s; EM.push({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.7 - 20, t: 0.6, m: 0.6, w: Math.random() * 6 }); } if (s >= 0.8) { hitstop = Math.max(hitstop, 0.04); addShake(3); } }
  // ---------------------------------------------------------------- 분노 · 격돌
  function slam(e, ang, dist, chain) {
    if (!e || e.dead || e.l2fl || e.type === 'boss' || isDummy(e)) return;
    const ux = Math.cos(ang), uy = Math.sin(ang); let x = e.x, y = e.y, hit = null, other = null;
    for (let d = 0; d < dist; d += 2) { const nx = x + ux * 2, ny = y + uy * 2;
      if (nx < A.x0 + e.r + 4 || nx > A.x1 - e.r - 4 || ny < A.y0 + e.r + 4 || ny > A.y1 - 2 || segSolid(x, y, nx, ny, e.r * 0.6)) { hit = 'wall'; break; }
      const o = G.enemies.find(q => q !== e && !q.dead && !isDummy(q) && Math.hypot(q.x - nx, q.y - ny) < q.r + e.r); if (o) { hit = 'foe'; other = o; break; }
      x = nx; y = ny; }
    const L = Math.hypot(x - e.x, y - e.y); if (L < 4 && !hit) return;
    e.l2fl = { x0: e.x, y0: e.y, x1: x, y1: y, t0: time, d: 0.05 + L / 700, hit, other, ang, chain, tr: [] }; applySt(e, 'stun', e.l2fl.d + 0.05);
  }
  function boom(e, f) {
    if (e.l2boomT > time) return; const L = LT(); const free = f.chain && up('r_chain');
    if (!free && !use('r')) { dust(e.x, e.y, 6); return; }
    e.l2boomT = time + 1; const pw = up('r_pow') ? 1.4 : 1, bx = e.x + Math.cos(f.ang) * e.r, by = e.y - 10 + Math.sin(f.ang) * 6;
    engPop('r', bx, by, f.chain ? 0.5 : 1); dust(bx, e.y, 12); FX.push({ k: 'crack', x: bx, y: by + 6, ang: f.ang, t0: time, d: 0.9 });
    damageEnemy(e, 1.2 * pw, { proc: true, ang: f.ang, kb: 0, gauge: 1 });
    for (const o of nearFoes(bx, by, 30 * pw, e)) if (o !== f.other) damageEnemy(o, 0.6 * pw, { proc: true, ang: angTo({ x: bx, y: by }, o), kb: 40, gauge: 0.5 });
    if (f.other && !f.other.dead) { damageEnemy(f.other, 0.8 * pw, { proc: true, ang: f.ang, kb: 0, gauge: 1 }); slam(f.other, f.ang, 60, true); }
    if (fin('r')) AFTER.push({ x: bx, y: by, at: time + 2 });
  }
  function flyStep() {
    for (const e of G.enemies) { const f = e.l2fl; if (!f) continue; if (e.dead) { e.l2fl = null; continue; }
      const q = Math.min(1, (time - f.t0) / f.d), k = eo(q); e.x = f.x0 + (f.x1 - f.x0) * k; e.y = f.y0 + (f.y1 - f.y0) * k; e.vx = e.vy = 0; f.tr.push({ x: e.x, y: e.y - 12 });
      if (q >= 1) { e.l2fl = null; if (f.hit) boom(e, f); } }
    for (let i = AFTER.length - 1; i >= 0; i--) { const a = AFTER[i]; if (time < a.at) continue; AFTER.splice(i, 1); const pw = up('r_pow') ? 1.4 : 1;
      engPop('r', a.x, a.y, 0.8); for (const o of nearFoes(a.x, a.y, 34 * pw)) damageEnemy(o, 0.8 * pw, { proc: true, ang: angTo(a, o), kb: 60, gauge: 0.5 }); }
  }
  // ---------------------------------------------------------------- 평온 · 메아리
  function echoQ(o) {
    const L = LT(); L.lastAtk = time; if (time - L.lastEcho < 0.39) return; L.lastEcho = time;
    const dl = up('b_fast') ? 0.25 : 0.4; ECHO.push(Object.assign({ t0: time + dl, d: 0.55, done: false }, o));
    if (up('b_foot') && L.foot && L.foot.until > time) { ECHO.push(Object.assign({ t0: time + dl, d: 0.55, done: false }, o, { x: L.foot.x, y: L.foot.y, bolt: o.bolt ? Object.assign({}, o.bolt) : null })); L.foot = null; }
  }
  function echoFire(c) {
    if (c.skill) { if (!use('b', 2)) return; engPop('b', c.x, c.y - 12, 0.9); for (const o of nearFoes(c.x, c.y, 70)) damageEnemy(o, 1.0, { proc: true, ang: angTo(c, o), kb: 80, gauge: 1 }); return; }
    if (!use('b')) return; c.ok = true; const mul = up('b_pow') ? 0.75 : 0.5;
    if (c.mel) { for (const e of G.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - c.x, e.y - 8 - (c.y - 9)); if (d < 64 + e.r && Math.abs(angDiff(Math.atan2(e.y - 8 - (c.y - 9), e.x - c.x), c.ang)) < 1.3) { damageEnemy(e, mul, { basic: true, echo: true, l2c3: c.cb === 2, ang: c.ang, kb: 40, gauge: 0.5 }); engPop('b', e.x, e.y - 14, 0.45); } } }
    else if (c.bolt) { const b = Object.assign({}, c.bolt, { x: c.x, y: c.y, hist: [], l2echo: true, l2s: true, coef: (c.bolt.coef || 1) * mul }); if (b.hit instanceof Set) b.hit = new Set(); G.mproj.push(b); }
    else if (c.ray) { const x2 = c.x + Math.cos(c.ang) * 260, y2 = c.y + Math.sin(c.ang) * 260; c.x2 = x2; c.y2 = y2;
      for (const e of G.enemies) if (!e.dead && segD(e.x, e.y - 8, c.x, c.y, x2, y2) < e.r + 6) { damageEnemy(e, 2.2 * mul, { basic: true, echo: true, ang: c.ang, kb: 40, gauge: 0.5 }); engPop('b', e.x, e.y - 14, 0.45); } }
  }
  function echoDraw() {
    for (const c of ECHO) { const a = time - c.t0; if (a < -0.12) continue;
      if (a >= 0 && !c.done) { c.done = true; echoFire(c); }
      const al = a < 0 ? (a + 0.12) / 0.12 * 0.7 : Math.max(0, 0.7 * (1 - a / c.d));
      if (a < 0 || c.ok || c.skill) ghostSlices({ x: c.x, y: c.y, face: c.face, t: 1, born: 0 }, s => (a < 0 ? snap2(((s % 2) ? 1 : -1) * (-a / 0.12) * 10) : 0), al);
      if (c.ok && c.mel && a >= 0 && a < 0.2) { const q = a / 0.2;
        for (let i = -12; i <= 12; i++) { const an = c.ang + i * 0.1, w = 1 - Math.abs(i) / 13;
          for (let r = 24; r <= 56; r += 2) { const band = 1 - Math.abs(r - 44) / 14; if (band <= 0) continue; const x = c.x + Math.cos(an) * r, y = c.y - 10 + Math.sin(an) * r * 0.8, den = band * w * (1 - q) * 1.2;
            if (bayE(Math.round(x + ph()), Math.round(y)) > den) continue; P2(x, y, den > 0.7 ? W : den > 0.45 ? B1 : den > 0.25 ? B2 : B3); } }
        light(c.x + Math.cos(c.ang) * 40, c.y - 10 + Math.sin(c.ang) * 32, 60, '120,185,255', (1 - q) * 0.8); }
      if (c.ok && c.ray && a >= 0 && a < 0.15) { const q = a / 0.15; for (let k = 0; k < 260; k += 2) { const x = c.x + Math.cos(c.ang) * k, y = c.y + Math.sin(c.ang) * k; if (bayE(Math.round(x), Math.round(y)) > (1 - q)) continue; P2(x, y, k % 8 < 2 ? W : B2); } } }
    for (let i = ECHO.length - 1; i >= 0; i--) if (time - ECHO[i].t0 > ECHO[i].d) ECHO.splice(i, 1);
  }
  // ---------------------------------------------------------------- 희망 · 되비춤
  function shoot(x, y, free) { // 적 투사체를 초록 빛 탄으로
    let T = null, bd = 1e9; for (const e of G.enemies) if (!e.dead && !isDummy(e)) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; T = e; } }
    const a0 = T ? Math.atan2(T.y - 12 - y, T.x - x) : Math.atan2(G.player.y - y, G.player.x - x) + Math.PI, angs = up('g_split') ? [a0 - 0.25, a0, a0 + 0.25] : [a0];
    for (const a of angs) RF.push({ x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, t: 1.2, hit: new Set(), tr: [] });
    gpop(x, y, 0.55); hitstop = Math.max(hitstop, 0.03);
  }
  function tryRef(pr, free) { if (pr.l2n) return false; if (!free && !use('g')) return false; const i = G.eproj.indexOf(pr); if (i >= 0) G.eproj.splice(i, 1); shoot(pr.x, pr.y); return true; }
  function refTick(dt) {
    if (!has('g')) { RF.length = 0; return; } const P = G.player;
    for (const pr of G.eproj) if (pr.l2n == null) { let n = null, bd = 1e9; for (const e of G.enemies) if (!e.dead) { const d = Math.hypot(e.x - pr.x, e.y - pr.y); if (d < bd) { bd = d; n = e; } } pr.l2n = !!(n && n.type === 'boss') || (pr.r || 4) >= 6; }
    const win = up('g_sense') ? 0.2 : 0.12, rng = up('g_sense') ? 90 : 60;
    if (!isR() && time - (P.t0Swing || -9) < win) for (const pr of G.eproj.slice()) { if (Math.hypot(pr.x - P.x, pr.y - (P.y - 10)) < 64 && Math.abs(angDiff(Math.atan2(pr.y - (P.y - 10), pr.x - P.x), P.atkAng || 0)) < 1.4) tryRef(pr); }
    if (G.cls === 'mage') for (const b of G.mproj) { if (b.kind !== 'bolt') continue; for (const pr of G.eproj.slice()) if (Math.hypot(b.x - pr.x, b.y - pr.y) < 12 && Math.hypot(pr.x - P.x, pr.y - P.y) < rng) tryRef(pr); }
    if (has('b')) for (const c of ECHO) { if (time < c.t0 - 0.12 || time > c.t0 + c.d) continue; for (const pr of G.eproj.slice()) if (Math.hypot(pr.x - c.x, pr.y - (c.y - 12)) < 26) tryRef(pr); } // 잔상 방패
    for (const p of RF) { if (p.dead) continue; p.t -= dt; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt; if (p.t <= 0 || segSolid(p.x, p.y, nx, ny, 2) || nx < A.x0 - 10 || nx > A.x1 + 10 || ny < A.y0 - 30 || ny > A.y1 + 10) { p.dead = true; continue; }
      p.x = nx; p.y = ny; p.tr.push({ x: p.x, y: p.y }); if (p.tr.length > 8) p.tr.shift();
      for (const e of G.enemies) { if (e.dead || p.hit.has(e) || Math.hypot(e.x - p.x, e.y - 12 - p.y) > e.r + 6) continue; p.hit.add(e); const ang = Math.atan2(p.vy, p.vx);
        damageEnemy(e, 1.5, { proc: true, ang, kb: 80, gauge: 1 }); gpop(p.x, p.y, 0.8); if (has('r')) slam(e, ang, 90, false); // 빛 포탄
        if (!up('g_pierce')) { p.dead = true; break; } } }
    for (let i = RF.length - 1; i >= 0; i--) if (RF[i].dead) RF.splice(i, 1);
  }
  // ---------------------------------------------------------------- 갱신 (engTick 뒤)
  const _tick = engTick;
  engTick = function (dt) {
    const r = _tick.apply(this, arguments); if (!G || !G.player || !G.lt) return r; const L = G.lt, P = G.player;
    flyStep();
    if (has('b') && L.ch.b < cap('b')) { const idle = time - L.lastAtk > 0.6; L.acc += dt / (up('b_chg') ? (idle ? 0.5 : 1.4) : (idle ? 0.8 : 2)); if (L.acc >= 1) { L.acc = 0; add('b'); } } else L.acc = 0;
    if (has('b') && G.cls === 'mage') for (const pr of G.mproj) if (pr.kind === 'bolt' && !pr.l2s) { pr.l2s = true; if (!pr.l2echo) echoQ({ x: pr.x, y: pr.y, ang: pr.ang, face: P.face, bolt: Object.assign({}, pr) }); }
    if (fin('b') && P.chargeCd) { if (L.cd) P.chargeCd.forEach((v, i) => { if (v > (L.cd[i] || 0) + 0.5) ECHO.push({ t0: time + 0.4, d: 0.7, done: false, skill: true, x: P.x, y: P.y, face: P.face }); }); L.cd = P.chargeCd.slice(); }
    refTick(dt);
    const R = G.dun && G.dun.cur; if (R !== L.room) { L.room = R; if (has('g')) L.fillAt = time; }
    if (has('g') && L.fillAt && L.ch.g < cap('g') && time - L.fillAt > 0.12) { L.fillAt = time; add('g'); gpop(P.x, P.y - 16, 0.25); } else if (L.ch.g >= cap('g')) L.fillAt = 0;
    if (has('g')) syncHope();
    return r;
  };
  // ---------------------------------------------------------------- 사건 연결
  const _de = damageEnemy;
  damageEnemy = function (e, coef, o = {}) {
    const alive = e && !e.dead, r = _de.apply(this, arguments);
    if (!G || !G.lt || !alive || !o.basic) return r; const L = G.lt, P = G.player;
    if (has('r') && !o.echo) { const key = isR() ? Math.floor(time * 20) : P.t0Swing; if (L.hk !== key) { L.hk = key; L.cnt += heavy() ? 2 : 1; const need = up('r_chg') ? 2 : 3; while (L.cnt >= need) { L.cnt -= need; add('r'); } } }
    const fin3 = isR() || (o.echo ? !!o.l2c3 : P.state === 'attack' && P.combo === 2); /* v4.15 근거리는 콤보 3타에 맞은 적만 날림 (1 · 2타에 날려 콤보가 끊기던 문제) · 원거리는 그대로 매 발 */
    if (has('r') && fin3 && !e.dead && (!o.echo || has('b'))) { const ang = o.ang != null ? o.ang : angTo(P, e); let d = isR() ? 90 : 130; if (up('r_far')) d *= 1.5; else if (isElite(e)) d *= 0.5; slam(e, ang, d, false); }
    return r;
  };
  const _sw = engOnSwing; engOnSwing = function (ang) { const r = _sw.apply(this, arguments); const P = G.player; if (has('b')) echoQ({ x: P.x, y: P.y, ang, face: P.face, mel: true, cb: P.combo }); return r; }; /* v4.15 cb: 따라 칠 때 몇 타였는지 (격돌은 3타만) */
  const _ms = engMainShot; engMainShot = function (x, y, ang, coef0) { const r = _ms.apply(this, arguments); const P = G.player;
    if (has('b')) echoQ({ x, y, ang, face: P.face, ray: true });
    if (has('g')) { const rng = up('g_sense') ? 90 : 60, x2 = x + Math.cos(ang) * 260, y2 = y + Math.sin(ang) * 260; for (const pr of G.eproj.slice()) if (segD(pr.x, pr.y, x, y, x2, y2) < 10 && Math.hypot(pr.x - P.x, pr.y - P.y) < rng) tryRef(pr); }
    return r; };
  const _bs = engOnBlinkStart; engOnBlinkStart = function (fx, fy, ang) { const r = _bs.apply(this, arguments); if (up('b_foot')) LT().foot = { x: fx, y: fy, until: time + 2 }; return r; };
  const _pd = perfectDodge;
  perfectDodge = function () { const full = has('g') && G.lt.ch.g >= cap('g'); const r = _pd.apply(this, arguments); if (!has('g')) return r; const P = G.player;
    if (fin('g') && full) { G.lt.ch.g = 0; G.lt.use.g = time; syncHope(); FX.push({ k: 'dawn', x: P.x, y: P.y - 10, t0: time, d: 0.7 }); for (const pr of G.eproj.slice()) if (Math.hypot(pr.x - P.x, pr.y - P.y) < 150) tryRef(pr, true); }
    else { let src = null, bd = 1e9; for (const pr of G.eproj) { const d = Math.hypot(pr.x - P.x, pr.y - P.y); if (d < bd) { bd = d; src = pr; } } if (!src || bd > 120) { for (const e of G.enemies) if (!e.dead) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; src = e; } } }
      const n = up('g_chg') ? 2 : 1; for (let i = 0; i < n; i++) FX.push({ k: 'spark', x0: src ? src.x : P.x + 30, y0: src ? src.y - 8 : P.y - 30, t0: time + i * 0.1, d: 0.28, give: true }); }
    return r; };
  const _rs = engReset; engReset = function () { const r = _rs.apply(this, arguments); G.lt = fresh(); RF.length = 0; ECHO.length = 0; AFTER.length = 0; return r; };
  // ---------------------------------------------------------------- 그리기
  function crystals(P) {
    const L = G.lt, rows = ['r', 'b'].filter(has); if (!rows.length) return; const fc = P.face || 1;
    rows.forEach((c, ri) => { const m = cap(c), pal = c === 'r' ? [RY, RO, RR, RK] : [B1, B2, B3, B4], prog = c === 'r' ? L.cnt / (up('r_chg') ? 2 : 3) : L.acc;
      for (let i = 0; i < m; i++) { const x = snap2(P.x - fc * (12 + i * 8)), y = snap2(P.y - 44 + ri * 12 + Math.round(Math.sin(time * 3 + i + ri) * 1) * 2), on = i < L.ch[c], fl = on && i === L.ch[c] - 1 && time - L.flash[c] < 0.15, part = !on && i === L.ch[c];
        for (let yy = -4; yy <= 4; yy += 2) for (let xx = -2; xx <= 2; xx += 2) { const dd = Math.abs(xx) / 2 + Math.abs(yy) / 4; if (dd > 1.01) continue; const edge = dd > 0.6;
          let col = on ? (fl ? W : edge ? pal[2] : yy < 0 ? pal[0] : pal[1]) : (edge ? '#3a3640' : '#1e1c24'); if (part && (4 - yy) / 8 <= prog) col = edge ? pal[3] : pal[2]; P2(x + xx, y + yy, col); }
        if (on) light(x, y, 18, c === 'r' ? '255,90,60' : '120,185,255', 0.3); }
      if (time - L.use[c] < 0.2) { const i = L.ch[c], x = P.x - fc * (12 + i * 8), y = P.y - 44 + ri * 12, q = (time - L.use[c]) / 0.2; for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; P2(x + Math.cos(an) * 7 * q, y + Math.sin(an) * 5 * q, pal[1], 1 - q); } } });
  }
  function extraLamps(P) { const n = G.lt.ch.g - 3; if (n <= 0) return; const fc = P.face || 1; for (let i = 0; i < n; i++) { const x = snap2(P.x + fc * (24 + i * 8)), y = snap2(P.y - 30 - i * 4 + Math.round(Math.sin(time * 2.4 + i) * 1.5)), fl = Math.floor(time * 10 + i) % 2;
      P2(x, y - 4 - fl * 2, G2); P2(x, y - 2, G1); P2(x - 2, y, G3); P2(x, y, W); P2(x + 2, y, G3); P2(x, y + 2, G4); light(x, y, 22, '150,240,110', 0.35); } }
  const _pr = engPrism; engPrism = function (P) { if (!G || !G.lt) return _pr.apply(this, arguments); crystals(P); };
  const _gl = gearLights; gearLights = function (lights) { const r = _gl.apply(this, arguments); for (const l of LL) lights.push(l); return r; };
  const _ed = engDraw; let lt = 0;
  engDraw = function () {
    LL.length = 0; const r = _ed.apply(this, arguments); if (!G || !G.lt || !G.player) return r; const P = G.player, dt = Math.min(0.05, Math.max(0, time - lt)); lt = time;
    ctx.save();
    if (!P.dead && has('g')) extraLamps(P); // 결정은 engPrism(플레이어 그리기)에서
    for (const e of G.enemies) { const f = e.l2fl; if (!f) continue; const ux = Math.cos(f.ang), uy = Math.sin(f.ang); f.tr.forEach((t, i) => { if (i % 2) return; for (let j = 0; j < 6; j += 2) P2(t.x - ux * j, t.y - uy * j + ((i >> 1) % 3 - 1) * 4, j ? RD : RO, 0.5 + i / f.tr.length * 0.5); }); }
    for (const a of AFTER) { const k = 1 - (a.at - time) / 2; if (Math.floor(time * (4 + k * 10)) % 2) for (let i = 0; i < 4; i++) { const an = i / 4 * TAU + Math.PI / 4; P2(a.x + Math.cos(an) * 4, a.y + 6 + Math.sin(an) * 3, k > 0.7 ? RY : RO); } }
    echoDraw();
    for (const p of RF) { p.tr.forEach((t, i) => { P2(t.x, t.y, i > 5 ? G1 : G2, 0.3 + i * 0.09); if (i % 3 === 0) EM.push({ x: t.x, y: t.y, vx: 0, vy: -10, t: 0.35, m: 0.35, w: i }); }); glowC(p.x, p.y, 7, 1, GP); P2(p.x, p.y, W); light(p.x, p.y, 44, '150,240,110', 0.7); }
    for (const f of FX) { const a = time - f.t0; if (a < 0) continue; const q = Math.min(1, a / f.d);
      if (f.k === 'gpop') { light(f.x, f.y, 50 + 70 * f.s, '150,240,110', (1 - q) * 0.9); if (a < 0.07) glowC(f.x, f.y, Math.round(8 + 10 * f.s), 1.2, GP); else { const rr = 6 + 30 * f.s * eo(q), th = 6 + 4 * f.s, R = rr + th, p = ph(); for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const off = Math.abs(Math.hypot(xx, yy / 0.75) - rr) / th; if (off > 1) continue; if (bayE(Math.round(f.x + xx + p), Math.round(f.y + yy)) > Math.pow(1 - off, 1.5) * (1 - q) * 1.1) continue; P2(f.x + xx, f.y + yy, off < 0.3 && q < 0.4 ? G1 : off < 0.6 ? G2 : G3); } } }
      else if (f.k === 'crack') { for (let i = 0; i < 5; i++) { const an = f.ang + Math.PI + (i - 2) * 0.55, Ln = (10 + (i % 2) * 8) * Math.min(1, a / 0.06); for (let j = 0; j < Ln; j += 2) { const zz = ((j >> 1) % 2) * 2 - 1; P2(f.x + Math.cos(an) * j + zz, f.y + Math.sin(an) * j * 0.6, j < 4 ? RO : RK, 1 - q); } } }
      else if (f.k === 'spark') { const fc = P.face || 1, sl = [[fc * 16, -14], [-fc * 16, -14], [-fc * 23, -29]][Math.min(2, G.lt.ch.g)], tx = P.x + sl[0], ty = P.y + sl[1], k = eo(q), x = f.x0 + (tx - f.x0) * k, y = f.y0 + (ty - f.y0) * k - Math.sin(q * Math.PI) * 20;
        P2(x, y, W); P2(x - 2, y, G2); P2(x + 2, y, G2); P2(x, y - 2, G1); light(x, y, 30, '150,240,110', 0.6); if (q >= 1 && f.give) { f.give = false; add('g'); gpop(tx, ty, 0.35); } }
      else if (f.k === 'dawn') { const rr = 20 + 260 * eo(q), th = 18, p = ph(); light(f.x, f.y, 100 + 200 * q, '150,240,110', 1 - q); for (let yy = -rr - th; yy <= rr + th; yy += 2) for (let xx = -rr - th; xx <= rr + th; xx += 2) { const off = Math.abs(Math.hypot(xx, yy / 0.7) - rr) / th; if (off > 1) continue; if (bayE(Math.round(f.x + xx + p), Math.round(f.y + yy)) > Math.pow(1 - off, 1.4) * (1 - q)) continue; P2(f.x + xx, f.y + yy, off < 0.25 ? G1 : off < 0.6 ? G2 : G3); } } }
    for (let i = FX.length - 1; i >= 0; i--) if (time - FX[i].t0 > FX[i].d && !FX[i].give) FX.splice(i, 1);
    for (const m of EM) { m.vy -= 40 * dt; m.x += (m.vx + Math.sin(time * 9 + m.w) * 6) * dt; m.y += m.vy * dt; m.vx *= 0.95; m.t -= dt; const q = m.t / m.m; if (q <= 0) continue; if (q < 0.3 && bayE(Math.round(m.x), Math.round(m.y)) >= q * 3.3) continue; P2(m.x, m.y, Math.floor(time * 14 + m.w * 3) % 6 === 0 ? W : q > 0.6 ? G1 : q > 0.3 ? G2 : G3); }
    for (let i = EM.length - 1; i >= 0; i--) if (EM[i].t <= 0) EM.splice(i, 1);
    ctx.restore(); return r;
  };
  // ---------------------------------------------------------------- 빛의 샘 카드
  function cardFor(c) { const L = LT()[c];
    if (!L.lv) return { kind: 't', n: T[c].n, d: T[c].d };
    if (L.lv === 2 && !L.fin) return { kind: 'f', n: F[c].n, d: F[c].d };
    const rest = U[c].filter(u => !L.up.includes(u[0])); if (!rest.length) return null; const u = rest[randi(0, rest.length - 1)]; return { kind: 'u', k: u[0], n: u[1], d: u[2] }; }
  const price = c => PRICE[Math.min(PRICE.length - 1, LT()[c].lv)];
  function resoText(c) { const o = CS.filter(k => k !== c && has(k)); const keys = o.map(k => ({ rb: 'rb', br: 'rb', bg: 'bg', gb: 'bg', gr: 'gr', rg: 'gr' })[c + k]); return keys.length && !has(c) ? `<br><span style="color:#e8dcc0">${STR('player.light2.resoText.h1', keys.map(k => R2[k][0]).join(' · '))}</span>` : ''; }
  SHRINE.open = function () {
    const R = G.dun && G.dun.cur; if (!R || R.type !== 'shrine' || R.shrineUsed) return;
    if (!R.l2Opts) { R.l2Opts = {}; for (const c of CS) R.l2Opts[c] = cardFor(c); } const O = R.l2Opts; mode = 'shrine'; sfx('grogi', 1.4);
    $('engTitle').innerHTML = STR('player.light2.open.1'); $('engSub').textContent = STR('player.light2.open.2');
    $('engChoices').innerHTML = CS.map((c, i) => { const o = O[c], H = HUES[c], p = price(c), have = G.pal[c] || 0;
      if (!o) return `<button class="choice engC none" data-c="${c}" style="--ec:${H.c}"><span class="engHue">${H.n}</span><b>${STR('player.light2.top.h1')}</b><span class="engD">${STR('player.light2.top.h2')}</span><span class="key">${i + 1}</span></button>`;
      const tag = o.kind === 't' ? STR('player.light2.open.3') : o.kind === 'u' ? STR('player.light2.open.4') : '', poor = have < p;
      return `<button class="choice engC${o.kind === 'f' ? ' done' : ''}${poor ? ' poor' : ''}" data-c="${c}" style="--ec:${H.c};--ecd:${ENG_ICOL[c].M[2]}"><span class="engHue">${H.n}${tag}</span><span class="engSeal"><img src="${engSeal(iconId(c, o), o.kind === 'f')}" data-seal="${iconId(c, o)}${o.kind === 'f' ? '+' : ''}" alt=""></span>${o.kind === 'f' ? `<span class="engDone">${STR('player.light2.top.h5')}</span>` : ''}<b>${o.n}</b><span class="engD">${o.d}${o.kind === 't' ? resoText(c) : ''}</span><span class="engCost"><img src="${hueURL(c)}" alt="">${p} <span style="color:#8a8494">${STR('player.light2.top.h3', have)}</span></span><span class="key">${i + 1}</span></button>`; }).join('');
    $('engChoices').querySelectorAll('[data-c]').forEach(bt => bt.addEventListener('click', () => buy(bt.dataset.c)));
    { let lv = $('shrineLeave'); if (!lv) { lv = document.createElement('button'); lv.id = 'shrineLeave'; lv.className = 'pbtn shrineLeave'; lv.innerHTML = `${STR('player.light2.top.h4')}<span class="key kc">ESC</span>`; lv.addEventListener('click', SHRINE.close); $('engChoices').after(lv); } lv.style.display = ''; }
    $('ovEng').classList.add('on');
  };
  function buy(c) {
    const R = G.dun && G.dun.cur, o = R && R.l2Opts && R.l2Opts[c]; if (!o) { sfx('block'); return; }
    const p = price(c); if ((G.pal[c] || 0) < p) { sfx('block'); lootFeed(STR('player.light2.buy.1', HUES[c].n, p - (G.pal[c] || 0)), '#ff9a8a', 2000); return; }
    G.pal[c] -= p; G.engBuy[c] = (G.engBuy[c] || 0) + 1; R.shrineUsed = true; R.shrineT = time; SHRINE.close();
    const L = LT(), S = L[c]; S.lv++;
    if (o.kind === 't') L.ch[c] = cap(c); else if (o.kind === 'u') { S.up.push(o.k); if (o.k === c + '_cap') add(c); } else S.fin = true;
    if (c === 'g') { syncHope(); L.room = R; }
    lootFeed(`<span style="display:block;white-space:normal;width:230px;line-height:1.5">${STR('player.light2.buy.h1')}<b style="color:${HUES[c].c}">「${o.n}」</b>${o.kind === 'f' ? STR('player.light2.buy.2') : ''} — ${o.d}</span>`, HUES[c].c, 7000); // v4.15 이름만 뜨던 알림에 효과 설명 renderPal(); sfx('heal', 1.1);
    const P = G.player; for (let i = 0; i < 28; i++) { const t = rand(0, TAU), sp = rand(40, 120); G.parts.push({ x: P.x, y: P.y - 20, vx: Math.cos(t) * sp, vy: Math.sin(t) * sp * 0.6 - 20, t: rand(0.4, 0.9), c: pick([HUES[c].c, '#ffffff', '#ffffff']), g: 60 }); }
  }
  // 팔레트 툴팁: 고른 성질 · 강화 · 완성 · 공명
  // v4.15 빛 기호에 마우스를 올리면: 성질 설명 · 잔탄 칸 · 충전 방법 · 강화 · 완성 · 공명을 설명까지 한눈에 (예전: 이름만)
  const CHG = c => c === 'r' ? STR('player.light2.CHG.1', up('r_chg') ? 2 : 3) : c === 'b' ? (up('b_chg') ? STR('player.light2.CHG.2') : STR('player.light2.CHG.3')) : STR('player.light2.CHG.4', up('g_chg') ? 2 : 1);
  const TIPD = { r: STR('player.light2.TIPD.r'), b: STR('player.light2.TIPD.b'), g: STR('player.light2.TIPD.g') };
  engTip = function (c) { const L = G && G.lt, col = HUES[c].c, sub = `font-family:Galmuri7;font-size:8px;letter-spacing:1px;color:#8a8494;margin:7px 0 3px`, hr = `<div style='height:1px;background:#3a3444;margin:7px 0 0'></div>`;
    const ic = (id, d) => `<img src='${engIcon(id, d)}' style='width:22px;height:22px;image-rendering:pixelated;flex:none'>`;
    const row = (id, nm, d, nc, fin) => `<div style='display:flex;gap:7px;align-items:flex-start;margin-top:4px'>${ic(id, fin)}<div><span style='color:${nc}'>${nm}</span><br><span style='color:#b8b0c4'>${d}</span></div></div>`;
    if (!L || !L[c].lv) return `<div style='width:250px'>${row('L_' + c, T[c].n + ` <span style='color:#6a6474'>${STR('player.light2.engTip.h4')}</span>`, TIPD[c], col)}${hr}<div style='color:#8a8494;margin-top:6px'>${STR('player.light2.engTip.h1')}</div></div>`;
    const S = L[c], m = cap(c), n = L.ch[c];
    let pips = ''; for (let i = 0; i < m; i++) pips += `<span style='display:inline-block;width:9px;height:9px;margin-right:3px;border:1px solid ${col};background:${i < n ? col : 'transparent'};opacity:${i < n ? 1 : 0.45}'></span>`;
    let h = `<div style='width:250px'>${row('L_' + c, `<b style='font-weight:normal;font-size:12px'>${T[c].n}</b>`, TIPD[c], col)}`;
    h += `<div style='${sub}'>${CHN[c]} ${n}/${m}</div><div>${pips}</div><div style='color:#b8b0c4;margin-top:3px'>${CHG(c)}</div>`;
    if (S.up.length || S.fin) { h += hr + `<div style='${sub}'>${STR('player.light2.engTip.h2')}</div>`; for (const k of S.up) { const u = U[c].find(x => x[0] === k); h += row('L_' + k, u[1], u[2], col); } if (S.fin) h += row('L_' + c + '_fin', F[c].n + STR('player.light2.engTip.1'), F[c].d, '#e8c070', true); }
    const rs = Object.entries(R2).filter(([k]) => k.includes(c) && has(k[0]) && has(k[1]));
    if (rs.length) { h += hr + `<div style='${sub}'>${STR('player.light2.engTip.h3')}</div>`; for (const [, v] of rs) h += `<div style='margin-top:3px'><span style='color:#e8dcc0'>${v[0]}</span><br><span style='color:#b8b0c4'>${v[1]}</span></div>`; }
    return h + '</div>'; };
  { const ord = () => Object.keys(HUES); // 툴팁을 넓게 · 마우스를 올린 순간의 잔탄으로 다시 그림 (팔레트는 빛 개수가 바뀔 때만 다시 그려져 잔탄 수가 늦던 문제)
    addEventListener('mouseover', e => { const t = e.target.closest && e.target; if (!t) return; const r = t.closest('.palRow[data-tip]');
      if (!r) { if (t.closest('.relicRow[data-tip],#bkPanel[data-tip]')) pxTip.el.classList.remove('wide'); return; }
      const c = ord()[[...r.parentNode.children].indexOf(r)]; if (!c) return; pxTip.el.classList.add('wide'); pxTip.show(`<div class="tN">${r.dataset.name}</div><div class="tD">${engTip(c)}</div>`, HUES[c].c); pxTip.at(e.clientX, e.clientY); }); }
  window.L2 = { T, U, F, R2, has, up, fin, cap, add, LT }; // 테스트용
})();

