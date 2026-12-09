'use strict';
// 던리스: 잿빛 왕관 원정대 · js/gear/weapon_catalog.js — v4.26 코드 재분류 (옛 core.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ v2.03 무기 도감: 직업마다 커먼 1 · 레어 5 · 유니크 3 · 레전더리 2 (도트는 _시안/ 시트와 같음)
  const WF = {};

// 기사 무기 시안 11종 — cellWeapon(w, h, px, py, pal, draw). 1칸 = 게임 2px, 오른쪽이 날 끝, (px,py)가 손잡이 축. 외곽선은 rotW가 자동으로 두름
WF.knight = (H) => {
  const { cellWeapon, WEAP } = H;
  const W = [];
  const add = (grade, name, look, skill, w) => W.push({ grade, name, look, skill, w });
  const rect = (put, x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c); };

  // 1 커먼 — 기사단 대검 (지금 그대로)
  add('common', STR('gear.weapon_catalog.knight.1'), STR('gear.weapon_catalog.knight.2'), '—', WEAP.knight[0]);

  // 2 레어 — 도살자의 식칼
  add('rare', STR('gear.weapon_catalog.knight.3'), STR('gear.weapon_catalog.knight.4'), STR('gear.weapon_catalog.knight.5'), cellWeapon(33, 13, 3, 8, {
    h: '#5a3a22', H: '#7a5232', G: '#c0c0c8', m: '#a2a6ae', l: '#cdd1d8', w: '#f0f2f6', d: '#5a6068', D: '#7c828c', x: '#7a1a1a', X: '#a8282a',
  }, put => {
    const cy = 8;
    for (let x = 0; x < 8; x++) { put(x, cy, x % 2 ? 'h' : 'H'); put(x, cy + 1, 'h'); } put(2, cy, 'G'); put(5, cy, 'G'); put(2, cy + 1, 'G'); put(5, cy + 1, 'G');
    put(8, cy - 1, 'd'); put(8, cy, 'd'); put(8, cy + 1, 'd'); put(8, cy + 2, 'd');
    for (let x = 9; x <= 31; x++) {
      const top = x > 28 ? 1 + (x - 28) : 1;
      for (let y = top; y <= 11; y++) put(x, y, y === top ? 'd' : y === 11 ? 'w' : y === 10 ? 'l' : y < 4 ? 'D' : 'm');
    }
    put(26, 3, '.'); put(27, 3, '.'); put(26, 4, '.'); put(27, 4, '.'); // 매다는 구멍
    for (const [x, y] of [[14, 9], [15, 10], [20, 8], [21, 9], [22, 10], [17, 6]]) put(x, y, y > 8 ? 'X' : 'x'); // 핏자국
  }));

  // 3 레어 — 냉동 참치 (개그)
  add('rare', STR('gear.weapon_catalog.knight.6'), STR('gear.weapon_catalog.knight.7'), STR('gear.weapon_catalog.knight.8'), cellWeapon(35, 13, 2, 6, {
    B: '#22345a', b: '#34507e', m: '#5a7cae', s: '#b8c6d6', S: '#e0e8f0', y: '#e8c838', f: '#e8faff', F: '#9fe0ff', k: '#0b0a0e', W: '#ffffff', r: '#c03a40',
  }, put => {
    const cy = 6;
    // 꼬리 지느러미 (손잡이)
    for (let i = 0; i < 5; i++) { put(i, cy - 4 + i, 'b'); put(i, cy + 4 - i, 'b'); put(i, cy - 3 + i, 'B'); put(i, cy + 3 - i, 'B'); }
    put(4, cy, 'B'); put(5, cy, 'b'); put(6, cy, 'b'); put(5, cy - 1, 'B'); put(5, cy + 1, 'b');
    // 몸통 (방추형)
    for (let x = 7; x <= 34; x++) {
      const t = (x - 7) / 27, hw = Math.round(1 + 4 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) - (t > 0.85 ? (t - 0.85) * 18 : 0));
      for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y <= cy - hw + 1 ? 'B' : y < cy ? 'm' : y === cy ? 's' : y >= cy + hw ? 's' : 'S');
      if (x % 3 === 0 && x > 9 && x < 27) put(x, cy + hw + 1, 'y'); // 배 쪽 작은 지느러미
      if (x % 3 === 1 && x > 11 && x < 27) put(x, cy - hw - 1, 'y'); // 등 쪽 작은 지느러미
    }
    put(15, cy - 6, 'B'); put(16, cy - 6, 'B'); put(16, cy - 7, 'B'); put(17, cy - 6, 'b'); // 등지느러미
    put(30, cy - 2, 'k'); put(31, cy - 2, 'W'); // 눈
    put(34, cy, 'r'); put(33, cy + 1, 'k'); // 입
    put(27, cy, 'B'); put(27, cy + 1, 'B'); put(26, cy + 2, 'B'); // 아가미
    for (const [x, y] of [[10, cy - 2], [13, cy + 2], [18, cy - 3], [21, cy + 1], [24, cy - 2], [28, cy + 2], [12, cy - 3], [32, cy - 1]]) put(x, y, 'f'); // 서리
    for (const [x, y] of [[19, cy - 1], [25, cy + 3], [9, cy + 1]]) put(x, y, 'F');
  }));

  // 4 레어 — 사슬 분절검
  add('rare', STR('gear.weapon_catalog.knight.9'), STR('gear.weapon_catalog.knight.10'), STR('gear.weapon_catalog.knight.11'), cellWeapon(35, 11, 3, 5, {
    h: '#3a2a3a', H: '#5a4256', G: '#8a8a94', g: '#c0c0c8', m: '#9aa2ae', l: '#c8d0da', w: '#eef2f6', d: '#545a66', c: '#6a6e78', C: '#3a3c44',
  }, put => {
    const cy = 5;
    for (let x = 0; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G');
    for (let y = 2; y <= 8; y++) put(6, y, 'G'); put(6, 2, 'g'); put(6, 8, 'g'); put(7, cy, 'G');
    let x = 8;
    for (let seg = 0; seg < 5; seg++) {
      const len = seg < 4 ? 4 : 6;
      for (let i = 0; i < len; i++, x++) {
        const tip = seg === 4 ? Math.max(0, 2 - Math.floor((len - 1 - i) / 2)) : 0, hw = 2 - tip;
        for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'l' : y === cy + hw ? 'd' : 'm');
        if (seg === 4 && i === len - 1) put(x, cy, 'w');
        if (i === 0) put(x, cy - hw, 'w');
      }
      if (seg < 4) { put(x, cy, 'c'); put(x, cy - 1, 'C'); put(x, cy + 1, 'C'); x++; } // 사슬 고리
    }
  }));

  // 5 레어 — 종지기의 추
  add('rare', STR('gear.weapon_catalog.knight.12'), STR('gear.weapon_catalog.knight.13'), STR('gear.weapon_catalog.knight.14'), cellWeapon(32, 13, 3, 6, {
    i: '#4a4c54', I: '#7a7e88', h: '#5a3a22', H: '#7a5232', b: '#a07030', B: '#5a3a14', Y: '#e8c070', y: '#c89848', r: '#3a2810',
  }, put => {
    const cy = 6;
    for (let x = 0; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H');
    for (let x = 6; x < 22; x++) { put(x, cy, 'i'); put(x, cy - 1, x % 4 === 0 ? 'I' : 'i'); }
    put(21, cy - 2, 'I'); put(21, cy + 1, 'I'); put(22, cy - 1, 'i'); put(22, cy, 'i'); // 고리
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
      const d = Math.hypot(x, y * 1.05); if (d > 5.2) continue;
      const c = d > 4.4 ? 'B' : (x < -1 && y < -1) ? 'Y' : (x + y < 0) ? 'y' : 'b';
      put(27 + x, cy + y, c);
    }
    put(25, cy - 3, 'Y'); put(24, cy - 2, 'Y'); put(29, cy + 3, 'r'); put(30, cy + 2, 'r'); // 반짝 · 녹
  }));

  // 6 레어 — 풍차 날개
  add('rare', STR('gear.weapon_catalog.knight.15'), STR('gear.weapon_catalog.knight.16'), STR('gear.weapon_catalog.knight.17'), cellWeapon(35, 13, 3, 6, {
    o: '#8a6034', O: '#5a3a1e', c: '#d8cbb0', C: '#b0a080', t: '#8a7a60', h: '#4a2f1d', i: '#5a5c64',
  }, put => {
    const cy = 6;
    for (let x = 0; x <= 34; x++) put(x, cy, x < 6 ? (x % 2 ? 'h' : 'O') : 'o');
    put(6, cy - 1, 'i'); put(6, cy + 1, 'i'); put(7, cy - 1, 'i'); put(7, cy + 1, 'i');
    for (let x = 10; x <= 34; x++) for (let y = 1; y <= 11; y++) {
      if (y === cy) continue;
      const frame = x === 10 || x === 34 || y === 1 || y === 11 || (x - 10) % 6 === 0 || y === 3 || y === 9;
      const torn = (x > 28 && y > 8 && (x + y) % 3 === 0) || (x === 33 && y === 2) || (x > 30 && y === 10);
      if (torn) continue;
      put(x, y, frame ? ((x - 10) % 6 === 0 || x === 34 ? 'O' : 'o') : ((x + y) % 5 === 0 ? 'C' : (x * 7 + y) % 11 === 0 ? 't' : 'c'));
    }
  }));

  // 7 유니크 — 용 이빨 대검
  add('unique', STR('gear.weapon_catalog.knight.18'), STR('gear.weapon_catalog.knight.19'), STR('gear.weapon_catalog.knight.20'), cellWeapon(35, 13, 3, 6, {
    h: '#5a1a1a', H: '#8a2a24', i: '#ece2c8', I: '#bfb294', j: '#8e8268', r: '#ff4030', R: '#a01818', k: '#0b0a0e',
  }, put => {
    const cy = 6;
    for (let x = 0; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H'); put(0, cy - 1, 'I'); put(0, cy + 1, 'I');
    for (let y = 1; y <= 11; y++) put(6, y, y === 1 || y === 11 ? 'I' : 'j'); for (let y = 3; y <= 9; y++) put(7, y, 'I'); put(7, cy, 'r'); put(8, cy, 'R');
    for (let t = 0; t < 26; t++) {
      const x = 8 + t, hw = t < 20 ? 3 : t < 24 ? 2 : 1;
      for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'i' : y === cy + hw ? 'j' : y === cy ? 'I' : 'i');
      if (t % 3 === 0 && t < 22) { put(x, cy - hw - 1, 'i'); put(x + 1, cy + hw + 1, 'I'); } // 톱니
      if (t % 3 === 1 && t < 22) put(x, cy - hw - 2, 'I');
    }
    put(34, cy, 'i');
    for (const [x, y] of [[12, cy + 1], [17, cy - 1], [22, cy + 1], [27, cy]]) put(x, y, 'j'); // 뼈 결
  }));

  // 8 유니크 — 철퇴 (v3.41 성문 빗장 → 검은 홈을 판 넓은 대검 · 시안07)
  add('unique', STR('gear.weapon_catalog.knight.21'), STR('gear.weapon_catalog.knight.22'), STR('gear.weapon_catalog.knight.23'), cellWeapon(60, 15, 6, 7, { // v3.42 날 8칸 길게 (시안08)
    C: '#eef0f4', B: '#dde0e6', b: '#c4c8d0', F: '#2c2a32', K: '#1c1a20', f: '#3c3a44', D: '#b4b8c2', M: '#8a8e98', m: '#6e727c',
    t: '#e8eaef', g: '#a4a8b2', n: '#6a6e78', h: '#2e3038', J: '#7e3a30', L: '#5a2420', I: '#2a0e0c', k: '#0b0a0e', p: '#dde0e6', q: '#9a9ea8', r: '#5a5e68',
  }, put => {
    for (let y = 5; y <= 9; y++) put(0, y, y === 6 ? 'p' : 'q'); for (let y = 4; y <= 10; y++) put(1, y, y <= 5 ? 'p' : y <= 8 ? 'q' : 'r'); for (let y = 5; y <= 9; y++) put(2, y, y === 5 ? 'q' : 'r'); // 육각 쇠뭉치 자루 끝
    for (let y = 5; y <= 9; y++) { const c = y === 5 ? 't' : y === 9 ? 'n' : 'g'; put(3, y, c); put(10, y, c); } // 손잡이 양 끝 쇠테
    for (let x = 4; x <= 9; x++) for (let y = 6; y <= 8; y++) { const d = (x + y) % 3; put(x, y, d === 0 ? 'I' : (y === 6 ? 'J' : y === 7 ? (d === 1 ? 'J' : 'L') : 'L')); } // 붉은 가죽을 사선으로 감음
    for (let y = 2; y <= 12; y++) { put(11, y, y <= 4 ? 't' : y <= 10 ? 'g' : 'n'); put(12, y, y === 2 ? 't' : y === 12 ? 'n' : y <= 4 ? 't' : y <= 10 ? 'g' : 'n'); put(13, y, y === 2 ? 'g' : 'n'); put(14, y, 'k'); } // 날과 같은 높이의 코등이 + 경계
    put(12, 7, 'h'); // 코등이 못
    const TIP = 54, top = x => x < TIP ? 2 : 2 + (x - TIP + 1), bot = x => x < TIP ? 12 : 12 - (x - TIP + 1), fEnd = { 5: 50, 6: 51, 7: 52, 8: 51, 9: 50 };
    for (let x = 15; x < 60; x++) { const T = top(x), Bt = bot(x); if (T > Bt) break;
      for (let y = T; y <= Bt; y++) { let c;
        if (fEnd[y] != null && x <= fEnd[y]) c = y === 5 ? 'F' : y === 9 ? 'f' : 'K'; // 검은 홈 (위 벽 그늘 · 아래 벽 반사)
        else if (x > fEnd[7] && y === 7) c = 'D'; // 날 끝까지 이어진 능선
        else if (y === T) c = 'C'; else if (y === Bt) c = 'm';
        else if (y < 7) c = (x < TIP && y === 4) ? 'b' : 'B'; else c = (x < TIP && y === 11) ? 'M' : 'D';
        if (x >= TIP) { if (y < 7 && y !== T) c = 'B'; if (y > 7 && y !== Bt) c = 'M'; } // 끝 두 면: 위 밝음 · 아래 어둠
        put(x, y, c); } }
    for (let y = 2; y <= 4; y++) put(15, y, 'b'); for (let y = 10; y <= 11; y++) put(15, y, 'M'); // 날 뿌리의 코등이 그림자
  }));

  // 9 유니크 — 굳은 바게트 (개그)
  add('unique', STR('gear.weapon_catalog.knight.24'), STR('gear.weapon_catalog.knight.25'), STR('gear.weapon_catalog.knight.26'), cellWeapon(35, 9, 2, 4, {
    b: '#c8843a', B: '#8a5420', y: '#f0c878', W: '#fff6e0', d: '#6a3a14',
  }, put => {
    const cy = 4;
    for (let x = 0; x <= 34; x++) {
      const end = Math.min(x, 34 - x), hw = end < 1 ? 1 : end < 3 ? 2 : 3;
      for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'b' : y >= cy + hw - 1 ? 'B' : 'b');
    }
    for (let k = 0; k < 6; k++) { const x0 = 6 + k * 5; put(x0, cy - 1, 'y'); put(x0 + 1, cy - 2, 'y'); put(x0 + 2, cy - 2, 'y'); put(x0 - 1, cy, 'd'); } // 칼집 무늬
    for (const [x, y] of [[4, cy - 2], [12, cy - 3], [20, cy - 3], [28, cy - 2], [31, cy - 1], [16, cy]]) put(x, y, 'W'); // 밀가루
  }));

  // 10 레전더리 — 태양 서약 대검 (방패 없이: 해 원반 가드 · 리본 · 룬이 타오르는 넓은 날)
  add('legend', STR('gear.weapon_catalog.knight.27'), STR('gear.weapon_catalog.knight.28'), STR('gear.weapon_catalog.knight.29'), cellWeapon(46, 21, 6, 10, {
    G: '#ffd34d', g: '#fff2b0', Y: '#c9952a', O: '#8a5a14', w: '#ffffff', l: '#fff4d8', m: '#f0d898', n: '#e0c070', d: '#b08a3a', D: '#7a5a20',
    u: '#ff8a2a', U: '#ffe080', r: '#ff3020', R: '#9a1010', c: '#f4ece0', C: '#c8b898', q: '#d8303a', Q: '#7a1420', s: '#fffbe6',
  }, put => {
    const cy = 10;
    // 손잡이 끝 금 장식 + 보석
    for (const [x, y, c] of [[0, cy, 'Y'], [1, cy - 1, 'G'], [1, cy, 'r'], [1, cy + 1, 'G'], [2, cy - 1, 'G'], [2, cy, 'G'], [2, cy + 1, 'Y'], [1, cy - 2, 'Y'], [1, cy + 2, 'Y']]) put(x, y, c);
    // 감은 손잡이
    for (let x = 3; x <= 8; x++) { put(x, cy, x % 2 ? 'c' : 'C'); put(x, cy - 1, x % 2 ? 'C' : 'Y'); put(x, cy + 1, x % 2 ? 'Y' : 'C'); }
    // 붉은 리본
    for (const [x, y, c] of [[7, cy + 2, 'q'], [7, cy + 3, 'q'], [6, cy + 4, 'q'], [6, cy + 5, 'Q'], [5, cy + 6, 'q'], [5, cy + 7, 'Q'], [8, cy + 2, 'Q'], [8, cy + 3, 'q'], [9, cy + 4, 'q'], [9, cy + 5, 'Q'], [10, cy + 6, 'q']]) put(x, y, c);
    // 해 원반 가드 (반지름 4) + 빛살 8개
    const gx = 12;
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d > 4.3) continue; put(gx + x, cy + y, d > 3.4 ? 'Y' : d > 2.2 ? 'G' : (x + y < 0 ? 'g' : 'G')); }
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1]]) for (let k = 5; k <= 7; k++) { const x = gx + Math.round(dx * k * (dy && dx ? 0.75 : 1)), y = cy + Math.round(dy * k * (dy && dx ? 0.75 : 1)); put(x, y, k === 7 ? 'g' : 'G'); }
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (Math.abs(x) + Math.abs(y) <= 1) put(gx + x, cy + y, 'r');
    put(gx, cy, 'U'); put(gx - 1, cy - 1, 'w');
    // 넓은 날
    const L = 30;
    for (let t = 0; t < L; t++) {
      const x = 16 + t, hw = t < 17 ? 4 : t < 22 ? 3 : t < 26 ? 2 : t < 29 ? 1 : 0;
      for (let y = cy - hw; y <= cy + hw; y++) {
        let c = 'm';
        if (y === cy - hw) c = 'w'; else if (y === cy - hw + 1) c = 'l'; else if (y === cy + hw) c = 'D'; else if (y === cy + hw - 1) c = 'd'; else if (Math.abs(y - cy) <= 1 && hw >= 3) c = 'n';
        put(x, y, c);
      }
      if (t > 1 && t < 22) { put(x, cy, t % 4 === 0 ? 'U' : 'u'); if (t % 4 === 2) { put(x, cy - 1, 'u'); put(x, cy + 1, 'u'); } } // 타오르는 룬 홈
      if (t === L - 1) put(x, cy, 's');
    }
  }));

  // 11 레전더리 — 잿빛 왕의 처형검 (크고 묵직하게: 해골 머리 · 왕관 가드 · 감긴 사슬 · 녹아내리는 균열)
  add('legend', STR('gear.weapon_catalog.knight.30'), STR('gear.weapon_catalog.knight.31'), STR('gear.weapon_catalog.knight.32'), cellWeapon(44, 19, 6, 9, {
    i: '#e8dcc0', j: '#a89a7a', h: '#1a1214', H: '#3a2a26', G: '#c9a24a', g: '#ffe08a', Y: '#8a6420', K: '#221e20', N: '#2e292b', m: '#433c3e', l: '#7a7276', L: '#a8a0a2',
    r: '#ff4030', R: '#8a1410', y: '#ffd060', e: '#ffb040', c: '#6a6e78', C: '#3a3c44', E: '#ff6a2a',
  }, put => {
    const cy = 9;
    // 해골 손잡이 끝
    for (const [x, y, c] of [[0, cy - 1, 'i'], [1, cy - 1, 'i'], [2, cy - 1, 'i'], [0, cy, 'i'], [1, cy, 'R'], [2, cy, 'i'], [0, cy + 1, 'j'], [1, cy + 1, 'i'], [2, cy + 1, 'j'], [1, cy - 2, 'i'], [3, cy, 'j']]) put(x, y, c);
    put(1, cy, 'r');
    // 검은 가죽 손잡이 + 금실
    for (let x = 4; x <= 9; x++) { put(x, cy, x % 2 ? 'H' : 'h'); put(x, cy - 1, x % 2 ? 'G' : 'h'); put(x, cy + 1, x % 2 ? 'h' : 'G'); }
    // 왕관 가드: 가운데 기둥 + 위아래 세 갈래 왕관 끝
    for (let y = 1; y <= 17; y++) { put(10, y, 'G'); put(11, y, 'Y'); put(12, y, 'G'); }
    for (const sg of [-1, 1]) {
      for (const dx of [0, 1, 2]) { put(10 + dx, cy + sg * 9, dx === 1 ? 'g' : 'G'); }
      put(9, cy + sg * 7, 'G'); put(8, cy + sg * 8, 'g'); put(13, cy + sg * 7, 'G'); put(14, cy + sg * 8, 'g');
      put(11, cy + sg * 9, 'r'); put(11, cy + sg * 5, 'r'); put(11, cy + sg * 4, 'R');
    }
    put(11, cy, 'y'); put(10, cy, 'r'); put(12, cy, 'r'); put(11, cy - 1, 'r'); put(11, cy + 1, 'r');
    // 날: 넓고 끝이 네모난 처형검
    const x0 = 13, x1 = 43, hw = 6;
    for (let x = x0; x <= x1; x++) for (let y = cy - hw; y <= cy + hw; y++) {
      if (x === x1 && Math.abs(y - cy) === hw) continue; // 모서리 깎기
      let c = y === cy - hw ? 'L' : y === cy - hw + 1 ? 'l' : y === cy + hw ? 'K' : (y - cy + hw) % 4 === 0 ? 'N' : 'm';
      if (x > 38) c = y === cy - hw ? 'L' : (y === cy + hw ? 'K' : 'N');
      put(x, y, c);
    }
    // 녹아내리는 균열: 가운데를 지그재그로 흐르는 줄기 + 가지
    let yy = cy;
    for (let x = x0 + 4; x <= x1 - 3; x++) {
      yy += [0, 1, 0, -1, -1, 0, 1, 1][x % 8]; yy = Math.max(cy - 3, Math.min(cy + 3, yy));
      put(x, yy, 'y'); put(x, yy + 1, 'r'); if (x % 2) put(x, yy - 1, 'R');
      if (x % 7 === 0) { put(x, yy - 2, 'r'); put(x + 1, yy - 3, 'R'); }
      if (x % 9 === 4) { put(x, yy + 2, 'r'); put(x - 1, yy + 3, 'R'); }
    }
    // 처형검 구멍 (붉은 테)
    for (const [x, y] of [[39, cy - 2], [40, cy - 2], [39, cy - 1], [40, cy - 1]]) put(x, y, '.');
    for (const [x, y] of [[38, cy - 2], [38, cy - 1], [41, cy - 2], [41, cy - 1], [39, cy - 3], [40, cy - 3], [39, cy], [40, cy]]) put(x, y, 'R');
    // 날 뿌리에 감긴 사슬
    for (let k = 0; k < 4; k++) { const x = 14 + k * 2; put(x, cy - hw + k * 3, 'c'); put(x + 1, cy - hw + k * 3 + 1, 'C'); put(x, cy - hw + k * 3 + 2, 'c'); }
  }));
  return W;
};


