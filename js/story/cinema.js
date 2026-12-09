'use strict';
// 던리스: 잿빛 왕관 원정대 · js/story/cinema.js — v4.26 코드 재분류 (옛 story_ui.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 71_informant.js : v3.69 정보원 PRS-22(오목눈이) · DW-5000(햄스터) 등장 장면 (시안 _시안/정보원_PRS-22_DW-5000.html)
//  · 일반 루트: 장마다 첫 번째 보스 문 열쇠(정령의 불씨 · 기사단 인장 조각 · 전사의 엄니 · 붉은 보석)를 줍는 순간 (v3.69b 두 번째 → 첫 번째)
//  · v3.80 시선: 눈·부리(코)를 앞쪽으로 옮기고 눈을 한 줄 올려, 플레이어 쪽을 올려다봄 (시안 _시안/정보원_시선_시안01.html C안)
//  · 흐름: 근처 장애물 뒤가 바스락거림 → 둘이 튀어나와 플레이어 양옆에 내려앉음 → 속담 「밤말은 새가 듣고, / 쥐가 듣는다.」 → PRS-22 봉인 소문 → DW-5000 왕관 조각 소문
//          → PRS-22는 날아가고 DW-5000은 땅을 파고 사라짐 · 장마다 대사가 다름 · 한 판에 장마다 한 번
const INFORM = (() => {
  const PR = {"m": [".....kkkkk.....", "....kBWWWBk....", "...kBWWWWWWk...", "...kWWEWWWEk...", "...kWWWWWywk...", "..kBWWWWWWwBk..", "..kBPWWWWWPBk..", "..kBpPWWWPpBk..", ".kBkkpPPPpkk...", "kBk..kkkkk.....", "kk...kf.kf.....", ".....kk.kk....."], "p": {"k": "#0b0a0e", "W": "#f6f2ee", "w": "#d6cfd2", "B": "#57505f", "b": "#4a4452", "P": "#e9bcc0", "p": "#c4929c", "E": "#0b0a0e", "e": "#ffffff", "y": "#4a3a36", "f": "#6a5650"}, "bob": 5, "face": "W"};
  const DW = {"m": [".kk.......kk.", "knOk.....kOnk", "kNOkkkkkkkONk", ".kOOOEOOOEOk.", "kOOOOXOOOXOOk", "kWOOOOOnOOOWk", "kWWWOOONOWWWk", "kWWWWWWWWWWWk", "kOWWfWWWfWWok", "kOOWWWWWWWOok", ".kOOWWWWWOok.", "..kfkkkkkfk..", "..kk.....kk.."], "p": {"k": "#0b0a0e", "O": "#e8a35a", "o": "#c47e3c", "d": "#9a5c2a", "W": "#fbf3e6", "w": "#e2d6c4", "n": "#f0a0a8", "N": "#d07884", "E": "#0b0a0e", "e": "#ffffff", "f": "#f0b8b0", "X": "#5a3420"}, "bob": 7, "face": "O"};
  // 장마다 소문 (말주머니는 문장마다 하나)
  const LINES = {
    1: { intro: [['prs', STR('story.cinema.LINES.1.intro.0.1')], ['prs', STR('story.cinema.LINES.1.intro.1.1')], ['prs', STR('story.cinema.LINES.1.intro.2.1')], ['dw', STR('story.cinema.LINES.1.intro.3.1')], ['prs', STR('story.cinema.LINES.1.intro.4.1')], ['dw', STR('story.cinema.LINES.1.intro.5.1')]] /* 1장은 소개 사이에 속담 */, // v3.69c 1장: 처음 만나는 자리라 자기소개
      prs: [STR('story.cinema.LINES.1.prs.0'), STR('story.cinema.LINES.1.prs.1'), STR('story.cinema.LINES.1.prs.2'), STR('story.cinema.LINES.1.prs.3')], dw: [STR('story.cinema.LINES.1.dw.0'), STR('story.cinema.LINES.1.dw.1'), STR('story.cinema.LINES.1.dw.2'), STR('story.cinema.LINES.1.dw.3')] },
    2: { prs: [STR('story.cinema.LINES.2.prs.0'), STR('story.cinema.LINES.2.prs.1'), STR('story.cinema.LINES.2.prs.2'), STR('story.cinema.LINES.2.prs.3')], dw: [STR('story.cinema.LINES.2.dw.0'), STR('story.cinema.LINES.2.dw.1'), STR('story.cinema.LINES.2.dw.2')] },
    3: { prs: [STR('story.cinema.LINES.3.prs.0'), STR('story.cinema.LINES.3.prs.1'), STR('story.cinema.LINES.3.prs.2'), STR('story.cinema.LINES.3.prs.3')], dw: [STR('story.cinema.LINES.3.dw.0'), STR('story.cinema.LINES.3.dw.1'), STR('story.cinema.LINES.3.dw.2')] },
    4: { prs: [STR('story.cinema.LINES.4.prs.0'), STR('story.cinema.LINES.4.prs.1'), STR('story.cinema.LINES.4.prs.2'), STR('story.cinema.LINES.4.prs.3')], dw: [], bye: [['prs', STR('story.cinema.LINES.4.bye.0.1')], ['dw', STR('story.cinema.LINES.4.bye.1.1')]] } /* v3.80 4장: 이미 왕관을 맞춰 들어온 뒤라 왕관 소문 대신 마지막 인사 */,
  };
  let S = null;
  // v3.66 정보원이 사라진 뒤 주인공 혼잣말 (장 · 캐릭터별, 말주머니는 문장마다 하나 · 주인공은 멈춰 서서 F로 넘김)
  const AFTER = {"1": {"knight": [STR('story.cinema.AFTER.1.knight.0'), STR('story.cinema.AFTER.1.knight.1')], "ranger": [STR('story.cinema.AFTER.1.ranger.0'), STR('story.cinema.AFTER.1.ranger.1'), STR('story.cinema.AFTER.1.ranger.2')], "mage": [STR('story.cinema.AFTER.1.mage.0'), STR('story.cinema.AFTER.1.mage.1'), STR('story.cinema.AFTER.1.mage.2')], "priest": [STR('story.cinema.AFTER.1.priest.0'), STR('story.cinema.AFTER.1.priest.1'), STR('story.cinema.AFTER.1.priest.2')], "gunner": [STR('story.cinema.AFTER.1.gunner.0'), STR('story.cinema.AFTER.1.gunner.1'), STR('story.cinema.AFTER.1.gunner.2'), STR('story.cinema.AFTER.1.gunner.3')]}, "2": {"knight": [STR('story.cinema.AFTER.2.knight.0'), STR('story.cinema.AFTER.2.knight.1'), STR('story.cinema.AFTER.2.knight.2')], "ranger": [STR('story.cinema.AFTER.2.ranger.0'), STR('story.cinema.AFTER.2.ranger.1'), STR('story.cinema.AFTER.2.ranger.2')], "mage": [STR('story.cinema.AFTER.2.mage.0'), STR('story.cinema.AFTER.2.mage.1'), STR('story.cinema.AFTER.2.mage.2')], "priest": [STR('story.cinema.AFTER.2.priest.0'), STR('story.cinema.AFTER.2.priest.1')], "gunner": [STR('story.cinema.AFTER.2.gunner.0'), STR('story.cinema.AFTER.2.gunner.1')]}, "3": {"knight": [STR('story.cinema.AFTER.3.knight.0'), STR('story.cinema.AFTER.3.knight.1'), STR('story.cinema.AFTER.3.knight.2')], "ranger": [STR('story.cinema.AFTER.3.ranger.0'), STR('story.cinema.AFTER.3.ranger.1'), STR('story.cinema.AFTER.3.ranger.2')], "mage": [STR('story.cinema.AFTER.3.mage.0'), STR('story.cinema.AFTER.3.mage.1'), STR('story.cinema.AFTER.3.mage.2')], "priest": [STR('story.cinema.AFTER.3.priest.0'), STR('story.cinema.AFTER.3.priest.1')], "gunner": [STR('story.cinema.AFTER.3.gunner.0'), STR('story.cinema.AFTER.3.gunner.1')]}, "4": {"knight": [STR('story.cinema.AFTER.4.knight.0'), STR('story.cinema.AFTER.4.knight.1')], "ranger": [STR('story.cinema.AFTER.4.ranger.0'), STR('story.cinema.AFTER.4.ranger.1')], "mage": [STR('story.cinema.AFTER.4.mage.0'), STR('story.cinema.AFTER.4.mage.1')], "priest": [STR('story.cinema.AFTER.4.priest.0'), STR('story.cinema.AFTER.4.priest.1')], "gunner": [STR('story.cinema.AFTER.4.gunner.0'), STR('story.cinema.AFTER.4.gunner.1'), STR('story.cinema.AFTER.4.gunner.2')]}}; // v3.83 대사 개정 (claude/주인공_대사정리_소문_왕관조각_v3.83.md)
  function afterTalk(st) { try { const L = AFTER[st] && AFTER[st][G.cls]; if (L && L.length && G.player && !G.player.dead) TRUTH.talk(L.map(t => ['me', t])); } catch (e) { console.error(e); } }
  const sn = v => Math.round(v / 2) * 2;
  // ---------------------------------------------------------------- 그리기 (2px 칸 · 발 가운데 기준 · face: 1 오른쪽)
  function drawGuy(it, x, y, z, face, bob, blink, al) {
    const m = it.m, H = m.length, W = m[0].length, X0 = sn(x) - Math.floor(W / 2) * 2, B = sn(y - z);
    ctx.save(); if (al != null && al < 1) ctx.globalAlpha = al;
    for (let j = H - 1; j >= 0; j--) for (let i = 0; i < W; i++) { let c = m[j][i]; if (c === '.') continue;
      if (blink && c === 'E' && j + 1 < H && m[j + 1][i] === 'X') c = it.face; else if (blink && c === 'X') c = 'k'; else if (blink && c === 'E') c = it.face;
      const ii = face < 0 ? W - 1 - i : i; ctx.fillStyle = it.p[c]; ctx.fillRect(X0 + ii * 2, B - (H - j) * 2 + (j < it.bob ? bob * 2 : 0), 2, 2); }
    ctx.restore();
  }
  function shadow(x, y, w, a) { ctx.save(); ctx.fillStyle = 'rgba(4,3,8,.8)'; ctx.globalAlpha = a; for (let yy = -2; yy <= 2; yy += 2) for (let xx = -w; xx <= w; xx += 2) if (((xx + yy) / 2 & 1) === 0 && (xx / w) ** 2 + (yy / 3) ** 2 <= 1) ctx.fillRect(sn(x) + xx, sn(y) + yy, 2, 2); ctx.restore(); }
  // ---------------------------------------------------------------- 시작
  function hideSpot(R, P, used) { // 플레이어 가까운 장애물 뒤 (없으면 방 위쪽 끝)
    let best = null, bd = 1e9;
    for (const b of R.obs || []) { const bx = b.x != null ? b.x : (b.x0 + b.x1) / 2, by = b.y != null ? b.y : b.y0; if (bx == null || by == null) continue; const d = Math.hypot(bx - P.x, by - P.y);
      if (d < 70 || d > 320 || used.some(u => Math.hypot(u.x - bx, u.y - by) < 60)) continue; if (d < bd) { bd = d; best = { x: bx, y: by - (b.r || 10) - 2 }; } }
    return best || { x: clamp(P.x + (used.length ? 140 : -140), A.x0 + 30, A.x1 - 30), y: A.y0 + 14 };
  }
  function start() {
    const D = G.dun, R = D && D.cur, P = G.player; if (!R || !P) return;
    const h1 = hideSpot(R, P, []), h2 = hideSpot(R, P, [h1]);
    const side = h1.x <= h2.x ? [-1, 1] : [1, -1];
    const land = s => ({ x: clamp(P.x + s * 46, A.x0 + 24, A.x1 - 24), y: clamp(P.y + 18, A.y0 + 24, A.y1 - 10) /* v3.80 올려다보니 주인공보다 살짝 앞(아래)에 내려앉음 */ });
    S = { t: 0, ph: 'rustle', st: G.stage, a: { it: PR, h: h1, l: land(side[0]), x: h1.x, y: h1.y, z: 0, show: false }, b: { it: DW, h: h2, l: land(side[1]), x: h2.x, y: h2.y, z: 0, show: false }, parts: [] };
    TRUTH.freeze(); P.state = 'idle'; P.face = 1; sfx('blip', 1.4);
  }
  function puff(x, y, cols, n, up) { for (let i = 0; i < n; i++) S.parts.push({ x: x + rand(-8, 8), y: y - rand(0, 10), vx: rand(-50, 50), vy: -rand(20, up || 80), t: rand(0.3, 0.6), c: pick(cols), g: 240 }); }
  const LEAF = ['#6a8a4a', '#4a6a34', '#8aa060', '#5a4a36'];
  function tick(dt) {
    const s = S; s.t += dt; const t = s.t, P = G.player;
    for (const q of s.parts) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; } s.parts = s.parts.filter(q => q.t > 0);
    if (s.ph === 'rustle') { // 장애물 뒤가 바스락 (두 번)
      for (const [o, d] of [[s.a, 0], [s.b, 0.25]]) if (t > d && Math.random() < dt * 18) puff(o.h.x + rand(-10, 10), o.h.y + 4, LEAF, 1, 50);
      if (t > 0.9) { s.ph = 'pop'; s.t = 0; sfx('dodge', 1.3); P.face = Math.sign((s.a.h.x + s.b.h.x) / 2 - P.x) || P.face; if (typeof PACT !== 'undefined') PACT.play('jolt'); /* v5.08 둘이 튀어나오는 순간 주인공 「!」 움찔 */ }
    } else if (s.ph === 'pop') { // 튀어나와 포물선으로 내려앉음 (PRS-22는 날갯짓으로 조금 더 높이)
      for (const [o, d, hgt] of [[s.a, 0, 46], [s.b, 0.18, 30]]) { const k = Math.min(1, Math.max(0, (t - d) / 0.5)); if (k > 0 && !o.show) { o.show = true; puff(o.h.x, o.h.y + 2, LEAF, 8, 120); sfx('swing', o === s.a ? 1.7 : 1.4); }
        o.x = o.h.x + (o.l.x - o.h.x) * k; o.y = o.h.y + (o.l.y - o.h.y) * k; o.z = Math.sin(k * Math.PI) * hgt; if (k >= 1 && !o.landed) { o.landed = true; o.z = 0; puff(o.x, o.y, ['#8a8a8a', '#6a6a6a'], 4, 30); sfx('step', 1.2); } }
      if (t > 0.9 && !(typeof PACT !== 'undefined' && PACT.on())) { s.ph = 'talk'; s.t = 0; P.face = Math.sign((s.a.x + s.b.x) / 2 - P.x) || 1;
        const L = LINES[s.st] || LINES[1], lines = [...(L.intro || [['prs', STR('story.cinema.lines.0.x0.x1.0.1')], ['dw', STR('story.cinema.lines.0.x0.x1.1.1')]]), ...L.prs.map(x => ['prs', x]), ...L.dw.map(x => ['dw', x]), ...(L.bye || [['prs', STR('story.cinema.lines.3.x0.x1.0.1')], ['dw', STR('story.cinema.lines.3.x0.x1.1.1')]])];
        TRUTH.talk(lines, () => { if (S) { S.ph = 'exit'; S.t = 0; sfx('dodge', 1.2); } }); }
    } else if (s.ph === 'exit') { // PRS-22는 비스듬히 날아오르고, DW-5000은 땅을 파고 들어감
      const a = s.a, b = s.b, ka = Math.min(1, t / 0.8);
      a.z = ka * ka * 260; a.x = a.l.x - (a.l.x < P.x ? 1 : -1) * ka * 120; a.al = 1 - Math.max(0, (ka - 0.6) / 0.4);
      const kb = Math.min(1, t / 0.6); b.sink = kb; if (Math.random() < dt * 30 && kb < 1) puff(b.x, b.y, ['#6a5040', '#4a3828', '#8a6a4a'], 1, 60);
      if (t > 0.9) { if (dg) { dg.fillStyle = 'rgba(30,20,14,.6)'; for (let y = -2; y <= 2; y += 2) for (let x = -6; x <= 6; x += 2) if ((x / 6) ** 2 + (y / 3) ** 2 <= 1) dg.fillRect(sn(b.x) + x, sn(b.y) + y, 2, 2); } // 파고 들어간 자리
        S = null; afterTalk(s.st); }
    }
    if (S && S.ph !== 'talk') { TRUTH.freeze(); G.prompt = null; }
  }
  function ents(list) {
    if (!S) return; const now = time;
    for (const [o, k] of [[S.a, 0], [S.b, 1]]) { if (!o.show) continue; const P = G.player, face = k === 0 && S.ph === 'exit' ? (o.l.x < P.x ? -1 : 1) /* v4.15 날아갈 때는 날아가는 쪽을 봄 */ : (o.x <= P.x ? 1 : -1);
      const bob = Math.floor(now * 2 + k * 0.5) % 2, blink = ((now + k * 0.9) % 3.4) < 0.13, flap = k === 0 && o.z > 2;
      list.push({ y: o.y, d: () => { shadow(o.x, o.y, o.it === DW ? 8 : 9, 0.8 * (1 - Math.min(1, o.z / 80)) * (o.al == null ? 1 : o.al) * (1 - (o.sink || 0)));
        if (o.sink) { ctx.save(); ctx.beginPath(); ctx.rect(o.x - 40, o.y - 80, 80, 80 + 1); ctx.clip(); drawGuy(o.it, o.x, o.y + o.sink * 28, 0, face, bob, blink, 1); ctx.restore(); return; }
        drawGuy(o.it, o.x, o.y, o.z, face, flap ? Math.floor(now * 14) % 2 : bob, blink, o.al); } }); }
    for (const q of S.parts) list.push({ y: q.y + 30, d: () => { ctx.fillStyle = q.c; ctx.fillRect(sn(q.x), sn(q.y), 2, 2); } });
  }
  function spk(who) { if (!S) return null; const o = who === 'prs' ? S.a : who === 'dw' ? S.b : null; return o ? { x: o.x, y: o.y - 34 } : null; }
  // ---------------------------------------------------------------- 연결
  { const o = collectLoot; collectLoot = function (l) { const r = o.apply(this, arguments);
      try { const D = G && G.dun; if (l && l.type === 'sealkey' && D && !D.home && !D.forge && D.keys >= 1 && !D.informed) { D.informed = true; PEND = { t: 0, st: G.stage }; } /* v3.79 바로 등장 (적이 남아 있거나 방을 옮기는 중이면 그게 끝난 뒤) — 몸에 남던 이펙트는 72_cinema가 대화 중에도 흘려보냄 */ } catch (e) { console.error(e); }
      return r; }; }
  // v3.79 조각을 줍고 2.4초쯤 지나 한숨 돌린 뒤 등장 — 그동안 조작이 자유로울 때만 시간이 흐름 (방을 옮기는 중 · 다른 대화 · 살아 있는 적이 있으면 기다림)
  let PEND = null;
  const FIELD = ['combat', 'elite', 'survive', 'start']; // v3.80 전투를 끝낸 싸움터에서만 등장 — 열쇠를 줍자마자 문으로 나가면 비스트로 · 상점 · 빛의 샘 같은 곳에서 튀어나오던 문제 → 다음 싸움터를 정리한 뒤로 미룸
  { const o = update; update = function (rdt) { const r = o.apply(this, arguments);
      try { if (PEND && G && G.player && mode === 'play' && !S) { const R0 = G.dun.cur, free = R0 && FIELD.includes(R0.type) && R0.cleared && !G.dun.home && !G.dun.forge && !G.trans && !G.cine && !G.player.dead && !TRUTH.busy() && !(typeof LOADQ !== 'undefined' && LOADQ.on) && !G.enemies.some(e => !e.dead && e.type !== 'anc' && e.type !== 'dummy' && !e.ally) /* v3.80 들머리 허수아비는 빼고 */;
          if (free) { PEND.t -= rdt; if (PEND.t <= 0) { PEND = null; start(); } } }
        if (PEND && (!G || G.stage !== PEND.st)) PEND = null; /* 다른 장으로 넘어가면 취소 */ } catch (e) { console.error(e); PEND = null; }
      return r; }; }
  { const o = TRUTH.busy; TRUTH.busy = function () { if (S && S.ph !== 'talk') { if (G) G.prompt = null; return true; } return o.apply(this, arguments); }; }
  { const o = TRUTH.update; TRUTH.update = function (rdt) { if (S && S.ph !== 'talk') { tick(rdt); return; } const r = o.apply(this, arguments); if (S && S.ph === 'talk') { /* 대화 중에도 알갱이는 흩어짐 */ for (const q of S.parts) { q.t -= rdt; q.x += q.vx * rdt; q.y += q.vy * rdt; q.vy += q.g * rdt; } S.parts = S.parts.filter(q => q.t > 0); } return r; }; }
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); ents(list); }; }
  { const o = TRUTH3.spk; TRUTH3.spk = function (who) { const q = spk(who); return q || o.apply(this, arguments); }; }
  return { start, abort() { S = null; PEND = null; } /* v3.80 테스트 Shift+7 */, get on() { return !!S; } };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 72_cinema.js : v3.70 대화 시네마 모드 — 대화 · 연출 장면이 시작되면
