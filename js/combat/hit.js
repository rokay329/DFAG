'use strict';
// 던리스: 잿빛 왕관 원정대 · js/combat/hit.js — v4.26 코드 재분류 (옛 world.js, combat.js, frame.js, cultboss.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 적 투사체 (v0.37): 조명 위에 2px 도트로, 검은 외곽선 + 밝은 심 + 깜빡이는 테두리 + 잔상
  // ================================================================ v1.17 최적화: 칸 무더기를 한 장으로 모아 그리기
  // fillRect를 수백 번 부르던 이펙트(텔레포터 빛기둥·보물 기둥·깃발·버프 고리)를 메모리 버퍼에 칠한 뒤 drawImage 한 번으로. 겉모습은 같음
  // __proto.opt = false 로 끄면 예전처럼 fillRect로 바로 그림 (같은 화면 비교용)
  let OPT = true;

  const LY = { buf: null, cap: 0, cv: null, g: null, imgs: new Map() };

  function pxLayer(x0, y0, w, h, add) {
    x0 = Math.floor(x0); y0 = Math.floor(y0); w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    if (!OPT) return { rect(x, y, rw, rh, r, g, b, a) { ctx.fillStyle = `rgba(${r},${g},${b},${a})`; ctx.fillRect(x, y, rw, rh); }, flush() {} };
    const n = w * h * 4; if (LY.cap < n) { LY.buf = new Float32Array(n); LY.cap = n; } else LY.buf.fill(0, 0, n);
    const B = LY.buf; let any = false;
    return {
      rect(x, y, rw, rh, r, g, b, a) {
        if (a <= 0) return; any = true;
        let xa = Math.max(0, x - x0), ya = Math.max(0, y - y0); const xb = Math.min(w, x - x0 + rw), yb = Math.min(h, y - y0 + rh);
        const pr = r * a, pg = g * a, pb = b * a, ia = 1 - a;
        for (let yy = ya; yy < yb; yy++) for (let xx = xa, i = (yy * w + xa) * 4; xx < xb; xx++, i += 4) {
          if (add) { B[i] += pr; B[i + 1] += pg; B[i + 2] += pb; B[i + 3] += a; }
          else { B[i] = pr + B[i] * ia; B[i + 1] = pg + B[i + 1] * ia; B[i + 2] = pb + B[i + 2] * ia; B[i + 3] = a + B[i + 3] * ia; }
        }
      },
      flush() {
        if (!any) return;
        const key = w + 'x' + h; let img = LY.imgs.get(key); if (!img) { if (LY.imgs.size > 48) LY.imgs.clear(); img = new ImageData(w, h); LY.imgs.set(key, img); }
        const d = img.data;
        for (let i = 0; i < n; i += 4) { const A = B[i + 3]; if (A <= 0) { d[i + 3] = 0; continue; } const k = 1 / A; d[i] = B[i] * k; d[i + 1] = B[i + 1] * k; d[i + 2] = B[i + 2] * k; d[i + 3] = (A > 1 ? 1 : A) * 255; }
        if (!LY.cv || LY.cv.width < w || LY.cv.height < h) { [LY.cv, LY.g] = mkCanvas(Math.max(w, LY.cv ? LY.cv.width : 0), Math.max(h, LY.cv ? LY.cv.height : 0)); }
        LY.g.putImageData(img, 0, 0); ctx.drawImage(LY.cv, 0, 0, w, h, x0, y0, w, h);
      } };
  }

  const RGBN = new Map();
 // 'r,g,b' 문자열 → 숫자 배열
  const rgbN = c => { let v = RGBN.get(c); if (!v) { v = c.split(',').map(Number); RGBN.set(c, v); } return v; };

  const HEXN = new Map();

  const hexN = c => { let v = HEXN.get(c); if (!v) { v = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; HEXN.set(c, v); } return v; };

  // 둥근 판(투사체 등): 반지름·색·좌표 짝홀마다 한 번만 칠해 두고 붙임
  const DISC = new Map();

  function pxDisc(cx, cy, r, col) {
    const rx = Math.round(cx), ry = Math.round(cy);
    if (!OPT) { ctx.fillStyle = col; const R = r * r; for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) if (x * x + y * y <= R + 1) ctx.fillRect((Math.round(cx + x)) & ~1, (Math.round(cy + y)) & ~1, 2, 2); return; }
    const px = rx & 1, py = ry & 1, key = r + '|' + col + '|' + px + py; let e = DISC.get(key);
    if (!e) { const S = 2 * r + 6, [c, g] = mkCanvas(S, S), o = r + 2, R = r * r; g.fillStyle = col; let minX = 1e9, minY = 1e9;
      for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) if (x * x + y * y <= R + 1) { const X = ((px + x) & ~1), Y = ((py + y) & ~1); g.fillRect(X + o, Y + o, 2, 2); }
      e = { c, o }; if (DISC.size > 200) DISC.clear(); DISC.set(key, e); }
    ctx.drawImage(e.c, rx - px - e.o, ry - py - e.o);
  }


  // v1.05 투사체·방향 화살표 도트 (회전은 rotW가 칸 단위로)
  const PROJ_W = (() => {
    const arrow = head => cellWeapon(14, 5, 7, 2, { k: '#0b0a0e', w: '#d8bd82', W: '#a8875a', m: head, M: '#ffffff', r: '#a92c30', R: '#e85a48' }, put => {
      for (let x = 2; x <= 9; x++) put(x, 2, 'w'); put(1, 2, 'W'); for (const y of [1, 2, 3]) put(10, y, 'm'); put(11, 2, 'm'); put(12, 2, 'M');
      for (const y of [1, 3]) { put(0, y, 'r'); put(1, y, 'r'); put(2, y, 'R'); } });
    const spear = head => cellWeapon(20, 5, 9, 2, { k: '#0b0a0e', o: '#9a673d', O: '#6a4428', g: '#d7a653', m: head, M: '#f0e5c8' }, put => {
      for (let x = 0; x <= 12; x++) put(x, 2, x === 0 ? 'O' : 'o'); for (const x of [6, 9]) for (const y of [1, 2, 3]) put(x, y, 'g');
      for (const y of [1, 2, 3]) { put(13, y, 'm'); put(14, y, 'm'); } put(15, 1, 'm'); put(15, 2, 'M'); put(15, 3, 'm'); put(16, 2, 'm'); put(17, 2, 'M'); });
    return { arrow: arrow('#c8ccd4'), arrowB: arrow('#ffffff'), spear: spear('#c8cbd0'), spearB: spear('#fff4dc') };
  })();

  const TRI_W = {}, triW = (col, n) => TRI_W[col + n] || (TRI_W[col + n] = cellWeapon(n + 2, n * 2 + 3, 1 + (n >> 1), n + 1, { k: '#000000', c: `rgb(${col})` }, put => { for (let x = 0; x <= n; x++) for (let y = -(n - x); y <= n - x; y++) put(x + 1, n + 1 + y, 'c'); }));

  // v3.63 투사체 회피 신호: 닿기 0.2초 전(퍼펙트 판정 구간)부터 투사체 자체가 하얗게 반짝임 — 처음엔 0.05초 간격으로 깜빡이다 닿기 직전 0.06초는 계속 하얗게
  const PW = document.createElement('canvas');
 PW.width = PW.height = 96;
 const PWg = PW.getContext('2d');

  const projFlash = pr => pr.tti < 0.06 || Math.floor(pr.tti / 0.05) % 2 === 0;

  function projWhite(pr, one) { // 투사체를 작은 캔버스에 같은 변환으로 그린 뒤 흰색으로 칠해 그 자리에 찍음
    const M = ctx.getTransform(), sx = M.a * pr.x + M.c * (pr.y - 10) + M.e, sy = M.b * pr.x + M.d * (pr.y - 10) + M.f, ox = Math.round(sx) - 48, oy = Math.round(sy) - 48;
    PWg.setTransform(1, 0, 0, 1, 0, 0); PWg.globalCompositeOperation = 'source-over'; PWg.globalAlpha = 1; PWg.clearRect(0, 0, 96, 96); PWg.setTransform(M.a, M.b, M.c, M.d, M.e - ox, M.f - oy); PWg.imageSmoothingEnabled = false;
    dshEll(ctx, Math.round(pr.x) & ~1, Math.round(pr.y) & ~1, 5, 2, 0.5); const main = ctx; ctx = PWg; pr._ns = true; try { one(pr); } finally { ctx = main; pr._ns = false; }
    PWg.setTransform(1, 0, 0, 1, 0, 0); PWg.globalCompositeOperation = 'source-atop'; PWg.fillStyle = '#ffffff'; PWg.fillRect(0, 0, 96, 96);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(PW, ox, oy); ctx.restore();
  }

  function drawEProjs() {
    const blink = Math.floor(time * 14) % 2;
    for (const pr of G.eproj) { if (pr.warn && projFlash(pr)) { projWhite(pr, one); continue; } ctx.save(); if (pr.dodged) ctx.globalAlpha = 0.4; one(pr); ctx.restore(); } // v3.63 피한 투사체는 반투명 · 곧 닿을 투사체는 하얗게 반짝임
    function one(pr) {
      const gx = Math.round(pr.x) & ~1, gy = Math.round(pr.y) & ~1, hy = pr.y - 10;
      // 바닥 그림자 (날아가는 높이를 보여 준다)
      if (!pr._ns) dshEll(ctx, gx, gy, 5, 2, 0.5); // v3.20 디더 (하얗게 반짝일 땐 그림자는 따로 그림)
      if (pr.kind === 'fireball') { drawMProj({ kind: 'fireball', x: pr.x, y: pr.y - 10, r: pr.r, hist: pr.hist.map(q => ({ x: q.x, y: q.y - 10 })) }); return; } // v3.20 갱도 교단 마법사: 여우 마법사 불덩이와 같은 모습
      if (pr.kind === 'arrow' || pr.kind === 'spear') {
        drawBlade(pr.kind === 'arrow' ? (blink ? PROJ_W.arrowB : PROJ_W.arrow) : (blink ? PROJ_W.spearB : PROJ_W.spear), gx, hy, pr.ang); // v1.05 칸 단위 회전 도트 (투척꾼은 다시 투창)
        return;
      }
      if (pr.kind === 'ember') { const I = invInit(); pr.hist.forEach((q, i) => { if (i % 2) return; ctx.fillStyle = `rgba(255,140,50,${0.45 * (i + 1) / pr.hist.length})`; ctx.fillRect(Math.round(q.x) & ~1, Math.round(q.y - 10) & ~1, 2, 2); }); drawBlade(blink ? I.emberB : I.ember, gx, hy, pr.ang); return; } // v1.65 총잡이 잉걸 탄
      if (pr.kind === 'crescent') { const I = invInit(); drawBlade(blink ? I.crescentB : I.crescent, gx, hy, pr.ang); return; } // v1.59 낫잡이 초승달 탄
      if (pr.kind === 'quill') {
        const ux = Math.cos(pr.ang), uy = Math.sin(pr.ang), L = 12;
        ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let k = L; k < L + 14; k += 2) ctx.fillRect(Math.round(pr.x - ux * k) & ~1, Math.round(hy - uy * k) & ~1, 2, 2);
        ctx.fillStyle = '#0b0a0e'; for (let k = 0; k <= L; k += 2) ctx.fillRect((Math.round(pr.x - ux * k) & ~1) - 2, (Math.round(hy - uy * k) & ~1) - 2, 6, 6);
        ctx.fillStyle = '#fff4dc'; for (let k = 2; k <= L; k += 2) ctx.fillRect((Math.round(pr.x - ux * k) & ~1) - 1, (Math.round(hy - uy * k) & ~1) - 1, 4, 4);
        ctx.fillStyle = blink ? '#ffffff' : '#ffc890'; ctx.fillRect((Math.round(pr.x) & ~1) - 2, (Math.round(hy) & ~1) - 2, 6, 6);
        return;
      }
      if (pr.kind === 'tear') { // v1.30 왕비의 잉걸 눈물: 검은 외곽선 물방울 + 꼬리
        const ux = Math.cos(pr.ang), uy = Math.sin(pr.ang);
        pr.hist.forEach((q, i) => { ctx.fillStyle = `rgba(255,140,60,${0.4 * (i + 1) / pr.hist.length})`; ctx.fillRect(Math.round(q.x) & ~1, Math.round(q.y - 10) & ~1, 2, 2); });
        ctx.fillStyle = '#0b0a09'; ctx.fillRect(gx - 4, (Math.round(hy) & ~1) - 4, 8, 8); ctx.fillRect((Math.round(pr.x - ux * 6) & ~1) - 2, (Math.round(hy - uy * 6) & ~1) - 2, 6, 6);
        ctx.fillStyle = '#ff7a30'; ctx.fillRect(gx - 2, (Math.round(hy) & ~1) - 2, 4, 4); ctx.fillRect(Math.round(pr.x - ux * 6) & ~1, Math.round(hy - uy * 6) & ~1, 2, 2);
        ctx.fillStyle = blink ? '#ffffff' : '#ffc070'; ctx.fillRect(gx - 2, (Math.round(hy) & ~1) - 2, 2, 2);
        return;
      }
      if (pr.kind === 'rock') {
        pr.hist.forEach((q, i) => { ctx.fillStyle = `rgba(200,190,170,${0.25 * (i + 1) / pr.hist.length})`; ctx.fillRect(Math.round(q.x) & ~1, Math.round(q.y - 10) & ~1, 2, 2); });
        pxDisc(pr.x, hy, 9, '#0b0a0e'); pxDisc(pr.x, hy, 7, blink ? '#d0c8d8' : '#9a94a4'); pxDisc(pr.x, hy, 5, '#7a7484'); ctx.fillStyle = '#d0c8d8'; ctx.fillRect((Math.round(pr.x) & ~1) - 2, (Math.round(hy) & ~1) - 2, 4, 2);
        if (blink) { ctx.fillStyle = '#ffffff'; ctx.fillRect((Math.round(pr.x) & ~1) - 2, (Math.round(hy) & ~1) - 2, 2, 2); }
        return;
      }
      const green = pr.kind === 'acid' || pr.kind === 'bile';
      const body = green ? (pr.kind === 'bile' ? '#c8e040' : '#80e040') : '#ff3048', rim = green ? '#f0ffb0' : '#ffd0d8', trail = green ? '150,230,60' : '255,60,80';
      pr.hist.forEach((q, i) => { const k = (i + 1) / pr.hist.length; ctx.fillStyle = `rgba(${trail},${0.55 * k})`; const rr = Math.max(2, Math.round(pr.r * k)); ctx.fillRect((Math.round(q.x) & ~1) - (rr & ~1) / 2, (Math.round(q.y - 10) & ~1) - (rr & ~1) / 2, rr & ~1 || 2, rr & ~1 || 2); });
      const r = Math.max(4, Math.round(pr.r + 1));
      pxDisc(pr.x, hy, r + 3, '#0b0a0e');
      pxDisc(pr.x, hy, r + 1, blink ? rim : body);
      pxDisc(pr.x, hy, r - 1, body);
      ctx.fillStyle = '#ffffff'; ctx.fillRect((Math.round(pr.x) & ~1) - 2, (Math.round(hy) & ~1) - 2, 4, 4);
    }
  }

  // v2.64 키캡 한 개: DOM .key와 같은 크기 (글자 폭 + 8 × 11, 글자 8px Galmuri7 · 정수 좌표라 글자가 깨지지 않음). (X, Y)는 왼쪽 위
  function keyCap(c, X, Y, key, off) {
    c.font = '8px Galmuri7'; X = Math.round(X); Y = Math.round(Y);
    const tw = Math.round(c.measureText(key).width), w = Math.max(11, tw + 8), H = 11;
    c.fillStyle = '#000'; c.fillRect(X, Y, w, H);
    c.fillStyle = off ? '#241b2b' : '#f2d78c'; c.fillRect(X + 1, Y + 1, w - 2, H - 2);
    c.fillStyle = off ? '#4a3d52' : '#fff4c8'; c.fillRect(X + 1, Y + 1, w - 2, 1);
    c.fillStyle = off ? '#0a070c' : '#a8883a'; c.fillRect(X + 1, Y + H - 2, w - 2, 1);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = off ? '#9a8ea5' : '#1a1208'; c.fillText(key, X + Math.floor((w - tw) / 2), Y + 9);
    return w;
  }

  // v2.62 F 키 안내 공통 모양: 금빛 키캡 + 글자, 어두운 판 + 금 테
  function drawKeyTag(c, x, y, key, label, o = {}) {
    c.save(); c.textBaseline = 'alphabetic';
    c.font = '9px Galmuri9'; const lw = label ? Math.round(c.measureText(label).width) : 0;
    c.font = '8px Galmuri7'; const kw = Math.max(11, Math.round(c.measureText(key).width) + 8);
    const gap = label ? 4 : 0, w = 4 + kw + gap + lw + 6, Y = Math.round(y) - 11, H = 15; let X = Math.round(o.right ? x - w : o.left ? x : x - w / 2);
    { const m = c.getTransform(); if (c === ctx && m.a === 1) { const sx = X + m.e; if (sx + w > VW - 2) X -= sx + w - (VW - 2); else if (sx < 2) X += 2 - sx; } // v3.18 화면 끝에서 잘리지 않게
      if (c === ctx) BUB_RECTS.push([m.a * X + m.e, m.d * Y + m.f, m.a * w, m.d * H]); }
    if (!o.bare) { c.fillStyle = 'rgba(10,8,14,.88)'; c.fillRect(X, Y, w, H); c.strokeStyle = o.border || '#c9a24a'; c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, w - 1, H - 1); }
    keyCap(c, X + 4, Y + 2, key, !!o.capOff);
    if (label) { c.font = '9px Galmuri9'; c.textAlign = 'left'; c.fillStyle = o.color || '#ffe9b0'; c.fillText(label, X + 4 + kw + gap, Y + 11); }
    c.restore();
    return w;
  }

  // v2.63 키 안내 한 줄: [['TAB','지도'],['ENTER','이동'],'문장'] → 키캡 + 글자 (o.align: center|right|left). y는 글자 기준선
  function drawKeyRow(c, x, y, items, o = {}) {
    const seg = [], gap = 8; let W = 0;
    c.save(); c.textBaseline = 'alphabetic'; c.font = '8px Galmuri7';
    for (const it of items) { if (typeof it === 'string') { const w = Math.round(c.measureText(it).width); seg.push({ t: it, w }); W += w + gap; }
      else { const kw = Math.max(11, Math.round(c.measureText(it[0]).width) + 8), lw = it[1] ? Math.round(c.measureText(it[1]).width) + 3 : 0; seg.push({ k: it[0], l: it[1], kw, w: kw + lw }); W += kw + lw + gap; } }
    W -= gap; let X = Math.round(o.align === 'right' ? x - W : o.align === 'left' ? x : x - W / 2); const Y = Math.round(y);
    if (o.box) { c.fillStyle = 'rgba(10,8,14,.8)'; c.fillRect(X - 5, Y - 11, W + 10, 15); }
    for (const s of seg) {
      c.font = '8px Galmuri7'; c.textAlign = 'left';
      if (s.t) { c.fillStyle = '#000'; c.fillText(s.t, X + 1, Y + 1); c.fillStyle = o.color || '#8a8496'; c.fillText(s.t, X, Y); }
      else { keyCap(c, X, Y - 9, s.k);
        if (s.l) { c.font = '8px Galmuri7'; c.textAlign = 'left'; c.fillStyle = '#000'; c.fillText(s.l, X + s.kw + 4, Y + 1); c.fillStyle = o.color || '#8a8496'; c.fillText(s.l, X + s.kw + 3, Y); } }
      X += s.w + gap;
    }
    c.restore(); return W;
  }

  // v3.13 줍지 않고 남겨 둔 아이템 가까이 가면 이름표 (이름 · 이유 한 줄, 가장 가까운 하나만)
  const LT_WHY = { relic: STR('combat.hit.LT_WHY.relic'), meat: STR('combat.hit.LT_WHY.meat'), bigmeat: STR('combat.hit.LT_WHY.bigmeat'), crumb: STR('combat.hit.LT_WHY.crumb'), carrot: STR('combat.hit.LT_WHY.carrot'), fish: STR('combat.hit.LT_WHY.fish'), mochi: STR('combat.hit.LT_WHY.mochi'), orb: STR('combat.hit.LT_WHY.orb'), armor: STR('combat.hit.LT_WHY.armor'), heartUp: STR('combat.hit.LT_WHY.heartUp'), medal: STR('combat.hit.LT_WHY.medal') };

  function lootTag() {
    const P = G.player; if (!P || P.dead || mode !== 'play') return;
    let best = null, bd = 26;
    for (const l of G.loot) { if (!LT_WHY[l.type] || lootWanted(l)) continue; const d = Math.hypot(l.x - P.x, (l.y - P.y) * 1.3); if (d < bd) { bd = d; best = l; } }
    if (!best) return;
    const L = LOOT[best.type], x = Math.round(best.x) & ~1, top = (Math.round(best.y) - 30) & ~1;
    ctx.textBaseline = 'alphabetic'; ctx.font = '9px Galmuri9'; ctx.textAlign = 'left';
    const a = L.n, b = ' · ' + LT_WHY[best.type], wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, w = (Math.ceil(wa + wb) + 12) & ~1, h = 14, bx = (x - w / 2) & ~1, by = top - h;
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(bx + 2, by - 2, w - 4, h + 4); ctx.fillRect(bx, by, w, h); ctx.fillRect(bx - 2, by + 2, w + 4, h - 4); // 외곽선 (모서리 깎음)
    ctx.fillStyle = '#1e1826'; ctx.fillRect(bx + 2, by, w - 4, h); ctx.fillRect(bx, by + 2, w, h - 4); ctx.fillStyle = '#2c2436'; ctx.fillRect(bx + 2, by, w - 4, 2);
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 4, by + h, 8, 2); ctx.fillRect(x - 2, by + h + 2, 4, 2); ctx.fillStyle = '#1e1826'; ctx.fillRect(x - 2, by + h, 4, 2); // 꼬리
    ctx.fillStyle = L.c || '#ffe9b0'; ctx.fillText(a, bx + 6, by + 10); ctx.fillStyle = '#a89cb4'; ctx.fillText(b, bx + 6 + wa, by + 10);
  }

  function drawPrompt() {
    lootTag();
    const p0 = G.prompt; if (!p0 || p0.hide || mode !== 'play') return;
    const p = TOUCH.on ? Object.assign({}, p0, { t: p0.t.replace(/^F\s+/, '') }) : p0; // v2.26 모바일은 F 없이 (오른쪽 행동 버튼)
    if (!TOUCH.on && /^F\s+/.test(p0.t)) { drawKeyTag(ctx, p.x, p.y + Math.sin(time * 4) * 1.5, 'F', p0.t.replace(/^F\s+/, ''), p.bad ? { border: '#a04040', color: '#ff9090' } : {}); return; } // v2.62 키 캡 모양 통일
    ctx.font = '9px Galmuri9'; ctx.textAlign = 'center';
    const w = ctx.measureText(p.t).width + 10, x = Math.round(p.x), y = Math.round(p.y + Math.sin(time * 4) * 1.5);
    ctx.fillStyle = 'rgba(10,8,14,.85)'; ctx.fillRect(x - w / 2, y - 10, w, 14);
    ctx.strokeStyle = p.bad ? '#a04040' : '#c9a24a'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + 0.5, y - 9.5, w - 1, 13);
    ctx.fillStyle = p.bad ? '#ff9090' : '#ffe9b0'; ctx.fillText(p.t, x, y);
  }


  // ---------------------------------------------------------------- 무기 휘두르기 (공용)
  // 적·보스 무기: bladeAng를 목표 각도로 따라가고, swing이 있으면 빠르게 휘두르며 잔상을 남긴다
  function startSwing(e, toAng, side, dur) {
    let d = angDiff(toAng, e.bladeAng);
    if (side > 0 && d < 0) d += TAU; if (side < 0 && d > 0) d -= TAU;
    e.sw = { from: e.bladeAng, d, t: 0, dur };
  }

  function updateBlade(e, dt) {
    if (e.sw) {
      e.sw.t += dt;
      e.bladeAng = e.sw.from + e.sw.d * easeOut(e.sw.t / e.sw.dur);
      e.trail.push({ a: e.bladeAng, t: 0.11 });
      if (e.sw.t >= e.sw.dur) e.sw = null;
    } else e.bladeAng = lerpAng(e.bladeAng, e.bladeTarget, dt * 9);
    for (const s of e.trail) s.t -= dt;
    e.trail = e.trail.filter(s => s.t > 0);
  }

