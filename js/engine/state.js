'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/state.js — v4.26 코드 재분류 (옛 core.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 저장
  const SAVE_KEY = 'acr_proto_v1';

  const blankSave = () => ({ inv: [], equip: {}, equipBy: { knight: {}, ranger: {}, mage: {}, priest: {}, gunner: {} }, mats: { iron: 0, crystal: 0 }, gold: 0, runs: 0, clears: 0, nextId: 1, lastCls: 'knight', lastStage: 1 });

  let SAVE = blankSave();

  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.inv) SAVE = Object.assign(blankSave(), s); } catch (e) { /* 저장소 없음 */ }

  // v3.53 캐릭터별 기록 분리 (사용자 결정): 회차(밤) · 원정 완료 · 최고 도달 · 진실 기록 · 수첩 진실 기록 · 「해」를 처음 들음
  //  SAVE.byCls[직업]에 따로 담고, SAVE.runs 같은 이름은 지금 캐릭터(G.cls → 선택 중인 CUR → lastCls) 것을 읽고 쓰는 통로로 바꾼다 (저장 JSON에는 byCls만 남음)
  //  해금 · 업적 누적(rec · unl) · 인벤토리 · 재료는 그대로 함께 씀. 예전 저장의 공용 기록은 마지막으로 고른 직업으로 옮김
  { const PK = ['runs', 'clears', 'clears3', 'clears4', 'best', 'truth', 'noteTruth', 'sunKnown'], C5 = ['knight', 'ranger', 'mage', 'priest', 'gunner'];
    if (!SAVE.byCls) { SAVE.byCls = {}; const o = SAVE.byCls[C5.includes(SAVE.lastCls) ? SAVE.lastCls : 'knight'] = {}; for (const k of PK) if (SAVE[k] != null) o[k] = SAVE[k]; }
    for (const c of C5) if (!SAVE.byCls[c]) SAVE.byCls[c] = {};
    const curC = () => { if (typeof G !== 'undefined' && G && G.cls) return G.cls; if (typeof CUR !== 'undefined' && CUR) return CUR; return SAVE.lastCls || 'knight'; };
    const box = () => { const c = curC(); return SAVE.byCls[c] || (SAVE.byCls[c] = {}); };
    for (const k of PK) { delete SAVE[k]; Object.defineProperty(SAVE, k, { get: () => { const v = box()[k]; return v === undefined && (k === 'runs' || k === 'clears') ? 0 : v; }, set: v => { box()[k] = v; }, enumerable: false, configurable: true }); } }

  // 이전 버전 저장 데이터 옮기기: 장착은 기사 것으로, 무기는 기사 무기로
  if (!SAVE.equipBy || !SAVE.equipBy.knight) SAVE.equipBy = { knight: Object.assign({}, SAVE.equip || {}), ranger: {} };

  for (const k of ['knight', 'ranger', 'mage', 'priest', 'gunner']) if (!SAVE.equipBy[k]) SAVE.equipBy[k] = {};

  SAVE.inv.forEach(it => { if (it.slot === 'weapon' && !it.cls) it.cls = 'knight'; if (it.lv == null) it.lv = 0; if (it.fail == null) it.fail = 0; if (it.grade === 'rby' && it.name === 'RBY?') it.name = 'RGB?'; });
 // v2.56 RBY? → RGB?
  if (!SAVE.weaponRolls) SAVE.weaponRolls = {};

  SAVE.inv.forEach(it => { if (it.slot === 'weapon' && it.wk != null && it.grade !== 'rby') { const k = `${it.cls || 'knight'}:${it.wk}`; if (!SAVE.weaponRolls[k]) SAVE.weaponRolls[k] = { val: it.val, opts: (it.opts || []).map(o => ({ ...o })) }; } });

  // v2.00 하트 방식: 방어구(투구·갑옷·장화) 삭제(사용자 결정), 목걸이 주 능력치 HP → 쿨타임 감소, HP·방어 옵션 삭제
  if (!SAVE.v200) {
    const gone = new Set(SAVE.inv.filter(it => ['helm', 'armor', 'boots'].includes(it.slot)).map(it => it.id));
    SAVE.inv = SAVE.inv.filter(it => !gone.has(it.id));
    for (const k in SAVE.equipBy) for (const sk of ['helm', 'armor', 'boots']) delete SAVE.equipBy[k][sk];
    const GM = { common: 1, rare: 1.25, unique: 1.6, legend: 2.1 };
    SAVE.inv.forEach(it => { if (it.slot === 'neck' && it.stat === 'hp') { it.stat = 'cdr'; it.val = Math.round((3 + Math.floor(Math.random() * 4)) * (GM[it.grade] || 1)); } it.opts = (it.opts || []).filter(o => o.k !== 'hpP' && o.k !== 'defP'); });
    SAVE.v200 = true;
  }

  // v2.06 무기에 붙어 있던 효과 옵션·세트 지우기 (무기는 고유 기술만)
  SAVE.inv.forEach(it => { if (it.slot === 'weapon') { it.efx = null; it.set = null; } });

  // v2.07 반지·목걸이 지우기 · 저주 지우기 (저주 보너스 옵션도)
  { const gone = new Set(SAVE.inv.filter(it => it.slot !== 'weapon').map(it => it.id)); SAVE.inv = SAVE.inv.filter(it => !gone.has(it.id));
    for (const k in SAVE.equipBy) for (const sk of ['ring', 'ring2', 'neck', 'helm', 'armor', 'boots']) delete SAVE.equipBy[k][sk];
    SAVE.inv.forEach(it => { if (it.curse) { it.curse = null; it.opts = (it.opts || []).filter(o => !o.cb); it.name = it.name.replace(/^저주받은 /, ''); } }); }

  if (SAVE.gold == null) SAVE.gold = 0;

  // v2.29 해금: 누적 기록(SAVE.rec)으로 추가 유물(나중에 추가 무기)이 열린다
  if (!SAVE.rec) SAVE.rec = {};
 if (!SAVE.unl) SAVE.unl = {};

 // 받침 있으면 a
  const UNLOCKS = [
    { id: 'r:mirror', kind: 'r', key: 'mirror', s: STR('engine.state.UNLOCKS.mirror.s'), rec: 'perfect', n: 150, how: STR('engine.state.UNLOCKS.mirror.how') },
    { id: 'r:glove', kind: 'r', key: 'glove', s: STR('engine.state.UNLOCKS.glove.s'), rec: 'secret', n: 8, how: STR('engine.state.UNLOCKS.glove.how') },
    { id: 'r:oldmap', kind: 'r', key: 'oldmap', s: STR('engine.state.UNLOCKS.oldmap.s'), rec: 'secret', n: 25, how: STR('engine.state.UNLOCKS.oldmap.how') },
    { id: 'r:gravedirt', kind: 'r', key: 'gravedirt', s: STR('engine.state.UNLOCKS.gravedirt.s'), rec: 'nohit', n: 3, how: STR('engine.state.UNLOCKS.gravedirt.how') },
    { id: 'r:horn', kind: 'r', key: 'horn', s: STR('engine.state.UNLOCKS.horn.s'), rec: 'elite', n: 100, how: STR('engine.state.UNLOCKS.horn.how') },
    { id: 'r:coal', kind: 'r', key: 'coal', s: STR('engine.state.UNLOCKS.coal.s'), rec: 'rest', n: 30, how: STR('engine.state.UNLOCKS.coal.how') },
    { id: 'r:twincoin', kind: 'r', key: 'twincoin', s: STR('engine.state.UNLOCKS.twincoin.s'), rec: 'spent', n: 8000, how: STR('engine.state.UNLOCKS.twincoin.how') },
    { id: 'r:cloak', kind: 'r', key: 'cloak', s: STR('engine.state.UNLOCKS.cloak.s'), rec: 'blink', n: 2000, how: STR('engine.state.UNLOCKS.cloak.how') },
    { id: 'r:deadring', kind: 'r', key: 'deadring', s: STR('engine.state.UNLOCKS.deadring.s'), rec: 'death', n: 30, how: STR('engine.state.UNLOCKS.deadring.how') },
    { id: 'r:scales', kind: 'r', key: 'scales', s: STR('engine.state.UNLOCKS.scales.s'), rec: 'fullbag', n: 15, how: STR('engine.state.UNLOCKS.scales.how') },
    // v2.36 해금 유물 2차 — 한 판 안의 업적 위주
    { id: 'r:prism', kind: 'r', key: 'prism', s: STR('engine.state.UNLOCKS.prism.s'), rec: 'u_prism', n: 1, how: STR('engine.state.UNLOCKS.prism.how') },
    { id: 'r:brush', kind: 'r', key: 'brush', s: STR('engine.state.UNLOCKS.brush.s'), rec: 'paintall', n: 3, how: STR('engine.state.UNLOCKS.brush.how') },
    { id: 'r:wick', kind: 'r', key: 'wick', s: STR('engine.state.UNLOCKS.wick.s'), rec: 'u_wick', n: 1, how: STR('engine.state.UNLOCKS.wick.how') },
    { id: 'r:droplet', kind: 'r', key: 'droplet', s: STR('engine.state.UNLOCKS.droplet.s'), rec: 'u_drop', n: 1, how: STR('engine.state.UNLOCKS.droplet.how') },
    { id: 'r:lantern', kind: 'r', key: 'lantern', s: STR('engine.state.UNLOCKS.lantern.s'), rec: 'u_lant', n: 1, how: STR('engine.state.UNLOCKS.lantern.how') },
    { id: 'r:duelband', kind: 'r', key: 'duelband', s: STR('engine.state.UNLOCKS.duelband.s'), rec: 'u_duel', n: 1, how: STR('engine.state.UNLOCKS.duelband.how') },
    { id: 'r:glassheart', kind: 'r', key: 'glassheart', s: STR('engine.state.UNLOCKS.glassheart.s'), rec: 'u_glass', n: 1, how: STR('engine.state.UNLOCKS.glassheart.how') },
    { id: 'r:chain', kind: 'r', key: 'chain', s: STR('engine.state.UNLOCKS.chain.s'), rec: 'cstun', n: 300, how: STR('engine.state.UNLOCKS.chain.how') },
    { id: 'r:staff', kind: 'r', key: 'staff', s: STR('engine.state.UNLOCKS.staff.s'), rec: 'u_staff', n: 1, how: STR('engine.state.UNLOCKS.staff.how') },
    { id: 'r:invhorn', kind: 'r', key: 'invhorn', s: STR('engine.state.UNLOCKS.invhorn.s'), rec: 'invader', n: 15, how: STR('engine.state.UNLOCKS.invhorn.how') },
    { id: 'r:candle', kind: 'r', key: 'candle', s: STR('engine.state.UNLOCKS.candle.s'), rec: 'u_candle', n: 1, how: STR('engine.state.UNLOCKS.candle.how') },
    { id: 'r:banner5', kind: 'r', key: 'banner5', s: STR('engine.state.UNLOCKS.banner5.s'), rec: 'cls4', n: 5, how: STR('engine.state.UNLOCKS.banner5.how'), unit: STR('engine.state.UNLOCKS.banner5.unit') },
  ];

  const recOnce = k => { if (!G) return; G.urec = G.urec || {}; if (G.urec[k]) return; G.urec[k] = 1; rec(k); };
 // v2.36 한 판에 한 번만 세는 기록
  { // v2.31 직업마다 레어 3종(3·4·5번) · 유니크 2종(7·8번)은 해금 (사용자 결정)
    const CN = { knight: STR('engine.state.CN.knight'), ranger: STR('engine.state.CN.ranger'), mage: STR('engine.state.CN.mage'), priest: STR('engine.state.CN.priest'), gunner: STR('engine.state.CN.gunner') }, RO = { knight: STR('engine.state.RO.knight'), ranger: STR('engine.state.RO.ranger'), mage: STR('engine.state.RO.mage'), priest: STR('engine.state.RO.priest'), gunner: STR('engine.state.RO.gunner') }, PS = { knight: STR('engine.state.PS.knight'), ranger: STR('engine.state.PS.ranger'), mage: STR('engine.state.PS.mage'), priest: STR('engine.state.PS.priest'), gunner: STR('engine.state.PS.gunner') };
    for (const c in CN) UNLOCKS.push(
      { id: `w:${c}:3`, kind: 'w', key: `${c}:3`, rec: `boss_${c}_1`, n: 1, how: STR('engine.state.top.1', RO[c]), s: STR('engine.state.top.2', RO[c]) },
      { id: `w:${c}:4`, kind: 'w', key: `${c}:4`, rec: `kill_${c}`, n: 300, how: STR('engine.state.top.3', RO[c]), s: STR('engine.state.top.4', RO[c]) },
      { id: `w:${c}:5`, kind: 'w', key: `${c}:5`, rec: `ev_${c}`, n: 20, how: `${CN[c]} ${PS[c]}`, s: STR('engine.state.top.5', CN[c], PS[c]) },
      { id: `w:${c}:7`, kind: 'w', key: `${c}:7`, rec: `boss_${c}_2`, n: 1, how: STR('engine.state.top.6', RO[c]), s: STR('engine.state.top.7', RO[c]) },
      { id: `w:${c}:8`, kind: 'w', key: `${c}:8`, rec: `boss_${c}_3`, n: 1, how: STR('engine.state.top.8', RO[c]), s: STR('engine.state.top.9', RO[c]) });
  }

  const unlocked = id => !!SAVE.unl[id];

  const weaponLocked = (c, i) => UNLOCKS.some(u => u.kind === 'w' && u.key === c + ':' + i && !unlocked(u.id));

  const relicLocked = k => UNLOCKS.some(u => u.kind === 'r' && u.key === k && !unlocked(u.id));

  function unlockCheck() {
    for (const u of UNLOCKS) if (!unlocked(u.id) && (SAVE.rec[u.rec] || 0) >= u.n) {
      SAVE.unl[u.id] = 1; persist();
      const nm = u.kind === 'r' ? RELICS[u.key].n : (() => { const [c, i] = u.key.split(':'); return wcat(c)[+i].name; })();
      if (G) { (G.newUnl = G.newUnl || []).push(u.id); lootFeed(`<b style="color:#ffd34d">${STR('engine.state.unlockCheck.h1', u.kind === 'r' ? STR('engine.state.unlockCheck.1') : STR('engine.state.unlockCheck.2'), nm)}</b>${STR('engine.state.unlockCheck.h2')}`, '#ffd34d', 4500); sfx('legend'); }
    }
  }

  const rec = (k, n) => { SAVE.rec[k] = (SAVE.rec[k] || 0) + (n == null ? 1 : n); unlockCheck(); };

  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* 무시 */ } };


