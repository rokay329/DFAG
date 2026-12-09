'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/fx.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 효과
  function burst(x, y, c, n, dir) {
    for (let i = 0; i < n; i++) {
      const a = dir == null ? rand(0, TAU) : dir + rand(-0.8, 0.8), s = rand(40, 140);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, t: rand(0.3, 0.7), c, g: 280, floor: y + rand(8, 16) });
    }
  }

  function dust(x, y, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(10, 50); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4 - 6, t: rand(0.3, 0.6), c: '#5b5560', g: 0 }); } }

  function sparks(x, y, ang, c, n) { for (let i = 0; i < n; i++) G.fx.push({ kind: 'spark', x, y, ang: ang + rand(-0.9, 0.9), len: rand(6, 14), sp: rand(120, 220), t: 0.14, max: 0.14, c }); }

  function crack(x, y) {
    return; // 땅 갈라짐 효과는 끔
    dg.strokeStyle = 'rgba(8,6,10,.7)'; dg.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      let cx = x, cy = y, a = rand(0, TAU);
      dg.beginPath(); dg.moveTo(cx, cy);
      for (let k = 0; k < 5; k++) { a += rand(-0.5, 0.5); cx += Math.cos(a) * rand(4, 9); cy += Math.sin(a) * rand(3, 6); dg.lineTo(Math.round(cx), Math.round(cy)); }
      dg.stroke();
    }
  }

  function debris(x, y, n) {
    for (let i = 0; i < n; i++) { const a = rand(0, TAU), sp = rand(40, 160); G.parts.push({ x, y: y - 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5 - rand(60, 140), t: rand(0.4, 0.8), c: pick(['#3a3642', '#2a2731', '#4d4858', '#1d1a23']), g: 420, floor: y + rand(-4, 8) }); }
  }

  function hitStunTick(e, dt) {
    e.hitStun -= dt; e.flash = Math.max(0, e.flash - dt);
    e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= Math.pow(0.0015, dt); e.vy *= Math.pow(0.0015, dt);
    e.lean *= Math.pow(0.05, dt);
  }

  function updateCorpse(c, dt) {
    const e = c.e;
    c.t -= dt; if (c.keep && c.t < c.max * 0.6) { c.t = c.max * 0.6; if (c.bounced && c.z <= 0) { c.vx = c.vy = 0; c.vr = 0; } } // 난입자: 쓰러진 모습으로 멈춤
    e.x = clamp(e.x + c.vx * dt, A.x0 + 4, A.x1 - 4); e.y = clamp(e.y + c.vy * dt, A.y0 + 4, A.y1 - 4);
    c.vx *= Math.pow(c.bounced ? 0.004 : 0.3, dt); c.vy *= Math.pow(c.bounced ? 0.004 : 0.3, dt);
    c.z += c.vz * dt; c.vz -= 900 * dt; c.rot += c.vr * dt;
    if (c.z < 0) {
      c.z = 0;
      if (!c.bounced) { c.bounced = true; c.vz = 90; c.vr *= 0.3; dust(e.x, e.y, 6); }
      else { c.vz = 0; c.vr = 0; }
    }
    if (c.t <= 0) dust(e.x, e.y - 6, 8);
  }

  function drawCorpse(c) {
    const e = c.e, k = c.t / c.max, of = e.flash, ox = e.x, oy = e.y;
    e.flash = c.max - c.t < 0.08 ? 1 : 0;
    // v1.05: 몸을 따로 그린 뒤 칸 단위로 눕히고 찌그러뜨림 (매끈한 회전 금지)
    const bx = snap2(e.x), by = snap2(oy - 10), wf = e.flash ? 'snapW' : 'snap';
    if (!c[wf]) { const [cv2, g2] = mkCanvas(240, 240), main = ctx; g2.imageSmoothingEnabled = false; g2.setTransform(1, 0, 0, 1, 120 - bx, 170 - by); ctx = g2; try { drawEnemy(e); } finally { ctx = main; } c[wf] = cv2; } // 죽는 순간 한 번만 찍어 둠
    const kq = Math.round((1 - k) * 6) / 6; // 찌그러짐 6단계 — 매 프레임 새 그림을 만들지 않고 단계별 그림을 다시 쓴다
    const rq = Math.round(c.rot / (Math.PI / 6)) * (Math.PI / 6); // 구르는 각도는 12방향으로 끊음
    const t = pxXform(c[wf], 2, rq, 1 + kq * 0.15, 1 - kq * 0.35, false, { pvx: 120, pvy: 170 });
    ctx.save(); ctx.globalAlpha = Math.ceil(Math.min(1, k * 2.5) * DLV) / DLV; /* 사라짐도 단계로 (단계 사이 망점 사본을 만들지 않음) */ ctx.drawImage(t.c, bx - t.ax, snap2(oy - 10 - c.z) - t.ay); ctx.restore();
    e.flash = of; e.x = ox; e.y = oy;
  }

  function addShake(n, ang) {
    shake = Math.max(shake, n);
    if (ang != null) { shakeX += Math.cos(ang) * n * 0.6; shakeY += Math.sin(ang) * n * 0.6; }
  }
