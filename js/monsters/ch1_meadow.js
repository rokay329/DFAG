'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/ch1_meadow.js — v4.26 코드 재분류 (옛 world.js, siege.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 독 (플레이어 상태이상)
  // v2.50 중독: 독 공격 자체는 피해가 없고, 맞으면 맨 위 하트가 중독 하트(초록)로 바뀐다.
  //   중독 동안 다음 피격은 반 칸 대신 한 칸을 잃고 풀린다. 맞지 않고 POISON_T(15)초가 지나면 저절로 풀린다(마지막 2초는 하트가 깜빡임). 물약·부활로도 풀린다
  const POISON_T = 15;

  function poisonPlayer() {
    const P = G.player; if (P.dead) return;
    const was = P.poisonT > 0; P.poisonT = POISON_T; // 다시 맞으면 시간만 처음으로
    G.nums.push({ x: P.x, y: P.y - 30, v: STR('monsters.ch1_meadow.poisonPlayer.1'), t: 0.7, c: '#8ae050', s: 1, txt: true }); // 독에 맞을 때마다
    sfx('hurt', 0.6);
    for (let i = 0; i < 10; i++) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(4, 18), vx: rand(-20, 20), vy: rand(-40, -10), t: rand(0.3, 0.6), c: pick(['#b070e0', '#8ae050']), g: 0 });
  }

  function poisonHit(src) { // 독 공격 판정: 피해 없이 중독만 (회피·무적·보호막은 평소 피격과 똑같이 막는다)
    const P = G.player;
    if (P.dead || mode !== 'play' || G.decoyUpd || GOD_MODE || P.grab) return;
    if (P.miracleT > 0 || P.shieldT > 0 || (P.stealthT > 0)) return;
    if (P.iframe > 0) { if (P.state === 'dodge' && P.dodgeT < PD_WIN() && !P.perfectUsed) perfectDodge(); return; }
    if (P.inv > 0) return;
    P.inv = 0.4; P.hurtT = 0.12; poisonPlayer();
  }

  function updatePoison(dt) {
    const P = G.player; if (!(P.poisonT > 0) || P.dead) return;
    P.poisonT -= dt; // 자연 회복
    if (P.poisonT <= 0) { P.poisonT = 0; return; }
    if (Math.random() < dt * 4) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(2, 20), vx: rand(-4, 4), vy: rand(-30, -14), t: rand(0.3, 0.6), c: pick(['#8ae050', '#6cc040', '#b070e0']), g: 0 }); // 중독 표시 거품
  }

  // 포물선으로 날아가는 투척물 (바위·독액). d0 이전에는 아직 손에 들고 있다
  // 크루가쉬 십자·X 공격의 솟는 바위 가시 (v0.81): 2px 칸 도트, 검은 외곽선, 왼쪽 위 빛 4단계 명암
  const ROCK_PAL = { k: '#140c08', h: '#c8a882', l: '#946e50', m: '#6a4c3a', d: '#3e2a20', c: '#24160f' };

  function genRockSpike(v) {
    let seed = 7 + v * 131; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const W = 30, H = 30, g = mkGrid(W, H), base = H - 2;
    const shard = (cx, h, w, lean) => {
      for (let r = 0; r <= h; r++) {
        const t = r / h, hw = Math.max(0.6, (w / 2) * Math.pow(t, 0.75)) + (r > 3 && rnd() < 0.18 ? (rnd() < 0.5 ? -0.7 : 0.7) : 0), c = cx + lean * (1 - t) * h, y = base - h + r;
        for (let x = Math.floor(c - hw); x <= Math.ceil(c + hw); x++) {
          if (x < 1 || x >= W - 1 || y < 1 || Math.abs(x - c) > hw) continue;
          const rel = (x - c) / Math.max(1, hw);
          g[y][x] = rel < -0.45 ? 'l' : rel > 0.35 ? 'd' : 'm';
          if (rel < -0.45 && x <= c - hw + 1 && r < h * 0.7) g[y][x] = 'h';
          if (r > 3 && Math.abs(rel) < 0.3 && rnd() < 0.08) g[y][x] = 'c';
        }
      }
    };
    const hs = [[25, 22, 26, 20][v], [13, 16, 11, 15][v], [9, 7, 12, 10][v]];
    shard(9, hs[1], 9, -0.3); shard(22, hs[2], 8, 0.34); shard(15, hs[0], 12, rnd() * 0.14 - 0.07);
    // 밑동의 잔돌
    for (const [x, y] of [[3, base], [4, base], [4, base - 1], [26, base], [27, base], [26, base - 1]]) g[y][x] = 'd';
    return gOutline(g);
  }

  function drawRockSpike(f, p) {
    const spr = art('rspk' + f.v, () => gCanvas(genRockSpike(f.v), ROCK_PAL)), W = spr.width, H = spr.height, bx = Math.round(f.x) & ~1, by = Math.round(f.y) & ~1;
    // 솟기: 0~0.07 쑥 올라오며 살짝 튀었다 자리 잡고, 0.72부터 바스러지며 땅속으로 가라앉는다
    const up = p < 0.07 ? easeOut(p / 0.07) * 1.12 : p < 0.13 ? 1.12 - (p - 0.07) / 0.06 * 0.12 : p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);
    const vis = Math.min(H, Math.round(H * up / 2) * 2);
    dshEll(ctx, bx, by, 14, 5, 0.5);
    if (p < 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,110,40,${0.55 * (1 - p / 0.2)})`; ctx.fillRect(bx - 12, by - 4, 24, 6); ctx.restore(); }
    if (vis > 0) {
      ctx.save(); if (f.fl) { ctx.translate(bx * 2, 0); ctx.scale(-1, 1); }
      const sh = p < 0.07 ? Math.round((1 - p / 0.07) * 2) * 2 * (((p * 60) | 0) & 1 ? 1 : -1) : 0;
      if (p > 0.72) { // 바스러짐: 2px 디더로 구멍이 점점 늘어난다
        const k = (p - 0.72) / 0.28; ctx.beginPath();
        for (let y = by - vis + 2; y < by + 2; y += 2) for (let x = bx - W / 2; x < bx + W / 2; x += 2) if (!dith(x >> 1, y >> 1, k * 0.95)) ctx.rect(x, y, 2, 2);
        ctx.clip();
      }
      ctx.drawImage(spr, 0, 0, W, vis, bx - W / 2 + sh, by - vis + 2, W, vis);
      ctx.restore();
    }
    // 튀는 돌조각 (외곽선 있는 4px 덩이)
    if (p < 0.45) { let sd = f.sd | 0; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647, tt = p * f.max;
      for (let i = 0; i < 5; i++) { const vx = (rnd() - 0.5) * 140, vy = -(70 + rnd() * 110), x = Math.round((bx + vx * tt) / 2) * 2, y = Math.round((by - 14 + vy * tt + 380 * tt * tt) / 2) * 2; if (y > by + 4) continue;
        ctx.fillStyle = '#140c08'; ctx.fillRect(x - 2, y - 2, 8, 8); ctx.fillStyle = i % 2 ? '#7c604a' : '#ae8e6c'; ctx.fillRect(x, y, 4, 4); ctx.fillStyle = i % 2 ? '#4c3829' : '#e2ccaa'; ctx.fillRect(i % 2 ? x + 2 : x, i % 2 ? y + 2 : y, 2, 2); }
    }
  }

  const THROW_AXE = cellWeapon(12, 9, 6, 4, { o: '#8a6034', O: '#5a3a1e', b: '#7a5034', m: '#a4a4b0', M: '#5e5e6a', n: '#e4e4ec' }, put => { // v2.45 던지는 손도끼 (가운데가 회전축)
    for (let x = 1; x < 11; x++) put(x, 4, x % 3 === 0 ? 'b' : 'o');
    for (let x = 7; x <= 10; x++) for (let y = 0; y <= 3; y++) put(x, y, y === 0 || x === 10 ? 'n' : 'm'); put(7, 5, 'M'); put(8, 5, 'M'); });

  const THROW_AXE_B = cellWeapon(12, 9, 6, 4, { o: '#ffffff', b: '#ffffff', m: '#ffffff', M: '#ffffff', n: '#ffffff' }, (put, g) => { THROW_AXE.cells.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') put(x, y, c); })); });

  // v2.46 보스 특대형 무기 (몸은 파티와 같은 비율 → 위압감은 무기로)
  const BOSS_SWORD = cellWeapon(50, 17, 11, 8, { G: '#e0b860', g: '#a87a30', c: '#c09048', V: '#d17aff', u: '#b450d8', h: '#1d1a24', H: '#3a3448', j: '#2a2534', w: '#f4f0ff', P: '#7a7090', p: '#4d465c', m: '#655d7a', s: '#9a92b0', S: '#c8c0e0' }, put => {
    const L = 38, sw = (u, v) => { const av = Math.abs(v);
      if (u === -9 && av <= 1) return v ? 'G' : 'V';
      if (u === -8 && av <= 2) return av === 2 ? 'g' : 'G';
      if (u >= -7 && u <= -1 && av <= 1) return u % 2 === 0 ? 'h' : v === 0 ? 'H' : 'j';
      if (u === 0 || u === 1) { if (av <= 6) return av === 0 && u === 0 ? 'V' : u === 0 ? 'G' : 'g'; if (av === 7 && u === 1) return 'g'; }
      if (u === 2 && (av === 6 || av === 7)) return 'g';
      if (u >= 2 && u <= 4 && av <= 2) return av === 2 ? 'g' : v === 0 ? 'G' : 'c';
      if (u >= 5 && u < L) { const wv = u < L - 6 ? 3 : Math.max(0, Math.round((L - u) / 2)); if (av <= wv) {
        if (av === wv) return v > 0 ? 'w' : 'P'; if (v === 0) return u % 4 === 1 && u < L - 7 ? 'V' : 'j'; if (av === 1) return v < 0 ? 'p' : 'm'; return v < 0 ? 's' : 'S'; } }
      return null; };
    for (let u = -9; u < L; u++) for (let v = -7; v <= 7; v++) { const c = sw(u, v); if (c) put(u + 11, v + 8, c); }
  });

  const KRUG_AXE = cellWeapon(44, 31, 6, 15, { w: '#ece0c4', W: '#b8ac90', k: '#0b0a0e', e: '#ff3a20', o: '#6a4a28', O: '#4a3018', r: '#a32a2a', R: '#5e1416', E: '#e04838', n: '#ffe0d0' }, put => {
    const L = 30, uc = L - 6;
    for (let u = -5; u <= L; u++) for (let v = 0; v <= 1; v++) put(u + 6, v + 15, u % 7 === 0 ? 'r' : v === 0 ? 'o' : 'O');
    for (const [u, v] of [[-6, 0], [-6, 1], [-7, 0], [-7, 1]]) put(u + 6, v + 15, 'w'); // 뼈 물미
    for (let du = -9; du <= 9; du++) for (const sg of [-1, 1]) for (let w = 1; w <= 14; w++) { // 초승달 양날: 바깥은 볼록, 자루 쪽은 오목 → 날끝이 갈고리처럼
      const wo = 4 + 9 * Math.sqrt(Math.max(0, 1 - (du / 9.5) ** 2)), wi = 1 + (wo - 1) * Math.pow(Math.abs(du) / 9.5, 1.4) * 0.92;
      if (w < wi || w > wo) continue; const d = wo - w, v = sg > 0 ? w + 1 : -w;
      put(uc + du + 6, v + 15, d < 1 ? 'n' : d < 2.2 ? 'E' : w < wi + 1.2 ? 'R' : 'r'); }
    // 도끼 끝의 해골 장식 (자루 끝에 박힘)
    const sk = ['.www.', 'wkwkw', 'wwwww', 'wwkww', '.WwW.', '.w.w.'];
    for (let i = 0; i < sk.length; i++) for (let j = 0; j < 5; j++) { const c = sk[i][j]; if (c !== '.') put(L + 1 + (5 - i) + 6, j - 2 + 15 + (j > 2 ? 1 : 0) * 0, c); }
  });

  function drawLob(f, p) {
    const k = (p - (f.d0 || 0)) / (1 - (f.d0 || 0)); if (k < 0) return;
    const x = f.x0 + (f.x1 - f.x0) * k, gy = f.gy0 + (f.y1 - f.gy0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * f.h;
    dshEll(ctx, x, gy, f.rock ? 8 : 4, f.rock ? 3 : 2, 0.5);
    if (f.rock) { drawSprite('boulder', 'deco', 2, x, y + 7, false, { rot: k * 6 }); return; }
    if (f.meat) { // 관중의 선물: 빙글빙글 도는 뼈 달린 고깃덩이
      const X = Math.round(x) & ~1, Y = Math.round(y) & ~1, fl = Math.floor(k * 8) % 2;
      ctx.fillStyle = '#0b0806'; ctx.fillRect(X - 6, Y - 6, 12, 10); ctx.fillRect(fl ? X + 4 : X - 10, Y - 2, 8, 4);
      ctx.fillStyle = '#a83a2a'; ctx.fillRect(X - 4, Y - 4, 8, 6); ctx.fillStyle = '#d86a4a'; ctx.fillRect(X - 4, Y - 4, 4, 2); ctx.fillStyle = '#6a1a12'; ctx.fillRect(X, Y, 4, 2);
      ctx.fillStyle = '#ece0c4'; ctx.fillRect(fl ? X + 4 : X - 8, Y - 2, 4, 2); ctx.fillRect(fl ? X + 6 : X - 10, Y, 2, 2); return; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(170,90,230,.45)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#120816'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a4aa0'; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9ae060'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 2, 2);
    if (Math.random() < 0.6) G.parts.push({ x, y, vx: rand(-10, 10), vy: rand(10, 30), t: 0.3, c: pick(['#b070e0', '#8ae050']), g: 60, glow: true });
  }


  // ---------- 독침 슬라임
  function updateToxSlime(e, dt, d, a) {
    const P = G.player;
    if (e.state === 'chase') {
      if (e.hop) stepHop(e, dt);
      else if (e.cd <= 0 && d < 240 && d > 40) {
        e.state = 'spit'; e.t = 0.6; e.holdMax = 0.6; e.face = Math.cos(a) > 0 ? 1 : -1;
        const tx = clamp(P.x, A.x0 + 10, A.x1 - 10), ty = clamp(P.y, A.y0 + 10, A.y1 - 10), dur = 1.15;
        G.fx.push({ kind: 'lob', x0: e.x, y0: e.y - 12, gy0: e.y, x1: tx, y1: ty, h: 46, d0: 0.5, t: dur, max: dur, owner: e });
        G.tele.push({ shape: 'circle', x: tx, y: ty, r: 26, t: 0, dur, owner: e,
          onFire: tt => {
            const P2 = G.player;
            if (!P2.dead && inShape(tt, P2.x, P2.y, P2.r)) poisonHit(e); // v2.50 독은 피해 없이 중독만
            G.fx.push({ kind: 'ring', x: tt.x, y: tt.y, r: 4, grow: 140, t: 0.25, max: 0.25, c: '#c890ff' });
            for (let i = 0; i < 14; i++) { const aa = rand(0, TAU), sp = rand(30, 110); G.parts.push({ x: tt.x, y: tt.y - 4, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp * 0.5 - 40, t: rand(0.3, 0.6), c: pick(['#8a4aa0', '#b070e0', '#8ae050']), g: 220, floor: tt.y + rand(-4, 6) }); }
            splat(tt.x, tt.y, 16, '80,30,90'); sfx('hit');
          } });
      } else {
        e.hopT = (e.hopT || 0) - dt;
        if (e.hopT <= 0) {
          e.hopT = rand(0.35, 0.7);
          const ang = d < 90 ? a + Math.PI + rand(-0.5, 0.5) : d > 170 ? a + rand(-0.4, 0.4) : a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
          e.hop = { t: 0, dur: 0.42, ang: steer(e, ang), sp: e.spd, h: 7 };
        }
      }
    } else if (e.state === 'spit') {
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.45; e.cd = rand(2.4, 3.2); e.squash = 0.18; sfx('swing'); }
    }
  }


  // ---------- 엘리트: 고블린 챔피언
  function bruteTick(e, dt) {
    e.rockT = Math.max(0, (e.rockT || 0) - dt); e.slamT = Math.max(0, (e.slamT || 0) - dt); e.beatT = Math.max(0, (e.beatT || 0) - dt);
    if (!e.enraged && e.hp < e.maxHp * 0.5 && !e.dead) {
      e.enraged = true; e.spd *= 1.2;
      G.fx.push({ kind: 'ring', x: e.x, y: e.y - 24, r: 8, t: 0.5, max: 0.5, c: '#ffb030', grow: 300 }); addShake(5); sfx('roar'); alertMark(e, 66, true);
    }
    if (e.enraged && Math.random() < 0.4) G.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(20, 44), vx: rand(-6, 6), vy: -rand(20, 40), t: 0.4, c: pick(['#ffb030', '#c0c0c0']), g: 0, glow: true });
  }

  function updateBrute(e, dt, d, a, moveTo) {
    const P = G.player;
    e.rallyT = (e.rallyT == null ? 7 : e.rallyT) - dt;
    if (e.state !== 'chase') return;
    if (d > 56) moveTo(a, e.spd);
    if (e.cd > 0) return;
    if (e.rallyT <= 0 && G.enemies.filter(x => !x.dead && x.type === 'goblin').length < 4) return bruteRally(e);
    if (d < 100) bruteQuake(e, a); else if (d < 290) bruteBoulder(e);
  }

  function bruteQuake(e, a) { // 지면 연쇄 강타: 앞으로 3~4번 땅이 터져 나간다
    const n = e.enraged ? 4 : 3;
    e.state = 'wind'; e.pose = 'up'; e.face = Math.cos(a) > 0 ? 1 : -1; e.lean = -0.15 * e.face; alertMark(e, 58); sfx('warn');
    for (let i = 0; i < n; i++) {
      const dd = 34 + i * 38, r = 28 + i * 4;
      G.tele.push({ shape: 'circle', x: e.x + Math.cos(a) * dd, y: e.y + Math.sin(a) * dd * 0.85, r, t: 0, dur: 0.85 + i * 0.17, owner: e, heavy: i === n - 1,
        onFire: tt => {
          if (i === 0) { e.pose = null; e.slamT = 0.25; e.lean = 0.25 * e.face; addShake(7); flashT = 0.04; flashColor = '#ffb030'; }
          hitShape(tt, e.atk * (i === 0 ? 1.15 : 0.9));
          G.fx.push({ kind: 'ring', x: tt.x, y: tt.y, r: 6, t: 0.35, max: 0.35, c: '#e0c080', grow: 200 });
          for (let k = 0; k < 4; k++) G.fx.push({ kind: 'arcwave', x: tt.x, y: tt.y, ang: k / 4 * TAU + rand(-0.3, 0.3), arc: 50 * DEG, r0: 6, r1: tt.r + 10, t: 0.25, max: 0.25, c: '230,190,110' });
          debris(tt.x, tt.y, 14); dust(tt.x, tt.y, 12); crack(tt.x, tt.y); sfx(i === n - 1 ? 'blast' : 'heavy'); addShake(4);
          if (i === n - 1) { e.state = 'recover'; e.t = 0.9; e.cd = rand(1.2, 1.8); }
        } });
    }
  }

  function bruteBoulder(e) { // 바위를 머리 위로 들어 던진다
    const P = G.player, n = e.enraged ? 2 : 1;
    e.state = 'wind'; e.pose = 'scoop'; e.face = P.x >= e.x ? 1 : -1; alertMark(e, 40); sfx('warn'); // v2.45 곤봉으로 바닥을 내려쳐 바위를 쳐 올린 뒤 던진다
    e.scoop0 = time; e.scoopX = e.x + e.face * 16; debris(e.scoopX, e.y, 12); dust(e.scoopX, e.y, 10); addShake(4); sfx('heavy');
    for (let j = 0; j < n; j++) {
      const tx = clamp(P.x + (j ? rand(-70, 70) : 0), A.x0 + 20, A.x1 - 20), ty = clamp(P.y + (j ? rand(-50, 50) : 0), A.y0 + 20, A.y1 - 20), dur = 1.35 + j * 0.45;
      e.rockT = dur * 0.5 + j * 0.45;
      G.fx.push({ kind: 'lob', x0: e.scoopX, y0: e.y - 30, gy0: e.y, x1: tx, y1: ty, h: 80, d0: (dur * 0.5 + j * 0.2) / dur, t: dur, max: dur, rock: true, owner: e });
      G.tele.push({ shape: 'circle', x: tx, y: ty, r: 46, t: 0, dur, owner: e, heavy: true,
        onFire: tt => {
          hitShape(tt, e.atk * 1.2);
          G.fx.push({ kind: 'ring', x: tt.x, y: tt.y, r: 8, t: 0.4, max: 0.4, c: '#e0c080', grow: 240 });
          debris(tt.x, tt.y, 24); dust(tt.x, tt.y, 18); crack(tt.x, tt.y); addShake(7); sfx('blast');
          for (let k = 0; k < (e.enraged ? 8 : 6); k++) { const aa = k / (e.enraged ? 8 : 6) * TAU + rand(-0.15, 0.15); G.eproj.push({ x: tt.x, y: tt.y, ang: aa, sp: 170, r: 4, dmg: e.atk * 0.5, t: 0.8, hist: [], kind: 'rock' }); }
          if (j === n - 1) { e.state = 'recover'; e.t = 0.7; e.cd = rand(1.3, 1.9); e.pose = null; e.scoop0 = null; }
        } });
    }
  }

  function bruteRally(e) { // 가슴을 두드리며 고블린을 부르고 주변 고블린을 흥분시킨다
    e.rallyT = 16; e.state = 'recover'; e.t = 1.1; e.beatT = 1.1; e.cd = 0.6;
    sfx('roar'); addShake(5); alertMark(e, 66, true);
    G.fx.push({ kind: 'ring', x: e.x, y: e.y - 24, r: 10, t: 0.6, max: 0.6, c: '#ffb030', grow: 360 });
    for (let i = 0; i < 2; i++) queueSpawn('goblin', { x: clamp(e.x + rand(-90, 90), A.x0 + 20, A.x1 - 20), y: clamp(e.y + rand(-60, 60), A.y0 + 20, A.y1 - 20) });
    for (const g of G.enemies) if (!g.dead && g.type === 'goblin' && dist(g, e) < 260) { g.haste = 6; alertMark(g, 34); }
  }

  Object.assign(MAPS, {"gbBody": [",..........kkkkkk..........,", "..........khhhhssk..........", ".........khhhhssssk.........", "..kk....khhhsssssrsk...kk...", ".khhkk.khhhsssssssrskkkhhk..", "..kShhkkhsSSSSSSSrsSkhhSk...", "...kSshkssseesseesSSksSk....", "....kSrksssskssskSSSkSk.....", ".....kSksssssSSSSSSSkk......", "......kkssswsSSSwSSSk.......", "........ksswkkkkwSSk........", "......kkkkSSSSSSSSkkkk......", ".....khhsskkSSSSkkhhssk.....", ".....ksssshbkkkkssssssk.....", ".....kkkSShssssssssskkk.....", "........kSsssssssssk........", "........kssSSssSSSSk........", "........kssssssSSSSk........", "........kkkkkkkkkkkk........", "........kCCCCCCCCCCk........", "........kCccCccCccCk........", ".........kkkkkkkkkk.........", "............................", "............................", "............................"], "gbArmL": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "....kkkk....................", "...khskk....................", "...kssSk....................", "...khssk....................", "...kssSk....................", "...kSSSk....................", "....kkk.....................", "............................", "............................", "............................"], "gbArmR": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "....................kkkk....", "....................kkssk...", "....................ksssk...", "....................khssk...", "....................kssSk...", "....................kSSSk...", ".....................kkk....", "............................", "............................", "............................"], "gbLegL": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", ".........kkkk...............", "........kSSSk...............", ".........kkkk..............."], "gbLegR": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", ".............kkkkkk.........", ".............kSSSSSk........", "..............kkkkk........."], "gbUpL": [",..........................,", "...kkkk.....................", "..khhssk....................", "..khsssk....................", "..kssSSk....................", "...kssk.....................", "...khsk.....................", "...kssk.....................", "...khsSk....................", "..kkssSk....................", "..khssSk....................", "..kssSSk....................", "...kkkk.....................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................"], "gbUpR": [",..........................,", ".....................kkkk...", "....................khhssk..", "....................khsssk..", "....................kssSSk..", ".....................kssk...", ".....................khsk...", ".....................kssk...", ".....................khsSk..", "....................kkssSk..", "....................khssSk..", "....................kssSSk..", ".....................kkkk...", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................"], "gbChestR": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", ".................kkkk.......", "................khhssk......", "...............khsssSSk.....", "...............kssSSSSk.....", "................kkkkkk......", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................"], "gbChestL": [",..........................,", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", ".......kkkk.................", "......khhssk................", ".....khsssSSk...............", ".....kssSSSSk...............", "......kkkkkk................", "............................", "............................", "............................", "............................", "............................", "............................", "............................", "............................"]});
 // v1.36 고블린 챔피언 부위 분리 (첫 줄 양끝 ','= 투명 기준점, 부위 정렬 유지)
  // v1.36 고블린 챔피언 움직임: 몸통·팔·다리를 따로 2px 칸 단위로 — 걷기 4장면(다리 번갈아 들고 반대 팔 흔들기, 디딜 때 몸 내려앉음)
  //   준비: 처음엔 웅크렸다가(몸·팔 내려앉음) 두 팔을 머리 위로 / 내려찍기: 크게 웅크리며 두 팔을 땅으로 / 집결: 두 주먹으로 가슴을 번갈아 두드림
  const BRUTE_CLUB = cellWeapon(18, 9, 1, 4, { o: '#8a6034', O: '#5a3a1e', b: '#a87c4c', B: '#6a4a28', n: '#d8d0b8' }, put => { // v2.44 고블린 챔피언의 나무 곤봉: 가죽 감은 손잡이 → 옹이 박힌 굵은 머리
    for (let x = 0; x < 8; x++) { put(x, 4, x % 3 === 1 ? 'O' : 'o'); put(x, 5, 'O'); }
    for (let x = 7; x < 18; x++) { const r = Math.min(4, 1 + Math.round((x - 7) * 0.45)); for (let y = 4 - r; y <= 4 + r; y++) put(x, y, y === 4 - r ? 'b' : y >= 4 + r - 1 ? 'B' : (x + y) % 5 === 0 ? 'O' : 'o'); }
    for (const [x, y] of [[11, 1], [14, 0], [16, 2], [13, 8], [16, 7]]) put(x, y, 'n'); // 박힌 뼈 가시
  });

  function drawBrute(e, ya, al) { // v2.44 새 정면 도트
    const white = e.flash > 0, st = e.state, k = e.glow || 0, o = nmPose(e), f = e.face;
    const up = st === 'wind' && e.pose === 'up' && k >= 0.2; if (up) { o.sy *= 1.08; o.sx *= 0.96; } // 곤봉을 들어 올림 → 몸을 늘임
    const scoop = st === 'wind' && e.pose === 'scoop' && e.scoop0 != null, su = scoop ? clamp((time - e.scoop0) / 0.6, 0, 1) : 0;
    if (scoop) { const kk = su < 0.25 ? su / 0.25 : 1 - (su - 0.25) * 0.6; o.sy *= 1 - 0.12 * kk; o.sx *= 1 + 0.08 * kk; o.rot += 0.18 * f * kk; o.dx += 2 * f * kk; } // 몸을 숙여 바닥을 내려침
    if (e.slamT > 0) { o.sy *= 0.86; o.sx *= 1.1; }
    if (e.beatT > 0) o.dx += (Math.floor(time * 7) % 2 ? 1 : -1) * f; // 가슴 두드리기
    const tr = up && k > 0.7 ? (Math.floor(time * 18) % 2 ? 2 : 0) : 0, y = e.y + 2 + ya;
    drawShadow(e.x, e.y + 2, 12);
    // 곤봉: 평소엔 어깨에 걸쳐 메고 → 내려찍기 준비 때 머리 뒤로 높이 → 내려찍는 순간 앞으로
    const f2 = f > 0 ? 1 : 0, tgt = e.slamT > 0 || (scoop && su < 0.6) ? (f2 ? 55 : 125) : up && e.rockT <= 0 ? (f2 ? -150 : -30) : (f2 ? -115 : -65);
    if (e._club == null) e._club = tgt * DEG; e._club = lerpAng(e._club, tgt * DEG, e.slamT > 0 ? 0.6 : 0.25);
    const hx = e.x + tr + o.dx + f * NM_HAND, hy = y - 7 + o.bob, back = Math.sin(e._club) < -0.3;
    if (back) drawBlade(BRUTE_CLUB, hx, hy, e._club, al, white);
    drawNM(e, 'nBrute', null, e.x + tr, y, o, white, al);
    if (!back) drawBlade(BRUTE_CLUB, hx, hy, e._club, al, white);
    if (e.slamT > 0.12 && !white) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,150,.6)'; for (let t = 8; t < 34; t += 2) ctx.fillRect(snap2(hx + Math.cos(e._club - 0.5 * f) * t), snap2(hy + Math.sin(e._club - 0.5 * f) * t), 2, 2); ctx.restore(); } // 휘두른 자국
    if (scoop && e.rockT > 0 && !white) { const r = easeOut(clamp((su - 0.2) / 0.8, 0, 1)); drawSprite('boulder', 'deco', 2, e.scoopX, e.y + 7 - r * 30, false, { rot: r * 2 }); if (Math.random() < 0.5) dust(e.scoopX + rand(-6, 6), e.y, 1); } // 바닥에서 솟아오르는 바위
    if (up && st === 'wind' && e.rockT <= 0) holdGlow(e.x, e.y - 34, k, '255,180,60');
    if (scoop && su < 0.3 && !white) holdGlow(e.scoopX, e.y - 2, 1 - su / 0.3, '255,200,120'); // 내려친 자리
    if (e.grogiT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(Math.round(e.x + Math.cos(time * 6 + i * 2.1) * 14), Math.round(e.y - 36 + Math.sin(time * 6 + i * 2.1) * 3), 2, 2); }
  }



  // ---------- 엘리트: 가시등 멧돼지
  function boarTick(e, dt) {
    if (!e.enraged && e.hp < e.maxHp * 0.5 && !e.dead) {
      e.enraged = true; e.spd *= 1.2;
      G.fx.push({ kind: 'ring', x: e.x, y: e.y - 14, r: 8, t: 0.5, max: 0.5, c: '#ff4030', grow: 300 }); addShake(5); sfx('roar'); alertMark(e, 50, true);
    }
    if (e.state === 'wind' && e.pat === 'rush' && Math.random() < dt * 24) { dust(e.x - e.face * 10, e.y, 1); G.parts.push({ x: e.x - e.face * 12, y: e.y - 2, vx: -e.face * rand(30, 70), vy: -rand(20, 50), t: 0.3, c: '#5a4a36', g: 200 }); }
    if (e.enraged && Math.random() < 0.3) G.parts.push({ x: e.x + e.face * 18, y: e.y - 12, vx: e.face * 20, vy: -10, t: 0.35, c: '#c8c0c0', g: 0 });
  }

  function updateBoar(e, dt, d, a, moveTo) {
    const P = G.player;
    if (e.state === 'dash') {
      const sp = e.enraged ? 420 : 380;
      e.x += Math.cos(e.lockAng) * sp * dt; e.y += Math.sin(e.lockAng) * sp * dt;
      if (Math.random() < 0.8) dust(e.x - Math.cos(e.lockAng) * 10, e.y, 1);
      if (Math.random() < 0.5) G.fx.push({ kind: 'ghost', x: e.x, y: e.y, face: e.face, rot: 0, t: 0.18, max: 0.18, map: 'boar', pal: 'shadeBoar', sc: 2, glowy: true });
      if (!e.hitPlayer && dist(e, P) < e.r + P.r + 4) { e.hitPlayer = true; hurtPlayer(e.atk, e); }
      const wall = e.x < A.x0 + e.r + 1 || e.x > A.x1 - e.r - 1 || e.y < A.y0 + e.r + 1 || e.y > A.y1 - e.r - 1 || dashBlocked(e);
      if (e.t <= 0 || wall) {
        solveObs(e, e.r);
        e.x = clamp(e.x, A.x0 + e.r + 2, A.x1 - e.r - 2); e.y = clamp(e.y, A.y0 + e.r + 2, A.y1 - e.r - 2);
        dust(e.x, e.y, 10); addShake(wall ? 6 : 3, e.lockAng);
        if (wall) { debris(e.x, e.y, 12); sfx('blast'); G.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 8, t: 0.35, max: 0.35, c: '#ff8060', grow: 200 }); }
        e.chargesLeft--;
        if (e.chargesLeft > 0) boarRush(e, angTo(e, P), e.chargesLeft, true);
        else { e.state = 'recover'; e.t = 1.1; e.cd = rand(1.4, 2.0); }
      }
      return;
    }
    if (e.state !== 'chase') return;
    if (d > 70) moveTo(a, e.spd); else moveTo(a + Math.PI / 2, e.spd * 0.5);
    if (e.cd > 0) return;
    if (d < 64) boarGore(e, a);
    else if (Math.random() < 0.4) boarQuills(e);
    else boarRush(e, a, e.enraged ? 4 : 3);
  }

  function boarRush(e, a, n, quick) { // 연속 돌진: 매번 방향을 다시 잡는다
    e.chargesLeft = n; e.state = 'wind'; e.pat = 'rush'; e.lockAng = a; e.face = Math.cos(a) > 0 ? 1 : -1;
    if (!quick) alertMark(e, 40); sfx('warn');
    G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 250, w: 24, t: 0, dur: quick ? 0.5 : 0.9, owner: e, heavy: true,
      onFire: () => { e.state = 'dash'; e.t = 0.66; e.hitPlayer = false; sfx('whoosh'); } });
  }

  function boarQuills(e) { // 등가시 난사
    e.state = 'wind'; e.pat = 'quill'; alertMark(e, 40); sfx('warn');
    G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 38, t: 0, dur: 0.85, owner: e,
      onFire: tt => {
        hitShape(tt, e.atk * 0.8);
        for (let ring = 0; ring < (e.enraged ? 2 : 1); ring++) for (let k = 0; k < 12; k++) { const aa = k / 12 * TAU + ring * TAU / 24; G.eproj.push({ x: e.x + Math.cos(aa) * 14, y: e.y + Math.sin(aa) * 10, ang: aa, sp: 210 - ring * 50, r: 3, dmg: e.atk * 0.6, t: 1.5, hist: [], kind: 'quill' }); }
        G.fx.push({ kind: 'ring', x: e.x, y: e.y - 10, r: 6, t: 0.3, max: 0.3, c: '#f0e8d0', grow: 200 }); addShake(4); sfx('heavy');
        e.state = 'recover'; e.t = 0.7; e.cd = rand(1.2, 1.8);
      } });
  }

  function boarGore(e, a) { // 엄니 올려치기
    e.state = 'wind'; e.pat = 'gore'; e.face = Math.cos(a) > 0 ? 1 : -1; e.lean = 0.2 * e.face; sfx('warn');
    G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: a, arc: 100 * DEG, r: 56, t: 0, dur: 0.6, owner: e,
      onFire: tt => {
        e.x += Math.cos(tt.ang) * 16; e.y += Math.sin(tt.ang) * 16; e.lean = -0.35 * e.face;
        hitShape(tt, e.atk * 1.1);
        G.fx.push({ kind: 'claw', x: e.x, y: e.y - 8, ang: tt.ang, r: 40, w: 3, c: '255,240,220', glow: true, t: 0.22, max: 0.22 });
        G.fx.push({ kind: 'arcwave', x: e.x, y: e.y - 6, ang: tt.ang, arc: tt.arc, r0: 12, r1: 66, t: 0.25, max: 0.25, c: '255,200,170' });
        addShake(4, tt.ang); sfx('heavy');
        e.state = 'recover'; e.t = 0.7; e.cd = rand(0.9, 1.4);
      } });
  }

  Object.assign(MAPS, {"boLegBF": [",................................,", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "....kkkk..........................", "....kDDk..........................", "....khhk..........................", ".....kkk..........................", ".................................."], "boLegBN": [",................................,", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "........kkkkk.....................", "........kDddk.....................", "........khhhk.....................", ".........kkk......................", ".................................."], "boLegFF": [",................................,", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "................kkkk..............", "................kDDk..............", "................khhk..............", ".................kkk..............", ".................................."], "boLegFN": [",................................,", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "....................kkkkk.........", "....................kDddk.........", "....................khhhk.........", ".....................kkk..........", ".................................."], "boQuill": [",................................,", "........k..k......................", "......kkbkkbkk....................", ".....kbkkbbkbbkk..................", "...k.kbbkbbkbbkkk.................", "..kbkkbkkkkkkkk...................", "...kbkk...........................", "....k.............................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", "..................................", ".................................."], "boBody": [",...................k............,", "...................kdk............", "...................kpDk...........", ".................kkdpDkkkkk.......", ".................kdddDDLLLL.......", "...............kkdDLLLLLLLd.......", ".......kkkkkkkkDdDLLLLLLddd.......", "k..k.kkLLLLLLLDdDLLLLLddkkk.......", "Dk.kkLLLLLLddddDdLLddddddke.......", "kDkLLLLdddddddDdDddddddddke.......", "kdkddddddddddddDddddddddddd.......", ".kkdddddddddddddDddddddddDD.......", "..kddddddddddDDDDddddddDDDD.......", "...kddddddDDDDDDDDdddDDDDDD.......", "....kdDDDDDDDDDDDDDDDDDkkkw.......", "....kkkkkkkkkDDDkkkkkkkkkDD.......", ".............kkk.........kk.......", "..................................", "..................................", "..................................", ".................................."], "boHead": [",................................,", "..................................", "..................................", ".......................kkkk.......", ".......................LLLLk......", ".......................LLLddk.....", ".......................Ldddddk....", ".......................dkkkDddk...", ".......................ddkedddk...", ".......................ddkeddpkk..", ".......................ddddpppPPk.", ".......................ddDDpppPk..", ".......................DDDDwppPPk.", ".......................DDDDwppPk..", ".......................kkkwwkpk...", ".......................kkDDk.k....", "..................................", "..................................", "..................................", "..................................", ".................................."]});
 // v1.37 멧돼지·고블린 대장 부위 분리 (첫 줄 양끝 ',' = 투명 기준점)
  // v1.37 가시등 멧돼지 움직임: 몸통·머리·등가시·다리 넷을 따로 2px 칸 단위로
  //   종종걸음 4장면(대각선 다리 짝이 번갈아 앞으로 들림, 머리 끄덕임) / 돌진 준비: 머리를 낮추고 몸을 뒤로 빼며 앞발로 땅을 긁음
  //   돌진: 다리를 앞뒤로 쭉 뻗었다 모으는 질주 2장면(늘이기 제거) / 가시 준비: 웅크리며 등가시가 곤두섬 / 엄니 올려치기: 머리를 숙였다 위로 쳐올림
  function drawBoar(e, ya, al) { // v2.44 새 도트 (옆모습 2등신)
    const white = e.flash > 0, st = e.state, k = e.glow || 0, o = nmPose(e), f = e.face;
    let tr = 0;
    if (st === 'wind' && e.pat === 'rush') { o.rot = 0; o.sy = 0.9; o.sx = 1.08; o.dx = -2 * f; if (k > 0.6) tr = Math.floor(time * 18) % 2 ? 2 : 0; }
    if (st === 'dash') { o.rot = 0; o.wf = Math.floor(time * 22) % 4; o.sx = 1.08; o.sy = 0.94; }
    if (st === 'wind' && e.pat === 'quill') { o.sy = 0.9; if (k > 0.6) tr = Math.floor(time * 18) % 2 ? 2 : 0; }
    if (st === 'wind' && e.pat === 'gore') { o.rot = 0.2 * f; o.dx = -2 * f; }
    if (st === 'recover' && e.pat === 'gore' && e.t > 0.45) { o.rot = -0.25 * f; o.dx = 4 * f; }
    const by = e.y + 3 + ya;
    drawShadow(e.x, e.y + 2, 14);
    drawNM(e, 'nBoar', null, e.x + tr, by, o, white, al);
    if (!white && st === 'wind' && e.pat === 'quill' && k > 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,200,${0.3 + 0.5 * k})`; for (let i = 0; i < 3; i++) ctx.fillRect(snap2(e.x + tr + (-12 + i * 6) * f), snap2(by - 24 - (i % 2) * 2), 2, 2); ctx.restore(); }
    if (e.grogiT > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(Math.round(e.x + Math.cos(time * 6 + i * 2.1) * 14), Math.round(e.y - 30 + Math.sin(time * 6 + i * 2.1) * 3), 2, 2); }
  }



  // ---------- 고블린 아처의 활
  function drawBow(e, ya) {
    const aim = e.state === 'wind' ? e.lockAng : (e.face > 0 ? 0.5 : Math.PI - 0.5);
    const hx = e.x + Math.cos(aim) * 6, hy = e.y - 13 + ya + Math.sin(aim) * 3, pull = e.state === 'wind' ? Math.min(1, e.glow * 1.3) : 0;
    const ux = Math.cos(aim), uy = Math.sin(aim), nx = -uy, ny = ux, R = 9;
    const pts = []; for (let i = -4; i <= 4; i++) { const t = i / 4, bend = (1 - t * t) * 4; pts.push({ x: hx + nx * t * R + ux * bend, y: hy + ny * t * R + uy * bend }); }
    const sx = hx - ux * (1 + pull * 6), sy = hy - uy * (1 + pull * 6);
    ctx.strokeStyle = 'rgba(220,210,190,.9)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(sx, sy); ctx.lineTo(pts[8].x, pts[8].y); ctx.stroke();
    for (const q of pts) { ctx.fillStyle = '#0b0a0e'; ctx.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3); }
    for (const q of pts) { ctx.fillStyle = '#7a5232'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
    if (pull > 0) {
      ctx.strokeStyle = '#0b0a0e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx + ux * 7, hy + uy * 7); ctx.stroke();
      ctx.strokeStyle = '#a07a50'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx + ux * 7, hy + uy * 7); ctx.stroke();
      ctx.fillStyle = '#d8dce4'; ctx.fillRect(Math.round(hx + ux * 7) - 1, Math.round(hy + uy * 7) - 1, 2, 2);
      if (pull > 0.75 && Math.floor(time * 20) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(hx + ux * 8), Math.round(hy + uy * 8), 1, 1); }
    }
  }


  // ================================================================ 1스테이지: 빛바랜 초원 — 슬라임 · 고블린 · 점액왕
  const isSlime = e => e.type === 'slime' || e.type === 'bigslime' || e.kind === 'slimeking';

  const bloodOf = e => e.rs ? '#8f1418' /* v3.20 용의 유적 혈액 슬라임 · 용종 */ : e.type === 'ghost' ? '#9cc1ea' : e.type === 'crow' ? '#3a3446' : e.type === 'mother' ? '#6a8a2a' : isSlime(e) ? '#7ac843' : '#8f1418';

  const splatOf = e => isSlime(e) && !e.rs ? '60,120,30' : '110,10,16';

  const SLIME_COL = {
    slime: { k: '#0c160a', d: '#3a7a26', m: '#62b03a', l: '#b8f080' },
    bigslime: { k: '#081414', d: '#1f6a6a', m: '#3aa8a0', l: '#a0f0e0' },
    king: { k: '#0a1408', d: '#2e6a20', m: '#5aa032', l: '#a8e070' },
    toxslime: { k: '#120816', d: '#4a2060', m: '#7a3a92', l: '#d090f0' },
    kingR: { k: '#160810', d: '#6a2050', m: '#a0407a', l: '#f0a0d0' },
  };

  // 픽셀 돔(점액) 그리기
  function drawBlob(cx, by, w, h, C, o = {}) {
    const px = 2, rows = Math.max(3, Math.round(h / px));
    const rowW = t => (w / 2) * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, 2))) * (t > 0.85 ? 1 - (t - 0.85) * 0.8 : 1);
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 0.92 : o.alpha;
    const top = Math.round(by - h); let topX = cx;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows, J = o.jelly, wv = J ? 1 + Math.sin(i * 0.55 - (J.t != null ? J.t : time) * 7 + J.ph) * J.wave * (1 - t * 0.6) : 1, hw = Math.round(rowW(t) * wv / px) * px + (pass === 0 ? px : 0), y = top + i * px - (pass === 0 && i === 0 ? px : 0);
      if (hw <= 0) continue;
      const X = J ? Math.round((cx + J.lean * h * (1 - t) * (1 - t) * 0.9 + Math.sin((J.t != null ? J.t : time) * 5 - t * 4 + J.ph) * J.wave * 20 * (1 - t)) / px) * px : cx; if (i === 2) topX = X;
      if (pass === 0) { ctx.fillStyle = o.white ? '#ffffff' : C.k; ctx.fillRect(Math.round(X - hw), y, hw * 2, px + (i === rows - 1 ? px : 0) + (i === 0 ? px : 0)); continue; }
      ctx.fillStyle = o.white ? '#ffffff' : C.m; ctx.fillRect(Math.round(X - hw), y, hw * 2, px);
      if (!o.white) {
        const sh = Math.max(px, Math.round(hw * 0.35 / px) * px);
        ctx.fillStyle = C.d; ctx.fillRect(Math.round(X + hw - sh), y, sh, px);
        if (i >= rows - 2) ctx.fillRect(Math.round(X - hw), y, hw * 2, px);
      }
    }
    if (!o.white && !o.noShine) { // v2.93 noShine: 왼쪽 위 반사광 없이 (점액왕)
      ctx.fillStyle = C.l;
      ctx.fillRect(Math.round(topX - w * 0.22) & ~1, top + px * 2, px * 2, px); ctx.fillRect(Math.round(topX - w * 0.28) & ~1, top + px * 3, px, px * 2);
      if (o.jelly) { ctx.fillRect(Math.round(topX - w * 0.16) & ~1, top + px * 2, px * 3, px); ctx.globalAlpha *= 0.6; ctx.fillRect(Math.round(topX - w * 0.32) & ~1, top + px * 6, px, px * 3); }
    }
    ctx.restore();
  }

  function stepHop(e, dt) {
    const h = e.hop; h.t += dt;
    const k = Math.min(1, h.t / h.dur);
    e.x += Math.cos(h.ang) * h.sp * dt; e.y += Math.sin(h.ang) * h.sp * dt;
    e.z = Math.sin(k * Math.PI) * h.h;
    if (Math.abs(Math.cos(h.ang)) > 0.2) e.face = Math.cos(h.ang) > 0 ? 1 : -1;
    if (k >= 1) { e.hop = null; e.z = 0; e.squash = 0.18; dust(e.x, e.y, 2); }
  }

  function updateSlime(e, dt, d, a) {
    const P = G.player, big = e.type === 'bigslime';
    if (e.state === 'chase') {
      if (e.hop) stepHop(e, dt);
      else if (d < (big ? 48 : 38) && e.cd <= 0) { e.state = 'sqz'; e.t = big ? 0.7 : 0.55; e.holdMax = e.t; e.face = Math.cos(a) > 0 ? 1 : -1;
        const dd0 = Math.min(d, big ? 72 : 58); e.lockX = e.x + Math.cos(a) * dd0; e.lockY = e.y + Math.sin(a) * dd0; /* v3.65 웅크릴 때 착지점 고정 */
        weakTele(e, { shape: 'circle', x: e.lockX, y: e.lockY, r: e.r + (big ? 14 : 10) }, e.t + 0.3, ['sqz', 'leap']); }
      else { e.hopT = (e.hopT || 0) - dt; if (e.hopT <= 0) { e.hopT = rand(0.3, 0.6); e.hop = { t: 0, dur: 0.42, ang: steer(e, a) + rand(-0.4, 0.4), sp: e.spd, h: big ? 9 : 7 }; } }
    } else if (e.state === 'sqz') {
      if (e.t <= 0) {
        const lk = e.lockX != null ? { x: e.lockX, y: e.lockY } : P, ang = angTo(e, lk), dd = Math.min(dist(e, lk), big ? 72 : 58); e.lockX = null;
        e.state = 'leap'; e.hop = { t: 0, dur: 0.3, ang, sp: dd / 0.3, h: big ? 22 : 16 }; sfx('swing');
      }
    } else if (e.state === 'leap') {
      if (e.hop) stepHop(e, dt);
      if (!e.hop) {
        if (dist(e, P) < e.r + P.r + (big ? 14 : 10)) hurtPlayer(e.atk, e);
        G.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 6, grow: big ? 200 : 140, t: 0.25, max: 0.25, c: e.rs ? '#ff8a6a' : big ? '#a0f0e0' : '#b8f080' }); // v3.20 용의 유적 혈액 슬라임은 붉게
        splat(e.x, e.y, big ? 14 : 8, splatOf(e)); dust(e.x, e.y, big ? 8 : 4); if (big) addShake(3);
        e.state = 'recover'; e.t = 0.6; e.cd = rand(0.9, 1.5);
      }
    }
  }

  function drawSlime(e, ya, al) {
    const big = e.type === 'bigslime', tox = e.type === 'toxslime', C = SLIME_COL[e.type], white = e.flash > 0, z = e.z || 0;
    const w0 = big ? 34 : tox ? 24 : 22, h0 = big ? 26 : tox ? 18 : 16;
    let sx = 1, sy = 1, tr = 0;
    const M = nrMotion(e); // v1.54 칸 단위
    if (e.state === 'sqz' || e.state === 'spit') { const k = 1 - e.t / e.holdMax; sx = 1 + 0.3 * k; sy = 1 - 0.3 * k; tr = k > 0.6 ? (Math.floor(time * 16) % 2) * 2 : 0; }
    else if (z > 0) { sx = 0.88; sy = 1.14; }
    else if (e.squash > 0) { const k = e.squash / 0.18; sx = 1 + 0.25 * k; sy = 1 - 0.22 * k; }
    else if (M.m === 'hurt') { const a = [2, 1, 0, 0][M.f]; sx = 1 + a * 4 / w0; sy = 1 - a * 2 / h0; }
    else { const a = [0, 0, 1, 1][M.f]; sx = 1 + a * 4 / w0; sy = 1 - a * 2 / h0; }
    sx = Math.round(w0 * sx / 4) * 4 / w0; sy = Math.round(h0 * sy / 2) * 2 / h0;
    drawShadow(e.x, e.y + 1, (big ? 16 : 11) * (1 - Math.min(0.5, z / 60)));
    const cx = Math.round(e.x + tr) & ~1, by = Math.round(e.y + 2 + ya - z) & ~1;
    drawBlob(cx, by, w0 * sx, h0 * sy, C, { white, alpha: 0.92 * al });
    if (!white && !tox) { // v1.52 속이 비치는 점액: 삼킨 투구·뼈·손이 몸속을 천천히 떠돎
      if (e.gut == null) e.gut = big ? 3 : randi(0, 2);
      const GUT = [['.ggg.', 'gGGgd', 'gddkd', '.d.d.'], ['W...W', 'WWWWW', 'W...W'], ['.w.w.', 'wwwww', 'wwww.', '.www.']], GC = { g: '#9aa0ac', G: '#d8dce4', d: '#6a707c', k: '#1a1a1a', W: '#e8e0cc', w: '#d8b8a0' };
      const ph = Math.floor(time * 1.6 + e.x * 0.05) % 6, PX = [0, 1, 1, 0, -1, -1], PY = [0, 0, -1, -1, -1, 0];
      ctx.save(); ctx.globalAlpha = 0.7 * al;
      for (const [gi, ox, ob] of e.gut === 3 ? [[0, -6, 2], [1, 1, 3]] : [[e.gut, -3, 2]]) { const g = GUT[gi], x0 = cx + (ox + PX[(ph + gi * 2) % 6]) * 2, y0 = by - (ob + g.length + PY[(ph + gi * 2) % 6]) * 2;
        g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { ctx.fillStyle = GC[row[i]]; ctx.fillRect(x0 + i * 2, y0 + j * 2, 2, 2); } }); }
      ctx.restore();
    }
    if (!white) {
      const ey = Math.round(by - h0 * (e._nrSy || sy) * 0.6) & ~1, ex = (cx + e.face * 2) & ~1; e._nrSy = sy;
      ctx.fillStyle = '#0a0a0a'; ctx.fillRect(ex - 6, ey, 4, 4); ctx.fillRect(ex + 2, ey, 4, 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(ex - 6, ey, 2, 2); ctx.fillRect(ex + 2, ey, 2, 2);
      if (tox) { ctx.fillStyle = '#9ae060'; ctx.fillRect(Math.round(cx - 7), Math.round(by - h0 * 0.35), 2, 2); ctx.fillRect(Math.round(cx + 5), Math.round(by - h0 * 0.25), 2, 2); ctx.fillRect(Math.round(cx - 1), Math.round(by - h0 * 0.8), 2, 2); }
      if (big) { ctx.fillStyle = 'rgba(10,30,30,.5)'; ctx.fillRect(Math.round(cx - 3), Math.round(by - h0 * 0.3), 4, 3); ctx.fillRect(Math.round(cx + 5), Math.round(by - h0 * 0.45), 2, 2); }
    }
    if (e.state === 'sqz' || e.state === 'spit') holdGlow(cx, by - h0 * 0.5, 1 - e.t / e.holdMax, big ? '120,255,230' : tox ? '200,110,255' : '160,255,90');
  }


