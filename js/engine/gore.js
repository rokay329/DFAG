// v5.05 잔혹 표현: 보통 처치는 몸이 터져 사라지고 피웅덩이가 남음 · 강한 마무리는 캐릭터별(베기: 머리가 날아감 / 마법사: 빛 기둥과 함께 재로 흩어짐 / 총잡이: 탄 작열 · 몸 조각 · 바닥 핏자국)
// 시안용: 잔혹 표현 (시체 남김 · 피웅덩이 · 절단 · 종족별 잔해)
(function () {
  const ASH_T = new Set(['husk', 'moth', 'lancer', 'cantor', 'aguard', 'herald']);
  const MAT = e => e.rs ? 'red' : (typeof isSlime === 'function' && isSlime(e)) ? 'goo' : (e.ash || ASH_T.has(e.type)) ? 'ash' : e.type === 'ghost' ? 'none' : e.type === 'crow' ? 'feather' : 'red';
  const POOL = { red: ['#3a060c', '#5e0c14', '#7e121a', '#a01c24'], goo: ['#1e3a14', '#2f5a1e', '#4a8a2c', '#7ac843'], ash: ['#24222a', '#34313a', '#4a4650', '#6a6572'] };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  window.GORE = { on: true, head: true, van: 'dither', hold: 3, vd: 0.8, lie: true, fall: true };
  // 피웅덩이: 바닥 데칼에 2px 칸으로 번지며 그림 (가장자리는 디더)
  function poolTick(c, dt) {
    const p = c.pool; if (!p || p.r >= p.max) return; p.r = Math.min(p.max, p.r + dt * p.max / (p.mat === 'ash' ? 0.35 : 1.6));
    const P = POOL[p.mat], cx = p.x, cy = p.y, R = p.r;
    if (!p.drops) { p.drops = true; for (let q = 0; q < 4; q++) { const a = rand(0, TAU), d = p.max * rand(0.9, 1.3), x = (Math.round(cx + Math.cos(a) * d) & ~1), y = (Math.round(cy + Math.sin(a) * d * 0.55) & ~1); dg.fillStyle = P[1]; dg.fillRect(x, y, 2, 2); if (Math.random() < 0.5) dg.fillRect(x + 2, y, 2, 2); } } // 둘레에 튄 방울
    for (let y = -R * 0.55 - 2; y <= R * 0.55 + 2; y += 2) for (let x = -R - 2; x <= R + 2; x += 2) {
      const X = (Math.round(cx + x) & ~1), Y = (Math.round(cy + y) & ~1), n = Math.hypot((X + 1 - cx) / R, (Y + 1 - cy) / (R * 0.55)) + (p.wob[((X >> 2) & 7)] + p.wob[8 + ((Y >> 2) & 7)]) * 0.2 + Math.sin(Math.atan2(Y - cy, X - cx) * 3 + p.ph) * 0.12;
      if (n > 1) continue; const d = B4[((Y >> 1) & 3) * 4 + ((X >> 1) & 3)] / 16, lv = n > 0.85 ? (d < 0.5 ? 0 : -1) : n > 0.6 ? 1 : n > 0.3 ? 2 : 2;
      if (lv < 0) continue; dg.fillStyle = P[lv]; dg.fillRect(X, Y, 2, 2);
      if (n < 0.35 && n > 0.28 && x < 0 && y < 0) { dg.fillStyle = P[3]; dg.fillRect(X, Y, 2, 2); } // 웅덩이 윗쪽 반짝임
    }
  }
  const uc = updateCorpse;
  updateCorpse = function (c, dt) { const r = uc.apply(this, arguments);
    if (c.gore && c.bounced && c.z <= 0 && !c.pool && c.mat !== 'none' && c.mat !== 'feather' && c.part !== 'top') c.pool = { x: c.e.x, y: c.e.y + 1, r: 2, max: (isElite(c.e) ? 30 : 20) * (c.mat === 'ash' ? (c.big ? 1.1 : 0.6) : 1), mat: c.mat, wob: Array.from({ length: 16 }, () => Math.random() - 0.5), ph: rand(0, 6.28) };
    if (c.gore && c.part === 'top' && c.bounced && c.z <= 0 && !c.pool && c.mat === 'red') c.pool = { x: c.e.x, y: c.e.y + 1, r: 2, max: 8, mat: c.mat, wob: Array.from({ length: 16 }, () => Math.random() - 0.5), ph: rand(0, 6.28) };
    if (c.pool) poolTick(c, dt);
    if (c.gore && c.keep && c.bounced && c.z <= 0) { c.rest = (c.rest || 0) + dt; if (c.rest > GORE.hold) { if (c.van == null) { c.van = 0; c.vstyle = GORE.van; } c.van += dt;
        if (c.vstyle === 'sink' && c.mat === 'red' && Math.random() < 0.25) G.parts.push({ x: c.e.x + rand(-6, 6), y: c.e.y - 2, vx: 0, vy: -rand(6, 14), t: 0.4, c: pick(['#a01c24', '#7e121a']), g: 0 }); // 가라앉으며 거품
        if (c.van >= GORE.vd) { c.keep = false; c.t = 0; const R = G.dun && G.dun.cur; if (R && R.keepC) R.keepC = R.keepC.filter(q => q !== c); } } }
    if (c.gore && c.part === 'bot' && c.age != null) { c.age += dt; if (c.age < 0.55 && c.mat === 'red' && Math.random() < 0.7) { const e = c.e; G.parts.push({ x: e.x + rand(-2, 2), y: e.y - c.cutH + 6 - c.z, vx: rand(-30, 30), vy: -rand(80, 150), t: rand(0.35, 0.6), c: pick(['#8f1418', '#a3161c', '#6a0c14']), g: 420, floor: e.y + rand(-2, 6) }); } } // 잘린 자리에서 피가 솟음
    return r; };
  // 절단: 시체 그림을 허리에서 둘로 나눔
  function cutSnap(cv, part, cutY) { const [c2, g] = mkCanvas(cv.width, cv.height); g.drawImage(cv, 0, 0); const id = g.getImageData(0, 0, cv.width, cv.height), D = id.data;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) { const o = (y * cv.width + x) * 4; if (!D[o + 3]) continue; const top = y < cutY; if ((part === 'top') !== top) { D[o + 3] = 0; continue; } if (GORE.head && part === 'top' && (Math.abs(x - 119.5) > 15 || y < cutY - 20)) { D[o + 3] = 0; continue; }
      if ((part === 'top' && y >= cutY - 2) || (part === 'bot' && y < cutY + 2)) { D[o] = 0x8f; D[o + 1] = 0x14; D[o + 2] = 0x18; } } // 잘린 면은 붉게
    g.putImageData(id, 0, 0); return c2; }
  // 쓰러진 모양: 땅에 닿으면 정확히 옆으로 누움(90° · 칸이 깨지지 않음) · 머리는 맞은 방향 쪽 · 핏기가 빠져 조금 어둡게 · 점액은 눕지 않고 납작하게 퍼짐
  const HD = c => GORE.head && c.part === 'top' ? (c.hf != null ? c.hf : (c.hf = Math.random() < 0.5 ? 0 : 6)) : null; // 머리는 바로 서거나 거꾸로 떨어짐
  function lieImg(c) {
    const e = c.e; 
    const src = c.cutCv || c.snap; if (!c.lie && !src) return null;
    if (!c.lie) { const g = src.getContext('2d'), D = g.getImageData(0, 0, 240, 240).data; let y0 = 240, y1 = 0, x0 = 240, x1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (D[(y * 240 + x) * 4 + 3]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      const side = c.side || (c.vx >= 0 ? 1 : -1), quad = ['dog', 'wolf', 'hound', 'crow'].includes(e.type), goo = c.mat === 'goo';
      const t = goo ? pxXform(src, 2, 0, 1.25, 0.55, false, { pvx: 120, pvy: y1 + 1 }) : quad ? pxXform(src, 2, 0, 1.1, 0.62, side < 0, { pvx: 120, pvy: y1 + 1 }) : pxXform(src, 2, HD(c) != null ? HD(c) * Math.PI / 6 : side * Math.PI / 2, 1, 1, false, { pvx: (x0 + x1 + 1) / 2, pvy: (y0 + y1 + 1) / 2 });
      const [cv, g2] = mkCanvas(t.c.width, t.c.height); g2.drawImage(t.c, 0, 0); const id = g2.getImageData(0, 0, cv.width, cv.height), d = id.data;
      for (let q = 0; q < d.length; q += 4) if (d[q + 3]) { d[q] = d[q] * 0.82; d[q + 1] = d[q + 1] * 0.78; d[q + 2] = d[q + 2] * 0.82; } g2.putImageData(id, 0, 0);
      const hgt = goo || quad ? 0 : Math.round((HD(c) != null ? y1 - y0 + 1 : x1 - x0 + 1) / 2 / 2) * 2; // 누운 몸의 두께 절반: 몸 가운데가 발 자리에 오게
      c.lie = { c: cv, ax: t.ax, ay: t.ay, dy: goo || quad ? 0 : -hgt + 2 }; }
    const L = c.lie; return { c: L.c, X: snap2(e.x) - L.ax, Y: snap2(e.y + L.dy) - L.ay };
  }
  function lieShadow(c, I) { const w = I.c.width, x = I.X + 2, y = snap2(c.e.y) + 1; ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let xx = 0; xx < w - 4; xx += 2) if ((xx >> 1) % 2 === 0 || xx < 4 || xx > w - 10) ctx.fillRect(x + xx, y, 2, 2); }
  function vanDraw(c) { // 사라지는 중: 누운 모양을 디더(2px 체크무늬)로 지움
    const I = lieImg(c); if (!I) return false; const u = Math.min(1, c.van / GORE.vd), st = Math.min(5, Math.floor(u * 6)), W = I.c.width, H = I.c.height, key = c.vstyle + st;
    if (!c.vc || c.vk !== key) { const [cv, g] = mkCanvas(W, H); g.drawImage(I.c, 0, 0); const D0 = g.getImageData(0, 0, W, H), D = D0.data, th = (st + 1) / 6;
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const v = B4[((((I.Y + y) >> 1) & 3) * 4) + (((I.X + x) >> 1) & 3)] / 16; if (v >= th) continue; for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) D[((y + yy) * W + x + xx) * 4 + 3] = 0; }
      g.putImageData(D0, 0, 0); c.vc = cv; c.vk = key; }
    ctx.drawImage(c.vc, I.X, I.Y); return true; }
  function snapOf(e) { const bx = snap2(e.x), by = snap2(e.y - 10), [cv2, g2] = mkCanvas(240, 240), main = ctx; g2.imageSmoothingEnabled = false; g2.setTransform(1, 0, 0, 1, 120 - bx, 170 - by); ctx = g2; const of = e.flash; e.flash = 0; try { drawEnemy(e); } finally { ctx = main; e.flash = of; } return cv2; }
  // 넘어가는 중: 죽는 순간 찍어 둔 실제 그림을 30°씩 기울여 눕힘 → 땅에 닿은 모습이 곧 시체 (색 · 변형 · 장비가 그대로 이어짐)
  function flight(c, src) { const e = c.e, sd = c.side || 1; if (c.t0 == null) { c.t0 = time; c.T = Math.max(0.14, (c.vz + Math.sqrt(c.vz * c.vz + 1800 * Math.max(0, c.z))) / 900); }
    if (!c.bb) { const D = src.getContext('2d').getImageData(0, 0, 240, 240).data; let y0 = 240, y1 = 0, x0 = 240, x1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (D[(y * 240 + x) * 4 + 3]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); } c.bb = [x0, y0, x1, y1]; }
    const [x0, y0, x1, y1] = c.bb, u = c.bounced ? 1 : Math.min(1, (time - c.t0) / c.T), zy = Math.max(0, c.z), quad = ['dog', 'wolf', 'hound', 'crow'].includes(e.type), goo = c.mat === 'goo', S6 = Math.PI / 6;
    if (goo || quad) { const us = Math.round(u * 4) / 4, t = pxXform(src, 2, 0, 1 + (goo ? 0.25 : 0.1) * us, 1 - (goo ? 0.45 : 0.38) * us, quad && sd < 0, { pvx: 120, pvy: y1 + 1 }); ctx.drawImage(t.c, snap2(e.x) - t.ax, snap2(e.y - (180 - y1 - 1) * (1 - us) - zy) - t.ay); return; }
    const ang = c.part === 'top' ? sd * ((HD(c) != null ? HD(c) : 3) + Math.round((1 - u) * 12)) * S6 : sd * Math.min(3, Math.floor(u * (c.part ? 7 : 3.6))) * S6;
    const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, hgt = Math.round((HD(c) != null ? y1 - y0 + 1 : x1 - x0 + 1) / 2 / 2) * 2, k = Math.min(1, Math.abs(ang) / (Math.PI / 2)), t = pxXform(src, 2, ang, 1, 1, false, { pvx: cx, pvy: cy });
    ctx.drawImage(t.c, snap2(e.x) - t.ax, snap2((e.y - (180 - cy)) * (1 - (c.part === 'top' ? u : k)) + (e.y - hgt + 2) * (c.part === 'top' ? u : k) - zy) - t.ay); }
  function headSnap(e) { // 머리 부위만 따로 찍음 (무기 · 깃발 · 몸 제외)
    if (typeof nrDraw !== 'function' || typeof nrDrawRaw !== 'function') return null;
    const bx = snap2(e.x), by = snap2(e.y - 10), [cvH, gH] = mkCanvas(240, 240), [tmp, gt] = mkCanvas(240, 240), main = ctx, o = nrDraw, of = e.flash; let got = false;
    gH.imageSmoothingEnabled = false; gH.setTransform(1, 0, 0, 1, 120 - bx, 170 - by); gt.setTransform(1, 0, 0, 1, 120 - bx, 170 - by); e.flash = 0; ctx = gt;
    nrDraw = function (map, pal, x, y2, flip, oo, off, order) { const hp = order.filter(p => p.split(':')[0] === 'head'); if (!hp.length) return; const keep = ctx; ctx = gH; try { nrDrawRaw(map, pal, snap2(x), snap2(y2), flip, { white: false }, off, hp); got = true; } finally { ctx = keep; } };
    try { drawEnemy(e); } catch (er) { got = false; } finally { nrDraw = o; ctx = main; e.flash = of; }
    if (!got) return null; gH.setTransform(1, 0, 0, 1, 0, 0); const id = gH.getImageData(0, 0, 240, 240), D = id.data; let y1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (D[(y * 240 + x) * 4 + 3]) y1 = Math.max(y1, y);
    for (let y = y1 - 1; y <= y1; y++) for (let x = 0; x < 240; x++) { const q = (y * 240 + x) * 4; if (D[q + 3]) { D[q] = 0x8f; D[q + 1] = 0x14; D[q + 2] = 0x18; } } gH.putImageData(id, 0, 0); return cvH; }
  function magicDraw(c) { const e = c.e, B = c.base0 || (c.base0 = snapOf(e)); if (c.mt0 == null) { c.mt0 = time; const g = B.getContext('2d'); c.bd = g.getImageData(0, 0, 240, 240).data; let y0 = 240, y1 = 0; for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (c.bd[(y * 240 + x) * 4 + 3]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } c.my = [y0, y1];
      const [w, gw] = mkCanvas(240, 240); gw.drawImage(B, 0, 0); gw.globalCompositeOperation = 'source-in'; gw.fillStyle = '#fff6d8'; gw.fillRect(0, 0, 240, 240); c.wh = w; }
    const t = time - c.mt0, dx = snap2(e.x) - 120, dy = snap2(e.y - 10) - 170, [y0, y1] = c.my;
    { const pt = t / 0.36; if (pt < 1) { // 빛 기둥: 발밑에서 위로 솟았다가 가늘어지며 사라짐
        const hw = Math.max(2, (Math.round(12 * (1 - pt * pt)) & ~1)), by = snap2(e.y + 2), top = by - 24 - Math.round(90 * Math.min(1, pt * 4)), bx = snap2(e.x);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - pt * 0.5;
        for (let y = by; y > top; y -= 2) { const f = (by - y) / (by - top); for (let x = -hw; x < hw; x += 2) { const ed = Math.abs(x + 1) / hw; if (f > 0.55 && B4[((y >> 1) & 3) * 4 + (((bx + x) >> 1) & 3)] / 16 < (f - 0.55) / 0.45) continue; ctx.fillStyle = ed < 0.4 ? '#fff6d8' : ed < 0.75 ? '#ffd87a' : '#a8641e'; ctx.fillRect(bx + x, y, 2, 2); } }
        for (let x = -hw - 8; x < hw + 8; x += 2) { if (Math.abs(x) > hw + 8 * (1 - pt)) continue; ctx.fillStyle = '#ffd87a'; ctx.fillRect(bx + x, by, 2, 2); if (Math.abs(x) < hw + 2) ctx.fillRect(bx + x, by + 2, 2, 2); } // 발밑 번짐
        ctx.restore(); } }
    if (t < 0.12) { ctx.drawImage(c.wh, dx, dy); return; }
    const u = (t - 0.12) / 0.55; if (u >= 1) { c.gone = true; return; }
    const ly = (Math.round(y1 + 1 - (y1 + 1 - y0) * u) & ~1); if (ly > 0) { ctx.drawImage(B, 0, 0, 240, ly, dx, dy, 240, ly); ctx.drawImage(c.wh, 0, Math.max(0, ly - 4), 240, 4, dx, dy + Math.max(0, ly - 4), 240, 4); } // 타들어 가는 경계는 밝게
    for (let x = 90; x < 150; x += 2) { if (!c.bd[(Math.min(239, ly) * 240 + x) * 4 + 3] || Math.random() < 0.5) continue; const lit = Math.random() < 0.4;
      G.parts.push({ x: e.x + (x - 120), y: e.y - 10 + (ly - 170), vx: rand(-22, 22), vy: -rand(20, 80), t: rand(0.5, 1.3), c: lit ? pick(['#ffffff', '#fff2c0', '#ffd87a', '#bfe6ff']) : pick(['#8a8494', '#5a5662', '#34313a']), g: lit ? -40 : -10 }); } }
  const dc = drawCorpse;
  drawCorpse = function (c) {
    if (c.gone) return; if (c.fin === 'magic' && c.part !== 'top') return magicDraw(c);
    if (c.van != null && vanDraw(c)) return;
    if (c.gore && GORE.lie && c.bounced && c.z <= 0 && (c.snap || c.cutCv)) { const I = lieImg(c); if (I) { ctx.drawImage(I.c, I.X, I.Y); return; } } // 땅에 닿은 뒤: 누운 모양
    if (!c.part && c.gore && GORE.lie && GORE.fall && c.mat !== 'ash' && c.mat !== 'none') { const B = c.base0 || (c.base0 = snapOf(c.e)); c.snap = c.snapW = B; return flight(c, B); }
    if (!c.part) return dc.apply(this, arguments);
    const e = c.e, wf = e.flash ? 'snapW' : 'snap';
    if (!c.base) { const B = c.base0 || (c.base0 = (() => { const bx = snap2(e.x), by = snap2(e.y - 10), [cv2, g2] = mkCanvas(240, 240), main = ctx; g2.imageSmoothingEnabled = false; g2.setTransform(1, 0, 0, 1, 120 - bx, 170 - by); ctx = g2; const of = e.flash; e.flash = 0; try { drawEnemy(e); } finally { ctx = main; e.flash = of; } return cv2; })()); c.base = B; }
    if (!c.cutCv) { // 그림 높이의 45% 지점에서 자름
      const g = c.base.getContext('2d'), D = g.getImageData(0, 0, 240, 240).data; let y0 = 240, y1 = 0; for (let y = 0; y < 240; y++) for (let x = (GORE.head ? 116 : 0); x < (GORE.head ? 124 : 240); x++) if (D[(y * 240 + x) * 4 + 3]) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const cutY = GORE.head ? ({ cultist: 170, orc: 170 }[e.type] || 166) : (Math.round(y0 + (y1 - y0) * 0.45) & ~1); c.cutH = 180 - cutY; c.cutCv = (GORE.head && c.part === 'top' && headSnap(e)) || cutSnap(c.base, c.part, cutY); if (c.twin) { c.twin.cutH = c.cutH; } }
    c.snap = c.snapW = c.cutCv; if (GORE.lie && GORE.fall) return flight(c, c.cutCv); return dc.apply(this, arguments);
  };
  const ke = killEnemy;
  killEnemy = function (e, silent) {
    const n0 = (G.corpses || []).length; const r = ke.apply(this, arguments);
    if (!GORE.on || !G.corpses) return r;
    const n1 = G.corpses.length; for (let i = n0; i < n1; i++) { const c = G.corpses[i]; if (c.e !== e) continue; if (c.keep) { c.keep0 = true; continue; } /* 난입자 시체는 원래대로 남김 */ c.gore = true; c.mat = MAT(e); c.side = Math.cos(e.lastAng != null ? e.lastAng : angTo(G.player, e)) >= 0 ? 1 : -1;
      if (!c.keep && c.mat !== 'ash') { c.keep = true; if (G.dun && G.dun.cur) { const R = G.dun.cur; (R.keepC = R.keepC || []).push(c); } } // 시체가 방에 남음
      if (c.mat === 'goo') { for (let q = 0; q < 14; q++) { const a = rand(0, TAU), s = rand(40, 130); G.parts.push({ x: e.x, y: e.y - 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - 50, t: rand(0.4, 0.8), c: pick(['#4a8a2c', '#7ac843', '#2f5a1e']), g: 360, floor: e.y + rand(-4, 8) }); } }
      if (c.mat === 'ash') { for (let q = 0; q < 26; q++) G.parts.push({ x: e.x + rand(-8, 8), y: e.y - rand(2, 26), vx: rand(-20, 20), vy: -rand(10, 40), t: rand(0.6, 1.3), c: pick(['#5a5662', '#8a8494', '#34313a', '#c8c2d0']), g: -6 }); }
      if (c.mat === 'feather') { for (let q = 0; q < 10; q++) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(4, 16), vx: rand(-40, 40), vy: -rand(20, 60), t: rand(0.9, 1.5), c: pick(['#2a2632', '#3a3446', '#5a5466']), g: 40 }); }
      c.fin0 = strongHit(e) ? (CUR === 'mage' ? 'magic' : CUR === 'gunner' ? 'gun' : 'cut') : 'norm'; if (hlessT(e, c) && c.fin0 === 'cut') c.fin0 = 'norm';
      const hless = c.mat === 'goo' || c.mat === 'feather' || ['dog', 'wolf', 'hound', 'crow'].includes(e.type);
      if (GORE.head && c.mat !== 'ash' && c.mat !== 'none' && e.type !== 'boss') { c.gone = true; c.vx *= 0.2; c.vy *= 0.2; const cols = c.mat === 'goo' ? ['#4a8a2c', '#7ac843', '#2f5a1e', '#b8f080'] : ['#a3161c', '#6e0d12', '#c8262c', '#4a070b']; // 몸은 터져 사라짐
        const fin = c.fin0, ka0 = e.lastAng != null ? e.lastAng : angTo(G.player, e); c.fin = fin;
        if (fin === 'magic') { // 마법 마무리: 하얗게 번쩍 → 아래부터 타들어 가며 재와 빛가루로 흩어짐 → 그을린 자국
          c.mat = 'ash'; c.gone = false; c.big = true; c.vx = c.vy = 0; if (typeof hitstop !== 'undefined') hitstop = Math.max(hitstop, 0.09); addShake(4, ka0);
          G.fx.push({ kind: 'ring', x: e.x, y: e.y - 10, r: 4, grow: 150, t: 0.26, max: 0.26, c: '#fff2c0' }); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 10, r: 2, grow: 80, t: 0.34, max: 0.34, c: '#bfe6ff' });
          for (let q = 0; q < 22; q++) { const a = rand(0, TAU), sp2 = rand(90, 240); G.parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6, t: rand(0.2, 0.45), c: pick(['#ffffff', '#fff2c0', '#bfe6ff']), g: 0 }); }
        } else if (fin === 'gun') { // 총 마무리: 몸이 조각나 뒤로 날아가고, 바닥에 피가 길게 그어짐
          if (typeof hitstop !== 'undefined') hitstop = Math.max(hitstop, 0.07); addShake(6, ka0);
          const B = snapOf(e), D = B.getContext('2d').getImageData(0, 0, 240, 240).data, L = rand(90, 130), P = POOL.red;
          for (let y = 124; y < 184; y += 2) for (let x = 92; x < 148; x += 2) { const o = (y * 240 + x) * 4; if (!D[o + 3] || Math.random() < 0.55) continue; const a = ka0 + rand(-0.4, 0.4), sp2 = rand(120, 460); // 몸 조각
            G.parts.push({ x: e.x + (x - 120), y: e.y - 10 + (y - 170), vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6 - rand(20, 110), t: rand(0.4, 0.9), c: Math.random() < 0.5 ? `rgb(${D[o]},${D[o + 1]},${D[o + 2]})` : pick(cols), g: 460, floor: e.y + rand(-6, 9) }); }
          for (let q = 0; q < 70; q++) { const a = ka0 + rand(-0.3, 0.3), sp2 = rand(120, 560); G.parts.push({ x: e.x + rand(-3, 3), y: e.y - rand(6, 18), vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6 - rand(10, 80), t: rand(0.35, 0.9), c: pick(cols), g: 420, floor: e.y + rand(-5, 8) }); }
          for (let q = 0; q < 14; q++) { const a = ka0 + Math.PI + rand(-0.7, 0.7), sp2 = rand(40, 130); G.parts.push({ x: e.x, y: e.y - rand(6, 16), vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6 - 40, t: rand(0.25, 0.5), c: pick(cols), g: 420, floor: e.y + rand(-4, 6) }); }
          for (let q = 0; q < 190; q++) { const d = 6 + Math.pow(Math.random(), 1.5) * L, a = ka0 + rand(-0.26, 0.26) * (0.25 + d / L), X = (Math.round(e.x + Math.cos(a) * d) & ~1), Y = (Math.round(e.y + 2 + Math.sin(a) * d * 0.6) & ~1); dg.fillStyle = P[d < L * 0.4 ? pick([1, 2, 2]) : pick([0, 1, 1])]; dg.fillRect(X, Y, Math.random() < 0.35 ? 4 : 2, 2); } // 바닥 핏자국
          { const ix = e.x, iy = e.y - 12; // 탄이 작열: 맞은 자리에서 번쩍 터지고 불티가 튐
            G.fx.push({ kind: 'muzzle', x: ix, y: iy, ang: ka0, s: 1.7, t: 0.13, max: 0.13 }); G.fx.push({ kind: 'ring', x: ix, y: iy, r: 3, grow: 90, t: 0.16, max: 0.16, c: '#ffd87a' });
            for (let q = 0; q < 9; q++) for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]].slice(0, q < 3 ? 9 : 1)) G.parts.push({ x: ix + dx, y: iy + dy, vx: 0, vy: 0, t: 0.05 + q * 0.012 - (Math.abs(dx) + Math.abs(dy)) * 0.006, c: q % 3 === 0 ? '#ffffff' : q % 3 === 1 ? '#fff2c0' : '#ffb347', g: 0 }); // 흰 십자 섬광
            for (let q = 0; q < 26; q++) { const a = ka0 + rand(-1.1, 1.1) + (Math.random() < 0.25 ? Math.PI : 0), sp2 = rand(140, 420); G.parts.push({ x: ix, y: iy, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6 - rand(0, 60), t: rand(0.12, 0.34), c: pick(['#ffffff', '#fff2c0', '#ffd87a', '#ffb347', '#ff7a2a']), g: 260 }); } }
          c.vx = Math.cos(ka0) * 60; c.vy = Math.sin(ka0) * 36;
        } else for (let q = 0; q < 30; q++) { const a = rand(0, TAU), sp2 = rand(30, 170); G.parts.push({ x: e.x + rand(-5, 5), y: e.y - rand(2, 18), vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2 * 0.6 - 60, t: rand(0.35, 0.8), c: pick(cols), g: 420, floor: e.y + rand(-6, 9) }); } }
      if (c.fin0 === 'cut' && !hless && c.mat !== 'ash' && c.mat !== 'none' && e.type !== 'boss') { // 치명타 처치: 허리에서 두 동강
        c.part = 'bot'; c.age = 0; c.vx *= 0.3; c.vy *= 0.3; c.vz = 60; c.vr = c.vr * 0.15;
        const ka = e.lastAng != null ? e.lastAng : angTo(G.player, e), sp = rand(200, 260), t = Object.assign({}, c, { part: 'top', vx: Math.cos(ka) * sp, vy: Math.sin(ka) * sp * 0.6, z: 14, vz: 230, vr: (Math.cos(ka) >= 0 ? 1 : -1) * rand(14, 18), bounced: false, pool: null, age: null, cutCv: null, base: null });
        t.gone = false; if (GORE.head) { const dk = pick([0.4, 0.7, 1.05]); t.vx *= dk; t.vy *= dk; t.vz = pick([200, 250, 300]); } // 날아가는 거리 세 가지
        c.twin = t; G.corpses.push(t); if (G.dun && G.dun.cur) G.dun.cur.keepC.push(t);
        burst(e.x, e.y - 14, c.mat === 'goo' ? '#7ac843' : '#a3161c', 18, ka); addShake(3, ka); if (typeof hitstop !== 'undefined') hitstop = Math.max(hitstop, 0.06);
      }
    }
    return r;
  };
  // 강한 마무리 판정: 치명타 · 강공격(heavy) · 계수 1.8 이상(기술)으로 처치했을 때
  let HIT = null; const hlessT = (e, c) => c.mat === 'goo' || c.mat === 'feather' || ['dog', 'wolf', 'hound', 'crow'].includes(e.type);
  const strongHit = e => !!(HIT && HIT.e === e && !HIT.o.dot && (HIT.crit || HIT.o.heavy || HIT.coef >= 1.8));
  const de = damageEnemy; damageEnemy = function (e, coef, o) { const prev = HIT; HIT = { e, coef: coef || 0, o: o || {}, crit: false }; try { return de.apply(this, arguments); } finally { HIT = prev; } };
  if (typeof weaponOnHit === 'function') { const wo = weaponOnHit; weaponOnHit = function (e, o, crit) { if (HIT && HIT.e === e) HIT.crit = !!crit; return wo.apply(this, arguments); }; }
})();
