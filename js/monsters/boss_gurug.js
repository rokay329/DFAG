'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/boss_gurug.js — v4.26 코드 재분류 (옛 world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 점액왕 구루그
  function spawnSlimeKing() {
    const P0 = G.player, S = STG(), b = makeEnemy('ghoul', clamp(P0.x, A.x0 + 80, A.x1 - 80), clamp(P0.y - 170, A.y0 + 50, A.y1 - 50));
    Object.assign(b, { type: 'boss', kind: 'slimeking', r: 22, hp: 2400 * S.hpMul, maxHp: 2400 * S.hpMul, atk: 15 * S.atkMul, def: 50, spd: 40, kbRes: 0, grogiMax: 90,
      stage: 1, state: 'idle', cd: 1.6, shield: false, summonT: 4, nextPat: 0, blade: null, rise: 0.8, z: 0, squash: 0, rollA: 0 });
    G.boss = b; G.enemies.push(b);
    dust(b.x, b.y, 30); splat(b.x, b.y, 40, '60,120,30');
    G.fx.push({ kind: 'skybeam', x: b.x, y: b.y, w: 60, c: '140,230,90', t: 0.7, max: 0.7 });
    bossRoar(b, '#8fe060');
  }

  function slimeKingStage(b) {
    const pct = b.hp / b.maxHp;
    if (b.stage === 1 && pct <= 0.65) { b.stage = 2; banner(STR('monsters.boss_gurug.slimeKingStage.1'), STR('monsters.boss_gurug.slimeKingStage.2')); bossRoar(b, '#8fe060'); cancelTele(b); b.state = 'idle'; b.cd = 0.6; b.z = 0; b.summonT = 0; }
    if (b.stage === 2 && pct <= 0.3) { b.stage = 3; banner(STR('monsters.boss_gurug.slimeKingStage.3'), STR('monsters.boss_gurug.slimeKingStage.4')); bossRoar(b, '#ff60b0'); cancelTele(b); b.state = 'idle'; b.cd = 0.6; b.z = 0; b.spd *= 1.3; }
  }

  function updateSlimeKing(b, dt) {
    const P = G.player;
    // 말캉함 (v0.87): 세로 늘어남(jy)과 기울기(jl)를 감쇠 스프링으로 — 맞거나 착지하면 출렁, 움직이면 윗부분이 늦게 따라온다
    { const z = b.z || 0, T = b.grogiT > 0 ? -0.2 : b.squash > 0 ? -0.24 * Math.min(1, b.squash / 0.3) : z > 4 ? 0.2 : b.state === 'roll' ? -0.1 : 0;
      if (b.flash > (b._pf || 0) + 0.01) { b.jyv = (b.jyv || 0) - 3.2 - Math.random() * 1.5; b.jlv = (b.jlv || 0) + Math.sign(b.x - P.x || 1) * (1.6 + Math.random()); } b._pf = b.flash;
      if ((b._pz || 0) > 4 && z <= 4) b.jyv = (b.jyv || 0) - 4.5; b._pz = z;
      if (b.squash > (b._psq || 0) + 0.05) b.jyv = (b.jyv || 0) - 3; b._psq = b.squash;
      const st = Math.min(dt, 1 / 30); b.jyv = (b.jyv || 0) + (-170 * ((b.jy || 0) - T) - 7 * (b.jyv || 0)) * st; b.jy = clamp((b.jy || 0) + b.jyv * st, -0.42, 0.42);
      const mvx = (b.x - (b._px == null ? b.x : b._px)) / Math.max(dt, 1e-3); b._px = b.x;
      b.jlv = (b.jlv || 0) + (-110 * ((b.jl || 0) - clamp(-mvx / 900, -0.25, 0.25)) - 6 * (b.jlv || 0)) * st; b.jl = clamp((b.jl || 0) + b.jlv * st, -0.35, 0.35); }
    b.flash = Math.max(0, b.flash - dt); b.rise = Math.max(0, b.rise - dt); b.squash = Math.max(0, b.squash - dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(0.001, dt); b.vy *= Math.pow(0.001, dt);
    b.glow = 0;
    for (const t of G.tele) if (t.owner === b && t.shape !== 'spawn') b.glow = Math.max(b.glow, t.t / t.dur);
    if (Math.random() < 0.4) G.parts.push({ x: b.x + rand(-20, 20), y: b.y - rand(0, 8) - b.z, vx: 0, vy: rand(10, 30), t: 0.5, c: pick(['#5aa032', '#2e6a20']), g: 80, floor: b.y + 2 });
    G.bossTime -= dt;
    if (G.bossTime <= 0 && !b.wipe) {
      b.wipe = true; cancelTele(b); banner(STR('monsters.boss_gurug.updateSlimeKing.1'), STR('monsters.boss_gurug.updateSlimeKing.2'));
      sfx('roar'); G.tele.push({ shape: 'circle', x: CX, y: CY, r: 700, t: 0, dur: 2.0, owner: b, heavy: true, onFire: () => { hurtPlayer(9999, b, true); flashT = 0.3; flashColor = '#ffffff'; } });
    }
    if (b.grogiT > 0) { b.grogiT -= dt; b.z = Math.max(0, b.z - dt * 300); if (b.grogiT <= 0) { b.state = 'idle'; b.cd = 0.8; } return; }
    if (b.state === 'wind') return;
    if (P.dead) return;
    const enr = b.stage === 3, d = dist(b, P), a = angTo(b, P);
    if (b.state === 'idle' && Math.abs(Math.cos(a)) > 0.2) b.face = Math.cos(a) > 0 ? 1 : -1;
    if (b.stage >= 2 && b.state === 'idle') {
      b.summonT -= dt;
      if (b.summonT <= 0) {
        b.summonT = enr ? 14 : 18;
        if (G.enemies.filter(e => !e.dead && e.type === 'slime').length < 6) {
          for (let i = 0; i < 3; i++) {
            const pt = { x: clamp(b.x + rand(-100, 100), A.x0 + 30, A.x1 - 30), y: clamp(b.y + rand(-50, 70), A.y0 + 30, A.y1 - 30) };
            G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: 10, t: 0, dur: 0.8, owner: b, onFire: () => { G.enemies.push(makeEnemy('slime', pt.x, pt.y)); burst(pt.x, pt.y - 6, '#7ac843', 10); } });
          }
          b.state = 'cast'; b.t = 0.9; b.squash = 0.3; sfx('warn');
          for (let i = 0; i < 16; i++) { const aa = rand(0, TAU), sp = rand(60, 160); G.parts.push({ x: b.x, y: b.y - 20, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp * 0.6 - 60, t: rand(0.4, 0.8), c: pick(['#62b03a', '#b8f080']), g: 280, floor: b.y + rand(-10, 20) }); }
          return;
        }
      }
    }
    if (b.state === 'cast' || b.state === 'recover') { b.t -= dt; if (b.t <= 0) { b.state = 'idle'; b.cd = enr ? 0.35 : 0.75; } return; }
    if (b.state === 'jump') {
      b.jt += dt;
      if (b.jt < 0) { b.squash = Math.max(b.squash, 0.3); return; } // 웅크림
      const k = Math.min(1, b.jt / b.jdur), kk = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      b.x = b.jx0 + (b.jtx - b.jx0) * kk; b.y = b.jy0 + (b.jty - b.jy0) * kk;
      b.z = Math.sin(k * Math.PI) * 90;
      return;
    }
    if (b.state === 'roll') {
      const sp = enr ? 430 : 370;
      b.x += Math.cos(b.lockAng) * sp * dt; b.y += Math.sin(b.lockAng) * sp * dt; b.dashLeft -= sp * dt; b.rollA += dt * 18 * b.face;
      if (Math.random() < 0.9) splat(b.x + rand(-10, 10), b.y + rand(-3, 3), 3, '60,120,30');
      if (Math.random() < 0.6) dust(b.x, b.y, 1);
      if (!b.hitPlayer && dist(b, P) < b.r + P.r + 4) { b.hitPlayer = true; hurtPlayer(b.atk * 1.15, b); }
      if (b.dashLeft <= 0 || b.x < A.x0 + b.r || b.x > A.x1 - b.r || b.y < A.y0 + b.r || b.y > A.y1 - b.r || dashBlocked(b)) {
        solveObs(b, b.r); b.x = clamp(b.x, A.x0 + b.r, A.x1 - b.r); b.y = clamp(b.y, A.y0 + b.r, A.y1 - b.r);
        b.state = 'recover'; b.t = enr ? 0.6 : 0.95; b.squash = 0.3; addShake(7, b.lockAng); sfx('blast');
        G.fx.push({ kind: 'ring', x: b.x, y: b.y, r: 10, t: 0.4, max: 0.4, c: '#b8f080', grow: 240 });
        if (b.stage >= 2) kingBurst(b, 6);
      }
      return;
    }
    // idle: 출렁이며 다가온다. 멀면 더 빨리 좁혀 오고 다음 패턴도 빨리 고른다 (v0.88)
    const far = d > 200;
    if (d > 80) { const sp = b.spd * (far ? 1.6 : 1); b.x += Math.cos(a) * sp * dt; b.y += Math.sin(a) * sp * dt; b.walk += dt * (far ? 6 : 4); }
    b.cd -= dt * (far ? 1.6 : 1);
    if (b.cd > 0) return;
    // v0.88: 거리별 가중치 — 멀면 도약·구르기로 붙고, 제자리 산성 뱉기는 가끔만. 뱉기는 연속 금지
    let pat = far ? wpick2([['jump', 5], ['roll', 4], ['spit', b.lastPat === 'spit' ? 0 : 1.2]])
      : d > 90 ? wpick2([['jump', 3], ['roll', 3], ['spit', b.lastPat === 'spit' ? 0 : 1.5]])
      : wpick2([['jump', 4], ['roll', 2]]);
    b.lastPat = pat;
    if (pat === 'jump') kingJump(b, enr ? 3 : b.stage >= 2 ? 2 : 1, 0.45);
    else if (pat === 'spit') kingSpit(b, a);
    else kingRoll(b, a);
  }

  function kingJump(b, n, crouch) {
    const P = G.player;
    b.jumpsLeft = n - 1; b.state = 'jump'; b.jt = -crouch; b.jdur = 0.85;
    b.jx0 = b.x; b.jy0 = b.y; b.jtx = clamp(P.x, A.x0 + 30, A.x1 - 30); b.jty = clamp(P.y, A.y0 + 30, A.y1 - 30);
    if (Math.abs(b.jtx - b.x) > 4) b.face = b.jtx > b.x ? 1 : -1;
    alertMark(b, 70, true); sfx('warn');
    G.tele.push({ shape: 'circle', x: b.jtx, y: b.jty, r: 72, t: 0, dur: crouch + b.jdur, owner: b, heavy: true, onFire: tt => kingLand(b, tt) });
  }

  function kingLand(b, tt) {
    b.x = tt.x; b.y = tt.y; b.z = 0; b.squash = 0.35;
    sigHit(() => hitShape(tt, b.atk * 1.2)); // v1.50 점액왕 도약 착지도 대표 패턴
    G.fx.push({ kind: 'ring', x: b.x, y: b.y, r: 10, t: 0.45, max: 0.45, c: '#b8f080', grow: 300 });
    G.fx.push({ kind: 'ring', x: b.x, y: b.y, r: 6, t: 0.3, max: 0.3, c: '#ffffff', grow: 200 });
    for (let i = 0; i < 6; i++) G.fx.push({ kind: 'arcwave', x: b.x, y: b.y, ang: i / 6 * TAU + rand(-0.2, 0.2), arc: 40 * DEG, r0: 12, r1: 80, t: 0.3, max: 0.3, c: '150,230,90' });
    for (let i = 0; i < 30; i++) { const aa = rand(0, TAU), sp = rand(60, 220); G.parts.push({ x: b.x, y: b.y - 6, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp * 0.6 - 60, t: rand(0.4, 0.8), c: pick(['#62b03a', '#b8f080', '#3a7a26']), g: 300, floor: b.y + rand(-8, 14) }); }
    splat(b.x, b.y, 50, '60,120,30'); dust(b.x, b.y, 20); crack(b.x, b.y);
    addShake(10); sfx('blast'); flashT = 0.05; flashColor = '#b8f080';
    if (b.stage >= 2) kingBurst(b, 8);
    if (b.jumpsLeft > 0) { const left = b.jumpsLeft; kingJump(b, left, 0.3); b.jumpsLeft = left - 1; }
    else { b.state = 'recover'; b.t = b.stage === 3 ? 0.7 : 1.1; }
  }

  function kingBurst(b, n) { // 사방으로 점액 덩어리
    for (let i = 0; i < n; i++) { const aa = i / n * TAU + rand(-0.1, 0.1); G.eproj.push({ x: b.x + Math.cos(aa) * 20, y: b.y + Math.sin(aa) * 14, ang: aa, sp: 150, r: 5, dmg: b.atk * 0.6, t: 1.6, hist: [], kind: 'acid' }); }
  }

  function kingSpit(b, a) {
    const n = b.stage >= 2 ? 7 : 5, spread = 0.85;
    b.state = 'wind'; b.squash = 0.4; alertMark(b, 70, true); sfx('warn');
    G.tele.push({ shape: 'cone', x: b.x, y: b.y, ang: a, arc: spread * 2 + 0.25, r: 150, t: 0, dur: 0.8, owner: b, follow: true,
      onFire: tt => {
        for (let k = 0; k < (b.stage === 3 ? 2 : 1); k++) for (let i = 0; i < n; i++) {
          const ang = tt.ang + (i - (n - 1) / 2) * (spread * 2 / (n - 1)) + k * 0.12;
          G.eproj.push({ x: b.x + Math.cos(ang) * 22, y: b.y + Math.sin(ang) * 14, ang, sp: 190 - k * 40, r: 6, dmg: b.atk * 0.8, t: 2.4, hist: [], kind: 'acid' });
        }
        b.squash = 0.3; sfx('whoosh'); sfx('fireball'); addShake(3, tt.ang);
        b.state = 'recover'; b.t = 0.7;
      } });
  }

  function kingRoll(b, a) {
    b.state = 'wind'; b.lockAng = a; b.face = Math.cos(a) > 0 ? 1 : -1; b.squash = 0.4; alertMark(b, 70, true); sfx('warn');
    G.tele.push({ shape: 'line', x: b.x, y: b.y, ang: a, len: 320, w: 46, t: 0, dur: 0.95, owner: b, heavy: true,
      onFire: () => { b.state = 'roll'; b.dashLeft = 320; b.hitPlayer = false; sfx('whoosh'); dust(b.x, b.y, 12); } });
  }

  let CROWN_G = null;

  // v2.93 점액왕: 눈 없이 삼킨 해골이 얼굴 자리에서 둥둥 떠다님 · 몸속 넓적다리뼈 · 갈비뼈 · 아래쪽 빛 띠 (왼쪽 위 반사광 없음)
  const SK_BONE = { w: '#e0d8c4', W: '#a49c88', s: '#24301c' };

  let SK_ART = null;
 // gOutline · fromRows는 05_dungeon.js에 있어서 처음 그릴 때 만든다
  const skArt = () => SK_ART || (SK_ART = { // 플레이어 캐릭터와 같은 2등신: 큰 해골 · 작은 늑골 · 짧은 팔 · 작은 골반
    skull: gOutline(fromRows(["..wwwwww..", ".wwwwwwwwW", "wwwwwwwwwW", "wssswwsssW", "wssswwsssW", "wwwwsswwwW", ".WwwwwwwW.", "..wswswW.."]), 's'),
    skullO: gOutline(fromRows(["..wwwwww..", ".wwwwwwwwW", "wwwwwwwwwW", "wssswwsssW", "wssswwsssW", "wwwwsswwwW", ".WwwwwwwW.", "..........", "..wswswW.."]), 's'), // 턱이 벌어짐
    rib: gOutline(fromRows([".wwwW.", "w.ww.W", ".wwwW.", "..wW.."]), 's'),
    armL: gOutline(fromRows(["..w", ".wW", "ww.", "w.w"]), 's'),
    armL2: gOutline(fromRows(["..w", "ww.", "w..", ".ww"]), 's'), // 팔이 다른 각도로 휘청
    pelvis: gOutline(fromRows(["wwwwwW", "w....W"]), 's'),
  });

  const flipG = g => g.map(r => r.slice().reverse());

  // 점액 속에 잠긴 색: 뼈 · 안구 색을 점액 색 쪽으로 섞는다 (점액 색마다 한 번만)
  const SK_TINT = {};

  const skTint = (pal, C, t) => { const k = C.m + t + Object.values(pal).join(); if (SK_TINT[k]) return SK_TINT[k];
    const hx = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), m = hx(C.m), o = {};
    for (const q in pal) { const c = hx(pal[q]); o[q] = '#' + c.map((x, i) => Math.round(x + (m[i] - x) * t).toString(16).padStart(2, '0')).join(''); }
    return (SK_TINT[k] = o); };

  let SK_EYEBALL_G = null;

  Object.defineProperty(window, 'SK_EYEBALL', { configurable: true, get: () => SK_EYEBALL_G || (SK_EYEBALL_G = gOutline(fromRows(['.wwww.', 'wwwwwW', 'wwwwwW', 'rwwwwW', 'wrwwWW', '.WWWW.']), 's')) });
 // 안구 6칸 (둥근 흰자 · 그늘 · 핏줄)
  const SK_DRIFT = [[0, 0], [2, 0], [4, -2], [4, -4], [2, -4], [0, -4], [-2, -2], [-2, 0]];
 // 해골이 떠도는 길 (2px 칸)
  function drawSlimeKing(e, ya, al) {
    const C = SLIME_COL[e.stage === 3 ? 'kingR' : 'king'], white = e.flash > 0, z = e.z || 0;
    // 스프링 값으로 늘어나고(세로) 그만큼 퍼지며(가로, 부피 유지) — 시간은 초당 6장면, 크기는 가로 4px · 세로 2px 단위
    const tq = Math.floor(time * 6) / 6;
    let sy = 1 + (e.jy || 0) + Math.sin(tq * 4) * 0.04, sx = 1 / Math.sqrt(Math.max(0.3, sy)) * (1 + Math.max(0, -(e.jy || 0)) * 0.35);
    const GG = typeof GRG !== 'undefined' && GRG.ph(e); // v3.84 그로기: 웅덩이처럼 퍼짐 → 부르르 떨다가 뿅 부풀며 회복
    if (GG) { const h = GG.hold, pop = GG.rec > 0.7 ? Math.sin((GG.rec - 0.7) / 0.3 * Math.PI) * 0.28 : 0, qv = GG.rec > 0 && GG.rec <= 0.7 ? (Math.floor(time * 20) % 2 ? 0.07 : -0.07) : 0;
      sy = 1 - 0.42 * h + pop + (GG.br ? 0.04 : 0); sx = 1 + 0.42 * h - pop * 0.5 + qv; }
    const W0 = 64, H0 = 50, cx = Math.round(e.x) & ~1, by = Math.round(e.y + 2 + ya - z) & ~1;
    sx = Math.round(W0 * sx / 4) * 4 / W0; sy = Math.round(H0 * sy / 2) * 2 / H0;
    drawShadow(e.x, e.y + 2, 30 * (1 - Math.min(0.55, z / 200)));
    if (e.glow > 0 && !white) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = dRadial(ctx, cx, by - 24, 0, cx, by - 24, 50); gr.addColorStop(0, `rgba(160,255,90,${0.4 * e.glow})`); gr.addColorStop(1, 'rgba(160,255,90,0)'); ctx.fillStyle = gr.p(ctx); ctx.fillRect(cx - 50, by - 74, 100, 100); ctx.restore(); }
    drawBlob(cx, by, W0 * sx, H0 * sy, C, { white, noShine: true, alpha: 0.86 * al, jelly: { lean: Math.round(((e.jl || 0) + Math.sin(tq * 2.6) * 0.05) * 50) / 50, wave: 0.05 + Math.min(0.08, Math.abs(e.jyv || 0) * 0.012), ph: e.x * 0.01, t: tq } });
    const lx = (e.jl || 0) * H0 * sy * 0.5; // 이후 장식은 기울기 따라 옮긴다
    if (white) return;
    const h = H0 * sy, w = W0 * sx;
    // 몸속 유골 (반쯤 비침, 칸 단위로 천천히 떠돎): 얼굴 자리의 해골 · 아래쪽 넓적다리뼈 · 갈비뼈 조각
    ctx.save(); ctx.globalAlpha = 0.6 * al;
    // 해골 · 늑골 · 양팔뼈가 한 몸처럼 둥둥 떠다니며(초당 3칸), 턱이 딱딱거리고 팔이 제각각 휘청인다 — 기괴하게
    const A = skArt();
    // 뼈마다 2px씩 떨어져 있고, 저마다 다른 박자로 떠돈다 (해골 · 늑골 · 골반은 떠도는 길의 다른 칸, 팔은 따로 휘청)
    const fx = (Math.round(cx + e.face * 4 + lx * 0.62) & ~1) - 12, fy = Math.round(by - h * 0.88) & ~1, st = Math.floor(time * 3), N = SK_DRIFT.length;
    const at = (ph, half) => { const d = SK_DRIFT[(st + ph) % N]; return half ? [Math.round(d[0] / 4) * 2, Math.round(d[1] / 4) * 2] : d; };
    const dS = at(0), dR = at(3, true), dP = at(6, true), dAL = at(1, true), dAR = at(5, true);
    const jaw = Math.floor(time * 3.5) % 3 === 0, swL = Math.floor(time * 2.4) % 2, swR = Math.floor(time * 1.9 + 0.5) % 2;
    const BP = skTint(SK_BONE, C, 0.32); ctx.globalAlpha = 0.8 * al;
    gPaint(ctx, A.pelvis, BP, fx + 4 + dP[0] * e.face, fy + 36 + dP[1]);
    gPaint(ctx, swL ? A.armL2 : A.armL, BP, fx - 8 + dAL[0] * e.face, fy + 22 + dAL[1] + (swL ? 2 : 0));
    gPaint(ctx, flipG(swR ? A.armL2 : A.armL), BP, fx + 22 + dAR[0] * e.face, fy + 22 + dAR[1] + (swR ? 2 : 0));
    gPaint(ctx, A.rib, BP, fx + 4 + dR[0] * e.face, fy + 22 + dR[1]);
    gPaint(ctx, jaw ? A.skullO : A.skull, BP, fx + dS[0] * e.face, fy + dS[1]);
    // 점액 너머로 보이게: 몸속 물체 위로 점액 결(반투명 가로 띠)이 천천히 흘러내림
    ctx.globalAlpha = 0.32 * al; ctx.fillStyle = C.m;
    for (let k = 0; k < 7; k++) { const yy = (Math.round(by - h * 0.9) & ~1) + ((k * 8 + Math.floor(time * 3) * 2) % 56), t = (yy - (by - h)) / h; if (t <= 0.12 || t >= 0.9) continue; // 몸 모양(drawBlob과 같은 식) 안쪽으로만
      const hw = Math.round(w * 0.5 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, 2))) * 0.8 / 2) * 2; ctx.fillRect(cx - hw + (lx * (1 - t) & ~1), yy, hw * 2, k % 2 ? 2 : 4); }
    ctx.globalAlpha = 0.6 * al;
    // 떠다니는 안구 둘 (점액 결보다 앞, 잘 보이게): 흰자 · 핏줄, 눈동자는 플레이어 쪽을 칸 단위로 바라봄 (뼈와 엇박자)
    { const P0 = G && G.player, lk = P0 ? [Math.sign(Math.round((P0.x - e.x) / 40)), Math.sign(Math.round((P0.y - (by - h * 0.5)) / 40))] : [e.face, 0];
      for (const [ox, oy, ph] of [[-16, 0.68, 2], [8, 0.5, 7]]) { const d = SK_DRIFT[(Math.floor(time * 2) + ph) % SK_DRIFT.length], X = (cx + ox + d[1] + lx * 0.5) & ~1, Y = (Math.round(by - h * oy) & ~1) + d[0];
        const a0 = ctx.globalAlpha; ctx.globalAlpha = 0.92 * al;
        const EP = skTint({ w: '#f0ece0', W: '#c8c0b0', r: '#c03030', s: '#24301c', i: '#c83a30', I: '#6a1414', p: '#0c0606' }, C, 0.12);
        gPaint(ctx, SK_EYEBALL, EP, X, Y);
        const L = GG && GG.hold > 0.3 ? [Math.round(Math.cos(time * 8 + ph)), Math.round(Math.sin(time * 8 + ph))] : lk; // 그로기: 눈알이 빙글빙글
        const ix = X + 6 + L[0] * 2, iy = Y + 4 + (GG && GG.hold > 0.3 ? L[1] * 2 : 0); // 홍채 3칸(가장자리 짙게) · 가운데 동공 · 왼쪽 위 흰 반사점
        ctx.fillStyle = EP.I; ctx.fillRect(ix, iy, 6, 6); ctx.fillStyle = EP.i; ctx.fillRect(ix, iy, 6, 4); ctx.fillStyle = EP.p; ctx.fillRect(ix + 2, iy + 2, 2, 2);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(ix, iy, 2, 2);
        ctx.globalAlpha = a0; } }
    if (e.state === 'roll') { ctx.fillStyle = C.l; for (let i = 0; i < 3; i++) { const aa = e.rollA + i * 2.1; ctx.fillRect(Math.round(cx + Math.cos(aa) * 20) & ~1, Math.round(by - h / 2 + Math.sin(aa) * 14) & ~1, 4, 4); } }
    ctx.restore();
    // 부글거림: 바닥에서 기포가 칸 단위로 떠올라(초당 6칸) 위에서 톡 터진다 — 작은 점 기포와 속이 빈 동그라미 기포
    ctx.save(); ctx.globalAlpha = 0.9 * al; ctx.fillStyle = C.l;
    const BUB = [[-22, 0, 1], [-8, 7, 0], [6, 3, 1], [18, 11, 0], [-14, 15, 0], [12, 18, 1]];
    for (const [ox, ph, big] of BUB) {
      const len = Math.round(h * 0.75 / 2), k = (Math.floor(time * 6) + ph * 3) % (len + 3), bx = (cx + ox + lx * 0.5) & ~1, yy = (by - 6 - k * 2) & ~1;
      if (k >= len) { if (k === len) { ctx.fillRect(bx - 4, yy + 2, 2, 2); ctx.fillRect(bx + 4, yy + 2, 2, 2); ctx.fillRect(bx, yy - 2, 2, 2); } continue; } // 터짐
      if (big && k > 3) { ctx.fillRect(bx, yy - 2, 2, 2); ctx.fillRect(bx - 2, yy, 2, 2); ctx.fillRect(bx + 2, yy, 2, 2); ctx.fillRect(bx, yy + 2, 2, 2); }
      else ctx.fillRect(bx, yy, 2, 2);
    }
    ctx.restore();
    // 오른쪽 위 밝은 광원: 몸 가장자리를 따라 휘는 반사광 + 반짝임 (젤리 느낌)
    ctx.save(); ctx.globalAlpha = 0.9 * al; ctx.fillStyle = e.stage === 3 ? '#ffd8ec' : '#e0fcc0';
    const rx0 = (Math.round(cx + w * 0.4 + lx * 0.8) & ~1), ry0 = (Math.round(by - h * 0.66) & ~1);
    ctx.fillRect(rx0 - 6, ry0 - 4, 4, 2); ctx.fillRect(rx0 - 2, ry0 - 2, 2, 2); ctx.fillRect(rx0, ry0, 2, 6); ctx.fillRect(rx0 + 2, ry0 + 6, 2, 4);
    if (Math.floor(time * 2) % 3) { ctx.fillStyle = '#ffffff'; ctx.fillRect(rx0 - 6, ry0 + 2, 2, 2); }
    ctx.restore();
    // 아래쪽 안으로 비치는 빛 띠
    ctx.save(); ctx.globalAlpha = 0.3 * al; ctx.fillStyle = C.l; ctx.fillRect(Math.round(cx - w * 0.28) & ~1, (by - 8) & ~1, Math.round(w * 0.4 / 2) * 2, 2); ctx.restore();
    // 왕관
    const cs = GG ? GRG.R2(12 * GG.hold) * e.face : 0, crY = (Math.round(by - h - 8 + Math.max(0, -(e.jy || 0)) * 6) & ~1) + (GG ? GRG.R2(2 * GG.hold) : 0), crX = (Math.round(cx - 10 + e.face * 2 + lx) & ~1) + cs; // 그로기: 왕관이 한쪽으로 미끄러져 기울어짐
    const CRG = CROWN_G || (CROWN_G = gOutline(fromRows(['y...yy...y', 'yy.yyyy.yy', 'YyyyyrryyY', 'YYYYYYYYYY']))), CRP = { y: '#e8c060', Y: '#a8822e', r: '#b01c22', k: '#0b0a0e' };
    if (GG && GG.hold > 0.4) { const tl = GG.hold > 0.8 ? 4 : 2, lo = e.face > 0; const bx3 = [-1e5, crX + 6, crX + 14, 1e5]; for (let i = 0; i < 3; i++) { ctx.save(); ctx.beginPath(); ctx.rect(bx3[i], -1e5, bx3[i + 1] - bx3[i], 2e5); ctx.clip(); gPaint(ctx, CRG, CRP, crX, crY + [0, GRG.R2(tl / 2), tl][lo ? i : 2 - i]); ctx.restore(); } }
    else gPaint(ctx, CRG, CRP, crX, crY);
    if (e.grogiT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(Math.round(cx + Math.cos(time * 6 + i * 2.1) * 20) & ~1, Math.round(by - h - 14 + Math.sin(time * 6 + i * 2.1) * 3) & ~1, 2, 2); }
  }
