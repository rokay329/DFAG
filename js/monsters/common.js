'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/common.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';


'use strict';

// 잿빛 왕관 원정대 — 08_enemies.js : 무기 휘두르기, 적 공통, 난입자 1~4장, 적 상태 효과, 발도르, 잿빛 왕, 판정

  // ---------------------------------------------------------------- 적
  function makeEnemy(type, x, y) {
    const sc = Object.assign({}, phaseScale());
    const base = {
      ghoul: { hp: 60, atk: 10, def: 20, spd: 46, r: 7, kb: 1, blade: 'squire' },
      exec: { hp: 420, atk: 19, def: 60, spd: 38, r: 12, kb: 0.25, grogiMax: 60, blade: 'headsman' }, mordred: { hp: 500, atk: 20, def: 70, spd: 40, r: 13, kb: 0.2, grogiMax: 70, blade: 'royal' }, queen: { hp: 400, atk: 17, def: 40, spd: 36, r: 11, kb: 0.3, grogiMax: 55 }, 
      dog: { hp: 42, atk: 12, def: 10, spd: 70, r: 7, kb: 1 },
      ghost: { hp: 230, atk: 15, def: 40, spd: 56, r: 8, kb: 0.6 },
      cultist: { hp: 45, atk: 12, def: 10, spd: 40, r: 7, kb: 1 },
      bloat: { hp: 70, atk: 20, def: 5, spd: 30, r: 9, kb: 0.5 },
      slime: { hp: 34, atk: 7, def: 5, spd: 95, r: 7, kb: 1.2 },
      bigslime: { hp: 100, atk: 11, def: 10, spd: 80, r: 11, kb: 0.6 },
      goblin: { hp: 44, atk: 8, def: 10, spd: 58, r: 7, kb: 1 },
      grider: { hp: 200, atk: 13, def: 20, spd: 66, r: 9, kb: 0.5 }, gbomber: { hp: 130, atk: 16, def: 10, spd: 48, r: 7, kb: 0.7 }, // v3.30 1장 준엘리트
      gcatapult: { hp: 150, atk: 14, def: 30, spd: 0, r: 16, kb: 0 }, // v3.31 1장 거치 무기: 고블린 투석기
      gballista: { hp: 200, atk: 18, def: 30, spd: 0, r: 18, kb: 0 }, // v3.32 2장 거치 무기: 해골 발리스타
      ghellaltar: { hp: 180, atk: 16, def: 20, spd: 0, r: 24, kb: 0 }, // v3.34 3장 거치 무기: 지옥불 의식대
      gthrower: { hp: 36, atk: 9, def: 5, spd: 46, r: 7, kb: 1 },
      garcher: { hp: 36, atk: 9, def: 5, spd: 46, r: 7, kb: 1 },
      weasel: { hp: 560, atk: 12, def: 30, spd: 84, r: 7, kb: 0.35, grogiMax: 45 }, // v1.65 난입자 4장
      shrewA: { hp: 300, atk: 11, def: 20, spd: 86, r: 6, kb: 0.4, grogiMax: 30 }, shrewB: { hp: 300, atk: 11, def: 20, spd: 86, r: 6, kb: 0.4, grogiMax: 30 }, // v1.63 난입자 3장 (둘이 함께)
      reaper: { hp: 520, atk: 14, def: 30, spd: 72, r: 7, kb: 0.3, grogiMax: 45 }, // v1.59 난입자 2장
      panda: { hp: 440, atk: 10, def: 20, spd: 78, r: 7, kb: 0.35, grogiMax: 40 }, // v1.57 난입자 1장 · v2.40 체력 552 → 440
      toxslime: { hp: 40, atk: 7, def: 5, spd: 80, r: 8, kb: 1 },
      gbrute: { hp: 340, atk: 17, def: 45, spd: 34, r: 13, kb: 0.25, grogiMax: 60 },
      boar: { hp: 300, atk: 18, def: 35, spd: 52, r: 12, kb: 0.3, grogiMax: 55 },
      crow: { hp: 24, atk: 9, def: 0, spd: 105, r: 6, kb: 1.5 },
      mother: { hp: 440, atk: 20, def: 50, spd: 24, r: 14, kb: 0.2, grogiMax: 65 },
      orc: { hp: 85, atk: 14, def: 25, spd: 50, r: 8, kb: 0.9 }, othrow: { hp: 55, atk: 13, def: 10, spd: 42, r: 8, kb: 1 }, wolf: { hp: 60, atk: 13, def: 10, spd: 85, r: 7, kb: 1 },
      shaman: { hp: 60, atk: 11, def: 15, spd: 38, r: 8, kb: 1 }, slave: { hp: 30, atk: 7, def: 5, spd: 72, r: 6, kb: 1.2 },
      ocharge: { hp: 240, atk: 20, def: 35, spd: 46, r: 10, kb: 0.5, grogiMax: 30 }, odrum: { hp: 200, atk: 16, def: 30, spd: 34, r: 11, kb: 0.5, grogiMax: 30 }, otroll: { hp: 320, atk: 21, def: 40, spd: 42, r: 12, kb: 0.4, grogiMax: 30 }, ogrip: { hp: 290, atk: 22, def: 45, spd: 38, r: 11, kb: 0.5, grogiMax: 30 },
      husk: { hp: 70, atk: 11, def: 20, spd: 38, r: 7, kb: 0.9 }, moth: { hp: 22, atk: 8, def: 0, spd: 115, r: 6, kb: 1.5 }, lancer: { hp: 90, atk: 16, def: 30, spd: 58, r: 8, kb: 0.7 },
      cantor: { hp: 50, atk: 14, def: 10, spd: 40, r: 7, kb: 1 }, aguard: { hp: 110, atk: 15, def: 45, spd: 42, r: 8, kb: 0.6 },
      coffin: { hp: 300, atk: 20, def: 45, spd: 32, r: 12, kb: 0.3, grogiMax: 35 }, herald: { hp: 140, atk: 8, def: 20, spd: 50, r: 8, kb: 0.8, grogiMax: 25 },
      urg: { hp: 620, atk: 24, def: 60, spd: 40, r: 18, kb: 0.15, grogiMax: 75 }, troll: { hp: 580, atk: 22, def: 50, spd: 36, r: 20, kb: 0.15, grogiMax: 80 },
    }[type];
    const kind = null;
    const SM = STG(); sc.hp *= SM.hpMul; sc.atk *= SM.atkMul;
    const ne = {
      type, kind, x, y, z: 0, squash: 0, r: base.r, hp: base.hp * sc.hp, maxHp: base.hp * sc.hp, atk: base.atk * sc.atk, def: base.def, spd: base.spd, kbRes: base.kb,
      state: 'chase', t: 0, cd: rand(0.4, 1.2), vx: 0, vy: 0, flash: 0, dead: false, face: 1, lockAng: 0, hitPlayer: false,
      grogiMax: (isEliteT(type) && !INVADER_T.has(type)) || SEMI_T.has(type) ? 0 : base.grogiMax || 0, grogi: 0, grogiT: 0, pat: 0, walk: rand(0, 6), lean: 0, /* 엘리트·준엘리트는 그로기 없음 (난입자는 그로기 있음) */
      blade: base.blade || null, bladeAng: 120 * DEG, bladeTarget: 120 * DEG, trail: [], sw: null, rise: 0.35,
    };
    if (NM_SMALL[ne.type]) ne.r = Math.min(ne.r, NM_SMALL[ne.type]); // v2.44 새 도트(파티와 같은 크기)에 맞춘 몸 반경
    if (ASH_ALIAS[ne.type]) { ne.ash = ne.type; ne.type = ASH_ALIAS[ne.type]; if (ne.ash === 'husk') { ne.sq = false; ne.blade = null; } } // v1.24 왕도 몬스터: 움직임은 원래 종을 빌린다
    if (ASH_NAMES[ne.type]) { ne.semiName = ASH_NAMES[ne.type]; ne.tall = ne.type === 'coffin' ? 70 : 76; /* v1.29 기수는 깃발 위로 이름표 */ }
    if (type === 'goblin' || type === 'garcher') ne.gv = randi(0, 3); // v3.25 고블린 피부 4색 (오크와 같은 방식)
    if (type === 'ghoul') { ne.sq = Math.random() < 0.5; if (ne.sq) ne.sv = randi(0, 2); else ne.blade = null; } // v0.96: 감염된 주민과 타락한 종자 반반, 종자는 외형 3종
    orcInit(ne);
    return ne;
  }

  function cancelTele(owner) { G.tele = G.tele.filter(t => t.owner !== owner); G.fx = G.fx.filter(f => !(f.kind === 'lob' && f.owner === owner)); }

  function alertMark(e, h, big) { G.fx.push({ kind: 'alert', o: e, h, s: big ? 3 : 2, t: 0.5, max: 0.5 }); }

  const restAng = e => e.blade === 'boss' ? (e.face > 0 ? -70 : -110) * DEG /* v2.50 발도르: 기사처럼 칼을 세워 듦 */ : e.type === 'mordred' ? (e.face > 0 ? -128 : -52) * DEG : e.type === 'exec' ? (e.face > 0 ? -152 : -28) * DEG : (e.face > 0 ? 125 : 55) * DEG;
 // 처형인은 도끼를 어깨에, 기수는 깃대를 세워 듦

  const INV = {};

  function invInit() {
    if (INV.ok) return INV; INV.ok = true;
    // 석궁: 머스킷과 같은 길이대(24~27칸), 앞쪽에 세로 활대
    const xbow = cellWeapon(27, 15, 4, 7, { b: '#6b4a2a', B: '#8a6236', i: '#5a5e68', I: '#8d9097', W: '#9aa0ac', w: '#d8dce4', S: '#d8d0c0', a: '#c8b090', r: '#a3222a', g: '#c9a24a' }, put => {
      const cy = 7;
      for (let x = 0; x < 12; x++) { put(x, cy - 1, x < 2 ? 'b' : 'B'); put(x, cy, 'b'); put(x, cy + 1, x < 9 ? 'b' : '.'); }
      put(3, cy + 2, 'b'); put(4, cy + 2, 'b'); put(4, cy + 3, 'b');
      for (let x = 10; x < 23; x++) { put(x, cy, 'i'); put(x, cy - 1, x % 5 === 0 ? 'g' : 'I'); }
      for (let y = 1; y <= 13; y++) put(21 + (y === 1 || y === 13 ? 1 : 0), y, Math.abs(y - cy) < 2 ? 'g' : 'W');
      put(22, 0, 'w'); put(22, 14, 'w');
      for (let t = 0; t <= 6; t++) { put(22 - Math.round(t * 1.2), 1 + t, 'S'); put(22 - Math.round(t * 1.2), 13 - t, 'S'); }
      for (let x = 13; x < 25; x++) put(x, cy - 2, x > 22 ? 'w' : 'a');
      put(25, cy - 2, 'w'); put(13, cy - 2, 'r'); put(14, cy - 2, 'r');
    });
    // 낫: 대검보다 긴 자루(32칸) + 끝에서 뒤로 휘는 날
    const scythe = cellWeapon(36, 17, 6, 14, { h: '#3a2a20', H: '#5a4030', w: '#eceff4', l: '#b9bfca', m: '#6b7280', d: '#3c404a', u: '#c070ff', g: '#8a8094', G: '#c9a24a' }, put => {
      const cy = 14;
      for (let x = 0; x < 33; x++) { put(x, cy, x % 7 === 3 ? 'g' : 'H'); put(x, cy + 1, 'h'); }
      // 날: 자루 끝(33,13)에서 위로 솟아 자루 쪽으로 휘어 내려옴 — 바깥(등)은 어둡고 안쪽(날)은 밝게
      const ox = 21, oy = 14, R0 = 12;
      for (let a = 0; a <= 48; a++) { const t = a / 48, ang = -0.02 - t * 1.95, w = Math.max(1, Math.round(4.5 * (1 - t) + 0.6));
        for (let k = 0; k < w; k++) { const r = R0 - k, x = Math.round(ox + Math.cos(ang) * r), y = Math.round(oy + Math.sin(ang) * r);
          put(x, y, k === w - 1 ? 'w' : k === w - 2 ? 'l' : k === 0 ? 'd' : 'm'); } }
      // 자루와 날을 잇는 쇠 고리
      for (let y = cy - 2; y <= cy + 2; y++) { put(32, y, 'G'); put(33, y, 'g'); }
      put(31, cy - 1, 'g'); put(31, cy + 2, 'g');
      put(26, 5, 'u'); put(25, 5, 'u'); // 보라 룬
    });
    // 초승달 탄: 앞으로 볼록한 보라 칼날 (칸 단위 회전)
    const crescent = cellWeapon(8, 13, 3, 6, { w: '#f4e8ff', l: '#c070ff', m: '#7a34a6' }, put => {
      for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) { const o = Math.hypot((x - 0.5) / 7, (y - 6) / 6.5), i = Math.hypot((x + 1.5) / 6.2, (y - 6) / 5.2);
        if (o <= 1 && i > 1) put(x, y, o > 0.86 ? 'w' : i < 1.18 ? 'm' : 'l'); }
    });
    const crescentB = cellWeapon(8, 13, 3, 6, { w: '#ffffff', l: '#e0b0ff', m: '#a35fd0' }, (put, g) => { for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) { const c = crescent.cells[y][x]; if (c !== '.') put(x, y, c); } });
    // 차크람: 머리보다 큰 고리 (지름 13칸), 바깥 날 8개 — 손에 쥘 때는 가장자리, 날아갈 때는 가운데가 축
    const chak = (pal, px, py) => cellWeapon(15, 15, px, py, pal, put => {
      const c = 7;
      for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const d = Math.hypot(x - c, y - c);
        if (d >= 3.6 && d < 6.2) put(x, y, d > 5.3 ? ((x - c) + (y - c) < 0 ? 'w' : 'l') : d < 4.4 ? 'd' : 'm'); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; put(Math.round(c + Math.cos(a) * 6.8), Math.round(c + Math.sin(a) * 6.8), 'w'); }
      put(c - 6, c, 'g'); put(c - 6, c + 1, 'g');
    });
    const CPA = { w: '#eceff4', l: '#b9bfca', m: '#6b7280', d: '#3c404a', g: '#a3222a' }, CPB = { w: '#fff0b0', l: '#ffd34d', m: '#c9a24a', d: '#7a5a22', g: '#3e6a2e' };
    // 권총: 쌍검과 같은 길이대(17칸)
    const pistol = cellWeapon(17, 8, 3, 4, { b: '#5a3c22', B: '#7a5232', i: '#3a3440', l: '#c8ccd4', m: '#8d9097', g: '#c9a24a' }, put => {
      for (const [x, y] of [[0, 6], [1, 6], [1, 5], [2, 5], [2, 4], [3, 4], [0, 7], [1, 7]]) put(x, y, 'b');
      put(2, 6, 'B'); put(3, 5, 'B');
      for (let x = 3; x < 9; x++) { put(x, 3, 'i'); put(x, 4, x < 5 ? 'b' : 'i'); }
      for (let x = 6; x < 17; x++) { put(x, 2, 'l'); put(x, 3, x < 9 ? 'i' : 'm'); }
      put(9, 2, 'g'); put(9, 3, 'g'); put(14, 2, 'g'); put(14, 3, 'g'); put(4, 1, 'm'); put(4, 2, 'i'); put(6, 5, 'm');
    });
    // 잉걸 탄: 앞이 하얗게 달군 납탄
    const ember = cellWeapon(6, 3, 2, 1, { w: '#fff4d0', y: '#ffb040', o: '#e0601c' }, put => { put(0, 1, 'o'); put(1, 1, 'o'); put(2, 1, 'y'); put(3, 1, 'y'); put(4, 1, 'w'); put(2, 0, 'o'); put(3, 0, 'y'); put(2, 2, 'o'); put(3, 2, 'y'); });
    const emberB = cellWeapon(6, 3, 2, 1, { w: '#ffffff', y: '#ffe090', o: '#ff8a3a' }, put => { for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { const c = ember.cells[y][x]; if (c !== '.') put(x, y, c); } });
    Object.assign(INV, { pistol, ember, emberB });
    Object.assign(INV, { xbow, scythe, crescent, crescentB, chakA: chak(CPA, 1, 7), chakB: chak(CPB, 1, 7), chakAf: chak(CPA, 7, 7), chakBf: chak(CPB, 7, 7) });
    return INV;
  }

  // ================================================================ v2.03 적 상태 효과 (둔화·기절). 적마다 시간 배율 → 움직임·공격 예고가 같이 느려지거나 멈춤
  // 보스는 지속 30%·기절은 둔화로, 정예는 60%. 같은 효과를 4초 안에 다시 맞으면 지속 ×0.7씩 (저항)
  function applySt(e, k, dur, power, full) {
    if (!e || e.dead || e.type === 'flag') return; const boss = e.type === 'boss';
    if (full) { e.st = e.st || {}; if (k === 'stun') e.st.stunT = Math.max(e.st.stunT || 0, dur); return; } // v2.35 역습 경직: 보스·정예·난입도 줄지 않음
    e.st = e.st || {}; const R = e.stRes = e.stRes || {}, r = R[k] && time - R[k].t < 4 ? R[k].n : 0; R[k] = { t: time, n: r + 1 };
    let d = dur * (boss ? 0.3 : isElite(e) ? 0.6 : 1) * Math.pow(0.7, r);
    if ((k === 'stun' || k === 'bind') && boss) { k = 'slow'; power = 0.5; }
    if (k === 'bind') { e.st.bindT = Math.max(e.st.bindT || 0, d); }
    if (k === 'slow') { e.st.slowT = Math.max(e.st.slowT || 0, d); e.st.slowK = Math.min(e.st.slowK || 1, power || 0.5); }
    if (k === 'stun') { e.st.stunT = Math.max(e.st.stunT || 0, d); }
  }

  const stScale = e => { const S = e && e.st; if (!S) return 1; if (S.stunT > 0 || S.bindT > 0) return 0; let k = S.slowT > 0 ? S.slowK : 1; if (S.hsT > 0) k = Math.min(k, S.hsK); return k; };
 // v2.11 hs*: 표시 없는 둔화(수프)
  function stTick(e, dt) { const S = e.st; if (!S) return; if (S.hsT > 0) S.hsT -= dt; if (S.slowT > 0) { S.slowT -= dt; if (S.slowT <= 0) S.slowK = 1; } if (S.stunT > 0) S.stunT -= dt; if (S.bindT > 0) S.bindT -= dt; if (S.tsT > 0) S.tsT -= dt; if (S.moonT > 0) { S.moonT -= dt; if (S.moonT <= 0) S.moonS = S.moonD = false; } }

  function updateEnemy(e, dt) {
    const P = G.player;
    e.flash = Math.max(0, e.flash - dt); e.rise = Math.max(0, e.rise - dt);
    e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= Math.pow(0.0015, dt); e.vy *= Math.pow(0.0015, dt);
    e.lean *= Math.pow(0.02, dt);
    e.glow = 0;
    for (const t of G.tele) if (t.owner === e) e.glow = Math.max(e.glow, t.t / t.dur);
    if (e.blade) updateBlade(e, dt);
    if (e.type === 'slime' || e.type === 'bigslime' || e.type === 'toxslime') e.squash = Math.max(0, e.squash - dt);
    if (e.type === 'gbrute') bruteTick(e, dt);
    if (e.type === 'boar') boarTick(e, dt);
    if (e.type === 'crow') crowTick(e, dt);
    if (e.type === 'mother') motherTick(e, dt);
    if (e.orc) orcTick(e, dt);
    if (e.rallyT > 0) { e.rallyT -= dt; if (e.rallyT <= 0 && e.rallied) { e.atk = e.atkBase; e.rallied = false; } }
    if (e.type === 'mordred') mordredTick(e, dt); else if (e.type === 'queen') queenTick(e, dt); else if (e.type === 'exec') execTick(e, dt);
    if (e.haste > 0) { e.haste -= dt; if (Math.random() < dt * 8) G.parts.push({ x: e.x + rand(-5, 5), y: e.y - rand(20, 30), vx: 0, vy: -20, t: 0.3, c: '#ff6040', g: 0, glow: true }); }
    if (e.grogiT > 0) { e.grogiT -= dt; e.bladeTarget = 90 * DEG; if (e.grogiT <= 0) e.state = 'chase'; return; }
    const d = dist(e, P), a = angTo(e, P);
    e.t -= dt; e.cd -= dt;
    const moveTo = (ang, spd) => { if (e.haste > 0) spd *= 1.5; if (e.rallyT > 0) spd *= 1.25; if (e.state === 'chase' && d > 130 && Math.abs(angDiff(ang, a)) < 0.6) spd *= 1.3; ang = steer(e, ang); e.x += Math.cos(ang) * spd * dt; e.y += Math.sin(ang) * spd * dt; e.walk += dt * spd / 7; if (Math.abs(Math.cos(ang)) > 0.2) e.face = Math.cos(ang) > 0 ? 1 : -1; };
    if (e.state === 'chase' && e.blade && !e.sw) e.bladeTarget = restAng(e);
    if (e.state === 'stun') { if (e.t <= 0) e.state = 'chase'; return; }
    if (e.state === 'recover') { if (e.t <= 0) e.state = 'chase'; return; }
    if (e.state === 'hold') {
      if (e.blade && !e.slammed && e.t <= 0.07) { e.slammed = true; const to = e.holdAng + e.face * 70 * DEG; e.bladeAng += angDiff(to, e.bladeAng) * 0.6; startSwing(e, to, e.face, 0.07); } // v0.95 종자: 판정 순간 칼이 내려와 있게
      if (e.t <= 0) { e.slammed = false;
        const tt = { shape: 'cone', x: e.x, y: e.y, ang: e.holdAng, arc: 110 * DEG, r: e.type === 'ghost' ? 38 : 30 };
        e.lean = 0.35 * e.face; e.x += Math.cos(e.holdAng) * 6; e.y += Math.sin(e.holdAng) * 6;
        G.fx.push({ kind: 'claw', x: e.x, y: e.y - 8, ang: e.holdAng, r: e.type === 'ghost' ? 28 : 22, w: 2, glow: true, c: e.type === 'ghost' ? '170,210,255' : '255,200,170', t: 0.18, max: 0.18 });
        dust(e.x + Math.cos(e.holdAng) * 14, e.y + Math.sin(e.holdAng) * 10, 4);
        hitShape(tt, e.atk); e.state = 'recover'; e.t = 0.6; e.cd = rand(0.8, 1.4);
      }
      return;
    }
    if (e.state === 'wind') return;
    if (P.dead) return;

    if (e.type === 'panda') updatePanda(e, dt, d, a, moveTo);
    else if (e.type === 'reaper') updateReaper(e, dt, d, a, moveTo);
    else if (e.type === 'shrewA' || e.type === 'shrewB') updateShrew(e, dt, d, a, moveTo);
    else if (e.type === 'weasel') updateWeasel(e, dt, d, a, moveTo);
    else if (e.type === 'shaman' && e.crewOf && e.crewOf.type === 'ghellaltar' && GHELL.updCrew(e, dt, d, a, moveTo)) { /* v3.34 지옥불 의식대 주술사 */ }
    else if (e.orc) updateOrc(e, dt, d, a, moveTo);
    else if (e.type === 'slime' || e.type === 'bigslime') updateSlime(e, dt, d, a);
    else if (e.type === 'toxslime') updateToxSlime(e, dt, d, a);
    else if (e.type === 'gbrute') updateBrute(e, dt, d, a, moveTo);
    else if (e.type === 'boar') updateBoar(e, dt, d, a, moveTo);
    else if (e.type === 'crow') updateCrow(e, dt, d, a);
    else if (e.type === 'cantor') updateCantor(e, dt, d, a, moveTo);
    else if (e.type === 'aguard') updateAGuard(e, dt, d, a, moveTo);
    else if (e.type === 'grider') GSEMI.updRider(e, dt, d, a, moveTo); // v3.30 점액 라이더
    else if (e.type === 'gcatapult') GCAT.update(e, dt); // v3.31 고블린 투석기
    else if (e.type === 'goblin' && e.crewOf && GCAT.updCrew(e, dt, d, a, moveTo)) { /* 투석기 사수 */ }
    else if (e.type === 'gballista') GBAL.update(e, dt); // v3.32 해골 발리스타
    else if (e.type === 'ghellaltar') GHELL.update(e, dt); // v3.34 지옥불 의식대
    else if (e.type === 'ghoul' && e.crewOf && e.crewOf.type === 'gballista' && GBAL.updCrew(e, dt, d, a, moveTo)) { /* 발리스타 조종병 · 사수 */ }
    else if (e.type === 'goblin' && e.helm) GSEMI.updFallen(e, dt, d, a, moveTo); // v3.30 낙마한 고블린: 창 공격
    else if (e.type === 'gbomber') GSEMI.updBomber(e, dt, d, a, moveTo); // v3.30 고블린 폭탄병
    else if (e.type === 'coffin') updateCoffin(e, dt, d, a, moveTo);
    else if (e.type === 'herald') updateHerald(e, dt, d, a, moveTo);
    else if (e.type === 'mother') updateMother(e, dt, d, a, moveTo);
    else if (e.type === 'mordred') updateMordred(e, dt, d, a, moveTo);
    else if (e.type === 'queen') updateQueen(e, dt, d, a, moveTo);
    else if (e.type === 'exec') { if (e.state === 'chase') updateExec(e, dt, d, a, moveTo); }
    else if (e.type === 'ghoul' || e.type === 'ghost' || e.type === 'goblin') {
      if (e.state === 'chase') {
        if (d > 22) moveTo(a, e.spd);
        else if (e.cd <= 0) {
          // 멈춰서 팔을 치켜들고 잠시 버틴 뒤 내려친다 (v3.65 호박색 약한 예고)
          e.state = 'hold'; e.t = e.type === 'ghost' ? 0.7 : e.type === 'goblin' ? 0.55 : 0.6; e.holdMax = e.t; e.holdAng = a; if (e.blade) e.bladeTarget = a - (Math.cos(a) > 0 ? 1 : -1) * 120 * DEG;
          e.face = Math.cos(a) > 0 ? 1 : -1; e.lean = -0.2 * e.face;
          weakTele(e, { shape: 'cone', x: e.x, y: e.y, ang: a, arc: 110 * DEG, r: e.type === 'ghost' ? 38 : 30 }, e.t, ['hold']); /* v3.65 잡몹 약한 예고 */
        }
      }
    } else if (e.type === 'dog') {
      if (e.state === 'chase') {
        if (d > 120) moveTo(a, e.spd);
        else if (d < 70) moveTo(a + Math.PI, e.spd * 0.6);
        else moveTo(a + Math.PI / 2, e.spd * 0.4);
        if (e.cd <= 0 && d < 190) {
          e.state = 'wind'; e.lockAng = a; e.face = Math.cos(a) > 0 ? 1 : -1; alertMark(e, 30);
          G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 180, w: 16, t: 0, dur: 0.8, owner: e,
            onFire: () => { e.state = 'dash'; e.t = 0.5; e.hitPlayer = false; } });
        }
      } else if (e.state === 'dash') {
        e.x += Math.cos(e.lockAng) * 340 * dt; e.y += Math.sin(e.lockAng) * 340 * dt;
        if (Math.random() < 0.5) dust(e.x, e.y, 1);
        if (!e.hitPlayer && dist(e, P) < e.r + P.r + 2) { e.hitPlayer = true; hurtPlayer(e.atk, e); }
        const bonk = dashBlocked(e); if (bonk) { solveObs(e, e.r); dust(e.x, e.y, 6); addShake(2, e.lockAng); }
        if (e.t <= 0 || bonk) { e.state = 'recover'; e.t = bonk ? 1.1 : 0.9; e.cd = rand(1.4, 2.2); }
      }
    } else if (e.type === 'cultist' || e.type === 'garcher') {
      // 피의 광신도: 거리를 벌리고 핏빛 구체를 쏜다
      if (e.state === 'chase') {
        if (d < 110) moveTo(a + Math.PI, e.spd);
        else if (d > 190) moveTo(a, e.spd);
        else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.5);
        if (Math.random() < dt * 0.5) e.strafe = -(e.strafe || 1);
        if (e.cd <= 0 && d < 270) {
          e.state = 'wind'; e.lockAng = a; e.face = Math.cos(a) > 0 ? 1 : -1;
          G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 300, w: 12, t: 0, dur: 0.85, owner: e, thin: true,
            onFire: () => {
              const bow = e.type === 'garcher';
              if (bow) for (const off of (Math.random() < 0.3 ? [-0.16, 0, 0.16] : [0])) G.eproj.push({ x: e.x + Math.cos(e.lockAng + off) * 10, y: e.y + Math.sin(e.lockAng + off) * 10, ang: e.lockAng + off, sp: 360, r: 3, dmg: e.atk, t: 1.2, hist: [], kind: 'arrow' });
              else G.eproj.push({ x: e.x + Math.cos(e.lockAng) * 10, y: e.y + Math.sin(e.lockAng) * 10, ang: e.lockAng, sp: 270, r: 5, dmg: e.atk, t: 1.6, hist: [] });
              if (bow) sfx('swing'); else { burst(e.x, e.y - 18, '#ff3040', 8); sfx('warn'); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 18, r: 4, t: 0.25, max: 0.25, c: '#ff5060', grow: 90 }); }
              e.state = 'recover'; e.t = 0.7; e.cd = rand(2.2, 3.2);
            } });
        }
      }
    } else if (e.type === 'bloat') {
      // 부풀어 오른 시체: 느리게 다가와 부풀어 터진다
      if (Math.random() < dt * 3) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(4, 18), vx: 0, vy: 30, t: 0.4, c: '#6a7a3a', g: 120 });
      if (e.state === 'chase') {
        moveTo(a, e.spd);
        if (d < 38) {
          e.state = 'wind'; alertMark(e, 38); sfx('warn');
          G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 54, t: 0, dur: 0.95, owner: e, heavy: true,
            onFire: tt => { e.exploded = true; bloatBlast(e.x, e.y, tt.r, e.atk); killEnemy(e, true); G.kills++; } });
        }
      }
    }
  }


  // 엘리트(도살꾼): 공격 3종 + 체력 50% 이하 격노
  function bloatBlast(x, y, r, dmg) {
    const P = G.player;
    if (!P.dead && Math.hypot(P.x - x, P.y - y) < r + P.r) hurtPlayer(dmg, null);
    G.fx.push({ kind: 'ring', x, y, r: 8, t: 0.45, max: 0.45, c: '#c8d080', grow: 220 });
    G.fx.push({ kind: 'ring', x, y, r: 6, t: 0.3, max: 0.3, c: '#ff8050', grow: 160 });
    G.fx.push({ kind: 'impact', shape: 'circle', x, y, r, t: 0.25, max: 0.25 });
    for (let i = 0; i < 30; i++) { const a = rand(0, TAU), sp = rand(60, 200); G.parts.push({ x, y: y - 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 60, t: rand(0.4, 0.8), c: pick(['#7a2a1c', '#8f9a6a', '#a3452e', '#5f6a45']), g: 300, floor: y + rand(-6, 10) }); }
    splat(x, y, 40, '70,80,30'); splat(x, y, 20);
    addShake(6); sfx('blast');
  }

  function updateEProj(dt) {
    const P = G.player;
    for (const pr of G.eproj) {
      pr.hist.push({ x: pr.x, y: pr.y }); if (pr.hist.length > 6) pr.hist.shift();
      if (pr.home && !P.dead) { const ta = Math.atan2(P.y - pr.y, P.x - pr.x); pr.ang += clamp(angDiff(ta, pr.ang), -pr.home * dt, pr.home * dt); }
      const pdt = G.tstopT > 0 ? 0 : dt; // v2.08 시간 정지
      const ox = pr.x, oy = pr.y; pr.x += Math.cos(pr.ang) * pr.sp * pdt; pr.y += Math.sin(pr.ang) * pr.sp * pdt; pr.t -= pdt;
      if (!pr.friend && G.eng && engEproj(pr)) { pr.t = 0; continue; } // v2.41 물결 장막 · 붉은 표적판
      const ec = pr.kind === 'spear' ? ['#c8a070', '#8a6a48'] : pr.kind === 'acid' ? ['#7ac843', '#b8f080'] : pr.kind === 'bile' ? ['#9ae050', '#d8f0a0'] : pr.kind === 'rock' ? ['#5b5560', '#3a3540'] : pr.kind === 'arrow' ? ['#c8ccd4', '#8a6a48'] : pr.kind === 'quill' ? ['#e0d8c0', '#8a7a60'] : pr.kind === 'tear' ? ['#ff7a30', '#ffc070'] : pr.kind === 'crescent' ? ['#c070ff', '#f4e8ff'] : pr.kind === 'ember' ? ['#ff9a3a', '#fff0c0'] : ['#ff3040', '#ff9080'];
      if (Math.random() < (pr.kind === 'rock' || pr.kind === 'arrow' || pr.kind === 'quill' || pr.kind === 'spear' ? 0.15 : 0.6)) G.parts.push({ x: pr.x + rand(-2, 2), y: pr.y - 10 + rand(-2, 2), vx: 0, vy: -12, t: 0.3, c: pick(ec), g: 0, glow: !['rock', 'arrow', 'quill', 'spear'].includes(pr.kind) });
      if (!pr.friend && !pr.passed && !P.dead) { // v3.63 투사체 회피 신호 · 판정: 주인공에게 닿기까지 남은 시간(tti)을 재서 퍼펙트 판정 구간이면 번쩍 · 회피를 누른 순간 0.43초 안에 닿을 투사체는 어느 쪽으로 피하든 피한 것으로
        const dx = P.x - pr.x, dy = P.y - pr.y, ux = Math.cos(pr.ang), uy = Math.sin(pr.ang), al = dx * ux + dy * uy, lat = Math.abs(-dx * uy + dy * ux), R = pr.r + P.r;
        const tti = al > 0 && lat < R + 2 ? Math.max(0, (al - Math.sqrt(Math.max(0, R * R - lat * lat))) / Math.max(1, pr.sp)) : 9;
        if (P.dodgeN && pr.dn !== P.dodgeN && P.state === 'dodge') { pr.dn = P.dodgeN; if (pr.tti != null && pr.tti <= 0.43) { pr.dodged = true; if (pr.tti <= PD_WIN() && !P.perfectUsed) perfectDodge(); } }
        pr.tti = tti; pr.warn = !pr.dodged && tti <= PD_WIN(); }
      if (pr.friend) { for (const e of G.enemies) if (!e.dead && Math.hypot(pr.x - e.x, pr.y - (e.y - 8)) < pr.r + e.r + 4) { damageEnemy(e, 1.0, { proc: true, ang: pr.ang, kb: 160, grogi: 6, gauge: 1 }); pr.t = 0; burst(pr.x, pr.y - 10, '#ffd34d', 8); break; } }
      else if (!P.dead && !pr.passed && Math.hypot(pr.x - P.x, pr.y - P.y) < pr.r + P.r) {
        if (pr.dodged) { pr.passed = true; } // 피한 투사체: 반투명하게 몸을 지나감
        else if (P.iframe > 0) { hurtPlayer(pr.dmg, null); pr.passed = true; }
        else { if (pr.poison) poisonHit(null); else hurtPlayer(pr.dmg, null); // v2.50 독 투사체는 피해 없이 중독만
 pr.t = 0; burst(pr.x, pr.y - 10, ec[0], 10); G.fx.push({ kind: 'ring', x: pr.x, y: pr.y - 10, r: 4, t: 0.25, max: 0.25, c: ec[1], grow: 90 }); }
      }
      if (pr.bounce > 0 && !segSolid(ox, oy, pr.x, pr.y) && (pr.x < A.x0 || pr.x > A.x1 || pr.y < A.y0 || pr.y > A.y1)) { // 난입자 반사 화살: 방 벽에서 한 번 튕김 (장애물엔 막힘)
        let vx = Math.cos(pr.ang), vy = Math.sin(pr.ang); if (pr.x < A.x0 || pr.x > A.x1) vx = -vx; if (pr.y < A.y0 || pr.y > A.y1) vy = -vy;
        pr.x = clamp(pr.x, A.x0 + 1, A.x1 - 1); pr.y = clamp(pr.y, A.y0 + 1, A.y1 - 1); pr.ang = Math.atan2(vy, vx); pr.bounce--; pr.hist = []; burst(pr.x, pr.y - 10, '#ffd34d', 5); sfx('blip');
      } else if (pr.x < A.x0 || pr.x > A.x1 || pr.y < A.y0 || pr.y > A.y1 || segSolid(ox, oy, pr.x, pr.y)) { pr.t = 0; burst(pr.x, pr.y - 10, ec[0], 6); }
      if (pr.t <= 0 && pr.kind === 'acid') splat(pr.x, pr.y, 6, '60,120,30');
    }
    G.eproj = G.eproj.filter(pr => pr.t > 0);
  }