// 암살자 · 마법사 · 사제 · 거너 무기 시안 — cellWeapon(w, h, px, py, pal, draw). 1칸 = 2px, 오른쪽이 끝, (px,py) 손잡이 축
(() => {
  const disc = (put, cx, cy, rx, ry, f) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x * x) / (rx * rx + 0.4) + (y * y) / (ry * ry + 0.4); if (d <= 1) f(cx + x, cy + y, x, y, d); } };
  const line = (put, x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };

  // ================= 암살자 (쌍검 — 양손에 같은 무기)
  WF.ranger = H => {
    const { cellWeapon: cw, WEAP } = H, W = [], add = (g, n, l, s, w) => W.push({ grade: g, name: n, look: l, skill: s, w });
    add('common', STR('gear.weapon_catalog.ranger.1'), STR('gear.weapon_catalog.ranger.2'), '—', WEAP.ranger[0]);
    add('rare', STR('gear.weapon_catalog.ranger.3'), STR('gear.weapon_catalog.ranger.4'), STR('gear.weapon_catalog.ranger.5'), cw(17, 11, 3, 5, { f: '#6a4a32', F: '#8a6a4a', p: '#f0a0b0', P: '#c87080', m: '#a8acb4', w: '#eef2f6', d: '#5a6068' }, put => {
      const cy = 5; disc(put, 4, cy, 3, 3, (x, y, dx, dy, d) => put(x, y, d > 0.7 ? 'f' : 'F'));
      put(5, cy, 'p'); put(4, cy + 1, 'p'); put(5, cy + 1, 'P'); for (const y of [cy - 2, cy, cy + 2]) put(7, y, 'p');
      for (const [k, y0] of [[0, cy - 3], [1, cy], [2, cy + 3]]) { for (let t = 0; t < 9; t++) { const x = 8 + t, y = y0 - Math.round(t * t / 22); put(x, y, t > 6 ? 'w' : t % 2 ? 'm' : 'd'); if (t < 6) put(x, y + 1, 'd'); } }
    }));
    add('rare', STR('gear.weapon_catalog.ranger.6'), STR('gear.weapon_catalog.ranger.7'), STR('gear.weapon_catalog.ranger.8'), cw(18, 7, 2, 3, { g: '#3e6a6a', G: '#2a4448', s: '#c8c0a0', S: '#a89878', b: '#1a2a2c', k: '#0b0a0e', W: '#ffffff', t: '#8a7a50' }, put => {
      const cy = 3; put(0, cy - 2, 'G'); put(0, cy + 2, 'G'); put(1, cy - 1, 'G'); put(1, cy + 1, 'G'); put(1, cy, 'g'); put(2, cy, 'g');
      for (let x = 3; x <= 17; x++) { const hw = x < 5 ? 1 : x > 15 ? 1 : 2; for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y < cy ? ((x + y) % 3 === 0 ? 'b' : 'g') : y === cy ? 't' : 'S'); }
      put(15, cy - 1, 'k'); put(16, cy - 1, 'W'); put(17, cy, 'k'); put(13, cy, 'G'); put(13, cy + 1, 'G');
    }));
    add('rare', STR('gear.weapon_catalog.ranger.9'), STR('gear.weapon_catalog.ranger.10'), STR('gear.weapon_catalog.ranger.11'), cw(15, 12, 2, 8, { h: '#3a2a20', H: '#5a4232', G: '#8a8a94', m: '#a8acb4', w: '#eef2f6', d: '#4a4e58' }, put => {
      const cy = 8; for (let x = 0; x < 9; x++) put(x, cy, x % 2 ? 'h' : 'H'); put(9, cy, 'G'); put(9, cy - 1, 'G');
      for (let t = 0; t <= 10; t++) { const a = Math.PI * (0.55 + t * 0.075), x = 9 + Math.round(Math.cos(a - Math.PI) * -5) , y = cy - 2 - Math.round(Math.sin(a) * 6); put(x + 1, y, t > 8 ? 'w' : 'm'); put(x + 1, y + 1, 'd'); if (t < 9) put(x, y, 'w'); }
    }));
    add('rare', STR('gear.weapon_catalog.ranger.12'), STR('gear.weapon_catalog.ranger.13'), STR('gear.weapon_catalog.ranger.14'), cw(15, 11, 2, 5, { k: '#2a2228', m: '#8a8e98', w: '#d8dce4', r: '#b0242c', R: '#701418', G: '#c9a24a' }, put => {
      const cy = 5; put(0, cy, 'G'); put(1, cy, 'k'); put(2, cy, 'G');
      for (let x = 3; x <= 14; x++) { const hw = Math.min(5, Math.round((x - 2) * 0.48)); for (let y = cy - hw; y <= cy + hw; y++) { const rib = (y - cy + 6) % 3 === 0; put(x, y, x === 14 || Math.abs(y - cy) === hw ? 'w' : rib ? 'm' : ((x + y) % 2 ? 'r' : 'R')); } }
    }));
    add('rare', STR('gear.weapon_catalog.ranger.15'), STR('gear.weapon_catalog.ranger.16'), STR('gear.weapon_catalog.ranger.17'), cw(20, 9, 2, 3, { m: '#b8bcc4', w: '#f4f6fa', d: '#6a6e78', t: '#c0303a', T: '#7a1420' }, put => {
      const cy = 3; for (let x = 0; x <= 19; x++) { put(x, cy, x > 16 ? 'w' : 'm'); if (x < 15) put(x, cy + 1, 'd'); } put(2, cy, '.'); put(3, cy, '.');
      for (const [x, y] of [[2, cy + 2], [1, cy + 3], [1, cy + 4], [2, cy + 5], [4, cy + 5], [5, cy + 4], [3, cy + 6]]) put(x, y, (x + y) % 2 ? 't' : 'T');
    }));
    add('unique', STR('gear.weapon_catalog.ranger.18'), STR('gear.weapon_catalog.ranger.19'), STR('gear.weapon_catalog.ranger.20'), cw(18, 13, 4, 6, { h: '#1a1420', H: '#3a2a48', c: '#5a5a6a', C: '#2a2a34', m: '#6a5a8a', w: '#d8c8ff', p: '#a070ff' }, put => {
      const cy = 6; for (let x = 0; x < 9; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (let t = 0; t <= 9; t++) { const x = 9 + Math.round(Math.sin(t * 0.33) * 6), y = cy - 1 - t * 0.55; put(x, Math.round(y), t > 7 ? 'w' : 'm'); put(x - 1, Math.round(y) + 1, 'p'); }
      for (let i = 0; i < 6; i++) { put(3 - (i % 2), cy + 2 + i, i % 2 ? 'c' : 'C'); } put(2, cy + 8, 'm'); put(3, cy + 9, 'm');
    }));
    add('unique', STR('gear.weapon_catalog.ranger.21'), STR('gear.weapon_catalog.ranger.22'), STR('gear.weapon_catalog.ranger.23'), cw(16, 11, 2, 5, { n: '#c8b080', N: '#8a7450', y: '#e85a7a', Y: '#b03050', l: '#ff9ab0', s: '#ffd0dc' }, put => {
      const cy = 5; for (let x = 0; x <= 15; x++) put(x, cy - 1 + (x > 13 ? 0 : 0), x % 3 ? 'n' : 'N');
      disc(put, 9, cy, 4, 4, (x, y, dx, dy, d) => put(x, y, (dx * 2 + dy) % 3 === 0 ? 'Y' : d < 0.3 ? 'l' : (dx - dy) % 4 === 0 ? 'l' : 'y'));
      put(8, cy - 2, 's'); put(7, cy - 3, 's'); put(13, cy + 3, 'y'); put(14, cy + 4, 'Y'); put(15, cy + 4, 'y');
    }));
    add('unique', STR('gear.weapon_catalog.ranger.24'), STR('gear.weapon_catalog.ranger.25'), STR('gear.weapon_catalog.ranger.26'), cw(16, 13, 2, 6, { h: '#2a2a3a', H: '#4a4a6a', s: '#e8eef8', S: '#a8b8d0', k: '#2a2440', K: '#5a4a8a', g: '#9fd2ff' }, put => {
      const cy = 6; for (let x = 0; x < 5; x++) put(x, cy, x % 2 ? 'h' : 'H');
      disc(put, 10, cy, 5, 6, (x, y, dx, dy, d) => { const inner = ((dx + 2.6) ** 2) / 20 + (dy ** 2) / 26; if (inner < 1) return; put(x, y, dy < 0 ? (d > 0.75 ? 'S' : 's') : (d > 0.75 ? 'k' : 'K')); });
      put(5, cy, 'g'); put(4, cy - 1, 'g'); put(4, cy + 1, 'g');
    }));
    add('legend', STR('gear.weapon_catalog.ranger.27'), STR('gear.weapon_catalog.ranger.28'), STR('gear.weapon_catalog.ranger.29'), cw(22, 9, 4, 4, { h: '#1a0a0e', H: '#4a1418', G: '#c9a24a', g: '#ffe08a', i: '#f8f0e0', I: '#d8c8a8', j: '#9a8a6a', J: '#6a5a42', r: '#ff3040', R: '#8a1018', w: '#3a1a2a', W: '#6a2a3a' }, put => {
      const cy = 4; put(0, cy, 'g'); put(1, cy, 'r'); for (let x = 2; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (const sg of [-1, 1]) { put(6, cy + sg, 'w'); put(6, cy + sg * 2, 'W'); put(5, cy + sg * 3, 'w'); put(7, cy + sg, 'G'); }
      put(6, cy, 'G'); put(7, cy, 'r');
      for (let t = 0; t < 14; t++) { const x = 8 + t, hw = t < 8 ? 1 : t < 12 ? 1 : 0, bend = Math.round(t * t / 50);
        for (let y = cy - hw; y <= cy + hw; y++) put(x, y - bend, y === cy - hw ? 'i' : y === cy + hw ? 'J' : (t % 3 === 1 && t < 11 ? 'r' : 'I'));
        if (t % 3 === 0 && t < 11) put(x, cy + hw + 1 - bend, 'j'); }
    }));
    add('legend', STR('gear.weapon_catalog.ranger.30'), STR('gear.weapon_catalog.ranger.31'), STR('gear.weapon_catalog.ranger.32'), cw(24, 11, 6, 5, { h: '#1a1430', H: '#3a2a60', G: '#b8a8ff', g: '#e8e0ff', e: '#ffe060', E: '#1a1020', w: '#ffffff', c: '#c8b8ff', C: '#8a7ae8', D: '#5a4ab8', t: '#7af0ff', T: '#3aa0e0' }, put => {
      const cy = 5; for (let x = 3; x < 8; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (const [x, y, c] of [[2, cy, 'T'], [1, cy, 't'], [0, cy - 1, 'w'], [2, cy - 1, 'T'], [1, cy - 2, 't'], [2, cy + 1, 'T'], [1, cy + 2, 't'], [0, cy + 3, 'w']]) put(x, y, c); // 혼불 꼬리 셋
      for (let y = cy - 2; y <= cy + 2; y++) put(8, y, 'G'); put(8, cy - 3, 'g'); put(8, cy + 3, 'g'); put(9, cy - 3, 'g'); put(9, cy + 3, 'g'); // 작은 고양이 귀
      put(9, cy, 'e'); put(9, cy - 1, 'E'); put(9, cy + 1, 'E');
      for (let t = 0; t < 14; t++) { const x = 10 + t, hw = t < 9 ? 1 : t < 13 ? 1 : 0, bend = Math.round(t * t / 60);
        for (let y = cy - hw; y <= cy + hw; y++) put(x, y - bend, y === cy - hw ? 'w' : y === cy + hw ? 'D' : 'c'); }
    }));
    return W;
  };

  // ================= 마법사 (지팡이)
  WF.mage = H => {
    const { cellWeapon: cw, WEAP } = H, W = [], add = (g, n, l, s, w) => W.push({ grade: g, name: n, look: l, skill: s, w });
    add('common', STR('gear.weapon_catalog.mage.1'), STR('gear.weapon_catalog.mage.2'), '—', WEAP.mage[0]);
    add('rare', STR('gear.weapon_catalog.mage.3'), STR('gear.weapon_catalog.mage.4'), STR('gear.weapon_catalog.mage.5'), cw(28, 11, 5, 5, { b: '#8a6a30', B: '#c9a24a', w: '#f4ecdc', W: '#c8bca8', k: '#2a2020', y: '#ffd060', o: '#ff8a2a', r: '#ff4030', s: '#fff8d8' }, put => {
      const cy = 5; for (let x = 0; x < 7; x++) put(x, cy, x % 2 ? 'b' : 'B'); for (let y = cy - 2; y <= cy + 2; y++) put(7, y, 'B');
      for (let x = 8; x <= 21; x++) for (let y = cy - 2; y <= cy + 2; y++) put(x, y, y === cy - 2 ? 'w' : y === cy + 2 ? 'W' : 'w');
      for (const [x, d] of [[10, 2], [14, 3], [18, 1], [20, 2]]) for (let i = 1; i <= d; i++) put(x, cy + 2 + i, 'w');
      put(22, cy, 'k'); for (const [x, y, c] of [[23, cy, 'y'], [24, cy, 'y'], [25, cy, 'o'], [26, cy, 'r'], [23, cy - 1, 'o'], [24, cy - 1, 'y'], [23, cy + 1, 'o'], [24, cy + 1, 's'], [25, cy - 1, 'r']]) put(x, y, c);
    }));
    add('rare', STR('gear.weapon_catalog.mage.6'), STR('gear.weapon_catalog.mage.7'), STR('gear.weapon_catalog.mage.8'), cw(32, 13, 5, 4, { b: '#8a9a4a', B: '#5a6a2a', r: '#4a4c54', R: '#8a8e98', l: '#d8d8d0', c: '#e83a30', W: '#ffffff' }, put => {
      const cy = 4; for (let x = 0; x <= 30; x++) put(x, cy - (x > 20 ? 1 : 0), x % 6 === 0 ? 'B' : 'b'); put(4, cy + 1, 'r'); put(5, cy + 1, 'R'); put(4, cy + 2, 'r'); put(5, cy + 2, 'r');
      for (let y = cy; y <= cy + 6; y++) put(31, y, 'l'); put(31, cy + 7, 'c'); put(30, cy + 7, 'c'); put(31, cy + 8, 'W'); put(30, cy + 8, 'W'); put(31, cy + 9, 'l');
    }));
    add('rare', STR('gear.weapon_catalog.mage.9'), STR('gear.weapon_catalog.mage.10'), STR('gear.weapon_catalog.mage.11'), cw(28, 13, 5, 6, { h: '#5a3a22', H: '#7a5232', c: '#6ae0ff', C: '#2a8ad0', w: '#e0faff', p: '#b070ff', P: '#6a30b0' }, put => {
      const cy = 6; for (let x = 0; x < 17; x++) put(x, cy, x % 3 ? 'h' : 'H');
      const shard = (x0, y0, len, dy, c1, c2) => { for (let i = 0; i < len; i++) { put(x0 + i, y0 + Math.round(i * dy), i === len - 1 ? 'w' : c1); put(x0 + i, y0 + Math.round(i * dy) + 1, c2); } };
      shard(17, cy, 9, 0, 'c', 'C'); shard(17, cy - 2, 7, -0.45, 'p', 'P'); shard(17, cy + 1, 7, 0.5, 'c', 'C'); shard(18, cy - 1, 5, -0.9, 'c', 'C'); shard(18, cy + 2, 4, 0.9, 'p', 'P');
    }));
    add('rare', STR('gear.weapon_catalog.mage.12'), STR('gear.weapon_catalog.mage.13'), STR('gear.weapon_catalog.mage.14'), cw(30, 13, 5, 6, { h: '#6a4a2a', H: '#8a6a3a', s: '#d8b860', S: '#a8883a', r: '#a03a2a' }, put => {
      const cy = 6; for (let x = 0; x < 19; x++) put(x, cy, x % 4 ? 'h' : 'H'); put(19, cy - 1, 'r'); put(19, cy, 'r'); put(19, cy + 1, 'r');
      for (let x = 20; x <= 29; x++) { const hw = Math.min(5, 1 + Math.round((x - 20) * 0.55)); for (let y = cy - hw; y <= cy + hw; y++) if (x < 29 || (y + x) % 2) put(x, y, (y + x) % 3 ? 's' : 'S'); }
    }));
    add('rare', STR('gear.weapon_catalog.mage.15'), STR('gear.weapon_catalog.mage.16'), STR('gear.weapon_catalog.mage.17'), cw(26, 11, 5, 5, { i: '#e8dcc0', I: '#b8a888', j: '#7a6e58', k: '#0b0a0e', e: '#7aff7a' }, put => {
      const cy = 5; for (let x = 0; x < 17; x++) { put(x, cy, x % 3 === 0 ? 'I' : 'i'); if (x % 3 === 0) { put(x, cy - 1, 'I'); put(x, cy + 1, 'j'); } }
      disc(put, 21, cy - 1, 4, 3, (x, y, dx, dy, d) => put(x, y, d > 0.75 ? 'I' : 'i')); for (let x = 19; x <= 23; x++) put(x, cy + 2, x % 2 ? 'i' : 'j'); put(21, cy + 3, 'j');
      put(20, cy - 1, 'k'); put(22, cy - 1, 'k'); put(20, cy, 'e'); put(22, cy, 'e'); put(21, cy + 1, 'k');
    }));
    add('unique', STR('gear.weapon_catalog.mage.18'), STR('gear.weapon_catalog.mage.19'), STR('gear.weapon_catalog.mage.20'), cw(28, 11, 5, 5, { i: '#4a4c54', I: '#7a7e88', c: '#c87a3a', C: '#8a4a20', e: '#9fe8ff', E: '#ffffff' }, put => {
      const cy = 5; for (let x = 0; x < 22; x++) put(x, cy, 'i'); for (const x of [8, 11, 14, 17]) for (let y = cy - 2; y <= cy + 2; y++) put(x, y, y === cy - 2 ? 'c' : 'C');
      for (let x = 22; x <= 26; x++) { put(x, cy, x === 26 ? 'E' : 'I'); } put(23, cy - 1, 'I'); put(24, cy - 2, 'I'); put(25, cy - 3, 'E'); put(23, cy + 1, 'I'); put(24, cy + 2, 'I'); put(25, cy + 3, 'E');
      put(26, cy - 2, 'e'); put(27, cy - 1, 'e'); put(26, cy + 2, 'e'); put(27, cy + 1, 'e');
    }));
    add('unique', STR('gear.weapon_catalog.mage.21'), STR('gear.weapon_catalog.mage.22'), STR('gear.weapon_catalog.mage.23'), cw(31, 14, 4, 4, { m: '#9aa0a8', l: '#e0e4ea', d: '#5a6068', s: '#e8903a', S: '#c05a1a', g: '#7ab040', w: '#f0f2f4' }, put => {
      const cy = 4; put(0, cy - 1, 'm'); put(0, cy, 'd'); put(0, cy + 1, 'm'); put(1, cy - 2, 'm'); put(1, cy + 2, 'm'); put(2, cy - 2, 'd'); put(2, cy + 2, 'd'); // 자루 끝 걸이 고리
      for (let x = 2; x <= 17; x++) { put(x, cy, x === 3 ? 'd' : 'm'); put(x, cy - 1, x > 3 && x < 17 ? 'l' : '.'); }
      put(17, cy + 1, 'm'); put(18, cy + 1, 'm'); put(18, cy + 2, 'm'); put(19, cy + 2, 'd'); // 아래로 꺾인 목
      const bx = 24, ry = cy + 3; // 그릇: 테두리 + 반구
      for (let x = bx - 6; x <= bx + 6; x++) put(x, ry, Math.abs(x - bx) === 6 ? 'm' : 'l');
      for (let dy = 1; dy <= 6; dy++) { const hw = Math.round(Math.sqrt(36 - dy * dy * 0.9)); for (let dx = -hw; dx <= hw; dx++) put(bx + dx, ry + dy, Math.abs(dx) === hw || dy === 6 ? 'd' : dx < -2 && dy < 4 ? 'l' : 'm'); }
      for (let x = bx - 5; x <= bx + 5; x++) put(x, ry - 1, (x % 4 === 0) ? 'g' : (x % 3 === 0 ? 'S' : 's')); put(bx - 2, ry - 2, 's'); put(bx + 1, ry - 2, 'S'); put(bx + 3, ry - 2, 's'); // 넘칠 듯한 수프
      put(bx - 3, ry - 4, 'w'); put(bx - 2, ry - 5, 'w'); put(bx + 1, ry - 4, 'w'); put(bx + 2, ry - 6, 'w'); put(bx + 4, ry - 5, 'w'); // 김
    }));
    add('unique', STR('gear.weapon_catalog.mage.24'), STR('gear.weapon_catalog.mage.25'), STR('gear.weapon_catalog.mage.26'), cw(28, 13, 5, 6, { h: '#3a2430', H: '#5a3a4a', G: '#c9a24a', g: '#ffe08a', m: '#a8c8e8', M: '#6a8ab0', w: '#f0faff' }, put => {
      const cy = 6; for (let x = 0; x < 17; x++) put(x, cy, x % 4 ? 'h' : 'G');
      disc(put, 22, cy, 5, 5, (x, y, dx, dy, d) => put(x, y, d > 0.68 ? (d > 0.86 ? 'G' : 'g') : (dx + dy < -2 ? 'w' : dx - dy > 2 ? 'M' : 'm')));
      put(20, cy - 2, 'w'); put(21, cy - 3, 'w'); put(19, cy - 1, 'w');
    }));
    add('legend', STR('gear.weapon_catalog.mage.27'), STR('gear.weapon_catalog.mage.28'), STR('gear.weapon_catalog.mage.29'), cw(34, 17, 5, 8, { h: '#c9a24a', H: '#ffe08a', G: '#8a6420', K: '#2a2628', m: '#4a4246', r: '#ff4030', y: '#ffd060', o: '#ff8a2a', c: '#ffe08a', C: '#c9952a', s: '#fff4c0' }, put => {
      const cy = 8; for (let x = 0; x < 20; x++) put(x, cy, x % 5 === 0 ? 'G' : x % 2 ? 'h' : 'H');
      for (let y = cy - 3; y <= cy + 3; y++) put(20, y, 'C'); put(21, cy - 3, 'c'); put(21, cy + 3, 'c');
      disc(put, 26, cy, 5, 5, (x, y, dx, dy, d) => put(x, y, d < 0.15 ? 'y' : d < 0.35 ? 'o' : d < 0.55 ? ((dx + dy) % 2 ? 'r' : 'm') : (dx * 3 + dy) % 5 === 0 ? 'r' : d > 0.85 ? 'K' : 'm'));
      for (const sg of [-1, 1]) { for (let i = 0; i < 6; i++) put(21 + Math.round(i * 0.6), cy + sg * (6 + Math.round(Math.sin(i * 0.5) * 2)), i > 3 ? 's' : 'c'); put(24, cy + sg * 7, 'c'); }
      for (const [x, y] of [[32, cy], [26, cy - 6], [26, cy + 6], [31, cy - 4], [31, cy + 4]]) put(x, y, 's');
    }));
    add('legend', STR('gear.weapon_catalog.mage.30'), STR('gear.weapon_catalog.mage.31'), STR('gear.weapon_catalog.mage.32'), cw(34, 17, 5, 8, { h: '#2a1a3a', H: '#4a2a5a', G: '#ffd34d', g: '#fff2b0', Y: '#c9952a', w: '#d8f0ff', W: '#ffffff', s: '#ffd080', S: '#e0a040', b: '#5a8ac0' }, put => {
      const cy = 8; for (let x = 0; x < 20; x++) put(x, cy, x % 4 ? 'h' : 'G');
      disc(put, 26, cy, 7, 7, (x, y, dx, dy, d) => { if (d > 0.78 && d <= 1) put(x, y, (Math.round(Math.atan2(dy, dx) * 4) % 2) ? 'G' : 'Y'); });
      for (let dy = -5; dy <= 5; dy++) { const hw = Math.max(0, Math.abs(dy) - 1); for (let dx = -hw; dx <= hw; dx++) put(26 + dx, cy + dy, Math.abs(dy) === 5 ? 'G' : (dy < 0 && Math.abs(dy) < 4) ? (dx === 0 || Math.abs(dy) > 2 ? 's' : 'w') : dy > 1 && dy < 4 ? 'w' : dy >= 4 ? 'S' : 'w'); put(26 - hw - 1, cy + dy, 'Y'); put(26 + hw + 1, cy + dy, 'Y'); }
      for (let dx = -5; dx <= 5; dx++) { put(26 + dx, cy - 6, 'G'); put(26 + dx, cy + 6, 'G'); } put(26, cy, 's'); put(25, cy - 3, 'W');
    }));
    return W;
  };

  // ================= 사제 (메이스)
  WF.priest = H => {
    const { cellWeapon: cw, WEAP } = H, W = [], add = (g, n, l, s, w) => W.push({ grade: g, name: n, look: l, skill: s, w });
    add('common', STR('gear.weapon_catalog.priest.1'), STR('gear.weapon_catalog.priest.2'), '—', WEAP.priest[0]);
    add('rare', STR('gear.weapon_catalog.priest.3'), STR('gear.weapon_catalog.priest.4'), STR('gear.weapon_catalog.priest.5'), cw(21, 11, 2, 5, { h: '#6b4a2a', G: '#c9a24a', g: '#ffe08a', c: '#8a8a94', b: '#a07030', B: '#5a3a14', e: '#ff8a2a', s: '#c8c0b8' }, put => {
      const cy = 5; for (let x = 0; x < 8; x++) put(x, cy, x === 0 || x === 7 ? 'G' : 'h'); for (let x = 8; x < 12; x++) put(x, cy, x % 2 ? 'c' : '.');
      disc(put, 16, cy, 4, 4, (x, y, dx, dy, d) => put(x, y, dy === -3 ? 'g' : (d < 0.5 && (dx + dy) % 2 === 0) ? 'e' : d > 0.7 ? 'B' : 'b')); put(16, cy - 5, 'G'); put(20, cy, 's'); put(20, cy - 2, 's');
    }));
    add('rare', STR('gear.weapon_catalog.priest.6'), STR('gear.weapon_catalog.priest.7'), STR('gear.weapon_catalog.priest.8'), cw(20, 11, 2, 5, { k: '#2a2628', K: '#1a1618', m: '#4a4448', l: '#8a8288', h: '#5a3a22' }, put => {
      const cy = 5; for (let x = 0; x < 9; x++) put(x, cy, x < 7 ? 'h' : 'k');
      disc(put, 14, cy, 5, 5, (x, y, dx, dy, d) => put(x, y, d > 0.78 ? (dx + dy < 0 ? 'l' : 'k') : d > 0.6 ? 'K' : 'm')); put(12, cy - 2, 'l'); put(13, cy - 3, 'l');
    }));
    add('rare', STR('gear.weapon_catalog.priest.9'), STR('gear.weapon_catalog.priest.10'), STR('gear.weapon_catalog.priest.11'), cw(27, 15, 1, 8, { m: '#b8bcc4', l: '#eef2f6', d: '#6a6e78', D: '#4a4e58', w: '#9fe8ff', W: '#ffffff', G: '#e8c060' }, put => {
      const cy = 8; for (let y = cy - 2; y <= cy + 2; y++) put(1, y, 'm'); put(2, cy - 3, 'm'); put(3, cy - 3, 'm'); put(4, cy - 3, 'd'); put(2, cy + 3, 'm'); put(3, cy + 3, 'm'); put(4, cy + 3, 'd'); // 뒤 손잡이 고리
      for (let x = 5; x <= 14; x++) for (let y = cy - 4; y <= cy + 4; y++) { if ((x === 5 || x === 14) && Math.abs(y - cy) === 4) continue; put(x, y, y === cy - 4 ? 'l' : y === cy + 4 || x === 14 ? 'd' : x === 5 ? 'l' : 'm'); }
      for (let x = 7; x <= 12; x++) put(x, cy - 5, x === 7 || x === 12 ? 'd' : 'l'); // 뚜껑
      for (let y = cy - 2; y <= cy + 2; y++) put(9, y, 'G'); put(8, cy - 1, 'G'); put(10, cy - 1, 'G'); // 금 성호
      for (let i = 0; i < 8; i++) { put(15 + i, cy + 2 - i, 'm'); put(15 + i, cy + 3 - i, 'D'); } // 길게 뻗은 꼭지
      for (let k = -2; k <= 2; k++) { put(23 + (k > 0 ? 1 : 0), cy - 6 + k, k === 0 ? 'l' : 'm'); put(24 + (k > 0 ? 1 : 0), cy - 6 + k, 'd'); } put(22, cy - 7, 'm'); put(23, cy - 5, 'm'); // 해바라기 꼭지
      put(26, cy - 8, 'w'); put(26, cy - 5, 'W'); put(26, cy - 2, 'w'); // 물방울
    }));
    add('rare', STR('gear.weapon_catalog.priest.12'), STR('gear.weapon_catalog.priest.13'), STR('gear.weapon_catalog.priest.14'), cw(21, 9, 4, 4, { g: '#5ab040', G: '#2a7a20', o: '#f08a2a', O: '#c05a10', y: '#ffb060' }, put => {
      const cy = 4; for (const [x, y] of [[0, cy - 3], [1, cy - 2], [2, cy - 1], [0, cy + 3], [1, cy + 2], [2, cy + 1], [1, cy], [2, cy], [3, cy], [0, cy]]) put(x, y, (x + y) % 2 ? 'g' : 'G');
      for (let x = 4; x <= 20; x++) { const hw = x < 15 ? 2 : x < 19 ? 1 : 0; for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'y' : y === cy + hw ? 'O' : 'o'); if (x % 4 === 2 && hw) put(x, cy, 'O'); }
    }));
    add('rare', STR('gear.weapon_catalog.priest.15'), STR('gear.weapon_catalog.priest.16'), STR('gear.weapon_catalog.priest.17'), cw(20, 13, 2, 6, { h: '#6b4a2a', G: '#8a8a94', b: '#b08038', B: '#6a4818', Y: '#e8c070', k: '#3a2810' }, put => {
      const cy = 6; for (let x = 0; x < 12; x++) put(x, cy, x === 0 ? 'G' : 'h');
      for (let x = 12; x <= 18; x++) { const hw = 2 + Math.round((x - 12) * 0.55); for (let y = cy - hw; y <= cy + hw; y++) put(x, y, x === 18 ? 'B' : y === cy - hw ? 'Y' : y === cy + hw ? 'B' : 'b'); } put(19, cy, 'k');
    }));
    add('unique', STR('gear.weapon_catalog.priest.18'), STR('gear.weapon_catalog.priest.19'), STR('gear.weapon_catalog.priest.20'), cw(23, 13, 2, 6, { h: '#6b4a2a', G: '#c9a24a', g: '#ffe08a', Y: '#8a6420', c: '#8a8a94', r: '#c0303a', w: '#fff8e0' }, put => {
      const cy = 6; for (let x = 0; x < 9; x++) put(x, cy, x === 0 || x === 8 ? 'G' : 'h'); for (let x = 9; x < 13; x++) put(x, cy, x % 2 ? 'c' : '.');
      for (let x = 13; x <= 20; x++) for (let y = cy - 2; y <= cy + 3; y++) put(x, y, y === cy + 3 ? 'Y' : x === 13 || x === 20 ? 'G' : 'g'); for (let i = 0; i < 4; i++) { put(13 + i, cy - 3 - i, 'G'); put(20 - i, cy - 3 - i, 'G'); }
      put(16, cy - 6, 'g'); put(17, cy - 6, 'g'); put(16, cy, 'r'); put(17, cy, 'r'); put(16, cy - 1, 'r'); put(17, cy + 1, 'r'); put(15, cy, 'r'); put(18, cy, 'r'); put(16, cy + 2, 'w');
    }));
    add('unique', STR('gear.weapon_catalog.priest.21'), STR('gear.weapon_catalog.priest.22'), STR('gear.weapon_catalog.priest.23'), cw(26, 9, 2, 4, { h: '#3a1a14', H: '#5a2a20', G: '#8a8a94', l: '#7a3a24', L: '#a0503a', t: '#d8d0c0' }, put => {
      const cy = 4; for (let x = 0; x < 7; x++) put(x, cy, x === 0 ? 'G' : x % 2 ? 'h' : 'H');
      for (let x = 7; x <= 25; x++) { const y = cy + Math.round(Math.sin((x - 7) * 0.5) * 2.5); put(x, y, x % 2 ? 'l' : 'L'); if (x % 3 === 0) put(x, y - 1, 't'); }
    }));
    add('unique', STR('gear.weapon_catalog.priest.24'), STR('gear.weapon_catalog.priest.25'), STR('gear.weapon_catalog.priest.26'), cw(21, 13, 2, 6, { h: '#8a6034', H: '#5a3a1e', w: '#a0743e', W: '#7a5228', r: '#fff8f0', R: '#e0d8d0', p: '#f0a0b0' }, put => {
      const cy = 6; for (let x = 0; x < 12; x++) put(x, cy, x % 3 ? 'h' : 'H');
      for (let x = 12; x <= 19; x++) for (let y = cy - 5; y <= cy + 5; y++) put(x, y, x === 12 || x === 19 ? 'W' : (y === cy - 5 ? 'w' : (x + y) % 5 === 0 ? 'W' : 'w'));
      disc(put, 20, cy + 1, 1, 3, (x, y) => put(x, y, 'r')); put(19, cy + 3, 'r'); put(19, cy + 4, 'R'); put(20, cy - 2, 'p');
    }));
    add('legend', STR('gear.weapon_catalog.priest.27'), STR('gear.weapon_catalog.priest.28'), STR('gear.weapon_catalog.priest.29'), cw(31, 19, 3, 9, { h: '#8a6a20', G: '#ffe08a', Y: '#c9952a', m: '#ffd34d', l: '#fffbe6', d: '#a8781a', u: '#ff6a2a', U: '#ffb040', a: '#fff8c0', f: '#ffffff', F: '#ffe8b0', E: '#d8b060' }, put => {
      const cy = 9, hx = 24;
      for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; if (a % 2) continue; put(Math.round(hx + Math.cos(an) * 6), Math.round(cy + Math.sin(an) * 6), 'a'); } // 빛 고리
      put(0, cy, 'G'); for (let x = 1; x < 18; x++) put(x, cy, x % 4 === 0 ? 'G' : x < 6 ? (x % 2 ? 'Y' : 'h') : 'h'); // 자루 (손잡이 감김)
      for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j <= Math.min(i, 5 - Math.floor(i / 2)); j++) put(21 - i + j, cy + sg * (2 + i), j === 0 ? 'E' : (i + j) % 2 ? 'F' : 'f'); // 날개
      for (let y = cy - 2; y <= cy + 2; y++) put(19, y, 'Y'); put(20, cy, 'G');
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const d = Math.hypot(dx, dy); if (d > 3.4) continue; put(hx + dx, cy + dy, d > 2.6 ? (dx + dy > 0 ? 'd' : 'G') : dx + dy < -2 ? 'l' : 'm'); }
      put(hx, cy, 'u'); put(hx - 1, cy, 'U'); put(hx, cy - 1, 'U'); put(hx - 1, cy - 1, 'f'); // 태양 보석
      put(hx + 4, cy, 'G'); put(hx + 5, cy, 'l'); put(hx, cy - 4, 'G'); put(hx, cy + 4, 'd'); // 가시
    }));
    add('legend', STR('gear.weapon_catalog.priest.30'), STR('gear.weapon_catalog.priest.31'), STR('gear.weapon_catalog.priest.32'), cw(38, 19, 3, 9, { h: '#e8e0cc', H: '#c8bca0', G: '#ffd34d', Y: '#c9952a', f: '#ffffff', F: '#d8e4f0', E: '#a8bcd0', s: '#fffbe6', S: '#ffe08a', r: '#e02a2a', R: '#8a1020' }, put => {
      const cy = 9; put(0, cy, 'G'); for (let x = 1; x < 24; x++) put(x, cy, x % 5 === 0 ? 'G' : x % 2 ? 'h' : 'H');
      for (const sg of [-1, 1]) { for (let i = 0; i < 8; i++) for (let j = 0; j <= Math.min(i, 7 - Math.floor(i / 2)); j++) put(22 - i + j, cy + sg * (2 + i), j === 0 ? 'E' : (i + j) % 2 ? 'F' : 'f'); for (let i = 0; i < 4; i++) put(15 - i, cy + sg * (6 + i), 'E'); } // 겹깃 날개
      for (let y = cy - 3; y <= cy + 3; y++) put(24, y, Math.abs(y - cy) === 3 ? 'Y' : 'G'); put(25, cy, 'r'); put(25, cy - 1, 'G'); put(25, cy + 1, 'G'); // 십자 코등이
      put(23, cy + 1, 'r'); put(22, cy + 2, 'r'); put(23, cy + 3, 'R'); put(22, cy + 4, 'r'); put(21, cy + 5, 'R'); // 리본
      const prof = [1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1, 0]; prof.forEach((hw, t) => { const x = 26 + t; for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy ? (t < 9 ? 'f' : 's') : y < cy ? (y === cy - hw ? 's' : 'S') : (y === cy + hw ? 'Y' : 'S')); }); // 잎사귀 창날 + 빛 홈
    }));
    return W;
  };

  // ================= 거너 (총)
  WF.gunner = H => {
    const { cellWeapon: cw, WEAP } = H, W = [], add = (g, n, l, s, w) => W.push({ grade: g, name: n, look: l, skill: s, w });
    const stock = (put, cy, c1, c2) => { for (let x = 0; x < 6; x++) { put(x, cy - 1, c1); put(x, cy, c1); put(x, cy + 1, c2); } for (let x = 6; x < 11; x++) put(x, cy, c1); };
    add('common', STR('gear.weapon_catalog.gunner.1'), STR('gear.weapon_catalog.gunner.2'), '—', WEAP.gunner[0]);
    add('rare', STR('gear.weapon_catalog.gunner.3'), STR('gear.weapon_catalog.gunner.4'), STR('gear.weapon_catalog.gunner.5'), cw(26, 9, 6, 4, { s: '#6b4a2a', S: '#4a3020', b: '#b08038', B: '#e0b860', k: '#3a2810' }, put => {
      const cy = 4; stock(put, cy, 's', 'S'); for (let x = 7; x < 20; x++) put(x, cy - 1, x % 5 === 0 ? 'B' : 'b');
      for (let x = 20; x <= 25; x++) { const hw = Math.round((x - 19) * 0.6); for (let y = cy - 1 - hw; y <= cy - 1 + hw; y++) put(x, y, x === 25 ? 'k' : y === cy - 1 - hw ? 'B' : 'b'); }
    }));
    add('rare', STR('gear.weapon_catalog.gunner.6'), STR('gear.weapon_catalog.gunner.7'), STR('gear.weapon_catalog.gunner.8'), cw(33, 9, 6, 4, { s: '#5a4a3a', S: '#3a2e24', b: '#5a5e68', m: '#a8acb4', w: '#e8ecf0', r: '#c8b080', R: '#8a7450' }, put => {
      const cy = 4; stock(put, cy, 's', 'S'); for (let x = 7; x < 22; x++) { put(x, cy - 1, 'b'); put(x, cy - 2, x % 4 ? 'b' : 'm'); }
      for (let x = 22; x <= 28; x++) put(x, cy - 1, 'm'); for (const [x, y] of [[29, cy - 1], [30, cy - 1], [31, cy - 1], [32, cy - 1], [29, cy - 3], [29, cy + 1], [30, cy - 2], [30, cy], [31, cy - 1]]) put(x, y, 'w');
      for (const [x, y] of [[12, cy + 1], [13, cy + 2], [14, cy + 2], [15, cy + 1], [11, cy + 2], [16, cy + 2]]) put(x, y, (x + y) % 2 ? 'r' : 'R');
    }));
    W[W.length - 1].wEmpty = cw(33, 9, 6, 4, { s: '#5a4a3a', S: '#3a2e24', b: '#5a5e68', m: '#a8acb4', w: '#e8ecf0', r: '#c8b080', R: '#8a7450' }, put => { // 작살을 쏜 뒤: 총구 밖으로 나온 작살대·촉이 없는 모습
      const cy = 4; stock(put, cy, 's', 'S'); for (let x = 7; x < 22; x++) { put(x, cy - 1, 'b'); put(x, cy - 2, x % 4 ? 'b' : 'm'); }
      for (const [x, y] of [[12, cy + 1], [13, cy + 2], [14, cy + 2], [15, cy + 1], [11, cy + 2], [16, cy + 2]]) put(x, y, (x + y) % 2 ? 'r' : 'R');
    });
    add('rare', STR('gear.weapon_catalog.gunner.9'), STR('gear.weapon_catalog.gunner.10'), STR('gear.weapon_catalog.gunner.11'), cw(28, 9, 6, 5, { s: '#7a5232', S: '#4a3020', b: '#8d9097', B: '#6a6a70', y: '#f0c838', Y: '#c09018', o: '#f08a2a', k: '#0b0a0e' }, put => {
      const cy = 5; stock(put, cy, 's', 'S'); for (let x = 7; x < 27; x++) put(x, cy - 1, x % 6 === 0 ? 'B' : 'b');
      disc(put, 3, cy - 3, 2, 1, (x, y) => put(x, y, 'y')); put(5, cy - 4, 'y'); put(5, cy - 5, 'y'); put(6, cy - 5, 'o'); put(5, cy - 5, 'k'); put(1, cy - 3, 'Y');
    }));
    add('rare', STR('gear.weapon_catalog.gunner.12'), STR('gear.weapon_catalog.gunner.13'), STR('gear.weapon_catalog.gunner.14'), cw(38, 7, 6, 3, { s: '#5a3a22', S: '#3a2414', b: '#6a6e78', B: '#c9a24a', l: '#a8acb4' }, put => {
      const cy = 3; stock(put, cy, 's', 'S'); for (let x = 7; x < 38; x++) put(x, cy - 1, x % 9 === 0 ? 'B' : 'b'); for (let x = 9; x < 30; x++) if (x % 2) put(x, cy - 2, 'l');
    }));
    add('rare', STR('gear.weapon_catalog.gunner.15'), STR('gear.weapon_catalog.gunner.16'), STR('gear.weapon_catalog.gunner.17'), cw(16, 8, 3, 4, { s: '#6b4a2a', S: '#4a3020', b: '#8d9097', B: '#4a4e58', c: '#b8bcc4', G: '#c9a24a' }, put => {
      const cy = 4; for (const [x, y] of [[0, cy + 2], [1, cy + 2], [1, cy + 1], [2, cy + 1], [2, cy], [3, cy], [0, cy + 3], [1, cy + 3]]) put(x, y, (x + y) % 2 ? 's' : 'S');
      for (let x = 4; x <= 7; x++) for (let y = cy - 2; y <= cy; y++) put(x, y, y === cy - 2 ? 'c' : 'B'); put(5, cy - 1, 'G'); for (let x = 8; x <= 15; x++) put(x, cy - 1, 'b'); put(15, cy - 2, 'B'); put(4, cy + 1, 'B');
    }));
    add('unique', STR('gear.weapon_catalog.gunner.18'), STR('gear.weapon_catalog.gunner.19'), STR('gear.weapon_catalog.gunner.20'), cw(29, 11, 6, 5, { b: '#b08038', B: '#6a4818', Y: '#e8c070', k: '#2a1a0a', r: '#c8b080' }, put => {
      const cy = 5; for (let x = 0; x <= 27; x++) { const hw = x < 3 ? 2 : x < 24 ? 3 : 4; for (let y = cy - hw; y <= cy + hw - 1; y++) put(x, y, y === cy - hw ? 'Y' : y === cy + hw - 1 ? 'B' : x % 7 === 3 ? 'Y' : 'b'); }
      for (let y = cy - 3; y <= cy + 2; y++) put(28, y, 'k'); put(0, cy, 'B'); put(-0 + 1, cy + 2, 'r'); for (let x = 4; x < 9; x++) put(x, cy + 3, 'r');
    }));
    add('unique', STR('gear.weapon_catalog.gunner.21'), STR('gear.weapon_catalog.gunner.22'), STR('gear.weapon_catalog.gunner.23'), cw(30, 13, 6, 6, { s: '#6b4a2a', S: '#4a3020', b: '#4a7a8a', B: '#2a4a58', y: '#f0d050', Y: '#c0a020', w: '#fff8e0', k: '#0b0a0e', p: '#e8b030' }, put => {
      const cy = 6; stock(put, cy, 's', 'S'); for (let x = 7; x < 22; x++) for (let y = cy - 3; y <= cy - 1; y++) put(x, y, y === cy - 3 ? 'b' : x % 5 === 0 ? 'B' : 'b');
      disc(put, 25, cy - 2, 4, 4, (x, y, dx, dy, d) => put(x, y, dy > 1 ? 'w' : d > 0.75 ? 'Y' : 'y')); for (const [x, y] of [[25, cy - 7], [29, cy - 2], [28, cy - 5], [28, cy + 1], [22, cy - 5], [25, cy + 3]]) put(x, y, 'p');
      put(26, cy - 3, 'k'); put(27, cy - 3, 'w'); put(28, cy - 1, 'k');
    }));
    add('unique', STR('gear.weapon_catalog.gunner.24'), STR('gear.weapon_catalog.gunner.25'), STR('gear.weapon_catalog.gunner.26'), cw(29, 9, 6, 5, { s: '#3a2a1a', S: '#22180e', b: '#5a5a5a', B: '#8a6420', c: '#8a7a5a', e: '#ff4030', y: '#ffd060' }, put => {
      const cy = 5; stock(put, cy, 's', 'S'); for (let x = 7; x < 28; x++) put(x, cy - 1, x % 7 === 0 ? 'B' : 'b');
      for (const [x, y] of [[8, cy - 2], [9, cy - 3], [10, cy - 3], [11, cy - 4], [12, cy - 4], [13, cy - 3]]) put(x, y, 'c'); put(14, cy - 3, 'e'); put(14, cy - 4, 'y');
    }));
    add('legend', STR('gear.weapon_catalog.gunner.27'), STR('gear.weapon_catalog.gunner.28'), STR('gear.weapon_catalog.gunner.29'), cw(42, 13, 9, 6, { s: '#2a1e22', S: '#140e10', n: '#c8ccd4', b: '#2e322e', B: '#c8c0a8', i: '#ece8e0', I: '#9a948a', g: '#7aff9a', G: '#2a9a4a', k: '#0b0a0e', m: '#a8acb4', w: '#eef2f6' }, put => {
      const cy = 6;
      for (let x = 0; x < 9; x++) { const hw = x < 1 ? 1 : x < 3 ? 2 : x < 6 ? 3 : 2; for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw || y === cy + hw || x === 0 ? 'S' : 's'); }
      put(4, cy - 1, 'n'); put(4, cy, 'n'); put(4, cy + 1, 'n'); put(3, cy, 'n'); put(5, cy, 'n'); put(1, cy - 2, 'n'); put(1, cy + 2, 'n'); put(7, cy - 2, 'n'); put(7, cy + 2, 'n');
      for (let x = 9; x < 15; x++) { put(x, cy, 's'); put(x, cy + 1, x < 12 ? 's' : '.'); }
      for (let x = 10; x < 38; x++) { put(x, cy - 1, x % 7 === 3 ? 'B' : 'b'); put(x, cy - 2, x % 7 === 3 ? 'B' : (x > 15 && x < 34 && x % 3 === 0) ? 'g' : 'b'); if (x > 16 && x < 33 && x % 3 === 1) put(x, cy - 3, 'G'); }
      put(38, cy - 1, 'B'); put(38, cy - 2, 'B'); put(37, cy - 3, 'B');
      for (const [x, y, c] of [[12, cy - 4, 'i'], [13, cy - 4, 'i'], [14, cy - 4, 'i'], [12, cy - 3, 'k'], [13, cy - 3, 'i'], [14, cy - 3, 'k'], [13, cy - 5, 'I'], [12, cy - 5, 'I'], [14, cy - 5, 'I'], [13, cy - 2, 'I']]) put(x, y, c);
      for (let i = 0; i < 6; i++) { put(33 + i, cy + Math.round(i * 0.8), i > 3 ? 'w' : 'm'); put(33 + i, cy + 1 + Math.round(i * 0.8), i > 4 ? '.' : 'I'); } put(39, cy + 4, 'w'); put(32, cy, 'k');
    }));
    add('legend', STR('gear.weapon_catalog.gunner.30'), STR('gear.weapon_catalog.gunner.31'), STR('gear.weapon_catalog.gunner.32'), cw(36, 13, 8, 6, { v: '#8a1420', V: '#5a0a10', G: '#ffd34d', g: '#fff2b0', Y: '#c9952a', b: '#4a3e2a', m: '#d8c890', r: '#ff3020' }, put => {
      const cy = 6; for (let x = 0; x < 8; x++) { const hw = x < 3 ? 2 : 1; for (let y = cy - hw + 1; y <= cy + hw; y++) put(x, y, x === 0 || y === cy + hw ? 'G' : 'v'); }
      for (let x = 8; x < 12; x++) put(x, cy, 'G');
      disc(put, 15, cy - 1, 3, 3, (x, y, dx, dy, d) => put(x, y, d > 0.7 ? 'Y' : ((dx + 3 + (dy + 3) * 7) % 3 === 0 ? 'b' : 'G')));
      for (let x = 19; x < 35; x++) { put(x, cy - 1, x % 5 === 0 ? 'G' : 'm'); put(x, cy - 2, x % 5 === 0 ? 'G' : 'Y'); } put(35, cy - 2, 'G'); put(35, cy - 1, 'G');
      for (const [x, y, c] of [[14, cy - 5, 'G'], [15, cy - 6, 'g'], [16, cy - 5, 'G'], [13, cy - 6, 'g'], [17, cy - 6, 'g'], [15, cy - 5, 'r']]) put(x, y, c);
    }));
    return W;
  };
})();


  // ================================================================ v2.20 직업별 커먼 무기 3종 추가 (기술 없음 · 도트와 능력치만 다름) — 도감 번호 11~13
  // st.val = 공격력 범위, st.opts = 고정 옵션 (랜덤 옵션 대신)
  const COMMON_EXTRA = (() => {
    const cw = cellWeapon, E = {};
    const grip = (put, x0, x1, cy, a = 'h', b = 'H') => { for (let x = x0; x <= x1; x++) put(x, cy, x % 2 ? a : b); };
    E.knight = [
      { name: STR('gear.weapon_catalog.top.1'), look: STR('gear.weapon_catalog.top.2'), st: { val: [10, 11], opts: [] }, w: cw(34, 11, 3, 5, {
        G: '#5a5e66', g: '#8a8e96', h: '#3a2a1c', H: '#6a4e34', m: '#868c94', l: '#b4bac2', w: '#e2e6ea', d: '#4a5058', D: '#686e76',
      }, put => {
        const cy = 5; put(0, cy, 'g'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G'); put(1, cy, 'G'); grip(put, 2, 5, cy);
        for (let y = 1; y <= 9; y++) put(6, y, 'G'); put(5, 0, 'g'); put(5, 10, 'g'); put(6, 0, 'G'); put(6, 10, 'G'); for (let y = 3; y <= 7; y++) put(7, y, 'G');
        for (let t = 0; t < 26; t++) { const x = 8 + t, hw = t < 20 ? 3 : t < 23 ? 2 : t < 25 ? 1 : 0;
          for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'l' : y === cy + hw && hw ? 'd' : y === cy && hw === 3 && t > 1 && t < 17 ? 'D' : 'm');
          if (t > 3 && t < 22 && hw >= 2) put(x, cy - hw + 1, t % 5 === 2 ? 'w' : 'm'); if (t === 25) put(x, cy, 'w'); }
      }) },
      { name: STR('gear.weapon_catalog.top.3'), look: STR('gear.weapon_catalog.top.4'), st: { val: [7, 8], opts: [{ k: 'critDmg', v: 12 }] }, w: cw(31, 12, 3, 5, {
        G: '#7a5a2a', g: '#b08a48', h: '#2a2018', H: '#4a3a2a', m: '#9aa0a8', l: '#c4c9d0', w: '#eef0f3', d: '#50565e',
      }, put => {
        const cy = 5; put(0, cy, 'g'); put(1, cy, 'G'); grip(put, 2, 5, cy);
        for (let y = cy - 2; y <= cy + 2; y++) put(6, y, 'G'); put(7, cy - 1, 'g'); put(7, cy, 'G'); put(7, cy + 1, 'G');
        for (let t = 0; t < 21; t++) { const x = 8 + t, top = cy - 1 + (t > 16 ? t - 16 : 0), bot = cy + 1 + Math.min(4, Math.floor(t / 4)) - (t > 17 ? (t - 17) * 2 : 0);
          for (let y = top; y <= bot; y++) put(x, y, y === top ? 'd' : y === bot ? 'w' : y === bot - 1 ? 'l' : 'm'); }
      }) },
      { name: STR('gear.weapon_catalog.top.5'), look: STR('gear.weapon_catalog.top.6'), st: { val: [6, 7], opts: [{ k: 'spd', v: 6 }] }, w: cw(34, 9, 3, 4, {
        G: '#6a6e78', g: '#a8acb4', h: '#2a3448', H: '#4a5a78', m: '#a0a6ae', l: '#cdd2d8', w: '#f4f6f8', d: '#5a6068',
      }, put => {
        const cy = 4; put(0, cy, 'g'); put(1, cy, 'G'); grip(put, 2, 6, cy);
        for (let y = cy - 3; y <= cy + 3; y++) put(7, y, Math.abs(y - cy) === 3 ? 'g' : 'G'); put(8, cy, 'G');
        for (let t = 0; t < 25; t++) { const x = 9 + t, hw = t < 22 ? 1 : 0;
          for (let y = cy - hw; y <= cy + hw; y++) put(x, y, hw === 0 ? 'w' : y === cy - 1 ? 'l' : y === cy + 1 ? 'd' : t % 6 === 3 ? 'w' : 'm'); }
      }) },
    ];
    E.ranger = [
      { name: STR('gear.weapon_catalog.top.7'), look: STR('gear.weapon_catalog.top.8'), st: { val: [9, 10], opts: [] }, w: cw(15, 7, 2, 4, {
        b: '#e8dcc0', B: '#b8a888', G: '#6a6a70', m: '#9aa0a8', l: '#c8ccd4', w: '#f0f2f6',
      }, put => {
        const cy = 4; put(0, cy, 'B'); put(0, cy - 1, 'b'); put(0, cy + 1, 'B'); for (let x = 1; x < 5; x++) put(x, cy, x % 2 ? 'b' : 'B');
        for (let y = cy - 1; y <= cy + 1; y++) put(5, y, 'G');
        for (let x = 6; x < 14; x++) { put(x, cy - 1, x > 11 ? 'w' : 'l'); if (x < 13) put(x, cy, x === 12 ? 'w' : 'm'); } put(14, cy - 1, 'w');
      }) },
      { name: STR('gear.weapon_catalog.top.9'), look: STR('gear.weapon_catalog.top.10'), st: { val: [7, 8], opts: [{ k: 'crit', v: 4 }] }, w: cw(15, 8, 2, 4, {
        h: '#3a2418', H: '#5a3a24', G: '#7a5a2a', m: '#8d939b', l: '#bcc1c8', w: '#eceef2', d: '#4e545c',
      }, put => {
        const cy = 4; put(0, cy, 'G'); grip(put, 1, 3, cy); for (let y = cy - 1; y <= cy + 1; y++) put(4, y, 'G');
        for (let x = 5; x < 14; x++) { put(x, cy - 1, 'l'); put(x, cy, x > 11 ? 'w' : 'm'); if (x < 12) put(x, cy + 1, x === 11 ? 'w' : 'm'); if (x % 2 === 0 && x < 12) put(x, cy - 2, 'd'); }
        put(14, cy - 1, 'w');
      }) },
      { name: STR('gear.weapon_catalog.top.11'), look: STR('gear.weapon_catalog.top.12'), st: { val: [6, 7], opts: [{ k: 'spd', v: 7 }] }, w: cw(17, 7, 2, 3, {
        h: '#1a1a22', H: '#34343e', G: '#a8acb4', g: '#d8dce2', m: '#b0b6be', w: '#ffffff',
      }, put => {
        const cy = 3; put(0, cy, 'g'); grip(put, 1, 4, cy); put(5, cy - 2, 'g'); put(5, cy - 1, 'G'); put(5, cy, 'G'); put(5, cy + 1, 'G'); put(5, cy + 2, 'g');
        for (let x = 6; x < 17; x++) put(x, cy, x > 14 ? 'w' : x % 3 === 0 ? 'w' : 'm');
      }) },
    ];
    E.mage = [
      { name: STR('gear.weapon_catalog.top.13'), look: STR('gear.weapon_catalog.top.14'), st: { val: [10, 11], opts: [] }, w: cw(26, 11, 5, 5, {
        h: '#6b4a2a', H: '#4a3018', k: '#8a6a3e', l: '#5a8a3a', L: '#3a6a2a',
      }, put => {
        const cy = 5; for (let x = 0; x < 19; x++) { put(x, cy, x % 5 === 2 ? 'k' : 'h'); put(x, cy + 1, x % 4 === 1 ? 'k' : 'H'); }
        for (const [x, y] of [[7, cy - 1], [13, cy + 2], [16, cy - 1]]) put(x, y, 'H');
        for (const [x, y] of [[19, cy - 1], [20, cy - 2], [21, cy - 2], [22, cy - 1], [23, cy], [23, cy + 1], [22, cy + 2], [21, cy + 2], [20, cy + 1], [19, cy], [19, cy + 1], [21, cy], [24, cy]]) put(x, y, (x + y) % 2 ? 'h' : 'k');
        put(21, cy - 3, 'l'); put(22, cy - 4, 'l'); put(20, cy - 4, 'L'); put(22, cy - 3, 'L');
      }) },
      { name: STR('gear.weapon_catalog.top.15'), look: STR('gear.weapon_catalog.top.16'), st: { val: [7, 8], opts: [{ k: 'cdr', v: 6 }] }, w: cw(26, 9, 5, 4, {
        m: '#5a5e68', M: '#8a8e98', c: '#3aa8c8', C: '#8ae0f0', W: '#e8fbff', G: '#a8acb4',
      }, put => {
        const cy = 4; for (let x = 0; x < 17; x++) put(x, cy, x % 4 === 0 ? 'M' : 'm'); for (let y = cy - 1; y <= cy + 1; y++) put(17, y, 'G'); put(18, cy - 2, 'G'); put(18, cy + 2, 'G');
        for (let x = 18; x <= 25; x++) { const hw = x < 21 ? x - 18 : Math.max(0, 25 - x); for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y < cy ? 'C' : y === cy ? (x > 22 ? 'W' : 'C') : 'c'); }
        put(21, cy - 2, 'W'); put(20, cy - 1, 'W');
      }) },
      { name: STR('gear.weapon_catalog.top.17'), look: STR('gear.weapon_catalog.top.18'), st: { val: [6, 7], opts: [{ k: 'critDmg', v: 12 }] }, w: cw(25, 11, 5, 5, {
        h: '#7a5a3a', H: '#5a3e24', f: '#c8a878', F: '#8a6a48', w: '#f0e8d8', k: '#2a1a10', r: '#a8282a',
      }, put => {
        const cy = 5; for (let x = 0; x < 20; x++) put(x, cy, x % 3 === 0 ? 'H' : 'h');
        for (const [x, y] of [[20, cy], [21, cy - 1], [21, cy - 2], [22, cy - 3], [23, cy - 3], [24, cy - 2], [24, cy - 1], [23, cy]]) put(x, y, 'h');
        put(19, cy + 1, 'r'); put(20, cy + 1, 'r');
        for (const [x, y, c] of [[19, cy + 2, 'f'], [19, cy + 3, 'f'], [19, cy + 4, 'k'], [20, cy + 2, 'w'], [20, cy + 3, 'F'], [21, cy + 2, 'F'], [21, cy + 3, 'f'], [21, cy + 4, 'w']]) put(x, y, c);
      }) },
    ];
    E.priest = [
      { name: STR('gear.weapon_catalog.top.19'), look: STR('gear.weapon_catalog.top.20'), st: { val: [10, 11], opts: [] }, w: cw(18, 9, 2, 4, {
        G: '#6a6a70', h: '#5a3e24', m: '#7a7e88', l: '#b8bcc4', d: '#44484e', w: '#e0e4ea',
      }, put => {
        const cy = 4; put(0, cy, 'G'); for (let x = 1; x < 11; x++) put(x, cy, x === 1 || x === 9 ? 'G' : 'h');
        for (let x = 11; x <= 16; x++) for (let y = cy - 3; y <= cy + 3; y++) put(x, y, y === cy - 3 ? 'l' : y === cy + 3 ? 'd' : x === 16 ? 'w' : x === 11 ? 'd' : 'm');
        put(17, cy - 1, 'w'); put(17, cy, 'w'); put(17, cy + 1, 'w');
      }) },
      { name: STR('gear.weapon_catalog.top.21'), look: STR('gear.weapon_catalog.top.22'), st: { val: [7, 8], opts: [{ k: 'crit', v: 4 }] }, w: cw(19, 10, 2, 5, {
        h: '#7a5432', H: '#5a3a20', k: '#9a7448', n: '#b8bcc4', N: '#6a6e76', b: '#4a3a2a',
      }, put => {
        const cy = 5; put(0, cy, 'b'); put(1, cy, 'b');
        for (let x = 2; x < 17; x++) { const hw = x < 7 ? 0 : x < 11 ? 1 : 2; for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw && hw ? 'k' : y === cy + hw && hw ? 'H' : 'h'); }
        put(17, cy - 1, 'h'); put(17, cy, 'h'); put(17, cy + 1, 'H');
        for (const [x, y] of [[10, cy - 2], [12, cy - 3], [15, cy - 3], [11, cy + 2], [14, cy + 3], [16, cy + 3], [18, cy]]) put(x, y, y < cy ? 'n' : 'N');
      }) },
      { name: STR('gear.weapon_catalog.top.23'), look: STR('gear.weapon_catalog.top.24'), st: { val: [6, 7], opts: [{ k: 'cdr', v: 6 }] }, w: cw(20, 9, 2, 4, {
        G: '#c9a24a', h: '#6b4a2a', m: '#8a8e96', l: '#d0d4da', d: '#4a4e56', w: '#ffffff',
      }, put => {
        const cy = 4; put(0, cy, 'G'); for (let x = 1; x < 14; x++) put(x, cy, x === 1 || x === 12 || x === 6 ? 'G' : 'h');
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) put(16 + x, cy + y, x + y < -2 ? 'l' : x + y > 2 ? 'd' : 'm');
        put(15, cy - 2, 'w'); put(19, cy, 'G');
      }) },
    ];
    E.gunner = [
      { name: STR('gear.weapon_catalog.top.25'), look: STR('gear.weapon_catalog.top.26'), st: { val: [10, 11], opts: [] }, w: cw(23, 7, 6, 4, {
        s: '#6b4a2a', S: '#4a3020', b: '#6e727c', B: '#3e424a', k: '#3a3a40', g: '#9a9ea8',
      }, put => {
        const cy = 4; for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, 's'); put(x, cy + 1, 'S'); } put(0, cy + 2, 'S'); for (let x = 6; x < 11; x++) put(x, cy, 's');
        for (let x = 7; x < 22; x++) { put(x, cy - 1, x % 7 === 0 ? 'g' : 'b'); put(x, cy - 2, x > 9 ? 'B' : 'b'); } put(22, cy - 1, 'k'); put(22, cy - 2, 'k'); put(8, cy + 1, 'k');
      }) },
      { name: STR('gear.weapon_catalog.top.27'), look: STR('gear.weapon_catalog.top.28'), st: { val: [7, 8], opts: [{ k: 'critDmg', v: 12 }] }, w: cw(31, 6, 6, 3, {
        s: '#8a5a32', S: '#5a3820', b: '#9aa0a8', B: '#d0a040', k: '#3a3a40',
      }, put => {
        const cy = 3; for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, 's'); put(x, cy + 1, 'S'); } for (let y = cy - 1; y <= cy + 1; y++) put(0, y, 'B'); for (let x = 6; x < 12; x++) put(x, cy, 's');
        for (let x = 7; x < 30; x++) put(x, cy - 1, [11, 17, 23, 28].includes(x) ? 'B' : 'b'); put(29, cy - 2, 'B'); put(8, cy + 1, 'k'); put(7, cy - 2, 'k');
      }) },
      { name: STR('gear.weapon_catalog.top.29'), look: STR('gear.weapon_catalog.top.30'), st: { val: [6, 7], opts: [{ k: 'spd', v: 7 }] }, w: cw(28, 6, 6, 3, {
        s: '#a07a4a', S: '#6a4a2a', b: '#b8bcc4', k: '#3a3a40', r: '#c03030', L: '#c9a24a',
      }, put => {
        const cy = 3; for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy + 1, 'S'); } put(0, cy, 's'); put(5, cy, 's'); for (let x = 6; x < 10; x++) put(x, cy, 's');
        for (let x = 7; x < 27; x++) put(x, cy - 1, 'b'); for (let x = 10; x < 22; x++) put(x, cy, x % 4 === 1 ? 'S' : 's'); /* 총열 아래 탄창관 */ put(26, cy - 2, 'r'); put(12, cy - 2, 'k');
        for (const [x, y] of [[7, cy + 1], [7, cy + 2], [8, cy + 2], [9, cy + 2], [10, cy + 2], [10, cy + 1]]) put(x, y, 'L'); /* 레버 고리 */
      }) },
    ];
    return E;
  })();

  const WSK = { knight: [null, 'cleaver', 'tuna', 'chain', 'bell', 'windmill', 'fang', 'gate', 'bread', 'sun', 'exec'], ranger: [null, 'claw', 'mackerel', 'sickle', 'fan', 'needle', 'kusari', 'yarn', 'moons', 'fangs2', 'nine'], mage: [null, 'candle', 'rod', 'crystal', 'broom', 'skull', 'lrod', 'ladle', 'mirror', 'ashstar2', 'hourglass'], priest: [null, 'censer', 'pan', 'water', 'carrot', 'bellh', 'reliq', 'whip', 'mochi', 'dawn', 'spear'], gunner: [null, 'blunder', 'harpoon', 'duck', 'longrifle', 'revolver', 'cannon', 'puffer', 'match', 'undertaker', 'kingrev'] };
 // 구현된 기술 (다른 직업은 준비 중)
  const WCAT_C = {};

  const stripEmoji = t => t.replace(/\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+/gu, '').trim();

  const UNC_D = { // v2.30 언커먼(도감 11~13) 작은 효과
    knight: [STR('gear.weapon_catalog.UNC_D.knight.0'), STR('gear.weapon_catalog.UNC_D.knight.1'), STR('gear.weapon_catalog.UNC_D.knight.2')],
    ranger: [STR('gear.weapon_catalog.UNC_D.ranger.0'), STR('gear.weapon_catalog.UNC_D.ranger.1'), STR('gear.weapon_catalog.UNC_D.ranger.2')],
    mage: [STR('gear.weapon_catalog.UNC_D.mage.0'), STR('gear.weapon_catalog.UNC_D.mage.1'), STR('gear.weapon_catalog.UNC_D.mage.2')],
    priest: [STR('gear.weapon_catalog.UNC_D.priest.0'), STR('gear.weapon_catalog.UNC_D.priest.1'), STR('gear.weapon_catalog.UNC_D.priest.2')],
    gunner: [STR('gear.weapon_catalog.UNC_D.gunner.0'), STR('gear.weapon_catalog.UNC_D.gunner.1'), STR('gear.weapon_catalog.UNC_D.gunner.2')],
  };

  const uncK = () => { if (!G) return null; const it = eqWeapon(G.cls); return it && it.cls === G.cls && it.wk >= 11 && it.wk <= 13 ? G.cls + it.wk : null; };
 // 예: 'knight12'
  // v3.19 기사 무기 9종 다시 그림 (기사_무기_TOBE_시안01) — 크기 · 손잡이 축은 그대로, 칸 그림 · 색만 바꿈
  const W_OVR = { gunner: {"0":{"rows":[".......kf.D.............k..",".......k..lllilllllillllllD","iwwwwwsbDDbbbibbbbbibbbbbbD","isSsSsssDsSssisSsssiSs.....","iSSSSS.kk.kVVVVVVVVVV......",".........k................."],"pal":{"w":"#9a6e40","s":"#6b4a2a","S":"#4a3020","V":"#2e1c10","l":"#b0b4bc","b":"#767a84","D":"#5a5e66","k":"#2a2a30","f":"#d0d0c8","i":"#b8bcc4"},"px":6,"py":3},"12":{"rows":[".......kf.D.................kB.",".......k..llllBlllllBlllllBlllD","BwwwwwsbDDbbbbBbbbbbBbbbbbBbbbD","BsSsSsssDsSsssBSssssBssssSBss..","BSSSSS.Bk.BVVVVVVVVVVVVVVVVV...",".........B....................."],"pal":{"w":"#a8743e","s":"#7a4a24","S":"#4e2e14","V":"#2e1c10","l":"#b0b4bc","b":"#767a84","D":"#5a5e66","k":"#2a2a30","f":"#d0d0c8","i":"#b8bcc4","B":"#d0a040","Y":"#f2dc94"},"px":6,"py":3},"4":{"rows":[".......kf.D.k......................k..",".......k..llllllBlllllllBllllllllllllD","iwwwwwsbDDbbbbbbBbbbbbbbBbbbbbbbbbbbbD","isSsSsssDsSssssSBsssSsssBSssssS.......","iSSSSS.kk.kVVVVVVVVVVVVVVVVVVV........",".........k............................","......................................"],"pal":{"w":"#9a6e40","s":"#6b4a2a","S":"#4a3020","V":"#2e1c10","l":"#b0b4bc","b":"#767a84","D":"#5a5e66","k":"#2a2a30","f":"#d0d0c8","i":"#b8bcc4","B":"#d0a040","Y":"#f2dc94"},"px":6,"py":3},"11":{"rows":["........kllllllDc......","........kDDDDDDDC......","........llllllllllllD..","kwwwwwsbbbbbbbbbbbbbD..","ksssssssSsssSs.........","kSSS....k..k...........","kS.......kk............"],"pal":{"w":"#9a6e40","s":"#6b4a2a","S":"#4a3020","V":"#2e1c10","l":"#b0b4bc","b":"#767a84","D":"#5a5e66","k":"#2a2a30","f":"#d0d0c8","i":"#b8bcc4","c":"#9ad8ff","C":"#3a78a8"},"px":6,"py":4},"13":{"rows":["........k...................",".......YkYLLlllllllllllllr..","swwwwwsLLLLLbbbbbbbbbbbbbbD.","sssssssLLLLdnmmmnmmmnmmmnn..","SSSSSS.Lk..L................","........LLLL................"],"pal":{"w":"#c09060","s":"#a07a4a","S":"#6a4a2a","b":"#9aa0a8","l":"#d8dce4","D":"#5a5e66","m":"#7a7e86","n":"#b8bcc4","k":"#2a2a30","L":"#c9a24a","Y":"#f2dc94","d":"#8a6a26","r":"#c03030"},"px":6,"py":3},"6":{"rows":["........f.e.........................",".........e..........................",".........f..........................",".........B......YYYY................","...WbWWWWWWWWb.b....b.........WWWWB.","...WbWWWWWWWWbWWWWWWWWbWWWWWWWbWWWB.","...WbYYYYYYYWbYYYYYYYWbYYYYYYWbYYYh.","YW.WbYYYYYYYWbYYYYYYYWbYYYYYYWbYYYh.","bYBYBbbbbbbbYBbBbYbbbYBbbbbbbYBbbbh.","Bb.YBbbbbbbbYBbbBbBbbYBbbbbbbYBbbbh.","...YBBBBBBBBYBBBBBBBBYBBBBBBBYBBBBh.","...YBBBBBBBBYBBBBBBBBYBBBBBBBYBBBBB.","...YBBBBBBBBYB................BBBBB.","...................................."],"pal":{"W":"#fff0c4","Y":"#f0c870","b":"#c48c3c","B":"#7a5220","h":"#140c06","e":"#ff8a30","f":"#ffe0a0"},"px":10,"py":11},"9":{"rows":[".............iii..........................",".............kik..........................","...e.........iIi....G......G......G...I...","..esee.....hhhhhhh.GG..B..GG..B..GG...BI..",".msswseme..bbbbbbbhgghhBhhgghhBhhgghhhBk..","esssnsssseebbbbbbbbbbbbBbbbbbbBbbbbbbbBk..","sssnnnsssssbbbbbbbSSSSSISSSSSSISSSSSSSIk..","SsssnssssSSSIIIIIS.....I......I....ImwII..",".mssnsSmS..SBBBBBS..................Imw...","..SsnS.....km.k......................Imw..","...S........kk........................Imw.",".......................................Imw","........................................Iw"],"pal":{"s":"#26262c","S":"#0e0e12","e":"#44444c","n":"#e8e8ec","w":"#ffffff","m":"#a8a8b0","h":"#62626a","b":"#2c2c32","B":"#e6e6e6","I":"#96969e","i":"#f6f6f6","k":"#0b0a0e","g":"#ffffff","G":"#8a8a94"},"px":9,"py":6},"10":{"rows":["..............g.g.g.................","..............GGrGG.................","..............ggggg.................","G............gYGYGYG....g....g...rGY","GGGGGGG...ggggYGYGYGggggggggggggggGY","GvvvGvvGGGGGGgYGYGYGGGGGYGGGGYGGGGGb","GvvGgGvvVVGGGYbYbYbYYYYYYYYYYYYYYYYb","YvvvGVVVYYYYYYbYbYbYbbbbYbbbbYbbbbYY","YVVVYYYY..YYYYbYbYbY....b....b....YY","YYYY......Yb.YbYbYbY................","..........YYY.bbbbb.................","....................................","...................................."],"pal":{"v":"#a81828","V":"#6a0a14","G":"#ffd34d","g":"#fff2b0","Y":"#c9952a","b":"#5a4218","r":"#ff3020"},"px":8,"py":6},"1":{"rows":[".............................WW","............................WBY",".........dmm...............WYhY","YYww......d.Y..W...W.....WWYbhY","bbsswwwwwmmmmYYYYYYYYYYWWbbbbhY","bbsswswssddddbbYrBbYrBbbbbbbbhb","bbsssSSSSddddBBYBBBYBBBBBbbbbhb","bbSSSS...b.d.b.B...B.....BBbbhb","BB.......bbbbb.............Bbhb","............................BBb",".............................BB"],"pal":{"k":"#1a120a","s":"#7a5232","S":"#4a3020","w":"#9a6e40","b":"#b08038","B":"#6a4818","Y":"#e0b860","W":"#fff0c0","m":"#a8acb4","d":"#4a4c54","h":"#140c06","r":"#c03020"},"px":6,"py":5}}, priest: {"0":{"rows":["..................","..........l..l....","..........wm.wm...",".........GlDmlDmm.","ghhHhhHhhYlDDlDDlD",".........gmddmddd.","..........md.md...","..........D..D....",".................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","h":"#6b4a2a","H":"#4a3018","G":"#a8802e","Y":"#f2dc94","g":"#8a6a26"},"px":2,"py":4},"1":{"rows":[".................Y....S..","................GYG..s.s.",".................G....S..","...............YYYggg...s","..............Ybggbggb...","GhhhGhhGc...cGgggggGGG...",".........CcC.YYYggggggg..",".............BBBBBBBBBB..","..............eGGGbbeb...","..............GebebeBB...","...............bebeBB....",".........................","........................."],"pal":{"h":"#6b4a2a","G":"#c9a24a","Y":"#ffe8a0","g":"#e8c870","b":"#a07030","B":"#5a3a14","e":"#ff9a3a","c":"#b8b8c4","C":"#5a5a64","s":"#e8e2dc","S":"#a8a29c"},"px":2,"py":5},"2":{"rows":[".......................","............lllllll....","..........llfffffffll..",".........Llfwwffffffll.","HhhHhhHhhLfffffffffffL.",".........LLffffffwffLL.",".........DLLfffffffLLD.",".........DDDLLLLLLLDDD.","..........DDDDDDDDDDD..","............DDDDDDD....",".......................","......................."],"pal":{"l":"#d0cad4","L":"#8a848c","f":"#3a3438","w":"#6e686e","m":"#4a444a","D":"#2a2428","h":"#5a3a22","H":"#3a2414"},"px":2,"py":4},"3":{"rows":[".......................md.w","......................mmd..",".......................ld..",".......dlllld.........mmmdW","......llllllll.......mD.md.","..mmdllmmmmmmdd.....mD.....",".m...llmmGmmmdd....mD.....w",".m...llmGGGmmdd...mD.......",".m...llmmGmmmdd..mD........",".m...llmmGmmmdd.mD.........",".m...llmmGmmmddmD..........","..mmdllmmmmmmddD...........","......dddddddd.............","...........................","..........................."],"pal":{"m":"#b8bcc4","l":"#eef2f6","d":"#6a6e78","D":"#4a4e58","w":"#9fe8ff","W":"#ffffff","G":"#e8c060"},"px":1,"py":8},"5":{"rows":["...................YY.","..................YYYk","................YYYYYk",".............YYYYYggYk","............YYYYggggbk","...........bgggYgYbbbG","GhhhhhhhhhhBbbbgbgbbbG","...........BBbbgbbbbbG","............BBBgBBbbbk",".............BBgBBBBbk","................BBBBbk","..................BBbk","...................Bb."],"pal":{"h":"#6b4a2a","G":"#8a8a94","Y":"#ffe8a0","g":"#e8c070","b":"#b08038","B":"#6a4818","k":"#2a1a0a"},"px":2,"py":6},"6":{"rows":[".................Y......","................YGd.....","...............YgGGd....","..............YggGGGd...",".............YgggGGGGd..",".............YYYYYYYYY..","GhhhhhhGc...cYGGkkkGGd..",".........CcC.YGkkwkkGd..",".............YGkwWwkGd..",".............Yrkwwwkrd..",".............YGkkwkkGd..",".............Ydddddddd..",".............ddddddddd.."],"pal":{"h":"#6b4a2a","G":"#c9a24a","g":"#ffe08a","Y":"#fff2c0","d":"#7a5a18","k":"#2a1a0a","c":"#b8b8c4","C":"#5a5a64","r":"#c0303a","w":"#fff2c8","W":"#ffffff"},"px":2,"py":6},"7":{"rows":["..............................","............................T.","................T...........t.","................tLlL........lt","..........T.....l..tl......L..","GHhHhHhHGLt....LL..T..T...l...","GhHhHhHhGll...ll.....Lt..L....","..........LLlLL.......lLlt....","...........lLl...........T....",".............t................",".............T................"],"pal":{"h":"#3a1a14","H":"#5a2a20","G":"#8a8a94","l":"#6a2e1c","L":"#a0503a","t":"#e8e0d0","T":"#b8ae98"},"px":2,"py":5},"8":{"rows":[".....................","............eeeeewww.","............ijiiiIII.","............WeWwhhWV.","............WeWwhWWVp","............WewwhhWrr","HhhHhhHhhHhhWewwhhWrr","............WewwWhWVr","............WewwWhWVr","............WewWhhWVR","............ijiiiIIIR","............VVVVVVVV.","....................."],"pal":{"h":"#8a6034","H":"#5a3a1e","w":"#b08048","e":"#c8985a","W":"#6a4422","V":"#4a2e16","i":"#9aa0aa","I":"#5a606a","j":"#e0e4ea","r":"#fff8f0","R":"#e0d8d0","p":"#f0a0b0"},"px":2,"py":6},"9":{"rows":["...............................","...............................","................EfFf...........",".................EFfF...a......","..................EfFf.....a...","...................EFf..G......","...................aEf.GGG...a.","...................Y.EGlmmG....","...................Y.GlfUmmd...","GYhYGYhhGhhhGhhhGhaYGGmUummdGla","YhhhYhhhYhhhYhhhYhhY.Gmmmmmd...","...................Y.EGmmmd....","...................aEf.ddd...a.","...................EFf..d......","..................EfFf.....a...",".................EFfF...a......","................EfFf...........","...............................","..............................."],"pal":{"h":"#8a6a20","G":"#ffe08a","Y":"#c9952a","m":"#ffd34d","l":"#fffbe6","d":"#a8781a","u":"#ff6a2a","U":"#ffb040","a":"#fff8c0","f":"#ffffff","F":"#ffe8b0","E":"#d8b060"},"px":3,"py":9},"10":{"rows":["......................................","..........ffF.........................","...........fFFE.......................","............fFFFE.....................",".............fFEFFE...................","...............fFFEF..................",".................fFFE...Y....sss......","...................fFF..G..ssSSSsss...",".....................fF.GGsSSSSSSSSss.","GhhhhGhhhhGhhhhGhhhhGhHhGrfffffffffsss",".....................FFrGGYSSSSSSSSYY.","...................FFFr.G..YYSSSYYY...",".................FFFErRRY....YYY......","...............FFFEFr.r...............",".............FFEFFE..R................","............FFFFE.....................","...........FFFE.......................","..........FFF.........................","......................................"],"pal":{"h":"#e8e0cc","H":"#c8bca0","G":"#ffd34d","Y":"#c9952a","f":"#ffffff","F":"#d8e4f0","E":"#a8bcd0","s":"#fffbe6","S":"#ffe08a","r":"#e02a2a","R":"#8a1020"},"px":3,"py":9},"11":{"rows":["..............lm....","...........ll.m.ll..","...........wwmwwwdl.","...........llmllldl.","..........gllmllldl.","GhhHhhHhhHYmmmmmmdD.","..........gmmdmmmdD.","...........DDdDDDdD.","...........DDdDDDdD.","....................","...................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","h":"#5a3e24","H":"#3a2614","G":"#a8802e","Y":"#f2dc94","g":"#8a6a26"},"px":2,"py":5},"12":{"rows":["...............N..N..","...............n..n..","...........N...kkkkk.","...........nkkkkkkkkk","........kkkhhhhhhhhNh","hwHwHwHwhhhhhhhhNhhhh","........HHHHHHHhhhhhH","...........HHHHHHHHHH",".............n.HHHHHn",".............N...n..N",".................N..."],"pal":{"h":"#7a5432","H":"#4a2e18","k":"#a07a4c","w":"#5e3e22","n":"#e8ecf2","N":"#7a7e86","b":"#4a3a2a"},"px":2,"py":5},"13":{"rows":["................m....","................Gl...","..............wlGllm.",".............wdlGmmdm","............mlllGmmmD","GhhhhGhhhhhGDllmYmmDD","............dmmmgDDDD",".............mdmgDDdd","..............mDgDdd.","................gd...","................m...."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","h":"#6b4a2a","G":"#e8c060","Y":"#fff0b0","g":"#a8802e"},"px":2,"py":5}}, mage: {"1":{"rows":["............................","..........Bb................","Bb........YB..........o.....","YB........YBwwwwwwww..oo....","BB..Y...Y.BBswwssssV.oyyor..","BbYbBbYbBbBbwwwwwwwWkyssyor.","Bb..b...b.BbWWWWWWWW.oyyo...","bb........bbVVVVVVVW..o.....","dd........bdw.W.w.W.........","..........bwW...W...........","............................"],"pal":{"Y":"#f2dc94","B":"#c9a24a","b":"#8a6a30","d":"#5a4418","w":"#f4ecdc","s":"#fffcf2","W":"#d4c8b0","V":"#a89a80","k":"#2a2020","y":"#ffd060","o":"#ff8a2a","r":"#ff4030"},"px":5,"py":5},"2":{"rows":["................................","................................","................................","................................","qqqqqgBgggggBgggggBgggggBgggggg.","QQQQQbBbbbbb...................l","......RRR......................l",".....RrkrRR....................l","......rrr......................l","..............................cc","..............................cC","..............................WW","...............................l"],"pal":{"g":"#9aac58","b":"#6a7a34","B":"#4a5424","q":"#c8a070","Q":"#8a6a44","r":"#4a4c54","R":"#9aa0aa","k":"#22242a","l":"#e0e0d8","c":"#e83a30","C":"#a02018","W":"#ffffff"},"px":5,"py":4},"4":{"rows":["..............................","..........................LL..","........................LSSSS.","......................Lsssssss","....................rSrSSSSS..","...................srsrssssss.","HhhhHhhhHhhhHhhhHhhSrSrSSSSSSS","...................sRsRsssss..","....................RSRSSSSSS.","......................Dsssssss","........................DSSS..","..........................DDD.",".............................."],"pal":{"h":"#6a4a2a","H":"#8a6a3a","s":"#e0c470","S":"#b89440","L":"#f4e0a0","D":"#8a6a2a","r":"#b04030","R":"#6a2018"},"px":5,"py":6},"5":{"rows":["...................iiii...",".................ihhiiiiI.","................ihhiiiiiII","................iiiiiiiiII","h..h..h..h..h..hiikkiikkiI","iIjiIjiIjiIjiIjiiikeiikeII","j..j..j..j..j..jIiiiiiiiij",".................IiiikiiI.","..................iIiIiIj.","..................j.j.j...",".........................."],"pal":{"i":"#e8dcc0","h":"#fff6e2","I":"#b8a888","j":"#7a6e58","k":"#1a1414","e":"#7aff7a"},"px":5,"py":5}}, ranger: {"0":{"rows":["............lw","..........wlD.","........wllmD.","....G.wlmmDd..","qhHhYwlmmDd...","....gmDdd.....",".............."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","G":"#c9a24a","Y":"#f2dc94","g":"#8a6a26","h":"#3b2416","H":"#6a4f3b","q":"#946c46"},"px":2,"py":4},"1":{"rows":["........llll.....","....FF..dmmmml...","...FFFF...ddmmml.","..FFFFbb.....ddmw","..FFFfffllll....w",".FFFFffFdmmmml...",".Fffffbbb.ddmmml.","..ffffbb.....ddmw","..fffbfbllll....w","...bbbb.dmmmml...","....bb....ddmmml.",".............ddmw","................w"],"pal":{"f":"#6a4a32","F":"#8a6a4a","b":"#4a3020","m":"#a8acb4","l":"#dfe3ea","w":"#ffffff","d":"#5a6068"},"px":3,"py":5},"3":{"rows":[".....mmmmD.....","...wllllmmD....","..w......lmD...","..........lmD..","..........wmD..","..........wmD..",".........wlmD..","........wlmDd..","qhHhHhHGgDd....",".......Gg......","...............","..............."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","G":"#c9a24a","g":"#8a6a26","h":"#3a2a20","H":"#5a4232","q":"#7a5a42"},"px":2,"py":8},"4":{"rows":[".......dwwdRrrr..",".......wwddwRrr..","......dldwwllRrr.","......ldlllddRrr.",".....ldllddllRrr.",".....GdllllllRrr.","GkHkGGdddddddRrr.",".....GdssllllRrr.",".....sdssddssRrr.","......sdsssddRrr.","......dsdssssRrr.",".......ssddsRrr..",".......dssdRrrr.."],"pal":{"k":"#2a2228","H":"#4a3a40","G":"#e0bc60","d":"#5a5e68","w":"#f0f2f6","l":"#c4c8d0","s":"#9aa0aa","r":"#d8343c","R":"#86181e"},"px":2,"py":6},"5":{"rows":["........................","........................",".t......................","tkkmwwwwwwwwwwwwwwwwwwww","ddmmmdmmmmdmmmmdmmm.....",".t......................","..T.....................",".t...T..................","..T.t...................","........................"],"pal":{"m":"#b8bcc4","w":"#f4f6fa","d":"#6a6e78","k":"#1a1a20","t":"#d8303a","T":"#7a1420"},"px":3,"py":3},"6":{"rows":["....................","...............mmm..","..............mpppmw","..............mpbbpm",".............mpb...p",".............mp.....",".............mp.....","...chHhHhHhHGG......","..C..........g......","..c.................",".C..................",".c..................",".C..................","ccC................."],"pal":{"h":"#1a1420","H":"#3a2a48","G":"#8a7aa8","g":"#5a4a78","m":"#4a3a70","p":"#a070ff","b":"#6a40c0","w":"#efe6ff","c":"#9a9aac","C":"#4a4a5a"},"px":4,"py":7},"8":{"rows":[".......sSS........",".......wwsSS......",".........wssS.....",".........wwsS.....","..........wssS....","..........wwsS....",".....g.....wss....","hHhHhHgg...pKKk...",".....g.....pKK....","..........ppKk....","..........pKKk....",".........ppKk.....",".........pKKk.....",".......ppKkk......",".......Kkk........"],"pal":{"h":"#2a2a3a","H":"#4a4a6a","g":"#9fd2ff","s":"#dfe6f2","S":"#9aaac4","w":"#ffffff","K":"#4a3a7a","k":"#241c3c","p":"#9a7aff"},"px":2,"py":7},"9":{"rows":["......................",".......G........iiiiww","......Ggjjiiwiiwjjj...",".G....GgjjIIjjjj......","rghHGHrRjjjj..........",".G....GGjjiiwi........","......GGJJjjjjiii.....",".......G........jw....","......................"],"pal":{"h":"#3a0e14","H":"#6a1a22","G":"#a8802e","g":"#ffe08a","i":"#fff8ec","I":"#e8dcc0","j":"#b8a880","J":"#7a6a4e","w":"#ffffff","r":"#ff3040","R":"#a01822"},"px":4,"py":4},"10":{"rows":["..........................",".............c............",".t......gG..cCc...........","tT......GsccCtCc....cc....","..T.....GsCCDDDC...cDD....","..TuhHhHTtDDDdDDc.cDddccw.","..T.....GsDDd.dDDcDd......","tT......Gsdd...ddtd.......",".t......gG.......d........","..........................",".........................."],"pal":{"h":"#1a1430","H":"#3a2a60","G":"#5a4a90","g":"#c8bcff","s":"#2a2048","c":"#ece6ff","C":"#b0a2f6","D":"#7060d4","d":"#40309a","w":"#ffffff","t":"#9af6ff","T":"#3ab0e8","u":"#1a6aa8"},"px":6,"py":5}}, knight: {"0":{"rows":["...............................","......Gg.......................","......YG.......................","......YGmmllwllllllwllllll.....","YGHHHHYGDDmmmmmmmmmmmmmmmmll...","GYqhqhRrDDfffffffffffffDDDDDdww","gGhhhhGgDDDDDDDDDDDDDDDDDDdd...","......GgDDddddd.dddddddd.d.....","......Gg.......................","......gg.......................","..............................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","f":"#5f6672","F":"#bcc2cc","Y":"#f2dc94","G":"#c9a24a","g":"#8a6a26","h":"#3e2818","H":"#6e4c30","q":"#946c46","r":"#b02a34","R":"#ff7a6a"},"px":3,"py":5},"3":{"rows":["...................................","...................................","......YG...........................","......YGDllw...Dllw...Dllw...Dl....","g.HHHHYGDmmwwCcDmmwwCcDmmwwCcDmmm..","GgqhqhGGdffffcCdffffcCdffffcCdfffww","G.hhhhGGdDDDDCcdDDDDCcdDDDDCcdDDD..","......GGdddd...dddd...dddd...dd....","......GG...........................","...................................","..................................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","f":"#5f6672","F":"#bcc2cc","G":"#8a8a94","g":"#c0c0c8","Y":"#dcdce4","h":"#3a2a3a","H":"#5a4256","q":"#7a6276","c":"#2e3038","C":"#9a9ea8"},"px":3,"py":5},"4":{"rows":["................................","................................",".........................wwwlll.","........................lwwwllll","..................oo...llwwlllll","HHHHHHi..i..i..i.oOOolllmmmmmmmm","hqhqhqiIIiIIiIIiIO..Ommmmmmmmmmm","hhhhhhi..i..i..i.oOOodDDDmmmmmmD","..................oo...dDDDDDDDD","........................ddDDDDDd",".........................dddddd.","................................","................................"],"pal":{"h":"#5a3a22","H":"#8a6438","q":"#b08a58","I":"#7a7e88","i":"#4a4c54","w":"#e8ecf2","l":"#b4bac4","m":"#868c98","D":"#5e6470","d":"#3e424c","o":"#c8a048","O":"#8a6a26"},"px":3,"py":6},"5":{"rows":["...................................","...........eeeeeeeeeeeeeeeeeeeeeeee","...........occcocccoccco...o...o...","...........occcocccocccoc..o...o...","...........oCCCoCCCoCCCoCx.o...o...",".........IIoCCCoCCCoCCCott.o...o...","oeoeoeoeoeoeoeoeoeoeoeoeoeoeoeoeoeo","..........OOOOOOOOOOOOOOOOOOOOOOOOO",".........iiocccocccocccocccocccoccc","...........oCCCoCCCoCCCoCCCoCCCx.CC","...........oCCCoCCCoCCCoCCCoCCt...C","...........OOOOOOOOOOOOOOOOOOOOOOOO","..................................."],"pal":{"o":"#9a6c3c","O":"#5e3e20","e":"#c89458","E":"#3e2814","c":"#ece2ca","C":"#cdbf9e","t":"#a89878","x":"#7a6a50","i":"#5a5c64","I":"#8a8e98"},"px":3,"py":6},"6":{"rows":["...................................",".......YY..........................","......YYYYYYYaaaaaa................","......YYYYYYYaaaaaaaaaaaaaaaaaa....","I.....YYYYYYYiiiiiiiiiaaiiiiiiiiiIJ","HHHHHHyyyIIIIiiiiiiiiiiiiiiIIIIj...","hqhqhqRryIIIIiiiiIIIIIIIIIIIjj.....","hhhhhhyyyIIIIIIIIIIIIIIjIjjJ.......","J.....yyyIIIIIIjIIIjjjjjJ..........","......JJJjjjjjjjjjjjJJ.............","......JJJjjjjJJJJJ.................",".......JJJ.........................","..................................."],"pal":{"h":"#5a1a1a","H":"#8a2a24","q":"#b0463a","r":"#ff4030","R":"#ffb090","a":"#fffbea","i":"#eee2c2","I":"#cdb88c","j":"#a08a62","J":"#6e5a3c","y":"#b89a5a","Y":"#d8bc7a"},"px":3,"py":6},"7":{"rows":["...................................","........NNeeeeeeeNNeeeeeeeNNeeeeeoo","........nneeeeeeenneeeeeeenneeeeeoo","........vnoOoOOoOvnOoOoOOovnOOoOoOO","RRRRRRRRnnoOooooonnOooOooonnooOooOO","RrRrRrRrnnooooooonnooooooonnoooooOO","uuuuuuuunnOoOOoOonnoOoOOoOnnOoOoOOO","........vnOOOOOOOvnOOOOOOOvnOOOOOOO","........nnOOOOOOOnnOOOOOOOnnOOOOOOO","........nnEEEEEEEnnEEEEEEEnnEEEEEOO","..................................."],"pal":{"o":"#8a5c34","O":"#5a3a20","e":"#a87448","E":"#3e2814","n":"#4a4c54","N":"#8a8e98","v":"#c8ccd4","R":"#d8c89a","r":"#a89868","u":"#786a48"},"px":3,"py":5},"11":{"rows":[".....gYGg.........................","......YG..........................","......YGdddlllwlllllllwlllll......","......YGDDDlllllllllllllllllll....","G.HHHHYGDDDmmmmmmmmmmmmmmmmmmmll..","YGqhqhGgDDDfffffffffffffDDDDDDDDww","g.hhhhGgDDDDDDDDDDDDDDDDDDDDDDdd..","......GgDDDddddddddddddddddddd....","......Ggdddddddddddddddddddd......","......Gg..........................",".....gGgg........................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","f":"#5f6672","F":"#bcc2cc","G":"#5a5e66","g":"#8a8e96","Y":"#b0b4bc","h":"#3a2a1c","H":"#6a4e34","q":"#8a6a48"},"px":3,"py":5},"12":{"rows":["...............................","...............................","......YG.......................","......YG.......................","G.HHHHYGllllllllllllllllllllllw","gGqhqhGgFFFFFFFFFFFFFFFFmmmmmD.","..hhhhGgDDDDDDmmmmmmmmmmmmmmDw.","......GgwwDDDDDDDDDDDDDDDDDDw..","......Gg..wwwwDDDDDDDDDDDDDD...","..............wwwwDDDDDDDDDw...","..................wwwwwwwww....","..............................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","f":"#5f6672","F":"#bcc2cc","G":"#7a5a2a","g":"#b08a48","Y":"#d8b468","h":"#2a2018","H":"#4a3a2a","q":"#6a5440"},"px":3,"py":5},"13":{"rows":["..................................",".......gG.........................",".......YG.........................","GgHHHHHYGllllwllllllwllllllwll....","YGqhqhqGgDDDDDDDDDDDDDDDDDDDDDddww","gghhhhhGgddddddddddddddddddddd....",".......Gg.........................",".......gg.........................",".................................."],"pal":{"w":"#f4f6fa","l":"#cfd5dd","m":"#a2aab4","D":"#7a828e","d":"#555c68","f":"#5f6672","F":"#bcc2cc","G":"#6a6e78","g":"#a8acb4","Y":"#d0d4dc","h":"#2a3448","H":"#4a5a78","q":"#6a7a98"},"px":3,"py":4}} };

  if (W_OVR.knight) delete W_OVR.knight['7'];
 // v3.41 철퇴는 새 그림(위 add 8 유니크)을 그대로 씀 — v3.19 덧그림 뺌
  const ovrW_all = (cls, L) => L.map(o => (W_OVR[cls] || {})[o.i] ? { ...o, w: ovrW(cls, o.i, o.w) } : o);

  const OVR_C = {};

  const ovrW = (cls, i, w0) => { const o = (W_OVR[cls] || {})[i]; if (!o) return w0; if (OVR_C[cls + i]) return OVR_C[cls + i]; const b = OVR_C[cls + i] = cellWeapon(o.rows[0].length, o.rows.length, o.px, o.py, o.pal, put => o.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') put(x, y, r[x]); })); return b; };

  WEAP.gunner[0] = ovrW('gunner', 0, WEAP.gunner[0]);

  WEAP.priest[0] = ovrW('priest', 0, WEAP.priest[0]);

  WEAP.ranger[0] = ovrW('ranger', 0, WEAP.ranger[0]);

  WEAP.knight[0] = ovrW('knight', 0, WEAP.knight[0]);
 // 시작 기본 무기(선택창 · 장비 없음)도 새 그림
  function wcat(cls) {
    if (WCAT_C[cls]) return WCAT_C[cls];
    const H = { cellWeapon, WEAP };
    return (WCAT_C[cls] = ovrW_all(cls, WF[cls](H).concat((COMMON_EXTRA[cls] || []).map((o, j) => ({ grade: 'common', name: o.name, look: o.look, skill: (UNC_D[cls] || [])[j] || '—', w: o.w, st: Object.assign({}, o.st, { val: UNC_VAL }), uncSk: true }))).map((o, i) => ({ ...o, name: stripEmoji(o.name), i, sk: (WSK[cls] || [])[i] || (o.uncSk ? 'unc' + i : null), fx: i === 9 ? WEAPON_FX[cls] : i === 10 ? ({ knight: 'execsword', ranger: 'nine', mage: 'hourglass', priest: 'spearrain', gunner: 'kingrev' })[cls] || null : null }))));
  }

  const eqWeapon = cls => { const id = (SAVE.equipBy[cls] || {}).weapon; return id != null ? SAVE.inv.find(i => i.id === id) : null; };

  const wSkill = () => { if (!G) return null; const it = eqWeapon(G.cls); return it && it.wk != null && canEquip(it, G.cls) ? (wcat(G.cls)[it.wk] || {}).sk || null : null; };

  // ---- v0.99 레어 이상 무기는 모양 자체가 다르다 (색·등급 연출은 그대로). 판정 범위는 SWING 수치라 그림과 무관
  {
    // 칼날 기둥 목록으로 그리기: cols[i] = [위 y, 아래 y], 위 칸은 밝게, 아래 칸은 어둡게, 마지막 칸은 날 끝
    const bladeCols = (put, x0, cols, o = {}) => cols.forEach(([t, b], i) => {
      const x = x0 + i, last = i === cols.length - 1;
      for (let y = t; y <= b; y++) put(x, y, last ? 'w' : y === t ? (o.topW && i % 2 ? 'w' : 'l') : y === b && b > t ? (o.botW ? 'w' : 'd') : (o.core && y === Math.round((t + b) / 2) && b - t >= 3 ? 'D' : 'm'));
    });
    const swordPal = (o, extra) => Object.assign({
      G: o.gold, g: wMix(o.gold, '#ffffff', 0.45), r: o.gem || '#a3222a', h: o.handle, H: wMix(o.handle, '#c0a080', 0.35),
      m: o.mid, l: wMix(o.mid, o.edge, 0.55), w: o.edge, d: o.dark, D: wMix(o.mid, o.dark, 0.5), u: o.rune || o.dark,
    }, extra || {});
    // 기사 레어 — 츠바이한더: 긴 손잡이, 곧은 큰 가드, 리카소와 걸쇠, 가운데 홈에 푸른 룬
    const zwei = o => cellWeapon(37, 13, 3, 6, swordPal(o), put => {
      const cy = 6; put(0, cy, 'G'); put(1, cy, 'G'); put(0, cy - 1, 'g'); put(0, cy + 1, 'G');
      for (let x = 2; x < 7; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (let y = 1; y <= 11; y++) put(7, y, y === 1 || y === 11 ? 'g' : 'G'); put(8, 1, 'G'); put(8, 11, 'G'); put(7, cy, 'r');
      for (let x = 8; x < 12; x++) { put(x, cy - 1, 'l'); put(x, cy, 'm'); put(x, cy + 1, 'd'); }
      put(11, cy - 2, 'G'); put(11, cy + 2, 'G'); put(12, cy - 3, 'g'); put(12, cy + 3, 'G');
      const L = 24; for (let t = 0; t < L; t++) { const x = 12 + t, hw = t < L - 5 ? 2 : t < L - 2 ? 1 : 0;
        for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'l' : y === cy + hw && hw ? 'd' : 'm');
        if (hw === 2 && t > 1 && t < L - 6) put(x, cy, t % 3 === 0 ? 'u' : 'D'); if (t >= 6 && t < L - 1 && hw) put(x, cy - hw, 'w'); }
      put(12 + L - 1, cy, 'w');
    });
    // 기사 유니크 — 플랑베르주: 물결치는 날, 날 쪽으로 휜 가드
    const flamb = o => cellWeapon(37, 13, 3, 6, swordPal(o), put => {
      const cy = 6; put(0, cy, 'G'); put(1, cy, 'g'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G');
      for (let x = 2; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (let y = 3; y <= 9; y++) put(6, y, 'G'); put(7, 2, 'G'); put(8, 1, 'g'); put(9, 0, 'g'); put(7, 10, 'G'); put(8, 11, 'g'); put(9, 12, 'g'); put(6, cy, 'r'); put(7, cy, 'G');
      const L = 26; for (let t = 0; t < L; t++) { const x = 8 + t, wv = [0, 0, 1, 1, 1, 0][t % 6] * (t > 1 ? 1 : 0), hw = t < L - 4 ? 2 : t < L - 2 ? 1 : 0, top = cy - hw - (hw ? wv : 0), bot = cy + hw - (hw ? wv : 0);
        for (let y = top; y <= bot; y++) put(x, y, y === top ? 'w' : y === top + 1 ? 'l' : y === bot && hw ? 'd' : 'm');
        if (hw === 2) put(x, cy - wv, t % 6 === 3 && t < L - 6 ? 'u' : 'D'); }
      put(8 + L - 1, cy, 'w');
    });
    // 기사 레전더리 — 용살의 대검: 두꺼운 쇳덩이 날, 사선으로 잘린 끝, 등의 홈, 가시 달린 금빛 가드와 불꽃 룬
    const slayer = o => cellWeapon(37, 15, 3, 7, swordPal(o, { x: '#3a2a10' }), put => {
      const cy = 7; put(0, cy, 'G'); put(1, cy, 'G'); put(0, cy - 1, 'g'); put(0, cy + 1, 'G'); put(1, cy - 1, 'G'); put(1, cy + 1, 'G');
      for (let x = 2; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H');
      for (let y = 1; y <= 13; y++) put(6, y, 'G'); for (let y = 2; y <= 12; y++) put(7, y, y % 3 ? 'G' : 'g'); put(5, 0, 'g'); put(5, 14, 'g'); put(6, 0, 'G'); put(6, 14, 'G'); put(7, cy, 'r'); put(6, cy, 'r');
      const L = 26; for (let t = 0; t < L; t++) { const x = 8 + t, cut = t >= L - 4 ? t - (L - 4) : -1, top = cy - 3 + (cut >= 0 ? cut * 2 : 0), bot = cy + 3;
        if (top > bot) continue;
        for (let y = top; y <= bot; y++) put(x, y, y === top ? 'l' : y === bot ? 'w' : y === bot - 1 ? 'm' : y === cy - 2 && cut < 0 ? 'l' : 'm');
        if ((t === 5 || t === 12) && cut < 0) { put(x, top, 'x'); put(x + 1, top, 'x'); }
        if (cut < 0 && t > 1 && t < L - 5) put(x, cy, t % 3 === 1 ? 'u' : 'D'); if (cut >= 0) put(x, top, 'w'); }
    });
    // 단검 공통 팔레트
    const dagPal = (o, extra) => Object.assign({ G: o.gold, g: wMix(o.gold, '#ffffff', 0.4), h: o.handle, H: wMix(o.handle, '#c0a080', 0.35), m: o.mid, l: wMix(o.mid, o.edge, 0.55), w: o.edge, d: wMix(o.mid, '#000000', 0.35), D: wMix(o.mid, '#000000', 0.2), u: o.rune || o.edge }, extra || {});
    // 암살자 레어 — 쿠크리: 아래로 꺾였다 휘어 오르는 넓은 배
    const kukri = o => cellWeapon(17, 9, 2, 5, dagPal(o), put => {
      const cy = 5; put(0, cy, 'G'); put(1, cy, 'h'); put(2, cy, 'H'); put(3, cy, 'h'); for (let y = cy - 1; y <= cy + 1; y++) put(4, y, 'G');
      bladeCols(put, 5, [[4, 5], [4, 6], [4, 7], [3, 7], [3, 7], [2, 6], [2, 6], [1, 5], [1, 4], [0, 3], [0, 1]], { botW: true });
      put(6, 5, 'u');
    });
    // 암살자 유니크 — 톱날 단검: 등에 톱니, 손등을 감싸는 손잡이 고리
    const serr = o => cellWeapon(18, 10, 3, 5, dagPal(o), put => {
      const cy = 5; put(0, cy + 1, 'G'); put(0, cy + 2, 'G'); put(1, cy + 3, 'G'); put(2, cy + 3, 'G'); put(3, cy + 3, 'g'); put(4, cy + 2, 'G');
      put(1, cy, 'G'); put(2, cy, 'h'); put(3, cy, 'H'); put(4, cy, 'h'); for (let y = cy - 2; y <= cy + 1; y++) put(5, y, 'G'); put(5, cy, 'g');
      bladeCols(put, 6, [[4, 6], [4, 6], [3, 6], [3, 6], [3, 5], [2, 5], [2, 5], [1, 4], [1, 3], [1, 2], [0, 1], [0, 0]], { botW: true });
      for (const x of [7, 9, 11, 13]) put(x, [3, 2, 1, 0][(x - 7) / 2], 'd'); put(8, 5, 'u'); put(10, 4, 'u');
    });
    // 암살자 레전더리 — 핏빛 엄니: 짐승 송곳니처럼 길게 휜 뼈 날, 뒤쪽 갈고리, 핏물 홈
    const fang = o => cellWeapon(21, 12, 3, 7, dagPal(o, { b: '#c8bea8' }), put => {
      const cy = 7; put(0, cy, 'G'); put(1, cy, 'b'); put(2, cy, 'H'); put(3, cy, 'b'); put(4, cy, 'H');
      for (let y = cy - 2; y <= cy + 2; y++) put(5, y, 'G'); put(4, cy - 2, 'g'); put(4, cy + 2, 'G'); put(3, cy + 3, 'G'); put(2, cy + 4, 'g');
      bladeCols(put, 6, [[6, 8], [5, 8], [5, 8], [4, 8], [4, 7], [3, 7], [3, 6], [2, 6], [2, 5], [1, 4], [1, 3], [0, 2], [0, 1], [0, 0]], { botW: true });
      for (let x = 7; x < 15; x++) put(x, [7, 7, 6, 6, 5, 5, 4, 4][x - 7], 'u');
      put(6, 9, 'm'); put(7, 10, 'l'); put(8, 11, 'w');
    });
    // 지팡이 팔레트
    const stfPal = o => ({ h: o.wood, H: o.wood2 || wMix(o.wood, '#000000', 0.25), G: o.band || wMix(o.wood, '#000000', 0.4), C: o.band || '#8a6236', c: o.crescent || o.band || '#c9a24a', o: o.orb1, O: o.orb2, W: o.orb3, s: o.star || '#ffffff' });
    const orb = (put, ox, cy, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.6) put(ox + x, cy + y, x + y < -r * 0.6 ? 'W' : x + y < 0.5 ? 'O' : 'o'); };
    // 마법사 레어 — 집게발 지팡이: 쇠 집게 세 가닥이 보주를 붙잡음
    const claw = o => cellWeapon(28, 13, 5, 6, stfPal(o), put => {
      const cy = 6; for (let x = 0; x < 18; x++) put(x, cy, x % 5 === 0 ? 'G' : x % 2 ? 'H' : 'h'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G');
      for (let y = cy - 1; y <= cy + 1; y++) put(18, y, 'C'); orb(put, 22, cy, 2);
      for (const s of [-1, 1]) { put(19, cy + s * 2, 'C'); put(20, cy + s * 3, 'C'); put(21, cy + s * 4, 'C'); put(22, cy + s * 4, 'C'); put(23, cy + s * 3, 'c'); put(24, cy + s * 2, 'c'); }
      put(25, cy, 'C'); put(26, cy, 'c');
    });
    // 마법사 유니크 — 초승달 지팡이: 비틀린 나무 자루, 커다란 초승달이 보주를 감쌈
    const moon = o => cellWeapon(30, 15, 5, 7, stfPal(o), put => {
      const cy = 7; for (let x = 0; x < 18; x++) put(x, cy, x % 4 === 0 ? 'G' : x % 2 ? 'h' : 'H'); for (const x of [4, 10]) { put(x, cy - 1, 'H'); put(x + 1, cy + 1, 'H'); }
      for (let y = cy - 1; y <= cy + 1; y++) put(18, y, 'C'); orb(put, 23, cy, 2);
      for (let a = 95; a <= 265; a += 7) { const t = a * DEG; for (const r of [5, 6]) put(Math.round(23 + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), r === 5 ? 'c' : 'G'); }
      put(24, cy - 6, 'c'); put(25, cy - 6, 's'); put(24, cy + 6, 'c'); put(25, cy + 6, 's'); put(26, cy - 3, 's'); put(26, cy + 3, 's');
    });
    // 마법사 레전더리 — 태양의 지팡이: 금 나선 자루, 후광 고리와 별빛 네 갈래, 날개 장식
    const sunst = o => cellWeapon(34, 17, 5, 8, stfPal(o), put => {
      const cy = 8; for (let x = 0; x < 20; x++) put(x, cy, x % 4 === 0 ? 'C' : x % 4 === 1 ? 'G' : x % 2 ? 'H' : 'h');
      put(16, cy - 2, 'c'); put(17, cy - 3, 'c'); put(16, cy + 2, 'c'); put(17, cy + 3, 'c'); put(15, cy - 1, 'G'); put(15, cy + 1, 'G');
      for (let y = cy - 2; y <= cy + 2; y++) put(20, y, 'C'); orb(put, 26, cy, 3);
      for (let a = 0; a < 360; a += 10) { const t = a * DEG; put(Math.round(26 + Math.cos(t) * 5.5), Math.round(cy + Math.sin(t) * 5.5), a % 40 === 0 ? 's' : 'c'); }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 7; k <= 8; k++) put(26 + dx * k, cy + dy * k, k === 8 ? 's' : 'c');
    });
    // 메이스 팔레트
    const macePal = (o, extra) => Object.assign({ G: o.grip, h: '#6b4a2a', H: '#4a3020', m: o.head, l: o.hi, d: o.lo, u: o.gem || o.hi, s: o.spike || o.hi }, extra || {});
    // 사제 레어 — 전쟁 망치: 긴 자루, 납작한 망치 머리와 반대편 곡괭이 날
    const hammer = o => cellWeapon(20, 15, 2, 6, macePal(o), put => {
      const cy = 6; put(0, cy, 'G'); for (let x = 1; x < 13; x++) put(x, cy, x === 1 || x === 10 ? 'G' : x % 2 ? 'h' : 'H');
      for (let x = 11; x < 17; x++) for (let y = cy - 2; y <= cy + 5; y++) put(x, y, x === 11 || y === cy - 2 ? 'l' : x === 16 || y === cy + 5 ? 'd' : 'm');
      for (let x = 11; x < 17; x++) put(x, cy + 6, x % 2 ? 'd' : 'm'); put(13, cy + 1, 'u'); put(14, cy + 1, 'u'); put(13, cy + 2, 'u'); put(14, cy + 2, 'u');
      for (let k = 0; k < 4; k++) { put(13, cy - 3 - k, k < 2 ? 'm' : 'l'); if (k < 2) put(14, cy - 3 - k, 'd'); } put(13, cy - 7, 's'); put(17, cy + 1, 'l'); put(18, cy + 1, 's');
    });
    // 사제 유니크 — 모닝스타: 둥근 쇠공에 사방으로 가시
    const mstar = o => cellWeapon(21, 13, 2, 6, macePal(o), put => {
      const cy = 6; put(0, cy, 'G'); for (let x = 1; x < 11; x++) put(x, cy, x === 1 || x === 9 ? 'G' : x % 2 ? 'h' : 'H');
      const ox = 14; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) put(ox + x, cy + y, x + y < -2 ? 'l' : x + y > 2 ? 'd' : 'm');
      put(ox, cy, 'u'); put(ox - 1, cy - 1, 'l');
      for (let a = 0; a < 360; a += 45) { const t = a * DEG; for (const r of [4, 5]) put(Math.round(ox + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r), r === 5 ? 's' : 'm'); }
    });
    // 사제 3단계 망치: 금빛 큰 망치 머리, 뒤로 퍼지는 별(v3.19, 예전 해 원반), 보석
    const sunham = o => cellWeapon(24, 17, 2, 8, macePal(o, { r: '#ffffff' }), put => {
      const cy = 8; put(0, cy, 'G'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G'); for (let x = 1; x < 13; x++) put(x, cy, x % 3 === 0 ? 'G' : x % 2 ? 'h' : 'H');
      const ox = 16; if (window.NIGHT !== false) { for (const [a, L] of [[0, 7], [90, 8], [180, 7], [270, 8], [45, 6], [135, 6], [225, 6], [315, 6]]) { const t = a * DEG; for (let k = 4; k <= L; k++) put(Math.round(ox + Math.cos(t) * k), Math.round(cy + Math.sin(t) * k), k === L ? 's' : 'l'); } } // v3.19 해 원반 → 여덟 갈래 별 (긴 네 줄 · 짧은 대각 네 줄)
      else for (let a = 0; a < 360; a += 15) { const t = a * DEG, r = a % 30 ? 6 : 7; for (let k = 5; k <= r; k++) put(Math.round(ox + Math.cos(t) * k), Math.round(cy + Math.sin(t) * k), k === r ? 's' : 'l'); }
      for (let x = 13; x < 20; x++) for (let y = cy - 3; y <= cy + 3; y++) put(x, y, x === 13 || y === cy - 3 ? 'l' : x === 19 || y === cy + 3 ? 'd' : 'm');
      for (let y = cy - 4; y <= cy + 4; y++) { put(14, y, 'l'); put(18, y, 'd'); }
      put(16, cy, 'u'); put(15, cy, 'u'); put(16, cy - 1, 'r');
    });
    // 머스킷 팔레트
    const gunPal = (o, extra) => Object.assign({ s: o.stock, S: o.stock2, b: o.barrel, d: wMix(o.barrel, '#000000', 0.35), l: wMix(o.barrel, '#ffffff', 0.35), B: o.band, k: '#3a3a40', u: o.rune || o.band, w: '#e8ecf0', W: '#a8b0b8' }, extra || {});
    // 거너 레어 — 총검 머스킷
    const bayo = o => cellWeapon(34, 7, 6, 3, gunPal(o), put => {
      const cy = 3, L = 26;
      for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, 's'); put(x, cy + 1, 'S'); } put(0, cy + 2, 'S'); put(1, cy + 2, 'S');
      for (let x = 6; x < 13; x++) put(x, cy, 's'); for (let x = 7; x < L; x++) put(x, cy - 1, x % 9 === 0 ? 'l' : 'b');
      for (const x of o.bands) put(x, cy - 1, 'B'); put(8, cy + 1, 'k'); put(7, cy - 2, 'k');
      put(L - 1, cy, 'B'); put(L, cy, 'W'); for (let x = L + 1; x < L + 7; x++) put(x, cy, x === L + 6 ? 'w' : 'W'); for (let x = L + 1; x < L + 5; x++) put(x, cy + 1, 'w');
    });
    // 거너 유니크 — 나팔총: 짧고 굵은 총신이 나팔처럼 벌어짐, 장식 개머리판
    const blund = o => cellWeapon(29, 9, 6, 4, gunPal(o), put => {
      const cy = 4;
      for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, x % 2 ? 'u' : 's'); put(x, cy + 1, 'S'); } put(0, cy + 2, 'S'); put(0, cy - 2, 'S');
      for (let x = 6; x < 12; x++) put(x, cy, 's'); put(8, cy + 1, 'k'); put(7, cy - 3, 'k');
      for (let x = 7; x < 22; x++) { put(x, cy - 2, 'l'); put(x, cy - 1, x % 5 === 0 ? 'B' : 'b'); }
      for (let x = 22; x < 27; x++) { const f = x - 21; for (let y = cy - 2 - Math.floor(f / 2); y <= cy - 1 + Math.floor(f / 2); y++) put(x, y, y === cy - 2 - Math.floor(f / 2) ? 'l' : x === 26 ? 'd' : 'b'); }
      put(26, cy - 2, 'k'); put(26, cy - 1, 'k'); for (const x of [10, 16]) put(x, cy - 2, 'B');
    });
    // 거너 레전더리 — 쌍열 장총: 위아래 두 총신, 놋쇠 망원 조준경, 룬 새긴 개머리판
    const rifle = o => cellWeapon(36, 9, 6, 5, gunPal(o), put => {
      const cy = 5, L = 32;
      for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, 's'); put(x, cy + 1, 'S'); } put(0, cy + 2, 'S'); put(1, cy + 2, 'S'); put(0, cy - 2, 'S');
      for (let x = 1; x < 5; x++) put(x, cy, 'u');
      for (let x = 6; x < 14; x++) put(x, cy, 's'); put(8, cy + 1, 'k');
      for (let x = 7; x < L; x++) { put(x, cy - 1, 'b'); put(x, cy - 2, x < L - 1 ? 'l' : 'b'); } for (const x of o.bands) { put(x, cy - 1, 'B'); put(x, cy - 2, 'B'); }
      for (let x = 11; x < 21; x++) put(x, cy - 4, x === 11 || x === 20 ? 'k' : 'B'); put(12, cy - 3, 'k'); put(19, cy - 3, 'k'); put(20, cy - 4, 'u');
      put(L, cy - 1, 'k'); put(L, cy - 2, 'k'); put(L - 2, cy - 3, 'B');
    });
    const K = WEAP.knight, R = WEAP.ranger, M = WEAP.mage, Pr = WEAP.priest, Gn = WEAP.gunner;
    K[1] = zwei({ handle: '#2a3448', gold: '#c0c8d8', mid: '#a8b8d0', edge: '#f0f8ff', dark: '#5a6a88', rune: '#4f8dff', gem: '#4f8dff' });
    K[2] = flamb({ handle: '#2a1a2a', gold: '#c9a24a', mid: '#4a3e5a', edge: '#d8b8ff', dark: '#241a30', rune: '#b05cff', gem: '#b05cff' });
    K[3] = slayer({ handle: '#5a1a10', gold: '#e8a830', mid: '#d09a38', edge: '#ffe49a', dark: '#6a3e10', rune: '#ff6a2a', gem: '#ff3020' });
    R[1] = kukri({ handle: '#2a3448', gold: '#c0c8d8', mid: '#b8c8e0', edge: '#ffffff', rune: '#4f8dff' });
    R[2] = serr({ handle: '#2a1a2a', gold: '#c9a24a', mid: '#5a3e6a', edge: '#e8c8ff', rune: '#b05cff' });
    R[3] = fang({ handle: '#3a0e10', gold: '#5a1018', mid: '#a82434', edge: '#ff7080', rune: '#ffc890' }); // v1.09 흰 날 → 핏빛 날
    M[1] = claw({ wood: '#6b4a2a', band: '#c0c8d8', orb1: '#1a3a8a', orb2: '#4a80ff', orb3: '#e0f0ff' });
    M[2] = moon({ wood: '#3a2430', wood2: '#5a3a4a', band: '#c9a24a', crescent: '#e0c070', orb1: '#5a2a8a', orb2: '#b070ff', orb3: '#f0d8ff', star: '#f0d8ff' });
    M[3] = sunst({ wood: '#a8782a', wood2: '#e0b050', band: '#e8b040', crescent: '#f0c050', star: '#fff0b0', orb1: '#a0300e', orb2: '#ff9a3a', orb3: '#fff0b0' });
    Pr[1] = hammer({ head: '#8d9097', hi: '#e6e8ec', lo: '#4d4f55', grip: '#c0c8d8', gem: '#4f8dff' });
    Pr[2] = mstar({ head: '#4a3e5a', hi: '#c8a8f0', lo: '#241a30', grip: '#c9a24a', gem: '#b05cff', spike: '#e0c8ff' });
    Pr[3] = sunham({ head: '#e8a828', hi: '#ffe08a', lo: '#8a5418', grip: '#c9952a', gem: '#ff5a1a', spike: '#ffc040' });
    Gn[1] = bayo({ stock: '#7a5232', stock2: '#4a3020', barrel: '#a8acb4', band: '#c9a24a', bands: [10, 16, 22] });
    Gn[2] = blund({ stock: '#2a1a2a', stock2: '#1a1018', barrel: '#5a5a68', band: '#c9a24a', rune: '#b05cff' });
    Gn[3] = rifle({ stock: '#1a1418', stock2: '#0e0a0c', barrel: '#3a3e3a', band: '#a89868', bands: [10, 17, 24, 29], rune: '#7aff9a' });
  }

  const TIER_FX = [null, { c: '120,170,255', p: ['#9fc8ff', '#ffffff'] }, { c: '190,110,255', p: ['#c890ff', '#f0d8ff'] }];

  const LEGEND_FX_COL = { knight: { c: '255,180,60', p: ['#ffc040', '#ff9a2e'] }, ranger: { c: '255,60,70', p: ['#ff4050', '#c02030'] }, mage: { c: '255,140,50', p: ['#ffb060', '#ff7a2a'] }, priest: { c: '255,190,80', p: ['#ffc040', '#ff9a2e'] }, gunner: { c: '110,255,150', p: ['#7aff9a', '#30c060'] } };
 // v1.09 흰 불티 빼고 직업색으로
  // ================================================================ v2.40 RGB? (v2.56 RBY?에서 이름 변경) — 레전더리 위 등급. 모든 직업 공통 이름, 기본 무기 도트, 피의 제단에서만 0.5%
  // 기본 공격력은 레어 수준(12), 이번 런에 모은 빛 조각(분노·평온·희망의 빛 합계) 4개마다 +1. 무기는 가끔 흰·빨·파·초로 깜빡인다
  const RBY_HEX = ['#ffffff', '#ff3a3a', '#4a8cff', '#5ad84a'], RBY_RGB = ['255,255,255', '255,58,58', '74,140,255', '90,216,74'];

  const rbyShards = () => (G && G.pal ? (G.pal.r || 0) + (G.pal.b || 0) + (G.pal.g || 0) : 0);

  const rbyPal = c => (G && G.palTot ? G.palTot[c] || 0 : G && G.pal ? G.pal[c] || 0 : 0);
 // v3.25 빛을 써도 줄지 않게 (이번 원정에 모은 개수)
  function rbyVal() { return 15 + Math.floor(rbyPal('r') / 2); }
 // v2.55 기본 15 · 분노의 빛 2개마다 공격력 +1
  function rbyOpts() { const o = [], cd = Math.min(30, Math.floor(rbyPal('b') / 2)), cr = Math.min(30, Math.floor(rbyPal('g') / 2)); if (cd) o.push({ k: 'cdr', v: cd }); if (cr) o.push({ k: 'crit', v: cr }); return o; }
 // 평온 → 쿨타임 · 희망 → 치명타 (v2.55 각 2개마다 1%, 최대 30%)
  // RGB? 고유 도트: 직업별 무기 꼴은 유지하되 잿빛 몸체 + 빨·파·초 세 면의 프리즘 보석 + 날·총신의 삼색 상감. 크기는 기본 무기와 비슷하게
  const RBY_PAL = { g: '#2a2630', a: '#3e3a46', A: '#625e6c', s: '#9a96a4', W: '#ece8f4', R: '#e0303a', B: '#3a7cff', Y: '#4ac83a', r: '#8a1820', b: '#1a3a8a', y: '#1e6a14' };

  const RBY3 = ['R', 'B', 'Y'];

  // v3.19 RGB? 리디자인: 검은 무광 몸체 + LED 띠. LED 칸(0~9 · x · y = 무지개 12단계)은 매 0.09초마다 한 단계씩 밀려 손잡이 → 끝으로 흐름
  const RBY_KEYS = '0123456789xy', RBY_BODY = { n: '#0e0e14', c: '#1c1c26', C: '#2c2c3a', e: '#62627a', E: '#34344a', W: '#ffffff' };

  const RBY_ROWS = {"knight":{"rows":["......1.......................",".....ce.......................","......eeeeeeeeeeeeeeeeeee.....","C.....ecccccccccccccccccceee..","0CcCcCCc23456789xy012345678cWW","C.....EccccccccccccccccccEEE..","......EEEEEEEEEEEEEEEEEEE.....",".....cE.......................","......1......................."],"px":3,"py":4},"ranger":{"rows":["...............","....1..........","....Ceeeeeee...","0CcCe23456789WW","....CEEEEEEE...","....1..........","..............."],"px":2,"py":3},"mage":{"rows":[".........................","...................e.....","..................e..y0..",".................CC.yW12.",".................C.yW1234","cCc0cCc1cCc2cCc3ce.012345",".................C.123456",".................CC.3456.","..................E..56..","...................E.....","........................."],"px":5,"py":5},"priest":{"rows":["...........CCCC...","..........eeeeee..","..........Cc2c4cC.","..........Cc3c5cC.","cc0cc1cc2cCc4c6cCW","..........Cc5c7cC.","..........Cc6c8cC.","..........EEEEEE..","...........nnnn..."],"px":2,"py":4},"gunner":{"rows":["...........................",".........e..............e..","CCCCCCCCCCCC0123456789xy01W","c12345ccccccccccccccccccccE","nnnnnnnnEnnn...............",".......nn.CC..............."],"px":6,"py":3}};

  const rbyHue = h => { h = ((h % 1) + 1) % 1; const i = Math.floor(h * 6), f = h * 6 - i, v = 1, s = 0.82, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s), c = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; return '#' + c.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };

  const RBY_LED = [];

  const RBY_RAIN = [0, 1, 2, 3, 4, 5].map(i => rbyHue(i / 6));
 // 불티 색 (무지개 여섯)
  function rbyRGB(off) { const h = rbyHue((time + (off || 0)) / 1.1); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); }
 // 1.1초에 한 바퀴 도는 무지개 'r,g,b'
  const rbyLedPal = f => RBY_LED[f] || (RBY_LED[f] = Object.assign({}, RBY_BODY, ...[...RBY_KEYS].map((k, i) => ({ [k]: rbyHue((i - f) / 12) }))));

  let RBY_W = null;

  function rbyWeapons() {
    if (RBY_W) return RBY_W;
    RBY_W = {};
    for (const cls in RBY_ROWS) { const o = RBY_ROWS[cls]; RBY_W[cls] = cellWeapon(o.rows[0].length, o.rows.length, o.px, o.py, rbyLedPal(0), put => o.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') put(x, y, r[x]); })); }
    return RBY_W;
  }

  const rbyBase = (cls, fb) => rbyWeapons()[cls] || fb;

  function makeRBY(cls) { return { id: SAVE.nextId++, grade: 'rby', slot: 'weapon', cls, name: 'RGB?', stat: SLOTS[0].stat, val: 15, opts: [], fx: null, lv: 0, fail: 0, efx: null, set: null, curse: null, wk: 0 }; }

  function rbyFrame(off) { const p = (time + off) % 1.7; return p < 0.32 ? Math.floor(p / 0.08) : -1; }
 // 1.7초마다 0.32초 동안 흰 → 빨 → 파 → 초
  const RBY_TINT = new WeakMap();

  function rbyTex(b) { // v3.19 무기 전체 깜빡임 → LED 무지개 흐름 (12장면 팔레트만 바꿔 끼움)
    if (!b.cells) return b;
    const f = Math.floor(time / 0.09) % 12;
    let m = RBY_TINT.get(b); if (!m) RBY_TINT.set(b, m = []);
    return m[f] || (m[f] = Object.assign({}, b, { pal: Object.assign({}, b.pal, rbyLedPal(f)), rot: {} }));
  }

  let tierCache = { key: null, t: 0 };

  function weaponTier(cls) {
    cls = cls || (G ? G.cls : CUR);
    const id = (SAVE.equipBy[cls] || {}).weapon, key = cls + ':' + id + ':' + SAVE.inv.length;
    if (tierCache.key === key) return tierCache.t;
    const it = id != null ? SAVE.inv.find(i => i.id === id) : null;
    tierCache = { key, t: it ? TIER_OF[it.grade] : 0 };
    return tierCache.t;
  }

  const weaponTex = cls => { const it = eqWeapon(cls); if (it && it.wk != null && it.cls === cls) { const W0 = wcat(cls)[it.wk]; if (W0) return it.grade === 'rby' ? rbyTex(rbyBase(cls, W0.w)) : W0.w; } return WEAP[cls][weaponTier(cls)]; };
 // v2.03 도감 무기는 그 무기 도트
  function tierFx(cls) { const t = weaponTier(cls); { const it = eqWeapon(cls); if (it && it.grade === 'rby') { return { c: rbyRGB(0), p: RBY_RAIN }; } /* v3.19 휘두른 자국 · 불티도 무지개 흐름 */ } return t === 3 ? LEGEND_FX_COL[cls] : TIER_FX[t]; }

  // 무기 위에 등급 연출: 레어 — 칼날을 훑는 반짝임 / 유니크 — 보랏빛 맥동과 불티 / 레전더리 — 직업색 광채와 불꽃
  function weaponAura(tex, x, y, ang, cls, scale = 1) {
    return; // v3.19 무기를 들었을 때 등급 연출(덧칠 · 반짝임 · 불티)은 쓰지 않음 (사용자 결정) — 아래는 다시 켤 때를 위해 남겨 둠
    const t = weaponTier(cls); if (!t || !G) return;
    if (cls === 'knight' && wSkill() === 'bread') return; // v2.19 바게트는 반짝임·덧칠 없이 부러졌을 때와 같은 빵 색
    const fx = tierFx(cls), ux = Math.cos(ang), uy = Math.sin(ang), reach = tex.reach * scale;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (t >= 2) { ctx.globalAlpha = (t === 3 ? 0.12 : 0.16) + Math.sin(time * (t === 3 ? 7 : 4)) * (t === 3 ? 0.05 : 0.08); drawBlade(tex, x, y, ang, 1, false, scale, 'lighter'); ctx.globalAlpha = 1; } // v1.09: 레전더리 덧칠 0.3 → 0.12 (하얗게 날아가던 문제)
    const ph = (time % 1.6) / 0.35;
    if (ph < 1) { const k = 0.2 + ph * 0.8, gx = x + ux * reach * k, gy = y + uy * reach * k; ctx.fillStyle = `rgba(255,255,255,${1 - ph * 0.5})`; ctx.fillRect(Math.round(gx) - 1, Math.round(gy) - 1, 2, 2); ctx.fillStyle = `rgba(${fx.c},.7)`; ctx.fillRect(Math.round(gx) - 2, Math.round(gy), 4, 1); ctx.fillRect(Math.round(gx), Math.round(gy) - 2, 1, 4); }
    ctx.restore();
    if (t >= 2 && Math.random() < (t === 3 ? 0.3 : 0.18)) { const k = rand(0.3, 1); G.parts.push({ x: x + ux * reach * k + rand(-2, 2), y: y + uy * reach * k + rand(-2, 2), vx: rand(-8, 8), vy: rand(-30, -10), t: rand(0.3, 0.6), c: pick(fx.p), g: 0, glow: true }); }
  }

  // v2.19 피격 흰 번쩍임: ctx.filter('brightness') 대신 한 번 밝혀 둔 사본을 쓴다 (필터는 그릴 때마다 느림)
  const WHITE_BLADE = new WeakMap(), brightHex = h => '#' + [1, 3, 5].map(i => Math.min(255, parseInt(h.slice(i, i + 2), 16) * 3).toString(16).padStart(2, '0')).join('');

  function whiteBlade(b) {
    let w = WHITE_BLADE.get(b); if (w) return w;
    if (b.cells) { const pal = {}; for (const k in b.pal) pal[k] = typeof b.pal[k] === 'string' && b.pal[k][0] === '#' && b.pal[k].length >= 7 ? brightHex(b.pal[k]) : b.pal[k]; w = Object.assign({}, b, { pal, rot: {} }); }
    else if (b.c) { const [c, g] = mkCanvas(b.c.width, b.c.height); g.filter = 'brightness(3)'; g.drawImage(b.c, 0, 0); w = Object.assign({}, b, { c }); }
    else w = b; WHITE_BLADE.set(b, w); return w;
  }

  let SWAP_DRAW = false;
 // v3.25 무기 바꾸기 모션 중 (50_swap.js)
  let ROLL_HIDEW = false;
 // v3.19 구르기 공중 동작 중엔 손에 든 무기를 그리지 않음 (몸과 따로 돌아 어색함)
  function drawBlade(b, x, y, ang, alpha = 1, white, scale = 1, comp) {
    if (ROLL_HIDEW) return;
    if (SWAP_DRAW) { const m = SWAPFX.mod(b, x, y, ang); if (!m) return; b = m.b; x = m.x; y = m.y; ang = m.ang; alpha *= m.a; if (m.w) white = true; } // v3.25 무기 바꾸기 모션
    const ash = ASH_DRAW && !comp; if (ash) b = ashBlade(b); // v1.99 잿불 외형
    if (white) b = whiteBlade(b);
    if (b.cells) { // v1.05: 배율도 칸 단위, 칸 경계를 2px 격자에 맞춤
      const r = rotW(b, ang, scale);
      ctx.save(); ctx.globalAlpha = alpha; if (comp) ctx.globalCompositeOperation = comp;
      if (ash && !white) { const A = auraOf(r.c, 2); ctx.drawImage(A.c, snap2(x) - r.o + 1 - A.p, snap2(y) - r.o + 1 - A.p); }
      ctx.drawImage(r.c, snap2(x) - r.o + 1, snap2(y) - r.o + 1); ctx.restore(); return; // r.o는 홀수 → 캔버스 원점이 짝수 좌표
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    if (comp) ctx.globalCompositeOperation = comp;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(ang);
    ctx.scale(scale, Math.cos(ang) < 0 ? -scale : scale);
    ctx.drawImage(b.c, -b.pivotX, -b.pivotY);
    ctx.restore();
  }


  // 3x5 도트 숫자
  const DIGITS = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
    '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '!': '010010010000010', '+': '000010111010000',
    'H': '101101111101101', 'I': '111010010010111', 'T': '111010010010010',
  };

  const NUMC = new Map();
 // v1.17 숫자 그림을 문자열·색·크기마다 한 장으로
  function drawNumber(str, x, y, color, s) {
    if (!(s > 0)) s = 2; // v2.40 크기가 없거나 잘못되면 기본 크기로 (0 크기 그림은 drawImage 오류 → 렌더 중단)
    if (OPT) { str = String(str); const key = str + '|' + color + '|' + s; let c = NUMC.get(key);
      if (!c) { const w0 = str.length * 4 * s - s, [cv2, g] = mkCanvas(w0 + 2, 5 * s + 2); let cx0 = 0; for (const ch of str) { const d = DIGITS[ch]; if (d) for (let i = 0; i < 15; i++) if (d[i] === '1') { const px = cx0 + (i % 3) * s, py = Math.floor(i / 3) * s; g.fillStyle = '#000'; g.fillRect(px + 1, py + 1, s, s); g.fillStyle = color; g.fillRect(px, py, s, s); } cx0 += 4 * s; } c = cv2; if (NUMC.size > 300) NUMC.clear(); NUMC.set(key, c); }
      ctx.drawImage(c, Math.round(x - (str.length * 4 * s - s) / 2), Math.round(y)); return; }
    const w = str.length * 4 * s - s;
    let cx = Math.round(x - w / 2);
    for (const ch of str) {
      const d = DIGITS[ch]; if (!d) { cx += 4 * s; continue; }
      for (let i = 0; i < 15; i++) if (d[i] === '1') {
        const px = cx + (i % 3) * s, py = Math.round(y) + Math.floor(i / 3) * s;
        ctx.fillStyle = '#000'; ctx.fillRect(px + 1, py + 1, s, s);
        ctx.fillStyle = color; ctx.fillRect(px, py, s, s);
      }
      cx += 4 * s;
    }
  }

;
