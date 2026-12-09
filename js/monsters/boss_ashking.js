'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/boss_ashking.js — v4.26 코드 재분류 (옛 ashking_v2.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// v4.16 잿빛 왕 리디자인 — 사자 수인 왕
//  · 얼굴은 플레이어 크기, 몸은 크루가쉬 몸통 크기, 덩치는 재빛 갈기로만 (왕관 없음)
//  · 갈기 흔들림 4장 · 갈기 끝 재 날림 · 어깨 털 · 갑옷 불씨 균열 · 찢어진 망토
//  · 왕홀: 애쉬른 왕홀(daycity_art)을 밤 색으로 칠한 것 · 평소엔 오른쪽 어깨에 걸침, 공격은 둔기로 휘두름
//  · 팔(오른쪽)은 어깨에서 손까지 칸 단위 선으로 그려 왕홀 각도를 따라감
const AK2 = {"akB0":["...............k21k..............","......kkkk.....k331k.............",".....k1111kkkkk13312k............","......k1111121113212kk...........","......k111112312322345kkk........",".......k22111322432453334k.......",".......k12321353534533345k.......",".......k112255555555234666k......","....kkkk11153abbbba3556654k......","...k11233455acQ22cQa56444k.......","...k11133345bac22cab54444k.......","....k3332225babnnbab55566k.......",".....k221122b11cc11b56666k.......",".....k1kkfk35cnbbnc55kfkk........",".....kfFffek46k66k66kefFfk.......","....kfFfeffkkkGDDGkkkffeFfk......",".....kefekstkSSBBSSktskefek......","......ksstttkSSCCSSktttssk.......",".....kNkSsktLLgGGRLLtkONONk......","....kNOkStkSSRssssRSSkONOONk.....","....kNOktskSssttttRsSkONOONk.....","....kNNkGGkk........kkNONNNk.....","...kNkOkkkk..........kkkkOkNk....","...k.kk..................kk.k...."],"akBL":[".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................","............uuk..................","...........kuSk..................","...........kkkk.................."],"akBR":[".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................kuu.............",".................kSuk............",".................kkkk............"],"akB1":[".......k.......k2k...............","......k1kkk...k123kk.............","......k1111kkkk12311k............","......k11111121123213k...........",".......k11111241242234kkk........",".......k22311242352345335k.......",".......k11232243463453345k.......",".......k111255555555233565k......",".....kkk11253abbbba3545664k......","....k1322345acQ22cQa56664k.......","...k11333335bac22cab55444k.......","...k13221225babnnbab54456k.......","....k2211252b11cc11b56666k.......",".....k1kkfk35cnbbnc55kfkk........",".....kfFffek66k65k66kefFfk.......","....kfFfeffkkkGDDGkkkffeFfk......",".....kefekstkSSBBSSktskefek......","......ksstttkSSCCSSktttssk.......",".....kNkSsktLLgGGRLLtkONONk......","....kNOkStkSSRssssRSSkONOONk.....","....kNOktskSssttttRsSkONOONk.....","....kNNkGGkk........kkNONNNk.....","...kNkOkkkk..........kkkkOkNk....","...k.kk..................kk.k...."],"akB2":["..............k21k...............","......kkkk....k231kk.............",".....k1111kkkkk13212k............","......k1111123112412kk...........","......k111111341242243kkkk.......",".......k221112423523433464k......",".......k222342353534633564k......",".......k111255555555234644k......",".....kkk11253abbbba3546644k......","....k1123335acQ22cQa56644k.......","...k11133335bac22cab55445k.......","....k1332225babnnbab54566k.......",".....k321252b11cc11b56666k.......",".....k2kkfk35cnbbnc55kfkk........",".....kfFffek65k65k65kefFfk.......","....kfFfeffkkkGDDGkkkffeFfk......",".....kefekstkSSBBSSktskefek......","......ksstttkSSCCSSktttssk.......",".....kNkSsktLLgGGRLLtkONONk......","....kNOkStkSSRssssRSSkONOONk.....","....kNOktskSssttttRsSkONOONk.....","....kNNkGGkk........kkNONNNk.....","...kNkOkkkk..........kkkkOkNk....","...k.kk..................kk.k...."],"akB3":["..............k21k...............","......kk......k231kk.............",".....k11kkkkkkk23113k............",".....k11111231123113kk...........","......k111112312322352kkkk.......","......k1111113424324523456k......",".......k223322434435334564k......",".......k112255555555245644k......","....kkkk11153abbbba3566444k......","...k11111445acQ22cQa56444k.......","...k11113345bac22cab54456k.......","....k1143325babnnbab55666k.......",".....k332232b11cc11b56666k.......",".....k2kkfk35cnbbnc55kfkk........",".....kfFffek46k65k66kefFfk.......","....kfFfeffkkkGDDGkkkffeFfk......",".....kefekstkSSBBSSktskefek......","......ksstttkSSCCSSktttssk.......",".....kNkSsktLLgGGRLLtkONONk......","....kNOkStkSSRssssRSSkONOONk.....","....kNOktskSssttttRsSkONOONk.....","....kNNkGGkk........kkNONNNk.....","...kNkOkkkk..........kkkkOkNk....","...k.kk..................kk.k...."],"akRoar":[".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................","..............cnnc...............","..............nRRn...............",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................",".................................","................................."],"akDaze":[".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".............cc..cc..............", ".............nn..nn..............", ".................................", ".................................", "...............nn................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", ".................................", "................................."],"akFist":["kkkk","kGGk","ksGk","kkkk"],"pal":{"k":"#0b0a0e","1":"#ece4d0","2":"#cfc5ae","3":"#a39a86","4":"#756d60","5":"#4c463f","6":"#2e2a26","a":"#d6c9ae","b":"#b3a48b","c":"#857864","n":"#2a1c18","B":"#ff7a30","C":"#ffc070","D":"#ffe0a0","R":"#a83218","S":"#8d8882","s":"#68635e","t":"#47433f","u":"#2d2a28","g":"#8d8882","G":"#b8b1a6","N":"#34405e","O":"#232b44","P":"#151a2c","f":"#6b6357","F":"#8f8577","e":"#48423a","I":"#3e3b37","i":"#625d55","j":"#948d82","L":"#4a3020","l":"#2e1c12","Q":"#c8360e"},"scep":["........kkk........",".......kCBCk.......","....k..kkCkk..k....","...kCkkCCCCCkkCk...","....kCCBBBBBCCk....","....kCBkkkkkBCk....","...kCCkkDDDkkCCk...","..kkCCkDEBDFkCCkk..",".kCCCCkDBDFFkCCCCk.","..kkCCkDDFFFkCCkk..","...kGGkkFFFkkGGk...","...kkGGkkkkkGGkk...","..kBBCGGGGGGGCBBk..","..kCkCkGGGGGkCkCk..","...kCkCCCCCCCkCk...","....kCGGGGGGGCk....",".....kkHHHHHkk.....",".......kCGHk.......",".......kHGHk.......",".......kHBGk.......","......kCCDCCk......",".......kHGHk.......",".......kHBGk.......",".......kCGHk.......",".......kHGHk.......",".......kHBGk.......","......kCCDCCk......",".......kHGHk.......",".......kHBGk.......",".......kCGHk.......",".......kHGHk.......",".......kCCCk.......","......kGGDGGk......",".......kCCCk.......","........kCk........",".........k........."],"scepPal":{"k":"#0b0a0e","B":"#c8c0b4","C":"#8d8882","D":"#d8541e","E":"#ffc070","F":"#8a2a14","G":"#625d55","H":"#3e3b37"}};

