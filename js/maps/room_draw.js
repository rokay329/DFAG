'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/room_draw.js — v4.26 코드 재분류 (옛 world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 방 구조물: 기둥(나무) · 무너진 벽(덤불) · 잔해(바위) · 구덩이(연못)
  const U = (u, v) => ({ x: A.x0 + u * (A.x1 - A.x0), y: A.y0 + v * (A.y1 - A.y0) });

  const LAYOUTS = {
    open: () => [],
    pillars4: () => [['p', .28, .3], ['p', .72, .3], ['p', .28, .72], ['p', .72, .72]],
    pillars6: () => [['p', .22, .3], ['p', .5, .3], ['p', .78, .3], ['p', .22, .72], ['p', .5, .72], ['p', .78, .72]],
    ring: () => Array.from({ length: 8 }, (_, i) => ['p', .5 + Math.cos(i / 8 * TAU + 0.39) * 0.2, .52 + Math.sin(i / 8 * TAU + 0.39) * 0.3]),
    centerPit: () => [['pit', .5, .24, 260, 70], ['pit', .5, .82, 260, 70]], // v3.19 둘 이상이면 같은 크기 · 줄 맞춤
    twinPits: () => [['pit', .3, .5, 150, 220], ['pit', .7, .5, 150, 220]],
    cross: () => [['w', .5, .2, 26, 120], ['w', .5, .84, 26, 120], ['w', .2, .52, 120, 26], ['w', .8, .52, 120, 26]], // v3.19 네 팔 길이 통일
    lanes: () => [['w', .5, .33, 560, 26], ['w', .5, .7, 560, 26], ['r', .14, .5, 16], ['r', .86, .5, 16]],
    rubble: () => { const out = [], k = randi(2, 3); // v2.91 고르게 흩뿌린 8개 → 2~3무더기 (무더기마다 1~3개)
      for (let i = 0; i < k; i++) { const u = rand(.18, .82), v = rand(.22, .8), m = randi(1, 3); for (let j = 0; j < m; j++) out.push(['r', u + (j ? rand(-.06, .06) : 0), v + (j ? rand(-.08, .08) : 0), j ? rand(10, 14) : rand(15, 22)]); }
      return out; },
    pitBand: () => [['pit', .25, .52, 290, 64], ['pit', .75, .52, 290, 64], ['p', .5, .25], ['p', .5, .8]],
    blocks: () => [['w', .22, .27, 170, 90], ['w', .78, .27, 170, 90], ['w', .22, .78, 170, 90], ['w', .78, .78, 170, 90]],
    pitsScatter: () => [['pit', .25, .28, 110, 70], ['pit', .75, .28, 110, 70], ['pit', .25, .78, 110, 70], ['pit', .75, .78, 110, 70], ['r', .5, .3, 15], ['r', .5, .8, 15]], // v3.19 제각각이던 구덩이 다섯 → 같은 크기 넷을 격자로
    halls: () => [['w', .36, .5, 26, 300], ['w', .64, .5, 26, 300], ['r', .18, .3, 18], ['r', .82, .74, 18]],
    pond: () => [['pit', .5, .2, 220, 80], ['p', .2, .3], ['p', .8, .3], ['p', .2, .78], ['p', .8, .78]],
  };

  // 모양 전용 배치 (크기 그대로)
  const LAYOUTS_SHAPE = {
    trailEdge: () => [...[.08, .3, .52, .74, .94].map(u => ['p', u, .1]), ...[.2, .42, .64, .86].map(u => ['p', u, .92]), ['r', .76, .5, 13]],
    trailZig: () => [['w', .2, .3, 46, 120], ['w', .42, .72, 46, 120], ['w', .64, .3, 46, 120], ['w', .86, .72, 46, 120]],
    trailPond: () => [['pit', .24, .5, 170, 70], ['pit', .76, .5, 170, 70], ['p', .2, .12], ['p', .8, .9]],
    vZig: () => [['w', .32, .24, 150, 30], ['w', .68, .5, 150, 30], ['w', .32, .76, 150, 30]],
    vEdge: () => [['p', .12, .18], ['p', .88, .32], ['p', .12, .48], ['p', .88, .62], ['p', .12, .8], ['r', .5, .35, 12]],
    colonnade: () => [...[.08, .26, .44, .62, .8, .96].map(u => ['p', u, .16]), ...[.08, .26, .44, .62, .8, .96].map(u => ['p', u, .86])],
    corrRubble: () => [['r', .18, .28, 22], ['r', .38, .72, 22], ['r', .58, .28, 22], ['r', .78, .72, 22]],
    corrPits: () => [['pit', .3, .3, 220, 56], ['pit', .7, .7, 220, 56]],
    vColon: () => [...[.12, .3, .48, .66, .84].map(v => ['p', .16, v]), ...[.12, .3, .48, .66, .84].map(v => ['p', .84, v])],
    vRubble: () => [['r', .3, .25, 20], ['r', .7, .45, 20], ['r', .3, .7, 20]],
    glade1: () => [['p', .2, .3], ['p', .8, .3], ['r', .5, .75, 14]],
    nave: () => [...[.12, .26, .4, .6, .74, .88].map(u => ['p', u, .3]), ...[.12, .26, .4, .6, .74, .88].map(u => ['p', u, .72])],
    groves: () => [['p', .2, .25], ['p', .27, .34], ['p', .14, .38], ['p', .8, .68], ['p', .87, .6], ['p', .74, .8], ['pit', .55, .2, 220, 80], ['r', .3, .75, 18]],
    sideHalls: () => [['w', .5, .3, 500, 30], ['w', .5, .72, 500, 30], ['p', .15, .5], ['p', .85, .5]],
  };

  Object.assign(LAYOUTS, LAYOUTS_SHAPE);

  const LAYOUT_SHAPE_POOL = {
    trail: ['trailEdge', 'trailZig', 'trailPond'], trailV: ['vZig', 'vEdge'], glade: ['glade1', 'open', 'pillars4'],
    corridor: ['colonnade', 'corrRubble', 'corrPits'], corridorV: ['vColon', 'vRubble'], chamber: ['open', 'pillars4', 'rubble'],
  };

  const BIG_RECT = ['centerPit', 'twinPits', 'pond', 'pitBand', 'blocks', 'halls'], LAYOUT_RECT = { centerPit: 1, twinPits: 1, pitBand: 1, pitsScatter: 1, pond: 1, groves: 1, trailPond: 1, corrPits: 1, cross: 2, lanes: 2, blocks: 2, halls: 2, trailZig: 2, vZig: 2, sideHalls: 2 };
 // v3.19 1 = 구덩이류, 2 = 벽류
  const LAYOUT_BIG_EXTRA = { plain: ['groves'], greathall: ['nave', 'sideHalls'] };

  const LAYOUT_BY = {
    combat: ['pillars4', 'pillars6', 'ring', 'centerPit', 'twinPits', 'cross', 'lanes', 'rubble', 'pitBand', 'blocks', 'pitsScatter', 'halls', 'pond'],
    elite: ['open', 'pillars4', 'pillars6', 'ring', 'rubble', 'centerPit'],
    survive: ['pillars4', 'ring', 'rubble', 'pond', 'pitBand'],
  };

  function mkObs(spec, sx = 1, sy = 1) {
    let [k, u, v, a, b] = spec; const p = U(u, v);
    if (k === 'r') a = Math.max(10, Math.min(26, a * Math.min(sx, sy))); else if (k !== 'p') { a = Math.round(a * sx / 2) * 2; b = Math.round(b * sy / 2) * 2; }
    if (k === 'p') return { t: 'pillar', c: true, x: p.x, y: p.y, r: 13 };
    if (k === 'r') return { t: 'rock', c: true, x: p.x, y: p.y, r: a };
    const t = k === 'w' ? 'wall' : 'pit';
    return { t, c: false, x: p.x, y: p.y, w: a, h: b, x0: p.x - a / 2, y0: p.y - b / 2, x1: p.x + a / 2, y1: p.y + b / 2 };
  }

  // v2.91 격자처럼 줄 맞춰 보이지 않게: 둥근 장애물(나무 · 기둥 · 바위)은 칸 단위로 살짝 비틀고, 많이 늘어선 배치는 몇 개를 뺀다
  //        벽 · 구덩이도 조금 비튼다 (방 가운데 · 문 앞 · 길 연결 검사는 이 뒤에 그대로 함)
  const NAT_ROW = { colonnade: 1, nave: 1, vColon: 1, trailEdge: 1, vEdge: 1, pillars6: 1, ring: 1, groves: 1 };

  function naturalize(obs, name, gridPillar) { // v3.19 gridPillar: 성채(2장 · 4장)의 돌기둥은 비틀지 않고 줄을 맞춤 — 1장 나무 · 3장은 그대로
    const W = A.x1 - A.x0, H = A.y1 - A.y0, s2 = v => Math.round(v / 2) * 2;
    const rnd = obs.filter(b => b.c), jx = Math.min(26, W * 0.035), jy = Math.min(22, H * 0.05), nRect = obs.length - rnd.length; // v3.19 벽 · 구덩이가 둘 이상이면 비틀지 않고 줄을 맞춤
    for (const b of obs) {
      if (b.c && gridPillar && b.t === 'pillar') { b.x = s2(b.x); b.y = s2(b.y); }
      else if (b.c) { b.x = s2(b.x + rand(-jx, jx)); b.y = s2(b.y + rand(-jy, jy)); if (b.t === 'rock') b.r = Math.max(10, Math.round(b.r * rand(0.85, 1.12))); }
      else if (nRect < 2) { const dx = s2(rand(-10, 10)), dy = s2(rand(-8, 8)); b.x += dx; b.y += dy; b.x0 += dx; b.x1 += dx; b.y0 += dy; b.y1 += dy; }
    }
    if (NAT_ROW[name] && rnd.length >= 6) { // 줄지어 선 배치: 25%씩 빼되 4개는 남김
      let left = rnd.length; const gone = new Set();
      for (const b of rnd.slice().sort(() => Math.random() - 0.5)) if (left > 4 && Math.random() < 0.25) { gone.add(b); left--; }
      obs = obs.filter(b => !gone.has(b));
    }
    return obs;
  }

  function obsHitL(list, x, y, r, solidOnly) {
    for (const b of list) {
      if (b.ghost || (solidOnly && b.t === 'pit')) continue;
      if (b.c) { if (Math.hypot(x - b.x, y - b.y) < b.r + r) return b; }
      else { const cx = clamp(x, b.x0, b.x1), cy = clamp(y, b.y0, b.y1); if (Math.hypot(x - cx, y - cy) < r) return b; }
    }
    return null;
  }

  const solidAt = (x, y, r = 2) => !!(G && G.obs && G.obs.length && obsHitL(G.obs, x, y, r, true));

  // 투사체는 이전 위치→새 위치 선분을 4px 간격으로 검사해 얇은 장애물도 건너뛰지 않는다 (v0.59)
  function segSolid(x0, y0, x1, y1, r = 3) { if (!G || !G.obs || !G.obs.length) return false; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 4)); for (let i = 1; i <= n; i++) { const t = i / n; if (obsHitL(G.obs, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, true)) return true; } return false; }

  // 돌진은 장애물(구덩이 포함)에 닿으면 멈춘다
  const dashBlocked = (e, pits = true) => !!(G && G.obs && G.obs.length && obsHitL(G.obs, e.x, e.y, e.r, !pits));

  // 원(유닛)을 장애물 밖으로 밀어낸다
  const WALL_SIDE = 7;

  function solveObs(o, r, ignorePit) {
    const L = G && G.obs; if (!L || !L.length) return false;
    let hit = false;
    for (const b of L) {
      if (b.ghost || (ignorePit && b.t === 'pit')) continue;
      if (b.c) {
        let dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); const m = b.r + r;
        if (d < m) { if (d < 0.01) { dx = 1; dy = 0; d = 1; } o.x = b.x + dx / d * m; o.y = b.y + dy / d * m; hit = true; }
      } else {
        const sp = b.t === 'wall' ? WALL_SIDE : 0, bx0 = b.x0 - sp, bx1 = b.x1 + sp; // v3.19 벽은 양옆으로 7px 더 막음 — 옆에 붙어 섰을 때 몸이 벽 그림에 반쯤 가려져 벽 안으로 들어간 것처럼 보이던 문제
        const cx = clamp(o.x, bx0, bx1), cy = clamp(o.y, b.y0, b.y1), dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
        if (d < r) {
          if (d > 0.01) { o.x = cx + dx / d * r; o.y = cy + dy / d * r; }
          else {
            const l = o.x - bx0, rr = bx1 - o.x, t = o.y - b.y0, bt = b.y1 - o.y, m = Math.min(l, rr, t, bt);
            if (m === l) o.x = bx0 - r; else if (m === rr) o.x = bx1 + r; else if (m === t) o.y = b.y0 - r; else o.y = b.y1 + r;
          }
          hit = true;
        }
      }
    }
    return hit;
  }

  // 길찾기 격자 (10px)
  const NAV = 10;
 let NC = Math.ceil((A.x1 - A.x0) / NAV), NR = Math.ceil((A.y1 - A.y0) / NAV);

  const navIdx = (x, y) => { const i = Math.floor((x - A.x0) / NAV), j = Math.floor((y - A.y0) / NAV); return i < 0 || j < 0 || i >= NC || j >= NR ? -1 : j * NC + i; };

  function buildNav(obs, r = 9) {
    const f = new Uint8Array(NC * NR);
    for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) f[j * NC + i] = obsHitL(obs, A.x0 + (i + 0.5) * NAV, A.y0 + (j + 0.5) * NAV, r) ? 0 : 1;
    return f;
  }

  function navFlood(nav, sx, sy) {
    const dist = new Int16Array(NC * NR).fill(-1), s = navIdx(sx, sy);
    if (s < 0) return dist;
    const q = new Int32Array(NC * NR); let h = 0, t = 0;
    dist[s] = 0; q[t++] = s;
    while (h < t) {
      const c = q[h++], i = c % NC, j = (c / NC) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NC || nj >= NR) continue;
        const n = nj * NC + ni; if (dist[n] >= 0 || !nav[n]) continue;
        if (di && dj && (!nav[j * NC + ni] || !nav[nj * NC + i])) continue;
        dist[n] = dist[c] + 1; q[t++] = n;
      }
    }
    return dist;
  }

  // v3.20 들머리 장애물 (방 비율 u · v): 기둥 · 바위는 방 가운데 기준 좌우 대칭 · 같은 크기
  const START_OBS = {
    1: [['p', 0.13, 0.24], ['p', 0.87, 0.24], ['w', 0.2, 0.74, 132, 74], ['h', 0.8, 0.74, 132, 74]], // 이끼 낀 부러진 돌기둥 둘 · 아래 좌우: 무너진 폐허 + 폐허 저수지 (같은 크기)
    2: [['p', 0.14, 0.26], ['p', 0.86, 0.26], ['w', 0.2, 0.76, 132, 70], ['w', 0.8, 0.76, 132, 70]], // 기둥 둘 · 아래 좌우: 쇠 울타리 두른 낭떠러지 (같은 크기)
    3: [['w', 0.2, 0.77, 152, 64], ['h', 0.8, 0.77, 152, 64]], // 아래 좌우: 짐승 우리 + 피웅덩이 (같은 크기)
    4: [['w', 0.19, 0.76, 140, 76], ['w', 0.81, 0.76, 140, 76]] };
 // 아래 좌우: 늘어선 집 (같은 크기)
  const CLEAR_R = 64;
 // 방 가운데 비워 둘 반지름
  const THICK3 = 56;
 // v3.19 3장: 우리 · 피웅덩이의 최소 두께 (가늘고 긴 벽이 실처럼 보이지 않게, 가운데를 기준으로 양쪽으로 넓힘)
  const MIN1 = [120, 90];
 // v3.19 1장: 속이 빈 폐허 · 저수지(폭 56px 이상 덩어리)의 최소 크기 — 좁으면 안쪽 잔해가 뭉쳐 보임. 가는 돌담은 그대로
  function min1(b) { if (b.c || b.brook || b.pool || (b.t !== 'wall' && b.t !== 'pit') || Math.min(b.w, b.h) < 56) return b; if (b.w < MIN1[0]) { b.w = MIN1[0]; b.x0 = b.x - b.w / 2; b.x1 = b.x + b.w / 2; } if (b.h < MIN1[1]) { b.h = MIN1[1]; b.y0 = b.y - b.h / 2; b.y1 = b.y + b.h / 2; } return b; }

  function thick3(b) { if (b.c) return b; if (b.w < THICK3) { b.w = THICK3; b.x0 = b.x - THICK3 / 2; b.x1 = b.x + THICK3 / 2; } if (b.h < THICK3) { b.h = THICK3; b.y0 = b.y - THICK3 / 2; b.y1 = b.y + THICK3 / 2; } return b; }

  function layoutRoom(r, stage) {
    const realStage = stage; if (stage === 4) stage = 2; // v1.22 왕도의 방 배치·장식은 우선 성채 규칙을 빌린다
    withSeed(r.seed, () => {
      const keyPts = []; // 문 앞, 텔레포터, 상자 등 비워 둘 자리
      for (const d in r.doors) if (r.doors[d] != null) keyPts.push(doorIn(d, 34));
      if (r.crack) keyPts.push(doorIn(r.crack.dir, 34));
      const fight = !!LAYOUT_BY[r.type], sh = r.shape, own = LAYOUT_SHAPE_POOL[sh];
      let pool = !fight ? (sh === 'glade' && r.type === 'start' ? ['glade1'] : ['open']) : own ? own.slice() : LAYOUT_BY[r.type].concat(r.type === 'combat' ? LAYOUT_BIG_EXTRA[sh] || [] : []);
      const sx = (A.x1 - A.x0) / 1000, sy = (A.y1 - A.y0) / 540, scaled = n => !LAYOUTS_SHAPE[n];
      // v3.19 큰 방(900×450 이상 전투방)에는 벽 · 웅덩이류가 반드시 하나 이상 — 4장은 구덩이가 잔해로 바뀌므로 벽(집 · 성벽)만 셈
      const big = fight && A.x1 - A.x0 >= 900 && A.y1 - A.y0 >= 450, rectOk = b => !b.c && (b.t === 'wall' || b.t === 'pit'); // v3.19 4장도 불탄 자리가 웅덩이 자리
      if (big) { const p2 = [...new Set(pool.concat(r.type === 'combat' ? [] : BIG_RECT))].filter(n => LAYOUT_RECT[n] === 2 || LAYOUT_RECT[n] === 1); if (p2.length) pool = p2; }
      let obs = [];
      for (let tries = 0; tries < 12 && pool.length; tries++) {
        const name = pool.splice(randi(0, pool.length - 1), 1)[0];
        obs = naturalize(LAYOUTS[name]().map(sp => scaled(name) ? mkObs(sp, sx, sy) : mkObs(sp)), name, stage === 2 || stage === 3 /* v3.26 3장 토템도 2장 기둥처럼 줄 맞춤 */).map(b => stage === 3 ? thick3(b) : realStage === 1 ? min1(b) : b).filter(b => !keyPts.some(p => obsHitL([b], p.x, p.y, Math.min(62, (Math.min(A.x1 - A.x0, A.y1 - A.y0)) * 0.22))));
        // 방 가운데(보상 상자·텔레포터 자리)는 비운다: 큰 벽·구덩이가 걸리면 다른 배치, 바위·기둥은 빼기 (v0.59)
        if (obs.some(b => !b.c && obsHitL([b], CX, CY - 10, CLEAR_R))) { obs = []; continue; }
        obs = obs.filter(b => !obsHitL([b], CX, CY - 10, CLEAR_R));
        if (stage === 3) { const sgD = (px, py, ax, ay) => { const vx = CX - ax, vy = CY - ay, L = vx * vx + vy * vy || 1, t = clamp(((px - ax) * vx + (py - ay) * vy) / L, 0, 1); return Math.hypot(px - ax - vx * t, py - ay - vy * t); }; // v3.26 바위 · 토템 등 둥근 장애물은 문 → 가운데 길을 막지 않게
          const drs = Object.keys(r.doors).filter(d => r.doors[d] != null).map(d => DOOR[d]); obs = obs.filter(b => !b.c || drs.every(q => sgD(b.x, b.y, q.x, q.y) > b.r + 24)); }
        if (big && !obs.some(rectOk)) { obs = []; continue; }
        // 둥근 장애물끼리 겹치지 않게
        obs = obs.filter((b, i) => !b.c || !obs.slice(0, i).some(o => o.c ? Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + (stage === 3 ? 30 : 10) : obsHitL([o], b.x, b.y, b.r + 6)));
        if (!obs.length && name !== 'open') continue;
        const nav = buildNav(obs), ok = keyPts.length < 2 || (() => { const dd = navFlood(nav, keyPts[0].x, keyPts[0].y); return keyPts.every(p => dd[navIdx(p.x, p.y)] >= 0); })();
        const center = navFlood(nav, CX, CY + 40);
        if (ok && keyPts.every(p => center[navIdx(p.x, p.y)] >= 0 || !nav[navIdx(CX, CY + 40)])) { r.layout = name; break; }
        obs = [];
      }
      if (r.type === 'start' && START_OBS[realStage]) { obs = START_OBS[realStage].map(sp => mkObs(sp)).filter(b => !keyPts.some(p => obsHitL([b], p.x, p.y, 40))); r.layout = 'start'; } // v3.20 들머리: 방 가운데 기준 좌우 대칭 고정 배치
      if (realStage <= 4 && r.type !== 'start') { // v3.19 같은 크기의 벽 · 웅덩이는 섞여 나올 수 있음 (3장: 우리 + 피웅덩이) (예: 벽 하나 + 웅덩이 하나, 벽 셋 + 웅덩이 하나) — 가늘고 긴 벽(폭 56px 미만)은 제외
        const RB = obs.filter(b => !b.c && (b.t === 'wall' || b.t === 'pit') && Math.min(b.w, b.h) >= 56);
        if (RB.length >= 2 && Math.random() < 0.6) { const sh = RB.slice().sort(() => Math.random() - 0.5), k = randi(1, RB.length - 1); for (let i = 0; i < k; i++) sh[i].t = sh[i].t === 'wall' ? 'pit' : 'wall'; }
      }
      if (realStage === 4) { // v1.23 왕도엔 구덩이 없음 — 그 자리엔 잔해·깨진 종이 줄지어 놓인다
        const add = [];
        const thin4 = b => b.t === 'pit' && (b.c || Math.min(b.w, b.h) < 56); // v3.19 폭 56px 이상 구덩이는 불탄 자리로 남고, 가는 것만 예전처럼 잔해 줄로
        for (const b of obs) if (thin4(b)) { const along = b.w >= b.h, L = along ? b.w : b.h, n = Math.max(1, Math.round(L / 70));
          for (let i = 0; i < n; i++) { if (n > 2 && Math.random() < 0.3) continue; const t = (i + 0.5) / n - 0.5 + rand(-0.12, 0.12) / n, rr = randi(11, 17), off = rand(-16, 16); add.push({ t: 'rock', c: true, x: Math.round((b.x + (along ? t * L : off)) / 2) * 2, y: Math.round((b.y + (along ? off : t * L)) / 2) * 2, r: rr }); } } // v2.91 한 줄로 반듯하게 늘어서지 않게
        obs = obs.filter(b => !thin4(b)).concat(add.filter(b => !obsHitL([{ t: 'x', c: true, x: CX, y: CY - 10, r: 0 }], b.x, b.y, CLEAR_R + b.r)));
      }
      if (stage === 3) for (const b of obs) {
        const sq = b.w <= 150 && b.h <= 150 && b.w / b.h > 0.5 && b.w / b.h < 2;
        const NO_TOWER3 = true; // v3.26 망루 삭제 (false로 두면 예전처럼 망루가 나옴)
        if (b.t === 'pit') { if (sq && !NO_TOWER3) { b.t = 'wall'; b.tower = true; } } // v3.19 네모난 작은 구덩이만 망루로 — 나머지는 피웅덩이로 남음
        else if (!NO_TOWER3 && b.t === 'wall' && sq && b.w >= 36 && Math.random() < 0.5) b.tower = true;
      }
      // v0.99 망루는 네 기둥만 막힌다 — 발판 아래로 지나갈 수 있음 (그림은 b, 판정은 기둥 4개)
      if (stage === 3) for (const b of obs.slice()) if (b.tower) { b.ghost = true; for (const [x, y] of [[b.x0 + 7, b.y0 + 2], [b.x1 - 7, b.y0 + 2], [b.x0 + 3, b.y1 - 4], [b.x1 - 3, b.y1 - 4]]) obs.push({ t: 'post', c: true, x, y, r: 5, of: b }); }
      // 특별한 방의 큰 소품은 막힌 자리 (v0.76)
      const box = (x0, y0, x1, y1) => obs.push({ t: 'prop', c: false, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, x0, y0, x1, y1 }), ring = (x, y, rr) => obs.push({ t: 'prop', c: true, x, y, r: rr });
      if (r.type === 'rest') ring(CX + SR_FIRE.dx, CY + SR_FIRE.dy, 18);
      r.obs = obs; r.nav = buildNav(obs);
      // 특수 지점
      const freeSpot = (cands) => cands.map(([u, v]) => U(u, v)).find(p => !obsHitL(obs, p.x, p.y, 34)) || U(.5, .5);
      if (r.hasTele) { // v1.90 방 가운데는 보상 상자·봉인 열쇠 자리 → 텔레포터는 비켜서 둠
        const okT = p => !obsHitL(obs, p.x, p.y, 34) && Math.hypot(p.x - CX, p.y - (CY - 10)) > 90 && Math.hypot(p.x - CX, p.y - (CY + 44)) > 60;
        r.tele = [[.25, .5], [.75, .5], [.3, .3], [.7, .7], [.7, .3], [.3, .7], [.5, .2], [.5, .82], [.15, .2], [.85, .8], [.15, .8], [.85, .2]].map(([u, v]) => U(u, v)).find(okT) || (() => { let best = null, bd = -1; for (let u = 0.15; u <= 0.86; u += 0.05) for (let v = 0.18; v <= 0.84; v += 0.06) { const q = U(u, v); if (obsHitL(obs, q.x, q.y, 34)) continue; const d = Math.min(Math.hypot(q.x - CX, q.y - (CY - 10)), Math.hypot(q.x - CX, q.y - (CY + 44)) + 30); if (d > bd) { bd = d; best = q; } } return best || freeSpot([[.25, .5], [.75, .5]]); })(); }
      if (SR_TELE[r.type]) r.tele = { x: CX + SR_TELE[r.type][0], y: CY + SR_TELE[r.type][1] }; // v1.11
      if (r.type === 'boss') { const far = q => !obsHitL(obs, q.x, q.y, 34) && (!r.tele || Math.hypot(q.x - r.tele.x, q.y - r.tele.y) > 80) && Math.hypot(q.x - CX, q.y - (CY - 10)) > 70; // v1.01 다음 스테이지 출구
        r.exitP = [[.5, .22], [.5, .78], [.3, .25], [.7, .25], [.22, .5], [.78, .5], [.3, .75], [.7, .75]].map(([u, v]) => U(u, v)).find(far) || U(.5, .22); }
      if (r.type === 'reward') r.chest = { x: CX, y: CY - 20, opened: false, kind: 'reward' };
      if (r.type === 'secret') { r.chest = { x: CX, y: CY - 10, opened: false, kind: 'secret' }; r.altars = [{ x: CX - 96, y: CY + 44, k: 'gear' }, { x: CX + 96, y: CY + 44, k: 'heart' }]; } // v2.02 피의 제단
      if (r.type === 'shop') {
        const mul = realStage === 4 ? 1.9 : stage === 2 ? 1.3 : stage === 3 ? 1.6 : 1;
        const all = [['meat', 100], ['orb', 45], ['vial', 55], ['gear', 650], ['iron', 30], ['armor', 220]].filter(([k]) => !(k === 'orb' && G && G.cls === 'priest')); // v2.00 방패 조각 · v3.83 성직자는 투지 결정 없음
        const pickd = [all.find(x => x[0] === 'meat'), all.find(x => x[0] === 'gear'), ['heartUp', 800], ...all.filter(x => x[0] !== 'meat' && x[0] !== 'gear').sort(() => Math.random() - 0.5).slice(0, 1)].sort((a, b) => a[1] - b[1]); // v2.02 빈 하트 그릇은 가게마다 하나
        r.shop = pickd.map(([k, p], i) => ({ k, price: Math.round(p * mul / 5) * 5, x: CX - 135 + i * 90, y: CY + 40, sold: false }));
      }
      // 방 꾸미기 설정과 서 있는 소품
      r.style = stage === 3
        ? { orc: true, ground: pick(['tread', 'tread', 'ring', 'none']), wall: Array.from({ length: 10 }, () => pick(['hide', 'hide', 'skull', 'skull', 'banner', 'spikes', 'none'])) }
        : stage === 1
        ? { path: pick(['wind', 'wind', 'wind', 'straight', 'straight', 'stones', 'brook', 'none']), ph: rand(0, 6), off: pick([-1, 1]) * rand(0.5, 1), ea: rand(0.04, 0.22), eb: rand(0.04, 0.22), ec: rand(0.06, 0.2), doors: Object.keys(r.doors).filter(d => r.doors[d] != null) }
        : { wall: Array.from({ length: 8 }, () => pick(['window', 'window', 'window', 'tapestry', 'tapestry', 'shieldSwords', 'shieldSwords', 'portrait', 'chains', 'skullNiche'])) };
      if ((SR_LAYOUT[r.type] && stage === 1) || r.type === 'seal') { r.style.path = 'none'; r.style.doors = []; } // v1.11 특별한 방엔 길 없음
      const brookSide = () => { if (r.style.path !== 'brook') return; const free = ['n', 's', 'w', 'e'].filter(d => r.doors[d] == null && !(r.crack && r.crack.dir === d)); if (!free.length) { r.style.path = 'wind'; return; } r.style.side = pick(free); };
      const spots = keyPts.concat(r.tele ? [r.tele] : [], r.chest ? [r.chest] : [], r.shop || [], r.type === 'rest' ? [{ x: CX + SR_FIRE.dx, y: CY + SR_FIRE.dy }] : []);
      if (stage === 1) brookSide();
      if (stage === 1 && (r.style.path !== 'none' || r.style.doors.length)) { // 길이 나무·덤불·연못 밑으로 지나가지 않게
        const RS0 = ROOMSTYLE, clash = () => { brookSide(); ROOMSTYLE = r.style; const cs = meadowCurves(); ROOMSTYLE = RS0; return cs.some(c => { for (let t = c.a; t < c.b; t += 4) { const m = c.at(t); const px = c.vert ? m : t, py = c.vert ? t : m; if (obsHitL(obs, px, py, c.kind === 'brook' ? 30 : 28) || (c.kind === 'brook' && (Math.hypot(px - CX, py - (CY - 10)) < CLEAR_R + 18 || spots.some(q => Math.hypot(px - q.x, py - q.y) < 46)))) return true; } return false; }); };
        for (let k = 0; k < 10 && clash(); k++) Object.assign(r.style, { path: pick(['wind', 'wind', 'straight', 'stones', 'brook']), ph: rand(0, 6), off: pick([-1, 1]) * rand(0.5, 1) });
        if (clash()) {
          r.style.path = 'straight'; r.style.ph = 0; r.style.off = 0;
          ROOMSTYLE = r.style; const safePaths = meadowCurves(); ROOMSTYLE = RS0;
          const blocksRoad = b => safePaths.some(c => { for (let t = c.a; t <= c.b; t += 4) { const m = c.at(t), px = c.vert ? m : t, py = c.vert ? t : m; if (obsHitL([b], px, py, 28)) return true; } return false; });
          const kept = obs.filter(b => !blocksRoad(b));
          if (big && !kept.some(rectOk)) { r.style.path = 'none'; r.style.doors = []; } // v3.19 큰 방의 벽 · 웅덩이가 길 때문에 다 빠지면 길을 없앰
          else { obs = kept; r.obs = obs; r.nav = buildNav(obs); }
        }
      }
      const pts = keyPts.slice(); pts.push({ x: CX, y: CY - 10, big: true });
      if (r.tele) pts.push(r.tele); if (r.chest) pts.push(r.chest); if (r.shop) pts.push(...r.shop, { x: CX, y: CY - 70 }, { x: CX + 30, y: CY - 70 }); if (r.type === 'rest') pts.push({ x: CX - 4, y: CY - 10 }); // 모닥불 옆 (불 자체는 막힌 자리라 연결 검사에서 빼야 소품이 지워지지 않는다)
      if (r.type === 'boss' && r.style.path === 'brook') r.style.path = 'wind'; // 보스 방에는 개울 없음
      if (stage === 1 && realStage === 1) r.style.pave = obs.some(b => !b.c && (b.t === 'wall' || (b.t === 'pit' && !b.brook && !b.pool))); // v3.19 폐허(벽)나 저수지가 있는 방만 옛 돌길, 나머지는 흙길
      if (r.type === 'seal') r.props = []; // v4.15 봉인 제단 방엔 소품 없음
      else if (r.type !== 'boss' || stage === 3) decorRoom(r, realStage, pts); else r.props = [];
      r.spritesN = spriteObsN(r); // v2.85 장애물 그림은 배치 때 한 번 만들어 그대로 씀 (점유 지도가 실제 그림으로 잼)
    });
  }

  const spriteObsN = R => R.obs.filter(b => !['pit', 'prop', 'drum', 'chest'].includes(b.t)).length;


  // ---------- 그리기: 바닥(문·구덩이), 구조물 스프라이트
  const FL_CACHE = [];
 // v2.35 최근 방 바닥 (v3.65 4개 → 8개 · 미리 그린 방도 여기에) (방 들어갈 때 바닥을 새로 그리던 60~90ms 멈춤 제거)
  function floorCached(R) {
    const m = G.stage === 1 && R.type !== 'forge' && R.type !== 'home' && R.type !== 'lab' && R.type !== 'archive' && R.type !== 'den' && R.type !== 'ruin', key = G.stage + ':' + R.id, i = FL_CACHE.findIndex(c => c.key === key && c.dun === G.dun);
    if (R.type !== 'forge' && R.type !== 'home' && R.type !== 'lab' && R.type !== 'archive' && R.type !== 'den' && R.type !== 'ruin' && i >= 0) { const c = FL_CACHE.splice(i, 1)[0]; FL_CACHE.unshift(c);
      ROOMSTYLE = R.style || { path: 'wind' }; CUR_ROOM = R;
      if (m) { fmg.clearRect(0, 0, W, H); fmg.drawImage(c.a, 0, 0); ffg.clearRect(0, 0, W, H); ffg.drawImage(c.b, 0, 0); FRONT_ON = true; } else { fg.clearRect(0, 0, W, H); fg.drawImage(c.a, 0, 0); }
      if (G) G.flatLights = c.fl || []; // v3.65 바닥 그림과 같이 만든 빛도 되살림
      return; }
    paintRoomFloor(R);
    if (R.type === 'forge' || R.type === 'home' || R.type === 'lab' || R.type === 'archive' || R.type === 'den' || R.type === 'ruin') return;
    let c = FL_CACHE.length >= 8 ? FL_CACHE.pop() : null; if (!c) c = { a: mkCanvas(W, H)[0], b: mkCanvas(W, H)[0] };
    c.key = key; c.dun = G.dun; const ga = c.a.getContext('2d'), gb = c.b.getContext('2d'); ga.clearRect(0, 0, W, H); gb.clearRect(0, 0, W, H);
    ga.drawImage(m ? floorM : floor, 0, 0); if (m) gb.drawImage(frontM, 0, 0); c.fl = G.flatLights || []; FL_CACHE.unshift(c);
  }

  function paintRoomFloor(R) {
    withSeed(R.seed, () => {
      ROOMSTYLE = R.style || { path: 'wind' }; CUR_ROOM = R;
      if (R.type === 'forge') { paintForgeOut(fg, R); return; } // v1.71 출장 대장간 야외 바닥
      if (R.type === 'home') { HOME.paint(fg, R); return; } // v2.55 시작 장소
      if (R.type === 'archive') { ARCH.paint(fg, R); return; } // v3.00 코코아의 기록 보관소
      if (R.type === 'lab') { TRUTH.paintLab(fg, R); return; } // v2.58 구덩이 실험실
      if (R.type === 'den') { DEN.paint(fg, R); return; } // v3.17 영수 명수의 안전 놀이터
      const ac = G.stage === 4;
      if (G.stage === 1) paintMeadowFloor(fmg); else if (G.stage === 3) { paintOrcFloor(fg, R); paintOrcWall(fg, R); } else { paintCastle.noRite = ac; paintCastle(fg); paintCastle.noRite = false; paintCastleWall(fg); if (R.type !== 'altar') { if (!ac) withDecor(fg, R, () => paintCastleDecor(fg, R)); } /* v2.89 4장은 21_ash4.js 바닥 자국 */ }
      const g = G.stage === 1 ? fmg : fg;
      for (const b of R.obs) if (b.t === 'pit') (G.stage === 1 ? paintPond : G.stage === 3 && typeof CAMP3 !== 'undefined' ? paintBlood : G.stage === 4 && typeof TOWN4 !== 'undefined' ? () => {} /* v3.19 불탄 자리는 바닥의 재 덧칠에 묻히지 않게 장애물 그림 쪽에서 맨 아래에 그림 */ : paintChasm)(g, b);
      if (G.stage === 2 && typeof KEEP2 !== 'undefined') for (const b of R.obs) if (b.t === 'wall' && fencedPit(b)) paintChasm(g, b); // v3.19 울타리 낭떠러지: 바닥은 낭떠러지, 울타리는 장애물 그림으로
      if (ac) ashCityFloor(fg, R); // v1.22 왕도: 성채 바닥을 재로 덮고 가운데 왕관 모자이크 — 문보다 먼저 깔아 문이 재에 묻히지 않게
      for (const d in R.doors) if (R.doors[d] != null && !hiddenDoor(R, d) && !(R.sealW && R.sealW.dir === d)) (G.stage === 1 ? paintDoorMeadow : G.stage === 3 ? paintDoorOrc : paintDoorCastle)(g, d);
      if (SR_LAYOUT[R.type]) srFloor(g, R); // v1.11
      if (R.tele) paintTelePad(g, R.tele);
      TRUTH.floor(g, R); // v2.59 벽의 인장 · 밀실 바닥 원
    });
  }

  // ---------- 방 그래픽 (v0.24): 게임 전체와 같은 도트 규칙 — 2px 칸, 검은 외곽선, 4단계 명암, 그라데이션 대신 디더링
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const dith = (x, y, lv) => lv * 16 > BAYER[(y & 3) * 4 + (x & 3)];
 // lv 0..1, 참이면 칠한다
  const mkGrid = (w, h) => Array.from({ length: h }, () => Array(w).fill('.'));

  const gAt = (g, x, y) => (g[y] && g[y][x]) || '.';

  function gOutline(g, ch = 'k', skip = '') {
    const out = g.map(r => r.slice());
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      if (g[y][x] !== '.') continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = gAt(g, x + dx, y + dy); if (c !== '.' && c !== ch && !skip.includes(c)) { out[y][x] = ch; break; } }
    }
    return out;
  }

  function gCanvas(g, pal) {
    const [c, cx] = mkCanvas(g[0].length * 2, g.length * 2);
    gPaint(cx, g, pal, 0, 0);
    return c;
  }

  function gPaint(cx, g, pal, x0, y0) {
    x0 = Math.round(x0 / 2) * 2; y0 = Math.round(y0 / 2) * 2;
    if (DEC && decBlock(cx, x0, y0, g[0].length * 2, g.length * 2)) return;
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) { const ch = g[y][x]; if (ch === '.' || !pal[ch]) continue; cx.fillStyle = pal[ch]; cx.fillRect(x0 + x * 2, y0 + y * 2, 2, 2); }
  }

  const fromRows = rows => { const w = Math.max(...rows.map(r => r.length)); return rows.map(r => r.padEnd(w, '.').split('')); };

  // 명암: 왼쪽 위에서 빛
  const shade4 = (dx, dy, r, j = 0.22) => { const v = (dx + dy * 1.1) / (r * 1.4) + rand(-j, j); return v < -0.5 ? 'h' : v < 0 ? 'l' : v < 0.5 ? 'd' : 'D'; };


  const STONE = { H: '#7a7488', k: '#0b0a0e', K: '#050407', h: '#5e5868', l: '#423d4c', d: '#2d2935', D: '#1c1922', m: '#3a5226', M: '#567234', w: '#a49c8e', W: '#d8d0c0', r: '#7a1820' };

  const LEAF = Object.assign({ k: '#07100a', r: '#b83040', y: '#e0c040', p: '#a070d0', t: '#3a2a1c', T: '#22180e' }, TREE_PAL.green);


  // --- 장애물 생성기 -------------------------------------------------
  // 초원 덤불 벽: 잎 뭉치를 겹쳐 쌓는다 (발자국 wc×hc칸 + 높이 HH칸)

  // 성채 기둥: 기둥머리·몸통(세로 4단 명암)·주춧돌, 부서진 것도 있다
  // 성채 무너진 벽: 윗면 벽돌 + 앞면 어두운 벽돌, 윗면 가장자리가 깨져 있다
  // ================================================================ v1.03 오브젝트 도트 다시 그리기 — 덩어리 대신 구조가 읽히게
  // 챕터 1 수풀: 둥근 덤불 여러 무더기(뒤→앞), 가장자리는 잎끝이 톡톡 튀어나오고, 안쪽은 잎 모양 무늬(밝은 칸+어두운 칸 짝)
  function genHedge(wc, hc) {
    const HH = 9, W0 = wc + 4, H0 = hc + HH + 4, g = mkGrid(W0, H0);
    const TONE = ['h', 'l', 'd', 'D'], tone = i => TONE[clamp(i, 0, 3)];
    const cl = [], n = Math.max(3, Math.round(W0 / 9) + Math.round(H0 / 14));
    for (let i = 0; i < n * 2; i++) { const R = rand(5, 8.5); cl.push({ x: rand(R * 0.7, W0 - R * 0.7), y: rand(R * 0.6 + 1, H0 - R * 0.75 - 2), R, ph: rand(0, 6) }); }
    for (let x = 4; x < W0 - 2; x += 7) cl.push({ x: x + rand(-1, 1), y: H0 - rand(6, 7.5), R: rand(5, 6.5), ph: rand(0, 6) });
    // 빈틈은 그늘로 칠하지 않고 그 자리에 작은 덤불을 더 놓아 메움 (충돌 영역이 다 덮이게)
    for (let it = 0; it < 600; it++) { let gap = null;
      for (let y = 8; y < H0 - 7 && !gap; y += 2) for (let x = 7; x < W0 - 7 && !gap; x += 2) if (!cl.some(c => Math.hypot(x - c.x, (y - c.y) * 1.12) < c.R * 0.95)) gap = { x, y }; // 안쪽만 (가장자리는 울퉁불퉁하게 둠)
      if (!gap) break; cl.push({ x: gap.x + rand(-0.5, 0.5), y: gap.y + rand(-0.5, 0.5), R: rand(4.5, 6), ph: rand(0, 6) }); }
    cl.sort((a, b) => a.y - b.y);
    const own = mkGrid(W0, H0);
    cl.forEach((c, ci) => {
      for (let y = 1; y < H0 - 1; y++) for (let x = 1; x < W0 - 1; x++) {
        const dx = x - c.x, dy = (y - c.y) * 1.12, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), edge = c.R * (1 + 0.1 * Math.sin(a * 6 + c.ph)) + (((x * 7 + y * 3) % 5 === 0) ? 0.6 : 0);
        if (d > edge) continue;
        const t = (dx * 0.62 + dy * 0.8) / c.R; let i = t < -0.5 ? 0 : t < 0.05 ? 1 : t < 0.55 ? 2 : 3;
        if (y > hc + 2) i += 1; // 앞면(세로)은 한 단계 어둡게
        if (d > edge - 1.1 && own[y][x] !== '.' && own[y][x] !== ci) i = 3; // 앞 무더기와 뒤 무더기 사이 그늘
        g[y][x] = tone(i); own[y][x] = ci;
      }
    });
    // 잎 무늬: 엇갈린 격자마다 밝은 칸 + 그 오른쪽 아래 어두운 칸
    for (let y = 2; y < H0 - 2; y += 2) for (let x = 2 + (y >> 1) % 3; x < W0 - 2; x += 3) {
      const c = g[y][x], j = TONE.indexOf(c); if (j < 0 || g[y + 1][x + 1] === '.') continue;
      if (j > 0) g[y][x] = TONE[j - 1]; const c2 = TONE.indexOf(g[y + 1][x + 1]); if (c2 >= 0 && c2 < 3) g[y + 1][x + 1] = TONE[c2 + 1];
    }
    // 꽃: 밝은 쪽에 작은 송이 몇 개만 (점 노이즈 대신 모아서)
    const fl = pick(['r', 'y', 'p']);
    for (let k = 0, tries = 0; k < Math.max(1, Math.round(W0 * H0 / 260)) && tries < 80; tries++) { const x = randi(3, W0 - 4), y = randi(2, hc + 2); if (g[y][x] !== 'h' && g[y][x] !== 'l') continue;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) if ('hl'.includes(g[y + dy][x + dx])) g[y + dy][x + dx] = dx || dy ? fl : 'y'; k++; }
    // 밑동: 그늘 + 줄기 + 풀잎
    for (let x = 2; x < W0 - 2; x++) { let y = H0 - 2; while (y > 0 && g[y][x] === '.') y--; if (y < 1) continue; g[y][x] = 'D'; if (x % 5 === 2 && y + 1 < H0 - 1) g[y + 1][x] = 't'; if (x % 4 === 1 && g[y - 1][x] !== '.') g[y - 1][x] = 'D'; }
    for (let x = 3; x < W0 - 3; x += randi(3, 5)) { let y = H0 - 2; while (y > 0 && g[y][x] === '.') y--; if (y > 2) { g[y][x] = 'l'; g[y - 1][x] = 'h'; } }
    return { g: gOutline(g), HH };
  }

  // 챕터 2 벽: 위는 판석 덮개(크기 제각각·이끼·금), 테두리 처마 그늘, 앞면은 크기 다른 벽돌마다 명암, 빠진 벽돌, 담쟁이, 밑동 이끼·돌부스러기, 가끔 찢어진 기사단 깃발
  function genWallBlock(wc, hc) {
    const HH = 12, W0 = wc + 2, H0 = hc + HH + 2, g = mkGrid(W0, H0);
    // 위: 판석
    for (let y = 1; y <= hc; y++) for (let x = 1; x <= wc; x++) g[y][x] = 'l';
    for (let y = 1; y <= hc;) { const rh = randi(3, 4); let x = 1;
      while (x <= wc) { const w = randi(4, 8);
        for (let yy = y; yy < Math.min(y + rh, hc + 1); yy++) for (let xx = x; xx < Math.min(x + w, wc + 1); xx++) {
          const top = yy === y, left = xx === x, right = xx === x + w - 1 || xx === wc, bot = yy === y + rh - 1;
          g[yy][xx] = (top || left) && !(right || bot) ? 'h' : right || bot ? 'D' : 'l';
        }
        if (w > 5 && Math.random() < 0.35) { let cx = x + randi(1, w - 2), cy = y; for (let k = 0; k < rh; k++) { if (g[cy] && g[cy][cx]) g[cy][cx] = 'd'; cx += pick([-1, 0, 1]); cy++; } } // 금
        x += w; }
      y += rh; }
    for (let k = 0; k < Math.max(1, wc * hc / 160); k++) { const mx = randi(2, wc - 1), my = randi(2, hc - 1), R0 = rand(1.5, 3); for (let y = 1; y <= hc; y++) for (let x = 1; x <= wc; x++) { const d = Math.hypot(x - mx, (y - my) * 1.3); if (d < R0 && dith(x, y, 1 - d / R0 + 0.2)) g[y][x] = d < R0 * 0.5 ? 'M' : 'm'; } }
    // 처마: 밝은 테 + 아래 짙은 그늘
    for (let x = 1; x <= wc; x++) { g[hc][x] = 'h'; g[hc + 1][x] = 'K'; }
    // 앞: 벽돌 (줄마다 2칸 벽돌 + 1칸 줄눈, 너비 제각각)
    for (let row = 0, y = hc + 2; y <= hc + HH; row++, y += 3) { let x = 1 - (row % 2) * randi(1, 3);
      while (x <= wc) { const w = randi(3, 6), shade = Math.random(), miss = Math.random() < 0.05;
        for (let xx = Math.max(1, x); xx < Math.min(x + w, wc + 1); xx++) for (let yy = y; yy < Math.min(y + 2, hc + HH + 1); yy++) {
          const last = xx === x + w - 1, lit = shade < 0.6; let c = last ? 'D' : yy === y ? (lit ? 'l' : 'd') : (lit ? 'd' : 'D'); if (!last && yy === y && xx === Math.max(1, x) && lit) c = 'h';
          if (miss && !last) c = yy === y ? 'K' : 'k';
          g[yy][xx] = c; }
        x += w; }
      if (y + 2 <= hc + HH) for (let x2 = 1; x2 <= wc; x2++) g[y + 2][x2] = y + 2 >= hc + HH - 1 ? 'K' : 'D'; }
    // 담쟁이: 처마에서 늘어진 줄기 1~2개
    for (let k = 0; k < (wc > 30 ? 2 : 1); k++) { if (Math.random() < 0.35) continue; let x = randi(3, wc - 3); const L = randi(5, HH - 2);
      for (let j = 0; j < L; j++) { const y = hc + 1 + j; g[y][x] = 'M'; if (j % 2 === 0 && x + 1 <= wc) g[y][x + 1] = 'm'; else if (x - 1 >= 1) g[y][x - 1] = 'm'; if (Math.random() < 0.3) x = clamp(x + pick([-1, 1]), 2, wc - 1); } }
    // 기사단 깃발 (넓은 벽에서 가끔): 찢어진 붉은 천 + 금빛 테
    if (wc >= 34 && Math.random() < 0.3) { const bx = randi(6, wc - 10), L = HH - 3;
      for (let j = 0; j < L; j++) for (let i = 0; i < 6; i++) { const torn = j === L - 1 && (i === 1 || i === 4); if (torn) continue; g[hc + 2 + j][bx + i] = i === 0 || i === 5 ? 'w' : j === 0 ? 'w' : (j + i) % 5 === 0 ? 'D' : 'r'; } }
    // 밑동: 이끼 · 돌부스러기
    for (let x = 1; x <= wc; x++) { if (Math.random() < 0.4) g[hc + HH][x] = pick(['m', 'M']); if (Math.random() < 0.18) g[hc + HH - 1][x] = 'm'; }
    // 덮개 가장자리 깨짐
    for (let x = 1; x <= wc; x++) if (Math.random() < 0.18) { g[1][x] = '.'; if (Math.random() < 0.4 && g[2]) g[2][x] = 'd'; }
    return { g: gOutline(g), HH };
  }


  // 성채 잔해: 작은 돌 여러 개 + 뼈
  // v2.81
  // 초원 바위 더미 (기존 rockBig/rockA를 2px로 조합)

  // --- 바닥: 구덩이 · 연못 · 길 · 텔레포터 -------------------------
  var genChasm; // v4.27 옛 본문 삭제 (16줄) — 지금 쓰는 본체는 js/maps/scenery12.js 에 있음

  const CHASM_PAL = Object.assign({}, STONE, { p: '#3a1e58' });

  function genPond(wc, hc, style = 'clear', shape = 'blob') {
    const W0 = wc + 14, H0 = hc + 18, g = mkGrid(W0, H0), cx = W0 / 2, cy = H0 / 2, rx = wc / 2, ry = hc / 2, a1 = rand(0, 6), a2 = rand(0, 6);
    const lobes = shape === 'lobes' ? [[-0.45, 0.12, 0.55], [0.42, -0.1, 0.58], [0, 0.05, 0.72]] : shape === 'kidney' ? [[-0.38, 0.05, 0.62], [0.36, -0.12, 0.64]] : null;
    const inside = (x, y) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, an = Math.atan2(dy, dx);
      if (lobes) return lobes.some(([ox, oy, r]) => ((dx - ox) / r) ** 2 + ((dy - oy) / r) ** 2 < 1 - 0.07 * Math.sin(an * 4 + a1));
      return dx * dx + dy * dy < 1 - 0.1 * Math.sin(an * 3 + a1) - 0.07 * Math.sin(an * 5 + a2);
    };
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (inside(x, y)) g[y][x] = 'W';
    // 가운데 작은 섬
    const isl = style === 'island' ? { x: cx + rand(-rx * 0.2, rx * 0.2), y: cy + rand(-ry * 0.1, ry * 0.15), r: Math.max(3, Math.min(rx, ry) * 0.32) } : null;
    if (isl) for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const e = ((x - isl.x) / isl.r) ** 2 + ((y - isl.y) / (isl.r * 0.7)) ** 2; if (e < 1 && g[y][x] === 'W') g[y][x] = e < 0.45 ? 'i' : e < 0.8 ? 'I' : 'B'; }
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
      if (g[y][x] !== 'W') continue;
      const up1 = !'Wiw'.includes(gAt(g, x, y - 1)) && gAt(g, x, y - 1) !== 'I', up2 = gAt(g, x, y - 2) === '.', up3 = gAt(g, x, y - 3) === '.';
      if (gAt(g, x, y - 1) === '.') g[y][x] = 'b'; else if (up2) g[y][x] = 'B'; else if (up3) g[y][x] = 'D';
      else { const t = (y - (cy + ry * 0.2)) / (ry * 0.4); if (t > 1 || (t > 0 && dith(x, y, t))) g[y][x] = 'w'; }
    }
    // 물결·달빛 줄기·녹조
    for (let i = 0; i < wc * hc / 100 + 1; i++) { const x = randi(3, W0 - 6), y = randi(4, H0 - 4); for (let k = 0; k < randi(2, 3); k++) if ('Ww'.includes(gAt(g, x + k, y)) && Math.random() < 0.65) g[y][x + k] = 'h'; }
    if (style !== 'swamp' && Math.random() < 0.3) { const mx = Math.round(cx + rand(-rx * 0.3, rx * 0.3)); for (let y = 3; y < H0 - 3; y += 4) for (let k = -1; k <= 1; k++) if ('Ww'.includes(gAt(g, mx + k + (y % 4 ? 1 : 0), y)) && Math.random() < 0.3) g[y][mx + k + (y % 4 ? 1 : 0)] = 'h'; }
    if (style === 'swamp') for (let i = 0; i < wc * hc / 60 + 3; i++) { const bx = rand(2, W0 - 2), by = rand(3, H0 - 2), br = rand(1.5, 4); for (let y = Math.floor(by - br); y <= by + br; y++) for (let x = Math.floor(bx - br * 1.5); x <= bx + br * 1.5; x++) { if (!'Ww'.includes(gAt(g, x, y))) continue; const e = ((x - bx) / (br * 1.5)) ** 2 + ((y - by) / br) ** 2; if (e < 1 && Math.random() < 1 - e * 0.6) g[y][x] = e < 0.35 ? 'o' : 'a'; } }
    // 수련 (맑은 물), 거품 (늪), 떠다니는 낙엽
    if (style === 'clear' || style === 'island') for (let i = 0; i < wc * hc / 90 + 1; i++) { const x = randi(3, W0 - 5), y = randi(5, H0 - 5); if (g[y][x] === 'W' && g[y][x + 1] === 'W' && g[y + 1][x] !== '.') { g[y][x] = 'L'; g[y][x + 1] = 'l'; g[y + 1][x] = 'L'; if (Math.random() < 0.4) g[y][x + 1] = 'f'; } }
    if (Math.random() < 0.35) for (let i = 0; i < wc * hc / 120 + 1; i++) { const x = randi(3, W0 - 4), y = randi(4, H0 - 4); if ('Ww'.includes(g[y][x])) g[y][x] = 'A'; }
    if (isl && Math.random() < 0.7) { const x = Math.round(isl.x), y = Math.round(isl.y) - 1; for (const [dx, dy, c] of [[-1, 0, 'L'], [0, -1, 'l'], [1, 0, 'L'], [0, 0, 'L'], [0, 1, 'k']]) if (g[y + dy]) g[y + dy][x + dx] = c; }
    const o = gOutline(g);
    // 물가: 갈대·풀 (늪은 갈대가 훨씬 많다), 돌 테두리 (바위 연못)
    const reedP = style === 'swamp' ? 0.45 : 0.18;
    for (let x = 1; x < W0 - 1; x++) for (let y = 1; y < H0 - 1; y++) {
      if (o[y][x] !== 'k') continue;
      if (style === 'rocky' && Math.random() < 0.22) { const w = randi(2, 3); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= w; dx++) { const yy = y + dy, xx = x + dx; if (!o[yy] || o[yy][xx] === undefined || 'WwDbBhLlfA'.includes(o[yy][xx])) continue; o[yy][xx] = dy === -1 || dx === -1 || dx === w || dy === 1 ? (o[yy][xx] === '.' || o[yy][xx] === 'k' ? 'K' : o[yy][xx]) : dx === 0 ? 'G' : dx === w - 1 ? 'd' : 'g'; } continue; }
      if (o[y - 1][x] !== '.') continue;
      if (Math.random() < reedP) { const h = randi(2, style === 'swamp' ? 6 : 4); for (let k = 1; k <= h; k++) if (o[y - k] && o[y - k][x] === '.') o[y - k][x] = k === h ? (style === 'swamp' && Math.random() < 0.5 ? 'T' : 'M') : 'R'; }
      else if (Math.random() < 0.25) o[y - 1][x] = 'm';
    }
    if (style === 'swamp') for (let x = 1; x < W0 - 1; x++) for (let y = 1; y < H0 - 1; y++) if ('Wwa'.includes(o[y][x]) && Math.random() < 0.01) { o[y][x] = 'R'; if (o[y - 1][x] !== '.') o[y - 1][x] = 'T'; }
    return o;
  }

  const POND_PALS = {
    clear: { W: '#13304c', w: '#1c4466', D: '#0c1a2c', h: '#456780' },
    island: { W: '#13304c', w: '#1c4466', D: '#0c1a2c', h: '#456780' },
    rocky: { W: '#0f2a46', w: '#18406a', D: '#081624', h: '#587b98' },
    swamp: { W: '#16221a', w: '#1e3024', D: '#0c140c', h: '#5a6a3a' },
  };

  const POND_PAL = { Y: '#a08a4a', K: '#0b0a0e', a: '#3a5a22', o: '#6a8a3a', A: '#c86a2a', I: '#2e5222', i: '#4a7a34', T: '#5a3a20', G: '#8a8494', g: '#6a6474', d: '#4a4554', k: '#081210', b: '#6e5236', B: '#4a3424', D: '#0c1a2c', W: '#13304c', w: '#1c4466', h: '#456780', L: '#3e6a2c', l: '#6a9a44', f: '#e8b8d0', R: '#4a6a2e', M: '#8aa84a', m: '#2e5222' };

  // 흙길 한 조각: dir 방향으로 이어지는 길, far 쪽은 디더링으로 어두워진다
  function genPath(wc, hc, vert, farSide) {
    const g = mkGrid(wc, hc), half = vert ? wc / 2 : hc / 2, len = vert ? hc : wc;
    for (let i = 0; i < len; i++) {
      const w = 5 + (Math.sin(i * 0.7) > 0.6 ? 1 : 0) + randi(0, 1);
      const span = Math.ceil(w * 1.4);
      for (let j = -span; j <= span; j++) {
        const x = vert ? Math.round(half + j) : i, y = vert ? i : Math.round(half + j);
        if (x < 0 || y < 0 || x >= wc || y >= hc) continue;
        const t = Math.abs(j + 0.5) / w;
        if (t < 0.5) { g[y][x] = Math.random() < 0.025 ? 'g' : Math.random() < 0.08 ? 'w' : 'b'; continue; }
        const lv = clamp((1.4 - t) / 0.9, 0, 1);
        if (dith(x, y, lv)) g[y][x] = Math.random() < 0.35 ? 'B' : 'b'; else if (dith(x + 1, y + 2, lv * 0.85)) g[y][x] = 'e';
      }
    }
    // 길가 풀
    for (let i = 0; i < len * 0.6; i++) { const x = randi(0, wc - 1), y = randi(0, hc - 1); if (g[y][x] === '.') g[y][x] = pick(['m', 'M', '.']); }
    // 먼 쪽 어둠
    for (let y = 0; y < hc; y++) for (let x = 0; x < wc; x++) {
      const t = farSide === 'n' ? 1 - y / hc : farSide === 's' ? y / hc : farSide === 'w' ? 1 - x / wc : x / wc;
      const lv = clamp((t - 0.35) / 0.55, 0, 1);
      if (lv > 0 && g[y][x] !== '.' && dith(x, y, lv)) g[y][x] = lv > 0.85 ? '.' : 'k';
    }
    return g;
  }

  const PATH_PAL = { e: '#3a4426', k: '#081008', b: '#62482e', w: '#7e6040', B: '#56402a', g: '#8a8478', m: '#2e5222', M: '#4a7a34' };

  function genTelePad() {
    const W0 = 19, H0 = 11, g = mkGrid(W0, H0), cx = 9, cy = 5;
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
      const dx = (x - cx) / 8.6, dy = (y - cy) / 4.6, e = dx * dx + dy * dy;
      if (e < 1) g[y][x] = e > 0.5 ? (y < cy ? 'l' : 'd') : e > 0.38 ? 'D' : 'K';
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, x = Math.round(cx + Math.cos(a) * 7.2), y = Math.round(cy + Math.sin(a) * 3.8); g[y][x] = 'r'; }
    return gOutline(g);
  }

  const TELE_PAL = Object.assign({}, STONE, { r: '#2a2840' });


  // --- 문 · 봉쇄 -------------------------------------------------------
  // 성채 북문: 아치형 돌문틀 + 위로 오르는 계단이 어둠 속으로
  function genArch() {
    const W0 = 27, H0 = 36, g = mkGrid(W0, H0), cx = 13, top = 12;
    const outer = (x, y) => y >= top ? x >= 1 && x <= 25 : Math.hypot(x - cx, (y - top) * 1.0) <= 12.5;
    const inner = (x, y) => y >= top ? x >= 4 && x <= 22 : Math.hypot(x - cx, (y - top)) <= 9.4;
    for (let y = 0; y < H0 - 1; y++) for (let x = 0; x < W0; x++) {
      if (!outer(x, y)) continue;
      if (inner(x, y)) {
        const fromBottom = H0 - 2 - y; // 계단: 아래 6칸만 밝다
        if (fromBottom < 8) g[y][x] = fromBottom % 3 === 0 ? 'l' : 'd';
        else g[y][x] = 'K';
        if (fromBottom >= 5 && fromBottom < 13 && g[y][x] === 'K' && dith(x, y, (13 - fromBottom) / 9)) g[y][x] = 'D';
      } else {
        const ang = Math.atan2(y - top, x - cx), seam = y < top ? Math.abs(Math.sin(ang * 5)) < 0.18 : (y - top) % 4 === 3;
        g[y][x] = seam ? 'D' : x < cx ? 'h' : 'l';
        if (y >= top && x > 22) g[y][x] = seam ? 'K' : 'd';
      }
    }
    for (let y = 0; y < 3; y++) for (let x = cx - 1; x <= cx + 1; x++) if (g[y][x] !== '.') g[y][x] = y === 0 ? 'h' : 'w';
    return gOutline(g);
  }

  // 성채 남·서·동문: 바닥 돌판이 밖으로 이어지며 어두워진다
  function genFloorExit(wc, hc, farSide) {
    const g = mkGrid(wc, hc);
    for (let y = 0; y < hc; y++) for (let x = 0; x < wc; x++) {
      const vert = farSide === 's', i = vert ? y : x, j = vert ? x : y, off = (Math.floor(i / 6) % 2) * 3;
      g[y][x] = i % 6 === 5 || (j + off) % 6 === 5 ? 'D' : (i % 6 === 0 ? 'l' : 'd');
      const t = farSide === 's' ? y / hc : farSide === 'w' ? 1 - x / wc : x / wc, lv = clamp((t - 0.15) / 0.7, 0, 1);
      if (dith(x, y, lv)) g[y][x] = 'K';
    }
    return g;
  }

  function genDoorPost(h) { const g = mkGrid(5, h + 2); for (let y = 1; y <= h; y++) for (let x = 1; x <= 3; x++) g[y][x] = y === 1 ? 'h' : (y - 1) % 4 === 0 ? 'D' : x === 1 ? 'h' : x === 2 ? 'l' : 'd'; return gOutline(g); }

  // 쇠창살 (n/s는 세로 창살, w/e는 가로)
  function genBars(wc, hc, vert) {
    const g = mkGrid(wc, hc);
    for (let y = 0; y < hc; y++) for (let x = 0; x < wc; x++) {
      const along = vert ? x : y, cross = vert ? y : x, L = vert ? hc : wc;
      if (along % 4 === 1) g[y][x] = 'G'; else if (along % 4 === 2) g[y][x] = 'g'; else if (along % 4 === 3) g[y][x] = 'k';
      if (cross === Math.floor(L * 0.28) || cross === Math.floor(L * 0.68)) g[y][x] = along % 4 === 1 ? 'W' : 'g';
      if (vert && y === hc - 1 && along % 4 !== 1 && along % 4 !== 2) g[y][x] = '.';
    }
    return g;
  }

  const BAR_PAL = { k: '#0b0a0e', g: '#4a4656', G: '#7a7488', W: '#a49cb0' };

  const WOOD_BAR = { k: '#0b0806', g: '#553620', G: '#8a6034', W: '#e0d6c4' };

  // 가시덤불: v3.49 네모난 띠 대신 울퉁불퉁한 덤불 덩어리 — 덩굴 뭉치(둥근 덩어리 여럿) · 위는 잎이 빛을 받고 아래로 갈수록 어둡게 · 겉으로 삐죽 나온 가시 · 덩어리를 가로지르는 굵은 덩굴 · 열매 몇 알
  function genThorns(wc, hc, vert) {
    const g = mkGrid(wc, hc), span = vert ? wc : hc, thick = vert ? hc : wc, at = (u, v) => vert ? [u, v] : [v, u];
    const set = (u, v, c) => { const [x, y] = at(u, v); if (x >= 0 && y >= 0 && x < wc && y < hc) g[y][x] = c; }, get = (u, v) => { const [x, y] = at(u, v); return x >= 0 && y >= 0 && x < wc && y < hc ? g[y][x] : '#'; };
    // 둥근 덤불 덩어리를 두 줄로 엇갈려 쌓음 (뒤 → 앞 순서, 앞 덩어리 가장자리엔 어두운 테 → 덩어리마다 구분)
    const n = Math.max(3, Math.round(span / 5)), blobs = [];
    for (let i = 0; i < n; i++) { const r = Math.min(thick / 2 - 1.2, span / n * 0.78) * rand(0.86, 1.04);
      blobs.push({ u: 1 + (i + 0.5) * (span - 2) / n + rand(-0.6, 0.6), v: thick / 2 + (i % 2 ? 1 : -1) * thick * 0.13 + rand(-0.5, 0.5), r }); }
    blobs.sort((p, q) => (vert ? p.v - q.v : p.u - q.u));
    for (const B of blobs) for (let v = 0; v < thick; v++) for (let u = 0; u < span; u++) {
      const nu = (u + 0.5 - B.u) / B.r, nv = (v + 0.5 - B.v) / B.r, d = Math.hypot(nu, nv); if (d > 1) continue;
      const [sx, sy] = vert ? [nu, nv] : [nv, nu], lit = -(sx * 0.55 + sy * 0.85), dz = ((u * 3 + v * 5) % 4) / 10 - 0.15; // 왼쪽 위에서 빛 · 잔 디더
      set(u, v, d > 0.86 ? 'V' : lit + dz > 0.42 ? 'l' : lit + dz > 0 ? 'L' : lit + dz > -0.45 ? 'v' : 'V'); }
    // 덩어리를 가로지르는 굵은 덩굴 두세 가닥 (위에 겹침)
    for (let k = 0; k < 3; k++) { const ph = rand(0, 6), base = thick * (0.3 + k * 0.2); for (let u = 0; u < span; u++) { const v = Math.round(base + Math.sin(u * 0.5 + ph) * 1.4); if (get(u, v) !== '.' && get(u, v) !== '#') { set(u, v, 'v'); if (get(u, v + 1) !== '.' && get(u, v + 1) !== '#') set(u, v + 1, 'V'); } } }
    // 겉으로 삐죽 나온 가시
    for (let v = 0; v < thick; v++) for (let u = 0; u < span; u++) if (get(u, v) === '.') { let nb = 0; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = get(u + du, v + dv); if (q !== '.' && q !== '#' && q !== 't') nb++; } if (nb === 1 && rand(0, 1) < 0.45) { set(u, v, 't'); const du = u - (vert ? 0 : 0); } } // v3.49 가시 더 많이
    for (let v = 0; v < thick; v++) for (let u = 0; u < span; u++) if ((get(u, v) === 'v' || get(u, v) === 'V') && rand(0, 1) < 0.07) set(u, v, 't'); // 덤불 안쪽에도 가시
    // 열매
    for (let i = 0; i < Math.max(2, span / 8); i++) { const u = randi(2, span - 3), v = randi(1, thick - 2); if (get(u, v) === 'L' || get(u, v) === 'v') set(u, v, 'r'); }
    return gOutline(g, 'k', 't');
  }

  const THORN_PAL = { k: '#070a04', V: '#1e2610', v: '#3e4a20', t: '#c8b888', L: '#2e5222', l: '#5a8a3a', r: '#c03040' };

  // 보스 문장: 붉은 해골
  const SIGIL = fromRows(['..kkkkkk..', '.krrRRrrk.', 'krRRRRRRrk', 'krkkRRkkrk', 'krkKRRkKrk', 'krRRkkRRrk', '.krRRRRrk.', '..kRkRkRk.', '...kkkkk..']);

  const SIGIL_PAL = { k: '#1a0408', K: '#ff5060', r: '#7a1020', R: '#c02838' };

  // 상자
  const CHEST_C = fromRows(["..kkkkkkkkkkkkkk..", ".kyYwwywwwwywwYyk.", "kyYwwbywwwwybwwYyk", "kybbbbybbbbybbbbyk", "kyBbbbyBbbbyBbbByk", "kkkkkkkkYYkkkkkkkk", "kyYbbbykYYkybbbYyk", "kybbbbykyykybbbbyk", "kybBbbybkkbybbBbyk", "kybbbbybbbbybbbbyk", "kyBbbbyBbbbyBbbByk", "kybbbbybbbbybbbbyk", "kyYBBBByBBByBBBYyk", "kkkkkkkkkkkkkkkkkk"]);
 // v2.32 보물상자 다시 (18×14칸 · 둥근 뚜껑 · 쇠띠 · 자물쇠)
  const CHEST_O = fromRows(["..kkkkkkkkkkkkkk..", ".kyBbbybbbbybbByk.", "kyBKKKKKKKKKKKKByk", "kyKKKKKKKKKKKKKKyk", "kkkkkkkkkkkkkkkkkk", "kyKKKoKKKKKKoKKKyk", "kyYbbbykYYkybbbYyk", "kybbbbykyykybbbbyk", "kybBbbybkkbybbBbyk", "kybbbbybbbbybbbbyk", "kyBbbbyBbbbyBbbByk", "kybbbbybbbbybbbbyk", "kyYBBBByBBByBBBYyk", "kkkkkkkkkkkkkkkkkk"]);

  const CHEST_PAL = {"k": "#0b0a0e", "K": "#140c06", "w": "#a87e52", "b": "#7a5434", "B": "#4e3420", "y": "#b88a30", "Y": "#f0d070", "o": "#ffd34d"};

  const CHEST_PAL_B = {"k": "#0b0a0e", "K": "#160608", "w": "#c03a42", "b": "#7e2028", "B": "#4a1016", "y": "#e0a830", "Y": "#fff0a0", "o": "#ffe080"};
 // 보스 전리품 상자: 핏빛 칠 · 금 장식
  const CHEST_PAL_S = {"k": "#0b0a0e", "K": "#120a1c", "w": "#9a7ac0", "b": "#5a3e84", "B": "#34224e", "y": "#a890d8", "Y": "#f4e8ff", "o": "#f0d8ff"};
 // 잊힌 틈새 상자: 보랏빛
  // 상인: 두건 쓴 떠돌이 상인과 짐수레
  // v2.93 상인 「살구」: 왕관앵무 수인 (크림 노랑 몸 · 노란 얼굴 · 주황 볼 · 세로 눈 · 큰 등짐과 침낭 · 한쪽 날개를 펼쳐 손님을 반김)
  const MERCHANT_ROWS = ['.'.repeat(20)].concat(["...Yy.............", "....yY.Yy.........", "rRRr.yYyY.YPPP....", "rSSr..yYyyYQQPP...", ".PP..gyYYyg.PcP...", ".PPPgyYYYYygPPQ...", ".QPgYYYYYYYYgPP...", ".PPgYeYYYeYYgPP...", ".PPooEYbbEYooPP...", ".QPgoYYBBYYogPdW..", ".PP.gyYYYYygGWWdW.", ".PdGPgcCcgPGWWdWd.", "..dWPggcggPdWdWd..", "..dWggggggg.d.d...", "...ddggggg........", "......ggg.........", "......l.l.........", ".....lL.lL........"].map(r => '.' + r + '.'));
 // 바깥 1칸 여백 (외곽선 자리)
  const MERCHANT_PAL = {"k": "#0b0a0e", "y": "#f0cc40", "Y": "#fbe680", "o": "#e8703a", "b": "#b8a8a0", "B": "#7a6a66", "e": "#141014", "w": "#ffffff", "g": "#ead79a", "G": "#f8eecc", "d": "#c0a45c", "c": "#e8902a", "C": "#9a5210", "P": "#7a4e2c", "Q": "#a8744a", "E": "#6a3a22", "R": "#b04038", "S": "#7a2828", "r": "#e0c8a0", "W": "#dcc078", "l": "#d4a098", "L": "#9a6a62"};

  // 장면: wing 펼친 날개를 한 칸 들어 퍼덕임 · crest 볏 끝이 한 칸 흔들림 · blink 눈 감음
  function merchantGrid(wing, crest, blink) {
    const g = MERCHANT_ROWS.map(r => r.split(''));
    if (wing) { const mv = []; for (let y = 10; y <= 14; y++) for (let x = 12; x < 20; x++) if ('WdG'.includes(g[y][x])) { mv.push([y, x, g[y][x]]); g[y][x] = '.'; } for (const [y, x, c] of mv) g[y - 1][x] = c; }
    if (crest) { for (const y of [1, 2]) { const r = g[y]; for (let x = 8; x >= 3; x--) if ('yY'.includes(r[x]) && r[x + 1] === '.') { r[x + 1] = r[x]; r[x] = '.'; } } }
    if (blink) for (const x of [6, 10]) { g[8][x] = 'Y'; g[9][x] = 'e'; }
    return gOutline(g);
  }

  const merchantArt = (wing, crest, blink) => art('merch' + (+wing) + (+crest) + (+blink), () => gCanvas(merchantGrid(wing, crest, blink), MERCHANT_PAL));

  const MERCHANT = merchantGrid(false, false, false);
 // 예전 그림 자리 (노점 · 수레 장면)
  const STAND = fromRows(['kkkkkkkkkkk', 'kwwwwwwwwwk', 'kbbbbbbbbbk', 'kbBkkkkkBbk', 'kbBk...kBbk', 'kkkk...kkkk']);

  const STAND_PAL = { k: '#0b0a0e', w: '#8a6a48', b: '#6a4a30', B: '#4a3220' };

  const GEARBOX = fromRows(["....kk....kk....", "...kRRk..kRRk...", "..kRrRRkkRRrRk..", "..kRrrRkkRrrRk..", "...kRRRooRRRk...", ".kkkkkkRRkkkkkk.", "kWLLLLkRrkLLLLdk", "kLlLLLkRrkLLLldk", "kkkkkkkRrkkkkkkk", ".kBBpBkRrkBpBbk.", ".kBBBBkRrkBBbbk.", ".kBpBBkRrkBBpbk.", ".kBBBBkRrkBBbbk.", ".kBBBpkRrkpBbbk.", ".kbbbbkrrkbbbbk.", ".kkkkkkkkkkkkkk."]);
 // v2.38 장비 꾸러미(선물상자) 16칸 · 리본 매듭 · 물방울 무늬
  const GEARBOX_PAL = {"k": "#0b0a0e", "R": "#ffd34d", "r": "#b08020", "o": "#fff6c8", "W": "#ff9aa0", "L": "#e05060", "l": "#a83040", "d": "#6a1828", "B": "#c8404e", "b": "#7a1e2e", "p": "#ff8a90"};

  const IRONORE = fromRows(["...kkkk.....", "..kNnnnkk...", ".kNnTSnnnk..", "kNnSTsnunnk.", "knnsnnnnTSk.", "knunnTSnsnNk", "kNnnSsnnnNNk", ".kNNnnnuNNk.", "..kkNNNNkk..", "....kkkk...."]);
 // v2.32 철광석 다시
  const IRONORE_PAL = { k: '#0b0a0e', n: '#6a6470', N: '#45404c', S: '#a8b8c8', s: '#6a7a8c', T: '#e8f0f8', u: '#b06a3a' };


  const artCache = {};

  const art = (key, fn) => artCache[key] || (artCache[key] = fn());


  // --- 바닥에 찍기 -----------------------------------------------------
  function paintBlood(g, b) { const c = CAMP3.bloodPool(b.w, b.h, (Math.random() * 1e6) | 0); g.drawImage(c, (Math.round(b.x0) & ~1) - c.pad * 2, (Math.round(b.y0) & ~1) - c.pad * 2); }
 // v3.19 3장 피웅덩이
  function paintChasm(g, b) { gPaint(g, genChasm(Math.round(b.w / 2), Math.round(b.h / 2)), CHASM_PAL, b.x0 - 2, b.y0 - 2); }

  // 샘물 웅덩이 (손으로 그린 3가지 크기): 흙 둑, 가운데 솟는 물결, 돌·수련·갈대
  const SPRINGS = {
    springS: fromRows([".....kkkkkk.....", "...kkbbbbbbkk...", "..kbBBBBBBBBbk..", ".kBDDDDDDDDDDBk.", ".kDWWWWhhWWWWDk.", "kgWWWWhWWhWWWWkM", "kGgWWWWhhWWWwwkm", ".kdwwwwwwwwwwk..", "..kkwwwwwwwkk...", "....kkkkkkk....."]),
    springM: fromRows(["........kkkkkk........", ".....kkkbbbbbbkkk.....", "...kkbbBBBBBBBBbbkk...", "..kbBBDDDDDDDDDDBBbk..", ".kGBDDWWWWWWWWWWDDBk..", "kGgdDWWWWWhhhWWWWWDk.R", "kgdkWWWWWhWWWhWWWWWkRY", ".kmWWLlWWWhhhWWWWWwkR.", ".kMwLLWWWWWWWWWwwwwk..", "..kwwwwwwwwwwwwwwwkM..", "..kkwwwwwwwwwwwwwkkm..", "....kkkwwwwwwwkkk.....", ".......kkkkkkk........"]),
    springL: fromRows(["..........kkkkkkkk..........", ".......kkkbbbbbbbbkkk.......", "....kkkbbBBBBBBBBBBbbkkk....", "...kbbBBBDDDDDDDDDDBBBbbk...", "..kGgBDDDDWWWWWWWWDDDDBBk...", ".kGGgdDWWWWWWWWWWWWWWDDBk.RY", "kGggdkWWWWWWhhhhWWWWWWWDk.R.", "kgddkWWWWWWhWWWWhWWWWWWWkkR.", ".kkmWWLlWWWhWWWWhWWWGgWWWkk.", ".kMWWLLWWWWWhhhhWWWWdkWWWk..", "..kmwwwWWWWWWWWWWWWWWWwwwk..", "..kMwwwwwwwwWWWWWwwwwwwwkGgk", "...kkwwwwwwwwwwwwwwwwwkkgddk", ".....kkwwwwwwwwwwwwwkk.kkkk.", ".......kkkkkkkkkkkkk........"]),
  };

  function paintPool(g, b) {
    withSeed(b.seed, () => {
      if (b.pool === 'poolM') { const sp = SPRINGS[pick(['springM', 'springL'])], f = Math.random() < 0.5 ? sp.map(r => r.slice().reverse()) : sp; gPaint(g, f, POND_PAL, b.x - f[0].length, b.y - f.length + 2); return; }
      const wc = b.pool === 'poolL' ? 34 : 48, hc = b.pool === 'poolL' ? 18 : 26, style = pick(['clear', 'clear', 'rocky', 'swamp', b.pool === 'poolXL' ? 'island' : 'clear']);
      const gr = genPond(wc, hc, style, pick(['blob', 'blob', 'kidney'])), pal = Object.assign({}, POND_PAL, POND_PALS[style]);
      // 가운데 솟는 물결
      const cx = Math.round(gr[0].length / 2), cy = Math.round(gr.length / 2);
      if (style !== 'island') for (const [dx, dy] of [[-2, 0], [2, 0], [-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) if ('Ww'.includes(gAt(gr, cx + dx, cy + dy))) gr[cy + dy][cx + dx] = 'h';
      gPaint(g, gr, pal, b.x - gr[0].length, b.y - gr.length);
    });
  }

  function paintPond(g, b) {
    if (b.brook) return;
    if (b.pool) return paintPool(g, b);
    if (typeof RUIN1 !== 'undefined') { const c = RUIN1.reservoir(b.w, b.h, (Math.random() * 1e6) | 0); g.drawImage(c, (Math.round(b.x0) & ~1) - 12, (Math.round(b.y0) & ~1) - 12); return; } // v3.19 큰 연못 → 폐허 저수지 (작은 물웅덩이 M · L · XL은 그대로)
    const wc = Math.round(b.w / 2), hc = Math.round(b.h / 2), style = pick(wc >= 50 && hc >= 30 ? ['clear', 'clear', 'swamp', 'rocky', 'island', 'island'] : ['clear', 'swamp', 'rocky']), shape = pick(wc > hc * 1.6 ? ['blob', 'kidney', 'lobes'] : ['blob', 'blob', 'kidney']); gPaint(g, genPond(wc, hc, style, shape), Object.assign({}, POND_PAL, POND_PALS[style]), b.x0 - 6, b.y0 - 6); }

  // 텔레포터 마법진 (v0.62): 바깥 고리 · 룬 띠 · 안쪽 고리 · 육망성 · 가운데 원. 'a'=고리 'b'=별 'c'=룬 'o'=가운데
  const MC_W = 36, MC_H = 18;

  function genMagicCircle() {
    const g = mkGrid(MC_W, MC_H), cx = (MC_W - 1) / 2, cy = (MC_H - 1) / 2, RX = MC_W / 2 - 0.6, RY = MC_H / 2 - 0.6;
    for (let y = 0; y < MC_H; y++) for (let x = 0; x < MC_W; x++) {
      const e = Math.hypot((x - cx) / RX, (y - cy) / RY);
      if (e <= 1 && e > 0.88) g[y][x] = 'a';
      else if (e <= 0.68 && e > 0.58) g[y][x] = 'a';
      else if (e <= 0.18) g[y][x] = 'o';
    }
    const line = (x0, y0, x1, y1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (g[y] && g[y][x] === '.') g[y][x] = 'b'; } };
    for (const off of [-Math.PI / 2, Math.PI / 2]) { const v = [0, 1, 2].map(i => ({ x: cx + Math.cos(off + i * TAU / 3) * RX * 0.58, y: cy + Math.sin(off + i * TAU / 3) * RY * 0.58 })); for (let i = 0; i < 3; i++) line(v[i].x, v[i].y, v[(i + 1) % 3].x, v[(i + 1) % 3].y); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.round(cx + Math.cos(a) * RX * 0.78), y = Math.round(cy + Math.sin(a) * RY * 0.78); if (g[y]) { g[y][x] = 'c'; if (i % 2 === 0 && g[y][x + 1] === '.') g[y][x + 1] = 'c'; } }
    return g;
  }

  function paintTelePad(g, p) { // 바닥에 새겨진 마법진 (꺼진 상태)
    const mc = genMagicCircle().map(r => r.map(c => c === '.' ? '.' : c === 'a' || c === 'o' ? 'K' : c === 'c' ? 'r' : 'D'));
    gPaint(g, mc, Object.assign({}, TELE_PAL, { K: '#121019', D: '#1c1a26', r: '#2a3450' }), p.x - MC_W, p.y - MC_H);
  }

  // 켜진 마법진: 고리·별·룬이 빛나고 룬 점이 고리를 따라 돈다
  function drawMagicCircle(p) {
    const on = 0.65 + 0.35 * Math.sin(time * 3.2), x0 = (Math.round(p.x) - MC_W) & ~1, y0 = (Math.round(p.y) - MC_H) & ~1;
    const glow = art('mcGlow', () => gCanvas(genMagicCircle(), { a: '#9fd2ff', b: '#6fa8ff', c: '#e8f6ff', o: '#bfe2ff' }));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.45 + 0.35 * on; ctx.drawImage(glow, x0, y0);
    ctx.globalAlpha = 1;
    const cx = p.x, cy = p.y - 1;
    for (let i = 0; i < 10; i++) { const a = time * 0.9 + i / 10 * TAU; ctx.fillStyle = i % 2 ? 'rgba(220,240,255,.95)' : 'rgba(140,190,255,.9)'; ctx.fillRect((Math.round(cx + Math.cos(a) * (MC_W - 2)) & ~1), (Math.round(cy + Math.sin(a) * (MC_H - 1)) & ~1), 2, 2); }
    for (let i = 0; i < 6; i++) { const a = -time * 1.6 + i / 6 * TAU; ctx.fillStyle = 'rgba(200,230,255,.8)'; ctx.fillRect((Math.round(cx + Math.cos(a) * MC_W * 0.36) & ~1), (Math.round(cy + Math.sin(a) * MC_H * 0.36) & ~1), 2, 2); }
    ctx.restore();
  }

  // 빛기둥: 마법진에서 위로 솟는 디더링 빛 + 오르내리는 밝은 띠 (엔티티 위에 더한다)
  function drawExit(p) { // v1.01 다음 스테이지 출구: 텔레포터(푸른색)와 구분되는 핏빛·금빛 마법진
    const on = 0.65 + 0.35 * Math.sin(time * 3.6), x0 = (Math.round(p.x) - MC_W) & ~1, y0 = (Math.round(p.y) - MC_H) & ~1;
    const glow = art('mcGlowExit', () => gCanvas(genMagicCircle(), { a: '#ffb060', b: '#d0402a', c: '#fff0c0', o: '#ffd080' }));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.4 * on; ctx.drawImage(glow, x0, y0); ctx.globalAlpha = 1;
    for (let i = 0; i < 12; i++) { const a = -time * 1.1 + i / 12 * TAU; ctx.fillStyle = i % 3 ? 'rgba(255,120,60,.9)' : 'rgba(255,230,160,.95)'; ctx.fillRect(Math.round(p.x + Math.cos(a) * (MC_W - 2)) & ~1, Math.round(p.y - 1 + Math.sin(a) * (MC_H - 1)) & ~1, 2, 2); }
    ctx.restore();
  }

  const RGBAQ = new Map();
 const rgbaQ = (c, a) => { const q = Math.round(a * 40), k = c + q; let v = RGBAQ.get(k); if (!v) { v = `rgba(${c},${q / 40})`; RGBAQ.set(k, v); } return v; };
 // v1.78 색 문자열 캐시 (알파 1/40 단위)
  function drawExitPillar() {
    const R = G.dun && G.dun.cur; if (!R || !R.exit) return;
    const p = R.exit, H0 = 150, w0 = 44, pulse = 0.8 + 0.2 * Math.sin(time * 5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let y = 0; y < H0; y += 2) { const k = 1 - y / H0, hw = Math.round((w0 / 2) * (0.5 + 0.5 * k) + Math.sin(time * 7 + y * 0.25)) & ~1;
      for (let x = -hw; x < hw; x += 2) { const edge = Math.abs(x + 1) / hw, lv = Math.min(1, (0.35 + k) * (1 - edge * 0.7) * pulse); if (!dith((x + 64) >> 1, (y + Math.floor(time * 26)) >> 1, lv)) continue;
        ctx.fillStyle = edge < 0.35 ? rgbaQ('255,236,190', 0.25 + 0.6 * k) : rgbaQ('230,70,40', 0.25 + 0.5 * k); ctx.fillRect((Math.round(p.x) + x) & ~1, (Math.round(p.y - 2) - y) & ~1, 2, 2); } }
    for (let i = 0; i < 3; i++) { const yy = (time * 60 + i * H0 / 3) % H0; ctx.fillStyle = `rgba(255,220,160,${0.55 * (1 - yy / H0)})`; ctx.fillRect((Math.round(p.x) - 10) & ~1, Math.round(p.y - 2 - yy) & ~1, 20, 2); }
    ctx.restore();
    if (Math.random() < 0.7) G.parts.push({ x: p.x + rand(-16, 16), y: p.y - rand(0, 8), vx: rand(-5, 5), vy: -rand(50, 110), t: rand(0.5, 1.0), c: pick(['#ffb060', '#ff6a3a', '#fff0c0']), g: 0, glow: true });
  }

  function drawTelePillar() {
    const R = G.dun && G.dun.cur; if (!R || !R.tele || !R.cleared) return;
    const p = R.tele, H0 = 120, w0 = 40, pulse = 0.8 + 0.2 * Math.sin(time * 4.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const L = pxLayer((Math.round(p.x) - w0 / 2 - 4) & ~1, (Math.round(p.y - 2) - H0 - 2) & ~1, w0 + 10, H0 + 6, true); // v1.17 한 장으로
    for (let y = 0; y < H0; y += 2) {
      const k = 1 - y / H0, hw = Math.round((w0 / 2) * (0.55 + 0.45 * k) + Math.sin(time * 6 + y * 0.2)) & ~1;
      for (let x = -hw; x < hw; x += 2) {
        const edge = Math.abs(x + 1) / hw, lv = Math.min(1, (0.35 + k) * (1 - edge * 0.7) * pulse);
        if (!dith((x + 64) >> 1, (y + Math.floor(time * 20)) >> 1, lv)) continue;
        if (edge < 0.35) L.rect((Math.round(p.x) + x) & ~1, (Math.round(p.y - 2) - y) & ~1, 2, 2, 225, 242, 255, 0.25 + 0.6 * k);
        else L.rect((Math.round(p.x) + x) & ~1, (Math.round(p.y - 2) - y) & ~1, 2, 2, 110, 170, 255, 0.2 + 0.5 * k);
      }
    }
    L.flush();
    for (let i = 0; i < 2; i++) { const yy = ((time * 50 + i * H0 / 2) % H0); ctx.fillStyle = `rgba(230,245,255,${0.5 * (1 - yy / H0)})`; ctx.fillRect((Math.round(p.x) - 8) & ~1, (Math.round(p.y - 2 - yy)) & ~1, 16, 2); }
    ctx.restore();
    if (Math.random() < 0.6) G.parts.push({ x: p.x + rand(-14, 14), y: p.y - rand(0, 8), vx: rand(-4, 4), vy: -rand(40, 90), t: rand(0.5, 1.0), c: pick(['#bfe2ff', '#9fd2ff', '#ffffff']), g: 0, glow: true });
  }

  // v2.21 2~4장 좌우 문: 벽을 뚫고 밖으로 이어지는 통로 (위 벽면·바닥 타일·아래 벽 윗면 + 문턱 계단, 밖으로 갈수록 어둠)
  function genSideGate(d, wood) {
    const wc = 40, hc = 28, g = mkGrid(wc, hc);
    for (let y = 0; y < hc; y++) for (let x = 0; x < wc; x++) {
      const dist = d === 'w' ? wc - 1 - x : x; let c;
      if (y <= 3) { // 위쪽 벽면
        c = y === 0 ? 'h' : wood ? ((dist % 4 === 0) ? 'D' : dist % 4 === 1 ? 'h' : 'l') : (((dist + (y % 2) * 3) % 6 === 0) ? 'D' : y === 1 ? 'l' : 'd');
      } else if (y === 4) c = 'D'; // 벽 그늘
      else if (y <= 23) { // 바닥
        const r = y - 5, off = (Math.floor(r / 5) % 2) * 3;
        c = wood ? ((dist % 5 === 4) ? 'D' : r % 7 === 0 ? 'l' : 'd') : (r % 5 === 4 || (dist + off) % 6 === 5) ? 'D' : r % 5 === 0 ? 'l' : 'd';
        if (dist <= 1) c = dist === 0 ? 'h' : 'l'; // 문턱 돌
        else if (dist === 8 || dist === 16) c = wood ? 'l' : 'h'; else if (dist === 9 || dist === 17) c = 'D'; // 내려가는 계단 두 단
      } else c = y === 24 ? 'h' : y === 25 ? 'l' : 'D'; // 아래 벽 윗면
      const t = dist / wc, lv = clamp((t - 0.12) / 0.7, 0, 1);
      if (dith(x, y, lv)) c = 'K'; else if (lv > 0.55 && c !== 'K') c = 'D';
      g[y][x] = c;
    }
    return g;
  }

  function paintDoorCastle(g, d) {
    const p = DOOR[d];
    if (d === 'n') { gPaint(g, genArch(), STONE, p.x - 27, p.y - 70); return; }
    if (d === 's') { gPaint(g, genFloorExit(20, 36, 's'), STONE, p.x - 20, p.y); gPaint(g, genDoorPost(14), STONE, p.x - 30, p.y - 2); gPaint(g, genDoorPost(14), STONE, p.x + 20, p.y - 2); return; }
    gPaint(g, genSideGate(d, false), STONE, d === 'w' ? p.x - 80 : p.x, p.y - 28); // v2.21
  }

  function paintMeadowDoorPaths(g, R) {
    const curve = (d) => {
      const p = DOOR[d], ph = rand(0, 6);
      for (let t = 0; t < 150; t += 2) {
        const c = Math.round(((d === 's' ? p.x : p.y) + Math.sin(t * 0.05 + ph) * 5) / 2) * 2, hw = 10 - Math.floor(t / 50) * 2 + (Math.random() < 0.3 ? 2 : 0);
        const span = Math.ceil(hw * 1.4 / 2) * 2;
        for (let o = -span; o <= span; o += 2) {
          const x = (d === 's' ? c + o : d === 'w' ? p.x - t : p.x + t) & ~1, y = (d === 's' ? p.y - 14 + t : c + o) & ~1;
          if (t < 20 && dith(x >> 1, y >> 1, 1 - (t + 4) / 24)) continue; // 벽선에서 시작하는 부분은 성기게
          const col = dirtCol(o, hw, x, y); if (col) { g.fillStyle = col; g.fillRect(x, y, 2, 2); }
        }
      }
    };
    for (const d of ['s', 'w', 'e']) if (R.doors[d] != null && !(R.crack && R.crack.dir === d && !R.crack.broken)) curve(d);
  }

  function paintDoorMeadow(g, d) {
    const p = DOOR[d];
    const bushes = (pts) => { for (const [x, y, f] of pts) stamp(g, DECO_MAPS.bush, Object.assign({}, DECO, { m: '#1e3a18', M: '#2e5222', r: '#8a2030' }), Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, f); };
    if (d === 'n') {
      // 나무 사이로 뚫린 잎 터널: 아치 모양 그늘 + 바닥 흙길, 가장자리는 잎 뭉치
      const W0 = 30, H0 = 40, cx = 14.5, top = 13, gg = mkGrid(W0, H0);
      const inShape = (x, y) => y >= top ? x >= 4 && x <= 25 : Math.hypot(x - cx, y - top) <= 10.5;
      const path = genPath(W0, H0, true, 'n');
      for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
        if (inShape(x, y)) { const t = y / H0; if (y > H0 - 8 && !dith(x, y, (H0 - 1 - y) / 8)) continue; gg[y][x] = dith(x, y, clamp((0.85 - t) / 0.35, 0, 1)) ? 'K' : 'q'; }
        else if (inShape(x - 2, y) || inShape(x + 2, y) || inShape(x, y + 2) || inShape(x - 1, y + 1) || inShape(x + 1, y + 1)) { if (y < H0 - 1) gg[y][x] = shade4(x - cx, y - top, 12, 0.35); }
      }
      for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (gg[y][x] === '.' && y > H0 - 9 && x > 5 && x < 24) gg[y][x] = '_'; // 아래쪽 디더링 빈칸은 외곽선을 두르지 않음
      const og = gOutline(gg).map(r => r.map(c => c === '_' ? '.' : c));
      if (false) gPaint(g, og, Object.assign({ q: '#1a2a14', K: '#050905', k: '#07100a' }, PATH_PAL, { h: TREE_PAL.green.h, l: TREE_PAL.green.l, d: TREE_PAL.green.d, D: TREE_PAL.green.D }), p.x - 30, p.y - 78); /* v2.21 사용자 결정: 초록 잎 터널(아치) 없앰 — 불기둥 + 울타리로 문 표시 */
      // 터널 안 어둠에서 시작해 문턱 아래 풀밭으로 흐려지는 흙길
      const ph = rand(0, 6), B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = (p.y - 58) & ~1; false && y < p.y + 30; y += 2) { /* v2.21 북문 바깥 흙길 없앰 */
        const c = Math.round((p.x + Math.sin(y * 0.06 + ph) * 3) / 2) * 2, f = Math.min(1, (y - (p.y - 60)) / 34, (p.y + 30 - y) / 26), hw = Math.round((4 + 6 * clamp((y - (p.y - 50)) / 60, 0, 1)) / 2) * 2;
        for (let o = -14; o <= 14; o += 2) {
          const x = c + o; if (y < p.y - 2 && Math.abs(x - p.x) > 18) continue;
          if (!((0.15 + f * 1.1) * 16 > B4[((y >> 1) & 3) * 4 + ((x >> 1) & 3)])) continue;
          const col = dirtCol(o, hw, x, y); if (col) { g.fillStyle = y < p.y ? mixHex(col, '#050905', clamp((p.y - y) / 60, 0, 0.75)) : col; g.fillRect(x, y, 2, 2); }
        }
      }
    }
  }


  // --- 장애물 스프라이트 ------------------------------------------------
  const fencedPit = b => Math.min(b.w, b.h) >= 56;
 // v3.19 2장 벽: 덩어리는 울타리 낭떠러지, 폭 56px 미만은 쇠 창살 벽
  function makeObsSprites(R) {
    const out = [];
    withSeed(R.seed ^ 0x5bd1, () => {
      for (const b of R.obs) {
        if (b.t === 'pit' && !b.c && G.stage === 4 && typeof TOWN4 !== 'undefined') { const c = TOWN4.scorch(b.w, b.h, (Math.random() * 1e6) | 0); out.push({ cv: c, x: (Math.round(b.x0) & ~1) - c.pad * 2, y: (Math.round(b.y0) & ~1) - c.pad * 2, sy: -1e5, raw: true }); continue; } // v3.19 4장 불탄 자리 (웅덩이 자리 · 바닥 바로 위에 깔림)
        if (b.t === 'pit' || b.t === 'prop' || b.t === 'drum') continue;
        if (G.stage === 3) continue;
        if (G.stage === 1) {
          if (b.t === 'pillar') {
            const kind = pick(['round', 'round', 'pine']); // v3.19 흰 줄기 작은 나무(자작나무) 삭제
            if (kind === 'round' && typeof RUIN1 !== 'undefined') { const c = RUIN1.tree(pick(['green', 'green', 'deep', 'autumn', 'dusk']), (Math.random() * 1e6) | 0); out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 10) & ~1, sy: b.y }); continue; } // v3.19 둥근 나무: 잎 뭉치 · 줄기 결 · 뿌리 (29_ruin1.js)
            const map = genTree(kind), pal = Object.assign({}, TRUNK, TREE_PAL[kind === 'pine' ? 'deep' : kind === 'birch' ? 'birch' : pick(['green', 'green', 'deep', 'autumn', 'dusk'])]);
            const w = map[0].length * 2, h = map.length * 2, [c, g] = mkCanvas(w + 8, h + 6);
            dshRect(g, 6, h, w - 4, 2, 0.5); dshRect(g, 10, h + 2, w - 12, 2, 0.3);
            stamp(g, map, pal, 4, 0, 2, Math.random() < 0.5);
            if (typeof RUIN1 !== 'undefined') { out.push({ cv: RUIN1.withShadow(c), x: (Math.round(b.x - w / 2 - 4) & ~1) - 8, y: (Math.round(b.y - h + 2) & ~1) - 8, sy: b.y }); continue; } // v3.19 전나무 · 자작나무: 납작 띠 → 붙은 그림자
            out.push({ cv: c, x: Math.round(b.x - w / 2 - 4) & ~1, y: Math.round(b.y - h + 2) & ~1, sy: b.y });
          } else if (b.t === 'rock') {
            if (typeof RUIN1 !== 'undefined') { // v3.19 폐허에서 떨어져 나온 돌 — 연달아 나오지 않게: 260px 안에 이미 있거나 방에 둘이 있으면 이끼 바위로
              const sd = (Math.random() * 1e6) | 0, ruin = out.filter(o => o.ruin).length < 2 && !out.some(o => o.ruin && Math.hypot(o.rx - b.x, o.ry - b.y) < 260), c = ruin ? (b.r > 17 ? RUIN1.chunkL(sd) : RUIN1.chunkS(sd)) : RUIN1.boulder(b.r, sd);
              out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 14) & ~1, sy: b.y, ruin, rx: b.x, ry: b.y }); continue; }
          } else {
            if (typeof RUIN1 !== 'undefined') { const c = RUIN1.ruinBlock(b.w, b.h, (Math.random() * 1e6) | 0); out.push({ cv: c, x: (Math.round(b.x0) & ~1) - 12, y: (Math.round(b.y0 - c.HH * 2) & ~1) - 12, sy: b.y1 }); continue; } // v3.19 산울타리 → 이끼 낀 폐허 돌담 · 한 면이 열린 폐허
            const { g, HH } = genHedge(Math.round(b.w / 2), Math.round(b.h / 2));
            out.push({ cv: gCanvas(g, LEAF), x: Math.round(b.x0 - 4) & ~1, y: Math.round(b.y0 - HH * 2 - 4) & ~1, sy: b.y1 });
          }
        } else if (G.stage === 4) { const n0 = out.length; // v1.23 왕도: 녹아내린 왕의 동상 · 부서진 기둥 / 깨진 종 · 잔해 / 마차 · 무너진 성벽, 모두 위에 재
          if (b.t === 'pillar') {
            const king = Math.random() < 0.35 && false /* v2.82 녹아내린 왕 동상 삭제 (사용자 결정) — 부서진 기둥만 */, lp = !king, c = king ? gCanvas(genMeltKing(), KING4) : ASH4.lamp() /* v2.89 녹아내린 가로등 (v3.20 옛 기둥 genPillar 삭제) */;
            out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 6) & ~1, sy: b.y, raw: king || lp });
          } else if (b.t === 'rock') {
            const bell = b.r >= 10 && Math.random() < 0.55, jk = !bell, c = bell ? gCanvas(genBell(b.r), BELL4) : ASH4.junk(b); // v2.87 4장 고유: 짐 더미 · 우물 · 무구 더미
            out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 6) & ~1, sy: b.y, raw: bell || jk });
          } else {
            const wc = Math.round(b.w / 2), hc = Math.round(b.h / 2);
            const hs = typeof HOUSE4 !== 'undefined' && wc >= 24 && hc >= 8 /* v2.88 불탄 집 — 폭이 모자라면 성벽 덩어리 */, { g, HH } = hs ? (HOUSE4.genRow || HOUSE4.gen)(wc, hc) /* v3.19 길면 모양이 다른 집 여러 채 + 보도블록 단 + 가로등 */ : genWallBlock(wc, hc);
            out.push({ cv: hs ? gCanvas(g, HOUSE4.pal) : gCanvas(ashCap(g, hc), STONE4), x: Math.round(b.x0 - 2) & ~1, y: Math.round(b.y0 - HH * 2 - 2) & ~1, sy: b.y1, raw: hs });
          }
          if (typeof RUIN1 !== 'undefined') for (let i = n0; i < out.length; i++) { const o = out[i]; o.cv = RUIN1.withShadow(o.cv); o.x -= 8; o.y -= 8; } // v3.19 4장도 밑동에 붙은 그림자
        } else {
          if (G.stage === 2 && typeof KEEP2 !== 'undefined') { // v3.19 2장: 새 돌기둥 · 돌무더기 · 석벽 덩어리 → 쇠 울타리를 두른 낭떠러지 (가늘고 긴 벽은 쇠 창살 벽)
            const sd = (Math.random() * 1e6) | 0;
            if (b.t === 'pillar') { const c = KEEP2.pillar(Math.random() < 0.35, sd); out.push({ cv: c, x: Math.round(b.x - 31) & ~1, y: Math.round(b.y - c.height + 14) & ~1, sy: b.y }); }
            else if (b.t === 'rock') { const c = KEEP2.rubble(b.r, sd); out.push({ cv: c, x: Math.round(b.x - c.width / 2) & ~1, y: Math.round(b.y - c.height + 14) & ~1, sy: b.y }); }
            else { const c = fencedPit(b) ? KEEP2.fence(b.w, b.h, sd) : KEEP2.fenceWall(b.w, b.h, sd); out.push({ cv: c, x: (Math.round(b.x0) & ~1) - 8, y: (Math.round(b.y0) & ~1) - c.FH * 2 - 8, sy: b.y1 }); }
            continue;
          }
          if (b.t !== 'pillar' && b.t !== 'rock') {
            const { g, HH } = genWallBlock(Math.round(b.w / 2), Math.round(b.h / 2));
            out.push({ cv: gCanvas(g, STONE), x: Math.round(b.x0 - 2) & ~1, y: Math.round(b.y0 - HH * 2 - 2) & ~1, sy: b.y1 });
          }
        }
      }
      if (G.stage === 3) makeOrcObsSprites(R, out);
    });
    if (G.stage === 4) for (const o of out) if (!o.raw) o.cv = ashify(o.cv);
    return out;
  }


  // --- 동적: 잠긴 문 · 금 간 벽 · 텔레포터 · 상자 · 상인 -----------------
  function drawRoomBack() {
    const R = G.dun.cur;
    const sa0 = G.sealAnim || 0;
    G.sealAnim = Math.min(1, (G.sealAnim || 0) + (G.sealed ? 1 : -1) * 0.08);
    if (!G.sealed && G.sealAnim < 0) G.sealAnim = 0;
    if (sa0 < 1 && G.sealAnim >= 1 && G.stage >= 2) { sfx('block'); addShake(2); for (const d of ['w', 'e']) if (R.doors[d] != null && !hiddenDoor(R, d)) { const q = doorIn(d, 2); dust(q.x, q.y, 10); for (let i = 0; i < 6; i++) G.parts.push({ x: q.x, y: q.y + rand(-4, 4), vx: rand(-60, 60), vy: rand(-80, -20), t: rand(0.2, 0.4), c: pick(['#ffd080', '#ffffff', '#ff9a40']), g: 300, glow: true }); } } // v2.21 문짝이 맞물리는 순간
    for (const d in DIRS) {
      const st = doorState(R, d); if (st === 'none') continue;
      if (st === 'crack') drawCrack(R, d);
      else if (G.stage >= 2 && (d === 'w' || d === 'e')) drawSideLeaves(d, st === 'boss' ? gateK() : G.sealAnim); // v2.21 좌우 문은 문짝이 여닫힘
      else if (st === 'boss') drawSeal(d, gateK());
      else if (G.sealAnim > 0) drawSeal(d, G.sealAnim);
      // v4.15 보스 문 위 붉은 해골 문장 삭제 (drawBossSigil은 남겨 둠)
    }
    if (R.tele && R.cleared) drawMagicCircle(R.tele);
    if (R.exit) drawExit(R.exit);
    drawAshClouds();
  }

  // v2.21 2~4장 좌우 문: 경첩 달린 두 짝 문 — 열려 있으면 통로 벽에 붙어 바깥을 향하고, 봉쇄되면 안쪽으로 닫혀 가운데서 맞물린다 (k: 0 열림 → 1 닫힘)
  const LEAF_PAL = { 4: { k: '#0b0a09', h: '#5a4232', l: '#3e2e22', d: '#241a12', b: '#3a3940', B: '#7c7a84' } /* v2.90 4장 탄 문짝 */, 2: { k: '#0b0a0e', h: '#7a5a3a', l: '#5a3e26', d: '#3e2a18', b: '#4a4656', B: '#8a8498' }, 3: { k: '#0b0806', h: '#9a6a40', l: '#7a5030', d: '#553620', b: '#3a2a1a', B: '#c8a070' } };

  function drawSideLeaves(d, k) {
    const p = DOOR[d], pal = LEAF_PAL[G.stage === 3 ? 3 : G.stage === 4 ? 4 : 2], e = k * k * (3 - 2 * k), out = d === 'w' ? Math.PI : 0, one = G.stage !== 3, L = one ? 19 : 10; // 2·4장은 외짝 문(21칸, 위 경첩) · 3장은 두 짝(11칸씩)
    for (const s of one ? [-1] : [-1, 1]) { // 위 짝(s=-1) · 아래 짝(s=1)
      const hx = p.x, hy = p.y + s * 18, closed = s < 0 ? Math.PI / 2 : -Math.PI / 2, a = out + (((closed - out + Math.PI * 3) % TAU) - Math.PI) * e;
      const ca = Math.cos(a), sa = Math.sin(a), cells = new Map();
      for (let i = 0; i < L; i++) for (let j = -1; j <= 2; j++) {
        const cx = Math.round((hx + ca * i * 2 - sa * j * 2) / 2), cy = Math.round((hy + sa * i * 2 + ca * j * 2) / 2);
        cells.set(cx + ',' + cy, i % 4 === 1 ? (j === -1 ? 'B' : 'b') : j === -1 ? 'h' : j === 2 ? 'd' : (i + j) % 5 === 0 ? 'd' : 'l');
      }
      ctx.fillStyle = pal.k;
      for (const key of cells.keys()) { const [x, y] = key.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has((x + dx) + ',' + (y + dy))) ctx.fillRect((x + dx) * 2, (y + dy) * 2, 2, 2); }
      for (const [key, c] of cells) { const [x, y] = key.split(',').map(Number); ctx.fillStyle = pal[c]; ctx.fillRect(x * 2, y * 2, 2, 2); }
      // 경첩 축: 문짝이 도는 쇠 기둥 (위에서 본 둥근 머리 + 아래로 보이는 몸통)
      const ax = (Math.round(hx / 2) - 2) * 2, ay = (Math.round(hy / 2) - 3) * 2;
      const AX = ['.kkk.', 'kWBbk', 'kBBbk', 'kbbdk', 'kbbdk', 'kbbdk', '.kkk.'], AP = { k: pal.k, W: '#e8e4f0', B: pal.B, b: pal.b, d: '#1a1820' };
      AX.forEach((r, yy) => { for (let xx = 0; xx < 5; xx++) { const c = AP[r[xx]]; if (c && r[xx] !== '.') { ctx.fillStyle = c; ctx.fillRect(ax + xx * 2, ay + yy * 2, 2, 2); } } });
    }
  }

  // 봉쇄: 성채는 쇠창살이 내려오고, 초원은 가시덤불이 자라난다 (k: 0→1)
  function drawSeal(d, k) {
    const p = DOOR[d], meadow = G.stage === 1, vert = d === 'n' || d === 's';
    const key = (meadow ? 'th' : 'bar' + G.stage) + d;
    const spr = art(key, () => withSeed(d.charCodeAt(0) * 99, () => meadow
      ? gCanvas(vert ? genThorns(22, d === 'n' ? 18 : 16, true) : genThorns(18, 24, false), THORN_PAL)
      : gCanvas(vert ? genBars(19, d === 'n' ? 28 : 16, true) : genBars(17, 21, false), G.stage === 3 ? WOOD_BAR : BAR_PAL)));
    const W0 = spr.width, H0 = spr.height;
    let x = vert ? p.x - W0 / 2 : d === 'w' ? p.x - W0 + 4 : p.x - 4, y = d === 'n' ? p.y - H0 + 2 : d === 's' ? p.y - 6 : p.y - H0 / 2;
    x = Math.round(x) & ~1; y = Math.round(y) & ~1;
    if (meadow) { // 문 가장자리에서 가운데로 자라난다
      const sw = Math.round(W0 * k / 2) & ~1, sh = Math.round(H0 * k / 2) & ~1;
      if (vert) { ctx.drawImage(spr, 0, 0, sw, H0, x, y, sw, H0); ctx.drawImage(spr, W0 - sw, 0, sw, H0, x + W0 - sw, y, sw, H0); }
      else { ctx.drawImage(spr, 0, 0, W0, sh, x, y, W0, sh); ctx.drawImage(spr, 0, H0 - sh, W0, sh, x, y + H0 - sh, W0, sh); }
    } else { // 위에서 떨어진다
      const sh = Math.round(H0 * k) & ~1;
      if (sh > 0) ctx.drawImage(spr, 0, H0 - sh, W0, sh, x, y, W0, sh);
    }
  }

  function drawBossSigil(d, locked) {
    const q = d === 'n' ? { x: DOOR.n.x, y: DOOR.n.y - 84 } : doorIn(d, -18);
    const spr = art('sigil', () => gCanvas(SIGIL, SIGIL_PAL)), glow = art('sigilG', () => gCanvas(SIGIL.map(r => r.map(c => c === 'K' || c === 'R' ? c : '.')), { K: '#ffb0b0', R: '#ff4050' }));
    const x = Math.round(q.x - spr.width / 2) & ~1, y = Math.round(q.y - spr.height / 2) & ~1;
    ctx.drawImage(spr, x, y);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = locked ? 0.25 + 0.25 * Math.sin(time * 3) : 0.7; ctx.drawImage(glow, x, y); ctx.restore();
  }
