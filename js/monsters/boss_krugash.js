'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/boss_krugash.js — v4.26 코드 재분류 (옛 town.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 보스: 붉은 엄니 대족장 크루가쉬
  function spawnKrugash() {
    const P0 = G.player, b = makeEnemy('orc', clamp(P0.x, A.x0 + 90, A.x1 - 90), clamp(P0.y - 220, A.y0 + 60, A.y1 - 60));
    const S = STG();
    Object.assign(b, { type: 'boss', kind: 'krugash', r: 30, hp: 4200 * S.hpMul, maxHp: 4200 * S.hpMul, atk: 27 * S.atkMul, def: 90, spd: 46, kbRes: 0, grogiMax: 120,
      stage: 1, state: 'idle', cd: 1.6, summonT: 22, rise: 0.8, armorMul: 1, huntT: 11 });
    orcSetup(b, 'krugash'); b.semiName = null;
    G.boss = b; G.enemies.push(b);
    dust(b.x, b.y, 36); debris(b.x, b.y, 24);
    G.fx.push({ kind: 'skybeam', x: b.x, y: b.y, w: 70, c: '255,90,40', t: 0.7, max: 0.7 });
    bossRoar(b, '#ff5030');
  }

  function krugashStage(b) {
    const pct = b.hp / b.maxHp;
    if (b.stage === 1 && pct <= 0.7) {
      b.stage = 2; banner(STR('monsters.boss_krugash.krugashStage.1'), STR('monsters.boss_krugash.krugashStage.2')); bossRoar(b, '#ff4030'); cancelTele(b); b.steps = null; b.dash = null; b.air = null; b.z = 0; b.state = 'recover'; b.t = 1.0;
      const cs = [[A.x0 + 90, A.y0 + 80], [A.x1 - 90, A.y0 + 80], [A.x0 + 90, A.y1 - 70], [A.x1 - 90, A.y1 - 70]].sort((p, q) => Math.hypot(q[0] - b.x, q[1] - b.y) - Math.hypot(p[0] - b.x, p[1] - b.y)).slice(0, 2);
      for (const [x, y] of cs) {
        const dm = { x, y, hp: 5, max: 5, boss: true, beatT: rand(0.6, 1.2), drop: 0.55 }; G.drums.push(dm);
        G.fx.push({ kind: 'skybeam', x, y, w: 26, t: 0.7, max: 0.7, c: '255,60,30' });
        G.obs.push({ c: true, x, y: y - 4, r: 14, t: 'drum' });
        const m = makeEnemy('otroll', x + (x < CX ? 40 : -40), y + 12); G.enemies.push(m);
      }
      const R = G.dun.cur; G.nav = buildNav(G.obs); if (R) R.nav = G.nav;
      b.armorMul = 0.6;
    }
    if (b.stage === 2 && pct <= 0.35) {
      b.stage = 3; banner(STR('monsters.boss_krugash.krugashStage.3'), STR('monsters.boss_krugash.krugashStage.4')); squeezeStart(b); // v2.40 중앙으로 끌려가고 하늘에서 방책이 떨어짐 · 소환된 적은 모두 쓰러짐 bossRoar(b, '#ff2020'); cancelTele(b); b.steps = null; b.dash = null; b.air = null; b.z = 0; b.state = 'recover'; b.t = 0.8;
      for (const dm of G.drums) if (dm.boss && !dm.broken) { dm.broken = true; debris(dm.x, dm.y - 14, 24); dust(dm.x, dm.y, 14); }
      b.armorMul = 1; b.spd *= 1.25; b.frenzy = true; sfx('blast');
    }
  }

  // ================================================================ v2.40 크루가쉬 3단계: 불붙은 말뚝 방책이 하늘에서 떨어져 투기장이 좁아진다 (전투가 끝날 때까지) · v2.56 원형(타원)으로
  const SQZ = { kx: 0.56, ky: 0.62, drop: 1.1, fall: 0.28, up: 0.9 };
 // 떨어지는 데 걸리는 시간 · 말뚝 하나가 떨어지는 시간 · 끝나고 사라지는 시간
  function squeezeStart(b) {
    const R = G.dun.cur, P = G.player, cx = Math.round((A.x0 + A.x1) / 4) * 2, cy = Math.round((A.y0 + A.y1) / 4) * 2, hw = Math.round((A.x1 - A.x0) * SQZ.kx / 4) * 2, hh = Math.round((A.y1 - A.y0) * SQZ.ky / 4) * 2;
    // 소환된 적은 모두 쓰러진다
    for (const e of G.enemies) if (!e.dead && e !== b && e.type !== 'boss' && !isDummy(e)) killEnemy(e, true);
    G.tele = G.tele.filter(t => t.shape !== 'spawn'); G.spawning = 0;
    // 플레이어와 크루가쉬를 투기장 한가운데로 (서로 마주 보게)
    const tp = (o, x, y) => { G.fx.push({ kind: 'ring', x: o.x, y: o.y, r: 6, t: 0.45, max: 0.45, c: '#ff4030', grow: 120 }); dust(o.x, o.y, 10); o.x = x; o.y = y; G.fx.push({ kind: 'ring', x, y, r: 6, t: 0.45, max: 0.45, c: '#ff4030', grow: 120 }); dust(x, y, 14); };
    if (!P.dead) { tp(P, cx, cy + 56); P.kx = P.ky = 0; P.thrown = null; P.grab = null; P.lift = 0; P.vx = P.vy = 0; }
    if (b) { tp(b, cx, cy - 46); b.air = null; b.dash = null; b.steps = null; b.z = 0; }
    G.sqz = { R, t: 0, out: false, outT: 0, c: { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }, e: { cx, cy, rx: Math.round(hw * 1.12 / 2) * 2, ry: Math.round(hh * 1.12 / 2) * 2 }, land: 0 }; // v2.56 원형(타원) 투기장
    flashT = 0.12; flashColor = '#ff3020'; sfx('roar', 0.7);
  }

  function squeezeTick(dt) {
    const Z = G.sqz; if (!Z) return; if (G.dun.cur !== Z.R) { G.sqz = null; return; }
    Z.t += dt; if (Z.out) { Z.outT += dt; if (Z.outT > SQZ.up + 0.3) { G.sqz = null; return; } return; }
    // 말뚝이 떨어지는 소리·흙먼지 (떨어지는 동안 일정 간격)
    const landed = Math.floor(clamp((Z.t - SQZ.fall) / SQZ.drop, 0, 1) * 16);
    const E = Z.e, onE = q => ({ x: E.cx + Math.cos(q) * E.rx, y: E.cy + Math.sin(q) * E.ry });
    while (Z.land < landed) { Z.land++; sfx('blast', 1.4 + Math.random() * 0.3); addShake(2); const p = onE(Math.random() * Math.PI * 2); dust(p.x, p.y, 10); debris(p.x, p.y, 4); }
    const P = G.player, pad = 8;
    const inE = (o, r, m) => { const ax = E.rx - r - m, ay = E.ry - r - m, dx = (o.x - E.cx) / ax, dy = (o.y - E.cy) / ay, d = Math.hypot(dx, dy); if (d > 1) { o.x = E.cx + dx / d * ax; o.y = E.cy + dy / d * ay; } }; // v2.56 타원 안으로
    if (!P.dead) inE(P, P.r, pad);
    for (const e2 of G.enemies) if (!e2.dead && e2.type !== 'flag') { const r = e2.r || 8; inE(e2, r, pad);
      if (e2.air) { const q = { x: e2.air.x1, y: e2.air.y1 }; inE(q, r, pad); e2.air.x1 = q.x; e2.air.y1 = q.y; } }
    const inside = q => ((q.x - E.cx) / (E.rx - 2)) ** 2 + ((q.y - E.cy + 4) / (E.ry + 2)) ** 2 < 1; // 방책은 탄을 막는다
    for (const q of G.eproj) if (!inside(q)) debris(q.x, q.y, 3);
    G.eproj = G.eproj.filter(inside); G.proj = G.proj.filter(inside); G.mproj = G.mproj.filter(inside);
    for (const l of G.loot) inE(l, 6, 8);
  }

  // 방책 말뚝 (2px 칸): 뾰족한 끝, 나뭇결, 끝에서 깜빡이는 잉걸
  function sqzStake(v, lit) { return art('sqzStake' + v + lit, () => { const [c, g] = mkCanvas(10, 26), P2 = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const tip = 2 + (v % 3) * 2; P2(0, tip + 2, 10, 24 - tip, '#0b0806'); P2(2, tip, 6, 4, '#0b0806'); P2(4, tip - 2, 2, 2, '#0b0806');
    P2(2, tip + 2, 6, 22 - tip, v % 2 ? '#6a4426' : '#5a3a20'); P2(2, tip + 2, 2, 22 - tip, '#8a5c34'); P2(6, tip + 2, 2, 22 - tip, '#3e2614'); P2(4, tip, 2, 2, '#8a5c34');
    P2(2, 16 + (v % 2) * 2, 6, 2, '#2a1a0e'); P2(2, 22, 6, 2, '#2a1a0e');
    if (lit) { P2(4, tip - 2, 2, 2, lit === 1 ? '#ffd34d' : '#ff7a2a'); P2(2, tip, 2, 2, '#ff5a1a'); P2(6, tip + 2, 2, 2, '#a3222a'); }
    return c; }); }

  let SQZ_PAT = null, SQZ_PAT2 = null;

  function drawSqueeze() { // v2.56 방책이 투기장 둘레를 따라 원형(타원)으로 떨어진다
    const Z = G.sqz; if (!Z || G.dun.cur !== Z.R) return; const E = Z.e;
    const jit = ord => { const v = Math.sin(ord * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    // 말뚝: 안쪽 줄 + 바깥 줄(엇갈려 두껍게). 위에서부터 시계 방향으로 한 바퀴 돌며 차례로 떨어짐
    const per = Math.PI * (3 * (E.rx + E.ry) - Math.sqrt((3 * E.rx + E.ry) * (E.rx + 3 * E.ry))), N = Math.max(24, Math.round(per / 10));
    const delay = ord => ((ord % N) / N) * SQZ.drop * 0.8 + jit(ord) * SQZ.drop * 0.2;
    const fallY = ord => { // 말뚝이 하늘에서 떨어진 정도 (2px 칸 단위). null이면 아직 안 보임
      if (Z.out) { const k = clamp((Z.outT - jit(ord + 7) * 0.3) / SQZ.up, 0, 1); return k >= 1 ? null : -Math.round(k * k * 260 / 2) * 2; }
      const k = clamp((Z.t - delay(ord)) / SQZ.fall, 0, 1); return k <= 0 ? null : -Math.round((1 - k) * (1 - k) * 260 / 2) * 2; };
    const shown = Z.out ? 1 - clamp(Z.outT / SQZ.up, 0, 1) : clamp(Z.t / (SQZ.drop + SQZ.fall), 0, 1); // 바깥 어둠
    if (!SQZ_PAT) { const [pc, pg] = mkCanvas(4, 4); pg.fillStyle = '#0b0604'; pg.fillRect(0, 0, 2, 2); SQZ_PAT = ctx.createPattern(pc, 'repeat'); } // 바깥은 약한 망점으로만 어둡게
    if (!SQZ_PAT2) { const [pc, pg] = mkCanvas(4, 4); pg.fillStyle = '#0b0604'; pg.fillRect(0, 0, 2, 2); pg.fillRect(2, 2, 2, 2); SQZ_PAT2 = ctx.createPattern(pc, 'repeat'); }
    if (shown > 0.5) { // 타원 바깥을 2px 줄 단위로 어둡게 (곡선도 칸 단위 계단)
      const X0 = A.x0 - 80, Y0 = A.y0 - 40, X1 = A.x1 + 80, Y1 = A.y1 + 40, top = E.cy - E.ry, bot = E.cy + E.ry;
      // v3.20 바깥은 반반 체크 망점으로 한 단계 진하게 (발도르 「칠흑의 장막」의 완전한 검정과 구분) · 방책 안쪽 가장자리 띠는 약한 망점
      ctx.fillStyle = SQZ_PAT2; ctx.fillRect(X0, Y0, X1 - X0, top - Y0); ctx.fillRect(X0, bot, X1 - X0, Y1 - bot);
      for (let y = top; y < bot; y += 2) { const k = (y + 1 - E.cy) / E.ry, hw = Math.round(E.rx * Math.sqrt(Math.max(0, 1 - k * k)) / 2) * 2;
        ctx.fillStyle = SQZ_PAT2; ctx.fillRect(X0, y, E.cx - hw - X0, 2); ctx.fillRect(E.cx + hw, y, X1 - E.cx - hw, 2);
        ctx.fillStyle = SQZ_PAT; const bw = Math.min(hw, 12); ctx.fillRect(E.cx - hw, y, bw, 2); ctx.fillRect(E.cx + hw - bw, y, bw, 2); }
    }
  }

  // v2.57 말뚝은 캐릭터와 함께 깊이 정렬 — 아래쪽 줄은 캐릭터 앞, 위쪽 줄은 뒤 (맵 하단 울타리 규칙)
  function sqzEnts(ents) {
    const Z = G.sqz; if (!Z || G.dun.cur !== Z.R) return; const E = Z.e;
    const jit = ord => { const v = Math.sin(ord * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    const per = Math.PI * (3 * (E.rx + E.ry) - Math.sqrt((3 * E.rx + E.ry) * (E.rx + 3 * E.ry))), N = Math.max(24, Math.round(per / 10));
    const delay = ord => ((ord % N) / N) * SQZ.drop * 0.8 + jit(ord) * SQZ.drop * 0.2;
    const fallY = ord => {
      if (Z.out) { const k = clamp((Z.outT - jit(ord + 7) * 0.3) / SQZ.up, 0, 1); return k >= 1 ? null : -Math.round(k * k * 260 / 2) * 2; }
      const k = clamp((Z.t - delay(ord)) / SQZ.fall, 0, 1); return k <= 0 ? null : -Math.round((1 - k) * (1 - k) * 260 / 2) * 2; };
    const fl = i => (Math.floor(time * 6 + i * 1.7) % 5 === 0 ? 1 : 2);
    for (let i = 0; i < N; i++) for (let ring = 0; ring < 2; ring++) {
      const ord = i + ring * N, oy = fallY(ord); if (oy == null) continue;
      const q = -Math.PI / 2 + (i + ring * 0.5) / N * Math.PI * 2, rr = ring ? 8 : 0;
      const x = Math.round((E.cx + Math.cos(q) * (E.rx + rr) - 5) / 2) * 2, by = Math.round((E.cy + Math.sin(q) * (E.ry + rr * 0.6)) / 2) * 2;
      const img = sqzStake((i * 2 + ring) % 6, !ring && i % 3 === 0 ? fl(i) : 0);
      ents.push({ y: by - 1, d: () => { if (oy < -6) dshRect(ctx, x + 2, by, 6, 2, 0.5); ctx.drawImage(img, x, by - 24 + oy); } }); }
  }

  function updateKrugash(b, dt) {
    const P = G.player;
    b.flash = Math.max(0, b.flash - dt); b.rise = Math.max(0, b.rise - dt); b.lean *= Math.pow(0.02, dt);
    orcTick(b, dt);
    if (b.air) airTick(b, dt);
    if (b.grogiT > 0) { b.grogiT -= dt; b.steps = null; b.dash = null; b.state = 'grogi'; armTo(b, 95); if (b.grogiT <= 0) { b.state = 'idle'; b.cd = 0.8; } return; }
    krugashStage(b);
    if (b.spikeQ && b.spikeQ.length) { // 솟아오르는 가시: 플레이어와 자기편 오크 모두 찌른다
      for (const q of b.spikeQ) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true;
        G.fx.push({ kind: 'rockspike', x: q.x, y: q.y, t: 1.05, max: 1.05, v: (Math.random() * 4) | 0, fl: Math.random() < 0.5, sd: Math.random() * 1000 }); dust(q.x, q.y, 7); for (let i = 0; i < 3; i++) G.parts.push({ x: q.x + rand(-8, 8), y: q.y - 4, vx: rand(-60, 60), vy: -rand(90, 170), t: 0.5, c: pick(['#7a5e48', '#a88a6a', '#4a3628']), g: 420 });
        if (!P.dead && Math.hypot(P.x - q.x, (P.y - q.y) / 0.85) < 20 + P.r) hurtPlayer(b.atk * 0.75, b);
        for (const e of G.enemies) if (!e.dead && e !== b && Math.hypot(e.x - q.x, e.y - q.y) < 20 + (e.r || 8)) krugHitAlly(e, b.atk * 0.75, b);
        if (Math.random() < 0.35) { addShake(2); sfx('hit', 0.7); } } }
      b.spikeQ = b.spikeQ.filter(q => !q.done);
    }
    b.t -= dt; b.cd -= dt; b.summonT -= dt; if (b.stage === 3) b.huntT -= dt;
    if (P.dead) return;
    if (b.state === 'seq') { runSeq(b, dt); return; }
    if (b.state === 'recover') { if (b.t <= 0) { b.state = 'idle'; b.vuln = 1; } return; }
    if (b.state === 'grabbing') return;
    b.state = 'idle'; b.vuln = 1;
    const d = dist(b, P), a = angTo(b, P), fr = b.frenzy ? 0.8 : 1;
    if (d > 115) {
      const ang = steer(b, a), sp = b.spd * (d > 220 ? 1.5 : 1); // v0.88: 멀면 성큼성큼 좁혀 온다
      b.x += Math.cos(ang) * sp * dt; b.y += Math.sin(ang) * sp * dt; b.walk += dt * sp / 9; faceTo(b, a);
      b.x = clamp(b.x, A.x0 + b.r, A.x1 - b.r); b.y = clamp(b.y, A.y0 + b.r, A.y1 - b.r); solveObs(b, b.r, true);
      const st = Math.floor(b.walk / 3); if (st !== b.lastStep) { b.lastStep = st; addShake(1.2); sfx('step', 0.45); }
    }
    if (b.summonT <= 0 && b.stage !== 3) { // v2.40 3단계부터는 소환 없음 (1:1 결투)
      b.summonT = 25; faceTo(b, a);
      b.summonN = (b.summonN || 0) + 1;
      const beasts = b.summonN % 2 === 0; // 짝수 번째는 맹수 우리를 연다
      oSeq(b, [[0, () => { oSwing(b, -120, 0.3); glowFor(b, 0.6); }], [0.6, () => { bossRoar(b, '#ff6040');
        if (beasts) { banner(STR('monsters.boss_krugash.updateKrugash.1'), STR('monsters.boss_krugash.updateKrugash.2')); const gate = { x: DOOR.n.x, y: A.y0 + 30 }; for (let i = 0; i < (b.stage === 3 ? 4 : 3); i++) queueSpawn('wolf', { x: gate.x + (i - 1.5) * 26, y: gate.y + rand(0, 16) }); }
        else { for (let i = 0; i < 3; i++) queueSpawn('orc'); if (b.stage === 3) { queueSpawn('slave'); queueSpawn('slave'); } } }]], 0.8, 0.8);
      return;
    }
    if (d > 220) b.cd -= dt * 0.6; // v0.88: 멀면 다음 패턴(접근기)을 빨리 꺼낸다
    if (b.cd > 0) return;
    faceTo(b, a);
    const near = d < 145, S2 = b.stage >= 2, S3 = b.stage === 3;
    // 3페이즈 고유 패턴: 추적하는 3연속 처형 타격. 매 타격 직전에 위치를 고정해
    // 플레이어가 계속 움직이면 피할 수 있지만, 한곳에 머무르면 연속으로 몰린다.
    if (S3 && b.huntT <= 0) {
      b.huntT = 19; b.cd = 0;
      oSeq(b, [[0, () => { banner(STR('monsters.boss_krugash.updateKrugash.3'), STR('monsters.boss_krugash.updateKrugash.4')); bossRoar(b, '#ff2020'); armTo(b, -145); glowFor(b, 1.1); sfx('warn', 1.2); }],
        [0.55, () => { const x = clamp(P.x, A.x0 + 58, A.x1 - 58), y = clamp(P.y, A.y0 + 58, A.y1 - 58); G.tele.push({ shape: 'circle', x, y, r: 54, t: 0, dur: 0.78, owner: b, heavy: true, onFire: tt => { if (!P.dead && inShape(tt, P.x, P.y, P.r)) hurtPlayer(b.atk * 0.9, b); debris(tt.x, tt.y, 18); addShake(7); sfx('blast', 0.8); } }); }],
        [0.82, () => { const x = clamp(P.x, A.x0 + 58, A.x1 - 58), y = clamp(P.y, A.y0 + 58, A.y1 - 58); G.tele.push({ shape: 'circle', x, y, r: 54, t: 0, dur: 0.78, owner: b, heavy: true, onFire: tt => { if (!P.dead && inShape(tt, P.x, P.y, P.r)) hurtPlayer(b.atk * 0.9, b); debris(tt.x, tt.y, 18); addShake(7); sfx('blast', 0.8); } }); }],
        [0.82, () => { const x = clamp(P.x, A.x0 + 58, A.x1 - 58), y = clamp(P.y, A.y0 + 58, A.y1 - 58); G.tele.push({ shape: 'circle', x, y, r: 54, t: 0, dur: 0.78, owner: b, heavy: true, onFire: tt => { if (!P.dead && inShape(tt, P.x, P.y, P.r)) hurtPlayer(b.atk * 0.9, b); debris(tt.x, tt.y, 18); addShake(7); sfx('blast', 0.8); } }); }],
        [0.9, null]], 0.8, 0.7);
      return;
    }
    // v0.70: 돌진 비중을 줄이고 투기장 가시 함정 추가, 같은 패턴 연속 금지
    // v0.88: 멀리서는 돌진·도약으로 붙는 패턴 위주, 제자리 패턴(가시·바위)은 가끔만. 가까우면 근접 연타 위주
    const inPlace = b.lastPat === 'spikes' || b.lastPat === 'boulder' ? 0.3 : 1; // 제자리 패턴 직후엔 또 제자리 패턴이 잘 안 나온다
    let pat = S3 ? (near ? wpick2([['grab', 3], ['frenzy', 2], ['chop', 3], ['stomp', 1], ['spikes', 0.5]]) : wpick2([['leap', 3], ['charge', 3], ['boulder', 0.7 * inPlace], ['spikes', 0.7 * inPlace]]))
      : S2 ? (near ? wpick2([['chop', 4], ['stomp', 2], ['grab', 1], ['spikes', 0.5]]) : wpick2([['charge', 3], ['leap', 2], ['boulder', 0.8 * inPlace], ['spikes', 0.7 * inPlace]]))
      : (near ? wpick2([['chop', 5], ['stomp', 2], ['spikes', 0.5]]) : wpick2([['charge', 3], ['leap', 1.5], ['spikes', 0.8 * inPlace]]));
    if (pat === b.lastPat && pat !== 'chop') pat = near ? 'chop' : (pat === 'charge' ? 'leap' : 'charge');
    b.lastPat = pat;
    const chop = (mul, reach, arc, up) => () => { const q = b.lockA == null ? angTo(b, P) : b.lockA; faceTo(b, q); oSlam(b, up ? -40 : 70, 0.12); oCone(b, q, reach, arc, b.atk * mul, { w: 6, step: 10, dust: 12 }); addShake(6, q); if (!up) krugImpact(b.x + Math.cos(q) * reach * 0.7, b.y + Math.sin(q) * reach * 0.55, 0.9); else { hitstop = Math.max(hitstop, 0.03); for (let i = 0; i < 12; i++) { const a = q + rand(-0.8, 0.8); G.parts.push({ x: b.x + Math.cos(a) * reach * 0.6, y: b.y - 20 + Math.sin(a) * reach * 0.4, vx: Math.cos(a) * 200, vy: Math.sin(a) * 120 - 60, t: 0.35, c: pick(['#ffd070', '#ff8040']), g: 200, glow: true }); } } };
    if (pat === 'walk') { b.cd = 0.6; return; }
    if (pat === 'spikes') { // 투기장 가시 함정 (v0.73): 방향마다 경고선 하나 → 대도끼를 내려찍으면 안쪽부터 가시가 차례로 솟는다
      const n = S3 ? 8 : S2 ? 6 : 4, a0 = S2 ? angTo(b, P) : (Math.random() < 0.5 ? 0 : Math.PI / 4), wd = 0.85 * fr;
      oSeq(b, [[0, () => { oSwing(b, -150, 0.3); glowFor(b, 0.7); b.lean = -0.2 * b.face; sfx('growl', 0.6); alertMark(b, b.tall + 8, true);
          for (let i = 0; i < n; i++) { const q = a0 + i / n * TAU, pts = []; for (let k = 0; k < 8; k++) { const x = b.x + Math.cos(q) * (44 + k * 32), y = b.y + Math.sin(q) * (44 + k * 32) * 0.85; if (x < A.x0 + 10 || x > A.x1 - 10 || y < A.y0 + 10 || y > A.y1 - 10) break; pts.push({ x, y }); }
            if (!pts.length) continue; const last = pts[pts.length - 1], L = Math.hypot(last.x - b.x, last.y - b.y) + 14;
            G.tele.push({ shape: 'line', x: b.x, y: b.y, ang: Math.atan2(last.y - b.y, last.x - b.x), len: L, w: 30, t: 0, dur: wd, owner: b, quiet: true, ff: false });
            pts.forEach((pt, k) => (b.spikeQ = b.spikeQ || []).push({ x: pt.x, y: pt.y, t: wd + k * 0.07 })); } }],
        [wd, () => { oSlam(b, 75, 0.1); b.lean = 0.25 * b.face; krugImpact(b.x + b.face * 34, b.y, 1.1); sfx('blast', 0.6); }], [0.8, null]], 0.7, rand(1.2, 1.7) * fr);
      return;
    }
    if (pat === 'chop') {
      // v0.89: 2·3타에도 바닥 전조. 3타는 다시 조준
      const c1 = chop(1, 126, 110);
      const steps = [[0, () => { b.lockA = angTo(b, P); G.tele.push({ shape: 'cone', x: b.x, y: b.y, ang: b.lockA, r: 126, arc: 110 * DEG, t: 0, dur: 0.6 * fr, owner: b, heavy: true }); oSwing(b, -150, 0.3); glowFor(b, 0.6); b.lean = -0.15 * b.face; }],
        [0.6 * fr, () => { c1(); oCt(b, b.lockA, 130, 150, 0.3, { heavy: true }); }], [0.3, chop(0.8, 130, 150, true)]];
      if (S2) steps.push([0.35, () => { b.lockA = angTo(b, P); faceTo(b, b.lockA); oCt(b, b.lockA, 128, 110, 0.38 * fr, { heavy: true }); oSwing(b, -150, 0.22); glowFor(b, 0.35); }], [0.38 * fr, chop(1.1, 128, 110)]);
      steps.push([0.25, null]);
      oSeq(b, steps, 0.9 * fr, rand(0.8, 1.3) * fr);
    } else if (pat === 'stomp') {
      const steps = [[0, () => { G.tele.push({ shape: 'circle', x: b.x, y: b.y, r: 164, t: 0, dur: 0.7 * fr, owner: b, heavy: true }); b.lean = -0.25 * b.face; b.crouch = 0.6; sfx('growl', 0.6); glowFor(b, 0.7); }], [0.7 * fr, () => { b.lean = 0.2 * b.face; b.crouch = 0; addShock(b, b.x, b.y, 164, 600, b.atk * 0.8); sfx('blast', 0.7); krugImpact(b.x, b.y, 1.4); if (S3) oRt(b, b.x, b.y, 200, 0.35, { heavy: true }); }]];
      if (S3) steps.push([0.35, () => { b.lean = 0.2 * b.face; addShock(b, b.x, b.y, 200, 620, b.atk * 0.6); sfx('blast', 0.8); krugImpact(b.x, b.y, 1.0); }]);
      steps.push([0.3, null]);
      oSeq(b, steps, 0.7, rand(1.0, 1.5) * fr);
    } else if (pat === 'charge') { // 휘두르며 돌진 (v0.73): 도끼를 뒤로 젖혔다가 달리면서 좌우로 크게 휘두르고, 끝에 내려찍는다
      const sweep = (k) => () => { if (!b.dash) return; const q = b.lockA, up = k % 2 === 1; oSlam(b, up ? -140 : 80, 0.12); oCone(b, q, 96, 150, b.atk * 0.7, { w: 6, step: 0, dust: 10 }); addShake(4, q); b.lean = (up ? -0.1 : 0.25) * b.face; };
      const steps = [[0, () => { b.lockA = a; G.tele.push({ shape: 'line', x: b.x, y: b.y, ang: a, len: 700, w: 60, t: 0, dur: 0.8, owner: b }); alertMark(b, b.tall + 8, true); sfx('roar', 0.8); oSwing(b, -165, 0.4); b.lean = -0.2 * b.face; }],
        [0.8, () => { b.dash = { ang: b.lockA, sp: 400, t: 1.6, dmg: b.atk * 0.8, kb: 360, plow: true, onWall: () => { b.dash = null; addShake(10, b.lockA); krugImpact(b.x + Math.cos(b.lockA) * 30, b.y + Math.sin(b.lockA) * 20, 1.2); banner2(b, '쿵!'); } }; sfx('whoosh', 0.6); }]];
      for (let k = 0; k < 5; k++) steps.push([k === 0 ? 0.12 : 0.3, sweep(k)]);
      steps.push([0.25, () => { b.dash = null; const q = angTo(b, P); faceTo(b, q); oSwing(b, -160, 0.2); glowFor(b, 0.4); b.tl = oCt(b, q, 130, 120, 0.4, { heavy: true, follow: true }); }],
        [0.4, () => { const q = tAng(b.tl, angTo(b, P)); faceTo(b, q); oSlam(b, 80, 0.1); oCone(b, q, 130, 120, b.atk * 1.2, { w: 6, step: 14, dust: 14 }); krugImpact(b.x + Math.cos(q) * 90, b.y + Math.sin(q) * 70, 1.3); b.vuln = 1.3; }],
        [0.7, () => { b.vuln = 1; }]);
      oSeq(b, steps, 0.6, rand(1.6, 2.2) * fr);
    } else if (pat === 'boulder') {
      oSeq(b, [[0, () => { b.rockHold = true; armTo(b, -100); glowFor(b, 0.9); sfx('growl', 0.5); dust(b.x, b.y, 10); }],
        [0.9 * fr, () => {
          b.rockHold = false; oSwing(b, 40, 0.12);
          const tx = clamp(P.x, A.x0 + 12, A.x1 - 12), ty = clamp(P.y, A.y0 + 12, A.y1 - 12), dur = 1.1;
          G.fx.push({ kind: 'lob', x0: b.x, y0: b.y - b.tall, gy0: b.y, x1: tx, y1: ty, h: 110, d0: 0.5, t: dur, max: dur, rock: true, owner: b });
          G.tele.push({ shape: 'circle', x: tx, y: ty, r: 46, t: 0, dur, owner: b, onFire: tt => {
            const P2 = G.player; if (!P2.dead && inShape(tt, P2.x, P2.y, P2.r)) hurtPlayer(b.atk * 1.1, b);
            debris(tt.x, tt.y, 26); addShake(8); sfx('blast');
            for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + rand(-0.15, 0.15); G.eproj.push({ x: tt.x, y: tt.y, ang: q, sp: 170, r: 4, dmg: b.atk * 0.45, t: 0.9, hist: [], kind: 'rock' }); }
          } });
        }]], 0.7, rand(1.2, 1.8) * fr);
    } else if (pat === 'leap') {
      const land = () => { krugImpact(b.x, b.y, 1.5); sigHit(() => oCircle(b, 76, b.atk * 1.2, '#ffc090')); addShock(b, b.x, b.y, 136, 290, b.atk * 0.6); debris(b.x, b.y, 26); addShake(10); sfx('blast'); oSlam(b, 80, 0.1); };
      const jump = (dur, h, tr) => () => { oRt(b, P.x, P.y, 76, dur, { heavy: true, pin: true }); leapTo(b, dur, h, tr, land); };
      oSeq(b, [[0, () => { b.crouch = 0.4; alertMark(b, b.tall + 8, true); armTo(b, -135); }], [0.4, jump(0.95, 260, 0.6)],
        [1.15, () => { b.crouch = 0.3; armTo(b, -135); }], [0.32, jump(0.85, 220, 0.5)], [1.05, null]], 0.9, rand(1.3, 1.8));
    } else if (pat === 'grab') {
      oSeq(b, [[0, () => { armTo(b, -40); b.spread = 0.5; glowFor(b, 0.5); alertMark(b, b.tall + 8, true); sfx('growl', 0.6); b.tl = oLt(b, a, 140, 40, 0.5, { heavy: true, follow: true }); }],
        [0.5, () => { b.spread = 0; b.dash = { ang: tAng(b.tl, angTo(b, P)), sp: 330, t: 0.3, grab: { dur: 1.45, need: 6, dmg: b.atk * 1.1, kind: 'slam' } }; armTo(b, 0); }],
        [0.4, () => { if (b.state !== 'seq') return 'stop'; }]], 1.0, rand(1.2, 1.6));
    } else if (pat === 'frenzy') {
      const steps = [[0, () => { oSwing(b, -140, 0.2); glowFor(b, 0.3); }]];
      for (let i = 0; i < 5; i++) steps.push([i === 0 ? 0.3 : 0.28, () => { const q = angTo(b, P); faceTo(b, q); b.tl = oCt(b, q, 120, 120, 0.24, { heavy: true }); }], [0.24, () => { const q = tAng(b.tl, angTo(b, P)); faceTo(b, q); const up = i % 2 === 1; oSlam(b, up ? -120 : 70, 0.1); sigHit(() => oCone(b, q, 120, 120, b.atk * 0.7, { w: 5, step: 8, dust: 8 })); addShake(4, q); }]);
      steps.push([0.3, () => { b.steps = null; b.state = 'recover'; b.t = 2.0; b.vuln = 1.3; armTo(b, 90); banner2(b, STR('monsters.boss_krugash.updateKrugash.5')); return 'stop'; }]);
      oSeq(b, steps, 2.0, 0.8);
    }
  }