(() => {
  for (const k in AK2) if (k.startsWith('ak')) MAPS[k] = AK2[k];
  PAL.akL = AK2.pal;
  // 왕홀: 세로 그림(머리가 위) → 가로 칼(+x 쪽이 머리) · 손잡이는 아래에서 7번째 칸
  const S = AK2.scep, SH = S.length, SW = S[0].length, GRIP = 29;
  BLADES.akScepter = cellWeapon(SH, SW, SH - 1 - GRIP, Math.floor(SW / 2), AK2.scepPal, put => { // 바깥 외곽선(k)은 빼고 넣음 — 돌려 그릴 때 엔진이 외곽선을 한 겹 새로 두르므로, 그대로 두면 두 겹이 됨
    const at = (r, c) => r >= 0 && r < SH && c >= 0 && c < SW ? S[r][c] : '.';
    for (let r = 0; r < SH; r++) for (let c = 0; c < SW; c++) { const v = S[r][c]; if (v === '.') continue; if (v === 'k' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(r + a, c + b) === '.')) continue; put(SH - 1 - r, c, v); } });
})();

const AK2_REST = F => -Math.PI / 2 + 0.6 * F;
 // 어깨에 걸친 각도 (머리가 바라보는 쪽 어깨 위)
const AK2_TIPS = [[8, 1], [16, 0], [5, 9], [24, 4], [4, 15], [26, 9]];
 // 재가 날리는 갈기 끝 (칸)
{ const o = updateAshKing; updateAshKing = function (b, dt) { o.apply(this, arguments); if (!b.sw && (b.state === 'chase' || b.state === 'idle')) b.bladeTarget = AK2_REST(b.face); else if (b.state === 'grogi') b.bladeTarget = b.face > 0 ? 0.45 : Math.PI - 0.45; /* 그로기: 왕홀이 앞으로 떨어져 바닥에 닿음 */ }; }

function akArm2(x0, y0, x1, y1, al, white) { // 오른팔: 어깨 → 손 (2px 격자, 외곽선 + 재 갑옷색)
  ctx.save(); ctx.globalAlpha = al;
  for (const [c, s] of [['#0b0a0e', 8], [white ? '#ffffff' : '#68635e', 4]]) { ctx.fillStyle = c; for (let i = 0; i <= 6; i++) { const t = i / 6; ctx.fillRect(snap2(x0 + (x1 - x0) * t) - s / 2, snap2(y0 + (y1 - y0) * t) - s / 2, s, s); } }
  ctx.restore();
}

