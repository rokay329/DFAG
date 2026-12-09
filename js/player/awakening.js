'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/awakening.js — v4.26 코드 재분류 (옛 stage_props.js, class_skills.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 25_habi_ult.js : 그레이브 각성 「등 맡기기」 (v3.15) — 하비가 내려와 6초 동안 그레이브 등 뒤를 맡는다
// 각성을 쓰면 하비가 왼쪽 위에서 비스듬히 내리꽂혀 그레이브 등 뒤에 착지 → 등을 맞댄 채 따라다니며 뒤쪽 적을 쌍열 샷건으로 쏨(2발 · 재장전). 뒤쪽에 적이 없으면 그레이브 옆으로 나와 앞쪽 적을 쏨 → 한마디 → 왼쪽 위로 튀어 오름
// 그레이브는 그동안 평소처럼 움직이고 쏜다 (조준하며 멈춰 서는 시간 없음) · v3.20 그레이브가 구르면 하비도 같이 구름 (꾹 눌림 → 다이브 → 말림 → 착지) · 난입자는 하비 산탄도 읽고 피함 · 장의사의 머스킷: 하비 산탄 150%
const HABIULT = (() => {
  const HD = {"f":{"base":["..........k...k..........",".........kak.kak...k.....","........kpak.kapk.kHk....",".......kaaaaaaaaak.kHk...","......kaaaaawaaaaakkHk...","......kaaanwwwnwwAkkHk...","......kaaauwwwuwAAkkHk...",".......kaawwNwwAAk.kHk...","........kk11SSSkkk.kHk...",".......k23CCBCCCck.kHk...",".......kAk23xCckakkWWk...","........kCCCkCCCkkWWk....",".........kFFk.kFFkkk.....",".........kkkk.kkkk......."],"baseB":["..........k...k..........",".........kak.kak...k.....","........kpak.kapk.kHk....",".......kaaaaaaaaak.kHk...","......kaaaaawaaaaakkHk...","......kaaaawwwawwAkkHk...","......kaaanwwwnwAAkkHk...",".......kaawwNwwAAk.kHk...","........kk11SSSkkk.kHk...",".......k23CCBCCCck.kHk...",".......kAk23xCckakkWWk...","........kCCCkCCCkkWWk....",".........kFFk.kFFkkk.....",".........kkkk.kkkk......."],"idle":[".........................","..........k...k..........",".........kak.kak...k.....","........kpak.kapk.kHk....",".......kaaaaaaaaak.kHk...","......kaaaaawaaaaakkHk...","......kaaanwwwnwwAkkHk...","......kaaauwwwuwAAkkHk...",".......kaawwNwwAAk.kHk...","........kk11SSSkkk.kHk...",".......k23CCBCCCck.kHk...",".......kAk23xCckakkWWk...",".........kFFk.kFFkkk.....",".........kkkk.kkkk......."],"idleB":[".........................","..........k...k..........",".........kak.kak...k.....","........kpak.kapk.kHk....",".......kaaaaaaaaak.kHk...","......kaaaaawaaaaakkHk...","......kaaaawwwawwAkkHk...","......kaaanwwwnwAAkkHk...",".......kaawwNwwAAk.kHk...","........kk11SSSkkk.kHk...",".......k23CCBCCCck.kHk...",".......kAk23xCckakkWWk...",".........kFFk.kFFkkk.....",".........kkkk.kkkk......."]},"p":{"1":"#b9b9c3","2":"#a9a9b4","3":"#8f8f9b","A":"#d8d4cc","B":"#5a5a62","C":"#c9c9d1","F":"#8a8a96","H":"#fbf9f5","K":"#0b0a0e","N":"#e8909a","S":"#4a3020","W":"#dcd8d0","a":"#fbf9f5","b":"#8d9097","c":"#dcdce2","k":"#0b0a0e","n":"#16120e","p":"#eaa4a8","s":"#6b4a2a","u":"#cfa628","w":"#fbf9f5","x":"#5e5e6a"}};
  const HR = {"pre": [".........................", ".........................", "..........k...k..........", ".........kak.kak...k.....", "........kpak.kapk.kHk....", ".......kaaaaaaaaak.kHk...", "......kaaaaawaaaaakkHk...", "......kaaanwwwnwwAkkHk...", "......kaaauwwwuwAAkkHk...", ".......kaawwNwwAAk.kHk...", "........kk11SSSkkk.kHk...", ".......kAk23xCckakkWWk...", ".........kFFk.kFFkkk.....", ".........kkkk.kkkk......."], "dive": [".........................", ".........................", ".........................", "..............k...k......", ".............kak.kak.....", "............kpak.kapk.k..", ".kkkkkkk...kaaaaaaaaak...", "kWWHHkk11Skaaaaawaaaaak..", ".kkkk23CCBkaaanwwwnwwAk..", "....kAk23xkaaauwwwuwAAk..", ".....kCCCkCkaawwNwwAAk...", "......kFFk.kFF...........", "......kkkk.kkkk..........", "........................."], "curl": ["........kakkkkkkak.......", "........kapaaaapak.......", ".......kaaaaaaaaak.......", ".......kaaaaaaaaaak......", "......kWkaaaaaaaaak......", ".....kHHaannaannaaak.....", ".....kHHaaaaaaaaaaAk.....", ".....kHkaaaaNNaaaAAk.....", ".....kHHaaaaaaaaAAAk.....", ".....kHHSSSSSSSSS33k.....", "......kHkCCCCCC333k......", "......kHkCCCCCC333k......", ".......kCCCCCCC33k.......", "........kk33333kk........", "..........kkkkk..........", "........................."], "land": [".........................", ".........................", "..........k...k..........", ".........kak.kak...k.....", "........kpak.kapk.kHk....", ".......kaaaaaaaaak.kHk...", "......kaaaaawaaaaakkHk...", "......kaaanwwwnwwAkkHk...", "......kaaauwwwuwAAkkHk...", ".......kaawwNwwAAk.kHk...", "........kk11SSSkkk.kHk...", ".......kAk23xCckakkWWk...", ".........kFFk.kFFkkk.....", ".........kkkk.kkkk......."], "up": ["..........k...k..........", ".........kak.kak...k.....", "........kpak.kapk.kHk....", ".......kaaaaaaaaak.kHk...", "......kaaaaawaaaaakkHk...", "......kaaanwwwnwwAkkHk...", "......kaaauwwwuwAAkkHk...", ".......kaawwNwwAAk.kHk...", "........kk11SSSkkk.kHk...", ".......k23CCBCCCck.kHk...", ".......kAk23xCckakkWWk...", "........kCCCkCCCkkWWk....", ".........kFFk.kFFkkk.....", ".........kkkk.kkkk......."], "settle": [".........................", "..........k...k..........", ".........kak.kak...k.....", "........kpak.kapk.kHk....", ".......kaaaaaaaaak.kHk...", "......kaaaaawaaaaakkHk...", "......kaaanwwwnwwAkkHk...", "......kaaauwwwuwAAkkHk...", ".......kaawwNwwAAk.kHk...", "........kk11SSSkkk.kHk...", ".......k23CCBCCCck.kHk...", ".......kAk23xCckakkWWk...", ".........kFFk.kFFkkk.....", ".........kkkk.kkkk......."]}; // v3.20 하비 구르기 도트: pre 꾹 눌림 · dive 다이브 · curl 말림(90°씩 돎) · land 착지 · up 튕김 · settle 살짝 눌림
  const SR = ["......ymmmmmmmmmmh", "tt...ndddddddddddd", "tsssssyMMMMMMMMMMh", "tSSSs.n.ssssssss..", "SS....g..........."]; // 외곽선은 rotW가 바깥에 1칸 붙임 (칸 안에는 넣지 않음)
  const SG = { cells: SR.map(r => [...r]), w: SR[0].length, h: SR.length, px: 5, py: 3, pal: {'k': '#0b0a0e', 's': '#8a5a32', 'S': '#5a3820', 't': '#b07848', 'm': '#d8dce4', 'M': '#9da2ac', 'd': '#3e3e48', 'n': '#6a6a74', 'g': '#2a2a32', 'y': '#c9a24a', 'h': '#1a1a20'}, reach: 0, rot: {} };
  { let m = 0; SR.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') m = Math.max(m, Math.hypot(x - SG.px, y - SG.py)); })); SG.reach = Math.round(m * 2); }
  const DUR = 6, IN = [STR('player.awakening.IN.0'), STR('player.awakening.IN.1'), STR('player.awakening.IN.2')], OUT = [STR('player.awakening.OUT.0')]; // 등장 · 퇴장 대사 확정
  const REACH = 190; // 하비 산탄이 닿는 거리 (이보다 멀면 겨누기만 하고 쏘지 않음)
  let H = null;
  const CV = {};
  // 플레이어블 캐릭터와 같은 움직임: 숨 고르기(0.6초 · 1칸) · 걷기 4프레임(80ms · 2·4프레임은 1칸 내려가고 한 발 듦) · 눈 깜빡임 · 시선(겨누는 쪽으로 눈 1칸)
  const EYE_ROW = 5, EYE_COLS = [10, 14];
  function rowsFor(walk, idle, blink, gaze) {
    let R = (blink ? (idle ? HD.f.idleB : HD.f.baseB) : (idle ? HD.f.idle : HD.f.base)).map(r => [...r]);
    if (walk === 1 || walk === 3) { const B = (blink ? HD.f.baseB : HD.f.base).map(r => [...r]); R = [Array(B[0].length).fill('.')].concat(B.slice(0, B.length - 1)); // 몸 1칸 내려감
      const L = R[R.length - 1], feet = []; for (let x = 0; x < L.length; x++) if (L[x] === 'F') feet.push(x); const half = feet.filter(x => walk === 1 ? x > 13 : x < 13); half.forEach(x => { L[x] = 'k'; }); } // 한 발 듦
    if (gaze) { const off = R[0].every(c => c === '.') ? 1 : 0; for (const y of [EYE_ROW + off, EYE_ROW + 1 + off]) { const row = R[y], keep = EYE_COLS.map(c => row[c]); EYE_COLS.forEach(c => { row[c] = 'w'; }); EYE_COLS.forEach((c, i) => { row[c + gaze] = keep[i]; }); } }
    return R;
  }
  function artW(key, rows) { const k = key + 'W'; if (CV[k]) return CV[k]; const c = document.createElement('canvas'); c.width = rows[0].length * 2; c.height = rows.length * 2; const g = c.getContext('2d'); g.fillStyle = '#ffffff';
    rows.forEach((r, y) => r.forEach((ch, x) => { if (ch !== '.') g.fillRect(x * 2, y * 2, 2, 2); })); return (CV[k] = c); }
  function art(key, rows) { if (CV[key]) return CV[key]; const c = document.createElement('canvas'); c.width = rows[0].length * 2; c.height = rows.length * 2; const g = c.getContext('2d');
    rows.forEach((r, y) => r.forEach((ch, x) => { if (ch === '.' || !HD.p[ch]) return; g.fillStyle = HD.p[ch]; g.fillRect(x * 2, y * 2, 2, 2); })); return (CV[key] = c); }
  const blinkAt = () => { const t = (time + 2.7) % 8.6; return t < 0.12 || (t >= 4.3 && t < 4.42) || (t >= 4.6 && t < 4.72); };
  const footX = (() => { const r = HD.f.base[HD.f.base.length - 1]; let a = -1, b = -1; for (let i = 0; i < r.length; i++) if (r[i] !== '.') { if (a < 0) a = i; b = i; } return (a + b + 1); })();
  const backPos = () => { const P = G.player, a = P.ang + Math.PI; return { x: P.x + Math.cos(a) * 24, y: P.y + Math.sin(a) * 10 + 6 }; }; // 등 뒤 · 살짝 아래 (그레이브에 가려지지 않게)
  const sidePos = e => { const P = G.player, a = P.ang, s = Math.sign(Math.cos(a) * (e.y - P.y) - Math.sin(a) * (e.x - P.x)) || 1, pa = a + s * Math.PI / 2; // 앞쪽 적을 쏠 땐 그레이브 옆(적이 있는 쪽 어깨)으로
    return { x: P.x + Math.cos(pa) * 22 - Math.cos(a) * 6, y: P.y + Math.sin(pa) * 12 + 6 }; };
  const slot = () => (H && H.front && H.tgt && !H.tgt.dead) ? sidePos(H.tgt) : backPos();
  function start() {
    const P = G.player; P.gauge = 0; const b = backPos();
    H = { ph: 'in', t: 0, x: b.x, y: b.y, z: 140, ang: P.ang + Math.PI, cd: 0.4, shot: 0, say: pick(IN), sayT: 1.6 };
    sfx('aim');
  }
  // 겨눌 적: ① 그레이브 등 뒤(보는 방향의 반대쪽 반원)의 가장 가까운 적 → ② 없으면 그레이브 사거리 안의 가장 가까운 적
  // 0.4초마다 다시 고르고, 지금 겨누는 적이 살아 있고 여전히 맞는 쪽이면 그대로 (이리저리 휙휙 돌지 않게)
  function pickTarget() {
    const P = G.player, back = P.ang + Math.PI; let bb = null, bd = REACH, fb = null, fd = REACH; // v3.16 산탄이 닿는 적만 고름 (닿지 않는 먼 적을 겨누느라 가까운 적을 놓치지 않게)
    for (const e of G.enemies) { if (e.dead || isDummy(e)) continue; const d = Math.hypot(e.x - P.x, e.y - P.y), isBack = Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), back)) < 1.75;
      if (isBack && d < bd) { bd = d; bb = e; } if (!isBack && d < fd) { fd = d; fb = e; } }
    return bb ? { e: bb, front: false } : fb ? { e: fb, front: true } : null;
  }
  function target(dt) {
    H.pickT = (H.pickT || 0) - dt;
    const keep = H.tgt && !H.tgt.dead && Math.hypot(H.tgt.x - G.player.x, H.tgt.y - G.player.y) < REACH + 20 && (H.front || Math.abs(angDiff(Math.atan2(H.tgt.y - G.player.y, H.tgt.x - G.player.x), G.player.ang + Math.PI)) < 1.9);
    if (!keep || H.pickT <= 0) { const p = pickTarget(); if (!keep || (p && (p.e !== H.tgt) && (!p.front || H.front))) { H.tgt = p ? p.e : null; H.front = p ? p.front : false; } H.pickT = 0.4; }
    return H.tgt;
  }
  function threat(e) { // 난입자가 하비의 산탄을 읽음: 하비가 자기를 겨누고 곧 쏠 때
    if (!H || H.ph !== 'on' || H.hide || H.tgt !== e || H.cd > 0.12) { if (e) e.habiRead = false; return null; }
    if (e.habiRead) return null; e.habiRead = true; return Math.random() < 0.75 ? H.ang + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1) : null;
  }
  function shoot() {
    const h = hand(), m = { x: h.x + Math.cos(H.ang) * 26, y: h.y - 2 + Math.sin(H.ang) * 26 };
    const o = { x: h.x, y: h.y - 2 }; // v3.16 판정은 손(총 뿌리)에서 적의 몸통까지 — 총구 끝에서 재면 바로 앞 적이나 조금 비스듬한 적이 빠짐
    for (const e of G.enemies) { if (e.dead) continue; const ex = e.x, ey = e.y - 8, d = Math.hypot(ex - o.x, ey - o.y); if (d < 196 + e.r && (d < 26 + e.r || Math.abs(angDiff(Math.atan2(ey - o.y, ex - o.x), H.ang)) < 0.36 + Math.atan2(e.r, d))) damageEnemy(e, 1.9 * (G.stats.fx.has('undertaker') ? 1.5 : 1) * (1 - Math.min(Math.max(0, d - 26), 170) / 170 * 0.45), /* 장의사의 머스킷: 하비 산탄 150% */ { ang: H.ang, kb: 240, grogi: 6, stagger: 0.4, heavy: true, gauge: 0 }); }
    for (let i = 0; i < 6; i++) { const a = H.ang + rand(-0.32, 0.32), L = rand(110, 170); G.fx.push({ kind: 'tracer', x0: m.x, y0: m.y, x1: m.x + Math.cos(a) * L, y1: m.y + Math.sin(a) * L, w: 3, t: 0.2, max: 0.2, c: '255,220,150' }); }
    G.fx.push({ kind: 'muzzle', x: m.x, y: m.y, ang: H.ang, s: 2.2, t: 0.14, max: 0.14 }); if (!(H.shot % 2)) sfx('shotgun', 0.85); /* v3.16 두 발에 총성은 한 번 */ if (typeof CASING !== 'undefined') CASING.spawn('red', h.x, h.y, H.y, H.ang); // v3.16 쏠 때마다 빨간 탄피
    H.recoil = 2.5;
  }
  const IN_T = 0.2, OUT_T = 0.22, CROUCH_T = 0.07;
  function landFx(x, y, big) { // 착지 · 도약: 흰 고리 두 겹 + 흙먼지 + 불티
    G.fx.push({ kind: 'ring', x, y, r: 6, grow: big ? 150 : 110, t: 0.24, max: 0.24, c: '#f4f0ff' }); G.fx.push({ kind: 'ring', x, y, r: 3, grow: 70, t: 0.3, max: 0.3, c: '#9fd2ff' });
    for (let i = 0; i < 16; i++) { const a = rand(0, TAU), sp = rand(50, 120); G.parts.push({ x: x + Math.cos(a) * 6, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.4 - 10, t: rand(0.2, 0.4), c: pick(['#8a7a6a', '#a89880', '#6a5a4a']), g: 0 }); }
    for (let i = 0; i < 8; i++) G.parts.push({ x: x + rand(-8, 8), y: y - rand(0, 10), vx: rand(-30, 30), vy: -rand(40, 110), t: rand(0.2, 0.35), c: pick(['#ffffff', '#cfe6ff']), g: 0, glow: true });
  }
  function update(dt) {
    if (!H) return; const P = G.player; H.t += dt; const px0 = H.x, py0 = H.y; H.sayT -= dt; H.recoil = Math.max(0, (H.recoil || 0) - dt * 12); H.flashT = Math.max(0, (H.flashT || 0) - dt);
    if (H.trail) { for (const q of H.trail) q.t -= dt; H.trail = H.trail.filter(q => q.t > 0); }
    if (P.dead && H.ph !== 'out' && H.ph !== 'crouch') { H.ph = 'crouch'; H.t = 0; }
    const b = slot();
    // v3.20 같이 구르기: 그레이브가 구르는 동안 하비도 등에 붙은 자리 그대로 같은 방향 · 같은 박자로 구름 (그동안 쏘지 않음)
    const rolling = P.state === 'dodge' && P.rolling;
    if (rolling && !H.rolling) { H.rollF = (P.dvx || 0) < 0 ? -1 : 1; for (let i = 0; i < 5; i++) G.parts.push({ x: H.x + rand(-4, 4), y: H.y - rand(0, 2), vx: -(P.dvx || 0) * 30 + rand(-10, 10), vy: rand(-16, -4), t: 0.3, c: pick(['#8a8078', '#a89c90']), g: 0 }); }
    H.rolling = rolling;
    if (H.ph === 'in') { const k = Math.min(1, H.t / IN_T); H.z = 240 * (1 - k) ** 2; H.x = b.x; H.y = b.y; (H.trail = H.trail || []).push({ x: H.x, y: H.y, z: H.z, t: 0.12 }); // 하늘에서 내리꽂힘
      if (k >= 1) { H.ph = 'on'; H.t = 0; H.z = 0; H.flashT = 0.08; landFx(H.x, H.y, true); sfx('step'); sfx('dodge'); } }
    if (H.ph === 'on' && !H.hide) {
      { const k = Math.min(1, dt * 10); if (H.ox == null) { H.ox = H.x - P.x; H.oy = H.y - P.y; } const tx = b.x - P.x, ty = b.y - P.y, ox0 = H.ox, oy0 = H.oy; H.ox += (tx - H.ox) * k; H.oy += (ty - H.oy) * k; H.oSpd = Math.hypot(H.ox - ox0, H.oy - oy0) / Math.max(dt, 1e-3); H.x = P.x + H.ox; H.y = P.y + H.oy; } // v3.16 등에 붙어 따라다님: 그레이브와의 간격만 부드럽게 바꾸고 몸은 그레이브와 같이 움직임 (따로 끌려오며 후들거리지 않게)
      const e = target(dt), want = e ? Math.atan2(e.y - 8 - (H.y - 5), e.x - H.x) : P.ang + Math.PI;
      H.ang = lerpAng(H.ang, want, Math.min(1, dt * 12)); H.cd -= dt;
      if (e && H.cd <= 0 && !rolling && Math.abs(angDiff(H.ang, want)) < 0.25 && Math.hypot(e.x - H.x, e.y - H.y) < REACH + e.r) { shoot(); H.shot++; H.cd = H.shot % 2 ? 0.16 : 0.85; } // 두 발 → 재장전
    }
    if (H.ph === 'on' && H.t >= DUR) { H.ph = 'bye'; H.t = 0; H.say = pick(OUT); H.sayT = 1.0; }
    if (H.ph === 'bye' && !H.hide) { { const k = Math.min(1, dt * 10); if (H.ox == null) { H.ox = H.x - P.x; H.oy = H.y - P.y; } const tx = b.x - P.x, ty = b.y - P.y, ox0 = H.ox, oy0 = H.oy; H.ox += (tx - H.ox) * k; H.oy += (ty - H.oy) * k; H.oSpd = Math.hypot(H.ox - ox0, H.oy - oy0) / Math.max(dt, 1e-3); H.x = P.x + H.ox; H.y = P.y + H.oy; } if (H.t > 1.0) { H.ph = 'crouch'; H.t = 0; } }
    if (H.ph === 'crouch' && H.t >= CROUCH_T) { H.ph = 'out'; H.t = 0; H.hide = false; landFx(H.x, H.y, false); sfx('dodge'); } // 움츠렸다가
    if (H.ph === 'out') { const k = Math.min(1, H.t / OUT_T); H.z = 280 * k ** 1.4; (H.trail = H.trail || []).push({ x: H.x, y: H.y, z: H.z, t: 0.12 }); if (k >= 1) H = null; } // 하늘로 튀어 오름
    if (H) H.spd = Math.hypot(H.x - px0, H.y - py0) / Math.max(dt, 1e-3);
    if (H) { if (!H.bub || H.ph === 'in') H.bub = { x: H.x, y: H.y }; else { const k = Math.min(1, dt * 8); H.bub.x += (H.x - H.bub.x) * k; H.bub.y += (H.y - H.bub.y) * k; } } // v3.16 말풍선 자리: 몸을 천천히 따라감
  }
  const hand = () => { const f = Math.cos(H.ang) < 0 ? -1 : 1; return { x: H.x + f * 11 - Math.cos(H.ang) * (H.recoil || 0) * 4, y: H.y - 6 - Math.sin(H.ang) * (H.recoil || 0) * 4 }; }; // 그레이브 heroHand와 같음
  function draw() {
    if (!H || H.hide) return;
    const P = G.player, air = H.ph === 'in' || H.ph === 'out', crouch = H.ph === 'crouch', glued = (H.ph === 'on' || H.ph === 'bye') && H.ox != null, moving = !air && !crouch && (glued ? (P.moving && !P.dead) || (H.oSpd || 0) > 30 : (H.spd || 0) > 12); // v3.16 걷기 그림은 그레이브가 걸을 때 (속도가 문턱을 오가며 걷기·서기가 번갈아 깜빡이지 않게)
    { const rp = (H.ph === 'on' || H.ph === 'bye') && P.state === 'dodge' && P.rolling ? rollPose(P) : null, post = !rp && (H.ph === 'on' || H.ph === 'bye') && P.rollEndAt != null && P.state === 'idle' && time - P.rollEndAt < ROLL_POST ? (time - P.rollEndAt < ROLL_POST / 2 ? 'up' : 'settle') : null;
      if (rp || post) { drawRoll(P, rp, post); return; } } // v3.20 같이 구르기
    const walk = moving ? Math.floor(time / 0.08) % 4 : -1, idle = crouch || (!air && !moving && Math.floor(time / 0.6) % 2 === 1), blink = !air && blinkAt();
    const flip = P.x < H.x;                                   // 꼬리는 늘 그레이브 쪽 (원래 도트는 꼬리가 오른쪽)
    const look = Math.abs(Math.cos(H.ang)) > 0.38 ? (Math.cos(H.ang) > 0 ? 1 : -1) : 0, gaze = look * (flip ? -1 : 1); // 겨누는 쪽으로 눈
    const key = [walk, +idle, +blink, gaze].join(','), rows = rowsFor(walk, idle, blink, gaze), c = art(key, rows);
    const SLANT = 0.35, ox = -Math.round(H.z * SLANT) & ~1; // 등장 · 퇴장은 똑바로 위가 아니라 살짝 왼쪽 위에서 비스듬히
    const gx0 = glued ? snap2(P.x) + snap2(H.ox) : Math.round(H.x) & ~1, gx = gx0 + ox, gy = glued ? snap2(P.y) + snap2(H.oy) : Math.round(H.y) & ~1, zy = Math.round(H.z) & ~1, bob = (walk === 1 || walk === 3 || idle) ? 2 : 0;
    const blit = (cv, y, a) => { ctx.save(); ctx.globalAlpha = a; if (flip) { ctx.translate(gx, 0); ctx.scale(-1, 1); ctx.drawImage(cv, -footX, y); } else ctx.drawImage(cv, gx - footX, y); ctx.restore(); };
    if (H.trail) { const w = artW(key, rows); for (const q of H.trail) { const qx = gx0 - (Math.round(q.z * SLANT) & ~1); ctx.save(); ctx.globalAlpha = q.t / 0.12 * 0.45; if (flip) { ctx.translate(qx, 0); ctx.scale(-1, 1); ctx.drawImage(w, -footX, gy - c.height + 2 - (Math.round(q.z) & ~1)); } else ctx.drawImage(w, qx - footX, gy - c.height + 2 - (Math.round(q.z) & ~1)); ctx.restore(); } } // 잔상 (흰 실루엣)
    drawShadow(gx0, gy + 1, H.z > 80 ? 4 : 8);
    const h0 = hand(), h = { x: h0.x - H.x + gx0 + ox, y: h0.y - H.y + gy }, /* v3.16 총도 몸과 같은 칸 기준 */ hy = h.y - zy + bob, behind = Math.sin(H.ang) < 0.55; // 그레이브처럼: 총은 몸 뒤 옆 (아래로 겨눌 때만 앞) · 몸이 내려가면 손도 1칸
    if (behind) drawBlade(SG, h.x, hy, H.ang);
    const top = gy - c.height + 2 - zy;
    blit(H.flashT > 0 ? artW(key, rows) : c, top, 1);
    if (!behind) drawBlade(SG, h.x, hy, H.ang);
    { const px = (Math.round(h.x) & ~1) - 2, py = (Math.round(hy) & ~1) - 2; // 그립을 감싼 앞발 (2×2칸 · 1칸 외곽선) — 방아쇠를 쥔 손
      ctx.fillStyle = '#0b0a0e'; ctx.fillRect(px - 2, py, 8, 4); ctx.fillRect(px, py - 2, 4, 8);
      ctx.fillStyle = '#fbf9f5'; ctx.fillRect(px, py, 4, 4); ctx.fillStyle = '#d8d4cc'; ctx.fillRect(px, py + 2, 4, 2); }
    if (H.sayT > 0 && !air && !crouch && H.bub) drawBubble(H.say, H.bub.x, H.bub.y - 34); // v3.16 말풍선은 칸에 맞춘 몸 위치가 아니라 부드럽게 따라가는 위치에 (2칸씩 툭툭 튀며 떨리지 않게)
  }
  function drawRoll(P, rp, post) { // 하비 구르기: 그레이브와 같은 단계 · 같은 높이 · 말림은 몸 한가운데를 축으로 90°씩
    const key = rp ? rp.key : post, rows = HR[key].map(r => [...r]), c = art('roll_' + key, rows), f = H.rollF || 1;
    const gx = snap2(P.x) + snap2(H.ox || 0), gy = snap2(P.y) + snap2(H.oy || 0), lift = rp ? rp.lift : post === 'up' ? 2 : 0, top = gy - c.height + 2 - lift;
    drawShadow(gx, gy + 1, lift > 6 ? 6 : 8);
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (rp && rp.rot) { const rot = Math.round(Math.abs(rp.rot) / (Math.PI / 2)) * Math.PI / 2 * f, cy = top + c.height / 2; ctx.translate(gx, cy); ctx.rotate(rot); if (f < 0) ctx.scale(-1, 1); ctx.drawImage(c, -footX, -c.height / 2); }
    else { ctx.translate(gx, 0); if (f < 0) ctx.scale(-1, 1); ctx.drawImage(c, -footX, top); }
    ctx.restore();
    if (!rp || !rp.air) { const h0 = hand(), hx = h0.x - H.x + gx, hy = h0.y - H.y + gy - lift; drawBlade(SG, hx, hy, H.ang); } // 공중에선 총을 그리지 않음 (그레이브와 같음)
    if (H.sayT > 0 && H.bub) drawBubble(H.say, H.bub.x, H.bub.y - 34);
  }
  function ents(list) { if (H) list.push({ y: H.y, d: draw }); }
  return { start, update, ents, threat, get on() { return !!H; }, _H: () => H };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 47_awk.js : v3.23 각성기 개편 (그레이브 「등 맡기기」는 그대로)
