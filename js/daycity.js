'use strict';
// 잿빛 왕관 원정대 · daycity.js — 낮의 도시를 걸어서 지나는 구간 (v3.87)
// 왕관 정화 → 낮의 도시 감상 대사가 끝나면 이어진다: 성문 앞(문은 처음부터 열려 있음) → 성 내부 광장(첫 인사 컷신 · 주민의 「어서 오세요.」) → 북문 → 탑.
// 화면 좌표로 직접 그린다(제단 방 위에 덮어 그림). 그림은 daycity_art.js에 따로 두고, 정화 연출이 시작될 때 불러온다.
// v3.91 탑 문으로 들어가면 탑 중층에서 애쉬른과 대면한다(서재는 아직 없어 건너뜀). 대면이 끝나면 전투 맵이 생기기 전까지 예전처럼 4장으로 이어진다(임시).
// v3.91 낮의 세계에 들어선 뒤로 주인공 머리 위에 왕관이 쓴 듯 만 듯 떠 있다.
const DAYC = (() => {
  const BYR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dq = (x, y) => BYR[((y & 3) << 2) | (x & 3)] / 16;
  const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
  const GREET = '어서 오세요.';
  const LINES = { knight: ['…사람이 아니군.', '아무 소리도 들리지 않는다.', '기분 나쁜 곳이다.'], ranger: ['…사람이 아니야.', '발소리도, 숨소리도 없어.', '기분 나쁜 곳이네.'], mage: ['…사람이 아니에요.', '이렇게 밝은데 아무 소리도 들리지 않네요.', '기분 나쁜 곳이에요.'], priest: ['…사람이 아니에요.', '바람 소리도, 기도 소리도 들리지 않아요.', '…그런데 누군가 보고 계신 것 같아요.'] /* v3.89 서재에서 「침묵하신 게 아니었군요」로 받는 말 */, gunner: ['…사람이 아니군.', '아무 소리도 안 들려.', '기분 나쁜 곳이야.'] };
  const lines = () => LINES[G.cls] || LINES.knight;
  const SPD = 170;
  let IMG = {}, FX = null, RES = [], loading = false, failed = false, OV = null, OVC = null, S = null; // S: 진행 상태 (없으면 꺼짐)
  // ---------------------------------------------------------------- 그림 불러오기
  function preload() { if (loading || typeof document === 'undefined') return; loading = true;
    const go = () => { const A = window.DAYC_ART; if (!A) return; RES = A.res; FX = A.fx; if (FX.mask && !FX.mask.bits) { const Mk = FX.mask; if (Mk.p) { const pk = atob(Mk.p), n = Mk.n * Mk.h; Mk.bits = new Uint8Array(n); for (let i = 0; i < n; i++) Mk.bits[i] = (pk.charCodeAt(i >> 3) >> (i & 7)) & 1; } /* v3.88 칸마다 1비트로 담은 가림 자료 */ else Mk.bits = Uint8Array.from(atob(Mk.b), c => c.charCodeAt(0)); }
      for (const k of ['plaza', 'tower']) { const i = new Image(); i.onload = () => { IMG[k] = i; }; i.src = 'data:image/png;base64,' + A[k]; }
      if (A.meet) meetLoad(A.meet); if (A.lib) libLoad(A.lib);
      if (A.resLayer) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d'); q.drawImage(i, 0, 0); // v3.94 주민은 마나로 비친 투명한 모습 — 주인공 위에 겹칠 때는 2px 칸 바둑판 디더로 반만 그려 뒤가 비쳐 보이게
          for (let y = 0; y < c.height; y += 2) for (let x = ((y >> 1) & 1) * 2; x < c.width; x += 4) q.clearRect(x, y, 2, 2); IMG.res = c; }; i.src = 'data:image/png;base64,' + A.resLayer; } };
    if (window.DAYC_ART) { go(); return; }
    const s = document.createElement('script'); s.src = 'js/daycity_art.js'; s.onload = go; s.onerror = () => { failed = true; }; document.head.appendChild(s); }
  function gateImg() { if (IMG.gate || typeof DAYCITY_PNG === 'undefined') return; const i = new Image(); i.onload = () => { IMG.gate = i; }; i.src = 'data:image/png;base64,' + DAYCITY_PNG; IMG.gate0 = i; }
  const ready = () => { if (!IMG.gate0) gateImg(); return !!(IMG.gate && IMG.plaza && IMG.tower && FX); };
  // ---------------------------------------------------------------- v3.91 대면 그림 · 머리 위 왕관
  let MT = null; // { im: 그림들, n: 받은 수, need, fx, floor, bgd }
  function meetLoad(A) { if (MT) return; MT = { im: {}, n: 0, need: Object.keys(A.png).length, fx: A.fx, floor: Uint8Array.from(atob(A.fx.floor), c => c.charCodeAt(0)) };
    for (const k in A.png) { const i = new Image(); i.onload = () => { MT.im[k] = i; MT.n++; if (k === 'bg') { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); MT.bgd = q.getImageData(0, 0, i.width, i.height).data; } }; i.src = 'data:image/png;base64,' + A.png[k]; } }
  const meetReady = () => !!(MT && MT.n >= MT.need && MT.bgd);
  const CROWN_AT = { knight: [-1, -26], ranger: [-1, -25], mage: [-2, -38], priest: [1, -32], gunner: [-1, -28] }; // 직업별 머리(모자 · 귀) 꼭대기 — 주인공 발 기준
  const POP = [10, 14, 12, 8, 4, 0, -2, 0, 2, 0]; // v3.92 왕관이 「뿅」 하고 나타날 때 오르내리는 높이 (0.05초마다)
  function crownAt(sx, sy, face, gl, age) { if (!MT || !MT.im.crown) return; const o = CROWN_AT[G.cls] || CROWN_AT.knight, ph = Math.sin(time * 1.9), pop = age != null && age < 0.5, bob = pop ? POP[Math.min(POP.length - 1, Math.floor(age / 0.05))] : (ph > 0.25 ? 2 : 0) + (ph > 0.85 ? 2 : 0);
    const x = (Math.round(sx + o[0] * (face < 0 ? -1 : 1)) - 13) & ~1, y = (Math.round(sy + o[1]) - 14 - bob) & ~1;
    if (age != null && age < 0) return;
    if (pop) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const cx = x + 13, cy = y + 8, r = 4 + Math.floor(age / 0.05) * 4; ctx.fillStyle = age < 0.2 ? '#ffffff' : '#fff1b8'; // 뿅: 흰 빛이 터지며 네 갈래 빛살 · 둥글게 튀는 알갱이
      if (age < 0.08) { ctx.fillRect(x - 2, y - 2, 30, 20); ctx.restore(); return; }
      for (let d = r; d < r + 8; d += 2) { ctx.fillRect(cx - d, cy, 2, 2); ctx.fillRect(cx + d, cy, 2, 2); ctx.fillRect(cx, cy - d, 2, 2); ctx.fillRect(cx, cy + d, 2, 2); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39, q = r * 1.3; if ((i + Math.floor(age / 0.1)) % 2) ctx.fillRect((cx + Math.cos(a) * q) & ~1, (cy + Math.sin(a) * q) & ~1, 2, 2); } ctx.restore(); } // 쓴 듯 만 듯: 머리에 거의 닿을 만큼 바로 위에서 천천히 오르내림
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    if (gl > 0) { const pu = 0.5 + 0.5 * Math.sin(time * 2.2), cx = x + 13, cy = y + 8; ctx.fillStyle = '#fff0c0'; for (let yy = -34; yy <= 34; yy += 2) for (let xx = -40; xx <= 40; xx += 2) { const d = Math.hypot(xx / 40, yy / 34); if (d < 1 && dq((cx + xx) >> 1, (cy + yy) >> 1) < (1 - d) * (0.7 + 0.3 * pu) * gl * 0.55) ctx.fillRect((cx + xx) & ~1, (cy + yy) & ~1, 2, 2); } } // 빛을 낼 때: 둘레에 번지는 빛무리 (디더)
    ctx.drawImage(MT.im.crown, x, y);
    const pu = Math.floor(time * 3) % 6; ctx.fillStyle = '#fff6d0'; if (pu === 1) ctx.fillRect(x + 4, y - 2, 2, 2); if (pu === 4) ctx.fillRect(x + 22, y + 4, 2, 2);
    if (gl > 0) { const q = Math.floor(time * 5) % 4; [[-8, -6], [30, -4], [-4, 12], [30, 12], [12, -10]].forEach((p, i) => { if ((i + q) % 2) ctx.fillRect((x + p[0]) & ~1, (y + p[1]) & ~1, 2, 2); }); }
    ctx.restore(); }
  // ---------------------------------------------------------------- v3.92 탑 내부 서재: 떠 있는 책(기다린 자의 기록)을 읽어야 마법진이 켜지고 애쉬른에게로
  let LIB = null; // { off, on: 그림 · od, nd: 픽셀 · fx }
  function libLoad(A) { if (LIB) return; const L = { fx: A.fx, n: 0 }; for (const k of ['off', 'on']) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); L[k] = i; L[k + 'D'] = q.getImageData(0, 0, i.width, i.height).data; if (++L.n === 2) LIB = L; }; i.src = 'data:image/png;base64,' + A[k]; } }
  const BOOK = [
    ['문은 해에 비친 왕관 앞에서만 열린다. 그 세계엔 해가 없다.', '왕관에 해를 들이는 방법을 나는 아직 모른다.', '낮과 밤을 오갈 수 있는 것은 강한 영혼뿐이다. 내가 할 수 있는 일은 그런 영혼이 생기도록 길을 놓는 것이다.', '조각 셋, 제단, 그 너머의 왕. 죽은 자는 눈을 떴던 자리로 돌아가 다시 걷는다.', '문 앞에 의자를 가져다 두었다.'],
    ['대부분은 첫 번째 조각에도 닿지 못한다.', '같은 자리에서 같은 것에게 바스러진다. 밤이 되감기고, 다시 같은 자리에서 바스러진다.', '그러다 어느 밤에는 숨을 거두지 않는다. 한 걸음 옆으로 비켜 선다.', '왜 비켰는지 본인은 모른다. 기억은 남지 않는다.'],
    ['눈여겨보는 자가 하나 있다.', '처음 몇 밤은 거대한 점액 괴물 앞에 서 보지도 못했다. 그 뒤 몇 밤은 그 괴물에게 쓰러졌다.', '지금은 그 괴물의 몸이 솟기 전에 이미 비켜 서 있다. 맞는 일이 드물다.', '그자는 성채에서 쓰러졌다. 자신의 시체를 넘어 가까이 오고 있다.'],
    ['걷기를 그만두는 자가 많다. 어느 밤부터 눈을 뜬 자리에서 나오지 않는다.', '그자는 그만두지 않는다. 밤마다 다시 걷는다.', '세 번째 조각을 얻었다. 제단에 왕관을 올렸고, 재가 되었다.', '왕도의 성문이 열렸다. 역시 이곳으로의 문은 움직이지 않았다.', '그자는 왕에게 패했다.'],
    ['하염없이 쓰러지는 밤이 이어졌다. 아니, 확실히 조금씩 버텨낸다. 왕홀이 내려오는 자리를 먼저 떠난다.', '마침내 왕을 넘었다. 왕은 선 채로 재가 되어 굳었다.', '밤이 되감겼다. 그자는 다시 눈을 떴고, 다시 걸었고, 다시 넘었다. 전보다 빨랐다.', '더 벼릴 것이 남았는지 모르겠다. 문이 열리지 않는 것은 그자 탓이 아니다.'],
    ['또다시 밤이 되풀이된다. 이제는 거의 부상도 입지 않는다.', '이토록 강인한 영혼은 처음이다.', '밤마다 문 앞에 앉아 있다. 문은 움직이지 않는다.', '해가 없다. 그것만 없다.'],
    () => [`${SAVE.runs}번째 밤이다.`, '그자가 한 밤 내내 보이지 않았다. 다시 나타났을 때 무언가를 쥐고 있었다.', '왕관이 재가 되지 않았다.', '안에 든 빛은 내가 가둔 해와 다르다. 출처를 모른다.', '문이 열렸다. 경첩 소리를 잊고 있었다.', '그자다. 제 발로 넘어왔다. 육체와 영혼이 온전하다. 그림자가 진다.', '성문 앞에 서서 위를 보고 있다. 눈이 부신지 한참 눈을 뜨지 못한다.', '드디어 그 아이를 다시 만날 수 있다.']];
  const LIB_SAY = { knight: ['…이 길이 전부 누군가 놓은 것이었나.', '내 맹세마저 그자가 쥐여 준 것이었단 말인가.'], ranger: ['…참 꼼꼼한 의뢰인이네.', '죽은 횟수까지 세어 두고.'], mage: ['…저는 같은 밤을 몇 번이나 걸은 걸까요.', '별자리의 빈자리는 이 위에 있겠네요.'], priest: ['…침묵하신 게 아니었군요.', '지켜보기만 한 이유를 직접 묻겠어요.'], gunner: ['…남 죽는 꼴을 구경하고 기록하는 놈이라.', '네 구덩이는 내가 직접 파 주마.'] };
  function readBook() { const pg = BOOK.map(p => typeof p === 'function' ? p() : p); S.st = 'read'; sfx('denCard');
    showTruthParchment({ no: '낮의 도시 · 탑의 서재', title: '기다린 자의 기록', ac: '#e8c36a', paras: pg[0], pages: pg.slice(1), onClose: () => { if (!S) return; S.read = true; S.st = 'lib'; S.t = 0; S.lc = { li: 0, gap: 0.7, on: -1 }; S.x = clampV(S.x, 300, 452); } }); } // 기록을 다 읽고 닫으면 → 컷신
  // 컷신: 위아래 띠 · 주인공 대사 둘(F) → 마법진이 켜지고 빛기둥 → 「…!」 → 흰색 · 세로 줄이 엇갈리며 늘어남 · 입자 → 애쉬른에게로
  function libUpdate(next, dt) { const c = S.lc, n = (LIB_SAY[G.cls] || LIB_SAY.knight).length;
    if (c.on < 0) { if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) sfx('blip', 0.9); } else if (next) { c.li++; c.gap = 0.15; if (c.li >= n) { c.on = S.t + 0.35; sfx('awaken'); } } }
    else if (S.t - c.on > 5.3) { if (meetReady()) meetStart(); else { end(); } } }
  // ---------------------------------------------------------------- v3.91 애쉬른과의 대면 (탑 중층 · 컷신)
  const AL = { knight: ['…말할 이유가 없다.', '남의 죽음을 엿보며 기록하던 자에게는 더더욱.', '내 맹세는 너에게 바치려던 것이 아니다.', '왕관도, 이 몸도 넘길 수 없다.'],
    ranger: ['영업 비밀.', '물어본다고 순순히 말할 줄 알았어?', '공짜로는 안 줘.', '넌 값을 치를 생각도 없어 보이고.', '그러니까 거래는 없어.'],
    mage: ['모든 걸 다 아시는 건 아니었군요.', '그렇다면 더더욱 알려 드릴 수 없어요.', '거절하겠어요.', '당신의 기록은 여기서 끝나요.'],
    priest: ['…당신이 주신 게 아니었나요?', '…그렇다면 말씀드릴 수 없어요.', '당신은 신이 아니었군요.', '그렇다면 따를 이유도 없어요.', '왕관도, 저도 드릴 수 없어요.'],
    gunner: ['알 거 없고.', '곧 죽을 놈한테 말해 줄 이유가 없지.', '줄 생각 없다.', '이 세계에 첫 무덤이 생기겠군.', '물론, 네 무덤이다.'] };
  function meetLines() { const h = AL[G.cls] || AL.knight, L = [['A', '……'], ['A', '왔군.'], ['A', '오래 기다렸네.'], ['A', '내 이름은 애쉬른.'], ['A', '그 기록을 쓴 자일세.'], ['A', '그 빛은… 내가 모르는 것이군.', 'crown'], ['A', '어디서 얻었나.']];
    h.slice(0, 2).forEach(s => L.push(['H', s])); L.push(['A', '…아무래도 좋네.'], ['A', '자네가 들고 온 그 왕관.'], ['A', '그리고 자네.'], ['A', '둘 다 내게 필요하네.'], ['A', '그 아이를 데려오려면.']);
    h.slice(2).forEach(s => L.push(['H', s])); L.push(['A', '그럴 줄 알았네.'], ['A', '몇 번이고 다시 걸어오던 자이니.'], ['A', '그럼, 억지로라도 받아 가겠네.']); return L; }
  const ARR = 2.9, TURN = 0.7, FLOAT = 26;
  let MB = null, MC = null, HC = null; const HW = 256, HH = 192, HOX = 112, HOY = 164; // v4.15 주인공을 그려 읽는 캔버스: 160×112(발 64, 84) → 256×192(발 112, 164) — 긴 무기(철퇴 등) 끝이 잘리던 문제 // 화면 버퍼 · 보조 캔버스 · 주인공을 그려 읽는 캔버스
  function meetStart() { S.sc = 4; S.st = 'meet'; S.t = 0; S.wash = 0; S.m = { li: -1, lt: 0, turn: -1, crown: -1, end: -1, L: meetLines(), cd: 0 }; dayMusic(); }
  function meetNext() { const m = S.m; if (S.t < ARR + 0.4 || m.end >= 0 || S.t - m.lt < 0.15) return; m.li++; m.lt = S.t; sfx('blip', 0.9);
    if (m.li === 1) m.turn = S.t; if (m.L[m.li] && m.L[m.li][2] === 'crown') m.crown = S.t; if (m.li >= m.L.length) m.end = S.t; }
  function meetUpdate(next) { const m = S.m; if (m.li < 0 && S.t > ARR + 0.6) meetNext(); else if (next) meetNext(); if (m.end >= 0 && S.t - m.end > 2.2) { bossStart(); return true; } return false; } // v3.98 흰빛이 차면 전투맵으로 (전투는 아직 없음)
  function ashPose(t) { const ph = Math.sin(t * 2.4), bob = Math.round(ph * 2.4) * 2, sb = Math.round(Math.sin(t * 1.25 + 1.1) * 2) * 2, wf = ph > 0.55 ? 0 : ph > -0.1 ? 1 : ph > -0.65 ? 2 : 3; return { bob, sb, wf }; }
  function meetScreen() { const t = S.t, m = S.m, F = MT.fx, I = MT.im, W = VW, H = VH, P = G.player, HX = F.hero[0], HY = F.hero[1], AX = F.ash[0], AY = F.ash[1];
    if (!MB) { MB = ctx.createImageData(W, H); MC = document.createElement('canvas'); MC.width = W; MC.height = H; const c = document.createElement('canvas'); c.width = HW; c.height = HH; HC = { c, g: c.getContext('2d', { willReadFrequently: true }) }; }
    const D = MB.data; D.set(MT.bgd);
    const setPx = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return; for (let j = 0; j < 2; j++) { const o = ((y + j) * W + x) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; } };
    const mul = (x, y, k, a) => { if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const o = ((y + j) * W + x + i) * 4; D[o] = D[o] * k + a; D[o + 1] = D[o + 1] * k + a + 2; D[o + 2] = D[o + 2] * k + a; } };
    const isF = (x, y) => { const cx = x >> 1, cy = y >> 1, i = cy * F.W + cx; return cx >= 0 && cy >= 0 && cx < F.W && cy < F.H && (MT.floor[i >> 3] >> (7 - (i & 7)) & 1); };
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { if (!isF(x, y)) continue; const v = x * 0.5 - y + 900, bm = Math.sin(v * 0.017 + time * 0.22) + 0.55 * Math.sin(v * 0.043 + 1.3 - time * 0.12), lv = bm > 1.05 ? 0.34 : bm > 0.75 ? 0.16 : 0; // 사선으로 드는 햇살 (디더)
      if (lv && dq(x >> 1, y >> 1) < lv) { const o = (y * W + x) * 4; setPx(x, y, (D[o] + (255 - D[o]) * 0.45) | 0, (D[o + 1] + (246 - D[o + 1]) * 0.45) | 0, (D[o + 2] + (206 - D[o + 2]) * 0.45) | 0); } }
    for (const B of F.bricks) { const dy = Math.round(Math.sin(time * B.w + B.f) * B.a) * 2, dx = Math.round(Math.sin(time * B.w * 0.6 + B.f * 1.7) * B.b) * 2; let q = 0; for (let j = 0; j < B.h; j++) for (let i = 0; i < B.n; i++, q += 3) if (B.c[q] >= 0) setPx(B.x + i * 2 + dx, B.y + j * 2 + dy, B.c[q], B.c[q + 1], B.c[q + 2]); }
    for (const R of F.runes) { const Gl = F.glyphs[R.g], dy = Math.round(Math.sin(time * R.w + R.f) * 1.5) * 2, fl = Math.sin(time * 2.1 + R.f * 3); if (fl < -0.84) continue; const br = fl > 0.55; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (Gl[j][i] === '#') setPx(R.x + i * 2, R.y + j * 2 + dy, br ? 232 : 140, br ? 246 : 206, 255); }
    // 주인공을 보조 캔버스에 그려 둠 (그림자 · 도착 효과에 씀)
    const heroOn = t > ARR - 0.2; Object.assign(P, { face: 1, moving: false, state: 'idle' });
    const main = ctx, wt0 = WTEXT.length, np0 = G.parts.length, ox = P.x, oy = P.y; let hd = null;
    try { HC.g.setTransform(1, 0, 0, 1, 0, 0); HC.g.clearRect(0, 0, HW, HH); HC.g.imageSmoothingEnabled = false; HC.g.setTransform(1, 0, 0, 1, HOX - snap2(P.x), HOY - snap2(P.y)) /* v3.93 반 픽셀에 그려 도트가 뭉개지던 문제 */; ctx = HC.g; drawPlayer(); } catch (e) { console.error(e); } finally { ctx = main; WTEXT.length = Math.min(WTEXT.length, wt0); G.parts.length = Math.min(G.parts.length, np0); }
    hd = HC.g.getImageData(0, 0, HW, HH).data;
    // 그림자: 주인공 · 애쉬른 모두 해 반대쪽으로 사선으로 길게 (바닥 타일 위에만 · 디더)
    if (heroOn) { const seen = new Set(); for (let y = 0; y < HOY + 6; y += 2) for (let x = 0; x < HW; x += 2) { if (hd[(y * HW + x) * 4 + 3] < 128) continue; const h = HOY + 6 - y, X = (HX - HOX + x + Math.round(h * 0.9)) & ~1, Y = (HY + 4 + Math.round(h * 0.45)) & ~1, k = X * 1000 + Y; if (seen.has(k) || (((X >> 1) + (Y >> 1)) & 1) || !isF(X, Y)) continue; seen.add(k); mul(X, Y, 0.42, 6); } }
    const AP = ashPose(time);
    { if (!MT.ash) { const c = document.createElement('canvas'); c.width = 75; c.height = 52; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(I.wfB1, 0, 0); q.drawImage(I.back, 0, 0); MT.ash = q.getImageData(0, 0, 75, 52).data; }
      const seen = new Set(); for (let y = 0; y < 52; y++) for (let x = 0; x < 75; x++) { if (!MT.ash[(y * 75 + x) * 4 + 3]) continue; const h = (46 - y) * 2 + FLOAT - AP.bob, X = (AX - 66 + x * 2 + Math.round(h * 0.9)) & ~1, Y = (AY + Math.round(h * 0.45)) & ~1, k = X * 1000 + Y; if (seen.has(k) || (((X >> 1) + (Y >> 1)) & 1) || !isF(X, Y)) continue; seen.add(k); mul(X, Y, 0.5, 6); } }
    { const B = F.beam, br = B.rx; // 빛기둥
      for (let dx = -br; dx <= br; dx += 2) { const x = B.x + dx, a = Math.abs(dx) / br, yb = (B.y + B.e * Math.sqrt(br * br - dx * dx)) & ~1, cs = Math.sin(x * 0.9) * 2.2;
        for (let y = 0; y <= yb; y += 2) { const fl = 0.5 + 0.5 * Math.sin(y * 0.045 + time * 2.6 + cs), th = (a < 0.3 ? 1.1 : a < 0.62 ? 0.8 - (a - 0.3) : 0.46 - (a - 0.62)) + (fl - 0.5) * 0.36; if (dq(x >> 1, y >> 1) >= th) continue;
          const k = (a < 0.3 ? 0.82 : a < 0.62 ? 0.56 : 0.34) * (0.78 + 0.22 * fl), o = (y * W + x) * 4; setPx(x, y, (D[o] + (255 - D[o]) * k) | 0, (D[o + 1] + (249 - D[o + 1]) * k) | 0, (D[o + 2] + (218 - D[o + 2]) * k) | 0); } }
      for (let n = 0; n < 24; n++) { const ph = (time * (0.3 + (n % 5) * 0.06) + n * 0.173) % 1, x = (B.x + Math.sin(n * 2.4) * 34) & ~1, y = (B.y + 10 - ph * 360) & ~1; setPx(x, y, 255, 250, 226); } }
    { const k = 1 - (AP.bob + 6) / 60, rx = Math.round(22 * k) & ~1, ry = Math.round(7 * k) & ~1, cx = AX + 2, cy = AY + 2; // 떠 있는 몸 바로 아래 작은 그림자 — 높이 뜰수록 작고 옅게
      for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) { const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d > 1) continue; const X = (cx + x) & ~1, Y = (cy + y) & ~1; if (!isF(X, Y) || dq(X >> 1, Y >> 1) >= (d < 0.5 ? 1.01 : 0.55) * k) continue; mul(X, Y, 0.5, 4); } }
    // 도착: 서재에서 흩어진 입자가 거꾸로 모여 주인공이 된다
    if (t < ARR && t > 0.5) { const hs = 5.0 - Math.min(3.0, (t - 0.5) * 3.0 / (ARR - 0.6)), wk = hs < 2.7 ? clampV((hs - 2.0) / 0.7, 0, 1) : 1, st = hs < 2.7 ? 0 : Math.min(1, (hs - 2.7) / 0.9), pt = hs < 3.6 ? 0 : (hs - 3.6) / 1.4;
      const hw = HW, hh = HH, oxh = HX - HOX, oyh = HY - HOY, stg = Math.round(st * 9 + Math.min(1, pt) * 5) * 2, sy = 1 + st * st * 1.2, sx = 1 - st * 0.3, H2 = Math.round(hh * sy), W2 = Math.max(2, Math.round(hw * sx)), fy = oyh + hh, cxh = oxh + hw / 2;
      for (let Y = 0; Y < H2; Y += 2) for (let X = 0; X < W2; X += 2) { const sp = (Math.min(hh - 1, (Y / H2 * hh) | 0) * hw + Math.min(hw - 1, (X / W2 * hw) | 0)) * 4; if (hd[sp + 3] < 128) continue;
        let px = (cxh - W2 / 2 + X) & ~1, py = ((fy - H2 + Y) & ~1) + (((X >> 1) & 1) ? -stg : stg) - stg; const wh = dq(X >> 1, Y >> 1) < wk * 1.1; let r = wh ? 255 : hd[sp], g = wh ? 255 : hd[sp + 1], b = wh ? 255 : hd[sp + 2];
        if (pt > 0) { const hv = ((X * 37 + Y * 91) % 97) / 97, q = (pt - Math.max(0, (Y - H2 + 112 * sy) / (112 * sy)) * 0.42 - hv * 0.22) / 0.42; if (q > 0) { if (q > 1 || dq((X >> 1) + 1, (Y >> 1) + 2) > 1.05 - q * 0.8) continue; py = (py - q * q * 190) & ~1; px = (px + Math.sin(hv * 40) * q * 16) & ~1; r = 255 - q * 70; g = 255 - q * 28; b = 255; } }
        setPx(px, py, r | 0, g | 0, b | 0); } }
    const en = m.end >= 0 ? t - m.end : -1; // 끝: 고리가 타오르며 금빛 고리가 퍼짐
    if (en > 0 && en <= 1.1) { const cy0 = AY - FLOAT + AP.bob - 26, rr = en * 160; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const d = Math.hypot(x - AX, (y - cy0) * 1.15); if (Math.abs(d - rr) < 10 && dq(x >> 1, y >> 1) < 0.55 - Math.abs(d - rr) / 22) { const o = (y * W + x) * 4; setPx(x, y, (D[o] + (255 - D[o]) * 0.7) | 0, (D[o + 1] + (226 - D[o + 1]) * 0.7) | 0, (D[o + 2] + (120 - D[o + 2]) * 0.7) | 0); } } }
    MC.getContext('2d').putImageData(MB, 0, 0);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(MC, 0, 0);
    // 애쉬른 (75×52칸 · 2배): 떠서 들썩이고, 날갯짓 · 눈 깜빡임 · 엇박으로 따라오는 빛고리 · 돌아볼 때 왕홀이 몸 뒤로 돌아 반대편으로
    const aox = AX - 66, aoy = AY - FLOAT + AP.bob - 92, tr = m.turn >= 0 ? (t - m.turn) / TURN : -1, front = tr >= 0.5, bk = time % 3.1, blink = tr > 1 && (bk < 0.12 || (Math.floor(time / 3.1) % 3 === 1 && bk > 0.28 && bk < 0.4)), lift = en > 0 ? Math.min(1, en / 0.8) : 0;
    const dr = (im, dx, dy) => ctx.drawImage(im, aox + (dx || 0), aoy + (dy || 0), im.width * 2, im.height * 2);
    const th = tr < 0 ? Math.PI : tr >= 1 ? 0 : Math.PI * (1 - (1 - Math.cos(Math.PI * tr)) / 2), scx = Math.round(19 * Math.cos(th)) * 2 - 38, scy = -Math.round(5 * Math.sin(th)) * 2, behind = Math.sin(th) > 0.35;
    const scep = () => dr(I.scep, scx, AP.sb - AP.bob + scy - Math.round(lift * 22) * 2), rdy = Math.round(Math.sin(time * 2.4 - 2.1) * 2.6) * 2 - AP.bob;
    if (behind) scep();
    if (front) { dr(lift > 0 ? I.ringsHot : I.rings, 0, rdy); dr(I['wf' + AP.wf]); dr(blink ? I.blink : I.front); }
    else { dr(I['wfB' + AP.wf]); dr(I.back); dr(I.rings, 0, rdy); }
    if (!behind) scep();
    if (heroOn) { if (t < ARR + 0.4) ctx.globalAlpha = 1; ctx.drawImage(HC.c, HX - HOX, HY - HOY); crownAt(HX, HY, 1, m.crown >= 0 ? Math.min(1, (t - m.crown) / 0.9) : 0); }
    ctx.drawImage(I.fg, 0, 0);
    if (t < 0.9) { ctx.fillStyle = '#fff8de'; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (dq(x >> 1, y >> 1) < 1 - t / 0.9) ctx.fillRect(x, y, 2, 2); } // 서재에서 이어지는 흰빛이 걷힘
    if (en > 1.1) { const n = Math.min(16, Math.floor((en - 1.1) / 0.9 * 17)); ctx.fillStyle = '#fffcec'; if (n >= 16) ctx.fillRect(0, 0, W, H); else for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (dq(x >> 1, y >> 1) < n / 16) ctx.fillRect(x, y, 2, 2); } // 흰빛 → 전투 맵 (다음 설계)
    if (m.li >= 0 && m.li < m.L.length && en < 0) { const L = m.L[m.li], key = m.li < m.L.length - 1 ? '넘기기' : '닫기';
      if (L[0] === 'A') { const fy = AY - FLOAT + AP.bob; paintBubble(L[1], AX, fy - 40, 0); bubbleKey(L[1], key, AX, fy - 54); } else { paintBubble(L[1], HX + 4, HY - 60, 0); bubbleKey(L[1], key, HX + 4, HY - 74); } } // v3.92 말주머니를 머리 바로 위로 (너무 높던 자리를 내림)
    ctx.restore(); }
  // ---------------------------------------------------------------- 맵 (그림 좌표 · 발 위치 기준)
  const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  // v3.94 광장 · 탑을 둘러싼 같은 성벽: 네 모서리의 비스듬한 벽 위로 못 올라감 (아래 모서리는 몸 폭만큼 앞에서 멈춤) — W · H는 맵 크기
  const cornerOK = (x, y, W, H) => { const ex = x > W / 2 ? x : W - x; return !(y < 166 + (ex - (W - 98)) * 0.87 || y > H - 160 - (ex + 12 - (W - 105)) * 1.07); };
  const CORNER_FRONT = [[-144, -99], [0, -253], [0, 0], [-144, 0]]; // 아래 모서리 앞벽 (맵 오른쪽 아래 기준) — 주인공을 가림
  const MAPS = [
    { k: 'gate', w: 768, h: 432, free: (x, y) => x >= 212 && x <= 556 && y <= 424 && (y >= 100 || (Math.abs(x - 384) < 30 && y >= 60)) },
    { k: 'plaza', w: 1704, h: 1422, free: (x, y) => { if (x < 56 || x > 1648 || y < (Math.abs(x - 852) < 30 ? 136 : 156)) return false; if (y > 1264 && !(Math.abs(x - 852) < 44 && y <= 1410)) return false; // v3.93 아래 성벽 갓돌에 발이 걸치지 않게
        if (!cornerOK(x, y, 1704, 1422)) return false; // v3.92 네 모서리의 비스듬한 성벽 위로는 못 올라감
        for (const bx of [12, 248, 484, 844, 1080, 1316]) for (const by of [16, 288, 592, 864]) if (x > 78 + bx && x < 84 + bx + 214 && y > 126 + by && y < 132 + by + 226) return false; // 집 · 공원 구획
        return true; } }, // v3.92 가운데 둥근 장식은 바닥 장식 · 주민은 마나로 비친 모습이라 지나갈 수 있음
    { k: 'tower', w: 1464, h: 1434, free: (x, y) => { if (x < 56 || x > 1408 || y < 196) return false; if (y > 1276 && !(Math.abs(x - 732) < 44 && y <= 1422)) return false; if (!cornerOK(x, y, 1464, 1434)) return false; // v3.94 모서리 성벽
        const pl = inE(x, y, 732, 712, 286, 100); // 탑 둘레의 둥근 광장
        if (!pl) for (const bx of [96, 808]) for (const by of [192, 776]) if (x > bx - 14 && x < bx + 574 && y > by - 14 && y < by + 470) return false; // 저수지 넷
        if (inE(x, y, 732, 716, 196, 76)) return false; // 탑 밑동
        if (Math.abs(x - 732) < 190 && y < 716) return false; // 탑 뒤쪽 (탑 그림에 가려지는 자리)
        return true; } },
    { k: 'lib', w: 752, h: 778, free: (x, y) => (inE(x, y, 376, 566, 292, 138) && !inE(x, y, 376, 560, 44, 40)) || (Math.abs(x - 376) < 32 && y >= 640 && y <= 752) }];
  MAPS[4] = MAPS[0]; MAPS[5] = { k: 'boss', w: 768, h: 432, free: (x, y) => x >= 16 && x <= 752 && y >= 40 && y <= 424 }; // v3.98 애쉬른 전투맵: 화면 전체가 싸우는 자리 // v3.92 탑 내부 서재: 둥근 바닥 (가운데 마법진 위 떠 있는 책 바로 밑은 막음) · 아래 계단
  // ---------------------------------------------------------------- v3.98 애쉬른 전투맵: 보이지 않는 바닥 위 · 발아래로 해가 뜨지 않는 밤의 세계(구체)
  function planetInit() {
const W=384,H=216, pc=document.createElement('canvas'); pc.width=W; pc.height=H; const pg=pc.getContext('2d'), PI=pg.createImageData(W,H), PD=PI.data;
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5], dq=(x,y)=>(BY[((y&3)<<2)|(x&3)]+0.5)/16;
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const RAMP_SEA=['#030409','#05070f','#080c1a','#0c1326'].map(hex), RAMP_LAND=['#08080b','#0f0e13','#17151c','#211e27','#2b2732'].map(hex), RAMP_CLD=['#1c2030','#272c3e','#353c52','#454d66'].map(hex), SPACE=hex('#04050a');
function ramp(R,v,x,y){ v=Math.max(0,Math.min(0.9999,v))*(R.length-1); const i=Math.floor(v), f=v-i; return R[Math.min(R.length-1, i+(f>dq(x,y)?1:0))]; }
// 값 노이즈 (가로로 이어짐: 한 바퀴가 정수 칸이 되게)
function mkNoise(seed){ const N=256, g=new Float32Array(N*N); let s=seed; for(let i=0;i<N*N;i++){ s=(s*1103515245+12345)&0x7fffffff; g[i]=s/0x7fffffff; }
  const sm=t=>t*t*(3-2*t);
  return (x,y,per)=>{ const at=(a,b)=>g[(((b%N)+N)%N)*N+(((a%per)+per)%per)]; const xi=Math.floor(x), yi=Math.floor(y), fx=sm(x-xi), fy=sm(y-yi); const a=at(xi,yi),b=at(xi+1,yi),c=at(xi,yi+1),d=at(xi+1,yi+1); return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }; }