drawAshKing = function (e, ya, al) {
  const white = e.flash > 0, flip = e.face < 0, F = e.face, st = e.state;
  const JERK = [0, 2, 2, 0, 4, 2, 0, 0, 2, 4, 2, 0], ph = Math.floor(e.walk * 2.4) % 12, walking = st === 'chase';
  let bob = walking ? JERK[ph] : 0, tw = walking && (ph === 4 || ph === 10) ? 2 : 0, lL = walking && ph >= 1 && ph <= 3 ? -2 : 0, lR = walking && ph >= 7 && ph <= 9 ? -2 : 0;
  if (st === 'idle') bob = Math.floor(time * 1.6) % 2 ? 2 : 0; // 숨 고르기
  if (st === 'wind' || st === 'dash') bob -= 4; // 허리를 펴며 일어섬
  if (st === 'recover') bob = e.t > 0.4 ? 2 : 0;
  const GG = typeof GRG !== 'undefined' && GRG.ph(e);
  if (GG) { const h = GG.hold; bob = GRG.R2(6 * h) + (GG.br ? 2 : 0); tw = GG.shake > 0 ? 2 : 0; lL = lR = 0; }
  const by = e.y + 2 + ya, X = e.x + tw * F, dx = X + 2 * F, op = { white, alpha: al };
  const fr = Math.floor(time * 5) % 4;
  drawShadow(e.x, e.y + 2, 22);
  // 휘두를 때 몸: 준비 땐 뒤로 젖히고, 휘두르는 동안 앞으로 내딛으며 기울이고, 내려찍으면 눌렸다 펴짐
  const sw = e.sw, swp = sw ? Math.min(1, sw.t / Math.max(0.01, sw.dur)) : 0;
  if (sw && sw !== e._swRef) { e._swRef = sw; if (sw.dur < 0.09) e._slamT = time; }
  let lean = e.lean || 0, push = 0, ssx = 1, ssy = 1;
  if (st === 'wind' && !sw) { lean -= 0.2 * F; push = -2; } // 준비: 뒤로 젖히며 반 걸음 물러섬
  if (sw) { push = Math.round(Math.sin(Math.min(1, swp * 1.4) * Math.PI * 0.5) * 4) * 2; lean += 0.22 * F * Math.sin(Math.min(1, swp * 1.4) * Math.PI * 0.5); } // 휘두름: 앞으로 크게 내딛으며 숙임
  const sq = e._slamT ? time - e._slamT : 9; if (sq < 0.22) { const k = 1 - sq / 0.22; ssx = 1 + 0.16 * k; ssy = 1 - 0.16 * k; push = Math.max(push, 6); } // 내려찍기: 눌렸다 펴짐
  const bop = Object.assign({}, op, { rot: lean, sx: ssx, sy: ssy }), bx = dx + push * F;
  // 팔 · 손: 평소엔 가슴 옆에 주먹, 공격 중엔 왕홀 방향으로 뻗음
  const rest = (st === 'chase' || st === 'idle') && !e.sw, aT = rest ? Math.PI / 2 : e.bladeAng;
  if (e._armA == null) e._armA = aT; { let d = aT - e._armA; d = Math.atan2(Math.sin(d), Math.cos(d)); e._armA += d * 0.35; }
  const sx = X + 16 * F + push * F + Math.round(lean * 14 / 2) * 2, sy = by - 14 + bob, AL = rest ? 7 : 11, hx = sx + Math.cos(e._armA) * AL, hy = sy + Math.sin(e._armA) * AL;
  const bl = BLADES.akScepter, back = !e.sw && Math.cos(e.bladeAng) * F < -0.3;
  if (back && !e._noBlade) drawBlade(bl, hx, hy, e.bladeAng, al, white);
  for (let up = 0; up >= Math.min(0, bob); up -= 2) { drawSprite('akBL', 'akL', 2, dx, by + lL + up, flip, op); drawSprite('akBR', 'akL', 2, dx, by + lR + up, flip, op); }
  drawSprite('akB' + fr, 'akL', 2, bx, by + bob, flip, bop);
  if (e.roarUntil && time < e.roarUntil) drawSprite('akRoar', 'akL', 2, bx, by + bob, flip, bop);
  if (GG && GG.hold > 0.5 && !e._noBlade) drawSprite('akDaze', 'akL', 2, bx, by + bob, flip, bop); // v4.18 그로기: 얼굴이 무너짐 (눈이 감기고 눈썹 · 입이 처짐) — 모션은 기존 그대로
  akArm2(sx, sy, hx, hy, al, white);
  enemyTrail(e, e.trail, hx, hy, 18, bl.reach, '255,70,50', true);
  // 휘두름 잔상: 왕홀이 지나간 자리에 옅은 그림자 둘 + 왕홀 머리에서 불씨와 재가 흩날림
  e._angH = e._angH || []; e._angH.unshift(e.bladeAng); if (e._angH.length > 5) e._angH.length = 5;
  if (e.sw && al > 0.5 && !e._noBlade) { for (const j of [4, 2]) if (e._angH[j] != null) drawBlade(bl, hx, hy, e._angH[j], al * (j === 4 ? 0.22 : 0.4), false);
    const hx2 = hx + Math.cos(e.bladeAng) * 46, hy2 = hy + Math.sin(e.bladeAng) * 46;
    for (let i = 0; i < 3; i++) G.parts.push({ x: hx2 + rand(-8, 8), y: hy2 + rand(-8, 8), vx: rand(-30, 30), vy: rand(-40, 10), t: rand(0.25, 0.5), c: pick(['#e8281c', '#ff8a70', '#b8b0a4', '#6a655d']), g: 60, glow: Math.random() < 0.5 }); }
  if (!back && !e._noBlade) drawBlade(bl, hx, hy, e.bladeAng, al, white);
  drawSprite('akFist', 'akL', 2, hx, hy + 4, flip, op);
  if (al > 0.5) {
    // 갈기 끝에서 재가 날림
    ctx.save(); for (let i = 0; i < AK2_TIPS.length; i++) { const t = (time * 0.55 + i * 0.37) % 1, [cx, cy] = AK2_TIPS[i];
      const wx = X + (cx - 15.5) * 2 * F - t * 14 * F + Math.sin(t * 9 + i) * 3, wy = by + bob - (24 - cy) * 2 - t * 22;
      ctx.globalAlpha = (1 - t) * 0.9 * al; ctx.fillStyle = (i % 3 === 1 && t < 0.5) ? '#ff4a32' : '#cfc5ae'; ctx.fillRect(snap2(wx), snap2(wy), 2, 2); } ctx.restore();
    if (GG) { const PP = G.parts;
      if (GG.hold > 0.6 && Math.random() < 0.9) PP.push({ x: snap2(e.x + F * rand(-14, 16)), y: by - rand(8, 40) + bob, vx: rand(-4, 4), vy: rand(4, 16), t: rand(0.5, 0.9), c: pick(['#86807a', '#5e5a54', '#3e3834']), g: 120, floor: e.y + 3 }); // 몸에서 재가 흘러내림
      if (GG.rec > 0 && GG.rec < 0.85) for (let i = 0; i < 2; i++) { const a = rand(0, TAU), r = rand(34, 56), tx = e.x + F * 2, ty = by - 22, sx0 = tx + Math.cos(a) * r, sy0 = ty + Math.sin(a) * r * 0.6, T = 0.3; PP.push({ x: sx0, y: sy0, vx: (tx - sx0) / T, vy: (ty - sy0) / T, t: T, c: pick(['#86807a', '#e8281c', '#5e5a54']), g: 0 }); } } // 회복: 흩어진 재가 몸으로 빨려 듦
    if (Math.random() < (e.stage === 3 ? 0.7 : 0.15)) G.parts.push({ x: e.x + F * rand(-12, 12), y: by - rand(8, 40), vx: rand(-6, 6), vy: -rand(20, 50), t: rand(0.4, 0.8), c: pick(['#e8281c', '#ff8a70', '#6a1410']), g: 0, glow: true }); // 잉걸 심장 · 3단계 불길
    if (e.shardGlow != null && st !== 'chase') { // 파편의 빛: 왕홀 보석이 앞선 보스의 빛으로 물듦
      const c = ['#7ad84a', '#4a8cff', '#e04030'][e.shardGlow], gx = hx + Math.cos(e.bladeAng) * 44, gy = hy + Math.sin(e.bladeAng) * 44;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c; for (let i = 0; i < 4; i++) ctx.fillRect(snap2(gx + rand(-8, 8)), snap2(gy + rand(-8, 8)), 2, 2); ctx.restore(); }
  }
};


