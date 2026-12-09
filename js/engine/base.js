'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/base.js — v4.26 코드 재분류 (옛 core.js, world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';


'use strict';

// 잿빛 왕관 원정대 — 01_core.js : 기본: 화면·캔버스 상수, 디더·도트 규칙, 저장, 사운드, 도트 스프라이트

  // (원본 머리말) 잿빛 왕관 원정대 — 오프라인 솔로 프로토타입 v0.2
  // 의존성 없음. index.html을 브라우저로 열면 실행된다.

  const VW = 768, VH = 432;
          // 화면(캔버스) 크기
  const W = 1700, H = 960;
           // 바닥 캔버스 크기 — 방마다 전투장(A) 크기가 다르고 가장 큰 방이 들어가게 잡는다
  const cv = document.getElementById('game');

  cv.width = VW;
 cv.height = VH;

  const cam = { x: 0, y: 0 };

  let ctx = cv.getContext('2d');
 // v1.05: 시체를 따로 그릴 때 잠깐 바꿔 끼우려고 let
  ctx.imageSmoothingEnabled = false;

  const A = { x0: 136, y0: 100, x1: 1136, y1: 640 };
 // 바깥 벽 두께는 카메라가 맵 끝에 붙어도 UI 뒤로 들어가지 않을 만큼 // 플레이 영역
  let CX = (A.x0 + A.x1) / 2, CY = (A.y0 + A.y1) / 2;
 // 방에 들어갈 때마다 setArena가 바꾼다
  const DEG = Math.PI / 180, TAU = Math.PI * 2;


  // ---------------------------------------------------------------- utils
  const rand = (a, b) => a + Math.random() * (b - a);

  const randi = (a, b) => Math.floor(rand(a, b + 1));

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

  const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  const lerpAng = (a, b, k) => a + angDiff(b, a) * clamp(k, 0, 1);

  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

  const $ = id => document.getElementById(id);

  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };

  // v4.11 바닥 그리기 가속: 2px 칸을 fillRect로 하나씩 찍던 것을 버퍼에 모아 한 번에 그림. 다른 그리기(drawImage 등)나 반투명 · 변형이 끼면 그 직전에 먼저 그려 순서를 지킴
  const PXB_COL = new Map();
 let PXB_CTX = null;

  const pxbCol = c => { let v = PXB_COL.get(c); if (v !== undefined) return v; if (!PXB_CTX) PXB_CTX = document.createElement('canvas').getContext('2d'); PXB_CTX.fillStyle = '#000000'; PXB_CTX.fillStyle = c; const s = PXB_CTX.fillStyle;
    v = typeof s === 'string' && s.length === 7 && s[0] === '#' ? (0xff000000 | (parseInt(s.slice(5, 7), 16) << 16) | (parseInt(s.slice(3, 5), 16) << 8) | parseInt(s.slice(1, 3), 16)) >>> 0 : null; PXB_COL.set(c, v); return v; };

  function pxBatch(g) {
    if (window.PXB_OFF || !g || !g.canvas) return g;
    const cw = g.canvas.width >> 1, ch = g.canvas.height >> 1; let im = null, u = null, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, lay = null, lg = null, ident = null, fill = g.fillStyle, plain = null;
    const isIdent = () => { if (ident === null) { const m = g.getTransform(); ident = m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 && m.e === 0 && m.f === 0; } return ident; };
    const isPlain = () => { if (plain === null) plain = g.globalAlpha === 1 && g.globalCompositeOperation === 'source-over'; return plain; };
    const flush = () => { if (x1 < 0) return; syncFill(); const w = x1 - x0 + 1, h = y1 - y0 + 1; if (!lay) { [lay, lg] = mkCanvas(cw, ch); }
      lg.putImageData(im, 0, 0, x0, y0, w, h); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.drawImage(lay, x0, y0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); g.restore();
      lg.clearRect(x0, y0, w, h); for (let j = y0; j <= y1; j++) u.fill(0, j * cw + x0, j * cw + x1 + 1); x0 = y0 = 1e9; x1 = y1 = -1; };
    const put = (x, y, v) => { const i = x >> 1, j = y >> 1; if (i < 0 || j < 0 || i >= cw || j >= ch) return; if (!im) { im = new ImageData(cw, ch); u = new Uint32Array(im.data.buffer); } u[j * cw + i] = v; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; };
    let fd = false; const syncFill = () => { if (fd) { g.fillStyle = fill; fd = false; } };
    const rectB = (x, y, w, h, v) => { let i0 = Math.max(0, x >> 1), j0 = Math.max(0, y >> 1), i1 = Math.min(cw, (x + w) >> 1), j1 = Math.min(ch, (y + h) >> 1); if (i1 <= i0 || j1 <= j0) return; if (!im) { im = new ImageData(cw, ch); u = new Uint32Array(im.data.buffer); } for (let j = j0; j < j1; j++) u.fill(v, j * cw + i0, j * cw + i1); if (i0 < x0) x0 = i0; if (i1 - 1 > x1) x1 = i1 - 1; if (j0 < y0) y0 = j0; if (j1 - 1 > y1) y1 = j1 - 1; };
    const fr = (x, y, w, h) => { if (w > 0 && h > 0 && !(x & 1) && !(y & 1) && !(w & 1) && !(h & 1) && isIdent() && isPlain()) { const v = pxbCol(fill); if (v !== null) { if (w === 2 && h === 2) put(x, y, v); else rectB(x, y, w, h, v); return; } } flush(); syncFill(); g.fillRect(x, y, w, h); };
    const P = new Proxy(g, {
      get(t, k) { if (k === 'fillRect') return fr; if (k === '__flush') return () => { flush(); syncFill(); }; if (k === 'fillStyle') return fill; const v = t[k]; if (typeof v === 'function') return (...a) => { flush(); syncFill(); if (k === 'save' || k === 'restore' || k === 'translate' || k === 'scale' || k === 'rotate' || k === 'setTransform' || k === 'transform' || k === 'resetTransform') { ident = null; plain = null; } return v.apply(t, a); }; return v; },
      set(t, k, v) { if (k === 'fillStyle') { fill = v; fd = true; return true; } if (t[k] === v) return true; flush(); syncFill(); t[k] = v; if (k === 'globalAlpha' || k === 'globalCompositeOperation') plain = null; return true; } });
    return P;
  }


  // 칸(2px) 단위로 넓은 바닥을 칠할 때: 칸마다 fillRect 하지 않고 반 해상도 픽셀 버퍼에 모았다가 한 번에 2배로 찍는다 (방에 들어갈 때 끊김 줄이기)
  const CELL_RGBA = new Map();

  function cellLayer(x0, y0, x1, y1) {
    x0 &= ~1; y0 &= ~1; const w = Math.max(1, Math.ceil((x1 - x0) / 2)), h = Math.max(1, Math.ceil((y1 - y0) / 2)), [c, cg] = mkCanvas(w, h), im = cg.createImageData(w, h), u = new Uint32Array(im.data.buffer);
    return { set(x, y, hex) { const i = (x - x0) >> 1, j = (y - y0) >> 1; if (i < 0 || j < 0 || i >= w || j >= h) return; let v = CELL_RGBA.get(hex); if (v === undefined) { v = (0xff000000 | (parseInt(hex.slice(5, 7), 16) << 16) | (parseInt(hex.slice(3, 5), 16) << 8) | parseInt(hex.slice(1, 3), 16)) >>> 0; CELL_RGBA.set(hex, v); } u[j * w + i] = v; },
      flush(g) { cg.putImageData(im, 0, 0); const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w, h, x0, y0, w * 2, h * 2); g.imageSmoothingEnabled = sm; } };
  }

  // ================================================================ v1.79 반투명·그라데이션을 도트 디더로 (화면 캔버스 ctx 전용)
  // 1) 반투명 칠하기(fillRect·fill·stroke): globalAlpha × 색 알파를 16단계로 끊어, 4×4 바이어 무늬(2px 칸)로 불투명 칸만 칠함
  // 2) 반투명 그림(drawImage, 사라지는 적·시체·잔상·이펙트): 같은 무늬로 칸을 지워 '흩어지는 점'처럼 사라짐
  // 3) 그라데이션: dRadial/dLinear가 칸마다 색·알파를 계산해 디더 무늬(CanvasPattern)를 만들어 줌 (화면 테두리·광채·빛줄기·바닥 굽기)
  // 무늬는 8px(=4칸) 격자로 월드에 고정. DITHER_ON = false면 예전 그대로
  let DITHER_ON = true;

  let DLV = 4;
 // v1.80 반투명 알파 단계 수 — 0%·25%·50%·75%·100% 중 이웃한 두 단계 사이만 점으로 섞음 (예전: 0%와 100%를 섞어 망점이 셌음)
  const dBandQ = (s, t, W = 0.4) => { const b = Math.floor(s), r = s - b, lo = 0.5 - W / 2; return r < lo ? b : r > lo + W ? b + 1 : b + ((r - lo) / W > t ? 1 : 0); };

  const DBAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const DMASK = [], DCOLP = new Map(), DRGBA = new Map();

  const dAnchor = () => { const cx = CAMX, cy = CAMY; return [((-cx % 8) + 8) % 8, ((-cy % 8) + 8) % 8]; };

  function dMaskTile(lv) { // lv 1..15: 바이어 값 < lv인 칸만 불투명한 8×8 타일
    if (DMASK[lv]) return DMASK[lv];
    const [c, g] = mkCanvas(8, 8); g.fillStyle = '#fff';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (DBAY[y * 4 + x] < lv) g.fillRect(x * 2, y * 2, 2, 2);
    return (DMASK[lv] = c);
  }

  function dParse(s) { // 'rgba(r, g, b, a)' · '#rrggbb' → [hex, alpha]
    let v = DRGBA.get(s); if (v) return v;
    if (s.charCodeAt(0) === 114) { const m = s.match(/[\d.]+/g); const h = '#' + [0, 1, 2].map(i => (+m[i]).toString(16).padStart(2, '0')).join(''); v = [h, m.length > 3 ? +m[3] : 1]; }
    else v = [s, 1];
    if (DRGBA.size > 2000) DRGBA.clear();
    DRGBA.set(s, v); return v;
  }

  function dColPat(g, hex, lv) {
    const k = hex + lv; let p = DCOLP.get(k);
    if (!p) { const [c, cg] = mkCanvas(8, 8); cg.drawImage(dMaskTile(lv), 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = hex; cg.fillRect(0, 0, 8, 8); p = g.createPattern(c, 'repeat'); if (DCOLP.size > 4000) DCOLP.clear(); DCOLP.set(k, p); }
    return p;
  }

  const _P2D = CanvasRenderingContext2D.prototype, _fillRect = _P2D.fillRect, _fill = _P2D.fill, _stroke = _P2D.stroke, _drawImage = _P2D.drawImage;

  // fillStyle/strokeStyle를 읽으면(게터) 매번 색 문자열을 새로 만들어 느려서, 넣을 때 원본을 기억해 둔다 (save/restore도 따라감)
  const DSTY = { f: '#000', s: '#000', stack: [] };

  { const pf = Object.getOwnPropertyDescriptor(_P2D, 'fillStyle'), ps = Object.getOwnPropertyDescriptor(_P2D, 'strokeStyle'), _save = _P2D.save, _restore = _P2D.restore;
    Object.defineProperty(ctx, 'fillStyle', { get() { return pf.get.call(this); }, set(v) { DSTY.f = v; pf.set.call(this, v); }, configurable: true });
    Object.defineProperty(ctx, 'strokeStyle', { get() { return ps.get.call(this); }, set(v) { DSTY.s = v; ps.set.call(this, v); }, configurable: true });
    ctx.save = function () { DSTY.stack.push(DSTY.f, DSTY.s); return _save.call(this); };
    ctx.restore = function () { if (DSTY.stack.length) { DSTY.s = DSTY.stack.pop(); DSTY.f = DSTY.stack.pop(); } return _restore.call(this); }; }

  function dStyleCall(ctx2, orig, args, prop) {
    if (!DITHER_ON) return orig.apply(ctx2, args);
    const ga = ctx2.globalAlpha, st = prop === 'fillStyle' ? DSTY.f : DSTY.s;
    if (typeof st !== 'string') return orig.apply(ctx2, args);
    let hex = st, ca = 1;
    if (st.charCodeAt(0) === 114 && st.charCodeAt(3) === 97) { const v = dParse(st); hex = v[0]; ca = v[1]; } // 'rgba('
    const ea = ga * ca;
    if (ea >= 0.999) return orig.apply(ctx2, args);
    const sK = ea * DLV, bi = Math.floor(sK), base = bi / DLV, up = (bi + 1) / DLV, lv = Math.round((sK - bi) * 16); // base 단계 + 위 단계로 올릴 칸 비율(lv/16)
    const pd = prop === 'fillStyle' ? Object.getOwnPropertyDescriptor(_P2D, 'fillStyle') : Object.getOwnPropertyDescriptor(_P2D, 'strokeStyle');
    if (orig === _fillRect && args[2] <= 2 && args[3] <= 2) { // 한 칸짜리(불티·재·빛기둥 칸): 그 칸의 바이어 값으로 두 단계 중 하나
      const a = DBAY[((args[1] >> 1) & 3) * 4 + ((args[0] >> 1) & 3)] < lv ? up : base; if (a <= 0) return;
      ctx2.globalAlpha = Math.min(1, a); pd.set.call(ctx2, hex); orig.apply(ctx2, args); ctx2.globalAlpha = ga; pd.set.call(ctx2, st); return;
    }
    pd.set.call(ctx2, hex);
    if (base > 0) { ctx2.globalAlpha = base; orig.apply(ctx2, args); }
    if (lv > 0) { ctx2.globalAlpha = Math.min(1, up) - base; pd.set.call(ctx2, lv >= 16 ? hex : dColPat(ctx2, hex, lv)); orig.apply(ctx2, args); }
    ctx2.globalAlpha = ga; pd.set.call(ctx2, st);
  }

  let DSC = null;
 const DMIMG = new WeakMap();

  function dDrawImage(ctx2, args) {
    const ga = ctx2.globalAlpha;
    if (!DITHER_ON || ga >= 0.999) return _drawImage.apply(ctx2, args);
    const sK = ga * DLV, bi = Math.floor(sK), base = bi / DLV, step = 1 / DLV, lv = Math.round((sK - bi) * 16);
    if (base > 0) { ctx2.globalAlpha = base; _drawImage.apply(ctx2, args); ctx2.globalAlpha = ga; } // 아래 단계는 그냥 반투명으로
    if (lv <= 0) return;
    { const img0 = args[0], iw = img0.width, ih = img0.height; // 작은 그림은 그림 자체에 무늬를 입힌 사본을 캐시해서 바로 그림 (스프라이트는 이미 2px 칸)
      if (iw * ih <= 160000 && (img0 instanceof HTMLCanvasElement || img0 instanceof HTMLImageElement)) {
        let mp = DMIMG.get(img0); if (!mp) { mp = new Map(); DMIMG.set(img0, mp); }
        let mc = mp.get(lv);
        if (!mc) { const [c2, g2] = mkCanvas(iw, ih); _drawImage.call(g2, img0, 0, 0); g2.globalCompositeOperation = 'destination-in'; g2.fillStyle = g2.createPattern(dMaskTile(lv), 'repeat'); _fillRect.call(g2, 0, 0, iw, ih); mc = c2; mp.set(lv, mc); }
        const a2 = args.slice(); a2[0] = mc; const pa = ctx2.globalAlpha; ctx2.globalAlpha = step; _drawImage.apply(ctx2, a2); ctx2.globalAlpha = pa; return;
      } }
    const img = args[0]; let dx, dy, dw, dh;
    if (args.length === 3) { dx = args[1]; dy = args[2]; dw = img.width; dh = img.height; } else if (args.length === 5) { dx = args[1]; dy = args[2]; dw = args[3]; dh = args[4]; } else { dx = args[5]; dy = args[6]; dw = args[7]; dh = args[8]; }
    const m = ctx2.getTransform(), xs = [], ys = [];
    for (const [px, py] of [[dx, dy], [dx + dw, dy], [dx, dy + dh], [dx + dw, dy + dh]]) { xs.push(m.a * px + m.c * py + m.e); ys.push(m.b * px + m.d * py + m.f); }
    const Wc = ctx2.canvas.width, Hc = ctx2.canvas.height;
    const bx0 = Math.max(0, Math.floor(Math.min(...xs))), by0 = Math.max(0, Math.floor(Math.min(...ys))), bx1 = Math.min(Wc, Math.ceil(Math.max(...xs))), by1 = Math.min(Hc, Math.ceil(Math.max(...ys)));
    const w = bx1 - bx0, h = by1 - by0; if (w <= 0 || h <= 0) return;
    if (!DSC) { const [c, g] = mkCanvas(VW, VH); DSC = { c, g }; }
    const g = DSC.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
    g.setTransform(m.a, m.b, m.c, m.d, m.e - bx0, m.f - by0); g.filter = ctx2.filter || 'none'; g.imageSmoothingEnabled = false;
    _drawImage.apply(g, args);
    g.filter = 'none'; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
    const [ax, ay] = dAnchor(), pat = g.createPattern(dMaskTile(lv), 'repeat'); pat.setTransform(new DOMMatrix([1, 0, 0, 1, ax - bx0, ay - by0]));
    g.fillStyle = pat; _fillRect.call(g, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
    ctx2.save(); ctx2.setTransform(1, 0, 0, 1, 0, 0); ctx2.globalAlpha = step; ctx2.filter = 'none';
    _drawImage.call(ctx2, DSC.c, 0, 0, w, h, bx0, by0, w, h); ctx2.restore();
  }

  ctx.fillRect = function (...a) { return dStyleCall(this, _fillRect, a, 'fillStyle'); };

  ctx.fill = function (...a) { return dStyleCall(this, _fill, a, 'fillStyle'); };

  ctx.stroke = function (...a) { return dStyleCall(this, _stroke, a, 'strokeStyle'); };

  ctx.drawImage = function (...a) { return dDrawImage(this, a); };

  // ================================================================ v1.85 도트 규칙 강제 (화면 캔버스 ctx 한정)
  // 1) 사각형·그림: 화면 좌표가 2px 칸 격자에 맞도록 (홀수·소수 좌표 → 가까운 짝수, 1px 두께 → 한 칸)
  // 2) 곡선·선(경로 fill/stroke): 안티에일리어싱 없이 '칸 가운데가 모양 안에 드는 칸'만 사각형으로 칠함
  //    (그림자·휘두르기 궤적·타격 이펙트·공격 예고 등). 회전된 좌표계에서 칠할 때만 예전 방식으로
  let PX_STRICT = true;

  const PXM = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, st: [] };

  {
    const M = PXM, wrap = (name, fn) => { const o = ctx[name]; ctx[name] = function (...a) { fn(...a); return o.apply(this, a); }; };
    wrap('save', () => M.st.push(M.a, M.b, M.c, M.d, M.e, M.f));
    wrap('restore', () => { if (M.st.length >= 6) { M.f = M.st.pop(); M.e = M.st.pop(); M.d = M.st.pop(); M.c = M.st.pop(); M.b = M.st.pop(); M.a = M.st.pop(); } });
    wrap('translate', (x, y) => { M.e += M.a * x + M.c * y; M.f += M.b * x + M.d * y; });
    wrap('scale', (sx, sy) => { M.a *= sx; M.b *= sx; M.c *= sy; M.d *= sy; });
    wrap('rotate', t => { const cs = Math.cos(t), sn = Math.sin(t), a = M.a, b = M.b, c = M.c, d = M.d; M.a = a * cs + c * sn; M.b = b * cs + d * sn; M.c = c * cs - a * sn; M.d = d * cs - b * sn; });
    wrap('transform', (A, B, C, D, E, F) => { const a = M.a, b = M.b, c = M.c, d = M.d; M.a = a * A + c * B; M.b = b * A + d * B; M.c = a * C + c * D; M.d = b * C + d * D; M.e += a * E + c * F; M.f += b * E + d * F; });
    wrap('setTransform', (a, b, c, d, e, f) => { if (a == null) { M.a = 1; M.b = 0; M.c = 0; M.d = 1; M.e = 0; M.f = 0; } else if (typeof a === 'object') { M.a = a.a; M.b = a.b; M.c = a.c; M.d = a.d; M.e = a.e; M.f = a.f; } else { M.a = a; M.b = b; M.c = c; M.d = d; M.e = e; M.f = f; } });
    wrap('resetTransform', () => { M.a = 1; M.b = 0; M.c = 0; M.d = 1; M.e = 0; M.f = 0; });
  }

  const pxEven = v => Math.round(v / 2) * 2;

  { // 1) 사각형·그림 격자 맞춤
    const M = PXM, oRect = ctx.fillRect, oImg = ctx.drawImage;
    ctx.fillRect = function (x, y, w, h) {
      if (!PX_STRICT || M.b || M.c) return oRect.call(this, x, y, w, h);
      const X0 = M.a * x + M.e, X1 = M.a * (x + w) + M.e, Y0 = M.d * y + M.f, Y1 = M.d * (y + h) + M.f;
      const xa = Math.min(X0, X1), xb = Math.max(X0, X1), ya = Math.min(Y0, Y1), yb = Math.max(Y0, Y1);
      if (!(xb > xa && yb > ya)) return; // 빈 사각형·NaN
      let R0 = pxEven(xa), R1 = pxEven(xb), S0 = pxEven(ya), S1 = pxEven(yb);
      if (R1 <= R0) R1 = R0 + 2; if (S1 <= S0) S1 = S0 + 2;
      if (R0 === xa && R1 === xb && S0 === ya && S1 === yb) return oRect.call(this, x, y, w, h);
      return oRect.call(this, (R0 - M.e) / M.a, (S0 - M.f) / M.d, (R1 - R0) / M.a, (S1 - S0) / M.d);
    };
    ctx.drawImage = function (img, ...a) {
      if (!PX_STRICT || M.b || M.c) return oImg.call(this, img, ...a);
      const n = a.length, ix = n === 8 ? 4 : 0;
      const dx = a[ix], dy = a[ix + 1], dw = n === 2 ? img.width : a[ix + 2], dh = n === 2 ? img.height : a[ix + 3];
      const X = Math.min(M.a * dx, M.a * (dx + dw)) + M.e, Y = Math.min(M.d * dy, M.d * (dy + dh)) + M.f;
      const ex = pxEven(X) - X, ey = pxEven(Y) - Y;
      if (ex || ey) { a = a.slice(); a[ix] = dx + ex / M.a; a[ix + 1] = dy + ey / M.d; }
      return oImg.call(this, img, ...a);
    };
  }

  { // 2) 경로를 칸 단위로: 경로 명령을 화면 좌표로 기록 → fill은 스캔라인(0이 아닌 감김), stroke는 선분까지 거리
    const M = PXM, P = []; let cur = null, bad = false, sx = 0, sy = 0, lx = 0, ly = 0;
    const T = (x, y) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f];
    const sub = (x, y) => { cur = { pts: [x, y], closed: false }; P.push(cur); sx = lx = x; sy = ly = y; };
    const add = (x, y) => { if (!cur) sub(x, y); else { cur.pts.push(x, y); lx = x; ly = y; } };
    const devR = (rx, ry) => Math.max(Math.abs(rx) * Math.hypot(M.a, M.b), Math.abs(ry) * Math.hypot(M.c, M.d));
    const rec = (name, fn) => { const o = ctx[name]; ctx[name] = function (...a) { fn(...a); return o.apply(this, a); }; };
    rec('beginPath', () => { P.length = 0; cur = null; bad = false; });
    rec('moveTo', (x, y) => { const [X, Y] = T(x, y); sub(X, Y); });
    rec('lineTo', (x, y) => { const [X, Y] = T(x, y); add(X, Y); });
    rec('closePath', () => { if (cur) { cur.closed = true; const x = sx, y = sy; sub(x, y); } });
    rec('rect', (x, y, w, h) => { const q = [T(x, y), T(x + w, y), T(x + w, y + h), T(x, y + h)]; sub(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) add(q[i][0], q[i][1]); cur.closed = true; sub(q[0][0], q[0][1]); });
    const ell = (x, y, rx, ry, rot, a0, a1, ccw) => {
      if (!(rx >= 0 && ry >= 0)) { bad = true; return; }
      let d = a1 - a0;
      if (!ccw) { if (Math.abs(d) >= TAU) d = TAU; else { d %= TAU; if (d < 0) d += TAU; } } else { if (Math.abs(d) >= TAU) d = -TAU; else { d %= TAU; if (d > 0) d -= TAU; } } /* 브라우저처럼 0→TAU 역방향도 한 바퀴로 */
      const n = Math.max(6, Math.min(96, Math.ceil(Math.abs(d) * devR(rx, ry) / 3))), cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i <= n; i++) { const t = a0 + d * i / n, ex = rx * Math.cos(t), ey = ry * Math.sin(t); const [X, Y] = T(x + ex * cr - ey * sr, y + ex * sr + ey * cr); if (i === 0 && !cur) sub(X, Y); else add(X, Y); }
    };
    rec('arc', (x, y, r, a0, a1, ccw) => ell(x, y, r, r, 0, a0, a1, ccw));
    rec('ellipse', (x, y, rx, ry, rot, a0, a1, ccw) => ell(x, y, rx, ry, rot, a0, a1, ccw));
    rec('quadraticCurveTo', (cx, cy, x, y) => { const [X0, Y0] = [lx, ly], [CX, CY] = T(cx, cy), [X, Y] = T(x, y); for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; add(u * u * X0 + 2 * u * t * CX + t * t * X, u * u * Y0 + 2 * u * t * CY + t * t * Y); } });
    rec('bezierCurveTo', (c1x, c1y, c2x, c2y, x, y) => { const X0 = lx, Y0 = ly, [A, B] = T(c1x, c1y), [C, D] = T(c2x, c2y), [X, Y] = T(x, y); for (let i = 1; i <= 14; i++) { const t = i / 14, u = 1 - t; add(u * u * u * X0 + 3 * u * u * t * A + 3 * u * t * t * C + t * t * t * X, u * u * u * Y0 + 3 * u * u * t * B + 3 * u * t * t * D + t * t * t * Y); } });
    rec('arcTo', () => { bad = true; });
    // 칸 지도 (화면 384×216칸 + 둘레 여유)
    const GX = -16, GY = -16, GW = (VW + 32) / 2, GH = (VH + 32) / 2, MAP = new Uint8Array(GW * GH);
    let mx0, my0, mx1, my1;
    const touch = (i, j) => { MAP[j * GW + i] = 1; if (i < mx0) mx0 = i; if (i > mx1) mx1 = i; if (j < my0) my0 = j; if (j > my1) my1 = j; };
    function fillMap(evenOdd) {
      let y0 = 1e9, y1 = -1e9; const E = [];
      for (const s of P) { const p = s.pts, n = p.length / 2; if (n < 2) continue; for (let i = 0; i < n; i++) { const k = (i + 1) % n; const ax = p[i * 2], ay = p[i * 2 + 1], bx = p[k * 2], by = p[k * 2 + 1]; if (ay !== by) E.push(ax, ay, bx, by); if (ay < y0) y0 = ay; if (ay > y1) y1 = ay; } }
      if (!E.length) return;
      const j0 = Math.max(0, Math.floor((y0 - GY) / 2)), j1 = Math.min(GH - 1, Math.ceil((y1 - GY) / 2));
      const xs = [];
      for (let j = j0; j <= j1; j++) {
        const yc = GY + j * 2 + 1; xs.length = 0;
        for (let e = 0; e < E.length; e += 4) { const ay = E[e + 1], by = E[e + 3]; if ((yc >= ay && yc < by) || (yc >= by && yc < ay)) xs.push(E[e] + (yc - ay) * (E[e + 2] - E[e]) / (by - ay), by > ay ? 1 : -1); }
        if (xs.length < 4) continue;
        const ord = []; for (let i = 0; i < xs.length; i += 2) ord.push(i); ord.sort((p, q) => xs[p] - xs[q]);
        let w = 0;
        for (let k = 0; k < ord.length - 1; k++) {
          w = evenOdd ? w ^ 1 : w + xs[ord[k] + 1]; if (!w) continue;
          const xa = xs[ord[k]], xb = xs[ord[k + 1]];
          const i0 = Math.max(0, Math.ceil((xa - GX - 1) / 2)), i1 = Math.min(GW - 1, Math.ceil((xb - GX - 1) / 2) - 1);
          for (let i = i0; i <= i1; i++) touch(i, j);
        }
      }
    }
    function strokeMap(lw) { // 선분을 반 칸 간격으로 따라가며 반지름 hw 안의 칸을 칠함 (화면 밖 부분은 잘라냄)
      const hw = Math.max(lw / 2, 1), hw2 = hw * hw, XL = GX - hw, XR = GX + GW * 2 + hw, YT = GY - hw, YB = GY + GH * 2 + hw;
      for (const s of P) {
        const p = s.pts, n = p.length / 2; if (n < 2) continue;
        const segs = n - 1 + (s.closed ? 1 : 0);
        for (let i = 0; i < segs; i++) {
          const k = (i + 1) % n; let ax = p[i * 2], ay = p[i * 2 + 1], bx = p[k * 2], by = p[k * 2 + 1];
          // 화면 사각형으로 자르기 (리앙-바스키)
          let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay; let ok = true;
          for (const [pp, qq] of [[-dx, ax - XL], [dx, XR - ax], [-dy, ay - YT], [dy, YB - ay]]) {
            if (pp === 0) { if (qq < 0) { ok = false; break; } continue; }
            const r = qq / pp; if (pp < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; }
          }
          if (!ok) continue;
          const x0 = ax + dx * t0, y0 = ay + dy * t0, L = Math.hypot(dx, dy) * (t1 - t0), steps = Math.max(1, Math.ceil(L / 1.5));
          for (let q = 0; q <= steps; q++) {
            const px = x0 + dx * (t1 - t0) * q / steps, py = y0 + dy * (t1 - t0) * q / steps;
            const i0 = Math.max(0, Math.ceil((px - hw - GX - 1) / 2)), i1 = Math.min(GW - 1, Math.floor((px + hw - GX - 1) / 2));
            const j0 = Math.max(0, Math.ceil((py - hw - GY - 1) / 2)), j1 = Math.min(GH - 1, Math.floor((py + hw - GY - 1) / 2));
            for (let jj = j0; jj <= j1; jj++) { const qy = GY + jj * 2 + 1 - py; for (let ii = i0; ii <= i1; ii++) { const qx = GX + ii * 2 + 1 - px; if (qx * qx + qy * qy <= hw2) touch(ii, jj); } }
          }
        }
      }
    }
    function emit(g, rectFn) { // 칸 지도 → 줄마다 이어진 칸을 사각형 하나로
      const ia = M.a, id = M.d, e = M.e, f = M.f;
      for (let j = my0; j <= my1; j++) {
        let i = mx0; const row = j * GW;
        while (i <= mx1) {
          if (!MAP[row + i]) { i++; continue; }
          let k = i; while (k <= mx1 && MAP[row + k]) { MAP[row + k] = 0; k++; }
          let h = 1; // 아래 줄들이 똑같은 구간이면 한 사각형으로 합침
          for (let jj = j + 1; jj <= my1; jj++) {
            const r2 = jj * GW; if (MAP[r2 + i - 1] && i > 0 || MAP[r2 + k]) break;
            let same = true; for (let q = i; q < k; q++) if (!MAP[r2 + q]) { same = false; break; }
            if (!same) break; for (let q = i; q < k; q++) MAP[r2 + q] = 0; h++;
          }
          const X = GX + i * 2, Y = GY + j * 2;
          rectFn.call(g, (X - e) / ia, (Y - f) / id, (k - i) * 2 / ia, h * 2 / id);
          i = k;
        }
      }
    }
    const pathOK = () => !bad && P.length && !M.b && !M.c && M.a && M.d;
    const oFill = ctx.fill, oStroke = ctx.stroke, rectRaw = ctx.fillRect;
    const run = (g, mapFn) => { mx0 = my0 = 1e9; mx1 = my1 = -1; mapFn(); if (mx1 >= 0) emit(g, rectRaw); };
    ctx.fill = function (...a) {
      if (!PX_STRICT || !DITHER_ON || a.length && typeof a[0] !== 'string' || !pathOK()) return oFill.apply(this, a); // v1.95 공격 예고(디더 예외 구간)는 원래대로 — 칸 쪼개기가 무거움
      run(this, () => fillMap(a[0] === 'evenodd'));
    };
    ctx.stroke = function (...a) {
      if (!PX_STRICT || !DITHER_ON || a.length || !pathOK()) return oStroke.apply(this, a);
      const fs = DSTY.f, lw = this.lineWidth * Math.max(Math.abs(M.a), Math.abs(M.d));
      this.fillStyle = DSTY.s;
      try { run(this, () => strokeMap(lw)); } finally { this.fillStyle = fs; }
    };
  }

  // 디더 그라데이션: 쓰는 곳은 createRadialGradient 대신 dRadial, fillStyle = gr 대신 gr.p(ctx [, x, y, w, h])
  const DGC = new Map(), DGS = new Map();

  function dCol(c) { // 색 문자열 → [r,g,b,a]
    if (c[0] === '#') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1];
    const m = c.match(/-?[\d.]+(?:e[-+]?\d+)?/gi); return [+m[0], +m[1], +m[2], m.length > 3 ? Math.max(0, Math.min(1, +m[3])) : 1]; // v3.81 고침: 알파가 -5.5e-17처럼 지수로 적히면 「5.5」로 읽혀 꽉 찬 빛이 한 프레임 번쩍이던 문제 (화염구 폭발 끝 등)
  }

  function dGrad(kind, geo) {
    return { kind, geo, st: [], addColorStop(t, c) { this.st.push([t, dCol(c)]); },
      p(g, ex, ey, ew, eh, N = 10, dk = 1) { // dk < 1: 색을 dk배 어둡게 하고 알파를 1/dk배로 (어두운 화면 위 테두리가 덜 거칠게)
        const geo = this.geo;
        if (ex == null) { const r = geo[5]; ex = geo[3] - r; ey = geo[4] - r; ew = eh = r * 2; }
        const X0 = Math.floor(ex / 8) * 8, Y0 = Math.floor(ey / 8) * 8, X1 = Math.ceil((ex + ew) / 8) * 8, Y1 = Math.ceil((ey + eh) / 8) * 8, cw = (X1 - X0) / 2, ch = (Y1 - Y0) / 2;
        if (cw <= 0 || ch <= 0 || cw * ch > 400000) return 'rgba(0,0,0,0)';
        const st = this.st.slice().sort((a, b) => a[0] - b[0]).map(([t, c]) => [t, [c[0], c[1], c[2], Math.round(c[3] * 12) / 12]]); // 알파는 1/12 단위 (캐시 적중)
        const q = v => Math.round(v / 2) * 2; // 위치·반지름은 2px 단위
        const gk = this.kind === 'r' ? [geo[3] - X0, geo[4] - Y0, geo[2], geo[5]] : [geo[0] - X0, geo[1] - Y0, geo[2] - X0, geo[3] - Y0];
        const key = this.kind + gk.map(q).join(',') + '|' + cw + 'x' + ch + '|' + N + '|' + dk + '|' + DLV + '|' + st.map(s => s[0] + ':' + s[1].join(',')).join(';');
        let cv2 = DGC.get(key) || DGS.get(key);
        if (!cv2) {
          const [c, gg] = mkCanvas(cw, ch), im = gg.createImageData(cw, ch), px = im.data;
          const col0 = t => { if (t <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const a = st[i - 1], b = st[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return [0, 1, 2, 3].map(j => a[1][j] + (b[1][j] - a[1][j]) * k); } return st[st.length - 1][1]; };
          const LUT = []; for (let i = 0; i <= N; i++) LUT.push(col0(i / N)); // 단계가 N+1개뿐이라 미리 계산
          const gk2 = gk.map(q), G0 = this.kind === 'r' ? [gk2[0] + X0, gk2[1] + Y0, gk2[2], gk2[3]] : [gk2[0] + X0, gk2[1] + Y0, gk2[2] + X0, gk2[3] + Y0];
          for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
            const wx = X0 + i * 2 + 1, wy = Y0 + j * 2 + 1; let t;
            if (this.kind === 'r') { const d = Math.hypot(wx - G0[0], wy - G0[1]); t = (d - G0[2]) / Math.max(1e-6, G0[3] - G0[2]); }
            else { const vx = G0[2] - G0[0], vy = G0[3] - G0[1], L2 = vx * vx + vy * vy || 1; t = ((wx - G0[0]) * vx + (wy - G0[1]) * vy) / L2; }
            t = Math.max(0, Math.min(1, t));
            const b = (DBAY[(j & 3) * 4 + (i & 3)] + 0.5) / 16, c3 = LUT[Math.min(N, dBandQ(t * N, b))];
            const al = Math.min(1, c3[3] / dk), sK = al * DLV, bi = Math.floor(sK), aq = Math.min(1, (bi + ((sK - bi) > b ? 1 : 0)) / DLV); if (aq <= 0) continue; // 알파도 단계 사이만 디더
            const o = (j * cw + i) * 4; px[o] = c3[0] * dk; px[o + 1] = c3[1] * dk; px[o + 2] = c3[2] * dk; px[o + 3] = Math.round(aq * 255);
          }
          gg.putImageData(im, 0, 0); cv2 = c;
          if (cw * ch <= 4096) { if (DGS.size > 3000) DGS.clear(); DGS.set(key, cv2); } // 작은 무늬(손 빛 등)는 따로 넉넉히 — 큰 무늬 때문에 같이 비워지지 않게
          else { if (DGC.size > 240) DGC.clear(); DGC.set(key, cv2); }
        }
        const pat = g.createPattern(cv2, 'no-repeat'); pat.setTransform(new DOMMatrix([2, 0, 0, 2, X0, Y0]));
        return pat;
      } };
  }

  const dRadial = (g, x0, y0, r0, x1, y1, r1) => DITHER_ON ? dGrad('r', [x0, y0, r0, x1, y1, r1]) : Object.assign(g.createRadialGradient(x0, y0, r0, x1, y1, r1), { p() { return this; } });

  const dLinear = (g, x0, y0, x1, y1) => DITHER_ON ? dGrad('l', [x0, y0, x1, y1]) : Object.assign(g.createLinearGradient(x0, y0, x1, y1), { p() { return this; } });


  // ================================================================ v3.19 외곽선 기준: 구조물 안에 들어간 작은 물건은 검은 외곽선 대신 제 색을 한 단계 어둡게 (셀아웃)
  // get(x,y) → '#rrggbb' | null(빈칸) · set(x,y,hex). 사각형 [x0,x1]×[y0,y1] 안의 검은 칸만 바꾼다.
  //  · 빈칸이나 사각형 밖과 맞닿은 검은 칸 = 덩어리 바깥 외곽선 → 그대로
  //  · 물건 색으로 둘러싸인 작은 검은 점·구멍(눈구멍 · 열쇠 구멍) → 그대로
  //  · 나머지: 옆에 물건 색이 있으면 그 색 ×0.62, 없으면 옆 배경 색 (keepLine이면 물건과 닿은 칸만 바꾸고 구조물 선은 남김)
  function deOutlineCells(get, set, x0, y0, x1, y1, o = {}) {
    const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const hx = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    const kMax = o.kMax != null ? o.kMax : 0x1a, isK = c => !!c && Math.max(...rgb(c)) <= kMax;
    const f = o.f || 0.62, dk = c => { const [r, g, b] = rgb(c); return '#' + hx(r * f) + hx(g * f) + hx(b * f); };
    const inR = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, key = (x, y) => x + ',' + y, N4 = [[0, -1], [-1, 0], [1, 0], [0, 1]];
    // 배경 색: 주어지지 않으면 사각형 안에서 가장 흔한 색부터 몫(bgShare)이 찰 때까지
    let bg = o.bg ? new Set(o.bg) : null;
    if (!bg) { const cnt = new Map(); let tot = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = get(x, y); if (!c || isK(c)) continue; cnt.set(c, (cnt.get(c) || 0) + 1); tot++; }
      bg = new Set(); let acc = 0; for (const [c, n] of [...cnt].sort((a, b) => b[1] - a[1])) { if (acc >= tot * (o.bgShare || 0.45)) break; bg.add(c); acc += n; } }
    const isBg = c => bg.has(c) || (o.isBg && o.isBg(c));
    const pend = new Set();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!isK(get(x, y))) continue;
      let edge = false; for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy; if (!inR(X, Y) || !get(X, Y)) { edge = true; break; } }
      if (!edge || o.noEdge) pend.add(key(x, y)); }
    // 작은 구멍 (물건 색으로만 둘러싸인 검은 덩어리, hole칸 이하)은 남김
    const seen = new Set(), hole = o.hole != null ? o.hole : 4;
    for (const k0 of pend) { if (seen.has(k0)) continue; const comp = [k0], q = [k0]; seen.add(k0); let enclosed = true;
      while (q.length) { const [x, y] = q.pop().split(',').map(Number); for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy, k = key(X, Y), c = get(X, Y);
        if (pend.has(k)) { if (!seen.has(k)) { seen.add(k); comp.push(k); q.push(k); } } else if (!c || isK(c) || isBg(c)) enclosed = false; } }
      if (enclosed && comp.length <= hole) comp.forEach(k => pend.delete(k)); }
    const base = new Map(); // 원래 물건 색 (한 번만 어둡게)
    for (let pass = 0; pass < 8 && pend.size; pass++) {
      const next = [];
      for (const k of pend) { const [x, y] = k.split(',').map(Number), items = new Map(); let bgc = null, any = null;
        for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy, kk = key(X, Y); if (pend.has(kk) || !inR(X, Y)) continue; const c = get(X, Y); if (!c || isK(c)) continue;
          if (base.has(kk)) { any = any || c; continue; } if (isBg(c)) { bgc = bgc || c; continue; } items.set(c, (items.get(c) || 0) + 1); }
        if (items.size && o.sepOnly && bgc) next.push([k, x, y, bgc, true]); // 어두운 바닥 위: 바닥과 닿은 테두리는 바닥색 (물건끼리 닿은 곳만 어둡게)
        else if (items.size) { const c = [...items].sort((a, b) => b[1] - a[1])[0][0]; next.push([k, x, y, dk(c), true]); }
        else if (bgc || any) next.push([k, x, y, bgc || any, false]); }
      if (o.keepLine) for (let i = next.length - 1; i >= 0; i--) if (!next[i][4]) next.splice(i, 1); // 물건과 닿지 않은 검은 선(선반 · 판 테두리)은 그대로
      if (!next.length) break;
      for (const [k, x, y, c, it] of next) { set(x, y, c); pend.delete(k); if (it) base.set(k, 1); }
    }
    if (o.fill) for (const k of pend) { const [x, y] = k.split(',').map(Number); set(x, y, o.fill); }
  }

  // 캔버스용 (1칸 = 1px)
  function deOutlineCtx(g, x0, y0, x1, y1, o = {}) {
    const W = x1 - x0 + 1, H = y1 - y0 + 1, im = g.getImageData(x0, y0, W, H), d = im.data, hx = n => n.toString(16).padStart(2, '0');
    const get = (x, y) => { if (x < x0 || y < y0 || x > x1 || y > y1) return null; const i = ((y - y0) * W + (x - x0)) * 4; return d[i + 3] < 128 ? null : '#' + hx(d[i]) + hx(d[i + 1]) + hx(d[i + 2]); };
    const set = (x, y, c) => { const i = ((y - y0) * W + (x - x0)) * 4; d[i] = parseInt(c.slice(1, 3), 16); d[i + 1] = parseInt(c.slice(3, 5), 16); d[i + 2] = parseInt(c.slice(5, 7), 16); d[i + 3] = 255; };
    deOutlineCells(get, set, x0, y0, x1, y1, Object.assign({ noEdge: true }, o)); g.putImageData(im, x0, y0);
  }

  // 글자 칸 그림용 (g = 글자 배열의 배열, pal에 새 색 글자를 더함)
  function deOutlineGrid(g, pal, x0, y0, x1, y1, o = {}) {
    const inv = new Map(Object.entries(pal).map(([k, v]) => [String(v).toLowerCase(), k]));
    const get = (x, y) => { const ch = g[y] && g[y][x]; if (!ch || ch === '.') return null; const c = pal[ch]; return c ? String(c).toLowerCase() : null; };
    const set = (x, y, c) => { let ch = inv.get(c); if (!ch) { let n = 0x100; while (pal[String.fromCharCode(n)]) n++; ch = String.fromCharCode(n); pal[ch] = c; inv.set(c, ch); } g[y][x] = ch; };
    deOutlineCells(get, set, x0, y0, x1, y1, o); return g;
  }

