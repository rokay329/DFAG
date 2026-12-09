'use strict';
// 던리스: 잿빛 왕관 원정대 · js/gear/items.js — v4.26 코드 재분류 (옛 core.js, world.js, combat.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 아이템
  const GRADES = [
    { k: 'common', n: STR('gear.items.GRADES.common.n'), c: '#d8d8d8', opt: [0, 1], mul: 1, w: 66, pre: STR('gear.items.GRADES.common.pre') }, // v1.98 확률 66/31/2.7/0.3 (전 60/30/9/1)
    { k: 'rare', n: STR('gear.items.GRADES.rare.n'), c: '#4f8dff', opt: [1, 2], mul: 1.25, w: 31, pre: STR('gear.items.GRADES.rare.pre') },
    { k: 'unique', n: STR('gear.items.GRADES.unique.n'), c: '#b05cff', opt: [2, 3], mul: 1.6, w: 2.9, pre: STR('gear.items.GRADES.unique.pre') }, // v2.40 2.7 → 2.9 // v1.98 위력 1.5 → 1.6
    { k: 'legend', n: STR('gear.items.GRADES.legend.n'), c: '#ff9a2e', opt: [4, 4], mul: 2.1, w: 0.1, pre: '' }, // v1.98 위력 1.8 → 2.1 · 옵션 4개 확정 · v2.40 확률 0.3 → 0.1
    { k: 'rby', n: '???', c: '#ff2a2a', opt: [0, 0], mul: 1.25, w: 0, pre: '' }, // v2.40 레전더리 위 등급: 피의 제단에서만 (일반 굴림에서는 나오지 않음)
  ];

  const SLOTS = [
    { k: 'weapon', n: STR('gear.items.SLOTS.weapon.n'), stat: 'atk', base: [6, 10], label: STR('gear.items.SLOTS.weapon.label') },
    { k: 'ring', n: STR('gear.items.SLOTS.ring.n'), stat: 'crit', base: [2, 4], label: STR('gear.items.SLOTS.ring.label') },
    { k: 'neck', n: STR('gear.items.SLOTS.neck.n'), stat: 'cdr', base: [3, 6], label: STR('gear.items.SLOTS.neck.label') }, // v2.00 HP → 쿨타임 감소
  ];

  const OPTS = [
    { k: 'atkP', n: STR('gear.items.OPTS.atkP.n'), r: [4, 8] }, // v2.00 HP·방어 옵션 삭제
    { k: 'crit', n: STR('gear.items.OPTS.crit.n'), r: [2, 5] }, { k: 'critDmg', n: STR('gear.items.OPTS.critDmg.n'), r: [8, 15] }, { k: 'cdr', n: STR('gear.items.OPTS.cdr.n'), r: [4, 8] },
    { k: 'spd', n: STR('gear.items.OPTS.spd.n'), r: [4, 8] },
  ];

  const LEGEND_FX = {
    bulwark: { n: STR('gear.items.LEGEND_FX.bulwark.n'), d: STR('gear.items.LEGEND_FX.bulwark.d') },
    execsword: { n: STR('gear.items.LEGEND_FX.execsword.n'), d: STR('gear.items.LEGEND_FX.execsword.d') },
    fangs: { n: STR('gear.items.LEGEND_FX.fangs.n'), d: STR('gear.items.LEGEND_FX.fangs.d') },
    kingrev: { n: STR('gear.items.LEGEND_FX.kingrev.n'), d: STR('gear.items.LEGEND_FX.kingrev.d') },
    spearrain: { n: STR('gear.items.LEGEND_FX.spearrain.n'), d: STR('gear.items.LEGEND_FX.spearrain.d') },
    hourglass: { n: STR('gear.items.LEGEND_FX.hourglass.n'), d: STR('gear.items.LEGEND_FX.hourglass.d') },
    nine: { n: STR('gear.items.LEGEND_FX.nine.n'), d: STR('gear.items.LEGEND_FX.nine.d') },
    ashstar: { n: STR('gear.items.LEGEND_FX.ashstar.n'), d: STR('gear.items.LEGEND_FX.ashstar.d') },
    dawn: { n: STR('gear.items.LEGEND_FX.dawn.n'), d: STR('gear.items.LEGEND_FX.dawn.d') },
    undertaker: { n: STR('gear.items.LEGEND_FX.undertaker.n'), d: STR('gear.items.LEGEND_FX.undertaker.d') },
    vigil: { n: STR('gear.items.LEGEND_FX.vigil.n'), d: STR('gear.items.LEGEND_FX.vigil.d') },
    ember: { n: STR('gear.items.LEGEND_FX.ember.n'), d: STR('gear.items.LEGEND_FX.ember.d') },
    tusk: { n: STR('gear.items.LEGEND_FX.tusk.n'), d: STR('gear.items.LEGEND_FX.tusk.d') },
  };

  // v0.98 효과 옵션 (레어 이상 장비에 1개): 행동을 바꾸는 옵션
  const EFX = {
    corpse: { n: STR('gear.items.EFX.corpse.n'), d: STR('gear.items.EFX.corpse.d') },
    blinkFire: { n: STR('gear.items.EFX.blinkFire.n'), d: STR('gear.items.EFX.blinkFire.d') },
    wave3: { n: STR('gear.items.EFX.wave3.n'), d: STR('gear.items.EFX.wave3.d') },
    bleed: { n: STR('gear.items.EFX.bleed.n'), d: STR('gear.items.EFX.bleed.d') },
    chain: { n: STR('gear.items.EFX.chain.n'), d: STR('gear.items.EFX.chain.d') },
    vamp: { n: STR('gear.items.EFX.vamp.n'), d: STR('gear.items.EFX.vamp.d') },
    nova: { n: STR('gear.items.EFX.nova.n'), d: STR('gear.items.EFX.nova.d') },
    exec: { n: STR('gear.items.EFX.exec.n'), d: STR('gear.items.EFX.exec.d') },
    thorns: { n: STR('gear.items.EFX.thorns.n'), d: STR('gear.items.EFX.thorns.d') },
    echo: { n: STR('gear.items.EFX.echo.n'), d: STR('gear.items.EFX.echo.d') },
    greed: { n: STR('gear.items.EFX.greed.n'), d: STR('gear.items.EFX.greed.d') },
    first: { n: STR('gear.items.EFX.first.n'), d: STR('gear.items.EFX.first.d') },
  };

  // v0.98 챕터 세트 (2·4세트): 챕터마다 그 챕터 세트가 나온다
  const SETS = {
    slime: { n: STR('gear.items.SETS.slime.n'), pre: STR('gear.items.SETS.slime.pre'), c: '#9be060', b2: STR('gear.items.SETS.slime.b2'), b4: STR('gear.items.SETS.slime.b4') },
    order: { n: STR('gear.items.SETS.order.n'), pre: STR('gear.items.SETS.order.pre'), c: '#a8b8ff', b2: STR('gear.items.SETS.order.b2'), b4: STR('gear.items.SETS.order.b4') },
    orc: { n: STR('gear.items.SETS.orc.n'), pre: STR('gear.items.SETS.orc.pre'), c: '#ff7a50', b2: STR('gear.items.SETS.orc.b2'), b4: STR('gear.items.SETS.orc.b4') },
  };

  const SET_BY_STAGE = { 1: 'slime', 2: 'order', 3: 'orc' };

  // v0.98 저주 장비: 강한 보너스 옵션 + 대가
  const CURSES = { frail: { d: STR('gear.items.CURSES.frail.d') }, glass: { d: STR('gear.items.CURSES.glass.d') }, slow: { d: STR('gear.items.CURSES.slow.d') }, nopot: { d: STR('gear.items.CURSES.nopot.d') } };

  const CURSE_BONUS = [['atkP', 15, 20], ['critDmg', 25, 35], ['crit', 8, 12]];
 /* v1.51 25~35/40~60/12~18 → 줄임 */
  const WEAPON_FX = { knight: 'bulwark', ranger: 'fangs', mage: 'ashstar', priest: 'dawn', gunner: 'undertaker' };

  function rollGrade() {
    const w = GRADES.map(g => g.w); let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < GRADES.length; i++) { if (r < w[i]) return GRADES[i]; r -= w[i]; }
    return GRADES[0];
  }

  // v1.98 옵션 수치: 유니크는 범위 위쪽 절반, 레전더리는 최대값 (대장간 다시 굴리기도 같음)
  const optRoll = (o, g) => Math.round(randi(g.k === 'legend' ? o.r[1] : g.k === 'unique' ? Math.ceil((o.r[0] + o.r[1]) / 2) : o.r[0], o.r[1]) * (1 + (g.mul - 1) * 0.5));

  const GRADE_VAL = { common: [7, 8], rare: [11, 13], unique: [14, 17], legend: [19, 23], rby: [15, 15] }, UNC_VAL = [9, 10];
 // v2.31 (사용자 결정) 커먼 7~8 · 언커먼 9~10 · 레어 11~13 · 유니크 14~17 · 레전더리 19~23
  const GRADE_NOPT = { common: 0, rare: 1, unique: 2, legend: 4, rby: 0 };

  function rollOpts(g, n) { const pool = OPTS.slice(), out = []; for (let i = 0; i < n && pool.length; i++) { const o = pool.splice(randi(0, pool.length - 1), 1)[0]; out.push({ k: o.k, v: optRoll(o, g) }); } return out; }

  function fixRoll(W0, f) { // 예전에 굴려 둔 수치를 새 범위로 맞춤
    const [a, b] = W0.st ? W0.st.val : GRADE_VAL[W0.grade]; f.val = clamp(Math.round(f.val), a, b);
    if (W0.st) f.opts = W0.st.opts.map(o => ({ ...o }));
    else { const n = GRADE_NOPT[W0.grade], g = GRADES.find(x => x.k === W0.grade); if (f.opts.length > n) f.opts = f.opts.slice(0, n); if (f.opts.length < n) { const have = new Set(f.opts.map(o => o.k)); f.opts = f.opts.concat(rollOpts(g, 6).filter(o => !have.has(o.k)).slice(0, n - f.opts.length)); } }
    return f;
  }

  function makeItem(cls, force = {}) {
    let g = force.grade ? GRADES.find(x => x.k === force.grade) : rollGrade();
    const slot = SLOTS[0]; // v2.07 장비는 무기만 (반지·목걸이 드랍 없음)
    let val = randi(...GRADE_VAL[g.k]); // v2.31 등급별 공격력 범위가 겹치지 않게
    const nOpt = GRADE_NOPT[g.k];
    const pool = OPTS.slice(), opts = [];
    for (let i = 0; i < nOpt; i++) {
      const o = pool.splice(randi(0, pool.length - 1), 1)[0];
      opts.push({ k: o.k, v: optRoll(o, g) });
    }
    // 무기는 80% 확률로 지금 직업용, 아니면 다른 직업용
    const hasClearedChar = k => !!(SAVE.chronicle && SAVE.chronicle[k] && (SAVE.chronicle[k].normal || SAVE.chronicle[k].leg1 || SAVE.chronicle[k].leg2));
    const weaponPool = k => {
      const seen = G && G.weaponAcquired && G.weaponAcquired[k] || [], owned = SAVE.inv.filter(it => it.slot === 'weapon' && it.cls === k).map(it => it.wk);
      const reserved = G && G.weaponRolls && G.weaponRolls[k] || [];
      return wcat(k).filter(o => !(o.i === 10 && !hasClearedChar(k)) && !weaponLocked(k, o.i) && !seen.includes(o.i) && !owned.includes(o.i) && !reserved.includes(o.i));
    };
    let W0 = null;
    let wcls = null;
    if (slot.k === 'weapon') {
      if (force.wk != null) { wcls = force.wcls || cls; W0 = wcat(wcls)[force.wk] || null; }
      else {
        const preferred = force.wcls || cls; // v2.20 무기는 지금 직업용만 드랍
        const available = weaponPool(preferred);
        const choices = available.filter(o => o.grade === g.k);
        const pool = choices.length ? choices : available;
        if (pool.length) { wcls = preferred; W0 = pick(pool); }
        else { // v2.20 이번 런에 나올 무기를 다 봤으면 같은 직업 무기에서 다시 (다른 직업 무기로 넘어가지 않음)
          const all = wcat(preferred).filter(o => !(o.i === 10 && !hasClearedChar(preferred)) && !weaponLocked(preferred, o.i)), same = all.filter(o => o.grade === g.k);
          wcls = preferred; W0 = pick(same.length ? same : all);
        }
      }
      if (W0 && G) { G.weaponRolls = G.weaponRolls || {}; G.weaponRolls[wcls] = G.weaponRolls[wcls] || []; if (!G.weaponRolls[wcls].includes(W0.i)) G.weaponRolls[wcls].push(W0.i); }
    }
    if (W0) {
      g = GRADES.find(x => x.k === W0.grade) || g;
      const key = `${wcls}:${W0.i}`;
      let fixed = SAVE.weaponRolls[key];
      if (!fixed) { fixed = SAVE.weaponRolls[key] = W0.st ? { val: randi(W0.st.val[0], W0.st.val[1]), opts: W0.st.opts.map(o => ({ ...o })) } /* v2.20 추가 커먼: 정해진 능력치 */ : { val: randi(...GRADE_VAL[W0.grade]), opts: rollOpts(g, GRADE_NOPT[W0.grade]) }; }
      else if (!fixed.v231) { fixRoll(W0, fixed); fixed.v231 = true; } // v2.31 새 범위로 한 번 맞춤
      val = fixed.val;
      opts.splice(0, opts.length, ...fixed.opts.map(o => ({ ...o })));
    }
    const sname = wcls ? CLASSES[wcls].weapon : slot.n;
    let name = `${g.pre} ${sname}`.trim(), fx = null;
    if (g.k === 'legend') {
      fx = slot.k === 'weapon' ? WEAPON_FX[wcls] : force.legendFx && Math.random() < 0.5 ? force.legendFx : pick(['vigil', 'ember']);
      name = slot.k === 'weapon' ? LEGEND_FX[fx].n : LEGEND_FX[fx].n + slot.n;
    }
    // v0.98: 효과 옵션 · 세트 · 저주
    const stg = (G && G.stage) || 1, hi = g.k !== 'common';
    const efx = hi && slot.k !== 'weapon' && !force.noEfx && (g.k !== 'rare' || Math.random() < 0.5) ? pick(Object.keys(EFX)) : null; // v1.98 레어는 50%, 유니크 이상은 확정 · v2.06 무기는 고유 기술만 (효과 옵션 없음)
    const set = hi && slot.k !== 'weapon' && (force.set || /* v2.06 무기는 세트 없음 */ Math.random() < (force.setP != null ? force.setP : g.k === 'unique' ? 0.4 : 0.25)) ? (force.set || SET_BY_STAGE[stg]) : null;
    let curse = null, v2 = val;
    if (false && hi && g.k !== 'legend' && !force.noCurse && (force.curse || /* v2.07 저주 없음 */ Math.random() < (force.curseP != null ? force.curseP : 0.07))) {
      curse = force.curse || pick(Object.keys(CURSES)); v2 = Math.round(val * 1.3);
      const [ck, a, b] = pick(CURSE_BONUS); const ex = opts.find(o => o.k === ck);
      if (ex) { ex.v += randi(a, b); ex.cb = true; } else opts.push({ k: ck, v: randi(a, b), cb: true });
    }
    if (set && g.k !== 'legend') name = `${SETS[set].pre} ${sname}`;
    if (W0) { if (g.k === 'legend') fx = W0.fx; name = W0.name; } // 도감 무기는 이름 그대로 (세트는 카드에 표시)
    if (curse) name = STR('gear.items.makeItem.1') + name;
    const it = { id: SAVE.nextId++, grade: g.k, slot: slot.k, cls: wcls, name, stat: slot.stat, val: v2, opts, fx, lv: 0, fail: 0, efx, set, curse };
    if (W0) it.wk = W0.i;
    return it;
  }

  const setCount = (set, cls) => { const eq = eqOf(cls || (G ? G.cls : CUR)); let n = 0; for (const k in eq) { const it = SAVE.inv.find(i => i.id === eq[k]); if (it && it.set === set && canEquip(it, cls || (G ? G.cls : CUR))) n++; } return n; };

  function itemExtra(it, cls) {
    let h = '';
    if (it.hold === 'card') return `<div class="fx">✦ ${BDC.CARD_D}</div>`; // v3.18
    if (it.grade === 'rby') { const r = rbyPal('r'), b = rbyPal('b'), g = rbyPal('g'), o = rbyOpts(), v = k => (o.find(x => x.k === k) || { v: 0 }).v; // v2.40 색마다 오르는 능력치가 다름
      return `<div class="fx" style="color:#ff6a6a">${STR('gear.items.itemExtra.h1', r, rbyVal() - 15)}</div><div class="fx" style="color:#7aa8ff">${STR('gear.items.itemExtra.h2', b, v('cdr'))}</div><div class="fx" style="color:#7ad85a">${STR('gear.items.itemExtra.h3', g, v('crit'))}</div>`; }
    if (it.wk != null && !it.fx) { const W0 = wcat(it.cls || 'knight')[it.wk]; if (W0 && W0.skill !== '—') h += `<div class="fx">✦ ${stripEmoji(W0.skill)}${W0.sk ? '' : ` <i style="opacity:.6">${STR('gear.items.itemExtra.h4')}</i>`}</div>`; } // v2.03 무기 기술
    if (it.efx) h += `<div class="efx">◆ ${EFX[it.efx].n} — ${EFX[it.efx].d}</div>`;
    if (it.set) { const S = SETS[it.set], n = setCount(it.set, cls); h += `<div class="setx" style="--sc:${S.c}">⬢ ${S.n} <b>${n}/4</b><span class="${n >= 2 ? 'on' : ''}">${STR('gear.items.itemExtra.h5', S.b2)}</span><span class="${n >= 4 ? 'on' : ''}">${STR('gear.items.itemExtra.h6', S.b4)}</span></div>`; }
    if (it.curse) h += `<div class="cursex">${STR('gear.items.itemExtra.h7', CURSES[it.curse].d)}</div>`;
    return h;
  }

  const UNCOMMON = Object.assign({}, GRADES[0], { n: STR('gear.items.top.1'), c: '#62d46e' });
 // v2.30 직업별 추가 기본 무기(도감 11~13번): 초록 등급 (드랍 규칙은 커먼과 같음)
  const isUnc = it => !!it && it.slot === 'weapon' && it.wk >= 11 && it.wk <= 13;

  const gradeOf = it => isUnc(it) ? UNCOMMON : GRADES.find(g => g.k === it.grade);

  const slotOf = it => SLOTS.find(s => s.k === it.slot);

  const slotName = it => it.slot === 'weapon' ? CLASSES[it.cls || 'knight'].weapon : slotOf(it).n;

  const canEquip = (it, cls) => it.slot !== 'weapon' || (!it.hold && (it.cls || 'knight') === cls);
 // v3.18 보관 전용 무기(칼날카드)는 장착 불가
  // v2.00 장착 칸: 무기 · 반지 · 반지 · 목걸이 (반지는 두 칸 어디든)
  const EQ_KEYS = ['weapon'];
 // v2.07 무기 한 칸 (반지·목걸이 없앰)
  const eqKeys = slot => slot === 'ring' ? ['ring', 'ring2'] : [slot];

  const slotDef = k => SLOTS.find(x => x.k === (k === 'ring2' ? 'ring' : k));

  const eqKeyOf = (cls, it) => eqKeys(it.slot).find(k => eqOf(cls)[k] === it.id) || null;

  const isEq = (cls, it) => !!eqKeyOf(cls, it);

  const eqTarget = (cls, it) => eqKeyOf(cls, it) || eqKeys(it.slot).find(k => !SAVE.inv.some(i => i.id === eqOf(cls)[k])) || eqKeys(it.slot)[0];
 // 이미 낀 칸 > 빈 칸 > 첫 칸
  const eqCurFor = (cls, it) => { const k = eqTarget(cls, it); return SAVE.inv.find(i => i.id === eqOf(cls)[k] && i.id !== it.id) || null; };

  const equipIt = (cls, it) => { eqOf(cls)[eqTarget(cls, it)] = it.id; };

  const unequipIt = (cls, it) => { const k = eqKeyOf(cls, it); if (k) delete eqOf(cls)[k]; };

  // v2.17 무기 칸: 캐릭터당 3자루. 가득 찬 채로 새 무기를 얻으면 지금 든 무기를 바닥에 내려놓고 바꿔 든다
  const WCAP = 3;

  const wOwned = cls => SAVE.inv.filter(i => i.slot === 'weapon' && i.cls === cls);

  const wCap = () => (hasRelic('scabbard') ? 1 : WCAP); // v4.86 굶주린 칼집: 무기 1자루만

  const wFull = cls => wOwned(cls).length >= wCap();

  function dropWeapon(it, x, y, noAuto) { if (!it || !G) return; const wasEq = isEq(G.cls, it); unequipIt(G.cls, it); SAVE.inv = SAVE.inv.filter(i => i !== it); G.fieldItems = (G.fieldItems || []).filter(i => i !== it); spawnLoot('gear', x, y, it); const L = G.loot[G.loot.length - 1]; if (L) { L.t = -0.6; L.vz = 90; }
    if (wasEq && !noAuto && it.cls === G.cls) { const nx = invList().find(i => i.slot === 'weapon' && i.cls === G.cls && canEquip(i, G.cls)); if (nx) { equipIt(G.cls, nx); lootFeed(`<b style="color:${gradeOf(nx).c}">${nx.name}</b>${STR('gear.items.dropWeapon.h1')}`, gradeOf(nx).c, 1400); } } // v2.19 버리면 1번 무기를 든다 · 가진 무기가 없을 때만 기본 무기
  }

  function makeRoomFor(it, x, y) { // 새 무기를 받기 전에 칸 확보
    if (!G || it.slot !== 'weapon' || it.cls !== G.cls || !wFull(G.cls)) return null;
    const out = it.hold ? (wOwned(G.cls).find(i => !isEq(G.cls, i)) || wOwned(G.cls)[0]) : (eqWeapon(G.cls) || wOwned(G.cls)[0]); dropWeapon(out, x, y, !it.hold); return out; // v3.18 칼날카드는 손에 들 수 없으니 들고 있지 않은 무기를 내려놓음 // 바꿔 드는 중이라 새 무기가 손에 들어온다
  }

  const PCT_STAT = { crit: STR('gear.items.PCT_STAT.crit'), cdr: STR('gear.items.PCT_STAT.cdr') };


  // ---------------------------------------------------------------- 강화 규칙 (기획서 9장)
  // 성공률: 목표 단계 +1~+9 (v2.40 최대 +9, 대장간별 상한은 enhCap). +10 이상을 노리다 실패하면 1단계 하락, 실패할 때마다 다음 시도 +2% (장인의 숨결)
  const ENH_RATE = [100, 100, 100, 100, 65, 50, 40, 25, 10];
 // v2.40 +1~+4는 반드시 성공, 실패는 +5 도전부터
  const enhGain = i => i < 5 ? 0.05 : i < 9 ? 0.07 : i < 12 ? 0.10 : 0.12;

  const enhBonus = lv => { let b = 0; for (let i = 0; i < lv; i++) b += enhGain(i); return b; };

  const itemVal = (it, lv) => Math.round((it.grade === 'rby' ? rbyVal() : it.val) * (1 + enhBonus(lv == null ? (it.lv || 0) : lv)));

  const enhCost = lv => ({ iron: lv < 9 ? lv + 1 : 3, crystal: lv < 9 ? 0 : lv < 12 ? 1 : 2, gold: 20 * (lv + 1) * (lv + 1) });

  const enhRate = it => Math.min(100, ENH_RATE[it.lv] + 2 * (it.fail || 0));

  // v2.40 강화는 최대 +9. 대장간마다 상한: 1→2 사이 +3 · 2→3 사이 +6 · 3→4 사이 +9 (타이틀 대장간은 +9)
  const ENH_MAX = 9;

  const enhCap = () => (G && typeof forgeFrom !== 'undefined' && forgeFrom !== 'title' ? Math.min(ENH_MAX, 3 * Math.max(1, G.stage || 1)) : ENH_MAX);

  SAVE.inv.forEach(it => { if ((it.lv || 0) > ENH_MAX) it.lv = ENH_MAX; });
 // 예전 저장의 +10 이상은 +9로
  const optText = o => (o.cb ? '<span style="color:#ff8a7a">☠ </span>' : '') + OPTS.find(x => x.k === o.k).n.replace('{v}', o.v);

  // ---------- v0.98 전리품 3택1: 서로 다른 부위 3개 중 하나를 골라 바로 장착 (이전 장비는 가방으로)
  const PICK_W = { reward: { 1: [42, 52, 5.8, 0.2], 2: [35, 58, 6.75, 0.25], 3: [28, 63, 8.65, 0.35], 4: [23, 66, 10.5, 0.5] }, elite: { 1: [52, 45, 2.9, 0.1], 2: [44, 52, 3.85, 0.15], 3: [36, 58, 5.8, 0.2], 4: [30, 62, 7.65, 0.35] } };
 // v2.40 레전더리 약 1/3로 // v1.98 유니크·레전더리 확률 크게 내림, 4장 표 추가
  function pickCompare(it) {
    if (!canEquip(it, G.cls)) return `<div class="pkCmp">${STR('gear.items.pickCompare.h1')}</div>`;
    SAVE.inv.push(it); const nx = statsIf(eqTarget(G.cls, it), it.id); SAVE.inv.pop(); const cur = calcStats(G.buffs);
    const curIt = eqCurFor(G.cls, it);
    const rows = INV_STATS.map(([k, n, f]) => { const dv = nx[k] - cur[k], tiny = ['crit', 'critDmg', 'cdr'].includes(k) ? 0.0005 : 0.5; if (Math.abs(dv) < tiny) return ''; return `<span class="${dv > 0 ? 'up' : 'dn'}">${n} ${dv > 0 ? '▲' : '▼'}${f(Math.abs(dv)).replace('%', '')}${['crit', 'critDmg', 'cdr'].includes(k) ? '%' : ''}</span>`; }).join('');
    return `<div class="pkCmp"><i>${curIt ? STR('gear.items.pickCompare.1', curIt.name) : STR('gear.items.pickCompare.2')}</i>${rows || `<span>${STR('gear.items.pickCompare.h2')}</span>`}</div>`;
  }

  function rollChestWeapon(kind, c) { // v2.19 상자 무기 한 개 (예전 세 개 중 고르기와 같은 등급 규칙)
    const w = PICK_W[kind][G.stage] || PICK_W[kind][1];
    let gk = rollGradeW(w);
    return makeItem(G.cls, { grade: gk, slot: 'weapon' });
  }

  // v0.98 보스 전리품 상자: 열면 장비가 튀어나와 등급 빛기둥을 세우고, 잠시 뒤 대장간(또는 결과 화면)으로
  function chestRelic(c, i, n) { // v2.32 상자에서 유물: 아직 없고 해금된 것 중 하나 (바닥에 떨어진 것도 제외)
    const onFloor = new Set(G.loot.filter(l => l.type === 'relic' && l.life > 0).map(l => l.relic)), left = Object.keys(RELICS).filter(k => !hasRelic(k) && !relicLocked(k) && !onFloor.has(k) && !RELICS[k].den && !(k === 'drum' && G.cls === 'priest') /* v4.61 전쟁 북 가죽: 각성기를 직접 쓸 수 없는 사제에게는 나오지 않음 */); // v3.18 놀이터 전용 유물은 보스가 떨어뜨리지 않음
    if (!left.length) return false;
    const l0 = G.loot.length; spawnLoot('relic', c.x, c.y + 6); const L = G.loot[l0]; if (!L) return false; L.relic = pick(left);
    if (n > 1) { const a = Math.PI / 2 + (i - (n - 1) / 2) * 0.7; L.vx = Math.cos(a) * 90 + (i - (n - 1) / 2) * 40; L.vy = Math.sin(a) * 70; L.vz = 170; }
    lootFeed(`<b style="color:${RELICS[L.relic].c}">${STR('gear.items.chestRelic.h1', RELICS[L.relic].n)}</b>`, RELICS[L.relic].c, 3500); sfx('legend'); return true;
  }

  function openBossChest(c) {
    c.items = c.items.filter((it, i) => !(Math.random() < 0.3 + hueChest() && chestRelic(c, i, c.items.length))); // v2.32 보스 상자도 칸마다 30% 유물
    G.newItems = []; const n = c.items.length; // v1.01: 보스 장비도 바닥에 떨어지고 F로 줍는다
    c.items.forEach((it, i) => { spawnLoot('gear', c.x, c.y + 6, it); const l = G.loot[G.loot.length - 1], a = Math.PI / 2 + (i - (n - 1) / 2) * 0.7; l.vx = Math.cos(a) * 90 + (i - (n - 1) / 2) * 40; l.vy = Math.sin(a) * 70; l.vz = 170; });
    addShake(6); flashT = 0.12; flashColor = '#fff0c0';
    G.fx.push({ kind: 'ring', x: c.x, y: c.y - 6, r: 8, grow: 220, t: 0.5, max: 0.5, c: '#ffd34d' });
    if (c.items.some(it => it.grade === 'legend')) setTimeout(() => { if (G) sfx('legend'); }, 500);
    c.items.forEach(it => lootFeed(`<b style="color:${gradeOf(it).c}">[${gradeOf(it).n}] ${it.name}</b>${it.set ? ` · ${SETS[it.set].n}` : ''}${it.curse ? STR('gear.items.openBossChest.1') : ''}`, gradeOf(it).c, 4200));
    lootFeed(STR('gear.items.openBossChest.2'), '#9a8f8a');
  }

  function restDone() { G.dun.cur.used = true; const [a, b] = BISTRO.doneText(); banner(a, b, false, CX); }

  // v2.07 유물: 보스 처치 때 떨어짐 · 이번 런 동안 유지 · 효과는 나중에 더 늘림
  const RELICS = { // v2.19 보스가 아직 없는 것 중 무작위로 떨어뜨린다
    finger: { n: STR('gear.items.RELICS.finger.n'), d: STR('gear.items.RELICS.finger.d'), c: '#e8dcc0' },
    boots: { n: STR('gear.items.RELICS.boots.n'), d: STR('gear.items.RELICS.boots.d'), c: '#a8d070' },
    eye: { n: STR('gear.items.RELICS.eye.n'), d: STR('gear.items.RELICS.eye.d'), c: '#ffd34d' },
    hourglass: { n: STR('gear.items.RELICS.hourglass.n'), d: STR('gear.items.RELICS.hourglass.d'), c: '#c8b080' },
    emberheart: { n: STR('gear.items.RELICS.emberheart.n'), d: STR('gear.items.RELICS.emberheart.d'), c: '#ff8a3a' },
    seal: { n: STR('gear.items.RELICS.seal.n'), d: STR('gear.items.RELICS.seal.d'), c: '#a8acb4' },
    drum: { n: STR('gear.items.RELICS.drum.n'), d: STR('gear.items.RELICS.drum.d'), c: '#c8563a' },
    slimecore: { n: STR('gear.items.RELICS.slimecore.n'), d: STR('gear.items.RELICS.slimecore.d'), c: '#7ad050' },
    fang: { n: STR('gear.items.RELICS.fang.n'), d: STR('gear.items.RELICS.fang.d'), c: '#e0303a' },
    feather: { n: STR('gear.items.RELICS.feather.n'), d: STR('gear.items.RELICS.feather.d'), c: '#cfe6ff' },
    greed: { n: STR('gear.items.RELICS.greed.n'), d: STR('gear.items.RELICS.greed.d'), c: '#f0c040' },
    crown: { n: STR('gear.items.RELICS.crown.n'), d: STR('gear.items.RELICS.crown.d'), c: '#b898ff' },
    pact: { n: STR('gear.items.RELICS.pact.n'), d: STR('gear.items.RELICS.pact.d'), c: '#a3161c' },
    // v2.29 해금 유물 (기록 보관소에서 조건 확인)
    mirror: { n: STR('gear.items.RELICS.mirror.n'), d: STR('gear.items.RELICS.mirror.d'), c: '#b8d8f0' },
    glove: { n: STR('gear.items.RELICS.glove.n'), d: STR('gear.items.RELICS.glove.d'), c: '#8a7aa0' },
    oldmap: { n: STR('gear.items.RELICS.oldmap.n'), d: STR('gear.items.RELICS.oldmap.d'), c: '#e8d8a8' },
    gravedirt: { n: STR('gear.items.RELICS.gravedirt.n'), d: STR('gear.items.RELICS.gravedirt.d'), c: '#8a6a50' },
    horn: { n: STR('gear.items.RELICS.horn.n'), d: STR('gear.items.RELICS.horn.d'), c: '#f0e0b0' },
    coal: { n: STR('gear.items.RELICS.coal.n'), d: STR('gear.items.RELICS.coal.d'), c: '#ff9a3a' },
    twincoin: { n: STR('gear.items.RELICS.twincoin.n'), d: STR('gear.items.RELICS.twincoin.d'), c: '#f0c040' },
    cloak: { n: STR('gear.items.RELICS.cloak.n'), d: STR('gear.items.RELICS.cloak.d'), c: '#b0b0b8' },
    deadring: { n: STR('gear.items.RELICS.deadring.n'), d: STR('gear.items.RELICS.deadring.d'), c: '#b060e0' },
    scales: { n: STR('gear.items.RELICS.scales.n'), d: STR('gear.items.RELICS.scales.d'), c: '#e0b040' },
    // v2.36 해금 유물 2차 (12종)
    prism: { n: STR('gear.items.RELICS.prism.n'), d: STR('gear.items.RELICS.prism.d'), c: '#d8ecff' },
    brush: { n: STR('gear.items.RELICS.brush.n'), d: STR('gear.items.RELICS.brush.d'), c: '#b8b8c0' },
    wick: { n: STR('gear.items.RELICS.wick.n'), d: STR('gear.items.RELICS.wick.d'), c: '#ff5a4a' },
    droplet: { n: STR('gear.items.RELICS.droplet.n'), d: STR('gear.items.RELICS.droplet.d'), c: '#5aa8ff' },
    lantern: { n: STR('gear.items.RELICS.lantern.n'), d: STR('gear.items.RELICS.lantern.d'), c: '#6ad84a' },
    duelband: { n: STR('gear.items.RELICS.duelband.n'), d: STR('gear.items.RELICS.duelband.d'), c: '#e0303a' },
    glassheart: { n: STR('gear.items.RELICS.glassheart.n'), d: STR('gear.items.RELICS.glassheart.d'), c: '#c8e8f8' },
    chain: { n: STR('gear.items.RELICS.chain.n'), d: STR('gear.items.RELICS.chain.d'), c: '#d0d4dc' },
    staff: { n: STR('gear.items.RELICS.staff.n'), d: STR('gear.items.RELICS.staff.d'), c: '#c89060' },
    invhorn: { n: STR('gear.items.RELICS.invhorn.n'), d: STR('gear.items.RELICS.invhorn.d'), c: '#c8303a' },
    candle: { n: STR('gear.items.RELICS.candle.n'), d: STR('gear.items.RELICS.candle.d'), c: '#ff9a3a' },
    banner5: { n: STR('gear.items.RELICS.banner5.n'), d: STR('gear.items.RELICS.banner5.d'), c: '#b070f0' },
  };

  // v2.21 유물마다 고유 도트 (9×9칸) — MAPS·PAL에 'relic_키'로 등록해 바닥 드랍·HUD·캐릭터 창에 같이 쓴다
  const RELIC_ART = {'finger': {'rows': ['......kkk', '.....kwWk', '....kwWDk', '...kkDkk.', '..kwWk...', '.kwWDk...', 'kkDkk....', 'kwWk.....', 'kkk......'], 'pal': {'w': '#f0e6cc', 'W': '#c8b890', 'D': '#8a7a5a', 'k': '#0b0a0e'}}, 'boots': {'rows': ['..kkkk...', '..kbBk...', '..kbBk.g.', '..kbBkgG.', '.kkbBkkg.', 'kbbbbBBk.', 'kbbbbbBBk', 'kSSSSSSSk', '.kkkkkkk.'], 'pal': {'b': '#8a5a32', 'B': '#5a3a1e', 'S': '#3a2a1a', 'g': '#c8f080', 'G': '#78b040', 'k': '#0b0a0e'}}, 'eye': {'rows': ['.........', '..kkkkk..', '.kwwwwwk.', 'kwwYYYwwk', 'kwYkKkYwk', 'kwwYYYwwk', '.kwwwwwk.', '..kkkkk..', '.........'], 'pal': {'w': '#e8e4dc', 'Y': '#e8b830', 'k': '#0b0a0e', 'K': '#ffffff'}}, 'hourglass': {'rows': ['kkkkkkkkk', '.kGGGGGk.', '..kssSk..', '...kSk...', '....k....', '...kSk...', '..ksSSk..', '.kGGGGGk.', 'kkkkkkkkk'], 'pal': {'G': '#a07840', 's': '#f0d898', 'S': '#c8a058', 'k': '#0b0a0e'}}, 'emberheart': {'rows': ['.kk...kk.', 'kRRk.kRRk', 'kRhRkRRRk', 'kRhYRRRRk', 'kRRYWYRRk', '.kRRYRRk.', '..kRRRk..', '...kRk...', '....k....'], 'pal': {'R': '#c03a1a', 'h': '#ff8a5a', 'Y': '#ffb040', 'W': '#fff0a0', 'k': '#0b0a0e'}}, 'seal': {'rows': ['..kkkkk..', '.kgGGGgk.', 'kgGkkkGgk', 'kGkrrrkGk', 'kGkrWrkGk', 'kGkrrrkGk', 'kgGkkkGgk', '.kgGGGgk.', '..kkkkk..'], 'pal': {'g': '#5a5864', 'G': '#a8acb4', 'r': '#8a5a2a', 'W': '#d8a860', 'k': '#0b0a0e'}}, 'drum': {'rows': ['.kkkkkkk.', 'kwwwwwwwk', 'kWwwwwwWk', 'kRkRkRkRk', 'kRRkRkRRk', 'kRkRkRkRk', 'kDRRRRRDk', '.kkkkkkk.', 'k.......k'], 'pal': {'w': '#e8d8b0', 'W': '#c8b088', 'R': '#c8563a', 'D': '#7a2a1a', 'k': '#0b0a0e'}}, 'slimecore': {'rows': ['...kkk...', '..kgggk..', '.kgGgggk.', 'kgGgYggGk', 'kgggYYggk', 'kggGYggGk', '.kgggggk.', '..kkkkk..', '.........'], 'pal': {'g': '#5ab838', 'G': '#a8f070', 'Y': '#f0f8c0', 'k': '#0b0a0e'}}, 'fang': {'rows': ['kk.......', 'kWWk.....', '.kwWWk...', '..kwwWk..', '...kwwWk.', '....kRwk.', '.....kRRk', '......kRk', '.......k.'], 'pal': {'W': '#fff4e0', 'w': '#d8c8a8', 'R': '#c0202a', 'k': '#0b0a0e'}}, 'feather': {'rows': ['......kk.', '.....kwwk', '....kwbwk', '...kwbwbk', '..kwbwbk.', '.kwbwbk..', '.kbwbk...', '.kkkk....', 'kq.......'], 'pal': {'w': '#ffffff', 'b': '#a8c8f0', 'q': '#8a8aa0', 'k': '#0b0a0e'}}, 'greed': {'rows': ['..kkkkk..', '.kYYYYYk.', 'kYyYWYyYk', 'kYyWYWyYk', 'kYyyWyyYk', 'kYyWYWyYk', 'kYyYWYyYk', '.kYYYYYk.', '..kkkkk..'], 'pal': {'Y': '#f0c040', 'y': '#c08a18', 'W': '#fff4a0', 'k': '#0b0a0e'}}, 'crown': {'rows': ['.k...k...', 'kGk.kGk.k', 'kGGkGGkGk', 'kGPGGPGGk', 'kGGGGGGk.', 'kgggggk..', '.kkkkk...', '.........', '.........'], 'pal': {'G': '#d8c0ff', 'g': '#8a6ac8', 'P': '#ff5a8a', 'k': '#0b0a0e'}}, 'pact': {'rows': ['....k....', '...kRk...', '...kRk...', '..kRhRk..', '.kRhRRRk.', '.kRRRRRk.', '.kRRRRDk.', '..kRDDk..', '...kkk...'], 'pal': {'R': '#a3161c', 'h': '#ff6a6a', 'D': '#5a0a0e', 'k': '#0b0a0e'}}};


  Object.assign(RELIC_ART, { // v2.29 해금 유물 도트 (9×9)
    mirror: { rows: ['..kkkkk..', '.kyYYYyk.', 'kyWwbwWyk', 'kYwbWwbYk', 'kYbWkWwYk', 'kYwwkbwYk', 'kyWbwkWyk', '.kyYYYyk.', '..kkkkk..'], pal: { k: '#0b0a0e', y: '#a87a2a', Y: '#e0b040', W: '#e8f4ff', w: '#b8d8f0', b: '#7aa8d0' } },
    glove: { rows: ['..k.k.k..', '.kgkgkgk.', '.kgkgkgkk', '.kgggggGk', 'kGkgggggk', 'kGGgggggk', '.kGGgggk.', '..kRRRk..', '..kkkkk..'], pal: { k: '#0b0a0e', g: '#7a6a8a', G: '#4a3a58', R: '#a0303a' } },
    oldmap: { rows: ['.kkkkkkk.', 'kpppPpppk', 'kpPpprprk', 'kppPpPrpk', 'kpppPrprk', 'kPpppPppk', 'kppPpppPk', '.kpppPpk.', '..kkkkk..'], pal: { k: '#0b0a0e', p: '#e8d8a8', P: '#c0a870', r: '#c0303a' } },
    gravedirt: { rows: ['.........', '...kkk...', '..kdDdk..', '.kdDwwdk.', '.kDdwdDk.', 'kdDdDdDdk', 'kDdDdDdDk', 'kkkkkkkkk', '.........'], pal: { k: '#0b0a0e', d: '#6a5038', D: '#3e2c20', w: '#e8e0c8' } },
    horn: { rows: ['.......kk', '......kHk', '.....kHhk', 'kk..khhk.', 'kHkkhhk..', 'khHhhk...', 'kHhhk....', '.kkkk....', '.........'], pal: { k: '#0b0a0e', H: '#f0e0b0', h: '#c8a060' } },
    coal: { rows: ['.........', '...kkk...', '..kcOck..', '.kcOoOck.', '.kOoYoOk.', '.kcOoOck.', '..kcOck..', '...kkk...', '.........'], pal: { k: '#0b0a0e', c: '#3a3038', O: '#d0502a', o: '#ff9a3a', Y: '#ffe08a' } },
    twincoin: { rows: ['.kkkk....', 'kyYYyk...', 'kYwYYk...', 'kyYkkkk..', '.kkyYYyk.', '...kYwYYk', '...kyYYyk', '....kkkk.', '.........'], pal: { k: '#0b0a0e', y: '#c08a20', Y: '#f0c040', w: '#fff2b0' } },
    cloak: { rows: ['...kkk...', '..kfFfk..', '.kfFfFfk.', '.kFfFfFk.', 'kfFfFfFfk', 'kFfFfFfFk', 'kfFkFkFfk', 'kk.k.k.kk', '.........'], pal: { k: '#0b0a0e', f: '#c0c0c8', F: '#7a7a88' } },
    deadring: { rows: ['...kkk...', '..kVvVk..', '...kvk...', '.kkSsSkk.', 'kSk...kSk', 'ks.....sk', 'kSk...kSk', '.kkSsSkk.', '...kkk...'], pal: { k: '#0b0a0e', V: '#c070f0', v: '#7030a0', S: '#b8bcc8', s: '#6a6e7a' } },
    scales: { rows: ['....k....', '.kkkYkkk.', '.k..Y..k.', 'kYk.Y.kYk', 'kyk.Y.kyk', '.k..Y..k.', '...kYk...', '..kYYYk..', '..kkkkk..'], pal: { k: '#0b0a0e', Y: '#e0b040', y: '#a87a2a' } },
  });

  Object.assign(RELIC_ART, { // v2.36 해금 유물 2차 도트
    prism: { rows: ["....k....", "...kWk...", "...kWk...", "..kWwRk..", "..kwWOk..", ".kWwwYGk.", ".kwWwwBk.", "kWwwwwwVk", "kkkkkkkkk"], pal: {"k": "#0b0a0e", "W": "#ffffff", "w": "#a8c0e0", "R": "#ff4a4a", "O": "#ff9a3a", "Y": "#ffd34d", "G": "#62d46e", "B": "#5aa8ff", "V": "#b070f0"} },
    brush: { rows: ["......kkk", ".....kHhk", "....kHhk.", "...kHhk..", "..kmMk...", ".kgGmk...", "kgGgk....", "kGgk.....", "kkk......"], pal: {"k": "#0b0a0e", "H": "#c89060", "h": "#8a5a30", "m": "#c0c0c8", "M": "#7a7a88", "g": "#b8b8c0", "G": "#6a6a74"} },
    wick: { rows: ["......kR.", ".....kRYk", "....kk.R.", "...kSk...", "..kkkkk..", ".kBbBBBk.", "kBbBBBBBk", "kBBBBBbBk", ".kkkkkkk."], pal: {"k": "#0b0a0e", "R": "#ff4a4a", "Y": "#ffd34d", "S": "#c8a070", "B": "#3a3040", "b": "#7a6a88"} },
    droplet: { rows: ["....k....", "...kBk...", "...kbk...", "..kbbBk..", ".kbwbbBk.", ".kbwbbBk.", ".kbbbBBk.", "..kBBBk..", "...kkk..."], pal: {"k": "#0b0a0e", "B": "#2a6ac8", "b": "#5aa8ff", "w": "#e8f4ff"} },
    lantern: { rows: ["...kkk...", "..k...k..", ".kkkkkkk.", ".kYyOyYk.", ".kyOoOyk.", ".kYyOyYk.", ".kkkkkkk.", "..kMMMk..", "...kkk..."], pal: {"k": "#0b0a0e", "Y": "#e0b040", "y": "#a87a2a", "O": "#ff9a3a", "o": "#fff2b0", "M": "#5a4a3a"} },
    duelband: { rows: [".........", ".kkkkkkk.", "kRRRRRRRk", "krrrrrrrk", ".kkkkkRkk", ".....kRrk", "....kRrRk", "....kRkrk", "....kk.kk"], pal: {"k": "#0b0a0e", "R": "#e0303a", "r": "#901820"} },
    glassheart: { rows: [".kk...kk.", "kWwk.kwwk", "kwWwkwwbk", "kwwWwwbbk", ".kwwwbbk.", "..kwbbk..", "...kbk...", "....k....", "........."], pal: {"k": "#0b0a0e", "W": "#ffffff", "w": "#c8e8f8", "b": "#7ab0d8"} },
    chain: { rows: [".kkkk....", "kSssSk...", "ks..kkkk.", "kSkkSssSk", ".kkSk..sk", "...kSssSk", "....kkkk.", ".........", "........."], pal: {"k": "#0b0a0e", "S": "#e0e4ec", "s": "#7a808c"} },
    staff: { rows: ["......kkk", ".....kGgk", "....kkGgk", "...kWkkk.", "..kWk....", ".kWk.....", "kWk......", "kk.......", "........."], pal: {"k": "#0b0a0e", "G": "#d0a050", "g": "#8a6020", "W": "#c89060"} },
    invhorn: { rows: [".......kk", "......kRk", ".....kRrk", "....kRrk.", "...kRrk..", "..kRrk...", ".kWRrk...", "kWWkk....", "kkk......"], pal: {"k": "#0b0a0e", "R": "#d8404a", "r": "#801820", "W": "#e8dcc0"} },
    candle: { rows: ["....k....", "...kOk...", "...kYk...", "....k....", "...kWk...", "...kWk...", "...kwk...", "..kwwwk..", "..kkkkk.."], pal: {"k": "#0b0a0e", "O": "#ff9a3a", "Y": "#fff2b0", "W": "#f0e8d8", "w": "#b8a890"} },
    banner5: { rows: ["kk.......", "kWkkkkkk.", "kWRBGYPk.", "kWRBGYPkk", "kWkkkkkk.", "kWk......", "kWk......", "kWk......", "kkk......"], pal: {"k": "#0b0a0e", "W": "#c89060", "R": "#ff4a4a", "B": "#5aa8ff", "G": "#62d46e", "Y": "#ffd34d", "P": "#b070f0"} },
  });

  for (const k in RELIC_ART) { MAPS['relic_' + k] = RELIC_ART[k].rows; PAL['relic_' + k] = RELIC_ART[k].pal; }

  const hasRelic = k => !!(G && G.relics && G.relics.includes(k));

  const RELIC_SLOTS = 5;
 // v2.19 유물은 글 없이 칸으로 · v3.83 4칸 → 5칸, 가득 차면 더 줍지 못함 (버리기로 자리를 비움)
  function relicSlotsHTML() {
    const R = (G && G.relics) || [];
    return `<div class="relicSlots">${Array.from({ length: Math.max(RELIC_SLOTS, R.length) }, (_, i) => { const k = R[i], r = k && RELICS[k];
      return r ? `<div class="relicRow" style="--c:${r.c}" data-name="${r.n}" data-tip="${r.d}"><img class="px" src="${relicIconURL(k)}">${typeof BM !== 'undefined' ? BM.sealTag(k) : ''}</div>` : `<div class="relicRow empty" data-name="빈 유물 칸" data-tip="보스를 처치하면 유물을 얻습니다."></div>`; }).join('')}</div>`;
  }

  let RELIC_URL = null;

  // v2.19 도트 말풍선: #ui 안에 두어 다른 도트 안내문과 같은 배율·글꼴로 보인다
  const pxTip = (() => { let el = null; const ui = () => document.getElementById('ui');
    const get = () => { if (!el) { el = document.createElement('div'); el.className = 'pxTip pf glass'; ui().appendChild(el); } return el; };
    const k = () => { const r = ui().getBoundingClientRect(); return { r, s: r.width / 768 || 1 }; };
    return {
      show(html, c) { const t = get(); t.innerHTML = html; t.style.setProperty('--c', c || 'var(--gold-l)'); t.classList.add('on'); },
      at(cx, cy) { const t = get(), { r, s } = k(); let x = (cx - r.left) / s + 10, y = (cy - r.top) / s + 10; x = Math.min(x, 768 - t.offsetWidth - 4); y = Math.min(y, 432 - t.offsetHeight - 4); t.style.left = Math.max(4, x) + 'px'; t.style.top = Math.max(4, y) + 'px'; },
      beside(node) { const t = get(), { r, s } = k(), b = node.getBoundingClientRect(); let x = (b.right - r.left) / s + 6, y = (b.top - r.top) / s; if (x + t.offsetWidth > 764) x = (b.left - r.left) / s - t.offsetWidth - 6; y = Math.min(y, 432 - t.offsetHeight - 4); t.style.left = Math.max(4, x) + 'px'; t.style.top = Math.max(4, y) + 'px'; },
      hide() { if (el) el.classList.remove('on', 'pin'); }, get el() { return get(); } };
  })();

  { // 유물 효과는 마우스를 올렸을 때만
    const at = e => e.target.closest && e.target.closest('.relicRow[data-tip],.palRow[data-tip],#bkPanel[data-tip]');
    addEventListener('mouseover', e => { const r = at(e); if (!r) return; pxTip.show(`<div class="tN">${r.dataset.name}</div><div class="tD">${r.dataset.tip}</div>`, getComputedStyle(r).getPropertyValue('--c').trim() || null); pxTip.at(e.clientX, e.clientY); });
    addEventListener('mousemove', e => { if (at(e)) pxTip.at(e.clientX, e.clientY); });
    addEventListener('mouseout', e => { const r = at(e); if (r && !r.contains(e.relatedTarget)) pxTip.hide(); });
  }

  { // 스킬 아이콘에 마우스를 올리면 현재 직업/무기에 맞는 스킬 설명 표시
    const SK_IDS = ['skA', 'skK', 'skL', 'skD'];
    const skBox = $('skills');
    if (skBox) skBox.style.pointerEvents = 'auto';
    SK_IDS.forEach(id => { const el = $(id); if (el) el.style.pointerEvents = 'auto'; });
    const skAt = e => e.target.closest && e.target.closest('#skA,#skK,#skL,#skD');
    function skTipData(id) {
      const cls = (G && G.cls) || CUR, C = CLASSES[cls] || CLASSES.knight;
      const ws = G && typeof wSkill === 'function' ? wSkill() : null;
      const m = (ws && SK_META[ws]) || {};
      if (id === 'skA') {
        const nm = cls === 'gunner' ? STR('gear.items.skTipData.1') : cls === 'mage' ? STR('gear.items.skTipData.2') : STR('gear.items.skTipData.3');
        return [nm + ` <span class="key">${STR('gear.items.skTipData.h1')}</span>`, C.atkD, '#f4ede0']; // v2.63 키캡
      }
      if (id === 'skK') {
        const nm = m.K || C.skill;
        const cd = (G && G.stats) ? Math.max(0.5, skCdBase() * (1 - G.stats.cdr)).toFixed(1) : C.skillCd;
        const eq = G && typeof eqWeapon === 'function' ? eqWeapon(cls) : null;
        const extra = (ws && m.KD) ? m.KD : (ws && m.K && eq && eq.desc) ? eq.desc : C.skillD;
        return [`${nm} <span class="key">${STR('gear.items.skTipData.h2')}</span> <span style="color:var(--quiet)">${STR('gear.items.skTipData.h3', cd)}</span>`, extra, '#9fd2ff'];
      }
      if (id === 'skL') {
        const nm = m.L || C.awaken;
        const d = (ws === 'hourglass' && EQUIP_FX.hourglass) ? EQUIP_FX.hourglass.d : C.awakenD;
        if (G && G.cls === 'priest') return [`${nm} <span style="color:var(--quiet)">${STR('gear.items.skTipData.h4')}</span>`, d, '#ffd34d']; // v3.23 기적: 쓰는 기술이 아님
        return [`${nm} <span class="key">E</span> <span style="color:var(--quiet)">${STR('gear.items.skTipData.h5')}</span>`, d, '#ffd34d'];
      }
      if (typeof isRoll === 'function' && isRoll()) return [`${STR('gear.items.skTipData.h6')}<span class="key">SPACE</span>`, STR('gear.items.skTipData.4'), '#9ee88a']; // v3.20 기사 · 거너 · 사제
      return [`${STR('gear.items.skTipData.h7')}<span class="key">SPACE</span>`, STR('gear.items.skTipData.5'), '#9ee88a'];
    }
    addEventListener('mouseover', e => {
      const s = skAt(e); if (!s) return;
      const [n, d, c] = skTipData(s.id);
      pxTip.show(`<div class="tN">${n}</div><div class="tD">${d}</div>`, c);
      pxTip.at(e.clientX, e.clientY);
    });
    addEventListener('mousemove', e => { if (skAt(e)) pxTip.at(e.clientX, e.clientY); });
    addEventListener('mouseout', e => { const s = skAt(e); if (s && !s.contains(e.relatedTarget)) pxTip.hide(); });
  }

  const RELIC_URLS = {};

  const relicIconURL = key => { const k = RELIC_ART[key] ? key : 'emberheart'; return RELIC_URLS[k] || (RELIC_URLS[k] = (() => { const A = RELIC_ART[k], m = A.rows, [c, g] = mkCanvas(m[0].length * 2, m.length * 2); m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.' || !A.pal[ch]) return; g.fillStyle = A.pal[ch]; g.fillRect(x * 2, y * 2, 2, 2); })); return c.toDataURL(); })()); };


  // ---------------------------------------------------------------- 필드 드랍 (잡몹·엘리트)
  // 체력 물약: HP 회복 / 투지 구슬: 각성 게이지 / 금화 주머니: 골드 / 핏빛 영약: 8초 공격력 +30% / 장비: 낮은 확률, 줍는 즉시 더 좋으면 바로 장착

  // v2.32 드랍·상점 아이템 도트 다시 (2px 칸, 더 크게) — 하트·하트 그릇·방패 조각·투지 구슬·핏빛 영약
  MAPS.heartFullX = ["..kkk...kkk..", ".kRRRk.kRRRk.", "kRWPRRkRRRRrk", "kRWRRRRRRRRrk", "kRPRRRRRRRRrk", "kRRRRRRRRRrrk", ".kRRRRRRRRrk.", "..kRRRRRRrk..", "...kRRRRrk...", "....kRRrk....", ".....krk.....", "......k......"];

  MAPS.heartHalfX = ["..kkk...kkk..", ".kRRRk.keeEk.", "kRWPRRkeeeeEk", "kRWRRRkeeeeEk", "kRPRRRkeeeeEk", "kRRRRRkeeeeEk", ".kRRRRkeeeEk.", "..kRRRkeeEk..", "...kRRkeEk...", "....kRkEk....", ".....kkk.....", "......k......"];

  MAPS.heartUpX = ["..kkk...kkk..", ".kYYYk.kYYYk.", "kYoeEYkYEeeYk", "kYeeeeYeeeeyk", "kYeeeeoeeeeyk", "kYeeeoooeeeyk", ".kYeeeoeeeyk.", "..kYeeeeeyk..", "...kYeeeyk...", "....kYeyk....", ".....kyk.....", "......k......"];

  MAPS.shieldPkX = [".kkkkkkkkkk.", "kyYYYYYYYYyk", "kYTTSSSSSsYk", "kYTSSSSSSsYk", "kYSSSXXSSsYk", "kYSSXXXXSsYk", "kYSSSXXSSsYk", ".kYSSSSSsYk.", ".kYSSSSSsYk.", "..kYSSSsYk..", "...kYSsYk...", "....kYYk....", ".....kk....."];

  MAPS.orbX = [".......k......", "......kEk.....", ".....kDEBk....", "....kDDEBBk...", "...kDDEEBBBk..", "..kDDDEEBBBBk.", ".kCCCECCAAAAAk", "..kCCCCCAAAAk.", "..kCCCCCAAAAk.", "...kCCCCAAAk..", "...kCCCCAAAk..", "....kCCCAAk...", "....kCCCAAk...", "..k..kCCAk.k..", ".kBk.kCCAkkCk.", "kCAk..kCk.kABk", ".kk....k...kk."];
 // v3.13 투지 결정 (투지 구슬 대체)
  PAL.lootOrb = {"A": "#b0441a", "B": "#e8702a", "C": "#ffaa3c", "D": "#ffd34d", "E": "#fff6c8", "k": "#0b0a0e"};

  MAPS.pouchX = ["...kk.kk.kk.k....", "..kIIkFFkDDkDk...", "..kIDIFDFFBDBk...", "...kIIFFFDDBk....", "....kIIFFDDk.....", ".....kFFDDk......", "....kGGGCCC......", "..kkIGIFFFCkk....", ".kIIJIFAAFDCDk...", "kIIJIFFMLDDDDDk..", "kIIJFAFLLHADDDk..", "kIIFFALHHEADDBk..", "kIFFFFAHEADDBBk..", ".kFFFFDAADDBBkkk.", ".kFFFFDDDDBBBkMLk", "..kkFDDDDBBkkkHEk", "....kkkkkkk...kk."];
 // v3.13 금화 주머니 (상점 아이템 수준 2px 칸)
  PAL.lootPouch = {"A": "#48240e", "B": "#6e3c1a", "C": "#8a2a20", "D": "#9a5c2c", "E": "#a06a12", "F": "#c88446", "G": "#d24a3a", "H": "#e0a02a", "I": "#e8b478", "J": "#f8d8a8", "L": "#ffd34d", "M": "#fff6c0", "k": "#0b0a0e"};

  MAPS.crumbX = [".......kkkkkk..", ".....kkQWAQQQk.", ".kkkkQWAQQAQAjk", "kAaaQQQQqqqjjjk", ".kAaQQqqqqjjjk.", ".kAaQqjjjjjjk..", ".kaaajjjjjkk...", "..kaakkkkk.....", "...kk.........."];
 // v2.51 상점 아이템 수준 음식 도트 (2px 칸)
  MAPS.carrotX = ["........k....", ".....k.kGk.k.", "....kGkkGkkgk", ".....kLGGkgk.", "....kOOGgddk.", "....kOooddk..", "...kOWoook...", "...kWoUUUUk..", "..kOOoUUUk...", "..kOUUUUk....", ".kOoUUkk.....", ".kUUUk.......", "koUkk........", "kok..........", ".k..........."];

  MAPS.fishX = ["......kkk.......", ".....kssDk....k.", "..kkkTTSkDk.kksk", ".kTTTTTTSSSkSDDk", "kTTkSSssSDDSskk.", "kDSssssssDDDskk.", ".ksTSSSSSDSkssDk", "..kDDSSSSDk.kDDk", "...kkkkkkk...kDk", "..............k."];

  PAL.lootFood = {"k": "#0b0a0e", "W": "#fff2c8", "Q": "#f0b450", "q": "#c8782a", "j": "#8a4818", "A": "#fff0c8", "a": "#e2c288", "O": "#ffc070", "o": "#f8862a", "U": "#d0581a", "u": "#8e3410", "L": "#a8e868", "G": "#5ab840", "g": "#2e8a2a", "d": "#1a5420", "T": "#eef6ff", "S": "#a8c8e8", "s": "#6a90c0", "D": "#3a5888", "E": "#ffd34d"};

  MAPS.vialX = ["....kkk....", "...kcck....", "...kcck....", "....kGk....", "...kGgk....", "..kGVVgk...", ".kGVHVVvk..", "kGVHVVVVvk.", "kGVVVVVvvk.", "kgVVVVvvvk.", ".kvvvvvvk..", "..kkkkkk..."];

  PAL.lootHi = {"k": "#0b0a0e", "R": "#e8364a", "r": "#a01828", "W": "#fff0f0", "P": "#ff8a98", "e": "#2a141a", "E": "#4a2430", "Y": "#ffd34d", "y": "#b08020", "o": "#fff2b0", "S": "#a8b8c8", "s": "#6a7a8c", "T": "#e8f0f8", "D": "#3e4a5a", "B": "#7aa8e8", "b": "#3e5c98", "C": "#c8e0ff", "G": "#c8d0e0", "g": "#8a92a8", "c": "#8a6236", "V": "#d040b0", "v": "#801870", "H": "#ffb0f0", "n": "#6a6470", "N": "#45404c", "u": "#b06a3a", "X": "#c83040", "O": "#ff9a2a"};

  const LOOT = {
    hue: { n: STR('gear.items.LOOT.hue.n'), map: 'hue_r', sc: 2, c: '#ff5a4a' }, // v2.34 (색은 l.hue)
    meat:  { n: STR('gear.items.LOOT.meat.n'), map: 'heartHalfX', pal: 'lootHi', sc: 2, c: '#ff6a6a', light: '255,60,70' }, // v2.01 물약 → 하트
    bigmeat: { n: STR('gear.items.LOOT.bigmeat.n'), map: 'heartFullX', pal: 'lootHi', sc: 2, c: '#ff6a6a', light: '255,60,70' },
    orb:   { n: STR('gear.items.LOOT.orb.n'), map: 'orbX', pal: 'lootOrb', sc: 2, c: '#ffaa3c', light: '255,170,60' }, // v3.13 투지 구슬 → 투지 결정
    pouch: { n: STR('gear.items.LOOT.pouch.n'), map: 'pouchX', pal: 'lootPouch', sc: 2, c: '#ffd34d', light: '255,210,120' }, // v3.13 새 도트
    vial:  { n: STR('gear.items.LOOT.vial.n'), map: 'vialX', pal: 'lootHi', sc: 2, c: '#e070d0', light: '220,60,200' },
    armor: { n: STR('gear.items.LOOT.armor.n'), map: 'shieldPkX', pal: 'lootHi', sc: 2, c: '#c8d8e0', light: '200,220,240' }, // v2.00
    relic: { n: STR('gear.items.LOOT.relic.n'), map: 'relic', sc: 3, c: '#ff8a3a', light: '255,140,60' }, // v2.07
    heartUp: { n: STR('gear.items.LOOT.heartUp.n'), map: 'heartUpX', pal: 'lootHi', sc: 2, c: '#ffd34d', light: '255,210,90' }, // v2.02
    medal: { n: STR('gear.items.LOOT.medal.n'), map: 'medal', sc: 3, c: '#ffd34d', light: '255,210,90' }, // v2.02 무피격 보스 처치
    crumb: { n: STR('gear.items.LOOT.crumb.n'), map: 'crumbX', pal: 'lootFood', sc: 2, c: '#e8b060', light: '255,190,110' }, // v2.03 굳은 바게트 · v2.51 새 도트
    carrot: { n: STR('gear.items.LOOT.carrot.n'), map: 'carrotX', pal: 'lootFood', sc: 2, c: '#f08a2a', light: '255,150,60' }, // v2.13 당근 메이스 · v2.51 하트 반 칸
    fish: { n: STR('gear.items.LOOT.fish.n'), map: 'fishX', pal: 'lootFood', sc: 2, c: '#9fe8ff', light: '150,210,255' }, // v2.51 낚싯대
    mochi: { n: STR('gear.items.LOOT.mochi.n'), map: 'mochi', sc: 3, c: '#f8f0f4', light: '255,230,240' }, // v2.13 달토끼 떡메
    gear:  { n: STR('gear.items.LOOT.gear.n'), map: 'gear', sc: 2 },
    sealkey: { n: STR('gear.items.LOOT.sealkey.n'), map: null, sc: 2, get c() { return SK().c; }, get light() { return SK().rgb; } }, // v1.18 엘리트가 떨어뜨리는 보스 문 열쇠 (챕터마다 다름)
  };

  // 잡몹 한 마리당 소모품은 최대 1개, 장비는 따로 굴린다
  const LOOT_TABLE = [['meat', 0.03], ['orb', 0.05], ['pouch', 0.03], ['vial', 0.01]];

  function spawnLoot(type, x, y, it) {
    if (G && hasRelic('goldsack') && ['meat', 'bigmeat', 'crumb', 'carrot', 'fish', 'mochi'].includes(type)) return; // v4.86 저주받은 금화 자루: 하트 회복 아이템이 떨어지지 않음
    if (type === 'orb' && G && G.cls === 'priest') return; // v3.83 성직자는 각성 게이지를 안 씀 → 투지 결정이 나오지 않음
    const a = rand(0, TAU), sp = rand(30, 70);
    if (type === 'gear' && it && it.grade === 'rby') { sfx('legend'); sfx('boss'); flashT = Math.max(flashT, 0.1); flashColor = '#ff2a2a'; G.fx.push({ kind: 'skybeam', x, y, w: 30, c: '255,42,42', t: 1.0, max: 1.0 }); }
    if (type === 'gear' && it && it.grade === 'legend') { sfx('legend'); flashT = Math.max(flashT, 0.06); flashColor = '#ff9a2e'; G.fx.push({ kind: 'skybeam', x, y, w: 24, c: '255,160,60', t: 0.7, max: 0.7 }); }
    G.loot.push({ type, it, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, z: 6, vz: rand(110, 150), t: 0, life: 1e9, /* v1.19 바닥에 떨어진 아이템은 사라지지 않는다 */ bob: rand(0, TAU) });
  }

  function rollLoot(e) {
    if (isSemi(e)) {
      if (Math.random() < 0.10) spawnLoot('bigmeat', e.x, e.y);
      if (Math.random() < 0.3) spawnLoot(pick(['orb', 'pouch', 'vial']), e.x, e.y);
    } else if (isElite(e)) {
      if (Math.random() < 0.30) spawnLoot('bigmeat', e.x, e.y);
      if (Math.random() < 0.15) spawnLoot('armor', e.x, e.y); // v2.00
      if (Math.random() < 0.7) spawnLoot(pick(['orb', 'pouch', 'vial']), e.x, e.y);
    } else {
      let r = Math.random();
      for (const [k, p] of LOOT_TABLE) { if (r < p) { spawnLoot(k, e.x, e.y); break; } r -= p; }
    }
    if (Math.random() < (isElite(e) ? (G.stage >= 3 ? 0.05 : 0.03) : isSemi(e) ? 0.02 : 0)) spawnLoot('gear', e.x, e.y, makeItem(G.cls)); // v2.17 무기 드랍 줄임 (일반 몹 없음)
  }

  // 물약은 HP가, 구슬은 게이지가 가득 차 있으면 줍지 않고 바닥에 남겨 둔다 (필요할 때 주우러 가기)
  function lootWanted(l) {
    const P = G.player, s = G.stats;
    if (l.type === 'meat' || l.type === 'bigmeat') return P.hp < s.hp || P.poisonT > 0;
    if (l.type === 'armor') return (P.armor || 0) < ARMOR_MAX;
    if (l.type === 'heartUp' || l.type === 'medal') return s.hp < HEART_CAP;
    if (l.type === 'relic') return ((G.relics || []).length) < RELIC_SLOTS; // v3.83 유물 칸(5)이 가득 차면 줍지 않음
    if (l.type === 'hue') return true;
    if (l.type === 'crumb' || l.type === 'mochi' || l.type === 'carrot' || l.type === 'fish') return P.hp < s.hp;
    if (l.type === 'orb') return P.gauge < 100;
    return true;
  }

  // ---- v0.99 장비 효과 이펙트: 컨셉별 도트 연출 (2px 칸 · 검은/어두운 외곽선 · 디더). 바닥에 깔리는 것은 drawGearGround, 서 있는 것은 gearEnts(깊이 정렬), 나머지는 drawFx
  const GX = {
    // 결정적 난수 (프레임마다 같은 모양을 유지하거나 일정 간격으로 바꿀 때)
    hr(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); },
    c(x, y, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x) & ~1, Math.round(y) & ~1, 2, 2); },
    // 칸 목록을 외곽선과 함께: cells = [[x, y, col], ...]
    shape(cells, ol = '#0b0a0e', a = 1) {
      ctx.globalAlpha = a; ctx.fillStyle = ol;
      for (const q of cells) ctx.fillRect((Math.round(q[0]) & ~1) - 2, (Math.round(q[1]) & ~1) - 2, 6, 6);
      for (const q of cells) { ctx.fillStyle = q[2]; ctx.fillRect(Math.round(q[0]) & ~1, Math.round(q[1]) & ~1, 2, 2); }
      ctx.globalAlpha = 1;
    },
    // 바닥 타원 고리 (디더로 두께·옅어짐)
    ring(x, y, r, col, a, thick = 1, ry = 0.55, gap = 0, rot = 0) {
      const n = Math.max(24, Math.round(r * 1.5)); ctx.fillStyle = `rgba(${col},${a})`;
      for (let i = 0; i < n; i++) { if (gap && i % gap === 0) continue; const t = i / n * TAU + rot; for (let k = 0; k < thick; k++) { const rr = r - k * 2; ctx.fillRect(Math.round(x + Math.cos(t) * rr) & ~1, Math.round(y + Math.sin(t) * rr * ry) & ~1, 2, 2); } }
    },
    // 디더 원판 (가운데 진하고 바깥 옅게)
    disc(x, y, r, col, a, ry = 1, lv = 0.9) {
      ctx.fillStyle = `rgba(${col},${a})`; const R = Math.max(2, r), Ry = Math.max(2, r * ry);
      for (let yy = Math.round(y - Ry) & ~1; yy <= y + Ry; yy += 2) for (let xx = Math.round(x - R) & ~1; xx <= x + R; xx += 2) { const q = Math.hypot((xx - x) / R, (yy - y) / Ry); if (q < 1 && dith(xx >> 1, yy >> 1, lv * (1 - q * q))) ctx.fillRect(xx, yy, 2, 2); }
    },
    // 2px 선 (외곽선 있음/없음)
    line(x0, y0, x1, y1, col, ol) {
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 2)), pts = [];
      for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col]);
      if (ol) GX.shape(pts, ol); else for (const p of pts) GX.c(p[0], p[1], col);
    },
    // 바닥에 떨어지는 조각: 출발·속도·높이를 시간으로 계산 (튕김 1회)
    bit(b, el) {
      const T = Math.min(el, b.land), x = b.x + b.vx * T, y = b.y + b.vy * T * 0.6, z = Math.max(0, b.vz * T - 260 * T * T);
      return { x, y, z, landed: el >= b.land };
    },
  };

  const fxPush = f => { f.max = f.max || f.t; G.fx.push(f); return f; };

  const gxEl = f => f.max - f.t;
 // 지난 시간

  // 시체 폭발: 살점·뼛조각이 튀고, 핏빛 충격파 + 짧은 섬광, 바닥에 피
  function gxCorpse(e) {
    const bits = []; for (let i = 0; i < 16; i++) { const a = rand(0, TAU), sp = rand(50, 150); bits.push({ x: e.x, y: e.y - 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(90, 180), land: 0, bone: i % 3 === 0, c: pick(['#8a1a20', '#a3242a', '#5a0e12']) }); }
    for (const b of bits) b.land = b.vz / 130;
    fxPush({ kind: 'gx_corpse', x: e.x, y: e.y, t: 0.75, bits, r: 64 });
    splat(e.x, e.y, 34); splat(e.x + rand(-10, 10), e.y + rand(-4, 4), 18);
    for (let i = 0; i < 8; i++) { const a = rand(-Math.PI, 0); G.parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * rand(40, 110), vy: Math.sin(a) * rand(60, 150), t: rand(0.3, 0.6), c: pick(['#c0303a', '#7a1018', '#ff6a40']), g: 300, floor: e.y + rand(-4, 6) }); }
    addShake(2.5); sfx('crunch', 0.8); sfx('blast', 1.3);
  }

  // 불길 점멸: 점화 순간
  function gxIgnite(x, y) { fxPush({ kind: 'gx_ignite', x, y, t: 0.4 }); sfx('fireball', 1.4); }

  // 검기: 앞으로 날아가는 초승달 칼날
  function gxWave(ang) {
    const P = G.player, col = { knight: ['220,235,255', '#8fb8ff'], ranger: ['230,210,255', '#b08aff'], priest: ['255,240,200', '#ffd060'], mage: ['200,230,255', '#6ab8ff'], gunner: ['255,225,190', '#ff9a50'] }[G.cls] || ['220,235,255', '#8fb8ff'];
    fxPush({ kind: 'gx_wave', x: P.x, y: P.y - 10, ang, t: 0.3, c: col[0], c2: col[1] });
  }

  // 출혈: 상처에서 뿜는 피
  function gxSpurt(e, n = 9, ang) {
    const a0 = ang == null ? rand(-Math.PI, 0) : ang, h = enemyH(e) * 0.5;
    for (let i = 0; i < n; i++) { const a = a0 + rand(-0.5, 0.5), sp = rand(60, 150); G.parts.push({ x: e.x + rand(-3, 3), y: e.y - h, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, t: rand(0.35, 0.6), c: pick(['#c0202a', '#8a1018', '#e04048']), g: 380, floor: e.y + rand(-2, 6) }); }
    splat(e.x, e.y + 2, n + 4);
  }

  // 연쇄 번개: 꺾이는 번개 줄기 (조금 늦게 다음 대상으로)
  function gxBolt(a, b, delay = 0) { fxPush({ kind: 'gx_bolt', x0: a.x, y0: a.y - enemyH(a) * 0.5, x1: b.x, y1: b.y - enemyH(b) * 0.5, t: 0.32 + delay, max: 0.32 + delay, d0: delay, seed: rand(0, 999) }); }

  // 흡혈·핏빛 엄니: 생명 구슬이 플레이어에게 빨려 들어감
  function gxOrbs(e, kind) { for (let i = 0; i < 4; i++) fxPush({ kind: 'gx_orb', x: e.x + rand(-6, 6), y: e.y - enemyH(e) * 0.5, t: 0.55 + i * 0.07, d0: i * 0.07, sw: rand(-40, 40), o: kind }); }

  // 반격 파동
  function gxNova(x, y) { fxPush({ kind: 'gx_nova', x, y, t: 0.6, R: 92 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; G.parts.push({ x: x + Math.cos(a) * 10, y: y - 6 + Math.sin(a) * 6, vx: Math.cos(a) * 160, vy: Math.sin(a) * 90 - 30, t: 0.4, c: pick(['#ffe39a', '#fff6d8', '#ffb040']), g: 0, glow: true }); } sfx('perfect', 0.8); }

  // 처형: 붉은 X 베기
  function gxExec(e) { if ((e.gxExT || 0) > time) return; e.gxExT = time + 0.3; fxPush({ kind: 'gx_exec', x: e.x, y: e.y - enemyH(e) * 0.5, t: 0.28, s: Math.max(14, enemyW(e) * 0.8) }); }

  // 가시: 플레이어 둘레 땅에서 가시가 솟음
  function gxThorns(x, y) {
    const sp = []; for (let ring = 0; ring < 2; ring++) { const n = ring ? 11 : 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + ring * 0.3 + rand(-0.12, 0.12), r = ring ? rand(48, 64) : rand(24, 34); sp.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.6, h: ring ? randi(9, 12) : randi(12, 16), d: ring * 0.06 + rand(0, 0.03), lean: Math.cos(a) * 0.35 }); } }
    fxPush({ kind: 'gx_thorns', x, y, t: 0.6, sp });
    sfx('crunch', 1.4);
  }

  // 전투 집중: 모여드는 빛
  function gxFocus() { const P = G.player; fxPush({ kind: 'gx_focus', x: P.x, y: P.y, t: 0.35 }); sfx('ready', 1.2); }

  // 탐욕: 금화가 쏟아짐
  function gxCoins(x, y) {
    const bits = []; for (let i = 0; i < 13; i++) { const a = rand(0, TAU), sp = rand(30, 100); bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(140, 220), land: 0, f: rand(0, 6) }); }
    for (const b of bits) b.land = b.vz / 130;
    fxPush({ kind: 'gx_coins', x, y, t: 1.1, bits }); sfx('coin', 1.1);
  }

  // 선제·회피 후 치명: 별빛 폭발
  function gxCrit(e, first) {
    fxPush({ kind: 'gx_crit', x: e.x, y: e.y - enemyH(e) * 0.5, t: 0.32 });
    /* v4.15 「선제!」 글자 삭제 */
  }

  // 점액왕 4세트: 산성 점액이 터져 사방으로
  function gxAcid(x, y) {
    const bits = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rand(-0.2, 0.2), sp = rand(70, 130); bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(80, 150), land: 0, s: randi(2, 3) }); }
    for (const b of bits) b.land = b.vz / 130;
    fxPush({ kind: 'gx_acid', x, y, t: 0.85, bits, R: 84 });
    sfx('blast', 1.6); sfx('eat', 0.7);
  }

  // 기사단 4세트: 하늘에서 망령 대검이 내리꽂힘
  function gxGhostSword(e) { fxPush({ kind: 'gx_gsword', x: e.x, y: e.y + 2, t: 0.75, flip: Math.random() < 0.5 }); }

  const GSWORD = (() => { // 칼끝이 아래로 — 폭 7칸, 길이 26칸
    const rows = ['...www...', '...wWw...', '...www...', '....s....', '.wwwWwww.', 'wwWWWWWww', '.ww.S.ww.', '...sSs...', '...sSs...', '...sSs...', '...sSs...', '..bBWBb..', ...Array(16).fill('..bBWBb..'), '...BWB...', '...BWB...', '...BWB...', '...bWb...', '....W....', '....W....', '....w....'];
    return gCanvas(gOutline(fromRows(rows)), { k: '#101a3a', w: '#a8c0ff', W: '#ffffff', s: '#5a6ab0', S: '#8090d8', b: '#6a88d8', B: '#c8dcff' });
  })();

  // 핏빛 엄니 4세트(분노 상태) 발밑 표식은 drawGearGround

  // 바닥 레이어 (캐릭터·몬스터 아래)
  // v2.18 줄 시뮬레이션: 손잡이를 따라가며 늘어지고, 휘두를 때 끝으로 갈수록 늦게 따라와 마지막에 쫙 펴짐
  function lashSim(key, hx, hy, ang, n, seg, stiff, gy) {
    const P = G.player, dt = Math.min(0.05, Math.max(0, time - (P[key + 'T'] || time))); P[key + 'T'] = time;
    let L = P[key]; if (!L || L.length !== n + 1 || Math.hypot(L[0].x - hx, L[0].y - hy) > 40) { L = P[key] = []; for (let i = 0; i <= n; i++) L.push({ x: hx + Math.cos(ang) * seg * i, y: hy + Math.sin(ang) * seg * i }); }
    L[0].x = hx; L[0].y = hy;
    for (let i = 1; i <= n; i++) { const p = L[i], q = L[i - 1]; p.y += 300 * dt * (1 - stiff); let dx = p.x - q.x, dy = p.y - q.y; const d = Math.hypot(dx, dy) || 1; let nx = q.x + dx / d * seg, ny = q.y + dy / d * seg;
      if (stiff > 0) { const k = stiff * (0.4 + 0.6 * i / n); nx += (hx + Math.cos(ang) * seg * i - nx) * k; ny += (hy + Math.sin(ang) * seg * i - ny) * k; } if (gy != null && ny > gy) { ny = gy; nx += (p.x - nx) * 0.5; } p.x = nx; p.y = ny; }
    return L;
  }

  function drawCellPath(pts, colAt) { // 점들을 2px 칸으로 잇고 1칸 외곽선 (회전 없이 칸만)
    const cells = new Map();
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2)); for (let s = 0; s <= n; s++) { const x = snap2(a.x + (b.x - a.x) * s / n), y = snap2(a.y + (b.y - a.y) * s / n), k = x + ',' + y; if (!cells.has(k)) cells.set(k, colAt(i, s / n)); } }
    ctx.fillStyle = '#0b0a0e'; for (const k of cells.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (!cells.has((x + dx) + ',' + (y + dy))) ctx.fillRect(x + dx, y + dy, 2, 2); }
    for (const [k, c] of cells) { const [x, y] = k.split(',').map(Number); ctx.fillStyle = c; ctx.fillRect(x, y, 2, 2); }
  }

  function lashStiff(st) { const P = G.player; if (P.state !== 'attack') return 0; const pr = (P.t - st.wind) / st.swing; if (P.t < st.wind) return 0.05; if (pr < 1) return 0.1 + 0.75 * pr * pr; return Math.max(0, 0.85 - (P.t - st.wind - st.swing) * 5); }

  function drawCellPaths(list) { // 여러 줄을 한 덩어리로 칸 그리기 (외곽선은 덩어리 바깥에만)
    const cells = new Map();
    for (const [pts, colAt] of list) for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2)); for (let s = 0; s <= n; s++) { const x = snap2(a.x + (b.x - a.x) * s / n), y = snap2(a.y + (b.y - a.y) * s / n), k = x + ',' + y; if (!cells.has(k)) cells.set(k, colAt(i, s / n)); } }
    ctx.fillStyle = '#0b0a0e'; for (const k of cells.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (!cells.has((x + dx) + ',' + (y + dy))) ctx.fillRect(x + dx, y + dy, 2, 2); }
    for (const [k, c] of cells) { const [x, y] = k.split(',').map(Number); ctx.fillStyle = c; ctx.fillRect(x, y, 2, 2); }
  }

  // v2.19 채찍 줄: 손잡이 끝에 고정, 마디가 앞 마디를 늦게 따라와 휘어지고(중력 거의 없음), 뻣뻣함이 오르면 쫙 펴진다
  function whipSim(hx, hy, ang, n, seg, stiff, grav) {
    const P = G.player, dt = Math.min(0.05, Math.max(0, time - (P.whipT || time))); P.whipT = time;
    let L = P.whipL; if (!L || L.length !== n + 1 || Math.hypot(L[0].x - hx, L[0].y - hy) > 40) { L = P.whipL = []; for (let i = 0; i <= n; i++) L.push({ x: hx + Math.cos(ang) * seg * i, y: hy + Math.sin(ang) * seg * i }); }
    L[0].x = hx; L[0].y = hy;
    for (let i = 1; i <= n; i++) { const p = L[i], q = L[i - 1]; p.y += grav * dt; let dx = p.x - q.x, dy = p.y - q.y; const d = Math.hypot(dx, dy) || 1; let nx = q.x + dx / d * seg, ny = q.y + dy / d * seg;
      const k = stiff * (0.35 + 0.65 * (1 - i / n)); /* 끝으로 갈수록 덜 펴져 휘어짐이 남는다 */ nx += (hx + Math.cos(ang) * seg * i - nx) * k; ny += (hy + Math.sin(ang) * seg * i - ny) * k; p.x = nx; p.y = ny; }
    return L;
  }

  const wvt = () => { const P = G.player; return P.state === 'prs' && P.prsWhip ? P.prsWhip : null; };
 // v3.22 참회의 난타: 기본 공격 채찍 동작을 그대로 씀 (가상 시간 tt)
  function whipExt(st) { const P = G.player, V = wvt(); if (P.state !== 'attack' && !V) return 0; const t = V ? V.tt : P.t; // 0: 감김 → 1: 끝까지 뻗음
    if (t < st.wind) return 0.2 * t / st.wind;
    if (t < st.wind + st.swing * 0.6) return 0.2 + 0.8 * (t - st.wind) / (st.swing * 0.6);
    if (t < st.wind + st.swing + 0.05) return 1;
    return Math.max(0, 1 - (t - st.wind - st.swing - 0.05) / (st.rec * 0.7)); }

  function whipStiff(st) { const P = G.player, V = wvt(); if (P.state !== 'attack' && !V) return 0.32; const t = V ? V.tt : P.t, pr = (t - st.wind) / st.swing; // 휘두르는 동안 늘어지듯 따라오다 끝에서 쫙
    if (t < st.wind) return 0.06; if (pr < 1) return 0.04 + 0.5 * pr * pr * pr; return Math.max(0.2, 0.54 - (t - st.wind - st.swing) * 3); }
 // v2.19 덜 뻣뻣하게 — 끝까지 적당히 휜 채로
  function drawWhip(hx, hy) { // v2.19 고해의 채찍: 손잡이는 고정, 가죽 줄만 늘어나며 휘어 때린다
    const P = G.player, a = P.blade, st = SWING_PW[P.combo] || SWING_PW[0], ux = Math.cos(a), uy = Math.sin(a), ex = hx + ux * 12, ey = hy + uy * 12;
    const n = 12, len = 14 + (st.reach - 26) * whipExt(st), L = whipSim(ex, ey, a, n, len / n, whipStiff(st), P.state === 'attack' || wvt() ? 0 : 90);
    whipWrap(L, ex, ey, a, n, len);
    const thick = L.slice(0, 5).map((p, i) => { const q = L[Math.min(n, i + 1)], b = L[Math.max(0, i - 1)], nx = -(q.y - b.y), ny = q.x - b.x, d = Math.hypot(nx, ny) || 1; return { x: p.x + nx / d * 2, y: p.y + ny / d * 2 }; }); // 손잡이 쪽은 두껍게
    const lc = (i, t) => i >= n - 1 ? (i === n - 1 && t > 0.5 ? '#d8d0c0' : '#7a3a24') : (i % 2 ? '#7a3a24' : '#a0503a'); // 끝은 가는 끈 + 흰 매듭
    drawCellPaths([[[{ x: hx - ux * 2, y: hy - uy * 2 }, { x: ex, y: ey }], (i, t) => t < 0.2 ? '#8a8a94' : t > 0.8 ? '#c0c0c8' : '#3a1a14'], [thick, () => '#5a2a20'], [L, lc]]);
    P.lashTip = L[n];
  }

  // v2.19 채찍 3타: 손잡이를 중심으로 한 바퀴 돌 때 가죽 줄이 몸 둘레를 따라 둥글게 감긴다 (줄이 손잡이 뒤로 휘어 따라옴)
  function whipWrap(L, hx, hy, a, n, len) {
    const P = G.player, st = SWING_PW[2], V = wvt(); if ((P.state !== 'attack' && !V) || P.combo !== 2) return;
    const t = (V ? V.tt : P.t) - st.wind; if (t < -0.02 || t > st.swing + 0.06) return;
    const dir = Math.sign(st.a1 - st.a0) * (P.sign || 1), cx = P.x, cy = P.y - 8, R = Math.max(18, Math.hypot(hx - cx, hy - cy) + 6), k = Math.min(1, (t + 0.02) / 0.08);
    const a0 = Math.atan2(hy - cy, hx - cx);
    for (let i = 1; i <= n; i++) { const s0 = i / n, r = R + (st.reach - R) * 0.55 * s0, th = a0 - dir * (len * s0) / ((R + r) / 2); // 몸 둘레를 따라 뒤로 감긴 호
      const tx = cx + Math.cos(th) * r, ty = cy + Math.sin(th) * r * 0.8; L[i].x += (tx - L[i].x) * k; L[i].y += (ty - L[i].y) * k; }
  }

  // v2.19 사슬 분절검 3타: 검 모양 그대로 마디 사이가 벌어지며 곧게 늘어난다 (사슬은 틈에만 보임)
  function chainPieces(tex) {
    if (tex._chainP) return tex._chainP;
    const cy = tex.py, cuts = [];
    for (let x = 0; x < tex.w; x++) if (tex.cells[cy][x] === 'c') cuts.push(x);
    const bounds = [], out = []; let s0 = 0; for (const c of cuts) { bounds.push([s0, c]); s0 = c + 1; } bounds.push([s0, tex.w - 1]);
    for (const [a, b] of bounds) { const cells = tex.cells.map(r => r.slice(a, b + 1)), w = b - a + 1, px = a ? 0 : tex.px; // 첫 마디는 손잡이 기준, 나머지는 마디 시작점 기준
      let reach = 0; cells.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') reach = Math.max(reach, Math.hypot(x - px, y - tex.py)); }));
      out.push({ cells, w, h: tex.h, px, py: tex.py, pal: tex.pal, reach: Math.round(reach * 2), rot: {}, x0: a, x1: b }); }
    return (tex._chainP = out);
  }

  function chainExt() { const P = G.player, st = SWING_CH[2], t = P.t; // 0: 접힘 → 1: 최대로 늘어남
    if (t < st.wind) return 0.25 * t / st.wind;
    if (t < st.wind + st.swing * 0.35) return 0.25 + 0.75 * (t - st.wind) / (st.swing * 0.35);
    if (t < st.wind + st.swing) return 1;
    return Math.max(0, 1 - (t - st.wind - st.swing) / (st.rec * 0.7)); }

  function drawChainBlade(hx, hy) {
    const P = G.player, a = P.blade, tex = weaponTex('knight'), pcs = chainPieces(tex), n = pcs.length - 1;
    const gap = n > 0 ? Math.max(0, (SWING_CH[2].reach - tex.reach) / n) : 0, e = chainExt(), ux = Math.cos(a), uy = Math.sin(a);
    const off = k => (pcs[k].x0 - tex.px) * 2 + k * gap * e; // 각 마디의 시작점까지 거리
    for (let k = 1; k <= n; k++) { const d0 = (pcs[k - 1].x1 - tex.px) * 2 + (k - 1) * gap * e, d1 = off(k) + 1; // 마디 사이 사슬 (틈에만)
      if (d1 - d0 > 2) drawCellPath([{ x: hx + ux * d0, y: hy + uy * d0 }, { x: hx + ux * d1, y: hy + uy * d1 }], (i, t) => Math.floor(t * (d1 - d0) / 2) % 2 ? '#6a6e78' : '#3a3c44'); }
    for (let k = 0; k <= n; k++) { const d = k ? off(k) : 0; drawBlade(pcs[k], hx + ux * d, hy + uy * d, a); }
    const tip = off(n) + (pcs[n].w - 1) * 2; P.chainL = [{ x: hx, y: hy }, { x: hx + ux * tip, y: hy + uy * tip }];
  }

  function drawSmokeFloor() { // v2.13 향 연기: 발밑에 낮게 깔리는 성긴 뭉치 (디더 칸 · 캐릭터를 가리지 않음)
    if (!G.smoke || !G.smoke.length) return;
    for (const c of G.smoke) { const a = Math.min(1, c.t / 0.8);
      for (let k = 0; k < 5; k++) { const px = c.x + Math.cos(k * 1.7 + time * 0.6) * 24, py = c.y + Math.sin(k * 2.3 + time * 0.5) * 8, r = 7 + (k % 2) * 3;
        for (let dy = -r; dy <= r; dy += 2) for (let dx = -r * 1.6; dx <= r * 1.6; dx += 2) { const q = (dx * dx) / (r * r * 2.56) + (dy * dy) / (r * r); if (q > 1 || !dith((px + dx) >> 1, (py + dy) >> 1, a * (0.75 - q * 0.6))) continue; ctx.fillStyle = q < 0.3 ? '#d8d0e4' : '#9a90ac'; ctx.fillRect(snap2(px + dx), snap2(py + dy), 2, 2); } } }
  }

  function drawHarp() { const H = G.harp; if (!H || G.cls !== 'gunner') return; const m = muzzle(), ux = Math.cos(H.ang), uy = Math.sin(H.ang), L = H.len, hl = Math.min(14, L);
    if (L - hl > 2) drawCellPath([{ x: m.x, y: m.y }, { x: m.x + ux * (L - hl), y: m.y + uy * (L - hl) }], (i, t) => Math.floor(t * (L - hl) / 4) % 2 ? '#c8b080' : '#8a7450'); // 감기는 밧줄
    drawCellPath([{ x: m.x + ux * (L - hl), y: m.y + uy * (L - hl) }, { x: m.x + ux * L, y: m.y + uy * L }], (i, t) => t > 0.7 ? '#e8ecf0' : '#a8acb4'); // 작살대·촉
    const bx = m.x + ux * (L - 5), by = m.y + uy * (L - 5); // 미늘
    for (const sgn of [-1, 1]) drawCellPath([{ x: bx, y: by }, { x: bx - ux * 4 - uy * 4 * sgn, y: by - uy * 4 + ux * 4 * sgn }], () => '#e8ecf0'); }

  function drawPenance() { // v2.13 고해: 플레이어 발밑 붉은 원 (버프는 바닥 원)
    const P = G.player; if (!(P && P.penT > 0)) return; const r = 18, ry = 7, n = 28;
    for (let i = 0; i < n; i++) { if ((i + Math.floor(time * 8)) % 4 === 0) continue; const a = i / n * TAU; ctx.fillStyle = P.penT < 2 && Math.floor(time * 8) % 2 ? '#5a0a10' : '#d02030'; ctx.fillRect(snap2(P.x + Math.cos(a) * r), snap2(P.y + Math.sin(a) * ry), 2, 2); }
  }

  function drawSoupFloor() { // v2.10 끓는 수프: 바닥에 깔리는 국물 웅덩이 (2px 칸 · 가장자리는 디더로 사라짐)
    if (!G.soup || !G.soup.length) return;
    for (const q of G.soup) {
      const k = Math.min(1, q.t / 0.8, (4.5 - q.t) / 0.25 + 0.2), rx = 30, ry = 12;
      for (let yy = Math.round(q.y - ry) & ~1; yy <= q.y + ry; yy += 2) for (let xx = Math.round(q.x - rx) & ~1; xx <= q.x + rx; xx += 2) {
        const dx = xx - q.x, dy = yy - q.y, e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry); if (e > 1) continue;
        if (k < 1 && !dith(xx >> 1, yy >> 1, k * 1.1 - e * 0.3)) continue;
        const h = GX.hr(Math.round(dx / 2) * 0.37 + Math.round(dy / 2) * 1.91 + Math.floor(q.x) * 0.01);
        let c = e > 0.8 ? '#5a2410' : e > 0.62 ? '#9a3a14' : '#c8561a';
        if (e <= 0.8) { if (dy === -4 && dx > -18 && dx < -6) c = '#f0a050'; else if (dy === -2 && dx > -14 && dx < -10) c = '#ffd8a0'; else if (h > 0.96) c = '#6aa040'; else if (h > 0.935) c = '#3a7a2a'; else if (h > 0.9) c = '#f0b040'; else if (Math.sin(dx * 0.16 + dy * 0.45 + time * 2.4) > 0.72) c = '#e8843a'; }
        ctx.fillStyle = c; ctx.fillRect(xx, yy, 2, 2);
      }
      for (let i = 0; i < 5; i++) { // 보글보글: 부풀다 터지는 거품
        const bx = snap2(q.x + (GX.hr(q.x * 0.1 + i * 7.3) - 0.5) * 40), by = snap2(q.y + (GX.hr(q.y * 0.1 + i * 3.1) - 0.5) * 12), ph = (time * 1.3 + i * 0.37) % 1;
        if (ph < 0.55) { ctx.fillStyle = '#5a2410'; ctx.fillRect(bx - 1, by - 1, 4, 4); ctx.fillStyle = ph < 0.3 ? '#f0a050' : '#ffd8a0'; ctx.fillRect(bx, by, 2, 2); }
        else if (ph < 0.7) { ctx.fillStyle = '#ffe0b0'; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillRect(bx + ox, by + oy, 2, 2); }
      }
      if (k > 0.5) for (let i = 0; i < 3; i++) { const ph = (time * 0.7 + i * 0.33) % 1, sx = snap2(q.x - 14 + i * 14 + Math.sin(time * 3 + i) * 3), sy = snap2(q.y - 4 - ph * 18); if ((Math.floor(ph * 8) + i) % 3 === 2) continue; ctx.fillStyle = '#d8d0c8'; ctx.fillRect(sx, sy, 2, 2); }
    }
  }

  function drawGearGround() {
    const P = G.player, s = G.stats; if (!s) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // 불길 점멸: 타오르는 바닥
    if (G.pfire) for (const f of G.pfire) {
      const k = Math.min(1, f.t / 0.6), rx = 26, ry = 18, fl = Math.floor(time * 10), S0 = `rgba(255,220,120,${0.8 * k})`, S1 = `rgba(255,120,40,${0.65 * k})`, S2 = `rgba(170,40,16,${0.55 * k})`; // v2.19 색 문자열은 칸마다 만들지 않는다
      for (let yy = Math.round(f.y - ry) & ~1; yy <= f.y + ry; yy += 2) for (let xx = Math.round(f.x - rx) & ~1; xx <= f.x + rx; xx += 2) {
        const q = Math.hypot((xx - f.x) / rx, (yy - f.y) / ry); if (q >= 1) continue;
        const h = GX.hr(xx * 0.37 + yy * 1.91 + fl * 0.13), lv = (1 - q) * k;
        if (!dith(xx >> 1, yy >> 1, lv * 0.95)) continue;
        ctx.fillStyle = h > 0.85 ? S0 : h > 0.55 ? S1 : S2;
        ctx.fillRect(xx, yy, 2, 2);
      }
    }
    // 전투 집중: 발밑 예리한 고리 + 마름모 4개
    if (P.echoT > 0) {
      const k = Math.min(1, P.echoT / 0.4), R = 26, pul = 0.5 + 0.5 * Math.sin(time * 10);
      GX.ring(P.x, P.y + 1, R, '140,230,255', 0.85 * k, 2, 0.45, 5, time * 2.6);
      GX.ring(P.x, P.y + 1, R - 6, '220,250,255', (0.25 + 0.3 * pul) * k, 1, 0.45, 3, -time * 3.4);
      for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + time * 1.3, x = P.x + Math.cos(t) * (R + 4), y = P.y + 1 + Math.sin(t) * (R + 4) * 0.45; ctx.fillStyle = `rgba(200,245,255,${0.9 * k})`; for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [0, 0]]) ctx.fillRect((Math.round(x) & ~1) + dx, (Math.round(y) & ~1) + dy, 2, 2); }
    }
    // 선제·치명 준비: 금빛 조준 꺾쇠 4개
    if ((P.critNext || P.counterT > 0) && !P.dead) {
      const R = 28 + Math.sin(time * 6) * 2, a = 0.7 + 0.3 * Math.sin(time * 9);
      for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + Math.PI / 4 + time * 0.8, x = P.x + Math.cos(t) * R, y = P.y + 1 + Math.sin(t) * R * 0.45, ux = -Math.sign(Math.cos(t)) * 2, uy = -Math.sign(Math.sin(t)) * 2;
        ctx.fillStyle = `rgba(255,214,96,${a})`; for (let m = 0; m < 5; m++) { ctx.fillRect((Math.round(x) & ~1) + ux * m, Math.round(y) & ~1, 2, 2); ctx.fillRect(Math.round(x) & ~1, (Math.round(y) & ~1) + uy * m, 2, 2); } }
    }
    if (P.counterT > 0 && !P.dead) { // v2.27 반격 시간 남은 막대 (발밑, 금빛)
      const w = Math.max(2, Math.round(28 * Math.min(1, P.counterT / (P.counterMax || COUNTER_T)) / 2) * 2), x = snap2(P.x - 14), y = snap2(P.y + 8);
      ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x - 2, y - 2, 32, 6); ctx.fillStyle = '#5a4214'; ctx.fillRect(x, y, 28, 2); ctx.fillStyle = Math.floor(time * 10) % 2 && P.counterT < 0.6 ? '#fff2c0' : '#ffd34d'; ctx.fillRect(x, y, w, 2);
      if (Math.random() < 0.5) G.parts.push({ x: P.x + rand(-10, 10), y: P.y - rand(0, 24), vx: rand(-8, 8), vy: -rand(20, 45), t: 0.35, c: pick(['#ffd34d', '#fff2c0', '#ffb040']), g: 0, glow: true });
    }
    // 핏빛 엄니 4세트 분노 (HP 50% 이하): 붉은 톱니 고리 + 엄니 두 개
    if (s.set4.has('orc') && P.hp < s.hp * 0.5 && !P.dead) {
      const pul = 0.5 + 0.5 * Math.sin(time * 5), R = 24;
      GX.disc(P.x, P.y + 1, R * 0.9, '160,20,10', 0.25 + 0.12 * pul, 0.45, 0.5);
      const n = 28; for (let i = 0; i < n; i++) { const t = i / n * TAU - time * 1.2, rr = R + (i % 2 ? 0 : 3); GX.c(P.x + Math.cos(t) * rr, P.y + 1 + Math.sin(t) * rr * 0.45, `rgba(255,${i % 2 ? 70 : 120},50,${0.8})`); }
      for (const sd of [-1, 1]) { const bx = P.x + sd * (R + 6), by = P.y; ctx.fillStyle = 'rgba(255,230,200,0.85)'; for (let m = 0; m < 4; m++) ctx.fillRect((Math.round(bx + sd * (m < 2 ? 0 : -2 * (m - 1))) & ~1), (Math.round(by - m * 2) & ~1), 2, 2); }
      if (Math.random() < 0.3) { const t = rand(0, TAU); G.parts.push({ x: P.x + Math.cos(t) * R, y: P.y + Math.sin(t) * R * 0.45, vx: 0, vy: -rand(25, 50), t: 0.4, c: pick(['#ff5030', '#ffa060']), g: 0, glow: true }); }
    }
    // 바닥에 깔리는 일회성 효과
    for (const f of G.fx) {
      if (!f.kind || f.kind.slice(0, 3) !== 'gx_') continue;
      const el = gxEl(f), p = 1 - f.t / f.max;
      if (f.kind === 'gx_corpse') { const q = Math.min(1, el / 0.35); if (q < 1) { GX.disc(f.x, f.y, 14 + f.r * 0.6 * easeOut(q), '150,10,10', 0.5 * (1 - q), 0.55, 0.7); GX.ring(f.x, f.y, 10 + f.r * easeOut(q), '220,40,30', 0.85 * (1 - q), 3, 0.55, 0); GX.ring(f.x, f.y, 6 + f.r * 0.7 * easeOut(q), '255,140,60', 0.6 * (1 - q), 1, 0.55, 3); } }
      else if (f.kind === 'gx_ignite') { const q = easeOut(p); GX.ring(f.x, f.y, 8 + 22 * q, '255,140,40', 0.9 * (1 - p), 2, 0.7); GX.disc(f.x, f.y, 10 + 18 * q, '255,200,90', 0.5 * (1 - p), 0.7); }
      else if (f.kind === 'gx_nova') {
        const q = easeOut(Math.min(1, p * 1.3));
        GX.ring(f.x, f.y, 10 + f.R * q, '255,220,120', 0.9 * (1 - p), 3, 0.55);
        if (p > 0.15) GX.ring(f.x, f.y, 6 + f.R * 0.6 * easeOut((p - 0.15) / 0.85), '255,250,220', 0.6 * (1 - p), 1, 0.55, 4);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13, r0 = 8 + f.R * q * 0.5, r1 = 8 + f.R * q; ctx.fillStyle = `rgba(255,200,90,${0.7 * (1 - p)})`; for (let r = r0; r < r1; r += 4) ctx.fillRect(Math.round(f.x + Math.cos(a) * r) & ~1, Math.round(f.y + Math.sin(a) * r * 0.55) & ~1, 2, 2); }
        if (p < 0.25) GX.disc(f.x, f.y, 16, '255,250,220', 0.8 * (1 - p * 4), 0.6);
      }
      else if (f.kind === 'gx_focus') { const r = 44 * (1 - easeOut(p)) + 6, P0 = G.player; GX.ring(P0.x, P0.y + 1, r, '160,240,255', 0.9 * (1 - p * 0.6), 1, 0.45, 2, p * 3); }
      else if (f.kind === 'gx_acid') {
        const q = Math.min(1, el / 0.3); if (q < 1) { GX.ring(f.x, f.y, 10 + f.R * easeOut(q), '150,230,70', 0.85 * (1 - q), 2, 0.55, 0); GX.disc(f.x, f.y, 10 + 30 * q, '120,210,50', 0.45 * (1 - q), 0.55); }
        // 떨어진 점액 웅덩이 (작게, 금방 마름)
        for (const b of f.bits) { const B = GX.bit(b, el); if (!B.landed) continue; const fade = Math.max(0, f.t / 0.4); ctx.fillStyle = `rgba(120,210,50,${0.6 * Math.min(1, fade)})`; for (let i = -b.s; i <= b.s; i++) ctx.fillRect((Math.round(B.x) & ~1) + i * 2, Math.round(B.y) & ~1, 2, 2); }
      }
      else if (f.kind === 'gx_gsword') {
        const hitT = 0.16; if (el >= hitT) { const q = Math.min(1, (el - hitT) / 0.4), a = 1 - q;
          GX.ring(f.x, f.y, 8 + 46 * easeOut(q), '150,180,255', 0.85 * a, 2, 0.5);
          GX.disc(f.x, f.y, 26, '110,140,230', 0.35 * a, 0.5, 0.7);
          // 바닥 왕관 문장 (기사단)
          const cr = ['y...yy...y', 'yy.yyyy.yy', 'yyyyyyyyyy', 'yyyyyyyyyy']; ctx.fillStyle = `rgba(190,210,255,${0.8 * a})`;
          for (let j = 0; j < cr.length; j++) for (let i = 0; i < 10; i++) if (cr[j][i] === 'y') ctx.fillRect((Math.round(f.x) & ~1) - 10 + i * 2, (Math.round(f.y) & ~1) - 2 + j * 2 - 4, 2, 2); }
      }
    }
    ctx.restore();
  }

  // 서 있는 효과: 깊이 정렬에 넣는다
  function gearEnts(ents) {
    if (G.pfire) for (const f of G.pfire) for (let i = 0; i < 9; i++) { const ox = (GX.hr(f.x * 0.1 + i * 7.3) - 0.5) * 40, oy = (GX.hr(f.y * 0.1 + i * 3.1) - 0.5) * 26; if (Math.hypot(ox / 26, oy / 18) > 0.9) continue; ents.push({ y: f.y + oy, d: () => gxFlame(f.x + ox, f.y + oy, Math.min(1, f.t / 0.6), i) }); }
    for (const f of G.fx) if (f.kind === 'gx_thorns') for (const s of f.sp) ents.push({ y: s.y, d: () => gxSpike(f, s) });
    for (const f of G.fx) if (f.kind === 'gx_gsword') ents.push({ y: f.y + 1, d: () => gxSword(f) });
  }

  function gxFlame(x, y, k, i) {
    const fr = Math.floor(time * 12 + i * 3) % 4, h = Math.round((4 + (i % 3) + [0, 1, 2, 1][fr]) * k);
    if (h < 1) return;
    const cells = [], gx = Math.round(x) & ~1, gy = Math.round(y) & ~1;
    for (let j = 0; j < h; j++) { const t = j / h, w = t < 0.35 ? 1 : 0, sway = Math.round(Math.sin(time * 9 + i + j * 0.8) * (t > 0.5 ? 1 : 0)) * 2;
      for (let m = -w; m <= w; m++) cells.push([gx + m * 2 + sway, gy - j * 2, t > 0.7 ? '#fff0b0' : t > 0.4 ? '#ffd060' : m === 0 ? '#ff8a2a' : '#e04a1a']); }
    ctx.save(); GX.shape(cells, '#5a1008', 0.95); ctx.restore();
  }

  function gxSpike(f, s) {
    const el = gxEl(f) - s.d; if (el < 0) return;
    const up = el < 0.07 ? el / 0.07 : el < 0.32 ? 1 : Math.max(0, 1 - (el - 0.32) / 0.2), h = Math.round(s.h * up); if (h < 1) return;
    const cells = [], bx = Math.round(s.x) & ~1, by = (Math.round(s.y) & ~1) + (s.h - h) * 2; // 끝부터 솟고 끝을 남기며 가라앉는다
    for (let j = s.h - h; j < s.h; j++) { const t = j / s.h, w = t < 0.25 ? 2 : t < 0.6 ? 1 : 0, lx = Math.round(s.lean * j * 0.5) * 2;
      for (let m = -w; m <= w; m++) cells.push([bx + m * 2 + lx, by - j * 2, j === s.h - 1 ? '#f0ead0' : m < 0 ? '#a89a78' : m > 0 ? '#5a4e3a' : '#cfc4a0']); if (j === Math.round(s.h * 0.45)) cells.push([bx + lx + (s.lean > 0 ? 4 : -4), by - j * 2 - 2, '#cfc4a0']); }
    ctx.save(); GX.shape(cells); ctx.restore();
    if (el < 0.1) { ctx.fillStyle = 'rgba(90,70,50,0.7)'; ctx.fillRect(bx - 4, by + 2, 2, 2); ctx.fillRect(bx + 4, by + 2, 2, 2); }
  }

  function gxSword(f) {
    const el = gxEl(f), hitT = 0.16, W = GSWORD.width, H = GSWORD.height;
    let y, a; if (el < hitT) { y = f.y - 14 - (1 - el / hitT) * 130; a = 0.5 + 0.5 * el / hitT; } else { const q = (el - hitT) / (f.max - hitT); y = f.y - 14 + Math.min(1, (el - hitT) / 0.05) * 6 - Math.max(0, q - 0.5) * 30; a = q < 0.5 ? 1 : 1 - (q - 0.5) * 2; }
    const x = (Math.round(f.x - W / 2) & ~1), yy = Math.round(y - H + 10) & ~1;
    ctx.save(); ctx.globalAlpha = Math.max(0, a) * 0.92; if (f.flip) { ctx.translate(x + W, 0); ctx.scale(-1, 1); ctx.drawImage(GSWORD, 0, yy); } else ctx.drawImage(GSWORD, x, yy);
    ctx.restore();
    if (el < hitT) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(150,180,255,0.35)'; for (let k = 1; k < 5; k++) ctx.fillRect(Math.round(f.x) & ~1, yy - k * 8, 2, 4); ctx.restore(); }
    if (el > hitT && Math.random() < 0.5) G.parts.push({ x: f.x + rand(-10, 10), y: f.y - rand(0, 30), vx: rand(-8, 8), vy: -rand(30, 60), t: 0.5, c: pick(['#a8c0ff', '#e0ecff']), g: 0, glow: true });
  }

  // 위 레이어 (drawFx 에서 호출)
  function drawGearFx(f) {
    const el = gxEl(f), p = 1 - f.t / f.max;
    if (f.kind === 'gx_corpse') {
      if (el < 0.1) { ctx.globalCompositeOperation = 'lighter'; GX.disc(f.x, f.y - 8, 10 + el * 120, '255,220,170', 0.9 * (1 - el / 0.1)); ctx.globalCompositeOperation = 'source-over'; }
      const fade = Math.min(1, f.t / 0.25), cells = [];
      for (const b of f.bits) { const B = GX.bit(b, el), y = B.y - B.z;
        if (b.bone) { cells.push([B.x - 2, y, '#c8bea8'], [B.x, y, '#e8e0cc'], [B.x + 2, y, '#e8e0cc'], [B.x + 4, y + (B.landed ? 0 : -2), '#c8bea8']); } else { cells.push([B.x, y, b.c], [B.x + 2, y, b.c], [B.x, y - 2, '#c0303a'], [B.x + 2, y - 2, b.c]); } }
      GX.shape(cells, '#0b0a0e', fade);
    } else if (f.kind === 'gx_wave') {
      const q = easeOut(p), d = 18 + 175 * q, R = 44, span = 1.7, ux = Math.cos(f.ang), uy = Math.sin(f.ang) * 0.8;
      for (let g2 = 2; g2 >= 0; g2--) { // 잔상 2개 + 본체
        const dd = d - g2 * 14, cx = f.x + ux * (dd - R), cy = f.y + uy * (dd - R), a = g2 ? 0.35 / g2 : 1, cells = [];
        if (dd < 10) continue;
        for (let i = -20; i <= 20; i++) { const s = i / 20, ang = f.ang + s * span * 0.5, th = Math.round(5 * (1 - s * s)); for (let k = 0; k <= th; k++) { const rr = R - k * 2; cells.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 0.8, k <= 1 ? '#ffffff' : k <= 3 ? `rgb(${f.c})` : f.c2]); } }
        ctx.save(); if (g2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (1 - p); for (const c of cells) { ctx.fillStyle = c[2]; ctx.fillRect(Math.round(c[0]) & ~1, Math.round(c[1]) & ~1, 2, 2); } } else GX.shape(cells, '#141c34', p > 0.75 ? (1 - p) * 4 : 1); ctx.restore();
      }
      if (Math.random() < 0.6) G.parts.push({ x: f.x + ux * d + rand(-10, 10), y: f.y + uy * d + rand(-10, 10), vx: ux * 40, vy: uy * 40, t: 0.25, c: f.c2, g: 0, glow: true });
    } else if (f.kind === 'gx_bolt') {
      if (el < f.d0) return; const q = (el - f.d0) / (f.max - f.d0), flick = Math.floor(time * 24);
      if (q > 0.55 && flick % 2) return; // 끝날 때 깜빡임
      let rs = f.seed + flick * 13.1; const rnd = () => GX.hr(rs += 1.7);
      const L = Math.hypot(f.x1 - f.x0, f.y1 - f.y0), n = Math.max(3, Math.round(L / 12)), nx = -(f.y1 - f.y0) / (L || 1), ny = (f.x1 - f.x0) / (L || 1), pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n, off = i === 0 || i === n ? 0 : (rnd() - 0.5) * 18; pts.push([f.x0 + (f.x1 - f.x0) * t + nx * off, f.y0 + (f.y1 - f.y0) * t + ny * off]); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(70,120,255,0.45)';
      for (let i = 0; i < n; i++) { const [a0, b0] = pts[i], [a1, b1] = pts[i + 1], m = Math.ceil(Math.hypot(a1 - a0, b1 - b0) / 2); for (let k = 0; k <= m; k++) ctx.fillRect((Math.round(a0 + (a1 - a0) * k / m) & ~1) - 2, (Math.round(b0 + (b1 - b0) * k / m) & ~1) - 2, 6, 6); }
      ctx.restore();
      const cells = []; for (let i = 0; i < n; i++) { const [a0, b0] = pts[i], [a1, b1] = pts[i + 1], m = Math.ceil(Math.hypot(a1 - a0, b1 - b0) / 2); for (let k = 0; k <= m; k++) cells.push([a0 + (a1 - a0) * k / m, b0 + (b1 - b0) * k / m, q < 0.4 ? '#ffffff' : '#bfe0ff']); }
      // 곁가지 2개
      for (let j = 0; j < 2; j++) { const i = 1 + Math.floor(rnd() * (n - 1)), [a0, b0] = pts[i], ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0) + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6); let x = a0, y = b0; for (let k = 0; k < 5; k++) { x += Math.cos(ang) * 2 + (rnd() - 0.5) * 2; y += Math.sin(ang) * 2 + (rnd() - 0.5) * 2; cells.push([x, y, '#8fc8ff']); } }
      GX.shape(cells, '#1a2a6a');
      for (const [x, y, r] of [[f.x0, f.y0, 4], [f.x1, f.y1, 6]]) { const s = q < 0.3 ? r + 2 : r; const st = []; for (let k = -s; k <= s; k += 2) { st.push([x + k, y, '#e0f0ff']); st.push([x, y + k, '#e0f0ff']); } st.push([x, y, '#ffffff']); GX.shape(st, '#1a2a6a', 1 - q * 0.5); }
    } else if (f.kind === 'gx_orb') {
      if (el < f.d0) return; const P = G.player, q = Math.min(1, (el - f.d0) / (f.max - f.d0 - 0.05)), e2 = q * q;
      const tx = P.x, ty = P.y - 14, mx = (f.x + tx) / 2 + f.sw, my = Math.min(f.y, ty) - 40, x = (1 - e2) * (1 - e2) * f.x + 2 * (1 - e2) * e2 * mx + e2 * e2 * tx, y = (1 - e2) * (1 - e2) * f.y + 2 * (1 - e2) * e2 * my + e2 * e2 * ty;
      const [c1, c2, c3] = f.o === 'orc' ? ['#ffb080', '#ff6a30', '#7a2010'] : ['#ff8a90', '#d01828', '#4a0810'];
      if (q < 1) { const cells = [[x, y - 2, c2], [x - 2, y, c2], [x, y, c1], [x + 2, y, c2], [x - 2, y + 2, c2], [x, y + 2, c2], [x + 2, y + 2, c3 === '#7a2010' ? '#c04020' : '#901018'], [x, y + 4, c2], [x - 2, y - 2, c1]]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c2; ctx.globalAlpha = 0.5; for (let k = 1; k < 4; k++) { const e3 = Math.max(0, e2 - k * 0.05); ctx.fillRect(Math.round((1 - e3) * (1 - e3) * f.x + 2 * (1 - e3) * e3 * mx + e3 * e3 * tx) & ~1, Math.round((1 - e3) * (1 - e3) * f.y + 2 * (1 - e3) * e3 * my + e3 * e3 * ty) & ~1, 2, 2); } ctx.restore(); GX.shape(cells, c3); }
      else if (!f.popped) { f.popped = true; for (let i = 0; i < 6; i++) { const a = rand(0, TAU); G.parts.push({ x: P.x + Math.cos(a) * 8, y: P.y - 14 + Math.sin(a) * 6, vx: Math.cos(a) * 30, vy: -rand(30, 60), t: 0.4, c: c1, g: 0, glow: true }); } }
    } else if (f.kind === 'gx_exec') {
      const s = f.s * (0.6 + 0.4 * easeOut(Math.min(1, p * 3))), cells = [], a = p > 0.6 ? (1 - p) / 0.4 : 1;
      for (let k = -s; k <= s; k += 2) { const w = Math.abs(k) < s * 0.6 ? '#ffffff' : '#ff4040'; cells.push([f.x + k, f.y + k * 0.8, w]); if (p > 0.1) cells.push([f.x + k, f.y - k * 0.8, w]); }
      GX.shape(cells, '#3a0006', a);
    } else if (f.kind === 'gx_coins') {
      const fade = Math.min(1, f.t / 0.3), cells = [];
      for (const b of f.bits) { const B = GX.bit(b, el), y = B.y - B.z, fr = Math.floor(el * 14 + b.f) % 4, w = B.landed ? 1 : [1, 1, 0, 1][fr];
        if (w) cells.push([B.x - 2, y - 2, '#ffd860'], [B.x, y - 2, '#fff0a0'], [B.x + 2, y - 2, '#e8b830'], [B.x - 2, y, '#e8b830'], [B.x, y, '#c8901c'], [B.x + 2, y, '#e8b830'], [B.x - 2, y + 2, '#c8901c'], [B.x, y + 2, '#a87a18'], [B.x + 2, y + 2, '#a87a18'], [B.x, y - 4, '#ffd860'], [B.x, y + 4, '#8a6010'], [B.x - 4, y, '#e8b830'], [B.x + 4, y, '#a87a18']); else cells.push([B.x, y - 4, '#ffe080'], [B.x, y - 2, '#ffd860'], [B.x, y, '#c89a28'], [B.x, y + 2, '#a87a18'], [B.x, y + 4, '#8a6010']); }
      GX.shape(cells, '#2a1a04', fade);
      if (el < 0.12) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; GX.disc(f.x, f.y - 6, 14, '255,220,120', 0.7 * (1 - el / 0.12)); ctx.restore(); }
    } else if (f.kind === 'gx_crit') {
      const q = easeOut(p), r = 8 + 22 * q, cells = [];
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, L = i % 2 ? r * 0.55 : r; for (let k = 4; k < L; k += 2) cells.push([f.x + Math.cos(a) * k, f.y + Math.sin(a) * k, k < L * 0.5 ? '#ffffff' : '#ffd060']); }
      cells.push([f.x, f.y, '#ffffff']); GX.shape(cells, '#3a2400', 1 - p);
    } else if (f.kind === 'gx_acid') {
      if (el < 0.1) { ctx.globalCompositeOperation = 'lighter'; GX.disc(f.x, f.y - 10, 8 + el * 160, '200,255,140', 0.8 * (1 - el / 0.1)); ctx.globalCompositeOperation = 'source-over'; }
      const cells = []; for (const b of f.bits) { const B = GX.bit(b, el); if (B.landed) continue; const y = B.y - B.z - 8; for (let i = -1; i <= 1; i++) cells.push([B.x + i * 2, y - 2, i < 0 ? '#e8ffc0' : '#b8f080']); for (let i = -b.s + 1; i <= b.s - 1; i++) cells.push([B.x + i * 2, y, i < 0 ? '#b8f080' : '#7ac843']); for (let i = -1; i <= 1; i++) cells.push([B.x + i * 2, y + 2, '#4a9028']); }
      GX.shape(cells, '#1a3a0a');
      if (el < 0.5 && Math.random() < 0.5) { const a = rand(0, TAU); G.parts.push({ x: f.x + Math.cos(a) * rand(4, 30), y: f.y + Math.sin(a) * rand(2, 14), vx: 0, vy: -rand(20, 40), t: 0.4, c: pick(['#b8f080', '#e8ffc0']), g: 0, glow: true }); }
    }
  }

  // 머리 위 표식: 출혈 중 핏방울, 처형 가능(HP 30% 이하) 해골
  const BLOOD_ICON = gCanvas(gOutline(fromRows(['..r..', '.rrr.', 'rrRrr', 'rRwRr', 'rrRrr', '.rrr.'])), { r: '#c0202a', R: '#7a1018', w: '#ff9aa0', k: '#0b0a0e' });

  const ICE_ICON = gCanvas(gOutline(fromRows(['..w..', 'w.w.w', '.wbw.', 'w.w.w', '..w..'])), { w: '#cfefff', b: '#7ac0e8', k: '#0b0a0e' });
 // v2.03 둔화
  const BIND_ICON = gCanvas(gOutline(fromRows(['.ttt.', 'tTtTt', 'ttTtt', 'tTtTt', '.ttt.'])), { t: '#e85a7a', T: '#ffd0dc', k: '#0b0a0e' });
 // v2.05 속박(실)
  const MOON_S_ICON = gCanvas(gOutline(fromRows(['.ss..', 's....', 's....', 's....', '.ss..'])), { s: '#e8eef8', k: '#0b0a0e' });
 // v2.05 은빛 달 표식
  const MOON_D_ICON = gCanvas(gOutline(fromRows(['..dd.', '....d', '....d', '....d', '..dd.'])), { d: '#9a7ae8', k: '#0b0a0e' });
 // v2.05 흑빛 달 표식
  const TS_ICON = gCanvas(gOutline(fromRows(['yyyyy', '.w.w.', '..s..', '.wsw.', 'yyyyy'])), { y: '#ffd34d', w: '#d8f0ff', s: '#ffd080', k: '#0b0a0e' });
 // v2.08 시간 정지(모래시계)
  const BURN_ICON = gCanvas(gOutline(fromRows(['..r..', '.rYr.', 'rYyYr', 'rYyYr', '.rrr.'])), { r: '#ff6a2a', Y: '#ffb040', y: '#fff0b0', k: '#0b0a0e' });
 // v2.10 화상
  const MOCHI_ICON = gCanvas(gOutline(fromRows(['.mmm.', 'mmmmM', 'mimmM', 'mmmMM', '.MMM.'])), { m: '#f8f0f4', M: '#d8c8d0', i: '#f0a0b8', k: '#0b0a0e' });
 // v2.13 떡에 붙음
  const STUN_ICON = gCanvas(gOutline(fromRows(['..y..', '.yyy.', 'yyYyy', '.yyy.', '.y.y.'])), { y: '#ffd34d', Y: '#fff2b0', k: '#0b0a0e' });
 // v2.03 기절
  const SKULL_ICON = gCanvas(gOutline(fromRows(['.www.', 'wwwww', 'wrwrw', 'wwwww', '.wkw.'])), { w: '#e8e0cc', r: '#ff3030', k: '#0b0a0e' });

  function iceFeet(e) { // v2.03 둔화: 발목에 얼음 칸 (2px 칸 · 어두운 외곽)
    const x = Math.round(e.x) & ~1, y = Math.round(e.y) & ~1, w = Math.max(6, Math.round(e.r * 0.8)) & ~1;
    for (const [dx, h] of [[-w, 4], [-w + 4, 2], [w - 4, 4], [w, 2]]) { ctx.fillStyle = '#1a3a5a'; ctx.fillRect(x + dx - 1, y - h - 1, 4, h + 2); ctx.fillStyle = h > 2 ? '#cfefff' : '#7ac0e8'; ctx.fillRect(x + dx, y - h, 2, h); }
  }

  const CARROT_GH = ['g.oo.', '.gooO'], CARROT_GV = ['g.', '.o', 'oo', 'oO', '.O'];
 // v2.15 회전은 칸 단위 두 장
  const BALL_GLYPH = ['.kk.', 'kbbk', 'kbBk', '.kk.'], DUCK_GLYPH = ['.yy..', 'yyky.', 'yyyyo', '.yyy.'], COFFIN_GLYPH = ['.cccc.', 'ccwwcc', 'cwwwwc', 'ccwwcc', '.cccc.'];

  const CAT_GLYPH = ['k...k', 'kckck', 'kcwck', 'kcccc', '.kkk.'], BONE_GLYPH = ['w...w', 'wwwww', 'w...w'], WISP_GLYPH = ['.www.', 'wkwkw', 'wwgww', '.w.w.'];

  function drawWproj() {
    // v2.08 먼지 구름 · 수프 웅덩이: 디더 칸 (2px)
    if (G.dustC) for (const c of G.dustC) { const a = Math.min(1, c.t / 0.6); for (let dy = -6; dy <= 6; dy += 2) for (let dx = -14; dx <= 14; dx += 2) { if ((dx * dx) / 196 + (dy * dy) / 36 > 1 || ((dx + dy) / 2 + Math.floor(time * 4)) % 2 || a < 0.5 && (dx + dy) % 4) continue; ctx.fillStyle = (dx + dy) % 6 ? '#8a8478' : '#b8b0a0'; ctx.fillRect(snap2(c.x + dx), snap2(c.y + dy - 4), 2, 2); } }
    if (!G.wproj) return;
    for (const w of G.wproj) {
      if (w.k === 'sickle') { const r = rotW(weaponTex('ranger'), w.spin || 0, 1); ctx.drawImage(r.c, snap2(w.x) - r.o + 1, snap2(w.y) - r.o + 1); continue; }
      if (w.k === 'puffx' || /^(krs|ars|grs|mrs|prs)/.test(w.k)) continue; // v3.21 기사 투척 무기는 41_krs.js에서 그림
      if (w.k === 'ball' || w.k === 'duckb' || w.k === 'coffin' || w.k === 'carrotm') { const g = w.k === 'ball' ? BALL_GLYPH : w.k === 'duckb' ? DUCK_GLYPH : w.k === 'carrotm' ? (Math.floor(w.spin || 0) % 2 ? CARROT_GH : CARROT_GV) : COFFIN_GLYPH, pal = w.k === 'carrotm' ? { g: '#5ab040', o: '#f08a2a', O: '#b8561a' } : w.k === 'ball' ? { k: '#2a1a10', b: '#6a5a4a', B: '#a89878' } : w.k === 'duckb' ? { y: '#ffe070', k: '#0b0a0e', o: '#f08a2a' } : { c: '#5a3a22', w: '#c8c0a8' }, x0 = snap2(w.x) - g[0].length, y0 = snap2(w.y) - g.length - (w.k === 'coffin' ? 4 : 0);
        g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x0 + x * 2 - 1, y0 + y * 2 - 1, 4, 4); })); g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; ctx.fillStyle = pal[ch] || '#fff'; ctx.fillRect(x0 + x * 2, y0 + y * 2, 2, 2); })); continue; }
      const g = w.k === 'cat' ? CAT_GLYPH : w.k === 'wisp' ? WISP_GLYPH : BONE_GLYPH, pal = w.k === 'cat' ? { k: '#16233a', c: '#7af0ff', w: '#ffffff' } : w.k === 'wisp' ? { w: '#e8e0cc', k: '#0b0a0e', g: '#7aff7a' } : { w: '#ece2c8' }, x0 = snap2(w.x) - g[0].length, y0 = snap2(w.y) - g.length;
      g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; ctx.fillStyle = w.k === 'bone' ? '#3a3020' : '#0b0a0e'; ctx.fillRect(x0 + x * 2 - 1, y0 + y * 2 - 1, 4, 4); }));
      g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; ctx.fillStyle = pal[ch] || '#ffffff'; ctx.fillRect(x0 + x * 2, y0 + y * 2, 2, 2); }));
    }
  }

  function threadBind(e) { // v2.05 속박: 몸을 가로지르는 붉은 실 두 줄 (2px 칸)
    const x = Math.round(e.x) & ~1, h = Math.round(Math.min(40, enemyH(e) * 0.6)) & ~1, w = Math.max(8, Math.round(e.r)) & ~1;
    for (const yy of [h * 0.35, h * 0.65]) { const y = (Math.round(e.y - yy) & ~1); ctx.fillStyle = '#5a1020'; ctx.fillRect(x - w - 1, y - 1, w * 2 + 2, 4); ctx.fillStyle = '#e85a7a'; ctx.fillRect(x - w, y, w * 2, 2); }
  }

  function drawGearTop() {
    const s = G.stats; if (!s) return; const ex = s.efx.has('exec');
    for (const e of G.enemies) { if (e.dead || e.type === 'flag' || e.rise > 0) continue;
      const top = Math.round(e.y - enemyH(e) - 14) & ~1; let x = Math.round(e.x) & ~1;
      const icons = []; if (e.bleedT > 0) icons.push(BLOOD_ICON); if (e.burnT > 0) icons.push(BURN_ICON); if (e.st && e.st.tsT > 0) icons.push(TS_ICON); else if (e.st && e.st.stunT > 0) icons.push(STUN_ICON); if (e.st && e.st.bindT > 0) { icons.push(BIND_ICON); threadBind(e); } if (e.st && e.st.moonS) icons.push(MOON_S_ICON); if (e.st && e.st.moonD) icons.push(MOON_D_ICON); if (e.st && e.st.slowT > 0) { if (time < (e.st.mochiU || 0)) icons.push(MOCHI_ICON); else { icons.push(ICE_ICON); iceFeet(e); } } if (ex && e.hp < e.maxHp * 0.3 && e.type !== 'boss') icons.push(SKULL_ICON);
      if (!icons.length) continue; x -= (icons.length * 16 - 2) / 2;
      icons.forEach((ic, i) => { const bob = Math.round(Math.sin(time * 6 + i) * 1) * 2; ctx.globalAlpha = ic === SKULL_ICON ? 0.75 + 0.25 * Math.sin(time * 10) : 1; ctx.drawImage(ic, (x + i * 16) & ~1, top + bob); });
      ctx.globalAlpha = 1;
    }
  }

  function gearLights(lights) {
    const P = G.player, s = G.stats;
    if (BLL.length) for (const l of BLL) lights.push(l); // v4.12 평온의 빛 선 효과 조명
    if (G.pfire) for (const f of G.pfire) lights.push({ x: f.x, y: f.y - 8, r: 70, a: 0.7 * Math.min(1, f.t / 0.6), c: '255,130,40', ca: 0.2 * Math.min(1, f.t / 0.6) });
    if (P && P.echoT > 0) lights.push({ x: P.x, y: P.y, r: 46, a: 0.4, c: '140,230,255', ca: 0.1 });
    if (P && s && s.set4.has('orc') && P.hp < s.hp * 0.5) lights.push({ x: P.x, y: P.y, r: 50, a: 0.4, c: '255,60,30', ca: 0.12 });
    for (const f of G.fx) {
      if (!f.kind || f.kind.slice(0, 3) !== 'gx_') continue; const p = 1 - f.t / f.max, a = 1 - p;
      const L = { gx_corpse: [90, '255,90,50'], gx_ignite: [70, '255,140,40'], gx_wave: [60, f.c], gx_nova: [120, '255,220,120'], gx_acid: [100, '150,240,70'], gx_gsword: [110, '150,180,255'], gx_coins: [50, '255,210,90'], gx_crit: [50, '255,220,120'], gx_exec: [40, '255,60,60'], gx_thorns: [60, '220,210,170'] }[f.kind];
      if (L) { let x = f.x, y = f.y; if (f.kind === 'gx_wave') { const d = 18 + 175 * easeOut(p); x += Math.cos(f.ang) * d; y += Math.sin(f.ang) * 0.8 * d; } lights.push({ x, y, r: L[0], a: 0.7 * a, c: L[1], ca: 0.22 * a }); }
      if (f.kind === 'gx_bolt' && gxEl(f) >= f.d0) { lights.push({ x: f.x1, y: f.y1, r: 70, a: 0.8 * a, c: '140,190,255', ca: 0.3 * a }); lights.push({ x: (f.x0 + f.x1) / 2, y: (f.y0 + f.y1) / 2, r: 60, a: 0.5 * a, c: '140,190,255', ca: 0.15 * a }); }
    }
  }

;

