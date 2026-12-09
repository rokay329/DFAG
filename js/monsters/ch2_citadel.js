'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/ch2_citadel.js — v4.26 코드 재분류 (옛 world.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ 성채 확장: 역병 까마귀 · 역병 어미
  function crowTick(e, dt) {
    e.walk += dt * 14;
    const target = e.state === 'dive' ? 4 : 18 + Math.sin(time * 5 + e.orbP) * 3;
    e.z += (target - e.z) * Math.min(1, dt * (e.state === 'dive' ? 10 : 4));
    if (e.orb == null) { e.orb = Math.random() < 0.5 ? 1 : -1; e.orbP = rand(0, 6); }
  }

  function updateCrow(e, dt, d, a) {
    const P = G.player;
    if (e.state === 'chase') {
      const R0 = 90, off = d > R0 * 1.2 ? 0.45 : d < R0 * 0.7 ? 2.4 : 1.45;
      const ang = a + off * e.orb;
      e.x += Math.cos(ang) * e.spd * dt; e.y += Math.sin(ang) * e.spd * dt;
      if (Math.abs(Math.cos(ang)) > 0.2) e.face = Math.cos(ang) > 0 ? 1 : -1;
      if (Math.random() < dt * 0.3) e.orb = -e.orb;
      if (e.cd <= 0 && d < 210) {
        e.state = 'wind'; e.lockAng = a; e.face = Math.cos(a) > 0 ? 1 : -1;
        G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 180, w: 12, t: 0, dur: 0.6, owner: e, thin: true,
          onFire: () => { e.state = 'dive'; e.t = 0.42; e.hitPlayer = false; sfx('swing'); } });
      }
    } else if (e.state === 'dive') {
      e.x += Math.cos(e.lockAng) * 400 * dt; e.y += Math.sin(e.lockAng) * 400 * dt;
      if (dashBlocked(e, false)) { solveObs(e, e.r, true); e.t = 0; dust(e.x, e.y, 6); G.parts.push({ x: e.x, y: e.y - 8, vx: 0, vy: -30, t: 0.4, c: '#2a2430', g: 60 }); }
      if (Math.random() < 0.6) G.parts.push({ x: e.x, y: e.y - e.z, vx: rand(-20, 20), vy: rand(-10, 10), t: 0.3, c: '#2a2430', g: 40 });
      if (!e.hitPlayer && dist(e, P) < e.r + P.r + 3) { e.hitPlayer = true; hurtPlayer(e.atk, e); if (e.ash === 'moth') burnPlayer(2.5, e.atk * 0.25); }
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.45; e.cd = rand(1.8, 2.8); }
    }
  }

  function drawCrow(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, z = e.z || 0;
    drawShadow(e.x, e.y + 1, 6);
    const mo = e.ash === 'moth', frame = mo ? (Math.floor(e.walk * 1.5) % 2 ? 'mothA' : 'mothB') : e.state === 'dive' ? 'crowB' : Math.floor(e.walk) % 2 ? 'crowA' : 'crowB';
    const M = nrMotion(e), up = frame === 'crowA' || frame === 'mothA' ? -2 : 0; // v1.54 기울이지 않고 칸 단위로: 날갯짓마다 몸이 한 칸 오르내림, 준비는 뒤로 물러서 떨고, 급강하는 아래로
    const dx = e.state === 'wind' ? -e.face * (2 + (M.f >= 4 ? (M.f % 2) * 2 : 0)) : 0, dy = e.state === 'wind' ? -2 : e.state === 'dive' ? 2 : M.m === 'hurt' ? [-2, 0, 0, 0][M.f] : up;
    drawSprite(frame, mo ? 'moth' : 'crow', 2, e.x + dx, e.y - z + ya + dy, flip, { white, alpha: al });
    if (mo && Math.random() < 0.25) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - z - 4, vx: rand(-6, 6), vy: rand(10, 30), t: 0.4, c: pick(['#ff7a30', '#ffc070']), g: 40, glow: true });
    if (e.state === 'wind') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,40,.9)'; ctx.fillRect(Math.round(e.x + e.face * 6), Math.round(e.y - z - 8 + ya), 2, 2); ctx.restore(); }
  }


  function motherTick(e, dt) {
    if (!e.enraged && e.hp < e.maxHp * 0.5 && !e.dead) {
      e.enraged = true; e.spd *= 1.25;
      G.fx.push({ kind: 'ring', x: e.x, y: e.y - 24, r: 8, t: 0.5, max: 0.5, c: '#9ae050', grow: 300 }); addShake(5); sfx('roar'); alertMark(e, 70, true);
    }
    e.broodT = (e.broodT == null ? 5 : e.broodT) - dt;
    if (Math.random() < dt * 4) G.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(14, 30), vx: rand(-4, 4), vy: -rand(8, 20), t: 0.7, c: pick(['#9ae050', '#4a7a20', '#6a6a3a']), g: 0, glow: Math.random() < 0.3 });
  }

  function updateMother(e, dt, d, a, moveTo) {
    if (e.state === 'bilecharge') {
      const k = 1 - e.t / e.chargeMax, mx = e.x + e.face * 1, my = e.y - 32;
      e.lean = -0.18 * e.face * k; e.face = Math.cos(a) > 0 ? 1 : -1;
      for (let i = 0; i < 2; i++) { const aa = rand(0, TAU), r = rand(16, 34) * (1 - k * 0.5); G.parts.push({ x: mx + Math.cos(aa) * r, y: my + Math.sin(aa) * r, vx: -Math.cos(aa) * r * 4, vy: -Math.sin(aa) * r * 4, t: 0.22, c: pick(['#9ae050', '#d8f0a0', '#6a9a2a']), g: 0, glow: true }); }
      if (e.t <= 0) motherBileFire(e);
      return;
    }
    if (e.state !== 'chase') return;
    if (d > 80) moveTo(a, e.spd);
    if (e.cd > 0) return;
    if (e.broodT <= 0 && G.enemies.filter(x => !x.dead && x.type === 'ghoul').length < 5) return motherBrood(e);
    if (d < 90) motherMiasma(e); else motherBile(e, a);
  }

  function motherBrood(e) { // 배를 움켜쥐고 시체를 땅에서 끌어올린다
    e.state = 'wind'; e.pat = 'brood'; e.broodT = e.enraged ? 10 : 13; alertMark(e, 64, true); sfx('warn');
    const n = e.enraged ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const pt = { x: clamp(e.x + rand(-110, 110), A.x0 + 20, A.x1 - 20), y: clamp(e.y + rand(-70, 80), A.y0 + 20, A.y1 - 20) };
      G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: 11, t: 0, dur: 1.1 + i * 0.12, owner: e,
        onFire: () => {
          const g = makeEnemy('ghoul', pt.x, pt.y); g.rise = 0.6; G.enemies.push(g);
          burst(pt.x, pt.y - 6, '#4a7a20', 10); dust(pt.x, pt.y, 8); splat(pt.x, pt.y, 10, '50,60,20');
          if (i === n - 1) { e.state = 'recover'; e.t = 0.7; e.cd = rand(1.0, 1.6); }
        } });
    }
  }

  function motherBile(e, a) { // 담즙 토하기: 범위 표시 없이 입에 독을 모으는 동작으로 예고
    e.state = 'bilecharge'; e.t = 0.95; e.chargeMax = 0.95; e.face = Math.cos(a) > 0 ? 1 : -1; alertMark(e, 64); sfx('warn');
  }

  function motherBileFire(e) {
    const tt = { ang: angTo(e, G.player) };
    e.face = Math.cos(tt.ang) > 0 ? 1 : -1;
    for (let w = 0; w < (e.enraged ? 2 : 1); w++) for (let i = 0; i < 7; i++) {
      const ang = tt.ang + (i - 3) * (70 * DEG / 6) + w * 0.09;
      G.eproj.push({ x: e.x + Math.cos(ang) * 16, y: e.y + Math.sin(ang) * 12, ang, sp: 210 - w * 50, r: 5, dmg: e.atk * 0.7, t: 1.8, hist: [], kind: 'bile', poison: true });
    }
    const mx = e.x + e.face * 1, my = e.y - 32;
    for (let i = 0; i < 16; i++) { const aa = tt.ang + rand(-0.6, 0.6), sp = rand(60, 180); G.parts.push({ x: mx, y: my, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, t: rand(0.2, 0.45), c: pick(['#9ae050', '#d8f0a0', '#4a7a20']), g: 120, glow: true }); }
    G.fx.push({ kind: 'ring', x: mx, y: my, r: 4, grow: 160, t: 0.22, max: 0.22, c: '#c8f070' });
    e.lean = 0.3 * e.face; sfx('fireball'); addShake(3, tt.ang);
    e.state = 'recover'; e.t = 0.8; e.cd = rand(1.2, 1.8);
  }

  function motherMiasma(e) { // 독기 분출: 몸 주위를 독으로 덮는다
    e.state = 'wind'; e.pat = 'miasma'; alertMark(e, 64, true); sfx('warn');
    G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 84, t: 0, dur: 1.1, owner: e, heavy: true,
      onFire: tt => {
        const P = G.player;
        if (!P.dead && inShape(tt, P.x, P.y, P.r)) poisonHit(e); // v2.50 독은 피해 없이 중독만
        G.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 10, t: 0.5, max: 0.5, c: '#9ae050', grow: 300 });
        G.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 8, t: 0.4, max: 0.4, c: '#d8f0a0', grow: 200 });
        for (let i = 0; i < 40; i++) { const aa = rand(0, TAU), sp = rand(40, 160); G.parts.push({ x: e.x, y: e.y - 8, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp * 0.6, t: rand(0.4, 0.9), c: pick(['#9ae050', '#4a7a20', '#c8d870', '#6a6a3a']), g: 0, glow: Math.random() < 0.4 }); }
        splat(e.x, e.y, 30, '50,60,20'); addShake(5); sfx('blast');
        e.state = 'recover'; e.t = 0.9; e.cd = rand(1.3, 1.9);
      } });
  }

  // v1.38 역병 어미: 몸통·소매 팔·다리를 따로 — 걷기(다리 번갈아·팔 흔들기·디딜 때 내려앉음) / 시체 끌어올리기: 두 팔로 배를 움켜쥐고 떨림
  //   독기: 두 팔을 벌려 치켜들며 몸이 부풂(몸만 칸 단위로) / 담즙: 몸을 뒤로 젖히며 팔을 뒤로 뺌
  function drawMother(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, F = flip ? -1 : 1, st = e.state, g = e.glow || 0;
    let sx = 1, sy = 1, tr = 0, rot = e.lean + (e.grogiT > 0 ? 0.25 * e.face : 0), bob = 0, lL = 0, lR = 0, aL = [0, 0], aR = [0, 0];
    if (st === 'chase') { const ph = Math.floor(e.walk * 0.9) % 4; if (ph === 0) { lL = -2; aR = [0, -2]; } else if (ph === 2) { lR = -2; aL = [0, -2]; } else bob = 2; }
    if (st === 'bilecharge') { const k = 1 - e.t / e.chargeMax; rot = -0.18 * e.face * k; aL = aR = [-2, -2]; bob = 2; if (k > 0.7) tr = Math.floor(time * 18) % 2 ? 2 : 0; }
    if (st === 'wind' && e.pat === 'brood') { aL = [4, 2]; aR = [-4, 2]; bob = 2; tr = g > 0.2 ? (Math.floor(time * 16) % 2 ? 2 : 0) : 0; }
    if (st === 'wind' && e.pat === 'miasma') { aL = [-2, -4]; aR = [2, -4]; sx = 1 + 0.1 * g; sy = 1 + 0.06 * g; }
    if (st === 'wind' && e.pat === 'bile') rot = -0.15 * e.face * g;
    drawShadow(e.x, e.y + 2, 12);
    if (e.state === 'wind' && e.pat === 'miasma' && !white) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = dRadial(ctx, e.x, e.y - 10, 0, e.x, e.y - 10, 30 + 50 * e.glow); gr.addColorStop(0, `rgba(150,220,80,${0.35 * e.glow})`); gr.addColorStop(1, 'rgba(150,220,80,0)'); ctx.fillStyle = gr.p(ctx); ctx.fillRect(e.x - 90, e.y - 100, 180, 180); ctx.restore(); }
    { const by0 = e.y + 2 + ya, by = by0 + bob, o = (m, dx, dy, ex) => drawSprite(m, 'mother', 2, e.x + tr + dx * F, dy, flip, Object.assign({ white, rot, alpha: al }, ex || {}));
      { const q = nmPose(e); if (st === 'chase') { q.sx = 1; q.sy = 1; } else { q.sx *= sx; q.sy *= sy; } if (st !== 'chase') q.rot = rot; drawNM(e, 'nMother', null, e.x + tr, by0, q, white, al); } // v2.44 새 정면 도트
      if (!white && al > 0.5) { // v1.52 배 속에서 무언가 꿈틀 · 맞은 직후 작은 손이 배를 밀고 나옴
        if (e._mf > 0 && e.flash <= 0) e.handUntil = time + 0.12; e._mf = e.flash;
        const bx = (e.x + tr) & ~1, bcy = (by0 - 10) & ~1;
        if (e.handUntil > time) { ctx.fillStyle = '#4a7a20'; ctx.fillRect(bx - 6, bcy + 4, 10, 2); ctx.fillStyle = '#c8b0a0';
          ['.w.w.', 'ww.ww', 'wwwww', '.www.'].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === 'w') ctx.fillRect(bx - 6 + i * 2, bcy - 4 + j * 2, 2, 2); }); }
        else { const B = [[0, 0], [2, 1], [1, 2], [-1, 1], [1, 0], [2, 2]][Math.floor(time * 6 + e.x) % 6], qx = bx + (B[0] - 1) * 2 * F, qy = bcy + (B[1] - 1) * 2;
          ctx.fillStyle = '#b8f070'; ctx.fillRect(qx, qy, 4, 4); ctx.fillStyle = '#4a7a20'; ctx.fillRect(qx - 2, qy + 2, 2, 2); ctx.fillRect(qx + 4, qy + 2, 2, 2); }
      } }
    if (!white) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.35 + 0.25 * Math.sin(time * 4) + (e.state === 'wind' ? 0.4 * e.glow : 0);
      const gr = dRadial(ctx, e.x, e.y - 8 + ya, 0, e.x, e.y - 8 + ya, 14); gr.addColorStop(0, `rgba(170,240,90,${pulse})`); gr.addColorStop(1, 'rgba(170,240,90,0)');
      ctx.fillStyle = gr.p(ctx); ctx.fillRect(e.x - 14, e.y - 22 + ya, 28, 28);
      ctx.restore();
    }
    if (e.state === 'bilecharge' && !white) {
      const k = 1 - e.t / e.chargeMax, mx = e.x + e.face * 1, my = e.y - 16 + ya;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rr = 4 + 12 * k, gr = dRadial(ctx, mx, my, 0, mx, my, rr);
      gr.addColorStop(0, `rgba(230,255,170,${0.6 + 0.4 * k})`); gr.addColorStop(0.5, `rgba(150,230,70,${0.5 * k + 0.2})`); gr.addColorStop(1, 'rgba(150,230,70,0)');
      ctx.fillStyle = gr.p(ctx); ctx.fillRect(mx - rr, my - rr, rr * 2, rr * 2);
      if (k > 0.75 && Math.floor(time * 20) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 3, 3); }
      ctx.restore();
    }
    if (e.grogiT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(Math.round(e.x + Math.cos(time * 6 + i * 2.1) * 16), Math.round(e.y - 38 + Math.sin(time * 6 + i * 2.1) * 3), 2, 2); }
  }


  // ================================================================ 초원 확장: 엘리트 2종 · 고블린 아처 · 독침 슬라임 · 소품
  // ================================================================ v0.95 챕터 2 기사단 엘리트
  // 판정 순간 무기가 이미 70% 내려와 있게 (엇박 금지)
  function slamBlade(e, to, side, dur = 0.06) { e.bladeAng += angDiff(to, e.bladeAng) * 0.7; startSwing(e, to, side, dur); }

  function eAtkFx(x, y, power, c) { addShake(4 + 4 * power); dust(x, y, 8 * power); debris(x, y, 10 * power); G.fx.push({ kind: 'ring', x, y, r: 6, t: 0.35, max: 0.35, c: c || '#e0d8c8', grow: 200 * power }); }

  // ---- 기사단 처형인: 처형 내려찍기 · 회전 베기 2연 · 사슬 갈고리(끌어당긴 뒤 곧바로 내려찍기)
  function execTick(e, dt) {
    const P = G.player;
    if (e.hook) { e.hook.t += dt; if (e.hook.t > e.hook.dur + (e.pull ? 0.45 : 0.15)) e.hook = null; }
    if (e.pull) { e.pull.t -= dt; const dd = dist(P, e); if (dd > 46 && !P.dead) { const k = Math.min(1, 560 * dt / dd); P.x += (e.x - P.x) * k; P.y += (e.y - P.y) * k; } if (e.pull.t <= 0) e.pull = null; }
    if (e.state === 'chase') e.vuln = 1;
  }

  function updateExec(e, dt, d, a, moveTo) {
    const P = G.player;
    if (d > 64) moveTo(a, e.spd * (d > 200 ? 1.3 : 1));
    if (e.cd > 0) return;
    e.face = Math.cos(a) > 0 ? 1 : -1;
    let pat = e.forceChop ? 'chop' : d < 95 ? wpick2([['chop', 4], ['spin', 2]]) : d < 170 ? wpick2([['spin', 2], ['chop', 1], ['hook', 2]]) : d < 330 ? 'hook' : null;
    if (!pat) return;
    if (pat === e.lastPat && pat !== 'chop') pat = 'chop';
    e.lastPat = pat; const fast = e.forceChop; e.forceChop = false;
    const side = e.face;
    if (pat === 'chop') { // 처형 내려찍기: 도끼를 등 뒤로 크게 치켜들었다가 앞으로 내리꽂음
      e.state = 'wind'; e.bladeTarget = a - side * 160 * DEG; e.lean = -0.2 * side; alertMark(e, 56, true); sfx('warn');
      G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 132, w: 40, t: 0, dur: fast ? 0.55 : 0.85, owner: e,
        onFire: tt => { if (e.dead) return; slamBlade(e, tt.ang + side * 25 * DEG, side); e.lean = 0.3 * side; hitShape(tt, e.atk * 1.4); sfx('heavy'); sfx('blast', 0.7);
          const ex = e.x + Math.cos(tt.ang) * 90, ey = e.y + Math.sin(tt.ang) * 70; eAtkFx(ex, ey, 1.2); crack(ex, ey); hitstop = Math.max(hitstop, 0.04);
          e.state = 'recover'; e.t = 1.0; e.vuln = 1.3; e.cd = rand(0.8, 1.3); G.nums.push({ x: e.x, y: e.y - 70, v: STR('monsters.ch2_citadel.updateExec_onFire.1'), t: 0.8, c: '#ffd34d', s: 1, txt: true }); } });
    } else if (pat === 'spin') { // 회전 베기 2연: 원 경고 → 한 바퀴 → 짧은 원 경고 → 한 바퀴
      e.state = 'wind'; e.bladeTarget = a + Math.PI; e.lean = -0.25 * side; alertMark(e, 56, true); sfx('warn');
      const spin = (mul) => tt => { if (e.dead) return; startSwing(e, e.bladeAng + side * (TAU - 0.01), side, 0.26); hitShape(tt, e.atk * mul); sfx('whoosh'); sfx('heavy', 0.8); eAtkFx(e.x, e.y, 0.8);
        G.fx.push({ kind: 'arcwave', x: e.x, y: e.y - 8, ang: 0, arc: TAU, r0: 20, r1: tt.r + 10, t: 0.28, max: 0.28, c: '230,220,210' }); };
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 86, t: 0, dur: 0.8, owner: e, onFire: tt => { spin(0.9)(tt); if (e.dead) return;
        G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 86, t: 0, dur: 0.38, owner: e, onFire: spin(0.9) }); e.state = 'recover'; e.t = 0.38 + 0.75; e.cd = rand(0.9, 1.4); } });
    } else { // 사슬 갈고리: 가는 선 경고 → 갈고리를 던져 맞으면 끌어당기고 곧바로 내려찍기
      e.state = 'wind'; e.lean = -0.15 * side; e.bladeTarget = restAng(e); alertMark(e, 56); sfx('warn', 0.8);
      G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 320, w: 16, t: 0, dur: 0.65, owner: e, thin: true,
        onFire: tt => { if (e.dead) return; e.hook = { ang: tt.ang, t: 0, dur: 0.2, len: 320, hit: false }; sfx('whoosh');
          if (!P.dead && inShape(tt, P.x, P.y, P.r)) { const hp0 = P.hp; hurtPlayer(e.atk * 0.5, e); if (P.hp < hp0) { e.hook.hit = true; e.pull = { t: 0.42 }; G.nums.push({ x: P.x, y: P.y - 40, v: STR('monsters.ch2_citadel.updateExec_onFire.2'), t: 0.8, c: '#ff8a5a', s: 1, txt: true }); } }
          e.state = 'recover'; e.t = e.hook.hit ? 0.45 : 0.75; e.cd = e.hook.hit ? 0 : rand(1.0, 1.5); e.forceChop = e.hook.hit; } });
    }
  }

  Object.assign(MAPS, {"exLegL": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....kkkk............", "....kBBk............", "...kBBBk............", "...kkkkk............"], "exLegR": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", ".........kkkk.......", ".........kBBk.......", ".........kBBBk......", ".........kkkkk......"], "exBody": [",.....kkkkkk.......,", ".....kHHHHHHk.......", "....kHhhhhhhHk......", "....kHhhhhhhHk......", "....kHhkehkehk......", "....kHhhhhhhHk......", "....kHHhhhhHHk......", "...kkHHHHHHHHkk.....", "..kHHHssssssHHHk....", ".kHHsssssssssHHk....", ".kHsssbssssbssHk....", "..kssssbssbssssk....", "..kssssssbbssssk....", "...kAAAAAAAAAAk.....", "...kAaaaaaaaaAk.....", "...kAarraaaaaAk.....", "...kAaaaaraaaAk.....", "....kkkkrkkkkk......", "....................", "....................", "....................", "...................."], "moArmL": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", ".k..................", ".k..................", "kHkkk...............", "kHksk...............", "kkksk...............", "..ksk...............", "..kbk...............", "..k.k...............", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "...................."], "moArmR": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "..................k.", "..................k.", "...............kkkHk", "...............kskHk", "................kskk", "................ksk.", "................kbk.", "................k.k.", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "...................."], "moLegL": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "...kkkkk............", "....kSSk............", "...kSSSk............", "...kkkkk............"], "moLegR": [",..................,", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "....................", "............kkkkk...", "............kSSk....", "............kSSSk...", "............kkkkk..."], "moBody": [",.....kkkkkkkk.....,", ".....kHHhhhhHHk.....", "....kHhhhhhhhhHk....", "...kHhhhSSSSShhHk...", "...kHhSsssssssShk...", "...kHhssessseshHk...", "...kHhsssssssssHk...", "..kHHhsSsmmmsSsHHk..", "..kHHkhSsmmmsSkHHk..", "..kHkkkksssskkkkHk..", "..kkkSSSkkkkSSSkkk..", ".....kssSssSssk.....", ".....kssvvvvssk.....", "......ksvVVVvsk.....", "......ksvVVVVsk.....", "......ksvvVVvsk.....", "......kSsvvvsSk.....", ".....krRrRrRrRk.....", "....krRrRrRrRrRk....", "...krRrRrRrRrRrRk...", "...kkkkkRrRrkkkkk...", "........kkkk........", "....................", "....................", "...................."]});
 // v1.38 처형인·역병 어미 부위 분리 (첫 줄 양끝 ',' = 투명 기준점)
  // v1.38 처형인: 몸통·다리를 따로 — 걷기 4장면(다리 번갈아·디딜 때 내려앉음), 준비 때 칸 단위로 웅크림(누르기 제거), 회전 베기 때 다리를 벌려 버팀
  function drawExec(e, ya, al) { // v2.44 새 정면 도트: 도끼는 손에서
    const white = e.flash > 0, st = e.state, o = nmPose(e), f = e.face;
    if (st === 'wind') { const k = Math.min(1, e.glow / 0.6); o.dx = -2 * f * k; o.sy = 1 - 0.1 * k; o.sx = 1 + 0.08 * k; o.rot = -0.16 * f * k; }
    if (e.sw) { o.dx = 3 * f; o.sx = 1.1; o.sy = 0.92; o.rot = 0.2 * f; }
    const by = e.y + 2 + ya, X = e.x + o.dx, shY = by - 16 + o.bob, fx = X + f * 8;
    const held = !e.sw && (st === 'chase' || st === 'recover' && !e.hook), bl = BLADES.headsman; // 평소엔 도끼 자루를 어깨에 걸쳐 멘다
    const hx = held ? X + f * NM_HAND : fx + Math.cos(e.bladeAng) * 8, hy = held ? by - 7 + o.bob : shY + Math.sin(e.bladeAng) * 8, behind = !e.sw && Math.cos(e.bladeAng) * f < -0.2;
    drawShadow(e.x, e.y + 2, 12);
    if (behind) drawBlade(bl, hx, hy, e.bladeAng, al, white);
    enemyTrail(e, e.trail, hx, hy, 14, bl.reach, '230,220,210', true);
    drawNM(e, 'nExec', null, e.x, by, o, white, al);
    if (!behind) drawBlade(bl, hx, hy, e.bladeAng, al, white);
    if (e.hook) { // 사슬: 2px 고리 마디 + 갈고리
      const H2 = e.hook, k = H2.hit && e.pull ? Math.max(0, dist(G.player, e) / H2.len) : Math.min(1, H2.t / H2.dur) * (H2.t > H2.dur ? Math.max(0, 1 - (H2.t - H2.dur) / 0.15) : 1), L = H2.len * k, ux = Math.cos(H2.ang), uy = Math.sin(H2.ang);
      for (let i = 0; i < L; i += 4) { const x = Math.round(fx + ux * i) & ~1, y = Math.round(shY + uy * i) & ~1; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 1, y - 1, 4, 4); ctx.fillStyle = i % 8 ? '#5a5e68' : '#9aa0ac'; ctx.fillRect(x, y, 2, 2); }
      const tx = Math.round(fx + ux * L) & ~1, ty = Math.round(shY + uy * L) & ~1; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(tx - 3, ty - 3, 8, 8); ctx.fillStyle = '#c8ccd4'; ctx.fillRect(tx - 1, ty - 1, 4, 4); ctx.fillRect(tx + Math.round(-uy * 4) - 1, ty + Math.round(ux * 4) - 1, 2, 2);
    }
    if (e.grogiT > 0) { for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(Math.round(e.x + Math.cos(time * 6 + i * 2.1) * 14), Math.round(by - 38 + Math.sin(time * 6 + i * 2.1) * 3), 2, 2); } }
  }


  const isEliteT = t => t === 'panda' || t === 'reaper' || t === 'weasel' || t === 'shrewA' || t === 'shrewB' || t === 'gbrute' || t === 'boar' || t === 'mother' || t === 'urg' || t === 'troll' || t === 'exec' || t === 'mordred' || t === 'queen';

  const isElite = e => isEliteT(e.type);

  const ELITE_NAMES = { weasel: STR('monsters.ch2_citadel.ELITE_NAMES.weasel'), shrewA: STR('monsters.ch2_citadel.ELITE_NAMES.shrewA'), shrewB: STR('monsters.ch2_citadel.ELITE_NAMES.shrewB'), shrews: STR('monsters.ch2_citadel.ELITE_NAMES.shrews'), reaper: STR('monsters.ch2_citadel.ELITE_NAMES.reaper'), panda: STR('monsters.ch2_citadel.ELITE_NAMES.panda'), gbrute: STR('monsters.ch2_citadel.ELITE_NAMES.gbrute'), boar: STR('monsters.ch2_citadel.ELITE_NAMES.boar'), mother: STR('monsters.ch2_citadel.ELITE_NAMES.mother'), exec: STR('monsters.ch2_citadel.ELITE_NAMES.exec'), urg: STR('monsters.ch2_citadel.ELITE_NAMES.urg'), troll: STR('monsters.ch2_citadel.ELITE_NAMES.troll') };

  const eliteName = e => ELITE_NAMES[e.type];

  const ELITE_TOP = { gbrute: 34, boar: 30, mother: 38, exec: 38 };
 // v2.44 새 도트 키 // 머리 위 (이름표·HP 막대 높이)
  const SEMI_T = new Set(['ocharge', 'otroll', 'ogrip']), isSemi = e => SEMI_T.has(e.type);

  const INVADER_T = new Set(['panda', 'reaper', 'shrewA', 'shrewB', 'weasel']);