// ==== v4.16b 탄막을 크고 잘 보이게 (잿빛 왕 전용 · 다른 보스의 같은 탄은 그대로)
//  · 불길 고리(대관식 · 몰락): 굵은 불꽃 띠로 그림, 판정 두께 ×1.4 · 틈 ×1.2 (그려진 만큼 맞고, 틈도 그만큼 넓힘)
//  · 왕비의 눈물: 큰 불씨 눈물(akTear, 반지름 5 → 8)
//  · 점액왕의 파편: 큰 점액 덩어리 · 떨어진 자리 점액 튐
//  · 재 비: 경고 원 24 → 30, 떨어질 때 불씨 기둥
{ const o = akRingsTick; akRingsTick = function (dt, b) { if (G.akRings) for (const R of G.akRings) if (!R._v2) { R._v2 = true; R.w *= 1.4; R.gw *= 1.2; } return o.apply(this, arguments); }; }

{ const o = updateAshKing; updateAshKing = function (b, dt) { o.apply(this, arguments);
  for (const pr of G.eproj) if (pr.kind === 'tear' && !pr._ak) { pr._ak = true; pr.kind = 'akTear'; pr.r = 8; }
  for (const f of G.fx) if (f.kind === 'lob' && f.owner === b && !f.rock && !f.meat && !f.akBig) { f.akBig = true; const T = G.tele.find(t => t.owner === b && t.shape === 'circle' && Math.abs(t.x - f.x1) < 1 && Math.abs(t.y - f.y1) < 1); if (T && !T._akb) { T._akb = true; const of = T.onFire; T.onFire = tt => { const n0 = G.parts.length; of && of(tt); for (let i = n0; i < G.parts.length; i++) if (G.parts[i].c === '#7ad84a') G.parts[i].c = pick(['#e8281c', '#ff8a70', '#6a1410']); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.parts.push({ x: tt.x, y: tt.y - 6, vx: Math.cos(a) * 90, vy: Math.sin(a) * 60 - 30, t: 0.4, c: pick(['#e8281c', '#ff8a70', '#b8b0a4']), g: 160, glow: true, floor: tt.y + 2 }); } G.fx.push({ kind: 'akPillar', x: tt.x, y: tt.y, t: 0.5, max: 0.5 }); }; } }
  for (const t of G.tele) if (t.owner === b && t.shape === 'circle' && t.r === 24 && !t._ak) { t._ak = true; t.r = 30; const of = t.onFire; t.onFire = tt => { of && of(tt); G.fx.push({ kind: 'akPillar', x: tt.x, y: tt.y, t: 0.6, max: 0.6 }); G.fx.push({ kind: 'ring', x: tt.x, y: tt.y, r: 8, t: 0.35, max: 0.35, c: '#ff4a32', grow: 160 }); }; } }; }

