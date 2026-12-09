'use strict';
// 던리스: 잿빛 왕관 원정대 · js/gear/weapon_art.js — v4.26 코드 재분류 (옛 core.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 02_weapons.js : 도트 변형, 잿불 외형, 무기 텍스처·등급 외형, 칸 단위 무기, 무기 도감(직업별 무기), 커먼 무기, RGB? 등급

  // ================================================================ v1.05 도트 규칙을 지키는 변형
  // 매끈한 회전·비정수 배율 대신, 스프라이트를 칸(2px) 단위로 다시 뽑아 칸이 옮겨 가게 한다. 외곽선은 다시 두른다. 위치는 2px 격자에 맞춘다.
  const snap2 = v => Math.round(v / 2) * 2;

  const PXCELL = new WeakMap();

  function pxCells(cv, cs, fresh) { // 캔버스 → 칸 색 배열 (투명 칸과 맞닿은 어두운 칸은 외곽선 표시)
    let o = !fresh && PXCELL.get(cv); if (o && o.cs === cs) return o;
    const W = Math.max(1, Math.round(cv.width / cs)), H = Math.max(1, Math.round(cv.height / cs)), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, col = new Array(W * H), dark = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((Math.min(cv.height - 1, y * cs + (cs >> 1))) * cv.width + Math.min(cv.width - 1, x * cs + (cs >> 1))) * 4, a = d[i + 3];
      if (a > 20) { col[y * W + x] = `rgba(${d[i]},${d[i + 1]},${d[i + 2]},${(a / 255).toFixed(3)})`; dark[y * W + x] = d[i] + d[i + 1] + d[i + 2] < 70 ? 1 : 0; } else col[y * W + x] = null; }
    const out = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!col[i] || !dark[i]) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || !col[Y * W + X]) { out[i] = 1; break; } } }
    o = { W, H, cs, col, out, cache: new Map() }; if (!fresh) PXCELL.set(cv, o); return o;
  }

  // ang 라디안(1/80바퀴 단위로 끊음), sx·sy 배율(칸 수로 반올림), flip 좌우 반전, 기준점 pvx·pvy(px, 기본 아래 가운데)
  // 반환 {c, ax, ay}: (x-ax, y-ay)에 그리면 기준점이 (x,y)
  function pxXform(cv, cs, ang, sx, sy, flip, o = {}) {
    const fresh = o.fresh, oc = o.oc || '#0b0a0e', P = pxCells(cv, cs, fresh), q = Math.round(ang / (Math.PI / 40)), A = q * Math.PI / 40;
    const Wd = Math.max(1, Math.round(P.W * sx)), Hd = Math.max(1, Math.round(P.H * sy)), pvx = o.pvx == null ? P.W * cs / 2 : o.pvx, pvy = o.pvy == null ? P.H * cs : o.pvy;
    const key = q + '|' + Wd + '|' + Hd + '|' + (flip ? 1 : 0) + '|' + oc + '|' + pvx + ',' + pvy;
    if (!fresh && P.cache.has(key)) return P.cache.get(key);
    const kx = Wd / P.W, ky = Hd / P.H, ca = Math.cos(A), sa = Math.sin(A), px = pvx / cs, py = pvy / cs;
    // 원본 네 귀퉁이를 옮겨 결과 범위를 구함
    let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    for (const [X, Y] of [[-px, -py], [P.W - px, -py], [-px, P.H - py], [P.W - px, P.H - py]]) { const x = (flip ? -X : X) * kx, y = Y * ky, u = x * ca - y * sa, v = x * sa + y * ca; u0 = Math.min(u0, u); v0 = Math.min(v0, v); u1 = Math.max(u1, u); v1 = Math.max(v1, v); }
    u0 = Math.floor(u0) - 2; v0 = Math.floor(v0) - 2; u1 = Math.ceil(u1) + 2; v1 = Math.ceil(v1) + 2;
    const GW = u1 - u0 + 1, GH = v1 - v0 + 1, grid = new Int32Array(GW * GH).fill(-1);
    let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1;
    for (let gy = 1; gy < GH - 1; gy++) for (let gx = 1; gx < GW - 1; gx++) {
      const cx = u0 + gx + 0.5, cy = v0 + gy + 0.5; let x = (cx * ca + cy * sa) / kx, y = (-cx * sa + cy * ca) / ky; if (flip) x = -x;
      const i = Math.floor(x + px), j = Math.floor(y + py); if (i < 0 || j < 0 || i >= P.W || j >= P.H) continue;
      const k = j * P.W + i; if (!P.col[k] || P.out[k]) continue; grid[gy * GW + gx] = k;
      if (gx < bx0) bx0 = gx; if (gy < by0) by0 = gy; if (gx > bx1) bx1 = gx; if (gy > by1) by1 = gy;
    }
    if (bx1 < 0) return { c: mkCanvas(2, 2)[0], ax: 0, ay: 0 };
    bx0--; by0--; bx1++; by1++;
    const [c, g] = mkCanvas((bx1 - bx0 + 1) * cs, (by1 - by0 + 1) * cs);
    g.fillStyle = oc;
    for (let gy = by0; gy <= by1; gy++) for (let gx = bx0; gx <= bx1; gx++) { if (grid[gy * GW + gx] >= 0) continue;
      if (grid[gy * GW + gx + 1] >= 0 || grid[gy * GW + gx - 1] >= 0 || grid[(gy + 1) * GW + gx] >= 0 || grid[(gy - 1) * GW + gx] >= 0) g.fillRect((gx - bx0) * cs, (gy - by0) * cs, cs, cs); }
    for (let gy = by0; gy <= by1; gy++) for (let gx = bx0; gx <= bx1; gx++) { const k = grid[gy * GW + gx]; if (k < 0) continue; g.fillStyle = P.col[k]; g.fillRect((gx - bx0) * cs, (gy - by0) * cs, cs, cs); }
    const r = { c, ax: -(u0 + bx0) * cs, ay: -(v0 + by0) * cs };
    if (!fresh) { if (P.cache.size > 96) P.cache.delete(P.cache.keys().next().value); P.cache.set(key, r); }
    return r;
  }

  // v2.50 도트 오오라 캐시: 스프라이트 그림(회전·늘이기 결과 포함)마다 색·단계·순환 스텝별로 한 번만 만든다 — 매 프레임 픽셀 읽기 없음
  const PXA = new WeakMap(), PXA_T = {};

  function pxAuraCv(cv, pa) {
    const [col, lv] = pa, st = Math.floor(time * 6) % 4, ph = Math.floor(time * 4) % 2, key = col + lv + '|' + st + '|' + (lv > 1 ? ph : 0);
    let m = PXA.get(cv); if (!m) { m = new Map(); PXA.set(cv, m); } const hit = m.get(key); if (hit) return hit;
    const P = lv > 2 ? 6 : lv > 1 ? 4 : 2, W = cv.width + P * 2, H = cv.height + P * 2;
    const tmp = n => { const t = PXA_T[n]; if (t && t[0].width >= W && t[0].height >= H) return t; return (PXA_T[n] = mkCanvas(Math.max(W, t ? t[0].width : 0), Math.max(H, t ? t[0].height : 0))); };
    const [mc, mg] = tmp('m'), [rc, rg] = tmp('r'), [c, g] = mkCanvas(W, H);
    const clr = q => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, q.canvas.width, q.canvas.height); };
    clr(mg); mg.drawImage(cv, P, P); mg.globalCompositeOperation = 'source-in'; mg.fillStyle = '#fff'; mg.fillRect(0, 0, W, H); mg.globalCompositeOperation = 'source-over';
    const ring = (dd, inner, color, dith) => { clr(rg); const sh = (r, op) => { rg.globalCompositeOperation = op; for (let dy = -r; dy <= r; dy += 2) for (let dx = -r; dx <= r; dx += 2) if (Math.abs(dx) + Math.abs(dy) <= r + (r > 2 ? 2 : 0)) rg.drawImage(mc, dx, dy); };
      sh(dd, 'source-over'); if (inner >= 0) sh(inner, 'destination-out');
      if (dith) { rg.globalCompositeOperation = 'destination-in'; rg.fillStyle = rg.createPattern(dith, 'repeat'); rg.fillRect(0, 0, W, H); }
      rg.globalCompositeOperation = 'source-in'; rg.fillStyle = color; rg.fillRect(0, 0, W, H); g.drawImage(rc, 0, 0); };
    if (lv > 2) ring(6, 4, auraShade(col, -0.45), auraDith(ph, true));
    if (lv > 1) ring(4, 2, auraShade(col, -0.25), auraDith(ph));
    ring(2, 0, auraShade(col, [0, 0.25, 0.5, 0.25][st]), null);
    g.globalCompositeOperation = 'destination-out'; g.drawImage(cv, P, P); g.globalCompositeOperation = 'source-over'; // 몸 자리는 비움 (반투명하게 그릴 때 비침 방지)
    const r = { c, p: P }; m.set(key, r); return r;
  }

  function drawSprite(map, pal, scale, x, y, flip, o = {}) { // v1.05: 기울이기·늘이기는 칸 단위 (pxXform), 위치는 2px 격자
    if (STEALTH_DRAW && PAL[pal + 'Ghost']) pal = pal + 'Ghost'; // v2.05 모습을 감춤 (팔레트 교체)
    const ash = !STEALTH_DRAW && ASH_DRAW && PAL[pal]; if (ash) pal = ashPalKey(pal); // v1.99 잿불 외형
    const s = sprite(map, pal, scale, o.white), X = snap2(x), Y = snap2(y), rot = o.rot || 0, sx = o.sx || 1, sy = o.sy || 1;
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    const W = s.width / scale, H = s.height / scale, au = ash && !o.white, pa = !o.white && o.pa; // v2.50 pa: 도트 오오라 [색, 단계]
    if (Math.round(rot / (Math.PI / 40)) === 0 && Math.round(W * sx) === W && Math.round(H * sy) === H) {
      if (flip) { ctx.translate(X, Y); ctx.scale(-1, 1); if (pa) { const A = pxAuraCv(s, pa); ctx.drawImage(A.c, -Math.floor(s.width / 2) - A.p, -s.height - A.p); } if (au) { const A = auraOf(s, scale); ctx.drawImage(A.c, -Math.floor(s.width / 2) - A.p, -s.height - A.p); } ctx.drawImage(s, -Math.floor(s.width / 2), -s.height); }
      else { if (pa) { const A = pxAuraCv(s, pa); ctx.drawImage(A.c, X - Math.floor(s.width / 2) - A.p, Y - s.height - A.p); } if (au) { const A = auraOf(s, scale); ctx.drawImage(A.c, X - Math.floor(s.width / 2) - A.p, Y - s.height - A.p); } ctx.drawImage(s, X - Math.floor(s.width / 2), Y - s.height); }
    } else { const t = pxXform(s, scale, rot, sx, sy, flip, { pvx: Math.floor(s.width / 2) }); if (pa) { const A = pxAuraCv(t.c, pa); ctx.drawImage(A.c, X - t.ax - A.p, Y - t.ay - A.p); } if (au) { const A = auraOf(t.c, scale); ctx.drawImage(A.c, X - t.ax - A.p, Y - t.ay - A.p); } ctx.drawImage(t.c, X - t.ax, Y - t.ay); }
    ctx.restore();
  }

  // ================================================================ v1.99 잿불 외형 (잿불 3 돌파 보상 · 지금은 테스트로 늘 선택 가능)
  // 몸·무기는 팔레트를 잿빛 단계로 바꾸고(팔레트마다 밝기 정규화), 눈(e)은 붉은 안광. 몸·무기 둘레엔 붉은 기운(칸 단위, 4프레임)
  const skinOpen = () => false;
 // v3.84 외형 변경(잿불 외형) 폐기 — 항상 기본 외형
  let ASH_DRAW = false, STEALTH_DRAW = false;

  const ASH_RAMP = ['#141210', '#26231f', '#3a3632', '#504c46', '#6a655e', '#88827a', '#a8a298', '#ccc6ba'];

  const ASH_EYE = '#ff2a1a';

  const ashRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  const lumOf = h => { const [r, g, b] = ashRgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; };

  function ashPalOf(p) {
    const ks = Object.keys(p).filter(k => k !== 'k' && k !== 'e' && /^#[0-9a-f]{6}$/i.test(p[k])), Ls = ks.map(k => lumOf(p[k]));
    const lo = Math.min(...Ls, 255), hi = Math.max(...Ls, 0), o = {};
    for (const k in p) {
      if (k === 'e') { o[k] = ASH_EYE; continue; }
      if (!/^#[0-9a-f]{6}$/i.test(p[k])) { o[k] = p[k]; continue; }
      if (k === 'k') { o[k] = '#0c0b0a'; continue; }
      const t = hi > lo ? (lumOf(p[k]) - lo) / (hi - lo) : 0.5; o[k] = ASH_RAMP[Math.min(7, Math.floor((0.22 + 0.78 * Math.pow(Math.max(0, t), 0.6)) * 7.999))];
    }
    return o;
  }

  function ashPalKey(pal) { const k = pal + '__ash'; if (!PAL[k]) PAL[k] = ashPalOf(PAL[pal]); return k; }

  const ASH_BLADE = new WeakMap();

  function ashBlade(b) {
    let a = ASH_BLADE.get(b); if (a) return a;
    if (b.cells) a = Object.assign({}, b, { pal: ashPalOf(b.pal), rot: {} });
    else if (b.c) { const [c, g] = mkCanvas(b.c.width, b.c.height); g.drawImage(b.c, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
      let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; if (L > 20) { lo = Math.min(lo, L); hi = Math.max(hi, L); } }
      for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; const [r, g2, b2] = L <= 20 ? [12, 11, 10] : ashRgb(ASH_RAMP[Math.min(7, Math.floor((0.22 + 0.78 * Math.max(0, (L - lo) / Math.max(1, hi - lo))) * 7.999))]); d[i] = r; d[i + 1] = g2; d[i + 2] = b2; }
      g.putImageData(im, 0, 0); a = Object.assign({}, b, { c }); }
    else a = b;
    ASH_BLADE.set(b, a); return a;
  }

  // 붉은 기운: 그림의 칸 둘레(듬성듬성) + 머리 위 불길 혀 + 불티 + 눈 뒤 안광 꼬리. 그림·프레임마다 한 번만 만든다
  const AURA = new WeakMap(), AURA_PAD = 6;

  function auraOf(cv, cs) {
    const f = Math.floor(time * 7) % 4; let arr = AURA.get(cv); if (!arr) { arr = []; AURA.set(cv, arr); }
    if (arr[f]) return arr[f];
    const w = cv.width, h = cv.height, gw = Math.ceil(w / cs), gh = Math.ceil(h / cs), d = cv.getContext('2d').getImageData(0, 0, w, h).data;
    const occ = new Uint8Array(gw * gh), eyes = [];
    for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++) { const x = Math.min(w - 1, a * cs + (cs >> 1)), y = Math.min(h - 1, b * cs + (cs >> 1)), i = (y * w + x) * 4; if (d[i + 3] > 40) { occ[b * gw + a] = 1; if (d[i] === 255 && d[i + 1] === 42 && d[i + 2] === 26) eyes.push([a, b]); } }
    const P = AURA_PAD, [c, g] = mkCanvas((gw + P * 2) * cs, (gh + P * 2) * cs);
    const has = (a, b) => a >= 0 && b >= 0 && a < gw && b < gh && occ[b * gw + a];
    const put = (a, b, col) => { if (has(a, b)) return; g.fillStyle = col; g.fillRect((a + P) * cs, (b + P) * cs, cs, cs); };
    let top = gh, bot = 0, x0 = gw, x1 = 0;
    for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++) if (occ[b * gw + a]) { top = Math.min(top, b); bot = Math.max(bot, b); x0 = Math.min(x0, a); x1 = Math.max(x1, a); }
    if (top > bot) return (arr[f] = { c, p: P * cs });
    const ph = f * 1.9, colTop = {};
    for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++) {
      if (occ[b * gw + a]) { if (colTop[a] == null) colTop[a] = b; continue; }
      let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (has(a + dx, b + dy)) { near = true; break; }
      if (!near) continue;
      const hh = (b - top) / Math.max(1, bot - top); if (hh > 0.8) continue;
      const n = Math.sin(a * 1.3 + ph * 1.4) + Math.cos(b * 1.9 + ph);
      if (n > 0.9) put(a, b, '#a01218'); else if (n > 0.1 && (a + b + f) % 2 === 0) put(a, b, '#5a0a10');
    }
    // 바깥 가장자리 칸(왼·오른쪽 끝)도 둘레에 들어가게: 패딩 영역 처리
    for (let b = top - 1; b <= bot; b++) for (const a of [x0 - 1, x1 + 1]) { const hh = (b - top) / Math.max(1, bot - top); if (hh > 0.8 || !(has(a + 1, b) || has(a - 1, b))) continue; const n = Math.sin(a * 1.3 + ph * 1.4) + Math.cos(b * 1.9 + ph); if (n > 0.9) put(a, b, '#a01218'); }
    for (const k in colTop) { const a = +k, b = colTop[k], v = Math.sin(a * 1.1 + ph * 2.1); if (v < 0.1) continue; put(a, b - 1, '#c0201a'); if (v >= 0.7) put(a, b - 2, '#6a0c10'); }
    for (let i = 0; i < 3; i++) { const hsh = Math.abs(Math.sin((i + 1) * 12.9898 + f * 78.233 + gw * 3.1) * 43758.5453) % 1, hs2 = Math.abs(Math.sin((i + 1) * 4.1 + f * 9.7) * 9999.1) % 1;
      put(x0 + 1 + Math.floor(hsh * Math.max(1, x1 - x0 - 1)), top - 2 - Math.floor(hs2 * 4) - (f % 2), ['#ff5a2a', '#ff8a3a', '#c0201a'][i]); }
    for (const [a, b] of eyes) { put(a - 1, b, '#c01a14'); put(a - 2, b, '#5a0a0c'); }
    return (arr[f] = { c, p: P * cs });
  }


  // ---------------------------------------------------------------- 무기 텍스처 (오른쪽을 향하도록 그림, 손잡이 중심이 회전축)
  function makeBlade(o) {
    const [c, g] = mkCanvas(o.len + 2, o.wide + 6);
    const cy = Math.floor((o.wide + 6) / 2);
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // 손잡이
    px(0, cy - 2, 3, 4, o.gold); px(3, cy - 1, o.grip, 3, o.handle); px(3, cy - 1, o.grip, 1, '#7a5034');
    const gx = 3 + o.grip;
    px(gx - 1, cy - Math.floor(o.wide / 2) - 3, 3, o.wide + 6, '#0b0a0e');
    px(gx, cy - Math.floor(o.wide / 2) - 2, 1, o.wide + 4, o.gold);
    // 칼날
    const bx = gx + 2, blen = o.len - bx;
    for (let x = 0; x < blen; x++) {
      const tip = x > blen - o.tip ? (blen - x) / o.tip : 1;
      const hw = Math.max(1, Math.round((o.wide / 2) * (o.cleaver ? 1 : tip)));
      const top = cy - hw, bot = cy + hw;
      px(bx + x, top - 1, 1, bot - top + 2, '#0b0a0e');
      px(bx + x, top, 1, bot - top, o.mid);
      px(bx + x, top, 1, 1, o.edge);
      px(bx + x, bot - 1, 1, 1, o.dark);
      if (!o.cleaver && x < blen - o.tip) px(bx + x, cy, 1, 1, o.dark);
      if (o.rune && x > 6 && x < blen - o.tip - 4 && x % 7 === 0) px(bx + x, cy - 1, 2, 2, o.rune);
      if (o.rust && Math.random() < 0.12) px(bx + x, randi(top, bot - 1), 1, 1, o.rust);
    }
    if (o.post) o.post(px, cy, gx, bx, blen);
    return { c, pivotX: 3 + Math.floor(o.grip / 2), pivotY: cy, reach: o.len - 3 - Math.floor(o.grip / 2) };
  }

  const BLADES = {
    great: makeBlade({ len: 58, wide: 8, grip: 9, tip: 7, handle: '#4a2f1d', gold: '#c9a24a', mid: '#b9bfca', edge: '#f4f6fa', dark: '#6b7280' }),
    boss: cellBlade({ len: 92, wide: 13, grip: 14, tip: 10, handle: '#241a22', gold: '#5c1a70', mid: '#3c3846', edge: '#8a8199', dark: '#17151c', rune: '#b45cff' }),
    cleaver: cellBlade({ len: 36, wide: 14, grip: 10, tip: 3, cleaver: true, handle: '#3b2416', gold: '#2a2a2a', mid: '#8d9097', edge: '#c8cbd0', dark: '#4d4f55', rust: '#6e2a24' }),
    ghost: cellBlade({ len: 34, wide: 5, grip: 6, tip: 5, handle: '#3f5f8a', gold: '#9cc1ea', mid: '#9cc1ea', edge: '#e4f2ff', dark: '#5f86b8' }),
    // v0.95 기사단 무기
    squire: cellBlade({ len: 30, wide: 5, grip: 6, tip: 5, handle: '#3b2416', gold: '#8a7040', mid: '#8a909c', edge: '#c8ccd4', dark: '#4a4e58' }),
    // 참수 도끼: 긴 자루 끝에 초승달 날(위쪽), 뒤로 뻗은 가시, 녹·핏자국
    // v1.38 참수 도끼 다시 그림: 가죽 감은 긴 자루(금빛 끝마개) · 쇠 소켓과 리벳 · 넓은 반달 날(위) + 손잡이 쪽으로 처진 수염 날 · 반대편 등날 · 아래 쇠 가시 · 녹과 핏자국
    headsman: (() => { const A = ["......................wwwwwwd.....", "...................wwwmmmmmMd.....", ".................wwmmmmmmmmMd.....", "................wmmmmmmxmmmMd.....", "...............wmmmmmmmmmmmMd.....", "...............wmmmmmmmmrmMMd.....", "................wmmmmmmmrrMMd.....", ".................wwmmmmmmmMMd.....", "...................wwMmmmMMMd.....", ".....................wMMMMMd......", "......................dMMMdd......", "......................dWddWd......", "......................dddddd......", "gGhhhhbhhhhbhhhhbhhhhhddddddhh....", "gGHHHHbHHHHbHHHHbHHHHHddddddHH....", "......................dWddWd......", "......................dddddd......", ".......................dddd.......", "........................dd........"]; return cellWeapon(34, 19, 4, 13, { k: '#0b0a0e', h: '#6a4428', H: '#3a2414', b: '#24160c', m: '#8a8e96', M: '#6a6e76', w: '#e0e4ea', d: '#3d3f45', x: '#6a2a1a', r: '#8a1418', W: '#c8ccd4', G: '#8a6a30', g: '#c8a050' }, put => A.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') put(x, y, c); }))); })(),
    dagger: makeBlade({ len: 26, wide: 5, grip: 6, tip: 6, handle: '#3b2416', gold: '#8a8a8a', mid: '#c8ccd4', edge: '#ffffff', dark: '#6b7280' }),
    daggerG: makeBlade({ len: 26, wide: 5, grip: 6, tip: 6, handle: '#1f4a34', gold: '#9ff0c8', mid: '#8ff0c0', edge: '#ffffff', dark: '#3aa070' }),
    holy: makeBlade({ len: 58, wide: 8, grip: 9, tip: 7, handle: '#8a6a20', gold: '#fff0b0', mid: '#ffd34d', edge: '#fffbe6', dark: '#c9952a' }),
  };

  // 몬스터 칼도 캐릭터 무기와 같은 2px 칸 회전(rotW)으로 (v0.57)
  function cellBlade(o) {
    const L = Math.round(o.len / 2), wd = Math.max(2, Math.round(o.wide / 2)), gp = Math.max(2, Math.round(o.grip / 2)), tp = Math.max(1, Math.round(o.tip / 2));
    const h = wd + 6, py = Math.floor(h / 2), pal = { k: '#0b0a0e', h: o.handle, G: o.gold, m: o.mid, w: o.edge, d: o.dark, u: o.rune || o.dark, x: o.rust || o.dark };
    return cellWeapon(L + 2, h, 2, py, pal, put => {
      for (let x = 0; x < gp; x++) put(x, py, 'h');
      for (let y = -Math.ceil(wd / 2) - 1; y <= Math.ceil(wd / 2) + 1; y++) put(gp, py + y, 'G');
      const top = py - Math.floor(wd / 2), x0 = gp + 1;
      for (let x = x0; x < L + 1; x++) {
        const t = (x - x0) / Math.max(1, L - x0), cut = o.cleaver ? 0 : Math.max(0, Math.round((x - (L + 1 - tp)) * wd / tp / 1.6));
        for (let r = 0; r < wd; r++) {
          if (r < cut) continue;
          const c = r === 0 + cut ? 'w' : r === wd - 1 ? 'd' : (o.rune && r === Math.floor(wd / 2) && x % 3 === 0) ? 'u' : 'm';
          put(x, top + r, o.cleaver && (x * 7 + r * 3) % 11 === 0 && r > 0 ? 'x' : c);
        }
      }
      if (o.cleaver) for (let r = 0; r < wd; r++) put(L + 1, top + r, r === 0 ? 'w' : 'd');
    });
  }

  function mkTool(w, h, draw, pivotX, pivotY, reach) { const [c, g] = mkCanvas(w, h); draw((x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }); return { c, pivotX, pivotY, reach }; }

  const maceTool = (head, hi, lo, grip) => mkTool(32, 14, px => {
    px(0, 5, 20, 4, '#0b0a0e'); px(1, 6, 19, 2, '#6b4a2a'); px(1, 6, 4, 2, grip); px(16, 5, 3, 4, grip);
    px(19, 1, 12, 12, '#0b0a0e'); px(20, 2, 10, 10, head); px(20, 2, 10, 2, hi); px(20, 10, 10, 2, lo);
    px(22, 0, 2, 14, '#0b0a0e'); px(27, 0, 2, 14, '#0b0a0e'); px(22, 1, 2, 12, hi); px(27, 1, 2, 12, hi); px(30, 5, 2, 4, hi);
  }, 4, 7, 30);

  const TOOLS = {
    staff: mkTool(44, 12, px => {
      px(0, 5, 34, 3, '#0b0a0e'); px(1, 6, 33, 1, '#6b4a2a');
      for (let x = 5; x < 32; x += 8) px(x, 5, 2, 3, '#c9a24a');
      px(33, 2, 3, 9, '#0b0a0e'); px(34, 3, 1, 7, '#8a6236');
      px(36, 1, 8, 10, '#0b0a0e'); px(37, 2, 6, 8, '#5a2a8a'); px(38, 3, 4, 6, '#b070ff'); px(39, 4, 2, 2, '#f0d8ff');
    }, 10, 6, 40),
    mace: maceTool('#8d9097', '#e6e8ec', '#4d4f55', '#c9a24a'),
    maceH: maceTool('#ffd34d', '#fffbe6', '#c9952a', '#fff0b0'),
    musket: mkTool(50, 10, px => {
      px(0, 3, 12, 7, '#0b0a0e'); px(1, 4, 11, 5, '#6b4a2a'); px(1, 7, 11, 1, '#4a3020');
      px(11, 3, 20, 4, '#0b0a0e'); px(12, 4, 19, 2, '#7a5232');
      px(14, 2, 36, 3, '#0b0a0e'); px(15, 3, 35, 1, '#8d9097');
      px(20, 2, 2, 4, '#c9a24a'); px(32, 2, 2, 3, '#c9a24a'); px(47, 1, 1, 2, '#c9a24a');
      px(14, 1, 3, 2, '#3a3a40'); px(16, 6, 3, 3, '#0b0a0e');
    }, 12, 5, 48),
  };

  // ---------------------------------------------------------------- 무기 등급별 외형 (커먼 · 레어 · 유니크 · 레전더리)
  const TIER_OF = { common: 0, rare: 1, unique: 2, legend: 3, rby: 1 };

  const staffTool = o => mkTool(o.len + 4, 14, px => {
    const L = o.len, cy = 7;
    px(0, cy - 1, L - 10, 3, '#0b0a0e'); px(1, cy, L - 11, 1, o.wood); if (o.wood2) for (let x = 2; x < L - 12; x += 3) px(x, cy, 1, 1, o.wood2);
    if (o.band) for (let x = 5; x < L - 12; x += 8) px(x, cy - 1, 2, 3, o.band);
    const hx = L - 11;
    px(hx, cy - 4, 3, 9, '#0b0a0e'); px(hx + 1, cy - 3, 1, 7, o.band || o.wood);
    if (o.crescent) { px(hx + 2, cy - 6, 2, 3, '#0b0a0e'); px(hx + 2, cy + 4, 2, 3, '#0b0a0e'); px(hx + 3, cy - 5, 1, 2, o.crescent); px(hx + 3, cy + 4, 1, 2, o.crescent); }
    const r = o.orbR;
    px(hx + 3, cy - r - 1, r * 2 + 2, r * 2 + 3, '#0b0a0e'); px(hx + 4, cy - r, r * 2, r * 2 + 1, o.orb1); px(hx + 5, cy - r + 1, r * 2 - 2, r * 2 - 1, o.orb2); px(hx + 5, cy - r + 1, 2, 2, o.orb3);
    if (o.star) { const sx = hx + 4 + r; px(sx, cy - r - 4, 1, 3, o.star); px(sx, cy + r + 2, 1, 3, o.star); px(sx + r + 2, cy, 3, 1, o.star); }
  }, 10, 7, o.len - 2);

  const maceTier = (head, hi, lo, grip, post) => mkTool(36, 18, px => {
    const cy = 9;
    px(0, cy - 2, 20, 4, '#0b0a0e'); px(1, cy - 1, 19, 2, '#6b4a2a'); px(1, cy - 1, 4, 2, grip); px(16, cy - 2, 3, 4, grip);
    px(19, cy - 6, 12, 12, '#0b0a0e'); px(20, cy - 5, 10, 10, head); px(20, cy - 5, 10, 2, hi); px(20, cy + 3, 10, 2, lo);
    px(22, cy - 7, 2, 14, '#0b0a0e'); px(27, cy - 7, 2, 14, '#0b0a0e'); px(22, cy - 6, 2, 12, hi); px(27, cy - 6, 2, 12, hi); px(30, cy - 2, 2, 4, hi);
    if (post) post(px, cy);
  }, 4, 9, 30);

  const musketTier = o => mkTool(o.len, 12, px => {
    const L = o.len;
    px(0, 4, 12, 7, '#0b0a0e'); px(1, 5, 11, 5, o.stock); px(1, 8, 11, 1, o.stock2);
    px(11, 4, 20, 4, '#0b0a0e'); px(12, 5, 19, 2, o.stock);
    px(14, 3, L - 14, 3, '#0b0a0e'); px(15, 4, L - 15, 1, o.barrel);
    for (const x of o.bands) px(x, 3, 2, 4, o.band); px(L - 3, 2, 1, 2, o.band);
    px(14, 2, 3, 2, '#3a3a40'); px(16, 7, 3, 3, '#0b0a0e');
    if (o.post) o.post(px, L);
  }, 12, 6, o.len - 2);

  const WEAP = {
    knight: [
      makeBlade({ len: 54, wide: 8, grip: 9, tip: 7, handle: '#4a2f1d', gold: '#6a6a70', mid: '#9aa0a8', edge: '#d0d4da', dark: '#5a6068', rust: '#6e4a2a' }),
      makeBlade({ len: 58, wide: 8, grip: 9, tip: 7, handle: '#2a3448', gold: '#c0c8d8', mid: '#a8b8d0', edge: '#f0f8ff', dark: '#5a6a88', rune: '#4f8dff' }),
      makeBlade({ len: 62, wide: 9, grip: 10, tip: 8, handle: '#2a1a2a', gold: '#c9a24a', mid: '#4a3e5a', edge: '#d8b8ff', dark: '#241a30', rune: '#b05cff' }),
      makeBlade({ len: 66, wide: 10, grip: 10, tip: 9, handle: '#5a1a10', gold: '#ffe08a', mid: '#e8d090', edge: '#fffbe6', dark: '#a07820', rune: '#ff6a2a',
        post: (px, cy, gx) => { px(gx - 2, cy - 9, 2, 4, '#0b0a0e'); px(gx - 2, cy + 6, 2, 4, '#0b0a0e'); px(gx - 1, cy - 8, 1, 3, '#ffe08a'); px(gx - 1, cy + 6, 1, 3, '#ffe08a'); px(1, cy - 1, 2, 2, '#ff3020'); } }),
    ],
    ranger: [
      makeBlade({ len: 25, wide: 5, grip: 6, tip: 6, handle: '#3b2416', gold: '#6a6a70', mid: '#9aa0a8', edge: '#d8dce4', dark: '#5a6068', rust: '#6e4a2a' }),
      makeBlade({ len: 27, wide: 5, grip: 6, tip: 7, handle: '#2a3448', gold: '#c0c8d8', mid: '#b8c8e0', edge: '#ffffff', dark: '#5a6a88' }),
      makeBlade({ len: 29, wide: 6, grip: 6, tip: 8, handle: '#2a1a2a', gold: '#c9a24a', mid: '#5a3e6a', edge: '#e8c8ff', dark: '#2a1a3a', rune: '#b05cff' }),
      makeBlade({ len: 31, wide: 6, grip: 7, tip: 11, handle: '#3a0e10', gold: '#a3222a', mid: '#e8e0d0', edge: '#ffffff', dark: '#a89880', rune: '#ff3040' }),
    ],
    mage: [
      staffTool({ len: 40, wood: '#6b4a2a', orbR: 2, orb1: '#2a4a7a', orb2: '#5a8ac0', orb3: '#c0e0ff' }),
      staffTool({ len: 42, wood: '#6b4a2a', band: '#c0c8d8', orbR: 3, orb1: '#1a3a8a', orb2: '#4a80ff', orb3: '#e0f0ff' }),
      staffTool({ len: 44, wood: '#3a2430', wood2: '#5a3a4a', band: '#c9a24a', crescent: '#c9a24a', orbR: 3, orb1: '#5a2a8a', orb2: '#b070ff', orb3: '#f0d8ff' }),
      staffTool({ len: 48, wood: '#c9a24a', wood2: '#ffe08a', band: '#fff0b0', crescent: '#ffe08a', star: '#ffd080', orbR: 4, orb1: '#a0300e', orb2: '#ff9a3a', orb3: '#fff0b0' }),
    ],
    priest: [
      maceTier('#6a6e78', '#a8acb4', '#3a3e44', '#6a6a70'),
      maceTier('#8d9097', '#e6e8ec', '#4d4f55', '#c0c8d8', (px, cy) => { px(24, cy - 1, 2, 2, '#4f8dff'); }),
      maceTier('#4a3e5a', '#c8a8f0', '#241a30', '#c9a24a', (px, cy) => { px(31, cy - 4, 3, 2, '#0b0a0e'); px(31, cy + 2, 3, 2, '#0b0a0e'); px(32, cy - 4, 2, 1, '#c8a8f0'); px(32, cy + 3, 2, 1, '#c8a8f0'); px(24, cy - 1, 2, 2, '#b05cff'); }),
      maceTier('#ffd34d', '#fffbe6', '#c9952a', '#fff0b0', (px, cy) => { for (const [x, y] of [[33, cy - 1], [18, cy - 8], [18, cy + 7], [34, cy - 6], [34, cy + 5]]) px(x, y, 2, 2, '#fff4c0'); px(24, cy - 1, 2, 2, '#ff6a2a'); }),
    ],
    gunner: [
      musketTier({ len: 48, stock: '#6b4a2a', stock2: '#4a3020', barrel: '#8d9097', band: '#6a6a70', bands: [20, 32] }),
      musketTier({ len: 50, stock: '#7a5232', stock2: '#4a3020', barrel: '#a8acb4', band: '#c9a24a', bands: [20, 32, 42] }),
      musketTier({ len: 52, stock: '#2a1a2a', stock2: '#1a1018', barrel: '#5a5a68', band: '#c0c8d8', bands: [20, 32, 44], post: (px) => { px(2, 6, 9, 1, '#b05cff'); px(13, 5, 17, 1, '#b05cff'); } }),
      musketTier({ len: 56, stock: '#1a1418', stock2: '#0e0a0c', barrel: '#3a3e3a', band: '#d8d0b8', bands: [20, 34, 46], post: (px, L) => { px(15, 4, L - 16, 1, '#7aff9a'); px(4, 5, 3, 3, '#d8d0b8'); px(5, 6, 1, 1, '#0b0a0e'); px(L - 4, 1, 4, 1, '#d8d0b8'); } }),
    ],
  };


  // ================================================================ 칸 단위 무기 (v0.45)
  // 캐릭터와 같은 크기의 도트: 1칸 = 게임 2px. 회전도 칸 단위로 하고 외곽선을 다시 붙여, 어떤 각도에서도 계단형 도트가 유지된다
  const wMix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  function cellWeapon(w, h, px, py, pal, draw) {
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    const put = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) g[y][x] = c; };
    draw(put, g);
    let reach = 0; g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') reach = Math.max(reach, Math.hypot(x - px, y - py)); }));
    return { cells: g, w, h, px, py, pal, reach: Math.round(reach * 2), rot: {} };
  }

  const ROT_N = 96;

  const ROT_WARM = { b: null, i: 0 };

  function warmRot(b, per = 6) { // v2.19 무기를 바꾸면 96방향 회전 그림을 프레임당 몇 장씩 미리 만든다
    if (!b || !b.cells) return; if (ROT_WARM.b !== b) { ROT_WARM.b = b; ROT_WARM.i = 0; }
    for (let k = 0; k < per && ROT_WARM.i < ROT_N; k++, ROT_WARM.i++) rotW(b, (ROT_WARM.i + 0.01) / ROT_N * TAU);
  }

  function rotW(b, ang, sc = 1) { // v1.05: sc 배율도 칸 단위 (1/8 단위로 끊음)
    sc = Math.max(0.25, Math.round(sc * 8) / 8);
    const flip = Math.cos(ang) < 0, step = ((Math.round(ang / TAU * ROT_N) % ROT_N) + ROT_N) % ROT_N, key = step + (flip ? 'f' : '') + (sc !== 1 ? 's' + sc : '');
    if (b.rot[key]) return b.rot[key];
    const a = step / ROT_N * TAU, ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.hypot(b.w, b.h) * sc) + 2, N = R * 2 + 3, out = new Map();
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const lx = (x * ca + y * sa) / sc; let ly = (-x * sa + y * ca) / sc; if (flip) ly = -ly;
      const sx = Math.round(lx + b.px), sy = Math.round(ly + b.py);
      if (sx >= 0 && sx < b.w && sy >= 0 && sy < b.h && b.cells[sy][sx] !== '.') out.set(x + ',' + y, b.cells[sy][sx]);
    }
    const [c, g] = mkCanvas(N * 2, N * 2), o = R + 1;
    g.fillStyle = '#0b0a0e';
    for (const k of out.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!out.has((x + dx) + ',' + (y + dy))) g.fillRect((x + dx + o) * 2, (y + dy + o) * 2, 2, 2); }
    for (const [k, v] of out) { const [x, y] = k.split(',').map(Number); g.fillStyle = b.pal[v] || '#0b0a0e'; g.fillRect((x + o) * 2, (y + o) * 2, 2, 2); }
    return (b.rot[key] = { c, o: o * 2 + 1 });
  }

  // 기사 대검: 날 5칸 두께, 큰 가드와 보석
  const swordC = o => cellWeapon(31, 11, 3, 5, {
    G: o.gold, g: wMix(o.gold, '#ffffff', 0.45), r: o.gem || '#a3222a', h: o.handle, H: wMix(o.handle, '#c0a080', 0.35),
    m: o.mid, l: wMix(o.mid, o.edge, 0.55), w: o.edge, d: o.dark, D: wMix(o.mid, o.dark, 0.5), u: o.rune || o.dark, x: o.rust || o.dark,
  }, put => {
    const cy = 5, L = 22;
    put(0, cy, 'G'); put(1, cy, 'G'); put(0, cy - 1, 'G'); put(0, cy + 1, 'G');
    for (let x = 2; x < 6; x++) put(x, cy, x % 2 ? 'h' : 'H');
    for (let y = 1; y < 10; y++) put(6, y, 'G'); for (let y = 2; y < 9; y++) put(7, y, 'G');
    put(6, 1, 'g'); put(6, 9, 'g'); put(7, cy, 'r');
    if (o.spikes) { put(5, 0, 'G'); put(5, 10, 'G'); put(6, 0, 'g'); put(6, 10, 'g'); }
    for (let t = 0; t < L; t++) {
      const x = 8 + t, hw = t < L - 4 ? 2 : t < L - 1 ? 1 : 0;
      for (let y = cy - hw; y <= cy + hw; y++) put(x, y, y === cy - hw ? 'l' : (y === cy + hw && hw) ? 'd' : (y === cy && hw === 2 && t < L - 6) ? 'D' : 'm');
      if (t === L - 1) put(x, cy, 'w');
      if (t >= 10 && t < L - 1) put(x, t < L - 4 ? cy - 2 : cy - 1, 'w');
      if (o.rune && t > 2 && t < L - 7 && t % 4 === 1) put(x, cy, 'u');
      if (o.rust && [3, 9, 14].includes(t)) put(x, cy + 1, 'x');
    }
  });

  // 레인저 단검: 끝이 위로 휘는 날 (역수로 쥔다)
  const daggerC = o => cellWeapon(14, 7, 2, 4, {
    G: o.gold, h: o.handle, H: wMix(o.handle, '#c0a080', 0.35), m: o.mid, l: wMix(o.mid, o.edge, 0.55), w: o.edge, u: o.rune || o.edge,
  }, put => {
    const cy = 4, cv = [0, 0, 0, 1, 1, 2, 2, 3, 4];
    put(0, cy, 'G'); put(1, cy, 'h'); put(2, cy, 'H'); put(3, cy, 'h');
    for (let y = cy - 1; y <= cy + 1; y++) put(4, y, 'G');
    cv.forEach((c, t) => { const x = 5 + t, y = cy - c; if (t < cv.length - 2) { put(x, y, 'l'); put(x, y + 1, t < cv.length - 3 ? 'm' : 'w'); } else put(x, y, 'w'); });
    put(7, cy + 1, 'w'); put(8, cy, 'w');
    if (o.rune) put(6, cy, 'u');
  });

  // 마법사 지팡이: 띠를 두른 자루 + 보주 (등급이 오르면 초승달 뿔, 별빛)
  const staffC = o => cellWeapon(25, 11, 5, 5, {
    h: o.wood, H: o.wood2 || wMix(o.wood, '#000000', 0.25), G: o.band || wMix(o.wood, '#000000', 0.4), C: o.band || '#8a6236',
    o: o.orb1, O: o.orb2, W: o.orb3, c: o.crescent || o.band || '#c9a24a', s: o.star || '#ffffff',
  }, put => {
    const cy = 5;
    for (let x = 0; x < 17; x++) put(x, cy, x % 4 === 0 ? 'G' : (o.wood2 && x % 2) ? 'H' : 'h');
    for (let y = cy - 2; y <= cy + 2; y++) put(17, y, 'C');
    const r = o.orbR, ox = 19 + (r > 2 ? 1 : 0);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.6) put(ox + x, cy + y, x + y < -r * 0.6 ? 'W' : x + y < 0.5 ? 'O' : 'o');
    if (o.crescent) { put(18, cy - r - 1, 'c'); put(19, cy - r - 2, 'c'); put(18, cy + r + 1, 'c'); put(19, cy + r + 2, 'c'); }
    if (o.star) { put(ox + r + 2, cy, 's'); put(ox, cy - r - 2, 's'); put(ox, cy + r + 2, 's'); }
  });

  // 사제 메이스: 자루 + 날개(플랜지) 달린 머리
  const maceC = o => cellWeapon(18, 9, 2, 4, {
    G: o.grip, h: '#6b4a2a', m: o.head, l: o.hi, d: o.lo, u: o.gem || o.hi, s: o.spike || o.hi,
  }, put => {
    const cy = 4;
    put(0, cy, 'G'); for (let x = 1; x < 10; x++) put(x, cy, x === 1 || x === 8 ? 'G' : 'h');
    for (let x = 10; x < 15; x++) for (let y = cy - 2; y <= cy + 2; y++) put(x, y, y === cy - 2 ? 'l' : y === cy + 2 ? 'd' : 'm');
    for (let y = cy - 3; y <= cy + 3; y++) { put(11, y, 'l'); put(13, y, 'l'); }
    put(15, cy, 'l');
    if (o.gem) put(12, cy, 'u');
    if (o.spike) { put(12, cy - 4, 's'); put(12, cy + 4, 's'); put(16, cy, 's'); }
  });

  // 거너 머스킷: 넓은 개머리판 + 긴 총신 + 띠
  const musketC = o => cellWeapon(27, 6, 6, 3, {
    s: o.stock, S: o.stock2, b: o.barrel, B: o.band, k: '#3a3a40', u: o.rune || o.band,
  }, put => {
    const cy = 3, L = o.len;
    for (let x = 0; x < 6; x++) { put(x, cy - 1, 's'); put(x, cy, 's'); put(x, cy + 1, 'S'); }
    for (let x = 6; x < 11; x++) put(x, cy, 's');
    for (let x = 7; x < L; x++) put(x, cy - 1, 'b');
    for (const x of o.bands) put(x, cy - 1, 'B'); put(L - 1, cy - 2, 'B');
    put(8, cy + 1, 'k'); put(7, cy - 2, 'k');
    if (o.rune) for (let x = 1; x < 5; x++) put(x, cy, 'u');
  });

  WEAP.knight = [
    swordC({ handle: '#4a2f1d', gold: '#6a6a70', mid: '#9aa0a8', edge: '#d0d4da', dark: '#5a6068', rust: '#6e4a2a', gem: '#5a6068' }),
    swordC({ handle: '#2a3448', gold: '#c0c8d8', mid: '#a8b8d0', edge: '#f0f8ff', dark: '#5a6a88', rune: '#4f8dff', gem: '#4f8dff' }),
    swordC({ handle: '#2a1a2a', gold: '#c9a24a', mid: '#4a3e5a', edge: '#d8b8ff', dark: '#241a30', rune: '#b05cff', gem: '#b05cff' }),
    swordC({ handle: '#5a1a10', gold: '#ffe08a', mid: '#e8d090', edge: '#fffbe6', dark: '#a07820', rune: '#ff6a2a', gem: '#ff3020', spikes: true }),
  ];

  WEAP.ranger = [
    daggerC({ handle: '#3b2416', gold: '#6a6a70', mid: '#9aa0a8', edge: '#d8dce4' }),
    daggerC({ handle: '#2a3448', gold: '#c0c8d8', mid: '#b8c8e0', edge: '#ffffff', rune: '#4f8dff' }),
    daggerC({ handle: '#2a1a2a', gold: '#c9a24a', mid: '#5a3e6a', edge: '#e8c8ff', rune: '#b05cff' }),
    daggerC({ handle: '#3a0e10', gold: '#a3222a', mid: '#e8e0d0', edge: '#ffffff', rune: '#ff3040' }),
  ];

  WEAP.mage = [
    staffC({ wood: '#6b4a2a', orbR: 2, orb1: '#2a4a7a', orb2: '#5a8ac0', orb3: '#c0e0ff' }),
    staffC({ wood: '#6b4a2a', band: '#c0c8d8', orbR: 2, orb1: '#1a3a8a', orb2: '#4a80ff', orb3: '#e0f0ff' }),
    staffC({ wood: '#3a2430', wood2: '#5a3a4a', band: '#c9a24a', crescent: '#c9a24a', orbR: 2, orb1: '#5a2a8a', orb2: '#b070ff', orb3: '#f0d8ff' }),
    staffC({ wood: '#c9a24a', wood2: '#ffe08a', band: '#fff0b0', crescent: '#ffe08a', star: '#ffd080', orbR: 3, orb1: '#a0300e', orb2: '#ff9a3a', orb3: '#fff0b0' }),
  ];

  WEAP.priest = [
    maceC({ head: '#6a6e78', hi: '#a8acb4', lo: '#3a3e44', grip: '#6a6a70' }),
    maceC({ head: '#8d9097', hi: '#e6e8ec', lo: '#4d4f55', grip: '#c0c8d8', gem: '#4f8dff' }),
    maceC({ head: '#4a3e5a', hi: '#c8a8f0', lo: '#241a30', grip: '#c9a24a', gem: '#b05cff', spike: '#c8a8f0' }),
    maceC({ head: '#ffd34d', hi: '#fffbe6', lo: '#c9952a', grip: '#fff0b0', gem: '#ff6a2a', spike: '#fff4c0' }),
  ];

  WEAP.gunner = [
    musketC({ len: 24, stock: '#6b4a2a', stock2: '#4a3020', barrel: '#8d9097', band: '#6a6a70', bands: [10, 16] }),
    musketC({ len: 25, stock: '#7a5232', stock2: '#4a3020', barrel: '#a8acb4', band: '#c9a24a', bands: [10, 16, 21] }),
    musketC({ len: 26, stock: '#2a1a2a', stock2: '#1a1018', barrel: '#5a5a68', band: '#c0c8d8', bands: [10, 16, 22], rune: '#b05cff' }),
    musketC({ len: 27, stock: '#1a1418', stock2: '#0e0a0c', barrel: '#3a3e3a', band: '#d8d0b8', bands: [10, 17, 23], rune: '#7aff9a' }),
  ];

  BLADES.great = swordC({ handle: '#4a2f1d', gold: '#c9a24a', mid: '#b9bfca', edge: '#f4f6fa', dark: '#6b7280' });

  BLADES.holy = swordC({ handle: '#8a6a20', gold: '#fff0b0', mid: '#ffd34d', edge: '#fffbe6', dark: '#c9952a', gem: '#ffffff', spikes: true });

  BLADES.dagger = daggerC({ handle: '#3b2416', gold: '#8a8a8a', mid: '#c8ccd4', edge: '#ffffff' });

  BLADES.daggerG = daggerC({ handle: '#1f4a34', gold: '#9ff0c8', mid: '#8ff0c0', edge: '#ffffff' });

  TOOLS.staff = WEAP.mage[2];

  TOOLS.mace = WEAP.priest[1];

  TOOLS.maceH = maceC({ head: '#ffd34d', hi: '#fffbe6', lo: '#c9952a', grip: '#fff0b0', gem: '#ffffff' });

  TOOLS.musket = WEAP.gunner[1];