//  · 화면 위아래에 검은 띠(레터박스, 높이 36칸=화면의 약 8%)가 0.25초 동안 들어옴 · 띠 끝은 2px 망점
//  · HUD(체력 · 스킬 칸 · 미니맵 · 알림 · 보스 막대 · 열쇠 · 조작 안내) 숨김 — 대화 글상자는 그대로
//  · 카메라는 시작할 때 한 번만 맞추고 고정 (v3.72) — 띠에 가리는 사람이 있을 때만 그만큼 옮김 · 작은 방에서도 방 끝 제한을 풀어 엠브라즈 등이 띠에 가리지 않게
//  · 말주머니가 띠에 걸리면 띠 아래로 내림
//  대상: 진엔딩 · NPC 대화(TRUTH) · 용의 유적(RUIN) · 안전 놀이터(DEN) 대화 · 연출 (다가가면 혼자 하는 인사 말주머니는 해당 없음)
const CINE = (() => {
  const BAR = 36;
  let FOC = null, focOn = false; // v3.80 화면 중앙에 둘 자리 (크루가쉬 대화 등) — 대화가 끝나면 풀림
  let k = 0, ox = 0, oy = 0, tx = 0, ty = 0, lockT = -1, lockN = 0, base = null, seen = [], pts = [], on = false;
  { const st = document.createElement('style'); st.textContent = 'body.cine #party,body.cine #phase,body.cine #bkPanel,body.cine #boss,body.cine #skills,body.cine #keyguide,body.cine #lootFeed,body.cine #gearCmp,body.cine #mute,body.cine #trQuest,body.cine #devKeys{visibility:hidden!important}'; document.head.appendChild(st); }
  const busy = () => { try { return !!((TRUTH.busy && TRUTH.busy()) || (typeof RUIN !== 'undefined' && (RUIN.talking ? RUIN.talking() : RUIN.busy())) || (typeof DEN !== 'undefined' && DEN.busy && DEN.busy())); } catch (e) { return false; } };
  const ease = v => v * v * (3 - 2 * v);
  const camOk = () => G && G.player && mode === 'play' && !G.cine && !CA.busy() && !END.busy() && !(typeof LOADQ !== 'undefined' && LOADQ.on);
  // v3.79 대화 중엔 게임 업데이트가 멈춰 막 생긴 이펙트(줍기 고리 · 불티 · 숫자)가 몸에 얼어붙은 채 남음 → 대화 중에도 꾸밈 이펙트만 계속 흘러가 사라지게
  function fadeFx(dt) {
    for (const p of G.parts) { p.t -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.vy = (p.vy || 0) + (p.g || 0) * dt; p.vx = (p.vx || 0) * 0.96; if (p.floor && p.y > p.floor && p.g > 0) p.t = 0; }
    { let j = 0; const A_ = G.parts; for (let i = 0; i < A_.length; i++) if (A_[i].t > 0) A_[j++] = A_[i]; A_.length = j; }
    for (const n of G.nums) { n.t -= dt; n.y += (n.vy == null ? -24 : n.vy) * dt; } G.nums = G.nums.filter(n => n.t > 0);
    for (const f of G.fx) { if (f.kind === 'lob') continue; f.t -= dt; if (f.grow) f.r += f.grow * dt; } G.fx = G.fx.filter(f => f.t > 0);
  }
  function tick(dt) {
    on = (camOk() && busy()) || !!(G && mode === 'play' && CA.cineOn && CA.cineOn()); // v3.85 낮의 도시 감상 대사도 컷신 화면
    if (on && G && G.parts) try { fadeFx(dt); } catch (e) { /* 이펙트 */ }
    k = Math.max(0, Math.min(1, k + (on ? 1 : -1) * dt / 0.25));
    document.body.classList.toggle('cine', on);
    if (!camOk()) { ox = oy = 0; lockT = -1; return; }
    if (!on) lockT = -1;
    if (!on && !ox && !oy) return;
    // v3.73 카메라 완전 고정 — 대화가 시작된 순간의 화면을 그대로 붙잡음 (카메라를 다시 계산하지 않음 · 화자를 따라가지 않음)
    //  · 띠에 가리는 사람이 있을 때만, 띠가 들어오는 도중(0.15초) 한 번 '컷'으로 옮기고 끝까지 그대로 · 나중에 나온 말주머니는 띠 아래로 내리기만 함
    if (on && FOC) { // v3.80 지정한 자리를 화면 한가운데로 — 부드럽게 옮겨 고정
      focOn = true; if (lockT < 0) { lockT = 0; lockN = 4; base = { x: cam.x - ox, y: cam.y - oy }; }
      tx = Math.round(FOC.x - VW / 2 - base.x); ty = Math.round(FOC.y - VH / 2 - base.y); const a = Math.min(1, dt * 7); ox += (tx - ox) * a; oy += (ty - oy) * a; if (Math.abs(tx - ox) < 0.5) ox = tx; if (Math.abs(ty - oy) < 0.5) oy = ty;
      cam.x = base.x + ox; cam.y = base.y + oy; cam.clX = false; cam.clY = false; return;
    }
    if (!on && focOn) { focOn = false; FOC = null; }
    if (on) {
      if (lockT < 0) { lockT = 0; lockN = 0; seen = []; base = { x: cam.x - ox, y: cam.y - oy }; tx = ty = 0; }
      if (lockT < 0.15 || lockN < 4) { lockT += dt; lockN++; seen.push(...pts); { const r = typeof RUIN !== 'undefined' && RUIN.talkAt && RUIN.talkAt(); if (r) seen.push(r); }
        if (lockT >= 0.15 && lockN >= 4) { const P = G.player, L = [[P.x, P.y - 24], [P.x, P.y], ...seen]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
          for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
          const fit = (lo, hi, a, b) => { const n0 = lo - a, n1 = hi - b; return n0 < 0 && n1 > 0 ? (n0 + n1) / 2 : n0 < 0 ? n0 : n1 > 0 ? n1 : 0; };
          tx = Math.round(fit(x0 - base.x, x1 - base.x, 56, VW - 56)); ty = Math.round(fit(y0 - base.y, y1 - base.y, BAR + 52, VH - BAR - 14)); ox = tx; oy = ty; } }
      cam.x = base.x + ox; cam.y = base.y + oy; if (ox || oy) { cam.clX = false; cam.clY = false; }
      return;
    }
    // 끝나면: 원래 카메라로 (옮겼던 경우만 띠가 빠지는 동안 빠르게 돌아감)
    lockT = -1; updateCamera(dt);
    const a = Math.min(1, dt * 10); ox -= ox * a; oy -= oy * a; if (Math.abs(ox) < 0.5) ox = 0; if (Math.abs(oy) < 0.5) oy = 0;
    cam.x += ox; cam.y += oy; if (ox || oy) { cam.clX = false; cam.clY = false; }
  }
  // ---------- v3.70 테스트 Shift+7: 시네마 모드가 나오는 대화 장면으로 차례대로 바로 가서 시작 (누를 때마다 다음 장면)
  const ready = () => G && G.player && !G.player.dead && mode === 'play' && !G.trans && !G.cine && G.dun && G.dun.cur && !(typeof LOADQ !== 'undefined' && LOADQ.on) && !busy();
  const feed = (t, c = '#9fd2ff') => lootFeed(t, c, 3200);
  const sub = () => !!(G.dun.home || G.dun.forge || G.dun.lab || G.dun.den);
  // n장으로 (이미 n장이고 원래 던전이면 그대로 · 유적 · 놀이터 · 실험실 같은 딴 곳에 있으면 그 장을 새로 엶)
  const toStage = n => () => { if (G.stage === n && !sub()) return; G.stage = n - 1; if (n === 4) G.altarDone = true; G.noLoad = true; nextStage(); if (mode === 'wmap') wmEnd(); if (mode === 'parchment') closeStageParchment(); };
  const here = () => () => { if (sub()) toStage(Math.max(1, G.stage))(); };
  const EV = [
    [STR('story.cinema.EV.0.0'), [here(), () => { const D = G.dun, P = G.player, k0 = D.keys; D.informed = false; D.keys = 0; collectLoot({ type: 'sealkey', x: P.x, y: P.y, life: 1 }); D.keys = Math.max(D.keys, k0); }]],
    [STR('story.cinema.EV.1.0'), [toStage(1), () => { const q = TRUTH.Q; q.met = false; q.q = 0; q.book = false; if (G.dun.cur.type !== 'lab') TRUTH.dbgLab(); }, () => { if (!TRUTH.Q.met) TRUTH.dbgKirk(); }]],
    [STR('story.cinema.EV.2.0'), [toStage(1), () => { const q = TRUTH.Q; q.met = true; q.q = 1; q.book = false; if (G.dun.cur.type !== 'lab') TRUTH.dbgLab(); }, () => TRUTH.dbgJournal()]],
    [STR('story.cinema.EV.3.0'), [here(), () => RUIN.debugEnter(), () => RUIN.dbgHead(), () => RUIN.dbgTalk()]],
    [STR('story.cinema.EV.4.0'), [here(), () => DEN.debugEnter(), () => DEN.dbgTalk(0)]],
    [STR('story.cinema.EV.5.0'), [here(), () => DEN.debugEnter(), () => DEN.dbgTalk(1)]],
    [STR('story.cinema.EV.6.0'), [here(), () => { if (G.dun.cur.type !== 'rest') debugToRest(); }, () => { if (G.dun.cur.type === 'rest' && G.dun.cur.bis) BISTRO.act({ who: 'cookie' }); else feed(STR('story.cinema.top.1'), '#9a8f8a'); }]],
    [STR('story.cinema.EV.7.0'), [here(), () => { if (G.dun.cur.type !== 'rest') debugToRest(); }, () => { if (G.dun.cur.type === 'rest' && G.dun.cur.bis) BISTRO.act({ who: 'kuo' }); else feed(STR('story.cinema.top.2'), '#9a8f8a'); }]],
    [STR('story.cinema.EV.8.0'), [() => { if (!TRUTH3.inArena()) TRUTH3.debugAnc(); }, { until: () => TRUTH3.inArena() }, () => TRUTH3.dbgFinale()]],
    [STR('story.cinema.EV.9.0'), [toStage(3), () => { TRUTH3.T3.freed = true; debugToBoss(); }, { until: () => G.enemies.some(e => e.kind === 'krugash' && e.kg && e.kg.ph === 'wait' && e.kg.t > 0.7) }, () => { const b = G.enemies.find(e => e.kind === 'krugash'); Object.assign(G.player, { x: b.x, y: b.y + 60 }); TRUTH.act({ a: 'c3kg' }); }]], // v3.76 말을 걸어야 시작
  ];
  let evI = -1, Q = null; // Q: { steps, i, wait }
  function skipTalk() { // v3.80 진행 중인 대화 · 연출을 모두 끊음 (테스트 전용)
    const f = [() => TRUTH.abort(), () => INFORM.abort(), () => RUIN.abortTalk(), () => DEN.abort(), () => { if (G.cine) { G.cine = null; if (typeof setHudDim === 'function') setHudDim(false); } }];
    for (const x of f) try { x(); } catch (e) { /* 없는 모듈 */ }
    if (G && G.player) { G.player.state = 'idle'; G.prompt = null; } Q = null;
  }
  function dbg(dt) {
    if (typeof DEV !== 'undefined' && DEV && !DEVK.has('sd7')) DEVK.set('sd7', '대화 장면(시네마 모드)으로 차례대로 가기');
    if (typeof DEV !== 'undefined' && DEV && pressed['sd7'] === 'shift' && G && mode === 'play') { pressed['sd7'] = false;
      if (busy() || G.cine) skipTalk(); // v3.80 대화 중에 눌러도 지금 대화를 끊고 바로 다음 장면으로
      if (G.trans) { feed(STR('story.cinema.dbg.1'), '#9a8f8a'); }
      else { evI = (evI + 1) % EV.length; Q = { steps: EV[evI][1], i: 0, wait: 0, lim: 12 }; feed(STR('story.cinema.dbg.2', evI + 1, EV.length, EV[evI][0])); sfx('blip'); } }
    if (!Q) return;
    Q.lim -= dt; if (Q.lim < 0) { Q = null; return; } // 12초 안에 못 가면 포기
    if (Q.wait > 0) { Q.wait -= dt; return; }
    if (!ready()) return;
    const st = Q.steps[Q.i];
    if (st.until) { if (!st.until()) return; } else st(); // { until }: 될 때까지 기다리는 단계
    Q.i++; Q.wait = 0.35; if (Q.i >= Q.steps.length) Q = null;
  }
  { const o = update; update = function (dt) { const r = o.apply(this, arguments); try { tick(dt); dbg(dt); } catch (e) { console.error(e); } return r; }; }
  // 말주머니: 지난 화면의 자리를 카메라 초점으로 · 띠에 걸리면 띠 아래로
  { const o = flushBubbles; flushBubbles = function () {
      if (on) pts = BUBBLES.filter(b => b[3] >= 0).map(b => [b[1], b[2] - 15]).slice(0, 4); else pts = [];
      if (k > 0) { const h = BAR * ease(k); for (const b of BUBBLES) { const top = b[2] - 30 - CAMY; if (top < h + 4) b[2] += h + 4 - top; const bot = b[2] - CAMY; if (bot > VH - h - 4) b[2] -= bot - (VH - h - 4); } }
      return o.apply(this, arguments); }; }
  { const o = drawMinimap; drawMinimap = function () { if (k > 0.01) return; return o.apply(this, arguments); }; }
  { const o = render; render = function () { const r = o.apply(this, arguments);
      if (k > 0 && !(typeof LOADQ !== 'undefined' && LOADQ.on)) { const h = Math.round(BAR * ease(k) / 2) * 2; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, VW, h); ctx.fillRect(0, VH - h, VW, h);
        if (h > 0) for (let x = 0; x < VW; x += 4) { ctx.fillRect(x, h, 2, 2); ctx.fillRect(x + 2, VH - h - 2, 2, 2); } // 띠 끝 망점 한 줄
        ctx.restore(); }
      return r; }; }
  return { focus(x, y) { FOC = { x, y }; }, get on() { return on; }, get k() { return k; }, get dbgT() { return [tx, ty, ox, oy, lockT, seen.length]; } };
})();