const n1=mkNoise(17), n2=mkNoise(91);
const TW=512, TH=256, LAND=new Float32Array(TW*TH), CLD=new Float32Array(TW*TH);
for(let y=0;y<TH;y++) for(let x=0;x<TW;x++){ const u=x/TW, v=y/TH; let l=0,a=0.5,f=1; for(let o=0;o<5;o++){ l+=a*n1(u*8*f,v*4*f+o*7,8*f); a*=0.5; f*=2; }
  let c=0; a=0.5; f=1; for(let o=0;o<5;o++){ c+=a*n2(u*12*f,v*7*f+o*5,12*f); a*=0.5; f*=2; } LAND[y*TW+x]=l; CLD[y*TW+x]=c; }
// 불빛: 땅 위에 무리지어
const LIGHTS=[]; { let s=99; const r=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; // 대륙의 불빛: 해안을 따라 촘촘히, 안쪽은 드문드문 · 몇몇은 무리(도시)
  for(let k=0;k<9000;k++){ const u=r()*TW, v=TH*0.08+r()*TH*0.84, l=LAND[(v|0)*TW+(u|0)]; if(l<0.47) continue; const coast=l<0.53; if(r()>(coast?0.7:0.22)) continue;
    LIGHTS.push({u,v,ph:r()*6.28,big:r()<0.05,red:r()<0.12,b:0.45+r()*0.55}); }
  for(let k=0;k<26;k++){ const u=r()*TW, v=TH*0.15+r()*TH*0.7; if(LAND[(v|0)*TW+(u|0)]<0.5) continue; for(let i=0;i<14;i++) LIGHTS.push({u:(u+(r()-0.5)*9+TW)%TW, v:v+(r()-0.5)*5, ph:r()*6.28, big:i<2, red:false, b:0.8+r()*0.2}); } }
