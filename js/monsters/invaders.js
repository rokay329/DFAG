'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/invaders.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ 난입자 1장: 떠돌이 석궁사수 「붉은 꼬리」 (랫서팬더)
  // 플레이어와 같은 비율·같은 무기 규칙(cellWeapon). 거리를 벌리며 쏘고, 붙으면 플레이어처럼 점멸로 빠진다
  const PD = { keep: [140, 220], fanN: [4, 6], fanSp: 225, fanGap: 0.19, fanWind: 0.46, bounceN: [3, 4], bounceSp: 230, bounceWind: 0.44, snipeAim: 0.9, snipeLock: 0.34, snipeSp: 480, snipeTurn: 2.6,
    burstN: 3, burstGap: 0.15, burstSp: 280, volleyN: 6, cd: [0.6, 0.95], after: 0.3, dodgeD: 80, dodgeCharge: 1.5, pandaCharge: 2.2, pandaRead: 0.5 };
 // v1.58 더 빠릿하게 · v2.40 1장 난입자 난이도 완화 (dodgeCharge는 다른 난입자도 씀)
  function pandaAim(e, a, rate, dt) { e.aim = e.aim == null ? a : e.aim + clamp(angDiff(a, e.aim), -rate * dt, rate * dt); e.face = Math.cos(e.aim) >= 0 ? 1 : -1; }

  function laserEnd(x, y, ang) { let L = 0; for (; L < 620; L += 6) { const px = x + Math.cos(ang) * L, py = y + Math.sin(ang) * L; if (px < A.x0 || px > A.x1 || py < A.y0 || py > A.y1 || obsHitL(G.obs, px, py, 1, true)) break; } return L; }

  function pandaShot(e, ang, sp, dmgK, o = {}) {
    G.eproj.push(Object.assign({ x: e.x + Math.cos(ang) * 12, y: e.y + Math.sin(ang) * 10, ang, sp, r: 3, dmg: e.atk * dmgK, t: 3, hist: [], kind: 'arrow' }, o));
  }

  // 점멸: 플레이어와 같은 규칙 — 2회 충전(1.5초마다 1회), 0.11초 동안 몸을 감추고 80px 이동, 그동안 무적, 출발점 잔상·도착점 빛
  function pandaDodge(e, ang) {
    if ((e.stam || 0) < 1) return false;
    const tx = e.x + Math.cos(ang) * PD.dodgeD, ty = e.y + Math.sin(ang) * PD.dodgeD;
    if (tx < A.x0 + 14 || tx > A.x1 - 14 || ty < A.y0 + 14 || ty > A.y1 - 14 || obsHitL(G.obs, tx, ty, e.r + 2)) { // 막히면 반대쪽 옆으로
      const alt = ang + Math.PI * (Math.random() < 0.5 ? 0.5 : -0.5), ax = e.x + Math.cos(alt) * PD.dodgeD, ay = e.y + Math.sin(alt) * PD.dodgeD;
      if (ax < A.x0 + 14 || ax > A.x1 - 14 || ay < A.y0 + 14 || ay > A.y1 - 14 || obsHitL(G.obs, ax, ay, e.r + 2)) return false; ang = alt; }
    e.stam--; e.prevPs = e.ps === 'dodge' ? e.prevPs : e.ps; e.ps = 'dodge'; e.t = 0; e.dvx = Math.cos(ang); e.dvy = Math.sin(ang); e.from = { x: e.x, y: e.y }; e.blinkEnd = false;
    const mp = INV_MAP[e.type] || 'invPanda'; G.fx.push({ kind: 'ghost', x: e.x, y: e.y, face: e.face, rot: 0, t: 0.35, max: 0.35, map: mp, pal: mp, sc: 2 });
    sfx('dodge'); return true;
  }


  // v1.67 난입자가 원거리 공격을 읽고 점멸: 날아오는 탄(검기·마력탄·화염구) / 거너가 자기를 겨눔(총알은 즉발이라 조준을 읽음) / 마력응축탄 조준 / 운석 낙하 지점
  function invRangedThreat(e, dt) {
    const P = G.player, side = ang => ang + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
    for (const pr of (G.proj || []).concat(G.mproj || [])) {
      if (pr.ang == null) continue; const dx = e.x - pr.x, dy = e.y - pr.y, dd = Math.hypot(dx, dy);
      const along = dx * Math.cos(pr.ang) + dy * Math.sin(pr.ang), off = Math.abs(-dx * Math.sin(pr.ang) + dy * Math.cos(pr.ang));
      if (along > 0 && off < (pr.r || 6) + e.r + 10 && along / (pr.sp || 300) < 0.32 && dd < 160) {
        pr.seen = pr.seen || new Set(); if (pr.seen.has(e)) continue; pr.seen.add(e);
        if (Math.random() < (e.type === 'panda' ? PD.pandaRead : 0.75)) { const cr = Math.cos(pr.ang) * dy - Math.sin(pr.ang) * dx; return pr.ang + Math.PI / 2 * (cr >= 0 ? 1 : -1); } // 탄이 오는 줄에서 먼 쪽 옆으로
      }
    }
    if (G.cls === 'gunner' && !P.dead) { // 거너가 겨누고 있으면 (즉발이라 쏘기 전에 읽음)
      const d = Math.hypot(e.x - P.x, e.y - P.y), on = Math.abs(angDiff(angTo(P, e), P.ang)) < Math.max(0.08, 14 / Math.max(d, 1));
      if (P.state === 'aim') { if (on && P.t > 1.55 && !e.snipeDodged) { e.snipeDodged = true; return side(P.ang); } } else e.snipeDodged = false; // 마력응축탄: 쏘기 직전
      e.aimedT = on && P.reload <= 0 && P.state !== 'aim' && d < 420 ? (e.aimedT || 0) + dt : 0;
      if (e.aimedT > 0.28 && Math.random() < dt * 4) { e.aimedT = 0; return side(P.ang); }
    }
    if (typeof HABIULT !== 'undefined') { const a = HABIULT.threat(e); if (a != null) return a; } // 등 맡기기: 하비 산탄도 읽고 점멸
    if (G.meteor && !G.meteor.fell && Math.hypot(e.x - G.meteor.x, e.y - G.meteor.y) < G.meteor.r + 10 && G.meteor.t > G.meteor.dur * 0.5) return Math.atan2(e.y - G.meteor.y, e.x - G.meteor.x) + rand(-0.4, 0.4); // 운석 밖으로
    return null;
  }

  function pandaThreat(e, d, a) { // 플레이어처럼 위험을 보고 피함
    const P = G.player, away = a + Math.PI, side = a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
    if (d < 85) return away + rand(-0.6, 0.6);
    if (d < 115 && ['attack', 'charge', 'skill', 'shadow', 'butt', 'storm'].includes(P.state) && P.t < 0.2 && Math.random() < (e.type === 'panda' ? 0.55 : 0.8)) return Math.random() < 0.5 ? side : away;
    { const ra = invRangedThreat(e, 1 / 60); if (ra != null) return ra; }
    return null;
  }

  function invDodgeTick(e, dt) { // 난입자 점멸 진행 (플레이어 점멸과 같은 타이밍)
    if (e.ps !== 'dodge') return false;
    {
      e.t += dt * 2; // updateEnemy가 t를 줄이므로 되돌려 올림
      const k = e.t; 
      if (k < BLINK) { e.x += e.dvx * (PD.dodgeD / BLINK) * dt; e.y += e.dvy * (PD.dodgeD / BLINK) * dt; e.fadeA = 0;
        if (Math.random() < 0.7) G.parts.push({ x: e.x + rand(-4, 4), y: e.y - rand(2, 20), vx: -e.dvx * 40, vy: -e.dvy * 40, t: 0.3, c: pick(e.type === 'reaper' ? ['#c070ff', '#e8d0ff'] : e.type === 'shrewB' ? ['#ffd34d', '#fff0b0'] : e.type === 'shrewA' ? ['#d8dce4', '#ffffff'] : e.type === 'weasel' ? ['#ffb040', '#fff0c0'] : ['#ff9a6a', '#ffd0b0']), g: 0, glow: true }); }
      else if (!e.blinkEnd) { e.blinkEnd = true; solveObs(e, e.r); e.x = clamp(e.x, A.x0 + e.r, A.x1 - e.r); e.y = clamp(e.y, A.y0 + e.r, A.y1 - e.r);
        blinkBurst(e.x, e.y - 10); G.fx.push({ kind: 'streak', px: e.type === 'reaper' ? '#c48cff' : '#ffe6a0', x0: e.from.x, y0: e.from.y - 10, x1: e.x, y1: e.y - 10, t: 0.18, max: 0.18 }); }
      e.fadeA = k < BLINK ? 0 : clamp((k - BLINK) / 0.09, 0.5, 1);
      if (k >= BLINK + 0.09) { e.fadeA = 1; e.ps = e.prevPs === 'snipe' ? 'snipe' : 'move'; if (e.ps === 'move') e.cd = Math.min(e.cd, 0.15); }
      return true;
    }
  }

  function updatePanda(e, dt, d, a, moveTo) {
    const P = G.player, ph2 = e.hp < e.maxHp * 0.55;
    e.recoil = Math.max(0, (e.recoil || 0) - dt * 30);
    if (e.stam == null) e.stam = 2;
    if (e.stam < 2) { e.stamT = (e.stamT || 0) + dt; if (e.stamT >= PD.pandaCharge) { e.stamT = 0; e.stam++; } }
    if (!e.ps) { e.ps = 'intro'; e.t = 1.0; e.fadeA = 0; e.seq = 0; e.cd = 0.35; }
    if (e.ps === 'intro') { e.fadeA = clamp(1 - e.t / 1.0, 0, 1); pandaAim(e, a, 6, dt); if (e.t <= 0) { e.ps = 'move'; e.fadeA = 1; } return; }
    if (invDodgeTick(e, dt)) return;
    // 위험하면 점멸 (공격 준비 중에도 끊고 피함 — 저격 조준만은 이어감)
    { const da = e.ps !== 'snipe' || d < 70 ? pandaThreat(e, d, a) : invRangedThreat(e, dt); if (da != null && pandaDodge(e, da)) { e.t = 0; return; } } // 저격 조준 중에도 날아오는 탄은 피함
    if (e.ps === 'move') {
      pandaAim(e, a, 9, dt);
      if (d < PD.keep[0]) moveTo(a + Math.PI + (e.strafe || 1) * 0.5, e.spd);
      else if (d > PD.keep[1]) moveTo(a + (e.strafe || 1) * 0.35, e.spd);
      else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.75);
      e.moving = true; e.face = Math.cos(e.aim) >= 0 ? 1 : -1;
      if (Math.random() < dt * 0.8) e.strafe = -(e.strafe || 1);
      if (e.stam >= 2 && Math.random() < dt * 0.5) pandaDodge(e, a + Math.PI / 2 * (e.strafe || 1)); // 충전이 차 있으면 가끔 옆으로 점멸해 각을 바꿈
      if (e.cd <= 0) {
        const seq = ph2 ? ['fan', 'burst', 'snipe', 'volley', 'bounce', 'burst', 'fan', 'volley'] : ['fan', 'burst', 'snipe', 'bounce', 'burst'];
        const pat = e.forcePat || seq[e.seq++ % seq.length]; e.moving = false;
        if (pat === 'fan') { // 부채꼴: 가는 경고선 → 일제 발사 (2단계는 두 겹)
          e.ps = 'fan'; e.t = PD.fanWind; e.lockAng = a; const n = PD.fanN[ph2 ? 1 : 0];
          for (let i = 0; i < n; i++) G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a + (i - (n - 1) / 2) * PD.fanGap, len: 150, w: 8, t: 0, dur: PD.fanWind, owner: e, thin: true });
        } else if (pat === 'bounce') { // 반사: 벽 쪽으로 쏘아 한 번 튕겨 들어오게
          e.ps = 'bounce'; e.t = PD.bounceWind; e.lockAng = a; e.n = PD.bounceN[ph2 ? 1 : 0];
          for (let i = 0; i < e.n; i++) G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a + (i - (e.n - 1) / 2) * 0.5, len: 90, w: 8, t: 0, dur: PD.bounceWind, owner: e, thin: true });
        } else if (pat === 'burst') { e.ps = 'burst'; e.t = 0.28; e.n = PD.burstN + (ph2 ? 2 : 0); e.bt = 0; G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 160, w: 8, t: 0, dur: 0.28, owner: e, thin: true }); }
        else if (pat === 'snipe') { e.ps = 'snipe'; e.t = PD.snipeAim + PD.snipeLock; e.locked = false; sfx('warn'); }
        else if (pat === 'volley') { e.ps = 'volley'; e.t = 0.35; }
      }
      return;
    }
    if (e.ps === 'fan') {
      if (e.t <= 0) { const n = PD.fanN[ph2 ? 1 : 0];
        for (let i = 0; i < n; i++) pandaShot(e, e.lockAng + (i - (n - 1) / 2) * PD.fanGap, PD.fanSp, 0.5);
        if (ph2) for (let i = 0; i < n - 1; i++) pandaShot(e, e.lockAng + (i - (n - 2) / 2) * PD.fanGap, PD.fanSp * 0.75, 0.5); // 두 번째 겹은 느리게, 틈을 엇갈려
        e.recoil = 4; sfx('swing'); e.ps = 'after'; e.t = PD.after; e.cd = rand(...PD.cd); }
      return;
    }
    if (e.ps === 'burst') { // 연사: 조준해서 빠르게 여러 발 (매 발 다시 조준)
      pandaAim(e, a, 5, dt);
      if (e.t <= 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = PD.burstGap; pandaShot(e, e.aim, PD.burstSp, 0.45); e.recoil = 3; sfx('swing'); if (--e.n <= 0) { e.ps = 'after'; e.t = PD.after; e.cd = rand(...PD.cd); } } }
      return;
    }
    if (e.ps === 'bounce') {
      if (e.t <= 0) { for (let i = 0; i < e.n; i++) pandaShot(e, e.lockAng + (i - (e.n - 1) / 2) * 0.5, PD.bounceSp, 0.5, { bounce: 1, t: 4 });
        e.recoil = 4; sfx('swing'); e.ps = 'after'; e.t = PD.after; e.cd = rand(...PD.cd); }
      return;
    }
    if (e.ps === 'snipe') { // 조준선이 따라오다(진홍) 굳고(금빛) → 경고가 끝나는 순간 발사
      if (!e.locked) { pandaAim(e, a, PD.snipeTurn, dt); if (e.t <= PD.snipeLock) { e.locked = true; sfx('blip'); } }
      if (e.t <= 0) { pandaShot(e, e.aim, PD.snipeSp, 1.05, { r: 4, t: 1.6 }); e.recoil = 7; sfx('blast'); burst(e.x + Math.cos(e.aim) * 22, e.y - 10 + Math.sin(e.aim) * 16, '#ffd34d', 8);
        e.ps = 'after'; e.t = PD.after; e.cd = rand(...PD.cd); }
      return;
    }
    if (e.ps === 'volley') { // 하늘로 쏘아 올린 화살비: 바닥 원이 끝나는 순간 꽂힘
      e.aim += angDiff(-Math.PI / 2 + e.face * 0.25, e.aim) * Math.min(1, dt * 14);
      if (e.t <= 0) {
        e.recoil = 4; sfx('swing');
        for (let i = 0; i < PD.volleyN; i++) { const r = i === 0 ? 0 : rand(30, 100), q = rand(0, TAU), lead = i === 0 ? 0 : 0.4, x = clamp(P.x + (P.vx || 0) * lead + Math.cos(q) * r, A.x0 + 14, A.x1 - 14), y = clamp(P.y + (P.vy || 0) * lead + Math.sin(q) * r * 0.8, A.y0 + 14, A.y1 - 14);
          G.tele.push({ shape: 'circle', x, y, r: 18, t: 0, dur: 0.65 + i * 0.09, owner: e,
            onFire: tt => { hitShape(tt, e.atk * 0.7); dust(tt.x, tt.y, 6); G.fx.push({ kind: 'ring', px: true, x: tt.x, y: tt.y, r: 4, t: 0.25, max: 0.25, c: '#ffd34d', grow: 70 });
              for (let k = 0; k < 4; k++) G.parts.push({ x: tt.x + rand(-2, 2), y: tt.y - 40 - k * 6, vx: 0, vy: 260, t: 0.15, c: '#e8dcc0', g: 0 }); } }); }
        e.ps = 'after'; e.t = PD.after; e.cd = rand(...PD.cd);
      }
      return;
    }
    if (e.ps === 'after') { pandaAim(e, a, 6, dt); if (e.t <= 0) e.ps = 'move'; return; }
  }

  // v2.43 난입자 공격 모션: 예비동작 동안 움츠리며 뒤로 기울고, 쏘거나 휘두르는 순간 앞으로 튕겼다가 탄성 있게 돌아온다
  const INV_WIND = { panda: e => ['fan', 'bounce', 'volley', 'burst', 'snipe'].includes(e.ps) && e.t > 0, reaper: e => ['reap', 'crescent', 'spin', 'chain'].includes(e.ps),
    shrewA: e => e.ps === 'throw' || e.ps === 'spinWind', shrewB: e => e.ps === 'throw' || e.ps === 'spinWind', weasel: e => ['fan', 'twin', 'spiral'].includes(e.ps) && e.t > 0 };

  const INV_DRAW = { panda: (...a) => drawPanda(...a), reaper: (...a) => drawReaper(...a), shrewA: (...a) => drawShrew(...a), shrewB: (...a) => drawShrew(...a), weasel: (...a) => drawWeasel(...a) };

  function invPose(e) {
    const wind = !e.dead && INV_WIND[e.type](e), f = e.face || 1, o = { dx: 0, sx: 1, sy: 1, rot: 0 };
    if (wind && !e._wOn) { e._wOn = true; e._w0 = time; }
    if (!wind && e._wOn) { e._wOn = false; e._kick = time; }
    if (wind) { const k = easeOut((time - e._w0) / 0.3); o.dx = -f * 2 * k; o.sx = 1 + 0.08 * k; o.sy = 1 - 0.1 * k; o.rot = -0.16 * f * k; }
    else if (e._kick != null && time - e._kick < 0.5) { const u = time - e._kick, d = Math.exp(-u * 9) * Math.cos(u * 22); o.dx = f * 3 * d; o.sx = 1 + 0.1 * d; o.sy = 1 - 0.08 * d; o.rot = 0.22 * f * d; }
    const rc = Math.min(6, e.recoil || 0); if (rc > 0) { o.dx -= f * rc * 0.5; o.rot -= 0.04 * f * rc; o.sx -= 0.012 * rc; o.sy += 0.012 * rc; }
    return o;
  }

  function invDraw(e, ya, al, white) { const ox = e.x, p = invPose(e); e.x += p.dx; e.INVP = p; try { INV_DRAW[e.type](e, ya, al, white); } finally { e.x = ox; e.INVP = null; } }

  // v2.93 난입자도 플레이어와 같은 걸음: 2·4장면은 몸이 1칸 내려가며 발을 들고(W1·W3), 3장면은 꼬리 · 옷자락이 한 칸 들썩(W2),
  //        멈춰 있으면 플레이어처럼 0.6초마다 숨 고르기(몸통 한 줄이 접혀 1칸 내려앉음)
  const invWalk = e => e.moving && (e.ps === 'move' || !e.ps) ? Math.floor(time / 0.08) % 4 : (!e.ps || e.ps === 'move' || e.ps === 'idle') && Math.floor(time / 0.6 + (e.x || 0) * 0.01) % 2 ? -2 : -1;

  for (const k of ['invPanda', 'invReaper', 'invShrew', 'invShrewB', 'invWeasel']) { // W2: 발이 시작하는 칸 왼쪽(꼬리 · 옷자락)을 한 줄 들어 올림
    if (!MAPS[k] || MAPS[k + 'W2']) continue;
    const R = MAPS[k], H = R.length, feet = R[H - 2], f0 = Math.max(0, feet.search(/[^.k]/) - 1), g = R.map(r => r.split(''));
    for (let x = 0; x < f0; x++) { for (let y = 0; y < H - 1; y++) g[y][x] = (R[y + 1] || '')[x] || '.'; g[H - 1][x] = '.'; }
    MAPS[k + 'W2'] = g.map(r => r.join('')); PLAYER_MAPS.add(k + 'W2');
  }

  const invOpt = (e, o) => { const p = e.INVP; return p ? Object.assign(o, { rot: p.rot, sx: p.sx, sy: p.sy }) : o; };

  function drawPanda(e, ya, al, white) {
    const I = invInit(), flip = e.face < 0;
    const wf = invWalk(e), bob = wf % 2 ? 2 : 0;
    drawShadow(e.x, e.y + 1, 8);
    // 저격 조준선 (2px 칸 디더): 따라오는 동안 진홍, 굳으면 금빛 점멸
    if (e.ps === 'snipe' && al > 0.5) {
      const sx = e.x + Math.cos(e.aim) * 20, sy = e.y - 10 + Math.sin(e.aim) * 14, L = laserEnd(e.x, e.y, e.aim);
      const on = !e.locked || Math.floor(time * 20) % 2 === 0;
      for (let t = 0; t < L; t += 2) { const x = (sx + Math.cos(e.aim) * t) & ~1, y = (sy + Math.sin(e.aim) * t) & ~1;
        ctx.fillStyle = e.locked ? (on ? '#ffd34d' : '#a3222a') : ((t >> 1) % 2 ? '#a3222a' : '#5c1016'); if (e.locked || (t >> 1) % 3) ctx.fillRect(x, y, 2, 2); }
    }
    const rc = e.recoil || 0, hx = e.x + e.face * 6 - Math.cos(e.aim || 0) * rc, hy = e.y - 9 + ya + bob; // v2.43 새 도트: 옆구리의 손
    if (e.ps === 'dodge' && e.t < BLINK) return; // 점멸 중에는 보이지 않는다 (플레이어와 같음)
    const sq = e.ps === 'fan' || e.ps === 'bounce' || e.ps === 'volley' ? 0.94 : 1;
    if (e.ps === 'intro') { // 난입: 붉은 실루엣이 칸 단위로 차오름
      drawSprite('invPanda', 'invPanda', 2, e.x, e.y + 2 + ya, flip, { white: true, alpha: (1 - al) * 0.9 });
    }
    drawSprite(walkMap('invPanda', wf), 'invPanda', 2, e.x, e.y + 2 + ya, flip, invOpt(e, { white, alpha: al, sy: sq }));
    if (!white) drawBlade(I.xbow, hx, hy + 4, e.aim || 0, al);
    if ((e.ps === 'fan' || e.ps === 'bounce' || (e.ps === 'burst' && e.t > 0)) && al > 0.5) holdGlow(e.x + Math.cos(e.aim) * 28, e.y - 8 + Math.sin(e.aim) * 18, 1 - e.t / 0.42, '255,200,60');
  }



  // ================================================================ v1.59 난입자 2장: 수확자 「흑각」 (검은 염소, 낫)
  // 붙어서 베는 근접형. 플레이어처럼 점멸로 피하고, 그림자 점멸(사라짐 → 바닥 경고 → 나타나 베기)로 파고든다. 떠난 자리의 잔상은 초승달 탄을 터뜨린다
  const RP = { cresN: [3, 5], cresSp: 240, cresGap: 0.32, cresWind: 0.4, reapR: 64, reapArc: 200 * DEG, reapWind: 0.36, shadowOut: 0.28, shadowMark: 0.62, spinWind: 0.45, spinN: 14, spinSp: 175, echoT: 0.55, echoN: 8, echoSp: 160, cd: [0.35, 0.65], after: 0.22 };

  function reaperSwing(e, from, to, dur) { e.sw = { from, to, t: 0, dur }; }

  function reaperRing(x, y, n, sp, off, gap, dmg) { for (let i = 0; i < n; i++) { if (gap != null && (i === gap || i === (gap + 1) % n)) continue; const ang = off + i / n * TAU; G.eproj.push({ x: x + Math.cos(ang) * 8, y: y + Math.sin(ang) * 6, ang, sp, r: 5, dmg, t: 3, hist: [], kind: 'crescent' }); } }

  function reaperShadow(e, P, fast) { // 그림자 점멸: 사라짐 → 바닥 원 경고 → 경고가 끝나기 직전 나타나 원 안을 벤다
    e.ps = 'shOut'; e.t = fast ? RP.shadowOut * 0.7 : RP.shadowOut; e.echoes.push({ x: e.x, y: e.y, face: e.face, t: RP.echoT + (fast ? 0.2 : 0.35) });
    const side = rand(0, TAU), x = clamp(P.x + Math.cos(side) * 34, A.x0 + 16, A.x1 - 16), y = clamp(P.y + Math.sin(side) * 24, A.y0 + 16, A.y1 - 16);
    e.mark = { x, y }; sfx('dodge');
    G.tele.push({ shape: 'circle', x: P.x, y: P.y, r: 46, t: 0, dur: e.t + (fast ? RP.shadowMark * 0.75 : RP.shadowMark), owner: e, heavy: true,
      onFire: tt => { hitShape(tt, e.atk * 0.95); G.fx.push({ kind: 'ring', px: true, x: tt.x, y: tt.y, r: 6, t: 0.3, max: 0.3, c: '#c070ff', grow: 200 }); dust(tt.x, tt.y, 10); sfx('blast');
        reaperSwing(e, angTo(e, tt) - 1.9 * e.face, angTo(e, tt) + 1.9 * e.face, 0.12); e.ps = 'after'; e.t = RP.after + 0.1; } });
    e.markTele = G.tele[G.tele.length - 1];
  }

  function updateReaper(e, dt, d, a, moveTo) {
    const P = G.player, ph2 = e.hp < e.maxHp * 0.55;
    if (e.stam == null) { e.stam = 2; e.echoes = []; e.trail = []; e.aim = a; }
    if (e.stam < 2) { e.stamT = (e.stamT || 0) + dt; if (e.stamT >= PD.dodgeCharge) { e.stamT = 0; e.stam++; } }
    // 잔상: 시간이 다 되면 초승달 탄 고리로 터짐
    for (const q of e.echoes) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; reaperRing(q.x, q.y, RP.echoN, RP.echoSp, rand(0, TAU), null, e.atk * 0.55); burst(q.x, q.y - 12, '#c070ff', 10); sfx('blip'); } }
    e.echoes = e.echoes.filter(q => q.t > -0.3);
    // 낫 휘두르기 (칸 단위 회전 + 궤적)
    if (e.sw) { e.sw.t += dt; const k = Math.min(1, e.sw.t / e.sw.dur); e.aim = e.sw.from + angDiff(e.sw.to, e.sw.from) * k; e.trail.push({ a: e.aim, t: 0.11 }); if (k >= 1) e.sw = null; }
    for (const q of e.trail) q.t -= dt; e.trail = e.trail.filter(q => q.t > 0);
    if (!e.ps) { e.ps = 'intro'; e.t = 1.0; e.fadeA = 0; e.seq = 0; e.cd = 0.3; }
    if (e.ps === 'intro') { e.fadeA = clamp(1 - e.t / 1.0, 0, 1); if (e.t <= 0) { e.ps = 'move'; e.fadeA = 1; } return; }
    if (invDodgeTick(e, dt)) return;
    if (['reap', 'spin', 'shHide', 'shIn'].includes(e.ps) && !G.tele.some(t => t.owner === e)) { e.stuckT = (e.stuckT || 0) + dt; if (e.stuckT > 0.3) { e.stuckT = 0; e.fadeA = 1; e.ps = 'after'; e.t = RP.after; e.chainLeft = 0; } } else e.stuckT = 0;
    if (e.ps === 'shOut') { e.fadeA = clamp(e.t / RP.shadowOut, 0, 1); if (e.t <= 0) { e.ps = 'shHide'; e.fadeA = 0; } return; }
    if (e.ps === 'shHide') { const tt = e.markTele; if (!tt || tt.t >= tt.dur - 0.2) { e.x = e.mark.x; e.y = e.mark.y; e.face = P.x > e.x ? 1 : -1; e.ps = 'shIn'; blinkBurst(e.x, e.y - 10); } return; }
    if (e.ps === 'shIn') { const tt = e.markTele; e.fadeA = tt ? clamp(1 - (tt.dur - tt.t) / 0.2, 0.3, 1) : 1; e.aim = a - 1.9 * e.face; return; } // 경고 onFire가 'after'로 넘김
    // 위험하면 점멸 (근접형이라 뒤가 아니라 옆·등 뒤로 돌아 들어감)
    if (e.ps === 'move' || e.ps === 'after') {
      const busy = ['attack', 'charge', 'skill', 'shadow', 'butt', 'storm'].includes(P.state) && P.t < 0.2 && d < 105;
      let da = null; if (busy && Math.random() < 0.7) da = a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
      { const ra = invRangedThreat(e, dt); if (ra != null) da = ra; }
      if (da != null && pandaDodge(e, da)) { e.t = 0; return; }
    }
    if (e.ps === 'move') {
      e.aim += angDiff(e.face > 0 ? -96 * DEG : -84 * DEG, e.aim) * Math.min(1, dt * 8);
      const want = e.seqNext === 'reap' ? 52 : 120;
      if (d > want + 20) moveTo(a + (e.strafe || 1) * 0.25, e.spd * (d > 220 ? 1.25 : 1));
      else if (d < want - 30) moveTo(a + Math.PI + (e.strafe || 1) * 0.4, e.spd * 0.8);
      else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.7);
      e.moving = true; e.face = Math.cos(a) >= 0 ? 1 : -1;
      if (Math.random() < dt * 0.8) e.strafe = -(e.strafe || 1);
      const seq = ph2 ? ['crescent', 'reap', 'chain', 'spin', 'reap', 'shadow'] : ['crescent', 'reap', 'shadow', 'spin', 'reap'];
      e.seqNext = seq[e.seq % seq.length];
      if (e.cd <= 0 && (e.seqNext !== 'reap' || d < 90 || (e.reapWait = (e.reapWait || 0) + dt) > 1.4)) {
        const pat = e.forcePat || e.seqNext; e.seq++; e.reapWait = 0; e.moving = false;
        if (pat === 'reap' && d >= 90) { e.ps = 'lunge'; e.t = 0.35; return; }
        startReaperPat(e, pat, a, ph2, P);
      }
      return;
    }
    if (e.ps === 'lunge') { moveTo(a, e.spd * 2.6); e.face = Math.cos(a) >= 0 ? 1 : -1; if (e.t <= 0 || d < 60) startReaperPat(e, 'reap', a, ph2, P); return; }
    if (e.ps === 'crescent') { e.aim += angDiff(e.lockAng + Math.PI + 0.5 * e.face, e.aim) * Math.min(1, dt * 10);
      if (e.t <= 0) { const n = RP.cresN[ph2 ? 1 : 0]; for (let i = 0; i < n; i++) G.eproj.push({ x: e.x + Math.cos(e.lockAng) * 10, y: e.y + Math.sin(e.lockAng) * 8, ang: e.lockAng + (i - (n - 1) / 2) * RP.cresGap, sp: RP.cresSp, r: 5, dmg: e.atk * 0.6, t: 3, hist: [], kind: 'crescent' });
        reaperSwing(e, e.lockAng - 1.7 * e.face, e.lockAng + 1.2 * e.face, 0.12); sfx('swing'); e.ps = 'after'; e.t = RP.after; e.cd = rand(...RP.cd); }
      return; }
    if (e.ps === 'reap') { if (e.t > 0) { e.aim += angDiff(e.lockAng - 2.0 * e.face, e.aim) * Math.min(1, dt * 12); return; }
      return; } // 경고 onFire가 진행
    if (e.ps === 'spin') { e.aim += dt * 9 * e.face; return; }
    if (e.ps === 'chain') { if (e.t <= 0) { if (--e.n > 0) { reaperShadow(e, P, true); e.chainLeft = e.n; } else { e.ps = 'after'; e.t = RP.after; e.cd = rand(...RP.cd); } } return; }
    if (e.ps === 'after' && !e.sw) e.aim += angDiff(e.face > 0 ? -96 * DEG : -84 * DEG, e.aim) * Math.min(1, dt * 6);
    if (e.ps === 'after') { if (e.chainLeft > 0 && e.t <= 0) { e.chainLeft--; reaperShadow(e, P, true); return; } if (e.t <= 0) { e.ps = 'move'; if (e.cd < 0.2) e.cd = rand(...RP.cd); } return; }
  }

  function startReaperPat(e, pat, a, ph2, P) {
    e.lockAng = a; e.face = Math.cos(a) >= 0 ? 1 : -1;
    if (pat === 'crescent') { e.ps = 'crescent'; e.t = RP.cresWind; const n = RP.cresN[ph2 ? 1 : 0];
      for (let i = 0; i < n; i++) G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a + (i - (n - 1) / 2) * RP.cresGap, len: 140, w: 10, t: 0, dur: RP.cresWind, owner: e, thin: true }); }
    else if (pat === 'reap') { // 큰 반원 베기 (2단계는 되돌아 한 번 더)
      e.ps = 'reap'; e.t = RP.reapWind;
      const fire = (k2) => tt => { hitShape(tt, e.atk * 1.05); const s = k2 ? -1 : 1; reaperSwing(e, tt.ang - 1.75 * e.face * s, tt.ang + 1.75 * e.face * s, 0.13); sfx('swing'); dust(e.x + Math.cos(tt.ang) * 30, e.y + Math.sin(tt.ang) * 20, 6);
        if (ph2 && !k2) { G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: angTo(e, G.player), arc: RP.reapArc, r: RP.reapR, t: 0, dur: 0.3, owner: e, heavy: true, onFire: fire(true) }); }
        else { e.ps = 'after'; e.t = RP.after + 0.15; e.cd = rand(...RP.cd); } };
      G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: a, arc: RP.reapArc, r: RP.reapR, t: 0, dur: RP.reapWind, owner: e, heavy: true, onFire: fire(false) }); }
    else if (pat === 'shadow') reaperShadow(e, P, false);
    else if (pat === 'chain') { e.chainLeft = 2; reaperShadow(e, P, true); }
    else if (pat === 'spin') { // 회전 베기 → 초승달 고리 (2단계는 반 칸 엇갈린 두 번째 고리)
      e.ps = 'spin'; sfx('warn');
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 50, t: 0, dur: RP.spinWind, owner: e, heavy: true,
        onFire: tt => { hitShape(tt, e.atk * 0.9); const off = rand(0, TAU), gap = randi(0, RP.spinN - 1); reaperRing(e.x, e.y, RP.spinN, RP.spinSp, off, gap, e.atk * 0.55);
          G.fx.push({ kind: 'ring', px: true, x: e.x, y: e.y, r: 8, t: 0.35, max: 0.35, c: '#c070ff', grow: 220 }); sfx('blast');
          if (ph2) setTimeout(() => { if (!e.dead && G.enemies.includes(e)) { reaperRing(e.x, e.y, RP.spinN, RP.spinSp * 0.8, off + Math.PI / RP.spinN, (gap + RP.spinN / 2) % RP.spinN, e.atk * 0.55); } }, 280);
          e.ps = 'after'; e.t = RP.after + 0.1; e.cd = rand(...RP.cd); } }); }
  }

  function drawReaper(e, ya, al, white) {
    const I = invInit(), flip = e.face < 0;
    for (const q of e.echoes || []) { const k = q.done ? clamp(1 + q.t / 0.3, 0, 1) : 1, fl = q.t < 0.25 && !q.done && Math.floor(time * 20) % 2;
      drawSprite('invReaper', 'invReaperEcho', 2, q.x, q.y + 2, q.face < 0, { alpha: 0.5 * k, white: fl }); }
    if (e.ps === 'shHide' || (e.ps === 'dodge' && e.t < BLINK)) return;
    drawShadow(e.x, e.y + 1, 8);
    const wf = invWalk(e), bob = wf % 2 ? 2 : 0;
    const hx = e.x + e.face * 4, hy = e.y - 11 + ya + bob, behind = !e.sw && e.ps !== 'spin'; // v2.43 망토 속에서 낫을 쥠
    if (e.trail && e.trail.length > 1) drawSlashPx(e.trail, hx, hy + 4, I.scythe.reach + 2, '#c48cff', true); // v2.50 도트 궤적
    if (behind && !white) drawBlade(I.scythe, hx - e.face * 2, hy + 2, e.aim == null ? -96 * DEG : e.aim, al);
    if (e.ps === 'intro') drawSprite('invReaper', 'invReaper', 2, e.x, e.y + 2 + ya, flip, { white: true, alpha: (1 - al) * 0.9 });
    const sq = e.ps === 'reap' || e.ps === 'crescent' ? 0.94 : 1;
    drawSprite(walkMap('invReaper', wf), 'invReaper', 2, e.x, e.y + 2 + ya, flip, invOpt(e, { white, alpha: al, sy: sq }));
    if (!behind && !white) drawBlade(I.scythe, hx, hy + 4, e.aim, al);
    if ((e.ps === 'reap' || e.ps === 'crescent') && e.t > 0) holdGlow(e.x + e.face * 4, e.y - 30, 1 - e.t / 0.4, '200,140,255');
  }


  // ================================================================ v1.63 난입자 3장: 차크람 땃쥐 형제 (형 「은고리」 · 아우 「금고리」)
  // 둘이 플레이어 양쪽으로 갈라서서 차크람을 던진다. 차크람은 날아갔다 주인에게 돌아오고, 장애물에 맞으면 떨어져 주우러 가야 한다.
  // 두 차크람이 서로 부딪히면 튕겨 나가며 불꽃 파편을 흩뿌린다
  const SH = { throwSp: 330, range: 230, backSp: 340, wind: 0.32, curveW: 2.4, spinDash: 0.55, cd: [0.45, 0.8], flank: 165, spark: 6, sparkSp: 140 };

  function chakThrow(e, ang, curve) {
    const c = e.chak; Object.assign(c, { st: 'out', x: e.x + Math.cos(ang) * 10, y: e.y + Math.sin(ang) * 8, vx: Math.cos(ang), vy: Math.sin(ang), sp: SH.throwSp * (e.rage ? 1.15 : 1), dist: 0, w: curve || 0, hitCd: 0, bounced: 0 });
    e.recoil = 4; sfx('swing');
  }

  function chakHit(c, e) { const P = G.player; if (c.hitCd <= 0 && !P.dead && Math.hypot(c.x - P.x, c.y - P.y) < 9 + P.r) { hurtPlayer(e.atk * 0.6, e); c.hitCd = 0.45; sparks(c.x, c.y - 10, Math.atan2(c.vy, c.vx), '#ffffff', 4); } }

  function chakTick(e, dt) {
    const c = e.chak; if (!c || c.st === 'held') return;
    c.hitCd -= dt; c.spin = (c.spin || 0) + dt * 22;
    if (c.st === 'drop') { c.t = (c.t || 0) + dt; return; }
    if (c.st === 'out') {
      if (c.w) { const a = Math.atan2(c.vy, c.vx) + c.w * dt; c.vx = Math.cos(a); c.vy = Math.sin(a); }
      c.sp = Math.max(150, c.sp - 300 * dt);
    } else { const a = Math.atan2(e.y - c.y, e.x - c.x); c.vx = Math.cos(a); c.vy = Math.sin(a); c.sp = SH.backSp; }
    const ox = c.x, oy = c.y; c.x += c.vx * c.sp * dt; c.y += c.vy * c.sp * dt; c.dist += c.sp * dt;
    if (segSolid(ox, oy, c.x, c.y)) { c.x = ox; c.y = oy; c.st = 'drop'; c.t = 0; sparks(c.x, c.y - 10, 0, '#ffd34d', 8); sfx('block'); dust(c.x, c.y, 4); return; } // 장애물에 막혀 떨어짐
    if (c.x < A.x0 + 4 || c.x > A.x1 - 4 || c.y < A.y0 + 4 || c.y > A.y1 - 4) { c.x = clamp(c.x, A.x0 + 4, A.x1 - 4); c.y = clamp(c.y, A.y0 + 4, A.y1 - 4); c.st = 'back'; sparks(c.x, c.y - 10, 0, '#d8dce4', 4); }
    if (c.st === 'out' && c.dist > SH.range) c.st = 'back';
    if (c.st === 'back' && Math.hypot(e.x - c.x, e.y - c.y) < 12) { c.st = 'held'; return; }
    chakHit(c, e);
    // 형제의 차크람과 부딪히면 튕김 (탄성 충돌) + 불꽃 파편
    const b = e.bro && !e.bro.dead ? e.bro.chak : null;
    if (b && e.type === 'shrewA' && (b.st === 'out' || b.st === 'back') && Math.hypot(b.x - c.x, b.y - c.y) < 15 && (c.clank || 0) <= 0) {
      const nx = (b.x - c.x), ny = (b.y - c.y), nl = Math.hypot(nx, ny) || 1, ux = nx / nl, uy = ny / nl;
      const va = c.vx * c.sp * ux + c.vy * c.sp * uy, vb = b.vx * b.sp * ux + b.vy * b.sp * uy;
      let cvx = c.vx * c.sp + (vb - va) * ux, cvy = c.vy * c.sp + (vb - va) * uy, bvx = b.vx * b.sp + (va - vb) * ux, bvy = b.vy * b.sp + (va - vb) * uy;
      const cs = Math.max(220, Math.hypot(cvx, cvy)), bs = Math.max(220, Math.hypot(bvx, bvy));
      Object.assign(c, { vx: cvx / (Math.hypot(cvx, cvy) || 1), vy: cvy / (Math.hypot(cvx, cvy) || 1), sp: cs, st: 'out', dist: SH.range * 0.45, w: 0, bounced: (c.bounced || 0) + 1 });
      Object.assign(b, { vx: bvx / (Math.hypot(bvx, bvy) || 1), vy: bvy / (Math.hypot(bvx, bvy) || 1), sp: bs, st: 'out', dist: SH.range * 0.45, w: 0, bounced: (b.bounced || 0) + 1 });
      c.x -= ux * 4; c.y -= uy * 4; b.x += ux * 4; b.y += uy * 4; c.clank = 0.2;
      const mx = (c.x + b.x) / 2, my = (c.y + b.y) / 2, off = rand(0, TAU);
      for (let i = 0; i < SH.spark; i++) { const ang = off + i / SH.spark * TAU; G.eproj.push({ x: mx, y: my, ang, sp: SH.sparkSp, r: 3, dmg: e.atk * 0.4, t: 1.6, hist: [], kind: 'quill' }); }
      G.fx.push({ kind: 'ring', px: true, x: mx, y: my, r: 4, t: 0.3, max: 0.3, c: '#ffd34d', grow: 160 }); sparks(mx, my - 10, 0, '#ffd34d', 14); sfx('block'); sfx('blast'); addShake(2);
    }
    c.clank = (c.clank || 0) - dt;
  }

  function updateShrew(e, dt, d, a, moveTo) {
    const P = G.player, ph2 = e.hp < e.maxHp * 0.5;
    if (e.stam == null) { e.stam = 2; e.chak = { st: 'held', x: e.x, y: e.y }; e.aim = a; e.side = e.type === 'shrewA' ? 1 : -1; }
    if (e.stam < 2) { e.stamT = (e.stamT || 0) + dt; if (e.stamT >= PD.dodgeCharge) { e.stamT = 0; e.stam++; } }
    if (e.bro && e.bro.dead && !e.rage) { e.rage = true; e.spd *= 1.3; banner(STR('monsters.invaders.updateShrew.1'), STR('monsters.invaders.updateShrew.2', ELITE_NAMES[e.type])); /* v4.15 조사 */ sfx('growl', 1.1); e.haste = 0; }
    e.recoil = Math.max(0, (e.recoil || 0) - dt * 30);
    chakTick(e, dt);
    if (!e.ps) { e.ps = 'intro'; e.t = 1.0; e.fadeA = 0; e.cd = 0.3 + (e.type === 'shrewB' ? 0.5 : 0); }
    if (e.ps === 'intro') { e.fadeA = clamp(1 - e.t / 1.0, 0, 1); if (e.t <= 0) { e.ps = 'move'; e.fadeA = 1; } return; }
    if (invDodgeTick(e, dt)) return;
    if (e.ps !== 'spin' && e.ps !== 'dash') { const da = pandaThreat(e, d, a); if (da != null && pandaDodge(e, da)) { e.t = 0; return; } }
    const held = e.chak.st === 'held';
    if (e.ps === 'move') {
      e.aim = a; e.face = Math.cos(a) >= 0 ? 1 : -1;
      if (e.chak.st === 'drop') { const c = e.chak, ca = Math.atan2(c.y - e.y, c.x - e.x); moveTo(ca, e.spd * 1.15); e.moving = true; if (Math.hypot(c.x - e.x, c.y - e.y) < 14) { c.st = 'held'; sfx('blip'); } return; } // 주우러 감
      // 형제가 반대편에 서도록 (플레이어 기준으로 갈라섬)
      const bro = e.bro && !e.bro.dead ? e.bro : null, base = bro ? Math.atan2(bro.y - P.y, bro.x - P.x) + Math.PI : Math.atan2(e.y - P.y, e.x - P.x);
      const want = e.rage ? 130 : SH.flank, tx = clamp(P.x + Math.cos(base + (e.orbit || 0)) * want, A.x0 + 20, A.x1 - 20), ty = clamp(P.y + Math.sin(base + (e.orbit || 0)) * want * 0.8, A.y0 + 20, A.y1 - 20);
      e.orbit = (e.orbit || 0) + dt * 0.6 * e.side;
      if (Math.hypot(tx - e.x, ty - e.y) > 14) { moveTo(Math.atan2(ty - e.y, tx - e.x), e.spd); e.moving = true; } else e.moving = false;
      e.face = Math.cos(a) >= 0 ? 1 : -1;
      if (e.cd <= 0 && held) {
        e.moving = false;
        const broReady = bro && bro.ps === 'move' && bro.chak.st === 'held' && bro.cd < 0.4;
        const r = Math.random();
        if (broReady && e.type === 'shrewA' && r < 0.5) { for (const s of [e, bro]) { s.ps = 'throw'; s.t = SH.wind + 0.1; s.lockAng = angTo(s, P); s.curve = 0; G.tele.push({ shape: 'line', x: s.x, y: s.y, ang: s.lockAng, len: SH.range, w: 12, t: 0, dur: s.t, owner: s, thin: true }); } return; } // 협공: 둘이 동시에 — 가운데서 부딪히기 쉬움
        if (d < 80 || (r < 0.25 && d < 160)) { e.ps = 'spinWind'; e.t = 0.38; sfx('warn'); G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 150, w: 30, t: 0, dur: 0.38, owner: e, heavy: true }); e.lockAng = a; return; } // 회전 칼날 돌진
        e.ps = 'throw'; e.t = SH.wind; e.lockAng = a; e.curve = r < 0.6 ? 0 : (Math.random() < 0.5 ? 1 : -1) * SH.curveW;
        G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: e.curve ? 120 : SH.range, w: 12, t: 0, dur: SH.wind, owner: e, thin: true });
      }
      return;
    }
    if (e.ps === 'throw') { e.aim = e.lockAng; if (e.t <= 0) { chakThrow(e, e.curve ? e.lockAng - e.curve * 0.32 : e.lockAng, e.curve); e.ps = 'after'; e.t = 0.2; e.cd = rand(...SH.cd) * (e.rage ? 0.7 : 1) * (ph2 ? 0.8 : 1); } return; }
    if (e.ps === 'spinWind') { e.aim += dt * 20; if (e.t <= 0) { e.ps = 'spin'; e.t = SH.spinDash; e.hitOnce = false; sfx('whoosh'); } return; }
    if (e.ps === 'spin') { // 차크람을 몸 둘레로 돌리며 돌진
      e.aim += dt * 24; e.x += Math.cos(e.lockAng) * e.spd * 3 * dt; e.y += Math.sin(e.lockAng) * e.spd * 3 * dt; solveObs(e, e.r);
      e.x = clamp(e.x, A.x0 + 8, A.x1 - 8); e.y = clamp(e.y, A.y0 + 8, A.y1 - 8);
      if (!e.hitOnce && Math.hypot(P.x - e.x, P.y - e.y) < 24 + P.r) { e.hitOnce = true; hurtPlayer(e.atk * 0.8, e); }
      if (Math.random() < 0.6) G.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(4, 16), vx: 0, vy: -10, t: 0.25, c: e.type === 'shrewB' ? '#ffd34d' : '#d8dce4', g: 0, glow: true });
      if (e.t <= 0) { e.ps = 'after'; e.t = 0.3; e.cd = rand(...SH.cd); if (ph2 || e.rage) { const off = rand(0, TAU); for (let i = 0; i < 8; i++) G.eproj.push({ x: e.x, y: e.y, ang: off + i / 8 * TAU, sp: 150, r: 3, dmg: e.atk * 0.4, t: 1.4, hist: [], kind: 'quill' }); sfx('block'); } }
      return; }
    if (e.ps === 'after') { if (e.t <= 0) e.ps = 'move'; return; }
  }

  function drawShrew(e, ya, al, white) {
    const I = invInit(), flip = e.face < 0, mp = INV_MAP[e.type], gold = e.type === 'shrewB', c = e.chak;
    if (c && c.st !== 'held') { // 날아가는·떨어진 차크람 (칸 단위로 회전)
      const fl = gold ? I.chakBf : I.chakAf; dshRect(ctx, (Math.round(c.x) & ~1) - 8, Math.round(c.y) & ~1, 16, 2, 0.5);
      if (c.st === 'drop') drawBlade(fl, c.x, c.y - 4, 0.3, Math.floor(time * 4) % 2 ? 1 : 0.7); else drawBlade(fl, c.x, c.y - 10, c.spin);
    }
    if (e.ps === 'dodge' && e.t < BLINK) return;
    drawShadow(e.x, e.y + 1, 7);
    const wf = invWalk(e), bob = wf % 2 ? 2 : 0, hx = e.x + e.face * 6, hy = e.y - 8 + ya + bob; // v2.43 새 도트(작은 키): 옆구리의 손
    if (e.ps === 'intro') drawSprite(mp, mp, 2, e.x, e.y + 2 + ya, flip, { white: true, alpha: (1 - al) * 0.9 });
    if (e.rage && Math.floor(time * 8) % 2) drawSprite(walkMap(mp, wf), mp, 2, e.x, e.y + 2 + ya, flip, invOpt(e, { white: true, alpha: 0.25 }));
    drawSprite(walkMap(mp, wf), mp, 2, e.x, e.y + 2 + ya, flip, invOpt(e, { white, alpha: al }));
    if (c && c.st === 'held' && !white) {
      if (e.ps === 'spin' || e.ps === 'spinWind') drawBlade(gold ? I.chakBf : I.chakAf, e.x + Math.cos(e.aim) * 16, e.y - 8 + Math.sin(e.aim) * 10, e.aim * 2, al);
      else drawBlade(gold ? I.chakB : I.chakA, hx - (e.recoil || 0) * e.face, hy + 4, e.ps === 'throw' ? e.lockAng + Math.PI : 15 * DEG * e.face + (e.face < 0 ? Math.PI : 0), al);
    }
    if (e.ps === 'throw' && al > 0.5) holdGlow(e.x - e.face * 6, e.y - 18, 1 - e.t / SH.wind, gold ? '255,210,90' : '220,225,240');
  }


  // ================================================================ v1.65 난입자 4장: 무법자 「검은 안대」 (족제비, 쌍권총)
  // 거너처럼 탄창이 있다: 12발을 다 쏘면 권총을 돌리며 재장전(공격 기회). 두 자루를 번갈아 쏘고, 제자리에서 돌며 나선을 그리고, 구르고 나서 바로 쏜다
  const WS = { mag: 12, reload: [1.1, 0.8], keep: [120, 200], twinN: 6, twinGap: 0.1, twinSp: 330, spiralN: 18, spiralGap: 0.07, spiralSp: 195, fanN: 7, fanSp: 265, fanGap: 0.13, cd: [0.35, 0.65] };

  function weaselShot(e, ang, sp, dmgK, hand) {
    if (e.ammo <= 0) return false; e.ammo--; e.hand = hand == null ? 1 - (e.hand || 0) : hand;
    const mx = e.x + Math.cos(ang) * 16, my = e.y + Math.sin(ang) * 12 - (e.hand ? 0 : 3);
    G.eproj.push({ x: mx, y: my, ang, sp, r: 3, dmg: e.atk * dmgK, t: 2.6, hist: [], kind: 'ember' });
    G.fx.push({ kind: 'muzzle', x: mx, y: my - 10, ang, s: 0.6, t: 0.18, max: 0.18, col: '#ffd080' }); e.recoil = 3; // v2.50 도트 총구 섬광 e.kick = e.hand; sfx('shot', 1.2 + Math.random() * 0.2);
    return true;
  }

  function updateWeasel(e, dt, d, a, moveTo) {
    const P = G.player, ph2 = e.hp < e.maxHp * 0.5;
    if (e.stam == null) { e.stam = 2; e.ammo = WS.mag; e.aim = a; e.spin = 0; }
    if (e.stam < 2) { e.stamT = (e.stamT || 0) + dt; if (e.stamT >= PD.dodgeCharge) { e.stamT = 0; e.stam++; } }
    e.recoil = Math.max(0, (e.recoil || 0) - dt * 30);
    if (!e.ps) { e.ps = 'intro'; e.t = 1.0; e.fadeA = 0; e.seq = 0; e.cd = 0.3; }
    if (e.ps === 'intro') { e.fadeA = clamp(1 - e.t / 1.0, 0, 1); e.aim = a; if (e.t <= 0) { e.ps = 'move'; e.fadeA = 1; } return; }
    if (invDodgeTick(e, dt)) { if (e.ps === 'move' && e.rollShot) { e.rollShot = false; startWeaselPat(e, 'fan', angTo(e, P), ph2); } return; }
    if (e.ps !== 'reload' && e.ps !== 'spiral') { const da = pandaThreat(e, d, a); if (da != null && pandaDodge(e, da)) { e.t = 0; e.rollShot = e.ammo >= 5 && Math.random() < 0.6; return; } } // 구른 뒤 바로 부채 난사
    if (e.ps === 'reload') { // 권총을 두 바퀴 돌리며 재장전 — 이때가 공격 기회
      e.spin += dt * 22 * e.face; moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.35); e.moving = true;
      if (e.t <= 0) { e.ammo = WS.mag; e.ps = 'move'; e.cd = 0.15; sfx('blip', 0.8); burst(e.x, e.y - 14, '#ffd080', 6); }
      return;
    }
    if (e.ps === 'move') {
      e.aim += angDiff(a, e.aim) * Math.min(1, dt * 12);
      if (d < WS.keep[0]) moveTo(a + Math.PI + (e.strafe || 1) * 0.5, e.spd);
      else if (d > WS.keep[1]) moveTo(a + (e.strafe || 1) * 0.35, e.spd);
      else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.75);
      e.moving = true; e.face = Math.cos(a) >= 0 ? 1 : -1;
      if (Math.random() < dt * 0.9) e.strafe = -(e.strafe || 1);
      if (e.ammo <= 0) { e.ps = 'reload'; e.t = WS.reload[ph2 ? 1 : 0]; e.spin = 0; sfx('reload'); return; }
      if (e.stam >= 2 && Math.random() < dt * 0.6) { if (pandaDodge(e, a + Math.PI / 2 * (e.strafe || 1))) { e.rollShot = e.ammo >= 5; return; } }
      if (e.cd <= 0) { const seq = ph2 ? ['twin', 'spiral', 'fan', 'twin', 'dump'] : ['twin', 'fan', 'spiral', 'twin']; const pat = e.forcePat || seq[e.seq++ % seq.length]; e.moving = false; startWeaselPat(e, pat, a, ph2); }
      return;
    }
    if (e.ps === 'twin') { // 두 자루 번갈아 연사 (매 발 다시 조준)
      e.aim += angDiff(a, e.aim) * Math.min(1, dt * 7); moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.45); e.face = Math.cos(e.aim) >= 0 ? 1 : -1;
      if (e.t <= 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = WS.twinGap; if (!weaselShot(e, e.aim + rand(-0.06, 0.06), WS.twinSp, 0.45) || --e.n <= 0) { e.ps = 'after'; e.t = 0.2; e.cd = rand(...WS.cd); } } }
      return;
    }
    if (e.ps === 'fan') { e.aim = e.lockAng; if (e.t <= 0) { for (let i = 0; i < e.n; i++) weaselShot(e, e.lockAng + (i - (e.n - 1) / 2) * WS.fanGap, WS.fanSp, 0.45, i % 2); sfx('blast'); e.ps = 'after'; e.t = 0.25; e.cd = rand(...WS.cd); } return; }
    if (e.ps === 'spiral') { // 제자리에서 돌며 두 자루를 반대로 — 두 갈래 나선 (탄창 비우기는 네 갈래)
      if (e.t > 0) return;
      e.bt -= dt; e.aim += dt * 4.2 * e.dir;
      if (e.bt <= 0) { e.bt = WS.spiralGap; const arms = e.dump ? 4 : 2; let ok = true; for (let k = 0; k < arms; k++) ok = weaselShot(e, e.aim + k * TAU / arms, WS.spiralSp, 0.4, k % 2) && ok; if (!ok || --e.n <= 0) { e.ps = 'after'; e.t = 0.25; e.cd = rand(...WS.cd); } }
      return;
    }
    if (e.ps === 'after') { if (e.t <= 0) e.ps = 'move'; return; }
  }

  function startWeaselPat(e, pat, a, ph2) {
    e.lockAng = a; e.face = Math.cos(a) >= 0 ? 1 : -1;
    if (pat === 'twin') { e.ps = 'twin'; e.t = 0.22; e.n = WS.twinN + (ph2 ? 2 : 0); e.bt = 0; G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 170, w: 8, t: 0, dur: 0.22, owner: e, thin: true }); }
    else if (pat === 'fan') { e.ps = 'fan'; e.t = 0.32; e.n = Math.min(e.ammo, WS.fanN); for (let i = 0; i < e.n; i++) G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a + (i - (e.n - 1) / 2) * WS.fanGap, len: 120, w: 8, t: 0, dur: 0.32, owner: e, thin: true }); }
    else if (pat === 'spiral' || pat === 'dump') { e.ps = 'spiral'; e.dump = pat === 'dump'; e.t = 0.38; e.bt = 0; e.dir = Math.random() < 0.5 ? 1 : -1; e.n = e.dump ? 9 : WS.spiralN / 2 | 0; if (e.dump) e.ammo = Math.max(e.ammo, 36);
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 34, t: 0, dur: 0.38, owner: e, thin: true }); sfx('warn'); }
  }

  function drawWeasel(e, ya, al, white) {
    const I = invInit(), flip = e.face < 0;
    if (e.ps === 'dodge' && e.t < BLINK) return;
    drawShadow(e.x, e.y + 1, 8);
    const wf = invWalk(e), bob = wf % 2 ? 2 : 0, rc = e.recoil || 0;
    const reload = e.ps === 'reload', spiral = e.ps === 'spiral' && e.t <= 0;
    const a0 = reload ? e.spin : e.aim, a1 = reload ? -e.spin + 0.6 : spiral ? e.aim + (e.dump ? Math.PI / 2 : Math.PI) : e.aim - 0.12 * e.face;
    const back = [e.x - e.face * 6 - Math.cos(a1) * (e.kick === 0 ? rc : 0), e.y - 6 + ya + bob - Math.sin(a1) * (e.kick === 0 ? rc : 0)], front = [e.x + e.face * 6 - Math.cos(a0) * (e.kick === 1 ? rc : 0), e.y - 5 + ya + bob - Math.sin(a0) * (e.kick === 1 ? rc : 0)]; // v2.43 새 도트: 양 옆구리의 손
    if (!white) drawBlade(I.pistol, back[0], back[1], a1, al);
    if (e.ps === 'intro') drawSprite('invWeasel', 'invWeasel', 2, e.x, e.y + 2 + ya, flip, { white: true, alpha: (1 - al) * 0.9 });
    drawSprite(walkMap('invWeasel', wf), 'invWeasel', 2, e.x, e.y + 2 + ya, flip, invOpt(e, { white, alpha: al }));
    if (!white) drawBlade(I.pistol, front[0], front[1], a0, al);
    if ((e.ps === 'fan' || e.ps === 'twin' || e.ps === 'spiral') && e.t > 0 && al > 0.5) holdGlow(e.x + e.face * 8, e.y - 12, 1 - e.t / 0.38, '255,170,80');
  }

  // ================================================================ v1.57 난입: 챕터마다 가장 큰 격전지 하나를 무작위로 골라 두고, 그 방을 클리어하면 난입자가 나타난다
  const INV_KIND = { 1: 'panda', 2: 'reaper', 3: 'shrews', 4: 'weasel' };

  // 난입자 대사: 등장할 때 머리 위, 쓰러질 때 쓰러진 자리에 도트 말풍선
  const INV_LINES = {
    panda: { in: STR('monsters.invaders.INV_LINES.panda.in'), out: STR('monsters.invaders.INV_LINES.panda.out') },
    reaper: { in: STR('monsters.invaders.INV_LINES.reaper.in'), out: STR('monsters.invaders.INV_LINES.reaper.out') },
    shrewA: { in: STR('monsters.invaders.INV_LINES.shrewA.in'), out: STR('monsters.invaders.INV_LINES.shrewA.out'), last: STR('monsters.invaders.INV_LINES.shrewA.last') }, // out: 아우가 살아 있을 때 · last: 마지막으로 쓰러질 때
    shrewB: { in: STR('monsters.invaders.INV_LINES.shrewB.in'), out: STR('monsters.invaders.INV_LINES.shrewB.out'), last: STR('monsters.invaders.INV_LINES.shrewB.last') }, // out: 형이 살아 있을 때 · last: 마지막으로 쓰러질 때
    weasel: { in: STR('monsters.invaders.INV_LINES.weasel.in'), out: STR('monsters.invaders.INV_LINES.weasel.out') },
  };

  function sayEnemy(e, text, delay = 0, dur = 3.4) { if (e && text) e.say = { text, from: time + delay, until: time + delay + dur }; }

  function enemySays() { // 렌더에서 말풍선 큐에 넣는다
    for (const e of G.enemies) if (!e.dead && e.say && time >= e.say.from && time < e.say.until) drawBubble(e.say.text, e.x, e.y - 38 - (e.z || 0), 0);
    if (G.deadSays) { G.deadSays = G.deadSays.filter(d => time < d.until); for (const d of G.deadSays) if (!(d.from > time)) drawBubble(d.text, d.x, d.y, 0); } // v3.61 from: 늦게 뜨는 말주머니 (문장 나눠 차례로)
  }

  const INV_MAP = { weasel: 'invWeasel', panda: 'invPanda', reaper: 'invReaper', shrewA: 'invShrew', shrewB: 'invShrewB' };
 // 2·3·4장 난입자는 다음 작업
  function markInvader(D, stage) {
    const k = INV_KIND[stage]; if (!k) return;
    const fight = D.rooms.filter(r => r.type === 'combat' || r.type === 'survive'); if (!fight.length) return;
    const area = r => SHAPES[r.shape].w * SHAPES[r.shape].h, mx = Math.max(...fight.map(area));
    pick(fight.filter(r => area(r) === mx)).invade = k;
  }

  function startInvasion(R) {
    const P = G.player, k = R.invade || 'panda';
    G.rs.state = 'invade'; G.rs.t = 0; if (!G.sealed) sealRoom(true);
    let best = null, bd = -1; // 플레이어에게서 먼 빈자리
    for (let i = 0; i < 24; i++) { const x = rand(A.x0 + 40, A.x1 - 40), y = rand(A.y0 + 40, A.y1 - 40); if (obsHitL(G.obs, x, y, 16)) continue; const d = Math.hypot(x - P.x, y - P.y); if (d > bd && d < 420) { bd = d; best = { x, y }; } }
    if (!best) best = freePoint(CX, A.y0 + 60);
    invInit();
    const rings = [best];
    if (k === 'shrews') { // v1.88 형제는 플레이어를 가운데 두고 왼쪽(형)·오른쪽(아우)에서 동시에 등장
      const side = sx => { for (const dd of [150, 130, 110, 90, 70, 50]) for (const dy of [0, -16, 16, -32, 32]) { const x = clamp(P.x + sx * dd, A.x0 + 30, A.x1 - 30), y = clamp(P.y + dy, A.y0 + 30, A.y1 - 30); if (Math.abs(x - P.x) >= 40 && !obsHitL(G.obs, x, y, 16)) return { x, y }; } return freePoint(P.x + sx * 100, P.y); };
      const L = side(-1), Rt = side(1);
      const a2 = makeEnemy('shrewA', L.x, L.y), b2 = makeEnemy('shrewB', Rt.x, Rt.y); a2.bro = b2; b2.bro = a2; G.enemies.push(a2, b2);
      sayEnemy(a2, INV_LINES.shrewA.in, 0.3, 2.0); sayEnemy(b2, INV_LINES.shrewB.in, 2.3); // 형이 먼저 말하고 끝나면 아우가 이어서 (말풍선이 겹치지 않게)
      rings.length = 0; rings.push(L, Rt);
    }
    else { const iv = makeEnemy(k, best.x, best.y); G.enemies.push(iv); if (INV_LINES[k]) sayEnemy(iv, INV_LINES[k].in, 0.3); }
    { const nm = ELITE_NAMES[k]; banner(STR('monsters.invaders.startInvasion.1'), STR('monsters.invaders.startInvasion.2', nm)); } // v4.15 이(가) → 받침에 맞는 조사 sfx('warn'); sfx('growl', 0.9); addShake(3);
    for (const q of rings) G.fx.push({ kind: 'ring', x: q.x, y: q.y, r: 6, t: 0.6, max: 0.6, c: '#ff4030', grow: 160 });
  }
