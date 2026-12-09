'use strict';
// 던리스: 잿빛 왕관 원정대 · js/town/altar.js — v4.26 코드 재분류 (옛 town.js, death_fx.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';


'use strict';

// 잿빛 왕관 원정대 — 11_altar_forge.js : 왕도 성문 앞 재의 제단(v2.52), 대장간 방, 출장 대장간

  // ================================================================ v2.52 왕도 성문 앞 「재의 제단」 — 3장 → (대장간) → 4장 사이
  // 월드맵으로 왕도에 닿으면 4장 던전 대신 이 방에 선다. 제단에서 F → 세 파편이 떠올라 재의 왕관으로 맞물림 → 방석에 내려앉음 →
  // 바닥 낙인이 붉게 타오르고 근위 석상 눈에 불 → 성문이 열림 → 화면이 4단계로 어두워진 뒤 4장 진입 문구.
  // 시안: 시안/왕관제단_시안.html (도트 규칙: 2px 칸 · 칸 단위 움직임 · 매끈한 회전 없음)
  const CA = (() => {
    const K = '#0b0a0e', CS = 2;
    const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
    const stepT = (t, fps) => Math.floor(t * fps) / fps;
    const ease = k => 1 - Math.pow(1 - clampV(k, 0, 1), 3);
    const cellCanvas = (w, h, fn) => { const [c, g] = mkCanvas(w, h); fn((x, y, col) => { if (!col) return; g.fillStyle = col; g.fillRect(x, y, 1, 1); }); return c; };
    const mirror = c => { const [m, g] = mkCanvas(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; };
    const blit = (c, x, y) => ctx.drawImage(c, snap2(x), snap2(y), c.width * CS, c.height * CS);
    const STONE = { H: '#a8a29a', h: '#7e7884', m: '#57525e', d: '#3a3542', D: '#24202b', a: '#c4beb4', S: '#141218' };
    const GOLD = { Y: '#ffe9a0', y: '#e0b040', o: '#9a7028', O: '#5a3c14' };
    const GEM = [
      { l: '#d4f8a8', m: '#7ad84a', d: '#3e7a20', c: '#7ad84a', rgb: '122,216,74' },
      { l: '#c8e0ff', m: '#4a8cff', d: '#1a3a8a', c: '#6aa8ff', rgb: '74,140,255' },
      { l: '#ffb0a0', m: '#e04030', d: '#801818', c: '#ff7060', rgb: '224,64,48' },
    ];
    const BR = { scar: '#1a1014', scar2: '#24161a', burn: '#0e080a', lo: '#7a1410', mid: '#d03018', hot: '#ff7a28', white: '#ffd8a8' };
    const IRON = { l: '#a4a4b0', m: '#5e5e6a', d: '#34343e' };

    // ---- 재의 왕관 (15×8 + 외곽선): 초록 · 파랑 · 붉은 세 조각
    const CROWN_MASK = ['.......#.......', '.#.....#.....#.', '###...#P#...###', '#G#..##P##..#R#', '#G##.#PPP#.##R#', '###############', '#o#o#o#o#o#o#o#', '###############'];
    const CUT_L = [4, 4, 4, 4, 4, 4, 5, 4], CUT_R = [9, 9, 9, 9, 9, 10, 9, 9];
    let CROWN = null;
    function crownArt() {
      if (CROWN) return CROWN;
      const mw = 15, mh = 8, w = mw + 2, h = mh + 2;
      const at = (x, y) => (y >= 0 && y < mh && x >= 0 && x < mw) ? CROWN_MASK[y][x] : '.';
      const piece = (x, y) => x <= CUT_L[y] ? 0 : x > CUT_R[y] ? 2 : 1;
      const cell = [];
      for (let y = -1; y <= mh; y++) for (let x = -1; x <= mw; x++) {
        const ch = at(x, y);
        if (ch === '.') { let p = -1; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (at(x + dx, y + dy) !== '.') { p = piece(clampV(x + dx, 0, mw - 1), clampV(y + dy, 0, mh - 1)); break; } if (p >= 0) cell.push([x + 1, y + 1, K, p, false]); continue; }
        const p = piece(x, y), eUL = at(x, y - 1) === '.' || at(x - 1, y) === '.', eDR = at(x, y + 1) === '.' || at(x + 1, y) === '.';
        let col;
        if (ch === '#') col = y === 5 ? GOLD.Y : eUL ? GOLD.Y : eDR ? GOLD.o : GOLD.y;
        else if (ch === 'o') col = GOLD.O;
        else { const gm = GEM['GPR'.indexOf(ch)], sUL = at(x, y - 1) !== ch || at(x - 1, y) !== ch, sDR = at(x, y + 1) !== ch || at(x + 1, y) !== ch; col = sUL ? gm.l : sDR ? gm.d : gm.m; }
        const crack = (x > 0 && at(x - 1, y) !== '.' && piece(x - 1, y) !== p) || (x < mw - 1 && at(x + 1, y) !== '.' && piece(x + 1, y) !== p);
        cell.push([x + 1, y + 1, col, p, crack]);
      }
      const full = cellCanvas(w, h, put => cell.forEach(c => put(c[0], c[1], c[2])));
      const pieces = [0, 1, 2].map(i => cellCanvas(w, h, put => cell.filter(c => c[3] === i).forEach(c => put(c[0], c[1], c[2]))));
      const glow = [0, 1, 2].map(i => cellCanvas(w, h, put => { const own = new Set(cell.filter(c => c[3] === i).map(c => c[0] + ',' + c[1])); for (const c of cell) if (c[3] === i) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const k = (c[0] + dx) + ',' + (c[1] + dy); if (!own.has(k)) put(c[0] + dx, c[1] + dy, GEM[i].c); } }));
      const crackCv = col => cellCanvas(w, h, put => cell.filter(c => c[4]).forEach(c => put(c[0], c[1], col)));
      const cracks = [crackCv('#ffffff'), crackCv(GOLD.Y), crackCv('#ffd34d')];
      const white = cellCanvas(w, h, put => cell.forEach(c => put(c[0], c[1], '#ffffff')));
      const pc = [0, 1, 2].map(i => { const cs = cell.filter(c => c[3] === i), xs = cs.map(c => c[0]), ys = cs.map(c => c[1]); return [(Math.min(...xs) + Math.max(...xs) + 1) / 2, (Math.min(...ys) + Math.max(...ys) + 1) / 2]; });
      return (CROWN = { w, h, full, pieces, glow, cracks, white, pc });
    }

    // ---- v3.20 공통: 제단 방 배경(바닥 · 벽돌)과 같은 따뜻한 잿빛 돌 · 바랜 참나무 · 무쇠 · 빛바랜 진홍
    const WG = ['#b4aea2', '#9a9488', '#7e786e', '#625d55', '#4c4841', '#3a3732', '#2c2a26', '#201e1b', '#151310']; // 0 빛 → 8 줄눈
    const OAK = ['#7a5e44', '#634b36', '#4c3a2a', '#38291e', '#251b13'], IRW = ['#a29e96', '#77736c', '#4e4b46', '#2e2c29'], VEL = ['#b0383a', '#8a2428', '#661820', '#44101a'], GLD = ['#f0d690', '#cfa752', '#9a7432', '#62461e'];
    const hsh = (x, y, s = 0) => hash(x * 37 + y * 71 + s * 13);
    // 다듬은 돌 한 덩이 (x0,y0)~(x1,y1): 덩이마다 톤이 조금씩 다름 · 윗줄/왼줄 빛 · 아랫줄/오른줄 그늘 · 줄눈은 따로 · 모서리 이 빠짐 · 잔금
    function ashlar(put, x0, y0, x1, y1, base, sd, o = {}) {
      const tone = base + (hsh(x0, y0, sd) < 0.3 ? 1 : hsh(x0, y0, sd + 1) < 0.15 ? -1 : 0);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        let k = tone; if (y === y0 && !o.noTop) k -= 1; else if (x === x0 && !o.noLeft) k -= 1; if (y === y1 || x === x1) k += 1;
        if ((x === x0 || x === x1) && (y === y0 || y === y1) && hsh(x, y, sd + 2) < 0.5) k += 2; // 이 빠진 모서리
        else if (hsh(x, y, sd + 3) < 0.06) k += 1; else if (hsh(x, y, sd + 4) < 0.03) k -= 1; // 얼룩
        put(x, y, WG[Math.max(0, Math.min(8, k))]);
      }
      if (o.crack && x1 - x0 > 4) { let cx = x0 + 2 + Math.floor(hsh(x0, y1, sd) * (x1 - x0 - 3)); for (let y = y0 + 1; y < y1; y++) { put(cx, y, WG[7]); if (hsh(cx, y, sd) < 0.4) cx += hsh(y, cx, sd) < 0.5 ? -1 : 1; } }
    }
    // ---- 재의 제단 (46×36): 3단 돌계단(윗면 · 앞면 · 마름돌) · 받침 몰딩 · 홈 판 기둥 · 기둥머리 · 진홍 방석(금술) · 기둥 앞 역삼각형 파편 홈
    const ALT = {};
    function altarArt(lit) {
      const key = lit.map(Number).join(''); if (ALT[key]) return ALT[key];
      const w = 46, h = 36;
      return (ALT[key] = cellCanvas(w, h, put0 => {
        const M = new Map(), put = (x, y, c) => M.set(x + ',' + y, c);
        // 계단: 윗면 2줄(밝음 · 재가 앉음) + 앞면(마름돌 · 줄눈) — 아래 단부터
        const step = (x0, x1, ty, fh, sd) => { for (let x = x0; x <= x1; x++) { put(x, ty, WG[hsh(x, ty, sd) < 0.15 ? 0 : 1]); put(x, ty + 1, WG[x === x0 ? 1 : 2]); }
          let bx = x0, i = 0; while (bx <= x1) { const bw = 6 + Math.floor(hsh(bx, ty, sd) * 4), ex = Math.min(x1, bx + bw - 1); ashlar(put, bx, ty + 2, ex, ty + 1 + fh, 4, sd + i, { noTop: true, crack: hsh(bx, sd, 9) < 0.3 }); for (let y = ty + 2; y <= ty + 1 + fh; y++) put(ex, y, WG[8]); bx = ex + 1; i++; }
          for (let y = ty; y <= ty + 1 + fh; y++) { put(x0, y, y < ty + 2 ? WG[1] : WG[3]); put(x1, y, WG[6]); } };
        step(1, 44, 29, 4, 11); step(5, 40, 25, 2, 23); step(9, 36, 21, 2, 37);
        // 받침 몰딩 (기둥 밑) · 기둥 몸 (세로 홈 · 빛은 왼쪽) · 기둥머리 (두 단 몰딩)
        for (let x = 14; x <= 31; x++) { put(x, 18, WG[x < 16 ? 1 : 2]); put(x, 19, WG[x === 31 ? 6 : 4]); put(x, 20, WG[x === 31 ? 7 : 5]); }
        for (let y = 9; y <= 17; y++) for (let x = 16; x <= 29; x++) { const f = (x - 16) % 3, u = (x - 16) / 13; let k = f === 2 ? 5 : f === 0 ? (u < 0.4 ? 2 : u < 0.75 ? 3 : 4) : (u < 0.4 ? 3 : u < 0.75 ? 4 : 5); if (x === 16) k = 2; if (x === 29) k = 6; if (hsh(x, y, 5) < 0.05) k += 1; put(x, y, WG[Math.min(8, k)]); }
        for (let x = 13; x <= 32; x++) { put(x, 6, WG[x < 15 ? 0 : 1]); put(x, 7, WG[x === 32 ? 6 : 3]); }
        for (let x = 14; x <= 31; x++) put(x, 8, WG[x === 31 ? 7 : 5]);
        // 파편 홈 테두리: 역삼각형으로 이은 새김선
        for (let y = 10; y <= 18; y++) for (let x = 18; x <= 28; x++) { let k = 3; if (y === 10 || x === 18) k = 6; else if (y === 18 || x === 28) k = 2; else if (y === 11 || x === 19) k = 5; else if (hsh(x, y, 12) < 0.06) k = 4; put(x, y, WG[k]); } // 파편을 끼우는 오목한 판 (위 · 왼쪽 그늘 / 아래 · 오른쪽 빛)
        [[20, 12, 0], [25, 12, 2], [22, 15, 1]].forEach(([x, y, i]) => { // 초록 왼쪽 위 · 붉은 오른쪽 위 · 파랑 아래 (바닥 낙인과 같은 역삼각형)
          const on = lit[i], g0 = GEM[i];
          for (const [dx, dy] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) put(x + dx, y + dy, WG[2]); // 홈 아래 · 오른쪽 턱 (빛)
          put(x, y, on ? g0.l : WG[7]); put(x + 1, y, on ? g0.m : WG[6]); put(x, y + 1, on ? g0.m : WG[6]); put(x + 1, y + 1, on ? g0.d : WG[5]);
        });
        // 진홍 방석: 둥근 모서리 · 위 왼쪽 빛 · 가운데 눌림 · 네 귀 금술
        for (let y = 2; y <= 5; y++) for (let x = 14; x <= 31; x++) { if ((y === 2 || y === 5) && (x === 14 || x === 31)) continue;
          const u = (x - 14) / 17; let c = y === 2 ? (u < 0.5 ? VEL[0] : VEL[1]) : y === 3 ? (x === 14 ? VEL[0] : u > 0.85 ? VEL[2] : VEL[1]) : y === 4 ? (u > 0.8 ? VEL[3] : VEL[2]) : VEL[3];
          if (y === 3 && x >= 20 && x <= 25) c = VEL[2]; put(x, y, c); }
        put(16, 2, '#d86060'); put(17, 2, '#d86060');
        for (const [x, y] of [[14, 5], [31, 5]]) { put(x, y, GLD[1]); put(x, y + 1, GLD[2]); put(x, y + 2, GLD[3]); }
        for (const [x, y] of [[13, 4], [32, 4]]) put(x, y, GLD[2]);
        // 계단 윗면에 앉은 재 · 떨어진 부스러기
        for (const [x, y] of [[4, 29], [11, 29], [27, 29], [38, 29], [8, 25], [33, 25], [12, 21], [30, 21]]) put(x, y, '#c8c2b6');
        // 외곽선
        for (const k of M.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!M.has(q) && x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) put0(x + dx, y + dy, K); } }
        for (const [k, c] of M) { const [x, y] = k.split(',').map(Number); put0(x, y, c); }
      }));
    }

    // ---- 근위기사 석상 (16×22 + 받침대): 대검을 바닥에 짚고 선 왕의 근위기사. 왕관이 완성되면 눈·장식이 낙인처럼 붉게 달아오름
    const KN = ['......kkkk......', '.....khHhdk.....', '....kkkhdkkk....', '...khHhhhmmdk...', '..khHhmmmmmmdk..', '..kgggggggggDk..', '..kDDeDDDeDDDk..', '..khmmmDmmmmdk..', '...kkhmkmmdkk...', '.kkhhhmgggkddkk.', 'khHhhhkggkmmmddk', 'khhmmkhggdkmmddk', '.khmkhHggddkmdk.', '..kkgggggggggk..', '..kchmmBbmmdck..', '..kchrrBbrRdck..', '..kchrrBbrRdck..', '..kchrgBbgRdck..', '..kccrhBbdRcck..', '..kcckhBbdkcck..', '.kcckhhhkddkcck.', '.kkkkkkbbkkkkkk.']; // v2.77 겹친 외곽선 정리 (1칸)
    const PED = ['kkkkkkkkkkkkkkkk', 'kHHHHHHHHHHHHHHk', 'khmmmmmmmmmmmmdk', 'kkkkkkkkkkkkkkkk', '.khmmmmmmmmmmdk.', '.khmmmCmCmCmmdk.', '.khmmmCCCCCmmdk.', '.khmmmmmmmmmmdk.', '.khmmmmmmmmmmdk.', 'kkkkkkkkkkkkkkkk', 'kHHHHHHHHHHHHHHk', 'khDDDDDDDDDDDDdk', 'kkkkkkkkkkkkkkkk'];
    const STAT = {};
    function statueArt(lit, flip) {
      const key = (lit ? 1 : 0) + (flip ? 2 : 0); if (STAT[key]) return STAT[key];
      const w = 16, py = KN.length - 1, h = py + PED.length;
      const P = { k: K, H: WG[1], h: WG[2], m: WG[3], d: WG[4], D: WG[6], c: WG[5], r: '#5a554c', R: '#423e38', B: IRW[0], b: IRW[2] }; // v3.20 배경과 같은 따뜻한 잿빛
      const PP = { k: K, H: WG[2], h: WG[3], m: WG[4], d: WG[5], D: WG[7] };
      const trim = (rows, x, y) => lit ? (y === 0 || rows[y - 1][x] !== rows[y][x] ? BR.hot : BR.mid) : (y > 0 && rows[y - 1][x] !== rows[y][x] ? '#6a604e' : '#4e4638');
      const c = cellCanvas(w, h, put => {
        PED.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') put(x, py + y, ch === 'C' ? trim(PED, x, y) : PP[ch]); }));
        KN.forEach((r, y) => [...r].forEach((ch, x) => {
          if (ch === '.') return;
          let c0 = ch === 'e' ? (lit ? '#ff4a2a' : '#141218') : ch === 'g' ? trim(KN, x, y) : P[ch];
          if ((ch === 'H' || ch === 'h') && hash(x * 13 + y * 5) < 0.35) c0 = WG[0];
          put(x, y, c0);
        }));
      });
      return (STAT[key] = flip ? mirror(c) : c);
    }

    // ---- 왕도 성문 (150×70) v3.20: 배경 벽과 같은 따뜻한 잿빛 마름돌 — 양옆 망루(모서리 귓돌 · 화살창 · 굽돌) · 가운데 벽돌 · 홍예석 아치(쐐기돌)
    //      · 깊이가 보이는 문 안쪽 면 · 참나무 두 짝 문(널 · 결 · 쇠띠 · 징 · 고리) · 주름진 왕의 깃발(찢긴 끝 · 금테 · 왕관) · 앞 돌계단
    let GATE = null;
    function gateArt() {
      if (GATE) return GATE;
      const w = 150, h = 70, cx = 75, RO = 31, RI = 24, ay = 31, bot = h - 4, TW = 32, RV = 3; // RV: 문 안쪽 면(두께)
      const inOpen = (x, y) => y < bot && Math.abs(x + 0.5 - cx) <= RI && (y >= ay || Math.hypot(x + 0.5 - cx, y + 0.5 - ay) <= RI + 0.3);
      const inArch = (x, y) => Math.abs(x + 0.5 - cx) <= RO && (y >= ay || Math.hypot(x + 0.5 - cx, y + 0.5 - ay) <= RO + 0.3);
      const frame = cellCanvas(w, h, put => {
        // 1) 가운데 벽: 작은 벽돌 (망루보다 한 톤 어둡게 · 안으로 물러난 면)
        for (let y = 0; y < h; y++) for (let x = TW; x < w - TW; x++) { if (inOpen(x, y)) continue; const row = Math.floor(y / 3), off = row % 2 ? 3 : 0, seam = y % 3 === 2 || (x + off) % 6 === 5;
          put(x, y, seam ? WG[8] : WG[hsh(Math.floor((x + off) / 6), row, 3) < 0.3 ? 5 : 6]); }
        // 2) 망루: 큰 마름돌 (줄마다 엇갈림) · 바깥 모서리 귓돌 · 안쪽 옆면 그늘 · 화살창 · 아래 굽돌
        for (const side of [0, 1]) { const x0 = side ? w - TW : 0, x1 = x0 + TW - 1;
          for (let row = 0; row * 5 < h - 7; row++) { const y0 = row * 5, y1 = Math.min(h - 8, y0 + 3), off = row % 2 ? 4 : 0;
            for (let bx = x0 - off; bx <= x1; bx += 8) { const a0 = Math.max(x0, bx), a1 = Math.min(x1, bx + 6); if (a1 < a0) continue; ashlar(put, a0, y0, a1, y1, 4, side * 50 + row * 7 + bx, { crack: hsh(bx, row, side) < 0.12 }); if (bx + 7 <= x1) for (let y = y0; y <= y1; y++) put(bx + 7, y, WG[8]); }
            for (let x = x0; x <= x1; x++) put(x, y0 + 4, WG[8]); }
          // 귓돌: 바깥 모서리에 길고 짧은 돌이 번갈아 (밝게 튀어나옴)
          for (let row = 0; row * 5 < h - 7; row++) { const y0 = row * 5, len = row % 2 ? 4 : 7, ox = side ? x1 - len + 1 : x0; ashlar(put, ox, y0, ox + len - 1, Math.min(h - 8, y0 + 3), 3, 900 + row + side * 40); }
          // 안쪽 옆면 (가운데 벽 쪽으로 꺾인 면 · 3칸 그늘)
          const ix = side ? x0 : x1; for (let y = 0; y < h - 6; y++) for (let k = 0; k < 3; k++) { const x = side ? ix + k : ix - k; put(x, y, (y % 5 === 4) ? WG[8] : WG[side ? 7 - Math.min(1, k) : 6 + (k === 0 ? 1 : 0)]); }
          // 화살창: 돌 테 + 깊은 어둠
          const sx = x0 + 15; for (let y = 4; y <= 15; y++) { put(sx - 1, y, WG[3]); put(sx + 2, y, WG[6]); } for (let x = sx - 1; x <= sx + 2; x++) { put(x, 3, WG[2]); put(x, 16, WG[5]); }
          for (let y = 4; y <= 15; y++) { put(sx, y, y < 6 ? '#0a0908' : '#050404'); put(sx + 1, y, '#050404'); }
          // 굽돌 (아래 6줄): 비스듬한 윗면 + 큰 돌
          for (let x = x0; x <= x1; x++) { put(x, h - 7, WG[2]); put(x, h - 6, WG[3]); }
          for (let bx = x0; bx <= x1; bx += 11) ashlar(put, bx, h - 5, Math.min(x1, bx + 9), h - 2, 4, 700 + bx, { noTop: true }), (bx + 10 <= x1) && [h - 5, h - 4, h - 3, h - 2].forEach(y => put(bx + 10, y, WG[8]));
        }
        // 3) 아치: 홍예석 (부챗살 쐐기 15개 · 바깥 테두리 빛) + 아래 문설주 (길고 짧은 돌 번갈아)
        const NV = 15;
        for (let y = 0; y < h; y++) for (let x = TW; x < w - TW; x++) { if (!inArch(x, y) || inOpen(x, y)) continue;
          if (y < ay + 0.5) { const a = Math.atan2(y + 0.5 - ay, x + 0.5 - cx), seg = Math.floor((a + Math.PI) / (Math.PI / NV)), a2 = Math.atan2(y + 0.5 - ay, x - 0.5 - cx), seg2 = Math.floor((a2 + Math.PI) / (Math.PI / NV)), r = Math.hypot(x + 0.5 - cx, y + 0.5 - ay);
            let k = 4 + (hsh(seg, 1, 5) < 0.35 ? 1 : 0) - (x < cx ? 1 : 0); if (r > RO - 1.2) k -= 1; if (r < RI + 1.3) k += 1; if (seg !== seg2) k = 8; put(x, y, WG[Math.max(0, Math.min(8, k))]); }
          else { const j = y - ay, row = Math.floor(j / 4), longS = row % 2 === 0, inner = Math.abs(x + 0.5 - cx) <= RI + (longS ? 7 : 4); if (!inner) continue;
            let k = x < cx ? 3 : 5; if (j % 4 === 0) k -= 1; if (j % 4 === 3) k = 8; if (hsh(x, row, 8) < 0.05) k += 1; put(x, y, WG[Math.max(0, Math.min(8, k))]); } }
        for (let y = 0; y < h; y++) for (let x = TW; x < w - TW; x++) if (inArch(x, y) && !inOpen(x, y) && (!inArch(x - 1, y) || !inArch(x + 1, y) || !inArch(x, y - 1)) && y < ay) put(x, y, WG[8]); // 아치 바깥 줄눈
        // 쐐기돌: 크게 튀어나온 이맛돌
        for (let y = 0; y <= 9; y++) for (let x = cx - 5; x <= cx + 4; x++) { let k = x <= cx - 4 ? 1 : x >= cx + 3 ? 5 : 3; if (y === 0) k = 1; if (y === 9) k = 6; put(x, y, WG[k]); }
        for (let y = 0; y <= 9; y++) { put(cx - 6, y, WG[8]); put(cx + 5, y, WG[8]); }
        // 4) 문 안쪽 면 (벽 두께): 위 · 왼쪽은 그늘, 오른쪽은 더 깊은 그늘 — 문짝 위에 덮여 문이 안으로 물러나 보임
        for (let y = 0; y < bot; y++) for (let x = TW; x < w - TW; x++) { if (!inOpen(x, y)) continue; let d = 9; for (let k = 1; k <= RV; k++) if (!inOpen(x - k, y) || !inOpen(x + k, y) || !inOpen(x, y - k)) { d = k; break; } if (d > RV) continue;
          const left = !inOpen(x - d, y), top = !inOpen(x, y - d); put(x, y, top ? (d === 1 ? WG[6] : WG[7]) : left ? (d === 1 ? WG[5] : WG[6]) : (d === 1 ? WG[7] : WG[8])); }
        // 문턱돌
        for (let x = cx - RI - 1; x <= cx + RI; x++) { put(x, bot, WG[3]); put(x, bot + 1, WG[5]); put(x, bot + 2, WG[6]); put(x, bot + 3, WG[7]); }
        // 5) 왕의 깃발: 쇠막대 · 고리 · 세로 주름(빛 · 그늘) · 금테 · 왕관 · 찢긴 끝
        [TW / 2, w - TW / 2].forEach((bx, side) => {
          const x0 = Math.round(bx) - 7, y0 = 24, bw = 14, bh = 30;
          const cut = x => { const u = Math.abs(x + 0.5 - (x0 + bw / 2)); return u < 3 ? 4 - Math.round(u) : Math.floor(hsh(x, side, 66) * 3); }; // 가운데 갈라진 제비꼬리 · 가장자리 들쭉날쭉
          const inF = (xx, yy) => xx >= x0 && xx < x0 + bw && yy >= y0 && yy < y0 + bh + 3 - cut(xx) && !(hsh(xx, yy, 77) < 0.015 && yy > y0 + 6);
          for (let y = y0 - 1; y < y0 + bh + 4; y++) for (let x = x0 - 1; x <= x0 + bw; x++) {
            if (!inF(x, y)) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inF(x + dx, y + dy))) put(x, y, K); continue; }
            const f = (x - x0) % 5; let c = f === 0 ? VEL[1] : f === 1 ? VEL[1] : f === 2 ? VEL[2] : f === 3 ? VEL[3] : VEL[2]; // 주름
            if (x === x0 + 1 && y > y0 + 2) c = VEL[0]; if (y > y0 + bh - 4 && c !== VEL[3]) c = VEL[VEL.indexOf(c) + 1]; // 아래 끝은 한 톤 어둡게 (그을림)
            if (y === y0 || y === y0 + 1) c = y === y0 ? GLD[1] : GLD[2]; else if (x === x0 + 1 || x === x0 + bw - 2) c = GLD[2]; else if (x === x0 || x === x0 + bw - 1) c = VEL[3];
            put(x, y, c);
          }
          for (let x = x0 - 2; x <= x0 + bw + 1; x++) { put(x, y0 - 3, IRW[1]); put(x, y0 - 2, IRW[3]); } put(x0 - 3, y0 - 3, IRW[0]); put(x0 + bw + 2, y0 - 3, IRW[0]); put(x0 - 3, y0 - 2, IRW[2]); put(x0 + bw + 2, y0 - 2, IRW[2]); // 쇠막대 + 끝장식
          for (const rx of [x0 + 2, x0 + bw - 3]) { put(rx, y0 - 1, IRW[1]); }
          const cxb = x0 + 7, cy = y0 + 11; /* v4.24 왕국 문장: 왕관 → 사자 (6×8칸 · 아래·오른쪽 가장자리만 어두운 금) */ const LI = [".XX..X", "XXX..X", ".XXXXX", "XXXXX.", "..XXX.", ".XXX..", ".X.XX.", "X...XX"], LX = (a, b) => b >= 0 && b < 8 && a >= 0 && a < 6 && LI[b][a] === 'X'; LI.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch === 'X') put(cxb - 3 + xx, cy - 2 + yy, (!LX(xx, yy + 1) || (!LX(xx + 1, yy) && LX(xx, yy - 1))) ? GLD[2] : GLD[1]); else if (yy === 3) put(cxb - 3 + xx, cy + yy, VEL[0]); }));
        });
        // 6) 바닥에 쌓인 재 · 굽돌 앞 부스러기
        for (let x = 0; x < w; x++) if (hsh(x, 3, 91) < 0.18) put(x, h - 2, hsh(x, 4, 91) < 0.5 ? '#8e887e' : '#6e695f');
        for (let x = 0; x < w; x++) put(x, h - 1, K);
        for (let y = 0; y < h; y++) { put(0, y, K); put(w - 1, y, K); }
      });
      const back = cellCanvas(w, h, put => { // 문 너머: 왕도 대로 · 진홍 융단 · 멀리 선 기둥 · 잉걸 빛
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!inOpen(x, y)) continue;
          const dy = bot - y; let c = dy < 4 ? '#3a1a14' : dy < 12 ? '#24120f' : dy < 22 ? '#160c0e' : '#0a080a';
          const half = 3 + Math.floor(dy < 30 ? (30 - dy) / 6 : 0);
          if (Math.abs(x + 0.5 - cx) <= half && dy < 30) c = dy < 8 ? '#9a1c2c' : dy < 18 ? '#6a1020' : '#40080f';
          if ((Math.abs(x + 0.5 - cx) === 12.5 || Math.abs(x + 0.5 - cx) === 18.5) && dy > 6 && dy < 34) c = '#1c1a16';
          if (dy === 30 && hash(x * 3) < 0.6) c = '#ff7a20';
          if (dy === 31 && hash(x * 7) < 0.25) c = '#c03018';
          put(x, y, c);
        }
      });
      const LW = RI;
      const leaf = cellCanvas(LW, h, put => { // 왼쪽 문짝 (오른쪽은 좌우 대칭): 널 4칸(왼쪽 빛 · 오른쪽 이음 그늘 · 결 · 옹이) · 쇠띠 셋(징 · 끝 장식) · 징 · 고리
        for (let y = 0; y < h; y++) for (let lx = 0; lx < LW; lx++) {
          if (!inOpen(cx - LW + lx, y)) continue;
          const pl = Math.floor(lx / 4), f = lx % 4; let k = f === 0 ? 1 : f === 3 ? 3 : 2; if (pl % 2) k += 0; if (hsh(lx, Math.floor(y / 3), pl + 5) < 0.12 && f > 0 && f < 3) k += 1; // 결
          if (y > bot - 6) k += 1; if (lx === LW - 1) k = 4; put(lx, y, OAK[Math.min(4, k)]);
        }
        for (const [kx, ky] of [[6, 27], [17, 43], [10, 58]]) { put(kx, ky, OAK[4]); put(kx + 1, ky, OAK[3]); put(kx, ky + 1, OAK[3]); } // 옹이
        for (const b of [16, 32, 48]) for (let lx = 0; lx < LW - 1; lx++) { if (!inOpen(cx - LW + lx, b)) continue; put(lx, b, IRW[1]); put(lx, b + 1, IRW[2]); put(lx, b + 2, IRW[3]); if (lx % 5 === 2) { put(lx, b, IRW[0]); put(lx, b + 1, IRW[1]); } } // 쇠띠 + 징머리
        for (const b of [16, 32, 48]) { put(0, b - 1, IRW[1]); put(1, b - 1, IRW[2]); put(0, b + 3, IRW[2]); } // 띠 끝 (경첩 쪽 갈래)
        for (let y = 7; y < bot - 4; y += 6) for (let lx = 2; lx < LW - 2; lx += 4) if (![16, 17, 18, 32, 33, 34, 48, 49, 50].includes(y) && inOpen(cx - LW + lx, y)) { put(lx, y, IRW[1]); put(lx, y + 1, IRW[3]); } // 징
        for (const [dx, dy, c] of [[0, 0, 1], [-1, 1, 0], [1, 1, 2], [-2, 2, 0], [2, 2, 2], [-2, 3, 1], [2, 3, 3], [-1, 4, 2], [1, 4, 3], [0, 4, 3], [0, -1, 2]]) put(LW - 4 + dx, 38 + dy, IRW[c]); // 고리
      });
      // 앞 돌계단 3단 (윗면 빛 · 앞면 마름돌)
      const SW = 84, steps = cellCanvas(SW, 12, put => { for (let i = 0; i < 3; i++) { const hw = 32 + i * 4, x0 = SW / 2 - hw, x1 = SW / 2 + hw - 1, ty = i * 3; for (let x = x0 - 1; x <= x1 + 1; x++) put(x, ty + 3, K);
        for (let x = x0; x <= x1; x++) { put(x, ty, WG[x === x0 ? 2 : hsh(x, i, 4) < 0.12 ? 1 : 3]); }
        let bx = x0; while (bx <= x1) { const ex = Math.min(x1, bx + 7 + Math.floor(hsh(bx, i, 2) * 4)); ashlar(put, bx, ty + 1, ex, ty + 2, 5 + Math.min(1, i), 300 + i * 20 + bx, { noTop: true }); if (ex < x1) { put(ex, ty + 1, WG[8]); put(ex, ty + 2, WG[8]); } bx = ex + 1; } put(x0 - 1, ty, K); put(x1 + 1, ty, K); put(x0 - 1, ty + 1, K); put(x1 + 1, ty + 1, K); put(x0 - 1, ty + 2, K); put(x1 + 1, ty + 2, K); } });
      // v3.20 배경 요소처럼 보이게: 검은 외곽선 · 가장 어두운 줄눈을 배경 벽의 줄눈색으로 누그러뜨림
      const soften = c => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), q = d.data;
        for (let i = 0; i < q.length; i += 4) { if (!q[i + 3]) continue; const r = q[i], gg = q[i + 1], b = q[i + 2];
          if ((r === 0x0b && gg === 0x0a && b === 0x0e) || (r === 0x15 && gg === 0x13 && b === 0x10)) { q[i] = 0x1e; q[i + 1] = 0x1c; q[i + 2] = 0x18; } }
        g.putImageData(d, 0, 0); return c; };
      soften(frame); soften(steps);
      return (GATE = { w, h, cx, LW, bot, frame, back, leaves: [leaf, mirror(leaf)], steps, SW });
    }

    // ---- 배치 (방 기준 좌표)
    const L = () => {
      const AB = A.y0 + 196; // 제단 바닥선
      return { AB, AX: CX - 46, AY: AB - 72, gx: CX - 150, gy: A.y0 - 100, gb: A.y0 + 40, stat: [CX - 150, CX + 150], statY: A.y0 + 200, ring: { x: CX, y: AB - 8 }, air: { x: CX, y: AB - 108 } };
    };
    const TL = { emerge: [0, 0.6, 1.2], emergeDur: 0.55, fly: [2.4, 2.55, 2.7], flyDur: 1.0, snap: [4.0, 5.0, 4.5], snapDur: 0.2, done: 5.2, ring: 5.6, ringDur: 0.7, pillar: [5.6, 7.7], stat: [6.0, 6.3], rise: [5.8, 7.0], gray: [7.0, 7.6], crumble: 7.7, banner: 8.4, huh: 8.9, gate: [8.6, 10.6], fade: [11.0, 11.8], end: 11.8 }; // v2.55 왕관이 떠오르다 잿빛으로 바스러짐
    const PRE = [[-12, 0], [0, -10], [12, 0]];
    const NODE_A = [Math.PI * 7 / 6, Math.PI / 2, Math.PI * 11 / 6], SQ = 0.345;

    const R0 = () => G && G.dun && G.dun.cur && G.dun.cur.type === 'altar' ? G.dun.cur : null;
    const st = () => { const R = R0(); return R ? (R.seqT == null ? -1 : R.seqT) : -1; }; // 연출 시작 뒤 흐른 시간 (시작 전 -1)
    const done = R => R && R.seqT != null && R.seqT >= TL.end;

    function shardPos(R, i, t) {
      const te = TL.emerge[i]; if (t < te) return null;
      const C = crownArt(), lay = L(), P0 = R.seqP;
      const pcx = (C.pc[i][0] - C.w / 2) * CS, pcy = (C.pc[i][1] - C.h / 2) * CS;
      const hov = [[P0.x - 60, P0.y - 52], [P0.x, P0.y - 68], [P0.x + 60, P0.y - 52]][i];
      const pre = [lay.air.x + pcx + PRE[i][0], lay.air.y + pcy + PRE[i][1]], fin = [lay.air.x + pcx, lay.air.y + pcy];
      const s = stepT(t, 15);
      if (t < te + TL.emergeDur) { const k = ease((s - te) / TL.emergeDur); return [P0.x + (hov[0] - P0.x) * k, P0.y - 30 + (hov[1] - P0.y + 30) * k]; }
      const tf = TL.fly[i];
      if (t < tf) return [hov[0], hov[1] + (Math.floor((t - te) / 0.4) % 2 ? -2 : 0)];
      if (t < tf + TL.flyDur) { const k = ease((s - tf) / TL.flyDur), mx = (hov[0] + pre[0]) / 2 + (i - 1) * 40, my = Math.min(hov[1], pre[1]) - 46, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k; return [a * hov[0] + b * mx + c * pre[0], a * hov[1] + b * my + c * pre[1]]; }
      const ts = TL.snap[i];
      if (t < ts) return [pre[0], pre[1] + (Math.floor((t - tf) / 0.4) % 2 ? -2 : 0)];
      if (t < ts + TL.snapDur) { const k = clampV((s - ts) / TL.snapDur, 0, 1); return [pre[0] + (fin[0] - pre[0]) * k, pre[1] + (fin[1] - pre[1]) * k]; }
      return fin;
    }
    function crownCenter(t) {
      const lay = L(), C = crownArt(), rest = lay.AY + 6 - C.h * CS / 2 + 4;
      if (t < TL.rise[0]) return [lay.air.x, lay.air.y + (t > TL.done + 0.2 && Math.floor((t - TL.done) / 0.4) % 2 ? -2 : 0)];
      const k = clampV((stepT(t, 12) - TL.rise[0]) / (TL.rise[1] - TL.rise[0]), 0, 1), e = k * k * (3 - 2 * k); return [lay.air.x, Math.round((lay.air.y - 56 * e) / 2) * 2]; // 제단 위로 천천히 떠오름
    }
    // v2.55 잿빛 왕관: 금빛 칸을 재 색으로 (k = 1~4 단계)
    const ASHC = {};
    function ashCrown(k) {
      if (ASHC[k]) return ASHC[k];
      const src = crownArt().full, [c, g] = mkCanvas(src.width, src.height); g.drawImage(src, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data, m = k / 4;
      for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11, gr = 60 + l * 0.55;
        a[i] = Math.round(a[i] + (gr - a[i]) * m); a[i + 1] = Math.round(a[i + 1] + (gr * 0.97 - a[i + 1]) * m); a[i + 2] = Math.round(a[i + 2] + (gr * 0.94 - a[i + 2]) * m); }
      g.putImageData(d, 0, 0); return (ASHC[k] = c);
    }
    let ASH_CELLS = null;
    function drawCrumble(dt, ox, oy) { // 잿빛 왕관이 칸 단위로 바스러져 흘러내림
      if (!ASH_CELLS) { const c = ashCrown(4), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; ASH_CELLS = [];
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3]) ASH_CELLS.push([x, y, `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, c.height]); } }
      const s = stepT(dt, 20);
      for (const [x, y, col, h] of ASH_CELLS) {
        const seed = x * 31 + y * 7, st0 = (1 - y / h) * 0.25 + hash(seed) * 0.35, u = s - st0;
        let px = ox + x * CS, py = oy + y * CS;
        if (u > 0) { if (u > 0.9 + hash(seed * 3) * 0.5) continue; if (u > 0.6 && Math.floor(u * 12 + seed) % 2) continue; px += (hash(seed * 5) - 0.5) * 40 * u; py += 30 * u + 140 * u * u; }
        ctx.fillStyle = u > 0.4 ? '#a8a29a' : col; ctx.fillRect(snap2(px), snap2(py), CS, CS);
      }
      if (s < 1.2) for (let i = 0; i < 14; i++) { const ph = s * 0.8 + hash(i * 9) * 0.5; if (ph > 1) continue; ctx.fillStyle = i % 3 ? 'rgba(200,196,188,.7)' : '#e8e4dc'; ctx.fillRect(snap2(ox + crownArt().w + (hash(i) - 0.5) * 60), snap2(oy + crownArt().h - ph * 30 + (hash(i * 2) - 0.5) * 16), 2, 2); } // 흩날리는 재
    }
    function sparks(t, t0, x, y, cols, n, seed) {
      if (t < t0 || t > t0 + 0.5) return;
      const s = stepT(t - t0, 20);
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(seed + i) * 0.5, sp = 60 + hash(seed + i * 3) * 80, life = 0.3 + hash(seed + i * 7) * 0.2; if (s > life) continue;
        ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(snap2(x + Math.cos(a) * sp * s), snap2(y + Math.sin(a) * sp * s * 0.8 + 40 * s * s), 2, 2); }
    }

    // 바닥 낙인: 불에 지진 가시 고리 · 끊긴 안쪽 고리 · 안으로 파고드는 가시 · 파편 자리마다 세 줄 발톱 자국 · 흘러내린 자국
    function drawBrand(t, lit3) {
      const lay = L(), RG = lay.ring;
      const on = t >= TL.ring, k = on ? clampV((stepT(t, 20) - TL.ring) / TL.ringDur, 0, 1) : 0, full = k >= 1;
      const blink = full && t < TL.ring + TL.ringDur + 0.45 && Math.floor((t - TL.ring - TL.ringDur) / 0.15) % 2 === 0;
      const pulse = full && Math.floor(time * 3) % 2 === 0;
      const P = (a, r) => [RG.x + Math.cos(a) * r, RG.y + Math.sin(a) * r * SQ];
      const uOf = a => { const u = ((a - Math.PI / 2) % TAU + TAU * 2) % TAU / TAU; return Math.min(u, 1 - u) * 2; };
      const col = (a, hot) => SUNK > 0 && 1 - uOf(a) <= SUNK ? (hot ? (Math.floor(time * 6 + a * 9) % 5 ? '#e0b040' : '#ffe9a0') : '#9a7028') /* v3.85 정화: 뒤(왕관 쪽)에서 앞으로 금빛 */ : !(on && uOf(a) <= k) ? (hot ? BR.scar2 : BR.scar) : blink ? BR.white : hot ? (pulse ? BR.hot : BR.mid) : BR.lo;
      const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(snap2(x), snap2(y), 2, 2); };
      const line = (a0, r0, a1, r1, hot) => { const p = P(a0, r0), q = P(a1, r1), n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5); for (let i = 0; i <= n; i++) { const f = i / n; dot(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, col(a0 + (a1 - a0) * f, hot)); } };
      const arc = (r, a0, a1, hot) => { const n = Math.ceil(r * Math.abs(a1 - a0) * 0.75); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, [x, y] = P(a, r); dot(x, y, col(a, hot)); } };
      for (let i = 0; i < 90; i++) { const a = hash(i * 3.1) * TAU, r = 92 + hash(i * 7.7) * 50, [x, y] = P(a, r); ctx.fillStyle = BR.burn; ctx.fillRect(snap2(x), snap2(y), hash(i) < 0.5 ? 4 : 2, 2); }
      arc(130, 0, TAU, true);
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.09, hook = (i % 2 ? 1 : -1) * 0.05; line(a - 0.07, 130, a + hook, 146 + (i % 3) * 3, true); line(a + 0.07, 130, a + hook, 146 + (i % 3) * 3, false); }
      for (let i = 0; i < 16; i++) { const a0 = i / 16 * TAU, a1 = a0 + TAU / 16 * (0.55 + hash(i * 5) * 0.3); arc(114, a0, a1, false); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2; line(a - 0.05, 114, a, 98, false); line(a + 0.05, 114, a, 98, false); }
      NODE_A.forEach(a => { for (const d of [-0.11, 0, 0.11]) line(a + d * 0.6, 92, a + d, 128, d === 0); });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.18 + i * 0.08), [x, y] = P(a, 130), len = 2 + Math.floor(hash(i * 9) * 4); for (let j = 1; j <= len; j++) dot(x, y + j * 2, j === len ? col(a, false) : col(a, true)); }
      NODE_A.forEach((a, i) => {
        const [x, y] = P(a, 88), gm = GEM[i], l = lit3[i];
        [[-4, -1], [-5, 0], [-4, 1], [4, -1], [5, 0], [4, 1]].forEach(([dx, dy]) => { ctx.fillStyle = full ? BR.mid : BR.scar2; ctx.fillRect(snap2(x) + dx * 2, snap2(y) + dy * 2, 2, 2); });
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const m = Math.abs(dx) + Math.abs(dy); if (m > 3) continue;
          ctx.fillStyle = m === 3 ? K : !l ? '#0e0a0c' : (dy < 0 || dx < 0) && m < 2 ? gm.l : dy > 0 || dx > 1 ? gm.d : gm.m; ctx.fillRect(snap2(x) + dx * 2, snap2(y) + dy * 2, 2, 2); }
      });
    }

    // ---- 방 만들기 · 들어가기
    function makeRoom() {
      const R = { id: 0, gx: 0, gy: 0, type: 'altar', shape: 'altar', doors: { n: null, s: null, w: null, e: null }, visited: true, seen: true, cleared: true, loot: [], seed: 7311, obs: [], props: [], style: { path: 'none', doors: [] }, tier: 0, sprites: [] };
      setArena(SHAPES.altar);
      const lay = L();
      for (const dx of [-34, -12, 12, 34]) R.obs.push({ t: 'prop', c: true, x: CX + dx, y: lay.AB - 12, r: 16 });          // 제단 계단
      R.obs.push({ t: 'prop', c: true, x: CX, y: lay.AB - 34, r: 14 });
      for (const sx of lay.stat) R.obs.push({ t: 'prop', c: true, x: sx, y: lay.statY - 8, r: 14 });                      // 석상
      for (let x = CX - 140; x <= CX + 140; x += 28) R.obs.push({ t: 'prop', c: true, x, y: A.y0 + 24, r: 18 });          // 앞으로 나온 성문 밑동
      R.nav = buildNav(R.obs);
      return R;
    }
    function enter() {
      const R = makeRoom();
      G.dun = { rooms: [R], start: R, cur: null, eliteDone: 2, keys: 0, sock: [true, true], bossOpen: true, gate: null, stage: G.stage, altar: true, bx0: 0, bx1: 0, by0: 0, by1: 0 };
      G.loot = []; G.drops = []; G.mood = null;
      enterRoom(R, null);
      const P = G.player; P.x = CX; P.y = A.y1 - 26;
      // v3.20 성문 양옆 벽 기둥 · 창 · 횃불은 enterRoom(05_dungeon.js)에서 좌우 대칭으로 놓음
      if (!wmStart()) greet();
    }
    function greet() { banner(STR('town.altar.greet.1'), STR('town.altar.greet.2')); }
    function finish() { // 4장 던전으로 (월드맵은 이미 봤으니 진입 문구만)
      G.altarDone = true; G.dun = genDungeon(G.stage); G.mood = null;
      enterRoom(G.dun.start, null);
      showStageParchment(G.stage, G.cls);
    }

    // ---- 상호작용 · 진행
    function interact() {
      const R = R0(); if (!R || R.seqT != null) return null;
      const P = G.player, lay = L();
      if (Math.abs(P.x - CX) < 60 && P.y > lay.AB - 10 && P.y < lay.AB + 56) return { k: 'crownAltar', o: R, x: CX, y: lay.AY - 18, t: STR('town.altar.interact.1') };
      return null;
    }
    function start() {
      const R = R0(); if (!R || R.seqT != null) return;
      R.seqT = 0; R.seqP = { x: G.player.x, y: G.player.y }; R.ev = {}; G.prompt = null;
      Object.assign(G.player, { state: 'idle', t: 0, queued: false, moving: false, upMove: false }); // v3.96 바치는 동안 제자리에서 걷지 않게
      for (const k in pressed) pressed[k] = false; mouse.down = false; mouse.rdown = false;
      sfx('select');
    }
    const busy = () => { const R = R0(); return !!(R && R.seqT != null); };
    // v3.83 왕관이 재가 된 뒤 주인공 말주머니 (스토리 문서 「재의 제단」)
    const ALTAR_SAY = { knight: [STR('town.altar.ALTAR_SAY.knight.0'), STR('town.altar.ALTAR_SAY.knight.1')], ranger: [STR('town.altar.ALTAR_SAY.ranger.0'), STR('town.altar.ALTAR_SAY.ranger.1')],
      mage: [STR('town.altar.ALTAR_SAY.mage.0'), STR('town.altar.ALTAR_SAY.mage.1')], priest: [STR('town.altar.ALTAR_SAY.priest.0'), STR('town.altar.ALTAR_SAY.priest.1')],
      gunner: [STR('town.altar.ALTAR_SAY.gunner.0'), STR('town.altar.ALTAR_SAY.gunner.1'), STR('town.altar.ALTAR_SAY.gunner.2')] };
    function update(dt) {
      const R = R0(); if (!R || R.seqT == null) return;
      if (R.talkOn) { flashT = Math.max(0, flashT - dt); TRUTH.update(dt); return; } // v3.83 제단 말주머니가 끝날 때까지 연출 멈춤
      if (R.dayT != null || R.snapReq) { dayUpdate(R, dt); return; } if (R.sunT != null) { sunUpdate(R, dt); return; } // v3.85 태양석 정화 → 낮의 도시
      const t0 = R.seqT, t = R.seqT += dt, ev = R.ev, hit = (k, at) => { if (!ev[k] && t >= at) { ev[k] = true; return true; } return false; };
      for (const k in pressed) pressed[k] = false; G.prompt = null; flashT = Math.max(0, flashT - dt); // 연출 중엔 update 본체를 건너뛰므로 번쩍임은 여기서 줄인다
      for (let i = 0; i < 3; i++) { if (hit('e' + i, TL.emerge[i])) sfx('blip', 1.2 + i * 0.15); if (hit('s' + i, TL.snap[i] + TL.snapDur)) sfx('coin', 0.9 + i * 0.1); }
      if (hit('done', TL.done)) { sfx('awaken'); flashT = 0.12; flashColor = '#fff0c0'; if (G.sunstone) { sunStart(R); return; } }
      if (hit('ring', TL.ring)) sfx('boss');
      if (hit('crumble', TL.crumble)) { sfx('block', 0.5); sfx('drop', 0.5); }
      if (hit('ban', TL.banner)) banner(STR('town.altar.update.1'), STR('town.altar.update.2'));
      if (hit('huh', TL.huh)) { const L = ALTAR_SAY[G.cls]; if (L && typeof TRUTH !== 'undefined') { R.talkOn = true; const LL = L.map(x => ['me', x]); LL[0].act = 'tilt'; /* v5.07 「?」 갸웃 뒤 대사 */ TRUTH.talk(LL, () => { R.talkOn = false; }); } else sayPlayer('…?', 2.2); } // v3.83 「…?」 대신 캐릭터별 말주머니 (F로 넘기는 동안 연출 멈춤)
      if (hit('gate', TL.gate[0])) sfx('drop', 0.6);
      if (t >= TL.end && t0 < TL.end) finish();
    }

    // ================================================================ v3.85 태양석 정화 → 낮의 도시
    // 태양석을 가진 채 파편을 바치면: 세 조각이 맞물린 직후(TL.done) 붉은 낙인 · 잿빛 왕관 대신 이 연출로 갈라짐.
    //  ① 정화 (R.sunT): 태양석이 주인공 품에서 떠올라 왕관 위로 → 두 번 고동 → 「찰나의 해」 → 낙인이 금빛으로 → 왕관이 방석에 내려앉음
    //  ② 낮의 도시 (R.dayT): 화면이 재가 되어 날아가며 「재가 되기 전의 성채」가 드러남 → 지명 문구 → 캐릭터별 감상 대사 → (임시) 4장으로
    const SUNT = { rise: 0.3, fly: 0.9, arrive: 1.7, p1: 1.8, p2: 2.15, flash: 2.5, sunEnd: 3.9, land: 4.8, end: 5.9 };
    const DAYT = { START: 0.4, SWEEP: 2.9, LIFE: 1.15, TB: 4.6, BLEN: 3.4, TD: 8.8, LINE: 2.5, FADE: 0.9 };
    const DAY_TITLE = STR('town.altar.top.1'), DAY_NTH = STR('town.altar.top.2'), DAY_SUB = STR('town.altar.top.3');
    const DAY_SAY = { knight: [STR('town.altar.DAY_SAY.knight.0'), STR('town.altar.DAY_SAY.knight.1'), STR('town.altar.DAY_SAY.knight.2'), STR('town.altar.DAY_SAY.knight.3')],
      ranger: [STR('town.altar.DAY_SAY.ranger.0'), STR('town.altar.DAY_SAY.ranger.1'), STR('town.altar.DAY_SAY.ranger.2'), STR('town.altar.DAY_SAY.ranger.3')],
      mage: [STR('town.altar.DAY_SAY.mage.0'), STR('town.altar.DAY_SAY.mage.1'), STR('town.altar.DAY_SAY.mage.2'), STR('town.altar.DAY_SAY.mage.3')],
      priest: [STR('town.altar.DAY_SAY.priest.0'), STR('town.altar.DAY_SAY.priest.1'), STR('town.altar.DAY_SAY.priest.2'), STR('town.altar.DAY_SAY.priest.3')],
      gunner: [STR('town.altar.DAY_SAY.gunner.0'), STR('town.altar.DAY_SAY.gunner.1'), STR('town.altar.DAY_SAY.gunner.2'), STR('town.altar.DAY_SAY.gunner.3')] };
    const BYR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dq = (x, y) => BYR[((y & 3) << 2) | (x & 3)] / 16;
    const SUNS = ['...k...', '..kYk..', '.kYWYk.', 'kYWWWYk', '.kYWYk.', '..kOk..', '...k...'], SUNS_P = { k: '#5a3a08', Y: '#ffd860', W: '#fff6d0', O: '#e8a030' };
    let SUNK = 0, HIDEP = false, DRAWP = false;
    const sunStart = R => { R.sunT = 0; R.sunEv = {}; dayImg(); if (typeof DAYC !== 'undefined') DAYC.preload(); /* v3.87 낮의 도시 걷는 맵 그림을 미리 불러옴 */ };
    const crownRest = () => { const lay = L(), C = crownArt(); return lay.AY + 6 - C.h * CS / 2 + 4; };
    function sunCrown(s) { const lay = L(); if (s < SUNT.sunEnd) return [lay.air.x, lay.air.y + (Math.floor(s / 0.4) % 2 ? -2 : 0)]; const k = clampV((stepT(s, 12) - SUNT.sunEnd) / (SUNT.land - SUNT.sunEnd), 0, 1), e = k * k * (3 - 2 * k); return [lay.air.x, Math.round((lay.air.y + (crownRest() - lay.air.y) * e) / 2) * 2]; }
    function stonePos(R, s) { const P0 = R.seqP, lay = L(), up = [P0.x, P0.y - 58], to = [lay.air.x, lay.air.y - 36];
      if (s < SUNT.rise) return null;
      if (s < SUNT.fly) { const k = ease((s - SUNT.rise) / (SUNT.fly - SUNT.rise)); return [P0.x, P0.y - 26 - 32 * k]; }
      if (s < SUNT.arrive) { const k = ease((stepT(s, 20) - SUNT.fly) / (SUNT.arrive - SUNT.fly)), mx = (up[0] + to[0]) / 2 + 50, my = Math.min(up[1], to[1]) - 40, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k; return [a * up[0] + b * mx + c * to[0], a * up[1] + b * my + c * to[1]]; }
      return [to[0], to[1] + (Math.floor(s / 0.3) % 2 ? -2 : 0)]; }
    function drawStone(x, y) { SUNS.forEach((r, j) => { for (let i = 0; i < r.length; i++) { if (r[i] === '.') continue; ctx.fillStyle = SUNS_P[r[i]]; ctx.fillRect(snap2(x) + (i - 3) * 2, snap2(y) + (j - 3) * 2, 2, 2); } }); }
    function dglow(cx, cy, r, col, a) { for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) { const d = Math.hypot(x, y) / r; if (d > 1) continue; if (dq((cx + x) >> 1, (cy + y) >> 1) < (1 - d) * a) { ctx.fillStyle = col; ctx.fillRect(snap2(cx + x), snap2(cy + y), 2, 2); } } }
    function sunUpdate(R, dt) {
      const s = R.sunT += dt, ev = R.sunEv, hit = (k, at) => { if (!ev[k] && s >= at) { ev[k] = true; return true; } return false; };
      for (const k in pressed) pressed[k] = false; G.prompt = null; flashT = Math.max(0, flashT - dt);
      if (hit('rise', SUNT.rise)) sfx('blip', 1.4);
      if (hit('fly', SUNT.fly)) sfx('select');
      if (hit('p1', SUNT.p1)) sfx('coin', 0.8); if (hit('p2', SUNT.p2)) sfx('coin', 1.0);
      if (hit('flash', SUNT.flash)) { sfx('awaken'); flashT = 0.3; flashColor = '#fff6d0'; }
      if (hit('land', SUNT.land)) sfx('coin', 0.7);
      if (s >= SUNT.end - 0.06) HIDEP = true; // 옛 화면을 찍기 한 프레임 앞서 주인공을 숨김 (전환 중엔 따로 그림)
      if (s >= SUNT.end) R.snapReq = true;
    }
    function sunTop(R) { // 어둠 위: 왕관 · 태양석 · 찰나의 해
      const s = R.sunT, C = crownArt(), lay = L(), [cx, cy] = sunCrown(s), ox = cx - C.w, oy = cy - C.h;
      ctx.imageSmoothingEnabled = false;
      sparks(TL.done + s, TL.done, lay.air.x, lay.air.y, ['#ffe9a0', '#ffffff', '#e0b040'], 20, 300);
      const sx = lay.air.x, sy = lay.air.y - 36;
      if (s >= SUNT.flash && s < SUNT.sunEnd) { // 찰나의 해: 원반 + 도는 빛살
        const k = s < SUNT.flash + 0.15 ? (s - SUNT.flash) / 0.15 : s < 3.4 ? 1 : Math.max(0, 1 - (s - 3.4) / (SUNT.sunEnd - 3.4)), rr = Math.round(14 * k);
        dglow(sx, sy, 30 + Math.round(60 * k), '#ffd860', 0.55 * k);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + stepT(s, 12) * 0.9, len = (i % 2 ? 46 : 70) * k; for (let d = rr + 4; d < rr + len; d += 4) { ctx.fillStyle = d < rr + len * 0.5 ? '#fff6d0' : '#ffd860'; ctx.fillRect(snap2(sx + Math.cos(a) * d), snap2(sy + Math.sin(a) * d), 2, 2); } }
        for (let y = -rr; y <= rr; y += 2) for (let x = -rr; x <= rr; x += 2) { const d = Math.hypot(x, y); if (d > rr) continue; ctx.fillStyle = d > rr - 3 ? '#ffd860' : '#fff6d0'; ctx.fillRect(snap2(sx + x), snap2(sy + y), 2, 2); }
      }
      if (s >= SUNT.land) { const p = Math.max(0, Math.sin(clampV((s - SUNT.land) / (SUNT.end - SUNT.land), 0, 1) * Math.PI)); dglow(cx, cy, 44, '#ffe9a0', 0.7 * p); } // 정화된 왕관의 고동
      blit(C.full, ox, oy);
      if (s >= SUNT.flash + 0.2 && Math.floor(s * 6) % 3 === 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect(snap2(ox + C.pc[i][0] * CS), snap2(oy + C.pc[i][1] * CS - 2), 2, 2); } // 보석 반짝임
      if (s < SUNT.flash) { const p = stonePos(R, s); if (p) {
        if (s > SUNT.fly && s < SUNT.arrive + 0.2) for (let k = 1; k <= 5; k++) { const q = stonePos(R, s - k * 0.06); if (!q) continue; ctx.fillStyle = k % 2 ? '#ffd860' : '#fff6d0'; ctx.fillRect(snap2(q[0] + (hash(k * 3) - 0.5) * 6), snap2(q[1] + (hash(k * 7) - 0.5) * 6), 2, 2); }
        for (const t0 of [SUNT.p1, SUNT.p2]) { const u = (s - t0) / 0.32; if (u >= 0 && u < 1) { const r = 6 + u * 26; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; if ((i + Math.floor(u * 4)) % 2) continue; ctx.fillStyle = u < 0.5 ? '#fff6d0' : '#ffd860'; ctx.fillRect(snap2(p[0] + Math.cos(a) * r), snap2(p[1] + Math.sin(a) * r), 2, 2); } } }
        if (Math.floor(s * 8) % 2) dglow(snap2(p[0]), snap2(p[1]), 12, '#ffd860', 0.5);
        drawStone(p[0], p[1]); } }
      if (s >= SUNT.flash + 0.3) for (let i = 0; i < 14; i++) { const ph = ((s - SUNT.flash) * 0.5 + hash(i * 4)) % 1; if (hash(i * 11) > clampV((s - SUNT.flash) / 1.2, 0, 1)) continue; ctx.fillStyle = i % 3 ? '#f2d78c' : '#ffffff'; ctx.fillRect(snap2(lay.ring.x + (hash(i) - 0.5) * 240), snap2(lay.ring.y + 20 - ph * 120), 2, 2); } // 피어오르는 빛 알갱이
    }
    function sunLights(R, list) { const s = R.sunT, lay = L(), [cx, cy] = sunCrown(s), p = s < SUNT.flash ? stonePos(R, s) : null;
      list.push({ x: cx, y: cy, r: 90, a: 0.85, c: '255,200,110', ca: 0.12 });
      if (p) list.push({ x: p[0], y: p[1], r: 46, a: 0.8, c: '255,216,96', ca: 0.2 });
      if (s >= SUNT.flash) { const k = s < 3.4 ? 1 : Math.max(0.35, 1 - (s - 3.4) / 1.4 * 0.65); list.push({ x: lay.air.x, y: lay.air.y - 36, r: 520 * k, a: 1, c: '255,224,160', ca: 0.16 * k }); list.push({ x: lay.ring.x, y: lay.ring.y, r: 200, a: 0.6, c: '255,200,110', ca: 0.1 }); } }

    // ---- 낮의 도시: 옛 화면(찍어 둔 그림)이 칸 단위로 재가 되어 날아가고 새 맵이 드러남 — 화면 좌표, 2px 칸
    let DCV = null; const dcv = () => { if (!DCV) { const c = document.createElement('canvas'); c.width = VW; c.height = VH; DCV = { c, g: c.getContext('2d', { willReadFrequently: true }) }; } return DCV; }; // v3.85 화면 그림을 읽고 쓰는 일은 전부 이 보조 캔버스에서 — 게임 캔버스에서 직접 읽으면 브라우저가 그 캔버스를 느린 방식으로 바꿔 이후 프레임이 떨어짐
    let DAYI = null, DAYN = null, DAYO = null, DBUF = null, DTH = null, DR1 = null, DR2 = null, DR3 = null, DSH = null, DPART = null;
    function dayImg() { if (DAYI || typeof DAYCITY_PNG === 'undefined') return; DAYI = new Image(); DAYI.onload = () => { const g = dcv().g; g.drawImage(DAYI, 0, 0); DAYN = g.getImageData(0, 0, VW, VH).data; }; DAYI.src = 'data:image/png;base64,' + DAYCITY_PNG; }
    function dayPrep() { const CW = VW / 2, CH = VH / 2, hs = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); }, sm = t => t * t * (3 - 2 * t);
      const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
      DBUF = ctx.createImageData(VW, VH); DTH = new Float32Array(CW * CH); DR1 = new Float32Array(CW * CH); DR2 = new Float32Array(CW * CH); DR3 = new Float32Array(CW * CH); DPART = new Int32Array(60000 * 3);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = y * CW + x; DR1[i] = hs(x * 1.7, y * 2.3); DR2[i] = hs(x * 3.1 + 7, y * 1.3 + 3); DR3[i] = hs(x * 0.7 + 19, y * 4.1 + 11);
        DTH[i] = DAYT.SWEEP * (x / CW) * 0.86 + 0.34 * (y / CH) + 0.55 * (vn(x / 34, y / 26) - 0.5) + 0.2 * (vn(x / 9, y / 7) - 0.5) + 0.1 * DR1[i]; } }
    const dayLines = () => DAY_SAY[G.cls] || DAY_SAY.knight;
    const dayEnd = () => null; // v3.85 감상 대사는 F로 넘김 — 끝난 시각은 R.dayEndT
    function dayUpdate(R, dt) {
      const next = take('f') || take(' ') || take('enter');
      for (const k in pressed) pressed[k] = false; G.prompt = null; flashT = Math.max(0, flashT - dt);
      if (!DAYN || !DAYO) return; // 그림이 준비될 때까지 기다림
      const ev = R.sunEv, d = R.dayT += dt, hit = (k, at) => { if (!ev[k] && d >= at) { ev[k] = true; return true; } return false; };
      if (hit('sweep', DAYT.START)) { sfx('block', 0.5); sfx('drop', 0.5); }
      if (hit('title', DAYT.TB)) sfx('select');
      R.dayCd = Math.max(0, (R.dayCd || 0) - dt);
      if (R.dayEndT == null) {
        if (R.dayLi == null) { if (d >= DAYT.TD) { R.dayLi = 0; R.dayCd = 0.25; sfx('blip', 0.9); } }
        else if (next && R.dayCd <= 0) { R.dayCd = 0.16; R.dayLi++; if (R.dayLi >= dayLines().length) { R.dayLi = null; R.dayEndT = d; sfx('blip', 0.9); } else sfx('blip', 0.9); } // v3.85 감상 대사는 F로 넘김
      } else if (!R.dayHand && typeof DAYC !== 'undefined' && DAYC.ready() && DAYC.start({ sx: G.player.x - CAMX, sy: G.player.y - CAMY, onEnd: te => { DAYO = null; if (!te) finish(); /* v4.58 애쉬른을 쓰러뜨리면 결말 장면이 이어받음 (4장으로 가지 않음) */ } })) { R.dayHand = true; HIDEP = false; G.sunstone = false; G.dayCity = true; } // v3.87 감상 대사가 끝나면 그 자리에서 걸어 다니는 구간으로 (성문 앞 → 광장 → 탑) — 탑 문으로 들어가면 아래 임시 흐름으로
      else if (!R.dayHand && typeof DAYC !== 'undefined' && DAYC.pending() && d - (R.dayWait0 == null ? (R.dayWait0 = d) : R.dayWait0) < 30) R.dayEndT = d; // v3.88 걷는 맵 그림을 아직 받는 중이면 어두워지지 않고 그 자리에서 기다림 (30초가 지나면 아래 예전 흐름)
      else if (!R.dayHand && d >= R.dayEndT + DAYT.FADE) { HIDEP = false; G.sunstone = false; G.dayCity = true; DAYO = null; finish(); } // (임시) 낮의 도시 다음 내용이 생기기 전까지는 4장으로 이어짐
    }
    const cineOn = () => { const R = R0(); return !!(R && R.dayT != null && R.dayEndT == null) || (typeof DAYC !== 'undefined' && DAYC.cine()); }; /* v3.87 걷는 구간의 전환 · 첫 인사 컷신도 */ // v3.85 낮의 도시: 위아래 띠 · HUD 숨김 (72_cinema)
    function dayScreen(R) {
      if (R.snapReq && !DAYO && R.dayT == null) { { const q = dcv(); q.g.drawImage(cv, 0, 0); DAYO = q.g.getImageData(0, 0, VW, VH).data; } if (!DTH) dayPrep(); DSH = null; R.dayT = 0; R.sunEv = {}; } // 옛 화면을 찍어 둠 (주인공 없이)
      if (R.dayT == null || !DAYO) return;
      if (!DAYN) { const q = dcv(); q.g.putImageData(new ImageData(new Uint8ClampedArray(DAYO), VW, VH), 0, 0); ctx.drawImage(q.c, 0, 0); return; }
      const t = R.dayT, T = t - DAYT.START, D = DBUF.data, CW = VW / 2, CH = VH / 2, W = VW, OLD = DAYO, NEW = DAYN, LIFE = DAYT.LIFE; let np = 0;
      const setPx = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= VW - 1 || y >= VH - 1) return; for (let j = 0; j < 2; j++) { const o = ((y + j) * W + x) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; } };
      for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) { const i = cy * CW + cx, d = T - DTH[i], x = cx * 2, y = cy * 2, o = (y * W + x) * 4; let r, g, b;
        if (d < 0) { r = OLD[o]; g = OLD[o + 1]; b = OLD[o + 2];
          if (d > -0.3) { const k = (d + 0.3) / 0.3, l = r * 0.3 + g * 0.59 + b * 0.11, a = 70 + l * 0.9 + DR1[i] * 40; r += (a - r) * k; g += (a - 2 - g) * k; b += (a - 6 - b) * k; } } // 잿빛으로 바램
        else { r = NEW[o]; g = NEW[o + 1]; b = NEW[o + 2];
          if (d < 0.55 && dq(cx, cy) < (1 - d / 0.55) * 0.75) { r = 255; g = 236; b = 196; } // 드러나는 순간의 빛
          else { const v = x * 0.5 - y + 900, bm = Math.sin(v * 0.017 + t * 0.22) + 0.55 * Math.sin(v * 0.043 + 1.3 - t * 0.12), lv = bm > 1.05 ? 0.34 : bm > 0.75 ? 0.16 : 0; if (lv && dq(cx, cy) < lv) { r += (255 - r) * 0.5; g += (246 - g) * 0.5; b += (206 - b) * 0.5; } } // 사선으로 드는 햇살 (디더)
          if (d < LIFE && np < 60000 && DR3[i] > Math.sqrt(d / LIFE)) { const px = x + d * (70 + 60 * DR1[i]) + Math.sin(d * 7 + DR2[i] * 6.28) * 5, py = y - d * (22 + 40 * DR2[i]) - d * d * 14 + Math.cos(d * 5 + DR1[i] * 6.28) * 3; DPART[np * 3] = Math.round(px) & ~1; DPART[np * 3 + 1] = Math.round(py) & ~1; DPART[np * 3 + 2] = i; np++; } }
        for (let j = 0; j < 2; j++) { const q = ((y + j) * W + x) * 4; D[q] = r; D[q + 1] = g; D[q + 2] = b; D[q + 3] = 255; D[q + 4] = r; D[q + 5] = g; D[q + 6] = b; D[q + 7] = 255; } }
      for (let k = 0; k < np; k++) { const i = DPART[k * 3 + 2], a = 150 + DR1[i] * 70 + DR2[i] * 26; setPx(DPART[k * 3], DPART[k * 3 + 1], a, a - 3, a - 8); } // 날아가는 재
      { const k = clampV((T - DAYT.SWEEP - 0.6) / 1.0, 0, 1); if (k > 0) for (let n = 0; n < 26; n++) { const ph = (t * 0.06 + n * 0.137) % 1, x = (60 + (n * 211) % 640 + Math.sin(ph * 12 + n) * 10) | 0, y = (350 - ph * 300) | 0; if ((Math.floor(t * 3) + n) % 4 && hash(n * 3) < k) setPx(x & ~1, y & ~1, 255, 244, 200); } } // 떠도는 빛 알갱이
      { const q = dcv(); q.g.putImageData(DBUF, 0, 0); ctx.drawImage(q.c, 0, 0); }
      // 주인공: 긴 사선 그림자(드러난 자리에만 · 디더) + 몸
      const P = G.player, psx = Math.round(P.x - CAMX), psy = Math.round(P.y - CAMY), main = ctx, wt0 = WTEXT.length, npz = G.parts.length;
      if (!DSH) { const c = document.createElement('canvas'); c.width = 128; c.height = 96; DSH = { c, g: c.getContext('2d', { willReadFrequently: true }) }; }
      DRAWP = true; P.inv = 0; P.iframe = 0; P.hurtT = 0; P.moving = false; P.state = 'idle'; // v3.93 제자리에서 달리는 모션으로 서 있던 문제 (대기 자세로) // v3.92 낮의 도시에 처음 들어설 때 무적 시간 때문에 주인공이 깜빡이던 문제
      try { DSH.g.setTransform(1, 0, 0, 1, 0, 0); DSH.g.clearRect(0, 0, 128, 96); DSH.g.setTransform(1, 0, 0, 1, 64 - P.x, 80 - P.y); ctx = DSH.g; drawPlayer(); } catch (e) { console.error(e); } finally { ctx = main; }
      { const sd = DSH.g.getImageData(0, 0, 128, 80).data; ctx.fillStyle = 'rgba(20,27,22,.55)';
        for (let y = 0; y < 80; y += 2) for (let x = 0; x < 128; x += 2) { if (sd[(y * 128 + x) * 4 + 3] < 128) continue; const h = 80 - y, X = (psx + x - 64 + Math.round(h * 0.9)) & ~1, Y = (psy + Math.round(h * 0.45)) & ~1; if ((((X >> 1) + (Y >> 1)) & 1) || X < 0 || Y < 0 || X >= VW || Y >= VH) continue; if (T - DTH[(Y >> 1) * CW + (X >> 1)] < 0.3) continue; ctx.fillRect(X, Y, 2, 2); } }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, -CAMX, -CAMY); try { drawPlayer(); } catch (e) { console.error(e); } ctx.restore();
      if (typeof DAYC !== 'undefined' && psx >= 0 && psy >= 0 && psx < VW && psy < VH && T - DTH[(psy >> 1) * CW + (psx >> 1)] > 0.3) { if (R.crownT == null) { R.crownT = t; sfx('coin', 1.3); } DAYC.crownAt(psx, psy, P.face, 0, t - R.crownT); } // v3.92 드러나는 순간 「뿅」 // v3.91 낮의 세계가 드러난 뒤로 머리 위에 왕관이 떠 있음
      DRAWP = false; WTEXT.length = Math.min(WTEXT.length, wt0); G.parts.length = Math.min(G.parts.length, npz);
      // 지명 문구
      if (t >= DAYT.TB && t < DAYT.TB + DAYT.BLEN) { const a = Math.min(clampV((t - DAYT.TB) / 0.3, 0, 1), clampV((DAYT.TB + DAYT.BLEN - t) / 0.4, 0, 1));
        const out = (s, x, y, col, o, sh) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o, o], [-o, o], [o, -o], [-o, -o]]) ctx.fillText(s, x + dx, y + dy); if (sh) { ctx.fillText(s, x + 2, y + 4); ctx.fillText(s, x, y + 6); ctx.fillStyle = sh; ctx.fillText(s, x, y + 4); } ctx.fillStyle = col; ctx.fillText(s, x, y); };
        ctx.save(); ctx.globalAlpha = Math.ceil(a * 3) / 3; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.font = 'bold 24px Galmuri11'; try { ctx.letterSpacing = '3px'; } catch (e) {} out(DAY_TITLE, VW / 2 + 2, 206, '#f2d78c', 2, '#7a4a12'); try { ctx.letterSpacing = '0px'; } catch (e) {}
        ctx.font = '12px Galmuri11'; out(DAY_NTH, VW / 2, 174, '#ffd89a', 1); // v3.85 「N번째 밤」 자리에 「첫 번째 낮」 · v5.17 v5.14 타이틀 카드를 빼고 예전 지명 문구로 되돌림
        ctx.font = '10px Galmuri9'; out(DAY_SUB, VW / 2, 228, '#efe6d2', 1); ctx.restore(); }
      // 감상 대사 (문장마다 말주머니 하나)
      if (R.dayLi != null) { const Ls = dayLines(), s = Ls[R.dayLi]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); paintBubble(s, psx, psy - 34, 0); bubbleKey(s, R.dayLi < Ls.length - 1 ? STR('town.altar.dayScreen.1') : STR('town.altar.dayScreen.2'), psx, psy - 48); ctx.restore(); } // 문장마다 말주머니 하나 · F로 넘김
      // 끝: 4단계로 어두워짐
      if (R.dayEndT != null) { const k = Math.min(4, Math.floor((t - R.dayEndT) / (DAYT.FADE / 4)) + 1); ctx.fillStyle = `rgba(0,0,0,${k / 4})`; ctx.fillRect(0, 0, VW, VH); }
    }
    const hideP = () => HIDEP && !DRAWP && !!R0();

    // ---- 그리기
    function ents(list) {
      const R = R0(); if (!R) return;
      const t = st(), lay = L(), lit = [0, 1, 2].map(i => t >= TL.snap[i] + TL.snapDur);
      list.push({ y: A.y0 - 300, d: () => { SUNK = R.sunT != null ? clampV((R.sunT - SUNT.flash - 0.1) / 1.0, 0, 1) : 0; drawBrand(t, lit); } }); // 바닥 낙인 (바닥 바로 위)
      list.push({ y: lay.gb, d: () => drawGate(t) });
      list.push({ y: lay.AB, d: () => { dshRect(ctx, lay.AX + 2, lay.AB - 2, 88, 6, 0.5); blit(altarArt(lit), lay.AX, lay.AY); } });
      lay.stat.forEach((sx, i) => list.push({ y: lay.statY, d: () => { dshRect(ctx, snap2(sx - 16), lay.statY - 2, 32, 4, 0.5); const c = statueArt(t >= TL.stat[i], i === 1); blit(c, sx - 16, lay.statY - c.height * CS); } }));
    }
    function drawGate(t) {
      const Gt = gateArt(), lay = L(), x0 = lay.gx, y0 = lay.gy;
      const open = t < TL.gate[0] ? 0 : Math.min(Gt.LW - 3, Math.floor((t - TL.gate[0]) / ((TL.gate[1] - TL.gate[0]) / (Gt.LW - 3))));
      blit(Gt.back, x0, y0);
      [0, 1].forEach(side => { // 안쪽으로 열리며 칸을 덜어 내 좁아짐 (늘이기·회전 없음)
        const src = Gt.leaves[side], wk = Gt.LW - open, lx = side ? x0 + Gt.cx * CS + (Gt.LW - wk) * CS : x0 + (Gt.cx - Gt.LW) * CS;
        for (let i = 0; i < wk; i++) { const sx = side ? (Gt.LW - wk) + Math.floor(i * Gt.LW / wk) - (Gt.LW - wk) : Math.floor(i * Gt.LW / wk); ctx.drawImage(src, Math.min(Gt.LW - 1, Math.max(0, sx)), 0, 1, Gt.h, lx + i * CS, y0, CS, Gt.h * CS); }
        if (open > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(0.6, Math.ceil(open / 5) * 0.12)})`; ctx.fillRect(lx, y0, wk * CS, Gt.bot * CS); }
      });
      blit(Gt.frame, x0, y0);
      blit(Gt.steps, CX - Gt.SW, lay.gb); // v3.20 돌계단 (칸 그림)
      if (t > TL.gate[0] && t < TL.gate[1] + 0.6) for (let i = 0; i < 22; i++) { const ph = ((t - TL.gate[0]) * 0.9 + hash(i)) % 1, x = CX + (hash(i * 5) - 0.5) * 120 + (hash(i * 9) - 0.5) * 30 * ph; ctx.fillStyle = ph > 0.66 ? '#5e5868' : '#8a8496'; ctx.fillRect(snap2(x), snap2(lay.gb + 4 + ph * 22), 2, 2); }
    }
    function top() { // 어둠 위: 파편 · 왕관 · 빛기둥 · 불티
      const R = R0(); if (!R || R.seqT == null) return;
      if (R.sunT != null) { sunTop(R); return; } // v3.85
      const t = R.seqT, C = crownArt(), lay = L();
      ctx.imageSmoothingEnabled = false;
      if (t < TL.done) {
        for (let i = 0; i < 3; i++) {
          const p = shardPos(R, i, t); if (!p) continue;
          const ox = p[0] - C.pc[i][0] * CS, oy = p[1] - C.pc[i][1] * CS;
          if (t > TL.fly[i] && t < TL.fly[i] + TL.flyDur + 0.25) for (let k = 1; k <= 4; k++) { const q = shardPos(R, i, t - k * 0.07); if (!q) continue; ctx.fillStyle = k % 2 ? GEM[i].c : '#ffffff'; ctx.fillRect(snap2(q[0] + (hash(k + i * 9) - 0.5) * 8), snap2(q[1] + (hash(k * 3 + i) - 0.5) * 8), 2, 2); }
          if (Math.floor(t / 0.2) % 2 === 0) blit(C.glow[i], ox, oy);
          const fl = t >= TL.snap[i] + TL.snapDur && t < TL.snap[i] + TL.snapDur + 0.08;
          blit(fl ? C.white : C.pieces[i], ox, oy);
        }
      } else {
        const [cx, cy] = crownCenter(t), ox = cx - C.w, oy = cy - C.h;
        if (t >= TL.pillar[0] && t < TL.pillar[1] && t < TL.crumble) {
          const fl = Math.floor(t * 8) % 2;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          [[20, 0.12], [12, 0.18], [6, 0.32], [2, 0.5]].forEach(([hw, a]) => { ctx.fillStyle = `rgba(255,214,140,${a + (fl ? 0.04 : 0)})`; ctx.fillRect(snap2(cx - hw), lay.gy, hw * 2, snap2(cy + 4 - lay.gy)); });
          ctx.restore();
          for (let i = 0; i < 10; i++) { const ph = ((t - TL.pillar[0]) * 0.8 + hash(i * 4)) % 1; ctx.fillStyle = i % 3 ? '#f2d78c' : '#ffffff'; ctx.fillRect(snap2(cx + (hash(i) - 0.5) * 30), snap2(cy - ph * 150), 2, 2); }
        }
        if (t < TL.crumble) {
          const gk = t < TL.gray[0] ? 0 : Math.min(4, Math.floor((t - TL.gray[0]) / ((TL.gray[1] - TL.gray[0]) / 4)) + 1); // 금빛 → 잿빛 4단계
          blit(t < TL.done + 0.08 ? C.white : gk ? ashCrown(gk) : C.full, ox, oy);
          const ck = t - TL.done; if (ck >= 0.08 && ck < 0.75) blit(C.cracks[ck < 0.25 ? 0 : ck < 0.5 ? 1 : 2], ox, oy);
          if (gk >= 3 && Math.floor(t * 10) % 2) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#8a8480'; ctx.fillRect(snap2(ox + hash(i * 7 + Math.floor(t * 10)) * C.w * 2), snap2(oy + C.h * 2 + 2), 2, 2); } // 부스러기가 먼저 떨어짐
        } else drawCrumble(t - TL.crumble, ox, oy);
      }
      for (let i = 0; i < 3; i++) { const p = shardPos(R, i, TL.snap[i] + TL.snapDur + 0.01) || [0, 0]; sparks(t, TL.snap[i] + TL.snapDur, p[0], p[1], [GEM[i].c, '#ffffff', GEM[i].l], 12, i * 50); }
      sparks(t, TL.done, lay.air.x, lay.air.y, ['#ffe9a0', '#ffffff', '#e0b040'], 20, 300);
    }
    function lights(list) {
      const R = R0(); if (!R) return;
      const t = st(), lay = L(), lit = [0, 1, 2].map(i => t >= TL.snap[i] + TL.snapDur);
      list.push({ x: CX, y: lay.AY + 30, r: 70, a: 0.35 });
      if (R.seqT == null) return;
      if (R.sunT != null) { sunLights(R, list); return; } // v3.85
      if (t < TL.done) for (let i = 0; i < 3; i++) { const p = shardPos(R, i, t); if (p) list.push({ x: p[0], y: p[1], r: 50, a: 0.7, c: GEM[i].rgb, ca: 0.2 }); }
      else if (t < TL.crumble) { const [cx, cy] = crownCenter(t), g = t >= TL.gray[0]; list.push({ x: cx, y: cy, r: g ? 60 : 90, a: g ? 0.5 : 0.85, c: g ? '200,196,190' : '255,200,110', ca: g ? 0.05 : 0.12 }); if (t < TL.pillar[1]) list.push({ x: cx, y: cy - 60, r: 110, a: 0.6, c: '255,214,140', ca: 0.1 }); }
      lay.stat.forEach((sx, i) => { if (t >= TL.stat[i]) list.push({ x: sx, y: lay.statY - 58, r: 44, a: 0.6, c: '255,50,30', ca: 0.22 }); });
      for (let i = 0; i < 3; i++) if (lit[i]) { const a = NODE_A[i]; list.push({ x: lay.ring.x + Math.cos(a) * 85, y: lay.ring.y + Math.sin(a) * 85 * SQ, r: 34, a: 0.6, c: GEM[i].rgb, ca: 0.2 }); }
      if (t >= TL.ring) { const k = clampV((t - TL.ring) / TL.ringDur, 0, 1); list.push({ x: lay.ring.x - 70, y: lay.ring.y, r: 110, a: 0.45 * k, c: '255,50,30', ca: 0.14 }); list.push({ x: lay.ring.x + 70, y: lay.ring.y, r: 110, a: 0.45 * k, c: '255,50,30', ca: 0.14 }); list.push({ x: lay.ring.x, y: lay.ring.y + 30, r: 100, a: 0.45 * k, c: '255,50,30', ca: 0.14 }); }
      const Gt = gateArt(), open = t < TL.gate[0] ? 0 : Math.min(Gt.LW - 3, Math.floor((t - TL.gate[0]) / ((TL.gate[1] - TL.gate[0]) / (Gt.LW - 3))));
      if (open > 0) list.push({ x: CX, y: lay.gb - 12, r: 30 + open * 4, a: 0.75, c: '255,90,50', ca: 0.14 });
    }
    function screen() { // 화면 좌표: 4단계로 어두워짐
      const R = R0(); if (R && R.dayHand) return; /* v3.87 걷는 구간은 DAYC가 그림 */ if (R && (R.snapReq || R.dayT != null)) { dayScreen(R); return; } // v3.85
      if (!R || R.seqT == null || R.seqT < TL.fade[0]) return;
      const k = Math.min(4, Math.floor((R.seqT - TL.fade[0]) / ((TL.fade[1] - TL.fade[0]) / 4)) + 1);
      ctx.fillStyle = `rgba(0,0,0,${k / 4})`; ctx.fillRect(0, 0, VW, VH);
    }
    return { enter, greet, interact, start, busy, update, ents, top, lights, screen, isRoom: () => !!R0(), hideP, cineOn, crownArt, GEM, gateArt, altarArt, statueArt }; // v2.54 왕관 그림은 엔딩도 씀
  })();


