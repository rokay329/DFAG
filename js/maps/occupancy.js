'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/occupancy.js — v4.26 코드 재분류 (옛 stage_props.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 20_occupancy.js (v2.85) : 방마다 하나의 점유 지도
// 장애물 · 소품 · 특별방 시설 · 벽 장식 · 바닥 장식 · 진엔딩 단서가 모두 같은 지도를 보고 자리를 잡는다.
// 4px 칸 격자에 칸마다 두 가지를 기록: 발 자리(foot · 땅에 닿는 판정) / 그림 자리(vis · 실제로 그려지는 픽셀)
// 먼저 놓인 것이 이기고 나중 것이 비켜 간다: 예약(문 앞 · 상자 · 텔레포터 · 진엔딩 단서) → 장애물 → 소품 · 시설 → 벽 장식 → 큰 바닥 장식 → 작은 자국
const OCC = (() => {
  const C = 4;
  const KEY = 1, WALL = 2, OBS = 3, PROP = 4, BIG = 5, SMALL = 6, CEN = 7;
  const NAME = { 1: STR('maps.occupancy.NAME.1'), 2: STR('maps.occupancy.NAME.2'), 3: STR('maps.occupancy.NAME.3'), 4: STR('maps.occupancy.NAME.4'), 5: STR('maps.occupancy.NAME.5'), 6: STR('maps.occupancy.NAME.6'), 7: STR('maps.occupancy.NAME.7') };
  const B = (...ls) => ls.reduce((m, l) => m | (1 << l), 0);
  // ---------------------------------------------------------------- 여유 거리 표 (칸 = 4px) · 여기 한 곳에서 조절
  // 놓으려는 것 → [발 자리와 겹치면 안 되는 층, 칸 여유] · [그림 자리와 겹치면 안 되는 층, 칸 여유]
  const RULE = {
    prop: { foot: [B(KEY, OBS, PROP, CEN), 2], vis: [B(OBS, PROP), 1] },        // 서 있는 소품: 발은 8px, 그림은 4px 띄움
    wall: { foot: [0, 0], vis: [B(OBS, PROP), 0] },                              // 벽 장식: 앞에 선 그림과 겹치지 않게
    big: { foot: [B(KEY, OBS, PROP, CEN), 1], vis: [B(OBS, PROP, BIG, SMALL), 0] }, // 깔개 · 큰 바닥 장식
    small: { foot: [B(KEY, OBS, PROP), 0], vis: [B(OBS, PROP, BIG, SMALL), 0] },   // 뼈 · 자갈 · 돌 · 풀 등 (서로도 겹치지 않음)
    tiny: { foot: [B(KEY, OBS, PROP), 0], vis: [B(OBS, PROP, BIG, SMALL), 0] },    // 아주 작은 점(풀잎 · 꽃): 검사만 하고 자리는 남기지 않음
    blood: { foot: [B(KEY, OBS, PROP), 2], vis: [B(OBS, PROP), 1] },            // 3장 피의 결투 원
  };
  const TINY_AREA = 160, BIG_AREA = 1600;
  let CUR = null, BUILD = false, STAT = null;

  // ---------------------------------------------------------------- 격자
  function grid() {
    const x0 = Math.floor((A.x0 - 96) / C) * C, y0 = Math.floor((A.y0 - 200) / C) * C, w = Math.ceil((A.x1 + 96 - x0) / C), h = Math.ceil((A.y1 + 96 - y0) / C);
    return { x0, y0, w, h, foot: new Uint8Array(w * h), vis: new Uint8Array(w * h), skip: {} };
  }
  const cellOf = (O, x, y) => { const cx = Math.floor((x - O.x0) / C), cy = Math.floor((y - O.y0) / C); return cx < 0 || cy < 0 || cx >= O.w || cy >= O.h ? -1 : cy * O.w + cx; };
  function rectCells(O, x0, y0, x1, y1) {
    const out = [], a = Math.max(0, Math.floor((x0 - O.x0) / C)), b = Math.min(O.w - 1, Math.floor((x1 - 1 - O.x0) / C)), c = Math.max(0, Math.floor((y0 - O.y0) / C)), d = Math.min(O.h - 1, Math.floor((y1 - 1 - O.y0) / C));
    for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) out.push(y * O.w + x);
    return out;
  }
  function ellCells(O, cx, cy, rx, ry) {
    ry = ry || rx; const out = [];
    for (const i of rectCells(O, cx - rx, cy - ry, cx + rx + 1, cy + ry + 1)) { const x = O.x0 + (i % O.w) * C + C / 2, y = O.y0 + Math.floor(i / O.w) * C + C / 2; if (((x - cx) / (rx + C / 2)) ** 2 + ((y - cy) / (ry + C / 2)) ** 2 <= 1) out.push(i); }
    return out;
  }
  // 그림의 실제 픽셀 (2px 칸마다 투명하지 않은 곳) — 그림마다 한 번만 읽음
  const ALPHA = new WeakMap();
  function alphaOff(cv) {
    let a = ALPHA.get(cv); if (a) return a;
    a = []; try { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) { const k = (y * cv.width + x) * 4 + 3; if (d[k] > 60 || (x + 1 < cv.width && d[k + 4] > 60) || (y + 1 < cv.height && d[k + cv.width * 4] > 60)) a.push(x, y); } } catch (e) { a = null; }
    ALPHA.set(cv, a); return a;
  }
  function maskCells(O, cv, x, y, flip) {
    const a = alphaOff(cv); if (!a) return rectCells(O, x, y, x + cv.width, y + cv.height);
    const s = new Set();
    for (let k = 0; k < a.length; k += 2) { const i = cellOf(O, x + (flip ? cv.width - 2 - a[k] : a[k]), y + a[k + 1]); if (i >= 0) s.add(i); }
    return [...s];
  }
  function hit(O, arr, cells, mask, dil) {
    if (!mask) return false;
    for (const c of cells) { const cx = c % O.w, cy = (c / O.w) | 0;
      for (let dy = -dil; dy <= dil; dy++) { const y = cy + dy; if (y < 0 || y >= O.h) continue;
        for (let dx = -dil; dx <= dil; dx++) { const x = cx + dx; if (x < 0 || x >= O.w) continue; const v = arr[y * O.w + x]; if (v && (mask >> v) & 1) return true; } } }
    return false;
  }
  function mark(arr, cells, v) { for (const c of cells) if (!arr[c] || arr[c] > v) arr[c] = v; }
  function fits(O, rule, foot, vis) { const R = RULE[rule]; return !hit(O, O.foot, foot, R.foot[0], R.foot[1]) && !hit(O, O.vis, vis, R.vis[0], R.vis[1]); }
  function put(O, v, foot, vis) { mark(O.foot, foot, v); mark(O.vis, foot, v); if (vis) mark(O.vis, vis, v); }
  const skip = (O, k) => { O.skip[k] = (O.skip[k] || 0) + 1; };

  // ---------------------------------------------------------------- 방에 이미 있는 것들을 지도에 올림
  function obsFoot(O, b) { return b.c ? ellCells(O, b.x, b.y, b.r, b.r) : rectCells(O, b.x0, b.y0, b.x1, b.y1); }
  function propCells(O, q) {
    const sp = PROPS[q.name]; let foot, vis;
    if (sp.pit) foot = rectCells(O, q.x - sp.w / 2, q.y - sp.h / 2, q.x + sp.w / 2, q.y + sp.h / 2);
    else foot = ellCells(O, q.x, q.y - 2, q.rad || sp.r || 8, Math.max(4, (q.rad || sp.r || 8) * 0.6));
    if (PROP_MAPS[q.name]) { const c = propCanvas(q.name), x = (q.x - c.width / 2) & ~1, y = (q.y - c.height + (sp.foot || 0) * 2) & ~1; vis = maskCells(O, c, x, y); }
    else { const r = propRect(q); vis = rectCells(O, r.x0, r.y0, r.x1, r.y1); }
    return { foot, vis };
  }
  function keysOf(R) { // 비워 둘 자리
    const out = [];
    for (const d in R.doors) if (R.doors[d] != null) out.push([doorIn(d, 34), 40]);
    if (R.crack) out.push([doorIn(R.crack.dir, 34), 40]);
    if (R.tele) out.push([R.tele, 42]); if (R.chest) out.push([R.chest, 30]); if (R.exitP) out.push([R.exitP, 34]);
    if (R.shop) for (const q of R.shop) out.push([q, 24]);
    if (R.bridges) for (const q of R.bridges) out.push([q, 26]);
    if (R.type === 'rest') out.push([{ x: CX + SR_FIRE.dx, y: CY + SR_FIRE.dy }, 30]);
    if (R.keeper) out.push([R.keeper, 20]);
    return out;
  }
  function truthKeys(O, R) { // 진엔딩 단서 자리
    if (R.pond && R.pond.x != null) put(O, KEY, ellCells(O, R.pond.x, R.pond.y, 74, 32));
    if (R.slimeTree) put(O, KEY, ellCells(O, R.slimeTree.x, R.slimeTree.y - 10, 40, 30));
    if (R.bloodSpot) put(O, KEY, ellCells(O, R.bloodSpot.x, R.bloodSpot.y, 44, 22));
    if (R.blood && R.blood.x != null) put(O, KEY, ellCells(O, R.blood.x, R.blood.y, 44, 22));
    if (R.sealW) put(O, KEY, rectCells(O, DOOR.n.x - 110, A.y0 - 110, DOOR.n.x + 110, A.y0 + 30));
  }
  function build(R, keyPts) {
    const O = grid();
    if (keyPts) for (const p of keyPts) { if (p.big) put(O, CEN, ellCells(O, CX, CY - 10, CLEAR_R, CLEAR_R)); else put(O, KEY, ellCells(O, p.x, p.y, 40, 40)); }
    else { for (const [p, r] of keysOf(R)) put(O, KEY, ellCells(O, p.x, p.y, r, r)); if (['combat', 'elite', 'survive', 'boss', 'start', 'reward', 'secret'].includes(R.type)) put(O, CEN, ellCells(O, CX, CY - 10, CLEAR_R - 8, CLEAR_R - 8)); }
    truthKeys(O, R);
    if (['shrine', 'shop', 'rest', 'reward', 'secret'].includes(R.type)) put(O, OBS, rectCells(O, A.x0 - 16, A.y0 - 16, A.x1 + 16, A.y1 + 16)); // v3.25 특수방(빛의 샘 · 상점 · 비스트로 · 숨은 보고 · 잊힌 틈새): 환경 장식 · 집기를 놓지 않음 (방마다 정해진 시설만)
    for (const b of R.obs || []) if (b.t !== 'chest') put(O, b.t === 'prop' ? PROP : OBS, obsFoot(O, b));
    for (const s of R.sprites || []) mark(O.vis, maskCells(O, s.cv, s.x, s.y), OBS);
    for (const q of R.props || []) { const c = propCells(O, q); put(O, PROP, c.foot, c.vis); }
    if (R.srp && typeof srRect === 'function') for (const s of R.srp) { const q = srRect(s); if (q) mark(O.vis, rectCells(O, q.x0, q.y0, q.x1, q.y1), PROP); }
    if (R.altars) for (const a of R.altars) put(O, PROP, rectCells(O, a.x - 24, a.y - 42, a.x + 24, a.y + 6));
    O.R = R; return O;
  }

  // ---------------------------------------------------------------- 장애물끼리: 실제 그림이 크게 겹치는 둥근 장애물(바위 · 나무 · 기둥)은 뺀다
  function pruneObs(r) {
    const S = r.sprites || []; if (!S.length) return;
    const O = grid(), of = new Map();
    for (const s of S) { const cx = s.x + s.cv.width / 2; const b = r.obs.find(o => o.c && !of.has(o) && (o.t === 'rock' || o.t === 'pillar') && !o.of && Math.abs(o.y - s.sy) <= 2 && Math.abs(o.x - cx) <= 8); if (b) of.set(b, s); }
    for (const s of S) if (![...of.values()].includes(s)) mark(O.vis, maskCells(O, s.cv, s.x, s.y), OBS); // 벽 · 망루 등은 먼저
    const gone = new Set();
    for (const b of r.obs) { const s = of.get(b); if (!s) continue; const cells = maskCells(O, s.cv, s.x, s.y);
      let n = 0; for (const c of cells) if (O.vis[c]) n++;
      if (n > 6) { gone.add(b); continue; } mark(O.vis, cells, OBS); }
    if (!gone.size) return;
    r.obs = r.obs.filter(b => !gone.has(b)); r.sprites = S.filter(s => ![...gone].some(b => of.get(b) === s)); r.nav = buildNav(r.obs);
    if (STAT) STAT.pruned = (STAT.pruned || 0) + gone.size;
  }
  // 3장 피의 결투 원 자리 (격전지마다 미리 잡아 둠 — 고른 방 하나만 보임)
  function bloodSpot(r) {
    if (r.type !== 'combat' || !SHAPES[r.shape] || SHAPES[r.shape].w < 480 || SHAPES[r.shape].h < 300) return;
    const O = CUR, doors = Object.keys(r.doors).filter(d => r.doors[d] != null).map(d => doorIn(d, 30));
    for (const [dx, dy] of [[0, 30], [0, -30], [-120, 20], [120, 20], [-120, -40], [120, -40], [0, 90], [-200, 0], [200, 0], [0, -90], [-200, 70], [200, 70]]) {
      const x = Math.round((CX + dx) / 2) * 2, y = Math.round((CY + dy) / 2) * 2;
      if (x < A.x0 + 60 || x > A.x1 - 60 || y < A.y0 + 40 || y > A.y1 - 40 || doors.some(q => Math.hypot(q.x - x, q.y - y) < 90)) continue;
      const cells = ellCells(O, x, y, 44, 22); if (!fits(O, 'blood', cells, cells)) continue;
      r.bloodSpot = { x, y }; put(O, KEY, cells); return;
    }
  }

  // ---------------------------------------------------------------- 게임 함수 연결
  const ORIG = { decorRoom, paintRoomFloor, decBlock, withDecor, decFree };
  decorRoom = function (r, stage, keyPts) {
    r.sprites = makeObsSprites(r); r.nav = buildNav(r.obs); pruneObs(r); // v2.87 그림에 맞춰 판정 반경이 바뀔 수 있음
    const O0 = CUR, B0 = BUILD; CUR = build(r, keyPts); BUILD = true;
    try { ORIG.decorRoom(r, stage, keyPts); if (G.stage === 3) bloodSpot(r); }
    finally { CUR = O0; BUILD = B0; }
  };
  paintRoomFloor = function (R) {
    const O0 = CUR; CUR = build(R, null);
    try { return ORIG.paintRoomFloor(R); } finally { R.occ = CUR; CUR = O0; }
  };
  decBlock = function (cv, x, y, w, h) {
    if (!DEC || cv !== DEC.g) return false;
    const O = CUR; if (!O) return ORIG.decBlock(cv, x, y, w, h);
    const cells = rectCells(O, x, y, x + w, y + h), a = w * h, k = a < TINY_AREA ? 'tiny' : a >= BIG_AREA ? 'big' : 'small';
    if (!fits(O, k, cells, cells)) { skip(O, k); return true; }
    if (k !== 'tiny') put(O, k === 'big' ? BIG : SMALL, cells);
    return false;
  };
  withDecor = function (g, R, fn) {
    if (!R) return fn();
    const O0 = CUR; if (!CUR || CUR.R !== R) CUR = build(R, null);
    const D0 = DEC; DEC = { g, solid: [], rects: [] };
    try { fn(); } finally { DEC = D0; CUR = O0 || CUR; }
  };
  decFree = function (x, y, r = 6, claim) {
    const R = typeof CUR_ROOM !== 'undefined' ? CUR_ROOM : null; if (!R || !G) return true;
    if (!CUR || CUR.R !== R) CUR = build(R, null);
    const cells = rectCells(CUR, x - r, y - r, x + r, y + r);
    if (!fits(CUR, 'small', cells, cells)) { skip(CUR, 'small'); return false; }
    if (claim) put(CUR, SMALL, cells);
    return true;
  };
  // 6 · 12에서 부름
  const on = () => BUILD && !!CUR;
  function prop(q) { const O = CUR, c = propCells(O, q); if (!fits(O, 'prop', c.foot, c.vis)) { skip(O, 'prop'); return false; } put(O, PROP, c.foot, c.vis); return true; }
  function wall(x, y, w, h) { const O = CUR; if (!O) return true; const cells = rectCells(O, x, y, x + w, y + h); if (!fits(O, 'wall', [], cells)) { skip(O, 'wall'); return false; } mark(O.vis, cells, WALL); return true; }
  function stamp(x, y, w, h) { const O = CUR; if (!O) return true; const cells = rectCells(O, x, y, x + w, y + h), k = w * h < TINY_AREA ? 'tiny' : 'small'; if (!fits(O, k, cells, cells)) { skip(O, k); return false; } if (k !== 'tiny') put(O, SMALL, cells); return true; }

  return { on, prop, wall, stamp, RULE, get cur() { return CUR; }, set stat(v) { STAT = v; }, get stat() { return STAT; } };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 53_pathclear.js : v3.26 길 둘레 비우기
