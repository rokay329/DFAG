'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/hud.js — v4.26 코드 재분류 (옛 frame.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';


'use strict';

// 잿빛 왕관 원정대 — 13_update_render.js : 보상, 휴식, 배너, 업데이트(매 프레임 로직), 렌더(그리기 순서), 보스 경고·버프 표시

  // ---------------------------------------------------------------- 보상
  function bossDefeated(b) {
    if (G.sqz && !G.sqz.out) { G.sqz.out = true; G.sqz.outT = 0; } // v2.40 방책이 다시 하늘로 걷힌다
    rec(`boss_${G.cls}_${G.stage}`); { const P = G.player; if (P.hp <= 1) recOnce('u_glass'); if (G.hitStage !== G.stage) recOnce('u_staff'); if (G.stage === 1 && time - (G.stT0 || 0) < 480) recOnce('u_candle'); if (G.stage === 4) { const n = ['knight', 'ranger', 'mage', 'priest', 'gunner'].filter(c => (SAVE.rec[`boss_${c}_4`] || 0) > 0).length; SAVE.rec.cls4 = n; unlockCheck(); } } // v2.36 해금 기록 { const onFl = new Set(G.loot.filter(l => l.type === 'relic' && l.life > 0).map(l => l.relic)), left = Object.keys(RELICS).filter(k => !hasRelic(k) && !relicLocked(k) && !onFl.has(k)); if (left.length) { const l0 = G.loot.length; spawnLoot('relic', b.x, b.y - 4); const L1 = G.loot[l0]; if (L1) L1.relic = pick(left); } else { G.crystal += 2; lootFeed('유물이 더 없다 — 정령의 결정 +2', '#9fd2ff'); } } // v2.07 보스 유물
    if (G.bossClean) { G.bossClean = false; rec('nohit'); rec(`nohit_${G.cls}_${G.stage}`); spawnLoot('medal', b.x, b.y); lootFeed(STR('ui.hud.bossDefeated.1'), '#ffd34d', 3500); } // v2.02
    window.AudioSys.setMood('victory', true);
    slowmo = 1.6; flashT = 0.2; flashColor = '#ffffff';
    G.vortex = null; G.tele = []; G.akRings = [];
    { const R = G.dun && G.dun.cur; if (R) { for (let i = 0; i < 3; i++) { const l0 = G.loot.length; spawnLoot('hue', b.x, b.y); if (G.loot[l0]) G.loot[l0].hue = G.stage === 4 ? pick(['r', 'b', 'g']) : R.hue; } startPaint(R, b.x, b.y); } } // v2.34 원색의 심장 · 색 물결
    G.enemies.forEach(e => { if (!e.dead && e !== b) killEnemy(e, true); });
    const endS = END.onBossDefeat(b); // v2.54 잿빛 왕: 붉은 출구 대신 굳은 몸 앞에 떨어진 왕관
    banner(STR('ui.hud.bossDefeated.2', STG().boss) /* v4.15 모든 장 보스 이름 + 처치 */, endS ? '' : STR('ui.hud.bossDefeated.3'));
    { const R = G.dun.cur; R.cleared = true; G.rs.state = 'done'; sealRoom(false); if (R.exitP && !endS) R.exit = R.exitP; } // v1.01: 보스를 잡아도 바로 넘어가지 않는다
    const n = (G.stage === 3 ? (Math.random() < 0.25 ? 3 : 2) : Math.random() < 0.25 ? 2 : 1);
    G.newItems = []; const items = [];
    for (let i = 0; i < n; i++) items.push(makeItem(G.cls, G.stage === 3 ? { grade: rollGradeW([50, 42, 7.7, 0.3]), legendFx: 'tusk' } : {}));
    if (!endS) G.dun.cur.chest = { x: CX, y: G.dun.cur.remains ? CY + 74 : CY - 10, opened: false, kind: 'boss', items, fall: 1 }; else G.newItems.push(...items); // v4.17 마지막 방은 상자 없이 곧바로 엔딩 컷신 — 장비는 결과 화면에서 바로 받음 // v2.54 흔적이 있으면 그 앞에 // v0.98: 보스 장비는 하늘에서 떨어지는 상자로
    if (Math.random() < 0.4) G.crystal++;
    if (G.stage === 3) G.crystal++;
    G.clear = true;
  }

  function itemCard(it, withEquip, isNew) {
    const g = gradeOf(it), sl = slotOf(it), eq = isEq(CUR, it), ok = canEquip(it, CUR), v = itemVal(it);
    const statTxt = PCT_STAT[it.stat] ? `${PCT_STAT[it.stat]} +${v}%` : `${sl.label} +${v}`;
    const fx = (it.fx ? `<div class="fx">★ ${LEGEND_FX[it.fx].d}</div>` : '') + itemExtra(it, it.cls || CUR);
    const btn = withEquip ? (ok ? `<button class="pbtn" data-eq="${it.id}">${eq ? STR('ui.hud.itemCard.1') : STR('ui.hud.itemCard.2')}</button>` : `<span class="f7" style="color:var(--quiet)">${STR('ui.hud.itemCard.h1', CLASSES[it.cls].n)}</span>`) : '';
    return `<div class="item" style="--c:${g.c}">${isNew ? '<span class="new">NEW</span>' : ''}<div class="gr">${g.n} · ${slotName(it)}</div><div class="nm">${it.name}${it.lv ? ` <span style="color:var(--gold-l)">+${it.lv}</span>` : ''}</div><div>${statTxt}</div>${it.opts.map(o => `<div>${optText(o)}</div>`).join('')}${fx}${btn}</div>`;
  }

  function statLine(cls) {
    const s = calcStats([], cls || CUR);
    return STR('ui.hud.statLine.1', CLASSES[cls || CUR].n, s.atk.toFixed(0), s.hp / 2, (s.crit * 100).toFixed(0), (s.critDmg * 100).toFixed(0), (s.cdr * 100).toFixed(0));
  }

  let resultShowAll = false, resultWin = false;

  function failPlace() { // v3.19 실패 장소: 프롤로그 · 기록 보관소 · 도박장처럼 ROOM_N에 없는 곳은 장소 이름으로, 던전은 STAGE + 방 이름
    const D = G.dun, R = D && D.cur; if (!R) return STG().n;
    if (R.type === 'home') return typeof HOME !== 'undefined' ? HOME.name(R.cls || G.cls) || STR('ui.hud.failPlace.1') : STR('ui.hud.failPlace.2');
    if (R.type === 'archive') return STR('ui.hud.failPlace.3');
    if (R.type === 'den') return STR('ui.hud.failPlace.4');
    if (R.type === 'ruin') return RUIN.name(); // v3.20 유폐된 지하 유적 · 용의 유적
    return ROOM_N[R.type] ? `${STG().n} ${ROOM_N[R.type]}` : STG().n;
  }

  function showResult(win, quit) { if (typeof DAYC !== 'undefined' && DAYC.on()) DAYC.drop(); // v4.04 낮의 도시에서 포기해도 상태가 남지 않게
    mode = 'result'; resultWin = win;
    window.AudioSys.setMood(win ? 'victory' : 'title', true);
    G.lostItems = SAVE.inv.length;
    let opened = false;
    let newChronicle = null;
    if (win) {
      takeBossItems(); commitRunMats(); SAVE.clears++;
      if (G.stage >= 3) SAVE.clears3 = (SAVE.clears3 || 0) + 1;
      if (G.stage >= 4) SAVE.clears4 = (SAVE.clears4 || 0) + 1;
      if (G.stage >= lastStage()) { const was = leg2Open(G.cls); newChronicle = recordChronicleEnding(G.cls); if (!was && leg2Open(G.cls)) (G.newUnl = G.newUnl || []).push('w:' + G.cls + ':10'); } // v2.29 레전더리 2 해금
    }
    else wipeRunItems(); // 사망·포기: 이번 런의 장비·재료·골드를 모두 잃는다
    SAVE.best = Math.max(SAVE.best || 0, (G.stage - 1) * 11 + G.phase);
    persist();
    resultShowAll = false;
    $('resTitle').textContent = win ? STR('ui.hud.showResult.1') : STR('ui.hud.showResult.2');
    { let n = $('resNight'); if (!n) { n = document.createElement('div'); n.id = 'resNight'; n.style.cssText = 'font-size:11px;color:#a89a84;letter-spacing:1px;margin-bottom:2px'; $('resTitle').before(n); } n.textContent = STR('ui.hud.showResult.3', SAVE.runs); } // v3.23 회차 = 밤
    $('resTitle').style.color = win ? 'var(--gold-l)' : '#ff7070';
    const chMsg = newChronicle ? STR('ui.hud.showResult.4', newChronicle.label) : '';
    $('resSub').textContent = win ? STR('ui.hud.showResult.5', Array.from({ length: G.stage }, (_, i) => stName(i + 1)).join(' · '), G.kills, opened ? STR('ui.hud.showResult.6', stName(3), stName(3)) : STR('ui.hud.showResult.7'), chMsg) : STR('ui.hud.showResult.8', failPlace(), quit ? STR('ui.hud.showResult.9') : STR('ui.hud.showResult.10'), G.lostItems);
    if (G.newUnl && G.newUnl.length) $('resSub').textContent += STR('ui.hud.showResult.11') + G.newUnl.map(id => { const u = UNLOCKS.find(x => x.id === id); if (id.startsWith('w:')) { const [, c, i] = id.split(':'), W0 = wcat(c)[+i]; return STR('ui.hud.showResult.12', GRADES.find(x => x.k === W0.grade).n, W0.name); } return u && u.kind === 'r' ? RELICS[u.key].n : id; }).join(', ') + STR('ui.hud.showResult.13'); // v2.29
    renderResultItems(win);
    $('ovResult').classList.add('on');
  }

  function renderResultItems(win) {
    const list = !win ? [] : resultShowAll ? SAVE.inv.slice().reverse() : [...G.newItems, ...G.fieldItems];
    $('resItems').innerHTML = list.length ? list.map(it => itemCard(it, true, !resultShowAll)).join('') : `<p>${!win ? STR('ui.hud.renderResultItems.1') : resultShowAll ? STR('ui.hud.renderResultItems.2') : STR('ui.hud.renderResultItems.3')}</p>`;
    $('resMats').innerHTML = win ? STR('ui.hud.renderResultItems.4', G.gold, G.iron, G.crystal, G.fieldItems.length) : `<span style="color:#ff7070">${STR('ui.hud.renderResultItems.h1', G.gold, G.iron, G.crystal, G.lostItems)}</span>`;
    $('resStats').textContent = statLine();
    $('btnInv').textContent = resultShowAll ? STR('ui.hud.renderResultItems.5') : STR('ui.hud.renderResultItems.6', SAVE.inv.length);
    $('btnInv').style.display = win ? '' : 'none';
    $('resItems').querySelectorAll('[data-eq]').forEach(bt => bt.addEventListener('click', () => {
      const it = SAVE.inv.find(i => i.id === +bt.dataset.eq);
      equipIt(CUR, it); persist(); sfx('select'); renderResultItems(win);
    }));
  }


  // ---------------------------------------------------------------- 휴식
  function openRest() {
    mode = 'rest';
    const keysB = Object.keys(BUFFS).filter(k => !G.buffs.includes(k));
    const opts = [];
    rec('rest'); while (opts.length < 3 + (hasRelic('coal') ? 1 : 0) && keysB.length) opts.push(keysB.splice(randi(0, keysB.length - 1), 1)[0]);
    $('restChoices').innerHTML = BISTRO.menu(opts); /* v3.10 요리로 */ if (false) $('restChoices').innerHTML = opts.map((k, i) => `<button class="choice pf" data-b="${k}"><canvas class="px" width="16" height="16" data-icon="${k}"></canvas><b>${BUFFS[k].n}</b>${BUFFS[k].d}<br><span class="key">${i + 1}</span></button>`).join('');
    $('restChoices').querySelectorAll('canvas[data-icon]').forEach(c => drawIcon(c, BUFF_ICON[c.dataset.icon]));
    $('restChoices').querySelectorAll('[data-b]').forEach(bt => bt.addEventListener('click', () => chooseBuff(bt.dataset.b)));
    $('ovRest').classList.add('on');
  }

  function chooseBuff(k) {
    G.buffs.push(k); BISTRO.ate(k);
    const hp0 = G.stats.hp; G.stats = calcStats(G.buffs);
    G.player.hp = G.stats.hp;
    $('ovRest').classList.remove('on');
    sfx('select');
    mode = 'play';
    restDone();
  }


  // ---------------------------------------------------------------- 배너
  let bannerTimer = null;

  let bannerWX = null;
 const bannerPlace = () => { if (bannerWX != null) $('banner').style.left = (Math.round(bannerWX - cam.x) - 240) + 'px'; };
 // 카메라가 움직여도 맵 기준 가운데
  function banner(t, sub, mid, wx) { // mid: 화면 가운데 (스테이지 진입) · wx: 이 월드 x를 가운데로 (v3.10 맵 기준 가운데)
    const el = $('banner');
    el.classList.toggle('mid', !!mid);
    bannerWX = wx == null ? null : wx; if (wx != null) { el.style.right = 'auto'; el.style.width = '480px'; bannerPlace(); } else { el.style.left = el.style.right = el.style.width = ''; }
    el.innerHTML = `<div class="b1">${t}</div>${sub ? `<div class="b2 out">${sub}</div>` : ''}`;
    if (!mid && window.__PT && window.__PTON) { const b1 = el.querySelector('.b1'); if (b1) { b1.innerHTML = ''; b1.style.textShadow = 'none'; b1.appendChild(placeTitle(t, window.__PT)); } } // v5.15(시안) 장소 제목
    // v5.17 지역 진입 가운데 문구는 예전 디자인으로 되돌림 (v5.14 어둠 띠 타이틀 카드 삭제 · 양피지는 유지)
    el.style.opacity = 1;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { el.style.opacity = 0; }, 1500);
  }

  // ---------- 버프 상태 표시 (v0.92): 타원 선 하나 대신 2px 도트 이펙트
  //  보호막(발도르 망령 방벽 · 주술사 피의 방벽 · 의식 방벽) = 격자 무늬 돔 + 위로 훑는 빛 + 도는 룬 + 맞으면 번쩍, 줄면 금이 감
  //  강화(북·함성·격분) = 발밑 도는 고리 + 솟는 불꽃 혀 + 머리 위 겹화살표
  //  망령 기사 → 발도르로 이어지는 영혼 사슬
  function enemyH(e) { return e.tall || (e.type === 'boss' ? (e.kind === 'slimeking' ? 50 : 64) : e.type === 'ghost' ? 38 : 24 + (e.r || 8) * 1.2); }

  function enemyW(e) { if (e.orc && e.orc !== 'wolf' && e.orc !== 'slave') return orcSprite(e.orc, e.ov).w * 0.5; return Math.max(14, enemyH(e) * 0.42); }

  function buffState(e) {
    if (e.dead) return null;
    const bar = e.type === 'boss' && e.shield ? { c: '150,200,255', h2: '230,245,255', k: 1 } : e.ward > 0 ? { c: '255,60,50', h2: '255,190,170', k: clamp(e.ward / (e.wardMax || e.ward), 0, 1) } : e.armorMul && e.armorMul < 1 && e !== G.boss ? { c: '255,90,40', h2: '255,210,150', k: 1 } : null;
    const emp = e.buffT > 0 || e.drumT > 0 ? '255,60,40' : e.rallyT > 0 ? '255,205,90' : e.frenzyT > 0 ? '255,130,40' : e.haste > 0 ? '255,190,60' : null;
    return bar || emp ? { bar, emp } : null;
  }

  // v0.94: 버프는 발밑 바닥 원으로만 (사용자 결정) — 몸을 덮는 돔·불꽃·화살표 없음
  //  보호막 = 두 겹 고리(바깥 실선 + 안쪽 반대로 도는 점선) + 둘레를 도는 룬 4개 + 디더 바닥 빛, 맞으면 번쩍. 주술사 방벽은 남은 양만큼만 바깥 고리가 이어짐
  //  강화 = 한 겹 끊긴 고리가 빠르게 돌고 안쪽에 맥동하는 디더 빛 + 고리에서 튀는 불티 몇 점
  // v2.50 성능: 강화·보호막 바닥 고리를 적마다 따로 업로드하지 않고, 반 해상도(2px 칸) 레이어 한 장에 모아 프레임당 한 번만 올린다
  //   (북 의식으로 오크 여럿이 동시에 강화되면 적 수만큼 putImageData가 일어나 프레임이 크게 떨어졌음)
  const BUFL = { cap: 0, buf: null, cv: null, g: null, img: null };

  function buffLayer(x0, y0, x1, y1) {
    x0 = Math.floor(x0 / 2) * 2; y0 = Math.floor(y0 / 2) * 2; const w = Math.max(1, Math.ceil((x1 - x0) / 2)), h = Math.max(1, Math.ceil((y1 - y0) / 2)), n = w * h * 4;
    if (BUFL.cap < n) { BUFL.buf = new Float32Array(n); BUFL.cap = n; } else BUFL.buf.fill(0, 0, n);
    const B = BUFL.buf;
    return { rect(x, y, rw, rh, r, g, b, a) { if (a <= 0) return;
        const xa = Math.max(0, (x - x0) >> 1), ya = Math.max(0, (y - y0) >> 1), xb = Math.min(w, (x - x0 + rw + 1) >> 1), yb = Math.min(h, (y - y0 + rh + 1) >> 1);
        const pr = r * a, pg = g * a, pb = b * a;
        for (let yy = ya; yy < yb; yy++) for (let xx = xa, i = (yy * w + xa) * 4; xx < xb; xx++, i += 4) { B[i] += pr; B[i + 1] += pg; B[i + 2] += pb; B[i + 3] += a; } },
      flush() {
        if (!BUFL.img || BUFL.img.width !== w || BUFL.img.height !== h) BUFL.img = new ImageData(w, h);
        const d = BUFL.img.data; for (let i = 0; i < n; i += 4) { const A = B[i + 3]; if (A <= 0) { d[i + 3] = 0; continue; } const k = 1 / A; d[i] = B[i] * k; d[i + 1] = B[i + 1] * k; d[i + 2] = B[i + 2] * k; d[i + 3] = (A > 1 ? 1 : A) * 255; }
        if (!BUFL.cv || BUFL.cv.width < w || BUFL.cv.height < h) [BUFL.cv, BUFL.g] = mkCanvas(Math.max(w, BUFL.cv ? BUFL.cv.width : 0), Math.max(h, BUFL.cv ? BUFL.cv.height : 0));
        BUFL.g.putImageData(BUFL.img, 0, 0);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = false; ctx.drawImage(BUFL.cv, 0, 0, w, h, x0, y0, w * 2, h * 2); ctx.restore(); } };
  }

  let BUFF_BATCH = false;

  function drawBuffBatch() { // 캐릭터를 그리기 전에 바닥 고리를 한꺼번에
    BUFF_BATCH = false; if (!OPT) return;
    const L = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const e of G.enemies) { if (e.dead) continue; const B = buffState(e); if (!B) continue; const LR = enemyW(e) * 1.25 + 16; L.push([e, B]);
      x0 = Math.min(x0, e.x - LR - 4); x1 = Math.max(x1, e.x + LR + 4); y0 = Math.min(y0, e.y - LR * 0.5 - 6); y1 = Math.max(y1, e.y + LR * 0.5 + 8); }
    BUFF_BATCH = true; if (!L.length) return;
    const Ly = buffLayer(x0, y0, x1, y1); for (const [e, B] of L) drawBuffBack(e, Ly, B); Ly.flush();
  }

  function drawBuffBack(e, LyIn, Bin) {
    if (BUFF_BATCH && !LyIn) return; // 이번 프레임은 이미 한꺼번에 그림
    const B = Bin || buffState(e); if (!B) return;
    const w = enemyW(e), cx = e.x, cy = e.y + 1;
    if (!LyIn) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; }
    const LR = w * 1.25 + 16, Ly = LyIn || pxLayer(cx - LR - 4, cy - LR * 0.5 - 6, LR * 2 + 8, LR + 12, true); // v1.17 한 장으로
    const dot = (x, y, c, a) => { const v = rgbN(c); Ly.rect(Math.round(x) & ~1, Math.round(y) & ~1, 2, 2, v[0], v[1], v[2], a); };
    const ring = (rx, c, a, rot, gapEvery, len) => { const ry = rx * 0.45, n = Math.max(24, Math.round(rx * 1.7)), m = Math.round(n * (len == null ? 1 : len)); for (let i = 0; i < m; i++) { if (gapEvery && i % gapEvery === 0) continue; const t = i / n * TAU + rot; dot(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, c, a); } };
    const fill = (rx, c, a) => { const ry = rx * 0.45, v = rgbN(c); for (let y = Math.round(cy - ry) & ~1; y <= cy + ry; y += 2) for (let x = Math.round(cx - rx) & ~1; x <= cx + rx; x += 2) { const q = Math.hypot((x - cx) / rx, (y - cy) / ry); if (q < 1 && dith(x >> 1, y >> 1, 0.45 * (1 - q))) Ly.rect(x, y, 2, 2, v[0], v[1], v[2], a); } };
    if (B.bar) {
      const R = w * 1.25 + 10, k = B.bar.k, hit = e.barHit ? Math.max(0, 1 - (time - e.barHit) / 0.3) : 0, pul = 0.5 + 0.5 * Math.sin(time * 3);
      fill(R * 0.95, B.bar.c, (0.22 + 0.12 * pul + hit * 0.3) * (0.5 + 0.5 * k));
      ring(R, B.bar.c, 0.8 + hit * 0.2, -Math.PI / 2, 0, 0.15 + 0.85 * k); // 남은 양만큼 이어지는 바깥 고리
      ring(R + 2, B.bar.h2, (0.25 + hit * 0.6) * (0.4 + 0.6 * k), -Math.PI / 2, 4, 0.15 + 0.85 * k);
      ring(R * 0.72, B.bar.c, 0.55 + hit * 0.3, -time * 1.6, 3);
      for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + time * 0.9, gx = (Math.round(cx + Math.cos(t) * R * 0.86) & ~1) - 3, gy = (Math.round(cy + Math.sin(t) * R * 0.86 * 0.45) & ~1) - 3, g = RUNES[(i * 3 + 1) % RUNES.length];
        const hv = rgbN(B.bar.h2), ha = (0.75 + hit * 0.25) * (0.5 + 0.5 * k); for (let m = 0; m < 9; m++) if (g[m] === '1') Ly.rect(gx + (m % 3) * 2, gy + ((m / 3) | 0) * 2, 2, 2, hv[0], hv[1], hv[2], ha); }
    }
    if (B.emp) {
      const R = w * (B.bar ? 0.75 : 1.0) + 6, pul = 0.5 + 0.5 * Math.sin(time * 7);
      fill(R * 0.9, B.emp, 0.18 + 0.2 * pul);
      ring(R, B.emp, 0.85, time * 3.2, 4);
      ring(R * 0.6, '255,230,170', 0.35 + 0.3 * pul, -time * 2.4, 3);
      if (Math.random() < 0.35) { const t = rand(0, TAU); G.parts.push({ x: cx + Math.cos(t) * R, y: cy + Math.sin(t) * R * 0.45, vx: 0, vy: -rand(20, 40), t: 0.35, c: `rgb(${B.emp})`, g: 0, glow: true }); }
    }
    if (!LyIn) { Ly.flush(); ctx.restore(); }
  }

  function drawBuffFront(e) { if (e.type === 'ghost' && !e.dead && G.boss && !G.boss.dead && G.boss.shield) drawSoulChain(e, G.boss); }

  // 망령 기사 → 발도르: 출렁이는 영혼 사슬, 빛 덩이가 발도르 쪽으로 흘러감
  function drawSoulChain(g2, b) {
    const x0 = g2.x, y0 = g2.y - 20, x1 = b.x, y1 = b.y - 34, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(8, Math.round(L / 6)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= n; i++) { const t = i / n, wob = Math.sin(t * Math.PI) * Math.sin(time * 5 + t * 9) * 6, x = Math.round(x0 + (x1 - x0) * t + nx * wob) & ~1, y = Math.round(y0 + (y1 - y0) * t + ny * wob) & ~1;
      ctx.fillStyle = `rgba(130,180,250,${i % 2 ? 0.5 : 0.8})`; ctx.fillRect(x, y, 2, 2); ctx.fillRect(x, y + 2, 2, 2); if (i % 3 === 0) { ctx.fillStyle = 'rgba(90,130,210,0.5)'; ctx.fillRect(x + 2, y, 2, 2); ctx.fillRect(x - 2, y + 2, 2, 2); } }
    for (let j = 0; j < 3; j++) { const t = (time * 0.8 + j / 3) % 1, wob = Math.sin(t * Math.PI) * Math.sin(time * 5 + t * 9) * 6, x = Math.round(x0 + (x1 - x0) * t + nx * wob) & ~1, y = Math.round(y0 + (y1 - y0) * t + ny * wob) & ~1;
      ctx.fillStyle = 'rgba(220,240,255,0.95)'; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.fillStyle = 'rgba(150,200,255,0.5)'; ctx.fillRect(x - 4, y, 2, 2); ctx.fillRect(x + 2, y, 2, 2); ctx.fillRect(x, y - 4, 2, 2); ctx.fillRect(x, y + 2, 2, 2); }
    ctx.restore();
  }

