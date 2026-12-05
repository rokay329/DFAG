'use strict';
// 던리스: 잿빛 왕관 원정대 — title_logo.js (v4.23) : 타이틀 화면 — 로고 「DAWNLESS」 도트 글자 · 영문 부제 · 배경(어둠 속에 걸린 낡은 왕국 깃발) · 상자 없는 메뉴(검 커서)
// 로고 글자: 세로로 긴 세리프 대문자 · 칸 하나 = 캔버스 1px = CSS 3px · 광택 없이 가운데 양피지 빛 → 양끝 잿빛 청록 · 1칸 검은 외곽선 · 아래 그림자 1칸 · 위아래 가는 줄
const TLOGO = (() => {
  const GL = { // v4.23 세로로 긴 세리프 대문자: 높이 19칸 · 굵은 획 2칸 · 가는 획 1칸 · 획 끝 받침(세리프)
    D: ["XXXXXX...", ".XX..XX..", ".XX...XX.", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX...XX.", ".XX..XX..", "XXXXXX..."],
    A: ["....XXX....", ".....XX....", "....XXX....", "....XXXX...", "....X.XX...", "....X.XX...", "...XX.XX...", "...X..XX...", "...X..XX...", "...X...XX..", "...X...XX..", "..XX...XX..", "..XXXXXXX..", "..X....XX..", "..X....XXX.", ".XX.....XX.", ".X......XX.", ".X......XX.", "XXXX...XXXX"],
    W: ["XXXX.......XXXX", ".XX..........X.", ".XX..........X.", ".XXX........XX.", "..XX........X..", "..XX...XX...X..", "..XX...XX...X..", "..XX...XX...X..", "..XX..XXXX..X..", "..XXX.X.XX.XX..", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XXXX.XXXX...", "....XX...XX....", "....XX...XX....", "....XX...XX...."],
    N: ["XXXX...XXXX", ".XXX.....X.", ".XXX.....X.", ".XXX.....X.", ".XXXX....X.", ".X.XX....X.", ".X.XX....X.", ".X..XX...X.", ".X..XX...X.", ".X..XXX..X.", ".X...XX..X.", ".X...XX..X.", ".X....XX.X.", ".X....XX.X.", ".X....XXXX.", ".X.....XXX.", ".X.....XXX.", ".X.....XXX.", "XXXX....XX."],
    L: ["XXXX......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX......X", ".XX......X", ".XX......X", "XXXXXXXXXX"],
    E: ["XXXXXXXXXX", ".XX......X", ".XX......X", ".XX......X", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX....X..", ".XXXXXXX..", ".XX....X..", ".XX.......", ".XX.......", ".XX.......", ".XX.......", ".XX......X", ".XX......X", ".XX......X", "XXXXXXXXXX"],
    S: [".........", "..XXXXX.X", ".XX....XX", "XX......X", "XX.......", "XX.......", "XXX......", ".XXXX....", "..XXXXX..", "....XXXX.", "......XXX", ".......XX", ".......XX", ".......XX", ".......XX", "X......XX", "X......XX", "XX....XX.", "X.XXXXX.."],
  };
  const WORD = 'DAWNLESS', GAP = 2, GH = 19, DEP = 1; // 글자 사이 2칸 · 글자 높이 19칸 · 아래 그림자 1칸
  const C = { flat: '#d6cab0', k: '#0b0a0e', side2: '#2e261e', ash: '#8a7c66' }; // 양피지 빛 · 외곽선 · 그림자 · 닳은 잔점
  // 글자 칸 지도
  let W = 0; const cells = [];
  for (let i = 0; i < WORD.length; i++) { const g = GL[WORD[i]]; for (let y = 0; y < GH; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === 'X') cells.push([W + x, y]); W += g[0].length + (i < WORD.length - 1 ? GAP : 0); }
  // v4.23 글자 위아래로 가는 줄 한 줄씩: 가운데는 또렷하고 양 끝으로 갈수록 성기게 사라짐
  const PADX = 10, YT = 1, OX = PADX + 1, OY = YT + 3; // 위 줄(YT) · 글자 · 아래 줄(YL)
  const CW = W + 2 + PADX * 2, YL = OY + GH + DEP + 1, CH = YL + 2;
  const M = Array.from({ length: CH }, () => new Uint8Array(CW)); // 1 글자 몸 · 2 그림자
  for (const [x, y] of cells) M[y + OY][x + OX] = 1;
  for (let d = 1; d <= DEP; d++) for (const [x, y] of cells) if (!M[y + OY + d][x + OX]) M[y + OY + d][x + OX] = 2;
  const at = (x, y) => (x < 0 || y < 0 || x >= CW || y >= CH) ? 0 : M[y][x];
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const base = document.createElement('canvas'); base.width = CW; base.height = CH;
  { const g = base.getContext('2d'), P = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    // 1) 위 · 아래 줄: 1칸 양피지 빛 + 위아래 검은 테
    for (const yy of [YT, YL]) for (let x = 1; x < CW - 1; x++) { const e = Math.min(x, CW - 1 - x) / (PADX + 6); if (e < 1 && bay(x, yy) > e) continue; P(x, yy - 1, C.k); P(x, yy + 1, C.k); P(x, yy, C.flat); }
    // 2) 글자
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const m = M[y][x];
      if (!m) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) P(x, y, C.k); continue; } // 1칸 검은 외곽선
      if (m === 2) { P(x, y, C.side2); continue; } // 아래 그림자 1칸 (평평하게)
      let col = C.flat; // 광택 없이 한 색
      if (hash(x, y) < 0.05) col = C.ash; // 군데군데 닳은 잔점
      P(x, y, col); } }
  return { W: CW, H: CH, base };
})();

