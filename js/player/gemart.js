'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/gemart.js — v5.16 빛의 결정 그림 (엠브라즈의 심장과 같은 방식)
// 모양 마스크 → 가장자리에서 안쪽으로 겹겹이 색 띠(속이 빛나는 덩어리) → 보석 깎은 면(왼쪽 위 밝게 · 면 사이 가는 선) →
// 둘레를 감싸는 기운(색마다 다름) → 반짝임. 칸 단위(1칸 = s px), 검은 외곽선. t 는 초.
const GEMART = (() => {
  const N = 48, C0 = 24;
  const PAL = {
    r: ['#120306', '#4a0a10', '#8e1a1c', '#d23a26', '#ff7a3a', '#ffc070', '#fff2d0'],
    b: ['#040a1c', '#0e2a5c', '#1c52a0', '#3488e0', '#74c0ff', '#c4e6ff', '#f6fcff'],
    g: ['#041206', '#0e3a12', '#1e6e1e', '#3eaa32', '#82dc5a', '#cef8a8', '#f8fff0'] };
  const hh = (a, b, c = 0) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hh(xi, yi, s), b = hh(xi + 1, yi, s), c = hh(xi, yi + 1, s), d = hh(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dq = (x, y) => (B4[y & 3][x & 3] + .5) / 16;
  // ---- 모양 (안이면 true) · 결정마다 다름
  // 분노 결정: 한 밑동에서 솟은 날 선 파편 셋 (가운데가 가장 크고 높음) — [끝 x, 끝 y, 밑 x, 밑 y, 반폭, 넓은 자리 비율]
  const KITES = [[0, -21, 0, 15, 10.5, 0.62], [-14, -9, -3, 14, 6, 0.55], [14, -6, 3, 14, 6, 0.55]];
  function kiteSide(k, X, Y) { const [tx, ty, bx, by, w, f] = k, ax = tx - bx, ay = ty - by, L = Math.hypot(ax, ay), ux = ax / L, uy = ay / L, px = X - bx, py = Y - by, along = (px * ux + py * uy) / L, across = px * -uy + py * ux;
    if (along < 0 || along > 1) return null; const ww = along < 1 - f ? w * (along / (1 - f)) ** 0.75 : w * (1 - along) / f; return Math.abs(across) <= ww ? across : null; }
  const inKite = (k, X, Y) => kiteSide([k[0], k[1], k[2], k[3], k[4], k[5]].map((v, i) => i === 5 ? 1 - k[5] : v), X, Y) != null;
  const SHAPE = {
    // 분노: 위로 날카롭게 타오르는 불꽃 결정 — 몸통 끝이 갈라져 세 갈래 뿔
    r: (X, Y) => KITES.some(k => inKite(k, X, Y)),
    // 평온: 둥근 결정 (조금 넓은 원)
    b: (X, Y) => (X / 13.2) ** 2 + ((Y + 1) / 12.2) ** 2 <= 1,
    // 희망: 비스듬히 선 잎사귀 결정 (두 호가 만나는 모양)
    g: (X, Y) => GEMS3(0).some(d => inDia(d, X, Y)) };
  // 희망: 길쭉한 마름모 결정 셋 — 위 하나 · 아래 둘이 삼각형을 이룸 · 서로 엇갈려 천천히 떠올랐다 가라앉음
  const GEMS3 = t => [[0, -8, 5.6, 11.5], [-9.5, 6, 5.6, 11.5], [9.5, 6, 5.6, 11.5]].map((d, k) => [d[0] * ZS, (d[1] + Math.round(Math.sin(t * 1.7 + k * 2.1) * 1.4)) * ZS, d[2] * ZS, d[3] * ZS]);
  const inDia = (d, X, Y) => Math.abs(X - d[0]) / d[2] + Math.abs(Y - d[1]) / d[3] <= 1;
  // 단계(lv): 1 정제 → 2 강화 → 3 완성(시안 기준 모습) → 4 이상. ZS = 몸 크기, K = 기운 세기
  const STEP = [[0.74, 0.18], [0.87, 0.55], [1, 1], [1.07, 1.22]];
  let ZS = 1, K = 1, LV = 3;
  // v5.16 결정 몸: 받침에 물린 보석 도트 (참고 그림 방식 — 큰 면 · 확실한 빛 · 색 외곽선). 28칸, 둘레 기운은 아래에서 따로
  const SPR = {"r": [["........................", "........................", "........................", "...........AA...........", "..........AKHA..........", ".........AJKHHA.........", "........AMJKHHHA........", ".......AMJJKHHHHA.......", "......AMJJJKHHHHHA......", ".....AJJJJJKHHHHHHA.....", "....AJJJJJJKHHHHHHHA....", "...AKKKKKKKKHHHHHHHHA...", "...AFFFFFFFFCCCCCCCDA...", "....AFFFFFFFCCCCCCDA....", ".....AFFFFFFCCCCCDA.....", "......AFFFFFCCCCDA......", ".......AFFFFCCCDA.......", "........AFFFCCDA........", ".........AFFCDA.........", "..........AFDA..........", "...........AA...........", "........................", "........................", "........................"], ["........................", "........................", "........................", "...........AA...........", "..........AKHA..........", ".........AJKHHA.........", "........AMJKHHHA........", ".......AMJJKHHHHA.......", "......AMJJJKHHHHHA......", ".....AJJJJJKHHHHHHA.....", "....AJJJJJJKHHHHHHHA....", "...AKKKKKKKKHHHHHHHHA...", "...AFFFFFFFFCCCCCCCDA...", "....AFFFFFFFCCCCCCDA....", ".....AFFFFFFCCCCCDA.....", "......AFFFFFCCCCDA......", ".......AFFFFCCCDA.......", "........AFFFCCDA........", ".........AFFCDA.........", "..........AFDA..........", "...........AA...........", "........................", "........................", "........................"], ["........................", "........................", "........................", "...........AA...........", "..........AKHA..........", ".........AJKHHA.........", "......BBAMJKHHHABB......", ".....BIIBJJKHHHBIGB.....", "...BBIBBLBJKHHBLBBGBB...", "..BIGBJJBJJKHHHBHHBEGB..", ".BIGBJJJJJJKHHHHHHHBEGB.", "BIGBKKKKKKKKHHHHHHHHBEGB", "BIGBFFFFFFFFCCCCCCCDBEGB", ".BIGBFFFFFFFCCCCCCDBEGB.", "..BIGBFFBFFFCCCBCDBEGB..", "...BBIBBLBFFCCBLBBGBB...", ".....BIIBFFFCCCBIGB.....", "......BBAFFFCCDABB......", ".........AFFCDA.........", "..........AFDA..........", "...........AA...........", "........................", "........................", "........................"], ["........................", "........................", "........................", "...........AA...........", "..........AKHA..........", "....B....AJKHHA....B....", "...BJBBBAMJKHHHABBBJB...", "..BFKHBIBJJKHHHBIBFKHB..", "...BCBBBLBJKHHBLBBBCB...", ".BBIBBJJBJJKHHHBHHBBGBB.", "BIGGBJJJJJJKHHHHHHHBEEGB", "BIGBKKKKKKKKHHHHHHHHBEGB", "BIGBFFFFFFFFCCCCCCCDBEGB", "BIIGBFFFFFFFCCCCCCDBEGGB", ".BBIGBFFBFFFCCCBCDBEGBB.", "...BBIBBLBFFCCBLBBGBB...", ".....BIIBFFFCCCBIGB.....", "......BBAFFFCCDABB......", ".........AFFCDA.........", "..........AFDA..........", "...........AA...........", "........................", "........................", "........................"]], "b": [["........................", "........................", "........................", "........AAAAAAAA........", ".......ABBBBBBBBA.......", "......ABBEEEEEECCA......", ".....ABEEEEEEEEEECA.....", "....ABBEOJMEEEEEECDA....", "....ABEJOEEGGGGEIEDA....", "....ABEJEEGGGGGGIIDA....", "....ABEEEGGGGGGGIIDA....", "....ABEEEGGGGGGGIIDA....", "....ABEEEGGGGGGIIIDA....", "....ABEEEGGGGGIIIIDA....", "....ABCEEEGGGIIIIDDA....", ".....ACEEIIIIIOIIDA.....", "......ACCEIIIIIDDA......", ".......ADDDDDDDDA.......", "........AAAAAAAA........", "........................", "........................", "........................", "........................", "........................"], ["........................", "........................", "........................", "........AAAAAAAA........", ".......ABBBBBBBBA.......", "......ABBEEEEEECCA......", ".....ABEEEEEEEEEECA.....", "....ABBEOJMEEEEEECDA....", "....ABEJOEEGGGGEIEDA....", "....ABEJEEGGGGGGIIDA....", "....ABEEEGGGGGGGIIDA....", "....ABEEEGGGGGGGIIDA....", "....ABEEEGGGGGGIIIDA....", "....ABEEEGGGGGIIIIDA....", "....ABCEEEGGGIIIIDDA....", ".....ACEEIIIIIOIIDA.....", "......ACCEIIIIIDDA......", ".......ADDDDDDDDA.......", "........AAAAAAAA........", "........................", "........................", "........................", "........................", "........................"], ["........................", "........................", "........................", "........AAAAAAAA........", ".......ABBBBBBBBA.......", "......ABBEEEEEECCA......", ".....ABEEEEEEEEEECA.....", "....ABBEOJMEEEEEECDA....", "....ABEJOEEGGGGEIEDA....", "....ABEJEEGGGGGGIIDA....", "...FABEEEGGGGGGGIIDAF...", "..FNFBEEEGGGGGGGIIDFNF..", ".FLKFBEEEGGGGGGIIIDFKHF.", ".FLKFBEEEGGGGGIIIIDFKHF.", ".FKHFBCEEEGGGIIIIDDFLKF.", "..FKHFCEEIIFIIOIIDFLKF..", "..FKHFACCEFNFIIDDAFLKF..", "...FKHFADDFLKFDDAFLKF...", "....FKHFFFFLKFFFFLKF....", ".....FKHLLLLKKKKLKF.....", "......FFKKKKHHHHFF......", "........FHHHHHHF........", ".........FFFFFF.........", "........................"], ["........................", "........................", "........................", "........AAAAAAAA........", ".......ABBBBBBBBA.......", "......ABBEEEEEECCA......", ".....ABEEEEEEEEEECA.....", "....ABBEOJMEEEEEECDA....", "...FABEJOEEGGGGEIEDAF...", "..FNFBEJEEGGGGGGIIDFNF..", "..FLFBEEEGGGGGGGIIDFHF..", "..FLFBEEEGGGGGGGIIDFHF..", ".FLKFBEEEGGGGGGIIIDFKHF.", ".FLKFBEEEGGGGGIIIIDFKHF.", ".FKHFBCEEEGGGIIIIDDFLKF.", "..FKHFCEEIIFIIOIIDFLKF..", "..FKHFACCEFNFIIDDAFLKF..", "...FKHFADDFLKFDDAFLKF...", "....FKHFFFFLKFFFFLKF....", ".....FFJFLLLKKKFJFF.....", ".....FCMEFKKHHFCMEF.....", "......FDFHHHHHHFDF......", ".......F.FFFFFF.F.......", "........................"]], "g": [["........................", "........................", "........................", "........................", "........................", "........AAAAAAAA........", ".......AKMHHHHEEA.......", "......AKKMOHHHEEEA......", ".....AKKOMHHHHEEEEA.....", "....AKKOKMHHHHEEEEEA....", "...AKKKKKMHHHHEEEEEEA...", "..AMMMMMMMMMMMEEEEEEEA..", "..AFFFFFFCCCCCBBBBBBDA..", "...AFFFFFCCCCCBBBBBDA...", "....AFFFFCCCCCBBBBDA....", ".....AFFFCCCCCBBBDA.....", "......AFFCCCCCBBDA......", ".......AFCCCCCBDA.......", "........AAAAAAAA........", "........................", "........................", "........................", "........................", "........................"], ["........................", "........................", "........................", "........................", "........................", "........AAAAAAAA........", ".......AKMHHHHEEA.......", "......AKKMOHHHEEEA......", ".....AKKOMHHHHEEEEA.....", "....AKKOKMHHHHEEEEEA....", "...AKKKKKMHHHHEEEEEEA...", "..AMMMMMMMMMMMEEEEEEEA..", "..AFFFFFFCCCCCBBBBBBDA..", "...AFFFFFCCCCCBBBBBDA...", "....AFFFFCCCCCBBBBDA....", ".....AFFFCCCCCBBBDA.....", "......AFFCCCCCBBDA......", ".......AFCCCCCBDA.......", "........AAAAAAAA........", "........................", "........................", "........................", "........................", "........................"], ["........................", "........................", "........................", "........................", "........................", "......GGAAAAAAAA........", ".....GIIKMHHHHEEA.......", ".....GLIKMOHHHEEEA......", "....GLIKOMHHHHEEEEA.GG..", "....ALIOKMHHHHEEEEEALLG.", "...ALIKKKMHHHHEEEEELIG..", "..AMLIMMMMMMMMEEEEELIA..", "..ALIFFFFCCCCCBBBBLIDA..", "..GLIFFFFCCCCCBBBBLIA...", ".GIIAFFFFCCCCCBBBLIA....", "..GG.AFFFCCCCCBBBLIG....", "......AFFCCCCCBBLIG.....", ".......AFCCCCCBDLLG.....", "........AAAAAAAAGG......", "........................", "........................", "........................", "........................", "........................"], ["........................", "........................", "........................", "....GGG.................", "...GNLJG................", "...GLGGGAAAAAAAA........", "....GGIIKMHHHHEEA.......", ".GG.GKGIKMOHHHEEEA......", "GLJGKKHKOMHHHHEEEEA.GG..", "LGGEEMHHKMHHHHEEEEEALLG.", "LGGAEBBKKMHHHHEEEEELIG..", "GLAMGBMMMMMMMMEEEEELIJG.", ".GJLIFFFFCCCCCBBBBKGDAIG", "..GLIFFFFCCCCCBBBKKHAGGI", ".GIIAFFFFCCCCCBBEEMHHGGI", "..GG.AFFFCCCCCBBBEBBGJIG", "......AFFCCCCCBBLGBG.GG.", ".......AFCCCCCBDLLGG....", "........AAAAAAAAGGGIG...", "................GJING...", ".................GGG....", "........................", "........................", "........................"]]}, SPAL = {"r": ["#3a0622", "#3e2028", "#5c0c40", "#7c1452", "#8a5e64", "#a8186c", "#c49a92", "#e0284a", "#ecd2c2", "#ff86a0", "#ffe0e8", "#fff4e8", "#ffffff"], "b": ["#101858", "#1e3aa8", "#2458c8", "#3a2c96", "#3a8cf0", "#3e2028", "#5ab4ff", "#8a5e64", "#8af0ff", "#9ae8ff", "#c49a92", "#ecd2c2", "#f0fcff", "#fff4e8", "#ffffff"], "g": ["#08302e", "#0e4c4c", "#1a6a5a", "#1e6a66", "#1e8a66", "#3aa45e", "#3e2028", "#5cc872", "#8a5e64", "#c49a92", "#c8f49a", "#ecd2c2", "#f2ffd8", "#fff4e8", "#ffffff"]}, GEMC = {"r": "JHF", "b": "ECG", "g": "KHEFC"}, GEMD = {"r": "DC", "b": "BD", "g": "DB"}, SOX = 0, SOY = 0, SK = 2; // 색마다 단계 1~4 (받침이 자람) · 24칸 그림을 2배 칸으로
  const MASK = {}, DEP = {};
  function prep(c, t) { if (SPR[c]) { const sl = Math.max(0, Math.min(3, LV - 1)); if (MASK[c] && MASK[c].spr === sl + 1) return; const M = new Uint8Array(N * N); SPR[c][sl].forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') for (let a = 0; a < SK; a++) for (let b = 0; b < SK; b++) M[(y * SK + b + SOY) * N + x * SK + a + SOX] = 1; }); M.spr = sl + 1; MASK[c] = M; DEP[c] = M.slice(); return; }
    if (MASK[c] && c !== 'g' && MASK[c].zs === ZS) return; const D3 = c === 'g' ? GEMS3(t || 0) : null; const M = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (c === 'g' ? D3.some(d => inDia(d, x - C0 + 0.5, y - C0 + 0.5)) : SHAPE[c]((x - C0 + 0.5) / ZS, (y - C0 + 0.5) / ZS)) M[y * N + x] = 1; M.zs = ZS;
    const D = new Uint8Array(N * N); let cur = M.slice(), lv = 0; while (lv < 24) { let any = 0; const nx = cur.slice(); lv++; for (let i = 0; i < N * N; i++) { if (!cur[i]) continue; any = 1; D[i] = lv; const x = i % N, y = (i / N) | 0; if (x == 0 || y == 0 || x == N - 1 || y == N - 1 || !cur[i - 1] || !cur[i + 1] || !cur[i - N] || !cur[i + N]) nx[i] = 0; } if (!any) break; cur = nx; }
    MASK[c] = M; DEP[c] = D; }
  // 2단계부터: 투명한 보석 속에 에너지 덩어리가 은은하게 일렁임 — 짙은 심에서 바깥으로 옅어지는 한 덩어리가 천천히 뒤틀림
  // 밝은 면에선 또렷이, 그늘 면에선 약하게 비침 · 하이라이트(와 평온의 빛 초승달)는 늘 맨 위 · 단계가 오를수록 커짐
  const FXC = { r: [12, 12], b: [12, 11], g: [12, 12] }, FXS = { r: 6.6, b: 7.4, g: 6.6 }, FXR = [0, 0, .5, .68, .84],
    FXP = { r: ['#2e0414', '#5a0a26', '#e8486e'], b: ['#0a1248', '#22349c', '#5a9cff'], g: ['#062a26', '#16603e', '#6ac862'] }, FXA = [.6, .42, .24];
  const fxh = (x, y, k) => { const v = Math.sin(x * 12.99 + y * 78.23 + k * 37.7) * 43758.5; return v - Math.floor(v); };
  function shimmer(g, c, t, lv, cs, row) { const R = FXR[Math.max(0, Math.min(4, lv))]; if (!R) return; const tq = Math.floor(t * 12) / 12 * .38, fk = Math.floor(t * 3);
    const pul = 1 + .06 * Math.sin(tq * 7.3) + .03 * Math.sin(tq * 13.1), cx = FXC[c][0] + .6 * Math.sin(tq * 2.1), cy = FXC[c][1] + .5 * Math.sin(tq * 1.7);  // 심이 조금씩 떠다님
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const ch = row[y][x]; if (ch === '.') continue; const full = GEMC[c].indexOf(ch) >= 0, dim = !full && GEMD[c].indexOf(ch) >= 0; if (!full && !dim) continue;
      const dx = x + .5 - cx, dy = y + .5 - cy;
      const wx = dx + 1.3 * Math.sin(dy * .45 + tq * 4.1), wy = dy + 1.3 * Math.sin(dx * .5 - tq * 3.7);           // 낮은 주파수로만 비틀어 덩어리가 유지됨
      const n = (Math.sin(wx * .55 + tq * 3.3) + Math.sin(wy * .6 - tq * 2.9)) / 2;
      const d = Math.hypot(wx, wy) / FXS[c] + n * .1, edge = R * pul;
      if (d > edge) { if (full && d < edge + .1 && fxh(x, y, fk) > .965) { g.globalAlpha = .55; g.fillStyle = FXP[c][2]; g.fillRect(x * cs, y * cs, cs, cs); g.globalAlpha = 1; } continue; }  // 가끔 튀는 불티
      const q = d / edge, ci = q < .42 ? 0 : q < .74 ? 1 : 2, col = ci === 2 ? 1 : ci;
      g.globalAlpha = FXA[ci] * (dim ? .45 : 1); g.fillStyle = FXP[c][col]; g.fillRect(x * cs, y * cs, cs, cs); g.globalAlpha = 1; } }
  // ---- 그리기
  const x0 = i => i % N, y0 = i => (i / N) | 0;
  function draw(g, c, t, s = 2, lv = 3) { const st = STEP[Math.max(0, Math.min(3, lv - 1))]; ZS = st[0]; K = st[1]; LV = lv; if (SPR[c]) { ZS = 1; K = 0; }
    prep(c, t); const M = MASK[c], D = DEP[c], F = PAL[c], G = new Int8Array(N * N).fill(-1), tf = Math.floor(t * 10) / 10, beat = Math.pow(Math.max(0, Math.sin(t * 2 * Math.PI / 2.2)), 6);
    const maxD = Math.max(...D);
    // 1 몸: 가장자리 어둡게 → 속 밝게 (색 띠가 모양을 따라 겹겹이) · 위에서 내려오는 결 무늬
    if (SPR[c]) { for (let i = 0; i < N * N; i++) if (M[i]) G[i] = 6; } else for (let i = 0; i < N * N; i++) { if (!M[i]) continue; const X = i % N - C0, Y = ((i / N) | 0) - C0, n = vn(X * 0.32, (Y + tf * (c === 'r' ? 16 : 6)) * 0.28, 3);
      const d = D[i] / maxD + (beat * 0.12) + (n > 0.64 ? 0.08 : n < 0.3 ? -0.08 : 0);
      let c0 = d < 0.14 ? 2 : d < 0.36 ? 3 : d < 0.62 ? 4 : d < 0.84 ? 5 : 6;
      // 보석 깎은 면: 여덟 조각 · 왼쪽 위를 향한 면은 밝게, 반대는 어둡게 · 면 사이 가는 선 · 가운데 테이블
      const ang = Math.atan2(Y, X), secF = ((ang + Math.PI) / (Math.PI * 2)) * 8 + 0.5, sec = Math.floor(secF) % 8, edge = Math.abs(secF - Math.round(secF)) < 0.1 && D[i] > 1 && D[i] / maxD < 0.6;
      const face = [0, 1, 2, 1, 0, -1, -2, -1][(sec + 2) % 8];
      if (c === 'r') { let sd = null, kk = -1; for (const j of [0, 1, 2]) { const k = KITES[j], v = kiteSide(k.map((q, ii) => ii === 5 ? 1 - k[5] : q), (X + 0.5) / ZS, (Y + 0.5) / ZS); if (v != null) { sd = v; kk = j; break; } }
        if (sd != null) { c0 = Math.max(2, Math.min(5, c0)) + (sd < -0.6 ? 1 : sd > 0.6 ? -1 : 1) - (kk ? 1 : 0); if (Math.abs(sd) < 0.6) c0 = kk ? 5 : 6; } }
      else if (D[i] / maxD < 0.6) { c0 += face; if (edge) c0 -= 2; } else if (Math.abs(D[i] / maxD - 0.6) < 0.06) c0 -= 1;
      if (c === 'g') { const D3 = GEMS3(t), d = D3.find(q => inDia(q, X + 0.5, Y + 0.5)); if (d) { const sx = X + 0.5 - d[0], up = Y + 0.5 < d[1];
        const dd = Math.abs(sx) / d[2] + Math.abs(Y + 0.5 - d[1]) / d[3]; c0 = (sx < 0 ? 4 : 2) + (up ? 0 : -1) + (dd < 0.45 ? 1 : 0); if (Math.abs(sx) < 0.6) c0 = up ? 6 : 4; if (dd > 0.82) c0 = Math.min(c0, sx < 0 ? 3 : 1); } }
      G[i] = Math.max(1, Math.min(6, c0)); }
    // 2 둘레 기운 (v5.16 받침 결정에서는 기운 없음 — 단계는 받침으로)
    if (!SPR[c])
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (M[i]) continue; const X = x - C0, Y = y - C0;
      if (c === 'r') { // 휘감는 불: 몸 위로 혀처럼 타오름
        const n = vn(X * 0.32, (Y + tf * 20) * 0.28, 3) * 0.6 + vn(X * 0.7, (Y + tf * 32) * 0.55, 7) * 0.4; let gp = 0; for (let k = 1; k <= 8; k++) { const yy = y + k; if (yy >= N) break; if (M[yy * N + x]) { gp = k; break; } }
        if (gp && gp <= Math.round(7 * K) && n > 0.26 + gp * 0.07 + (1 - K) * 0.25) G[i] = (n > 0.72 && gp < 3) ? 5 : n > 0.5 ? 4 : 3;
        else if (!gp) { let sd = 0; for (const a of [1, -1, 2, -2]) { const xx = x + a; if (xx >= 0 && xx < N && M[y * N + xx]) { sd = Math.abs(a); break; } } if (sd && n > 0.5 + sd * 0.1) G[i] = 3; } }
      else if (c === 'b') { // 평온: 결정을 감싸고 도는 물살 — 둘레를 따라 흐르는 물결 띠 (바깥으로 갈수록 끊김)
        const q = Math.hypot(X / (12.8 * ZS), Y / (10.2 * ZS)), an = Math.atan2(Y, X), dd = (q - 1) * 11.2 * ZS;
        if (dd > 1.6 && dd < 1.6 + 6.9 * K) { const n = vn((an + t * 0.9) * 3.2, dd * 0.45 - t * 0.6, 4) * 0.6 + vn((an - t * 0.5) * 6, dd * 0.9, 8) * 0.4, lim = 0.2 + (dd - 1.6) * 0.07 + (1 - K) * 0.22;
          if (n > lim) G[i] = (n > lim + 0.28 && dd < 4.5) ? 5 : n > lim + 0.12 ? 4 : 3; } }
      else { // 희망: 결정을 감싸 잔잔히 타오르는 초록 불 (분노보다 낮고 느리게)
        const n = vn(X * 0.3, (Y + tf * 12) * 0.26, 23) * 0.6 + vn(X * 0.65, (Y + tf * 20) * 0.5, 27) * 0.4; let gp = 0; for (let k = 1; k <= 7; k++) { const yy = y + k; if (yy >= N) break; if (M[yy * N + x]) { gp = k; break; } }
        if (gp && gp <= Math.round(6 * K) && n > 0.26 + gp * 0.07 + (1 - K) * 0.25) G[i] = (n > 0.7 && gp < 3) ? 5 : n > 0.5 ? 4 : 3;
        else if (!gp) { let sd = 0; for (const a2 of [1, -1, 2, -2, 3, -3]) { const xx = x + a2; if (xx >= 0 && xx < N && M[y * N + xx]) { sd = Math.abs(a2); break; } } if (sd && n > 0.4 + sd * 0.08 + (1 - K) * 0.2) G[i] = sd < 2 && n > 0.62 ? 4 : 3; } } }
    // 3 외곽선 + 칠하기
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, c0 = G[i]; if (c0 < 0) continue; let edge = false;
      let inner = false; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ax, yy = y + ay; if (xx < 0 || yy < 0 || xx >= N || yy >= N || G[yy * N + xx] < 0) { edge = true; break; } if (c === 'g' && M[i] && !M[yy * N + xx]) inner = true; } // 희망: 불과 맞닿은 결정 테두리는 검정이 아니라 짙은 초록 한 단으로 (경계가 너무 진하지 않게)
      
      if (SPR[c] && M[i]) { const ch = SPR[c][Math.max(0, Math.min(3, LV - 1))][((y - SOY) / SK) | 0][((x - SOX) / SK) | 0]; g.fillStyle = SPAL[c][ch.charCodeAt(0) - 65]; g.fillRect(x * s, y * s, s, s); continue; }
      g.fillStyle = edge ? F[0] : inner ? F[1] : F[c0]; g.fillRect(x * s, y * s, s, s); }
    if (SPR[c]) shimmer(g, c, t, LV, s * SK, SPR[c][Math.max(0, Math.min(3, LV - 1))]);
    const P = (x, y, ci) => { if (x < 0 || y < 0 || x >= N || y >= N) return; g.fillStyle = F[ci]; g.fillRect(x * s, y * s, s, s); };
    // 4 반짝임: 왼쪽 위 볼록한 자리에 십자 빛이 잠깐 · 늘 떠 있는 작은 윤광
    const gl = { r: [-7, -11], b: [-8, -10], g: [-8, -8] }[c], gx = C0 + Math.round(gl[0] * ZS), gy = C0 + Math.round(gl[1] * ZS), tw = ((t + { r: 0, b: 0.8, g: 1.6 }[c]) % 2.4) / 2.4;
    if (tw < 0.18) { const k = Math.sin(tw / 0.18 * Math.PI), L = k > 0.6 ? 3 : 2; P(gx, gy, 6); for (let q = 1; q <= L; q++) { const ci = q === L ? 5 : 6; P(gx + q, gy, ci); P(gx - q, gy, ci); P(gx, gy + q, ci); P(gx, gy - q, ci); } }
    // 5 떠다니는 알갱이
    if (c === 'r') for (let n = 0; n < Math.round(9 * K); n++) { const ph = (tf * 0.55 + n / 9) % 1; if (ph > 0.85) continue; P(C0 + Math.round((hh(n, 3, 1) - .5) * 24), C0 - 14 - Math.round(ph * 9), n % 2 ? 4 : 5); }
    if (c === 'b') for (let n = 0; n < Math.round(7 * K); n++) { const ph = (t * 0.45 + n / 7) % 1, an = n * 0.9 + t * 0.9, r = 17 + ph * 3, bx = C0 + Math.round(Math.cos(an) * r), by = C0 - 1 + Math.round(Math.sin(an) * r * 0.9) - Math.round(Math.sin(ph * Math.PI) * 3); if (ph > 0.85 || MASK.b[by * N + bx]) continue; P(bx, by, 6); P(bx, by + 1, 4); if (ph < 0.4) P(bx + 1, by + 1, 3); }
    // 희망: 둘레를 도는 불씨는 없음
  }
  const SIZE = N;
  return { draw, SIZE, PAL };
})();