'use strict';

// 잿빛 왕관 원정대 — 49_pups.js : v3.23 2장 사냥개 → 갈색 강아지 · 3장 전투 늑대 → 회색 강아지
// 등장인물이 수인이라 너무 사실적이던 개 도트를 머리를 키운 덜 사실적인 비율로. 너무 귀엽지 않게 주둥이 · 붉은 눈은 남기고 (이빨은 그리지 않음),
// 명암은 기존 몬스터처럼 어두운 윤곽 + 채도 낮은 3단 (등 밝게 · 배 어둡게). 갈색 사냥개는 가시 목줄, 회색 늑대는 쫑긋한 귀 · 가죽 끈 · 뼈 장식
(() => {
  // v3.23 사용자 수정 도트 (사냥개 · 늑대)
  const DOG = [
    '...........kkkk.....',
    '..........kDDLLkk...',
    '.........kDDDLLddk..',
    '..k......kDDDddddk..',
    '.kdk.....kDDdddEedk.',
    '.kdk.....kLdddddddkk',
    '..kdk....kLdddddLLLk',
    '..kdkkkkkkDddddLLLE.',
    '..kdLLLLLDDddddkkk..',
    '..kdLLddddDDrgrgk...',
    '..kddddddddDDDdk....',
    '..kDDkkkDDkkkDDk....',
    '..kDDk.kDDk.kDDk....',
    '...kDDk.kDDk.kDDk...',
    '...kkkk.kkkk.kkkk...',
  ];
  const WOLF = [
    '...........k...k....',
    '..........kdk.kLk...',
    '..........kddkdLdk..',
    '..........kdddddddk.',
    '.k.......kLddddEedk.',
    'kLk......kLdddddddkk',
    'kLLk.....kLddddmmmmk',
    '.kdLk...kkDdddmmmmE.',
    '..kdLkkkkDDddmmkkk..',
    '..kdLLLLDDDddmmk....',
    '..kdLddddDDcbcbk....',
    '..kddddddddDDDdk....',
    '..kddk.kddk.kDDk....',
    '..kDDk.kDDk.kDDk....',
    '...kDDk.kDDk.kDDk...',
    '...kkkk.kkkk.kkkk...',
  ];
  // 걸음: 다리 칸만 바꿈 (대각선 한 쌍씩 들어 올림)
  // 걸음: 사용자 도트의 다리(비스듬히 내딛은 모양)와, 다리를 곧게 모은 모양을 번갈아
  const straight = M => { const R = M.slice(), n = R.length; R[n - 2] = R[n - 3]; R[n - 1] = R[n - 3].replace(/[dDL]/g, 'k'); return R; };
  MAPS.nDog = DOG; MAPS.nDogW1 = straight(DOG); MAPS.nDogW3 = DOG;
  MAPS.nWolf = WOLF; MAPS.nWolfW1 = straight(WOLF); MAPS.nWolfW3 = WOLF;
  // 기존 몬스터와 같은 결: 아주 어두운 윤곽 · 채도 낮은 3단 명암(등은 밝게 · 배는 어둡게) · 붉게 빛나는 눈
  PAL.nDog = { k: '#100c0c', d: '#8e6448', D: '#5c3e2c', L: '#b88e6e', /* v3.23 어두운 성채 바닥에서 보이게 두 단계 밝게 */  E: '#1a1010', e: '#ff3b2c', n: '#1a1010', r: '#7a1a22', g: '#b89040' };
  PAL.nWolf = { k: '#0a080c', d: '#5a5664', D: '#36323e', L: '#8a8694', m: '#b4b0bc', E: '#1a1010', e: '#ff3a20', n: '#1a1010', c: '#5a3a22', b: '#d8d0b8' };
})();

;
