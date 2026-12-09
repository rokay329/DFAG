'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/decor.js — v4.26 코드 재분류 (옛 world.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ 방 꾸미기 (v0.26) — 초원은 숲 느낌, 성채는 고성 느낌의 소품을 방마다 무작위로
  // 서 있는 소품: r=충돌 반지름(없으면 밟고 지나감), w/h=사각 충돌, light=빛, flame=불꽃 위치(칸)
  const PROPS = {
    goblinStatue: { r: 12, foot: 2 }, armor: { r: 9, foot: 2 }, brazier: { r: 9, foot: 2, light: { r: 90, c: '255,150,60', ca: 0.2, dy: -18 }, flame: [[3, 0], [5, 0], [7, 0]] },
    candelabra: { r: 7, foot: 2, light: { r: 60, c: '255,190,90', ca: 0.14, dy: -26 }, flame: [[1, 0], [5, 0], [9, 0]] },
    bookshelf: { w: 34, h: 10, foot: 2 }, table: { w: 30, h: 8, foot: 2 }, chairBroken: { foot: 2 }, cage: { r: 11, foot: 2 },
    ruinPillar: { r: 10, foot: 2 }, signpost: { r: 4, foot: 2 },
    smileFlower: { r: 6, anim: 'flower' }, meatPole: { r: 5, anim: 'meat' }, breathHeap: { r: 12, anim: 'heap' }, ashCitizen: { r: 8, anim: 'citizen' }, // v1.52
    poolM: { w: 38, h: 18, pit: true }, poolL: { w: 64, h: 32, pit: true }, poolXL: { w: 92, h: 46, pit: true },
  };

  // 방 스타일: 바닥을 칠할 때 쓰는 방별 설정 (타이틀 화면은 기본값)

  // ---------- 방 생성 때: 서 있는 소품 배치 (큰 것은 장애물이 되고, 문 사이 길이 막히면 뺀다)
  function decorRoom(r, stage, keyPts) {
    const st4 = stage === 4; if (st4) stage = 2;
    r.props = [];
    const W0 = A.x1 - A.x0, H0 = A.y1 - A.y0;
    const previousStyle = ROOMSTYLE; ROOMSTYLE = stage === 1 ? r.style : ROOMSTYLE;
    const paths = stage === 1 ? meadowCurves() : []; ROOMSTYLE = previousStyle;
    const onRoad = (x, y, clearance) => paths.some(c => { for (let t = c.a; t <= c.b; t += 6) { const m = c.at(t), px = c.vert ? m : t, py = c.vert ? t : m; if (Math.hypot(px - x, py - y) < clearance) return true; } return false; });
    if (SR_LAYOUT[r.type]) { srPlace(r, stage); return; } // v1.11 특별한 방은 정해진 배치만
    const ok = (x, y, rad) => x > A.x0 + rad + 4 && x < A.x1 - rad - 4 && y > A.y0 + 8 && y < A.y1 - rad - 4 && !obsHitL(r.obs, x, y, rad + 8) && !onRoad(x, y, rad + 20)
      && !keyPts.some(p => Math.hypot(p.x - x, p.y - y) < rad + (p.big ? CLEAR_R : 46)) && !r.props.some(p => Math.hypot(p.x - x, p.y - y) < rad + p.rad + 12);
    // 그려지는 모양(높이 포함)끼리도 겹치지 않게: 소품끼리, 소품과 나무·바위·벽 (v0.59)
    const obsVis = b => b.c ? (b.t === 'pillar' ? { x0: b.x - b.r * 2.4, y0: b.y - b.r * 6, x1: b.x + b.r * 2.4, y1: b.y + b.r } : { x0: b.x - b.r - 2, y0: b.y - b.r * 1.8, x1: b.x + b.r + 2, y1: b.y + b.r }) : b.t === 'pit' ? { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 } : { x0: b.x0, y0: b.y0 - (b.tower ? 90 : 40), x1: b.x1, y1: b.y1 };
    const ONE = ['brazier', 'cage', 'table', 'campfire', 'crownBrazier', 'feastTable']; // v3.29 눈에 띄는 소품(화로 · 우리 · 탁자)은 방마다 하나만 (2장 · 4장)
    const add = (name, x, y) => { if (stage === 2 && ONE.includes(name) && r.props.some(p => p.name === name)) return false; const sp = PROPS[name], rad = sp.r || (sp.w ? (sp.pit ? Math.max(sp.w, sp.h) / 2 + 6 : sp.w / 2) : 8);
      if (typeof OCC !== 'undefined' && OCC.on()) { // v2.85 점유 지도: 발 자리 · 실제 그림으로 겹침 판정
        if (!(x > A.x0 + rad + 4 && x < A.x1 - rad - 4 && y > A.y0 + 8 && y < A.y1 - rad - 4) || onRoad(x, y, rad + 20)) return false;
        const q = { name, x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2, rad }; if (typeof PATHCLR !== 'undefined' && PATHCLR.hitRect(r, propRect(q))) return false; /* v3.26 길 둘레 비우기 */ if (!OCC.prop(q)) return false; r.props.push(q); return true; }
      if (!ok(x, y, rad)) return false;
      const q = { name, x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2, rad }, me = propRect(q); if (typeof PATHCLR !== 'undefined' && PATHCLR.hitRect(r, me)) return false; // v3.26 길 둘레 비우기
      if (r.props.some(p => rectHit(me, propRect(p), 6)) || r.obs.some(b => rectHit(me, obsVis(b), 4))) return false;
      r.props.push(q); return true; };
    const fightRoom = ['combat', 'elite', 'survive', 'start'].includes(r.type);
    if (r.type === 'start') decorStart(r, st4 ? 4 : stage, add, W0, H0); // v3.20 들머리: 그 장의 시설물을 정해진 자리에
    else if (stage === 3) decorOrc(r, add, W0, H0, keyPts);
    else if (st4) decorAsh(r, add, W0, H0);
    else if (stage === 2) {
      const nx = DOOR.n.x, topY = A.y0 + 18;
      if (r.doors.n != null && Math.random() < 0.5) { const nm = pick(['goblinStatue', 'goblinStatue', 'armor']); add(nm, nx - 46, topY + 4); add(nm, nx + 46, topY + 4); }
      const n = Math.max(1, Math.floor(W0 / 260));
      const pool = r.shape === 'chamber' ? ['bookshelf', 'bookshelf', 'candelabra', 'armor'] : ['armor', 'goblinStatue', 'candelabra', 'brazier', 'armor'];
      for (let i = 0; i < n; i++) if (Math.random() < 0.7) { const x = A.x0 + 50 + (i + rand(0.2, 0.8)) * (W0 - 100) / n; if (Math.abs(x - nx) > 70) add(pick(pool), x, topY); }
      if (Math.random() < 0.6) { const cs = [[A.x0 + 26, A.y0 + 30], [A.x1 - 26, A.y0 + 30], [A.x0 + 26, A.y1 - 24], [A.x1 - 26, A.y1 - 24]].sort(() => Math.random() - 0.5); const m = pick(['brazier', 'candelabra']); add(m, ...cs[0]); add(m, ...cs[1]); }
      if (r.shape === 'chamber' || (r.shape === 'hall' && Math.random() < 0.3)) {
        if (Math.random() < 0.6) { const x = CX + rand(-W0 * 0.25, W0 * 0.25), y = CY + rand(-H0 * 0.2, H0 * 0.2); if (add('table', x, y) && Math.random() < 0.7) add('chairBroken', x + pick([-28, 28]), y + 6); }
        if (Math.random() < 0.35) add('cage', pick([A.x0 + 40, A.x1 - 40]), A.y1 - 40);
      }
      if (r.shape === 'corridorV' && Math.random() < 0.6) { add('candelabra', A.x0 + 22, CY - 120); add('candelabra', A.x1 - 22, CY + 120); }
    } else {
      // 개울: 걸어서 못 건넘(투사체는 넘어감). 문 앞을 지나면 그 자리에 다리, 길이 막히면 다리를 더 놓는다
      r.bridges = null;
      if (r.style && r.style.path === 'brook') {
        const RS0 = ROOMSTYLE; ROOMSTYLE = r.style; const bc = meadowCurves()[0]; ROOMSTYLE = RS0;
        const lo = bc.vert ? A.y0 : A.x0, hi = bc.vert ? A.y1 : A.x1, at = t => { const m = bc.at(t); return bc.vert ? { x: m, y: t } : { x: t, y: m }; };
        const br = [];
        for (const kp of keyPts) { let bt = null, bd = 1e9; for (let t = lo; t <= hi; t += 4) { const q = at(t), d = Math.hypot(q.x - kp.x, q.y - kp.y); if (d < bd) { bd = d; bt = t; } } if (bd < 70 && !br.some(b => Math.abs(b - bt) < 60)) br.push(bt); }
        if (!br.length) br.push(lo + (hi - lo) * rand(0.3, 0.7));
        if (Math.random() < 0.5) { const t = lo + (hi - lo) * rand(0.12, 0.88); if (!br.some(b => Math.abs(b - t) < 120)) br.push(t); }
        const segs = () => { const out = []; for (let t = lo - 14; t <= hi + 14; t += 12) { if (br.some(b => Math.abs(b - t) < 20)) continue; const q = at(t), hw = bc.vert ? 16 : 7, hh = bc.vert ? 7 : 16; out.push({ t: 'pit', c: false, brook: true, x: q.x, y: q.y, w: hw * 2, h: hh * 2, x0: q.x - hw, x1: q.x + hw, y0: q.y - hh, y1: q.y + hh }); } return out; };
        for (let k = 0; k < 6; k++) {
          if (keyPts.length < 2) break;
          const nav = buildNav(r.obs.concat(segs())), dd = navFlood(nav, keyPts[0].x, keyPts[0].y);
          const miss = keyPts.find(p => dd[navIdx(p.x, p.y)] < 0); if (!miss) break;
          let bt = lo, bd = 1e9; for (let t = lo; t <= hi; t += 4) { const q = at(t), d = Math.hypot(q.x - miss.x, q.y - miss.y); if (d < bd) { bd = d; bt = t; } } br.push(bt);
        }
        r.obs = r.obs.concat(segs());
        r.bridges = br.map(t => at(t));
      }
      if (Math.random() < 0.4) { const k = randi(1, W0 > 900 ? 2 : 1), put = []; for (let i = 0; i < k; i++) for (let t = 0; t < 8; t++) { const x = rand(A.x0 + 40, A.x1 - 40), y = rand(A.y0 + 30, A.y1 - 40); if (put.some(q => Math.hypot(q.x - x, q.y - y) < 320) || r.obs.some(b => b.t === 'rock' && Math.hypot(b.x - x, b.y - y) < 220)) continue; add('ruinPillar', x, y); put.push({ x, y }); break; } } // v3.19 부러진 돌기둥: 서로 320px · 바위(떨어진 돌)와 220px 이상 떨어뜨림, 방에 많아야 둘
      if (Math.random() < 0.3) { const ds = Object.keys(r.doors).filter(d => r.doors[d] != null); if (ds.length) { const q = doorIn(pick(ds), 70); add('signpost', q.x + pick([-40, 40]), q.y); } }
      // 물웅덩이 M·L·XL: 못 건너가는 장애물, 흙길·개울과 겹치지 않게
      if (r.type !== 'boss') {
        const farFromPath = (x, y, w, h) => !onRoad(x, y, Math.max(w, h) / 2 + 28);
        const n = Math.random() < 0.35 ? 0 : randi(1, W0 * H0 > 400000 ? 3 : 2);
        for (let i = 0; i < n; i++) {
          const k = pick(W0 > 500 && H0 > 300 ? ['poolM', 'poolM', 'poolL', 'poolL', 'poolXL'] : ['poolM', 'poolM', 'poolL']), sp = PROPS[k];
          for (let tries = 0; tries < 12; tries++) {
            const x = rand(A.x0 + sp.w / 2 + 30, A.x1 - sp.w / 2 - 30), y = rand(A.y0 + sp.h / 2 + 30, A.y1 - sp.h / 2 - 30);
            if (!farFromPath(x, y, sp.w, sp.h)) continue;
            if (add(k, x, y)) break;
          }
        }
      }
    }
    // v1.52 기괴한 소품 배치
    if (r.type !== 'boss' && r.type !== 'start') {
      const rx = () => rand(A.x0 + 60, A.x1 - 60), ry = () => rand(A.y0 + 50, A.y1 - 40);
      const tryAdd = (nm, n) => { for (let t = 0; t < 10; t++) if (add(nm, rx(), ry())) { if (--n <= 0) return; } };
      if (st4) {
        if (Math.random() < 0.4) tryAdd('breathHeap', 1);
        if (Math.random() < 0.35) for (let t = 0; t < 8; t++) { const x = rx(), y = ry(), n0 = r.props.length; let k = 0;
          for (const o of [-30, 0, 30]) if (add('ashCitizen', x + o, y + (o ? 6 : 0))) { const q = r.props[r.props.length - 1]; q.kind = 'h'; /* v3.19 왕의 기수 석상 삭제 (사용자 결정) — 재 시민 석상만 */ q.fl = Math.random() < 0.5; k++; }
          if (k >= 2) break; r.props.length = n0; }
      } else if (stage === 3) { if (Math.random() < 0.4) tryAdd('meatPole', 1); }
      else if (stage === 1) { if (Math.random() < 0.45) tryAdd('smileFlower', randi(1, 2)); }
    }
    // 장애물로 등록 + 문 사이 길 검사
    const solid = p => PROPS[p.name].r || PROPS[p.name].w;
    const toObs = p => { const sp = PROPS[p.name]; if (sp.pit) return { t: 'pit', c: false, pool: p.name, seed: p.x * 31 + p.y, x: p.x, y: p.y, w: sp.w, h: sp.h, x0: p.x - sp.w / 2, y0: p.y - sp.h / 2, x1: p.x + sp.w / 2, y1: p.y + sp.h / 2 }; return sp.w ? { t: 'prop', c: false, x: p.x, y: p.y, w: sp.w, h: sp.h, x0: p.x - sp.w / 2, y0: p.y - sp.h, x1: p.x + sp.w / 2, y1: p.y } : { t: 'prop', c: true, x: p.x, y: p.y, r: sp.r }; };
    const base = r.obs.slice();
    for (;;) {
      const obs = base.concat(r.props.filter(solid).map(toObs)), nav = buildNav(obs);
      const conn = keyPts.length < 2 || (() => { const dd = navFlood(nav, keyPts[0].x, keyPts[0].y); return keyPts.every(p => dd[navIdx(p.x, p.y)] >= 0); })();
      if (conn || !r.props.some(solid)) { r.obs = obs; r.nav = nav; break; }
      const i = r.props.map(solid).lastIndexOf(true); r.props.splice(i, 1);
    }
  }

  // v3.20 들머리 시설물 — 방 비율 자리 [이름, u, v] · 좌우 대칭으로 짝지어 놓음 (문 앞 · 방 가운데는 add가 알아서 비킴)
  const START_PROPS = {
    1: [['signpost', 0.36, 0.16], ['ruinPillar', 0.05, 0.5], ['ruinPillar', 0.95, 0.5]],
    2: [['brazier', 0.05, 0.12], ['brazier', 0.95, 0.12], ['armor', 0.3, 0.08], ['armor', 0.7, 0.08], ['candelabra', 0.05, 0.56], ['candelabra', 0.95, 0.56], ['table', 0.5, 0.88], ['chairBroken', 0.42, 0.9]],
    3: [['orcFire', 0.24, 0.3], ['orcFire', 0.76, 0.3], ['hideRack', 0.06, 0.14], ['meatRack', 0.94, 0.14], ['skullPike', 0.36, 0.06], ['skullPike', 0.64, 0.06], ['woodPile', 0.42, 0.9], ['boneHeap', 0.58, 0.9]],
    4: [['ashLamp', 0.2, 0.12], ['ashLamp', 0.8, 0.12], ['royalBanner', 0.36, 0.06], ['royalBanner', 0.64, 0.06], ['crownBrazier', 0.05, 0.14], ['crownBrazier', 0.95, 0.14], ['folkA', 0.4, 0.86], ['folkB', 0.6, 0.86]] };

  function decorStart(r, stage, add, W0, H0) { if (stage === 3) ensureOrcProps(); for (const [nm, u, v] of START_PROPS[stage] || []) add(nm, A.x0 + u * W0, A.y0 + v * H0); }

  function drawGroProp(p, sp) { // v1.52 움직이는 기괴한 소품 (칸 단위로만 움직임)
    const P = G.player, dx = P ? P.x - p.x : 999, d = P ? Math.hypot(dx, P.y - p.y) : 999, by = p.y + 2;
    if (sp.anim === 'flower') { // 웃는 꽃: 가까이 오면 이빨 난 입을 벌리고 고개를 돌림
      const near = d < 90, hx = near && Math.abs(dx) > 8 ? (dx > 0 ? 2 : -2) : 0;
      drawSprite('flStem', 'gro', 2, p.x, by, false); drawSprite(near ? 'flHeadO' : 'flHead', 'gro', 2, p.x + hx, by, false);
    } else if (sp.anim === 'meat') { // 고기 장식: 바람도 없는데 흔들리고, 피가 떨어짐
      const sw = [0, 2, 2, 0, -2, -2][Math.floor(time * 6 + p.x) % 6], X = p.x + 14;
      drawSprite('mpPole', 'gro', 2, X, by, false); drawSprite('mpMeat', 'gro', 2, X + sw, by, false);
      if (Math.random() < 0.012) G.parts.push({ x: X - 18 + 27 + sw, y: by - 56 + 26, vx: 0, vy: 10, t: 0.5, c: '#a82a2a', g: 220 });
    } else if (sp.anim === 'heap') { // 숨 쉬는 재 더미: 가까이 가면 숨을 멈추고 잉걸 눈이 깜빡
      const near = d < 70, br = near ? 0 : Math.floor((time + p.x * 0.013) / 0.34) % 2;
      drawSprite('ghBot', 'ashHeap', 2, p.x, by, false); drawSprite('ghTop', 'ashHeap', 2, p.x, by - br * 2, false);
      if (near && Math.floor(time * 3) % 2 === 0) { ctx.fillStyle = '#ff7a30'; ctx.fillRect((p.x - 16 + 12) & ~1, (by - 28 + 10) & ~1, 2, 2); }
    } else if (sp.anim === 'citizen') { // 잿빛 시민: 등을 돌린 사이 자세가 바뀌어 있음
      if (P) { const away = (p.x > P.x ? 1 : -1) !== (P.face || 1); if (away && !p._away && Math.random() < 0.5) { p.pose = !p.pose; p.fl = P.x < p.x; } p._away = away; }
      const h = p.kind !== 'b', m = h ? (p.pose ? 'huskUp' : 'huskA') : (p.pose ? 'heraldB' : 'herald');
      if (!h) { const pd = art('heraldPed', () => gCanvas(fromRows(['kkkkkkkkkkkkkkkkkk', 'ka11111111111111kk', 'k2222222222222234k', 'kkkkkkkkkkkkkkkkkk', '.k3333333333333k.'.padEnd(18, '.'), '.kkkkkkkkkkkkkkk..'.padEnd(18, '.')]), { k: '#0b0a09', a: '#b9b9af', '1': '#9a9a92', '2': '#6f6f69', '3': '#43433f', '4': '#292926' })); // v2.77 왕의 기수 석상 받침
        ctx.drawImage(pd, (p.x - pd.width / 2) & ~1, (by - pd.height + 2) & ~1); drawSprite(m, 'statueB', 2, p.x, by - pd.height + 6, !!p.fl); }
      else drawSprite(m, 'statueH', 2, p.x, by, !!p.fl);
    }
  }

  function drawProp(p) {
    const s1 = G.stage >= 1 && G.stage <= 4 && typeof RUIN1 !== 'undefined'; // v3.19 1장: 납작 띠 그림자 → 밑동에 붙은 그림자 (오른쪽 2칸 · 끝줄 디더)
    if (PROPS[p.name].anim) { const sp = PROPS[p.name]; if (s1) { const bx = (p.x & ~1) - 2; dshRect(ctx, bx, p.y, 8, 2, 0.5); dshRect(ctx, bx + 2, p.y + 2, 8, 2, 0.4); dshRect(ctx, bx + 4, p.y + 4, 6, 2, 0.25); } else dshRect(ctx, (p.x - (sp.r || 8)) & ~1, p.y, ((sp.r || 8) * 2) & ~1, 2, 0.5); drawGroProp(p, sp); return; }
    if (p.name === 'ruinPillar' && G.stage === 1 && typeof RUIN1 !== 'undefined') { const c = drawProp._rs || (drawProp._rs = RUIN1.stub(9)); ctx.drawImage(c, (p.x - c.width / 2) & ~1, (p.y - 50) & ~1); return; } // v3.19 1장: 폐허의 부러진 돌기둥 (붙은 그림자 포함)
    if (p.name === 'orcFire' && typeof CAMP3 !== 'undefined') { const c = drawProp._of || (drawProp._of = CAMP3.orcFire(10)), x = (p.x - c.width / 2) & ~1, y = (p.y - 36) & ~1, f = Math.floor(time * 10 + p.x) % 3; ctx.drawImage(c, x, y); ctx.fillStyle = '#ffd060'; ctx.fillRect(x + 32 + (f === 1 ? 2 : 0), y + 12 - (f === 2 ? 2 : 0), 2, 2); ctx.fillStyle = '#f08a28'; ctx.fillRect(x + 28 + (f === 0 ? 2 : 0), y + 16 - (f === 1 ? 2 : 0), 2, 2); return; } // v3.19 오크 모닥불: 돌 고리 · 장작 · 꼬치 (불꽃 끝은 3프레임으로 일렁임)
    if (p.name === 'cage' && G.stage === 2 && typeof KEEP2 !== 'undefined') { const c = drawProp._cg || (drawProp._cg = KEEP2.cage(4)); ctx.drawImage(c, (p.x - c.width / 2) & ~1, (p.y - 50) & ~1); return; } // v3.19 2장 철창: 둥근 지붕 · 쇠살 · 안에 해골
    const sp = PROPS[p.name], c = sp.raw ? propCanvas(p.name) : ash4(propCanvas(p.name), 'prop_' + p.name), x = (p.x - c.width / 2) & ~1, y = (p.y - c.height + (sp.foot || 0) * 2) & ~1;
    if (s1 && !sp.pit) { const m = drawProp._sh || (drawProp._sh = {}); const sk = (G.stage === 4 ? '4_' : '') + p.name; ctx.drawImage(m[sk] || (m[sk] = RUIN1.withShadow(c)), x - 8, y - 8); } else {
    { const xa = x + 2, xb = x + c.width - 2; if (xb > xa) dshRect(ctx, xa, p.y, Math.ceil((xb - xa) / 2) * 2, 2, 0.5); } }
    if (p.amb && sp.folk) { // 매복 조각상: 눈에 희미한 불씨, 깨어나기 직전엔 떨린다
      const R = G.dun && G.dun.cur, on = R && !R.cleared, sx = p.warn && on ? (Math.floor(time * 24) % 2 ? 2 : -2) : 0, e = FOLK_EYE[p.name];
      ctx.drawImage(c, x + sx, y);
      if (on && (p.warn || Math.floor(time * 3 + p.x) % 5 === 0)) { ctx.fillStyle = p.warn ? '#ffb060' : '#ff6a2a'; ctx.fillRect(x + sx + (e[0] + 0) * 2, y + e[1] * 2, 2, 2); }
      if (p.warn && on && Math.random() < 0.4) G.parts.push({ x: p.x + rand(-6, 6), y: p.y - rand(4, 28), vx: rand(-8, 8), vy: -rand(10, 30), t: 0.4, c: pick(['#cdc7ba', '#8a847a']), g: 0 });
    } else ctx.drawImage(c, x, y);
    if (sp.flame) for (const [fx, fy] of sp.flame) {
      const f = Math.floor(time * 10 + fx * 3 + p.x) % 3;
      ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x + fx * 2, y + fy * 2 - 2 - (f === 1 ? 2 : 0), 2, 2);
      ctx.fillStyle = '#ffe08a'; ctx.fillRect(x + fx * 2 + (f === 2 ? 2 : 0), y + fy * 2 - 4 - (f === 0 ? 2 : 0), 2, 2);
    }
  }


  // ---------- 바닥 무늬 생성기 (모두 2px 칸)
  function genFern() {
    const g = mkGrid(15, 10);
    for (let f = 0; f < 5; f++) {
      const a = -Math.PI / 2 + (f - 2) * 0.6, L = rand(4.5, 6.5);
      for (let t = 1; t < L; t++) {
        const x = Math.round(7 + Math.cos(a) * t), y = Math.round(9 + Math.sin(a) * t * 0.85 + t * t * 0.07 * Math.abs(f - 2));
        if (!g[y] || g[y][x] === undefined) continue;
        g[y][x] = t > L - 1.5 ? 'M' : 'm';
        if (t % 2 === 0 && t < L - 1) { const sx = x + (Math.cos(a) > 0 ? 1 : -1); if (g[y - 1] && g[y - 1][sx] !== undefined) g[y - 1][sx] = 'd'; }
      }
    }
    return g;
  }

  const FERN_PAL = { m: '#36602a', M: '#6a9a44', d: '#24401c' };

  const SHROOMS = {
    red: fromRows(['.kkk.', 'kRWRk', 'kRRRk', 'kkkkk', '.kwk.', '.kkk.']),
    brown: fromRows(['.kkkk.', 'kbBbbk', 'kkkkkk', '.kwwk.', '.kkkk.']),
    tall: fromRows(['.kk.', 'kWWk', 'kkkk', '.kw.', '.kw.', '.kk.']),
    glow: fromRows(['.kkk.', 'kcCck', 'kkkkk', '.kwk.', '.kk.']),
  };

  const SHROOM_PAL = { k: '#121214', R: '#a83030', W: '#f0ece0', w: '#d8d0c0', b: '#8a5a30', B: '#a87040', c: '#3aa0b8', C: '#a0f0ff' };

  const BONES = fromRows(["..............", "........k.kkk.", "......kkWkWWwk", "....kkwwWWWWww", "k.kkwwwkkWdWdw", "Wkwwkkk.kwwwww", "wwkkwwwk.kwdwk", "wkkwwkk...kkk."]);
 // v2.81
  const STONEPAD = fromRows(['.kkkk.', 'kGGggk', 'kGgggk', 'kgggdk', '.kkkk.']);

  const STONEPAD_PAL = { k: '#121214', G: '#a8a4ae', g: '#7c7a82', d: '#4c4a52' };

  const CANDLES = fromRows([".....ok.....", "....keEk....", "..okkeek....", ".keEkeEkok..", ".keekeEkeEok", ".keEkeEkeeeE", ".keEkeEkeEee", "kEeEEeEweEeE", "kEEEEEwwwwww"]);
 // v2.81
  // 타원 영역에 점을 디더링으로 흩뿌린다
  function scatterPatch(g, cx, cy, rx, ry, cols, dens) {
    for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) {
      const e = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (e > 1) continue;
      if (Math.random() < dens * (1 - e * 0.7)) { g.fillStyle = pick(cols); g.fillRect(((cx + x) & ~1), ((cy + y) & ~1), 2, 2); }
    }
  }

  function genWeb() {
    const g = mkGrid(12, 10);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI / 2; for (let t = 0; t < 11; t++) { const x = Math.round(Math.cos(a) * t), y = Math.round(Math.sin(a) * t * 0.85); if (g[y] && g[y][x] !== undefined) g[y][x] = 'w'; } }
    for (const R of [4, 7, 10]) for (let a = 0; a < Math.PI / 2; a += 0.12) { const x = Math.round(Math.cos(a) * R), y = Math.round(Math.sin(a) * R * 0.85); if (g[y] && g[y][x] !== undefined && Math.random() < 0.85) g[y][x] = 'W'; }
    return g;
  }

  var genCarpet; // v4.27 옛 본문 삭제 (15줄) — 지금 쓰는 본체는 js/maps/scenery12.js 에 있음

  const CARPET_PAL = { k: '#1a0c10', y: '#a8822e', D: '#4a0c14', R: '#7a1420', r: '#5a0e18' };

  function genRug(rx, ry) {
    const g = mkGrid(rx * 2 + 1, ry * 2 + 1);
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const e = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry)); if (e > 1) continue;
      g[y + ry][x + rx] = e > 0.92 ? 'k' : e > 0.84 ? 'y' : e > 0.62 ? 'P' : e > 0.55 ? 'y' : e > 0.25 ? ((Math.abs(x) + Math.abs(y)) % 4 === 0 ? 'p' : 'R') : 'y';
    }
    return g;
  }

  const RUG_PAL = { k: '#120a10', y: '#a8822e', P: '#3a1848', p: '#5a2a6a', R: '#6a1420' };

  const RUG_PALS = [
    RUG_PAL,
    { k: '#0a0c14', y: '#b8a060', P: '#142a4a', p: '#2a4a78', R: '#1a3050' },
    { k: '#0a100a', y: '#9a8a4a', P: '#1a3a22', p: '#2e5a36', R: '#5a1418' },
    { k: '#140c08', y: '#c8a050', P: '#4a2a14', p: '#7a4a22', R: '#7a2a14' },
    { k: '#0e0a10', y: '#8a8494', P: '#2a2232', p: '#4a3e5a', R: '#3a1a2a' },
  ];

  // 무늬가 다른 원형 (0 동심원, 1 햇살, 2 점박이)
  var genRugRound; // v4.27 옛 본문 삭제 (15줄) — 지금 쓰는 본체는 js/maps/scenery12.js 에 있음

  // 사각 융단: 무늬 띠 테두리, 가운데 마름모 문장, 네 귀 장식, 짧은 변에 술
  var genRugRect; // v4.27 옛 본문 삭제 (17줄) — 지금 쓰는 본체는 js/maps/scenery12.js 에 있음

  // 팔각 깔개: 별 무늬
  var genRugOct; // v4.27 옛 본문 삭제 (11줄) — 지금 쓰는 본체는 js/maps/scenery12.js 에 있음

  // 짐승 가죽 깔개 (머리·다리 달린 털가죽)
  const PELT = fromRows([
    '.....kk.........kk.....', '....kFFk.......kFFk....', '.....kFFkkkkkkkFFk.....', '.......kFfffffffFk......', '.....kkFfffFffffFkk.....', '....kFFfffffffffffFFk...',
    '...kFffffDffffDfffffFk..', '..kFfffffffffffffffffFk.', '..kFffDfffffffffDffffFk.', '..kFfffffffDffffffffFk..', '...kFfffffffffffffffFk..', '....kFFfffDfffffffFFk...',
    '.....kkFffffffffFkk.....', '.......kFFkkkkFFk.......', '......kWkk....kkWk......', '.....kFk........kFk.....', '......k..........k......']);

  const PELT_PAL = { k: '#140c06', F: '#4a3018', f: '#6e4a2a', D: '#3a2412', W: '#d8d0c0' };


  // ---------- 바닥 꾸미기: 초원
  function paintMeadowDecor(g, R) {
    const fl = G ? (G.flatLights = []) : []; fl.room = R; // v3.74 어느 방 바닥의 빛인지 표시 (다른 방에 남은 빛이 안 보이게)
    const MPs = meadowCurves(), onPath = (x, y, clearance = 20) => MPs.some(c => { for (let t = c.a; t <= c.b; t += 6) { const m = c.at(t), px = c.vert ? m : t, py = c.vert ? t : m; if (Math.hypot(px - x, py - y) < clearance) return true; } return false; });
    const busy = (x, y, r) => (R && obsHitL(R.obs, x, y, r)) || onPath(x, y, r + 20) || !decFree(x, y, Math.max(r, 6));
    const spot = (pad = 20, r = 10) => { for (let i = 0; i < 30; i++) { const x = rand(A.x0 + pad, A.x1 - pad), y = rand(A.y0 + pad, A.y1 - pad - 10); if (!busy(x, y, r)) return { x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2 }; } return null; };
    const area = (A.x1 - A.x0) * (A.y1 - A.y0) / 540000;
    const shopR = R && R.type === 'shop'; // v3.19 상점은 집기 없이 (통나무 · 그루터기 · 이야기 소품 뺌)
    // 땅 얼룩: 이끼·맨흙·짙은 풀
    for (let i = 0; i < 6 * area + 2; i++) { const p = spot(30, 0); if (p) scatterPatch(g, p.x, p.y, randi(20, 50), randi(12, 26), pick([['#2e5222', '#36602a'], ['#3a3020', '#46382a'], ['#1a2e14', '#22381a']]), 0.35); }
    // 낙엽 더미 (가을빛)
    for (let i = 0; i < randi(1, 4) * area; i++) { const p = spot(30, 10); if (p) scatterPatch(g, p.x, p.y, randi(18, 34), randi(10, 18), ['#a04a1a', '#d8883a', '#6a2a12', '#d8c050', '#8a3a14'], 0.45); }
    // 꽃밭
    for (let i = 0; i < randi(0, 3) * area; i++) { const p = spot(30, 10); if (p) { scatterPatch(g, p.x, p.y, randi(16, 30), randi(8, 16), ['#3e6a2c', '#4a7a34'], 0.5); scatterPatch(g, p.x, p.y, randi(14, 26), randi(7, 14), pick([['#e8e0c0', '#e0c040'], ['#b080e0', '#e8e0c0'], ['#e07090', '#e0c040']]), 0.22); } }
    // 고사리 · 키 큰 풀
    for (let i = 0; i < randi(6, 14) * area; i++) { const p = spot(10, 8); if (p) gPaint(g, genFern(), FERN_PAL, p.x - 14, p.y - 18); }
    for (let i = 0; i < 40 * area; i++) { const p = spot(6, 0); if (p) { const t = pick(['tuft1', 'tuft2', 'tuft3']); stamp(g, DECO_MAPS[t], Object.assign({}, DECO, Math.random() < 0.5 ? { m: '#4a7a34', M: '#78a850' } : { m: '#36602a', M: '#5a8a3a' }), p.x, p.y, 2, Math.random() < 0.5); } }
    for (let i = 0; i < 14 * area; i++) { const p = spot(6, 0); if (p) stamp(g, DECO_MAPS[pick(['flowerY', 'flowerP', 'flowerW'])], DECO, p.x, p.y, 2, Math.random() < 0.5); }
    // 바위 · 그루터기 · 통나무(버섯 돋은) · 덤불
    // v2.91 바위는 방 전체에 고르게 뿌리지 않고 몇 무더기로만 · 바위 장애물이 많은 방은 그만큼 덜 놓음
    { const obsRock = R ? R.obs.filter(b => b.t === 'rock').length : 0, big = Math.max(0, Math.round(randi(0, 2) * Math.min(area, 1.6)) - (obsRock > 2 ? 1 : 0));
      for (let i = 0; i < big; i++) { const p = spot(40, 20); if (p) { stamp(g, DECO_MAPS.rockBig, DECO, p.x, p.y, 2, Math.random() < 0.5); if (Math.random() < 0.6) stamp(g, DECO_MAPS.rockB, DECO, p.x + pick([-18, 24]), p.y + randi(5, 8) * 2, 2); } }
      const clumps = Math.max(0, Math.round(randi(1, 3) * Math.min(area, 1.6)) - Math.floor(obsRock / 3));
      for (let i = 0; i < clumps; i++) { const p = spot(24, 10); if (!p) continue; const m = randi(1, 3);
        for (let j = 0; j < m; j++) { const x = p.x + (j ? randi(-9, 9) * 2 : 0), y = p.y + (j ? randi(-5, 5) * 2 : 0); if (j && !decFree(x, y, 6)) continue; stamp(g, DECO_MAPS[pick(j ? ['rockB', 'rockA'] : ['rockA', 'rockC', 'rockD'])], DECO, x, y, 2, Math.random() < 0.5); } } }
    for (let i = 0; i < randi(0, 3) * (shopR ? 0 : area); i++) { const p = spot(30, 12); if (p) { stamp(g, DECO_MAPS.stump, woodPal(), p.x, p.y, 2); if (Math.random() < 0.5) gPaint(g, SHROOMS.brown, SHROOM_PAL, p.x + 14, p.y + 4); } }
    for (let i = 0; i < randi(0, 2) * (shopR ? 0 : area); i++) { const p = spot(40, 16); if (p) { stamp(g, DECO_MAPS.log, woodPal(), p.x, p.y, 2, Math.random() < 0.5); for (let k = 0; k < randi(1, 3); k++) gPaint(g, pick([SHROOMS.brown, SHROOMS.red, SHROOMS.tall]), SHROOM_PAL, p.x + 4 + k * 8, p.y - 8); } }
    for (let i = 0; i < randi(2, 6) * area; i++) { const p = spot(20, 10); if (p) stamp(g, DECO_MAPS.bush2, Object.assign({}, DECO, pick([{ '6': '#c03040' }, { '6': '#6a40a0' }, { '6': '#e0c040' }])), p.x, p.y, 2, Math.random() < 0.5); }
    // 버섯: 요정의 고리(종류·크기 무작위) 또는 흩어진 무리
    const kinds = ['red', 'brown', 'tall', 'glow'];
    if (Math.random() < 0.4) {
      const rx = randi(36, 80), ry = Math.round(rx * 0.62), c = spot(rx + 20, rx * 0.6);
      if (c) { const k1 = pick(kinds), k2 = pick(kinds), n = Math.round(rx / 5.5); for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.1, 0.1), k = Math.random() < 0.8 ? k1 : k2, x = c.x + Math.cos(a) * rx, y = c.y + Math.sin(a) * ry; gPaint(g, SHROOMS[k], SHROOM_PAL, x - 5, y - 10); if (k === 'glow' && i % 3 === 0) fl.push({ x, y: y - 4, r: 34, a: 0.35, c: '120,230,255', ca: 0.12 }); } }
    }
    for (let i = 0; i < randi(1, 5) * area; i++) { const p = spot(20, 10); if (!p) continue; const k = pick(kinds); for (let j = 0; j < randi(2, 5); j++) gPaint(g, SHROOMS[k], SHROOM_PAL, p.x + randi(-10, 10), p.y + randi(-6, 6)); if (k === 'glow') fl.push({ x: p.x, y: p.y, r: 40, a: 0.4, c: '120,230,255', ca: 0.14 }); }
    if (Math.random() < 0.45) { const p = spot(40, 24); if (p && !onPath(p.x, p.y, 52)) { const sp = SPRINGS.springS; gPaint(g, sp, POND_PAL, p.x - sp[0].length, p.y - sp.length); } }
    // 이야기 소품: 꺼진 모닥불, 짐승 뼈, 부서진 수레바퀴, 거미줄, 룬 비석, 허수아비
    if (shopR) return;
    if (Math.random() < 0.35) { const p = spot(40, 20); if (p) { gPaint(g, fromRows(PROP_MAPS.campfire[0]), PROP_MAPS.campfire[1], p.x - 12, p.y - 6); fl.push({ x: p.x, y: p.y, r: 30, a: 0.3, c: '255,120,50', ca: 0.14, flick: true }); for (let k = 0; k < 2; k++) gPaint(g, STONEPAD, STONEPAD_PAL, p.x + pick([-30, 22]), p.y + randi(-4, 8)); } }
    if (Math.random() < 0.4) { const p = spot(30, 10); if (p) gPaint(g, fromRows(PROP_MAPS.deerSkull[0]), PROP_MAPS.deerSkull[1], p.x, p.y); }
    if (Math.random() < 0.4) { const p = spot(30, 10); if (p) gPaint(g, BONES, PROP_MAPS.deerSkull[1], p.x, p.y); }
    if (Math.random() < 0.25) { const p = spot(30, 10); if (p) gPaint(g, fromRows(PROP_MAPS.wheel[0]), PROP_MAPS.wheel[1], p.x, p.y); }
    if (Math.random() < 0.5) { const left = Math.random() < 0.5, web = genWeb(); gPaint(g, left ? web : web.map(r => r.slice().reverse()), { w: 'rgba(200,200,215,.55)', W: 'rgba(230,230,240,.75)' }, left ? A.x0 + 2 : A.x1 - 26, A.y0 + 2); }
    if (Math.random() < 0.4) { const p = spot(40, 14); if (p) { stamp(g, DECO_MAPS.rune, DECO, p.x, p.y, 2); fl.push({ x: p.x + 6, y: p.y + 12, r: 30, a: 0.25, c: '255,60,60', ca: 0.1 }); } }
    // v3.63 일반 허수아비 소품 삭제 (들머리 훈련 허수아비는 그대로)
  }

  // 초원 길 모양: 구불길·곧은길·갈림길·교차·징검돌·개울·없음
  // meadowCurves: 04_monsters.js에서 불러올 때 먼저 써서 그쪽으로 옮김
  // 흙길 한 칸 색: 가운데는 흙, 가장자리로 갈수록 흙 점이 성겨지며 풀색과 디더링으로 섞인다 (null = 칠하지 않음, 풀 그대로)
  // dirtCol: 04_monsters.js에서 불러올 때 먼저 써서 그쪽으로 옮김
  // 나무다리: 개울을 가로지르는 널판 (vertFlow = 개울이 세로로 흐름)
  function genBridge(vertFlow) {
    const L = 22, Wd = 12, g = mkGrid(vertFlow ? L : Wd, vertFlow ? Wd : L);
    for (let i = 0; i < L; i++) for (let j = 0; j < Wd; j++) {
      const rail = j <= 1 || j >= Wd - 2, end = i === 0 || i === L - 1;
      let c = rail ? (j === 0 || j === Wd - 1 ? 'k' : (i % 6 === 0 ? 'k' : 'B')) : i % 3 === 2 ? 'k' : (i % 6 < 3 ? 'w' : 'b');
      if (!rail && i % 3 === 0 && (j === 3 || j === Wd - 4)) c = 'y';
      if (end && !rail) c = 'k';
      const x = vertFlow ? i : j, y = vertFlow ? j : i; g[y][x] = c;
    }
    return g;
  }

  const BRIDGE_PAL = { k: '#0b0a0e', w: '#8a6a48', b: '#6a4a30', B: '#4a3220', y: '#a8a090' };

  // paintMeadowCurve: 04_monsters.js에서 불러올 때 먼저 써서 그쪽으로 옮김

  // ---------- 바닥 꾸미기: 성채
  function paintCastleDecor(g, R) {
    const fl = G ? (G.flatLights = []) : []; fl.room = R; // v3.74 어느 방 바닥의 빛인지 표시 (다른 방에 남은 빛이 안 보이게)
    const busy = (x, y, r) => (R && obsHitL(R.obs, x, y, r)) || !decFree(x, y, Math.max(r, 6));
    const spot = (pad = 20, r = 10) => { for (let i = 0; i < 30; i++) { const x = rand(A.x0 + pad, A.x1 - pad), y = rand(A.y0 + pad, A.y1 - pad); if (!busy(x, y, r)) return { x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2 }; } return null; };
    const W0 = A.x1 - A.x0, H0 = A.y1 - A.y0, area = W0 * H0 / 540000, sh = R ? R.shape : 'hall';
    // 붉은 융단
    const cp = { hall: 0.55, greathall: 0.75, corridor: 0.7, corridorV: 0.7, chamber: 0 }[sh] || 0;
    let carpet = false; // v1.53 긴 융단을 깐 방엔 작은 깔개를 겹쳐 깔지 않음
    if (Math.random() < cp) { const D0 = DEC; DEC = null;
      // 융단이 기둥·잔해·벽·소품 밑으로 지나가면 깔지 않는다 (v0.59)
      const clear = (x0, y0, x1, y1) => !R || (!R.obs.some(o => o.c ? o.x + o.r > x0 - 4 && o.x - o.r < x1 + 4 && o.y + o.r > y0 - 4 && o.y - o.r * 1.6 < y1 + 4 : o.x1 > x0 - 4 && o.x0 < x1 + 4 && o.y1 > y0 - 4 && o.y0 - 30 < y1 + 4) && !(R.props || []).some(q => rectHit(propRect(q), { x0, y0, x1, y1 }, 4)));
      if (sh === 'corridorV' || (sh !== 'corridor' && R && R.doors.n != null && Math.random() < 0.45)) { const wd = sh === 'corridorV' ? 18 : 24, len = Math.floor((A.y1 - A.y0 - 20) / 2); if (clear(DOOR.n.x - wd, A.y0 + 6, DOOR.n.x + wd, A.y1 - 14)) carpet = true, gPaint(g, genCarpet(len, wd, true), CARPET_PAL, DOOR.n.x - wd, A.y0 + 6); }
      else { const wd = sh === 'corridor' ? 20 : 24, len = Math.floor((W0 - 60) / 2); if (clear(A.x0 + 30, CY - wd, A.x1 - 30, CY + wd)) carpet = true, gPaint(g, genCarpet(len, wd, false), CARPET_PAL, A.x0 + 30, CY - wd); }
      DEC = D0; }
    // 깔개: 원형(무늬 3종)·사각 문장 융단·해진 융단·팔각 별 무늬·짐승 가죽, 색 5종
    const nRug = sh === 'chamber' ? (Math.random() < 0.85 ? 1 : 0) : sh === 'greathall' ? randi(0, 2) : sh === 'hall' ? (Math.random() < 0.4 ? 1 : 0) : sh === 'corridorV' || sh === 'corridor' ? 0 : 0;
    for (let i = 0; i < (carpet ? 0 : nRug); i++) {
      const kind = pick(['round', 'rect', 'rect', 'torn', 'oct', 'pelt']), pal = pick(RUG_PALS);
      let grid, gp = pal;
      if (kind === 'round') { const rx = randi(24, 38); grid = genRugRound(rx, Math.round(rx * 0.6), randi(0, 2)); }
      else if (kind === 'rect' || kind === 'torn') grid = genRugRect(randi(30, 46), randi(18, 26), kind === 'torn');
      else if (kind === 'oct') grid = genRugOct(randi(18, 26));
      else { grid = Math.random() < 0.5 ? PELT : PELT.map(r => r.slice().reverse()); gp = PELT_PAL; }
      const p = spot(grid[0].length + 30, grid[0].length * 0.9); if (p) gPaint(g, grid, gp, p.x - grid[0].length, p.y - grid.length);
    }
    // 깨진 바닥판
    for (let i = 0; i < randi(2, 5) * area; i++) { const p = spot(20, 0); if (!p) continue; for (let k = 0; k < randi(4, 9); k++) { g.fillStyle = pick(['#121017', '#0b0a0e', '#3a3642']); g.fillRect(p.x + randi(-8, 8) * 2, p.y + randi(-4, 4) * 2, 2 * randi(1, 3), 2); } }
    // 핏자국 웅덩이 (도트)
    for (let i = 0; i < randi(0, 3) * area; i++) { const p = spot(30, 0); if (p) scatterPatch(g, p.x, p.y, randi(10, 22), randi(6, 12), ['#4a0c12', '#5a1016', '#3a080c'], 0.6); }
    // 뼈 · 해골
    for (let i = 0; i < randi(1, 4) * area; i++) { const p = spot(20, 6); if (p) gPaint(g, BONES, PROP_MAPS.deerSkull[1], p.x, p.y); }
    for (let i = 0; i < randi(0, 2) * area; i++) { const p = spot(20, 6); if (p) gPaint(g, fromRows(['.kkk.', 'kWWWk', 'kkWkk', 'kWWWk', '.kWk.']), PROP_MAPS.deerSkull[1], p.x, p.y); }
    // 바닥 촛불 무리 (벽 가까이)
    for (let i = 0; i < randi(0, 3); i++) { const x = rand(A.x0 + 30, A.x1 - 30), y = pick([A.y0 + 12, A.y1 - 14]); if (busy(x, y, 8)) continue; gPaint(g, CANDLES, { e: '#e8e0c8', E: '#bcb4a0', w: '#a49c8e', k: '#0b0a0e', o: '#ffc060' }, x, y - 10); fl.push({ x: x + 6, y: y - 6, r: 44, a: 0.45, c: '255,190,90', ca: 0.14, flick: true }); }
    // 잔해 조각
    for (let i = 0; i < 6 * area; i++) { const p = spot(10, 0); if (p) { g.fillStyle = pick(['#2a2731', '#3a3642', '#4d4858']); g.fillRect(p.x, p.y, 2 * randi(1, 3), 2 * randi(1, 2)); } }
  }

  // 성채 윗벽 장식: 창문 자리마다 창·태피스트리·방패·초상화·사슬·해골 벽감 중 하나
  function paintCastleWall(g) {
    const T0 = A.y0 - 100;
    for (let i = 0; i < PILLARS.length - 1; i++) {
      const mx = Math.round((PILLARS[i] + PILLARS[i + 1]) / 4) * 2;
      if (Math.abs(mx - DOOR.n.x) < (CUR_ROOM && CUR_ROOM.doors && CUR_ROOM.doors.n != null ? 40 : 8) || (CUR_ROOM && CUR_ROOM.sealW && Math.abs(mx - DOOR.n.x) < 110)) continue; // v2.59 인장 벽 둘레엔 장식 없음
      if (typeof WDECO !== 'undefined' && G && G.stage === 2) { const k2 = WDECO.pick(CUR_ROOM, i, T0); if (k2 && k2 !== 'w2') WDECO.draw(g, k2, WDECO.slotX(i), T0); continue; } // v3.29 2장 새 벽장식 · 대칭 배치 (창은 03에서)
      const k = ROOMSTYLE.wall ? ROOMSTYLE.wall[i % ROOMSTYLE.wall.length] : 'window';
      if (k === 'window') continue;
      { const m0 = PROP_MAPS[k], g0 = fromRows(m0[0]), w0 = g0[0].length * 2, h0 = g0.length * 2, y0 = T0 + 30 - h0 / 2 + (k === 'tapestry' ? 6 : 0); if (typeof OCC !== 'undefined' && !OCC.wall(mx - w0 / 2, y0, w0, h0)) continue; } // v2.85 벽 장식은 앞에 선 소품 · 장애물 그림과 겹치면 걸지 않음
      // 창을 벽돌로 덮고 장식을 건다
      g.fillStyle = '#121017'; g.fillRect(mx - 14, T0 + 2, 28, 40);
      for (let y = T0 + 2; y < T0 + 42; y += 8) for (let x = mx - 14 + ((y / 8) % 2) * 9 - 9; x < mx + 14; x += 18) { g.fillStyle = '#2a2731'; g.fillRect(Math.max(mx - 14, x), y, Math.min(17, mx + 14 - Math.max(mx - 14, x)), 7); }
      const m = PROP_MAPS[k];
      const grid = fromRows(m[0]), w = grid[0].length * 2, h = grid.length * 2;
      gPaint(g, grid, m[1], mx - w / 2, T0 + 30 - h / 2 + (k === 'tapestry' ? 6 : 0));
    }
  }

  // ================================================================ v1.55 맵 분위기 (모두 2px 칸 단위 · 디더는 그늘에만)
  // 챕터1: 구름 그림자 · 반딧불이 깜빡임 · 날리는 꽃씨 · 연못 물고기 / 챕터2: 달빛 줄기+먼지 · 횃불 3단계 일렁임 · 쥐 · 물방울
  // 챕터3: 횃불 불티 · 연기 · 울타리 위 까마귀 / 챕터4: 재 눈(절반) · 성벽 너머 잉걸 섬광 · 화로·횃불 불꽃 3단계 + 연기
  const AMB = { room: null, s: null };

  const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let CLOUD_CV = null;

  function cloudStamp() { // 구름 그림자: 가운데로 갈수록 칸이 촘촘한 디더 그늘 (검은 2px 칸만)
    if (CLOUD_CV) return CLOUD_CV;
    const W = 170, H = 74, [cv, g] = mkCanvas(W * 2, H * 2); g.fillStyle = '#000';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = ((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2 + 0.12 * Math.sin(x * 0.21) * Math.cos(y * 0.33); if (e < 1 && Math.min(1, (1 - e) * 1.7) * 16 > BAY4[(y & 3) * 4 + (x & 3)]) g.fillRect(x * 2, y * 2, 2, 2); }
    return (CLOUD_CV = cv);
  }

  const aS2 = v => Math.round(v / 2) * 2, hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

  const crowX = () => { for (let t = 0; t < 20; t++) { const x = aS2(rand(A.x0 + 60, A.x1 - 60)); if (TORCHES.every(tc => Math.abs(tc.x - x) > 20) && Math.abs(x - DOOR.n.x) > 40) return x; } return aS2(A.x0 + 90); };
 // 울타리 가로대 위
  function ambState() {
    const R = G.dun && G.dun.cur; if (!R || G.dun.forge || G.dun.home) return null;
    if (AMB.room === R) return AMB.s;
    AMB.room = R; const st = G.stage, S = AMB.s = { st, t0: time };
    if (st === 1) {
      S.clouds = [0, 1].map(i => ({ x: A.x0 - 340 - i * 620 + rand(0, 200), y: rand(A.y0 + 40, A.y1 - 160), v: rand(10, 14) }));
      S.seeds = Array.from({ length: 9 }, () => ({ x: rand(0, VW), y: rand(0, VH), c: pick(['#f0ecdc', '#f0b4d2', '#f0ecdc', '#e8d890']), p: rand(0, 6) }));
      S.ponds = (R.obs || []).filter(b => b.pool); S.fish = null; S.nextFish = time + rand(3, 7);
    } else if (st === 2) {
      const xs = PILLARS.slice(0, -1).map((x, i) => (x + PILLARS[i + 1]) / 2).filter(x => !R.sealW || x < DOOR.n.x - 150 || x > DOOR.n.x + 100); S.beams = []; // v2.64 달빛 줄기가 인장 벽을 가리지 않게
      for (const x of xs) if (hsh(x, R.x || 0) < 0.45) S.beams.push({ x: aS2(x - 30), motes: Array.from({ length: 7 }, () => ({ u: rand(0, 40), v: rand(0, 1), p: rand(0, 9) })) });
      if (!S.beams.length && xs.length) S.beams.push({ x: aS2(xs[1 % xs.length] - 30), motes: Array.from({ length: 7 }, () => ({ u: rand(0, 40), v: rand(0, 1), p: rand(0, 9) })) });
      S.hole = aS2(rand(A.x0 + 60, A.x1 - 60)); S.rat = null; S.nextRat = time + rand(2, 6); S.drips = []; S.nextDrip = time + rand(1, 3);
    } else if (st === 3) {
      S.crow = { x: crowX(), y: A.y0 - 30, state: 'perch', t: 0 }; S.nextCrow = 0;
      S.embers = []; S.smoke = [];
    } else if (st === 4) { S.smoke = []; }
    return S;
  }

  // v3.19 웅덩이 자리의 잔움직임 — 1장 저수지 · 샘 / 3장 피웅덩이: 가끔 보글거림, 4장 불탄 자리: 잔불이 깜빡이고 일렁임 (캐릭터 · 적이 앞을 가리면 그리지 않음)
  function pitFx(S) {
    const R = G.dun.cur, st = S.st; if (st < 1 || st > 4) return;
    const hid = (x, y) => { const h = o => o && Math.abs(o.x - x) < 16 && o.y > y - 4 && o.y < y + 40; return h(G.player) || (G.enemies || []).some(h) || (G.allies || []).some(h); };
    if (st === 4) { // 잔불: 뜨거운 자리마다 느리게 숨 쉬는 빛 + 낱알이 자리를 바꿔 깜빡임 + 드물게 불티
      (R.sprites || []).forEach((sp, si) => { const H = sp.cv && sp.cv.hot; if (!H) return; H.forEach(([hx, hy], i) => { const x = sp.x + hx * 2, y = sp.y + hy * 2; if (hid(x, y)) return;
        const ph = time * 2.2 + i * 1.7 + si, br = 0.5 + 0.5 * Math.sin(ph) * Math.sin(ph * 0.37 + 1), k = Math.floor(time * 7 + i * 3 + si * 5);
        ctx.fillStyle = `rgba(255,120,40,${(0.08 + 0.14 * br).toFixed(3)})`; ctx.fillRect(x - 10, y - 4, 20, 10); ctx.fillRect(x - 6, y - 6, 12, 14);
        for (let n = 0; n < 3; n++) { const a = hsh(k + n * 13, i + si * 7), b = hsh(k + n * 29, i * 3 + si); if (a > 0.35 + 0.5 * br) continue; ctx.fillStyle = b < 0.4 ? '#ffe08a' : '#ffa040'; ctx.fillRect(aS2(x - 8 + a * 40 % 16), aS2(y - 4 + b * 8), 2, 2); }
        if (Math.random() < 0.012) G.parts.push({ x: x + rand(-6, 6), y: y + rand(-2, 2), vx: rand(-8, 8), vy: -rand(18, 34), t: rand(0.5, 0.9), c: pick(['#ffa040', '#e8601c', '#ffe08a']), g: -10 }); }); });
      return; }
    if (st === 2) { // 낭떠러지: 어둠에서 흐린 먼지 · 찬 안개가 천천히 떠오름 + 가끔 가장자리에서 돌 부스러기가 떨어져 어둠 속으로 사라짐
      if (!S.chasms) { S.chasms = (R.obs || []).filter(b => !b.c && Math.min(b.w, b.h) >= 40 && (b.t === 'pit' || (b.t === 'wall' && Math.min(b.w, b.h) >= 56))); S.peb = []; S.nextPeb = time + rand(2, 5); }
      S.chasms.forEach((b, bi) => { const n = Math.max(2, Math.min(8, Math.round(b.w * b.h / 2200))), yb = b.y1 - 16, yt = b.y0 + 8; if (yb - yt < 10) return;
        for (let i = 0; i < n; i++) { const per = 4.5 + hsh(i, bi + 3) * 3.5, tt = time / per + hsh(i * 7, bi), u = tt - Math.floor(tt), cyc = Math.floor(tt), bx = b.x0 + 10 + hsh(i + cyc * 5, bi * 3 + 1) * (b.w - 20), rise = Math.min(yb - yt, 46 + hsh(i, cyc) * 30), y0 = yb - hsh(cyc, i + bi) * Math.max(0, yb - yt - rise);
          const x = aS2(bx + Math.sin(time * 0.8 + i * 2.1) * 4), y = aS2(y0 - u * rise), al = Math.sin(Math.PI * u) * 0.6; if (al < 0.06 || hid(x, y)) continue;
          ctx.globalAlpha = al; ctx.fillStyle = i % 3 === 0 ? '#8296b4' : '#566a8a'; ctx.fillRect(x, y, 2, 2);
          if (i % 4 === 1) { ctx.globalAlpha = al * 0.55; ctx.fillStyle = '#3e4c68'; ctx.fillRect(x - 2, y + 2, 2, 2); ctx.fillRect(x + 2, y + 2, 2, 2); ctx.fillRect(x, y + 4, 2, 2); ctx.fillRect(x + 4, y, 2, 2); } }
        ctx.globalAlpha = 1; });
      if (S.chasms.length && time > S.nextPeb) { const b = pick(S.chasms), side = Math.random(), x = aS2(side < 0.6 ? rand(b.x0 + 8, b.x1 - 8) : side < 0.8 ? b.x0 + 4 : b.x1 - 6), y = aS2(side < 0.6 ? b.y0 + 2 : rand(b.y0 + 4, b.y0 + b.h * 0.4));
        for (let i = 0; i < (Math.random() < 0.4 ? 2 : 1); i++) S.peb.push({ x: x + i * 4, y, t: time + i * 0.12, d: Math.min(b.y1 - 14 - y, rand(34, 60)) }); S.nextPeb = time + rand(4, 9) / Math.min(2, S.chasms.length); }
      for (let i = S.peb.length - 1; i >= 0; i--) { const q = S.peb[i], el = time - q.t; if (el < 0) continue; const u = el / 0.55; if (u > 1 || q.d < 8) { S.peb.splice(i, 1); continue; } const y = aS2(q.y + u * u * q.d); if (hid(q.x, y)) continue;
        if (u < 0.2) { ctx.fillStyle = '#6e6860'; ctx.fillRect(q.x - 4, q.y - 2, 2, 2); ctx.fillRect(q.x + 4, q.y, 2, 2); } // 가장자리에서 부스러지는 먼지
        ctx.globalAlpha = 1 - u * 0.8; ctx.fillStyle = u < 0.35 ? '#a8a296' : u < 0.7 ? '#6e6860' : '#3a3940'; ctx.fillRect(q.x, y, 2, 2); if (u < 0.5) { ctx.fillStyle = '#4e4a44'; ctx.fillRect(q.x + 2, y, 2, 2); } ctx.globalAlpha = 1; }
      return; }
    if (!S.bubPits) { S.bubPits = (R.obs || []).filter(b => b.t === 'pit' && !b.c && !b.brook && Math.min(b.w, b.h) >= 30); S.bub = []; S.nextBub = time + rand(0.5, 2); }
    if (S.bubPits.length && time > S.nextBub) { const b = pick(S.bubPits), ix = Math.min(16, b.w * 0.25), x = aS2(rand(b.x0 + ix, b.x1 - ix)), y = aS2(rand(b.y0 + Math.min(24, b.h * 0.45), b.y1 - Math.min(10, b.h * 0.2))), n = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) S.bub.push({ x: x + i * randi(2, 4) * 2, y: y + i * randi(-2, 2) * 2, t: time + i * 0.18, big: Math.random() < 0.4 }); S.nextBub = time + rand(0.7, 2.6) / Math.min(3, S.bubPits.length); }
    const C = st === 3 ? ['#c83a34', '#7c1416', '#f08a80', '#2c050a'] : ['#8ab0c8', '#3e5a82', '#d8ecf4', '#1c3048']; // 테 · 그늘 · 반짝임 · 터진 자국
    for (let i = S.bub.length - 1; i >= 0; i--) { const q = S.bub[i], k = Math.floor((time - q.t) / 0.13); if (k < 0) continue; if (k > (q.big ? 5 : 4)) { S.bub.splice(i, 1); continue; } if (hid(q.x, q.y)) continue;
      const px = (dx, dy, c) => { ctx.fillStyle = c; ctx.fillRect(q.x + dx * 2, q.y + dy * 2, 2, 2); }, top = q.big ? 3 : 2;
      if (k === 0) px(0, 0, C[1]);
      else if (k === 1) { px(0, 0, C[0]); px(1, 0, C[1]); }
      else if (k < top + 1) { px(0, -1, C[0]); px(1, -1, C[0]); px(-1, 0, C[0]); px(2, 0, C[1]); px(0, 0, C[2]); px(1, 0, C[3]); px(0, 1, C[1]); px(1, 1, C[1]); if (q.big && k === top) { px(-1, -1, C[0]); px(2, -1, C[1]); px(0, -2, C[0]); px(1, -2, C[0]); px(0, -1, C[2]); } }
      else { const r = k - top; px(-1 - r, 0, C[0]); px(2 + r, 0, C[0]); px(0, -1 - r, C[2]); px(1, 1, C[3]); px(0, 1, C[3]); } }
  }

  // 어둠보다 아래(세계 좌표): 구름 그림자 · 물고기 · 쥐 · 물방울 · 연기 · 까마귀
  function ambBack() {
    const S = ambState(); if (!S) return; const st = S.st, P = G.player;
    pitFx(S);
    if (st === 1) {
      ctx.save(); ctx.globalAlpha = 0.3;
      for (const c of S.clouds) { const x = aS2(c.x + (time - S.t0) * c.v); if (x > A.x1 + 40) c.x -= (A.x1 - A.x0) + 760; ctx.drawImage(cloudStamp(), x, aS2(c.y)); }
      ctx.restore();
      if (S.ponds.length && !S.fish && time > S.nextFish) { const b = pick(S.ponds); S.fish = { x: aS2(b.x + rand(-b.w * 0.2, b.w * 0.2)), y: aS2(b.y + rand(-b.h * 0.15, b.h * 0.15)), t: time, d: Math.random() < 0.5 ? 1 : -1 }; }
      if (S.fish) { const f = S.fish, k = Math.floor((time - f.t) / 0.1);
        if (k < 6) { const a = [[0, 0], [1, -3], [3, -5], [5, -5], [7, -3], [8, 0]][k]; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(f.x + (a[0] * f.d - f.d) * 2, f.y + a[1] * 2, 2, 2); ctx.fillStyle = '#e6aa5a'; ctx.fillRect(f.x + a[0] * f.d * 2, f.y + a[1] * 2, 2, 2); ctx.fillStyle = '#c8783c'; ctx.fillRect(f.x + (a[0] * f.d + f.d) * 2, f.y + a[1] * 2, 2, 2); }
        for (const [kk, cx] of [[k, f.x], [k - 6, f.x + 16 * f.d]]) if (kk >= 0 && kk < 4) { ctx.fillStyle = kk < 2 ? '#7a98c0' : '#3e5a82'; const r = kk + 1; for (let a = 0; a < 12; a++) { const an = a / 12 * Math.PI * 2; ctx.fillRect(aS2(cx + Math.cos(an) * r * 3.2), aS2(f.y + 2 + Math.sin(an) * r * 1.4), 2, 2); } }
        if (k > 11) { S.fish = null; S.nextFish = time + rand(5, 11); } }
    } else if (st === 2) {
      const wy = A.y0 + 4; ctx.fillStyle = '#060508'; ctx.fillRect(S.hole, wy - 2, 6, 4); ctx.fillStyle = '#1a161e'; ctx.fillRect(S.hole - 2, wy - 4, 10, 2);
      if (!S.rat && time > S.nextRat) { const fromR = Math.random() < 0.5; S.rat = { x: aS2(fromR ? Math.min(A.x1 - 20, S.hole + rand(200, 420)) : Math.max(A.x0 + 20, S.hole - rand(200, 420))), d: fromR ? -1 : 1 }; }
      if (S.rat) { const r = S.rat; if (Math.floor(time * 30) % 2 === 0) r.x += r.d * 4; const leg = Math.floor(time * 15) % 2, d = r.d, X = r.x, Y = wy;
        if ((X - S.hole) * d >= 0) { S.rat = null; S.nextRat = time + rand(8, 15); }
        else { const C = (dx, dy, c) => { ctx.fillStyle = c; ctx.fillRect(X + dx * 2 * d, Y + dy * 2, 2, 2); };
          C(-2, 0, '#5a504c'); C(-3, 0 + leg, '#5a504c'); C(-1, 0, '#6e625c'); C(0, 0, '#6e625c'); C(1, 0, '#6e625c'); C(0, -1, '#5a504c'); C(2, 0, '#c87884'); C(1, -1, '#0b0a0e');
          C(0, 1 - leg, '#0b0a0e'); C(-1, leg, '#0b0a0e'); } }
      if (time > S.nextDrip) { S.drips.push({ x: aS2(rand(Math.max(A.x0, CAMX), Math.min(A.x1, CAMX + VW))), y0: A.y0 - 14, y1: aS2(A.y0 + rand(30, 150)), t: time }); S.nextDrip = time + rand(1.6, 3.4); }
      for (let i = S.drips.length - 1; i >= 0; i--) { const d = S.drips[i], el = time - d.t, fall = (d.y1 - d.y0) / 180;
        if (el < fall) { const y = aS2(d.y0 + el * 180); ctx.fillStyle = '#5a6e8c'; ctx.fillRect(d.x, y - 2, 2, 2); ctx.fillStyle = '#96aac8'; ctx.fillRect(d.x, y, 2, 2); }
        else { const k = Math.floor((el - fall) / 0.09); if (k > 3) { S.drips.splice(i, 1); continue; } ctx.fillStyle = k < 2 ? '#50648a' : '#323c54'; const r = k + 1; for (let a = 0; a < 8; a++) { const an = a / 8 * Math.PI * 2; ctx.fillRect(aS2(d.x + Math.cos(an) * r * 3), aS2(d.y1 + Math.sin(an) * r * 1.2), 2, 2); } } }
    } else if (st === 3 || st === 4) {
      // 연기: 3칸 → 2칸 → 1칸으로 줄며 오름 (녹아 사라지지 않음)
      TORCHES.forEach((tc, i) => { for (let n = 0; n < 2; n++) { const a = Math.floor((time * 6 + i * 5 + n * 8)) % 16, sz = a < 6 ? 3 : a < 11 ? 2 : a < 14 ? 1 : 0; if (!sz) continue;
        const x = aS2(tc.x - 2 + Math.floor(a / 5) * 2 * (i % 2 ? 1 : -1)), y = aS2(tc.y - 10 - a * 2);
        for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) { ctx.fillStyle = (dx + dy) % 2 ? '#3e322c' : '#5a4a40'; ctx.fillRect(x + dx * 2, y + dy * 2, 2, 2); } } });
      if (st === 3) { // 울타리 위 까마귀: 두리번대다 플레이어가 다가오면 날아감, 한참 뒤 다른 자리에 다시 앉음
        const c = S.crow;
        if (c.state === 'perch' && Math.abs(P.x - c.x) < 100 && P.y < A.y0 + 90) { c.state = 'fly'; c.t = time; c.d = P.x < c.x ? 1 : -1; }
        if (c.state === 'gone' && time > c.t) { c.x = crowX(); c.state = Math.hypot(P.x - c.x, P.y - c.y) > 160 ? 'perch' : 'gone'; c.t = time + 2; }
        const B = (dx, dy, col) => { ctx.fillStyle = col; ctx.fillRect(dx, dy, 2, 2); };
        if (c.state === 'perch') { const fl = Math.floor(time / 1.1 + c.x) % 3 === 0 ? -1 : 1, X = c.x, Y = c.y;
          for (const [x, y] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1], [0, 1], [3, 1], [-1, 0]]) B(X + x * 2 * fl, Y + y * 2, '#1a161e');
          B(X + 4 * 2 * fl, Y - 2, '#1a161e'); B(X + 3 * 2 * fl, Y - 2, '#d84a32'); B(X + 5 * 2 * fl, Y - 2, '#c8a040'); }
        else if (c.state === 'fly') { const k = Math.floor((time - c.t) / 0.07), X = c.x + k * 8 * c.d, Y = c.y - k * 4, w = k % 2 ? -1 : 1;
          for (const [x, y] of [[0, 0], [1, 0], [2, 0], [-1, -w], [3, -w], [-2, -2 * w], [4, -2 * w]]) B(aS2(X) + x * 2 * c.d, aS2(Y) + y * 2, '#1a161e');
          if (k > 26) { c.state = 'gone'; c.t = time + rand(14, 24); } }
      }
    }
  }

  // 어둠보다 위(세계 좌표): 꽃씨 · 달빛 줄기 · 불티 · 잉걸 섬광 — 빛나는 것들
  function ambFront() {
    const S = ambState(); if (!S) return; const st = S.st;
    if (st === 1) { // 바람에 날리는 꽃씨·꽃잎 (0.1초마다 한 칸씩)
      const k = Math.floor(time * 10);
      for (const sd of S.seeds) { const x = ((aS2(sd.x) + k * 2) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = ((aS2(sd.y) + (Math.floor(k / 4 + sd.p) % 3) * 2 - Math.floor(k / 8) * 2) % VH + VH) % VH;
        ctx.fillStyle = sd.c; ctx.fillRect(aS2(CAMX) + x, aS2(CAMY) + y, 2, 2); }
    } else if (st === 2) { // 높은 창의 달빛 줄기 (디더 없이 같은 세기, 가장자리는 칸 계단) + 그 안을 떠도는 먼지
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const b of S.beams) { const y0 = A.y0 - 100, L = 330; // v1.62 성벽 맨 위(맵 끝)에서 시작
        if (!AMB.beam) { const [bc, bg] = mkCanvas(44 + aS2(L * 0.55) + 2, L); for (let y = 0; y < L; y += 2) { bg.fillStyle = y < L - 50 ? 'rgba(70,84,130,.13)' : 'rgba(70,84,130,.07)'; bg.fillRect(aS2(y * 0.55), y, 44, 2); } AMB.beam = bc; }
        ctx.drawImage(AMB.beam, b.x, y0);
        for (const m of b.motes) { const v = ((m.v * L + Math.floor(time * 2.5 + m.p) * 2) % L), u = m.u + (Math.floor(time * 1.3 + m.p) % 2) * 2; ctx.fillStyle = Math.floor(time * 2 + m.p) % 7 ? 'rgba(190,200,230,.75)' : 'rgba(120,130,160,.6)'; ctx.fillRect(b.x + aS2(v * 0.55) + aS2(u), y0 + aS2(v), 2, 2); } }
      ctx.restore();
    } else if (st === 3) { // 횃불 불티: 칸 단위로 솟으며 식어감
      TORCHES.forEach((tc, i) => { for (let n = 0; n < 4; n++) { const ph = hsh(i, n) * 12, a = Math.floor(time * 9 + ph) % 12, dr = Math.round(hsh(n, i) * 2) - 1;
        ctx.fillStyle = a < 5 ? '#ffbe50' : a < 9 ? '#dc5a1e' : '#783214'; ctx.fillRect(aS2(tc.x + dr * Math.floor(a / 4) * 2 + (Math.floor(a / 2) % 2) * 2), aS2(tc.y - 8 - a * 2), 2, 2); } });
    } else if (st === 4) { // 성벽 너머 하늘의 잉걸 섬광: 가끔 두 번 번쩍 (계단식 세기)
      const c = (time % 9), lv = c < 0.12 ? 3 : c < 0.24 ? 5 : c < 0.36 ? 3 : c < 0.48 ? 1 : c > 1.2 && c < 1.32 ? 2 : c > 1.32 && c < 1.44 ? 4 : c > 1.44 && c < 1.56 ? 2 : 0;
      if (lv) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let r = 0; r < 7; r++) { ctx.fillStyle = `rgba(255,110,30,${(lv * (7 - r) / 7 * 0.035).toFixed(3)})`; ctx.fillRect(A.x0 - 40, A.y0 - 96 + r * 8, A.x1 - A.x0 + 80, 8); } ctx.restore(); }
    }
  }

  function drawFireflies() {
    if (G.stage !== 1 || !G.flies) return;
    for (const f of G.flies) {
      const tq = Math.floor(time * 4) / 4, x = aS2(f.x + Math.sin(tq * f.s + f.p) * f.rx), y = aS2(f.y + Math.sin(tq * f.s * 1.3 + f.p * 2) * f.ry), ph = Math.floor(time * 3 + f.p * 3) % 9; // v1.55
      if (ph >= 5) continue; f.cx = x; f.cy = y;
      if (ph === 1 || ph === 2) { ctx.fillStyle = 'rgba(200,255,120,.35)'; ctx.fillRect(x - 2, y, 6, 2); ctx.fillRect(x, y - 2, 2, 6); }
      ctx.fillStyle = ph === 1 || ph === 2 ? '#e8ff8a' : '#86b84a'; ctx.fillRect(x, y, 2, 2);
    }
  }

  // ================================================================ 문 표시: 문마다 양옆 기둥 + 불 — "불 두 개가 켜진 곳 = 나가는 문"
  // 1장 이끼 낀 통나무 · 2장 돌기둥 · 3장 밧줄 감은 통나무 · 4장 잿빛 돌기둥. 불은 열려 있으면 주황, 봉쇄·보스 봉인 중이면 붉게 낮아짐
  const GATE_PAL = {
    1: { k: '#0b0806', s: '#c8a070', w: '#b08a5a', h: '#8a6a44', l: '#6a4e30', d: '#4a3420', D: '#2e1e12', m: '#3a6a2a', M: '#5a8a3a', i: '#1a1820', I: '#5a5664' },
    2: { k: '#0b0a0e', s: '#d8d0c0', w: '#a49c8e', h: '#6e687a', l: '#504a5c', d: '#36313f', D: '#211e28', m: '#3a5226', M: '#567234', i: '#1a1820', I: '#6a6478' },
    3: { k: '#0b0806', s: '#c8a070', w: '#9a6a40', h: '#8a6038', l: '#6a4628', d: '#4a301a', D: '#2a1a0e', m: '#8a6034', M: '#c8a070', i: '#1a1210', I: '#5a4a3c' },
  };

  GATE_PAL[4] = GATE_PAL[2];

  const gateMat = () => (G.stage === 2 || G.stage === 4 ? 'stone' : G.stage === 3 ? 'rope' : 'moss');

  function genGatePost(hc, mat, bowl) { // 칸 단위 (가로 10 = 몸 6 + 머리·받침 8 + 외곽선)
    const top = bowl ? 2 : 0, H0 = top + 2 + hc + 2 + 1, g = mkGrid(10, H0 + 1);
    if (bowl) { for (let x = 2; x <= 7; x++) g[1][x] = 'I'; for (let x = 3; x <= 6; x++) g[2][x] = 'i'; }
    const y0 = top + 1;
    for (let x = 1; x <= 8; x++) { g[y0][x] = mat === 'stone' ? 'w' : 's'; g[y0 + 1][x] = x === 8 ? 'd' : 'h'; }
    for (let y = y0 + 2; y < y0 + 2 + hc; y++) {
      const r = y - y0 - 2;
      for (let x = 2; x <= 7; x++) g[y][x] = x === 2 ? 'h' : x <= 4 ? 'l' : x <= 6 ? 'd' : 'D';
      if (mat === 'stone' && r % 5 === 4) for (let x = 2; x <= 7; x++) g[y][x] = 'D';
      if (mat !== 'stone' && r % 6 === 5) for (let x = 3; x <= 6; x++) g[y][x] = 'D';
      if (mat === 'rope' && (r === 2 || r === hc - 4)) for (let x = 2; x <= 7; x++) g[y][x] = x % 2 ? 'M' : 'm';
      if (mat === 'moss' && (r * 7 + 3) % 5 === 0) g[y][2 + (r % 2)] = 'M';
    }
    const yb = y0 + 2 + hc; for (let x = 1; x <= 8; x++) { g[yb][x] = mat === 'moss' && x % 3 === 0 ? 'm' : 'l'; g[yb + 1][x] = 'd'; }
    return gOutline(g);
  }

  function genGateBeam(wc, mat) { // 남쪽 문 상인방 (양 끝에 불그릇)
    const g = mkGrid(wc + 2, 9);
    for (const ex of [3, wc - 4]) { for (let x = ex - 2; x <= ex + 3; x++) g[1][x] = 'I'; for (let x = ex - 1; x <= ex + 2; x++) g[2][x] = 'i'; }
    for (let x = 1; x <= wc; x++) {
      g[3][x] = mat === 'stone' ? 'w' : 's'; g[4][x] = 'h'; g[5][x] = (x % 6 === 0) ? 'D' : 'l'; g[6][x] = 'd'; g[7][x] = 'D';
      if (mat === 'moss' && (x * 5) % 7 === 0) g[3][x] = 'M';
      if (mat === 'rope' && (x === 6 || x === wc - 5)) for (let y = 4; y <= 7; y++) g[y][x] = y % 2 ? 'M' : 'm';
    }
    if (mat === 'stone') { const c = Math.floor(wc / 2); for (let x = c - 1; x <= c + 2; x++) { g[2][x] = 'w'; g[3][x] = 's'; g[4][x] = 'w'; } }
    return gOutline(g);
  }

  const gateArt = (key, fn) => art('gate' + G.stage + key, () => { const c = fn(); return G.stage === 4 ? ashify(c) : c; });

  function gateParts(d) { // 문 하나의 기둥·상인방 위치(월드 px)와 불 자리
    const p = DOOR[d], mat = gateMat(), out = [], fl = [];
    const post = (cx, baseY, hc, bowl) => { const c = gateArt('p' + hc + (bowl ? 'b' : ''), () => gCanvas(genGatePost(hc, mat, bowl), GATE_PAL[G.stage] || GATE_PAL[2])); const x = (Math.round(cx - c.width / 2) & ~1), y = (Math.round(baseY - c.height) & ~1); out.push({ c, x, y, sy: baseY }); if (bowl) fl.push({ x: x + c.width / 2, y: y + 4 }); };
    if (d === 'n') { post(p.x - 46, A.y0 + 10, 14, true); post(p.x + 46, A.y0 + 10, 14, true); }
    else if (d === 's') {
      post(p.x - 32, A.y1 + 10, 14, true); post(p.x + 32, A.y1 + 10, 14, true); // 상인방 없이 양옆 기둥만
    } else { const cx = d === 'w' ? A.x0 - 2 : A.x1 + 2; post(cx, p.y - 22, 5, true); post(cx, p.y + 44, 5, true); }
    return { parts: out, flames: fl };
  }

  const GATE_FLAME = [
    ['..o..', '.oyo.', '.oyo.', 'oyWyo', 'oyWyo', '.ooo.'],
    ['.o...', '.oo..', '.oyo.', 'oyWyo', 'oyWyo', '.ooo.'],
    ['...o.', '..oo.', '.oyo.', 'oyWyo', 'oyWyo', '.ooo.'],
  ];

  const GATE_FC = { open: { o: '#e2501c', y: '#ff9a2e', W: '#ffe28a' }, ash: { o: '#a02818', y: '#e05a2a', W: '#ffb070' }, shut: { o: '#5e0c14', y: '#b01e2a', W: '#ff6a5a' } };

  function gateFlameKind(st) { return st === 'open' ? (G.stage === 4 ? 'ash' : 'open') : 'shut'; }

  function drawGateFlame(f, kind, i) {
    const fr = kind === 'shut' ? 0 : Math.floor(time * 8 + i * 1.7) % 3, rows = GATE_FLAME[fr].slice(kind === 'shut' ? 2 : 0), pal = GATE_FC[kind];
    const x0 = (Math.round(f.x) - 5) & ~1, y0 = (Math.round(f.y) - rows.length * 2) & ~1;
    rows.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const c = pal[r[xx]]; if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + xx * 2, y0 + yy * 2, 2, 2); } } });
  }

  function gateEnts(ents) {
    const R = G.dun && G.dun.cur; if (!R || G.dun.forge || G.dun.home) return;
    for (const d in DIRS) {
      const st = doorState(R, d); if (st === 'none' || st === 'crack') continue;
      const { parts, flames } = gateParts(d), kind = gateFlameKind(st);
      parts.forEach((q, k) => ents.push({ y: q.sy, d: () => { ctx.drawImage(q.c, q.x, q.y); if (G.stage === 1) TRUTH.gatePost(R, d, k, q); /* v2.67 점액 묻은 문 기둥 */ if (k === parts.length - 1) flames.forEach((f, i) => drawGateFlame(f, kind, i + d.charCodeAt(0))); } }));
    }
  }

  function gateLights(lights) {
    const R = G.dun && G.dun.cur; if (!R || G.dun.forge || G.dun.home) return;
    for (const d in DIRS) { const st = doorState(R, d); if (st === 'none' || st === 'crack') continue; const k = gateFlameKind(st);
      for (const f of gateParts(d).flames) lights.push({ x: f.x, y: f.y - 6, r: k === 'shut' ? 44 : 64 + Math.sin(time * 9 + f.x) * 2, a: k === 'shut' ? 0.45 : 0.7, c: k === 'shut' ? '255,60,60' : k === 'ash' ? '255,120,70' : '255,170,80', ca: k === 'shut' ? 0.12 : 0.18 }); }
  }

  function roomEnts(ents) {
    const R = G.dun && G.dun.cur; if (!R) return;
    gateEnts(ents);
    if (R.sprites) for (const s of R.sprites) ents.push({ y: s.sy, d: s.ob && s.ob.tower ? () => { const P = G.player, b = s.ob, under = P.x > b.x0 - 6 && P.x < b.x1 + 6 && P.y > b.y0 - 50 && P.y < b.y1; ctx.globalAlpha = under ? 0.55 : 1; ctx.drawImage(s.cv, s.x, s.y); ctx.globalAlpha = 1; } : () => ctx.drawImage(s.cv, s.x, s.y) });
    if (R.props) for (const p of R.props) if (!PROPS[p.name].pit) ents.push({ y: p.y, d: () => drawProp(p) });
    if (G.drums) for (const dm of G.drums) ents.push({ y: dm.y, d: () => drawWarDrum(dm) });
    if (R.chest) ents.push({ y: R.chest.y + (R.chest.lift && !(R.chest.fall > 0) ? 1 : 0) /* v2.80 제단 위 상자는 제단 다음에 */, d: () => drawChest(R.chest) });
    if (R.socks) for (const s of R.socks) ents.push({ y: s.y, d: () => drawSock(s) });
    ashShotEnts(ents);
    if (R.srp) for (const s of R.srp) ents.push({ y: s.y, d: () => drawSR(s) });
    if (R.type === 'shop') { ents.push({ y: R.keeper ? R.keeper.y - 5 : CY - 28, d: () => drawShopKeeper(R) }); for (const s of R.shop) ents.push({ y: s.y, d: () => drawShopItem(s) }); }
    if (R.type === 'reward' && R.chest) ents.push({ y: R.chest.y - 1, d: () => drawTreasure(R) });
    if (R.type === 'shrine') SHRINE.ents(R, ents); // v3.25 빛의 샘: 빛기둥 · 흰 구체
    if (R.altars) for (const a of R.altars) ents.push({ y: a.y, d: () => drawAltar(a) }); // v2.02 피의 제단
    if (R.type === 'rest' && G.bonfire) BISTRO.ents(ents); // v3.10 모닥불 위 큰 솥 · 쿠오 · 쿠키
    if (R.type === 'home') HOME.ents(ents); // v2.97 시작 장소 NPC (역참 단군)
    if (R.type === 'archive') ARCH.ents(ents); // v3.00 코코아의 기록 보관소
  }

  function roomLights(lights) {
    const R = G.dun && G.dun.cur; if (!R) return;
    srLights(lights, R); if (R.type === 'shop') lights.push({ x: CX, y: CY + 40, r: 140, a: 0.45, c: '255,200,140', ca: 0.06 });
    if (R.type === 'reward' && R.chest) { lights.push({ x: R.chest.x, y: R.chest.y - 10, r: R.chest.opened ? 80 : 120, a: 0.75, c: '255,210,110', ca: R.chest.opened ? 0.1 : 0.22 }); }
    if (R.type === 'rest' && G.bonfire) lights.push({ x: G.bonfire.x, y: G.bonfire.y - 10, r: 150 + Math.sin(time * 8) * 6, a: 0.85, c: '255,150,60', ca: 0.22 });
    if (R.type === 'rest') BISTRO.lights(lights); // v3.10 쿠오 · 쿠키 · 메뉴판
    if (R.type === 'shrine') SHRINE.lights(R, lights); // v3.25
    if (R.exit) { lights.push({ x: R.exit.x, y: R.exit.y, r: 90, a: 0.7, c: '255,120,60', ca: 0.22 }); lights.push({ x: R.exit.x, y: R.exit.y - 70, r: 60, a: 0.45, c: '255,170,90', ca: 0.14 }); }
    if (R.tele && R.cleared) { lights.push({ x: R.tele.x, y: R.tele.y, r: 70, a: 0.6, c: '120,180,255', ca: 0.18 }); lights.push({ x: R.tele.x, y: R.tele.y - 60, r: 50, a: 0.4, c: '150,200,255', ca: 0.1 }); }
    if (R.props) for (const p of R.props) { const L = PROPS[p.name].light; if (L) lights.push({ x: p.x, y: p.y + L.dy, r: L.r + Math.sin(time * 9 + p.x) * 3, a: 0.8, c: L.c, ca: L.ca }); }
    for (const e of G.enemies) if (!e.dead && INV_MAP[e.type] && (e.fadeA == null || e.fadeA > 0.2)) lights.push({ x: e.x, y: e.y - 14, r: 64, a: 0.5, c: e.type === 'reaper' ? '200,140,255' : '255,180,120', ca: 0.12 }); // v1.59 난입자는 어둠 속에서도 보이게
    for (const e of G.enemies) if (!e.dead && e.type === 'reaper' && e.echoes) for (const q of e.echoes) if (!q.done) lights.push({ x: q.x, y: q.y - 14, r: 40, a: 0.35, c: '200,140,255', ca: 0.14 });
    for (const e of G.enemies) if (e.chak && e.chak.st !== 'held') lights.push({ x: e.chak.x, y: e.chak.y - 10, r: 30, a: 0.45, c: e.type === 'shrewB' ? '255,210,90' : '220,225,240', ca: 0.12 });
    for (const pr of G.eproj) if (pr.kind === 'ember') lights.push({ x: pr.x, y: pr.y - 10, r: 18, a: 0.35, c: '255,150,60', ca: 0.12 });
    for (const pr of G.eproj) if (pr.kind === 'crescent') lights.push({ x: pr.x, y: pr.y - 10, r: 22, a: 0.4, c: '200,140,255', ca: 0.12 });
    if (G.flatLights && G.flatLights.room === R) for (const l of G.flatLights) lights.push( /* v3.74 지금 방 바닥에서 만든 빛만 — 예전 방의 버섯 · 룬 · 모닥불 빛이 유적 · 놀이터 같은 다른 방 어둠 속에 떠 보이던 것 */l.flick ? Object.assign({}, l, { r: l.r + Math.sin(time * 10 + l.x) * 2 }) : l);
    if (G.stage === 1 && G.flies) for (const f of G.flies) if (f.cx != null) lights.push({ x: f.cx, y: f.cy, r: 14, a: 0.35, c: '220,255,120', ca: 0.2 });
    if (R.socks) for (const s of R.socks) { const on = s.dual ? G.dun.sock[0] || G.dun.sock[1] : G.dun.sock[s.i]; lights.push({ x: s.x, y: s.y - SOCK_H[SST()] + 6, r: on ? 64 + Math.sin(time * 9 + s.i) * 3 : 30, a: on ? 0.8 : 0.35, c: on ? SK().rgb : '200,200,220', ca: on ? 0.22 : 0.05 }); }
    if (R.chest && !R.chest.opened) lights.push({ x: R.chest.x, y: R.chest.y - 10, r: 60, a: 0.6, c: R.chest.kind === 'secret' ? '200,140,255' : '255,200,110', ca: 0.18 });
    if (R.chest && R.chest.kind === 'boss' && !R.chest.fall) lights.push({ x: R.chest.x, y: R.chest.y - 10, r: R.chest.opened ? 90 : 130, a: 0.8, c: '255,190,90', ca: R.chest.opened ? 0.1 : 0.25 });
    if (G.stage >= 2) for (const b of R.obs) if (b.t === 'post') continue; else if (b.t === 'pit') lights.push({ x: b.x, y: b.y0 + 10, r: Math.max(b.w, b.h) * 0.55, a: 0.22 }); else lights.push({ x: b.x, y: b.y - (b.t === 'pillar' ? 20 : 8), r: b.c ? 42 : Math.max(b.w, b.h) * 0.6 + 20, a: 0.28 });
    for (const d in DIRS) { const st = doorState(R, d); if (st === 'open' || st === 'sealed') { const q = doorIn(d, 6); lights.push({ x: q.x, y: q.y, r: 50, a: 0.45, c: st === 'sealed' ? '255,60,60' : null, ca: 0.1 }); } }
    gateLights(lights); // 문 기둥의 불
  }


