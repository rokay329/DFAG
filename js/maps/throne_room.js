'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/throne_room.js — v4.26 코드 재분류 (옛 throne_room.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
// 잿빛 왕관 원정대 · throne_room.js — v4.19 4장 보스 방 「쓸쓸한 왕좌」 + 잿빛 왕 등장 컷신
//  · 방(shape 'coronation'): 벽이 거의 무너져 밤하늘이 보임(로딩 화면 하늘 색 · 구름 · 별) · 로딩 화면과 같은 초승달 · 큰 돌 왕좌 하나 · 바닥 잔해(작은 돌은 외곽선 없음, 큰 덩어리만 외곽선) · 벽 기둥 · 횃불 없음
//  · 컷신: 왕은 왕좌에 앉아 오른쪽 팔걸이에 기대 턱을 괸 채 내려다봄 · 왕홀은 왕좌 옆에 세워 둠 → 주인공이 걸어가 말함(F로 넘김) → 왕이 뛰어내려 왕홀을 쥠 → 착지 뒤에야 외곽 불 → 포효 → 「잿빛 왕 · 밤의 왕홀을 지닌 자」 → 전투
//  · 시안: _시안/잿빛왕_대관식장_컷신_시안10 · 잿빛왕_시안11_사자얼굴_왕좌디테일 · 잿빛왕_시안12_사자얼굴_괸손 (얼굴 J)
'use strict';

