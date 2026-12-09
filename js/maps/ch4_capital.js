'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/ch4_capital.js — v4.26 코드 재분류 (옛 core.js, world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ v1.22 STAGE 4 잿빛 왕도 — 성채 그림을 재의 색으로 바꾸고 바닥에 재를 쌓는다
  // 색 바꾸기: 밝기는 지키고 채도를 빼서 따뜻한 잿빛으로. 금빛은 바랜 금으로, 붉은 천·피는 그을린 갈색으로
  function ashPx(r, g, b) {
    const L = r * 0.3 + g * 0.55 + b * 0.15, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx - mn;
    if (sat > 40 && r >= g && g > b + 20 && L > 70) return [Math.min(255, L * 1.05 + 30), Math.min(255, L * 0.92 + 18), L * 0.5 + 4]; // 금 → 바랜 금
    if (sat > 25 && r > g + 20 && r > b + 10) return [L * 1.25 + 14, L * 0.95 + 8, L * 0.75 + 4]; // 붉은 것 → 그을린 갈색
    if (sat > 30 && (r > 200 || g > 200)) return [r, g, b]; // 불빛·룬처럼 빛나는 점은 그대로
    const v = L * 1.12 + 5; return [v + 3, v + 1, v - 3];
  }

  function ashImg(cx, w, h) {
    const im = cx.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const [r, g, b] = ashPx(d[i], d[i + 1], d[i + 2]); d[i] = r; d[i + 1] = g; d[i + 2] = b; }
    cx.putImageData(im, 0, 0);
  }

  function ashify(cv) { const [c, cx] = mkCanvas(cv.width, cv.height); cx.drawImage(cv, 0, 0); ashImg(cx, cv.width, cv.height); return c; }

  const ash4 = (cv, key) => G && G.stage === 4 && !(G.dun && G.dun.forge) ? art('a4_' + key, () => ashify(cv)) : cv;

  // 바닥: 성채를 잿빛으로 → 벽 밑·구석에 재가 쌓이고, 바람결 따라 재 줄무늬, 발자국, 가운데엔 반쯤 묻힌 금빛 왕관 모자이크
  function ashCityFloor(g, R) {
    ashImg(g, W, H);
    if (typeof ROAD4 !== 'undefined') ROAD4.paint(g, R); // v3.20 재에 덮인 옛 가도 (재 더께보다 먼저)
    const A0 = { x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1 }, ph = rand(0, 6), ph2 = rand(0, 6);
    const AL = ['#4a4640', '#5e5952', '#77726a', '#948e84'];
    // 재 더께: 2px 칸 디더, 가장자리와 낮은 주파수 얼룩에서 두껍게
    const CL = cellLayer(A0.x0, A0.y0, A0.x1, A0.y1);
    for (let y = A0.y0; y < A0.y1; y += 2) for (let x = A0.x0; x < A0.x1; x += 2) {
      const e = Math.min(x - A0.x0, A0.x1 - x, (y - A0.y0) * 1.3, A0.y1 - y), edge = Math.max(0, 1 - e / 70);
      const n = 0.5 + 0.28 * Math.sin(x * 0.021 + ph) * Math.cos(y * 0.034 + ph2) + 0.22 * Math.sin((x + y * 1.7) * 0.012 + ph2);
      const drift = Math.max(0, Math.sin(x * 0.006 + y * 0.022 + ph) * 0.5 + 0.1); // 바람 줄무늬
      const lv = clamp(edge * 0.95 + (n - 0.55) * 0.9 + drift * 0.35, 0, 1);
      if (!dith(x >> 1, y >> 1, lv)) continue;
      const k = lv > 0.8 ? 3 : lv > 0.55 ? 2 : lv > 0.3 ? 1 : 0;
      CL.set(x, y, AL[k]);
    }
    CL.flush(g);
    // 가운데 왕관 모자이크 (특별한 방·보스 방 제외, 문 앞 아님) — 금빛 테 + 붉은 보석 자리, 위에 재가 덮인다
    if (R.type === 'boss') { // v2.88 왕관 모자이크는 대관식장(보스 방)에만 · v2.52 재의 제단 방은 낙인을 깔므로 모자이크 없음
      const rx = 64, ry = 40, cx0 = Math.round(CX / 2) * 2, cy0 = Math.round(CY / 2) * 2;
      for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) {
        const q = Math.hypot(x / rx, y / ry); if (q > 1) continue;
        let c = null;
        if (q > 0.9) c = (x + y) % 4 ? '#8a7438' : '#6a5828'; // 바깥 테
        else if (q > 0.84) c = '#2a2620';
        else { // 안쪽 타일 + 왕관 모양
          const u = x / 26, v = y / 20, crown = Math.abs(u) < 1 && v > -0.2 && v < 0.6 || v <= -0.2 && v > -0.9 && (Math.abs(Math.abs(u) - 0.85) < 0.18 || Math.abs(u) < 0.16);
          c = crown ? ((x >> 1) + (y >> 1)) % 3 ? '#b09040' : '#d8b860' : ((x >> 2) + (y >> 2)) % 2 ? '#3a3530' : '#46403a';
          if (crown && Math.abs(u) < 0.2 && v > 0 && v < 0.3) c = '#7a2a20';
        }
        // 재가 절반쯤 덮음
        const cover = 0.5 + 0.35 * Math.sin(x * 0.08 + ph) * Math.cos(y * 0.11 + ph2);
        if (dith((cx0 + x) >> 1, (cy0 + y) >> 1, cover * 0.85)) c = AL[cover > 0.7 ? 2 : 1];
        g.fillStyle = c; g.fillRect(cx0 + x, cy0 + y, 2, 2);
      }
    }
    // 재 위의 발자국 줄 (두어 갈래)
    for (let t = 0; t < 1; t++) { // v3.29 발자국 줄 2 → 1갈래
      let x = rand(A0.x0 + 40, A0.x1 - 40), y = rand(A0.y0 + 30, A0.y1 - 30); const a = rand(0, TAU);
      for (let i = 0; i < 14; i++) { x += Math.cos(a) * 14; y += Math.sin(a) * 9; if (x < A0.x0 + 8 || x > A0.x1 - 8 || y < A0.y0 + 8 || y > A0.y1 - 8) break; if ((typeof decFree === "function" && !decFree(x, y, 6, true))) continue; const s = i % 2 ? 4 : -4;
        g.fillStyle = '#3a3632'; g.fillRect((Math.round(x - Math.sin(a) * s) & ~1), (Math.round(y + Math.cos(a) * s * 0.6) & ~1), 4, 2); }
    }
    // 작은 재 둔덕과 타다 남은 잉걸
    for (let i = 0; i < 26; i++) { /* v3.29 재 둔덕 · 잉걸 빈도 줄임 (40 → 26번 시도) */ const x = Math.round(rand(A0.x0 + 6, A0.x1 - 10) / 2) * 2, y = Math.round(rand(A0.y0 + 6, A0.y1 - 8) / 2) * 2; if (Math.hypot(x - CX, y - CY) < 80 || (typeof decFree === "function" && !decFree(x, y, 6, true))) continue;
      if (window.SCN34) { if (i % 2) continue; const k = i % 5 === 0 ? 'ember' : pick(['m1', 'm1', 'm2', 'm3']); gPaint(g, fromRows(SCN34.ash[k]), SCN34.ashPal, x - 6, y - 6); continue; } // v2.82 재 둔덕 · 잉걸
      if (i % 5 === 0) { g.fillStyle = '#2a1a12'; g.fillRect(x, y, 4, 2); g.fillStyle = '#ff7a30'; g.fillRect(x + 2, y, 2, 2); }
      else { g.fillStyle = '#948e84'; g.fillRect(x, y, 6, 2); g.fillStyle = '#b4aea2'; g.fillRect(x + 2, y - 2, 2, 2); g.fillStyle = '#4a4640'; g.fillRect(x, y + 2, 6, 2); } }
  }

  paintCastle(fg);

  let TORCHES = PILLARS.map(x => ({ x, y: 62 }));

  const titleEmbers = [];


  // 조명/핏자국 레이어
  const [lightC, lg] = mkCanvas(VW, VH);

  let LIGHT_GL = false;
 // v1.78 조명 GL(디더) — 그래픽 카드가 없으면 매우 느려서 기본은 끔, __proto.lightGL로 시험
  let LIGHT_DITH = true;
 // v1.78 디더 빛 도장 (기본) — __proto.lightDith로 끄면 예전 부드러운 그라데이션
  const LIGHTH = (() => { const [c, g] = mkCanvas(VW / 2, VH / 2), [gc, gg] = mkCanvas(VW / 2, VH / 2); return { c, g, gc, gg }; })();
 // v1.17 반 해상도 빛 지도·빛 번짐
  const [decal, dg] = mkCanvas(W, H);

  function splat(x, y, n, col = '110,10,16') {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), r = rand(0, 10) * (i / n + 0.3);
      dg.fillStyle = `rgba(${col},${rand(0.25, 0.55)})`;
      dg.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.6), randi(1, 3), randi(1, 2));
    }
  }

  // ================================================================ v1.23 STAGE 4 왕도 오브젝트 — 2px 칸 · 검은 외곽선 · 왼쪽 위 빛 · 윗면에 재가 쌓임
  const STONE4 = Object.assign({}, STONE, { a: '#bdb7ab', A: '#8e887e', m: '#8e887e', M: '#a8a296' });

  // 윗면 재 더께: 열마다 맨 위 칸부터 1~2칸을 재 색으로, 윗면 안쪽에도 디더로 재
  function ashCap(g, topRows = 0) {
    const H0 = g.length, W0 = g[0].length, SH = 'HhlLdD';
    for (let x = 0; x < W0; x++) { let y = 0; while (y < H0 && (g[y][x] === '.' || g[y][x] === 'k')) y++; if (y >= H0) continue;
      const n = Math.random() < 0.6 ? 2 : 1; for (let j = 0; j < n && y + j < H0; j++) if (SH.includes(g[y + j][x])) g[y + j][x] = j ? 'A' : 'a'; }
    const ph = rand(0, 6); for (let y = 1; y <= topRows; y++) for (let x = 1; x < W0 - 1; x++) { const v = 0.5 + 0.5 * Math.sin(x * 0.45 + ph) * Math.cos(y * 0.6 + ph * 0.7); if ('hlLdD'.includes(g[y][x]) && v > 0.62 && dith(x, y, (v - 0.55) * 2.2)) g[y][x] = v > 0.85 ? 'a' : 'A'; }
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (g[y][x] === 'm') g[y][x] = 'A'; else if (g[y][x] === 'M') g[y][x] = 'a';
    return g;
  }

  // 녹아내린 옛 왕의 동상: 받침 위 망토 두른 왕, 왕관·왕홀, 아래로 흘러내린 자국
  const KING4 = { k: '#0b0a09', h: '#a49e94', l: '#7c766e', d: '#56524c', D: '#3a3732', a: '#c4beb2', A: '#948e84', g: '#c8a850', G: '#8a7034', e: '#2a2622', c: '#24221e' };

  function genMeltKing() {
    const W0 = 19, H0 = 30, g = mkGrid(W0, H0), cx = 9;
    const sh = (x, c0, w) => { const t = (x - (c0 - w)) / (2 * w + 0.001); return t < 0.22 ? 'h' : t < 0.55 ? 'l' : t < 0.82 ? 'd' : 'D'; };
    // 받침
    for (let y = 23; y <= 28; y++) for (let x = 1; x <= 17; x++) g[y][x] = y === 23 ? 'h' : y === 28 ? 'D' : y === 24 ? 'D' : x <= 4 ? 'l' : x >= 14 ? 'D' : 'd';
    for (let x = 3; x <= 15; x += 4) g[26][x] = 'c';
    // 망토(사다리꼴) — 아래로 갈수록 넓고, 끝단이 흘러내림
    for (let y = 8; y <= 22; y++) { const w = Math.round(3 + (y - 8) * 0.3); for (let x = cx - w; x <= cx + w; x++) g[y][x] = sh(x, cx, w); }
    for (let i = 0; i < 6; i++) { const x = randi(cx - 6, cx + 6), L = randi(1, 4); for (let j = 0; j < L; j++) if (g[23 + j]) g[23 + j][x] = j === L - 1 ? 'D' : 'd'; }
    // 어깨 · 팔(가슴에 모은 손)
    for (let x = cx - 4; x <= cx + 4; x++) g[8][x] = x < cx ? 'h' : 'l';
    g[12][cx - 1] = 'h'; g[12][cx] = 'l'; g[13][cx - 1] = 'l'; g[13][cx] = 'd';
    // 머리 (한쪽이 녹아 흘러내림)
    for (let y = 4; y <= 7; y++) for (let x = cx - 2; x <= cx + 2; x++) g[y][x] = x === cx - 2 ? 'h' : x === cx + 2 ? 'D' : x < cx ? 'l' : 'd';
    g[7][cx + 2] = '.'; g[8][cx + 3] = 'd'; g[9][cx + 4] = 'D';
    g[5][cx - 1] = 'e'; g[5][cx + 1] = 'e'; g[7][cx] = 'c';
    // 왕관
    for (let x = cx - 2; x <= cx + 2; x++) { g[3][x] = x === cx + 2 ? 'G' : 'g'; }
    for (const x of [cx - 2, cx, cx + 2]) g[2][x] = 'g'; g[1][cx] = 'g';
    // 왕홀 (오른손)
    for (let y = 6; y <= 20; y++) g[y][cx + 6] = y === 6 ? 'g' : 'G';
    g[5][cx + 6] = 'g'; g[5][cx + 5] = 'G'; g[5][cx + 7] = 'G'; g[4][cx + 6] = 'g';
    for (let y = 13; y <= 14; y++) { g[y][cx + 5] = 'l'; }
    // 금
    let x0 = randi(cx - 2, cx + 2), y0 = 10; for (let i = 0; i < 6; i++) { if ('hldD'.includes(g[y0][x0])) g[y0][x0] = 'c'; x0 += randi(-1, 1); y0++; }
    ashCap(g); return gOutline(g);
  }

  // 떨어져 깨진 종: 옆으로 누운 청동 종, 입구는 오른쪽, 금이 가고 윗면엔 재
  const BELL4 = { k: '#0b0806', h: '#c8a060', l: '#94723e', d: '#64492a', D: '#3e2c18', K: '#140e08', v: '#5e7e6a', V: '#3e5a4c', c: '#1a120a', a: '#c4beb2', A: '#948e84' };

  function genBell(r) {
    const L = Math.max(14, Math.round(r * 1.25)), R0 = Math.max(7, Math.round(r * 0.62)), W0 = L + 5, H0 = Math.round(R0 * 1.5) + 6, g = mkGrid(W0, H0), cy = Math.round(H0 / 2) - 1;
    for (let x = 0; x < L; x++) { const t = x / (L - 1), rad = R0 * (0.5 + 0.5 * Math.pow(t, 1.6)) + (t > 0.9 ? 1 : 0), ry = rad * 0.72;
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const v = (y - (cy - ry)) / (2 * ry); g[y][x + 2] = v < 0.22 ? 'h' : v < 0.55 ? 'l' : v < 0.82 ? 'd' : 'D'; }
      if (x % 5 === 2 && t > 0.15 && t < 0.85) for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) if (g[y][x + 2] !== 'h') g[y][x + 2] = 'D'; // 띠
    }
    // 입구 (오른쪽 끝 안쪽 어둠)
    { const rad = R0 + 1, ry = rad * 0.72; for (let y = Math.ceil(cy - ry + 1); y <= cy + ry - 1; y++) { g[y][L] = 'K'; if (Math.abs(y - cy) < ry - 2) g[y][L - 1] = 'K'; } }
    // 꼭지 고리 (왼쪽)
    for (let y = cy - 2; y <= cy + 2; y++) g[y][1] = y === cy - 2 ? 'h' : 'd'; g[cy - 1][0] = 'l'; g[cy + 1][0] = 'D';
    // 녹청 · 금
    for (let i = 0; i < L * 0.8; i++) { const x = randi(3, L), y = randi(cy - 3, cy + 3); if ('ld'.includes(g[y][x])) g[y][x] = Math.random() < 0.5 ? 'v' : 'V'; }
    let x0 = L - 1, y0 = cy - 2; for (let i = 0; i < L * 0.55; i++) { if (g[y0] && 'hldDvV'.includes(g[y0][x0])) g[y0][x0] = 'c'; x0--; y0 += randi(-1, 1); y0 = clamp(y0, 1, H0 - 2); }
    ashCap(g, 0); return gOutline(g);
  }

  // 재에 묻힌 마차: 판자 짐칸(윗면) + 앞면 바퀴 둘, 짐칸 위로 재가 수북
  // 재가 된 사람들 (서 있는 소품, 2px 칸) — 막은 팔, 무릎 꿇고 비는 이, 아이를 안은 어머니. 'e'는 눈 자리
  const FOLK_PAL = { k: '#0b0a09', h: '#b2ac9e', l: '#8a847a', d: '#625e56', D: '#423f3a', a: '#cdc7ba', A: '#9a948a', e: '#2a2622', c: '#26231f', w: '#c8c2b4' };

  const FOLK_RAW = {
    folkA: ['............', '.....hl.....', '....hlld....', '...hhlldd...', '..hhhhlddd..', '....hledd...', '...hhlldd...', '..hllllllddD', '..hllcllld.D', '..hlllllldd.', '...hlllldd..', '...hlllldd..', '...hllllldd.', '..hllllllld.', '..hll..lldd.', '.hll....ldd.', '.hl......dd.', 'aaAa....AAa.', 'AAAAAaaAAAAA', '............'],
    folkB: ['............', '....hhld....', '...hhlldd...', '...hlledd...', '....hlld....', '...hhhlldd..', '..hhllllddd.', '..hlhhhhldd.', '..hllhhlldd.', '..hllllllddd', '.hhlllcllddd', 'hhllllllllld', 'aaaaaaaAAAAA', 'AAAAAAAAAAAA', '............'],
    folkC: ['............', '.....hld....', '....hlldd...', '....hledd...', '.....hld....', '...hhhlldd..', '..hhwwllddd.', '..hwwwhlddd.', '..hlwwhhddd.', '...hllhhdd..', '...hlllldd..', '...hllcldd..', '..hllllllddd', '..hlllllllld', '.hllllllllld', 'aaaAaaaAAAAA', 'AAAAAAAAAAAA', '............'],
  };

  const FOLK_EYE = { folkA: [5, 5], folkB: [5, 3], folkC: [5, 3] };
 // 외곽선을 둘러도 칸 위치는 같다
  for (const n in FOLK_RAW) PROP_MAPS[n] = [gOutline(fromRows(FOLK_RAW[n])).map(r => r.join('')), FOLK_PAL];

  // 꺼진 가로등: 쇠기둥 + 깨진 등갓, 기둥 아래 재
  PROP_MAPS.ashLamp = [["...kgk....", "..kkGdkkk.", ".ksssssssk", "..kGGggkk.", "...kkkkk..", "..kgggggk.", "..kGDCDgk.", "..kGDcDgk.", "..kGSDDgk.", "..kaagggk.", "...kGdkk..", "...kGdk...", "..kaaggk..", "...kGdk...", "...kGdk...", "..kkGdkk..", ".kaaGGggk.", "kssSSSgggk"], {"k": "#0b0a0e", "a": "#a8a4ae", "G": "#7e7a88", "g": "#5c5866", "d": "#403c4a", "D": "#2a2632", "s": "#c8c2c0", "S": "#8e8884", "c": "#3a2a24", "C": "#6a3a28"}];
 // v2.80 잿빛 왕도 가로등 다시 그림
  Object.assign(PROPS, { folkA: { r: 6, foot: 1, folk: true }, folkB: { r: 7, foot: 1, folk: true }, folkC: { r: 6, foot: 1, folk: true }, ashLamp: { r: 4, foot: 1 } });

  // 왕도 장식: 북쪽 벽 아래 가로등·갑옷, 방 곳곳에 재가 된 사람들 (격전지에선 일부가 매복)
  function decorAsh(r, add, W0, H0) {
    const nx = DOOR.n.x, topY = A.y0 + 18, fight = r.type === 'combat';
    const n = Math.max(1, Math.floor(W0 / 240));
    for (let i = 0; i < n; i++) if (Math.random() < 0.7) { const x = A.x0 + 50 + (i + rand(0.2, 0.8)) * (W0 - 100) / n; if (Math.abs(x - nx) > 70) add(pick(['ashLamp', 'ashLamp', 'royalBanner']), x, topY); /* v2.89 갑옷 장식 → 그을린 왕실 깃대 */ }
    if (r.doors.n != null && Math.random() < 0.4) { add('royalBanner', nx - 46, topY + 4); add('royalBanner', nx + 46, topY + 4); }
    const cnt = r.type === 'boss' ? 0 : r.shape === 'gallery' || r.shape === 'belfry' ? randi(1, 3) : randi(3, 6);
    let ambN = fight ? (Math.random() < 0.25 ? 0 : randi(1, 2)) : 0;
    for (let i = 0, tries = 0; i < cnt && tries < 40; tries++) {
      const x = rand(A.x0 + 40, A.x1 - 40), y = rand(A.y0 + 40, A.y1 - 30); if (Math.hypot(x - CX, y - CY) < 120) continue;
      const nm = pick(['folkA', 'folkA', 'folkB', 'folkC']); if (!add(nm, x, y)) continue;
      i++; const p = r.props[r.props.length - 1]; if (ambN > 0) { p.amb = true; ambN--; }
    }
    if (r.shape === 'sanctum' && Math.random() < 0.6) { const x = CX + rand(-W0 * 0.25, W0 * 0.25), y = CY + rand(-H0 * 0.2, H0 * 0.2); if (add('feastTable', x, y) && Math.random() < 0.7) add('feastChair', x + pick([-40, 40]), y + 6); } // v2.89 연회 식탁 · 의자
    if (Math.random() < 0.5) { const cs = [[A.x0 + 26, A.y0 + 30], [A.x1 - 26, A.y0 + 30]]; for (const c of cs) add('crownBrazier', ...c); } // v2.89 왕관 테 화로
  }

  // 재의 사람들: 매복 조각상이 깨지며 적이 튀어나온다 (재 망자)
  function breakFolk(R, p, spawn) {
    const i = R.props.indexOf(p); if (i < 0) return; R.props.splice(i, 1);
    R.obs = R.obs.filter(b => !(b.t === 'prop' && b.c && b.x === p.x && b.y === p.y)); R.nav = buildNav(R.obs);
    if (G.dun.cur === R) { G.obs = R.obs; G.nav = R.nav; G.navDist = null; }
    debris(p.x, p.y - 14, 14); dust(p.x, p.y - 4, 12); sfx('crunch'); sfx('block', 0.6);
    for (let k = 0; k < 10; k++) G.parts.push({ x: p.x + rand(-6, 6), y: p.y - rand(4, 30), vx: rand(-30, 30), vy: -rand(10, 50), t: rand(0.4, 0.9), c: pick(['#b2ac9e', '#8a847a', '#cdc7ba']), g: 160 });
    if (spawn) { queueSpawn('husk', { x: p.x, y: p.y + 4 }); G.nums.push({ x: p.x, y: p.y - 40, v: STR('maps.ch4_capital.breakFolk.1'), t: 0.9, c: '#ff9a50', s: 1, txt: true }); }
  }

  function updateAmbush(dt) {
    const R = G.dun && G.dun.cur, rs = G.rs; if (!R || !R.props || G.stage !== 4) return;
    const live = rs && rs.state === 'run' && !R.cleared;
    if (!live) return;
    R.ambT = (R.ambT || 0) + dt;
    for (const p of R.props.slice()) { if (!p.amb) continue;
      if (p.wakeT == null) p.wakeT = rand(2, 9);
      p.warn = R.ambT > p.wakeT - 1.1;
      if (R.ambT >= p.wakeT) breakFolk(R, p, true); }
  }

  // 플레이어 공격·투사체가 조각상에 닿으면 부서진다 (매복이었으면 그 자리에서 깨어남)
  function hitFolk(x, y, rad) {
    const R = G && G.dun && G.dun.cur; if (!R || !R.props || G.stage !== 4) return false;
    let hit = false;
    for (const p of R.props.slice()) if (PROPS[p.name].folk && Math.hypot(p.x - x, p.y - 8 - y) < rad * 0.7 + 8) { breakFolk(R, p, p.amb && !R.cleared && G.rs && G.rs.state === 'run'); hit = true; }
    return hit;
  }

  const propCanvas = name => art('prop_' + name, () => gCanvas(fromRows(PROP_MAPS[name][0]), PROP_MAPS[name][1]));
