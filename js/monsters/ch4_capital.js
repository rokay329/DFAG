'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/ch4_capital.js — v4.26 코드 재분류 (옛 world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
 // 난입자
  // ================================================================ v1.24 STAGE 4 몬스터 — 죽은 왕국의 시민·신하·근위대 (2px 칸 · 검은 외곽선 · 왼쪽 위 빛)
  // 재 망자·잉걸 나방·재사냥개는 구울·까마귀·사냥개의 움직임을 쓰고 모습·색·부가 효과만 다르다
  const ASH_ALIAS = { husk: 'ghoul', moth: 'crow', lancer: 'dog' };
 // v1.25 재사냥개 → 근위 돌격병 → v1.27 잿더미(재가 뭉친 무더기, 일직선 재 사태 돌진). 내부 이름 lancer 그대로
  const ASH_NAMES = { coffin: STR('monsters.ch4_capital.ASH_NAMES.coffin'), herald: STR('monsters.ch4_capital.ASH_NAMES.herald') };
 // v1.29 전령(나팔) → 기수(왕기)
  Object.assign(PAL, {
    husk: { k: '#0b0a09', s: '#a8a296', S: '#7a746c', c: '#524e48', C: '#34312c', e: '#ff7a30', b: '#ffb060', m: '#2a1a12' },
    ashHound: { k: '#0b0a09', d: '#5e5a54', D: '#3a3732', l: '#8a847a', L: '#a8a296', t: '#e0d8c8', e: '#ff7a30', m: '#6a6460', r: '#5a2a1c', R: '#3a1a10', g: '#b09040' },
    moth: { k: '#140a06', e: '#ff7a30', E: '#ffd080', D: '#3a2a22', d: '#5a4434', w: '#c8b8a0' },
    cantor: { k: '#0b0a09', a: '#b0aa9e', A: '#7a746c', d: '#4a4642', D: '#2e2b28', e: '#ff7a30', E: '#ffc070', g: '#9a7a38' },
    aguard: { k: '#0b0a09', a: '#a49e94', A: '#7a746c', d: '#524e48', D: '#34312c', g: '#9a7a38', e: '#ff7a30' },
    coffinB: { k: '#0b0a09', a: '#a8a296', A: '#7a746c', d: '#5a5048', D: '#3a332c', e: '#ff7a30', w: '#8a7a66', W: '#64564a', g: '#9a7a38', c: '#2a2420' },
    herald: { k: '#0b0a09', a: '#a8a296', A: '#7a746c', r: '#6a2a1e', R: '#4a1c14', g: '#c8a050', e: '#ff7a30' },
  });

  Object.assign(MAPS, {
    mothA: ['.kk......kk.', 'kEek....keEk', 'kEeek..keeEk', '.keeekkeeek.', '..kkeDDekk..', '....kDDk....', '...kDkkDk...', '....k..k....'],
    mothB: ['............', '....kDDk....', '.kkkeDDekkk.', 'kEeeeDDeeeEk', 'kEeeekkeeeEk', '.kEek..keEk.', '..kk....kk..', '............'],
    cantor: ['....kkkk....', '...kAaaAk...', '..kAaAAaAk..', '..kAkkkkAk..', '..kAekkeAk..', '..kAkEEkAk..', '..kAAkkAAk..', '.kdAAAAAAdk.', 'kdddAggAdddk', '.kdddaaddDk.', '.kdddddddDk.', '.kdDddddDDk.', '..kdddddDk..', '..kDdkdDDk..', '...kd.kD.k..', '....k...k...'],
    cantorUp: ['....kkkk....', '...kAaaAk...', '..kAaAAaAk..', '..kAkkkkAk..', '..kAekkeAk..', '..kAkEEkAk..', 'kk.kAkkAk.kk', 'kak.kAAk.kak', '.kakAAAAkak.', '..kddggddk..', '.kdddddddDk.', '.kdDddddDDk.', '..kdddddDk..', '..kDdkdDDk..', '...kd.kD.k..', '....k...k...'],
    aguard: ['....kkkk....', '...kaaaAk...', '..kaaaaAAk..', '..kaakkkAk..', '..kakeekAk..', '..kaAAAAAk..', '.kkgAAAAgkk.', 'kaaAAAAAAddk', 'kaAkAAAAkdDk', 'kaAkAAAdkdDk', '.kkkAgAdkkk.', '...kAAddk...', '...kAAddk...', '..kaAk.kdDk.', '..kaAk.kdDk.', '..kkkk.kkkk.'],
    aguardB: ['....kkkk....', '...kaaaAk...', '..kaaaaAAk..', '..kaakkkAk..', '..kakeekAk..', '..kaAAAAAk..', '.kkgAAAAgkk.', 'kaaAAAAAAddk', 'kaAkAAAAkdDk', 'kaAkAAAdkdDk', '.kkkAgAdkkk.', '...kAAddk...', '..kaAkdDk...', '..kaAkkdDk..', '.kaAk..kdDk.', '.kkkk..kkkk.'],
    aguardShield: ['kkkkkk', 'kaAAdk', 'kAgAdk', 'kggggk', 'kAgAdk', 'kAgAdk', 'kAAAdk', '.kAdk.', '..kk..'],
  });

  Object.assign(MAPS, { // v1.25 전령·관 운반자 다시 그림, 근위 돌격병
    herald: ["......kk........", ".....kRRk.......", "....kRrRk.......", ".....kRkkkk.....", "....kgggggk.....", "...kAAAAAAAk....", "....kakkkAk.....", "....kaekeAk.....", "....kAkkkAk.....", "...kkgAAAgkk....", "..kDkrrrrrkDk...", ".kDakrgrgrkDdk..", ".kDakrgggrkDdk..", ".kDakrrgrrkDdk..", ".kDkkgggggkkDk..", ".kD.krRrRrk.Dk..", ".kD.krRrRrk.Dk..", "..k.kRrkrRk.k...", "....kAAkAAk.....", "....kAAkAAk.....", "...kkDDkDDkk....", "...kkkk.kkkk...."],
    heraldB: ["......kk........", ".....kRRk.......", "....kRrRk.......", ".....kRkkkk.....", "....kgggggk.....", "...kAAAAAAAk....", "....kakkkAk.....", "....kaekeAk.....", "....kAkkkAk.....", "...kkgAAAgkk....", "..kDkrrrrrkDk...", ".kDakrgrgrkDdk..", ".kDakrgggrkDdk..", ".kDakrrgrrkDdk..", ".kDkkgggggkkDk..", ".kD.krRrRrk.Dk..", ".kD.krRrRrk.Dk..", "..k.kRrkrRk.k...", "....kAAkkAk.....", "...kAAk.kAk.....", "...kDDk.kDDk....", "...kkkk.kkkk...."],
    coffinBody: [".......kkkkk........", "......kdDDDdk.......", ".....kdDDDDDdk......", ".....kDkkkkkDk......", ".....kDkekekDk......", ".....kDkkakkDk......", ".....kdDDDDDdk......", "....kaAdDcDDdAk.....", "....kAAAdDcDdAk.....", "....kAAAAddcDdk.....", "....kAAAAAddcdk.....", "....kAAAAAAddck.....", "....kAAAAeAdcAk.....", ".....kAAAAAAAck.....", ".....kdddddddk......", ".....kdDdDdDdk......", ".....kddDdddDdk.....", "....kdDk...kdDk.....", "....kdDk...kdDk.....", "....kdDk...kdDk.....", "...kaaAk...kaaAk....", "...kkkkk...kkkkk...."], // v1.29 팔은 따로 그림 (pxArm)
    coffinUp: ["...kkkkkk...", "..kwwwwwwk..", ".kwWWWWWWDk.", "kwWWWgWWWDDk", "kWWWWgWWWWDk", "kiiiiiiiiiik", "kWWgggggWWDk", "kWWWWgWWWWDk", "kWWWWgWWWWDk", "kWWWWWWWWWDk", ".kWWWWWWWDk.", ".kiiiiiiiik.", ".kWWWWWWWDk.", ".kWWWWWWWDk.", "..kWWWWWDk..", "..kWWWWWDk..", "..kiiiiiik..", "...kkkkkk..."],
    coffinUpOpen: ["...kkkkkk...", "..kccccccWk.", ".kcccccccWDk", "kcceccecccDk", "kcccccccccDk", "kiccccccccik", "kccccccccWDk", "kcccEcccccDk", "kccccccEccDk", "kcccccccccDk", ".kcccccccDk.", ".kiiiiiiiik.", ".kWWWWWWWDk.", ".kWWWWWWWDk.", "..kWWWWWDk..", "..kWWWWWDk..", "..kiiiiiik..", "...kkkkkk..."],
    coffinFlat: ["..kkkkkkkkkkkkkkkkkk..", ".kwwwiwwwwwwwwwiwwwwk.", "kwWWWiWWWWgWWWWiWWWWDk", "kWWWWiWWgggggWWiWWWDDk", "kWWWWiWWWWgWWWWiWWDDDk", ".kDDDiDDDDDDDDDiDDDDk.", "..kkkkkkkkkkkkkkkkkk.."],
  });

  // v1.27 잿더미: 타 버린 왕도 사람들의 재가 뭉친 무더기 — 거친 재 알갱이(디더) · 부서지는 가장자리 · 가슴 틈의 잉걸 심장 · 잉걸 눈 · 박힌 뼛조각. 매끈한 광택·말랑한 탄성 없음 (슬라임과 구분)
  PAL.ashHeap = { k: '#0b0a09', W: '#d4cec2', L: '#aaa498', l: '#86807a', d: '#5e5a54', D: '#3a3732', e: '#ff7a30', E: '#ffc070', r: '#8a3418', b: '#d8cfbc', B: '#9a907c' };

  Object.assign(MAPS, {
heapA:[
"................",
"........k.......",
"......kkWk.k....",
".....kWLLkkWk...",
"....kWLlLllLk...",
"...kWLlklllkdk..",
"..kWLlkEkllEkdk.",
"..kLlLllllllldk.",
".kLlLllkekkldDk.",
".kLlllkeEelldDk.",
"kLlLlllkekldbBDk",
"kldlLdllkldbdDDk",
".kkdkkdkkdDkkDk.",
"..k..k..k..k.k..",
],
heapB:[
"................",
"................",
".........k......",
".......kkWk.k...",
"......kWLLkkWk..",
"....kWLlLlllLk..",
"...kWLlklllklddk",
"..kWLlkEkllEkldk",
".kLLlLlllllllldk",
".kLlLllkekklldDk",
"kLllllkeEelldbBk",
"kldlLdllkekdbdDk",
".kdkkdkkdkDkDkk.",
"..k...k..k...k..",
],
heapUp:[
"........k.......",
".......kWk......",
"......kWLk......",
".....kWLLlk.....",
"....kWLlLllk....",
"....kLlklkldk...",
"...kWlkEklEkdk..",
"...kLlLllllldk..",
"...kLlkeekkldDk.",
"..kLlkeEEeklldk.",
"..kLlkeEEekldDk.",
".kLlLlkeeklbBDk.",
".kldlLdlkldbdDDk",
"kldlldlldddDdDDk",
".kkdkkdkkdDkkDk.",
],
heapDash:[
"................",
"................",
"................",
".........kkkk...",
".......kkWWLLk..",
"......kWLLlllLk.",
"..k..kWLllkkLlLk",
".kWkkLLlllkEkElk",
"kWLLLllkekllllk.",
"kLlLllkeEekldk..",
"kldlLlllkeklDk..",
".kddkddldddDDk..",
"..kk.kkdkkkkk...",
"................",
],
heapFlat:[
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"......kkkk......",
"....kkWLLLkk....",
"..kkLLlklllkkk..",
".kLLlllEllkEldk.",
"kLlLlllkekldbBDk",
"kldlLdllkldbdDDk",
".kkdkkdkkdDkkDk.",
],
  });

  // v1.28 재 망자: 재로 굳은 사람이 녹아내린다 — 머리 위만 밝고 아래로 갈수록 흘러내린 재 줄무늬, 잉걸 눈에서 불 눈물이 흘러내림, 늘어진 턱, 녹아 처진 팔 끝 방울, 발 대신 바닥에 고인 재 웅덩이
  PAL.ashHusk = { k: '#0b0a09', W: '#d4cec2', L: '#aaa498', l: '#86807a', d: '#5e5a54', D: '#3a3732', e: '#ff7a30', E: '#ffc070', r: '#8a3418' };

  Object.assign(MAPS, {
huskA:[
".....kkkk.......",
"....kWWLLk......",
"...kWLLLlLk.....",
"...kLkElkEk.....",
"...kLkelkedk....",
"...kllrllrdk....",
"...kdlkkkldk....",
"..kkLlkrkldkk...",
".kLLlllllllddk..",
".kLkLllelllkdk..",
".kLkkLlleldkkdk.",
".kLk.kLllldkkdk.",
".kdk.kLlllldkdk.",
"..d..kLlldldk.d.",
"..d.kLldlddDk...",
"...kLldLldlLdk..",
"..kLldLldlLddDDk",
"...kkdkkdkkkkk..",
],
huskB:[
"................",
".....kkkk.......",
"....kWWLLk......",
"...kWLLLlLk.....",
"...kLkElkEk.....",
"...kLkelkedk....",
"...kllrllrdk....",
"..kkdlkrkldkk...",
".kLLlllllllddk..",
".kLkLllelllkdk..",
".kLkkLlleldkkdk.",
".kdk.kLllldkkdk.",
"..d..kLlllldkdk.",
"..d..kLlldldk...",
"....kLlllddDk.d.",
"..kLldLldlLddk..",
".kLldLldlLdddDk.",
"..kkkdkkdkkkkk..",
],
huskUp:[
".kWk.......kLk..",
".kLk.kkkk..kdk..",
".kLkkWWLLk.kdk..",
".kdkWLLLlLkkdk..",
"..kdLkElkEkdk...",
"...kLkelkedk....",
"...kllrllrdk....",
"...kdlkkkldk....",
"...kkLkrkldk....",
"...kLllllllk....",
"...kLlleEldk....",
"...kLllllelk....",
"...kLllllldk....",
"...kLlldlddk....",
"...kLlldlddDk...",
"..kLldLldlLddk..",
".kLldLldlLdddDk.",
"..kkkdkkdkkkkk..",
],
  });

  PAL.coffinB.E = '#ffc070';
 PAL.coffinB.i = '#4a4642';
 PAL.coffinB.c = '#140e0a';

  Object.assign(PAL.herald, { D: '#2e2b28', d: '#4a4642' });

  SEMI_T.add('coffin');
 SEMI_T.add('herald');

  // ---------- 화상 (잉걸 나방): 짧은 도트 피해, 불티
  function burnPlayer(dur, dmg) { const P = G.player; if (P.dead) return; P.burnT = Math.max(P.burnT || 0, dur); P.burnDmg = Math.max(1, Math.round(dmg)); P.burnTick = P.burnTick > 0 ? P.burnTick : 0.5; }

  function updateBurn(dt) {
    const P = G.player; if (!(P.burnT > 0) || P.dead) return;
    P.burnT -= dt; P.burnTick -= dt;
    if (Math.random() < dt * 14) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(2, 22), vx: rand(-6, 6), vy: -rand(20, 40), t: rand(0.25, 0.5), c: pick(['#ff7a30', '#ffc070', '#ff4020']), g: 0, glow: true });
    if (P.burnTick <= 0) { P.burnTick = 0.5; hurtPlayer(P.burnDmg, null, false, true); }
  }

  // ---------- 재 구름 (재 망자가 부서진 자리): 안에 있으면 느려진다
  function updateAshClouds(dt) {
    const P = G.player; P.ashSlow = false; if (!G.ashClouds) return;
    for (const c of G.ashClouds) { c.t -= dt; if (Math.hypot(P.x - c.x, (P.y - c.y) * 1.4) < c.r) P.ashSlow = true; }
    G.ashClouds = G.ashClouds.filter(c => c.t > 0);
  }

  function drawAshClouds() {
    if (!G.ashClouds) return;
    for (const c of G.ashClouds) { const k = Math.min(1, c.t / 0.4) * Math.min(1, (c.max - c.t) / 0.15), rx = c.r, ry = c.r * 0.6;
      for (let y = Math.round(c.y - ry) & ~1; y <= c.y + ry; y += 2) for (let x = Math.round(c.x - rx) & ~1; x <= c.x + rx; x += 2) { const q = Math.hypot((x - c.x) / rx, (y - c.y) / ry); if (q > 1) continue;
        const v = (1 - q) * 0.9 * k + 0.15 * Math.sin(x * 0.3 + time * 3) * Math.cos(y * 0.4 - time * 2); if (!dith(x >> 1, y >> 1, v)) continue; ctx.fillStyle = q < 0.5 ? 'rgba(170,164,154,.75)' : 'rgba(120,114,106,.6)'; ctx.fillRect(x, y - 6, 2, 2); } }
  }

  // ---------- 재의 성가대원: 거리를 두고 떠 있다가, 노래로 플레이어 발밑에 재 원을 그린다 (유도 없음 · 1초 뒤 터짐)
  function updateCantor(e, dt, d, a, moveTo) {
    e.walk += dt * 3; e.z = 4 + Math.sin(time * 2.4 + e.x) * 2;
    if (e.state === 'sing') { if (e.t <= 0) { e.state = 'recover'; e.t = 0.6; e.cd = rand(2.6, 3.6); } return; }
    if (e.state !== 'chase') return;
    if (d < 130) moveTo(a + Math.PI, e.spd); else if (d > 230) moveTo(a, e.spd); else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.45);
    if (Math.random() < dt * 0.4) e.strafe = -(e.strafe || 1);
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (e.cd <= 0 && d < 300) {
      const P = G.player, tx = P.x, ty = P.y; e.state = 'sing'; e.t = 1.2; sfx('warn', 0.7);
      (G.ashShots = G.ashShots || []).push({ x0: e.x, y0: e.y - 26 - (e.z || 0), y0g: e.y, x1: tx, y1: ty, t: 0, dur: 1.0, h: 60 });
      G.tele.push({ shape: 'circle', x: tx, y: ty, r: 34, t: 0, dur: 1.0, owner: e,
        onFire: tt => { hitShape(tt, e.atk); for (let i = 0; i < 14; i++) { const q = rand(0, TAU), r = rand(4, 30); G.parts.push({ x: tx + Math.cos(q) * r, y: ty + Math.sin(q) * r * 0.6, vx: Math.cos(q) * 30, vy: -rand(30, 70), t: rand(0.4, 0.8), c: pick(['#cdc7ba', '#8a847a', '#ff7a30']), g: 60, glow: Math.random() < 0.3 }); } sfx('heavy', 1.3); dust(tx, ty, 10); } });
    }
  }

  function drawCantor(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, z = e.z || 0, sing = e.state === 'sing';
    drawShadow(e.x, e.y + 1, 8);
    { const M = nrMotion(e); nrBiped(e, M.m === 'wind' ? 'cantorUp' : 'cantor', 'cantor', e.x, e.y + 2 - z + ya, flip, { white, alpha: al }, M); } // v1.54
    if (sing && Math.random() < 0.5) G.parts.push({ x: e.x + e.face * 1, y: e.y - 20 - z, vx: e.face * rand(10, 30), vy: -rand(10, 30), t: 0.6, c: pick(['#ffc070', '#cdc7ba']), g: 0, glow: true }); // 노랫소리 대신 재 음표
  }

  // ---------- 잿빛 근위병: 앞쪽 방패(정면 피해 -60%), 창 찌르기 2연속 — 등 뒤나 찌르는 순간을 노려라
  function updateAGuard(e, dt, d, a, moveTo) {
    e.walk += dt * 4;
    if (e.state === 'thrust') { // 찌르기 사이: 다음 찌르기 조준
      if (e.t <= 0) { if (e.step < 2) guardThrust(e); else { e.state = 'recover'; e.t = 0.8; e.cd = rand(1.4, 2.0); } }
      return;
    }
    if (e.state !== 'chase') return;
    e.face = Math.cos(a) > 0 ? 1 : -1; e.spearAng = lerpAng(e.spearAng == null ? a : e.spearAng, a, dt * 4);
    if (d > 52) moveTo(a, e.spd); else if (d < 36) moveTo(a + Math.PI, e.spd * 0.5);
    if (e.cd <= 0 && d < 80) { e.step = 0; guardThrust(e); }
  }

  function guardThrust(e) {
    const P = G.player, a = angTo(e, P); e.state = 'thrust'; e.step++; e.spearAng = a; e.face = Math.cos(a) > 0 ? 1 : -1; e.t = 0.95;
    G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 70, w: 14, t: 0, dur: e.step === 1 ? 0.55 : 0.4, owner: e,
      onFire: tt => { e.poke = 0.18; hitShape(tt, e.atk); sfx('swing', 1.2); G.fx.push({ kind: 'claw', x: e.x + Math.cos(a) * 30, y: e.y - 10 + Math.sin(a) * 20, ang: a, r: 20, w: 2, glow: true, c: '230,220,200', t: 0.15, max: 0.15 }); e.t = 0.3; } });
  }

  const guardFront = (e, ax) => e.type === 'aguard' && e.state === 'chase' && Math.sign(ax - e.x) === e.face;
 // 플레이어가 앞쪽에서 때렸나
  function drawAGuard(e, ya, al, bob) { // v2.44 새 정면 도트: 볏 달린 투구 · 판금 어깨 · 금 테 겉옷 / 앞에 탑 방패, 그 위로 창
    const white = e.flash > 0, flip = e.face < 0, f = e.face, o = nmPose(e), y = e.y + 2 + ya;
    if (e.poke > 0) { o.dx = 3 * f; o.sx = 1.08; o.sy = 0.94; o.rot = 0.12 * f; }
    drawShadow(e.x, e.y + 1, 10);
    const sa = e.spearAng == null ? (f > 0 ? 0 : Math.PI) : e.spearAng, poke = e.poke > 0 ? 12 : 0; e.poke = Math.max(0, (e.poke || 0) - 1 / 60);
    const X = e.x + o.dx, hx = X + f * 4, hy = y - 13 + o.bob;
    const drawSpear = () => { // 창: 굵은 자루(외곽선 포함 2칸) + 넓은 창날 + 붉은 술
      for (let i = -10; i < 30; i += 2) { const px = Math.round(hx + Math.cos(sa) * (i + poke)) & ~1, py = Math.round(hy + Math.sin(sa) * (i + poke) * 0.7) & ~1; ctx.fillStyle = '#0b0a09'; ctx.fillRect(px - 1, py - 1, 4, 4); }
      for (let i = -10; i < 30; i += 2) { const px = Math.round(hx + Math.cos(sa) * (i + poke)) & ~1, py = Math.round(hy + Math.sin(sa) * (i + poke) * 0.7) & ~1; ctx.fillStyle = white ? '#fff' : i % 8 === 0 ? '#4a3a2a' : '#6a5038'; ctx.fillRect(px, py, 2, 2); }
      const tip = (d, w, c) => { const px = Math.round(hx + Math.cos(sa) * (d + poke)) & ~1, py = Math.round(hy + Math.sin(sa) * (d + poke) * 0.7) & ~1, nx = Math.round(-Math.sin(sa) * w) & ~1, ny = Math.round(Math.cos(sa) * w * 0.7) & ~1;
        ctx.fillStyle = '#0b0a09'; ctx.fillRect(px - nx - 1, py - ny - 1, 4 + Math.abs(nx) * 2, 4 + Math.abs(ny) * 2); ctx.fillStyle = white ? '#fff' : c; ctx.fillRect(Math.min(px - nx, px + nx), Math.min(py - ny, py + ny), 2 + Math.abs(nx) * 2, 2 + Math.abs(ny) * 2); };
      tip(30, 2, '#c8c2b6'); tip(33, 2, '#e8e2d6'); tip(36, 0, '#f4f0e8'); tip(27, 0, '#8a2e20'); };
    if (Math.sin(sa) < -0.3) drawSpear();
    drawNM(e, 'nGuard', null, e.x, y, o, white, al);
    if (Math.sin(sa) >= -0.3) drawSpear();
    drawSprite('nGuardShield', 'nGuard', 2, X + f * 9, y - 1 + o.bob, flip, { white, alpha: al }); // 앞을 막는 탑 방패
  }


  // ---------- 잿더미 (v1.27, 근위 돌격병 대체): 재가 뭉쳐 기어 다니다가, 몸을 쌓아 올려 잉걸 심장을 달군 뒤 낮게 무너지며 일직선으로 쏟아져 들어온다 (움직임은 사냥개의 돌진을 빌림)
  function drawAshHeap(e, ya, al, bob) {
    const white = e.flash > 0, flip = e.face < 0, st = e.state, f = e.face, by = e.y + 2 + ya;
    drawShadow(e.x, e.y + 1, st === 'dash' ? 14 : 12);
    const rec = st === 'recover' && e.t > 0.45, map = st === 'dash' ? 'heapDash' : st === 'wind' ? 'heapUp' : rec ? 'heapFlat' : 'heapA';
    { const M = nrMotion(e), q = M.f, off = M.m === 'walk' ? { top: [[0, 1, 0, -1][q], [0, 0, -1, 0][q]] } : M.m === 'idle' ? { top: [0, [0, -1, -1, 0][q]] } : M.m === 'wind' ? { top: [q >= 4 ? -(q % 2) : 0, 0] } : M.m === 'hurt' ? { top: [[-1, -2, -1, 0][q], 0], bot: [[-1, -1, 0, 0][q], 0] } : M.m === 'hit' ? { top: [-1, 0] } : {}; // v1.54
      const F = flip ? -1 : 1, kb = nrPart(map, 'bot'), kt = nrPart(map, 'top'), [tx, ty] = off.top || [0, 0], [bx2, by2] = off.bot || [0, 0];
      if (kb) drawSprite(kb, 'ashHeap', 2, e.x + bx2 * 2 * F, by + by2 * 2, flip, { white, alpha: al });
      if (kt) for (let s2 = 0; s2 >= ty; s2--) drawSprite(kt, 'ashHeap', 2, e.x + tx * 2 * F, by + s2 * 2, flip, { white, alpha: al }); }
    if (al < 0.5) return;
    const P = (x, y, vx, vy, t, c, glow) => G.parts.push({ x, y, vx, vy, t, c, g: 0, glow });
    if (st === 'dash') { // 재 사태: 뒤로 흩날리는 재 + 앞쪽 불티
      for (let i = 0; i < 2; i++) P(e.x - f * rand(4, 16), e.y - rand(0, 10), -f * rand(10, 40), -rand(4, 16), rand(0.4, 0.8), pick(['#86807a', '#5e5a54', '#aaa498']), false);
      if (Math.random() < 0.5) P(e.x + f * rand(0, 10), e.y - rand(4, 14), rand(-10, 10), -rand(20, 40), rand(0.2, 0.4), pick(['#ff7a30', '#ffc070']), true);
    } else if (st === 'wind') { // 몸을 쌓아 올리며 심장이 달아오른다: 위로 빨려 올라가는 불티
      if (Math.random() < 0.6) P(e.x + rand(-12, 12), e.y - rand(0, 6), 0, -rand(30, 60), rand(0.3, 0.5), pick(['#ff7a30', '#ffc070', '#cdc7ba']), Math.random() < 0.6);
    } else { // 평소: 꼭대기에서 재 연기, 가장자리에서 재 부스러기가 떨어진다
      if (Math.random() < 0.12) P(e.x + rand(-4, 4), by - 24, rand(-4, 4), -rand(10, 20), rand(0.6, 1.0), pick(['#5e5a54', '#86807a']), false);
      if (Math.random() < 0.08) P(e.x + pick([-1, 1]) * rand(10, 15), by - rand(2, 10), 0, rand(4, 10), rand(0.3, 0.5), '#86807a', false);
    }
  }

  // 성가대원의 재 덩어리: 손에서 떠올라 포물선으로 날아가 재 원 위에 떨어진다 (보이는 투사체)
  function updateAshShots(dt) { if (!G.ashShots) return; for (const s of G.ashShots) { s.t += dt; if (Math.random() < 0.7) { const k = Math.min(1, s.t / s.dur), x = s.x0 + (s.x1 - s.x0) * k, y = s.y0 + (s.y1 - s.y0) * k - Math.sin(Math.PI * k) * s.h; G.parts.push({ x: x + rand(-2, 2), y: y + rand(-2, 2), vx: rand(-6, 6), vy: rand(-6, 6), t: rand(0.25, 0.45), c: pick(['#ff7a30', '#cdc7ba', '#8a847a']), g: 0, glow: Math.random() < 0.4 }); } } G.ashShots = G.ashShots.filter(s => s.t < s.dur); }

  function ashShotEnts(ents) { if (!G.ashShots) return; for (const s of G.ashShots) { const k = Math.min(1, s.t / s.dur), gx = s.x0 + (s.x1 - s.x0) * k, gy = s.y0g + (s.y1 - s.y0g) * k, y = s.y0 + (s.y1 - s.y0) * k - Math.sin(Math.PI * k) * s.h;
    ents.push({ y: gy + 200, d: () => { drawShadow(gx, gy + 1, 4); const x0 = Math.round(gx) & ~1, y0 = Math.round(y) & ~1, fl = Math.floor(time * 12) % 2;
      ctx.fillStyle = '#0b0a09'; ctx.fillRect(x0 - 4, y0 - 6, 8, 12); ctx.fillRect(x0 - 6, y0 - 4, 12, 8);
      ctx.fillStyle = '#5e5a54'; ctx.fillRect(x0 - 4, y0 - 4, 8, 8); ctx.fillStyle = '#a8a296'; ctx.fillRect(x0 - 4, y0 - 4, 4, 4);
      ctx.fillStyle = fl ? '#ff7a30' : '#ffc070'; ctx.fillRect(x0, y0, 2, 2); ctx.fillRect(x0 - 2, y0 + 2, 2, 2); } }); } }

  // ---------- 관 운반자 (준엘리트): 관 내려찍기(원형 충격파) · 관을 열어 재 망자 둘을 꺼낸다
  function updateCoffin(e, dt, d, a, moveTo) {
    e.walk += dt * 2.6; e.summonT = (e.summonT == null ? 4 : e.summonT) - dt;
    if (e.state === 'slam') { if (e.t <= 0) { e.state = 'recover'; e.t = 1.0; e.cd = rand(1.6, 2.4); e.swingRet = true; } return; } // v1.26 메고 있던 관을 그대로 휘두른다 (그림은 coffinSwing)
    if (e.state === 'open') { if (e.t <= 0) { e.state = 'recover'; e.t = 0.6; e.cd = rand(1.0, 1.6); e.opened = false; } return; }
    if (e.state !== 'chase') return;
    e.swingRet = false; e.face = Math.cos(a) > 0 ? 1 : -1;
    if (d > 50) moveTo(a, e.spd);
    if (e.cd > 0) return;
    if (e.summonT <= 0 && G.enemies.filter(x => !x.dead && x.ash === 'husk').length < 6) { // 관 뚜껑을 연다
      e.state = 'open'; e.t = 1.4; e.opened = true; e.summonT = 12; sfx('block', 0.6); alertMark(e, 54, true);
      for (let i = 0; i < 2; i++) { const pt = { x: clamp(e.x + (i ? 1 : -1) * rand(30, 60), A.x0 + 20, A.x1 - 20), y: clamp(e.y + rand(-20, 30), A.y0 + 20, A.y1 - 20) };
        G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: 10, t: 0, dur: 0.9 + i * 0.15, owner: e, onFire: () => { const g = makeEnemy('husk', pt.x, pt.y); g.rise = 0.5; G.enemies.push(g); dust(pt.x, pt.y, 8); } }); }
      return;
    }
    if (d < 110) { // 관 내려찍기: 앞쪽에 큰 원
      const cx = e.x + e.face * 26, cy = e.y + 4; e.state = 'slam'; e.t = e.tMax = 1.05; sfx('warn'); alertMark(e, 54);
      G.tele.push({ shape: 'circle', x: cx, y: cy, r: 58, t: 0, dur: 0.95, owner: e, heavy: true, onFire: tt => { hitShape(tt, e.atk * 1.2); addShake(5); sfx('blast'); debris(cx, cy, 14); dust(cx, cy, 16); G.fx.push({ kind: 'ring', x: cx, y: cy, r: 8, t: 0.4, max: 0.4, c: '#cdc7ba', grow: 200 }); } });
    }
  }

  // v1.26 관 휘두르기: 등에 멘 관(coffinUp) 모양 그대로, 아래 끝(손잡이)을 축으로 칸 단위 회전 — 뒤로 젖혀 들었다가 머리 위로 넘겨 앞쪽 바닥에 내려찍고, 잠깐 박아 둔 뒤 다시 등으로
  const COFFIN_REST = { x: -10, y: -14, a: 0 }, COFFIN_UP = { x: -6, y: -24, a: -0.4 }, COFFIN_HIT = { x: 12, y: -10, a: 1.9 };
 // v2.44 새 도트(몸이 작아짐)에 맞춤
  // v1.29 도트 팔: 어깨 → 손을 2px 칸으로 잇는다 (검은 외곽선 · 4px 굵기 · 손은 조금 크게). 휘두르는 동안 손이 쥔 곳을 따라간다
  function pxArm(ax, ay, bx, by, c, white) { // c = [밝은, 중간, 어두운]
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2)), pts = [];
    for (let i = 0; i <= n; i++) pts.push([snap2(ax + (bx - ax) * i / n), snap2(ay + (by - ay) * i / n)]);
    ctx.fillStyle = '#0b0a09'; for (const [x, y] of pts) ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillRect(pts[n][0] - 4, pts[n][1] - 4, 8, 8);
    for (const [x, y] of pts) { ctx.fillStyle = white ? '#fff' : c[1]; ctx.fillRect(x - 1, y - 1, 2, 2); }
    const [hx, hy] = pts[n]; ctx.fillStyle = white ? '#fff' : c[1]; ctx.fillRect(hx - 2, hy - 2, 4, 4); ctx.fillStyle = white ? '#fff' : c[0]; ctx.fillRect(hx - 2, hy - 2, 2, 2); ctx.fillStyle = white ? '#fff' : c[2]; ctx.fillRect(hx, hy, 2, 2);
  }

  const COFFIN_ARM = ['#c8c2b6', '#a8a296', '#7a746c'], COFFIN_ARM_B = ['#8a847a', '#7a746c', '#5a5550'];

  function coffinSwing(e) {
    const L = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, a: p.a + (q.a - p.a) * u });
    if (e.state === 'slam') { const k = 1 - e.t / e.tMax, hit = 0.95 / 1.05; // 바닥 경고가 끝나는 순간 = 관이 바닥에 닿는 순간
      if (k < 0.62) { const p = L(COFFIN_REST, COFFIN_UP, easeOut(k / 0.62)); p.h = Math.min(1, k / 0.22); return p; } // h: 손이 관 끝을 쥐러 가는 정도
      if (k < hit) { const u = (k - 0.62) / (hit - 0.62), w = u * u, p = L(COFFIN_UP, COFFIN_HIT, w); p.y -= Math.sin(Math.PI * w) * 10; p.h = 1; return p; } // 머리 위로 크게 넘긴다
      return { ...COFFIN_HIT, h: 1 };
    }
    if (e.state === 'recover' && e.swingRet) { const g = 1 - e.t; // 0.35초 박아 두었다가 0.45초에 걸쳐 다시 등으로
      if (g < 0.35) return { ...COFFIN_HIT, h: 1 };
      const u = Math.min(1, (g - 0.35) / 0.45), s = u * u * (3 - 2 * u), p = L(COFFIN_HIT, COFFIN_REST, s); p.y -= Math.sin(Math.PI * s) * 12; p.h = 1 - clamp((s - 0.7) / 0.3, 0, 1); return p;
    }
    return null;
  }

  // v1.31 관 운반자 팔: 찢어진 수의 소매(너덜한 끝단) → 재빛 맨살 아래팔에 감은 수의 붕대 두 줄 → 손목 쇠고랑 + 늘어진 사슬 두 마디 → 마디 굵은 손과 손가락
  const SHROUD = { h: '#8a7e6e', d: '#5a5048', D: '#3a332c', a: '#c8c2b6', A: '#a8a296', s: '#7a746c', w: '#d8d0bc', W: '#a89c84', i: '#8a8680', I: '#4a4642', j: '#2a2724' };

  const SHROUD_B = { h: '#6a6054', d: '#463e38', D: '#2c2622', a: '#9a948a', A: '#827c72', s: '#5e5a54', w: '#aaa290', W: '#827866', i: '#6a6662', I: '#3a3734', j: '#201e1c' };

  function drawShroudArm(sx, sy, hx, hy, white, back, grip, tw) {
    const C = back ? SHROUD_B : SHROUD, shade = (lit, hi, mid, lo) => lit > 0.45 ? hi : lit < -0.25 ? lo : mid;
    const dd0 = Math.hypot(hx - sx, hy - sy), L1 = grip ? Math.max(8, dd0 * 0.46) : 8, L2 = grip ? Math.max(10, dd0 * 0.58) : 10; // v1.35 관을 쥘 땐 손이 관 끝까지 닿게
    const [el, hd] = limbIK(sx, sy, hx, hy, L1, L2, 1, tw), ux = hd[0] - el[0], uy = hd[1] - el[1], ul = Math.hypot(ux, uy) || 1, fx = ux / ul, fy = uy / ul;
    const wx = hd[0] - fx * 3, wy = hd[1] - fy * 3; // 손목
    drawLimbCells([
      { seg: [sx, sy, el[0], el[1]], r0: 3.4, r1: 3.0, col: (t, lit, dd) => (t > 0.72 && (Math.round(dd * 3 + t * 9) % 2)) ? shade(lit, C.a, C.A, C.s) : shade(lit, C.h, C.d, C.D) }, // 수의 소매 · 너덜한 끝
      { seg: [el[0], el[1], wx, wy], r0: 2.4, r1: 2.2, col: (t, lit) => ((t > 0.12 && t < 0.28) || (t > 0.46 && t < 0.6)) ? (lit > 0 ? C.w : C.W) : shade(lit, C.a, C.A, C.s) }, // 맨살 + 붕대 두 줄
      { disc: [wx, wy], r: 3.2, col: (lit, dd) => dd > 0.45 ? (lit > 0.3 ? C.i : lit < -0.2 ? C.j : C.I) : C.A }, // 쇠고랑
      { disc: [hd[0], hd[1]], r: 2.6, col: (lit) => shade(lit, C.a, C.A, C.s) }, // 손등
    ], white);
    const P2 = (x, y, c) => { ctx.fillStyle = white ? '#fff' : c; ctx.fillRect(snap2(x), snap2(y), 2, 2); }, K2 = (x, y) => { ctx.fillStyle = '#0b0a09'; ctx.fillRect(snap2(x) - 2, snap2(y) - 2, 6, 6); };
    // 손가락: 쥐었을 땐 짧게 말아 쥐고, 늘어뜨렸을 땐 길게 뻗는다
    const fg = grip ? [[fx * 3 + fy * 2, fy * 3 - fx * 2], [fx * 2 + fy * 3, fy * 2 - fx * 3]] : [[fx * 4 - fy, fy * 4 + fx], [fx * 4 + fy, fy * 4 - fx]]; // v1.32 늘어뜨린 손가락은 아래로 모음
    for (const [dx, dy] of fg) K2(hd[0] + dx, hd[1] + dy);
    for (const [dx, dy] of fg) P2(hd[0] + dx, hd[1] + dy, C.A);
    // 손목 쇠고랑에서 늘어진 사슬 두 마디 (항상 아래로)
    for (const [dx, dy, c] of [[0, 4, C.I], [0, 8, C.i]]) { K2(wx + dx, wy + dy); }
    for (const [dx, dy, c] of [[0, 4, C.I], [0, 8, C.i]]) P2(wx + dx, wy + dy, c);
    if (!white) { ctx.fillStyle = C.j; ctx.fillRect(snap2(wx), snap2(wy + 6), 2, 2); }
  }

  function drawCoffin(e, ya, al, bob) { // v1.25 관은 등에 세워 쇠사슬로 묶어 멘다 · 꺼낼 땐 등 뒤 관 뚜껑이 열린다 / v1.26 휘두를 때도 관 모양은 그대로
    const white = e.flash > 0, flip = e.face < 0, mv = e.state === 'chase', by = e.y + 2 + (mv ? bob : 0) + ya, f = e.face;
    drawShadow(e.x, e.y + 1, 11);
    const sw = coffinSwing(e), front = sw && sw.a > 0.9;
    const lean = sw ? (sw.a < 0 ? 0.25 * sw.a : 0.12 * Math.min(1, sw.a / 1.9)) * f : 0; // 젖힐 땐 몸도 뒤로, 내려찍을 땐 앞으로
    const coffin = () => { if (sw) drawSprite('coffinUp', 'coffinB', 2, e.x + sw.x * f, by + sw.y, flip, { white, alpha: al, rot: sw.a * f });
      else drawSprite(e.opened ? 'coffinUpOpen' : 'coffinUp', 'coffinB', 2, e.x + COFFIN_REST.x * f, by + COFFIN_REST.y, flip, { white, alpha: al }); }; // v1.31 걸을 때 관이 들썩이지 않음
    // 팔: 평소엔 양옆으로 늘어뜨림(v1.31 걸을 때 흔들지 않음) → 휘두를 땐 두 손이 관 아래 끝(회전축)을 쥔다
    const sh = [[8, -20], [-8, -20]], hang = [[10, -8], [-10, -8]]; // v2.44 새 도트의 어깨·손 // v1.32 어깨 바로 아래로 곧게 · v1.34 좌우 반전 (뒷팔 = 앞쪽 어깨, 앞팔 = 관 쪽 어깨)
    const grip = sw ? [sw.x, sw.y + 2] : null, hb = sw ? (sw.h == null ? 1 : sw.h) : 0;
    const hand = i => { const hx = hang[i][0] + ((grip ? grip[0] + (i ? -2 : 2) : 0) - hang[i][0]) * hb, hy = hang[i][1] + ((grip ? grip[1] : 0) - hang[i][1]) * hb; return [e.x + hx * f, by + hy]; };
    const brot = (e.lean || 0) + lean, bc = Math.cos(brot), bs = Math.sin(brot), shP = i => { const x = sh[i][0] * f, y = sh[i][1]; return [e.x + x * bc - y * bs, by + x * bs + y * bc]; }; // v1.35 어깨가 몸 기울기를 따라 돈다
    const arm = i => { if (al < 0.5 || hb < 0.5) return; /* v2.44 평소 팔은 몸 도트에 그려져 있음 */ const [hx, hy] = hand(i), [sx0, sy0] = shP(i); drawShroudArm(sx0, sy0, hx, hy, white, !i, hb > 0.5, hb < 0.5 ? [e.x, by - 20] : null); }; // 늘어뜨릴 땐 팔꿈치를 몸 쪽으로
    if (!front) coffin();
    arm(0);
    { const q = nmPose(e); q.rot += lean; drawNM(e, 'nCoffin', null, e.x, e.y + 2 + ya, q, white, al); } // v2.44 새 정면 도트
    if (front) coffin();
    arm(1);
    if (e.opened && Math.random() < 0.6) G.parts.push({ x: e.x - e.face * 8 + rand(-8, 8), y: by - 30, vx: rand(-6, 6), vy: -rand(20, 40), t: 0.6, c: pick(['#ff7a30', '#cdc7ba']), g: 0, glow: true });
  }

  // ---------- 왕의 기수 (준엘리트, v1.29 전령에서 바뀜): 멀찍이 서서 왕기를 들어 올렸다 내리꽂으면 주변 적이 강해진다 (발밑 금빛 고리) — 먼저 잡아야 할 표적
  function updateHerald(e, dt, d, a, moveTo) {
    e.walk += dt * 3.5;
    if (e.state === 'blow') { if (e.t <= 0) { heraldBlow(e); e.state = 'recover'; e.t = 0.6; e.cd = rand(7, 9); } return; }
    if (e.state !== 'chase') return;
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (d < 140) moveTo(a + Math.PI, e.spd * 1.1); else if (d > 240) moveTo(a, e.spd); else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.5);
    if (Math.random() < dt * 0.4) e.strafe = -(e.strafe || 1);
    if (e.cd <= 0 && G.enemies.some(o => o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 170)) { e.state = 'blow'; e.t = 0.9; alertMark(e, 50, true); sfx('warn', 0.8); }
  }

  function heraldBlow(e) {
    e.blowAt = time; dust(e.x + e.face * 12, e.y, 8); // v1.29 깃대를 땅에 내리꽂는다
    sfx('roar', 1.6); G.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 10, t: 0.55, max: 0.55, c: '#ffd060', grow: 300 });
    for (const o of G.enemies) if (o !== e && !o.dead && o.type !== 'boss' && Math.hypot(o.x - e.x, o.y - e.y) < 170) { if (!o.rallied) { o.atkBase = o.atk; o.atk *= 1.25; o.rallied = true; } o.rallyT = 6; o.haste = 3; }
    banner2(e, STR('monsters.ch4_capital.heraldBlow.1'));
  }

  // v1.29 왕의 기수: 나팔 대신 키 큰 왕기(붉은 천 · 금빛 왕관 · 찢어진 술)를 세워 든다. 「왕의 명」: 깃대를 뒤로 젖혀 높이 들어 올렸다가 → 땅에 쾅 내리꽂고 깃발이 크게 펄럭인다
  const BANNER = (() => { // 깃발 천 9×12칸: r 붉은 · R 어두운 · g 금 · k 외곽선(자동)
    const m = ["RrrrrrrrR", "RrrggrrgR", "RrGgGrrGR", "RrrggggGR", "RrGGggGrR", "RrrrggGrR", "RrrgGGrrR", "RrrGrGgrR", "RrGrrrGGR", "RrrrrrrrR", "Rrr.rrr.R", "R.r..r..R"]; // v4.24 왕국 문장: 왕관 → 사자
    return m; })();

  function drawHerald(e, ya, al, bob) {
    const white = e.flash > 0, flip = e.face < 0, mv = e.state === 'chase', by = e.y + 2 + ya, f = e.face, st = e.state;
    drawShadow(e.x, e.y + 1, 9);
    const hOff = nrPoseB(nrMotion(e)), [hox, hoy] = nrHand(hOff, e); // v1.54
    // 들어 올리기 k (0→1) · 내리꽂은 뒤 펄럭임 wv (1→0)
    const k = st === 'blow' ? clamp(1 - e.t / 0.9, 0, 1) : 0, up = easeOut(k), wv = e.blowAt != null ? clamp(1 - (time - e.blowAt) / 0.9, 0, 1) : 0;
    const lift = Math.round(14 * up / 2) * 2, tilt = (-0.22 * up + (wv > 0.75 ? 0.08 : 0)) * f; // 뒤로 젖힘 → 내리꽂는 순간 살짝 앞으로
    const bx = e.x + f * NM_HAND, bY = by - 4 - lift, H = 50, ca = Math.sin(tilt), cy = Math.cos(tilt); // 깃대 밑동 · 길이
    const at = d => [bx + ca * d, bY - cy * d];
    const P2 = (x, y, c) => { ctx.fillStyle = white ? '#fff' : c; ctx.fillRect(snap2(x), snap2(y), 2, 2); };
    const K2 = (x, y) => { ctx.fillStyle = '#0b0a09'; ctx.fillRect(snap2(x) - 2, snap2(y) - 2, 6, 6); };
    const drawBanner = () => {
      // 깃대 (외곽선 → 나무 → 금 꼭지)
      for (let d = 0; d <= H; d += 2) K2(...at(d));
      for (let d = 0; d <= H; d += 2) P2(...at(d), d % 10 === 4 ? '#4a3a2a' : '#6a5038');
      const [tx, ty] = at(H + 4); for (const [dx, dy] of [[0, 0], [-2, 2], [2, 2], [0, 2], [0, -2]]) K2(tx + dx, ty + dy);
      for (const [dx, dy, c] of [[0, -2, '#f0d890'], [-2, 2, '#c8a050'], [2, 2, '#c8a050'], [0, 2, '#e0c070'], [0, 0, '#e0c070']]) P2(tx + dx, ty + dy, c);
      // 가로대 + 매달린 천 (앞쪽으로 펼침, 아랫줄일수록 크게 흔들림)
      const [cx0, cy0] = at(H - 2), amp = 1 + wv * 3 + (mv ? 0.5 : 0), cells = [];
      for (let y = 0; y < BANNER.length; y++) { const sway = Math.round(Math.sin(time * (4 + wv * 8) + y * 0.55 + e.x) * amp * (y / BANNER.length)) * 2;
        for (let x = 0; x < 9; x++) { const c = BANNER[y][x]; if (c === '.') continue; cells.push([cx0 + f * (x * 2 + 2) + sway * f, cy0 + 2 + y * 2, c]); } }
      for (const [x, y] of cells) K2(x, y);
      for (let x = -2; x <= 20; x += 2) K2(cx0 + f * x, cy0);
      for (const [x, y, c] of cells) P2(x, y, c === 'r' ? '#7a2a1e' : c === 'R' ? '#4a1c14' : c === 'G' ? '#8a6a30' : '#c8a050');
      for (let x = -2; x <= 20; x += 2) P2(cx0 + f * x, cy0, x === -2 || x === 20 ? '#e0c070' : '#8a6a30');
    };
    { const q = nmPose(e); if (k > 0) { q.sy = 1 + 0.06 * up; q.rot = -0.14 * f * up; } drawNM(e, 'nHerald', null, e.x, by, q, white, al); } // v2.44 새 정면 도트
    if (al >= 0.5) { drawBanner();
    } // v2.44 손은 몸 도트에 그려져 있음
    if (k > 0.5 && Math.random() < 0.4) { const [x, y] = at(H + 4); G.parts.push({ x, y, vx: rand(-10, 10), vy: -rand(10, 30), t: 0.4, c: '#ffd060', g: 0, glow: true }); }
  }



  // ================================================================ v1.30 4장 엘리트 — 근위대장 모르드레드 · 상복의 왕비 (2장 엘리트 임시 배치를 대체)
  // 모르드레드: 재에 그을린 판금 · 왕관 볏 투구(잉걸 눈) · 찢어진 붉은 망토와 왕관 겉옷 · 잉걸 룬이 새겨진 의장 대검 + 왕관 문장 탑 방패
  //   ① 왕명 베기 2연(넓은 부채꼴 → 되돌아오는 부채꼴) ② 방패 돌진(일직선, 벽에 박히면 기절) ③ 근위의 맹세(방패를 세우면 정면 공격을 막고 즉시 방패 치기 — 뒤로 돌아가라) ④ 재의 행군(HP 55%·25%: 근위병 둘을 재에서 일으킴)
  // 상복의 왕비: 검은 상복 · 검은 베일 위 녹슨 왕관 · 재처럼 하얀 얼굴과 잉걸 눈물 · 시든 검은 꽃다발 · 떠다니며 치맛자락이 재로 흩어진다
  //   ① 흐느낌의 고리(눈물 탄막, 틈으로 빠져나가기) ② 잿빛 눈물비(플레이어 둘레 원 다섯 곳에 차례로) ③ 검은 베일(가까우면 휘감기 — 맞으면 재 구름으로 느려짐) ④ 베일 걸음(가까이 붙으면 재로 흩어졌다가 표식 자리에서 나타남 — 단계로 보여 줌) ⑤ 장례 행렬(HP 60%·30%: 재 망자 둘)
  Object.assign(PAL, {
    mordred: { k: '#0b0a09', W: '#dcd6ca', P: '#aaa49a', p: '#7e7870', q: '#56514b', Q: '#36322e', g: '#c8a050', G: '#8a6a30', y: '#f0d890', r: '#8a2e20', R: '#4e1c14', e: '#ff7a30', E: '#ffc070', m: '#2a1a14',
      hl: '#dcd6ca', s: '#aaa49a', S: '#7e7870', c: '#4e1c14', C: '#2a1a14', a: '#c8a050', A: '#8a6a30', b: '#f0d890' },
    mshield: { k: '#0b0a09', W: '#dcd6ca', P: '#aaa49a', p: '#7e7870', q: '#56514b', r: '#8a2e20', R: '#5a2016', g: '#c8a050', G: '#8a6a30', e: '#ff7a30', E: '#ffc070' },
    queen: { k: '#0b0a09', v: '#5e5466', V: '#3e3648', n: '#251f2c', x: '#9a90a4', s: '#d8d0c4', S: '#a89e92', t: '#7a7068', g: '#c8a050', G: '#8a6a30', e: '#ff7a30', E: '#ffc070', a: '#8a847a', A: '#5e5a54', w: '#ece6da' },
    qflower: { k: '#0b0a09', n: '#1e1a22', N: '#3a3040', e: '#ff7a30', E: '#ffc070', G: '#4a5038', g: '#6a6a48' },
  });

  Object.assign(MAPS, {
    mordred: ["...........y..y..y......", "..........kgkkgkkgk.....", "..........kgggGgggk.....", ".........kWWPPPPPPpk....", ".........kWPPPPPPpqk....", ".........kWPPPPPppqk....", ".........kPPkkkkkkkk....", ".........kPPkEekEekk....", ".........kPPpkkkkkqk....", ".........kPppqpqpqqk....", "...kRk...kqppppqqQk.....", "..kRrRkkkkkqqeqqkkkkk...", ".kRrRkWWPPPkkqkkWPPPPk..", ".kRrRkWPPPppkWPkPPpppqk.", ".kRrRkPPpppqkPPkkpppqqk.", ".kRRRkkqqqqkPrrrkkqqqkk.", ".kRrRk.kPPPprrgrrPqk....", ".kRrRk.kPpppprgggrpqk...", ".kRRrRkkPpppqrrgrrqqk...", ".kRrRRkkqpeppqrrrrqQk...", "..kRrRkkGgggGgyGgggGk...", "..kRRRkkqpppkrrrkpqqk...", "..kRrRRkPpqqkrRrkpqQk...", "...kRRkkPpqk.krRk.kqQk..", "...kRk.kPeqk.kRk..kqQk..", "...kk..kPPqk..k..kPPqk..", "......kWPpqk.....kWPpqk.", "......kPPPpqk...kPPPPqk.", "......kkkkkkk...kkkkkkk."],
    queen: ["...........kgkgkgk......", "..........kgGgGgGk......", "..........knnnnnnk......", ".........kxVVVVVVnk.....", "........kxVVvvvvVVnk....", "......kVkxVvkkkkvVVk....", "......kVkxvkwsssSkvVk...", "......kVkxvksekeSkvVk...", "......kxkxvkSESESkvVk...", ".....kvVkxvVkssSkvVVk...", ".....kvVkxVvkkSkkvVnk...", "....kxVkxVVvVkkkvVVVnk..", "....kvxkxvvVgGgGgvVVnk..", "...kVvVkxvVnnVvVnnVvVk..", "...kxvVkxvVnVvvvVnVvVk..", "..kVxVkxvvVnVvvvVnVvVnk.", "..kVvxkxvVVnVGgGVnVVvnk.", "..kVvVkxVvVnnVvVnnVvVnk.", "kvxvVkxvnVvnVVnvVnVvnVk.", "kvVxVkxvnVvnVVnvVnVvnVk.", "kvVvxkxvnVvnVVnvVnVvnVVk", ".kVvVkxvnVvnVVnvVnVvnVVk", ".kxvVkxvnVvnVVnvVnVvnVVk", "..kxVkxvnVvnVVnvVnVvnVnk", ".....kxvnVvnVVnvVnVvnVnk", ".....kxVxVxVxVxVxVxVxVxk", "......kakkAkkakkAkkakAk.", ".......a..A..a..A..a.A.."], // v1.30 등 뒤로 흘러내린 베일 자락 (왼쪽 5칸)
    mshield: ["..kkkkkkkk..", ".kWPPPPPPpk.", "kWPrrrrrrpqk", "kPrrggrrgrqk", "kPrGgGrrGrqk", "kPrrggggGrqk", "kPrGGggGrrqk", "kPrrrggGrrqk", "kPrRgGGrerqk", "kPrrGRGgeeqk", "kPrGrrRGGrqk", ".kPrrrrrRqk.", ".kPrrrrrrqk.", "..kPrrrrqk..", "...kPPqqk...", "....kkkk...."], // v4.24 사자 문장 · 방패 좌우 한 칸씩 넓힘
    mshieldS: ['.kkk.', 'kWPpk', 'kPrqk', 'kPgqk', 'kPrqk', 'kPgqk', 'kPrqk', 'kPrqk', 'kPeqk', 'kPrqk', 'kPrqk', 'kPrqk', '.kPk.', '.kpk.', '..k..'], // 옆으로 든 방패 (평소)
    qflower: ['.k.kk.k.', 'kNkNNkNk', 'kNnkeNnk', '.knNnEk.', '..kGgk..', '...kGk..', '...kgk..', '....k...'],
  });

  BLADES.royal = cellBlade({ len: 56, wide: 9, grip: 11, tip: 9, handle: '#3a2418', gold: '#c8a050', mid: '#8a8680', edge: '#d8d4cc', dark: '#4a4642', rune: '#ff7a30' });

  ELITE_NAMES.mordred = STR('monsters.ch4_capital.top.1');
 ELITE_NAMES.queen = STR('monsters.ch4_capital.top.2');
 ELITE_TOP.mordred = 70;
 ELITE_TOP.queen = 74;


  // v1.31 엘리트 팔: 어깨-팔꿈치-손 두 마디를 2px 칸 격자로 채운다 (왼쪽 위 빛 · 검은 외곽선). 마디마다 복식에 맞는 색 함수
  const LIMB_L = [-0.6, -0.8];

  function limbIK(sx, sy, hx, hy, L1, L2, down, tw) { // 팔꿈치 위치 (두 마디 길이로 굽힘, 아래쪽으로 — tw가 있으면 그 점 쪽으로)
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; if (d > L1 + L2 - 0.5) { const k = (L1 + L2 - 0.5) / d; hx = sx + dx * k; hy = sy + dy * k; dx = hx - sx; dy = hy - sy; d = L1 + L2 - 0.5; }
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), px = sx + dx * a / d, py = sy + dy * a / d, nx = -dy / d, ny = dx / d;
    const e1 = [px + nx * h, py + ny * h], e2 = [px - nx * h, py - ny * h]; if (tw) return [Math.hypot(e1[0] - tw[0], e1[1] - tw[1]) < Math.hypot(e2[0] - tw[0], e2[1] - tw[1]) ? e1 : e2, [hx, hy]];
    return [(down > 0 ? e1[1] > e2[1] : e1[1] < e2[1]) ? e1 : e2, [hx, hy]];
  }

  function drawLimbCells(parts, white) { // parts: {seg:[ax,ay,bx,by], r0, r1, col(t, lit)} | {disc:[x,y], r, col(lit)}
    const grid = new Map(), K = (x, y) => x + ',' + y;
    for (const p of parts) {
      if (p.seg) { const [ax, ay, bx, by] = p.seg, vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1, R = Math.max(p.r0, p.r1) + 1;
        for (let cy = Math.floor((Math.min(ay, by) - R) / 2); cy <= Math.floor((Math.max(ay, by) + R) / 2); cy++) for (let cx = Math.floor((Math.min(ax, bx) - R) / 2); cx <= Math.floor((Math.max(ax, bx) + R) / 2); cx++) {
          const x = cx * 2 + 1, y = cy * 2 + 1, t = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1), ox = x - ax - vx * t, oy = y - ay - vy * t, dd = Math.hypot(ox, oy), r = p.r0 + (p.r1 - p.r0) * t;
          if (dd <= r) grid.set(K(cx, cy), p.col(t, dd < 0.5 ? 0 : (ox * LIMB_L[0] + oy * LIMB_L[1]) / Math.max(1, r), dd / Math.max(1, r))); } }
      else { const [x0, y0] = p.disc; for (let cy = Math.floor((y0 - p.r) / 2); cy <= Math.floor((y0 + p.r) / 2); cy++) for (let cx = Math.floor((x0 - p.r) / 2); cx <= Math.floor((x0 + p.r) / 2); cx++) {
          const x = cx * 2 + 1, y = cy * 2 + 1, ox = x - x0, oy = y - y0, dd = Math.hypot(ox, oy); if (dd <= p.r) grid.set(K(cx, cy), p.col((ox * LIMB_L[0] + oy * LIMB_L[1]) / Math.max(1, p.r), dd / Math.max(1, p.r))); } }
    }
    ctx.fillStyle = '#0b0a09';
    for (const k of grid.keys()) { const [cx, cy] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!grid.has(K(cx + dx, cy + dy))) ctx.fillRect((cx + dx) * 2, (cy + dy) * 2, 2, 2); }
    for (const [k, c] of grid) { const [cx, cy] = k.split(',').map(Number); ctx.fillStyle = white ? '#fff' : c; ctx.fillRect(cx * 2, cy * 2, 2, 2); }
  }

  // 모르드레드 판금 팔: 위팔 갑옷(판 이음 줄) → 팔꿈치 덮개(둥근 판 + 금 징) → 아래팔 갑옷 → 금 테 두른 건틀릿
  const PLATE = { W: '#dcd6ca', P: '#aaa49a', p: '#7e7870', q: '#56514b', Q: '#36322e', g: '#c8a050', G: '#8a6a30', e: '#ff7a30' }, PLATE_B = { W: '#9a948a', P: '#7e7870', p: '#5e5952', q: '#45413c', Q: '#2c2926', g: '#8a6a30', G: '#5a4420', e: '#c85a20' };

  function drawPlateArm(sx, sy, hx, hy, white, back) {
    const C = back ? PLATE_B : PLATE, shade = (lit, hi, mid, lo) => lit > 0.45 ? hi : lit < -0.25 ? lo : mid;
    const [el, hd] = limbIK(sx, sy, hx, hy, 10, 10, 1), ux = hd[0] - el[0], uy = hd[1] - el[1], ul = Math.hypot(ux, uy) || 1;
    drawLimbCells([
      { seg: [sx, sy, el[0], el[1]], r0: 3.4, r1: 2.8, col: (t, lit) => (t > 0.38 && t < 0.52) ? C.Q : shade(lit, C.W, C.P, C.q) }, // 위팔: 겹친 판 이음
      { seg: [el[0], el[1], hd[0] - ux / ul * 3, hd[1] - uy / ul * 3], r0: 3.0, r1: 3.2, col: (t, lit) => t > 0.78 ? (lit > 0.2 ? C.g : C.G) : (t > 0.3 && t < 0.4) ? C.q : shade(lit, C.P, C.p, C.Q) }, // 아래팔 + 손목 금 테
      { disc: [el[0], el[1]], r: 4.4, col: (lit, dd) => dd < 0.3 ? C.g : dd > 0.78 ? (lit > -0.1 ? C.g : C.G) : shade(lit, C.W, C.P, C.q) }, // 팔꿈치 덮개: 금 테 + 가운데 금 징
      { disc: [hd[0], hd[1]], r: 4.0, col: (lit, dd) => dd > 0.7 && lit < 0 ? C.Q : shade(lit, C.P, C.q, C.Q) }, // 건틀릿 주먹 (어둡게)
    ], white);
    if (!white) { ctx.fillStyle = C.Q; const kx = snap2(hd[0] + ux / ul * 2), ky = snap2(hd[1] + uy / ul * 2); ctx.fillRect(kx, ky, 2, 2); } // 손가락 마디 줄
    return hd;
  }

  // 왕비 상복 소매: 어깨 주름(레이스) → 몸에 붙는 윗소매 → 아래로 갈수록 종 모양으로 퍼지는 소매 끝(안쪽 어둠 · 레이스 끝단) → 하얀 손과 가는 손가락
  const SLEEVE = { x: '#c8bcd0', v: '#7a6e86', V: '#4e4458', n: '#2c2534', i: '#120f16', s: '#e0d8cc', S: '#a89e92', w: '#f4eee4' };

  function drawMourningArm(sx, sy, hx, hy, white, back) {
    const C = SLEEVE, dim = back ? 0.75 : 1, shade = (lit, hi, mid, lo) => lit > 0.45 ? hi : lit < -0.25 ? lo : mid;
    const [el, hd] = limbIK(sx, sy, hx, hy, 9, 11, 1), ux = hd[0] - el[0], uy = hd[1] - el[1], ul = Math.hypot(ux, uy) || 1, cx = hd[0] - ux / ul * 4, cy = hd[1] - uy / ul * 4;
    const lace = t => t > 0.8;
    drawLimbCells([
      { seg: [sx, sy, el[0], el[1]], r0: 2.6, r1: 2.4, col: (t, lit) => shade(lit, back ? C.V : C.v, C.V, C.n) },
      { seg: [el[0], el[1], cx, cy], r0: 2.4, r1: 6.4, col: (t, lit, dd) => lace(t) ? (dd > 0.45 || lit > 0.2 ? C.x : C.i) : (t > 0.6 && lit < -0.2) ? C.i : (t > 0.3 && dd > 0.8 && lit > 0) ? C.x : shade(lit, back ? C.V : C.v, C.V, C.n) }, // 종 모양 소매: 밝은 레이스 끝단 · 안쪽 어둠 · 소매 가장자리 빛
      { disc: [sx, sy], r: 3.4, col: (lit, dd) => dd > 0.6 && lit > -0.2 ? C.x : C.V }, // 어깨 주름
    ], white);
    // 손: 소매 끝에서 나온 하얀 손 + 두 손가락
    const fx = ux / ul, fy = uy / ul, P2 = (x, y, c) => { ctx.fillStyle = white ? '#fff' : c; ctx.fillRect(snap2(x), snap2(y), 2, 2); }, K2 = (x, y) => { ctx.fillStyle = '#0b0a09'; ctx.fillRect(snap2(x) - 2, snap2(y) - 2, 6, 6); };
    const pts = [[cx + fx * 2, cy + fy * 2], [cx + fx * 4, cy + fy * 4], [cx + fx * 6 - fy * 2, cy + fy * 6 + fx * 2], [cx + fx * 6 + fy * 1, cy + fy * 6 - fx * 1]];
    for (const [x, y] of pts) K2(x, y);
    P2(...pts[0], C.S); P2(...pts[1], C.s); P2(...pts[2], C.w); P2(...pts[3], C.s);
    return hd;
  }

  // ---------- 근위대장 모르드레드
  function mordredTick(e, dt) {
    if (e.state === 'chase') { e.vuln = 1; e.shieldUp = 0; }
    e.rage = e.hp < e.maxHp * 0.5;
    if (e.state === 'dash') { // 방패 돌진
      const P = G.player, sp = 430; e.x += Math.cos(e.lockAng) * sp * dt; e.y += Math.sin(e.lockAng) * sp * dt; e.t -= dt;
      if (Math.random() < 0.7) G.parts.push({ x: e.x - Math.cos(e.lockAng) * 14 + rand(-6, 6), y: e.y + rand(-2, 2), vx: -Math.cos(e.lockAng) * rand(20, 50), vy: -rand(5, 20), t: rand(0.3, 0.6), c: pick(['#86807a', '#5e5a54', '#aaa498']), g: 0 });
      if (!e.hitPlayer && !P.dead && dist(e, P) < e.r + P.r + 8) { e.hitPlayer = true; const hp0 = P.hp; hurtPlayer(e.atk * 1.2, e); if (P.hp < hp0) { P.kx = Math.cos(e.lockAng) * 380; P.ky = Math.sin(e.lockAng) * 380; } sfx('blast', 0.8); sparks(P.x, P.y - 12, e.lockAng, '#ffd060', 6); }
      const bonk = dashBlocked(e) || e.x < A.x0 + e.r + 1 || e.x > A.x1 - e.r - 1 || e.y < A.y0 + e.r + 1 || e.y > A.y1 - e.r - 1;
      if (bonk) { solveObs(e, e.r); e.x = clamp(e.x, A.x0 + e.r + 1, A.x1 - e.r - 1); e.y = clamp(e.y, A.y0 + e.r + 1, A.y1 - e.r - 1); e.state = 'recover'; e.t = 1.4; e.vuln = 1.4; e.cd = rand(0.6, 1.0); e.shieldUp = 0; addShake(5, e.lockAng); debris(e.x + Math.cos(e.lockAng) * 16, e.y, 14); sfx('blast'); sfx('block', 0.7);
        G.nums.push({ x: e.x, y: e.y - 76, v: STR('monsters.ch4_capital.mordredTick.1'), t: 0.9, c: '#ffd34d', s: 1, txt: true }); return; }
      if (e.t <= 0) { e.state = 'recover'; e.t = 0.75; e.cd = rand(0.9, 1.4); e.shieldUp = 0; dust(e.x, e.y, 8); }
    }
    if (e.state === 'guard') { e.t -= dt; e.bladeTarget = e.face > 0 ? -18 * DEG : -162 * DEG; // 방패 위로 칼끝을 겨눈다
      if (Math.random() < dt * 10) G.parts.push({ x: e.x + e.face * rand(14, 22), y: e.y - rand(8, 40), vx: 0, vy: -rand(10, 25), t: 0.4, c: pick(['#ffd060', '#c8a050']), g: 0, glow: true });
      if (e.t <= 0 && !e.counterT) { e.state = 'recover'; e.t = 0.35; e.cd = rand(0.8, 1.2); e.shieldUp = 0; } }
  }

  const mordredFrontHit = (e, ax) => e.type === 'mordred' && e.state === 'guard' && Math.sign(ax - e.x) === e.face;

  function mordredCounter(e) { // 근위의 맹세: 정면을 맞으면 곧바로 방패 치기 (짧은 경고)
    if (e.counterT) return; e.counterT = true; const a = angTo(e, G.player); e.face = Math.cos(a) > 0 ? 1 : -1; sfx('warn', 1.2); banner2(e, STR('monsters.ch4_capital.mordredCounter.1'));
    G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: a, r: 74, arc: 120 * DEG, t: 0, dur: 0.38, owner: e, onFire: tt => { if (e.dead) return; e.counterT = false;
      const P = G.player, hp0 = P.hp; hitShape(tt, e.atk * 1.1); if (P.hp < hp0) { P.kx = Math.cos(tt.ang) * 420; P.ky = Math.sin(tt.ang) * 420; }
      e.bash = 0.2; sfx('blast', 0.7); sfx('block'); eAtkFx(e.x + Math.cos(tt.ang) * 30, e.y + Math.sin(tt.ang) * 20, 0.8, '#ffd060'); e.state = 'recover'; e.t = 0.6; e.cd = rand(0.6, 1.0); e.shieldUp = 0; } });
  }

  function updateMordred(e, dt, d, a, moveTo) {
    if (e.state !== 'chase') return;
    const P = G.player, rs = e.rage ? 0.8 : 1;
    if (d > 72) moveTo(a, e.spd * (e.rage ? 1.15 : 1) * (d > 220 ? 1.3 : 1));
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (e.cd > 0) return;
    let pat = null;
    if (!e.call1 && e.hp < e.maxHp * 0.55 || !e.call2 && e.hp < e.maxHp * 0.25) pat = 'muster';
    else pat = d < 105 ? wpick2([['cleave', 4], ['guard', 1.6]]) : d < 230 ? wpick2([['charge', 3], ['cleave', 1], ['guard', 1]]) : d < 380 ? 'charge' : null;
    if (!pat) return;
    if (pat === e.lastPat && pat !== 'cleave') pat = d < 105 ? 'cleave' : 'charge';
    e.lastPat = pat; const side = e.face;
    if (pat === 'cleave') { // 왕명 베기 2연: 대검을 등 뒤로 크게 젖혔다가 넓게 → 곧바로 되돌아오며 한 번 더
      e.state = 'wind'; e.bladeTarget = a - side * 150 * DEG; e.lean = -0.2 * side; alertMark(e, 70, true); sfx('warn');
      G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: a, r: 96, arc: 150 * DEG, t: 0, dur: 0.78 * rs, owner: e, onFire: tt => { if (e.dead) return;
        slamBlade(e, tt.ang + side * 75 * DEG, side, 0.08); e.lean = 0.25 * side; hitShape(tt, e.atk * 1.1); sfx('whoosh'); sfx('heavy', 0.9); eAtkFx(e.x + Math.cos(tt.ang) * 56, e.y + Math.sin(tt.ang) * 42, 0.9);
        const q = angTo(e, G.player);
        G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: q, r: 84, arc: 130 * DEG, t: 0, dur: 0.42 * rs, owner: e, onFire: t2 => { if (e.dead) return;
          startSwing(e, t2.ang - side * 70 * DEG, -side, 0.1); e.lean = -0.15 * side; hitShape(t2, e.atk); sfx('whoosh'); sfx('heavy', 0.7); eAtkFx(e.x + Math.cos(t2.ang) * 50, e.y + Math.sin(t2.ang) * 38, 0.7);
          e.state = 'recover'; e.t = 0.85; e.cd = rand(0.9, 1.4); } }); } });
    } else if (pat === 'charge') { // 방패 돌진: 방패를 앞세우고 몸을 낮춘 뒤 일직선으로
      e.state = 'wind'; e.shieldUp = 1; e.lockAng = a; e.lean = 0.12 * side; e.bladeTarget = side > 0 ? -150 * DEG : -30 * DEG; alertMark(e, 70, true); sfx('warn');
      G.tele.push({ shape: 'line', x: e.x, y: e.y, ang: a, len: 240, w: 34, t: 0, dur: 0.8 * rs, owner: e, onFire: () => { if (e.dead) return; e.state = 'dash'; e.t = 0.56; e.hitPlayer = false; sfx('whoosh'); sfx('roar', 0.7); } });
    } else if (pat === 'guard') { // 근위의 맹세: 방패를 세우고 버틴다 — 정면 공격은 막고 반격, 등 뒤가 빈다
      e.state = 'guard'; e.t = 1.7; e.shieldUp = 1; e.counterT = false; sfx('block', 0.8); banner2(e, STR('monsters.ch4_capital.updateMordred.1'));
    } else { // 재의 행군: 대검을 높이 치켜들면 양옆 재에서 근위병이 일어난다
      if (e.hp < e.maxHp * 0.55) e.call1 = true; if (e.hp < e.maxHp * 0.25) e.call2 = true;
      e.state = 'wind'; e.bladeTarget = -90 * DEG; e.lean = 0; alertMark(e, 70, true); sfx('roar', 0.9); banner2(e, STR('monsters.ch4_capital.updateMordred.2'));
      const n = G.enemies.filter(o => !o.dead && o.type === 'aguard').length >= 3 ? 1 : 2;
      for (let i = 0; i < n; i++) { const pt = { x: clamp(e.x + (i ? 1 : -1) * rand(50, 80), A.x0 + 20, A.x1 - 20), y: clamp(e.y + rand(-30, 30), A.y0 + 20, A.y1 - 20) };
        G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: 12, t: 0, dur: 1.0 + i * 0.12, owner: e, onFire: () => { const g = makeEnemy('aguard', pt.x, pt.y); g.rise = 0.5; G.enemies.push(g); dust(pt.x, pt.y, 10); } }); }
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 18, t: 0, dur: 1.0, owner: e, onFire: () => { if (e.dead) return; e.state = 'recover'; e.t = 0.4; e.cd = rand(0.8, 1.2); } });
    }
  }

  function drawMordred(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, f = e.face, st = e.state, bob = st === 'chase' ? Math.sin(e.walk) * 0.8 : 0;
    const guard = st === 'guard', low = guard ? 4 : (st === 'wind' && e.shieldUp) ? 2 : 0, by = e.y + 2 + ya + low, shY = by - 18; // v2.44 새 도트
    const fx = e.x + f * 8, bx = e.x - f * NM_HAND;
    const bl = BLADES.royal, held = !e.sw && Math.sin(e.bladeAng) < -0.35, hx = held ? e.x + f * NM_HAND : fx + Math.cos(e.bladeAng) * 9, hy = held ? by - 7 : shY + Math.sin(e.bladeAng) * 9, behind = !e.sw && Math.cos(e.bladeAng) * f < -0.2; // 칼이 위를 향하면 손은 가슴 앞, 칼등은 어깨에
    const fore = e.shieldUp || guard || st === 'dash';
    drawShadow(e.x, e.y + 2, 12);
    if (!fore) drawSprite('mshieldS', 'mshield', 2, bx, by - 2, flip, { white, alpha: al }); // 뒷손에 쥔 방패
    if (behind) drawBlade(bl, hx, hy, e.bladeAng, al, white);
    enemyTrail(e, e.trail, hx, hy, 14, bl.reach, '255,170,90', true);
    { const q = nmPose(e); if (guard) q.sy *= 0.94; if (e.sw) { q.dx = 3 * f; q.sx = 1.08; q.sy = 0.94; q.rot = 0.18 * f; } drawNM(e, 'nMordred', null, e.x, by, q, white, al); } // v2.44 새 정면 도트 (팔은 몸 도트에)
    if (!behind) drawBlade(bl, hx, hy, e.bladeAng, al, white);
    if (fore) { const bash = e.bash > 0 ? 8 : 0; e.bash = Math.max(0, (e.bash || 0) - 1 / 60);
      drawSprite('mshield', 'mshield', 2, e.x + f * (12 + bash), by - (guard ? 0 : 2), flip, { white, alpha: al });
      if (guard && !white) { const k = 0.5 + 0.5 * Math.sin(time * 12); ctx.fillStyle = `rgba(255,210,100,${0.25 + 0.25 * k})`; for (let y = 0; y < 30; y += 2) ctx.fillRect(snap2(e.x + f * (12 + 11)) - (f > 0 ? 0 : 2), snap2(by - 32 + y), 2, 2); } }
    if (al > 0.5 && Math.random() < 0.05) G.parts.push({ x: e.x + f * 4, y: by - 26, vx: rand(-4, 4), vy: -rand(10, 20), t: 0.6, c: '#ff7a30', g: 0, glow: true }); // 투구 틈 불티
  }


  // ---------- 상복의 왕비
  const QUEEN_ARM = ['#9a90a4', '#5e5466', '#3e3648'];

  function queenTick(e, dt) {
    e.hover = Math.sin(time * 2.2 + e.x * 0.01) * 3;
    if (e.state === 'chase') e.vuln = 1;
    const P = G.player, d = dist(e, P);
    e.closeT = d < 80 ? (e.closeT || 0) + dt : Math.max(0, (e.closeT || 0) - dt * 2);
    if (e.drops) { for (const q of e.drops) q.t += dt; e.drops = e.drops.filter(q => q.t < q.dur + 0.05); }
    if (e.blink) { const b = e.blink; b.t += dt; // 베일 걸음: 흩어짐 0.45 → 사라짐 0.3 → 나타남 0.3
      if (b.t < 0.45) e.fadeA = 1 - b.t / 0.45; else if (b.t < 0.75) { e.fadeA = 0; if (!b.moved) { b.moved = true; e.x = b.x; e.y = b.y; } } else e.fadeA = Math.min(1, (b.t - 0.75) / 0.3);
      if (Math.random() < 0.8) G.parts.push({ x: e.x + rand(-10, 10), y: e.y - rand(4, 44), vx: rand(-20, 20), vy: -rand(10, 40), t: rand(0.4, 0.8), c: pick(['#3e3842', '#5e5662', '#8a847a']), g: 0 });
      if (b.t >= 1.05) { e.blink = null; e.fadeA = 1; e.state = 'chase'; e.cd = 0.25; e.forceWail = true; } }
  }

  function queenDest(e) { const P = G.player; let best = null;
    for (let i = 0; i < 12; i++) { const a = rand(0, TAU), r = rand(160, 220), x = clamp(P.x + Math.cos(a) * r, A.x0 + 40, A.x1 - 40), y = clamp(P.y + Math.sin(a) * r * 0.8, A.y0 + 40, A.y1 - 40), sc = Math.hypot(x - P.x, y - P.y) + Math.hypot(x - e.x, y - e.y) * 0.3;
      if (!best || sc > best.sc) best = { x, y, sc }; }
    return best; }

  function updateQueen(e, dt, d, a, moveTo) {
    if (e.state !== 'chase') return;
    const P = G.player, rs = e.hp < e.maxHp * 0.5 ? 0.85 : 1;
    if (d < 130) moveTo(a + Math.PI, e.spd); else if (d > 250) moveTo(a, e.spd); else moveTo(a + Math.PI / 2 * (e.strafe || 1), e.spd * 0.6);
    if (Math.random() < dt * 0.35) e.strafe = -(e.strafe || 1);
    e.face = Math.cos(a) > 0 ? 1 : -1;
    if (e.closeT > 1.0 && !e.blink && e.cd < 0.6) { // 베일 걸음
      const dst = queenDest(e); e.state = 'blink'; e.blink = { t: 0, x: dst.x, y: dst.y }; e.closeT = 0; sfx('whoosh', 0.7);
      G.tele.push({ shape: 'spawn', x: dst.x, y: dst.y, r: 18, t: 0, dur: 1.05, owner: e }); return; }
    if (e.cd > 0) return;
    let pat = null;
    if (!e.call1 && e.hp < e.maxHp * 0.6 || !e.call2 && e.hp < e.maxHp * 0.3) pat = 'procession';
    else if (e.forceWail) pat = 'wail';
    else pat = d < 95 ? wpick2([['lash', 4], ['wail', 1]]) : wpick2([['wail', 3], ['rain', 3]]);
    e.forceWail = false;
    if (pat === e.lastPat && pat !== 'lash') pat = pat === 'wail' ? 'rain' : 'wail';
    e.lastPat = pat;
    if (pat === 'wail') { // 흐느낌의 고리: 얼굴을 감싸 쥐고 흐느끼다 → 잉걸 눈물이 고리로 퍼진다 (틈 두 곳)
      e.state = 'wind'; e.pose = 'weep'; alertMark(e, 74, true); sfx('warn', 0.8);
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 34, t: 0, dur: 0.95 * rs, owner: e, onFire: () => { if (e.dead) return; e.pose = 'spread'; sfx('roar', 1.8);
        const rings = e.hp < e.maxHp * 0.5 ? 2 : 1, n = 18;
        for (let ring = 0; ring < rings; ring++) { const gap = randi(0, n - 1), gap2 = (gap + randi(6, 11)) % n;
          for (let k = 0; k < n; k++) { if (k === gap || k === (gap + 1) % n || k === gap2) continue; const aa = (k + ring * 0.5) / n * TAU;
            G.eproj.push({ x: e.x + Math.cos(aa) * 14, y: e.y + Math.sin(aa) * 10, ang: aa, sp: 115 - ring * 30, r: 5, dmg: e.atk * 0.6, t: 3.0, hist: [], kind: 'tear' }); } }
        e.state = 'recover'; e.t = 0.8; e.cd = rand(1.2, 1.7); } });
    } else if (pat === 'rain') { // 잿빛 눈물비: 두 팔을 들어 올리면 플레이어 둘레 다섯 곳에 차례로 잉걸 눈물이 떨어진다
      e.state = 'wind'; e.pose = 'raise'; alertMark(e, 74, true); sfx('warn', 0.8); e.drops = e.drops || [];
      const pts = [{ x: P.x, y: P.y }]; for (let i = 0; i < 4; i++) { const aa = rand(0, TAU), r = rand(40, 95); pts.push({ x: clamp(P.x + Math.cos(aa) * r, A.x0 + 16, A.x1 - 16), y: clamp(P.y + Math.sin(aa) * r * 0.75, A.y0 + 16, A.y1 - 16) }); }
      pts.forEach((pt, i) => { const dur = (0.95 + i * 0.2) * rs; e.drops.push({ x: pt.x, y: pt.y, t: 0, dur });
        G.tele.push({ shape: 'circle', x: pt.x, y: pt.y, r: 28, t: 0, dur, owner: e, onFire: tt => { if (e.dead) return; hitShape(tt, e.atk * 0.9); sfx('fireball', 0.7);
          for (let j = 0; j < 10; j++) G.parts.push({ x: tt.x + rand(-6, 6), y: tt.y - rand(0, 6), vx: rand(-60, 60), vy: -rand(30, 90), t: rand(0.3, 0.6), c: pick(['#ff7a30', '#ffc070', '#8a3418']), g: 260, glow: true, floor: tt.y + 2 });
          G.fx.push({ kind: 'ring', x: tt.x, y: tt.y, r: 6, t: 0.3, max: 0.3, c: '#ff9a50', grow: 120 }); if (i === pts.length - 1) { e.state = 'recover'; e.t = 0.5; e.cd = rand(1.0, 1.5); e.pose = null; } } }); });
    } else if (pat === 'lash') { // 검은 베일: 소매를 앞으로 휘둘러 베일로 휘감는다 — 맞으면 발밑에 재 구름(느려짐)
      e.state = 'wind'; e.pose = 'reach'; alertMark(e, 74); sfx('warn', 0.9);
      G.tele.push({ shape: 'cone', x: e.x, y: e.y, ang: a, r: 88, arc: 110 * DEG, t: 0, dur: 0.62 * rs, owner: e, onFire: tt => { if (e.dead) return; e.pose = 'lash'; e.lashAng = tt.ang; e.lashT = time;
        const P2 = G.player; if (inShape(tt, P2.x, P2.y, P2.r)) { hurtPlayer(e.atk, e); (G.ashClouds = G.ashClouds || []).push({ x: P2.x, y: P2.y, r: 34, t: 1.6, max: 1.6 }); }
        sfx('whoosh', 0.8); G.fx.push({ kind: 'arcwave', x: e.x, y: e.y - 24, ang: tt.ang, arc: 110 * DEG, r0: 20, r1: 86, t: 0.25, max: 0.25, c: '120,105,125' });
        e.state = 'recover'; e.t = 0.7; e.cd = rand(0.9, 1.3); } });
    } else { // 장례 행렬: 꽃다발을 내려놓으면 재 망자 둘이 조문하러 일어난다
      if (e.hp < e.maxHp * 0.6) e.call1 = true; if (e.hp < e.maxHp * 0.3) e.call2 = true;
      e.state = 'wind'; e.pose = 'weep'; alertMark(e, 74, true); banner2(e, STR('monsters.ch4_capital.updateQueen.1')); sfx('roar', 1.5);
      for (let i = 0; i < 2; i++) { const pt = { x: clamp(e.x + (i ? 1 : -1) * rand(40, 70), A.x0 + 20, A.x1 - 20), y: clamp(e.y + rand(-20, 30), A.y0 + 20, A.y1 - 20) };
        G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: 10, t: 0, dur: 0.9 + i * 0.15, owner: e, onFire: () => { const g = makeEnemy('husk', pt.x, pt.y); g.rise = 0.5; G.enemies.push(g); dust(pt.x, pt.y, 8); } }); }
      G.tele.push({ shape: 'circle', x: e.x, y: e.y, r: 16, t: 0, dur: 1.05, owner: e, onFire: () => { if (e.dead) return; e.state = 'recover'; e.t = 0.4; e.cd = rand(0.8, 1.2); e.pose = null; } });
    }
  }

  function drawQueen(e, ya, al) {
    const white = e.flash > 0, flip = e.face < 0, f = e.face, fa = e.fadeA == null ? 1 : e.fadeA, A2 = al; // al에 fadeA가 이미 들어 있음
    const by = e.y - 6 + ya - (e.hover || 0);
    // 떨어지는 잉걸 눈물 (눈물비): 마지막 0.35초에 하늘에서 떨어진다
    if (e.drops) for (const q of e.drops) { const k = (q.t - (q.dur - 0.35)) / 0.35; if (k < 0 || k > 1) continue; const y = q.y - 150 * (1 - k * k);
      ctx.fillStyle = '#0b0a09'; ctx.fillRect(snap2(q.x) - 4, snap2(y) - 8, 8, 12); ctx.fillStyle = '#ff7a30'; ctx.fillRect(snap2(q.x) - 2, snap2(y) - 4, 4, 6); ctx.fillStyle = '#ffc070'; ctx.fillRect(snap2(q.x) - 2, snap2(y) - 6, 2, 4);
      ctx.fillStyle = 'rgba(255,140,60,.5)'; for (let j = 4; j < 20; j += 4) ctx.fillRect(snap2(q.x), snap2(y) - 6 - j, 2, 2); }
    if (A2 < 0.05) return;
    dshEll(ctx, e.x, e.y + 1, 14, 4, 0.5 * fa);
    // v1.33 팔 없이 몸 전체의 움직임으로 공격을 보여 준다 (기울이기·늘이기는 칸 단위). k = 준비 진행도(바닥 경고), u = 공격 뒤 시간
    const pose = e.state === 'wind' || e.state === 'recover' ? e.pose : null, k = clamp(e.glow || 0, 0, 1), ez = k * k * (3 - 2 * k);
    let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1;
    if (pose === 'weep') { dy = 4 * ez; rot = 0.14 * f * ez; sy = 1 - 0.06 * ez; if (k > 0.35) dx = (Math.floor(time * 10) % 2 ? 2 : 0) * f; } // 흐느낌: 고개를 떨구고 웅크리며 어깨가 들썩인다
    else if (pose === 'raise') { dy = -12 * ez; sy = 1 + 0.08 * ez; } // 눈물비: 하늘로 떠오르며 길게 늘어난다
    else if (pose === 'spread') { const u = clamp((0.8 - e.t) / 0.3, 0, 1); sx = 1.14 - 0.14 * u; sy = 0.92 + 0.08 * u; dy = -4 * (1 - u); } // 고리를 터뜨리는 순간: 옆으로 확 퍼졌다가 돌아온다
    else if (pose === 'reach') { rot = -0.16 * f * ez; dx = -6 * f * ez; dy = -3 * ez; } // 베일 준비: 뒤로 젖히며 물러선다
    else if (pose === 'lash') { const u = clamp((0.7 - e.t) / 0.35, 0, 1), w = 1 - u; rot = 0.22 * f * w; dx = 10 * f * w; sx = 1 + 0.1 * w; } // 베일 휘감기: 앞으로 확 쏠리며 덮친다
    if (e.grogiT > 0) rot = 0.2 * f;
    ctx.save(); ctx.globalAlpha = A2;
    { const q = nmPose(e); if (pose) Object.assign(q, { dx, rot, sx, sy, wf: -1 }); else q.dx += dx; drawNM(e, 'nQueen', null, e.x, by + dy, q, white, 1); } // v2.44 새 정면 도트 (떠다님)
    // v2.44 새 도트는 팔이 없어 꽃다발은 그리지 않음
    ctx.restore();
    if (pose === 'lash' && e.t > 0.45 && al > 0.5) for (let i = 0; i < 3; i++) G.parts.push({ x: e.x + f * rand(10, 40), y: by - rand(14, 40), vx: f * rand(40, 90), vy: rand(-10, 10), t: rand(0.2, 0.35), c: pick(['#3e3648', '#5e5466', '#9a90a4']), g: 0 }); // 휘감기는 베일 자락
    if (pose === 'raise' && k > 0.3 && Math.random() < 0.5) G.parts.push({ x: e.x + rand(-14, 14), y: by + dy - rand(0, 10), vx: 0, vy: -rand(30, 60), t: 0.5, c: pick(['#ff7a30', '#ffc070']), g: 0, glow: true });
    if (fa > 0.5 && al > 0.5) { // 잉걸 눈물 · 치맛자락 재
      if (Math.random() < (pose === 'weep' ? 0.6 : 0.08)) G.parts.push({ x: e.x + f * rand(-2, 3) + (pose === 'weep' ? 2 * f : 0), y: by - 20 + (pose === 'weep' ? 4 : 0), vx: 0, vy: rand(10, 24), t: 0.5, c: pick(['#ff7a30', '#ffc070']), g: 40, glow: true });
      if (Math.random() < 0.35) G.parts.push({ x: e.x + rand(-16, 16), y: by - rand(0, 4), vx: rand(-8, 8), vy: -rand(4, 14), t: rand(0.4, 0.8), c: pick(['#5e5662', '#8a847a', '#3e3842']), g: 0 }); }
  }


  // 바닥 꾸미기 중(DEC)에는 서 있는 장식(바위·그루터기·통나무·뼈·깔개 등)이 장애물·소품·중요 지점·서로와 겹치지 않게 건너뛴다 (v0.59)
  let DEC = null;

  const rectHit = (a, b, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;

  function propRect(p) { const sp = PROPS[p.name]; if (sp.pit || !PROP_MAPS[p.name]) { const w = sp.w || (sp.r || 8) * 2, h = sp.h || (sp.r || 8) * 2; return { x0: p.x - w / 2, y0: p.y - (sp.pit ? h / 2 : h), x1: p.x + w / 2, y1: p.y + (sp.pit ? h / 2 : 0) }; } const c = propCanvas(p.name), x = (p.x - c.width / 2) & ~1, y = (p.y - c.height + (sp.foot || 0) * 2) & ~1; return { x0: x, y0: y, x1: x + c.width, y1: y + c.height }; }

  function decBlock(cv, x, y, w, h) {
    if (!DEC || cv !== DEC.g) return false;
    if (w * h < 160) return DEC.solid.some(a => rectHit({ x0: x, y0: y, x1: x + w, y1: y + h }, a, 2)); // v2.80 작은 장식도 소품·장애물 위엔 안 찍음
    const me = { x0: x, y0: y, x1: x + w, y1: y + h };
    if (DEC.solid.some(a => rectHit(me, a, 4)) || DEC.rects.some(a => rectHit(me, a, 2))) return true;
    DEC.rects.push(me); return false;
  }

  function withDecor(g, R, fn) {
    if (!R) return fn();
    if (['shrine', 'shop', 'rest', 'reward', 'secret'].includes(R.type)) return; // v3.25 특수방(빛의 샘 · 상점 · 비스트로 · 숨은 보고 · 잊힌 틈새)은 바닥 집기 · 환경 장식 없음 (사용자 결정)
    const solid = [];
    for (const sp of R.sprites || []) solid.push({ x0: sp.x, y0: sp.y, x1: sp.x + sp.cv.width, y1: sp.y + sp.cv.height });
    for (const b of R.obs || []) if (!b.c) solid.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }); else solid.push({ x0: b.x - b.r, y0: b.y - b.r, x1: b.x + b.r, y1: b.y + b.r });
    for (const p of R.props || []) solid.push(propRect(p));
    if (R.srp && typeof srRect === 'function') for (const s of R.srp) { const q = srRect(s); if (q) solid.push(q); } // v2.80 특별방 시설
    if (R.altars) for (const a of R.altars) solid.push({ x0: a.x - 24, y0: a.y - 42, x1: a.x + 24, y1: a.y + 6 });
    const key = (x, y, r) => solid.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
    for (const d in R.doors) if (R.doors[d] != null) { const q = doorIn(d, 34); key(q.x, q.y, 30); }
    if (R.tele) key(R.tele.x, R.tele.y, 42); if (R.chest) key(R.chest.x, R.chest.y, 30); if (R.shop) for (const q of R.shop) key(q.x, q.y, 24);
    if (R.bridges) for (const q of R.bridges) key(q.x, q.y, 26);
    key(CX, CY - 10, CLEAR_R - 8);
    DEC = { g, solid, rects: [] };
    try { fn(); } finally { DEC = null; }
  }

  // v2.80 바닥 자국(뼈 조각·돌·핏자국·발자국 등)을 직접 찍는 곳에서 쓰는 검사: 소품·시설·장애물·상자 자리는 비워 둔다
  let DECF = null;

  function decFree(x, y, r = 6) {
    const R = typeof CUR_ROOM !== 'undefined' ? CUR_ROOM : null; if (!R || !G) return true;
    const n = (R.props || []).length + (R.srp || []).length + (R.obs || []).length;
    if (!DECF || DECF.R !== R || DECF.n !== n) {
      const s = [];
      for (const b of R.obs || []) if (b.t !== 'pit') s.push(b.c ? { x0: b.x - b.r, y0: b.y - b.r * 1.6, x1: b.x + b.r, y1: b.y + b.r } : { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
      for (const p of R.props || []) s.push(propRect(p));
      if (R.srp && typeof srRect === 'function') for (const q of R.srp) { const o = srRect(q); if (o) s.push(o); }
      for (const sp of R.sprites || []) s.push({ x0: sp.x, y0: sp.y, x1: sp.x + sp.cv.width, y1: sp.y + sp.cv.height });
      const key = (x, y, r) => s.push({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
      if (R.chest) key(R.chest.x, R.chest.y - 8, 22); if (R.tele) key(R.tele.x, R.tele.y, 36); if (R.shop) for (const q of R.shop) key(q.x, q.y - 6, 16);
      if (R.altars) for (const a of R.altars) s.push({ x0: a.x - 24, y0: a.y - 42, x1: a.x + 24, y1: a.y + 6 });
      DECF = { R, n, s };
    }
    const me = { x0: x - r, y0: y - r, x1: x + r, y1: y + r };
    return !DECF.s.some(a => rectHit(me, a, 2));
  }

  function stamp(g, map, pal, x, y, sc = 2, flip) {
    const w = map[0].length;
    if (sc === 2) { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; } // 2px 칸에 맞춤 (홀수 자리에 찍히면 칸이 어긋남)
    if (DEC && decBlock(g, x, y, w * sc, map.length * sc)) return;
    map.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const ch = r[xx]; if (ch === '.' || !pal[ch]) continue; g.fillStyle = pal[ch]; g.fillRect(Math.round(x + (flip ? w - 1 - xx : xx) * sc), Math.round(y + yy * sc), sc, sc); } });
  }

  const DECO_MAPS = {
    rockA: ['..kkkkk..', '.kGGggdk.', 'kGGgggddk', 'kGgggdddk', 'kggMmdddk', 'kmmmMdDDk', '.kkkkkkk.'],
    rockB: ['.kkkkk.', 'kGgggdk', 'kgggddk', '.kkkkk.'],
    rockC: ['.kk..kk.', 'kGgk.kGk', 'kddk.kdk', '.kk.kkk.', '...kGgk.', '...kkkk.'],
    rockD: ['..kkk..', '.kMmmk.', 'kMmGgdk', 'kmGggdk', 'kGggddk', 'kggdddk', 'kgdddDk', 'kmdDDmk', '.kkkkk.'],
    rune: ['.kkkk.', 'kGggdk', 'kGgddk', 'kgrrdk', 'kgdrdk', 'kgrrdk', 'kgddDk', 'kgdrdk', 'kgddDk', 'kmmdDk', 'kMmmmk', 'kkkkkk'],
    stump: ['.kkkkkk.', 'kwbwwbwk', 'kbwBBwbk', 'kBbbbbBk', 'kBbBbbBk', 'kkBkkBkk'],
    log: ['.kkkkkkkkkkkk.', 'kbbbBbbbbBbkwk', 'kBbbbbBbbbbkbk', 'kbBbbbbbBbbkwk', '.kkkkkkkkkkkk.'],
    bush: ['...kkkk...', '.kkmMMmkk.', 'kmMMmrMmmk', 'kmMrmmMmrk', 'kmmmMmmrmk', '.kmmmmmmk.', '..kkkkkk..'],
    scarecrow: ['....kkk....', '...ksssk...', '..kskSksk..', '..ksssssk..', '..kSkkkSk..', '...ksssk...', 'kkkkkbkkkkk', 'kcCcCbcCcCk', '.kcCcbcCck.', '..kCcbcCk..', '..kcCbCck..', '...kCbCk...', '...kcbck...', '....kbk....', '....kbk....', '....kbk....', '...kkbkk...', '..kkkkkkk..'],
    tuft1: ['.m.m.', 'mMmMm', '.mmm.'], tuft2: ['M...M', '.m.m.', 'mmMmm'], tuft3: ['..M..', '.mMm.', 'm.m.m'],
    flowerY: ['.y.y.', 'yoymy', '.m.m.'], flowerP: ['p...p', '.p.p.', '.mpm.'], flowerW: ['.W.W.', 'WoW.W', '.m.m.'],
    rockBig: ['....kkkkk.....', '..kkGGGggkk...', '.kGGGGgggddk..', 'kGGGgggggdddk.', 'kGGgggggddddkk', 'kgggggggdddDDk', 'kMmgggggddDDDk', 'kmMmmgggdDDDmk', '.kmMmmmmmmmmk.', '..kkkkkkkkkk..'],
    fenceA: ['.kk........', 'kwbk.......', 'kbBk.......', 'kbBkkkkkkkk', 'kbBkwbbwbbk', 'kbBkkkkkkkk', 'kbBk.......', 'kbBkkkkkkkk', 'kbBkbbwbbbk', 'kbBkkkkkkkk', 'kbBk.......', 'kkkk.......'],
    fenceB: ['.kk........', 'kwbk.......', 'kbBk.......', 'kbBkkkkkkkk', 'kbBkwbbwbbk', 'kbBkkkkkkkk', 'kbBk.......', 'kbBkkkkk...', 'kbBkbbwk.k.', 'kbBkkkk..kk', 'kbBk.......', 'kkkk.......'],
    fenceC: ['.kk........', 'kwbk.......', 'kbBk.......', 'kbBkkkkkkkk', 'koookbbwbbk', 'kooBkkkkkkk', 'kbBk.......', 'kbBkkkkkkkk', 'kbBkbbwbbbk', 'kbBkkkkkkkk', 'kbBk.......', 'kkkk.......'],
    fenceD: ['.kk..', 'kwbk.', 'kbBk.', 'kbBk.', 'kbBk.', 'kbBk.', 'kbBk.', 'kbBkk', 'kbBkk', 'kbBk.', 'kbBk.', 'kkkk.'],
    fenceV: ['.kk.', 'kwbk', 'kbBk', 'kbBk', 'kkkk', '.kb.', '.kw.', '.kb.', '.kb.', '.kw.', '.kb.'],
    fenceVo: ['.kk.', 'kwbk', 'kooo', 'kbBk', 'kkkk', '.kb.', '.kw.', '.kb.', '.kb.', '.kw.', '.kb.'],
    boulder: ['..kkkkk..', '.kGGggdk.', 'kGGgggddk', 'kGgggdddk', 'kgggddddk', 'kgddddDDk', '.kkkkkkk.'],
  };

  const DECO = { k: '#121214', G: '#b0aeb4', g: '#7c7a82', d: '#4c4a52', D: '#34323a', m: '#3e6a2c', M: '#6a9a44', r: '#b03030',
    w: '#8a6a48', b: '#6a4a30', B: '#4a3220', o: '#c8b080', s: '#a08a5a', S: '#6a5a3a', c: '#5a3a5a', C: '#3a2a3a',
    y: '#e8d040', p: '#b080e0', W: '#f0ece0', R: '#a83030' };

  // v2.81 1장 바닥 장식 · 바위 다시 그림
  Object.assign(DECO, {"1": "#a07a4a", "2": "#7a5634", "3": "#58391f", "4": "#3a2412", "5": "#24160a", "6": "#c03040", "7": "#7a1820", "8": "#e0c040", "9": "#a08020", "a": "#d8c890", "e": "#a8945e", "f": "#8a7a68", "h": "#5a4c40", "i": "#f04a3a", "j": "#ff9a7a", "l": "#e8e0c8", "q": "#b8ae98", "t": "#6a4a7a", "v": "#4a3058", "n": "#24401c"});

  Object.assign(DECO_MAPS, { rockA: ["...kkkk...", "..kGMmgk..", ".kGGmGggk.", "kgggDGgggk", "kgggDddDDk", "kgggDddDDk", ".kggdddDk.", "..kDDDDk.."], rockB: ["..kkk..", ".kGGgk.", "kGGDggk", "gggDdDD", "kggddDk", ".kDDDk."], rockC: ["....kkkk....", "..kkMMmmkk..", ".kMMGGmgmmk.", "kMmggGDggmmk", "kggggdDddDDk", "kggggdDddGgk", ".kgggdddggDD", "..kkDDDDkgdk"], rockD: ["...kkk...", "..kMGgk..", ".kMmGgmk.", "kGGGDggmk", "kgggDdDDk", "kgggDdDDk", "kDggddDDk", ".kggddDk.", "..kDDDk.."], stump: ["................", "................", "....kkkkkkkk....", "...k3aeeeea3k...", "..k3aeaeeeea3k..", "..k13aeeeee34k..", "..k1242343344k..", "..k1242333344k..", "..k124234334lk..", "..kM2423433466k.", ".k2M242333344qk.", "kk21M223333443k.", "222kk22kkk33kk3k", "2kk.k2k...k3k.k3"], log: [".................k1k......", "..kkkkkkkkkkkkkkk2kkkkkk..", ".k111MMM1111MM1121111111k.", "k12222m22222m422222242221k", "k422222242222224222222422k", "k334333333433333343333334k", "k3333433333343333334l3333k", ".k4444444444444444446644k.", "..kkkkkkkkkkkkkkkkkkkkqk.."], bush2: ["......kkkkk.....", ".....kMMMMmkk...", "..kkkMMMjmmmMkk.", ".kMMMMMmm6mMmMmk", ".kMjMMmmmmmmnmmk", "kMMM6mMMMnmjnmmm", "kMMMMMMMmMmM6mMn", "kMMMMMjmmMnmMmmn", ".kMMjMM6mjnmnmnk", ".kMMM6mmmm6mmmnk", "..kMnmmnmmmmnnk.", "...kkknnnnnkkk.."], rune: ["..kgggdk...", ".kGMMgddk..", ".kGgggdDDk.", "kGGgggdDDk.", "kGGgjiDDDk.", "kGGgiiDdDk.", "kGGggiDdDk.", "kGGggiidDk.", "kGGgg6ddDk.", "kGGg6g6dDk.", "kGGgg6ddDk.", "kGGgg6ddDk.", "kMGgggddDk.", "kMGgggddDk.", "kMGgggddDk.", "kGMgggddDmk", "kDDDDDDDmDk", ".kkkkkkkmk."], scarecrow: [".....k889999k.....", ".....k889999k.....", "...kkk777777kkk...", "..k888889999999k..", "...kkkaaaeeekkk...", ".....kaaaeeek.....", ".....ka4ae4ek.....", ".....kaaaeeek.....", ".....ka4444ek.....", "......kkhhkk......", ".kkkkkkk23kkkkkkk.", "k222ttttvvvvv2222k", "k333tttteevvv3333k", "kakkttttvvvvvkkkek", "akakttttvvvfvkkeke", "k.kttfttvvvvvvkk.k", "..ktttttvvvvvvk...", "..ktttttvvvvvvk...", "..kttttfvvvvvvk...", "..kttkktvvvkvvk...", "...kk.kkvvkkek....", ".....kak23ekk.....", "......kk23k.......", ".......k23k.......", ".......k23k.......", ".......k23k.......", ".......k23k.......", ".......k23k......."] });

  PAL.deco = DECO;

  MAPS.boulder = DECO_MAPS.boulder;

  const WOOD = [{ w: '#8a6a48', b: '#6a4a30', B: '#4a3220' }, { w: '#7a5e40', b: '#5a3e28', B: '#3e2a1a' }, { w: '#968060', b: '#6e5a40', B: '#4a3c2a' }];

  const woodPal = () => Object.assign({}, DECO, pick(WOOD));
