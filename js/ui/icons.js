'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/icons.js — v4.26 코드 재분류 (옛 frame.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 16_ui.js : 픽셀·스킬 아이콘, 파티 패널, HUD, 메뉴, 장비·인벤토리, 직업 선택, 대장간 창, 모바일 터치, 화면 맞춤, 성능 측정

  // ---------------------------------------------------------------- 픽셀 아이콘
  const ICON_PAL = { s: '#8a5aa8', k: '#000000', w: '#ffffff', l: '#b9bfca', g: '#c9a24a', h: '#6a4528', b: '#8fc8ff', B: '#3d6fa8', G: '#e3b54a', W: '#fff0b0', y: '#f2d78c', r: '#d33a3a', R: '#8e1d21', e: '#7cc98a', E: '#3d7a4a', a: '#8d8496', A: '#5b5560' };

  const ICONS = {
    atk: [
      '..............kk', '.............kwk', '............kwlk', '...........kwlk.', '..........kwlk..', '.........kwlk...',
      '........kwlk....', '.......kwlk.....', '......kwlk......', '..kk.kwlk.......', '..kgkwlk........', '...kgkk.........',
      '..kgkgk.........', '.khk.kgk........', 'khk...kk........', 'kk..............'],
    skill: [
      '.....kkkk.......', '....kbbbbk...kk.', '...kbBkkkb..kwk.', '...kbk...kkkwlk.', '..kbk.....kwlk..', '..kbk....kwlk...',
      '..kbk...kwlk....', '...kbk.kwlk.....', '...kbkkwlk......', '..kk.kwlk.......', '..kgkwlk........', '...kgkk.........',
      '..kgkgk.........', '.khk.kgk........', 'khk...kk........', 'kk..............'],
    awaken: [
      '.......y........', '...y...y...y....', '....y..y..y.....', '.....kkkkk......', '..yykGGGGGkyy...', '....kGWWWGk.....',
      'yyy.kGWwWGk.yyy.', '....kGWWWGk.....', '..yykGGGGGkyy...', '.....kkkkk......', '....y..y..y.....', '...y...y...y....',
      '.......y........', '................', '................', '................'],
    blink: [
      '................', '..........kkk...', '.........kbbbk..', '.........kbwbk..', 'bbbbb....kbbbk..', '.........kkkkk..',
      '...bbbbbkbbbbbk.', '........kbbbbbk.', 'bbbbbbb.kbBbBbk.', '........kkbkbk..', '...bbbb..kb.kb..', '.........kk.kk..',
      '................', '................', '................', '................'],
    heart: [
      '................', '..kkk....kkk....', '.krrrk..krrrk...', 'krwrrrkkrrrrrk..', 'krrrrrrrrrrrrk..', 'krrrrrrrrrrrrk..',
      '.krrrrrrrrrrk...', '..krrrrrrrrk....', '...krrrrrrk.....', '....krrrrk......', '.....krrk.......', '......kk........'],
    bell: [
      '.......kk.......', '......kGGk......', '.....kGWGGk.....', '....kGWGGGGk....', '....kGWGGGGk....', '....kGGGGGGk....',
      '...kGGGGGGGGk...', '..kGGGGGGGGGGk..', '..kkkkkkkkkkkk..', '.......kGk......', '........k.......'],
    boot: [
      '................', '.....kkkk.......', '.....keEk.......', '.....keEk.......', '.....keEk.......', '.....keEkk......',
      '.....keeEEk.....', '....keeeeEEk....', '...keeeeeeEEk...', '...kkkkkkkkkk...', '..e....e....e...', '...e....e....e..'],
    rage: [
      '..............kk', '.............krk', '............krRk', '...........krRk.', '..........krRk..', '.........krRk...',
      '........krRk....', '.......krRk.....', '......krRk......', '..kk.krRk.......', '..kgkrRk........', '...kgkk.........',
      '..kgkgk.........', '.khk.kgk........', 'khk...kk........', 'kk..............'],
    shadow: [
      '................', '......kkkk......', '.....kssssk.....', '.....ksWsWk.....', '..k..kssssk..k..', '..kk..kkkk..kk..',
      '...kk.kssk.kk...', '....kkksskkk....', '.....kksskk.....', '....kkksskkk....', '...kk.kssk.kk...', '..kk..kssk..kk..',
      '..k..kss.ssk.k..', '.....kk...kk....', '................', '................'],
    storm: [
      '.....eeeee......', '...ee.....ee....', '..e...lll...e...', '.e..ll...ll..e..', '.e.l..kkk..l.e..', 'e.l..kwwwk..l.e.',
      'e.l.kwEEEwk.l.e.', 'e.l..kwwwk..l.e.', '.e.l..kkk..l.e..', '.e..ll...ll..e..', '..e...lll...e...', '...ee.....ee....',
      '.....eeeee......', '................', '................', '................'],
    dual: [
      'kk............kk', 'kwk..........kwk', 'klwk........kwlk', '.klwk......kwlk.', '..klwk....kwlk..', '...klwk..kwlk...',
      '....klwkkwlk....', '.....klwwlk.....', '.....kgkkgk.....', '....kgk..kgk....', '...khk....khk...', '..khk......khk..',
      '..kk........kk..', '................', '................', '................'],
    skull: ['.kkkkk.', 'kwwwwwk', 'kwkwkwk', 'kwwwwwk', '.kwkwk.', '.kwwwk.', '..kkk..'],
    crown: [
      '................', 'k.......k......k', 'kak....kAk....ka', 'kaak..kaaak..kaa', 'kaaakkaaaaakkaaa', 'kaaaaaaarraaaaaa',
      'kaaaaaarrrraaaaa', 'kaaaaaaarraaaaaa', 'kAAAAAAAAAAAAAAA', 'kkkkkkkkkkkkkkkk'],
  };

  const BUFF_ICON = { atk: ICONS.rage, spd: ICONS.blink, hp: ICONS.heart, stam: ICONS.boot, cd: ICONS.bell };

  // 새 직업 아이콘은 코드로 그린다 (윤곽선 자동)
  function genIcon(fn) {
    const g = Array.from({ length: 16 }, () => Array(16).fill('.'));
    const P = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c; };
    const disc = (cx, cy, r, c) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) P(x, y, c); };
    const line = (x0, y0, x1, y1, c, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; P(x, y, c); if (w) P(x + 1, y, c); } };
    fn(P, disc, line);
    const out = g.map(r => r.slice());
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy] && g[y + dy][x + dx] && g[y + dy][x + dx] !== '.')) out[y][x] = 'k';
    return out.map(r => r.join(''));
  }

  Object.assign(ICON_PAL, { o: '#ff9a2e', O: '#c0501a', p: '#c890ff', P: '#5a2a8a' });

  Object.assign(ICONS, {
    bolt: genIcon((P, disc, line) => { line(2, 13, 8, 7, 's'); line(1, 10, 6, 7, 'p'); line(4, 14, 8, 10, 'p'); disc(10, 6, 3.6, 'P'); disc(10, 6, 2.5, 'p'); disc(9.5, 5.5, 1, 'w'); }),
    fireball: genIcon((P, disc, line) => { line(1, 14, 6, 9, 'O', 1); line(3, 14, 7, 11, 'o'); line(1, 11, 5, 8, 'o'); disc(9.5, 6.5, 4.6, 'O'); disc(9.5, 6.5, 3.4, 'o'); disc(9, 6, 1.7, 'y'); }),
    meteor: genIcon((P, disc, line) => { line(1, 1, 7, 7, 'o', 1); line(3, 1, 8, 6, 'O', 1); line(1, 3, 6, 8, 'y'); disc(10, 9, 3.8, 'A'); disc(9.5, 8.5, 2.6, 'a'); for (let x = 3; x < 16; x += 2) P(x, 15, 'o'); P(13, 13, 'o'); P(6, 13, 'o'); }),
    mace: genIcon((P, disc, line) => { line(2, 14, 9, 7, 'h', 1); P(2, 14, 'g'); P(3, 13, 'g'); disc(11, 5, 3.4, 'l'); disc(11, 5, 1.8, 'w'); P(11, 0, 'l'); P(15, 5, 'l'); P(14, 2, 'l'); P(8, 2, 'l'); }),
    heal: genIcon((P, disc, line) => { for (let y = 2; y <= 13; y++) for (let x = 6; x <= 9; x++) P(x, y, 'W'); for (let y = 6; y <= 9; y++) for (let x = 2; x <= 13; x++) P(x, y, 'W'); line(7.5, 3, 7.5, 12, 'G'); line(3, 7.5, 12, 7.5, 'G'); P(1, 1, 'y'); P(14, 1, 'y'); P(1, 14, 'y'); P(14, 14, 'y'); }),
    miracle: genIcon((P, disc, line) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 5.2 && d < 6.6) P(x, y, 'y'); } disc(7.5, 7.5, 2.6, 'W'); disc(7.5, 7.5, 1.2, 'w'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P(7.5 + Math.cos(a) * 4, 7.5 + Math.sin(a) * 4, 'G'); } }),
    musket: genIcon((P, disc, line) => { line(4, 11, 15, 1, 'A', 1); line(5, 11, 15, 2, 'l'); line(0, 14, 5, 10, 'h', 1); P(1, 14, 'h'); P(7, 9, 'g'); P(11, 5, 'g'); P(5, 12, 'A'); }),
    shotgun: genIcon((P, disc, line) => { line(0, 15, 5, 10, 'h', 1); line(4, 11, 7, 8, 'A', 1); for (let i = 0; i < 7; i++) { const a = -Math.PI / 4 + (i - 3) * 0.2, r = 6 + (i % 3) * 1.5; P(8 + Math.cos(a) * r, 7 + Math.sin(a) * r, 'y'); P(8 + Math.cos(a) * (r - 3), 7 + Math.sin(a) * (r - 3), 'o'); } }),
    snipe: genIcon((P, disc, line) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 5 && d < 6.3) P(x, y, 'r'); } line(7.5, 0, 7.5, 4, 'r'); line(7.5, 11, 7.5, 15, 'r'); line(0, 7.5, 4, 7.5, 'r'); line(11, 7.5, 15, 7.5, 'r'); P(7.5, 7.5, 'w'); }),
  });

  function drawIcon(c, map) {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const oy = Math.floor((c.height - map.length) / 2), ox = Math.floor((c.width - map[0].length) / 2);
    map.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch !== '.' && ICON_PAL[ch]) { g.fillStyle = ICON_PAL[ch]; g.fillRect(ox + x, oy + y, 1, 1); } } });
  }

  // ---------------------------------------------------------------- 스킬 아이콘 32×32 (디더링 배경 + 윤곽선 자동)
  const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // N=32: 1px 아이콘 / N=16: 캐릭터와 같은 2px 칸 아이콘 (같은 그리기 코드를 좌표·굵기만 반으로 줄여 다시 그린다)
  function icon32(theme, draw) { const c = iconBuild(theme, draw, 32); c.cell = iconBuild(theme, draw, 16); return c; }

  function iconBuild(theme, draw, N) {
    const [c, g] = mkCanvas(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 15.5 * N / 32, y - 13 * N / 32) / (20 * N / 32), v = 1 - d + (BAYER4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.35;
      g.fillStyle = v > 0.66 ? theme[2] : v > 0.3 ? theme[1] : v > -0.05 ? theme[0] : '#06050a'; g.fillRect(x, y, 1, 1);
    }
    const L = { back: new Array(N * N).fill(null), main: new Array(N * N).fill(null), top: new Array(N * N).fill(null) };
    let cur = 'main';
    const px = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < N && y >= 0 && y < N) L[cur][y * N + x] = col; };
    const each = fn => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) fn(x, y); };
    const api = {
      layer: k => { cur = k; },
      px,
      disc: (cx, cy, r, col) => each((x, y) => { if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(x, y, col); }),
      ring: (cx, cy, r0, r1, col, a0 = -999, a1 = 999) => each((x, y) => { const d = Math.hypot(x - cx, y - cy); if (d < r0 || d > r1) return; let a = Math.atan2(y - cy, x - cx) * 180 / Math.PI; if (a0 > -999) { while (a < a0) a += 360; if (a > a1) return; } px(x, y, col); }),
      rect: (x0, y0, x1, y1, col) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, col); },
      tri: (p, col) => each((x, y) => { const s = (a, b) => (b[0] - a[0]) * (y + 0.5 - a[1]) - (b[1] - a[1]) * (x + 0.5 - a[0]); const d1 = s(p[0], p[1]), d2 = s(p[1], p[2]), d3 = s(p[2], p[0]); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) px(x, y, col); }),
      line: (x0, y0, x1, y1, w, col) => { const L2 = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L2, uy = (y1 - y0) / L2; each((x, y) => { const dx = x + 0.5 - x0 - 0.5, dy = y + 0.5 - y0 - 0.5, t = dx * ux + dy * uy, s = Math.abs(-dx * uy + dy * ux); if (t >= -0.5 && t <= L2 + 0.5 && s <= w / 2) px(x, y, col); }); },
      // 칼날: 한쪽 날은 밝게, 반대쪽은 어둡게, 끝은 뾰족하게
      blade: (x0, y0, x1, y1, w, cols, tip = 0.22) => { const L2 = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L2, uy = (y1 - y0) / L2; each((x, y) => { const dx = x - x0, dy = y - y0, t = (dx * ux + dy * uy) / L2, s = -dx * uy + dy * ux; if (t < 0 || t > 1) return; const hw = w / 2 * (t > 1 - tip ? (1 - t) / tip : 1) + 0.3; if (Math.abs(s) > hw) return; px(x, y, s < -hw * 0.25 ? cols[0] : s > hw * 0.4 ? cols[2] : cols[1]); }); },
      // 혜성 꼬리: 꼬리 끝(x0,y0)은 가늘고 어둡게, 머리(x1,y1)로 갈수록 굵고 밝게. 끝은 점으로 흩어진다
      comet: (x0, y0, x1, y1, r0, r1, cols, wave = 0) => {
        const n = 40, L2 = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L2, ny = (x1 - x0) / L2;
        for (let i = 0; i <= n; i++) {
          const t = i / n, w = Math.sin(t * Math.PI * 2) * wave * (1 - t), cx = x0 + (x1 - x0) * t + nx * w, cy = y0 + (y1 - y0) * t + ny * w, r = r0 + (r1 - r0) * t * t;
          const col = cols[Math.min(cols.length - 1, Math.floor(t * cols.length))];
          if (t < 0.18) { if (i % 3 === 0) px(cx, cy, col); continue; }
          for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) px(xx, yy, col);
        }
      },
      arc: (cx, cy, r, a0, a1, w0, w1, cols, rev) => {
        const n = 60;
        for (let i = 0; i <= n; i++) {
          let t = i / n; const tt = rev ? 1 - t : t, an = (a0 + (a1 - a0) * t) * Math.PI / 180, w = (w0 + (w1 - w0) * tt * tt) / 2;
          const col = cols[Math.min(cols.length - 1, Math.floor(tt * cols.length))], x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r;
          if (tt < 0.15) { if (i % 3 === 0) px(x, y, col); continue; }
          for (let yy = Math.floor(y - w); yy <= Math.ceil(y + w); yy++) for (let xx = Math.floor(x - w); xx <= Math.ceil(x + w); xx++) if ((xx - x) ** 2 + (yy - y) ** 2 <= w * w) px(xx, yy, col);
        }
      },
      slash: (x0, y0, x1, y1, w, cols) => {
        const n = 40;
        for (let i = 0; i <= n; i++) {
          const t = i / n, k = Math.sin(t * Math.PI), r = w / 2 * k, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
          const col = cols[Math.min(cols.length - 1, Math.floor(k * cols.length))];
          for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r + 0.2) px(xx, yy, col);
        }
      },
      glow: (cx, cy, r, cols) => each((x, y) => { const d = Math.hypot(x - cx, y - cy) / r; if (d > 1) return; const v = 1 - d + (BAYER4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.4; const i = Math.min(cols.length - 1, Math.floor(v * cols.length)); if (i >= 0) px(x, y, cols[i]); }),
      star: (x, y, r, col, core = '#ffffff') => { for (let i = -r; i <= r; i++) { px(x + i, y, col); px(x, y + i, col); } if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); } px(x, y, core); },
    };
    if (N === 32) draw(api);
    else {
      const k = N / 32, S = v => v * k - (1 - k) * 0.5, W = (v, m) => Math.max(m, v * k);
      draw({
        layer: api.layer, px: (x, y, col) => px(S(x), S(y), col),
        disc: (cx, cy, r, col) => api.disc(S(cx), S(cy), W(r, 0.6), col),
        ring: (cx, cy, r0, r1, col, a0, a1) => api.ring(S(cx), S(cy), r0 * k, W(r1, r0 * k + 0.8), col, a0, a1),
        rect: (x0, y0, x1, y1, col) => api.rect(Math.round(S(x0)), Math.round(S(y0)), Math.round(S(x1)), Math.round(S(y1)), col),
        tri: (p, col) => api.tri(p.map(([x, y]) => [S(x), S(y)]), col),
        line: (x0, y0, x1, y1, w, col) => api.line(S(x0), S(y0), S(x1), S(y1), W(w, 1), col),
        blade: (x0, y0, x1, y1, w, cols, tip) => api.blade(S(x0), S(y0), S(x1), S(y1), W(w, 1.6), cols, tip),
        comet: (x0, y0, x1, y1, r0, r1, cols, wave = 0) => api.comet(S(x0), S(y0), S(x1), S(y1), W(r0, 0.4), W(r1, 0.6), cols, wave * k),
        arc: (cx, cy, r, a0, a1, w0, w1, cols, rev) => api.arc(S(cx), S(cy), r * k, a0, a1, W(w0, 0.6), W(w1, 1), cols, rev),
        slash: (x0, y0, x1, y1, w, cols) => api.slash(S(x0), S(y0), S(x1), S(y1), W(w, 1.6), cols),
        glow: (cx, cy, r, cols) => api.glow(S(cx), S(cy), r * k, cols),
        star: (x, y, r, col, core) => api.star(Math.round(S(x)), Math.round(S(y)), Math.max(1, Math.round(r * k)), col, core),
      });
    }
    const OUT = '#06050a', main = L.main, outl = main.slice();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!main[y * N + x]) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < N && yy >= 0 && yy < N && main[yy * N + xx]) { outl[y * N + x] = OUT; break; } } }
    for (const layer of [L.back, outl, L.top]) layer.forEach((col, i) => { if (col) { g.fillStyle = col; g.fillRect(i % N, Math.floor(i / N), 1, 1); } });
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.strokeRect(0.5, 0.5, N - 1, N - 1);
    return c;
  }

  const STEEL = ['#ffffff', '#c8ccd8', '#6a7084'], GOLDP = ['#fff4c0', '#e8b84a', '#8a5a1a'], HOLY = ['#ffffff', '#ffe08a', '#c08a2a'];

  const FIG = (a, x, col, eye) => { a.disc(x, 10, 3.6, col); a.tri([[x, 11], [x - 6, 27], [x + 6, 27]], col); if (eye) { a.px(x + 1, 10, eye); a.px(x - 1, 10, eye); } };

  const ICON32 = {
    atk: icon32(['#1a0c0c', '#3a1414', '#6a2418'], a => {
      a.layer('back'); a.glow(23, 8, 7, ['#5a1a10', '#8a3018']);
      a.arc(15, 18, 12, 195, 325, 0.4, 4.2, ['#5a1a10', '#a03a18', '#e07030', '#ffc890']);
      a.arc(15, 18, 9, 215, 315, 0.3, 1.6, ['#a03a18', '#ffb070']);
      a.layer('main'); a.blade(9, 23, 27, 5, 6, STEEL, 0.22); a.line(12, 20, 24, 8, 0.8, '#8a90a0');
      a.line(6, 19, 13, 26, 2.4, '#c9902a'); a.line(6, 19, 13, 26, 0.8, '#ffe08a');
      a.line(4, 28, 8, 24, 2.6, '#4a2e1a'); a.px(5, 26, '#7a5232'); a.px(7, 25, '#7a5232'); a.disc(3.5, 28.5, 1.6, '#a3222a'); a.px(3, 28, '#ff8080');
      a.layer('top'); a.star(26, 6, 3, '#fff4c0'); a.px(20, 12, '#ffffff');
    }),
    skill: icon32(['#081428', '#10284a', '#1e4a80'], a => {
      a.layer('back'); for (const [y, l] of [[9, 10], [15, 13], [21, 9]]) a.comet(3, y, 3 + l, y, 0.3, 1.4, ['#1e4a80', '#4a90e0', '#9fd8ff']);
      a.arc(14, 19, 12, -105, 5, 0.4, 4, ['#1e4a80', '#3a80d0', '#9fd8ff', '#e8f4ff']);
      a.glow(26, 8, 5, ['#1e4a80', '#3a70b0']);
      a.layer('main'); a.blade(8, 24, 27, 8, 6, STEEL, 0.22); a.line(11, 21, 23, 11, 0.8, '#8a90a0');
      a.line(5, 19, 11, 27, 2.4, '#c9902a'); a.line(5, 19, 11, 27, 0.8, '#ffe08a'); a.line(3, 29, 7, 25, 2.6, '#4a2e1a'); a.px(4, 27, '#7a5232');
      a.layer('top'); a.star(27, 7, 2, '#cfe8ff'); a.px(22, 4, '#ffffff'); a.px(28, 15, '#9fd8ff');
    }),
    awaken: icon32(['#1a1206', '#3a2a0c', '#7a5a18'], a => {
      a.layer('back'); a.glow(16, 12, 12, ['#4a3410', '#7a5a18', '#b08a2a']);
      for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.2; a.comet(16 + Math.cos(an) * 14, 12 + Math.sin(an) * 13, 16 + Math.cos(an) * 7, 12 + Math.sin(an) * 7, 0.3, 1.3, ['#8a6a20', '#d8b040', '#fff0b0']); }
      a.ring(16, 12, 8.5, 10, '#ffe08a'); a.ring(16, 12, 10, 10.8, '#c8902a');
      a.layer('main'); a.blade(16, 7, 16, 30, 8, HOLY, 0.28); a.line(16, 9, 16, 26, 0.8, '#fff8e0');
      a.line(9, 8, 23, 8, 2.6, '#c9902a'); a.line(9, 8, 23, 8, 0.8, '#ffe08a'); a.disc(9, 8, 1.4, '#a3222a'); a.disc(23, 8, 1.4, '#a3222a');
      a.line(16, 2, 16, 7, 2.8, '#7a5232'); a.disc(16, 2, 1.5, '#ffe08a');
      a.layer('top'); a.star(9, 19, 2, '#fff4c0'); a.star(24, 24, 2, '#fff4c0'); a.px(16, 15, '#ffffff');
    }),
    dual: icon32(['#0a160e', '#14301c', '#24502e'], a => {
      a.layer('back'); a.glow(16, 15, 9, ['#14301c', '#1e4a2c']);
      a.arc(16, 17, 12, 200, 300, 0.3, 3.4, ['#1e4a2c', '#3aa070', '#9ff0c8']);
      a.arc(16, 17, 12, -20, 80, 0.3, 3.4, ['#1e4a2c', '#3aa070', '#9ff0c8'], true);
      a.layer('main'); a.blade(7, 25, 25, 6, 4.6, STEEL, 0.3); a.blade(25, 25, 7, 6, 4.6, STEEL, 0.3);
      a.line(4, 28, 8, 24, 2.6, '#4a2e1a'); a.line(28, 28, 24, 24, 2.6, '#4a2e1a'); a.px(5, 27, '#7a5232'); a.px(27, 27, '#7a5232');
      a.line(5, 22, 10, 27, 1.8, '#a3222a'); a.line(27, 22, 22, 27, 1.8, '#a3222a');
      a.layer('top'); a.star(16, 14, 2, '#e8fff4'); a.px(24, 7, '#ffffff'); a.px(8, 7, '#ffffff');
    }),
    shadow: icon32(['#120a1c', '#24123a', '#4a2470'], a => {
      a.layer('back'); a.comet(3, 28, 11, 22, 0.4, 3.5, ['#24123a', '#3a2258', '#4a2a78']); a.comet(4, 18, 10, 16, 0.3, 2.4, ['#24123a', '#3a2258']);
      FIG(a, 8, '#2a1840'); FIG(a, 12, '#3e2466');
      a.glow(24, 15, 8, ['#3a1e5a', '#5a2e8a']);
      a.layer('main'); FIG(a, 17, '#1a0e26', '#e0a0ff'); a.line(13, 13, 21, 13, 1.6, '#a3222a'); a.px(21, 14, '#a3222a'); a.px(22, 15, '#a3222a');
      a.layer('top'); a.slash(18, 5, 30, 25, 3, ['#8a5ac8', '#e0b0ff', '#ffffff']); a.slash(18, 25, 30, 5, 3, ['#8a5ac8', '#e0b0ff', '#ffffff']); a.star(24, 15, 2, '#ffffff');
    }),
    storm: icon32(['#06140f', '#0c2a20', '#165040'], a => {
      a.layer('back'); a.glow(16, 16, 8, ['#0c2a20', '#1a5a40']);
      a.arc(16, 16, 12.5, 160, 430, 0.3, 3.4, ['#165040', '#3aa070', '#9ff0c8']);
      a.arc(16, 16, 8, -20, 250, 0.3, 2.4, ['#165040', '#3aa070', '#c8ffe4']);
      a.layer('main'); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + 0.4, cx = 16 + Math.cos(an) * 10, cy = 16 + Math.sin(an) * 10, tx = -Math.sin(an), ty = Math.cos(an); a.blade(cx - tx * 5, cy - ty * 5, cx + tx * 6, cy + ty * 6, 3.6, ['#ffffff', '#a8f0d0', '#3aa070'], 0.35); }
      a.layer('top'); a.star(16, 16, 2, '#e8fff4'); a.px(6, 7, '#9ff0c8'); a.px(26, 26, '#9ff0c8');
    }),
    bolt: icon32(['#0e0818', '#1e1036', '#3a1e66'], a => {
      a.layer('back');
      a.comet(3, 29, 20, 12, 0.8, 5.6, ['#4a2478', '#6a34a8', '#8a4ad0', '#a868f0']);
      a.comet(8, 29, 20, 15, 0.4, 2.4, ['#3e1c66', '#6a34a8', '#9a5ae0'], 1.4);
      a.comet(3, 23, 18, 11, 0.4, 2.2, ['#3e1c66', '#6a34a8', '#9a5ae0'], -1.4);
      a.comet(6, 26, 20, 12, 0.3, 1.8, ['#8a4ad0', '#c890ff', '#e8d0ff']);
      a.layer('main'); a.disc(21.5, 10.5, 6.6, '#6a2ab0'); a.disc(20.9, 9.9, 5, '#a060f0'); a.disc(20.2, 9.2, 3.2, '#d8b8ff'); a.disc(19.6, 8.6, 1.5, '#ffffff');
      a.layer('top'); a.star(26, 22, 2, '#d090ff'); a.star(10, 8, 1, '#d090ff'); a.px(28, 4, '#ffffff'); a.px(5, 17, '#b070ff'); a.px(15, 27, '#9a5ae0');
    }),
    fireball: icon32(['#180806', '#3a1208', '#6a2a0c'], a => {
      a.layer('back');
      a.comet(3, 29, 20, 12, 0.8, 6.8, ['#7a2008', '#b0380e', '#e05a1a', '#ff8a3a']);
      a.comet(9, 29, 21, 15, 0.4, 3.2, ['#6a1e08', '#c0401a', '#ff7a2a'], 1.8);
      a.comet(3, 22, 17, 10, 0.4, 3.0, ['#6a1e08', '#c0401a', '#ff7a2a'], -1.8);
      a.comet(6, 26, 20, 12, 0.3, 2.6, ['#ff7a2a', '#ffb050', '#ffe0a0']);
      a.layer('main'); a.disc(21.5, 10.5, 7.6, '#b0380e'); a.disc(20.9, 9.9, 5.9, '#ff6a1a'); a.disc(20.2, 9.2, 4, '#ffb040'); a.disc(19.6, 8.6, 2.2, '#fff0b0'); a.px(19, 8, '#ffffff');
      a.layer('top'); for (const [x, y, c] of [[29, 4, '#ffe0a0'], [28, 20, '#ffb060'], [11, 5, '#ffb060'], [5, 15, '#ff7a2a'], [16, 27, '#ff7a2a'], [24, 25, '#ffd080']]) a.px(x, y, c);
    }),
    meteor: icon32(['#120a0a', '#2a1410', '#5a2414'], a => {
      a.layer('back');
      a.comet(4, 4, 16, 15, 0.6, 7, ['#3a1006', '#6a1e08', '#a0300e', '#e0601e']);
      a.comet(9, 3, 18, 13, 0.4, 3, ['#6a1e08', '#c0401a', '#ff8a3a'], 1.4);
      a.comet(3, 9, 14, 17, 0.4, 3, ['#6a1e08', '#c0401a', '#ff8a3a'], -1.4);
      a.comet(6, 6, 16, 15, 0.3, 3, ['#ff8a3a', '#ffc060', '#ffe8b0']);
      a.ring(19, 29, 0, 10, '#5a1e0c'); a.ring(19, 29, 0, 6, '#a0401a'); a.ring(19, 29, 0, 3, '#ff8a3a');
      a.layer('main'); a.disc(20, 19, 7, '#3a2a2a'); a.disc(18.8, 17.8, 5, '#5a4848'); a.disc(17.8, 16.8, 2.4, '#8a7878'); a.px(16, 16, '#b0a0a0');
      a.px(23, 22, '#ff8a3a'); a.px(24, 21, '#ff8a3a'); a.px(22, 23, '#ffc060'); a.px(25, 18, '#ffc060');
      a.layer('top'); a.star(9, 26, 1, '#ffe0a0'); a.star(28, 26, 1, '#ffc060'); a.px(27, 11, '#ffb060'); a.px(12, 22, '#ff8a3a');
    }),
    mace: icon32(['#14100a', '#2e2414', '#5a4620'], a => {
      a.layer('back'); a.glow(21, 11, 10, ['#3a2e14', '#6a5420', '#a08030']);
      a.arc(15, 17, 12, 195, 300, 0.3, 3.2, ['#5a4620', '#c8902a', '#ffe8a0']);
      a.layer('main'); a.line(5, 27, 17, 15, 3.4, '#5a3a22'); a.line(5, 27, 17, 15, 1, '#8a6236'); a.line(5, 27, 8, 24, 3.6, '#c9902a'); a.line(13, 19, 15, 17, 3.6, '#c9902a'); a.px(6, 25, '#ffe08a'); a.px(14, 17, '#ffe08a');
      a.line(21, 3, 21, 19, 3.2, '#9aa0b0'); a.line(13, 11, 29, 11, 3.2, '#9aa0b0'); a.line(20, 3, 20, 19, 1, '#e0e4ec'); a.line(13, 10, 29, 10, 1, '#e0e4ec');
      a.disc(21, 11, 5.4, '#6a7084'); a.disc(20.3, 10.3, 4, '#a8aebc'); a.disc(19.6, 9.6, 2.2, '#e0e4ec'); a.px(19, 9, '#ffffff');
      a.layer('top'); a.star(27, 4, 3, '#fff4c0'); a.px(9, 7, '#ffe08a'); a.px(25, 22, '#ffe08a');
    }),
    heal: icon32(['#0a140a', '#18301a', '#2e5a2a'], a => {
      a.layer('back'); a.glow(16, 16, 12, ['#18301a', '#2e5a2a', '#4a7a2a']);
      for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.39; a.comet(16 + Math.cos(an) * 15, 16 + Math.sin(an) * 15, 16 + Math.cos(an) * 9, 16 + Math.sin(an) * 9, 0.3, 1.4, ['#4a7a2a', '#a8c84a', '#f0f8b0']); }
      a.layer('main'); a.rect(13, 4, 18, 27, '#c9902a'); a.rect(5, 11, 26, 16, '#c9902a'); a.rect(14, 5, 17, 26, '#ffe08a'); a.rect(6, 12, 25, 15, '#ffe08a');
      a.rect(14, 5, 14, 26, '#fff8d8'); a.rect(6, 12, 25, 12, '#fff8d8'); a.rect(17, 6, 17, 26, '#b07a1a'); a.rect(6, 15, 25, 15, '#b07a1a'); a.rect(15, 13, 16, 14, '#ffffff');
      a.layer('top'); for (const [x, y] of [[6, 6], [26, 25], [25, 6], [6, 25]]) { a.px(x, y, '#7dff8a'); a.px(x - 1, y, '#4ac860'); a.px(x + 1, y, '#4ac860'); a.px(x, y - 1, '#4ac860'); a.px(x, y + 1, '#4ac860'); }
      a.comet(22, 30, 22, 22, 0.3, 1, ['#2e5a2a', '#7dff8a']); a.comet(9, 30, 9, 24, 0.3, 1, ['#2e5a2a', '#7dff8a']);
    }),
    miracle: icon32(['#16120a', '#3a3016', '#806a2a'], a => {
      a.layer('back'); a.glow(16, 18, 12, ['#3a3016', '#6a5a22', '#a08a40']);
      a.line(16, 8, 16, 30, 9, '#8a6a20'); a.line(16, 8, 16, 30, 6, '#d8b040'); a.line(16, 8, 16, 30, 3, '#fff4c0'); a.line(16, 8, 16, 30, 1, '#ffffff');
      a.layer('main');
      for (const sg of [-1, 1]) { const ox = 16 + sg * 2;
        a.comet(ox + sg * 13, 6, ox, 13, 0.6, 2.4, ['#c8c0b0', '#e8e0d0', '#ffffff']);
        a.comet(ox + sg * 14, 13, ox, 15, 0.6, 2.4, ['#b0a898', '#d8d0c0', '#f0ece0']);
        a.comet(ox + sg * 12, 20, ox, 17, 0.6, 2.2, ['#9a9284', '#c8c0b0', '#e8e0d0']);
        a.comet(ox + sg * 9, 26, ox, 19, 0.6, 2, ['#8a8274', '#b0a898', '#d8d0c0']); }
      a.disc(16, 16, 3.2, '#fff8d8'); a.disc(16, 16, 1.6, '#ffffff');
      a.layer('top'); a.ring(16, 5, 3.2, 4.6, '#ffe08a'); a.ring(16, 5, 2.6, 3.2, '#fff8d8'); a.star(5, 28, 1, '#fff4c0'); a.star(27, 28, 1, '#fff4c0');
    }),
    musket: icon32(['#100c0a', '#241a14', '#4a3020'], a => {
      a.layer('back'); a.comet(17, 4, 26, 6, 0.6, 3.4, ['#2a2630', '#4a4650', '#6a6670']); a.comet(22, 13, 27, 8, 0.5, 2.2, ['#2a2630', '#4a4650']);
      a.glow(27, 6, 6, ['#4a2a10', '#8a5018']);
      a.layer('main'); a.line(3, 27, 10, 21, 5.6, '#6b4a2a'); a.line(3, 28, 10, 22, 1.6, '#3e2818'); a.line(4, 25, 9, 21, 0.8, '#9a7248');
      a.line(9, 22, 20, 14, 3.4, '#7a5232'); a.line(9, 21, 20, 13, 0.8, '#a07a50');
      a.line(12, 19, 26, 8, 2.4, '#5a5e6a'); a.line(12, 18, 26, 7, 0.8, '#d8dce4');
      a.px(17, 15, '#e8b84a'); a.px(18, 15, '#e8b84a'); a.px(22, 11, '#e8b84a'); a.px(23, 11, '#e8b84a'); a.px(12, 21, '#3a3a40'); a.px(13, 22, '#3a3a40');
      a.layer('top'); a.slash(25, 8, 30, 3, 2.4, ['#ff9a3a', '#ffd080', '#ffffff']); a.slash(24, 5, 30, 7, 1.6, ['#ff9a3a', '#ffd080']); a.star(27, 6, 2, '#ffd080', '#ffffff');
    }),
    shotgun: icon32(['#140a06', '#2e1408', '#5a2a10'], a => {
      a.layer('back'); a.glow(13, 19, 8, ['#5a2a10', '#a04a18']);
      for (const [x, y] of [[23, 5], [27, 10], [28, 16], [27, 22], [21, 9], [24, 16], [22, 21]]) a.comet(11, 20, x, y, 0.3, 1.4, ['#5a2a10', '#c0501a', '#ff9a3a', '#ffe0a0']);
      a.layer('main'); a.line(3, 28, 10, 21, 5, '#2e2e34'); a.line(3, 27, 10, 20, 1.2, '#8d9097'); a.line(1, 30, 5, 26, 5, '#5a3a22'); a.px(2, 29, '#8a6236');
      a.layer('top'); a.slash(9, 22, 15, 16, 3.6, ['#ff7a2a', '#ffd080', '#ffffff']); for (const [x, y] of [[23, 5], [27, 10], [28, 16], [27, 22], [21, 9], [24, 16], [22, 21]]) a.px(x, y, '#fff8e0');
    }),
    snipe: icon32(['#140608', '#2e0c12', '#5a1420'], a => {
      a.layer('back'); a.glow(16, 16, 9, ['#2e0c12', '#5a1420', '#8a2030']);
      a.comet(3, 25, 15, 17, 0.3, 1.6, ['#5a1420', '#c06040', '#ffd080']);
      a.layer('main'); a.ring(16, 16, 10, 11.8, '#b02a30'); a.ring(16, 16, 10, 10.6, '#ff6a6a', 200, 320);
      a.line(16, 2, 16, 9, 1.4, '#e04848'); a.line(16, 23, 16, 30, 1.4, '#e04848'); a.line(2, 16, 9, 16, 1.4, '#e04848'); a.line(23, 16, 30, 16, 1.4, '#e04848');
      a.layer('top'); a.disc(16, 16, 1.4, '#ffffff'); for (const t of [12, 20]) { a.px(t, 16, '#ffb0b0'); a.px(16, t, '#ffb0b0'); } a.star(16, 16, 1, '#ffd0d0', '#ffffff');
    }),
    blink: icon32(['#081020', '#0e2040', '#1a3a70'], a => {
      a.layer('back'); for (const [y, l] of [[12, 9], [18, 12], [24, 8]]) a.comet(3, y, 3 + l, y, 0.3, 1.3, ['#1a3a70', '#4a80c0', '#9fd2ff']);
      a.glow(22, 17, 8, ['#1a3a70', '#3a6ab0']); FIG(a, 9, '#1e3a6a'); FIG(a, 15, '#3a6ab0');
      a.layer('main'); FIG(a, 22, '#cfe6ff', '#1a3a70'); a.line(19, 18, 19, 25, 1, '#ffffff');
      a.layer('top'); a.star(28, 7, 2, '#ffffff', '#ffffff'); a.px(26, 27, '#9fd2ff'); a.px(5, 6, '#9fd2ff');
    }),
  };

  ICON32.hourglass = icon32(['#0a1018', '#142434', '#24405a'], a => { // 16칸 도트 맵을 그대로 찍는다 (1칸 = 2px)
    const M = ['', '', '..GGGGGGGGGGGG..', '..YYYYYYYYYYYY..', '...bwsssssswb...', '...b.wssssw.b...', '...b..wssw..b...', '...b...ss...b...', '...b..wssw..b...', '...b.w....w.b...', '...b.w.ss.w.b...', '...bwsssssswb...', '..GGGGGGGGGGGG..', '..YYYYYYYYYYYY..'];
    const C = { G: '#e8c060', Y: '#8a6420', b: '#b08838', w: '#bfe8ff', s: '#f0a040' };
    a.layer('back'); a.glow(16, 16, 12, ['#142434', '#24405a', '#3a6a8a']);
    a.layer('main'); M.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (C[r[x]]) a.rect(x * 2, y * 2, x * 2 + 1, y * 2 + 1, C[r[x]]); });
    a.layer('top'); a.rect(28, 4, 29, 5, '#ffffff'); a.rect(2, 22, 3, 23, '#d8f0ff');
  });


  // v3.15 그레이브 탄환 아이콘 셋 — 좌클릭: 머스킷 탄 / 우클릭(파열탄): 짧고 통통한 산탄 / 각성(등 맡기기): 서로 스쳐 지나가는 두 탄
  // 45° 대각선 탄환: s = x - y (탄 길이 방향, 오른쪽 위로 갈수록 큼), t = x + y (가로지르는 방향, 작을수록 왼쪽 위 = 빛 받는 쪽)
  const DIAG = (a, s0, s1, tc, hw, col) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const S = x - y, T = x + y; if (S < s0 || S > s1) continue; const h = typeof hw === 'function' ? hw(S) : hw; if (Math.abs(T - tc) > h) continue; const c = col(S, T - tc, h); if (c) a.px(x, y, c); } };

  ICON32.musket = icon32(['#100c0a', '#241a14', '#4a3020'], a => { // 머스킷 탄: 놋쇠 탄피 + 구리 탄두 · 끝에 반짝임 (반듯한 45°)
    a.layer('back'); a.glow(16, 16, 12, ['#241a14', '#4a3020', '#7a4a20']);
    a.layer('main');
    DIAG(a, -24, -3, 32, 4, (S, d) => S < -21 ? (d < -1 ? '#e0b860' : d > 1 ? '#6a4810' : '#a8802a') : d <= -3 ? '#f8e08a' : d <= -1 ? '#e0b860' : d < 2 ? '#c9a24a' : '#8a6420'); // 놋쇠 탄피 (아래 끝은 테)
    DIAG(a, -2, 20, 32, S => S < 4 ? 3 : Math.max(0, 3 - Math.floor((S - 4) / 4)), (S, d) => d <= -2 ? '#f8b070' : d <= 0 ? '#d07a38' : '#8a4418'); // 구리 탄두 (끝으로 갈수록 가늘게)
    a.layer('top'); a.star(26, 5, 2, '#ffe0a0', '#ffffff');
  });

  const SHELL45 = (a, s0, s1, sHead, tc, hw, dir) => { // 짧고 통통한 산탄 (45°): dir 1 = 머리가 왼쪽 아래 · 끝이 오른쪽 위 / -1 = 반대
    DIAG(a, s0, s1, tc, hw, (S, d) => { const k = dir > 0 ? S - s0 : s1 - S, head = k <= sHead, end = k >= (s1 - s0) - 2;
      if (head) return k < 2 ? (d < -1 ? '#e0b860' : '#7a5414') : d <= -4 ? '#fff0b0' : d <= -2 ? '#f0d27a' : d < 2 ? '#c9a24a' : '#8a6420'; // 놋쇠 머리 (끝 테)
      if (end) return d <= -2 ? '#c8302a' : '#7a1414';                                                                       // 접어 막은 끝
      return d <= -4 ? '#ff9a8a' : d <= -2 ? '#e8504a' : d < 2 ? '#c8302a' : '#7a1414'; });
  };

  ICON32.shotgun = icon32(['#140a06', '#2e1408', '#5a2a10'], a => { // 파열탄: 짧고 통통한 붉은 산탄 · 아래 놋쇠 머리에 반짝임 (반듯한 45°)
    a.layer('back'); a.glow(16, 16, 12, ['#2e1408', '#5a2a10', '#8a3a14']);
    a.layer('main'); SHELL45(a, -16, 12, 9, 32, 6.5, 1);
    a.layer('top'); a.star(7, 18, 2, '#fff0b0', '#ffffff');
  });

  ICON32.duo = icon32(['#081414', '#0e2a28', '#1a4a44'], a => { // v3.15 등 맡기기: 머스킷 탄(오른쪽 위로)과 산탄(왼쪽 아래로)이 서로 빗나가듯 스쳐 지나감 · 스친 자리에 불티
    a.layer('back'); a.glow(16, 16, 13, ['#0e2a28', '#1a4a44', '#2a6a60']);
    a.layer('main');
    DIAG(a, -21, -7, 27, 3, (S, d) => S < -19 ? (d < 0 ? '#e0b860' : '#6a4810') : d <= -2 ? '#f8e08a' : d <= 0 ? '#e0b860' : d < 2 ? '#c9a24a' : '#8a6420'); // 머스킷 놋쇠 탄피
    DIAG(a, -6, 7, 27, S => S < -3 ? 3 : Math.max(0, 3 - Math.floor((S + 3) / 3)), (S, d) => d <= -2 ? '#f8b070' : d <= 0 ? '#d07a38' : '#8a4418'); // 구리 탄두 (오른쪽 위)
    SHELL45(a, -3, 21, 7, 38, 4.5, -1);                                                                                     // 산탄 (머리가 오른쪽 위 · 끝이 왼쪽 아래)
    a.layer('top'); a.star(17, 15, 2, '#ffd080', '#ffffff'); a.px(19, 14, '#fff0c0'); a.px(15, 17, '#fff0c0'); // 스친 자리 불티
  });




  ICON32.blink = icon32(['#081020', '#0e2040', '#1a3a70'], a => { // v3.15 회피(점멸) 다시 그림 — 날카로운 초승달 잔상 두 겹이 몸을 감싸듯 비켜 감 · 끝의 별빛
    a.layer('back'); a.glow(16, 16, 13, ['#0e2040', '#1a3a70', '#2a5aa0']);
    a.arc(16, 16, 12, 120, 380, 0.3, 3.6, ['#1a3a70', '#2a5aa0', '#4a80c0', '#7ab4f0']);                             // 바깥 초승달 (흐린 잔상)
    a.layer('main');
    a.arc(16, 16, 8.5, 150, 400, 0.3, 4.4, ['#2a5aa0', '#7ab4f0', '#cfe6ff', '#ffffff']);                            // 안쪽 초승달 (밝음)
    for (const [x, y, c] of [[5, 22, '#3a6ab0'], [3, 17, '#2a5aa0'], [7, 27, '#1e3a6a']]) a.rect(x, y, x + 1, y + 1, c);
    a.layer('top'); a.star(23, 9, 3, '#9fd2ff', '#ffffff'); a.px(28, 4, '#cfe6ff'); a.px(26, 26, '#9fd2ff'); a.px(12, 13, '#cfe6ff');
  });

  ICON32.soup = icon32(['#180e08', '#2e1a10', '#5a3418'], a => { // v2.10 끓는 수프 그릇
    const M = ['', '', '......w....w....', '.....w....w.....', '......w....w....', '', '..LLLLLLLLLLLL..', '.LssgssSsgsssL..', '.BBBBBBBBBBBBBB.', '..BBbBBBBBBbBB..', '..BBBBBBBBBBBB..', '...DBBBBBBBBD...', '....DDDDDDDD....'];
    const C = { w: '#e8ecf0', L: '#f0e0b8', s: '#e8903a', S: '#ffc060', g: '#6aa040', B: '#b0683a', b: '#f0e0b8', D: '#6a3a20' };
    a.layer('back'); a.glow(16, 14, 12, ['#2e1a10', '#5a3418', '#8a4a20']);
    a.layer('main'); M.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (C[r[x]]) a.rect(x * 2, y * 2, x * 2 + 1, y * 2 + 1, C[r[x]]); });
  });

  function drawIcon32(c, key) { c.width = 32; c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 32, 32); if (ICON32[key]) { const I = ICON32[key].cell || ICON32[key]; g.drawImage(I, 0, 0, 32, 32); } }
 // v0.49: 캐릭터와 같은 2px 칸 아이콘
  drawIcon32($('skA').querySelector('canvas'), 'atk');

  drawIcon32($('skK').querySelector('canvas'), 'skill');

  drawIcon32($('skL').querySelector('canvas'), 'awaken');

  drawIcon32($('skD').querySelector('canvas'), 'blink');

  drawIcon($('bossIcon'), ICONS.skull);
 drawIcon($('bossIcon2'), ICONS.skull);

  { const c = $('crown'), g = c.getContext('2d'), P = { k: '#0b0a0e', w: '#e2e0da', a: '#b4b2ae', A: '#7e7c80', d: '#4c4a50', 1: '#d4f8a8', 2: '#7ad84a', 3: '#3e7a20', 4: '#c8e0ff', 5: '#4a8cff', 6: '#1a3a8a', 7: '#ffb0a0', 8: '#e04030', 9: '#801818' }; // v2.56 로고 위 재의 왕관: 잿빛 몸체 + 초록 · 파랑 · 빨강 보석
    c.width = TS_CROWN[0].length; c.height = TS_CROWN.length; TS_CROWN.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (P[r[x]]) { g.fillStyle = P[r[x]]; g.fillRect(x, y, 1, 1); } }); }


  // 초상화: 기사 스프라이트의 머리와 상반신
  function portraitURL() {
    const [c, g] = mkCanvas(14, 14);
    const rows = MAPS[CLASSES[CUR].map], pal = PAL[CLASSES[CUR].pal];
    // 수인 직업(18칸 폭)은 얼굴을 기준으로 귀까지 보이게 잘라낸다
    const wide = rows[0].length >= 18, face = rows.findIndex(r => r.includes('s')), y0 = wide ? Math.max(0, face - 7) : 0;
    rows.slice(y0, y0 + (wide ? 13 : 12)).forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(wide ? x - 2 : x + 1, y + (wide ? 1 : 2), 1, 1); } } });
    return c.toDataURL();
  }

  // 캐릭터 초상 (30×39, 2px 칸으로 그려 60×78) — 원본 도트를 1배로 되돌려 테두리·잔점을 정리한 것
  const PORTRAITS = {
    knight: { pal: {'a': '#895042', 'b': '#a29378', 'c': '#b16f46', 'd': '#b89277', 'e': '#c03116', 'f': '#c0723e', 'g': '#c8ad94', 'h': '#d68b59', 'i': '#d6bea4', 'j': '#ecbb7e', 'k': '#ecd4af', 'l': '#f3dbb6', 'm': '#fae1ca'}, rows: ['..............................', '.................aeea.........', '................eeeeee........', '...............eeeeeeaaf......', '..............eeee..aeeee.....', '..............eee..eeeeeeee...', '...............a..eeeaaaeeea..', '.......kkk...gd...a..aee..ee..', '.....amgglgdabgiba...eeeee....', '.....km..kkkm..kkkg....eeee...', '....mk..la.dkkg.kkkgb...aeee..', '...dlb.gi..k.ikk.bkgbb...aee..', '..kkb..d..kb..kkk.abbbb...ae..', '..lk..mb.am..gi.ki..dbb....a..', '.adi..kgaikbaia.iig..bba......', '.dad.dkklkikkkg.gib..abb......', '.kkgaba.......aagbdgi..b......', '.la.....af..fa...alkdb.b......', '.b....ac....acf...kg.d........', '..b....fffb.lcja..kiga........', '.....a.jjjb.ljja.g............', '.....gjjjjjjjjj.mgaa..........', '....jjjjjjjjjjj.kg.kiba.......', '....jjjjjjjjjjj.miaaaaa.......', '.....jja.jjjjjj..gkkkkiid.....', '.....djjjjjjjhh...............', '......fjjjjjj.................', '........aa......ablmkgda......', '..............ilmkaa....a.....', '......k.....akkda.digba.......', '....mga..mlmm..g.gdkk...e.....', '....lg..igaag.kgaida.aeeeea...', '....dk..baaakabilg..eeeee.....', '.....gg..gkbmiia..aeeea.......', '..e..bl..glmka...aeeea..kkib..', '.ae..ala.kda...a.eeea..kkkkki.', '.e.....ib....ig.eeea..ikkkkg..', '.e........bgkg..eeea..ikkba...', '.....aaikklkd...eee...bba.....'] },
    ranger: { pal: {'a': '#895042', 'b': '#9ca973', 'c': '#a29378', 'd': '#b16f46', 'e': '#b89277', 'f': '#c03116', 'g': '#c0723e', 'h': '#c8ad94', 'i': '#d68b59', 'j': '#d6bea4', 'k': '#ecbb7e', 'l': '#ecd4af', 'm': '#f3cf9f', 'n': '#f3dbb6', 'S': '#f8f0e0'}, rows: ['..............................', '..............................', '..............................', '....................dd........', '...................g..a.......', '....dd............d.jia.......', '...aa.da.........aaelkga......', '...akm.gd.......gganmmkg......', '...cmmcagd......gahnlmkg......', '...hmmm.gg.....dg.nnmmlg......', '...almmi..abbbbb...eammga.....', '....hma.bbbbbbbbbbb..kkgg.....', '....aaabbbbbbbbaaabbb..ga.....', '.ddd..bbbbbbbbbbbba.bb........', '.....bbbbb......bbba.bb...a...', '......bbb.........bbb..b..aa..', '.....b....hdid.ga...bb........', '.....b.aainikg.dggg..ba.......', '.......agnnkd.aldggg..........', '........innniecnkga.gg........', '......a.mnlnk.cna.dgaggd......', '..S..adailnnlcegghhdca..gS....', '...SSdkdennnlnnmln.hlkiSS.....', '.....SllnnnnnnnnnjlelkSh......', '....alnnlh.ennnnnnnna..a......', '...aSSnnh...cnnnnnnnnmSS......', '..SS..nnl.agknnnnnnnle..SS....', '.......annaihlnnnnha..........', '.........nlnnnnma.............', '...........cca......fffa......', '.......ff........ffffff.......', '.....ffffff...afffffa.........', '.....affffffaagffff...afff....', '........affffa......affff.....', '...ggga...ffffff..affff.......', '...aggag...afffffffffa...aa...', '.addagg.ad...fffffff...dgddd..', '..ad..gd.da....afff....gd.a...', '...a..gd.agaa....a...dga......'] },
    mage: { pal: {'a': '#895042', 'b': '#997171', 'c': '#a25c86', 'd': '#a29378', 'e': '#b89277', 'f': '#c0723e', 'g': '#c8ad94', 'h': '#d68b59', 'i': '#d6bea4', 'j': '#eca359', 'k': '#ecbb7e', 'l': '#ecd4af', 'm': '#f3dbb6', 'n': '#fae1ca'}, rows: ['..............................', '..................baaa........', '.................accccc.......', '................ccccccccc.....', '...............cccccccccca....', '.............accccccccccccc...', '............acccccccc.acccc...', '...........cccccccccaa..accc..', '..........acccccccccca...accc.', '.........cccccccccccca....acc.', '........accccccccccacc......a.', '..............ccccca.b........', '....cccccccccc...accc.........', 'acccccccccccccccc..acca.......', '......cccccccccccca...........', '........acccccccccccc.........', '...........accccccccccc.......', '.......afa...cccccccccccca....', '......aahffa...bccccccccccca..', '......hjjjjhjf....ccccccccca..', '.......hjjjfjj.fa....accccccc.', '.....ajjjjj.a.jjjha.....abcca.', '...hhjjjjjjjjjjjhkkkh.........', '.....fkkkkkkkklmmmmkgh........', '....ammmmmmmmmmlmmmml.hh......', '....dmmmmmmmmmmmmmmmegh.......', '......mmlb.mmmmmmmmlk.........', '........dinmmmmmmga...........', '............flmmh...acccc.....', '........a...lmlf.acccca.......', '........cc......ccca..cccc....', '.....acaaa.gkja.ca..acccccc...', '.....ccca..gjej...cccccaa.....', '.......a.bkdjfaj..a...........', '....ac...ajjjjjj.......acc....', '....cc...aj.ja.j.....cccccca..', '...ac..ca.hajbja..c...cccccca.', '...a..ccca.aff..acccc..ccccc..', '.....cccc........ccaac..cca...'] },
    priest: { pal: {'a': '#895042', 'b': '#a29378', 'c': '#b16f46', 'd': '#b89277', 'e': '#c0723e', 'f': '#c8ad94', 'g': '#d68b59', 'h': '#d6bea4', 'i': '#eca359', 'j': '#ecbb7e', 'k': '#ecd4af', 'l': '#f3cf9f', 'm': '#f3dbb6', 'n': '#fae1ca'}, rows: ['.............knnnma...........', '............annnnna...........', '...........fnjjinna...........', '...........nngginna.....knn...', '..........nnjigknn....annnj...', '..........nnigjnn.....nnlgi...', '.........dnjgiknf....nnjiii...', '.........nnggmnn....nnjgiii...', '.........nkijnna...annggiil...', '........anjgjnj....nnlgginn...', '........anjejh....anleignnn...', '.........nl..hknlfangglnnm....', '..........kknnnnnnnnjmnn......', '.........nnna..nnnnnnna.......', '........hna.....afnnnnda......', '.......nna..agi...nnnnnnn.....', '......fn..alllhacaadnnnnnm....', '......nb.jlllllljja.nnnnnn....', '.....nd...llllf.bjj.bnnknnm...', '....an..a.klllk.n.jj.nnnknn...', '....nl..a.llllb.nljjc.nnfnn...', '....m..ifjllllfamlljicannnn...', '...nf..gaellllllliilji.nnfm...', '...nb.ajlllllllljjjkja.ankh...', '...nd.amklamllllkllh.ga.nnb...', '...dh..kmh.alllllklajja.nna...', '...ak...klagkllllmklll..nnb...', '....mm..amldllllkkg....nnm....', '.....nha..blklklklc...nnnd....', '......fnka...illlh..knmk......', '.......cmmnfa.jlb.knkfknnd....', '.....ahnmmkfka...bfbknnnnnh...', '.....nnnnhnk.faia.amnnfadnn...', '.....kb.......aia.............', '........mjc.aljijja..ahnna....', '......bnkjn.aiiiija.nnkfnnh...', '.....fnhknm...aia...fnnnnnn...', '....ankmnm.ba.aia.ab.dnnnnn...', '....dnknn.hnnh....nnnadnnnn...'] },
    gunner: { pal: {'a': '#4a4a50', 'b': '#a29378', 'c': '#6a6a72', 'd': '#b89277', 'e': '#34343a', 'f': '#7c7c84', 'g': '#c8ad94', 'h': '#9a9aa2', 'i': '#d6bea4', 'j': '#b4b4bc', 'k': '#ecd4af', 'l': '#f3cf9f', 'm': '#f3dbb6', 'n': '#fae1ca', 'A': '#2a2a30', 'C': '#3a3a42', 'E': '#1e1e22', 'F': '#46464e', 'Q': '#5a5a62', 'J': '#70707a', 'o': '#16161a', 'z': '#b39a78'}, rows: ['......................o.......', '...................Coko.......', '.................ACodko.......', '......o.........CFoddko.......', '......ooC......FFokddkC.......', '......ozo...FF...okdkoC.......', '......ozzoCFA.CCC..A.CCA......', '......CzzoF.Al...JJ...........', '.......ozzo.CAmkAAJ..A........', '........FF..Aikgd.J.AJAQA.....', '....gbJC....QAdd.JF...........', '...JdiAJ....AJFFJ...ACFFFFC...', '..A.idCJ......AA.FFFCA........', '..A.ddJE...CCCFdFF............', '...JCAF..CCFFF................', '...QJQ.CFCFC..................', '......ffa.......babaaaa.......', '...afcc.....ad...bbbbbba......', '..acaa.....ab.andabbbbbbd.....', '.cc......dbb...nn.bbbbbbd.....', '.........dddb.anibdbdbdddddd..', '........adbdggkkllkgdikgd.....', '....gbdbblklllmmkmmlmllldd....', '....a..kkkkmmmmmmmmmmkbbdda...', '......blkmmmkmmmmmmmklgbbad...', '.....akmmmmmmammmmmklggdb.....', '......mmmmmlakmmmmmmfb........', '.......iiaaakkmkjkd...........', '........dllmmlgc.....eeeeee...', '...........a......eeeeeeeaa...', '................eeeeeeaa......', '........ee....aeeeeea...eeea..', '........eeeeeeeeeea...eeeeeea.', '.........eeeeeee...aeeeee.....', '......ea.aaeeea...eeeeee......', '....aa.ea..aa...aeeeea....cca.', '...aca..ee....aeeeee....acccc.', '...caa..aee.aaeeeea....acccc..', '...ca....aeeeeeee.....fcfa....'] },
  };

  const COIN_ICON = (() => { const rows = ['.kkkkk.', 'kYWWYYk', 'kWYyYYk', 'kWYyYyk', 'kYYyYyk', 'kYYYyyk', '.kkkkk.'], pal = { k: '#1a1208', Y: '#e3b54a', W: '#fff3b8', y: '#9a6f1c' }; const [c, g] = mkCanvas(7, 7);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); return c.toDataURL(); })();
 // 금화 (7×7)
  const PORTRAIT_URL = {}, PORTRAIT_W = {};

  function portraitArt(cls) { if (PORTRAIT_URL[cls]) return PORTRAIT_URL[cls]; const D = PORTRAITS[cls]; if (!D) return ''; const w = Math.max(...D.rows.map(r => r.replace(/\.+$/, '').length)); PORTRAIT_W[cls] = w; const [c, g] = mkCanvas(w, D.rows.length); // 오른쪽 빈 칸은 잘라 칸 오른쪽 끝에 딱 붙게
    const h = D.rows.length, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (D.rows[y][x] || '.') === '.', out = new Uint8Array(w * h), st = [];
    for (let x = 0; x < w; x++) st.push([x, 0], [x, h - 1]); for (let y = 0; y < h; y++) st.push([0, y], [w - 1, y]);
    while (st.length) { const [x, y] = st.pop(); if (!at(x, y) || out[y * w + x]) continue; out[y * w + x] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } // 바깥 배경만 투명 — 안쪽 검정은 칠해서 뒤가 비치지 않게
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const col = D.pal[D.rows[y][x]]; if (col) g.fillStyle = col; else if (!out[y * w + x]) g.fillStyle = '#0d0a10'; else continue; g.fillRect(x, y, 1, 1); }
    g.fillStyle = '#0b0a0e'; // v2.21 캐릭터 외곽선: 투명 배경 중 그림에 맞닿은 칸을 가장 어두운 색으로
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out[y * w + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && !out[Y * w + X]; })) g.fillRect(x, y, 1, 1);
    return PORTRAIT_URL[cls] = c.toDataURL(); }
