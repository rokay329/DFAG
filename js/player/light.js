'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/light.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ v2.41 빛의 각인 (문서: 빛의각인_설계) — 색 단계마다 각인 3개 중 1개 선택, 근딜·원딜 별도
  // 분노 = 낙인 · 평온 = 잔상 · 희망 = 빛 조각. 1·2단계는 새 각인, 3단계는 고른 각인 완성 또는 새 각인
  const ENG = {
    // ---- 분노의 빛: 낙인 (근딜)
    r_m1: { c: 'r', t: 'm', n: STR('player.light.ENG.r_m1.n'), d: STR('player.light.ENG.r_m1.d'), x: STR('player.light.ENG.r_m1.x') },
    r_m2: { c: 'r', t: 'm', n: STR('player.light.ENG.r_m2.n'), d: STR('player.light.ENG.r_m2.d'), x: STR('player.light.ENG.r_m2.x') },
    r_m3: { c: 'r', t: 'm', n: STR('player.light.ENG.r_m3.n'), d: STR('player.light.ENG.r_m3.d'), x: STR('player.light.ENG.r_m3.x') },
    r_m4: { c: 'r', t: 'm', n: STR('player.light.ENG.r_m4.n'), d: STR('player.light.ENG.r_m4.d'), x: STR('player.light.ENG.r_m4.x') },
    r_m5: { c: 'r', t: 'm', n: STR('player.light.ENG.r_m5.n'), d: STR('player.light.ENG.r_m5.d'), x: STR('player.light.ENG.r_m5.x') },
    // ---- 분노의 빛: 낙인 (원딜)
    r_r1: { c: 'r', t: 'r', n: STR('player.light.ENG.r_r1.n'), d: STR('player.light.ENG.r_r1.d'), x: STR('player.light.ENG.r_r1.x') },
    r_r2: { c: 'r', t: 'r', n: STR('player.light.ENG.r_r2.n'), d: STR('player.light.ENG.r_r2.d'), x: STR('player.light.ENG.r_r2.x') },
    r_r3: { c: 'r', t: 'r', n: STR('player.light.ENG.r_r3.n'), d: STR('player.light.ENG.r_r3.d'), x: STR('player.light.ENG.r_r3.x') },
    r_r4: { c: 'r', t: 'r', n: STR('player.light.ENG.r_r4.n'), d: STR('player.light.ENG.r_r4.d'), x: STR('player.light.ENG.r_r4.x') },
    r_r5: { c: 'r', t: 'r', n: STR('player.light.ENG.r_r5.n'), d: STR('player.light.ENG.r_r5.d'), x: STR('player.light.ENG.r_r5.x') },
    // ---- 평온의 빛: 잔상 (근딜)
    b_m1: { c: 'b', t: 'm', n: STR('player.light.ENG.b_m1.n'), d: STR('player.light.ENG.b_m1.d'), x: STR('player.light.ENG.b_m1.x') },
    b_m2: { c: 'b', t: 'm', n: STR('player.light.ENG.b_m2.n'), d: STR('player.light.ENG.b_m2.d'), x: STR('player.light.ENG.b_m2.x') },
    b_m3: { c: 'b', t: 'm', n: STR('player.light.ENG.b_m3.n'), d: STR('player.light.ENG.b_m3.d'), x: STR('player.light.ENG.b_m3.x') },
    b_m4: { c: 'b', t: 'm', n: STR('player.light.ENG.b_m4.n'), d: STR('player.light.ENG.b_m4.d'), x: STR('player.light.ENG.b_m4.x') },
    b_m5: { c: 'b', t: 'm', n: STR('player.light.ENG.b_m5.n'), d: STR('player.light.ENG.b_m5.d'), x: STR('player.light.ENG.b_m5.x') },
    // ---- 평온의 빛: 잔상 (원딜)
    b_r1: { c: 'b', t: 'r', n: STR('player.light.ENG.b_r1.n'), d: STR('player.light.ENG.b_r1.d'), x: STR('player.light.ENG.b_r1.x') },
    b_r2: { c: 'b', t: 'r', n: STR('player.light.ENG.b_r2.n'), d: STR('player.light.ENG.b_r2.d'), x: STR('player.light.ENG.b_r2.x') },
    b_r3: { c: 'b', t: 'r', n: STR('player.light.ENG.b_r3.n'), d: STR('player.light.ENG.b_r3.d'), x: STR('player.light.ENG.b_r3.x') },
    b_r4: { c: 'b', t: 'r', n: STR('player.light.ENG.b_r4.n'), d: STR('player.light.ENG.b_r4.d'), x: STR('player.light.ENG.b_r4.x') },
    b_r5: { c: 'b', t: 'r', n: STR('player.light.ENG.b_r5.n'), d: STR('player.light.ENG.b_r5.d'), x: STR('player.light.ENG.b_r5.x') },
    // ---- v2.47 희망의 빛: 역전 (근딜) — 맞을수록 · 하트가 적을수록 강해짐
    h_m1: { c: 'g', t: 'm', n: STR('player.light.ENG.h_m1.n'), d: STR('player.light.ENG.h_m1.d'), x: STR('player.light.ENG.h_m1.x') },
    h_m2: { c: 'g', t: 'm', n: STR('player.light.ENG.h_m2.n'), d: STR('player.light.ENG.h_m2.d'), x: STR('player.light.ENG.h_m2.x') },
    h_m3: { c: 'g', t: 'm', n: STR('player.light.ENG.h_m3.n'), d: STR('player.light.ENG.h_m3.d'), x: STR('player.light.ENG.h_m3.x') },
    h_m4: { c: 'g', t: 'm', n: STR('player.light.ENG.h_m4.n'), d: STR('player.light.ENG.h_m4.d'), x: STR('player.light.ENG.h_m4.x') },
    h_m5: { c: 'g', t: 'm', n: STR('player.light.ENG.h_m5.n'), d: STR('player.light.ENG.h_m5.d'), x: STR('player.light.ENG.h_m5.x') },
    // ---- v2.47 희망의 빛: 역전 (원딜)
    h_r1: { c: 'g', t: 'r', n: STR('player.light.ENG.h_r1.n'), d: STR('player.light.ENG.h_r1.d'), x: STR('player.light.ENG.h_r1.x') },
    h_r2: { c: 'g', t: 'r', n: STR('player.light.ENG.h_r2.n'), d: STR('player.light.ENG.h_r2.d'), x: STR('player.light.ENG.h_r2.x') },
    h_r3: { c: 'g', t: 'r', n: STR('player.light.ENG.h_r3.n'), d: STR('player.light.ENG.h_r3.d'), x: STR('player.light.ENG.h_r3.x') },
    h_r4: { c: 'g', t: 'r', n: STR('player.light.ENG.h_r4.n'), d: STR('player.light.ENG.h_r4.d'), x: STR('player.light.ENG.h_r4.x') },
    h_r5: { c: 'g', t: 'r', n: STR('player.light.ENG.h_r5.n'), d: STR('player.light.ENG.h_r5.d'), x: STR('player.light.ENG.h_r5.x') },
  };

  const ENG_BASE = { r: STR('player.light.ENG_BASE.r'), b: STR('player.light.ENG_BASE.b'), g: STR('player.light.ENG_BASE.g') };
 // v2.49 설명 정리
  const ENG_ICON = { r: '◆', b: '◇', g: '✦' };

  // v2.48 각인 아이콘: 16×16 도트, 각인마다 고유 문양 (빛 색 3단계 + 쇠 · 검은 외곽선 자동)
  // v2.49 각인 아이콘: 16칸 도트 — 모든 선은 2칸 붓, 음영은 재질별 3단(밝음·중간·어둠)을 "왼쪽 위 빛" 규칙으로 자동으로 칠한다
  //   재질: M 본색 · D 짙은 본색 · L 옅은 본색 · S 쇠 · W 흰빛(평면) · K 홈(평면)
  const ENG_ICOL = {
    r: { M: ['#ffa08a', '#e8443a', '#9a1626'], D: ['#e0484a', '#a01828', '#560a18'], L: ['#fff0e8', '#ffb0a0', '#e87a68'] },
    b: { M: ['#b4dcff', '#4a98f0', '#1e4a9a'], D: ['#5a9ae8', '#22509e', '#0e2450'], L: ['#ffffff', '#d0e8ff', '#88b8f0'] },
    g: { M: ['#d0ffb0', '#62d044', '#2a7418'], D: ['#6ac048', '#2e7a1a', '#123c08'], L: ['#f6fff0', '#d8ffc4', '#86d468'] } };

  const ENG_STEEL = ['#ffffff', '#c4c8d2', '#6a6e7a'];

  const PI = Math.PI;

  const ENG_ART = {
    // 분노 · 근접
    r_m1: [['l', 1, 13, 6, 8, 'S'], ['r', 6, 1, 13, 8, 'M'], ['r', 8, 3, 11, 6, 'K'], ['r', 9, 4, 10, 5, 'L'], ['d', 14, 0, 'W'], ['d', 4, 2, 'W'], ['d', 3, 4, 'L']],
    r_m2: [['p', [[8, 2], [14, 8], [8, 14], [2, 8]], 'M'], ['p', [[8, 6], [10, 8], [8, 10], [6, 8]], 'K'], ['l', 1, 13, 10, 4, 'S'], ['p', [[15, 0], [15, 6], [9, 0]], 'S']],
    r_m3: [['o', 4, 11.5, 3.6, 'M'], ['o', 11.5, 4, 3.6, 'M'], ['o', 7.8, 7.8, 3.6, 'L']],
    r_m4: [['p', [[8, 0], [15, 6], [12, 13], [8, 16], [4, 13], [1, 6]], 'M'], ['p', [[8, 4], [11, 7], [10, 11], [8, 12], [6, 11], [5, 7]], 'D'], ['r', 7, 5, 8, 11, 'L']],
    r_m5: [['o', 7.5, 6.5, 6.5, 'M'], ['r', 6, 5, 9, 8, 'D'], ['r', 3, 11, 4, 13, 'M'], ['r', 10, 12, 11, 15, 'M'], ['d', 3, 14, 'D']],
    // 분노 · 원거리
    r_r1: [['o', 7.5, 7.5, 6, 'S'], ['r', 7, 0, 8, 3, 'S'], ['r', 7, 12, 8, 15, 'S'], ['r', 0, 7, 3, 8, 'S'], ['r', 12, 7, 15, 8, 'S'], ['r', 6, 6, 9, 9, 'M']],
    r_r2: [['c', 8.5, 8.5, 7, 'M'], ['c', 8.5, 8.5, 5, 'L'], ['c', 8.5, 8.5, 3, 'M'], ['r', 8, 8, 9, 9, 'W'], ['l', 0, 0, 6, 6, 'S'], ['r', 0, 3, 1, 4, 'D'], ['r', 3, 0, 4, 1, 'D']],
    r_r3: [['p', [[4, 4], [8, 8], [4, 12], [0, 8]], 'M'], ['l', 6, 6, 10, 2, 'L'], ['l', 6, 8, 10, 12, 'L'], ['p', [[13, 0], [16, 3], [13, 6], [10, 3]], 'M'], ['p', [[13, 10], [16, 13], [13, 16], [10, 13]], 'M']],
    r_r4: [['r', 0, 0, 15, 15, 'D'], ['c', 7.5, 7.5, 5.6, 'M'], ['c', 7.5, 7.5, 3.6, 'L'], ['r', 7, 7, 8, 8, 'K']],
    r_r5: [['l', 1, 13, 7, 7, 'S'], ['o', 10.5, 4.5, 4.6, 'M'], ['r', 10, 4, 11, 5, 'L']],
    // 평온 · 근접
    b_m1: [['a', 1.5, 14.5, 12.5, -PI / 2, -0.05, 'L'], ['a', 1.5, 14.5, 8, -PI / 2, -0.05, 'M'], ['d', 14, 1, 'W'], ['d', 9, 6, 'W']],
    b_m2: [['c', 7.5, 6.5, 5.5, 'L'], ['r', 2, 6, 13, 12, 'L'], ['r', 2, 13, 3, 14, 'L'], ['r', 7, 13, 8, 14, 'L'], ['r', 12, 13, 13, 14, 'L'], ['r', 5, 5, 5, 7, 'K'], ['r', 10, 5, 10, 7, 'K']],
    b_m3: [['a', 7.5, 7, 5, PI, 2 * PI, 'M'], ['l', 12, 7, 12, 11, 'M'], ['l', 2, 7, 2, 10, 'M'], ['p', [[0, 11], [6, 11], [3, 15]], 'L']],
    b_m4: [['w', 1, 2, 'L'], ['w', 1, 7, 'M'], ['w', 1, 12, 'D']],
    b_m5: [['l', 3, 11, 11, 3, 'L'], ['c', 3, 12, 3, 'M'], ['c', 12, 3, 3, 'M'], ['r', 7, 7, 8, 8, 'W']],
    // 평온 · 원거리
    b_r1: [['r', 1, 2, 7, 6, 'L'], ['p', [[8, 2], [11, 4], [8, 7]], 'L'], ['r', 1, 2, 1, 6, 'D'], ['r', 4, 9, 10, 13, 'M'], ['p', [[11, 9], [14, 11], [11, 14]], 'M'], ['r', 4, 9, 4, 13, 'D']],
    b_r2: [['l', 9, 7, 1, 7, 'L'], ['l', 9, 7, 2, 1, 'L'], ['l', 9, 7, 2, 13, 'L'], ['p', [[16, 8], [10, 3], [10, 13]], 'M']],
    b_r3: [['r', 0, 2, 15, 14, 'L'], ['r', 0, 6, 15, 6, 'D'], ['r', 0, 10, 15, 10, 'D'], ['r', 7, 2, 7, 5, 'D'], ['r', 3, 7, 3, 9, 'D'], ['r', 11, 7, 11, 9, 'D'], ['r', 7, 11, 7, 14, 'D'], ['d', 2, 3, 'W'], ['d', 9, 3, 'W'], ['d', 5, 8, 'W'], ['d', 13, 8, 'W']],
    b_r4: [['a', 7.5, 8, 5.5, -0.5, PI * 1.45, 'M'], ['p', [[10, 0], [16, 4], [10, 7]], 'M'], ['r', 7, 7, 8, 8, 'L']],
    b_r5: [['r', 1, 0, 3, 15, 'M'], ['r', 5, 0, 6, 15, 'L'], ['r', 1, 0, 6, 1, 'D'], ['c', 12, 8, 2.6, 'S'], ['d', 9, 5, 'W'], ['d', 8, 8, 'W'], ['d', 9, 11, 'W']],
    // 희망 · 근접
    h_m1: [['r', 4, 6, 11, 12, 'M'], ['r', 4, 3, 11, 5, 'L'], ['r', 6, 3, 6, 5, 'D'], ['r', 9, 3, 9, 5, 'D'], ['r', 2, 7, 4, 10, 'L'], ['r', 5, 12, 10, 15, 'D'], ['d', 1, 1, 'W'], ['d', 14, 1, 'W'], ['d', 8, 0, 'W']],
    h_m2: [['l', 1, 1, 10, 10, 'S'], ['l', 13, 1, 4, 10, 'S'], ['r', 1, 12, 3, 14, 'D'], ['r', 12, 12, 14, 14, 'D'], ['l', 2, 10, 4, 12, 'D'], ['l', 12, 10, 10, 12, 'D'], ['p', [[8, 2], [10, 6], [14, 7.5], [10, 9], [8, 13], [6, 9], [2, 7.5], [6, 6]], 'M'], ['r', 7, 7, 8, 8, 'W']],
    h_m3: [['p', [[8, 0], [14, 7], [14, 11], [11, 15], [5, 15], [2, 11], [2, 7]], 'M'], ['p', [[8, 5], [11, 10], [10, 14], [6, 14], [5, 10]], 'L'], ['p', [[8, 9], [10, 14], [6, 14]], 'W']],
    h_m4: [['r', 4, 1, 9, 11, 'M'], ['r', 4, 1, 9, 2, 'L'], ['r', 4, 9, 13, 12, 'M'], ['r', 0, 13, 15, 15, 'D']],
    h_m5: [['c', 7.5, 7.5, 4, 'M'], ['r', 7, 0, 8, 1, 'L'], ['r', 7, 14, 8, 15, 'L'], ['r', 0, 7, 1, 8, 'L'], ['r', 14, 7, 15, 8, 'L'], ['r', 2, 2, 3, 3, 'L'], ['r', 12, 2, 13, 3, 'L'], ['r', 2, 12, 3, 13, 'L'], ['r', 12, 12, 13, 13, 'L']],
    // 희망 · 원거리
    h_r1: [['c', 6, 8, 6, 'M'], ['c', 6, 8, 3.6, 'L'], ['r', 5, 6, 11, 9, 'S'], ['p', [[12, 6], [15, 7.5], [15, 8.5], [12, 10]], 'S'], ['r', 5, 6, 5, 9, 'D']],
    h_r2: [['p', [[5, 0], [10, 6], [10, 11], [7, 15], [3, 15], [0, 11], [0, 6]], 'M'], ['p', [[5, 6], [8, 10], [7, 14], [3, 14], [2, 10]], 'L'], ['r', 11, 2, 15, 4, 'L'], ['r', 11, 10, 15, 12, 'L']],
    h_r3: [['p', [[8, 15], [0, 7], [0, 4], [3, 1], [6, 1], [8, 3], [10, 1], [13, 1], [16, 4], [16, 7]], 'M'], ['r', 7, 5, 8, 11, 'L'], ['r', 4, 7, 11, 8, 'L'], ['r', 7, 7, 8, 8, 'W']],
    h_r4: [['p', [[0, 1], [11, 1], [11, 9], [5.5, 15], [0, 9]], 'M'], ['p', [[3, 4], [8, 4], [8, 8], [5.5, 11], [3, 8]], 'L'], ['l', 8, 10, 12, 6, 'S'], ['p', [[16, 0], [16, 6], [10, 0]], 'S']],
    h_r5: [['c', 7.5, 12, 5.5, 'M'], ['c', 7.5, 12, 3, 'L'], ['r', 0, 12, 15, 15, 'D'], ['r', 7, 0, 8, 3, 'L'], ['l', 1, 3, 2, 5, 'L'], ['l', 13, 3, 12, 5, 'L']],
  };

  const ENG_ICN = {};

  function engIcon(id, done) { // 각인 아이콘 이미지 (완성은 금테 모서리)
    const key = id + (done ? '+' : ''); if (ENG_ICN[key]) return ENG_ICN[key];
    const E = ENG[id], F = ENG_ICOL[E ? E.c : 'r'], N = 16, g = Array.from({ length: N }, () => Array(N).fill(null));
    const P = (x, y, m) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = m; };
    const B = (x, y, m) => { x = Math.round(x); y = Math.round(y); P(x, y, m); P(x + 1, y, m); P(x, y + 1, m); P(x + 1, y + 1, m); }; // 2칸 붓
    for (const op of ENG_ART[id] || [['c', 8, 8, 4, 'M']]) { const t = op[0];
      if (t === 'd') P(op[1], op[2], op[3]);
      else if (t === 'r') { for (let y = op[2]; y <= op[4]; y++) for (let x = op[1]; x <= op[3]; x++) P(x, y, op[5]); }
      else if (t === 'l') { const n = Math.max(Math.abs(op[3] - op[1]), Math.abs(op[4] - op[2])) || 1; for (let i = 0; i <= n; i++) B(op[1] + (op[3] - op[1]) * i / n, op[2] + (op[4] - op[2]) * i / n, op[5]); }
      else if (t === 'c') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x + 0.5 - op[1], y + 0.5 - op[2]) <= op[3]) P(x, y, op[4]); }
      else if (t === 'o') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - op[1], y + 0.5 - op[2]); if (d <= op[3] && d > op[3] - 2) P(x, y, op[4]); } }
      else if (t === 'a') { for (let i = 0; i <= 60; i++) { const a = op[4] + (op[5] - op[4]) * i / 60; B(op[1] + Math.cos(a) * op[3] - 0.5, op[2] + Math.sin(a) * op[3] - 0.5, op[6]); } }
      else if (t === 'w') { for (let x = op[1]; x <= 13; x++) B(x, op[2] + Math.round(Math.sin(x * 0.8) * 1.2), op[3]); }
      else if (t === 'p') { const pts = op[1]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) ins = !ins; } if (ins) P(x, y, op[2]); } }
    }
    const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N) ? g[y][x] : null;
    const S2 = N + 2, [cv2, g2] = mkCanvas(S2, S2), px = (x, y, c) => { g2.fillStyle = c; g2.fillRect(x + 1, y + 1, 1, 1); };
    for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) if (!at(x, y) && (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1))) px(x, y, '#0b0a0e'); // 1칸 검은 외곽선
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const m = g[y][x]; if (!m) continue;
      if (m === 'W') { px(x, y, '#ffffff'); continue; } if (m === 'K') { px(x, y, '#140f18'); continue; }
      const T = m === 'S' ? ENG_STEEL : F[m], same = (dx, dy) => !!at(x + dx, y + dy); // 빈칸과 맞닿은 가장자리만 음영 → 안쪽 무늬는 평면
      // 왼쪽 위 빛: 위·왼쪽이 비면 밝음, 아래·오른쪽이 비고 안쪽으로 두께가 있으면 어둠, 나머지는 중간
      const hi = (!same(0, -1) && same(0, 1)) || (!same(-1, 0) && same(1, 0) && !(!same(0, 1) && same(0, -1)));
      const lo = (!same(0, 1) && same(0, -1) && same(0, -2)) || (!same(1, 0) && same(-1, 0) && same(-2, 0) && !hi);
      px(x, y, hi ? T[0] : lo ? T[2] : T[1]);
    }
    if (done) { const G2 = ['#fff3b0', '#e8c060']; for (const [x, y, c] of [[0, 0, 0], [1, 0, 1], [0, 1, 1], [17, 0, 0], [16, 0, 1], [17, 1, 1], [0, 17, 0], [1, 17, 1], [0, 16, 1], [17, 17, 0], [16, 17, 1], [17, 16, 1]]) { g2.fillStyle = G2[c]; g2.fillRect(x, y, 1, 1); } } // 금테 모서리 (도트)
    return (ENG_ICN[key] = cv2.toDataURL());
  }

  // v2.49 각인 홈(32칸 도트): 계단식 팔각 홈 + 빛 색 테두리 + 아이콘 둘레 한 칸 광채(단색) — 완성은 금테 이중 + 반짝임 점
  const ENG_SEAL = {};

  function engSeal(id, done) {
    const key = id + (done ? '+' : ''); if (ENG_SEAL[key]) return ENG_SEAL[key];
    const E = ENG[id], F = ENG_ICOL[E ? E.c : 'r'], N = 32, [cv, g] = mkCanvas(N, N), px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    const cut = 7, inOct = (x, y, m) => x >= m && y >= m && x < N - m && y < N - m && x + y >= cut + m && (N - 1 - x) + y >= cut + m && x + (N - 1 - y) >= cut + m && (N - 1 - x) + (N - 1 - y) >= cut + m;
    const rimO = done ? '#e8c060' : F.M[1], rimI = done ? F.M[1] : F.M[2];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!inOct(x, y, 0)) continue;
      if (!inOct(x, y, 1)) px(x, y, '#050407'); // 검은 외곽
      else if (!inOct(x, y, 2)) px(x, y, rimO); // 바깥 테두리
      else if (!inOct(x, y, 3)) px(x, y, done ? rimI : '#050407');
      else if (!inOct(x, y, 4)) px(x, y, y < N / 2 ? '#000000' : '#3a3442'); // 깎인 홈: 위는 그늘, 아래는 반사
      else px(x, y, '#0e0c12');
    }
    if (done) for (const [x, y] of [[9, 6], [22, 6], [6, 22], [25, 22], [15, 5]]) px(x, y, '#fff3b0');
    // 아이콘 둘레 광채: 아이콘 외곽선 바깥으로 한 칸, 빛 색 짙은 단계(단색)
    const ic = new Image(); ic.src = engIcon(id, false); const tmp = mkCanvas(18, 18);
    const draw = () => { tmp[1].clearRect(0, 0, 18, 18); tmp[1].drawImage(ic, 0, 0); const d = tmp[1].getImageData(0, 0, 18, 18).data, on = (x, y) => x >= 0 && y >= 0 && x < 18 && y < 18 && d[(y * 18 + x) * 4 + 3] > 0;
      for (let y = -1; y <= 18; y++) for (let x = -1; x <= 18; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) px(x + 7, y + 7, done ? '#a07820' : F.D[1]);
      g.drawImage(tmp[0], 7, 7); };
    if (ic.complete && ic.naturalWidth) draw(); else ic.onload = () => { draw(); const u = cv.toDataURL(); ENG_SEAL[key] = u; document.querySelectorAll(`img[data-seal="${key}"]`).forEach(im => im.src = u); };
    return (ENG_SEAL[key] = cv.toDataURL());
  }

  const engImg = (id, done, px) => `<img class="engPx" src="${engIcon(id, done)}" style="width:${px || 18}px;height:${px || 18}px" alt="">`;

  const engT = () => (G.cls === 'mage' || G.cls === 'gunner') ? 'r' : 'm';

  const engHas = id => !!(ENG[id] && G && G.eng && G.eng[ENG[id].c].includes(id));
 // 옛 각인 id는 항상 false
  const engDone = id => !!(G && G.engC && G.engC.has(id));

  const engAny = c => !!(G && G.eng && G.eng[c].length);


  // v4.07 빛의 각인 결정: 빛의 방에서 각인을 사면 어깨 뒤에 작은 결정이 떠서 따라다님 (면 색 = 산 각인 색 · 많이 살수록 밝아짐 · 각인이 발동하면 그 색 고리가 번쩍)
  const ENGP = { r: -9, b: -9, g: -9 };

  const engPulse = c => { ENGP[c] = time; };

  function engPrism(P) {
    const B = G && G.engBuy; if (!B || P.dead) return; const L = { r: Math.min(3, B.r || 0), b: Math.min(3, B.b || 0), g: Math.min(3, B.g || 0) };
    const keys = ['r', 'g', 'b'].filter(k => L[k] > 0); if (!keys.length) return;
    const HC = { r: [255, 90, 74], g: [106, 216, 74], b: [90, 168, 255] }, rgb = (k, m) => { const c = HC[k]; return `rgb(${Math.min(255, c[0] * m | 0)},${Math.min(255, c[1] * m | 0)},${Math.min(255, c[2] * m | 0)})`; };
    const cx = snap2(P.x - (P.face || 1) * 16), cy = snap2(P.y - 46 + Math.round(Math.sin(time * 2.2)));
    const rows = ['..W..', '.LWD.', 'LLWDD', 'LBBBD', '.BBB.', '..B..'], tot = L.r + L.g + L.b;
    ctx.save();
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; let c = '#ffffff';
      if (ch === 'L') c = L.r > 0 ? rgb('r', 0.55 + 0.15 * L.r) : '#5a5468'; else if (ch === 'D') c = L.g > 0 ? rgb('g', 0.55 + 0.15 * L.g) : '#4a4458'; else if (ch === 'B') c = L.b > 0 ? rgb('b', 0.55 + 0.15 * L.b) : '#3e3a4a';
      ctx.globalAlpha = 0.95; ctx.fillStyle = c; ctx.fillRect(cx - 5 + x * 2, cy + y * 2, 2, 2); }));
    ctx.globalCompositeOperation = 'lighter';
    if (tot >= 3) { const sp = [[0, -3], [6, 4], [0, 13], [-6, 4]][Math.floor(time * 3) % 4]; ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 1 + sp[0], cy + sp[1], 2, 2); }
    if (keys.length === 3 && keys.every(k => L[k] >= 3)) { const a = time * 1.2; for (let j = 0; j < 4; j++) { const aa = a + j * Math.PI / 2; for (let d = 8; d < 16; d += 2) { ctx.globalAlpha = 0.5 * (1 - (d - 8) / 8); ctx.fillStyle = '#fff4d0'; ctx.fillRect(snap2(cx + Math.cos(aa) * d), snap2(cy + 5 + Math.sin(aa) * d * 0.8), 2, 2); } } }
    for (const k of keys) { const ph = (time - ENGP[k]) / 0.3; if (ph < 0 || ph >= 1) continue; ctx.globalAlpha = 0.8 * (1 - ph); ctx.fillStyle = rgb(k, 1.3); const R = 6 + ph * 7; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.fillRect(snap2(cx + Math.cos(a) * R), snap2(cy + 5 + Math.sin(a) * R), 2, 2); } }
    ctx.restore();
  }

  function engReset() { G.engBuy = { r: 0, b: 0, g: 0 }; G.palTot = { r: 0, b: 0, g: 0 }; /* v3.25 빛의 샘: 색마다 산 횟수 · 이번 원정에 모은 빛(쓴 것 포함) */ G.eng = { r: [], b: [], g: [] }; G.engC = new Set(); G.engQ = []; G.ais = []; G.engZ = []; G.engS = []; G.lant = []; G.emberUsed = false; if (G.player) { G.player.hope = 0; G.player.emberT = 0; } }

  function engQueue(c, tier) { if (!G.eng) engReset(); G.engQ.push({ c, tier }); }

  function engTryOpen() { if (!G.engQ || !G.engQ.length || mode !== 'play' || G.trans || G.cine || G.player.dead) return; openEng(G.engQ.shift()); }

  function engOptions(c, tier) {
    const mine = G.eng[c], pool = Object.keys(ENG).filter(k => ENG[k].c === c && ENG[k].t === engT() && !mine.includes(k));
    const pickN = (arr, n) => { const a = arr.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(randi(0, a.length - 1), 1)[0]); return o; };
    if (tier < 3) return pickN(pool, 3).map(k => ({ k, done: false }));
    const o = mine.filter(k => !G.engC.has(k)).slice(0, 2).map(k => ({ k, done: true }));
    for (const k of pickN(pool, 3 - o.length)) o.push({ k, done: false });
    return o;
  }

  function openEng(q) {
    const opts = engOptions(q.c, q.tier); if (!opts.length) return;
    const H = HUES[q.c]; mode = 'eng'; sfx('grogi', 1.4);
    $('engTitle').innerHTML = `<span style="color:${H.c}">${H.n}</span>${STR('player.light.openEng.h1', q.tier)}`;
    $('engSub').textContent = q.tier < 3 ? ENG_BASE[q.c] : STR('player.light.openEng.1');
    $('engChoices').innerHTML = opts.map((o, i) => { const E = ENG[o.k];
      return `<button class="choice engC${o.done ? ' done' : ''}" data-e="${o.k}" data-d="${o.done ? 1 : 0}" style="--ec:${H.c};--ecd:${ENG_ICOL[q.c].M[2]}"><span class="engRune"></span><span class="engSeal"><img src="${engSeal(o.k, o.done)}" data-seal="${o.k}${o.done ? '+' : ''}" alt=""></span>${o.done ? `<span class="engDone">${STR('player.light.openEng.h2')}</span>` : ''}<b>${E.n}</b><span class="engD">${o.done ? E.x : E.d}</span><span class="key">${i + 1}</span></button>`; }).join(''); // v2.49 각인 석판 (도트 규칙: 번짐·기울임 없음)
    $('engChoices').querySelectorAll('[data-e]').forEach(bt => bt.addEventListener('click', () => chooseEng(bt.dataset.e, bt.dataset.d === '1')));
    $('ovEng').classList.add('on');
  }

  function chooseEng(k, done) {
    const E = ENG[k]; if (done) G.engC.add(k); else G.eng[E.c].push(k);
    $('ovEng').classList.remove('on'); sfx('select'); mode = 'play'; for (const k in pressed) pressed[k] = false; // 고른 숫자키가 무기 교체로 이어지지 않게
    lootFeed(`${engImg(k, done, 18)} <b style="color:${HUES[E.c].c}">${E.n}${done ? STR('player.light.chooseEng.1') : ''}</b>`, HUES[E.c].c, 3000);
    const P = G.player; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 6, grow: 160, t: 0.4, max: 0.4, c: HUES[E.c].c });
    renderPal();
  }

  // ---------------------------------------------------------------- 낙인
  function addBrand(e, n) {
    if (!e || e.dead || !engAny('r') || isDummy(e) && false) return;
    e.brand = Math.min(3, (e.brand || 0) + n); e.brandT = time; engPulse('r');
    if (engHas('r_m1') && e.brand >= 3) { engFx('drive', { e, d: 0.25 }); brandBurst(e); }
  }

  function brandBurst(e, extra) {
    const n = e.brand || 0; if (!n || e.dead) return; engShatter(e); engPop('r', e.x, e.y - eTop(e) + 4, 1); /* v4.13 큰 터짐 */ e.brand = 0; e.focusUsed = false; engPulse('r');
    G.fx.push({ kind: 'ring', x: e.x, y: e.y - 12, r: 4, grow: 120, t: 0.25, max: 0.25, c: '#ff3a2a' }); burst(e.x, e.y - 14, '#ff5a3a', 10); sfx('hit', 0.7);
    if (engHas('r_m5')) G.engZ.push({ k: 'ring', x: e.x, y: e.y, r: 44, t: 3, max: 3 });
    damageEnemy(e, 0.3 * n + (extra || 0), { proc: true, /* v2.47 중간 피해 */ ang: -Math.PI / 2, kb: 60, grogi: 2, gauge: 1 });
  }

  function brandAt(x, y) { return G.engZ.some(z => z.k === 'ring' && Math.hypot(x - z.x, (y - z.y) / 0.6) < z.r); }

  function engAspd() { return G && G.engZ && engHas('r_m5') && brandAt(G.player.x, G.player.y) ? 1.3 : 1; }

  function engTeleRate(t) { return t.owner && t.owner.brand > 0 && engHas('r_m4') ? t.dur / (t.dur + 0.25) : 1; }

  // ---------------------------------------------------------------- 공용: 각인 탄 (원딜 따라 쏘기·파편·되감기 등)
  function engShot(x, y, ang, coef, c, o = {}) { if (!G.engS) G.engS = []; G.engS.push(Object.assign({ x, y, ang, sp: 380, t: 0.75, coef, c, hit: new Set(), pierce: 0 }, o)); }

  function engMainShot(x, y, ang, coef0) { // 원딜 기본 공격 한 발마다: 잔상 사수
    if (G.eng && engHas('b_r1')) for (const ai of G.ais) engShot(ai.x, ai.y - 9, ang, coef0 * (engDone('b_r1') ? 1 : 0.5), '#9fd2ff', { gs: 1 });
    if (!G.eng) return; const P = G.player;
    if (engDone('h_r1') && P.hope >= 3) for (const s2 of [-0.22, 0.22]) engShot(x, y, ang + s2, coef0 * 0.5, '#6ad84a', { pierce: 1 }); // 역광 사격 완성: 세 갈래
    if (engHas('h_r2') && P.emberT > time) for (const s2 of [-0.12, 0.12]) engShot(x, y, ang + s2, coef0 * 0.5, '#a8f080', { sp: 460 }); // 마지막 불씨: 초록빛 연사
  }

  function engRewind(endX, endY, coef0, hit) { // 되감기 탄: 탄이 끝난 자리에서 잔상(없으면 나) 쪽으로
    if (!G.eng || !engHas('b_r4') || (hit && !engDone('b_r4'))) return; const P = G.player, ai = G.ais[G.ais.length - 1], tx = ai ? ai.x : P.x, ty = ai ? ai.y - 9 : P.y - 9;
    engShot(endX, endY, Math.atan2(ty - endY, tx - endX), coef0 * (hit ? 0.4 : 0.6), '#cfe6ff', { t: 0.9, back: true });
  }

  function engShotMods() { // 다음 기본 공격 한 발의 변화
    const P = G.player, o = { mul: 1, big: false, pierce: false, dmgKeep: false };
    if (P.gAmmo > 0 && engHas('g_r2')) { P.gAmmo--; o.mul *= 1.6; o.big = true; if (engDone('g_r2')) o.pierce = true; }
    if (P.pierceT > time) o.pierce = true;
    if (engHas('h_r1') && P.hope > 0) { o.mul *= 1 + 0.12 * P.hope; o.big = o.big || P.hope >= 2; o.pierce = true; } // v2.47 역광 사격
    return o;
  }

  function engAim(x, y, ang) { // 조준 낙인 (거너): 낙인 찍힌 적 쪽으로 살짝 휨 · 위기의 조준: 가까운 적 쪽으로
    if (engHas('h_r3') && (engDone('h_r3') || hopeLow())) { let best = null, bd = 0.35; for (const e of G.enemies) { if (e.dead || isDummy(e)) continue; const a = Math.atan2(e.y - 8 - y, e.x - x), dd = Math.abs(angDiff(a, ang)); if (dd < bd && Math.hypot(e.x - x, e.y - y) < 420) { bd = dd; best = a; } } if (best != null) ang = best; }
    if (!engHas('r_r1')) return ang; const lim = engDone('r_r1') ? 0.3 : 0.15; let best = null, bd = lim;
    for (const e of G.enemies) { if (e.dead || !(e.brand > 0)) continue; const a = Math.atan2(e.y - 8 - y, e.x - x), dd = Math.abs(angDiff(a, ang)); if (dd < bd && Math.hypot(e.x - x, e.y - y) < 420) { bd = dd; best = a; } }
    return best == null ? ang : best;
  }

  // 낙인 도트 (11×11칸 → 22px): '1' 십자, '2' 고리, '3' 가시 — 중첩 수만큼 드러남
  const BRAND_ROWS = [
    '.....3.....',
    '.3...3...3.',
    '..3.222.3..',
    '...2...2...',
    '..2..1..2..',
    '33.2.1.2.33',
    '..2.111.2..',
    '...2.1.2...',
    '..3.222.3..',
    '.3...3...3.',
    '.....3.....',
  ];

  function brandMark(n, flash, ph) {
    const S = 11, on = (x, y) => { const ch = BRAND_ROWS[y] && BRAND_ROWS[y][x]; return ch && ch !== '.' && +ch <= n; };
    const [c, g] = mkCanvas(S * 2 + 4, S * 2 + 4);
    for (let y = -1; y <= S; y++) for (let x = -1; x <= S; x++) { if (on(x, y)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on(x + a, y + b))) { g.fillStyle = '#0b0a0e'; g.fillRect((x + 1) * 2, (y + 1) * 2, 2, 2); } }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (!on(x, y)) continue; const ch = BRAND_ROWS[y][x];
      g.fillStyle = flash ? (ch === '1' ? '#ffffff' : '#ffe0d0') : ch === '1' ? (x === 5 && y === 5 ? '#fff0c0' : '#ffb060') : ch === '2' ? ((x + y) % 2 ? '#ff3a2a' : '#ff6a3a') : ((x + y + ph) % 2 ? '#c02020' : '#ff3a2a');
      g.fillRect((x + 1) * 2, (y + 1) * 2, 2, 2); }
    return c;
  }

  function engFocus(e) { return engHas('r_r5') && e && e.brand >= 3 && !e.focusUsed; }

  // ---------------------------------------------------------------- 타격·처치·점멸·줍기 연결
  // ---------------------------------------------------------------- v2.47 희망: 역전
  const hopeLow = () => { const P = G.player; return P.hp <= G.stats.hp / 2; };

  function hopeAdd(n) { engPulse('g'); const P = G.player; P.hope = Math.min(3, (P.hope || 0) + n); P.hopeT = time + 6; }

  function engSteady() { const P = G.player; return engHas('h_m4') && (P.hope || 0) >= (engDone('h_m4') ? 2 : 3); }
 // 버티는 발: 밀려나지 않음
  function engOnHurt(src) { // 맞을 때 (방패가 깨진 경우 포함, 장판·독 제외)
    if (!G.eng || !engAny('g')) return; const P = G.player, R = G.dun && G.dun.cur;
    hopeAdd(1 + (engDone('h_r4') ? 1 : 0)); P.hurtAt = time;
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 4, grow: 70, t: 0.25, max: 0.25, c: '#6ad84a' });
    if (engHas('h_r4')) { let T = src && !src.dead && src.x != null && G.enemies.includes(src) ? src : null; if (!T) T = G.enemies.filter(e => !e.dead && !isDummy(e)).sort((a, b) => dist(a, P) - dist(b, P))[0];
      if (T) { const n = engDone('h_r4') ? 5 : 3, a0 = Math.atan2(T.y - 8 - (P.y - 9), T.x - P.x); for (let i = 0; i < n; i++) engShot(P.x, P.y - 9, a0 + (i - (n - 1) / 2) * 0.14, G.cls === 'gunner' ? 0.9 : 0.45, '#6ad84a'); } }
    if ((engHas('h_m3') || engHas('h_r2')) && P.hp > 0 && P.hp <= 2) { const per = engDone('h_m3') || engDone('h_r2'), ok = per ? !(R && R.emberUsed) : !G.emberUsed;
      if (ok) { if (per && R) R.emberUsed = true; else G.emberUsed = true; P.emberT = time + 5; banner2(P, STR('player.light.engOnHurt.1')); sfx('grogi', 1.6); flashT = 0.08; flashColor = '#e0ffc8'; } }
    if (engHas('h_r5') && P.hope >= 3 && R && (R.dawnN || 0) < (engDone('h_r5') ? 2 : 1)) { R.dawnN = (R.dawnN || 0) + 1; P.hope = 0;
      for (const pr of G.eproj) burst(pr.x, pr.y - 10, '#6ad84a', 3); G.eproj.length = 0; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 8, grow: 520, t: 0.5, max: 0.5, c: '#e0ffc8' }); flashT = 0.12; flashColor = '#eaffd8'; sfx('heal', 1.2); banner2(P, STR('player.light.engOnHurt.2')); }
  }

  function engOnHit(e, o, crit, coef) {
    if (!G.eng) return; const P = G.player, ranged = engT() === 'r';
    if (!ranged && P.state === 'attack') { // v2.47 낙인은 확률 (공격이 맞을 때 30% · 불도장 완성 50% · 피의 고리 완성 안에서는 반드시)
      if (engAny('r') && Math.random() < (engDone('r_m5') && brandAt(P.x, P.y) ? 1 : engDone('r_m1') ? 0.5 : 0.3)) addBrand(e, 1);
      if (P.combo === 2) {
        if (engHas('g_m4')) { e.richT = time + 3; if (engDone('g_m4') && isElite(e) && (e.richN || 0) < 5 && !(e.richCd > time)) { e.richN = (e.richN || 0) + 1; e.richCd = time + 0.6; engDropShard(e); } } }
    }
    if (ranged && o.basic) {
      if (engAny('r') && Math.random() < (engDone('r_m1') ? 0.35 : 0.2)) addBrand(e, 1); // v2.47 원딜은 탄이 맞을 때 20%
      if (engHas('g_r4')) { if (P.lastT !== e) { P.lastT = e; P.lastN = 0; } P.lastN++;
        if (P.lastN === 5 && !e.richDone) { e.richDone = true; engDropShard(e); } else if (engDone('g_r4') && (isElite(e) || e.type === 'boss') && P.lastN % 10 === 0) engDropShard(e); }
    }
    if (!ranged && P.state === 'attack' && !e.dead) {
      if (engHas('h_m1') && P.hope > 0 && e.type !== 'boss') { const a = angTo(P, e), k = 50 * P.hope; e.vx += Math.cos(a) * k; e.vy += Math.sin(a) * k; }
      if (engDone('h_m1') && P.hope >= 3 && P.combo === 2 && P.hopeWave !== P.t0Swing) { P.hopeWave = P.t0Swing; G.fx.push({ kind: 'ring', x: e.x, y: e.y - 8, r: 6, grow: 180, t: 0.3, max: 0.3, c: '#6ad84a' }); addShake(3);
        for (const q of nearFoes(e.x, e.y, 70)) damageEnemy(q, 0.6, { proc: true, ang: angTo(e, q), kb: 140, gauge: 1 }); }
      if (P.hsUntil > time && P.hsN > 0 && !(e.hsAt === P.hsUntil)) { e.hsAt = P.hsUntil; damageEnemy(e, 0.3 * P.hsN, { proc: true, ang: angTo(P, e), kb: 90, gauge: 1 }); burst(e.x, e.y - 14, '#6ad84a', 8); }
    }
    if (engHas('r_m3') && e.brand > 0 && !e.dead) for (const q of G.enemies) if (q !== e && !q.dead && q.brand > 0 && dist(q, e) < 220) { damageEnemy(q, coef * (engDone('r_m3') ? 0.5 : 0.25), { proc: true, ang: angTo(e, q), gauge: 0.3 }); engFx('pulse', { a: e, b: q, d: 0.4 }); }
    if (engDone('r_m4') && e.brand >= 3 && e.type !== 'boss' && !isElite(e) && G.tele.some(t => t.owner === e && t.t < t.dur)) { engFx('snap', { e, d: 0.4 }); cancelTele(e); e.state = 'chase'; e.cd = Math.max(e.cd || 0, 0.9); }
  }

  function engDmgMul(e) {
    let m = 1;
    if (engDone('b_m2') && e.lureT > time) m *= 1.2;
    if (engHas('g_r5') && G.engZ.some(z => z.k === 'gold' && Math.hypot(e.x - z.x, (e.y - z.y) / 0.6) < z.r)) m *= 1.3;
    return m;
  }

  function engDropShard(e) { const R = G.dun && G.dun.cur, l0 = G.loot.length; spawnLoot('hue', e.x, e.y); if (G.loot[l0]) G.loot[l0].hue = R && R.hue ? (Math.random() < 0.7 ? R.hue : pick(['r', 'b', 'g'])) : pick(['r', 'b', 'g']); }

  function engOnKill(e) {
    if (!G.eng || !(e.brand > 0) || !engHas('r_r3')) return;
    const n = engDone('r_r3') ? e.brand : 1, T = G.enemies.filter(q => !q.dead && q !== e && dist(q, e) < 220).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 2);
    for (const q of T) { q.brand = Math.min(3, (q.brand || 0) + n); q.brandT = time; engFx('fly', { x0: e.x, y0: e.y - eTop(e), x1: q.x, y1: q.y - eTop(q), d: 0.4 }); }
  }

  function engOnBlinkStart(fx, fy, ang) {
    if (!G.eng) return; const P = G.player;
    if (engAny('b')) { engPulse('b'); G.ais.push({ x: fx, y: fy, t: 2, max: 2, face: P.face, hitE: new Set() }); if (G.ais.length > 2) engAiEnd(G.ais.shift()); P.retUntil = time + 0.6; }
    if (engHas('b_r2')) { const n = engDone('b_r2') ? 5 : 3, base = ang + Math.PI; engFx('bflash', { x: fx, y: fy - 9, d: 0.15 }); for (let i = 0; i < n; i++) engShot(fx, fy - 9, base + (i - (n - 1) / 2) * 0.22, G.cls === 'gunner' ? 1.0 : 0.5, '#9fd2ff', { bk: 1 }); }
  }

  function engOnBlinkEnd(fx, fy) {
    if (!engHas('r_m2')) return; const P = G.player, L = Math.hypot(P.x - fx, P.y - fy) || 1, ux = (P.x - fx) / L, uy = (P.y - fy) / L; if (G.enemies.some(e => !e.dead && e.brand > 0)) engFx('slash', { x0: fx, y0: fy, x1: P.x, y1: P.y, d: 0.3 });
    for (const e of G.enemies) { if (e.dead || isDummy(e) && false) continue; const dx = e.x - fx, dy = e.y - fy, al = dx * ux + dy * uy, pp = Math.abs(dx * uy - dy * ux); if (al < -6 || al > L + 6 || pp > e.r + 12) continue;
      if (e.brand > 0) { engFx('rip', { x: e.x, y: e.y, ux, uy, n: e.brand, d: 0.4 }); brandBurst(e); } if (engDone('r_m2')) { e.brand = Math.min(3, (e.brand || 0) + 1); e.brandT = time; } }
  }

  function engTryReturn() { // 되돌아가기: 점멸 직후 한 번 더
    const P = G.player; if (!engHas('b_m3') || !(P.retUntil > time) || !G.ais.length) return false;
    const ai = G.ais.pop(), fx = P.x, fy = P.y; P.retUntil = 0;
    engFx('ret', { x0: fx, y0: fy, x1: ai.x, y1: ai.y, d: 0.3, dmg: engDone('b_m3') }); blinkBurst(fx, fy - 10); P.x = ai.x; P.y = ai.y; blinkBurst(P.x, P.y - 10); sfx('dodge', 1.3); P.iframe = Math.max(P.iframe || 0, 0.15);
    if (engDone('b_m3')) { const L = Math.hypot(P.x - fx, P.y - fy) || 1, ux = (P.x - fx) / L, uy = (P.y - fy) / L; for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - fx, dy = e.y - fy, al = dx * ux + dy * uy, pp = Math.abs(dx * uy - dy * ux); if (al > -6 && al < L + 6 && pp < e.r + 12) damageEnemy(e, 0.8, { proc: true, ang: Math.atan2(uy, ux), kb: 80, gauge: 1 }); } }
    return true;
  }

  function engOnSwing(ang) { // 근딜이 공격을 시작할 때
    if (!G.eng) return; const P = G.player; P.t0Swing = time;
    if (engHas('h_m2') && P.hope > 0 && time - (P.hurtAt || -9) < 1) { P.hsN = P.hope; P.hope = 0; P.hsUntil = time + 0.45; sfx('grogi', 1.9); // v2.47 반격의 빛
      if (engDone('h_m2')) { G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 8, grow: 160, t: 0.3, max: 0.3, c: '#6ad84a' }); for (const e of nearFoes(P.x, P.y, 64)) { e.hsAt = P.hsUntil; damageEnemy(e, 0.3 * P.hsN, { proc: true, ang: angTo(P, e), kb: 120, gauge: 1 }); } } }
    if (engHas('h_m3') && P.emberT > time) { const ux = Math.cos(ang), uy = Math.sin(ang); // 마지막 불씨: 빛 칼날
      G.fx.push({ kind: 'tracer', x0: P.x + ux * 20, y0: P.y - 9 + uy * 20, x1: P.x + ux * 110, y1: P.y - 9 + uy * 110, w: 5, t: 0.16, max: 0.16, c: '140,230,110' });
      for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - 8 - (P.y - 9), al = dx * ux + dy * uy, pp = Math.abs(dx * uy - dy * ux); if (al > 16 && al < 114 && pp < e.r + 14) damageEnemy(e, 0.6, { proc: true, ang, kb: 70, gauge: 0.5 }); } }
    if (engHas('b_m1')) for (const ai of G.ais) { const c = engDone('b_m1') ? 1 : 0.5; engFx('eslash', { x: ai.x, y: ai.y, ang, d: 0.3 });
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - ai.x, e.y - ai.y) < 52 + e.r && Math.abs(angDiff(Math.atan2(e.y - ai.y, e.x - ai.x), ang)) < 1.3) { damageEnemy(e, 0.9 * c, { proc: true, ang, kb: 60, gauge: 0.5 }); engPop('b', e.x, e.y - 14, 0.5, { delay: 0.06 }); } }
    if (engHas('g_m2') && P.lArm > 0) { P.lArm--; const ux = Math.cos(ang), uy = Math.sin(ang);
      G.fx.push({ kind: 'tracer', x0: P.x + ux * 20, y0: P.y - 9 + uy * 20, x1: P.x + ux * 104, y1: P.y - 9 + uy * 104, w: 4, t: 0.16, max: 0.16, c: '140,230,110' });
      for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - 8 - (P.y - 9), al = dx * ux + dy * uy, pp = Math.abs(dx * uy - dy * ux); if (al > 16 && al < 108 && pp < e.r + 14) damageEnemy(e, 0.7, { proc: true, ang, kb: 70, gauge: 0.5 }); } }
    if (engHas('g_m1')) { const R = G.dun && G.dun.cur; // 바닥 조각을 쳐서 날림
      for (const l of G.loot) { if (l.type !== 'hue' || l.life <= 0 || l.z > 2) continue; const d = Math.hypot(l.x - P.x, l.y - P.y); if (d > 64 || Math.abs(angDiff(Math.atan2(l.y - P.y, l.x - P.x), ang)) > 1.4) continue;
        l.life = -1; let T = null, bd = 280; for (const e of G.enemies) if (!e.dead && !isDummy(e)) { const dd = dist(e, l); if (dd < bd) { bd = dd; T = e; } }
        const a = T ? Math.atan2(T.y - 8 - l.y, T.x - l.x) : ang; engShot(l.x, l.y - 6, a, 0.8, HUES[l.hue || 'r'].c, { sp: 460, t: 0.7, pierce: engDone('g_m1') ? 2 : 0, shard: l.hue || 'r' }); sfx('blip', 1.6); } }
  }

  function engOnPickup(l) {
    if (!G.eng) return; const P = G.player;
    if (engHas('g_m2')) P.lArm = Math.min(engDone('g_m2') ? 5 : 3, (P.lArm || 0) + 1);
    if (engHas('g_r2')) P.gAmmo = Math.min(3, (P.gAmmo || 0) + 1);
    if (engHas('g_m3') || engHas('g_r3')) { P.pkT = (P.pkT || []).filter(t => time - t < 3); P.pkT.push(time);
      if (P.pkT.length >= 3) { P.pkT = []; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 6, grow: 200, t: 0.35, max: 0.35, c: '#6ad84a' }); flashT = 0.06; flashColor = '#e0ffc8'; sfx('grogi', 1.8);
        if (engHas('g_m3')) { P.inv = Math.max(P.inv || 0, 0.5); for (const e of nearFoes(P.x, P.y, 90)) { const a = angTo(P, e); e.vx += Math.cos(a) * 260; e.vy += Math.sin(a) * 260; if (engDone('g_m3')) damageEnemy(e, 1.0, { proc: true, ang: a, kb: 0, gauge: 1 }); } }
        if (engHas('g_r3')) { P.pierceT = time + (engDone('g_r3') ? 4 : 2); } } }
  }

  const engNoMagnet = () => !!(G.eng && (engHas('g_m1') || engHas('g_r1')) && !(G.rs && G.rs.state === 'done'));

  function engRichMul(e) { return engHas('g_m4') && e.richT > time ? 2 : 1; }

  function engRefract(x0, y0, x1, y1, ang, coef0) { // 굴절: 탄이 지나간 길 위의 바닥 조각
    if (!engHas('g_r1')) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    for (const l of G.loot) { if (l.type !== 'hue' || l.refr || l.life <= 0) continue; const dx = l.x - x0, dy = l.y - 6 - y0, al = dx * ux + dy * uy, pp = Math.abs(dx * uy - dy * ux); if (al < 0 || al > L || pp > 12) continue;
      l.refr = true; const n = engDone('g_r1') ? 5 : 3; for (let i = 0; i < n; i++) engShot(l.x, l.y - 6, ang + (i - (n - 1) / 2) * 0.35, coef0 * 0.5, HUES[l.hue || 'r'].c, { t: 0.55 });
      G.fx.push({ kind: 'ring', x: l.x, y: l.y - 6, r: 3, grow: 60, t: 0.18, max: 0.18, c: HUES[l.hue || 'r'].c }); sfx('blip', 1.8); }
  }

  // 미끼 잔상: 일반 몬스터가 잔상을 노리게 (그 적이 움직이는 동안만 잔상 자리를 플레이어로 봄 · 그동안 플레이어는 맞지 않음)
  function engDecoyUpd(e, dt) {
    const ai = engHas('b_m2') && G.ais.length ? G.ais[G.ais.length - 1] : null;
    if (!ai || e.type === 'boss' || isElite(e) || isSemi(e) || INV_MAP[e.type] || Math.hypot(e.x - ai.x, e.y - ai.y) > 150) { updateEnemy(e, dt); return; }
    const P = G.player, px = P.x, py = P.y; e.lureT = time + 0.5; P.x = ai.x; P.y = ai.y; G.decoyUpd = true;
    try { updateEnemy(e, dt); } finally { G.decoyUpd = false; P.x = px; P.y = py; }
  }

  function engAiEnd(ai) {
    if (!engHas('b_m4')) return;
    engFx('tide', { x: ai.x, y: ai.y, d: 0.45 }); sfx('dodge', 0.7);
    for (const e of nearFoes(ai.x, ai.y, 72)) { const a = Math.atan2(e.y - ai.y, e.x - ai.x); if (e.type !== 'boss') { e.vx += Math.cos(a) * 240; e.vy += Math.sin(a) * 240; } damageEnemy(e, 0.25, { proc: true, ang: a, kb: 0, gauge: 0.3 }); }
    if (engDone('b_m4')) G.eproj = G.eproj.filter(pr => Math.hypot(pr.x - ai.x, pr.y - ai.y) > 72);
  }

  const segD = (px, py, x0, y0, x1, y1) => { const vx = x1 - x0, vy = y1 - y0, L2 = vx * vx + vy * vy || 1, k = clamp(((px - x0) * vx + (py - y0) * vy) / L2, 0, 1); return Math.hypot(px - x0 - vx * k, py - y0 - vy * k); };

  function engEproj(pr) { // 적 투사체 한 발마다: 물결 장막 · 붉은 표적판. true면 지움
    const P = G.player;
    if (engHas('b_r5') && G.ais.length) { const ai = G.ais[G.ais.length - 1]; if (segD(pr.x, pr.y, P.x, P.y - 6, ai.x, ai.y - 6) < 8) { burst(pr.x, pr.y - 10, '#9fd2ff', 5); engFx('block', { x: pr.x, y: pr.y - 6, d: 0.3 });
      if (engDone('b_r5') && (G.engBlk = (G.engBlk || 0) + 1) % 3 === 0) { const T = G.enemies.filter(e => !e.dead && !isDummy(e)).sort((a, b) => dist(a, P) - dist(b, P))[0]; if (T) engShot(P.x, P.y - 9, Math.atan2(T.y - 8 - P.y + 9, T.x - P.x), G.cls === 'gunner' ? 1.2 : 0.6, '#9fd2ff'); }
      return true; } }
    if (engHas('r_r4')) { const need = engDone('r_r4') ? 2 : 3; pr.age = (pr.age || 0) + 1; if (pr.age > 6) for (const e of G.enemies) if (!e.dead && e.brand >= need && Math.hypot(pr.x - e.x, pr.y - (e.y - 8)) < (pr.r || 3) + e.r) { damageEnemy(e, 0.9, { proc: true, ang: pr.ang, kb: 60, gauge: 0.5 }); burst(pr.x, pr.y - 10, '#ff5a3a', 6); engFx('spark', { x: e.x, y: e.y - eTop(e), d: 0.3 }); return true; } }
    return false;
  }

  function engTeleFired(t) { // 적의 공격 예고가 터질 때: 붉은 표적판
    if (!engHas('r_r4') || !t.owner || t.owner === G.player || t.shape === 'spawn') return; const need = engDone('r_r4') ? 2 : 3;
    for (const e of G.enemies) if (!e.dead && e !== t.owner && e.brand >= need && inShape(t, e.x, e.y, e.r)) { damageEnemy(e, 1.0, { proc: true, ang: -Math.PI / 2, kb: 60, gauge: 0.5 }); engFx('spark', { x: e.x, y: e.y - eTop(e), d: 0.3 }); }
  }

  // ---------------------------------------------------------------- 매 프레임
  function engTick(dt) {
    if (!G.eng) return; const P = G.player;
    for (const e of G.enemies) if (e.brand > 0 && (e.dead || time - e.brandT > 5)) e.brand = 0;
    if (P.hope > 0 && P.hopeT < time) P.hope = 0; // v2.47 희망은 6초 유지
    if (engHas('h_m5') && (engDone('h_m5') || hopeLow()) && !P.dead) { G.sunT = (G.sunT || 0) - dt; if (G.sunT <= 0) { G.sunT = 0.5; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 6, grow: 110, t: 0.3, max: 0.3, c: '#6ad84a' }); for (const e of nearFoes(P.x, P.y, 60)) damageEnemy(e, 0.2, { proc: true, ang: angTo(P, e), kb: 30, gauge: 0.3 }); } }
    if (engHas('r_r5')) { let best = null, bd = 0.14; for (const e of G.enemies) { if (e.dead || !(e.brand >= 3)) continue; const dd = Math.abs(angDiff(Math.atan2(e.y - 8 - (P.y - 9), e.x - P.x), P.ang)); if (dd < bd && dist(e, P) < 420) { bd = dd; best = e; } } G.engFoc = best; }
    for (const ai of G.ais) ai.t -= dt; for (const ai of G.ais) if (ai.t <= 0) engAiEnd(ai); G.ais = G.ais.filter(ai => ai.t > 0);
    for (const z of G.engZ) z.t -= dt; G.engZ = G.engZ.filter(z => z.t > 0);
    if (engHas('g_r5')) for (const l of G.loot) if (l.type === 'hue' && !l.zone && l.life > 0) { l.zone = true; G.engZ.push({ k: 'gold', x: l.x, y: l.y, r: 36, t: engDone('g_r5') ? 3 : 1.5, max: engDone('g_r5') ? 3 : 1.5 }); }
    if (engHas('b_r3')) for (const ai of G.ais) for (const e of G.enemies) { if (e.dead || e.type === 'boss') continue; const dx = e.x - ai.x, dy = e.y - ai.y, d = Math.hypot(dx, dy), m = e.r + 12; if (d < m && d > 0.01) { e.x = ai.x + dx / d * m; e.y = ai.y + dy / d * m; if (engDone('b_r3') && !ai.hitE.has(e)) { ai.hitE.add(e); applySt(e, 'stun', 0.5); engFx('frz', { e, d: 0.5 }); } } }
    if (engHas('b_m5')) { G.lineT = (G.lineT || 0) - dt; if (G.lineT <= 0) { G.lineT = 0.4; const segs = []; if (G.ais.length >= 2) segs.push([G.ais[0], G.ais[1]]); if (engDone('b_m5') && G.ais.length) segs.push([P, G.ais[G.ais.length - 1]]);
      for (const [a, b] of segs) for (const e of G.enemies) if (!e.dead && segD(e.x, e.y, a.x, a.y, b.x, b.y) < e.r + 8) { damageEnemy(e, 0.3, { proc: true, ang: angTo(a, e), kb: 20, gauge: 0.3 }); G.lineFl = time + 0.08; engPop('b', e.x, e.y - 12, 0.4); } } }
    // 등불
    const nL = engHas('g_m5') ? (engDone('g_m5') ? 2 : 1) : 0; while (G.lant.length < nL) G.lant.push({ x: P.x, y: P.y - 20, tgt: null, hitC: new Map() }); if (G.lant.length > nL) G.lant.length = nL;
    G.lant.forEach((L, i) => { if (L.tgt && (L.tgt.life <= 0 || !G.loot.includes(L.tgt))) L.tgt = null;
      if (!L.tgt) { let bd = 240; for (const l of G.loot) if (l.type === 'hue' && l.life > 0 && !G.lant.some(o => o !== L && o.tgt === l)) { const d = Math.hypot(l.x - P.x, l.y - P.y); if (d < bd) { bd = d; L.tgt = l; } } }
      const tx = L.tgt ? L.tgt.x : P.x + (i ? 18 : -18), ty = L.tgt ? L.tgt.y - 6 : P.y - 26, d = Math.hypot(tx - L.x, ty - L.y), sp = L.tgt ? 230 : 140;
      if (d > 1) { const k = Math.min(1, sp * dt / d); L.x += (tx - L.x) * k; L.y += (ty - L.y) * k; }
      if (L.tgt && d < 8) { collectLoot(L.tgt); L.tgt.life = -1; L.tgt = null; }
      for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - L.x, e.y - 8 - L.y) < e.r + 6 && !((L.hitC.get(e) || 0) > time)) { L.hitC.set(e, time + 0.5); damageEnemy(e, 0.18, { proc: true, ang: 0, kb: 10, gauge: 0.2 }); } });
    // 각인 탄
    for (const s of G.engS) { const ox = s.x, oy = s.y; s.x += Math.cos(s.ang) * s.sp * dt; s.y += Math.sin(s.ang) * s.sp * dt; s.t -= dt;
      for (const e of G.enemies) { if (e.dead || s.hit.has(e) || Math.hypot(e.x - s.x, e.y - 8 - s.y) > e.r + 5 + RANGED_HB) continue; s.hit.add(e); damageEnemy(e, s.coef, { proc: true, ang: s.ang, kb: 40, gauge: 0.5 }); burst(s.x, s.y, s.c, 5); if (s.c === '#9fd2ff' || s.c === '#cfe6ff') engPop('b', s.x, s.y, 0.5); /* v4.13 */ if (s.pierce > 0) s.pierce--; else { s.t = 0; break; } }
      if (s.t > 0 && (s.x < A.x0 || s.x > A.x1 || s.y < A.y0 - 20 || s.y > A.y1 || segSolid(ox, oy + 8, s.x, s.y + 8))) s.t = 0;
      if (s.back && Math.hypot(P.x - s.x, P.y - 9 - s.y) < 10) s.t = 0;
      if (s.t <= 0 && s.shard) { hueGain(s.shard, 1); G.fx.push({ kind: 'streak', x0: s.x, y0: s.y, x1: P.x, y1: P.y - 10, t: 0.15, max: 0.15 }); sfx('coin', 1.8); } }
    G.engS = G.engS.filter(s => s.t > 0);
  }


  // ---------------------------------------------------------------- v4.08 각인 발동 연출 (시안 「빛의각인_발동효과_시안03」): 분노 = 붉은 가시 · 평온 = 가로 조각 잔상 · 희망 = 호롱불
  const ENGFX = [], LAMP = [];
 let aiPrev = [], hopePrev = 0, lampT = 0;

  const ENGSPK = [[-0.9, -1], [0.7, -1.2], [-0.1, -1.5]], BAYE = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayE = (x, y) => BAYE[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16;

  const pxE = (x, y, c, a) => { ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.fillStyle = c; ctx.fillRect(snap2(x), snap2(y), 2, 2); };

  const lineE = (x0, y0, x1, y1, c, a, c2) => { const L = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k <= L; k += 2) { const u = k / L; pxE(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, (c2 && u > 0.7) ? c2 : c, a); } };

  const eTop = e => (e.tall || (e.type === 'boss' ? 62 : isElite(e) ? 52 : 36)) * 0.5;

  function engStab(e) { ENGFX.push({ k: 'stab', e, i: Math.max(0, (e.brand || 1) - 1), t0: time, d: 0.18 }); }

  function engShatter(e) { const top = eTop(e); for (let i = 0; i < (e.brand || 0); i++) { const s = ENGSPK[i]; ENGFX.push({ k: 'shard', x: e.x + s[0] * 6, y: e.y - top + s[1] * 2, vx: s[0] * 160, vy: s[1] * 120 - 40, t0: time, d: 0.45 }); } ENGFX.push({ k: 'crack', x: e.x, y: e.y - top, t0: time, d: 0.35 }); }

  const thornE = (bx, by, ux, uy, L, hot, a) => { const h = Math.hypot(ux, uy) || 1; ux /= h; uy /= h; const nx = -uy * 2, ny = ux * 2; for (let k = 0; k <= L; k += 2) { const u = k / L, x = bx + ux * k, y = by + uy * k; if (u < 0.88) pxE(x + nx, y + ny, '#2a0604', a); if (u < 0.22) pxE(x - nx, y - ny, '#2a0604', a); pxE(x, y, u > 0.8 ? (hot ? '#ffffff' : '#ffe0c8') : u > 0.5 ? (hot ? '#ffd0a0' : '#ff5a3a') : (hot ? '#ff8a5a' : '#c8281c'), a); } pxE(bx + ux * (L + 2), by + uy * (L + 2), '#ffffff', a); };
 // v4.09 가시: 몸통 1칸 + 한쪽 그림자 · 끝 흰색
  function engSpikes(e) {
    const top = eTop(e), hot = e.brand >= 3 && Math.sin(time * 14) > 0;
    ctx.save();
    { const tp = (e.tall || (e.type === 'boss' ? 62 : isElite(e) ? 52 : 36)) + 10, fl = time - e.brandT < 0.15, ph = e.brand >= 3 ? Math.floor(time * 6 + e.x) % 2 : 0, c = art(`brandMk${e.brand}${fl ? 'f' : ph}`, () => brandMark(e.brand, fl, ph)); ctx.globalAlpha = 1; ctx.drawImage(c, (Math.round(e.x - c.width / 2)) & ~1, (Math.round(e.y - tp * 0.5 - c.height / 2)) & ~1); } // v4.10 몸에 꽂히는 가시 → 낙인 문양 (사용자: 전투에서 어색)
    // 역린: 공격 예고 중인 낙인 적 — 발밑 양옆에 가시가 비스듬히 박혀 발이 묶임
    if (engHas('r_m4') && G.tele.some(t => t.owner === e && t.t < t.dur)) { const ph = (time * 3) % 1; for (const sd of [-1, 1]) { const fx = e.x + sd * 9, fy = e.y + 3; thornE(fx - sd * 6, fy - 12, sd * 6, 12, 12, ph < 0.15, 1); } }
    // 붉은 표적판: 다른 적의 공격에도 맞는 적 — 둘레 네 귀퉁이에서 안쪽을 향한 가시
    if (engHas('r_r4') && e.brand >= (engDone('r_r4') ? 2 : 3)) { const cy = e.y - top + 2, rr = 20 + Math.sin(time * 6) * 1.5; for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) thornE(e.x + dx * rr, cy + dy * rr * 0.8, -dx, -dy * 0.8, 8, false, 0.95); }
    ctx.restore();
    if (e.brand >= 3 && Math.random() < 0.15) G.parts.push({ x: e.x + rand(-8, 8), y: e.y - top - rand(0, 10), vx: rand(-8, 8), vy: -rand(20, 40), t: 0.35, c: pick(['#ff3a2a', '#ffd0a0']), g: 0, glow: true });
  }

  // v4.12 평온의 빛 선 효과 (시안 「평온각인_선효과_시안02」): 모양을 본뜨지 않고 빛만으로 — 가는 흰 심 · 거리 따라 옅어지는 망점 번짐(일렁임) · 피어오르는 빛 알갱이 · 바닥 조명
  const BL1 = '#e8f6ff', BL2 = '#a8d8ff', BL3 = '#5aa8ff', BL4 = '#2a5a9a', BL5 = '#16304e';

  const hbar = (x, y, w, c, a) => { for (let i = 0; i < w; i += 2) pxE(x + i, y, c, a); };

  const BMOTE = [], BLL = [];
 let bMoteT = 0;

  const engLight = (x, y, r, c, a) => BLL.push({ x, y, r, a, c, ca: a * 0.35 }), bLight = (x, y, r, a) => engLight(x, y, r, '110,175,255', a);

  const bMote = (x, y, vx, vy, t) => { const m = { x, y, vx, vy, t, m: t }; if (BMOTE.length < 160) BMOTE.push(m); return m; };

  const bPh = () => Math.floor(time * 10) * 2;
 // 망점 위치를 조금씩 옮겨 일렁이게
  function bGlow(x, y, R, k) { const p = bPh(); for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const d = Math.hypot(xx, yy * 1.2) / R; if (d > 1) continue; if (bayE(Math.round(x + xx + p), Math.round(y + yy)) > Math.pow(1 - d, 1.6) * k) continue; pxE(x + xx, y + yy, d < 0.25 ? BL1 : d < 0.5 ? BL2 : d < 0.75 ? BL3 : BL4, 1); } }

  function bFlow(x0, y0, x1, y1, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, p = bPh(), k = (o.k || 1) * (o.fl ? 1.5 : 1);
    for (let s = 0; s <= L; s += 2) { const u = s / L, env = Math.min(1, u * 6, (1 - u) * 6), w = Math.sin(s * 0.09 - time * 6) * 1.2 * env, x = x0 + ux * s + nx * w, y = y0 + uy * s + ny * w, br = 0.75 + 0.25 * Math.sin(time * 3 + s * 0.05);
      for (let d = 2; d <= 8; d += 2) { const den = Math.pow(1 - d / 10, 1.8) * br * k; for (const sd of [-1, 1]) { const X = x + nx * d * sd, Y = y + ny * d * sd; if (bayE(Math.round(X + p), Math.round(Y)) > den) continue; pxE(X, Y, d <= 2 ? BL2 : d <= 4 ? BL3 : d <= 6 ? BL4 : BL5, 1); } }
      pxE(x, y, o.fl ? '#ffffff' : ((s + Math.floor(time * 40)) % 24 < 4 ? '#ffffff' : BL1), 1); }
    if (o.motes && Math.random() < L / 400) { const u = Math.random(); bMote(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, rand(-5, 5), -rand(10, 26), rand(0.8, 1.4)); }
  }

  function bBeam(a, b) { const x0 = a.x, y0 = a.y - 12, x1 = b.x, y1 = b.y - 12, fl = G.lineFl > time; // 잇는 선
    bFlow(x0, y0, x1, y1, { motes: 1, fl }); bGlow(x0, y0, 8, 0.9); bGlow(x1, y1, 8, 0.9); pxE(x0, y0, '#ffffff', 1); pxE(x1, y1, '#ffffff', 1);
    for (let i = 0; i <= 3; i++) bLight(x0 + (x1 - x0) * i / 3, y0 + (y1 - y0) * i / 3, 50, fl ? 0.9 : 0.55); }

  function bLure(e, ai) { const cy = e.y - 14; bGlow(e.x, cy - 4, 14, 0.55 + 0.15 * Math.sin(time * 6)); bLight(e.x, cy, 40, 0.5); // 미끼: 감싸는 빛 · 잔상으로 빨려 가는 알갱이
    if (ai && Math.random() < 0.5) bMote(e.x + rand(-6, 6), cy + rand(-7, 7), rand(-20, 20), -30, 1.2).to = ai; }

  function bWall(a) { const p = bPh(), x0 = a.x - 14, x1 = a.x + 14, yt = a.y - 46, yb = a.y + 2; // 얼음 벽: 아래에서 위로 옅어지는 차가운 빛 기둥
    for (let y = yt; y <= yb; y += 2) for (let x = x0; x <= x1; x += 2) { const ex = 1 - Math.abs(x - a.x) / 15, ey = (y - yt) / (yb - yt), den = (0.12 + Math.pow(1 - ex, 3) * 0.7) * Math.pow(ey, 0.7) * (0.85 + 0.15 * Math.sin(time * 4 + y * 0.2));
      if (bayE(Math.round(x + p), Math.round(y)) > den) continue; pxE(x, y, den > 0.5 ? BL1 : den > 0.3 ? BL2 : den > 0.18 ? BL3 : BL4, 1); }
    for (const x of [x0, x1]) for (let y = yb - 30; y <= yb; y += 2) if ((y + Math.floor(time * 30)) % 10 < 6) pxE(x, y, BL1, 1);
    hbar(x0, yb, x1 - x0 + 2, BL1, 1); hbar(x0 + 4, yb + 2, x1 - x0 - 6, BL3, 1);
    if (Math.random() < 0.35) bMote(x0 + Math.random() * 28, yb - Math.random() * 10, 0, -rand(24, 42), 0.9); bLight(a.x, a.y - 16, 56, 0.6); }

  function bCurtain(P, ai) { const L = P.x < ai.x ? P : ai, R = P.x < ai.x ? ai : P, x0 = L.x, x1 = R.x, sp = Math.max(1, x1 - x0), p = bPh(); // 물결 장막: 오로라 같은 빛 장막
    for (let x = x0 + 4; x <= x1 - 4; x += 2) { const u = (x - x0) / sp, yb = L.y + (R.y - L.y) * u, env = Math.min(1, u * 5, (1 - u) * 5), h = (22 + 12 * Math.sin(x * 0.07 + time * 2.2) + 6 * Math.sin(x * 0.19 - time * 3.1)) * env;
      for (let k = 0; k <= h; k += 2) { const q = k / Math.max(1, h); if (bayE(Math.round(x + p), Math.round(yb - k)) > Math.pow(1 - q, 1.4) * 0.85) continue; pxE(x, yb - k, q < 0.15 ? BL1 : q < 0.4 ? BL2 : q < 0.7 ? BL3 : BL4, 1); }
      pxE(x, yb, (x + Math.floor(time * 50)) % 20 < 3 ? '#ffffff' : BL1, 1); pxE(x, yb + 2, BL4, 1); }
    if (Math.random() < 0.5) bMote(x0 + Math.random() * sp, L.y + (R.y - L.y) * Math.random() - 4, 0, -rand(20, 40), 0.8);
    for (let i = 0; i <= 2; i++) bLight(x0 + sp * i / 2, L.y + (R.y - L.y) * i / 2 - 12, 56, 0.5); }

  function bRewind(s) { const ux = Math.cos(s.ang), uy = Math.sin(s.ang); bFlow(s.x - ux * 40, s.y - uy * 40, s.x, s.y, { k: 0.9 }); bGlow(s.x, s.y, 10, 1); // 되감기 탄: 혜성 꼬리
    if (Math.random() < 0.6) bMote(s.x, s.y, -ux * 30 + rand(-10, 10), -uy * 30 - 10, 0.5); bLight(s.x, s.y, 44, 0.7); }

  function bMotes() { const dt = Math.min(0.05, Math.max(0, time - bMoteT)); bMoteT = time;
    for (const m of BMOTE) { if (m.to) { const tx = m.to.x, ty = m.to.y - 14, d = Math.hypot(tx - m.x, ty - m.y) || 1; m.vx += (tx - m.x) / d * 300 * dt; m.vy += (ty - m.y) / d * 300 * dt; m.vx *= 0.92; m.vy *= 0.92; if (d < 8) m.t = 0; }
      m.x += m.vx * dt; m.y += m.vy * dt; m.t -= dt; const q = m.t / m.m; if (q <= 0) continue; if (q < 0.25 && bayE(Math.round(m.x), Math.round(m.y)) >= q * 4) continue; pxE(m.x, m.y, Math.floor(time * 12 + m.x) % 5 === 0 ? '#ffffff' : q > 0.5 ? BL1 : BL2, 1); }
    for (let i = BMOTE.length - 1; i >= 0; i--) if (BMOTE[i].t <= 0) BMOTE.splice(i, 1); }

  function engBlueDraw() {
    const P = G.player, ai = G.ais[G.ais.length - 1]; BLL.length = 0; ctx.save();
    if (engHas('b_r5') && ai && !P.dead) bCurtain(P, ai);
    if (engHas('b_r3')) for (const a of G.ais) bWall(a);
    if (engHas('b_m2')) for (const e of G.enemies) { const on = !e.dead && e.lureT > time; if (on) { bLure(e, ai); if (!e.lurePop) engPop('b', e.x, e.y - eTop(e) - 10, 0.4); } e.lurePop = on; } // v4.13 끌리는 순간 터짐
    if (engHas('b_m5') && G.ais.length >= 2) bBeam(G.ais[0], G.ais[1]);
    if (engDone('b_m5') && ai) bBeam(P, ai);
    for (const s of (G.engS || [])) if (s.back) bRewind(s);
    bMotes(); ctx.restore();
  }

  // v4.09 분노의 빛 각인 연출 (시안 「분노각인_연출_시안03」)
  const ENG_POPONLY = ['tide', 'bflash', 'block', 'frz'];
 // v4.13 평온 가로 막대 연출 → 빛 터짐으로 대신
  function engFx(k, o) { const f = Object.assign({ k, t0: time, d: 0.6 }, o); engFxPop(f); if (!ENG_POPONLY.includes(k)) ENGFX.push(f); }

  // v4.13 분노의 빛 선 효과 (시안 「분노각인_터짐선효과_모음_시안01」): 3겹 · 진짜 고리 사슬 · 양 끝 못 · 흐르는 눈금 · 붉은 조명
  const ERY = '#ffe0c8', ERO = '#ff8a5a', ERR = '#ff3a2a', ERD = '#c8281c', ERK = '#5a0c08', ERX = '#2a0604';

  const rDia = (x, y, R, cIn, cOut, cCore) => { for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const d = Math.abs(xx) + Math.abs(yy); if (d > R) continue; pxE(x + xx, y + yy, d >= R - 1 ? cOut : cIn, 1); } if (cCore) pxE(x, y, cCore, 1); };

  const rSeg = (x0, y0, x1, y1, fn) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L; for (let k = 0; k <= L; k += 2) fn(x0 + ux * k, y0 + uy * k, k / L, k, -uy, ux, ux, uy); };

  const RPULSE = [];

  function rChain(a, b) { // 붉은 사슬: 누운 고리 · 선 고리 번갈아 · 피해가 고리를 타고 달려감
    const x0 = a.x, y0 = a.y - eTop(a) + 2, x1 = b.x, y1 = b.y - eTop(b) + 2, L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(3, Math.floor(L / 7));
    const pl = RPULSE.find(p => (p.a === a && p.b === b) || (p.a === b && p.b === a)), pq = pl ? Math.min(1, (time - pl.t0) / 0.25) : null, pu = pl ? (pl.a === a ? pq : 1 - pq) : null;
    for (let k = 0; k <= n; k++) { const u = k / n, sag = Math.sin(u * Math.PI) * Math.min(14, L * 0.12) + Math.sin(time * 3 + u * 6), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + sag;
      const hot = pu != null && Math.abs(pu - u) < 0.12, tx = (x1 - x0) / L, ty = (y1 - y0) / L + Math.cos(u * Math.PI) * 0.25;
      if (k % 2 === 0) { for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, ca = Math.cos(an), sa = Math.sin(an), px = x + tx * ca * 4 - ty * sa * 3, py = y + ty * ca * 4 + tx * sa * 3; pxE(px, py + 2, ERX, 1); pxE(px, py, hot ? '#ffffff' : sa < 0 ? ERO : ERD, 1); } pxE(x - 2, y - 2, hot ? '#ffffff' : ERY, 1); }
      else for (let j = -2; j <= 2; j += 2) { pxE(x + tx * j, y + ty * j + 2, ERX, 1); pxE(x + tx * j, y + ty * j, hot ? '#ffffff' : j ? ERR : ERY, 1); } }
    for (const [x, y] of [[x0, y0], [x1, y1]]) { thornE(x, y - 8, 0, 1, 6, false, 1); rDia(x, y, 2, ERR, ERK, ERY); }
    engLight((x0 + x1) / 2, (y0 + y1) / 2 + Math.min(14, L * 0.12), 40, '255,70,40', pl ? 0.7 : 0.4); }

  function rAim(pr, tg, bd) { // 조준 낙인: 두 가닥 꼬리 · 표적 쪽 화살 안내선 · 조여 드는 가시 꺾쇠
    const nx = -Math.sin(pr.ang), ny = Math.cos(pr.ang);
    pr.hist.forEach((h, i) => { const ph = Math.sin(time * 30 + i * 1.3) * 3, a = 0.4 + i * 0.08; pxE(h.x + nx * ph, h.y + ny * ph + 2, ERX, a); pxE(h.x + nx * ph, h.y + ny * ph, i > 4 ? ERY : ERO, a); pxE(h.x - nx * ph, h.y - ny * ph, ERD, a); });
    engLight(pr.x, pr.y, 40, '255,90,50', 0.5); if (bd > 150) return; const k = 1 - bd / 150, ey = tg.y - eTop(tg);
    rSeg(pr.x, pr.y, tg.x, ey, (x, y, u, kk, mx, my, ux, uy) => { if (u < 0.15 || u > 0.8) return; const ph = (kk - time * 90) % 12; if (ph > -2 && ph < 0.1) { pxE(x, y, ERY, k); pxE(x - ux * 2 + mx * 2, y - uy * 2 + my * 2, ERR, k); pxE(x - ux * 2 - mx * 2, y - uy * 2 - my * 2, ERR, k); } });
    const rr = 18 - k * 8; for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const cx = tg.x + dx * rr, cy = ey + dy * rr * 0.8; for (let j = 0; j <= 4; j += 2) { pxE(cx - dx * j, cy, k > 0.6 ? ERY : ERR, 1); pxE(cx, cy - dy * j, k > 0.6 ? ERY : ERR, 1); pxE(cx - dx * j, cy + dy * 2, ERX, 1); } pxE(cx, cy, '#ffffff', 1); } }

  function rFocus(P, t) { // 집중 사선: 3겹 조준광 · 표적으로 흐르는 눈금 · 총구 반짝 · 도는 가시 조준경
    const cy = t.y - eTop(t) + 2, sx = P.x, sy = P.y - 10, L = Math.hypot(t.x - sx, cy - sy) || 1, ux = (t.x - sx) / L, uy = (cy - sy) / L, bx = sx + ux * 14, by = sy + uy * 14;
    rSeg(bx, by, t.x - ux * 16, cy - uy * 16, (x, y, u, k, mx, my) => { for (const sd of [-1, 1]) if (bayE(Math.round(x + mx * 2 * sd), Math.round(y + my * 2 * sd)) < 0.55) pxE(x + mx * 2 * sd, y + my * 2 * sd, ERK, 0.9);
      const tk = ((k - time * 120) % 16 + 16) % 16; pxE(x, y, tk < 4 ? (tk < 2 ? '#ffffff' : ERY) : ERR, 1); });
    for (let i = 0; i < 4; i++) { const an = i / 4 * TAU + Math.PI / 4, l = 3 + (Math.floor(time * 10) % 2) * 2; for (let j = 0; j <= l; j += 2) pxE(bx + Math.cos(an) * j, by + Math.sin(an) * j, j ? ERY : '#ffffff', 1); }
    const rot = time * 2.2, rr = 20 + Math.sin(time * 8) * 2; for (let i = 0; i < 4; i++) { const an = rot + i / 4 * TAU; thornE(t.x + Math.cos(an) * (rr + 8), cy + Math.sin(an) * (rr + 8) * 0.8, -Math.cos(an), -Math.sin(an) * 0.8, 8, true, 1); }
    for (let i = 0; i < 20; i++) { if (i % 5 === 4) continue; const an = i / 20 * TAU + time * 1.5; pxE(t.x + Math.cos(an) * 15, cy + Math.sin(an) * 12 + 2, ERX, 1); pxE(t.x + Math.cos(an) * 15, cy + Math.sin(an) * 12, i % 5 === 0 ? ERY : ERR, 1); }
    if (Math.floor(time * 8) % 2) pxE(t.x, cy, '#ffffff', 1); engLight(t.x, cy, 60, '255,60,40', 0.8); engLight(bx, by, 26, '255,120,80', 0.4); }

  function engRedDraw() {
    const P = G.player; ctx.save(); for (let i = RPULSE.length - 1; i >= 0; i--) if (time - RPULSE[i].t0 > 0.4) RPULSE.splice(i, 1);
    if (engHas('r_m3')) { const br = G.enemies.filter(e => !e.dead && e.brand > 0); for (let i = 0; i < br.length; i++) for (let j = i + 1; j < br.length; j++) if (dist(br[i], br[j]) < 220) rChain(br[i], br[j]); }
    // 피의 고리: 폭발한 자리 둘레에 솟은 가시 울타리 · 안에 서 있으면 몸 뒤로 붉은 속도선
    for (const z of G.engZ) { if (z.k !== 'ring') continue; const al = Math.min(1, z.t / 0.4), up = Math.min(1, (z.max - z.t) / 0.15);
      for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + 0.3, x = z.x + Math.cos(an) * z.r, y = z.y + Math.sin(an) * z.r * 0.55; thornE(x, y + 2, Math.sin(i) * 0.3, -1, 10 * up, false, al); if (Math.random() < 0.04) G.parts.push({ x, y: y - 12, vx: 0, vy: -20, t: 0.4, c: '#ff8a40', g: 0, glow: true }); } }
    if (engHas('r_m5') && brandAt(P.x, P.y) && !P.dead) for (let j = 0; j < 3; j++) { const yy = P.y - 6 - j * 8, xx = P.x - (P.face || 1) * (10 + ((time * 30 + j * 5) % 10)); pxE(xx, yy, '#ff3a2a', 0.7); pxE(xx - (P.face || 1) * 2, yy, '#ff8a5a', 0.4); }
    if (engHas('r_r1')) for (const pr of G.mproj) { if (pr.kind !== 'bolt' || !pr.hist) continue; let tg = null, bd = 280; for (const e of G.enemies) { if (e.dead || !(e.brand > 0)) continue; const d = Math.hypot(e.x - pr.x, e.y - 8 - pr.y); if (d < bd) { bd = d; tg = e; } } if (tg) rAim(pr, tg, bd); }
    if (engHas('r_r5')) { const t = G.engFoc; if (t && !t.dead && engFocus(t)) rFocus(P, t);
      for (const pr of G.mproj) if (pr.foc && pr.kind === 'bolt') for (let yy = -6; yy <= 6; yy += 2) for (let xx = -6; xx <= 6; xx += 2) { const d = Math.hypot(xx, yy); if (d > 6.5 || d < 2.5) continue; pxE(pr.x + xx, pr.y + yy, d > 4.5 ? ERK : d > 3.5 ? ERR : ERY, 1); } }
    ctx.restore();
  }

  // ---------------------------------------------------------------- v4.13 각인 터짐 (시안 「평온각인_터짐_시안02」 · 「분노각인_터짐선효과_모음_시안01」)
  // 분노 = 흰 별 섬광 → 두꺼운 붉은 충격 고리 → 가시 파편 → 불씨 십자 / 평온 = 둥근 빛 번짐 → 망점 빛 껍질 → 떠오르는 빛 알갱이 · 바닥 조명
  // 크기 s: 1 큰(흔들림 · 멈춤 0.05초) · 0.55~0.8 중간(멈춤 0.025초) · 그 아래 작은(멈춤 없음)
  const EPOP = [], epEo = q => 1 - Math.pow(1 - q, 3);

  function engPop(c, x, y, s = 1, o = {}) {
    const p = { c, x, y, s, t0: time + (o.delay || 0), d: 0.32 + 0.22 * s, sh: [], hit: false }, n = Math.round(6 + 8 * s);
    for (let i = 0; i < n; i++) { const an = o.ang != null ? o.ang + rand(-0.8, 0.8) : i / n * TAU + Math.random() * 0.4, sp = rand(90, 210) * (0.6 + s * 0.6);
      p.sh.push(c === 'r' ? { vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.8 - 30, L: 4 + Math.random() * 6 * s } : { vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.8 - 20 }); }
    if (EPOP.length < 40) EPOP.push(p);
  }

  function engPopHit(p) { // 터지는 순간 한 번: 멈춤 · 흔들림 · 불씨
    const s = p.s; if (s >= 0.8) { hitstop = Math.max(hitstop, 0.05); addShake(p.c === 'r' ? 5 : 4); if (p.c === 'r') { flashT = Math.max(flashT, 0.04); flashColor = '#ff5a3a'; } }
    else if (s >= 0.55) { hitstop = Math.max(hitstop, 0.025); addShake(2.5); }
    if (p.c === 'r') for (let i = 0; i < 3 + 4 * s; i++) G.parts.push({ x: p.x + rand(-7, 7), y: p.y + rand(-4, 4), vx: rand(-30, 30), vy: -rand(30, 80), t: 0.5, c: pick(['#ff8a40', '#ffd0a0']), g: 0, glow: true });
  }

  function engFxPop(f) { const k = f.k; // 각인 연출이 생길 때 붙는 터짐
    if (k === 'pulse' && f.b) { RPULSE.push({ a: f.a, b: f.b, t0: time }); engPop('r', f.b.x, f.b.y - eTop(f.b) + 2, 0.45, { delay: 0.25 }); }
    else if (k === 'snap' && f.e) engPop('r', f.e.x, f.e.y - eTop(f.e) - 6, 0.8);
    else if (k === 'through') engPop('r', f.x, f.y, 0.55, { ang: Math.atan2(f.uy, f.ux) });
    else if (k === 'fly') engPop('r', f.x1, f.y1, 0.5, { delay: 0.4 });
    else if (k === 'spark') engPop('r', f.x, f.y, 0.6);
    else if (k === 'tide') engPop('b', f.x, f.y - 14, 1);
    else if (k === 'ret') { engPop('b', f.x0, f.y0 - 12, 0.45); engPop('b', f.x1, f.y1 - 12, 0.85, { delay: 0.22 }); }
    else if (k === 'bflash') engPop('b', f.x, f.y, 0.6);
    else if (k === 'block') engPop('b', f.x, f.y, 0.55);
    else if (k === 'frz' && f.e) engPop('b', f.e.x, f.e.y - 16, 0.7);
    else if (k === 'eslash') engPop('b', f.x + Math.cos(f.ang) * 30, f.y - 12 + Math.sin(f.ang) * 24, 0.4);
  }

  function engHitPop(e) { // 낙인 적에게 기본 공격 적중
    if (engHas('r_r5') && e.brand >= 3 && !(e.focPopT > time)) { e.focPopT = time + 0.6; engPop('r', e.x, e.y - eTop(e), 0.9); }
    else if (engHas('r_r1') && !(e.aimPopT > time)) { e.aimPopT = time + 0.12; engPop('r', e.x, e.y - eTop(e) + 4, 0.4); }
  }

  function epDrawR(p, a) {
    const s = p.s, q = Math.min(1, a / p.d), R = 6 * s + 2;
    if (a < 0.08) { for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) if (Math.abs(xx) + Math.abs(yy) <= R) pxE(p.x + xx, p.y + yy, Math.abs(xx) + Math.abs(yy) > R - 3 ? ERY : '#ffffff', 1);
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, L = (i % 2 ? 12 : 20) * s + 4; lineE(p.x, p.y, p.x + Math.cos(an) * L, p.y + Math.sin(an) * L * 0.8, '#ffffff', 1, ERY); } return; }
    const r = 6 + 30 * s * epEo(q), col = q < 0.25 ? '#ffffff' : q < 0.5 ? ERO : q < 0.75 ? ERR : ERD;
    for (const rr of [r, r - 2, r - 4 * (1 - q)]) { const n = Math.max(12, Math.round(rr * 1.4)); for (let i = 0; i < n; i++) { const an = i / n * TAU, x = p.x + Math.cos(an) * rr, y = p.y + Math.sin(an) * rr * 0.75; if (bayE(Math.round(x), Math.round(y)) < q * 1.05 - 0.05) continue; pxE(x, y, col, 1); } }
    const k = epEo(Math.min(1, a / (p.d * 0.9)));
    for (const h of p.sh) { const x = p.x + h.vx * 0.32 * k, y = p.y + h.vy * 0.32 * k + 40 * q * q, L = h.L * (1 - q * 0.6), m = Math.hypot(h.vx, h.vy) || 1, ux = h.vx / m, uy = h.vy / m;
      if (q > 0.85 && bayE(Math.round(x), Math.round(y)) < (q - 0.85) * 6) continue; lineE(x - ux * L, y - uy * L, x, y, ERD, 1, ERY); pxE(x, y, q < 0.5 ? '#ffffff' : ERO, 1); pxE(x - ux * L - uy * 2, y - uy * L + ux * 2, ERK, 1); }
    if (q < 0.55) { const z = Math.round((1 - q / 0.55) * 3) * 2; for (let j = -z; j <= z; j += 2) { pxE(p.x + j, p.y, q < 0.3 ? ERY : ERO, 1); pxE(p.x, p.y + j, q < 0.3 ? ERY : ERO, 1); } }
  }

  function epDrawB(p, a) {
    const s = p.s, q = Math.min(1, a / p.d); engLight(p.x, p.y, 50 + 70 * s, '120,185,255', (1 - q) * (0.6 + 0.4 * s));
    if (a < 0.07) { bGlow(p.x, p.y, Math.round(8 + 10 * s), 1.2); return; }
    const r = 6 + 34 * s * epEo(q), th = 6 + 4 * s, R = r + th, ph = bPh();
    for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const off = Math.abs(Math.hypot(xx, yy / 0.75) - r) / th; if (off > 1) continue;
      if (bayE(Math.round(p.x + xx + ph), Math.round(p.y + yy)) > Math.pow(1 - off, 1.5) * (1 - q) * 1.1) continue; pxE(p.x + xx, p.y + yy, off < 0.3 && q < 0.4 ? BL1 : off < 0.6 ? BL2 : BL3, 1); }
    if (q < 0.5) bGlow(p.x, p.y, Math.round((1 - q * 2) * (5 + 6 * s)), 0.9);
    const k = epEo(Math.min(1, a / (p.d * 0.6)));
    p.sh.forEach((h, i) => { const x = p.x + h.vx * 0.22 * k, y = p.y + h.vy * 0.22 * k - 26 * q * q; if (q > 0.7 && bayE(Math.round(x), Math.round(y)) < (q - 0.7) * 3.3) return;
      pxE(x, y, (Math.floor(a * 24) + i) % 5 === 0 ? '#ffffff' : q < 0.5 ? BL1 : BL2, 1); if (q < 0.35) pxE(x - Math.sign(h.vx) * 2, y, BL3, 1); });
  }

  function engPopDraw() {
    if (!EPOP.length) return; ctx.save();
    for (const p of EPOP) { const a = time - p.t0; if (a < 0) continue; if (!p.hit) { p.hit = true; engPopHit(p); } (p.c === 'r' ? epDrawR : epDrawB)(p, a); }
    ctx.restore(); for (let i = EPOP.length - 1; i >= 0; i--) if (time - EPOP[i].t0 > EPOP[i].d) EPOP.splice(i, 1);
  }

  function ghostSlices(ai, off, al) { const top = ai.y - 46; for (let s = 0; s < 52; s += 4) { ctx.save(); ctx.beginPath(); ctx.rect(ai.x - 40, top + s, 80, 4); ctx.clip(); ctx.translate(off(s / 4), 0); drawSprite(CL().map, CL().ghostPal, 2, ai.x, ai.y + 2, ai.face < 0, { alpha: al }); ctx.restore(); } }

  function engAis() {
    for (const a of G.ais) if (a.born == null) a.born = time;
    for (const o of aiPrev) if (!G.ais.includes(o)) ENGFX.push({ k: 'aiOut', ai: o, t0: time, d: 0.45 });
    aiPrev = G.ais.slice();
    for (const ai of G.ais) { const age = time - ai.born, al = Math.min(1, ai.t / 0.4) * 0.75;
      if (age < 0.25) { const q = age / 0.25; ghostSlices(ai, s => snap2(((s % 2) ? 1 : -1) * (1 - q) * (10 + s * 1.5)), al * q); }
      else { const gl = Math.floor(time * 8 + ai.x) % 7 === 0; ghostSlices(ai, s => gl && (s === 3 || s === 7) ? (s === 3 ? 2 : -2) : 0, al); }
      if (Math.floor(time * 6 + ai.x) % 4 === 0) { const k = Math.floor(time * 6); ctx.save(); pxE(ai.x + (k * 7) % 14 - 7, ai.y - 6 - (k * 13) % 34, '#e8f6ff', 0.9); ctx.restore(); } }
  }

  const FLM = [['..a..', '.aba.', '.aca.', 'abcba', '.bbb.'], ['..a..', '..a..', '.aba.', '.aca.', 'abcba', '.bbb.']];

  function engLamps(P) {
    const dt = Math.min(0.05, Math.max(0, time - lampT)); lampT = time;
    const h = P.dead ? 0 : (P.hope || 0);
    while (LAMP.length < h) LAMP.push({ born: time, x: P.x, y: P.y });
    while (LAMP.length > h) { const f = LAMP.pop(); if (P.hopeT > time || hopePrev > h && h === 0 && P.hopeT >= time - 0.1) ENGFX.push({ k: 'lampGo', x: f.x, y: f.y - 4, vx: (P.face || 1) * rand(160, 220), vy: rand(-60, 20), t0: time, d: 0.5 }); else ENGFX.push({ k: 'lampOut', x: f.x, y: f.y, t0: time, d: 0.3 }); }
    hopePrev = h; if (!LAMP.length) return;
    const full = h >= 3, fc = P.face || 1, SL = [[fc * 16, -14], [-fc * 16, -14], [-fc * 23, -29]];
    ctx.save();
    LAMP.forEach((f, i) => { const age = time - f.born, sl = SL[i % 3], tx = P.x + sl[0], ty = P.y + sl[1] + Math.round(Math.sin(time * 2.4 + i * 1.7) * 1.5);
      if (age < 0.02) { f.x = P.x; f.y = P.y; } f.x += (tx - f.x) * Math.min(1, dt * 9); f.y += (ty - f.y) * Math.min(1, dt * 9);
      const k = Math.min(1, age / 0.35), fl = Math.floor(time * 10 + i * 3) % 3, rows = FLM[full ? 1 : 0], R = (full ? 11 : 8) * k;
      for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) { const d = Math.hypot(xx, yy * 1.2) / R; if (d > 1 || bayE(Math.round(f.x + xx), Math.round(f.y + yy)) > (1 - d) * (full ? 0.55 : 0.4)) continue; pxE(f.x + xx, f.y + yy - 2, '#3a8a2a', 0.55); }
      if (k < 1) { pxE(f.x, f.y, '#ffffff', 1); if (k > 0.4) pxE(f.x, f.y - 2, '#e0ffc8', 1); return; }
      rows.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '.') return; pxE(f.x - 4 + xx * 2 + (yy < 2 ? (fl === 1 ? 2 : fl === 2 ? -2 : 0) : 0), f.y - rows.length * 2 + 2 + yy * 2, ch === 'a' ? '#6ad84a' : ch === 'b' ? '#c8f8a0' : '#ffffff', 1); }));
      pxE(f.x, f.y + 2, '#8a6a3a', 1);
      if (full && Math.random() < 0.15) G.parts.push({ x: f.x + rand(-2, 2), y: f.y - 10, vx: rand(-4, 4), vy: -rand(14, 24), t: 0.4, c: pick(['#e0ffc8', '#6ad84a']), g: 0, glow: true }); });
    ctx.restore();
  }

  function engFxDraw() {
    ctx.save();
    for (const f of ENGFX) { const a = time - f.t0, q = Math.min(1, a / f.d);
      if (f.k === 'stab') { const e = f.e; if (!e || e.dead) continue; const top = eTop(e), s = ENGSPK[f.i] || ENGSPK[0], bx = e.x + s[0] * 5, by = e.y - top + 4, d = (1 - q) * 18; lineE(bx + s[0] * d, by + s[1] * d, bx + s[0] * (12 + d), by + s[1] * (12 + d), '#ffffff', 1); }
      else if (f.k === 'shard') { const x = f.x + f.vx * a, y = f.y + f.vy * a + 150 * a * a, vy = f.vy + 300 * a, an = Math.atan2(vy, f.vx); lineE(x, y, x - Math.cos(an) * 8, y - Math.sin(an) * 8, '#ff6a3a', 1 - q, '#5a0c08'); pxE(x, y, '#ffd0a0', 1 - q); }
      else if (f.k === 'crack') { for (const [ax, ay] of [[1, 1], [1, -1]]) for (let k = -14; k <= 14; k += 2) { const x = f.x + k * ax, y = f.y + k * ay * 0.8 + (k % 4 ? 1 : -1); if (bayE(Math.round(x), Math.round(y)) < q * 0.9) continue; pxE(x, y, Math.abs(k) < 5 ? '#ffffff' : '#ff3a2a', 1); } }
      else if (f.k === 'drive') { const e = f.e; if (!e) continue; const top = eTop(e), cy = e.y - top - 2, R = 10 * (1 - q) + 3; for (let yy = -R; yy <= R; yy += 2) for (let xx = -R; xx <= R; xx += 2) if (Math.hypot(xx, yy) < R && bayE(Math.round(e.x + xx), Math.round(cy + yy)) < 1 - q) pxE(e.x + xx, cy + yy, '#ffffff', 1); for (let j = 0; j < 8; j++) { const an = j / 8 * TAU; lineE(e.x + Math.cos(an) * (6 + q * 10), cy + Math.sin(an) * (6 + q * 10) * 0.8, e.x + Math.cos(an) * (10 + q * 16), cy + Math.sin(an) * (10 + q * 16) * 0.8, '#ff5a3a', 1 - q); } }
      else if (f.k === 'rip') { for (let i = 0; i < 2 + f.n * 2; i++) { const sp = 30 + i * 9, off = (i % 3 - 1) * 6, x = f.x + f.ux * sp * q - f.uy * off, y = f.y - 14 + f.uy * sp * q + f.ux * off; lineE(x, y, x - f.ux * 6, y - f.uy * 6, i % 2 ? '#ff5a3a' : '#ffd0a0', 1 - q); } }
      else if (f.k === 'slash') { const L = Math.hypot(f.x1 - f.x0, f.y1 - f.y0); for (let k = 0; k < L; k += 2) { const u = k / L, x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u; if (bayE(Math.round(x), Math.round(y)) < q) continue; pxE(x, y - 10, u > 0.5 ? '#ffffff' : '#ff3a2a', 1); pxE(x, y - 8, '#8a160e', 1); } }
      else if (f.k === 'pulse') { const a1 = f.a, b = f.b; if (!a1 || !b) continue; const qq = Math.min(1, a / 0.25), x0 = a1.x, y0 = a1.y - eTop(a1) + 2, x1 = b.x, y1 = b.y - eTop(b) + 2, L = Math.hypot(x1 - x0, y1 - y0); for (let j = 0; j < 3; j++) { const u = Math.max(0, qq - j * 0.06), sag = Math.sin(u * Math.PI) * Math.min(14, L * 0.12); pxE(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag, j ? '#ff8a5a' : '#ffffff', 1); } if (qq >= 1 && a < 0.35) for (let j = 0; j < 6; j++) { const an = j / 6 * TAU; pxE(x1 + Math.cos(an) * (a - 0.25) * 80, y1 + Math.sin(an) * (a - 0.25) * 60, '#ff8a5a', 1); } }
      else if (f.k === 'snap') { const e = f.e; if (!e) continue; for (const sd of [-1, 1]) { const x = e.x + sd * (9 + q * 14), y = e.y + 3 - q * 20 + q * q * 30; thornE(x, y, sd * 0.5, -1, 6, false, 1 - q); } const cy = e.y - eTop(e) - 16; for (let k = -4; k <= 4; k += 2) { pxE(e.x + k, cy + k, '#ffffff', 1 - q); pxE(e.x + k, cy - k, '#ffffff', 1 - q); } }
      else if (f.k === 'through') { for (let j = 0; j < 5; j++) { const d = 8 + q * (30 + j * 6), off = (j - 2) * 2; const x = f.x + f.ux * d - f.uy * off, y = f.y + f.uy * d + f.ux * off; lineE(x, y, x - f.ux * 5, y - f.uy * 5, j === 2 ? '#ffffff' : '#ff5a3a', 1 - q); } }
      else if (f.k === 'fly') { if (q < 1) for (let j = 0; j < 5; j++) { const u = Math.max(0, q - j * 0.04), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * Math.PI) * 28; pxE(x, y, j ? (j < 3 ? '#ff5a3a' : '#8a160e') : '#ffffff', 1 - j * 0.15); if (!j) { pxE(x + 2, y, '#ff8a5a', 1); pxE(x, y + 2, '#ff8a5a', 1); pxE(x + 2, y + 2, '#ffd0a0', 1); } } }
      else if (f.k === 'spark') { for (let j = 0; j < 8; j++) { const an = j / 8 * TAU; pxE(f.x + Math.cos(an) * q * 16, f.y + Math.sin(an) * q * 12, j % 2 ? '#ffffff' : '#ff3a2a', 1 - q); } }
      else if (f.k === 'eslash') { for (let i = 0; i < 9; i++) { const an = f.ang - 0.9 + i * 0.225, x = f.x + Math.cos(an) * 30, y = f.y - 12 + Math.sin(an) * 24; if (i / 9 > q * 1.3) continue; const w = 10 - Math.abs(i - 4); hbar(x - w + ((i % 2) ? 2 : -2) * (1 - q), y, w * 2, i === 4 ? BL1 : BL2, 1 - q * 0.8); } }
      else if (f.k === 'ret') { for (let j = 0; j < 12; j++) { const u = Math.min(1, q * 1.4 - j * 0.03); if (u <= 0) continue; const x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 - 4 - j * 3 + (f.y1 - f.y0) * u; hbar(x - 6 + ((j % 2) ? 3 : -3) * (1 - u), y, 12, j % 3 ? BL2 : BL1, 1 - Math.max(0, u - 0.85) * 6); }
        if (f.dmg) { const L = Math.hypot(f.x1 - f.x0, f.y1 - f.y0) || 1; for (let k = 0; k < L; k += 4) { const u = k / L; if (u > q) break; pxE(f.x0 + (f.x1 - f.x0) * u, f.y0 - 10 + (f.y1 - f.y0) * u, BL3, 0.7 * (1 - q)); } } }
      else if (f.k === 'tide') { for (let row = 0; row < 7; row++) { const y = f.y - 4 - row * 6, sp = 1 + (row % 3) * 0.25, ext = q * 60 * sp, w = 10 + row % 3 * 4; for (const s of [-1, 1]) hbar(f.x + s * (6 + ext) - (s < 0 ? w : 0), y, w, row % 2 ? BL2 : BL1, 1 - q); } }
      else if (f.k === 'bflash') { for (let j = 0; j < 5; j++) hbar(f.x - 8, f.y - 8 + j * 4, 16, BL2, 1 - q); }
      else if (f.k === 'block') { for (let j = 0; j < 5; j++) hbar(f.x - 6 - q * 6, f.y - 6 + j * 3, 12 + q * 12, j % 2 ? BL2 : BL1, 1 - q); }
      else if (f.k === 'frz') { const e = f.e; if (!e) continue; for (let j = 0; j < 8; j++) hbar(e.x - 10 + ((j % 2) ? 2 : -2), e.y - 28 + j * 4, 20, j % 2 ? BL2 : BL1, 0.55 * (1 - q)); }
      else if (f.k === 'aiOut') { const ai = f.ai; ghostSlices(ai, s => snap2(((s % 2) ? 1 : -1) * q * (8 + s * 2)), 0.7 * (1 - q)); for (let j = 0; j < 4; j++) pxE(ai.x + ((j * 29) % 30 - 15) * (0.5 + q), ai.y - 8 - j * 9, '#a8d8ff', 1 - q); }
      else if (f.k === 'lampGo') { for (let j = 0; j < 6; j++) { const b = Math.max(0, a - j * 0.02); pxE(f.x + f.vx * b, f.y + f.vy * b, j ? '#6ad84a' : '#ffffff', (1 - q) * (1 - j / 6)); } }
      else if (f.k === 'lampOut') { for (let j = 0; j < 4; j++) pxE(f.x + (j - 1.5) * 3, f.y - 4 - q * 10 - j * 2, '#6ad84a', 0.8 * (1 - q)); }
    }
    ctx.restore();
    for (let i = ENGFX.length - 1; i >= 0; i--) if (time - ENGFX[i].t0 >= ENGFX[i].d || (ENGFX[i].e && ENGFX[i].e.dead && ENGFX[i].k === 'stab')) ENGFX.splice(i, 1);
  }

  // ---------------------------------------------------------------- 그리기 (월드 좌표, 맨 위)
  function engDraw() {
    if (!G || !G.eng) return; const P = G.player;
    engLamps(P); // v4.08 희망 겹: 머리 위 점 → 몸 곁 호롱불
    if (P.emberT > time && !P.dead) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(110,220,90,${0.18 + 0.08 * Math.sin(time * 14)})`; ctx.beginPath(); ctx.ellipse(P.x, P.y - 8, 16, 20, 0, 0, TAU); ctx.fill(); ctx.restore(); if (Math.random() < 0.5) G.parts.push({ x: P.x + rand(-8, 8), y: P.y - rand(4, 24), vx: 0, vy: -rand(20, 40), t: 0.4, c: '#6ad84a', g: 0, glow: true }); }
    // 바닥: 피의 고리 · 초록빛 과녁
    for (const z of G.engZ) { if (z.k === 'ring') continue; /* v4.09 피의 고리는 가시 울타리(engRedDraw) */ const a = Math.min(1, z.t / 0.4), n = Math.round(z.r * 1.2), col = z.k === 'ring' ? `rgba(255,60,40,${0.75 * a})` : `rgba(106,216,74,${0.8 * a})`; ctx.fillStyle = col;
      const rot = time * (z.k === 'ring' ? 0.6 : -0.9); for (let i = 0; i < n; i++) { if (i % 4 === 3) continue; const t = i / n * TAU + rot; ctx.fillRect(Math.round(z.x + Math.cos(t) * z.r) & ~1, Math.round(z.y + Math.sin(t) * z.r * 0.6) & ~1, 2, 2); }
      if (z.k === 'gold') { ctx.fillRect((z.x - 1) & ~1, (z.y - 7) & ~1, 2, 4); ctx.fillRect((z.x - 1) & ~1, (z.y + 3) & ~1, 2, 4); ctx.fillRect((z.x - 9) & ~1, (z.y - 1) & ~1, 4, 2); ctx.fillRect((z.x + 5) & ~1, (z.y - 1) & ~1, 4, 2); } }
    // 잔상
    engAis(); // v4.08 잔상: 가로 조각으로 맞춰지고 · 지직거리고 · 엇갈려 사라짐
    const segLine = (x0, y0, x1, y1, col) => { const L = Math.hypot(x1 - x0, y1 - y0); ctx.fillStyle = col; for (let k = 0; k < L; k += 2) { if (((k >> 1) + Math.floor(time * 20)) % 3 === 0) continue; ctx.fillRect(Math.round(x0 + (x1 - x0) * k / L) & ~1, Math.round(y0 + (y1 - y0) * k / L) & ~1, 2, 2); } };
    engBlueDraw(); // v4.10 미끼 꺾쇠 · 잇는 선 · 얼음 벽 · 물결 장막
    // v4.10 잇는 선(완성)은 engBlueDraw에서
    // v4.10 물결 장막은 engBlueDraw에서
    // 낙인 · 붉은 사슬 · 집중 표적
    const br = G.enemies.filter(e => !e.dead && e.brand > 0);
    engRedDraw(); // v4.09 사슬 · 가시 울타리 · 조준 꼬리 · 집중 사선
    for (const e of br) engSpikes(e); // v4.08 낙인: 중첩마다 몸에 박힌 붉은 가시 (3중첩이면 달아오름)
    engFxDraw();
    engPopDraw(); // v4.13 각인 터짐
    // v4.09 집중 사선 표시는 engRedDraw에서
    // 등불
    for (const L of G.lant) { const x = Math.round(L.x) & ~1, y = Math.round(L.y + Math.sin(time * 4) * 2) & ~1; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 4, y - 6, 8, 12); ctx.fillStyle = '#a07820'; ctx.fillRect(x - 2, y - 6, 4, 2); ctx.fillStyle = Math.floor(time * 10) % 4 ? '#6ad84a' : '#e0ffc8'; ctx.fillRect(x - 2, y - 4, 4, 6); ctx.fillStyle = '#a07820'; ctx.fillRect(x - 2, y + 2, 4, 2); }
    // 각인 탄
    for (const s of G.engS) { const x = Math.round(s.x) & ~1, y = Math.round(s.y) & ~1, ux = Math.cos(s.ang), uy = Math.sin(s.ang);
      if (s.gs) { for (let j = -2; j <= 2; j++) hbar(x - 5 + (j % 2) * 2, y + j * 2, 10 - Math.abs(j) * 2, j === 0 ? BL1 : BL3, 1); for (let k = 1; k < 5; k++) hbar(x - ux * k * 7 - 2, y - uy * k * 7 + (k % 2 ? 2 : -2), 4, BL2, 1 - k * 0.2); ctx.globalAlpha = 1; continue; } // v4.10 잔상 사수: 줄무늬 탄
      if (s.bk) { hbar(x - 4, y, 8, BL1, 1); hbar(x - 4 - ux * 8, y - uy * 8, 8, BL3, 0.8); hbar(x - 4 - ux * 16, y - uy * 16, 8, BL4, 0.6); ctx.globalAlpha = 1; continue; } // v4.10 물러남 사격: 잔줄 꼬리
      ctx.globalAlpha = 1; ctx.fillStyle = s.c; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.fillRect((Math.round(s.x - ux * 5)) & ~1, (Math.round(s.y - uy * 5)) & ~1, 2, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 2, 2, 2);
      } // v4.12 되감기 탄 꼬리는 engBlueDraw(bRewind)에서
    // 빛 갑옷 · 초록빛 탄 표시 (발밑 점)
    const pips = (P.lArm || 0) + (engHas('g_r2') ? (P.gAmmo || 0) : 0); if (pips && !P.dead) { ctx.fillStyle = '#6ad84a'; for (let i = 0; i < pips; i++) { const t = i / pips * TAU + time * 2; ctx.fillRect(Math.round(P.x + Math.cos(t) * 13) & ~1, Math.round(P.y - 10 + Math.sin(t) * 7) & ~1, 2, 2); } }
  }

  var engTip; // v4.27 옛 본문 삭제 (4줄) — 지금 쓰는 본체는 js/player/light2.js 에 있음

  // ================================================================ v2.34 색 되찾기 (문서: 색되찾기_설계) — 1단계: 잿빛 방 · 빛 조각 · 색 물결 · 단계 효과 1~3
  const HUES = { r: { n: STR('player.light.HUES.r.n'), c: '#ff5a4a', rgb: '255,90,74' }, b: { n: STR('player.light.HUES.b.n'), c: '#5aa8ff', rgb: '90,168,255' }, g: { n: STR('player.light.HUES.g.n'), c: '#6ad84a', rgb: '106,216,74' } };

  const HUE_TIER = [10, 25, 45], HUE_GRAY = 0.6;
 // 단계 기준(이번 원정에 모은 빛 · 성난 심지 · 해금 조건) · 잿빛 방은 v3.25부터 쓰지 않음
  const BOSS_HUE = { 1: 'b', 2: 'r', 3: 'g', 4: 'r' };

  const hueTier = c => { const n = (G && G.palTot && G.palTot[c]) || 0; /* v3.25 빛을 재화로 쓰므로 단계는 모은 개수(쓴 것 포함)로 */ return n >= HUE_TIER[2] ? 3 : n >= HUE_TIER[1] ? 2 : n >= HUE_TIER[0] ? 1 : 0; };

  const grayRoom = R => false && !!(R && R.hue /* v3.25 잿빛 방 없앰 — 방은 늘 제 색 (사용자 결정) */ && !R.painted && ['combat', 'elite', 'survive'].includes(R.type) /* v2.46 보스방은 처음부터 색이 켜져 있음 */ && (!R.cleared || (G.paintW && G.paintW.R === R)));

  for (const c in HUES) { const H = { r: ['#ff4a4a', '#a01828', '#ffd0c8'], b: ['#5aa8ff', '#1e4a9a', '#d8ecff'], g: ['#6ad84a', '#2e7a1a', '#e0ffc8'] }[c];
    MAPS['hue_' + c] = ['....k....', '...kWk...', '..kWHHk..', '.kWHHHMk.', 'kWHHHHMMk', '.kHHHMMk.', '..kHMMk..', '...kMk...', '....k....']; PAL['hue_' + c] = { k: '#0b0a0e', W: H[2], H: H[0], M: H[1] }; }

  const hueGold = () => 1, hueChest = () => 0;
 // v2.41 빛의 각인으로 대체
  function hueDrop(e) { // 몬스터 처치 시 확률로 빛 조각
    const R = G.dun && G.dun.cur; if (!R || !R.hue || R.type === 'boss' || isDummy(e)) return; // v2.46 보스방에선 빛 조각이 떨어지지 않음
    const n = e.type === 'boss' ? 0 : isElite(e) ? randi(2, 3) : isSemi(e) ? engRichMul(e) : Math.random() < 0.2 * engRichMul(e) ? 1 : 0; // v3.25 빛을 재화로 — 약 3배 (일반 20% · 준엘리트 1 · 정예 2~3)
    for (let i = 0; i < n * (G.player.counterT > 0 ? 2 : 1); i++) { const c = Math.random() < 0.7 ? R.hue : pick(['r', 'b', 'g']), l0 = G.loot.length; spawnLoot('hue', e.x, e.y); if (G.loot[l0]) G.loot[l0].hue = c; }
  }

  function hueGain(c, n) {
    if (!G.palTot) G.palTot = { r: 0, b: 0, g: 0 }; const t0 = hueTier(c); G.pal[c] = (G.pal[c] || 0) + n; G.palTot[c] = (G.palTot[c] || 0) + n; const t1 = hueTier(c); { const w = eqWeapon(G.cls); if (w && w.grade === 'rby' && t1 === t0) G.stats = calcStats(G.buffs); } // v2.40 RGB?
    if (t1 > t0) { const P = G.player, hp0 = G.stats.hp; G.stats = calcStats(G.buffs); P.hp = clamp(P.hp + Math.max(0, G.stats.hp - hp0), 0, G.stats.hp); } // v3.25 단계마다 각인 고르기 없앰 — 빛의 샘에서 빛을 바쳐 얻음
    { const T_ = (G && G.palTot) || {}, n_ = k => T_[k] || 0; if (n_('r') >= 60 && n_('b') >= 60 && n_('g') >= 60) recOnce('u_prism'); if (n_('r') >= 100) recOnce('u_wick'); if (n_('g') >= 100) recOnce('u_lant'); } // v4.61 해금 조건 상향 (빛이 재화가 되며 훨씬 많이 모이게 된 만큼: 25 → 60 · 45 → 100) // v2.36
    renderPal();
  }

  const HUE_D = { r: [STR('player.light.HUE_D.r.0'), STR('player.light.HUE_D.r.1'), STR('player.light.HUE_D.r.2')], b: [STR('player.light.HUE_D.b.0'), STR('player.light.HUE_D.b.1'), STR('player.light.HUE_D.b.2')], g: [STR('player.light.HUE_D.g.0'), STR('player.light.HUE_D.g.1'), STR('player.light.HUE_D.g.2')] };

  const HUE_SH = { r: ['#ffb0a0', '#c02a2a'], b: ['#cfe6ff', '#2a5aa8'], g: ['#fff2b0', '#a8781a'] }, HUE_URL = {};

  const hueURL = c => HUE_URL[c] || (HUE_URL[c] = sprite('hue_' + c, 'hue_' + c, 1).toDataURL());

  let palPrev = null;

  let EVO_A = null, EVO_B = null;

  function drawEvOutline() { // v2.35 직업 회피 발동: 캐릭터 도트 모양 그대로 밝은 외곽선이 깜빡임
    const P = G.player; if (!P || P.dead || !(P.evOutT > 0)) return;
    P.evOutT -= 1 / 60; if (Math.floor(P.evOutT * 20) % 2 === 1) return;
    const WT = ctx.getTransform();
    if (!EVO_A) { EVO_A = document.createElement('canvas'); EVO_B = document.createElement('canvas'); }
    if (EVO_A.width !== cv.width || EVO_A.height !== cv.height) for (const c of [EVO_A, EVO_B]) { c.width = cv.width; c.height = cv.height; }
    const a = EVO_A.getContext('2d'), b = EVO_B.getContext('2d'), PB = 72, s = Math.round(WT.a * 2) || 2;
    const bx = Math.max(0, Math.floor(WT.a * P.x + WT.e - PB)), by = Math.max(0, Math.floor(WT.d * (P.y - 16) + WT.f - PB)), bw = Math.min(cv.width - bx, PB * 2), bh = Math.min(cv.height - by, PB * 2); if (bw <= 0 || bh <= 0) return;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(bx, by, bw, bh); a.setTransform(WT);
    const main = ctx, wt0 = WTEXT.length, np = G.parts.length;
    try { ctx = a; drawPlayer(); } finally { ctx = main; WTEXT.length = wt0; G.parts.length = Math.min(G.parts.length, np); }
    a.setTransform(1, 0, 0, 1, 0, 0);
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(bx, by, bw, bh);
    for (const [dx, dy] of [[s, 0], [-s, 0], [0, s], [0, -s]]) b.drawImage(EVO_A, bx, by, bw, bh, bx + dx, by + dy, bw, bh);
    b.globalCompositeOperation = 'destination-out'; b.drawImage(EVO_A, bx, by, bw, bh, bx, by, bw, bh);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = G.cls === 'priest' ? '#fff0b0' : G.cls === 'mage' ? '#d8c8ff' : '#e8f6ff'; b.fillRect(bx, by, bw, bh); b.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.95; ctx.drawImage(EVO_B, bx, by, bw, bh, bx, by, bw, bh); ctx.restore();
  }

  function renderPal() { // v2.35 캐릭터 패널 아래 · v2.51 그래프 없이 이름과 개수만 한 줄
    const el = $('p1pal'); if (!el || !G || !G.pal) return;
    const up = palPrev ? Object.keys(HUES).filter(c => hueTier(c) > palPrev[c]) : []; palPrev = {}; for (const c in HUES) palPrev[c] = hueTier(c);
    el.innerHTML = Object.keys(HUES).map(c => { const n = G.pal[c] || 0, t = hueTier(c), H = HUES[c], S = HUE_SH[c];
      return `<div class="palRow${up.includes(c) ? ' up' : ''}" style="--hc:${H.c};--hl:${S[0]};--hd:${S[1]};--c:${H.c}" data-name="${H.n} · ${n}개" data-tip="${engTip(c)}"><img class="gem" src="${hueURL(c)}" alt=""><span class="pv">${n}</span></div>`; }).join('');
  }


  function startPaint(R, x, y) { // 방을 비우면 빛 조각 — v3.25 색 물결 · 채도 연출 · 효과음 없앰 (사용자 결정), 조각 2개
    if (!R || !R.hue || R.painted) return; R.painted = true;
    for (let i = 0, m = 2 + (hasRelic('brush') ? 1 : 0); i < m; i++) { const l0 = G.loot.length; spawnLoot('hue', x, y); if (G.loot[l0]) G.loot[l0].hue = R.hue; }
    const D = G.dun; if (D && !D.allPainted && D.rooms.filter(r => r.hue && r.type !== 'boss').every(r => r.painted)) { D.allPainted = true; rec('paintall'); lootFeed(`<b style="color:#ffd34d">${STR('player.light.startPaint.h1')}</b>`, '#ffd34d', 3500); }
  }

  function killEnemy(e, silent) {
    e.dead = true; cancelTele(e);
    if (INV_LINES[e.type] && !isDummy(e)) { e.say = null; (G.deadSays = G.deadSays || []).push({ text: INV_LINES[e.type].last && !(e.bro && !e.bro.dead) ? INV_LINES[e.type].last : INV_LINES[e.type].out, x: e.x, y: e.y - 34, until: time + 3.6 }); } // 난입자 처치 대사
    if (e.ash === 'husk') { (G.ashClouds = G.ashClouds || []).push({ x: e.x, y: e.y, r: 30, t: 1.6, max: 1.6 }); } // v1.24 재 망자는 부서지며 재 구름
    // v2.23 근접 처치 회복 삭제 (사용자 결정)
    const big = e.type === 'boss' ? 3 : isElite(e) ? 2 : 1;
    for (let i = 0; i < 16 * big; i++) G.parts.push({ x: e.x + rand(-6, 6) * big, y: e.y - rand(0, 26) * big, vx: rand(-14, 14), vy: rand(-40, -10), t: rand(0.5, 1.1), c: pick(['#3a3540', '#5b5560', '#1e1b22', '#7a2a1c']), g: -10 });
    burst(e.x, e.y - 8, bloodOf(e), 8 * big);
    if (e.type !== 'ghost') splat(e.x, e.y, 18 * big, splatOf(e));
    if (e.type === 'bigslime' && !silent) for (const s of [-1, 1]) { const m = makeEnemy('slime', clamp(e.x + s * 12, A.x0 + 10, A.x1 - 10), e.y); m.vx = s * 120; m.cd = 0.8; m.rise = 0; G.enemies.push(m); }
    if (silent) return;
    G.kills++; G.lastKillAng = e.lastAng != null ? e.lastAng : angTo(G.player, e); // v3.25 마지막 적 화면 흔들림 방향
    gearOnKill(e);
    if (!isDummy(e) && isElite(e)) { rec('elite'); if (hasRelic('horn')) { G.hornT = time + 3; } } // v2.29
    if (G.cls === 'knight' && G.player.counterT > 0 && !isDummy(e)) rec('k_counter');
    if (!isDummy(e)) rec('kill_' + G.cls); // v2.31 직업별 처치 (무기 해금)
    if (!silent || e.type === 'boss') hueDrop(e); // v2.34 빛 조각
    if (!isDummy(e) && G.player.counterT > 0) { const P = G.player; P.cntKills = (P.cntKills || 0) + 1; if (P.cntKills >= 5) recOnce('u_duel'); if (hasRelic('duelband') && (P.cntExt || 0) < 1.2 - 1e-6) { const d = Math.min(0.3, 1.2 - (P.cntExt || 0)); P.cntExt = (P.cntExt || 0) + d; P.counterT += d; P.counterMax += d; } /* 역습 한 번에 최대 +1.2초 */ } // v2.36 결투자의 띠
    engOnKill(e); // v2.41 (색 3단계 고정 효과 제거)
    pasOnKill(e); // v2.22 보관 패시브
    if (hasRelic('pact') && G.player && !ultBusy(G.player)) G.player.gauge = Math.min(100, G.player.gauge + 10); // v2.19 피의 계약
    if (hasRelic('slimecore') && Math.random() < 0.1) { G.fx.push({ kind: 'ring', x: e.x, y: e.y - 8, r: 6, grow: 200, t: 0.35, max: 0.35, c: '#7ad050' }); for (let i = 0; i < 12; i++) { const a = rand(0, TAU), sp = rand(60, 140); G.parts.push({ x: e.x, y: e.y - 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 20, t: rand(0.3, 0.5), c: pick(['#7ad050', '#b8f070', '#3a7a2a']), g: 120 }); } sfx('blast', 1.3); for (const q of nearFoes(e.x, e.y, 56, e)) damageEnemy(q, 1.0, { proc: true, ang: angTo(e, q), kb: 140, grogi: 3, gauge: 1 }); } // v2.19 분열하는 점액 핵
    orcOnKill(e);
    sfx('kill'); sfx('crunch', rand(0.85, 1.15));
    // 쓰러진 적은 맞은 방향으로 튕겨 날아가며 사라진다
    if (e.type === 'ghoul' && e.sq) { G.fx.push({ kind: 'hollow', mp: ['squire', 'squireB', 'squireC'][e.sv || 0], x: e.x, y: e.y, face: e.face || 1, t: 2, max: 2 }); } // v1.52 투구가 떨어지고 속은 비어 있음
    else if (e.type !== 'boss' && e.type !== 'bigslime' && e.type !== 'bloat') {
      const ka = e.lastAng != null ? e.lastAng : angTo(G.player, e), el = isElite(e), sp = el ? rand(70, 100) : rand(170, 230);
      if (!G.corpses) G.corpses = [];
      const keep = !!INV_LINES[e.type]; // v2.38 난입자 시체는 남는다
      G.corpses.push({ e, keep, t: el ? 0.75 : 0.55, max: el ? 0.75 : 0.55, vx: Math.cos(ka) * sp, vy: Math.sin(ka) * sp * 0.6, z: 0, vz: el ? 120 : 170, rot: 0, vr: (Math.cos(ka) >= 0 ? 1 : -1) * (el ? 3 : rand(9, 13)), bounced: false });
      if (keep && G.dun && G.dun.cur) { const R = G.dun.cur; (R.keepC = R.keepC || []).push(G.corpses[G.corpses.length - 1]); }
    }
    // 웨이브의 마지막 한 마리: 짧은 슬로모션 마무리
    if (e.type !== 'boss' && !G.enemies.some(x => !x.dead && !isDummy(x)) && G.spawning <= 0 && !G.tele.some(t => t.shape === 'spawn')) {
      slowmo = Math.max(slowmo, 0.5); zoomK = Math.max(zoomK, 0.05); /* v1.08 역경직 제거 */
      flashT = Math.max(flashT, 0.06); flashColor = '#fff4e0'; sfx('finisher');
      G.fx.push({ kind: 'ring', x: e.x, y: e.y - 10, r: 8, t: 0.4, max: 0.4, c: '#fff0d0', grow: 420 });
    }
    const gold = e.type === 'boss' ? STG().bossGold : isElite(e) ? 40 : isSemi(e) ? randi(15, 20) : randi(3, 7);
    G.gold += Math.round(gold * (hasRelic('greed') ? 1.5 : 1) * (hasRelic('goldsack') ? 2.5 : 1) /* v4.86 저주받은 금화 자루 */ * hueGold());
    if (e.type === 'bloat' && !e.exploded) {
      e.exploded = true; const ex = e.x, ey = e.y, dmg = e.atk * 0.8;
      G.tele.push({ shape: 'circle', x: ex, y: ey, r: 44, t: 0, dur: 0.45, owner: {}, heavy: true, onFire: tt => bloatBlast(ex, ey, tt.r, dmg) });
    }
    if (e.type !== 'boss' && e.type !== 'ghost') rollLoot(e);
    if (e.type !== 'boss' && Math.random() < (isElite(e) ? 1 : 0.15)) { // v1.97 무리 보상
      G.iron += isElite(e) ? 3 : 1;
      G.nums.push({ x: e.x, y: e.y - 30, v: '1', t: 0.6, c: '#c9b07a', s: 1 });
    }
    if (e.type === 'boss') bossDefeated(e);
  }

;