function akGapFlame(x, y, sgn) { // 위로 가늘어지며 바깥쪽으로 살짝 휘는 불꽃 혀 (네모 기둥 대신)
  const X = snap2(x), Y = snap2(y), fl = Math.floor(time * 14) % 3, H = 26 + fl * 2, rows = [];
  for (let yy = 0; yy < H; yy += 2) { const t = yy / H, w = Math.max(1, Math.round((1 - t) * 4.5 + (t < 0.2 ? 1 : 0))) * 2, ox = Math.round(t * t * 4 * sgn / 2) * 2 + (fl === 1 && t > 0.6 ? 2 * sgn : 0); rows.push([yy, w, ox]); }
  for (const [yy, w, ox] of rows) { ctx.fillStyle = '#0b0a0e'; ctx.fillRect(X + ox - w / 2 - 2, Y - yy - 4, w + 4, 4); }
  for (const [yy, w, ox] of rows) { const t = yy / H; ctx.fillStyle = t < 0.15 ? '#7a0e0a' : '#d81e14'; ctx.fillRect(X + ox - w / 2, Y - yy - 2, w, 2); if (w >= 6) { ctx.fillStyle = t < 0.55 ? '#ff8a70' : '#ffe6de'; ctx.fillRect(X + ox - 2, Y - yy - 2, w >= 8 ? 4 : 2, 2); } }
}

function drawAkRings2() { // 불길 고리 (바닥 층 · 캐릭터와 보스 아래): 이어진 불씨 바닥 + 위로 넘실대는 굵은 불꽃 혀, 틈 양 끝은 밝은 불씨 기둥
  if (!G.akRings) return;
  for (const R of G.akRings) { if (R.r < 4) continue; const n = Math.max(30, Math.round(R.r * TAU / 6)), segs = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(angDiff(a, R.gap)) < R.gw / 2) continue;
      const x = snap2(R.x + Math.cos(a) * R.r), y = snap2(R.y + Math.sin(a) * R.r * 0.75), ph = (i * 5 + Math.floor(time * 14)) % 4; segs.push([x, y, 14 + [8, 2, 5, 0][ph], ph]); }
    for (const [x, y] of segs) { ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 6, y - 4, 12, 8); }           // 바닥 외곽선
    // 혀: 아래가 넓고 위로 뾰족해지며 끝이 흔들림 (네모 막대 대신)
    const tg = segs.map(([x, y, h, ph], j) => { const rows = [], sw = (j % 2 ? 1 : -1); for (let yy = 0; yy < h; yy += 2) { const t = yy / h, w = t < 0.35 ? 6 : t < 0.7 ? 4 : 2, ox = Math.round(Math.sin(time * 9 + j * 1.7 + t * 3) * t * 1.5) * 2 * sw; rows.push([yy, w, ox, t]); } return [x, y, rows, ph]; });
    for (const [x, y, rows] of tg) for (const [yy, w, ox] of rows) { ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x + ox - w / 2 - 2, y - yy - 4, w + 4, 4); } // 혀 외곽선
    for (const [x, y] of segs) { ctx.fillStyle = '#7a0e0a'; ctx.fillRect(x - 4, y - 2, 8, 4); }             // 불씨 바닥
    for (const [x, y, rows] of tg) for (const [yy, w, ox, t] of rows) { ctx.fillStyle = t < 0.12 ? '#a8140c' : '#d81e14'; ctx.fillRect(x + ox - w / 2, y - yy - 2, w, 2); }
    for (const [x, y, rows, ph] of tg) for (const [yy, w, ox, t] of rows) { if (w >= 4 && t > 0.1) { ctx.fillStyle = t < 0.5 ? '#ff8a70' : '#ffc8b8'; ctx.fillRect(x + ox - 1 - (w >= 6 ? 1 : 0) + (w >= 6 ? 0 : 0), y - yy - 2, 2, 2); } if (w === 2 && ph === 0 && t > 0.85) { ctx.fillStyle = '#ffe6de'; ctx.fillRect(x + ox - 1, y - yy - 2, 2, 2); } }
    for (const sgn of [-1, 1]) akGapFlame(R.x + Math.cos(R.gap + sgn * R.gw / 2) * R.r, R.y + Math.sin(R.gap + sgn * R.gw / 2) * R.r * 0.75, sgn); // 틈 양 끝: 한층 높이 솟는 불꽃 혀
  }
}

