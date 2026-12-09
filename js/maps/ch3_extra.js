'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/ch3_extra.js — v4.26 코드 재분류 (옛 stage_maps.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
// ================================================================ v3.19 3장 오크 부락: 피웅덩이(웅덩이 자리) · 오크 모닥불 · 붉은 흙빛 바위 (2px 칸 · 왼쪽 위 빛 · 붙은 그림자) — FP(11_altar_forge.js)의 도트 도우미를 씀
const CAMP3 = (() => {
  const { Spr, render, shadow, hh, bay } = FP, K = '#0b0a0e';
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sm = v => v * v * (3 - 2 * v), a = (i, j) => hh(xi + i, yi + j, s); return (a(0, 0) * (1 - sm(fx)) + a(1, 0) * sm(fx)) * (1 - sm(fy)) + (a(0, 1) * (1 - sm(fx)) + a(1, 1) * sm(fx)) * sm(fy); };
  // ---------------------------------------------------------------- 바위 (1장 이끼 / 3장 붉은 흙빛): 모난 면 셋 (윗면 밝음 · 왼쪽 중간 · 오른쪽 그늘) · 금 · 이끼
  function rock(wPx, hPx, kind = 'moss', seed = 1) { const w = Math.round(wPx / 2), h = Math.round(hPx / 2), S = Spr(w, h);
    const C = kind === 'moss' ? ['#b4b0bc', '#94909e', '#76727e', '#5a5664', '#423e4a'] : ['#b4a08c', '#94806e', '#766454', '#5a4a3e', '#42362c'];
    const cx = w / 2, cy = h * 0.58, rx = w / 2 - 0.5, ry = h * 0.58 - 0.3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), rr = 1 + 0.1 * (Math.round(vn(a * 1.6, 1, seed) * 4) / 4 - 0.5), dx = (x + 0.5 - cx) / (rx * rr), dy = (y + 0.5 - cy) / (ry * rr); if (dx * dx + dy * dy > 1) continue;
      const topFace = dy < -0.15 + dx * 0.15, k = topFace ? (dx < 0.2 ? 0 : 1) : dx < -0.25 ? 2 : dx < 0.35 ? 3 : 4; let c = C[k];
      if (!topFace && y === Math.round(cy - ry * 0.15 + (x - cx) * 0.15 * ry / rx) + 1) c = C[Math.min(4, k + 1)]; // 윗면 모서리 아래 그늘선
      S.set(x, y, c); }
    for (let i = 0; i < 3; i++) { let x = Math.round(cx + (hh(i, 1, seed) - 0.3) * w * 0.5), y = Math.round(cy - ry * 0.3); for (let k = 0; k < 4; k++) { if (S.has(x, y)) S.set(x, y, C[4]); x += hh(i, k, seed) < 0.5 ? 1 : 0; y++; } } // 금
    if (kind === 'moss') for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!S.has(x, y) || S.has(x, y - 1)) continue; if (x < w * 0.6 && hh(x >> 1, 3, seed) < 0.7) { S.set(x, y, '#5e8a44'); if (S.has(x, y + 1) && hh(x, 4, seed) < 0.5) S.set(x, y + 1, '#3e6a30'); } } // 윗선 이끼
    else for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!S.has(x, y) || S.has(x, y - 1)) continue; if (hh(x, 5, seed) < 0.25) S.set(x, y, '#8a3a2a'); } // 붉은 흙 · 마른 피
    shadow(S, 2, 2, 2); return render(S); }
  // ---------------------------------------------------------------- 3장 오크 모닥불: 돌 고리 · 엇갈린 장작 · 불꽃 세 갈래 · 꼬챙이 받침 Y 둘 + 꼬치 고기
  function orcFire(seed = 10) { const S = Spr(24, 18); const ST = ['#a8a0a0', '#847c7c', '#625a5c', '#46404a'];
    for (let i = 0; i < 9; i++) { const a = Math.PI * 2 * i / 9, cx = 12 + Math.cos(a) * 8, cy = 13 + Math.sin(a) * 3.2; for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) S.set(Math.round(cx + dx), Math.round(cy + dy), dy < 0 ? (dx < 0 ? ST[0] : ST[1]) : dx > 0 ? ST[3] : ST[2]); }
    for (let x = 6; x < 19; x++) { S.set(x, 12 + Math.round((x - 6) * 0.15), x % 3 ? '#6a4628' : '#4a301a'); S.set(x, 13 - Math.round((x - 6) * 0.15), x % 4 ? '#8a5e36' : '#5a3a20'); }
    const F = ['#fff2b0', '#ffd060', '#f08a28', '#c04a18']; for (const [cx, h] of [[10, 5], [12, 8], [14, 6]]) for (let k = 0; k < h; k++) { const y = 11 - k, half = Math.max(0, Math.round((h - k) / 3)); for (let x = cx - half; x <= cx + half; x++) S.set(x, y, F[Math.min(3, Math.abs(x - cx) + (k > h - 3 ? 1 : 0))]); }
    for (const [x, y] of [[9, 9], [15, 8], [11, 4]]) S.set(x, y, '#f08a28');
    for (const px of [2, 22]) { for (let y = 3; y < 14; y++) S.set(px, y, y < 13 ? '#5a3e28' : '#3e2a1a'); S.set(px - 1, 3, '#5a3e28'); S.set(px + 1, 3, '#5a3e28'); S.set(px - 1, 2, '#7a5a3a'); S.set(px + 1, 2, '#7a5a3a'); }
    for (let x = 1; x < 24; x++) S.set(x, 3, '#9a9aa4'); for (const [x, c] of [[10, '#c04040'], [11, '#a83030'], [12, '#c04040'], [13, '#8a2424'], [14, '#a83030']]) { S.set(x, 4, c); S.set(x, 5, c === '#8a2424' ? '#6a1a1a' : '#8a2424'); } S.set(11, 3, '#e06060');
    shadow(S, 2, 2, 2); return render(S); }

  // ---------------------------------------------------------------- 3장 피웅덩이 (웅덩이 자리 · 바닥에 깔리는 장애물): 통나무 테두리 · 파인 흙벽 · 검붉은 피 · 떠 있는 뼈와 고깃덩이 · 거품 · 귀퉁이 말뚝과 해골 · 넘쳐 흐른 핏자국
  function bloodPool(wPx, hPx, seed = 1) { const W = Math.round(wPx / 2), T = Math.round(hPx / 2), S = Spr(W, T, 16);
    const WD = ['#a8804e', '#86623a', '#644628', '#46301c', '#2c1e12'], BL = ['#a82220', '#7c1416', '#5c0d12', '#42080e', '#2c050a', '#1c0308'], BN = ['#f0e8d4', '#c4baa4', '#8a8070'], ER = ['#3a2016', '#2a160e', '#1c0e0a'];
    const small = W < 34 || T < 22, rw = small ? 2 : 3, dw = small ? 2 : 4, x0 = rw, x1 = W - rw, y0 = rw, y1 = T - rw, by = y0 + dw, mir = hh(seed, 1, 7) < 0.5, fx = x => mir ? W - 1 - x : x, set = (x, y, c) => S.set(fx(x), y, c), get = (x, y) => S.get(fx(x), y);
    // 통나무 테두리: 눕힌 통나무 (윗선 밝고 아랫선 어둡게) · 이음매 · 군데군데 빠짐 · 밧줄 감기
    const gone = (x, y) => { const i = y < y0 ? x >> 3 : y >= y1 ? 30 + (x >> 3) : x < x0 ? 60 + (y >> 3) : 90 + (y >> 3); return !small && hh(i, 2, seed) < 0.1 && !((x < 8 || x > W - 9) && (y < 6 || y > T - 7)); };
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (x >= x0 && x < x1 && y >= y0 && y < y1) continue; if (gone(x, y)) continue; const hor = y < y0 || y >= y1, t = hor ? x : y, d = hor ? (y < y0 ? y : y - y1) : (x < x0 ? x : x - x1), seam = t % 11 === (hor ? 4 : 7), rope = t % 22 === (hor ? 12 : 15);
      let c = seam ? WD[4] : rope ? '#c8b088' : d === 0 ? WD[0] : d === rw - 1 ? WD[3] : (hh(t >> 2, 3 + d, seed) < 0.3 ? WD[2] : WD[1]); S.set(x, y, c); }
    // 안쪽: 파인 흙벽 (핏물 자국) → 피
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const r = y - y0; let c;
      if (r < dw) { c = r === 0 ? ER[2] : hh(x >> 1, 4, seed) < 0.35 ? BL[4] : r === dw - 1 ? BL[5] : ER[r > 1 ? 1 : 0]; if (x === x0) c = ER[2]; }
      else { const n = vn(x / 8, y / 4.5, seed + 5); let k = n > 0.8 ? 2 : n > 0.45 ? 3 : 4; if (r - dw < 2) k = 5; else if (r - dw < 4 && ((x + y) & 1)) k = Math.min(5, k + 1); if (x - x0 < 2) k = 5; c = BL[k]; }
      S.set(x, y, c); }
    const blood = (x, y) => BL.includes(get(x, y)) && y > by + 1;
    // 윤기 (가로 밝은 줄) · 거품
    for (let i = 0; i < Math.round((x1 - x0) * (y1 - by) / 150); i++) { const x = x0 + 3 + Math.floor(hh(i, 6, seed) * (x1 - x0 - 9)), y = by + 3 + Math.floor(hh(i, 7, seed) * (y1 - by - 5)); if (blood(x, y) && blood(x + 3, y)) { set(x, y, BL[1]); set(x + 1, y, BL[0]); if (i % 3 === 0) set(x + 2, y, BL[1]); } }
    for (let i = 0; i < Math.max(2, W / 14); i++) { const x = x0 + 4 + Math.floor(hh(i, 8, seed) * (x1 - x0 - 10)), y = by + 4 + Math.floor(hh(i, 9, seed) * (y1 - by - 8)); if (blood(x, y) && blood(x + 2, y + 2)) { set(x + 1, y, BL[0]); set(x, y + 1, BL[0]); set(x + 2, y + 1, BL[1]); set(x + 1, y + 2, BL[4]); set(x + 1, y + 1, BL[3]); } }
    // 떠 있는 것: 갈비뼈 · 해골 · 뼈 · 고깃덩이 (아래쪽은 피에 잠겨 어둡게)
    const put = (rows, x, y, P) => rows.forEach((rw2, j) => [...rw2].forEach((ch, i) => { if (ch !== '.' && blood(x + i, y + j)) set(x + i, y + j, P[ch]); }));
    const PB = { p: BN[0], w: BN[1], W: BN[2], K: '#1a0a0c', s: BL[4] }, PM = { q: '#d8685a', r: '#b03a30', R: '#7a1e1c', p: BN[0], s: BL[5] };
    if (!small) { const A = (u, v) => [Math.round(x0 + 3 + (x1 - x0 - 14) * u), Math.round(by + 3 + (y1 - by - 9) * v)];
      put(['.p.p.p.p.', 'pwpwpwpwp', 'w.w.w.w.w', 's.s.s.s.s'], ...A(0.62, 0.5), PB); put(['.ppw.', 'pKwKW', 'pwwwW', '.sWs.'], ...A(0.2, 0.25), PB); put(['pp...wp', 'wwwwwwW', 'sss.sss'], ...A(0.3, 0.8), PB);
      put(['.qqr.', 'qrrrR', 'rrRRR', '.sss.'], ...A(0.85, 0.2), PM); put(['.rqqr..', 'rqrrRpw', '.RRRs.p'], ...A(0.05, 0.6), PM); if (W > 60) put(['pw', '.W'], ...A(0.48, 0.15), PB); }
    else put(['.pw.', 'KwKW', '.ss.'], x0 + 3, by + 2, PB);
    // 귀퉁이 말뚝 + 꽂힌 해골 · 고리 사슬
    const m = new Map(), p = (x, y, c) => m.set(fx(x) + ',' + y, c); S.OV = [m];
    if (!small) { for (let y = -9; y < 3; y++) { p(1, y, WD[1]); p(2, y, WD[3]); } p(1, -10, WD[0]); p(2, -10, WD[2]); ['.ppw.', 'pKwKW', 'pwwwW', '.wWW.'].forEach((rw2, j) => [...rw2].forEach((ch, i) => { if (ch !== '.') p(-1 + i, -14 + j, PB[ch]); })); p(1, -4, '#c8b088'); p(2, -4, '#8a7450'); p(3, -8, BL[1]); p(3, -7, BL[2]); p(3, -6, BL[3]); }
    // 넘쳐 흐른 핏자국 (테두리 밖 · 아래쪽과 오른쪽)
    for (let i = 0; i < Math.max(2, W / 16); i++) { const x = 2 + Math.floor(hh(i, 10, seed) * (W - 4)), d = 1 + Math.floor(hh(i, 11, seed) * 3); for (let k = 0; k < d; k++) if (!S.has(fx(x), T + k)) set(x, T + k, k === d - 1 ? BL[4] : BL[3]); if (hh(i, 12, seed) < 0.5) set(x + 1, T, BL[4]); }
    for (let x = 3; x < W - 3; x++) if (hh(x, 13, seed) < 0.3) S.set(x, y1 - 1 - (y1 > T - rw ? 0 : 0) + rw - 1, BL[3]); // 아래 통나무에 묻은 피
    const c = render(S); c.pad = 16; return c; }
  return { rock, orcFire, bloodPool };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 55_out3.js : v3.26 시안02 — 3장 벽 바깥 (좌 · 우 · 아래)
