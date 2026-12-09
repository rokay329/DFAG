'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/special_rooms.js — v4.26 코드 재분류 (옛 world.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ 특별한 방 (v0.76): 상인의 노점 · 보물 제단 · 야영지
  // 공통: 2px 칸 · 검은 외곽선 · 왼쪽 위 빛. 그리드에 칠한 뒤 gOutline → gCanvas
  const SP_PAL = { k: '#140c08', R: '#b8342c', r: '#7e2220', C: '#efe2c4', c: '#bba886', S: '#1c130d', w: '#7a5232', W: '#a0703f', b: '#4a3020', B: '#2e1d12',
    y: '#ffd34d', Y: '#c9952a', Z: '#fff4b8', P: '#5a2a6a', p: '#3a1a48', g: '#8a8478', G: '#b4ada0', d: '#4e4a44', D: '#2e2b28',
    '1': '#e0303a', '2': '#4f8dff', '3': '#7ac843', '4': '#e8e0d0', '5': '#c07a3a', '6': '#b05cff', f: '#ff8a2a', F: '#ffe28a', e: '#e2501c', n: '#6a2a1a', N: '#9a3a22' };

  const spGrid = (w, h, fn) => { const g = mkGrid(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) g[y][x] = c; } return g; };

  const spCv = (key, w, h, fn) => art('sp_' + key, () => gCanvas(gOutline(spGrid(w, h, fn)), SP_PAL));

  // 소품 등록 도우미 (3장 부락 소품이 씀)
  function spProp(name, w, h, fn, opt, pal) { if (PROP_MAPS[name]) return; const g = gOutline(spGrid(w, h, fn)); PROP_MAPS[name] = [g.map(r => r.join('')), pal || SP_PAL]; PROPS[name] = Object.assign({ foot: 1 }, opt || {}); }

  // --- 상인의 노점: 줄무늬 차양 · 기둥 · 물건이 놓인 뒷선반 · 동전 간판 / 앞 계산대(보라 천)
  const STALL_W = 84;

  // --- 보물 제단: 금 상감 원형 단 · 금화 더미 · 금 화로 4개 · 위에서 내리는 금빛 기둥
  const GOLDPILE = (v) => spCv('gold' + v, 24, 12, (x, y) => { const e = Math.hypot((x - 11.5) / 12, (y - 11) / (10 + v)); if (e > 1) return null; const h = (x * 7 + y * 13 + v * 5) % 11; return h === 0 ? 'Z' : h === 3 && y > 6 ? (v ? '1' : '2') : h < 4 ? 'y' : (x + y) % 3 ? 'Y' : 'y'; });

  const GOLDBRAZIER = () => spCv('gbraz', 10, 16, (x, y) => { if (y < 4) return Math.abs(x - 4.5) < 4 - y * 0.3 ? (y < 2 ? 'F' : 'f') : null; if (y < 7) return x >= 1 && x <= 8 ? (y === 4 ? 'Z' : 'y') : null; if (y < 14) return x >= 3 && x <= 6 ? (x === 3 ? 'y' : 'Y') : null; return x >= 1 && x <= 8 ? 'Y' : null; });

  function paintTreasureFloor(g, R) {
    const c = R.chest; if (!c) return; const cx = c.x, cy = c.y + 4, st = G.stage;
    if (st === 1) { // 잊힌 성소: 이끼 낀 돌 원판과 들꽃
      for (let y = -40; y <= 40; y += 2) for (let x = -76; x <= 76; x += 2) { const e = Math.hypot(x / 76, y / 40); if (e > 1) continue; const edge = !(Math.hypot((x - 2) / 76, y / 40) <= 1 && Math.hypot((x + 2) / 76, y / 40) <= 1 && Math.hypot(x / 76, (y - 2) / 40) <= 1 && Math.hypot(x / 76, (y + 2) / 40) <= 1); const stone = ((Math.floor((x + 80) / 14) + Math.floor((y + 40) / 10)) % 2), seam = (x + 80) % 14 < 2 || (y + 40) % 10 < 2, moss = Math.sin(x * 0.2 + y * 0.31) > 0.55;
        g.fillStyle = edge ? '#2a2e26' : seam ? '#2e3328' : moss ? (stone ? '#4a6a34' : '#3e5a2c') : stone ? '#6a6a62' : '#5a5a52'; g.fillRect((cx + x) & ~1, (cy + y) & ~1, 2, 2); }
      for (let i = 0; i < 60; i++) { const a = rand(0, TAU), r = rand(76, 150); g.fillStyle = pick(['#e8e0c0', '#e0c040', '#b080e0', '#e07090']); g.fillRect((cx + Math.cos(a) * r) & ~1, (cy + Math.sin(a) * r * 0.5) & ~1, 2, 2); }
      return;
    }
    if (st === 3) { // 약탈품 더미: 짓밟힌 흙·핏자국·흩어진 금화
      for (let y = -46; y <= 46; y += 2) for (let x = -96; x <= 96; x += 2) { const e = Math.hypot(x / 96, y / 46); if (e > 1 || !dith((x + 200) >> 1, (y + 200) >> 1, 1 - e * 0.8)) continue; g.fillStyle = Math.sin(x * 0.13) * Math.cos(y * 0.2) > 0.6 ? '#4a0c0c' : e < 0.5 ? '#2a1a10' : '#3a2416'; g.fillRect((cx + x) & ~1, (cy + y) & ~1, 2, 2); }
      for (let i = 0; i < 70; i++) { const a = rand(0, TAU), r = rand(10, 110); g.fillStyle = pick(['#ffd34d', '#c9952a', '#fff4b8', '#a8aeb6']); g.fillRect((cx + Math.cos(a) * r) & ~1, (cy + Math.sin(a) * r * 0.5) & ~1, 2, 2); }
      return;
    }
    const RX = 66, RY = 34; // 성채 보물고: 금 상감 원형 단
    for (let y = -RY - 4; y <= RY + 4; y += 2) for (let x = -RX - 6; x <= RX + 6; x += 2) {
      const e = Math.hypot(x / RX, y / RY), E = (u, v) => Math.hypot(u / RX, v / RY); if (e > 1.06) continue;
      if (e > 1 && !(E(x - 2, y) <= 1 || E(x + 2, y) <= 1 || E(x, y - 2) <= 1 || E(x, y + 2) <= 1)) continue; // v2.80 바깥 테두리는 1칸만
      const a = Math.atan2(y / RY, x / RX), ray = Math.abs(Math.sin(a * 6)) < 0.12 && e > 0.3 && e < 0.88;
      g.fillStyle = e > 1 ? '#140c08' : e > 0.92 ? '#c9952a' : e > 0.86 ? '#6a5a3a' : ray ? '#c9952a' : e < 0.28 ? (e > 0.22 ? '#ffd34d' : '#5a4a32') : ((x >> 1) + (y >> 1)) % 2 ? '#4a4038' : '#3e352e';
      g.fillRect((cx + x) & ~1, (cy + y) & ~1, 2, 2);
    }
    for (let i = 0; i < 40; i++) { const a = rand(0, TAU), r = rand(70, 120); g.fillStyle = pick(['#ffd34d', '#c9952a', '#fff4b8']); g.fillRect((cx + Math.cos(a) * r) & ~1, (cy + Math.sin(a) * r * 0.55) & ~1, 2, 2); }
  }


  const PEDESTAL = () => spCv('pedestal', 28, 13, (x, y) => { if (y < 5) return Math.abs(x - 13.5) <= 13 - (y === 0 ? 1 : 0) ? (y === 4 ? 'y' : y === 0 ? 'G' : (x + y) % 5 ? 'g' : 'G') : null; if (x < 1 || x > 26) return null; return y === 12 ? 'Y' : (x - 1) % 6 === 0 ? 'D' : y === 7 && x % 3 === 0 ? 'Y' : y > 9 ? 'D' : 'd'; });

  function drawTreasure(R) { // 받침대 (금화 더미·화로 등은 소품으로 배치)
    const c = R.chest, pd = PEDESTAL(); ctx.drawImage(pd, (c.x - pd.width / 2) & ~1, (c.y + 6 - pd.height) & ~1); c.lift = 12;
  }


  function drawTreasureBeam(R) { // 열지 않은 상자 위로 내리는 금빛 기둥 + 떠다니는 금가루
    const c = R && R.chest; if (!c || c.opened || R.type !== 'reward') return;
    const H0 = 150, pulse = 0.75 + 0.25 * Math.sin(time * 2.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const L = pxLayer((Math.round(c.x) - 34) & ~1, (Math.round(c.y - 36) - H0 - 2) & ~1, 72, H0 + 6, true); // v1.17 한 장으로
    for (let y = 0; y < H0; y += 2) { const k = y / H0, hw = Math.round((10 + 18 * k) / 2) * 2; for (let x = -hw; x < hw; x += 2) { const ed = Math.abs(x) / hw; if (!dith((x + 64) >> 1, (y + Math.floor(time * 8)) >> 1, (1 - k * 0.6) * (1 - ed) * 0.55 * pulse)) continue; if (ed < 0.4) L.rect((Math.round(c.x) + x) & ~1, (Math.round(c.y - 36) - (H0 - y)) & ~1, 2, 2, 255, 240, 190, 0.5); else L.rect((Math.round(c.x) + x) & ~1, (Math.round(c.y - 36) - (H0 - y)) & ~1, 2, 2, 255, 200, 90, 0.35); } }
    L.flush(); ctx.restore();
    if (Math.random() < 0.5) G.parts.push({ x: c.x + rand(-20, 20), y: c.y - rand(10, 120), vx: rand(-5, 5), vy: rand(8, 20), t: rand(0.8, 1.4), c: pick(['#ffd34d', '#fff4b8']), g: 0, glow: true });
  }

  // --- 야영지: 큰 모닥불(돌 둘레·장작·삼발이 냄비) · 천막 · 통나무 의자 · 침낭 · 장작더미
  const TENT = () => spCv('camptent', 36, 26, (x, y) => { const h = 24 - Math.abs(x - 17.5) * 1.35; if (y < 25 - h - 1 || y > 24) return x === 17 && y < 25 - h - 1 && y > 25 - h - 4 ? 'b' : null; const door = Math.abs(x - 17.5) < (y - 6) * 0.38 && y > 8; if (door) return y > 20 ? 'S' : 'B'; return x < 17 ? (x % 6 === 0 ? 'c' : 'C') : (x % 6 === 0 ? 'Y' : 'c'); });

  const LOGSEAT = () => spCv('logseat', 28, 8, (x, y) => (x <= 2 || x >= 25) ? (Math.hypot(x <= 2 ? x - 2 : x - 25, y - 3.5) < 3.4 ? (Math.hypot(x <= 2 ? x - 2 : x - 25, y - 3.5) < 1.6 ? 'W' : 'w') : null) : y === 0 ? 'W' : y > 5 ? 'b' : x % 7 === 0 ? 'B' : 'w');

  const BEDROLL = () => spCv('bedroll', 26, 9, (x, y) => x > 21 ? (Math.hypot(x - 22, y - 4) < 4.4 ? (y < 4 ? 'R' : 'r') : null) : (y >= 1 && y <= 7 ? (x % 5 === 0 ? 'C' : y < 3 ? 'R' : 'r') : null));

  const WOODPILE = () => spCv('woodpile', 20, 13, (x, y) => { const row = Math.floor((12 - y) / 4), off = row % 2 ? 2 : 0, cx = (x - off) % 4; if (y > 12 || x - off < 0 || x - off > 19 - row * 4) return null; return cx === 0 ? 'B' : (12 - y) % 4 === 3 ? 'b' : cx === 1 ? 'W' : 'w'; });

  function drawCampFire(b) {
    const x = Math.round(b.x) & ~1, y = Math.round(b.y) & ~1;
    { const rb = srArt('ringBack', G.stage, SR.ringBack); ctx.drawImage(rb, x - rb.width / 2, y - rb.height + 4); } // v1.11 돌 둘레 뒤쪽 반
    // v2.78 엇갈린 장작 (껍질 · 숯 · 잉걸) + 물방울 모양 불꽃 (가장자리 붉게 → 안쪽 노랗게 → 심지 하얗게 · 칸 단위로 일렁임)
    const P2 = (px, py, c) => { ctx.fillStyle = c; ctx.fillRect(px & ~1, py & ~1, 2, 2); };
    for (const sx of [-1, 1]) for (let i = -6; i <= 6; i++) { const px = x + i * 2, py = y - 6 + Math.round(i * sx * 0.5) * 2, end = Math.abs(i) >= 5; // 엇갈린 장작 두 개 (위 껍질 빛 · 아래 숯 · 가운데 잉걸)
      P2(px, py - 2, '#140c08'); P2(px, py, end ? (i * sx > 0 ? '#c8a070' : '#6b4a2a') : Math.abs(i) < 2 ? '#2a1a10' : '#8a6038'); P2(px, py + 2, Math.abs(i) < 3 ? '#ff7020' : '#3a2416'); P2(px, py + 4, '#140c08'); }
    const ft = Math.floor(time * 10), nz = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + ft * 3.1) * 43758.5453; return v - Math.floor(v); };
    for (let yy = 0; yy < 30; yy += 2) { const k = yy / 30, sway = Math.round(Math.sin(time * 5 + yy * 0.22) * 2.5 * k), hw = (11 * (1 - k * 0.92)) * (0.85 + 0.2 * Math.sin(time * 9 + yy * 0.5));
      for (let xx = -12; xx <= 12; xx += 2) { const d = Math.abs(xx - sway) / Math.max(1, hw); if (d > 1 || (d > 0.75 && nz(xx, yy) < 0.4)) continue;
        P2(x + xx, y - 6 - yy, d < 0.3 && k < 0.55 ? '#fff4c8' : d < 0.55 && k < 0.75 ? '#ffd060' : d < 0.8 ? '#ff8a2a' : '#e2501c'); } }
    for (let i = 0; i < 3; i++) { const k = ((time * 1.6 + i / 3) % 1), px = x + Math.round(Math.sin(i * 2.1 + time * 3) * 6), py = y - 34 - Math.round(k * 14); if (nz(i, 9) < 0.7) P2(px, py, k < 0.5 ? '#ff8a2a' : '#e2501c'); } // 떨어져 나가는 불꽃 조각
    { const rf = srArt('ringFront', G.stage, SR.ringFront); ctx.drawImage(rf, x - rf.width / 2, y - 4); } // 앞쪽 반
    if (G.stage === 3) { // 꼬챙이 고기 굽기
      ctx.fillStyle = '#2e1d12'; for (const s of [-1, 1]) { ctx.fillRect(x + s * 18 - 1, y - 24, 2, 22); ctx.fillRect(x + s * 18 - 3, y - 26, 6, 2); }
      ctx.fillStyle = '#140c08'; ctx.fillRect(x - 22, y - 26, 44, 2); const rot = Math.floor(time * 3) % 2;
      ctx.fillStyle = '#140c08'; ctx.fillRect(x - 10, y - 32, 20, 12); ctx.fillStyle = rot ? '#8a3a22' : '#9a4a2a'; ctx.fillRect(x - 8, y - 30, 16, 8); ctx.fillStyle = '#c87040'; ctx.fillRect(x - 6, y - 30, 8, 2); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x + 8, y - 28, 4, 2);
      if (Math.random() < 0.2) G.parts.push({ x: x + rand(-6, 6), y: y - 22, vx: 0, vy: 30, t: 0.3, c: '#ffb050', g: 200 }); // 떨어지는 기름
      return;
    }
    // 삼발이와 냄비
    ctx.fillStyle = '#2e1d12'; for (const [dx, dy] of [[-16, 0], [16, 0]]) for (let k = 0; k < 18; k += 2) ctx.fillRect((x + dx - Math.sign(dx) * k * 0.8) & ~1, (y + dy - k * 1.9) & ~1, 2, 4);
    ctx.fillStyle = '#140c08'; ctx.fillRect(x - 1, y - 36, 2, 8); ctx.fillRect(x - 7, y - 30, 14, 10); ctx.fillStyle = '#4e4a44'; ctx.fillRect(x - 5, y - 28, 10, 6); ctx.fillStyle = '#8a8478'; ctx.fillRect(x - 5, y - 28, 10, 2);
    if (Math.random() < 0.25) G.parts.push({ x: x + rand(-3, 3), y: y - 32, vx: rand(-4, 4), vy: -18, t: 1.2, c: 'rgba(200,200,210,.5)', g: 0 }); // 냄비 김
    if (Math.random() < 0.6) G.parts.push({ x: x + rand(-6, 6), y: y - 14, vx: rand(-10, 10), vy: -rand(30, 60), t: rand(0.6, 1.1), c: pick(['#ffb050', '#ff7030', '#ffe28a']), g: 0, glow: true });
  }

  function drawCamp(R) { // y 정렬 소품: 천막 · 통나무 의자 2 · 침낭 · 장작더미
    const b = G.bonfire; if (!b) return []; const t = TENT(), lg = LOGSEAT(), bd = BEDROLL(), wp = WOODPILE();
    return [
      { y: b.y - 46, d: () => ctx.drawImage(t, (b.x - 92 - t.width / 2) & ~1, (b.y - 46 - t.height + 2) & ~1) },
      { y: b.y - 22, d: () => ctx.drawImage(lg, (b.x - lg.width / 2) & ~1, (b.y - 22 - lg.height + 2) & ~1) },
      { y: b.y + 30, d: () => ctx.drawImage(lg, (b.x - lg.width / 2) & ~1, (b.y + 30 - lg.height + 2) & ~1) },
      { y: b.y + 8, d: () => ctx.drawImage(bd, (b.x + 44) & ~1, (b.y + 8 - bd.height + 2) & ~1) },
      { y: b.y - 30, d: () => ctx.drawImage(wp, (b.x + 48) & ~1, (b.y - 30 - wp.height + 2) & ~1) },
      { y: b.y, d: () => drawCampFire(b) },
    ];
  }

  function paintCampFloor(g, R) { // 불 주변 그을리고 다져진 땅
    const b = { x: CX + 40, y: CY - 10 };
    for (let y = -48; y <= 48; y += 2) for (let x = -96; x <= 96; x += 2) { const e = Math.hypot(x / 96, y / 48); if (e > 1 || !dith((x + 200) >> 1, (y + 200) >> 1, (1 - e) * 0.8)) continue; g.fillStyle = e < 0.25 ? '#1a120c' : e < 0.5 ? '#2a1e14' : '#3a2c1e'; g.fillRect((b.x + x) & ~1, (b.y + y) & ~1, 2, 2); }
    for (let i = 0; i < 18; i++) { g.fillStyle = pick(['#4e4a44', '#2e2b28', '#6b6560']); g.fillRect((b.x + rand(-26, 26)) & ~1, (b.y + rand(-8, 8)) & ~1, 2, 2); } // 재
  }

  // 상점 바닥: 노점 앞에 깔린 큰 직물 깔개
  function paintShopFloor(g, R) { // 상품을 늘어놓은 낡은 누비 깔개 두 장 (가장자리가 해지고 비뚤어짐)
    const pals = [['#6a5030', '#5a4228', '#8a6a40', '#3a5a3a', '#7a3028'], ['#5a4a6a', '#4a3a58', '#7a6a50', '#6a3028', '#4a5a30']];
    for (const [ox, oy, w, h, k] of [[CX - 162, CY + 8, 176, 44, 0], [CX + 6, CY + 12, 158, 40, 1]]) {
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
        const wob = Math.sin(x * 0.11 + k) * 3 + Math.sin(y * 0.3) * 2, ey = y + wob * 0.3, frayed = x < 4 + (y * 7 % 5) || x > w - 6 + (y * 3 % 4) || ey < 2 + (x * 5 % 4) || ey > h - 4 + (x * 3 % 3);
        if (frayed && ((x + y) >> 1) % 3 === 0) continue;
        const patch = (Math.floor((x + 6 * k) / 22) * 7 + Math.floor(y / 14) * 3) % 5, seam = x % 22 === 0 || y % 14 === 0;
        g.fillStyle = frayed ? '#2a1e14' : seam ? '#1e150e' : pals[k][patch]; g.fillRect((ox + x) & ~1, (oy + y + Math.round(wob * 0.3) * 2) & ~1, 2, 2);
      }
    }
  }


  // ---- v0.77: 특별한 방을 챕터별 장면으로 — 생성한 도트 소품을 일반 소품(PROPS)으로 등록해 y정렬·조명·막힘을 그대로 쓴다
  Object.assign(SP_PAL, { m: '#4a7a34', M: '#6e9a4a', h: '#9a7450', H: '#6a4a30', v: '#5a6638', V: '#3c4628', s: '#a8aeb6', q: '#5a6068', o: '#d8d0b8', O: '#a89880' });

  let SP_READY = false;

  // ================================================================ v1.11 특별한 방 다시 그리기 (대장간 수준): 상인 · 모닥불 · 숨은 보고 · 잊힌 틈새
  // 2px 칸 · 검은 외곽선 · 왼쪽 위 빛 · 4단계 명암. 챕터별로 팔레트만 바꿔 같은 물건을 다른 재질로
  const SRPAL = { k: '#0b0a0e',
    o: '#b07c44', O: '#83592f', p: '#5c3c20', P: '#3c2614', // 나무
    e: '#e8705a', r: '#c03c30', R: '#86241e', E: '#4e1214', // 붉은 천
    c: '#f2e4c2', C: '#d0b98c', v: '#a08658', V: '#6a5636', // 생천 · 캔버스
    '1': '#9a94a4', '2': '#706a80', '3': '#4c4758', '4': '#2e2a36', // 돌
    y: '#fff3c0', Y: '#ffd060', g: '#e0a030', G: '#9a6418', // 금
    i: '#e0e4ec', I: '#a8aeb8', j: '#6e747e', J: '#43474f', // 쇠
    m: '#8cc058', M: '#5a8a34', n: '#34522a', N: '#1e3218', // 풀 · 이끼
    u: '#8ac4e8', U: '#4078a8', q: '#b080d8', Q: '#6a3e8a', z: '#3e2458', // 파랑 · 보라
    f: '#ffb040', F: '#ff6a2a', w: '#ffffff', // 불 · 흰빛
    b: '#ece4cc', B: '#bcae8c', x: '#7a6e56', // 뼈
    h: '#b08458', H: '#7a5636', a: '#4e3626', A: '#2e2018', // 털가죽
    d: '#24202a', D: '#16131a', s: '#5a5a62', S: '#3a3a42', l: '#f2f0f6', L: '#cfcbd9', t: '#a29eb2', T: '#68647a', // l~T 대리석
    '5': '#9894a6', '6': '#726e84', '7': '#4e4a60', '8': '#302c3e', '9': '#1e1b28' };
 // v2.80 5~9 어두운 대리석 (비밀방 제단)
  // 챕터별 재질 바꾸기: 키는 SRPAL 글자, 값은 바꿀 색
  const SR_ST = {
    1: {},
    2: { '1': '#a8a4b4', '2': '#7c7890', '3': '#56526a', '4': '#34303e' },
    3: { '1': '#a08868', '2': '#7a6448', '3': '#54442e', '4': '#33281c', c: '#d8b48a', C: '#b08a60', v: '#86643e', V: '#5a4028', r: '#a83a24', R: '#70241a', e: '#d06040' },
  };

  const srPal = st => Object.assign({}, SRPAL, SR_ST[st] || {});

  // v3.19 상점 소품 다시 그림 (비스트로 수레 수준: 재질마다 3~4단 명암 · 왼쪽 위 빛 · 주름 · 결 · 쇠 장식) — 칸 그림 + 외곽선 포함
  const SR_NEW = {"stall":[".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.","k21212121212121212121212121212121212121212121212121212121212121212121k",".krrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwk.","krrrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwwwWrrrrrrRwwwwwk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","krRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWWxrRRRRRswWWWWk","kssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxk","kssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxxXssssssSxxxxxk","kSSsssSSXXxxxXXSSsssSSXXxxxXXSSsssSSXXxxxXXSSsssSSXXxxxXXSSsssSSXXxxxk",".kksss6666xxx6666sss6666xxx6666sss6666xxx6666sss6666xxx6666sss6623xxxk","..k2355555555555555555555555555555555555555555555555555555555555235kk.","..k235344453444J344453444534445344453444535445344453J44534J45344235k..","..k2Z5344423442J344453444534445344452444234445354453J44534J453432Z5k..","..k2353444334JJJJJ4453444534445344453444334445344422222222222344235k..","..k2353444R34JlLLJ4XXX44453444534445G444P3444XXX442333yyY3335344235k..","..k235354rRs4JLlLJxxxxx445344453444gGh4pPq44xxxxx4233yyYYY335354235k..","..k235344wRs5JoooJYzzzZ445344453444wGh4wPq43xXXXv4233yYzYY335344235k..","..k235344rRs4JoooJYwzzZ44cccccccc44gGh3pPq44xwXXv4233YYYYZ335344235k..","..k235344rRs4bJJJ4YWWWZ44XCCRsCCX34gGh4pPq44xWWWv42333YYZ3335344235k..","..k235344rRs4bBn34YzzzZ44CCCsCCCC44gGh4pPq44xXXXv425555555555344235k..","..k235344rRs4bBn34YZZZZ34vvvvvvvv44gGh4pPq44xvvvv453444534445344235k..","..k2352222222222222222222222222222222222222222222222222222222222235k..","..k2354445444444445444444445444444445444444445444444445444444445235k..","..k235343J53444534445344453444534445344453444535445344453444J344235k..","..k235344j53444534445344453444534445344XXX44453Bn45Pq445G444j344235k..","..k23534445344453444534x4534x4534x4534xxxxx44RsYnGhYq4G5h5G45343235k..","..k2Z5354YYYYYYYYY445rrrrsbbbbnppppq34iIIIj44YsBnYhPq4h5h4h453542Z5k..","..k235344z333y333z445rwRRsbwBBnpwPPq34iwIIj44RsBnGhPq34hhh445344235k..","..k235344z444Y444z445rrrrsbbbbnppppq34iWWWj44RsBnGhPq44hhh445344235k..","..k235344z4444444z445rRRRsbBBBnpPPPq34iIIIj34RsBnGhPq44555445344235k..","..k235344zzzzzzzzz445rrrrsbbbbnppppq34ijjjj44RsBnGhPq445h4445344235k..","..k2352222222222222222222222222222222222222222222222222222222222235k..","..k2354445444444445444444445444444445444444445444444445444444445235k..","..k235344J53444534445343453444534445344453544534445344453444J344235k..","..k235344j53444534345344453444534445344453444535445344453444j344235k..","..k2353444534345344453444534445344453444534445344453544534445344235k..","..k2352222222222222222222222222222222222222222222222222222222222235k..","..k2355333333335333333335333333335333333335333333335333333335333235k..","..k2355444444445444444445444444445444444445444444445444444445444235k..","..k2355444444445444444445444444445444444445444444445444444445444235k..","..k2355444444445444444445444444445444444445444444445444444445444235k..","..k235kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk235k..","..k2Z5k........................................................k2Z5k..","..k235k........................................................k235k..","..k235k........................................................k235k..","...kkk..........................................................kkk..."],"counter":[".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.","k2222222122222221222222212222222122222221222222212222k","k3333333333433333333334333333333343333333333433333333k",".kzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYzYk.",".kPppPPPqqQPppPPPqqQPppPPPqqQPppPPPqqQPppPPPqqQPppPPk.",".kPppPPPqqQPppPPPqqQPppPPPYqQPppPPPqqQPppPPPqqQPppPPk.",".kPppPPPqqQPppPPPqqQPppPPYyYQPppPPPqqQPppPPPqqQPppPPk.",".kPppPPPqqQPppPPPqqQPppPPPYzQPppPPPqqQPppPPPqqQPppPPk.",".kPppPPPqqQPppPPPqqQPppPPPqqQPppPPPqqQPppPPPqqQPppPPk.",".kqqqqqqQQQqqqqqqQQQqqqqqqQQQqqqqqqQQQqqqqqqQQQqqqqqk.","..kYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkYkkk..","...k.kzk.k.kzk.k.kzk.k.kzk.k.kzk.k.kzk.k.kzk.k.kzk...."],"stand":[".kkkkkkkkkkkkkkkkkk.","krwrrrrrrrrrrrrrrrrk","kRRssRRssRRssRRssRRk","kRRssRRssRRssRRssRRk","kRRssRRssRRssRRssRRk","kszYzYzYzYzYzYzYzYsk",".k3kk5kkkkkkkk5kk3k.",".k3kk5k......k5kk3k.",".k3kk5k......k5kk3k.",".k3kk5k......k5kk3k.",".k5k.k........k.k5k.","..k..............k.."],"banner":["kkkCkkkkCkkk","Y2222222222Y","z4444444444z","kzgGGhhGGhZk","kzYYYYYYYYZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgYGYYGYhZk","kzgyYYYYYhZk","kzgyYRsYYhZk","kzgZZZZZZhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk","kzgGGhhGGhZk",".kGGGGhhhhk.","..kGGGhhhk..","...kGGhhk...","....kGhk....",".....kk.....","............","............","............"],"banner_2":["kkkCkkkkCkkk","Y2222222222Y","z4444444444z","kzBnnNNnnNZk","kzYYYYYYYYZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnYYNnYNZk","kzBzYzNnzNZk","kzBnYYYYzNZk","kzBzzYYznNZk","kzBnnYYznNZk","kzBnYzznnNZk","kzBnzNzYnNZk","kzBznNNzzNZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnnNNnnNZk","kzBnnNNnnNZk",".knnnnNNNNk.","..knnnNNNk..","...knnNNk...","....knNk....",".....kk.....","............","............","............"],"banner_3":["kkkCkkkkCkkk","Y2222222222Y","z4444444444z","kzrRRssRRsZk","kzYYYYYYYYZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRwwWRRsZk","kzrwwWWWRsZk","kzrwkWWkRsZk","kzrWWWxxRsZk","kzrRWxxRRsZk","kzrRxWxWRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk","kzrRRssRRsZk",".kRRRRssssk.","..kRRRsssk..","...kRRssk...","....kRsk....",".....kk.....","............","............","............"]};

  const SR_NEWPAL = {"k":"#0b0a0e","1":"#e0b07a","2":"#c89260","3":"#a06e40","4":"#7a4e2a","5":"#5a3a20","6":"#3a2416","r":"#f07060","R":"#d84a4a","s":"#a8303a","S":"#7a2028","w":"#fffaf0","W":"#f4ead6","x":"#d4c4a4","X":"#b0a080","p":"#d8a8f0","P":"#a868d8","q":"#7a40a8","Q":"#4e2870","b":"#b8e0f8","B":"#7ab0d8","n":"#4a7aa8","N":"#2a4a70","g":"#b8e890","G":"#6cc048","h":"#4a9a34","H":"#2a6a24","y":"#fff4c0","Y":"#f2c84a","z":"#d8a030","Z":"#9a6a18","i":"#d8dce4","I":"#a8aeb8","j":"#6a6e78","J":"#3e4250","l":"#fff9d8","L":"#ffe08a","o":"#ffb050","O":"#e07a30","c":"#e8d8b8","C":"#c0a880","v":"#8a7458"};

  const srArt = (k, st, fn) => art('sr_' + k + '_' + st, () => { const nk = SR_NEW[k + '_' + st] || SR_NEW[k]; return nk ? gCanvas(fromRows(nk), SR_NEWPAL) : gCanvas(fn(st), srPal(st)); });
 // 벽 깃발은 장마다 색 (2 파랑 · 3 붉은 해골)
  const SR = {};

  // 판자 (세로결): x0~x1 너비, 왼쪽이 밝음
  const plank = (x, w) => x === 0 ? 'o' : x === w - 1 ? 'p' : 'O';


  // ---- 상인 ----------------------------------------------------------------
  // 노점 뒤편: 줄무늬 차양(물결 끝단) · 두 기둥 · 판자 벽 · 선반 2단(병·단지·두루마리·작은 함) · 매단 등 · 동전 간판
  SR.stall = st => { const W = 70, H = 50, g = FG.mk(W, H);
    // 판자 벽
    FG.rect(g, 6, 12, W - 7, 44, (x, y) => (x - 6) % 7 === 0 ? 'P' : (x - 6) % 7 === 1 ? 'O' : ((x * 5 + y * 3) % 23 === 0 ? 'P' : 'p'));
    // 선반 2단
    for (const sy of [24, 35]) { FG.rect(g, 6, sy, W - 7, sy, 'o'); FG.rect(g, 6, sy + 1, W - 7, sy + 1, 'P'); for (const bx of [10, W - 11]) FG.rect(g, bx, sy + 2, bx, sy + 3, 'P'); }
    // 윗단 물건: 병 · 단지 · 두루마리 · 병
    const bottle = (x, y, c1, c2) => { FG.rect(g, x + 1, y - 7, x + 1, y - 6, 'V'); FG.put(g, x + 1, y - 8, 'v'); FG.rect(g, x, y - 5, x + 2, y - 1, (xx, yy) => xx === x ? (yy === y - 5 ? 'w' : c1) : c2); };
    const jar = (x, y, c1, c2) => { FG.rect(g, x + 1, y - 5, x + 3, y - 5, 'v'); FG.rect(g, x, y - 4, x + 4, y - 1, (xx, yy) => xx === x ? c1 : xx === x + 4 || yy === y - 1 ? c2 : (yy === y - 3 && xx === x + 1 ? 'c' : c1)); };
    const scroll = (x, y) => { FG.rect(g, x, y - 3, x + 7, y - 1, (xx, yy) => yy === y - 3 ? 'c' : yy === y - 1 ? 'v' : 'C'); FG.put(g, x + 3, y - 2, 'r'); FG.put(g, x + 3, y - 3, 'R'); };
    bottle(9, 23, 'e', 'R'); bottle(13, 23, 'u', 'U'); jar(18, 23, 'h', 'H'); scroll(25, 23); bottle(35, 23, 'm', 'M'); bottle(39, 23, 'q', 'Q'); jar(44, 23, 'C', 'v'); scroll(51, 23); bottle(60, 23, 'Y', 'G');
    // 아랫단: 작은 함 · 천 두루마리 · 단지 · 해골잔(3)/촛대(2)/허브다발(1)
    FG.rect(g, 9, 29, 17, 33, (x, y) => y === 29 ? 'g' : x === 9 ? 'o' : x === 17 || y === 33 ? 'p' : y === 31 ? 'G' : 'O'); FG.put(g, 13, 31, 'Y');
    for (const [x, c1, c2] of [[21, 'r', 'R'], [26, 'u', 'U'], [31, 'm', 'M']]) FG.rect(g, x, 30, x + 4, 34, (xx, yy) => yy === 30 ? 'c' : xx === x ? c1 : xx === x + 4 ? c2 : (yy % 2 ? c1 : c2));
    jar(39, 34, 'I', 'j'); jar(46, 34, 'e', 'R');
    if (st === 3) { FG.ell(g, 57, 31, 3, 2.6, (dx, dy) => dx + dy < -1 ? 'b' : dx + dy > 1.5 ? 'x' : 'B'); FG.put(g, 56, 31, 'k'); FG.put(g, 58, 31, 'k'); }
    else if (st === 2) { FG.rect(g, 57, 29, 57, 34, 'j'); FG.rect(g, 55, 34, 59, 34, 'J'); FG.put(g, 57, 28, 'c'); FG.put(g, 57, 27, 'f'); }
    else { for (const x of [55, 57, 59]) FG.line(g, 57, 34, x, 28, 'M'); FG.put(g, 55, 28, 'm'); FG.put(g, 59, 28, 'm'); FG.put(g, 57, 28, 'Y'); FG.rect(g, 56, 33, 58, 33, 'v'); }
    // 아래 판자 받침
    FG.rect(g, 6, 40, W - 7, 44, (x, y) => y === 40 ? 'o' : (x - 6) % 9 === 0 ? 'P' : 'O');
    // 기둥 2개
    for (const x0 of [3, W - 6]) FG.rect(g, x0, 6, x0 + 2, H - 1, (x) => plank(x - x0, 3));
    // 차양: 줄무늬 · 위는 밝고 아래는 어두움 · 물결 끝단
    for (let y = 0; y <= 14; y++) for (let x = 0; x < W; x++) {
      const inset = Math.max(0, 3 - y); if (x < inset || x > W - 1 - inset) continue;
      const sx = Math.floor(x / 7), red = sx % 2 === 0, lx = x % 7;
      if (y >= 11) { const bump = Math.hypot(lx - 3, (y - 10.5) * 1.3); if (bump > 3.6) continue; }
      let c = red ? (y < 3 ? 'e' : y < 9 ? 'r' : 'R') : (y < 3 ? 'c' : y < 9 ? 'C' : 'v');
      if (lx === 0) c = red ? 'R' : 'v'; // 주름
      if (y === 9) c = red ? 'E' : 'V';
      FG.put(g, x, y, c);
    }
    FG.rect(g, 1, 0, W - 2, 0, 'p'); // 위 장대
    // 매단 등 (왼쪽) · 동전 간판 (오른쪽)
    FG.rect(g, 15, 13, 15, 15, 'J'); FG.rect(g, 13, 16, 17, 16, 'J'); FG.rect(g, 13, 17, 17, 20, (x, y) => x === 13 || x === 17 ? 'J' : y === 17 ? 'y' : 'Y'); FG.rect(g, 14, 21, 16, 21, 'J');
    FG.rect(g, 52, 13, 52, 14, 'J'); FG.rect(g, 58, 13, 58, 14, 'J'); FG.rect(g, 50, 15, 60, 21, (x, y) => x === 50 || y === 15 ? 'o' : x === 60 || y === 21 ? 'P' : 'O');
    FG.ell(g, 55, 18, 2.4, 2.4, (dx, dy) => dx + dy < -1 ? 'y' : dx + dy > 1.2 ? 'G' : 'Y'); FG.put(g, 55, 18, 'g');
    return gOutline(g); };

  // 노점 앞 계산대: 판자 + 늘어진 보라 천(금테·술)
  SR.counter = st => { const W = 54, H = 12, g = FG.mk(W, H);
    FG.rect(g, 0, 0, W - 1, 1, (x, y) => y === 0 ? 'o' : 'O');
    FG.rect(g, 1, 2, W - 2, 9, (x, y) => { const fold = (x % 9); if (y === 2) return 'g'; if (y === 9) return x % 3 === 1 ? 'Y' : 'G'; return fold === 0 ? 'z' : fold < 3 ? 'q' : fold > 6 ? 'z' : 'Q'; });
    for (let x = 2; x < W - 2; x += 4) FG.put(g, x, 10, 'g');
    FG.put(g, Math.floor(W / 2), 5, 'Y'); FG.put(g, Math.floor(W / 2) - 1, 5, 'g'); FG.put(g, Math.floor(W / 2) + 1, 5, 'g'); FG.put(g, Math.floor(W / 2), 4, 'g'); FG.put(g, Math.floor(W / 2), 6, 'g');
    return gOutline(g); };

  // 물건 진열대: 다리 넷 + 붉은 천 덮개(금테)
  SR.stand = st => { const W = 20, H = 12, g = FG.mk(W, H);
    for (const x of [2, W - 3]) FG.rect(g, x, 5, x, H - 1, (xx, y) => y === H - 1 ? 'P' : 'p'); for (const x of [4, W - 5]) FG.rect(g, x, 5, x, H - 2, 'P');
    FG.rect(g, 0, 0, W - 1, 1, (x, y) => y === 0 ? 'e' : 'r'); FG.rect(g, 0, 2, W - 1, 4, (x, y) => y === 4 ? (x % 2 ? 'Y' : 'G') : x % 5 === 0 ? 'R' : 'r');
    return gOutline(g); };


  // ---- 모닥불 --------------------------------------------------------------
  // 돌 둘레(앞뒤 반쪽으로 나눠 불꽃이 사이에): 크기 제각각 돌 + 그을음
  SR.ringBack = st => { const W = 32, H = 10, g = FG.mk(W, H);
    for (let i = 0; i < 6; i++) { const a = Math.PI + (i + 0.5) / 6 * Math.PI, cx = 16 + Math.cos(a) * 12.5, cy = 7 + Math.sin(a) * 4.6, r = i % 3 === 1 ? 2.7 : 2.2; FG.ell(g, cx, cy, r + 0.9, r * 0.8 + 0.9, 'k'); FG.ell(g, cx, cy, r, r * 0.8, (dx, dy) => dx + dy < -0.8 ? '1' : dx + dy > 1 ? '3' : '2'); }
    return gOutline(g); };

  SR.ringFront = st => { const W = 34, H = 10, g = FG.mk(W, H);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI, cx = 17 + Math.cos(a) * 13.5, cy = 2.8 + Math.sin(a) * 4.8, r = i % 2 ? 2.9 : 2.4; FG.ell(g, cx, cy, r + 0.9, r * 0.8 + 0.9, 'k'); FG.ell(g, cx, cy, r, r * 0.8, (dx, dy) => dx + dy < -0.8 ? '1' : dx + dy > 1 ? '4' : '2'); FG.put(g, Math.round(cx - r * 0.4), Math.round(cy - r * 0.4), 'b'); }
    return gOutline(g); };

  // 통나무 의자: 나무껍질 결 · 잘린 단면 나이테 · 이끼(1)
  SR.log = st => { const W = 32, H = 10, g = FG.mk(W, H);
    FG.rect(g, 3, 1, W - 4, 8, (x, y) => y === 1 ? 'O' : y === 8 ? 'P' : (x * 3 + y * 7) % 11 === 0 ? 'P' : y < 4 ? (x % 5 === 0 ? 'p' : 'O') : 'p');
    for (const cx of [3, W - 4]) FG.ell(g, cx, 4.5, 2.6, 3.8, (dx, dy, q) => q > 0.7 ? 'O' : q > 0.35 ? 'h' : 'c');
    if (st === 1) for (const x of [10, 11, 12, 20, 21]) FG.put(g, x, 1, x % 2 ? 'm' : 'M');
    if (st === 3) { FG.ell(g, 16, 1.2, 4, 1.5, (dx) => dx < 0 ? 'h' : 'H'); } // 털가죽 깔개
    return gOutline(g); };


  // ---- 숨은 보고 --------------------------------------------------------------
  // 키 큰 화로: 받침 · 기둥 · 넓은 그릇 (불꽃은 따로 움직임)
  // v2.80 화로대 작게: 세 발 · 마디 기둥 · 넓은 그릇 · 숯 (0 9 % & = 챕터 재질 밝은→어두운)
  const BRAZ2 = ["..............", "..............", ".kkkkkkkkkkkk.", "kddFddFddFDDDk", "0000099999%%%%", "k0009999%%%&&k", "k0009999%%%&&k", ".k009999%%%&k.", "..kkk999%kkk..", ".....k0&k.....", ".....k0&k.....", ".....k0&k.....", "....k99%%k....", ".....k0&k.....", ".....k0&k.....", "....kk0&k.....", "...k%%9&&k....", "..kk%k9&k&k...", ".k%%%k9&kk&kk.", "k0%kkk9&k.k&&k"];

  SR.brazier = st => { const m = st === 2 ? ['y', 'Y', 'g', 'G'] : st === 3 ? ['I', 'j', 'J', 'S'] : ['1', '2', '3', '4'], M = { '0': m[0], '9': m[1], '%': m[2], '&': m[3] }; return fromRows(BRAZ2).map(r => r.map(c => M[c] || c)); };

  // 금화 더미: 동전 결 · 보석 · 금잔 · 왕관
  // v2.80 보물 더미(큰 언덕 · 흘러내린 동전 · 금잔 · 왕관 · 보석)와 금화 더미(낮은 더미 · 동전 탑)를 따로
  const GOLD2 = ["......................................", "......................................", "......................................", "...................kk.................", "..................kYYkk.kk..k.........", "...........kkkkkkkyYYYYkYYkkYk........", "..........kyyyyyyyGYYyYYYYYYYk........", ".......kkkyyYYYYYGYGYyqYrYYuYk........", "......kyYYYGGyyYGYyYYGGGGGGGGgk.......", "......kywYYGYYYYYYYggggggggggYgk......", "......kyYYYGYGYYYYGyGggggyggggGGk.....", "....kkyyYYYGYYYGYgGgggGgggwggGGGk.....", "...kyyGGygYGYYwgggGyggygGgugGGGGGk....", "..kyYYYYYgyYYGrygggyggggggGGGGGGGGk...", ".kGGYyYGGGGGggGgggggGggYGGGYGGGGGGYk..", ".kYYGyYYYYYgggggGggygggGGGGGGYGwGYGGk.", "kyYyyywyYYggggGyyGgGYgGGGGGGGGGmYGGGGk", "kYYGYYqYggGGygGGgggwgGGGGGYGGGGGGGGGGk", ".kGYYyygggggGygggYgrGGGGGGGGGGGGGGGGk.", "..kYGYggGggggGgGgYGGGGGGGGGGGGGGGYGk.k", "k..kGgGggggggggGgGGGYGGGGGGGGGGGGGk.kg", "Yk..kkkgggggggYYGGGGGGGGGGGGGGGkkk.k.k", "k.k....kkkkkggGGGYGGGGGGGGkkkkk...kgk.", ".kYk....kYk.kkkkkkkkkkkkkk..kgk....k.."], COINS2 = ["........................", "........................", "........................", ".........kkkkkk.........", ".......kkyywYYYkk.......", "......kyyYYrYYYYYk......", "...kkkyYGYyYYYYggyk.....", "..kyYGYYyYYyYYuggGgk....", "..kygGYYqyYyggggggggk...", "..kyYGYYYGYgggggygyYGk..", ".kyygGYYyggggggggGygGYk.", "kyYyYGYYggGggyggGGyYGGGk", "kYYygGggggggggGGGGygGGGk", "YkkYYgygGggGgGYGGGGGGkk.", "k..kkkgggggGGGGGGGkkk.k.", "..kYk.kkkkkkkkkkkk...kgk"];

  SR.gold = st => fromRows(GOLD2);

  SR.coins = st => fromRows(COINS2);

  // 수호 석상: 받침 위에 칼을 짚은 기사 (1 이끼 낀 돌 · 2 흰 대리석 · 3 나무 토템 우상)
  // v2.77 수호 석상 (외곽선은 1칸만): 재의 제단 근위기사와 같은 비율(큰 투구 · 짧은 몸) + 깃털 장식 · 뒤로 늘어진 망토 · 받침 (1 이끼 돌 · 2 흰 대리석과 금 · 4 잿빛). 3장은 나무 토템 그대로
  const STATUE_K = ["...........kkk......", "..........ka12k.....", ".........ka1k33k....", "........k121kk44k...", "........kkkk..k4k...", ".......k1a13k..k....", "......kkk13kkk......", ".....k1a111223k.....", "....k1a12222223k....", "....kGGGGGGGGG4k....", "....k44e444e444k....", "....k1222422223k....", ".....kk12k223kk.....", "...kk1112GGGk33kk...", "..k1a111kGGk22233k..", "..k1122k1GG3k2233k..", "..k112k1aGG33k233k..", "...kkkGGGGGGGGGkk...", "..k2k4122a32234k4k..", ".k22k4122a32334k44k.", ".k22k4122a32334k44k.", ".k22k412Ga3G334k44k.", "k222k4421a33344k444k", "k222k44k1a33k44k444k", "k22k44k111k33k44k44k", "k22kkkkkk33kkkkkk44k", "kkkkkkkkkkkkkkkkkkkk", "ka11111111111111123k", "k222222222222222234k", ".kkkkkkkkkkkkkkkkkk.", ".k1222222222222224k.", ".k133PPPPPPPPPP334k.", ".k13P3333333333P34k.", ".k133PPPPPPPPPP334k.", ".k1333333333333334k.", "kkkkkkkkkkkkkkkkkkkk", "ka1111111111111113kk", "k444444444444444444k", "kkkkkkkkkkkkkkkkkkkk"];

  const STATUE_MAT = { 1: { a: 'L', G: '3', P: 'n', e: '4' }, 2: { a: 'l', G: 'g', P: 'G', e: '4' }, 4: { a: 'L', G: '3', P: '4', e: '4' } };

  SR.statue = st => { if (st !== 3) { const M = STATUE_MAT[st] || STATUE_MAT[1]; const rows = STATUE_K.map(r => [...r].map(c => M[c] || c));
      if (st === 1) [[7, 7], [6, 8], [10, 5], [3, 14], [4, 15], [4, 14], [16, 20], [17, 21], [2, 23], [3, 22], [3, 27], [4, 27], [5, 28], [15, 27], [3, 31], [16, 34], [2, 36], [3, 36]].forEach(([x, y], i) => { if ('1234LIl'.includes(rows[y][x])) rows[y][x] = i % 2 ? 'm' : 'M'; }); // 이끼
      return fromRows(rows.map(r => r.join(''))); }
    const W = 22, H = 46, g = FG.mk(W, H), m = ['1', '2', '3', '4'];
    FG.rect(g, 1, 38, 20, 45, (x, y) => y === 38 ? m[0] : y === 45 || x === 20 ? m[3] : y === 41 ? m[3] : x === 1 ? m[1] : m[2]); // 받침
    FG.rect(g, 3, 36, 18, 37, (x, y) => y === 36 ? m[0] : m[2]);
    if (st === 3) { // 토템: 쌓인 얼굴 셋 + 날개
      for (const [y0, ey] of [[4, 'F'], [15, 'Y'], [26, 'F']]) { FG.rect(g, 5, y0, 16, y0 + 10, (x, y) => x === 5 ? 'o' : x === 16 ? 'p' : y === y0 ? 'o' : y === y0 + 10 ? 'P' : 'O');
        FG.rect(g, 7, y0 + 3, 8, y0 + 4, ey); FG.rect(g, 13, y0 + 3, 14, y0 + 4, ey); FG.rect(g, 8, y0 + 7, 13, y0 + 8, (x, y) => (x % 2) ? 'b' : 'k'); }
      FG.rect(g, 0, 15, 4, 17, (x, y) => y === 15 ? 'e' : 'r'); FG.rect(g, 17, 15, 21, 17, (x, y) => y === 15 ? 'e' : 'R'); FG.rect(g, 8, 0, 13, 3, (x, y) => y === 0 ? 'b' : 'B');
      return gOutline(g); }
    // 망토 (뒤, 아래로 넓어짐)
    for (let y = 12; y <= 35; y++) { const hw = 6 + (y - 12) * 0.16; for (let x = Math.ceil(11 - hw); x <= Math.floor(11 + hw); x++) FG.put(g, x, y, x - 11 < -hw + 1.5 ? m[1] : x - 11 > hw - 2 ? m[3] : m[2]); }
    for (let y = 20; y <= 35; y += 1) { FG.put(g, 6, y, m[3]); FG.put(g, 16, y, m[3]); } // 망토 주름
    // 몸통 (갑옷) · 허리띠 · 다리
    FG.rect(g, 8, 12, 14, 24, (x, y) => x === 8 ? m[0] : x === 14 ? m[2] : y === 21 ? m[3] : (y === 13 && x < 12) ? m[0] : m[1]);
    FG.rect(g, 8, 25, 10, 35, (x) => x === 8 ? m[0] : m[1]); FG.rect(g, 12, 25, 14, 35, (x) => x === 14 ? m[3] : m[2]);
    // 어깨받이
    FG.ell(g, 7, 12.5, 2.6, 2, (dx, dy) => dx + dy < -0.5 ? m[0] : m[1]); FG.ell(g, 15, 12.5, 2.6, 2, (dx, dy) => dx + dy < -0.5 ? m[1] : m[3]);
    // 투구 + 깃털장식 + 눈구멍
    FG.ell(g, 11, 7, 3.6, 4, (dx, dy) => dx + dy < -1.5 ? m[0] : dx + dy > 2 ? m[3] : m[1]); FG.rect(g, 9, 7, 13, 7, m[3]); FG.put(g, 11, 8, m[3]); FG.rect(g, 10, 10, 12, 11, m[2]);
    FG.rect(g, 10, 1, 11, 3, (x) => x === 10 ? m[0] : m[1]); FG.rect(g, 12, 0, 14, 2, (x, y) => y === 0 ? m[1] : m[2]); FG.put(g, 15, 2, m[2]);
    // 짚은 칼: 손잡이 · 가로날 · 칼날 (밝은 면 + 어두운 날선)
    FG.rect(g, 11, 14, 11, 16, m[3]); FG.put(g, 11, 13, m[0]);
    FG.rect(g, 9, 17, 13, 18, (x, y) => y === 17 ? m[0] : m[2]); FG.rect(g, 7, 18, 15, 18, (x) => x === 7 ? m[0] : x === 15 ? m[3] : m[2]);
    FG.rect(g, 10, 19, 12, 36, (x, y) => x === 10 ? m[0] : x === 12 ? m[3] : y > 33 ? m[2] : m[1]);
    if (st === 1) for (const [x, y] of [[5, 11], [6, 11], [7, 12], [16, 30], [17, 31], [5, 38], [6, 38], [7, 39], [14, 38], [3, 44], [18, 40], [11, 4]]) FG.put(g, x, y, (x + y) % 2 ? 'm' : 'M'); // 이끼
    if (st === 2) { FG.put(g, 11, 22, 'Y'); FG.put(g, 11, 23, 'g'); FG.rect(g, 3, 41, 18, 41, 'g'); } // 금 장식
    return gOutline(g); };

  // 걸개 깃발 (숨은 보고·상인): 장대 + 천 + 문장
  SR.banner = st => { const W = 16, H = 40, g = FG.mk(W, H), L = st === 3 ? ['h', 'H', 'a', 'A'] : st === 2 ? ['u', 'U', 'z', 'D'] : ['m', 'M', 'n', 'N'];
    FG.rect(g, 0, 0, 15, 1, (x, y) => y === 0 ? 'o' : 'p');
    FG.rect(g, 2, 2, 13, 30, (x, y) => x === 2 ? L[0] : x === 13 ? L[3] : x === 3 || x === 12 ? 'g' : y === 3 ? 'g' : (x % 4 === 0 ? L[2] : L[1]));
    for (let x = 2; x <= 13; x++) { const d = Math.abs(x - 7.5); for (let y = 31; y < 31 + Math.max(0, 6 - d * 0.9); y++) FG.put(g, x, y, x < 7 ? L[1] : L[2]); }
    // 문장: 왕관(1·2) / 해골(3)
    if (st === 3) { FG.ell(g, 7.5, 14, 3, 3, (dx, dy) => dy > 1.5 ? 'B' : 'b'); FG.put(g, 6, 14, 'k'); FG.put(g, 9, 14, 'k'); FG.rect(g, 6, 17, 9, 18, (x) => x % 2 ? 'b' : 'k'); }
    else { FG.rect(g, 4, 13, 11, 16, (x, y) => y === 16 ? 'G' : x === 4 ? 'y' : 'Y'); for (const x of [4, 7, 8, 11]) FG.put(g, x, 12, 'Y'); FG.put(g, 7, 15, 'r'); FG.put(g, 8, 15, 'r'); }
    return gOutline(g); };


  // ---- 잊힌 틈새 --------------------------------------------------------------
  // 대리석 제단: 윗판(상자가 놓이는 면) · 금테 두른 몸체 · 보랏빛 룬 판 · 계단 받침, 대리석 결
  // ---- 배치: 큰 물건은 뒷벽을 따라 (가운데 북문 자리는 비움), 가운데는 그 방의 쓰임새, 아래 모서리엔 잡동사니
  // ================================================================ v2.78 시설물 정비 B: 모닥불 방 · 잊힌 틈새 · 상인 등불 (진엔딩 시설과 같은 품질 · 외곽선 1칸 · 왼쪽 위 빛)
  { const hh = (x, y, s = 0) => { const v = Math.sin(x * 12.9898 + y * 78.233 + s * 37.7) * 43758.5453; return v - Math.floor(v); };
    // 통나무 의자: 위가 밝은 껍질 · 세로 껍질 골 · 양끝도 껍질로 둥글게(단면 안 보임) · 이끼(1) / 붉은 깔개(2) / 털가죽(3)
    SR.log = st => { const W = 34, H = 12, g = FG.mk(W, H);
      FG.rect(g, 3, 1, W - 5, 10, (x, y) => { const seg = Math.floor((x + y * 3) / 4), dash = y >= 3 && y <= 8 && hh(seg, y, 3) < 0.28; return y <= 2 ? 'O' : y >= 9 ? 'P' : dash ? (y <= 4 ? 'p' : 'P') : y <= 4 ? 'o' : 'p'; }); // 결을 따라 짧게 끊긴 껍질 골
      for (const cx of [3, W - 5]) FG.ell(g, cx + (cx < 10 ? 0 : 1), 5.5, 2.8, 4.6, (dx, dy) => dy < -2.5 ? 'O' : dy > 2.5 ? 'P' : dx * (cx < 10 ? -1 : 1) > 1.4 ? 'P' : 'p'); // 끝도 껍질로 둥글게 (단면 안 보임)
      if (st === 1) for (const [x, y] of [[9, 1], [10, 1], [11, 1], [10, 2], [19, 1], [20, 1], [24, 2], [25, 1]]) FG.put(g, x, y, (x + y) % 2 ? 'm' : 'M');
      if (st === 2) FG.rect(g, 12, 1, 20, 3, (x, y) => y === 3 ? (x % 2 ? 'g' : 'R') : y === 1 ? 'e' : 'r');
      if (st === 3) FG.ell(g, 16, 2, 6, 1.8, (dx, dy) => (dx < 0 ? 'h' : 'H'));
      return gOutline(g); };
    // 불 둘레 돌: 둥근 돌마다 위 빛 · 아래 그늘 · 반짝이는 결 · 그을음
    const stone = (g, cx, cy, r, front) => FG.ell(g, cx, cy, r, r * 0.78, (dx, dy, q) => q > 0.7 && dy > 0 ? '4' : dx + dy * 1.3 < -r * 0.55 ? '1' : dx + dy > r * 0.6 ? (front ? '3' : '4') : (front ? '2' : '3')); // 위 빛 · 아래 그늘 · 그을린 밑동
    SR.ringBack = st => { const W = 34, H = 12, g = FG.mk(W, H);
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI, r = 2.2 + hh(i, 1) * 0.8; stone(g, 17 + Math.cos(a) * 13, 8 + Math.sin(a) * 5, r, false); }
      return gOutline(g); };
    SR.ringFront = st => { const W = 36, H = 12, g = FG.mk(W, H);
      for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * Math.PI, r = 2.6 + hh(i, 2) * 0.8; stone(g, 18 + Math.cos(a) * 14, 3 + Math.sin(a) * 5, r, true); }
      return gOutline(g); };
    // 잊힌 틈새 제단: 위 판(대리석 결 · 금 테) · 몸통 새김판(금 테두리 · 보랏빛 보석) · 양 끝 촛대 · 계단 받침
    // v2.80 돌은 어두운 대리석(5~9, 왼쪽 위 빛 · 오른쪽 그늘 · 결) · 붉은 융은 윗판에만 넓게 걸침(모서리에서 부풂 · 물결 단 · 금 테 · 금실 마름모 · 술)
    SR.altar = st => { const W = 50, H = 22, g = FG.mk(W, H), vein = (x, y) => hh(x, y, 5) < 0.09, sh = (x, a, b, c) => x < 16 ? a : x < 36 ? b : c;
      FG.rect(g, 0, 19, W - 1, 21, (x, y) => y === 19 ? (x < W - 8 ? '5' : '6') : y === 21 ? '9' : x === 0 ? '6' : vein(x, y) ? '6' : sh(x, '6', '7', '8')); // 계단 받침
      FG.rect(g, 4, 6, W - 5, 18, (x, y) => x === 4 ? '5' : x === 5 ? '6' : x === W - 5 ? '9' : x === W - 6 ? '8' : y === 18 ? '8' : y === 6 ? '9' : vein(x, y) ? sh(x, '5', '6', '7') : sh(x, '6', '7', '8')); // 몸통 (윗판 아래 그늘 한 줄)
      FG.rect(g, 1, 1, W - 2, 5, (x, y) => y === 1 ? '5' : y === 5 ? '8' : x === 1 ? '5' : x === W - 2 ? '8' : y === 4 ? ((x % 2) ? 'g' : 'Y') : vein(x, y) ? sh(x, '5', '5', '6') : y === 2 ? sh(x, '5', '6', '6') : sh(x, '6', '6', '7')); // 위 판 · 금 테
      FG.rect(g, 8, 8, W - 9, 16, (x, y) => (x === 8 || x === W - 9 || y === 8 || y === 16) ? ((x + y) % 2 ? 'g' : 'G') : y === 9 || x === 9 ? '9' : '8'); // 새김판 금 테두리 · 안쪽 그늘
      for (const gx of [13.5, W - 14.5]) { FG.ell(g, gx, 12.5, 2.4, 1.7, (dx, dy) => dx + dy < -1 ? 'q' : dx + dy > 1 ? 'z' : 'Q'); FG.put(g, Math.round(gx - 1), 12, 'w'); } // 양쪽 보석
      for (let x = 9; x <= 40; x++) { const t = (x - 9) / 31, hem = 8 + ((x - 9) % 6 < 3 ? 0 : 1) + (x === 9 || x === 40 ? -1 : 0), fold = (x - 9) % 5; // 위에만 넓게 걸친 붉은 융 (모서리를 감싸며 부풂 · 아래 끝은 물결 단 · 금 테)
        for (let y = 1; y <= hem; y++) FG.put(g, x, y, y === hem ? (x % 2 ? 'Y' : 'g') : (x === 9 || x === 40) && y > 3 ? (x === 9 ? 'g' : 'G') : y <= 3 ? (t < 0.6 ? 'e' : 'r') : y <= 5 ? (t < 0.7 ? 'r' : 'R') : fold === 1 && t < 0.5 ? 'e' : fold <= 2 ? (t > 0.7 ? 'R' : 'r') : fold === 3 ? 'R' : 'E');
        if ((x - 9) % 6 === 1) { FG.put(g, x, hem + 1, 'g'); FG.put(g, x, hem + 2, 'G'); } } // 술
      FG.rect(g, 8, 4, 8, 6, 'R'); FG.rect(g, 41, 4, 41, 6, 'E'); // 모서리에서 부푼 자락
      for (const [dx, dy] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) FG.put(g, 24 + dx, 5 + dy, dy <= 0 ? 'Y' : 'g'); FG.put(g, 24, 5, 'r'); // 금실 마름모
      for (const cx of [5, W - 6]) FG.rect(g, cx - 1, 0, cx + 1, 0, (x) => x === cx - 1 ? 'g' : 'G'); // 촛대 받침
      return gOutline(g); };
  }

  // [종류, dx, dy, 막힘(반지름 또는 [가로, 세로]), 벽에 붙음]
  const SR_LAYOUT = {
    shop: st => [['stall', 0, -36, [134, 14]], ['counter', 0, -20, [100, 8]], ['banner', 212, -78, 0, 1], ['banner', -212, -78, 0, 1]], // v3.19 상인 노점은 가운데 · 진열대와 깃발만 (깔개 걸이 · 상자 · 술통 · 가로등 뺌)
    rest: st => [/* v3.12 비스트로: 텐트 · 장작 대신 출장 식당 소품(수레 · 술통 · 볏짚 포대)은 BISTRO가 그림 · 통나무 의자는 그대로 */ ['log', -78, 46, [52, 8]], ['log', 78, 46, [52, 8]], ...(st === 2 ? [['banner', 0, -112, 0, 1]] : [])],
    reward: st => [['statue', -118, -74, 14], ['statue', 118, -74, 14], ['brazier', -64, -36, 9], ['brazier', 64, -36, 9], ['gold', -96, 34, 20], ['coins', 98, 38, 12], /* v2.80 보물 더미 하나 + 작은 금화 더미 하나 */
      ['banner', -196, -86, 0, 1], ['banner', 196, -86, 0, 1], ['brazier', -190, 90, 9], ['brazier', 190, 90, 9]],
    secret: st => [['altar', 0, -11, [92, 14]]], // v1.11 대리석 제단 위 상자 하나만
    shrine: st => [], // v3.25 빛의 샘: 시설물 없이 원형 돌바닥 · 세 빛의 마법진 · 빛기둥 · 흰 구체 (51_shrine.js가 바닥과 빛을 그림)
  };

  const SR_TELE = { shop: [-188, 54], rest: [150, 70], reward: [-150, 66], shrine: [-206, 96] };

  const SR_FIRE = { dx: 0, dy: 10 };

  function srPlace(r, stage) {
    r.props = []; r.srp = [];
    const keep = [...Object.keys(r.doors).filter(d => r.doors[d] != null).map(d => doorIn(d, 40)), ...(r.crack ? [doorIn(r.crack.dir, 40)] : []), ...(r.tele ? [r.tele] : [])];
    const fits = (x, y, rad) => x > A.x0 + 6 && x < A.x1 - 6 && y > A.y0 - 4 && y < A.y1 - 4 && !keep.some(q => Math.hypot(q.x - x, q.y - y) < rad + 30);
    for (const [k, dx, dy, blk, wall] of SR_LAYOUT[r.type](stage)) {
      if (k === 'banner' && stage === 1) continue; // 숲엔 걸 벽이 없음
      const rad = Array.isArray(blk) ? blk[0] / 2 : blk || 10;
      let x = CX + dx, y = CY + dy;
      if ((k === 'stall' || k === 'counter') && r.type === 'shop') { const sx = r._stallX != null ? r._stallX : [0, 110, -110].find(o => fits(CX + o, CY - 36, 67)); if (sx == null) continue; r._stallX = sx; x = CX + sx; } // v3.19 상인 노점은 가운데 (북문이 있으면 옆으로)
      else if (k !== 'altar' && !fits(x, y, rad)) { x = CX - dx; if (!fits(x, y, rad)) continue; }
      if (k !== 'counter' && r.srp.some(s => s.k !== 'counter' && s.k !== 'stall' && Math.hypot(s.x - x, s.y - y) < 20)) continue;
      const s = { k, x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2, flip: x < CX && (k === 'skeleton') };
      if (k === 'banner') s.y = Math.round((A.y0 - 4) / 2) * 2; // v3.19 깃발은 작게 · 벽 위쪽에 매닮 (바닥에 서 있지 않게)
      r.srp.push(s);
      if (wall || !blk) continue;
      if (Array.isArray(blk)) { const [w, h] = blk; r.obs.push({ t: 'prop', c: false, x: s.x, y: s.y - h / 2, w, h, x0: s.x - w / 2, y0: s.y - h, x1: s.x + w / 2, y1: s.y }); }
      else r.obs.push({ t: 'prop', c: true, x: s.x, y: s.y - 2, r: blk });
    }
    // 상인: 노점 계산대 뒤에 앉음
    const st0 = r.srp.find(s => s.k === 'stall'); if (st0) r.keeper = { x: st0.x, y: st0.y + 6 };
    if (r.type === 'rest') BISTRO.place(r); // v3.10 쿠키 · 쿠오의 출장 비스트로
    const al = r.srp.find(s => s.k === 'altar'); if (al && r.chest) { al.foot = r.chest.y + 8 - al.y; r.chest.lift = 30; /* v2.80 상자가 윗판 위에 온전히 */ } // 제단은 상자보다 먼저 그림
    r.nav = buildNav(r.obs);
  }

  const SR_FOOT = { stall: 2, counter: 2, statue: 2 };

  // v2.80 시설이 차지하는 그림 칸 (바닥 자국이 겹치지 않게) — 벽에 거는 깃발은 뺌
  function srRect(s) { if (s.k === 'banner') return null; try { const st = G.stage === 4 ? 2 : G.stage, c = srArt(s.k, st, SR[s.k]); const x = s.x - c.width / 2, yb = s.y + (s.foot || 0) + 2; return { x0: x, y0: yb - c.height - (s.k === 'brazier' ? 22 : 0), x1: x + c.width, y1: yb }; } catch (e) { return null; } }

  function drawSR(s) {
    const st = G.stage === 4 ? 2 : G.stage, k = s.k;
    const c = ash4(srArt(k, st, SR[k]), 'sr_' + k);
    const x = (s.x - c.width / 2) & ~1, y = (s.y + (s.foot || 0) - c.height + 2) & ~1;
    if (k !== 'banner') { const xa = x + 4, xb = x + c.width - 4; if (xb > xa) dshRect(ctx, xa, s.y + (s.foot || 0), Math.ceil((xb - xa) / 2) * 2, 2, 0.5); }
    if (s.flip) { ctx.save(); ctx.translate(x + c.width, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); } else ctx.drawImage(c, x, y);
    const fl = Math.floor(time * 10 + s.x * 0.37);
    if (k === 'brazier') { // 그릇 위 불꽃: 칸 단위로 일렁임
      const ph = ((fl % 4) + 4) % 4; let fc = SR_FLAME[ph]; // v1.17 불꽃 4장면을 미리 그려 둠
      if (!fc) fc = SR_FLAME[ph] = gCanvas(fromRows(FLAME2[ph]), { r: '#c83018', F: '#ff6a2a', f: '#ffb040', y: '#fff3c0' }); // v2.80 세 갈래 불꽃 혀 · 흰 심지 · 불티
      ctx.drawImage(fc, x + 2, y - 20);
      if (Math.random() < 0.25) G.parts.push({ x: s.x + rand(-6, 6), y: y - 6, vx: rand(-6, 6), vy: -rand(20, 45), t: rand(0.4, 0.8), c: pick(['#ffb040', '#ff6a2a']), g: 0, glow: true });
    }
  }

  const SR_FLAME = [], FLAME2 = [[".y....f.....", "............", "............", "......FF....", "......FF....", "......ff....", ".....Fff....", ".....FffF...", "...FFfyyF.FF", "...fFfyyF.fF", "..FfffyyFFff", "..fffyyyffff", ".Ffffyyyffff", ".FFffffffFFf"], ["............", "............", "....y....f..", "............", ".....r......", ".....FF.....", ".....FF.F...", ".F...ffFFF..", ".FF.FffFff..", ".ffFFyyfffF.", ".fffFyyffff.", ".fffFyyyfffF", ".ffffyyyfffF", ".FFffffffFFf"], ["............", "..f....y....", ".......r....", ".......F....", "......FF....", "......ffF...", "......ffF...", ".....FffF.F.", ".....FyyF.F.", "...F.fyyfffF", "..FfFfyyfffF", "..ffFyyyfffF", ".Ffffyyyffff", ".FFffffffFFf"], [".....f....y.", "............", "............", ".....r......", ".....F......", "....FFF.....", "....Fff..F..", "..F.FffF.F..", "..F.FyyF.fF.", ".FffFyyfFff.", ".FfffyyfFff.", ".FfffyyyFffF", ".ffffyyyfffF", ".FFffffffFFf"]];

  const SR_LIGHT = { brazier: [-30, 84, '255,150,60', 0.2], stall: [-70, 90, '255,200,120', 0.12] };

  function srLights(lights, R) { if (R.srp) for (const s of R.srp) { const L = SR_LIGHT[s.k]; if (L) lights.push({ x: s.x + (s.k === 'lampPost' ? 14 : s.k === 'stall' ? -56 : 0), y: s.y + L[0], r: L[1] + Math.sin(time * 9 + s.x) * 3, a: 0.75, c: L[2], ca: L[3] }); } }

  // ---- 바닥 그림 (2px 칸, 디더)
  function srFloor(g, R) {
    const st = G.stage, P = srPal(st), px = (x, y, c) => { g.fillStyle = c; g.fillRect(x & ~1, y & ~1, 2, 2); };
    const blot = (cx, cy, rx, ry, lv, col) => { for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) { const q = Math.hypot(x / rx, y / ry); if (q < 1 && dith((cx + x) >> 1, (cy + y) >> 1, lv * (1 - q))) px(cx + x, cy + y, col); } };
    if (R.type === 'shrine') SHRINE.floor(g, px, dith); // v3.25 빛의 샘: 원형 돌바닥 + 세 빛의 마법진
    if (R.type === 'shop') { // 물건 아래 짠 깔개: 테두리 띠 · 마름모 줄무늬 · 양끝 술
      const W0 = 160, H0 = 22, x0 = (CX - W0) & ~1, y0 = (CY + 28) & ~1, C = st === 2 ? ['#1e2a44', '#34406a', '#4a5c94', '#b8863a', '#d8c09a'] : st === 3 ? ['#2e1c10', '#5a3418', '#7a4a22', '#c08a3a', '#e0c08a'] : ['#2a1610', '#5a2a1a', '#7e3a22', '#c09040', '#e8d0a0'];
      for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) { const e = Math.min(i, W0 - 1 - i, j, H0 - 1 - j); let c = e === 0 ? C[0] : e === 1 ? C[3] : e === 2 ? C[1] : ((i + j) % 8 < 1 || (i - j + 400) % 8 < 1) ? C[2] : (j === H0 >> 1 && i % 4 < 2) ? C[4] : C[1]; if (e > 2 && Math.random() < 0.04) c = C[0]; px(x0 + i * 2, y0 + j * 2, c); }
      for (let j = 1; j < H0 - 1; j += 2) { px(x0 - 2, y0 + j * 2, C[4]); px(x0 + W0 * 2, y0 + j * 2, C[4]); }
      blot(CX - 100, CY - 28, 90, 26, 0.5, 'rgba(0,0,0,.35)'); // 노점 아래 그늘
    }
    if (R.type === 'rest') { const f = { x: CX + SR_FIRE.dx, y: CY + SR_FIRE.dy };
      // v3.25 모닥불 화덕 자리: 돌을 둥글게 두른 화덕 · 안쪽 숯 바닥 · 둘레로 번진 그을음과 재 (가장자리는 디더로 바닥에 녹아듦). 천 · 나무 · 짚처럼 불붙는 깔개는 쓰지 않음
      const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, cl = v => Math.max(0, Math.min(1, v));
      const vn = (x, y, s, k) => { const X = x / s, Y = y / s, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, sm = t => t * t * (3 - 2 * t), a = hsh(x0 * 7 + k, y0), b = hsh(x0 * 7 + 7 + k, y0), c = hsh(x0 * 7 + k, y0 + 1), d = hsh(x0 * 7 + 7 + k, y0 + 1), u = sm(fx), v = sm(fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
      const SR = 64, SRY = 26, ST = { 1: ['#7a7a70', '#5e5e56', '#42423c'], 2: ['#6e6a78', '#55515f', '#3a3644'], 3: ['#7e7062', '#605448', '#443a30'], 4: ['#86828c', '#686470', '#4a4650'] }[st] || ['#6e6a78', '#55515f', '#3a3644'];
      // 1) 그을음 · 재: 화덕에서 멀수록 옅게, 덩어리 소음으로 가장자리가 들쭉날쭉
      for (let y = -60; y <= 60; y += 2) for (let x = -134; x <= 134; x += 2) { const X = f.x + x, Y = f.y + y, u = Math.hypot(x / 130, y / 56); if (u > 1.05) continue;
        const N = vn(X, Y * 2.2, 14, 21), lv = cl((1 - u) * 1.15 + (N - 0.5) * 0.7) * 0.9; if (!dith(X >> 1, Y >> 1, lv)) { if (u < 0.95 && dith((X >> 1) + 2, (Y >> 1) + 1, 0.05)) px(X, Y, '#6a645c'); continue; } // 가장자리엔 재 티끌
        px(X, Y, u < 0.5 ? (hsh(X, Y) < 0.5 ? '#221e1c' : '#2a2522') : u < 0.78 ? '#332e2a' : '#3e3832'); }
      // 2) 화덕 안쪽: 숯 바닥 + 사그라든 불씨
      for (let y = -SRY; y <= SRY; y += 2) for (let x = -SR; x <= SR; x += 2) { const u = Math.hypot(x / (SR - 7), y / (SRY - 4)); if (u > 1) continue; const X = f.x + x, Y = f.y + y, n = hsh(X * 3, Y);
        px(X, Y, n < 0.04 ? '#c0501a' : n < 0.06 ? '#ff8a3a' : n < 0.4 ? '#1a1614' : '#14100f'); }
      // 3) 화덕 돌: 둥글게 두른 돌 16개 — 두어 개는 빠지거나 밖으로 굴러가 있음
      const NS = 22;
      for (let k = 0; k < NS; k++) { const a = k / NS * TAU + 0.1, r0 = hsh(k, 41); if (r0 < 0.12) continue; const out = r0 > 0.9 ? 1.45 : 1;
        const sx = Math.round((f.x + Math.cos(a) * SR * out) / 2) * 2, sy = Math.round((f.y + Math.sin(a) * SRY * out) / 2) * 2, w = 4 + (hsh(k, 43) < 0.5 ? 1 : 0), h = 3;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (e) continue;
          px(sx + (i - (w >> 1)) * 2, sy + (j - 1) * 2, j === 0 ? ST[0] : j === h - 1 ? ST[2] : ST[1]); }
        px(sx + ((w >> 1) - 1) * 2, sy + 4, '#1a1614'); } // 돌 아래 그늘 한 칸
    }
    if (R.type === 'reward') { // 판석 원판 · 금 상감 고리 · 룬 — v3.25 빛의 샘처럼 가장자리가 부서지며 바닥에 녹아듦 (계단 옆면 · 외곽선 없앰)
      const cx = CX, cy = CY - 14, RX = 112, RY = 52, S = [P['1'], P['2'], P['3'], P['4']];
      const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, cl = v => Math.max(0, Math.min(1, v));
      const vn = (x, y, s, k) => { const X = x / s, Y = y / s, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, sm = t => t * t * (3 - 2 * t), a = hsh(x0 * 7 + k, y0), b = hsh(x0 * 7 + 7 + k, y0), c = hsh(x0 * 7 + k, y0 + 1), d = hsh(x0 * 7 + 7 + k, y0 + 1), u = sm(fx), v = sm(fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
      for (let y = -RY - 2; y <= RY + 2; y += 2) for (let x = -RX - 2; x <= RX + 2; x += 2) {
        const q = Math.hypot(x / RX, y / RY); if (q > 1) continue;
        const ang = Math.atan2(y / RY, x / RX), ring = q * 5 | 0, seg = ((ang + Math.PI) / TAU * (8 + ring * 4)) | 0, X = cx + x, Y = cy + y, bx = X >> 1, by = Y >> 1;
        const N = vn(X, Y * 2.1, 16, 3), N2 = vn(X, Y * 2.1, 6, 8), keep = 1 - cl((q - 0.72) / 0.28 * 1.15 + (N - 0.5) * 0.9 + (N2 - 0.5) * 0.35);
        if (keep < 1 && !dith(bx, by, keep)) { if (keep > 0.15 && dith(bx + 1, by + 2, 0.12)) px(X, Y, S[3]); continue; } // 깎인 가장자리 · 부스러기
        if (ring >= 3 && hsh(seg * 31 + ring, 17) < (ring - 2) * 0.22) { if (dith(bx, by, 0.16)) px(X, Y, S[3]); continue; } // 바깥 고리 판석이 군데군데 빠짐
        let c = (seg + ring) % 2 ? S[1] : S[2];
        if (Math.abs(q - 0.62) < 0.035 || Math.abs(q - 0.93) < 0.03) c = Math.abs(q - 0.62) < 0.035 ? '#e0a030' : S[3];
        if (q < 0.25) c = (x + y) % 4 ? S[0] : S[1];
        if (q > 0.7 && q < 0.88 && seg % 3 === 0 && Math.abs((q - 0.79)) < 0.04) c = '#ffd060'; // 룬 점
        if ((x * 3 + y * 7) % 37 === 0) c = S[3]; // 금
        px(X, Y, c);
      }
    }
    if (R.type === 'secret') blot(CX, CY - 4, 70, 18, 0.6, 'rgba(0,0,0,.35)'); // v1.11 제단 그늘만
  }

  // 방 종류·챕터별 배치표: [소품, x, y] — 큰 장면 하나가 아니라 이야기가 있는 자리 배치
;


'use strict';

// 잿빛 왕관 원정대 — 51_shrine.js : v3.25 빛의 샘 (1~4장 · 챕터마다 특수방 1개)
// 바닥: 원형 돌바닥(외딴 관측탑과 같은 동심원 부채꼴 판석) 위에 빛의 3원색 마법진 셋이 삼각형으로 겹쳐 있고, 마법진마다 빛기둥이 솟는다.
// 세 빛기둥이 겹친 가운데에 흰 구체가 떠 있고, 거기서 빛을 바쳐 각인 한 장을 얻는다 (모은 빛 = 재화).
// 같은 색을 살수록 비싸짐 15 → 30 → 45. 그 색 세 번째부터는 가진 각인을 완성하거나 새 각인 (예전 3단계와 같은 규칙).
  const SHRINE = (() => {
    const PRICE = [15, 30, 45], CS = ['r', 'b', 'g'];
    const SY = 1.9, FRX = 176, CRX = 54, CRY = Math.round(CRX / SY);
    const price = c => PRICE[Math.min(PRICE.length - 1, (G.engBuy && G.engBuy[c]) || 0)];
    const fc = () => ({ x: CX, y: Math.round((CY + 8) / 2) * 2 }); // 바닥 가운데
    const circ = () => { const F = fc(); return { r: { x: F.x - 24, y: F.y - 12 }, g: { x: F.x + 24, y: F.y - 12 }, b: { x: F.x, y: F.y + 14 } }; }; // 빨 왼쪽 위 · 초 오른쪽 위 · 파 아래 (빛의 3원색 그림처럼)
    const orbAt = () => { const F = fc(); return { x: F.x, y: F.y - 40 }; };
    const COL = { r: ['#ff4a4a', '#a01828', '#ffb0a0'], b: ['#5aa8ff', '#1e4a9a', '#b8dcff'], g: ['#6ad84a', '#2e7a1a', '#c8f8a8'] };
    // ---------------------------------------------------------------- 바닥 (방 바닥 캔버스에 한 번 그림)
    function floor(g, px, dith) {
      const F = fc(), RW = 22, hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
      // 장마다 그 지형에 어울리는 돌 색 (1장 이끼 낀 회녹 · 2장 성채 회보라 · 3장 흙빛 · 4장 잿빛)
      const PALS = {
        1: { a: '#44494a', b: '#3f4444', c: '#494e4c', hi: '#585e5a', hi2: '#505652', sh: '#343a38', gap: '#1c241a', sp: '#4e6a3a', dk: '#38403a', rimT: '#545a54', rim: '#3e4440', rimD: '#262c26', rub: '#2e3830' },
        2: { a: '#4a4654', b: '#45414f', c: '#4f4b59', hi: '#5e5a68', hi2: '#56525f', sh: '#3a3644', gap: '#22202a', sp: '#625e6c', dk: '#3e3a48', rimT: '#5a5664', rim: '#423e4c', rimD: '#2e2a36', rub: '#34303c' },
        3: { a: '#4e4640', b: '#48403a', c: '#544a42', hi: '#665a50', hi2: '#5c5248', sh: '#3a322c', gap: '#2a201a', sp: '#6e6052', dk: '#40362e', rimT: '#62564c', rim: '#463c34', rimD: '#2e261e', rub: '#3a2e24' },
        4: { a: '#57545a', b: '#504d54', c: '#5c5960', hi: '#6e6a72', hi2: '#646068', sh: '#423f46', gap: '#2e2b30', sp: '#7a7680', dk: '#48454c', rimT: '#68646c', rim: '#4a474e', rimD: '#333036', rub: '#3e3b42' } };
      const FS = PALS[G.stage] || PALS[2];
      // 부서짐: 가장자리로 갈수록 판석이 통째로 빠지거나(땅이 드러남) 덩어리 소음 + 디더로 깎여 나감. 가운데(마법진 자리)는 온전
      const vn = (x, y, s, k) => { const X = x / s, Y = y / s, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, sm = t => t * t * (3 - 2 * t), a = hsh(x0 * 7 + k, y0), b = hsh(x0 * 7 + 7 + k, y0), c = hsh(x0 * 7 + k, y0 + 1), d = hsh(x0 * 7 + 7 + k, y0 + 1), u = sm(fx), v = sm(fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
      const cl = v => Math.max(0, Math.min(1, v));
      const sid = (x, y) => { const dx = x + 1 - F.x, dy = (y + 1 - F.y) * SY, r = Math.hypot(dx, dy); if (r > FRX) return -2; const ring = Math.floor(r / RW); if (ring < 1) return 0;
        const n = Math.max(6, Math.round(2 * Math.PI * (ring + 0.5) * RW / 40)), a = (Math.atan2(dy, dx) + Math.PI * 2 + ring * 0.37) % (Math.PI * 2); return ring * 1000 + Math.floor(a / (Math.PI * 2) * n); };
      const broken = id => { if (id <= 0) return false; const ring = Math.floor(id / 1000), u = (ring + 0.5) * RW / FRX; return hsh(id, 11) < Math.pow(cl((u - 0.5) / 0.5), 1.3) * 0.7; };
      const ry = Math.ceil((FRX + 10) / SY) + 2;
      for (let y = (F.y - ry) & ~1; y <= F.y + ry; y += 2) for (let x = (F.x - FRX - 12) & ~1; x <= F.x + FRX + 12; x += 2) {
        const dx = x + 1 - F.x, dy = (y + 1 - F.y) * SY, r = Math.hypot(dx, dy), u = r / FRX;
        if (r > FRX + 10) continue;
        const N = vn(x, y * SY, 18, 5), N2 = vn(x, y * SY, 7, 9), bx = x >> 1, by = y >> 1;
        if (r > FRX) { if (!dith(bx, by, cl((N - 0.38) * 3.2 + (N2 - 0.5) * 0.6))) continue; // 테두리는 군데군데 끊김
          px(x, y, r > FRX + 8 ? FS.rimD : dy < 0 ? (r < FRX + 4 ? FS.rimT : FS.rim) : (r < FRX + 4 ? FS.rim : FS.rimD)); continue; }
        const keep = 1 - cl((u - 0.74) / 0.26 * 1.15 + (N - 0.5) * 0.9 + (N2 - 0.5) * 0.35); // 가장자리 깎임 (덩어리 소음 + 디더)
        if (keep < 1 && !dith(bx, by, keep)) { if (keep > 0.15 && dith(bx + 1, by + 2, 0.12)) px(x, y, FS.rub); continue; } // 깎인 자리엔 부스러기 몇 알
        const me = sid(x, y);
        if (broken(me)) { if (dith(bx, by, 0.16)) px(x, y, (bx + by) % 3 ? FS.rub : FS.gap); continue; } // 통째로 빠진 판석: 땅 위에 부스러기만
        const v = hsh(me, 3); let c = v < 0.34 ? FS.a : v < 0.7 ? FS.b : FS.c;
        if (sid(x + 2, y) !== me || sid(x, y + 2) !== me) c = FS.gap; else if (sid(x, y - 2) !== me) c = broken(sid(x, y - 2)) ? FS.sh : FS.hi; else if (sid(x - 2, y) !== me) c = FS.hi2; else if (sid(x + 4, y) !== me || sid(x, y + 4) !== me) c = FS.sh;
        else { const n = hsh(x, y * 7 + 1); if (n < 0.05 + (G.stage === 1 ? 0.04 * u : 0)) c = FS.sp; else if (n > 0.95) c = FS.dk; } // 1장은 가장자리로 갈수록 이끼 점
        px(x, y, c);
      }
    }
    // ---------------------------------------------------------------- 마법진 (바닥에 굽지 않고 따로 한 장 — 각인을 고르면 디더로 사라짐)
    let CIRC = null;
    function circCv() {
      const F = fc(); if (CIRC && CIRC.x === F.x && CIRC.y === F.y) return CIRC;
      const x0 = ((F.x - 24 - CRX - 6) & ~1), y0 = ((F.y - 12 - CRY - 6) & ~1), [cv, g2] = mkCanvas(2 * CRX + 48 + 12, 2 * CRY + 26 + 12), px = (x, y, c) => { g2.fillStyle = c; g2.fillRect((Math.round(x) & ~1) - x0, (Math.round(y) & ~1) - y0, 2, 2); };
      // 세 빛의 마법진: 바깥 고리 · 안쪽 고리 · 그 사이 룬 눈금 · 안쪽은 옅은 디더 물듦
      const C = circ();
      // 마법진 무늬(고리 · 룬 눈금 · 안쪽 삼각형)만 그림 — 바닥을 칠하지 않음. 다른 마법진 안을 지나는 무늬는 빛의 3원색 혼합 색 (빨+초 노랑 · 초+파 청록 · 빨+파 자홍 · 셋 다 흰색)
      const MIX = { r: COL.r, g: COL.g, b: COL.b, rg: ['#ffd84a', '#9a7a14', '#fff0a8'], gb: ['#4ae0e8', '#1a7480', '#b8f8ff'], rb: ['#d05aff', '#6a2296', '#f0b8ff'], rgb: ['#ffffff', '#a8aec4', '#ffffff'] };
      for (const c of CS) { const o = C[c];
        const pm = (x, y, ti) => { const key = ['r', 'g', 'b'].filter(k => k === c || Math.hypot((x - C[k].x) / CRX, (y - C[k].y) / CRY) < 1.01).join(''); px(x, y, MIX[key][ti]); }; // ti: 0 밝은 본색 · 1 어두운 색 · 2 가장 밝은 색
        const ring = (k, ti) => { const n = Math.round(2 * Math.PI * CRX * k / 1.6); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pm(o.x + Math.cos(a) * CRX * k, o.y + Math.sin(a) * CRY * k, ti); } };
        ring(1, 2); ring(0.96, 0); ring(0.8, 0); ring(0.56, 2);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.13; for (const k of [0.86, 0.92]) pm(o.x + Math.cos(a) * CRX * k, o.y + Math.sin(a) * CRY * k, i % 3 ? 2 : 0); } // 룬 눈금
        for (let i = 0; i < 3; i++) { const a0 = i / 3 * Math.PI * 2 - Math.PI / 2, a1 = a0 + Math.PI * 2 / 3; for (let t = 0; t <= 1; t += 0.04) pm(o.x + (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * CRX * 0.56, o.y + (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * CRY * 0.56, 1); } // 안쪽 삼각형
      }
          return (CIRC = { cv, x: F.x, y: F.y, x0, y0 });
    }
    // ---------------------------------------------------------------- 빛기둥 (색마다 한 번 만든 디더 그림을 더하기 합성으로)
    const BEAM = {}, BH = 150;
    function beam(c, f = 0) { // v3.67 f: 0~7 — 무늬와 옅은 띠가 천천히 위로 흘러가는 8장
      const key = c + f; if (BEAM[key]) return BEAM[key];
      const w = Math.round(CRX * 0.66 / 2) * 2, H = BH + CRY + 4, [cv, g] = mkCanvas(w * 2 + 2, H), [r, gg, b] = [1, 3, 5].map(i => parseInt(COL[c][0].slice(i, i + 2), 16));
      const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let x = 0; x <= w * 2; x += 2) { const u = (x + 1 - w) / w, side = 1 - u * u, yb = BH - Math.round(CRY * 0.66 * Math.sqrt(Math.max(0, side)) / 2) * 2; /* 기둥은 마법진 뒤쪽 테두리에서 솟음 — 바닥 마법진(겹친 색)이 가려지지 않게 */ if (side <= 0) continue;
        for (let y = 0; y < yb; y += 2) { const t = y / yb, wave = 0.86 + 0.14 * Math.sin(t * Math.PI * 3 + f * Math.PI / 4), lv = Math.pow(t, 1.3) * (0.35 + 0.65 * side) * 0.9 * wave; /* 아래(바닥)가 진하고 위로 옅어짐 · v3.67 옅은 띠가 위로 흐름 */ if (lv * 16 <= BY[(((y >> 1) + (f >> 1)) & 3) * 4 + ((x >> 1) & 3)]) continue;
          g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(x, y, 2, 2); } }
      return (BEAM[key] = { cv, w });
    }
    // 흰 구체 (2px 칸 원판 · 왼쪽 위 빛)
    let ORB = null;
    function orbCv() {
      if (ORB) return ORB; const R = 6.5, N = 14, o = (N - 1) / 2, [cv, g] = mkCanvas((N + 2) * 2, (N + 2) * 2); g.translate(2, 2); // 명암으로 둥근 구체 (왼쪽 위 빛 · 오른쪽 아래 그늘 · 가장자리 반사광) + v3.67 외곽선 (검정 대신 푸른 보라 · 왼쪽 위는 밝게)
      const L = [-0.55, -0.62, 0.56], ln = Math.hypot(...L), TONE = ['#3a4470', '#56629a', '#8492c2', '#b8c4e4', '#e6ecfa', '#ffffff'];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = (i - o) / R, dy = (j - o) / R, r2 = dx * dx + dy * dy; if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2), sh = (dx * L[0] + dy * L[1] + nz * L[2]) / ln; let t = sh > 0.93 ? 5 : sh > 0.72 ? 4 : sh > 0.45 ? 3 : sh > 0.12 ? 2 : sh > -0.25 ? 1 : 0;
        if (r2 > 0.72 && dx + dy > 0.6 && t < 2) t = t + 1; // 오른쪽 아래 가장자리 반사광 (그늘보다 한 단계 밝게)
        g.fillStyle = TONE[t]; g.fillRect(i * 2, j * 2, 2, 2); }
      const inO = (i, j) => { const dx = (i - o) / R, dy = (j - o) / R; return i >= 0 && j >= 0 && i < N && j < N && dx * dx + dy * dy <= 1; };
      for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) { if (inO(i, j)) continue; if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inO(i + a, j + b))) continue;
        g.fillStyle = (i - o) + (j - o) < -2 ? '#7a84c4' : (i - o) + (j - o) > 2 ? '#2e3468' : '#4a5296'; g.fillRect(i * 2, j * 2, 2, 2); }
      return (ORB = cv);
    }
    // 각인을 고른 뒤 사라짐: 구체 0~0.5초(떠오르며) → 빛기둥 0.2~1.2초 → 바닥 마법진 0.6~1.8초. 다시 와도 없음
    const cl = v => Math.max(0, Math.min(1, v));
    function fade(R) { if (!R.shrineUsed) return { orb: 1, beam: 1, circ: 1, e: 0 }; const e = R.shrineT != null ? time - R.shrineT : 99; return { orb: 1 - cl(e / 0.5), beam: 1 - cl((e - 0.2) / 1.0), circ: 1 - cl((e - 0.6) / 1.2), e }; }
    function ents(R, list) {
      const K = fade(R), Cc = circCv();
      if (K.circ > 0) list.push({ y: -1e9, d: () => { ctx.save(); ctx.globalAlpha = K.circ; ctx.drawImage(Cc.cv, Cc.x0, Cc.y0); ctx.restore(); } }); // 바닥 마법진 (가장 먼저)
      const C = circ(), used = false, fl = (0.46 + Math.sin(time * 2.2) * 0.05) * K.beam; if (K.orb <= 0 && K.beam <= 0) return;
      if (K.beam > 0) for (const c of CS) { const o = C[c], B = beam(c);
        list.push({ y: o.y, d: () => { const B2 = beam(c, Math.floor(time * 5) % 8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fl; ctx.drawImage(B2.cv, o.x - B2.w - 1, o.y - BH);
          const [r, gg, b] = [1, 3, 5].map(i => parseInt(COL[c][0].slice(i, i + 2), 16)); ctx.fillStyle = `rgb(${Math.min(255, r + 90)},${Math.min(255, gg + 90)},${Math.min(255, b + 90)})`; // v3.67 기둥 안을 천천히 떠오르는 빛 알갱이
          for (let i = 0; i < 6; i++) { const k = (time * 0.18 + i / 6 + (c === 'b' ? 0.33 : c === 'g' ? 0.66 : 0)) % 1, X = Math.round((o.x + Math.sin(time * 1.3 + i * 2.1) * B2.w * 0.55) / 2) * 2, Y = Math.round((o.y - 8 - k * (BH - 20)) / 2) * 2; ctx.globalAlpha = fl * Math.sin(k * Math.PI) * 1.4; ctx.fillRect(X, Y, 2, 2); }
          ctx.restore(); } }); }
      // 둥둥 떠 있는 느낌: 느린 위아래(최대 6px, 2px 칸) + 아주 작은 좌우 흔들림 · 바닥 그림자는 높이에 따라 크기와 진하기가 바뀜
      const F = fc(), O = orbAt(), ph = time * 1.7, lift = used ? 0 : Math.sin(ph) * 6 + Math.sin(ph * 2.3) * 1.2, bob = -Math.round(lift / 2) * 2, sway = used ? 0 : Math.round(Math.sin(time * 0.9) * 1.6 / 2) * 2;
      const rise = K.e > 0 ? Math.round(Math.min(K.e, 0.5) * 24 / 2) * 2 : 0; // 사라지며 떠오름
      if (K.orb > 0) list.push({ y: F.y - 2, d: () => { const k = (lift + 7) / 14, rx = Math.round((9 - k * 3) / 2) * 2, ry = Math.max(2, rx / 3); ctx.save(); ctx.globalAlpha = (0.5 - k * 0.2) * K.orb; ctx.fillStyle = '#0b0a0e';
        for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) ctx.fillRect(Math.round((O.x + sway) / 2) * 2 + x - 1, F.y - 6 + y, 2, 2); ctx.restore(); } }); // 바닥 그림자 (디더)
      if (K.orb > 0) list.push({ y: F.y + 20, d: () => { const cv = orbCv(); /* 빛기둥 셋을 다 그린 뒤 */ ctx.save(); ctx.globalAlpha = K.orb; ctx.drawImage(cv, Math.round((O.x + sway - cv.width / 2) / 2) * 2, Math.round((O.y + bob - rise - cv.height / 2) / 2) * 2);
        if (K.orb >= 1) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const a = time * 1.6 + i * Math.PI / 2, x = Math.round((O.x + sway + Math.cos(a) * 18) / 2) * 2, y = Math.round((O.y + bob + Math.sin(a) * 7) / 2) * 2; ctx.fillRect(x, y, 2, 2); } }
        ctx.restore(); } });
    }
    function lights(R, list) {
      const C = circ(), K = fade(R), O = orbAt();
      for (const c of CS) { if (K.beam > 0) list.push({ x: C[c].x, y: C[c].y - 30, r: 96, a: 0.75 * K.beam, c: HUES[c].rgb, ca: 0.12 * K.beam }); if (K.circ > 0) list.push({ x: C[c].x, y: C[c].y, r: 70, a: 0.6 * K.circ, c: HUES[c].rgb, ca: 0.08 * K.circ }); } // 기둥 · 바닥 마법진
      if (K.orb > 0) list.push({ x: O.x, y: O.y + 30, r: 80, a: 0.5 * K.orb, c: '255,255,255', ca: 0.05 * K.orb }); // 구체 명암이 하얗게 날아가지 않게 빛은 구체 아래(바닥)에 약하게
    }
    // ---------------------------------------------------------------- 각인 카드
    function cardFor(c) { // 그 색 카드 한 장 (처음 열 때 정해 두고 다시 굴리지 않음)
      if (!G.eng) engReset();
      const mine = G.eng[c], pool = Object.keys(ENG).filter(k => ENG[k].c === c && ENG[k].t === engT() && !mine.includes(k));
      const opts = pool.map(k => ({ k, done: false }));
      if (((G.engBuy && G.engBuy[c]) || 0) >= 2) for (const k of mine) if (!G.engC.has(k)) opts.push({ k, done: true });
      return opts.length ? opts[randi(0, opts.length - 1)] : null;
    }
    function ensure(R) { if (!R.shrineOpts) { R.shrineOpts = {}; for (const c of CS) R.shrineOpts[c] = cardFor(c); } return R.shrineOpts; }
    function interact(R) {
      if (!R || R.type !== 'shrine' || R.shrineUsed) return null; const P = G.player, F = fc(), O = orbAt();
      if (Math.hypot(P.x - F.x, (P.y - F.y) * 1.4) > 66) return null;
      return { k: 'shrine', o: O, x: O.x, y: O.y - 22, t: STR('maps.special_rooms.interact.1') };
    }
    function open() {
      const R = G.dun && G.dun.cur; if (!R || R.type !== 'shrine' || R.shrineUsed) return;
      const O = ensure(R); mode = 'shrine'; sfx('grogi', 1.4);
      $('engTitle').innerHTML = STR('maps.special_rooms.open.1');
      $('engSub').textContent = STR('maps.special_rooms.open.2');
      $('engChoices').innerHTML = CS.map((c, i) => { const o = O[c], H = HUES[c], p = price(c), have = G.pal[c] || 0;
        if (!o) return `<button class="choice engC none" data-c="${c}" style="--ec:${H.c}"><span class="engHue">${H.n}</span><b>${STR('maps.special_rooms.open.h1')}</b><span class="engD">${STR('maps.special_rooms.open.h2')}</span><span class="key">${i + 1}</span></button>`;
        const E = ENG[o.k], poor = have < p;
        return `<button class="choice engC${o.done ? ' done' : ''}${poor ? ' poor' : ''}" data-c="${c}" style="--ec:${H.c};--ecd:${ENG_ICOL[c].M[2]}"><span class="engHue">${H.n}</span><span class="engSeal"><img src="${engSeal(o.k, o.done)}" data-seal="${o.k}${o.done ? '+' : ''}" alt=""></span>${o.done ? `<span class="engDone">${STR('maps.special_rooms.open.h5')}</span>` : ''}<b>${E.n}</b><span class="engD">${o.done ? E.x : E.d}</span><span class="engCost"><img src="${hueURL(c)}" alt="">${p} <span style="color:#8a8494">${STR('maps.special_rooms.open.h3', have)}</span></span><span class="key">${i + 1}</span></button>`; }).join('');
      $('engChoices').querySelectorAll('[data-c]').forEach(bt => bt.addEventListener('click', () => buy(bt.dataset.c)));
      { let lv = $('shrineLeave'); if (!lv) { lv = document.createElement('button'); lv.id = 'shrineLeave'; lv.className = 'pbtn shrineLeave'; lv.innerHTML = `${STR('maps.special_rooms.open.h4')}<span class="key kc">ESC</span>`; lv.addEventListener('click', close); $('engChoices').after(lv); } lv.style.display = ''; } // 카드 줄 아래
      $('ovEng').classList.add('on');
    }
    function close() { $('ovEng').classList.remove('on'); { const lv = $('shrineLeave'); if (lv) lv.style.display = 'none'; } if (mode === 'shrine') mode = 'play'; for (const k in pressed) pressed[k] = false; }
    function buy(c) {
      const R = G.dun && G.dun.cur, Op = R && R.shrineOpts, o = Op && Op[c]; if (!o) { sfx('block'); return; }
      const p = price(c); if ((G.pal[c] || 0) < p) { sfx('block'); lootFeed(STR('maps.special_rooms.buy.1', HUES[c].n, p - (G.pal[c] || 0)), '#ff9a8a', 2000); return; }
      G.pal[c] -= p; G.engBuy[c] = (G.engBuy[c] || 0) + 1; R.shrineUsed = true; R.shrineT = time;
      close(); chooseEng(o.k, o.done); // 각인 얻기 · 알림 · 고리 · 팔레트 갱신 (09_skills.js)
      const O = orbAt(); for (let i = 0; i < 28; i++) { const t = rand(0, TAU), sp = rand(40, 120); G.parts.push({ x: O.x, y: O.y, vx: Math.cos(t) * sp, vy: Math.sin(t) * sp * 0.6 - 20, t: rand(0.4, 0.9), c: pick([HUES[c].c, '#ffffff', '#ffffff']), g: 60 }); }
      sfx('heal', 1.1);
    }
    return { floor, interact, open, close, ents, lights, price };
  })();

;