{ const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); if (G && G.akRings && G.akRings.length) list.push({ y: -1e9, d: drawAkRings2 }); }; }

// 잿빛 왕 고유 탄: 「잿불 구슬」 — 검은 외곽선 · 불씨 몸통 · 하얗게 달아오른 심 · 둘레를 도는 재 두 점 · 어둠 위 빛무리
function akDisc(cx, cy, r, col) { ctx.fillStyle = col; for (let dy = -r; dy < r; dy += 2) { const yy = dy + 1, h = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy)) / 2) * 2; if (h > 0) ctx.fillRect(cx - h, cy + dy, h * 2, 2); } }
 // 2px 계단 원
function akOrb(x, y, r, wh, sd) {
  const X = snap2(x), Y = snap2(y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,50,36,.32)'; ctx.beginPath(); ctx.arc(X, Y, r + 7, 0, TAU); ctx.fill(); ctx.restore();
  akDisc(X, Y, r + 2, '#0b0a09'); akDisc(X, Y, r, wh ? '#ffffff' : '#b8160e'); akDisc(X, Y, r - 2, wh ? '#ffffff' : '#f03a26'); akDisc(X - 1, Y - 1, Math.max(2, r - 4), wh ? '#ffffff' : '#ffc8b8');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 2, Y - 2, 2, 2);
  const a = time * 6 + sd; for (const k of [0, Math.PI]) { ctx.fillStyle = '#0b0a09'; ctx.fillRect(snap2(X + Math.cos(a + k) * (r + 4)) - 2, snap2(Y + Math.sin(a + k) * (r + 4) * 0.8) - 2, 4, 4); ctx.fillStyle = '#b8b0a4'; ctx.fillRect(snap2(X + Math.cos(a + k) * (r + 4)) - 1, snap2(Y + Math.sin(a + k) * (r + 4) * 0.8) - 1, 2, 2); }
}

{ const o = drawEProjs; drawEProjs = function () {
  const mine = G.eproj.filter(pr => pr.kind === 'akTear'); if (!mine.length) return o.apply(this, arguments);
  G.eproj = G.eproj.filter(pr => pr.kind !== 'akTear'); try { o.apply(this, arguments); } finally { G.eproj = G.eproj.concat(mine); }
  const blink = Math.floor(time * 14) % 2;
  for (const pr of mine) { ctx.save(); if (pr.dodged) ctx.globalAlpha = 0.4;
    const hy = pr.y - 12; dshEll(ctx, snap2(pr.x), snap2(pr.y), 6, 2, 0.5);
    pr.hist.forEach((q, i) => { const k = (i + 1) / pr.hist.length; ctx.fillStyle = `rgba(255,60,44,${0.55 * k})`; const w = 2 + Math.round(k * 2) * 2; ctx.fillRect(snap2(q.x) - w / 2, snap2(q.y - 12) - w / 2, w, w); if (i % 2) { ctx.fillStyle = `rgba(184,176,164,${0.7 * k})`; ctx.fillRect(snap2(q.x) + 4, snap2(q.y - 12) - 4, 2, 2); } });
    akOrb(pr.x, hy, 7, pr.warn && blink, pr.ang * 3);
    ctx.restore(); }
}; }