//  · 기사 「성채의 맹세」: 8초 — 갑옷이 빛나며 넉백·경직 무시, 평타 3타마다 빛의 검 충격파
//  · 어쌔신 「개다래나무 가지」: 7초 — 몸에 붉은 오라, 눈이 붉어짐. 공격 속도 · 이동 속도(대폭) · 치명타 확률 증가
//  · 마법사 「영혼박리」: 10초 — 마나로 된 분신이 따라다니며 평타(마력탄)를 따라 쏨. 우클릭 기술은 따라 하지 않음
//  · 성직자 「기적」: 패시브 — 직접 쓸 수 없음. 한 판에 한 번, 쓰러지면 하트 1.5칸으로 되살아남
// v3.64 궁극기(각성) 사용 중엔 궁극기 게이지가 차지 않음 — 각성 지속 시간 · 하비 「등 맡기기」 동안
function ultBusy(P) { return !!(P && (P.awakenT > 0 || P.state === 'awaken' || (typeof HABIULT !== 'undefined' && HABIULT.on))); }

const AWK = (() => {
  const DUR = { knight: 8, ranger: 7, mage: 10 };
  const S = { g: null, waves: [], clone: null, q: [], bolts: [] };
  const reset = () => { if (S.g !== G) { S.g = G; S.waves = []; S.clone = null; S.q = []; S.bolts = []; } };
  const on = cls => { const P = G && G.player; return !!(P && G.cls === cls && P.awakenT > 0 && P.awkCls === cls && !P.dead); };
  const FXK = KRS.FXK, blast = GRS.blast;
  const live = e => e && !e.dead && e.type !== 'flag', foes = () => G.enemies.filter(live);
  const px2 = (x, y, c, s = 2) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s); };

  function start() {
    reset(); const P = G.player, c = G.cls; let d = DUR[c]; if (!d) return false;
    if (c === 'mage' && wSkill() === 'hourglass') d += 4; // 모래시계 지팡이: 분신이 더 오래 남음
    P.gauge = 0; P.awakenT = d; P.awkMax = d; P.awkCls = c; P.queued = false;
    sfx('awaken'); FXK.punch(8, 0.03, 0.06);
    if (c === 'knight') { FXK.flash('#fff0b0', 0.12); FXK.ring(P.x, P.y, '#ffe08a', 380, 0.4, 10); FXK.rays(P.x, P.y - 14, 16, 90, '#fff0b0', 0.3); for (let i = 0; i < 18; i++) { const a = rand(0, TAU); G.parts.push({ x: P.x + Math.cos(a) * 10, y: P.y - 10 + Math.sin(a) * 8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 60 - 40, t: 0.5, c: pick(['#ffe08a', '#fffbe6', '#d8a038']), g: 0, glow: true }); } sfx('block', 0.6); }
    if (c === 'ranger') { FXK.flash('#ff2030', 0.1); FXK.ring(P.x, P.y, '#ff3040', 340, 0.35, 8); for (let i = 0; i < 20; i++) { const a = rand(0, TAU); G.parts.push({ x: P.x, y: P.y - 10, vx: Math.cos(a) * rand(60, 140), vy: Math.sin(a) * rand(40, 90) - 30, t: 0.45, c: pick(['#ff3040', '#ff8080', '#a01018']), g: 0, glow: true }); } sfx('growl', 1.4); }
    if (c === 'mage') { S.clone = { x: P.x - P.face * 4, y: P.y, face: P.face, t: 0, a: 0 }; FXK.flash('#a8d8ff', 0.1); FXK.ring(P.x, P.y, '#9ad8ff', 300, 0.4, 8); for (let i = 0; i < 16; i++) { const a = rand(0, TAU); G.parts.push({ x: P.x, y: P.y - 12, vx: Math.cos(a) * 80, vy: Math.sin(a) * 50, t: 0.5, c: pick(['#9ad8ff', '#e0f4ff', '#4a8cff']), g: 0, glow: true }); } sfx('blip', 0.6); }
    return true;
  }

  // ---------------------------------------------------------------- 기사: 빛의 검 충격파
  function wave() { const P = G.player; S.waves.push({ x: P.x + Math.cos(P.atkAng) * 16, y: P.y - 6 + Math.sin(P.atkAng) * 12, a: P.atkAng, t: 0, life: 0.5, hit: new Set(), lastF: 0, ex: wSkill() === 'exec' }); sfx('whoosh', 0.8); sfx('bolt', 1.3); FXK.punch(3, 0.01, 0.01, P.atkAng); }
  function updWaves(dt) {
    for (const W of S.waves) { W.t += dt; const sp = 430 * (1 - W.t / W.life * 0.4); W.x += Math.cos(W.a) * sp * dt; W.y += Math.sin(W.a) * sp * dt * 0.8;
      if (blocked(W.x - Math.cos(W.a) * sp * dt, W.y + 6 - Math.sin(W.a) * sp * dt * 0.8, W.x, W.y + 6)) { W.t = W.life; FXK.ring(W.x, W.y + 6, '#ffe08a', 160, 0.25, 4); }
      const nx = -Math.sin(W.a), ny = Math.cos(W.a);
      for (const e of foes()) { if (W.hit.has(e)) continue; const dx = e.x - W.x, dy = e.y - 8 - W.y, along = dx * Math.cos(W.a) + dy * Math.sin(W.a), side = dx * nx + dy * ny;
        if (Math.abs(along) < 16 + e.r && Math.abs(side) < 28 + e.r) { W.hit.add(e); damageEnemy(e, 1.6, { ang: W.a, kb: 140, grogi: 10, gauge: 0 }); blast(e.x, e.y - 12, 16, ['#ffffff', '#fffbe6', '#ffe08a', '#d8a038', '#7a5a18', '#2a1e08']); sfx('hit', 1.2); } }
      if (W.ex && W.t - W.lastF > 0.07) { W.lastF = W.t; (G.pfire = G.pfire || []).push({ x: W.x, y: W.y + 8, t: 4, tick: 0 }); }
      if (Math.random() < 0.8) G.parts.push({ x: W.x + nx * rand(-24, 24), y: W.y + ny * rand(-24, 24) * 0.8, vx: -Math.cos(W.a) * 40, vy: -20, t: 0.3, c: pick(['#ffe08a', '#fffbe6']), g: 0, glow: true }); }
    S.waves = S.waves.filter(W => W.t < W.life);
  }
  const blocked = (x0, y0, x1, y1) => segSolid(x0, y0, x1, y1, 4) || x1 < A.x0 + 6 || x1 > A.x1 - 6 || y1 < A.y0 + 6 || y1 > A.y1 - 6;
  function drawWave(W) { const k = W.t / W.life, al = k < 0.8 ? 1 : (1 - k) / 0.2, nx = -Math.sin(W.a), ny = Math.cos(W.a), ux = Math.cos(W.a), uy = Math.sin(W.a) * 0.8;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let tr = 3; tr >= 0; tr--) { ctx.globalAlpha = al * (tr ? 0.25 * (4 - tr) / 3 : 1); const bx = W.x - ux * tr * 9, by = W.y - uy * tr * 9;
      for (let s = -28; s <= 28; s += 2) { const bow = (1 - (s / 28) ** 2) * 10, x = bx + nx * s + ux * bow, y = by + ny * s * 0.8 + uy * bow; const edge = Math.abs(s) > 22;
        px2(x, y, tr ? '#d8a038' : edge ? '#ffe08a' : '#ffffff'); if (!tr && !edge) { px2(x - ux * 2, y - uy * 2, '#fff0b0'); px2(x - ux * 4, y - uy * 4, '#d8a038'); } } }
    ctx.restore(); }

  // ---------------------------------------------------------------- 공용: 몸 둘레 빛 테두리 (회피 테두리와 같은 방식)
  let OA = null, OB = null;
  function bodyGlow(col, alpha, thick, at) { // at: 몸을 그릴 위치 {x,y} (없으면 플레이어 자리), tint: 몸 자체를 물들일 색
    const P = G.player, WT = ctx.getTransform(); if (!OA) { OA = document.createElement('canvas'); OB = document.createElement('canvas'); }
    if (OA.width !== cv.width || OA.height !== cv.height) for (const c of [OA, OB]) { c.width = cv.width; c.height = cv.height; }
    const a = OA.getContext('2d'), b = OB.getContext('2d'), PB = 80, s = Math.round(WT.a * 2) || 2, X = at ? at.x : P.x, Y = at ? at.y : P.y;
    const bx = Math.max(0, Math.floor(WT.a * X + WT.e - PB)), by = Math.max(0, Math.floor(WT.d * (Y - 16) + WT.f - PB)), bw = Math.min(cv.width - bx, PB * 2), bh = Math.min(cv.height - by, PB * 2); if (bw <= 0 || bh <= 0) return;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(bx, by, bw, bh); a.setTransform(WT);
    const main = ctx, wt0 = WTEXT.length, np = G.parts.length, nf = G.fx.length, ox = P.x, oy = P.y;
    const t1 = P.trail, t2 = P.trail2; // 공격 궤적은 테두리를 두르지 않음
    try { if (at) { P.x = X; P.y = Y; } P.trail = []; if (t2) P.trail2 = []; ctx = a; drawPlayer(); } finally { ctx = main; P.x = ox; P.y = oy; P.trail = t1; if (t2) P.trail2 = t2; WTEXT.length = wt0; G.parts.length = Math.min(G.parts.length, np); G.fx.length = Math.min(G.fx.length, nf); }
    a.setTransform(1, 0, 0, 1, 0, 0);
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(bx, by, bw, bh);
    if (at && at.tint) { b.drawImage(OA, bx, by, bw, bh, bx, by, bw, bh); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = 0.72; b.fillStyle = at.tint; b.fillRect(bx, by, bw, bh); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = at.alpha; ctx.drawImage(OB, bx, by, bw, bh, bx, by, bw, bh); ctx.restore(); b.clearRect(bx, by, bw, bh); }
    const off = []; for (let r = 1; r <= thick; r++) off.push([s * r, 0], [-s * r, 0], [0, s * r], [0, -s * r]); if (thick > 1) off.push([s, s], [-s, s], [s, -s], [-s, -s]);
    for (const [dx, dy] of off) b.drawImage(OA, bx, by, bw, bh, bx + dx, by + dy, bw, bh);
    b.globalCompositeOperation = 'destination-out'; b.drawImage(OA, bx, by, bw, bh, bx, by, bw, bh);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(bx, by, bw, bh); b.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(OB, bx, by, bw, bh, bx, by, bw, bh); ctx.restore();
  }

  // ---------------------------------------------------------------- 어쌔신: 붉은 오라 · 붉은 눈
  function drawAura() { const P = G.player, t = time;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const ph = (t * 1.6 + i * 0.37) % 1, a = i / 14 * TAU + Math.sin(t * 2 + i) * 0.3, r = 9 + Math.sin(i * 2.3) * 3, x = P.x + Math.cos(a) * r, y = P.y - 2 + Math.sin(a) * r * 0.45 - ph * 26;
      ctx.globalAlpha = (1 - ph) * 0.8; px2(x, y, ph < 0.4 ? '#ff6060' : '#c01828', ph < 0.3 ? 4 : 2); }
    ctx.restore(); }
  const REDEYE = {}; // 붉은 눈 도트: 고양이 눈(검은 눈동자 'k' 위 · 초록 'G' 아래)을 붉게
  function redEyeKey(k) { if (REDEYE[k] !== undefined) return REDEYE[k]; REDEYE[k] = null; const M = MAPS[k]; if (!M || k.endsWith('B')) return null;
    const R = M.map(r => [...r]); let n = 0;
    for (const o of [0, 1]) for (const cols of [[9, 13], [10, 14]]) for (const c of cols) if (R[5 + o] && R[6 + o] && R[5 + o][c] === 'k' && R[6 + o][c] === 'G') { R[5 + o][c] = '!'; R[6 + o][c] = '¡'; n++; }
    if (!n) return null; const g = k + 'X'; MAPS[g] = R.map(r => r.join('')); if (typeof PLAYER_MAPS !== 'undefined') PLAYER_MAPS.add(g); return REDEYE[k] = g; }
  if (PAL.hRanger) Object.assign(PAL.hRanger, { '!': '#ff3a3a', '¡': '#a01818' });
  const _ds = drawSprite;
  drawSprite = function (key, pal, ...a) { if (pal === 'hRanger' && typeof key === 'string' && G && G.player && on('ranger')) { const r = redEyeKey(key); if (r) key = r; } return _ds.call(this, key, pal, ...a); };

  // ---------------------------------------------------------------- 마법사: 마나 분신
  function updClone(dt) { const P = G.player, C = S.clone; if (!C) return;
    if (!on('mage')) { C.a -= dt * 3; if (C.a <= 0) { S.clone = null; return; } } else C.a = Math.min(1, C.a + dt * 4);
    C.t += dt; const tx = P.x - P.face * 22, ty = P.y - 6 + Math.sin(C.t * 2.2) * 2;
    C.x += (tx - C.x) * Math.min(1, dt * 6); C.y += (ty - C.y) * Math.min(1, dt * 6); C.face = P.face;
    for (const q of S.q) q.t -= dt;
    for (const q of S.q.filter(q => q.t <= 0)) cloneShot(q);
    S.q = S.q.filter(q => q.t > 0);
    if (on('mage') && Math.random() < 0.35) G.parts.push({ x: C.x + rand(-8, 8), y: C.y - rand(4, 24), vx: rand(-8, 8), vy: rand(-30, -12), t: 0.5, c: pick(['#9ad8ff', '#e0f4ff', '#4a8cff']), g: 0, glow: true });
  }
  function cloneShot(q) { const P = G.player, C = S.clone; if (!C) return;
    const sx = C.x + C.face * 12, sy = C.y - 16, tx = P.x + Math.cos(q.ang) * 260, ty = P.y - 8 + Math.sin(q.ang) * 260, ang = Math.atan2(ty - sy, tx - sx);
    S.bolts.push({ x: sx, y: sy, ang, sp: q.big ? 360 : 420, t: 0.72, r: q.big ? 6 : 4, coef: (q.big ? 0.6 : 0.33) * (1 + pasV('meteor')), big: q.big, hist: [] }); // 기본 마력탄(0.66 · 큰 탄 1.2)의 50% · 평타에 붙는 효과는 받지 않음
    G.fx.push({ kind: 'castfx', x: sx, y: sy, r: 14, t: 0.18, max: 0.18, col: '#9ad8ff' }); S.n = (S.n || 0) + 1; }
  function updBolts(dt) {
    for (const b of S.bolts) { b.hist.push({ x: b.x, y: b.y }); if (b.hist.length > 6) b.hist.shift();
      let best = null, bd = 170; for (const e of foes()) { const d = Math.hypot(e.x - b.x, e.y - 8 - b.y); if (d < bd && Math.abs(angDiff(Math.atan2(e.y - 8 - b.y, e.x - b.x), b.ang)) < 0.9) { bd = d; best = e; } }
      if (best) b.ang = lerpAng(b.ang, Math.atan2(best.y - 8 - b.y, best.x - b.x), dt * 3.2);
      const ox = b.x, oy = b.y; b.x += Math.cos(b.ang) * b.sp * dt; b.y += Math.sin(b.ang) * b.sp * dt; b.t -= dt;
      let hit = null; for (const e of foes()) if (Math.hypot(e.x - b.x, e.y - 8 - b.y) < b.r + e.r + 6) { hit = e; break; }
      const wall = blocked(ox, oy + 8, b.x, b.y + 8);
      if (hit || wall || b.t <= 0) { b.dead = true;
        if (hit) damageEnemy(hit, b.coef, { ang: b.ang, grogi: b.big ? 1 : 0.4, kb: b.big ? 50 : 16, gauge: 0, stagger: 0.08 });
        G.fx.push({ kind: 'ring', x: b.x, y: b.y, r: 3, grow: b.big ? 110 : 60, t: 0.16, max: 0.16, c: '#9ad8ff' });
        for (let i = 0; i < (b.big ? 8 : 4); i++) { const a = rand(0, TAU), sp = rand(30, 100); G.parts.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: rand(0.15, 0.3), c: pick(['#9ad8ff', '#e0f4ff']), g: 0, glow: true }); } }
      else if (Math.random() < 0.6) G.parts.push({ x: b.x + rand(-2, 2), y: b.y + rand(-2, 2), vx: -Math.cos(b.ang) * 30, vy: -Math.sin(b.ang) * 30 - 10, t: 0.25, c: pick(['#9ad8ff', '#e0f4ff', '#4a8cff']), g: 0, glow: true }); }
    S.bolts = S.bolts.filter(b => !b.dead);
  }
  function drawBolt(b) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    b.hist.forEach((q, i) => { const k = (i + 1) / b.hist.length; ctx.globalAlpha = 0.5 * k; px2(q.x - 1, q.y - 1, '#4a8cff', b.big ? 4 : 2); });
    ctx.globalAlpha = 1; const R = b.r; for (let y = -R; y <= R; y += 2) for (let x = -R; x <= R; x += 2) { const d = Math.hypot(x, y); if (d <= R) px2(b.x + x, b.y + y, d < R * 0.5 ? '#ffffff' : '#7ac0ff'); }
    ctx.restore(); }
  const _cb = castBolt;
  castBolt = function (...a) { const P = G.player, n0 = G.mproj.length; const r = _cb.apply(this, a); if (on('mage') && S.clone) { const big = G.mproj.slice(n0).some(m => m.big); S.q.push({ t: 0.09, ang: P.ang, big }); } return r; };
  function drawClone() { const C = S.clone, P = G.player; if (!C || C.a <= 0) return;
    const pulse = 0.72 + Math.sin(time * 5) * 0.08;
    bodyGlow('#9ad8ff', 0.9 * C.a, 1, { x: Math.round(C.x / 2) * 2, y: Math.round(C.y / 2) * 2, tint: '#4a8cff', alpha: pulse * C.a });
  }

  // ---------------------------------------------------------------- 성직자: 기적 (패시브 부활)
  const _pd = playerDie;
  playerDie = function () { const P = G.player;
    if (G.cls === 'priest' && !G.miracleUsed && wSkill() !== 'nine') { G.miracleUsed = true; P.hp = Math.min(3, G.stats.hp); P.inv = 2; startMiracle(true); return; }
    return _pd.apply(this, arguments); };

  // ---------------------------------------------------------------- 연결
  function tick(dt) { reset(); if (!G.player) return; const P = G.player;
    if (G.cls === 'priest') P.gauge = G.miracleUsed ? 0 : 100;
    if (P.awakenT <= 0 && P.awkCls) P.awkCls = null;
    updWaves(dt); updClone(dt); updBolts(dt);
    if (on('knight') && Math.random() < 0.5) G.parts.push({ x: P.x + rand(-9, 9), y: P.y - rand(2, 26), vx: 0, vy: rand(-30, -12), t: 0.45, c: pick(['#ffe08a', '#fffbe6']), g: 0, glow: true });
    if (on('ranger') && Math.random() < 0.6) G.parts.push({ x: P.x + rand(-8, 8), y: P.y - rand(0, 20), vx: rand(-6, 6), vy: rand(-50, -24), t: 0.4, c: pick(['#ff3040', '#ff8080', '#a01018']), g: 0, glow: true });
  }
  const _wse = weaponSwingEnd; weaponSwingEnd = function (...a) { const r = _wse.apply(this, a); if (G.cls === 'knight' && on('knight')) wave(); return r; };
  const _es = engSteady; engSteady = function () { return _es() || on('knight'); };
  const _ea = engAspd; engAspd = function () { return _ea() * (on('ranger') ? 1.35 : 1); };
  const _hud = hud; hud = function (...a) { const r = _hud.apply(this, a); if (G && G.cls === 'priest' && G.player) { const el = $('skL'); if (el) { const n = el.querySelector('.num'); if (n) n.textContent = ''; el.classList.toggle('used', !!G.miracleUsed); } } if (G) { const k = $('skL') && $('skL').querySelector('.key'); if (k) { const t = G.cls === 'priest' ? STR('player.awakening.hud.1') : (typeof TOUCH !== 'undefined' && TOUCH.on ? k.textContent : 'E'); if (k.textContent !== t) k.textContent = t; } } return r; };
  SKD.add(ents => { if (!G || !G.player) return; const P = G.player;
    for (const W of S.waves) ents.push({ y: W.y + 14, d: () => drawWave(W) });
    if (S.clone) ents.push({ y: S.clone.y - 0.5, d: drawClone });
    for (const b of S.bolts) ents.push({ y: b.y + 14, d: () => drawBolt(b) });
    if (on('ranger')) { ents.push({ y: P.y - 0.5, d: drawAura }); ents.push({ y: P.y + 0.5, d: () => bodyGlow(Math.floor(time * 12) % 2 ? '#ff3040' : '#c01828', 0.75, 1) }); }
    if (on('knight')) ents.push({ y: P.y + 0.5, d: () => bodyGlow(Math.floor(time * 8) % 2 ? '#ffe08a' : '#fff6c8', 0.55 + Math.sin(time * 6) * 0.15, 1) });
  });
  return {
    start, tick, on, get shots() { return S.n || 0; },
    spd: () => (on('ranger') ? 1.5 : 1), crit: () => (on('ranger') ? 0.2 : 0),
    press() { const P = G.player; if (G.cls === 'priest') { sfx('blip', 0.7); return; } start(); },
  };
})();

;

