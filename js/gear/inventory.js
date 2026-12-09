'use strict';
// 던리스: 잿빛 왕관 원정대 · js/gear/inventory.js — v4.26 코드 재분류 (옛 frame.js, misc_fx.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 장비 · 인벤토리 (v0.52)
  // 장비 아이콘: 캐릭터와 같은 2px 칸 도트 (검은 외곽선, 왼쪽 위 빛, 등급색 포인트)
  const ITEM_ICON = {
    helm: ['....hhhh....', '..hhllllld..', '.hllggggldd.', '.hlllllllld.', 'hllllllllldd', 'hlDDDDDDDDld', 'hllDllDlDldd', 'hllllllllldd', '.hllllllldd.', '.hld....ldd.', '.hd......dd.'],
    armor: ['..hh....dd..', '.hllh..dlld.', 'hllllhhllldd', 'hlllggggllld', 'hllllggllldd', '.hllllllldd.', '.hlllllllld.', '.hllDDDDlld.', '.hlllllllld.', '..hlllllld..', '..ggggggGG..'],
    boots: ['..hhhh......', '..hlld......', '..hlld......', '..hlld......', '..ggGG......', '..hlld......', '..hllldd....', '..hllllllld.', '..hlllllllld', '..DDDDDDDDDD'],
    ring: ['....gggg....', '...gGhhGg...', '....GggG....', '...yy..YY...', '..yy....YY..', '..y......Y..', '..y......Y..', '..yy....YY..', '...yy..YY...', '....YYYY....'],
    neck: ['y..........Y', '.y........Y.', '..y......Y..', '...y....Y...', '....y..Y....', '.....yY.....', '....yyYY....', '...gGhgGg...', '...ghggGG...', '...gggGGG...', '....gGGG....', '.....GG.....'],
    great: ['..........hh', '.........hld', '........hld.', '.......hld..', '......hld...', '.....hld....', '..g.hld.....', '...ggd......', '...wgg......', '..ww..g.....', '.ww.........', 'yy..........'],
    dagger: ['........hh..', '.......hlld.', '......hlld..', '.....hlld...', '....hlld....', '...ggld.....', '..wgg.......', '.ww.g.......', 'yw..........'],
    staff: ['........ggg.', '.......ghhGg', '.......ghGGg', '........gGg.', '.......wy...', '......ww....', '.....ww.....', '....ww......', '...ww.......', '..ww........', '.ww.........', 'ww..........'],
    mace: ['........h.h.', '.......hllh.', '......hllldd', '.......lgdd.', '......hdddd.', '.....yw.d...', '....ww......', '...ww.......', '..ww........', '.ww.........', 'yy..........'],
    musket: ['...........h', '..........hl', '.........hl.', '........hl..', '.......wdl..', '......ww....', '....wwwy....', '..wwww......', '.wWWw.......', '.WW.........'],
  };

  const ICON_OF_CLS = { knight: 'great', ranger: 'dagger', mage: 'staff', priest: 'mace', gunner: 'musket' };

  const SLOT_ICON = { helm: 'helm', armor: 'armor', boots: 'boots', ring: 'ring', ring2: 'ring', neck: 'neck' };

  const iconKeyOf = it => it.slot === 'weapon' ? ICON_OF_CLS[it.cls || 'knight'] : SLOT_ICON[it.slot];

  const darkHex = (h, k = 0.55) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  const iconCache = {};

  function itemIconURL(key, gradeC) {
    const ck = key + gradeC; if (iconCache[ck]) return iconCache[ck];
    const rows = ITEM_ICON[key], w = 14, h = 14, g = mkGrid(w, h), oy = Math.floor((12 - rows.length) / 2);
    rows.forEach((r, y) => r.split('').forEach((ch, x) => { if (ch !== '.') g[y + 1 + oy][x + 1] = ch; }));
    const pal = { k: '#000', h: '#e8e2d4', l: '#a8a2ae', d: '#625c6c', D: '#2e2a36', w: '#a0703c', W: '#5a3a1e', y: '#f2d78c', Y: '#a8803a', g: gradeC, G: darkHex(gradeC) };
    return (iconCache[ck] = gCanvas(gOutline(g), pal).toDataURL());
  }

  // v2.19 무기 아이콘은 실제 들고 있는 무기 도트를 45도로 세워서 (도감 무기 = 게임 속 무기와 같은 그림)
  // v2.19 무기 아이콘: 게임 속 무기 도트를 45도로 세워 원본 크기 그대로 (확대·축소 없음) 맨 윗 끝부터 잘라낸 섬네일
  const THUMB = 32;

  function weaponIconURL(it) {
    const cls = it.cls || 'knight', W0 = it.wk != null ? wcat(cls)[it.wk] : null, tex = it.grade === 'rby' ? rbyBase(cls, W0 && W0.w) : W0 && W0.w;
    if (!tex || !tex.cells) return null;
    const ck = 'w:' + cls + ':' + (it.grade === 'rby' ? 'rby' : it.wk); if (iconCache[ck]) return iconCache[ck];
    const r = rotW(tex, -Math.PI / 4), src = r.c, d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    let x0 = src.width, y0 = src.height, x1 = -1, y1 = -1;
    for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, sx = (bw <= THUMB ? Math.round((x0 + x1 + 1 - THUMB) / 2) : x1 + 1 - THUMB) & ~1, sy = (bh <= THUMB ? Math.round((y0 + y1 + 1 - THUMB) / 2) : y0) & ~1, [c, g] = mkCanvas(THUMB, THUMB); // 무기 맨 윗 끝(오른쪽 위 촉·날끝)부터 보이게 · 작은 무기는 가운데
    g.imageSmoothingEnabled = false; g.drawImage(src, sx, sy, THUMB, THUMB, 0, 0, THUMB, THUMB);
    return (iconCache[ck] = c.toDataURL());
  }

  const itemIcon = it => (it.hold === 'card' && BDC.cardIconURL()) || (it.slot === 'weapon' && weaponIconURL(it)) || itemIconURL(iconKeyOf(it), gradeOf(it).c);

  const iconImg = it => { if (it.hold !== 'card' && WICON.has(it)) return WICON.html(it); // v4.85 무기 아이콘 + 등급 바탕
    const w = it.hold === 'card' ? BDC.cardIconURL() : it.slot === 'weapon' && weaponIconURL(it); return w ? `<img class="thumb" src="${w}">` : `<img src="${itemIconURL(iconKeyOf(it), gradeOf(it).c)}">`; };

  const INV_TABS = [['all', STR('gear.inventory.INV_TABS.0.1'), () => true], ['weapon', STR('gear.inventory.INV_TABS.1.1'), it => it.slot === 'weapon']];

  const INV_STATS = [['atk', STR('gear.inventory.INV_STATS.0.1'), v => v.toFixed(0)], ['hp', STR('gear.inventory.INV_STATS.1.1'), v => (v / 2) + '칸'], ['crit', STR('gear.inventory.INV_STATS.2.1'), v => (v * 100).toFixed(0) + '%'], ['critDmg', STR('gear.inventory.INV_STATS.3.1'), v => (v * 100).toFixed(0) + '%'], ['cdr', STR('gear.inventory.INV_STATS.4.1'), v => (v * 100).toFixed(0) + '%'], ['spd', STR('gear.inventory.INV_STATS.5.1'), v => v.toFixed(0)]];

  const INV_COLS = 10, GO = { rby: -1, legend: 0, unique: 1, rare: 2, common: 3 };

  let invTab = 'all', invSort = 'grade', invSel = null, invFrom = 'play', invSeen = new Set(), invDropArm = null;

  const invCls = () => G ? G.cls : CUR;

  function invList() {
    const f = INV_TABS.find(t => t[0] === invTab)[2], cls = invCls();
    return SAVE.inv.filter(f).sort((a, b) => (canEquip(b, cls) - canEquip(a, cls)) ||
      (invSort === 'grade' ? (GO[a.grade] - GO[b.grade]) || ((b.lv || 0) - (a.lv || 0)) || (b.id - a.id) : (b.id - a.id)));
  }

  // 장착을 바꿨다고 가정했을 때의 능력치 (id가 null이면 그 칸을 비운 경우)
  function statsIf(slot, id) {
    const eq = eqOf(invCls()), prev = eq[slot];
    if (id == null) delete eq[slot]; else eq[slot] = id;
    const s = calcStats(G ? G.buffs : [], invCls());
    if (prev == null) delete eq[slot]; else eq[slot] = prev;
    return s;
  }

  function equipNow(it, on) {
    const cls = invCls(); if (on && it && it.hold) { lootFeed(STR('gear.inventory.equipNow.1'), '#ff9a9a', 1400); sfx('blip', 0.6); return; } // v3.18 칼날카드
    if (!it || (on && !canEquip(it, cls))) return;
    if (on) equipIt(cls, it); else unequipIt(cls, it);
    if (G) { const P = G.player, oldHp = G.stats.hp; G.stats = calcStats(G.buffs); if (P) P.hp = clamp(P.hp + Math.max(0, G.stats.hp - oldHp), 1, G.stats.hp); }
    persist(); sfx(on ? 'select' : 'blip'); renderInv();
  }

  const myWeapons = cls => invList().filter(i => i.slot === 'weapon' && i.cls === cls);
 // 장비창 오른쪽 세로 칸과 같은 순서
  const SWAP_GCD = 0.4;
 // v3.22 무기를 바꾼 뒤 우클릭 공용 쿨타임
  // v3.22 마우스 휠로 무기 바꾸기: 아래로 굴리면 다음 칸, 위로 굴리면 이전 칸 (빈 칸은 건너뜀) · 0.15초에 한 칸 · 트랙패드의 작은 움직임은 모아서 한 칸
  { let acc = 0, last = 0;
    addEventListener('wheel', e => { if (!G || mode !== 'play' || !G.player || G.player.dead) return; e.preventDefault();
      acc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY; const now = performance.now(); if (Math.abs(acc) < 40 || now - last < 150) return;
      const dir = acc > 0 ? 1 : -1; acc = 0; last = now; const L = myWeapons(G.cls); if (L.length < 2) return;
      const cur = L.indexOf(eqWeapon(G.cls)); for (let k = 1; k < L.length; k++) { const i = ((cur < 0 ? 0 : cur) + dir * k + L.length * 4) % L.length; if (L[i] && !L[i].hold) { swapWeapon(i); break; } } }, { passive: false }); }

  function swapWeapon(i) {
    const P = G.player, it = myWeapons(G.cls)[i];
    if (!P || P.dead || G.trans) return;
    if (!it) { lootFeed(STR('gear.inventory.swapWeapon.1', i + 1), '#8a8090', 1200); sfx('blip', 0.6); return; }
    if (isEq(G.cls, it)) return;
    if (it.hold) { lootFeed(STR('gear.inventory.swapWeapon.2'), '#ff9a9a', 1400); sfx('blip', 0.6); return; } // v3.18 칼날카드
    if (!['idle', 'rattack'].includes(P.state)) { pressed[String(i + 1)] = true; return; } // 공격·기술 중이면 끝나고 바꾼다
    const oldTex = weaponTex(G.cls); equipIt(G.cls, it); SWAPFX.start(oldTex); P.gcd = SWAP_GCD; // v3.25 무기 바꾸기 모션 const oldHp = G.stats.hp; G.stats = calcStats(G.buffs); P.hp = clamp(P.hp + Math.max(0, G.stats.hp - oldHp), 1, G.stats.hp);
    P.state = 'idle'; P.combo = 0; P.chainL = null; P.whipL = null;
    if (G.cls === 'gunner') { P.ammo = 0; startReload(); } // 총을 바꾸면 새로 장전
    persist(); sfx('select'); lootFeed(`<b style="color:${gradeOf(it).c}">[${i + 1}] ${it.name}</b>`, gradeOf(it).c, 1400);
  }

  function openInv(from) {
    if (!G) return;
    invFrom = from || 'play'; mode = 'inv'; invTab = 'all';
    if (!invSel || !SAVE.inv.some(i => i.id === invSel)) invSel = null;
    $('ovPause').classList.remove('on'); $('ovInv').classList.add('on');
    for (const k in pressed) pressed[k] = false;
    invHover = false; invKbd = false; invDropT = 0; clearInterval(invDropTimer); invDropTimer = setInterval(invDropTick, 50);
    sfx('blip'); renderInv();
  }

  function closeInv() {
    clearInterval(invDropTimer); pxTip.hide(); $('ovInv').classList.remove('on'); for (const k in pressed) pressed[k] = false;
    SAVE.inv.forEach(i => invSeen.add(i.id));
    if (invFrom === 'pause') openPause(); else { mode = 'play'; sfx('blip'); }
  }

  function renderInv() {
    const cls = invCls(), C = CLASSES[cls], eq = eqOf(cls), s = G ? G.stats : calcStats([], cls);
    $('ivGold').textContent = G ? G.gold : SAVE.gold; $('ivIron').textContent = G ? G.iron : SAVE.mats.iron; $('ivCrystal').textContent = G ? G.crystal : SAVE.mats.crystal;
    classPreview($('invPv'), cls);
    $('invCls').innerHTML = `${C.n}<small>${C.weapon}</small>`;
    // v2.19 가방 칸 없앰 — 가진 무기(최대 3)를 캐릭터 창 오른쪽에 세로로
    const list = myWeapons(cls), ids = new Set(Object.values(eq));
    if (invSel != null && typeof invSel === 'number' && !list.some(i => i.id === invSel)) invSel = null;
    if (invSel == null && list[0]) invSel = list[0].id;
    const wcell = it => { const g = gradeOf(it), on = ids.has(it.id);
      return `<button class="eqSlot wSlot ${it.id === invSel ? 'sel' : ''} ${canEquip(it, cls) || it.hold ? '' : 'off'} ${invSeen.has(it.id) ? '' : 'new'}" data-id="${it.id}" style="--c:${g.c}"><div class="box">${iconImg(it)}${it.lv ? `<i class="lv">+${it.lv}</i>` : ''}${on ? '<i class="eq">E</i>' : it.hold || pasOf(it, cls) ? `<i class="pas">${STR('gear.inventory.wcell.h1')}</i>` : ''}<i class="key">${list.indexOf(it) + 1}</i>${typeof GEMS !== 'undefined' ? GEMS.cellHTML(it) : ''}</div></button>`; }; // v5.17 결정 표시
    $('eqL').innerHTML = '';
    $('eqR').innerHTML = Array.from({ length: Math.max(wCap(), list.length) /* v4.86 굶주린 칼집 */ }, (_, i) => list[i] ? wcell(list[i]) : `<div class="eqSlot wSlot empty"><div class="box"></div></div>`).join('');
    $('invStats').innerHTML = INV_STATS.map(([k, n, f]) => `<span>${n}</span><b>${f(s[k])}</b>`).join('');
    $('invRelic').innerHTML = relicSlotsHTML(); // v2.19 레전더리 효과는 오른쪽 상세에만 (중복 제거) · 유물은 캐릭터 창 하단
    $('eqR').querySelectorAll('.wSlot[data-id]').forEach(b => {
      b.addEventListener('mouseenter', () => { if (TOUCH.on) return; invSel = +b.dataset.id; invHover = true; $('eqR').querySelectorAll('.wSlot').forEach(x => x.classList.toggle('sel', x === b)); invTipShow(); });
      b.addEventListener('mouseleave', () => { invHover = false; invDropT = 0; pxTip.hide(); });
      b.addEventListener('click', () => { const it = SAVE.inv.find(i => i.id === +b.dataset.id);
        if (TOUCH.on && !(invKbd && invSel === +b.dataset.id)) { invSel = +b.dataset.id; invKbd = true; TOUCH.tipEl = null; $('eqR').querySelectorAll('.wSlot').forEach(x => x.classList.toggle('sel', x === b)); invTipShow(); sfx('blip'); return; } // v2.26 모바일: 첫 탭은 설명, 다음 탭은 장착
        if (it && !isEq(cls, it)) equipNow(it, true); });
    });
    if (invHover || invKbd) invTipShow(); else pxTip.hide();
  }

  const invCanDrop = () => !!(G && invFrom === 'play' && G.dun && G.dun.cur && G.dun.cur.type !== 'forge');

  function invTipShow() { const it = SAVE.inv.find(i => i.id === invSel), node = it && $('eqR').querySelector(`.wSlot[data-id="${it.id}"]`); if (!node) { pxTip.hide(); return; } pxTip.show(invTipHTML(it), gradeOf(it).c); pxTip.el.classList.add('wide'); pxTip.beside(node);
    if (TOUCH.on) { pxTip.el.classList.add('pin'); const hb = pxTip.el.querySelector('.tHold'); if (hb) { const on = e => { e.preventDefault(); TOUCH.dropHold = true; }, off = () => { TOUCH.dropHold = false; }; hb.addEventListener('touchstart', on, { passive: false }); hb.addEventListener('touchend', off); hb.addEventListener('touchcancel', off); hb.addEventListener('mousedown', on); hb.addEventListener('mouseup', off); hb.addEventListener('mouseleave', off); } } }

  const PN = x => +x.toFixed(2);

  const PAS_D = { // 보관 패시브 설명 (툴팁)
    atkP: q => STR('gear.inventory.atkP.1', q.v), crit: q => STR('gear.inventory.crit.1', q.v), critDmg: q => STR('gear.inventory.critDmg.1', q.v), spd: q => STR('gear.inventory.spd.1', q.v), cdr: q => STR('gear.inventory.cdr.1', q.v), gauge: q => STR('gear.inventory.gauge.1', q.v),
    stun: q => STR('gear.inventory.stun.1', PN(q.p * 100), q.d), stagger: q => STR('gear.inventory.stagger.1', PN(q.p * 100), q.d), slow: q => STR('gear.inventory.slow.1', PN(q.p * 100), q.d), mochi: q => STR('gear.inventory.mochi.1', PN(q.p * 100), q.d),
    reach3: q => STR('gear.inventory.reach3.1', PN(q.v * 100)), grogi: q => STR('gear.inventory.grogi.1', PN(q.v * 100)), spinKb: q => STR('gear.inventory.spinKb.1', PN(q.v * 100)), bleed: q => STR('gear.inventory.bleed.1', PN(q.p * 100)), bleed3: q => STR('gear.inventory.bleed3.1', PN(q.p * 100)),
    wallWave: () => STR('gear.inventory.wallWave.1'), crumb: q => STR('gear.inventory.crumb.1', PN(q.p * 100)), kcd: q => STR('gear.inventory.kcd.1', PN(q.v * 100)), exec: q => STR('gear.inventory.exec.1', PN(q.v * 100)),
    bone: q => STR('gear.inventory.bone.1', PN(q.p * 100)), deflectAtk: q => STR('gear.inventory.deflectAtk.1', PN(q.p * 100)), deflect: q => STR('gear.inventory.deflect.1', PN(q.p * 100)), bind: q => STR('gear.inventory.bind.1', PN(q.p * 100), q.d),
    focus4: q => STR('gear.inventory.focus4.1', PN(q.v * 100)), pdInvis: q => STR('gear.inventory.pdInvis.1', q.v), cat: q => STR('gear.inventory.cat.1', PN(q.p * 100)),
    burnPool: q => STR('gear.inventory.burnPool.1', PN(q.p * 100)), fish: q => STR('gear.inventory.fish.1', PN(q.p * 100)), bounce: q => STR('gear.inventory.bounce.1', PN(q.p * 100)), blink: q => STR('gear.inventory.blink.1', PN(q.v * 100)),
    wisp: q => STR('gear.inventory.wisp.1', PN(q.p * 100)), zap: q => STR('gear.inventory.zap.1', PN(q.p * 100)), soup: () => STR('gear.inventory.soup.1'), mirror: q => STR('gear.inventory.mirror.1', PN(q.p * 100)), meteor: q => STR('gear.inventory.meteor.1', PN(q.v * 100)),
    parry: q => STR('gear.inventory.parry.1', q.v), undead: q => STR('gear.inventory.undead.1', PN(q.v * 100)), carrot: q => STR('gear.inventory.carrot.1', PN(q.p * 100)), wave3: q => STR('gear.inventory.wave3.1', PN(q.v * 100)), reliq: () => STR('gear.inventory.reliq.1'),
    lowAtk: q => STR('gear.inventory.lowAtk.1', PN(q.v * 100)), healShield: q => STR('gear.inventory.healShield.1', q.v), miracle: q => STR('gear.inventory.miracle.1', q.v),
    reload: q => STR('gear.inventory.reload.1', PN(q.v * 100)), close: q => STR('gear.inventory.close.1', PN(q.v * 100)), gbounce: q => STR('gear.inventory.gbounce.1', PN(q.p * 100)), still: q => STR('gear.inventory.still.1', PN(q.v * 100)), ammo: q => STR('gear.inventory.ammo.1', q.v),
    boom: q => STR('gear.inventory.boom.1', PN(q.p * 100)), spikes: q => STR('gear.inventory.spikes.1', PN(q.p * 100)), burn: q => STR('gear.inventory.burn.1', PN(q.p * 100)), grogiDmg: q => STR('gear.inventory.grogiDmg.1', PN(q.v * 100)), lastShot: q => STR('gear.inventory.lastShot.1', PN(q.v * 100)),
  };

  const pasOf = (it, cls) => it && it.slot === 'weapon' && it.wk != null && it.cls === cls ? (PAS_T[cls] || {})[it.wk] || null : null;

  function pasLine(it, cls) { // 툴팁: 보관 시 효과
    const q = pasOf(it, cls); if (!q || !PAS_D[q.f]) return ''; const on = isEq(cls, it), act = G && G.stats && G.stats.pas && G.stats.pas[q.f];
    const st = on ? STR('gear.inventory.pasLine.1') : act === q ? STR('gear.inventory.pasLine.2') : act ? STR('gear.inventory.pasLine.3') : '';
    return `<div class="pasT">${STR('gear.inventory.pasLine.h1', PAS_D[q.f](q), st ? ` <em>(${st})</em>` : '')}</div>`;
  }

  function invTipHTML(it) {
    const cls = invCls(), cur = G ? G.stats : calcStats([], cls);
    const g = gradeOf(it), v = itemVal(it), on = isEq(cls, it), ok = canEquip(it, cls);
    if (it.hold) return BDC.cardTip(it, cls, TOUCH.on && invCanDrop() ? `<button class="tHold"><i></i>${STR('gear.inventory.invTipHTML.h1')}</button>` : '<div class="tDrop"><i></i></div>'); // v3.18 칼날카드
    const curIt = on ? null : eqCurFor(cls, it);
    const main = PCT_STAT[it.stat] ? `${PCT_STAT[it.stat]} +${v}%` : `${slotOf(it).label} +${v}`;
    let right = '';
    if (ok) {
      const nx = on ? statsIf(eqKeyOf(cls, it), null) : statsIf(eqTarget(cls, it), it.id);
      const rows = INV_STATS.map(([k, n, f]) => {
        const dv = nx[k] - cur[k], same = Math.abs(dv) < (['crit', 'critDmg', 'cdr'].includes(k) ? 0.0005 : 0.5);
        const ds = same ? '–' : (dv > 0 ? '+' : '−') + f(Math.abs(dv)).replace('%', '') + (['crit', 'critDmg', 'cdr'].includes(k) ? '%' : '');
        return `<span>${n}</span><b>${f(nx[k])}</b><em class="${same ? 'eq0' : dv > 0 ? 'up' : 'dn'}">${ds}</em>`;
      }).join('');
      right = on ? '' : `<div class="dr"><div class="cmpT">${curIt ? STR('gear.inventory.invTipHTML.1', curIt.name) : STR('gear.inventory.invTipHTML.2')}</div><div class="cmp">${rows}</div></div>`;
    }
    const idx = myWeapons(cls).indexOf(it) + 1;
    const K = t => `<span class="key">${t}</span>`; // 키보드·마우스 키는 네모 칸으로
    const keys = TOUCH.on ? [ok && !on ? STR('gear.inventory.invTipHTML.3') : on ? STR('gear.inventory.invTipHTML.4') : STR('gear.inventory.invTipHTML.5', CLASSES[it.cls].n)] : [ok && !on ? STR('gear.inventory.invTipHTML.6', K(STR('gear.inventory.invTipHTML.7'))) : on ? STR('gear.inventory.invTipHTML.8') : STR('gear.inventory.invTipHTML.9', CLASSES[it.cls].n), idx ? STR('gear.inventory.invTipHTML.10', K(idx)) : '', invCanDrop() ? STR('gear.inventory.invTipHTML.11', K('F')) : '', STR('gear.inventory.invTipHTML.12', K('I'), K('ESC'))].filter(Boolean);
    return `<div class="dl"><div class="gr">${g.n} · ${slotName(it)}${on ? STR('gear.inventory.invTipHTML.13') : ''}</div><div class="nm">${it.name}${it.lv ? ` <b>+${it.lv}</b>` : ''}</div>
      <div class="mn">${main}</div>${it.opts.map(o => `<div class="op">${optText(o)}</div>`).join('')}${it.fx ? `<div class="fx">★ ${LEGEND_FX[it.fx].d}</div>` : ''}${itemExtra(it, cls)}${pasLine(it, cls)}${typeof GEMS !== 'undefined' ? GEMS.tipHTML(it, on) : ''}
      ${it.lv || it.fail ? `<div class="rp">${STR('gear.inventory.invTipHTML.h2', it.lv || 0, it.fail ? STR('gear.inventory.invTipHTML.14', 2 * it.fail) : '')}</div>` : ''}</div>${right}
      <div class="tK">${keys.map(x => `<span class="kI">${x}</span>`).join('')}</div>${TOUCH.on && invCanDrop() ? `<button class="tHold"><i></i>${STR('gear.inventory.invTipHTML.h3')}</button>` : '<div class="tDrop"><i></i></div>'}`;
  }

  // F 홀드: 마우스를 올린(또는 고른) 무기를 바닥에 내려놓는다
  let invHover = false, invKbd = false, invDropT = 0, invDropTimer = null;

  function invDropTick() {
    if (mode !== 'inv') return; const it = SAVE.inv.find(i => i.id === invSel), on = (invHover || invKbd) && (keys['f'] || (TOUCH.on && TOUCH.dropHold)) && it && invCanDrop();
    invDropT = on ? invDropT + 0.05 : 0; const bar = pxTip.el.querySelector('.tDrop i, .tHold i'); if (bar) bar.style.width = Math.min(100, invDropT / 0.7 * 100) + '%';
    if (on && invDropT >= 0.7) { invDropT = 0; keys['f'] = false; TOUCH.dropHold = false; const P = G.player; dropWeapon(it, P.x + 16, P.y + 8); G.stats = calcStats(G.buffs); persist(); sfx('drop'); lootFeed(STR('gear.inventory.invDropTick.1', it.name), gradeOf(it).c, 1400); invSel = null; invHover = false; invKbd = false; pxTip.hide(); renderInv(); }
  }

  function invKey(k) {
    const list = invList().filter(i => i.slot === 'weapon' && i.cls === invCls());
    if (k === 'Escape' || k === 'i' || k === 'I') { closeInv(); return true; }
    if (k === 'Enter' || k === ' ') { const it = SAVE.inv.find(i => i.id === invSel); if (it) equipNow(it, !isEq(invCls(), it)); return true; }
    const dir = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1, ArrowUp: -1, w: -1, W: -1, ArrowDown: 1, s: 1, S: 1 }[k];
    if (dir && list.length) {
      let i = list.findIndex(x => x.id === invSel); if (i < 0) i = 0; else i = clamp(i + dir, 0, list.length - 1);
      invSel = list[i].id; invKbd = true; sfx('blip'); renderInv(); return true;
    }
    return false;
  }

  $('ivClose').addEventListener('click', closeInv);


