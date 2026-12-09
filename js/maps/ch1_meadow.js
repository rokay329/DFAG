'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/ch1_meadow.js — v4.26 코드 재분류 (옛 world.js, stage_maps.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';


'use strict';

// 잿빛 왕관 원정대 — 04_monsters.js : 1·2·4장 몬스터와 엘리트(성채 확장, 초원 확장, 기사단, 왕도 몬스터, 모르드레드·왕비), 1장 슬라임·점액왕, 스테이지 정의

  // ↓ 06_rooms_decor.js에서 옮겨 옴 (이 파일을 불러올 때 바로 쓰임)
  function dirtCol(o, hw, x, y) {
    const t = Math.abs(o) / hw, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], d = (lv, ox, oy) => lv * 16 > B4[(((y >> 1) + oy) & 3) * 4 + (((x >> 1) + ox) & 3)];
    if (t < 0.5) { const r = Math.random(); return r < 0.04 ? '#8a8478' : r < 0.18 ? '#7e6040' : '#62482e'; }
    const lv = Math.max(0, Math.min(1, (1.4 - t) / 0.9));
    if (d(lv, 0, 0)) return Math.random() < 0.35 ? '#56402a' : '#62482e';
    if (d(lv * 0.85, 1, 2)) return Math.random() < 0.5 ? '#3e3a22' : '#3a4426';
    return null;
  }


  // ↓ 06_rooms_decor.js에서 옮겨 옴 (이 파일을 불러올 때 바로 쓰임)
  // v3.19 옛 돌길 (징검돌 자리): 폐허와 같은 돌빛의 판석 세 줄 · 군데군데 빠진 돌 · 이끼 · 금 · 틈새 풀 — 흙 오솔길과 같은 역할
  function paintPaved(g, c) {
    const L = 150, C = ['#676b60', '#565a51', '#474b44', '#3a3d39', '#1a2816'], MO = ['#3e6228', '#325220', '#26421a'], GR = ['#4a7a34', '#56883a', '#3e6a2c']; // 숲 바닥에 묻히게 폐허보다 두 단계 어둡게
    const fade = t => { const r = Math.min(1, c.fadeA ? (t - c.a) / L : 1, c.fadeB ? (c.b - t) / L : 1); return r * r * (3 - 2 * r); };
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 2, 2); };
    for (let t = c.a & ~1; t < c.b; t += 2) { const m = Math.round(c.at(t) / 2) * 2, f = fade(t); for (let o = -14; o < 16; o += 2) if (Math.random() < 0.28 * f) px(c.vert ? m + o : t, c.vert ? t : m + o, Math.random() < 0.5 ? '#2a3020' : '#34361f'); } // 돌 밑 흙 바탕
    for (let ri = 0; ri < 3; ri++) { let t = (c.a & ~1) - (ri === 1 ? 6 : ri === 2 ? 2 : 0);
      while (t < c.b - 6) { const len = 10 + 2 * randi(0, 3), f = fade(t + len / 2), m = Math.round(c.at(t + len / 2) / 2) * 2, o = -14 + ri * 10 + (Math.random() < 0.2 ? 2 : 0);
        const x = c.vert ? m + o : t, y = c.vert ? t : m + o, w = c.vert ? 8 : len, h = c.vert ? len : 8;
        if (t >= c.a && Math.random() < (ri === 1 ? 0.88 : 0.62) * (0.1 + 0.9 * f)) { const base = Math.random() < 0.3 ? 2 : 1;
          for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) { const cor = (i === 0 || i === w - 2) && (j === 0 || j === h - 2); if (cor && Math.random() < 0.6) continue; px(x + i, y + j, j === 0 || i === 0 ? C[base - 1] : (j === h - 2 || i === w - 2) ? C[base + 1] : C[base]); }
          for (let i = 2; i < w; i += 2) px(x + i, y + h, C[4]);
          const r = Math.random();
          if (r < 0.4) { const mx = x + (Math.random() < 0.5 ? 0 : w - 4), my = y + (Math.random() < 0.5 ? 0 : h - 4); px(mx, my, MO[0]); px(mx + 2, my, MO[1]); px(mx, my + 2, MO[1]); if (Math.random() < 0.5) px(mx + 2, my + 2, MO[2]); }
          else if (r < 0.5 && w >= 10 && h >= 8) { const cx0 = x + 2 * randi(1, (w >> 1) - 3); px(cx0, y + 2, C[3]); px(cx0 + 2, y + 4, C[3]); }
        } else if (t >= c.a && Math.random() < 0.6 * f) { const gx = x + 2 * randi(0, (w >> 1) - 1), gy = y + 4; g.fillStyle = pick(GR); g.fillRect(gx, gy, 1, 3); g.fillRect(gx + 1, gy - 2, 1, 4); g.fillRect(gx + 3, gy, 1, 2); }
        t += len + 2; } }
  }

  function paintMeadowCurve(g, c) {
    if (c.kind === 'stones') return paintPaved(g, c);
    const L = 150, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let t = c.a & ~1; t < c.b; t += 2) {
      if (c.clip && !c.clip(t)) continue;
      const m = Math.round(c.at(t) / 2) * 2;
      const rawFade = Math.min(1, c.fadeA ? (t - c.a) / L : 1, c.fadeB ? (c.b - t) / L : 1), f = rawFade * rawFade * (3 - 2 * rawFade);
      if (c.kind === 'stones') { if (t % 22 === 0 && Math.random() < 0.08 + 0.92 * f) gPaint(g, STONEPAD, STONEPAD_PAL, (c.vert ? m : t) - 6 + randi(-4, 4), (c.vert ? t : m) - 4 + randi(-4, 4)); continue; }
      const hw = Math.max(4, Math.round((c.kind === 'brook' ? 12 + (Math.random() < 0.3 ? 2 : 0) : 10 + (Math.random() < 0.3 ? 2 : 0)) * (c.kind === 'brook' ? 0.45 + 0.55 * f : 0.72 + 0.28 * f) / 2) * 2);
      const span = c.kind === 'brook' ? hw : Math.ceil(hw * 1.4 / 2) * 2;
      for (let o = -span - 2; o <= span; o += 2) {
        const x = c.vert ? m + o : t, y = c.vert ? t : m + o, edge = o < -hw || o >= hw;
        if (c.kind === 'brook') { g.fillStyle = edge ? (Math.random() < 0.7 ? '#4a3424' : '#2e5222') : o <= -hw + 2 ? '#0c1a2c' : Math.random() < 0.06 ? '#6a9ac0' : o > hw - 6 ? '#1c4466' : '#13304c'; g.fillRect(x, y, 2, 2); continue; }
        if (f < 1 && !(f * 16 > B4[((y >> 1) & 3) * 4 + ((x >> 1) & 3)])) continue;
        const col = dirtCol(o + 1, hw, x, y); if (col) { g.fillStyle = col; g.fillRect(x, y, 2, 2); }
      }
      if (c.kind === 'brook' && t % 40 === 0 && Math.random() < 0.6) stamp(g, DECO_MAPS.rockB, DECO, (c.vert ? m : t) - 6, (c.vert ? t : m) - 4, 2);
    }
    if (c.kind === 'brook' && !c.noBridge && CUR_ROOM && CUR_ROOM.bridges) for (const b of CUR_ROOM.bridges) { const gr = genBridge(c.vert); gPaint(g, gr, BRIDGE_PAL, b.x - gr[0].length, b.y - gr.length); }
  }


  // ↓ 06_rooms_decor.js에서 옮겨 옴 (이 파일을 불러올 때 바로 쓰임)
  function meadowCurves() {
    const st = ROOMSTYLE.path || 'wind', w = A.x1 - A.x0, h = A.y1 - A.y0, vert = h > w * 1.3, out = [];
    const doors = ROOMSTYLE.doors || [];
    if (st === 'none' && !doors.length) return out;
    // 문이 있는 방에서는 장식용 길 없음 스타일도 문 앞까지 가는 흙길로 바꾼다.
    const pathStyle = st === 'none' ? 'wind' : st;
    const kind = pathStyle === 'brook' ? 'brook' : ROOMSTYLE.pave ? 'stones' : 'dirt'; // v3.19 흙길이 기본 · 폐허(벽)나 저수지가 있는 방만 옛 돌길
    // 길·개울은 벽까지 닿지 않고 방 안에서 가늘어지며 끝난다 (ea·eb·ec = 끝에서 비우는 비율)
    const ea = ROOMSTYLE.ea != null ? ROOMSTYLE.ea : 0.12, eb = ROOMSTYLE.eb != null ? ROOMSTYLE.eb : 0.12, ec = ROOMSTYLE.ec != null ? ROOMSTYLE.ec : 0.12;
    const full = kind === 'brook'; // 개울은 맵 끝까지 이어진다
    if (kind === 'brook' && ROOMSTYLE.side) { // v0.68: 개울은 가운데가 아니라 문이 없는 벽 쪽 가장자리를 따라 흐른다
      const sd = ROOMSTYLE.side, ph = ROOMSTYLE.ph || 0;
      if (sd === 'n' || sd === 's') { const amp = Math.min(12, h * 0.035), base = sd === 's' ? A.y1 - Math.max(30, h * 0.13) : A.y0 + Math.max(34, h * 0.14); out.push({ vert: false, kind, at: x => base + Math.sin(x * 0.009 + ph) * amp + Math.sin(x * 0.025) * 3, a: A.x0 - 400, b: A.x1 + 400, fadeA: false, fadeB: false }); } // v3.19 개울이 숲 가운데서 뚝 끊기지 않게 맵 끝까지
      else { const amp = Math.min(12, w * 0.035), base = sd === 'e' ? A.x1 - Math.max(30, w * 0.11) : A.x0 + Math.max(30, w * 0.11); out.push({ vert: true, kind, at: y => base + Math.sin(y * 0.011 + ph) * amp + Math.sin(y * 0.03) * 3, a: A.y0 - 40, b: A.y1 + 400, fadeA: false, fadeB: false }); }
      return out;
    }
    const ph = ROOMSTYLE.ph || 0;
    if (vert) {
      const amp = pathStyle === 'straight' ? 5 : Math.min(22, w * 0.075), center = y => { const edge = clamp(Math.min(y - A.y0, A.y1 - y) / 140, 0, 1), env = edge * edge * (3 - 2 * edge); return CX + (Math.sin(y * 0.012 + ph) * amp + Math.sin(y * 0.028 + ph * 1.7) * 5) * env; };
      const main = { vert: true, kind, at: center, a: doors.includes('n') ? A.y0 + 10 : A.y0 + h * ea, b: doors.includes('s') ? A.y1 + 2 : A.y1 - h * eb, fadeA: true, fadeB: !doors.includes('s') }; /* v2.21 위로 가는 길은 북문에 닿기 전에 디더로 사라짐 */
      out.push(main);
      // 좌우 문에서는 문턱에서 중앙 세로길까지 짧게 연결한다.
      for (const d of ['w', 'e']) if (doors.includes(d)) {
        const x0 = d === 'w' ? A.x0 - 2 : center(CY), x1 = d === 'w' ? center(CY) : A.x1 + 2;
        out.push({ vert: false, kind, at: x => CY + Math.sin((x - x0) / Math.max(1, x1 - x0) * Math.PI) * 3, a: x0, b: x1, fadeA: false, fadeB: false });
      }
      return out;
    }
    const amp = pathStyle === 'straight' ? 5 : Math.min(22, h * 0.09), base = h > 400 ? CY + clamp(ROOMSTYLE.off || 0, -0.18, 0.18) * Math.min(120, h * 0.22) : CY;
    const center = x => { const edge = clamp(Math.min(x - A.x0, A.x1 - x) / 140, 0, 1), env = edge * edge * (3 - 2 * edge); return CY + ((base - CY) + Math.sin(x * 0.009 + ph) * amp + Math.sin(x * 0.021 + ph * 1.7) * Math.min(7, amp * 0.3)) * env; };
    const main = { vert: false, kind, at: center, a: doors.includes('w') ? A.x0 - 2 : A.x0 + w * ea, b: doors.includes('e') ? A.x1 + 2 : A.x1 - w * eb, fadeA: !doors.includes('w'), fadeB: !doors.includes('e') };
    out.push(main);
    // 위아래 문에서 주 오솔길까지 연결되는 가지길.
    for (const d of ['n', 's']) if (doors.includes(d)) {
      const xDoor = DOOR[d].x, yRoad = center(xDoor), y0 = d === 'n' ? A.y0 + 10 : yRoad, y1 = d === 'n' ? yRoad : A.y1 + 2;
      if (Math.abs(yRoad - (d === 'n' ? A.y0 : A.y1)) > 5) out.push({ vert: true, kind, at: y => xDoor + Math.sin((y - y0) / Math.max(1, y1 - y0) * Math.PI) * 3, a: y0, b: y1, fadeA: d === 'n', fadeB: false }); /* v2.21 북문 쪽 끝은 디더로 사라짐 */
    }
    return out;
  }


  // ---------- 초원 위쪽 숲: 나무를 도트로 생성 (둥근 활엽수 · 전나무 · 자작나무 · 고사목 · 단풍)
  const TREE_PAL = {
    green: { D: '#0e200c', d: '#1a3a16', l: '#2e5a22', h: '#4a7e30' },
    deep: { D: '#081610', d: '#10281a', l: '#1c4026', h: '#2c5a34' },
    autumn: { D: '#3a140c', d: '#6a2a12', l: '#a04a1a', h: '#d8883a' },
    gold: { D: '#3a2a0c', d: '#6a5014', l: '#a08020', h: '#d8c050' },
    dusk: { D: '#16122a', d: '#261e40', l: '#3a3060', h: '#584a84' },
    birch: { D: '#1e3010', d: '#36561c', l: '#5a8a2c', h: '#8ab84a' },
  };

  const TRUNK = { k: '#07070a', t: '#3a2a1c', T: '#22180e', w: '#d8d0c0', x: '#2a2420', c: '#0b0a0e', e: '#c03030' };

  function genTree(kind) {
    const Wd = kind === 'pine' ? 17 : kind === 'dead' ? 21 : kind === 'birch' ? 17 : 25, Ht = kind === 'pine' ? 34 : kind === 'dead' ? 30 : kind === 'birch' ? 34 : 32; // v2.21 잎 덩어리가 칸 밖으로 나가 좌우·위가 잘리던 것 → 칸을 넓히고 덩어리는 외곽선 1칸까지 안쪽에
    const g = Array.from({ length: Ht }, () => Array(Wd).fill('.')), cx = Math.floor(Wd / 2);
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && x < Wd - 1 && y >= 1 && y < Ht) g[y][x] = c; }; // 가장자리 1칸은 외곽선 자리
    const shade = (dx, dy, r) => { const v = (dx + dy) / (r * 1.4) + rand(-0.25, 0.25); return v < -0.55 ? 'h' : v < -0.05 ? 'l' : v < 0.5 ? 'd' : 'D'; };
    if (kind === 'dead') {
      const branch = (x, y, ang, len, dep) => {
        for (let i = 0; i < len; i++) { set(x, y, dep > 2 ? 't' : (i % 3 ? 't' : 'T')); if (dep > 2) set(x + 1, y, 'T'); x += Math.cos(ang); y += Math.sin(ang); }
        if (dep <= 0) return;
        branch(x, y, ang - rand(0.35, 0.7), len * rand(0.55, 0.75), dep - 1);
        branch(x, y, ang + rand(0.35, 0.7), len * rand(0.55, 0.75), dep - 1);
      };
      branch(cx, Ht - 1, -Math.PI / 2 + rand(-0.1, 0.1), 11, 3);
      set(cx - 2, Ht - 1, 'T'); set(cx + 2, Ht - 1, 'T');
      if (Math.random() < 0.6) { const by = randi(6, 12); for (let x = 0; x < Wd; x++) if (g[by][x] === 't' || g[by][x] === 'T') { set(x, by - 1, 'c'); set(x + 1, by - 1, 'c'); set(x, by - 2, 'c'); set(x + 1, by - 2, 'e'); break; } } // 까마귀
    } else if (kind === 'pine') {
      for (let y = Ht - 7; y < Ht; y++) { set(cx, y, 't'); set(cx + 1, y, 'T'); }
      for (let tier = 0; tier < 5; tier++) {
        const top = 1 + tier * 5, h = 9;
        for (let y = 0; y < h; y++) { const hw = Math.floor((y + 1) * (0.55 + tier * 0.08)); for (let x = -hw; x <= hw; x++) set(cx + x, top + y, x < -hw / 3 ? (y < 3 ? 'h' : 'l') : x < hw / 3 ? 'd' : 'D'); }
      }
    } else {
      const birch = kind === 'birch';
      const tH = birch ? 14 : 10;
      for (let y = Ht - tH; y < Ht; y++) { set(cx, y, birch ? 'w' : 't'); set(cx + 1, y, birch ? (y % 4 === 0 ? 'x' : 'w') : 'T'); if (!birch) set(cx - 1, y, 't'); if (birch && y % 5 === 2) set(cx, y, 'x'); }
      if (!birch) { set(cx - 2, Ht - 1, 't'); set(cx + 2, Ht - 1, 'T'); set(cx + 3, Ht - 1, 'T'); }
      const blobs = [], n = birch ? 3 : randi(4, 6);
      { const r0 = birch ? rand(4, 5) : rand(5.5, 7.5); blobs.push({ x: cx + 0.5 + rand(-1, 1), y: Math.max(r0 + 1, Ht - tH - r0 * 0.6), r: r0 }); } // v1.53 첫 덩어리는 줄기 끝에 붙이고
      for (let i = 1; i < n; i++) { const p = pick(blobs), r = birch ? rand(3.5, 5) : rand(4.5, 7.5), a = -Math.PI / 2 + rand(-1.3, 1.3) * (birch ? 0.6 : 1), d = p.r * rand(0.45, 0.85); // 나머지는 이미 있는 덩어리에 겹쳐 이어 붙여 잎이 떨어져 보이지 않게
        blobs.push({ x: clamp(p.x + Math.cos(a) * d, r + 1, Wd - 2 - r), y: Math.max(r + 1, p.y + Math.sin(a) * d), r }); }
      for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) for (const b of blobs) {
        const dx = x - b.x, dy = y - b.y;
        if (dx * dx + dy * dy <= b.r * b.r) { set(x, y, shade(dx, dy, b.r)); break; }
      }
      if (!birch) for (let i = 0; i < 3; i++) set(cx + randi(-1, 2), Ht - tH - randi(0, 2), 'T'); // 가지 틈
    }
    // 윤곽선
    const out = g.map(r => r.slice());
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) if (g[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b] && g[y + b][x + a] && g[y + b][x + a] !== '.')) out[y][x] = 'k';
    return out.map(r => r.join(''));
  }

  const mixHex = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A1 = p(a), B1 = p(b); return '#' + A1.map((v, i) => Math.round(v + (B1[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // 숲과 풀밭이 만나는 곳: 들쭉날쭉한 디더링 그늘 (나무보다 먼저)
  function paintForestShadow(g) {
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let x = 0; x < W; x += 2) {
      const depth = 30 + Math.sin(x * 0.045) * 8 + Math.sin(x * 0.13 + 1) * 5 + rand(-3, 3);
      for (let y = A.y0 - 30; y < A.y0 + depth; y += 2) {
        const t = (y - (A.y0 - 30)) / (depth + 30), lv = Math.pow(1 - t, 1.3) * 0.95;
        if (lv * 16 > B[((y >> 1) & 3) * 4 + ((x >> 1) & 3)]) { g.fillStyle = t < 0.35 ? '#0a1408' : '#12200e'; g.fillRect(x, y, 2, 2); }
      }
    }
  }

  // 나무 밑동 앞쪽 덤불·고사리·키 큰 풀·뿌리 (나무 다음에)
  function paintUndergrowth(g) {
    for (let x = -10; x < W; x += randi(10, 22)) {
      const y = A.y0 + 8 + randi(0, 2) * 2, r = Math.random(); // v3.25 위쪽 울타리 발치(울타리 아래 끝 A.y0+6) 바로 아래 몇 px에만 — 울타리 뒤 · 울타리에 겹쳐 나오지 않게
      if (r < 0.3) stamp(g, DECO_MAPS.bush, Object.assign({}, DECO, { m: pick(['#1e3a18', '#24401c']), M: pick(['#2e5222', '#36602a']), r: pick(['#8a2030', '#5a3a7a', '#2e5222']) }), x, y, 2, Math.random() < 0.5);
      else if (r < 0.55 && G) gPaint(g, genFern(), { m: '#24401c', M: '#3e6a2c', d: '#16280f' }, x - 8, y);
      else if (r < 0.85) stamp(g, DECO_MAPS[pick(['tuft1', 'tuft2', 'tuft3'])], Object.assign({}, DECO, { m: '#2e5222', M: '#4a7a34' }), x, y + 2, 2, Math.random() < 0.5);
      else { g.fillStyle = '#22180e'; for (let k = 0; k < randi(3, 6); k++) g.fillRect((x + k * 2) & ~1, (y + 4 + (k % 2) * 2) & ~1, 2, 2); }
    }
  }

  // 나무 그림 풀: 종류·색·어둡기마다 4가지 모양을 한 번만 만들어 두고 찍는다 (방에 들어갈 때마다 수백 그루를 칸 단위로 새로 그리면 프레임이 끊김)
  const TREE_POOL = new Map();

  function treeCv(kind, palK, dimCol, dim, v) {
    const key = kind + '|' + palK + '|' + dimCol + dim + '|' + v; let c = TREE_POOL.get(key);
    if (!c) { const kk = kind + '|' + v; let map = TREE_POOL.get(kk); if (!map) { map = withSeed(7919 * (v + 1) + kind.length * 131 + kind.charCodeAt(0), () => genTree(kind)); TREE_POOL.set(kk, map); }
      const pal = Object.assign({}, TRUNK, TREE_PAL[palK]); if (dim) for (const k in pal) pal[k] = mixHex(pal[k], dimCol, dim);
      const [cv2, g2] = mkCanvas(map[0].length * 2, map.length * 2); map.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const ch = r[xx]; if (ch === '.' || !pal[ch]) continue; g2.fillStyle = pal[ch]; g2.fillRect(xx * 2, yy * 2, 2, 2); } });
      c = cv2; TREE_POOL.set(key, c); }
    return c;
  }

  function stampTree(g, c, x, y, flip) { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); }

  // v2.21 문으로 이어지는 길 위에는 나무를 두지 않음 (나무 그림 사각형이 길 폭 ±20px과 겹치면 건너뜀)
  function onDoorPath(tx, ty, w, h) {
    const R = CUR_ROOM, D = R && G ? R.doors : null; if (!D) return false;
    const open = d => D[d] != null && !(R.crack && R.crack.dir === d && !R.crack.broken), PW = 20;
    if (open('s') && tx < DOOR.s.x + PW && tx + w > DOOR.s.x - PW && ty + h > A.y1) return true;
    if (open('w') && tx < A.x0 && ty < DOOR.w.y + PW && ty + h > DOOR.w.y - PW) return true;
    if (open('e') && tx + w > A.x1 && ty < DOOR.e.y + PW && ty + h > DOOR.e.y - PW) return true;
    return false;
  }

  // v3.19 개울이 숲을 지날 때: 숲 구간의 개울은 나무보다 먼저 그리고(앞쪽 나무가 개울을 가림), 물에 밑동이 잠기는 나무는 세우지 않음
  function brookCurve() { if (typeof ROOMSTYLE === 'undefined' || !ROOMSTYLE || ROOMSTYLE.path !== 'brook' || !ROOMSTYLE.side) return null; const c = meadowCurves()[0]; return c && c.kind === 'brook' ? c : null; }

  const brookIn = (c, t) => c.vert ? t >= A.y0 - 20 && t <= A.y1 + 12 : t >= A.x0 - 12 && t <= A.x1 + 12;
 // 방 안 구간 (울타리 포함)
  const brookWet = (c, x, y) => Math.abs((c.vert ? x : y) - c.at(c.vert ? y : x)) < 20;

  function paintTreeline(g) {
    const bk = brookCurve(); if (bk && bk.vert) paintMeadowCurve(g, Object.assign({}, bk, { clip: t => t < A.y0 - 20, noBridge: true }));
    const row = (yBase, dim, step) => {
      for (let x = -20; x < W + 20; x += randi(step[0], step[1])) {
        const r = Math.random(), kind = r < 0.45 ? 'round' : r < 0.8 ? 'pine' : 'dead'; // v3.20 숲 줄에서도 자작나무(흰 줄기) 삭제
        const palK = kind === 'pine' ? (Math.random() < 0.5 ? 'deep' : 'green') : kind === 'birch' ? 'birch' : kind === 'dead' ? 'green' : pick(['green', 'green', 'deep', 'autumn', 'gold', 'dusk']);
        const c = treeCv(kind, palK, '#140e22', dim, randi(0, 3)), y = Math.max(12, yBase - c.height + randi(-6, 6)); // v2.21 바닥 캔버스 위 끝(카메라 최상단)에서 나무 꼭대기가 잘리지 않게
        if (onDoorPath(x - c.width * 0.2, y, c.width * 0.4, c.height)) continue; // 잎 가운데 40%만 판정
        if (bk && bk.vert && !dim && brookWet(bk, x, y + c.height)) continue;
        stampTree(g, c, x - c.width / 2, y, Math.random() < 0.5);
      }
    };
    row(A.y0 - 26, 0.5, [16, 26]);   // 뒷줄 (어둡게 깔린다)
    row(A.y0 + 4, 0, [26, 40]);      // 앞줄
    // v3.20 뿌리 쪽 덤불 삭제 — 위쪽 울타리 뒤로 덤불이 비치지 않게 (덤불은 울타리 앞에만 듬성듬성)
  }

  function paintMeadowProps(g) {
    if (G) withDecor(g, CUR_ROOM, () => paintMeadowDecor(g, CUR_ROOM));
    // v3.26 울타리는 「한 묶음」 단위: 모서리 기둥(세로 울타리 자리)이나 문 자리 기둥에서 시작해 반드시 기둥으로 끝남
    //   칸(기둥 + 가로대)을 무작위로 끊어 늘어놓지 않음 — 부러진 가로대(fenceB) · 가로대 끝이 허공에 걸린 칸 없음, 간격은 22px 이하로 고르게 맞춤
    const DR = CUR_ROOM && G ? CUR_ROOM.doors : {}, WP = woodPal(), XL = A.x0 - 10, XR = A.x1 + 2;
    const POST = DECO_MAPS.fenceP || (DECO_MAPS.fenceP = DECO_MAPS.fenceD.map(r => r.slice(0, 4))); // 가로대 없는 기둥
    const runs = (a, b, gap) => gap == null ? [[a, b]] : [[a, gap - 32], [gap + 22, b]].filter(([p, q]) => q - p >= 8);
    const hRun = (x0, x1, y, both, tufts) => { // x0 · x1 = 처음 · 마지막 기둥 자리
      const n = Math.max(1, Math.ceil((x1 - x0) / 22)), st = (x1 - x0) / n, put = both ? stampBoth : stamp;
      for (let i = 0; i < n; i++) { const x = Math.round((x0 + st * i) / 2) * 2; put(g, DECO_MAPS[Math.random() < 0.15 ? 'fenceC' : 'fenceA'], WP, x, y, 2);
        if (tufts && Math.random() < 0.6) put(g, DECO_MAPS[pick(['tuft1', 'tuft2'])], DECO, x + rand(-2, 4), A.y1 + 2, 2); }
      put(g, POST, WP, Math.round(x1 / 2) * 2, y, 2); }; // 끝 기둥
    // 아래쪽 가로 울타리 (캐릭터 앞 레이어에도) · 위쪽 가로 울타리 (북쪽 문 자리는 비움)
    for (const [p, q] of runs(XL, XR, DR.s != null ? DOOR.s.x : null)) hRun(p, q, A.y1 - 16, true, true);
    for (const [p, q] of runs(XL, XR, DR.n != null ? DOOR.n.x : null)) hRun(p, q, A.y0 - 18, false, false);
    // v3.19 위쪽 울타리 발치의 덤불 · 풀은 울타리 위로 올라오게 (울타리를 찍은 뒤에 한 번 더)
    for (let x = A.x0 - 4 + randi(0, 30); x < A.x1 - 8; x += randi(40, 90)) { if (DR.n != null && x + 16 > DOOR.n.x - 30 && x < DOOR.n.x + 30) continue; stamp(g, DECO_MAPS[pick(['bush', 'bush', 'tuft1', 'tuft2'])], Object.assign({}, DECO, { m: '#1e3a18', M: '#2e5222', r: pick(['#8a2030', '#4a3070']) }), x, A.y0 + 8 + randi(0, 2) * 2, 2, Math.random() < 0.5); } // v3.20 울타리 줄에 겹치지 않게 울타리 발치 앞으로 내림 · v3.25 울타리 아래 끝(A.y0+6) 밑으로
    // 양옆 세로 울타리 — 위쪽 모서리 기둥 아래에서 시작해 아래쪽 모서리 기둥까지 이어지고, 옆문 자리는 기둥으로 끝맺음
    { const VP = DECO_MAPS.fenceVp || (DECO_MAPS.fenceVp = DECO_MAPS.fenceV.slice(0, 5)), Y0 = A.y0 + 8, Y1 = A.y1 - 16;
      const vRun = (x, y0, y1, endPost) => { const n = Math.max(1, Math.ceil((y1 - y0) / 22)), st = (y1 - y0) / n;
        for (let i = 0; i < n; i++) stamp(g, DECO_MAPS[Math.random() < 0.2 ? 'fenceVo' : 'fenceV'], WP, x, Math.round((y0 + st * i) / 2) * 2, 2);
        if (endPost) stamp(g, VP, WP, x, Math.round(y1 / 2) * 2, 2); };
      for (const [x, open] of [[XL, DR.w != null], [XR, DR.e != null]]) {
        if (!open) { vRun(x, Y0, Y1, false); continue; } // 아래 끝은 가로 울타리 모서리 기둥이 받음
        vRun(x, Y0, CY - 34, true); vRun(x, CY + 24, Y1, false); } }
  }


  // ---------- 초원 배경
  // 초원 흙길의 중심선: 넓은 방은 아래쪽으로 굽이치고, 좁은 오솔길은 가운데를 따라 흐른다
  let CUR_ROOM = null, ROOMSTYLE = { path: 'wind', wall: null };

  function meadowPath() {
    const w = A.x1 - A.x0, h = A.y1 - A.y0;
    if (h > w * 1.3) { const amp = Math.min(40, w * 0.14); return { vert: true, at: y => CX + Math.sin(y * 0.012) * amp + Math.sin(y * 0.03) * 4 }; }
    const amp = Math.min(70, h * 0.13), base = h > 400 ? CY + Math.min(120, h * 0.22) : CY;
    return { vert: false, at: x => base + Math.sin(x * 0.007) * amp + Math.sin(x * 0.02) * Math.min(8, amp * 0.3) };
  }

  // 전투장 바깥: 어두운 숲 (도트 나무를 촘촘히 세우고 멀수록 디더링으로 어둡게)
  // 1장 아래쪽 울타리·숲 나무는 캐릭터보다 앞에 보여야 한다 — 바닥과 같은 그림을 투명한 앞 레이어에도 찍어, 캐릭터·몬스터를 그린 뒤 위에 덮는다
  const [frontM, ffg] = mkCanvas(W, H);

  let FRONT_ON = false;

  function stampBoth(g, map, pal, x, y, sc, flip) { stamp(g, map, pal, x, y, sc, flip); if (g === fmg) stamp(ffg, map, pal, x, y, sc, flip); }

  function paintForestBorder(g) {
    g.fillStyle = '#0a140a';
    g.fillRect(0, A.y0 + 12, A.x0 - 4, H); g.fillRect(A.x1 + 4, A.y0 + 12, W - A.x1, H); g.fillRect(0, A.y1 + 4, W, H - A.y1); // v2.21 위쪽 나무 줄 밑동을 덮어 잘라먹지 않게 A.y0+12부터
    g.fillStyle = '#070d07'; { const F = 96; if (A.x0 - F > 0) g.fillRect(0, A.y0 + 12, A.x0 - F, H); g.fillRect(A.x1 + F, A.y0 + 12, W, H); g.fillRect(0, A.y1 + F, W, H); } // 먼 숲 바닥은 한 단계 더 어둡게 (망점 없이)
    if (CUR_ROOM && G) paintMeadowDoorPaths(g, CUR_ROOM); // 문 길은 숲 나무보다 먼저
    const bk = brookCurve(); if (bk) paintMeadowCurve(g, Object.assign({}, bk, { clip: t => !brookIn(bk, t) && (!bk.vert || t > A.y1), noBridge: true }));
    const pts = [];
    const band = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y += 30) for (let x = x0; x < x1; x += 26) pts.push({ x: x + rand(-8, 8), y: y + rand(-8, 8) }); };
    band(Math.min(A.x0 - 230, -10), A.x0 - 6, A.y0 + 10, A.y1 + 200); band(A.x1 + 10, Math.max(A.x1 + 240, W + 10), A.y0 + 10, A.y1 + 200); /* v2.21 좁은 방에서도 화면 끝까지 숲이 차게 */ band(A.x0 - 6, A.x1 + 10, A.y1 + 30, A.y1 + 200);
    const D0 = CUR_ROOM && G ? CUR_ROOM.doors : {}, onDoor = p => (D0.s != null && Math.abs(p.x - DOOR.s.x) < 26 && p.y > A.y1) || (D0.w != null && Math.abs(p.y - CY) < 26 && p.x < A.x0) || (D0.e != null && Math.abs(p.y - CY) < 26 && p.x > A.x1);
    pts.sort((a, b) => a.y - b.y);
    for (const p of pts) {
      if (onDoor({ x: p.x, y: p.y - 20 })) continue;
      const kind = pick(['round', 'round', 'pine', 'pine', 'dead']), palK = kind === 'pine' ? 'deep' : pick(['deep', 'dusk', 'green']);
      const dx = p.x < A.x0 ? A.x0 - p.x : p.x > A.x1 ? p.x - A.x1 : 0, dy = p.y > A.y1 ? p.y - A.y1 : 0, d = Math.max(dx, dy); // 멀수록 어둡게: 나무 색 자체를 5단계로 (망점으로 덮으면 화면이 움직일 때 우글거림)
      const dim = +(Math.round(clamp((d - 12) / 150, 0, 1) * 5) / 5 * 0.78 + 0.1).toFixed(3), c = treeCv(kind, palK, '#050905', dim, randi(0, 3));
      const fl = Math.random() < 0.5; let tx = p.x - c.width / 2, ty = p.y - c.height;
      // 울타리 안쪽(놀이 공간)으로 가지가 넘어오지 않게 밀어냄: 양옆은 세로 울타리 바깥, 아래는 가로 울타리 아래
      if (p.x < A.x0) tx = Math.min(tx, A.x0 - 12 - c.width); else if (p.x > A.x1) tx = Math.max(tx, A.x1 + 12); else ty = Math.max(ty, A.y1 + 10);
      ty = Math.max(ty, 12); // v2.21 위 끝에서 꼭대기가 잘리지 않게
      if (onDoorPath(tx + c.width * 0.3, ty + c.height * 0.2, c.width * 0.4, c.height * 0.8)) continue;
      if (bk && brookWet(bk, tx + c.width / 2, ty + c.height - 4)) continue;
      stampTree(g, c, tx, ty, fl);
      if (g === fmg && ty + c.height > A.y1 + 6) stampTree(ffg, c, tx, ty, fl); // 아래쪽 숲 나무는 앞 레이어에도
    }
  }

  const [floorM, fmg] = mkCanvas(W, H);

  function paintMeadowFloor(g) {
    if (g === fmg) { ffg.clearRect(0, 0, W, H); FRONT_ON = true; }
    const sky = dLinear(g, 0, 0, 0, A.y0); sky.addColorStop(0, '#1e1830'); sky.addColorStop(0.55, '#4a2e48'); sky.addColorStop(1, '#8a5040');
    g.fillStyle = sky.p(g, 0, 0, W, A.y0, 14); g.fillRect(0, 0, W, A.y0);
    // 지는 해
    g.fillStyle = 'rgba(255,170,90,.5)'; g.beginPath(); g.arc(CX + 100, A.y0 - 34, 22, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,200,120,.8)'; g.beginPath(); g.arc(CX + 100, A.y0 - 34, 14, 0, TAU); g.fill();
    g.fillStyle = '#1e3018'; g.fillRect(0, A.y0 - 40, W, H);
    { const cols = ['#24401c', '#2a4820', '#22401a'], n = Math.floor(11000 * (W * (H - A.y0)) / (1152 * 630) / 3); // 색마다 한 번에 칠함 (점마다 색을 바꾸면 느림)
      for (const c of cols) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) g.rect(randi(0, W), randi(A.y0 - 40, H), randi(1, 3), 1); g.fill(); } }
    for (let i = 0; i < 16; i++) { const x = rand(A.x0, A.x1), y = rand(A.y0, A.y1), r = rand(20, 60); const gr = dRadial(g, x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(90,130,50,.18)'); gr.addColorStop(1, 'rgba(90,130,50,0)'); g.fillStyle = gr.p(g); g.fillRect(x - r, y - r, r * 2, r * 2); }
    // 풀 무더기
    for (let i = 0; i < 420 * (A.x1 - A.x0) * (A.y1 - A.y0) / 540000; i++) {
      const x = randi(A.x0 - 20, A.x1 + 20), y = randi(A.y0, A.y1 + 20);
      g.fillStyle = pick(['#4a7a34', '#56883a', '#3e6a2c', '#68984a']);
      g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y - 1, 1, 3); g.fillRect(x + 2, y + 1, 1, 1);
    }
    // 들꽃
    for (let i = 0; i < 36; i++) { const x = randi(A.x0, A.x1), y = randi(A.y0, A.y1); g.fillStyle = '#3e6a2c'; g.fillRect(x, y + 1, 1, 2); g.fillStyle = pick(['#e8e0c0', '#e0c040', '#b080e0', '#e07090', '#f0f0f0']); g.fillRect(x, y, 1, 1); if (Math.random() < 0.4) { g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); } }
    paintForestShadow(g);
    paintTreeline(g);
    paintUndergrowth(g);
    paintForestBorder(g);
    paintMeadowProps(g);
    // 길을 마지막에 그려 잔디·꽃·덤불이 덮거나 끊어 보이지 않게 한다.
    for (const c of meadowCurves()) paintMeadowCurve(g, c.kind === 'brook' && ROOMSTYLE.side ? Object.assign({}, c, { clip: t => brookIn(c, t) }) : c);
    nightGrade(g); if (g === fmg) nightGrade(ffg);
  }

  // v3.23 밤 공기: 풀(초록)과 흙(갈색)만 골라 푸른 초록 · 낮은 채도로 옮김. 꽃 · 돌 · 물 등 다른 색은 그대로. window.NIGHT_GROUND = false면 끔
  const NG_LUT = new Map();
 // v4.11 색마다 한 번만 계산 (방 진입 때 바닥 전체를 칸마다 HSV 변환하던 것 → 같은 색은 결과 재사용)
  function nightGradeCol(r0, g0, b0) {
    const r = r0 / 255, gg = g0 / 255, b = b0 / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn; if (dl < 0.04) return -1;
    let hh = mx === r ? ((gg - b) / dl) % 6 : mx === gg ? (b - r) / dl + 2 : (r - gg) / dl + 4; hh *= 60; if (hh < 0) hh += 360; let s = dl / mx, v = mx;
    if (hh >= 55 && hh <= 175) { hh += (158 - hh) * 0.55; s *= 0.62; v *= 0.9; } // 풀 · 이끼 · 나뭇잎
    else if (hh >= 12 && hh < 55 && s < 0.85) { hh += (hh < 40 ? 6 : 0); s *= 0.55; v *= 0.86; } // 흙 · 마른 풀 · 나무 밑동
    else return -1;
    const C = v * s, X = C * (1 - Math.abs((hh / 60) % 2 - 1)), m = v - C, k = Math.floor(hh / 60) % 6, rr = [C, X, 0, 0, X, C][k], g2 = [X, C, C, X, 0, 0][k], b2 = [0, 0, X, C, C, X][k];
    return (Math.round((rr + m) * 255) << 16) | (Math.round((g2 + m) * 255) << 8) | Math.round((b2 + m) * 255);
  }

  function nightGrade(g) { if (window.NIGHT_GROUND === false) return; const c = g.canvas, w = c.width, h = c.height; let id; try { id = g.getImageData(0, 0, w, h); } catch (e) { return; }
    const u = new Uint32Array(id.data.buffer); let lastK = -1, lastV = 0; // v4.11 32비트로 한 칸씩 · 같은 색이 이어지면 바로 재사용
    for (let i = 0; i < u.length; i++) { const k = u[i]; if (!(k >>> 24)) continue; if (k === lastK) { if (lastV) u[i] = lastV; continue; }
      let v = NG_LUT.get(k); if (v === undefined) { const col = nightGradeCol(k & 255, (k >> 8) & 255, (k >> 16) & 255); v = col < 0 ? 0 : ((k & 0xff000000) | ((col & 255) << 16) | (col & 0xff00) | ((col >> 16) & 255)) >>> 0; NG_LUT.set(k, v); }
      lastK = k; lastV = v; if (v) u[i] = v; }
    g.putImageData(id, 0, 0); }

  paintMeadowFloor(fmg);


