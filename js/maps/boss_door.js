'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/boss_door.js — v4.26 코드 재분류 (옛 world.js, misc_fx.js, seal_altar.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ================================================================ v1.18 보스 문 봉인 기믹
  // 엘리트를 쓰러뜨리면 「봉인 열쇠」가 떨어진다. 주워서 보스 방 앞 받침 2곳에 바치면(F) 챕터마다 다른 연출로 문이 열린다.
  // 1장 빛바랜 초원: 정령의 불씨 → 화톳대에 초록 불 → 가시덤불이 타서 걷힘
  // 2장 무너진 성채: 기사단 인장 조각 → 문장 받침에 반쪽씩 → 방패가 맞물리면 쇠사슬이 끊기고 창살이 오름
  // 3장 핏빛 엄니 부락: 전사의 엄니 → 해골 토템에 걸면 눈이 붉게 타오름 → 뿔나팔·북소리와 함께 통나무 문이 올라감
  const SEAL = {
    1: { key: STR('maps.boss_door.SEAL.1.key'), unit: STR('maps.boss_door.SEAL.1.unit'), sockN: STR('maps.boss_door.SEAL.1.sockN'), act: STR('maps.boss_door.SEAL.1.act'), need: STR('maps.boss_door.SEAL.1.need'), c: '#c8f070', rgb: '190,240,110',
      intro: STR('maps.boss_door.SEAL.1.intro'), drop: STR('maps.boss_door.SEAL.1.drop'),
      put: STR('maps.boss_door.SEAL.1.put'), open: [STR('maps.boss_door.SEAL.1.open.0'), STR('maps.boss_door.SEAL.1.open.1')] },
    2: { key: STR('maps.boss_door.SEAL.2.key'), unit: STR('maps.boss_door.SEAL.2.unit'), sockN: STR('maps.boss_door.SEAL.2.sockN'), act: STR('maps.boss_door.SEAL.2.act'), need: STR('maps.boss_door.SEAL.2.need'), c: '#ffd070', rgb: '255,205,110',
      intro: STR('maps.boss_door.SEAL.2.intro'), drop: STR('maps.boss_door.SEAL.2.drop'),
      put: STR('maps.boss_door.SEAL.2.put'), put2: STR('maps.boss_door.SEAL.2.put2'), open: [STR('maps.boss_door.SEAL.2.open.0'), STR('maps.boss_door.SEAL.2.open.1')] },
    3: { key: STR('maps.boss_door.SEAL.3.key'), unit: STR('maps.boss_door.SEAL.3.unit'), sockN: STR('maps.boss_door.SEAL.3.sockN'), act: STR('maps.boss_door.SEAL.3.act'), need: STR('maps.boss_door.SEAL.3.need'), c: '#ff8a60', rgb: '255,110,70',
      intro: STR('maps.boss_door.SEAL.3.intro'), drop: STR('maps.boss_door.SEAL.3.drop'),
      put: STR('maps.boss_door.SEAL.3.put'), open: [STR('maps.boss_door.SEAL.3.open.0'), STR('maps.boss_door.SEAL.3.open.1')] },
  };

  SEAL[4] = { key: STR('maps.boss_door.top.1'), unit: STR('maps.boss_door.top.2'), sockN: STR('maps.boss_door.top.3'), act: STR('maps.boss_door.top.4'), need: STR('maps.boss_door.top.5'), c: '#ff8090', rgb: '255,120,140',
    intro: STR('maps.boss_door.top.6'), drop: STR('maps.boss_door.top.7'),
    put: STR('maps.boss_door.top.8'), open: [STR('maps.boss_door.top.9'), STR('maps.boss_door.top.10')] };
 // v2.55 왕관과 상관없이 돌기둥의 홈에 보석을 끼운다
  const SK = () => SEAL[G && G.stage] || SEAL[1];

  const SST = () => G.stage;
 // v2.55 4장은 문 양옆 돌기둥의 보석 홈 (성채 받침 그림을 빌리던 것 대체)
  const sealPlaced = () => (G.dun && G.dun.sock ? G.dun.sock.filter(Boolean).length : 0);

  // v2.51 보스 문 열쇠 패널 (미니맵 아래): 칸 2개 — 빈 칸(못 얻음) · 열쇠(가지고 있음) · 금 테두리(받침에 설치함)
  const SKEY_URL = {};

  function skeyURL() { const st = SST() in SKEY_ART ? SST() : 1; return SKEY_URL[st] || (SKEY_URL[st] = gCanvas(fromRows(SKEY_ART[st][0]), SKEY_PAL[st]).toDataURL()); }

  let bkTop = 160, bkTopAt = 0;

  function updateBossKeys() {
    const el = $('bkPanel'); if (!el) return; const D = G && G.dun, R = D && D.cur;
    const show = !!(D && !D.forge && !D.home && !D.bossOpen && R && R.type !== 'boss' && mode !== 'map' && mode !== 'wmap' && $('phase').style.display !== 'none');
    if (!show) { if (el.style.display !== 'none') el.style.display = 'none'; hudPrev.bk = ''; return; }
    if (!(bkTopAt > performance.now())) { const pe = $('party'); bkTop = pe ? pe.offsetTop + pe.offsetHeight + 6 : 160; bkTopAt = performance.now() + 500; } /* v3.83 패널 위치는 0.5초마다만 잼 (매 프레임 재면 레이아웃을 다시 계산함) */
    const put = sealPlaced(), held = D.keys || 0, top = bkTop, // v2.53 왼쪽 캐릭터·빛 패널 바로 아래
       key = `${G.stage}|${put}|${held}|${top}`;
    if (el.style.display === 'none') el.style.display = '';
    if (key === hudPrev.bk) return; hudPrev.bk = key; el.style.top = top + 'px';
    const u = skeyURL(), K = SK(); el.dataset.name = K.key; el.dataset.tip = STR('maps.boss_door.updateBossKeys.1', K.key);
    const mir = SST() === 2; // 인장 조각은 오른쪽 칸을 뒤집어 좌우 대칭
    el.innerHTML = `<span class="lb">${K.key}</span>` + [0, 1].map(i => { const st = i < put ? 'put' : i < put + held ? 'on' : 'off'; return `<span class="kslot ${st}${mir ? (i === 1 ? ' mir' : ' mirL') : ''}">${st === 'off' ? '' : `<img src="${u}" alt="">`}</span>`; }).join(''); // 못 얻은 칸은 비워 둠
  }

  function sealHud() { const D = G.dun; if (!D || D.forge || D.home) return ''; const K = SK(); return D.bossOpen ? STR('maps.boss_door.sealHud.1') : `${K.unit} ${sealPlaced()}/2${D.keys ? ` (+${D.keys})` : ''}`; }

  // 보스 문 양옆 받침 2곳: 문이 난 벽에 붙여 세운다 (몸이 걸리지 않는 장식 — 바닥 장애물과 별개)
  function sealSocks(R) {
    const D = G.dun; if (!D || D.forge || D.home || !R.doors) return null;
    const d = Object.keys(R.doors).find(k => R.doors[k] != null && D.rooms[R.doors[k]] && D.rooms[R.doors[k]].type === 'boss'); if (!d) return null;
    const p = DOOR[d];
    if (SST() === 2) { const q = d === 'n' ? { x: p.x + 60, y: A.y0 + 26 } : d === 's' ? { x: p.x + 60, y: A.y1 - 8 } : { x: d === 'w' ? A.x0 + 24 : A.x1 - 24, y: p.y + 66 }; return [Object.assign(q, { i: 0, d, dual: true })]; } // v1.21 성채는 받침 하나에 인장 두 조각을 맞춘다
    return [-1, 1].map((s, i) => d === 'n' ? { x: p.x + s * 60, y: A.y0 + 26, i, d } : d === 's' ? { x: p.x + s * 60, y: A.y1 - 8, i, d }
      : { x: d === 'w' ? A.x0 + 24 : A.x1 - 24, y: p.y + s * 50 + 16, i, d });
  }

  const SOCK_H = { 1: 30, 2: 38, 3: 44, 4: 36 };

  // 받침 그림 (2px 칸)
  const SOCK_PAL = {
    1: { k: '#0b0a0e', H: '#9a9488', h: '#6a6474', l: '#4a4554', d: '#2d2935', D: '#1c1922', a: '#2a2622', A: '#4a423a', m: '#4a6a2a', M: '#6a8a3a' },
    2: { k: '#0b0a0e', H: '#8a8496', h: '#5e5868', l: '#423d4c', d: '#2d2935', D: '#1c1922', s: '#7a7488', S: '#141218', G: '#e0b040', g: '#8a6420', R: '#a01828', r: '#6a0c18', W: '#f0e8d0', c: '#3a3442' },
    3: { k: '#0b0806', W: '#e0d6c4', w: '#a49a84', b: '#c8bca0', B: '#8a7e66', t: '#6b4a2a', T: '#3a2416', r: '#a01820', e: '#1a0c08', E: '#ff4020', u: '#f0e6c8', U: '#b8a880', f: '#2e1d12' },
    4: { k: '#0b0a0e', H: '#8a8496', h: '#5e5868', l: '#423d4c', d: '#2d2935', D: '#1c1922', e: '#16131a', E: '#0b0a0e', a: '#9a948c', R: '#c02838', r: '#6a0c18', W: '#ffd0d8' },
  };

  const SOCK_ART = {
    1: ['.kk......kk.', '.kHk....kHk.', 'kHhkkkkkkhHk', 'khaAaaAaaAhk', 'kHhhhhhhhhHk', '.kllllllldk.', '..kldddddk..', '...kkddkk...', '....khdk....', '....kmdk....', '....khdk....', '...kkhdkk...', '..khMmhddk..', '.kHhhhhhddk.', '.kkkkkkkkkk.'],
    2: ['..kkkkkkkk..', '.kssssssssk.', '.ksSSSSSSsk.', '.ksSSSSSSsk.', '.ksSSSSSSsk.', '..ksSSSSsk..', '...ksSSsk...', '....kssk....', '.kkkkkkkkkk.', 'kHhhhhhhhhHk', '.kllllllldk.', '.khlllllldk.', '.khlccccldk.', '.khllllldDk.', '.khllllldDk.', '.khllllldDk.', 'kkhhhhhhhdkk', 'kHhhhhhhhhHk', 'kkkkkkkkkkkk'],
    3: ['.k........k.', 'kWk......kWk', 'kWWk....kWWk', '.kWWkkkkWWk.', '..kbbbbbbk..', '..kbBbbBbk..', '..kbebbebk..', '..kbbbbbbk..', '..kbWbbWbk..', '...kWkkWk...', '....kttk....', '...kttTtk...', '...ktrrTk...', '...kttTtk...', '...ktTTtk...', '...kttTtk...', '...ktrrTk...', '...kttTtk...', '...kttTtk...', '..kkttTtkk..', '.kfttttTTfk.', '.kkkkkkkkkk.'],
    4: ['..kkkkkkkk..', '.kHHaHHHaHk.', 'kHhhhhhhhhHk', 'kkkkkkkkkkkk', '.khhhhhhhdk.', '.khhhkkhhdk.', '.khhkeekhdk.', '.khkeEEekdk.', '.khkeEEekdk.', '.khhkeekhdk.', '.khhhkkhhdk.', '.khhhhhhhdk.', '.khlllllldk.', '.khllllldDk.', '.khllllldDk.', 'kkhhhhhhhdkk', 'kHhhhhhhhhHk', 'kkkkkkkkkkkk'], // v2.55 돌기둥 앞면의 마름모 홈
  };

  function sockArt(st, i, on) {
    const g = fromRows(SOCK_ART[st]);
    if (st === 2 && on) { // 인장 받침 하나: on 비트 1 = 왼쪽 반, 2 = 오른쪽 반 → 둘 다면 온전한 방패
      for (let y = 1; y <= 7; y++) for (let x = 0; x < g[y].length; x++) {
        const c = g[y][x]; if (c !== 's' && c !== 'S') continue;
        if (x <= 5 ? !(on & 1) : !(on & 2)) continue;
        g[y][x] = c === 's' ? 'G' : (x === 5 || x === 6) && y >= 2 && y <= 6 || y === 3 && x >= 3 && x <= 8 ? 'W' : (x + y) % 3 ? 'R' : 'r';
      }
      if (on !== 3) for (let y = 1; y <= 7; y++) { const x = on === 1 ? 5 : 6; if (g[y][x] === 'G' && y > 1) g[y][x] = 'g'; } // 반쪽일 때 금 간 단면
    }
    if (st === 3) {
      if (on) { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) if (g[y][x] === 'e') g[y][x] = 'E';
        // 끈에 매단 엄니 (문 반대쪽으로 늘어뜨림)
        const T = [[9, 10, 'f'], [9, 11, 'k'], [10, 11, 'f'], [10, 12, 'k'], [11, 12, 'k'], [10, 13, 'u'], [11, 13, 'k'], [10, 14, 'u'], [11, 14, 'U'], [12, 14, 'k'], [11, 15, 'u'], [12, 15, 'k'], [11, 16, 'U'], [12, 16, 'k'], [11, 17, 'r'], [12, 17, 'k'], [11, 18, 'k']];
        for (const r of g) if (i === 0) r.unshift('.', '.'); else r.push('.', '.');
        for (const [x, y, c] of T) g[y][i === 0 ? 13 - x : x] = c;
      }
    }
    if (st === 4 && on) { let first = true; for (const r of g) for (let x = 0; x < r.length; x++) { if (r[x] === 'e') r[x] = 'r'; else if (r[x] === 'E') { r[x] = first ? 'W' : 'R'; first = false; } } } // 홈에 박힌 붉은 보석
    return gCanvas(g, SOCK_PAL[st]);
  }

  // 초록 정령불 (칸 단위로 흔들림)
  function spiritFlame(x, y, big) {
    const n = big ? 7 : 5, base = big ? 14 : 8;
    for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2, ph = Math.sin(time * 12 + i * 2.1 + x), h = (base + (ph + 1) * 4 - Math.abs(c) * 3) | 0, fx = (x - n + i * 2) & ~1;
      if (h <= 0) continue;
      ctx.fillStyle = '#2a7a3a'; ctx.fillRect(fx, y - (h & ~1), 2, h & ~1);
      if (Math.abs(c) < n / 2 - 1) { ctx.fillStyle = '#7ad040'; ctx.fillRect(fx, y - ((h * 0.72) & ~1), 2, (h * 0.72) & ~1); }
      if (Math.abs(c) < 1.5) { ctx.fillStyle = '#eaffb8'; ctx.fillRect(fx, y - ((h * 0.4) & ~1), 2, (h * 0.4) & ~1); } }
  }

  function drawSock(s) {
    const D = G.dun, st = SST() in SOCK_ART ? SST() : 1, mask = s.dual ? (D.sock[0] ? 1 : 0) | (D.sock[1] ? 2 : 0) : D.sock[s.i] ? 1 : 0, on = mask > 0, full = s.dual ? mask === 3 : on;
    const spr = art(`sock${st}${s.i}${mask}`, () => sockArt(st, s.i, st === 2 ? mask : on));
    const bx = Math.round(s.x) & ~1, by = Math.round(s.y) & ~1, x = (bx - spr.width / 2) & ~1, y = by - spr.height;
    dshRect(ctx, x + 4, by - 2, spr.width - 8, 4, 0.5);
    ctx.drawImage(spr, x, y);
    const pt = s.putT != null ? time - s.putT : 9;
    if (st === 1 && on) { spiritFlame(bx, y + 6, D.gate || pt < 0.6); if (Math.random() < 0.15) G.parts.push({ x: bx + rand(-4, 4), y: y - 4, vx: rand(-6, 6), vy: -rand(25, 45), t: rand(0.4, 0.8), c: pick(['#c8f070', '#7ad040', '#eaffb8']), g: 0, glow: true }); }
    if (st === 3 && on && Math.floor(time * 8 + s.i * 3) % 3 === 0) { const ex = x + (s.i === 0 ? 4 : 0); ctx.fillStyle = '#ffc080'; ctx.fillRect(ex + 8, y + 12, 2, 2); ctx.fillRect(ex + 14, y + 12, 2, 2); }
    if (st === 3 && on && Math.random() < 0.08) { const ex = x + (s.i === 0 ? 4 : 0); G.parts.push({ x: ex + 8 + rand(0, 6), y: y + 12, vx: rand(-4, 4), vy: -rand(10, 25), t: rand(0.3, 0.6), c: pick(['#ff4020', '#ff8040']), g: 0, glow: true }); }
    if (st === 4 && on && Math.floor(time * 3 + s.i * 1.5) % 4 === 0) { ctx.fillStyle = '#fff0f4'; ctx.fillRect(x + 10, y + 12, 2, 2); } // 보석 반짝임
    if (st === 2 && on && Math.floor(time * 3 + s.i * 1.5) % 4 === 0) { ctx.fillStyle = '#fff6d0'; ctx.fillRect(x + (s.i === 0 ? 8 : 14), y + 4, 2, 2); }
    if (pt < 0.35) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - pt / 0.35; ctx.drawImage(art(`sockW${st}${s.i}`, () => { const c = sockArt(st, s.i, st === 2 ? (s.dual ? 3 : 1) : true), [o, ox] = mkCanvas(c.width, c.height); ox.drawImage(c, 0, 0); ox.globalCompositeOperation = 'source-in'; ox.fillStyle = '#fff'; ox.fillRect(0, 0, c.width, c.height); return o; }), x, y); ctx.restore(); }
    // 열쇠를 들고 있으면 빈 받침 위에서 깜빡이는 화살표
    if (!full && D.keys > 0 && !D.gate && Math.floor(time * 3) % 2 === 0) { const ay = y - 8 + (Math.floor(time * 3) % 4 === 0 ? 2 : 0), K = SK(); ctx.fillStyle = '#000'; ctx.fillRect(bx - 4, ay - 2, 8, 2); ctx.fillRect(bx - 2, ay, 4, 2); ctx.fillStyle = K.c; ctx.fillRect(bx - 4, ay - 4, 8, 2); ctx.fillRect(bx - 2, ay - 2, 4, 2); }
  }

  // 떨어진 봉인 열쇠 (불씨·인장 조각·엄니) + 위로 오르는 빛
  const SKEY_ART = {
    1: [['...k..', '..kyk.', '.kyYk.', '.kYWyk', 'kyWWYk', 'kYWWYk', '.kYYk.', '..kk..'], ['..k...', '.kyk..', '.kYyk.', 'kyWYk.', 'kYWWyk', 'kYWWYk', '.kYYk.', '..kk..']],
    2: [['kkkk...', 'kGGGk..', 'kGRRWk.', 'kGRWWWk', 'kGRRWk.', '.kGRgk.', '..kGgk.', '...kk..']],
    3: [['....kk.', '...kWk.', '..kWWk.', '..kWwk.', '.kWwk..', '.kWwk..', 'kWwk...', 'krrk...', '.kk....']],
    4: [['..kk..', '.kRWk.', 'kRRWRk', 'krRRRk', '.krrk.', '..kk..'], ['..kk..', '.kRRk.', 'kRRRWk', 'krRRRk', '.krrk.', '..kk..']],
  };

  const SKEY_PAL = { 4: { k: '#0b0a0e', R: '#c02838', r: '#6a0c18', W: '#ffd0d8' }, 1: { k: '#0c1406', y: '#5a9a2a', Y: '#a8e050', W: '#f0ffc0' }, 2: { k: '#0b0a0e', G: '#e0b040', g: '#8a6420', R: '#a01828', W: '#f0e8d0' }, 3: { k: '#0b0806', W: '#f0e6c8', w: '#b8a880', r: '#a01820' } };

  function drawSealKey(l, x, y) {
    const st = SST() in SKEY_ART ? SST() : 1, fr = SKEY_ART[st], f = Math.floor(time * 6) % fr.length;
    const spr = art(`skey${st}${f}`, () => gCanvas(fromRows(fr[f]), SKEY_PAL[st])), K = SK();
    const bx = Math.round(x) & ~1, by = Math.round(l.y) & ~1, h = 70 * Math.min(1, l.t * 2), pulse = 0.75 + Math.sin(time * 5) * 0.25;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let yy = 16; yy < h; yy += 2) { const k = yy / h; for (let c = -2; c < 2; c++) { const edge = c === -2 || c === 1; if (!dith((bx >> 1) + c, (by - yy) >> 1, (1 - k) * (edge ? 0.4 : 0.85) * pulse)) continue; ctx.fillStyle = `rgba(${K.rgb},${(edge ? 0.45 : 0.8) * (1 - k * 0.6)})`; ctx.fillRect(bx + c * 2, by - yy, 2, 2); } }
    ctx.restore();
    ctx.drawImage(spr, (bx - spr.width / 2) & ~1, (Math.round(y) & ~1) - spr.height + 2);
  }

  function placeSeal(s) {
    const D = G.dun, K = SK(), idx = s.dual ? D.sock.indexOf(false) : s.i; if (D.keys <= 0 || idx < 0 || D.sock[idx]) return;
    D.keys--; D.sock[idx] = true; s.putT = time;
    const top = s.y - SOCK_H[SST()] + 6, n = sealPlaced();
    G.fx.push({ kind: 'ring', x: s.x, y: top, r: 6, grow: 120, t: 0.4, max: 0.4, c: K.c }); burst(s.x, top, K.c, 14);
    if (SST() === 1) { sfx('fireball'); sfx('ready'); }
    else if (SST() === 2) { sfx('block'); sfx('heavy'); debris(s.x, top, 6); }
    else if (SST() === 4) { sfx('coin'); sfx('block', 1.3); for (let i = 0; i < 8; i++) G.parts.push({ x: s.x + rand(-4, 4), y: top + 14, vx: rand(-20, 20), vy: -rand(20, 50), t: rand(0.3, 0.6), c: pick(['#ff8090', '#ffd0d8', '#c02838']), g: 0, glow: true }); }
    else { sfx('hit'); sfx('growl', 0.7); for (let i = 0; i < 6; i++) G.parts.push({ x: s.x + rand(-4, 4), y: top + 10, vx: rand(-10, 10), vy: rand(10, 40), t: rand(0.3, 0.6), c: '#a01820', g: 200 }); }
    if (n >= 2) D.gate = { t: 0, fired: {} }; // v4.15 바칠 때 · 문이 열릴 때 배너 없음 (컷신으로 보여 줌)
  }

  // 문이 열리는 동안 봉쇄 그림의 남은 비율 (1 → 0)
  function gateK() { const g = G.dun && G.dun.gate; return g ? clamp(1 - (g.t - 0.8) / 1.0, 0, 1) : 1; }

  function updateGate(dt) {
    const D = G.dun, g = D && D.gate; if (!g) return;
    g.t += dt; const R = D.cur, S = R && R.socks, st = SST(), once = (k, at, fn) => { if (g.t >= at && !g.fired[k]) { g.fired[k] = 1; fn(); } };
    if (S) {
      const d = S[0].d, q = doorIn(d, 2), along = d === 'n' || d === 's' ? [1, 0] : [0, 1];
      const onDoor = (c, vy = -30) => { const o = rand(-22, 22); G.parts.push({ x: q.x + along[0] * o + rand(-4, 4), y: q.y + along[1] * o - rand(0, 10), vx: rand(-10, 10), vy: vy * rand(0.6, 1.3), t: rand(0.4, 0.8), c, g: vy > 0 ? 300 : 0, glow: vy < 0 }); };
      if (st === 1) { // 화톳대에서 덤불로 초록 불길이 번진다
        if (g.t < 0.8) for (const s of S) if (Math.random() < 0.6) { const k = g.t / 0.8, sx = s.x + (q.x - s.x) * k, sy = s.y - 24 + (q.y - s.y + 24) * k; G.parts.push({ x: sx + rand(-3, 3), y: sy + rand(-3, 3), vx: 0, vy: -20, t: 0.35, c: pick(['#c8f070', '#7ad040']), g: 0, glow: true }); }
        if (g.t > 0.6 && g.t < 1.9) for (let i = 0; i < 3; i++) onDoor(pick(['#c8f070', '#7ad040', '#ffb040', '#ff7020', '#eaffb8']), -50);
        once('ign', 0.7, () => { sfx('fireball'); sfx('blast', 1.4); });
      } else if (st === 2) { // 쇠사슬이 끊기고 창살이 오른다
        once('c1', 0.2, () => { sfx('block', 0.8); onDoor('#a49cb0', 40); }); once('c2', 0.45, () => { sfx('block', 0.7); }); once('c3', 0.7, () => { sfx('heavy'); sfx('crunch'); for (let i = 0; i < 10; i++) onDoor(pick(['#7a7488', '#a49cb0', '#ffe0a0']), 60); });
        if (g.t > 0.8 && g.t < 1.8 && Math.random() < 0.5) onDoor('#4a4656', 30);
      } else if (st === 4) { // 두 홈의 보석에서 붉은 빛이 문으로 흘러 들어가고, 무거운 문이 열린다
        if (g.t < 0.8) for (const s of S) if (Math.random() < 0.6) { const k = g.t / 0.8, sx = s.x + (q.x - s.x) * k, sy = s.y - 22 + (q.y - s.y + 22) * k; G.parts.push({ x: sx + rand(-3, 3), y: sy + rand(-3, 3), vx: 0, vy: -10, t: 0.35, c: pick(['#ff8090', '#c02838']), g: 0, glow: true }); }
        once('h1', 0.1, () => sfx('coin', 0.7)); once('h2', 0.8, () => { sfx('heavy'); sfx('crunch'); });
        if (g.t > 0.8 && g.t < 1.8 && Math.random() < 0.5) onDoor('#8a8496', 30);
      } else { // 뿔나팔 · 북 세 번 · 통나무 문이 끌려 올라간다
        once('horn', 0.05, () => sfx('roar', 0.8)); once('b1', 0.6, () => sfx('beat')); once('b2', 0.9, () => sfx('beat')); once('b3', 1.2, () => { sfx('beat'); sfx('heavy'); });
        if (g.t > 0.8 && g.t < 1.8 && Math.random() < 0.5) dust(q.x + rand(-16, 16), q.y, 2);
      }
    }
    if (g.t >= 2) { D.gate = null; D.bossOpen = true; sfx('grogi'); flashT = 0.08; flashColor = st === 1 ? '#d0ffa0' : st === 2 ? '#fff0c0' : '#ffb090'; if (S) { const q = doorIn(S[0].d, 6); dust(q.x, q.y, 14); } }
  }

  // 금 간 벽: 성채는 벽면의 갈라짐, 초원은 숲길을 막은 바위 더미 (맞을수록 금이 늘어난다)
  function drawCrack(R, d) {
    const c = crackPoint(R), stage = 3 - Math.max(0, R.crack.hp);
    const spr = art(`crack${G.stage}${d}${stage}`, () => withSeed(77 + stage, () => {
      if (G.stage === 1) {
        const [cv, cx] = mkCanvas(60, 40);
        stamp(cx, DECO_MAPS.rockBig, DECO, 2, 10, 2); stamp(cx, DECO_MAPS.rockBig, DECO, 26, 12, 2, true); stamp(cx, DECO_MAPS.rockA, DECO, 18, 0, 2);
        const g = mkGrid(30, 20); let x = 14, y = 4; for (let i = 0; i < 6 + stage * 4; i++) { g[y][x] = 'k'; x = clamp(x + randi(-1, 1), 2, 27); y = clamp(y + (Math.random() < 0.6 ? 1 : 0), 2, 18); }
        gPaint(cx, g, { k: '#121214' }, 0, 0);
        return cv;
      }
      const g = mkGrid(22, 18);
      for (let s = 0; s < 3 + stage * 2; s++) { let x = 11 + randi(-2, 2), y = 8 + randi(-2, 2); for (let i = 0; i < 4 + stage * 2; i++) { g[y][x] = 'K'; if (Math.random() < 0.4 && g[y][x + 1] === '.') g[y][x + 1] = 'D'; x = clamp(x + randi(-1, 1), 0, 21); y = clamp(y + randi(-1, 1), 0, 17); } }
      for (let i = 0; i < 3 + stage * 2; i++) { const x = randi(5, 16), y = randi(14, 17); g[y][x] = pick(['l', 'd', 'h']); }
      return gCanvas(g, G.stage === 3 ? WOODPAL : STONE);
    }));
    let x = c.x - spr.width / 2, y = d === 'n' ? c.y - spr.height + 4 : c.y - spr.height / 2;
    if (G.stage === 1 && d === 'w') x = c.x - spr.width + 16; if (G.stage === 1 && d === 'e') x = c.x - 16;
    ctx.drawImage(spr, Math.round(x) & ~1, Math.round(y) & ~1);
  }

  function drawChest(c) {
    const sec = c.kind === 'secret', boss = c.kind === 'boss', key = (c.opened ? 'chO' : 'chC') + (sec ? 's' : boss ? 'b' : '');
    const spr = art(key, () => gCanvas(c.opened ? CHEST_O : CHEST_C, sec ? CHEST_PAL_S : boss ? CHEST_PAL_B : CHEST_PAL));
    if (boss && !c.opened && !c.fall) { const bx = Math.round(c.x) & ~1, by = Math.round(c.y) & ~1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; // 바닥 금빛 고리 + 위로 오르는 불티
      for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + time * 0.6; ctx.fillStyle = `rgba(255,${190 + (i % 2) * 40},90,${0.55 + 0.3 * Math.sin(time * 4 + i)})`; ctx.fillRect(Math.round(bx + Math.cos(a) * 20) & ~1, Math.round(by + 2 + Math.sin(a) * 7) & ~1, 2, 2); }
      for (let i = 0; i < 5; i++) { const k = (time * 0.7 + i / 5) % 1; ctx.fillStyle = `rgba(255,210,110,${0.8 * (1 - k)})`; ctx.fillRect(Math.round(bx - 12 + i * 6 + Math.sin(time * 3 + i) * 2) & ~1, Math.round(by - 14 - k * 40) & ~1, 2, 2); }
      ctx.restore(); }
    const bob = !c.opened && Math.floor(time * 2) % 2 ? 2 : 0, x = Math.round(c.x - spr.width / 2) & ~1, y = Math.round(c.y - spr.height + 2 - (c.lift || 0)) & ~1;
    { const xa = x + 2, xb = x + spr.width - 2; if (xb > xa) dshRect(ctx, xa, y + spr.height + (c.kind === 'boss' ? c.lift || 0 : 0), Math.ceil((xb - xa) / 2) * 2, 2, 0.5); } // 떨어지는 보스 상자는 그림자가 바닥에 남는다
    ctx.drawImage(spr, x, y - bob);
    if (!c.opened && Math.floor(time * 6) % 7 === 0) { ctx.fillStyle = sec ? '#f0e0ff' : '#fff0b0'; ctx.fillRect((x + 6 + Math.floor(time * 6) % 14 * 1) & ~1, y + 4 - bob, 2, 2); }
  }