'use strict';

// 잿빛 왕관 원정대 — 79_invdrag.js : v3.83 인벤토리에서 무기 · 유물을 끌어 창 밖에 놓으면 버리기 (PC 마우스)
//  · 무기: F 홀드 버리기와 같은 처리 (발밑에 내려놓음 · 다시 주울 수 있음 · 들고 있던 무기면 1번 무기를 듦)
//  · 유물: 발밑에 유물로 내려놓음 (다시 주우면 다시 얻음) · 능력치 다시 계산 · 최대 하트가 줄면 하트도 맞춰 줄임
//  · 4px 넘게 움직여야 끌기 시작 (그냥 클릭은 지금처럼 장착) · 창 안에 놓으면 취소 · 버릴 수 없는 곳(대장간 · 일시정지에서 연 창)에서는 끌리지 않음
const INVDRAG = (() => {
  let D = null, eatClick = false;
  const ui = () => document.getElementById('ui');
  const scl = () => { const r = ui().getBoundingClientRect(); return { r, s: r.width / 768 || 1 }; };
  const win = () => document.querySelector('#ovInv .invWin');
  const outside = (x, y) => { const w = win(); if (!w) return false; const b = w.getBoundingClientRect(); return x < b.left || x > b.right || y < b.top || y > b.bottom; };
  function ghost() { let g = document.getElementById('invGhost'); if (!g) { g = document.createElement('div'); g.id = 'invGhost'; ui().appendChild(g); } return g; }
  function place(x, y) { const g = ghost(), { r, s } = scl(); g.style.left = ((x - r.left) / s - 14) + 'px'; g.style.top = ((y - r.top) / s - 14) + 'px'; }
  function begin(e) {
    if (mode !== 'inv' || e.button !== 0 || (typeof TOUCH !== 'undefined' && TOUCH.on)) return;
    const w = e.target.closest && e.target.closest('#eqR .wSlot[data-id]'), rl = e.target.closest && e.target.closest('#invRelic .relicRow:not(.empty)');
    if (!w && !rl) return;
    let src;
    if (w) { const it = SAVE.inv.find(i => i.id === +w.dataset.id); if (!it) return; src = { k: 'w', it, img: w.querySelector('img, canvas.wic'), c: gradeOf(it).c, el: w }; }
    else { const i = [...rl.parentNode.children].indexOf(rl), k = G && G.relics && G.relics[i]; if (!k) return; if (BM.CURSED.has(k)) { lootFeed(STR('town.blackmarket.nodrop2', RELICS[k].n), RELICS[k].c, 1600); sfx('block'); return; } /* v4.86 암거래상 유물은 버릴 수 없음 */ src = { k: 'r', i, key: k, img: rl.querySelector('img'), c: RELICS[k].c, el: rl }; }
    D = Object.assign(src, { x0: e.clientX, y0: e.clientY, on: false, out: false });
    e.preventDefault(); // 그림(img)을 끌면 브라우저 기본 끌기가 시작돼 마우스 움직임이 끊기므로 막음
  }
  function move(e) {
    if (!D) return;
    if (!D.on) { if (Math.hypot(e.clientX - D.x0, e.clientY - D.y0) < 4) return; if (!invCanDrop()) { D = null; return; } D.on = true; pxTip.hide();
      const g = ghost(); g.innerHTML = (D.img ? `<img class="px" src="${D.img.src || D.img.toDataURL()}">` : '') + `<span>${STR('gear.inventory.move.h1')}</span>`; g.style.setProperty('--c', D.c); g.classList.add('on'); D.el.classList.add('dragSrc'); }
    D.out = outside(e.clientX, e.clientY); ghost().classList.toggle('out', D.out); place(e.clientX, e.clientY); e.preventDefault();
  }
  function end(e) {
    if (!D) return; const d = D; D = null;
    if (!d.on) return; eatClick = true; setTimeout(() => { eatClick = false; }, 0);
    ghost().classList.remove('on', 'out'); d.el.classList.remove('dragSrc');
    if (!d.out || !invCanDrop() || mode !== 'inv') return;
    const P = G.player;
    if (d.k === 'w') { dropWeapon(d.it, P.x + 16, P.y + 8); G.stats = calcStats(G.buffs); lootFeed(STR('gear.inventory.end.1', d.it.name), d.c, 1400); }
    else { if (G.relics[d.i] !== d.key) return; G.relics.splice(d.i, 1); spawnLoot('relic', P.x + 16, P.y + 8); const L = G.loot[G.loot.length - 1]; if (L) { L.relic = d.key; L.t = -0.6; L.vz = 90; }
      G.stats = calcStats(G.buffs); P.hp = clamp(P.hp, 1, G.stats.hp); lootFeed(STR('gear.inventory.end.2', RELICS[d.key].n), d.c, 1400); }
    persist(); sfx('drop'); renderInv();
  }
  addEventListener('mousedown', begin, true);
  addEventListener('mousemove', move, true);
  addEventListener('mouseup', end, true);
  addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('#ovInv')) e.preventDefault(); }, true);
  addEventListener('click', e => { if (eatClick) { e.stopPropagation(); e.preventDefault(); eatClick = false; } }, true); // 끌고 난 뒤의 클릭(장착)은 무시
  { const st = document.createElement('style'); st.textContent = `
    #invGhost { position: absolute; z-index: 80; display: none; pointer-events: none; width: 28px; height: 28px; align-items: center; justify-content: center; background: #0d0a10; border: 1px solid #000; box-shadow: inset 0 0 0 1px var(--c, #3a2f40); }
    #invGhost.on { display: flex; } #invGhost img { width: 22px; height: 22px; image-rendering: pixelated; }
    #invGhost span { display: none; position: absolute; top: 30px; left: 50%; transform: translateX(-50%); white-space: nowrap; font-family: 'Galmuri7'; font-size: 8px; line-height: 9px; padding: 1px 3px; color: #ffffff; background: #a8322a; box-shadow: 0 0 0 1px #000; text-shadow: none; } /* v4.86 창 밖일 때 붙는 .out 클래스의 글자 외곽선이 따라 붙지 않게 */ /* v3.83 글자 흰색 · 바탕은 흰 글자가 읽히게 어두운 빨강 */
    #invGhost.out { box-shadow: inset 0 0 0 1px #e06050; } #invGhost.out span { display: block; }
    .dragSrc { opacity: .35; }
    #ovInv .invHint #ivNote { margin-right: auto !important; }`; document.head.appendChild(st); } /* v3.83 원정 수첩 단추는 창 왼쪽 끝에 맞춤 */
  // 유물 칸 설명에 버리는 법 한 줄 (인벤토리 창에서만)
  { const o = renderInv; renderInv = function () { const r = o.apply(this, arguments); try { if (invCanDrop() && !(typeof TOUCH !== 'undefined' && TOUCH.on)) document.querySelectorAll('#invRelic .relicRow:not(.empty)').forEach(el => { const k = G && G.relics && G.relics[[...el.parentNode.children].indexOf(el)]; if (k && typeof BM !== 'undefined' && BM.CURSED.has(k)) return; /* v4.99 저주 유물은 버릴 수 없으니 끌어 버리기 안내를 붙이지 않음 */ el.dataset.tip += STR('gear.inventory.renderInv.1'); }); } catch (x) { console.error(x); } return r; }; }
  return { get on() { return !!(D && D.on); } };
})();

;