'use strict';

// 잿빛 왕관 원정대 — 39_altarwind.js : v3.20 왕도 성문 앞 제단 방 오른쪽 아래의 「바람이 새는 잔해 더미」 → 용의 유적 입구
// 조건: 그 캐릭터의 2회차 + 이번 판에 진실 1 · 2 · 3을 모두 봄 (3→4 대장간 음유시인 「제단의 바람 소리」와 같음)
// 잔해 더미 두 곳(오른쪽 아래 큰 것 · 왼쪽 아래 작은 것)은 늘 있는 장애물. 조건을 채웠을 때만 오른쪽 더미에서 바람이 새고 상호작용 · 부수기가 됨
// 말을 걸면 주인공 혼잣말뿐 · 여러 번(9번) 공격하면 잔해가 걷히며 룬이 새겨진 돌 테 + 석재 사다리 구멍이 드러남 → 「F 내려가기」로 용의 유적
// 잔해 · 구멍은 장애물 (밟고 지나갈 수 없음). 그림은 FP(11_altar_forge.js)의 도트 도우미 (칸 = 2px · 외곽선 · 디더 그림자)
const ALTARWIND = (() => {
  const room = () => { const R = G && G.dun && G.dun.altar && G.dun.cur; return R && R.type === 'altar' ? R : null; }; // 잔해는 늘 있음 (1회차 · 다른 조건에서도) — 바람 · 상호작용 · 부수기는 아래 조건일 때만
  const on = () => { const R = G && G.dun && G.dun.altar && G.dun.cur; if (!R || R.type !== 'altar' || R.seqT != null) return null;
    const run = G.truthRun || {}; return TRUTH.loop2() && run.t1 && run.t2 && run.t3 ? R : null; };
  const pos = () => ({ x: (A.x1 - 58) & ~1, y: (A.y1 - 26) & ~1 }); // 바닥 오른쪽 아래 모서리 (구멍 한가운데)
  const HITS = 9; // 이만큼 때려야 걷힘 (3번마다 위쪽 돌이 한 겹씩 굴러 떨어짐)

  // ================================================================ 그림 (칸 좌표 · 그림 안의 구멍 중심 = CX, CY)
  const W = 46, H = 32, CX = 23, CY = 19;
  const P = ['#aea89c', '#948e84', '#77726a', '#5e5952', '#4a4640', '#373531']; // 제단 방 바닥 돌과 같은 따뜻한 잿빛 (바닥 그림에서 뽑은 색) // 돌 (밝 → 어둠) — 빛은 왼쪽 위
  const VOID = ['#0b0a08', '#110f0c', '#171511'], VOIDS = new Set(VOID);
  const hh = (x, y, s) => FP.hh(x, y, s);
  const EDGE = '#23211d';
  // 돌 하나를 그린 뒤: 뒤에 깔린 돌과 맞닿는 칸에 어두운 틈을 둘러 돌끼리 또렷이 나뉘게
  function sep(S, cells) { const own = new Set(cells.map(([x, y]) => x + ',' + y)); for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!own.has(k) && S.has(x + dx, y + dy) && !VOIDS.has(S.get(x + dx, y + dy))) S.set(x + dx, y + dy, EDGE); } }
  // 시드가 같은 난수 (같은 판이면 늘 같은 모양)
  const rng = sd => () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // 거친 돌: 가장자리가 울퉁불퉁한 덩이 (각마다 반지름이 다름) · 윗면이 밝고 오른쪽 아래로 어두움 · 결 얼룩
  function rock(S, cx, cy, rx, ry, sd, dark = 0) { const C = [], R = rng(sd), J = Array.from({ length: 8 }, () => 0.72 + R() * 0.4), flat = R() < 0.45;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 8, i = Math.floor(a) % 8, f = a - Math.floor(a), lim = J[i] * (1 - f) + J[(i + 1) % 8] * f;
      if (Math.hypot(dx, dy) > lim) continue;
      let l = -0.5 * dx - 0.9 * dy + (hh(x, y, sd) - 0.5) * 0.4; if (flat && dy < -0.35) l += 0.35; // 넓적한 돌은 윗면이 평평하게 밝음
      const k = l > 0.6 ? 0 : l > 0.15 ? 1 : l > -0.3 ? 2 : l > -0.75 ? 3 : 4;
      S.set(x, y, P[Math.min(5, k + dark)]); C.push([x, y]);
    }
    sep(S, C);
  }
  // 나무 조각 (부러진 판자 · 들보): (x0,y0)→(x1,y1) 굵기 th칸 · 윗면 밝고 아래 어두움 · 나뭇결 · 쪼개진 끝 · 박힌 못
  const WD = ['#9a8064', '#7d664e', '#62503e', '#4a3c2f', '#332a21']; // 바랜 나무 (제단 방의 따뜻한 잿빛에 맞춤)
  function plank(S, x0, y0, x1, y1, th, sd, dark = 0) { const C = [], R = rng(sd), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), sp0 = R() < 0.7, sp1 = R() < 0.7, nail = R() < 0.5 ? Math.floor(n * (0.2 + R() * 0.6)) : -1;
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), end = i === 0 || i === n;
      for (let j = 0; j < th; j++) { if (end && ((i === 0 && sp0) || (i === n && sp1)) && j % 2 === (i === 0 ? 0 : 1)) continue; // 쪼개진 끝: 한 줄씩 들쭉날쭉
        let k = j === 0 ? 0 : j === th - 1 ? 3 : 1; if (j > 0 && j < th - 1 && hh(i, j, sd) < 0.22) k = 2; if (end && !(sp0 || sp1)) k = Math.min(4, k + 1); // 나뭇결 · 잘린 마구리
        S.set(x, y + j, WD[Math.min(4, k + dark)]); C.push([x, y + j]); }
      if (i === nail) S.set(x, y + (th > 2 ? 1 : 0), '#2a2622'); }
    sep(S, C);
  }
  // ---- 무너진 잔해: 돌 · 부서진 판자와 들보가 아무렇게나 쏟아져 쌓임 — 큰 돌 몇 · 중간 돌 · 자갈 · 부스러기 (한쪽으로 조금 더 흘러내림)
  // cx · cy: 더미 중심(칸) · ex · ey: 퍼진 정도 · hgt: 높이 · nw: 나무 조각 수
  function pileOf(seed, n, cx, cy, ex, ey, hgt, nw) { const R = rng(seed), L = [];
    for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = Math.pow(R(), 0.7), bx = cx + Math.cos(a) * r * ex + (R() - 0.3) * 3, by = cy + Math.sin(a) * r * ey;
      const el = Math.pow(1 - r, 1.3) * hgt + R() * 2.5, big = R(), k = ex / 19, rx = (big < 0.15 ? 3.8 + R() * 1.4 : big < 0.55 ? 2.4 + R() * 1.2 : 1.3 + R() * 0.8) * (0.7 + 0.3 * k);
      L.push({ k: 'r', x: bx, y: by - el, rx, ry: rx * (0.62 + R() * 0.2), base: by, el, sd: seed + i, dark: R() < 0.3 ? 1 : 0 }); }
    for (let i = 0; i < nw; i++) { const a = R() * Math.PI * 2, r = Math.pow(R(), 0.8) * 0.85, bx = cx + Math.cos(a) * r * ex, by = cy + Math.sin(a) * r * ey, el = Math.pow(1 - r, 1.3) * hgt * 0.8 + R() * 2;
      const len = 6 + Math.floor(R() * (ex > 12 ? 9 : 5)), sl = (R() - 0.5) * 0.9, dir = R() < 0.5 ? -1 : 1, beam = R() < 0.3, dx = Math.round(len / Math.sqrt(1 + sl * sl)) * dir, dy = Math.round(dx * sl);
      L.push({ k: 'w', x0: Math.round(bx - dx / 2), y0: Math.round(by - el - dy / 2), x1: Math.round(bx + dx / 2), y1: Math.round(by - el + dy / 2), th: beam ? 3 : 2, base: by + 0.5, el, sd: seed + 500 + i, dark: R() < 0.35 ? 1 : 0 }); }
    return L.sort((p, q) => (p.base + p.el * 0.15) - (q.base + q.el * 0.15)); }
  const draw1 = (T, q) => q.k === 'w' ? plank(T, q.x0, q.y0, q.x1, q.y1, q.th, q.sd, q.dark) : rock(T, q.x, q.y, q.rx, q.ry, q.sd, q.dark);
  const gravelOf = (seed, n, cx, cy, ex, ey) => { const R = rng(seed), L = []; for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()), x = Math.round(cx + Math.cos(a) * r * ex + (R() - 0.35) * 2), y = Math.round(cy + Math.sin(a) * r * ey); L.push([x, y, R() < 0.5 ? 3 : R() < 0.5 ? 2 : 4, R(), R() < 0.2]); } return L; }; // 마지막: 나무 부스러기인지
  const STONES = pileOf(4417, 40, CX + 1, CY + 2, 19, 7.5, 13, 8);
  const ELS = STONES.map(q => q.el).sort((a, b) => b - a), CUT = [99, ELS[Math.floor(ELS.length * 0.4)], ELS[Math.floor(ELS.length * 0.78)]]; // 단계마다 이보다 높이 얹힌 것은 굴러 떨어짐
  const GRAVEL = gravelOf(91, 90, CX + 1, CY + 3, 23, 8.5);
  function gravel(S, keep, G_ = GRAVEL) { for (const [x, y, k, r, w] of G_) if (r < keep && !S.has(x, y)) { const c = w ? WD : P; S.set(x, y, c[Math.min(4, k)]); if ((w || r < keep * 0.25) && !S.has(x + 1, y)) S.set(x + 1, y, c[Math.min(4, k + 1)]); } } // 자갈 · 나무 부스러기 (한두 칸)
  function rubbleArt(st) {
    const B = FP.Spr(W, H, 4); pit(B, st >= 2); // 밑에 깔린 구멍 (잔해가 걷힐수록 드러남 · 사다리 머리는 마지막 겹에서)
    const T = FP.Spr(W, H, 4); for (const q of STONES) if (q.el <= CUT[st]) draw1(T, q);
    const R = rng(700 + st); for (let i = 0; i < st * 4; i++) { const a = R() * Math.PI * 2, x = CX + Math.cos(a) * (19 + R() * 3), y = CY + 3 + Math.sin(a) * (7 + R() * 2);
      if (i % 3 === 2) plank(T, Math.round(x - 3), Math.round(y), Math.round(x + 3), Math.round(y + (R() < 0.5 ? 1 : -1)), 2, 820 + st * 10 + i, 1); else rock(T, x, y, 1.4 + R() * 1.2, 1 + R() * 0.7, 800 + st * 10 + i, 1); } // 굴러 떨어진 돌 · 나뭇조각
    gravel(B, 0.55 + st * 0.15); FP.shadow(T, 2, 1, 6, 0.45); // 자갈은 외곽선 없이 바닥에
    return stack(FP.render(B, false), FP.render(T));
  }
  // ---- 화면 왼쪽 아래의 작은 잔해 (같은 무너짐의 흔적 · 장식 + 장애물)
  const LW = 30, LH = 20, LCX = 15, LCY = 13, SMALL = pileOf(5521, 16, LCX, LCY, 10, 4, 7, 4), SGRAV = gravelOf(77, 40, LCX, LCY + 1, 13, 5);
  function smallArt() { const B = FP.Spr(LW, LH, 4), T = FP.Spr(LW, LH, 4); for (const q of SMALL) draw1(T, q); gravel(B, 0.7, SGRAV); FP.shadow(T, 2, 1, 6, 0.45); return stack(FP.render(B, false), FP.render(T)); }
  const posL = () => ({ x: (A.x0 + 96) & ~1, y: (A.y1 - 30) & ~1 });
  const stack = (a, b) => { const g = a.getContext('2d'); g.drawImage(b, 0, 0); return a; };

  // ---- 걷힌 뒤: 바닥이 안쪽으로 꺼져 파인 구멍 (테를 쌓지 않음) — 깨진 가장자리 · 바닥 금 · 먼 쪽 안벽(거친 돌 · 룬 띠) · 석재 사다리 · 아래는 끝없는 어둠
  const PX0 = 6, PX1 = 41, PY0 = 11, PY1 = 27; // 구멍 대략의 범위 (칸)
  let RUNES = [];
  const inPit = (x, y) => { const dx = (x + 0.5 - CX - 0.5) / 17, dy = (y + 0.5 - CY) / 8, a = Math.atan2(dy, dx), n = 1 + 0.08 * Math.sin(a * 3 + 1.3) + 0.05 * Math.sin(a * 5 + 0.4); return Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6) <= n * n; };
  function pit(S, ladder) { RUNES = [];
    const top = {}, bot = {}; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (inPit(x, y)) { if (top[x] == null) top[x] = y; bot[x] = y; }
    const xs = Object.keys(top).map(Number), xl = Math.min(...xs), xr = Math.max(...xs);
    for (const x of xs) for (let y = top[x]; y <= bot[x]; y++) { if (!inPit(x, y)) continue;
      const d = y - top[x], sl = x - xl, sr = xr - x; let c;
      if (d === 0) c = P[3]; // 먼 쪽 깨진 가장자리 (바닥 높이 · 가는 빛줄)
      else if (d <= 2) c = hh(x, y, 5) < 0.3 ? P[5] : P[4]; // 안벽 윗부분 (거친 돌 · 바로 그늘로)
      else if (d === 3) c = (x + y) & 1 ? VOID[2] : P[5];
      else if (d === 4) c = (x + y) & 1 ? VOID[0] : VOID[2];
      else c = VOID[0]; // 끝을 알 수 없는 어둠
      if (d > 0 && sl <= 1 && d < 4) c = P[4]; // 왼쪽 안벽
      if (d > 0 && sr <= 1 && d < 4) c = P[5]; // 오른쪽 안벽 (그늘)
      if (y === bot[x] && d > 3) c = VOID[1]; // 가까운 쪽 가장자리 (바로 아래로 꺼짐)
      S.set(x, y, c);
    }
    // 가장자리 바깥: 깨져 나간 바닥 조각 · 가장자리를 따라 꺼진 그늘 · 바닥으로 뻗은 금
    for (const x of xs) { if (hh(x, 1, 21) < 0.45 && !S.has(x, top[x] - 1)) S.set(x, top[x] - 1, P[4]); if (hh(x, 2, 22) < 0.3 && !S.has(x, bot[x] + 1)) S.set(x, bot[x] + 1, P[3]); }
    for (const x of xs) for (const y of [top[x] - 1, top[x] - 2, bot[x] + 1]) if (!S.has(x, y) && hh(x, y, 41) < (y === top[x] - 2 ? 0.12 : 0.28)) S.set(x, y, y > top[x] ? P[5] : P[4]); // 깨져 나간 바닥 부스러기 (가장자리에 붙어서)
    // 먼 쪽 안벽에 새긴 룬 띠 (옛 유적의 흔적 · 따로 빛남)
    for (const [gx, g] of [[11, 2], [16, 0], [31, 1], [35, 3]]) { const gy = top[gx + 1] + 1; for (const [dx, dy] of GLY[g]) if (inPit(gx + dx, gy + dy)) { S.set(gx + dx, gy + dy, P[5]); RUNES.push([gx + dx, gy + dy]); } }
    if (!ladder) return;
    // 석재 사다리: 먼 쪽 안벽에 붙은 두 돌기둥 + 디딤돌 — 위 끝이 가장자리 위로 두 칸 나오고, 아래로 갈수록 어둠에 잠김
    const RL = [18, 27], t0 = Math.min(top[18], top[29]), fade = y => y <= t0 + 1 ? 0 : y <= t0 + 3 ? 1 : y <= t0 + 6 ? 2 : 3, SC = [P[1], P[2], P[3], P[4]], SD = [P[3], P[4], P[5], VOID[2]];
    for (const rx of RL) for (let y = t0 - 2; y <= t0 + 10; y++) { const f = fade(y); if (f >= 3 && (y + rx) & 1) continue; S.set(rx, y, y === t0 - 2 ? P[0] : SC[f]); S.set(rx + 1, y, SD[f]); }
    for (const ry of [t0 + 1, t0 + 4, t0 + 7]) { const f = fade(ry); for (let x = RL[0] + 2; x < RL[1]; x++) { S.set(x, ry, SC[f]); S.set(x, ry + 1, SD[f]); } }
  }
  function gateArt() {
    const B = FP.Spr(W, H, 4); pit(B, true);
    const T = FP.Spr(W, H, 4), R = rng(55); // 걷어낸 잔해: 구멍 둘레에 흩어진 돌 몇 덩이 · 자갈
    for (let i = 0; i < 7; i++) { const a = R() * Math.PI * 2; rock(T, CX + Math.cos(a) * (19.5 + R() * 3), CY + 2 + Math.sin(a) * (9 + R() * 2), 1.3 + R() * 1.4, 1 + R() * 0.8, 900 + i, 1); }
    plank(T, 1, 15, 7, 17, 2, 951, 1); plank(T, 37, 27, 44, 26, 2, 952, 1); plank(T, 13, 29, 18, 30, 2, 953, 1); // 걷어낸 판자 조각
    for (const [x, y, k, r] of GRAVEL) if (r < 0.35 && !inPit(x, y) && !inPit(x, y - 1) && !inPit(x, y + 1) && !B.has(x, y)) B.set(x, y, P[k]);
    FP.shadow(T, 1, 1, 6, 0.4);
    return stack(FP.render(B, false), FP.render(T));
  }
  const GLY = [[[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 2]]];
  let CV = {};
  const art = k => CV[k] || (CV[k] = k === 'gate' ? gateArt() : k === 'small' ? smallArt() : rubbleArt(+k.slice(1)));
  const org = (c, p) => ({ x: (p.x - (CX + 4) * 2) & ~1, y: (p.y - (CY + 4) * 2) & ~1 }); // 그림 왼쪽 위 (pad 4칸 포함)

  const LINES = { knight: STR('town.altar.LINES.knight'), ranger: STR('town.altar.LINES.ranger'), mage: STR('town.altar.LINES.mage'), priest: STR('town.altar.LINES.priest'), gunner: STR('town.altar.LINES.gunner') };

  // ================================================================ 장애물 (잔해 · 구멍 모두 같은 자리)
  function ensureObs(R) {
    if (R.awObs) return; const p = pos(); R.awObs = true;
    const b = { t: 'prop', c: false, aw: true, x0: p.x - (CX - PX0) * 2, x1: p.x + (PX1 - CX) * 2, y0: p.y - (CY - PY0 - 1) * 2, y1: p.y + (PY1 + 1 - CY) * 2 };
    const q = posL(), b2 = { t: 'prop', c: false, aw: true, x0: q.x - 18, x1: q.x + 18, y0: q.y - 6, y1: q.y + 6 }; // 왼쪽 작은 잔해
    for (const o of [b, b2]) { R.obs.push(o); if (G.obs && G.obs !== R.obs) G.obs.push(o); } R.nav = buildNav(R.obs);
    const P_ = G.player; if (P_) solveObs(P_, P_.r);
  }

  // ================================================================ 바람: 돌 틈 · 구멍에서 왼쪽 위로 흩어지는 짧은 바람결 몇 가닥 — 3초마다 한 번 세게 + 「휘잉-」
  const WIND = []; let gustT = 1.2, lastT = 0, sayT = -9;
  const GAPS = [[[-6, -8], [6, -6], [-12, -2], [10, -12]], [[-4, -4], [8, -2], [-10, 0], [2, -8]], [[-2, -2], [6, 0], [-8, 0], [0, -4]]]; // 단계별 바람이 새는 틈 (구멍 중심 기준 px)
  function windTick(R, dt) {
    const p = pos(), open = R.crevOpen != null, st = Math.min(2, Math.floor((R.crevHits || 0) / 3));
    gustT -= dt; const gust = gustT <= 0; if (gust) { gustT = 3 + Math.random() * 1.2; sayT = time; const Pl = G.player; if (Pl && Math.hypot(Pl.x - p.x, Pl.y - p.y) < 220) sfx('whoosh', open ? 0.3 : 0.2); }
    const n = (Math.random() < dt * (open ? 4 : 2.5) ? 1 : 0) + (gust ? (open ? 3 : 2) : 0);
    for (let i = 0; i < n; i++) { const g = open ? [rand(-10, 10), rand(-10, -2)] : pick(GAPS[st]); WIND.push({ x: p.x + g[0] + rand(-2, 2), y: p.y + g[1] + rand(-2, 2), vx: -rand(30, 50), vy: -rand(26, 40), ph: rand(0, 6), len: randi(2, 4) * 2, t: 0, max: rand(0.6, 0.9) }); }
    for (let i = WIND.length - 1; i >= 0; i--) { const w = WIND[i]; w.t += dt; if (w.t >= w.max) { WIND.splice(i, 1); continue; } w.x += (w.vx + Math.sin(w.t * 5 + w.ph) * 14) * dt; w.y += w.vy * dt; }
  }
  function drawWind() {
    for (const w of WIND) { const k = w.t / w.max; ctx.globalAlpha = k < 0.2 ? 0.35 : k > 0.7 ? 0.35 : 0.6; ctx.fillStyle = '#e6e2ee'; ctx.fillRect(Math.round(w.x) & ~1, Math.round(w.y) & ~1, w.len, 2); }
    ctx.globalAlpha = 1;
  }
  function draw(R) {
    const p = pos(), open = R.crevOpen != null, t = open ? time - R.crevOpen : 0;
    if (open && t > 0.18) { const c = art('gate'), o = org(c, p); ctx.drawImage(c, o.x, o.y);
      const pulse = [0.4, 0.65, 0.9, 0.65][Math.floor(time * 2.5) % 4]; ctx.save(); ctx.globalAlpha = pulse; ctx.fillStyle = '#5aa4ee'; // 룬: 마나빛으로 천천히 맥동
      for (const [rx, ry] of RUNES) ctx.fillRect(o.x + (rx + 4) * 2, o.y + (ry + 4) * 2, 2, 2); ctx.globalAlpha = pulse * 0.35; ctx.fillStyle = '#9ad6ff'; for (const [rx, ry] of RUNES) ctx.fillRect(o.x + (rx + 4) * 2, o.y + (ry + 4) * 2 - 2, 2, 2); ctx.restore(); }
    else { const st = open ? 2 : Math.min(2, Math.floor((R.crevHits || 0) / 3)), c = art('r' + st), o = org(c, p);
      ctx.drawImage(c, o.x, o.y);
      if ((open && t < 0.18) || time - (R.crevHitT || -9) < 0.08) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(c, o.x, o.y); ctx.restore(); } }
    drawWind();
    if (time - sayT < 1.3) drawBubble(STR('town.altar.draw.1'), p.x, p.y - (open ? 20 : 34), 0); // 바람이 셀 때 잔해 틈 · 구멍에서
  }

  // ================================================================ 공격 받는 자리 (허수아비처럼 고정 · 보이지 않음)
  function ensureTarget(R) {
    if (R.crevOpen != null || G.enemies.some(e => e.crev && !e.dead)) return;
    const p = pos();
    G.enemies.push({ type: 'dummy', crev: true, x: p.x, y: p.y + 4, hx: p.x, hy: p.y + 4, z: 0, r: 26, hp: 500, maxHp: 500, atk: 0, def: 0, spd: 0, kbRes: 0, vx: 0, vy: 0, face: -1, walk: 0, lean: 0, flash: 0, rise: 0, state: 'idle', t: 0, squash: 0, glow: 0, hitT: 0 });
  }
  function hitCrack(e) {
    const R = on(); if (!R || R.crevOpen != null || time - (R.crevHitT || -9) < 0.15) return; // 한 번 휘두를 때 여러 번 세지 않게
    R.crevHitT = time; R.crevHits = (R.crevHits || 0) + 1; const p = pos(), last = R.crevHits >= HITS, drop = R.crevHits % 3 === 0;
    sfx(last ? 'block' : 'hit', last ? 0.6 : 0.7); addShake(last ? 3 : 1); if (drop && !last) sfx('drop', 0.5); // 한 겹 걷힐 때 돌 구르는 소리
    for (let i = 0; i < (last ? 30 : drop ? 12 : 5); i++) G.parts.push({ x: p.x + rand(-24, 24), y: p.y + rand(-20, 2), vx: rand(-80, 80), vy: rand(-90, -30), t: rand(0.4, 0.8), c: pick(P.slice(1, 5)), g: 260, floor: p.y + rand(-2, 12) });
    if (!last) return;
    e.dead = true; G.enemies = G.enemies.filter(q => q !== e);
    R.crevOpen = time; sfx('drop', 0.8); flashT = Math.max(flashT, 0.06); flashColor = '#d8d4e0'; gustT = 0.5;
  }

  // ================================================================ 기존 함수 감싸기
  { const o = roomEnts; roomEnts = function (list) { o(list); const R = room(); if (!R) return; ensureObs(R);
      const q = posL(); list.push({ y: q.y - 2, d: () => { const c = art('small'); ctx.drawImage(c, (q.x - (LCX + 4) * 2) & ~1, (q.y - (LCY + 4) * 2) & ~1); } });
      if (!on()) { const p = pos(); list.push({ y: p.y - 2, d: () => { const c = art('r0'), g = org(c, p); ctx.drawImage(c, g.x, g.y); } }); return; } // 그냥 잔해 (바람 · 상호작용 없음 · 부서지지 않음)
      const dt = Math.min(0.05, Math.max(0, time - lastT)); lastT = time; windTick(R, dt); ensureTarget(R); list.push({ y: pos().y - 2, d: () => draw(R) }); }; }
  { const o = roomLights; roomLights = function (lights) { o(lights); const R = room(); if (!R) return; const p = pos();
      if (on() && R.crevOpen != null) lights.push({ x: p.x, y: p.y - 12, r: 70, a: 0.6 + 0.08 * Math.sin(time * 2.5), c: '110,170,240', ca: 0.05 }); // 구멍 속 룬의 마나빛
      else lights.push({ x: p.x - 10, y: p.y - 20, r: 70, a: 0.45, c: '215,208,195', ca: 0.03 }); }; } // 잔해 더미가 어둠에 묻히지 않게 아주 옅게
  { const o = drawDummy; drawDummy = function (e) { if (e && e.crev) return; return o.apply(this, arguments); }; }
  { const o = damageEnemy; damageEnemy = function (e) { if (e && e.crev) { if (!e.dead) hitCrack(e); return; } return o.apply(this, arguments); }; }
  { const o = nearInteract; nearInteract = function () { const R = on(), Pl = G.player;
      if (R && Pl && !Pl.dead && !G.trans) { const p = pos(); if (Pl.x > p.x - 64 && Pl.x < p.x + 64 && Pl.y > p.y - 40 && Pl.y < p.y + 36) return { k: 'altarWind', x: p.x, y: Pl.y < p.y - 14 ? p.y + 30 : p.y - 46, t: R.crevOpen != null ? STR('town.altar.nearInteract.1') : STR('town.altar.nearInteract.2') }; }
      return o(); }; }
  { const o = doInteract; doInteract = function (it) { if (it && it.k === 'altarWind') { const R = on(); if (!R) return;
      if (R.crevOpen != null) { if (time - R.crevOpen > 0.4) { const p = pos(); RUIN.debugEnter(); if (G.ruinRet) { G.ruinRet.x = p.x - 4; G.ruinRet.y = p.y - (CY - PY0) * 2 - 14; } } } // 올라오면 사다리 앞(구멍 위쪽)에 섬
      else sayPlayer(LINES[G.cls] || LINES.knight, 4, 'look'); /* v5.07 두리번 */ return; }
      return o(it); }; }
  return { on, pos, art };
})();

;
