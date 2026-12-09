'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/knight.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 10_player.js : 플레이어 & 대검 콤보, 마법사·사제·거너, 대기 동작, 효과, 필드 드랍

  // ---------------------------------------------------------------- 플레이어 & 대검 콤보
  // a0/a1: 조준 방향 기준 상대 각도(도). 바라보는 쪽에 따라 좌우 반전.
  const SWING = [
    { wind: 0.07, swing: 0.09, rec: 0.18, a0: -125, a1: 95, reach: 54, coef: 1.0, grogi: 4, kb: 60, gauge: 4, lunge: 80 },
    { wind: 0.06, swing: 0.09, rec: 0.18, a0: 105, a1: -115, reach: 54, coef: 1.1, grogi: 4, kb: 60, gauge: 4, lunge: 80 },
    { wind: 0.13, swing: 0.26, rec: 0.24, a0: -150, a1: 250, reach: 60, coef: 1.8, grogi: 12, kb: 190, gauge: 7, lunge: 40, heavy: true, stagger: 0.5 },
  ];

  // 레인저 쌍검: 짧고 빠르다. 1타 앞손, 2타 뒷손, 3타 양손 교차베기로 파고든다
  const SWING_R = [
    { wind: 0.03, swing: 0.07, rec: 0.11, a0: -115, a1: 80, reach: 42, coef: 0.72, grogi: 2, kb: 25, gauge: 3, lunge: 110 },
    { wind: 0.03, swing: 0.07, rec: 0.11, a0: 105, a1: -90, reach: 42, coef: 0.76, grogi: 2, kb: 25, gauge: 3, lunge: 110 },
    { wind: 0.06, swing: 0.1, rec: 0.2, a0: -150, a1: 150, reach: 46, coef: 1.3, grogi: 7, kb: 130, gauge: 5, lunge: 260, heavy: true, stagger: 0.35 },
  ];

  const SWING_CH = SWING.map((o, i) => i === 2 ? Object.assign({}, o, { reach: 112 }) : o);
 // v2.03 사슬 분절검
  const SWING_CL = SWING.map((o, i) => i === 2 ? Object.assign({}, o, { wind: 0.2, swing: 0.07, rec: 0.3, a0: -175, a1: 15, reach: 60, coef: 2.0, grogi: 14, kb: 100, lunge: 30, stagger: 0.6 }) : o);
 // v2.18 도살자의 식칼: 3타는 머리 위에서 내려찍기
  const SWING_WM = SWING.map((o, i) => i === 2 ? Object.assign({}, o, { a1: o.a1 + 360, swing: 0.44, kb: 340 }) : o);
 // v2.03 풍차 날개
  const SWING_RC = SWING_R.map(o => Object.assign({}, o, { wind: o.wind * 0.9, swing: o.swing * 0.96, rec: o.rec * 0.84 }));
 // v2.05 고양이 발톱 · v4.06 공격 속도 조금 낮춤 (0.75/0.8/0.7 → 0.9/0.96/0.84)
  const SWING_GT = SWING.map(o => Object.assign({}, o, { wind: o.wind * 1.4, swing: o.swing * 1.2, rec: o.rec * 1.3, reach: o.reach + 10, coef: o.coef * 1.25 }));
 // v3.42 철퇴: 30% 느리게 · 피해 25%↑ · 거리 +10
  const swingTable = () => (G && G.cls === 'ranger') ? (wSkill() === 'claw' ? SWING_RC : SWING_R) : (G && G.cls === 'priest') ? (wSkill() === 'whip' ? SWING_PW : SWING_P) : (G && G.cls === 'knight' ? ({ chain: SWING_CH, windmill: SWING_WM, cleaver: SWING_CL, gate: SWING_GT })[wSkill()] || SWING : SWING);

  const PIVOT_Y = 10;

  function updatePlayer(dt) {
    const P = G.player, s = G.stats;
    if (typeof HABIULT !== 'undefined') HABIULT.update(dt); if (typeof CASING !== 'undefined') CASING.update(dt); // v3.16 탄피
    for (const t of P.trail) t.t -= dt;
    P.trail = P.trail.filter(t => t.t > 0);
    for (const t of P.trail2) t.t -= dt;
    P.trail2 = P.trail2.filter(t => t.t > 0);
    if (P.dead) {
      P.deadT += dt;
      if (P.deadT > 2.0 && !P.deathHandled) { P.deathHandled = true; setTimeout(() => { P.deathHandled = false; afterDeath(); }, 10); }
      return;
    }
    if (P.grab) { P.hurtT = Math.max(0, P.hurtT - dt); updateGrabbed(P, dt); return; }
    P.inv = Math.max(0, P.inv - dt); P.hurtT = Math.max(0, P.hurtT - dt);
    P.iframe = Math.max(0, P.iframe - dt);
    P.awakenT = Math.max(0, P.awakenT - dt);
    if (P.stam < skMax('D')) { P.stamT += dt * s.stamRate; if (P.stamT >= 1.5) { P.stamT = 0; P.stam++; } }
    const charges = skMax('K');
    for (let i = 0; i < charges; i++) P.chargeCd[i] = Math.max(0, P.chargeCd[i] - dt);
    KRS.tick(dt); ARS.tick(dt); GRS.tick(dt); MRS.tick(dt); PRS.tick(dt); AWK.tick(dt); // v3.21 기사 무기별 우클릭 · 무기마다 따로 도는 쿨타임
    let mx = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0), my = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0);
    if (TOUCH.on && TOUCH.mv && TOUCH.stick) { mx = TOUCH.mv.x; my = TOUCH.mv.y; } // v2.26 모바일 아날로그 스틱
    const ml = Math.hypot(mx, my); if (ml) { mx /= ml; my /= ml; }
    P.moving = ml > 0; P.upMove = ml > 0 && my < -0.38; // v3.96 위로(대각선 위 포함) 걸으면 뒷모습
    { const held = mouse.down || mouse.rdown || Object.keys(keys).some(k => keys[k]); if (IDLE_PING || held || P.moving || P.state !== 'idle' || P.hurtT > 0) P.idleT = 0; else P.idleT = (P.idleT || 0) + dt; IDLE_PING = false; } // v2.51 대기 동작 시간
    mouse.active = Math.max(0, mouse.active - dt);
    if (mouse.active > 0) P.ang = Math.atan2(mouse.y + cam.y - (P.y - 10), mouse.x + cam.x - P.x);
    else if (ml) P.ang = Math.atan2(my, mx);
    if (P.reload > 0) { P.reload -= dt; if (P.reload <= 0) { P.reload = 0; if (G.cls === 'gunner') { P.ammo = gunMag(); P.navyNext = true; } sfx('reload'); } }
    if (G.cls === 'mage') P.mana = Math.min(MAGE_MANA_MAX, P.mana + MAGE_MANA_REGEN * dt);
    P.recoil = Math.max(0, (P.recoil || 0) - dt * 7);
    P.shieldT = Math.max(0, P.shieldT - dt); P.miracleT = Math.max(0, P.miracleT - dt);
    updatePoison(dt); updateBurn(dt); updateAshClouds(dt); updateAshShots(dt);
    if (Math.abs(Math.cos(P.ang)) > 0.15 && P.state !== 'charge' && P.state !== 'attack' && P.state !== 'shadow' && P.state !== 'storm' && P.state !== 'butt') P.face = Math.cos(P.ang) > 0 ? 1 : -1;

    if (pressed['j'] || pressed['k'] || pressed['e'] || pressed['l'] || RANGED()) { const te = touchAim(); /* v2.25 모바일 원딜: 누르기 전에도 조준선이 고정한 적을 가리킴 */ if (te) P.ang = Math.atan2(te.y - (isElite(te) || te.type === 'boss' ? 20 : 8) - (P.y - 10), te.x - P.x); }
    let wantAtk = take('j'), wantSkill = take('k'), wantAwk = take('l') || (pressed.e !== 'shift' && take('e')); /* v4.15 Shift+E(테스트: 봉인 제단)는 각성기를 쓰지 않음 */ let wantDodge = take(' ');
    if (P.blinkRec > time) { wantAtk = wantSkill = wantAwk = wantDodge = false; } // v3.62 점멸 뒤 나타나는 동안: 걷기만 됨 (공격 · 스킬 · 회피 불가) — 구르기와 같은 0.4초
    // v3.22 무기를 바꾼 뒤 0.4초 공용 쿨타임: 그동안 누른 우클릭은 기억해 두었다가 끝나면 씀
    if (P.gcd > 0) { P.gcd = Math.max(0, P.gcd - dt); if (wantSkill) { P.skBuf = 0.4; wantSkill = false; } } else if (P.skBuf > 0) { wantSkill = true; P.skBuf = 0; }
    if (P.skBuf > 0) P.skBuf = Math.max(0, P.skBuf - dt);
    if (G.meteorAim) { // v1.68 운석 조준: 클릭한 곳에 떨어뜨림, 우클릭·E로 취소
      if (G.cls !== 'mage' || P.gauge < 100 || P.dead) G.meteorAim = false;
      else if (wantAtk && P.state !== 'dodge') { G.meteorAim = false; startMeteor(); wantAtk = false; }
      else if (wantSkill || wantAwk) { G.meteorAim = false; sfx('blip', 0.7); wantSkill = false; wantAwk = false; }
    }
    const holdAny = !!(keys['j'] || mouse.down), holdAtk = RANGED() && holdAny && !G.meteorAim, holdMelee = !RANGED() && holdAny; // 근접도 누르고 있으면 콤보가 이어진다 (v0.64)
    const free = P.state === 'idle' || P.state === 'attack' || P.state === 'rattack';

    if (wantDodge && engTryReturn()) { /* v2.41 되돌아가기 */ }
    else if (wantDodge && P.stam > 0 && (free || P.state === 'butt' || P.state === 'pray' || (P.state === 'skill' && P.t > SKILL.wind + SKILL.swing))) {
      P.stam--; rec('blink'); P.stiletT = time + 1; if (G.cls === 'mage') P.surgeT = SURGE_T; P.state = 'dodge'; P.t = 0; P.dodgeT = 0; P.iframe = DODGE_IF; P.blinkRec = 0; P.dodgeN = (P.dodgeN || 0) + 1; /* v3.63 투사체: 회피를 누른 순간 곧 맞을 투사체는 피한 것으로 · v3.62 구르기 · 점멸 무적 같음 */ P.perfectUsed = false; P.combo = 0; P.queued = false; P.blinkEnd = false; // v3.81 고침: 주석 뒤로 밀려 실행되지 않던 초기화 — 점멸(네로 · 세리안) 두 번째 회피가 바로 끝나던 문제
      if (G.tut && G.tut.step === 4) { G.tut.dashN++; if (G.tut.dashN < 3) P.stam = Math.max(P.stam, 1); }
      const da = ml ? Math.atan2(my, mx) : P.ang;
      P.dvx = Math.cos(da); P.dvy = Math.sin(da); P.rollUp = P.dvy < -0.38; // v3.96 위로 구르기는 뒷모습
      if (Math.abs(P.dvx) > 0.2) P.face = P.dvx > 0 ? 1 : -1;
      P.blinkFrom = { x: P.x, y: P.y }; engOnBlinkStart(P.x, P.y, da); // v2.41
      if (s.efx.has('blinkFire')) { (G.pfire = G.pfire || []).push({ x: P.x, y: P.y, t: 4, tick: 0 }); gxIgnite(P.x, P.y); }
      P.rolling = isRoll(); P.rollDust = 0; P.rollLand = false; /* v3.62 구르기 무적도 DODGE_IF (공중 → 착지 직전까지) */
      if (P.rolling) { for (let i = 0; i < 5; i++) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(0, 3), vx: -P.dvx * rand(20, 50) + rand(-15, 15), vy: rand(-18, -4), t: rand(0.25, 0.4), c: pick(['#8a8078', '#a89c90', '#6e6660']), g: 0 }); } // 구르기: 발밑 흙먼지
      else if (G.cls === 'ranger') dashDust(P.x, P.y, -P.dvx, -P.dvy, 6); // v3.20 암살자: 몸이 늘어나는 물리 대시 (점멸 빛 없음)
      else { G.fx.push({ kind: 'ghost', x: P.x, y: P.y, face: P.face, rot: 0, t: 0.35, max: 0.35, tint: true });
      blinkBurst(P.x, P.y - 10); }
      sfx('dodge');
    }
    if (wantAwk && P.gauge >= 100 && free) {
      if (G.tut && G.tut.step === 3) G.tut.awkN++;
      if (G.cls === 'gunner') HABIULT.start(); /* v3.15 등 맡기기 */ else AWK.press(); // v3.23 각성기 개편: 기사·어쌔신·마법사는 버프, 성직자는 패시브(쓰러지면 부활)
    }
    if (wantSkill && free && KRS.second()) { /* v3.21 별의 서약: 꽂힌 대검으로 순간 돌진 */ }
    else if (wantSkill && free) {
      const slot = P.chargeCd.findIndex((c, i) => i < charges && c <= 0);
      if (slot >= 0) {
        if (G.tut && G.tut.step === 2) G.tut.skN++;
        P.chargeCd[slot] = Math.max(1, skCdBase() * (1 - s.cdr) * (1 - pasV('kcd')) - (uncK() === 'priest13' ? 1 : 0)); if (s.efx.has('echo')) { P.echoT = 3; gxFocus(); }
        if (G.cls === 'ranger') { if (ARS.start()) { /* v3.22 암살자 무기별 우클릭 */ } else startShadow(); }
        else if (G.cls === 'mage') { if (!MRS.start()) castFireball(); } // v3.22 세리안 무기별 우클릭
        else if (G.cls === 'priest') { if (!PRS.start()) castHeal(); } // v3.22 미레아 무기별 우클릭 // v2.18 채찍은 떼는 순간 치유
        else if (G.cls === 'gunner') { if (!GRS.start()) fireShotgun(); } // v3.22 그레이브 무기별 우클릭
        else if (KRS.start()) { /* v3.21 기사 무기별 우클릭 */ }
        else {
        P.state = 'charge'; P.t = 0.22; P.chargeHit = new Set(); P.atkAng = P.ang; P.combo = 0; P.queued = false; P.sunPath = []; // v2.03
        P.face = Math.cos(P.ang) > 0 ? 1 : -1;
        P.iframe = Math.max(P.iframe, 0.12);
        sfx('whoosh');
        }
      }
    }

    if (P.state === 'idle') {
      if (RANGED() && (wantAtk || holdAtk)) startRanged();
      else if (wantAtk || holdMelee) startAttack(P.comboWin > 0 ? P.combo : 0);
      else if (P.comboWin > 0) P.comboWin -= dt;
      const fast = isCalm(), sp = (fast ? 2 : 1) * (P.ashSlow ? 0.6 : 1);
      { const dr = (hasRelic('drum') && P.awakenT > 0 ? 1.2 : 1) * AWK.spd() * (time < (P.hueRushUntil || 0) ? 1.4 : 1) * (hasRelic('staff') && time < (P.staffUntil || 0) ? 1.3 : 1); P.x += mx * s.spd * sp * dr * dt; P.y += my * s.spd * sp * dr * dt; } // v2.19 전쟁 북 가죽
      if (ml) { P.walk += dt * 10 * sp; if (fast) runFx(dt, mx, my); else if (Math.random() < dt * 6) dust(P.x - mx * 4, P.y, 1); }
      if (G.cls === 'mage') P.blade = lerpAng(P.blade, (P.face > 0 ? -70 : -110) * DEG, dt * 10); // 지팡이를 세워 든다
      else if (G.cls === 'gunner') P.blade = P.reload > 0 ? P.ang + (1 - P.reload / (P.reloadMax || GUN_RELOAD)) * TAU * 2 : lerpAng(P.blade, P.ang, dt * 18); // 재장전 중 총을 두 바퀴 회전
      else if (G.cls === 'priest') P.blade = lerpAng(P.blade, (P.face > 0 ? -70 : -110) * DEG, dt * 10); // v2.43 마법사처럼 무기를 세워 든다
      else if (G.cls === 'ranger') { // 쌍검: 앞손은 아래로, 뒷손은 뒤로
        P.blade = lerpAng(P.blade, (P.face > 0 ? 20 : 160) * DEG, dt * 12); // v1.09 앞날: 몸 앞에서 아래·뒤로
        P.blade2 = lerpAng(P.blade2, (P.face > 0 ? 125 : 55) * DEG, dt * 12); // 뒷날: 몸 뒤에서 등 위로 솟게
      } else // v2.43 대검을 옆구리에서 세워 어깨에 기대 든다 (걸을 땐 살짝 뒤로 눕힘)
        P.blade = lerpAng(P.blade, (P.face > 0 ? (ml ? -100 : -82) : (ml ? -80 : -98)) * DEG, dt * 10);
    } else if (P.state === 'attack') {
      updateSwing(dt, wantAtk || holdMelee, mx, my);
    } else if (P.state === 'dodge') {
      // 점멸: 0.11초 동안 몸을 감추고 약 80px 순간 이동, 출발점과 도착점에 잔상과 빛
      P.t += dt; P.dodgeT += dt;
      if (P.rolling) { // v3.19 구르기: 처음 빠르고 끝에 느려지는 속도로 약 72px · 3px씩 나눠 움직이며 벽 · 구덩이에 막힘
        const k = P.t / ROLL_T;
        if (k >= ROLL_K2 && !P.rollLand) { P.rollLand = true; for (let i = 0; i < 7; i++) { const a = rand(-0.4, 0.4) + (i & 1 ? 0 : Math.PI); G.parts.push({ x: P.x + Math.cos(a) * rand(2, 8), y: P.y - rand(0, 2), vx: Math.cos(a) * rand(30, 60), vy: rand(-22, -6), t: rand(0.25, 0.4), c: pick(['#8a8078', '#a89c90', '#6e6660']), g: 0 }); } } // 착지 흙먼지
        if (k < 1) { const D = ROLL_D * (1 + pasV('blink') + (hasRelic('cloak') ? 0.2 : 0) + (uncK() === 'knight13' ? 0.1 : 0)) * (hasRelic('shackle') ? 0.5 : 1) /* v4.86 녹슨 족쇄: 회피 거리 50% 감소 */, v = D / (ROLL_T * ROLL_FN) * rollSpeedF(k), n = Math.max(1, Math.ceil(v * dt / 3));
          for (let i = 0; i < n; i++) { P.x += P.dvx * v * dt / n; P.y += P.dvy * v * dt / n; if (G.obs && G.obs.length) solveObs(P, P.r, false); }
          if (k > ROLL_K0 && k < ROLL_K1 && (P.rollDust -= dt) <= 0) { P.rollDust = 0.06; G.parts.push({ x: P.x + rand(-4, 4), y: P.y - rand(0, 2), vx: -P.dvx * 20 + rand(-10, 10), vy: rand(-14, -4), t: 0.3, c: pick(['#8a8078', '#a89c90']), g: 0 }); } }
        else if (!P.blinkEnd) { P.blinkEnd = true; P.x = clamp(P.x, A.x0 + P.r, A.x1 - P.r); P.y = clamp(P.y, A.y0 + P.r, A.y1 - P.r); engOnBlinkEnd(P.blinkFrom.x, P.blinkFrom.y); }
        P.blade = lerpAng(P.blade, (P.face > 0 ? 150 : 30) * DEG, dt * 20);
        if (P.t >= ROLL_T) { P.state = 'idle'; P.rolling = false; P.rollEndAt = time; }
      } else if (P.t - dt < BLINK) { const de = Math.min(dt, BLINK - (P.t - dt)); // v3.62 마지막 프레임도 남은 만큼 움직여 늘 80px
        { const bm = 80 * (1 + pasV('blink') + (hasRelic('cloak') ? 0.2 : 0) + (uncK() === 'knight13' ? 0.1 : 0)) * (hasRelic('shackle') ? 0.5 : 1) / BLINK; /* v4.86 녹슨 족쇄 */ const n = Math.max(1, Math.ceil(bm * de / 3)); for (let i = 0; i < n; i++) { const px = P.x, py = P.y; P.x += P.dvx * bm * de / n; P.y += P.dvy * bm * de / n; if (!(G.obs && G.obs.length)) continue; const hb = obsHitL(G.obs, P.x, P.y, P.r, true); if (hb && !hb.c) { P.x = px; P.y = py; P.dvx = P.dvy = 0; break; } solveObs(P, P.r, true); } } // v2.29 잿빛 깃털 망토 · v3.19 3px씩 나눠 움직이고 네모 벽 · 소품에 닿으면 그 앞에서 멈춤 (얇은 벽을 건너뛰어 방 밖으로 나가던 문제) · 둥근 기둥은 예전처럼 비껴감
        if (G.cls === 'ranger') { if (Math.random() < 0.5) G.parts.push({ x: P.x - P.dvx * rand(8, 20), y: P.y - rand(0, 3), vx: -P.dvx * 30, vy: rand(-12, -3), t: 0.25, c: pick(['#8a8078', '#a89c90', '#6e6660']), g: 0 }); }
        else if (Math.random() < 0.7) G.parts.push({ x: P.x + rand(-4, 4), y: P.y - rand(2, 20), vx: -P.dvx * 40, vy: -P.dvy * 40, t: 0.3, c: pick(['#9fd2ff', '#e4f2ff']), g: 0, glow: true });
      } else if (!P.blinkEnd) {
        P.blinkEnd = true;
        P.x = clamp(P.x, A.x0 + P.r, A.x1 - P.r); P.y = clamp(P.y, A.y0 + P.r, A.y1 - P.r);
        if (G.cls === 'ranger') dashDust(P.x, P.y, P.dvx, P.dvy, 8); else blinkBurst(P.x, P.y - 10);
        if (pasO('wallWave') && (P.x - A.x0 < 30 || A.x1 - P.x < 30 || P.y - A.y0 < 30 || A.y1 - P.y < 30)) { G.fx.push({ kind: 'ring', x: P.x, y: P.y - 6, r: 6, grow: 140, t: 0.2, max: 0.2, c: '#d8c9a8' }); addShake(2, 0); for (const e of nearFoes(P.x, P.y, 52)) damageEnemy(e, 0.2, { proc: true, ang: angTo(P, e), kb: 120, gauge: 1 }); } // v2.22 보관 패시브: 성문 방패
        if (G.cls === 'ranger') { if (0) for (const o of [-8]) G.fx.push({ kind: 'streak', px: '#cfc8bc', x0: P.blinkFrom.x - P.dvy * o * 0.3, y0: P.blinkFrom.y + o, x1: P.x - P.dvx * 12 - P.dvy * o * 0.3, y1: P.y + o - P.dvy * 12, t: 0.16, max: 0.16 }); } // 바람 가르는 선 (도트 한 색)
        else G.fx.push({ kind: 'streak', x0: P.blinkFrom.x, y0: P.blinkFrom.y - 10, x1: P.x, y1: P.y - 10, t: 0.18, max: 0.18 });
        engOnBlinkEnd(P.blinkFrom.x, P.blinkFrom.y); // v2.41
        if (wSkill() === 'broom') { G.dustC = G.dustC || []; for (let i = 0; i <= 4; i++) G.dustC.push({ x: P.blinkFrom.x + (P.x - P.blinkFrom.x) * i / 4, y: P.blinkFrom.y + (P.y - P.blinkFrom.y) * i / 4, t: 2.5 }); } // v2.08 마녀 빗자루
      }
      if (!P.rolling && P.state === 'dodge') { P.blade = lerpAng(P.blade, (P.face > 0 ? 150 : 30) * DEG, dt * 20);
      if (P.blinkEnd && P.state === 'dodge') { P.state = 'idle'; P.blinkRec = time + BLINK_REC; if (G.cls === 'mage') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.parts.push({ x: P.x + Math.cos(a) * 18, y: P.y - 10 + Math.sin(a) * 12, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 40, t: 0.28, c: pick(['#9fd2ff', '#e4f2ff']), g: 0, glow: true }); } } } // 흩어진 빛이 몸으로 모임 // v3.62 점멸: 순간 이동이 끝나면 바로 걸을 수 있고, 0.29초 동안 몸이 또렷해지며(나타남) 공격 · 회피는 못 함
    } else if (P.state === 'charge') {
      P.t -= dt;
      P.x += Math.cos(P.atkAng) * 340 * dt; P.y += Math.sin(P.atkAng) * 340 * dt;
      P.blade = lerpAng(P.blade, P.atkAng + Math.PI * 0.85 * P.face, dt * 16);
      if (Math.random() < 0.7) dust(P.x, P.y, 1);
      G.fx.push({ kind: 'ghost', x: P.x, y: P.y, face: P.face, rot: 0.25 * P.face, t: 0.16, max: 0.16, tint: true });
      for (const e of G.enemies) if (!e.dead && !P.chargeHit.has(e) && dist(e, P) < e.r + P.r + 12 + RS_PAD) { // v3.25 우클릭 판정 여유
        P.chargeHit.add(e);
        damageEnemy(e, 1.2, { grogi: 10, kb: wSkill() === 'gate' ? 520 : 120, ang: P.atkAng, heavy: true, stagger: 0.6, gauge: 5 });
      }
      if (wSkill() === 'sun') P.sunPath.push({ x: P.x, y: P.y }); // v2.03 빛의 길
      if (P.t <= 0) { weaponChargeEnd(); startSkillSlash(); }
    } else if (P.state === 'ars') { ARS.update(dt);
    } else if (P.state === 'grs') { GRS.update(dt);
    } else if (P.state === 'mrs') { MRS.update(dt);
    } else if (P.state === 'prs') { PRS.update(dt);
    } else if (P.state === 'krs') {
      KRS.update(dt);
    } else if (P.state === 'skill') {
      updateSkillSlash(dt);
    } else if (P.state === 'awaken') {
      updateAwaken(dt);
    } else if (P.state === 'shadow') {
      updateShadow(dt);
    } else if (P.state === 'storm') {
      updateStorm(dt, mx, my);
    } else if (P.state === 'rattack') {
      updateRanged(dt, mx, my, wantAtk || holdAtk);
    } else if (P.state === 'butt') {
      updateButt(dt);
    } else if (P.state === 'cast') {
      updateCast(dt);
    } else if (P.state === 'aim') {
      updateAim(dt, mx, my);
    } else if (P.state === 'pray') {
      updatePray(dt);
    }
    if (P.state === 'idle' && P.comboWin <= 0) P.combo = 0;
    solveObs(P, P.r, P.state === 'dodge' && P.t < BLINK && !P.rolling);
    P.x = clamp(P.x, A.x0 + P.r, A.x1 - P.r); P.y = clamp(P.y, A.y0 + P.r, A.y1 - P.r);
    if (['charge', 'skill', 'awaken', 'storm', 'shadow', 'butt'].includes(P.state)) hitCrack(P.x, P.y, 2, 60);
    if (G.bonfire && dist(P, G.bonfire) < 30) healPct(0.2 * dt);
  }

  const BLINK = 0.11;

  // v3.20 기사 · 거너 · 사제는 점멸 대신 구르기 확정 (보이는 채로 굴러 이동 · 벽과 구덩이에 막힘 · 90°씩 도는 도트). 마법사 · 레인저만 점멸
  // v3.19 구르기 도트 (기사 · 거너 · 사제): 꾹 눌림 → 다이브 → 말림(정원, 시안04) → 착지 → 튕김 → 살짝 눌림. 시안 _시안/구르기모션_TOBE_시안03.html
  Object.assign(MAPS, {"hKnight_rpre": ["...........................", "...........................", "...........k1Rk............", ".........kk1rRRk...........", "........k1rkkMMMk..........", "........k6kMMMMMMk.........", "........k23MMMMMMMk........", "........k277hhhhhmk........", "........k25vSSSvSmk........", ".......k22SvSSSvSmmk.......", ".......kk2D5SsSSDmk........", "....kkRRkk11RRRRRkk........", "k11RrrRkk22RRRRRmmk........", ".k16RkRRrkkFFk.kFFk........", "..k6kk6kk.kkkk.kkkk......,."], "hKnight_rdive": ["...............kk..........", "..............k1Rk.........", "............kk1rRRk........", "...........k1rkkMMMk.......", "...........k6kMMMMMMk..kkk.", "...........k23MMMMMMMkkSSSk", "...........k277hhhhhmkkSSsk", "..........kk25vSSSvSm553kk.", "......kkkkR22SvSSSvSmm3k...", "..kkkkRR1RRR2D5SsSSDmkk....", "kkRRR1RRRR5RR3kk533kk......", "rkrRRR2225R322kk3kk........", "kFFF22444322kk..k..........", "kFFF44kk22kk...............", ".kkkkk..kk................."], "hKnight_rcurl": ["...........................", "...........kkkkkk..........", "..........krRRRRRk.........", "..........kkMMMRRRk........", "........kkMMMMMMRRRk.......", ".......k23MMMMMMMRRrk......", ".......k277hhhhhmRRrk......", "......kR25vSSSvSmRRrrk.....", "......k22SvSSSvSmmRrrk.....", "......kR2D5SsSSDmRRrrk.....", ".......kRRRRRRRRRRRSk......", ".......kRRRRRRR2222Sk......", "........kRRRRRR22FFk.......", ".........kRrrrFFFFk........", "..........krrrrrrk........."], "hKnight_rland": ["...........................", "...........................", "............kk.............", "...........k1Rk............", ".........kk1rRRk...........", "........k1rkkMMMk..........", "........k6kMMMMMMk.........", "...kkkkkk23MMMMMMMk........", "..kRRRRRR277hhhhhmk........", "..kRS333325vSSSvSmkkk......", ".krRRRR122SvSSSvSmm33k.....", ".krRRRRRR555RRRR55533k.....", "..krrrk22233RRRR33222Sk....", "...kkkFFFFkkkkkkkkFFFSk....", "......kkkk........kkkk....."], "hKnight_rup": ["...........k1Rk............", ".........kk1rRRk...........", "........k1rkkMMMk..........", "........k6kMMMMMMk.........", "........k23MMMMMMMk........", "........k277hhhhhmk........", "........k25vSSSvSmk........", ".......k22SvSSSvSmmk.......", ".......kk2D5SsSSDmk........", ".....kkRRkk11RRRkk.........", "...kkRRRk23MRRRMMmk........", "...kkRRRk23MRRRMMmk........", "...kkRRRk23MRRRMMmk........", "..kRRRRrk5k24RDmkSk........", ".k11RrrRkk22RRRmmk.........", ".k16RkRRrkkFFk.kFFk........", "..k6kk6kk.kkkk.kkkk......,."], "hKnight_rsettle": ["...........................", "...........k1Rk............", ".........kk1rRRk...........", "........k1rkkMMMk..........", "........k6kMMMMMMk.........", "........k23MMMMMMMk........", "........k277hhhhhmk........", "........k25vSSSvSmk........", ".......k22SvSSSvSmmk.......", ".......kk2D5SsSSDmk........", ".....kkRRkk11RRRkk.........", "..kRRRRrk5k24RDmkSk........", ".k11RrrRkk22RRRmmk.........", "k16RkRRrkkFFkkk.kFFk.......", ".k6kk6kk.kkkkkk.kkkk......,"], "hPriest_rpre": ["...........................", "...........................", ".........kk.....kk.........", "........k1Hk...kHHk........", "........k1qk...kqHk........", "........k1qk...kqHk........", ".........k1qk.kqHk.........", ".........k1qkkkqHk.........", "........k11HHHHHHHk........", "........k12hhhhhhHk........", "........k14vSSSvSHk........", ".......k214ESSSEShHk.......", ".....kkkk244SnSSShk........", "....kHHHkkk11XHHkk.........", "...kHHHHk21HXXXHHhk........", ".k5Hk4k3k21XXXXXHhksk......", "...kkk..kkkkkkkk.kkkk.....,"], "hPriest_rdive": ["...........................", "...........................", ".............kk.....kk.....", "............k1Hk...kHHk....", "............k1qk...kqHk....", "............k1qk...kqHk....", ".............k1qk.kqHk.kkk.", ".............k1qkkkqHkkSSSk", "............k11HHHHHHHkSSsk", "...kkkk.....k12hhhhhhHHhkk.", ".kkHHHHkk...k14vSSSvSHhk...", "kH2HHHHHHkkk214ESSSEShHk...", "H2HHHHHHHHHXX244SnSSShk....", "k1HHHHhhhHXHhhkkhkkkkk.....", "kFFFhh222Hhhkk..k..........", "kFFF22kkhhkk...............", ".kkkkk..kk................."], "hPriest_rcurl": ["...........................", "...........................", "...........................", "...........kkkkkk..........", "..........kHHHHqHk.........", ".........kqHHHqHHHk........", "........k1qkHkqHHHHk.......", ".......k11HHHHHHHHH1k......", ".......k12hhhhhhHHH1k......", "......kH14vSSSvSHHH11k.....", "......k214ESSSEShHH11k.....", "......kH244SnSSShHH11k.....", ".......kHHHHHHHHHHHSk......", ".......kHHHHHHHhhhhSk......", "........kHHHHHHhhFFk.......", ".........kH111FFFFk........", "..........k111111k........."], "hPriest_rland": ["...........................", "...........................", "...........................", ".........kk.....kk.........", "........k1Hk...kHHk........", "........k1qk...kqHk........", "........k1qk...kqHk........", ".........k1qk.kqHk.........", ".........k1qkkkqHk.........", "...kkkkkk11HHHHHHHk........", "..kHHHHHk12hhhhhhHk........", ".kHHShhhh14vSSSvSHkkk......", ".kHHHHHH214ESSSEShHhhk.....", ".k1HHHHH1HHHXXXXHHHhhk.....", "..k11H1hhhHHXXXXHHhhhSk....", "...kkkFFFFkkkkkkkkFFFSk....", "......kkkk........kkkk....."], "hPriest_rup": [".........kk.....kk.........", "........k1Hk...kHHk........", "........k1qk...kqHk........", "........k1qk...kqHk........", ".........k1qk.kqHk.........", ".........k1qkkkqHk.........", "........k11HHHHHHHk........", "........k12hhhhhhHk........", "........k14vSSSvSHk........", ".......k214ESSSEShHk.......", ".....kkkk244SnSSShk........", "....kHHHkkk11XHHkk.........", "...kHHHHk21HXXXHHhk........", "...k5Hk4k3k21XHhksk........", "...k5Hk4kk21HHHHhk.........", "...k5Hk4kk21HHHHhk.........", "...k5Hk4kk21HHHHhk.........", "....k55kk.kFFk.kFFk........", ".....kkk..kkkk.kkkk.....,.."], "hPriest_rsettle": ["...........................", ".........kk.....kk.........", "........k1Hk...kHHk........", "........k1qk...kqHk........", "........k1qk...kqHk........", ".........k1qk.kqHk.........", ".........k1qkkkqHk.........", "........k11HHHHHHHk........", "........k12hhhhhhHk........", "........k14vSSSvSHk........", ".......k214ESSSEShHk.......", ".....kkkk244SnSSShk........", "....kHHHkkk11XHHkk.........", "...kHHHHk21HXXXHHhk........", "...k5Hk4k3k21XHhksk........", "...k55kk.kFFkkk.kFFk.......", "....kkk..kkkkkk.kkkk.....,."], "hGunner_rpre": ["...........................", "...........................", "..........k.....k..........", ".........kdk...kgk.........", ".........kkkkkkkkk.........", ".........kHHHHHHHk.........", "........kkQVQHQVQkk........", ".......kkkkkkkkkkkkk.......", "........kdZkgggkZgk........", ".....kkkdgUXZZZXZggk.......", "...kkgggkkVUUNUUUkk........", "..kGGggggkk11SSSkk.........", ".kGGDgggk23CCBCCCck........", "kkDdddk4k23xxxxxCckGk......", "..........kkkk.kkkk......,."], "hGunner_rdive": ["...........................", "...............k.....k.....", "..............kdk...kgk....", "...............kkkkkkk.....", "..............kHHHHHHHkkkk.", "..............kQVQHQVQkGGGk", "..............kkkkkkkkkGGgk", "...kkkk......kdZkgggkZgCkk.", ".kkGGGGkk...kdgUXZZZXZggk..", "kGgGGGGGGkkkcckVUUNUUUkk...", "GgGGGGGGGGcBBCkkcCCkkk.....", "kDGGGGxxxcBCxxkkCkk........", "kFFFxx333Cxxkk..k..........", "kFFF33kkxxkk...............", ".kkkkk..kk................."], "hGunner_rcurl": ["...........................", "...........kkkkkk..........", "..........kCCCCCgk.........", ".........kkkCCCkkCk........", "........kCHHHHHHHCCk.......", ".......kCkQVQHQVQkCxk......", ".......kGkkkkkkkkkCxk......", "......kGGdZkgggkZgCxxk.....", "......kGdgUXZZZXZggxxk.....", "......kGGgVUUNUUUCCxxk.....", ".......kGgCCCCCCCCCGk......", ".......kGGgCCCCxxxxGk......", "........kGgggCCxxFFk.......", ".........kGGgxFFFFk........", "..........kGGxxxxk........."], "hGunner_rland": ["...........................", "...........................", "...........................", "...........k.....k.........", "..........kdk...kgk........", "...........kkkkkkk.........", "..........kHHHHHHHk........", "...kkkkk..kQVQHQVQk........", "..kGGGGGk.kkkkkkkkk........", ".kGGGCCCCkdZkgggkZgkk......", ".kGGGGGGGdgUXZZZXZgCCk.....", ".kDGGGGGDcccBBBBcccCCk.....", "..kDDGDxxxCCBBBBCCxxxGk....", "...kkkFFFFkkkkkkkkFFFGk....", "......kkkk........kkkk....."], "hGunner_rup": ["..........k.....k..........", ".........kdk...kgk.........", ".........kkkkkkkkk.........", ".........kHHHHHHHk.........", "........kkQVQHQVQkk........", ".......kkkkkkkkkkkkk.......", "........kdZkgggkZgk........", ".....kkkdgUXZZZXZggk.......", "...kkgggkkVUUNUUUkk........", "..kGGggggkk11SSSkk.........", ".kGGDgggk23CCBCCCck........", "..kkDdddk4k23xCckGk........", "....kkEEEkCCCkCCCk.........", "....kkEEEkCCCkCCCk.........", "....kkEEEkCCCkCCCk.........", "......kkk.kFFk.kFFk........", "..........kkkk.kkkk......,."], "hGunner_rsettle": ["...........................", "..........k.....k..........", ".........kdk...kgk.........", ".........kkkkkkkkk.........", ".........kHHHHHHHk.........", "........kkQVQHQVQkk........", ".......kkkkkkkkkkkkk.......", "........kdZkgggkZgk........", ".....kkkdgUXZZZXZggk.......", "...kkgggkkVUUNUUUkk........", "..kGGggggkk11SSSkk.........", ".kGGDgggk23CCBCCCck........", "..kkDdddk4k23xCckGk........", ".....kkk.kFFkkk.kFFk.......", ".........kkkkkk.kkkk......,"]});

  const ROLL_CLS = new Set(['knight', 'gunner', 'priest']), ROLL_T = 0.4, ROLL_D = 80, ROLL_POST = 0.14;
 // v3.62 구르기 0.5초 · 76px → 0.4초 · 80px (점멸과 같은 거리 · 동작 시간)
  const DODGE_IF = 0.38, BLINK_REC = 0.29;
 // v3.62 회피 무적 (구르기 · 점멸 같음) · 점멸 순간 이동(0.11초) 뒤 나타나는 시간 → 합 0.4초
  var isRoll = () => !!G && ROLL_CLS.has(G.cls);

  // 구르기 단계 (시간 비율): 0~0.12 꾹 눌림 · 0.12~0.26 다이브 · 0.26~0.82 말림(공중 · 90°씩 한 바퀴) · 0.82~1 착지 → 끝난 뒤 0.07초 튕김 · 0.07초 살짝 눌림 (도트 장면만 바꿈, 늘이기 없음)
  const ROLL_K0 = 0.12, ROLL_K1 = 0.26, ROLL_K2 = 0.82, rollSpeedF = k => k < ROLL_K0 ? 0.25 : k < ROLL_K1 ? 0.9 : k < ROLL_K2 ? 1 : 0.2, ROLL_FN = ROLL_K0 * 0.25 + (ROLL_K1 - ROLL_K0) * 0.9 + (ROLL_K2 - ROLL_K1) + (1 - ROLL_K2) * 0.2;

  const rollPose = P => { const k = clamp(P.t / ROLL_T, 0, 1), f = P.face || 1;
    if (k < ROLL_K0) return { key: 'pre', rot: 0, lift: 0, air: false };
    if (k < ROLL_K1) return { key: 'dive', rot: 0, lift: 2, air: true };
    if (k < ROLL_K2 && P.rollUp) { const u = (k - ROLL_K1) / (ROLL_K2 - ROLL_K1), st = Math.min(3, Math.floor(u * 4)); return { key: st % 2 ? 'curlB' : 'curl', rot: 0, lift: Math.round(Math.sin(Math.PI * u) * 7) * 2, air: true }; } // v3.96 위로 구르기: 옆으로 돌리지 않고 등 · 발이 번갈아 보이는 공
    if (k < ROLL_K2) { const u = (k - ROLL_K1) / (ROLL_K2 - ROLL_K1); return { key: 'curl', rot: (Math.min(3, Math.floor(u * 4)) + 1) % 4 * Math.PI / 2 * f, lift: Math.round(Math.sin(Math.PI * u) * 7) * 2, air: true }; }
    return { key: 'land', rot: 0, lift: 0, air: true }; };

  // 말림 회전은 그림 한가운데를 축으로 (drawSprite는 발밑 가운데를 축으로 돌리므로 그만큼 옮겨 그림)
  const rollOff = (key, rot) => { if (!rot || !MAPS[key]) return [0, 0]; const h = MAPS[key].length * 2; return [Math.round(-h / 2 * Math.sin(rot) / 2) * 2, Math.round(-h / 2 * (1 - Math.cos(rot)) / 2) * 2]; };

  // 몸 그림 키: 구르는 중이면 그 장면, 끝난 직후 서 있거나 걷는 중이면 튕김 · 살짝 눌림
  const rollMap = (P, base0) => { const base = P.rollUp && MAPS[base0 + 'Up_rcurl'] ? base0 + 'Up' : base0; if (P.state === 'dodge' && P.rolling) return base + '_r' + rollPose(P).key; // v3.96 위로 구르면 뒷모습 구르기 도트
    if (P.rollEndAt != null && (P.state === 'idle') && time - P.rollEndAt < ROLL_POST) return base + (time - P.rollEndAt < ROLL_POST / 2 ? '_rup' : '_rsettle'); return null; };

  // 전투가 끝난 방에서는 두 배로 달린다 (흙먼지·잔상·속도선·발소리)
  function isCalm() { return !!(G.dun && G.dun.cur && G.dun.cur.cleared && !G.sealed && !G.trans && !G.enemies.some(e => !e.dead && !isDummy(e))); }

  function runFx(dt, mx, my) {
    const P = G.player;
    P.runT = (P.runT || 0) - dt; P.stepT = (P.stepT || 0) - dt;
    if (P.runT <= 0) {
      P.runT = 0.045;
      for (let i = 0; i < 3; i++) G.parts.push({ x: P.x - mx * 6 + rand(-3, 3), y: P.y + rand(-1, 2), vx: -mx * rand(30, 70) + rand(-15, 15), vy: -my * rand(20, 50) - rand(10, 35), t: rand(0.25, 0.45), c: pick(G.stage === 1 ? ['#6a5a3a', '#4a3e28', '#7a6a4a'] : ['#5a5466', '#3e3a46', '#6a6474']), g: 60 });
      G.parts.push({ x: P.x - mx * 10 + rand(-4, 4), y: P.y - rand(6, 18), vx: -mx * 260, vy: -my * 260, t: 0.08, c: '#d8d0c0', g: 0 });
    }
    P.puffT = (P.puffT || 0) - dt; if (P.puffT <= 0) { P.puffT = 0.085; P.foot = -(P.foot || 1); G.fx.push({ kind: 'puff', x: P.x - mx * 8 + my * P.foot * 4, y: P.y + 1 - my * 4 - mx * P.foot * 2, t: 0.32, max: 0.32, c: G.stage === 1 ? '#b8ac8a' : '#8a8494' }); }
    if (P.stepT <= 0) { P.stepT = 0.085; P.stepN = (P.stepN || 0) + 1; sfx('step', P.stepN % 2 ? 1 : 1.25); }
  }

  function dashDust(x, y, dx, dy, n) { // v3.20 암살자 대시: 발밑 흙먼지 (dx,dy 방향으로 튐)
    for (let i = 0; i < n; i++) G.parts.push({ x: x + rand(-5, 5), y: y - rand(0, 3), vx: dx * rand(30, 70) + rand(-18, 18), vy: rand(-26, -6) + dy * 20, t: rand(0.25, 0.42), c: pick(['#8a8078', '#a89c90', '#6e6660', '#b8ae9e']), g: 0 });
  }

  const DASH_POSE = t => t < 0.03 ? [1.2, 0.8] : t < BLINK ? [1, 1] : t < BLINK + 0.04 ? [0.75, 1.25] : [1.1, 0.92];
 // v3.20 암살자 대시: 웅크림 → (몸 뒷부분만 늘어남: 14_rig dashSmear) → 되튐 → 자리잡기
  function blinkBurst(x, y) {
    for (let i = 0; i < 12; i++) { const a = rand(0, TAU), sp = rand(30, 90); G.parts.push({ x, y: y + rand(-8, 8), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: rand(0.2, 0.4), c: pick(['#9fd2ff', '#e4f2ff', '#5f86b8']), g: 0, glow: true }); }
    G.fx.push({ kind: 'ring', x, y, r: 4, t: 0.22, max: 0.22, c: '#9fd2ff' });
  }

  // 칼날이 base 기준 상대각 rel0→rel1을 쓸고 지나간 범위 안의 적을 벤다
  function sweepHits(base, sign, rel0, rel1, reach, hitSet, o) {
    const P = G.player, lo = Math.min(rel0, rel1), hi = Math.max(rel0, rel1), px = P.x, py = P.y - PIVOT_Y + 4 - (P.lift || 0);
    for (const e of G.enemies) {
      if (e.dead || hitSet.has(e)) continue;
      const ey = e.y - (e.tall ? e.tall * 0.3 : e.type === 'boss' ? 18 : isElite(e) ? 12 : 6);
      const d = Math.hypot(e.x - px, ey - py);
      if (d > reach + e.r) continue;
      const tol = Math.atan(e.r / Math.max(d, 1)) + 0.05;
      const ra = sign * angDiff(Math.atan2(ey - py, e.x - px), base);
      let hit = d < 14;
      for (let k = -3; k <= 3 && !hit; k++) { const r = ra + k * TAU; if (r >= lo - tol && r <= hi + tol) hit = true; }
      if (hit) { hitSet.add(e); damageEnemy(e, o.coef, Object.assign({ ang: angTo(P, e) }, o)); }
    }
  }


  // 특수기술: 돌진 참격 — 돌진 후 크게 올려베며 검기를 날린다
  const SKILL = { wind: 0.05, swing: 0.13, rec: 0.22, a0: -165, a1: 150, reach: 74 };

  function startSkillSlash() {
    const P = G.player;
    P.state = 'skill'; P.t = 0; P.sign = P.face; P.hitSet = new Set(); P.swingRel = SKILL.a0 * DEG; P.prevRel = P.swingRel; P.swooshed = false;
  }

  function updateSkillSlash(dt) {
    const P = G.player, S = SKILL;
    P.t += dt;
    const end = S.wind + S.swing;
    let rel;
    if (P.t < S.wind) rel = S.a0 * DEG;
    else if (P.t < end) rel = (S.a0 + (S.a1 - S.a0) * easeOut((P.t - S.wind) / S.swing)) * DEG;
    else rel = S.a1 * DEG;
    P.prevRel = P.swingRel; P.swingRel = rel; P.blade = P.atkAng + P.sign * rel;
    if (P.t >= S.wind && P.t - dt < end + 0.02) {
      if (!P.swooshed) {
        P.swooshed = true; sfx('whoosh'); addShake(4, P.atkAng);
        G.proj.push({ x: P.x + Math.cos(P.atkAng) * 16, y: P.y - 9 + Math.sin(P.atkAng) * 16, ang: P.atkAng, sp: 440, t: 0.45, hit: new Set(), r: 24, hist: [] });
      }
      sweepHits(P.atkAng, P.sign, P.prevRel, P.swingRel, S.reach + RS_PAD, P.hitSet, { coef: 1.6, grogi: 15, kb: 220, heavy: true, stagger: 0.6, gauge: 6 });
      P.trail.push({ a: P.blade, t: 0.15 });
    }
    if (P.t >= end + S.rec) P.state = 'idle';
  }

  function updateProj(dt) {
    for (const pr of G.proj) {
      pr.hist.push({ x: pr.x, y: pr.y }); if (pr.hist.length > 5) pr.hist.shift();
      pr.ox = pr.x; pr.oy = pr.y; pr.x += Math.cos(pr.ang) * pr.sp * dt; pr.y += Math.sin(pr.ang) * pr.sp * dt; pr.t -= dt;
      if (Math.random() < 0.8) G.parts.push({ x: pr.x + rand(-6, 6), y: pr.y + rand(-14, 14), vx: Math.cos(pr.ang) * 40, vy: Math.sin(pr.ang) * 40, t: 0.25, c: pick(['#9fd2ff', '#ffffff']), g: 0, glow: true });
      for (const e of G.enemies) {
        if (e.dead || pr.hit.has(e)) continue;
        if (Math.hypot(e.x - pr.x, e.y - 8 - pr.y) < pr.r + e.r) { pr.hit.add(e); damageEnemy(e, 1.3, { ang: pr.ang, grogi: 8, kb: 150, gauge: 3, stagger: 0.4 }); }
      }
      if (pr.x < A.x0 - 20 || pr.x > A.x1 + 20 || pr.y < A.y0 - 20 || pr.y > A.y1 + 20 || segSolid(pr.ox, pr.oy + 8, pr.x, pr.y + 8)) { pr.t = 0; hitCrack(pr.x, pr.y + 8, 1, 34); }
    }
    G.proj = G.proj.filter(pr => pr.t > 0);
  }


  // 각성기: 성채의 맹세 — 떠오르며 회전베기 2회 → 거대한 빛의 검을 내려찍는다 → 5초간 받는 피해 30% 감소
  function startAwaken() {
    const P = G.player;
    P.gauge = 0; P.state = 'awaken'; P.t = 0; P.atkAng = P.ang; P.sign = P.face; P.combo = 0; P.queued = false;
    P.awkSet = [new Set(), new Set()]; P.awkSlam = false; P.iframe = 1.45; P.lift = 0; P.giant = 0; P.spinRel = -90 * DEG; P.awkSfx = 0;
    flashT = 0.12; flashColor = '#ffe39a'; sfx('awaken'); addShake(3);
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 50, t: 0.25, max: 0.25, c: '#ffd34d', grow: -180 });
  }

  function updateAwaken(dt) {
    const P = G.player;
    P.t += dt;
    const t = P.t;
    if (t < 0.9 && Math.random() < 0.9) {
      const a = rand(0, TAU), r = rand(34, 64);
      G.parts.push({ x: P.x + Math.cos(a) * r, y: P.y - 10 + Math.sin(a) * r * 0.6, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 1.6, t: 0.35, c: pick(['#ffd34d', '#fff0b0', '#ffaa40']), g: 0, glow: true });
    }
    if (t < 0.15) {
      P.lift = 7 * (t / 0.15); P.spinRel = -90 * DEG; P.blade = P.atkAng + P.sign * P.spinRel;
    } else if (t < 0.75) {
      const k = (t - 0.15) / 0.6, prev = P.spinRel;
      P.spinRel = -90 * DEG + k * 2 * TAU;
      P.blade = P.atkAng + P.sign * P.spinRel;
      P.face = Math.cos(P.blade) > 0 ? 1 : -1;
      if (P.awkSfx < 2 && k >= P.awkSfx * 0.5) { P.awkSfx++; sfx('whoosh'); G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 20, t: 0.25, max: 0.25, c: '#ffe39a', grow: 220 }); }
      sweepHits(P.atkAng, P.sign, prev, P.spinRel, 72, P.awkSet[k < 0.5 ? 0 : 1], { coef: 1.0, grogi: 7, kb: 90, gauge: 0, stagger: 0.3 });
      P.trail.push({ a: P.blade, t: 0.16 });
    } else if (t < 0.9) {
      const k = (t - 0.75) / 0.15;
      P.lift = 7 + 5 * k; P.giant = easeOut(k); P.face = P.sign;
      P.giantAng = P.atkAng - P.sign * 150 * DEG;
      P.blade = lerpAng(P.blade, P.giantAng, dt * 25);
    } else if (t < 1.03) {
      const k = easeOut((t - 0.9) / 0.11);
      P.giantAng = P.atkAng - P.sign * 150 * DEG + P.sign * 172 * DEG * k;
      P.blade = P.giantAng;
      P.trail.push({ a: P.blade, t: 0.22 });
      if (k >= 0.93 && !P.awkSlam) awakenSlam();
    } else if (t < 1.38) {
      P.lift = Math.max(0, P.lift - dt * 70); P.giant = Math.max(0, 1 - (t - 1.03) / 0.35);
    } else {
      P.state = 'idle'; P.awakenT = 5; P.lift = 0; P.giant = 0;
    }
  }

  function awakenSlam() {
    const P = G.player;
    P.awkSlam = true; P.lift = 0;
    const cx = P.x + Math.cos(P.atkAng) * 72, cy = P.y + Math.sin(P.atkAng) * 58;
    if (wSkill() === 'exec') { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; (G.pfire = G.pfire || []).push({ x: cx + Math.cos(a) * 54, y: cy + Math.sin(a) * 34, t: 5, tick: 0 }); } gxIgnite(cx, cy); } // v2.03 잿빛 왕의 처형검
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - cx, e.y - cy) < 88 + e.r || dist(e, P) < 56 + e.r) damageEnemy(e, 3.2, { grogi: 30, kb: 280, ang: angTo(P, e), heavy: true, stagger: 0.9, gauge: 0 });
    }
    G.fx.push({ kind: 'ring', x: cx, y: cy, r: 10, t: 0.55, max: 0.55, c: '#ffd34d', grow: 300 });
    G.fx.push({ kind: 'ring', x: cx, y: cy, r: 6, t: 0.3, max: 0.3, c: '#ffffff', grow: 200 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rand(-0.2, 0.2), r = rand(30, 80); G.fx.push({ kind: 'pillar', x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.6, h: rand(70, 130), t: rand(0.35, 0.6), max: 0.6 }); }
    crack(cx, cy); crack(cx + rand(-20, 20), cy + rand(-10, 10));
    sparks(cx, cy, -Math.PI / 2, '#ffd34d', 18); sparks(cx, cy, Math.PI / 2, '#fff0b0', 10);
    dust(cx, cy, 30);
    flashT = 0.22; flashColor = '#ffe39a'; addShake(11, P.atkAng); hitstop = 0.12;
    sfx('heavy'); sfx('boss');
  }


  // 레인저 특수기술: 그림자 도약
  function smoke(x, y, n) {
    for (let i = 0; i < n; i++) { const a = rand(0, TAU), sp = rand(20, 80); G.parts.push({ x: x + rand(-4, 4), y: y - rand(0, 18), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5 - 20, t: rand(0.3, 0.6), c: pick(['#2a1238', '#3d1d52', '#120818', '#6b3d8a']), g: -20 }); }
    G.fx.push({ kind: 'ring', x, y: y - 8, r: 6, t: 0.3, max: 0.3, c: '#8a5aa8', grow: 120 });
  }

  function startShadow() {
    const P = G.player;
    let best = null, bd = 1e9;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const d = dist(P, e);
      if (d < 210 + RS_PAD && coneIn(P, e, P.ang, 0.95) && d < bd) { bd = d; best = e; } // v3.25 우클릭 판정 여유
    }
    P.state = 'shadow'; P.t = 0; P.shTarget = best; P.shArrived = false; P.shFrom = { x: P.x, y: P.y };
    P.iframe = Math.max(P.iframe, 0.4); P.combo = 0; P.queued = false; P.hitSet = new Set(); P.swooshed = false;
    G.fx.push({ kind: 'ghost', x: P.x, y: P.y, face: P.face, rot: 0, t: 0.4, max: 0.4, map: 'hRanger', pal: 'hRangerShadow', sc: 2 });
    smoke(P.x, P.y, 16); sfx('dodge');
  }

  function updateShadow(dt) {
    const P = G.player, T0 = 0.08, W0 = 0.02, SW = 0.12, RC = 0.18;
    P.t += dt;
    if (P.t < T0) return;
    if (!P.shArrived) {
      P.shArrived = true;
      const e = P.shTarget && !P.shTarget.dead ? P.shTarget : null;
      let tx, ty;
      if (e) { const a = angTo(P.shFrom, e); tx = e.x + Math.cos(a) * (e.r + 16); ty = e.y + Math.sin(a) * (e.r + 16) * 0.8; }
      else { tx = P.x + Math.cos(P.ang) * 110; ty = P.y + Math.sin(P.ang) * 110; }
      P.x = clamp(tx, A.x0 + P.r, A.x1 - P.r); P.y = clamp(ty, A.y0 + P.r, A.y1 - P.r);
      G.fx.push({ kind: 'streak', x0: P.shFrom.x, y0: P.shFrom.y - 10, x1: P.x, y1: P.y - 10, t: 0.22, max: 0.22, c: '160,90,220' });
      smoke(P.x, P.y, 14);
      P.atkAng = e ? angTo(P, e) : P.ang; P.face = Math.cos(P.atkAng) > 0 ? 1 : -1; P.sign = P.face;
      P.swingRel = -160 * DEG; P.prevRel = P.swingRel;
      if (e) P.critNext = true; // 등 뒤 기습은 치명타
    }
    const tt = P.t - T0;
    const rel = tt < W0 ? -160 * DEG : (-160 + 320 * easeOut((tt - W0) / SW)) * DEG;
    P.prevRel = P.swingRel; P.swingRel = Math.min(rel, 160 * DEG);
    P.blade = P.atkAng + P.sign * P.swingRel; P.blade2 = P.atkAng - P.sign * P.swingRel;
    if (tt >= W0 && tt - dt < W0 + SW + 0.02) {
      if (!P.swooshed) {
        P.swooshed = true; sfx('whoosh'); addShake(3, P.atkAng);
        G.fx.push({ kind: 'xslash', x: P.x + Math.cos(P.atkAng) * 22, y: P.y - 9 + Math.sin(P.atkAng) * 16, ang: P.atkAng, t: 0.28, max: 0.28 });
      }
      sweepHits(P.atkAng, P.sign, P.prevRel, P.swingRel, 48, P.hitSet, { coef: 2.0, grogi: 14, kb: 150, heavy: true, stagger: 0.6, gauge: 6 });
      P.trail.push({ a: P.blade, t: 0.14 }); P.trail2.push({ a: P.blade2, t: 0.14 });
    }
    if (P.t >= T0 + W0 + SW + RC) { P.state = 'idle'; if (wSkill() === 'fangs2') { P.stealthT = 2; smoke(P.x, P.y, 10); } } // v2.05 쌍둥이 송곳니
  }

  // 레인저 각성기: 칼날 폭풍
  function startStorm() {
    const P = G.player;
    P.gauge = 0; P.state = 'storm'; P.t = 0; P.stormTick = 0; P.spin = P.ang; P.combo = 0; P.queued = false;
    flashT = 0.12; flashColor = '#9ff0c8'; sfx('awaken'); addShake(4);
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 10, t: 0.4, max: 0.4, c: '#9ff0c8', grow: 220 });
  }

  function updateStorm(dt, mx, my) {
    const P = G.player, s = G.stats, DUR = 3.0;
    P.t += dt;
    P.x += mx * s.spd * 1.2 * dt; P.y += my * s.spd * 1.2 * dt;
    if (mx || my) P.walk += dt * 12;
    P.spin += dt * 26 * (P.face > 0 ? 1 : -1);
    P.blade = P.spin; P.blade2 = P.spin + Math.PI;
    P.trail.push({ a: P.blade, t: 0.12 }); P.trail2.push({ a: P.blade2, t: 0.12 });
    if (Math.random() < 0.9) { const a = rand(0, TAU), r = rand(20, 46); G.parts.push({ x: P.x + Math.cos(a) * r, y: P.y - 8 + Math.sin(a) * r * 0.6, vx: -Math.sin(a) * 120, vy: Math.cos(a) * 70, t: 0.3, c: pick(['#9ff0c8', '#e8fff4', '#3aa070']), g: 0, glow: Math.random() < 0.3 }); }
    P.stormTick -= dt;
    if (P.stormTick <= 0) {
      P.stormTick = 0.1; sfx('swing');
      for (const e of G.enemies) if (!e.dead && dist(e, P) < 58 + e.r) damageEnemy(e, 0.42, { grogi: 3, kb: 40, ang: angTo(P, e), stagger: 0.15, gauge: 0, noStop: true });
    }
    if (P.t >= DUR) {
      P.state = 'idle';
      G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 12, t: 0.45, max: 0.45, c: '#9ff0c8', grow: 260 });
      G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 8, t: 0.3, max: 0.3, c: '#ffffff', grow: 180 });
      for (let i = 0; i < 6; i++) G.fx.push({ kind: 'arcwave', x: P.x, y: P.y - 6, ang: i / 6 * TAU, arc: 50 * DEG, r0: 12, r1: 80, t: 0.3, max: 0.3, c: '120,255,180' });
      for (const e of G.enemies) if (!e.dead && dist(e, P) < 82 + e.r) damageEnemy(e, 1.6, { grogi: 20, kb: 240, ang: angTo(P, e), heavy: true, stagger: 0.7, gauge: 0 });
      crack(P.x, P.y); addShake(7); flashT = 0.1; flashColor = '#9ff0c8'; sfx('heavy');
    }
  }