// 컨셉: 「고원 위의 부락」 — 부락은 고원 위에 있고, 울타리 너머는 벼랑 · 그 아래 낮은 땅은 아지랑이 속에 깊게 가라앉음. 다른 고원들과는 구름다리로 이어짐
//  · 울타리: 위쪽 통나무 말뚝 벽과 같은 나무 · 같은 굵기(12px) · 같은 깎은 끝 — 좌 · 우는 위에서 본 말뚝 머리 줄(묶은 밧줄 띠), 아래는 짧은 말뚝 앞면
//  · 울타리 바깥: 고원 가장자리 흙 턱 → 벼랑 끝 밝은 선 → 붉은 흙 · 바위 지층 벼랑면(아래는 높게, 좌 · 우는 좁게) → 벼랑 밑 먼지 아지랑이 → 아득히 낮은 땅
//  · 바깥 기물 없음
//  · 문: 좌 · 우 · 아래 울타리를 가르고 흙길이 고원 끝까지 → 구름다리로 맞은편 고원과 이어짐. 닫히면 문 크기에 맞춘 가시 말뚝 바리케이드(새로 그림) · 북문은 통나무 문이 위로 들려 열림
const OUT3 = (() => {
  const hh = (x, y, s) => FP.hh(x, y, s);
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sm = v => v * v * (3 - 2 * v), a = (i, j) => hh(xi + i, yi + j, s); return (a(0, 0) * (1 - sm(fx)) + a(1, 0) * sm(fx)) * (1 - sm(fy)) + (a(0, 1) * (1 - sm(fx)) + a(1, 1) * sm(fx)) * sm(fy); };
  const WD = { hi: '#d8b080', tip: '#c8a070', h: '#9a6a40', l: '#7a5030', d: '#553620', D: '#33200f', K: '#060403', rope: '#4a3a24', rope2: '#6a5634' }; // 위쪽 말뚝 벽과 같은 나무색
  const LIP = ['#6e4628', '#5a3a20', '#46301a']; // 고원 가장자리 흙
  const CLF = ['#7a4426', '#62361e', '#4c2a17', '#3a2012', '#2a170d', '#1c0f08']; // 벼랑면 지층 (밝 → 어둠)
  const LOW = ['#1a0d08', '#140a06', '#0e0704', '#090403']; // 아래 낮은 땅 (아득히 어둡게)
  const HAZE = ['#3a1c12', '#2c160e', '#22110b']; // 벼랑 밑 먼지 아지랑이 (하늘 붉은 빛과 같은 결)
  const PT = 12, LG = 14, CF = 130, CS = 16, PW = 20; // 말뚝 굵기 · 고원 턱 · 아래 벼랑 높이 · 좌우 벼랑 폭 · 흙길 반폭
  let ON = true;
  const on3 = R => ON && G && G.stage === 3 && R && !['forge', 'home', 'archive', 'lab', 'den', 'ruin', 'altar', 'ancArena'].includes(R.type) && !(G.dun && (G.dun.forge || G.dun.anc)); // v3.56 선조의 결투장 제외
  const geo = () => ({ L: A.x0, RR: A.x1, T: A.y0, B: A.y1, PY: CY + 2, SX: DOOR.s.x });

  // ================================================================ v3.26 시안07 — 다시 디자인
  //  · 높이감: 고원 아래는 구름 바다(위에서 빛을 받아 윗면이 밝은 구름 덩어리) · 북쪽으로 갈수록 작고 납작해지며 지평선으로 · 구름 위로 솟은 먼 메사들 · 구름에 떨어진 구름다리 그림자
  //  · 벼랑: 남쪽은 세로 기둥 결의 높은 바위벽(왼쪽 위 빛) — 아래로 갈수록 어두워지며 구름 둑에 잠김 · 좌우는 좁은 바위 옆면
  //  · 울타리: 위 · 아래 · 좌우 모두 같은 통나무 말뚝 — 둥근 통나무 음영 · 깎은 끝 두 면 · 껍질 결 · 옹이 · 밧줄 묶음 · 모서리마다 굵은 기둥
  const W2 = { K: '#120904', L: ['#c69a66', '#a2733f', '#875c32', '#6c4626', '#50321b', '#382213'], T: ['#f0cc96', '#d4a66c', '#a47444', '#7a5430'], R: ['#a08a5a', '#73603a', '#45371f'] };
  const RK = ['#a8704a', '#8a5636', '#6c3e26', '#56301e', '#422417', '#2e1810', '#1e0f08']; // 바위벽 (밝 → 어둠)
  const CL = ['#110706', '#190b08', '#22100b', '#2f150e', '#431d14', '#5c291c']; // 구름 (그늘 → 빛받은 윗면)
  const DIRT = ['#7a5232', '#6a4629', '#5a3b22', '#4a301b', '#3a2515'];
  const SKY0 = '#140806', SKY1 = '#2a0e08', HAZEC = '#3a170f';
  const fbm = (x, y, s) => vn(x, y, s) * 0.62 + vn(x * 2.13, y * 2.13, s + 5) * 0.28 + vn(x * 4.7, y * 4.7, s + 9) * 0.1;
  // 통나무 하나: x(왼쪽), tip(끝 꼭대기), base(밑), o: { w 폭, fac 깎은 면 높이, s 씨앗, broken 부러짐 }
  function logP(px, x, tip, base, o) {
    const w = o.w || 12, fac = o.fac || 10, s = o.s || 0, mid = (w - 4) / 2, dark = hh(s, 3, 77) < 0.25 ? 1 : 0, br = o.broken;
    const kx = hh(s, 5, 77) < 0.55 ? ((hh(s, 6, 77) * (w - 6)) & ~1) : -99, ky = tip + fac + 6 + ((hh(s, 7, 77) * Math.max(2, base - tip - fac - 14)) & ~1);
    for (let c = 0; c <= w - 4; c += 2) { const f = c / (w - 4), tY = br ? tip + fac - 2 + (hh(c, s, 79) < 0.5 ? 0 : 2) : tip + Math.abs(c - mid);
      const bark0 = tip + fac + (hh(c, s, 78) < 0.5 ? 0 : 2);
      for (let y = tY & ~1; y < base; y += 2) { let col;
        if (br && y < tY + 2) col = c < mid ? W2.T[1] : W2.T[2];
        else if (y < bark0) col = c === 0 ? W2.T[0] : c < mid ? W2.T[1] : c === mid ? (f < 0.5 ? W2.T[1] : W2.T[2]) : c >= w - 4 ? W2.T[3] : W2.T[2];
        else { let i = f < 0.15 ? 0 : f < 0.4 ? 1 : f < 0.62 ? 2 : f < 0.82 ? 3 : 4; i = Math.min(5, i + dark);
          if (hh(c, (y - tip) / 6 | 0, s + 11) < 0.2) i = Math.min(5, i + 1); // 껍질 결
          if (y === bark0) i = Math.min(5, i + 1); // 껍질 시작 턱
          if (Math.abs(c - kx - 2) <= 2 && Math.abs(y - ky) <= 2) i = (c === kx + 2 && y === ky) ? 5 : 4; // 옹이
          col = W2.L[i]; }
        px(x + c, y, col); }
      if (!br) px(x + c, tY - 2, o.noK ? W2.L[5] : W2.K); }
    for (let y = (tip + fac) & ~1; y < base; y += 2) px(x + w - 2, y, o.gapD && !dith((x >> 1) + 5, y >> 1, 0.5) ? W2.L[5] : W2.K); // 통나무 사이 틈
  }
  // 거칠게 꼰 밧줄: 말뚝 사이로 살짝 처지고 · 군데군데 비뚤고 · 매듭 · 풀린 올
  function ropeP(px, x0, x1, y, s = 0, skip) { const ph = ((x0 % 12) + 12) % 12;
    for (let x = x0 & ~1; x < x1; x += 2) { if (skip && skip(x)) continue; const m = ((x - x0 + ph) % 12 + 12) % 12, seg = Math.floor((x - x0) / 12);
      const taut = vn(seg / 3.5, 7, s + 403) < 0.48; // 팽팽한 일자 구간과 처진 구간이 섞임
      let dy = taut ? 0 : (m >= 4 && m <= 8 ? 2 : 0) + (hh(seg, 1, s + 401) < 0.22 ? 2 : 0) - (hh(seg, 2, s + 401) < 0.12 && m < 4 ? 2 : 0);
      const yy = y + dy; px(x, yy - 2, W2.K); for (let j = 0; j < 4; j += 2) px(x, yy + j, W2.R[((x >> 1) + (j >> 1) + seg) % 3]); px(x, yy + 4, W2.K);
      if (m === 10 && hh(seg, 3, s + 401) < 0.18) { for (let k = 0; k < 6; k += 2) px(x, yy + 4 + k, k < 4 ? W2.R[1] : W2.R[2]); } // 풀린 올
      if (m === 0 && hh(seg, 4, s + 401) < 0.25) { px(x - 2, yy - 2, W2.R[0]); px(x, yy - 2, W2.R[1]); px(x - 2, yy + 4, W2.R[2]); px(x, yy + 4, W2.R[1]); px(x + 2, yy + 4, W2.K); } } } // 매듭
  // 위쪽 말뚝 벽 (paintOrcWall 대신): 좌우 울타리 폭까지만
  { const o = paintOrcWall; paintOrcWall = function (g, R) { if (!on3(R)) return o.apply(this, arguments);
      let LY = cellLayer(0, 0, W, A.y0 + 8); const px = (x, y, c) => LY.set(x & ~1, y & ~1, c), top = A.y0 - 84, T = A.y0, sd = ((R.seed || 1) * 31 + 7) | 0;
      const FL = A.x0 - 4 - PT, FR = A.x1 + 4 + PT, HZ = T - 64;
      for (let y = 0; y < T; y += 2) for (let x = 0; x < W; x += 2) { const k = clamp((y - (top - 40)) / 60, 0, 1), hz = clamp(1 - Math.abs(y - HZ) / 26, 0, 1);
        px(x, y, hz > 0 && dith(x >> 1, y >> 1, hz * 0.8) ? HAZEC : dith(x >> 1, y >> 1, k * 0.7) ? SKY1 : SKY0); }
      LY.flush(g); LY = cellLayer(0, 0, W, A.y0 + 8);
      for (let i = 0; i < 40; i++) { const x = (hh(i, 1, sd) * W) & ~1, y = (top - 30 + hh(i, 2, sd) * 50) & ~1; g.fillStyle = 'rgba(80,30,20,.35)'; g.fillRect(x, y, (6 + hh(i, 3, sd) * 14) & ~1, 2); }
      const LW = 12; let n = 0;
      for (let x = FL & ~1; x < FR; x += LW, n++) { const tip = (top + (hh(n, 1, sd) * 4 | 0) * 2 - 4) & ~1, broken = hh(n, 2, sd) < 0.06;
        const sub = (pxx => (xx, y, c) => { if (xx < FR) pxx(xx, y, c); })(px); logP(sub, x, broken ? tip + 8 : tip, T + 2, { w: LW, fac: 12, s: n * 7 + sd, broken }); }
      for (const [k, by] of [[0, top + 24], [1, T - 26]]) ropeP(px, FL, FR, by, sd + k * 9);
      for (let x = FL & ~1; x < FR; x += 2) { if (dith(x >> 1, T >> 1, 0.6)) px(x, T + 2, W2.K); if (dith(x >> 1, (T >> 1) + 1, 0.3)) px(x, T + 4, W2.K); }
      LY.flush(g);
      // v3.26 윗벽 장식은 깃발만 (가죽 · 가시 · 해골 삭제) — 크고 거친 짐승 가죽 깃발
      const nDoor = R.doors && R.doors.n != null && !hiddenDoor(R, 'n');
      // 깃발은 대칭 한 쌍만: 북문이 있으면 문 양옆, 없으면 벽 가운데 기준 양옆 (같은 종류 · 오른쪽은 좌우 뒤집음)
      if (typeof ORC3 !== 'undefined') { const red = hh(1, 7, sd) < 0.5, c = ORC3.banner((R.seed || 1) % 5, red), yy = top + 8, ax = nDoor ? DOOR.n.x : Math.round((A.x0 + A.x1) / 4) * 2, off = nDoor ? 80 : 96;
        for (const sg of [-1, 1]) { const mx = ax + sg * off, x0 = (mx - c.width / 2) & ~1; if (sg < 0) g.drawImage(c, x0, yy & ~1); else { g.save(); g.translate(x0 + c.width, yy & ~1); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } } }
    }; }

  function paint(g, R) { const P = pxBatch(g); try { return paint0(P, R); } finally { if (P.__flush) P.__flush(); } } // v4.11 칸 찍기 묶어 그리기
  function paint0(g, R) {
    const LY = cellLayer(0, 0, W, H), px = (x, y, c) => LY.set(x & ~1, y & ~1, c);
    const sd = ((R.seed || 1) * 17 + 3) | 0, { L, RR, T, B, PY, SX } = geo();
    const D = R.doors || {}, dW = D.w != null && !hiddenDoor(R, 'w'), dE = D.e != null && !hiddenDoor(R, 'e'), dS = D.s != null && !hiddenDoor(R, 's');
    const FL = L - 4 - PT, FR = RR + 4 + PT, FB = B + 30, HZ = T - 64;
    const lipL = FL - LG, lipR = FR + LG, lipB = FB + LG, TT = T - 12, LAND = 118, RC = 18;
    const jag = (t, s) => Math.round((vn(t / 14, s, sd + 3) - 0.5) * 6 / 2) * 2;
    const gapW = y => dW && Math.abs(y - PY) < PW + 2, gapE = y => dE && Math.abs(y - PY) < PW + 2, gapS = x => dS && Math.abs(x - SX) < PW + 2;
    const rr = d => d >= RC ? 0 : Math.round((RC - Math.sqrt(Math.max(0, RC * RC - (RC - d) * (RC - d)))) / 2) * 2;
    // 고원 하나 (우리 고원 · 다리가 닿는 맞은편 고원): 둥근 모서리 · 들쭉날쭉한 끝선
    const mk = (x0, x1, y0, y1, s, ours) => { const j = (t, k) => jag(t, s * 10 + k);
      const mm = f => { const m = new Map(); return t => { let v = m.get(t); if (v === undefined) { v = f(t); m.set(t, v); } return v; }; };
      const p = { x0, x1, y0, y1, ours, eL: mm(y => x0 + j(y, 1) + rr(Math.min(y1 - y, y - y0))), eR: mm(y => x1 + j(y, 2) - rr(Math.min(y1 - y, y - y0))), eB: mm(x => y1 + j(x, 3) - rr(Math.min(x - x0, x1 - x))), CF: mm(x => CF + j(x, 9) * 3), SW: mm(y => CS + j(y, 11)) };
      p.top = (x, y) => y >= y0 && y < y1 + 8 && x >= x0 - 8 && x < x1 + 8 && x >= p.eL(y) && x < p.eR(y) && y < p.eB(x);
      p.face = (x, y) => { if (x < x0 + j(y, 1) - 2 || x >= x1 + j(y, 2) + 2) return -1; const e = p.eB(x), v = y - e; return v >= 0 && v < p.CF(x) ? v : -1; };
      p.side = (x, y) => { if (y < y0 || y >= y1 + 30) return 0; const l = p.eL(y) - x, r = x - p.eR(y) + 1, sw = p.SW(y), ok = d => d > 0 && d <= sw && y >= y0 + rr(sw - d) * 0.6; if (ok(l)) return l; if (ok(r)) return -r; return 0; };
      return p; };
    const P0 = mk(lipL, lipR, TT, lipB, 1, true), PS = [P0];
    if (dW) PS.push(mk(-400, lipL - LAND, PY - 52, PY + 40, 2, false)); if (dE) PS.push(mk(lipR + LAND, W + 400, PY - 52, PY + 40, 3, false)); if (dS) PS.push(mk(SX - 96, SX + 96, lipB + LAND, H + 400, 4, false));
    const BW = 10, sh = [];
    const inRoom = (x, y) => x >= FL && x < FR && y < TT + 12;
    // ---------------------------------------------------- 구름 바다 (망점): 어두운 바탕 위에 붉은 점 밀도로 구름 — 둥근 덩어리를 지평선부터 앞으로 겹쳐 · 앞(아래)은 크게 · 고원에서 멀어질수록 디더로 사라짐
    const CW = W >> 1, CH = H >> 1, LV = new Float32Array(CW * CH), MC = new Array(CW * CH).fill(null), BG0 = '#0b0504', DOT0 = '#33150e', DOT1 = '#56261a';
    const pOf = y => clamp((y - HZ) / 300, 0, 1);
    const keep = (x, y) => PS.some(q => q.top(x, y)) || inRoom(x, y); // 고원 윗면 · 방은 건드리지 않음
    const fadeOf = (x, y) => { const dx = x < lipL ? lipL - x : x > lipR ? x - lipR : 0, dy = y > lipB ? y - lipB : 0; return clamp((Math.sqrt(dx * dx + dy * dy * 0.3) - 40) / 220, 0, 1); };
    const KL = [0, 0.1, 0.2, 0.34, 0.52, 0.78];
    const puff = (cx, cy, r, sq, s, big, amp) => { const ry = r * sq, p = pOf(cy), dim = (0.45 + 0.55 * p) * (amp || 1);
      const blobs = [[0, 0, 1]];
      if (big) { const lean = hh(s, 1, sd) < 0.5 ? -1 : 1, nb = 5 + (hh(s, 2, sd) * 3 | 0); for (let b = 0; b < nb; b++) { const t = hh(s, b + 3, sd), side = (t < 0.7 ? lean : -lean) * hh(s, b + 13, sd); blobs.push([side * r * 1.25, -hh(s, b + 23, sd) * ry * 0.55, 0.35 + hh(s, b + 33, sd) * 0.45 * (1 - Math.abs(side) * 0.5)]); } }
      else { const nb = 2 + (hh(s, 1, sd) * 3 | 0); for (let b = 0; b < nb; b++) { const a = (hh(s, b + 2, sd) - 0.5) * 2.2, rr2 = 0.55 + hh(s, b + 7, sd) * 0.35; blobs.push([Math.sin(a) * r * 0.85, -Math.abs(Math.cos(a)) * ry * 0.35, rr2]); } }
      const ex = big ? 2.4 : 1.9, x0 = Math.max(0, (cx - r * ex) >> 1), x1 = Math.min(CW - 1, (cx + r * ex) >> 1), y0 = Math.max(0, (cy - ry * 1.6) >> 1), y1 = Math.min(CH - 1, (cy + ry * 1.1) >> 1);
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const x = i * 2, y = j * 2; let bd = 1, nd = 0;
        for (const [bx, by, br] of blobs) { const dy = (y - cy - by) / (ry * br); if (dy <= -1 || dy >= 1) continue; const dx = (x - cx - bx) / (r * br), d = dx * dx + dy * dy; if (d < bd) { bd = d; nd = dy; } }
        if (bd >= 1) continue; const best = 1 - Math.sqrt(bd), tail = clamp(1 - (y - (cy + ry * 0.1)) / (ry * 0.8), 0, 1); if (tail <= 0) continue; // 밑은 자르지 않고 점점 옅어짐
        let k = nd < -0.55 && best < 0.22 ? 5 : nd < -0.25 ? 4 : nd < 0.2 ? 3 : 2; if (nd > 0.35 && best < 0.25) k = 1;
        const I = j * CW + i, v = KL[k] * dim * tail; if (tail < 1) { if (v > LV[I]) LV[I] = v; } else LV[I] = v; MC[I] = null; } };
    // 지평선 붉은 띠
    for (let j = HZ >> 1; j < CH; j++) { const hz = clamp(1 - (j * 2 - HZ) / 50, 0, 1) * 0.4; if (hz <= 0) break; for (let i = 0; i < CW; i++) LV[j * CW + i] = hz; }
    // 먼 메사 (구름 위로 솟은 봉우리)
    const items = [];
    const spots = [[lipL - 64 - hh(1, 24, sd) * 30, T + 30 + hh(2, 24, sd) * 30, 34], [lipR + 60 + hh(3, 24, sd) * 30, T + 10 + hh(4, 24, sd) * 40, 40], [lipL - 80, lipB + 10, 46], [lipR + 70, lipB + 30, 30], [lipL - 110, T - 30, 24], [lipR + 120, T - 36, 22]];
    for (let i = 0, n = 0; i < 0 && n < 8; i++) { const sp = spots[i], y = sp ? sp[1] : HZ + 8 + hh(i, 21, sd) ** 1.3 * (H - HZ - 40), p = pOf(y), w = sp ? sp[2] : (40 + hh(i, 22, sd) * 80) * (0.25 + 0.75 * p), x = sp ? sp[0] : hh(i, 23, sd) * W;
      if (fadeOf(x, y) > 0.7 || PS.some(q => x + w / 2 > q.x0 - 24 && x - w / 2 < q.x1 + 24 && y > q.y0 - 40 && y < q.y1 + (q.ours ? 60 : 120)) || Math.abs(y - PY) < 50 && (dW && x < lipL || dE && x > lipR) || dS && Math.abs(x - SX) < w / 2 + 30 && y > lipB) continue; n++;
      items.push({ y: y + w * 0.5 + 28, f: () => { const td = Math.max(4, w * 0.14) & ~1, fh = w * 0.6;
        for (let yy = (y - 4) & ~1; yy < y + td + fh; yy += 2) for (let xx = (x - w / 2 - fh * 0.35) & ~1; xx < x + w / 2 + fh * 0.35; xx += 2) {
          const tE0 = y + (vn(xx / 9, i, sd + 60) - 0.5) * 4, vv = yy - tE0, half = w / 2 + Math.max(0, vv - td) * 0.35 - Math.max(0, 4 - vv) * 0.8, e = half - Math.abs(xx - x); if (vv < 0 || e < 0) continue;
          const I = (xx >> 1) + (yy >> 1) * CW; if (xx < 0 || xx >= W || I < 0 || I >= MC.length) continue; const lw = xx < x, k = (vv - td) / fh;
          let c = vv < 2 ? '#5e2c1c' : vv < td ? (e < 3 ? '#4a2416' : '#3c1d12') : lw && e < 3 ? '#3a1b11' : lw ? '#2a130c' : '#21100a';
          if (vv >= td && dith(xx >> 1, yy >> 1, k * 1.4)) c = null; if (p < 0.4 && dith((xx >> 1) + 1, yy >> 1, (0.4 - p) * 2)) c = null; MC[I] = c; if (c) LV[I] = 0; } } }); }
    // 구름 줄: 지평선 근처는 작고 납작하게 · 앞으로 올수록 큰 덩어리
    for (let y = HZ + 4, row = 0; y < H + 60; row++) { const p = pOf(y), r0 = 10 + 64 * p, step = r0 * 2;
      for (let x = -40 + hh(row, 31, sd) * step, n = 0; x < W + 40; n++) { const id = row * 97 + n, r = r0 * (0.75 + hh(id, 32, sd) * 0.5), xx = x, yy = y + (hh(id, 34, sd) - 0.5) * r0 * 0.4;
        const under = xx > lipL - 60 && xx < lipR + 60 && yy > lipB - 20;
        if (!under && hh(id, 33, sd) < 0.45 && fadeOf(xx, yy) < 0.7 && fbm(xx / 200, yy / (40 + 110 * p), sd + 90) > 0.5) items.push({ y: yy + r * 0.35, f: () => puff(xx, yy, r, 0.4 + p * 0.12, id, false, 0.35) }); x += step * (0.75 + hh(id, 35, sd) * 0.6); }
      y += Math.max(6, r0 * 0.7) & ~1 || 2; }
    // 아래: 완만하고 큰 구름 세 덩어리 (서로 크기 · 높이 · 기울기가 다르게)
    { const span = lipR - lipL, xs = [lipL + span * (0.12 + hh(1, 51, sd) * 0.12), lipL + span * (0.48 + hh(2, 51, sd) * 0.1), lipL + span * (0.82 + hh(3, 51, sd) * 0.12)];
      xs.forEach((cx, k) => { const r = 70 + hh(k, 52, sd) * 50, cy = lipB + 58 + hh(k, 53, sd) * 40 + k % 2 * 24; items.push({ y: cy + r * 0.2, f: () => puff(cx, cy, r, 0.3 + hh(k, 54, sd) * 0.08, 900 + k + sd, true, 0.45) }); }); }
    items.sort((a, b) => a.y - b.y); for (const it of items) it.f();
    // 구름에 떨어진 구름다리 그림자 (멀리 아래)
    if (dW) sh.push([lipL - LAND + 10, lipL + 6, PY - BW + 50, PY + BW + 50]); if (dE) sh.push([lipR - 6, lipR + LAND + 10, PY - BW + 50, PY + BW + 50]); if (dS) sh.push([SX - BW + 18, SX + BW + 18, lipB + 40, lipB + LAND + 36]);
    for (const [a, b, c, d] of sh) for (let y = c & ~1; y < d; y += 2) for (let x = Math.max(0, a) & ~1; x < Math.min(W, b); x += 2) { if ((x - a < 4 || b - x < 6 || y - c < 2 || d - y < 4) && dith(x >> 1, y >> 1, 0.5)) continue; const I = (x >> 1) + (y >> 1) * CW; if (I < LV.length) LV[I] *= 0.25; }
    // ---------------------------------------------------- 1) 하늘 아래 · 고원 바깥 전부: 어두운 바탕 + 망점 구름
    for (let j = HZ >> 1; j < CH; j++) for (let i = 0; i < CW; i++) { const x = i * 2, y = j * 2; if (keep(x, y)) continue; const I = j * CW + i, f = fadeOf(x, y); let c = BG0;
      if (MC[I]) { if (!(f > 0 && dith(i, j, f))) c = MC[I]; }
      else { const lv = LV[I] * (1 - f); if (lv > 0 && dith(i, j, lv)) c = lv > 0.42 && dith(i + 2, j + 1, (lv - 0.42) * 2.6) ? DOT1 : DOT0; }
      LY.set(x, y, c); }
    // ---------------------------------------------------- 2) 벼랑: 남쪽 바위벽(폭이 다른 세로 기둥 결 · 드문드문 턱 · 왼쪽 위 빛 · 아래로 어두워짐) · 좌우 좁은 옆면 — 밑은 앞쪽 구름 둑에 잠김
    for (const q of PS) { const bx0 = Math.max(0, q.x0 - CS - 8) & ~1, bx1 = Math.min(W, q.x1 + CS + 8), by0 = Math.max(HZ, q.y0) & ~1, by1 = Math.min(H, q.y1 + CF + 40);
      for (let y = by0; y < by1; y += 2) for (let x = bx0; x < bx1; x += 2) { if (q.top(x, y) || (q.ours && inRoom(x, y))) continue; const bx = x >> 1, by = y >> 1;
        const v = q.face(x, y); let c = null;
        if (v >= 0) { const k = v / 72, wq = (x + (fbm(y / 30, x / 70, sd + 3) - 0.5) * 18) / 15 + vn(x / 41, 3, sd + 4) * 1.3, col = Math.floor(wq), u = wq - col, bulge = fbm(x / 22, y / 36, sd + 8); let i;
          const l1 = 10 + (hh(col, 1, sd) * 10 | 0) * 2, l2 = l1 + 22 + (hh(col, 2, sd) * 12 | 0) * 2, hasL = hh(col, 3, sd) < 0.65;
          if (v < 2) i = 0; else if (v < 4) i = 1; else if (v < 6 && hh(col, 4, sd) < 0.6) i = 5;
          else { i = bulge > 0.6 ? 2 : bulge < 0.38 ? 4 : 3; if (u < 0.2) i--; else if (u > 0.9) i = 5; else if (u > 0.78) i++;
            if (hasL && (v === l1 || v === l2)) i = 1; else if (hasL && (v === l1 + 2 || v === l2 + 2)) i = 5;
            i = clamp(i, 1, 6) + (k > 0.1 && dith(bx, by, (k - 0.1) * 2.2) ? 1 : 0) + (k > 0.45 && dith(bx + 1, by, (k - 0.45) * 2.2) ? 1 : 0); i = Math.min(6, i); }
          c = v > 22 && dith(bx, by, (v - 22) / 44) ? null : RK[i]; }
        else { const sdd = q.side(x, y); if (sdd) { const d = Math.abs(sdd), sw = q.SW(y), k = d / sw, nn = fbm(x / 8, y / 14, sd + 70);
            let i = d < 2 ? 1 : nn > 0.6 ? 3 : nn < 0.38 ? 5 : 4; if (dith(bx, by, (k - 0.3) * 1.5)) i = Math.min(6, i + 1);
            c = k > 0.15 && dith(bx + 1, by, (k - 0.15) * 1.25) ? null : RK[i]; } }
        if (c) px(x, y, c); } }
    // ---------------------------------------------------- 3) 고원 윗면 (울타리 바깥 턱 · 맞은편 고원): 마른 흙 · 마른 풀 · 자갈 · 끝은 밝은 턱
    for (const q of PS) { const bx0 = Math.max(0, q.x0 - 8) & ~1, bx1 = Math.min(W, q.x1 + 8), by0 = Math.max(0, q.y0) & ~1, by1 = Math.min(H, q.y1 + 8);
      for (let y = by0; y < by1; y += 2) for (let x = bx0; x < bx1; x += 2) { if ((q.ours && x >= FL && x < FR && y < FB) || !q.top(x, y)) continue; const bx = x >> 1, by = y >> 1;
        const de = Math.min(x - q.eL(y), q.eR(y) - 2 - x, q.eB(x) - 2 - y), n = fbm(x / 18, y / 18, sd + 14);
        let c = de < 2 ? RK[0] : de < 4 ? DIRT[0] : n > 0.6 ? DIRT[1] : n < 0.38 ? DIRT[3] : DIRT[2];
        if (q.ours && de >= 4) { const fd = Math.min(x < FL ? FL - x : 99, x >= FR ? x - FR + 2 : 99, y >= FB ? y - FB : 99); if (fd < 4) c = DIRT[4]; else if (fd < 6 && dith(bx, by, 0.5)) c = DIRT[4]; } // 울타리 그늘
        if (de >= 4 && hh(bx, by, sd + 16) < 0.035) c = '#8a7a56'; else if (de >= 4 && hh(bx, by, sd + 17) < 0.03) { c = '#9a8a4a'; px(x, y - 2, '#6e6234'); } // 자갈 · 마른 풀
        px(x, y, c); } }
    // ---------------------------------------------------- 4) 흙길: 방 안에서 문 · 고원 끝까지
    const path = (x, y) => {
      if (dW && x < L + 60 && x >= lipL - 6 && Math.abs(y - PY) < PW) return { d: Math.abs(y - PY), far: L - x };
      if (dE && x >= RR - 60 && x < lipR + 6 && Math.abs(y - PY) < PW) return { d: Math.abs(y - PY), far: x - RR };
      if (dS && y >= B - 60 && y < lipB + 6 && Math.abs(x - SX) < PW) return { d: Math.abs(x - SX), far: y - B };
      return null; };
    for (let y = (T + 10) & ~1; y < lipB + 8; y += 2) for (let x = (lipL - 8) & ~1; x < lipR + 8; x += 2) { const p = path(x, y); if (!p || !P0.top(x, y) && !(x >= FL && x < FR)) continue;
      if (p.far < 0 && dith(x >> 1, y >> 1, Math.min(1, -p.far / 60))) continue;
      const pd = p.d + (vn((x + y) / 11, 5, sd + 80) - 0.5) * 10, pw = PW - 4 + (vn((x - y) / 23, 6, sd + 81) - 0.5) * 8; if (pd >= pw || (pd > pw - 6 && dith(x >> 1, y >> 1, (pd - pw + 6) / 6))) continue; // 굽고 폭이 들쭉날쭉
      px(x, y, Math.abs(Math.abs(pd) - 5) < 1.6 && vn((x + y) / 7, 8, sd + 82) > 0.42 ? EARTH[1] : pd > pw - 6 ? EARTH[2] : hh(x >> 1, y >> 1, sd + 7) < 0.06 ? EARTH[1] : EARTH[3]); }
    // ---------------------------------------------------- 5) 구름다리
    const post = (x, y) => { for (let j = 0; j < 20; j += 2) for (let i = 0; i < 6; i += 2) { const tipY = j < 4 && i !== 2; if (tipY && j < 2) continue; px(x + i, y - 20 + j, j < 4 ? (i === 0 ? WD.hi : WD.tip) : i === 0 ? WD.h : i === 2 ? WD.l : WD.D); }
      for (const j of [8, 10]) { px(x, y - 20 + j, WD.rope2); px(x + 2, y - 20 + j, WD.rope); px(x + 4, y - 20 + j, WD.rope2); } px(x - 2, y, WD.K); px(x + 6, y, WD.K); };
    const ropeC = t => ((t >> 1) % 3 === 0 ? WD.rope : WD.rope2);
    const bridgeH = sgn => { const x0 = sgn < 0 ? P0.eL(PY) - 2 : P0.eR(PY), LEN = LAND + 6;
      const sagA = t => Math.round(Math.sin(t / LEN * Math.PI) * 6 / 2) * 2;
      for (let t = 0, n = 0; t < LEN; t += 10, n++) { const miss = hh(n, 61, sd) < 0.07 && t > 12 && t < LEN - 12, s0 = sagA(t), len = BW - (hh(n, 62, sd) < 0.3 ? 2 : 0), tone = hh(n, 63, sd);
        if (miss) continue; for (let i = 0; i < 8; i += 2) for (let w = -len; w <= len; w += 2) { const x = x0 + sgn * (t + i), y = PY + w + s0;
          px(x, y, w === -len ? (tone < 0.3 ? WD.h : WD.hi) : w >= len - 2 ? WD.D : i === 6 && sgn > 0 || i === 0 && sgn < 0 ? WD.d : tone < 0.35 ? WD.d : WD.l); }
        for (let w = -len; w <= len; w += 2) px(x0 + sgn * (t + (sgn > 0 ? 8 : -2)), PY + w + s0, W2.K); }
      for (let t = 0; t < LEN; t += 2) { const x = x0 + sgn * t, s0 = sagA(t), s1 = Math.round(Math.sin(t / LEN * Math.PI) * 10 / 2) * 2;
        px(x, PY - BW - 8 + s1, ropeC(t)); px(x, PY - BW - 6 + s1, WD.K);
        px(x, PY + BW + 2 + s0, ropeC(t + 2)); px(x, PY + BW + 4 + s0, WD.K);
        if (t % 12 === 6) { for (let y = PY - BW - 6 + s1; y < PY - BW + s0; y += 2) px(x, y, WD.rope); } }
      const xs = sgn < 0 ? x0 - 4 : x0 - 2; post(xs, PY - BW - 2); post(xs, PY + BW + 10); const xe = x0 + sgn * (LEN - 2) - 2; post(xe, PY - BW - 2 + sagA(LEN - 2)); post(xe, PY + BW + 10 + sagA(LEN - 2)); };
    const bridgeV = () => { const y0 = P0.eB(SX) - 2, LEN = LAND + 6;
      for (let t = 0, n = 0; t < LEN; t += 10, n++) { if (hh(n, 61, sd) < 0.07 && t > 12 && t < LEN - 12) continue; const len = BW - (hh(n, 62, sd) < 0.3 ? 2 : 0), tone = hh(n, 63, sd);
        for (let j = 0; j < 8; j += 2) for (let w = -len; w <= len; w += 2) px(SX + w, y0 + t + j, j === 0 ? (w === -len ? WD.hi : tone < 0.3 ? WD.h : WD.tip) : j === 6 ? WD.D : w >= len - 2 ? WD.d : tone < 0.35 ? WD.d : WD.l);
        for (let w = -len; w <= len; w += 2) px(SX + w, y0 + t + 8, W2.K); }
      for (let t = 0; t < LEN; t += 2) { px(SX - BW - 4, y0 + t, ropeC(t)); px(SX + BW + 2, y0 + t, ropeC(t + 2)); px(SX + BW + 4, y0 + t, WD.K); px(SX - BW - 6, y0 + t, WD.K); if (t % 12 === 6) { px(SX - BW - 2, y0 + t, WD.rope); px(SX + BW, y0 + t, WD.rope); } }
      post(SX - BW - 6, y0 + 4); post(SX + BW + 2, y0 + 4); post(SX - BW - 6, y0 + LEN); post(SX + BW + 2, y0 + LEN); };
    if (dW) bridgeH(-1); if (dE) bridgeH(1); if (dS) bridgeV();
    // ---------------------------------------------------- 5.5) 울타리 그림자: 방 안쪽으로 디더 (검은 띠 대신)
    { const SHC = '#140b07', soil = (x, y) => EARTH[hh(x >> 1, y >> 1, sd + 5) < 0.5 ? 2 : 1];
      for (let y = (T + 2) & ~1; y < B + 14; y += 2) { if (gapW(y)) continue; for (let x = (FL + 10) & ~1; x < L + 14; x += 2) { const lv = 0.85 * (1 - (x - FL - 10) / 22); const hit = dith(x >> 1, y >> 1, lv); if (x < L - 4) px(x, y, hit ? SHC : soil(x, y)); else if (hit) px(x, y, SHC); } }
      for (let y = (T + 2) & ~1; y < B + 14; y += 2) { if (gapE(y)) continue; for (let x = (RR - 10) & ~1; x < RR + 4; x += 2) { const lv = 0.5 * (1 - (RR + 4 - x) / 14); if (dith(x >> 1, y >> 1, lv)) px(x, y, SHC); } }
      for (let x = (L - 4) & ~1; x < RR + 4; x += 2) { if (gapS(x)) continue; for (let y = (B - 26) & ~1; y < B + 14; y += 2) { const lv = 0.8 * (1 - (B + 2 - y) / 26); const hit = dith(x >> 1, y >> 1, lv); if (y >= B + 4) px(x, y, hit ? SHC : soil(x, y)); else if (hit) px(x, y, SHC); } } }
    // ---------------------------------------------------- 6) 울타리: 위쪽 말뚝 벽과 같은 통나무 — 좌우는 위아래로 겹쳐 늘어선 말뚝, 아래는 앞면 · 모서리는 굵은 기둥
    const bottomFence = pp => { let n = 0; for (let x = FL & ~1; x < FR; x += 12, n++) { if (gapS(x + 6)) continue; logP(pp, x, B - 10 + (hh(n, 9, sd) * 3 | 0) * 2, FB, { w: 12, fac: 8, s: n * 5 + sd, broken: hh(n, 8, sd) < 0.05 }); }
      ropeP(pp, FL & ~1, FR, B + 12, sd + 77, gapS); };
    const cornerPost = (pp, x, tip, base) => { logP(pp, x, tip, base, { w: 16, fac: 12, s: x + tip });
      for (const by of base - tip > 60 ? [tip + 26, base - 28] : [tip + 18]) { for (let xx = x; xx < x + 14; xx += 2) { const dy = xx - x >= 8 ? 2 : xx - x >= 4 ? (hh(by, 5, sd) < 0.5 ? 2 : 0) : 0; pp(xx, by - 2 + dy, W2.K); for (let j = 0; j < 4; j += 2) pp(xx, by + j + dy, W2.R[((xx >> 1) + (j >> 1)) % 3]); pp(xx, by + 4 + dy, W2.K); } pp(x + 12, by + 8, W2.R[1]); pp(x + 12, by + 10, W2.R[2]); } };
    for (const [x, tip, base] of [[FL - 2, T - 98, T + 4], [FR - 14, T - 98, T + 4]]) cornerPost(px, x, tip, base); // 위 모서리 기둥은 좌우 말뚝 아래 레이어
    for (const [x0, open] of [[FL, gapW], [RR + 4, gapE]]) { let n = 0; for (let y = T - 6; y < FB - 26; y += 16, n++) { if (open(y + 22) || open(y + 6)) continue; const t0 = y + (hh(n, x0, sd) < 0.5 ? 0 : 2); logP(px, x0, t0, y + 28, { w: 12, fac: 6, s: n * 13 + x0, noK: n > 0, gapD: true });
        { const tr = hh(n, 71, sd + x0), tl = tr < 0.3 ? 1 : tr < 0.6 ? -1 : 0; for (let xx = x0; xx < x0 + 10; xx += 2) { const dy = tl ? ((xx - x0) >= 6 ? 2 : 0) * tl + (tl < 0 ? 2 : 0) : 0; px(xx, t0 + 10 + dy, W2.R[((xx >> 1) + n) % 3]); px(xx, t0 + 12 + dy, W2.R[((xx >> 1) + n + 1) % 3]); px(xx, t0 + 14 + dy, W2.L[5]); } if (tl && hh(n, 72, sd + x0) < 0.25) { px(x0 + (tl > 0 ? 8 : 0), t0 + 16, W2.R[1]); px(x0 + (tl > 0 ? 8 : 0), t0 + 18, W2.R[2]); } } } }
    bottomFence(px);
    for (const [x, tip, base] of [[FL - 2, B - 22, FB + 2], [FR - 14, B - 22, FB + 2]]) cornerPost(px, x, tip, base);
    // 아래 울타리를 앞 레이어로 한 장 더 (남쪽 문 화롯대 · 캐릭터 발이 울타리 뒤로 가려지게)
    { const ox = (FL - 4) & ~1, oy = (B - 26) & ~1, fw = FR + 8 - ox, fh = FB + 6 - oy, LF = cellLayer(0, 0, fw, fh), pf = (x, y, c) => LF.set((x & ~1) - ox, (y & ~1) - oy, c);
      bottomFence(pf); cornerPost(pf, FL - 2, B - 22, FB + 2); cornerPost(pf, FR - 14, B - 22, FB + 2);
      const fc = document.createElement('canvas'); fc.width = fw; fc.height = fh; LF.flush(fc.getContext('2d')); R._out3front = { c: fc, x: ox, y: oy }; }
    for (let x = (FL - 2) & ~1; x < FR + 2; x += 2) if (!gapS(x) && dith(x >> 1, FB >> 1, 0.6)) px(x, FB + 2, W2.K);
    LY.flush(g);
    // 북문만 다시
    if (D.n != null && !hiddenDoor(R, 'n') && !(R.sealW && R.sealW.dir === 'n')) paintDoorOrc(g, 'n');
    R._out3 = { bars: [dW && 'w', dE && 'e', dS && 's'].filter(Boolean), k: {} };
  }
  { const o = paintRoomFloor; paintRoomFloor = function (R) { const r = o.apply(this, arguments); if (on3(R)) withSeed((R.seed || 1) + 773, () => paint(fg, R)); return r; }; }
  // ---------------------------------------------------------------- 문 크기에 맞춘 가시 말뚝 바리케이드 (새로 그림): 가로대 통나무 + 엇갈린 끝을 깎은 말뚝 셋 (X자)
  function barArt(vert) { return art('out3_bar_' + (vert ? 'v' : 'h'), () => { const Wc = vert ? 16 : 18, Hc = vert ? 18 : 16, /* v3.49 길이 26 → 18칸: 문 틈 폭만큼만, 말뚝 울타리와 안 겹치게 */ cell = new Map(), set = (x, y, k) => { if (x >= 0 && y >= 0 && x < Wc && y < Hc) cell.set(x + ',' + y, k); };
      if (vert) for (let y = 0; y < Hc; y++) { set(6, y, 'h'); set(7, y, 'l'); set(8, y, 'd'); set(9, y, 'D'); } // 세로 가로대 (위에서 본 통나무)
      else for (let x = 0; x < Wc; x++) { set(x, 9, 'h'); set(x, 10, 'l'); set(x, 11, 'd'); set(x, 12, 'D'); } // 가로대
      const cross = (cx, cy) => { for (let i = -6; i <= 6; i++) { const tip = Math.abs(i) >= 5; for (const sg of [-1, 1]) { const x = cx + i, y = cy - i * sg * 0.9 | 0; set(x, y, tip && (i * sg < 0 ? y < cy : y < cy) ? 't' : 'l'); set(x, y + 1, tip ? 'h' : 'd'); } } };
      if (vert) for (const cy of [5, 13]) cross(8, cy); else for (const cx of [5, 13]) cross(cx, 8);
      const c = document.createElement('canvas'); c.width = Wc * 2 + 4; c.height = Hc * 2 + 4; const g = c.getContext('2d'), COL = { h: WD.h, l: WD.l, d: WD.d, D: WD.D, t: WD.hi };
      const has = (x, y) => cell.has(x + ',' + y);
      for (const key of cell.keys()) { const [x, y] = key.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(x + dx, y + dy)) { g.fillStyle = WD.K; g.fillRect((x + dx) * 2 + 2, (y + dy) * 2 + 2, 2, 2); } }
      for (const [key, k] of cell) { const [x, y] = key.split(',').map(Number); g.fillStyle = COL[k]; g.fillRect(x * 2 + 2, y * 2 + 2, 2, 2); }
      return c; }); }
  const B_FRONT = () => A.y1 + 12;
  // 문이 닫히면 바리케이드가 길을 막음 · 열리면 치움
  { const o = roomEnts; roomEnts = function (list) { o(list); const R = G && G.dun && G.dun.cur; if (!on3(R) || !R._out3) return;
      if (R._out3front) { const F = R._out3front; list.push({ y: B_FRONT(), d: () => ctx.drawImage(F.c, F.x, F.y) }); }
      const { L, RR, B, PY, SX } = geo();
      for (const d of R._out3.bars) { if (doorState(R, d) === 'open') continue; const vert = d !== 's', c = barArt(vert);
        const x = d === 'w' ? L - 4 - PT / 2 : d === 'e' ? RR + 4 + PT / 2 - 2 : SX, y = d === 's' ? B + 30 : PY + 26 - 8; /* 짧아진 만큼 위아래 가운데 맞춤 */
        list.push({ y, d: () => ctx.drawImage(c, (x - c.width / 2) & ~1, (y - c.height) & ~1) }); } }; }
  // 북문: 아래로 깎은 통나무를 엮은 나무 문이 위로 들려 열림 (2 · 4장 북문처럼 · 장식 없이)
  let GN = null;
  // 통나무 문: 끝을 아래로 깎은 통나무 넷 + 가로대 통나무 둘 · 거친 밧줄로 묶음 (위 벽 통나무와 같은 그림)
  function gateN3Init() { const GW = 48, GH = 76, LF = cellLayer(0, 0, GW, GH), pf = (x, y, c) => LF.set(x & ~1, y & ~1, c);
    for (let i = 0; i < 4; i++) logP(pf, i * 12, 0 + (i % 2) * 2, GH, { w: 12, fac: 10, s: 300 + i * 7 });
    const t = document.createElement('canvas'); t.width = GW; t.height = GH; LF.flush(t.getContext('2d'));
    const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g = c.getContext('2d'); g.save(); g.translate(0, GH); g.scale(1, -1); g.drawImage(t, 0, 0); g.restore(); // 끝이 아래로
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x & ~1, y & ~1, 2, 2); };
    for (const by of [12, 44]) { for (let x = 0; x < GW; x += 2) { const r = x === 0 || x === GW - 2; px(x, by - 2, W2.K); px(x, by, r ? W2.T[1] : W2.L[1]); px(x, by + 2, r ? W2.T[2] : W2.L[2]); px(x, by + 4, r ? W2.T[3] : W2.L[3]); px(x, by + 6, W2.L[4]); px(x, by + 8, W2.K);
        if (hh(x >> 1, by, 5) < 0.15) px(x, by + 2, W2.L[3]); }
      for (let i = 0; i < 4; i++) { const cx = i * 12 + 4; for (let k = 0; k < 10; k += 2) { px(cx + (k >> 1) % 2 * 2, by - 2 + k, W2.R[(k >> 1) % 3]); } px(cx + 4, by + 8, W2.K); } } // 가로대 · 통나무마다 밧줄 감기
    for (let y = 0; y < GH; y += 2) { if (g.getImageData(1, y + 1, 1, 1).data[3]) px(0, y, W2.K); } // 왼쪽 외곽선
    GN = c; }
  // 북문 문틀: 굵은 통나무 기둥 둘 + 가로 통나무 상인방(잘린 끝 나이테) + 밧줄 매듭 + 가운데 뿔 해골
  { const o = paintDoorOrc; paintDoorOrc = function (g, d) { const R = G && G.dun && G.dun.cur; if (d !== 'n' || !on3(R)) return o.apply(this, arguments);
      const p = DOOR.n, T = A.y0, LY = cellLayer(p.x - 70, T - 120, p.x + 70, T + 8), px = (x, y, c) => LY.set(x & ~1, y & ~1, c);
      for (let y = T - 72; y < T + 2; y += 2) for (let x = p.x - 22; x < p.x + 22; x += 2) { const k = (y - (T - 72)) / 74; px(x, y, dith(x >> 1, y >> 1, k * 0.5) ? '#160c08' : '#060302'); } // 문 안 어둠
      for (let x = p.x - 22; x < p.x + 22; x += 2) if (dith(x >> 1, 3, 0.5)) px(x, T - 72, W2.K);
      logP(px, p.x - 40, T - 100, T + 4, { w: 18, fac: 14, s: 511 }); logP(px, p.x + 22, T - 98, T + 4, { w: 18, fac: 14, s: 517 });
      for (const [ox, tp] of [[p.x - 42, T - 100], [p.x + 20, T - 98]]) for (let y = tp + 8; y < T + 6; y += 2) px(ox, y, W2.K); // 기둥 외곽선
      for (let x = p.x - 42; x < p.x - 22; x += 2) px(x, T + 4, W2.K); for (let x = p.x + 20; x < p.x + 40; x += 2) px(x, T + 4, W2.K);
      // 상인방: 가로 통나무 (위 빛 → 아래 그늘) · 껍질 결 · 양 끝 나이테
      const bx0 = p.x - 54, bx1 = p.x + 54, by = T - 86, BH = 14;
      for (let x = bx0; x < bx1; x += 2) { px(x, by - 2, W2.K); for (let j = 0; j < BH; j += 2) { let i = j < 2 ? 0 : j < 5 ? 1 : j < 8 ? 2 : j < 11 ? 3 : 4; if (hh((x - bx0) / 8 | 0, j, 523) < 0.16) i = Math.min(5, i + 1); px(x, by + j, W2.L[i]); } px(x, by + BH, W2.K); }
      for (let j = -2; j <= BH; j += 2) { px(bx0 - 4, by + j, W2.K); px(bx1 + 2, by + j, W2.K); } // 상인방 끝 외곽선
      for (const ex of [bx0 - 2, bx1 - 4]) { for (let j = 0; j < BH; j += 2) for (let k = 0; k < 6; k += 2) { const dd = Math.abs(j - 6) + Math.abs(k - 2); px(ex + k, by + j, dd > 6 ? W2.K : dd > 4 ? W2.T[2] : (dd & 2) ? W2.T[1] : W2.T[3]); } }
      // 기둥 · 상인방 만나는 곳 X자 밧줄
      for (const cx of [p.x - 40, p.x + 22]) for (let k = 0; k < 18; k += 2) { const a = k, b2 = 16 - k; px(cx + a, by - 2 + (k >> 1) * 2 % 18, W2.R[(k >> 1) % 3]); px(cx + b2, by - 2 + (k >> 1) * 2 % 18, W2.R[((k >> 1) + 1) % 3]); }
      // 늘어진 끈 + 뼈 구슬
      for (const [hx, L] of [[p.x - 30, 10], [p.x + 30, 14]]) { for (let k = 0; k < L; k += 2) px(hx, by + BH + 2 + k, W2.R[(k >> 1) % 2]); px(hx - 2, by + BH + 2 + L, '#d8cfbc'); px(hx, by + BH + 2 + L, '#e0d6c4'); px(hx, by + BH + 4 + L, '#a89a84'); }
      LY.flush(g);
      const sk = fromRows(ORC_WALL_MAPS.skull), sw = sk[0].length * 2, shh = sk.length * 2, sx = p.x - sw / 2, sy = by - shh + 6;
      const horn = fromRows(['w......', 'Wk.....', '.Wk....', '..WWk..', '...kWWk']), hw = horn[0].length * 2;
      gPaint(g, horn, WOODPAL, sx - hw + 2, sy - 2); gPaint(g, horn.map(r => r.slice().reverse()), WOODPAL, sx + sw - 2, sy - 2); gPaint(g, sk, WOODPAL, sx, sy);
    }; }
  function gateN3(k) { if (!GN) gateN3Init(); if (k <= 0) return; const p = DOOR.n, x0 = p.x - 22, y0 = A.y0 - 72, h = 74, off = Math.round(GN.height * (1 - k) / 2) * 2;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, 44, h); ctx.clip(); ctx.drawImage(GN, x0, y0 + h - GN.height - off); ctx.restore(); }
  // 좌 · 우 · 아래 문의 나무 문짝 · 막음은 없앰 (닫힘은 바리케이드로)
  { const o = drawSideLeaves; drawSideLeaves = function (d, k) { if (on3(G && G.dun && G.dun.cur)) return; return o.apply(this, arguments); }; }
  { const o = drawSeal; drawSeal = function (d, k) { if (on3(G && G.dun && G.dun.cur)) { if (d === 's') return; if (d === 'n') return gateN3(k); } return o.apply(this, arguments); }; }
  // 좌 · 우 문 횃불: 말뚝 머리 줄 위, 흙길 양옆
  { const o = gateParts; gateParts = function (d) { const r = o.apply(this, arguments); const R = G && G.dun && G.dun.cur; if (!on3(R) || (d !== 'w' && d !== 'e')) return r;
      const dx = d === 'w' ? 14 : -14, { PY } = geo(), ys = [PY - PW + 2, PY + PW + 18]; // 울타리보다 방 안쪽
      r.parts.forEach((q, i) => { const ny = ys[i] != null ? ys[i] : q.sy, dy = ny - q.sy; q.x = (q.x + dx) & ~1; q.y = (q.y + dy) & ~1; q.sy = ny; if (r.flames[i]) { r.flames[i].x += dx; r.flames[i].y += dy; } });
      return r; }; }
  return { paint, wide: () => on3(G && G.dun && G.dun.cur), set on(v) { ON = v; }, get on() { return ON; } };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 56_orc3.js : v3.26 3장 오크 부락 장애물 · 소품 정리