// 61_gsemi.js — v3.30 1장 준엘리트 2종: 점액 라이더 · 고블린 폭탄병
//  점액 라이더: 붉은 슬라임에 올라탄 고블린 (뿔 투구 · 붉은 천 단 긴 창) — 깡충 이동 · 찌르기 · 휘두르기(원형) · 돌진 연속 찌르기
//              쓰러지면 슬라임만 터지고 고블린이 굴러떨어져 일반 고블린(투구 · 창 그대로)으로 계속 싸움 — 내린 고블린은 돌진 연속 찌르기를 하지 않음
//  고블린 폭탄병: 이마 고글 · 등 뒤 가죽 자루 — 거리 두고 폭탄 하나 / 두 개 연속(탄착 두 곳) · 체력 30% 아래면 빠르게 달라붙어 자폭
//              폭발은 주변 몬스터도 다치게 함 (오폭) · 자폭 심지가 다 타기 전에 잡으면 터지지 않음
const GSEMI = (() => {
  const F = {"r_idle":{"r":[".a...................","abaa.................",".acba................",".abca....a......a....","..aada..aea....aea...",".afggdaaha......aha..",".afggaiaeaaaaaaaaea..","..afgaadaebccbbbea...",".afagaaadjjjjjjjjkaa.","..aafaallimkkkmkklla.","....a...aadlllkkaa...","..........adkkaa.....","..........nninnn.....",".........annndnnna...","........aknonndnla...",".......ak.pppppikka..","..........pqqqrpda...",".........pqqqqqrpda..","........pqssqqqqrpia.",".......pqstuvqquvrpda",".......pqwtvvtqvvrpa.","......pqqttttqqqqrrp.","......prrrxxxrrrryyp.","......prrrrrrrrrryyp.","......pppzpzpzpzpzpp."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#8a6034","e":"#e8dcc0","f":"#7a2428","g":"#a83a34","h":"#c8b898","i":"#6a4a28","j":"#3a3640","k":"#6e9a3a","l":"#46682a","m":"#ffd23a","n":"#5a4030","o":"#3a2a1e","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":13,"ay":25},"r_crouch":{"r":[".a...................","abaa.................",".acba................",".abca....a......a....","..aada..aea....aea...",".afgghaaia......aia..",".afggadaeaaaaaaaaea..","..afgaadaebccbbbea...",".afagaaahjjjjjjjjkaa.","..aafaalldmkkkmkklla.","....a...aadlllkkaa...","..........ahkkaa.....","..........nndnnn.....",".........annndnnna...","........akoooohola...",".......akopppppdkka..","........opqqppppdo...",".......opqrstppstho..",".......opurttrpttvda.","......opprrrrppppvvda","......ovvvwwwvvvvxxo.","......ovvvvvvvvvvxxo.","......oooyoyoyoyoyoo."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#8a6034","e":"#e8dcc0","f":"#7a2428","g":"#a83a34","h":"#6a4a28","i":"#c8b898","j":"#3a3640","k":"#6e9a3a","l":"#46682a","m":"#ffd23a","n":"#5a4030","o":"#1a0806","p":"#c8483a","q":"#f4a08a","r":"#6a1a18","s":"#ffffff","t":"#0a0a0a","u":"#8a2a24","v":"#8a2622","w":"#4a1210","x":"#7a201c","y":"#140605"},"ax":13,"ay":23},"r_air":{"r":[".a...................","abaa.................",".acba................",".abca....a......a....","..aada..aea....aea...",".afgghaaia......aia..",".afggahaeaaaaaaaaea..","..afgaadaebccbbbea...",".afagaaahjjjjjjjjkaa.","..aafaallhmkkkmkklla.","....a...aadlllkkaa...","..........ahkkaa.....","..........nnhnnn.....",".........annndnnna...","........aknonnhnla...",".......ak.ppppphkka..","..........pqqqrpda...",".........pqqqqqrpha..","........pqssqqqqrpha.",".......pqstuvqquvrpda",".......pqwtvvtqvvrpa.","......pqqttttqqqqrrp.","......pqqttttqqqqrrp.","......prrrxxxrrrryyp.","......prrrrrrrrrryyp.","......pppzpzpzpzpzpp."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#6a4a28","e":"#e8dcc0","f":"#7a2428","g":"#a83a34","h":"#8a6034","i":"#c8b898","j":"#3a3640","k":"#6e9a3a","l":"#46682a","m":"#ffd23a","n":"#5a4030","o":"#3a2a1e","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":13,"ay":26},"r_ready":{"r":[".............a......a........","............aba....aba.......","...........aca......aca......","...........abaaaaaaaaba......","............abdeedddba.......","..........aaaffffffffgaa.....","..........ahhgigggigghha.....","............aaghhhggaa.......","..............aaggaa.....a...","aaaaaaaaaaaaaaajjjjjjaaaadaa.","kllkllkllkllkglkllkllkglkeeda","aaaaaaaaaaaaahgjmnnnnhoppdaa.","............ag.anqqqqqopaa...","...............nqrrqqqosn....","..............nqrtuvqquvsn...","..............nqwtvvtqvvsn...",".............nqqttttqqqqssn..",".............nsssxxxssssyyn..",".............nssssssssssyyn..",".............nnnznznznznznn.."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#6a4a28","l":"#8a6034","m":"#3a2a1e","n":"#1a0806","o":"#7a2428","p":"#a83a34","q":"#c8483a","r":"#f4a08a","s":"#8a2622","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":20,"ay":20},"r_thrust":{"r":[".......a......a...................","......aba....aba..................",".....aca......aca.................",".....abaaaaaaaaba.................","......abdeedddba..................","....aaaffffffffgaa................","....ahhgigggigghha................","......aaghhhggaa..................","........aaggaa...j.j.j.j.j.j...a..",".aaaaaakkkkkkaaaaaaaaaaaaaaaaaadaa","allmllmllmllmlggglmllmllmllmllmeed",".aaaannnnnnnkhaaaaaaaaaaaaaaoppdaa","....anqqqqrnaa.......j.j.j.jopaa..","....nqqqqqqrn..............aoa....","...nqssqqqqqrn..............a.....","..nqstuvvqquvrn...................","..nqwtvvvtqvvrn...................",".nqqtttttqqqqrrn..................",".nrrrxxxxrrrryyn..................",".nrrrrrrrrrrryyn..................",".nnnznznnznznznn.................."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#c8c0a8","k":"#5a4030","l":"#8a6034","m":"#6a4a28","n":"#1a0806","o":"#7a2428","p":"#a83a34","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":8,"ay":21},"r_recover":{"r":["...........a......a.............","..........aba....aba............",".........aca......aca...........",".........abaaaaaaaaba...........","..........abdeedddba............","........aaaffffffffgaa..........","........ahhgigggigghha..........","..........aaghhhggaa............","............aaggaa..........a...",".aaaaaaaaaaajjjjjjaaaaaaaaaadaa.","akllkllkllkllkllkllgglkllklleeda",".aaaaaaaaaagjmjjmjhaaaaaanoodaa.",".........ag.ppppppa.....anoaa...","............pqqqrp......ana.....","...........pqqqqqrp......a......","..........pqssqqqqrp............",".........pqstuvqquvrp...........",".........pqwtvvtqvvrp...........","........pqqttttqqqqrrp..........","........prrrxxxrrrryyp..........","........prrrrrrrrrryyp..........","........pppzpzpzpzpzpp.........."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#6a4a28","l":"#8a6034","m":"#3a2a1e","n":"#7a2428","o":"#a83a34","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":15,"ay":22},"r_sw0":{"r":[".a......................","aba.....................",".aca....................","..aca...................","...ada..................","....aea.................",".....adaa......a........","......adfa....afa.......","......agea.....aga......","......afadaaaaaafa......",".......afbdcbbbfa.......",".....aaahhhehhhhiaa.....",".....ajjikiidkiijja.....",".......aaijjjdiaa.......",".........aaiiaea........",".........lllllldaa......","........allllllliia.....",".......ailmllmlaaea.....","......ai.nnnnnn..ada....",".........nooopn...ada...","........nooooopn...aea..",".......noqqoooopn...ada.","......noqrstoostpn...ada","......nourttrottpn....a.",".....noorrrrooooppn.....",".....npppvvvppppwwn.....",".....nppppppppppwwn.....",".....nnnxnxnxnxnxnn....."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#8a6034","e":"#6a4a28","f":"#e8dcc0","g":"#c8b898","h":"#3a3640","i":"#6e9a3a","j":"#46682a","k":"#ffd23a","l":"#5a4030","m":"#3a2a1e","n":"#1a0806","o":"#c8483a","p":"#8a2622","q":"#f4a08a","r":"#6a1a18","s":"#ffffff","t":"#0a0a0a","u":"#8a2a24","v":"#4a1210","w":"#7a201c","x":"#140605"},"ax":12,"ay":28},"r_sw1":{"r":["................a......a....................","...............aba....aba...................","..............aca......aca..................","..............abaaaaaaaaba..................","...............abdeedddba...................",".............aaaffffffffgaa.................",".............ahhgigggigghha.................",".............ajjkghhhggaa...................","..............aaajjkjaaaa...................",".................lllljkjjaaaa...............","................alllllllggjjkaaaa...........","mn.............aglollolaaaaaajjkjaaaa.......","mn............ag.pppppp......aaaajkjjaaaaaa.","mn...............pqqqrp..........aaaakjjeeda","mmn.............pqqqqqrp............nmmaaaa.",".mmn...........pqssqqqqrp..........nmm......","..mmnn........pqstuvqquvrp........nnm.......","....mmmn......pqwtvvtqvvrp......nnm.........","......mmmn.n.pqqttttqqqqrrp.nnmnm...........","..........mmnmmnrnxnnrnnmnnmm...............",".............prrmmmmmmmryyp.................",".............pppzpzpzpzpzpp................."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#8a6034","k":"#6a4a28","l":"#5a4030","m":"#f0e8d0","n":"#c8c0a8","o":"#3a2a1e","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":20,"ay":22},"r_sw2":{"r":["................a......a................","...............aba....aba...............","..............aca......aca..............","..............abdaaaaaaaba..............","...............abdefgggba...............",".............aaahhhdhhhhiaa.............",".............ajjikiideiijja.............","...............aaijjjidaa...............",".................aaiiaadea........lmm...",".................nnnnnnaada........lmm..","................annnnnnniadaa.......lmm.","ml.............ainonnonaa.aeda.......lm.","ml............ai.pppppp....aadaa.....lm.","ml...............pqqqrp......aeda....lm.",".ml.............pqqqqqrp......aadaa.lm..",".mm............pqssqqqqrp.......aedllm..","...ml.........pqstuvqquvrp.......alma...","....mmml......pqwtvvtqvvrp.....l.lmafa..",".......mml.l.pqqttttqqqqrrp.l.lmm...afa.",".........mmmlmlmlxlxlrlmlmlmmm.......aga",".............prrmmmmrmmryyp...........a.",".............pppzpzpzpzpzpp............."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#8a6034","e":"#6a4a28","f":"#a8a6b6","g":"#7c7a8a","h":"#3a3640","i":"#6e9a3a","j":"#46682a","k":"#ffd23a","l":"#c8c0a8","m":"#f0e8d0","n":"#5a4030","o":"#3a2a1e","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":20,"ay":22},"r_slime":{"r":["....aaaaaa....","....abbbca....","...abbbbbca...","..abddbbbbca..",".abdefgbbfgca.",".abheggebggca.","abbeeeebbbbcca","accciiiccccjja","accccccccccjja","aaakakakakakaa"],"p":{"a":"#1a0806","b":"#c8483a","c":"#8a2622","d":"#f4a08a","e":"#6a1a18","f":"#ffffff","g":"#0a0a0a","h":"#8a2a24","i":"#4a1210","j":"#7a201c","k":"#140605"},"ax":7,"ay":10},"b_idle":{"r":[".....a.aaaaaa........","...aabacddddca.......","..aaaecfceecfceaa.a..",".abaggdhdddhddggaaia.",".ajkaaadgggddaa.alha.","aeeeeeeaaddaa...abala","ammnmmmooooob..ama.a.","apmmmmaoooopooajjja..","apmmmadoqobqodjrjjka.","apppadpaopooaajcjkka.",".aaaagaaboqoaajjkkka.","....aa.aqqqqaaakkka..","......aaga.agaaaaa...","......aaaa.aaaa......"],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#5a3a1e","f":"#9ae0d8","g":"#46682a","h":"#ffd23a","i":"#fff3c0","j":"#3a3640","k":"#26252b","l":"#ff9a40","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#6a4a28","q":"#3a2a1e","r":"#8a889a"},"ax":10,"ay":14},"b_wind":{"r":[".....a.aaaaaa.a..","...aabacddddcaea.","..aaafcgcffcghiaa",".abajjdidddidbjha",".aklaaadjjjdmaaa.","affffffaaddkkka..","ammnmmmoookpkkla.","aqmmmmaoodkckllda","aqmmmmaorokkllla.","aqqqqqqaoqollla..",".aaaaaaaboroaa...",".......arrrra....","......aaja.ajaa..","......aaaa.aaaa.."],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#fff3c0","f":"#5a3a1e","g":"#9ae0d8","h":"#ff9a40","i":"#ffd23a","j":"#46682a","k":"#3a3640","l":"#26252b","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#8a889a","q":"#6a4a28","r":"#3a2a1e"},"ax":10,"ay":14},"b_throw":{"r":[".....................a..","....................aba.","...................acda.","...................aeaca","..................afa.a.",".....a.aaaaaa....aggga..","...aaeahiiiiha..agjggka.","..aaalhmhllhmhlaaghgkka.",".aeannidiiidiinnaggkkka.",".agkaaainnniiaaa.akkka..","allllllaaiiaa.ana.aaa...","affofffpppppe.aia.......","aqffffappppqppaia.......","aqfffaiprperpana........","aqqqaiqapqppa.a.........",".aaaanaaeprpa...........","....aa.arrrra...........","......aana.anaa.........","......aaaa.aaaa........."],"p":{"a":"#0e120a","b":"#fff3c0","c":"#ff9a40","d":"#ffd23a","e":"#a87c4c","f":"#8a6034","g":"#3a3640","h":"#55535f","i":"#6e9a3a","j":"#8a889a","k":"#26252b","l":"#5a3a1e","m":"#9ae0d8","n":"#46682a","o":"#d8b860","p":"#5a4030","q":"#6a4a28","r":"#3a2a1e"},"ax":10,"ay":19},"b_rush0":{"r":["......a.aaaaaa.a..","....aabacddddcaea.","...aaafcgcffcghiaa","..abajjdidddidbjha","..aklaaadjjjdmaaa.",".affffffaaddkkka..","ammnmmmoookpkkla..","aqmmmmaoodkckllda.","aqmmmmaorokkllla..","aqqqqqqaoqollla...",".aaaaaaaboroaa....",".......arrrra.....","......aaja.ajaa...","......aaaa.aaaa..."],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#fff3c0","f":"#5a3a1e","g":"#9ae0d8","h":"#ff9a40","i":"#ffd23a","j":"#46682a","k":"#3a3640","l":"#26252b","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#8a889a","q":"#6a4a28","r":"#3a2a1e"},"ax":10,"ay":14},"b_rush1":{"r":["......a.aaaaaa.a..","....aabacddddcaea.","...aaafcgcffcghiaa","..abajjdidddidbjha","..aklaaadjjjdmaaa.",".affffffaaddkkka..","ammnmmmoookpkkla..","aqmmmmaoodkckllda.","aqmmmmaorokkllla..","aqqqqqqaoqollla...",".aaaaaaaboroaa....",".......arrrra.....","......aaja.ajaa...","......aaaa.aaaa..."],"p":{"a":"#0e120a","b":"#cf683f","c":"#a2524a","d":"#af7936","e":"#ffaa7f","f":"#a44426","g":"#c79f8c","h":"#ff7939","i":"#ff9836","j":"#995d2d","k":"#934239","l":"#88382d","m":"#bf5932","n":"#ea894a","o":"#a44730","p":"#bf6f6a","q":"#ad4d2c","r":"#933b26"},"ax":10,"ay":14},"bomb0":{"r":[".....a..","....aba.","...acda.","...aeaca","..afa.a.",".aggga..","aghggia.","agjgiia.","aggiiia.",".aiiia..","..aaa..."],"p":{"a":"#0e120a","b":"#fff3c0","c":"#ff9a40","d":"#ffd23a","e":"#a87c4c","f":"#8a6034","g":"#3a3640","h":"#8a889a","i":"#26252b","j":"#55535f"},"ax":3,"ay":10},"bomb1":{"r":[".....aa..","....abca.","...adbada","...aeada.","..afa.a..",".aggga...","aghggia..","agjgiia..","aggiiia..",".aiiia...","..aaa...."],"p":{"a":"#0e120a","b":"#ffd23a","c":"#fff3c0","d":"#ff9a40","e":"#a87c4c","f":"#8a6034","g":"#3a3640","h":"#8a889a","i":"#26252b","j":"#55535f"},"ax":3,"ay":10},"bs0":{"r":[".abababa.","aacccccaa","bccdddccb","acdddddca","bccdddccb","aacccccaa",".abababa."],"p":{"a":"#ff7a20","b":"#c83018","c":"#ffd23a","d":"#fff3c0"},"ax":4,"ay":3},"bb0":{"r":[".....ababa.....","...aaaaaaaaa...",".abacccccccaba.","aaacccccccccaaa","bacccdddddcccab","aaccdddddddccaa","baccdddddddccab","aaccdddddddccaa","bacccdddddcccab","aaacccccccccaaa",".abacccccccaba.","...aaaaaaaaa...",".....ababa....."],"p":{"a":"#ff7a20","b":"#c83018","c":"#ffd23a","d":"#fff3c0"},"ax":7,"ay":6},"bs1":{"r":[".....a...................","................a........",".........................","........bcbcbcbcb........","......ccccccccccccc......",".....cbcaaaaaaaaacbc....a","....cccaaaaaaaaaaaccc....",".a.cbcaaaadddddaaaacbc...","...ccaaaadddddddaaaacc...","...cbaaadddddddddaaabc...","...ccaaadddddddddaaacc...","...cbaaadddddddddaaabc...","...ccaaaadddddddaaaacc...","...cbcaaaadddddaaaacbc.a.","....cccaaaaaaaaaaaccc....","a....cbcaaaaaaaaacbc.....","......ccccccccccccc......","........bcbcbcbcb........",".........................","........a................","...................a....."],"p":{"a":"#ffd23a","b":"#c83018","c":"#ff7a20","d":"#fff3c0"},"ax":12,"ay":10},"bb1":{"r":[".........a.............a.............",".....................................",".............bcbcbcbcbcb.............","..........ccccccccccccccccc..........",".........bcbcbcbcbcbcbcbcbcb.........",".......cccccccaaaaaaaaaccccccc.......","......cbcbcbaaaaaaaaaaaaabcbcbc......",".....cccccaaaaaaaaaaaaaaaaaccccc....a","....cbcbcaaaaaaaaaaaaaaaaaaacbcbc....","....ccccaaaaaaadddddddaaaaaaacccc....",".a.bcbcbaaaaadddddddddddaaaaabcbcb...","...ccccaaaaadddddddddddddaaaaacccc...","...bcbcaaaaadddddddddddddaaaaacbcb...","...ccccaaaadddddddddddddddaaaacccc...","...bcbcaaaadddddddddddddddaaaacbcb...","...ccccaaaadddddddddddddddaaaacccc...","...bcbcaaaaadddddddddddddaaaaacbcb...","...ccccaaaaadddddddddddddaaaaacccc...","...bcbcbaaaaadddddddddddaaaaabcbcb.a.","....ccccaaaaaaadddddddaaaaaaacccc....","....cbcbcaaaaaaaaaaaaaaaaaaacbcbc....","a....cccccaaaaaaaaaaaaaaaaaccccc.....","......cbcbcbaaaaaaaaaaaaabcbcbc......",".......cccccccaaaaaaaaaccccccc.......",".........bcbcbcbcbcbcbcbcbcb.........","..........ccccccccccccccccc..........",".............bcbcbcbcbcb.............",".....................................",".............a.............a........."],"p":{"a":"#ffd23a","b":"#c83018","c":"#ff7a20","d":"#fff3c0"},"ax":18,"ay":14},"bs2":{"r":[".......a.......................","...................a...........","............bbbbbbb............",".........cbcbcbcbcbcbc.........",".......bbbbbbbbbbbbbbbbb.......","......bcbcbaaaaaaaaabcbcb......",".....bbbbaaaaaaaaaaaaabbbb....a","....bcbcaaaaaadedaaaaaacbcb....",".a..bbbaaaadededededaaaabbb....","...cbcbaaadedededededaaabcbc...","...bbbaaaaedededededeaaaabbb...","...cbcaaaededededededeaaacbc...","...bbbaaadededededededaaabbb...","...cbcaaaededededededeaaacbc...","...bbbaaaaedededededeaaaabbb...","...cbcbaaadedededededaaabcbc...","....bbbaaaadededededaaaabbb..a.","....bcbcaaaaaadedaaaaaacbcb....","a....bbbbaaaaaaaaaaaaabbbb.....","......bcbcbaaaaaaaaabcbcb......",".......bbbbbbbbbbbbbbbbb.......",".........cbcbcbcbcbcbc.........","............bbbbbbb............","...........a...................",".......................a......."],"p":{"a":"#ffd23a","b":"#ff7a20","c":"#c83018","d":"#ff9a40","e":"#3a3640"},"ax":15,"ay":12},"bb2":{"r":["..........a..................a...............",".............................................","................bcbcbcbcbcbcb................",".............bbbbbbbbbbbbbbbbbbb.............","...........cbcbcbcbcbcbcbcbcbcbcbc...........",".........bbbbbbbbbbbbbbbbbbbbbbbbbbb.........","........bcbcbcbcbcaaaaaaaaacbcbcbcbcb........",".......bbbbbbbbaaaaaaaaaaaaaaabbbbbbbb.......","......bcbcbcbaaaaaaaaaaaaaaaaaaabcbcbcb......",".....bbbbbbaaaaaaaaaaaaaaaaaaaaaaabbbbbb....a","....bcbcbcaaaaaaaaadedededaaaaaaaaacbcbcb....","...bbbbbbaaaaaaaaedededededeaaaaaaaabbbbbb...","...cbcbcbaaaaaadedededededededaaaaaabcbcbc...","a.bbbbbbaaaaaadededededededededaaaaaabbbbbb..","..bcbcbcaaaaadedededededededededaaaaacbcbcb..","..bbbbbaaaaaaedededededededededeaaaaaabbbbb..","..bcbcbaaaaaededededededededededeaaaaabcbcb..","..bbbbbaaaaadededededededededededaaaaabbbbb..","..bcbcbaaaaaededededededededededeaaaaabcbcb..","..bbbbbaaaaadededededededededededaaaaabbbbb..","..bcbcbaaaaaededededededededededeaaaaabcbcb..","..bbbbbaaaaaaedededededededededeaaaaaabbbbb..","..bcbcbcaaaaadedededededededededaaaaacbcbcb..","..bbbbbbaaaaaadededededededededaaaaaabbbbbb.a","...cbcbcbaaaaaadedededededededaaaaaabcbcbc...","...bbbbbbaaaaaaaaedededededeaaaaaaaabbbbbb...","....bcbcbcaaaaaaaaadedededaaaaaaaaacbcbcb....","a....bbbbbbaaaaaaaaaaaaaaaaaaaaaaabbbbbb.....","......bcbcbcbaaaaaaaaaaaaaaaaaaabcbcbcb......",".......bbbbbbbbaaaaaaaaaaaaaaabbbbbbbb.......","........bcbcbcbcbcaaaaaaaaacbcbcbcbcb........",".........bbbbbbbbbbbbbbbbbbbbbbbbbbb.........","...........cbcbcbcbcbcbcbcbcbcbcbc...........",".............bbbbbbbbbbbbbbbbbbb.............","................bcbcbcbcbcbcb................",".............................................","...............a..................a.........."],"p":{"a":"#ffd23a","b":"#ff7a20","c":"#c83018","d":"#3a3640","e":"#ff9a40"},"ax":22,"ay":18},"bs3":{"r":["............a.b............",".......b.b.a.b.b.a.b.......","......b.b.a.b.b.a.b.b......",".....b.b.a.b.b.a.b.b.a.....","....b.b.a.b.....b.b.a.b....","...b.b.a...........a.b.b...","..b.b.a.............b.b.a..",".b.b.a...............b.a.b.","b.b.a.................a.b.b",".b.a...................b.b.","b.a.b.................b.b.a",".a.b...................b.a.","a.b.b.................b.a.b",".b.b...................a.b.","b.b.a.................a.b.b",".b.a.b...............a.b.b.","..a.b.b.............a.b.b..","...b.b.a...........a.b.b...","....b.a.b.b.....b.a.b.b....",".....a.b.b.a.b.b.a.b.b.....","......b.b.a.b.b.a.b.b......",".......b.a.b.b.a.b.b.......","............b.a............"],"p":{"a":"#3a3640","b":"#55535f"},"ax":13,"ay":11},"bb3":{"r":["..................a.a.b.a.a..................","...............b.a.a.b.a.a.b.a...............","............a.b.a.a.b.a.a.b.a.a.b............",".........a.a.b.a.a.b.a.a.b.a.a.b.a.a.........","........a.a.b.a.a...........a.b.a.a.b........",".......a.a.b.a.................a.a.b.a.......","......a.a.b.a...................a.b.a.a......",".....a.a.b.........................a.a.b.....","....a.a.b...........................a.b.a....","...a.a.b.............................b.a.a...","..a.a.b...............................a.a.b..",".a.a.b.................................a.b.a.","..a.b...................................b.a..",".a.b.a.................................b.a.a.","a.b.a...................................a.a.b",".b.a.....................................a.b.","b.a.a...................................a.b.a",".a.a.....................................b.a.","a.a.......................................a.a",".a.b.....................................a.a.","a.b.a...................................a.a.b",".b.a.....................................a.b.","b.a.a...................................a.b.a",".a.a.b.................................a.b.a.","..a.b...................................b.a..",".a.b.a.................................b.a.a.","..b.a.a...............................b.a.a..","...a.a.b.............................b.a.a...","....a.b.a...........................b.a.a....",".....b.a.a.........................b.a.a.....","......a.a.b.a...................a.b.a.a......",".......a.b.a.a.................a.b.a.a.......","........b.a.a.b.a...........a.a.b.a.a........",".........a.a.b.a.a.b.a.a.b.a.a.b.a.a.........","............b.a.a.b.a.a.b.a.a.b.a............","...............a.b.a.a.b.a.a.b...............","..................a.a.b.a.a.................."],"p":{"a":"#55535f","b":"#3a3640"},"ax":22,"ay":18},"f_helm":{"r":["..a......a..",".aba....aba.","aca......aca","aba......aba",".abdeedddba.","..ffffffff.."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640"},"ax":-1,"ay":3},"f_spear":{"r":[".a..................","abaa................",".acba...............",".abca...............","..aada..............",".aeffda.............",".aeffag.............","..aef..d............",".aeaf...d...........","..aaea...g..........","....a.....d.........","...........d........","............g.......",".............d......","..............d.....","..............ag....","................da..","................ada.",".................aga","..................a."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#8a6034","e":"#7a2428","f":"#a83a34","g":"#6a4a28"},"ax":4,"ay":5},"g_ready":{"r":[".............a......a........","............aba....aba.......","...........aca......aca......","...........abaaaaaaaaba......","............abdeedddba.......","..........aaaffffffffgaa.....","..........ahhgigggigghha.....","............aaghhhggaa.......","..............aaggaa.........","...............jjjjjj....a...",".aaaaaaaaaaaaaajjjjjjjaaadaa.","aklkklkklkklkklkklkklkglkeeda",".aaaaaaaaaaaagaajmjjahnoodaa.","............ah.ajjmjaanoaa...","............aa.ammmmaana.....","..............aaha.ahaa......","..............aaaa.aaaa......"],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#8a6034","l":"#6a4a28","m":"#3a2a1e","n":"#7a2428","o":"#a83a34"},"ax":18,"ay":17},"g_thrust":{"r":[".......a......a....................","......aba....aba...................",".....aca......aca..................",".....abaaaaaaaaba..................","......abdeedddba...................","....aaaffffffffgaa.................","....ahhgigggigghha.................","......aaghhhggaa...................","........aaggaa.....................",".......jjjjjj....k.k.k.k.k.k...a...",".aaaaaajjjjjjjaaaaaaaaaaaaaaaaadaa.","allmllmllmllmlggglmllmllmllmllmeeda",".aaaagaajnjjahaaaaaaaaaaaaaaoppdaa.","....ah.ajjnjaa.......k.k.k.kopaa...","....aa.annnna..............aoa.....","......aaha.ahaa.............a......","......aaaa.aaaa...................."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#c8c0a8","l":"#8a6034","m":"#6a4a28","n":"#3a2a1e","o":"#7a2428","p":"#a83a34"},"ax":10,"ay":17},"g_recover":{"r":["..........a......a.............",".........aba....aba............","........aca......aca...........","........abaaaaaaaaba...........",".........abdeedddba............",".......aaaffffffffgaa..........",".......ahhgigggigghha..........",".........aaghhhggaa............","...........aaggaa..............","...........jjjjjj..........a...",".aaaaaaaaaajjjjjjjaaaaaaaaadaa.","akllkllkllkllkllklggllkllkleeda",".aaaaaaaagaajmjjahaaaaaanoodaa.","........ah.ajjmjaa.....anoaa...","........aa.ammmma......ana.....","..........aaha.ahaa.....a......","..........aaaa.aaaa............"],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#6a4a28","l":"#8a6034","m":"#3a2a1e","n":"#7a2428","o":"#a83a34"},"ax":14,"ay":17},"g_sw0":{"r":[".a......................","aba.....................",".aca....................","..aca...................","...ada..................","....aea.a......a........",".....adafa....afa.......","......ada......aga......","......afeaaaaaaafa......",".......afdccbbbfa.......",".....aaahhdhhhhhiaa.....",".....ajjikieikiijja.....",".......aaijjdiiaa.......",".........aaiida.........",".........lllllea........","........allllllda.......",".......ailmllmlaia......","......ai.almlla.aea.....","......aj.allmla..ada....","......aa.ammmma...ada...","........aaja.ajaa..aea..","........aaaa.aaaa...ada.",".....................ada","......................a."],"p":{"a":"#0e120a","b":"#7c7a8a","c":"#a8a6b6","d":"#8a6034","e":"#6a4a28","f":"#e8dcc0","g":"#c8b898","h":"#3a3640","i":"#6e9a3a","j":"#46682a","k":"#ffd23a","l":"#5a4030","m":"#3a2a1e"},"ax":12,"ay":22},"g_sw1":{"r":["............a......a....................","...........aba....aba...................","..........aca......aca..................","..........abaaaaaaaaba..................","...........abdeedddba...................",".........aaaffffffffgaa.................",".........ahhgigggigghha.................","..........aaaghhhggaa...................",".........ajjkaaggaa.....................","..........aaajjkjllaa...................","............alllljkjjaaaa...............","...........aglmllmlagkjjkaaaa...........","..........ag.almlla.aaaaajjkjaaaa.......","no........ah.allmla......aaaajkjjaaaaaa.","no........aa.ammmma..........aaaakjjeeda","no..........aaha.ahaa..........onaaaaaa.","nno.........aaaa.aaaa.........onn.......",".nno........................oonn........","...nnoo....................oon..........",".....nnnoo............oo.oon............","........nnonnoonnoonoonnn..............."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#8a6034","k":"#6a4a28","l":"#5a4030","m":"#3a2a1e","n":"#f0e8d0","o":"#c8c0a8"},"ax":16,"ay":17},"g_sw2":{"r":["............a......a................","...........aba....aba...............","..........aca......aca..............","..........abaaaaaaaaba..............","...........adeffeeeba...............",".........aaagdhgggggiaa.............",".........ajjikidikiijja.............","...........aaijjdhiaa...............",".............aaiiadaa...............",".............lllllldha..............","............alllllllada......m......","...........ailnllnlaiadaa....omm....","..........ai.alnlla.a.ahda....om....","mo........aj.allnla....aadaa...om...","mo........aa.annnna......ahda..om...","mo..........aaja.ajaa.....aadaaom...","mmo.........aaaa.aaaa.......ahomm...",".mmm........................oomma...","...mmo....................oomm.afa..",".....mmmmo............o.oomm....afa.",".........mmmomoomomomommm........aea"],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#8a6034","e":"#7c7a8a","f":"#a8a6b6","g":"#3a3640","h":"#6a4a28","i":"#6e9a3a","j":"#46682a","k":"#ffd23a","l":"#5a4030","m":"#f0e8d0","n":"#3a2a1e","o":"#c8c0a8"},"ax":16,"ay":17},"b_w0":{"r":[".....................",".....a.aaaaaa........","...aabacddddca.......","..aaaecfceecfceaa.a..",".abaggdhdddhddggaaia.",".ajkaaadgggddaa.alha.","aeeeeeeaaddaa...abala","ammnmmmooooob..ama.a.","apmmmmaoooopooajjja..","apmmmadoqobqodjrjjka.","apppadpaopooaajcjkka.",".aaaagaaboqoaajjkkka.","....aa.aqqqqaaakkka..","....aaaa...aaaa......"],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#5a3a1e","f":"#9ae0d8","g":"#46682a","h":"#ffd23a","i":"#fff3c0","j":"#3a3640","k":"#26252b","l":"#ff9a40","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#6a4a28","q":"#3a2a1e","r":"#8a889a"},"ax":10,"ay":14},"b_w1":{"r":[".....a.aaaaaa........","...aabacddddca.......","..aaaecfceecfceaa.a..",".abaggdhdddhddggaaia.",".ajkaaadgggddaa.alha.","aeeeeeeaaddaa...abala","ammnmmmooooob..ama.a.","apmmmmaoooopooajjja..","apmmmadoqobqodjrjjka.","apppadpaopooaajcjkka.",".aaaagaaboqoaajjkkka.","....aa.aqqqqaaakkka..",".......aagagaaaaaa...",".......aaaaaaa......."],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#5a3a1e","f":"#9ae0d8","g":"#46682a","h":"#ffd23a","i":"#fff3c0","j":"#3a3640","k":"#26252b","l":"#ff9a40","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#6a4a28","q":"#3a2a1e","r":"#8a889a"},"ax":10,"ay":14},"b_i1":{"r":[".....a.aaaaaaa.......","...aabacddddcceaa.a..","..aaaecfceecfdggaaia.",".abaggdhdddhdaa.alha.",".ajkaaadgggdd...abala","aeeeeeeaaddaa..ama.a.","ammnmmmoooooboajjja..","apmmmmaoooopodjrjjka.","apmmmadoqobqoajcjkka.","apppadpaopooaajjkkka.",".aaaagaaboqoaaakkka..","....aa.aqqqqaaaaaa...","......aaga.agaa......","......aaaa.aaaa......"],"p":{"a":"#0e120a","b":"#a87c4c","c":"#55535f","d":"#6e9a3a","e":"#5a3a1e","f":"#9ae0d8","g":"#46682a","h":"#ffd23a","i":"#fff3c0","j":"#3a3640","k":"#26252b","l":"#ff9a40","m":"#8a6034","n":"#d8b860","o":"#5a4030","p":"#6a4a28","q":"#3a2a1e","r":"#8a889a"},"ax":10,"ay":14},"r_body":{"r":["....a......a....","...aba....aba...","..aca......aca..","..abaaaaaaaaba..","...abdeedddba...",".aaaffffffffgaa.",".ahhgigggigghha.","...aaghhhggaa...",".....aaggaa.....","....ajjjjjja....","...agjjjjjjga...","..aagjmjjmjha...","..ag.ppppppa....",".....pqqqrp.....","....pqqqqqrp....","...pqssqqqqrp...","..pqstuvqquvrp..","..pqwtvvtqvvrp..",".pqqttttqqqqrrp.",".prrrxxxrrrryyp.",".prrrrrrrrrryyp.",".pppzpzpzpzpzpp."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#6a4a28","l":"#8a6034","m":"#3a2a1e","n":"#7a2428","o":"#a83a34","p":"#1a0806","q":"#c8483a","r":"#8a2622","s":"#f4a08a","t":"#6a1a18","u":"#ffffff","v":"#0a0a0a","w":"#8a2a24","x":"#4a1210","y":"#7a201c","z":"#140605"},"ax":8,"ay":22},"g_body":{"r":["....a......a.....","...aba....aba....","..aca......aca...","..abaaaaaaaaba...","...abdeedddba....",".aaaffffffffgaa..",".ahhgigggigghha..","...aaghhhggaa....",".....aaggaa......",".....jjjjjj......","....ajjjjjjja....","...agjjjjjjjga...","..agaajmjjaha....","..ah.ajjmjaa.....","..aa.ammmma......","....aaha.ahaa....","....aaaa.aaaa...."],"p":{"a":"#0e120a","b":"#e8dcc0","c":"#c8b898","d":"#7c7a8a","e":"#a8a6b6","f":"#3a3640","g":"#6e9a3a","h":"#46682a","i":"#ffd23a","j":"#5a4030","k":"#6a4a28","l":"#8a6034","m":"#3a2a1e","n":"#7a2428","o":"#a83a34"},"ax":8,"ay":17}};
  const CV = {}, CW = {};
  const cv = k => CV[k] || (CV[k] = gCanvas(fromRows(F[k].r), F[k].p));
  const cw = k => { if (CW[k]) return CW[k]; const s = cv(k), [c, g] = mkCanvas(s.width, s.height); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); return (CW[k] = c); };
  // 궤적(찌른 줄 · 휘두른 원) 칸을 뺀 그림 — 외곽선(오오라) 실루엣에는 몸만 들어가게
  const TRAIL = ['#c8c0a8', '#f0e8d0'], CN = {};
  const cn = k => { if (CN[k]) return CN[k]; const f = F[k], bad = Object.keys(f.p).filter(ch => TRAIL.includes(f.p[ch]));
    return (CN[k] = bad.length ? gCanvas(fromRows(f.r.map(r => r.split('').map(ch => bad.includes(ch) ? '.' : ch).join(''))), f.p) : cv(k)); };
  // 그림 k를 기준점(ax, ay 칸)이 (x, y)에 오게 — flip이면 좌우 반전
  function put(k, x, y, flip, white, alpha) {
    const f = F[k], s = white ? cw(k) : cv(k), X = Math.round(x / 2) * 2, Y = Math.round(y / 2) * 2;
    const A = !white && AUR ? pxAuraCv(cn(k), AUR) : null; // 준엘리트 외곽선 한 줄 (다른 장 준엘리트와 같은 방식 — 그림마다 테두리)
    ctx.save(); if (alpha != null && alpha !== 1) ctx.globalAlpha = alpha;
    if (flip) { ctx.translate(X, Y); ctx.scale(-1, 1); if (A) ctx.drawImage(A.c, -f.ax * 2 - A.p, -f.ay * 2 - A.p); ctx.drawImage(s, -f.ax * 2, -f.ay * 2); }
    else { if (A) ctx.drawImage(A.c, X - f.ax * 2 - A.p, Y - f.ay * 2 - A.p); ctx.drawImage(s, X - f.ax * 2, Y - f.ay * 2); }
    ctx.restore();
  }
  const BLAST_E = () => 46 * STG().hpMul; // 오폭: 몬스터가 받는 피해 (일반 고블린 한 마리 남짓)

  // ---------------------------------------------------------------- 폭발 (플레이어 · 주변 몬스터)
  function blast(x, y, r, dmg, src, big) {
    const P = G.player;
    if (!P.dead && Math.hypot(P.x - x, (P.y - y) * 1.2) < r + P.r) hurtPlayer(dmg, src && !src.dead ? src : null);
    const eDmg = BLAST_E() * (big ? 1.6 : 1);
    for (const o of G.enemies.slice()) {
      if (o.dead || o === src || o.type === 'boss' || isDummy(o) || o.type === 'flag') continue;
      if (Math.hypot(o.x - x, (o.y - y) * 1.2) > r + o.r) continue;
      const v = Math.round(eDmg * (1 - (o.def || 0) / ((o.def || 0) + 500)));
      o.hp -= v; o.flash = 0.12; o.hitT = time;
      const ang = Math.atan2(o.y - y, o.x - x), kb = 160 * (o.kbRes == null ? 1 : o.kbRes); o.vx += Math.cos(ang) * kb; o.vy += Math.sin(ang) * kb; o.lastAng = ang;
      G.nums.push({ x: o.x, y: o.y - 22, v: String(v), t: 0.6, c: '#ffb060', s: 1 });
      if (o.hp <= 0) killEnemy(o);
    }
    G.fx.push({ kind: 'pxboom', x, y, big: !!big, t: 0.42, max: 0.42 });
    for (let i = 0; i < (big ? 26 : 16); i++) { const a = rand(0, TAU), sp = rand(60, big ? 220 : 160); G.parts.push({ x, y: y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 50, t: rand(0.3, 0.7), c: pick(['#ffd23a', '#ff7a20', '#3a3640', '#55535f']), g: 260, floor: y + rand(-6, 8) }); }
    splat(x, y, big ? 26 : 16, '40,32,26'); dust(x, y, big ? 12 : 6);
    addShake(big ? 7 : 4); sfx('blast');
  }

  // ---------------------------------------------------------------- 점액 라이더
  function updRider(e, dt, d, a, moveTo) {
    const P = G.player; e.squash = Math.max(0, (e.squash || 0) - dt);
    if (e.state === 'aim') { if (e.t <= 0) { /* 찌르기는 예고 onFire에서 */ } return; }
    if (e.state === 'thrust') { if (e.t <= 0) { e.state = 'recover'; e.t = 0.4; e.atkFr = 'recover'; e.cd = rand(1.1, 1.7); } return; }
    if (e.state === 'swing0') { e.swk = e.swTele ? Math.min(1, e.swTele.t / e.swTele.dur) : 1; return; }
    if (e.state === 'swing') { if (e.t <= 0) { e.state = 'recover'; e.t = SW_R; e.atkFr = 'sw2'; e.cd = rand(1.4, 2.0); } return; }
    if (e.state === 'aim2') return;
    if (e.state === 'rcharge') {
      const sp = 290; e.x += Math.cos(e.lockAng) * sp * dt; e.y += Math.sin(e.lockAng) * sp * dt;
      e.x = clamp(e.x, A.x0 + 12, A.x1 - 12); e.y = clamp(e.y, A.y0 + 12, A.y1 - 12);
      e.jabT = (e.jabT || 0) - dt; e.walk += dt * 10;
      if (e.jabT <= 0) { e.jabT = 0.13; e.jab = !e.jab;
        hitShape({ shape: 'cone', x: e.x, y: e.y, ang: e.lockAng, arc: 70 * DEG, r: 40, owner: e }, e.atk * 0.55);
        if (e.jab) { sfx('swing', rand(1.1, 1.3)); dust(e.x - Math.cos(e.lockAng) * 8, e.y, 2); } }
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.6; e.atkFr = 'recover'; e.cd = rand(2.0, 2.8); e.squash = 0.18; }
      return;
    }
    if (e.state !== 'chase') return;
    e.atkFr = null;
    if (e.hop) { stepHop(e, dt); return; }
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (e.cd <= 0) {
      if (d > 110 && d < 260 && Math.random() < 0.5) { // 돌진 연속 찌르기
        e.state = 'aim2'; e.lockAng = a; e.face = Math.cos(a) >= 0 ? 1 : -1; alertMark(e, 50, true); sfx('warn');
        G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 230, w: 26, t: 0, dur: 0.75, owner: e,
          onFire: () => { e.state = 'rcharge'; e.t = 0.75; e.jabT = 0; sfx('growl', 1.2); } });
        return;
      }
      if (d < 64) {
        if (Math.random() < 0.4 || d < 30) { // 휘두르기: 둘레 원형
          e.state = 'swing0'; alertMark(e, 46); sfx('warn', 0.9);
          const tw = { shape: 'circle', x: e.x, y: e.y, r: 50, t: 0, dur: 0.6, owner: e }; e.swTele = tw;
          G.tele.push(Object.assign(tw, {
            onFire: tt => { hitShape({ shape: 'circle', x: e.x, y: e.y, r: 50 }, e.atk * 1.1); e.state = 'swing'; e.t = SW_T; e.swTele = null; sfx('heavy', 0.9); dust(e.x, e.y, 6); } }));
        } else { // 찌르기
          e.state = 'aim'; e.lockAng = a; e.face = Math.cos(a) >= 0 ? 1 : -1; e.t = 0.5;
          G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 74, w: 18, t: 0, dur: 0.5, owner: e,
            onFire: tt => { hitShape(tt, e.atk); e.state = 'thrust'; e.t = 0.2; e.x += Math.cos(e.lockAng) * 6; e.y += Math.sin(e.lockAng) * 6; sfx('swing', 0.9); } });
        }
        return;
      }
    }
    // 깡충 이동 (가까우면 옆으로 맴돎)
    e.hopT = (e.hopT || 0) - dt;
    if (e.hopT <= 0) { e.hopT = rand(0.18, 0.38); const ang = d > 50 ? a + rand(-0.3, 0.3) : a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
      e.hop = { t: 0, dur: 0.4, ang: steer(e, ang), sp: e.spd * 1.2, h: 8 }; }
  }
  // v3.53 창은 몸(r_body)과 따로 그림 — 찌르기 · 돌진은 겨눈 방향 그대로(위 · 아래도), 휘두르기는 몸 둘레를 한 바퀴 반 돌며 궤적을 남김
  const SPC = { o: '#0e120a', s1: '#8a6034', s2: '#6a4a28', m1: '#a8a6b6', m2: '#7c7a8a', m3: '#e8e6f0', r1: '#a83a34', r2: '#7a2428', t1: '#f0e8d0', t2: '#c8c0a8' };
  const SW_T = 0.28, SW_R = 0.45, SW_ALL = SW_T + SW_R * 0.6; // 휘두르기 시간 · 회복 (회전은 회복 앞부분까지 이어서 감속)
  const cel = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2); };
  function spearLine(gx, gy, vx, vy, back, fwd, white) { // 쥔 곳(gx, gy)에서 v 방향(길이 1 이하 = 원근으로 짧아짐)으로
    const L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L, nx = -uy, ny = ux, a0 = -back * L, a1 = fwd * L, W = c => white ? '#ffffff' : c, pts = [];
    for (let d = a0; d <= a1; d += 1) pts.push(d);
    for (const d of pts) { const x = gx + ux * d, y = gy + uy * d; cel(x + nx * 2, y + ny * 2, W(SPC.o)); cel(x - nx * 2, y - ny * 2, W(SPC.o)); } // 외곽선
    cel(gx + ux * (a0 - 2), gy + uy * (a0 - 2), W(SPC.o)); cel(gx + ux * (a1 + 2), gy + uy * (a1 + 2), W(SPC.o));
    const hb = Math.max(a0, a1 - 9 * Math.max(0.6, L));
    for (let d = hb + 1; d <= a1 - 3; d += 1) { const x = gx + ux * d, y = gy + uy * d; for (const sg of [1, -1]) { cel(x + nx * 2 * sg, y + ny * 2 * sg, W(SPC.m2)); cel(x + nx * 4 * sg, y + ny * 4 * sg, W(SPC.o)); } } // 창날 넓은 부분
    let i = 0; for (const d of pts) { const x = gx + ux * d, y = gy + uy * d; cel(x, y, W(d > hb ? (d > a1 - 4 ? SPC.m3 : SPC.m1) : (Math.floor((d - a0) / 2) % 3 === 0 ? SPC.s2 : SPC.s1))); i++; }
    const rd = hb - 2, rx = gx + ux * rd, ry = gy + uy * rd, fl = Math.floor(time * 10) % 2; // 붉은 천: 늘 아래로 처져 나부낌
    for (let k = 0; k < 3; k++) cel(rx - ux * 2 * k + (fl && k === 2 ? 2 : 0), ry + 2 + 2 * k, W(k % 2 ? SPC.r2 : SPC.r1));
  }
  function hand(gx, gy, white) { cel(gx, gy, white ? '#ffffff' : '#6e9a3a'); cel(gx, gy + 2, white ? '#ffffff' : '#46682a'); }
  function speedLines(gx, gy, ux, uy, fwd) { const nx = -uy, ny = ux, off = Math.floor(time * 60) % 6;
    for (const sg of [1, -1]) for (let d = fwd - 34 + off; d < fwd - 8; d += 6) for (let q = 0; q < 3; q += 1) cel(gx + ux * (d + q * 2) + nx * 6 * sg, gy + uy * (d + q * 2) + ny * 6 * sg, q ? SPC.t2 : SPC.t1); }
  function swingTrail(cx, cy, th, dir, span, R, front) { // 창끝이 지나간 초승달 궤적: 최근일수록 두껍고 밝음 (front: 앞쪽 반 / 뒤쪽 반)
    let n = 0; for (let d = 0; d <= span; d += 0.035, n++) { const ph = th - dir * d, sy = Math.sin(ph); if ((sy >= 0) !== front) continue; const k = 1 - d / span;
      if (k < 0.25 && n % 2) continue; const cs = Math.cos(ph), T = k > 0.66 ? 3 : k > 0.3 ? 2 : 1;
      for (let q = 0; q < T; q++) { const rr = R - q * 2.4; cel(cx + cs * rr, cy + sy * rr * 0.55, q === 0 && k > 0.45 ? SPC.t1 : SPC.t2); } }
  }
  const easeO = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  const ST_ALIAS = { faim: 'aim', fthrust: 'thrust', fsw0: 'swing0', fswing: 'swing' }; // 낙마한 고블린도 같은 창 동작
  function riderSpear(e0, sc = 1) { const st = ST_ALIAS[e0.state] || e0.state, e = st === e0.state ? e0 : Object.assign(Object.create(e0), { state: st }); const r = riderSpear0(e); if (r && sc !== 1) { r.back *= sc; r.fwd *= sc; } return r; }
  function riderSpear0(e) { // 지금 자세의 창 { vx, vy, back, fwd, lines, trail }
    const f = e.face || 1, la = e.lockAng != null ? e.lockAng : (f > 0 ? 0 : Math.PI), cx = Math.cos(la), sy = Math.sin(la);
    if (e.state === 'aim' || e.state === 'aim2') { const k = Math.min(1, e.glow || 0); return { vx: cx, vy: sy, back: 24 + 6 * k, fwd: 28 - 6 * k }; }
    if (e.state === 'thrust') return { vx: cx, vy: sy, back: 8, fwd: 46, lines: e.t > 0.06 };
    if (e.state === 'rcharge') return e.jab ? { vx: cx, vy: sy, back: 8, fwd: 46, lines: true } : { vx: cx, vy: sy, back: 22, fwd: 30 };
    if (e.state === 'recover' && e.atkFr === 'recover') { const k = easeO(1 - (e.t || 0) / 0.4); return { vx: cx, vy: sy, back: 8 + 14 * k, fwd: 46 - 16 * k }; }
    const th0 = f > 0 ? Math.PI : 0, dir = -f;
    if (e.state === 'swing0') { const k = e.swk != null ? e.swk : Math.min(1, e.glow || 0); return { vx: Math.cos(th0 - dir * 0.5 * k), vy: Math.sin(th0 - dir * 0.5 * k) * 0.55 - 0.45 * k, back: 16, fwd: 32 }; } // 뒤로 크게 젖힘
    let s = null; if (e.state === 'swing') s = SW_T - Math.max(0, e.t); else if (e.state === 'recover' && e.atkFr === 'sw2') s = SW_T + SW_R - Math.max(0, e.t);
    if (s != null) { const u = Math.min(1, s / SW_ALL), th = th0 + dir * Math.PI * 3 * easeO(u), spd = 3 * Math.pow(1 - u, 2);
      return { vx: Math.cos(th), vy: Math.sin(th) * 0.55, back: 16, fwd: 32, pivot: true, trail: { th, dir, span: Math.min(Math.PI * 3 * easeO(u), 0.6 + 3.0 * Math.min(1, spd * 0.8)), w: spd } }; }
    return null;
  }
  function drawSpearPose(e, SP, body, x0, oy, hy, hx, white, flip, al) { // body 그림 + 따로 그린 창 (hy: 쥔 높이 · hx: 앞으로 내민 손)
    const aimSt = e.state === 'aim' || e.state === 'aim2' || e.state === 'swing0' || e.state === 'faim' || e.state === 'fsw0';
    const sh = aimSt && e.glow > 0.6 ? (Math.floor(time * 20) % 2) * 2 : 0;
    const ox = x0 + sh, py = oy - hy, gx = SP.pivot ? ox + SP.vx * 6 : ox + e.face * hx, gy = SP.pivot ? py + SP.vy * 6 : py, behind = SP.vy < -0.15 && !SP.trail; // 휘두를 땐 몸 가운데를 축으로 손도 같이 돎
    const A = () => { if (al != null && al !== 1) ctx.globalAlpha = al; };
    const T = SP.trail && SP.trail.w > 0.12 ? SP.trail : null, TR = SP.fwd + 8;
    ctx.save(); A(); if (T && !white) swingTrail(ox, py, T.th, T.dir, T.span, TR, false);
    if (behind || (SP.trail && SP.vy < 0)) { spearLine(gx, gy, SP.vx, SP.vy, SP.back, SP.fwd, white); ctx.restore(); put(body, ox, oy, flip, white, al); ctx.save(); A(); hand(gx, gy, white); }
    else { ctx.restore(); put(body, ox, oy, flip, white, al); ctx.save(); A(); spearLine(gx, gy, SP.vx, SP.vy, SP.back, SP.fwd, white); hand(gx, gy, white); if (SP.lines && !white) { const L = Math.hypot(SP.vx, SP.vy) || 1; speedLines(gx, gy, SP.vx / L, SP.vy / L, SP.fwd); } }
    if (T && !white) swingTrail(ox, py, T.th, T.dir, T.span, TR, true);
    ctx.restore();
  }
  function drawRider(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, z = e.z || 0;
    drawShadow(e.x, e.y + 1, 12 * (1 - Math.min(0.5, z / 60)));
    if (e.dead) { put('r_slime', e.x, e.y + 2 + ya, flip, white, al); return; } // 낙마: 슬라임만
    const SP = riderSpear(e);
    if (SP && !e.dead) { drawSpearPose(e, SP, 'r_body', e.x, e.y + 2 + ya - z, 23, 7, white, flip, al); return; } // v3.53 몸 + 따로 그린 창
    let k = 'r_idle';
    if (e.state === 'aim' || e.state === 'aim2') k = 'r_ready';
    else if (e.state === 'thrust') k = 'r_thrust';
    else if (e.state === 'rcharge') k = e.jab ? 'r_thrust' : 'r_recover';
    else if (e.state === 'swing0') k = 'r_sw0';
    else if (e.state === 'swing') k = e.t > 0.14 ? 'r_sw1' : 'r_sw2';
    else if (e.state === 'recover' && e.atkFr) k = 'r_' + e.atkFr;
    else if (z > 0.5) k = 'r_air';
    else if (e.squash > 0) k = 'r_crouch';
    const sh = (e.state === 'aim' || e.state === 'aim2' || e.state === 'swing0') && e.glow > 0.6 ? (Math.floor(time * 20) % 2) * 2 : 0;
    put(k, e.x + sh, e.y + 2 + ya - z, flip, white, al);
  }

  // ---------------------------------------------------------------- 고블린 폭탄병
  function toss(e, tx, ty) {
    tx = clamp(tx, A.x0 + 12, A.x1 - 12); ty = clamp(ty, A.y0 + 12, A.y1 - 12);
    const dur = 0.9, bo = { bomber: e }, dmg = e.atk;
    G.fx.push({ kind: 'lob', bomb: true, x0: e.x + e.face * 10, y0: e.y - 22, gy0: e.y, x1: tx, y1: ty, h: 52, d0: 0, t: dur, max: dur, owner: bo });
    G.tele.push({ shape: 'circle', x: tx, y: ty, r: 32, t: 0, dur, owner: bo, onFire: tt => blast(tt.x, tt.y, tt.r, dmg, e, false) });
    sfx('swing', 0.8);
  }
  function updBomber(e, dt, d, a, moveTo) {
    const P = G.player;
    if (!e.rushing && e.hp < e.maxHp * 0.3 && (e.state === 'chase' || e.state === 'recover')) { // 자폭 시작
      e.rushing = true; e.state = 'rush'; e.t = 3.5; e.spd0 = e.spd; alertMark(e, 40, true); sfx('warn'); sfx('growl', 1.4);
    }
    if (e.state === 'rush') {
      e.face = Math.cos(a) > 0 ? 1 : -1; moveTo(a, e.spd0 * 2.4);
      if (Math.random() < dt * 14) G.parts.push({ x: e.x + e.face * 4, y: e.y - 26, vx: rand(-20, 20), vy: -rand(20, 50), t: 0.35, c: pick(['#ffd23a', '#ff9a40', '#fff3c0']), g: 0, glow: true });
      if (d < 28 || e.t <= 0) {
        e.state = 'fuse'; sfx('warn', 1.2);
        G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 58, t: 0, dur: 0.75, owner: e, heavy: true,
          onFire: tt => { e.exploded = true; blast(e.x, e.y, 58, e.atk * 1.6, e, true); if (!e.dead) { e.hp = 0; killEnemy(e); } } });
      }
      return;
    }
    if (e.state === 'fuse') { if (Math.random() < dt * 20) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(18, 30), vx: 0, vy: -30, t: 0.3, c: '#ffd23a', g: 0, glow: true }); return; }
    if (e.state === 'hug') {
      if (e.t <= 0) { e.state = 'toss'; e.t = 0.28; toss(e, P.x, P.y);
        if (e.two) { const pa = a + Math.PI / 2, o = rand(40, 60) * (Math.random() < 0.5 ? 1 : -1); e.second = { x: P.x + Math.cos(pa) * o + Math.cos(a) * rand(-20, 30), y: P.y + Math.sin(pa) * o + Math.sin(a) * rand(-20, 30) }; e.secT = 0.32; } }
      return;
    }
    if (e.state === 'toss') {
      if (e.second) { e.secT -= dt; if (e.secT <= 0) { toss(e, e.second.x, e.second.y); e.second = null; e.t = 0.28; } return; }
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.4; e.cd = rand(2.0, 2.8); }
      return;
    }
    if (e.state !== 'chase') return;
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (d < 120) moveTo(a + Math.PI, e.spd); else if (d > 210) moveTo(a, e.spd); else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.5);
    if (Math.random() < dt * 0.5) e.strafe = -(e.strafe || 1);
    if (e.cd <= 0 && d < 290) { e.state = 'hug'; e.t = 0.5; e.two = Math.random() < 0.35; sfx('swing', 1.4); }
  }
  function drawBomber(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0;
    drawShadow(e.x, e.y + 1, 8);
    const mv = e.walk !== e.bwPrev; if (mv) e.bwMove = time; e.bwPrev = e.walk; const moving = time - (e.bwMove || -9) < 0.12;
    let k = moving ? (Math.floor(e.walk * 0.9) % 2 ? 'b_w0' : 'b_w1') : (Math.floor(time * 2.6 + e.x * 0.01) % 3 === 2 ? 'b_i1' : 'b_idle'), bob = 0; // v3.53 걷기 2프레임 · 대기(폭탄을 손에서 통통 튕김)
    if (e.state === 'hug') k = 'b_wind';
    else if (e.state === 'toss') k = 'b_throw';
    else if (e.state === 'rush' || e.state === 'fuse') k = Math.floor(time * (e.state === 'fuse' ? 16 : 8)) % 2 ? 'b_rush1' : 'b_rush0';
    put(k, e.x, e.y + 2 + ya + bob, flip, white, al);
  }

  // ---------------------------------------------------------------- 낙마한 고블린: 투구 · 창을 일반 고블린 몸에 겹쳐 그림 (머리 · 앞팔 움직임을 따라감)
  function drawFallen(e, x, by, flip, o, off) {
    if (!o || o.white) return;
    const F2 = flip ? -1 : 1, ox = x - 14 * F2, oy = by - 28;
    const hd = (off && off.head) || [0, 0], af = (off && off.armF) || [0, 0];
    const at = (k, d) => { const f = F[k], s = cv(k), X = Math.round((ox + d[0] * 2 * F2) / 2) * 2, Y = Math.round((oy + d[1] * 2) / 2) * 2; // GOB 원점 기준 (머리 · 앞팔 자세 따라)
      ctx.save(); if (o.alpha != null && o.alpha !== 1) ctx.globalAlpha = o.alpha;
      if (flip) { ctx.translate(X, Y); ctx.scale(-1, 1); ctx.drawImage(s, -f.ax * 2, -f.ay * 2); } else ctx.drawImage(s, X - f.ax * 2, Y - f.ay * 2);
      ctx.restore(); };
    at('f_spear', af); at('f_helm', hd);
  }

  // ---------------------------------------------------------------- 폭탄 투사체 · 도트 폭발
  function drawBombLob(f, p) {
    const k = p; if (k < 0) return;
    const x = f.x0 + (f.x1 - f.x0) * k, gy = f.gy0 + (f.y1 - f.gy0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * f.h;
    dshEll(ctx, x, gy, 4, 2, 0.5);
    put(Math.floor(time * 12) % 2 ? 'bomb1' : 'bomb0', x, y + 6, f.x1 < f.x0, false, 1);
  }
  function drawBoom(f) {
    const p = 1 - f.t / f.max, i = Math.min(3, Math.floor(p * 4)), k = (f.big ? 'bb' : 'bs') + i;
    put(k, f.x, f.y - (f.big ? 10 : 6), false, false, i === 3 ? 0.8 : 1);
  }

  // ---------------------------------------------------------------- 낙마한 고블린: 걸어서 쫓아와 창으로 찌르기 · 휘두르기 (돌진 연속 찌르기는 없음)
  function updFallen(e, dt, d, a, moveTo) {
    if (e.state === 'faim' || e.state === 'fsw0') return;
    if (e.state === 'fthrust') { if (e.t <= 0) { e.state = 'recover'; e.t = 0.4; e.atkFr = 'recover'; e.cd = rand(1.0, 1.6); } return; }
    if (e.state === 'fswing') { if (e.t <= 0) { e.state = 'recover'; e.t = 0.45; e.atkFr = 'sw2'; e.cd = rand(1.3, 1.9); } return; }
    if (e.state !== 'chase') return;
    e.atkFr = null; e.face = Math.cos(a) > 0 ? 1 : -1;
    if (d < 58 && e.cd <= 0) {
      if (Math.random() < 0.35 || d < 22) {
        e.state = 'fsw0'; sfx('warn', 0.9);
        G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 42, t: 0, dur: 0.55, owner: e,
          onFire: () => { hitShape({ shape: 'circle', x: e.x, y: e.y, r: 42 }, e.atk * 1.1); e.state = 'fswing'; e.t = 0.28; sfx('heavy', 1.0); dust(e.x, e.y, 4); } });
      } else {
        e.state = 'faim'; e.lockAng = a; e.face = Math.cos(a) >= 0 ? 1 : -1;
        G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 64, w: 16, t: 0, dur: 0.45, owner: e,
          onFire: tt => { hitShape(tt, e.atk); e.state = 'fthrust'; e.t = 0.2; e.x += Math.cos(e.lockAng) * 5; e.y += Math.sin(e.lockAng) * 5; sfx('swing', 1.0); } });
      }
      return;
    }
    if (d > 26) moveTo(a, e.spd);
  }
  const isFallenAtk = e => e.helm && !e.dead && (e.state === 'faim' || e.state === 'fthrust' || e.state === 'fsw0' || e.state === 'fswing' || (e.state === 'recover' && e.atkFr));
  function drawFallenAtk(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0;
    drawShadow(e.x, e.y + 1, 8);
    const SP = riderSpear(e, 0.85); if (SP) { drawSpearPose(e, SP, 'g_body', e.x, e.y + 2 + ya, 12, 6, white, flip, al); return; } // v3.55 라이더와 같은 창 동작 (조금 짧은 창)
    let k = 'g_ready';
    if (e.state === 'fthrust') k = 'g_thrust'; else if (e.state === 'fsw0') k = 'g_sw0'; else if (e.state === 'fswing') k = e.t > 0.14 ? 'g_sw1' : 'g_sw2'; else if (e.state === 'recover' && e.atkFr) k = 'g_' + e.atkFr;
    const sh = (e.state === 'faim' || e.state === 'fsw0') && e.glow > 0.6 ? (Math.floor(time * 20) % 2) * 2 : 0;
    put(k, e.x + sh, e.y + 2 + ya, flip, white, al);
  }
  // 준엘리트 외곽선 한 줄 (다른 장 준엘리트와 같은 도트 오오라)
  const AURA = { grider: '#ff6a50', gbomber: '#ffc040' };
  let AUR = null;
  function withLine(e, al, fn) { AUR = e.flash > 0 || e.dead || al < 0.5 ? null : [AURA[e.type], 1]; try { fn(); } finally { AUR = null; } }
  return { AURA, withLine, updFallen, isFallenAtk, drawFallenAtk, updRider, drawRider, updBomber, drawBomber, drawFallen, drawBombLob, drawBoom, blast };
})();


