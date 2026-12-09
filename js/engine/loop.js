'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/loop.js — v4.26 코드 재분류 (옛 frame.js, stage_maps.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 업데이트
  const SAFE = { cx: VW / 2, cy: (70 + 350) / 2 };
 // v3.18 캐릭터는 화면 가로 가운데 (예전: UI 패널을 뺀 영역의 중심이라 오른쪽으로 쏠림)
  // ---------------------------------------------------------------- 압박감 (v0.31)
  // 가까이 몰린 적이 많을수록 화면이 조여 오고(줌·어두운 테두리) 심장이 뛴다. 공격 직전 적은 으르렁거린다. 맞으면 살짝 밀려난다
  const WIND_STATES = new Set(['wind', 'hold', 'sqz', 'leap', 'dash', 'spit', 'bilecharge', 'dive']);

  function updatePressure(dt) {
    const P = G.player;
    G.slotT = (G.slotT || 0) - dt; if (G.slotT <= 0) { G.slotT = 0.4; assignSlots(); }
    let p = 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const d = Math.hypot(e.x - P.x, e.y - P.y);
      if (d < 160) p += (1 - d / 160) * (e.type === 'boss' ? 2.5 : isElite(e) ? 2 : 1);
      if (e.state !== e.pst) { if (WIND_STATES.has(e.state) && d < 240 && (G.growlT || 0) <= 0) { G.growlT = 0.22; sfx('growl', rand(0.8, 1.3)); } e.pst = e.state; }
    }
    G.growlT = (G.growlT || 0) - dt;
    G.press = (G.press || 0) + (p - (G.press || 0)) * Math.min(1, dt * 3);
    if (G.press > 1.3 && !P.dead) { G.beatT = (G.beatT || 0) - dt; if (G.beatT <= 0) { G.beatT = clamp(1.05 - G.press * 0.1, 0.5, 1); sfx('beat'); setTimeout(() => sfx('beat2'), 150); } }
    zoomK = Math.max(zoomK, Math.min(0.022, G.press * 0.006));
    // 맞고 밀려남
    if (P.kx || P.ky) {
      P.x += P.kx * dt; P.y += P.ky * dt; const k = Math.pow(0.0008, dt); P.kx *= k; P.ky *= k;
      if (Math.abs(P.kx) + Math.abs(P.ky) < 6) P.kx = P.ky = 0;
      solveObs(P, P.r); P.x = clamp(P.x, A.x0 + P.r, A.x1 - P.r); P.y = clamp(P.y, A.y0 + P.r, A.y1 - P.r);
    }
  }

  // v5.17 대사 앞 동작 「멈칫」(반 걸음 뒤로)에서 카메라는 제자리: 물러난 만큼 카메라 보정(ox)을 남기고, 주인공이 다시 움직일 때 천천히 풀림
  var PCAM = { ox: 0, L: {}, push(dx) { this.ox -= dx; this.L = {}; }, // 위치 기록은 카메라마다 따로 (던전 · 낮의 도시)
    at(x, y, dt, k = 'f') { const l = this.L[k]; this.L[k] = { x, y }; if (!l || !this.ox) return this.ox; if (Math.abs(x - l.x) + Math.abs(y - l.y) > 0.3) { const s = Math.min(Math.abs(this.ox), 90 * (dt || 0.016)); this.ox -= Math.sign(this.ox) * s; } return this.ox; } };
  window.PCAM = PCAM;
  function updateCamera(dt, snap) {
    const P = G.player;
    // v1.07: 카메라는 캐릭터에 딱 붙음 (늦게 따라가며 미끄러지던 것·조준 방향 쏠림 제거). 보스전에서 보스 쪽 15% 보정만 천천히 바뀜
    const bk = snap ? 1 : Math.min(1, dt * 2.5), bxT = G.boss && !G.boss.dead ? (G.boss.x - P.x) * (G.boss.camK || 0.15) : 0, byT = G.boss && !G.boss.dead ? (G.boss.y - P.y) * (G.boss.camK || 0.15) : 0; /* v3.53 camK: 보스마다 보정 (교주 2페이즈 0.5) */
    cam.bx = (cam.bx || 0) + (bxT - (cam.bx || 0)) * bk; cam.by = (cam.by || 0) + (byT - (cam.by || 0)) * bk;
    let tx = P.x - SAFE.cx + cam.bx + PCAM.at(P.x, P.y, dt), ty = P.y - 10 - SAFE.cy + cam.by;
    { const OW = (typeof OUT2 !== 'undefined' && OUT2.wide && OUT2.wide()) || (typeof OUT3 !== 'undefined' && OUT3.wide && OUT3.wide()) || (typeof OUT4 !== 'undefined' && OUT4.wide && OUT4.wide()) /* v3.26 3장 고원 구름다리도 */ /* v3.26 2장 벽 바깥: 오른쪽 · 아래도 판석 턱과 다리까지 보이게 (왼쪽과 같은 여유) */, x0 = A.x0 - 136, x1 = A.x1 + (OW ? 136 : 16) - VW, y0 = A.y0 - ((typeof RUIN !== 'undefined' && RUIN.camTop && RUIN.camTop()) /* v3.21 교단 본거지: 윗벽 태피스트리까지 보이게 */ || (G.stage === 3 && G.dun && G.dun.cur && G.dun.cur.type === 'boss' ? 150 : 100)), y1 = A.y1 + (OW ? (((typeof OUT3 !== 'undefined' && OUT3.wide && OUT3.wide()) || (typeof OUT4 !== 'undefined' && OUT4.wide && OUT4.wide())) ? 150 : 120) : 88) - VH; /* v3.26 3장: 벼랑이 구름에 잠기는 데까지 */
      const cx = G.dun && G.dun.altar ? snap2((A.x0 + A.x1 - VW) / 2) /* v3.20 왕도 성문 방: 성문 · 제단이 화면 가로 가운데에 오도록 방을 가운데에 고정 */ : x1 >= x0 ? clamp(tx, x0, x1) : (A.x0 + A.x1 - VW) / 2, /* v3.18 화면보다 좁은 방은 방 가운데를 화면 가운데에 */ cy = y1 >= y0 ? clamp(ty, y0, y1) : (y0 + y1) / 2; cam.clX = cx !== tx; cam.clY = cy !== ty; tx = cx; ty = cy; }
    cam.x = tx; cam.y = ty;
    bannerPlace();
  }

  function update(rdt) {
    time += rdt;
    if (G) for (const a of G.ash) { a.x += (a.vx + Math.sin(time + a.y * 0.05) * 6) * rdt; a.y += a.vy * rdt; if (a.y > VH) { a.y = -4; a.x = rand(0, VW); } if (a.y < -6) a.y = VH; if (a.x < 0) a.x += VW; if (a.x > VW) a.x -= VW; }
    if (mode === 'map' && G) { updateMap(); return; }
    if (mode === 'wmap' && G) { updateWorldIntro(rdt); return; }
    if (mode !== 'play') return;
    if (G && G.cine) { updateCine(rdt); return; }
    if (G && typeof DAYC !== 'undefined' && DAYC.on() && DAYC.update(rdt)) return; // v3.87 낮의 도시를 걷는 구간 (성문 앞 → 광장 → 탑)
    if (G && CA.busy()) { CA.update(rdt); return; } // v2.52 재의 제단 연출 중엔 조작 없음
    if (G && END.busy()) { END.update(rdt); return; } // v2.54 엔딩 연출 중엔 조작 없음
    if (G && TRUTH.busy()) { flashT = Math.max(0, flashT - rdt); TRUTH.update(rdt); return; } // v3.83 연출 중에도 번쩍임이 줄어들게 (3장 공명 끝 번쩍임이 말주머니 동안 화면에 남던 문제) // v2.58 진엔딩 단서 대화 · 연출 중엔 조작 없음
    if (G && RUIN.busy()) { flashT = Math.max(0, flashT - rdt); RUIN.update(rdt); return; } // v3.84 대화 중에도 번쩍임이 줄어들게 (태양석 연출 뒤 화면이 계속 밝던 문제) // v3.20 용의 유적: 엠브라즈 대화 중엔 조작 없음
    if (G && DEN.busy()) { DEN.update(rdt); return; } // v3.18 안전 놀이터 도박사 대화 중엔 조작 없음 (F로 넘김)
    if (G && G.dun && G.dun.arch && ARCH.update(rdt)) return; // v3.00 코코아의 기록 보관소: 인사 · ESC로 나가기
    if (G && G.dun && G.dun.home && HOME.update(rdt)) return; // v2.55 시작 장소: 대사 · 장소 이름 · 아래 문으로 나가면 출발
    if (take('escape')) { openPause(); return; }
    if (take('tab')) { if (hasRelic('blindfold')) { lootFeed(STR('town.blackmarket.nomap'), '#8a80a0', 1600); sfx('block'); } else openMap(); return; } // v4.86 눈먼 자의 안대: 지도 없음 (텔레포터에서 고르는 지도는 그대로)
    if (pressed.i !== 'shift' && take('i')) { /* v3.91 Shift+I(테스트: 애쉬른과의 대면)는 장비창을 열지 않음 */ if (!G.player.dead && !G.trans) openInv('play'); return; }
    for (const n of ['1', '2', '3']) if (take(n)) { swapWeapon(+n - 1); break; } // v2.19 숫자키로 무기 바꾸기 (장비창 오른쪽 칸 순서)
    if (pressed.h !== 'shift' && take('h')) { /* v3.25 Shift+H(테스트: 빛의 샘)는 조작 안내를 켜지 않음 */ G.kg = !G.kg; G.kgT = G.kg ? 999 : 0; G.kgAuto = false; sfx('blip'); }
    if (G.tut && !G.cine) updateTut(rdt);
    if (G.kg && G.kgT < 900) { G.kgT -= rdt; if (G.kgT <= 0) G.kg = false; }
    // v3.20 테스트: 지금 캐릭터를 2회차(전기 있음)로 켜고 끔 — 끌 때는 켜기 전 전기 상태로 되돌림
    const devLoop2 = (want) => { const c = G.cls, B = SAVE.devLoop; // v3.20 실제 클리어 기록은 건드리지 않고 테스트용 강제 값만 바꿈 (예전 방식으로 바꿔 둔 기록은 되돌림)
      if (B && B[c] !== undefined) { const C = SAVE.chronicle = SAVE.chronicle || {}; if (B[c]) C[c] = JSON.parse(B[c]); else delete C[c]; delete B[c]; }
      const F = SAVE.devLoopF = SAVE.devLoopF || {}; F[c] = (want == null ? !TRUTH.loop2() : want) ? 1 : 0; persist(); return !!F[c]; };
    const dbgK = (k, d) => { if (d && !DEVK.has(k)) DEVK.set(k, d); /* v3.20 설명을 붙이면 테스트 모드 단축키 목록(오른쪽 UI)에 자동으로 실림 */ if (!DEV || pressed[k] !== 'shift') return false; /* v3.20 테스트 모드(?dev)일 때만 */ pressed[k] = false; return true; }; // v1.14 테스트 키는 Shift와 함께 (Shift+N·B·V·T·R·X), 그냥 누르면 아무 일 없음
    if (dbgK('?', STR('engine.loop.update.1'))) { DEV_LIST = !DEV_LIST; try { localStorage.setItem('dfag_devlist', DEV_LIST ? '1' : '0'); } catch (e) {} sfx('blip'); } // v3.20
    if (dbgK('z', STR('engine.loop.update.2'))) { const on = devLoop2(); lootFeed(on ? STR('engine.loop.update.3') : STR('engine.loop.update.4'), on ? '#9fd2ff' : '#c8c0b0', 2600); sfx('blip'); } // v3.20 진엔딩 단서가 나오는 2회차로
    if (dbgK('q', STR('engine.loop.update.5')) && !G.trans && !G.cine && !G.player.dead) { // v3.20 테스트: 4장 앞 제단 방 오른쪽 아래 잔해 앞으로 — 바람 · 부수기는 2회차(Shift+Z)일 때만
      G.truthRun = Object.assign(G.truthRun || {}, { t1: true, t2: true, t3: true });
      G.altarDone = false; G.stage = 3; G.noLoad = true; nextStage(); if (mode === 'wmap') wmEnd(); if (mode === 'parchment') closeStageParchment();
      const p = ALTARWIND.pos(); Object.assign(G.player, { x: p.x - 56, y: p.y - 18 }); lootFeed(TRUTH.loop2() ? STR('engine.loop.update.6') : STR('engine.loop.update.7'), '#9fd2ff', 2600); sfx('blip'); return; }
    if (dbgK('n', STR('engine.loop.update.8')) && !G.clear) debugClearRoom();
    if (dbgK('v', STR('engine.loop.update.9'))) { debugStageClear(); return; }
    for (const n of [1, 2, 3, 4]) if (dbgK('sd' + n, STR('engine.loop.update.10'))) { if (G.trans || G.cine || G.player.dead) break; if (n === 4) G.altarDone = true; G.stage = n - 1; G.noLoad = true; nextStage(); if (mode === 'wmap') wmEnd(); if (mode === 'parchment') closeStageParchment(); /* 월드맵 연출 · 진입 문구는 건너뜀 */ lootFeed(STR('engine.loop.update.11', n, n), '#9fd2ff', 2500); sfx('blip'); return; } // v3.19 테스트: Shift+1~4로 그 장의 첫 방으로 바로 이동 (4장은 재의 제단을 건너뜀)
    if (dbgK('t', STR('engine.loop.update.12'))) { // 테스트: 무기 등급 순환 (커먼 → 레어 → 유니크 → 레전더리)
      const cw0 = eqWeapon(G.cls), nk = ((cw0 && cw0.wk != null ? cw0.wk : 0) + 1) % wcat(G.cls).length, W1 = wcat(G.cls)[nk]; // v2.03 도감 무기를 차례로
      const it = makeItem(G.cls, { grade: W1.grade, slot: 'weapon', wk: nk, noCurse: true }); lootFeed(STR('engine.loop.update.13', nk + 1, wcat(G.cls).length, it.name), gradeOf(it).c, 2500);
      SAVE.inv.push(it); eqOf(G.cls).weapon = it.id; G.stats = calcStats(G.buffs); persist();
      lootFeed(`<b style="color:${gradeOf(it).c}">[${gradeOf(it).n}] ${it.name}</b>${STR('engine.loop.update.h1')}`, gradeOf(it).c); sfx('drop'); if (it.grade === 'legend') { if (G.seenLegendLore) delete G.seenLegendLore[it.fx]; triggerLegendPickup(it); }
    }
    if (dbgK('p', STR('engine.loop.update.14'))) { const cs = ['r', 'b', 'g'], c = cs[(G.engDbg = ((G.engDbg || 0) + 1)) % 3 === 1 ? 0 : G.engDbg % 3 === 2 ? 1 : 2]; hueGain(c, 15); } // v3.25 테스트: 빛을 재화로
    if (dbgK('h', STR('engine.loop.update.15')) && !G.clear && !G.trans && !G.cine) debugToShrine(); // v3.25
    if (dbgK('o', STR('engine.loop.update.16'))) { GOD_MODE = !GOD_MODE; lootFeed(GOD_MODE ? STR('engine.loop.update.17') : STR('engine.loop.update.18'), GOD_MODE ? '#9fd2ff' : '#9a8f8a', 2500); sfx('blip'); } // v2.40 테스트: 무적 켜기·끄기
    if (dbgK('y', STR('engine.loop.update.19'))) { const P = G.player; spawnLoot('gear', P.x + 30, P.y, makeRBY(G.cls)); hueGain('r', 10); lootFeed(STR('engine.loop.update.20'), '#ff2a2a', 2500); } // v2.40 테스트: RGB? 떨어뜨림 + 빛 조각
    if (dbgK('b', STR('engine.loop.update.21')) && !G.clear && G.dun.cur.type !== 'boss') debugToBoss();
    if (dbgK('e', STR('engine.loop.update.22')) && !G.clear && !G.trans && !G.cine && !ALTAR.cs() && G.dun && !G.dun.forge && !G.dun.home) debugToSeal(); // v4.15 테스트: 봉인 제단 · 컷신 확인
    if (dbgK('r', STR('engine.loop.update.23')) && !G.clear && !G.trans && !G.cine) debugToRest(); // v3.10 테스트: 휴게방으로
    if (dbgK('sd5', STR('engine.loop.update.24')) && !G.clear && !G.trans && !G.cine && typeof BLOODALT !== 'undefined') BLOODALT.debugTo(); // v3.26 테스트: 잊힌 틈새로
    if (dbgK('sd6', STR('engine.loop.update.25')) && !G.clear) TRUTH3.debugAnc(); // v3.54 테스트
    if (dbgK('c', STR('engine.loop.update.26')) && !G.clear && !G.trans && !G.cine) RUIN.debugEnter(); // v3.20 테스트: 용의 유적으로 (Shift+C · 안에서 다시 누르면 나옴)
    if (dbgK('j', STR('engine.loop.update.27')) && !G.clear && !G.trans && !G.cine) RUIN.debugMine(); // v3.20 테스트: 갱도 (유적 밖이면 유적에 들어간 뒤 갱도로)
    if (dbgK('l', STR('engine.loop.update.28')) && !G.clear && !G.trans && !G.cine) CULTB.debug(); // v3.53 테스트
    if (dbgK('m', STR('engine.loop.update.29')) && !G.clear && !G.trans && !G.cine) RUIN.debugSun(); // v3.84 테스트
    if (dbgK('sd9', STR('engine.loop.update.30')) && !G.clear && !G.trans && !G.cine && !G.player.dead && typeof DAYC !== 'undefined' && !DAYC.on()) { DAYC.debug(0); sfx('blip'); return; } // v3.87 테스트
    if (dbgK('i', STR('engine.loop.update.31')) && !G.clear && !G.trans && !G.cine && !G.player.dead && typeof DAYC !== 'undefined' && !DAYC.on()) { DAYC.debug(4); sfx('blip'); return; } // v3.91 테스트
    if (dbgK('sd0', STR('engine.loop.update.32')) && !G.clear && !G.trans && !G.cine && !G.player.dead && typeof DAYC !== 'undefined' && !DAYC.on()) { DAYC.debug(2); sfx('blip'); return; } // v3.87 테스트
    if (dbgK('f', STR('engine.loop.update.41')) && !G.clear && !G.trans && !G.cine && !G.player.dead && typeof DAYC !== 'undefined' && !DAYC.on()) { DAYC.debug(6); sfx('blip'); return; } // v4.65 테스트: 탑 아래 지하 실험실로 (Shift+F)
    if (dbgK('sd8', STR('engine.loop.update.33')) && !G.clear && !G.trans && !G.cine && !G.player.dead) { G.altarDone = false; G.stage = 3; G.noLoad = true; nextStage(); if (mode === 'wmap') wmEnd(); if (mode === 'parchment') closeStageParchment(); G.sunstone = true; lootFeed(STR('engine.loop.update.34'), '#9fd2ff', 2600); sfx('blip'); return; } // v3.85 테스트
    if (dbgK('sd7', STR('engine.loop.update.35')) && !COOKCUT.on && !G.trans && !G.cine) { const m = (G.ckTest = !G.ckTest) ? 'B' : 'A', ks = ['atk', 'spd', 'hp', 'stam', 'cd']; mode = 'cook'; COOKCUT.play(ks[Math.floor(Math.random() * 5)], () => { mode = 'play'; }, m); } // v3.85
    if (dbgK('k', STR('engine.loop.update.36')) && !G.clear && !G.trans && !G.cine) RUIN.debugCult(); // v3.21 테스트
    if (dbgK('u', STR('engine.loop.update.37')) && !G.clear && !G.trans && !G.cine) DEN.debugEnter(); // v3.17 테스트: 영수 명수의 안전 놀이터로 (Shift+U)
    if (dbgK('>', '역습 바로 발동 (퍼펙트 회피와 같음)') && !G.trans && !G.cine && !G.player.dead) perfectDodge(); // v5.10 테스트 Shift+> (마침표 키): 그 자리에서 역습
    if (dbgK('<', STR('town.blackmarket.dbg')) && !G.clear && !G.trans && !G.cine) { if (!BM._dbg()) lootFeed(STR('town.blackmarket.dbgNo'), '#c8c0b0', 2000); else { G.gold = Math.max(G.gold, 3000); G.bmBought = null; G.relics = (G.relics || []).filter(k => !BM.CURSED.has(k)); G.stats = calcStats(G.buffs); } } // v4.95 테스트: 골드 3000 · 이미 산 저주 유물은 내려놓고 다시 고를 수 있게 // v4.86 테스트: 지금 방(적을 다 처치한 방)에 암거래상이 굴러 들어옴 (Shift+,)
    if (dbgK('x', STR('engine.loop.update.38'))) { const P = G.player; if (P && !P.dead) { P.gauge = 100; lootFeed(STR('engine.loop.update.39'), '#ffd76a', 2500); sfx('blip'); } } // v3.16 테스트: 각성 게이지 채우기
    if (dbgK('g', STR('engine.loop.update.40')) && !G.clear && !G.trans && G.dun.cur.type !== 'boss' && !G.dun.forge && !G.enemies.some(x => !x.dead && INV_MAP[x.type])) { const R = G.dun.cur; R.invade = R.invade || INV_KIND[G.stage] || 'panda'; R.invaded = true; R.cleared = false; startInvasion(R); } // v1.57 테스트: 난입자 소환

    shake = Math.max(0, shake - rdt * 22);
    shakeX *= Math.pow(0.001, rdt); shakeY *= Math.pow(0.001, rdt);
    flashT = Math.max(0, flashT - rdt);
    zoomK *= Math.pow(0.0004, rdt); if (zoomK < 0.001) zoomK = 0;
    stopHeat = Math.max(0, stopHeat - rdt * 1.5);
    for (const e of G.enemies) if (e.shk > 0) e.shk -= rdt;
    if (G.combo && G.combo.pop > 0) G.combo.pop -= rdt;
    if (updateTrans(rdt)) return;
    if (hitstop > 0) { hitstop -= rdt; return; }
    let dt = rdt;
    if (slowmo > 0) { slowmo -= rdt; dt *= 0.35; }
    const pdt = dt; // v5.01 주인공 쪽 시간 (주인공 · 내 투사체 · 내 기술 · 내 이펙트)
    if (cslow > 0) { cslow -= rdt; dt *= 0.35; } // v5.01 역습: 적 쪽 시간(dt)만 느리게

    updatePlayer(pdt);
    updatePressure(dt);
    updateRoom(dt);
    TRUTH.tick(dt); DEN.tick(dt); BM.tick(dt); /* v4.86 암거래상 */ typeof PETS !== 'undefined' && PETS.tick(); /* v4.95 저주 유물 펫 */ RUIN.tick(dt); BDC.tick(dt); CULTB.tick(dt); /* v3.53 교주 전투 */ // v2.58 · v3.17 안전 놀이터
    updateCamera(pdt);
    updateProj(pdt);
    const fxE0 = G.fx.length, ptE0 = G.parts.length; // v2.28 적이 만든 이펙트 표시 (반격 시간 흑백용)
    updateEProj(dt);
    updateOrcWorld(dt);
    for (const e of G.enemies) if (!e.dead && isDummy(e)) { stTick(e, dt); e.flash = Math.max(0, e.flash - dt); e.lean *= Math.pow(0.02, dt); e.x = e.hx; e.y = e.hy; e.vx = e.vy = 0; if (e.bleedT > 0) {} }
    for (const e of G.enemies) if (!e.dead && !isDummy(e)) { stTick(e, dt); if (e.grogiMax && e.grogi > 0 && !(e.grogiT > 0) && time - (e.grogiHitT || 0) > GROGI_DECAY.wait) e.grogi = Math.max(0, e.grogi - e.grogiMax * GROGI_DECAY.rate * dt); /* v2.19 그로기 게이지 자연 감소 */ const edt = dt * stScale(e); /* v2.03 상태 효과 */ if (e.type === 'boss') { if (e.kind === 'slimeking') { updateSlimeKing(e, edt); slimeKingStage(e); } else if (e.kind === 'krugash') updateKrugash(e, edt); else if (e.kind === 'ashking') updateAshKing(e, edt); else { updateBoss(e, edt); bossStageCheck(e); } } else if (e.hitStun > 0 && e.state === 'chase') hitStunTick(e, edt); else { e.hitStun = 0; engDecoyUpd(e, edt); } }
    for (let i = fxE0; i < G.fx.length; i++) G.fx[i].en = 1; for (let i = ptE0; i < G.parts.length; i++) G.parts[i].en = 1;
    weaponTick(pdt); // v2.03 무기 기술
    const P = G.player;
    const live = G.enemies.filter(e => !e.dead && !isDummy(e)); // v2.04 허수아비는 밀리지 않음
    for (let i = 0; i < live.length; i++) {
      const a = live[i];
      for (let j = i + 1; j < live.length; j++) {
        const b = live[j]; if (a.crewOf === b || b.crewOf === a || (a.crewOf && a.crewOf === b.crewOf)) continue; // v3.33 거치 무기 병사: 자기 무기 · 같은 무기 병사와는 밀지 않음
        const d = dist(a, b), m = a.r + b.r;
        if (d < m && d > 0.01) { const push = (m - d) / 2, ux = (a.x - b.x) / d, uy = (a.y - b.y) / d; if (a.type !== 'boss' && a.type !== 'flag') { a.x += ux * push; a.y += uy * push; } if (b.type !== 'boss' && b.type !== 'flag') { b.x -= ux * push; b.y -= uy * push; } }
      }
      if (!P.dead && P.state !== 'dodge' && P.state !== 'charge') {
        const d = dist(a, P), m = a.r + P.r - 2;
        if (d < m && d > 0.01) { const ux = (P.x - a.x) / d, uy = (P.y - a.y) / d; P.x += ux * (m - d); P.y += uy * (m - d); }
      }
      if (a.type !== 'crow' && !(a.type === 'boss' && (a.kind === 'krugash' || a.state === 'jump' || a.z > 0))) solveObs(a, a.r);
      a.x = clamp(a.x, A.x0 + a.r, A.x1 - a.r); a.y = clamp(a.y, A.y0 + a.r, A.y1 - a.r);
    }
    G.enemies = G.enemies.filter(e => !e.dead || e.type === 'boss');
    squeezeTick(dt); // v2.40 크루가쉬 3단계 방책
    engTick(dt); engTryOpen(); // v2.41 빛의 각인
    G.tele = G.tele.filter(t => !t.oa || (t.owner && !t.owner.dead && t.owner.state === 'seq'));
    G.tele = G.tele.filter(t => !t.oSt || (t.owner && !t.owner.dead && t.oSt.includes(t.owner.state))); /* v3.65 공격이 끊기면 예고도 지움 */
    for (const t of G.tele) {
      t.t += dt * (t.owner ? stScale(t.owner) : 1) * engTeleRate(t); // v2.03 둔화·기절이면 예고도 같이
      if (t.pin) { const Q = t.owner && t.owner.air; if (Q) { t.x = Q.x1; t.y = Q.y1; } }
      if (t.owner && !t.owner.dead && t.follow && t.t < t.dur * 0.6) { t.x = t.owner.x; t.y = t.owner.y; t.ang = angTo(t.owner, P); if (t.owner.sw == null && t.owner.blade) t.owner.bladeTarget = t.ang - ((t.owner.step % 2 ? 1 : -1) * t.owner.face) * 115 * DEG; }
      if (t.track && t.t < t.dur - 0.6) { t.x += (P.x - t.x) * Math.min(1, dt * 6); t.y += (P.y - t.y) * Math.min(1, dt * 6); }
    }
    const fxE1 = G.fx.length, ptE1 = G.parts.length;
    const fired = G.tele.filter(t => t.t >= t.dur);
    G.tele = G.tele.filter(t => t.t < t.dur);
    for (const t of fired) {
      if (t.shape !== 'spawn' && t.shape !== 'line' && !t.noImpact) G.fx.push({ kind: 'impact', shape: t.shape, x: t.x, y: t.y, r: t.r, ang: t.ang, arc: t.arc, t: t.heavy ? 0.3 : 0.2, max: t.heavy ? 0.3 : 0.2, mark: t.mark });
      if (isKrug(t.owner) && !t.owner.dead && t.shape !== 'line' && t.shape !== 'spawn' && t.ff !== false) krugHitShape(t, t.owner.atk * 0.8, t.owner);
      t.onFire && t.onFire(t);
      engTeleFired(t); // v2.41 붉은 표적판
    }
    for (const h of G.hazards) {
      h.t -= dt;
      if (Math.hypot(P.x - h.x, P.y - h.y) < h.r + P.r - 3) { h.tick -= dt; if (h.tick <= 0) { h.tick = 0.5; hurtPlayer(4, null, false, true); } }
    }
    G.hazards = G.hazards.filter(h => h.t > 0);
    updateVortex(dt);
    for (let i = fxE1; i < G.fx.length; i++) G.fx[i].en = 1; for (let i = ptE1; i < G.parts.length; i++) G.parts[i].en = 1;
    for (const p of G.parts) {
      const qd = p.en ? dt : pdt; p.t -= qd; p.x += p.vx * qd; p.y += p.vy * qd; p.vy += (p.g || 0) * qd; p.vx *= 0.96; // v5.01 적이 만든 것만 적 시간으로 // v1.85 g 없는 파티클이 NaN 되던 것
      if (p.floor && p.y > p.floor && p.g > 0) { if (p.c === '#8f1418' || p.c === '#a3161c') { dg.fillStyle = 'rgba(100,10,16,.6)'; dg.fillRect(Math.round(p.x) & ~1, Math.round(p.y) & ~1, 2, 2); } p.t = 0; }
    }
    { let j = 0; const A_ = G.parts; for (let i = 0; i < A_.length; i++) if (A_[i].t > 0) A_[j++] = A_[i]; A_.length = j; if (j > 420) A_.splice(0, j - 420); } // v1.78 새 배열 없이 정리 + 상한 420
    for (const n of G.nums) { const dt = pdt; n.t -= dt; n.pop = Math.max(0, (n.pop || 0) - dt); n.x += (n.vx || 0) * dt; n.vx = (n.vx || 0) * Math.pow(0.02, dt); n.vy = (n.vy == null ? -24 : Math.min(-14, n.vy + 160 * dt)); n.y += n.vy * dt; } // v5.01 피해 숫자는 주인공 시간
    if (G.combo && G.combo.n > 0) { G.combo.t -= dt; if (G.combo.t <= 0) G.combo.n = 0; }
    if (G.corpses) { for (const c of G.corpses) updateCorpse(c, dt); G.corpses = G.corpses.filter(c => c.t > 0); }
    G.nums = G.nums.filter(n => n.t > 0);
    const dt0 = dt;
    for (const f of G.fx) { const dt = f.en ? dt0 : pdt; f.t -= dt; if (f.grow) f.r += f.grow * dt; if (f.kind === 'spark') { f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * dt; } } // v5.01 적이 만든 이펙트만 적 시간
    G.fx = G.fx.filter(f => f.t > 0);
    for (const d of G.drops) d.t += dt;
    updateLoot(pdt);
    updateMProj(pdt); updateMeteor(pdt);
    P.hpBack += (P.hp - P.hpBack) * Math.min(1, rdt * 3);
  }


  // ---------------------------------------------------------------- 렌더
  // 텔레그래프: 바닥(어둠 아래) + 발광(조명 위) 두 단계로 그린다
  function telePath(t, k = 1) {
    ctx.beginPath();
    if (t.shape === 'circle' && t.inner) { ctx.arc(t.x, t.y, Math.max(0.1, t.inner + (t.r - t.inner) * k), 0, TAU); ctx.moveTo(t.x + t.inner, t.y); ctx.arc(t.x, t.y, t.inner, TAU, 0, true); } // v3.58 도넛 (몸 쪽이 빈 원)
    else if (t.shape === 'circle') ctx.arc(t.x, t.y, Math.max(0.1, t.r * k), 0, TAU);
    else if (t.shape === 'cone') { ctx.moveTo(t.x, t.y); ctx.arc(t.x, t.y, Math.max(0.1, t.r * k), t.ang - t.arc / 2, t.ang + t.arc / 2); ctx.closePath(); }
    else if (t.shape === 'line') {
      const ux = Math.cos(t.ang), uy = Math.sin(t.ang), nx = -uy * t.w / 2, ny = ux * t.w / 2, L = t.len * k;
      ctx.moveTo(t.x + nx, t.y + ny); ctx.lineTo(t.x + ux * L + nx, t.y + uy * L + ny); ctx.lineTo(t.x + ux * L - nx, t.y + uy * L - ny); ctx.lineTo(t.x - nx, t.y - ny); ctx.closePath();
    }
  }

  function teleFront(t, p) {
    ctx.beginPath();
    if (t.shape === 'circle') ctx.arc(t.x, t.y, Math.max(0.1, t.inner ? t.inner + (t.r - t.inner) * p : t.r * p), 0, TAU);
    else if (t.shape === 'cone') ctx.arc(t.x, t.y, Math.max(0.1, t.r * p), t.ang - t.arc / 2, t.ang + t.arc / 2);
    else if (t.shape === 'line') { const ux = Math.cos(t.ang), uy = Math.sin(t.ang), cx = t.x + ux * t.len * p, cy = t.y + uy * t.len * p; ctx.moveTo(cx - uy * t.w / 2, cy + ux * t.w / 2); ctx.lineTo(cx + uy * t.w / 2, cy - ux * t.w / 2); }
  }

  function teleEdgePoint(t) {
    if (t.shape === 'circle') { const a = rand(0, TAU); return { x: t.x + Math.cos(a) * t.r, y: t.y + Math.sin(a) * t.r }; }
    if (t.shape === 'cone') { const a = t.ang + rand(-t.arc / 2, t.arc / 2); return { x: t.x + Math.cos(a) * t.r, y: t.y + Math.sin(a) * t.r }; }
    const k = rand(0, 1), sd = Math.random() < 0.5 ? 1 : -1;
    return { x: t.x + Math.cos(t.ang) * t.len * k - Math.sin(t.ang) * t.w / 2 * sd, y: t.y + Math.sin(t.ang) * t.len * k + Math.cos(t.ang) * t.w / 2 * sd };
  }

  // 직선 예고(돌진선 등)의 양끝을 디더링으로 흐리게 (v0.80): 가운데는 그대로, 끝 쪽 F px는 2px 칸 베이어 디더로 점점 성기게 잘라낸 클립 안에 그린다
  function withLineFade(t, draw) {
    const F = Math.min(72, t.len * 0.3), W = t.w / 2 + 16, ux = Math.cos(t.ang), uy = Math.sin(t.ang), nx = -uy, ny = ux;
    ctx.save(); ctx.beginPath();
    const P4 = (u0, u1) => { ctx.moveTo(t.x + ux * u0 + nx * W, t.y + uy * u0 + ny * W); ctx.lineTo(t.x + ux * u1 + nx * W, t.y + uy * u1 + ny * W); ctx.lineTo(t.x + ux * u1 - nx * W, t.y + uy * u1 - ny * W); ctx.lineTo(t.x + ux * u0 - nx * W, t.y + uy * u0 - ny * W); ctx.closePath(); };
    if (t.len > F * 2) P4(F, t.len - F);
    for (const [ua, ub, dir] of [[-6, F, 1], [t.len - F, t.len + 26, -1]]) {
      const cs = [[ua, -W], [ua, W], [ub, -W], [ub, W]].map(([u, v]) => [t.x + ux * u + nx * v, t.y + uy * u + ny * v]);
      const x0 = Math.floor(Math.min(...cs.map(c => c[0])) / 2) * 2, x1 = Math.max(...cs.map(c => c[0])), y0 = Math.floor(Math.min(...cs.map(c => c[1])) / 2) * 2, y1 = Math.max(...cs.map(c => c[1]));
      for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) {
        const dx = x + 1 - t.x, dy = y + 1 - t.y, u = dx * ux + dy * uy, v = dx * nx + dy * ny; if (u < ua || u > ub || Math.abs(v) > W) continue;
        const k = dir > 0 ? (u + 6) / (F + 6) : (t.len + 26 - u) / (F + 26); if (dith(x >> 1, y >> 1, Math.min(1, k * 1.05))) ctx.rect(x, y, 2, 2);
      }
    }
    ctx.clip(); draw(); ctx.restore();
  }

  function drawTele(t) {
    if (t.shape === 'line' && !t.fading) { t.fading = true; withLineFade(t, () => drawTele(t)); t.fading = false; return; }
    const p = clamp(t.t / t.dur, 0, 1);
    ctx.save();
    if (t.shape === 'spawn') {
      const k = 0.5 + p * 0.7, c = t.portal ? '120,170,255' : '150,60,180';
      ctx.fillStyle = `rgba(20,6,26,${0.5 + p * 0.4})`;
      ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * k, t.r * 0.45 * k, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(${c},${0.4 + p * 0.5})`; ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) { const a = time * 3 + i / 8 * TAU; ctx.fillStyle = `rgba(${c},${0.5 + p * 0.5})`; ctx.fillRect(Math.round(t.x + Math.cos(a) * t.r * k * 1.15), Math.round(t.y + Math.sin(a) * t.r * 0.5 * k * 1.15), 2, 1); }
      ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * k, t.r * 0.45 * k, 0, 0, TAU); ctx.stroke();
      if (Math.random() < 0.5) G.parts.push({ x: t.x + rand(-t.r, t.r) * 0.7, y: t.y, vx: 0, vy: -rand(20, 50), t: 0.5, c: t.portal ? '#9cc1ea' : '#5a1f78', g: 0, glow: !!t.portal });
      ctx.restore(); return;
    }
    if (t.mark) { drawMarkTele(t, p); ctx.restore(); return; }
    if (t.weak) { drawWeakTele(t, p); ctx.restore(); return; }
    if (isBossTele(t)) { drawBossTele(t, p); ctx.restore(); return; }
    const col = t.mark ? '120,30,170' : '170,10,20';
    ctx.fillStyle = `rgba(${col},${0.22 + 0.16 * p})`; telePath(t); ctx.fill();
    // 내부 경고 빗금 (흐름)
    telePath(t); ctx.clip();
    const R = (t.shape === 'line' ? t.len : t.r) + 20, off = (time * 40) % 14;
    ctx.strokeStyle = `rgba(${t.mark ? '170,70,230' : '230,30,40'},${0.18 + 0.22 * p})`; ctx.lineWidth = 4;
    for (let d = -R * 2; d < R * 2; d += 14) { ctx.beginPath(); ctx.moveTo(t.x + d + off - R, t.y - R); ctx.lineTo(t.x + d + off + R, t.y + R); ctx.stroke(); }
    // 차오르는 진행도
    ctx.fillStyle = `rgba(${t.mark ? '160,60,220' : '220,25,30'},${0.25 + 0.35 * p})`; telePath(t, p); ctx.fill();
    ctx.restore();
  }


  // ---------------------------------------------------------------- 화면 맞춤
  var fitW = 0, fitH = 0, fitTick = 0;
 // enableTouch가 먼저 fit을 부를 수 있어 var/function으로 끌어올린다
  function viewW() { return window.visualViewport ? visualViewport.width : innerWidth; }

  function viewH() { return window.visualViewport ? visualViewport.height : innerHeight; }

  // 조준 커서: 흰 십자 + 금색 안쪽 끝 + 검은 두꺼운 외곽선 — 어두운 바닥·밝은 이펙트 어디서든 보이게. 게임 화면 배율에 맞춰 1칸 = 게임 2px (도트 칸과 같은 굵기)
  const AIM_CUR = (() => { const N = 11, c = 5, g = Array.from({ length: N }, () => Array(N).fill('.'));
    g[c][c] = 'W'; for (let d = 2; d <= 4; d++) { const ch = d === 2 ? 'Y' : 'W'; g[c][c + d] = g[c][c - d] = g[c + d][c] = g[c - d][c] = ch; }
    const out = g.map(r => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.') { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((g[y + dy] || [])[x + dx] && g[y + dy][x + dx] !== '.') out[y][x] = 'k'; }
    return { rows: out, N, c }; })();

  let aimCurKey = '';

  function setAimCursor(s, dpr) {
    const cell = Math.max(2, Math.round(s * dpr * 2)), key = cell + '|' + dpr; if (key === aimCurKey) return; aimCurKey = key;
    const { rows, N, c } = AIM_CUR, pal = { k: '#0a0608', W: '#fff3d8', Y: '#ffd34d' }, [cc, g] = mkCanvas(N * cell, N * cell);
    rows.forEach((r, y) => r.forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * cell, y * cell, cell, cell); } }));
    const u = cc.toDataURL(), hs = Math.round((c + 0.5) * cell / dpr), sz = N * cell / dpr;
    if (sz > 128) return; // 브라우저 커서 최대 크기
    cv.style.cursor = dpr === 1 ? `url(${u}) ${hs} ${hs}, crosshair` : `-webkit-image-set(url(${u}) ${dpr}x) ${hs} ${hs}, url(${u}) ${hs} ${hs}, crosshair`;
  }

  function fit() {
    fitW = viewW(); fitH = viewH();
    const fitS = Math.min(fitW / VW, fitH / VH), dpr = window.devicePixelRatio || 1;
    // v1.07: 2px 칸 하나가 모니터 픽셀 정수 개가 되게 (윈도 배율 125%·150% 포함). 0.25 단위 CSS 배율이면 칸이 3·4px로 섞여 움직일 때 우글거림
    const dev = Math.max(1, Math.floor(fitS * dpr * 2) / 2);
    let s = typeof TOUCH !== 'undefined' && TOUCH.on ? fitS : dev / dpr; // 모바일은 화면에 꽉 차게
    if (window.PX1_ON) s = 0.5 / dpr; // v3.19 1px 도트 보기(F7): 도트 한 칸 = 모니터 픽셀 하나 → 화면이 384×216 그대로
    const wrap = $('wrap');
    wrap.style.width = `${VW * s}px`; wrap.style.height = `${VH * s}px`;
    cv.style.width = `${VW * s}px`; cv.style.height = `${VH * s}px`;
    $('ui').style.transform = `scale(${s})`;
    setAimCursor(s, dpr);
    if (typeof TOUCH !== 'undefined' && TOUCH.on) {
      const u = Math.max(0.75, Math.min(1.35, fitH / 400)), side = (fitW - VW * s) / 2;
      const t = $('touch'); t.style.setProperty('--u', u.toFixed(3)); t.classList.toggle('side', side >= 46 * u);
    }
  }

  addEventListener('resize', fit);
 addEventListener('orientationchange', () => { fit(); setTimeout(fit, 250); setTimeout(fit, 700); });

  if (window.visualViewport) visualViewport.addEventListener('resize', fit);

  fit();


  // ---------------------------------------------------------------- 성능 측정 (F8 켜기/끄기 · F9 화면 도트화 단계 켜기/끄기) — 실제 PC에서 어디가 무거운지 보는 용도
  const PERF = { on: false, noPP: false, n: 0, fr: 0, up: 0, rd: 0, pp: 0, li: 0, mx: 0, prev: 0, t0: 0, el: null };

  function perfTick(now, a, b) {
    const e = performance.now(), gap = PERF.prev ? now - PERF.prev : 16.7; PERF.prev = now;
    PERF.n++; PERF.fr += gap; PERF.up += b - a; PERF.rd += e - b; if (gap > PERF.mx) PERF.mx = gap;
    if (now - PERF.t0 < 1000) return;
    const n = PERF.n, f = v => (v / n).toFixed(1);
    PERF.el.textContent = STR('engine.loop.perfTick.1', Math.round(1000 / (PERF.fr / n)), PERF.mx.toFixed(0), f(PERF.up), f(PERF.rd), PERF.noPP ? '끔' : f(PERF.pp), f(PERF.li), PERF.noPP ? '끔' : '켬');
    PERF.n = 0; PERF.fr = PERF.up = PERF.rd = PERF.pp = PERF.li = PERF.mx = 0; PERF.t0 = now;
  }

  addEventListener('keydown', e => {
    if (e.key !== 'F8' && e.key !== 'F9') return; e.preventDefault();
    if (!PERF.el) { const d = document.createElement('div'); d.style.cssText = "position:absolute;left:50%;top:2px;transform:translateX(-50%);z-index:80;padding:1px 5px;background:#000;color:#9fe870;font-family:'Galmuri7';font-size:8px;white-space:nowrap;pointer-events:none"; $('ui').appendChild(d); PERF.el = d; }
    if (e.key === 'F8') { PERF.on = !PERF.on; PERF.t0 = 0; PERF.prev = 0; PERF.el.style.display = PERF.on ? '' : 'none'; PERF.el.textContent = STR('engine.loop.top.1'); if (!PERF.on) PERF.noPP = false; }
    else if (PERF.on) PERF.noPP = !PERF.noPP;
  });

;


'use strict';

// 잿빛 왕관 원정대 — 17_main.js : 메인 루프 시작, 디버그(__proto), 전서·스테이지 진입 양피지

  // ---------------------------------------------------------------- 루프
  let last = performance.now();

  const FRAME_MS = 1000 / 60;
 let nextDue = 0;
 // 60프레임 고정: 주사율이 높은 모니터(120·144Hz)에서도 초당 60번만 계산·그리기
  let ZONE_ON = false; // v5.09
  function frame(now) {
    if (now < nextDue - 1.5) { requestAnimationFrame(frame); return; } // 아직 다음 프레임 차례가 아님
    nextDue = Math.max(nextDue + FRAME_MS, now - FRAME_MS / 2); // 평균 60을 유지 (늦었으면 따라잡으려 몰아 그리지 않음)
    const gap = now - last; last = now;
    let dt = gap > 12 && gap < 22 ? 1 / 60 : Math.min(0.05, gap / 1000); if (G && G.entryDt) { G.entryDt = false; dt = 1 / 60; } // v2.35 방 들어온 직후 순간이동처럼 보이는 점프 방지 // 60 근처면 딱 1/60초로 — 프레임마다 이동 거리가 같아 2px 칸 이동이 고르게 보임
    const pf0 = PERF.on ? performance.now() : 0;
    try { update(dt); } catch (err) { console.error(err); }
    try { const P = G && G.player, want = !!(P && P.counterT > 0 && !P.dead && mode === 'play'); if (want !== ZONE_ON) { ZONE_ON = want; if (window.AudioSys && window.AudioSys.zone) window.AudioSys.zone(want); if (!want && P && !P.dead && mode === 'play') sfx('zoneOut'); } } catch (err) { console.error(err); } // v5.09 역습 동안 배경음 먹먹 · 끝나면 「슉」 하고 돌아옴
    const pf1 = PERF.on ? performance.now() : 0;
    try { render(); } catch (err) { console.error(err); for (let i = 0; i < 64; i++) ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } // v2.40 그리다 오류가 나도 save가 쌓여 화면이 어두워지거나 UI가 어긋나지 않게
    if (PERF.on) perfTick(now, pf0, pf1);
    try { hud(); updatePeek(); touchHud(); if (++fitTick % 30 === 0 && (viewW() !== fitW || viewH() !== fitH)) fit(); } catch (err) { console.error(err); } // v1.78 창 크기는 이벤트 + 30프레임마다만 (매 프레임 읽으면 레이아웃 재계산)
    requestAnimationFrame(frame);
  }

  titleMats();

  try { if (sessionStorage.getItem('acr_reset_done')) { sessionStorage.removeItem('acr_reset_done'); const b = document.querySelector('#tmMain [data-act="reset"]'); if (b) b.textContent = STR('engine.loop.top.2'); } } catch (e) { /* 무시 */ }
 // v2.86 저장 초기화 뒤 새로 불러왔음을 표시
  requestAnimationFrame(frame);


  window.__proto = { TRUTH, get dlv() { return DLV; }, set dlv(v) { DLV = v; DGC.clear(); }, dRadial: (...a) => dRadial(...a), get dither() { return DITHER_ON; }, set dither(v) { DITHER_ON = !!v; LIGHT_DITH = !!v; }, get lightDith() { return LIGHT_DITH; }, set lightDith(v) { LIGHT_DITH = !!v; }, get lightGL() { return !!(LGL && !LGL.off && LIGHT_GL); }, set lightGL(v) { LIGHT_GL = !!v; }, wmIntro: () => wmStart(), get wmReady() { return WM.ready; }, spawnInv: (k, x, y) => { invInit(); const e = makeEnemy(k, x, y); G.enemies.push(e); return e; }, spawnPanda: (x, y) => { invInit(); const e = makeEnemy("panda", x, y); G.enemies.push(e); return e; }, invade: { markInvader, startInvasion }, art4: () => ({ genMeltKing, genBell, genWallBlock, KING4, BELL4, STONE4, ashCap, gCanvas, propCanvas, withSeed }), set opt(v) { OPT = v; }, get opt() { return OPT; }, renderAt: (t, seed) => { const t0 = time; time = t; withSeed(seed || 7, () => { render(); }); time = t0; return document.getElementById('game').toDataURL(); }, setMode: m => { mode = m; }, sr: { SR, srPal, gCanvas }, camS: () => [CAMX, CAMY], spr: { sprite, drawSprite, drawBlade, BLADES, get ctx() { return ctx; } }, artk: { genHedge, genWallBlock, genPalisade, LEAF, STONE, PEN_PAL, gCanvas, withSeed }, WEAP, fxt: { chainBolt, ghostSword, fireWave, gearOnKill, gearOnHurt, fxRing, nearFoes, damageEnemy, killEnemy, gxNova, gxThorns, gxCoins, gxCrit, gxExec, gxSpurt, gxFocus, gxIgnite, gxOrbs }, gear: { makeItem, spawnLoot, openForge, EFX, SETS, CURSES, setCount, recalc: () => { G.stats = calcStats(G.buffs); } }, get G() { return G; }, get cam() { return cam; }, get fxs() { return { shake, zoomK }; }, get mode() { return mode; }, start, SAVE: () => SAVE, mk: makeEnemy, stage3: () => { G.stage = 3; G.last = 3; G.ash = []; newDungeon(); }, orc: { ORC_SPEC, orcSprite, genOrcBody, rotW }, inv: { open: openInv, close: closeInv, equipNow, statsIf, makeItem, get sel() { return invSel; } }, choose: chooseClass, ui: { result: w => showResult(w), openSelect: () => openSelect(), rest: () => openRest() }, dbg: { get ICON32() { return ICON32; }, pen: (wc, hc, k) => gCanvas(genPalisade(wc, hc, k).g, PEN_PAL), propCv: n => { ensureOrcProps(); return propCanvas(n); }, floorCv: () => fg.canvas, MAPS, PAL, sprite, propRect, navFlood, navIdx, get CENTER() { return { x: CX, y: CY - 10, r: CLEAR_R }; }, artCache, DOOR, doorIn, doorState, hitCrack, crackPoint, enterRoom, goRoom, newDungeon: () => { G.dun = genDungeon(G.stage); G.dun.cur = null; enterRoom(G.dun.start, null); }, get mode() { return mode; } } };


  // ================================================================
  // 전서(캐릭터 전기) & 스테이지 입장 양피지 서사 시스템
  // ================================================================
  SAVE.chronicle = SAVE.chronicle || {};


'use strict';

// 잿빛 왕관 원정대 — 34_px1.js : v3.19 1px 도트 보기 (F7 · 주소 끝 ?px1)
// 게임은 도트 한 칸을 2px로 그린다(768×432). 이 보기를 켜면 다 그린 화면을 384×216(한 칸 = 1px)으로 줄이고, 창도 모니터 픽셀 384×216 크기로 줄여 키우지 않고 그대로 보여 준다.
// 그림 · 게임 규칙은 그대로이고 보여 주는 단계만 바뀐다. HUD(체력 · 스킬 칸 · 글자 상자)도 같은 비율로 작아진다.
  const PX1 = (() => {
    const c = document.createElement('canvas'); c.id = 'px1'; c.width = VW / 2; c.height = VH / 2;
    Object.assign(c.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', imageRendering: 'pixelated', pointerEvents: 'none', display: 'none' });
    cv.insertAdjacentElement('afterend', c);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const tag = document.createElement('div'); tag.textContent = STR('engine.loop.top.3');
    Object.assign(tag.style, { position: 'absolute', right: '0', top: '-22px', whiteSpace: 'nowrap', padding: '2px 6px', background: 'rgba(11,10,14,.8)', color: '#f0d080', border: '1px solid #8a6a2a', font: '10px Galmuri9, monospace', pointerEvents: 'none', display: 'none', zIndex: 50 });
    cv.parentElement.appendChild(tag);
    let on = false;
    const set = v => { on = !!v; window.PX1_ON = on; c.style.display = on ? 'block' : 'none'; tag.style.display = on ? 'block' : 'none'; if (typeof fit === 'function') fit(); try { localStorage.setItem('acr_px1', on ? '1' : '0'); } catch (e) {} };
    // 칸은 짝수 좌표에 2×2로 찍혀 있으므로 가장 가까운 점을 고르는 축소로 한 칸이 한 점이 된다
    const draw = () => { if (!on) return; g.clearRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0, VW, VH, 0, 0, c.width, c.height); };
    let init = /[?&]px1\b/.test(location.search); try { if (!init && localStorage.getItem('acr_px1') === '1') init = true; } catch (e) {}
    set(init);
    window.addEventListener('keydown', e => { if (e.key === 'F7') { e.preventDefault(); set(!on); } });
    return { draw, set, get on() { return on; } };
  })();

  { const r0 = render; render = function () { r0.apply(this, arguments); PX1.draw(); }; }

;