;

  // ---------------------------------------------------------------- 파티 패널 (1~4P · 온라인 구현 전까지 2~4P 및 1P 배지 숨김)
  const ONLINE_PARTY = false;

  function buildParty() {
    const C0 = CLASSES[CUR]; // 초상 없이 이름 · 종족/직업 · 골드 · 하트 · 상태를 한 패널에
    let html = `<div class="slot pf glass" id="p1">
      <div class="pTop"><b class="pName">${C0.name || C0.n}</b><span class="pGold"><img class="px" src="${COIN_ICON}" alt=""><span id="p1gold">0</span><em>G</em></span></div>
      <div class="pSub">${C0.sub || C0.n}</div>
      <div class="hearts1" id="p1hearts"></div>
      <div class="pState"><span class="statusTags" id="p1status"></span><span class="tags" id="p1tags"></span></div>
      <span id="p1hpt" style="display:none"></span></div>`;
    if (ONLINE_PARTY) {
      for (let i = 2; i <= 4; i++) html += `<div class="slot pf glass dim empty" style="height:40px">\n        <div class="portrait" style="width:30px;height:30px;flex-basis:30px"><span class="q">?</span><span class="pn">${i}P</span></div>\n        <div class="sinfo"><div class="sname"><b>${STR('ui.hud.buildParty.h1')}</b></div><div class="wait">${STR('ui.hud.buildParty.h2')}</div></div></div>`;
    }
    html += `<div class="pf glass" id="p1pal"></div>`; // v2.35 색 팔레트는 캐릭터 패널 아래 따로
    $('party').innerHTML = html; if (typeof renderPal === 'function') renderPal();
    try { hudPrev.gold = null; hudPrev.heart = null; hudPrev.hearts = -1; hudPrev.tags = ''; } catch (e) { /* 처음 불릴 때는 아직 없음 */ } // v2.38 패널을 다시 만들면 골드·하트 표시도 다시 채움 (스테이지 넘어가면 0으로 보이던 문제)
  }

  buildParty();

  function applyClassUI() {
    const C = CLASSES[CUR];
    buildParty();
    $('skK').querySelector('.skn').textContent = C.skill;
    $('skL').querySelector('.skn').textContent = C.awaken;
    const ic = C.icons || (CUR === 'ranger' ? ['dual', 'shadow', 'storm'] : ['atk', 'skill', 'awaken']);
    drawIcon32($('skA').querySelector('canvas'), ic[0]);
    drawIcon32($('skK').querySelector('canvas'), ic[1]);
    drawIcon32($('skL').querySelector('canvas'), ic[2]);
    $('skA').querySelector('.skn').textContent = CUR === 'gunner' ? STR('ui.hud.applyClassUI.1') : CUR === 'mage' ? STR('ui.hud.applyClassUI.2') : STR('ui.hud.applyClassUI.3');
    $('skA').classList.remove('cd'); $('skA').classList.add('ready');
    const sw = $('skA').querySelector('.sweep'); if (sw) sw.style.setProperty('--p', '0%');
    const nm = $('skA').querySelector('.num'); if (nm) nm.textContent = '';
    hudPrev.meta = null;
  }


  // ---------------------------------------------------------------- HUD
  const hudPrev = { K: true, L: false, D: true, tags: '', hearts: -1 };

  function setCnt(id, n) { // 횟수 배지: 장비로 횟수가 늘어난 기술에만 남은 횟수 표시
    const ic = $(id).querySelector('.ic'); let b = ic.querySelector('.cnt');
    if (n == null) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'cnt'; ic.appendChild(b); }
    const t = '×' + n; if (b.textContent !== t) b.textContent = t; b.classList.toggle('zero', n <= 0);
  }

  const SK_META = { ladle: { K: STR('ui.hud.SK_META.ladle.K'), Ki: 'soup' } };
 // 무기가 기술 자체를 바꾸면 이름·아이콘도 바꾼다
  function skMeta() {
    const key = G.cls + ':' + (wSkill() || ''); if (hudPrev.meta === key) return; hudPrev.meta = key;
    const C = CLASSES[G.cls], m = SK_META[wSkill()] || {}, ic = C.icons || (G.cls === 'ranger' ? ['dual', 'shadow', 'storm'] : ['atk', 'skill', 'awaken']);
    $('skK').querySelector('.skn').textContent = m.K || C.skill; $('skL').querySelector('.skn').textContent = m.L || C.awaken;
    drawIcon32($('skK').querySelector('canvas'), m.Ki || ic[1]); drawIcon32($('skL').querySelector('canvas'), m.Li || ic[2]);
  }

  function popSkill(id) { const el = $(id); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 360); }

  function setSkill(id, ready, cdPct, num) {
    const el = $(id);
    el.classList.toggle('ready', ready); el.classList.toggle('cd', !ready);
    const sw = el.querySelector('.sweep'); if (sw) sw.style.setProperty('--p', `${ready ? 0 : cdPct}%`);
    const n = el.querySelector('.num'); if (n) n.textContent = num;
  }

  const PEEK_IDS = ['party', 'phase', 'bkPanel', 'boss', 'skills'];

  let peekRects = null, peekAge = 0;

  function updatePeek() {
    if (!G) return;
    if (!peekRects || ++peekAge > 30) {
      peekAge = 0;
      const wr = $('wrap').getBoundingClientRect(), sc = wr.width / VW;
      peekRects = PEEK_IDS.map(id => { const el = $(id); if (el.style.display === 'none') return null; const r = el.getBoundingClientRect(); return { id, x0: (r.left - wr.left) / sc, y0: (r.top - wr.top) / sc, x1: (r.right - wr.left) / sc, y1: (r.bottom - wr.top) / sc }; });
    }
    const boxes = [];
    const P = G.player, ox = cam.x, oy = cam.y; boxes.push([P.x - 14 - ox, P.y - 30 - oy, P.x + 14 - ox, P.y + 4 - oy]);
    for (const e of G.enemies) if (!e.dead) { const h = e.tall || (e.type === 'boss' ? 64 : isElite(e) ? 56 : 40), w = e.tall ? e.tall * 0.45 : e.type === 'boss' ? 30 : isElite(e) ? 26 : 14; boxes.push([e.x - w - ox, e.y - h - (e.lift || 0) - oy, e.x + w - ox, e.y + 4 - oy]); }
    for (const r of peekRects) {
      if (!r) continue;
      const hit = boxes.some(b => b[0] < r.x1 && b[2] > r.x0 && b[1] < r.y1 && b[3] > r.y0);
      $(r.id).classList.toggle('peek', hit);
    }
  }


  // 시작맵 인터랙티브 튜토리얼 (로컬 세이브 이력 없을 때만 1회 실행)
  function updateTut(dt) {
    const t = G && G.tut;
    if (!t) return;
    const P = G.player;
    if (t.step === 0) {
      const moving = keys['w'] || keys['a'] || keys['s'] || keys['d'] || (typeof TOUCH !== 'undefined' && TOUCH.on && (Math.abs(TOUCH.mx) > 0.2 || Math.abs(TOUCH.my) > 0.2));
      if (moving) t.moveT += dt;
      if (t.moveT >= 3.0) { t.step = 1; sfx('blip'); }
    } else if (t.step === 1) {
      if (t.atkN >= 3) {
        t.step = 2;
        P.chargeCd = [0, 0, 0, 0];
        sfx('blip');
      }
    } else if (t.step === 2) {
      if (t.skN >= 1) {
        t.step = 3;
        P.gauge = 100; // 각성기 쿨타임/게이지 완충
        sfx('blip');
      }
    } else if (t.step === 3) {
      P.gauge = Math.max(P.gauge, 100);
      if (t.awkN >= 1) {
        t.step = 4;
        P.stam = Math.max(P.stam, 2);
        sfx('blip');
      }
    } else if (t.step === 4) {
      if (t.dashN >= 3) {
        t.step = 5;
        t.doneT = 2.6;
        G.tutDone = true;
        SAVE.tutDone = true;
        if (G.tutSeal) { G.tutSeal = false; sealRoom(false); } // v3.64 튜토리얼 완료 → 통로 열림
        persist();
        sfx('blip');
      }
    } else if (t.step === 5) {
      t.doneT -= dt;
      if (t.doneT <= 0) G.tut = null;
    }
  }


  function renderTutBar(show) {
    let el = document.getElementById('tutBar');
    if (!el) {
      const ui = document.getElementById('ui');
      if (!ui) return;
      el = document.createElement('div');
      el.id = 'tutBar';
      el.style.cssText = 'position:absolute;left:50%;top:58px;transform:translateX(-50%);padding:5px 12px;background:rgba(10,9,14,0.78);border:1px solid rgba(255,211,77,0.35);font:9px Galmuri9;color:#f4ede0;letter-spacing:0.2px;pointer-events:none;white-space:nowrap;z-index:35;transition:opacity 0.25s ease';
      ui.appendChild(el);
    }
    const t = G && G.tut;
    if (!show || mode !== 'play' || !t || G.cine) { el.style.opacity = '0'; return; }
    const isT = typeof TOUCH !== 'undefined' && TOUCH.on;
    const ak = STR('ui.hud.renderTutBar.1', Math.min(3, t.atkN));
    const ds = STR('ui.hud.renderTutBar.2', Math.min(3, t.dashN));
    const steps = isT ? [
      [STR('ui.hud.renderTutBar.3'), STR('ui.hud.renderTutBar.4')],
      [STR('ui.hud.renderTutBar.5'), STR('ui.hud.renderTutBar.6', ak)],
      [STR('ui.hud.renderTutBar.7'), STR('ui.hud.renderTutBar.8')],
      [STR('ui.hud.renderTutBar.9'), STR('ui.hud.renderTutBar.10')],
      [STR('ui.hud.renderTutBar.11'), STR('ui.hud.renderTutBar.12', ds)],
      [STR('ui.hud.renderTutBar.13'), STR('ui.hud.renderTutBar.14')]
    ] : [
      ['WASD', STR('ui.hud.renderTutBar.15')],
      [STR('ui.hud.renderTutBar.16'), STR('ui.hud.renderTutBar.17', ak)],
      [STR('ui.hud.renderTutBar.18'), STR('ui.hud.renderTutBar.19')],
      ['E', STR('ui.hud.renderTutBar.20')],
      ['SPACE', STR('ui.hud.renderTutBar.21', ds)],
      [STR('ui.hud.renderTutBar.22'), `${STR('ui.hud.renderTutBar.h1')}<span class="key kc">H</span>`]
    ];
    const [k, msg] = steps[t.step] || steps[5];
    const kCol = t.step === 5 ? '#9ee88a' : '#ffd34d';
    el.innerHTML = (t.step === 5 ? `<span style="display:inline-block;padding:1px 5px;margin-right:7px;border:1px solid ${kCol};color:${kCol};font:8px Galmuri7">${k}</span>` : `<span class="key" style="margin-right:7px">${k}</span>`) + `<span>${msg}</span>`; // v2.63 키는 키캡 · 완료는 상태 표시
    el.style.opacity = '1';
  }


  // 조작 안내 (화면 위쪽)
  function keyGuideHTML() {
    const C0 = CL(), M0 = (G && SK_META[wSkill()]) || {}, C = { skill: M0.K || C0.skill, awaken: M0.L || C0.awaken }, k = (key, t) => `<span class="ki"><span class="key">${key}</span>${t}</span>`;
    if (typeof TOUCH !== 'undefined' && TOUCH.on) return `<div class="kt">${STR('ui.hud.keyGuideHTML.h1')}</div>\n      <div class="kr">${k(STR('ui.hud.keyGuideHTML.1'), STR('ui.hud.keyGuideHTML.2'))}${k(STR('ui.hud.keyGuideHTML.3'), STR('ui.hud.keyGuideHTML.4'))}${k(STR('ui.hud.keyGuideHTML.5'), C.skill)}${G && G.cls === 'priest' ? '' : k(STR('ui.hud.keyGuideHTML.6'), C.awaken)}${k(STR('ui.hud.keyGuideHTML.7'), STR('ui.hud.keyGuideHTML.8'))}</div>\n      <div class="kr">${k('F', STR('ui.hud.keyGuideHTML.9'))}${k(STR('ui.hud.keyGuideHTML.10'), STR('ui.hud.keyGuideHTML.11'))}${k(STR('ui.hud.keyGuideHTML.12'), STR('ui.hud.keyGuideHTML.13'))}${k('❚❚', STR('ui.hud.keyGuideHTML.14'))}</div>\n      <div class="kh">${STR('ui.hud.keyGuideHTML.h2')}</div>`;
    return `<div class="kt">${STR('ui.hud.keyGuideHTML.h3')}</div>\n      <div class="kr">${k('WASD', STR('ui.hud.keyGuideHTML.15'))}${k(STR('ui.hud.keyGuideHTML.16'), STR('ui.hud.keyGuideHTML.17'))}${k(STR('ui.hud.keyGuideHTML.18'), C.skill)}${G && G.cls === 'priest' ? '' : k('E', C.awaken)}${k('SPACE', STR('ui.hud.keyGuideHTML.19'))}</div>\n      <div class="kr">${k('F', STR('ui.hud.keyGuideHTML.20'))}${k('TAB', STR('ui.hud.keyGuideHTML.21'))}${k('I', STR('ui.hud.keyGuideHTML.22'))}${k('1~3', STR('ui.hud.keyGuideHTML.23'))}${k('ESC', STR('ui.hud.keyGuideHTML.24'))}${k('M', STR('ui.hud.keyGuideHTML.25'))}</div>\n      <div class="kh">${STR('ui.hud.keyGuideHTML.h4')}</div>`;
  }

  // v2.00 하트·방패 아이콘 (도트 7칸, 2배)
  const HEART_MAPS = {
    full: ['.kk.kk.', 'kWrkrrk', 'krrrrRk', '.krrRk.', '..kRk..', '...k...'],
    pfull: ['.kk.kk.', 'kVgkggk', 'kggggGk', '.kggGk.', '..kGk..', '...k...'], // v2.50 중독 하트
    phalf: ['.kk.kk.', 'kVgkeek', 'kggeeEk', '.kgeEk.', '..kEk..', '...k...'],
    half: ['.kk.kk.', 'kWrkeek', 'krreeEk', '.kreEk.', '..kEk..', '...k...'],
    empty: ['.kk.kk.', 'keekeek', 'keeeeEk', '.keeEk.', '..kEk..', '...k...'],
    armor: ['kkkkkkk', 'kWnnnmk', 'knnYnmk', 'knYYYmk', '.knYmk.', '..kmk..', '...k...'],
    holy: ['..kkk..', '.kYoYk.', 'kYwwwok', 'kowLwok', 'kYwwwok', '.kooYk.', '..kkk..'], // v2.19 사제 빛의 가호 — 빛 구슬
  };

  const HEART_PAL = { g: '#6cc040', G: '#2e6a1a', V: '#d8ffb0', o: '#c9952a', w: '#fff3b8', L: '#ffffff', k: '#0e0a0c', W: '#ffd0d0', r: '#e0303a', R: '#8a1020', e: '#3a2a30', E: '#241a1e', n: '#c8d8e0', m: '#7a8898', Y: '#ffd34d' };

  const HEART_URL = {};

  const heartURL = k => HEART_URL[k] || (HEART_URL[k] = (() => { const m = HEART_MAPS[k], [c, g] = mkCanvas(m[0].length * 2, m.length * 2); m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = HEART_PAL[ch]; g.fillRect(x * 2, y * 2, 2, 2); })); return c.toDataURL(); })());

  function heartsHTML(hp, max, armor, holy = 0, poison = false) {
    let h = ''; const n = Math.ceil(max / 2), top = Math.ceil(hp / 2) - 1; // 중독이면 맨 위(다음에 깎일) 하트가 초록
    for (let i = 0; i < n; i++) { const v = hp - i * 2, pz = poison && i === top; h += `<img class="px" src="${heartURL(v >= 2 ? (pz ? 'pfull' : 'full') : v === 1 ? (pz ? 'phalf' : 'half') : 'empty')}">`; }
    for (let i = 0; i < armor; i++) h += `<img class="px ar" src="${heartURL(i >= armor - holy ? 'holy' : 'armor')}">`;
    return h;
  }

  // v3.10 식사 효과 아이콘 칩 (9×9칸): 공격력 칼 · 이동 속도 장화 · 최대 체력 하트 · 점멸 충전 깃털 · 쿨타임 모래시계
  const MEAL_ICON = {"atk":["....k....","...kWk...","...kWk...","...kWk...","..kkwkk..",".kYYYyyk.","..kkBkk..","...kYk...","....k...."],"spd":["...kkk...",".kkLLLk..","kSkLMDk..",".kkLMDk..","kSkLMDkk.",".kkLMMMDk","..kDDDDDk","...kkkkk.","........."],"hp":["..kk.kk..",".kHHkHHk.","kHhHHHHHk","kHHHHHHdk",".kHHHHdk.","..kHHdk..","...kdk...","....k....","........."],"stam":[".....kkk.","....kFFfk","...kFFqfk","..kFFqffk","..kFqffk.","..kqffk..",".kqkkk...","kqk......",".k......."],"cd":[".kkkkkkk.","kOOOOOOOk",".kGGYGGk.","..kGYGk..","...kYk...","..kGYGk..",".kYYYYYk.","koooooook",".kkkkkkk."]}, MEAL_IPAL = {"k":"#0b0a0e","W":"#f4f0e8","w":"#b8b4c0","Y":"#f2c84a","y":"#b88a28","B":"#7a4a2a","L":"#9ad8f0","M":"#5aa8d8","D":"#2e6a9a","S":"#bfe8ff","H":"#ff4a5a","h":"#ffb8c0","d":"#b02838","F":"#ece0ff","f":"#a890d8","q":"#6a5aa0","O":"#c08a4a","o":"#8a5a2a","G":"#8ac8e0"};

  const MEAL_C = { atk: '#ff7a4a', spd: '#7ad0ff', hp: '#ff5a6a', stam: '#b8a0f0', cd: '#f2c84a' }, MEAL_URL = {};

  const buffIconURL = k => MEAL_URL[k] || (MEAL_URL[k] = (() => { const m = MEAL_ICON[k] || MEAL_ICON.atk, [c, g] = mkCanvas(18, 18); m.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = MEAL_IPAL[ch]; g.fillRect(x * 2, y * 2, 2, 2); })); return c.toDataURL(); })());

  function hud() {
    const show = !!G && !['title', 'select', 'forge'].includes(mode);
    ['party', 'phase', 'skills'].forEach(id => { $(id).style.display = show && mode !== 'map' && mode !== 'wmap' ? '' : 'none'; });
    { const kgOn = show && mode === 'play' && G && G.kg; if (kgOn && G.kgCls !== G.cls) { $('keyguide').innerHTML = keyGuideHTML(); G.kgCls = G.cls; } $('keyguide').style.opacity = kgOn ? 1 : 0; }
    renderTutBar(show);
    $('mute').innerHTML = '<span class="key">M</span> ' + (window.AudioSys.st.muted ? STR('ui.hud.hud.1') : STR('ui.hud.hud.2')); // v2.63 키캡
    if (!show) { $('boss').style.display = 'none'; return; }
    const P = G.player, s = G.stats;
    // 1P
    { const pz = P.poisonT > 0 && !(P.poisonT < 2 && Math.floor(time * 6) % 2), key = P.hp + '/' + s.hp + '/' + (P.armor || 0) + '/' + (P.holyArmor || 0) + '/' + pz; if (hudPrev.heart !== key) { hudPrev.heart = key; $('p1hearts').innerHTML = heartsHTML(P.hp, s.hp, P.armor || 0, Math.min(P.armor || 0, P.holyArmor || 0), pz); /* v2.50 중독이 풀리기 전 2초는 깜빡임 */ $('p1hpt').textContent = ''; } } // v2.00 하트
    if (hudPrev.gold !== G.gold) { hudPrev.gold = G.gold; $('p1gold').textContent = G.gold; }
    $('p1').classList.toggle('dead', P.dead);
    $('p1').classList.toggle('hurt', P.hurtT > 0);
    const relicTags = (G.relics || []).map(k => `<span class="tag relicTag relicRow" style="--c:${RELICS[k].c}" data-name="${RELICS[k].n}" data-tip="${RELICS[k].d}"><img class="px" src="${relicIconURL(k)}">${typeof BM !== 'undefined' ? BM.sealTag(k) : ''}</span>`).join(''); /* v4.91 저주 유물은 모서리에 봉인 · 유물은 하트 아래, 이름에 마우스를 올리면 설명 */
    const statusTags = (P.awakenT > 0 || P.state === 'awaken' ? `<span class="tag aw">${STR('ui.hud.hud.h1')}</span>` : '') + (P.state === 'storm' ? `<span class="tag aw">${STR('ui.hud.hud.h2')}</span>` : '') + (P.poisonT > 0 ? `<span class="tag" style="background:#4a2060;color:#d8b0ff">${STR('ui.hud.hud.h3')}</span>` : '') + BDC.tags() + G.buffs.map(b => `<span class="tag relicTag relicRow buffTag" style="--c:${MEAL_C[b]}" data-name="${BISTRO.dishName(b) || BUFFS[b].n}" data-tip="${BUFFS[b].d}"><img class="px" src="${buffIconURL(b)}"></span>`).join(''); // v3.10 잠깐 걸리는 상태는 글자 칩 · 식사 효과는 아이콘 칩 (마우스를 올리면 설명)
    /* 유물은 패널에 표시하지 않음 (장비창에서 확인) */
    if (statusTags !== hudPrev.status) { $('p1status').innerHTML = statusTags; hudPrev.status = statusTags; }
    // 페이즈
    { const R = G.dun && G.dun.cur, rs = G.rs || {};
      const DP = typeof DAYC !== 'undefined' && DAYC.place ? DAYC.place() : null; // v5.03 낮의 도시: 아래에 남은 방(시작 장소 · 제단 방) 이름 대신 낮의 도시 장소 이름
      $('phaseText').textContent = DP ? DP[0] : R ? roomName(R.type) : ''; // v3.19 방 이름 앞의 장 번호 삭제 (바로 아래 줄에 몇 장인지 이미 적혀 있음)
      { const n = R && R.type === 'den' ? 14 : $('phaseText').textContent.length; /* v3.17 안전 놀이터 이름도 한 줄로 */ $('phaseText').style.letterSpacing = n >= 14 ? '0' : ''; $('phaseText').style.whiteSpace = n >= 14 ? 'nowrap' : ''; $('phaseText').style.fontSize = n >= 14 ? '10px' : ''; } // v3.10 긴 장소 이름은 한 줄로 (기록 보관소 지하 · 출장 비스트로)
      let sub = ''; // v2.51 방 모양·봉인 글자는 빼고, 전투 중일 때만 남은 적 (보스 문 열쇠는 따로 #bkPanel)
      if (R && R.type === 'survive' && rs.state === 'run') { const left = SURV_PT() - (rs.phT || 0), al = G.enemies.filter(e => !e.dead).length; sub = rs.ph >= SURV_N - 1 && left <= 0 ? STR('ui.hud.hud.3', al) : STR('ui.hud.hud.4', Math.max(0, Math.ceil(left))); }
      else if (R && R.waves && (rs.state === 'run' || rs.state === 'intro')) sub = STR('ui.hud.hud.5', G.enemies.filter(e => !e.dead).length + G.spawning);
      if (sub !== hudPrev.phSub) { hudPrev.phSub = sub; $('phaseSub').textContent = sub; }
      updateBossKeys(); }
    { const R0 = G.dun && G.dun.cur; if (R0 && R0.type === 'archive') { const k = 'arch' + R0.fl; if (hudPrev.hearts !== k) { hudPrev.hearts = k; $('hearts').innerHTML = `<span class="f7" style="color:var(--quiet)">${ARCH.floorSub()}</span>`; } } } // v3.00
    { const DP = typeof DAYC !== 'undefined' && DAYC.place ? DAYC.place() : null, hk = DP ? 'day' : G.stage; // v5.03 낮의 도시면 「낮의 도시」
      if (!(G.dun && G.dun.cur && G.dun.cur.type === 'archive') && hudPrev.hearts !== hk) { hudPrev.hearts = hk; $('hearts').innerHTML = `<span class="f7" style="color:var(--quiet)">${DP ? DP[1] : STG().n}</span>`; } }
    // 스킬: 공격 콤보 단계
    const step = G.cls === 'mage' ? (P.boltN || 0) % 3 : G.cls === 'gunner' ? (P.reload > 0 ? 0 : 3) : P.state === 'attack' ? P.combo + 1 : P.comboWin > 0 ? P.combo : 0;
    if (G.cls === 'gunner') setCnt('skA', gunMag() !== GUN_MAG ? P.ammo : null); else setCnt('skA', null);
    if (G.cls === 'gunner') setSkill('skA', P.reload <= 0 && P.ammo > 0 && !P.dead, (P.reload / (P.reloadMax || GUN_RELOAD)) * 100, '');
    $('comboPips').style.display = G.cls === 'gunner' ? 'none' : ''; // 거너 사격 칸에는 연타 단계 칸이 필요 없음
    $('comboPips').querySelectorAll('b').forEach((b, i) => b.classList.toggle('on', i < step));
    // 돌진 참격
    const charges = skMax('K'), total = Math.max(1, skCdBase() * (1 - s.cdr) * (1 - pasV('kcd')) - (uncK() === 'priest13' ? 1 : 0));
    const readyN = P.chargeCd.slice(0, charges).filter(c => c <= 0).length;
    const minCd = Math.min(...P.chargeCd.slice(0, charges));
    const kReady = readyN > 0 && !P.dead;
    if (kReady && P.gcd > 0) setSkill('skK', false, P.gcd / SWAP_GCD * 100, ''); // v3.22 무기 바꾼 직후 0.4초 공용 쿨타임이 한 바퀴 돎
    else setSkill('skK', kReady, (minCd / total) * 100, kReady ? '' : Math.ceil(minCd));
    setCnt('skK', charges > 1 ? readyN : null);
    if (kReady && !hudPrev.K) { popSkill('skK'); sfx('ready'); }
    hudPrev.K = kReady;
    // 각성
    const lReady = P.gauge >= 100 && !P.dead;
    setSkill('skL', lReady, 0, lReady ? '' : `${Math.floor(P.gauge)}`);
    $('skL').classList.toggle('awake', lReady);
    $('skL').querySelector('.fill').style.setProperty('--f', `${lReady ? 0 : P.gauge}%`);
    $('skL').querySelector('.ic').style.setProperty('--rot', `${(time * 120) % 360}deg`);
    $('skL').querySelector('.num').style.fontSize = lReady ? '' : '8px';
    if (lReady && !hudPrev.L) { popSkill('skL'); sfx('ready'); }
    hudPrev.L = lReady;
    // 점멸
    const dReady = P.stam > 0 && !P.dead;
    setSkill('skD', dReady, (1 - P.stamT / 1.5) * 100, '');
    const dMax = skMax('D'); if ($('skD').querySelectorAll('.pips b').length !== Math.min(dMax, 4)) $('skD').querySelector('.pips').innerHTML = '<b></b>'.repeat(Math.min(dMax, 4));
    $('skD').querySelectorAll('.pips b').forEach((b, i) => b.classList.toggle('on', i < P.stam)); setCnt('skD', dMax > 2 ? P.stam : null);
    skMeta();
    if (dReady && !hudPrev.D) popSkill('skD');
    hudPrev.D = dReady;
    // 보스
    const b0 = G.boss, b = b0 && b0.kind === 'krugash' && b0.freed && b0.kg && (b0.kg.ph === 'wait' || b0.kg.ph === 'talk') ? null : b0; // v3.80 저주가 풀린 크루가쉬: 대화가 끝나고 결투가 시작될 때 이름 · 체력 막대가 뜸
    $('boss').style.display = b ? 'block' : 'none';
    if (b) {
      b.hpBack = b.hpBack == null ? b.hp : b.hpBack + (b.hp - b.hpBack) * 0.06;
      $('bossfill').style.width = `${clamp(b.hp / b.maxHp, 0, 1) * 100}%`;
      $('bossback').style.width = `${clamp(b.hpBack / b.maxHp, 0, 1) * 100}%`;
      $('grogifill').style.width = `${!b.grogiMax ? 0 : b.grogiT > 0 ? (b.grogiT / 5) * 100 : (b.grogi / b.grogiMax) * 100}%`;
      $('bossTime').textContent = b.dead ? STR('ui.hud.hud.6') : b.kind === 'cultlead' || b.kind === 'ashern' /* v4.31 */ ? (b.barTxt || '') : b.type === 'anc' ? b.duelTxt /* v2.84 */ : STR('ui.hud.hud.7', Math.floor(Math.max(0, G.bossTime) / 60), String(Math.floor(Math.max(0, G.bossTime) % 60)).padStart(2, '0'));
      $('bossStage').textContent = b.dead ? '' : b.kind === 'cultlead' || b.kind === 'ashern' ? (b.stageTxt || '') : b.type === 'anc' ? b.title : b.grogiT > 0 ? STR('ui.hud.hud.8') : b.kind === 'ashking' ? [STR('ui.hud.hud.9'), STR('ui.hud.hud.10'), b.fell ? STR('ui.hud.hud.11') : STR('ui.hud.hud.12')][b.stage - 1] : b.stage === 3 ? (b.kind === 'slimeking' ? STR('ui.hud.hud.13') : b.kind === 'krugash' ? STR('ui.hud.hud.14') : STR('ui.hud.hud.15')) : b.armorMul && b.armorMul < 1 ? STR('ui.hud.hud.16') : STR('ui.hud.hud.17', b.stage);
      $('shieldtag').style.display = b.shield && !b.dead && b.kind !== 'cultlead' ? 'inline' : 'none'; /* v3.53 교주는 보호막 설명 없음 (팅팅 소리로 알림) */
    }
  }