// 길(1장 흙길 · 옛 돌길 · 개울 / 4장 재에 덮인 옛 가도)이 있는 방은, 길 가장자리에서 PAD(px)까지 환경요소를 두지 않음
//  · 서 있는 소품(나무 · 수풀 · 표지판 등): 그려지는 모양(높이 포함)이 길 띠에 걸리면 놓지 않음 (06 decorRoom의 add에서 검사)
//  · 둥근 장애물(바위 · 기둥 등): 그림이 길 띠에 걸리면 뺌 (벽 · 웅덩이 같은 큰 덩어리는 원래 규칙대로 — 길과 겹치면 길을 바꾸거나 장애물을 뺌)
//  · 바닥 장식(풀 · 꽃 · 버섯 · 뼈 · 돌 부스러기 · 자국 등): 길 띠 위에는 찍지 않음
//  · 들머리는 정해진 대칭 시설물이라 제외
const PATHCLR = (() => {
  const PAD = 16; // 길 가장자리에서 비우는 거리
  const HW1 = 18; // 1장 길 · 개울 반폭 (흙 가장자리 포함)
  const HW4 = 30; // 4장 옛 가도 반폭 (연석 포함 — 40_road4.js HW)
  let cache = null, STG = null; // STG: 방을 꾸미는 중인 장 번호 (decorRoom이 넘겨줌)
  function rects(R) {
    if (!R || !G || R.type === 'start') return [];
    const st = STG != null ? STG : G.stage, key = R.id + ':' + st + ':' + A.x0 + ':' + A.y0 + ':' + A.x1 + ':' + A.y1 + ':' + (R.style && R.style.path);
    if (cache && cache.R === R && cache.key === key) return cache.out;
    const out = [];
    if (st === 1 && R.style && typeof meadowCurves === 'function') {
      const RS0 = ROOMSTYLE; let cs = []; try { ROOMSTYLE = R.style; cs = meadowCurves(); } finally { ROOMSTYLE = RS0; }
      const e = HW1 + PAD;
      for (const c of cs) { const lo = Math.max(c.a, c.vert ? A.y0 - 30 : A.x0 - 30), hi = Math.min(c.b, c.vert ? A.y1 + 30 : A.x1 + 30);
        for (let t = lo; t <= hi; t += 8) { const m = c.at(t), x = c.vert ? m : t, y = c.vert ? t : m; out.push({ x0: x - e, y0: y - e, x1: x + e, y1: y + e }); } }
    }
    if (st === 4 && R.type !== 'boss' && R.type !== 'altar' && !(G.dun && G.dun.forge) && typeof ROAD4 !== 'undefined') {
      const d = R.doors || {}, e = HW4 + PAD, cx = Math.round(CX / 2) * 2, cy = Math.round(CY / 2) * 2;
      if (d.n != null || d.s != null) out.push({ x0: cx - e, y0: A.y0 - 40, x1: cx + e, y1: A.y1 + 40 });
      if (d.w != null || d.e != null) out.push({ x0: A.x0 - 40, y0: cy - e, x1: A.x1 + 40, y1: cy + e });
    }
    cache = { R, key, out }; return out;
  }
  const over = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const hitRect = (R, q) => rects(R).some(b => over(q, b));
  const hitPt = (R, x, y, r = 0) => hitRect(R, { x0: x - r, y0: y - r, x1: x + r, y1: y + r });
  const obsVis = b => b.t === 'pillar' ? { x0: b.x - b.r * 2.4, y0: b.y - b.r * 6, x1: b.x + b.r * 2.4, y1: b.y + b.r } : { x0: b.x - b.r - 2, y0: b.y - b.r * 1.8, x1: b.x + b.r + 2, y1: b.y + b.r };

  // 둥근 장애물: 길 띠에 그림이 걸리면 뺌 (소품을 놓기 전에)
  { const o = decorRoom; decorRoom = function (r, stage, keyPts) {
      STG = stage; cache = null;
      if (r && r.obs && r.type !== 'start' && !SR_LAYOUT[r.type]) { const n0 = r.obs.length;
        let S = []; try { S = typeof makeObsSprites === 'function' ? makeObsSprites(r) || [] : []; } catch (e) { S = []; } // 실제 그림(나무 잎 · 기둥 머리 포함)으로 잼
        const vis = b => { const s = S.find(s => s.cv && Math.abs(b.y - s.sy) <= 2 && Math.abs(b.x - (s.x + s.cv.width / 2)) <= 8); return s ? { x0: s.x, y0: s.y, x1: s.x + s.cv.width, y1: s.y + s.cv.height } : obsVis(b); };
        r.obs = r.obs.filter(b => !(b.c && (b.t === 'rock' || b.t === 'pillar') && hitRect(r, vis(b))));
        if (r.obs.length !== n0) r.nav = buildNav(r.obs); }
      STG = stage; cache = null; try { return o.apply(this, arguments); } finally { STG = null; cache = null; } }; }
  // 바닥 장식: withDecor로 찍는 것 · decFree로 자리를 묻는 것 모두 길 띠를 피함
  { const o = withDecor; withDecor = function (g, R, fn) { if (!R || typeof fn !== 'function') return o.apply(this, arguments);
      return o.call(this, g, R, () => { if (DEC && DEC.solid) { for (const q of rects(R)) DEC.solid.push(q);
          // v3.35 장애물의 실제 그림(폐허 벽 · 기둥 · 나무 잎 등 발 자리보다 큰 그림) 밑에도 바닥 장식을 찍지 않음 — 통나무가 폐허 벽 밑으로 깔려 보이던 문제
          let S = []; try { S = typeof makeObsSprites === 'function' ? makeObsSprites(R) || [] : []; } catch (e) { S = []; }
          for (const sp of S) if (sp && sp.cv) DEC.solid.push({ x0: sp.x, y0: sp.y, x1: sp.x + sp.cv.width, y1: sp.y + sp.cv.height }); }
        return fn(); }); }; }
  { const o = decFree; decFree = function (x, y, r = 6) { if (!o(x, y, r)) return false; const R = typeof CUR_ROOM !== 'undefined' ? CUR_ROOM : null; return !(R && G && hitPt(R, x, y, r)); }; }
  return { PAD, rects, hitRect, hitPt };
})();

;
