'use strict';
// 던리스: 잿빛 왕관 원정대 · js/gear/weapon_skills.js — v4.26 코드 재분류 (옛 combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 09_skills.js : 무기 기술(기사·마법사), 무기 보관 패시브, 빛의 각인, 색 되찾기

  // ================================================================ v2.03 기사 무기 기술
  // ================================================================ v2.22 무기 보관 패시브 — 장착하지 않고 무기 칸에 들고 있으면 붙는 약한 효과 (문서: 무기_보관패시브_초안)
  // f: 계열(같은 계열은 가장 높은 하나만) · v: 수치 · p: 발동 확률 · d: 지속(초)
  const PAS_T = {
    knight: { 0: { f: 'atkP', v: 2 }, 11: { f: 'atkP', v: 3 }, 12: { f: 'critDmg', v: 4 }, 13: { f: 'spd', v: 2 }, 1: { f: 'stun', p: 0.05, d: 0.3 }, 2: { f: 'slow', p: 0.06, d: 0.8 }, 3: { f: 'reach3', v: 0.1 }, 4: { f: 'grogi', v: 0.08 }, 5: { f: 'spinKb', v: 0.15 }, 6: { f: 'bleed', p: 0.05 }, 7: { f: 'wallWave', v: 1 }, 8: { f: 'crumb', p: 0.01 }, 9: { f: 'kcd', v: 0.08 }, 10: { f: 'exec', v: 0.08 } },
    ranger: { 0: { f: 'crit', v: 1 }, 11: { f: 'atkP', v: 3 }, 12: { f: 'crit', v: 1 }, 13: { f: 'spd', v: 2 }, 1: { f: 'bleed3', p: 0.06 }, 2: { f: 'bone', p: 0.08 }, 3: { f: 'reach3', v: 0.1 }, 4: { f: 'deflectAtk', p: 0.05 }, 5: { f: 'bind', p: 0.05, d: 0.5 }, 6: { f: 'kcd', v: 0.06 }, 7: { f: 'slow', p: 0.05, d: 0.6 }, 8: { f: 'focus4', v: 0.1 }, 9: { f: 'pdInvis', v: 0.5 }, 10: { f: 'cat', p: 0.03 } },
    mage: { 0: { f: 'cdr', v: 2 }, 11: { f: 'atkP', v: 3 }, 12: { f: 'cdr', v: 2 }, 13: { f: 'critDmg', v: 4 }, 1: { f: 'burnPool', p: 0.05 }, 2: { f: 'fish', p: 0.01 }, 3: { f: 'bounce', p: 0.08 }, 4: { f: 'blink', v: 0.08 }, 5: { f: 'wisp', p: 0.03 }, 6: { f: 'zap', p: 0.04 }, 7: { f: 'soup', v: 1 }, 8: { f: 'mirror', p: 0.08 }, 9: { f: 'meteor', v: 0.1 }, 10: { f: 'gauge', v: 8 } },
    priest: { 0: { f: 'gauge', v: 3 }, 11: { f: 'atkP', v: 3 }, 12: { f: 'crit', v: 1 }, 13: { f: 'cdr', v: 2 }, 1: { f: 'parry', v: 0.04 }, 2: { f: 'deflect', p: 0.05 }, 3: { f: 'undead', v: 0.08 }, 4: { f: 'carrot', p: 0.01 }, 5: { f: 'wave3', v: 0.15 }, 6: { f: 'reliq', v: 1 }, 7: { f: 'lowAtk', v: 0.1 }, 8: { f: 'mochi', p: 0.04, d: 0.6 }, 9: { f: 'healShield', v: 0.5 }, 10: { f: 'miracle', v: 0.5 } },
    gunner: { 0: { f: 'reload', v: 0.03 }, 11: { f: 'atkP', v: 3 }, 12: { f: 'critDmg', v: 4 }, 13: { f: 'spd', v: 2 }, 1: { f: 'close', v: 0.06 }, 2: { f: 'stagger', p: 0.04, d: 0.3 }, 3: { f: 'gbounce', p: 0.06 }, 4: { f: 'still', v: 0.05 }, 5: { f: 'ammo', v: 1 }, 6: { f: 'boom', p: 0.04 }, 7: { f: 'spikes', p: 0.04 }, 8: { f: 'burn', p: 0.05 }, 9: { f: 'grogiDmg', v: 0.1 }, 10: { f: 'lastShot', v: 0.15 } },
  };

  // 보관 중인 무기의 패시브 (계열마다 가장 높은 하나)
  function pasCalc(cls) {
    const out = {}; if (!G || cls !== G.cls) return out; const T = PAS_T[cls] || {};
    for (const it of wOwned(cls)) { if (it.wk == null || it.grade === 'rby' || isEq(cls, it)) continue; const p = T[it.wk]; if (!p) continue;
      const o = out[p.f]; if (!o || (p.v || 0) > (o.v || 0) || (p.p || 0) > (o.p || 0)) out[p.f] = p; }
    return out;
  }

  const pasO = f => (G && G.stats && G.stats.pas && G.stats.pas[f]) || null;

  const pasV = f => { const o = pasO(f); return o ? o.v || 0 : 0; };

  const pasRoll = f => { const o = pasO(f); return !!o && Math.random() < (o.p || 0); };

  const pasOnce = k => { const D = G.pasOnce = G.pasOnce || {}, key = k + G.stage; if (D[key]) return false; D[key] = 1; return true; };
 // 챕터당 1회
  const pasCap = (k, n) => { const D = G.pasCnt = G.pasCnt || {}, key = k + G.stage; if ((D[key] || 0) >= n) return false; D[key] = (D[key] || 0) + 1; return true; };

  function pasDmgMul(e, o) { // 피해 배율 (조건부)
    const P = G.player; let m = 1;
    if (pasO('exec') && e.hp < e.maxHp * 0.3) m *= 1 + pasV('exec');
    if (pasO('lowAtk') && P.hp <= 2) m *= 1 + pasV('lowAtk');
    if (pasO('undead') && (G.stage === 2 || G.stage === 4)) m *= 1 + pasV('undead');
    if (pasO('close') && dist(P, e) < 60) m *= 1 + pasV('close');
    if (pasO('still') && (P.stillT || 0) > 0.3) m *= 1 + pasV('still');
    if (pasO('grogiDmg') && e.grogiT > 0) m *= 1 + pasV('grogiDmg');
    { const u = uncK(); if (u && !o.dot) { // v2.30 언커먼
      if (u === 'ranger13' && o.basic && P.stiletT > time) { m *= 1.2; P.stiletT = 0; }
      else if (u === 'mage13' && dist(P, e) > 150) m *= 1.1;
      else if (u === 'priest11' && o.basic && P.combo === 2) m *= 1.1;
      else if (u === 'gunner11' && (isElite(e) || e.type === 'boss')) m *= 1.08; } }
    if (pasO('focus4') && !o.dot) { if (e.pasFoc) { m *= 1 + pasV('focus4'); e.pasFoc = false; e.pasN = 0; } else if ((e.pasN = (e.pasN || 0) + 1) >= 4) e.pasFoc = true; }
    return m;
  }

  function pasOnHit(e, o, crit) { // 일반 타격 (연계 피해 제외)
    if (e.dead) return; const P = G.player, c2 = P.state === 'attack' && P.combo === 2;
    if (pasRoll('stun')) applySt(e, 'stun', pasO('stun').d);
    if (pasRoll('stagger')) applySt(e, 'stun', pasO('stagger').d);
    if (pasRoll('slow')) applySt(e, 'slow', pasO('slow').d, 0.6);
    if (pasRoll('mochi')) applySt(e, 'slow', pasO('mochi').d, 0.6);
    if (pasRoll('bleed') || (c2 && pasRoll('bleed3'))) { if (!(e.bleedT > 0)) gxSpurt(e, 6, o.ang == null ? 0 : o.ang); e.bleedT = Math.max(e.bleedT || 0, 1.5); if (!(e.bleedTick > 0)) e.bleedTick = 0.5; }
    if (crit && pasRoll('bind')) applySt(e, 'bind', pasO('bind').d);
    if (pasRoll('zap')) { const T = nearFoes(e.x, e.y, 110, e).sort((a, b) => dist(a, e) - dist(b, e))[0]; if (T) { damageEnemy(T, 0.4, { proc: true, ang: angTo(e, T), gauge: 1 }); G.fx.push({ kind: 'ring', x: T.x, y: T.y - 10, r: 4, grow: 90, t: 0.18, max: 0.18, c: '#bfe2ff' }); sfx('bolt', 1.3); } }
    if (pasRoll('burn')) addBurn(e, 2, 0.2);
    { const u = uncK(); // v2.30 언커먼
      if (u === 'ranger12' && crit && Math.random() < 0.15) { if (!(e.bleedT > 0)) gxSpurt(e, 5, o.ang == null ? 0 : o.ang); e.bleedT = Math.max(e.bleedT || 0, 1.2); if (!(e.bleedTick > 0)) e.bleedTick = 0.5; }
      if (u === 'priest12' && Math.random() < 0.08) applySt(e, 'stun', 0.4); }
  }

  function pasOnKill(e) {
    if (isDummy(e)) return;
    { const u = uncK(), P = G.player; if (u === 'knight12') { G.gold += 1; } if (u === 'ranger11' && Math.random() < 0.1 && !ultBusy(P)) P.gauge = Math.min(100, (P.gauge || 0) + 5); } // v2.30 언커먼
    if (pasRoll('crumb')) dropFood('crumb', e.x, e.y, false);
    if (pasRoll('carrot')) dropFood('carrot', e.x, e.y, false);
    { const cat = pasRoll('bone') ? false : pasRoll('cat') ? true : null; if (cat != null) { const T = nearFoes(e.x, e.y, 180, e).sort((a, b) => dist(a, e) - dist(b, e))[0]; if (T) (G.wproj = G.wproj || []).push({ k: cat ? 'cat' : 'bone', x: e.x, y: e.y - 10, tgt: T, t: 1.2 }); } }
    if (pasRoll('wisp')) { (G.wproj = G.wproj || []).push({ k: 'wisp', x: e.x, y: e.y - 10, t: 3, cd: 0 }); sfx('grogi', 1.4); }
    if (pasRoll('boom')) gunBlast(e.x, e.y, 40, 0.8, '#ffb060');
    if (pasRoll('spikes')) (G.wproj = G.wproj || []).push({ k: 'puffx', x: e.x, y: e.y - 10, t: 0.35 });
  }

  function pasOnClear() { // 방을 비웠을 때
    if (!G || !G.player) return; const P = G.player;
    if (pasRoll('fish')) dropFood('fish', P.x + rand(-20, 20), P.y + 16, false);
    if (pasO('soup') && P.hp <= 1 && pasOnce('soup')) { healHalves(1); lootFeed(STR('gear.weapon_skills.pasOnClear.1'), '#ffd08a'); }
  }

  function pasDeflect(dt) { // 정면 투사체 되받아침 (사제 프라이팬: 언제나 · 암살자 철부채: 공격 중)
    const P = G.player; if (!P || P.dead) return;
    const f = pasO('deflect') ? 'deflect' : pasO('deflectAtk') && (P.state === 'attack' || P.state === 'skill') ? 'deflectAtk' : null; if (!f) return;
    for (const pr of G.eproj) { if (pr.friend || pr.pasChk) continue; const d = Math.hypot(pr.x - P.x, pr.y - (P.y - 8)); if (d > 30) continue; pr.pasChk = true;
      if (Math.random() < pasO(f).p) { const a = Math.atan2(pr.y - P.y, pr.x - P.x); pr.friend = true; pr.ang = a; pr.sp = Math.max(pr.sp || 200, 240); pr.t = 2; pr.home = 0; pr.hist = []; sfx('block', 0.8); G.nums.push({ x: pr.x, y: pr.y - 18, v: '팅!', t: 0.5, c: '#ffd34d', s: 1 }); } }
  }

  function weaponOnHit(e, o, crit) {
    const sk = wSkill(); if (!sk || e.dead) return; const P = G.player, c2 = P.state === 'attack' && P.combo === 2;
    // ---- 암살자
    if (sk === 'claw' && c2) { if (!(e.bleedT > 0)) gxSpurt(e, 8, o.ang == null ? 0 : o.ang); e.bleedT = 3; if (!(e.bleedTick > 0)) e.bleedTick = 0.5; for (let k = -1; k <= 1; k++) G.fx.push({ kind: 'spark', x: e.x + k * 4, y: e.y - 14 + k * 3, ang: (o.ang || 0) + 0.6, len: 14, sp: 60, t: 0.18, max: 0.18, c: '#ff8090' }); }
    if (sk === 'mackerel' && o.basic) sfx('hit', 1.8);
    if (sk === 'needle' && crit) applySt(e, 'bind', 1);
    if (sk === 'yarn' && o.basic) { applySt(e, 'slow', 1.2, 0.65); e.yarn = (e.yarn || 0) + 1; if (e.yarn >= 3) { e.yarn = 0; for (const q of nearFoes(e.x, e.y, 76)) applySt(q, 'slow', 1.6, 0.5); for (let i = 0; i < 10; i++) { const a = rand(0, TAU); G.parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 90, vy: Math.sin(a) * 60, t: 0.35, c: pick(['#e85a7a', '#ff9ab0', '#ffd0dc']), g: 0 }); } } }
    if (sk === 'moons' && o.basic && P.state === 'attack') { const S = e.st = e.st || {}; if (P.combo === 0 || P.combo === 2) S.moonS = true; if (P.combo === 1 || P.combo === 2) S.moonD = true; S.moonT = 4;
      if (S.moonS && S.moonD) { S.moonS = S.moonD = false; sfx('bolt', 0.8); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 12, r: 6, grow: 200, t: 0.4, max: 0.4, c: '#e8eef8' }); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 12, r: 4, grow: 150, t: 0.35, max: 0.35, c: '#9a7ae8' }); for (const q of nearFoes(e.x, e.y, 56)) damageEnemy(q, 0.35, { proc: true, grogi: 6, ang: angTo(e, q), gauge: 1 }) /* v4.06 쌍둥이 달 폭발 140% → 35% */; } }
    if (sk === 'mochi' && c2) { applySt(e, 'slow', 2.2, 0.45); e.st = e.st || {}; e.st.mochiU = time + (e.st.slowT || 0); for (let i = 0; i < 6; i++) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(4, 14), vx: rand(-30, 30), vy: rand(-50, -10), t: rand(0.2, 0.4), c: pick(['#f8f0f4', '#f0a0b8']), g: 160 }); }
    if (sk === 'cleaver' && c2) { applySt(e, 'stun', 0.6); dust(e.x, e.y, 8); }
    if (sk === 'tuna' && o.basic) applySt(e, 'slow', 1.5, 0.55);
    if (sk === 'bell' && o.basic) { if (e.grogiMax) e.grogi += (o.grogi || 0) * 0.3; if (!P.bellDone) { P.bellDone = true; sfx('grogi', 0.7); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 14, r: 6, grow: 220, t: 0.4, max: 0.4, c: '#e8c070' }); for (const q of nearFoes(e.x, e.y, 60, e)) if (q.grogiMax) q.grogi += 3; } }
    if (sk === 'fang' && o.basic) { if (!(e.bleedT > 0)) gxSpurt(e, 8, (o.ang == null ? -Math.PI / 2 : o.ang) - 0.4); e.bleedT = 3; if (!(e.bleedTick > 0)) e.bleedTick = 0.5; }
    if (sk === 'bread' && o.basic) { G.breadN = (G.breadN || 0) + 1; if (G.breadN % 60 === 0) { G.breadBrk = 3; sfx('crunch', 0.8); for (let i = 0; i < 12; i++) G.parts.push({ x: P.x + rand(-8, 8), y: P.y - 14, vx: rand(-90, 90), vy: rand(-120, -40), t: 0.5, c: pick(['#e8b060', '#c8803a', '#fff0c0']), g: 300 }); } if (!isDummy(e) && Math.random() < 0.04) dropFood('crumb', e.x, e.y, true); }
  }

  const BREADH = [];

  function breadHalf(k) { // v2.18 바게트 반 토막 두 개 (손잡이 쪽 / 끝 쪽)
    if (BREADH[k]) return BREADH[k]; const T = weaponTex('knight'), m = Math.floor(T.w / 2);
    const cells = T.cells.map(r => k ? r.slice(m) : r.slice(0, m)), w = cells[0].length;
    const out = { cells, w, h: T.h, px: k ? 1 : T.px, py: T.py, pal: T.pal, rot: {} }; let reach = 0; cells.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') reach = Math.max(reach, Math.hypot(x - out.px, y - out.py)); })); out.reach = Math.round(reach * 2);
    return BREADH[k] = out;
  }

  function weaponSwingEnd() { // 3타가 끝나는 순간
    const sk = wSkill(); if (!sk) return; const P = G.player, fx = P.x + Math.cos(P.atkAng) * 40, fy = P.y + Math.sin(P.atkAng) * 30;
    if (sk === 'fan') fireWave(P.atkAng);
    if (sk === 'sickle' && !(G.wproj || []).some(w => w.k === 'sickle')) { (G.wproj = G.wproj || []).push({ k: 'sickle', x: P.x, y: P.y - 8, ang: P.atkAng, out: true, d: 0, hit: new Set() }); sfx('whoosh', 1.3); }
    if (sk === 'tuna') { sfx('crunch', 1.5); for (const e of nearFoes(P.x, P.y, 84)) { damageEnemy(e, 0.5, { proc: true, ang: angTo(P, e), gauge: 1 }); applySt(e, 'slow', 2, 0.5); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; G.parts.push({ x: P.x + Math.cos(a) * 10, y: P.y - 8 + Math.sin(a) * 6, vx: Math.cos(a) * rand(140, 220), vy: Math.sin(a) * rand(90, 150), t: rand(0.25, 0.4), c: pick(['#cfefff', '#7ac0e8', '#ffffff']), g: 0 }); } }
    if (sk === 'exec') { (G.pfire = G.pfire || []).push({ x: fx, y: fy, t: 3.5, tick: 0 }); gxIgnite(fx, fy); }
    if (sk === 'cleaver') { hitCrack(fx, fy + 8, 1, 30); dust(fx, fy, 14); sfx('blast', 0.6); G.fx.push({ kind: 'ring', x: fx, y: fy, r: 4, grow: 160, t: 0.25, max: 0.25, c: '#d8d0c0' }); } // v2.18 내려찍은 자리 금
  }

  function weaponChargeEnd() { // 돌진이 끝나는 순간
    const sk = wSkill(), P = G.player;
    if (sk === 'gate') { sfx('blast', 0.8); dust(P.x, P.y, 20); G.fx.push({ kind: 'ring', x: P.x, y: P.y - 4, r: 8, grow: 260, t: 0.4, max: 0.4, c: '#c8a070' }); for (const e of nearFoes(P.x, P.y, 76)) damageEnemy(e, 1.0, { proc: true, grogi: 10, kb: 260, ang: angTo(P, e), heavy: true, gauge: 2 }); }
    if (sk === 'sun' && P.sunPath && P.sunPath.length) { G.sunB = G.sunB || []; P.sunPath.forEach((q, i) => { if (i % 3 === 0) G.sunB.push({ x: q.x, y: q.y, d: 0.3 + i * 0.03 }); }); P.sunPath = []; }
  }

  function weaponOnKill(e) {
    if (hasRelic('emberheart') && !isDummy(e) && (e.type === 'boss' || isElite(e) || isSemi(e))) { healHalves(1); gxIgnite(e.x, e.y); for (const q of nearFoes(e.x, e.y, 60, e)) damageEnemy(q, 0.6, { proc: true, ang: angTo(e, q), gauge: 1 }); } // v2.07 유물 잿불 심장
    const sk0 = wSkill();
    if (sk0 === 'match' && e.burnT > 0) for (const q of nearFoes(e.x, e.y, 64, e)) { addBurn(q, 3, 0.35); sparks(q.x, q.y - 10, angTo(e, q), '#ff8a2a', 3); } // v2.14 화승총 불 번짐
    if (sk0 === 'undertaker' && !isDummy(e) && (e.type === 'boss' || isElite(e) || isSemi(e))) { (G.wproj = G.wproj || []).push({ k: 'coffin', x: e.x, y: e.y, ang: P0().ang, t: 1.6, hit: new Set([e]) }); sfx('crunch', 0.5); } // 큰 적은 관이 되어 굴러감
    if (sk0 === 'spear' && P0().miracleT > 0 && !isDummy(e)) { P0().miracleT = Math.min(P0().miracleT + 0.5, 5); } // v2.15 기적 연장
    if (sk0 === 'carrot' && !isDummy(e) && Math.random() < 0.04) dropFood('carrot', e.x, e.y, true);
    if (sk0 === 'mochi' && e.st && time < (e.st.mochiU || 0)) { sfx('crunch', 1.6); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 8, r: 6, grow: 180, t: 0.3, max: 0.3, c: '#f8f0f4' }); for (let i = 0; i < 10; i++) { const a = rand(0, TAU); G.parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 120, vy: Math.sin(a) * 80 - 30, t: 0.35, c: pick(['#f8f0f4', '#f0a0b8']), g: 200 }); } for (const q of nearFoes(e.x, e.y, 64, e)) { applySt(q, 'slow', 2, 0.45); q.st = q.st || {}; q.st.mochiU = time + (q.st.slowT || 0); } } // v2.15 떡 터짐
    if (sk0 === 'skull' && !isDummy(e) && Math.random() < 0.2) { (G.wproj = G.wproj || []).push({ k: 'wisp', x: e.x, y: e.y - 10, t: 5, cd: 0 }); sfx('grogi', 1.4); } // v2.08 해골 망령 (5초 아군)
    if ((sk0 === 'mackerel' || sk0 === 'nine') && !isDummy(e)) { const T = nearFoes(e.x, e.y, sk0 === 'nine' ? 200 : 170, e).sort((a, b) => dist(a, e) - dist(b, e))[0]; if (T) (G.wproj = G.wproj || []).push({ k: sk0 === 'nine' ? 'cat' : 'bone', x: e.x, y: e.y - 10, tgt: T, t: 1.2 }); }
    if (wSkill() === 'fang' && e.bleedT > 0) { sfx('crunch', 0.8); for (let i = 0; i < 12; i++) { const a = rand(0, TAU); G.parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * rand(80, 170), vy: Math.sin(a) * rand(60, 120) - 40, t: rand(0.3, 0.5), c: pick(['#ece2c8', '#bfb294', '#ffffff']), g: 260 }); }
      for (const q of nearFoes(e.x, e.y, 64, e)) damageEnemy(q, 0.6, { proc: true, ang: angTo(e, q), gauge: 1 }); }
  }

  // ================================================================ v2.08 마법사 무기 기술
  const zoneSlow = (e, k) => { if (e.dead || e.type === 'boss' && k < 0.7) k = 0.7; e.st = e.st || {}; e.st.slowT = Math.max(e.st.slowT || 0, 0.3); e.st.slowK = Math.min(e.st.slowK || 1, k); };
 // 장판 둔화 (저항 누적 없이 머무는 동안만)
  function mageBoltEnd(pr, e) {
    const sk = wSkill(); if (sk !== 'candle' && pasRoll('burnPool')) (G.pfire = G.pfire || []).push({ x: pr.x, y: pr.y + 8, t: 1.2, tick: 0 }); // v2.22 보관 패시브
    if (!sk) return; const P = G.player;
    if (sk === 'candle') (G.pfire = G.pfire || []).push({ x: pr.x, y: pr.y + 8, t: 1.6, tick: 0 }); // 촛농: 작은 화상 장판
    if (!e || e.dead) return;
    if (sk === 'rod') { const big = e.type === 'boss' || isElite(e) || isSemi(e) || isDummy(e);
      if (!big) { const a = angTo(e, P), d = Math.min(70, dist(e, P) * 0.45); e.x += Math.cos(a) * d; e.y += Math.sin(a) * d * 0.8; solveObs(e, e.r); applySt(e, 'stun', 0.3); }
      if (!isDummy(e) && Math.random() < 0.04) dropFood('fish', e.x, e.y, true); }
    if (sk === 'lrod') { P.lrodN = (P.lrodN || 0) + 1; if (P.lrodN % 3 === 0) { chainBolt(e); damageEnemy(e, 0.6, { proc: true, grogi: 4, ang: -Math.PI / 2, gauge: 1 }); G.fx.push({ kind: 'skybeam', x: e.x, y: e.y, w: 10, c: '160,210,255', t: 0.25, max: 0.25 }); sfx('boltBig', 1.3); } }
  }

  function skMax(k) { // v2.09: 장비로 늘어나는 기술 사용 횟수 (K: 특수기술, D: 점멸)
    const st = G.stats || { fx: new Set() };
    if (k === 'K') return 1; // v3.21 별의 서약 대검의 돌진 2회 충전은 우클릭 「별의 서약」으로 바뀜
    return 2;
  }

  function castSoup() { // 국자: 화염구 대신 끓는 수프 웅덩이 (적 화상·둔화, 내가 밟으면 조금 회복)
    const P = G.player; let tx = P.x + Math.cos(P.ang) * 120, ty = P.y + Math.sin(P.ang) * 90;
    if (mouse.active > 0) { tx = mouse.x + cam.x; ty = mouse.y + cam.y; const d = Math.hypot(tx - P.x, ty - P.y); if (d > 160) { tx = P.x + (tx - P.x) / d * 160; ty = P.y + (ty - P.y) / d * 160; } }
    tx = clamp(tx, A.x0 + 20, A.x1 - 20); ty = clamp(ty, A.y0 + 20, A.y1 - 20);
    (G.soup = G.soup || []).push({ x: tx, y: ty, t: 4.5, tick: 0 });
    for (let i = 0; i < 16; i++) { const a = rand(0, TAU), sp = rand(40, 120); G.parts.push({ x: tx, y: ty - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - 40, t: rand(0.3, 0.5), c: pick(['#e8903a', '#c05a1a', '#7ab040']), g: 200 }); }
    P.state = 'rattack'; P.t = 0.08; P.fired = true; P.blade = P.ang; sfx('crunch', 0.7);
  }

  function timeStop() { // 모래시계 지팡이: 3초 시간 정지 (보스는 둔화), 풀릴 때 모은 피해가 터짐
    const P = G.player; P.gauge = 0; G.tstopT = 3; sfx('awaken'); flashT = 0.15; flashColor = '#d8f0ff';
    banner(STR('gear.weapon_skills.timeStop.1'), STR('gear.weapon_skills.timeStop.2'));
    for (const e of G.enemies) { if (e.dead || isDummy(e) && false) continue; e.st = e.st || {}; if (e.type === 'boss') { e.st.slowT = Math.max(e.st.slowT || 0, 3); e.st.slowK = Math.min(e.st.slowK || 1, 0.35); } else { e.st.stunT = Math.max(e.st.stunT || 0, 3); e.st.tsT = 3; e.st.bank = 0; } }
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 10, grow: 600, t: 0.6, max: 0.6, c: '#d8f0ff' });
  }

  function kusariHook() { // v2.05 그림자 사슬낫: 작은 적은 끌어오고, 큰 적에게는 내가 끌려간다
    const P = G.player; let best = null, bd = 1e9;
    for (const e of G.enemies) { if (e.dead || e.type === 'flag') continue; const d = dist(P, e); if (d < 230 && Math.abs(angDiff(angTo(P, e), P.ang)) < 0.8 && d < bd) { bd = d; best = e; } }
    P.iframe = Math.max(P.iframe, 0.3); sfx('bolt', 0.6);
    const tx = best ? best.x : P.x + Math.cos(P.ang) * 160, ty = best ? best.y : P.y + Math.sin(P.ang) * 160;
    G.fx.push({ kind: 'streak', x0: P.x, y0: P.y - 10, x1: tx, y1: ty - 10, t: 0.25, max: 0.25, c: '110,90,170' });
    if (!best) return;
    const big = best.type === 'boss' || isElite(best) || isSemi(best) || isDummy(best);
    if (big) { const a = angTo(best, P); P.x = best.x + Math.cos(a) * (best.r + 16); P.y = best.y + Math.sin(a) * (best.r + 16) * 0.8; solveObs(P, P.r); smoke(P.x, P.y, 12); P.face = Math.cos(angTo(P, best)) > 0 ? 1 : -1; damageEnemy(best, 1.4, { grogi: 10, ang: angTo(P, best), heavy: true, gauge: 5 }); applySt(best, 'stun', 0.4); }
    else { const a = angTo(P, best); best.x = P.x + Math.cos(a) * (P.r + best.r + 10); best.y = P.y + Math.sin(a) * (P.r + best.r + 10) * 0.8; solveObs(best, best.r); best.vx = best.vy = 0; smoke(best.x, best.y, 8); damageEnemy(best, 1.2, { grogi: 8, ang: a, heavy: true, gauge: 5 }); applySt(best, 'stun', 0.8); }
  }

  const P0 = () => G.player;

  const FOOD_MSG = { crumb: STR('gear.weapon_skills.FOOD_MSG.crumb'), fish: STR('gear.weapon_skills.FOOD_MSG.fish'), carrot: STR('gear.weapon_skills.FOOD_MSG.carrot') };

  function dropFood(k, x, y, eq) { // v2.51 음식 드랍 한도 통일: 장착 효과 챕터당 3개 + 소지 효과 챕터당 1개 (따로 셈)
    const D = G.foodDrop = G.foodDrop || {}, key = k + (eq ? 'E' : 'P') + G.stage; if ((D[key] || 0) >= (eq ? 3 : 1)) return false;
    D[key] = (D[key] || 0) + 1; spawnLoot(k, x, y); lootFeed(FOOD_MSG[k], LOOT[k].c); sfx('coin', 1.3); return true; }

  function dropCapped(k, e, msg) { const D = G.pDrop = G.pDrop || {}, key = k + G.stage; if ((D[key] || 0) >= 3) return; D[key] = (D[key] || 0) + 1; spawnLoot(k, e.x, e.y); lootFeed(msg, LOOT[k].c); }

  function censerIn() { if (wSkill() !== 'censer' || !G.smoke) return false; const P = G.player; return G.smoke.some(c => ((P.x - c.x) / 40) ** 2 + ((P.y - c.y) / 18) ** 2 < 1); }

  function priestSwing(i) { // 평타를 시작할 때 (사제 무기)
    const sk = wSkill(), P = G.player; if (G.cls !== 'priest') return;
    if (sk === 'censer') { G.smoke = (G.smoke || []).filter(c => c.t > 0.5); if (G.smoke.length >= 3) G.smoke.shift(); G.smoke.push({ x: P.x + Math.cos(P.ang) * 10, y: P.y + Math.sin(P.ang) * 6, t: i === 2 ? 4 : 2.5 }); }
    if (sk === 'water') { // 부채꼴 성수
      const f0 = Math.cos(P.ang) >= 0 ? 1 : -1; for (let k = 0; k < 10; k++) { const a = P.ang + rand(-0.5, 0.5), sp = rand(150, 230); G.parts.push({ x: P.x + f0 * 40, y: P.y - 22, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, t: rand(0.25, 0.4), c: pick(['#9fe8ff', '#ffffff', '#5ab8e8']), g: 260 }); }
      for (const e of nearFoes(P.x, P.y, 84)) { if (Math.abs(angDiff(angTo(P, e), P.ang)) < 0.55) damageEnemy(e, 0.25, { proc: true, ang: angTo(P, e), gauge: 0.5 }); }
    }
  }

  function priestTick(dt) {
    const P = G.player, sk = wSkill();
    if (G.breadBrk > 0) { G.breadBrk -= dt; /* v4.15 바게트 복구 알림 삭제 */ }
    if (sk === 'chain' && P.state === 'attack' && P.combo === 2 && !P.crackDone && P.t > SWING_CH[2].wind + SWING_CH[2].swing * 0.9 && P.chainL) { P.crackDone = true; const T = P.chainL[P.chainL.length - 1]; sparks(T.x, T.y, P.atkAng, '#eef2f6', 6); sfx('block', 1.4); }
    if (G.harp) updateHarp(dt); // v2.19 작살: 뻗었다가 감겨 돌아옴
    if (G.cls === 'gunner') { const mv = P.moving || P.state === 'dodge'; P.stillT = mv ? 0 : (P.stillT || 0) + dt; if (sk === 'longrifle' && P.stillT > 0.5 && Math.random() < dt * (P.stillT > 1.5 ? 10 : 4)) { const m = muzzle(); G.parts.push({ x: m.x + rand(-3, 3), y: m.y + rand(-3, 3), vx: 0, vy: -20, t: 0.25, c: P.stillT > 1.5 ? '#ff6a2a' : '#ffd080', g: 0, glow: true }); } }
    if (G.smoke && G.smoke.length) { for (const c of G.smoke) { c.t -= dt; c.y -= dt * 2; } G.smoke = G.smoke.filter(c => c.t > 0); }
    pasDeflect(dt); // v2.22 보관 패시브
    if (G.cls !== 'priest' || P.dead) return;
    if (sk === 'pan' && P.state === 'attack' && P.combo === 2 && P.t < 0.45) for (const pr of G.eproj) { // 3타 「팡!」 되받아치기
      if (pr.friend) continue; const d = Math.hypot(pr.x - P.x, pr.y - P.y), a = Math.atan2(pr.y - P.y, pr.x - P.x);
      if (d < 54 && Math.abs(angDiff(a, P.atkAng)) < 1.1) { pr.friend = true; pr.ang = a; pr.sp = Math.max(pr.sp, 260) * 1.2; pr.t = 2; pr.home = 0; pr.hist = []; sfx('block', 0.7); G.nums.push({ x: pr.x, y: pr.y - 22, v: '팡!', t: 0.5, c: '#ffd34d', s: 1 }); G.fx.push({ kind: 'ring', x: pr.x, y: pr.y - 10, r: 4, grow: 140, t: 0.25, max: 0.25, c: '#ffd34d' }); }
    }
    if (sk === 'whip') { // v3.22 고해의 채찍: 우클릭은 「참회의 난타」(45_prs.js) — 예전 짧게/길게 누르기 효과는 없앰
      if (P.state === 'attack' && !P.crackDone && P.lashTip) { const st = SWING_PW[P.combo]; if (P.t > st.wind + st.swing * 0.9) { P.crackDone = true; sparks(P.lashTip.x, P.lashTip.y, P.atkAng, '#fff0d0', 5); G.fx.push({ kind: 'ring', x: P.lashTip.x, y: P.lashTip.y, r: 2, grow: 80, t: 0.15, max: 0.15, c: '#fff0d0' }); sfx('block', 1.6); } }
    }
    if (P.penT > 0) P.penT -= dt;
    if (sk === 'spear' && P.miracleT > 0) { P.spearCd = (P.spearCd || 0) - dt; if (P.spearCd <= 0) { P.spearCd = 0.22; // 성창 비
      const T = nearFoes(P.x, P.y, 230); const e = T.length ? T[Math.floor(Math.random() * T.length)] : null; const x = e ? e.x : P.x + rand(-140, 140), y = e ? e.y : P.y + rand(-80, 80);
      G.fx.push({ kind: 'skybeam', x, y, w: 8, c: '255,240,190', t: 0.3, max: 0.3 }); G.fx.push({ kind: 'ring', x, y, r: 4, grow: 120, t: 0.25, max: 0.25, c: '#fffbe6' }); sfx('bolt', 1.5);
      if (e) damageEnemy(e, 0.7, { proc: true, ang: -Math.PI / 2, grogi: 4, gauge: 0 }); } }
  }

  function weaponTick(dt) {
    const P = G.player;
    priestTick(dt);
    { const wt = weaponTex(G.cls); warmRot(wt && SAVE.skin === 'ash' && skinOpen() ? ashBlade(wt) : wt); } // v2.19 처음 휘두를 때 끊기지 않게 회전 그림 미리 만들기
    if (P && P.stealthT > 0) P.stealthT -= dt;
    if (P && P.counterT > 0) P.counterT -= dt;
    if (P && P.surgeT > 0) { P.surgeT -= dt; if (Math.random() < dt * 14) { const a = rand(0, TAU); G.parts.push({ x: P.x + Math.cos(a) * 10, y: P.y - 4 - rand(0, 18), vx: -Math.sin(a) * 30, vy: -rand(10, 30), t: 0.35, c: pick(['#9fd2ff', '#c890ff', '#e4f2ff']), g: 0, glow: true }); } } // v2.24 마나 격류 표시
    // 시간 정지 해제 → 모은 피해
    if (G.tstopT > 0) { G.tstopT -= dt; if (G.tstopT <= 0) { sfx('blast', 1.2); flashT = 0.12; flashColor = '#fff0d0'; for (const e of G.enemies) if (!e.dead && e.st && e.st.bank > 0) { const b = e.st.bank; e.st.bank = 0; e.st.tsT = 0; damageEnemy(e, b / Math.max(1, G.stats.atk), { proc: true, bank: true, heavy: true, grogi: 10, ang: angTo(P, e), gauge: 0 }); G.fx.push({ kind: 'ring', x: e.x, y: e.y - 12, r: 6, grow: 180, t: 0.35, max: 0.35, c: '#ffd080' }); } } }
    // 먼지 구름(빗자루) · 수프 웅덩이(국자) · 작은 운석(잿빛 별)
    if (G.dustC && G.dustC.length) { for (const c of G.dustC) { c.t -= dt; for (const e of nearFoes(c.x, c.y, 24)) zoneSlow(e, 0.5); } G.dustC = G.dustC.filter(c => c.t > 0); }
    if (G.soup && G.soup.length) { for (const q of G.soup) { q.t -= dt; q.tick -= dt; const tick = q.tick <= 0; if (tick) q.tick = 0.5;
        for (const e of nearFoes(q.x, q.y, 36)) { if (tick) addBurn(e, 1.1, 0.3); e.st = e.st || {}; e.st.hsT = 0.3; e.st.hsK = e.type === 'boss' ? 0.8 : 0.6; } // v2.10 화상 · v2.11 아이콘 없이 살짝 느려짐
        if (P && !P.dead && Math.hypot(P.x - q.x, (P.y - q.y) * 1.3) < 34) healPct(0.012 * dt); }
      G.soup = G.soup.filter(q => q.t > 0); }
    if (G.mmet && G.mmet.length) for (let i = G.mmet.length - 1; i >= 0; i--) { const m = G.mmet[i]; m.d -= dt; if (m.d > 0) continue; G.mmet.splice(i, 1); fireBlast(m.x, m.y, 40, 1.2, 2); }
    // 철부채: 공격하는 동안 정면 투사체를 쳐낸다
    if (P && P.state === 'attack' && wSkill() === 'fan') for (const pr of G.eproj) { if (pr.t <= 0) continue; const d = Math.hypot(pr.x - P.x, pr.y - P.y); if (d < 46 && Math.abs(angDiff(Math.atan2(pr.y - P.y, pr.x - P.x), P.atkAng)) < 1.1) { pr.t = 0; sparks(pr.x, pr.y - 10, angTo(P, pr), '#ffd0a0', 6); sfx('block', 1.4); } }
    // 무기 투사체: 부메랑 낫 · 생선 뼈 · 고양이 유령 (장애물에 막힘)
    if (G.wproj && G.wproj.length) for (let i = G.wproj.length - 1; i >= 0; i--) { const w = G.wproj[i];
      if (/^(krs|ars|grs)/.test(w.k)) continue; // v3.21 41_krs.js에서 움직임
      if (w.k === 'sickle') { const sp = 380 * dt, ox = w.x, oy = w.y; let ang = w.ang;
        if (!w.out) ang = Math.atan2(P.y - 8 - w.y, P.x - w.x); w.x += Math.cos(ang) * sp; w.y += Math.sin(ang) * sp * 0.8; w.d += sp; w.spin = (w.spin || 0) + dt * 22;
        if (w.out && (w.d > 150 || segSolid(ox, oy, w.x, w.y))) { w.out = false; w.hit = new Set(); if (segSolid(ox, oy, w.x, w.y)) { w.x = ox; w.y = oy; sparks(w.x, w.y, 0, '#e8e8f0', 4); } }
        for (const e of G.enemies) if (!e.dead && !w.hit.has(e) && Math.hypot(e.x - w.x, e.y - 8 - w.y) < e.r + 10) { w.hit.add(e); damageEnemy(e, 0.9, { proc: true, ang: ang, gauge: 2 }); }
        if (!w.out && Math.hypot(P.x - w.x, P.y - 8 - w.y) < 14) G.wproj.splice(i, 1); else if (w.d > 600) G.wproj.splice(i, 1);
        continue; }
      if (w.k === 'ball' || w.k === 'duckb') { const sp = (w.k === 'ball' ? 340 : 260) * dt, nx = w.x + Math.cos(w.ang) * sp, ny = w.y + Math.sin(w.ang) * sp; w.t -= dt; w.spin = (w.spin || 0) + dt * 10;
        const hitE = G.enemies.find(e => !e.dead && Math.hypot(e.x - nx, e.y - 10 - ny) < e.r + 6), wallHit = segSolid(w.x, w.y + 10, nx, ny + 10) || nx < A.x0 || nx > A.x1 || ny < A.y0 - 30 || ny > A.y1;
        if (hitE || wallHit || w.t <= 0) { if (w.k === 'duckb') G.nums.push({ x: w.x, y: w.y - 16, v: '꽥!', t: 0.6, c: '#ffe070', s: 1.2 }); gunBlast(w.x, w.y + 10, w.k === 'ball' ? 46 : 56, w.k === 'ball' ? 3.6 /* v4.06 어깨 대포 240% → 360% */ : 2.0, w.k === 'ball' ? '#e08a3a' : '#ffe070'); G.wproj.splice(i, 1); continue; }
        w.x = nx; w.y = ny; continue; }
      if (w.k === 'coffin') { const sp = 210 * dt, nx = w.x + Math.cos(w.ang) * sp, ny = w.y + Math.sin(w.ang) * sp; w.t -= dt;
        if (w.t <= 0 || segSolid(w.x, w.y, nx, ny, 6) || nx < A.x0 || nx > A.x1 || ny < A.y0 || ny > A.y1) { dust(w.x, w.y, 10); sfx('crunch', 0.6); G.wproj.splice(i, 1); continue; }
        w.x = nx; w.y = ny; w.roll = (w.roll || 0) + dt * 6; for (const e of G.enemies) if (!e.dead && !w.hit.has(e) && Math.hypot(e.x - w.x, e.y - w.y) < e.r + 10) { w.hit.add(e); damageEnemy(e, 1.5, { proc: true, ang: w.ang, kb: 240, grogi: 8, gauge: 1, heavy: true }); } continue; }
      if (w.k === 'carrotm') { const sp = 260 * dt, nx = w.x + Math.cos(w.ang) * sp, ny = w.y + Math.sin(w.ang) * sp * 0.75; w.t -= dt; w.spin = (w.spin || 0) + dt * 14;
        const hitE = G.enemies.find(e => !e.dead && !w.hit.has(e) && Math.hypot(e.x - nx, e.y - 10 - ny) < e.r + 6);
        if (hitE) { w.hit.add(hitE); damageEnemy(hitE, 0.6, { proc: true, ang: w.ang, kb: 100, gauge: 1 }); applySt(hitE, 'stun', 0.4); sparks(nx, ny, w.ang, '#f08a2a', 5); sfx('crunch', 1.8); G.wproj.splice(i, 1); continue; }
        if (w.t <= 0 || segSolid(w.x, w.y + 10, nx, ny + 10)) { sparks(w.x, w.y, w.ang + Math.PI, '#f08a2a', 3); G.wproj.splice(i, 1); continue; } w.x = nx; w.y = ny; continue; }
      if (w.k === 'puffx') { w.t -= dt; if (w.t > 0) continue; G.wproj.splice(i, 1); sfx('crunch', 1.4); // 부풀어 가시 폭발
        for (let a = 0; a < 12; a++) { const an = a / 12 * TAU; G.parts.push({ x: w.x, y: w.y, vx: Math.cos(an) * 200, vy: Math.sin(an) * 140, t: 0.22, c: pick(['#ffe070', '#e8c040']), g: 0 }); }
        G.fx.push({ kind: 'ring', x: w.x, y: w.y, r: 6, grow: 200, t: 0.25, max: 0.25, c: '#ffe070' }); for (const e of nearFoes(w.x, w.y + 10, 56)) damageEnemy(e, 1.0, { proc: true, ang: Math.atan2(e.y - w.y, e.x - w.x), kb: 120, gauge: 1 }); continue; }
      if (w.k === 'wisp') { w.t -= dt; w.cd -= dt; if (w.t <= 0) { smoke(w.x, w.y, 6); G.wproj.splice(i, 1); continue; }
        const T2 = nearFoes(w.x, w.y, 220).filter(e => !isDummy(e) || true).sort((a, b) => dist(a, w) - dist(b, w))[0]; if (!T2) continue;
        const a = Math.atan2(T2.y - 10 - w.y, T2.x - w.x), d = Math.hypot(T2.x - w.x, T2.y - 10 - w.y);
        if (d > T2.r + 8) { const nx = w.x + Math.cos(a) * 150 * dt, ny = w.y + Math.sin(a) * 150 * dt; if (!segSolid(w.x, w.y, nx, ny)) { w.x = nx; w.y = ny; } }
        else if (w.cd <= 0) { w.cd = 0.6; damageEnemy(T2, 0.5, { proc: true, ang: a, gauge: 1 }); sparks(T2.x, T2.y - 10, a, '#7aff7a', 4); }
        continue; }
      const T = w.tgt; w.t -= dt; if (!T || T.dead || w.t <= 0) { G.wproj.splice(i, 1); continue; }
      const a = Math.atan2(T.y - 10 - w.y, T.x - w.x), sp = (w.k === 'cat' ? 330 : 420) * dt, nx = w.x + Math.cos(a) * sp, ny = w.y + Math.sin(a) * sp;
      if (segSolid(w.x, w.y, nx, ny)) { G.wproj.splice(i, 1); continue; } w.x = nx; w.y = ny; w.ang = a;
      if (Math.hypot(T.x - w.x, T.y - 10 - w.y) < T.r + 6) { damageEnemy(T, w.k === 'cat' ? 0.7 : 0.8, { proc: true, ang: a, gauge: 1 }); if (w.k === 'cat') sfx('swing', 1.6); G.wproj.splice(i, 1); }
    }
    if (G.sunB && G.sunB.length) for (let i = G.sunB.length - 1; i >= 0; i--) { const b = G.sunB[i]; b.d -= dt; if (b.d > 0) continue; G.sunB.splice(i, 1);
      G.fx.push({ kind: 'ring', x: b.x, y: b.y - 6, r: 6, grow: 150, t: 0.3, max: 0.3, c: '#ffd34d' }); sparks(b.x, b.y - 10, -Math.PI / 2, '#fff2b0', 6); sfx('bolt', 1.4);
      for (const e of nearFoes(b.x, b.y, 36)) damageEnemy(e, 0.8, { proc: true, grogi: 4, ang: angTo(b, e), gauge: 1 }); }
  }

  const COUNTER_T = 2.5, COUNTER_MUL = 1.15;
 /* v2.33 피해 +40% → +15% */ let CNT_COL = null, CNT_MK = null, CNT_OC = null;

  function perfectDodge() {
    if (hasRelic('sandglass')) return; // v4.86 거꾸로 단 모래시계: 역습이 발동하지 않음
    { const P0 = G.player; if (G.stats.efx.has('nova')) { gxNova(P0.x, P0.y); for (const o of nearFoes(P0.x, P0.y, 92)) damageEnemy(o, 1.2, { proc: true, ang: angTo(P0, o), gauge: 2 }); } }
    const P = G.player;
    P.perfectUsed = true;
    P.counterT = P.counterMax = COUNTER_T + (hasRelic('mirror') ? 0.6 : 0); rec('perfect'); // v2.27 반격 시간: 2.5초 동안 모든 공격 치명타 · v2.33 피해 +15% · 직업 회피 30%
    for (const o of nearFoes(P.x, P.y, 1e5)) { applySt(o, 'stun', 0.6, 0, true); /* v2.35 방 안 모든 적 */ G.fx.push({ kind: 'ring', x: o.x, y: o.y - 10, r: 4, grow: 60, t: 0.2, max: 0.2, c: '#ffd34d' }); } // 주변 적 0.6초 경직 (보스·정예는 줄어듦)
    cslow = 1.0; flashT = 0.12; flashColor = '#cfe6ff'; hitstop = Math.max(hitstop, 0.1); G.zoneT = time; sfx('zoneIn'); /* v5.09 진입 순간: 화면 전체 0.1초 정지 + 화면 가장자리가 디더로 조여 들었다 풀림 + 낮은 소리 */ // v5.01 역습 슬로모션은 적 · 적 투사체 · 적 예고에만 (주인공은 정상 속도)
    if (!ultBusy(P)) P.gauge = Math.min(100, P.gauge + 15 * G.stats.gaugeRate);
    P.dropletNext = hasRelic('droplet'); P.cntKills = 0; P.cntExt = 0; G.runPerf = (G.runPerf || 0) + 1; if (G.runPerf >= 15) recOnce('u_drop'); rec('cstun', nearFoes(P.x, P.y, 1e5).filter(o => !isDummy(o)).length); // v2.36
    G.nums.push({ x: P.x, y: P.y - 32, v: STR('gear.weapon_skills.perfectDodge.1'), t: 0.9, c: '#ffd34d', s: 2 }); addShake(2, 0);
    G.fx.push({ kind: 'ring', x: P.x, y: P.y - 8, r: 6, t: 0.35, max: 0.35, c: '#9fd2ff' });
    if (G.stats.fx.has('vigil')) healPct(0.02);
    if (G.stats.fx.has('fangs')) P.chargeCd = [0, 0];
    if (pasO('pdInvis')) P.stealthT = Math.max(P.stealthT || 0, pasV('pdInvis')); // v2.22
    sfx('perfect'); buzz([12, 40, 12]);
  }

  function playerDie() {
    const P = G.player;
    if (wSkill() === 'nine' && !G.nineUsed) { G.nineUsed = true; P.hp = 2; P.inv = 2; P.stealthT = 1; banner(STR('gear.weapon_skills.playerDie.1'), STR('gear.weapon_skills.playerDie.2')); sfx('awaken'); flashT = 0.2; flashColor = '#7af0ff'; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 8, grow: 260, t: 0.6, max: 0.6, c: '#7af0ff' }); return; } // v2.05
    if (hasRelic('deadring') && !G.ringUsed && (G.ringUsed = true) && Math.random() < 0.5) { P.hp = 2; P.inv = 2; banner(STR('gear.weapon_skills.playerDie.3'), STR('gear.weapon_skills.playerDie.4')); sfx('awaken'); flashT = 0.2; flashColor = '#c070f0'; G.fx.push({ kind: 'ring', x: P.x, y: P.y - 10, r: 8, grow: 220, t: 0.5, max: 0.5, c: '#c070f0' }); G.relics = G.relics.filter(k => k !== 'deadring'); return; } // v2.29
    P.hp = 0; P.dead = true; P.deadT = 0; P.state = 'dead'; rec('death');
    burst(P.x, P.y - 8, '#a3161c', 24); splat(P.x, P.y, 30);
    banner(STR('gear.weapon_skills.playerDie.5'), STR('gear.weapon_skills.playerDie.6', SAVE.runs)); // v3.23 회차 = 밤
  }

  function afterDeath() {
    const P = G.player;
    if (G.retries > 0) {
      G.retries--;
      Object.assign(P, { hp: G.stats.hp, dead: false, state: 'idle', inv: 1, iframe: 0 });
      restartRoom();
    } else showResult(false);
  }


  const GROGI_DECAY = { wait: 1.5, rate: 0.12 };
 // v2.19 마지막으로 그로기가 쌓인 뒤 1.5초 지나면 초당 최대치의 12%씩 빠진다 (가득 찬 게이지가 약 8초에 비워짐)
  function damageEnemy(e, coef, o = {}) {
    if (G.eng && o.basic && e && !e.dead && e.brand > 0) engHitPop(e); // v4.13 조준 낙인 · 집중 사선 적중 터짐
    if (e.dead) return;
    if (e.harpT) return; // v2.19 작살에 끌려오는 동안 회피 판정
    if (INV_MAP[e.type] && e.ps === 'dodge' && e.t < BLINK + 0.05) return; // v1.58 난입자 점멸 중 무적 (플레이어와 같음)
    const P = G.player, s = G.stats;
    if (e.type === 'boss' && e.shield) {
      e.barHit = time;
      e.flash = 0.06; sfx('block');
      sparks(e.x, e.y - 20, o.ang || 0, '#9cc1ea', 4);
      return;
    }
    if (e.type === 'queen' && e.blink && (e.fadeA == null ? 1 : e.fadeA) < 0.35) return; // v1.30 베일 걸음 중 흩어진 동안은 맞지 않음
    const shieldHit = e.type === 'aguard' && !o.dot && guardFront(e, P.x); // v1.24 근위병 방패
    const crit = !o.dot && (P.critNext || P.counterT > 0 || (P.navyShot && uncK() === 'gunner12') || Math.random() < s.crit + (P.echoT > 0 ? 0.25 : 0) + AWK.crit());
    if (P.critNext && !o.dot) { P.critNext = false; gxCrit(e, P.firstCrit); P.firstCrit = false; if (P.firstN > 0) { P.firstN--; P.critNext = true; P.firstCrit = true; } }
    let dmg = (hasRelic('fang') && P.hp <= 2 ? 1.4 : 1) * s.atk * coef * (1 - e.def / (e.def + 500)) * (crit ? s.critDmg : 1) * (e.grogiT > 0 ? 1.5 : 1) * (G.frenzyT > 0 ? 1.3 : 1) * (CL().dmgMul || 1) * (s.fx.has('tusk') && (e.type === 'boss' || isElite(e) || isSemi(e)) ? 1.15 : 1) * (s.efx.has('exec') && e.hp < e.maxHp * 0.3 ? 1.25 : 1) * (s.set4.has('orc') && P.hp < s.hp * 0.5 ? 1.3 : 1);
    dmg *= (P.penT > 0 ? 2 : 1) * (wSkill() === 'water' && (G.stage === 2 || G.stage === 4) ? 1.3 : 1); // v2.13 고해의 채찍 · 성수 물뿌리개
    if (!o.dot && mordredFrontHit(e, P.x)) { dmg *= 0.15; sfx('block', 1.1); sparks(e.x + e.face * 20, e.y - 20, Math.atan2(0, -e.face), '#ffd060', 6); mordredCounter(e); } // v1.30 근위의 맹세
    if (shieldHit) { dmg *= 0.4; if (Math.random() < 0.5) sfx('block', 1.2); sparks(e.x + e.face * 9, e.y - 12, Math.atan2(0, -e.face), '#e8e2d6', 4); }
    dmg *= (e.vuln || 1) * (e.armorMul || 1) * pasDmgMul(e, o) * engDmgMul(e) * (P.counterT > 0 && !o.dot ? COUNTER_MUL : 1) * (G.hornT > time ? 1.25 : 1); // v2.22 보관 패시브
    if (!o.dot) { if (P.dropletNext && !o.proc) { P.dropletNext = false; dmg *= 1.5; } if (hasRelic('chain') && e.st && e.st.stunT > 0) dmg *= 1.2; if (hasRelic('candle') && e.type !== 'boss' && !isDummy(e) && G.enemies.filter(x => !x.dead && !isDummy(x)).length === 1) dmg *= 1.5; } // v2.36 물방울·사슬·촛불
    dmg = Math.max(1, Math.round(dmg));
    e.hitT = time;
    if (isDummy(e)) { const a = o.ang != null ? o.ang : Math.atan2(e.y - P.y, e.x - P.x), dir = Math.cos(a) >= 0 ? 1 : -1, pw = o.dot ? 12 : o.heavy ? 95 : 62; e.bendV = (e.bendV || 0) + dir * pw; e.dSq = o.dot ? 0 : 0.06; // v3.64 허수아비 타격감: 맞은 방향으로 휘청 + 짚 부스러기
      if (!o.dot) for (let i = 0; i < (o.heavy ? 10 : 6); i++) G.parts.push({ x: e.x + rand(-6, 6), y: e.y - rand(16, 40), vx: dir * rand(40, 140), vy: -rand(30, 110), t: rand(0.35, 0.7), c: pick(['#d8c098', '#b89c72', '#e8cc70']), g: 380, floor: e.y + rand(0, 8) }); }
    let wardAb = 0; if (e.ward > 0) { e.barHit = time; const ab = Math.min(e.ward, dmg); wardAb = ab; e.ward -= ab; dmg -= ab; if (e.ward <= 0) { e.ward = 0; burst(e.x, e.y - 20, '#ff6060', 10); sfx('block', 1.3); } }
    e.hp -= dmg; e.flash = o.dot ? 0.06 : 0.12;
    if (G.tstopT > 0 && e.st && e.st.tsT > 0 && !o.bank) e.st.bank = (e.st.bank || 0) + dmg * 0.5; // v2.08 시간 정지 중 피해 절반을 모아 둠
    if (isDummy(e) && e.hp <= 0) e.hp = e.maxHp; // v2.04 허수아비는 쓰러지지 않음
    if (!o.proc && !o.dot) { // v0.98 장비 효과 연계 (연계로 생긴 피해는 다시 연계하지 않음)
      if (crit && s.efx.has('bleed')) { if (!(e.bleedT > 0)) gxSpurt(e, 10, (o.ang == null ? -Math.PI / 2 : o.ang) - 0.4); e.bleedT = 3; if (!(e.bleedTick > 0)) e.bleedTick = 0.5; }
      if (s.efx.has('exec') && e.hp + dmg < e.maxHp * 0.3) gxExec(e);
      if (crit && s.efx.has('chain')) chainBolt(e);
      if (s.set4.has('order') && Math.random() < 0.12) ghostSword(e);
      weaponOnHit(e, o, crit); // v2.03 무기 기술
      pasOnHit(e, o, crit); // v2.22 보관 패시브
      engOnHit(e, o, crit, coef); // v2.41 빛의 각인
      BDC.onHit(e, o); // v3.18 뼈주사위
    }
    const killing = e.hp <= 0, small = e.type !== 'boss' && !isElite(e) && !isSemi(e);
    const top = e.tall || (e.type === 'boss' ? 62 : isElite(e) ? 52 : 36);
    if (dmg > 0 || wardAb > 0) G.nums.push({ x: e.x + rand(-5, 5), y: e.y - top, v: String(dmg > 0 ? dmg : wardAb), t: crit ? 0.95 : 0.7, c: dmg <= 0 ? '#8aa8c8' : o.dot ? '#ffa050' : crit ? '#ffd34d' : '#ffffff', s: o.dot ? 1 : crit ? 3 : 2, // v2.38 보호막이 다 막은 공격은 0 대신 막은 양을 회청색으로 · v2.40 크기(s)가 주석에 묻혀 숫자를 그리다 렌더가 멈추던 문제 수정
      pop: o.dot ? 0 : crit ? 0.2 : 0.12, vx: o.dot ? 0 : Math.cos(o.ang || 0) * rand(25, 45) + rand(-12, 12), vy: o.dot ? 0 : crit ? -70 : -40 });
    const hy = e.y - (e.tall ? e.tall * 0.42 : e.type === 'boss' ? 26 : isElite(e) ? 20 : 12);
    if (!o.dot) {
      burst(e.x, hy, bloodOf(e), crit ? 16 : killing ? 12 : 8, o.ang);
      sparks(e.x, hy, o.ang || 0, crit ? '#ffd34d' : '#fff6dc', crit ? 9 : o.heavy ? 7 : 5);
      G.fx.push({ kind: 'hitflash', x: e.x, y: hy, t: 0.08, max: 0.08, r: crit ? 16 : 11 });
      const big = crit || o.heavy;
      G.fx.push({ kind: 'hitspark', x: e.x, y: hy, ang: o.ang || 0, rot: rand(-0.35, 0.35), t: big ? 0.16 : 0.12, max: big ? 0.16 : 0.12, r: (crit ? 26 : o.heavy ? 21 : 15) * (killing ? 1.3 : 1), c: crit ? '255,205,70' : o.heavy ? '255,225,180' : '255,246,225', crit });
      if (crit) G.fx.push({ kind: 'ring', x: e.x, y: hy, r: 6, t: 0.22, max: 0.22, c: '#ffd34d', grow: 260 });
      if (e.type !== 'ghost') splat(e.x, e.y, 4, splatOf(e));
      // 맞은 적: 짧게 떨리고, 맞은 방향으로 젖혀지고, 잡몹은 이동이 잠깐 끊긴다
      e.shk = big ? 0.2 : 0.14; e.shkAng = o.ang || 0; e.lastAng = o.ang;
      if (small) { e.lean = 0.22 * (Math.cos(o.ang || 0) > 0 ? 1 : -1); if (e.state !== 'dash') e.hitStun = Math.max(e.hitStun || 0, o.heavy ? 0.22 : 0.14); }
      if (!G.combo) G.combo = { n: 0, t: 0, pop: 0, best: 0 };
      G.combo.n++; G.combo.t = 2.6; G.combo.pop = 0.12; G.combo.best = Math.max(G.combo.best, G.combo.n);
    }
    if (!o.noStop) {
      let st = (o.heavy ? 0.085 : 0.05) + (crit ? 0.035 : 0) + (killing ? (small ? 0.035 : 0.1) : 0);
      st /= 1 + stopHeat * 3; stopHeat = Math.min(1.2, stopHeat + st);
      /* v1.08 역경직 제거 */
      // 평타(basic)는 화면 흔들림·줌 없음 — 치명타·특수기술·각성기만 화면을 흔든다 (히트스톱은 유지)
      if (!o.basic || crit) {
        addShake((o.heavy ? 4.5 : 2.5) + (crit ? 2 : 0) + (killing ? 1.5 : 0), o.ang);
        zoomK = Math.max(zoomK, o.heavy ? 0.022 : crit ? 0.018 : 0.007);
      }
    }
    if (!ultBusy(P)) P.gauge = Math.min(100, P.gauge + (o.gauge == null ? 4 : o.gauge) * s.gaugeRate);
    if (!o.dot) { sfx(o.heavy ? 'heavy' : 'hit', rand(0.88, 1.14)); if (crit) sfx('crit', rand(0.95, 1.08)); }
    const kb = (o.kb || 0) * e.kbRes * (o.kb && o.kb < 100 ? 1.35 : 1);
    if (kb > 0) { e.vx += Math.cos(o.ang) * kb; e.vy += Math.sin(o.ang) * kb; }
    if (o.stagger && ['ghoul', 'dog', 'ghost', 'cultist', 'goblin', 'garcher', 'slime', 'bigslime', 'toxslime', 'crow', 'orc', 'othrow', 'wolf', 'shaman', 'slave'].includes(e.type) && e.state !== 'dash' && !e.dash) {
      e.holdAng = null; e.hop = null; e.z = 0;
      cancelTele(e); e.state = 'stun'; e.t = o.stagger; e.lean = 0.35 * (Math.cos(o.ang || 0) > 0 ? 1 : -1);
    }
    const sealHit = !o.dot && P.counterT > 0 && hasRelic('seal'); // v2.29 녹슨 기사단 인장: 반격 시간 동안 그로기 2배
    if (e.grogiMax && e.grogiT <= 0 && o.grogi && !(e.grogiLock > time)) {
      e.grogi += o.grogi * (sealHit ? 2 : 1) * (1 + pasV('grogi')) * (o.basic && P.combo === 2 && uncK() === 'knight11' ? 1.2 : 1); e.grogiHitT = time;
      if (e.grogi >= e.grogiMax) {
        e.grogi = 0; e.grogiT = e.type === 'boss' ? 5 : 3; cancelTele(e); e.state = 'grogi';
        if (e.type === 'boss') { banner(STR('gear.weapon_skills.damageEnemy.1'), STR('gear.weapon_skills.damageEnemy.2')); e.grogiMax = Math.round(e.grogiMax * 1.5); } // v1.49 보스는 그로기마다 다음 그로기가 1.5배 어려워짐
        sfx('grogi'); flashT = 0.08; flashColor = '#ffe39a';
        G.fx.push({ kind: 'ring', x: e.x, y: e.y - 14, r: 10, t: 0.5, max: 0.5, c: '#ffd34d' });
      }
    }
    if (e.hp <= 0) killEnemy(e);
  }