{ const o = drawLob; drawLob = function (f, p) { if (!f.akBig) return o.apply(this, arguments); // 파편의 빛(점액왕): 「잿불 폭탄」 — 재 껍질에 불씨 금이 돌며 날아감
  const k = (p - (f.d0 || 0)) / (1 - (f.d0 || 0)); if (k < 0) return;
  const x = f.x0 + (f.x1 - f.x0) * k, gy = f.gy0 + (f.y1 - f.gy0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * f.h, X = snap2(x), Y = snap2(y), fr = Math.floor(time * 10) % 4;
  dshEll(ctx, x, gy, 10, 4, 0.5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,50,36,.30)'; ctx.beginPath(); ctx.arc(X, Y, 18, 0, TAU); ctx.fill(); ctx.restore();
  akDisc(X, Y, 12, '#0b0a09'); akDisc(X, Y, 10, '#4a4540'); akDisc(X - 2, Y - 2, 6, '#6a645c'); ctx.fillStyle = '#8a837a'; ctx.fillRect(X - 6, Y - 6, 4, 2);
  const C = [[[-6, 0], [-4, 2], [-2, 2], [0, 4], [2, 4]], [[2, -6], [2, -4], [4, -2], [6, -2]], [[-2, -8], [0, -6], [0, -4]], [[4, 4], [6, 4], [6, 6]]];
  for (let i = 0; i < C.length; i++) { const on = (i + fr) % 4 !== 0; for (const [cx, cy] of C[i]) { const rx = (fr % 2 ? -cx : cx); ctx.fillStyle = on ? '#e8281c' : '#6a1410'; ctx.fillRect(X + rx, Y + cy, 2, 2); } }
  ctx.fillStyle = '#ffc8b8'; ctx.fillRect(X + (fr % 2 ? 2 : -4), Y, 2, 2);
  if (Math.random() < 0.5) G.parts.push({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-10, 10), vy: rand(-20, 0), t: rand(0.2, 0.4), c: pick(['#e8281c', '#b8b0a4', '#5e5a54']), g: 0, glow: true });
}; }

{ const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); if (G && G.fx) for (const f of G.fx) if (f.kind === 'akPillar') list.push({ y: f.y - 0.5, d: () => { f._z = true; drawFx(f); f._z = false; } }); }; }
 // 불길 기둥은 깊이 정렬 (앞에 선 캐릭터를 가리지 않음)
{ const o = drawFx; drawFx = function (f) { if (f.kind !== 'akPillar') return o.apply(this, arguments); if (!f._z) return; // 재 비 · 잿불 폭탄: 떨어진 자리에 솟는 불길 — 그을린 자리 · 넓은 밑동 · 세 갈래 혀 · 흰 심
  const p = 1 - f.t / f.max, X = snap2(f.x), Y = snap2(f.y), k = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8, H = Math.round(k * 26) * 2, fl = Math.floor(time * 16) % 2;
  ctx.fillStyle = 'rgba(11,10,9,.6)'; ctx.beginPath(); ctx.ellipse(X, Y, 16, 6, 0, 0, TAU); ctx.fill(); // 그을린 자리
  if (H < 4) return;
  const rows = []; for (let y = 0; y < H; y += 2) { const t = y / H, w = Math.max(1, Math.round((1 - t * 0.85) * 9 + Math.sin(t * 10 + fl * 3) * 1.5)) * 2, ox = Math.round(Math.sin(t * 5 + time * 10) * t * 2) * 2; rows.push([y, w, ox]); }
  const tongues = [[-8, 0.55], [0, 1], [8, 0.65]].map(([dx, hh]) => [dx + (fl ? 2 : 0) * Math.sign(dx), Math.round(H * hh * (0.9 + 0.1 * fl) / 2) * 2]);
  for (const [y, w, ox] of rows) { ctx.fillStyle = '#0b0a09'; ctx.fillRect(X + ox - w / 2 - 2, Y - y - 2, w + 4, 4); }
  for (const [dx, h] of tongues) { ctx.fillStyle = '#0b0a09'; ctx.fillRect(X + dx - 4, Y - h - 6, 8, 10); }
  for (const [y, w, ox] of rows) { const t = y / H; ctx.fillStyle = t < 0.12 ? '#7a0e0a' : '#d81e14'; ctx.fillRect(X + ox - w / 2, Y - y - 2, w, 2); }
  for (const [dx, h] of tongues) { ctx.fillStyle = '#d81e14'; ctx.fillRect(X + dx - 2, Y - h - 4, 4, 6); ctx.fillStyle = '#ff8a70'; ctx.fillRect(X + dx - 2, Y - h - 2, 2, 2); }
  for (const [y, w, ox] of rows) { const t = y / H; if (w >= 8) { const cw = Math.max(2, Math.floor(w / 3 / 2) * 2); ctx.fillStyle = t < 0.5 ? '#ff8a70' : '#ffc8b8'; ctx.fillRect(X + ox - cw / 2, Y - y - 2, cw, 2); } }
  ctx.fillStyle = '#ffe6de'; ctx.fillRect(X - 2, Y - Math.round(H * 0.5 / 2) * 2, 2, Math.round(H * 0.3 / 2) * 2);
  if (p < 0.6 && Math.random() < 0.6) G.parts.push({ x: f.x + rand(-8, 8), y: f.y - rand(4, H), vx: rand(-20, 20), vy: -rand(30, 70), t: rand(0.3, 0.5), c: pick(['#e8281c', '#ff8a70', '#b8b0a4']), g: 0, glow: true });
}; }


