'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/title.js — v4.26 코드 재분류 (옛 frame.js, title_logo.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ v1.12 타이틀 화면 도트 그림: 잿빛 하늘 · 달 · 성채 · 절벽 위 원정대와 모닥불 (v2.56 잿빛 세계: 사람 없는 잿빛 풍경, 떨어지는 빛 조각만 색을 지님)
  // 2px 칸(384×216). 가만있는 부분은 한 번 그려 두고, 재·불티·창불·모닥불만 매 프레임 칸 단위로 움직인다
  const TS = { cv: null, win: [], ash: [], emb: [] };

  function tsHash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  function genTitleScene() {
    const [c, g] = mkCanvas(VW, VH), W = VW / 2, H = VH / 2, C = (x, y, col) => { g.fillStyle = col; g.fillRect(x * 2, y * 2, 2, 2); };
    // v2.56 하늘: 색을 빼앗긴 잿빛 (위는 먹빛, 지평선 쪽은 옅은 재)
    const SKY = ['#060608', '#0a0a0d', '#0f0f12', '#151518', '#1c1c1f', '#242426', '#2c2c2e', '#353536', '#3e3e3e'];
    for (let y = 0; y < H; y++) { const t = Math.min(SKY.length - 1.001, y / 168 * (SKY.length - 1)), i = Math.floor(t), f = t - i; for (let x = 0; x < W; x++) C(x, y, dith(x, y, f) ? SKY[i + 1] : SKY[i]); }
    // 별 몇 개 (위쪽만)
    for (let i = 0; i < 70; i++) { const x = Math.floor(tsHash(i, 3) * W), y = Math.floor(tsHash(i, 7) * 70); C(x, y, tsHash(i, 9) < 0.2 ? '#c8c8cc' : '#4a4a50'); }
    // 달: 잿빛 원반 + 잿빛 달무리 (v2.56 붉은 기 뺌)
    const mx = 300, my = 48, mr = 30;
    for (let y = -mr - 16; y <= mr + 16; y++) for (let x = -mr - 16; x <= mr + 16; x++) { const d = Math.hypot(x, y); if (d > mr && d < mr + 16 && dith(mx + x, my + y, (1 - (d - mr) / 16) * 0.55)) C(mx + x, my + y, d < mr + 6 ? '#4a4a4c' : '#2e2e32'); }
    for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { const d = Math.hypot(x, y); if (d > mr) continue;
      const n = tsHash((x + 40) >> 2, (y + 40) >> 2) * 0.6 + tsHash((x + 40) >> 1, (y + 40) >> 1) * 0.4, lit = (x * -0.5 + y * -0.7) / mr;
      let col = n > 0.72 ? '#9e9e9c' : n > 0.6 ? '#b2b2ae' : '#cacac4'; if (lit > 0.45 && dith(x + 99, y + 99, (lit - 0.45) * 1.6)) col = n > 0.6 ? '#8e8e8c' : '#a8a8a4'; if (d > mr - 1.4) col = '#88888a'; if (lit < -0.6 && d < mr - 2) col = '#e2e2dc';
      C(mx + x, my + y, col); }
    // 구름 띠 (달 앞은 비움)
    for (const [cy, x0, x1, hh, col] of [[60, 150, 384, 3, '#19191c'], [72, 200, 360, 2, '#242427'], [36, 240, 384, 2, '#141417'], [92, 120, 330, 2, '#2e2e31']]) for (let x = x0; x < x1; x++) { const w = hh + Math.round(Math.sin(x * 0.09 + cy) * 1.4 + Math.sin(x * 0.23) * 0.8); for (let k = 0; k < w; k++) if (Math.hypot(x - mx, cy + k - my) > mr + 1 && dith(x, cy + k, 0.85 - k * 0.15 - (x < x0 + 20 ? (x0 + 20 - x) / 20 : 0))) C(x, cy + k, col); }
    // 먼 산 두 겹 (위 테에 달빛)
    const ridge = (base, amp, seed, col, rim) => { for (let x = 0; x < W; x++) { const h = base - Math.abs(Math.sin(x * 0.031 + seed)) * amp - Math.abs(Math.sin(x * 0.083 + seed * 2)) * amp * 0.45 - tsHash(x >> 2, seed) * 3; for (let y = Math.floor(h); y < H; y++) C(x, y, y === Math.floor(h) ? rim : col); } };
    ridge(150, 26, 1.3, '#1b1b1f', '#38383c'); ridge(166, 16, 4.1, '#131316', '#27272b');
    // 성채 마스크
    const M = Array.from({ length: H }, () => new Uint8Array(W)), R = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && x < W && y >= 0 && y < H) M[y][x] = 1; };
    const cren = (x0, x1, y) => { for (let x = x0; x <= x1; x++) if (((x - x0) >> 1) % 2 === 0) { M[y][x] = 1; M[y - 1][x] = 1; } };
    const cone = (x0, x1, y0, apex) => { const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2 + 1; for (let y = apex; y <= y0; y++) { const k = (y - apex) / (y0 - apex), w = Math.round(hw * k); for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) M[y][x] = 1; } M[apex - 1][Math.round(cx)] = 1; M[apex - 2][Math.round(cx)] = 1; };
    for (let x = 236; x <= 364; x++) { const top = Math.round(146 + ((x - 300) / 64) ** 2 * 16 + tsHash(x >> 1, 5) * 2); R(x, top, x, 175); } // 바위 언덕
    R(256, 116, 344, 150); cren(256, 344, 115); // 성벽
    R(284, 74, 316, 150); cren(284, 316, 73); // 본성
    R(260, 92, 272, 150); cone(259, 273, 91, 76); // 왼쪽 큰 탑
    R(246, 110, 254, 150); cone(245, 255, 109, 98); // 왼쪽 작은 탑
    R(330, 96, 342, 150); for (let x = 330; x <= 342; x++) { const j = Math.round(Math.abs(Math.sin(x * 1.7)) * 5); for (let y = 96 - j; y < 96; y++) M[y][x] = 1; } // 오른쪽 무너진 탑
    R(348, 112, 356, 150); cone(347, 357, 111, 100); // 오른쪽 작은 탑
    // 성채 칠하기: 몸은 아주 어둡게, 위·달쪽 테두리에 달빛, 벽돌결 디더
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!M[y][x]) continue;
      const up = y > 0 && !M[y - 1][x], side = (x < W - 1 && !M[y][x + 1] && x < mx) || (x > 0 && !M[y][x - 1] && x > mx);
      let col = '#0e0e10'; if ((y % 4 === 0 || ((x + (y >> 2) * 3) % 8 === 0)) && dith(x, y, 0.5)) col = '#151517';
      if (side) col = '#28282c'; if (up) col = '#46464a'; C(x, y, col); }
    // 성문 (붉은 빛) · 걸린 찢어진 깃발
    for (let y = 136; y <= 150; y++) for (let x = 294; x <= 306; x++) { const ar = y < 140 ? Math.hypot(x - 300, (y - 140) * 1.4) <= 6.5 : true; if (ar) C(x, y, y > 146 ? '#2c2c2e' : dith(x, y, (y - 136) / 14) ? '#1e1e20' : '#0a0a0c'); }
    for (const bx of [288, 309]) for (let y = 78; y < 98; y++) for (let x = bx; x < bx + 4; x++) { if (y > 92 && (x + y) % 3 === 0) continue; C(x, y, x === bx ? '#4a4a4e' : y === 78 ? '#6a6a6a' : '#333336'); }
    TS.win = [[264, 100], [268, 112], [288, 86], [296, 92], [304, 86], [312, 98], [290, 110], [310, 112], [334, 104], [250, 118], [352, 120], [300, 104]];
    // 앞 절벽: 원정대가 선 바위 턱 (왼쪽 글자 쪽으로 갈수록 낮아짐)
    const ledgeTop = x => Math.round(178 + Math.max(0, (220 - x) / 220) ** 1.5 * 22 + Math.sin(x * 0.11) * 1.2 + Math.sin(x * 0.037) * 1.5 + (x > 330 ? (x - 330) * 0.25 : 0)); // 한 줄로 이어진 능선 (v1.12: 왼쪽 계단처럼 끊기던 것 수정)
    TS.ledge = ledgeTop;
    for (let x = 0; x < W; x++) { const t = ledgeTop(x); for (let y = t; y < H; y++) { const d = y - t, n = tsHash(x >> 1, y >> 1);
      let col = d === 0 ? '#5e5e62' : d < 2 ? '#424246' : n < 0.18 ? '#101012' : (x + y * 2) % 13 === 0 ? '#1a1a1d' : d < 8 ? '#2b2b2f' : '#202023';
      if (d > 2 && ((x * 3 + y) % 29 === 0 || (x - y * 2 + 300) % 31 === 0)) col = '#101012'; // 바위 틈
      C(x, y, col); }
      if (x > 150 && tsHash(x, 1) < 0.35) { C(x, t - 1, '#36363a'); if (tsHash(x, 2) < 0.4) C(x, t - 2, '#4e4e50'); } } // 마른 풀
    // 죽은 나무 실루엣 (오른쪽 끝) · 꽂힌 깃대
    { const tx = 372, tb = ledgeTop(372); for (let y = tb - 34; y < tb; y++) C(tx, y, '#0e0e10'), C(tx + 1, y, '#0e0e10'); for (const [x0, y0, dx, n] of [[tx, tb - 24, -1, 9], [tx + 1, tb - 30, 1, 8], [tx, tb - 16, -1, 6], [tx + 1, tb - 12, 1, 5]]) for (let i = 0; i < n; i++) C(x0 + dx * i, y0 - (i >> 1), '#0e0e10'); }
    { const fx = 212, fb = ledgeTop(212); for (let y = fb - 30; y < fb; y++) C(fx, y, '#3a3836'); for (let y = fb - 30; y < fb - 18; y++) for (let x = fx + 1; x < fx + 9; x++) { if (y > fb - 21 && (x + y) % 3 === 0) continue; C(x, y, x === fx + 1 ? '#8a8a88' : y === fb - 30 ? '#a8a8a4' : '#626264'); } C(fx + 4, fb - 25, '#a8a8a4'); C(fx + 5, fb - 25, '#a8a8a4'); C(fx + 4, fb - 24, '#a8a8a4'); }
    return c;
  }

  // 원정대: 모닥불을 가운데 두고 성채를 바라봄 (스프라이트는 게임 그대로, 무기도 같은 도트)
  Object.assign(MAPS, {"knightBack": ["....krrk....", "...krrrrk...", "...kkkkkkk..", "..kwllllllk.", "..klllllmmk.", "..klllllmmk.", "..klmmmmmdk.", "..kkkkkkkk..", ".kRkRrrrRk..", "kRRkRrrrRk..", "kRRkRrRrRk..", "kRkkdkkdk...", ".k.kdk.kdk..", "...kkk.kkk.."], "priestBack": ["......kk..kk......", ".....kEEkkEEk.....", ".....kEEkkEEk.....", ".....kEEkkEEk.....", "......kEkkEk......", "......kWWWWk......", ".....kWwwwwWk.....", ".....kWwwwwWk.....", ".....kWwwwwWk.....", ".....kWWwwWWk.....", "......kkWWkkk.....", ".....kwwwwwwwk....", "....kwwwkkwwwk....", "....kwwkEEkwwk....", "....kWwkFEkwWk....", ".....kWwkkwWk.....", ".....kdk..kdk.....", ",....kkk..kkk....,"], "mageBack": ["........kk........", ".......kHHk.......", "..kkk.kHhHk..kkk..", "..kEEkkHhhHkkEEk..", "..kEEkHhhhhHkEEk..", "...kkkkkkkkkkkk...", ".....kEFFFFEk.....", ".....kEEEEEEk.....", ".....krrrrrrk.....", "....krrkEEkrrk....", "....krkEFEEkrk....", "....kRkEEFEkRk....", ".....kkWWWWkk.....", ",....kkkkkkkk....,"], "rangerBack": ["......k...k.......", ".....kEk.kEk......", ".....kEEkkEEk.....", ".....kHhhhhk......", "....kHhhhhhhk.....", "....kHhhhhhhk.....", "....kHhhhhhhk.....", "....kHhhhhhhkk....", ".....kkhhhhhk.....", "....khhhhhhhk.....", "...krkhhkEkk......", "....kkhHkEkk......", "....kkllkEkk......", ".....kmkkEEk......", ".....kdk.kFk......", ",....kkk.kkk.....,"], "gunnerBack": ["......k....k......", ".....kEk..kEk.....", ".....kEEkkEEk.....", ".....kkkkkkkk.....", "....kHHHHHHHHk....", "...kHHhhhhhhHHk...", "....kkkkkkkkkk....", ".....kEFFFFEk.....", ".....kEEEEEEkk....", "....kccccccccck...", "...kcccccccccck...", "...kccckEEkccck...", "....kckEFFEkck....", "....kckEEEEkk.....", ".....kdkWWkdk.....", ",....kkkkkkkk....,"]});
 // v1.40 타이틀 영웅 뒷모습: 얼굴·앞장식 대신 투구 뒤·두건·머리털·망토, 귀 안쪽은 털색 · v1.41 꼬리는 엉덩이 가운데
  const TS_CROWN = ["............k4k............", ".....k.....k445k.....k.....", "....k1k....k556k....k7k....", "...k112k...k666k...k778k...", "...k223k....kak....k889k...", "...k333k...kaaAk...k999k...", "....kak...kaaaAAk...kak....", "...kaaAk.kkaaaAAkk.kaaAk...", "..kaaaAAkAkaaaAAkAkaaaAAk..", "..kaaaAAAAAaaaAAAAAaaaAAk..", "..kaaaAAAAAAaaAAAAAAaaAAk..", ".kaaaaaaaaaaaaaaaaaaaaaaak.", ".kAdAwAdAdAdAwAdAdAdAwAdAk.", ".kAAAAAAAAAAAAAAAAAAAAAAAk.", ".kdddddddddddddddddddddddk.", "..kkkkkkkkkkkkkkkkkkkkkkk..", "..........................."];
 // v2.56 재의 왕관 도트 (타이틀 로고, 1~3 초록 · 4~6 파랑 · 7~9 빨강)
  const TS_GEMS = [[5, 3, '122,216,74', 0, '#7ad84a'], [13, 2, '74,140,255', 2, '#4a8cff'], [21, 3, '224,64,48', 4, '#e04030']];

  const TS_HEROES = [['knight', 484, -2.25], ['priest', 516, -2.0], ['mage', 598, -1.4], ['ranger', 628, 1.9], ['gunner', 660, -0.25]];
 // x는 px
  var drawTitleScene; // v4.27 옛 본문 삭제 (22줄) — 지금 쓰는 본체는 js/ui/title.js 에 있음

  // v3.21 좌우 벽은 캐릭터를 가림: 바닥 그림(floor)의 좌우 벽 띠를 캐릭터 위에 한 번 더 그림 (초원 · 시작 장소 · 대장간 · 유적 · 도박장 · 실험실 · 기록 보관소처럼 따로 그리는 방은 제외 · 옆문 자리는 비움)
  // v3.25 주인공 집중 조명 (어두운 실내 전부: 용의 유적 · 갱도 · 교단 본거지 · 은신처/도박장 · 실험실 · 기록 보관소 · 대장간 · 예배당): 발밑 바닥에 넓고 옅게 깔리는 빛 웅덩이 — 바닥 층에서 그려 캐릭터 위를 덮지 않음 · 2px 칸 · 월드에 고정된 4×4 망점으로 3단계
  const SPOT = { r: 76, ry: 0.62, al: [0, 0.68, 0.8, 0.92], c: [1.0, 0.93, 0.8] };
 let spotCv = null;
 // v3.25 소프트 라이트로 깔기: 0.5 = 그대로 · 높을수록 밝게 · 새까만 곳(바깥 어둠 · 외곽선)은 밝아지지 않음
  const SPOT_CV = {};
 // v4.11 디더 위치(4×4)마다 한 번만 그려 두고 재사용 (매 프레임 칸마다 다시 계산하던 것)
  function spotPool() { const P = G.player; if (!P || P.dead) return;
    const R = SPOT.r, RY = Math.round(R * SPOT.ry), w = R * 2 + 1, h = RY * 2 + 1, cx = Math.round(P.x / 2), cy = Math.round(P.y / 2), key = ((cy & 3) << 2) | (cx & 3);
    let cv = SPOT_CV[key];
    if (!cv) { [cv] = mkCanvas(w, h); const gg = cv.getContext('2d'), im = gg.createImageData(w, h), d = im.data, [cr, cg, cb] = SPOT.c, B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (i - R) / R, dy = (j - RY) / RY, q = Math.sqrt(dx * dx + dy * dy), k = (j * w + i) * 4;
        if (q >= 1) { d[k + 3] = 0; continue; } const f = Math.pow(1 - q, 1.25) * 3, t = (B4[(cy + j) & 3][(cx + i) & 3] + 0.5) / 16, lv = Math.min(3, Math.floor(f + t)), a = SPOT.al[lv];
        if (!lv) { d[k + 3] = 0; continue; } d[k] = 255 * (0.5 + (a - 0.5) * cr); d[k + 1] = 255 * (0.5 + (a - 0.5) * cg); d[k + 2] = 255 * (0.5 + (a - 0.5) * cb); d[k + 3] = 255; }
      gg.putImageData(im, 0, 0); SPOT_CV[key] = cv; }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(cv, (cx - R) * 2, (cy - RY) * 2, w * 2, h * 2); ctx.restore(); }

  const indoorDark = () => { const D = G && G.dun, R = D && D.cur; if (!R) return false; return !!(D.forge || D.den || D.lab || D.ruin || ['den', 'lab', 'archive', 'forge', 'ruin', 'chapel'].includes(R.type) || (typeof RUIN !== 'undefined' && RUIN.on()) || (typeof DEN !== 'undefined' && DEN.on && DEN.on())); };

  const SKSHAKE = { t: 0, max: 0.3, n: 0, dx: 0, dy: 0, last: 0 };

  function skShake(n, ang) { const A = Math.min(10, n * 0.7); if (A < SKSHAKE.n * (SKSHAKE.t / SKSHAKE.max)) return; SKSHAKE.n = A; SKSHAKE.max = 0.18 + A * 0.02; SKSHAKE.t = SKSHAKE.max; SKSHAKE.dx = ang == null ? 0 : Math.cos(ang); SKSHAKE.dy = ang == null ? 1 : Math.sin(ang); }
 // v3.25 화면 흔들림은 v1.07부터 꺼 두었음 — 기사 레전더리 기술(별의 서약 · 처형)에서만 켬
  function sideClip(fn) { // v3.25 2~4장 방: 캐릭터 · 적 · 시체를 좌우 벽 안쪽(옆문 자리는 열어 둠)으로만 그림
    const D = G && G.dun, R = D && D.cur; if (R && R.type === 'home' && typeof HOME !== 'undefined' && HOME.side) { const [x0, x1] = HOME.side(R); ctx.save(); ctx.beginPath(); ctx.rect(x0, A.y0 - 600, x1 - x0, A.y1 - A.y0 + 1200); ctx.clip(); try { return fn(); } finally { ctx.restore(); } } /* v3.97 시작 장소: 좌우 벽 밖으로 나온 무기 · 몸은 벽에 가려짐 */
    if (!R || G.stage === 1 || D.forge || D.home || D.ruin || D.den || D.lab || ['home', 'archive', 'lab', 'den', 'forge', 'ruin'].includes(R.type)) return fn();
    ctx.save(); ctx.beginPath(); ctx.rect(A.x0, A.y0 - 600, A.x1 - A.x0, A.y1 - A.y0 + 1200);
    for (const d of ['w', 'e']) if (R.doors && R.doors[d] != null && !(typeof hiddenDoor === 'function' && hiddenDoor(R, d))) { const p = DOOR[d].y; ctx.rect(d === 'w' ? A.x0 - 120 : A.x1, p - 30, 120, 60); }
    ctx.clip(); try { return fn(); } finally { ctx.restore(); } }

  function drawSideWalls() {
    const D = G && G.dun, R = D && D.cur; if (!R || G.stage === 1 || D.forge || D.home || D.ruin || D.den || D.lab || ['home', 'archive', 'lab', 'den', 'forge', 'ruin'].includes(R.type)) return;
    const y0 = Math.max(0, A.y0), y1 = Math.min(H, A.y1 + 40), WW = 64;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    for (const [xa, xb, d] of [[Math.max(0, A.x0 - WW), A.x0, 'w'], [A.x1, Math.min(W, A.x1 + WW), 'e']]) {
      if (xb <= xa) continue; let ys = [[y0, y1]];
      if (R.doors && R.doors[d] != null && !(typeof hiddenDoor === 'function' && hiddenDoor(R, d))) { const p = DOOR[d].y; ys = [[y0, p - 30], [p + 30, y1]]; } // 옆문 자리는 비워 문으로 드나들 때 몸이 잘리지 않게
      for (const [a, b] of ys) if (b > a) ctx.drawImage(floor, xa, a, xb - xa, b - a, xa, a, xb - xa, b - a); }
    ctx.restore(); }

  function render() {
    { const hide = BUB_RECTS.some(r => mouse.x >= r[0] && mouse.x < r[0] + r[2] && mouse.y >= r[1] && mouse.y < r[1] + r[3]); // v3.18 말주머니가 마우스 커서보다 위로 보이게: 그 위에선 커서를 숨김
      cv.classList.toggle('noCur', hide); BUB_RECTS.length = 0; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
    if (!G) { drawTitleScene(); ctx.restore(); return; } // v1.12 타이틀 도트 그림
    let sx = 0, sy = 0;
    // v1.07: 화면 흔들림 전부 끔 (사용자 결정 — 액션할 때 화면이 흔들리거나 움직이지 않게). shake 값은 계산만 남음
    // v1.05: 타격 줌(화면 전체 비정수 배율)은 도트 격자를 깨서 끔 — 흔들림·히트스톱으로 손맛
    { const S = SKSHAKE, now = performance.now() / 1000; if (S.t > 0) { S.t -= Math.min(0.05, now - (S.last || now)); const k = Math.max(0, S.t / S.max), A = S.n * k * k; if (S.t > S.max - 0.05) { sx = S.dx * A; sy = S.dy * A; } else { sx = (Math.random() * 2 - 1) * A; sy = (Math.random() * 2 - 1) * A * 0.7; } } S.last = now; } // v3.25 기사 레전더리 기술 화면 흔들림 (2px 칸)
    camSnap(); ctx.translate(-CAMX + snap2(sx), -CAMY + snap2(sy)); // v1.05: 카메라·흔들림도 2px 단위 (v1.06 플레이어 기준)
    wtextDefer = !!G; WTEXT.length = 0;
    ctx.drawImage(G && G.stage === 1 && !(G.dun && (G.dun.forge || G.dun.home)) ? floorM : floor, 0, 0);
    ctx.drawImage(decal, 0, 0);
    if (G && G.dun) drawRoomBack();
    if (!G || STG().torches) drawTorches();
    if (!G) {
      ctx.restore();
      ctx.fillStyle = 'rgba(4,3,10,.5)'; ctx.fillRect(0, 0, VW, VH);
      if (Math.random() < 0.5) titleEmbers.push({ x: rand(0, VW), y: VH + 4, vx: rand(-8, 8), vy: -rand(14, 34), t: rand(5, 10), c: pick(['#ff8a2a', '#c0303a', '#ffd060']) });
      for (const e of titleEmbers) { e.x += (e.vx + Math.sin(time + e.y * 0.03) * 8) / 60; e.y += e.vy / 60; e.t -= 1 / 60; ctx.fillStyle = e.c; ctx.globalAlpha = Math.min(1, e.t / 2); ctx.fillRect(Math.round(e.x), Math.round(e.y), 1, 1); }
      ctx.globalAlpha = 1;
      for (let i = titleEmbers.length - 1; i >= 0; i--) if (titleEmbers[i].t <= 0 || titleEmbers[i].y < -4) titleEmbers.splice(i, 1);
      return;
    }
    if (G.bonfire && !(G.dun && G.dun.cur && G.dun.cur.type === 'rest')) drawBonfire(G.bonfire);
    drawMeteorMark(); drawMeteorAim();
    { const dz = DITHER_ON; DITHER_ON = false; for (const t of G.tele) if (!t.mark) drawTele(t); DITHER_ON = dz; } // v1.79 공격 예고는 잘 보이게 디더 제외
    // 보스 전조(경고)는 보스·캐릭터 그래픽 아래에 (v0.74)
    drawSqueeze(); drawRiteGround(); TRUTH.ground(); DEN.ground(); RUIN.ground(); if (indoorDark() && !RUIN.on()) spotPool(); /* 유적 · 갱도 · 교단 본거지는 RUIN.ground 안에서 */ // v2.40 관중 제거 · 3단계 좁아지는 방책 (바깥 어둠만 — 말뚝은 sqzEnts에서 깊이 정렬)
    drawSoupFloor(); drawSmokeFloor(); drawPenance(); drawGearGround();
    { const dz = DITHER_ON; DITHER_ON = false; for (const t of G.tele) { if (t.mark) drawTele(t); drawTeleGlow(t); } DITHER_ON = dz; } // v0.79: 모든 몬스터의 예고는 캐릭터·몬스터 그래픽 아래에
    drawBuffBatch(); // v2.50 바닥 강화 고리 한 장으로
    const ents = G.enemies.filter(e => !e.dead).map(e => ({ y: e.type === 'crow' && (e.z || 0) > 8 ? e.y + 4000 : e.y, d: e.type === 'crow' && (e.z || 0) > 8 ? () => drawEnemyShk(e) : () => sideClip(() => drawEnemyShk(e)) })); // v3.19 날고 있는 까마귀 · 나방은 벽 · 울타리 · 기둥보다 위에 그림 (밑으로 지나가 보이던 문제)
    if (G.corpses) for (const c of G.corpses) ents.push({ y: c.e.y, d: () => sideClip(() => drawCorpse(c)) });
    ents.push({ y: G.player.y, d: drawPlayer });
    roomEnts(ents); gearEnts(ents); forgeEnts(ents); CA.ents(ents); END.ents(ents); sqzEnts(ents); TRUTH.ents(ents); DEN.ents(ents); BM.ents(ents); /* v4.86 암거래상 */ if (typeof PETS !== 'undefined') PETS.ents(ents); /* v4.95 저주 유물 펫 */ BDC.ents(ents); if (typeof HABIULT !== 'undefined') HABIULT.ents(ents); if (typeof CASING !== 'undefined') CASING.ents(ents); // v2.57 크루가쉬 방책 말뚝도 깊이 정렬
    for (const f of G.fx) if (f.kind === 'rockspike') ents.push({ y: f.y, d: () => drawFx(f) }); // 솟는 바위는 깊이 정렬
    if (TOUCH.on && TOUCH.lock && !TOUCH.lock.dead && G.enemies.includes(TOUCH.lock) && mouse.active <= 0) { const L = TOUCH.lock; ents.push({ y: L.y - 0.5, d: () => drawAimMark(L) }); } // v2.25 모바일 조준 표시
    { const ES = ents.sort((a, b) => a.y - b.y); ES.forEach(o => o.d === drawPlayer ? sideClip(drawPlayer) : o.d()); for (const l of G.loot) drawLoot(l); /* v2.80 보상은 늘 맨 위 층 (상자 · 소품 · 캐릭터에 가려지지 않게) */ BUFF_BATCH = false; G._occ = null; drawEvOutline(); drawGateArrows(); drawWeakTop(); G._wt = ctx.getTransform();
      if (G.player.counterT > 0 || grayRoom(G.dun && G.dun.cur)) { const i = ES.findIndex(o => o.d === drawPlayer), py = G.player.y; G._occ = i < 0 ? [] : ES.slice(i + 1).filter(o => o.y < py + 140); } } // v2.28 반격 흑백: 캐릭터를 가리는 앞쪽 물체
    if (FRONT_ON && G.stage === 1 && !(G.dun && (G.dun.forge || G.dun.home))) ctx.drawImage(frontM, 0, 0); // 아래쪽 울타리·나무를 캐릭터 앞에
    // v3.25 좌우 벽 가림은 sideClip(캐릭터 · 적 · 시체를 벽 안쪽으로 잘라 그림)으로 대체 — 예전 drawSideWalls는 바닥 그림을 벽 띠에 다시 덮어 옆문 · 문 기둥 · 바닥 효과까지 지웠음
    enemySays(); TRUTH.top(); BDC.top(); // v2.58 · v3.18 머리 위 뼈주사위
    drawGearTop();
    drawWproj(); // v2.05
    drawHarp(); // v2.19 작살은 캐릭터 위에
    if (G.dropHold > 0.08 && G.player) { const P = G.player, k = Math.min(1, G.dropHold / 0.7), x = snap2(P.x - 12), y = snap2(P.y - 40); // v2.19 F 홀드 버리기 게이지
      ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 2, y - 2, 28, 6); ctx.fillStyle = '#3a2f40'; ctx.fillRect(x, y, 24, 2); ctx.fillStyle = '#d02030'; ctx.fillRect(x, y, Math.round(24 * k / 2) * 2, 2);
      ctx.font = '8px Galmuri7'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#000'; fillTextW(STR('ui.title.render.1'), x + 13, y - 4); ctx.fillStyle = '#ff9a8a'; fillTextW(STR('ui.title.render.2'), x + 12, y - 5); }
    for (const d of G.drops) drawDrop(d);
    for (const f of G.fx) if (f.kind !== 'rockspike' && f.zY == null) drawFx(f); // v3.22 zY 붙은 기술 효과는 깊이 정렬로 그림 (SKD)
    for (const pr of G.proj) drawProj(pr);
    BDC.air(); // v3.18 칼날카드
    for (const pr of G.mproj) drawMProj(pr);
    drawMeteorRock(); drawAimLine();
    for (const p of G.parts) { if (p.zY != null) continue; ctx.globalAlpha = Math.min(1, p.t * 3); ctx.fillStyle = p.c; ctx.fillRect(snap2(p.x), snap2(p.y), 2, 2); } // 2px 칸
    ctx.globalAlpha = 1;
    if (G.dun) ambBack(); // v1.55
    // v1.86 안개 제거 (7%로 옅어 거의 안 보이고, 도트 규칙의 예외였음)
    ctx.globalAlpha = 1;
    { const t0 = PERF.on ? performance.now() : 0; renderLighting(); if (PERF.on) PERF.li += performance.now() - t0; }
    if (moonOn() && MOON.shafts) moonShafts(); // v3.19 달빛 줄기 (비스듬한 띠, 디더)
    drawEProjs(); // 적 투사체는 어둠 위에 그려 항상 또렷하게
    drawOrcWorld();
    if (G.dun) drawFireflies();
    if (G.dun) ambFront(); // v1.55
    drawTelePillar(); drawExitPillar(); CA.top(); END.top();
    drawTreasureBeam(G.dun && G.dun.cur);
    drawVortex();
    { const P = G.player, RC = G.dun && G.dun.cur, gk = grayRoom(RC) ? HUE_GRAY : 0, ck = P && P.counterT > 0 && !P.dead ? Math.min(1, ((P.counterMax || COUNTER_T) - P.counterT) / 0.15, P.counterT / 0.35) : 0;
      if (P && !P.dead && (ck > 0 || gk > 0)) { // v2.28 역습 + v2.34 잿빛 방 — v2.35: 화면을 복사하지 않고 「회색 막(나 모양만 뚫림)」을 채도 합성으로 한 번 덮음 (가벼움)
      const k = ck, WT = ctx.getTransform();
      if (!CNT_COL) { CNT_COL = document.createElement('canvas'); CNT_MK = document.createElement('canvas'); CNT_OC = document.createElement('canvas'); }
      if (CNT_COL.width !== cv.width || CNT_COL.height !== cv.height) { for (const c of [CNT_COL, CNT_MK, CNT_OC]) { c.width = cv.width; c.height = cv.height; } }
      const gl = CNT_COL.getContext('2d'), mk = CNT_MK.getContext('2d'), oc = CNT_OC.getContext('2d');
      const PB = 72, bx = Math.max(0, Math.floor(WT.a * P.x + WT.e - PB)), by = Math.max(0, Math.floor(WT.d * (P.y - 16) + WT.f - PB)), bw = Math.min(cv.width - bx, PB * 2), bh = Math.min(cv.height - by, PB * 2);
      const hole = (k > 0.5 || gk > 0) && bw > 0 && bh > 0;
      if (hole) { // 나 모양 − 앞을 가리는 물체 = 컬러로 남길 자리
        for (const g of [mk, oc]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(bx, by, bw, bh); g.setTransform(WT); }
        const main = ctx, wt0 = WTEXT.length, np = G.parts.length;
        try { ctx = mk; sideClip(drawPlayer); ctx = oc; drawBubble.mute = true; try { for (const o of G._occ || []) o.d(); } finally { drawBubble.mute = false; } if (FRONT_ON && G.stage === 1 && !(G.dun && (G.dun.forge || G.dun.home))) oc.drawImage(frontM, 0, 0); }
        finally { ctx = main; WTEXT.length = wt0; G.parts.length = Math.min(G.parts.length, np); }
        mk.setTransform(1, 0, 0, 1, 0, 0); mk.globalCompositeOperation = 'destination-out'; mk.drawImage(CNT_OC, bx, by, bw, bh, bx, by, bw, bh); mk.globalCompositeOperation = 'source-over';
      }
      gl.setTransform(1, 0, 0, 1, 0, 0); gl.globalCompositeOperation = 'source-over'; gl.globalAlpha = 1; gl.fillStyle = '#808080'; gl.fillRect(0, 0, cv.width, cv.height);
      if (hole) { gl.globalCompositeOperation = 'destination-out'; gl.drawImage(CNT_MK, bx, by, bw, bh, bx, by, bw, bh); gl.globalCompositeOperation = 'source-over'; }
      const W = G.paintW && G.paintW.R === RC ? G.paintW : null, wr = W ? Math.pow(W.t / 1.3, 0.8) * 1100 : 0;
      if (gk > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (W) { ctx.beginPath(); ctx.rect(0, 0, cv.width, cv.height); ctx.arc(WT.a * W.x + WT.e, WT.d * W.y + WT.f, wr * WT.a, 0, TAU); ctx.clip('evenodd'); } ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = gk; ctx.drawImage(CNT_COL, 0, 0); ctx.restore(); }
      if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = k; if (k > 0.5) ctx.drawImage(CNT_COL, 0, 0); else { ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cv.width, cv.height); } ctx.restore(); }
      if (W) { const H = HUES[RC.hue], f = 1 - W.t / 1.3; ctx.save(); ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = H.c; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W.x, W.y, wr, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.25 * f; ctx.lineWidth = 16; ctx.stroke(); ctx.restore(); }
      if (k > 0.5) { // 역습: 내 이펙트도 컬러로 다시
        { const np = G.parts.length; drawGearGround(); G.parts.length = Math.min(G.parts.length, np); }
        drawWproj(); drawHarp(); for (const f of G.fx) if (!f.en) drawFx(f); for (const pr of G.proj) drawProj(pr); for (const pr of G.mproj) drawMProj(pr); drawAimLine(); for (const q of G.parts) if (!q.en) { ctx.globalAlpha = Math.min(1, q.t * 3); ctx.fillStyle = q.c; ctx.fillRect(snap2(q.x), snap2(q.y), 2, 2); } ctx.globalAlpha = 1; }
      for (const l of G.loot) if (l.type === 'hue') drawLoot(l); // 빛 조각은 늘 제 색으로
      TRUTH.slimeColor(); // v2.70 문 기둥 점액도 늘 제 색으로 (잿빛 방에서도 보이게)
    } }
    { const t0 = PERF.on ? performance.now() : 0; pixelPass(); if (PERF.on) PERF.pp += performance.now() - t0; } // v1.05 화면 도트화 (글자·프롬프트·숫자는 이 뒤)
    engDraw(); // v2.41
    flushBubbles(); // v3.20 말주머니는 조명 · 어둠 · 잿빛 · 도트화 뒤에 — 주변 환경과 상관없이 또렷하게 (v1.10 모든 물체 위)
    drawPrompt();
    for (const n of G.nums) { if (n.v == null || /NaN|undefined|Infinity|null|object|function|=>|\$\{|\d[eE][+-]/.test(String(n.v))) continue; /* v2.38 잘못된 값은 그리지 않음 */ if (!n.txt && (typeof n.v === 'number' || /^[+\-]?\d+(\.\d+)?$/.test(String(n.v)))) { const rv = Math.round(Number(n.v)); if (!rv) continue; n.v = String(rv); } /* v3.83 숫자는 소수점 없이 정수로, 0은 표기하지 않음 */ ctx.globalAlpha = Math.min(1, n.t * 3); if (n.txt || (typeof n.v === 'string' && /[^0-9+\-]/.test(n.v))) { /* v2.33 글자(흘려냄·반격! 등)는 숫자 글꼴로 안 그려져 보이지 않던 문제 → 글자로, 외곽선 */ const big = (n.s || 1) >= 2, x = Math.round(n.x), y = Math.round(n.y) - (n.pop > 0 ? 2 : 0); ctx.font = big ? '11px Galmuri11' : '9px Galmuri9'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(n.v, x + dx, y + dy); ctx.fillStyle = n.c; ctx.fillText(n.v, x, y); } else { const nv = typeof n.v === 'number' ? (isFinite(n.v) ? String(Math.round(n.v)) : '') : String(n.v).replace(/(\d)\.\d+/g, '$1'); /* v2.38 소수·무한대가 0000…으로 그려지던 문제 */ if (nv) drawNumber(nv, n.x, n.y - (n.pop > 0 ? 2 : 0), n.pop > 0 ? '#ffffff' : n.c, n.s + (n.pop > 0 ? 1 : 0)); } }
    ctx.globalAlpha = 1;
    ctx.restore();

    // ---- 여기부터 화면 좌표
    drawVortexVignette(); drawRiteVignette();
    if (!(G.dun && G.dun.lab)) for (const a of G.ash) { ctx.fillStyle = `rgba(${STG().ash},${a.ff != null ? a.a * (0.35 + 0.65 * Math.max(0, Math.sin(time * 2.2 + a.ff))) : a.a})`; ctx.fillRect(snap2(a.x), snap2(a.y), 2, 2); } // 재도 2px 칸 (모든 챕터)
    drawOffscreen();
    let danger = 0;
    if (!G.player.dead) for (const t of G.tele) if (t.shape !== 'spawn' && t.owner !== null && inShape(t, G.player.x, G.player.y, G.player.r)) danger = Math.max(danger, t.t / t.dur);
    if (danger > 0.35) {
      const k = (danger - 0.35) / 0.65, vg = dRadial(ctx, VW / 2, VH / 2, 180, VW / 2, VH / 2, 470);
      vg.addColorStop(0, 'rgba(160,0,0,0)'); vg.addColorStop(1, `rgba(200,10,20,${(0.25 + 0.3 * k) * (0.7 + 0.3 * Math.sin(time * 30))})`);
      ctx.fillStyle = vg.p(ctx, 0, 0, VW, VH); ctx.fillRect(0, 0, VW, VH);
    }
    if (slowmo > 0 || cslow > 0) { ctx.fillStyle = 'rgba(30,50,90,.14)'; ctx.fillRect(0, 0, VW, VH); }
    if (G.zoneT != null) { const t = time - G.zoneT, k = t < 0.12 ? 1 : 1 - (t - 0.12) / 0.4; if (k <= 0 || t < 0) G.zoneT = null; else { const kq = Math.ceil(k * 4) / 4, r0 = 70 + (1 - kq) * 320, vg = dRadial(ctx, VW / 2, VH / 2, r0, VW / 2, VH / 2, r0 + 170); vg.addColorStop(0, 'rgba(4,6,14,0)'); vg.addColorStop(1, `rgba(4,6,14,${0.92 * kq})`); ctx.fillStyle = vg.p(ctx, 0, 0, VW, VH); ctx.fillRect(0, 0, VW, VH); } } // v5.09 역습 진입: 화면 가장자리가 디더로 확 조여 들었다 풀림 (도트가 깨지는 확대 대신 · 4단계라 무늬는 한 번만 만듦)
    { const tf = typeof RUIN !== 'undefined' && RUIN.topFog && RUIN.topFog(); if (tf) { const fg = dLinear(ctx, 0, 0, 0, VH * 0.55); fg.addColorStop(0, `rgba(2,1,4,${tf})`); fg.addColorStop(1, 'rgba(2,1,4,0)'); ctx.fillStyle = fg.p(ctx, 0, 0, VW, VH); ctx.fillRect(0, 0, VW, Math.ceil(VH * 0.55)); } } // v3.20 갱도: 천장 쪽으로 어둠이 낌 (디더 그라데이션)
    if (G.press > 0.6 && !G.player.dead) {
      const k = Math.min(1, (G.press - 0.6) / 3), vg = dRadial(ctx, VW / 2, VH / 2, 200 - k * 50, VW / 2, VH / 2, 480);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(8,2,6,${0.15 + 0.35 * k})`);
      ctx.fillStyle = vg.p(ctx, 0, 0, VW, VH); ctx.fillRect(0, 0, VW, VH);
    }
    if (G.player.hp / G.stats.hp < 0.3 && !G.player.dead) {
      const vg = dRadial(ctx, VW / 2, VH / 2, 170, VW / 2, VH / 2, 460);
      vg.addColorStop(0, 'rgba(120,0,0,0)'); vg.addColorStop(1, `rgba(140,0,0,${0.35 + Math.sin(time * 5) * 0.1})`);
      ctx.fillStyle = vg.p(ctx, 0, 0, VW, VH); ctx.fillRect(0, 0, VW, VH);
    }
    hudFade(); // v2.38 캐릭터·적이 좌우 패널 뒤로 가면 패널을 흐리게
    if (mode !== 'map' && !(G && G.cine) && !(G && END.busy()) && !(G && G.dun && G.dun.home)) drawMinimap(); // v1.92 TAB 지도를 열면 미니맵은 숨김
    drawCombo();
    CA.screen(); END.screen(); HOME.screen(); ARCH.screen(); DEN.screen(); RUIN.screen(); if (typeof DAYC !== 'undefined') DAYC.screen(); /* v3.87 낮의 도시 */ TRUTH.hud(); // v2.52 · v2.54 · v2.55
    if (flashT > 0) { ctx.globalAlpha = Math.min(0.6, flashT * 2.5); ctx.fillStyle = flashColor; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    if (mode === 'map') drawMapOverlay();
    if (G && G.cine) drawCinematic();
    drawTransition();
    if (mode === 'wmap') drawWorldIntro();
  }

  // 맞는 순간 적 스프라이트를 맞은 방향으로 좌우 떨림
  // v2.50 전투를 끝낸 방: 캐릭터 둘레에 갈 수 있는 게이트 쪽을 가리키는 도트 화살표 (안 가 본 방은 금색 · 가 본 방은 회색 · 게이트에 다가가면 숨김)
  const GATE_ARW = (() => { const c = []; for (let y = -3; y <= 3; y++) for (let x = 0; x <= 3 - Math.abs(y); x++) c.push([x, y]); return c; })();
 // 오른쪽(→)
  const GATE_ARW_D = (() => { const c = []; for (let y = -3; y <= 0; y++) for (let x = 0; x <= 3; x++) if (x - y >= 3) c.push([x - 1, y + 1]); return c; })();
 // 오른쪽 위(↗), 직각 끝이 바깥
  function drawGateArrows() {
    const R = G.dun && G.dun.cur, P = G.player; if (!R || !R.cleared || G.sealed || G.trans || !P || P.dead || mode !== 'play' || END.busy() || CA.busy() || G.dun.home || G.cine || (typeof CINE !== 'undefined' && CINE.k > 0) || (typeof TRUTH !== 'undefined' && TRUTH.busy())) return; // v2.54 연출 중엔 문 화살표 없음 · v3.80 컷신(대화) 중에도 숨김
    const age = time - (R.clearAt || -9); if (age < 0.4 && Math.floor(age * 20) % 2) return; // 막 열렸을 때는 깜빡이며 등장
    const step = Math.floor(time * 4) % 2 * 2, cx = P.x, cy = P.y - 10;
    for (const d in DIRS) {
      if (doorState(R, d) !== 'open') continue; const D = DOOR[d]; if (!D || Math.hypot(D.x - P.x, D.y - P.y) < 70) continue;
      const nr = G.dun.rooms[R.doors[d]], fill = nr && nr.visited ? ['#c8c4d0', '#f0eef4'] : ['#ffd34d', '#fff2b0'];
      const a = Math.atan2(D.y - cy, D.x - cx), idx = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; // 8방향: 0 → · 2 ↓ · 4 ← · 6 ↑ · 홀수는 대각
      const diag = idx % 2 === 1, k = diag ? (((idx - 7) / 2) % 4 + 4) % 4 : idx / 2, shape = diag ? GATE_ARW_D : GATE_ARW;
      const rot = ([x, y]) => { for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; }; // 시계 방향 90°씩
      const qa = idx * Math.PI / 4, ox = snap2(cx + Math.cos(qa) * (32 + step)), oy = snap2(cy + Math.sin(qa) * (22 + step));
      const cells = shape.map(rot), on = new Set(cells.map(c => c.join(','))), minY = Math.min(...cells.map(c => c[1])), maxY = Math.max(...cells.map(c => c[1]));
      ctx.fillStyle = '#0b0a0e'; for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!on.has((x + dx) + ',' + (y + dy))) ctx.fillRect(ox + (x + dx) * 2, oy + (y + dy) * 2, 2, 2);
      for (const [x, y] of cells) { ctx.fillStyle = y < (minY + maxY) / 2 ? fill[1] : fill[0]; ctx.fillRect(ox + x * 2, oy + y * 2, 2, 2); } // 위쪽 절반은 밝게
    }
  }

  function drawEnemyShk(e) {
    if (!(e.shk > 0)) return drawEnemy(e);
    const ox = e.x, oy = e.y, j = (Math.floor(e.shk * 60) % 2 ? 1 : -1) * Math.min(3, 1 + e.shk * 14);
    e.x += Math.round(Math.cos(e.shkAng) * j); e.y += Math.round(Math.sin(e.shkAng) * j * 0.5);
    drawEnemy(e);
    e.x = ox; e.y = oy;
  }

  // 연속 타격 카운터 (화면 우측)
  function drawCombo() {
    const C = G.combo; if (!C || C.n < 3 || G.player.dead) return;
    const s = C.pop > 0 ? 4 : 3, str = String(C.n), x = VW - 18, y = Math.max(170, (MM.bot || 140) + 30); // v1.91 미니맵이 커져서 아래로
    const col = C.n >= 50 ? '#ff5a3c' : C.n >= 25 ? '#ffb030' : C.n >= 10 ? '#ffe39a' : '#ffffff';
    ctx.globalAlpha = Math.min(1, C.t * 2);
    const w = str.length * 4 * s - s;
    drawNumber(str, x - 34 - w / 2, y - (C.pop > 0 ? 2 : 0), C.pop > 0 ? '#ffffff' : col, s);
    drawNumber('HIT', x - 12, y + 5 * s - 10, col, 2);
    const bw = 60, k = Math.max(0, C.t / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - bw, y + 5 * s + 4, bw, 3);
    ctx.fillStyle = col; ctx.fillRect(x - bw, y + 5 * s + 4, Math.round(bw * k), 3);
    ctx.globalAlpha = 1;
  }

  // 화면 밖 적: UI를 피한 안쪽 테두리에 방향 화살표
  function drawOffscreen() {
    const R0 = { x0: 142, y0: 76, x1: VW - 10, y1: VH - 88 }, cx = SAFE.cx, cy = SAFE.cy;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const sx = e.x - cam.x, sy = e.y - 12 - cam.y;
      if (sx > 0 && sx < VW && sy > 0 && sy < VH) continue;
      const dx = sx - cx, dy = sy - cy, k = Math.min((dx > 0 ? R0.x1 - cx : cx - R0.x0) / Math.max(1e-3, Math.abs(dx)), (dy > 0 ? R0.y1 - cy : cy - R0.y0) / Math.max(1e-3, Math.abs(dy)));
      const ax = cx + dx * k, ay = cy + dy * k, a = Math.atan2(dy, dx);
      const big = e.type === 'boss' || isElite(e), winding = e.state === 'wind' || e.state === 'hold';
      const col = e.type === 'boss' ? '200,120,255' : winding ? '255,60,50' : big ? '255,90,70' : '200,70,70';
      const al = winding ? (Math.floor(time * 12) % 2 ? 1 : 0.4) : 0.75, s = big ? 7 : 5;
      drawBlade(triW(col, big ? 4 : 3), ax, ay, a, al); // v1.05 칸 단위 회전 도트
    }
  }

;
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


// v5.12 타이틀 로고(DAWNLESS)와 같은 결의 작은 세리프 대문자: 높이 13칸 · 굵은 획 2칸 · 가는 획 1칸 · 획 끝 받침 — 지도 지역 이름(영문)에 씀
const LOGOTEXT = (() => {
  const GL = {
    A: ["....XX.....", "....XXX....", "...X.XX....", "...X.XX....", "...X..XX...", "..X...XX...", "..X...XX...", "..XXXXXXX..", ".X.....XX..", ".X.....XX..", ".X......XX.", ".X......XX.", "XXX....XXXX"],
    B: ["XXXXXXX..", ".XX...XX.", ".XX....XX", ".XX....XX", ".XX...XX.", ".XXXXXX..", ".XX...XX.", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX...XX.", "XXXXXXX.."],
    C: ["..XXXXX.X", ".XX....XX", "XX......X", "XX.......", "XX.......", "XX.......", "XX.......", "XX.......", "XX.......", "XX.......", "XX......X", ".XX....XX", "..XXXXX.X"],
    D: ["XXXXXX...", ".XX..XX..", ".XX...XX.", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX....XX", ".XX...XX.", ".XX..XX..", "XXXXXX..."],
    E: ["XXXXXXXXX", ".XX.....X", ".XX.....X", ".XX......", ".XX......", ".XX...X..", ".XXXXXX..", ".XX...X..", ".XX......", ".XX......", ".XX.....X", ".XX.....X", "XXXXXXXXX"],
    F: ["XXXXXXXXX", ".XX.....X", ".XX.....X", ".XX......", ".XX......", ".XX...X..", ".XXXXXX..", ".XX...X..", ".XX......", ".XX......", ".XX......", ".XX......", "XXXX....."],
    G: ["..XXXXX.X.", ".XX....XX.", "XX......X.", "XX........", "XX........", "XX........", "XX...XXXXX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", ".XX....XXX", "..XXXXX..X"],
    H: ["XXXX...XXXX", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", ".XXXXXXXXX.", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", ".XX.....XX.", "XXXX...XXXX"],
    I: ["XXXX", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", ".XX.", "XXXX"],
    J: ["...XXXX", "....XX.", "....XX.", "....XX.", "....XX.", "....XX.", "....XX.", "....XX.", "....XX.", "....XX.", "X...XX.", "XX.XX..", ".XXX..."],
    K: ["XXXX..XXXX", ".XX....X..", ".XX...X...", ".XX..X....", ".XX.X.....", ".XXXX.....", ".XX.XX....", ".XX..XX...", ".XX..XX...", ".XX...XX..", ".XX...XX..", ".XX....XX.", "XXXX..XXXX"],
    L: ["XXXX.....", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", ".XX.....X", ".XX.....X", "XXXXXXXXX"],
    M: ["XXX.......XXX", ".XXX.....XXX.", ".X.XX...X.XX.", ".X.XX...X.XX.", ".X..XX.X..XX.", ".X..XX.X..XX.", ".X...XXX..XX.", ".X...XX...XX.", ".X...XX...XX.", ".X........XX.", ".X........XX.", ".X........XX.", "XXX......XXXX"],
    N: ["XXX...XXXX", ".XXX....X.", ".XXX....X.", ".X.XX...X.", ".X.XX...X.", ".X..XX..X.", ".X..XX..X.", ".X...XX.X.", ".X...XX.X.", ".X....XXX.", ".X....XXX.", ".X.....XX.", "XXX.....X."],
    O: ["...XXXX...", ".XX....XX.", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", ".XX....XX.", "...XXXX..."],
    P: ["XXXXXXX..", ".XX...XX.", ".XX....XX", ".XX....XX", ".XX....XX", ".XX...XX.", ".XXXXXX..", ".XX......", ".XX......", ".XX......", ".XX......", ".XX......", "XXXX....."],
    Q: ["...XXXX...", ".XX....XX.", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX......XX", "XX...X..XX", "XX....X.XX", ".XX....XX.", "...XXXX.XX"],
    R: ["XXXXXXX....", ".XX...XX...", ".XX....XX..", ".XX....XX..", ".XX....XX..", ".XX...XX...", ".XXXXXX....", ".XX..XX....", ".XX...XX...", ".XX...XX...", ".XX....XX..", ".XX....XX..", "XXXX....XXX"],
    S: ["..XXXXX.X", ".XX....XX", "XX......X", "XX.......", "XXX......", ".XXXX....", "..XXXXX..", "....XXXX.", "......XXX", ".......XX", "X......XX", "XX....XX.", "X.XXXXX.."],
    T: ["XXXXXXXXXX", "X...XX...X", "X...XX...X", "....XX....", "....XX....", "....XX....", "....XX....", "....XX....", "....XX....", "....XX....", "....XX....", "....XX....", "...XXXX..."],
    U: ["XXXX...XXXX", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", ".XX.....X..", "..XX...X...", "...XXXX...."],
    V: ["XXXX...XXXX", ".XX.....X..", ".XX.....X..", "..XX...X...", "..XX...X...", "..XX...X...", "...XX.X....", "...XX.X....", "...XX.X....", "....XXX....", "....XXX....", "....XX.....", "....X......"],
    W: ["XXXX.......XXXX", ".XX..........X.", ".XX..........X.", "..XX........X..", "..XX...XX...X..", "..XX...XX...X..", "..XX..XXXX..X..", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XX.X.XX.X...", "...XXXX.XXXX...", "....XX...XX....", "....XX...XX...."],
    X: ["XXXX...XXXX", ".XX.....X..", "..XX...X...", "..XX...X...", "...XX.X....", "....XXX....", "....XXX....", "....X.XX...", "...X..XX...", "...X...XX..", "..X....XX..", ".X......XX.", "XXXX...XXXX"],
    Y: ["XXXX...XXXX", ".XX.....X..", "..XX...X...", "..XX...X...", "...XX.X....", "....XXX....", "....XX.....", "....XX.....", "....XX.....", "....XX.....", "....XX.....", "....XX.....", "...XXXX...."],
    Z: ["XXXXXXXXX", "X.....XX.", "X.....XX.", "......XX.", ".....XX..", ".....XX..", "....XX...", "...XX....", "...XX....", "..XX.....", "..XX....X", ".XX.....X", "XXXXXXXXX"],
  };
  const GH = 13, GAP = 2, SP = 5, C = { flat: '#d6cab0', k: '#0b0a0e', side2: '#2e261e', ash: '#8a7c66' }, cache = new Map(); // 로고와 같은 양피지 빛 · 외곽선 · 아래 그림자 1칸 · 닳은 잔점
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function styled(text, st) { // v5.15(시안) 두툼한 입체 그림자 · 위에서 아래로 짙어지는 계단식 채색
    const T = String(text).toUpperCase(), cells = []; let W = 0;
    for (let i = 0; i < T.length; i++) { const ch = T[i]; if (ch === ' ') { W += SP; continue; } const g = GL[ch]; if (!g) continue; for (let y = 0; y < GH; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === 'X') cells.push([W + x, y]); W += g[0].length + GAP; }
    W -= GAP; const dep = st.dep, ex = Math.abs(st.dx) * dep, CW = W + 2 + ex, CH = GH + 2 + st.dy * dep, ox = 1 + (st.dx < 0 ? ex : 0), M = Array.from({ length: CH }, () => new Uint8Array(CW));
    for (const [x, y] of cells) M[y + 1][x + ox] = 1;
    for (let d = 1; d <= dep; d++) for (const [x, y] of cells) { const X = x + ox + st.dx * d, Y = y + 1 + st.dy * d; if (!M[Y][X]) M[Y][X] = d === dep ? 3 : 2; }
    const at = (x, y) => (x < 0 || y < 0 || x >= CW || y >= CH) ? 0 : M[y][x];
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d'), P = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const m = M[y][x]; if (!m) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) P(x, y, C.k); continue; }
      if (m === 2) { P(x, y, st.ext[0]); continue; } if (m === 3) { P(x, y, st.ext[1]); continue; }
      const gy = y - 1, band = Math.min(st.fill.length - 1, Math.floor(gy / GH * st.fill.length)); let c = st.fill[band]; if (at(x, y - 1) !== 1 && st.hi) c = st.hi; else if (hash(x, y) < 0.04 && st.ash) c = st.ash; P(x, y, c); }
    return cv; }
  return function (text, col) { // 1칸 = 1px 캔버스 (그릴 때 2배로)
    const LS = window.__LS; if (LS) { const key = text + '|S|' + LS.name; if (!cache.has(key)) cache.set(key, styled(text, LS)); return cache.get(key); }
    const key = text + '|' + (col || ''); if (cache.has(key)) return cache.get(key);
    const T = String(text).toUpperCase(), cells = []; let W = 0;
    for (let i = 0; i < T.length; i++) { const ch = T[i]; if (ch === ' ') { W += SP; continue; } const g = GL[ch]; if (!g) continue; for (let y = 0; y < GH; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === 'X') cells.push([W + x, y]); W += g[0].length + GAP; }
    W -= GAP; const CW = W + 2, CH = GH + 3, M = Array.from({ length: CH }, () => new Uint8Array(CW));
    for (const [x, y] of cells) M[y + 1][x + 1] = 1; for (const [x, y] of cells) if (!M[y + 2][x + 1]) M[y + 2][x + 1] = 2;
    const at = (x, y) => (x < 0 || y < 0 || x >= CW || y >= CH) ? 0 : M[y][x];
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d'), P = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const m = M[y][x]; if (!m) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) P(x, y, C.k); continue; } if (m === 2) { P(x, y, C.side2); continue; } P(x, y, hash(x, y) < 0.05 ? C.ash : (col || C.flat)); }
    cache.set(key, cv); return cv; };
})();

(() => {
  const L = TLOGO;
  // 로고 칸: 기존 한글 큰 글자 자리에 DAWNLESS, 그 아래 부제
  const logo = document.querySelector('#ovTitle .logo'); if (!logo) return;
  // v4.26c 로고 캔버스 · 부제 · 스타일은 index.html에 처음부터 들어 있음 (여기서는 글자만 그림)
  const cv = document.getElementById('logoEn'); if (!cv) return; cv.width = L.W; cv.height = L.H;
  cv.getContext('2d').drawImage(L.base, 0, 0);
})();


// 배경: 검은 바탕 + 로고 뒤에 걸린 낡은 왕국 깃발 한 장 — 검붉은 원톤 · 위는 어둠에 묻히고 아래는 불에 타 사라짐 · 수건처럼 구겨진 천 · 테두리 띠 · 물들인 왕국 문장(왕관 쓴 방패와 일어선 사자, Rokay 도트) · 칼에 베인 자국 다섯 · 천천히 흔들림 — 가로대에 걸린 아래가 뾰족한 천, 칙칙한 금빛 테두리, 가운데 왕국 문장(사자 머리) (SFC 타이틀처럼 낮은 대비의 검붉은 잿빛)
//  · 2px 칸(384×216) · 왼쪽 위 빛 · 재 몇 점이 천천히 내림
(() => {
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
})();


// v5.14 지역 진입 타이틀 카드: 위 줄(「영원한 어둠의 땅」 · 낮의 도시는 「첫 번째 낮」) + 타이틀 서체 영문 이름 + 한글 이름 (+ 띠일 때는 부제) — 한 장의 캔버스(2px 칸)
//  · 진입 양피지 머리: 띠 없이 위 줄 양옆에 ◆ 장식선 (지역 빛깔)
//  · 화면 가운데 진입 문구: 화면을 가로지르는 66% 어둠 띠(양 끝 · 위아래 가장자리는 디더로 빠짐) + 위아래 금선 · 세 줄(영문 · 한글 이름 · 부제)
//  · 영어 설정이면 한글 이름 자리에 영문 부제
function titleCard(stage, o = {}) {
  const nk = 'maps.dungeon.STAGES.' + stage + '.n', S0 = typeof STAGES !== 'undefined' ? STAGES[stage] : null, isEn = typeof I18N !== 'undefined' && I18N.lang === 'en';
  const en = o.en || (window.STR_EN && window.STR_EN[nk]) || '', ko = o.ko || (typeof STR_KO !== 'undefined' && STR_KO[nk]) || '', desc = o.sub || (S0 ? S0.sub : ''), ac = o.ac || (S0 && S0.ash ? `rgb(${S0.ash})` : '#c8a050');
  const LT = LOGOTEXT(en), lw = LT.width * 2, lh = LT.height * 2, lab = o.lab || STR('maps.dungeon.drawWorldIntro.1'), band = !!o.band;
  const lb = 14, ny = lb + 6, sb = ny + lh + 16, db = sb + 16, last = band && !isEn ? db : sb, H0 = Math.ceil((last + 9) / 2) * 2, H = band ? H0 + 24 : H0, W = band ? 768 : Math.max(320, Math.ceil((lw + 80) / 2) * 2), oy = band ? 12 : 0, tx = W / 2;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] + 0.5) / 16;
  if (band) {
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const k = Math.min(1, Math.min(x, W - x) / (W * 0.22)) * Math.min(1, Math.min(y, H - y) / 6) * 1.05; if (bay(x, y) < k) R(x, y, 2, 2, 'rgba(5,3,8,0.66)'); } // 가운데는 화면을 덮는 막(.ov)과 같은 66%
    for (const yy of [4, H - 6]) for (let x = 0; x < W; x += 2) { const e = 1 - Math.abs(x - tx) / (W * 0.42); if (e > bay(x, yy)) R(x, yy, 2, 2, e > 0.75 ? '#c8a050' : '#7a5a2a'); } }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const tl = (txt, y, font, c) => { g.font = font; g.fillStyle = '#000'; g.fillText(txt, tx + 2, y + 2); g.fillStyle = c; g.fillText(txt, tx, y); }; // 작은 글자: 외곽선 없이 아래 그림자만
  { g.font = '10px Galmuri9'; const w0 = Math.ceil(g.measureText(lab).width), dv = cx => { R(cx - 22, oy + lb - 4, 18, 2, '#7a5a2a'); R(cx + 4, oy + lb - 4, 18, 2, '#7a5a2a'); R(cx - 2, oy + lb - 8, 4, 2, ac); R(cx - 4, oy + lb - 6, 8, 2, ac); R(cx - 2, oy + lb - 4, 4, 2, '#fff2c0'); R(cx - 4, oy + lb - 2, 8, 2, ac); R(cx - 2, oy + lb, 4, 2, ac); }; dv(Math.round((tx - w0 / 2 - 30) / 2) * 2); dv(Math.round((tx + w0 / 2 + 30) / 2) * 2); }
  tl(lab, oy + lb, '10px Galmuri9', ac);
  g.drawImage(LT, Math.round((tx - lw / 2) / 2) * 2, oy + ny, lw, lh);
  tl(isEn ? desc : ko, oy + sb, isEn ? '10px Galmuri9' : '12px Galmuri11', isEn ? '#a89a84' : '#d8c8a0');
  if (band && !isEn) tl(desc, oy + db, '10px Galmuri9', '#a89a84');
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.imageRendering = 'pixelated'; cv.style.display = 'block'; return cv;
}

// v5.15(시안) 장소 제목: 굵은 한글 · 위에서 아래로 짙어지는 계단식 채색 · 왼쪽 아래로 빠지는 두툼한 입체 그림자 · 검은 외곽선 — 한 장의 캔버스(2px 칸)
function placeTitle(text, st) {
  const font = 'bold 24px Galmuri11', ls = 3, dep = st.dep, pad = 6 + dep * 2;
  const mc = document.createElement('canvas').getContext('2d'); mc.font = font; try { mc.letterSpacing = ls + 'px'; } catch (e) {}
  const m = mc.measureText(text), tw = Math.ceil(m.width), asc = Math.ceil(m.actualBoundingBoxAscent), des = Math.ceil(m.actualBoundingBoxDescent);
  const W = Math.ceil((tw + pad * 2) / 2) * 2, H = Math.ceil((asc + des + pad * 2) / 2) * 2, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.font = font; try { g.letterSpacing = ls + 'px'; } catch (e) {} g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const x0 = pad + dep * 2 * (st.dx < 0 ? 1 : 0), y0 = pad + asc, T = (x, y, c) => { g.fillStyle = c; g.fillText(text, x, y); };
  const layers = []; for (let d = dep; d >= 0; d--) layers.push([x0 + st.dx * d * 2, y0 + d * 2, d]);
  for (const [x, y] of layers) for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2]]) T(x + ox, y + oy, '#0b0a0e'); // 검은 외곽선
  for (const [x, y, d] of layers) if (d > 0) T(x, y, d === dep ? st.ext[1] : st.ext[0]); // 입체 그림자 (가장 깊은 칸은 더 짙게)
  const top = y0 - asc, gr = g.createLinearGradient(0, top, 0, top + asc + des), n = st.fill.length; for (let i = 0; i < n; i++) { gr.addColorStop(i / n, st.fill[i]); gr.addColorStop((i + 1) / n - 0.001, st.fill[i]); }
  T(x0, y0, gr); if (st.hi) { g.save(); g.beginPath(); g.rect(0, top, W, 2); g.clip(); T(x0, y0, st.hi); g.restore(); } // 맨 윗줄 밝은 띠
  cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.imageRendering = 'pixelated'; cv.style.display = 'block'; cv.style.margin = '0 auto'; return cv;
}