;



  // ---------------------------------------------------------------- 판정
  function inShape(t, x, y, pr) {
    const dx = x - t.x, dy = y - t.y, dd = Math.hypot(dx, dy);
    if (t.shape === 'circle') return dd <= t.r + pr && !(t.inner && dd < t.inner - pr); // v3.58 도넛: 안쪽 빈 곳은 안전
    if (t.shape === 'cone') return dd <= t.r + pr && Math.abs(angDiff(Math.atan2(dy, dx), t.ang)) <= t.arc / 2 + (dd > 0 ? Math.atan(pr / Math.max(dd, 1)) : Math.PI);
    if (t.shape === 'line') {
      const ux = Math.cos(t.ang), uy = Math.sin(t.ang), along = dx * ux + dy * uy, perp = Math.abs(-dx * uy + dy * ux);
      return along >= -pr && along <= t.len + pr && perp <= t.w / 2 + pr;
    }
    return false;
  }

  // v1.49 대표 패턴: 방어력을 반만 적용 (장비로 맞고 버티기 방지) / v1.50 최대 HP 비율 부분 삭제 — 방어를 올리면 언제나 덜 아픔
  let SIG_ON = false;

  const sigHit = f => { SIG_ON = true; try { f(); } finally { SIG_ON = false; } };

  function hitShape(t, dmg) { const P = G.player; if (inShape(t, P.x, P.y, P.r)) hurtPlayer(dmg, t.owner); }


  const PD_WIN = () => (TOUCH.on ? 0.26 : 0.2);
 // v3.62 퍼펙트 회피 판정 PC 0.16 → 0.2초 · 모바일 0.24 → 0.26초 (구르기 · 점멸 같음)
  let GOD_MODE = false;
 // v2.40 테스트용 무적 (Shift+O로 켜고 끔, 새로고침하면 꺼짐)
  function hurtPlayer(raw, src, unblockable, dot) {
    if (G && G.player) G.player.idleT = 0;
    const P = G.player;
    if (P.dead || mode !== 'play') return;
    if (G.decoyUpd) return; // v2.41 미끼 잔상을 노린 공격
    if (GOD_MODE) { if (!dot && !(P.godNumT > time)) { P.godNumT = time + 0.3; G.nums.push({ x: P.x, y: P.y - 26, v: STR('combat.hit.hurtPlayer.1'), t: 0.5, c: '#9fd2ff', s: 1, txt: true }); } return; } // v2.40 테스트: 무적 (Shift+O)
    if (P.grab && !unblockable) return;
    if (P.miracleT > 0 || P.shieldT > 0) { return; }
    if (!unblockable && !dot && P.iframe > 0) {
      if (P.state === 'dodge' && P.dodgeT < PD_WIN() && !P.perfectUsed) perfectDodge();
      return;
    }
    const kill = raw >= 999; // 즉사 기술
    if (!kill && P.stealthT > 0) return; // v2.05 모습을 감춘 동안 빗나감
    if (!kill && !dot && P.inv > 0) return; // v2.00 붙잡기 연타 등 무시 불가 공격도 무적 시간에는 한 번만
    const s = G.stats;
    // v2.00 하트 방식: 한 번 맞으면 반 칸. 장판·독·화상은 2.5초에 반 칸. 방어력 없음
    if (dot) { if (time < (P.dotNext || 0)) return; P.dotNext = time + 2.5; }
    const keep = -(censerIn() ? 0.2 : 0) - pasV('parry') + meleeKeep() * (P.state === 'storm' || P.state === 'cast' || P.state === 'aim' ? 0.5 : 1); // 옛 피해 감소 → 그만큼 확률로 흘려냄
    if (!kill && !dot && !unblockable && Math.random() > keep) { P.inv = 0.3; P.evOutT = 0.45; G.fx = G.fx.filter(f => !(f.t >= (f.max || 0) - 0.001 && ['ring', 'impact', 'hitspark', 'hitflash', 'boom'].includes(f.kind) && Math.hypot(f.x - P.x, f.y - (P.y - 10)) < 30)); /* v2.35 몸에 뜨던 원 대신 도트 외곽선 */ const lb = { knight: STR('combat.hit.hurtPlayer.2'), ranger: STR('combat.hit.hurtPlayer.3'), priest: STR('combat.hit.hurtPlayer.4'), gunner: STR('combat.hit.hurtPlayer.5'), mage: STR('combat.hit.hurtPlayer.6') }[G.cls] || '0'; rec('ev_' + G.cls); G.nums.push({ x: P.x, y: P.y - 30, v: lb, t: 0.8, c: G.cls === 'priest' ? '#ffe39a' : '#cfe6ff', s: 2 }); if (G.cls === 'ranger') G.fx.push({ kind: 'spark', x: P.x + P.face * 10, y: P.y - 14, ang: P.atkAng || 0, len: 18, sp: 60, t: 0.18, max: 0.18, c: '#ffffff' }); sfx('block'); return; } // v2.23 직업 패시브 표시
    if (!kill && !dot && hasRelic('feather') && Math.random() < 0.05) { P.inv = 0.4; sfx('block'); for (let i = 0; i < 6; i++) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(8, 20), vx: rand(-30, 30), vy: rand(-40, -10), t: 0.5, c: '#eef6ff', g: 30 }); return; } // v2.19 수호 깃털
    let dmg = 1; G.hitStage = G.stage; // v2.36 순례자의 지팡이 기록 (이번 챕터에 맞음)
    if (s.curse.has('glass') && Math.random() < 0.25) dmg = 2;
    if (!kill && hasRelic('crown')) dmg *= 2; // v2.19 깨진 왕관 조각
    if (kill) dmg = P.hp;
    if (G.dun && G.dun.cur && G.dun.cur.type === 'boss') G.bossClean = false; // v2.02 무피격 훈장 실패
    if (!kill && (P.armor || 0) > 0) { // 방패가 대신 깨진다
      const holyHit = (P.holyArmor || 0) > 0; if (holyHit) P.holyArmor--; // 빛의 가호가 먼저 깨진다
      P.armor--; P.inv = Math.max(P.inv, 0.9); P.hurtT = 0.15; sfx('block'); hitstop = Math.max(hitstop, 0.06);
      for (let i = 0; i < 10; i++) G.parts.push({ x: P.x + rand(-6, 6), y: P.y - rand(6, 20), vx: rand(-60, 60), vy: rand(-70, -10), t: rand(0.3, 0.6), c: holyHit ? pick(['#ffe9a0', '#ffd34d', '#fffbe6']) : pick(['#c8d8e0', '#8a98a8', '#f0f4f8']), g: 120 });
      G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 8, grow: 160, t: 0.35, max: 0.35, c: '#c8d8e0' });
      if (!dot) { gearOnHurt(); engOnHurt(src); } // v2.47 희망
      return;
    }
    if (!kill && !dot && P.poisonT > 0) { dmg += 1; P.poisonT = 0; } // v2.50 중독 하트: 이번 피격은 한 칸, 중독은 풀림
    P.hp -= dmg;
    if (!dot) { gearOnHurt(); engOnHurt(src); } // v2.47 희망
    if (dot) { P.hurtT = 0.15; sfx('hurt'); flashT = Math.max(flashT, 0.05); flashColor = '#ff1a28'; }
    if (!dot) {
      P.inv = TOUCH.on ? 1.2 : 0.9; P.hurtT = 0.2; sfx('hurt'); buzz(35); // v2.27 모바일 보정: 피격 뒤 무적 1.2초 (PC 0.9)
      addShake(7, src && src.x != null ? Math.atan2(P.y - src.y, P.x - src.x) : null);
      if (src && src.x != null && !unblockable && !engSteady()) { const ka = Math.atan2(P.y - src.y, P.x - src.x); P.kx = Math.cos(ka) * 170; P.ky = Math.sin(ka) * 170; } // v2.47 버티는 발
      hitstop = Math.max(hitstop, 0.07); zoomK = Math.max(zoomK, 0.02);
      flashT = Math.max(flashT, 0.07); flashColor = '#ff1a28';
      if (G.combo) G.combo.n = 0;
      if (!ultBusy(P)) P.gauge = Math.min(100, P.gauge + 6 * s.gaugeRate);
      burst(P.x, P.y - 10, '#a3161c', 10); splat(P.x, P.y, 8);
    }
    if (P.hp <= 0) playerDie();
  }

  // v2.00 회복은 반 칸 단위. 작은 회복은 모아 두었다가 반 칸이 차면 채운다 (옛 HP 10% ≈ 반 칸)
  function healHalves(n) {
    const P = G.player, s = G.stats; if (!P || P.dead || !(n > 0)) return 0;
    if (P.hp >= s.hp) { P.hpF = 0; return 0; }
    if (hasRelic('pact')) n *= 0.5; // v2.19 피의 계약
    P.hpF = (P.hpF || 0) + n; const k = Math.floor(P.hpF + 1e-6); if (k <= 0) return 0;
    P.hpF -= k; const got = Math.min(k, s.hp - P.hp); P.hp += got; if (P.hp >= s.hp) P.hpF = 0;
    if (got > 0) G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 6, grow: 90, t: 0.35, max: 0.35, c: '#ff6a7a' });
    return got;
  }

  const healPct = p => healHalves(p * 10);

  const ARMOR_MAX = 4, HEART_CAP = 12;
 // v2.02 최대 하트 6칸
  // v2.02 최대 하트 +n칸 (반 칸 단위 2n). 늘어난 칸은 채워서 준다
  function heartUp(n, why) {
    const P = G.player, before = G.stats.hp;
    G.heartBonus = (G.heartBonus || 0) + Math.max(0, Math.min(n * 2, HEART_CAP - before)); G.stats = calcStats(G.buffs); // 6칸을 넘는 몫은 쌓지 않음
    const d = G.stats.hp - before; P.hp = clamp(P.hp + Math.max(0, d), 1, G.stats.hp);
    if (d > 0) { sfx('legend'); G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 8, grow: 200, t: 0.6, max: 0.6, c: '#ffd34d' }); lootFeed(STR('combat.hit.heartUp.1', why, d / 2), '#ffd34d', 3000); }
    else if (n > 0) lootFeed(STR('combat.hit.heartUp.2', why), '#9a8f8a', 3000);
    hudPrev.heart = null;
  }

  function heartDown(n) { const P = G.player; G.heartBonus = (G.heartBonus || 0) - n * 2; G.stats = calcStats(G.buffs); P.hp = clamp(P.hp, 1, G.stats.hp); hudPrev.heart = null; }

  function addArmor(n, holy) { const P = G.player; if (!P) return; const a0 = P.armor || 0; P.armor = Math.min(ARMOR_MAX, a0 + n); if (holy) P.holyArmor = Math.min(P.armor, (P.holyArmor || 0) + (P.armor - a0)); G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 6, grow: 110, t: 0.4, max: 0.4, c: holy ? '#ffe9a0' : '#c8d8e0' }); }
 // v2.19 holy: 사제의 빛의 가호 (방패 대신 빛 구슬로 표시)
  function chapterArmor() { const n = (G.cls === 'knight' ? 1 : 0) + ((G.stats.sets.order || 0) >= 2 ? 1 : 0); if (n) addArmor(n); }
 // 기사: 챕터마다 방패 +1, 기사단 2세트 +1