//  · 소품: 고기 건조대 · 가죽 건조대 · 고기 교수대 삭제
//  · 윗벽 장식: 가죽 · 가시 · 해골 삭제, 깃발만 — 크고 거친 짐승 가죽 깃발로 새로 그림 (55_out3.js 위쪽 말뚝 벽에서 그림)
//  · 바닥 자국(뼈 · 턱뼈 · 자갈 · 짚): 무슨 모양인지 읽히게 크게 다시 그림
//  · 바위: 이 부락만의 붉은 사암 바위 — 평평한 윗면 · 지층 · 세로 결 · 오크가 칠한 붉은 엄니 표식
var ORC3 = (() => {
  const hh = (x, y, s) => FP.hh(x, y, s);
  const on = () => G && G.stage === 3;
  // ---------------------------------------------------------------- 소품 삭제
  const DEL = new Set(['meatRack', 'hideRack', 'meatGallows']);
  // 한 방에 같은 소품은 하나만 (북문 양옆 해골 말뚝 한 쌍만 예외) · 보스 투기장은 그대로
  { const o = decorOrc; decorOrc = function (r, add, ...rest) { const used = {}, boss = r && r.type === 'boss';
      return o.call(this, r, (name, ...a) => { if (DEL.has(name)) return; if (!boss) { const n = used[name] || 0; if (n >= (name === 'skullPike' ? 2 : 1)) return; used[name] = n + 1; } return add(name, ...a); }, ...rest); }; }
  // 숨은 보고 석상 자리: 장애물 토템과 같은 그림
  let TOT = null;
  if (typeof drawSR === 'function') { const o = drawSR; drawSR = function (s) { if (!(on() && s.k === 'statue')) return o.apply(this, arguments);
      const c = TOT || (TOT = gCanvas(genTotem(), WOODPAL)), x = (s.x - c.width / 2) & ~1, y = (s.y + (s.foot || 0) - c.height + 8) & ~1;
      { const xa = x + 4, xb = x + c.width - 4; if (xb > xa) dshRect(ctx, xa, s.y + (s.foot || 0), Math.ceil((xb - xa) / 2) * 2, 2, 0.5); }
      if (s.flip) { ctx.save(); ctx.translate(x + c.width, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); } else ctx.drawImage(c, x, y); }; }
  // ---------------------------------------------------------------- 쇠창살 우리 (조금 크게 · 바깥 외곽선이 또렷하게): 나무 지붕 · 굵은 모서리 기둥 · 쇠창살 · 자물쇠 · 안에 웅크린 해골
  if (typeof spProp === 'function' && typeof PEN_PAL !== 'undefined') delete PROP_MAPS.orcCage; // 예전 지도 그림을 지우고 새로
  if (typeof spProp === 'function' && typeof PEN_PAL !== 'undefined') spProp('orcCage', 22, 31, (x0, y) => { const W = 20, H = 30, x = x0 - 1; if (x0 === 0 || x0 === 21 || y === 30) return null; // 둘레 한 칸 비워 외곽선이 생기게
    if (y === 0) return x >= 8 && x <= 11 ? (x === 8 ? 'n' : 'g') : null; // 매다는 고리
    if (y <= 3) return x >= 0 && x <= W - 1 ? (y === 1 ? (x === 0 ? 'l' : 'h') : y === 2 ? 'l' : 'D') : null; // 나무 지붕
    if (y >= H - 3) return y === H - 3 ? (x === 0 ? 'l' : 'h') : y === H - 2 ? 'd' : 'D'; // 나무 받침
    if (x <= 1) return x === 0 ? 'h' : 'l'; if (x >= W - 2) return x === W - 1 ? 'D' : 'd'; // 모서리 기둥
    if (x >= 9 && x <= 10 && y >= 12 && y <= 15) return y === 15 ? 'O' : x === 9 ? 'y' : 'o'; // 쇠띠에 건 자물쇠
    if (y === 13 || y === 14) return y === 13 ? 'n' : 'G'; // 가운데 쇠띠
    if ((x - 2) % 3 === 1) return (x === 3 ? 'n' : 'g'); // 쇠창살
    // 안: 웅크린 해골 · 뼈
    if (y >= 18 && y <= 21 && x >= 5 && x <= 9) return y === 18 ? (x === 5 || x === 9 ? 'U' : 'p') : y === 19 ? (x === 6 || x === 8 ? 'K' : 'w') : y === 20 ? (x === 9 ? 'W' : 'w') : (x === 6 || x === 8 ? 'W' : 'U'); // 해골
    if (y >= 21 && y <= 25 && x >= 5 && x <= 12) return (y % 2 === 0 && x >= 6 && x <= 11) ? 'W' : (x === 8 ? 'w' : 'U');
    return y >= 22 ? 'U' : y <= 5 ? 'u' : 'X';
  }, { r: 14, foot: 1 }, PEN_PAL);
  // ---------------------------------------------------------------- 바닥 자국 (2px 칸) — 외곽선 k · 뼈 w/W/b · 돌 n/g/G · 짚 y/s/o
  if (window.SCN34) {
    Object.assign(SCN34.decPal, { b: '#7a705e', h: '#e8e0cc', m: '#3a2c20' });
    Object.assign(SCN34.dec, {
      bone1: [ // 긴 뼈 (양 끝 둥근 마디)
        '.kk........kk.',
        'khwk......kwWk',
        'kwwkkkkkkkkwWk',
        '.kwhhwwwwwwWk.',
        'kwwWWWWWWWWwWk',
        'kwWk......kWbk',
        '.kk........kk.'],
      bone2: [ // 갈비뼈 세 대
        '.kk..kk..kk.',
        'khk.khk.khk.',
        'kwk.kwk.kwk.',
        'kwWkkwWkkwWk',
        '.kwWk.kwWk.kWk',
        '..kwk..kwk..k.',
        '...kk...kk....'].map(r => r.padEnd(14, '.').slice(0, 14)),
      jaw: [ // 엄니 달린 아래턱 (위에서 본 U자)
        'kk........kk',
        'khk......khk',
        'kwk......kwk',
        'kwWk....kwWk',
        'kwwWkkkkkwWk',
        '.kwwhwhwwWk.',
        '..kWkWkWkk..',
        '...kkkkkk...'],
      peb1: [ // 자갈 셋 (윗면 빛 · 밑 그늘)
        '..kkk.......',
        '.knngk..kk..',
        'kngggGk.kngk',
        'kgggGGk.kgGk',
        '.kGGGk.kkkk.',
        '..kkk.kngk..',
        '......kGGk..',
        '.......kk...'],
      peb2: [ // 납작한 돌 하나 + 조각
        '...kkkk....',
        '.kknnggk...',
        'kngggggGk..',
        'kgggggGGk.k',
        '.kGGGGGk.kgk',
        '..kkkkk...k.'].map(r => r.padEnd(12, '.').slice(0, 12)),
      straw1: [ // 마른 짚 한 줌 (엇갈린 줄기)
        'y.....s...',
        '.y...s..y.',
        '..s.o..y..',
        '..yso.s...',
        '.syyoss...',
        's.oyys.o..',
        '..o..y..s.',
        '.o....y...'],
      straw2: [ // 흩어진 짚 줄기
        'yy........',
        '..ss....y.',
        '....oo.s..',
        '.y....s...',
        '..ss.o..yy',
        '....o.....'] });
  }
  // ---------------------------------------------------------------- 대각선으로 반 부러진 뼈 — 'bone1' 자리에 긴 뼈와 반반 섞임
  if (window.SCN34) { const N = 20, g = Array.from({ length: N }, () => Array(N).fill('.')), set = (x, y, c) => { x += 2; y += 2; if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
    const seg = (a, b, ox) => { for (let i = a; i <= b; i++) { set(i + ox, i, 'w'); set(i + 1 + ox, i, 'w'); set(i + ox, i + 1, 'W'); } };
    seg(2, 5, 0); seg(9, 11, 3); // 두 토막 — 아래 토막은 한 칸 비껴 떨어짐 (가운데 6~8 칸은 부러져 빔)
    set(1, 1, 'h'); set(2, 1, 'w'); set(1, 2, 'w'); set(0, 1, 'w'); set(1, 0, 'h'); // 위 마디
    set(15, 12, 'W'); set(16, 12, 'w'); set(15, 13, 'W'); set(14, 13, 'W'); set(16, 11, 'w'); // 아래 마디
    set(6, 6, 'h'); set(7, 6, 'w'); set(6, 7, 'W'); // 위 토막 부러진 끝 (뾰족한 조각)
    set(12, 8, 'h'); set(11, 9, 'b'); // 아래 토막 부러진 끝
    const out = g.map(r => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const c = (g[y + dy] || [])[x + dx]; return c && c !== '.'; })) out[y][x] = 'k';
    const BROKEN = out.map(r => r.join('')), LONG = SCN34.dec.bone1;
    Object.defineProperty(SCN34.dec, 'bone1', { configurable: true, get: () => (Math.random() < 0.5 ? BROKEN : LONG) }); }
  // ---------------------------------------------------------------- 바위: 붉은 사암 — 평평한 윗면(지층 고리) · 세로 결 옆면 · 가로 지층 · 왼쪽 위 빛 · 붉은 엄니 표식
  const TOP = ['#c8946a', '#b07c52', '#946240'], SIDE = ['#a8704a', '#8a5636', '#6c3e26', '#56301e', '#422417', '#2e1810'];
  // 바위 자리 구조물 (v3.26): 큰 것 = 부서진 토템(밑동만 남은 얼굴 기둥 + 옆에 떨어진 윗토막) · 작은 것 = 나무 밑동(나이테 · 뿌리)
  const WDC = { hi: '#e0b888', cut: '#c89a68', cut2: '#a87848', h: '#9a6a40', l: '#7a5030', d: '#553620', D: '#33200f', r: '#9a2a24', R: '#5e1612', w: '#e0d6c4', W: '#a89a84', K: '#0b0806' };
  function sandRock(wPx, hPx, seed) { const big = wPx > 40;
    if (big && window.SCN34 && SCN34.totem) { // 장애물 토템과 같은 그림을 반으로 부러뜨림: 아래 토막은 서 있고, 뿔 해골 달린 윗토막은 옆에 쓰러져 누움
      const T = SCN34.totem[0].map(r => [...r]), TW = T[0].length, TH = T.length, cut = 12, keepH = TH - cut, topH = cut + 1;
      const w = TW + 2 + topH, h = Math.max(keepH, TW) + 1, S = FP.Spr(w, h), put = (x, y, ch) => { const c = ch === '.' ? null : WOODPAL[ch]; if (c) S.set(x, y, c); };
      const by0 = h - keepH; // 서 있는 아래 토막 (윗면은 들쭉날쭉 쪼개짐)
      for (let x = 0; x < TW; x++) { const jag = (hh(x, 1, seed) * 3) | 0; for (let r = cut + jag; r < TH; r++) { let ch = T[r][x]; if (ch === '.') continue; if (r === cut + jag && ch !== 'k') { ch = x < TW / 2 ? 's' : 'o'; S.set(x, by0 + (r - cut) - 1, '#0b0806'); } put(x, by0 + (r - cut), ch); } }
      const fx0 = TW + 2, fy0 = h - TW; // 쓰러진 윗토막: 뿔이 오른쪽으로 가게 90도 눕힘
      for (let r = 0; r <= cut; r++) for (let c = 0; c < TW; c++) { let ch = T[r][c]; if (ch === '.') continue; if (r === cut && ch !== 'k') { ch = 's'; S.set(fx0 - 1, fy0 + c, '#0b0806'); } put(fx0 + (cut - r), fy0 + c, ch); }
      for (const [x, y] of [[TW, h - 2], [TW + 1, h - 1]]) if (!S.has(x, y)) S.set(x, y, '#0b0806'); // 튄 조각 자리
      FP.shadow(S, 2, 2, 2); return FP.render(S, false); } // 토템 그림에 이미 1칸 외곽선이 있어 두 번 두르지 않음
    // 나무 밑동: 둥근 윗면 나이테 · 껍질 옆면 · 퍼진 뿌리
    const w = 17, h = 15, S = FP.Spr(w, h), cx = 8.5, tcy = 4, trx = 5.5, tRy = 2.6, bot = h - 3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + 0.5 - cx, inTop = (X / trx) ** 2 + ((y + 0.5 - tcy) / tRy) ** 2 <= 1, inBody = y + 0.5 >= tcy && y <= bot && Math.abs(X) <= trx + (y > bot - 2 ? (y - bot + 2) * 0.8 : 0);
      if (!inTop && !inBody) continue; let c;
      if (inTop) { const rr = Math.sqrt((X / trx) ** 2 + ((y + 0.5 - tcy) / tRy) ** 2); c = rr > 0.82 ? WDC.l : (Math.round(rr * 3.5) % 2 ? WDC.cut2 : WDC.cut); if (rr < 0.2) c = WDC.cut2; if (rr > 0.82 && X < 0 && y + 0.5 < tcy) c = WDC.h; }
      else { const u = (X + trx) / (2 * trx); c = u < 0.2 ? WDC.h : u < 0.55 ? WDC.l : u < 0.85 ? WDC.d : WDC.D; if (hh(x, (y / 3) | 0, seed) < 0.18) c = WDC.D; } // 세로 껍질 결
      S.set(x, y, c); }
    // 뿌리: 좌우로 뻗은 굵은 뿌리 둘 + 가는 뿌리
    for (const [sx, dir, L] of [[2, -1, 3], [14, 1, 3], [6, -1, 2]]) for (let k = 0; k < L; k++) { const x = sx + dir * k, y = bot + 1 + (k > 1 ? 1 : 0); if (x >= 0 && x < w) { S.set(x, y, k === 0 ? WDC.l : WDC.d); } }
    // 쪼개진 금 하나
    S.set(Math.round(cx + 1), tcy, WDC.D); S.set(Math.round(cx + 2), tcy + 1, WDC.D);
    FP.shadow(S, 2, 2, 2); return FP.render(S); }
  if (typeof CAMP3 !== 'undefined') { const o = CAMP3.rock; CAMP3.rock = function (wPx, hPx, kind, seed) { if (kind === 'red' && on()) return sandRock(wPx, hPx, seed || 1); return o.apply(this, arguments); }; }
  // ---------------------------------------------------------------- 윗벽 깃발: 가로 막대에 매단 거친 짐승 가죽 — 털 테두리 · 찢어진 밑단 세 갈래 · 붉게 칠한 엄니 해골 · 매달린 뼈 구슬
  const BAN = {};
  function banner(seed, red) { const key = seed + (red ? 'r' : ''); if (BAN[key]) return BAN[key]; const Wc = 20, Hc = 36, S = FP.Spr(Wc, Hc, 2);
    const HI = red ? ['#c0402c', '#a02a1c', '#821c12', '#62120c', '#420a06'] : ['#c49a68', '#a8804e', '#8a6438', '#6a4a2a', '#4a3220'], FUR = ['#6a523a', '#4a3826'], RD = ['#a82014', '#7a120c', '#520a06'], BN = ['#e0d6c4', '#a89a84'], WD = ['#9a6a40', '#6a4626', '#3a2414'], RP = ['#8a7448', '#5a4a2c'];
    const L0 = 3, R0 = 16, top = 2, bot = 27;
    // 가로 막대 (양 끝 깎은 통나무 · 밧줄 매듭)
    for (let x = 0; x < Wc; x++) { S.set(x, 0, x === 0 || x === Wc - 1 ? WD[1] : WD[0]); S.set(x, 1, WD[2]); }
    for (const x of [L0, R0]) { S.set(x, 0, RP[0]); S.set(x, 1, RP[1]); S.set(x + 1, 1, RP[0]); }
    // 가죽: 가장자리가 들쭉날쭉 · 밑으로 갈수록 넓어짐 · 밑단 세 갈래로 찢김
    const lx = y => L0 - Math.round((y - top) * 0.08) + (hh(y, 1, seed) < 0.25 ? 1 : 0), rx = y => R0 + Math.round((y - top) * 0.08) - (hh(y, 2, seed) < 0.25 ? 1 : 0);
    // 밑단: 찢어진 천 — 길이가 제각각인 가닥 · 구멍 · 들쭉날쭉한 끝
    const tailLen = u => { const k = Math.floor(u * 7); return Math.round(hh(k, 3, seed) ** 0.7 * 8) - (hh(k, 4, seed) < 0.3 ? 3 : 0); };
    const tails = [[0.2, 4 + (hh(1, 3, seed) * 3 | 0)], [0.55, 6 + (hh(2, 3, seed) * 3 | 0)], [0.88, 3 + (hh(3, 3, seed) * 3 | 0)]];
    for (let y = top; y < Hc; y++) { const a = lx(Math.min(y, bot)), b = rx(Math.min(y, bot));
      for (let x = a; x <= b; x++) { const u = (x - a) / Math.max(1, b - a), sl = (y - bot) * 0.03 * (hh(y > bot ? 1 : 0, 9, seed) < 0.5 ? 1 : -1), u2 = Math.min(0.999, Math.max(0, u + sl)), L = tailLen(u2), kk = Math.floor(u2 * 7), gap = kk !== Math.floor((u2 + 1 / Math.max(1, b - a)) * 7) && y > bot - 4 + (hh(kk, 8, seed) * 4 | 0) && hh(kk, 7, seed) < 0.65; // 비스듬히 찢긴 틈 · 길이 제각각
        if (y > bot - 4 + Math.min(0, L)) { if (y > bot + L || gap) continue; if (y > bot + L - 2 && hh(x, y, seed + 5) < 0.45) continue; } // 가닥 끝은 해져서 듬성듬성
        if (y > top + 6 && y < bot - 5 && hh(x >> 1, y >> 1, seed + 21) < 0.025) continue; // 구멍
        let i = u < 0.12 ? 0 : u < 0.4 ? 1 : u < 0.75 ? 2 : 3; if (y === top) i = 3; if (((x + (y >> 2)) % 6 === 0) && y > top + 1) i = Math.min(4, i + 1); // 처진 주름
        if (hh(x, y, seed + 9) < 0.06) i = Math.min(4, i + 1); if (y > bot - 2) i = Math.min(4, i + 1);
        S.set(x, y, HI[i]); }
      // 테두리: 가죽은 털, 붉은 천은 해진 실밥
      if (y < bot && y > top) { S.set(a, y, red ? HI[3] : FUR[y % 3 === 0 ? 1 : 0]); S.set(b, y, red ? HI[4] : FUR[1]); if (hh(y, 5, seed) < (red ? 0.2 : 0.4)) S.set(a - 1, y, red ? HI[2] : FUR[1]); if (hh(y, 6, seed) < (red ? 0.2 : 0.4)) S.set(b + 1, y, red ? HI[3] : FUR[1]); } }
    // 붉게 칠한 엄니 해골 (거친 붓질)
    const SK = ['..rrrrrrr..', '.rrrrrrrrr.', 'rrr..r..rrr', 'rrr..r..rrr', 'rrrrr.rrrrr', '.rrr...rrr.', '..r.r.r.r..', 'R.........R', 'RR.......RR', '.RR.....RR.', '..RR...RR..'];
    const ox = 5, oy = 8; SK.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; if (ch === 'r' && hh(i, j, seed + 3) < 0.12) return; S.set(ox + i, oy + j, red ? (ch === 'r' ? ((i + j) % 5 === 0 ? '#a89a84' : '#d8cfbc') : '#2a1410') : ch === 'r' ? RD[(i + j) % 5 === 0 ? 1 : 0] : RD[1]); }));
    for (let k = 0; k < 3; k++) { const x = ox + 2 + k * 3, L = 1 + (hh(k, 7, seed) * 3 | 0); for (let j = 0; j < L; j++) S.set(x, oy + 11 + j, red ? (j === L - 1 ? '#8a8070' : '#c8c0b0') : RD[j === L - 1 ? 2 : 1]); } // 흘러내린 물감
    // 밑단 끝에 매단 뼈 구슬 · 송곳니
    for (const [c] of tails) { const x = Math.round(lx(bot) + c * (rx(bot) - lx(bot))), L = Math.max(0, tailLen(c)), y = bot + L; if (y + 3 >= Hc) continue; S.set(x, y + 1, RP[1]); S.set(x, y + 2, BN[0]); S.set(x, y + 3, BN[1]); }
    // 옆에 늘어진 끈 + 깃털
    S.set(R0 + 2, 2, RP[0]); S.set(R0 + 2, 3, RP[1]); S.set(R0 + 2, 4, RP[0]); S.set(R0 + 2, 5, '#c8c0b0'); S.set(R0 + 2, 6, '#8a2a20'); S.set(R0 + 3, 6, '#c8c0b0');
    return (BAN[key] = FP.render(S)); }
  // ---------------------------------------------------------------- 나무 벽 횃불 제거 (3장 부락 방 — 바깥 디자인을 쓰는 방만)
  { const o = enterRoom; enterRoom = function () { const r = o.apply(this, arguments); if (on() && typeof OUT3 !== 'undefined' && OUT3.wide && OUT3.wide()) TORCHES = []; return r; }; }
  return { banner, sandRock, DEL };
})();

;