;


'use strict';

// 잿빛 왕관 원정대 — 73_baldor_free.js : v3.80 발도르 해방 컷신
//  · 진엔딩 루트(이번 판에 2장 「저주의 주문」을 읽음)에서 발도르를 쓰러뜨리면: 그 자리에 멈춤 → 컷신(대화) 「…드디어, 해방이군.」 / 「고맙네. 낯선 이여.」 → 원래 사망 장면
//  · 주문 「해가 뜨지 않는 한, 너는 눕지 못하리라」와 이어짐 · 대사는 다가가지 않아도 바로 나옴
const BALFREE = (() => {
  const LINES = [['bal', STR('story.cinema.LINES.0.1')], ['bal', STR('story.cinema.LINES.1.1')]];
  const isBal = e => e && e.type === 'boss' && !e.kind && G && G.stage === 2;
  const on = () => !!(G && G.truthRun && G.truthRun.t2);
  let B = null;
  function hold(e) { try { cancelTele(e); } catch (x) { /* 없음 */ } e.steps = null; e.dash = null; e.air = null; e.z = 0; e.state = 'recover'; e.t = 99; e.hold = true; e.vx = 0; e.vy = 0; }
  { const o = killEnemy; killEnemy = function (e, silent) {
      if (isBal(e) && !e.dead && !e.balPass && on()) { if (!e.balD) { e.balD = { t: 0 }; e.hp = 1; hold(e); B = e;
          G.tele = G.tele.filter(t => t.owner !== e); G.eproj = []; G.mproj = []; G.hazards = []; G.vortex = null; /* 칠흑의 장막도 걷힘 */ sfx('growl', 0.5); addShake(4); } return; }
      return o.apply(this, arguments); }; }
  { const o = damageEnemy; damageEnemy = function (e) { if (e && e.balD) return; return o.apply(this, arguments); }; }
  { const o = update; update = function (dt) { const r = o.apply(this, arguments);
      try { if (B && G && !B.dead && mode === 'play') { const D = B.balD; hold(B); D.t += dt;
          if (D.t >= 0.6 && !D.talk) { D.talk = true; const e = B, P = G.player; try { CINE.focus(Math.round((e.x + P.x) / 2), Math.round((e.y - 34 + P.y - 12) / 2)); } catch (x) { /* 시네마 없음 */ } /* 발도르와 주인공 사이를 화면 한가운데로 */ TRUTH.talk(LINES, () => { e.balPass = true; B = null; killEnemy(e); }); } }
        if (B && (!G || B.dead)) B = null; } catch (x) { console.error(x); B = null; }
      return r; }; }
  { const o = TRUTH3.spk; TRUTH3.spk = function (who) { if (who === 'bal' && B) return { x: B.x, y: B.y - (B.tall || 64) - 26 }; return o.apply(this, arguments); }; }
  return { get on() { return !!B; } };
})();

;