;


  // ↓ 05_dungeon.js에서 옮겨 옴 (이 파일을 불러올 때 바로 쓰임)
  function withSeed(seed, fn) {
    const R0 = Math.random; let s = (seed >>> 0) || 1;
    Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    try { return fn(); } finally { Math.random = R0; }
  }
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';
'use strict';

// v4.26e 도트 글꼴(Galmuri)을 반 픽셀에 그려 글자가 뭉개지던 문제: 가운데 · 오른쪽 정렬일 때 글자 폭이 홀수면 시작점이 0.5px에 걸렸음 (영문 말주머니에서 두드러짐)
//  → 그리기 직전에 시작점을 화면 픽셀에 맞춘다. 기울이거나 소수 배율로 그리는 글자, 다른 글꼴은 건드리지 않음
{ const CP = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText']) { const orig = CP[fn];
    CP[fn] = function (t, x, y, mw) {
      if (mw !== undefined || !/Galmuri/.test(this.font)) return orig.apply(this, arguments);
      const m = this.getTransform(); if (m.b || m.c || m.a !== m.d || m.a < 1 || m.a % 1) return orig.apply(this, arguments);
      const al = this.textAlign, w = (al === 'center' || al === 'right' || al === 'end') ? this.measureText(t).width : 0;
      const left = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x;
      const X = (Math.round(left * m.a + m.e) - m.e) / m.a, Y = (Math.round(y * m.d + m.f) - m.f) / m.d;
      if (!w) return orig.call(this, t, X, Y);
      this.textAlign = 'left'; try { return orig.call(this, t, X, Y); } finally { this.textAlign = al; } }; } }