// ---- 연결
SEMI_T.add('grider');
 SEMI_T.add('gbomber');

NM_AURA.grider = [GSEMI.AURA.grider, 1];
 NM_AURA.gbomber = [GSEMI.AURA.gbomber, 1];
 // 휘두름 궤적 색도 같게
{ const o = makeEnemy; makeEnemy = function (type, x, y) { const e = o.apply(this, arguments);
    if (e && e.type === 'grider') { e.semiName = STR('monsters.ch1_meadow.makeEnemy.1'); e.tall = 50; e.z = 0; e.squash = 0; }
    else if (e && e.type === 'gbomber') { e.semiName = STR('monsters.ch1_meadow.makeEnemy.2'); e.tall = 34; }
    return e; }; }

{ const o = killEnemy; killEnemy = function (e, silent) { const r = o.apply(this, arguments);
    if (e && e.type === 'grider' && !silent && G.dun) { // 낙마: 고블린이 굴러떨어져 계속 싸움
      const g = makeEnemy('goblin', clamp(e.x + e.face * 6, A.x0 + 10, A.x1 - 10), e.y + 2); g.gv = 0; g.helm = true; g.rise = 0; g.vx = -e.face * 90; g.vy = 0; g.cd = 0.9; g.state = 'stun'; g.t = 0.5;
      G.enemies.push(g); dust(g.x, g.y, 6); sfx('crunch', 0.8); }
    return r; }; }

{ const o = nrBiped; nrBiped = function (e, map, pal, x, by, flip, op, M) { const off = o.apply(this, arguments); if (e && e.helm && !e.dead) GSEMI.drawFallen(e, x, by, flip, op, off); return off; }; }

{ const o = drawLob; drawLob = function (f, p) { if (f.bomb) return GSEMI.drawBombLob(f, p); return o.apply(this, arguments); }; }

{ const o = drawFx; drawFx = function (f) { if (f.kind === 'pxboom') { ctx.save(); GSEMI.drawBoom(f); ctx.restore(); return; } return o.apply(this, arguments); }; }

// 웨이브: 1장 전투방 등급은 1 · 2 · 6 · 7뿐 — 라이더 2등급 · 7등급, 폭탄병 6등급 · 7등급 (한 방에 한 종씩 웨이브를 나눠서)
PHASES_MEADOW[2][1].push(['grider', 1]);
 PHASES_MEADOW[6][2].push(['gbomber', 1]);
 PHASES_MEADOW[7][1].push(['gbomber', 1]);
 PHASES_MEADOW[7][2].push(['grider', 1]);

;
