'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/menu.js — v4.26 코드 재분류 (옛 frame.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 메뉴 (키보드·마우스)
  let titlePanel = 'main', resetArmed = false;

  function menuBox() {
    if (mode === 'title') return $(titlePanel === 'main' ? 'tmMain' : titlePanel === 'howto' ? 'tmHowto' : 'tmSound');
    if (mode === 'pause') return $('pmMenu');
    return null;
  }

  function menuItems() { const box = menuBox(); return box ? [...box.querySelectorAll('.mi')] : []; }

  function moveSel(d) {
    const items = menuItems(); if (!items.length) return;
    let i = items.findIndex(x => x.classList.contains('sel'));
    i = (i + d + items.length) % items.length;
    items.forEach((x, k) => x.classList.toggle('sel', k === i)); sfx('blip');
  }

  // v2.19 공용 팝업 (조작법 · 사운드) — 타이틀·일시정지에서 같은 크기로
  let popOpen = null;

  function openPop(name) { popOpen = name; syncVol(); $('tmHowto').classList.toggle('on', name === 'howto'); $('tmSound').classList.toggle('on', name === 'sound'); $('tmArchive').classList.toggle('on', name === 'archive'); $('ovPop').querySelector('.popWin').classList.toggle('arc', name === 'archive'); if (name === 'archive') renderArchive(); $('ovPop').classList.add('on'); }

  let arcTab = 'relic';

  function arcWeaponCell(c, i) { // v2.30 기록 보관소 무기 칸 · v2.31 해금 조건·진행도
    const W0 = wcat(c)[i], u = UNLOCKS.find(x => x.kind === 'w' && x.key === c + ':' + i), l10 = i === 10 && !leg2Open(c), lock = l10 || (u && !unlocked(u.id));
    const g = isUnc({ slot: 'weapon', wk: i }) ? UNCOMMON : GRADES.find(x => x.k === W0.grade), sk = W0.skill && W0.skill !== '—' ? stripEmoji(W0.skill) : STR('ui.menu.arcWeaponCell.1');
    const cur = u ? Math.min(u.n, SAVE.rec[u.rec] || 0) : 0, cond = l10 ? STR('ui.menu.arcWeaponCell.2', ({ knight: STR('ui.menu.arcWeaponCell.3'), ranger: STR('ui.menu.arcWeaponCell.4'), mage: STR('ui.menu.arcWeaponCell.5'), priest: STR('ui.menu.arcWeaponCell.6'), gunner: STR('ui.menu.arcWeaponCell.7') })[c]) : u ? (u.s || u.how) : '';
    const sub = l10 ? STR('ui.menu.arcWeaponCell.8') : lock ? `${u.how} ${cur}/${u.n}` : (u || i === 10) ? STR('ui.menu.arcWeaponCell.9') : STR('ui.menu.arcWeaponCell.10');
    return `<div class="arcC${lock ? ' lock' : ''}" ${aTip(lock ? '???' : W0.name, lock ? cond : `<span style="color:${g.c}">${g.n}</span> · ${sk}`, lock ? '#9a8ea5' : g.c)}>${WICON.html({ slot: 'weapon', cls: c, wk: i, grade: W0.grade }, lock)}<span><span class="an" style="color:${lock ? '#8a8494' : g.c}">${lock ? '???' : W0.name}</span><span class="ac">${sub}</span>${lock && u ? `<span class="bar"><b style="width:${Math.round(cur / u.n * 100)}%"></b></span>` : ''}</span></div>`;
  }

  const TRUTH_ARC = [ // v2.58 기록 보관소 「진실」 — 내용은 11d_truth.js와 같게
    { k: 't1', no: STR('ui.menu.TRUTH_ARC.t1.no'), title: STR('ui.menu.TRUTH_ARC.t1.title'), c: '#7ad050', hint: STR('ui.menu.TRUTH_ARC.t1.hint'), paras: [STR('ui.menu.TRUTH_ARC.t1.paras.0'),  STR('ui.menu.TRUTH_ARC.t1.paras.1'), STR('ui.menu.TRUTH_ARC.t1.paras.2'), STR('ui.menu.TRUTH_ARC.t1.paras.3'), STR('ui.menu.TRUTH_ARC.t1.paras.4'), STR('ui.menu.TRUTH_ARC.t1.paras.5'), STR('ui.menu.TRUTH_ARC.t1.paras.6'), STR('ui.menu.TRUTH_ARC.t1.paras.7'), STR('ui.menu.TRUTH_ARC.t1.paras.8'), STR('ui.menu.TRUTH_ARC.t1.paras.9')] }, // v3.78 일지 문구 (1장 끝 한 번 + 2장에 다섯 번)
    { k: 't2', no: STR('ui.menu.TRUTH_ARC.t2.no'), title: STR('ui.menu.TRUTH_ARC.t2.title'), c: '#b070ff', hint: STR('ui.menu.TRUTH_ARC.t2.hint'), paras: [STR('ui.menu.TRUTH_ARC.t2.paras.0'), STR('ui.menu.TRUTH_ARC.t2.paras.1'), STR('ui.menu.TRUTH_ARC.t2.paras.2'), STR('ui.menu.TRUTH_ARC.t2.paras.3'), STR('ui.menu.TRUTH_ARC.t2.paras.4')] },
    { k: 't3', no: STR('ui.menu.TRUTH_ARC.t3.no'), title: STR('ui.menu.TRUTH_ARC.t3.title'), c: '#ff6a50', hint: STR('ui.menu.TRUTH_ARC.t3.hint'), paras: [STR('ui.menu.TRUTH_ARC.t3.paras.0'), STR('ui.menu.TRUTH_ARC.t3.paras.1'), STR('ui.menu.TRUTH_ARC.t3.paras.2')] },
  ];

  function renderArchive() { // v2.29 기록 보관소 · v2.30 탭: 유물 / 직업별 무기
    const fmt = n => n >= 1000 ? n.toLocaleString() : n, CL5 = ['knight', 'ranger', 'mage', 'priest', 'gunner'];
    const tabs = `<div class="arcTabs">${[['relic', STR('ui.menu.renderArchive.1')], ...CL5.map(c => [c, CLASSES[c].n]), ['truth', STR('ui.menu.renderArchive.2')]].map(([k, n]) => `<button class="arcTab${arcTab === k ? ' on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>`;
    let body = '';
    if (arcTab === 'relic') {
      const cell = k => { const r = RELICS[k], u = UNLOCKS.find(x => x.kind === 'r' && x.key === k), lock = u && !unlocked(u.id), cur = u ? Math.min(u.n, SAVE.rec[u.rec] || 0) : 0;
        const sub = !u ? STR('ui.menu.cell.1') : lock ? `${u.how} ${fmt(cur)}/${fmt(u.n)}` : STR('ui.menu.cell.2');
        return `<div class="arcC${lock ? ' lock' : ''}" ${aTip(lock ? '???' : r.n, lock ? (u.s || `${u.how} ${fmt(u.n)}`) : r.d, lock ? '#9a8ea5' : r.c)}><img src="${relicIconURL(k)}"><span><span class="an">${lock ? '???' : r.n}</span><span class="ac">${sub}</span>${lock ? `<span class="bar"><b style="width:${Math.round(cur / u.n * 100)}%"></b></span>` : ''}</span></div>`; };
      const keys = Object.keys(RELICS), base = keys.filter(k => !UNLOCKS.some(u => u.key === k) && !RELICS[k].den), ext = keys.filter(k => UNLOCKS.some(u => u.key === k)), got = ext.filter(k => !relicLocked(k)).length;
      body = `<div class="arcH">${STR('ui.menu.renderArchive.h1')}<i>${got} / ${ext.length}</i></div><div class="arcGrid">${ext.map(cell).join('')}</div>`
        + `<div class="arcH">${STR('ui.menu.renderArchive.h2')}<i>${base.length}</i></div><div class="arcGrid">${base.map(cell).join('')}</div>`;
    } else if (arcTab === 'truth') { // v2.58 진엔딩 단서: 진실 기록 3칸 (얻기 전엔 잠긴 칸 + 짧은 힌트)
      const T = SAVE.truth || {}, got = ['t1', 't2', 't3'].filter(k => T[k]).length;
      body = `<div class="arcH">${STR('ui.menu.renderArchive.h3')}<i>${got} / 3</i></div><div class="arcTruth">` + TRUTH_ARC.map(t => T[t.k]
        ? `<div class="arcTr"><div class="arcTrH" style="color:${t.c}">${t.no} · ${t.title}</div>${t.paras.map(p => `<p>${String(__T(p)).replace(/\{([^}]*)\}/g, '<span class="parchHL">$1</span>')}</p>`).join('')}</div>`
        : `<div class="arcTr lock"><div class="arcTrH">${STR('ui.menu.renderArchive.h4')}</div><p>${t.hint}</p></div>`).join('') + '</div>';
    } else {
      const c = arcTab, W = wcat(c), sec = (t, ids) => ids.length ? `<div class="arcH">${t}<i>${ids.filter(i => !(i === 10 && !leg2Open(c)) && !weaponLocked(c, i)).length} / ${ids.length}</i></div><div class="arcGrid">${ids.map(i => arcWeaponCell(c, i)).join('')}</div>` : '';
      const by = g => W.filter(w => w.grade === g && !isUnc({ slot: 'weapon', wk: w.i }) && w.i !== 0).map(w => w.i);
      body = sec(STR('ui.menu.renderArchive.3'), [0]) + sec(STR('ui.menu.renderArchive.4'), [11, 12, 13]) + sec(STR('ui.menu.renderArchive.5'), by('rare')) + sec(STR('ui.menu.renderArchive.6'), by('unique')) + sec(STR('ui.menu.renderArchive.7'), [9, 10]) + `<div class="arcH">${STR('ui.menu.renderArchive.h5')}<i>${STR('ui.menu.renderArchive.h6')}</i></div>`;
    }
    $('arcList').innerHTML = tabs + body;
    $('arcList').querySelectorAll('.arcTab').forEach(b => b.addEventListener('click', () => { arcTab = b.dataset.t; sfx('blip'); renderArchive(); $('arcList').scrollTop = 0; }));
  }

  function closePop() { if (!popOpen) return; popOpen = null; $('ovPop').classList.remove('on'); $('tmHowto').classList.remove('on'); $('tmSound').classList.remove('on'); $('tmArchive').classList.remove('on'); pxTip.hide(); sfx('blip'); ARCH.closed(); }

  function showTitlePanel(name) {
    titlePanel = name;
    $('tmMain').style.display = name === 'main' ? '' : 'none';
    resetArmed = false; $('tmMain').querySelector('[data-act="reset"]').textContent = STR('ui.menu.showTitlePanel.1');
  }

  function activate(btn) {
    const act = btn.dataset.act;
    initAudio();
    sfx('select');
    if (act === 'start') openSelect();
    else if (act === 'forge') openForge('title');
    else if (act === 'howto') openPop('howto');
    else if (act === 'archive') ARCH.fromTitle(); // v3.00 팝업 대신 코코아의 기록 보관소로 걸어 들어감
    else if (act === 'sound') openPop('sound');
    else if (act === 'popClose') closePop();
    else if (act === 'back') showTitlePanel('main');
    else if (act === 'reset') {
      if (!resetArmed) { resetArmed = true; btn.textContent = STR('ui.menu.activate.1'); }
      else { SAVE = blankSave(); persist(); try { sessionStorage.setItem('acr_reset_done', '1'); } catch (e) { /* 무시 */ } location.reload(); } // v2.86 불러오기 때 채우는 저장 항목(weaponRolls 등)까지 다시 갖추도록 새로 불러옴 — 초기화 직후 출정하면 멈추던 문제
    }
    else if (act === 'resume') resume();
    else if (act === 'inv') openInv('pause');
    else if (act === 'quit') { $('ovPause').classList.remove('on'); showResult(false, true); }
  }

  document.querySelectorAll('.mi').forEach(btn => {
    btn.addEventListener('mouseenter', () => { btn.parentElement.querySelectorAll('.mi').forEach(x => x.classList.toggle('sel', x === btn)); });
    btn.addEventListener('click', () => activate(btn));
  });

  // 볼륨 슬라이더 (타이틀·일시정지 공용)
  // v4.25 설정: 언어 (한국어 ↔ English)
  function syncLang() { document.querySelectorAll('.langBtn').forEach(b => b.classList.toggle('on', b.dataset.lang === I18N.lang)); }

  document.querySelectorAll('.langBtn').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); initAudio(); sfx('select'); I18N.set(b.dataset.lang); syncLang(); }));

  syncLang();

  function syncVol() {
    const st = window.AudioSys.st;
    document.querySelectorAll('.volBgm').forEach(el => { el.value = Math.round(st.bgm * 100); });
    document.querySelectorAll('.volSfx').forEach(el => { el.value = Math.round(st.sfx * 100); });
    document.querySelectorAll('.volBgmV').forEach(el => { el.textContent = Math.round(st.bgm * 100); });
    document.querySelectorAll('.volSfxV').forEach(el => { el.textContent = Math.round(st.sfx * 100); });
  }

  document.querySelectorAll('.volBgm').forEach(el => el.addEventListener('input', () => { initAudio(); window.AudioSys.setVolume('bgm', el.value / 100); syncVol(); }));

  document.querySelectorAll('.volSfx').forEach(el => el.addEventListener('input', () => { initAudio(); window.AudioSys.setVolume('sfx', el.value / 100); syncVol(); sfx('blip'); }));

  syncVol();


  function titleMats() {
    const b = SAVE.best || 0, bst = Math.floor((b - 1) / 11) + 1, bp = b - (bst - 1) * 11, bs = b ? `${stName(bst)} · ${bp === 11 ? 'BOSS' : 'PHASE ' + bp}` : STR('ui.menu.titleMats.1');
    if ($('titleInfo')) $('titleInfo').innerHTML = `${STR('ui.menu.titleMats.h1')}<b>${SAVE.clears}</b>${STR('ui.menu.titleMats.h5', SAVE.clears3 ? `${STR('ui.menu.titleMats.h4')}<b>${SAVE.clears3}</b>)` : '')}<b>${SAVE.runs}</b>${STR('ui.menu.titleMats.h2')}<b>${bs}</b><br>${STR('ui.menu.titleMats.h3')}`;
  }

  function start() {
    ['ovTitle', 'ovResult', 'ovPause', 'ovRest', 'ovSelect', 'ovForge', 'ovInv'].forEach(id => $(id).classList.remove('on'));
    initAudio(); sfx('select');
    applyClassUI();
    for (const k in pressed) pressed[k] = false;
    HOME.again = mode === 'result'; // v2.55 원정 다시 떠나기: 시작 장소에서 선 채로
    newRun();
    mode = G.wm ? 'wmap' : 'play'; // v1.69 챕터 시작 월드맵
  }

  function toTitle() {
    ['ovResult', 'ovPause', 'ovRest', 'ovInv'].forEach(id => $(id).classList.remove('on'));
    G = null; mode = 'title'; titleMats(); showTitlePanel('main'); $('ovTitle').classList.add('on');
    { const bk = $('bkPanel'); if (bk) bk.style.display = 'none'; hudPrev.bk = ''; } // v3.18 원정을 끝내고 타이틀로 오면 보스 문 열쇠 패널이 남지 않게
    window.AudioSys.setMood('title', true);
  }

  function openPause() { mode = 'pause'; syncVol(); $('ovPause').classList.add('on'); sfx('blip'); }

  function resume() { $('ovPause').classList.remove('on'); for (const k in pressed) pressed[k] = false; mode = 'play'; }

  $('btnAgain').addEventListener('click', start);

  $('btnTitle').addEventListener('click', toTitle);

  $('btnArch').addEventListener('click', () => ARCH.fromResult());
 // v3.00
  $('btnInv').addEventListener('click', () => { resultShowAll = !resultShowAll; sfx('blip'); renderResultItems(resultWin); });

  addEventListener('keydown', e => {
    const k = keyName(e);
    if (k === 'm' || k === 'M') { initAudio(); window.AudioSys.toggleMute(); return; }
    if (popOpen) { if (k === 'Escape' || k === 'Enter') { e.preventDefault(); closePop(); } return; } // v2.19 팝업이 떠 있으면 닫기만
    if (mode === 'inv') { if (invKey(k)) e.preventDefault(); return; }
    if (mode === 'pause' && (k === 'i' || k === 'I')) { openInv('pause'); return; }
    if (mode === 'title' || mode === 'pause') {
      if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); moveSel(-1); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); moveSel(1); }
      else if (k === 'Enter' || k === ' ' || k === 'j' || k === 'J') { e.preventDefault(); const it = menuItems().find(x => x.classList.contains('sel')); if (it) activate(it); }
      else if (k === 'Escape') { if (mode === 'pause') resume(); else if (titlePanel !== 'main') showTitlePanel('main'); }
    } else if (mode === 'result' && k === 'Enter') start();
    else if (mode === 'select') {
      if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'ArrowRight' || k === 'd' || k === 'D') { const ks = Object.keys(CLASSES), d = (k === 'ArrowLeft' || k === 'a' || k === 'A') ? -1 : 1; selCls = ks[(ks.indexOf(selCls) + d + ks.length) % ks.length]; sfx('blip'); renderSelect(); }
      else if (k === 'Enter' || k === ' ' || k === 'j' || k === 'J') { e.preventDefault(); chooseClass(selCls); }
      else if (k === 'Escape') closeSelect();
    } else if (mode === 'forge') {
      if (k === 'Escape') closeForge();
      else if (k === 'Enter') { e.preventDefault(); doEnhance(); }
      else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'w' || k === 'W' || k === 's' || k === 'S') {
        e.preventDefault();
        const list = forgeList(), i = list.findIndex(x => x.id === forgeSel), d = (k === 'ArrowUp' || k === 'w' || k === 'W') ? -1 : 1;
        if (list.length) { forgeSel = list[(i + d + list.length) % list.length].id; forgeMsg = null; sfx('blip'); renderForge(); }
      }
    }
    else if (mode === 'rest' && ['1', '2', '3'].includes(k)) { const b = $('restChoices').children[+k - 1]; if (b) b.click(); }
    else if (mode === 'eng' && ['1', '2', '3'].includes(k)) { const b = $('engChoices').children[+k - 1]; if (b) b.click(); }
    else if (mode === 'shrine') { if (['1', '2', '3'].includes(k)) { const b = ($('ovGem') && $('ovGem').classList.contains('on') ? $('gemCards') : $('engChoices')).children[+k - 1]; if (b) b.click(); } else if (k === 'Escape') SHRINE.close(); } // v3.25 빛의 샘
  });



  // ---------------------------------------------------------------- 모바일 터치 조작
  // 왼쪽 아무 곳이나 눌러 끌면 가상 조이스틱(WASD), 오른쪽 버튼은 키 입력을 그대로 흉내 낸다 → 기존 입력 처리를 모두 재사용
  const TOUCH = { on: false, held: {}, stick: null, dirs: { w: false, a: false, s: false, d: false } };

  const keyEv = (type, key) => dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));

  function enableTouch() {
    if (TOUCH.on) return; TOUCH.on = true; document.body.classList.add('touch'); fit();
    if (G) { G.kgCls = null; }
    touchStripAll(); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') touchStrip(m.target); else for (const n of m.addedNodes) touchStripAll(n); } }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  // v2.26 모바일: PC 키 표기 지우기 ([ESC] · [I] · [F] · TAB 지도 …) — 화면에 새 글자가 생길 때마다
  const KEY_RX = [[/\s*\[(?:ESC|Esc|I|F|TAB|Tab|H|M|E|Q|ENTER|Enter|SPACE|Space)\]/g, ''], [/TAB 지도/g, STR('ui.menu.KEY_RX.1.1')], [/\s*·\s*전체 조작 \[H\]/g, ''], [/\s*·\s*전체 조작\s*$/g, ''], [/E 조준 → 클릭 지점에/g, STR('ui.menu.KEY_RX.4.1')], [/좌클릭/g, STR('ui.menu.KEY_RX.5.1')], [/우클릭/g, STR('ui.menu.KEY_RX.6.1')], [/\bRMB\b/g, STR('ui.menu.KEY_RX.7.1')], [/\bLMB\b/g, STR('ui.menu.KEY_RX.8.1')], [/SPACE/g, STR('ui.menu.KEY_RX.9.1')]];

  function touchStrip(n) { if (!n || n.nodeType !== 3 || !n.nodeValue || (n.parentNode && n.parentNode.closest && n.parentNode.closest('#touch'))) return; let v = n.nodeValue; for (const [r, t] of KEY_RX) v = v.replace(r, t); if (v !== n.nodeValue) n.nodeValue = v; }

  function touchStripAll(root) { root = root || document.body; if (root.nodeType === 3) { touchStrip(root); return; } if (root.nodeType !== 1) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) touchStrip(n); }

  const buzz = ms => { if (TOUCH.on && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
 // 안드로이드 진동 (아이폰은 무시)
  { // v2.26 모바일: 유물·잿불 설명은 탭하면 보이고, 다른 곳을 탭하면 닫힘
    addEventListener('click', e => { if (!TOUCH.on) return; const r = e.target.closest && e.target.closest('.relicRow[data-tip], [data-atip]');
      if (r) { const nm = r.dataset.name || r.dataset.aname, d = r.dataset.tip || r.dataset.atip; pxTip.show(`<div class="tN">${nm}</div><div class="tD">${d}</div>`, getComputedStyle(r).getPropertyValue('--c').trim() || r.dataset.ac || null); pxTip.el.classList.remove('wide'); pxTip.beside(r); TOUCH.tipEl = r; return; }
      if (e.target.closest && (e.target.closest('.pxTip') || e.target.closest('.wSlot[data-id]'))) return;
      if (TOUCH.tipEl) { TOUCH.tipEl = null; pxTip.hide(); return; }
      if (mode === 'inv' && (invKbd || invHover)) { invKbd = false; invHover = false; pxTip.hide(); } }, true); // v2.27 빈 곳을 탭하면 설명 닫기
  }

  if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches) setTimeout(enableTouch, 0);
 /* 스크립트 끝까지 읽은 뒤 (fit이 아래 상수를 씀) */
  addEventListener('touchstart', () => enableTouch(), { passive: true });

  function setDir(k, on) { if (TOUCH.dirs[k] === on) return; TOUCH.dirs[k] = on; keyEv(on ? 'keydown' : 'keyup', k); }

  function stickTo(dx, dy) {
    const d = Math.hypot(dx, dy), R = 40, k = d > R ? R / d : 1;
    $('tKnob').style.transform = `translate(${dx * k}px,${dy * k}px)`;
    const dead = 10, a = Math.atan2(dy, dx), on = d > dead;
    TOUCH.mv = on ? { x: Math.cos(a), y: Math.sin(a) } : null; // v2.26 아날로그 이동: 8방향이 아니라 스틱 방향 그대로
    // 8방향: 각 축은 ±67.5° 안이면 켠다
    setDir('d', on && Math.cos(a) > 0.38); setDir('a', on && Math.cos(a) < -0.38);
    setDir('s', on && Math.sin(a) > 0.38); setDir('w', on && Math.sin(a) < -0.38);
  }

  const zone = $('tZone'), stick = $('tStick');

  zone.addEventListener('touchstart', e => {
    e.preventDefault(); const t = e.changedTouches[0]; if (TOUCH.stick) return;
    TOUCH.stick = { id: t.identifier, x: t.clientX, y: t.clientY };
    const zr = zone.getBoundingClientRect(); stick.style.left = (t.clientX - zr.left) + 'px'; stick.style.top = (t.clientY - zr.top) + 'px'; /* 조이스틱은 zone 안 좌표 */ stick.classList.add('on'); stickTo(0, 0);
  }, { passive: false });

  zone.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (TOUCH.stick && t.identifier === TOUCH.stick.id) stickTo(t.clientX - TOUCH.stick.x, t.clientY - TOUCH.stick.y); }, { passive: false });

  const stickEnd = e => { for (const t of e.changedTouches) if (TOUCH.stick && t.identifier === TOUCH.stick.id) { TOUCH.stick = null; stick.classList.remove('on'); stickTo(0, 0); } };

  zone.addEventListener('touchend', stickEnd);
 zone.addEventListener('touchcancel', stickEnd);

  document.querySelectorAll('#touch .tb[data-k]').forEach(b => {
    const k = b.dataset.k;
    const dn = e => { e.preventDefault(); b.classList.add('dn'); TOUCH.held[k] = true; keyEv('keydown', k); if (k !== 'j') buzz(8); };
    const up = e => { e.preventDefault(); b.classList.remove('dn'); if (TOUCH.held[k]) { TOUCH.held[k] = false; keyEv('keyup', k); } };
    b.addEventListener('touchstart', dn, { passive: false }); b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
    b.addEventListener('mousedown', dn); b.addEventListener('mouseup', up); b.addEventListener('mouseleave', up);
  });

  { const b = $('tWep'), go = e => { e.preventDefault(); if (!G || mode !== 'play') return; const L = myWeapons(G.cls), i = L.indexOf(eqWeapon(G.cls)); if (L.length > 1) { b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 90); swapWeapon((i + 1) % L.length); buzz(8); } };
    b.addEventListener('touchstart', go, { passive: false }); b.addEventListener('mousedown', go); }
 // v2.26 모바일 무기 바꾸기 (숫자키 대신)
  $('tFull').addEventListener('click', () => { const d = document.documentElement; if (!document.fullscreenElement) { (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d); try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { } } else document.exitFullscreen && document.exitFullscreen(); });

  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('tFull').style.display = 'none';

  // 조준 보조: 터치로 공격·기술을 쓰면 가까운 적을 향한다 (마우스로 조준 중이면 그대로)
  function touchAim() { // v2.25 모바일 자동 조준: 목표 고정 · 이동 방향 우선 · 벽 너머·허수아비 제외 · 무기 사거리
    if (!TOUCH.on || mouse.active > 0 || !G) return null;
    const P = G.player, R = G.cls === 'gunner' ? 360 : G.cls === 'mage' ? 300 : 260;
    const mvx = (TOUCH.dirs.d ? 1 : 0) - (TOUCH.dirs.a ? 1 : 0), mvy = (TOUCH.dirs.s ? 1 : 0) - (TOUCH.dirs.w ? 1 : 0), mv = TOUCH.mv && TOUCH.stick ? Math.atan2(TOUCH.mv.y, TOUCH.mv.x) : mvx || mvy ? Math.atan2(mvy, mvx) : null;
    const ok = (e, r) => !e.dead && e.type !== 'flag' && Math.hypot(e.x - P.x, e.y - P.y) < r && !segSolid(P.x, P.y - 8, e.x, e.y - 8);
    const score = e => { const d = Math.hypot(e.x - P.x, e.y - P.y); return mv == null ? d : d * (1 + 0.8 * Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), mv)) / Math.PI); };
    const live = G.enemies.filter(e => ok(e, R)), real = live.filter(e => !isDummy(e)), pool = real.length ? real : live;
    let best = null, bs = Infinity; for (const e of pool) { const v = score(e); if (v < bs) { bs = v; best = e; } }
    const L = TOUCH.lock;
    if (L && G.enemies.includes(L) && ok(L, R * 1.1) && (!real.length || !isDummy(L)) && !(best && best !== L && bs < score(L) * 0.7)) return L; // 다른 적이 30% 넘게 더 나을 때만 바꿈
    TOUCH.lock = best; return best;
  }

  function drawAimMark(e) { // 고정한 적 발밑 조준 표시 (깜빡이는 네 귀퉁이)
    const w = Math.round(e.r + 6) * 2, h = Math.round(e.r * 0.5 + 4) * 2, x = snap2(e.x - w / 2), y = snap2(e.y - h / 2 + 2), a = 4;
    ctx.fillStyle = Math.floor(time * 4) % 2 ? '#ffd34d' : '#fff2c0';
    for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.fillRect(sx > 0 ? cx : cx - a, sy > 0 ? cy : cy - 2, a, 2); ctx.fillRect(sx > 0 ? cx : cx - 2, sy > 0 ? cy : cy - a, 2, a); }
  }

  function touchCd() { // v2.26 모바일 버튼: 쿨타임·충전·각성 게이지·상황 행동·무기
    const P = G.player, s = G.stats, set = (el, k, v) => { if (el._v === undefined) el._v = {}; if (el._v[k] !== v) { el._v[k] = v; if (k === 'txt') el.textContent = v; else el.style.setProperty(k, v); } };
    const pips = (el, n, on) => { const key = n + '/' + on; if (el._pk === key) return; el._pk = key; el.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<i class="${i < on ? '' : 'off'}"></i>`).join('') : ''; };
    const flash = el => { el.classList.remove('rdy'); void el.offsetWidth; el.classList.add('rdy'); };
    { const b = $('tSkill'), n = skMax('K'), total = Math.max(0.1, skCdBase() * (1 - s.cdr) * (1 - pasV('kcd'))), cds = P.chargeCd.slice(0, n), rd = cds.filter(c => c <= 0).length, mn = Math.min(...cds);
      set(b.querySelector('.cdo'), '--p', rd ? (P.gcd > 0 ? (P.gcd / SWAP_GCD).toFixed(3) : '0') : Math.min(1, mn / total).toFixed(3)); set(b.querySelector('.cdn'), 'txt', rd ? '' : String(Math.ceil(mn))); b.classList.toggle('cding', !rd); pips(b.querySelector('.pips'), n, rd);
      if (TOUCH.skRd !== undefined && rd > TOUCH.skRd) flash(b); TOUCH.skRd = rd; }
    { const b = $('tAwk'), g = Math.min(100, P.gauge || 0); set(b.querySelector('.gfill'), '--g', (g / 100).toFixed(3)); b.classList.toggle('full', g >= 100); set(b.querySelector('.cdn'), 'txt', g >= 100 ? '' : Math.floor(g) + '%');
      if (TOUCH.awFull === false && g >= 100) flash(b); TOUCH.awFull = g >= 100; }
    { const b = $('tDodge'), n = skMax('D'); set(b.querySelector('.cdo'), '--p', P.stam > 0 ? '0' : Math.max(0, 1 - (P.stamT || 0) / 1.5).toFixed(3)); pips(b.querySelector('.pips'), n, P.stam);
      if (TOUCH.dgN !== undefined && P.stam > TOUCH.dgN && TOUCH.dgN === 0) flash(b); TOUCH.dgN = P.stam; }
    { const C0 = CL(), M0 = SK_META[wSkill()] || {}, atk = G.cls === 'gunner' ? STR('ui.menu.touchCd.1') : G.cls === 'mage' ? STR('ui.menu.touchCd.2') : STR('ui.menu.touchCd.3'), key = G.cls + '|' + wSkill();
      if (TOUCH.lblKey !== key) { TOUCH.lblKey = key; $('tAtk').querySelector('span').textContent = atk; $('tSkill').querySelector('span').textContent = M0.K || C0.skill; $('tAwk').querySelector('span').textContent = M0.L || C0.awaken; } } // v2.26 글자만
    { const b = $('tF'), p = G.prompt; b.style.display = p ? '' : 'none';
      if (p) { let t = p.t.replace(/^F\s+/, ''); if (t.length > 11) t = t.slice(0, 10) + '…'; set(b.querySelector('.al'), 'txt', t); b.classList.toggle('bad', !!p.bad); } }
    { const b = $('tWep'), L = myWeapons(G.cls), cw = eqWeapon(G.cls); b.style.display = L.length > 1 && !P.dead ? '' : 'none';
      const key = cw ? cw.id + '/' + L.length : ''; if (b._wk !== key) { b._wk = key; b.innerHTML = cw ? `<span class="wl">${STR('ui.menu.touchCd.h1')}</span><span class="wc">${L.indexOf(cw) + 1}/${L.length}</span>` : ''; } }
  }

  function touchHud() {
    const show = TOUCH.on && (mode === 'play' || mode === 'map');
    $('touch').classList.toggle('on', show);
    document.body.classList.toggle('portrait', TOUCH.on && fitH > fitW); // v1.78 fit 때 잰 값
    if (!show) { for (const k in TOUCH.held) if (TOUCH.held[k]) { TOUCH.held[k] = false; keyEv('keyup', k); } for (const k in TOUCH.dirs) setDir(k, false); return; }
    if (G && TOUCH.iconCls !== G.cls) {
      TOUCH.iconCls = G.cls; const C = CL(), ic = C.icons || (G.cls === 'ranger' ? ['dual', 'shadow', 'storm'] : ['atk', 'skill', 'awaken']);
      drawIcon32($('tAtk').querySelector('canvas'), ic[0]); drawIcon32($('tSkill').querySelector('canvas'), ic[1]); drawIcon32($('tAwk').querySelector('canvas'), ic[2]); drawIcon32($('tDodge').querySelector('canvas'), 'blink');
      
    }
    if (G && G.player) { const P = G.player, sk = P.chargeCd.some((c, i) => c <= 0 && i < skMax('K')); $('tSkill').classList.toggle('cd', !sk); $('tAwk').classList.toggle('cd', P.gauge < 100); $('tDodge').classList.toggle('cd', P.stam <= 0); touchCd(); }
    if (mode !== 'play' && (gearCmpId !== null || $('gearCmp').classList.contains('on'))) { $('gearCmp').classList.remove('on'); gearCmpId = null; }
  }