(() => {
  const THR = ["............kkkkkkkkkkkkkkkkkkkkkkkkk...........", "..........kkaaaaaaaaaapapAApAAAAppApAk..........", ".........kApaaaaaaaaaaaaAAAApAAAAAApAk..........", ".........kAAAApAAApAAApAhhhhhhhhhhhhhdk.........", ".........kAAAAAAAAApAAAAhhhhhhhhhhhhhdk.........", ".........kAhhhhhhhhhhhhhdlllllllllllldk.........", ".........kAdddddddddddddDDDDDDDDDDDDDdk.........", ".........kAAAApAAppAApAAhhhhhllhhhlhhdk.........", ".........kAdddddddddddddDDDDDDDDDDDDDdk.........", ".........kAhhhhhhhhhhhhhllllllllllllldk.........", ".........kAhhhhhhlhhhhhhlldlllllllllldk.........", ".........kAhhhddddddddddddddddddddllldk.........", ".........kAhhhdllllllllldddddddddhllldk.........", ".........kAhhldlllllldlldddddddddlllldk.........", ".........kpdddddddddddddDDDDDDDDDDDDDdk.........", ".........kAAAAAAAAAppAAphhhhhhhhhhhhhdk.........", ".........kAhhhdllllllllldddddddddhllldk.........", ".........kAhhhdllllllllldddddddddlllldk.........", ".........kphhhdllllllllldddddddddhllldk.........", ".........kAhhhdllllllllldddddddddhllldk.........", ".........kphhhdllllllllldddddddddhllldk.........", ".........kAhhhdlDlllldlldddddddddhllldk.........", ".........kphhhdlDllllllldddddddddhllldk.........", ".........kAhhhdllDlllllldddddddddhllldk.........", ".........kAhhhdllDlldllldddddddddhllldk.........", ".........kAhhhdldlDllllldddddddddhllldk.........", ".........kphhhdllllldllldddddddddhllldk.........", ".........kpdddddddddddddDDDDDDDDDDDDDdk.........", ".........kApAAAAAAAAAAAAhhhhhhhhhhhhhdk.........", ".........kAlhhdllllllllldddddddddhllldk.........", ".........kAlhhdllllllllldddddddddhllldk.........", ".........kAhhhdllllllllldddddddddhllldk.........", ".........kAhhhdllldlllllddddddDddhllldk.........", ".........kAhhhdlllllllllddddddDddhllldk.........", ".........kAhhhdllllllllldddddddDdhllldk.........", ".........kAhhhdllllllllldddddddDdhldldk.........", ".........kAhhDdllllllllldddddddddhllldk.........", ".........kphhDdAAAAAAAAAhhhhhhhhhhllldk.........", ".kkkkkkkkkAhhhDhhhhhhhhhllllllllllllldkkkkkkkkk.", "kaaaaaaaaaaahhhhhhlhhhhhllllllllllllAAAAAAAAAAAk", "kaaaaaaaaaaahhhhhhhhhhhhllllllllllllAAppAAAAAAAk", "kapaaaaaaaaaAAAApAAAAAAAhhlhhhhhhhhhAAAAAApApAAk", "kApAApAAAAAAAAApAAAApAAAhhhhhhhhhhhhlhhhhhlhhhhk", "kdddddddddddAAAAAAAAAAAAhhhhhhhhhhhhdddddddddddk", "kAhhhlllllldAAAAAApAAAAAhlhhhhhhhhhhllllddddddDk", "kAhdddddddldAAAAAAAApAAAhhhhhhhhhhhhllDDDDDDDdDk", "kAhdhllllAldppppppppppppAAppAAAAAAAAllDdddddldDk", "kAhdhllllAldddddddddddddddddddddddddldDlddddldDk", "kAhdhllllAldllllllDhlllldddddDldddddllDlddddldDk", "kAhdhllllAldllllllDhlllldddddDldddddllDlddddldDk", "kAhdhllllpldllllllDhlldldddddDldddddllDlddddldDk", "kAhdhllllAldllllllDhlllldddddDldddddllDlddddldDk", "kAhdAAAAAAldllllllDhlllldddddDldddddllDlllllldDk", "kAhhhllllllddlllllDhlllldddddDldddddllllddddddDk", "kAhhhlllllldllllllDllllldddddDldddddldllddddddDk", "kaaapaaaaapapaaaaapapapaAApAAAApAAApAApAApAAAppk", "kAAAAAAAAAAAAApAApAAAAAAhhhhhhhhhhhhhhhhhhhhhhhk", "klhhhhDhhhhhhhhhlhDhhhhhllllllDldlllllllllDllllk", "khhhhhDhhlhhhhhhhhDhhhhhllllllDlllllllllllDllllk", "kdddddDdddddddddddDdddddddddddDdddddddddddDddddk", "kdddddDdddddddddddDdddddddddddDdddddddddddDddddk", ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk."];
  const P = {"A":"#a8a296","D":"#34312d","a":"#d4cec2","d":"#4e4a44","h":"#8e887e","k":"#0b0a09","l":"#6e6860","p":"#c8c2b4"};
  const R2 = v => Math.round(v / 2) * 2;
  const hn = (x, y, s = 0) => { const v = Math.sin(x * 12.9898 + y * 78.233 + s * 37.7) * 43758.5453; return v - Math.floor(v); };
  const dq = (x, y) => [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y & 3][x & 3] / 16;
  let thrC = null;
  function throneCanvas() { if (thrC) return thrC; const c = document.createElement('canvas'); c.width = THR[0].length * 2; c.height = THR.length * 2; const g = c.getContext('2d');
    for (let y = 0; y < THR.length; y++) for (let x = 0; x < THR[0].length; x++) { const v = THR[y][x]; if (v === '.') continue; g.fillStyle = P[v]; g.fillRect(x * 2, y * 2, 2, 2); } return (thrC = c); }
  const L = () => { const cx = R2((A.x0 + A.x1) / 2); return { cx, foot: A.y0 + 168, moonX: cx, moonY: 50 /* 왕좌와 같은 세로줄 */ }; };
  function px(x, y, c, w = 2, h = 2) { ctx.fillStyle = c; ctx.fillRect(R2(x), R2(y), w, h); }
  // ================= 무너진 벽 (벽돌 단위) — 한 번 그려 둔 캔버스
  let WALL = null;
  function wallCanvas() { if (WALL && WALL.key === A.x0 + ',' + A.x1) return WALL;
    const xa = A.x0 - 320, xb = A.x1 + 320, Wc = (xb - xa) >> 1, Hc = 80, base = Hc - 1; // 칸 단위 (2px)
    const g = Array.from({ length: Hc }, () => Array(Wc).fill(null));
    const BW = 6, BH = 3; // 벽돌 6×3칸
    const colH = []; // 벽돌 열마다 남은 줄 수
    for (let c = 0; c * BW / 2 < Wc; c++) { const wx = xa + c * BW; let n = 3 + Math.floor(hn(c, 1, 71) * 4) + Math.round(Math.sin(c * 0.37) * 1.6 + Math.sin(c * 0.11) * 2);
      const pier = Math.floor(c / 9); if (hn(pier, 2, 71) > 0.62 && c % 9 >= 3 && c % 9 <= 5) n = 12 + Math.floor(hn(c, 3, 71) * 8) - Math.abs(c % 9 - 4) * 3; colH.push(Math.max(1, n)); }
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const row = Math.floor((base - y) / BH); if (base - y < 0) continue; const off = (row % 2) * (BW / 2), bc = Math.floor((x + off) / BW), cIdx = Math.floor(x / BW);
      const h = colH[Math.min(colH.length - 1, Math.floor((x + off) / BW))] ; if (row >= h) continue;
      if (row === h - 1 && hn(bc, row, 72) < 0.35 && ((x + off) % BW) >= BW - 2) continue; // 꼭대기 벽돌이 반쯤 깨짐
      const lx = (x + off) % BW, ly = (base - y) % BH, mortar = lx === 0 || ly === BH - 1;
      const top = row === h - 1 && ly === BH - 1; const v = hn(bc, row, 73);
      let col = mortar ? '#262320' : ly === BH - 2 && !top ? (v > 0.5 ? '#8e887e' : '#7a746a') : v > 0.66 ? '#6e6860' : v > 0.33 ? '#625d56' : '#58534d';
      if (lx === 1 && !mortar) col = v > 0.5 ? '#8e887e' : '#7a746a';
      if (top) col = '#a8a296';
      if (!mortar && hn(x, y, 74) > 0.96) col = '#4e4a44';
      g[y][x] = col; }
    // 금 (가는 사선) · 재 먼지
    for (let i = 0; i < Wc / 14; i++) { let x = Math.floor(hn(i, 5, 75) * Wc), y = base - Math.floor(hn(i, 6, 75) * 10); for (let k = 0; k < 6; k++) { if (g[y] && g[y][x] && g[y][x] !== '#262320') g[y][x] = '#34312d'; y--; x += hn(i, k, 76) > 0.5 ? 1 : 0; } }
    // 외곽선
    const o = g.map(r => r.slice()); for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) if (!g[y][x]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = g[y + b] && g[y + b][x + a]; if (q) { o[y][x] = '#0b0a09'; break; } }
    const c = document.createElement('canvas'); c.width = Wc * 2; c.height = Hc * 2; const cg = c.getContext('2d');
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) if (o[y][x]) { cg.fillStyle = o[y][x]; cg.fillRect(x * 2, y * 2, 2, 2); }
    WALL = { key: A.x0 + ',' + A.x1, c, x: xa, y: A.y0 + 10 - Hc * 2 }; return WALL; }
  // ---- 잔해 더미 (벽 밑에 몰려 있음): 돌덩이마다 외곽선 · 윗면 빛 · 디더 그림자
  function stone(x, y, w, h, s) { x = R2(x); y = R2(y); px(x, y, '#a8a296', w, 2); px(x, y + 2, hn(s, 1) > 0.5 ? '#7a746a' : '#6e6860', w, h - 2); px(x + w - 2, y + 2, '#4e4a44', 2, h - 2); if (w > 6) px(x + 2, y + h - 2, '#58534d', w - 4, 2); }
  function drawRubbleRaw() { const l = L(), base = A.y0 + 10, xa = A.x0 - 40, xb = A.x1 + 40;
    for (let i = 0; i < 70; i++) { const x = xa + hn(i, 11, 81) * (xb - xa), y = base + Math.pow(hn(i, 12, 81), 1.8) * 46, w = 4 + R2(hn(i, 13, 81) * 10), h = 4 + R2(hn(i, 14, 81) * 4);
      for (let k = -2; k < w + 6; k += 2) if (dq((x + k) >> 1, (y + h + 2) >> 1) < 0.55) px(x + k + 2, y + h + 2, '#121014'); stone(x, y, w, h, i); }
    // 크게 떨어져 나온 벽 덩어리 (윗면 + 벽돌 앞면)
    for (let i = 0; i < 3; i++) { const x = R2(A.x0 + 60 + hn(i, 21, 82) * (A.x1 - A.x0 - 120)), y = R2(base + 30 + hn(i, 22, 82) * 40), w = 24 + R2(hn(i, 23, 82) * 14), h = 14; if (Math.abs(x - l.cx) < 80) continue;
      for (let k = 0; k < w + 8; k += 2) for (let q = 0; q < 6; q += 2) if (dq((x + k) >> 1, (y + h + q) >> 1) < 0.6 - q * 0.08) px(x + k + 2, y + h + q, '#121014');
      px(x - 2, y - 8, '#0b0a09', w + 4, h + 10); px(x, y - 6, '#a8a296', w, 2); px(x, y - 4, '#8e887e', w, 4);
      for (let yy = 0; yy < h; yy += 2) for (let xx = 0; xx < w; xx += 2) { const row = yy >> 2, mortar = ((xx >> 1) + row * 3) % 6 === 0 || (yy >> 1) % 2 === 1 && (yy % 4 === 2); px(x + xx, y + yy, mortar ? '#262320' : xx < 2 ? '#7a746a' : '#625d56'); } }
    const c = throneCanvas(), x0 = R2(l.cx - c.width / 2); for (let y = 0; y < 12; y += 2) for (let x = 0; x < c.width + 14; x += 2) if (dq((x0 + x) >> 1, (l.foot + y) >> 1) < 0.62 - y * 0.05) px(x0 + x + 4, l.foot + y - 2, '#121014');
  }

  // 가만있는 층(잔해 · 그림자 · 달)은 한 번 그려 둔 캔버스를 씀 — 매 프레임 칸을 다시 칠하지 않게
  const CACHE = {};
  function cached(key, x0, y0, w, h, fn, dx = 0, dy = 0) { const k = A.x0 + ',' + A.x1 + ',' + A.y0; let C = CACHE[key];
    if (!C || C.k !== k) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), main = ctx; g.setTransform(1, 0, 0, 1, -x0, -y0); ctx = g; try { fn(); } finally { ctx = main; } C = CACHE[key] = { k, c }; }
    ctx.drawImage(C.c, x0 + dx, y0 + dy); }
  function drawRubble() { cached('rub', A.x0 - 80, A.y0 - 20, A.x1 - A.x0 + 160, 240, drawRubbleRaw); }
  function drawMoonCres() { const l = L(); cached('moon', l.moonX - 90, l.moonY - 90, 180, 180, drawMoonRaw); }
  // ================= 하늘 (로딩 화면 밤하늘 색) · 구름 · 별 · 벽
  const SKY = ['#070a1c', '#0b1026', '#101834', '#16204a'];
  function drawSky() { const xa = A.x0 - 320, xb = A.x1 + 320, base = A.y0 + 10, top = -140, hz = base;
    if (cam.y >= base) return; // 하늘이 화면 밖이면 그리지 않음 (전투 중 대부분)
    cached('sky', xa, top, xb - xa, base - top, () => { // 밤하늘 띠 (디더 경계) — 한 번만 칠함
      for (let y = top; y < base; y += 2) { const k = (y - top) / (hz - top) * (SKY.length - 1), i = Math.min(SKY.length - 1, Math.floor(k)), f = k - i; ctx.fillStyle = SKY[i]; ctx.fillRect(xa, y, xb - xa, 2);
        if (f > 0.5 && i + 1 < SKY.length) { ctx.fillStyle = SKY[i + 1]; for (let x = xa + ((y >> 1) % 2) * 2; x < xb; x += 4) ctx.fillRect(x, y, 2, 2); } } });
    const vx0 = cam.x - 4, vx1 = cam.x + VW + 4, vy1 = cam.y + VH;
    for (let i = 0; i < 220; i++) { const x = R2(xa + hn(i, 1, 41) * (xb - xa)), y = R2(top + hn(i, 2, 41) * (base - top - 30)); if (x < vx0 || x > vx1 || y > vy1) continue; const b = hn(i, 3, 41), on = 0.5 + 0.5 * Math.sin(time * (3 + b * 4) + b * 20);
      if (b < 0.2 && on > 0.75) { px(x, y, '#ffffff'); px(x - 2, y, '#8a9ad8'); px(x + 2, y, '#8a9ad8'); px(x, y - 2, '#8a9ad8'); px(x, y + 2, '#8a9ad8'); } else px(x, y, on > 0.4 ? '#c8d0ff' : '#4a5488'); }
    // 지평선 구름 (로딩 화면 구름 색) — 구름마다 한 번 그려 두고 천천히 흔들리게 옮기기만 함
    const CL = ['#0c1230', '#252c5a', '#323a70', '#424a88'];
    for (let i = 0; i < 7; i++) { const cx = R2(xa + 120 + i * 260 + hn(i, 1, 91) * 80), cy = R2(base - 40 - hn(i, 2, 91) * 20), sw = R2(Math.sin(time * 0.3 + i) * 4);
      cached('cl' + i, cx - 40, cy - 30, 80, 32, () => { for (const [bx, by, r] of [[-22, 0, 12], [-4, -8, 18], [18, 0, 14]]) for (let y = -r; y <= 0; y += 2) for (let x = -r; x <= r; x += 2) if (x * x + y * y <= r * r && by + y <= 0) px(cx + bx + x, cy + by + y, by + y > -6 ? CL[1] : (x + y < -r * 0.5 ? CL[3] : CL[2])); }, sw, 0); }
    const W = wallCanvas(); ctx.drawImage(W.c, W.x, W.y);
  }
  const mpx = (x, y, c) => { if (!wallAt(x, y)) px(x, y, c); };
  // ---- 초승달: 로딩 화면 달을 그대로 키움 (둥근 쪽이 왼쪽 아래 · 금빛 · 갈색 외곽선 · 망점 달무리)
  let WMASK = null; const wallAt = (x, y) => { const W = wallCanvas(); if (!WMASK || WMASK.c !== W.c) WMASK = { c: W.c, d: W.c.getContext('2d').getImageData(0, 0, W.c.width, W.c.height).data, w: W.c.width, h: W.c.height }; const ix = Math.floor(x - W.x), iy = Math.floor(y - W.y); if (iy >= WMASK.h) return true; if (ix < 0 || iy < 0 || ix >= WMASK.w) return false; return WMASK.d[(iy * WMASK.w + ix) * 4 + 3] > 0; };
  function drawMoonRaw() { const l = L(), R = 28, off = [12, -8], C = 2, cx = l.moonX, cy = l.moonY, inC = (x, y) => x * x + y * y <= R * R && (x - off[0]) ** 2 + (y - off[1]) ** 2 > (R - 4) * (R - 4);
    for (let y = -R - 8; y <= R + 8; y++) for (let x = -R - 8; x <= R + 8; x++) { const d = Math.hypot(x, y); if (d > R + 0.5 && d < R + 8 && (x + y) % 2 === 0 && !inC(x, y) && d < R + 3 + 5 * (1 - Math.abs(Math.atan2(y, x) + 2.4) / 3.2)) mpx(cx + x * C, cy + y * C, '#2a2e52'); }
    for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) { if (inC(x, y)) continue; if (inC(x + 1, y) || inC(x - 1, y) || inC(x, y + 1) || inC(x, y - 1)) mpx(cx + x * C, cy + y * C, '#5a4020'); }
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (inC(x, y)) mpx(cx + x * C, cy + y * C, x + y > 8 ? '#f0c860' : x + y < -28 ? '#fffbe0' : '#ffe8a0');
  }
  // 왕좌는 지나갈 수 없게 (받침 부분만 장애물)
  function setupThrone(R) { if (R._thr) return; R._thr = true; const l = L(); R.obs = R.obs || []; R.obs.push({ t: 'throne', x0: l.cx - 46, y0: l.foot - 26, x1: l.cx + 46, y1: l.foot + 2 }); if (G.obs !== R.obs) G.obs = R.obs; }
  const glowT = () => { const l = L(); return { x: l.cx, y: l.foot - 40 }; };
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments);
      if (!G || !G.dun || !G.dun.cur || G.dun.cur.shape !== 'coronation') return; const R = G.dun.cur; setupThrone(R); const l = L(); if (PILLARS.length || TORCHES.length) { PILLARS = []; TORCHES = []; } // 벽이 무너져 벽 기둥 · 횃불 없음
      list.push({ y: -1e9 + 1, d: drawRubble });
      list.push({ y: A.y0 + 3, d: drawSky });
      list.push({ y: l.foot - 30, d: () => { const c = throneCanvas(); ctx.drawImage(c, R2(l.cx - c.width / 2), R2(l.foot - c.height + 2)); } });
      if (Math.random() < 0.7) G.parts.push({ x: rand(A.x0 - 40, A.x1 + 40), y: rand(-20, A.y1 - 160), vx: rand(-6, 4), vy: rand(10, 22), t: rand(1.6, 3), c: pick(['#cfc5b4', '#8e887e', '#6e6860', '#b8c0dc']), g: 0 });
    }; }
  { const o = renderLighting; renderLighting = function () { if (!G || !G.dun || !G.dun.cur || G.dun.cur.shape !== 'coronation') return o.apply(this, arguments);
      const T = glowT(), l = L(), add = [{ kind: 'muzzle', x: T.x, y: T.y - 40, s: 2.0, t: 0.45, max: 1 }];
      const n0 = G.fx.length; G.fx.push(...add); try { o.apply(this, arguments); } finally { G.fx.splice(n0, add.length); } ctx.save(); ctx.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y)); drawMoonCres(); ctx.restore(); }; }
})();


