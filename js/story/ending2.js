'use strict';
// 던리스: 잿빛 왕관 원정대 · js/story/ending2.js — v4.26 코드 재분류 (옛 ending_v2.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// v4.17 엔딩 다시 짬 — 왕관 연출 없이 「전투를 끝내고 하루가 끝나는」 흐름 · 처치 순간부터 컷신(위아래 띠)
//  ① 처치 → 잿빛 왕이 무릎 꿇듯 무너지고(그로기 자세) 들고 있던 왕홀이 그 자리에서 바닥으로 툭 떨어짐(보석 불씨만 남음)
//  ② 주인공이 왕 앞까지 걸어가 각자의 질문을 던짐(F) → 왕은 「……」 → 침묵에 반응하는 한 마디
//  ③ 왕이 발끝부터 재로 굳음 → 칸칸이 바스러져 재가 피어오르고 발치에 재 더미 (바닥의 보상은 저절로 챙김)
//  ④ 방이 어두워지고 왕홀 보석 둘레만 남음 → 보석이 두어 번 깜빡이고 꺼짐(암전)
//  ⑤ 시작 장소에서 잠든 채 깨어남 · 같은 대사 → 「장소 이름?」 → 결과
//  2회차부터 왕좌 방 가운데엔 꺼진 왕홀만 바닥에 누워 있음 · 마지막 방엔 보상 상자를 떨어뜨리지 않음
(() => {
  const SAY = { // [묻기…, 침묵 뒤]
    knight: [[STR('story.ending2.SAY.knight.0.0'), STR('story.ending2.SAY.knight.0.1'), STR('story.ending2.SAY.knight.0.2')], STR('story.ending2.SAY.knight.1')],
    ranger: [[STR('story.ending2.SAY.ranger.0.0'), STR('story.ending2.SAY.ranger.0.1'), STR('story.ending2.SAY.ranger.0.2')], STR('story.ending2.SAY.ranger.1')],
    mage: [[STR('story.ending2.SAY.mage.0.0'), STR('story.ending2.SAY.mage.0.1'), STR('story.ending2.SAY.mage.0.2')], STR('story.ending2.SAY.mage.1')],
    priest: [[STR('story.ending2.SAY.priest.0.0'), STR('story.ending2.SAY.priest.0.1'), STR('story.ending2.SAY.priest.0.2')], STR('story.ending2.SAY.priest.1')],
    gunner: [[STR('story.ending2.SAY.gunner.0.0'), STR('story.ending2.SAY.gunner.0.1')], STR('story.ending2.SAY.gunner.1')] };
  const ASH = [[46, 43, 40], [74, 70, 64], [110, 106, 98], [148, 142, 132], [184, 178, 166], [207, 201, 189]];
  const OX = 120, OY = 200, ES = () => G && G.endS, here = () => { const s = ES(); return s && G.dun && G.dun.cur === s.R ? s : null; };
  const stepT = (t, fps) => Math.floor(t * fps) / fps, clampV = (v, a, b) => Math.max(a, Math.min(b, v));
  function snapKing(b) { // 왕홀 없이 그 순간 자세 그대로 캔버스에
    const [c, g] = mkCanvas(240, 240); g.setTransform(1, 0, 0, 1, OX - b.x, OY - b.y);
    const m = ctx, np = G.parts.length, keep = { flash: b.flash, shardGlow: b.shardGlow, trail: b.trail, rings: G.akRings, sw: b.sw };
    b.flash = 0; b.shardGlow = null; b.trail = []; G.akRings = []; b._noBlade = true; b.sw = null;
    ctx = g; try { drawAshKing(b, 0, 1); } catch (e) { console.error(e); } finally { ctx = m; G.parts.length = Math.min(G.parts.length, np); Object.assign(b, { flash: keep.flash, shardGlow: keep.shardGlow, trail: keep.trail, sw: keep.sw }); G.akRings = keep.rings; }
    return c;
  }
  function stoneOf(src) {
    const [c, g] = mkCanvas(src.width, src.height); g.drawImage(src, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i], gg = d[i + 1], bb = d[i + 2]; if (r < 16 && gg < 16 && bb < 18) continue;
      const mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb), sat = mx ? (mx - mn) / mx : 0; let L = (0.3 * r + 0.59 * gg + 0.11 * bb) / 255; if (sat > 0.4 && mx > 90) L = 0.42;
      const k = L < 0.08 ? 0 : L < 0.16 ? 1 : L < 0.3 ? 2 : L < 0.45 ? 3 : L < 0.62 ? 4 : 5; d[i] = ASH[k][0]; d[i + 1] = ASH[k][1]; d[i + 2] = ASH[k][2]; }
    g.putImageData(id, 0, 0); return c;
  }
  function rows(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let top = c.height, bot = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 200) { top = Math.min(top, y); bot = Math.max(bot, y); } return [top, bot]; }
  function cellsOf(c) { // 굳은 몸의 2px 칸 + 바스러지는 차례 (위쪽이 조금 먼저, 나머진 흩뿌림)
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, L = [], [top, bot] = rows(c);
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) { const i = (y * c.width + x) * 4; if (d[i + 3] < 200) continue;
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = h - Math.floor(h); L.push([x, y, `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, 0.55 * r + 0.45 * (1 - (y - top) / Math.max(1, bot - top))]); }
    return L;
  }
  let OFF = null; const offBlade = () => { if (OFF) return OFF; const b = BLADES.akScepter; OFF = Object.assign({}, b, { pal: Object.assign({}, b.pal, { D: '#4a4540', E: '#6a645c', F: '#2e2a26' }), rot: {} }); return OFF; };

  // ---- 시간표: 무너짐(처치 뒤 s.t) → 걸어감 → 대화 → (대화가 끝난 뒤 q.t) 굳음 · 바스러짐 · 어둠 · 깨어남
  const KN = { fall: 0.5, drop: [0.35, 0.6], wob: 0.8, walk: 1.5 };
  const SQ = { petrify: [0.2, 1.2], crumble: [1.6, 3.6], dark: [2.2, 5.8], blink: [5.8, 6.7], out: 6.8, meadow: 7.4, reveal: [7.8, 8.8], wake: 10.0, bubble: 10.2, title: [11.8, 14.0], fade: [14.2, 15.0], end: 15.0 };

  END.onBossDefeat = function (b) {
    if (!b || b.kind !== 'ashking' || G.stage < lastStage()) return false;
    const F = b.face < 0 ? -1 : 1, kp = Object.assign({}, b, { dead: false, state: 'grogi', grogiT: 99, _gD: 0, sw: null, trail: [], flash: 0, shardGlow: null, bladeAng: Math.PI / 2, _armA: Math.PI / 2, _noBlade: true, roarUntil: 0, lean: 0 });
    const hx = b.x + 16 * F + Math.cos(b._armA != null ? b._armA : Math.PI / 2) * 7, hy = b.y + 2 - 14 + Math.sin(b._armA != null ? b._armA : Math.PI / 2) * 7;
    const lie = Math.cos(b.bladeAng) >= 0 ? -0.06 : Math.PI + 0.06; // 머리가 기울어 있던 쪽으로 눕힘
    G.endS = { R: G.dun.cur, t0: time, ph: 'kneel', pt: 0, kp, F, king: { x: b.x, y: b.y }, sc: { x0: hx, y0: hy, a0: b.bladeAng, y1: b.y + 6, a1: lie }, seq: null };
    return true;
  };
  function scPos(s, t) { // 왕홀: 들고 있던 자리에서 툭 떨어져 바닥에 눕고 한 번 튐 (t = 처치 뒤)
    const c = s.sc; if (t < KN.drop[0]) return [c.x0, c.y0, c.a0];
    if (t < KN.drop[1]) { const k = clampV(stepT(t - KN.drop[0], 20) / (KN.drop[1] - KN.drop[0]), 0, 1); return [c.x0, c.y0 + (c.y1 - c.y0) * k * k, c.a0 + angDiff(c.a1, c.a0) * k]; }
    if (t < KN.wob) { const k = (t - KN.drop[1]) / (KN.wob - KN.drop[1]); return [c.x0, c.y1 - Math.round(Math.sin(k * Math.PI) * 3) * 2, c.a1]; }
    return [c.x0, c.y1, c.a1];
  }
  const gemAt = p => [p[0] + Math.cos(p[2]) * 44, p[1] + Math.sin(p[2]) * 44];
  function gemLevel(s) { const q = s.seq; if (!q) return 1; const t = q.t;
    if (t < SQ.dark[0]) return 1; if (t < SQ.blink[0]) return 1 - 0.45 * (t - SQ.dark[0]) / (SQ.dark[1] - SQ.dark[0]);
    if (t < SQ.out) { const k = Math.floor((t - SQ.blink[0]) / 0.15); return [0.55, 0.1, 0.5, 0.05, 0.35, 0, 0.2][Math.min(6, k)]; }
    return 0; }
  // v4.19 시작 장소에서 깨어날 때는 처음 원정을 떠날 때와 같은 모습 — 이번 밤의 무기 · 유물 · 빛 · 각인 · 각성 · 이펙트를 모두 걷어 냄
  //  · 결과 화면(획득 장비 · 기록)은 원래 상태로 계산해야 하므로, 깨어나는 장면 동안만 바꿔 두었다가 결과 화면 직전에 되돌림
  function freshLook(s) {
    const keep = Object.assign({}, G), eq = eqOf(G.cls), wid = eq.weapon;
    const st = makeItem(G.cls, { slot: 'weapon', grade: 'common', wk: 0, noCurse: true }); st.cls = G.cls; st._wakeTmp = true; SAVE.inv.push(st); eq.weapon = st.id; // 커먼 기본 무기
    G.relics = []; G.buffs = []; G.pal = { r: 0, b: 0, g: 0 }; try { engReset(); } catch (e) { /* 각인 */ }
    G.stats = calcStats(G.buffs);
    const P0 = G.player; G.player = makePlayer(); G.player.x = P0.x; G.player.y = P0.y; try { chapterArmor(); } catch (e) { /* 방패 */ }
    G.fx = []; G.parts = []; G.proj = []; G.mproj = []; G.eproj = []; G.nums = []; G.tele = []; if (G.ais) G.ais = [];
    const changed = Object.keys(keep).filter(k => keep[k] !== G[k] && !['fx', 'parts', 'proj', 'mproj', 'eproj', 'nums', 'tele', 'ais', 'stage', 'ash', 'endS', 'dun'].includes(k));
    s.look = { keep, changed, wid, tmp: st.id };
  }
  function restoreLook(s) { const L = s.look; if (!L) return; s.look = null;
    const eq = eqOf(G.cls); eq.weapon = L.wid; SAVE.inv = SAVE.inv.filter(it => it.id !== L.tmp);
    for (const k of L.changed) G[k] = L.keep[k]; }
  const active = () => { const s = ES(); return !!(s && !(s.seq && s.seq.t >= SQ.meadow)); }; // 띠가 있는 컷신 구간
  // 주인공 · 왕 말주머니 자리
  { const o = TRUTH3.spk; TRUTH3.spk = function (who) { const s = ES(); if (who === 'ak' && s) return { x: s.king.x, y: s.king.y - 58 }; return o.apply(this, arguments); }; }
  function tick(dt) { // 컷신 구간 (CINE가 이펙트를 흘려 줌)
    const s = ES(), P = G.player; s.pt += dt; const t = time - s.t0;
    P.inv = 0; P.iframe = 0; P.hurtT = 0; if (typeof slowmo !== 'undefined' && slowmo > 0) slowmo = Math.max(0, slowmo - dt); if (typeof cslow !== 'undefined' && cslow > 0) cslow = Math.max(0, cslow - dt); // v4.22 컷신 동안엔 게임 업데이트가 멈춰 처치 직전 무적 깜빡임 · 처치 슬로모션의 푸른 화면 덮개가 그대로 남던 문제
    s.kp.grogiT = 99 - Math.min(t, 5); // 그로기 자세: 0.4초에 걸쳐 무너지고 숨을 고름
    if (!s.lootT && t >= 0.6) { s.lootT = true; for (const l of G.loot.slice()) if (l.type !== 'gear') { try { collectLoot(l); } catch (e) { console.error(e); } G.loot.splice(G.loot.indexOf(l), 1); } } // 바닥에 떨어진 보상(빛 조각 등)은 저절로 챙김
    if (!s.dropFx && t >= KN.drop[1]) { s.dropFx = true; sfx('block', 0.6); dust(s.sc.x0, s.sc.y1, 6); }
    try { CINE.focus(Math.round((s.king.x + P.x) / 2), Math.round((s.king.y - 30 + P.y - 12) / 2)); } catch (e) { /* 시네마 */ }
    if (s.ph === 'kneel' && t >= KN.walk) { s.ph = 'walk'; const side = P.x >= s.king.x ? 1 : -1; s.to = { x: clamp(s.king.x + side * 66, A.x0 + 20, A.x1 - 20), y: s.king.y + 4 }; }
    if (s.ph === 'walk') { const dx = s.to.x - P.x, dy = s.to.y - P.y, d = Math.hypot(dx, dy);
      if (d > 3) { const sp = 46; P.x += dx / d * Math.min(d, sp * dt); P.y += dy / d * Math.min(d, sp * dt); P.moving = true; P.ang = Math.atan2(dy, dx); P.face = dx < -2 ? -1 : dx > 2 ? 1 : P.face; P.walk = (P.walk || 0) + dt * 6; P.state = 'idle'; }
      else { P.moving = false; P.face = s.king.x < P.x ? -1 : 1; s.ph = 'talk'; const L = SAY[G.cls] || SAY.knight;
        TRUTH.talk([...L[0].map(x => ['me', x]), ['ak', '……'], ['me', L[1]]], () => { s.ph = 'end'; s.seq = { t: 0, ev: {} }; s.king.N = snapKing(s.kp); s.king.S = stoneOf(s.king.N); [s.king.top, s.king.bot] = rows(s.king.N); s.king.cells = cellsOf(s.king.S);
        }); } }
    if (s.seq) seqTick(s, dt);
  }
  function seqTick(s, dt) {
    const q = s.seq, t0 = q.t, t = q.t += dt, hit = (k, at) => { if (!q.ev[k] && t >= at) { q.ev[k] = true; return true; } return false; };
    for (const k in pressed) pressed[k] = false; G.prompt = null;
    if (hit('stone', SQ.petrify[0])) sfx('block', 0.5);
    if (hit('wind', SQ.crumble[0])) sfx('whoosh', 0.6);
    if (t >= SQ.crumble[0] && t < SQ.crumble[1] + 0.1 && G.dun.cur === s.R) { const k = s.king, u0 = clampV((t0 - SQ.crumble[0]) / (SQ.crumble[1] - SQ.crumble[0]), 0, 1), u1 = clampV((t - SQ.crumble[0]) / (SQ.crumble[1] - SQ.crumble[0]), 0, 1);
      for (const [x, y, c, th] of k.cells) if (th >= 1 - u1 && th < 1 - u0 && Math.random() < 0.45) G.parts.push({ x: k.x - OX + x + 1, y: k.y - OY + y + 1, vx: rand(-6, 14), vy: -rand(12, 34), t: rand(0.7, 1.4), c: Math.random() < 0.12 ? '#f03a26' : c, g: -6 }); }
    [0, 1, 2].forEach(i => { if (hit('bk' + i, SQ.blink[0] + i * 0.3)) sfx('blip', 0.5); });
    if (hit('out', SQ.out)) sfx('block', 0.5);
    if (hit('meadow', SQ.meadow)) { s.endStage = G.stage; G.stage = 1; G.ash = []; freshLook(s); HOME.place(G.cls, true); setHudDim(true); if (typeof LOADQ !== 'undefined' && LOADQ.run) LOADQ.run([], { loops: 1 }); /* v4.19 시작 장소로 되감길 때 로딩 화면(다시 뜨는 초승달) — 도는 동안 엔딩 흐름은 멈춰 있다가 이어짐 */ }
    if (hit('wake', SQ.wake)) { G.player.idleT = 0; sfx('blip'); }
    if (hit('bubble', SQ.bubble)) sayPlayer(HOME.line(G.cls), 1.5);
    if (t >= SQ.end && t0 < SQ.end) { G.stage = s.endStage || 4; G.endS = null; restoreLook(s); setHudDim(false); showResult(true); }
  }
  { const o = TRUTH.busy; TRUTH.busy = function () { if (G && active()) { G.prompt = null; return true; } return o.apply(this, arguments); }; }
  { const o = TRUTH.update; TRUTH.update = function (rdt) { if (G && active()) { const r = o.apply(this, arguments); tick(rdt); return r; } return o.apply(this, arguments); }; }
  END.interact = () => null; END.start = () => {};
  END.busy = () => { const s = ES(); return !!(s && s.seq && s.seq.t >= SQ.meadow); }; // 시작 장소부터는 예전처럼 END가 흘림
  END.update = function (dt) { const s = ES(); if (s && s.seq) seqTick(s, dt); };
  END.ents = function (list) {
    const R = G.dun && G.dun.cur;
    if (R && R.remains) list.push({ y: CY + 16, d: () => drawBlade(offBlade(), CX - 20, CY + 14, -0.06, 1, false) }); // 2회차: 바닥에 누운 꺼진 왕홀만
    const s = here(); if (!s || (s.seq && s.seq.t >= SQ.meadow)) return;
    const t = time - s.t0, k = s.king, q = s.seq;
    list.push({ y: k.y, d: () => {
      if (!q) { drawAshKing(s.kp, 0, 1); return; } // 무너진 채 숨을 고름 (재가 흘러내림)
      const x0 = snap2(k.x - OX), y0 = snap2(k.y - OY), uc = q.t >= SQ.crumble[0] ? clampV((q.t - SQ.crumble[0]) / (SQ.crumble[1] - SQ.crumble[0]), 0, 1) : 0;
      if (uc > 0) { const pile = Math.round(uc * 5), px = snap2(k.x), py = snap2(k.y + 2);
        for (let r = 0; r < pile; r++) { const w = (pile - r) * 6 + 6; ctx.fillStyle = r === pile - 1 ? '#8a837a' : r % 2 ? '#5e5a54' : '#6e6960'; ctx.fillRect(px - w / 2, py - r * 2 - 2, w, 2); }
        for (const [x, y, c, th] of k.cells) if (th < 1 - uc) { ctx.fillStyle = c; ctx.fillRect(x0 + x, y0 + y, 2, 2); }
        return; }
      const u = clampV(stepT(q.t - SQ.petrify[0], 12) / (SQ.petrify[1] - SQ.petrify[0]), 0, 1), cut = OY + 4 - Math.round(u * (OY + 4 - k.top) / 2) * 2;
      if (cut > 0) ctx.drawImage(k.N, 0, 0, 240, cut, x0, y0, 240, cut);
      ctx.drawImage(k.S, 0, cut, 240, 240 - cut, x0, y0 + cut, 240, 240 - cut);
    } });
    const p = scPos(s, t), lv = gemLevel(s);
    list.push({ y: p[1] + 1, d: () => drawBlade(lv > 0.25 ? BLADES.akScepter : offBlade(), p[0], p[1], p[2], 1, false) });
  };
  END.top = () => {};
  END.lights = function (list) {
    const R = G.dun && G.dun.cur; if (R && R.remains) list.push({ x: CX, y: CY, r: 40, a: 0.2 });
    const s = here(); if (!s || (s.seq && s.seq.t >= SQ.meadow)) return;
    const p = scPos(s, time - s.t0), [gx, gy] = gemAt(p), lv = gemLevel(s); if (lv > 0) list.push({ x: gx, y: gy, r: 30 + 40 * lv, a: 0.8 * lv, c: '255,120,50', ca: 0.25 * lv });
  };
  END.screen = function () { // 화면 좌표: 어둠 · 보석 둘레 → 암전 → 시작 장소 · 제목 · 암전
    const s = ES(); if (!s || !s.seq) return; const t = s.seq.t, steps = (a, b, n = 4) => Math.min(n, Math.floor((t - a) / ((b - a) / n)) + 1);
    if (t >= SQ.dark[0] && t < SQ.meadow) {
      const dk = t >= SQ.out ? 1 : Math.min(1, steps(SQ.dark[0], SQ.dark[1], 6) / 6) * 0.94, p = scPos(s, time - s.t0), [gx, gy] = gemAt(p), lv = gemLevel(s);
      const sx = (gx - cam.x), sy = (gy - cam.y), rr = Math.round((14 + 46 * lv) / 2) * 2;
      ctx.save(); ctx.fillStyle = `rgba(4,3,6,${dk})`;
      for (let y = 0; y < VH; y += 2) { const dy = y - sy; if (lv <= 0 || Math.abs(dy) >= rr) { ctx.fillRect(0, y, VW, 2); continue; } const hw = Math.round(Math.sqrt(rr * rr - dy * dy) / 2) * 2; ctx.fillRect(0, y, Math.max(0, sx - hw), 2); ctx.fillRect(sx + hw, y, VW - sx - hw, 2);
        ctx.fillStyle = `rgba(4,3,6,${dk * 0.55})`; ctx.fillRect(sx - hw, y, hw * 2, 2); ctx.fillStyle = `rgba(4,3,6,${dk})`; }
      ctx.restore();
    }
    let bk = 0; if (t >= SQ.meadow && t < SQ.reveal[1]) bk = t < SQ.reveal[0] ? 4 : 4 - steps(SQ.reveal[0], SQ.reveal[1]);
    if (bk > 0) { ctx.fillStyle = `rgba(4,3,6,${bk / 4})`; ctx.fillRect(0, 0, VW, VH); }
    if (t >= SQ.title[0] && t < SQ.title[1]) HOME.drawTitle(HOME.name(G.cls) + '?', t - SQ.title[0], SQ.title[1] - t < 0.2);
    if (t >= SQ.fade[0]) { ctx.fillStyle = `rgba(0,0,0,${steps(SQ.fade[0], SQ.fade[1]) / 4})`; ctx.fillRect(0, 0, VW, VH); }
  };
})();

