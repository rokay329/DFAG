'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/misc.js — v4.26 코드 재분류 (옛 stage_props.js, death_fx.js, rooms_extra.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
// v3.16 탄피: 총을 쏠 때마다 총 뿌리에서 탄피가 튀어 나와 바닥에 떨어져 잠깐 굴렀다가 사라짐
// 그레이브 = 금색 탄피 (고래 작살총 제외) · 하비 = 빨간 산탄 탄피 (끝은 놋쇠)
// 칸(2px) 단위 도트 · 공중에서는 가로 → 세로 → 뒤집은 가로 → 뒤집은 세로로 칸 단위 회전 · 바닥에 닿으면 한 번 튀고 눕는다
var CASING = (() => {
  const C = 2;
  const PAL = {
    k: '#0b0a0e',
    H: '#fff0a8', Y: '#e8b84a', d: '#9a6a1a',                // 금색 탄피: 밝은 면 · 몸통 · 그늘(테두리 쪽)
    h: '#ff9a80', R: '#d8402e', r: '#8a1c1c', B: '#e8b84a', b: '#9a6a1a', // 빨간 산탄 탄피: 밝은 면 · 몸통 · 그늘 · 놋쇠 머리
  };
  const SPR = { // 누운 모양 (오른쪽이 뒤끝) — 바깥 외곽선은 그릴 때 1칸 둘러 붙임
    gold: ['HYd', 'Ydd'],
    red: ['hRRB', 'rrrb'],
  };
  const OUTLINE = true;
  const tr = rows => rows[0].split('').map((_, x) => rows.map(r => r[x]).join(''));        // 가로 ↔ 세로
  const mir = rows => rows.map(r => r.split('').reverse().join(''));                        // 좌우 뒤집기
  const FR = {}; for (const k in SPR) { const a = SPR[k]; FR[k] = [a, tr(a), mir(a), mir(tr(a))]; }
  const CV = {};
  function art(kind, f) {
    const key = kind + f; if (CV[key]) return CV[key];
    const rows = FR[kind][f], w = rows[0].length, h = rows.length, o = OUTLINE ? 1 : 0;
    const c = document.createElement('canvas'); c.width = (w + o * 2) * C; c.height = (h + o * 2) * C; const g = c.getContext('2d');
    if (o) { g.fillStyle = PAL.k; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect((x + o + dx) * C, (y + o + dy) * C, C, C); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { g.fillStyle = PAL[rows[y][x]]; g.fillRect((x + o) * C, (y + o) * C, C, C); }
    return (CV[key] = c);
  }
  let room = null;
  const list = () => { const R = G.dun && G.dun.cur; if (room !== R) { room = R; G.casings = []; } return (G.casings = G.casings || []); };
  // x, y: 총 뿌리 위치(화면상) · ground: 그 사람이 서 있는 바닥 y · ang: 겨눈 방향
  function spawn(kind, x, y, ground, ang) {
    const L = list(); if (L.length > 48) L.shift();
    const back = Math.cos(ang) >= 0 ? -1 : 1;                                // 겨눈 쪽 반대로 튀어 나감
    L.push({ kind, x, gy: ground + rand(-3, 3), z: Math.max(4, ground - y), vx: back * rand(40, 80), vy: rand(-12, 12), vz: rand(110, 150), spin: rand(0, 4), lie: Math.random() < 0.5 ? 0 : 2, bounce: 0, rest: 0, life: 1.8 });
  }
  function update(dt) {
    if (!G || !G.dun) return; const L = list();
    for (const s of L) {
      if (s.rest) { s.life -= dt; continue; }
      { // v3.16 장애물·벽에 막힘: 바닥 자리(x, gy)로 검사해 부딪히면 튕겨 나옴 (장애물 위로 올라가지 않게)
        const nx = s.x + s.vx * dt, ny = s.gy + s.vy * dt, hit = (x, y) => x < A.x0 + 2 || x > A.x1 - 2 || y < A.y0 + 2 || y > A.y1 - 2 || solidAt(x, y, 2);
        if (!hit(nx, ny)) { s.x = nx; s.gy = ny; }
        else if (!hit(nx, s.gy)) { s.x = nx; s.vy = -s.vy * 0.4; }
        else if (!hit(s.x, ny)) { s.gy = ny; s.vx = -s.vx * 0.4; }
        else { s.vx = -s.vx * 0.4; s.vy = -s.vy * 0.4; }
      }
      s.z += s.vz * dt; s.vz -= 520 * dt; s.spin += dt * 18;
      if (s.z <= 0 && G.obs && G.obs.length && obsHitL(G.obs, s.x, s.gy, 1, false)) { s.life = 0; continue; } // 구덩이에 떨어지면 사라짐
      if (s.z <= 0) { s.z = 0; if (!s.bounce) { s.bounce = 1; s.vz = -s.vz * 0.35; s.vx *= 0.5; s.vy *= 0.5; } else { s.rest = 1; s.vx = s.vy = s.vz = 0; } }
    }
    G.casings = L.filter(s => s.life > 0);
  }
  function drawOne(s) {
    if (s.rest && s.life < 0.45 && Math.floor(s.life * 14) % 2) return;     // 사라지기 직전엔 깜빡임
    const f = s.rest ? s.lie : Math.floor(s.spin) % 4, c = art(s.kind, f);
    const x = snap2(s.x) - (c.width >> 1) & ~1, y = snap2(s.gy - s.z) - c.height;
    ctx.drawImage(c, x, y);
  }
  function ents(ents) { if (!G || !G.casings) return; for (const s of G.casings) ents.push({ y: s.gy - 1, d: () => drawOne(s) }); }
  return { spawn, update, ents, art };
})();

;



'use strict';

// 잿빛 왕관 원정대 — 38_deathpx.js : v3.20 플레이어블 캐릭터 · 난입자 공통 사망 장면 (시안 「캐릭터사망_시안1」)
// 모두 같은 처리, 그림만 다름: 무기는 사라짐 → 움찔(번쩍) → 뒤로 밀림 → 휘청 → 털썩 무릎(먼지) → 고개를 떨굼 → 눈을 감음 (크루가쉬처럼 무릎 꿇은 채 남음)
// 도트 규칙: 장면은 기존 도트의 줄(머리 · 몸통 · 발)을 칸 단위로 옮겨 만든다. 회전 · 기울이기 · 늘이기 없음.
const DEATHPX = (() => {
  // 머리가 끝나는 줄 (이 줄부터 몸통) — 도트 키별
  const HEAD = { hKnight: 9, hRanger: 8, hMage: 14, hPriest: 11, hGunner: 9, invPanda: 8, invReaper: 10, invShrew: 7, invShrewB: 7, invWeasel: 8 };
  const rows = m => m.map(r => r.split('')), join = g => g.map(r => r.join(''));
  const over = (L) => { let x0 = 0, y0 = 0, x1 = 0, y1 = 0; for (const [g, ox, oy] of L) { x0 = Math.min(x0, ox); y0 = Math.min(y0, oy); x1 = Math.max(x1, ox + g[0].length); y1 = Math.max(y1, oy + g.length); }
    const o = Array.from({ length: y1 - y0 }, () => Array(x1 - x0).fill('.')); for (const [g, ox, oy] of L) g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') o[y + oy - y0][x + ox - x0] = c; })); return o; };
  const CACHE = {};
  // key: 도트 키(팔레트도 같은 키) · closed: 눈 감은 도트 키 · eyeMap: 눈 감은 도트가 없을 때 눈 색 바꾸기
  // 도트를 세 덩어리로: 꼬리 · 망토(머리 폭보다 뒤쪽 칸) · 머리(머리 줄의 머리 폭) · 몸통(나머지) — 꼬리는 늘 몸통과 같이 움직여 끊기지 않음
  function art(key, closed, eyeMap) {
    if (CACHE[key]) return CACHE[key];
    const base = rows(MAPS[key]), H = base.length, W = base[0].length, h = HEAD[key] || Math.round(H * 0.6);
    const shut = closed && MAPS[closed] ? rows(MAPS[closed]) : base.map(r => r.map(c => (eyeMap && eyeMap[c]) || c));
    let L = W, R = -1; for (let y = 0; y < h; y++) base[y].forEach((c, x) => { if (c !== '.') { L = Math.min(L, x); R = Math.max(R, x); } });
    const part = (g, f) => g.map((r, y) => r.map((c, x) => (f(x, y) ? c : '.')));
    const tail = part(base, x => x < L), head = part(base, (x, y) => x >= L && y < h), headC = part(shut, (x, y) => x >= L && y < h), body = part(base, (x, y) => x >= L && y >= h);
    // 무릎: 다리 두 줄을 빼서 몸통 · 꼬리 · 머리가 두 칸 내려옴 (발 줄은 남김)
    // 무릎: 다리 두 줄(H-3, H-2)을 빼고 그 위 줄을 모두 두 칸 내림 · 발 줄은 그대로
    const drop = g => g.map((r, y) => (y === H - 1 ? r.slice() : y >= 2 ? g[y - 2].slice() : r.map(() => '.')));
    const kTail = drop(tail), kBody = drop(body);
    // 머리 뒤 자리: 머리가 앞으로 fx칸, 아래로 dy칸 (바닥 = 마지막 줄)
        const reg = (n, g) => { const k = '_dp_' + key + '_' + n; MAPS[k] = join(g); return k; };
    const pose = (hd, ox, oy) => over([[kTail, 0, 0], [kBody, 0, 0], [hd, ox, oy]]).slice(0, H); // 발 밑 줄을 살아 있을 때와 같게
    return (CACHE[key] = { pal: key, base: key,
      kn: reg('k', pose(head, 0, 2)), // 무릎: 머리 · 몸통 · 꼬리가 같이 두 칸 내려옴
      bow: reg('b', pose(head, 0, 3)), bowC: reg('c', pose(headC, 0, 3)) }); } // 고개를 떨굼 (머리 한 칸 더) → 눈을 감음
  // 장면표: [이름, 길이(초)] — 마지막(0)은 남은 모습 (크루가쉬처럼 무릎 꿇은 채 고개를 떨구고 눈을 감음)
  const SEQ = [['flash', 0.06], ['hurt', 0.1], ['buckle', 0.14], ['knee', 0.18], ['kneel', 0.24], ['bow', 0.36], ['shut', 0]];
  const TOTAL = SEQ.reduce((a, s) => a + s[1], 0);
  const stepAt = t => { for (const [n, d] of SEQ) { if (t < d || !d) return n; t -= d; } return 'shut'; };
  const dustAt = (x, y, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.PI + (i / (n - 1)) * Math.PI, r = sp * (0.7 + (i % 3) * 0.2); ctx.fillStyle = i % 2 ? '#7a7066' : '#5a524a'; ctx.fillRect(Math.round(x + Math.cos(a) * r * 1.5) & ~1, Math.round(y - 2 + Math.sin(a) * r * 0.3) & ~1, i % 3 ? 2 : 4, 2); } };
  // A: art() · (x, y): 살아 있을 때 그리던 발 밑 좌표 · face: 1 오른쪽 · t: 죽은 뒤 지난 시간(초) · o.alpha
  function draw(A, x, y, face, t, o = {}) {
    const s = stepAt(t), flip = face < 0, back = -face * 2, al = o.alpha == null ? 1 : o.alpha;
    const sp = (k, dx = 0, dy = 0, op = {}) => drawSprite(A[k], A.pal, 2, x + dx, y + dy, flip, Object.assign({ alpha: al }, op));
    drawShadow(x, y - 1, s === 'flash' || s === 'hurt' || s === 'buckle' ? 8 : 9);
    if (s === 'flash') sp('base', 0, 0, { white: true });
    else if (s === 'hurt') sp('base', back);
    else if (s === 'buckle') sp('base', back, 2);
    else if (s === 'knee') { sp('kn', back); dustAt(x + back, y, 8, 10); } // 털썩 무릎 · 먼지
    else if (s === 'kneel') sp('kn', back);
    else sp(s === 'bow' ? 'bow' : 'bowC', back);
  }
  // ============================================================ 게임 연결
  const HERO = { knight: 'hKnight', ranger: 'hRanger', mage: 'hMage', priest: 'hPriest', gunner: 'hGunner' };
  const heroArt = cls => HERO[cls] && MAPS[HERO[cls]] ? art(HERO[cls], blinkMap(HERO[cls])) : null;
  const invArt = type => INV_MAP[type] && MAPS[INV_MAP[type]] ? art(INV_MAP[type], null, { x: 'E' }) : null;
  // 플레이어: 죽으면 무기 없이 사망 장면 (P.deadT는 10_player.js에서 흐름)
  { const o = drawPlayerInner; drawPlayerInner = function () { const P = G.player, A = P && P.dead && heroArt(G.cls); if (!A) return o.apply(this, arguments); draw(A, P.x, P.y + 2, P.face || 1, P.deadT || 0); }; }
  // 난입자: 날아가며 도는 시체 대신 사망 장면 → 엎어진 모습이 방에 남음
  { const o = killEnemy; killEnemy = function (e, silent) { const was = e && !e.dead, r = o.apply(this, arguments);
      if (was && e.dead && INV_MAP[e.type] && invArt(e.type)) { const R = G.dun && G.dun.cur;
        if (G.corpses) G.corpses = G.corpses.filter(c => c.e !== e); if (R && R.keepC) R.keepC = R.keepC.filter(c => c.e !== e);
        if (R) (R.invDead = R.invDead || []).push({ type: e.type, x: Math.round(e.x) & ~1, y: Math.round(e.y), face: e.face || 1, t0: time }); }
      return r; }; }
  { const o = roomEnts; roomEnts = function (list) { o(list); const R = G && G.dun && G.dun.cur; if (!R || !R.invDead) return;
    for (const d of R.invDead) { const A = invArt(d.type); if (A) list.push({ y: d.y - 1, d: () => draw(A, d.x, d.y + 2, d.face, time - d.t0) }); } }; }
  return { art, draw, TOTAL, stepAt, HEAD };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 50_swap.js : v3.25 무기 바꾸기 모션 「뽑아 들기」 (숫자키 · 휠 · 터치 버튼)
// 든 무기를 아래로 내리며 몸을 낮춰 거두고(0.09초), 새 무기를 들어 올리며 몸을 펴 쥔다(0.17초). 쥐는 순간 작게 반짝임.
// 판정 · 쿨타임은 그대로이고 그림만 바뀜. 공격 · 기술을 시작하면 모션은 바로 끝남.
  const SWAPFX = (() => {
    const OUT = 0.09, IN = 0.17, D = OUT + IN;
    let t0 = -9, old = null;
    const ease = q => 1 - Math.pow(1 - q, 3), back = q => { const c = 1.9; return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2); };
    const bell = (q, a, b) => q <= a || q >= b ? 0 : Math.sin((q - a) / (b - a) * Math.PI), st2 = v => Math.round(v / 2) * 2;
    const el = () => time - t0;
    function on() { const P = G && G.player; if (!P) return false; if (el() >= D || el() < 0) return false; if (!['idle', 'rattack'].includes(P.state)) { t0 = -9; return false; } return true; }
    function start(oldTex) { if (on() && el() < OUT) oldTex = old; /* 바꾸는 중에 또 바꾸면: 지금 보이는 무기를 거두는 것부터 다시 */ old = oldTex; t0 = time; }
    // 손에 든 무기 그리기를 비틈 (drawBlade에서 부름)
    function mod(b, x, y, ang) {
      const f = G.player.face || 1, e = el();
      if (e < OUT) { const p = e / OUT; if (!old) return null; return { b: old, x, y: y + p * 4, ang: ang + f * 1.4 * p, a: 1 - p }; }
      const q = Math.min(1, (e - OUT) / IN), k = back(q);
      return { b, x, y, ang: ang + f * 1.9 * (1 - k), a: Math.min(1, 0.35 + q * 2.2), w: q < 0.22 };
    }
    // 몸 동작 (playerPose와 같은 형식): 무기를 내리며 몸을 낮췄다가, 새 무기를 들어 올리며 몸을 펴고 제자리
    function pose(P) {
      const f = P.face || 1, e = el(), o = Math.min(1, e / OUT), q = e < OUT ? 0 : Math.min(1, (e - OUT) / IN);
      const dn = e < OUT ? ease(o) : 1 - Math.min(1, q / 0.35), up = bell(q, 0.25, 0.85);
      return { dx: st2(f * 2 * dn), dy: st2(2 * dn - 2 * up), sx: 1 + 0.06 * dn - 0.04 * up, sy: 1 - 0.07 * dn + 0.06 * up, rot: 0.1 * f * dn - 0.05 * f * up };
    }
    // 새 무기를 쥔 순간의 반짝임 (2px 칸) — 무기를 다 그린 뒤 위에
    function post() {
      const P = G.player, e = el() - OUT; if (e < 0) return; const q = e / IN; if (q <= 0.45 || q >= 0.95) return;
      const f = P.face || 1, gx = snap2(P.x + f * 8) + f * 4, gy = snap2(P.y - 6) - 10, n = Math.sin((q - 0.45) / 0.5 * Math.PI) > 0.6 ? 2 : 1;
      ctx.save(); ctx.fillStyle = '#fff4d8'; ctx.fillRect(gx - 1, gy - 1, 2, 2);
      for (let i = 1; i <= n; i++) { ctx.fillRect(gx - 1 + i * 2, gy - 1, 2, 2); ctx.fillRect(gx - 1 - i * 2, gy - 1, 2, 2); ctx.fillRect(gx - 1, gy - 1 + i * 2, 2, 2); ctx.fillRect(gx - 1, gy - 1 - i * 2, 2, 2); }
      ctx.restore();
    }
    return { on, start, mod, pose, post, D };
  })();

;