(() => {
  const L = TLOGO;
  // 로고 칸: 기존 한글 큰 글자 자리에 DAWNLESS, 그 아래 부제
  const logo = document.querySelector('#ovTitle .logo'); if (!logo) return;
  const h1 = logo.querySelector('h1'), en = logo.querySelector('.en');
  const cv = document.createElement('canvas'); cv.id = 'logoEn'; cv.className = 'px'; cv.width = L.W; cv.height = L.H; cv.setAttribute('aria-label', 'DAWNLESS');
  cv.style.cssText = `display:block;width:${L.W * 3}px;height:${L.H * 3}px;margin:0 auto;image-rendering:pixelated`;
  const sub = document.createElement('div'); sub.className = 'subKo'; sub.innerHTML = '<span>THE ASHEN CROWN EXPEDITION</span>';
  if (h1) h1.replaceWith(cv); else logo.appendChild(cv);
  if (en) en.replaceWith(sub); else logo.appendChild(sub);
  const st = document.createElement('style');
  st.textContent = `.logo .subKo { display:flex; align-items:center; justify-content:center; gap:10px; margin-top:6px; }
    .logo .subKo span { font-family:'Galmuri11'; font-weight:normal; font-size:11px; letter-spacing:4px; color:#b8ac94; padding-left:4px;
      text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000; }
    .logo .crown { display:none; }`;
  document.head.appendChild(st);
  cv.getContext('2d').drawImage(L.base, 0, 0);
})();

