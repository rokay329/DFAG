'use strict';
// 던리스: 잿빛 왕관 원정대 · js/player/gems.js — v5.16 빛의 결정 (빛의 각인 → 결정 · 대장간 결정 박기)
// 빛의 방에서 빛 조각을 「결정」으로 정제하고, 대장간 모루에서 무기에 박는다. 결정은 원정 안에서만 쓰이고 원정이 끝나면 사라진다.
// 효과는 예전 각인 그대로(light2.js): 손에 든 무기에 박힌 결정의 색 · 새김으로 G.lt 를 매번 다시 채운다.
//  · 한 색 1개 이상 → 그 색 성질(격돌 · 메아리 · 되비춤) · 결정마다 새겨진 강화 · 같은 색 3개 → 완성 · 두 색 → 공명(light2 그대로)
const GEMS = (() => {
  const CS = ['r', 'b', 'g'], PRICE = [15, 30, 45, 60];
  const SOCK = { common: 1, rare: 2, unique: 3, legend: 3, rby: 3 };           // 무기 등급별 결정 칸
  const COST = { iron: 2, crystal: 0 };                                         // 결정 박기 재료 (빼기는 무료)
  const CUTS = { // light2 강화 키 (이름 · 설명은 light2 문자열 그대로)
    r: ['r_cap', 'r_chg', 'r_pow', 'r_far', 'r_chain'], b: ['b_cap', 'b_chg', 'b_pow', 'b_foot', 'b_fast'], g: ['g_cap', 'g_chg', 'g_pierce', 'g_split', 'g_sense'] };
  const cutN = (c, k) => STR('player.light2.U.' + c + '.' + CUTS[c].indexOf(k) + '.1'), cutD = (c, k) => STR('player.light2.U.' + c + '.' + CUTS[c].indexOf(k) + '.2');
  const gemN = c => STR('player.gems.n.' + c);
  const upsOf = s => (s.ups = (s.ups || []).filter(k => CUTS[s.c].includes(k))); // v5.17 이름 없는 강화(예전 버그로 생긴 것)는 거름
  const trList = s => [STR('player.light2.T.' + s.c + '.n')].concat(upsOf(s).map(k => cutN(s.c, k))).concat(s.fin ? [STR('player.light2.F.' + s.c + '.n')] : []).join(' · ');
  // v5.17 결정 설명 툴팁: 성질 · 강화 · 완성을 설명까지
  function descHTML(s, it) { const r = (n, d, c) => `<div style='margin-top:5px'><span style='color:${c}'>${n}</span><br><span style='color:#b8b0c4'>${d}</span></div>`, col = HUES[s.c].c;
    let h = r(STR('player.light2.T.' + s.c + '.n'), STR('player.light2.T.' + s.c + '.d'), col);
    for (const k of upsOf(s)) h += r(cutN(s.c, k), cutD(s.c, k), col);
    if (s.fin) h += r(STR('player.light2.F.' + s.c + '.n'), STR('player.light2.F.' + s.c + '.d'), '#e8c070');
    if (it && it.sock) for (const k of ['rb', 'bg', 'gr']) { if (!k.includes(s.c)) continue; const o = k[0] === s.c ? k[1] : k[0]; if (!it.sock.some(x => x && x.c === o)) continue; // v5.17 공명: 같은 무기에 두 색이 함께 있으면 툴팁에만
      h += `<div style='height:1px;background:#3a3444;margin:7px 0 2px'></div><div style='font-family:Galmuri7;font-size:8px;letter-spacing:1px;color:#8a8494'>${STR('player.light2.engTip.h3')}</div>` + r(STR('player.light2.R2.' + k + '.0'), STR('player.light2.R2.' + k + '.1'), '#e8dcc0'); }
    return `<div class="tN">${gemN(s.c)} · ${STR('player.gems.lv', s.lv)}</div><div class="tD" style='width:250px'>${h}</div>`; }
  const tipOn = (b, s, it) => { if (typeof TOUCH !== 'undefined' && TOUCH.on) return; b.addEventListener('mouseenter', () => { pxTip.show(descHTML(s, it), HUES[s.c].c); pxTip.el.classList.add('wide'); pxTip.beside(b); }); b.addEventListener('mouseleave', () => pxTip.hide()); };
  // ---------------------------------------------------------------- 결정 도트 (24칸 + 검은 외곽선 · 왼쪽 위 빛) — 색마다 모양이 다름
  //  분노: 날 선 파편 무리 · 평온: 모서리를 깎은 계단 컷 · 희망: 위로 솟는 물방울 컷 + 밑동의 작은 새싹 결정
  const GEM_ROWS = {"r": [".............k............", "............k2k...........", "............k6k...........", "...........k462k..........", "..........k44622k.........", "..........k44622k.........", ".........k4466222k........", ".....k..k44456222k........", "....k4kk4444562222k.......", "....k4114444562222k.kk....", "....k5411446562222kk32k...", "....k3411444562222k321k...", "....k33414455622233341k...", "....k3341145562223321k....", "....k3344145562223221k....", "....k3334145562233211k....", ".....k334414562232111k....", "......k3341456233211k.....", ".......k34145623211k......", "........k344562221k.......", ".........k4156321k........", "..........k44622k.........", "...........k42kk..........", "............kk............", "..........................", ".........................."], "b": ["..........................", "..........................", "..........................", "......kkkkkkkkkkkkkk......", ".....k44444444444444k.....", "....k4444444444444433k....", "...k446644444444444333k...", "..k44444555555555533333k..", ".k4444455555555554433333k.", ".k3544555555555554443322k.", ".k3334555465333334443222k.", ".k3334444433333333333222k.", ".k3334444333333333333222k.", ".k3334443333333333333222k.", ".k3334443333333333333222k.", ".k3334222333333332223222k.", ".k3311222222222222221122k.", ".k1111122222222222211111k.", "..k11111222222222211111k..", "...k111111111111111111k...", "....k1111111111111111k....", ".....kkkkkkkkkkkkkkkk.....", "..........................", "..........................", "..........................", ".........................."], "g": ["..........................", "............kk............", "...........k46k...........", "...........k56k...........", "..........k4662k..........", ".........k445622k.........", ".........k455632k.........", "........k44656322k........", "........k44556322k........", ".......k4455563322k.......", "......k444555633222k..k...", "......k444555633222k.k4k..", ".....k44455556333222k34k..", ".....k44455556333222341k..", "....k454455556333222241k..", "...k4444533336111322441k..", "...k333333333211111141k...", "...k343333333221111441k...", "....k3333333322211141k....", "....k3333333322221141k....", ".....k33333332222211k.....", "......k333333232222k......", ".......kk33332222kk.......", ".........kkk32kkk.........", "............kk............", ".........................."]};
  const GEM_PAL = {"r": ["#2a040c", "#5a0a18", "#9a1626", "#d8343a", "#ff7058", "#ffb8a0", "#fff4ee"], "b": ["#081430", "#12326e", "#2458b0", "#3f8ee8", "#84c4ff", "#cceaff", "#f8fcff"], "g": ["#08240a", "#165012", "#28861e", "#4cbc30", "#94e46a", "#d6ffbc", "#f8fff2"]};
  const GEM_URL = {};
  function gemURL(c) { if (GEM_URL[c]) return GEM_URL[c]; const R = GEM_ROWS[c], [cv, g] = mkCanvas(R[0].length, R.length);
    R.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.') continue; g.fillStyle = ch === 'k' ? '#0b0a0e' : GEM_PAL[c][+ch]; g.fillRect(x, y, 1, 1); } });
    return (GEM_URL[c] = cv.toDataURL()); }
  const GA_URL = {};
  function gemArtURL(c, lv) { const k = c + lv; if (GA_URL[k]) return GA_URL[k]; const [cv, g] = mkCanvas(GEMART.SIZE, GEMART.SIZE); GEMART.draw(g, c, 0.3, 1, lv); return (GA_URL[k] = cv.toDataURL()); }
  const icon = (c, px, lv) => // v5.17 어디서든 48px(한 칸 2px)로만 — px 인자는 무시
    `<img class="gemPx" src="${gemArtURL(c, lv || 3)}" style="width:48px;height:48px" alt="">`;
  // ---------------------------------------------------------------- 상태 (원정마다 새로)
  const bag = () => (G.gems = G.gems || []);
  // 결정은 색마다 하나 — 주머니에 있거나 어느 무기에 장착되어 있음
  function findGem(c) { for (const s of bag()) if (s && s.c === c) return s; for (const it of SAVE.inv) for (const s of it.sock || []) if (s && s.c === c) return s; return null; }
  const sockOf = it => it && it.slot === 'weapon' ? (SOCK[it.grade] || 1) : 0;
  const socks = it => (it.sock = it.sock || []);
  const held = () => G && eqWeapon(G.cls);
  let SIG = '';
  // 손에 든 무기의 결정 → light2 상태 (색이 새로 생기면 잔탄을 가득, 사라지면 비움)
  function apply() {
    if (!G || !G.lt) return; const it = held(), S = it && it.sock ? it.sock.filter(Boolean) : [], sig = S.map(s => s.c + s.lv + s.ups.join('')).join(',');
    if (sig === SIG) return; SIG = sig; const L = G.lt;
    for (const c of CS) { const gm = S.find(s => s.c === c), was = L[c].lv > 0; L[c].lv = gm ? gm.lv : 0; L[c].up = gm ? upsOf(gm).slice() : []; L[c].fin = !!(gm && gm.fin);
      const cap = Math.min(5, 3 + (L[c].up.includes(c + '_cap') ? 1 : 0)); if (!was && L[c].lv) L.ch[c] = cap; else if (!L[c].lv) L.ch[c] = 0; else L.ch[c] = Math.min(cap, L.ch[c]); }
    const P = G.player; if (P) { if (L.g.lv) { P.hope = Math.min(3, L.ch.g); P.hopeT = time + 99; } else { P.hope = 0; P.hopeT = 0; } }
  }
  const _tick = engTick; engTick = function (dt) { if (G && G.lt) apply(); return _tick.apply(this, arguments); };
  const _rs = engReset; engReset = function () { const r = _rs.apply(this, arguments); if (G) { G.gems = []; } SIG = '#'; for (const it of SAVE.inv) delete it.sock; return r; };
  // ---------------------------------------------------------------- 빛의 방: 정제
  function offer(c) { const gm = findGem(c);
    if (!gm) return { c, kind: 't', lv: 1 };
    if (gm.lv === 2 && !gm.fin) return { c, kind: 'f', lv: 3 };
    const rest = CUTS[c].filter(k => !upsOf(gm).includes(k)); if (!rest.length) return null; return { c, kind: 'u', k: rest[randi(0, rest.length - 1)], lv: gm.lv + 1 }; }
  const price = c => { const gm = findGem(c); return PRICE[Math.min(PRICE.length - 1, gm ? gm.lv : 0)]; };
  const optLine = o => o.kind === 't' ? STR('player.gems.card.1', STR('player.light2.T.' + o.c + '.n'), STR('player.light2.T.' + o.c + '.d'))
    : o.kind === 'f' ? STR('player.gems.card.1', STR('player.light2.F.' + o.c + '.n'), STR('player.light2.F.' + o.c + '.d')) : STR('player.gems.card.1', cutN(o.c, o.k), cutD(o.c, o.k));
  const optTag = o => o.kind === 't' ? STR('player.gems.kind.t') : o.kind === 'f' ? STR('player.gems.kind.f', o.lv) : STR('player.gems.kind.u', o.lv);
  let GA = 0;
  function gemAnim() { const ov = $('ovGem'); if (!ov || !ov.classList.contains('on')) { GA = 0; return; } const t = performance.now() / 1000;
    ov.querySelectorAll('canvas.gemCv').forEach(cv => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); GEMART.draw(g, cv.dataset.c, t, 1, +cv.dataset.lv || 3); }); GA = requestAnimationFrame(gemAnim); }
  SHRINE.open = function () {
    const R = G.dun && G.dun.cur; if (!R || R.type !== 'shrine' || R.shrineUsed) return;
    const sig = CS.map(c => { const g = findGem(c); return g ? g.lv + (g.fin ? 'f' : '') + g.ups.length : '0'; }).join(); // v5.17 가진 결정이 달라졌으면 카드를 다시 뽑음 (Shift+H로 같은 방을 다시 쓸 때 강화 카드가 「정제」로 남던 문제)
    if (!R.gemOpts || R.gemSig !== sig) { R.gemOpts = {}; for (const c of CS) R.gemOpts[c] = offer(c); R.gemSig = sig; } const O = R.gemOpts; mode = 'shrine'; sfx('grogi', 1.4);
    $('gemDesc').textContent = STR('player.gems.open.2'); $('gemClose').innerHTML = `${STR('player.light2.top.h4')}<span class="key kc">ESC</span>`; $('gemClose').onclick = SHRINE.close;
    $('gemCards').innerHTML = CS.map((c, i) => { const o = O[c], H = HUES[c], S = GEMART.SIZE; // v5.17 도트 표준: 결정 그림 24칸 × 2px = 48px (예전 96px은 한 칸 4px)
      if (!o) return `<button class="bmCard pf" data-c="${c}" disabled><div class="bmIc gemIc"><canvas class="gemCv" data-c="${c}" data-lv="4" width="${S}" height="${S}"></canvas></div><b style="color:${H.c}">${gemN(c)}</b><div class="ln q"><i>·</i><span>${STR('player.gems.card.2')}</span></div><div class="pr"><span></span><span class="key">${i + 1}</span></div></button>`;
      const p = price(c), have = G.pal[c] || 0, poor = have < p;
      return `<button class="bmCard pf${poor ? ' poor' : ''}" data-c="${c}"><div class="bmIc gemIc"><canvas class="gemCv" data-c="${c}" data-lv="${o.lv}" width="${S}" height="${S}"></canvas></div><b style="color:${H.c}">${gemN(c)} <small class="gemTag">${optTag(o)}</small></b>`
        + `<div class="ln g"><i>+</i><span>${optLine(o)}</span></div>${o.kind === 't' ? `<div class="ln q"><i>·</i><span>${STR('player.gems.open.4')}</span></div>` : ''}`
        + `<div class="pr"><span class="gemCost"><img src="${hueURL(c)}" alt="">${p} <small>${STR('player.light2.top.h3', have)}</small></span><span class="key">${i + 1}</span></div></button>`; }).join('');
    $('gemCards').querySelectorAll('[data-c]').forEach(bt => bt.addEventListener('click', () => buy(bt.dataset.c)));
    $('ovGem').classList.add('on'); if (!GA) gemAnim();
  };
  { const _cl = SHRINE.close; SHRINE.close = function () { const ov = $('ovGem'); if (ov) ov.classList.remove('on'); return _cl.apply(this, arguments); }; }
  function buy(c) {
    const R = G.dun && G.dun.cur, o = R && R.gemOpts && R.gemOpts[c]; if (!o) { sfx('block'); return; }
    if ((o.kind === 't') !== !findGem(c)) { R.gemOpts = null; SHRINE.open(); return; } // v5.17 오래된 카드로 사지 않게
    const p = price(c); if ((G.pal[c] || 0) < p) { sfx('block'); lootFeed(STR('player.light2.buy.1', HUES[c].n, p - (G.pal[c] || 0)), '#ff9a8a', 2000); return; }
    G.pal[c] -= p; G.engBuy[c] = (G.engBuy[c] || 0) + 1; R.shrineUsed = true; R.shrineT = time; SHRINE.close();
    let gm = findGem(c); if (!gm) { gm = { c, lv: 1, ups: [], fin: false, id: (G.gemId = (G.gemId || 0) + 1) }; bag().push(gm); } else { gm.lv++; if (o.kind === 'f') gm.fin = true; else gm.ups.push(o.k); }
    SIG = '#';
    lootFeed(`<span style="display:block;white-space:normal;width:240px;line-height:1.5">${icon(c, 48, gm.lv)} <b style="color:${HUES[c].c}">${gemN(c)}</b> ${optTag(o)}<br>${optLine(o)}${o.kind === 't' ? `<br><span style="color:#b8b0c4">${STR('player.gems.buy.1')}</span>` : ''}</span>`, HUES[c].c, 6000);
    renderPal(); sfx('heal', 1.1);
    const P = G.player; for (let i = 0; i < 28; i++) { const t = rand(0, TAU), sp = rand(40, 120); G.parts.push({ x: P.x, y: P.y - 20, vx: Math.cos(t) * sp, vy: Math.sin(t) * sp * 0.6 - 20, t: rand(0.4, 0.9), c: pick([HUES[c].c, '#ffffff', '#ffffff']), g: 60 }); }
  }
  // ---------------------------------------------------------------- 대장간: 결정 박기 (모루 강화를 대신함)
  let pickSlot = -1, armSlot = -1, popPk = ''; // v5.17 armSlot: 분리를 한 번 누른 칸 · popPk: 빈 칸 위에 띄울 결정 창
  function sockHTML(it) {
    const n = sockOf(it); if (!n) return `<div class="gemNo">${STR('player.gems.forge.1')}</div>`;
    if (!G) return `<div class="gemNo">${STR('player.gems.forge.2')}</div>`;
    const S = socks(it), B = bag(), cnt = { r: 0, b: 0, g: 0 }; S.forEach(s => s && (cnt[s.c] = s.fin ? 3 : 1));
    const gemNm = s => `<b style="color:${HUES[s.c].c}">${gemN(s.c)}</b> <small class="gemTag">${STR('player.gems.lv', s.lv)}</small>`; // v5.17 성질 · 강화는 마우스를 올리면 설명으로
    const slot0 = i => { const s = S[i]; return s ? `<div class="gemSlot on" data-i="${i}" style="--ec:${HUES[s.c].c}">${icon(s.c, 48, s.lv)}<span>${gemNm(s)}</span><button class="pbtn gemOff${armSlot === i ? ' primary' : ''}">${armSlot === i ? STR('player.gems.forge.11') : STR('player.gems.forge.3')}</button></div>`
      : `<button class="gemSlot${pickSlot === i ? ' pick' : ''}" data-i="${i}"><span class="gemHole"></span><span class="q">${STR('player.gems.forge.4')}</span></button>`; };
    let pk = '';
    if (pickSlot >= 0 && !S[pickSlot]) pk = B.length ? `<div class="gemPick pf"><div class="gemCap">${STR('player.gems.forge.5', COST.iron, SAVE.mats.iron)}</div>${B.map(s => `<button class="gemBag" data-g="${s.id}" style="--ec:${HUES[s.c].c}">${icon(s.c, 48, s.lv)}<span>${gemNm(s)}</span></button>`).join('')}</div>`
      : `<div class="gemPick pf"><div class="gemNo">${STR('player.gems.forge.6')}</div></div>`;
    const slot = slot0; popPk = pk; // v5.17 결정 목록은 고른 빈 칸 위에 따로 띄움 (wire)
    return `<div class="gemBox"><div class="gemCap">${STR('player.gems.forge.7', n)}</div><div class="gemSlots">${Array.from({ length: n }, (_, i) => slot(i)).join('')}</div></div>`;
  }
  function wire(it) {
    const d = $('fgDetail'); pxTip.hide();
    // v5.17 결정 창: 고른 빈 칸 위에 떠 있음 (스크롤 창 밖 · 창 크기 비율로 위치 계산)
    { const old = document.getElementById('gemPop'), od = document.getElementById('gemDim'); if (old) old.remove(); if (od) od.remove(); const sl = pickSlot >= 0 && d.querySelector(`.gemSlot[data-i="${pickSlot}"]:not(.on)`);
      if (sl && popPk) { const host = d.parentNode, w = document.createElement('div'); w.innerHTML = popPk; const pop = w.firstElementChild; pop.id = 'gemPop'; pop.classList.add('gemPop'); const dim = document.createElement('div'); dim.id = 'gemDim'; dim.style.cssText = `left:${d.offsetLeft}px;top:${d.offsetTop}px;width:${d.offsetWidth}px;height:${d.offsetHeight}px`; host.appendChild(dim); host.appendChild(pop);
        const k = host.getBoundingClientRect().width / host.offsetWidth || 1, hr = host.getBoundingClientRect();
        const place = () => { const r = sl.getBoundingClientRect(), x = (r.left - hr.left) / k, top = (r.top - hr.top) / k, bot = (r.bottom - hr.top) / k; pop.style.left = x + 'px'; pop.style.width = (r.width / k) + 'px';
          const h = pop.offsetHeight; pop.style.top = (top - h - 4 >= -40 ? top - h - 4 : bot + 4) + 'px'; };
        place(); d.addEventListener('scroll', place, { passive: true });
        pop.querySelectorAll('.gemBag').forEach(b => { const s = bag().find(x => x.id === +b.dataset.g); if (s) tipOn(b, s); }); } }
    d.querySelectorAll('.gemSlot.on').forEach(b => { const s = socks(it)[+b.dataset.i]; if (s) tipOn(b, s, it); });
    d.querySelectorAll('.gemSlot').forEach(b => b.addEventListener('click', e => { const i = +b.dataset.i, S = socks(it);
      if (S[i]) { if (!e.target.closest('.gemOff')) return; // 결정이 든 칸은 「분리」를 눌러야 함 · 한 번 누르면 확인, 한 번 더 누르면 분리
        if (armSlot !== i) { armSlot = i; forgeMsg = `<span class="ng">${STR('player.gems.forge.12', gemN(S[i].c))}</span>`; sfx('blip'); renderForgeDetail(); return; }
        bag().push(S[i]); S[i] = null; armSlot = -1; SIG = '#'; forgeMsg = `<span class="ok">${STR('player.gems.forge.9')}</span>`; sfx('blip'); pickSlot = -1; }
      else { armSlot = -1; pickSlot = pickSlot === i ? -1 : i; sfx('blip'); } renderForgeDetail(); }));
    const pop = document.getElementById('gemPop'); if (pop) pop.querySelectorAll('.gemBag').forEach(b => b.addEventListener('click', () => { const S = socks(it), B = bag(), j = B.findIndex(s => s.id === +b.dataset.g); if (j < 0 || pickSlot < 0) return;
      if (SAVE.mats.iron < COST.iron) { sfx('block'); forgeMsg = `<span class="ng">${STR('gear.forge.doEnhance.h1')}</span>`; renderForgeDetail(); return; }
      SAVE.mats.iron -= COST.iron; S[pickSlot] = B.splice(j, 1)[0]; SIG = '#'; forgeMsg = `<span class="ok">${STR('player.gems.forge.10', gemN(S[pickSlot].c))}</span>`; pickSlot = -1; sfx('drop');
      persist(); renderForge(); const dd = $('fgDetail'); dd.classList.remove('hitok', 'hitng'); void dd.offsetWidth; dd.classList.add('hitok'); }));
  }
  let lastSel = null;
  { const o = openForge; openForge = function () { pickSlot = armSlot = -1; try { forgeSalvArm = null; } catch (e) { } return o.apply(this, arguments); }; } // v5.17 「분리 확인」 · 「분해 확인」은 창을 닫았다 열면 풀림
  addEventListener('mousedown', e => { if (pickSlot < 0 && armSlot < 0) return; const t = e.target; if (!t.closest || t.closest('#gemPop') || t.closest('.gemSlot')) return; // v5.17 결정 창 · 분리 확인은 다른 곳을 누르면 닫힘
    if (!document.getElementById('ovForge') || !$('ovForge').classList.contains('on')) { pickSlot = armSlot = -1; return; } pickSlot = armSlot = -1; renderForgeDetail(); }, true);
  renderForgeDetail = function () {
    const it = SAVE.inv.find(i => i.id === forgeSel), d = $('fgDetail'); if (forgeSel !== lastSel) { pickSlot = -1; armSlot = -1; lastSel = forgeSel; }
    if (!it) { forgeEqRow(null); d.innerHTML = `<p>${STR('gear.forge.renderForgeDetail.h1', { roll: STR('gear.forge.renderForgeDetail.1'), salv: STR('gear.forge.renderForgeDetail.2') }[$('ovForge').dataset.m] || STR('gear.forge.renderForgeDetail.3'))}</p>`; return; }
    const g = gradeOf(it), sl = slotOf(it), label = PCT_STAT[it.stat] || sl.label, unit = PCT_STAT[it.stat] ? '%' : '', cur = itemVal(it);
    const eq = isEq(forgeCls, it), ok = canEquip(it, forgeCls);
    d.innerHTML = `
      <div class="fgHead" style="--c:${g.c}"><div class="gr">${g.n} · ${slotName(it)}</div><div class="big">${it.name}</div></div>
      <div class="fgStat"><span>${label}</span><b>${cur}${unit}</b></div>
      ${it.opts.map(o => `<div class="fgOpt">${optText(o)}</div>`).join('')}${it.fx ? `<div class="fgOpt fx">★ ${LEGEND_FX[it.fx].d}</div>` : ''}<div class="fgOpt">${itemExtra(it, forgeCls)}</div>
      ${sockHTML(it)}
      <div id="fgMsg">${forgeMsg || ''}</div>`;
    const sv = salvageGain(it), act = `<button class="pbtn${forgeSalvArm === it.id ? ' primary' : ''}" id="fgSalv" ${eq ? 'disabled' : ''}>${forgeSalvArm === it.id ? STR('gear.forge.renderForgeDetail.6') : STR('gear.forge.renderForgeDetail.7')} <small>${eq ? STR('gear.forge.renderForgeDetail.8') : STR('gear.forge.renderForgeDetail.9', sv.iron, sv.crystal ? STR('gear.forge.renderForgeDetail.10', sv.crystal) : '')}</small></button>`;
    forgeEqRow(it, eq, ok, act);
    const rb = $('fgRoll'); if (rb) rb.addEventListener('click', doReroll);
    const sb = $('fgSalv'); if (sb) sb.addEventListener('click', doSalvage);
    wire(it);
    { const m = $('fgMsg'); if (m && m.textContent && (forgeSalvArm === it.id || armSlot >= 0)) m.scrollIntoView({ block: 'nearest' }); } // v5.17 확인 안내가 보이게
  };
  doEnhance = function () { }; // 모루 강화 폐지 (Enter 키도 아무 일 없음)
  // ---------------------------------------------------------------- v5.17 인벤토리: 무기 칸의 작은 결정 · 툴팁의 결정 칸
  const MINI_C = { r: ['#d8343a', '#ff7058'], b: ['#3f8ee8', '#84c4ff'], g: ['#4cbc30', '#94e46a'] }, MINI_URL = {};
  function miniURL(c) { if (MINI_URL[c]) return MINI_URL[c]; const R = ['..k..', '.kAk.', 'kABBk', '.kBk.', '..k..'], [cv, g] = mkCanvas(5, 5); // 5칸 마름모 · 검은 외곽선 · 왼쪽 위 빛
    R.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; g.fillStyle = ch === 'k' ? '#0b0a0e' : ch === 'A' ? MINI_C[c][1] : MINI_C[c][0]; g.fillRect(x, y, 1, 1); })); return (MINI_URL[c] = cv.toDataURL()); }
  function cellHTML(it) { const S = G && it && it.sock ? it.sock.filter(Boolean) : []; if (!S.length) return '';
    return `<span class="gms">${S.map(s => `<img src="${miniURL(s.c)}" alt="">`).join('')}</span>`; }
  function tipHTML(it, on) {
    const n = sockOf(it); if (!n || !G) return ''; const S = socks(it), has = S.some(Boolean);
    const row = i => { const s = S[i]; if (!s) return `<div class="gemTipR q"><span class="gemTipH"></span><span>${STR('player.gems.forge.4')}</span></div>`;
      const tr = trList(s);
      return `<div class="gemTipR">${icon(s.c, 48, s.lv)}<span><b style="color:${HUES[s.c].c}">${gemN(s.c)}</b> <small>${STR('player.gems.lv', s.lv)}</small><br><small>${tr}</small></span></div>`; };
    return `<div class="gemTip"><div class="gemCap">${STR('player.gems.forge.7', n)}</div>${Array.from({ length: n }, (_, i) => row(i)).join('')}${has && !on ? `<div class="gemTipN">${STR('player.gems.inv.1')}</div>` : ''}</div>`;
  }
  // ---------------------------------------------------------------- v5.17 무기를 버리거나 · 분해하거나 · 피의 제단에 바치면 박힌 결정은 주머니로 돌아옴 (결정이 사라지거나 같은 색이 둘 생기지 않게)
  function strip(it) { const S = it && it.sock ? it.sock.filter(Boolean) : []; delete it.sock; if (!S.length || !G) return; bag().push(...S); SIG = '#';
    lootFeed(STR('player.gems.back.1', S.map(s => `<b style="color:${HUES[s.c].c}">${gemN(s.c)}</b>`).join(' · ')), '#e8dcc0', 2600); }
  const gone = it => it && !SAVE.inv.includes(it);
  { const o = dropWeapon; dropWeapon = function (it) { const r = o.apply(this, arguments); if (gone(it)) strip(it); return r; }; }
  { const o = doSalvage; doSalvage = function () { const it = SAVE.inv.find(i => i.id === forgeSel), r = o.apply(this, arguments); if (gone(it)) { strip(it); renderForge(); } return r; }; }
  { const o = useAltar; useAltar = function (a) { const f = a && a.k === 'gear' && typeof altarFodder === 'function' ? altarFodder() : null, r = o.apply(this, arguments); if (gone(f)) strip(f); return r; }; }
  return { SOCK, icon, bag, apply, cellHTML, tipHTML, strip };
})();