// 불길 고리 · 불길 기둥은 방 조명의 광원 — 빛무리를 덧그리지 않고 주변 어둠을 걷어 냄 (옆에 선 캐릭터는 가려지지 않고 불빛을 받음)
{ const o = renderLighting; renderLighting = function () {
  const add = [];
  if (G && G.akRings) for (const R of G.akRings) { if (R.r < 8) continue; const n = Math.max(6, Math.min(36, Math.round(R.r * TAU / 38)));
    for (let i = 0; i < n; i++) { const a = i / n * TAU + time * 0.3; if (Math.abs(angDiff(a, R.gap)) < R.gw / 2) continue;
      add.push({ kind: 'muzzle', x: R.x + Math.cos(a) * R.r, y: R.y + Math.sin(a) * R.r * 0.75 - 8, s: 1.3, t: 0.85 + 0.1 * Math.sin(time * 9 + i), max: 1, _ak: true }); } }
  if (G && G.fx) for (const f of G.fx) if (f.kind === 'akPillar') { const p = 1 - f.t / f.max, k = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8; if (k > 0.05) add.push({ kind: 'muzzle', x: f.x, y: f.y - 24, s: 1.6, t: k, max: 1, _ak: true }); }
  if (!add.length) return o.apply(this, arguments);
  const n0 = G.fx.length; G.fx.push(...add);
  try { return o.apply(this, arguments); } finally { G.fx.splice(n0, add.length); }
}; }


// ==== v4.18 근위대, 왕비여: 모르드레드 · 왕비 환영을 잘 보이게
//  · 재빛 몸 + 주황 불씨 외곽선 · 나타날 때 천천히 짙어지고 사라질 때만 옅어짐 · 주변 어둠을 걷어 냄(방 조명 광원)
//  · 모르드레드는 예고선이 터질 때 선을 따라 돌진하며 잔상을 남김 · 깊이 정렬(앞에 선 캐릭터는 가리지 않음)
(() => {
  const ashify = pal => { const o = {}; for (const k in pal) { const h = pal[k], c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], v = Math.min(255, 40 + L * 1.05); // 원래 명암은 살리고 색만 재빛으로
      o[k] = '#' + [v * 1.02, v * 0.97, v * 0.9].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''); } if (o.e) o.e = '#ff7a5e'; return o; };
  PAL.akShadeBody = ashify(PAL.nMordred); PAL.akShadeBodyQ = ashify(PAL.nQueen);
  PAL.akShadeEdge = rampOf(PAL.nMordred, ['#e8281c', '#e8281c', '#e8281c', '#e8281c', '#e8281c'], []);
  PAL.akShadeEdgeQ = rampOf(PAL.nQueen, ['#e8281c', '#e8281c', '#e8281c', '#e8281c', '#e8281c'], []);
  const env = f => { const p = 1 - f.t / f.max; return f.dash ? 1 - p : Math.min(1, p / 0.22) * Math.min(1, (1 - p) / 0.25); };
  const pos = f => { if (!f.dash) return [f.x, f.y]; const p = Math.min(1, (1 - f.t / f.max) / 0.55), e = 1 - (1 - p) * (1 - p); return [f.x + (f.x1 - f.x) * e, f.y + (f.y1 - f.y) * e]; };
  function drawShade(f, x, y, k) { const q = f.map === 'nQueen', fl = f.face < 0, fx = snap2(x), fy = snap2(y) + 2;
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) drawSprite(f.map, q ? 'akShadeEdgeQ' : 'akShadeEdge', 2, fx + ox, fy + oy, fl, { alpha: 0.9 * k });
    drawSprite(f.map, q ? 'akShadeBodyQ' : 'akShadeBody', 2, fx, fy, fl, { alpha: k }); }
  { const o = drawFx; drawFx = function (f) { if (f.kind !== 'akShade') return o.apply(this, arguments); if (!f._z) return; const k = env(f); if (k <= 0.02) return;
      const [x, y] = pos(f);
      if (f.dash) { const p = Math.min(1, (1 - f.t / f.max) / 0.55); for (let i = 3; i >= 1; i--) { const q = Math.max(0, p - i * 0.12), e = 1 - (1 - q) * (1 - q); drawShade(f, f.x + (f.x1 - f.x) * e, f.y + (f.y1 - f.y) * e, k * (0.5 - i * 0.12)); } }
      drawShade(f, x, y, k);
      if (Math.random() < 0.5 * k) G.parts.push({ x: x + rand(-10, 10), y: y - rand(4, 36), vx: rand(-8, 8), vy: -rand(20, 45), t: rand(0.4, 0.7), c: pick(['#e8281c', '#ff8a70', '#cfc5b4']), g: 0, glow: true }); }; }
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); if (G && G.fx) for (const f of G.fx) if (f.kind === 'akShade') { const [, y] = pos(f); list.push({ y: y - 0.5, d: () => { f._z = true; drawFx(f); f._z = false; } }); } }; }
  { const o = renderLighting; renderLighting = function () { const add = [];
      if (G && G.fx) for (const f of G.fx) if (f.kind === 'akShade') { const k = env(f), [x, y] = pos(f); if (k > 0.05) add.push({ kind: 'muzzle', x, y: y - 20, s: 1.1, t: k * 0.8, max: 1, _ak: true }); }
      if (!add.length) return o.apply(this, arguments); const n0 = G.fx.length; G.fx.push(...add);
      try { return o.apply(this, arguments); } finally { G.fx.splice(n0, add.length); } }; }
})();

