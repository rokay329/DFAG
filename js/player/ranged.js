'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/ranged.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ 마법사 · 사제 · 거너
  const RANGED = () => G.cls === 'mage' || G.cls === 'gunner';

  // v0.72 직업 밸런스: 원거리는 안전한 대신 화력을 낮추고, 근접은 직업 패시브로 버티게 (v2.23 기사 흘려내기 · 암살자 베어내기 · 사제 신의 가호)
  const GUN_RELOAD = 1.2, GUN_MAG = 5, GUN_RANGE = 400;
        // 거너: 5발 발사 후 총을 두 바퀴 돌려 장전
  const MAGE_MANA_MAX = 100, MAGE_BOLT_COST = 20, MAGE_MANA_REGEN = 32;

  const MELEE_DR = 0.9;
                                        // v2.23~24 직업 패시브: 피격 10% 흘려냄 · 처치 회복 없음
  const RANGED_HB = 5;
 // v2.25 원거리(거너 탄·마법사 탄)만 적 판정 +5px
  const SURGE_T = 3;
 // v2.24 마법사 마나 격류: 점멸 뒤 3초
  const meleeKeep = () => { const P = G.player, c = G.cls; if (P.counterT > 0) return 0.7; // v2.33 반격 시간: 직업 회피 판정 30%
    if (c === 'mage') return P.surgeT > 0 ? MELEE_DR : 1; if (c === 'ranger') return P.state === 'attack' ? MELEE_DR : 1; return MELEE_DR; };
 // 기사 흘려내기 · 사제 신의 가호 · 거너 교활(상시) · 암살자 베어내기(평타 중) · 마법사 마나 격류(점멸 뒤)
  const heroHand = () => { const P = G.player; return { x: P.x + P.face * 7 - Math.cos(P.blade) * (P.recoil || 0) * 4, y: P.y - 5 - Math.sin(P.blade) * (P.recoil || 0) * 4 }; };
 // v2.43 새 정면 도트: 앞발(옆구리) 위치
  // v2.43 공격 모션: 예비동작(움츠리며 뒤로 당김) → 타격(앞으로 늘어나며 내딛음) → 여운(탄성 있게 흔들리며 제자리로)
  function strikePose(t, w, s, r, ang, face, amp) {
    const cx = Math.cos(ang), cy = Math.sin(ang) * 0.6;
    if (t < w) { const k = easeOut(t / w); return { dx: -cx * 2 * k * amp, dy: -cy * 2 * k * amp, sx: 1 + 0.08 * k * amp, sy: 1 - 0.1 * k * amp, rot: -0.16 * face * k }; }
    if (t < w + s) { const k = easeOut((t - w) / s); return { dx: cx * (6 * k - 2) * amp, dy: cy * (6 * k - 2) * amp, sx: 1 + (0.08 + 0.06 * Math.sin(Math.PI * k)) * amp, sy: 1 - (0.1 - 0.04 * k) * amp, rot: (-0.16 + 0.38 * k) * face }; }
    const k = clamp((t - w - s) / Math.max(r, 0.01), 0, 1), d = Math.exp(-4.5 * k) * Math.cos(k * 8);
    return { dx: cx * 4 * amp * d, dy: cy * 4 * amp * d, sx: 1 + 0.08 * amp * d, sy: 1 - 0.06 * amp * d, rot: 0.22 * face * d };
  }

  let PPOSE = null;

  function playerPose() {
    const P = G.player, cls = G.cls; if (P.dead) return null;
    if (P.state === 'attack') { const st = swingTable()[P.combo] || SWING[0]; return strikePose(P.t, st.wind, st.swing, st.rec, P.atkAng, P.face, st.heavy ? 1.4 : 1); }
    if (P.state === 'butt') return strikePose(P.t, 0.05, 0.08, 0.15, P.ang, P.face, 1.2);
    if (P.state === 'krs' || P.state === 'ars' || P.state === 'grs' || P.state === 'mrs' || P.state === 'prs') return SKP.pose(P); // v3.22 기술 공용 몸 동작 (41_krs.js)
    if (P.state === 'rattack' && cls === 'mage') return strikePose(P.t, 0.05, 0.06, 0.16, P.atkAng == null ? P.ang : P.atkAng, P.face, 0.8);
    if (SWAPFX.on()) return SWAPFX.pose(P); // v3.25 무기 바꾸기: 몸 동작
    if (cls === 'gunner' && P.recoil > 0) { const rc = Math.min(2.5, P.recoil), a = P.blade; return { dx: -Math.cos(a) * rc * 2, dy: -Math.sin(a) * rc, sx: 1 - 0.05 * rc, sy: 1 + 0.05 * rc, rot: -0.12 * P.face * rc }; }
    return null;
  }

  const walkFr = P => P.state === 'idle' && P.moving ? Math.floor(time / 0.08) % 4 : P.state === 'idle' && !P.dead && Math.floor(time / 0.6) % 2 ? -2 : -1;
 // v2.43 월드 플리퍼식 걷기 4프레임 (80ms) · v2.50 멈춰 있으면 0.6초마다 숨 쉬듯 1칸 (-2)
  // v2.50 숨 고르기 장면: 발 두 줄은 그대로 두고 그 바로 위 한 줄을 접어 머리·몸통이 1칸 내려앉음
  const IDLE_ROW = { hKnight: 10, hRanger: 11, hMage: 17, hPriest: 14, hGunner: 12 };
 // 접을 몸통 줄 (손·버클·눈 줄은 피함)
  const idleMap = m => { const k = m + 'I'; if (!MAPS[k]) { const R = MAPS[m], H = R.length, r = IDLE_ROW[m] != null ? IDLE_ROW[m] : H - 3; MAPS[k] = ['.'.repeat(R[0].length)].concat(R.slice(0, r), R.slice(r + 1)); PLAYER_MAPS.add(k); } return k; };

  // v2.50 시선: 바라보는 방향(조준·공격 방향)에 좌우 성분이 있으면 눈을 앞쪽으로 1칸 쏠리게 한 도트를 쓴다. 바로 위·아래를 볼 때는 정면 그대로
  const GAZE_EYE = { hKnight: [6, [10, 14], 'S', 'S'], hRanger: [5, [9, 13], 'L', 'm'], hMage: [10, [10, 14], 'o', 'W'], hPriest: [8, [9, 13], 'S', 'S'] };
 // [윗줄, 눈 열, 윗칸·아랫칸 메울 얼굴색]
  const gazeMap = k => {
    const g = k + 'G'; if (MAPS[g]) return g;
    const base = Object.keys(GAZE_EYE).concat(['hGunner']).find(b => k.startsWith(b)); if (!base) return k;
    const R = MAPS[k].map(r => [...r]), off = /^[.]+$/.test(MAPS[k][0]) ? 1 : 0; // 숨 고르기·걷기 출렁 장면은 한 줄 아래
    if (base === 'hGunner') { const y = 6 + off; R[y][14] = 'Z'; R[y][15] = 'k'; R[y + 1][14] = 'Z'; R[y + 1][15] = 'X'; } // 늑대: 두 눈 모두 흰자는 뒤·동공은 앞
    else { const [y0, cols, f1, f2] = GAZE_EYE[base], y = y0 + off, top = cols.map(c => R[y][c]), bot = cols.map(c => R[y + 1][c]);
      cols.forEach(c => { R[y][c] = f1; R[y + 1][c] = f2; }); cols.forEach((c, i) => { R[y][c + 1] = top[i]; R[y + 1][c + 1] = bot[i]; }); }
    MAPS[g] = R.map(r => r.join('')); PLAYER_MAPS.add(g); return g;
  };

  const gazeSide = P => { const a = P.state === 'attack' || P.state === 'butt' ? P.atkAng : P.ang; return a != null && Math.abs(Math.cos(a)) > 0.38; };

  // v2.95 눈 깜빡임: 가끔 한 번, 두 번에 한 번은 연달아 두 번. 감은 눈은 정면 도트에서 눈 칸만 고침 (숨 고르기·걷기 장면은 한 줄 아래)
  const BLINK_EYE = {
    hKnight: (R, o, d) => [10, 14].forEach(c => { R[6 + o][c + d] = 'S'; }),
    hRanger: (R, o, d) => [9, 13].forEach(c => { R[5 + o][c + d] = 'L'; R[6 + o][c + d] = 'k'; }),
    hMage: (R, o, d) => [10, 14].forEach(c => { R[10 + o][c + d] = 'o'; R[11 + o][c + d] = 'k'; }),
    hPriest: (R, o, d) => [9, 13].forEach(c => { R[8 + o][c + d] = 'S'; R[9 + o][c + d] = 'v'; }),
    hGunner: (R, o) => [9, 10, 14, 15].forEach(c => { R[6 + o][c] = 'g'; R[7 + o][c] = 'k'; }),
  };

  const blinkMap = k => {
    const g = k + 'B'; if (MAPS[g]) return g;
    const base = Object.keys(BLINK_EYE).find(b => k.startsWith(b)); if (!base || !MAPS[k]) return k;
    const R = MAPS[k].map(r => [...r]), off = /^[.]+$/.test(MAPS[k][0]) ? 1 : 0;
    BLINK_EYE[base](R, off, base !== 'hGunner' && k.endsWith('G') ? 1 : 0); MAPS[g] = R.map(r => r.join('')); PLAYER_MAPS.add(g); return g; // 옆을 볼 때(시선 도트)는 눈이 앞으로 1칸
  };

  const heroBlink = P => { if (P.dead || P.hurtT > 0) return false; const t = time % 8.6; return t < 0.12 || (t >= 4.3 && t < 4.42) || (t >= 4.6 && t < 4.72); };

  const upKey = k => k.replace(/^(h[A-Z][a-z]+)/, '$1Up');
 // v3.96 뒷모습 도트 키 (hKnightW1 → hKnightUpW1)
  const backView = P => !!P && !P.dead && ((P.moving && P.upMove) || P.backHold /* v4.19 컷신: 서 있어도 뒷모습 (잿빛 왕과 대화) */) && (P.state === 'idle' || (P.state === 'dodge' && !P.rolling && G.cls === 'mage'));
 // 멈추면 정면으로
  const isUpAtk = P => !!P && !P.dead && (((P.state === 'attack' || P.state === 'rattack' || P.state === 'butt') && Math.sin(P.atkAng != null ? P.atkAng : P.ang) < -0.5) || (G.cls === 'gunner' && P.state === 'idle' && !P.moving && time - (P.shotAt || -9) < 0.45 && Math.sin(P.ang) < -0.5));
 // v3.96 위로(대각선 위 포함) 공격 · 사격: 뒷모습 (그레이브는 쏜 뒤 0.45초 유지)
  const upAtkKey = (P, m) => { const st = swingTable()[P.combo] || swingTable()[0]; return m + (P.state === 'attack' && st && P.t < st.wind ? 'UpA1' : P.state === 'attack' && P.combo === 2 ? 'UpA3' : 'UpA2'); };
 // 감아올림 → 휘두름 (3타 마무리)
  const heroMap = (k, P) => { if (backView(P)) { const u = upKey(k); if (!MAPS[u] && /I$/.test(k) && MAPS[upKey(k.slice(0, -1))]) idleMap(upKey(k.slice(0, -1))); /* 뒷모습 대기 그림 */ if (MAPS[u]) return u; } const g = gazeSide(P) ? gazeMap(k) : k; return heroBlink(P) ? blinkMap(g) : g; };

  const walkMap = (m, f) => f === -2 ? idleMap(m) : f < 0 ? m : MAPS[m + 'W' + f] ? m + 'W' + f : m;
 // v2.44 W0·W2가 있으면 그 장면 (기사 망토·고양이 머플러가 휘날림)
  // ================================================================ v2.51 대기 동작: 아무 입력이 없으면 12초부터 고유 동작을 계속 반복, 30초부터 휴식(졸기). 입력하면 바로 끝남
  let IDLE_PING = false;
 // 키·마우스·터치 입력이 있었음
  const IDLE_T2 = 12, IDLE_T3 = 30;

  const IDLE_SEQ = { // 2단계 [장면, 초]
    knight: [[0, 0.5], [1, 0.5], [0, 0.5], [1, 0.5], [0, 0.5]],
    ranger: [[0, 0.28], [1, 0.28], [0, 0.28], [1, 0.28], [0, 0.28], [1, 0.28]],
    mage: [[0, 0.5], [1, 0.7], [2, 0.6]],
    priest: [[0, 0.7], [1, 0.45], [2, 0.45], [1, 0.45], [2, 0.45]],
    gunner: [[0, 0.1], [1, 0.1], [2, 0.1], [0, 0.1], [1, 0.1], [2, 0.1], [3, 0.9]],
  };

  function idleAct(P) {
    const t = P.idleT || 0; if (t < IDLE_T2 || P.dead || P.state !== 'idle' || P.moving) return null;
    if (t >= IDLE_T3) return { st: 3, f: Math.floor((t - IDLE_T3) / 0.55) % 3 };
    const seq = IDLE_SEQ[G.cls] || []; let u = (t - IDLE_T2) % seq.reduce((n, q) => n + q[1], 0); // v2.51 고유 동작을 쉬지 않고 이어 가다가 30초에 졸기로
    for (const [f, d] of seq) { if (u < d) return { st: 2, f }; u -= d; }
    return null;
  }

  // 장면 도트: 원래 도트를 고쳐 만든다 (눈 감기·귀 접기·모자 내리기·머리 1칸 내려앉기). 무기·손·Zz는 위에 덧그림
  const IDLE_ED = {
    set: (R, y, x, c) => { if (R[y] && x >= 0 && x < R[y].length) R[y][x] = c; },
    stamp: (R, y, x, rows) => rows.forEach((r, i) => [...r].forEach((c, j) => { if (c !== ' ') IDLE_ED.set(R, y + i, x + j, c); })),
    drop: (R, row) => { R.splice(row, 1); R.unshift(Array(R[0].length).fill('.')); },
    shift: (R, y0, y1, dy) => { const B = R.slice(y0, y1 + 1).map(r => r.slice()); for (let i = y0; i < y0 + dy; i++) R[i] = Array(R[0].length).fill('.'); B.forEach((r, i) => r.forEach((c, j) => { if (c !== '.') R[y0 + i + dy][j] = c; })); },
  };

  const IDLE_EYES = {
    hKnight: R => { const s = IDLE_ED.set; [10, 14].forEach(c => s(R, 6, c, 'S')); [9, 10, 14, 15].forEach(c => s(R, 7, c, 'v')); },
    hRanger: R => { const s = IDLE_ED.set; [9, 13].forEach(c => { s(R, 5, c, 'L'); s(R, 6, c, 'm'); }); [8, 9, 13, 14].forEach(c => s(R, 6, c, 'k')); },
    hPriest: R => { const s = IDLE_ED.set; [9, 13].forEach(c => { s(R, 8, c, 'S'); s(R, 9, c, 'S'); }); [9, 10, 13, 14].forEach(c => s(R, 9, c, 'v')); },
  };

  const earR = R => { for (let y = 0; y < 4; y++) for (let x = 13; x < 17; x++) IDLE_ED.set(R, y, x, '.'); IDLE_ED.stamp(R, 2, 13, ['kkkkk ', 'kqHHHk', 'kqHkkk']); };

  const earL = R => { for (let y = 0; y < 4; y++) for (let x = 6; x < 10; x++) IDLE_ED.set(R, y, x, '.'); IDLE_ED.stamp(R, 2, 4, [' kkkk', 'kHH1k', 'kkk1k']); };

  const IDLE_BOOK = [' kk   kk ', 'keekkkeek', 'kbbekebbk', 'keeekeeek', 'kbbekebbk', 'kpkkkkkpk'];

  const IDLE_BOOK2 = ['     kk  ', ' kk keekk', 'keekkeeek', 'kbbekeebk', 'keeekbeek', 'kbbekeebk', 'kpkkkkkpk'];

  // 장면 정의: ed(R) 도트 고치기, drop 머리 내려앉음, zz Zz 기준칸 [줄, 칸], hand 기사 손 높이
  const IDLE_FR = {
    knight: {
      2: [{ hand: 3 }, { drop: 1, hand: 4 }],
      3: [{ eyes: 1, drop: 1, hand: 4, zz: [0, 18] }, { eyes: 1, hand: 3, zz: [0, 18] }, { eyes: 1, drop: 1, hand: 4, zz: [0, 18] }],
    },
    ranger: {
      2: [{ eyes: 1, ed: R => { IDLE_ED.set(R, 10, 15, 'k'); IDLE_ED.set(R, 10, 16, '.'); IDLE_ED.stamp(R, 7, 12, [' kk', 'kqqk', ' kOk']); IDLE_ED.set(R, 7, 11, 'N'); } },
          { eyes: 1, ed: R => { IDLE_ED.set(R, 10, 15, 'k'); IDLE_ED.set(R, 10, 16, '.'); IDLE_ED.stamp(R, 6, 12, [' kk', 'kqqk', ' kOk', ' kOk']); } }],
      3: [{ eyes: 1, drop: 1, zz: [1, 16] }, { eyes: 1, zz: [1, 16] }, { eyes: 1, drop: 1, zz: [1, 16] }],
    },
    mage: {
      2: [{ ed: R => { IDLE_ED.shift(R, 0, 9, 1); IDLE_ED.set(R, 11, 10, 'W'); IDLE_ED.set(R, 11, 14, 'W'); } },
          { ed: R => { IDLE_ED.shift(R, 0, 9, 1); IDLE_ED.set(R, 11, 10, 'k'); IDLE_ED.set(R, 11, 14, 'k'); } },
          { ed: R => IDLE_ED.stamp(R, 0, 15, [' ky', 'kyyy', ' ky']) }],
      3: [0, 1, 2].map(t => ({ drop: t !== 1, ed: R => { [10, 14].forEach(c => { IDLE_ED.set(R, 10, c, 'o'); IDLE_ED.set(R, 11, c, 'k'); }); }, post: R => { IDLE_ED.stamp(R, (t !== 1 ? 13 : 12) - (t === 2 ? 1 : 0), 15, t === 2 ? IDLE_BOOK2 : IDLE_BOOK); IDLE_ED.set(R, 20, t === 1 ? 22 : 23, 'y'); } })),
    },
    priest: {
      2: [0, 1, 2].map(t => ({ eyes: t >= 1, ed: R => { if (t === 0) earR(R); else { IDLE_ED.stamp(R, 11, 14, ['kk', 'Sk']); const D = [[9, 19], [6, 20], [3, 19]]; for (let i = 0; i < t; i++) { const [y, x] = D[(i + t) % 3]; IDLE_ED.set(R, y, x, 'y'); } } } })),
      3: [0, 1, 2].map(t => ({ eyes: 1, drop: t !== 1, ed: R => { earR(R); earL(R); }, zz: [3, 17] })),
    },
    gunner: {
      2: [{ gun: 'r' }, { gun: 'd' }, { gun: 'u' }, { gun: 'u', smoke: 1 }],
      3: [0, 1, 2].map(t => ({ drop: t !== 1, ed: R => { IDLE_ED.shift(R, 0, 5, 1); IDLE_ED.stamp(R, 7, 9, ['XXXXXXX']); }, post: R => { const a = t === 1 ? 10 : 11; IDLE_ED.stamp(R, a - 1, 9, [' kkkkk ']); IDLE_ED.stamp(R, a, 9, ['kCCCCGk', 'kGCCCCk', 'kkkkkkk']); }, zz: [2, 17] })),
    },
  };

  Object.assign(PAL.hMage, { b: '#e0dce6', y: '#e8c060' });
 Object.assign(PAL.hPriest, { y: '#e8c060' });

  const IDLE_BASE = { knight: 'hKnight', ranger: 'hRanger', mage: 'hMage', priest: 'hPriest', gunner: 'hGunner' };

  function idleFrame(P) {
    const a = idleAct(P); if (!a) return null;
    const cls = G.cls, F = ((IDLE_FR[cls] || {})[a.st] || [])[a.f]; if (!F) return null;
    const base = IDLE_BASE[cls], key = base + 'A' + a.st + a.f;
    if (!MAPS[key]) {
      const R = MAPS[base].map(r => [...r]);
      if (F.eyes && IDLE_EYES[base]) IDLE_EYES[base](R);
      if (F.ed) F.ed(R);
      if (F.drop) IDLE_ED.drop(R, IDLE_ROW[base]);
      if (F.post) F.post(R);
      MAPS[key] = R.map(r => r.join('')); PLAYER_MAPS.add(key);
    }
    return { key, F, a };
  }

  // 도트 칸 → 화면 좌표 (drawSprite와 같은 기준: 발밑 가운데, 좌우 반전)
  function idleCell(key, X, Y, flip, cy, cx) {
    const W = MAPS[key][0].length * 2, H = MAPS[key].length * 2, hw = Math.floor(W / 2);
    return { x: flip ? X + hw - (cx + 1) * 2 : X - hw + cx * 2, y: Y - H + cy * 2 };
  }

  const IDLE_ZS = ['ZZZZ', '..Z.', '.Z..', 'ZZZZ'], IDLE_ZB = ['ZZZZZ', '...Z.', '..Z..', '.Z...', 'ZZZZZ'];

  function idleGlyph(x, y, sh) { // 한 톤 + 검정 외곽(상하좌우)
    ctx.fillStyle = '#0b0a0e';
    sh.forEach((r, i) => [...r].forEach((c, j) => { if (c === 'Z') for (const [dy, dx] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const q = (sh[i + dy] || '')[j + dx]; if (q !== 'Z') ctx.fillRect(x + (j + dx) * 2, y + (i + dy) * 2, 2, 2); } }));
    ctx.fillStyle = '#e8e4f0';
    sh.forEach((r, i) => [...r].forEach((c, j) => { if (c === 'Z') ctx.fillRect(x + j * 2, y + i * 2, 2, 2); }));
  }

  function idleZz(fr, X, Y, flip) {
    if (!fr.F.zz) return; const [hy, hx] = fr.F.zz, t = fr.a.f;
    const put = (cy, cx, sh) => { const w = sh[0].length + 2, c = idleCell(fr.key, X, Y, flip, cy, flip ? cx + w - 1 : cx); idleGlyph(c.x + 2, c.y + 2, sh); };
    if (t === 0) put(hy - 5, hx, IDLE_ZS);
    if (t === 1) { put(hy - 6, hx + 1, IDLE_ZS); put(hy - 10, hx + 5, IDLE_ZB); }
    if (t === 2) { put(hy - 7, hx + 2, IDLE_ZS); put(hy - 12, hx + 6, IDLE_ZB); }
  }

  // 기사: 들고 있는 무기를 몸 앞에 꽂아 둠(땅 아래는 잘라서 박힌 것처럼). 손은 얹지 않음
  function idleKnightBlade(fr, tex, X, Y, flip, alpha) {
    const h = 3, a = idleCell(fr.key, X, Y, flip, h + 1, 21), b = idleCell(fr.key, X, Y, flip, h + 1, 22); // 꽂힌 무기는 숨쉬기와 상관없이 제자리
    const gx = (a.x + b.x) / 2 + 1, gy = a.y + 1;
    ctx.save(); ctx.beginPath(); ctx.rect(gx - 200, gy - 200, 400, Y - (gy - 200)); ctx.clip();
    drawBlade(tex, gx, gy, Math.PI / 2, alpha); ctx.restore();
  }

  // 거너: 짧은 총은 손가락으로 돌리고, 긴 총은 어깨에 걸침. 마지막 장면은 총구 연기
  function idleGun(fr, tex, h, P, alpha, back) {
    const short = (tex.reach || 40) <= 28, g = fr.F.gun, f = P.face;
    if (back !== !short) { if (back || !fr.F.smoke) return; } // 긴 총은 몸 뒤(어깨), 짧은 총은 손 앞 · 연기는 늘 앞
    const ang = short ? (g === 'r' ? (f > 0 ? 0 : Math.PI) : g === 'd' ? Math.PI / 2 : -Math.PI / 2) : (f > 0 ? -2.0 : -(Math.PI - 2.0));
    if (!short) h = { x: h.x - f * 2, y: h.y - 6 };
    if (back === !short) drawBlade(tex, h.x, h.y, ang, alpha);
    if (fr.F.smoke && !back) { const L = Math.min(tex.reach || 30, short ? 24 : 40), mx = snap2(h.x + Math.cos(ang) * L), my = snap2(h.y + Math.sin(ang) * L), k = Math.floor(time / 0.15) % 3;
      ctx.fillStyle = '#b8b8c4'; [[0, -2], [2, -4], [2, -6], [0, -8]].slice(0, 2 + k).forEach(([dx, dy]) => ctx.fillRect(mx + dx * f, my + dy * 2 - 2, 2, 2)); }
  }

  function staffTip() { const P = G.player, h = heroHand(); return { x: h.x + Math.cos(P.blade) * 30, y: h.y + Math.sin(P.blade) * 30 }; }

  function goldCasing() { const P = G.player, h = heroHand(); if (typeof CASING !== 'undefined') CASING.spawn('gold', h.x, h.y, P.y, P.ang); }
 // v3.16 그레이브 금색 탄피 (작살총 제외)
  function muzzle() { const P = G.player, h = heroHand(); return { x: h.x + Math.cos(P.blade) * 37, y: h.y - 2 + Math.sin(P.blade) * 37 }; }

  // 직선 위의 적 (along 순 정렬)
  function rayHits(x, y, ang, len, w) {
    const ux = Math.cos(ang), uy = Math.sin(ang), out = [];
    for (const e of G.enemies) {
      if (e.dead) continue;
      const ey = e.y - (e.tall ? e.tall * 0.3 : e.type === 'boss' ? 18 : isElite(e) ? 12 : 8);
      const dx = e.x - x, dy = ey - y, along = dx * ux + dy * uy, perp = Math.abs(dx * uy - dy * ux);
      if (along > -4 && along < len && perp < w + e.r + RANGED_HB) out.push({ e, along }); // v2.25 원거리 판정 여유
    }
    return out.sort((a, b) => a.along - b.along);
  }

  function rayEnd(x, y, ang, len) {
    // 전장 벽에서 멈춘다
    const ux = Math.cos(ang), uy = Math.sin(ang); let L = len;
    if (ux > 0) L = Math.min(L, (A.x1 + 10 - x) / ux); if (ux < 0) L = Math.min(L, (A.x0 - 10 - x) / ux);
    if (uy > 0) L = Math.min(L, (A.y1 + 10 - y) / uy); if (uy < 0) L = Math.min(L, (A.y0 - 40 - y) / uy);
    if (G && G.obs && G.obs.length) for (let k = 6; k < L; k += 5) if (solidAt(x + ux * k, y + uy * k + 10)) { L = k; break; }
    return Math.max(0, L);
  }


  // ---------- 공용: 원거리 기본 공격
  function startRanged() {
    const P = G.player;
    if (G.cls === 'gunner') {
      const near = G.enemies.find(e => !e.dead && dist(e, P) < 30 + e.r && Math.abs(angDiff(angTo(P, e), P.ang)) < 1.3);
      if (near) { if (G.tut && G.tut.step === 1) G.tut.atkN++; return startButt(); } // v4.15 튜토리얼: 가까이에서 개머리판으로 쳐도 공격 1회로 셈
      if (P.reload > 0 || G.harp) return; // 작살이 나가 있으면 못 쏜다
      if (P.ammo <= 0) { startReload(); return; }
      if (G.tut && G.tut.step === 1) G.tut.atkN++;
      return fireMusket();
    }
    P.state = 'rattack'; P.t = 0; P.fired = false; P.atkAng = P.ang;
  }

  function updateRanged(dt, mx, my, hold) {
    const P = G.player, s = G.stats;
    P.t += dt;
    P.x += mx * s.spd * 0.55 * dt; P.y += my * s.spd * 0.55 * dt;
    if (mx || my) P.walk += dt * 8;
    if (G.tut && G.tut.step === 1) G.tut.atkN++;
    if (G.cls === 'mage') {
      P.blade = lerpAng(P.blade, P.ang, dt * 28);
      if (!P.fired && P.t >= 0.05) { P.fired = true; castBolt(); }
      if (P.t >= 0.27) { P.state = 'idle'; if (hold) startRanged(); }
    } else {
      P.blade = P.reload > 0 ? P.ang + (1 - P.reload / (P.reloadMax || GUN_RELOAD)) * TAU * 2 : lerpAng(P.blade, P.ang, dt * 20);
      if (P.t >= gunRate()) P.state = 'idle'; // 현재 연사속도의 절반으로 조정 · v2.16 무기별 연사 간격
    }
  }


  // ---------- 마법사
  function rangedWave() { BDC.onAttack(); /* v3.18 칼날카드 */ const P = G.player; if (G.stats.efx.has('wave3') && ((P.shotN = (P.shotN || 0) + 1) % 3 === 0)) fireWave(P.ang); }

  function castBolt() { rangedWave();
    const P = G.player; P.boltN = (P.boltN || 0) + 1; // v1.76 마력 소모 없음 (다른 PC v1.69 이식)
    const big = P.boltN % 3 === 0, tp = staffTip();
    const em = engShotMods(), foc = engFocus(G.engFoc) ? G.engFoc : null; if (foc) { foc.focusUsed = true; em.mul *= 1.4; em.big = true; } // v2.41 빛의 각인
    G.mproj.push({ kind: 'bolt', x: tp.x, y: tp.y, ang: engAim(tp.x, tp.y, P.ang), sp: big ? 360 : 420, t: 0.72, r: (big ? 7 : 4) * (em.big ? 1.6 : 1), coef: (big ? 1.2 * (uncK() === 'mage11' ? 1.15 : 1) : 0.66) * em.mul, big: big || em.big, hist: [], pierce: em.pierce, foc, hitS: new Set() }); engMainShot(tp.x, tp.y, P.ang, big ? 1.2 : 0.66); // v0.72 밸런스: 0.78/1.4 → 0.66/1.2 (v1.77 90% 하향 되돌림), 사거리 약 300px
    sfx(big ? 'boltBig' : 'bolt');
    G.fx.push({ kind: 'castfx', x: tp.x, y: tp.y, r: big ? 24 : 16, t: 0.2, max: 0.2, col: '#e8c8ff' }); // v2.50 도트 시전 섬광
  }

  function castFireball() {
    if (wSkill() === 'ladle') return castSoup(); // v2.08 국자
    const P = G.player, tp = staffTip(), n = G.stats.fx.has('ashstar') ? 3 : 1;
    P.blade = P.ang;
    for (let i = 0; i < n; i++) {
      const a = P.ang + (i - (n - 1) / 2) * 0.3;
      G.mproj.push({ kind: 'fireball', x: tp.x, y: tp.y, ang: a, sp: 300, t: 0.95, r: 9, coef: 2.2, br: (n > 1 ? 54 : 66) * (uncK() === 'mage12' ? 1.15 : 1), hist: [] });
    }
    if (wSkill() === 'mirror' || pasRoll('mirror')) { const mx = P.x - Math.cos(P.ang) * 42, my = P.y - Math.sin(P.ang) * 30; G.mproj.push({ kind: 'fireball', x: mx, y: my - 10, ang: P.ang, sp: 300, t: 1.1, r: 9, coef: 2.2, br: 66, hist: [] }); G.fx.push({ kind: 'ghost', x: mx, y: my, face: P.face, rot: 0, t: 0.5, max: 0.5, tint: true }); } // v2.08 거울 분신
    P.state = 'rattack'; P.t = 0.08; P.fired = true;
    sfx('fireball'); addShake(2, P.ang + Math.PI);
    G.fx.push({ kind: 'castfx', x: tp.x, y: tp.y, r: 26, t: 0.22, max: 0.22, col: '#ffc070' }); // v2.50 도트 시전 섬광
  }

  function fireBlast(x, y, r, coef, burn) {
    sfx('blast'); addShake(5); flashT = Math.max(flashT, 0.04); flashColor = '#ffb060';
    G.fx.push({ kind: 'boom', x, y, r, t: 0.45, max: 0.45 });
    G.fx.push({ kind: 'ring', x, y, r: 6, grow: r * 3.6, t: 0.25, max: 0.25, c: '#ffd080' });
    for (let i = 0; i < 22; i++) { const a = rand(0, TAU), sp = rand(40, 170); G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 30, t: rand(0.3, 0.7), c: pick(['#ffb060', '#ff6a2a', '#ffe0a0', '#a3161c']), g: 120, glow: true }); }
    splat(x, y, 8, '24,14,10');
    for (const e of G.enemies) {
      if (e.dead || Math.hypot(e.x - x, (e.y - 8 - y) * 1.15) > r + e.r) continue;
      damageEnemy(e, coef, { ang: Math.atan2(e.y - y, e.x - x), grogi: 10, kb: 150, heavy: true, stagger: 0.5, gauge: 4 });
      addBurn(e, burn || 3, 0.22);
    }
  }

  function addBurn(e, dur, coef) { if (e.dead) return; e.burnT = Math.max(e.burnT || 0, dur); e.burnCoef = Math.max(e.burnCoef || 0, coef); if (!(e.burnTick > 0)) e.burnTick = 0.5; }

  function startMeteor() {
    const P = G.player;
    P.gauge = 0; P.state = 'cast'; P.t = 0; P.combo = 0;
    let tx, ty;
    const te = touchAim();
    if (mouse.active > 0) { tx = mouse.x + cam.x; ty = mouse.y + cam.y; } else if (te) { tx = te.x; ty = te.y; } else { tx = P.x + Math.cos(P.ang) * 150; ty = P.y + Math.sin(P.ang) * 150; }
    const d = Math.hypot(tx - P.x, ty - P.y); if (d > 280) { tx = P.x + (tx - P.x) / d * 280; ty = P.y + (ty - P.y) / d * 280; }
    tx = clamp(tx, A.x0 + 20, A.x1 - 20); ty = clamp(ty, A.y0 + 20, A.y1 - 20);
    G.meteor = { x: tx, y: ty, t: 0, dur: 1.0, r: 120, fell: false, post: 0 };
    flashT = 0.1; flashColor = '#ffb060'; sfx('awaken'); addShake(3);
  }

  function updateCast(dt) {
    const P = G.player; P.t += dt;
    P.blade = lerpAng(P.blade, -Math.PI / 2 + P.face * 0.15, dt * 14);
    const tp = staffTip();
    if (Math.random() < 0.9) { const a = rand(0, TAU), r = rand(14, 30); G.parts.push({ x: tp.x + Math.cos(a) * r, y: tp.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, t: 0.22, c: pick(['#ffb060', '#c890ff', '#fff0d0']), g: 0, glow: true }); }
    if (P.t >= 1.05) P.state = 'idle';
  }

  function updateMeteor(dt) {
    const m = G.meteor; if (!m) return;
    m.t += dt;
    if (!m.fell) {
      const k = m.t / m.dur, mx = m.x - (1 - k) * 160, my = m.y - (1 - k) * 420;
      for (let i = 0; i < 3; i++) G.parts.push({ x: mx + rand(-8, 8), y: my + rand(-8, 8), vx: rand(-20, 20) - 60, vy: rand(-60, -20), t: rand(0.3, 0.6), c: pick(['#ffb060', '#ff6a2a', '#5b5560', '#ffe0a0']), g: 0, glow: Math.random() < 0.6 });
      if (m.t >= m.dur) {
        m.fell = true;
        if (wSkill() === 'ashstar2') { G.mmet = G.mmet || []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rand(-0.3, 0.3), r = rand(70, 110); G.mmet.push({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r * 0.7, d: 0.25 + i * 0.09 }); } } // v2.08
        sfx('blast'); sfx('heavy'); addShake(14); flashT = 0.2; flashColor = '#fff0d0'; /* v1.08 역경직 제거 */
        G.fx.push({ kind: 'boom', x: m.x, y: m.y, r: m.r, t: 0.7, max: 0.7 });
        G.fx.push({ kind: 'ring', x: m.x, y: m.y, r: 10, grow: 520, t: 0.35, max: 0.35, c: '#ffd080' });
        G.fx.push({ kind: 'ring', x: m.x, y: m.y, r: 10, grow: 300, t: 0.5, max: 0.5, c: '#ff6a2a' });
        G.fx.push({ kind: 'skybeam', x: m.x, y: m.y, w: 60, c: '255,150,70', t: 0.5, max: 0.5 });
        for (let i = 0; i < 3; i++) crack(m.x + rand(-30, 30), m.y + rand(-16, 16));
        splat(m.x, m.y, 30, '20,12,10');
        for (let i = 0; i < 60; i++) { const a = rand(0, TAU), sp = rand(60, 300); G.parts.push({ x: m.x, y: m.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 60, t: rand(0.4, 1.0), c: pick(['#ffb060', '#ff6a2a', '#ffe0a0', '#5b5560', '#3a3540']), g: 260, floor: m.y + rand(-20, 20), glow: Math.random() < 0.5 }); }
        for (const e of G.enemies) {
          if (e.dead || Math.hypot(e.x - m.x, (e.y - m.y) * 1.15) > m.r + e.r) continue;
          damageEnemy(e, 5.0 * (1 + pasV('meteor')), { ang: Math.atan2(e.y - m.y, e.x - m.x), grogi: 45, kb: 320, heavy: true, stagger: 1.0, gauge: 0 });
          addBurn(e, 4, 0.35);
        }
      }
    } else { m.post += dt; if (m.post > 0.7) G.meteor = null; }
  }

  function updateMProj(dt) {
    for (const pr of G.mproj) {
      pr.hist.push({ x: pr.x, y: pr.y }); if (pr.hist.length > 7) pr.hist.shift();
      if (pr.kind === 'bolt') { // 약한 유도
        let best = null, bd = 170;
        for (const e of G.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.x - pr.x, e.y - 8 - pr.y);
          if (d < bd && Math.abs(angDiff(Math.atan2(e.y - 8 - pr.y, e.x - pr.x), pr.ang)) < 0.9) { bd = d; best = e; }
        }
        if (best) pr.ang = lerpAng(pr.ang, Math.atan2(best.y - 8 - pr.y, best.x - pr.x), dt * 3.2);
        if (G.eng && engHas('r_r1')) { let bb = null, bd2 = 280; for (const e of G.enemies) { if (e.dead || !(e.brand > 0)) continue; const d = Math.hypot(e.x - pr.x, e.y - 8 - pr.y); if (d < bd2 && Math.abs(angDiff(Math.atan2(e.y - 8 - pr.y, e.x - pr.x), pr.ang)) < 1.3) { bd2 = d; bb = e; } } if (bb) pr.ang = lerpAng(pr.ang, Math.atan2(bb.y - 8 - pr.y, bb.x - pr.x), dt * (engDone('r_r1') ? 12 : 6)); } // v2.41 조준 낙인
      }
      const ox = pr.x, oy = pr.y; pr.x += Math.cos(pr.ang) * pr.sp * dt; pr.y += Math.sin(pr.ang) * pr.sp * dt; pr.t -= dt;
      const fire = pr.kind === 'fireball';
      if (Math.random() < (fire ? 1 : 0.6)) G.parts.push({ x: pr.x + rand(-2, 2), y: pr.y + rand(-2, 2), vx: -Math.cos(pr.ang) * 30 + rand(-15, 15), vy: -Math.sin(pr.ang) * 30 + rand(-25, 0), t: rand(0.2, 0.4), c: fire ? pick(['#ffb060', '#ff6a2a', '#ffe0a0']) : pick(['#c890ff', '#f0d8ff', '#8a5aa8']), g: 0, glow: true });
      let hitE = null;
      for (const e of G.enemies) if (!e.dead && !(pr.hitS && pr.hitS.has(e)) && Math.hypot(e.x - pr.x, e.y - 8 - pr.y) < pr.r + e.r + RANGED_HB) { hitE = e; break; } // v2.25 원거리 판정 여유
      if (!fire && G.eng) engRefract(ox, oy, pr.x, pr.y, pr.ang, pr.coef); // v2.41 굴절
      const wall = pr.x < A.x0 || pr.x > A.x1 || pr.y < A.y0 - 20 || pr.y > A.y1 || segSolid(ox, oy + 8, pr.x, pr.y + 8);
      if (wall) hitCrack(pr.x, pr.y + 8, fire ? 3 : 1, fire ? 60 : 34);
      if (wall && !hitE && !fire && !pr.refl && (wSkill() === 'crystal' || pasRoll('bounce'))) { // v2.08 수정 원석 홀: 한 번 반사
        pr.refl = true; let vx = Math.cos(pr.ang), vy = Math.sin(pr.ang); if (pr.x < A.x0 || pr.x > A.x1) vx = -vx; else if (pr.y < A.y0 - 20 || pr.y > A.y1) vy = -vy; else { vx = -vx; vy = -vy; }
        pr.x = ox; pr.y = oy; pr.ang = Math.atan2(vy, vx); pr.t = Math.max(pr.t, 0.4); pr.hist = []; sparks(pr.x, pr.y, pr.ang, '#9fe8ff', 5); sfx('block', 1.6); continue;
      }
      if (hitE && !fire && !wall && pr.hitS && (pr.pierce || (engHas('r_r2') && hitE.brand > 0))) { if (engHas('r_r2') && hitE.brand > 0) engFx('through', { x: hitE.x, y: hitE.y - 12, ux: Math.cos(pr.ang), uy: Math.sin(pr.ang), d: 0.3 }); pr.hitS.add(hitE); damageEnemy(hitE, pr.coef, { ang: pr.ang, grogi: 0.8, kb: 30, gauge: 1.3, stagger: 0.12, basic: true }); if (pr.foc === hitE && engDone('r_r5') && !hitE.dead) brandBurst(hitE, 0.8); if (!pr.pierce && !engDone('r_r2')) pr.coef *= 0.7; continue; } // v2.41 관통
      if (hitE || wall || pr.t <= 0) {
        if (!fire) mageBoltEnd(pr, hitE);
        if (!fire && G.eng) { if (hitE && pr.foc === hitE && engDone('r_r5')) setTimeout(() => { if (G && !hitE.dead) brandBurst(hitE, 0.4); }, 0); engRewind(pr.x, pr.y, pr.big ? 1.2 : 0.66, !!hitE); } // v2.41
        if (!fire) {
          if (hitE && pr.big) { // v4.05 세 발째 큰 마력탄: 맞으면 두 겹 고리로 작게 폭발 · 주변 적(반경 44)에게 40% (맞은 적은 그대로)
            G.fx.push({ kind: 'ring', px: true, ry: 0.6, x: pr.x, y: pr.y + 6, r: 3, grow: 110, t: 0.28, max: 0.28, c: '#f0d8ff' }); G.fx.push({ kind: 'ring', px: true, ry: 0.6, x: pr.x, y: pr.y + 6, r: 6, grow: 190, t: 0.36, max: 0.36, c: '#8a5aa8' });
            for (const a of [0.785, 2.356, 3.927, 5.498]) G.fx.push({ kind: 'streak', px: true, x0: pr.x + Math.cos(a) * 6, y0: pr.y + Math.sin(a) * 4, x1: pr.x + Math.cos(a) * 20, y1: pr.y + Math.sin(a) * 14, t: 0.16, max: 0.16, c: '#f0d8ff' });
            for (const e of G.enemies) { if (e.dead || e === hitE) continue; if (Math.hypot(e.x - pr.x, (e.y - 8 - pr.y) / 0.75) < 44 + e.r) damageEnemy(e, 0.4 * (pr.coef / 1.2), { ang: Math.atan2(e.y - pr.y, e.x - pr.x), grogi: 0.8, kb: 40, gauge: 1 }); } }
          if (hitE) damageEnemy(hitE, pr.coef, { ang: pr.ang, grogi: pr.big ? 2 : 0.8, kb: pr.big ? 90 : 30, gauge: pr.big ? 2.6 : 1.3, /* v1.76 그로기 5/2→2/0.8, 각성 충전 4/2→2.6/1.3 */ stagger: pr.big ? 0.3 : 0.12, basic: true });
          G.fx.push({ kind: 'ring', x: pr.x, y: pr.y, r: 3, grow: pr.big ? 140 : 70, t: 0.18, max: 0.18, c: '#c890ff' });
          for (let i = 0; i < (pr.big ? 10 : 5); i++) { const a = rand(0, TAU), sp = rand(30, 110); G.parts.push({ x: pr.x, y: pr.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: rand(0.15, 0.35), c: pick(['#c890ff', '#f0d8ff']), g: 0, glow: true }); }
        } else fireBlast(pr.x, pr.y + 8, pr.br, pr.coef);
        pr.dead = true;
      }
    }
    G.mproj = G.mproj.filter(p => !p.dead);
    // 화상
    for (const e of G.enemies) if (!e.dead && e.burnT > 0) {
      e.burnT -= dt; e.burnTick -= dt;
      if (Math.random() < dt * 12) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(4, 20), vx: rand(-5, 5), vy: rand(-40, -20), t: rand(0.2, 0.45), c: pick(['#ffb060', '#ff6a2a', '#ffe0a0']), g: 0, glow: true });
      if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, e.burnCoef, { noStop: true, dot: true, gauge: 0.6, ang: 0 }); }
    }
  }

  function drawMProj(pr) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fire = pr.kind === 'fireball', c1 = fire ? '255,140,60' : '190,120,255';
    pr.hist.forEach((q, i) => { const k = (i + 1) / pr.hist.length; ctx.fillStyle = `rgba(${c1},${0.45 * k})`; ctx.beginPath(); ctx.arc(q.x, q.y, pr.r * (0.4 + 0.6 * k), 0, TAU); ctx.fill(); });
    ctx.fillStyle = `rgba(${c1},0.9)`; ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, TAU); ctx.fill();
    ctx.fillStyle = fire ? 'rgba(255,240,200,1)' : 'rgba(250,235,255,1)'; ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // v1.68 운석 마법진: 2px 칸으로 찍는 이중 고리 + 돌아가는 룬 띠 + 서로 반대로 도는 두 삼각형(육망성) + 안쪽 고리·문장. 회전은 1/96바퀴씩 칸 단위
  const MRUNE = [[[1, 0, 1], [0, 1, 0], [1, 0, 1]], [[1, 1, 1], [0, 1, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0], [1, 0, 1]], [[0, 1, 0], [1, 1, 1], [0, 1, 0]], [[1, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 1], [1, 1, 1], [1, 0, 1]]];

  // v2.19 마법진의 움직이지 않는 부분(디더 채움·고리·가운데 표식)은 캔버스에 한 번 그려 두고 찍는다
  const MC_CACHE = new Map();

  function mcStatic(r, o) {
    const fq = Math.round((o.fill || 0) * 10) / 10, lq = Math.round((o.fillLv || 0) * 20) / 20, /* 단계를 굵게 — 떨어지는 동안 다시 그리는 횟수를 줄인다 */ key = [r, fq, lq, o.c1, o.c2, o.c3, o.c4].join('|');
    let st = MC_CACHE.get(key); if (st) return st; if (MC_CACHE.size > 48) MC_CACHE.clear();
    const h = (Math.ceil(r / 2) + 8) * 2, [c, g] = mkCanvas(h * 2, h * 2), sq = 0.87;
    const C = (x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x) & ~1, Math.round(y) & ~1, 2, 2); };
    const ring = (R, col, dash) => { const n = Math.max(24, Math.round(TAU * R / 2)); for (let i = 0; i < n; i++) { if (dash && (i % dash) >= dash / 2) continue; const a = i / n * TAU; C(h + Math.cos(a) * R, h + Math.sin(a) * R * sq, col); } };
    if (fq > 0) for (let y = -r * sq; y <= r * sq; y += 2) for (let x = -r; x <= r; x += 2) { const d = Math.hypot(x / r, y / (r * sq)); if (d <= fq && dith((h + x) >> 1, (h + y) >> 1, lq * (1 - d * 0.5))) C(h + x, h + y, o.c3); }
    ring(r, o.c1); ring(r - 9, o.c1); ring(r + 4, o.c2, 6); ring(r * 0.36, o.c1); ring(r * 0.28, o.c2, 4);
    C(h, h, o.c4); C(h - 2, h, o.c1); C(h + 2, h, o.c1); C(h, h - 2, o.c1); C(h, h + 2, o.c1);
    st = { c, h }; MC_CACHE.set(key, st); return st;
  }

  function magicCircle(cx, cy, r, o) {
    const C = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x) & ~1, Math.round(y) & ~1, 2, 2); }, sq = 0.87, q = a => Math.round(a / TAU * 96) / 96 * TAU;
    const ring = (R, col, dash) => { const n = Math.max(24, Math.round(TAU * R / 2)); for (let i = 0; i < n; i++) { if (dash && (i % dash) >= dash / 2) continue; const a = i / n * TAU; C(cx + Math.cos(a) * R, cy + Math.sin(a) * R * sq, col); } };
    const line = (x0, y0, x1, y1, col) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2); for (let i = 0; i <= n; i++) C(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.alpha;
    { const st = mcStatic(r, o); ctx.drawImage(st.c, snap2(cx) - st.h, snap2(cy) - st.h); } // v2.19 바닥 채움·고리는 미리 그린 그림으로 (매 프레임 칸 수천 개 찍던 것)
    const rot = q(o.rot), rot2 = q(-o.rot * 1.6);
    for (let i = 0; i < 12; i++) { const a = rot + i / 12 * TAU, gx = cx + Math.cos(a) * (r - 4.5), gy = cy + Math.sin(a) * (r - 4.5) * sq, g = MRUNE[i % MRUNE.length];
      for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) if (g[j][k]) C(gx + (k - 1) * 2, gy + (j - 1) * 2, (i + Math.floor(o.t * 6)) % 12 === 0 ? o.c4 : o.c2); }
    for (const [base, rr] of [[rot2, r * 0.74], [rot2 + Math.PI / 3, r * 0.74]]) { const p = [0, 1, 2].map(i => [cx + Math.cos(base + i / 3 * TAU) * rr, cy + Math.sin(base + i / 3 * TAU) * rr * sq]); for (let i = 0; i < 3; i++) line(...p[i], ...p[(i + 1) % 3], o.c2); }
    for (let i = 0; i < 4; i++) { const a = rot + i / 4 * TAU; line(cx + Math.cos(a) * r * 0.06, cy + Math.sin(a) * r * 0.06 * sq, cx + Math.cos(a) * r * 0.26, cy + Math.sin(a) * r * 0.26 * sq, o.c4); }
    ctx.restore();
  }

  function meteorTarget() { const P = G.player; let tx = mouse.x + cam.x, ty = mouse.y + cam.y; const d = Math.hypot(tx - P.x, ty - P.y); if (d > 280) { tx = P.x + (tx - P.x) / d * 280; ty = P.y + (ty - P.y) / d * 280; } return { x: clamp(tx, A.x0 + 20, A.x1 - 20), y: clamp(ty, A.y0 + 20, A.y1 - 20), out: d > 280 }; }

  function drawMeteorAim() { // 조준 중: 보라·하늘빛으로 흐릿하게 커서를 따라옴, 플레이어 둘레에 사거리 점선
    if (!G.meteorAim || !G.player) return;
    const P = G.player, m = meteorTarget(), pulse = 0.55 + 0.15 * Math.sin(time * 6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,140,255,.35)';
    for (let i = 0; i < 112; i++) { if (i % 2) continue; const a = i / 112 * TAU; ctx.fillRect(Math.round(P.x + Math.cos(a) * 280) & ~1, Math.round(P.y + Math.sin(a) * 280) & ~1, 2, 2); }
    ctx.restore();
    magicCircle(m.x, m.y, 120, { alpha: pulse + 0.3, rot: time * 0.5, t: time, fill: 1, fillLv: 0.14, c1: '#b898ff', c2: '#7ab8ff', c3: '#4a3a9a', c4: '#f0e8ff' });
    ctx.save(); ctx.font = '8px Galmuri7'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; fillTextW((TOUCH.on ? STR('player.ranged.drawMeteorAim.1') : STR('player.ranged.drawMeteorAim.2')), m.x + 1, m.y + 120 * 0.87 + 15); ctx.fillStyle = '#d8c8ff'; fillTextW((TOUCH.on ? STR('player.ranged.drawMeteorAim.3') : STR('player.ranged.drawMeteorAim.4')), m.x, m.y + 120 * 0.87 + 14); ctx.restore();
  }

  function drawMeteorMark() { // 떨어지는 중: 주황·금빛으로 바뀌고 빨리 돌며 안쪽부터 불이 차오름, 마지막엔 하얗게
    const m = G.meteor; if (!m || m.fell) return;
    const k = Math.min(1, m.t / m.dur), late = k > 0.8;
    magicCircle(m.x, m.y, m.r, { alpha: 0.75 + 0.25 * k, rot: m.t * (2 + k * 6), t: m.t * 2, fill: k, fillLv: 0.18 + 0.3 * k, c1: late && Math.floor(time * 30) % 2 ? '#fff0d0' : '#ffd080', c2: '#ff8a3a', c3: '#a0300e', c4: '#fff4d0' });
  }

  function drawMeteorRock() {
    const m = G.meteor; if (!m || m.fell) return;
    const k = m.t / m.dur, mx = m.x - (1 - k) * 160, my = m.y - (1 - k) * 420, R = 12 + k * 8;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = dLinear(ctx, mx - 120, my - 300, mx, my);
    gr.addColorStop(0, 'rgba(255,120,40,0)'); gr.addColorStop(1, 'rgba(255,170,80,.75)');
    ctx.strokeStyle = gr.p(ctx, mx - 64 - R * 1.6, my - 168 - R * 1.6, 64 + R * 3.2, 168 + R * 3.2); ctx.lineWidth = R * 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(mx - 64, my - 168); ctx.lineTo(mx, my); ctx.stroke();
    ctx.fillStyle = 'rgba(255,170,80,.6)'; ctx.beginPath(); ctx.arc(mx, my, R * 1.6, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#2a2026'; ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5b4a50'; ctx.beginPath(); ctx.arc(mx - R * 0.25, my - R * 0.25, R * 0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffb060'; ctx.fillRect(Math.round(mx + R * 0.2), Math.round(my), 3, 2); ctx.fillRect(Math.round(mx - R * 0.5), Math.round(my + R * 0.3), 2, 2);
  }


  // ---------- 사제
  const SWING_P = [
    { wind: 0.06, swing: 0.1, rec: 0.16, a0: -120, a1: 95, reach: 40, coef: 0.95, grogi: 5, kb: 70, gauge: 4, lunge: 70 },
    { wind: 0.05, swing: 0.1, rec: 0.16, a0: 105, a1: -110, reach: 40, coef: 1.0, grogi: 5, kb: 70, gauge: 4, lunge: 70 },
    { wind: 0.14, swing: 0.12, rec: 0.26, a0: -175, a1: 35, reach: 44, coef: 1.5, grogi: 12, kb: 160, gauge: 6, lunge: 50, heavy: true, stagger: 0.5, slam: true },
  ];

  var SWING_PW = SWING_P.map((o, i) => Object.assign({}, o, { reach: 62, kb: 40, swing: o.swing + 0.03 }, [{ a0: -125, a1: 15 }, { a0: 115, a1: -15 }, { a0: -180, a1: 200, swing: 0.34, slam: false, kb: 120 }][i]));
 // v2.18 고해의 채찍: 길게 감아 때림 · v2.19 3타는 한 바퀴 돌며 주변을 감싼다
  function holySlam(x, y) {
    const big = wSkill() === 'bellh', R = big ? 112 : 56 * (1 + pasV('wave3')); if (big) { G.fx.push({ kind: 'ring', x, y, r: 10, grow: 420, t: 0.4, max: 0.4, c: '#e8c070' }); sfx('grogi', 0.6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dust(x + Math.cos(a) * 80, y + Math.sin(a) * 40, 3); } }
    G.fx.push({ kind: 'ring', x, y, r: 6, grow: 200, t: 0.28, max: 0.28, c: '#ffe39a' });
    G.fx.push({ kind: 'skybeam', x, y, w: 16, c: '255,225,140', t: 0.35, max: 0.35 });
    for (let i = 0; i < 12; i++) { const a = rand(0, TAU), sp = rand(40, 120); G.parts.push({ x, y: y - 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5 - 20, t: rand(0.25, 0.5), c: pick(['#ffe39a', '#fffbe6', '#c9a24a']), g: 0, glow: true }); }
    crack(x, y); sfx('heavy');
    for (const e of G.enemies) if (!e.dead && !G.player.hitSet.has(e) && Math.hypot(e.x - x, e.y - y) < R + e.r) damageEnemy(e, 0.8, { ang: Math.atan2(e.y - y, e.x - x), grogi: 6, kb: 120, stagger: 0.4, gauge: 2, basic: true });
  }

  function castHeal() { rec('p_heal');
    const P = G.player, s = G.stats;
    { let cap = wSkill() === 'reliq' ? 2 : 1; if (cap === 1 && pasO('reliq') && (P.holyArmor || 0) >= 1 && (P.armor || 0) < ARMOR_MAX && pasOnce('reliq')) cap = 2; if ((P.holyArmor || 0) < cap && (P.armor || 0) < ARMOR_MAX) addArmor(1, true); } // v2.15 권능: 하트 회복 대신 빛의 방패 (이 기술로는 1칸, 성유물함 2칸까지)
    if (wSkill() === 'carrot') for (let i = 0; i < 3; i++) (G.wproj = G.wproj || []).push({ k: 'carrotm', x: P.x, y: P.y - 10, ang: P.ang + i * TAU / 3, t: 0.7, hit: new Set() }); // 당근 셋
    if (s.fx.has('dawn')) P.shieldT = 2;
    if (pasO('healShield')) P.shieldT = Math.max(P.shieldT || 0, pasV('healShield')); // v2.22
    P.state = 'pray'; P.t = 0; P.prayDur = 0.38; P.iframe = Math.max(P.iframe, 0.2); P.combo = 0;
    G.fx.push({ kind: 'skybeam', x: P.x, y: P.y, w: 30, c: '255,225,140', t: 0.6, max: 0.6 });
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 6, r: 8, grow: 260, t: 0.32, max: 0.32, c: '#ffe39a' });
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 6, r: 8, grow: 180, t: 0.45, max: 0.45, c: '#7dff8a' });
    for (let i = 0; i < 18; i++) G.parts.push({ x: P.x + rand(-14, 14), y: P.y - rand(0, 10), vx: rand(-10, 10), vy: rand(-70, -30), t: rand(0.5, 0.9), c: pick(['#ffe39a', '#fffbe6', '#7dff8a']), g: 0, glow: true });
    for (const e of G.enemies) if (!e.dead && dist(e, P) < 90 + e.r) damageEnemy(e, 1.1, { ang: angTo(P, e), kb: 200, grogi: 8, stagger: 0.5, gauge: 3, heavy: true });
    sfx('heal'); flashT = 0.06; flashColor = '#ffe39a';
  }

  function startMiracle(revive) {
    const P = G.player, s = G.stats;
    P.gauge = 0; P.miracleT = 3 + pasV('miracle'); /* v2.15 하트 회복 없음 */ P.state = 'pray'; P.t = 0; P.prayDur = 0.7; P.combo = 0;
    slowmo = 0.8; flashT = 0.25; flashColor = '#fffbe6'; sfx('awaken'); sfx('heal'); addShake(6);
    G.eproj = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; G.fx.push({ kind: 'skybeam', x: P.x + Math.cos(a) * 74, y: P.y + Math.sin(a) * 44, w: 16, c: '255,230,150', t: 0.9, max: 0.9 }); }
    G.fx.push({ kind: 'skybeam', x: P.x, y: P.y, w: 70, c: '255,240,190', t: 0.8, max: 0.8 });
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 6, r: 10, grow: 420, t: 0.45, max: 0.45, c: '#fffbe6' });
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 6, r: 10, grow: 260, t: 0.6, max: 0.6, c: '#ffd34d' });
    for (let i = 0; i < 8; i++) G.fx.push({ kind: 'arcwave', x: P.x, y: P.y - 6, ang: i / 8 * TAU, arc: 40 * DEG, r0: 16, r1: 150, t: 0.4, max: 0.4, c: '255,225,140' });
    for (const e of G.enemies) if (!e.dead && dist(e, P) < 150 + e.r) damageEnemy(e, 3.0, { ang: angTo(P, e), grogi: 35, kb: 280, heavy: true, stagger: 1.0, gauge: 0 });
    if (revive) banner(STR('player.ranged.startMiracle.1'), STR('player.ranged.startMiracle.2'));
  }

  function updatePray(dt) {
    const P = G.player; P.t += dt;
    P.blade = lerpAng(P.blade, -Math.PI / 2 - P.face * 0.25, dt * 18);
    if (P.t >= (P.prayDur || 0.38)) P.state = 'idle';
  }


  // ---------- 거너
  // v2.14 거너 무기: 장탄 · 재장전 · 사격 방식
  // v2.16 연사 간격(초): 한 발 피해·범위가 큰 무기일수록 느리게 (기본 0.534)
  const GUN_RATE = { revolver: 0.27, blunder: 0.8, cannon: 0.95, puffer: 0.7, longrifle: 0.64, kingrev: 0.534 };

  function gunRate() { return GUN_RATE[wSkill()] || 0.534; }

  function gunMag() { const k = wSkill(); return k === 'harpoon' ? 1 : (k === 'blunder' ? 3 : k === 'revolver' ? 12 : k === 'kingrev' ? 6 : GUN_MAG) + pasV('ammo') + (uncK() === 'gunner13' ? 1 : 0); }

  function startReload() { const P = G.player, k = wSkill(); P.reloadMax = (k === 'revolver' ? 0.7 : k === 'harpoon' ? 0.3 : GUN_RELOAD) * (1 - pasV('reload')); P.reload = P.reloadMax;
    if (k === 'kingrev') { sfx('grogi', 1.3); G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 8, grow: 240, t: 0.35, max: 0.35, c: '#ffd34d' }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.parts.push({ x: P.x + Math.cos(a) * 12, y: P.y - 10 + Math.sin(a) * 8, vx: Math.cos(a) * 160, vy: Math.sin(a) * 100, t: 0.3, c: '#ffd34d', g: 0, glow: true }); }
      for (const e of nearFoes(P.x, P.y, 72)) damageEnemy(e, 0.4, { proc: true, kb: 320, ang: angTo(P, e), grogi: 4, gauge: 1 }); } }

  // v2.19 고래 작살총 재설계: 줄 달린 작살이 곧게 뻗어 첫 적을 꿰고, 줄을 감아 돌아온다
  // 작은 적은 내 앞까지 끌려오며 그동안 회피 판정(맞지 않음·행동 불가) · 큰 적은 경직+그로기 · 작살이 돌아와야 다음 발
  const HARP = { range: 230, out: 1150, back: 820, coef: 2.4 };

  function launchHarp(m) { const P = G.player;
    G.harp = { ph: 'out', ang: P.ang, len: 8, max: Math.min(HARP.range, rayEnd(m.x, m.y, P.ang, HARP.range)), e: null, jam: Math.random() < 0.1 }; // v2.32 10% 줄 걸림
    G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang: P.ang, s: 1.2, t: 0.18, max: 0.18 }); sfx('shot', 0.7);
    P.x -= Math.cos(P.ang) * 6; P.y -= Math.sin(P.ang) * 6; }

  function harpRelease(H, stun) { const e = H.e; if (!e) return; e.harpT = 0; if (!e.dead && stun) applySt(e, 'stun', stun); H.e = null; }

  function updateHarp(dt) {
    const H = G.harp, P = G.player;
    if (G.cls !== 'gunner' || wSkill() !== 'harpoon' || P.dead) { harpRelease(H, 0.3); G.harp = null; if (G.cls === 'gunner' && P.ammo <= 0) startReload(); return; }
    const m = muzzle(), ux = Math.cos(H.ang), uy = Math.sin(H.ang);
    if (H.ph === 'out') {
      const nl = Math.min(H.max, H.len + HARP.out * dt), hit = rayHits(m.x, m.y, H.ang, nl, 5).find(h => h.along >= H.len - 10 && !h.e.harpT);
      if (hit) { const e = hit.e, big = e.type === 'boss' || isElite(e) || isSemi(e) || e.tall; H.len = Math.max(8, hit.along); H.ph = 'back';
        damageEnemy(e, HARP.coef, { ang: H.ang, grogi: big ? 12 : 4.5, kb: 0, gauge: 5, stagger: big ? 0.6 : 0.3, heavy: true, basic: true });
        sparks(m.x + ux * H.len, m.y + uy * H.len, H.ang + Math.PI, '#e8ecf0', 7); sfx('block', 0.7);
        if (!e.dead) { if (big) { applySt(e, 'stun', 0.4); }
          else { H.e = e; H.oy = e.y - (m.y + uy * H.len); e.harpT = 1; applySt(e, 'stun', 0.5); } } }
      else if (nl >= H.max) { H.len = H.max; H.ph = 'back'; if (H.max < HARP.range - 2) { sparks(m.x + ux * H.len, m.y + uy * H.len, H.ang + Math.PI, '#a8acb4', 4); sfx('block', 1.3); } }
      else H.len = nl;
      return;
    }
    H.len -= HARP.back * dt;
    if (H.e) { const e = H.e, stop = 18 + (e.r || 8);
      if (e.dead) harpRelease(H, 0);
      else { const L = Math.max(H.len, stop), tx = m.x + ux * L, ty = m.y + uy * L + H.oy;
        if (solidAt(tx, ty) || tx < A.x0 + 6 || tx > A.x1 - 6 || ty < A.y0 + 6 || ty > A.y1 - 6) harpRelease(H, 0.4); // 벽에 걸리면 놓친다
        else { e.x = tx; e.y = ty; applySt(e, 'stun', 0.3); if (H.len <= stop) { harpRelease(H, 0.6); sfx('grogi', 1.4); } } } }
    if (H.len <= 0) { G.harp = null; if (H.jam) { P.ammo = 0; P.reload = P.reloadMax = 1.6 * (1 - pasV('reload')); G.nums.push({ x: P.x, y: P.y - 30, v: STR('player.ranged.updateHarp.1'), t: 1, c: '#ff9a7a', s: 1 }); sfx('block', 0.7); } else { P.ammo = gunMag(); sfx('reload'); } } // 돌아오면 바로 다음 발 (총 돌리는 장전 연출 없음)
  }

  function gunHit(e, ang, coef) { // 한 발이 적에게 맞았을 때
    const k = wSkill(), P = G.player;
    damageEnemy(e, coef, { ang, grogi: 4.5, kb: 120, gauge: 5, stagger: 0.4, heavy: true, basic: true });
    if (e.dead) return;
    if (k === 'match') addBurn(e, 3, 0.35);
    if (k === 'puffer') (G.wproj = G.wproj || []).push({ k: 'puffx', x: e.x, y: e.y - 10, t: 0.35 });
  }

  function gunBlast(x, y, R, coef, col) { G.fx.push({ kind: 'ring', x, y: y - 6, r: 6, grow: R * 4.5, t: 0.3, max: 0.3, c: col }); G.fx.push({ kind: 'ring', x, y: y - 6, r: 4, grow: R * 3, t: 0.35, max: 0.35, c: '#fff0d0' }); sfx('blast', 0.9); dust(x, y, 10);
    for (let i = 0; i < 14; i++) { const a = rand(0, TAU), sp = rand(60, 160); G.parts.push({ x, y: y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 30, t: rand(0.25, 0.5), c: pick([col, '#ffd080', '#5b5560']), g: 120 }); }
    for (const e of nearFoes(x, y, R)) damageEnemy(e, coef, { proc: true, ang: Math.atan2(e.y - y, e.x - x), kb: 220, grogi: 6, gauge: 2, heavy: true }); }

  function fireMusket() { rangedWave(); // v1.76 거너 그로기 절반 (사격 9→4.5, 산탄 10→5, 저격 60→30, 개머리판 6→4)
    G.player.shotAt = time; // v3.96 위로 쏜 뒤 잠시 뒷모습 유지
    const P = G.player, k = wSkill();
    P.navyShot = !!P.navyNext; P.navyNext = false; setTimeout(() => { P.navyShot = false; }, 0); // v2.30 해군 머스킷: 재장전 뒤 첫 발
    P.state = 'rattack'; P.t = 0; P.blade = P.ang; P.atkAng = P.ang; P.ammo = Math.max(0, P.ammo - 1); const last = P.ammo === 0; if (last && k !== 'harpoon') startReload(); P.recoil = 1;
    P.gunN = (P.gunN || 0) + 1;
    const m = muzzle();
    if (k !== 'harpoon') goldCasing();
    if (k === 'puffer' && Math.random() < 0.1) { sfx('blip', 0.6); G.nums.push({ x: m.x, y: m.y - 14, v: '퉤!', t: 0.6, c: '#ffd34d', s: 1 }); for (let i = 0; i < 6; i++) G.parts.push({ x: m.x, y: m.y, vx: rand(-40, 40), vy: rand(-80, -30), t: 0.4, c: pick(['#ffe070', '#5a8a9a']), g: 260 }); P.x -= Math.cos(P.ang) * 8; P.y -= Math.sin(P.ang) * 8; return; } // 복어가 싫다고 튕겨 나옴
    if (k === 'cannon') { (G.wproj = G.wproj || []).push({ k: 'ball', x: m.x, y: m.y, ang: P.ang, t: 1.1 }); G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang: P.ang, s: 2, t: 0.18, max: 0.18 }); sfx('shotgun', 0.7); if (!segSolid(P.x, P.y, P.x - Math.cos(P.ang) * 18, P.y - Math.sin(P.ang) * 18)) { P.x -= Math.cos(P.ang) * 18; P.y -= Math.sin(P.ang) * 18; } return; }
    if (k === 'duck') { G.nums.push({ x: m.x, y: m.y - 12, v: '꽥', t: 0.4, c: '#ffe070', s: 1 }); if (P.gunN % 5 === 0) { (G.wproj = G.wproj || []).push({ k: 'duckb', x: m.x, y: m.y, ang: P.ang, t: 0.9 }); sfx('blip', 1.6); return; } }
    if (k === 'harpoon') { launchHarp(m); return; }
    if (k === 'blunder') { for (const da of [-0.2, 0, 0.2]) { const a = P.ang + da, L0 = rayEnd(m.x, m.y, a, 150), h = rayHits(m.x, m.y, a, L0, 6); let L = L0; if (h.length) { L = h[0].along; gunHit(h[0].e, a, 1.1); } gunFx(m, a, L, 0.7); }
      P.x -= Math.cos(P.ang) * 9; P.y -= Math.sin(P.ang) * 9; sfx('shotgun', 1.2); return; }
    const pierce = k === 'longrifle', mul = (k === 'longrifle' ? 1 + Math.min(P.stillT || 0, 1.5) * 0.2 /* v4.06 장총 조준 최대 ×1.9 → ×1.3 */ : k === 'revolver' ? (P.gunN % 2 ? 0.37 : 0.74) /* v4.06 쌍리볼버 한 발 위력 ×0.74 */ : 1) * (last ? 1 + pasV('lastShot') : 1);
    const eAng = engAim(m.x, m.y, P.ang), em = engShotMods(), foc = engFocus(G.engFoc) ? G.engFoc : null; if (foc) { foc.focusUsed = true; em.mul *= 1.4; em.big = true; } // v2.41 빛의 각인
    const hits = rayHits(m.x, m.y, eAng, GUN_RANGE, 5);
    let L = rayEnd(m.x, m.y, eAng, GUN_RANGE); const L0 = L;
    const inR = hits.filter(h => h.along <= L0);
    if (!inR.length) hitCrack(m.x + Math.cos(eAng) * L, m.y + Math.sin(eAng) * L + 10, 1, 34);
    if (inR.length) { if (pierce || em.pierce) { for (const h of inR) gunHit(h.e, eAng, 2.2 * mul * em.mul); } else { let cm = 1; for (const h of inR) { const brd = engHas('r_r2') && h.e.brand > 0; if (brd) engFx('through', { x: h.e.x, y: h.e.y - 12, ux: Math.cos(eAng), uy: Math.sin(eAng), d: 0.3 }); L = h.along; gunHit(h.e, eAng, 2.2 * mul * em.mul * cm); if (!brd) break; cm *= engDone('r_r2') ? 1 : 0.7; } }
      if (foc && engDone('r_r5') && inR.some(h => h.e === foc) && !foc.dead) brandBurst(foc, 0.4); }
    gunFx(m, eAng, L, em.big ? 1.8 : mul > 1.3 ? 1.6 : 1);
    { const ex = m.x + Math.cos(eAng) * L, ey = m.y + Math.sin(eAng) * L; engMainShot(m.x, m.y, eAng, 2.2); engRefract(m.x, m.y, ex, ey, eAng, 2.2); engRewind(ex, ey, 2.2, inR.length > 0); }
    if ((k === 'duck' || pasRoll('gbounce')) && !inR.length && L < GUN_RANGE - 10) { // 한 번 튕김 (v2.22 보관 패시브: 오리 사냥총 6%)
      const ex = m.x + Math.cos(P.ang) * L, ey = m.y + Math.sin(P.ang) * L; let vx = Math.cos(P.ang), vy = Math.sin(P.ang);
      if (ex <= A.x0 || ex >= A.x1) vx = -vx; else if (ey <= A.y0 - 30 || ey >= A.y1) vy = -vy; else if (solidAt(ex + vx * 6, ey + 10)) { if (solidAt(ex + vx * 6, ey + 10 - vy * 6)) vx = -vx; else vy = -vy; } else vx = -vx;
      const a2 = Math.atan2(vy, vx), sx = ex + vx * 4, sy = ey + vy * 4, L2 = rayEnd(sx, sy, a2, GUN_RANGE - L), h2 = rayHits(sx, sy, a2, L2, 5); let LL = L2; if (h2.length) { LL = h2[0].along; gunHit(h2[0].e, a2, 1.8); } gunFx({ x: sx, y: sy }, a2, LL, 0.7); sparks(ex, ey, a2, '#ffe070', 4); }
    if (k === 'kingrev' && last) gunBlast(m.x + Math.cos(P.ang) * L, m.y + Math.sin(P.ang) * L + 8, 52, 2.0, '#ffd34d'); // 마지막 탄 폭발
    P.x -= Math.cos(P.ang) * 5; P.y -= Math.sin(P.ang) * 5;
    sfx('shot', k === 'revolver' ? 1.3 : 1);
  }

  function gunFx(m, ang, L, size) {
    G.fx.push({ kind: 'tracer', x0: m.x, y0: m.y, x1: m.x + Math.cos(ang) * L, y1: m.y + Math.sin(ang) * L, w: 2 * size, t: 0.12 + 0.08 * size, max: 0.12 + 0.08 * size, c: '255,220,150' });
    G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang, s: size, t: 0.18, max: 0.18 });
    for (let i = 0; i < 6 * size; i++) G.parts.push({ x: m.x, y: m.y, vx: Math.cos(ang) * rand(20, 60) + rand(-15, 15), vy: Math.sin(ang) * rand(20, 60) + rand(-25, -5), t: rand(0.4, 0.9), c: pick(['#5b5560', '#8d8496', '#3a3540']), g: -10 });
  }

  function startButt() {
    const P = G.player;
    P.state = 'butt'; P.t = 0; P.atkAng = P.ang; P.face = Math.cos(P.ang) > 0 ? 1 : -1; P.sign = P.face;
    P.hitSet = new Set(); P.swingRel = -100 * DEG; P.prevRel = P.swingRel; P.swooshed = false; P.buttReload = false;
  }

  function updateButt(dt) {
    const P = G.player, W = 0.05, S = 0.1, R = 0.18;
    P.t += dt;
    const rel = P.t < W ? -100 : P.t < W + S ? -100 + 170 * easeOut((P.t - W) / S) : 70;
    P.prevRel = P.swingRel; P.swingRel = rel * DEG; P.blade = P.atkAng + P.sign * P.swingRel + Math.PI;
    if (P.t >= W && P.t - dt < W + S + 0.02) {
      if (!P.swooshed) { P.swooshed = true; sfx('swing'); }
      P.x += Math.cos(P.atkAng) * 90 * dt; P.y += Math.sin(P.atkAng) * 90 * dt;
      sweepHits(P.atkAng, P.sign, P.prevRel, P.swingRel, 36, P.hitSet, { coef: 0.9, grogi: 4, kb: 230, stagger: 0.55, gauge: 4, heavy: true, basic: true });
      P.trail.push({ a: P.atkAng + P.sign * P.swingRel, t: 0.11 });
    }
    // 개머리판 공격은 탄창 재장전을 생략하지 않는다
    if (P.t >= W + S + R) P.state = 'idle';
  }

  function fireShotgun() {
    const P = G.player;
    P.state = 'rattack'; P.t = 0; P.blade = P.ang; P.recoil = 1.8; P.reload = 0; P.ammo = gunMag();
    const m = muzzle();
    for (let i = 0; i < 9; i++) { const a = P.ang + rand(-0.55, 0.55); G.fx.push({ kind: 'tracer', x0: m.x, y0: m.y, x1: m.x + Math.cos(a) * rand(100, 150), y1: m.y + Math.sin(a) * rand(100, 150), w: 1, t: 0.14, max: 0.14, c: '255,210,140' }); }
    G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang: P.ang, s: 2.2, t: 0.18, max: 0.18 });
    G.fx.push({ kind: 'arcwave', x: P.x, y: P.y - 8, ang: P.ang, arc: 70 * DEG, r0: 20, r1: 150, t: 0.22, max: 0.22, c: '255,190,110' });
    for (let i = 0; i < 16; i++) G.parts.push({ x: m.x, y: m.y, vx: Math.cos(P.ang) * rand(30, 90) + rand(-30, 30), vy: Math.sin(P.ang) * rand(30, 90) + rand(-40, 0), t: rand(0.5, 1.0), c: pick(['#5b5560', '#8d8496', '#3a3540']), g: -10 });
    for (const e of G.enemies) {
      if (e.dead) continue;
      const d = dist(e, P);
      if (d < 150 + e.r && Math.abs(angDiff(angTo(P, e), P.ang)) < 0.62) damageEnemy(e, 2.4 * (1 - Math.min(d, 150) / 150 * 0.5), { ang: angTo(P, e), kb: 300, grogi: 5, stagger: 0.7, heavy: true, gauge: 4 });
    }
    P.x -= Math.cos(P.ang) * 26; P.y -= Math.sin(P.ang) * 26;
    goldCasing(); sfx('shotgun'); addShake(7, P.ang + Math.PI); flashT = 0.05; flashColor = '#ffd080';
  }

  function startSnipe() {
    const P = G.player;
    P.gauge = 0; P.state = 'aim'; P.t = 0; P.combo = 0; P.blade = P.ang;
    sfx('aim'); flashT = 0.08; flashColor = '#ffd080';
  }

  function updateAim(dt, mx, my) {
    const P = G.player, s = G.stats;
    P.t += dt;
    P.blade = lerpAng(P.blade, P.ang, dt * 7);
    P.x += mx * s.spd * 0.2 * dt; P.y += my * s.spd * 0.2 * dt;
    const m = muzzle();
    if (Math.random() < 0.8) { const a = rand(0, TAU), r = rand(16, 34) * (1 - P.t / 2.4); G.parts.push({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 5, vy: -Math.sin(a) * r * 5, t: 0.2, c: pick(['#ffd080', '#fff0d0', '#ff6a2a']), g: 0, glow: true }); }
    if (P.t >= 2.0) fireSnipe();
  }

  function fireSnipe() {
    const P = G.player, m = muzzle(), ang = P.blade, s = G.stats;
    const L = rayEnd(m.x, m.y, ang, 900);
    for (const h of rayHits(m.x, m.y, ang, L, 12)) {
      let coef = 7.0; if (s.fx.has('undertaker') && h.e.grogiT > 0) coef *= 2;
      damageEnemy(h.e, coef, { ang, grogi: 30, kb: 340, heavy: true, stagger: 1.2, gauge: 0 });
    }
    G.fx.push({ kind: 'tracer', x0: m.x, y0: m.y, x1: m.x + Math.cos(ang) * L, y1: m.y + Math.sin(ang) * L, w: 12, t: 0.4, max: 0.4, c: '255,200,110' });
    G.fx.push({ kind: 'tracer', x0: m.x, y0: m.y, x1: m.x + Math.cos(ang) * L, y1: m.y + Math.sin(ang) * L, w: 4, t: 0.5, max: 0.5, c: '255,255,240' });
    G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang, s: 3, t: 0.18, max: 0.18 });
    G.fx.push({ kind: 'ring', x: m.x, y: m.y, r: 6, grow: 260, t: 0.3, max: 0.3, c: '#ffd080' });
    for (let i = 0; i < 30; i++) { const k = Math.random() * L; G.parts.push({ x: m.x + Math.cos(ang) * k, y: m.y + Math.sin(ang) * k, vx: rand(-30, 30), vy: rand(-40, 0), t: rand(0.3, 0.7), c: pick(['#ffd080', '#fff0d0', '#5b5560']), g: 0, glow: Math.random() < 0.5 }); }
    P.x -= Math.cos(ang) * 40; P.y -= Math.sin(ang) * 40;
    P.state = 'rattack'; P.t = 0; P.recoil = 2.5; P.reload = 0; P.ammo = gunMag();
    goldCasing(); sfx('snipe'); addShake(12, ang + Math.PI); flashT = 0.12; flashColor = '#fff0d0'; slowmo = Math.max(slowmo, 0.35); /* v1.08 역경직 제거 */
  }

  // 거너 조준점: 총구에서 탄이 닿는 곳까지 점선, 끝에 조준경 (적을 겨누면 붉게)
  function drawGunAim() {
    const P = G.player; if (G.cls !== 'gunner' || P.dead || P.state === 'aim' || P.state === 'butt') return;
    if (G.cine || TRUTH.busy() || DEN.busy() || RUIN.busy() || CA.busy() || END.busy() || (typeof AKI !== 'undefined' && AKI.on)) return; // v3.18 대화 · 연출 중엔 조준점을 숨김 (말 건 자리에 멈춰 남지 않게)
    const m = muzzle(), ang = P.blade, hits = rayHits(m.x, m.y, ang, GUN_RANGE, 5), L = hits.length ? hits[0].along : rayEnd(m.x, m.y, ang, GUN_RANGE);
    const ready = P.reload <= 0, on = hits.length > 0, col = on ? '255,80,60' : '240,230,210';
    ctx.save();
    for (let d = 10; d < L - 8; d += 8) { ctx.fillStyle = `rgba(${col},${(ready ? 0.7 : 0.3) * (1 - d / 600)})`; ctx.fillRect(Math.round(m.x + Math.cos(ang) * d), Math.round(m.y + Math.sin(ang) * d), 2, 2); }
    const tx = Math.round(m.x + Math.cos(ang) * L), ty = Math.round(m.y + Math.sin(ang) * L), r = ready ? 6 : 5 + 4 * (P.reload / (P.reloadMax || GUN_RELOAD));
    ctx.fillStyle = '#000'; for (const [dx, dy, w, h] of [[-r - 4, 0, 5, 2], [r, 0, 5, 2], [0, -r - 4, 2, 5], [0, r, 2, 5]]) ctx.fillRect(tx + dx - 1, ty + dy - 1, w + 2, h + 2);
    ctx.fillStyle = `rgba(${col},${ready ? 1 : 0.5})`;
    ctx.fillRect(tx - r - 4, ty, 5, 2); ctx.fillRect(tx + r, ty, 5, 2); ctx.fillRect(tx, ty - r - 4, 2, 5); ctx.fillRect(tx, ty + r, 2, 5);
    ctx.fillRect(tx, ty, 2, 2);
    if (on && ready) { ctx.strokeStyle = `rgba(${col},.8)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(tx + 1, ty + 1, r + 2, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }

  function drawAimLine() {
    const P = G.player; drawGunAim(); if (P.state !== 'aim') return;
    const m = muzzle(), L = rayEnd(m.x, m.y, P.blade, 900), k = Math.min(1, P.t / 2);
    const blinkW = k > 0.8 && Math.floor(time * 20) % 2 === 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = blinkW ? 'rgba(255,255,255,.9)' : `rgba(255,60,40,${0.25 + 0.6 * k})`; ctx.lineWidth = Math.max(1, 10 * (1 - k));
    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + Math.cos(P.blade) * L, m.y + Math.sin(P.blade) * L); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,200,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + Math.cos(P.blade) * L, m.y + Math.sin(P.blade) * L); ctx.stroke();
    ctx.restore();
  }


  // ---------- 그리기 (마법사·사제·거너 공용)
  function drawHero() {
    const P = G.player, C = CL(), cls = G.cls;
    let tex = cls === 'priest' && (P.miracleT > 0 || P.state === 'pray') && weaponTier('priest') < 3 ? TOOLS.maceH : weaponTex(cls);
    if (cls === 'gunner' && G.harp) { const it = eqWeapon(cls), W0 = it && it.wk != null && it.cls === cls ? wcat(cls)[it.wk] : null; if (W0 && W0.wEmpty) tex = W0.wEmpty; } // 작살이 나가 있는 동안 총에 끼운 작살은 안 보이게
    if (P.dead) {
      drawShadow(P.x, (P.rollGY != null ? P.rollGY : P.y) + 1, 8);
      drawBlade(tex, P.x + 10, P.y - 2, 0.2, 0.9);
      drawSprite(C.map, C.pal, 2, P.x, P.y + 4, P.face < 0, { rot: Math.PI / 2 * P.face, alpha: 0.85 });
      return;
    }
    if (P.state === 'dodge' && P.t < BLINK && !P.rolling) return;
    const blink = P.inv > 0 && Math.floor(time * 16) % 2 === 0;
    drawShadow(P.x, (P.rollGY != null ? P.rollGY : P.y) + 1, 8);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (P.state === 'cast') {
      ctx.strokeStyle = `rgba(255,150,70,${0.6 + Math.sin(time * 18) * 0.2})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(P.x, P.y, 22, 8, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = time * 4 + i / 6 * TAU; ctx.fillStyle = 'rgba(255,200,120,.9)'; ctx.fillRect(Math.round(P.x + Math.cos(a) * 22), Math.round(P.y + Math.sin(a) * 8), 2, 2); }
    }
    if (P.state === 'aim') { ctx.strokeStyle = `rgba(255,80,40,${0.4 + Math.sin(time * 16) * 0.2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(P.x, P.y, 16 - P.t * 4, 6 - P.t * 1.5, 0, 0, TAU); ctx.stroke(); }
    if (P.miracleT > 0) { ctx.fillStyle = `rgba(255,220,120,${0.18 + Math.sin(time * 10) * 0.06})`; ctx.beginPath(); ctx.ellipse(P.x, P.y, 22, 9, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    const wFr = walkFr(P), ifr = idleFrame(P); // v2.43 모든 직업 월드 플리퍼식 걷기 4프레임 (2·4프레임은 1칸 내려감)
    const bob = ifr ? (ifr.F.drop ? 2 : 0) : (wFr % 2 || wFr === -2) ? 2 : 0;
    let rot = 0, alpha = blink ? 0.45 : 1, sx = 1, sy = 1; if (P.blinkRec > time && G.cls === 'mage') alpha = Math.min(alpha, 1 - 0.55 * (P.blinkRec - time) / 0.29); // v3.62 점멸 뒤 나타나는 동안 몸이 또렷해짐
    if (P.state === 'dodge') { if (P.rolling) rot = rollPose(P).rot; else { alpha = 0.5 + 0.5 * clamp((P.t - BLINK) / 0.09, 0, 1); sx = 0.9; sy = 1.1; } }
    if (PPOSE) ({ rot, sx, sy } = PPOSE); // v2.43 공격 모션
    if (P.state === 'pray') sy = 1.05;
    const upA = isUpAtk(P), h0 = heroHand(), h = upA ? { x: P.x + P.face * 4, y: P.y - 15 } : h0, hy = h.y + bob, rk0 = rollMap(P, C.map), bk = backView(P) || upA || !!(rk0 && rk0.includes('Up_r')); // v3.96 위로 공격: 손은 어깨 높이 // v3.96 뒷모습: 무기는 몸 뒤
    const behind = bk ? true : cls === 'priest' ? (P.state === 'idle' || P.state === 'dodge') : cls === 'gunner' ? (Math.sin(P.blade) < 0.55 && P.state !== 'butt') /* v2.42 정면 도트: 총은 몸 뒤 옆으로 (아래로 겨눌 때만 앞) */ : (Math.sin(P.blade) < -0.45 && P.state !== 'cast' && P.state !== 'butt');
    if (cls === 'priest' && ((P.state === 'attack' && !['water', 'whip'].includes(wSkill())) || (P.state === 'prs' && P.trail && P.trail.length && wSkill() !== 'whip'))) { // v3.22 기술 중 메이스 궤적
      drawSlashPx(P.trail, h.x, hy, tex.reach, rbySlash('priest', SLASH_COL.priest), P.combo === 2); // v2.50 도트 궤적 · v3.19 RGB? 무지개
    }
    if (cls === 'gunner' && P.state === 'butt') drawTrail(P.trail, h.x, hy, 4, 30, '230,220,200', true);
    const wsk = cls === 'priest' ? wSkill() : null;
    let bAng = P.blade;
    if (bk && !upA && cls === 'gunner') bAng = P.face > 0 ? -1.0 : Math.PI + 1.0; // v3.96 뒷모습: 총을 몸 뒤에서 사선으로 (총구 위)
    if (wsk === 'water') { // v2.18 물뿌리개는 손잡이를 쥐고 똑바로 든다 · 평타 때 앞으로 기울여 붓는다
      const st = SWING_P[P.combo] || SWING_P[0], f = P.state === 'attack' ? Math.cos(P.atkAng) >= 0 ? 1 : -1 : P.face;
      const tilt = P.state === 'attack' ? (P.t < st.wind ? -0.25 * (P.t / st.wind) : P.t < st.wind + st.swing ? -0.25 + 0.95 * easeOut((P.t - st.wind) / st.swing) : 0.7 * (1 - Math.min(1, (P.t - st.wind - st.swing) / st.rec))) : Math.sin(P.walk || 0) * 0.06;
      bAng = f > 0 ? tilt : Math.PI - tilt; }
    if (wsk === 'whip') { if (behind) drawWhip(h.x, hy); }
    else if (ifr && ifr.F.gun) idleGun(ifr, tex, { x: h.x, y: hy }, P, alpha, true); // v2.51 대기 동작: 긴 총은 몸 뒤
    else if (behind && (wsk !== 'water' || bk)) drawBlade(tex, h.x, hy, bAng, alpha); // v5.13 뒷모습이면 물뿌리개도 몸 뒤
    const rmk = rollMap(P, C.map), [rox, roy] = rmk ? rollOff(rmk, rot) : [0, 0];
    if (upA) rot = 0;
    drawSprite((upA && MAPS[C.map + 'UpA1'] ? upAtkKey(P, C.map) : null) || rmk || (ifr ? ifr.key : heroMap(walkMap(C.map, wFr), P)), C.pal, 2, P.x + rox, P.y + 2 + roy, P.face < 0, { rot, alpha, white: P.hurtT > 0.12, sx, sy });
    if (ifr && ifr.F.gun) idleGun(ifr, tex, { x: h.x, y: hy }, P, alpha, false);
    if (ifr) idleZz(ifr, snap2(P.x), snap2(P.y + 2), P.face < 0);
    if (wsk === 'whip') { if (!behind) drawWhip(h.x, hy); }
    else if ((!behind || (wsk === 'water' && !bk)) && !(ifr && ifr.F.gun)) drawBlade(tex, h.x, hy, bAng, alpha);
    if (!bk && wsk !== 'whip' && !(ifr && ifr.F.gun)) weaponAura(tex, h.x, hy, bAng, cls);
    if (cls === 'mage' && !bk) {
      const tp = staffTip(), big = P.state === 'cast';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = big ? 'rgba(255,170,80,.55)' : 'rgba(190,120,255,.4)'; ctx.beginPath(); ctx.arc(tp.x, tp.y + bob, (big ? 9 : 4) + Math.sin(time * 9), 0, TAU); ctx.fill();
      ctx.restore();
      // v1.76 머리 위 마력 막대 제거 (마력 소모 없음)
    }
    if (P.shieldT > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,236,160,${0.5 + Math.sin(time * 14) * 0.2})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(P.x, P.y - 10, 15, 17, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (cls === 'gunner' || bk) return;
    ctx.fillStyle = 'rgba(232,228,216,.45)';
    ctx.fillRect(Math.round(P.x + Math.cos(P.ang) * 26) - 1, Math.round(P.y - 8 + Math.sin(P.ang) * 26) - 1, 2, 2);
  }


  function startAttack(i) {
    if (G.tut && G.tut.step === 1) G.tut.atkN++;
    const P = G.player, st = swingTable()[i];
    BDC.onAttack(); // v3.18 칼날카드
    P.state = 'attack'; P.combo = i; P.t = 0; P.queued = false; P.atkAng = P.ang; P.hitSet = new Set();
    P.face = Math.cos(P.ang) > 0 ? 1 : -1; P.sign = P.face;
    P.swingRel = st.a0 * DEG; P.prevRel = P.swingRel;
    P.swooshed = false; P.slamDone = false; P.wEndDone = false; P.bellDone = false;
    priestSwing(i); // v2.13
    P.crackDone = false; if (G.cls === 'knight' && i === 2) P.chainL = null;
    engOnSwing(P.atkAng); // v2.41
  }

  function updateSwing(dt, wantAtk, mx, my) {
    const P = G.player, s = G.stats, st = swingTable()[P.combo];
    P.t += dt * (G.breadBrk > 0 && G.cls === 'knight' && wSkill() === 'bread' ? 1.8 : 1) * engAspd(); // v2.18 반 토막 연타
    if (wantAtk) P.queued = true;
    const tSwingEnd = st.wind + st.swing, total = tSwingEnd + st.rec;
    let rel;
    if (P.t < st.wind) rel = (st.a0 - 12 * (P.t / st.wind)) * DEG;                // 예비동작: 살짝 더 젖힌다
    else if (P.t < tSwingEnd) rel = (st.a0 - 12 + (st.a1 - st.a0 + 12) * easeOut((P.t - st.wind) / st.swing)) * DEG;
    else rel = (st.a1 + 6 * Math.sin(Math.min(1, (P.t - tSwingEnd) / st.rec) * Math.PI)) * DEG;
    P.prevRel = P.swingRel; P.swingRel = rel;
    const ranger = G.cls === 'ranger';
    if (!ranger || P.combo === 0) P.blade = P.atkAng + P.sign * rel;
    if (ranger && P.combo === 1) { P.blade2 = P.atkAng + P.sign * rel; P.blade = lerpAng(P.blade, P.atkAng + P.sign * 70 * DEG, dt * 20); }
    if (ranger && P.combo === 2) { P.blade = P.atkAng + P.sign * rel; P.blade2 = P.atkAng - P.sign * rel; }
    if (ranger && P.combo === 0) P.blade2 = lerpAng(P.blade2, P.atkAng - P.sign * 120 * DEG, dt * 20);
    const swinging = P.t >= st.wind && P.t - dt < tSwingEnd + 0.02;
    if (swinging) {
      if (!P.swooshed) { P.swooshed = true; sfx(st.heavy ? 'whoosh' : 'swing'); }
      // 휘두르는 동안 앞으로 내딛는다
      P.x += Math.cos(P.atkAng) * st.lunge * dt; P.y += Math.sin(P.atkAng) * st.lunge * dt;
      // 지난 프레임~이번 프레임 사이 칼날이 쓸고 간 각도 안의 적을 벤다
      const lo = Math.min(P.prevRel, P.swingRel), hi = Math.max(P.prevRel, P.swingRel);
      const px = P.x, py = P.y - PIVOT_Y + 4;
      const RCH = G.cls === 'knight' ? Math.max(st.reach, weaponTex('knight').reach + 4 + (P.combo === 2 ? 6 : 0)) : st.reach; // v3.45 기사: 판정 거리를 들고 있는 무기 그림 길이(손 앞 + 칼끝)에 맞춤 · 3타 +6
      for (const e of G.enemies) {
        if (e.dead || P.hitSet.has(e)) continue;
        const ey = e.y - (e.tall ? e.tall * 0.3 : e.type === 'boss' ? 18 : isElite(e) ? 12 : 6);
        const d = Math.hypot(e.x - px, ey - py);
        if (d > RCH * (P.combo === 2 ? 1 + pasV('reach3') : 1) + e.r) continue;
        const tol = Math.atan(e.r / Math.max(d, 1)) + 0.05;
        const ra = P.sign * angDiff(Math.atan2(ey - py, e.x - px), P.atkAng);
        let hit = false;
        for (const k of [-1, 0, 1]) { const r = ra + k * TAU; if (r >= lo - tol && r <= hi + tol) hit = true; }
        if (d < 14) hit = true;
        if (hit) {
          P.hitSet.add(e);
          damageEnemy(e, st.coef, { grogi: st.grogi, kb: st.kb * (P.combo === 2 ? 1 + pasV('spinKb') : 1), ang: angTo(P, e), heavy: st.heavy, stagger: st.stagger, gauge: st.gauge, basic: true });
        }
      }
      hitCrack(P.x + Math.cos(P.atkAng) * 30, P.y + Math.sin(P.atkAng) * 22, st.heavy ? 3 : 1, st.reach + 14);
      if (!ranger || P.combo !== 1) P.trail.push({ a: P.blade, t: 0.11 });
      if (ranger && P.combo >= 1) P.trail2.push({ a: P.blade2, t: 0.11 });
      if (st.slam && P.t >= tSwingEnd - dt && !P.slamDone) { P.slamDone = true; holySlam(P.x + Math.cos(P.atkAng) * 26, P.y + Math.sin(P.atkAng) * 18); }
      if (P.combo === 2 && s.efx.has('wave3') && P.t >= tSwingEnd - dt && !P.waveDone) { P.waveDone = true; fireWave(P.atkAng); }
      if (P.combo === 2 && P.t >= tSwingEnd - dt && !P.wEndDone) { P.wEndDone = true; weaponSwingEnd(); } // v2.03
      if (P.combo === 2 && s.fx.has('ember') && P.t >= tSwingEnd - dt && !P.emberDone) {
        P.emberDone = true;
        G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 20, t: 0.3, max: 0.3, c: '#ffaa50', grow: 240 });
        for (const e of G.enemies) if (!e.dead && dist(e, P) < 110 && !P.hitSet.has(e)) damageEnemy(e, 1.0, { grogi: 6, gauge: 2, ang: angTo(P, e), basic: true });
      }
    } else {
      P.x += mx * s.spd * 0.25 * dt; P.y += my * s.spd * 0.25 * dt;
    }
    // 후딜 중간부터 다음 타로 연결
    if (P.queued && P.combo < 2 && P.t >= tSwingEnd + st.rec * 0.35) { P.emberDone = false; P.waveDone = false; startAttack(P.combo + 1); return; }
    if (P.t >= total) { P.emberDone = false; P.waveDone = false; P.state = 'idle'; P.comboWin = P.combo < 2 ? 0.4 : 0; P.combo = P.combo < 2 ? P.combo + 1 : 0; }
  }
