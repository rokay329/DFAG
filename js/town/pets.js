'use strict';
// 던리스: 잿빛 왕관 원정대 · js/town/pets.js — v4.95 저주 유물 펫
// 암거래상에게서 산 저주 유물(원정 1회당 하나)이 그 원정의 동행이 됨: 안대 → 까마귀 · 칼집 → 칼집(아귀) · 족쇄 → 쇠공 · 모래시계 → 모래시계 · 금화 → 금화
// v4.98 펫은 말하지 않음 (말주머니 · 대사 전부 제거)
const PETS = (() => {
  const D = {"blindfold":{"f":[["...kk.........","..khhk...kk...","..khHHk.kBBkk.","...kHHHkBEBYYk",".kkkkHHBBBBkk.","kTTTBBBBBBBk..","kTTTBBBBBBk...",".kkkBBBBBk....","....kykyk.....",".....k.k......"],["..............",".........kk...","........kBBkk.","..kkkkkkBEBYYk",".khhHHHBBBBkk.","kTThHHHBBBBk..","kTTTBBBBBBk...",".kkkBBBBBk....","....kykyk.....",".....k.k......"],["..............",".........kk...","........kBBkk.",".......kBEBYYk",".kkkkkkBBBBkk.","kTTTBBBBBBBk..","kTTTBHHHBBk...",".kkkhHHHBk....","...khhHyk.....","....kkkk......"],["..............",".........kk...","........kBBkk.","..kkkkkkBBBYYk",".khhHHHBBBBkk.","kTThHHHBBBBk..","kTTTBBBBBBk...",".kkkBBBBBk....","....kykyk.....",".....k.k......"],["..............",".........kk...","........kBBkk.",".......kBEBYYk",".kkkkkkBBBBkk.","khhHHHHBBBBk..","kTThHHBBBBk...","kTTTBBBBBk....",".kkkkykyk.....",".....k.k......"]],"p":{"B":"#3e384c","E":"#f0d060","H":"#5e566e","T":"#2e2a3a","Y":"#d8a040","h":"#8a82a0","k":"#0b0a0e","y":"#8a6024"}},"scabbard":{"f":[["....kkkkk....","...kGgggGk...","..kGrRRRrGk..","..kGgrrrgGk..","...kGgggGk...","...kNNnNNk...","..koNNnNNk...","..kONNnNNk...","...kNNnNNk...","....kNnNk....","....kNnNk....","....kNnNk....","....kNnNk....","....kgGgk....",".....kGk.....","......k......"],["....kkkkk....","...kGgggGk...","..kGrCCCrGk..","..kGgrrrgGk..","...kGgggGk...","...kNNnNNk...","..koNNnNNk...","..kONNnNNk...","...kNNnNNk...","....kNnNk....","....kNnNk....","....kNnNk....","....kNnNk....","....kgGgk....",".....kGk.....","......k......"],["......kkkkk..",".....kGgggGk.","....kGrRRRrGk","....kGgrrrgGk",".....kGgggGk.","....kNNnNNk..","...koNNnNNk..","...kONNnNNk..","....kNNnNNk..","....kNnNkk...","....kNnNk....","....kNnNk....","....kNnNk....","....kgGgk....",".....kGk.....","......k......"],["......kkkkk..",".....kGgggGk.","....kGrCCCrGk","....kGgrrrgGk",".....kGgggGk.","....kNNnNNk..","...koNNnNNk..","...kONNnNNk..","....kNNnNNk..","....kNnNkk...","....kNnNk....","....kNnNk....","....kNnNk....","....kgGgk....",".....kGk.....","......k......"]],"p":{"C":"#ff6a3a","G":"#f0c860","N":"#8a5a34","O":"#4a4e58","R":"#c0303a","g":"#a07a30","k":"#0b0a0e","n":"#5a3a20","o":"#a8acb4","r":"#6a0c10"}},"shackle":{"f":[["....kk....","...kttk...","..ktkktk..","..kiSSik..",".kiSwiisk.","kiSiiiissk","kiieiieisk","kiiiiisssk",".kissssIk.","..kIIIIk..","...kkkk..."],["....kk....","...kttk...","..ktkktk..","..kiSSik..",".kiSwiisk.","kiieiieisk","kiiiiisssk",".kissssIk.","..kIIIIk..","...kkkk..."],["....kk....","...kttk...","..ktkktk..","..kiSSik..",".kiSwiisk.","kiSiiiissk","kiSiiiissk","kiieiieisk","kiiiiisssk",".kissssIk.","..kIIIIk..","...kkkk..."]],"p":{"I":"#4a4e58","S":"#d0d4dc","e":"#0b0a0e","i":"#a8acb4","k":"#0b0a0e","s":"#7a7f8a","t":"#a0602e","w":"#ffffff"}},"sandglass":{"f":[[".kkkkkkk.","kOOOOOOOk",".kgCCCgk.",".kgEcEgk.","..kgCgk..","...kCk...","..kgkgk..",".kgcccgk.",".kgcCcgk.","kOOOOOOOk",".kkkkkkk."],[".kkkkkkk.","kOOOOOOOk",".kgcccgk.",".kgECEgk.","..kgCgk..","...kCk...","..kgkgk..",".kgcCcgk.",".kgCCCgk.","kOOOOOOOk",".kkkkkkk."],[".kkkkkkk.","kOOOOOOOk",".kgcccgk.",".kgEcEgk.","..kgcgk..","...kck...","..kgkgk..",".kgCCCgk.",".kgCCCgk.","kOOOOOOOk",".kkkkkkk."],[".k.......k.","kOkk...kkOk","kOggk.kggOk","kOCCgkgEcOk","kOCCkccccOk","kOCCgkgEcOk","kOggk.kggOk","kOkk...kkOk",".k.......k."],[".kkkkkkk.","kOOOOOOOk",".kgCCCgk.",".kgCCCgk.","..kgkgk..","...kck...","..kgcgk..",".kgEcEgk.",".kgcccgk.","kOOOOOOOk",".kkkkkkk."]],"p":{"C":"#c0303a","E":"#f0d060","O":"#6a4a7a","c":"#e8d8d0","g":"#a07a30","k":"#0b0a0e"}},"goldsack":{"f":[["...kkk...","..kgggk..",".kgYGGgk.","kgGGGGmgk","kgGGGGmgk","kgGGGGmgk",".kgGGmgk.","..kgggk..","...kkk..."],["...kkk...","..kgggk..",".kgYGmgk.",".kgGGGgk.",".kgGGmgk.",".kgGGmgk.",".kgGGmgk.","..kgggk..","...kkk..."],["....k....","...kgk...","..kgYgk..","..kgGgk..","..kgGgk..","..kgGgk..","..kgmgk..","...kgk...","....k...."],["....k....","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","....k...."],["....k....","...kgk...","..kgYgk..","..kgGgk..","..kgGgk..","..kgGgk..","..kgmgk..","...kgk...","....k...."],["...kkk...","..kgggk..",".kgYGmgk.",".kgGGGgk.",".kgGGmgk.",".kgGGmgk.",".kgGGmgk.","..kgggk..","...kkk..."],["...kkk...","..kgggk..",".kgYGGgk.","kgGGGGmgk","kgGGmGmgk","kgGGGGmgk",".kgGGmgk.","..kgggk..","...kkk..."],["...kkk...","..kgggk..",".kgYGmgk.",".kgGGGgk.",".kgGGmgk.",".kgGGmgk.",".kgGGmgk.","..kgggk..","...kkk..."],["....k....","...kgk...","..kgYgk..","..kgGgk..","..kgGgk..","..kgGgk..","..kgmgk..","...kgk...","....k...."],["....k....","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","...kgk...","....k...."],["....k....","...kgk...","..kgYgk..","..kgGgk..","..kgGgk..","..kgGgk..","..kgmgk..","...kgk...","....k...."],["...kkk...","..kgggk..",".kgYGmgk.",".kgGGGgk.",".kgGGmgk.",".kgGGmgk.",".kgGGmgk.","..kgggk..","...kkk..."]],"p":{"G":"#f0c860","Y":"#f8e090","g":"#a07a30","k":"#0b0a0e","m":"#6a4a18"}}};
  const OFF = { blindfold: -18, scabbard: -18, shackle: -30, sandglass: -18, goldsack: -22 }; // 주인공 뒤쪽 거리
  const CV = {};
  const cvOf = (k, i) => CV[k + i] || (CV[k + i] = gCanvas(fromRows(D[k].f[i]), D[k].p));
  const P0 = { k: null, room: null, x: 0, y: 0, face: 1, last: 0, t0: 0, suck: null };
  let S = Object.assign({}, P0);
  const kind = () => (G && G.relics ? G.relics.find(k => D[k]) : null) || null;
  function tick() {
    const k = kind(), P = G && G.player; if (!k || !P || !G.dun) { S = Object.assign({}, P0); return; }
    const dt = Math.min(0.05, Math.max(0, time - S.last)); S.last = time;
    if (S.k !== k) { S = Object.assign({}, P0, { k, t0: time, last: time, x: P.x - (P.face || 1) * 20, y: P.y + 1 }); }
    const R = G.dun.cur;
    if (S.room !== R) { S.room = R; S.x = P.x - (P.face || 1) * 20; S.y = P.y + 1; S.suck = null; }
    // 따라가기 (주인공 뒤쪽 · 지나치게 멀어지면 빨리)
    const f = P.face || 1, tx = P.x + OFF[k] * f, ty = P.y + 1, dx = tx - S.x, dy = ty - S.y, d = Math.hypot(dx, dy);
    if (d > 260) { S.x = tx; S.y = ty; }
    const sp = Math.min(1, dt * (k === 'shackle' ? 5 : 7) * (d > 60 ? 2 : 1)); S.x += dx * sp; S.y += dy * sp; S.moving = d > 4;
    S.face = Math.abs(dx) > 3 ? Math.sign(dx) : f;
    // 칼집: 바닥에 떨어진 무기 쪽으로 입구를 기울이고 빨아들임
    if (k === 'scabbard') { const w = (G.loot || []).find(l => l.type === 'gear' && l.it && l.it.slot === 'weapon' && Math.hypot(l.x - S.x, l.y - S.y) < 80);
      S.suck = w ? { x: w.x, y: w.y } : null; if (w) S.face = Math.sign(w.x - S.x) || 1; }
  }
  function draw() {
    const k = S.k, P = G.player; if (!k || !P || P.dead) return;
    if ((typeof CA !== 'undefined' && CA.hideP && CA.hideP()) || (typeof TRUTH !== 'undefined' && TRUTH.hidePlayer && TRUTH.hidePlayer())) return;
    if (time - S.t0 < 0.15) return; // v5.00 연기가 먼저 퍼진 뒤 나타남
    const t = time - S.t0, n = Math.floor(t / 1.3), cyc = (t % 1.3) / 1.3, cr = (cyc >= 0.28 && cyc < 0.55) || cyc >= 0.82; let i = 0, lift = 0, shw = 0, ox = 0;
    if (k === 'blindfold') { const fl = cyc < 0.62; i = fl ? [0, 1, 2, 1][Math.floor(cyc * 1.3 / 0.1) % 4] : ((n % 3 === 1 && cyc > 0.7 && cyc < 0.8) ? 3 : 4); const rise = fl ? cyc / 0.62 * 4 : 4 - (cyc - 0.62) / 0.38 * 4; lift = 26 + 2 * Math.round(rise / 2) + 2 * Math.round(Math.sin(t * 1.2)); ox = 2 * Math.round(Math.sin(t * 2.4) * 3); shw = 5; }
    else if (k === 'scabbard') { const gl = Math.floor(t / 0.35) % 2; i = (S.suck ? 2 : 0) + ((S.suck || gl) ? 1 : 0); lift = 12 + (cr ? 2 : 0); shw = 4; }
    else if (k === 'shackle') { const per = S.moving ? 0.4 : 0.65, ph = (t % per) / per, H = S.moving ? 8 : 4; lift = 2 * Math.round(Math.sin(ph * Math.PI) * H / 2); i = (ph > 0.92 || ph < 0.05) ? 1 : (ph < 0.2 || ph > 0.8) ? 2 : 0; shw = Math.max(2, 5 - lift / 4); }
    else if (k === 'sandglass') { const ph = t % 2.6; i = ph < 1.3 ? Math.floor(ph / 0.43) : ph < 2.4 ? 2 : ph < 2.5 ? 3 : 4; lift = 22 + (cr ? 2 : 0) + (ph >= 2.4 ? 4 : 0); shw = 5; }
    else if (k === 'goldsack') { i = Math.floor(t / 0.07) % 12; lift = 12 + (cr ? 2 : 0); shw = 3; }
    const c = cvOf(k, i), X = (Math.round(S.x + ox) - c.width / 2) & ~1, Y = (Math.round(S.y) - c.height + 2 - lift) & ~1;
    dshEll(ctx, S.x, S.y + 1, shw || c.width / 2 - 2, 3, 0.5); // 디더 그림자
    if (k === 'shackle') { const ax = Math.round(P.x - (P.face || 1) * 4), ay = Math.round(P.y - 1), bx = X + c.width / 2, by = Y + 3, N = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 5)); // 발목에서 쇠공 고리까지 사슬
      for (let j = 1; j < N; j++) { const lx = (ax + (bx - ax) * j / N) & ~1, ly = ((ay + (by - ay) * j / N) + Math.sin(j / N * Math.PI) * 3) & ~1; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(lx - 2, ly - 2, 6, 6); ctx.fillStyle = j % 2 ? '#a8acb4' : '#7a7f8a'; ctx.fillRect(lx, ly, 2, 2); } }
    if (S.face < 0) { ctx.save(); ctx.translate(X + c.width, Y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); } else ctx.drawImage(c, X, Y);
    if (k === 'scabbard') { const mx = S.x + (S.suck ? 6 * S.face : 0), my = Y + 4; // 입구의 붉은 김 · 바닥 무기를 빨아들임
      if (Math.random() < 0.18) G.parts.push({ x: mx + rand(-2, 2), y: my, vx: rand(-4, 4), vy: -rand(14, 26), t: rand(0.5, 0.9), c: pick(['#c0303a', '#6a0c10', '#ff6a3a']), g: -4, glow: true });
      if (S.suck) for (let q = 0; q < 2; q++) { const a = rand(0, 6.28), r = rand(4, 14), sx = S.suck.x + Math.cos(a) * r, sy = S.suck.y - 4 + Math.sin(a) * r * 0.6; G.parts.push({ x: sx, y: sy, vx: (mx - sx) / 0.4, vy: (my - sy) / 0.4, t: 0.38, c: pick(['#c0303a', '#ff6a3a', '#e8d8c0']), g: 0, glow: true }); } }
  }
  function ents(list) { if (S.k && G && G.player && !G.player.dead) list.push({ y: S.y, d: draw }); }
  return { tick, ents, _s: () => S };
})();

