'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/ch4_extra.js — v4.26 코드 재분류 (옛 stage_props.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 21_ash4.js (v2.87 · v2.89) : 4장 잿빛 왕도 고유 요소
// v2.87 작은 장애물 (시안 4장_37번_다른방향_시안.html A~D 섞음) · v2.89 가로등 · 왕실 깃대 · 왕관 테 화로 · 연회 식탁과 의자 · 바닥 자국 (시안 4장_고유요소_시안.html 36 · 39 · 40 · 41 · 43)
const ASH4 = (() => {
  const ROWS = {"B": ["......kkaaak............", "....kkaaAkk.............", "...kaaBBk...............", "..kaBwwkkkk.............", "...kwWWwwwwkkk..........", "...kwWkWWWwaaakk........", "...kwWkkkkWWWWaak.......", "...kwWk...kkjkAWk.......", "...kwWk....kjkkk........", "...kwWk....kjk.....kk...", "...kwWk....kjk....kaCk..", "...kwWk....kjk....kAWk..", "...kwWk....kjk....kwWk..", "...kwWk....kjk....kwWk..", "...kwWk...kijjk...kwWk..", "...kwWk.kkkijjkkk.kwWk..", "...kwWkklllijjllakkwWk..", "...kwWhDCCCCCCCCCaawWk..", "...kwWCCCCCCCCCCCCCwWk..", "..khhDCCCCCCCCCCCCCDdak.", ".kahhhhDCCCCCCCCCDddddak", "..khDhhlDlllDlllDdddDdk.", "...khDDllDDllDDldDDddk..", "....khDlllDlllDlddDdk...", ".....kkkDDllDDllDkkk....", "........kkkkkkkkk......."], "C": ["..........................", "............kk............", "...........kaak...........", "..........kalAak..........", "..........khllAk..........", ".........kkhlldkkk........", ".....kkkkaahlldaaakkkk....", "...kkaaaaDDhlldDDDaaaak...", "..kaaADDDDAhlldAADDDDk....", ".kaADDDAAAAhlldAAAAADk....", ".kAhDDDAAAAAAAAAAAAkk.....", "kahhDDDAAAAAAAAAAAAk......", ".khhhhDDDDAAAAAAADDk..k...", ".khhhhhllDDDDDDDDDk..kakk.", "..khhhhllDllllllllk.klkkak", "...kkhhllllllllllk...kkak.", ".....kkkkDDDDDDDk......k..", ".........kkkkkkk.........."], "D": ["..........kaak............", "..........kiAk............", "..........kwWk............", "..........kwWk............", "..........kwWk............", "..........kwWk............", "..........kwWk............", "..........kwWk............", "..........kwWk....kkkkkkk.", "....kk....kwWk..kkGGGGGGGk", "...kRrk...kwWk.krRGrrRRRGk", "....kkrk..kwWkkrkkGrgRGRGk", "....kaiak.kwWkaiakGrggGRGk", "...kaAIAakkwWaAIAaGrrRRRGk", "...kAiIIAkkwWAiIIAGrrRRRGk", "...kJJJJJkawWJJJJJGrrRRRGk", "...kiiIJIaAwWiiIJIjGrRRGk.", "..kaiiIIIIIIIiiIIIjjGRGjk.", ".kaiiiiiiIIIIIIIIIjjjGjjak", "..kiiiiiiIIIIIIIIIjjjjjjk.", "...kkIiiiIIIIIIIIIjjIjkk..", "....kJkkkkIIIIIIIkkkJk...."]};
  const PAL = {"A": "#a8a296", "B": "#28282c", "C": "#1a1410", "D": "#34312d", "G": "#a08038", "I": "#55535c", "J": "#26252b", "N": "#7a5034", "P": "#9a8a6a", "R": "#7a2428", "W": "#4a3a2e", "a": "#d4cec2", "c": "#2e241c", "d": "#4e4a44", "g": "#d8b860", "h": "#8e887e", "i": "#7c7a84", "j": "#3a3940", "k": "#0b0a09", "l": "#6e6860", "n": "#b07a50", "p": "#c8b898", "r": "#a83a34", "w": "#6a5240"};
  const R = { A: 12, B: 17, C: 18, D: 16 }; // A는 대장간 상자 (가로 17칸) // 그림에 맞춘 판정 반경 (지금보다 작으면 키움)
  const KEYS = ['A', 'B', 'D']; // v3.19 깨진 분수 조각(C) 삭제 (사용자 결정)
  // 피난 짐 더미 · 무너진 우물 · 깨진 분수 조각 · 근위병 무구 더미 — 방마다 무작위로 섞임, 좌우 뒤집기도 무작위
  // v3.20 피난 짐 더미(A) → 대장간 상자로 교체 (사용자 결정): 대장간 그림의 여백을 잘라 한 번만 만듦
  let CRATE_CV = null;
  function crate() { if (CRATE_CV) return CRATE_CV; const s = forgeNewProp(19, 16), g0 = s.getContext('2d'), d = g0.getImageData(0, 0, s.width, s.height).data; let x0 = s.width, y0 = s.height, x1 = 0, y1 = 0;
    for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (d[(y * s.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 &= ~1; y0 &= ~1; const [c, g] = mkCanvas(((x1 - x0) | 1) + 1, ((y1 - y0) | 1) + 1); g.drawImage(s, -x0, -y0); return (CRATE_CV = c); }
  function junk(b) {
    const k = pick(KEYS), flip = Math.random() < 0.5; b.r = Math.max(b.r, R[k]); b.junk = k;
    const c = k === 'A' ? crate() : gCanvas(fromRows(ROWS[k]), PAL); if (!flip) return c;
    const [f, g] = mkCanvas(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return f;
  }
  // ---------------- v2.89 36 녹아내린 가로등 (돌기둥 대신) — 쇠 기둥이 그림 가운데 오게 캔버스를 넓혀 둠
  const ART = {"lamp0": ["..................", "..................", "..................", "..................", "........kkkk......", ".......kaaaak.....", "......kaIIIIak....", ".....kaAkIkIIak...", "....kaIkkIkkkIak..", "....kAk.kjk..kAk..", "....kiIk.k...kik..", "....kiIk....kkIkk.", "....kiIk...kjjjaak", "....kiIk..kiiijjAa", "....kiIk...kJsJsJk", "....kiIk...kJEeEJk", "....kiIk...kJeyeJk", "....kiIk...kJEeEJk", "....kiIk...kJsJsJk", "....kiIk....kjjjk.", "...kaijjk....kJk..", "...kiijjk.....k...", "....kiIk..........", "....kiIk..........", "....kiIk..........", "....kiIk..........", "....kiIk..........", "....kiIk..........", "....kiIk..........", "...kiijjk.........", "...kiijjk.........", "....kiIk..........", "....kiIk..........", "...kiijjk.........", "..kkiijjkk........", ".kaallllddk.......", ".kAhllllddk.......", ".khhllllddk.......", "kahllllldddk......", "kAhllllldddk......", "khhllllldddk......", ".kkkkkkkkkk......."], "lamp1": ["........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................", ".....kk.................", "....kaak................", "....kIk.................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "...kaijak...............", "...kAijjk...............", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "....kiIk................", "...kiijjk.......kkkkk...", "...kiijjk......kaaaaak..", "....kiIk......kaiiAAjak.", "....kiIk.......kJsJsJk..", "...kiijjk......kJsssJk..", "..kkiijjkk.....kJsssJk..", ".kaallllaak....kJsssJk..", ".khhllllAdk....kJsJsJk..", ".khhllllddk.....kjjjk...", "kahlllllddakkkkkkkJkkkk.", "kAhlllllddiaaaaiiiiiiiak", "khhlllllddIAAIAIIIIIkkk.", ".kkkkkkkkkkkkkkkkkkk...."], "royalBanner": ["...kk........", "..kOgk.......", ".kggGGk......", ".kggGGk......", "..kwWkkkkkkkk", "..kjjaaaaaaaa", "..kwWrrrRRRRR", "..kwWrrrRRRRR", "..kwWrrrRRRRR", "..kwWrrGRGRGR", "..kwWrrGGGGGR", "..kwWrrrRRRRR", "..kwWrrrRRRRR", "..kwWrrrRRkqR", "..kwWrrrRRRqR", "..kwWrrrRRRkq", "..kwWrrkqRRkk", "..kwWrrrRREk.", "..kwWqrrqRk..", "..kwWqqEqEk..", "..kwWkkkkk...", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", "..kwWk.......", ".kkwWkk......", "kaallddk.....", "khhllddk.....", "khhllddk.....", ".kkkkkk......"], "crownBrazier": ["...............", ".......e.......", ".......k.......", "......kek......", "......kyEk.....", ".k..kkyOk.k..k.", "kgkkgkegekGkkGk", "kgggeEeEeEeGGGk", ".kiaiIIIIIjajk.", ".kgggGGrGGGgok.", ".kiiiIIIIIjjjk.", ".kiaiIIIIIjajk.", "..kJJJJJJJJJk..", "..kjkkkjkkkjk..", ".kjk..kjk..kjk.", ".kjk..kjk..kjk.", ".kGk..kGk..kGk.", "..k....k....k.."], "feastTable": ["............kpkpkkpk..............", ".............kkgGkk...............", "............kgkgGkGk..............", "......k..kkk.kggGGk........k......", ".....kjkknNNk.kgGk......kkkgk.....", ".kkkkiiiinNNkkGGGGkkkkkkgGGkRkkkk.", "kaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaak", "kAArAArAArAARAARAARAARAARAARAARAAk", "krrrrrrrrrRRRRRRRRRRRRRRRRRRRRRRRk", "krrrrrrrrrRRRRRRRRRRRRRRRRRRRRRRRk", "kRRRRRRRRRRRRRRRqqERRRRRRRRRRRRRRk", "kRRRRRRRRRRRRRRqkkkRRRRRRRRRRRRRRk", "kqqqqRqqqqRqqqqk..kqRqqqqRqqqqRqqk", ".kkwWqkkkkqkkkk....kqkkkkqkkkkwWk.", "..kwWk....k.........k....k...kwWk.", "..kwWk.......................kwWk.", "..kwWk.......................kwWk.", "...kk.........................kk.."], "feastChair": [".kgk....k...", ".kwakkkkGk..", ".kwrrRRRWk..", ".kwrGGGRWk..", ".kwrrRRRWk..", ".kwrrRRRWk..", ".kwrrRRRWk..", ".kwrrRRRWk..", ".kwrrRRRWk..", ".kwWkkkkWk..", ".kwWk..kWk..", ".kwWkkkkWk..", ".krrrrrrrrk.", ".kRRRRRRRRk.", ".kWWWWWWWWk.", ".kwkkkkkkWk.", ".kwk....kck.", ".kwk.....kkk", ".kwk.....kaa", "..k.......kk"], "dGold": ["..............", "....kkkkk.....", "..kkGGGGGkk...", ".kOygggggGGk..", "kGGgggggggGGkk", "kGGGgggggGGkGG", "GkkkGGGGGkk.kk"], "dCoins": ["....kk......", "...kgGk..kk.", ".kkkGok.kgGk", "kgGkkkkkkGok", "kGok.kgGkkgG", ".kk..kGokkGo"], "dSteps": ["....................", "....................", "....................", ".....d.......d......", ".....dd......dd.....", ".....dd......dd.....", ".d...dd..d...dd..d..", ".dd...D..dd...D..dd.", ".dd......dd......dd.", ".dd......dd......dd."], "dEdict": [".kkkkk......", "kpppppkkkk..", "kpppppPPPPk.", "kppNNNNNNPk.", "kpppppPPNPk.", ".kpNNNNNNk..", ".kppppPPCEk.", ".kppRpPPPCk.", ".kppppkCCk..", "..kkkk.kk..."], "dShards": [".......k......", "......kpk.....", ".....knnk.....", ".kkk.kNNk.....", "knnnk.kk.kkk..", "kNNNkk..knnnk.", ".kkknnk.kNNNk.", "...kNNk..kkk.."], "dCarpet": ["kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.kk.k....", "RRRRRRRRRRRRRRRRRRRRRRRRaRRRRRakqqkqk...", "GGGGGGGGGGGGGGGGGGGGGGGGGGaaGaaqqGaAak..", "rrrrrrrrrrrrrrrrrrrarAarrrrrrraarqGrGkkk", "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrraArqArAkAA", "rrrrrrrrrrrrrrrrrrrrrrrararrAarArraArqAA", "rrrrGrrrrrGrrrrrGrrrrrGrraaAArArraqaaEEE", "rrrrGrrrrrGrrrrrGrrrraGrrrrrGarqrAraAaqA", "rrrrrrrrrrrrrrrrrrrrrrrrrrrrAarAraaaaaAa", "rrrrrrrrrrrrrrrrrrrrraArrrrrrArrarAAakAq", "rrrrrrrrrrrrrrrrrrrrrrrrrraraArGrrrGGkkk", "GGGGGGGGGGGGGGGGGGGGGGaGGGGGGGGqGGaAAk..", "RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRkqqakk...", "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.kkk....."]};
  const APAL = {"A": "#a8a296", "C": "#1a1410", "D": "#34312d", "E": "#d0501c", "G": "#a08038", "I": "#55535c", "J": "#26252b", "N": "#7a5034", "O": "#f0dc98", "P": "#9a8a6a", "R": "#7a2428", "W": "#4a3a2e", "a": "#d4cec2", "c": "#2e241c", "d": "#4e4a44", "e": "#ff9a40", "g": "#d8b860", "h": "#8e887e", "i": "#7c7a84", "j": "#3a3940", "k": "#0b0a09", "l": "#6e6860", "n": "#b07a50", "o": "#6e5626", "p": "#c8b898", "q": "#4e181c", "r": "#a83a34", "s": "#5a6670", "w": "#6a5240", "y": "#ffe08a"};
  function lamp() {
    const v = Math.random() < 0.72 ? 'lamp0' : 'lamp1', c = gCanvas(fromRows(ART[v]), APAL), pole = 12, half = Math.max(pole, c.width - pole), flip = Math.random() < 0.5;
    const [o, g] = mkCanvas(half * 2, c.height); if (flip) { g.translate(half * 2, 0); g.scale(-1, 1); } g.drawImage(c, half - pole, 0); return o;
  }
  // ---------------- 39 · 40 · 41 서 있는 소품 (재빛으로 바꾸지 않고 제 색 그대로 — raw)
  const BPAL = Object.assign({}, APAL, { r: '#2e4e8e', R: '#203a6e', q: '#121a30' }); // v3.29 4장 왕실 천은 파란색 (문장 깃발과 같은 색)
  for (const k of ['royalBanner', 'crownBrazier', 'feastTable', 'feastChair']) PROP_MAPS[k] = [ART[k], k === 'crownBrazier' ? APAL : BPAL];
  Object.assign(PROPS, {
    royalBanner: { r: 6, foot: 1, raw: true },
    crownBrazier: { r: 9, foot: 1, raw: true, light: { r: 90, c: '255,150,60', ca: 0.2, dy: -16 } },
    feastTable: { w: 60, h: 10, foot: 1, raw: true }, feastChair: { r: 7, foot: 1, raw: true },
  });
  // ---------------- 43 바닥 자국 (성채 뼈 · 해골 · 촛불 · 깔개 · 융단 대신): 녹은 금 · 금화 · 재 발자국 · 포고문 · 항아리 조각 · 탄 행렬 융단
  function decor(g, R) {
    const W0 = A.x1 - A.x0, H0 = A.y1 - A.y0, area = W0 * H0 / 540000, D = k => fromRows(ART[k]);
    const spot = (pad, r) => { for (let i = 0; i < 30; i++) { const x = rand(A.x0 + pad, A.x1 - pad), y = rand(A.y0 + pad, A.y1 - pad); if (decFree(x, y, Math.max(r, 6))) return { x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2 }; } return null; };
    const put = (k, p) => { const m = D(k); gPaint(g, Math.random() < 0.5 ? m : m.map(r => r.slice().reverse()), APAL, p.x - m[0].length, p.y - m.length); };
    const big = ['hall', 'greathall', 'court', 'plaza'].includes(R.shape);
    // v3.29 탄 행렬 융단 · 떨어진 포고문 제거 · 바닥 자국 빈도 줄임 (다른 장에 비해 지저분해 보이던 문제)
    for (let i = 0; i < randi(0, 2) * area; i++) { const p = spot(30, 12); if (p) put('dGold', p); }
    for (let i = 0; i < randi(0, 2) * area; i++) { const p = spot(24, 10); if (p) put('dCoins', p); }
    for (let i = 0; i < randi(0, 2) * area; i++) { const p = spot(24, 10); if (p) put('dShards', p); }
    for (let i = 0; i < randi(0, 1) * area + 1; i++) { const p = spot(40, 18); if (p) put('dSteps', p); }
    for (let i = 0; i < 3 * area; i++) { const p = spot(10, 0); if (p) { g.fillStyle = pick(['#2a2731', '#3a3642', '#4d4858']); g.fillRect(p.x, p.y, 2 * randi(1, 3), 2 * randi(1, 2)); } } // 잔해 조각
  }
  { const o = ashCityFloor; ashCityFloor = function (g, R) { o(g, R); if (G.stage === 4 && R && R.type !== 'altar' && !(G.dun && G.dun.forge)) withDecor(g, R, () => decor(g, R)); }; } // 재를 덮은 뒤에 (제 색 그대로)
  return { junk, lamp, decor, ROWS, PAL, ART, APAL };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 22_house4.js (v2.88) : 4장 고유 벽 장애물 「불탄 집」 (시안 _작업자료/시안/4장_성벽_집_적용예시2.html)
// 위에서 본 기와 지붕(용마루 · 내려앉은 구멍 · 재) + 정면(목조 벽 · 6×7 창 · 7×11 문 · 돌 밑단). 폭 24칸 미만이면 05에서 성벽 덩어리로
const HOUSE4 = (() => {
  const PAL = { k: '#0b0a09', a: '#d4cec2', A: '#a8a296', h: '#8e887e', l: '#6e6860', d: '#4e4a44', D: '#34312d', w: '#6a5240', W: '#4a3a2e', c: '#2e241c', C: '#1a1410',
    i: '#7c7a84', I: '#55535c', j: '#3a3940', J: '#26252b', g: '#d8b860', G: '#a08038', o: '#6e5626', O: '#f0dc98', r: '#a83a34', R: '#7a2428', q: '#4e181c',
    e: '#ff9a40', E: '#d0501c', y: '#ffe08a', b: '#56545c', B: '#3c3b42', s: '#5a6670', p: '#c8b898', P: '#9a8a6a', n: '#b07a50', N: '#7a5034', t: '#8a745c', T: '#6a5846', u: '#4c4034', U: '#2c2620' };
  const hn = (x, y, s = 0) => { const v = Math.sin(x * 12.9898 + y * 78.233 + s * 37.7) * 43758.5453; return v - Math.floor(v); };
  // 집 정면 (x0..x1, y0..y1 칸) — 위 목조 · 아래 돌 · 빈 창 · 문
  function facade(g, x0, x1, y0, y1, sd, door) {
    const stone = Math.max(3, Math.min(7, Math.round((y1 - y0) * 0.35)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let c; const t = x - x0;
      if (y > y1 - stone) { const r = y1 - y; c = r % 3 === 0 || (x + Math.floor(r / 3) * 3) % 6 === 0 ? 'D' : (t < 2 ? 'h' : 'l'); }
      else c = (t % 8 === 0 || y === y0 || y === y0 + Math.floor((y1 - stone - y0) / 2)) ? 'c' : (t % 8 < 2 ? 'w' : 'W');
      if (c === 'W' && hn(x, y, sd) < 0.08) c = 'c';
      g[y][x] = c;
    }
    // X 버팀
    for (let bx = x0; bx + 8 <= x1; bx += 16) for (let i = 1; i < 8; i++) { const y = y0 + 1 + Math.floor(i * (y1 - stone - y0 - 1) / 8); if (g[y] && g[y][bx + i] === 'W') g[y][bx + i] = 'c'; }
    // 창 (6×7: 나무 틀 · 검은 안 · 십자 창살 · 잉걸)
    const tim = y1 - stone - y0;
    const dcx = x0 + Math.floor((x1 - x0) / 2), hasDoor = door && x1 - x0 >= 22 && y1 - y0 >= 14, wxs = [];
    if (x1 - x0 >= 8) { wxs.push(x0 + 2); if (x1 - 8 > x0 + 10) wxs.push(x1 - 8); for (let wx = x0 + 15; wx + 7 < x1 - 10; wx += 13) wxs.push(wx); }
    if (tim >= 10) for (const wx of wxs) {
      if (hasDoor && wx + 6 >= dcx - 3 && wx <= dcx + 3) continue;
      const wy = y0 + 2;
      for (let y = wy; y < wy + 8; y++) for (let x = wx; x < wx + 7; x++) g[y][x] = (y === wy || y === wy + 7 || x === wx || x === wx + 6) ? 'c' : 'C';
      for (let y = wy + 1; y < wy + 7; y++) g[y][wx + 3] = 'J'; for (let x = wx + 1; x < wx + 6; x++) g[wy + 3][x] = 'J';
      g[wy + 8] && (g[wy + 8][wx] = 'w', g[wy + 8][wx + 6] = 'w'); for (let x = wx; x < wx + 7; x++) if (g[wy + 8]) g[wy + 8][x] = 'w'; // 창턱
      if (hn(wx, 1, sd) < 0.5) { g[wy + 5][wx + 1] = 'E'; g[wy + 6][wx + 2] = 'e'; g[wy + 5][wx + 5] = 'E'; }
      for (let y = wy - 1; y > y0 && y > wy - 3; y--) if (hn(wx, y, sd) < 0.6) g[y][wx + 2] = 'c'; // 창 위 그을음
    }
    // 문 (7×11: 아치 윗선 · 검은 안 · 한쪽 문짝이 비스듬히 열림)
    if (door && x1 - x0 >= 22 && y1 - y0 >= 14) { const dx = x0 + Math.floor((x1 - x0) / 2) - 3, dy = y1 - 10;
      for (let y = dy; y <= y1; y++) for (let x = dx; x < dx + 7; x++) { const arch = y === dy && (x === dx || x === dx + 6); if (arch) continue; g[y][x] = (x === dx || x === dx + 6 || y === dy) ? 'c' : 'C'; }
      for (let y = dy + 1; y <= y1; y++) g[y][dx + 1] = 'w'; g[dy + 5][dx + 1] = 'j'; // 열린 문짝
      g[dy + 6][dx + 5] = 'E'; }
  }
  // v3.19 나열 집 정면: 캐릭터 키(약 14칸)에 맞춘 문 10×16 · 창 8×9
  function facade2(g, x0, x1, y0, y1, sd) {
    const stone = Math.max(3, Math.min(6, Math.round((y1 - y0) * 0.3))), w = x1 - x0 + 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let c; const t = x - x0;
      if (y > y1 - stone) { const r = y1 - y; c = r % 3 === 0 || (x + Math.floor(r / 3) * 3) % 6 === 0 ? 'D' : (t < 2 ? 'h' : 'l'); }
      else c = (t === 0 || t === w - 1 || y === y0) ? 'c' : (t % 8 < 2 ? 'w' : 'W');
      if (c === 'W' && hn(x, y, sd) < 0.08) c = 'c'; g[y][x] = c; }
    const rows = y1 - y0 + 1, two = rows >= 28, DW = 10, DH = two ? Math.min(16, rows - 13) : Math.min(16, rows - 4), WW = 8, WH = 9, pos = pick(w >= 30 ? [0, 1, 2] : [0, 2]);
    const dx = pos === 0 ? x0 + 4 : pos === 2 ? x1 - 3 - DW : x0 + ((w - DW) >> 1), dy = y1 - DH + 1;
    if (two) for (let x = x0 + 1; x < x1; x++) { g[y0 + 12][x] = 'c'; if (g[y0 + 11][x] !== 'c' && x % 2) g[y0 + 11][x] = 'w'; } // 층 사이 들보
    // 문: 나무 문틀 · 위 인방 · 검은 안 · 비스듬히 열린 문짝 · 문턱 돌
    for (let y = dy; y <= y1; y++) for (let x = dx; x < dx + DW; x++) g[y][x] = (x === dx || x === dx + DW - 1 || y === dy) ? 'c' : 'C';
    for (let x = dx - 1; x <= dx + DW; x++) if (x > x0 && x < x1) g[dy - 1][x] = 'w';
    for (let y = dy + 1; y <= y1; y++) { g[y][dx + 1] = 'w'; g[y][dx + 2] = y % 4 === 0 ? 'c' : 'W'; if (y > dy + 2) g[y][dx + 3] = 'c'; }
    g[dy + (DH >> 1)][dx + 2] = 'j'; g[y1][dx + 4] = 'D'; g[y1][dx + 5] = 'l'; g[y1][dx + 6] = 'D'; g[y1][dx + 7] = 'D';
    if (hn(dx, 5, sd) < 0.6) { g[y1 - 3][dx + 7] = 'E'; g[y1 - 2][dx + 6] = 'e'; }
    // 창 (창틀 · 십자 창살 · 창턱 · 그을음): 2층은 폭 전체에 고르게, 1층은 문을 피해
    const spread = (a, b, out) => { const n = Math.min(3, Math.floor((b - a + 5) / (WW + 5))); if (n < 1) return; const gap = (b - a + 1 - n * WW) / (n + 1); for (let i = 0; i < n; i++) out.push(Math.round(a + gap * (i + 1) + WW * i)); };
    const win = (wx, wy, H) => { for (let y = wy; y < wy + H; y++) for (let x = wx; x < wx + WW; x++) g[y][x] = (y === wy || y === wy + H - 1 || x === wx || x === wx + WW - 1) ? 'c' : 'C';
      for (let y = wy + 1; y < wy + H - 1; y++) { g[y][wx + 3] = 'J'; g[y][wx + 4] = 'J'; } for (let x = wx + 1; x < wx + WW - 1; x++) g[wy + 4][x] = 'J';
      for (let x = wx - 1; x <= wx + WW; x++) if (x > x0 && x < x1) g[wy + H][x] = 'w';
      if (hn(wx, wy, sd) < 0.45) { g[wy + H - 3][wx + 1] = 'E'; g[wy + H - 2][wx + 2] = 'e'; g[wy + H - 3][wx + 6] = 'E'; }
      if (hn(wx, wy + 4, sd) < 0.6) { g[wy - 1][wx + 2] = 'c'; g[wy - 1][wx + 5] = 'c'; } };
    const up = [], lo = [];
    if (two) { spread(x0 + 2, x1 - 2, up); for (const wx of up) win(wx, y0 + 2, WH); spread(x0 + 2, dx - 3, lo); spread(dx + DW + 2, x1 - 2, lo); for (const wx of lo) win(wx, y0 + 14, 8); }
    else if (rows - stone >= WH + 3) { spread(x0 + 2, dx - 3, lo); spread(dx + DW + 2, x1 - 2, lo); for (const wx of lo) win(wx, y0 + 3, WH); }
  }
  // 장애물: 무너진 집 (위에서 본 지붕/벽 윗면 hc칸 + 정면 HH칸) — genWallBlock과 같은 배치 규칙
  function gen(wc, hc) {
    const HH = 24, W0 = wc + 2, H0 = hc + HH + 2, g = mkGrid(W0, H0), sd = rand(0, 99);
    const roof = Math.min(wc, hc) >= 10, horiz = wc >= hc;
    for (let y = 1; y <= hc; y++) for (let x = 1; x <= wc; x++) {
      let c;
      if (roof) { // 기와 지붕 (용마루 · 경사 · 위 경사는 밝게) + 불타 내려앉은 구멍
        const u = horiz ? y - 1 : x - 1, L = horiz ? hc : wc, v = horiz ? x : y, mid = Math.floor(L / 2);
        if (u === mid) c = 'j';
        else { const up = u < mid, row = Math.abs(u - mid) % 2; c = row === 0 ? (up ? 'i' : 'b') : (up ? 'b' : 'B'); if ((v + (Math.floor(Math.abs(u - mid) / 2) % 2) * 2) % 4 === 3) c = up ? 'J' : 'J'; }
      } else { // 얇은 벽 윗면: 무너진 벽돌 · 재
        c = (x + (y % 2) * 2) % 4 === 0 ? 'D' : (hn(x, y, sd) < 0.3 ? 'h' : 'l');
      }
      g[y][x] = c;
    }
    if (roof) { const nH = Math.max(1, Math.round(wc * hc / 700)); // 내려앉은 구멍: 검은 속 · 탄 서까래 · 잉걸
      for (let k = 0; k < nH; k++) { const cx = randi(4, wc - 4), cy = randi(3, hc - 3), rx = randi(3, 6), ry = randi(2, 4);
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { if (y < 1 || y > hc || x < 1 || x > wc) continue; const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hn(x, y, sd) - 0.5) * 0.5; if (q > 1) continue; g[y][x] = (x - cx + 20) % 4 === 0 ? 'c' : 'C'; }
        g[cy][cx] = 'E'; if (cx + 1 <= wc) g[cy][cx + 1] = 'e'; } }
    for (let x = 1; x <= wc; x++) { if (hn(x, 2, sd) < 0.55) g[1][x] = 'a'; else if (hn(x, 3, sd) < 0.5) g[1][x] = 'A'; } // 위에 쌓인 재
    for (let x = 1; x <= wc; x++) g[hc + 1][x] = 'C'; // 처마 그늘
    facade(g, 1, wc, hc + 2, hc + HH, sd, true);
    for (let x = 1; x <= wc; x++) if (hn(x, 9, sd) < 0.3) { g[1][x] = '.'; }
    return { g: gOutline(g), HH };
  }
  // v3.19 긴 벽: 한 채를 길게 늘이지 않고 모양이 다른 집 여러 채를 나란히 (지붕 모양 3가지 · 지붕 빛 3가지 · 벽 2가지 · 높이 3가지 · 굴뚝)
  function genRow(wc, hc) {
    const EXT = Math.max(0, 20 - hc), HHM = 32 + EXT, W0 = wc + 2, H0 = hc + HHM + 4, g = mkGrid(W0, H0), segs = []; // v3.29 지붕 기본 두께: 바닥 자리(hc)가 얕아도 지붕은 최소 20칸 — 모자란 만큼 뒤쪽(위)으로 더 그림 (판정은 그대로)
    // 구역을 묶는 보도블록 단 (집 사이 틈과 앞 턱에 보임): 윗면 포석 · 앞면 턱
    for (let y = HHM + 1; y <= hc + HHM + 2; y++) for (let x = 1; x <= wc; x++) { const r = y - HHM - 1; g[y][x] = y > hc + HHM ? (y === hc + HHM + 1 ? (x % 7 === 0 ? 'u' : 't') : (x % 7 === 0 ? 'U' : 'u')) : (r % 4 === 0 || (x + (Math.floor(r / 4) % 2) * 3) % 6 === 0) ? 'U' : (hn(x >> 1, Math.floor(r / 4), 7) < 0.22 ? 't' : hn(x, y, 3) < 0.1 ? 'A' : hn(Math.floor((x + (Math.floor(r / 4) % 2) * 3) / 6), Math.floor(r / 4), 5) < 0.3 ? 'u' : 'T'); }
    const props = []; // [틈 x0, x1, 종류]
    { let n = Math.max(1, Math.round((wc + 6) / (42 + 6))), gaps; for (;;) { gaps = []; for (let i = 0; i < n - 1; i++) gaps.push(n === 2 ? (Math.random() < 0.6 ? 11 : 4) : (i % 2 === 1 || (n === 3 && i === 0 && Math.random() < 0.5) ? 11 : 4)); if (n <= 1 || (wc - gaps.reduce((a, b) => a + b, 0)) / n >= 32) break; n--; }
      const tot = wc - gaps.reduce((a, b) => a + b, 0), ws = []; let left = tot; for (let i = 0; i < n; i++) { const w = i === n - 1 ? left : Math.max(32, Math.min(left - 32 * (n - 1 - i), Math.round(tot / n) + randi(-6, 6))); ws.push(w); left -= w; }
      let x = 1; ws.forEach((w, i) => { segs.push([x, x + w - 1]); x += w; if (i < n - 1) { if (gaps[i] > 4) props.push([x, x + gaps[i] - 1, pick(['lamp', 'lamp', 'barrel'])]); x += gaps[i]; } }); } // 집 사이 4칸(8px) · 가끔 11칸 틈에 가로등 / 통 / 죽은 나무
    const TILE = [['i', 'b', 'B', 'J', 'j'], ['h', 'l', 'd', 'D', 'D'], ['n', 'N', 'q', 'c', 'q']];
    let pH = -1, pS = -1, pT = -1;
    segs.forEach(([x0, x1], si) => { const sd = rand(0, 99), w = x1 - x0 + 1;
      let HH, style, tile; do { HH = pick([26, 29, 32]); } while (HH === pH && segs.length > 1); style = 1; do { tile = randi(0, 2); } while (tile === pT && segs.length > 1); pH = HH; pS = style; pT = tile;
      const d = HHM - HH, T = TILE[tile], ry0 = 1 + d - EXT, ry1 = hc + d, deep = hc + EXT >= 10, cx = (x0 + x1) >> 1, drop = deep ? Math.min(8, Math.round(w / 6)) : 0, top = x => ry0 + Math.floor(Math.abs(x - cx) * drop / Math.max(1, (w >> 1))); // 뒤쪽 끝은 ㅅ자
      for (let y = ry0; y <= ry1; y++) for (let x = x0; x <= x1; x++) { let c; if (y < top(x)) continue;
        if (!deep) c = (x + (y % 2) * 2) % 4 === 0 ? T[3] : (hn(x, y, sd) < 0.3 ? T[0] : T[1]);
        else if (style === 1) { const u = x - cx; c = u === 0 ? T[4] : (Math.abs(u) % 2 === 0 ? (u < 0 ? T[0] : T[1]) : (u < 0 ? T[1] : T[2])); if ((y + (Math.floor(Math.abs(u) / 2) % 2) * 2) % 4 === 3) c = T[3]; } // 앞뒤로 뻗은 용마루 (왼쪽 경사 밝음)
        else { const mid = ry0 + ((ry1 - ry0) >> 1), u = y - mid; c = u === 0 ? T[4] : (Math.abs(u) % 2 === 0 ? (u < 0 ? T[0] : T[1]) : (u < 0 ? T[1] : T[2])); if ((x + (Math.floor(Math.abs(u) / 2) % 2) * 2) % 4 === 3) c = T[3]; } // 가로 용마루
        g[y][x] = c; }
      if (deep) { const burnt = Math.random() < 0.35, nH = burnt ? 2 : (Math.random() < 0.5 ? 1 : 0); // 내려앉은 구멍 (불탄 집은 크게)
        for (let k = 0; k < nH; k++) { const hx = randi(x0 + 4, x1 - 4), hy = randi(ry0 + drop + 2, Math.max(ry0 + drop + 2, ry1 - drop - 3)), rx = burnt ? randi(5, 8) : randi(3, 5), ry = burnt ? randi(3, 5) : randi(2, 3);
          for (let y = hy - ry; y <= hy + ry; y++) for (let x = hx - rx; x <= hx + rx; x++) { if (y < top(x) + 1 || y > ry1 - drop + (top(x) - ry0) - 1 || x < x0 + 1 || x > x1 - 1) continue; const q = ((x - hx) / rx) ** 2 + ((y - hy) / ry) ** 2 + (hn(x, y, sd) - 0.5) * 0.5; if (q > 1) continue; g[y][x] = (x - hx + 20) % 4 === 0 ? 'c' : 'C'; }
          if (g[hy] && hx <= x1 - 2) { g[hy][hx] = 'E'; g[hy][hx + 1] = 'e'; } }
        if (Math.random() < 0.6 && w >= 20) { const kx = pick([x0 + 4, x1 - 7]), ky = top(kx + 1) + 2; for (let y = ky; y < ky + 6 && y <= ry1; y++) for (let x = kx; x < kx + 4; x++) g[y][x] = y === ky ? 'C' : y === ky + 1 ? 'a' : x === kx ? 'h' : x === kx + 3 ? 'D' : 'l'; } } // 굴뚝
      for (let x = x0; x <= x1; x++) { const ty = top(x); if (hn(x, 2, sd) < 0.55) g[ty][x] = 'a'; else if (hn(x, 3, sd) < 0.5) g[ty][x] = 'A'; if (!drop && hn(x, 9, sd) < 0.25) g[ty][x] = '.'; }
      if (!drop) for (let x = x0; x <= x1; x++) g[ry1 + 1][x] = 'C'; // 처마 그늘
      facade2(g, x0, x1, ry1 + 2, hc + HHM, sd);
      const plaster = Math.random() < 0.5, wl = plaster ? 'p' : 'w', wd = plaster ? 'P' : 'W';
      if (plaster) for (let y = ry1 + 2; y <= hc + HHM; y++) for (let x = x0; x <= x1; x++) { if (g[y][x] === 'W') g[y][x] = 'P'; else if (g[y][x] === 'w') g[y][x] = 'p'; } // 회벽 집
      if (drop) { // 앞 박공: 지붕 앞끝도 뒤끝과 같은 기울기의 ㅅ자 — 그 아래 삼각 벽이 정면 벽과 폭 · 재질이 이어짐
        const bot = x => ry1 - drop + (top(x) - ry0);
        for (let x = x0; x <= x1; x++) { const bt = bot(x); for (let y = bt + 1; y <= ry1 + 1; y++) g[y][x] = y === bt + 1 ? 'C' : (x === x0 || x === x1) ? 'c' : y === bt + 2 ? 'c' : x === cx ? 'c' : ((x - x0) % 8 < 2 ? wl : wd); }
        if (drop >= 5) { g[ry1 - drop + 4][cx - 1] = 'C'; g[ry1 - drop + 4][cx + 1] = 'C'; g[ry1 - drop + 5][cx - 1] = 'C'; g[ry1 - drop + 5][cx + 1] = 'C'; } }
    });
    const by = hc + HHM - 1, P = (x, y, c) => { if (g[y] && x >= 1 && x <= wc) g[y][x] = c; };
    for (const [a, b, kind] of props) { const mx = (a + b) >> 1;
      if (kind === 'lamp') { // 가로등: 돌 받침 · 쇠 기둥 · 가로대 · 등갓 안에 남은 불빛
        for (let x = mx - 2; x <= mx + 2; x++) { P(x, by, x === mx + 2 ? 'D' : 'l'); P(x, by - 1, x === mx - 2 ? 'a' : 'h'); } for (let y = by - 19; y <= by - 2; y++) { P(mx - 1, y, 'I'); P(mx, y, y % 6 === 0 ? 'J' : 'j'); } P(mx - 2, by - 12, 'j'); P(mx + 1, by - 12, 'j');
        for (let x = mx - 3; x <= mx + 2; x++) P(x, by - 20, 'J'); P(mx - 2, by - 21, 'j'); P(mx - 1, by - 21, 'I'); P(mx, by - 21, 'j'); P(mx - 1, by - 22, 'J');
        for (let y = by - 19; y <= by - 15; y++) for (let x = mx - 3; x <= mx + 2; x++) P(x, y, x === mx - 3 || x === mx + 2 || y === by - 15 ? 'J' : y === by - 19 ? 'O' : (x + y) % 2 ? 'y' : 'e'); P(mx - 1, by - 16, 'E'); P(mx, by - 16, 'E'); }
      else if (kind === 'barrel') { // 통 + 상자
        for (let y = by - 7; y <= by; y++) for (let x = a + 1; x <= a + 5; x++) P(x, y, y === by - 7 ? 'c' : y === by - 5 || y === by - 1 ? 'j' : x === a + 1 ? 'n' : x === a + 5 ? 'c' : 'N'); P(a + 2, by - 7, 'a'); P(a + 3, by - 7, 'A');
        for (let y = by - 4; y <= by; y++) for (let x = b - 5; x <= b - 1; x++) P(x, y, y === by - 4 ? 'w' : x === b - 5 || x === b - 1 || x - (b - 5) === y - (by - 4) ? 'c' : 'W'); }
      else { // 타 죽은 나무
        for (let y = by - 16; y <= by; y++) { P(mx - 1, y, 'c'); P(mx, y, y % 5 === 0 ? 'C' : 'W'); } P(mx + 1, by, 'c'); P(mx - 2, by, 'c');
        for (let i = 1; i <= 4; i++) { P(mx + i, by - 9 - i, 'c'); P(mx - 1 - i, by - 12 - i, 'c'); } P(mx + 5, by - 14, 'C'); P(mx + 4, by - 15, 'c'); P(mx - 6, by - 17, 'c'); P(mx - 3, by - 16, 'C'); P(mx, by - 17, 'c'); P(mx + 1, by - 18, 'c'); P(mx - 1, by - 11, 'E'); P(mx + 2, by - 10, 'a'); }
    }
    return { g: gOutline(g), HH: HHM };
  }
  return { gen, genRow, pal: PAL };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 23_sr4.js (v2.90) : 4장 특별방 시설 · 문 (시안 _작업자료/시안/4장_특별방_문_시안.html 46~50)
// 상점 노점 · 판매대 · 휘장 걸이 · 짐 더미 · 가로등 · 벽 휘장 / 피난민 천막 · 보따리 · 가구 장작 · 기둥 토막 / 근위기사 석상 · 왕관 테 화로 · 왕실 보물 · 금화와 잔 / 왕실 제단 / 북문 아치 · 옆문 · 녹아 늘어진 창살
const SR4 = (() => {
  const ROWS = {"stall": ["......................................................................", "......................................................................", "......................................................................", "......................................................................", "......................................................................", "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaak", "pppprrrrApppAArAApAAArrrAppprAAAppAArArAAAPPRARAAPPPRRARAPAAAARRPPPPAk", "pppprrrrpppprrrrpppprrrrpppprrrrpppprrrRPPPPRRRRPPPPRRRRPPPPRRRRPPPPRk", "pppprrrrpppprrrrpppprrrrpppprrrrpppprrrRPPPPRRRRPPPPRRRRPPPPRRRRPPPPRk", "ppppErrrpppprrrrpppErrrqpppprrrrpppprrrRPPPPRRRRPPPERRRREPPPRRRRPPPPRk", "qqppcrrrpppqrrrrppEkrrrkpppqrrrqpppprrrRPPPPRRRRPPqkRRRRkPPPRqRRPPqPRk", "kkpqcrrEEppkqqrqEpkkqrrkEpEkqrrkqppqqrrqqPPqERRqEEkkqRREkPPEEkRqEqcqqk", ".kEWcqEkkEEkjkEkkEkkkEEkkqkkkEEkkEqkkEEkkEEkkEEkjjjjjjjjjEqkkkqkwWckk.", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWQcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWScWWWWWcWWWWWcWWWWWcWWWWWcWWWWWyWWWWWcWWWWWcWWSWWcWWWWkwWck..", ".kwWcwwwW4cWWWWWcWWWWWcWWWWWcWWWWWcWWWWWeWWWWWcWWWWWcWWLWWcWWWWkwWck..", ".kwWcwww234WWWWWcWWWWMMMWWWWcWWWWWcWWWyWKWWWWWcWWWWWcW666WcWWWWkwWck..", ".kwWcwww134WWWWWcWWWLLLLLWWWcWWWWWcWWWeWKWyWWWcWWWWWcW666WcWWWWkwWck..", ".kwWcwww234WWWWWcWWWQ1SSTWWWcWWWWWcWWWKWKWeWWWcWWWWWc51667cWWWWkwWck..", ".kwWcwww234WWWWWcWWWQSSSTWWWcWWWWWcWWWKWKWKWWWcWWWWWc56667cWWWWkwWck..", ".kwWcwww234WWWWWcWWWQSSSTWWWcWWWWWcWWWKWKWKWWWcWWWWWc56667cWWWWkwWck..", ".kwWcwww244UUUUUUUUUQTTTTUUUUUUUUUUUUGGGGGGGUUUUUUUUUU777UUUUUUkwWck..", ".kwWcwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWkwWck..", ".kwWccccccccccccccccccccccccccccccccccccccccccccccccccccccccccWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWKLLMWWWWWcWWWWkwWck..", ".kwWcwwwWWOOOOOOOOWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWKKLLMMWWWWcWWWWkwWck..", ".kwWcwwwWWggggggggWWWWcWWWWWcWgWggcgWWWWcWWWWWcWKK1LMMWWWWcWWWWkwWck..", ".kwWcwwwWWoQQOgQQoWWWWcWWWWWcWOOOOOOWWWWcWWWWWcWKKLLMMWWWWcWWWWkwWck..", ".kwWcwwwWWoSSGSSSoWWWWcWWWWWcWgg35ggWWWWcWWWWWcWKKLLMMWWWWcWWWWkwWck..", ".kwWcwwwWWooooooooUUUUUUUUUUUUGGGGGGUUUUUUUUUUUUUKLLMUUUUUUUUUUkwWck..", ".kwWcwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwWkwWck..", ".kwWccccccccccccccccccccccccccccccccccccccccccccccccccccccccccWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWWWc67WWWcWWWWWcWWWWWcWWWWWcWWWWWcWWWWkwWck..", ".kwWcwwwWWcWWWWWcWWWWWcWWWW34g790WcWWWWWcWWWWWcWWWWMMMWWWWcWWWWkwWck..", ".kwWcww8180B1BHWcWWWWWcWWWWg467g0WcWWWWWcWWWWWcWWWLLLLLWWWcWWWWkwWck..", ".kwWcww8990BFFHWcWWWWWcWWWW346790WcWWWWWcWWWWWcWWWK1LLMWWWcWWWWkwWck..", ".kwWcww8880BBBHWcWWWWWcWWWW346790WcWWWWWcWWWWWcWWWKLLLMWWWcWWWWkwWck..", ".kwWcww8990BFFHWcWWWWWcWWWW346790WcWWWWWcWWWWWcWWWKLLLMWWWcWWWWkwWck..", ".kwWcww8880BBBHUUUUUUUUUUUU346790UUUUUUUUUUUUUUUUUKMMMMUUUUUUUUkwWck..", ".kwWAkAkAAkAkkkAAAAkAAkkAkAkAkAAkAkkkAAkAkkAkkkkAkAAkkAAAkkAkkAkwWck..", ".kwWckk.kk.k...kkkk.kk..k.k.k.kk.k...kk.k..k....k.kk..kkk..k..kkwWck..", "..kkk...........................................................kkk...", "......................................................................", "......................................................................"], "counter": ["..............................kkk.....................", "......kk....kk...............kggGk......kk....kk......", ".kkkkkgGkkkkgGkkkkkkkkkkkkkkkkggGkkkkkkkgGkkkkgGkkkkk.", "kwaaawwaaaaawawaaawwwwawwawawaaaaaaawwaawwwaawwaawwaak", "kwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwk", "kcWWrrrrrrrrrrrrrrrrRRREREEERERRRRRRRRRRRRRRRRRRRRWWWk", "kcWWrrrrrrrrrrrrrrrrRRRWEWWWEWRRRRRRRRRRRRRRRRRRRRWWWk", "kcWWrrrrrrrrrrrrrrrrRRRWWWWWcWRRRRRRRRRRRRRRRRRRRRWWWk", "kcWWrrrrrrrrrrrrrrrrRqEWWWWWcWEqRqqqRqqqRqqqRqqqRqWWWk", "kcWWrWWWrWcWrWWWrWWcqWWWWWWWcWWWqWWWqcWWqWWWqWcWqWWWWk", "kcWWWWWWWWcWWWWWWWWcWWWWWWWWcWWWWWWWWcWWWWWWWWcWWWWWWk", ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk."], "banner": ["gkkkkkkkkkkkkkkG", "jjjjjjjjjjjjjjjj", "JJJJJJJJJJJJJJJJ", "kkGrrrrrRRRRRGkk", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrggRRgRRGk.", ".kGrrGgGRRGRRGk.", ".kGrrrggggGRRGk.", ".kGrrGGggGRRRGk.", ".kGrrrrggGRRRGk.", ".kGrrrgGGRRRRGk.", ".kGrrrGrGgRRRGk.", ".kGrrGrrRGGRRGk.", ".kGrrrrrkRRRRGk.", ".kGrrrrrRkRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRRRGk.", ".kGrrrrrRRRqRGk.", ".kGrrrkrRRRkqGk.", ".kGrrrrrRRRkkGk.", ".kGrrrrrRRRkkGk.", ".kGrrrrrRREkkGk.", ".kGrqrrrRRk.kqk.", ".kGrqrrrRRk.kEk.", ".kGrkrrrRRk..k..", ".kGrkqrrqRk.....", ".kGrkqqEqEk.....", ".kGqkkkkkk......", ".kEqk...........", "..kk............", "................", "................", "................", "................", "................", "................"], "log": ["..................................", "...kkkkkkkkkkkkkkkkkkkkkkkkkkkkk..", "..kdaaaaaaaaaaaaaaaaaaaaaaaaahddk.", ".kdddhlhhhhlhhhhlhhhhlhhhhlhhhlldk", ".kdddhlhhhhlhhhhlhhhhlhhhhlhhhlllk", ".kdddlDllllDllllDllllDllllDlhhDllk", ".kdddlDllllDllllDllllDllllDllllDlk", ".kdddlDllllDllllDllllDllllDllllllk", ".kddddDddddDddddDddddDddddDddllldk", "..kdddddddddddddddddddddddddddddk.", "...kkkkkkkkkkkkkkkkkkkkkkkkkkkkk..", ".................................."], "statue": ["......................", "......................", "......................", "......................", "...........k..........", "..........kRk.........", ".........krkk.........", "........krrRRk........", "........krrRRk........", "........kkkkkk........", ".......kaaaaaak.......", "......kalAAlldak......", ".....kahlllllddak.....", "....kaAhllllldddak....", "....kAhhllllldddAk....", "....khDDDDDDDDDDdk....", "....khhhllDDlddddk....", "....khhhlllllddddk....", ".....khhllllldddk.....", ".kkkkkkhlllllddk......", "kGGGGGGkllllldk..k....", "krrrRRRkkkkkkkkkkgkk..", "krrrRRRhAllllAdGGGGGk.", "krGrRGRhAllllAddkikk..", "krGGGGRhAlllldddkik...", "krrrRRRhllllldddkik...", "krrrRRRDDDDDDDDDkik...", "krrrRRRhllllldddkik...", "krrrRRRhllllldddkik...", ".kkkkkhhllllldddkik...", ".....khhllllldddkik...", "...kkkhhllllldddkikk..", "..kaahhhhhhhhhhhhiaak.", ".kahhhlllllllllddIddk.", ".kAhhhlllllllllddIddk.", ".khhhhlllllllllddIddk.", ".khhhhllllllllldddddk.", ".khhhhllllllllldddddk.", ".khhhhllllllllldddddk.", "..kkkkkkkkkkkkkkkkkk.."], "brazier": ["................", "................", ".......k........", ".k..k.kOk.k..k..", "kgkkgkkgkkGkkGk.", "kggggggGGGGGGGGk", ".kiiiIIIIIjjjjk.", ".kiiiIIIIIjjjjk.", ".kiiiIIIIIjjjjk.", ".kiiiIIIIIjjjjk.", "..kkkkiijjkkkk..", ".....kiijjk.....", ".....kiijjk.....", ".....kiijjk.....", ".....kiijjk.....", ".....kiijjk.....", ".....kiijjk.....", ".....kiijjk.....", "....kkiijjkk....", "...khhhdddddk...", "...khhhdddddk...", "....kkkkkkkk...."], "gold": ["......................................", "......................................", "......................................", "......................................", "......................................", "......................................", "......................................", "......................................", "................k........kkkk.........", "............k..kOk..k...kOgGAk........", "...........kOk.kgk.kgk..kggGGk........", "...........kgk.kgk.kGk..kggGGk........", "...........kgkkkgkkkGk...kGok.........", "...........kgArggGsAGk...kGkk.........", "...........kGGGGGooookkkkGGGGk........", ".........kkkOGOGOGOGgGgGgGgkkk........", ".......kkGoAoGoGoGoGoGoGoGoGoGkk......", ".....kkrAGOGOGOGOGOGgGgGgGgGGGAAkk....", "....kGAGoGoGoGoGoGoGoGoGoGoGoGosoGk...", "...kAGOGOGOGOGOGOGOGgGgGgGgGGGGGGGGk..", "..kAoGoGoGoGoGoGoGoGoGrGoGoGoGoGoGoGk.", "..kGOGOGOGOGOGOGOGOGgGgGgGgGGGGGGGGGk.", "..kGoGoGoGoGoGoGoGoGoGoGoGoGoGoGoGoGk.", ".kOGGGOGOGOGOGOGOGOGgGgGgGgGGGGGGGGGGk", "..kkokkkkkkkkkkkkkkkkkkkkkkkkkkkkGkkk.", "....k...........................kok..."], "coins": ["........................", "........................", "........................", "........................", "........................", "........................", "........................", ".........k..............", ".....kkkkGkkkk..........", "...kkGOGOGgGgGkkkkkkk...", "..kGoGoGoGoGoGogggggGk..", "..kGOGOGOGgGgGGGGGGGok..", ".koGoGoGoGoGoGoGokkkk.kk", ".kOGOGOGOGgGgGGGGk.kkkgG", "kgGkkkkkkkkkkkkkk.kgGkkk", ".kk................kk..."], "altar": [".....kpPk.................................kpPk....", ".....kpPk.................................kpPk....", ".....kpPk.................................kpPk....", "....kkpPkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkpPk....", ".kkkGrGGrrrrrrrrrrrrrrrrrRRRRRRRRRRRRRRRRRRGGRkkk.", "khhhrrrrrrrrrrrrrrrrrrrrrRRRRRRRRRRRRRRRRRRRRRhhhk", "klllrrrrrrrrrrrrrrrrrrrrrRRRRRRRRRRRRRRRRRRRRRlllk", "klllrrrrrrrrrrrrrrrrrrrrrRRRRRRRRRRRRRRRRRRRRRlllk", ".kllEEqrqEqrrrrrqrqqqErqqqERqqqqRERRRRqqEqRqqEDDk.", ".kGGGGGqGGGrrrrrGqGGGGqGGGGqGGGGqGRRRRGGGGEGGGGGk.", ".klDllGldddErEEqdddddddddDdGddddddqEqRddDDDDGDDDk.", ".klDllGlddddqdoddddddddddDdGddddddddGEddDDDDoDDDk.", ".klDllGlddddddDddddddddddDdGddddddddodddDDDDDDDDk.", ".klDllolddddddDddddddddddGdGddddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddGdddDdodGddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddGGGGGGGGGddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddddddDddddddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddddddDddddddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddddddDddddddddddDdddDDDDDDDDk.", ".klDllllddddddDddddddddddDddddddddddDdddDDDDDDDDk.", ".kGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGk.", ".klAAllAddAdAAdAddAddAAAdAdddAdAAdddAAdAAAADDDADk.", "..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..", ".................................................."], "arch": ["........kkaaggGaakk........", "......kkaalgggGGlaakk......", ".....kaalllGlOlGlAlaak.....", "....kallllllrlRllDlllak....", "...kallllcDlGllGlcllllak...", "..kaAlllcllCGCCGDlcllldak..", "..khhllllCCCoCCGCCllllddk..", ".kahhllcCCCCCCCoCCCcllddak.", ".khhhllCCCCCCCCCCCCClldddk.", "kahhhllCCCCCCCCCCCCClldddak", "kAhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "kDDDDDCCCCCCCCCCCCCCCDDDDDk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "kDDDDDCCCCCCCCCCCCCCCDDDDDk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "kDDDDDCCCCCCCCCCCCCCCDDDDDk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "kDDDDDCCCCCCCCCCCCCCCDDDDDk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlCCCCCCCCCCCCCCClddddk", "kDDDDDCCCCCCCCCCCCCCCDDDDDk", "khhhhlCCCCCCCCCCCCCCClddddk", "khhhhlccccccccccccccclddddk", "khhhhlccccccccccccccclddddk", "kDDDDDcccccccccccccccDDDDDk", "khhahlcccccccccccccccldaddk", "khaAalccccccccccccccclaAadk", "kaAAAacccccccccccccccaAAAak", ".kkkkkkkkkkkkkkkkkkkkkkkkk."], "side": ["hhhhhhhhhhhhhhhhhhgGGhhhhhhhhhhhhhhhhhhh", "DlllllllDlllllllDglOlGllDlllllddDddddddd", "lllllllllllllllllllllllllllllldddddddddd", "lllllllllllllllllllllllllllllldddddddddd", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCjjjjjjjjjC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccccccccC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccccccccC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCjjjjjjjjjC", "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccccccccC", "cccccccccccccccccccccccccccccccccccccccc", "AcAccccAcAAccAAAccAAAccAAAcAcccccAcccAcc", "llllllllllllllllllllllllllllllllllllllll", "DdddddddDdddddddDdddddddDdddddddDddddddd", "dddddddddddddddddddddddddddddddddddddddd", "dddddddddddddddddddddddddddddddddddddddd"], "bars": ["iiiiiiiiiiiiiiiiiii", "jjjjjjjjjjjjjjjjjjj", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkEIkiIk", "jjjjjjjjjjjjjjjjjjj", "kiIkkiIiIiIkkiIkkiI", "kiIkEiIiIiIkkiIkkiI", "kiIkkiIiIiIkkiIkkiI", "kiIk.kiiiIk.kiIk.ki", "kiIk.kiiiIk.kiIk.ki", "kiIk.kiiiIk.kiIk.ki", "kiIkkiIiIiIkkiIkkiI", "kiIkkiIiIiEkkiIkkiI", "jjjjjjjjjjjjjjjjjjj", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kiIkiIkiIkiIkiIkiIk", "kJkkJkkJkkJkkJkkJk.", ".k..k..k..k..k..k.."]};
  const PAL = {"A": "#a8a296", "C": "#1a1410", "D": "#34312d", "E": "#d0501c", "G": "#a08038", "I": "#55535c", "J": "#26252b", "N": "#7a5034", "O": "#f0dc98", "P": "#9a8a6a", "R": "#7a2428", "W": "#4a3a2e", "a": "#d4cec2", "c": "#2e241c", "d": "#4e4a44", "e": "#ff9a40", "g": "#d8b860", "h": "#8e887e", "i": "#7c7a84", "j": "#3a3940", "k": "#0b0a09", "l": "#6e6860", "n": "#b07a50", "o": "#6e5626", "p": "#c8b898", "q": "#4e181c", "r": "#a83a34", "s": "#5a6670", "w": "#6a5240", "y": "#ffe08a", "1": "#fffaf0", "2": "#a8645a", "3": "#7e443c", "4": "#4e2826", "5": "#8ea0ac", "6": "#62747e", "7": "#3c4850", "8": "#8e9a72", "9": "#64704e", "0": "#3e4632", "B": "#9a8aa4", "F": "#6e6078", "H": "#463c4e", "K": "#e8e0cc", "L": "#c8bca0", "M": "#8e8470", "Q": "#c8a070", "S": "#9a7048", "T": "#6a4a2c", "U": "#3a2a20", "V": "#2a2018"};

  const BPAL = Object.assign({}, PAL, { r: '#2e4e8e', R: '#203a6e', q: '#121a30' }); // v3.29 특수방 깃발도 파란색
  const C = {}; const cv = k => C[k] || (C[k] = (k === 'gold' || k === 'coins') ? srArt(k, 2, SR[k]) : gCanvas(fromRows(ROWS[k]), k === 'banner' ? BPAL : PAL)); // v3.29 금 더미 · 금화는 4장 전용 그림을 버리고 다른 장 보물방 그림을 제 색 그대로 씀
  const flip = c => { const [f, g] = mkCanvas(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return f; };
  const NEW = ['stall', 'counter', 'banner', 'log', 'gold', 'coins', 'altar']; // v3.29 화로 · 갑옷 석상은 4장 전용 그림을 버리고 2장 그림을 제 색 그대로 (아래 drawSR)
  const on = k => G && G.stage === 4 && !(G.dun && G.dun.forge) && NEW.includes(k);
  const oDraw = drawSR, oRect = srRect;
  drawSR = function (s) {
    if (G && G.stage === 4 && (s.k === 'brazier' || s.k === 'statue')) { G.stage = 2; try { return oDraw(s); } finally { G.stage = 4; } } // 2장 그림 · 재빛으로 바꾸지 않음
    if (!on(s.k)) return oDraw(s);
    let c = cv(s.k);
    const x = (s.x - c.width / 2) & ~1, y = (s.y + (s.foot || 0) - c.height + 2) & ~1;
    if (s.k !== 'banner') dshRect(ctx, x + 4, s.y + (s.foot || 0), Math.max(0, Math.ceil((c.width - 8) / 2) * 2), 2, 0.5);
    ctx.drawImage(s.flip ? flip(c) : c, x, y);
    if (s.k === 'brazier') { const fl = Math.floor(time * 10 + s.x * 0.37), ph = ((fl % 4) + 4) % 4; let fc = SR_FLAME[ph]; if (!fc) fc = SR_FLAME[ph] = gCanvas(fromRows(FLAME2[ph]), { r: '#c83018', F: '#ff6a2a', f: '#ffb040', y: '#fff3c0' }); ctx.drawImage(fc, x + 4, y - 18); }
  };
  srRect = function (s) { if (!on(s.k)) return oRect(s); const c = cv(s.k), x = s.x - c.width / 2, yb = s.y + (s.foot || 0) + 2; return { x0: x, y0: yb - c.height, x1: x + c.width, y1: yb }; };
  // 문: 재를 덮은 뒤 그 위에 (제 색 그대로)
  function doors(g, R) {
    for (const d in R.doors) { if (R.doors[d] == null || hiddenDoor(R, d) || (R.sealW && R.sealW.dir === d)) continue; const p = DOOR[d];
      if (d === 'n') { g.drawImage(cv('arch'), p.x - 27, p.y - 72); archStairs(g, p.x - 27, p.y - 72); }
      else if (d === 'w' || d === 'e') g.drawImage(d === 'w' ? flip(cv('side')) : cv('side'), d === 'w' ? p.x - 80 : p.x, p.y - 28); }
  }
  // v3.29 북문 아치 안쪽: 위로 올라가는 계단이 어둠 속으로 이어짐 (성채 아치에 있던 연출) — 아래 단일수록 밝고 크게, 위로 갈수록 어둡게
  function archStairs(g, ax, ay) { const rows = ROWS.arch, open = []; rows.forEach((r, y) => { let a = -1, b = -1; for (let x = 0; x < r.length; x++) if (r[x] === 'C' || r[x] === 'c') { if (a < 0) a = x; b = x; } if (a >= 0 && y > 4) open.push([y, a, b]); });
    if (!open.length) return; const y1 = open[open.length - 1][0], y0 = Math.max(open[0][0], y1 - 17), P = (x, y, c) => { g.fillStyle = c; g.fillRect(ax + x * 2, ay + y * 2, 2, 2); };
    const ST = [['#7e786e', '#4e4a44'], ['#625d56', '#3a3734'], ['#4c4842', '#2c2a28'], ['#383532', '#211f1d'], ['#2a2826', '#181715']]; // 단마다 [디딤판 윗날, 챌판]
    // 단 높이는 위로 갈수록 낮게(원근: 5 · 4 · 3 · 3 · 2칸) — 디딤판 줄이 아치 테 돌 줄눈(4칸마다)과 겹치지 않게
    const TR = []; { let y = y1 - 1; for (const h of [5, 4, 3, 3, 2]) { TR.push(y); y -= h; } } const top = TR[TR.length - 1] - 1;
    for (const [y, a, b] of open) { if (y < top) continue; const k = TR.filter(t => t > y).length, [tr, rs] = ST[Math.min(ST.length - 1, k)]; // k: 아래에서 몇 번째 단인지
      for (let x = a; x <= b; x++) P(x, y, TR.includes(y) ? tr : x === a || x === b ? '#141312' : rs); } }
  { const o = ashCityFloor; ashCityFloor = function (g, R) { o(g, R); if (G.stage === 4 && R && R.type !== 'altar' && R.type !== 'boss') doors(g, R); }; }
  // v3.19 북문 쇠창살: 아치 문틀 뒤 홈을 타고 위에서 내려옴 — 아치 안쪽(어두운 칸)에만 보이고 돌 문틀은 가리지 않음. 아래 창끝부터 내려오고, 열릴 땐 위로 올라가 아치 속으로 사라짐
  let GATE = null;
  function gateInit() { const rows = ROWS.arch, open = []; let c0 = 99, c1 = -1, r0 = 99, r1 = -1;
    rows.forEach((r, y) => { let a = -1, b = -1; for (let x = 0; x < r.length; x++) if (r[x] === 'C' || r[x] === 'c' || ((r[x] === 'o' || r[x] === 'G') && y > 4 && x > 6 && x < 20)) { if (a < 0) a = x; b = x; } if (a >= 0) { open.push([y, a, b]); c0 = Math.min(c0, a); c1 = Math.max(c1, b); r0 = Math.min(r0, y); r1 = Math.max(r1, y); } });
    const W = c1 - c0 + 1, H = r1 - r0 + 1, [pc, g] = mkCanvas(W * 2, H * 2), path = new Path2D(); for (const [y, a, b] of open) path.rect(a * 2, y * 2, (b - a + 1) * 2, 2);
    const P = { i: '#8a8894', I: '#55535c', J: '#2e2d34', g: '#c8a850', G: '#8a6a30', o: '#5a4620', E: '#d0501c', e: '#ff9a40' }, px = (x, y, c) => { g.fillStyle = P[c]; g.fillRect(x * 2, y * 2, 2, 2); }, mid = W >> 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const m = (x - mid + 30) % 3, band = y === 5 || y === H - 9 || y === Math.round(H * 0.48);
      if (y >= H - 2) { if (m === 0) px(x, y, y === H - 1 ? 'J' : 'I'); continue; } // 아래 창끝
      if (band) px(x, y, m === 0 ? 'i' : 'I'); else if (band === false && (y === 6 || y === H - 8 || y === Math.round(H * 0.48) + 1)) px(x, y, 'J'); else if (m === 0) px(x, y, 'i'); else if (m === 1) px(x, y, 'J'); }
    { const cy = Math.round(H * 0.48) - 7; for (const [dx, dy, c] of [[-2, 0, 'g'], [0, 0, 'g'], [2, 0, 'g'], [-2, 1, 'g'], [-1, 1, 'G'], [0, 1, 'g'], [1, 1, 'G'], [2, 1, 'g'], [-2, 2, 'G'], [-1, 2, 'g'], [0, 2, 'e'], [1, 2, 'g'], [2, 2, 'o'], [-2, 3, 'o'], [-1, 3, 'G'], [0, 3, 'G'], [1, 3, 'o'], [2, 3, 'o'], [-3, 4, 'J'], [-2, 4, 'I'], [-1, 4, 'I'], [0, 4, 'I'], [1, 4, 'I'], [2, 4, 'I'], [3, 4, 'J'], [1, 5, 'o'], [1, 6, 'G']]) px(mid + dx, cy + dy, c); } // 가운데 녹아내린 왕관 장식
    for (const [x, y] of [[2, 9], [W - 4, H - 14], [mid + 4, 14]]) px(x, y, 'E');
    GATE = { pc, path, c0, r0, H }; }
  function gateN(k) { if (!GATE) gateInit(); const p = DOOR.n, ax = p.x - 27, ay = p.y - 72, off = Math.round(GATE.H * (1 - k)) * 2; if (k <= 0) return;
    ctx.save(); ctx.translate(ax, ay); ctx.clip(GATE.path); ctx.drawImage(GATE.pc, GATE.c0 * 2, GATE.r0 * 2 - off); ctx.restore(); }
  const oSeal = drawSeal;
  drawSeal = function (d, k) {
    if (!(G.stage === 4 && (d === 'n' || d === 's'))) return oSeal(d, k);
    if (d === 'n') return gateN(k); // v3.19 북문: 아치 안쪽 모양에 맞춘 내리닫이 쇠창살
    const p = DOOR[d], spr = cv('bars'), W0 = spr.width, H0 = d === 'n' ? spr.height : 42;
    const x = (p.x - W0 / 2) & ~1, y = (d === 'n' ? p.y - H0 + 2 : p.y - 6) & ~1, sh = Math.round(H0 * k) & ~1;
    if (sh > 0) ctx.drawImage(spr, 0, H0 - sh, W0, sh, x, y, W0, sh);
  };
  // 북문 아치 왕관 쐐기돌 · 녹은 금이 어둠에 묻히지 않게 작은 빛
  { const o = roomLights; roomLights = function (lights) { o(lights); const R = G && G.dun && G.dun.cur; if (G.stage === 4 && R && R.doors && R.doors.n != null && R.type !== 'boss' && R.type !== 'altar' && !(G.dun.forge) && !hiddenDoor(R, 'n') && !(R.sealW && R.sealW.dir === 'n')) lights.push({ x: DOOR.n.x, y: DOOR.n.y - 66, r: 46, a: 0.55, c: '255,200,110', ca: 0.12 }); }; }
  return { cv, ROWS, PAL };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 24_wall4.js (v2.92) : 4장 잿빛 왕도 윗벽 고유 요소 (시안 4장_윗벽_고유요소_시안.html B안)
// 벽돌 · 기둥 자리 · 창 자리 배치는 성채 그대로 두고, 기둥 · 기둥 깃발 · 창 · 벽 장식만 4장 것으로 바꾼다.
// 재로 바꾸는 단계(ashImg) 바로 뒤에 제 색으로 덧칠한다 (재 바닥 · 문보다 먼저).
const WALL4 = (() => {
  const PAL = {
    k: '#0b0a09', a: '#d4cec2', h: '#8e887e', l: '#6e6860', d: '#4e4a44', D: '#34312d', j: '#1c1a1e',
    p: '#c8b898', P: '#9a8a6a', q: '#6e604a',
    g: '#d8b860', G: '#a08038', o: '#6e5626',
    r: '#a83a34', R: '#7a2428', x: '#4a1a1c',
    e: '#ff9a40', E: '#d0501c', y: '#f0dc98',
    i: '#7c7a84', I: '#55535c', J: '#3a3940',
    w: '#5e4c3a', W: '#45372a', c: '#30261e', C: '#17120f',
  };
  const ART = {
    // 포고문: 못 하나에 걸린 왕실 포고문, 뒤에 한 장 더 · 붉은 밀랍 봉인
    edict: [
      '...kk......',
      '..kiJk.....',
      'kkkkIkkkk..',
      'kappapppakk',
      'kpqqqqqppPk',
      'kppppppppPk',
      'kplllllppPk',
      'kppppppppPk',
      'kpllllllpPk',
      'kppppppppPk',
      'kplllprrpPk',
      'kpppprRRpPk',
      'kPpPpkxRkPk',
      '.kPk.k.kkqk',
      '..k.....kk.',
    ],
    // 그을린 초상: 왕관을 쓴 인물, 얼굴만 타서 지워짐
    portrait: [
      'kkkkkkkkkkkk',
      'kgggggggggok',
      'kgjjjjjjjjok',
      'kgjjjgjgjjok',
      'kgjjjgggjjok',
      'kgjjCCCCjjok',
      'kgjECDCCEjok',
      'kgjjjCCjjjok',
      'kgjRRxhRRjok',
      'kgjRRRhRRjok',
      'kgRRRRRRRRok',
      'kgoooooooook',
      'kkkkkkkkkkkk',
    ],
    // 벽걸이 종: 쇠 팔걸이에 매단 작은 종, 금이 감 (외곽선은 gOutline)
    bell: [
      'iI.........',
      'II.........',
      'IIiiiiiI...',
      '......J....',
      '.....gGo...',
      '....gGGGo..',
      '....gGoGo..',
      '...gGGoGGo.',
      '...gGGGoGo.',
      '..gGGGGGGGo',
      '......o....',
    ],
    // 녹아내린 금 문장: 왕관과 보석이 새겨진 방패, 아래로 금이 흘러내림 (외곽선은 gOutline)
    crest: [
      '.............',
      '.gggggggggGo.',
      '.gGGGGGGGGGo.',
      '.gGGoGoGoGGo.',
      '.gGGoooooGGo.',
      '.gGGooRooGGo.',
      '.gGGGGGGGGGo.',
      '.gGGGGGGGGGo.',
      '..gGGGGGGGo..',
      '..gGGGGGGGo..',
      '..g.gGGGGo.o.',
      '..G..gGGo..o.',
      '..G...gG.....',
      '..o...gG.....',
      '......Go.....',
      '......o......',
      '.............',
    ],
    // 유골 단지 (벽감 안에 넣음, 외곽선은 gOutline)
    urnNiche: [ // v3.20 유골함을 앉힌 벽감 (항아리 · 넘친 재까지 한 장으로 구움)
      '...kkkkkkkk...',
      '..kllllllllk..',
      '.klJJJkkJJJlk.',
      'klJJJkahkJJJlk',
      'klJJkhaahkJJlk',
      'klJJJkddkJJJlk',
      'klJJkhlldkJJlk',
      'klJkhllldDkJlk',
      'klJkhlllDDkJlk',
      'klJklllldDkJlk',
      'klJhaldDDhahlk',
      'kllllkkkklllk.',
      'kkkkkkkkkkkkk.',
    ],
  };
  const SLOT = { tapestry: 'edict', shieldSwords: 'crest', portrait: 'portrait', chains: 'bell', skullNiche: 'urn' };
  const G4 = {}; for (const k in ART) G4[k] = fromRows(ART[k]);
  G4.bell = gOutline(G4.bell); G4.crest = gOutline(G4.crest);
  G4.urn = G4.urnNiche;
  const hex = s => { const v = parseInt(s.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const ashHex = s => toHex(ashPx(...hex(s)));
  // 창: 바깥 도시가 불타는 잉걸빛 + 지붕 실루엣 (9칸 × 18칸, 위는 아치)
  function genWindow() { // 돌 테 아치 창 · 창살 · 아래로 갈수록 붉게 타오르는 도시 · 지붕과 첨탑 실루엣
    return fromRows([
      '...kkkkk...',
      '..klllldk..',
      '.klxxxxxdk.',
      'kdxxxJxxxdk',
      'kdxxxJxxxdk',
      'kdxRxJxRxdk',
      'kdRxRJRxRdk',
      'kdRRRJRRRdk',
      'kdJJJJJJJdk',
      'kdRERJRERdk',
      'kdEREJEREdk',
      'kdEEEJEEEdk',
      'kdEeEJEkEdk',
      'kdeeeJekedk',
      'kdkeeJkkkdk',
      'kdkkyJkkkdk',
      'kdkkkJkkkdk',
      'klllllllldk',
      'kkkkkkkkkkk',
    ]);
  }
  const WIN = genWindow();
  // 기둥 깃발: 그을린 왕실 깃발, 아래가 타서 해짐
  const BANNER = fromRows([
    'kIiIiIiIk',
    '.kRrRRRk.',
    '.krRRRRk.',
    '.krgRgRk.',
    '.krgggRk.',
    '.krGGGRk.',
    '.krRRRRk.',
    '.krRRRRk.',
    '.krRRxRk.',
    '.kxRRRxk.',
    '.kCxRkCk.',
    '..kCkEk..',
    '...k.k...',
  ]);
  // ---------------- 기둥 (가로 11칸: 몸통 9칸 + 띠·받침이 양옆으로 1칸씩)
  function genColumn(rows, x0seed) { // 금박이 벗겨진 왕실 석주 · 세로 홈 · 머리띠와 받침 위에 쌓인 재
    const g = mkGrid(11, rows), bot = rows - 1;
    for (let y = 0; y < rows; y++) for (let x = 1; x <= 9; x++) g[y][x] = x === 1 || x === 9 ? 'k' : x === 2 ? 'h' : x === 4 || x === 6 ? 'D' : x >= 8 ? 'D' : x === 3 ? 'l' : 'd';
    const ring = (y, h2) => { for (let x = 0; x <= 10; x++) { g[y - 1][x] = 'k'; for (let k = 0; k < h2; k++) g[y + k][x] = x === 0 || x === 10 ? 'k' : k === 0 ? (x < 4 && hsh2(x0seed + x, y) > 0.3 ? 'g' : 'G') : (x > 6 || hsh2(x0seed + x, y + k) < 0.35 ? 'o' : 'G'); g[y + h2][x] = 'k'; } };
    const cap = Math.max(4, bot - 76); ring(cap, 3); for (let x = 1; x <= 9; x++) if (hsh2(x0seed + x, 3) < 0.7) { g[cap - 1][x] = x < 5 ? 'a' : 'h'; g[cap - 2][x] = hsh2(x, 4) < 0.5 ? 'k' : '.'; }
    for (let y = cap - 2; y >= 0; y--) for (let x = 1; x <= 9; x++) if (g[y][x] === '.') g[y][x] = x === 1 || x === 9 ? 'k' : x === 2 ? 'h' : x === 4 || x === 6 || x >= 8 ? 'D' : x === 3 ? 'l' : 'd';
    ring(bot - 8, 2); // v3.28 금테 아래 받침돌은 4칸 (6칸 → 반으로 줄임)
    for (let y = bot - 5; y <= bot; y++) for (let x = 0; x <= 10; x++) g[y][x] = x === 0 || x === 10 || y === bot - 5 || y === bot ? 'k' : x <= 2 ? 'l' : x >= 8 ? 'D' : 'd';
    for (let k = 0; k < 2; k++) { const cx = 3 + Math.floor(hsh2(x0seed, k) * 4), cy = cap + 10 + Math.floor(hsh2(k, x0seed) * 30); for (let s = 0; s < 3; s++) if (g[cy + s] && g[cy + s][cx + (s % 2)] !== 'k') g[cy + s][cx + (s % 2)] = 'j'; }
    return g;
  }
  const hsh2 = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  
  const FEET = []; // v3.28 기둥 받침: 바닥을 다 칠한 뒤 한 번 더 얹어 바닥에 묻히지 않게
  function paint(g, R) {
    FEET.length = 0; const T0 = A.y0 - 100, slots = PILLARS.slice(0, -1).map((x, i) => [i, Math.round((x + PILLARS[i + 1]) / 4) * 2]);
    // 창 자리: 성채 장식은 4장 장식으로, 빈 창은 잉걸빛 창으로
    for (const [i, mx] of slots) {
      if (R.sealW && Math.abs(mx - DOOR.n.x) < 110) continue;
      if (Math.abs(mx - DOOR.n.x) < (R.doors && R.doors.n != null ? 40 : 8)) { if (!(R.doors && R.doors.n != null)) g.drawImage(g.canvas, mx + 22, Math.max(0, T0 - 2), 28, 52, mx - 14, Math.max(0, T0 - 2), 28, 52); continue; } // v3.19 북문 위엔 창 · 장식 없음 · v3.29 북문 없는 방의 가운데 자리는 성채 옛 창을 벽돌로 메움 (어두운 아치 흔적이 남던 문제)
      const k0 = ROOMSTYLE.wall ? ROOMSTYLE.wall[i % ROOMSTYLE.wall.length] : 'window', k = SLOT[k0];
      if (typeof WDECO !== 'undefined') { const k4 = WDECO.pick(R, i, T0); // v3.29 4장 새 벽장식 · 대칭 배치 · 빈 벽 · 창 방
        g.drawImage(g.canvas, mx + 22, Math.max(0, T0 - 2), 28, 52, mx - 14, Math.max(0, T0 - 2), 28, 52);
        if (k4) WDECO.draw(g, k4, mx, T0); continue; }
      let put = !!k; const art = k && G4[k];
      if (put) { const w0 = art[0].length * 2, h0 = art.length * 2, y0 = T0 + 30 - h0 / 2 + (k === 'edict' ? 4 : 0); if (typeof OCC !== 'undefined' && !OCC.wall(mx - w0 / 2, y0, w0, h0)) put = false; }
      g.drawImage(g.canvas, mx + 22, Math.max(0, T0 - 2), 28, 52, mx - 14, Math.max(0, T0 - 2), 28, 52); // 옆 벽돌을 그대로 옮겨 창을 메움 (벽돌 무늬 주기 18px의 배수만큼 옆)
      if (!put) { gPaint(g, WIN, PAL, mx - 11, T0 + 8); continue; } // 창은 성채 창보다 10px 낮게
      const w = art[0].length * 2, h = art.length * 2;
      gPaint(g, art, PAL, mx - w / 2, T0 + 30 - h / 2 + (k === 'edict' ? 4 : 0));
    }
    // 기둥과 깃발
    const rows = Math.ceil((A.y0 + 4) / 2) + 1 - 2; // v3.28 받침 맨 아래 외곽선이 바닥 첫 칸(2px)만 침범
    PILLARS.forEach((x, i) => {
      const pg = typeof PILLARGEN !== 'undefined' ? PILLARGEN.gen4(rows, i * 7 + 3) : genColumn(rows, i * 7 + 3), hx = typeof PILLARGEN !== 'undefined' ? 14 : 11; // v3.29 새 왕실 석주 (59_pillars.js)
      gPaint(g, pg, PAL, x - hx, A.y0 + 2 - rows * 2); FEET.push({ pg, x: x - hx + 11, y: A.y0 + 2 - rows * 2 });
      // v3.29 기둥 깃발은 뺌
    });
  }
  const on = () => G && G.stage === 4 && !(G.dun && G.dun.forge) && typeof CUR_ROOM !== 'undefined' && CUR_ROOM && CUR_ROOM.type !== 'altar';
  { const o = paintRoomFloor; paintRoomFloor = function (R) { const r = o.apply(this, arguments); if (on() && FEET.length) { const y0 = A.y0 - 14;
      for (const f of FEET) { const c = gCanvas(f.pg, PAL), sy = y0 - f.y; if (sy < 0 || sy >= c.height) continue; fg.drawImage(c, 0, sy, c.width, c.height - sy, f.x - 11, y0, c.width, c.height - sy); } } return r; }; }
  { const o = paintCastleWall; paintCastleWall = function (g) { if (on()) return; return o(g); }; }
  { const o = ashImg; ashImg = function (cx, w, h) { o(cx, w, h); if (cx === fg && on()) paint(cx, CUR_ROOM); }; }
  return { arts: G4, paint, ART, PAL, WIN, BANNER, genColumn };
})();

;