// 구체 좌표 미리 계산
const CX=192, CY=196, R=206, SPH=new Float32Array(W*H*3), INS=new Uint8Array(W*H);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const nx=(x+0.5-CX)/R, ny=(y+0.5-CY)/R, d=Math.hypot(nx,ny), i=y*W+x; if(d<1){ const z=Math.sqrt(1-d*d); INS[i]=1; SPH[i*3]=Math.atan2(nx,z); SPH[i*3+1]=Math.asin(Math.max(-1,Math.min(1,ny))); SPH[i*3+2]=z; } else { INS[i]=0; SPH[i*3+2]=d; } }
const STARS=[]; { let s=7; const r=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; }; for(let k=0;k<260;k++){ const x=Math.floor(r()*W), y=Math.floor(r()*H); if(!INS[y*W+x]) STARS.push({x,y,ph:r()*6.28,b:r()}); } }
function planet(t){ const rot=t*0.012, crot=t*0.02;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x, o=i*4; let c;
    if(INS[i]){ const lon=SPH[i*3]+rot, lat=SPH[i*3+1], z=SPH[i*3+2]; const u=((lon/6.2832)%1+1)%1, v=lat/3.1416+0.5, tx=(u*TW)|0, ty=Math.min(TH-1,(v*TH)|0);
      const land=LAND[ty*TW+tx], nx=(x+0.5-CX)/R, ny=(y+0.5-CY)/R, lam=Math.max(0,-0.52*nx-0.58*ny+0.63*z), lim=Math.min(1.25,0.12+0.55*Math.pow(z,1.1)+0.7*lam*lam); // 구체감: 가장자리로 갈수록 어둡고, 왼쪽 위에서 흐린 별빛이 비침
      if(land>0.47) c=ramp(RAMP_LAND,((land-0.47)*3.0)*lim+0.08,x,y); else c=ramp(RAMP_SEA,(0.3+land*0.95)*lim,x,y);
      const cu=((((SPH[i*3]+crot)/6.2832)%1+1)%1), cl=CLD[ty*TW+((cu*TW)|0)], cd=(cl-0.5)*3.0*lim; if(cd>dq(x+1,y+2)*0.9) c=ramp(RAMP_CLD,cd*0.8,x,y);
      if(z<0.3){ const k=Math.pow((0.3-z)/0.3,1.6)*(0.55+0.6*Math.max(0,-nx*0.6-ny*0.8)); if(k>dq(x,y)) c=k>0.7?[48,84,156]:[24,42,86]; } }
    else { const d=SPH[i*3+2]; c=SPACE; if(d<1.07){ const k=1-(d-1)/0.07, sd=0.6+0.5*Math.max(0,-(x-CX)/R*0.6-(y-CY)/R*0.8); if(k*k*sd>dq(x,y)) c=d<1.01?[70,112,196]:d<1.03?[34,58,118]:[16,26,56]; } }
    PD[o]=c[0]; PD[o+1]=c[1]; PD[o+2]=c[2]; PD[o+3]=255; }
  for(const s of STARS){ const tw=0.5+0.5*Math.sin(t*1.7+s.ph*3); if(tw<0.25) continue; const o=(s.y*W+s.x)*4, b=s.b>0.85?220:s.b>0.5?140:90; PD[o]=b*0.85|0; PD[o+1]=b*0.9|0; PD[o+2]=b; }
  // 불빛 (보이는 반구만): 대부분 한 칸짜리 따뜻한 점, 큰 도시는 둘레에 디더 번짐 · 불탄 자리는 붉게 일렁임
  const put=(xx,yy,c)=>{ const o=(yy*W+xx)*4; PD[o]=c[0]; PD[o+1]=c[1]; PD[o+2]=c[2]; };
  for(const L of LIGHTS){ const lon=L.u/TW*6.2832-rot, lat=(L.v/TH-0.5)*3.1416; let a=((lon+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI; if(Math.abs(a)>1.5) continue;
    const z=Math.cos(lat)*Math.cos(a), nx=Math.cos(lat)*Math.sin(a), ny=Math.sin(lat); if(z<0.08) continue; const x=Math.round(CX+nx*R-0.5), y=Math.round(CY+ny*R-0.5); if(x<1||y<1||x>=W-1||y>=H-1) continue;
    const i=y*W+x; if(!INS[i]) continue; const fl=L.red?0.55+0.45*Math.sin(t*5.3+L.ph):0.8+0.2*Math.sin(t*1.3+L.ph), k=L.b*fl*Math.min(1,z*2.2);
    const core=L.red?[255,110,60]:k>0.75?[255,214,140]:k>0.5?[236,164,86]:[150,96,50], gl=L.red?[100,34,20]:[84,54,28];
    if(L.big) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(dq(x+dx,y+dy)<0.6*k) put(x+dx,y+dy,gl);
    if(k>0.2) put(x,y,core); }
  pg.putImageData(PI,0,0); }
    return { c: pc, draw: planet };
  }
  let PLN = null, ASHF = null;
  const BOSS_TITLE = '애쉬른', BOSS_SUB = '되감긴 모든 밤을 지켜보는 자';
  function bossStart() { S.sc = 5; S.st = 'walk'; S.t = 0; S.wash = 0; S.boss = { t0: 0 }; S.x = 384; S.y = 352; actReset(); Object.assign(G.player, { face: 1 }); dayMusic(); }
  function bossTitle(t) { const a0 = 1.2, a1 = 5.0; if (t < a0 || t > a1) return; const a = Math.min(clampV((t - a0) / 0.3, 0, 1), clampV((a1 - t) / 0.4, 0, 1));
    const out = (str, x, y, col, o, sh) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o, o], [-o, o], [o, -o], [-o, -o]]) ctx.fillText(str, x + dx, y + dy); if (sh) { ctx.fillText(str, x + 2, y + 4); ctx.fillText(str, x, y + 6); ctx.fillStyle = sh; ctx.fillText(str, x, y + 2); } ctx.fillStyle = col; ctx.fillText(str, x, y); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.ceil(a * 3) / 3; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 24px Galmuri11'; try { ctx.letterSpacing = '3px'; } catch (e) {} out(BOSS_TITLE, VW / 2 + 2, 206, '#f2d78c', 2, '#7a4a12'); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.font = '10px Galmuri9'; out(BOSS_SUB, VW / 2, 228, '#efe6d2', 1); ctx.restore(); }
  function ashernDraw(AX, AY, t) { const I = MT.im, P = ashPose(t), aox = AX - 66, aoy = AY - 40 + P.bob - 92, dr = (im, dx, dy) => ctx.drawImage(im, aox + (dx || 0), aoy + (dy || 0), im.width * 2, im.height * 2), rdy = Math.round(Math.sin(t * 2.4 - 2.1) * 2.6) * 2 - P.bob, bk = t % 3.1, blink = bk < 0.12 || (Math.floor(t / 3.1) % 3 === 1 && bk > 0.28 && bk < 0.4);
    for (let yy = -6; yy <= 6; yy += 2) for (let xx = -18; xx <= 18; xx += 2) { const d = Math.hypot(xx / 18, yy / 6); if (d > 1) continue; if (dq((AX + xx) >> 1, (AY + 2 + yy) >> 1) < (1 - d * d) * 0.45) { ctx.fillStyle = '#000006'; ctx.fillRect((AX + xx) & ~1, (AY + 2 + yy) & ~1, 2, 2); } } // 떠 있는 몸 아래 디더 그림자
    dr(I.rings, 0, rdy); dr(I['wf' + P.wf]); dr(blink ? I.blink : I.front); dr(I.scep, 0, P.sb - P.bob); }
  function bossScreen() { const t = S.t, P = G.player; if (!PLN) PLN = planetInit(); if (!ASHF) { ASHF = []; for (let i = 0; i < 40; i++) ASHF.push({ x: Math.random() * VW, y: Math.random() * VH, s: 6 + Math.random() * 14, ph: Math.random() * 6 }); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    PLN.draw(time); ctx.drawImage(PLN.c, 0, 0, VW, VH);
    for (const f of ASHF) { const y = ((f.y - time * f.s) % 460 + 460) % 460 - 14, x = (f.x + Math.sin(time * 0.7 + f.ph) * 12 + time * 4) % VW; if (((x >> 1) + (y >> 1) + Math.floor(time * 3)) % 7 === 0) continue; ctx.fillStyle = f.s > 14 ? '#8a8a96' : '#55555f'; ctx.fillRect(x & ~1, y & ~1, 2, 2); } // 잿가루가 천천히 떠오름
    ctx.restore();
    const AX = 384, AY = 168, hx = Math.round(S.x), hy = Math.round(S.y), drawH = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let yy = -4; yy <= 4; yy += 2) for (let xx = -12; xx <= 12; xx += 2) { const d = Math.hypot(xx / 12, yy / 4); if (d <= 1 && dq((hx + xx) >> 1, (hy + 1 + yy) >> 1) < (1 - d * d) * 0.5) { ctx.fillStyle = '#000006'; ctx.fillRect((hx + xx) & ~1, (hy + 1 + yy) & ~1, 2, 2); } } ctx.restore(); heroDraw(0, 0); crownAt(hx, hy, P.face, 0); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    if (hy < AY) { drawH(); ctx.setTransform(1, 0, 0, 1, 0, 0); ashernDraw(AX, AY, time); } else { ashernDraw(AX, AY, time); drawH(); }
    ctx.restore(); bossTitle(t);
    if (t < 0.9) { const n = Math.min(16, Math.floor((1 - t / 0.9) * 17)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fffcec'; for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) if (BYR[(((y >> 1) & 3) << 2) | ((x >> 1) & 3)] < n) ctx.fillRect(x, y, 2, 2); ctx.restore(); } } // 대면 끝의 흰빛에서 걷혀 나옴
  // 낮의 도시 음악: 탑 밖(성문 앞 · 광장 · 탑 맵)은 거의 소리가 없고, 탑 안(서재 · 대면 · 전투맵)은 낮은 오르간의 성가
  function dayMusic() { if (!S) return; try { window.AudioSys.setMood(S.sc >= 3 ? 'dayTower' : 'dayOut', true); } catch (e) { /* 소리 없음 */ } }
  // ---------------------------------------------------------------- 드나들기
  // o.sx · o.sy: 감상 대사가 끝난 순간 주인공의 화면 자리 · o.onEnd: 탑 문으로 들어간 뒤 부를 함수 (임시: 4장으로)
  function start(o) { o = o || {}; if (!ready()) return false; const P = G.player;
    S = { sc: o.sc || 0, x: 384, y: 300, st: 'walk', t: 0, wash: 0, ox: 384, oy: 40, greet: { id: -1, t0: -9 }, pass: {}, cut: null, seen: !!o.seen, onEnd: o.onEnd || null, back: { x: P.x, y: P.y } };
    if (S.sc === 0 && o.sx != null) { S.x = clampV(o.sx, 216, 552); S.y = clampV(o.sy, 104, 420); }
    if (S.sc === 1) { S.x = 852; S.y = 1392; S.st = 'in'; S.wash = 1.15; } if (S.sc === 2) { S.x = 732; S.y = 1404; S.st = 'in'; S.wash = 1.15; } if (S.sc === 3) { S.x = 376; S.y = 748; S.st = 'in'; S.wash = 1.15; } if (S.sc === 4) meetStart(); if (S.sc === 5 && meetReady()) bossStart();
    Object.assign(P, { state: 'idle', moving: false, inv: 0, iframe: 0, hurtT: 0, idleT: 0 }); G.prompt = null; G.parts = []; G.fx = []; G.proj = []; G.mproj = []; // v3.93 제단 방에 남아 있던 불티 · 이펙트가 낮의 도시 맵 위에 그려지던 문제
    dayMusic(); // v3.98 낮의 도시 음악 (탑 밖은 거의 무음 · 탑 안은 성가)
    return true; }
  function end() { const s = S; if (!s) return; S = null; Object.assign(G.player, { x: s.back.x, y: s.back.y, moving: false }); if (s.onEnd) s.onEnd(); }
  const on = () => !!S, cine = () => !!(S && (S.st === 'cut' || S.st === 'out' || S.st === 'full' || S.st === 'in' || S.st === 'meet' || S.st === 'lib' || S.st === 'pan' || S.st === 'read' || S.st === 'say'));
  function goMap(n) { S.sc = n; S.st = 'in'; S.t = 0; S.greet = { id: -1, t0: -9 }; dayMusic(); if (n === 1) { S.x = 852; S.y = 1392; } else if (n === 3) { S.x = 376; S.y = 748; } else { S.x = 732; S.y = 1404; } }
  // ---------------------------------------------------------------- 진행
  // v3.92 걷는 동안에도 공격 · 스킬 · 회피를 쓸 수 있게: 게임의 주인공 갱신을 낮의 도시 맵 좌표로 잠깐 옮겨 돌린다 (막힌 자리는 맵 규칙으로 되돌림)
  function act(dt, M, cx, cy) { const P = G.player, A0 = { x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1 }, ob = G.obs, en = G.enemies, cam0 = { x: cam.x, y: cam.y }, bx = P.x, by = P.y;
    Object.assign(A, { x0: 0, y0: 0, x1: M.w, y1: M.h }); G.obs = []; G.enemies = []; cam.x = cx; cam.y = cy; P.x = S.x; P.y = S.y; const ox = P.x, oy = P.y;
    const np0 = G.parts.length, nf0 = G.fx.length; try { updatePlayer(dt); updateProj(dt); if (typeof updateMProj === 'function') updateMProj(dt); } catch (e) { console.error(e); }
    for (let i = np0; i < G.parts.length; i++) G.parts[i].dc = 1; for (let i = nf0; i < G.fx.length; i++) G.fx[i].dc = 1; // 낮의 도시에서 생긴 것만 표시 (뒤의 제단 방 그리기가 만드는 불티는 빼고)
    if (!M.free(P.x, P.y)) { if (M.free(P.x, oy)) P.y = oy; else if (M.free(ox, P.y)) P.x = ox; else { P.x = ox; P.y = oy; } }
    S.x = P.x; S.y = P.y; P.x = bx; P.y = by; Object.assign(A, A0); G.obs = ob; G.enemies = en; cam.x = cam0.x; cam.y = cam0.y;
    for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vx *= 0.96; } G.parts = G.parts.filter(p => p.t > 0);
    for (const f of G.fx) { f.t -= dt; if (f.grow) f.r += f.grow * dt; if (f.kind === 'spark') { f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * dt; } } G.fx = G.fx.filter(f => f.t > 0); }
  const actReset = () => { const P = G.player; Object.assign(P, { state: 'idle', t: 0, moving: false }); G.proj = []; G.mproj = []; G.fx = []; G.parts = []; };
  const nearBook = () => S.sc === 3 && LIB && !S.read && Math.hypot(S.x - 376, (S.y - 610) * 1.7) < 60;
  function update(dt) { if (!S) return false; const P = G.player, M = MAPS[S.sc] || MAPS[0]; S.t += dt; flashT = Math.max(0, flashT - dt); G.prompt = null;
    if (S.st === 'walk') { const [cx, cy] = dcCam();
      if (take('escape')) { for (const k in pressed) pressed[k] = false; actReset(); openPause(); return true; } // v4.04 걷는 동안 ESC로 일시 정지 (키를 전부 먹어 ESC가 안 먹히던 문제)
      if (nearBook() && take('f')) { for (const k in pressed) pressed[k] = false; actReset(); readBook(); return true; } // 서재: 떠 있는 책 읽기
      act(dt, M, cx, cy); for (const k in pressed) pressed[k] = false;
      if (S.sc === 0 && Math.abs(S.x - 384) < 30 && S.y < 96) { S.st = 'out'; S.t = 0; S.to = 1; S.ox = 384; S.oy = 40; actReset(); } // 열린 성문 안으로
      else if (S.sc === 1 && Math.abs(S.x - 852) < 30 && S.y < 150) { S.st = 'out'; S.t = 0; S.to = 2; actReset(); } // 광장 북문
      else if (S.sc === 2 && Math.abs(S.x - 732) < 26 && S.y > 716 && S.y < 800 && inE(S.x, S.y, 732, 716, 210, 86)) { S.st = 'out'; S.t = 0; S.to = 3; actReset(); } // 탑 문 → 서재
      // 주민 인사: 가장 가까운 한 명만, 다가갈 때마다 처음처럼 · 몸이 겹치면 마나로 비친 모습이 흐트러짐
      if (S.sc === 1) { let best = -1, bd = 104; for (let i = 0; i < RES.length; i++) { const d = Math.hypot(RES[i][0] - S.x, (RES[i][1] - S.y) * 1.3); if (d < bd) { bd = d; best = i; } if (inE(S.x, S.y, RES[i][0], RES[i][1] - 4, 15, 10)) { const q = S.pass[i] || (S.pass[i] = { t0: time }); if (time - (q.t1 || -9) > 0.7) q.t0 = time; q.t1 = time; } } if (best !== S.greet.id) S.greet = { id: best, t0: S.t0 = time }; }
      return true; }
    const next = take('f') || take(' ') || take('enter'); for (const k in pressed) pressed[k] = false;
    let my = 0;
    if (S.st === 'out') { my = -0.3; S.y -= 46 * dt; S.wash = Math.max(0, (S.t - 0.3) / 1.1); if (S.t > 1.5) { S.st = 'full'; S.t = 0; S.wash = 1.2; } }
    else if (S.st === 'full') { if (S.t > 0.45) { if (S.to === 3 && !LIB) { if (meetReady()) meetStart(); else { end(); return true; } } else goMap(S.to); } } // v3.92 탑 문 → 서재 (서재 그림이 없으면 대면으로)
    else if (S.st === 'meet') { if (meetUpdate(next)) return true; }
    else if (S.st === 'lib') { libUpdate(next, dt); }
    else if (S.st === 'pan') { if (S.t > PAN.up + PAN.hold + PAN.down + 0.2) { S.st = 'say'; S.t = 0; sfx('blip', 0.9); } }
    else if (S.st === 'say') { if (next && S.t > 0.3) S.st = 'walk'; } // v3.95 주인공 한마디 (F로 닫음) // 탑에 처음 들어서면 카메라가 탑 끝까지 올라갔다가 돌아옴
    else if (S.st === 'in') { const ty = M.h - (S.sc === 3 ? 136 : 154); if (S.y > ty) { S.y = Math.max(ty, S.y - 62 * dt); my = -0.4; } S.wash = Math.max(0, 1.15 - S.t / 1.3);
      if (S.t > 1.5) { S.wash = 0; if (S.sc === 1 && !S.seen) { S.st = 'cut'; S.t = 0; S.cut = { li: -1, gap: 0 }; S.seen = true; } else if (S.sc === 2 && !S.panSeen) { S.st = 'pan'; S.t = 0; S.panSeen = true; } else S.st = 'walk'; } }
    else if (S.st === 'cut') { const c = S.cut; // 첫 인사: 주민 「어서 오세요.」 → 주인공 대사 셋 (F로 넘김 · 첫 대사 뒤엔 말 없는 정적)
      if (c.li < 0) { if (S.t > 2.7) { c.li = 0; c.gap = 0; sfx('blip', 0.9); } }
      else if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) sfx('blip', 0.9); }
      else if (next) { c.li++; if (c.li >= lines().length) { S.st = 'walk'; S.greet = { id: RES.length - 1, t0: -9 }; } else c.gap = c.li === 1 ? 1.0 : 0.15; } }
    P.moving = !!my; P.state = 'idle'; P.idleT = 0;
    return true; }
  // ---------------------------------------------------------------- 그리기 (화면 좌표)
  const PAN = { up: 2.6, hold: 2.6, down: 1.9 };
  const TOWER_TITLE = '흩어진 첨탑', TOWER_SUB = '하늘에 닿을 듯 높이 솟아 있다.'; // v3.94 탑 맵에 처음 들어서 탑을 올려다볼 때 띄우는 지명 문구
  const TOWER_SAY = { knight: '길은 저 탑에서 끝난다.', ranger: '저기네, 이 길이 끝나는 곳.', mage: '빛이 전부 저 탑으로 모이고 있어요.', priest: '…부르시는 곳이 저기군요.', gunner: '높이도 쌓았군, 저 위에 숨어 있겠지.' }; // v3.95 탑을 올려다본 뒤 주인공 한마디 (목적지 암시)
  function towerTitle(t) { const a0 = PAN.up - 0.3, a1 = PAN.up + PAN.hold + 0.3; if (t < a0 || t > a1) return; const a = Math.min(clampV((t - a0) / 0.3, 0, 1), clampV((a1 - t) / 0.4, 0, 1));
    const out = (s, x, y, col, o, sh) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o, o], [-o, o], [o, -o], [-o, -o]]) ctx.fillText(s, x + dx, y + dy); if (sh) { ctx.fillText(s, x + 2, y + 4); ctx.fillText(s, x, y + 6); ctx.fillStyle = sh; ctx.fillText(s, x, y + 4); } ctx.fillStyle = col; ctx.fillText(s, x, y); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.ceil(a * 3) / 3; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 24px Galmuri11'; try { ctx.letterSpacing = '3px'; } catch (e) {} out(TOWER_TITLE, VW / 2 + 2, 206, '#f2d78c', 2, '#7a4a12'); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.font = '10px Galmuri9'; out(TOWER_SUB, VW / 2, 228, '#efe6d2', 1); ctx.restore(); }
  /* v3.96 이름을 바꿈: 지역 함수 cam이 게임 카메라(cam)를 가려 낮의 도시에서 조준 방향이 어긋나던 문제 */ function dcCam() { const M = MAPS[S.sc]; const hx = snap2(S.x), hy = snap2(S.y); let cx = M.w < VW ? -((VW - M.w) >> 1) & ~1 : clampV(hx - VW / 2, 0, (M.w - VW) & ~1), cy = clampV(hy - 30 - VH / 2, 0, (M.h - VH) & ~1); // v3.93 주인공과 카메라를 같은 2px 칸으로 맞춰 움직임 (따로 반올림해 걸을 때 주인공이 떨려 보이던 문제)
    if (S.st === 'pan') { const t = S.t, e = u => u * u * (3 - 2 * u), k = t < PAN.up ? e(t / PAN.up) : t < PAN.up + PAN.hold ? 1 : 1 - e(Math.min(1, (t - PAN.up - PAN.hold) / PAN.down)); cy = Math.round(cy * (1 - k)) & ~1; } // v3.92 탑에 처음 들어서면 탑 끝까지 올려다봄
    return [cx, cy]; }
  function ovBegin() { if (!OV) { OVC = document.createElement('canvas'); OVC.width = VW; OVC.height = VH; OV = OVC.getContext('2d').createImageData(VW, VH); } OV.data.fill(0); }
  function ovPx(x, y, r, g, b, a) { if (x < 0 || y < 0 || x >= VW - 1 || y >= VH - 1) return; const D = OV.data; for (let j = 0; j < 2; j++) { const o = ((y + j) * VW + x) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = a; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; D[o + 7] = a; } }
  function ovEnd() { OVC.getContext('2d').putImageData(OV, 0, 0); ctx.drawImage(OVC, 0, 0); }
  function heroDraw(cx, cy) { const P = G.player, ox = P.x, oy = P.y; P.x = snap2(S.x); P.y = snap2(S.y); // 주인공 · 공격 이펙트 · 투사체 · 입자를 맵 좌표 그대로 (화면은 cx, cy만큼 밀어서)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, -cx, -cy); ctx.imageSmoothingEnabled = false;
    try { drawWproj(); for (const f of G.fx) if (f.dc) drawFx(f); for (const pr of G.proj) drawProj(pr); for (const pr of G.mproj) drawMProj(pr); drawPlayer(); for (const q of G.parts) { if (!q.dc) continue; ctx.globalAlpha = Math.min(1, q.t * 3); ctx.fillStyle = q.c; ctx.fillRect(snap2(q.x), snap2(q.y), 2, 2); } ctx.globalAlpha = 1; } catch (e) { console.error(e); }
    ctx.restore(); P.x = ox; P.y = oy; }
  function heroSnap() { const P = G.player; if (!HC) { const c = document.createElement('canvas'); c.width = HW; c.height = HH; HC = { c, g: c.getContext('2d', { willReadFrequently: true }) }; } // 주인공을 보조 캔버스에 그려 픽셀을 읽음 (그림자 · 소환 효과)
    const main = ctx, wt0 = WTEXT.length, np0 = G.parts.length; try { HC.g.setTransform(1, 0, 0, 1, 0, 0); HC.g.clearRect(0, 0, HW, HH); HC.g.imageSmoothingEnabled = false; HC.g.setTransform(1, 0, 0, 1, HOX - snap2(P.x), HOY - snap2(P.y)) /* v3.93 반 픽셀에 그려 도트가 뭉개지던 문제 */; ctx = HC.g; drawPlayer(); } catch (e) { console.error(e); } finally { ctx = main; WTEXT.length = Math.min(WTEXT.length, wt0); G.parts.length = Math.min(G.parts.length, np0); }
    return HC.g.getImageData(0, 0, HW, HH).data; }
  // 소환 효과 (서재에서 사라질 때 · 대면에서 나타날 때 거꾸로): wk 흰색으로 물듦 · st 세로로 늘어남 · pt 입자가 되어 위로 흩어짐
  function summonPx(hd, ox, oy, wk, st, pt, setPx) { const hw = HW, hh = HH, stg = Math.round(st * 9 + Math.min(1, pt) * 5) * 2, sy = 1 + st * st * 1.2, sx = 1 - st * 0.3, H2 = Math.round(hh * sy), W2 = Math.max(2, Math.round(hw * sx)), fy = oy + hh, cxh = ox + hw / 2;
    for (let Y = 0; Y < H2; Y += 2) for (let X = 0; X < W2; X += 2) { const sp = (Math.min(hh - 1, (Y / H2 * hh) | 0) * hw + Math.min(hw - 1, (X / W2 * hw) | 0)) * 4; if (hd[sp + 3] < 128) continue;
      let px = (cxh - W2 / 2 + X) & ~1, py = ((fy - H2 + Y) & ~1) + (((X >> 1) & 1) ? -stg : stg) - stg; const wh = dq(X >> 1, Y >> 1) < wk * 1.1; let r = wh ? 255 : hd[sp], g = wh ? 255 : hd[sp + 1], b = wh ? 255 : hd[sp + 2];
      if (pt > 0) { const hv = ((X * 37 + Y * 91) % 97) / 97, q = (pt - Math.max(0, (Y - H2 + 112 * sy) / (112 * sy)) * 0.42 - hv * 0.22) / 0.42; if (q > 0) { if (q > 1 || dq((X >> 1) + 1, (Y >> 1) + 2) > 1.05 - q * 0.8) continue; py = (py - q * q * 190) & ~1; px = (px + Math.sin(hv * 40) * q * 16) & ~1; r = 255 - q * 70; g = 255 - q * 28; b = 255; } }
      setPx(px, py, r | 0, g | 0, b | 0); } }
  // 서재 그리기: 꺼진 · 켜진 마법진 (켜질 때 가운데부터 디더로 번짐) · 떠 있는 책 · 마나 줄 · 빛기둥 · 룬
  let BOOKFG = null;
  function libScreen(cx, cy, t) { const L = LIB, F = L.fx, W = L.off.width, Hm = L.off.height, c = S.lc, lit = c && c.on >= 0 ? Math.min(1, (S.t - c.on) / 1.8) : 0, rv = lit * 620, hs = c && c.on >= 0 ? S.t - c.on : -1;
    ovBegin(); const D = OV.data;
    for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) { const wx = x + cx, wy = y + cy; if (wx < 0 || wy < 0 || wx >= W || wy >= Hm) { ovPx(x, y, 22, 24, 20, 255); continue; } const N = lit >= 1 || (lit > 0 && Math.hypot(wx - 376, (wy - 560) / 0.487) < rv + (dq(wx >> 1, wy >> 1) - 0.5) * 70) ? L.onD : L.offD, o = (wy * W + wx) * 4; ovPx(x, y, N[o], N[o + 1], N[o + 2], 255); }
    const sp = (x, y, r, g, b) => ovPx(x - cx, y - cy, r, g, b, 255), get = (x, y) => { const X = x - cx, Y = y - cy; if (X < 0 || Y < 0 || X >= VW || Y >= VH) return [0, 0, 0]; const o = (Y * VW + X) * 4; return [D[o], D[o + 1], D[o + 2]]; };
    if (lit > 0.12) for (const Ln of F.lines) { const n = Ln.p.length / 2, hd = (t * Ln.v + Ln.o) % (n + 40); for (let i = 0; i < n; i++) { const d = Math.abs(i - hd), k = d < 7 ? 1 - d / 7 : 0, pu = 0.5 + 0.5 * Math.sin(t * 1.3 + Ln.o + i * 0.1), m = Math.max(k, pu * 0.45); sp(Ln.p[i * 2], Ln.p[i * 2 + 1], (74 + 158 * m) | 0, (140 + 106 * m) | 0, 255); } } // 마나 줄
    if (lit > 0.3) { const br = 98, hgt = Math.max(0, Math.min(1, (hs - 0.6) / 1.3)) * 640; // 빛기둥: 바닥에서 위로 솟아오름
      for (let dx = -br; dx <= br; dx += 2) { const x = 376 + dx, a = Math.abs(dx) / br, yb = (560 + 0.487 * Math.sqrt(br * br - dx * dx)) & ~1, cs = Math.sin(x * 0.9) * 2.2;
        for (let y = Math.max(cy, yb - hgt) & ~1; y <= yb; y += 2) { const fl = 0.5 + 0.5 * Math.sin(y * 0.05 + t * 4.2 + cs), up = (yb - y) / 640, th = ((a < 0.35 ? 0.5 : a < 0.7 ? 0.36 : 0.2) + (fl - 0.5) * 0.3) * (1 - up * 0.5); if (dq(x >> 1, y >> 1) >= th) continue;
          const k = 0.5 * (0.75 + 0.25 * fl), q = get(x, y); sp(x, y, (q[0] + (190 - q[0]) * k) | 0, (q[1] + (226 - q[1]) * k) | 0, (q[2] + (255 - q[2]) * k) | 0); } }
      for (let n = 0; n < 26; n++) { const ph = (t * (0.35 + (n % 5) * 0.06) + n * 0.173) % 1, x = (376 + Math.sin(n * 2.4) * 86) & ~1, y = (585 - ph * 600) & ~1; if (585 - y < hgt) { sp(x, y, 236, 248, 255); sp(x, y + 2, 170, 212, 255); } } }
    { const B = F.bricks[0], dy = Math.round(Math.sin(t * B.w + B.f) * B.a) * 2, bx = B.x + 17, by = B.y + 11 + dy, pu = 0.5 + 0.5 * Math.sin(t * 1.8); // 책이 스스로 내는 따뜻한 빛
      if (!S.read) for (let y = -28; y <= 28; y += 2) for (let x = -38; x <= 38; x += 2) { const dd = Math.hypot(x / 38, y / 28); if (dd >= 1) continue; const X = (bx + x) & ~1, Y = (by + y) & ~1; if (dq(X >> 1, Y >> 1) >= (1 - dd) * (0.5 + 0.3 * pu)) continue; const q = get(X, Y); sp(X, Y, (q[0] + (255 - q[0]) * 0.5) | 0, (q[1] + (240 - q[1]) * 0.5) | 0, (q[2] + (196 - q[2]) * 0.5) | 0); }
      const bookFg = put => { const sp = put; // v3.96 책 앞모습: 주인공이 책보다 뒤(위쪽)에 있으면 주인공 위에 다시 그림
      let q = 0; for (let j = 0; j < B.h; j++) for (let i = 0; i < B.n; i++, q += 3) if (B.c[q] >= 0) sp(B.x + i * 2, B.y + j * 2 + dy, B.c[q], B.c[q + 1], B.c[q + 2]);
      const ph = (t % 3.4) / 0.5; if (!S.read && ph < 1) { const cc = (i, j, k) => { const v = k ? [16, 17, 12] : [244, 240, 224]; sp(B.x + i * 2, B.y + j * 2 + dy, v[0], v[1], v[2]); }; // 대기 중 책장 넘김
        if (ph < 0.34) { for (let j = 0; j <= 6; j++) { for (let i = 9; i <= 13; i++) cc(i, j, 0); cc(14, j, 1); } for (let i = 9; i <= 13; i++) cc(i, -1, 1); }
        else if (ph < 0.67) { for (let j = -2; j <= 7; j++) cc(8, j, 0); for (let j = -2; j <= 0; j++) { cc(7, j, 1); cc(9, j, 1); } cc(8, -3, 1); }
        else { for (let j = 0; j <= 6; j++) { for (let i = 3; i <= 7; i++) cc(i, j, 0); cc(2, j, 1); } for (let i = 3; i <= 7; i++) cc(i, -1, 1); } }
      if (!S.read) for (let n = 0; n < 9; n++) { const p2 = (t * (0.42 + (n % 3) * 0.09) + n * 0.137) % 1; if (p2 > 0.9 || ((Math.floor(t * 6) + n) % 5) === 0) continue; sp((B.x + 16 + Math.sin(n * 2.1) * 13 + Math.sin(p2 * 6 + n) * 3) & ~1, (B.y + 4 + dy - p2 * 46) & ~1, 255, p2 < 0.5 ? 244 : 226, p2 < 0.5 ? 200 : 150); } }; // 금빛 알갱이
      BOOKFG = S.y < 560 ? bookFg : null; if (!BOOKFG) bookFg(sp); }
    if (lit > 0.6) for (const R of F.runes) { const Gl = F.glyphs[R.g], dy = Math.round(Math.sin(t * R.w + R.f) * 1.5) * 2, fl = Math.sin(t * 2.1 + R.f * 3); if (fl < -0.84) continue; const br = fl > 0.55; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (Gl[j][i] === '#') sp(R.x + i * 2, R.y + j * 2 + dy, br ? 232 : 140, br ? 246 : 206, 255); }
    // 주인공: 긴 그림자 · 몸 (소환 중에는 흰색 · 늘어남 · 입자)
    const P = G.player, hsx = Math.round(S.x) - cx, hsy = Math.round(S.y) - cy;
    if (hs < 3.0) { const hd = heroSnap(); const seen = new Set(); for (let y = 0; y < HOY + 6; y += 2) for (let x = 0; x < HW; x += 2) { if (hd[(y * HW + x) * 4 + 3] < 128) continue; const h = HOY + 6 - y, X = (hsx - HOX + x + Math.round(h * 0.9)) & ~1, Y = (hsy + 4 + Math.round(h * 0.45)) & ~1, k = X * 1000 + Y; if (seen.has(k) || (((X >> 1) + (Y >> 1)) & 1) || X < 0 || Y < 0 || X >= VW || Y >= VH) continue; seen.add(k); const o = (Y * VW + X) * 4; ovPx(X, Y, D[o] * 0.45 + 11 | 0, D[o + 1] * 0.45 + 15 | 0, D[o + 2] * 0.45 + 12 | 0, 255); } }
    if (hs >= 2.0 && hs < 5.0) { const hd = heroSnap(), wk = Math.min(1, (hs - 2.0) / 0.7), st = hs < 2.7 ? 0 : Math.min(1, (hs - 2.7) / 0.9), pt = hs < 3.6 ? 0 : (hs - 3.6) / 1.4; summonPx(hd, hsx - HOX, hsy - HOY, wk, st, pt, (x, y, r, g, b) => ovPx(x, y, r, g, b, 255)); }
    ovEnd(); if (hs < 2.0) { heroDraw(cx, cy); crownAt(hsx, hsy, P.face, c && c.on >= 0 ? Math.min(1, hs / 0.9) : 0); }
    if (BOOKFG) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); BOOKFG((x, y, r, g, b) => { ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect((x - cx) & ~1, (y - cy) & ~1, 2, 2); }); ctx.restore(); BOOKFG = null; }
    // 말주머니 · 안내
    if (S.st === 'lib' && c.on < 0 && c.gap <= 0) { const Ls = LIB_SAY[G.cls] || LIB_SAY.knight; if (c.li < Ls.length) { paintBubble(Ls[c.li], hsx, hsy - 52, 0); bubbleKey(Ls[c.li], c.li < Ls.length - 1 ? '넘기기' : '닫기', hsx, hsy - 66); } }
    else if (S.st === 'lib' && hs > 0.9 && hs < 1.95) paintBubble('…!', hsx, hsy - 52, 0);
    if (S.st === 'walk' && nearBook()) keyHint('읽기', hsx, hsy + 8); }
  function keyHint(label, x, y) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '10px Galmuri11, sans-serif'; ctx.textBaseline = 'middle'; const w = Math.ceil(ctx.measureText(label).width) + 24, x0 = (x - w / 2) & ~1, y0 = y & ~1;
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x0, y0, w, 16); ctx.fillStyle = '#f2d78c'; ctx.fillRect(x0 + 3, y0 + 3, 10, 10); ctx.fillStyle = '#0b0a0e'; ctx.textAlign = 'center'; ctx.fillText('F', x0 + 8, y0 + 8); ctx.fillStyle = '#efe6d2'; ctx.textAlign = 'left'; ctx.fillText(label, x0 + 17, y0 + 8); ctx.restore(); }
  function screen() { if (!S) return; if (S.st === 'meet') { meetScreen(); return; } if (S.sc === 5) { bossScreen(); return; } const M = MAPS[S.sc], [cx, cy] = dcCam(), t = time, P = G.player;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    if (S.sc === 3) { if (LIB) libScreen(cx, cy, t); }
    else { const im = IMG[M.k]; ctx.drawImage(im, cx, cy, VW, VH, 0, 0, VW, VH);
    ovBegin();
    for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) { const wx = x + cx, wy = y + cy, v = wx * 0.5 - wy + 900, bm = Math.sin(v * 0.017 + t * 0.22) + 0.55 * Math.sin(v * 0.043 + 1.3 - t * 0.12), lv = bm > 1.05 ? 0.34 : bm > 0.75 ? 0.16 : 0; // 사선으로 드는 햇살 (디더)
      if (lv && !(S.sc === 0 && wx >= 342 && wx < 426 && wy < 76) && dq(wx >> 1, wy >> 1) < lv) ovPx(x, y, 255, 246, 206, 128); }
    if (S.sc === 2) { // 탑: 가운데 빛기둥(앞쪽 벽돌 뒤로) · 조금씩 움직이는 벽돌 · 떠 있는 룬 문자
      const Bm = FX.beam, Mk = FX.mask;
      for (let dx = -Bm.r; dx <= Bm.r; dx += 2) { const wx = Bm.x + dx, x = wx - cx; if (x < 0 || x >= VW) continue; const a = Math.abs(dx) / Bm.r, yb = (Bm.y1 + Bm.e * Math.sqrt(Bm.r * Bm.r - dx * dx)) & ~1, cs = Math.sin(wx * 0.9) * 2.2;
        for (let y = 0; y < VH; y += 2) { const wy = y + cy; if (wy > yb) break; const qx = (wx - Mk.x) >> 1, qy = (wy - Mk.y) >> 1; if (qx >= 0 && qy >= 0 && qx < Mk.n && qy < Mk.h && Mk.bits[qy * Mk.n + qx]) continue;
          const fl = 0.5 + 0.5 * Math.sin(wy * 0.045 + t * 2.6 + cs), th = (a < 0.3 ? 1.1 : a < 0.62 ? 0.8 - (a - 0.3) : 0.46 - (a - 0.62)) + (fl - 0.5) * 0.36; if (dq(wx >> 1, wy >> 1) >= th) continue;
          ovPx(x, y, 255, 249, 218, Math.round(255 * (a < 0.3 ? 0.82 : a < 0.62 ? 0.56 : 0.34) * (0.78 + 0.22 * fl))); } }
      for (const B of FX.bricks) { const dy = Math.round(Math.sin(t * B.w + B.f) * B.a) * 2, dx = Math.round(Math.sin(t * B.w * 0.6 + B.f * 1.7) * B.b) * 2, x0 = B.x + dx - cx, y0 = B.y + dy - cy; if (x0 > VW || y0 > VH || x0 + B.n * 2 < 0 || y0 + B.h * 2 < 0) continue;
        let q = 0; for (let j = 0; j < B.h; j++) for (let i = 0; i < B.n; i++, q += 3) if (B.c[q] >= 0) ovPx(x0 + i * 2, y0 + j * 2, B.c[q], B.c[q + 1], B.c[q + 2], 255); }
      for (const R of FX.runes) { const Gl = FX.glyphs[R.g], dy = Math.round(Math.sin(t * R.w + R.f) * 1.5) * 2, fl = Math.sin(t * 2.1 + R.f * 3); if (fl < -0.84) continue; const br = fl > 0.55; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (Gl[j][i] === '#') ovPx(R.x + i * 2 - cx, R.y + j * 2 + dy - cy, br ? 232 : 140, br ? 246 : 206, 255, 255); } }
    if (S.sc === 1) for (const i in S.pass) { const q = S.pass[i], a = time - q.t1, u = time - q.t0; if (a > 0.7) continue; const r = RES[i], k = 1 - a / 0.7, bx = r[0] - cx, by = r[1] - cy; // v3.92 주민(마나로 비친 모습)을 지나갈 때: 몸이 결 따라 흩어지고 푸른 마나 물결 · 알갱이가 인다
      const rr = Math.min(1, u / 0.5) * 30; for (let y = -46; y <= 6; y += 2) for (let x = -16; x <= 16; x += 2) { const X = (bx + x) & ~1, Y = (by + y) & ~1, d = Math.hypot(x, (y + 20) * 0.6); if (d > 22) continue; const band = Math.abs(d - rr) < 4, sc = ((Y >> 1) + Math.floor(time * 18)) % 3 === 0;
        if (band && dq(X >> 1, Y >> 1) < 0.7 * k) ovPx(X, Y, 170, 226, 255, 255); else if (sc && dq(X >> 1, Y >> 1) < 0.35 * k) ovPx(X, Y, 110, 180, 255, 190); }
      for (let n = 0; n < 10; n++) { const ph = (u * (0.8 + (n % 3) * 0.3) + n * 0.17) % 1, x = (bx + Math.sin(n * 2.3) * 12 + Math.sin(ph * 6 + n) * 3) & ~1, y = (by - 6 - ph * 50) & ~1; if (dq(n, (ph * 8) | 0) < k) ovPx(x, y, n % 3 ? 150 : 230, n % 3 ? 210 : 246, 255, 255); } }
    for (let n = 0; n < 30; n++) { const ph = (t * 0.04 + n * 0.137) % 1, x = (20 + (n * 211) % 730 + Math.sin(ph * 12 + n) * 10) | 0, y = (((n * 397) % 600) + 120 - ph * 300) | 0; if ((Math.floor(t * 3) + n) % 4) ovPx(x & ~1, y & ~1, 255, 244, 200, 255); } // 떠도는 빛 알갱이
    ovEnd();
    if (!(S.st === 'full' || (S.st === 'out' && S.t > 1.0))) { heroDraw(cx, cy); crownAt(snap2(S.x) - cx, snap2(S.y) - cy, P.face, 0);
      if (S.sc === 1 && IMG.res) for (let i = 0; i < RES.length; i++) { const r = RES[i], x0 = r[0] - 24, y0 = r[1] - 62; if (x0 > cx + VW || x0 + 48 < cx || y0 > cy + VH || y0 + 70 < cy) continue; // v3.93 주민(마나로 비친 모습)은 주인공보다 위에 — 지나가는 중이면 줄마다 어긋나게
        const q = S.pass[i], k = q && time - q.t1 < 0.7 ? 1 - (time - q.t1) / 0.7 : 0;
        if (!k) ctx.drawImage(IMG.res, x0, y0, 48, 70, x0 - cx, y0 - cy, 48, 70);
        else for (let y = 0; y < 70; y += 2) { const sh = Math.round(Math.sin(y * 0.7 + time * 31) * 3 * k) * 2; if (dq(y >> 1, Math.floor(time * 20)) < k * 0.3) continue; ctx.drawImage(IMG.res, x0, y0 + y, 48, 2, x0 - cx + sh, y0 + y - cy, 48, 2); } }
      if ((S.sc === 1 || S.sc === 2) && S.y > M.h - 280 && (S.x < 160 || S.x > M.w - 160)) { const L = S.x < M.w / 2; ctx.save(); ctx.beginPath(); // v3.92 아래 두 모서리의 비스듬한 성벽은 주인공보다 앞에 있어 주인공을 가림 (v3.94 탑 맵도)
        const P0 = CORNER_FRONT.map(([x, y]) => [(L ? -x : M.w + x) - cx, M.h + y - cy]); ctx.moveTo(P0[0][0], P0[0][1]); for (const q of P0.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath(); ctx.clip(); ctx.drawImage(im, cx, cy, VW, VH, 0, 0, VW, VH); ctx.restore(); } } } // v3.91 머리 위 왕관
    if (S.wash > 0) { const R = S.wash * 900, hx = S.st === 'in' ? Math.round(S.x) - cx : S.ox - cx, hy = S.st === 'in' ? Math.round(S.y) - 20 - cy : S.oy - cy; // 눈부신 빛: 디더로 번지고 걷힌다
      if (R - Math.hypot(Math.max(hx, VW - hx), Math.max(hy, VH - hy)) > 260) { ctx.fillStyle = '#fff8de'; ctx.fillRect(0, 0, VW, VH); }
      else { ovBegin(); for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) { const k = (R - Math.hypot(x - hx, y - hy)) / 260; if (k > 0 && dq(x >> 1, y >> 1) < k) ovPx(x, y, 255, 248, 222, 255); } ovEnd(); } }
    if (S.st === 'pan') towerTitle(S.t);
    if (S.st === 'say') { const sx = snap2(S.x) - cx, sy = snap2(S.y) - cy, ln = TOWER_SAY[G.cls] || TOWER_SAY.knight; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); paintBubble(ln, sx, sy - 52, 0); bubbleKey(ln, '닫기', sx, sy - 66); ctx.restore(); }
    if (S.sc === 3 && S.lc && S.lc.on >= 0 && S.t - S.lc.on > 4.6) { const n = Math.min(16, Math.floor((S.t - S.lc.on - 4.6) / 0.6 * 17)); ctx.fillStyle = '#fff8de'; if (n >= 16) ctx.fillRect(0, 0, VW, VH); else for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) if (dq(x >> 1, y >> 1) < n / 16) ctx.fillRect(x, y, 2, 2); } // 흰빛 → 대면
    // 말주머니
    const hsx = Math.round(S.x) - cx, hsy = Math.round(S.y) - cy;
    if (S.st === 'cut') { const c = S.cut, R0 = RES[RES.length - 1];
      if (c.li < 0) { if (S.t > 0.2 && S.t < 2.5) paintBubble(GREET, R0[0] - cx, R0[1] - 36 - cy, 0); }
      else if (c.gap <= 0 && c.li < lines().length) { const s = lines()[c.li]; paintBubble(s, hsx, hsy - 34, 0); bubbleKey(s, c.li < lines().length - 1 ? '넘기기' : '닫기', hsx, hsy - 48); } }
    else if (S.sc === 1 && S.st === 'walk' && S.greet.id >= 0 && time - S.greet.t0 < 2.8) { const r = RES[S.greet.id]; paintBubble(GREET, r[0] - cx, r[1] - 36 - cy, 0); }
    ctx.restore(); }
  // 테스트: 정화 연출 없이 바로 (n: 0 성문 앞 · 1 광장 · 2 탑 · 3 서재 · 4 대면)
  function debug(n) { preload(); gateImg(); const go = () => { if (!ready() || (n === 3 && !LIB) || ((n === 4 || n === 5) && !meetReady())) { setTimeout(go, 120); return; } start({ sc: n }); }; go(); } // n: 3 = 탑 내부 서재 · 4 = 애쉬른과의 대면 · 5 = 애쉬른 전투맵 (v3.92)
  const pending = () => loading && !failed && !ready(); // v3.88 그림을 받는 중 (받을 때까지 감상 대사 끝에서 기다림)
  const drop = () => { S = null; }; // v4.04 걷는 중 ESC → 원정 포기: 낮의 도시 상태를 버림 (다음 원정이 낮의 도시에서 시작되지 않게)
  return { preload, ready, pending, start, end, drop, on, cine, update, screen, debug, crownAt, state: () => S };
})();
