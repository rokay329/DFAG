'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/ch3_camp.js — v4.26 코드 재분류 (옛 town.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 오크 부락 방 그래픽 (2px 칸 · 디더링)
  const WOODPAL = { k: '#0b0806', K: '#060403', h: '#9a6a40', l: '#7a5030', d: '#553620', D: '#33200f', m: '#4a3a24', M: '#6a5634', w: '#e0d6c4', W: '#a89a84', r: '#9a2a24', R: '#5e1612', o: '#8a6034', O: '#5a3a1e', s: '#c8a070', y: '#d8a840', b: '#7a5a3a', B: '#4e3a26' };

  const EARTH = ['#24150d', '#2e1b11', '#3a2316', '#462b1a', '#53331e'];

  const SAND = ['#5a3e24', '#6a4a2c', '#7a5634', '#8a6440'];

  function paintOrcFloor(g, R) { const P = pxBatch(g); try { return paintOrcFloor0(P, R); } finally { if (P.__flush) P.__flush(); } }
 // v4.11 칸 찍기 묶어 그리기
  function paintOrcFloor0(g, R) {
    g.fillStyle = '#0a0605'; g.fillRect(0, 0, W, H);
    // 값 노이즈 (거친 격자 → 보간)
    const CS = 28, gw = Math.ceil(W / CS) + 2, gh = Math.ceil(H / CS) + 2, NZ = Array.from({ length: gw * gh }, () => Math.random());
    const nz = (x, y) => { const fx = x / CS, fy = y / CS, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, at = (i, j) => NZ[(((j % gh) + gh) % gh) * gw + (((i % gw) + gw) % gw)]; const s = t => t * t * (3 - 2 * t); return (at(ix, iy) * (1 - s(tx)) + at(ix + 1, iy) * s(tx)) * (1 - s(ty)) + (at(ix, iy + 1) * (1 - s(tx)) + at(ix + 1, iy + 1) * s(tx)) * s(ty); };
    const ring = ROOMSTYLE.ground === 'ring' || R.shape === 'arena' || R.type === 'boss';
    const rx = (A.x1 - A.x0) * 0.4, ry = (A.y1 - A.y0) * 0.38;
    // 밟혀 다져진 길: 문에서 가운데로
    const paths = ROOMSTYLE.ground === 'tread' ? Object.keys(R.doors).filter(dd => R.doors[dd] != null).map(dd => DOOR[dd]) : [];
    const segD = (px, py, ax, ay) => { const bx = CX, by = CY, vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = clamp(((px - ax) * vx + (py - ay) * vy) / L, 0, 1); return Math.hypot(px - ax - vx * t, py - ay - vy * t); };
    const CL = cellLayer(A.x0 - 4, A.y0 - 4, A.x1 + 4, A.y1 + 4);
    for (let y = (A.y0 - 4) & ~1; y < A.y1 + 4; y += 2) for (let x = (A.x0 - 4) & ~1; x < A.x1 + 4; x += 2) {
      let v = nz(x, y) * 0.75 + rand(-0.12, 0.12) + 0.2, pal = EARTH;
      if (ring) { const e = Math.hypot((x - CX) / rx, (y - CY) / ry); if (e < 1 && !(e > 0.9 && dith(x >> 1, y >> 1, (e - 0.9) * 10))) { pal = SAND; v = nz(x * 1.7, y * 1.7) * 0.6 + rand(-0.1, 0.1) + 0.25; } }
      if (pal === EARTH && paths.length) { let md = 1e9; for (const p of paths) md = Math.min(md, segD(x, y, p.x, p.y)); const mw = md + (nz(x * 1.4 + 70, y * 1.4 + 30) - 0.5) * 16, wid = 14 + (nz(x * 0.45 + 300, y * 0.45 + 500) - 0.5) * 14; // v3.26 오크 부락 흙길: 굽이 · 들쭉날쭉한 폭 · 바퀴 자국 · 군데군데 끊긴 가장자리
        if (mw < wid && !(mw > wid - 8 && dith(x >> 1, y >> 1, (mw - (wid - 8)) / 8)) && !(mw > wid - 12 && nz(x * 2.2, y * 2.2) > 0.72)) { v -= 0.3; if (Math.abs(Math.abs(mw) - 5) < 1.6 && nz(x * 1.9 + 11, y * 1.9) > 0.42) v -= 0.16; if (nz(x * 3.1 + 90, y * 3.1) > 0.8) v += 0.12; } }
      const f = clamp(v, 0, 0.999) * (pal.length - 1), i = Math.floor(f), j = Math.min(pal.length - 1, i + (dith(x >> 1, y >> 1, f - i) ? 1 : 0));
      CL.set(x, y, pal[j]);
    }
    CL.flush(g);
    // 바닥 자국: 뼈 · 돌 · 짚 · 불탄 자리 · 발자국
    const inA = (x, y, m = 8) => x > A.x0 + m && x < A.x1 - m && y > A.y0 + m && y < A.y1 - m;
    const area = (A.x1 - A.x0) * (A.y1 - A.y0) / 540000;
    const SD = window.SCN34 && SCN34.dec, SP = window.SCN34 && SCN34.decPal, dstamp = (k, x, y) => { const gr = fromRows(SD[k]); if (typeof OCC !== 'undefined' && !OCC.stamp(x, y, gr[0].length * 2, gr.length * 2)) return; gPaint(g, gr, SP, x, y); }; // v2.85 점유 지도 // v2.82 뼈 조각 · 자갈 · 짚을 작은 도트 그림으로
    if (!['shrine', 'shop', 'rest', 'reward', 'secret'].includes(R.type)) /* v3.25 특수방은 뼈 없음 */ for (let i = 0; i < 14 * area; i++) { const x = randi(A.x0, A.x1) & ~1, y = randi(A.y0, A.y1) & ~1; if (!inA(x, y) || !decFree(x, y, 8)) continue; dstamp(pick(['bone1', 'bone1', 'bone2', 'jaw']), x - 6, y - 4); }
    for (let i = 0; i < 18 * area; i++) { const x = randi(A.x0, A.x1) & ~1, y = randi(A.y0, A.y1) & ~1; if (!inA(x, y) || !decFree(x, y, 8)) continue; dstamp(pick(['peb1', 'peb2']), x - 4, y - 4); }
    for (let i = 0; i < 22 * area; i++) { const x = randi(A.x0, A.x1) & ~1, y = randi(A.y0, A.y1) & ~1; if (!inA(x, y) || !decFree(x, y, 8)) continue; dstamp(pick(['straw1', 'straw2']), x - 4, y - 4); }
    for (let i = 0; i < 4 * area + 1; i++) {
      const cx = randi(A.x0 + 40, A.x1 - 40), cy = randi(A.y0 + 30, A.y1 - 30), r = randi(10, 18); if (!decFree(cx, cy, r * 1.4, true)) continue;
      for (let y = -r; y <= r; y += 2) for (let x = -r * 1.4; x <= r * 1.4; x += 2) { const e = Math.hypot(x / 1.4, y) / r; if (e < 1 && dith((cx + x) >> 1, (cy + y) >> 1, 1 - e * 0.9)) { g.fillStyle = e < 0.4 ? '#0e0806' : '#1a0f09'; g.fillRect((cx + x) & ~1, (cy + y) & ~1, 2, 2); } }
      for (let k = 0; k < 5; k++) { g.fillStyle = pick(['#ff7030', '#c04020', '#ffb050']); g.fillRect((cx + randi(-r, r)) & ~1, (cy + randi(-r / 2, r / 2)) & ~1, 2, 2); }
    }
    for (let i = 0; i < 5 * area; i++) { let x = randi(A.x0 + 30, A.x1 - 30), y = randi(A.y0 + 20, A.y1 - 20); const a = rand(0, TAU); for (let k = 0; k < 6; k++) { if (!decFree(x, y, 6)) { x += Math.cos(a) * 14; y += Math.sin(a) * 10; continue; } g.fillStyle = 'rgba(14,8,5,.55)'; g.fillRect((x + (k % 2) * 6) & ~1, y & ~1, 4, 2); x += Math.cos(a) * 14; y += Math.sin(a) * 10; } }
    if (R.type === 'boss') paintArenaFloor(g);
    // 핏자국 (v0.84): 마른 핏물 웅덩이와 흩뿌린 방울, 무언가를 끌고 간 핏줄기
    const BL = ['#2e0806', '#4a0c08', '#6a1410'];
    for (let i = 0; i < (ring ? 7 : 5) * area + 2; i++) {
      const cx = randi(A.x0 + 30, A.x1 - 30), cy = randi(A.y0 + 24, A.y1 - 24), r = randi(5, 12); if (!decFree(cx, cy, r * 1.8, true)) continue;
      for (let y = -r; y <= r; y += 2) for (let x = -r * 1.6; x <= r * 1.6; x += 2) { const e = Math.hypot(x / 1.6, y) / r + Math.sin(x * 0.7 + y) * 0.12; if (e < 1 && dith((cx + x) >> 1, (cy + y) >> 1, 1.15 - e)) { g.fillStyle = BL[e < 0.45 ? 0 : e < 0.75 ? 1 : 2]; g.fillRect((cx + x) & ~1, (cy + y) & ~1, 2, 2); } }
      for (let k = 0; k < 7; k++) { const a = rand(0, TAU), d = rand(r * 1.1, r * 2.4); g.fillStyle = BL[randi(1, 2)]; g.fillRect((cx + Math.cos(a) * d * 1.5) & ~1, (cy + Math.sin(a) * d * 0.7) & ~1, 2, 2); }
      if (Math.random() < 0.45) { let x = cx, y = cy; const a = rand(0, TAU), L = randi(30, 80); for (let k = 0; k < L; k += 2) { x += Math.cos(a + Math.sin(k * 0.08) * 0.4) * 2; y += Math.sin(a + Math.sin(k * 0.08) * 0.4) * 1.2; if (!inA(x, y) || !decFree(x, y, 4)) break; if (dith(k >> 1, 0, 1 - k / L)) { g.fillStyle = BL[1]; g.fillRect(x & ~1, y & ~1, 2, 2); g.fillRect((x + 4) & ~1, (y + 2) & ~1, 2, 2); } } }
    }
    // 바깥: 어두운 둔덕과 돌
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      if (x >= A.x0 && x < A.x1 && y >= A.y0 - 2 && y < A.y1) continue;
      const dd = Math.max(A.x0 - x, x - A.x1, y - A.y1, 0);
      if (y < A.y0) continue;
      g.fillStyle = dd < 10 && dith(x >> 1, y >> 1, 1 - dd / 10) ? '#24150d' : (x + y) % 14 === 0 ? '#1a100a' : '#120b07'; g.fillRect(x, y, 2, 2);
    }
  }

  // ---- v0.84 투기장 (보스방): 위쪽은 3단 관람석 + 낮은 말뚝 방책 + 맹수 우리 철문, 바닥은 피로 그린 부족 문장과 뼈 테두리
  const ARENA_TIERS = () => [A.y0 - 104, A.y0 - 86, A.y0 - 68];

  function paintArenaWall(g, R) {
    const T = ARENA_TIERS(), bar = A.y0 - 40;
    for (let y = 0; y < A.y0; y += 2) for (let x = 0; x < W; x += 2) { const k = clamp((y - (T[0] - 60)) / 90, 0, 1); g.fillStyle = dith(x >> 1, y >> 1, k * 0.6) ? '#2a0c08' : '#120604'; g.fillRect(x, y, 2, 2); }
    // v2.40 관람석 제거 → 협곡 암벽: 층층이 깎인 바위 띠와 균열 (관중 없음)
    for (let y = (T[0] - 20) & ~1; y < bar; y += 2) for (let x = (A.x0 - 60) & ~1; x < A.x1 + 60; x += 2) {
      const band = ((y - T[0] + 20) / 22) | 0, ly = (y - T[0] + 20) % 22, n = (x * 7 + band * 13 + ((x >> 3) * 5 % 11)) % 29;
      g.fillStyle = ly < 2 ? '#3a2416' : ly < 4 ? '#2a190f' : n === 0 ? '#0a0604' : dith(x >> 1, y >> 1, 0.25 + ly / 60) ? '#1e120a' : '#160d07'; g.fillRect(x, y, 2, 2); }
    for (let i = 0; i < 26; i++) { let x = randi(A.x0 - 50, A.x1 + 50) & ~1, y = randi(T[0] - 16, bar - 10) & ~1; g.fillStyle = '#080503'; for (let k = 0; k < randi(4, 9); k++) { g.fillRect(x, y, 2, 2); x += randi(-1, 1) * 2; y += 2; } }
    // 방책: 낮은 말뚝, 핏자국, 밧줄, 꽂힌 해골
    const LW = 10;
    for (let x = (A.x0 - 60) & ~1; x < A.x1 + 60; x += LW) {
      const tip = bar + randi(-2, 2) * 2, base = A.y0 + 2;
      for (let y = tip; y < base; y += 2) for (let c = 0; c < LW - 2; c += 2) { const tY = tip + Math.abs(c - (LW - 4) / 2) * 2; if (y < tY) continue; g.fillStyle = c === 0 ? '#9a6a40' : c <= 2 ? '#7a5030' : c <= 4 ? '#553620' : '#33200f'; g.fillRect(x + c, y, 2, 2); }
      g.fillStyle = '#060403'; g.fillRect(x + LW - 2, tip + 4, 2, base - tip - 4);
      if (Math.random() < 0.3) { g.fillStyle = '#5e1612'; const sy = tip + randi(8, 20); for (let k = 0; k < randi(6, 16); k += 2) g.fillRect(x + 2, sy + k, 2, 2); g.fillStyle = '#9a2a24'; g.fillRect(x + 2, sy, 2, 4); }
      if (Math.random() < 0.12) gPaint(g, fromRows(ORC_WALL_MAPS.skull), WOODPAL, x - 2, tip - 12);
    }
    for (const by of [bar + 14, bar + 32]) { g.fillStyle = '#1e140c'; g.fillRect(A.x0 - 60, by, A.x1 - A.x0 + 120, 4); for (let x = A.x0 - 60; x < A.x1 + 60; x += 6) { g.fillStyle = (x / 6 | 0) % 2 ? '#8a7038' : '#5a4428'; g.fillRect(x & ~1, by, 4, 2); } }
    // 걸린 부족 깃발
    for (let i = 0; i < 6; i++) { const mx = Math.round((A.x0 + (i + 0.5) * (A.x1 - A.x0) / 6) / 2) * 2; if (Math.abs(mx - DOOR.n.x) < 90) continue; gPaint(g, fromRows(ORC_WALL_MAPS.banner), WOODPAL, mx - 9, bar + 8); }
    // 맹수 우리 철문 (북쪽 가운데): 어두운 굴 + 쇠창살 + 위에 큰 뿔 해골
    const gx = DOOR.n.x;
    for (let y = bar - 30; y < A.y0 + 2; y += 2) for (let x = gx - 34; x < gx + 34; x += 2) { const k = (y - (bar - 30)) / (A.y0 - bar + 32); g.fillStyle = dith(x >> 1, y >> 1, k * 0.35) ? '#1a0a06' : '#050202'; g.fillRect(x, y, 2, 2); }
    for (let x = gx - 32; x <= gx + 30; x += 8) { g.fillStyle = '#0b0806'; g.fillRect(x - 2, bar - 30, 6, A.y0 - bar + 32); g.fillStyle = '#6a6a74'; g.fillRect(x, bar - 30, 2, A.y0 - bar + 30); g.fillStyle = '#9a9aa4'; g.fillRect(x, bar - 30, 2, 4); }
    for (const yy of [bar - 18, bar + 10]) { g.fillStyle = '#0b0806'; g.fillRect(gx - 36, yy - 2, 72, 6); g.fillStyle = '#4a4a54'; g.fillRect(gx - 34, yy, 68, 2); }
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const px = gx + s * (40 + k * 2); g.fillStyle = '#0b0806'; g.fillRect(px - 4, bar - 40 - k * 2, 8, A.y0 - bar + 42 + k * 2); }
    for (const s of [-1, 1]) { g.fillStyle = '#7a5030'; g.fillRect(gx + s * 40 - 2, bar - 40, 4, A.y0 - bar + 40); }
    const SK = ['....kkkkkkk....', '..kkwwwwwwwkk..', '.kwwwwwwwwwwWk.', 'kwwkkkwwwkkkwWk', 'kwkrrkwwwkrrkWk', 'kwwkkkwkwkkkwWk', '.kwwwwkkkwwwWk.', 'w.kwkwkwkwkWk.w', 'Wk.kkkkkkkkk.kW', '.Wk.........kW.'];
    gPaint(g, fromRows(SK), WOODPAL, gx - 15, bar - 60);
    const horn = fromRows(['w......', 'Wk.....', '.Wk....', '..WWk..', '...kWWk']);
    gPaint(g, horn, WOODPAL, gx - 30, bar - 66); gPaint(g, horn.map(r => r.slice().reverse()), WOODPAL, gx + 16, bar - 66);
    g.fillStyle = '#0e0905'; g.fillRect(A.x0 - 60, A.y0 - 2, A.x1 - A.x0 + 120, 4);
  }

  // 투기장 바닥 장식: 모래판 가장자리를 두른 뼈·해골, 가운데 피로 그린 엄니 해골 문장
  function paintArenaFloor(g) {
    const rx = (A.x1 - A.x0) * 0.4, ry = (A.y1 - A.y0) * 0.38;
    // 모래판 가장자리로 밀려난 뼈 (v0.85): 고른 간격 대신 군데군데 뭉친 무더기와 빈 구간, 바깥쪽으로 흩어짐, 방향·모양 제각각
    const bone = (x, y, kind) => { x &= ~1; y &= ~1; const B = (xx, yy, w, h, c) => { g.fillStyle = c; g.fillRect(x + xx, y + yy, w, h); };
      if (kind === 0) { B(-2, -2, 12, 6, '#0b0806'); B(0, 0, 8, 2, '#d8cfbc'); B(-2, -2, 2, 2, '#d8cfbc'); B(8, 2, 2, 2, '#a8a090'); } // 가로 뼈
      else if (kind === 1) { B(-2, -2, 6, 12, '#0b0806'); B(0, 0, 2, 8, '#d8cfbc'); B(-2, -2, 2, 2, '#d8cfbc'); B(2, 8, 2, 2, '#a8a090'); } // 세로 뼈
      else if (kind === 2) { for (let k = 0; k < 4; k++) B(k * 2 - 2, k * 2 - 2, 6, 6, '#0b0806'); for (let k = 0; k < 4; k++) B(k * 2, k * 2, 2, 2, k === 3 ? '#a8a090' : '#d8cfbc'); } // 비스듬한 뼈
      else if (kind === 3) { B(-4, -4, 12, 10, '#0b0806'); B(-2, -2, 8, 4, '#d8cfbc'); B(0, 0, 2, 2, '#0b0806'); B(4, 0, 2, 2, '#0b0806'); B(-2, 2, 8, 2, '#a8a090'); } // 해골
      else if (kind === 4) { B(-2, -2, 14, 8, '#0b0806'); for (let k = 0; k < 5; k++) B(k * 2, 0, 2, k % 2 ? 4 : 2, '#b8ac90'); } // 갈비 조각
      else { B(-1, -1, 4, 4, '#0b0806'); B(0, 0, 2, 2, '#b8ac90'); } }; // 부스러기
    const nC = randi(9, 13);
    for (let c = 0; c < nC; c++) {
      const t0 = rand(0, TAU), n = randi(3, 11), spread = rand(0.08, 0.22);
      for (let i = 0; i < n; i++) { const t = t0 + rand(-spread, spread), out = 1 + Math.abs(rand(-0.06, 0.1)) * (Math.random() < 0.7 ? 1 : -0.4), x = CX + Math.cos(t) * rx * out + rand(-6, 6), y = CY + Math.sin(t) * ry * out + rand(-4, 4);
        bone(x, y, Math.random() < 0.12 ? 3 : Math.random() < 0.1 ? 4 : Math.random() < 0.3 ? 5 : randi(0, 2)); }
    }
    for (let i = 0; i < 26; i++) { const t = rand(0, TAU), out = rand(0.92, 1.25); bone(CX + Math.cos(t) * rx * out, CY + Math.sin(t) * ry * out, Math.random() < 0.4 ? 5 : randi(0, 2)); } // 외따로 흩어진 뼈
    // 문장: 피로 그린 엄니 해골 + 엇갈린 도끼 (6px 붓질, 가장자리 디더, 흘러내린 핏방울)
    const S6 = 6, GW = 36, GH = 26, em = (i, j) => { // 1=칠 0=비움
      const x = i - GW / 2 + 0.5, y = j - 11;
      const skull = Math.hypot(x / 8.5, (y + 1) / 7.5) < 1 || (y >= 4 && y <= 9 && Math.abs(x) <= 6 - (y - 4) * 0.4);
      const eye = Math.hypot((Math.abs(x) - 3.6) / 2.4, (y + 0.5) / 2.1) < 1, nose = y >= 2.5 && y <= 4.5 && Math.abs(x) <= (y - 2) * 0.7, teeth = y >= 7 && y <= 8 && Math.abs(x) <= 4.5 && (Math.round(x + 10) % 2 === 0);
      const tusk = (s) => { const tx = x * s; for (let k = 0; k <= 1; k += 0.05) { const cx = 6 + k * 5 + Math.sin(k * 2.2) * 2, cy = 8 - k * 15, w = 1.6 * (1 - k) + 0.4; if (Math.hypot(tx - cx, y - cy) < w) return true; } return false; };
      const axe = (s) => { const ax = x * s; const t = (ax + y) / 2, d = Math.abs(ax - y) / 1.41; if (d < 0.8 && t > -14 && t < 12) return true; const hx = ax + 12, hy = y + 12; return hx > -6 && hx < 1 && hy > -1 && hy < 7 && Math.hypot(hx + 1, hy - 3) < 5.5; };
      if (skull && !eye && !nose && !teeth) return 1; if (tusk(1) || tusk(-1)) return 1; if (!skull && (axe(1) || axe(-1))) return 1; return 0; };
    const ox = CX - GW * S6 / 2, oy = CY - 86;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { if (!em(i, j)) continue; const edge = !em(i - 1, j) || !em(i + 1, j) || !em(i, j - 1) || !em(i, j + 1);
      for (let a = 0; a < S6; a += 2) for (let bb = 0; bb < S6; bb += 2) { const x = (ox + i * S6 + a) & ~1, y = (oy + j * S6 + bb) & ~1; if (dith(x >> 1, y >> 1, edge ? 0.6 : 0.95)) { g.fillStyle = edge ? '#4a0a06' : ((x * 3 + y * 5) >> 1) % 9 === 0 ? '#5a100c' : '#7a1810'; g.fillRect(x, y, 2, 2); } }
      if (!em(i, j + 1) && Math.random() < 0.25) { const L = randi(2, 7) * 2; for (let k = 0; k < L; k += 2) { g.fillStyle = k > L - 4 ? '#4a0a06' : '#6a140e'; g.fillRect((ox + i * S6 + 2) & ~1, (oy + (j + 1) * S6 + k) & ~1, 2, 2); } } }
    for (let i = 0; i < 90; i++) { g.fillStyle = pick(['#4a0c08', '#7a1810']); g.fillRect((CX + rand(-120, 120)) & ~1, (CY + rand(-80, 70)) & ~1, 2, 2); }
  }

  // 위쪽 벽: 끝을 깎은 통나무 말뚝 울타리 + 가죽·해골·깃발 장식
  function paintOrcWall(g, R) {
    if (R.type === 'boss') return paintArenaWall(g, R);
    const top = A.y0 - 84;
    { const L = cellLayer(0, 0, W, A.y0); for (let y = 0; y < A.y0; y += 2) for (let x = 0; x < W; x += 2) { const k = clamp((y - (top - 40)) / 60, 0, 1); L.set(x, y, dith(x >> 1, y >> 1, k * 0.7) ? '#2a0e08' : '#140806'); } L.flush(g); } // v4.11 칸마다 fillRect → 한 번에
    // 하늘 연기 띠
    for (let i = 0; i < 40; i++) { const x = randi(0, W) & ~1, y = randi(top - 30, top + 20) & ~1; g.fillStyle = 'rgba(80,30,20,.35)'; g.fillRect(x, y, randi(6, 20) & ~1, 2); }
    const LW = 12;
    for (let x = (A.x0 - 40) & ~1; x < A.x1 + 40; x += LW) {
      const tip = top + randi(-3, 3) * 2, base = A.y0 + 2;
      for (let y = tip; y < base; y += 2) for (let c = 0; c < LW - 2; c += 2) {
        const tY = tip + Math.abs(c - (LW - 4) / 2) * 2; if (y < tY) continue;
        let col = c === 0 ? '#9a6a40' : c <= 4 ? '#7a5030' : c <= 6 ? '#553620' : '#33200f';
        if (y < tY + 6 && c <= 4) col = c === 0 ? '#d8b080' : '#c8a070'; // v2.82 깎은 끝은 밝은 나무 속
        else if (c === 2 && ((y - tip) >> 1) % 7 === 3) col = '#553620'; else if (c === 4 && ((y - tip + 6) >> 1) % 9 === 2) col = '#3a2414'; // 껍질 결
        g.fillStyle = (y - tip) % 22 === 20 && c > 0 ? '#2a180c' : col; g.fillRect(x + c, y, 2, 2);
      }
      g.fillStyle = '#060403'; g.fillRect(x + LW - 2, tip + 6, 2, base - tip - 6);
    }
    for (const by of [top + 24, A.y0 - 26]) { g.fillStyle = '#1e140c'; g.fillRect(A.x0 - 40, by, A.x1 - A.x0 + 80, 6); g.fillStyle = '#5a4428'; g.fillRect(A.x0 - 40, by, A.x1 - A.x0 + 80, 2); for (let x = A.x0 - 40; x < A.x1 + 40; x += 12) { g.fillStyle = '#3a2a18'; g.fillRect(x + 4, by + 2, 2, 4); } }
    g.fillStyle = '#0e0905'; g.fillRect(A.x0 - 40, A.y0 - 2, A.x1 - A.x0 + 80, 4);
    // 장식
    const deco = ROOMSTYLE.wall || [];
    const n = Math.max(2, Math.floor((A.x1 - A.x0) / 120));
    for (let i = 0; i < n; i++) {
      const k = deco[i % deco.length], mx = Math.round((A.x0 + (i + 0.5) * (A.x1 - A.x0) / n) / 2) * 2;
      if (!k || k === 'none' || Math.abs(mx - DOOR.n.x) < 44) continue;
      const m = ORC_WALL_MAPS[k], grid = fromRows(m), w = grid[0].length * 2, h = grid.length * 2;
      if (typeof OCC !== 'undefined' && !OCC.wall(mx - w / 2, (k === 'skull' ? top - 6 : k === 'spikes' ? A.y0 - 22 : top + 30) + (k === 'banner' ? -4 : 0), w, h)) continue; // v2.85
      gPaint(g, grid, WOODPAL, mx - w / 2, (k === 'skull' ? top - 6 : k === 'spikes' ? A.y0 - 22 : top + 30) + (k === 'banner' ? -4 : 0));
    }
  }

  const ORC_WALL_MAPS = {
    hide: ['k.........k', 'kbkkkkkkkbk', '.kbbbbbbbk.', '.kbBbbbBbk.', '.kbbbwbbbk.', '.kbbwkwbbk.', '.kbbbwbbbk.', '.kbBbbbBbk.', '.kbbbbbbbk.', 'kbkkkkkkkbk', 'k.........k'],
    skull: ['.kkkkk.', 'kwwwwWk', 'kwkwkWk', 'kwwwwWk', '.kwkwk.', '..kok..', '..kok..'],
    banner: ['kkkkkkkkk', 'koooooook', '.krrrrrk.', '.krrwrrk.', '.krwwwrk.', '.krrwrrk.', '.krwrwrk.', '.krrrrrk.', '.kRrRrRk.', '.k.k.k.k.'],
    spikes: ['w...w...w', 'Wk.kWk.kW', '.kWk.kWk.', '..kWkWk..', '...kkk...'],
  };

  // 북쪽 문: 굵은 통나무 기둥 두 개와 뿔 달린 가로대 / 다른 문: 흙바닥 출구 + 말뚝
  function paintDoorOrc(g, d) {
    const p = DOOR[d];
    if (d === 'n') {
      for (let y = A.y0 - 70; y < A.y0 + 2; y += 2) for (let x = p.x - 22; x < p.x + 22; x += 2) { const k = (y - (A.y0 - 70)) / 72; g.fillStyle = dith(x >> 1, y >> 1, k * 0.5) ? '#160c08' : '#060302'; g.fillRect(x, y, 2, 2); }
      const post = mkGrid(9, 46); for (let y = 1; y < 45; y++) for (let x = 1; x < 8; x++) post[y][x] = (y % 9 === 8) ? 'D' : x <= 2 ? 'h' : x <= 4 ? 'l' : x <= 6 ? 'd' : 'D';
      const po = gOutline(post); gPaint(g, po, WOODPAL, p.x - 34, A.y0 - 88); gPaint(g, po, WOODPAL, p.x + 18, A.y0 - 88);
      const beam = mkGrid(40, 6); for (let x = 1; x < 39; x++) for (let y = 1; y < 5; y++) beam[y][x] = y === 1 ? 'h' : y === 4 ? 'D' : x % 7 ? 'l' : 'd';
      beam[1][2] = beam[2][1] = 'w'; beam[1][37] = beam[2][38] = 'w';
      gPaint(g, gOutline(beam), WOODPAL, p.x - 40, A.y0 - 82);
      const sk = fromRows(ORC_WALL_MAPS.skull); gPaint(g, sk, WOODPAL, p.x - 7, A.y0 - 96);
      const horn = fromRows(['w......', 'Wk.....', '.Wk....', '..WWk..', '...kWWk']);
      gPaint(g, horn, WOODPAL, p.x - 48, A.y0 - 94); gPaint(g, horn.map(r => r.slice().reverse()), WOODPAL, p.x + 34, A.y0 - 94);
      return;
    }
    if (d === 's') { gPaint(g, genFloorExit(20, 36, 's'), WOODPAL, p.x - 20, p.y); gPaint(g, genDoorPost(16), WOODPAL, p.x - 30, p.y - 6); gPaint(g, genDoorPost(16), WOODPAL, p.x + 20, p.y - 6); return; }
    gPaint(g, genSideGate(d, true), WOODPAL, d === 'w' ? p.x - 80 : p.x, p.y - 28); // v2.21
  }

  // 토템: 얼굴을 깎아 쌓은 통나무, 꼭대기에 뿔
  var genTotem; // v4.27 옛 본문 삭제 (16줄) — 지금 쓰는 본체는 js/maps/scenery34.js 에 있음

  // 말뚝 우리 (v0.84): 둘레는 끝을 깎은 말뚝 울타리, 안쪽은 종류별로 채운다 — 뼈 무더기 / 부서진 무기 더미 / 도살장 / 맹수 우리
  const PEN_PAL = Object.assign({}, WOODPAL, { S: '#7a6e5c', u: '#22140c', U: '#2e1c10', v: '#3a0c08', x: '#6a3418', X: '#4a2410', g: '#808088', G: '#4a4a54', n: '#d8d8e0', p: '#f4ecdc', q: '#c03a2a' });

  function genPalisade(wc, hc, kind) {
    const NAT = true; // v3.19 우리 안 내용물을 듬성듬성 자연스럽게 · 뒤 울타리를 높임 · 도살장 우리는 피웅덩이로 대체되어 안 나옴 (false로 두면 예전 모습)
    kind = kind || pick(NAT ? ['bones', 'scrap'] : ['bones', 'scrap', 'meat']); // v1.20 맹수 우리(짚더미 둥지)는 무작위 배치에서 뺌
    const HH = 14, W0 = wc + 2, H0 = hc + HH + 2, g = mkGrid(W0, H0), set = (x, y, c) => { if (x >= 1 && x <= wc && y >= 1 && y < H0 - 1) g[y][x] = c; }, get = (x, y) => (g[y] && g[y][x]) || '.';
    const BH = NAT ? Math.max(4, Math.min(10, Math.round(hc * 0.28))) : 4; // v3.19 시안: 뒤 울타리 앞면이 보이는 높이 (앞 울타리와 깊이감을 맞춤)
    const ix0 = 3, ix1 = wc - 2, iy0 = BH + 1, iy1 = hc;
    // 1) 안쪽 바닥: 낮은 주파수 얼룩만 (잔노이즈 없이)
    const base = kind === 'meat' ? ['u', 'v'] : kind === 'scrap' ? ['u', 'X'] : kind === 'beast' ? ['U', 'u'] : ['u', 'U'], ph = rand(0, 6);
    for (let y = 1; y <= hc; y++) for (let x = 1; x <= wc; x++) { const v = 0.5 + 0.25 * Math.sin(x * 0.35 + ph) + 0.25 * Math.cos(y * 0.5 + x * 0.12); g[y][x] = dith(x, y, v * 0.6) ? base[1] : base[0]; } // v3.26 뒤 울타리 그늘 없음 (그림자는 정면 아래에만)
    // 2) 내용물: 가운데 둔덕(타원) 안에 엇갈린 격자로 물건을 촘촘히 쌓고, 둔덕 오른쪽 아래는 한 단계 어둡게 → 쌓인 더미로 읽히게
    const r = (a, b) => randi(a, b), cx = (ix0 + ix1) / 2, cy = (iy0 + iy1) / 2 + 0.5, hx = Math.max(3, (ix1 - ix0) / 2 - 1), hy = Math.max(2, (iy1 - iy0) / 2);
    const inHeap = (x, y, s = 1) => Math.hypot((x - cx) / (hx * s), (y - cy) / (hy * s)) < 1;
    const stamp = (rows, x0, y0, shadow = true) => rows.forEach((rw, j) => [...rw].forEach((c, i) => { const x = x0 + i, y = y0 + j; if (c === '.' || x < ix0 || x > ix1 || y < iy0 || y > iy1) return; set(x, y, c); }));
    const heap = (cells, stepX, stepY, fill) => {
      for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) if (inHeap(x, y, 1.05) && !(Math.hypot((x - cx) / hx, (y - cy) / hy) > 0.9 && dith(x, y, 0.5))) set(x, y, fill);
      for (let y = iy0 - 1; y <= iy1; y += stepY) for (let x = ix0 - 2 + ((y / stepY | 0) % 2) * (stepX >> 1); x <= ix1; x += stepX) if (inHeap(x + 1, y + 1, 0.95)) stamp(pick(cells), x + r(0, 1), y);
    };
    const DARK = { p: 'w', w: 'W', W: 'S', n: 'g', g: 'G', G: 'K', r: 'R', q: 'r', y: 's', s: 'o', o: 'O', h: 'l', l: 'd' };
    const shade = () => { for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) if (inHeap(x, y, 1.05)) { const t = (x - cx) / hx * 0.6 + (y - cy) / hy * 0.8; if (t > 0.35 && DARK[get(x, y)] && !(t < 0.6 && dith(x, y, 0.5))) set(x, y, DARK[get(x, y)]); } };
    const SKULL = ['.ppw.', 'pKwKW', '.wWW.', '..W..'], SKULL2 = ['.pw.', 'KwKW', '.WW.'];
    const BONES = [['pwwwW', 'w...W'], ['pwwW'], ['p..', '.w.', '..W'], ['..p', '.w.', 'W..'], ['pW', '.w', '.W'], ['pp.', '.ww', '..W']];
    const scatter = (n, cells) => { for (let i = 0; i < n; i++) { const x = r(ix0, ix1 - 3), y = r(iy0, iy1 - 2); if (!inHeap(x + 1, y + 1, 1.1)) stamp(pick(cells), x, y); } };
    const area = Math.max(1, (ix1 - ix0) * (iy1 - iy0));
    if (kind === 'bones') { // v1.03: 뼈 하나하나가 읽히게 — 뼈마다 어두운 테두리, 큰 해골은 눈구멍·코·이빨, 갈비뼈, 둔덕 오른쪽 아래 그늘
      for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) { const q = Math.hypot((x - cx) / (hx * 1.08), (y - cy) / (hy * 1.08)); if (NAT ? (q < 0.8 && dith(x, y, 0.55 - q * 0.5)) : (q < 1 && !(q > 0.85 && dith(x, y, 0.5)))) set(x, y, NAT ? 'U' : q > 0.7 ? 'U' : 'K'); }
      const BN = { long: ['pp...wp', 'wwwwwwW', 'WW...WW'], short: ['pp.wp', 'wwwwW', 'WW.WW'], d1: ['pp...', 'pww..', '.wwW.', '..wWW', '...WW'], d2: ['...wp', '..wwp', '.wwW.', 'WwW..', 'WW...'],
        rib: ['..pwW..', '.w.w.W.', 'w..w..W', '.w.w.W.', '..wWW..'], skull: ['.ppwww.', 'ppwwwwW', 'pKKwKKW', 'wKKwKKW', '.wwKwW.', '.WwWwW.'], skull2: ['.pww.', 'pwwwW', 'wKwKW', '.wKW.', '.WWW.'] };
      const stampO = (rows, x0, y0) => { // 테두리(K) 먼저, 그 위에 뼈
        rows.forEach((rw, j) => [...rw].forEach((c, i) => { if (c === '.') return; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = x0 + i + dx, y = y0 + j + dy; if (x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1 && inHeap(x, y, 1.08)) { const r2 = rows[j + dy], c2 = r2 && r2[i + dx]; if (!c2 || c2 === '.') set(x, y, 'K'); } } }));
        rows.forEach((rw, j) => [...rw].forEach((c, i) => { const x = x0 + i, y = y0 + j; if (c !== '.' && x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1) set(x, y, c); })); };
      const pool = [BN.long, BN.long, BN.short, BN.d1, BN.d2, BN.rib, BN.skull2];
      for (let y = Math.round(iy0 + 1); y <= iy1 - 2; y += 3) for (let x = ix0 - 1 + ((y >> 1) % 2) * 4; x <= ix1 - 3; x += 7 + randi(-1, 1)) { const pc = pick(pool); if (NAT && Math.random() < 0.78) continue; if (inHeap(x + pc[0].length / 2, y + pc.length / 2, 0.92)) stampO(pc, x + (NAT ? randi(-2, 2) : 0), y + (NAT ? randi(-1, 1) : 0)); }
      shade();
      const nS = Math.max(1, Math.round(area / (NAT ? 420 : 140))); for (let i = 0; i < nS; i++) stampO(Math.random() < 0.7 ? BN.skull : BN.skull2, Math.round(cx + rand(-hx * 0.55, hx * 0.35)) - 3, Math.round(cy + rand(-hy * 0.55, hy * 0.05)) - 3);
      for (let i = 0; i < area / 120; i++) { const x = r(ix0, ix1 - 6), y = r(iy0, iy1 - 2); if (!inHeap(x + 2, y + 1, 1.1)) stampO(pick([BN.short, BN.d1, BN.d2]), x, y); }
    } else if (kind === 'scrap' || kind === 'meat') { // v1.64: 뼈 무더기와 같은 방식 — 물건마다 어두운 테두리, 엇갈린 격자로 쌓고 둔덕 오른쪽 아래 그늘, 큰 물건은 맨 위에
      const stampK = (rows, x0, y0) => { // 테두리(K) 먼저, 그 위에 물건
        rows.forEach((rw, j) => [...rw].forEach((c, i) => { if (c === '.') return; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = x0 + i + dx, y = y0 + j + dy; if (x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1 && inHeap(x, y, 1.12)) { const cc = rows[j + dy] && rows[j + dy][i + dx]; if (!cc || cc === '.') set(x, y, 'K'); } } }));
        rows.forEach((rw, j) => [...rw].forEach((c, i) => { const x = x0 + i, y = y0 + j; if (c !== '.' && x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1) set(x, y, c); })); };
      const disc = (sx, sy, R0, fn) => { for (let y = -R0 - 1; y <= R0 + 1; y++) for (let x = -R0 - 1; x <= R0 + 1; x++) { const d = Math.hypot(x, y * 1.15); if (d <= R0 + 1.2 && d > R0 + 0.3) set(sx + x, sy + y, 'K'); else if (d <= R0 + 0.3) set(sx + x, sy + y, fn(x, y, d)); } };
      if (kind === 'scrap') { // 부서진 무기 더미: 부러진 칼, 도끼머리, 뿔 투구, 창날, 둥근 방패
        for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) { const q = Math.hypot((x - cx) / (hx * 1.0), (y - cy) / (hy * 1.0)); if (q < 1 && dith(x, y, 0.75 - q * 0.6)) set(x, y, q > 0.6 ? 'X' : 'U'); }
        const SC = { sword: ['.o.nnnnnn', 'ddoggggggn', '.o.GGGGGG.'], sword2: ['nnnnnn.o.', 'ggggggodd', 'GGGGG..o.'], axe: ['.nng.', 'nngGG', 'ngGGd', 'nngGG', '.nGG.'],
          helm: ['w.....W', 'wnnnggW', '.ngggG.', '.gKgKG.', '.GGGGG.'], spear: ['...n', '..ng', 'dngG', '.dG.'], rust: ['xxxX', 'xXXX'], arrow: ['pW.....n', '.ddddddg'] };
        const pool = [SC.sword, SC.sword2, SC.axe, SC.spear, SC.rust, SC.sword, SC.arrow];
        for (let y = Math.round(iy0 + 1); y <= iy1 - 2; y += 5) for (let x = ix0 + ((y >> 1) % 2) * 6; x <= ix1 - 3; x += 13 + randi(-2, 2)) { const pc = pick(pool); if (Math.random() < (NAT ? 0.42 : 0.8) && inHeap(x + pc[0].length / 2, y + pc.length / 2, 0.85)) stampK(pc, x + (NAT ? randi(-2, 2) : 0), y + (NAT ? randi(-1, 1) : 0)); } // v1.64 듬성듬성
        shade();
        const nB = Math.max(1, Math.round(area / (NAT ? 800 : 320))); // 방패·투구는 맨 위
        for (let i = 0; i < nB; i++) { const sx = Math.round(cx + rand(-hx * 0.5, hx * 0.4)), sy = Math.round(cy + rand(-hy * 0.4, hy * 0.1)), R0 = area > 600 ? 4 : 3, stripe = Math.random() < 0.5;
          disc(sx, sy, R0, (x, y, d) => d > R0 - 0.8 ? (x + y < 0 ? 'g' : 'G') : d < 1.2 ? (x + y < 0 ? 'n' : 'g') : stripe && Math.abs(x) < 1 ? 'r' : (x + y < -1 ? 'h' : x + y < 2 ? 'l' : 'd')); }
        for (let i = 0; i < Math.max(1, Math.round(area / (NAT ? 1200 : 420))); i++) stampK(SC.helm, Math.round(cx + rand(-hx * 0.6, hx * 0.3)) - 3, Math.round(cy + rand(-hy * 0.6, 0)) - 2);
        for (let i = 0; i < area / 300; i++) { const x = r(ix0, ix1 - 6), y = r(iy0, iy1 - 2); if (!inHeap(x + 2, y + 1, 1.1)) stampK(pick([SC.spear, SC.arrow, SC.rust]), x, y); }
      } else { // 도살장: 핏물 웅덩이, 고깃덩이·뼈 붙은 넓적다리·갈비짝 더미, 맨 위 도마와 박힌 식칼
        for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) { const d = Math.hypot((x - cx) / (hx * 1.3), (y - cy) / (hy * 1.3)); if (d < 1 && dith(x, y, 1.4 - d)) set(x, y, d < 0.6 ? 'R' : 'v'); }
        const MT = { ham: ['.rqqr...', 'rqqrrRpw', 'rrrrRR.p', '.RRRR...'], ham2: ['...rqqr.', 'wprrqrrR', 'p.RRrrrR', '...RRRR.'], chunk: ['.qqr.', 'qprrR', 'rrrRR', '.RRR.'],
          ribs: ['p.p.p.p', 'w.w.w.w', 'rqrrrrR', 'RRRRRRR'], fat: ['.pqr', 'pqrR', 'rRR.'], bone: ['pp.wp', 'wwwwW', 'WW.WW'] };
        const pool = [MT.ham, MT.ham2, MT.chunk, MT.chunk, MT.fat, MT.ribs, MT.bone];
        for (let y = Math.round(iy0 + 1); y <= iy1 - 2; y += 5) for (let x = ix0 + ((y >> 1) % 2) * 6; x <= ix1 - 3; x += 12 + randi(-2, 2)) { const pc = pick(pool); if (Math.random() < 0.8 && inHeap(x + pc[0].length / 2, y + pc.length / 2, 0.85)) stampK(pc, x, y); } // v1.64 듬성듬성
        shade();
        // 맨 위: 나무 도마(둥근 그루터기)와 박힌 식칼
        const bx = Math.round(cx + rand(-hx * 0.3, hx * 0.2)), by = Math.round(cy + rand(-hy * 0.3, 0)), R0 = area > 600 ? 4 : 3;
        disc(bx, by, R0, (x, y, d) => d > R0 - 0.8 ? (x + y < 0 ? 'l' : 'd') : (Math.round(d) % 2 ? 'h' : 's'));
        stampK(['nnnng', 'nggGG', 'ngGGG', '..ld.', '..dD.'], bx - 1, by - R0 - 3);
        for (let i = 0; i < Math.max(0, Math.round(area / 450)); i++) stampK(MT.ribs, Math.round(cx + rand(-hx * 0.7, hx * 0.2)) - 3, Math.round(cy + rand(-hy * 0.2, hy * 0.4)) - 2);
        for (let i = 0; i < area / 260; i++) { const x = r(ix0, ix1 - 4), y = r(iy0, iy1 - 2); if (!inHeap(x + 2, y + 1, 1.1)) { if (Math.random() < 0.5) stampK(pick([MT.bone, MT.chunk]), x, y); else { set(x, y, 'q'); set(x + 1, y, 'R'); } } }
      }
    } else { // 맹수 우리: 짚더미 둥지, 그 위 갉아먹힌 뼈, 바닥을 기는 사슬, 발톱 자국
      heap([['yys'], ['ysy'], ['syo'], ['yyo'], ['ys']], 3, 1, 'o'); shade();
      for (let i = 0; i < 2; i++) { let x = ix0, y = r(iy0, iy1); for (let k = 0; x <= ix1; k++) { if (!inHeap(x, y, 0.9)) set(x, y, k % 2 ? 'G' : 'g'); x++; if (Math.random() < 0.25) y = clamp(y + pick([-1, 1]), iy0, iy1); } }
      for (let i = 0; i < area / 70 + 1; i++) stamp(pick(BONES), Math.round(cx + rand(-hx * 0.6, hx * 0.4)), Math.round(cy + rand(-hy * 0.5, hy * 0.3)));
      stamp(SKULL, Math.round(cx + rand(-hx * 0.3, hx * 0.2)) - 2, Math.round(cy - hy * 0.4));
      for (let i = 0; i < area / 120 + 1; i++) { const x = r(ix0, ix1 - 5), y = r(iy0, iy1 - 3); if (!inHeap(x, y, 1.1)) for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) set(x + k * 2 + j, y + j, 'K'); }
    }
    // 3) 뒤·옆 울타리: 뒤쪽은 작은 말뚝 앞면이 보이고, 옆은 말뚝 머리
    for (let x = 1; x <= wc; x++) { const c = (x - 1) % 3, tall = ((x - 1) / 3 | 0) % 2;
      if (c === 1) set(x, 1 - 0 + (tall ? 0 : 1), 'h');
      for (let y = 2 + (tall ? 0 : 1); y <= BH; y++) set(x, y, c === 0 ? (y > BH - 2 ? 'd' : 'l') : c === 1 ? (y > BH - 2 ? 'D' : 'd') : 'K');
      if (BH > 5) { const ry = 2 + Math.round(BH * 0.45); if (c !== 2) set(x, ry, (x % 9) < 2 ? 's' : 'D'); if (((x - 1) / 3 | 0) % 7 === 3 && c === 0) for (let y = 4; y < BH; y++) if (y % 2) set(x, y, 'r'); } // 밧줄 띠 · 흘러내린 피
      if (c === 0 && !tall) set(x, 2, 'K'); }
    if (BH > 5) for (let x = 3; x <= wc - 2; x++) if (x & 1) set(x, BH, 'U'); // 뒤 울타리 밑동 — v3.26 한 칸 건너 (두꺼운 띠 대신)
    for (let y = 2; y <= hc; y++) for (const [x, c] of [[1, 'h'], [2, 'd'], [wc - 1, 'l'], [wc, 'D']]) set(x, y, (y % 3 === 0) ? 'K' : c);
    // 4) 앞 울타리: 끝을 깎은 굵은 말뚝 (위로 솟은 뾰족 끝), 밧줄 감기, 꽂힌 해골, 흘러내린 피
    const SW = 4;
    for (let x0 = 1; x0 <= wc; x0 += SW) { const tall = Math.random() < 0.5 ? 2 : 0, top = hc + 1 - 2 - tall;
      for (let y = top; y <= hc + HH; y++) for (let c = 0; c < SW; c++) { const x = x0 + c; if (x > wc) continue; const d = y - top;
        if (d === 0 && c !== 1) continue; if (d === 1 && c === 3) continue;
        set(x, y, c === 3 ? 'K' : d <= 2 && c <= 1 ? 's' : d === 0 ? 'h' : c === 0 ? 'h' : c === 1 ? ((y + x0) % 7 === 0 ? 'd' : 'l') : ((y + x0) % 5 === 0 ? 'D' : 'd')); } // v2.82 깎은 끝 밝은 속 · 껍질 결
      if (Math.random() < 0.22 && x0 + 3 <= wc) { const sy = top - 1; [['.pw.', 'pKwK', 'wwWW', '.WW.']].forEach(m => m.forEach((rr, j) => [...rr].forEach((ch, i) => { if (ch !== '.' && sy - 3 + j >= 0) { if (g[sy - 3 + j]) g[sy - 3 + j][x0 + i] = ch; } }))); for (let k = 0; k < r(2, 5); k++) set(x0 + 1, top + 1 + k, k % 2 ? 'R' : 'r'); }
      else if (Math.random() < 0.18) for (let k = 0; k < r(2, 6); k++) set(x0 + r(0, 2), hc + 2 + k, k > 2 ? 'R' : 'r');
    }
    for (let x = 1; x <= wc; x++) { const y = hc + 5 + ((x >> 1) & 1); if (get(x, y) !== 'K') set(x, y, (x % 2) ? 'y' : 'o'); const y2 = hc + 10 + (((x + 1) >> 1) & 1); if (get(x, y2) !== 'K') set(x, y2, (x % 2) ? 'o' : 'O'); }
    for (let x = 1; x <= wc; x++) { set(x, hc + HH, (x & 1) ? 'D' : 'd'); if (Math.random() < 0.4) set(x, hc + HH - 1, 'U'); }
    // v3.19 외곽선 기준: 우리 안 뼈 · 해골 · 부서진 무기는 검은 테두리 대신 제 색을 어둡게 (바닥 흙 · 울타리 그늘 · 앞 울타리는 그대로)
    if (window.DEOUT !== false && kind === 'bones') deOutlineGrid(g, PEN_PAL, ix0, iy0 + 2, ix1, hc - 4, { bg: 'uUvXx'.split('').map(c => PEN_PAL[c].toLowerCase()), sepOnly: true, f: 0.42 });
    const og = gOutline(g); // v3.26 밑 그림자 외곽선은 디더로 (두꺼워 보이지 않게)
    for (let k = 0; k < 3; k++) og.push(og[0].map(() => '.')); // v3.26 정면 아래에만 디더 그림자 (2 · 3번째 줄은 더 성기게)
    for (let x = 1; x < og[0].length - 1; x++) { let y = og.length - 4; while (y >= 0 && og[y][x] === '.') y--; if (y < 0) continue; for (let k = 1; k <= 3; k++) if (dith(x, y + k, k === 1 ? 0.6 : k === 2 ? 0.35 : 0.15)) og[y + k][x] = 'K'; }
    return { g: og, HH };
  }

  // 망루: 네 기둥 위 발판과 난간, 가죽 지붕, 앞에 사다리와 깃발
  var genWatchtower; // v4.27 옛 본문 삭제 (18줄) — 지금 쓰는 본체는 js/maps/scenery34.js 에 있음

  // 가죽 천막: 앞면 삼각형, 가운데 어두운 입구, 꼭대기에 엇갈린 장대
  var genTent; // v4.27 옛 본문 삭제 (17줄) — 지금 쓰는 본체는 js/maps/scenery34.js 에 있음

  function makeOrcObsSprites(R, out) {
    for (const b of R.obs) {
      if (b.t === 'pit' || b.t === 'prop' || b.t === 'drum' || b.t === 'post') continue;
      if (b.t === 'pillar') {
        const g0 = genTotem(), c = gCanvas(g0, WOODPAL);
        out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 6) & ~1, sy: b.y, ob: b });
      } else if (b.t === 'rock') {
        if (typeof CAMP3 !== 'undefined') { const c = CAMP3.rock(b.r > 17 ? 52 : 34, b.r > 17 ? 28 : 20, 'red', (Math.random() * 1e6) | 0); out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 14) & ~1, sy: b.y, ob: b }); continue; } // v3.19 모난 붉은 흙빛 바위
      } else {
        const wc = Math.round(b.w / 2), hc = Math.round(b.h / 2), tent = !b.tower && b.w <= 100 && b.h <= 80 && Math.random() < 0.55;
        const { g, HH } = b.tower ? genWatchtower(wc, hc) : tent ? genTent(wc, hc) : genPalisade(wc, hc);
        out.push({ cv: gCanvas(g, PEN_PAL), x: Math.round(b.x0 - 2) & ~1, y: Math.round(b.y0 - HH * 2 - 2) & ~1, sy: b.y1, ob: b });
      }
    }
  }

  // 서 있는 소품 (부락)
  // v2.80 부락 소품 다시 그림 (외곽선 1칸 · 왼쪽 위 빛) — 우리 · 도마 · 바리케이드 · 해골 제단 · 교수대도 여기서 정의 (spProp은 건너뜀)
  Object.assign(PROP_MAPS, {
    orcFire: [["......k.....", "....kkrk....", "...krkOrk...", "...kOrOOrk..", "..krOOoOOrk.", "kkkryOyyOrkk", "wbbryyyyyrBb", "kkbbCCCCBBck", "k12212c12112", "k33422422433"], {"k": "#0b0a0e", "1": "#9a94a4", "2": "#76708a", "3": "#55506a", "4": "#38344a", "y": "#fff4c8", "o": "#ffd060", "O": "#ff8a2a", "r": "#e2501c", "c": "#2a1a10", "C": "#5a2a14", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a"}],
    skullPike: [["..kkkk..", ".kXXxxk.", "kXXXxxxk", "kZZXxZZk", "kZZxxZZk", "kxxZZzzk", ".kXXxxk.", ".kzxzxk.", "..kwVk..", "..kwnk..", ".khhHHk.", "..kVbkHk", "..kwVkk.", "..kwbk..", "..kwbk..", "..kwbk..", ".kBBPPk."], {"k": "#0b0a0e", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "Z": "#4a443a", "h": "#c4a466", "H": "#806838", "n": "#5a1414", "V": "#6a1410"}],
    meatRack: [["wwbbk......kwwbb", "kwbkkkkkkkkkkwbk", "WhHWWWWWWWWWWhHW", "bhHbbbbbbbbbbhHb", "kwbkGkkkGkkGkwbk", "kwbkmk.kgkkmkwbk", "kwbffMkkkkffMwbk", "kwbfmMkffMfmMwbk", "kwbmmMkfmMmmMwbk", "kwbmmnkmmMmmnwbk", "kwbkkkkmmnkkkwbk", "kwbkVk.kkkkVkwbk", "kwbkk...kk.kkwbk", "kwbkvk.kvvkvkwbk"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "m": "#c4544a", "M": "#8a2a24", "n": "#5a1414", "f": "#ecd2b4", "v": "#3e0a08", "V": "#6a1410", "G": "#8e889c", "g": "#615c72", "h": "#c4a466", "H": "#806838"}],
    woodPile: [[".......kkkkkwwbk.", "......kaaawwbbk..", "....kkaaGGwbbk...", "...kWWwaGgbWWk...", "..kbwwwwwwwwwbk..", "..kPPPPPPPPPPPk..", ".kWWBBBBBBBBBWWk.", "kbwBwwBwwBwwwwwbk", "kPPPPPPPPPPPPPPPk", "kWBBBBBBBBBBBBBWk", "bwBwwwwwBwwBwwwwb", "BbbbbbBbbbbbbbbBB", "kBBBBBBBBBBBBBBBk"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72"}],
    hideRack: [["wbkkkkkkkkkkwb", "WWWWWWWWWWWWWW", "bbbbbbbbbbbbbb", "whhkeeEEEkkkhb", "wbhheeXEEjhhwb", "wbkeejEEEjjkwb", "wbeeXjEEEjjkwb", "wbEEEjXxEjjhhb", "whhEEjxEEjjkwb", "wbkEEEEEEjkkwb", "wbhhhEEEEkhhwb", "whhkkkkkkkkkhb", "wwwwwwwwwwwwww", "BBBBBBBBBBBBBB", "wbkkkkkkkkkkwb", "wbk........kwb"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "e": "#b88c62", "E": "#946a46", "j": "#6a4a30", "h": "#c4a466", "X": "#ece4d0", "x": "#bcb2a0"}],
    boneHeap: [[".................", "..k......k.......", ".kXk....kXk..kk..", "kXXkkkkkxxxkkXxk.", ".kxXXXxxxxkkXXxxk", ".kkkxxXkkkkXZXZZk", "kXxxxkkXXXXxxzxxk", "Xxxkk.kkkkXxxzxxk", "kxkkzkzkzkxkkkkk."], {"k": "#0b0a0e", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "Z": "#4a443a"}],
    orcCage: [["wbWWWWWWWWWWWWwb", "hHbbbbbbbbbbbbhH", "wbBGBGBBBBgBgBwb", "wbBGBGBBBBgBgBwb", "wbBGBGBBBBgBgBwb", "wbPGPGPPPPgPgPwb", "wbPGPGPPPPgPgPwb", "wbGGGGGGGGGGGGwb", "hHgggggggggggghH", "wbPGPGPPPPgPgPwb", "wbPGPGPXXxgPGdwb", "wbPGPGXXXxgPGdwb", "wbPGPGXZXZgPdPwb", "wbPGPGPXzXgPgPwb", "wbPGPGPxzxgPgPwb", "wbPGXGPPzPgxgPwb", "wbPGXGXXzxgxgPwb", "wbPGXGPPzPgxgPwb", "wbPGXGXXzxgxgPwb", "wbhGXGhHzHgxghwb", "wbHGhGHHHhgHgHwb", "hHwwwwwwwwwwwwhH", "wbBBBBBBBBBBBBwb", "kPPPPPPPPPPPPPPk"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "G": "#8e889c", "g": "#615c72", "d": "#3e3a4a", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "Z": "#4a443a", "h": "#c4a466", "H": "#806838"}],
    chopBlock: [["....................", ".........kkk....kkk.", "......kkkGddk.kkbbBk", "....kkddddgdkkbwBBk.", "...kdddaGDgdbwBBBk..", "...kGGaGGGggBBkkk...", "...kGaGGGGggdk......", "....kGGGGGggdk......", "....kGGGGGWWWkkk....", "...kWMmbWWWWbbWWk...", "..kwWbbWWbWWmbbWwk..", "..kwwWbbWWWWmMWwBk..", "..kwwbbwwwwwmMBBBk..", "..kwwbbbbbPbBMBPBk..", "..kwPbbbbbbbBMBBBk..", "..kwwbbbbbbbBBBBBk..", ".kPPPBBBBBBBBVVBPPk.", "..kkkkkkkkVVvVVvVk.."], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72", "d": "#3e3a4a", "D": "#26222e", "m": "#c4544a", "M": "#8a2a24", "v": "#3e0a08", "V": "#6a1410"}],
    spikeBar: [[".kk......kkk......kkk......k", "kmbk....kffbk....kmmbk....kf", "kWMbk..kwWWWbk..kwMWMbk..kwW", ".kWbk..kwBkWbk..kwBkWbk..kwB", ".kWWbkkwBBkWWbkkwBBkWWbkkwBB", "..kWbkkwBk.kWbkkwBk.kWbkkwBk", ".kkkWbwBkkkkkWbwBkkkkkWbwBk.", "kWWWWhHWWWWWWWhHWWWWWWWhHWWk", "kwwwBhHwwwBwwwhHwBwwBwwhHBwk", "kbbbbhHbbbbbbbhHbbbbbbbhHbbk", ".kkkwBWbkkkkkwBWbkkkkkwBWbk.", "..kwBkkWbk.kwBkkWbk.kwBkkWbk", ".kwBBkkWWbkwBBkkWWbkwBBkkWWb", ".kwBk..kWbkwBk..kWbkwBk..kWb", "kwBBk..kWWwBBk..kWWwBBk..kWW", "kwPk....kPwPk....kPwPk....kP"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "m": "#c4544a", "M": "#8a2a24", "f": "#ecd2b4", "h": "#c4a466", "H": "#806838"}],
    skullPile: [[".......kok........", "......kfxk........", "......kfxk........", "......kfxfk.......", ".....kXXXxxk......", ".....kXZXZxk......", "......kXzXk.......", "....kkkxzxkkk.....", "...kXXxkkkXXxk....", "..kXXXxxkXXXxxk...", "..kXZXZxkXZXZxk...", "...kXzXk.kXzXk....", ".kkkxzxkkkxzxkkk..", "kXXxkkkXXxkkkXXxk.", "XXXxxkXXXxxkXXXxxk", "XZXZxkXZXZxkXZXZxk", "kXzXk.kXzXk.kXzXk.", "kxzxk.kxzxk.kxzxk.", "kPPBBBBBBBBBBBBPPk"], {"X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "Z": "#4a443a", "k": "#0b0a0e", "B": "#4a301a", "P": "#2e1c10", "o": "#ffd060", "f": "#f4ecd4"}],
    meatGallows: [["kkkkkkkkkkkkkkkkkkkkkkkk", "WWWWWWWWWWWWWWWWWWWWWWWW", "wwwwwwwwwwwwwwwwwwwwwwww", "BBBBBBBBBBBBBBBBBBBBBBBB", "kkhhkkkkgkkkgkkBHkkkhhkk", ".kHHk.kbGk.kGk.khkkkHHk.", ".kwbkkbkgk.kgk.kHBBkwbk.", ".kwbkbkkGk.kGk.khkBkwbk.", ".kwbbk.kgk.kgk.kHkBBwbk.", ".kwbk..kGk.kagkkhkkkwbk.", ".kwbk..kgk..kgkkHk.kwbk.", ".kwbk..kGk...k.khk.kwbk.", ".kwbk...kak...kkHkkkwbk.", ".kwbk..kmmk..kXXXxxkwbk.", ".kwbk.kfmmMk.kzkXkzkwbk.", ".kwbk.kfmmMk.kXXXxxkwbk.", ".kwbkkfffmMMk.kkXkkkwbk.", ".kwbkkffmmMMkkXXXxxkwbk.", ".kwbk.kmmmMk..kkXkkkwbk.", ".kwbk.kmmnMk.kXXXxxkwbk.", ".kwbk..kmmk...kkXkkkwbk.", ".kwbk..kVk......kVkkwbk.", ".kwbk...kk.......k.kwbk.", ".kwbk...kVk........kwbk.", ".kwbk.kkkkkkkkkkk..kwbk.", ".kwbkkvvvVVVVVvvvk.kwbk.", ".kwbkkvvVVVVVVVvvk.kwbk.", "kBBBBkkkkkkkkkkkk.kPPPPk"], {"k": "#0b0a0e", "W": "#b08454", "w": "#8c6238", "b": "#6a4626", "B": "#4a301a", "P": "#2e1c10", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72", "m": "#c4544a", "M": "#8a2a24", "n": "#5a1414", "f": "#ecd2b4", "v": "#3e0a08", "V": "#6a1410", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "h": "#c4a466", "H": "#806838"}],
  });

  Object.assign(PROPS, {
    orcFire: { r: 9, foot: 2, light: { r: 96, c: '255,140,60', ca: 0.22, dy: -14 }, flame: [[4, 0], [6, 0], [8, 0]] },
    orcCage: { r: 12, foot: 1 }, chopBlock: { r: 10, foot: 2 }, spikeBar: { r: 13, foot: 1 }, skullPile: { r: 9, foot: 1, light: { r: 60, c: '255,170,80', ca: 0.12, dy: -30 }, flame: [[8, 0]] }, meatGallows: { r: 12, foot: 1 },
    skullPike: { r: 4, foot: 1 }, meatRack: { r: 12, foot: 2 }, woodPile: { r: 12, foot: 2 }, hideRack: { r: 10, foot: 2 }, boneHeap: { foot: 1 },
  });

  // ---- v0.84: 부락의 잔혹한 소품 — 해골 든 철창, 식칼 박힌 도마 그루터기, 말뚝 바리케이드, 촛불 해골 무더기, 고기 매단 교수대
  let ORC_PROPS = false;

  function ensureOrcProps() {
    if (ORC_PROPS) return; ORC_PROPS = true;
    const P = PEN_PAL;
    spProp('orcCage', 16, 24, (x, y) => { // 나무 받침 위 쇠창살 우리, 안에 웅크린 해골
      if (y <= 2) return y === 0 ? (x >= 6 && x <= 9 ? 'g' : null) : x >= 1 && x <= 14 ? (y === 1 ? 'h' : 'd') : null;
      if (y >= 21) return x >= 0 && x <= 15 ? (y === 21 ? 'l' : 'D') : null;
      if (x < 1 || x > 14) return null;
      if (x % 3 === 1) return x === 1 ? 'n' : 'g';
      if (y === 10) return 'G';
      const sk = [['..', '.pw', 'pKwK', 'wwW', '.W'], 12];
      if (y >= 13 && y <= 15 && x >= 5 && x <= 8) return y === 13 ? (x === 5 ? '.' : 'p') : y === 14 ? (x === 6 || x === 8 ? 'K' : 'w') : (x === 8 ? 'W' : 'w');
      if (y >= 16 && y <= 20 && x >= 4 && x <= 10) return (y % 2 === 0 && x >= 5 && x <= 9) ? 'W' : (x === 7 ? 'w' : (y === 20 ? 'U' : 'u'));
      return y >= 18 ? 'U' : 'u';
    }, { r: 12, foot: 1 }, P);
    spProp('chopBlock', 20, 18, (x, y) => { // 식칼 박힌 도마 그루터기, 피가 흘러내린다
      const blade = y <= 8 && x >= 6 && x <= 13 && y >= 1 && x - 6 >= (8 - y) * 0.5 && x - 6 <= (8 - y) * 0.5 + 6;
      if (blade) return y === 1 || x - 6 > (8 - y) * 0.5 + 5 ? 'n' : y >= 7 ? 'G' : 'g';
      if (y <= 9 && x >= 13 && x <= 18 && y >= 3 && Math.abs(y - (3 + (x - 13) * 0.8)) < 1) return x > 16 ? 'O' : 'o';
      const ex = Math.hypot((x - 9.5) / 8, (y - 10) / 2.6);
      if (ex < 1 && y <= 12) return (x === 9 && y === 10) || ex > 0.85 ? 'd' : (Math.abs(ex - 0.45) < 0.12 ? 'l' : (x > 11 && y > 10 && x < 15 ? 'r' : 'h'));
      if (y > 10 && y <= 16 && x >= 2 && x <= 17) { if ((x === 12 || x === 13) && y <= 13 + (x % 2) * 2) return x === 12 ? 'r' : 'R'; return y === 16 ? 'D' : x <= 4 ? 'l' : x <= 13 ? 'd' : 'D'; }
      if (y === 17 && x >= 10 && x <= 16) return x % 2 ? 'v' : 'r';
      return null;
    }, { r: 10, foot: 2 }, P);
    spProp('spikeBar', 28, 16, (x, y) => { // 엇갈린 말뚝 바리케이드 (끝에 피)
      if (y >= 9 && y <= 11 && x >= 2 && x <= 25) return y === 9 ? 'h' : y === 10 ? 'l' : 'd';
      for (const cx of [5, 13, 21]) for (const s of [-1, 1]) { const t = (y - 10) * s, xx = cx + t * 0.7; if (Math.abs(x - xx) < 1.1 && y >= 1 && y <= 15) { const tip = y <= 2 || y >= 15; return tip ? (y <= 2 ? 'r' : 'D') : s > 0 ? 'l' : 'd'; } }
      if (y === 13 && x % 6 === 2) return 'o';
      return null;
    }, { r: 13, foot: 1 }, P);
    spProp('skullPile', 18, 16, (x, y) => { // 해골을 쌓아 올린 제단, 꼭대기엔 녹은 초
      const rows = [[3, 12], [6, 9], [9, 6]]; // [y top, 몇 개]
      if (y <= 2 && (x === 8 || x === 9)) return y === 0 ? (x === 8 ? 'y' : null) : y === 1 ? 's' : 'w';
      for (const [ty, n] of [[12, 4], [8, 3], [4, 2]]) { const w = n * 4, x0 = Math.round((18 - w) / 2); if (y >= ty - 1 && y <= ty + 2 && x >= x0 && x < x0 + w) { const lx = (x - x0) % 4, ly = y - ty + 1; if (ly === 0) return lx === 0 || lx === 3 ? null : 'p'; if (ly === 1) return lx === 0 ? 'w' : lx === 3 ? 'W' : 'w'; if (ly === 2) return lx === 1 || lx === 2 ? 'K' : 'W'; return lx === 3 ? null : 'W'; } }
      if (y >= 15) return x >= 2 && x <= 15 ? 'U' : null;
      return null;
    }, { r: 9, foot: 1, light: { r: 60, c: '255,170,80', ca: 0.12, dy: -30 }, flame: [[8, 0]] }, P);
    spProp('meatGallows', 24, 28, (x, y) => { // 고기와 사슬을 매단 교수대
      if (x >= 2 && x <= 3 && y >= 1) return x === 2 ? 'h' : 'd';
      if (x >= 20 && x <= 21 && y >= 1) return x === 20 ? 'l' : 'D';
      if (y >= 1 && y <= 2 && x >= 0 && x <= 23) return y === 1 ? 'h' : 'd';
      if (y === 3 && (x === 4 || x === 19)) return 'd';
      for (const [hx, len, kind] of [[8, 9, 'm'], [14, 5, 'c'], [17, 11, 'r']]) {
        if (x === hx && y >= 3 && y < 3 + len) return y % 2 ? 'g' : 'G';
        if (kind === 'm' && y >= 3 + len && y <= 3 + len + 7 && Math.abs(x - hx) <= (y - 3 - len < 2 ? 1 : 2)) return x === hx - 2 || (x === hx - 1 && y < 6 + len) ? 'q' : y > 7 + len ? 'R' : 'r';
        if (kind === 'c' && y === 3 + len && Math.abs(x - hx) <= 1) return 'n';
        if (kind === 'r' && y >= 3 + len && y <= 3 + len + 5 && x >= hx - 2 && x <= hx + 1) return (y - 3 - len) % 2 === 0 ? (x === hx - 2 ? 'p' : 'w') : (x === hx + 1 ? 'R' : 'r');
      }
      if (y >= 24 && y <= 26 && x >= 6 && x <= 18 && dith(x, y, 0.6)) return y === 26 ? 'v' : 'r';
      return null;
    }, { r: 12, foot: 1 }, P);
  }

  function decorOrc(r, add, W0, H0, keyPts) {
    ensureOrcProps();
    if (r.type === 'boss') return; // v3.49 투기장: 환경 소품은 모두 치움 (모래판 둘레에 동그랗게 두른 우리 · 도마 · 장작 · 해골 · 말뚝 · 화톳불)
    const topY = A.y0 + 16, nx = DOOR.n.x;
    if (r.doors.n != null) { add('skullPike', nx - 40, topY); add('skullPike', nx + 40, topY); }
    const n = Math.max(1, Math.floor(W0 / 240));
    for (let i = 0; i < n; i++) if (Math.random() < 0.75) { const x = A.x0 + 50 + (i + rand(0.2, 0.8)) * (W0 - 100) / n; if (Math.abs(x - nx) > 70) add(pick(['meatRack', 'meatGallows', 'orcCage', 'hideRack', 'orcFire', 'skullPike', 'skullPile']), x, topY + 4); }
    const cs = [[A.x0 + 26, A.y0 + 30], [A.x1 - 26, A.y0 + 30], [A.x0 + 26, A.y1 - 24], [A.x1 - 26, A.y1 - 24]].sort(() => Math.random() - 0.5);
    add('orcFire', ...cs[0]); if (Math.random() < 0.6) add('orcFire', ...cs[1]);
    for (let i = 0, nn = randi(2, 3) + Math.floor(W0 * H0 / 260000); i < nn; i++) add(pick(['boneHeap', 'boneHeap', 'skullPike', 'chopBlock', 'spikeBar', 'skullPile', 'orcCage', 'woodPile']), rand(A.x0 + 40, A.x1 - 40), rand(A.y0 + 40, A.y1 - 30)); // v2.91 방이 커도 덜 어지럽게
  }


  // 3px 칸으로 그리던 맵을 1.5배 칸 수로 늘려 2px 칸으로 (크기는 그대로, 외곽선은 1칸으로 다시)
  function upMap(rows, f) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length)), W2 = Math.round(w * f), H2 = Math.round(h * f);
    let g = Array.from({ length: H2 + 2 }, (_, y) => Array.from({ length: W2 + 2 }, (_, x) => { const sy = Math.floor((y - 1) / f), sx = Math.floor((x - 1) / f); return y >= 1 && x >= 1 && rows[sy] ? (rows[sy][sx] || '.') : '.'; }));
    for (let it = 0; it < 2; it++) { const kill = []; for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (g[y][x] === 'k' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => ((g[y + b] || [])[x + a] || '.') === '.')) kill.push([x, y]); for (const [x, y] of kill) g[y][x] = '.'; }
    g = gOutline(g);
    return g.map(r => r.join(''));
  }

  function bossMap2() { if (!MAPS.boss2) MAPS.boss2 = upMap(MAPS.boss, 1.5); return 'boss2'; }

;