// ==== 잿빛 왕 등장 컷신: 왕좌에 앉은 왕에게 걸어감 → 대화(F로 넘김) → 뛰어내림 → 착지 뒤 외곽 불 → 포효 → 이름 배너 → 전투
const AKI = (() => {
  const R2 = v => Math.round(v / 2) * 2;
  const L = () => { const cx = R2((A.x0 + A.x1) / 2); return { cx, foot: A.y0 + 168 }; };
  // 최종 대면 대사 — 마지막은 왕의 침묵
  const LINES = { // v4.19c 지금의 잿빛 왕은 왕관을 쓰지 않음 — 왕관 대사 뺌
    knight: [STR('maps.throne_room.LINES.knight.0'), STR('maps.throne_room.LINES.knight.1'), STR('maps.throne_room.LINES.knight.2')],
    ranger: [STR('maps.throne_room.LINES.ranger.0'), STR('maps.throne_room.LINES.ranger.1')],
    mage: [STR('maps.throne_room.LINES.mage.0'), STR('maps.throne_room.LINES.mage.1')],
    priest: [STR('maps.throne_room.LINES.priest.0'), STR('maps.throne_room.LINES.priest.1'), STR('maps.throne_room.LINES.priest.2')],
    gunner: [STR('maps.throne_room.LINES.gunner.0'), STR('maps.throne_room.LINES.gunner.1'), STR('maps.throne_room.LINES.gunner.2')],
  };
  const AFTER = { ranger: [STR('maps.throne_room.AFTER.ranger.0')] }; // 왕의 「……」 뒤에 이어지는 대사
  const SIT = {"akSit0": ["...............k21k....................", "......kkkk.....k331k...................", ".....k1111kkkkk13312k..................", "......k1111121113212kk.................", "......k111112312322345kkk..............", ".......k22111322432453334k.............", ".......k12321353534533345k.............", ".......k112255555555234666k............", "....kkkk11153nnnbnnn556654k............", "...k11233455acQ22cQa564kkk.............", "...k11133345bac22cab54kGGk.............", "....k3332225babnnbab55ksGkk............", ".....k221122b11cc11b566kkSSk...........", ".....k1kkfk35cnbbnc55kfkkssSk..........", ".....kfFffek46k66k66kefkSsssSk.........", "....kfFfeffkkkGDDGkkkffksssssk.........", ".....kefekstkSSBBSSktskekksssk.........", "......ksstttkSSCCSSktttsskkkk..........", ".....kNkSsktLLgGGRLLtkONONk............", "....kNOkStkSSRssssRSSkONOONk...........", "....kNOkkSSSSkk.kSSSSkONOONk...........", "....kNNkkSssSk...kSssSkONNNk...........", "...kNkOk.ksuk.....kuskkkkOkNk..........", "...k.kk.kuuuuk...kuuuuk..kk.k.........."], "akSit1": [".......k.......k2k.....................", "......k1kkk...k123kk...................", "......k1111kkkk12311k..................", "......k11111121123213k.................", ".......k11111241242234kkk..............", ".......k22311242352345335k.............", ".......k11232243463453345k.............", ".......k111255555555233565k............", ".....kkk11253nnnbnnn545664k............", "....k1322345acQ22cQa566kkk.............", "...k11333335bac22cab55kGGk.............", "...k13221225babnnbab54ksGkk............", "....k2211252b11cc11b566kkSSk...........", ".....k1kkfk35cnbbnc55kfkkssSk..........", ".....kfFffek66k65k66kefkSsssSk.........", "....kfFfeffkkkGDDGkkkffksssssk.........", ".....kefekstkSSBBSSktskekksssk.........", "......ksstttkSSCCSSktttsskkkk..........", ".....kNkSsktLLgGGRLLtkONONk............", "....kNOkStkSSRssssRSSkONOONk...........", "....kNOkkSSSSkk.kSSSSkONOONk...........", "....kNNkkSssSk...kSssSkONNNk...........", "...kNkOk.ksuk.....kuskkkkOkNk..........", "...k.kk.kuuuuk...kuuuuk..kk.k.........."], "akSit2": ["..............k21k.....................", "......kkkk....k231kk...................", ".....k1111kkkkk13212k..................", "......k1111123112412kk.................", "......k111111341242243kkkk.............", ".......k221112423523433464k............", ".......k222342353534633564k............", ".......k111255555555234644k............", ".....kkk11253nnnbnnn546644k............", "....k1123335acQ22cQa566kkk.............", "...k11133335bac22cab55kGGk.............", "....k1332225babnnbab54ksGkk............", ".....k321252b11cc11b566kkSSk...........", ".....k2kkfk35cnbbnc55kfkkssSk..........", ".....kfFffek65k65k65kefkSsssSk.........", "....kfFfeffkkkGDDGkkkffksssssk.........", ".....kefekstkSSBBSSktskekksssk.........", "......ksstttkSSCCSSktttsskkkk..........", ".....kNkSsktLLgGGRLLtkONONk............", "....kNOkStkSSRssssRSSkONOONk...........", "....kNOkkSSSSkk.kSSSSkONOONk...........", "....kNNkkSssSk...kSssSkONNNk...........", "...kNkOk.ksuk.....kuskkkkOkNk..........", "...k.kk.kuuuuk...kuuuuk..kk.k.........."], "akSit3": ["..............k21k.....................", "......kk......k231kk...................", ".....k11kkkkkkk23113k..................", ".....k11111231123113kk.................", "......k111112312322352kkkk.............", "......k1111113424324523456k............", ".......k223322434435334564k............", ".......k112255555555245644k............", "....kkkk11153nnnbnnn566444k............", "...k11111445acQ22cQa564kkk.............", "...k11113345bac22cab54kGGk.............", "....k1143325babnnbab55ksGkk............", ".....k332232b11cc11b566kkSSk...........", ".....k2kkfk35cnbbnc55kfkkssSk..........", ".....kfFffek46k65k66kefkSsssSk.........", "....kfFfeffkkkGDDGkkkffksssssk.........", ".....kefekstkSSBBSSktskekksssk.........", "......ksstttkSSCCSSktttsskkkk..........", ".....kNkSsktLLgGGRLLtkONONk............", "....kNOkStkSSRssssRSSkONOONk...........", "....kNOkkSSSSkk.kSSSSkONOONk...........", "....kNNkkSssSk...kSssSkONNNk...........", "...kNkOk.ksuk.....kuskkkkOkNk..........", "...k.kk.kuuuuk...kuuuuk..kk.k.........."]};
  for (const k in SIT) MAPS[k] = SIT[k];
  const S = { ph: 'off', t: 0, t0: 0, li: -1, bar: 0, b: null, lines: [] };
  const active = () => S.ph !== 'off' && S.ph !== 'done';
  const king = () => (S.b && !S.b.dead ? S.b : null);
  const ease = v => v * v * (3 - 2 * v);
  function begin(b) { // 전투 방에 왕이 나올 때 (combat.js spawnAshKing) — 쓸쓸한 왕좌 방이면 등장 이펙트 대신 컷신
    const R = G && G.dun && G.dun.cur; if (!R || R.shape !== 'coronation' || !b) return false;
    const l = L(); S.b = b; if (S.ph === 'off') start(R);
    Object.assign(b, { x: l.cx, y: l.foot + 26, face: 1, _sit: 1, _awake: false, fadeA: 0.49 /* 앉아 있는 동안 외곽 불(오오라) 끔 — 오오라는 fadeA < 0.5면 그리지 않음 */, cd: 99, introPending: false });
    return true;
  }
  function start(R) { // 방에 들어선 순간부터 컷신 (입력 막음 · 띠 · 걷기) — 왕은 1.4초 뒤 생기지만 그전부터 왕좌에 앉은 그림을 그림
    R._aki = true; S.b = null; S.lines = (LINES[G.cls] || LINES.knight).map(t => ['me', t]).concat([['ak', '……']], (AFTER[G.cls] || []).map(t => ['me', t]));
    S.ph = 'walk'; S.t = S.t0 = time; S.li = -1; S.bar = 0; }
  const fresh = () => { const R = G && G.dun && G.dun.cur; return R && R.type === 'boss' && R.shape === 'coronation' && !R.cleared && !R._aki && G.rs && G.rs.state === 'intro' && !G.trans ? R : null; };
  function lockKing(b, l) { if (b._sit != null || S.ph === 'roar') { b.state = 'idle'; b.x = l.cx; b.y = l.foot + 26; b.vx = 0; b.vy = 0; } b.cd = 99; b.sw = null; G.tele = []; G.eproj = []; if (G.akRings) G.akRings.length = 0; }
  function step(dt) { // 게임 업데이트 앞: 입력을 막고 컷신이 주인공을 움직임
    const b = king(), P = G.player, l = L(); if (!P || (S.b && !b)) { S.ph = 'off'; return; }
    const adv = !!(pressed['f'] || pressed[' '] || pressed['enter'] || pressed['j']);
    for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; mouse.down = false; mouse.rdown = false; mouse.active = 0; // 마우스 조준 · 공격도 막음
    S.bar = S.ph === 'out' ? Math.max(0, 1 - (time - S.t) / 0.4) : Math.min(1, S.bar + dt / 0.25);
    if (b) { lockKing(b, l); b.camK = S.ph === 'out' ? undefined : Math.max(0.15, Math.min(3, (P.y - 226) / Math.max(1, P.y - b.y))); }
    if (S.ph === 'walk') { const tx = l.cx - 34, ty = l.foot + 46, dx = P.x - tx; // 먼저 옆으로 맞춘 뒤 위로 (가운데 석상 · 왕좌를 피해서)
      keys['a'] = dx > 4; keys['d'] = dx < -4; keys['w'] = P.y > ty && Math.abs(dx) < 10;
      const there = P.y <= ty + 2 && Math.abs(dx) < 8;
      if (b && (there || time - S.t0 > 7)) { if (!there) { P.x = tx; P.y = ty; } keys['a'] = keys['d'] = keys['w'] = false; P.face = 1; S.ph = 'talk'; S.li = 0; S.t = time; } }
    else if (S.ph === 'talk') { if (S.lines[S.li] && S.lines[S.li][0] === 'ak' && !b._awake) { b._awake = true; sfx('blip', 0.6); }
      if (adv && time - S.t > 0.25) { sfx('blip'); S.li++; S.t = time; if (S.li >= S.lines.length) { S.ph = 'rise'; S.t = time; } } }
    else if (S.ph === 'rise') { const k = Math.min(1, (time - S.t) / 0.5); b._sit = 1 - k * k;
      if (k >= 1) { b._sit = null; b.fadeA = null; /* 뛰어내린 뒤에야 외곽에 불이 들어옴 */ G.fx.push({ kind: 'ring', x: b.x, y: b.y - 20, r: 8, grow: 220, t: 0.35, max: 0.35, c: '#f03a26' });
        S.ph = 'roar'; S.t = time; b.roarUntil = time + 1.1; try { bossRoar(b, '#ff4a32'); } catch (e) { addShake(8); } dust(b.x, b.y, 16); } }
    else if (S.ph === 'roar') { if (time - S.t > 1.2) { S.ph = 'out'; S.t = time; banner(STG().boss, STG().bossSub); sfx('boss'); } }
    else if (S.ph === 'out') { if (time - S.t > 0.45) { S.ph = 'done'; b.cd = 0.6; b.camK = undefined; G.bossTime = 300; } }
  }
  { const o = update; update = function (dt) {
      if (G && mode === 'play' && S.ph === 'off') { const R = fresh(); if (R) start(R); }
      const on = !!(G && mode === 'play' && active());
      if (on) try { step(dt); } catch (e) { console.error(e); S.ph = 'off'; }
      const r = o.apply(this, arguments);
      if (G && G.player) G.player.backHold = on && (S.ph === 'talk' || S.ph === 'rise' || S.ph === 'roar' || S.ph === 'out'); // 왕을 마주 보고 선 뒷모습
      if (on && active()) { const b = king(); if (b) lockKing(b, L()); G.press = 0; document.body.classList.add('cine'); } // 심장 소리 · 화면 가장자리 압박 효과 끔 · HUD 숨김
      return r; }; }
  // F 넘기기 안내 — 다른 대화 장면과 같은 키 안내 (말주머니 오른쪽 위 모서리)
  { const o = flushBubbles; flushBubbles = function () { const r = o.apply(this, arguments);
      if (G && S.ph === 'talk' && S.li >= 0 && S.li < S.lines.length && time - S.t > 0.25) { const [w, t] = S.lines[S.li], P = G.player, l = L(), X = w === 'me' ? P.x : l.cx + 6, Y = w === 'me' ? P.y - 34 : l.foot - 84;
        bubbleKey(t, STR('maps.throne_room.flushBubbles.1'), Math.round(X - cam.x), Math.round(Y - cam.y) - 14); }
      return r; }; }
  // 대화 중엔 게임이 멈춰 보스 압박 효과(화면 가장자리 망점 어둠)가 그대로 남아 말주머니를 덮음 → 대화하는 동안은 끔 (엔딩 대화 등)
  { const o = render; render = function () { if (G && ((typeof TRUTH !== 'undefined' && TRUTH.busy && TRUTH.busy()) || active())) G.press = 0; return o.apply(this, arguments); }; }
  { const o = drawMinimap; drawMinimap = function () { if (G && active()) return; return o.apply(this, arguments); }; }
  { const o = damageEnemy; damageEnemy = function (e) { if (e && e === S.b && active()) return; return o.apply(this, arguments); }; }
  // 앉은 자세: 전용 도트 (회전 · 늘림 없음 · 서 있는 모습과 같은 비율 · 팔레트) · 일어날 때는 서 있는 그림이 왕좌에서 뛰어내림
  { const o = drawAshKing; drawAshKing = function (e, ya, al) { if (e._sit == null) return o.apply(this, arguments);
      const l = L(); if (e._sit >= 0.999) { drawSprite('akSit' + (Math.floor(time * 5) % 4), 'akL', 2, l.cx + 6, l.foot - 22, false, { alpha: 1 }); return; }
      const k = 1 - e._sit, y0 = l.foot - 30, dy = y0 + (e.y - y0) * k - 18 * Math.sin(k * Math.PI) - e.y;
      return o.call(this, e, ya + R2(dy), 1); }; }
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments);
      const b = king(); if ((S.ph === 'walk' || S.ph === 'talk') && !b) { const l = L(); list.push({ y: l.foot + 26, d: () => drawSprite('akSit' + (Math.floor(time * 5) % 4), 'akL', 2, l.cx + 6, l.foot - 22, false, { alpha: 1 }) }); } // 왕이 생기기 전(방에 들어선 직후)에도 앉아 있음
      if ((S.ph === 'walk' || S.ph === 'talk') && (!b || b._sit != null)) { const l = L(); list.push({ y: l.foot - 31, d: () => drawBlade(BLADES.akScepter, l.cx - 58, l.foot - 16, -Math.PI / 2 + 0.16, 1, false) }); } }; } // 왕좌 옆에 세워 둔 왕홀
  { const o = renderLighting; renderLighting = function () { o.apply(this, arguments); if (S.ph === 'off' || !G) return;
      const P = G.player, l = L();
      if (S.ph === 'talk' && S.li >= 0 && S.li < S.lines.length) { const [w, t] = S.lines[S.li]; ctx.save(); ctx.setTransform(1, 0, 0, 1, -Math.round(cam.x), -Math.round(cam.y)); if (w === 'me') drawBubble(t, P.x, P.y - 34, 0); else drawBubble(t, l.cx + 6, l.foot - 84, 0); ctx.restore(); }
      if (S.ph === 'done') return;
      const h = Math.round(36 * ease(S.bar) / 2) * 2; if (h > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, h); ctx.fillRect(0, VH - h, VW, h); for (let x = 0; x < VW; x += 4) { ctx.fillRect(x, h, 2, 2); ctx.fillRect(x + 2, VH - h - 2, 2, 2); } ctx.restore(); } }; }
  // 카메라: 하늘(초승달) · 왕좌 · 주인공이 한 화면에 들어오게 — 위쪽은 방 밖 하늘까지 올라감
  { let cy = null, cx = null; const o = updateCamera; updateCamera = function () { o.apply(this, arguments); if (!G || !active()) { cy = cx = null; return; } const P = G.player, ty = Math.max(-44, P.y - 384), tx = L().cx - VW / 2; cy = cy == null ? cam.y : cy + (ty - cy) * 0.08; cx = cx == null ? cam.x : cx + (tx - cx) * 0.08; cam.y = Math.round(cy); cam.x = Math.round(cx); }; } // 왕좌 · 달을 화면 가운데에
  return { begin, get on() { return active(); }, get ph() { return S.ph; } };
})();

