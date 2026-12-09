'use strict';
// 던리스: 잿빛 왕관 원정대 · js/story/legend_lines.js — v4.26 코드 재분류 (옛 world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 06_rooms_decor.js : NPC 말주머니, 전설 무기 독백·시네마틱, 방 꾸미기, 4장 왕도 오브젝트, 맵 분위기, 칸 묶음 최적화, 문 표시, 미니맵·지도·순간이동

  // ================================================================ v1.10 NPC 말주머니 · 가격표
  // 말주머니: 밝은 바탕 + 검은 외곽선 + 아래 꼬리 (2px 칸). 가까이 오면 한 번 인사, 머무는 동안은 9~13초마다 한 줄, 3.2초 보임. 같은 줄 연달아 안 나옴
  const NPC_TALK = {};

  function npcTalk(key, near, lines, greet) {
    const s = NPC_TALK[key] || (NPC_TALK[key] = { line: null, until: 0, next: 0, near: false });
    if (near && !s.near && time >= s.next - 7) { s.line = greet ? pick(greet) : pick(lines); s.until = time + 3.2; s.next = time + rand(9, 13); }
    else if (near && time >= s.next) { let l = pick(lines); if (l === s.line && lines.length > 1) l = pick(lines.filter(x => x !== s.line)); s.line = l; s.until = time + 3.2; s.next = time + rand(9, 13); }
    s.near = near;
    return time < s.until ? s : null;
  }

  const BUBBLES = [], BUB_RECTS = [], BUB_LAST = new Map();
 // BUB_RECTS: 이번 화면에 그린 말주머니 · 키 안내 자리 (화면 좌표) — 그 위에선 마우스 커서를 숨김
  function drawBubble(text, x, y, side = 0) { if (drawBubble.mute) return; BUBBLES.push([__T(text), x, y, side]); }
 // mute: 흑백 연출용으로 앞쪽 물체를 한 번 더 그릴 때는 말주머니를 다시 넣지 않음 (v3.19 말주머니가 두 개씩 뜨던 문제)
  // v3.18 대화 말주머니의 F 안내: 방금 그린 말주머니 오른쪽 위 모서리에, 말주머니 오른쪽 끝을 넘지 않게 (화면 좌표)
  function bubbleKey(text, label, fx, fy) { const b = BUB_LAST.get(__T(text)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bob = Math.floor(time * 2.5) % 2;
    if (!b) drawKeyTag(ctx, fx, fy, 'F', label, { left: true });
    else { ctx.font = '9px Galmuri9'; const lw = Math.round(ctx.measureText(label).width); ctx.font = '8px Galmuri7'; const kw = Math.max(11, Math.round(ctx.measureText('F').width) + 8), tw = 4 + kw + 4 + lw + 6, x0 = Math.round(b.x + b.w - 6);
      if (x0 + tw <= VW - 2) drawKeyTag(ctx, x0, b.y + 8 + bob, 'F', label, { left: true }); // 평소: 말주머니 오른쪽 위 모서리에 걸쳐 바깥으로 (글자를 가리지 않음)
      else drawKeyTag(ctx, b.x + b.w, b.y - 8 + bob, 'F', label, { right: true }); } // 화면 오른쪽 끝이라 나가면: 말주머니 위로 올려 오른쪽 끝에 맞춤
    ctx.restore(); }

  function flushBubbles() {
    BUB_LAST.clear(); drawBubble.mute = false;
    if (G && G.player && !G.player.dead && P_BUBBLE.until > time && P_BUBBLE.text) {
      if (P_BUBBLE.seq) for (const q of P_BUBBLE.seq) if (q.s <= time) P_BUBBLE.text = q.t; drawBubble(P_BUBBLE.text, G.player.x, G.player.y - 38, 0); // v3.19 말주머니는 캐릭터 동작(들림 · 숨쉬기)에 따라 위아래로 흔들리지 않음
    }
    // v3.18 말주머니끼리 겹치면 나중 것을 겹친 말주머니 위로 올려 쌓음 (겹쳐 그려져 깨져 보이지 않게)
    const placed = []; ctx.font = '10px Galmuri9';
    for (const b of BUBBLES) { if (b[3] < 0) continue; const note = b[0].endsWith('♪'), t = (note ? b[0].slice(0, -1) : b[0]).replace(/[{}]/g, ''), w = ((Math.ceil(ctx.measureText(t).width) + (note ? 14 : 0) + 14) & ~1) + 6, h = 30;
      for (let k = 0; k < 6; k++) { const x0 = b[1] - w / 2, y0 = b[2] - h, hit = placed.find(p => x0 < p[0] + p[2] && p[0] < x0 + w && y0 < p[1] + p[3] && p[1] < y0 + h); if (!hit) break; b[2] = hit[1] - 2; }
      placed.push([b[1] - w / 2, b[2] - h, w, h]); }
    for (const b of BUBBLES) paintBubble(b[0], b[1], b[2], b[3]);
    BUBBLES.length = 0;
  }

  // ---------------------------------------------------------------- [1] 전설 무기 독백·말풍선 데이터 및 렌더러
  const SK_TO_FX = {
    sun: 'bulwark', exec: 'execsword',
    fangs2: 'fangs', nine: 'nine',
    ashstar2: 'ashstar', hourglass: 'hourglass',
    dawn: 'dawn', spear: 'spearrain',
    undertaker: 'undertaker', kingrev: 'kingrev',
  };


  const LEGEND_LORE = { // v4.19d 전설 무기 말주머니(줍기 · 보스 대면 · 대관식) 모두 삭제 (사용자 결정) — 이름 · 직업만 남김
    // 1. 기사 (인간 / 대검)
    bulwark: {
      cls: 'knight', name: STR('story.legend_lines.LEGEND_LORE.bulwark.name'), c: '#ffc040',
    },
    execsword: {
      cls: 'knight', name: STR('story.legend_lines.LEGEND_LORE.execsword.name'), c: '#ff7a30',
    },

    // 2. 암살자 (고양이 수인 / 쌍검)
    fangs: {
      cls: 'ranger', name: STR('story.legend_lines.LEGEND_LORE.fangs.name'), c: '#ff5060',
    },
    nine: {
      cls: 'ranger', name: STR('story.legend_lines.LEGEND_LORE.nine.name'), c: '#a890ff',
    },

    // 3. 마법사 (여우 수인 / 지팡이)
    ashstar: {
      cls: 'mage', name: STR('story.legend_lines.LEGEND_LORE.ashstar.name'), c: '#ffb060',
    },
    hourglass: {
      cls: 'mage', name: STR('story.legend_lines.LEGEND_LORE.hourglass.name'), c: '#ffd34d',
    },

    // 4. 사제 (토끼 수인 / 메이스)
    dawn: {
      cls: 'priest', name: STR('story.legend_lines.LEGEND_LORE.dawn.name'), c: '#ffe08a',
    },
    spearrain: {
      cls: 'priest', name: STR('story.legend_lines.LEGEND_LORE.spearrain.name'), c: '#ff9a8a',
    },

    // 5. 거너 (늑대 수인 / 머스킷)
    undertaker: {
      cls: 'gunner', name: STR('story.legend_lines.LEGEND_LORE.undertaker.name'), c: '#7aff9a',
    },
    kingrev: {
      cls: 'gunner', name: STR('story.legend_lines.LEGEND_LORE.kingrev.name'), c: '#ffd34d',
    },
  };


  // 현재 장착 중인 전설 무기의 LEGEND_LORE 키 반환
  function eqLegendKey() {
    if (!G) return null;
    const it = eqWeapon(G.cls);
    if (!it) return null;
    if (it.fx && LEGEND_LORE[it.fx]) return it.fx;
    const sk = wSkill();
    return (sk && SK_TO_FX[sk]) || null;
  }


  // 플레이어 머리 위 도트 말풍선 타이머 상태 (전투 중 단문용)
  const P_BUBBLE = { text: null, until: 0 };

  function sayPlayer(text, dur = 3.8, act) { // v5.07 act: 말주머니 앞 동작(대사 앞 동작 2순위) — 동작이 끝난 뒤 말주머니가 뜸
    if (!text) return; if (act && typeof PACT !== 'undefined' && G && G.player && !G.player.dead) { PACT.play(act, { onEnd: () => sayPlayer(text, dur) }); return; } text = __T(text); /* v4.25 번역문 기준으로 문장 나눔 */
    // v3.20 문장이 둘 이상이면 한 말주머니에 몰지 않고 문장마다 차례로 띄움 (문장당 최소 1.6초) · '|'가 있으면 그 자리에서만 나눔
    const parts = (String(text).includes('|') ? String(text).split('|') : String(text).split(/(?<=[.!?])\s+/)).map(s => s.trim()).filter(Boolean), per = parts.length > 1 ? Math.max(1.6, dur / parts.length) : dur;
    P_BUBBLE.text = parts[0]; P_BUBBLE.seq = parts.length > 1 ? parts.map((t, i) => ({ t, s: time + i * per })) : null;
    P_BUBBLE.until = time + per * parts.length;
  }


  // 시네마틱 암전 스포트라이트 + 레터박스 시스템 (방식 1)
  function setHudDim(on) {
    const ids = ['party', 'phase', 'bkPanel', 'boss', 'skills', 'keyguide', 'lootFeed', 'gearCmp', 'mute', 'banner', 'tutBar'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.style.transition = 'opacity 0.25s ease';
      el.style.opacity = on ? '0' : '';
      el.style.pointerEvents = on ? 'none' : '';
    }
  }


  function ensureCineBox() {
    let el = document.getElementById('cineBox');
    if (el) return el;
    const ui = document.getElementById('ui');
    if (!ui) return null;
    el = document.createElement('div');
    el.id = 'cineBox';
    el.style.cssText = [
      'position:absolute',
      'left:50%',
      'bottom:26px',
      'transform:translateX(-50%)',
      'width:640px',
      'max-width:92%',
      'text-align:center',
      'pointer-events:none',
      'opacity:0',
      'transition:opacity 0.2s ease',
      'z-index:60',
    ].join(';');
    ui.appendChild(el);
    return el;
  }


  function renderCineBox() {
    const c = G && G.cine;
    const el = ensureCineBox();
    if (!el) return;
    if (!c) { el.style.opacity = '0'; el.innerHTML = ''; return; }
    const line = c.lines[c.idx] || '';
    el.innerHTML = `<div style="font:11px Galmuri9;color:#ffffff;line-height:1.55;letter-spacing:0.2px">${line}</div>`;
    el.style.opacity = '1';
  }


  function startCinematic(lines, title, col = '#ffd34d', focus = 'player', onDone = null) {
    if (!G || !lines || !lines.length) return;
    G.cine = {
      lines: lines.slice(),
      idx: 0,
      title,
      col,
      focus,
      t: 0,
      cd: 0.22,
      click: false,
      onDone,
    };
    for (const k in keys) keys[k] = false;
    for (const k in pressed) pressed[k] = false;
    mouse.down = false; mouse.rdown = false;
    setHudDim(true);
    renderCineBox();
  }


  function endCinematic() {
    if (!G || !G.cine) return;
    const cb = G.cine.onDone;
    G.cine = null;
    for (const k in keys) keys[k] = false;
    for (const k in pressed) pressed[k] = false;
    setHudDim(false);
    renderCineBox();
    if (cb) cb();
  }


  function updateCine(rdt) {
    const c = G && G.cine;
    if (!c) return;
    c.t += rdt;
    c.cd = Math.max(0, c.cd - rdt);
    const esc = take('escape');
    const next = take(' ') || take('f') || take('enter') || take('j') || c.click;
    c.click = false;
    if (c.cd > 0) return;
    if (esc) { sfx('blip'); endCinematic(); return; }
    if (next) {
      sfx('blip');
      if (c.idx < c.lines.length - 1) {
        c.idx++;
        c.cd = 0.16;
        renderCineBox();
      } else {
        endCinematic();
      }
    }
  }


  // 2px 도트 격자 기반 4x4 바이어 디더 원형 스포트라이트 (맵 전체 완전 블랙)
  const CINE_B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let CINE_CV = null, CINE_CTX = null, CINE_IM = null;

  function drawCinematic() {
    const c = G && G.cine;
    if (!c) return;
    const k = Math.min(1, c.t / 0.24);
    const cw = VW >> 1, ch = VH >> 1; // 384 x 216 (2px 도트 단위)
    if (!CINE_CV) {
      CINE_CV = document.createElement('canvas');
      CINE_CV.width = cw; CINE_CV.height = ch;
      CINE_CTX = CINE_CV.getContext('2d');
      CINE_IM = CINE_CTX.createImageData(cw, ch);
    }
    const P = G.player;
    const px = (P ? P.x - cam.x : VW / 2) * 0.5;
    const py = (P ? P.y - 14 - cam.y : VH / 2) * 0.5;
    const B = G.boss && !G.boss.dead && c.focus === 'both' ? G.boss : null;
    const bx = B ? (B.x - cam.x) * 0.5 : px;
    const by = B ? (B.y - 24 - cam.y) * 0.5 : py;
    const rP = 34 * k + (1 - k) * 180; // 플레이어 스포트라이트 반경 (2px 셀 기준)
    const rB = 46 * k + (1 - k) * 180; // 보스 스포트라이트 반경
    const feather = 18;
    const d = CINE_IM.data;
    for (let y = 0; y < ch; y++) {
      const y4 = (y & 3) << 2;
      const dyP = y - py, dyB = y - by;
      for (let x = 0; x < cw; x++) {
        const dxP = x - px;
        let light = 1 - (Math.hypot(dxP, dyP) - (rP - feather)) / feather;
        if (B) {
          const dxB = x - bx;
          const lB = 1 - (Math.hypot(dxB, dyB) - (rB - feather)) / feather;
          if (lB > light) light = lB;
        }
        light = light < 0 ? 0 : light > 1 ? 1 : light;
        // 4x4 바이어 디더: 빛이 닿는 원 안쪽은 투명(0), 바깥쪽은 완전 블랙(255)
        const thr = (CINE_B4[y4 | (x & 3)] + 0.5) / 16;
        const a = light > thr ? 0 : Math.round(255 * k);
        const idx = (y * cw + x) << 2;
        d[idx] = 0; d[idx + 1] = 0; d[idx + 2] = 0; d[idx + 3] = a;
      }
    }
    CINE_CTX.putImageData(CINE_IM, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(CINE_CV, 0, 0, VW, VH);
    ctx.restore();
  }


  // (A) 전설 무기 최초 습득 트리거 -> 시네마틱
  function triggerLegendPickup(it) {}
 // v4.19d 전설 무기 말주머니 삭제 (사용자 결정)


  // (B) 4장 잿빛 왕 조우 트리거 -> 시네마틱 (플레이어 + 왕 스포트라이트)
  function triggerAshKingIntro() {}
 // v4.19d 삭제


  // (C) 4장 잿빛 왕 2단계 『대관식』 전환 트리거 -> 전투 중이므로 짧은 말풍선만 유지
  function triggerAshKingCoronation() {}
 // v4.19d 삭제


  // (D) v2.55 처치 직후 무기별 시네마틱 「왕관의 잔향」 폐기 — 엔딩은 무기와 상관없이 하나
  // v2.93 말끝의 ♪는 글꼴에 없어서 2px 칸 도트 음표로 그린다
  const NOTE_G = ['..kkk', '..k.k', '..k..', 'kkk..', 'kkk..'];

  function paintBubble(text, x, y, side) { text = __T(text); /* v4.25 직접 부르는 곳(낮의 도시 등)도 번역문 기준으로 */ // (x, y) = 꼬리 끝. side 0: 몸통이 위, 꼬리 아래로 / side -1: 몸통이 왼쪽, 꼬리 오른쪽으로
    const note = text.endsWith('♪'); if (note) text = text.slice(0, -1);
    ctx.font = '10px Galmuri9'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const plain = text.replace(/[{}]/g, ''), HLF = 'bold 12px Galmuri11', segW = () => text.split(/(\{[^}]*\})/).filter(Boolean).reduce((a_, q) => { if (q[0] === '{') { ctx.font = HLF; const v = ctx.measureText(q.slice(1, -1)).width; ctx.font = '10px Galmuri9'; return a_ + v; } return a_ + ctx.measureText(q).width; }, 0), tw = Math.ceil(plain === text ? ctx.measureText(plain).width : segW()) + (note ? 14 : 0), /* v3.84 {강조}는 한 단계 큰 굵은 글꼴(Galmuri11 Bold) */ w = (tw + 14) & ~1, h = 16, X = Math.round(x) & ~1, Y = Math.round(y) & ~1;
    let bx = side < 0 ? X - 6 - w : (X - (w >> 1)) & ~1; const by = side < 0 ? Y - 8 : Y - h - 6;
    { const m = ctx.getTransform(); // v3.18 화면 밖으로 잘리지 않게 몸통만 안쪽으로 (꼬리는 그대로) · 말주머니 자리를 기록해 마우스 커서를 숨김
      if (side >= 0 && m.a === 1) { const sx = bx + m.e, lo = 4 - sx, hi = VW - 4 - (sx + w); if (lo > 0) bx += (lo + 1) & ~1; else if (hi < 0) bx -= (-hi + 1) & ~1; bx = Math.max(Math.min(bx, X - 6), X + 6 - w); } // 꼬리는 몸통 안쪽에 남게
      BUB_RECTS.push([m.a * (bx - 2) + m.e, m.d * (by - 2) + m.f, m.a * (w + 4), m.d * (h + 10)]); BUB_LAST.set(text, { x: m.a * bx + m.e, y: m.d * by + m.f, w: m.a * w }); }
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(bx + 2, by - 2, w - 4, h + 4); ctx.fillRect(bx, by, w, h); ctx.fillRect(bx - 2, by + 2, w + 4, h - 4); // 외곽선(모서리 깎음)
    ctx.fillStyle = '#f4ead2'; ctx.fillRect(bx + 2, by, w - 4, h); ctx.fillRect(bx, by + 2, w, h - 4);
    ctx.fillStyle = '#d8c8a4'; ctx.fillRect(bx + 2, by + h - 2, w - 4, 2); // 아래 그늘
    if (side < 0) { // 오른쪽 꼬리
      const ty = by + 4; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(bx + w, ty - 2, 2, 8); ctx.fillRect(bx + w + 2, ty, 2, 4); ctx.fillRect(bx + w + 4, ty + 2, 2, 2);
      ctx.fillStyle = '#f4ead2'; ctx.fillRect(bx + w - 2, ty, 4, 4);
    } else {
      const tx = X - 2; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(tx - 2, by + h, 8, 2); ctx.fillRect(tx, by + h + 2, 4, 2); ctx.fillRect(tx + 2, by + h + 4, 2, 2);
      ctx.fillStyle = '#d8c8a4'; ctx.fillRect(tx, by + h, 4, 2); ctx.fillStyle = '#f4ead2'; ctx.fillRect(tx, by + h - 2, 4, 2);
    }
    if (plain === text) { ctx.fillStyle = '#2a1e18'; fillTextW(text, bx + w / 2 - (note ? 7 : 0), by + 12); }
    else { ctx.textAlign = 'left'; let cx = Math.round(bx + w / 2 - (note ? 7 : 0) - segW() / 2); // v3.20 {강조}: 해 · 낮 같은 말은 다른 색 (엠브라즈 말주머니와 같은 색)
      for (const [s_, hl] of text.split(/(\{[^}]*\})/).filter(Boolean).map(q => q[0] === '{' ? [q.slice(1, -1), 1] : [q, 0])) { ctx.font = hl ? HLF : '10px Galmuri9'; ctx.fillStyle = hl ? '#c0601a' : '#2a1e18'; fillTextW(s_, cx, by + 12 + hl); cx += ctx.measureText(s_).width; }
      ctx.font = '10px Galmuri9'; ctx.textAlign = 'center'; }
    if (note) { const nx = (bx + w - 18) & ~1, ny = by + 3; NOTE_G.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'k') ctx.fillRect(nx + i * 2, ny + j * 2, 2, 2); }); }
  }

  function drawPriceTag(price, x, y, ok) { // 동전 + 가격, 어두운 판 (y = 판 위쪽)
    ctx.font = '10px Galmuri9'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const t = String(price), tw = Math.ceil(ctx.measureText(t).width), w = (tw + 20) & ~1, h = 14, bx = (Math.round(x) - (w >> 1)) & ~1, by = Math.round(y) & ~1;
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(bx, by - 2, w, h + 4); ctx.fillRect(bx - 2, by, w + 4, h);
    ctx.fillStyle = ok ? '#2a2018' : '#2a1416'; ctx.fillRect(bx, by, w, h);
    ctx.fillStyle = ok ? '#4a3a26' : '#4a2226'; ctx.fillRect(bx, by, w, 2);
    const cx = bx + 4, cy = by + 3; // 동전 8x8
    ctx.fillStyle = ok ? '#8a5a10' : '#5a4040'; ctx.fillRect(cx + 2, cy, 4, 8); ctx.fillRect(cx, cy + 2, 8, 4);
    ctx.fillStyle = ok ? '#ffd34d' : '#9a7a7a'; ctx.fillRect(cx + 2, cy, 4, 6); ctx.fillRect(cx, cy + 2, 6, 2);
    ctx.fillStyle = ok ? '#fff0b0' : '#c0a8a8'; ctx.fillRect(cx + 2, cy + 2, 2, 2);
    ctx.fillStyle = ok ? '#ffe08a' : '#ff7a6a'; fillTextW(t, bx + 15, by + 11);
  }

  // 상인 「살구」(왕관앵무): 계산대 뒤에 서서 숨 쉬듯 들썩이고, 볏이 흔들리고, 펼친 날개를 이따금 두 번 퍼덕이고, 눈을 깜빡인다
  function drawShopKeeper(R) {
    const x = ((R.keeper ? R.keeper.x : CX) + 2) & ~1, y = ((R.keeper ? R.keeper.y - 4 : CY - 26)) & ~1, bob = Math.floor(time * 1.5) % 2 ? 2 : 0;
    const ph = time % 2.6, wing = ph < 0.6 && Math.floor(ph * 6.67) % 2 === 0, crest = Math.floor(time * 1.4) % 2 === 1, blink = time % 3.7 < 0.15;
    const m = merchantArt(wing, crest, blink);
    ctx.drawImage(m, x - 18, y - m.height + 2 - bob); // 몸통 가운데가 x에 오게 (펼친 날개는 오른쪽으로)
    const P = G.player, sy = npcTalk('merchant', P && Math.hypot(P.x - x, P.y - y) < 120, [STR('story.legend_lines.drawShopKeeper.1'), STR('story.legend_lines.drawShopKeeper.2'), STR('story.legend_lines.drawShopKeeper.3'), STR('story.legend_lines.drawShopKeeper.4'), STR('story.legend_lines.drawShopKeeper.5')], [STR('story.legend_lines.drawShopKeeper.6'), STR('story.legend_lines.drawShopKeeper.7')]);
    if (sy) drawBubble(sy.line, x, y - m.height + 6); // v3.19 몸이 들썩여도 말주머니는 제자리
  }

  function drawShopItem(s) {
    const x = Math.round(s.x) & ~1, y = Math.round(s.y) & ~1, st = srArt('stand', G.stage, SR.stand); // v1.11 천 덮인 진열대
    { const xa = x - st.width / 2 + 4, xb = x + st.width / 2 - 4; if (xb > xa) dshRect(ctx, xa, y + 2, Math.ceil((xb - xa) / 2) * 2, 2, 0.5); }
    ctx.drawImage(st, x - st.width / 2, y - st.height + 4);
    if (s.sold) return;
    const by = (y - st.height + 8 + (Math.floor(time * 2 + x) % 2 ? 0 : -2)) & ~1;
    if (s.k === 'gear') { const g = art('gearbox2', () => gCanvas(GEARBOX, GEARBOX_PAL)), gx = x - g.width / 2, gy = by - g.height + 4; ctx.drawImage(g, gx, gy); const ph = Math.floor(time * 3 + x) % 6; if (ph < 2) { ctx.fillStyle = '#fffbe6'; const sx = gx + (ph ? 26 : 4), sy = gy + (ph ? 14 : 4); ctx.fillRect(sx, sy, 2, 2); ctx.globalAlpha = 0.6; ctx.fillRect(sx - 2, sy, 2, 2); ctx.fillRect(sx + 2, sy, 2, 2); ctx.fillRect(sx, sy - 2, 2, 2); ctx.fillRect(sx, sy + 2, 2, 2); ctx.globalAlpha = 1; } } // v2.38 반짝임
    else if (s.k === 'iron') { const g = art('ironore', () => gCanvas(IRONORE, IRONORE_PAL)); ctx.drawImage(g, x - g.width / 2, by - g.height + 4); }
    else { const L = LOOT[s.k]; drawSprite(L.map, L.pal || 'loot', L.sc, x, by + 4, false); }
    { const pr = hasRelic('twincoin') && G.freeBuy !== G.stage ? Math.ceil(s.price / 2) : s.price; drawPriceTag(pr, x, y + 8, G.gold >= pr); } // v1.10 가격표 · v2.29 쌍둥이 동전 반값 표시
  }

  const PROP_MAPS = {
    goblinStatue: [[".....kkkkkk.....", "....k23aaaak....", ".kkka111111a1kk.", ".k221e111e1123k.", "...kka22211kk...", ".....kka1kk.....", "....k2222223k...", "...ka2322321k...", "..ka.k2323k.ak..", "..k2.k2233k.2k..", "..kk.k3333k.kk..", ".....k3k.k3k....", "....kk3k.k3kk...", "kkkkkkkkkkkkkkkk", "ka1111111111123k", "k23222222222324k", ".kkkkkkkkkkkkkk.", ".k123222222234k.", ".k122223323334k.", "kkkkkkkkkkkkkkkk", "k44444444444444k", "kkkkkkkkkkkkkkkk"], {"k": "#0b0a0e", "a": "#bcb6c4", "1": "#9a94a4", "2": "#706a80", "3": "#4c4758", "4": "#2e2a36", "e": "#1a1820", "M": "#5a8a34", "m": "#34522a"}], // v2.77 고블린 몬스터 도트를 그대로 돌로 깎은 석상 + 돌 받침 (2장 성채)
    armor: [["......krRk......", ".....krrRRk.....", "......kkkk......", ".....k1a13k.....", "....kkk13kkk....", "...k1a111223k...", "..k1a12222223k..", "..k3333333334k..", "..k4444444444k..", "..k1222422223k..", "...kk12k2233k3k.", ".kk1112a22k33kk.", "k1a111ka2k22233k", "k1122k1a23k2233k", ".k12k1aa233k23k.", "..kkaaaa22222k3k", "..k4122232234kk.", "..k4122232334k..", "..k4122232334k..", "...kkkkopkkkk...", "......kopk......", "......kopk......", "......kopk......", ".....kkkkkk.....", "...kkooopppkk...", "..kPPkkkkkkPPk.."], {"k": "#0b0a0e", "a": "#d8d4e0", "1": "#a8a4b4", "2": "#7c7890", "3": "#56526a", "4": "#34303e", "r": "#a8382a", "R": "#6e2018", "o": "#b07c44", "p": "#83592f", "P": "#5c3c20"}], // v2.77 근위기사와 같은 비율의 빈 갑옷 + 나무 받침대 (외곽선 1칸)
    brazier: [["...o..O...", "..oOyoOo..", ".OoyyyoOO.", "kOryyyyrOk", "kGGGGGggdk", ".kgggggdk.", "..kgggdk..", "...kgdk...", "...kgdk...", "..kggddk..", ".kkkkkkkk."], {"k": "#0b0a0e", "G": "#7a7488", "g": "#4e4a5a", "d": "#2e2a36", "o": "#ffd060", "O": "#ff8a2a", "r": "#c03018", "y": "#fff0b0"}],
    candelabra: [[".o...o...o.", ".y...y...y.", "kWk.kWk.kWk", "kWk.kWk.kWk", "kgkkkgkkkgk", ".kgggggggk.", "....kgk....", "....kgk....", "....kgk....", "....kgk....", "....kgk....", "...kgggk...", "..kgggddk..", "..kkkkkkk.."], {"k": "#0b0a0e", "G": "#7a7488", "g": "#4e4a5a", "d": "#2e2a36", "o": "#ffd060", "O": "#ff8a2a", "r": "#c03018", "y": "#fff0b0", "W": "#e8e0c8"}],
    bookshelf: [["WWWWWWWWWWWWWWWWWWWWWW", "BwwwwwwwwwwwwwwwwwxxbB", "BPPPPPPPPPPPPPPPPPxxbB", "BPPPPPPPHhhPPPPPPxVPbB", "BUuVvvNnHhhvVvvPVvVPbB", "BUuVvvNnHhhvVvvvVvVPbB", "BwwwwwwwwwbbbbbbbbbbbB", "BPPPPPPPPPPPPPPPPPPPbB", "BHhhQqUuVvvPPPPPVvPPbB", "BHhhQqUuVvvUuXxxVvVPbB", "BHhhHHUuVvvUuDxDVvHPbB", "BHhhQqUuVvvUuXDxVvVPbB", "BwwwwwwwwwbbbbbbbbbbbB", "BPPPPPPPPPPPPPPPPPPPbB", "BQqPPPPPPVvvPPPPPPPPbB", "BHHvUuVvPVvvQqqPNnnPbB", "BQqvUuVvvVvvQqqvNnnPbB", "BwwwwwwwwwbbbbbbbbbbbB", "BBBBBBBBBBBBBBBBBBBBBB"], {"k": "#0b0a0e", "W": "#c09060", "w": "#9a7048", "b": "#74522f", "B": "#523822", "P": "#3a2614", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "D": "#1a1418", "q": "#7a2430", "Q": "#a83a46", "n": "#2e4e30", "N": "#4a7a4a", "u": "#30346a", "U": "#4e5aa0", "h": "#8a6420", "H": "#c89a40", "v": "#4a2450", "V": "#74407a"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    chairBroken: [[".kwkkkbk.....", ".kWWWWWk.....", ".kwkkkbk.....", ".kwkkkbk.....", ".kwwwwwk.....", ".kwkkkbk.....", ".kwkkkbk.....", "kWWWWWWkkkkk.", "kwwwwwwwwwwwk", ".kwkkkbbbbbbk", ".kbk.kBkkkkk.", ".kbk..kBkkkBk", ".kbk...kkbBBk"], {"k": "#0b0a0e", "W": "#c09060", "w": "#9a7048", "b": "#74522f", "B": "#523822", "P": "#3a2614"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    table: [["...kok........kkkk....", "...kXxk......kGgggk...", "kkkkXxkkkkkkkkGggkkkkk", "WWWWWWWWWWWWWWWWWWWWWW", "wwwwwwwBwwwwwwBwwwwwww", "wwwwwwwBwwwwwwBwwwwwww", "kbbbbbbbbbbbbbbbbbbbbk", "kBBBBBBBBBBBBBBBBBBBBk", ".kbPkkkkkkkkkkkkkkkbPk", ".kbPk.............kbPk", ".kbPk.............kbPk", ".kbPk.............kbPk", ".kbPk.............kbPk"], {"k": "#0b0a0e", "W": "#c09060", "w": "#9a7048", "b": "#74522f", "B": "#523822", "P": "#3a2614", "X": "#ece4d0", "x": "#bcb2a0", "z": "#7a7262", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72", "d": "#3e3a4a", "D": "#26222e", "o": "#ffd060"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    cage: [["....kkkkk....", "...kGgggdk...", "..kkkkkkkkk..", "..kG.g.g.dk..", "..kG.g.g.dk..", "..kG.g.W.dk..", "..kG.gWWdd k.", "..kG.g.W.dk..", "..kGkgkgkdk..", "..kkkkkkkkk.."], {"k": "#0b0a0e", "G": "#7a7488", "g": "#4e4a5a", "d": "#2e2a36", "o": "#ffd060", "O": "#ff8a2a", "r": "#c03018", "y": "#fff0b0", "W": "#d8d0c0"}],
    tapestry: [["kkkkkkkkkkkk", "kbbbbbbbbbbk", "kRRRRRRRRRRk", "kRyyyyyyyyRk", "kRyRRRRRRyRk", "kRyRRYYRRyRk", "kRyRYrrYRyRk", "kRyRRYYRRyRk", "kRyRRYYRRyRk", "kRyRRRRRRyRk", "kRyyyyyyyyRk", "kRRRRRRRRRRk", "kRRRRRRRRRRk", "kRkRkRkRkRkk", "k.k.k.k.k.k."], {"k": "#0b0a0e", "r": "#6a1018", "R": "#9a1c28", "y": "#c9a24a", "Y": "#e8c860", "p": "#3a1a48", "P": "#5a2a6a", "b": "#3a3036"}],
    shieldSwords: [["kW............Wk", ".kW..kkkkkk..Wk.", "..kWkYyyyyykWk..", "...kWRRrrRWyk...", "...kyWRrrWryk...", "...kyRWrWRryk...", "...kyRRWRRryk...", "...kyRWrWRryk...", "....kyRrrRyk....", "...kWkyRRyk.k...", "..kW..kyyk..Wk..", ".kW....kk....Wk.", "kk............kk"], {"k": "#0b0a0e", "W": "#d0ccd8", "G": "#9a94a8", "g": "#66627a", "r": "#8a1c28", "R": "#b82a38", "y": "#c9a24a", "Y": "#e8c860"}],
    portrait: [["kkkkkkkkkkkk", "kYyyyyyyyyYk", "kyddddddddyk", "kydddSSSddyk", "kyddSsssSdyk", "kyddsrssrsyk", "kyddSsssSdyk", "kydddSssSdyk", "kydDDDsDDDyk", "kyDDDDDDDDyk", "kyDDDDDDDDyk", "kYyyyyyyyyYk", "kkkkkkkkkkkk"], {"k": "#0b0a0e", "y": "#a8822e", "Y": "#e0b850", "d": "#1a1620", "D": "#2a2232", "s": "#8a6a5a", "S": "#5a4038", "r": "#ff3040"}],
    chains: [[".kaggk..kaggk.", ".kaggk..kaggk.", "..kak....kak..", ".kaDgk..kaDgk.", ".kGDdk..kGDdk.", "..kgk....kgk..", "..kGk....kGk..", "..kak....kak..", ".kaDgk..kaDgk.", ".kGDdk..kGDdk.", "..kgk....kgk..", "..kGk....kGk..", "..kak....kak..", ".kaDgk..kaDgk.", ".kGDdk..kGDdk.", "..kgk....kgk..", "..kGk....kGk.."], {"k": "#0b0a0e", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72", "d": "#3e3a4a", "D": "#26222e"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    skullNiche: [["...kkkkkk...", "..kllllllk..", ".klDDDDDDlk.", "klDDDDDDDDlk", "klDDkkkkDDlk", "klDkWWWWkDlk", "klDWkWWkWDlk", "klDWWwwWWDlk", "klDkWkWkWDlk", "klllllllllk.", "kkkkkkkkkkk."], {"k": "#0b0a0e", "D": "#100c14", "d": "#2a2632", "W": "#d8d0c0", "w": "#a49c8e", "o": "#ffd060", "y": "#fff0b0", "l": "#4a4554"}],
    signpost: [["..................", ".......kkk........", ".kkkkkkWwbkkkkk...", "kWMMWWWWWWWWWWWk..", "kwwwwwwwwwwwwwwwk.", "kwwBBBBBwwBBBwwwwk", "kwwwwwwwwwwwwwwwk.", "kbbbbbbbbbbbbbbk..", ".kkkkkkWwbkkkkkk..", ".kwwwwwwwwwwwwMMk.", "kbbbbbbbbbbbbbbbk.", "bbbbbBBBBbbBBBBbk.", "kbbbbbbbbbbbbbbbk.", ".kBBBBBBBBBBBBBBk.", "..kkkkkWwbkkkkkk..", ".....kkWwbkkmk....", "....kmkWwbkMk.....", "...kMMmMMmMMmk...."], {"k": "#0b0a0e", "W": "#c09060", "w": "#9a7048", "b": "#74522f", "B": "#523822", "P": "#3a2614", "m": "#3e6a2c", "M": "#6a9a44"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    campfire: [["...kkkkkk...", ".kkGgcCcgkk.", "kGgcCwoCcGdk", "kgcwCOowCcdk", "kgcCcoCcwcdk", ".kkgdccdgkk.", "...kkkkkk..."], {"k": "#0b0a0e", "G": "#9a94a4", "g": "#6a6474", "d": "#3a3644", "c": "#1a1410", "C": "#2a2018", "o": "#ff8a2a", "O": "#ffd060", "w": "#6a4a30"}],
    deerSkull: [["kW.......Wk", ".kW.k.k.Wk.", "..kWWkWWk..", "...kWWWk...", "..kWWWWwk..", "..kWkWkwk..", "...kWWwk...", "...kwWwk...", "....kwk....", "....kk....."], {"k": "#0b0a0e", "W": "#e0d8c8", "w": "#a8a090", "d": "#5a5448"}],
    ruinPillar: [["........k......", ".......k1k.....", "....kkka31k....", "...kamk1341k...", "..kam3a1442k...", "..ka13114221k..", "..ka131142231k.", "..ka131142232k.", "..ka131442232k.", "..ka131432232k.", "..kM131142232k.", "..km131132232k.", "..kam31132232k.", "..km131132232k.", "..ka131132232k.", "..ka131132M32k.", ".k111Mm1111M11k", ".k333333333333k", "k22333333333333", ".kkkkkkkkkkkk33"], {"k": "#0b0a0e", "a": "#bcb6c4", "1": "#9a94a4", "2": "#76708a", "3": "#55506a", "4": "#38344a", "m": "#3e6a2c", "M": "#6a9a44"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
    wheel: [[".....kkkkkkk.....", "...kkGGWWWGGkk...", "..kGWwkkkkkWWGk..", ".kGWkkwk.kkkkWGk.", "kGWk.kwwkbbk.kWGk", "kGWkkkkWPBkkkkWGk", "kgbbbbbWBBwwwwbgk", "kgbkkkkbkbbkkkbgk", ".kgbkkbk.kbkkbgk.", "..kgbbkkkkkbbgk..", ".kmkkggbbbggkkmk.", "kMkMkkkkkkkkkMkMk"], {"k": "#0b0a0e", "W": "#c09060", "w": "#9a7048", "b": "#74522f", "B": "#523822", "P": "#3a2614", "a": "#c4c0d0", "G": "#8e889c", "g": "#615c72", "d": "#3e3a4a", "D": "#26222e", "m": "#3e6a2c", "M": "#6a9a44"}], // v2.79 시설물 정비 C (외곽선 1칸 · 왼쪽 위 빛)
  };