'use strict';

// 잿빛 왕관 원정대 — 58_walldeco.js : v3.29 2장 · 4장 윗벽 장식 TO-BE (시안 _시안/2장_4장_벽장식_TOBE_시안01.html · 문장은 더 길게 · 창은 더 크게 44×78px)
//  · 4장 문장 깃발은 파란 바탕 · 아래가 곧은 깃발 + 금 술 (v3.29)
//  · 2장 창은 유리 없이 쇠창살(세로 3줄) + 뒤는 검은 어둠 (v3.29)
//  · 2장: 창 · 벽걸이 천 · 방패와 검 · 초상화 · 사슬 · 해골 벽감 / 4장: 잉걸빛 창 · 문장 · 초상화 · 유골함 벽감 (칸 = 2px)
//  · 종 · 칙령 · 기둥 깃발은 뺌 (4장 창 자리: 창 30% · 문장 30% · 초상화 20% · 유골함 20%)
const WDECO = (() => {
  const A_ = {"w2":{"rows":["......aaaaaaaaaa......",".....abbbbbccddda.....","....abbbbbbccdddda....","...abbbbeefgeedddda...","..abbbbgeehgeefdddda..",".abbbbfgeehgeehgdddda.",".abbbehgeehgeehgeddda.",".abbeehgeehgeehgeedda.",".abbeehgeehgeehgeedda.",".abbeehgeehgeehgeedda.",".abbeehgeehgeehgeedda.",".abbeehgeehgeehgeedda.",".aiieehgeehgeehgeeiia.",".abbeehgeehgeehgeedda.",".abbjjfjjjfjjjfjjjdda.",".abbkkkkkkkkkkkkkkdda.",".abbeehgeehgeehgeedda.",".abbeehgeehgeehgeedda.",".aiieehgeehgeehgeeiia.",".abbeehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".aiieehgeehgeehgeeiia.",".accjjfjjjfjjjfjjjdda.",".acckkkkkkkkkkkkkkdda.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".aiieehgeehgeehgeeiia.",".acceehgeehgeehgeedda.",".acceehgeehgeehgeedda.",".abbbbbbbbbbbbbbbbbba.",".acccccccccccccccccca.","..aaddddddddddddddda..","....aaaaaaaaaaaaaaa...","......................","......................"],"pal":{"a":"#0b0a0e","b":"#5e5a6a","c":"#4a4656","d":"#3a3644","e":"#07060a","f":"#a8a6b6","g":"#36343e","h":"#7c7a8a","i":"#2c2934","j":"#55535f","k":"#1a1820"}},"tapestry2":{"rows":["a..................a","baaaaaaaaaaaaaaaaaab","cddddddddddddddddddc","effffffffffffffffffe","aaabbbbbbbbbbbbbbaaa","..abghggihhggihgba..","..aeghggihhggihgea..","..abgeeeeeeeeeegba..","..abghggihhggihgba..","..aeghggiccggihgea..","..abghggcbbcgihgba..","..abghgcbjjbcihgba..","..aeghggbjjbgihgea..","..abghggbjjbgihgba..","..abghgbbjjbbihgba..","..aeghgbjjjjbihgea..","..abghgbbbbbbihgba..","..abghggihhggihgba..","..aeghggihhggihgea..","..abgeeeeeeeeeegba..","..abghggihhggihgba..","..aeghggihhggihgea..","..abghggihhggihgba..","..abghggieaggihgba..","..aeghggaaaegihgea..","..abghaea..aaehgba..","..abgeaa.....aagba..","..aeaa........aea...","...a...........a....","...................."],"pal":{"a":"#0b0a0e","b":"#d0a848","c":"#f0d47a","d":"#5a3a22","e":"#9a7430","f":"#3a2414","g":"#5c1016","h":"#8a2028","i":"#b8343a","j":"#3a0a10"}},"tapestry2t":{"rows":["a..................a","baaaaaaaaaaaaaaaaaab","cddddddddddddddddddc","effffffffffffffffffe","aaabbbbbbbbbbbbbbaaa","..abghggihhggihgba..","..aeghggihhggihgea..","..abgeeeeeeeeeegba..","...ajhggihhggihgba..","...ajhggiccggihgea..","..abghggcbbcgihgba..","..abghgcbjjbcihgba..","..aegjggbjjbgihgea..","..abjajgbjjbgiggba..","..abjaabbjjbbihgba..","...ajaabjjjjbghgea..","..abjaabbbbbbihjba..","..abjaajihhghijaa...","..aejajgihhgjijaea..","..abgeeeeeeeaea.a...","..abghggihhjaa......","...ajhggihja........","...ajhggija.........","..abghggiea.........","..aeghjgja..........","..abgjaea...........","..abeeaa............","..aeaa..............","...a................","...................."],"pal":{"a":"#0b0a0e","b":"#d0a848","c":"#f0d47a","d":"#5a3a22","e":"#9a7430","f":"#3a2414","g":"#5c1016","h":"#8a2028","i":"#b8343a","j":"#3a0a10"}},"shield2":{"rows":["..........................","..a....................a..",".aba...a..........a...aba.","..aca.ada........ada.aca..","...aeabaaaaaaaaaaaadaea...","....affffffffgggggggfa....","...adhfiiiiiijjjjjjghba...","..adaafiiiiiijjjjjjgaada..","...a.afiikiiijjjkjjga.a...",".....afiiiiikbjjjjjga.....",".....afiiiibbbbjjjjga.....",".....afiiiiiijjjjjjga.....",".....afllllllmmmmmmga.....",".....afllllllmmmmmmga.....",".....afllllllmmmmmmga.....",".....afiiiiiijjjjjjga.....","......afiiiiijjjjjga......",".......afiiiijjjjga.......","......afffiiijjjggfa......",".....afhaffikjjggahfa.....","....afha.affijgga.ahfa....","...afha...afijga...ahfa...","..afha.....afga.....ahfa..","..aha.......aa.......aha..","...a..................a...",".........................."],"pal":{"a":"#0b0a0e","b":"#d0a848","c":"#3a2414","d":"#9a7430","e":"#5a3a22","f":"#a8a6b6","g":"#7c7a8a","h":"#55535f","i":"#b8343a","j":"#8a2028","k":"#f0d47a","l":"#c4b89c","m":"#8a7e66"}},"portrait2":{"rows":["abbbbbbbbaabbbbbbbba","bccccccccccccccccccb","bcddddddddddddddddcb","bcdeeeeeeeeeeeeeedcb","bcdefgfgfgfgfgfgedcb","bcdegfgfgfgfgfgfedcb","bcdefgfghhhhhgfgedcb","bcdegfghgijjghgfedcb","bcdefgfhiijjfgfgedcb","bcdegfgfikjkjfgfedcb","bcdefgfgiijjjgfgedcb","bcdegfgfiijjjfgfedcb","bcdefgfgfijjfgfgedab","bcdegfgllmmnnfgfedab","bcdefgllllnnnnfgedab","bcdeglllllnnnnnfedab","bcdeflllllnnnnngedab","bcdeglllllnnnnnfedab","bcdeflllllnnnnngedab","bcdeglllllnnnnnfedab","bcdeeeeeeeeeeeeeedab","bcddddddddddddddddab","bcccccccccaaaaaaaaab","abbbbbbbbbbbbbbbbbba"],"pal":{"a":"#d0a848","b":"#0b0a0e","c":"#f0d47a","d":"#9a7430","e":"#64481c","f":"#3a2a40","g":"#2a1e30","h":"#3a2418","i":"#e0b894","j":"#b8906c","k":"#2a1a14","l":"#8a2028","m":"#d8c8a0","n":"#5c1016"}},"chains2":{"rows":["..aaaaaaaaaaaaaaaaaa..",".abbbbbbbbbbbbbbbbbba.",".acdccccccddccccccdca.",".aeeeeeeeeeeeeeeeeeea.","..aaadbaaaaaaaadbaaa..","...adaaba....adaaba...","...adaaba....adaaba...","....abca......abca....","....abca......abca....","...afdba......adba....","...adaaba....adaaba...","...adaaba....adaaba...","....abca......abca....","....abca......abca....","....adba......adba....","...adaaba....adafba...","...adafba....adaaba...","...addcca.....abca....","..adaaaaca....abca....","..ada..aca....adba....","..addaaccba..adaaba...","...aa..aaa...adfaba...","..............abca....","..............abca....",".............addcca...","............adaaaaca..","............ada..aca..","............addaaccba.",".............aa..aaa..","......................"],"pal":{"a":"#0b0a0e","b":"#7c7a8a","c":"#55535f","d":"#a8a6b6","e":"#36343e","f":"#7a4a2a"}},"niche2":{"rows":[".....aaaaaaaaaa.....","....abbbbbbbcdda....","...abbbbbbbbcddda...","..abbbbeeeeeedddda..",".abbbbeeeeeeeedddda.",".abbbeeeeeeeeeeddda.",".abbeeffffffffffdda.",".abbeeffffffffffdda.",".abbeeffffffffffdda.",".abbeeffffffffffdda.",".abbeeffffffffffdda.",".abbeeffgggfffffdda.",".abbeefgggghffffdda.",".abbeeggggghhfffdda.",".abbeegiggighffjdda.",".abbeegiigiigffkdda.",".abbeeggggghhffldda.",".abbeemgigihmffldda.",".abbehmmhhhmmfnldda.",".abbenhmmmmmmnhldda.",".abbbbbbbbbbbbbbbba.",".acccccccccccccccca.","..aaddddddddddddda..","....aaaaaaaaaaaaa..."],"pal":{"a":"#0b0a0e","b":"#5e5a6a","c":"#4a4656","d":"#3a3644","e":"#141218","f":"#1e1c24","g":"#ece4d0","h":"#8a7e66","i":"#100c10","j":"#ffe08a","k":"#ff9a40","l":"#d8d0b8","m":"#2c2934","n":"#c4b89c"}},"w4":{"rows":["......aaaaaaaaaa......",".....abcbcbcdceca.....","....abcbcbcdcececa....","...abfbfgfgfgfefefa...","..abfbfhfgfgfffefefa..",".abfbfgfgfgfgfgfefefa.",".afbfgfhfgfgfffgfefea.",".abfgfgfgfgfgfgfgfefa.",".abbggghgggggfgiggeea.",".abbggghgggggfggggeea.",".abbggghiggggfggggeea.",".abbggghgggggfggggeea.",".accjjjhjjjjjfjjjjcca.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjihjjjjjfjjjjeea.",".accjjkhjjkjjfkjjjcca.",".abbjjjhjjjjjfjjjjeea.",".addklkhklklkfklkleea.",".addhhhhhhhhhhhhhheea.",".addklkhklklkfklkleea.",".addlllhlllklflklleea.",".accklkhklklkfklklcca.",".addlklhmklklflklkeea.",".addklkhnlkmmfklkleea.",".addlklhnmlnnflkmmeea.",".addkmmhnnknnfmlnneea.",".addlnnhnnmnnfnknneea.",".accmnnhnnnnofnmnncca.",".addnnohnnnnnfnonneea.",".addnnnhnonnnfnnnneea.",".abbbbbbbbbbbbbbbbbba.",".adddddddddddddddddda.","..aaeeeeeeeeeeeeeeea..","....aaaaaaaaaaaaaaa...","......................","......................"],"pal":{"a":"#0b0a0e","b":"#7e786e","c":"#383532","d":"#625d56","e":"#4c4842","f":"#2a2622","g":"#2a0c08","h":"#3a3632","i":"#d0501c","j":"#5a160c","k":"#c8481a","l":"#8a2a14","m":"#2a100a","n":"#140806","o":"#ff9a40"}},"crest4":{"rows":[".........abca.........", "........adaada........", "...aaaaadaaaadaaaaa...", "..aeeeeeeeeeeeeeeeea..", "..aeeeeeeeeffffffffa..", "..aeggggggghhhhhhafa..", "..aegggggffhhfhhhaa...", "..aeggggjfjhhjhhhha...", "..aegggggffffjhhhhfa..", "..aeggggjjffjhhhhhfa..", "..aeggggggffjhhhhhfa..", "..aegggggfjjhhhhhhfa..", "..aegggggjgjfhhhhhfa..", "..aeggggjgghjjhhhhfa..", "..aeggggggghhhhhhhfa..", "..aegggjjjjjjjjhhhfa..", "..aeggggggghhhhhhhfa..", "..aeggggggefhhhhhhfa..", "..aeggggggfjhhhhhhfa..", "..aeggggffffffhhhhfa..", "..aeggggggfjhhhhhhfa..", "..aeggggggfjhhhhhhfa..", "..aeggggggfjhhkhhhla..", "..aeggggggfjhhhhhhfa..", "..aeggggggfjkhkhkhla..", "..aeggggggfjhkhhhkfa..", "..aeggggggfjkhkhkhla..", "..aeggggggfjhhhkhhfa..", "..aeggggggfjkhkhkhla..", "..aeggggggghhkhkhkfa..", "..aeggggggghkhkkkhla..", "..aeggggggghhkhkhkfa..", "..aeggggggghkkkkkkla..", "..aeeeeeeeefllflllfa..", "..aeeeeeeeefllllllla..", "..ajajajajajajajaja..."],"pal":{"a":"#0b0a0e","b":"#7c7a8a","c":"#55535f","d":"#5a3a22","e":"#f0d47a","f":"#d0a848","g":"#2e4e8e","h":"#203a6e","i":"#b8343a","j":"#9a7430","k":"#121a30","l":"#2a2018"}},"crest4b":{"rows":[".........abca.........", "........adaada........", "...aaaaadaaaadaaaaa...", "..aeeeeeeeeeeeeeeeea..", "..aeeeeeeeeffffffffa..", "..aeggggggghhhhhhafa..", "..aegggggffhhfhhhaa...", "..aegggiiflhhlhhhha...", "..aegggijfffflhhhhfa..", "..aeggggllfflhhhhhfa..", "..aeggggggfflhhhhhfa..", "..aegggggfllhhhhhhfa..", "..aeggggglglfhiihhfa..", "..aegggglgghllmihhfa..", "..aeggngggnhhhnhhhoa..", "..aeggglllpllllhhhfa..", "..aenpngnpnhnpnhnhoa..", "..aepnggpnaphnphhnfa..", "..aenangnaainanhnhoa..", "..aoaaina..aiaaninfa..", "..apa.aia...a.aianoa..", "..ana..a.......aanpa..", "...a.............aia..", "..................a...", "......................", "......................", "......................", "......................", "......................", "......................", "......................", "......................", "......................", "......................", "......................", "......................"],"pal":{"a":"#0b0a0e","b":"#7c7a8a","c":"#55535f","d":"#5a3a22","e":"#f0d47a","f":"#d0a848","g":"#2e4e8e","h":"#203a6e","i":"#1a1210","j":"#d0501c","k":"#b8343a","l":"#9a7430","m":"#8a2a14","n":"#121a30","o":"#2a1c14","p":"#3a2418"}},"portrait4":{"rows":["abbbbbbbbaabbbbbbbba","bccccccccccccccccccb","bcddddddddddddddddcb","bcdeeeeeeeeeeeeeedcb","bcdefgfgcgcgcgfgedcb","bcdeghhfaaaaafgfedcb","bcdefhfgiiiiigfgedcb","bcdegfgigjkkgigfedcb","bcdefgfijjkkfgfgedcb","bcdegfgfjlklkfgfedcb","bcdefgfgjjkkkgfgedcb","bcdegfgfjjkkkfgfedcb","bcdefgfgfjkkfgfgedab","bcdegfgmmaanofgfedab","bcdefgmmmmnopppgedab","bcdegmmmmmnppppqedab","bcdefmmmmmnoqppoedab","bcdegmmmmmnnnppfedab","bcdefmmmmmnnnohgedrb","bcdehhmmmmnnnnnferab","bcdeeeeeeeeeeeeeerrb","bcdddddddddddddrdrab","bcccccccccaaaarrrrrb","abbbbbbbbbbbbbbbbbba"],"pal":{"a":"#d0a848","b":"#0b0a0e","c":"#f0d47a","d":"#9a7430","e":"#64481c","f":"#3a2820","g":"#2a1c16","h":"#1a1210","i":"#4a3a2a","j":"#e0b894","k":"#b8906c","l":"#2a1a14","m":"#4a3a6a","n":"#2e2448","o":"#d0501c","p":"#0e0806","q":"#8a2a14","r":"#4a3a22"}},"urn4":{"rows":[".....aaaaaaaaaa.....","....abcbcbcbdbea....","...abcbcbcbcbebea...","..abcccbfffbfeebea..",".abcbcbfbfbfbfbebea.",".acbcbfbfbfbfbfbeba.",".accffggggggggggeea.",".accffggggggggggeea.",".accffggggggggggeea.",".accffggggggggggeea.",".accffggghhgggggeea.",".accffggiiiiggggeea.",".accffgjjjjjjgggeea.",".accffggkiikggggeea.",".accfflkiiiikgggeea.",".accfflkimmikggneea.",".accfflkiiiikggoeea.",".accffllkiiklggpeea.",".accfqlljjjjlgrpeea.",".accrqrjjjjjjqrpeea.",".acccccccccccccccca.",".adddddddddddddddda.","..aaeeeeeeeeeeeeea..","....aaaaaaaaaaaaa..."],"pal":{"a":"#0b0a0e","b":"#2a2622","c":"#7e786e","d":"#625d56","e":"#4c4842","f":"#18140f","g":"#262422","h":"#f0d47a","i":"#9a7430","j":"#d0a848","k":"#64481c","l":"#383532","m":"#5c1016","n":"#ffe08a","o":"#ff9a40","p":"#c8b898","q":"#c8c2b6","r":"#a8a296"}}};
  Object.assign(A_, {"w4b":{"rows":["......aaaaaaaaaa......",".....abcbcbcdceca.....","....abcbcbcdcececa....","...abfbfgfgfgfefefa...","..abfbfhfgfgfffefefa..",".abfbfgfgfgfgfgfefefa.",".afbfgfhfgfgfffgfefea.",".abfgfgfgfgfgfgfgfefa.",".abbggghggiggfjgjgeea.",".abbggghggkggfggggeea.",".abbggghggkggfjjjgeea.",".abbggghgikggfgjggeea.",".accggghgkkkgfjgjgcca.",".abbggghgkkkgfgjggeea.",".abbggghgkkkgfjgjgeea.",".abblllhlkkklfljlleea.",".abblllhlkkklfjljleea.",".abblllhlkkklflllleea.",".acclllhlkkklfjljlcca.",".abblllhlkkklfljlleea.",".addlllhlkkklfjljleea.",".addhhhhhhhhhhhhhheea.",".addlllhlkkklfjjjleea.",".addlllhkkkkkfljlleea.",".accmnmhkkkkkfjnjncca.",".addnnnhkkkkkfnjnneea.",".addmnmhkkkkkfmnmneea.",".addnnnhkkkkkfnmnneea.",".addmnmhkkkkkfonmneea.",".addnmnhkkkkkfomnmeea.",".accmnmhkkkkkfonmncca.",".addnmnhkkkkkfomnmeea.",".addmmmhkkkkkfommmeea.",".abbbbbbbbbbbbbbbbbba.",".adddddddddddddddddda.","..aaeeeeeeeeeeeeeeea..","....aaaaaaaaaaaaaaa...","......................","......................"],"pal":{"a":"#0b0a0e","b":"#7e786e","c":"#383532","d":"#625d56","e":"#4c4842","f":"#2a2622","g":"#1e0a08","h":"#3a3632","i":"#ff9a40","j":"#4a2a22","k":"#120604","l":"#3e120a","m":"#a8381a","n":"#6a1e0e","o":"#160806"}},"w4c":{"rows":["......aaaaaaaaaa......",".....abcbcbcdceca.....","....abcbcbcdcececa....","...abfbfgfgfgfefefa...","..abfbfhfgfgfffefefa..",".abfbfgfgfgfgfgfefefa.",".afbfgfhfgfgfffgfefea.",".abfgfgfgfgfgfgfgfefa.",".abbigihigigifigigeea.",".abbgighgigggfgggieea.",".abbigihigigifigigeea.",".abbjjjhjjjjjfjjjjeea.",".accjjjhjjjjjfjjjjcca.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".abbjjjhjjjjjfjjjjeea.",".acckkkhkkkkkfkkkkcca.",".abbkkkhkkkkkfkkkkeea.",".addkkkhkkkkkfkkkkeea.",".addhhhhhhhhhhhhhheea.",".addkllhkklkkfllkkeea.",".addkllhklllkflllkeea.",".acclllhklllkflllkcca.",".addlllhklllkflllkeea.",".addlllhlllllflllleea.",".addlmlhllmllflmlleea.",".addmmmhlmmmlfmmmleea.",".addmmmhlmmmlfmmmleea.",".accmnnhmmnmmfnnmmcca.",".addnnnhnnnnnfnnnneea.",".addnnnhnnnnnfnnnneea.",".abbbbbbbbbbbbbbbbbba.",".adddddddddddddddddda.","..aaeeeeeeeeeeeeeeea..","....aaaaaaaaaaaaaaa...","......................","......................"],"pal":{"a":"#0b0a0e","b":"#7e786e","c":"#383532","d":"#625d56","e":"#4c4842","f":"#2a2622","g":"#3a0e08","h":"#3a3632","i":"#5a1a0c","j":"#7a2010","k":"#b8401a","l":"#d0501c","m":"#ff9a40","n":"#ffe08a"}},"w4d":{"rows":["......aaaaaaaaaa......",".....abcbcbcdceca.....","....abcbcbcdcececa....","...abfbfgfgfgfefefa...","..abfbfhfgfgfffefefa..",".abfbfgfgfgfifgfefefa.",".afbfgfhfgfgfffgfefea.",".abfgfgfifgfgfgfgfefa.",".abbggihgggggfgggieea.",".abbigghgggggfgiggeea.",".abbggghgggggfggggeea.",".abbggghgggigfggggeea.",".accggghgigggfggggcca.",".abbggghgggggfggggeea.",".abbgighgggggfggigeea.",".abbggghgggggfigggeea.",".abbggghggggifggggeea.",".abbggghggiggfggggeea.",".accjjjhijjjjfjjjjcca.",".abbjjihjjjjjfjjjieea.",".addijjhjjjjjfjijjeea.",".addhhhhhhhhhhhhhheea.",".addjjjhjjjijfjjjjeea.",".addjjjhjijjjfjjjjeea.",".accjjjhjjjjjfjjjjcca.",".addjijhjjjjjfjjijeea.",".addjjjhjjjjjfijjjeea.",".addkkkhkkkkkfkkkkeea.",".addkkkhkkkkkflkkkeea.",".addkkkhkklkkfkkkkeea.",".accmmmhmmmmmfmmmmcca.",".addmmmhmmmmmfmmmmeea.",".addmmmhmmmmmfmmmmeea.",".abbbbbbbbbbbbbbbbbba.",".adddddddddddddddddda.","..aaeeeeeeeeeeeeeeea..","....aaaaaaaaaaaaaaa...","......................","......................"],"pal":{"a":"#0b0a0e","b":"#7e786e","c":"#383532","d":"#625d56","e":"#4c4842","f":"#2a2622","g":"#120808","h":"#3a3632","i":"#6a625a","j":"#1e0c0a","k":"#2e120c","l":"#d0501c","m":"#0c0605"}}}); // v3.29 4장 창 바깥 풍경 3종 더 (첨탑 실루엣 · 가까운 큰 불 · 재 내리는 밤)
  const G_ = {}; for (const k in A_) G_[k] = fromRows(A_[k].rows);
  const size = k => [G_[k][0].length * 2, G_[k].length * 2];
  // 창 자리 가운데(mx) 기준: 세로는 T0 + 42 가운데, 위가 T0 + 10보다 올라가면 거기에 맞춤 (v3.29 전체를 12px 내려 걸기)
  const DY = 12, pos = (k, mx, T0) => { const [w, h] = size(k); return [Math.round((mx - w / 2) / 2) * 2, Math.max(T0 + DY - 2, Math.round((T0 + 30 + DY - h / 2) / 2) * 2)]; };
  function draw(g, k, mx, T0) { const [x, y] = pos(k, mx, T0); gPaint(g, G_[k], A_[k].pal, x, y); }
  function fits(k, mx, T0) { const [w, h] = size(k), [x, y] = pos(k, mx, T0); return typeof OCC === 'undefined' || OCC.wall(x, y, w, h); }
  // v3.29 배치 규칙 (2장 · 4장 윗벽): 좌우 대칭 (기둥 포함) · 빈 벽도 있음 · 창이 있는 방은 창만 · 깃발 / 문장은 대칭 한 쌍(2개)만
  //  방마다 시드로 한 번 정함: 창 방(40%) — 대칭 쌍마다 창 75% / 빈 벽, 장식 방(60%) — 깃발 · 문장 한 쌍(70%) + 나머지 쌍은 빈 벽 45% / 다른 장식, 빈 쌍은 적어도 하나
  const slotX = i => Math.round((PILLARS[i] + PILLARS[i + 1]) / 4) * 2;
  function layout(R) { const n = Math.max(0, PILLARS.length - 1), key = n + ':' + PILLARS[0]; if (R && R._wdl && R._wdl.key === key) return R._wdl.v;
    let sd = ((R && R.seed) || 1) * 9301 + 49297 + n * 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const st = G && G.stage, others = st === 4 ? ['portrait', 'niche'] : ['portrait', 'chains', 'niche'], v = Array(n).fill('empty'), P = n >> 1, pairs = [...Array(P).keys()];
    const set = (i, k) => { v[i] = k; v[n - 1 - i] = k; };
    if (rnd() < 0.4) { let any = false; for (const i of pairs) if (rnd() < 0.75) { set(i, 'window'); any = true; } if (!any && P) set(Math.floor(rnd() * P), 'window'); if (n % 2 && rnd() < 0.5) v[P] = 'window'; }
    else { const free = pairs.slice(); if (P && rnd() < 0.7) { const b = free.splice(Math.floor(rnd() * free.length), 1)[0]; set(b, rnd() < (st === 4 ? 0.34 : 0.5) ? 'banner2' : 'banner'); }
      const bag = others.slice().sort(() => rnd() - 0.5); let bi = 0; const next = () => bag[bi++ % bag.length]; // v3.29 나머지 장식은 쌍마다 서로 다른 것끼리 섞어 씀 (쌍 안은 대칭으로 같게)
      for (const i of free) set(i, rnd() < 0.45 ? 'empty' : next());
      if (free.length && !free.some(i => v[i] === 'empty')) set(free[Math.floor(rnd() * free.length)], 'empty');
      if (n % 2) v[P] = rnd() < 0.6 ? 'empty' : next(); }
    if (R) R._wdl = { key, v }; return v; }
  const ART2 = { banner: 'tapestry2', banner2: 'tapestry2t', portrait: 'portrait2', chains: 'chains2', niche: 'niche2', window: 'w2' };
  const ART4 = { banner: 'crest4', banner2: 'crest4b', portrait: 'portrait4', niche: 'urn4', window: 'w4' };
  // 슬롯 i에 그릴 그림 키 (없으면 null) — 대칭 짝 자리가 소품에 가려 못 걸면 둘 다 비움
  function pick(R, i, T0) { const v = layout(R), k = v[i]; if (!k || k === 'empty' || !(['banner', 'banner2', 'window'].includes(k) || (k === 'chains' && G.stage === 2))) return null; /* v3.63 깃발 · 문장 · 창만 + 2장은 사슬도 (초상화 · 벽감은 빈 벽) */ const a = (G.stage === 4 ? ART4 : ART2)[k]; if (!a) return null;
    const j = v.length - 1 - i; if (!(fits(a, slotX(i), T0) && fits(a, slotX(j), T0))) return null;
    if (a === 'w4') { const m = Math.min(i, j), q = (((R && R.seed) || 1) * 7 + m * 3) % 4; return ['w4', 'w4b', 'w4c', 'w4d'][q]; } // v3.29 4장 창 풍경 — 대칭 쌍은 같게, 쌍 · 방마다 다르게
    return a; }
  return { draw, fits, size, layout, pick, slotX };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 59_pillars.js : v3.29 2장 · 4장 뒷벽(윗벽) 기둥 퀄리티 업
//  · 2장 성채 석주: 맨 위 주두(판 · 쇠시리 · 목띠) · 마름돌을 쌓은 네모 기둥(돌마다 줄눈 · 왼쪽 빛 · 오른쪽 그늘 · 이 빠진 모서리 · 잔금 · 밑동 이끼) · 받침(둥근 띠 + 주춧돌)
//  · 4장 왕실 석주: 맨 위 주두(판 위 재 · 금 소용돌이 · 금 목띠) · 세로 홈 원기둥(홈마다 빛 받는 날 · 남은 금박) · 아래로 갈수록 그을음 · 잔금 · 받침(금 띠 · 주춧돌 위 재)
//  · 칸 = 2px · 가로 15칸(외곽선 포함) · 둘레 외곽선은 gOutline
const PILLARGEN = (() => {
  const hs = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dith = (x, y, t) => t * 16 > BAY[y & 3][x & 3];
  const W = 15, C = 7; // 가운데 칸
  const PAL2 = { k: '#08070b', a: '#5a566a', b: '#4a4658', c: '#3c3848', d: '#302d3a', e: '#24212c', f: '#18161e', m: '#3a4632', n: '#2a3424' };
  // 2장: rows = 그림 높이(칸) — 맨 아래 한 줄은 외곽선 자리(바닥 첫 칸)
  function gen2(rows, sd) {
    const g = Array.from({ length: rows }, () => Array(W).fill('.')), put = (x, y, c) => { if (y >= 0 && y < rows && x >= 0 && x < W) g[y][x] = c; };
    const bot = rows - 2; // 실제로 칠하는 마지막 줄
    // 주두
    for (let x = 1; x <= 13; x++) { put(x, 0, x < 12 ? 'a' : 'c'); put(x, 1, x < 3 ? 'b' : x > 11 ? 'e' : 'd'); }
    for (let x = 2; x <= 12; x++) { put(x, 2, x < 4 ? 'a' : x > 10 ? 'd' : 'b'); put(x, 3, x < 4 ? 'c' : x > 10 ? 'f' : 'e'); }
    for (let x = 3; x <= 11; x++) { put(x, 4, x < 6 ? 'a' : x > 9 ? 'd' : 'c'); put(x, 5, 'f'); }
    // 받침 (아래 7줄): 둥근 띠 2줄 + 주춧돌 4줄
    const b0 = bot - 6;
    for (let x = 2; x <= 12; x++) { put(x, b0, x < 4 ? 'a' : x > 10 ? 'd' : 'b'); put(x, b0 + 1, x < 4 ? 'c' : x > 10 ? 'f' : 'd'); }
    for (let y = b0 + 2; y <= bot; y++) for (let x = 1; x <= 13; x++) put(x, y, y === b0 + 2 ? (x < 12 ? 'a' : 'c') : y === bot ? 'e' : x < 3 ? 'b' : x > 11 ? 'e' : 'c');
    // 기둥 몸: 마름돌 (돌마다 높이가 조금씩 다름)
    const shade = x => x === 3 ? 'b' : x === 4 ? 'a' : x <= 6 ? 'b' : x <= 8 ? 'c' : x === 9 ? 'd' : 'e';
    let jy = 6 + Math.floor(hs(sd, 1) * 4), blk = 0;
    for (let y = 6; y < b0; y++) {
      const joint = y === jy; if (joint) { blk++; jy += 7 + Math.floor(hs(sd, blk + 3) * 4); }
      for (let x = 3; x <= 11; x++) { let c = joint ? 'f' : shade(x); if (!joint && y === jy - (jy - y) && false) c = 'a'; put(x, y, c); }
      if (!joint && g[y - 1] && g[y - 1][5] === 'f') for (let x = 4; x <= 7; x++) put(x, y, 'a'); // 줄눈 아래 돌 윗면 빛
      if (joint) { if (hs(sd, blk * 5) < 0.5) { put(3, y + 1, 'e'); put(3, y - 1, 'e'); } if (hs(sd, blk * 7) < 0.4) { put(11, y + 1, 'f'); put(10, y + 1, 'e'); } } // 이 빠진 모서리
    }
    // 잔금 (돌 두세 장에)
    for (let k = 0; k < 3; k++) { const y0 = 10 + Math.floor(hs(sd, 20 + k) * Math.max(1, b0 - 22)); let x = 5 + Math.floor(hs(sd, 30 + k) * 4); for (let i = 0; i < 5; i++) { if (g[y0 + i] && g[y0 + i][x] !== 'f') put(x, y0 + i, 'e'); if (hs(sd + i, k) < 0.5) x += hs(sd, i + k) < 0.5 ? -1 : 1; x = Math.max(4, Math.min(10, x)); } }
    // 밑동 이끼
    for (let y = b0 - 10; y < b0 + 2; y++) for (let x = 2; x <= 6; x++) if (g[y] && g[y][x] !== '.' && g[y][x] !== 'f' && hs(x * 3 + sd, y) < (y - (b0 - 10)) / 22) put(x, y, hs(x, y + sd) < 0.5 ? 'm' : 'n');
    return gOutline(g);
  }
  // 4장 (24_wall4 PAL 글자 그대로): k a h l d D j g G o
  function gen4(rows, sd) {
    const g = Array.from({ length: rows }, () => Array(W).fill('.')), put = (x, y, c) => { if (y >= 0 && y < rows && x >= 0 && x < W) g[y][x] = c; };
    const bot = rows - 2;
    // 주두: 판(위에 재) · 금 소용돌이 · 둥근 받침 · 금 목띠
    for (let x = 1; x <= 13; x++) { put(x, 0, hs(x, sd) < 0.6 ? 'a' : 'h'); put(x, 1, x < 12 ? 'l' : 'd'); put(x, 2, x < 3 ? 'd' : x > 11 ? 'D' : 'd'); }
    for (const [x, f] of [[1, 1], [13, -1]]) { put(x, 3, 'G'); put(x + f, 3, 'g'); put(x, 4, 'g'); put(x + f, 4, 'o'); }
    for (let x = 3; x <= 11; x++) { put(x, 3, x < 6 ? 'h' : x > 9 ? 'D' : 'l'); put(x, 4, x < 6 ? 'l' : x > 9 ? 'D' : 'd'); }
    for (let x = 3; x <= 11; x++) { put(x, 5, x < 7 ? 'g' : x > 9 ? 'o' : 'G'); put(x, 6, 'o'); }
    // 받침: 금 띠 · 둥근 띠 · 주춧돌(위에 재)
    const b0 = bot - 7;
    for (let x = 3; x <= 11; x++) { put(x, b0, x < 7 ? 'g' : x > 9 ? 'o' : 'G'); put(x, b0 + 1, 'o'); }
    for (let x = 2; x <= 12; x++) { put(x, b0 + 2, x < 4 ? 'h' : x > 10 ? 'D' : 'l'); put(x, b0 + 3, x < 4 ? 'l' : x > 10 ? 'j' : 'd'); }
    for (let y = b0 + 4; y <= bot; y++) for (let x = 1; x <= 13; x++) put(x, y, y === b0 + 4 ? (hs(x, sd + 9) < 0.55 ? 'a' : 'h') : y === bot ? 'D' : x < 3 ? 'h' : x > 11 ? 'D' : 'l');
    // 기둥 몸: 세로 홈 — 홈(어둠) 양옆에 빛 받는 날
    const FL = ['l', 'h', 'l', 'd', 'h', 'l', 'd', 'D', 'd']; // 3..11
    for (let y = 7; y < b0; y++) for (let x = 3; x <= 11; x++) put(x, y, x === 3 ? 'h' : x === 11 ? 'D' : FL[x - 3]);
    for (let y = 7; y < b0; y++) for (const x of [5, 8]) if ((y + sd) % 9 === 0) put(x, y, 'l'); // 홈 마디
    // 남은 금박 (홈 위쪽에 띄엄띄엄)
    for (let y = 8; y < Math.min(b0, 30); y++) for (const x of [4, 7]) if (hs(x + sd, y) < 0.16) put(x, y, hs(y, x) < 0.5 ? 'g' : 'G');
    // 아래로 갈수록 그을음 (디더)
    const H = b0 - 7; for (let y = 7; y < b0; y++) { const t = Math.max(0, (y - 7) / H - 0.45) * 1.6; for (let x = 3; x <= 11; x++) if (dith(x, y, t * (x > 7 ? 1 : 0.7))) put(x, y, x > 7 ? 'j' : 'D'); }
    // 잔금
    for (let k = 0; k < 2; k++) { let x = 5 + Math.floor(hs(sd, 40 + k) * 4); const y0 = 12 + Math.floor(hs(sd, 50 + k) * Math.max(1, b0 - 24)); for (let i = 0; i < 6; i++) { put(x, y0 + i, 'j'); if (hs(sd + i, k + 7) < 0.45) x += hs(i, k + sd) < 0.5 ? -1 : 1; x = Math.max(4, Math.min(10, x)); } }
    return gOutline(g);
  }
  return { gen2, gen4, PAL2, W };
})();

;