'use strict';

// 잿빛 왕관 원정대 — 03_state.js : 성채 배경, 4장 재 색, 입력, 직업, 아이템, 강화 규칙, 스탯, 게임 상태, 페이즈

  // ---------------------------------------------------------------- v3.20 테스트 모드: 주소 뒤 ?dev 로 한 번 들어오면 이 브라우저에 기억 (?dev=off 로 끔)
  //  켜져 있을 때만 Shift 조합 테스트 키가 동작하고, 화면 왼쪽 아래에 작게 「TEST」 표시
  const DEV = (() => { try { const q = new URLSearchParams(location.search); if (q.has('dev')) { if (q.get('dev') === 'off' || q.get('dev') === '0') localStorage.removeItem('dfag_dev'); else localStorage.setItem('dfag_dev', '1'); }
    return localStorage.getItem('dfag_dev') === '1'; } catch (e) { return false; } })();

  window.DEV = DEV;

  let DEV_LIST = (() => { try { return localStorage.getItem('dfag_devlist') !== '0'; } catch (e) { return true; } })();
 // v3.20 테스트 단축키 목록 열림 (Shift+? 로 열고 닫음 · 기억)
  const DEVK = new Map();
 // v3.20 테스트 단축키 → 설명 (dbgK에 설명을 붙이거나 DEVK.set으로 등록하면 목록에 자동으로 추가)
  if (DEV) addEventListener('DOMContentLoaded', () => { // 오른쪽 아래: 테스트 단축키 목록
    const el = document.createElement('div'); el.id = 'devKeys'; el.className = 'hud pf glass';
    el.style.cssText = 'right:8px;bottom:40px;padding:6px 8px;font:8px/12px Galmuri7,monospace;color:var(--quiet);white-space:nowrap;pointer-events:none;display:none';
    (document.getElementById('ui') || document.body).appendChild(el); let key = '';
    setInterval(() => { const on = typeof mode !== 'undefined' && mode === 'play' && !!G; el.style.display = on ? 'block' : 'none'; if (!on) return;
      const rows = [...DEVK].map(([k, d]) => [k.startsWith('sd') ? (+k.slice(2) >= 1 && +k.slice(2) <= 4 ? '1~4' : k.slice(2)) /* v3.83 Shift+0이 1~4로 묶여 목록에서 안 보이던 문제 */ : k.toUpperCase(), d]).filter((r, i, a) => a.findIndex(q => q[0] === r[0]) === i).sort((p, q) => (p[0] === 'ESC') - (q[0] === 'ESC')), k2 = rows.map(r => r.join()).join('|') + (GOD_MODE ? 1 : 0);
      if (!DEV_LIST) { if (key === 'closed') return; key = 'closed'; el.innerHTML = `<span style="color:#ffe9b0">Shift+?</span>${STR('engine.state.top.h1')}`; return; }
      if (k2 === key) return; key = k2;
      el.innerHTML = `<b style="color:#9fd2ff;font:9px Galmuri9">${STR('engine.state.top.h2')}</b><br>` + rows.map(([k, d]) => `<span style="color:#ffe9b0">Shift+${k}</span> ${d}${k === 'O' && GOD_MODE ? ` <span style="color:#9fd2ff">${STR('engine.state.top.h3')}</span>` : ''}`).join('<br>'); }, 400); });

  if (DEV) addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.textContent = 'TEST';
    b.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:99999;font:9px Galmuri9,monospace;color:#9fd2ff;opacity:.55;letter-spacing:1px;pointer-events:none'; document.body.appendChild(b); });


  // ---------------------------------------------------------------- 입력
  const keys = {};

  const pressed = {};

  const mouse = { x: CX, y: CY, active: 0, down: false };

  // v2.19 한글 입력 상태에서도 키가 먹게: 글자 대신 물리 키 위치(e.code)로 읽는다 (F가 'ㄹ'로 들어오던 문제)
  function keyName(e) { const c = e.code || ''; if (/^Key[A-Z]$/.test(c)) return e.shiftKey ? c[3] : c[3].toLowerCase(); if (/^Digit[0-9]$/.test(c)) return e.shiftKey ? 'sd' + c[5] /* v3.19 Shift+숫자 = 테스트 키 (자판 배열과 무관하게) */ : c[5]; return e.key; }

  addEventListener('keydown', e => {
    initAudio();
    const k = keyName(e).toLowerCase();
    if (!keys[k]) pressed[k] = e.shiftKey ? 'shift' : true; // v1.14 Shift와 같이 눌렸는지 기억 (테스트 키)
    keys[k] = true; IDLE_PING = true;
    if ([' ', 'arrowup', 'arrowdown', 'tab'].includes(k)) e.preventDefault();
  });

  addEventListener('keyup', e => { keys[keyName(e).toLowerCase()] = false; keys[e.key.toLowerCase()] = false; });

  // v1.16 타이틀 음악: 브라우저는 첫 클릭·터치·키 입력 전엔 소리를 못 내게 막음 → 메뉴 버튼이 아니어도 화면 어디든 처음 누르는 순간 타이틀 음악 시작
  for (const t of ['pointerdown', 'touchstart']) addEventListener(t, () => { initAudio(); IDLE_PING = true; }, { capture: true, passive: true });

  cv.addEventListener('mousemove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * VW; mouse.y = (e.clientY - r.top) / r.height * VH; mouse.active = 2.5; IDLE_PING = true;
  });

  cv.addEventListener('mousedown', e => { initAudio(); IDLE_PING = true; if (G && G.cine) { G.cine.click = true; return; } mouse.active = 2.5; if (e.button === 0) { pressed['j'] = true; mouse.down = true; } if (e.button === 2) { pressed['k'] = true; mouse.rdown = true; } });

  cv.addEventListener('contextmenu', e => e.preventDefault());

  addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; if (e.button === 2) mouse.rdown = false; });

  const take = k => { const v = pressed[k]; pressed[k] = false; return v; };


  // ---------------------------------------------------------------- 직업
  const CLASSES = {
    knight: {
      dmgMul: 1.10, /* v4.05 밸런스 1.22 → 1.10 */ n: STR('engine.state.CLASSES.knight.n'), name: STR('engine.state.CLASSES.knight.name'), sub: STR('engine.state.CLASSES.knight.sub'), desc: STR('engine.state.CLASSES.knight.desc'), map: 'hKnight', pal: 'hKnight', ghostPal: 'hKnightGhost', weapon: STR('engine.state.CLASSES.knight.weapon'),
      base: { atk: 20, def: 0, hp: 6, crit: 0.10, spd: 88 }, tier: { atk: STR('engine.state.CLASSES.knight.tier.atk'), crit: STR('engine.state.CLASSES.knight.tier.crit'), spd: STR('engine.state.CLASSES.knight.tier.spd') }, skill: STR('engine.state.CLASSES.knight.skill'), skillCd: 8, awaken: STR('engine.state.CLASSES.knight.awaken'),
      skillD: STR('engine.state.CLASSES.knight.skillD'), awakenD: STR('engine.state.CLASSES.knight.awakenD'),
      atkD: STR('engine.state.CLASSES.knight.atkD'),
    },
    ranger: {
      n: STR('engine.state.CLASSES.ranger.n'), name: STR('engine.state.CLASSES.ranger.name'), sub: STR('engine.state.CLASSES.ranger.sub'), desc: STR('engine.state.CLASSES.ranger.desc'), map: 'hRanger', pal: 'hRanger', ghostPal: 'hRangerGhost', weapon: STR('engine.state.CLASSES.ranger.weapon'),
      base: { atk: 18, def: 0, hp: 6, crit: 0.18, spd: 100 }, tier: { atk: STR('engine.state.CLASSES.ranger.tier.atk'), crit: STR('engine.state.CLASSES.ranger.tier.crit'), spd: STR('engine.state.CLASSES.ranger.tier.spd') }, skill: STR('engine.state.CLASSES.ranger.skill'), skillCd: 7, awaken: STR('engine.state.CLASSES.ranger.awaken'),
      skillD: STR('engine.state.CLASSES.ranger.skillD'), awakenD: STR('engine.state.CLASSES.ranger.awakenD'),
      atkD: STR('engine.state.CLASSES.ranger.atkD'),
    },
    mage: {
      dmgMul: 0.95, /* v4.05 밸런스 0.88 → 0.95 */ n: STR('engine.state.CLASSES.mage.n'), name: STR('engine.state.CLASSES.mage.name'), sub: STR('engine.state.CLASSES.mage.sub'), desc: STR('engine.state.CLASSES.mage.desc'), map: 'hMage', pal: 'hMage', ghostPal: 'hMageGhost', weapon: STR('engine.state.CLASSES.mage.weapon'),
      base: { atk: 24, def: 0, hp: 5, crit: 0.12, spd: 90 }, tier: { atk: STR('engine.state.CLASSES.mage.tier.atk'), crit: STR('engine.state.CLASSES.mage.tier.crit'), spd: STR('engine.state.CLASSES.mage.tier.spd') }, skill: STR('engine.state.CLASSES.mage.skill'), skillCd: 10, awaken: STR('engine.state.CLASSES.mage.awaken'),
      skillD: STR('engine.state.CLASSES.mage.skillD'), awakenD: STR('engine.state.CLASSES.mage.awakenD'),
      atkD: STR('engine.state.CLASSES.mage.atkD'), icons: ['bolt', 'fireball', 'meteor'],
    },
    priest: {
      n: STR('engine.state.CLASSES.priest.n'), name: STR('engine.state.CLASSES.priest.name'), sub: STR('engine.state.CLASSES.priest.sub'), desc: STR('engine.state.CLASSES.priest.desc'), map: 'hPriest', pal: 'hPriest', ghostPal: 'hPriestGhost', weapon: STR('engine.state.CLASSES.priest.weapon'),
      base: { atk: 20, def: 0, hp: 6, crit: 0.08, spd: 90 }, tier: { atk: STR('engine.state.CLASSES.priest.tier.atk'), crit: STR('engine.state.CLASSES.priest.tier.crit'), spd: STR('engine.state.CLASSES.priest.tier.spd') }, skill: STR('engine.state.CLASSES.priest.skill'), skillCd: 12, awaken: STR('engine.state.CLASSES.priest.awaken'),
      skillD: STR('engine.state.CLASSES.priest.skillD'), awakenD: STR('engine.state.CLASSES.priest.awakenD'),
      atkD: STR('engine.state.CLASSES.priest.atkD'), icons: ['mace', 'heal', 'miracle'],
    },
    gunner: {
      dmgMul: 0.65,
      n: STR('engine.state.CLASSES.gunner.n'), name: STR('engine.state.CLASSES.gunner.name'), sub: STR('engine.state.CLASSES.gunner.sub'), desc: STR('engine.state.CLASSES.gunner.desc'), map: 'hGunner', pal: 'hGunner', ghostPal: 'hGunnerGhost', weapon: STR('engine.state.CLASSES.gunner.weapon'),
      base: { atk: 28, def: 0, hp: 5, crit: 0.50, spd: 92 }, tier: { atk: STR('engine.state.CLASSES.gunner.tier.atk'), crit: STR('engine.state.CLASSES.gunner.tier.crit'), spd: STR('engine.state.CLASSES.gunner.tier.spd') }, skill: STR('engine.state.CLASSES.gunner.skill'), skillCd: 8, awaken: STR('engine.state.CLASSES.gunner.awaken'),
      skillD: STR('engine.state.CLASSES.gunner.skillD'), awakenD: STR('engine.state.CLASSES.gunner.awakenD'),
      atkD: STR('engine.state.CLASSES.gunner.atkD'), icons: ['musket', 'shotgun', 'duo'],
    },
  };

  // 삭제된 직업(예: 테스트했던 버서커)의 무기·장착 정보가 저장에 남아 있으면 정리한다
  SAVE.inv = SAVE.inv.filter(it => it.slot !== 'weapon' || !it.cls || CLASSES[it.cls]);

  for (const k in SAVE.equipBy) if (!CLASSES[k]) delete SAVE.equipBy[k];

  if (SAVE.lastCls && !CLASSES[SAVE.lastCls]) SAVE.lastCls = 'knight';

  var CUR = SAVE.lastCls && CLASSES[SAVE.lastCls] ? SAVE.lastCls : 'knight';

  const CL = () => CLASSES[G ? G.cls : CUR];

  const eqOf = cls => SAVE.equipBy[cls || CUR];


  // ---------------------------------------------------------------- 스탯
  const BUFFS = {
    atk: { n: STR('engine.state.BUFFS.atk.n'), d: STR('engine.state.BUFFS.atk.d'), t: STR('engine.state.BUFFS.atk.t') },
    spd: { n: STR('engine.state.BUFFS.spd.n'), d: STR('engine.state.BUFFS.spd.d'), t: STR('engine.state.BUFFS.spd.t') },
    hp: { n: STR('engine.state.BUFFS.hp.n'), d: STR('engine.state.BUFFS.hp.d'), t: STR('engine.state.BUFFS.hp.t') },
    stam: { n: STR('engine.state.BUFFS.stam.n'), d: STR('engine.state.BUFFS.stam.d'), t: STR('engine.state.BUFFS.stam.t') },
    cd: { n: STR('engine.state.BUFFS.cd.n'), d: STR('engine.state.BUFFS.cd.d'), t: STR('engine.state.BUFFS.cd.t') },
  };

  function calcStats(buffs, cls) {
    cls = cls || (G ? G.cls : CUR);
    const B = CLASSES[cls].base;
    const s = { atk: B.atk, def: B.def, hp: B.hp, crit: B.crit, critDmg: 1.5, cdr: 0, spd: B.spd, stamRate: 1, gaugeRate: 1, fx: new Set(), efx: new Set(), sets: {}, set4: new Set(), curse: new Set() };
    let atkP = 0, hpP = 0, defP = 0, spdP = 0;
    for (const ek of EQ_KEYS) {
      const it = SAVE.inv.find(i => i.id === eqOf(cls)[ek]); if (!it || !canEquip(it, cls)) continue;
      const v = itemVal(it);
      if (PCT_STAT[it.stat]) s[it.stat] += v / 100; else if (it.stat === 'atk') s.atk += v;
      for (const o of (it.grade === 'rby' ? rbyOpts().concat(it.opts) : it.opts)) { // v2.40 RGB?는 빛 조각으로 옵션이 붙음
        if (o.k === 'atkP') atkP += o.v; else if (o.k === 'hpP') hpP += o.v; else if (o.k === 'defP') defP += o.v;
        else if (o.k === 'crit') s.crit += o.v / 100; else if (o.k === 'critDmg') s.critDmg += o.v / 100;
        else if (o.k === 'cdr') s.cdr += o.v / 100; else if (o.k === 'spd') spdP += o.v;
      }
      if (it.fx) s.fx.add(it.fx);
      if (it.efx) s.efx.add(it.efx);
      if (it.set) s.sets[it.set] = (s.sets[it.set] || 0) + 1;
      if (it.curse) s.curse.add(it.curse);
    }
    for (const k in s.sets) if (s.sets[k] >= 4) s.set4.add(k);
    if (s.sets.slime >= 2) s.hp += 2; if (s.sets.orc >= 2) atkP += 12; // v2.00 점액왕 2세트: 최대 체력 +1칸 (기사단 2세트는 챕터마다 방패)
    if (s.curse.has('frail')) s.hp -= 2; if (s.curse.has('slow')) spdP -= 12;
    if (buffs.includes('atk')) atkP += 20;
    if (buffs.includes('spd')) spdP += 15;
    if (buffs.includes('hp')) s.hp += 2;
    if (buffs.includes('stam')) s.stamRate = 1.4;
    if (buffs.includes('cd')) { s.cdr += 0.2; s.gaugeRate = 1.25; }
    if (G && cls === G.cls) s.hp += G.heartBonus || 0; // v2.02 하트 그릇·훈장·피의 제단
    /* v2.41 색 단계 수치 효과 → 빛의 각인으로 대체 */ // v2.34 색 단계
    s.pas = pasCalc(cls); { const Q = s.pas; if (Q.atkP) atkP += Q.atkP.v; if (Q.spd) spdP += Q.spd.v; if (Q.crit) s.crit += Q.crit.v / 100; if (Q.critDmg) s.critDmg += Q.critDmg.v / 100; if (Q.cdr) s.cdr += Q.cdr.v / 100; if (Q.gauge) s.gaugeRate *= 1 + Q.gauge.v / 100; } // v2.22 보관 패시브
    if (G && cls === G.cls && G.relics && G.relics.includes('scales')) atkP += 2 * wOwned(cls).length; // v2.29 왕의 저울
    if (G && cls === G.cls && G.relics) { const R = G.relics; if (R.includes('wick')) s.critDmg += 0.1 * Math.min(3, (G.engBuy && G.engBuy.r) || 0); /* v4.61 성난 심지: 모은 빛 단계(옛 구조) 대신 분노 각인을 얻은 횟수 기준 · 최대 30% */ if (R.includes('glassheart')) { s.hp -= 2; atkP += 25; } if (R.includes('banner5')) atkP += Math.min(15, Object.keys(SAVE.unl).length); } // v2.36
    if (G && cls === G.cls && G.relics) { const R = G.relics; if (R.includes('finger')) atkP += 5; if (R.includes('crown')) atkP += 30; if (R.includes('boots')) spdP += 12; if (R.includes('eye')) s.crit += 0.10; if (R.includes('hourglass')) s.cdr += 0.10; } // v2.19 유물 능력치
    if (G && cls === G.cls && G.relics) { const R = G.relics; if (R.includes('shackle')) atkP += 25; if (R.includes('scabbard')) atkP += 35; if (R.includes('blindfold')) s.crit += 0.20; if (R.includes('sandglass')) s.cdr += 0.40; } // v4.86 암거래상 유물 (디메리트는 각자 자리에서)
    if (G && cls === G.cls && typeof BDC !== 'undefined') BDC.statMods(s, (k, v) => { if (k === 'atk') atkP += v; else spdP += v; }); // v3.18 뼈주사위 효과
    s.atk *= 1 + atkP / 100; s.hp = clamp(s.hp, 2, HEART_CAP); s.def = 0; s.spd *= 1 + spdP / 100; // v2.00 체력 = 반 칸 수, 방어력 없음
    s.cdr = Math.min(s.cdr, 0.5); s.crit = Math.min(s.crit, 0.8); s.critDmg = Math.min(s.critDmg, 2.5); /* v1.51 치명 피해 상한 250% */
    return s;
  }


  // ---------------------------------------------------------------- 게임 상태
  var G = null;

  let mode = 'title';
 // title | play | rest | result | pause | wmap(v1.69 챕터 시작 월드맵)
  let hitstop = 0, shake = 0, shakeX = 0, shakeY = 0, slowmo = 0, cslow = 0 /* v5.01 역습: 적만 느리게 */, flashT = 0, flashColor = '#fff', time = 0;

  let zoomK = 0, stopHeat = 0;
 // 타격감: 줌 펀치, 연속 히트스톱 누적(과하게 멈추지 않게)

  // 로그라이크: 장비·재료·골드는 한 번의 원정(런) 동안만 유지된다
  function wipeRunItems() {
    SAVE.inv = []; for (const k of Object.keys(SAVE.equipBy)) SAVE.equipBy[k] = {};
    SAVE.mats = { iron: 0, crystal: 0 }; SAVE.gold = 0;
  }

  function newRun() {
    wipeRunItems();
    G = {
      cls: CUR, stage: 1, last: 4, gold: 0, committed: { gold: 0, iron: 0, crystal: 0 },
      phase: 1, buffs: [], retries: 0, enemies: [], tele: [], parts: [], nums: [], hazards: [], drops: [], fx: [], ash: [], lights: [],
      waves: [], waveIdx: 0, spawning: 0, phaseState: 'intro', phaseT: 0, surviveT: 0, spawnT: 0, hazardT: 0,
      boss: null, bossTime: 300, proj: [], eproj: [], kills: 0, iron: 0, crystal: 0, newItems: [], loot: [], weaponRolls: {}, weaponAcquired: { knight: [], ranger: [], mage: [], priest: [], gunner: [] }, mproj: [], meteor: null, fieldItems: [], frenzyT: 0, bonfire: null, vortex: null, clear: false,
    };
    for (let i = 0; i < (G.stage === 4 ? 65 : 70); i++) G.ash.push(G.stage === 4 ? { x: rand(0, VW), y: rand(0, VH), vx: rand(-4, 4), vy: rand(5, 14), s: 2, a: rand(0.3, 0.8) } : G.stage === 3 ? { x: rand(0, VW), y: rand(0, VH), vx: rand(-5, 5), vy: -rand(8, 22), s: Math.random() < 0.25 ? 2 : 1, a: rand(0.3, 0.85), ff: rand(0, 6) } : G.stage === 1 ? { x: rand(0, VW), y: rand(0, VH), vx: rand(-8, 8), vy: rand(-4, 4), s: Math.random() < 0.3 ? 2 : 1, a: rand(0.3, 0.9), ff: rand(0, 6) } : { x: rand(0, VW), y: rand(0, VH), vx: rand(-6, 6), vy: rand(6, 16), s: Math.random() < 0.2 ? 2 : 1, a: rand(0.2, 0.6) });
    dg.clearRect(0, 0, W, H);
    { const st = makeItem(G.cls, { slot: 'weapon', grade: 'common', wk: 0 }); st.cls = G.cls; SAVE.inv.push(st); SAVE.equipBy[G.cls].weapon = st.id; } // v2.30 런 시작: 직업 커먼 무기 1자루를 들고 출발
    G.pal = { r: 0, b: 0, g: 0 }; engReset(); // v2.41 빛의 각인 G.paintW = null; G.stT0 = time; G.runPerf = 0; G.urec = {}; G.hitStage = 0; palPrev = null; setTimeout(renderPal, 0); // v2.34
    G.stats = calcStats(G.buffs);
    G.player = makePlayer(); chapterArmor();
    SAVE.runs++; persist();
    G.kg = false; G.kgT = 0; G.kgAuto = false; G.kgCls = null; // 상단 안내문 기본 숨김 (H로 토글) · 시작맵 튜토리얼로 대체
    HOME.enter(); // v2.55 캐릭터가 눈을 뜬 시작 장소에서 출발 (출구 → 월드맵 → 1장)
  }

  function makePlayer() {
    const s = G.stats;
    return {
      x: CX, y: CY + 60, r: 7, hp: s.hp, hpBack: s.hp, ang: 0, face: 1, state: 'idle', t: 0,
      combo: 0, comboWin: 0, queued: false, atkAng: 0, swingRel: 0, prevRel: 0, hitSet: new Set(), sign: 1,
      blade: 150 * DEG, trail: [], blade2: 120 * DEG, trail2: [], spin: 0,
      stam: 2, stamT: 0, iframe: 0, dodgeT: 0, dvx: 0, dvy: 0, hurtT: 0, inv: 0,
      chargeCd: [0, 0, 0, 0], chargeHit: new Set(), gauge: 0, reload: 0, ammo: 5, mana: 100, recoil: 0, poisonT: 0, poisonTick: 0, poisonDmg: 0, shieldT: 0, miracleT: 0, boltN: 0, awakenT: 0, critNext: false, dead: false, deadT: 0, walk: 0, moving: false,
    };
  }


  // ---------------------------------------------------------------- 페이즈
  const PHASES = {
    1: [[['ghoul', 4]], [['ghoul', 3], ['crow', 3]]],
    2: [[['ghoul', 3], ['dog', 2]], [['ghoul', 3], ['bloat', 2], ['crow', 2]]],
    3: [[['ghoul', 4], ['cultist', 2]], [['crow', 4], ['dog', 2], ['bloat', 1]]],
    4: [[['exec', 1], ['ghoul', 3], ['cultist', 1]], [['mother', 1], ['crow', 2]]], // v2.33 엘리트 2
    6: [[['ghoul', 4], ['dog', 2], ['bloat', 2]], [['ghoul', 3], ['cultist', 3], ['crow', 2]], [['ghoul', 5], ['dog', 2], ['cultist', 1]]],
    7: [[['mother', 1], ['ghoul', 2]], [['dog', 3], ['cultist', 2]], [['ghoul', 4], ['crow', 3], ['cultist', 2]]],
    8: [[['ghoul', 5], ['dog', 3], ['bloat', 2]], [['crow', 4], ['cultist', 3], ['bloat', 2]], [['exec', 1], ['ghoul', 3], ['cultist', 1]]],
    9: [[['exec', 1], ['dog', 2], ['cultist', 1]], [['mother', 1], ['crow', 3], ['cultist', 1]]],
  };

  function phaseLabel(p) {
    if (p === 5) return STR('engine.state.phaseLabel.1');
    if (p === 10) return STR('engine.state.phaseLabel.2');
    if (p === 4 || p === 9) return STR('engine.state.phaseLabel.3');
    if (p >= 6 && p <= 8) return STR('engine.state.phaseLabel.4');
    return STR('engine.state.phaseLabel.5');
  }

;