// 배경: 검은 바탕 + 로고 뒤에 걸린 낡은 왕국 깃발 한 장 — 검붉은 원톤 · 위는 어둠에 묻히고 아래는 불에 타 사라짐 · 수건처럼 구겨진 천 · 테두리 띠 · 물들인 왕국 문장(왕관 쓴 방패와 일어선 사자, Rokay 도트) · 칼에 베인 자국 다섯 · 천천히 흔들림 — 가로대에 걸린 아래가 뾰족한 천, 칙칙한 금빛 테두리, 가운데 왕국 문장(사자 머리) (SFC 타이틀처럼 낮은 대비의 검붉은 잿빛)
//  · 2px 칸(384×216) · 왼쪽 위 빛 · 재 몇 점이 천천히 내림
(() => {
  if (typeof drawTitleScene !== 'function') return;
  const W = 384, H = 216, CX = 192; // 깃발은 로고 · 메뉴 뒤 가운데
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  let em = null, ash = [];
  // 깃발 한 장: 수건처럼 구겨진 천 — 위는 어둠에 묻히고, 아래는 불에 타 들쭉날쭉 사라짐(그을린 가장자리 · 타다 남은 구멍 · 불씨) · 가운데 왕국 문장(사자 머리)이 천 주름을 따라 그려짐
  const EM2 = ['#060302', '#0c0504', '#140806', '#1c0b09', '#28110d', '#361812', '#452017', '#55291c', '#673324', '#7a3e2c'];
  const LION = ["...................XX...................", "..................XXXX..................", "..................XXXX..................", "...........XX......XX......XX...........", "...........XX......XX......XX...........", "............XX.XX.XXXX.XX.XX............", "............XX.XX.XXXX.XX.XX............", ".............XXXXXXXXXXXXXX.............", ".............XXXXXX...XXXXX.............", ".............XX...........X.............", ".........XXX......XXXX......XXX.........", "......XXXXXX...XXXXXXXXXX...XXXXXX......", "...XXXXXXXiiXXXXXXXiiiXXXXXXiiiXXXXXXX..", "XXXXXXiiiiiiXXXiiiiiiiiiiXXXiiiiiiXXXXXX", "XXXiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiXXX", "XXiiiiiiiiiiiiiiiiXXXXXXiiiiiiiiiiiiiiXX", "XXiiiiiiiiiiiiiiiXXXXXXXXXiiiiiiiiiiiiXX", "XXiiiiiXXiiiiiiXXXiXXXXXXiiiiiiiiiXiiiXX", "XXiiiiXiXXXiiiiXXXXXXXXXXXXiiiiiiiXiiiXX", "XXiiiXXXXXXiXXiiiiiXXXXXXXiiiXXXXXXiiiXX", "XXiiiiiXXXXiiXXXXiiXXXXXXiXiXXXXXXiiiiXX", "XXiiiiiXXXXiiiiiiXXXiXXXXXiiXXXXXiiiiiXX", "XXiiiiXiXXXXiiiiiXXiXXXXXXiXXXiXXXXiXiXX", "XXiiiiiiiiXXXiiiiiiXXXXXXXiXXXiXXXXXXiXX", "XXiiiiiiiiXXXXXiXXXXXXXXXXiXXiiiiXXiiiXX", "XXiiiiiiiiiXXXXXXXXXXXXXXiiXXXiiiiiiiiXX", "XXiiiiiiiiiiXXiXXXXXXXXXXiiiXXiiiiiiiiXX", "XXiiiiXXiiiiiiXXXXXXXXXiXiiiiXXXXiiiiiXX", "XXiiiiiXXiiiXXXXXXXXiXXiiiiiiiXXXiiiiiXX", "XXiiXXXXXXXXXXXXXiiXXXXXiiiiXXXXXXiiiiXX", "XXiiXiiXXXXXXiXiiXXXXXXXXiiXXiXXXXiiiiXX", "XXiiiiXXXiiXiiiiiiXXXXXXXiiiiiiXXXiiiiXX", "XXXiiXiiXiiiiiiiiXiXXXXXXXiiiiiXXXiiiXXX", ".XXiiiiiiiiiiiiXXXXiiXXXXXiiiiiiXXiiiXX.", ".XXiiiiiiiiiiiXXXXXXXiXXXXXiiiiXXiiiiXX.", ".XXiiiiiiiiiiXXXXXXXXiXXXXXXXXXXiiiiiXX.", "..XXiiiiiiiiiiXXXXXiiXXXXXiXXXXiiiiiXX..", "..XXiiiiiXXiiiiXXXiiiXXXXXiiiiiiiiiiXX..", "..XXiiiiXiXXiiiXXXiiiXXXXXiiiiiiiiiiXX..", "...XXiiiXXXXXXXXXXiiiXXXXXXiiiiiiiiXX...", "...XXiiiiiXXXXXXXXiiXXXXXXXXXiiiiiiXX...", "....XXiiiXXiXXiXXiiiiiiiXXXXiiiiiiXX....", "....XXiiiXiXXiiXiiiiiiiiXXXXiiiiiXXX....", ".....XXiiiiXiiiiiiiiiiiiXXiiXiiiiXX.....", "......XXiiiiiiiiiiiXXiXXXXXiiiiiXX......", ".......XXiiiiiiiiiiXXXXXXXXiiiiXX.......", "........XXiiiiiiiXXXXXXXXiiiiiXX........", ".........XXiiiiiiXiiXXXiXiiiiXX.........", "..........XXiiiiiiiXiiXiiiiiXX..........", "...........XXXiiiiiiiiiiiiXXX...........", ".............XXXiiiiiiiiiXX.............", "..............XXXiiiiiiXXX..............", "...............XXXXiiXXXX...............", ".................XXXXXX.................", "..................XXXX..................", "....................X..................."]; // 왕국 문장: Rokay가 직접 찍은 왕관 쓴 방패와 일어선 사자 (X 문장 선 · i 방패 안쪽 · . 바깥)
  const n1 = (x, s) => Math.sin(x * 0.11 + s) * 0.5 + Math.sin(x * 0.27 + s * 2.3) * 0.3 + Math.sin(x * 0.63 + s * 5.1) * 0.2;
  const xL = y => CX - 62 + Math.sin(y * 0.05 + 1) * 4 + Math.sin(y * 0.13) * 2 + n1(y * 1.6, 3) * 3 + (y > 120 ? (y - 120) * 0.08 : 0), xR = y => CX + 62 + Math.sin(y * 0.045 + 2.5) * 4 + Math.sin(y * 0.11 + 1) * 2 + n1(y * 1.4, 7) * 3 - (y > 130 ? (y - 130) * 0.05 : 0);
  const burnY = x => 190 + n1(x, 1.7) * 12 + n1(x * 2.2, 4.1) * 4; // 탄 가장자리 높이
  const HOLES = [[CX - 36, 178, 4], [CX + 30, 168, 3], [CX + 10, 186, 2]];
  // 칼에 베여 찢긴 자국: 비스듬한 가는 틈 (가운데가 가장 벌어지고 양끝은 가늘어짐) · 위 · 왼쪽 단면은 밝고 아래 · 오른쪽 단면은 그늘 · 올이 몇 가닥 풀림
  // 칼에 베인 자국: [시작 x, y, 끝 x, y, 가장 벌어진 폭, 휨, 늘어진 자락(1이면 아래 단면이 처져 안쪽이 보임)]
  const SLASH = [[CX - 64, 50, CX - 16, 150, 4.2, 6, 1], [CX + 22, 76, CX + 50, 128, 1.6, -3, 0], [CX + 50, 84, CX + 20, 122, 1.2, 2, 0], [CX + 64, 150, CX + 40, 160, 2.4, -2, 1], [CX - 30, 160, CX - 18, 176, 1, 1, 0]];
  const SEG = SLASH.map(([x0, y0, x1, y1, w, bend, flap]) => { const P = []; for (let i = 0; i <= 24; i++) { const t = i / 24, nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny), b = Math.sin(Math.PI * t) * bend; P.push([x0 + (x1 - x0) * t + nx / nl * b, y0 + (y1 - y0) * t + ny / nl * b]); } return { P, w, flap }; });
  const slashAt = (x, y) => { let best = null;
    for (let si = 0; si < SEG.length; si++) { const { P, w, flap } = SEG[si]; let bd = 1e9, bt = 0, side = 0;
      for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < bd) { bd = d; bt = (i + t) / (P.length - 1); side = (x - ax) * dy - (y - ay) * dx; } }
      const rag = (hash(Math.round(bt * 60), si) - 0.5) * 1.4, hw = w * Math.pow(Math.sin(Math.PI * bt), 0.6) + rag * (bt > 0.05 && bt < 0.95 ? 1 : 0); // 들쭉날쭉한 단면
      if (bd < hw) return { cut: true };
      if (flap && side > 0 && bd < hw + 4 * Math.sin(Math.PI * bt) && bt > 0.15 && bt < 0.85) best = { flap: (bd - hw) / 4 }; // 처진 자락: 아래 단면 쪽 천이 접혀 안쪽(어두운 뒷면)이 보임
      else if (bd < hw + 1.2 && bt > 0.02 && bt < 0.98) best = best || { edge: side > 0 ? 1 : -1 };
      else if (!best && side > 0 && bd < hw + 6 && hash(Math.round(bt * 60), si + 9) < 0.18 && Math.abs((x - P[0][0]) * 0) < 1) { const tx = Math.round(bt * 60); if (hash(x, tx) < 0.5) best = { fray: true }; } } // 아래로 풀린 올
    return best; };
  let EDGE = [];
  function build() { const [c, g] = mkCanvas(VW, VH), C = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); };
    const R = (v, x, y) => { v = Math.max(0, Math.min(0.999, v)) * (EM2.length - 1); const j = Math.floor(v); return bay(x, y) < v - j ? EM2[Math.min(EM2.length - 1, j + 1)] : EM2[j]; };
    const LS = 2, lw = LION[0].length, lh = LION.length, LX = CX - Math.round(lw * LS / 2), LY = 40, DYE = { X: 0.36, i: -0.05 }; // LS: 문장 확대 배율 (문장 한 칸 = 2×2칸)
    EDGE = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = xL(y), r = xR(y); if (x < l || x > r) continue; const by = burnY(x); if (y > by) continue;
      let hole = 0; for (const [hx, hy, hr] of HOLES) { const d = Math.hypot((x - hx) * 0.7, (y - hy) * 1.2) - hr - n1(x * 1.7 + y, hx) * 2.5; if (d < 0) { hole = -1; break; } if (d < 2) hole = Math.max(hole, 2 - d); } if (hole < 0) continue;
      const sl = slashAt(x, y); if (sl && sl.cut) continue;
      const u = (x - l) / (r - l), w2 = (x - CX) / 62;
      // 구김: 굽이치는 세로 주름 + 비스듬한 구김 몇 줄, 접힌 줄은 밝은 등과 어두운 골로
      const F = Math.sin(w2 * 7.5 + Math.sin(y * 0.035) * 1.6) * 0.55 + Math.sin(w2 * 17 - y * 0.05 + 1) * 0.22 + Math.sin((x * 0.6 + y) * 0.05) * 0.12;
      const ridge = Math.pow(1 - Math.abs(Math.sin(w2 * 7.5 + Math.sin(y * 0.035) * 1.6 + 0.8)), 6); // 접힌 등(밝은 줄)
      let v = 0.45 + F * 0.2 + ridge * 0.14 - Math.abs(w2) * 0.06 + (x < CX ? 0.02 : -0.02);
      if (x - l < 1.5) v += 0.12; else if (r - x < 1.5) v -= 0.12; // 왼쪽 테 빛 · 오른쪽 테 그늘
      // 왕국 테두리 띠: 천 가장자리 안쪽을 따라 구김과 함께 휘는 바랜 띠 (안쪽 가는 줄 · 바깥 굵은 띠)
      const inL = x - l, inR = r - x, inE = Math.min(inL, inR);
      if (inE > 2.5 && inE < 6.5) v += 0.16 + (Math.round(y * 0.5) % 5 === 0 ? 0.08 : 0); else if (inE >= 7.5 && inE < 8.6) v += 0.18; // 굵은 띠(짧은 무늬가 반복) · 안쪽 가는 줄
      // 짜임 결 · 얼룩
      v += (((x + y) & 1) ? 0.012 : -0.012) - Math.max(0, n1(x * 0.7 + y * 0.3, 2.2)) * 0.06;
      // 문장: 천에 물들인 사자 — 주름을 따라 휘고, 접힌 골에서는 흐려지며, 군데군데 물이 빠짐
      { const lx = Math.floor((x - LX + F * 1.6) / LS), ly = Math.floor((y - LY + Math.sin(x * 0.09) * 0.8) / LS);
        if (ly >= 0 && ly < lh && lx >= 0 && lx < lw) { const ch = LION[ly][lx]; if (ch !== '.') { const fade = Math.min(1, Math.max(0, -0.1 + n1(x * 0.8 + y * 0.5, 5.5) * 0.45 + n1(y * 0.9 - x * 0.3, 1.1) * 0.25 + Math.max(0, (y - 125) / 50) * 0.5)); // 물 빠진 정도 (덩어리로 번짐)
          v += (DYE[ch] || 0) * (0.7 + (F + 1) * 0.25) * (bay(x, y) < fade * 0.8 ? 0.35 : 1); } } }
      if (sl && sl.edge) v += sl.edge > 0 ? -0.18 : 0.16; else if (sl && sl.flap !== undefined) v = 0.12 + sl.flap * 0.18; else if (sl && sl.fray) v -= 0.12; // 베인 단면 · 처진 자락(뒷면) · 풀린 올
      // 위는 어둠에 묻힘
      if (y < 50) { const k = y / 50; v -= (1 - k) * 0.5; if (bay(x, y) > k * 1.3) continue; }
      // 탄 가장자리 · 구멍 둘레는 그을림
      const ed = by - y; if (ed < 4) v = Math.min(v, 0.08 + ed * 0.04); if (hole > 0) v = Math.min(v, 0.1 + (2 - hole) * 0.05);
      if (ed < 1 && hash(x, 3) < 0.45) EDGE.push([x, y]);
      C(x, y, R(v, x, y)); }
    return c; }
  let emb = [];
  // 흔들림: 위(매달린 쪽)는 거의 그대로, 아래로 갈수록 크게 · 천천히 (두 물결을 겹쳐 규칙적이지 않게) · 칸 단위로 움직임
  const sway = y => { const k = Math.pow(Math.max(0, y - 20) / 180, 1.4); return Math.round((Math.sin(time * 0.9 - y * 0.035) * 2.2 + Math.sin(time * 1.7 - y * 0.06 + 1) * 0.9) * k); };
  drawTitleScene = function () { if (!em) em = build();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
    for (let y = 0; y < H; y++) { const d = sway(y); ctx.drawImage(em, 0, y * 2, VW, 2, d * 2, y * 2, VW, 2); } // 줄마다 옆으로 밀어 그려 흔들림
    const C = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x) * 2, Math.round(y) * 2, 2, 2); }, f = Math.floor(time * 6);
    for (const [x, y] of EDGE) { const k = hash(x, f); if (k < 0.5) C(x + sway(y), y, k < 0.12 ? '#b0583a' : k < 0.3 ? '#7a3e2c' : '#55291c'); } // 타는 가장자리의 불씨가 깜빡임
    if (EDGE.length && Math.random() < 0.3) { const [x, y] = EDGE[Math.floor(Math.random() * EDGE.length)]; emb.push({ x: x + sway(y), y, vx: (Math.random() - 0.5) * 4, vy: -(6 + Math.random() * 10), t: 1.5 + Math.random() * 2 }); }
    for (const e of emb) { e.x += (e.vx + Math.sin(time * 2 + e.t * 4) * 3) / 60; e.y += e.vy / 60; e.t -= 1 / 60; C(e.x, e.y, e.t > 1.6 ? '#b0583a' : e.t > 0.7 ? '#7a3e2c' : '#361812'); }
    emb = emb.filter(e => e.t > 0);
    if (ash.length < 26 && Math.random() < 0.12) ash.push({ x: Math.random() * W, y: -2, vx: -1 + Math.random() * 2, vy: 4 + Math.random() * 6, ph: Math.random() * 6 });
    for (const a of ash) { a.x += (a.vx + Math.sin(time * 0.8 + a.ph) * 3) / 60; a.y += a.vy / 60; C(a.x, a.y, a.ph < 2 ? '#3a1a13' : '#24100c'); }
    ash = ash.filter(a => a.y < H); ctx.restore(); };
})();

