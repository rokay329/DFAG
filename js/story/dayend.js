'use strict';
// 던리스: 잿빛 왕관 원정대 · js/story/dayend.js — v4.58 결말 뒤 시작 장소 (애쉬른을 쓰러뜨린 뒤, 해가 뜬 시작 장소의 장면 → 암전 → 후일담 양피지 → 진엔딩 전기 기록)
//  · 흐름: 애쉬른 전투 끝의 하얀 화면(daycity.js) → DAYEND.start() → 직업별 장면 → 암전 → 후일담 양피지(전기의 셋째 문단을 문장마다 한 줄) → 결과 화면
//  · 그림: 게임의 시작 장소 그림에서 밤의 어둠만 걷어 낸 낮 배경을 js/story/dayend_art.js 에 담아 두고 필요할 때 불러 씀 (칸 = 2px · 384×216칸)
//  · 주인공은 게임의 drawPlayer 로 그림 (서기 · 걷기 · 뒷모습) · 대사는 게임의 말주머니 · F로 넘김 · 장면 동안 조작은 멈춤
//  · 결과 화면 뒤의 흐름(되풀이를 어떻게 다시 시작할지)은 아직 정하지 않음 — 지금은 일반 결말과 같이 결과 화면으로 이어짐
const DAYEND = (() => {
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], PI = Math.PI;
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, h2 = (x, y, s = 0) => hash(x * 73.13 + y * 19.71 + s * 7.7);
  let ART = null, IM = null, loading = false, failed = false, S = null, HC = null, PAT = {};
  { const st = document.createElement('style'); st.textContent = 'body.dayend #party,body.dayend #phase,body.dayend #bkPanel,body.dayend #boss,body.dayend #skills,body.dayend #keyguide,body.dayend #lootFeed,body.dayend #gearCmp,body.dayend #mute,body.dayend #trQuest,body.dayend #devKeys{visibility:hidden!important}'
    + '#ovParchment.dayend #parchBody{gap:9px}#ovParchment.dayend #parchBody .stPara{line-height:17px}#ovParchment.dayend #parchPaper{width:476px;padding-bottom:38px}'; document.head.appendChild(st); } // 장면 동안 HUD 숨김 · 후일담 양피지: 문장 사이를 넓히고 종이를 넓힘 (한 장에 다 들어가게) · v4.64 아래 여백 24→38px (해진 아래 가장자리 · 그림자만큼 마지막 줄이 가장자리에 붙어 보이던 것 — 위 여백과 같은 간격으로)
  // ---------------------------------------------------------------- 그림 불러오기
  function preload() { if (loading || typeof document === 'undefined') return; loading = true;
    const go = () => { ART = window.DAYEND_ART || null; if (!ART) failed = true; };
    if (window.DAYEND_ART) { go(); return; }
    const s = document.createElement('script'); s.src = 'js/story/dayend_art.js'; s.onload = go; s.onerror = () => { failed = true; }; document.head.appendChild(s); }
  function loadCls(cls) { if (!ART || (IM && IM.cls === cls)) return; const A = ART[cls]; if (!A) { failed = true; return; } IM = { cls, n: 0, need: 0, A };
    for (const k in A) if (typeof A[k] === 'string') { IM.need++; const i = new Image(), M = IM; i.onload = () => { M[k] = i; M.n++; }; i.onerror = () => { failed = true; }; i.src = 'data:image/png;base64,' + A[k]; } }
  const ready = cls => !!(IM && IM.cls === cls && IM.n >= IM.need);
  // ---------------------------------------------------------------- 공통 그리기
  const cell = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x * 2, y * 2, 2, 2); };
  const img = (k, x, y) => { const i = IM[k]; if (i) ctx.drawImage(i, x * 2, y * 2, i.width * 2, i.height * 2); }; // 칸 자리에 2배로
  function dith(col, a) { if (a <= 0) return; if (a >= 1) { ctx.fillStyle = col; ctx.fillRect(0, 0, VW, VH); return; } // 화면 덮기: 칸 단위 디더
    const lv = Math.max(1, Math.min(15, Math.round(a * 16))), key = col + lv; let p = PAT[key];
    if (!p) { const c = document.createElement('canvas'); c.width = c.height = 8; const q = c.getContext('2d'); q.fillStyle = col; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (B4[y][x] < lv) q.fillRect(x * 2, y * 2, 2, 2); p = PAT[key] = ctx.createPattern(c, 'repeat'); }
    ctx.fillStyle = p; ctx.fillRect(0, 0, VW, VH); }
  function dsh(cx, cy, rx, ry) { ctx.fillStyle = 'rgba(4,3,8,.8)'; for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { if ((i / rx) ** 2 + (j / Math.max(1, ry)) ** 2 > 1) continue; const x = Math.round(cx) + i, y = Math.round(cy) + j; if (((x + y) & 1) === 0) ctx.fillRect(x * 2, y * 2, 2, 2); } } // 칸 자리의 디더 그림자
  function title(c, name, sub, y) { ctx.save(); if (c.d - c.t < 0.2) ctx.globalAlpha = 0.5; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; const x = VW / 2, nt = STR('story.dayend.day'); ctx.font = 'bold 24px Galmuri11'; // 밤을 세던 자리에 「세지 않는 첫 번째 낮」 · 그 아래 장소 이름 (시작 장소의 제목과 같은 모양)
    ctx.fillStyle = '#000'; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2]]) ctx.fillText(name, x + dx, y + dy); ctx.fillStyle = '#5e0f16'; ctx.fillText(name, x, y + 3); ctx.fillStyle = '#f2d78c'; ctx.fillText(name, x, y);
    ctx.font = '12px Galmuri11'; const out = (t, yy, col) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) ctx.fillText(t, x + dx, yy + dy); ctx.fillStyle = col; ctx.fillText(t, x, yy); };
    out(nt, y - 32, '#ffe9a8'); if (sub) out(sub, y + 22, '#c8b898'); ctx.restore(); }
  function bubble(c, tx, ty) { const t = STR('story.dayend.say.' + S.cls + '.' + c.i); paintBubble(t, tx, ty, 0); if (!c.q && c.t > 0.25) bubbleKey(t, STR('maps.throne_room.flushBubbles.1'), tx, ty - 14); }
  // 주인공: 게임의 drawPlayer 를 보조 캔버스에 그린 뒤 화면 자리에 옮김 (칸에 맞춤 · 왼쪽을 볼 때는 좌우 뒤집기)
  function hero() { const H = S.H; if (!H.show) return; const P = G.player, T = S.T;
    if (!HC) { const c = document.createElement('canvas'); c.width = 160; c.height = 112; HC = { c, g: c.getContext('2d', { willReadFrequently: true }) }; }
    const tm = H.mv ? 2.41 + (Math.floor(T / (H.climb ? 0.14 : H.spd > 100 ? 0.06 : 0.08)) % 4) * 0.08 : (Math.floor(T / 0.6) % 2 ? 1.85 : 1.25); // 걷기 네 장 · 서 있을 때 숨 고르기 두 장
    const keep = {}, set = { state: 'idle', t: 0, moving: !!H.mv, upMove: !!(H.mv && H.up), rolling: false, rollUp: false, face: 1, inv: 0, hurtT: 0, lift: 0, blinkRec: 0, rollEndAt: -9, backHold: !H.mv && !!H.back, dead: false, ang: 0, idleT: 0, x: 64, y: 84 };
    for (const k in set) keep[k] = P[k]; const t0 = time, main = ctx, wt0 = typeof WTEXT !== 'undefined' ? WTEXT.length : 0, np0 = G.parts.length, ds = drawShadow;
    try { Object.assign(P, set); time = tm; drawShadow = () => { }; HC.g.setTransform(1, 0, 0, 1, 0, 0); HC.g.clearRect(0, 0, 160, 112); HC.g.imageSmoothingEnabled = false; ctx = HC.g; drawPlayer(); } catch (e) { console.error(e); }
    finally { ctx = main; time = t0; drawShadow = ds; for (const k in keep) P[k] = keep[k]; if (typeof WTEXT !== 'undefined') WTEXT.length = Math.min(WTEXT.length, wt0); G.parts.length = Math.min(G.parts.length, np0); }
    const x = Math.round(H.x / 2) * 2, y = Math.round(H.y / 2) * 2, z = Math.round(H.z || 0) * 2; if (!z) dshEll(ctx, x, y + 2, 11, 4, 0.5); /* v4.80 캐릭터 그림자 크기 통일 */
    ctx.save(); if (H.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); } ctx.drawImage(HC.c, x - 64, y - 84 - z); ctx.restore(); }
  function walk(c, dt) { const H = S.H, dx = c.to[0] - H.x, dy = c.to[1] - H.y, d = Math.hypot(dx, dy), s = (H.spd || 76) * dt; H.mv = true; H.back = false; H.up = dy < -Math.abs(dx) * 0.5; if (Math.abs(dx) > 1) H.face = dx < 0 ? -1 : 1; if (d <= s) { H.x = c.to[0]; H.y = c.to[1]; H.mv = false; H.up = false; return true; } H.x += dx / d * s; H.y += dy / d * s; return false; }
  function moveTo(o, tx, ty, sp, dt) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy), st = sp * dt; o.mv = true; o.up = dy < -Math.abs(dx) * 0.5; if (Math.abs(dx) > 0.5) o.f = dx < 0 ? -1 : 1; if (d <= st) { o.x = tx; o.y = ty; o.mv = false; o.up = false; return true; } o.x += dx / d * st; o.y += dy / d * st; return false; }
  const dust = (i, x, y) => cell(Math.round(x), Math.round(y), i & 1 ? '#fffbe6' : '#f4e2a8'); // 햇빛 속 먼지
  // ---------------------------------------------------------------- 직업별 장면
  //  · init: 주인공 자리와 차례(Q) · upd: 그 장면에만 있는 차례 · draw: 배경 위에 그릴 것 · say: 말주머니 꼬리 자리 · bar: 위아래 띠 높이
  const SC = {
    // 알드릭: 해가 든 성채 — 깃발 앞으로 가 문양을 올려다보고, 성문으로 걸어 나감
    knight: { name: () => STR('town.home.SCENES.knight.name'), ty: 227, bar: 26,
      init() { Object.assign(S.H, { x: 340, y: 276, face: -1 });
        S.Q = [{ k: 'fade', d: 2.6 }, { k: 'wait', d: 0.5 }, { k: 'title', d: 2.6 }, { k: 'wait', d: 0.6 }, { k: 'do', f: () => { S.H.face = 1; } }, { k: 'wait', d: 0.8 }, { k: 'walk', to: [364, 206] }, { k: 'walk', to: [364, 170] }, { k: 'walk', to: [306, 158] }, { k: 'do', f: () => { S.H.back = true; S.H.face = 1; } }, { k: 'wait', d: 1.1 },
          { k: 'say', i: 0 }, { k: 'say', i: 1 }, { k: 'say', i: 2 }, { k: 'wait', d: 0.8 }, { k: 'walk', to: [372, 222] }, { k: 'walk', to: [384, 300] }, { k: 'walk', to: [384, 396] }, { k: 'out', d: 1.6, hide: true }, { k: 'end' }]; },
      draw() { const T = S.T, A = IM.A, gt = T % 8.7, gust = gt < 1.4 ? Math.sin(PI * gt / 1.4) : 0, sw = gust > 0.6 ? 2 : gust > 0.25 ? 1 : 0; if (sw) img('p' + sw, A.pXY[0], A.pXY[1]); // 깃발: 가끔 바람에 나부낌
        for (let i = 0; i < 14; i++) { const left = i < 7, x0 = left ? 100 : 244, w = left ? 40 : 50, sp = 0.03 + h2(i, 1, 955) * 0.02, ph = (T * sp + h2(i, 2, 955)) % 1, y = 24 + ph * (left ? 92 : 78), x = x0 + h2(i, 3, 955) * w + ph * (left ? 30 : 22) + Math.sin(T * 0.6 + i * 1.7) * 2 + gust * 2; if (Math.min(1, Math.min(ph, 1 - ph) * 5) > 0.35) dust(i, x, y); }
        const hy = S.H.y / 2; if (hy < A.fgB) hero(); img('fg', A.fgXY[0], A.fgXY[1]); if (hy >= A.fgB) hero(); },
      say: () => [Math.round(S.H.x), Math.round(S.H.y) - 40] },
    // 세리안: 해가 든 관측탑 — 멈춰 있던 혼천의가 돌기 시작하고, 수첩을 덮고 창을 올려다봄
    mage: { name: () => STR('town.home.SCENES.mage.name'), ty: 227, bar: 26,
      init() { Object.assign(S.H, { x: 472, y: 276, face: -1 }); Object.assign(S.v, { arm: 2.3, armW: 0, armOn: false, book: false });
        S.Q = [{ k: 'fade', d: 2.6 }, { k: 'wait', d: 0.5 }, { k: 'title', d: 2.6 }, { k: 'wait', d: 0.9 }, { k: 'do', f: () => { S.v.armOn = true; } }, { k: 'wait', d: 1.3 }, { k: 'do', f: () => { S.H.face = 1; } }, { k: 'wait', d: 1.6 }, { k: 'walk', to: [528, 262] }, { k: 'do', f: () => { S.H.back = true; S.H.face = 1; } }, { k: 'wait', d: 0.9 }, { k: 'do', f: () => { S.v.book = true; } }, { k: 'wait', d: 1.2 }, { k: 'do', f: () => { S.H.back = true; S.H.face = -1; } }, { k: 'wait', d: 1.2 },
          { k: 'say', i: 0 }, { k: 'wait', d: 0.5 }, { k: 'say', i: 1 }, { k: 'wait', d: 0.4 }, { k: 'say', i: 2 }, { k: 'wait', d: 1.4 }, { k: 'out', d: 1.8 }, { k: 'end' }]; },
      tick(dt) { const v = S.v; if (v.armOn) v.armW = Math.min(1.5, v.armW + dt * 0.5); v.arm += v.armW * dt; },
      draw() { const T = S.T, v = S.v, A = IM.A; if (v.book) img('bk', 259, 103); // 덮인 수첩
        const MC = [192, 132], MRX = 44, MRY = 21, n = 12, head = Math.floor(T / 0.35) % n; // 마법진의 룬 · 떠오르는 빛 (게임과 같은 움직임)
        for (let k = 0; k < n; k++) { const lag = (head - k + n) % n; if (lag > 2) continue; const r = (k / n) * PI * 2 + PI / 12, x = Math.round(MC[0] + Math.cos(r) * (MRX - 3.5)) - 1, y = Math.round(MC[1] + Math.sin(r) * (MRY - 2.5)) - 1;
          const RG = [['x.x', '.x.', 'x.x'], ['xxx', 'x..', 'xxx'], ['.x.', 'xxx', '.x.'], ['x..', 'xxx', '..x'], ['xx.', 'x.x', '.xx'], ['x.x', 'xxx', 'x.x']][k % 6], c = lag === 0 ? '#fffbe0' : lag === 1 ? '#ffe9a0' : '#f0c860';
          RG.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'x') cell(x + i, y + j, c); })); }
        for (let i = 0; i < 9; i++) { const life = 3 + h2(i, 1, 741) * 2, ph = ((T + h2(i, 2, 741) * 7) % life) / life, cyc = Math.floor((T + h2(i, 2, 741) * 7) / life), a0 = h2(i, cyc, 742) * PI * 2, d0 = Math.sqrt(h2(i, cyc, 743)) * 0.8;
          const x = MC[0] + Math.cos(a0) * MRX * d0 + Math.sin(ph * 5 + i) * 1.2, y = MC[1] + Math.sin(a0) * MRY * d0 - ph * 16, a = ph < 0.2 ? ph / 0.2 : 1 - (ph - 0.2) / 0.8; if (a > 0.4) cell(Math.round(x), Math.round(y), ph < 0.5 ? '#fffbe0' : '#f0c860'); }
        for (let i = 0; i < 10; i++) { const sp = 0.035 + h2(i, 1, 955) * 0.02, ph = (T * sp + h2(i, 2, 955)) % 1, y = 50 + ph * 86, w = 8 + ph * 18, x = 192 + (h2(i, 3, 955) * 2 - 1) * w + Math.sin(T * 0.6 + i * 1.7) * 1.5; if (Math.min(ph, 1 - ph) > 0.08) dust(i, x, y); }
        { const bd = (r, c) => cell(Math.round(262 + Math.cos(r) * 12), Math.round(70 + Math.sin(r) * 12), c); // 혼천의: 고리를 도는 구슬 (멈춰 있다가 돌기 시작)
          if (v.armW > 0.05) { bd(v.arm - 0.48, '#b88a30'); bd(v.arm - 0.36, '#e0b040'); bd(v.arm - 0.24, '#ffe9a0'); const r2 = -v.arm * 1.6 + 1; cell(Math.round(262 + Math.cos(r2) * 7), Math.round(70 + Math.sin(r2) * 7), '#ffffff'); cell(Math.round(262 + Math.cos(r2 + 0.2) * 7), Math.round(70 + Math.sin(r2 + 0.2) * 7), '#ffe9a0'); }
          bd(v.arm - 0.12, '#ffffff'); bd(v.arm, '#ffffff'); }
        if (v.armOn && v.armW < 0.5 && Math.floor(T * 8) % 2) { const sx = 262 + Math.round(Math.cos(v.arm) * 12), sy = 70 + Math.round(Math.sin(v.arm) * 12); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) cell(sx + dx, sy + dy, '#fffbe0'); }
        const hy = S.H.y / 2; hero(); for (const f of A.FG) if (f.base > hy) img(f.k, f.x, f.y); },
      say: () => [Math.round(S.H.x), Math.round(S.H.y) - 40] },
    // 네로: 낮의 역참 — 다락에서 내려와 단군에게 새 의뢰를 받음 · 바에는 손님 둘
    ranger: { name: () => STR('story.dayend.place.ranger'), sub: () => STR('town.home.top.11'), ty: 228, bar: 26,
      init() { Object.assign(S.H, { x: 232, y: 156, face: 1 });
        S.Q = [{ k: 'fade', d: 2.6 }, { k: 'wait', d: 0.5 }, { k: 'title', d: 2.6 }, { k: 'wait', d: 0.8 }, { k: 'say', i: 0, w: 'h' }, { k: 'wait', d: 0.5 }, { k: 'walk', to: [276, 162] }, { k: 'climb', to: [276, 226] }, { k: 'walk', to: [300, 268] }, { k: 'walk', to: [360, 282] }, { k: 'wait', d: 0.5 },
          { k: 'say', i: 1, w: 'd' }, { k: 'say', i: 2, w: 'd' }, { k: 'say', i: 3, w: 'd' }, { k: 'wait', d: 0.6 }, { k: 'say', i: 4, w: 'h' }, { k: 'wait', d: 1.0 }, { k: 'out', d: 1.8 }, { k: 'end' }]; },
      upd(c, dt) { const H = S.H; if (c.k === 'climb') { H.mv = true; H.up = true; H.climb = true; const s = 40 * dt; if (c.to[1] - H.y <= s) { H.y = c.to[1]; H.mv = false; H.up = false; H.climb = false; next(); } else H.y += s; } }, // 사다리를 내려옴 (등을 보이고 천천히)
      draw() { const T = S.T, H = S.H, CX = [251, 265], L = [];
        for (let i = 0; i < 10; i++) { const sp = 0.04 + h2(i, 1, 955) * 0.02, ph = (T * sp + h2(i, 2, 955)) % 1, y = 56 + ph * 36, x = 199 + h2(i, 3, 955) * 26 - ph * 18 + Math.sin(T * 0.6 + i * 1.7) * 1.5; if (Math.min(ph, 1 - ph) > 0.08) dust(i, x, y); }
        { const n = Math.floor(T / 1.2), t = T % 1.2, cr = t >= 0.6, tail = (n % 3 === 0 && t < 0.3), bt = (T + 2.1) % 8.6, bl = bt < 0.12 || (bt >= 4.3 && bt < 4.42) || (bt >= 4.6 && bt < 4.72), f = (cr ? 4 : 0) + (bl ? 2 : 0) + (tail ? 1 : 0); // 단군: 숨 고르기 · 깜빡임 · 꼬리 (게임과 같은 박자)
          L.push({ y: 141, d: () => { dshEll(ctx, 408, 284, 11, 4, 0.5); ctx.drawImage(IM.dg, f * 14, 0, 14, 14, 394, 258, 28, 28); } });
          L.push({ y: 142, d: () => { dshEll(ctx, 388, 284, 6, 2, 0.5); ctx.drawImage(IM.dag, 0, 0, 5, 12, 382, 264, 10, 24); } }); } // 바닥에 꽂아 둔 단검
        { const ph = Math.floor(T / 1.7) % 4, sp = ph === 0 ? 0 : ph === 2 ? 1 : -1, tk = T % 1.7; // 손님 둘: 번갈아 말함 — 말하는 쪽이 들썩이고 상대 쪽으로 말소리 표시
          CX.forEach((cx, i) => { const me = sp === i, cr = me ? (Math.floor(tk / 0.22) % 2 === 1 && tk < 1.2) : false, n = Math.floor((T + i * 0.9) / 1.5), tail = ((n + i) % 3 === 0 && (T + i * 0.9) % 1.5 < 0.3), f = (cr ? 2 : 0) + (tail ? 1 : 0);
            L.push({ y: 80, d: () => { ctx.drawImage(IM.stool, 0, 0, 10, 8, (cx + 2) * 2, 146, 20, 16); ctx.save(); if (i === 1) { ctx.translate(cx * 2 + 14, 0); ctx.scale(-1, 1); ctx.translate(-(cx * 2 + 14), 0); } ctx.drawImage(IM['c' + i], f * 14, 0, 14, 14, cx * 2, 120, 28, 28); ctx.restore();
              if (me && tk < 1.2) { const k = Math.floor(tk / 0.2) % 3, d = i === 0 ? 1 : -1, bx = i === 0 ? cx + 14 : cx - 1, by = 60; for (let j = 0; j <= k; j++) { cell(bx + d * j * 2, by - j, '#0b0a0e'); cell(bx + d * j * 2, by - j - 1, '#fff6e4'); cell(bx + d * (j * 2 + 1), by - j - 1, '#0b0a0e'); } } } }); }); }
        L.push({ y: H.y / 2 + (H.climb ? 40 : 0), d: hero }); L.sort((a, b) => a.y - b.y); for (const o of L) o.d(); },
      say: c => c.w === 'd' ? [408, 256] : [Math.round(S.H.x), Math.round(S.H.y) - 38] },
    // 미레아: 낮의 수도원 — 제단 앞에서 종소리를 듣고, 융단을 따라 걸어 나감 (종탑 없이 소리만)
    priest: { name: () => STR('story.dayend.place.priest'), ty: 227, bar: 20,
      init() { Object.assign(S.H, { x: 384, y: 164, face: 1, back: true }); Object.assign(S.v, { ring: false, rt: 0, toll: 0 });
        S.Q = [{ k: 'fade', d: 2.6 }, { k: 'wait', d: 0.5 }, { k: 'title', d: 2.6 }, { k: 'wait', d: 1.0 }, { k: 'do', f: () => { S.v.ring = true; S.v.rt = 0; S.v.toll = 0; } }, { k: 'wait', d: 2.4 }, { k: 'say', i: 0 }, { k: 'wait', d: 0.4 }, { k: 'say', i: 1 }, { k: 'wait', d: 0.5 }, { k: 'do', f: () => { S.H.back = false; S.H.face = 1; } }, { k: 'wait', d: 0.8 }, { k: 'say', i: 2 }, { k: 'wait', d: 0.6 }, { k: 'walk', to: [384, 350] }, { k: 'walk', to: [384, 426] }, { k: 'out', d: 1.8, hide: true }, { k: 'end' }]; },
      tick(dt) { const v = S.v; if (v.ring) { v.rt += dt; if (v.rt >= v.toll) { toll(); v.toll += 2.1; } } },
      draw() { const T = S.T, A = IM.A;
        for (const cx of [171, 212]) { const f = Math.floor(T * 8 + cx) % 3; cell(cx, 23, '#ffd34d'); cell(cx, 22, f === 1 ? '#ffd34d' : '#fff6c8'); if (f !== 2) cell(cx + (f === 1 ? 1 : 0), 21, '#ffb040'); } // 제단 촛불
        for (let i = 0; i < 12; i++) { const left = i < 6, sp = 0.04 + h2(i, 1, 955) * 0.02, ph = (T * sp + h2(i, 2, 955)) % 1, y = 36 + ph * 36, x = (left ? 118 : 267) + (left ? 1 : -1) * ph * 12 + (h2(i, 3, 955) * 2 - 1) * 8 + Math.sin(T * 0.6 + i * 1.7) * 1.5; if (Math.min(ph, 1 - ph) > 0.1) cell(Math.round(x), Math.round(y), ['#fffbe6', '#ffd0e0', '#d0e4ff', '#fff0b0'][i % 4]); } // 색유리 빛 속 먼지
        const hy = S.H.y / 2; if (hy < A.fgB) hero(); img('fg', A.fgXY[0], A.fgXY[1]); if (hy >= A.fgB) hero(); },
      say: () => [Math.round(S.H.x), Math.round(S.H.y) - 40] },
    // 그레이브: 낮의 묘지 — 결사단의 추격자 둘(셰퍼드 · 쥐색 토끼)이 찾아와 일곱 번째가 그레이브라고 알림 → 하비와 담을 넘어 달아남
    gunner: { name: () => STR('town.home.SCENES.gunner.name'), ty: 227, bar: 26,
      init() { Object.assign(S.H, { x: 408, y: 288, face: 1 }); S.N = { habi: { k: 'habi', h: 14, x: 294, y: 122, f: -1, mv: false, z: 0, show: true }, mole: { k: 'mole', h: 15, x: 192, y: 262, f: 1, mv: false, z: 0, show: true }, rab: { k: 'rab', h: 17, x: 192, y: 240, f: 1, mv: false, z: 0, show: true } /* v4.80 시작 때 화면 아래로 토끼 귀가 보이던 것 → 둘 다 화면 밖에서 출발 */ }; // mole = 셰퍼드 (그림 이름표만 옛 이름)
        S.Q = [{ k: 'fade', d: 2.6 }, { k: 'wait', d: 0.5 }, { k: 'title', d: 2.6 }, { k: 'wait', d: 0.6 }, { k: 'say', i: 0, w: 'habi' }, { k: 'walk', to: [408, 256] }, { k: 'walk', to: [476, 234] }, { k: 'wait', d: 0.4 }, { k: 'say', i: 1, w: 'h' }, { k: 'wait', d: 0.5 },
          { k: 'par', a: [['rab', 194, 150], ['mole', 196, 176]] }, { k: 'do', f: () => { S.H.face = -1; } }, { k: 'par', a: [['rab', 196, 118], ['mole', 198, 148]] }, { k: 'wait', d: 0.5 },
          { k: 'say', i: 2, w: 'mole' }, { k: 'say', i: 3, w: 'mole' }, { k: 'say', i: 4, w: 'rab' }, { k: 'wait', d: 0.4 }, { k: 'say', i: 5, w: 'h' }, { k: 'wait', d: 0.3 }, { k: 'say', i: 6, w: 'mole' }, { k: 'glint', d: 0.7 }, { k: 'say', i: 7, w: 'habi', q: 1.1 },
          { k: 'flee' }, { k: 'wait', d: 1.5 }, { k: 'say', i: 8, w: 'rab' }, { k: 'chase', d: 1.8 }, { k: 'end' }]; },
      puff(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = PI + Math.random() * PI, v = 14 + Math.random() * 34; S.FX.push({ x, y, vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v * 1.1, t: 0, d: 0.6 + Math.random() * 0.7, c: cols[i % cols.length] }); } },
      tick(dt) { for (const f of S.FX) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 30 * dt; } S.FX = S.FX.filter(f => f.t < f.d); },
      upd(c, dt) { const H = S.H, N = S.N;
        if (c.k === 'par') { let all = true; c.a.forEach(([n, x, y], i) => { if (c.t < i * 0.45) { all = false; return; } if (!moveTo(N[n], x, y, 30, dt)) all = false; }); if (all) { for (const [n] of c.a) { N[n].mv = false; N[n].f = 1; } next(); } } // 쪽문으로 들어와 길 위에 위아래로 섬
        else if (c.k === 'glint') { S.glint = 1; if (c.t >= c.d) { S.glint = 0; next(); } }
        else if (c.k === 'flee') { // 하비가 먼저 마른 나무를 타고 담을 넘고, 그레이브가 달려와 뒤따름 · 토끼가 쏜 리볼버 두 발은 빈 땅을 침
          for (const [k2, tt, px2, py2] of [['s1', 0.42, 238, 117], ['s2', 0.6, 248, 114]]) if (!c[k2] && c.t >= tt) { c[k2] = true; S.shake = 0.2; sfx('shot'); const o = N.rab; S.FX.push({ flash: 1, x: o.x + 13, y: o.y - 4, t: 0, d: 0.12, vx: 0, vy: 0 }); S.FX.push({ streak: 1, x: o.x + 18, y: o.y - 4, x2: px2 - 4, y2: py2 - 3, t: 0, d: 0.09, vx: 0, vy: 0 }); this.puff(px2, py2, 30, ['#e8dcc0', '#c8b088', '#8a6a44', '#a88c5e', '#73a650']); }
          const hb = N.habi; if (c.t >= 0.25 && hb.show) { const k = Math.min(1, (c.t - 0.25) / 0.55); hb.x = 294 + k * 8; hb.y = 122 - k * 86; hb.z = Math.sin(k * PI) * 8; hb.mv = true; if (k >= 1) { hb.show = false; this.puff(302, 36, 6, ['#73a650', '#d8c8a0']); } }
          if (!c.run) { H.spd = 190; H.mv = true; H.face = 1; const dx = 560 - H.x, dy = 232 - H.y, d = Math.hypot(dx, dy), st = 190 * dt; if (d <= st) { H.x = 560; H.y = 232; c.run = c.t; } else { H.x += dx / d * st; H.y += dy / d * st; } }
          else if (H.show) { const k = Math.min(1, (c.t - c.run) / 0.55); H.x = 560 + k * 24; H.y = 232 - k * 160; H.z = Math.sin(k * PI) * 16; H.up = true; H.mv = true; if (k >= 1) { H.show = false; this.puff(292, 36, 6, ['#73a650', '#d8c8a0']); } }
          if (!H.show && !hb.show && c.t > 1.6) next(); }
        else if (c.k === 'chase') { S.black = Math.min(1, c.t / c.d); moveTo(N.mole, 192, 224, 70, dt); if (c.t > 0.35) moveTo(N.rab, 192, 224, 70, dt); if (c.t >= c.d) next(); } }, // 추격자 둘이 쪽문으로 쫓아 나감
      npc(o) { if (!o.show) return; const T = S.T, im = IM[o.k], n = o.mv ? Math.floor(T / 0.13) % 2 : Math.floor((T + 0.3 + (o.k === 'mole' ? 0.2 : o.k === 'rab' ? 0.45 : 0)) / 0.6) % 2, bt = (T + 3.3 + (o.k === 'rab' ? 1.7 : 0)) % 8.6, bl = !o.mv && (bt < 0.12 || (bt >= 4.3 && bt < 4.42)), bk = o.mv && o.up && o.k !== 'habi', fr = bk ? 4 + n : n + (bl ? 2 : 0); // 장: 앞 · 숨 · 깜빡임 · 깜빡임+숨 · 뒤 · 뒤+숨
        const cx = Math.round(o.x), cy = Math.round(o.y), z = Math.round(o.z || 0); if (!z) dsh(cx, cy + 1, 7, 2); /* v4.80 그림자가 발밑에 가려 점 하나로 보이던 것 → 넓고 아래로 */ const dx = Math.round(cx * 2 - 27) & ~1, dy = cy * 2 - o.h * 2 + 2 - z * 2;
        ctx.save(); if (!bk && (o.k === 'rab' ? o.f < 0 : o.f > 0)) { const m = dx + 25; ctx.translate(m, 0); ctx.scale(-1, 1); ctx.translate(-m, 0); } ctx.drawImage(im, fr * 25, 0, 25, o.h, dx, dy, 50, o.h * 2); ctx.restore();
        if (S.glint && o.k !== 'habi' && Math.floor(T * 10) % 2 === 0) { const bx = cx + 13, by = cy - (o.k === 'rab' ? 5 : 6); cell(bx, by, '#ffffff'); cell(bx + 1, by - 1, '#ffffff'); cell(bx - 1, by + 1, '#ffffff'); cell(bx + 1, by + 1, '#fff1b8'); cell(bx - 1, by - 1, '#fff1b8'); } }, // 총구가 번쩍임
      draw() { const A = IM.A, N = S.N, L = [{ y: A.fgB, d: () => img('fg', A.fgXY[0], A.fgXY[1]) }, { y: S.H.y / 2, d: hero }]; for (const k in N) L.push({ y: N[k].y, d: () => this.npc(N[k]) }); L.sort((a, b) => a.y - b.y); for (const o of L) o.d();
        for (const f of S.FX) { if (f.streak) { const n = Math.round((f.x2 - f.x) / 3); for (let i = 0; i < n; i++) if (i % 2 === 0) { const k = i / n; cell(Math.round(f.x + (f.x2 - f.x) * k), Math.round(f.y + (f.y2 - f.y) * k), '#fff1b8'); cell(Math.round(f.x + (f.x2 - f.x) * k) + 1, Math.round(f.y + (f.y2 - f.y) * k), '#ffd34d'); } }
          else if (f.flash) { const x = Math.round(f.x), y = Math.round(f.y); for (const [dx, dy, c] of [[0, 0, '#ffffff'], [1, 0, '#ffffff'], [2, 0, '#fff1b8'], [3, 0, '#ffd34d'], [1, -1, '#fff1b8'], [1, 1, '#fff1b8'], [2, -2, '#ffd34d'], [2, 2, '#ffd34d'], [4, 0, '#ff9a30'], [0, -1, '#ffd34d'], [0, 1, '#ffd34d']]) cell(x + dx, y + dy, c); }
          else if ((1 - f.t / f.d) > ((B4[Math.round(f.y) & 3][Math.round(f.x) & 3] + 0.5) / 16) * 0.9) { cell(Math.round(f.x), Math.round(f.y), f.c); if (f.t < f.d * 0.5) cell(Math.round(f.x) + 1, Math.round(f.y), f.c); } } },
      say: c => { if (c.w === 'h') return [Math.round(S.H.x), Math.round(S.H.y) - 38]; const o = S.N[c.w]; return [Math.round(o.x) * 2, Math.round(o.y) * 2 - o.h * 2 - 2]; } },
  };
  // 종소리 (미레아): 낮은 종의 배음을 겹쳐 2.1초마다 한 번 — 효과음 음량 설정을 따름
  function toll() { try { const AS = window.AudioSys, AC = AS && AS.ctx, bus = AS && AS.sfxBus; if (!AC || !bus) return; const t = AC.currentTime, o = AC.createGain(); o.gain.value = 0.5; o.connect(bus);
      [[0.5, 0.5, 3.2], [1, 1, 2.8], [1.19, 0.45, 2.2], [1.5, 0.3, 1.8], [2, 0.5, 1.6], [2.74, 0.25, 1.1], [3, 0.18, 0.9], [4.07, 0.1, 0.6]].forEach(([m, a, d]) => { const os = AC.createOscillator(), g2 = AC.createGain(); os.type = 'sine'; os.frequency.value = 392 * m; g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(a * 0.3, t + 0.012); g2.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(g2); g2.connect(o); os.start(t); os.stop(t + d + 0.1); }); } catch (e) { /* 소리 없음 */ } }
  // ---------------------------------------------------------------- 진행
  function next() { S.cur = S.Q.shift() || null; if (S.cur) S.cur.t = 0; }
  function start(o) { if (!G || !G.player || !SC[G.cls]) return false; o = o || {}; preload();
    S = { cls: G.cls, st: 'load', T: 0, wait: 0, white: 1, black: 0, bars: 0, shake: 0, glint: 0, Q: [], cur: null, FX: [], N: null, v: {}, H: { x: 0, y: 0, face: 1, up: false, mv: false, back: false, show: true, z: 0, spd: 76, climb: false }, onDone: o.onDone || null };
    Object.assign(G.player, { state: 'idle', moving: false, inv: 0, iframe: 0, hurtT: 0, idleT: 0 }); G.prompt = null; G.parts = []; G.fx = []; G.proj = []; G.mproj = [];
    document.body.classList.add('dayend'); try { window.AudioSys.setMood('dayOut', true); } catch (e) { /* 소리 없음 */ }
    return true; }
  const busy = () => !!S && S.st !== 'done';
  function update(dt) { if (!S) return false; G.prompt = null; const f = take('f'); for (const k in pressed) pressed[k] = false;
    if (S.st === 'load') { S.wait += dt; loadCls(S.cls); if (ready(S.cls)) { SC[S.cls].init(); S.st = 'scene'; next(); } else if (failed || S.wait > 12) parch(); return true; } // 그림을 받지 못하면 장면 없이 양피지로
    if (S.st !== 'scene') return true;
    const D = SC[S.cls], c = S.cur; S.T += dt; S.shake = Math.max(0, S.shake - dt); S.bars = Math.min(1, S.bars + dt * 2); if (D.tick) D.tick(dt); if (!c) return true; c.t += dt;
    if (c.k === 'fade') { S.white = Math.max(0, 1 - c.t / c.d); if (c.t >= c.d) next(); }
    else if (c.k === 'wait' || c.k === 'title') { if (c.t >= c.d) next(); }
    else if (c.k === 'do') { c.f(); next(); }
    else if (c.k === 'walk') { if (walk(c, dt)) next(); }
    else if (c.k === 'say') { if (c.q ? c.t > c.q : (f && c.t > 0.25)) { if (!c.q) sfx('blip', 0.9); next(); } } // 대사: F로 넘김 (달아나기 직전의 한마디만 저절로 넘어감)
    else if (c.k === 'out') { S.black = Math.min(1, c.t / c.d); if (c.hide) S.H.show = false; if (c.t >= c.d) next(); }
    else if (c.k === 'end') parch();
    else if (D.upd) D.upd(c, dt);
    return true; }
  // 후일담 양피지: 진엔딩 전기의 셋째 문단을 문장마다 한 줄씩 (한 장 · 넘김 없음) → 닫으면 전기를 기록하고 결과 화면으로
  function parch() { const cls = S.cls, C = CLASSES[cls], k = 'story.notebook.CHRONICLE_DATA.' + cls + '.endings.true.'; S.st = 'parch'; S.black = 1; S.cur = null;
    $('ovParchment').classList.add('dayend');
    showTruthParchment({ no: STR('story.dayend.day'), title: STR(k + 'title'), paras: (typeof __T === 'function' ? __T(STR(k + 'text.2')) : STR(k + 'text.2')).split(/(?<=[.!?])\s+/) /* 문단째로 옮긴 뒤 문장으로 나눔 (영어에서도 문장마다 한 줄) */, ac: '#ffe9a8', onClose: done });
    if (C) $('parchCls').textContent = `${C.name} · ${C.sub}`; }
  function done() { $('ovParchment').classList.remove('dayend'); document.body.classList.remove('dayend'); if (!S) return; const cb = S.onDone; S.st = 'done';
    if (cb) { cb(); return; } G.trueEnd = true; try { recordChronicleEnding(G.cls); } catch (e) { console.error(e); } showResult(true); } // 진엔딩 전기를 기록 (G.trueEnd 가 켜져 있으면 진엔딩 전기만 기록됨 · 저장은 결과 화면에서)
  function screen() { if (!S) return; if (S.st === 'done' && (mode !== 'result' || !G)) { S = null; return; } // 결과 화면이 닫히면 끝
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (S.st === 'load') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, VW, VH); } // 애쉬른 전투 끝의 하얀 화면이 이어짐
    else if (S.st !== 'scene' || !ready(S.cls)) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); }
    else { const D = SC[S.cls], c = S.cur, T = S.T;
      ctx.save(); if (S.shake > 0) ctx.translate(Math.floor(T * 40) % 2 ? 2 : -2, Math.floor(T * 33) % 2 ? 2 : 0); ctx.drawImage(IM.bg, 0, 0, VW, VH);
      try { D.draw(); } catch (e) { console.error(e); } ctx.restore();
      if (c && c.k === 'say') { const [tx, ty] = D.say(c); try { bubble(c, tx, ty); } catch (e) { console.error(e); } }
      if (c && c.k === 'title') title(c, D.name(), D.sub ? D.sub() : '', D.ty);
      dith('#ffffff', S.white); dith('#000000', S.black);
      const bh = Math.round(D.bar * S.bars / 2) * 2; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, bh); ctx.fillRect(0, VH - bh, VW, bh); } // 위아래 띠
    ctx.restore(); }
  function debug() { if (!G || mode !== 'play' || S) return; start({}); } // 테스트(콘솔): 지금 직업의 결말 장면부터 바로 봄
  return { preload, start, busy, update, screen, debug, state: () => S };
})();
