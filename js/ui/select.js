'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/select.js — v4.26 코드 재분류 (옛 frame.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 직업 선택
  let selCls = CUR;

  // v2.95 선택 카드 미니 도트: f -1 정지 · 0~3 걷기 장면 (마우스를 올리면 제자리 걸음)
  function selMini(mini, cls, f) {
    const mg = mini.getContext('2d'); mg.imageSmoothingEnabled = false; mg.clearRect(0, 0, mini.width, mini.height); const C1 = CLASSES[cls], ash1 = SAVE.skin === 'ash' && skinOpen(), pal = ash1 ? ashPalKey(C1.pal) : C1.pal;
    const base = sprite(C1.map, pal, 2), sp = f < 0 ? base : sprite(walkMap(C1.map, f), pal, 2);
    const sx = Math.round((mini.width - base.width) / 4) * 2, sy = mini.height - 4 - sp.height; mg.fillStyle = '#060408'; mg.fillRect(sx + 2, mini.height - 6, base.width - 4, 2); mg.fillRect(sx + 4, mini.height - 4, base.width - 8, 2);
    if (ash1) { const A1 = auraOf(sp, 2); mg.drawImage(A1.c, sx - A1.p, sy - A1.p); } mg.drawImage(sp, sx, sy);
  }

  let selAnim = null;
 // { el, raf }
  function selMiniStart(el) {
    selMiniStop(); const mini = el.querySelector('canvas[data-mini]'); if (!mini) return; const cls = el.dataset.cls; let last = -9;
    const tick = () => { const f = Math.floor(performance.now() / 170) % 4; if (f !== last) { last = f; selMini(mini, cls, f); } selAnim.raf = requestAnimationFrame(tick); };
    selAnim = { el, mini, cls, raf: 0 }; tick();
  }

  function selMiniStop() { if (!selAnim) return; cancelAnimationFrame(selAnim.raf); selMini(selAnim.mini, selAnim.cls, -1); selAnim = null; }

  function classPreview(c0, cls, base) { // base: 선택창 — 런은 맨손(기본 무기)으로 시작하니 기본 무기를 그린다 // v2.19 넓은 캔버스에 그린 뒤 캐릭터 중심을 맞춰 찍는다
    { const mini = c0.parentNode && c0.parentNode.querySelector('canvas[data-mini]'); // 선택 카드: 초상 왼쪽 아래에 실제 게임 속 모습(2px 칸) — 외형을 바꾸면 여기서 보인다
      if (mini) selMini(mini, cls, -1); }
    const g0 = c0.getContext('2d'); g0.imageSmoothingEnabled = false; g0.clearRect(0, 0, c0.width, c0.height);
    const PVX = 40, [c, g] = mkCanvas(c0.width + PVX * 2, c0.height); g.imageSmoothingEnabled = false;
    const C = CLASSES[cls], ash = SAVE.skin === 'ash' && skinOpen(), spr = sprite(C.map, ash ? ashPalKey(C.pal) : C.pal, 4); // v1.99 잿불 외형 미리보기
    const bx = c.width / 2, by = c.height - 6;
    dshEll(g, bx, by, 22, 8, 0.5, 4);
    const drawW = (b, x, y, a, sc) => { if (ash) b = ashBlade(b); if (b.cells) { const r = rotW(b, a); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2); g.drawImage(r.c, -r.o, -r.o); g.restore(); return; } g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, Math.cos(a) < 0 ? -sc : sc); g.drawImage(b.c, -b.pivotX, -b.pivotY); g.restore(); };
    const WT = base ? WEAP[cls][0] : weaponTex(cls); // v2.19 장비창은 실제 들고 있는 무기 · 선택창은 시작 기본 무기
    if (cls === 'knight') drawW(WT, bx + 8, by - 22, -0.9, 1.4);
    else if (cls === 'ranger') { drawW(WT, bx - 12, by - 22, -2.3, 2); } // v2.19 쌍검을 양손에 세워 든 자세
    else if (cls === 'mage') drawW(WT, bx + 14, by - 18, -1.35, 1.5);
    else if (cls === 'priest') drawW(WT, bx + 12, by - 24, -0.6, 1.5);
    if (ash) { const A = auraOf(spr, 4); g.drawImage(A.c, Math.round(bx - spr.width / 2) - A.p, by - spr.height - A.p); }
    g.drawImage(spr, Math.round(bx - spr.width / 2), by - spr.height);
    if (cls === 'ranger') drawW(WT, bx + 12, by - 22, -0.85, 2);
    if (cls === 'gunner') drawW(WT, bx + 6, by - 18, -0.35, 1.4);
    g0.drawImage(c, -PVX, 0); // 캐릭터를 창 가운데(이름 바로 위)에 · 넓게 그려서 긴 무기가 옆에서 잘리지 않게
  }

  // v2.21 선택 카드 초상 배경(직업색 3단 디더) + 금빛 초상화 액자 — 칸(2px) 단위
  const SEL_BG = { knight: ['#1c0b10', '#36121a', '#561c26'], ranger: ['#0b140e', '#16261a', '#24402a'], mage: ['#120c1e', '#221638', '#362252'], priest: ['#18130a', '#2e2412', '#4a3a1a'], gunner: ['#0c1016', '#172029', '#263341'] };

  const SEL_GEM = { knight: '#e04040', ranger: '#5ad07a', mage: '#b070ff', priest: '#ffe08a', gunner: '#8ab8e0' };

  const SEL_ART = {};

  function portraitDark(cls) { // 초상 팔레트 중 실제로 쓴 가장 어두운 색
    const D = PORTRAITS[cls]; if (!D) return '#0d0a10'; const used = new Set(D.rows.join('')); let best = null, bl = 1e9;
    for (const ch of used) { const c = D.pal[ch]; if (!c) continue; const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16), l = r * 0.3 + g * 0.59 + b * 0.11; if (l < bl) { bl = l; best = c; } }
    return best || '#0d0a10';
  }

  function selArt(cls, wC, hC) {
    const key = cls + wC + 'x' + hC; if (SEL_ART[key]) return SEL_ART[key];
    const C = SEL_BG[cls] || SEL_BG.knight, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const [bc, bg] = mkCanvas(wC, hC);
    for (let y = 0; y < hC; y++) { const t = y / (hC - 1) * 2.2 - 0.1, lo = clamp(Math.floor(t), 0, 2), f = t - lo;
      for (let x = 0; x < wC; x++) { bg.fillStyle = '#0d0a10'; bg.fillRect(x, y, 1, 1); /* v2.21 사용자 결정: 배경은 초상 안쪽 어둠과 같은 검정 */ } }
    const [fc, fg] = mkCanvas(wC, hC), P = (x, y, c) => { fg.fillStyle = c; fg.fillRect(x, y, 1, 1); };
    const K = '#0b0a0e', HI = '#f0d488', MID = '#c09a48', LO = '#7a5a22';
    for (let y = 0; y < hC; y++) for (let x = 0; x < wC; x++) {
      const d = Math.min(x, y, wC - 1 - x, hC - 1 - y); if (d > 1) continue;
      if (d === 0) { P(x, y, K); continue; }
      P(x, y, (y === 1 || x === 1) && x < wC - 2 && y < hC - 2 ? HI : (y === hC - 2 || x === wC - 2) ? LO : MID);
    }
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { // 모서리 장식 (안쪽으로 꺾쇠)
      const ox = sx > 0 ? 2 : wC - 3, oy = sy > 0 ? 2 : hC - 3;
      for (const [dx, dy, c] of [[0, 0, MID], [1, 0, MID], [0, 1, MID], [2, 0, LO], [0, 2, LO], [1, 1, K]]) P(ox + dx * sx, oy + dy * sy, c);
    }
    const cx = wC >> 1; // 위 가운데 보석
    for (const [dx, dy, c] of [[0, 1, MID], [-1, 2, MID], [1, 2, MID], [0, 3, MID], [-2, 2, K], [2, 2, K], [0, 4, K], [0, 2, SEL_GEM[cls] || HI]]) P(cx + dx, dy, c);
    return (SEL_ART[key] = { bg: bc.toDataURL(), frame: fc.toDataURL() });
  }

  function buildSelect() {
    const tCol = v0 => { const v = STR_KOOF(v0); return v === '상' ? '#ffd34d' : v === '중' ? '#e8dfd2' : '#7b7380'; };
    const tTag = v => `<span style="color:${tCol(v)};font-weight:bold;text-align:right">${v}</span>`;
    $('selCards').innerHTML = Object.entries(CLASSES).map(([k, C]) => `\n      <div class="selc pf" data-cls="${k}">\n        <div class="pv" style="background-image:url(${selArt(k, 44, 43).bg})"><img class="pvFrame" src="${selArt(k, 44, 43).frame}" alt=""><button class="chrCardBtn" data-chr="${k}" title="전기 읽기"><img src="${BOOK_ICON}" alt="">${STR('ui.select.buildSelect.h1')}</button><canvas class="px pvMini" width="56" height="48" data-mini="${k}"></canvas><img class="px pvArt" src="${portraitArt(k)}" style="width:${PORTRAIT_W[k] * 2}px" alt=""><canvas class="px" width="108" height="88" data-pv="${k}" style="display:none"></canvas></div>\n        <h3>${C.name}</h3><div class="role">${C.sub}</div>\n        <div class="st">\n          <span>${STR('ui.select.buildSelect.h2')}</span><div class="selHearts" style="display:flex;gap:2px;align-items:center;justify-content:flex-end">${heartsHTML(C.base.hp, C.base.hp, 0)}</div>\n          <span>${STR('ui.select.buildSelect.h3')}</span>${tTag(C.tier.atk)}\n          <span>${STR('ui.select.buildSelect.h4')}</span>${tTag(C.tier.crit)}\n          <span>${STR('ui.select.buildSelect.h5')}</span>${tTag(C.tier.spd)}\n        </div>\n      </div>`).join('');
    $('selCards').querySelectorAll('.selHearts img').forEach(img => { img.style.width = '10px'; img.style.height = '10px'; });
    $('selCards').querySelectorAll('canvas[data-pv]').forEach(c => classPreview(c, c.dataset.pv, true));
    $('selCards').querySelectorAll('.chrCardBtn').forEach(bt => {
      bt.addEventListener('click', e => { e.stopPropagation(); openChronicle(bt.dataset.chr); });
    });
    $('selCards').querySelectorAll('.selc').forEach(el => {
      el.addEventListener('mouseenter', () => { if (selCls !== el.dataset.cls) { selCls = el.dataset.cls; sfx('blip'); renderSelect(); } selMiniStart(el); });
      el.addEventListener('mouseleave', () => { if (selAnim && selAnim.el === el) selMiniStop(); });
      el.addEventListener('touchstart', () => { el._wasSel = selCls === el.dataset.cls; }, { passive: true });
      el.addEventListener('click', () => { if (TOUCH.on && !el._wasSel) { el._wasSel = true; if (selCls !== el.dataset.cls) { selCls = el.dataset.cls; renderSelect(); } sfx('blip'); return; } chooseClass(el.dataset.cls); }); // v2.26 모바일: 첫 탭은 살펴보기, 다음 탭은 출정
    });
  }

  function renderStages() {
    $('stageTabs').innerHTML = Object.entries(STAGES).map(([k, S]) => `<button class="stg pf ${+k === STAGE ? 'sel' : ''}" data-st="${k}"><b>${S.n}</b><span class="sd">${'★'.repeat(S.diff)}${'☆'.repeat(2 - S.diff)}</span><span class="ss">${STR('ui.select.renderStages.h1', S.sub, S.boss)}</span></button>`).join('');
    $('stageTabs').querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { setStage(+b.dataset.st); }));
  }

  function setStage(k) { if (!STAGES[k] || k === STAGE) return; STAGE = k; SAVE.lastStage = k; persist(); sfx('blip'); renderStages(); }

  // 마우스를 올리면 도트 말풍선으로 자세한 내용
  const escAttr = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  const aTip = (name, html, c) => `data-atip="${escAttr(html)}" data-aname="${escAttr(name)}"${c ? ` data-ac="${c}"` : ''}`;

  { // data-atip이 달린 요소에 마우스를 올리면 도트 말풍선
    const at = e => e.target.closest && e.target.closest('[data-atip]');
    addEventListener('mouseover', e => { const r = at(e); if (!r) return; pxTip.show(`<div class="tN">${r.dataset.aname}</div><div class="tD">${r.dataset.atip}</div>`, r.dataset.ac || null); pxTip.at(e.clientX, e.clientY); });
    addEventListener('mousemove', e => { if (at(e)) pxTip.at(e.clientX, e.clientY); });
    addEventListener('mouseout', e => { const r = at(e); if (r && !(e.relatedTarget && r.contains(e.relatedTarget))) pxTip.hide(); });
  }

  function renderSelect() {
    $('stageTabs').style.display = 'none';
    $('selCards').querySelectorAll('.selc').forEach(el => el.classList.toggle('sel', el.dataset.cls === selCls));
    const C = CLASSES[selCls];
    $('selDetail').innerHTML = `<div class="sdh"><b>${C.desc}</b></div><div class="sk2">\n      <span class="key">${TOUCH.on ? STR('ui.select.renderSelect.1') : STR('ui.select.renderSelect.2')}</span><span>${C.atkD}</span>\n      <span class="key">${TOUCH.on ? STR('ui.select.renderSelect.3') : STR('ui.select.renderSelect.4')}</span><span><b>${C.skill}</b> — ${C.skillD} <i>${STR('ui.select.renderSelect.h1', C.skillCd)}</i></span>\n      <span class="key">${selCls === 'priest' ? STR('ui.select.renderSelect.5') : TOUCH.on ? STR('ui.select.renderSelect.6') : 'E'}</span><span><b>${C.awaken}</b> — ${C.awakenD}</span></div>`;
  }

  function openSelect() { mode = 'select'; selCls = CUR; $('ovTitle').classList.remove('on'); buildSelect(); renderSelect(); $('ovSelect').classList.add('on'); }

  function closeSelect() { selMiniStop(); pxTip.hide(); $('ovSelect').classList.remove('on'); mode = 'title'; $('ovTitle').classList.add('on'); }

  function chooseClass(cls) { selMiniStop(); CUR = cls; SAVE.lastCls = cls; persist(); start(); }