// 로고 · 메뉴: SFC 타이틀처럼 — 글자는 가장자리가 잿빛 청록 · 가운데가 양피지 빛인 가로 색 변화 · 메뉴는 상자 없이 왼쪽 정렬 글자 + 검 모양 커서
(() => {
  const L = TLOGO, cv = document.getElementById('logoEn'); if (!cv) return;
  cv.style.width = `${L.W * 3}px`; cv.style.height = `${L.H * 3}px`;
  { const g = cv.getContext('2d'), id = g.getImageData(0, 0, L.W, L.H), d = id.data, A = [143, 168, 160], B = [226, 214, 186]; // 잿빛 청록 → 양피지
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const o = (y * L.W + x) * 4; if (!(d[o] === 0xd6 && d[o + 1] === 0xca && d[o + 2] === 0xb0)) continue;
      const u = Math.abs(x / (L.W - 1) * 2 - 1), t = Math.min(1, Math.max(0, (u - 0.25) / 0.6)), q = [0, 0.34, 0.67, 1][Math.min(3, Math.floor(t * 3 + ((x + y) % 2 ? 0.25 : -0.25) + 0.5))];
      for (let k = 0; k < 3; k++) d[o + k] = Math.round(B[k] + (A[k] - B[k]) * q); }
    g.putImageData(id, 0, 0); }
  const st = document.createElement('style');
  st.textContent = `#ovTitle { background: none !important; }
    .logo .subKo span { font-family:'Galmuri11'; font-weight:normal; font-size:11px; letter-spacing:4px; color:#d8d0c0; text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000, 0 2px 0 #3a1a14; }
    #ovTitle:not(.howto) #titleMenu { background: none; border: none; box-shadow: none; padding: 2px 0; width: 150px !important; }
    #ovTitle:not(.howto) #titleMenu::before { display: none; }
    #ovTitle:not(.howto) #tmMain .mi { padding: 2px 0 2px 26px; position: relative; color: #8e8a84; font-weight: bold; text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000; }
    #ovTitle:not(.howto) #tmMain .mi.sel { background: none; color: #f2ede2; }
    #ovTitle:not(.howto) #tmMain .mi.danger.sel { color: #ff9090; }
    #ovTitle:not(.howto) #tmMain .mi::before { position: absolute; left: 0; top: 50%; margin-top: -3px; width: 20px; height: 6px; animation: none;
      background: linear-gradient(#5a3a22, #5a3a22) 0 2px / 4px 2px no-repeat, linear-gradient(#c8b890, #c8b890) 4px 0 / 2px 6px no-repeat, linear-gradient(#e8e4dc, #e8e4dc) 6px 1px / 12px 2px no-repeat, linear-gradient(#8a8a90, #8a8a90) 6px 3px / 12px 1px no-repeat, linear-gradient(#e8e4dc, #e8e4dc) 18px 2px / 2px 1px no-repeat; }
    #ovTitle:not(.howto) #tmMain .mi.sel::before { animation: tSword .8s steps(2) infinite; } @keyframes tSword { 50% { transform: translateX(-2px); } }`;
  document.head.appendChild(st);
})();