;

  // ---------- 보스 패턴 경고 (v0.62): 일반 몬스터의 붉은 빗금과 다르게 — 짙은 진홍 바탕 + 금빛 이중 테두리 · 돌아가는 룬 · 밖으로 퍼지는 파문/쉐브론 · 가운데 해골 문장
  const isBossTele = t => t.owner && t.owner.type === 'boss' && !t.mark;

  const SKULL = ['.kkkkk.', 'kwwwwwk', 'kwkwkwk', 'kwwwwwk', '.kwkwk.', '..kkk..'];

  function teleCenter(t) { if (t.shape === 'circle') return { x: t.x, y: t.y }; const L = t.shape === 'line' ? t.len * 0.5 : t.r * 0.55; return { x: t.x + Math.cos(t.ang) * L, y: t.y + Math.sin(t.ang) * L }; }

  function drawBossTele(t, p) {
    ctx.fillStyle = `rgba(70,4,24,${0.38 + 0.2 * p})`; telePath(t); ctx.fill();
    telePath(t); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    if (t.shape === 'line') { // 진행 방향으로 흐르는 금빛 쉐브론
      const ux = Math.cos(t.ang), uy = Math.sin(t.ang), step = 18, off = (time * 120) % step, s2 = t.w * 0.42;
      ctx.lineWidth = 3;
      for (let d = off - step; d < t.len + step; d += step) { const cx = t.x + ux * d, cy = t.y + uy * d; ctx.strokeStyle = `rgba(255,${150 + 60 * p},60,${0.25 + 0.35 * p})`; ctx.beginPath(); ctx.moveTo(cx - ux * s2 - uy * s2, cy - uy * s2 + ux * s2); ctx.lineTo(cx, cy); ctx.lineTo(cx - ux * s2 + uy * s2, cy - uy * s2 - ux * s2); ctx.stroke(); }
    } else { // 중심에서 밖으로 퍼지는 파문
      const R = t.r, sp = 26;
      for (let k = 0; k < 4; k++) { const rr = ((time * 70 + k * R / 4) % R); ctx.strokeStyle = `rgba(255,${120 + 100 * (rr / R)},60,${(0.15 + 0.35 * p) * (1 - rr / R * 0.6)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, Math.max(1, rr), 0, TAU); ctx.stroke(); }
      if (t.shape === 'cone') for (let i = -2; i <= 2; i++) { const a = t.ang + i / 2 * t.arc / 2 * 0.85; ctx.strokeStyle = `rgba(255,200,90,${0.12 + 0.2 * p})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + Math.cos(a) * R, t.y + Math.sin(a) * R); ctx.stroke(); }
    }
    // 차오르는 진행도: 진홍 → 금빛
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(${200 + 55 * p},${40 + 120 * p * p},${30},${0.22 + 0.3 * p})`; telePath(t, p); ctx.fill();
  }

  function drawBossTeleGlow(t, p) {
    const near = p > 0.75, flick = near ? (Math.floor(time * 26) % 2 ? 1 : 0.45) : 0.8 + Math.sin(time * 9) * 0.2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // 이중 테두리: 바깥 금빛 두꺼운 선 + 안쪽 흰 선
    ctx.strokeStyle = `rgba(255,190,70,${(0.6 + 0.4 * p) * flick})`; ctx.lineWidth = 3; telePath(t); ctx.stroke();
    ctx.strokeStyle = `rgba(255,245,220,${(0.35 + 0.5 * p) * flick})`; ctx.lineWidth = 1; telePath(t); ctx.stroke();
    ctx.fillStyle = `rgba(255,80,40,${(0.04 + 0.16 * p * p) * flick})`; telePath(t); ctx.fill();
    // 진행 경계선
    ctx.strokeStyle = 'rgba(255,240,200,.95)'; ctx.lineWidth = 2; teleFront(t, p); ctx.stroke();
    // 테두리를 따라 도는 룬 점
    const n = t.shape === 'circle' ? 20 : 14;
    for (let i = 0; i < n; i++) {
      let x, y; const u = (i / n + time * 0.25) % 1;
      if (t.shape === 'circle') { const a = u * TAU; x = t.x + Math.cos(a) * (t.r + 4); y = t.y + Math.sin(a) * (t.r + 4); }
      else if (t.shape === 'cone') { const a = t.ang - t.arc / 2 + u * t.arc; x = t.x + Math.cos(a) * (t.r + 4); y = t.y + Math.sin(a) * (t.r + 4); }
      else { const sd = i % 2 ? 1 : -1; x = t.x + Math.cos(t.ang) * t.len * u - Math.sin(t.ang) * (t.w / 2 + 4) * sd; y = t.y + Math.sin(t.ang) * t.len * u + Math.cos(t.ang) * (t.w / 2 + 4) * sd; }
      ctx.fillStyle = i % 3 ? `rgba(255,210,110,${0.85 * flick})` : `rgba(255,255,255,${flick})`; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    }
    // 가운데 해골 문장 (커졌다 작아지며 깜빡임)
    ctx.globalCompositeOperation = 'source-over';
    if ((t.shape === 'circle' && t.r < 30) || t.quiet) { ctx.restore(); return; } // 작은 원·가시 경고선엔 해골 문장 생략
    const c = teleCenter(t), sc = 2 + (near ? 1 : 0), w = SKULL[0].length * sc, h = SKULL.length * sc, bx = Math.round(c.x - w / 2), by = Math.round(c.y - h / 2 - 4);
    ctx.globalAlpha = (0.55 + 0.45 * p) * flick;
    SKULL.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const ch = r[xx]; if (ch === '.') continue; ctx.fillStyle = ch === 'k' ? '#2a0408' : near ? '#ffffff' : '#ffd070'; ctx.fillRect(bx + xx * sc, by + yy * sc, sc, sc); } });
    ctx.globalAlpha = 1;
    ctx.restore();
    // 금빛·붉은 불티와 직전의 흰 섬광
    if (Math.random() < 0.95) { const e = teleEdgePoint(t); G.parts.push({ x: e.x, y: e.y, vx: rand(-10, 10), vy: -rand(30, 70), t: 0.55, c: pick(['#ffd070', '#ff6030', '#fff2c0']), g: 0, glow: true }); }
    if (near && Math.random() < 0.5) { const e = teleEdgePoint(t); G.parts.push({ x: e.x, y: e.y, vx: 0, vy: -rand(60, 110), t: 0.35, c: '#ffffff', g: 0, glow: true }); }
  }


// v3.65 잡몹 「약한 예고」 — 수가 많은 잡몹(종자 · 주민 · 재 망자 · 유령 병사 · 고블린 · 슬라임)용
// 엘리트 · 보스 예고보다 눈에 덜 띄게: 빗금 · 불씨 없이 흐린 바탕 + 바깥 테두리 + 차오르는 경계선만
// 부채꼴은 몸에 가려지는 안쪽을 비우고 앞쪽만 그린다
let WTELE = 2;
 /* 0 예고 없음 · 1 일반 예고 · 2 약한 예고 */
let WCOL = { base: '140,80,10', fill: '220,140,30', edge: '255,170,60', front: '255,230,170' };
 /* 잡몹 예고 색: 호박색 (빨강 = 일반 · 엘리트, 진홍 + 금빛 = 보스) */
function weakTele(e, t, dur, states) {
  if (WTELE === 0) return;
  Object.assign(t, { t: 0, dur, owner: e, oSt: states, noImpact: true, weak: WTELE === 2, inner0: t.shape === 'cone' ? t.r * 0.3 : 0 });
  G.tele.push(t);
}

function weakPath(t, k) {
  const r0 = t.inner0, r = Math.max(r0 + 0.1, r0 + (t.r - r0) * k);
  ctx.beginPath();
  if (t.shape === 'cone') { ctx.arc(t.x, t.y, r, t.ang - t.arc / 2, t.ang + t.arc / 2); ctx.arc(t.x, t.y, r0, t.ang + t.arc / 2, t.ang - t.arc / 2, true); ctx.closePath(); }
  else ctx.arc(t.x, t.y, Math.max(0.1, t.r * k), 0, Math.PI * 2);
}

function drawWeakTele(t, p) {
  ctx.fillStyle = `rgba(${WCOL.base},${0.24 + 0.12 * p})`; weakPath(t, 1); ctx.fill();
  ctx.fillStyle = `rgba(${WCOL.fill},${0.28 + 0.3 * p})`; weakPath(t, p); ctx.fill();
}

function drawWeakGlow(t, p) {
  const near = p > 0.75, flick = near ? (Math.floor(time * 24) % 2 ? 1 : 0.45) : 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 2;
  ctx.strokeStyle = `rgba(${WCOL.edge},${(0.55 + 0.45 * p) * flick})`;
  ctx.beginPath();
  if (t.shape === 'cone') ctx.arc(t.x, t.y, t.r, t.ang - t.arc / 2, t.ang + t.arc / 2); else ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.stroke();
  const r0 = t.inner0, rf = r0 + (t.r - r0) * p;
  ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${WCOL.front},${0.6 + 0.4 * p})`;
  ctx.beginPath();
  if (t.shape === 'cone') ctx.arc(t.x, t.y, Math.max(0.1, rf), t.ang - t.arc / 2, t.ang + t.arc / 2); else ctx.arc(t.x, t.y, Math.max(0.1, t.r * p), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}


/* v3.65b 바깥 호 한 줄만 캐릭터 위에 다시 그림 — 붙어서 치는 잡몹은 예고 대부분이 몸에 가려짐 */
function drawWeakTop() {
  if (!G || !G.tele) return;
  for (const t of G.tele) {
    if (!t.weak) continue;
    const p = Math.min(1, Math.max(0, t.t / t.dur)), near = p > 0.75, flick = near ? (Math.floor(time * 24) % 2 ? 1 : 0.45) : 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${WCOL.edge},${(0.45 + 0.45 * p) * flick})`;
    ctx.beginPath();
    if (t.shape === 'cone') ctx.arc(t.x, t.y, t.r, t.ang - t.arc / 2, t.ang + t.arc / 2); else ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.stroke(); ctx.restore();
  }
}

;