'use strict';

// 잿빛 왕관 원정대 — 78_keyfx.js : v3.82 중요 아이템 강조 — 장마다의 봉인 해제 아이템(정령의 불씨 · 기사단 인장 조각 · 전사의 엄니 · 붉은 보석)과 왕관 조각이 바닥에서 더 눈에 띄게
//  · 바닥: 아이템 색의 디더 원판 + 바깥으로 퍼지는 고리 두 겹 (번갈아)
//  · 위: 아이템 색 빛기둥 (왕관 조각에도 같은 기둥) · 머리 위에서 통통 튀는 아래 화살표 · 둘레를 도는 반짝임 네 개
//  · 빛: 주변을 더 넓게 밝힘 · TAB 지도의 작은 아이콘에는 쓰지 않음 (바닥에 놓인 것만)
//  · v3.82c 본체 크기는 원래대로 되돌림 (아래 두 배 그리기 함수는 남겨 둠) · 예전: 칸 단위 Scale2x(대각선을 계단 대신 매끈하게 잇는 도트 확대)로 키워 2px 칸 규칙을 지킴 · v3.82b 외곽선은 두꺼워지지 않게 한 칸 그대로
const KEYFX = (() => {
  const sn = v => Math.round(v / 2) * 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const on = (x, y, lv) => lv * 16 > BAY[((y >> 1) & 3) * 4 + ((x >> 1) & 3)];
  // 바닥 원판 + 퍼지는 고리
  function under(x, y, rgb) { const bx = sn(x), by = sn(y);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.75 + 0.25 * Math.sin(time * 4);
    for (let yy = -6; yy <= 6; yy += 2) for (let xx = -16; xx <= 16; xx += 2) { const d = (xx / 16) ** 2 + (yy / 6) ** 2; if (d > 1 || !on(bx + xx, by + yy, (1 - d) * 0.9 * pulse)) continue; ctx.fillStyle = `rgba(${rgb},0.45)`; ctx.fillRect(bx + xx, by + yy, 2, 2); }
    for (const off of [0, 0.5]) { const ph = (time * 0.9 + off) % 1, rx = 8 + ph * 26, ry = rx * 0.42, n = Math.max(12, Math.round(rx * 1.6)), a = 0.85 * (1 - ph);
      ctx.fillStyle = `rgba(${rgb},${a})`; const seen = new Set();
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, px = sn(bx + Math.cos(t) * rx), py = sn(by + Math.sin(t) * ry), k = px * 4096 + py; if (seen.has(k)) continue; seen.add(k); ctx.fillRect(px, py, 2, 2); } }
    ctx.restore(); }
  // 빛기둥 (아래에서 위로 옅어짐)
  function pillar(x, y, rgb, h = 92) { const bx = sn(x), by = sn(y), pulse = 0.75 + Math.sin(time * 5) * 0.25;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let yy = 14; yy < h; yy += 2) { const k = yy / h; for (let c = -3; c < 3; c++) { const edge = c === -3 || c === 2; if (!on(bx + c * 2, by - yy, (1 - k) * (edge ? 0.35 : 0.85) * pulse)) continue; ctx.fillStyle = `rgba(${rgb},${(edge ? 0.4 : 0.75) * (1 - k * 0.6)})`; ctx.fillRect(bx + c * 2, by - yy, 2, 2); }
      if ((yy >> 1) % 4 === 0) { ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - k)})`; ctx.fillRect(bx - 1, by - yy, 2, 2); } }
    ctx.restore(); }
  // 머리 위 화살표 (아래를 가리킴 · 통통 튐) + 둘레 반짝임
  const ARROW = ['kkkkkkk', 'kWCCCCk', '.kCCCk.', '..kCk..', '...k...'];
  function over(x, top, col, hi) { const bx = sn(x), b = [0, -2, -4, -2][Math.floor(time * 6) % 4], Y = sn(top) - 14 + b, X = bx - 6;
    for (let j = 0; j < ARROW.length; j++) for (let i = 0; i < 7; i++) { const c = ARROW[j][i]; if (c === '.') continue; ctx.fillStyle = c === 'k' ? '#0b0a0e' : c === 'W' ? '#ffffff' : col; ctx.fillRect(X + i * 2, Y + j * 2, 2, 2); }
    for (let i = 0; i < 4; i++) { const a = time * 1.8 + i * Math.PI / 2, r = 14, sx = sn(x + Math.cos(a) * r), sy = sn(top + 8 + Math.sin(a) * r * 0.55), ph = (time * 2 + i * 0.25) % 1;
      ctx.fillStyle = ph < 0.2 ? '#ffffff' : hi; ctx.fillRect(sx, sy, 2, 2); if (ph < 0.3) { ctx.fillStyle = col; ctx.fillRect(sx - 2, sy, 2, 2); ctx.fillRect(sx + 2, sy, 2, 2); ctx.fillRect(sx, sy - 2, 2, 2); ctx.fillRect(sx, sy + 2, 2, 2); } } }
  // 칸 그림 두 배 (Scale2x): g = 칸 2차원 배열(문자 또는 색), '.' = 빈 칸
  function scale2x(g) { const H = g.length, W = g[0].length, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '.' : g[y][x], o = [];
    for (let y = 0; y < H; y++) { const r0 = [], r1 = [];
      for (let x = 0; x < W; x++) { const B = at(x, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), Hh = at(x, y + 1);
        r0.push(D === B && B !== F && D !== Hh ? D : E, B === F && B !== D && F !== Hh ? F : E); r1.push(D === Hh && D !== B && Hh !== F ? D : E, Hh === F && D !== Hh && B !== F ? F : E); }
      o.push(r0, r1); }
    return o; }
  // 외곽선은 한 칸 그대로: 바깥 외곽선(빈 칸과 맞닿은 K)을 떼고 → 안쪽만 Scale2x → 한 칸 외곽선을 다시 두름 (게임의 gOutline과 같은 4방향)
  function big2(g, K) { const H = g.length, W = g[0].length, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '.' : g[y][x];
    const core = g.map((r, y) => r.map((c, x) => c === K && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === '.') ? '.' : c));
    const s2 = scale2x(core), H2 = s2.length + 2, W2 = s2[0].length + 2, o = Array.from({ length: H2 }, (_, y) => Array.from({ length: W2 }, (_, x) => (s2[y - 1] && s2[y - 1][x - 1]) || '.'));
    const filled = (x, y) => x >= 0 && y >= 0 && x < W2 && y < H2 && o[y][x] !== '.' && o[y][x] !== '@';
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (o[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => filled(x + dx, y + dy))) o[y][x] = '@';
    return o.map(r => r.map(c => c === '@' ? K : c)); }
  function gridCanvas(g, col) { const [c, cx] = mkCanvas(g[0].length * 2, g.length * 2); for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) { const v = g[y][x]; if (v === '.') continue; cx.fillStyle = col ? col[v] : v; cx.fillRect(x * 2, y * 2, 2, 2); } return c; }
  const BIG = {};
  function bigKey(st, f) { const k = st + ':' + f; return BIG[k] || (BIG[k] = gridCanvas(big2(fromRows(SKEY_ART[st][f]), 'k'), SKEY_PAL[st])); }
  function smallKey(st, f) { const k = 'n' + st + ':' + f; return BIG[k] || (BIG[k] = gCanvas(fromRows(SKEY_ART[st][f]), SKEY_PAL[st])); }
  // 봉인 해제 아이템 (바닥) — 본체 두 배 · 빛기둥 · 바닥 고리 · 화살표
  function sealKey(l, x, y) { const K = SEAL[G.stage] || SEAL[1], st = G.stage in SKEY_ART ? G.stage : 1, fr = SKEY_ART[st], f = Math.floor(time * 6) % fr.length, spr = smallKey(st, f); // v3.82c 크기는 원래대로 (사용자 결정) — 효과만 유지
    under(l.x, l.y, K.rgb); pillar(l.x, l.y, K.rgb, 110 * Math.min(1, (l.t || 1) * 2));
    const top = (Math.round(y) & ~1) - spr.height + 2; ctx.drawImage(spr, (Math.round(l.x) - spr.width / 2) & ~1, top);
    over(l.x, top - 2, K.c, '#ffffff'); }
  // 왕관 조각 두 배 (+ 2장 맹세 띠) — 조각 그림(1px = 1칸)을 칸 배열로 읽어 띠를 얹고 Scale2x
  function bigShard(gi, band) { const k = 's' + gi + (band ? 'b' : ''); if (BIG[k]) return BIG[k];
    const C = CA.crownArt(), src = C.pieces[gi], w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data, pc = C.pc[gi];
    const g = []; for (let y = 0; y < h + 6; y++) { const r = []; for (let x = 0; x < w; x++) { if (y >= h) { r.push('.'); continue; } const i = (y * w + x) * 4; r.push(d[i + 3] > 0 ? '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('') : '.'); } g.push(r); }
    if (band) { const cx = Math.round(pc[0]), cy = Math.round(pc[1]) + 2, put = (x, y, c) => { if (y >= 0 && y < g.length && x >= 0 && x < w) g[y][x] = c; };
      put(cx - 3, cy, '#0b0a0e'); for (let i = -2; i <= 0; i++) put(cx + i, cy, '#dcc89e'); put(cx + 1, cy, '#f2e8cc'); put(cx + 2, cy, '#0b0a0e');
      put(cx + 2, cy + 1, '#dcc89e'); put(cx + 3, cy + 1, '#0b0a0e'); put(cx + 2, cy + 2, '#b02c24'); put(cx + 3, cy + 2, '#0b0a0e'); put(cx + 2, cy + 3, '#0b0a0e'); }
    const cv = gridCanvas(big2(g, '#0b0a0e')); return (BIG[k] = { cv, pcx: pc[0] * 4 + 2, pcy: pc[1] * 4 + 2 }); } // 외곽선 한 칸을 다시 두르며 1칸(2px)씩 커짐
  function drawBigShard(gi, band, cx, cy) { const b = bigShard(gi, band); ctx.drawImage(b.cv, (Math.round(cx - b.pcx)) & ~1, (Math.round(cy - b.pcy)) & ~1); }
  { const o = gearLights; gearLights = function (lights) { o.apply(this, arguments);
      try { if (G && G.loot) { const K = SEAL[G.stage] || SEAL[1]; for (const l of G.loot) if (l.type === 'sealkey' && l.life > 0) lights.push({ x: l.x, y: l.y - 10, r: 72, a: 0.8, c: K.rgb, ca: 0.3 }); } } catch (e) { console.error(e); } }; }
  return { under, pillar, over, sealKey, drawBigShard, scale2x };
})();

;
'use strict';

// v4.15 봉인 제단 방 (보스 방 앞방): 1장 돌바닥 불그릇 · 2장 기사 석상 · 3장 엄니 화로 · 4장 걸어가면 열리는 성문 — 키아이템을 바치면 문이 열릴 때까지 컷신
const ALTAR = (() => {
  const K2 = {"pal": {"1": "#dcd8e2", "2": "#c4bfcc", "3": "#a29dad", "4": "#837e8f", "5": "#666172", "6": "#4c4858", "k": "#0b0a0e", "T": "#8d8898", "t": "#6f6a7c", "M": "#5a5568", "F": "#4a4656", "D": "#36323f", "B": "#4a4656", "Y": "#c9a24a", "y": "#8a6a2a", "0": "#f0edf4", "7": "#363341", "S": "#1c1a22", "G": "#e0b040", "g": "#8a6420", "R": "#a01828", "r": "#6a0c18", "W": "#f0e8d0", "E": "#ff4030"}, "m": [["..........k3k.............", "........kk233kk...........", ".......k11000234k.........", "......k1000000234k........", "......k2100000345k........", "......k3766666675k........", "......k3311111345k........", "......k4322222456kkkkkkkkk", "...k...kk433345kkk3333333k", "..k1k.k22k4445k2kk3SSSSS5k", ".kk2kk1233k3445k333SSSSS5k", ".k3223334k123345k43SSSSS5k", "..kk4kk34k766667kk3SSSSS5k", "...k5k.kk4456666kkk3SSS5k.", "...k5k...k56k66k...k3S5k..", "...k6k...k66kk66k...k5k...", "....k.....kk..kkk....k....", "...kkkkkkkkkkkkkkkkkkkk...", "..k0111111111111111112k...", "..kTTTTTTTTTTTTTTTTTTTMk..", "..kkDDDDDDDDDDDDDDDDDDkk..", "....kMDMDMDMDMDMDMDMD6k...", "....k3tttttttttttttt6k....", "....k3MMMMMMMMMMMMMM6k....", "....k3MDDDDDDDDDDDDM6k....", "....k3MD2t2FYYYYF2tT6k....", "....k3MD2FFFyyyyFFFT6k....", "....k3MD2tFFFFFFFFtT6k....", "....k3MTTTTTTTTTTTTT6k....", "....k3MMMMM5MMMMMMMM6k....", "....k3MMMMMM5MMMMMMM6k....", "...kkDDDDDDDDDDDDDDDDkk...", "..k01111111111111111112k..", ".kTTTTTTTTTTTTTTTTTTTTTTk.", ".ktttttttttttttttttttttMk.", ".kDDDDDDDDDDDDDDDDDDDDDDk.", ".kkkkkkkkkkkkkkkkkkkkkkkk."], ["..........k3k.............", "........kk233kk...........", ".......k11000234k.........", "......k1000000234k........", "......k2100000345k........", "......k3766666675k........", "......k3311111345k........", "......k4322222456kkkkkkkkk", "...k...kk433345kkkGGG3333k", "..k1k.k22k4445k2kkGRRgSS5k", ".kk2kk1233k3445k33GWWgSS5k", ".k3223334k123345k4GrRgSS5k", "..kk4kk34k766667kkGRRgSS5k", "...k5k.kk4456666kkkGrgS5k.", "...k5k...k56k66k...kGg5k..", "...k6k...k66kk66k...k5k...", "....k.....kk..kkk....k....", "...kkkkkkkkkkkkkkkkkkkk...", "..k0111111111111111112k...", "..kTTTTTTTTTTTTTTTTTTTMk..", "..kkDDDDDDDDDDDDDDDDDDkk..", "....kMDMDMDMDMDMDMDMD6k...", "....k3tttttttttttttt6k....", "....k3MMMMMMMMMMMMMM6k....", "....k3MDDDDDDDDDDDDM6k....", "....k3MD2t2FYYYYF2tT6k....", "....k3MD2FFFyyyyFFFT6k....", "....k3MD2tFFFFFFFFtT6k....", "....k3MTTTTTTTTTTTTT6k....", "....k3MMMMM5MMMMMMMM6k....", "....k3MMMMMM5MMMMMMM6k....", "...kkDDDDDDDDDDDDDDDDkk...", "..k01111111111111111112k..", ".kTTTTTTTTTTTTTTTTTTTTTTk.", ".ktttttttttttttttttttttMk.", ".kDDDDDDDDDDDDDDDDDDDDDDk.", ".kkkkkkkkkkkkkkkkkkkkkkkk."], ["..........k3k.............", "........kk233kk...........", ".......k11000234k.........", "......k1000000234k........", "......k2100000345k........", "......k3766666675k........", "......k3311111345k........", "......k4322222456kkkkkkkkk", "...k...kk433345kkk3333gggk", "..k1k.k22k4445k2kk3SSgRRgk", ".kk2kk1233k3445k333SSgWWgk", ".k3223334k123345k43SSgrRgk", "..kk4kk34k766667kk3SSgRRgk", "...k5k.kk4456666kkk3SgRgk.", "...k5k...k56k66k...k3ggk..", "...k6k...k66kk66k...k5k...", "....k.....kk..kkk....k....", "...kkkkkkkkkkkkkkkkkkkk...", "..k0111111111111111112k...", "..kTTTTTTTTTTTTTTTTTTTMk..", "..kkDDDDDDDDDDDDDDDDDDkk..", "....kMDMDMDMDMDMDMDMD6k...", "....k3tttttttttttttt6k....", "....k3MMMMMMMMMMMMMM6k....", "....k3MDDDDDDDDDDDDM6k....", "....k3MD2t2FYYYYF2tT6k....", "....k3MD2FFFyyyyFFFT6k....", "....k3MD2tFFFFFFFFtT6k....", "....k3MTTTTTTTTTTTTT6k....", "....k3MMMMM5MMMMMMMM6k....", "....k3MMMMMM5MMMMMMM6k....", "...kkDDDDDDDDDDDDDDDDkk...", "..k01111111111111111112k..", ".kTTTTTTTTTTTTTTTTTTTTTTk.", ".ktttttttttttttttttttttMk.", ".kDDDDDDDDDDDDDDDDDDDDDDk.", ".kkkkkkkkkkkkkkkkkkkkkkkk."], ["..........k3k.............", "........kk233kk...........", ".......k11000234k.........", "......k1000000234k........", "......k2100000345k........", "......k3766666675k........", "......k3311111345k........", "......k4322222456kkkkkkkkk", "...k...kk433345kkkGGGGgggk", "..k1k.k22k4445k2kkGRRWRRgk", ".kk2kk1233k3445k33GWWWWWgk", ".k3223334k123345k4GrRWrRgk", "..kk4kk34k766667kkGRRWRRgk", "...k5k.kk4456666kkkGrWRgk.", "...k5k...k56k66k...kGRgk..", "...k6k...k66kk66k...kGk...", "....k.....kk..kkk....k....", "...kkkkkkkkkkkkkkkkkkkk...", "..k0111111111111111112k...", "..kTTTTTTTTTTTTTTTTTTTMk..", "..kkDDDDDDDDDDDDDDDDDDkk..", "....kMDMDMDMDMDMDMDMD6k...", "....k3tttttttttttttt6k....", "....k3MMMMMMMMMMMMMM6k....", "....k3MDDDDDDDDDDDDM6k....", "....k3MD2t2FYYYYF2tT6k....", "....k3MD2FFFyyyyFFFT6k....", "....k3MD2tFFFFFFFFtT6k....", "....k3MTTTTTTTTTTTTT6k....", "....k3MMMMM5MMMMMMMM6k....", "....k3MMMMMM5MMMMMMM6k....", "...kkDDDDDDDDDDDDDDDDkk...", "..k01111111111111111112k..", ".kTTTTTTTTTTTTTTTTTTTTTTk.", ".ktttttttttttttttttttttMk.", ".kDDDDDDDDDDDDDDDDDDDDDDk.", ".kkkkkkkkkkkkkkkkkkkkkkkk."], ["..........k3k.............", "........kk233kk...........", ".......k11000234k.........", "......k1000000234k........", "......k2100000345k........", "......k37E6666E75k........", "......k3311111345k........", "......k4322222456kkkkkkkkk", "...k...kk433345kkkGGGGgggk", "..k1k.k22k4445k2kkGRRWRRgk", ".kk2kk1233k3445k33GWWWWWgk", ".k3223334k123345k4GrRWrRgk", "..kk4kk34k766667kkGRRWRRgk", "...k5k.kk4456666kkkGrWRgk.", "...k5k...k56k66k...kGRgk..", "...k6k...k66kk66k...kGk...", "....k.....kk..kkk....k....", "...kkkkkkkkkkkkkkkkkkkk...", "..k0111111111111111112k...", "..kTTTTTTTTTTTTTTTTTTTMk..", "..kkDDDDDDDDDDDDDDDDDDkk..", "....kMDMDMDMDMDMDMDMD6k...", "....k3tttttttttttttt6k....", "....k3MMMMMMMMMMMMMM6k....", "....k3MDDDDDDDDDDDDM6k....", "....k3MD2t2FYYYYF2tT6k....", "....k3MD2FFFyyyyFFFT6k....", "....k3MD2tFFFFFFFFtT6k....", "....k3MTTTTTTTTTTTTT6k....", "....k3MMMMM5MMMMMMMM6k....", "....k3MMMMMM5MMMMMMM6k....", "...kkDDDDDDDDDDDDDDDDkk...", "..k01111111111111111112k..", ".kTTTTTTTTTTTTTTTTTTTTTTk.", ".ktttttttttttttttttttttMk.", ".kDDDDDDDDDDDDDDDDDDDDDDk.", ".kkkkkkkkkkkkkkkkkkkkkkkk."]]};
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const C = {};
  const isAlt = R => R && R.shape === 'seal'; // v4.15 봉인 제단 방 모양 (4장 왕도 성문 앞 'altar'와 다름)
  function px(g, x, y, c) { g.fillStyle = c; g.fillRect(x & ~1, y & ~1, 2, 2); }
  function floor(R) { // 석상 둘레: 바닥 석판과 같은 높이 · 같은 밝기 · 같은 흠집으로 깎은 둥근 석판 + 얇은 연석
    const g = fg, ox = Math.round(CX / 2) * 2, oy = Math.round((CY + 30) / 2) * 2 - 8, RX = 70, RY = 46;
    const rgb = (b, d = 0) => `rgb(${b + 1 + d},${b - 1 + d},${b + 5 + d})`;
    const dd = (x, y) => Math.hypot((x - ox) / RX, (y - oy) / RY);
    const id = (x, y) => { const d = dd(x, y); if (d > 1) return -1; const an = (Math.atan2((y - oy) / RY, (x - ox) / RX) + Math.PI) / (Math.PI * 2);
      return d < 0.36 ? 0 : d < 0.68 ? 1 + Math.floor((an + 0.03) * 8) % 8 : d < 0.92 ? 9 + Math.floor((an + 0.5 / 14) * 14) % 14 : 23 + Math.floor(an * 18) % 18; };
    const B = [], CR = [], WN = []; for (let i = 0; i < 41; i++) { B.push((i < 23 ? 31 : 36) + randi(-5, 5)); CR.push(i < 23 && Math.random() < 0.22); WN.push(Math.random() < 0.12); } // 바닥 석판과 같은 31±5 · 연석만 살짝 밝게
    const X0 = ox - RX - 4, Y0 = oy - RY - 4, Wd = RX * 2 + 10, Hd = RY * 2 + 10, img = g.getImageData(X0, Y0, Wd, Hd).data;
    const at = (x, y) => { const i = ((y - Y0) * Wd + (x - X0)) * 4; return [img[i], img[i + 1], img[i + 2]]; };
    for (let y = Y0 + 2; y < Y0 + Hd - 2; y += 2) for (let x = X0 + 2; x < X0 + Wd - 2; x += 2) {
      if (id(x, y) >= 0) continue;
      const [r, gg, bb] = at(x, y); if (r < 18 && gg < 16) continue;
      if (id(x + 2, y) >= 0 || id(x, y + 2) >= 0) px(g, x, y, '#0e0c12');
      else if (id(x - 2, y) >= 0 || id(x, y - 2) >= 0) px(g, x, y, `rgb(${r + 9},${gg + 9},${bb + 9})`);
      else if (id(x - 4, y) >= 0 || id(x, y - 4) >= 0) px(g, x, y, `rgb(${r + 4},${gg + 4},${bb + 4})`); }
    const seams = [];
    for (let y = oy - RY - 2; y <= oy + RY + 2; y += 2) for (let x = ox - RX - 2; x <= ox + RX + 2; x += 2) {
      const k = id(x, y); if (k < 0) continue;
      const b = B[k], up = id(x, y - 2), lf = id(x - 2, y), dn = id(x, y + 2), rt = id(x + 2, y);
      let c = (dn !== k || rt !== k) ? '#0e0c12' : (up !== k || lf !== k) ? rgb(b, 9) : (id(x, y - 4) !== k || id(x - 4, y) !== k) ? rgb(b, 4) : (id(x, y + 4) !== k || id(x + 4, y) !== k) ? rgb(b, -5) : rgb(b);
      if (dn < 0 || rt < 0) c = rgb(b, -5);
      else if (c === '#0e0c12') seams.push([x, y, dd(x, y)]);
      else if (WN[k] && dith(x >> 1, y >> 1, 0.2)) c = rgb(b, -4);                 // 닳은 돌 (바닥 석판과 같은 규칙)
      px(g, x, y, c); }
    for (let k = 0; k < 23; k++) if (CR[k]) { // 금 (바닥 석판과 같은 규칙)
      let cx = 0, cy = 0, n = 0; for (let t = 0; t < 400 && !n; t++) { const x = (ox - RX + Math.random() * RX * 2) & ~1, y = (oy - RY + Math.random() * RY * 2) & ~1; if (id(x, y) === k && id(x, y + 6) === k) { cx = x; cy = y; n = 1; } }
      for (let i = 0; i < 4 && n; i++) { if (id(cx, cy) !== k || id(cx, cy + 2) !== k) break; px(g, cx, cy, rgb(B[k], -14)); cx += pick([-2, 0, 2]); cy += 2; } }
    R.altSeams = seams;
  }
  { const o = paintCastle; paintCastle = function (g) { const R = typeof CUR_ROOM !== 'undefined' ? CUR_ROOM : null; o.noRite = paintCastle.noRite || isAlt(R); try { return o.apply(this, arguments); } finally { o.noRite = false; } }; } // 제단 방엔 의식의 원 없음
  { const o = paintRoomFloor; paintRoomFloor = function (R) { const r = o.apply(this, arguments); try { if (isAlt(R) && G.stage === 2) withSeed(R.seed, () => floor(R)); } catch (e) { console.error(e); } return r; }; }
  function glow2(R) { const D = G.dun; if (!(D.sock[0] && D.sock[1]) || !R.altSeams) return; const t = (D.gate ? D.gate.t : 99) * 0.55; // v4.15 천천히 번짐
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, d] of R.altSeams) { const k = Math.min(1, (t * 1.4 - d) * 4); if (k <= 0) continue; const p = 0.8 + 0.2 * Math.sin(time * 3 - d * 5);
      const fall = 1 - d * 0.72; ctx.fillStyle = `rgba(255,${40 + (d < 0.4 ? 30 : 0)},30,${(k * p * fall).toFixed(3)})`; /* 바깥으로 갈수록 흐리게 */ ctx.fillRect(x, y, 2, 2); }
    ctx.restore(); }
  function cv(m) { return C[m] || (C[m] = gCanvas(K2.m[m].map(r => r.split('')), K2.pal)); }
  { const o = drawSock; drawSock = function (s) { const R = G.dun && G.dun.cur; if (!(isAlt(R) && G.stage === 2)) return o.apply(this, arguments);
      const D = G.dun, mask = (D.sock[0] ? 1 : 0) | (D.sock[1] ? 2 : 0), lit = mask === 3, t = lit ? (D.gate ? D.gate.t : 99) - 1.6 : 0, /* v4.15 눈은 줄눈 빛이 다 퍼진 뒤 */ bx = Math.round(s.x) & ~1, by = Math.round(s.y) & ~1;
      const c = cv(lit && t > 0.5 ? 4 : mask);
      dshRect(ctx, bx - c.width / 2 + 6, by - 4, c.width - 12, 8, 0.55); ctx.drawImage(c, (bx - c.width / 2) & ~1, by - c.height + 2);
      if (lit && t > 0.5) { const ex = (bx - c.width / 2) & ~1, ey = by - c.height + 2 + 5 * 2, p = 0.5 + 0.5 * Math.sin(time * 5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,90,60,${(0.35 + 0.35 * p).toFixed(3)})`;
        for (const x of [9, 14]) { ctx.fillRect(ex + x * 2, ey - 2, 2, 2); ctx.fillRect(ex + x * 2, ey + 2, 2, 2); } ctx.restore(); }
    }; }
  { const o = sealSocks; sealSocks = function (R) { const r = o.apply(this, arguments); if (r && isAlt(R) && G.stage === 2) return [{ x: Math.round(CX / 2) * 2, y: Math.round((CY + 30) / 2) * 2, i: 0, d: 'n', dual: true }]; return r; }; }

  // ================= 1장: 풀밭에 묻힌 옛 둥근 돌바닥 · 가장자리 양쪽 석등 → 불이 가운데로 모여 문 덩굴을 태움
  const L1 = {"pal": {"k": "#0e100c", "1": "#7a7e72", "2": "#676b60", "3": "#565a51", "4": "#474b44", "5": "#3a3d39", "Q": "#3e6228", "S": "#121410", "F": "#c8f070", "f": "#4aa040", "W": "#f0ffd0"}, "m": [["..kkkkkkk..", ".k11Q1122k.", "k11kkkkk23k", "k2kSSSSSk4k", "k23kkkkk44k", ".k3344455k.", "..kkkkkkk.."], ["..kkkkkkk..", ".k11Q1122k.", "k11kkkkk23k", "k2kfFWFfk4k", "k23kkkkk44k", ".k3344455k.", "..kkkkkkk.."]]};
  function cv1(m) { const k = 'l' + m; return C[k] || (C[k] = gCanvas(L1.m[m].map(r => r.split('')), L1.pal)); }
  const O1 = () => ({ ox: Math.round(CX / 2) * 2, oy: Math.round((CY + 30) / 2) * 2 - 8, RX: 74, RY: 48 });
  function floor1(R) {
    const g = fmg, { ox, oy, RX, RY } = O1();
    const CC = ['#676b60', '#565a51', '#474b44', '#3a3d39', '#1a2816'], MO = ['#3e6228', '#325220', '#26421a'];
    const dd = (x, y) => Math.hypot((x - ox) / RX, (y - oy) / RY);
    const id = (x, y) => { const d = dd(x, y); if (d > 1) return -1; const an = (Math.atan2((y - oy) / RY, (x - ox) / RX) + Math.PI) / (Math.PI * 2);
      return d < 0.34 ? Math.floor((an + 0.125) * 4) % 4 : d < 0.66 ? 4 + Math.floor((an + 0.06) * 9) % 9 : 13 + Math.floor((an + 0.04) * 13) % 13; };
    const MISS = [], SH = []; for (let i = 0; i < 26; i++) { MISS.push(i >= 13 && Math.random() < 0.2); SH.push(randi(0, 1)); }
    const gr = h => { const v = nightGradeCol(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)); return v < 0 ? h : '#' + v.toString(16).padStart(6, '0'); };
    const GND = [gr('#1e3018'), gr('#24401c'), gr('#2a4820')], MOG = MO.map(gr);
    ffg.save(); ffg.beginPath(); ffg.ellipse(ox, oy, RX + 10, RY + 10, 0, 0, Math.PI * 2); ffg.clip(); ffg.clearRect(ox - RX - 12, oy - RY - 12, RX * 2 + 24, RY * 2 + 24); ffg.restore(); // 원 위에 걸친 앞 레이어(바위 · 덤불) 지움
    for (let y = oy - RY - 8; y <= oy + RY + 8; y += 2) for (let x = ox - RX - 8; x <= ox + RX + 8; x += 2) if (Math.hypot((x - ox) / (RX + 6), (y - oy) / (RY + 6)) <= 1) px(g, x, y, Math.random() < 0.8 ? GND[0] : pick(GND)); // 바닥 소품 지우고 땅
    const seams = [];
    for (let y = oy - RY - 2; y <= oy + RY + 2; y += 2) for (let x = ox - RX - 2; x <= ox + RX + 2; x += 2) {
      const k = id(x, y); if (k < 0 || MISS[k]) continue;
      const up = id(x, y - 2), lf = id(x - 2, y), dn = id(x, y + 2), rt = id(x + 2, y), d = dd(x, y);
      const edgeD = (dn !== k) + (rt !== k), edgeU = (up !== k) + (lf !== k);
      if (edgeD && edgeU) { seams.push([x, y, d]); continue; }                              // 깎인 모서리(풀) 자리도 줄눈 길로 이어 줌
      if (d > 0.93 && Math.random() < 0.45) continue;
      let c = edgeD ? CC[4] : edgeU ? CC[0] : CC[1 + SH[k]];
      if (c === CC[4]) seams.push([x, y, d]);
      else if (!edgeU && (id(x, y + 4) !== k || id(x + 4, y) !== k)) c = CC[2];
      if (c !== CC[4] && Math.random() < 0.06) c = pick(MOG);
      px(g, x, y, c); }
    for (let i = 0; i < 40; i++) { const an = Math.random() * Math.PI * 2, r = 0.9 + Math.random() * 0.16, x = ox + Math.cos(an) * RX * r, y = oy + Math.sin(an) * RY * r;
      g.fillStyle = gr(pick(['#4a7a34', '#56883a', '#3e6a2c'])); g.fillRect(x | 0, (y | 0) + 1, 1, 3); g.fillRect((x | 0) + 1, (y | 0) - 1, 1, 4); g.fillRect((x | 0) + 3, (y | 0) + 1, 1, 2); }
    R.altSeams = seams;
  }
  { const o = paintMeadowDecor; paintMeadowDecor = function (g, R) { if (isAlt(R)) return; return o.apply(this, arguments); }; } // 제단 방엔 풀밭 소품(통나무 · 바위 · 그루터기) 없음
  { const o = paintRoomFloor; paintRoomFloor = function (R) { const r = o.apply(this, arguments); try { if (isAlt(R) && G.stage === 1) withSeed(R.seed + 7, () => floor1(R)); } catch (e) { console.error(e); } return r; }; }
  { const o = sealSocks; sealSocks = function (R) { const r = o.apply(this, arguments); if (r && isAlt(R) && G.stage === 1) { const { ox, oy, RX } = O1(); return [{ x: ox - RX + 12, y: oy + 4, i: 0, d: 'n' }, { x: ox + RX - 12, y: oy + 4, i: 1, d: 'n' }]; } return r; }; }
  const flameAt = s => ({ x: (Math.round(s.x) & ~1), y: (Math.round(s.y) & ~1) + 2 }); // 석등 발치에서 땅을 타고 출발 // 석등 불창 가운데
  const ease = q => q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
  // 줄눈 길찾기: 두 불그릇에서 줄눈을 따라 번지는 거리 (2px 칸 · 8방향)
  function seamDist(R) { if (R.sDist) return R.sDist; const S = R.altSeams, key = (x, y) => x + ',' + y, idx = new Map(); S.forEach((p, i) => idx.set(key(p[0], p[1]), i));
    const dist = new Array(S.length).fill(1e9), q = [];
    for (const s of R.socks) S.forEach((p, i) => { if (Math.hypot(p[0] - s.x, p[1] - (s.y - 4)) < 18 && dist[i]) { dist[i] = 0; q.push(i); } }); // 불그릇 둘레 줄눈에서 함께 출발
    for (let h = 0; h < q.length; h++) { const i = q[h], [x, y] = S[i]; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, 2], [2, -2], [-2, -2]]) { const j = idx.get(key(x + dx, y + dy)); if (j != null && dist[j] > dist[i] + 1) { dist[j] = dist[i] + 1; q.push(j); } } }
    let dc = 1e9; S.forEach((p, i) => { if (p[2] < 0.4 && dist[i] < dc) dc = dist[i]; }); const mx = Math.max(...dist.filter(v => v < 1e9));
    return (R.sDist = { dist, dc: dc < 1e9 ? dc : mx, mx }); }
  const T_IN = 0.9, T_C = 3.0, T_UP = 3.7, T_END = 5.6; // v4.15 천천히: 불그릇이 타오름 · 줄눈 따라 가운데 도착 · 화르륵 시작 · 덩굴 다 탐
  function fire1(R) {
    const D = G.dun, g = D.gate, t = g ? g.t : D.bossOpen ? 9 : -1; if (t < 0 || !R.altSeams) return;
    const { dist, dc, mx } = seamDist(R), S = R.altSeams, step = t < T_IN ? 0 : t < T_C ? (t - T_IN) / (T_C - T_IN) * dc : t < T_UP ? dc : dc + (t - T_UP) / 0.5 * (mx - dc);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < S.length; i++) { const [x, y, d] = S[i], di = dist[i]; if (di > step) continue;
      const age = (step - di) / Math.max(1, dc), p = 0.8 + 0.2 * Math.sin(time * 3 - d * 5), fall = t > T_UP ? 1 - d * 0.72 : 1;
      ctx.fillStyle = `rgba(120,255,90,${Math.min(1, Math.min(1, age * 6) * p * fall * 1.1).toFixed(3)})`; ctx.fillRect(x, y, 2, 2); }
    ctx.restore();
    for (let i = 0; i < S.length; i += 3) { const di = dist[i]; if (di <= step && di > step - 3 && t > T_IN && t < T_C) spiritFlame(S[i][0], S[i][1] + 2, false); } // 번지는 앞머리 불꽃
    if (t > T_UP && t < T_END) { const k = (t - T_UP) / (T_END - T_UP), n = Math.round(Math.sin(k * Math.PI) * 26); // 화르륵: 돌바닥 줄눈 곳곳에서 불이 솟음
      for (let j = 0; j < n; j++) { const i = (j * 97 + Math.floor(time * 7) * 13) % S.length; spiritFlame(S[i][0], S[i][1] + 2, S[i][2] < 0.5); } }
  }
  { const o = drawSock; drawSock = function (s) { const R = G.dun && G.dun.cur; if (!(isAlt(R) && G.stage === 1)) return o.apply(this, arguments);
      const D = G.dun, on = !!D.sock[s.i], c = cv1(on ? 1 : 0), bx = Math.round(s.x) & ~1, by = Math.round(s.y) & ~1, x0 = (bx - c.width / 2) & ~1, y0 = by - c.height + 2;
      ctx.drawImage(c, x0, y0);
      if (on) { spiritFlame(bx, y0 + 7, !!D.gate || D.bossOpen); if (Math.random() < 0.12) G.parts.push({ x: bx + rand(-3, 3), y: y0, vx: rand(-6, 6), vy: -rand(20, 40), t: rand(0.4, 0.8), c: pick(['#9af060', '#c8f070']), g: 0, glow: true }); }
      if (!on && D.keys > 0 && !D.gate && Math.floor(time * 3) % 2 === 0) { const ay = y0 - 10; ctx.fillStyle = '#000'; ctx.fillRect(bx - 4, ay - 2, 10, 8); ctx.fillStyle = '#c8f070'; ctx.fillRect(bx - 2, ay, 6, 2); ctx.fillRect(bx, ay + 2, 2, 2); }
    }; }
  // 문 열림: 불이 문에 닿은 뒤(2.1초)부터 덩굴이 탐 · 3.2초에 열림
  { const o = gateK; gateK = function () { const R = G.dun && G.dun.cur, g = G.dun && G.dun.gate; if (g && isAlt(R) && G.stage === 1) return clamp(1 - (g.t - T_UP - 0.3) / (T_END - T_UP - 0.3), 0, 1); return o.apply(this, arguments); }; }
  { const o = updateGate; updateGate = function (dt) { const D = G.dun, g = D && D.gate, R = D && D.cur; if (!(g && isAlt(R) && G.stage === 1)) return o.apply(this, arguments);
      g.t += dt; const once = (k, at, fn) => { if (g.t >= at && !g.fired[k]) { g.fired[k] = 1; fn(); } }, q = doorIn('n', 2), { ox, oy } = O1();
      once('a', 0.05, () => sfx('fireball')); once('a2', T_IN, () => sfx('fireball', 0.8));
      once('m', T_C, () => { sfx('ready'); G.fx.push({ kind: 'ring', x: ox, y: oy, r: 6, grow: 70, t: 0.6, max: 0.6, c: '#c8f070' }); });
      once('up', T_UP, () => { sfx('fireball'); sfx('blast', 1.4); burst(ox, oy, '#c8f070', 26); if (typeof skShake === 'function') skShake(5, -Math.PI / 2); });
      once('v', T_UP + 0.5, () => { sfx('fireball', 0.7); });
      if (g.t < T_IN) for (const s of (R.socks || [])) if (Math.random() < 0.5) G.parts.push({ x: s.x + rand(-4, 4), y: s.y - 10, vx: rand(-8, 8), vy: -rand(30, 60), t: rand(0.4, 0.8), c: pick(['#c8f070', '#9af060', '#eaffb8']), g: 0, glow: true }); // 불그릇이 먼저 타오름
      if (g.t > T_C && g.t < T_UP && Math.random() < 0.7) G.parts.push({ x: ox + rand(-10, 10), y: oy + rand(-6, 6), vx: rand(-6, 6), vy: -rand(20, 50), t: rand(0.4, 0.9), c: pick(['#c8f070', '#eaffb8']), g: 0, glow: true }); // 가운데에 모인 불
      if (g.t > T_UP + 0.3 && g.t < T_END) for (let i = 0; i < 3; i++) { const o2 = rand(-22, 22); G.parts.push({ x: q.x + o2 + rand(-4, 4), y: q.y - rand(0, 10), vx: rand(-10, 10), vy: -50 * rand(0.6, 1.3), t: rand(0.4, 0.8), c: pick(['#c8f070', '#7ad040', '#ffb040', '#ff7020', '#eaffb8']), g: 0, glow: true }); }
      if (g.t >= T_END + 0.4) { D.gate = null; D.bossOpen = true; sfx('grogi'); flashT = 0.08; flashColor = '#d0ffa0'; dust(doorIn('n', 6).x, doorIn('n', 6).y, 14); }
    }; }

  // ================= 3장: 피로 그린 의식 고리 가운데의 화로 — 엄니를 태우는 의식
  const BR3 = {"pal": {"k": "#100a08", "0": "#c4bab0", "1": "#a89e94", "2": "#827a72", "3": "#625a54", "4": "#46403c", "5": "#2c2724", "v": "#e0d0b0", "S": "#1a0e08", "e": "#4a160a", "W": "#f4ecd8", "w": "#d0c4a6", "b": "#9a8c70", "D": "#2a1e16", "T": "#7a5634", "t": "#5a3c22", "d": "#3a2616", "r": "#c8a070", "R": "#8a6a44", "g": "#8a8278"}, "rows": [".............................................", ".k..............k.....k.....k..............k.", "kWk.......k....k1k...k1k...k1k....k.......kwk", "kWk......k1kkkkkkkkkkkkkkkkkkkkkkk1k......kwk", "kwWk...kkkk00000001111111110022222kkkk...kwbk", ".kwWkkk000011114444SSSSSSS444422222222kkkwbk.", "..kbw0001144SSSSSSSSSSSSSSSSSSSSS4422222bbk..", "..k0001144SSSSSSSSSSSSSSSSSSSSSSSSS4422222k..", "..k211114SSSSSSSSSSSSSSSSSSSSSSSSSSS433333k..", "..k22111144eeeeeeeeeeeeeeeeeeeeeee44333344k..", "..k222111111144eeeeeeeeeeeeeee443433334344k..", "..k222222111111111111111111113343333344444k..", "...kkk224222221111111111111113333333433kkk...", ".....k4v444v444v444v44455v555v555v555v5k.....", ".....k11k11k11k11k11k112k22k22k22k22k22k.....", "......k2232233233kkWWWWwwwkk3433433434k......", ".......k34333333kWDWWDWDwwDwk44444444k.......", "........k4444444kWWWWWWwwwwwk5555555k........", ".........kkkkkkkkkWkWkWkwkwkkkkkkkkk.........", "..........kTtdk...k.kTttk.k...kddtk..........", ".........kTtdk......kTttk......kddtk.........", "........kvvvk.......kvvvk.......kvvvk........", ".......kTtdk........kTttk........kddtk.......", "......kTtdk.........kTttk.........kddtk......", ".....kTtdk..........kTttk..........kddtk.....", "....kgggk...........kgg2k...........k222k....", "...kg2g2gk.........kg2g32k.........k23232k...", "...kkkkkk...........kkkkk...........kkkkkk..."]};
  function brCv() { return C.br || (C.br = gCanvas(BR3.rows.map(r => r.split('')), BR3.pal)); }
  const P3 = () => ({ cx: Math.round(CX / 2) * 2, by: Math.round((CY + 34) / 2) * 2 });
  function floor3(R) { // 의식터: 3장 투기장 모래 바닥과 같은 방식(값 노이즈 + 디더 가장자리)으로 다진 모래 · 화로 둘레 그을음 · 반쯤 묻힌 돌 고리 · 돌 사이 마른 피 자국
    const g = fg, { cx, by } = P3(), ox = cx, oy = by - 10, RX = 92, RY = 60;
    const EARTH = ['#24150d', '#2e1b11', '#3a2316', '#462b1a', '#53331e'], SAND = ['#5a3e24', '#6a4a2c', '#7a5634', '#8a6440'];
    const NZ = [], CS = 20, nz = (x, y) => { const h = (i, j) => { const k = (i * 73856093) ^ (j * 19349663); return ((k >>> 0) % 1000) / 1000; }; const fx = x / CS, fy = y / CS, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, s2 = t => t * t * (3 - 2 * t);
      return (h(ix, iy) * (1 - s2(tx)) + h(ix + 1, iy) * s2(tx)) * (1 - s2(ty)) + (h(ix, iy + 1) * (1 - s2(tx)) + h(ix + 1, iy + 1) * s2(tx)) * s2(ty); };
    const glow = [];
    for (let y = oy - RY - 4; y <= oy + RY + 4; y += 2) for (let x = ox - RX - 4; x <= ox + RX + 4; x += 2) { const e = Math.hypot((x - ox) / RX, (y - oy) / RY); if (e >= 1) continue;
      if (e > 0.88 && dith(x >> 1, y >> 1, (e - 0.88) / 0.12)) continue;                                   // 가장자리는 디더로 흙과 섞임
      let v = nz(x * 1.7, y * 1.7) * 0.6 + rand(-0.1, 0.1) + 0.25, pal = SAND;
      if (e < 0.42) { const k = 1 - e / 0.42; if (dith(x >> 1, y >> 1, k * 0.9)) { pal = EARTH; v = 0.15 + rand(0, 0.25); } } // 화로 둘레 그을음
      const f = Math.max(0, Math.min(0.999, v)) * (pal.length - 1), i = Math.floor(f), j = Math.min(pal.length - 1, i + (dith(x >> 1, y >> 1, f - i) ? 1 : 0)); px(g, x, y, pal[j]); }
    // 반쯤 묻힌 돌 고리 (14개) · 돌 사이 엄니 모양 마른 피
    const SD = window.SCN34 && SCN34.dec, SP = window.SCN34 && SCN34.decPal;
    for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2, sx = ox + Math.cos(an) * RX * 0.8, sy = oy + Math.sin(an) * RY * 0.8; // 둘레 돌: 3장 바닥의 조약돌 그림 그대로
      if (SD) { const gr = fromRows(SD[i % 3 ? 'peb1' : 'peb2']); gPaint(g, gr, SP, (sx - gr[0].length) & ~1, (sy - gr.length) & ~1); }
      const a2 = an + Math.PI / 14, ux = Math.cos(a2), uy = Math.sin(a2);
      for (let t = 0; t < 22; t += 2) { const ww = Math.max(0, 3 - t / 7) | 0; for (let k = -ww; k <= ww; k += 2) { const X = ox + ux * (RX * 0.8 - t * 1.5) - uy * k * 0.7, Y = oy + uy * (RY * 0.8 - t) + ux * k * 0.5;
        if (dith(X >> 1, Y >> 1, 0.8)) { px(g, X, Y, (X + Y) % 6 ? '#4a120c' : '#5e1a12'); glow.push([X & ~1, Y & ~1, 0.8 - t / RX]); } } } }
    R.altSeams = glow;
  }
  { const o = paintRoomFloor; paintRoomFloor = function (R) { const r = o.apply(this, arguments); try { if (isAlt(R) && G.stage === 3) withSeed(R.seed + 3, () => floor3(R)); } catch (e) { console.error(e); } return r; }; }
  function fireO(x, y, h, w) { // 주황 화로불 (2px 칸 · 칸마다 흔들림)
    const n = w | 0; for (let i = 0; i < n; i++) { const c = i - (n - 1) / 2, ph = Math.sin(time * 13 + i * 2.3 + x) + Math.sin(time * 7 + i), hh = Math.max(0, (h * (1 - Math.pow(Math.abs(c) / (n / 2 + 0.5), 1.6)) + ph * 3) | 0) & ~1, fx = (x + c * 2) & ~1;
      if (hh <= 0) continue; ctx.fillStyle = '#6a1a0a'; ctx.fillRect(fx, y - hh, 2, hh); ctx.fillStyle = '#d04a18'; ctx.fillRect(fx, y - ((hh * 0.8) & ~1), 2, (hh * 0.8) & ~1);
      if (Math.abs(c) < n / 2 - 1) { ctx.fillStyle = '#ff9a30'; ctx.fillRect(fx, y - ((hh * 0.55) & ~1), 2, (hh * 0.55) & ~1); } if (Math.abs(c) < n / 4) { ctx.fillStyle = '#ffe090'; ctx.fillRect(fx, y - ((hh * 0.3) & ~1), 2, (hh * 0.3) & ~1); } } }
  { const o = drawSock; drawSock = function (s) { const R = G.dun && G.dun.cur; if (!(isAlt(R) && G.stage === 3)) return o.apply(this, arguments);
      const D = G.dun, n = (D.sock[0] ? 1 : 0) + (D.sock[1] ? 1 : 0), c = brCv(), { cx, by } = P3(), x0 = cx - c.width / 2, y0 = by - c.height, rimY = y0 + 9 * 2;
      const pt = s.putT != null ? time - s.putT : 9, t = D.gate ? D.gate.t : D.bossOpen ? 99 : -1;
      dshRect(ctx, x0 + 8, by - 4, c.width - 16, 8, 0.55); ctx.drawImage(c, x0, y0);
      const flare = Math.max(0, 1 - pt / 0.6), big = t >= 0 && t < 2.6 ? Math.sin(Math.min(1, t / 2.6) * Math.PI) : 0; /* v4.15 불기둥이 천천히 솟았다 가라앉음 */
      const tusk = (k, front) => { const burnt = Math.min(1, (k === 0 ? (D.sockT0 != null ? time - D.sockT0 : pt) : pt) / 1.6), dir = k ? 1 : -1, bx0 = cx + dir * 4, by0 = rimY + 2; // 화로 가운데에 밑동 · 끝은 바깥 위로 // 화로에 비스듬히 걸쳐진 엄니: 아래쪽부터 그을림
        const P2 = [[0, 0], [1, -1], [2, -1], [3, -2], [4, -3], [5, -3], [6, -4], [7, -5], [8, -5], [9, -6], [10, -7], [10, -8]];
        P2.forEach(([dx, dy], i) => { if (front !== (i >= 6)) return; const ch = i / P2.length < burnt * 0.8; const X = bx0 + dx * 2 * dir, Y = by0 + dy * 2;
          if (front && i > 0) { ctx.fillStyle = '#100a08'; ctx.fillRect(X, Y - 2, 2, 2); } if (!front) { ctx.fillStyle = '#100a08'; ctx.fillRect(X + 2 * dir, Y, 2, 2); } ctx.fillStyle = ch ? (i % 2 ? '#3a3028' : '#5a4a3a') : i > 8 ? '#fff6e0' : '#efe4cc'; ctx.fillRect(X, Y, 2, 2); if (i < 10) { ctx.fillStyle = ch ? '#2a221c' : '#d4c6a6'; ctx.fillRect(X, Y + 2, 2, 2); ctx.fillStyle = ch ? '#1a1410' : '#a8987a'; ctx.fillRect(X + 2 * dir, Y + 2, 2, 2); } ctx.fillStyle = '#100a08'; ctx.fillRect(X, Y + (i < 10 ? 4 : 2), 2, 2); }); };
      for (let k = 0; k < n; k++) tusk(k, true);
      const h = 10 + n * 4 + flare * 26 + big * 56 + (t > 2.6 ? 6 : 0), w = 9 + n * 2 + big * 6;
      fireO(cx, rimY + 2, h, w);
      for (let k = 0; k < n; k++) tusk(k, false);                                                         // 끝은 불꽃 밖으로 보임
      if (Math.random() < 0.25 + big + flare * 0.5) G.parts.push({ x: cx + rand(-14, 14), y: rimY - rand(4, h), vx: rand(-20, 20), vy: -rand(40, 90 + big * 120), t: rand(0.4, 0.9), c: pick(['#ffb040', '#ff7020', '#ffe090']), g: 0, glow: true });
      if (n < 2 && D.keys > 0 && !D.gate && Math.floor(time * 3) % 2 === 0) { const ay = rimY - 40; ctx.fillStyle = '#000'; ctx.fillRect(cx - 4, ay - 2, 10, 8); ctx.fillStyle = '#ff8a60'; ctx.fillRect(cx - 2, ay, 6, 2); ctx.fillRect(cx, ay + 2, 2, 2); }
    }; }
  { const o = sealSocks; sealSocks = function (R) { const r = o.apply(this, arguments); if (r && isAlt(R) && G.stage === 3) { const { cx, by } = P3(); return [{ x: cx, y: by, i: 0, d: 'n', dual: true, rr: 52 }]; } /* v4.15 화로가 넓어 옆에서도 바칠 수 있게 */ return r; }; }

  // v4.15 2 · 3장 문 열림을 천천히 (기본 2초 → 5초대): 제단 연출이 먼저, 그다음 문
  const GT = { 2: { a: 3.4, b: 5.0, end: 5.3 }, 3: { a: 3.6, b: 5.2, end: 5.5 } };
  { const o = gateK; gateK = function () { const R = G.dun && G.dun.cur, g = G.dun && G.dun.gate, T = GT[G.stage]; if (g && isAlt(R) && T) return clamp(1 - (g.t - T.a) / (T.b - T.a), 0, 1); return o.apply(this, arguments); }; }
  { const o = updateGate; updateGate = function (dt) { const D = G.dun, g = D && D.gate, R = D && D.cur, st = G.stage, T = GT[st]; if (!(g && isAlt(R) && T)) return o.apply(this, arguments);
      g.t += dt; const once = (k, at, fn) => { if (g.t >= at && !g.fired[k]) { g.fired[k] = 1; fn(); } }, q = doorIn('n', 2);
      const onDoor = (c, vy) => { const o2 = rand(-22, 22); G.parts.push({ x: q.x + o2 + rand(-4, 4), y: q.y - rand(0, 10), vx: rand(-10, 10), vy: vy * rand(0.6, 1.3), t: rand(0.4, 0.8), c, g: vy > 0 ? 300 : 0, glow: vy < 0 }); };
      const shk = n => { if (typeof skShake === 'function') skShake(n, -Math.PI / 2); };
      if (st === 2) { // 줄눈에 붉은 빛이 번짐 → 석상 눈 → 쇠사슬이 하나씩 끊김 → 창살이 천천히 오름
        const sx = Math.round(CX / 2) * 2, sy = Math.round((CY + 30) / 2) * 2 - 8;
        once('g', 0.05, () => { sfx('block', 0.6); sfx('heavy', 0.6); });
        if (g.t < 1.6 && Math.random() < 0.35) G.parts.push({ x: sx + rand(-60, 60), y: sy + rand(-30, 30), vx: 0, vy: -rand(10, 25), t: rand(0.4, 0.8), c: pick(['#ff5040', '#ff9070']), g: 0, glow: true });
        once('eye', 1.65, () => { sfx('ready', 0.6); sfx('grogi', 0.5); shk(3); });
        once('c1', 2.4, () => { sfx('block', 0.8); for (let i = 0; i < 5; i++) onDoor('#a49cb0', 40); });
        once('c2', 2.75, () => { sfx('block', 0.7); for (let i = 0; i < 5; i++) onDoor('#a49cb0', 40); });
        once('c3', 3.1, () => { sfx('heavy'); sfx('crunch'); shk(5); for (let i = 0; i < 12; i++) onDoor(pick(['#7a7488', '#a49cb0', '#ffe0a0']), 60); });
        if (g.t > T.a && g.t < T.b && Math.random() < 0.45) onDoor('#4a4656', 30);
      } else { // 불기둥 → 피 자국에 잉걸빛 → 뿔나팔 · 북 세 번 → 통나무 문이 끌려 올라감
        once('f', 0.05, () => { sfx('fireball'); sfx('blast', 0.9); shk(3); });
        once('horn', 1.6, () => sfx('roar', 0.8));
        once('b1', 2.5, () => { sfx('beat'); shk(2); }); once('b2', 2.9, () => { sfx('beat'); shk(2); }); once('b3', 3.3, () => { sfx('beat'); sfx('heavy'); shk(4); });
        if (g.t > T.a && g.t < T.b && Math.random() < 0.5) dust(q.x + rand(-16, 16), q.y, 2);
      }
      if (g.t >= T.end) { D.gate = null; D.bossOpen = true; sfx('grogi'); flashT = 0.08; flashColor = st === 2 ? '#fff0c0' : '#ffb090'; const p = doorIn('n', 6); dust(p.x, p.y, 14); }
    }; }
  // v4.15 석상 받침 · 화로는 막힌 자리 (지나갈 수 없음) — 방을 배치할 때 장애물로 넣음
  { const o = layoutRoom; layoutRoom = function (r, stage) { const res = o.apply(this, arguments);
      try { if (r && r.shape === 'seal' && (stage === 2 || stage === 3)) {
        const c = stage === 2 ? cv(0) : brCv(), x = Math.round(CX / 2) * 2, y = stage === 2 ? Math.round((CY + 30) / 2) * 2 : P3().by, hw = Math.round((c.width - (stage === 2 ? 16 : 20)) / 2);
        r.obs = (r.obs || []).concat([{ t: 'prop', c: false, x, y: y - 5, w: hw * 2, h: 12, x0: x - hw, y0: y - 11, x1: x + hw, y1: y + 1 }]); r.nav = buildNav(r.obs); } } catch (e) { console.error(e); }
      return res; }; }
  // ================= 4장: 문틀의 두 보석 홈 — 방에 들어서면 보석이 저절로 빠져나가 홈에 끼워짐
  const GEMS = { k: '#0b0a0e', s: '#8a8496', S: '#5e5868', D: '#1c1922', R: '#e02040', r: '#901020', P: '#ffd0d8' };
  // 4장: 제단 없음 — 방에 들어서면 보석 두 개가 주인공 좌우로 떠오르고, 천천히 걸어가면 성문이 저절로 열림
  { const o = sealSocks; sealSocks = function (R) { const r = o.apply(this, arguments); if (r && isAlt(R) && G.stage === 4) return null; return r; }; }
  // ================= 컷신: 바치는 순간부터 문이 다 열릴 때까지 조작을 잠그고 카메라를 제단 · 문 쪽으로
  let CS = null;
  const focusOf = R => { const st = G.stage, d = DOOR.n; const a = st === 1 ? O1() : null;
    const ax = st === 1 ? a.ox : st === 3 ? P3().cx : Math.round(CX / 2) * 2, ay = st === 1 ? a.oy : st === 3 ? P3().by - 20 : st === 2 ? Math.round((CY + 30) / 2) * 2 - 30 : A.y0 + 40;
    return st === 4 ? { x: P4().cx, y: (P4().by - 30 + A.y0) / 2 } : { x: (ax + d.x) / 2, y: (ay + d.y) / 2 + 10 }; };
  const altarPt = () => { const st = G.stage; if (st === 1) { const a = O1(); return { x: a.ox, y: a.oy - 10 }; } if (st === 3) return { x: P3().cx, y: P3().by - 30 }; return { x: Math.round(CX / 2) * 2, y: Math.round((CY + 30) / 2) * 2 - 40 }; };
  function csStart(kind) { const P = G.player; CS = { t: 0, kind, from: { x: P.x, y: P.y }, fly: [], back: -1 }; TRUTH.freeze(); P.state = 'idle'; G.prompt = null; }
  function csTick(dt) {
    const D = G.dun, R = D.cur, P = G.player, ease = q => q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; CS.t += dt;
    if (CS.kind === 'walk') { // 4장: 보석이 좌우로 떠오름(0.9초) → 천천히 문으로 걸어감 → 가까워지면 성문이 열림
      const q = D.bossOpen && !D.gate ? { x: DOOR.n.x, y: DOOR.n.y - 6 } : doorIn('n', 46), dx = q.x - P.x, /* v4.15 문이 다 열리면 문 안으로 걸어 들어감 */ dy = q.y - P.y, d = Math.hypot(dx, dy);
      if (CS.t > 0.9 && d > 4 && !(D.gate && d < 6)) { const sp = D.gate ? 26 : 38; P.x += dx / d * Math.min(d, sp * dt); P.y += dy / d * Math.min(d, sp * dt); P.moving = true; P.upMove = dy < -Math.abs(dx) * 0.4; P.ang = Math.atan2(dy, dx); P.face = dx < -2 ? -1 : dx > 2 ? 1 : P.face; P.walk = (P.walk || 0) + dt * 6; P.state = 'idle'; }
      else { P.moving = false; }
      if (!CS.opened && d < 110) { CS.opened = CS.t; D.keys = Math.max(0, D.keys - 2); D.sock = [true, true]; D.gate = { t: 0, fired: {} }; sfx('coin'); sfx('block', 1.3); }
      CINE.focus(P.x, P.y - 40);
    }
    if (D.gate) updateGate(dt);
    if (CS.back < 0 && !D.gate && D.bossOpen && CS.kind !== 'walk') CS.back = CS.t + 1.0;
    if (CS.kind === 'walk' && D.bossOpen && !D.gate && P.y <= DOOR.n.y + 4 && !G.trans) { const e = Object.keys(D.boss.doors).find(k => D.boss.doors[k] === R.id) || 's'; P.moving = false; CS = null; goRoom(D.boss, e); return; } // v4.15 문턱을 넘으면 보스 방으로 (컷신 그대로 이어짐)
    flashT = Math.max(0, flashT - dt); // 파티클 · 고리는 컷신 화면(CINE)이 흘려 줌
    // 카메라: 주인공 → 제단 · 문 사이 → (끝나면) 주인공
    if (CS.kind !== 'walk') { const st = G.stage, T = st === 1 ? T_UP : GT[st] ? GT[st].a - 0.6 : 0, toDoor = D.gate && D.gate.t > T || D.bossOpen, F = focusOf(R), a = altarPt(); const k = toDoor ? 1 : 0; if (CS.foc !== k + 1) { CS.foc = k + 1; CINE.focus(k ? (F.x + DOOR.n.x) / 2 : a.x, k ? (F.y + DOOR.n.y + 30) / 2 : a.y); } } // v4.15 카메라: 제단 → (문이 움직일 때) 문 쪽 // 컷신 화면: 띠가 들어오며 초점 자리를 화면 가운데로
    if (CS.back >= 0 && CS.t - CS.back > 0.15) CS = null;
  }
  function csDraw() { if (!CS || CS.kind !== 'walk') return; const P = G.player, f = Math.floor(time * 6) % 2, c = C['gk' + f] || (C['gk' + f] = gCanvas(fromRows(SKEY_ART[4][f]), SKEY_PAL[4])), D = G.dun, k = Math.min(1, CS.t / 0.9), q = doorIn('n', 2);
    for (const side of [-1, 1]) { let x = P.x + side * (8 + 16 * k), y = P.y - 20 - 18 * k + Math.sin(time * 3 + side) * 2;
      if (CS.opened != null) { const u = Math.min(1, (CS.t - CS.opened) / 0.9), e = u * u; x += (q.x + side * 10 - x) * e; y += (q.y - 30 - y) * e; if (u >= 1) continue; } // 문이 열리기 시작하면 문 속으로
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let yy = -14; yy <= 14; yy += 2) for (let xx = -14; xx <= 14; xx += 2) { const dd = Math.hypot(xx, yy) / 14; if (dd > 1 || dd < 0.3 || !dith((x + xx) >> 1, (y + yy) >> 1, (1 - dd) * 0.75)) continue; ctx.fillStyle = dd < 0.6 ? 'rgba(255,90,110,.45)' : 'rgba(200,30,60,.35)'; ctx.fillRect((x + xx) & ~1, (y + yy) & ~1, 2, 2); } ctx.restore(); // 디더 붉은 빛
      ctx.drawImage(c, (x - 6) & ~1, (y - 6) & ~1); if (Math.random() < 0.25) G.parts.push({ x: x + rand(-3, 3), y: y + rand(-3, 3), vx: rand(-8, 8), vy: -rand(5, 20), t: 0.4, c: pick(['#ff8090', '#ffd0d8']), g: 0, glow: true }); } }
  function glow3(R) { const D = G.dun, t = D.gate ? (D.gate.t - 1.4) * 0.6 : D.bossOpen ? 9 : -1; if (!(t >= 0 && R.altSeams)) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; // 의식이 끝나면 피 자국에 잉걸빛 (가운데에서 바깥으로 · 바깥은 흐리게)
    for (const [x, y, d] of R.altSeams) { const k = Math.min(1, (Math.min(t, 9) * 1.5 - (0.8 - d)) * 3); if (k <= 0) continue; const p = 0.75 + 0.25 * Math.sin(time * 4 - d * 6);
      ctx.fillStyle = `rgba(255,${110 + (d > 0.6 ? 40 : 0)},40,${Math.min(1, k * p * (0.35 + d * 0.6)).toFixed(3)})`; ctx.fillRect(x, y, 2, 2); } ctx.restore(); }
  function floorFx() { const R = G.dun && G.dun.cur; if (!isAlt(R)) return; try { if (G.stage === 1) fire1(R); else if (G.stage === 2) glow2(R); else if (G.stage === 3) glow3(R); } catch (e) { console.error(e); } }
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); if (isAlt(G.dun && G.dun.cur)) list.push({ y: -1e9, d: floorFx }); }; } // 줄눈 빛은 바닥 높이 — 캐릭터 · 소품보다 먼저 그림
  { const o = TRUTH.ents; TRUTH.ents = function (list) { o.apply(this, arguments); if (CS && CS.kind === 'walk') list.push({ y: G.player.y + 1, d: csDraw }); }; } // 보석은 주인공 바로 앞에 (깊이 정렬)

  { const o = placeSeal; placeSeal = function (s) { const D = G.dun, R = D && D.cur, had = !!D.gate; const r = o.apply(this, arguments); if (isAlt(R) && D.gate && !had && !CS) csStart('seal'); return r; }; }
  { const o = enterRoom; enterRoom = function (R) { const r = o.apply(this, arguments); try { const D = G.dun; if (isAlt(R) && G.stage === 4 && !D.bossOpen) { if (D.keys >= 2) csStart('walk'); else if (D.keys === 1) banner(STR('maps.boss_door.enterRoom.1'), STR('maps.boss_door.enterRoom.2')); } } catch (e) { console.error(e); } return r; }; }
  { const o = TRUTH.busy; TRUTH.busy = function () { if (CS && !G.trans) return true; /* v4.15 방 이동 페이드가 끝난 뒤 컷신 (페이드 중에 잡으면 화면이 검게 멈춤) */ return o.apply(this, arguments); }; }
  { const o = TRUTH.update; TRUTH.update = function (rdt) { if (CS && !G.trans) { csTick(rdt); return; } return o.apply(this, arguments); }; }
  return { cv, cs: () => CS };
})();