// ================================================================ v3.19 1장 숲의 폐허: 이끼 낀 돌담 · 한 면이 무너져 열린 폐허 · 떨어져 나온 돌 · 둥근 나무 (2px 칸 · 왼쪽 위 빛 · 붙은 그림자 · 외곽선) — FP(11_altar_forge.js)의 도트 도우미를 씀
const RUIN1 = (() => {
  const { Spr, render, shadow, hh, bay } = FP, K = '#0b0a0e';
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sm = v => v * v * (3 - 2 * v), a = (i, j) => hh(xi + i, yi + j, s); return (a(0, 0) * (1 - sm(fx)) + a(1, 0) * sm(fx)) * (1 - sm(fy)) + (a(0, 1) * (1 - sm(fx)) + a(1, 1) * sm(fx)) * sm(fy); };
  // 둥근 덩이 하나 (잎 · 바위 공용): 왼쪽 위 빛, 가장자리는 들쭉날쭉
  function blob(S, cx, cy, rx, ry, pal, seed, opt = {}) { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), rr = 1 + (opt.bump || 0.12) * (vn(a * 2.2 + seed, 0, seed) - 0.5) * 2, dx = (x + 0.5 - cx) / (rx * rr), dy = (y + 0.5 - cy) / (ry * rr), d2 = dx * dx + dy * dy; if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2), b = -0.5 * dx - 0.62 * dy + 0.6 * nz; let k = Math.floor((0.95 - b) * (pal.length - 0.6) * 0.8 + (opt.shift ?? 1.3) + (opt.noDither ? 0 : bay(x, y) - 0.5) * 0.9); if (opt.clump && vn(x / 2.4, y / 2.4, seed + 7) > 0.66) k--; k = Math.max(0, Math.min(pal.length - 1, k)); S.set(x, y, pal[k]); } }
  const LEAF = ['#5e8e3a', '#46722e', '#345a24', '#26461c', '#1a3414', '#10240e'];
  // ---------------------------------------------------------------- 1장 둥근 나무: 잎 뭉치 다섯 (보라 · 위 밝음) · 줄기 결 · 뿌리 퍼짐
  function tree(seed = 5, pal, kind = 'dusk') { const S = Spr(31, 40); const PU = pal || ['#8270bc', '#62529c', '#4a3e80', '#362c66', '#26204c', '#181436'];
    const B = ['#8a6844', '#6a4c30', '#523822', '#3c2818', '#2a1a10'];
    // 줄기: 아래로 갈수록 굵어짐 · 왼쪽 밝은 선 · 오른쪽 그늘 · 끊어진 세로 결 · 옹이 · 잎 밑 그늘
    for (let y = 20; y < 38; y++) { const hw = y > 34 ? 3 : y > 26 ? 2.5 : 2, l = Math.round(15 - hw), r = Math.round(15 + hw); for (let x = l; x <= r; x++) { let c = x === l ? B[0] : x >= r - 1 ? (x === r ? B[4] : B[3]) : B[1]; if (x > l && x < r - 1 && hh(x, y >> 2, seed) < 0.38 && y % 4 !== 0) c = B[2]; if (y < 24) c = x === l ? B[2] : B[4]; S.set(x, y, c); } }
    for (const [x, y, c] of [[15, 29, B[4]], [14, 29, B[3]], [15, 30, B[3]], [15, 28, B[0]], [14, 33, B[4]], [16, 26, B[4]]]) S.set(x, y, c); // 옹이 · 갈라진 틈
    for (const [x, y, c] of [[11, 37, B[1]], [10, 38, B[1]], [11, 38, B[2]], [12, 38, B[2]], [9, 38, B[0]], [12, 37, B[0]], [19, 37, B[3]], [20, 38, B[3]], [19, 38, B[4]], [21, 38, B[4]], [18, 38, B[3]], [14, 38, B[2]], [15, 38, B[3]], [16, 38, B[4]]]) S.set(x, y, c); // 뿌리 셋
    const jt = (i, k) => (hh(i, k, seed) - 0.5) * 1.8;
    const BL = [[15, 8, 8.5, 6.5], [7.5, 12, 7, 6], [23, 12.5, 7.2, 6.2], [15, 14.5, 6.5, 4.5], [5.5, 19, 5.2, 4.2], [25.5, 19.5, 5.4, 4.4], [11, 3.5, 4.6, 3.2], [19.5, 3, 4.2, 3], [2.8, 14.5, 3, 2.6], [28.2, 15, 3, 2.6], [11, 20, 3.6, 2.8], [20, 20.5, 3.4, 2.6]].map((b, i) => [b[0] + jt(i, 1), b[1] + jt(i, 2) * 0.6, b[2], b[3]]).sort((a, b) => a[1] - b[1]);
    for (let y = 12; y < 23; y++) for (let x = 9; x < 22; x++) if (Math.abs(x - 15) < (24 - y) * 0.9) S.set(x, y, PU[5]); // 잎 안쪽 어둠 (가지가 비치는 자리)
    for (const [cx, cy, rx, ry] of BL) { for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) { const dx = (x + 0.5 - cx) / (rx + 1.3), dy = (y + 0.5 - cy) / (ry + 1.3); if (dx * dx + dy * dy <= 1 && S.has(x, y) && PU.includes(S.get(x, y))) S.set(x, y, PU[5]); } // 뭉치 사이 그늘 테
      blob(S, cx, cy, rx, ry, PU, seed + cx, { clump: true, shift: 1.0 }); }
    for (let k = 0; k < 5; k++) { for (const [x, y, c] of [[12 - k, 22 - k, B[1]], [13 - k, 22 - k, B[3]], [18 + k, 22 - k, B[2]], [19 + k, 22 - k, B[4]]]) if (k < 3 || !S.has(x, y) || S.get(x, y) === PU[5]) S.set(x, y, c); } // 어둠 위로 보이는 가지
    for (const [cx, cy, rx, ry] of BL) { // 잎 뭉치마다: 왼쪽 위 밝은 잎 점 · 아래 가장자리 삐죽 잎
      for (let i = 0; i < 4; i++) { const x = Math.round(cx - rx * 0.55 + hh(i, cx | 0, seed) * rx * 0.8), y = Math.round(cy - ry * 0.75 + hh(cx | 0, i, seed) * ry * 0.6); if (S.has(x, y) && S.has(x, y - 1)) { S.set(x, y, PU[0]); if (i & 1) S.set(x + 1, y, PU[0]); S.set(x + 1, y + 1, PU[2]); } }
      for (let i = 0; i < 3; i++) { const x = Math.round(cx - rx * 0.7 + hh(i + 5, cx | 0, seed) * rx * 1.4); let y = Math.round(cy + ry * 0.4); while (S.has(x, y) && PU.includes(S.get(x, y)) && y < 26) y++; if (y < 26 && y > 14 && !S.has(x, y + 1)) S.set(x, y, PU[4]); } }
    if (kind === 'dusk') for (let i = 0; i < 7; i++) { const x = 3 + Math.floor(hh(i, 11, seed) * 25), y = 2 + Math.floor(hh(i, 12, seed) * 18); if (S.has(x, y) && S.has(x + 1, y + 1)) { S.set(x, y, '#d8c8f8'); S.set(x + 1, y + 1, '#a890dc'); } } // 연보라 꽃
    if (kind === 'green') for (let i = 0; i < 4; i++) { const x = 4 + Math.floor(hh(i, 11, seed) * 23), y = 8 + Math.floor(hh(i, 12, seed) * 12); if (S.has(x, y) && S.has(x, y + 1)) { S.set(x, y, '#d84a3a'); S.set(x, y + 1, '#9a2a24'); } } // 붉은 열매
    if (kind === 'autumn') for (const [x, y] of [[7, 38], [23, 38], [25, 39], [5, 39]]) { S.set(x, y, PU[0]); S.set(x + 1, y, PU[2]); } // 떨어지는 잎 · 바닥 낙엽
    shadow(S, 3, 2, 2); return render(S); }
  // ---------------------------------------------------------------- 바위 (1장 이끼 / 3장 붉은 흙빛): 모난 면 셋 (윗면 밝음 · 왼쪽 중간 · 오른쪽 그늘) · 금 · 이끼
  function rock(wPx, hPx, kind = 'moss', seed = 1) { const w = Math.round(wPx / 2), h = Math.round(hPx / 2), S = Spr(w, h);
    const C = kind === 'ruin' ? ['#8e9088', '#74766f', '#5c5e5a', '#484a4a', '#34353a'] : kind === 'moss' ? ['#b4b0bc', '#94909e', '#76727e', '#5a5664', '#423e4a'] : ['#b4a08c', '#94806e', '#766454', '#5a4a3e', '#42362c'];
    const cx = w / 2, cy = h * 0.58, rx = w / 2 - 0.5, ry = h * 0.58 - 0.3;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), rr = 1 + 0.1 * (Math.round(vn(a * 1.6, 1, seed) * 4) / 4 - 0.5), dx = (x + 0.5 - cx) / (rx * rr), dy = (y + 0.5 - cy) / (ry * rr); if (dx * dx + dy * dy > 1) continue;
      const topFace = dy < -0.15 + dx * 0.15, k = topFace ? (dx < 0.2 ? 0 : 1) : dx < -0.25 ? 2 : dx < 0.35 ? 3 : 4; let c = C[k];
      if (!topFace && y === Math.round(cy - ry * 0.15 + (x - cx) * 0.15 * ry / rx) + 1) c = C[Math.min(4, k + 1)]; // 윗면 모서리 아래 그늘선
      S.set(x, y, c); }
    for (let i = 0; i < 3; i++) { let x = Math.round(cx + (hh(i, 1, seed) - 0.3) * w * 0.5), y = Math.round(cy - ry * 0.3); for (let k = 0; k < 4; k++) { if (S.has(x, y)) S.set(x, y, C[4]); x += hh(i, k, seed) < 0.5 ? 1 : 0; y++; } } // 금
    if (kind === 'ruin') { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!S.has(x, y) || S.has(x, y - 1)) continue; if (x < w * 0.55 && hh(x >> 1, 3, seed) < 0.6) { S.set(x, y, '#456c2c'); if (S.has(x, y + 1) && hh(x, 4, seed) < 0.5) S.set(x, y + 1, '#28461c'); } } }
    else if (kind === 'moss') for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!S.has(x, y) || S.has(x, y - 1)) continue; if (x < w * 0.6 && hh(x >> 1, 3, seed) < 0.7) { S.set(x, y, '#5e8a44'); if (S.has(x, y + 1) && hh(x, 4, seed) < 0.5) S.set(x, y + 1, '#3e6a30'); } } // 윗선 이끼
    else for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { if (!S.has(x, y) || S.has(x, y - 1)) continue; if (hh(x, 5, seed) < 0.25) S.set(x, y, '#8a3a2a'); } // 붉은 흙 · 마른 피
    shadow(S, 2, 2, 2); return render(S); }
  // ---------------------------------------------------------------- 1장 이끼 낀 폐허 (세로 · 가로 돌담 = 통짜 블록 / 큰 덩어리 = 벽만 남고 한쪽이 무너져 열린 폐허 · 바닥은 비워 숲 바닥이 보임)
  function ruinBlock(wPx, hPx, seed = 1) { const HH = 12, W = Math.round(wPx / 2), T = Math.round(hPx / 2), H = T + HH, S = Spr(W, H, 6);
    const C = ['#8e9088', '#74766f', '#5c5e5a', '#484a4a', '#34353a', '#222328'], MO = ['#456c2c', '#365824', '#28461c', '#1c3416', '#12240f'], WD = ['#9a7650', '#74543a', '#523a26', '#36261a'];
    const big = W >= 40, hollow = W >= 40 && T >= 30, wt = 5, IH = 7, sw = big ? 12 : Math.max(6, Math.round(W / 2)), sh = big ? 8 : 7;
    const cut = new Set(), corner = Math.floor(hh(seed, 1, 5) * 3), cs = big ? 6 : 3;
    for (let x = 0; x < W; x++) { const n = hh(x >> 1, 2, seed) < 0.22 ? 1 + (hh(x >> 1, 3, seed) < 0.4 ? 1 : 0) : 0; for (let y = 0; y < n; y++) cut.add(x + ',' + y); }
    if (corner < 2) for (let y = 0; y < cs; y++) for (let x = 0; x < cs - y + (hh(y, 4, seed) < 0.5 ? 1 : 0); x++) cut.add((corner ? W - 1 - x : x) + ',' + y);
    const topC = (x, y) => { const row = Math.floor(y / sh), ox = (row & 1) ? sw >> 1 : 0, lx = (x + ox) % sw, ly = y % sh, id = Math.floor((x + ox) / sw) + row * 13; let c = hh(id, 6, seed) < 0.3 ? C[2] : C[1]; if (lx === 0 || ly === 0) c = C[3]; else if (lx === 1 || ly === 1) c = C[0]; return c; };
    const faceC = (x, r) => { const row = Math.floor(r / 6), ox = (row & 1) ? 6 : 0, lx = (x + ox) % 12, ly = r % 6, id = Math.floor((x + ox) / 12) + row * 7; let c = hh(id, 7, seed) < 0.3 ? C[4] : C[3]; if (ly === 0) c = r === 0 ? C[2] : C[4]; else if (lx === 0) c = C[5]; else if (ly === 1 && r > 1) c = C[2]; return c; };
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (cut.has(x + ',' + y)) continue; let c = topC(x, y); if (x === W - 1) c = C[3]; if (cut.has(x + ',' + (y - 1)) || cut.has((x - 1) + ',' + y)) c = C[0]; S.set(x, y, c); }
    for (let y = T; y < H; y++) for (let x = 0; x < W; x++) { let c = faceC(x, y - T); if (x === 0 && (y - T) % 6) c = C[2]; if (x === W - 1 || y === H - 1) c = C[5]; S.set(x, y, c); }
    for (let i = 0; i < Math.max(1, W / 26); i++) { let x = 2 + Math.floor(hh(i, 8, seed) * (W - 4)), y = T + 1; for (let k = 0; k < 6; k++) { S.set(x, y, C[5]); y++; if (hh(i, k, seed + 2) < 0.4) x += hh(k, i, seed) < 0.5 ? 1 : -1; x = Math.max(1, Math.min(W - 2, x)); } }
    const mAmt = 0.64 + hh(seed, 9, 5) * 0.08; // 이끼: 숲 바닥에 가까운 어두운 풀빛
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (!S.has(x, y)) continue; const m = vn(x / 9, y / 7, seed + 3); if (m < mAmt) continue; const e = vn((x - 1.5) / 9, (y - 1.5) / 7, seed + 3) < mAmt, e2 = vn((x + 1.5) / 9, (y + 1.5) / 7, seed + 3) < mAmt; S.set(x, y, e ? MO[0] : e2 ? MO[3] : ((x * 3 + y * 5) % 7 === 0 ? MO[0] : (x + y * 2) % 5 === 0 ? MO[2] : MO[1])); }
    for (let x = 0; x < W; x++) { if (!MO.includes(S.get(x, T - 1))) { if (hh(x, 10, seed) < 0.1) S.set(x, T, MO[2]); continue; } const d = hh(x, 11, seed) < 0.1 ? 4 + Math.floor(hh(x, 12, seed) * 4) : 1 + Math.floor(hh(x, 13, seed) * 2.4); for (let k = 0; k < d; k++) S.set(x, T + k, k === d - 1 ? MO[3] : k === 0 ? MO[1] : (k & 1 ? MO[2] : MO[1])); }
    for (let i = 0; i < Math.round(W * T / 320); i++) { const x = 1 + Math.floor(hh(i, 14, seed) * (W - 3)), y = 1 + Math.floor(hh(i, 15, seed) * (T - 2)); if (MO.includes(S.get(x, y)) && MO.includes(S.get(x + 1, y))) { S.set(x, y, '#c8aa50'); S.set(x + 1, y, '#8a7030'); } }
    for (let x = -1; x <= W; x++) { const r = hh(x, 16, seed); if (r < 0.3) { S.set(x, H - 1, MO[2]); if (r < 0.14) S.set(x, H - 2, MO[1]); } else if (r > 0.93 && x > 0 && x < W - 2) { S.set(x, H, C[2]); S.set(x + 1, H, C[4]); S.set(x, H - 1, C[1]); } }
    const XS = []; // 안쪽 그림자 (숲 바닥 위에 얹힘)
    if (hollow) { S.OV = []; const mir = hh(seed, 21, 5) < 0.5, fx = x => mir ? W - 1 - x : x, x0 = wt, x1 = W - wt, y0 = wt, y1 = T - wt, fy = y0 + IH;
      const ov = () => { const m = new Map(); S.OV.push(m); const p = (x, y, c) => m.set(fx(x) + ',' + y, c); p.m = m; return p; };
      const drop = m => { const low = new Map(); for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); if (!low.has(x) || y > low.get(x)) low.set(x, y); } for (const [x, y] of low) { XS.push([x + 1, y + 1, 0.5]); XS.push([x + 2, y + 1, 0.5]); if ((x + y) & 1) XS.push([x + 2, y + 2, 0.3]); } };
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) S.del(x, y); // 바닥 비움
      // 뒷벽 안쪽 면: 윗턱 그늘 · 마름돌 두 단 · 아치 벽감 · 금 · 늘어진 덩굴
      for (let r = 0; r < IH; r++) for (let x = x0; x < x1; x++) { if (cut.has(x + ',' + (y0 - 1)) && r < 2) continue; const lx = (x + (r >= 4 ? 5 : 0)) % 10; let c = r === 0 ? C[5] : (r === 3 || r === IH - 1) ? C[5] : lx === 0 ? C[5] : (r === 1 || r === 4) ? C[2] : C[3]; if (x === x0) c = C[5]; S.set(x, y0 + r, c); }
      const nx = fx(x0 + 8 + Math.floor(hh(seed, 40, 5) * (x1 - x0 - 30)));
      for (let i = 0; i < 4; i++) { const x = x0 + 3 + Math.floor(hh(i, 41, seed) * (x1 - x0 - 6)), d = 2 + Math.floor(hh(i, 42, seed) * 4); if (Math.abs(x - nx - 2) < 5) continue; for (let k = 0; k < d; k++) S.set(x + (k > 2 ? 1 : 0), y0 + k, k === d - 1 ? MO[0] : k & 1 ? MO[2] : MO[1]); if (d > 3) S.set(x - 1, y0 + 2, MO[1]); }
      for (let x = x0; x < x1; x++) { XS.push([x + 1, fy, 0.5]); XS.push([x + 1, fy + 1, 0.42]); if ((x + fy) & 1) XS.push([x + 1, fy + 2, 0.28]); } for (let y = fy; y < y1; y++) { XS.push([x0, y, 0.45, x0 - 1]); if ((y & 1)) XS.push([x0 + 1, y, 0.28, x0 - 1]); } // 왼쪽 벽이 드리우는 안쪽 그림자 (넷째 값: 그림자를 만드는 벽 칸 — 그 벽이 무너져 없으면 그림자도 없음)
      // 돌덩이: 윗면 밝고 앞면 어두운 모난 돌 (따로 외곽선)
      const stone = (p, x, y, w, h, t = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i === 0 || i === w - 1) && j === 0 && w > 2 && (t & 1)) continue; const top = j < Math.max(1, Math.round(h * 0.45)); p(x + i, y + j, top ? (i === 0 || j === 0 ? C[0] : C[1]) : i === w - 1 ? C[5] : j === h - 1 ? C[4] : C[3]); } if (t & 2 && w > 3) p(x + 1, y, MO[1]); };
      // 무너진 곳: 앞 / 옆 / 뒤 가운데 한 면만 트임 · 끝은 한 단 낮은 계단 · 낮은 밑단과 돌 몇 개만 남김 (시각적으로 비움, 들어갈 수는 없음)
      const bt = Math.floor(hh(seed, 60, 5) * 3), bw = Math.round((x1 - x0) * (0.4 + hh(seed, 43, 5) * 0.14)), bc = bt === 1 ? x0 : Math.round(x0 + (x1 - x0) * [0.36, 0.5, 0.62][Math.floor(hh(seed, 44, 5) * 3)]), bA = Math.max(x0 + 3, bc - (bw >> 1)), bB = Math.min(x1 - 4, bc + (bw >> 1)), st = 6, mid = (bA + bB) >> 1;
      const loose = L => { for (const [x, y, w, h, t] of L) { const p = ov(); p.m.keep = true; stone(p, x, y, w, h, t); drop(p.m); } };
      if (bt === 0) { // 앞벽
        for (let x = bA; x <= bB; x++) for (let y = y1; y <= H; y++) S.del(fx(x), y);
        for (let r = 0; r < HH; r++) { const j = (Math.floor(r / 6) & 1) ? 2 : 0; for (let k = 1; k <= j; k++) { S.del(fx(bA - k), T + r); S.del(fx(bB + k), T + r); } }
        const lowWall = (xa, xb, h, jag) => { for (let x = xa; x <= xb; x++) { if (jag && hh(x >> 2, 61, seed) < 0.3) continue; const hj = Math.max(1, h - (jag && hh(x >> 1, 45, seed) < 0.45 ? 1 : 0)), ty = H - hj - (h < 5 ? 3 : wt); for (let y = ty; y < H - hj; y++) { let c = y === ty ? C[0] : topC(x, y); if (c === C[3]) c = C[2]; S.set(fx(x), y, c); } for (let y = H - hj; y < H; y++) { let c = faceC(x, y - T); if (y === H - hj) c = C[2]; if (y === H - 1) c = C[5]; S.set(fx(x), y, c); } } };
        lowWall(bA, bA + st, 6, false); lowWall(bB - st, bB, 6, false); lowWall(bA + st + 1, bB - st - 1, 2, true);
        loose([[mid - 6, H - 7, 5, 4, 1], [mid + 1, H - 5, 4, 3, 2], [mid + 8, H + 1, 4, 3, 0], [mid - 11, H, 3, 2, 1]]);
      } else if (bt === 2) { // 뒷벽
        for (let x = bA; x <= bB; x++) for (let y = -1; y < fy; y++) S.del(fx(x), y);
        for (let r = 0; r < IH; r++) if (r >= 4) { S.del(fx(bA - 1), y0 + r); S.del(fx(bB + 1), y0 + r); }
        const lowB = (xa, xb, h, jag) => { for (let x = xa; x <= xb; x++) { if (jag && hh(x >> 2, 61, seed) < 0.3) continue; const hj = Math.max(1, h - (jag && hh(x >> 1, 45, seed) < 0.45 ? 1 : 0)), ty = fy - hj - (h < 4 ? 3 : wt); for (let y = ty; y < fy - hj; y++) { let c = y === ty ? C[0] : topC(x, y); if (c === C[3]) c = C[2]; S.set(fx(x), y, c); } for (let y = fy - hj; y < fy; y++) S.set(fx(x), y, y === fy - hj ? C[2] : y === fy - 1 ? C[5] : C[3]); } };
        lowB(bA, bA + st, 4, false); lowB(bB - st, bB, 4, false); lowB(bA + st + 1, bB - st - 1, 2, true);
        loose([[mid - 4, fy + 1, 5, 4, 1], [mid + 5, fy + 3, 4, 3, 2], [mid - 10, -2, 4, 3, 0], [mid + 9, 0, 3, 2, 1]]);
      } else { // 옆벽 (좌우는 뒤집기로 갈림)
        const ya = y0 + Math.floor(hh(seed, 62, 5) * 3), yb = Math.min(y1 - 2, ya + Math.max(26, Math.round((y1 - y0) * 0.45))); // v3.19 세로로 긴 폐허에서 옆벽이 통째로 사라지지 않게 — 트이는 길이를 제한하고 아래쪽 벽은 남김
        for (let y = ya; y <= yb; y++) for (let x = -1; x < wt; x++) S.del(fx(x), y);
        for (let r = 0; r < HH; r++) for (let x = 0; x < wt; x++) { if (r >= HH - 5 && x < 2) continue; let c = faceC(x + 3, r); if (x === 0) c = C[2]; if (x === wt - 1) c = C[5]; if (r === HH - 1 || (r === HH - 6 && x < 2)) c = C[5]; S.set(fx(x), ya + r, c); } // 위 토막의 드러난 끝면 (아래가 이 빠짐)
        for (let y = yb - 2; y <= yb; y++) for (let x = 0; x < wt; x++) { if (y === yb - 2 && hh(x, 63, seed) < 0.5) continue; S.set(fx(x), y, y <= yb - 1 ? C[0] : topC(x, y)); } // 아래 토막 앞의 낮은 밑단
        loose([[1, ya + HH + 2, 4, 3, 1], [wt + 3, ya + HH + 7, 5, 4, 2], [-4, ya + HH + 9, 3, 2, 0], [0, yb - 7, 3, 2, 1]]);
      }
      if (!(bt === 2 && nx + 6 >= Math.min(fx(bA), fx(bB)) - 3 && nx - 1 <= Math.max(fx(bA), fx(bB)) + 3)) { for (const [dx, dy, c] of [[1, 0, C[1]], [2, 0, C[1]], [3, 0, C[1]], [0, 1, C[1]], [4, 1, C[1]], [0, 2, C[2]], [4, 2, C[2]], [0, 3, C[2]], [4, 3, C[2]], [0, 4, C[2]], [4, 4, C[2]], [-1, 5, C[0]], [0, 5, C[0]], [1, 5, C[0]], [2, 5, C[0]], [3, 5, C[0]], [4, 5, C[0]], [5, 5, C[0]]]) S.set(nx + dx, y0 + 1 + dy, c);
      for (let dy = 1; dy < 5; dy++) for (let dx = 1; dx < 4; dx++) S.set(nx + dx, y0 + 1 + dy, dy === 4 && dx === 2 ? '#3a3020' : '#101116'); }
      // 들보: 굵은 각목 · 윗선 밝음 · 결 · 못 · 부러진 끝
      const beam = (xa, ya, xb, yb, th = 4) => { const p = ov(), n = Math.max(Math.abs(xb - xa), Math.abs(yb - ya)), steep = Math.abs(yb - ya) > Math.abs(xb - xa); for (let i = 0; i <= n; i++) { const x = Math.round(xa + (xb - xa) * i / n), y = Math.round(ya + (yb - ya) * i / n); for (let k = 0; k < th; k++) { let c = k === 0 ? WD[0] : k === th - 1 ? WD[3] : (i % 6 === 3 ? WD[2] : WD[1]); if (i === 0) c = '#b8946a'; if (i === n && k !== 1) continue; if (steep) p(x + k, y, c); else p(x, y + k, c); } if (i === 3 || i === n - 4) { if (steep) p(x + 1, y, '#2a2c34'); else p(x, y + 1, '#2a2c34'); } } drop(p.m); return p; };
      const cxm = (x0 + x1) >> 1, lay = Math.floor(hh(seed, 27, 5) * 3), far = bc < cxm ? x1 - 22 : x0 + 4; // 트인 쪽 반대편에 잔해를 몰아 둠
      // 쓰러진 기둥 토막 (누운 원통: 홈 줄 · 둥근 단면)
      const drum = (x, y) => { const p = ov(); for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { if ((i === 0 || i === 11) && (j === 0 || j === 5)) continue; let c = [C[0], C[1], C[1], C[2], C[3], C[4]][j]; if (i % 3 === 2 && j > 0 && j < 5) c = C[3 + (j > 3 ? 1 : 0)]; if (i < 3) c = j === 0 ? C[0] : j === 5 ? C[3] : (i === 1 && (j === 2 || j === 3)) ? C[4] : C[1]; if (i === 3) c = C[4]; p(x + i, y + j, c); } p(x + 8, y, MO[1]); p(x + 9, y, MO[0]); p(x + 9, y + 1, MO[2]); drop(p.m); };
      // 깨진 항아리 · 나무통 조각
      const pot = (x, y) => { const p = ov(), P = ['#b07a50', '#8a5a38', '#643e26', '#40261a']; for (const [dx, dy, c] of [[1, 0, P[0]], [2, 0, '#1a1210'], [3, 0, P[1]], [0, 1, P[0]], [1, 1, P[0]], [2, 1, P[1]], [3, 1, P[1]], [4, 1, P[2]], [0, 2, P[1]], [1, 2, '#d8c8a0'], [2, 2, P[1]], [3, 2, P[2]], [4, 2, P[3]], [1, 3, P[2]], [2, 3, P[2]], [3, 3, P[3]], [6, 3, P[1]], [7, 3, P[2]], [6, 2, P[0]]]) p(x + dx, y + dy, c); drop(p.m); };
      const fern = (x, y) => { const p = ov(); for (const [dx, dy, c] of [[0, 0, MO[1]], [-1, -1, MO[0]], [-2, -2, MO[0]], [-3, -2, MO[1]], [1, -1, MO[1]], [2, -2, MO[0]], [3, -3, MO[0]], [4, -3, MO[2]], [0, -1, MO[2]], [0, -2, MO[0]], [0, -3, MO[1]], [1, -4, MO[0]], [-1, 0, MO[3]], [1, 0, MO[3]]]) p(x + dx, y + dy, c); };
      const gy = y1 - 2; // 바닥 맨 아래 줄 근처
      const slab = (x, y, w, h) => { const p = ov(); for (let j = 0; j < h + 2; j++) for (let i = 0; i < w; i++) { const xi = i + Math.round(j * 0.35), eL = Math.round(hh(j, 50, seed) * 2), eR = Math.round(hh(j, 51, seed) * 3); if (i < eL || i >= w - eR) continue; if (j === 0 && hh(i >> 1, 52, seed) < 0.35) continue; let c; if (j >= h) c = j === h ? C[3] : C[5]; else { const lx = (i + ((j >> 2) & 1) * 3) % 7, ly = j % 4; c = ly === 0 || lx === 0 ? C[3] : ly === 1 ? C[0] : (hh((i / 7 | 0) + (j >> 2) * 5, 53, seed) < 0.35 ? C[2] : C[1]); if (j === 0) c = C[0]; } p(x + xi, y + j, c); } p(x + 3, y + 2, MO[1]); p(x + 4, y + 2, MO[0]); p(x + 4, y + 3, MO[2]); p(x + w - 5, y + h - 2, MO[1]); p(x + w - 6, y + h - 2, MO[2]); drop(p.m); };
      const tight = x1 - x0 < 64, onlyA = hh(seed, 57, 5) < 0.5; // v3.19 안이 좁으면(폭 148px 미만) 넘어진 벽 조각 묶음과 들보 · 기둥 묶음 가운데 하나만 둠 — 뭉쳐 보이지 않게
      const sx = tight ? x0 + Math.round((x1 - x0 - 22) / 2) : bc < cxm ? x0 + 7 : x1 - 32; if (!tight || onlyA) slab(sx + Math.round((hh(seed, 54, 5) - 0.5) * 6), fy + 4 + Math.floor(hh(seed, 55, 5) * 4), 18 + Math.floor(hh(seed, 56, 5) * 5), 9); // 넘어진 벽 조각
      if (!tight || onlyA) for (const [dx, dy, w, h, t] of [[-4, 13, 4, 3, 1], [22, 6, 3, 2, 0], [8, 15, 3, 2, 2]]) { const p = ov(); stone(p, sx + dx, fy + 4 + dy, w, h, t); drop(p.m); }
      if (tight && onlyA) { /* 좁은 폐허: 벽 조각 묶음만 */ }
      else if (lay === 0) { drum(far + 2, fy + 8); beam(far - 2, fy + 18, far + 17, fy + 13, 4); beam(far + 12, y0 - 2, far + 5, fy + 7, 4); pot(far + (bc < cxm ? -9 : 20), fy + 5); }
      else if (lay === 1) { beam(far, fy + 6, far + 18, fy + 10, 4); beam(far + 4, fy + 16, far + 16, fy + 3, 4); drum(far + 3, gy - 9); pot(far + (bc < cxm ? -8 : 20), fy + 14); }
      else { beam(far + 14, y0 - 2, far + 8, fy + 9, 4); beam(far + 1, y0 - 1, far + 4, fy + 12, 4); drum(far + 6, fy + 14); beam(far - 3 + (bc < cxm ? -6 : 14), fy + 6, far + 7 + (bc < cxm ? -6 : 14), fy + 8, 4); pot(far + 14, gy - 6); }
      for (const [dx, dy, w, h, t] of (tight ? [[16, 22, 4, 3, 1]] : [[0, 3, 3, 2, 0], [16, 22, 4, 3, 1], [-5 + (bc < cxm ? 0 : 28), 12, 3, 2, 2]])) { const p = ov(); stone(p, far + dx, fy + dy, w, h, t); drop(p.m); } // 흩어진 돌
      fern(bc < cxm ? x1 - 4 : x0 + 4, fy + 6); fern(far + 19, gy - 1); fern(x0 + 3 + Math.floor(hh(seed, 48, 5) * 20), gy);
      for (const m of S.OV) if (!m.keep) for (const k of [...m.keys()]) { if (+k.split(',')[1] >= fy && S.M.has(k)) m.delete(k); } // 안쪽 잔해는 옆벽 · 앞벽 위로 올라오지 않음 (벽이 가림) — 뒷벽에 기댄 들보만 예외
    }
    shadow(S, 2, 2, 2); for (const [x, y, a, wx] of XS) { if (wx != null && !S.M.has(wx + ',' + y)) continue; const k = x + ',' + y; if (!S.SH.has(k)) S.SH.set(k, a); }
    const c = render(S); c.HH = HH; c.pad = 6; return c; }

  // ---------------------------------------------------------------- 1장 폐허에서 떨어져 나온 돌 (돌담과 같은 돌빛 · 어두운 이끼): 큰 벽 조각 / 마름돌 둘 / 부러진 돌기둥
  const RC = ['#8e9088', '#74766f', '#5c5e5a', '#484a4a', '#34353a', '#222328'], RM = ['#456c2c', '#365824', '#28461c', '#1c3416'];
  const rOv = S => { const m = new Map(); (S.OV = S.OV || []).push(m); return (x, y, c) => m.set(x + ',' + y, c); };
  const ashlar = (p, x, y, w, h, t = 0) => { const th = Math.max(1, Math.round(h * 0.42)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (j === 0 && ((t & 1 && i === 0) || (t & 2 && i === w - 1))) continue; if (j === h - 1 && t & 4 && i === w - 1) continue; p(x + i, y + j, j < th ? (j === 0 ? RC[0] : i === w - 1 ? RC[2] : RC[1]) : i === w - 1 ? RC[5] : j === h - 1 ? RC[4] : (i === (w >> 1) && w > 5 && j > th) ? RC[4] : RC[3]); } };
  const fallShadow = S => { for (const m of (S.OV || [])) { const low = new Map(); for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); if (!low.has(x) || y > low.get(x)) low.set(x, y); } for (const [x, y] of low) { S.SH.set((x + 1) + ',' + (y + 1), 0.55); S.SH.set((x + 2) + ',' + (y + 1), 0.55); S.SH.set((x + 2) + ',' + (y + 2), 0.41); if ((x + y) & 1) S.SH.set((x + 2) + ',' + (y + 3), 0.28); } } };
  function ruinChunkL(seed = 1) { const S = Spr(26, 14); // 큰 벽 조각: 윗면 판석 + 앞면 두 단이 붙은 채 떨어짐 · 깨진 양 끝 · 옆에 구른 마름돌
    for (let y = 1; y < 13; y++) for (let x = 5; x < 21; x++) { const top = y < 5, r = y - 5, course = r >> 2, jl = top ? (y < 2 ? 2 : 0) : course ? 1 : 0, jr = top ? (y < 3 ? 3 : 1) : course ? 0 : 2; if (x < 5 + jl || x >= 21 - jr) continue; if (y === 1 && hh(x >> 1, 1, seed) < 0.4) continue;
      let c; if (top) { c = y === 1 || !S.has(x, y - 1) ? RC[0] : (x === 12 || y === 3) ? RC[3] : RC[1]; } else { const lx = (x + course * 4) % 8, ly = r % 4; c = ly === 0 ? (r === 0 ? RC[2] : RC[5]) : lx === 0 ? RC[5] : ly === 1 ? RC[2] : RC[3]; if (x >= 20 - jr) c = RC[4]; if (y === 12) c = RC[5]; } S.set(x, y, c); }
    for (const [x, y, c] of [[7, 2, RM[0]], [8, 2, RM[1]], [9, 2, RM[0]], [7, 3, RM[1]], [8, 3, RM[2]], [6, 3, RM[0]], [9, 3, RM[1]], [7, 4, RM[2]], [8, 5, RM[2]], [8, 6, RM[3]], [16, 4, RM[1]], [17, 4, RM[2]]]) if (S.has(x, y)) S.set(x, y, c);
    for (const [x, y] of [[14, 6], [14, 7], [15, 8], [15, 9], [16, 10]]) S.set(x, y, RC[5]); // 금
    ashlar(rOv(S), 0, 8, 6, 5, 1); ashlar(rOv(S), 19, 9, 7, 5, 6); ashlar(rOv(S), 9, 12, 4, 3, 2); const p = rOv(S); p(24, 6, RC[0]); p(25, 6, RC[1]); p(24, 7, RC[3]); p(25, 7, RC[4]);
    for (const x of [3, 4, 17, 18]) S.set(x, 13, RM[1]); S.set(4, 12, RM[0]);
    shadow(S, 2, 2, 2); fallShadow(S); return render(S); }
  function ruinChunkS(seed = 3) { const S = Spr(16, 10); // 마름돌 둘: 큰 것 하나 + 기대 누운 작은 것 · 조각 돌
    ashlar(rOv(S), 1, 1, 10, 7, 2); const p = rOv(S); ashlar(p, 8, 5, 7, 5, 5);
    const q = rOv(S); q(0, 8, RC[0]); q(1, 8, RC[1]); q(0, 9, RC[3]); q(1, 9, RC[4]);
    const m = S.OV[0]; for (const [x, y, c] of [[2, 1, RM[0]], [3, 1, RM[1]], [4, 1, RM[0]], [2, 2, RM[1]], [3, 2, RM[2]], [1, 2, RM[0]], [1, 3, RM[2]], [1, 4, RM[3]], [6, 4, RC[5]], [5, 5, RC[5]], [5, 6, RC[5]]]) if (m.has(x + ',' + y)) m.set(x + ',' + y, c);
    S.set(5, 9, RM[1]); S.set(6, 9, RM[0]); S.set(6, 8, RM[1]); // OV만 있으면 본체가 비므로 풀 한 포기를 본체로
    shadow(S, 2, 1, 1); S.SH.clear(); fallShadow(S); return render(S); }
  function ruinStub(seed = 9) { const S = Spr(15, 23); // 부러진 돌기둥: 마름돌 단 · 비스듬히 부러진 윗면 · 받침 · 발치에 떨어진 머릿돌 · 어두운 이끼
    for (let y = 2; y < 19; y++) for (let x = 3; x < 12; x++) { const cutY = 2 + Math.round((x - 3) * 0.55) + (hh(x, 1, seed) < 0.35 ? 1 : 0); if (y < cutY) continue; const r = y - 4, course = Math.floor(r / 5), ly = ((r % 5) + 5) % 5, seam = (course & 1) ? 6 : 8;
      let c = x >= 10 ? (x === 11 ? RC[5] : RC[4]) : x === 3 ? RC[1] : RC[2]; if (y < cutY + 3) c = y === cutY ? RC[0] : x >= 10 ? RC[2] : RC[1]; else if (ly === 0) c = RC[5]; else if (x === seam && x < 10) c = RC[4]; else if (ly === 1 && x < 10) c = x === 3 ? RC[0] : RC[1]; S.set(x, y, c); }
    for (let y = 19; y < 22; y++) for (let x = 1; x < 14; x++) S.set(x, y, y === 19 ? (x < 12 ? RC[0] : RC[2]) : x >= 12 ? RC[5] : y === 21 ? RC[4] : RC[3]);
    for (const [x, y] of [[6, 9], [6, 10], [7, 11], [7, 12], [5, 15], [5, 16]]) S.set(x, y, RC[5]);
    for (const [x, y, c] of [[3, 14, RM[1]], [4, 14, RM[0]], [3, 15, RM[0]], [4, 15, RM[1]], [5, 15, RM[2]], [3, 16, RM[1]], [4, 16, RM[2]], [3, 17, RM[2]], [4, 17, RM[3]], [3, 18, RM[2]], [1, 19, RM[0]], [2, 19, RM[1]], [3, 19, RM[0]], [4, 19, RM[1]], [2, 20, RM[2]], [8, 4, RM[1]], [9, 5, RM[0]], [9, 6, RM[2]], [0, 21, RM[1]], [0, 22, RM[2]]]) S.set(x, y, c);
    ashlar(rOv(S), 10, 19, 6, 4, 6); const p = rOv(S); p(-2, 21, RC[0]); p(-1, 21, RC[1]); p(-2, 22, RC[3]); p(-1, 22, RC[4]);
    shadow(S, 2, 2, 2); fallShadow(S); return render(S); }
  const TREE_TB = { dusk: ['#8270bc', '#62529c', '#4a3e80', '#362c66', '#26204c', '#181436'], green: ['#5e8e3a', '#46722e', '#345a24', '#26461c', '#1a3414', '#10240e'], deep: ['#3e6a40', '#2c5634', '#1e4428', '#16341e', '#0e2616', '#081a10'], autumn: ['#e09a44', '#c0702a', '#9a5020', '#743818', '#522812', '#36180c'] };
  function treeTB(kind = 'dusk', seed = 5) { return tree(seed, TREE_TB[kind], kind); }
  // ---------------------------------------------------------------- 옛 그림(납작한 띠 그림자 포함)을 받아 반투명 띠를 걷어 내고 붙은 그림자를 덧붙임 — 8px 여백이 사방에 붙음
  function withShadow(img, opt = {}) { const pad = 8, c = document.createElement('canvas'); c.width = img.width + pad * 2; c.height = img.height + pad * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const tg = t.getContext('2d'); tg.drawImage(img, 0, 0); const ID = tg.getImageData(0, 0, t.width, t.height), D = ID.data; for (let i = 3; i < D.length; i += 4) if (D[i] < 200) D[i] = 0; tg.putImageData(ID, 0, 0); const w = Math.ceil(img.width / 2), h = Math.ceil(img.height / 2);
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && D[((y * 2 + 1) * t.width + x * 2 + 1) * 4 + 3] > 200;
    // 옛 납작 그림자(아주 어두운 반투명 · 맨 아래 줄)는 그대로 두고, 칸마다 맨 아래 칸에서 그림자
    const low = new Map(); for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (on(x, y)) { low.set(x, y); break; } if (!low.size) { g.drawImage(t, pad, pad); return c; } const ym = Math.max(...low.values()); for (const [x, y] of [...low]) if (y < ym - (opt.band || 3)) low.delete(x);
    const SH = new Map(); for (const [x, y] of low) for (let k = 1; k <= 3; k++) { const xx = x + 2 - (k === 1 ? 1 : 0), yy = y + k; if (k <= 2) SH.set(xx + ',' + yy, k === 2 ? 0.42 : 0.55); else if ((xx + yy) & 1) SH.set(xx + ',' + yy, 0.28); }
    const xr = Math.max(...low.keys()), yr = low.get(xr); SH.set((xr + 1) + ',' + yr, 0.33); SH.set((xr + 2) + ',' + yr, 0.33);
    for (const [k, a] of SH) { const [x, y] = k.split(',').map(Number); if (on(x, y) || !dshOn(x, y, a * 0.9)) continue; g.fillStyle = DSH_C; g.fillRect(pad + x * 2, pad + y * 2, 2, 2); } // v3.20 디더 그림자
    g.drawImage(t, pad, pad); return c; }
  // ---------------------------------------------------------------- 1장 폐허 저수지 (옛 물웅덩이 · 연못 자리): 돌 테두리(판석) · 안으로 파인 벽 · 탁한 물 · 개구리밥 · 수련 · 갈대 · 물에 잠긴 계단 · 빠진 테두리 돌 · 배수구 — 바닥에 깔리는 장애물
  function reservoir(wPx, hPx, seed = 1) { const W = Math.round(wPx / 2), T = Math.round(hPx / 2), S = Spr(W, T, 6);
    const C = ['#8e9088', '#74766f', '#5c5e5a', '#484a4a', '#34353a', '#222328'], MO = ['#456c2c', '#365824', '#28461c', '#1c3416', '#12240f'], WA = ['#3e6258', '#2e4e48', '#243f3c', '#1b3232', '#132628', '#0d1c20'];
    const small = W < 34 || T < 22, rw = small ? 2 : 4, dw = small ? 3 : 8, mir = hh(seed, 1, 9) < 0.5, fx = x => mir ? W - 1 - x : x, set = (x, y, c) => S.set(fx(x), y, c), has = (x, y) => S.has(fx(x), y), get = (x, y) => S.get(fx(x), y);
    const x0 = rw, x1 = W - rw, y0 = rw, y1 = T - rw, wy = y0 + dw; // 물은 wy부터
    // 테두리 판석: 바깥 모서리 밝고 안쪽 턱은 어둡게 · 이음매 · 군데군데 빠짐
    const gone = (x, y) => { const i = y < y0 ? x >> 3 : y >= y1 ? 40 + (x >> 3) : x < x0 ? 80 + (y >> 3) : 120 + (y >> 3); return !small && hh(i, 2, seed) < 0.13 && !((x < 9 || x > W - 10) && (y < 7 || y > T - 8)); };
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (x >= x0 && x < x1 && y >= y0 && y < y1) continue; if (gone(x, y)) continue; const hor = y < y0 || y >= y1, t = hor ? x : y, d = hor ? (y < y0 ? y : T - 1 - y) : (x < x0 ? x : W - 1 - x), seam = t % 8 === (hor ? 3 : 5);
      let c = seam ? C[3] : d === 0 ? C[0] : d === rw - 1 ? C[2] : (hh((t >> 3) + (hor ? 0 : 50) + (y < y0 || x < x0 ? 0 : 99), 3, seed) < 0.35 ? C[2] : C[1]); if (!seam && t % 8 === (hor ? 4 : 6)) c = C[0]; S.set(x, y, c); }
    // 안쪽: 뒷벽 안쪽 면 (젖은 얼룩 · 물때 줄) → 물
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const r = y - y0; let c;
      if (r < dw) { const half = dw >> 1, lx = (x + (r >= half ? 5 : 0)) % 10; c = r === 0 ? C[5] : (lx === 0 || r === half) ? C[5] : r === 1 ? C[4] : (r === half + 1) ? C[3] : r >= dw - 2 ? '#1e2e28' : C[4]; if (r === dw - 3 && hh(x >> 1, 4, seed) < 0.6) c = MO[3]; if (x === x0) c = C[5]; }
      else { const dy = (y - wy) / Math.max(1, y1 - wy), n = vn(x / 7, y / 4, seed + 5); let k = n > 0.74 ? 2 : n > 0.42 ? 3 : 4; if (r - dw < 3) k = 5; else if (r - dw < 5 && ((x + y) & 1)) k = 5; if (x - x0 < 2) k = 5; else if (x - x0 < 4 && ((x + y) & 1)) k = Math.min(5, k + 1); c = WA[k]; }
      S.set(x, y, c); }
    const water = (x, y) => x >= x0 + 1 && x < x1 - 1 && y >= wy + 1 && y < y1 - 1;
    // 물에 잠긴 계단: 없거나, 뒷벽(위쪽)에 붙어 물속으로 세 단 내려감 (아래 단일수록 물빛)
    const stairs = !small && hh(seed, 6, 9) < 0.55;
    if (stairs) { const sw = 12, sx = x0 + 5 + Math.floor(hh(seed, 7, 9) * 8), TN = [[C[0], C[1], C[4]], ['#5e766e', '#46625c', '#22393a'], ['#3e5a54', '#2e4a46', '#162a2c']];
      for (let k = 0; k < 3; k++) { const ty = wy - 3 + k * 3; for (let i = 0; i < sw; i++) { const x = sx + i, e = i === 0 || i === sw - 1; set(x, ty, e ? TN[k][1] : TN[k][0]); set(x, ty + 1, i === sw - 1 ? TN[k][2] : TN[k][1]); set(x, ty + 2, TN[k][2]); } }
      for (let y = y0 + 1; y < wy - 3; y++) for (let i = 0; i < sw; i++) set(sx + i, y, i === 0 ? C[2] : i === sw - 1 ? C[5] : (y - y0) % 3 === 0 ? C[5] : C[3]); // 계단 위쪽은 벽에 붙은 돌단
      for (let i = -1; i <= sw; i++) if (i % 3 !== 1) set(sx + i, wy + 6, WA[5]); }
    // 빠져서 물에 빠진 돌 · 물속에 비치는 돌
    if (!small) { for (const [u, v, w, h] of [[0.22, 0.7, 6, 4], [0.5, 0.35, 5, 3]]) { const bx = Math.round(x0 + (x1 - x0 - 16) * u), by = Math.round(wy + (y1 - wy - 5) * v); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (water(bx + i, by + j)) set(bx + i, by + j, j === 0 ? '#4c6862' : i === w - 1 ? '#1f3836' : '#34524c'); }
      const bx = Math.round(x0 + (x1 - x0) * 0.3), by = Math.round(wy + (y1 - wy) * 0.25); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { if ((i === 0 || i === 5) && j === 0) continue; set(bx + i, by + j, j < 2 ? (j === 0 || i === 0 ? C[0] : C[1]) : i === 5 ? C[5] : C[3]); } for (let i = -1; i < 7; i++) set(bx + i, by + 4, i % 3 === 1 ? WA[0] : WA[5]); set(bx + 1, by, MO[1]); set(bx + 2, by, MO[0]); }
    // 개구리밥 (물 위 초록 얼룩): 가장자리와 구석에 몰림
    for (let y = wy + 1; y < y1 - 1; y++) for (let x = x0 + 1; x < x1 - 1; x++) { if (!WA.includes(get(x, y))) continue; const e = Math.min(x - x0, x1 - 1 - x, (y - wy) * 1.5, (y1 - 1 - y) * 1.5), n = vn(x / 5, y / 3.2, seed + 8) + Math.max(0, 0.22 - e * 0.03); if (n > 0.8) set(x, y, n > 0.9 ? MO[0] : (x + y) % 3 ? MO[1] : MO[2]); }
    // 잔물결 · 수련 잎 · 꽃
    for (let i = 0; i < Math.round((x1 - x0) * (y1 - wy) / 90); i++) { const x = x0 + 3 + Math.floor(hh(i, 9, seed) * (x1 - x0 - 8)), y = wy + 2 + Math.floor(hh(i, 10, seed) * (y1 - wy - 4)); if (WA.includes(get(x, y)) && WA.includes(get(x + 2, y))) { set(x, y, WA[0]); set(x + 1, y, WA[0]); if (i & 1) set(x + 2, y, '#5a8070'); } }
    if (!small) for (let i = 0; i < 2 + Math.round(W / 40); i++) { const x = x0 + 4 + Math.floor(hh(i, 11, seed) * (x1 - x0 - 12)), y = wy + 3 + Math.floor(hh(i, 12, seed) * (y1 - wy - 7)); if (![0, 1, 2, 3].every(k => WA.includes(get(x + k, y)) || MO.includes(get(x + k, y)))) continue; for (const [dx, dy, c] of [[1, 0, '#5e8e3a'], [2, 0, '#5e8e3a'], [3, 0, '#46722e'], [0, 1, '#5e8e3a'], [1, 1, '#5e8e3a'], [3, 1, '#46722e'], [4, 1, '#345a24'], [0, 2, '#46722e'], [1, 2, '#46722e'], [2, 2, '#345a24'], [3, 2, '#345a24'], [4, 2, '#26461c'], [1, 3, '#345a24'], [2, 3, '#26461c'], [3, 3, '#26461c'], [0, 4, WA[5]], [1, 4, WA[5]], [2, 4, WA[5]], [3, 4, WA[5]], [4, 3, WA[5]]]) set(x + dx, y + dy, c); if (i % 2 === 0) { set(x + 5, y + 1, '#f0e0ec'); set(x + 6, y + 1, '#d0a8c8'); set(x + 5, y + 2, '#d0a8c8'); set(x + 6, y, '#f0e0ec'); } }
    // 배수구: 뒷벽에 아치 구멍 · 흘러내린 물때 · 아래 잔물결
    if (!small) { const gx = Math.round(x0 + (x1 - x0) * (stairs ? 0.55 : 0.2) + hh(seed, 13, 9) * (x1 - x0) * 0.3); for (const [dx, dy, c] of [[0, 1, C[1]], [1, 0, C[1]], [2, 0, C[1]], [3, 1, C[2]], [1, 1, '#0c0d12'], [2, 1, '#0c0d12'], [1, 2, '#0c0d12'], [2, 2, '#0c0d12'], [0, 2, C[1]], [3, 2, C[2]], [1, 3, MO[2]], [2, 3, '#3e6258'], [1, 4, MO[3]], [2, 4, '#3e6258']]) set(gx + dx, y0 + dy, c); for (const [dx, c] of [[-1, WA[0]], [0, '#6a9080'], [1, WA[0]], [2, '#6a9080'], [3, WA[0]], [4, WA[1]]]) set(gx + dx, wy + 1, c); set(gx, wy + 3, WA[0]); set(gx + 3, wy + 3, WA[0]); }
    // 테두리 이끼 (어둡게, 안쪽 턱과 구석에) · 금
    for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) { if (x >= x0 && x < x1 && y >= y0 && y < y1) continue; if (!S.has(x, y)) continue; const n = vn(x / 6, y / 5, seed + 14); if (n > 0.8) S.set(x, y, n > 0.9 ? MO[0] : (x + y * 2) % 5 === 0 ? MO[2] : MO[1]); }
    for (let i = 0; i < Math.max(2, W / 18); i++) { let x = 2 + Math.floor(hh(i, 15, seed) * (W - 4)), y = hh(i, 16, seed) < 0.5 ? 0 : y1; for (let k = 0; k < rw; k++) { if (S.has(x, y + k) && C.includes(S.get(x, y + k))) S.set(x, y + k, C[4]); if (hh(i, k, seed + 17) < 0.5) x++; } }
    // 갈대: 구석에 무더기 (테두리 위로 솟음)
    const reeds = (bx, by, n) => { const m = new Map(); (S.OV = S.OV || []).push(m); for (let i = 0; i < n; i++) { const x = bx + i * 2 + (i & 1), h = 5 + Math.floor(hh(i, 18, seed + bx) * 4); for (let k = 0; k < h; k++) m.set(fx(x + (k > h - 3 && i % 2 ? 1 : 0)) + ',' + (by - k), k === h - 1 ? '#7aa850' : k > h / 2 ? '#5e8e3a' : '#345a24'); if (i % 2 === 0) { m.set(fx(x) + ',' + (by - h), '#6a4a2c'); m.set(fx(x) + ',' + (by - h - 1), '#8a6238'); } } };
    if (!small) { reeds(x0 + 1, y1 - 2, 4); reeds(x0 + Math.round((x1 - x0) * 0.62), y1 - 1, 2); } else reeds(x0, y1 - 1, 2);
    // 안쪽 그늘: 뒷 테두리 · 왼쪽 테두리가 물에 드리움 (이미 물빛을 한 단계 낮춤) · 바깥은 납작해서 그림자 없음
    const c = render(S); c.pad = 6; return c; }
  return { reservoir, withShadow, ruinBlock, tree: treeTB, chunkL: ruinChunkL, chunkS: ruinChunkS, stub: ruinStub, boulder: (r, seed) => rock(r > 17 ? 52 : 34, r > 17 ? 28 : 20, 'ruin', seed) };
})();

;
