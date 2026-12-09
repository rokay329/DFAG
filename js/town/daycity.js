'use strict';
// 던리스: 잿빛 왕관 원정대 · js/town/daycity.js — v4.26 코드 재분류 (옛 daycity.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 · daycity.js — 낮의 도시를 걸어서 지나는 구간 (v3.87)
// 왕관 정화 → 낮의 도시 감상 대사가 끝나면 이어진다: 성문 앞(문은 처음부터 열려 있음) → 성 내부 광장(첫 인사 컷신 · 주민의 「어서 오세요.」) → 북문 → 탑.
// 화면 좌표로 직접 그린다(제단 방 위에 덮어 그림). 그림은 daycity_art.js에 따로 두고, 정화 연출이 시작될 때 불러온다.
// v3.91 탑 문으로 들어가면 탑 중층에서 애쉬른과 대면한다(서재는 아직 없어 건너뜀). 대면이 끝나면 전투 맵이 생기기 전까지 예전처럼 4장으로 이어진다(임시).
// v3.91 낮의 세계에 들어선 뒤로 주인공 머리 위에 왕관이 쓴 듯 만 듯 떠 있다.
const DAYC = (() => {
  const BYR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dq = (x, y) => BYR[((y & 3) << 2) | (x & 3)] / 16;
  const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
  const GREET = STR('town.daycity.top.1');
  const LINES = { knight: [STR('town.daycity.LINES.knight.0'), STR('town.daycity.LINES.knight.1'), STR('town.daycity.LINES.knight.2')], ranger: [STR('town.daycity.LINES.ranger.0'), STR('town.daycity.LINES.ranger.1'), STR('town.daycity.LINES.ranger.2')], mage: [STR('town.daycity.LINES.mage.0'), STR('town.daycity.LINES.mage.1'), STR('town.daycity.LINES.mage.2')], priest: [STR('town.daycity.LINES.priest.0'), STR('town.daycity.LINES.priest.1'), STR('town.daycity.LINES.priest.2')] /* v3.89 서재에서 「침묵하신 게 아니었군요」로 받는 말 */, gunner: [STR('town.daycity.LINES.gunner.0'), STR('town.daycity.LINES.gunner.1'), STR('town.daycity.LINES.gunner.2')] };
  const lines = () => LINES[G.cls] || LINES.knight;
  const SPD = 170;
  let IMG = {}, FX = null, RES = [], loading = false, failed = false, OV = null, OVC = null, S = null; // S: 진행 상태 (없으면 꺼짐)
  // ---------------------------------------------------------------- 그림 불러오기
  function preload() { if (loading || typeof document === 'undefined') return; loading = true;
    const go = () => { const A = window.DAYC_ART; if (!A) return; RES = A.res; FX = A.fx; if (FX.mask && !FX.mask.bits) { const Mk = FX.mask; if (Mk.p) { const pk = atob(Mk.p), n = Mk.n * Mk.h; Mk.bits = new Uint8Array(n); for (let i = 0; i < n; i++) Mk.bits[i] = (pk.charCodeAt(i >> 3) >> (i & 7)) & 1; } /* v3.88 칸마다 1비트로 담은 가림 자료 */ else Mk.bits = Uint8Array.from(atob(Mk.b), c => c.charCodeAt(0)); }
      for (const k of ['plaza', 'tower']) { const i = new Image(); i.onload = () => { IMG[k] = i; }; i.src = 'data:image/png;base64,' + A[k]; }
      if (A.meet) meetLoad(A.meet); if (A.lib) libLoad(A.lib); if (A.under) underLoad(A.under); // v4.65 탑 아래 지하 실험실
      if (A.heart && typeof HEARTRM !== 'undefined') HEARTRM.load(A.heart); // v4.78 엠브라즈의 심장
      if (A.resLayer) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d'); q.drawImage(i, 0, 0); // v3.94 주민은 마나로 비친 투명한 모습 — 주인공 위에 겹칠 때는 2px 칸 바둑판 디더로 반만 그려 뒤가 비쳐 보이게
          for (let y = 0; y < c.height; y += 2) for (let x = ((y >> 1) & 1) * 2; x < c.width; x += 4) q.clearRect(x, y, 2, 2); IMG.res = c; }; i.src = 'data:image/png;base64,' + A.resLayer; } };
    if (window.DAYC_ART) { go(); return; }
    const s = document.createElement('script'); s.src = 'js/town/daycity_art.js?v=515'; s.onload = go; s.onerror = () => { failed = true; }; document.head.appendChild(s); }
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
  // ---------------------------------------------------------------- v4.65 탑 아래 지하 실험실 (탑 맵 저수지 사이 길의 순간이동 마법진 둘 → 가로로 긴 지하 방)
  //  · 주인공 다섯의 마나 분신(받침 위에 떠 있음 · 투명) · 분신 받침 앞 바닥에 기록이 푸른 빛 글씨로 투사됨 · 뒷벽 감실에는 각자의 시작 장소가 투영됨
  //  · 바닥 글씨 위에서 F → 「마나 투영판」으로 크게 읽음 (지금 캐릭터의 기록만 읽힘 · 원정 수첩 「진실 기록」에 남음 · 다른 넷은 말소된 낱말이 지지직거려 알아볼 수 없음)
  //  · 기록을 닫으면 주인공 한마디 · 이번 원정에 자기 기록을 읽었으면(S.labSeen) 서재 책을 읽은 뒤 대사 · 애쉬른 대면 대사가 「본 사람」 판으로 바뀜
  //  · 좌표는 맵 픽셀 (그림 600×270칸 · 1칸 = 2px)
  let UND = null; const UCLS = ['knight', 'ranger', 'mage', 'priest', 'gunner'], UDX = [200, 360, 520, 680, 840, 1000], UDY = 222, UPY = 262; // v4.71 받침 여섯 (맨 오른쪽은 빈 받침 · 솔레의 방 감실)
  const UCIRC = [[104, 456], [1096, 456]], TCIRC = [[240, 714], [1224, 714]], UFALL = [112, 1088], UBR = [[336, 392], [572, 628], [808, 864]];
  // v4.78 엠브라즈의 심장: 실험실 아래쪽 바닥 가운데(가운데 쇠살 다리 앞)의 꺼진 봉인 마법진 → 몸속 방 · 방 그림(600×600)은 맵(768 폭) 가운데에 둠
  const SEAL = [600, 462], HRX = 84, HCIRC = [HRX + 300, 872], /* v5.15 엠브라즈의 심장: 세로 통로 — 아래 끝 가까이 돌아가는 마법진 */ HEART_LINES = c => [STR('town.daycity.heart.' + c + '.0'), STR('town.daycity.heart.' + c + '.1')];
  const UTHEME = { knight: '#e04040', ranger: '#5ad07a', mage: '#b070ff', priest: '#ffe08a', gunner: '#8ab8e0' }; // 캐릭터 선택 화면 테마색 (js/ui/select.js)
  // 영혼 없는 분신은 투명하게: 몸 전체를 고르게 반투명하게 그려 뒤(감실 투영 · 벽)가 비쳐 보이게 (v4.72 디더 뺌) · 어두운 외곽은 빼고 옅은 빛 테두리만
  function ghost(i) { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d'); q.drawImage(i, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), D = d.data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const o = (y * c.width + x) * 4, a = D[o + 3]; if (!a) continue;
      if (D[o] < 20 && D[o + 1] < 20 && D[o + 2] < 30) { D[o + 3] = 0; continue; } // 어두운 외곽선
      D[o + 3] = Math.round(a * 0.72); } // v4.72 몸: 디더 없이 고르게 반투명 (뒤가 비침)
    q.putImageData(d, 0, 0); return c; }
  function underLoad(A) { if (UND) return; const U = { cl: {}, circ: [], n: 0 }, need = 1 + 5 + A.circ.length + (A.sol ? 1 : 0) + (A.niche ? A.niche.length + 1 : 0) + (A.grout ? 1 : 0), ld = (b64, f) => { const i = new Image(); i.onload = () => { f(i); if (++U.n === need) UND = U; }; i.src = 'data:image/png;base64,' + b64; };
    ld(A.bg, i => { IMG.under = i; }); for (const c of UCLS) { const C = A.clones[c]; ld(C.png, i => { U.cl[c] = { im: ghost(i), x: C.x, y: C.y }; }); } for (const c of A.circ) ld(c.png, i => { U.circ.push({ im: i, x: c.x, y: c.y }); });
    if (A.sol) ld(A.sol.png, i => { U.sol = solFrames(i, A.sol.w, A.sol.h, A.sol.n); });
    if (A.niche) { U.nd = []; A.niche.forEach((n, k) => { ld(n.d, i => { U.nd[k] = { im: i, x: n.x, y: n.y }; }); if (n.n) ld(n.n, i => { U.nn = i; }); }); } // v4.75 감실 투영 (흔들림 · 솔레 감실은 밤의 방)
    if (A.grout) ld(A.grout, i => { U.gm = i; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; U.gc = c; U.gg = c.getContext('2d'); U.step = []; U.trail = []; U.tile = ''; U.tr = 0; U.drip = 0; U.say = false; }); } // v4.75 바닥 줄눈 빛
  // v4.71 솔레 투영체: 칸(2px)마다 색을 읽어 두고 흩어질 때 칸 단위로 그림
  function solFrames(im, w, h, n) { const c = document.createElement('canvas'); c.width = w * n; c.height = h; const q = c.getContext('2d'); q.drawImage(im, 0, 0); const D = q.getImageData(0, 0, c.width, h).data, F = [];
    for (let f = 0; f < n; f++) { const fc = document.createElement('canvas'); fc.width = w; fc.height = h; fc.getContext('2d').drawImage(im, f * w, 0, w, h, 0, 0, w, h); const cells = [];
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const o = (y * c.width + f * w + x) * 4; if (D[o + 3] > 40) cells.push([x, y, 'rgba(' + D[o] + ',' + D[o + 1] + ',' + D[o + 2] + ',' + (D[o + 3] / 255).toFixed(2) + ')']); }
      F.push({ im: fc, cells }); } return { F, w, h }; }
  // 걸을 수 있는 자리 (발 위치): 깎인 모서리 안 · 폭포 옆 수로와 큰 배수로는 막힘(쇠살 다리 셋으로 건넘) · 받침은 막힘 (바닥 글씨 위는 걸을 수 있음)
  const underFree = (x, y) => { if (x < 48 || x > 1152 || y < 196 || y > 498) return false; if ((y - 184) + (x - 36) < 44 || (y - 184) + (1164 - x) < 44) return false;
    for (const f of UFALL) if (Math.abs(x - f) < 24 && y < 414) return false;
    if (y > 352 && y < 414 && !UBR.some(([a, b]) => x > a + 8 && x < b - 8)) return false;
    for (const dx of UDX) if (inE(x, y, dx, UDY, 36, 15)) return false; return true; };
  const underEn = () => (typeof I18N !== 'undefined' && I18N.lang === 'en') || (typeof STR_ALT !== 'undefined' && STR_ALT !== null);
  const L10 = (k, ...a) => { if (underEn() && window.STR_EN && window.STR_EN[k]) { let s = window.STR_EN[k]; a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); }); return s; } return STR(k, ...a); }; // 마나 투영판은 글자를 한 자씩 찍으므로 화면 언어의 원문을 바로 씀
  const RED_END = ['었음', '았음', '였음', '으로', '에서', '까지', '에게', '처럼', '이다', '었다', '았다', '였다', '한다', '는다', '렸다', '셨다', '은', '는', '이', '가', '을', '를', '에', '의', '로', '와', '과', '도', '만', '다', '고', '며', '서', '음', '함', '됨', '임', '둠', '씀', '셈', '짐', '욺', '것'];
  const RED_EN = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'from', 'as', 'and', 'or', 'that', 'his', 'her', 'he', 'she', 'it', 'its', 'him', 'was', 'were', 'is', 'be', 'had', 'has', 'not', 'never', 'i', 'my', 'so', 'with', 'there', 'whenever', 'would', 'who', 'whoever', 'here']);
  // 말소: 어절마다 본문을 ■로 표시하고 조사 · 어미 · 문장부호 · 항목 이름만 남김 (■ 자리는 마나 투영판에서 글자가 지지직거림)
  function redact(s) { const en = underEn();
    return s.split(' ').map(w => { let p = ''; while (w && '.,!?…'.includes(w[w.length - 1])) { p = w[w.length - 1] + p; w = w.slice(0, -1); }
      if (w.endsWith(':')) return w + p; // 일지 항목 이름(이식 · 위치 · 작용 · 경과)은 남김
      if (en) return RED_EN.has(w.toLowerCase()) ? w + p : '■'.repeat(w.length) + p;
      let e = ''; for (const x of RED_END) if (w.endsWith(x) && w.length > x.length) { e = x; break; } return '■'.repeat(w.length - e.length) + e + p; }).join(' '); }
  // ---- 마나 투영판 (양피지 대신): 가로 줄에서 위아래로 펼쳐지며 켜짐 · 주사선 · 훑는 빛 띠 · 가끔 깜빡임 · 글자를 한 자씩 찍음 · F 넘기기 → 닫기
  let PNL = null;
  const GZ_KO = '가각간갈감갑강개객거건걸검겁게격견결겸경계고곡곤골곰공과관광교구국군굴궁권귀규균그극근글금급기긴길깊나낙난날남납낭내냉너널네녀년노녹논놀농뇌누눈뉴느능니다단달담답당대덕도독돌동두둔득등라락란람랑래략량려력련렬령례로록론롱료룡루류륙륜률르름릉리린림립마막만말망매맥맹면멸명모목몰몽묘무묵문물미민밀박반발방배백번벌범법벽변별병보복본봉부북분불붕비빈빙사삭산살삼상새색생서석선설섬성세소속손솔송쇄수숙순술숭습승시식신실심십아악안알암압앙애액야약양어억언얼엄업여역연열염엽영예오옥온올옹와완왕외요욕용우운울웅원월위유육윤율융은을음읍응의이익인일임입자작잔잠잡장재쟁저적전절점접정제조족존졸종좌죄주죽준줄중즉증지직진질집징차착찬찰참창채책처척천철첨청체초촉촌총최추축춘출충취측층치칙친칠침쾌타탁탄탈탐탑탕태택터토통퇴투특파판팔패편평폐포폭표품풍피필하학한할함합항해핵행향허헌험혁현혈협형혜호혹혼홀홍화확환활황회획효후훈휘휴흉흑흔흠흡흥희▒░▓※¤', GZ_EN = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz▒░▓#%&@¤';
  const gzC = () => { const P = underEn() ? GZ_EN : GZ_KO; return P[Math.floor(Math.random() * P.length)]; };
  function pnlInit() { if (PNL || typeof document === 'undefined') return PNL; const ui = document.getElementById('ui'); if (!ui) return null;
    const st = document.createElement('style'); st.textContent = `
      #ovLab{background:rgba(4,6,16,.55)}
      #ovLab .lbBox{position:relative;width:480px;padding:14px 18px 12px;background:rgba(24,40,104,.78);box-shadow:0 0 0 2px #0a0f26,0 0 0 4px #6f8fe0,0 0 0 6px #0a0f26,0 0 24px 4px rgba(110,150,255,.35);overflow:hidden;font-family:Galmuri11,sans-serif;color:#dbe8ff}
      #ovLab .lbBox:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(170,200,255,.09) 0 2px,transparent 2px 4px);pointer-events:none}
      #ovLab .lbBox:after{content:'';position:absolute;left:0;right:0;height:18px;top:-20px;background:linear-gradient(rgba(180,210,255,0),rgba(180,210,255,.16),rgba(180,210,255,0));animation:lbSweep 3.2s linear infinite;pointer-events:none}
      @keyframes lbSweep{to{top:100%}}
      #ovLab.on .lbBox{animation:lbOn .5s steps(6) both,lbFl 4s steps(1) .5s infinite}
      @keyframes lbOn{0%{transform:scale(1,.02);filter:brightness(3)}40%{transform:scale(1,.02);filter:brightness(2)}70%{transform:scale(1,1.06)}100%{transform:scale(1,1)}}
      @keyframes lbFl{0%,96%{opacity:1}97%{opacity:.55}98%{opacity:1}99%{opacity:.7}}
      #ovLab .lbNo{font-family:Galmuri9,sans-serif;font-size:9px;letter-spacing:3px;color:#8fb0f0;text-align:center}
      #ovLab .lbTt{font-size:18px;text-align:center;color:#eef4ff;margin:4px 0 6px;letter-spacing:1px;text-shadow:0 0 6px rgba(150,190,255,.7)}
      #ovLab .lbRule{height:2px;background:repeating-linear-gradient(90deg,#9ab4f4 0 6px,transparent 6px 8px);margin:0 30px 10px;opacity:.7}
      #ovLab .lbLn{font-size:11px;line-height:20px;min-height:20px;white-space:pre-wrap}
      #ovLab .lbLn b{color:#9fd2ff;font-weight:normal}
      #ovLab .lbCur{display:inline-block;width:6px;height:11px;background:#cfe0ff;vertical-align:-1px;animation:lbBl .5s steps(1) infinite}
      @keyframes lbBl{50%{opacity:0}}
      #ovLab .gz{display:inline-block;color:#a9c0f4;text-shadow:-1px 0 rgba(255,80,110,.75),1px 0 rgba(80,220,255,.75);opacity:.92}
      #ovLab .gz i{font-style:normal;display:inline-block;width:11px;text-align:center;overflow:hidden;vertical-align:top} /* v5.17 말소 글자 칸 폭 고정 */
      #ovLab .lbRest{visibility:hidden} #ovLab .lbCur{margin-right:-6px}
      #ovLab .gz.j{transform:translateX(2px)}
      #ovLab .lbFoot{position:absolute;left:0;right:0;bottom:-26px;text-align:center;font-size:10px;color:#efe6d2}
      #ovLab .lbWrap{position:relative}
      #ovLab .key{display:inline-block;background:#f2d78c;color:#0b0a0e;width:12px;height:12px;line-height:12px;text-align:center;margin-right:4px;font-size:9px}`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'ovLab'; d.className = 'ov'; d.innerHTML = '<div class="lbWrap"><div class="lbBox"><div class="lbNo"></div><div class="lbTt"></div><div class="lbRule"></div><div class="lbBody"></div></div><div class="lbFoot"></div></div>'; ui.appendChild(d);
    PNL = { el: d, no: d.querySelector('.lbNo'), tt: d.querySelector('.lbTt'), body: d.querySelector('.lbBody'), foot: d.querySelector('.lbFoot'), last: '' };
    setInterval(() => { if (!d.classList.contains('on')) return; for (const g of d.querySelectorAll('.gz')) { for (const c of g.children) { if (Math.random() < 0.45) c.textContent = gzC(); c.style.transform = Math.random() < 0.25 ? `translateY(${Math.random() < 0.5 ? -1 : 1}px)` : ''; } g.classList.toggle('j', Math.random() < 0.08); } }, 80); // 말소된 낱말: 글자가 계속 바뀌며 튀고 붉은 · 푸른 잔상이 어긋남
    return PNL; }
  const pEsc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pFmt = t => pEsc(t).replace(/^([^ :]+:)/, '<b>$1</b>').replace(/■+/g, m => `<span class="gz">${[...m].map(() => '<i>' + gzC() + '</i>').join('')}</span>`);
  function pnlDraw() { const p = S.pn, P = PNL; if (!P) return; const shown = p.L.map((t, i) => i < p.i ? t : i === p.i ? [...t].slice(0, Math.floor(p.c)).join('') : ''), key = p.i + '|' + Math.floor(p.c);
    if (key === P.last) return; P.last = key;
    P.body.innerHTML = shown.map((s, i) => { const rest = [...p.L[i]].slice([...s].length).join(''); return `<div class="lbLn">${pFmt(s)}${i === p.i && p.i < p.L.length ? '<span class="lbCur"></span>' : ''}${rest ? `<span class="lbRest">${pEsc(rest).replace(/■+/g, m => `<span class="gz">${[...m].map(() => '<i>■</i>').join('')}</span>`)}</span>` : ''}</div>`; }).join(''); // v5.17 아직 안 나온 글자도 자리를 미리 차지 (창 크기 고정)
    P.foot.innerHTML = `<span class="key">F</span>${pEsc(L10(p.i >= p.L.length ? 'town.daycity.libScreen.2' : 'town.daycity.libScreen.1'))}`; }
  function readUnder(c) { const own = c === G.cls || c === 'sole', no = c === 'sole' ? L10('town.daycity.under.no3') : L10('town.daycity.under.no2', UCLS.indexOf(c) + 1), L = [0, 1, 2, 3].map(i => L10('town.daycity.under.rec.' + c + '.' + i)), T = L10('town.daycity.under.title.' + c); if (!pnlInit()) return;
    S.st = 'panel'; S.t = 0; sfx('awaken'); actReset();
    S.pn = { own, cls: c, L: own ? L : L.map(redact), i: 0, c: 0, wait: 0.55 };
    PNL.no.textContent = no; PNL.tt.innerHTML = pFmt(own ? T : redact(T)); PNL.last = ''; PNL.el.classList.remove('on'); void PNL.el.offsetWidth; PNL.el.classList.add('on'); pnlDraw();
    if (own) try { const D = SAVE.noteTruth || (SAVE.noteTruth = {}), kt = STR('town.daycity.under.title.' + c); if (!D[kt]) { D[kt] = { no: c === 'sole' ? STR('town.daycity.under.no3') : STR('town.daycity.under.no2', UCLS.indexOf(c) + 1), title: kt, ac: UTHEME[c] || '#9ab4f4', paras: [0, 1, 2, 3].map(i => STR('town.daycity.under.rec.' + c + '.' + i)), night: SAVE.runs }; persist(); } } catch (e) { console.error(e); } } // 원정 수첩 「진실 기록」 (양피지로 읽을 때와 같은 자리)
  function pnlUpdate(next, dt) { const p = S.pn; if (p.wait > 0) { p.wait -= dt; return; }
    if (p.i < p.L.length) { const n = [...p.L[p.i]].length; if (next) p.c = n; else p.c += dt * 34; if (p.c >= n) { p.i++; p.c = 0; p.wait = p.i < p.L.length ? 0.35 : 0; if (p.i < p.L.length) sfx('blip', 0.5); } pnlDraw(); return; }
    pnlDraw(); if (!next) return;
    PNL.el.classList.remove('on'); S.st = 'walk'; // 닫으면 주인공 한마디: 자기 기록은 읽을 때마다 · 말소된 기록은 이번 원정에 한 번
    const r = S.react || (S.react = {}), cl = UTHEME[G.cls] ? G.cls : 'knight';
    if (p.cls === 'sole') { if (!r.memo) { r.memo = true; S.ls = { L: [STR('town.daycity.under.memo.' + cl)], li: 0, gap: 0.3 }; S.st = 'lsay'; S.t = 0; } } // v4.71 솔레의 기록(회상): 누군가의 기억 · v4.72 이번 원정에 한 번만
    else if (p.own) { S.labSeen = true; S.ls = { L: [STR('town.daycity.under.read.' + cl)], li: 0, gap: 0.3 }; S.st = 'lsay'; S.t = 0; }
    else if (!r.unread) { r.unread = true; S.ls = { L: [STR('town.daycity.under.unread.' + cl)], li: 0, gap: 0.3 }; S.st = 'lsay'; S.t = 0; } }
  const nearUBook = () => { if (!S || S.sc !== 6 || !UND) return -1; for (let i = 0; i < 6; i++) if (Math.abs(S.x - UDX[i]) < 44 && S.y > UPY - 22 && S.y < UPY + 40) return i; return -1; }; // 바닥 글씨 위
  const nearCircle = (C, sc) => { if (!S || S.sc !== sc || !UND) return -1; for (let i = 0; i < C.length; i++) if (Math.hypot(S.x - C[i][0], (S.y - C[i][1]) * 2) < 40) return i; return -1; };
  function tpGo(to, at) { S.st = 'tp'; S.t = 0; S.to = to; S.spawn = at; S.ox = S.x; S.oy = S.y - 20; actReset(); sfx('awaken'); }
  // 분신에 다가가면 주인공이 한 번 반응 (자기 분신에 한 번 · 다른 분신에 한 번)
  function underReact() { const r = S.react || (S.react = {}); for (let i = 0; i < 5; i++) { const k = UCLS[i] === G.cls ? 'self' : 'other'; if (r[k] || Math.hypot(S.x - UDX[i], (S.y - 232) * 1.4) >= 86) continue;
      r[k] = true; S.ls = { L: [0, 1].map(j => STR('town.daycity.under.' + k + '.' + (UTHEME[G.cls] ? G.cls : 'knight') + '.' + j)), li: 0, gap: 0.25, act: k === 'self' ? 'hush' : 'back' }; /* v5.04 자기 분신 앞 침묵 · 남의 분신 앞 멈칫 */ S.st = 'lsay'; S.t = 0; actReset(); return true; } return false; }
  // 바닥에 투사된 기록 글씨: 네 줄 · 위로 갈수록 좁음(바닥에 눕혀 비친 모습) · 밝은 줄이 위에서 아래로 훑음 · 글자가 하나씩 잠깐 꺼짐 (칸 단위 · 테두리와 옅은 빛은 바탕 그림에 있음)
  const GLY = [7, 5, 6, 3, 4, 1, 2, 7], uh = (a, b, c) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function floorText(i, cx, cy, t) { const X0 = UDX[i] >> 1, Y0 = UPY >> 1, W0 = 20, H0 = 9, hwk = y => Math.floor(W0 - 3 + 3 * ((y - (Y0 - H0)) / (2 * H0))), f = Math.floor(t * 8), scan = Y0 - H0 + 1 + ((f * 3) % (2 * H0));
    for (let r = 0; r < 4; r++) { const yy = Y0 - H0 + 3 + r * 4, hw = hwk(yy) - 3, end = r < 3 ? X0 + hw : X0 - hw + Math.floor(hw * 1.1); let x = X0 - hw, n = 0;
      while (x + 3 <= end) { const g1 = GLY[Math.floor(uh(n, r, i) * 8)], g2 = GLY[Math.floor(uh(n, r + 9, i) * 8)], off = uh(n, r, f + i * 5) < 0.08;
        if (!off) for (let q = 0; q < 3; q++) for (const [row, g] of [[0, g1], [1, g2]]) if ((g >> (2 - q)) & 1) { const br = Math.abs(yy + row - scan) < 1; ovPx(((x + q) << 1) - cx, ((yy + row) << 1) - cy, br ? 208 : 154, br ? 224 : 180, br ? 255 : 244, 242); }
        x += 4; n++; if (uh(n, r, i + 40) < 0.18) x += 2; } } }
  // v4.71 솔레 투영체: 빈 받침 앞 → 가운데 다리 앞에서 폴짝 · 인사 → 되돌아가 감실을 올려다봄 · 두 바퀴마다 흩어졌다가 받침 앞에서 다시 모임
  const SOLR = [[1000, 300], [760, 300], [600, 336], ['say', 2.6], [760, 300], [1000, 300], ['look', 2.4]], SOLSP = 42;
  const SOLT = (() => { let s = 0, p = [1000, 300]; for (const r of SOLR) { if (typeof r[0] === 'string') s += r[1]; else { s += Math.hypot(r[0] - p[0], r[1] - p[1]) / SOLSP; p = r; } } return s; })(), SOLX = 2.4; // 흩어짐 1.0 + 빈 0.6 + 모임 0.8
  function solPose(t) { const lap = SOLT * 2 + SOLX; let T = t % lap; const two = T >= SOLT;
    if (two) T -= SOLT; if (two && T >= SOLT) { const k = T - SOLT; return k < 1.0 ? { x: 1000, y: 300, m: 'out', k: k / 1.0 } : k < 1.6 ? null : { x: 1000, y: 300, m: 'in', k: (k - 1.6) / 0.8 }; }
    let p = [1000, 300]; for (const r of SOLR) { if (typeof r[0] === 'string') { if (T < r[1]) return { x: p[0], y: p[1], m: r[0], k: T }; T -= r[1]; continue; }
      const du = Math.hypot(r[0] - p[0], r[1] - p[1]) / SOLSP; if (T < du) { const u = T / du; return { x: p[0] + (r[0] - p[0]) * u, y: p[1] + (r[1] - p[1]) * u, m: 'walk' }; } T -= du; p = r; }
    return { x: p[0], y: p[1], m: 'look', k: 0 }; }
  const shh = (a, b) => { let h = (a * 73856093) ^ (b * 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function solDraw(O, p, cx, cy, t) { let f = 0, bob = 0;
    if (p.m === 'walk') f = [0, 2, 0, 3][Math.floor(t / 0.08) % 4];
    else { const id = Math.floor(t / 0.6) % 2, tb = t % 5.3, bl = tb < 0.12 || (tb > 2.6 && tb < 2.72); f = id ? (bl ? 5 : 1) : (bl ? 4 : 0);
      if (p.m === 'say' && p.k < 0.7) { const u = (p.k % 0.35) / 0.32; if (u < 1) bob = -Math.round(Math.sin(u * Math.PI) * 3) * 2; } } // 인사할 때 폴짝
    const x0 = (Math.round(p.x - O.w / 2) & ~1) - cx, y0 = (Math.round(p.y - O.h) & ~1) + bob - cy;
    if (p.m !== 'out' && p.m !== 'in') { ctx.drawImage(O.F[f].im, x0, y0); return; }
    const k = p.m === 'out' ? p.k : 1 - p.k; // 칸마다 차례로 떨어져 나가 위로 흩어짐 (모일 때는 거꾸로)
    for (const [x, y, c] of O.F[0].cells) { const r = shh(x * 3 + 1, y * 5 + 7), s = (k - r * 0.6) / 0.4; if (s <= 0) { ctx.fillStyle = c; ctx.fillRect(x0 + x, y0 + y, 2, 2); continue; } if (s >= 1) continue;
      ctx.fillStyle = 'rgba(190,210,255,' + (0.9 * (1 - s)).toFixed(2) + ')'; ctx.fillRect(x0 + x + (Math.round((shh(x, y) - 0.5) * 16 * s) & ~1), y0 + y - (Math.round(s * 26) & ~1), 2, 2); } }
  // v4.76 지하 실험실의 물: 그림 속 물결 무늬(한 바퀴 78px · 세로 66px)를 떼어 내 흐르는 쪽으로 계속 밀어 그림 — 큰 배수로는 양쪽에서 가운데 쇠창살로 모이고, 옆 수로는 아래로
  const WSEG = [[36, 336, 1], [392, 572, 1], [628, 808, -1], [864, 1164, -1]], WMY = 370, WMH = 34, WSY = 204, WSX = [102, 1078];
  function labWaterInit(U) { const cut = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(IMG.under, x, y, w, h, 0, 0, w, h); return ctx.createPattern(c, 'repeat'); };
    U.pl = cut(200, WMY, 78, WMH); U.pr = cut(900, WMY, 78, WMH); U.ps = [cut(102, 240, 22, 66), cut(1078, 240, 22, 66)]; }
  function labWater(U, cx, cy, t) { if (!U.pl) labWaterInit(U);
    for (const [a, b, d] of WSEG) { const o = Math.round((t * 22) % 78) & ~1, ox = d > 0 ? 200 + o : 900 - o; ctx.save(); ctx.translate(ox - cx, WMY - cy); ctx.fillStyle = d > 0 ? U.pl : U.pr; ctx.fillRect(a - ox, 0, b - a, WMH); ctx.restore();
      for (const e of [a, b]) if (e > 40 && e < 1160) { const sg = e === a ? 1 : -1; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(e - cx + (sg > 0 ? 0 : -4), WMY - cy, 4, WMH); ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(e - cx + (sg > 0 ? 4 : -8), WMY - cy, 4, WMH); } } // 쇠창살 그늘
    WSX.forEach((x0, k) => { const o = Math.round((t * 40) % 66) & ~1; ctx.save(); ctx.translate(x0 - cx, 240 + o - cy); ctx.fillStyle = U.ps[k]; ctx.fillRect(0, WSY - 240 - o, 22, WMY - WSY); ctx.restore(); }); }
  function labStreaks(cx, cy, t) {
    for (const [a, b, d] of WSEG) for (let n = 0; n < 7; n++) { const L = b - a, sp = 22 * (1 + (n % 4) * 0.18), len = 3 + (n % 3) * 2, y = (WMY + 4 + ((n * 11 + (a >> 3)) % 26)) & ~1, u = ((t * sp + n * 97 + a) % (L + len * 2)) / (L + len * 2), hx = d > 0 ? a + u * (L + len * 2) - len * 2 : b - u * (L + len * 2) + len * 2;
      const fa = Math.sin(u * Math.PI); if (fa < 0.25) continue; for (let k = 0; k < len; k++) { const x = (hx - d * k * 2) & ~1; if (x < a + 2 || x > b - 4) continue; const hd = k === 0; ovPx(x - cx, y - cy, hd ? 150 : 84, hd ? 200 : 130, hd ? 214 : 141, 255); } }
    for (const x0 of WSX) for (let n = 0; n < 4; n++) { const sp = 60 + (n % 2) * 20, len = 3 + (n % 3), x = (x0 + 4 + ((n * 7) % 14)) & ~1, y0 = WSY + ((t * sp + n * 47) % (WMY - WSY)); for (let k = 0; k < len; k++) { const y = (y0 - k * 2) & ~1; if (y < WSY || y > WMY - 2) continue; ovPx(x - cx, y - cy, k ? 84 : 140, k ? 130 : 190, k ? 141 : 204, 255); } }
    const fr = Math.floor(t * 7);
    for (const x0 of WSX) for (let n = 0; n < 9; n++) { if (shh(n + x0, fr) < 0.35) continue; const x = (x0 - 2 + shh(n * 3 + 1, fr) * 26) & ~1, y = (WMY + 2 + shh(n * 5 + 2, fr) * 12) & ~1; ovPx(x - cx, y - cy, n % 3 ? 150 : 196, n % 3 ? 196 : 222, n % 3 ? 206 : 224, 255); } // 떨어지는 자리의 거품
    for (const e of [572, 628]) for (let n = 0; n < 6; n++) { if (shh(n + e, fr) < 0.45) continue; const x = (e + (e < 600 ? -10 : 2) + shh(n * 3 + 7, fr) * 8) & ~1, y = (WMY + 4 + shh(n * 5 + 9, fr) * 26) & ~1; ovPx(x - cx, y - cy, 120, 176, 194, 255); } } // 가운데로 모여 쇠창살 밑으로 빨려 드는 자리
  // v4.79 물보라: 폭포가 옆 수로에 떨어지는 자리(폭포 아래 끝)에서 물방울이 포물선으로 튀어 올랐다 떨어지고, 옅은 물안개가 일렁임
  function labSplash(cx, cy, t) { const Y0 = 186, fr = Math.floor(t * 12);
    for (const f of UFALL) { for (let n = 0; n < 18; n++) { const sp = 1.1 + (n % 5) * 0.17, ph = (t * sp + n * 0.137) % 1, side = n % 2 ? 1 : -1, vx = side * (10 + shh(n, 3) * 34), vy = 46 + shh(n, 7) * 44, T = ph * 0.62, x = (f + side * (2 + shh(n, 11) * 8) + vx * T) & ~1, y = (Y0 - vy * T + 150 * T * T) & ~1;
        if (y > Y0 + 8) continue; const hd = ph < 0.35; ovPx(x - cx, y - cy, hd ? 232 : 170, hd ? 248 : 214, hd ? 252 : 226, 255); if (n % 3 === 0 && ph < 0.5) ovPx(x - cx, (y + 2) - cy, 120, 176, 196, 255); }
      for (let n = 0; n < 16; n++) { if (shh(n + f, fr) < 0.45) continue; const x = (f - 18 + shh(n * 3 + 1, fr) * 36) & ~1, y = (Y0 - 14 + shh(n * 5 + 2, fr) * 18) & ~1; ovPx(x - cx, y - cy, 196, 226, 236, 255); } // 물안개
      for (let k = 0; k < 2; k++) { const u = ((t * 1.6 + k * 0.5) % 1), r = 4 + u * 9; if (u > 0.85) continue; for (let a = 0; a < 12; a++) { if ((a + fr) % 3 === 0) continue; const an = a / 12 * Math.PI * 2, x = (f + Math.cos(an) * r) & ~1, y = (Y0 + 12 + Math.sin(an) * r * 0.45) & ~1; if (x < f - 10 || x > f + 8) continue; ovPx(x - cx, y - cy, 150, 200, 214, 255); } } } } // 떨어지는 자리의 둥근 물결
  // v4.75 실험실 연출: 감실 투영이 가끔 지지직 흔들림 · 솔레의 감실은 흔들린 뒤 밤의 방으로 깜빡였다가 머묾(솔레가 흩어져 사라진 동안에도)
  function nicheGlitch(N, im, cx, cy, t, amp) { const f = Math.floor(t * 30); for (let y = 0; y < im.height; y += 2) { const b = y >> 3; let dx = 0; if (shh(b * 7 + 3, f) < 0.35) dx = Math.round((shh(b, f * 3 + 9) - 0.5) * amp) & ~1; ctx.drawImage(im, 0, y, im.width, 2, N.x + dx - cx, N.y + y - cy, im.width, 2); }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; for (let k = 0; k < 2; k++) { const y = Math.floor(shh(k + 5, f) * im.height) & ~1; ctx.drawImage(im, 0, y, im.width, 2, N.x - cx, N.y + y - cy, im.width, 2); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  function labNiches(U, cx, cy, t, sp) { if (!U.nd) return;
    for (let i = 0; i < 5; i++) { const N = U.nd[i]; if (N && (t + i * 2.7) % (6.3 + i * 1.9) < 0.24) nicheGlitch(N, N.im, cx, cy, t, 10); }
    const N = U.nd[5]; if (!N || !U.nn) return; const fp = (t + 4) % 11.3, hid = !sp || sp.m === 'out' || sp.m === 'in';
    let st = 'd'; if (hid) st = 'n'; else if (fp < 1.9) st = fp < 0.15 ? 'g' : fp < 0.23 ? 'n' : fp < 0.29 ? 'd' : fp < 0.41 ? 'n' : fp < 0.46 ? 'd' : fp < 1.6 ? 'n' : fp < 1.75 ? 'g' : 'd';
    if (st === 'n') { ctx.drawImage(U.nn, N.x - cx, N.y - cy); if (Math.floor(t * 12) % 9 === 0) nicheGlitch(N, U.nn, cx, cy, t, 6); } else if (st === 'g') nicheGlitch(N, shh(Math.floor(t * 30), 1) < 0.5 ? U.nn : N.im, cx, cy, t, 14); }
  // v4.75 바닥 줄눈: 주인공이 새 타일을 밟으면 그 둘레 줄눈이 켜졌다 꺼지고, 솔레가 지나간 자리의 줄눈은 옅게 남았다가 천천히 꺼짐
  function labFloor(U, cx, cy, t, sp) { if (!U.gm) return; const g = U.gg, c = Math.floor((S.x / 2 - 18) / 24), r = Math.floor((S.y / 2 - 92) / 16), k = c + ',' + r;
    if (k !== U.tile) { U.tile = k; if (S.st === 'walk') U.step.push({ c, r, t0: t }); }
    if (sp && (sp.m === 'walk' || sp.m === 'say' || sp.m === 'look') && t - U.tr > 0.12) { U.tr = t; U.trail.push({ x: sp.x, y: sp.y - 2, t0: t }); }
    while (U.trail.length && (t - U.trail[0].t0 > 3.2 || t < U.trail[0].t0)) U.trail.shift(); while (U.step.length && (t - U.step[0].t0 > 1.4 || t < U.step[0].t0)) U.step.shift();
    const hb = heartOK() ? HEARTRM.beatAt(time) : 0; // v4.78 봉인 마법진 둘레 줄눈만 심장 박동에 맞춰 붉게 희미하게 맥박침
    if (!U.trail.length && !U.step.length && hb < 0.02) return;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, U.gc.width, U.gc.height);
    if (hb >= 0.02) { const R = 230, gr = g.createRadialGradient(SEAL[0], SEAL[1], 0, SEAL[0], SEAL[1], R); gr.addColorStop(0, 'rgba(255,90,60,' + (0.85 * hb).toFixed(3) + ')'); gr.addColorStop(0.5, 'rgba(220,40,30,' + (0.45 * hb).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(200,20,20,0)'); g.fillStyle = gr; g.fillRect(SEAL[0] - R, SEAL[1] - R, R * 2, R * 2); }
    for (const p of U.trail) { const a = 0.5 * (1 - (t - p.t0) / 3.2), R = 26, gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); gr.addColorStop(0, 'rgba(170,200,255,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(p.x - R, p.y - R, R * 2, R * 2); }
    for (const s of U.step) { const u = (t - s.t0) / 1.4, a = u < 0.08 ? u / 0.08 : 1 - (u - 0.08) / 0.92, X0 = 36 + 48 * s.c - 2, Y0 = 184 + 32 * s.r - 2;
      g.fillStyle = 'rgba(180,210,255,' + (0.95 * a).toFixed(3) + ')'; g.fillRect(X0, Y0, 52, 4); g.fillRect(X0, Y0 + 32, 52, 4); g.fillRect(X0, Y0, 4, 36); g.fillRect(X0 + 48, Y0, 4, 36);
      const R = 40 + u * 50, gr = g.createRadialGradient(X0 + 26, Y0 + 18, 0, X0 + 26, Y0 + 18, R); gr.addColorStop(0, 'rgba(120,160,255,0)'); gr.addColorStop(0.55, 'rgba(120,160,255,' + (0.4 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(X0 + 26 - R, Y0 + 18 - R, R * 2, R * 2); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(U.gm, 0, 0); ctx.drawImage(U.gc, -cx, -cy); }
  function labSound(U, t, sp) { if (U.drip == null) return; // 물방울 · 솔레가 인사할 때 태엽 풀린 오르골 한 소절
    if (t > U.drip) { if (U.drip > 0) sfx('labDrip', 0.75 + Math.random() * 0.6); U.drip = t + 1.6 + Math.random() * 3.4; }
    const say = !!(sp && sp.m === 'say'); if (say && !U.say) sfx('labBox'); U.say = say; }
  // ---------------------------------------------------------------- v4.78 엠브라즈의 심장
  const heartOK = () => typeof HEARTRM !== 'undefined' && HEARTRM.ready();
  const HEART_LINES_OK = c => ['knight', 'ranger', 'mage', 'priest', 'gunner'].indexOf(c) >= 0;
  const HT = { a0: 0.2, a1: 3.4 };
  // v4.78 봉인 구 앞에서 「F 살펴보기」 → 주인공 반응 (세리안은 셋째 줄까지)
  const SEAL_N = { knight: 2, ranger: 2, mage: 3, priest: 2, gunner: 2 }, nearHeartSeal = () => S && S.sc === 7 && S.st === 'walk' && heartOK() && Math.hypot(S.x - (HRX + 300), (S.y - 588) * 1.5) < 96 && S.y > 572;
  const sealLines = () => { const c = SEAL_N[G.cls] ? G.cls : 'knight'; return Array.from({ length: SEAL_N[c] }, (_, i) => STR('town.daycity.heart.seal.' + c + '.' + i)); };
  // 실험실 바닥의 봉인 마법진: 심장을 감싼 구형 봉인과 같은 푸른 고리 · 룬 열두 자 — 그 아래로 심장의 힘이 새어 나옴
  //  · 고리 안쪽 바닥이 아래에서 달아오른 듯 붉게 비침(디더) · 박동마다 확 밝아짐 · 고리 틈으로 붉은 빛이 비어져 나옴 · 불티가 솟음
  function sealCircle(cx, cy, t) { const b = HEARTRM.beatAt(t), rx = 34, ry = 15, X0 = SEAL[0] - cx, Y0 = SEAL[1] - cy, spin = Math.floor(t * 10) / 10 * 0.25, fl = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
    const C = [[14, 42, 58], [31, 90, 116], [63, 160, 192], [138, 228, 244], [232, 252, 255]], put = (x, y, c) => { const q = C[Math.max(0, Math.min(4, c))]; ovPx((X0 + x) & ~1, (Y0 + y) & ~1, q[0], q[1], q[2], 255); };
    const HOT = [[90, 14, 10], [170, 36, 20], [232, 96, 40], [255, 170, 80], [255, 232, 160]], hot = (x, y, c) => { const q = HOT[Math.max(0, Math.min(4, c))]; ovPx((X0 + x) & ~1, (Y0 + y) & ~1, q[0], q[1], q[2], 255); };
    for (let y = -ry * 1.6; y <= ry * 1.6; y += 2) for (let x = -rx * 1.6; x <= rx * 1.6; x += 2) { const q = Math.hypot(x / rx, y / ry); if (q > 1.55) continue; // 바닥 아래에서 비치는 열기 (고리 밖으로도 살짝 번짐)
      const k = q < 1 ? (1 - q * 0.55) * (0.32 + 0.55 * b + 0.12 * fl) : (1.55 - q) / 0.55 * (0.12 + 0.35 * b), d = dq((X0 + x) >> 1, (Y0 + y) >> 1); if (d >= k) continue;
      hot(x, y, q < 0.35 ? (b > 0.5 ? 4 : 3) : q < 0.7 ? 2 + (b > 0.5 ? 1 : 0) : q < 1 ? 1 + (b > 0.4 ? 1 : 0) : 0); }
    for (let k = 0; k < 2; k++) { const R = k ? 0.72 : 1; for (let s = 0; s < 120; s++) { const a = s / 120 * Math.PI * 2, x = Math.round(Math.cos(a) * rx * R), y = Math.round(Math.sin(a) * ry * R);
      const gap = k ? (s % 6) > 3 : ((s + Math.floor(t * 6)) % 15) < 2; // 바깥 고리에도 틈이 생겼다 사라짐 — 틈으로 붉은 빛
      if (gap) { if (b > 0.25 || fl > 0.7) hot(x, y, b > 0.6 ? 4 : 3); continue; }
      put(x, y, (k ? 1 : 2) + (b > 0.4 ? 1 : 0) + (b > 0.8 ? 1 : 0) - (dq(s, k) < 0.25 ? 1 : 0)); } }
    for (let r = 0; r < 12; r++) { const a = r / 12 * Math.PI * 2 + spin, x = Math.round(Math.cos(a) * rx * 0.86), y = Math.round(Math.sin(a) * ry * 0.86); put(x, y, 2 + (b > 0.3 ? 1 : 0)); if (r % 3 === 0) { put(x, y - 2, 2); } }
    for (let n = 0; n < 14; n++) { const sp = 0.32 + (n % 4) * 0.07, ph = (t * sp + n * 0.137) % 1; if (ph > 0.88) continue; // 솟아오르는 불티 (박동 때 더 많이)
      if (n > 7 && b < 0.2 && ((Math.floor(t * 4) + n) % 3)) continue; const a = n * 2.39, r0 = 0.25 + (n % 5) * 0.15, x = Math.round(Math.cos(a) * rx * r0 + Math.sin(ph * 7 + n) * 4), y = Math.round(Math.sin(a) * ry * r0 - ph * 78);
      hot(x, y, ph < 0.3 ? 4 : ph < 0.6 ? 3 : 2); } }
  // v4.79 순간이동 마법진 빛기둥: 던전 텔레포터와 같은 방식(디더로 솟는 빛 + 오르내리는 밝은 띠 · 불티) — 낮의 도시 마법진은 푸른 기둥
  const RGQ = new Map(), rgq = (c, a) => { const q = Math.max(0, Math.min(40, Math.round(a * 40))), k = c + q; let v = RGQ.get(k); if (!v) { v = 'rgba(' + c + ',' + q / 40 + ')'; RGQ.set(k, v); } return v; };
  function pillarAt(px, py, cx, cy, o) { const H0 = o.h, w0 = o.w, X = Math.round(px) - cx, Y = Math.round(py - 2) - cy; if (X + w0 < 0 || X - w0 > VW || Y < 0 || Y - H0 > VH) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let y = 0; y < H0; y += 2) { const k = 1 - y / H0, hw = Math.round((w0 / 2) * (0.55 + 0.45 * k) * o.wk + Math.sin(time * 6 + y * 0.2)) & ~1;
      for (let x = -hw; x < hw; x += 2) { const edge = Math.abs(x + 1) / hw, lv = Math.min(1, (0.35 + k) * (1 - edge * 0.7) * o.pulse); if (lv * 16 <= BYR[((((y + Math.floor(time * o.sp)) >> 1) & 3) << 2) | (((x + 64) >> 1) & 3)]) continue;
        ctx.fillStyle = edge < 0.35 ? rgq(o.ci, 0.25 + 0.6 * k) : rgq(o.co, 0.2 + 0.5 * k); ctx.fillRect((X + x) & ~1, (Y - y) & ~1, 2, 2); } }
    for (let i = 0; i < o.bands; i++) { const yy = (time * o.bs + i * H0 / o.bands) % H0; ctx.fillStyle = rgq(o.cb, 0.5 * (1 - yy / H0)); ctx.fillRect((X - o.bw) & ~1, (Y - yy) & ~1, o.bw * 2, 2); }
    ctx.restore();
    if (Math.random() < o.pr) G.parts.push({ x: px + (Math.random() * 2 - 1) * 14, y: py - Math.random() * 8, vx: (Math.random() * 2 - 1) * 4, vy: -(o.pv + Math.random() * 50), t: 0.5 + Math.random() * 0.5, c: o.pc[(Math.random() * o.pc.length) | 0], g: 0, glow: true }); }
  // v4.79 순간이동 마법진 그림은 전투방 텔레포터와 같은 것으로 통일: 바닥에 새긴 마법진(room_draw의 genMagicCircle) 위에 켜진 빛 · 도는 룬 점 (drawMagicCircle)
  let PAD = null;
  function telePad(px, py, cx, cy) { if (typeof genMagicCircle === 'undefined') return; const X = Math.round(px) - cx, Y = Math.round(py) - cy; if (X < -80 || X > VW + 80 || Y < -40 || Y > VH + 40) return;
    if (!PAD) PAD = gCanvas(genMagicCircle().map(r => r.map(c => c === '.' ? '.' : c === 'a' || c === 'o' ? 'K' : c === 'c' ? 'r' : 'D')), Object.assign({}, TELE_PAL, { K: '#121019', D: '#1c1a26', r: '#2a3450' }));
    ctx.drawImage(PAD, (X - MC_W) & ~1, (Y - MC_H) & ~1); drawMagicCircle({ x: X, y: Y }); }
  const BLUE_PILLAR = { h: 120, w: 40, wk: 1, sp: 20, ci: '225,242,255', co: '110,170,255', cb: '230,245,255', bands: 2, bs: 50, bw: 8, pr: 0.5, pv: 40, pc: ['#bfe2ff', '#9fd2ff', '#ffffff'] };
  function bluePillar(px, py, cx, cy) { BLUE_PILLAR.pulse = 0.8 + 0.2 * Math.sin(time * 4.2); pillarAt(px, py, cx, cy, BLUE_PILLAR); }
  // 봉인 마법진: 푸른 봉인에 눌린 채 솟는 불기둥 — 박동마다 확 굵어지고 밝아짐 · 기둥을 조이는 푸른 봉인 고리 셋 (박동 때 고리가 조여들며 번쩍)
  const FIRE_PILLAR = { h: 170, w: 46, sp: 30, ci: '255,236,190', co: '230,70,40', cb: '255,220,160', bands: 3, bs: 70, bw: 10, pr: 0.9, pv: 60, pc: ['#ffb060', '#ff6a3a', '#fff0c0'] };
  function sealPillar(cx, cy, t) { const b = HEARTRM.beatAt(t), o = FIRE_PILLAR; o.pulse = 0.75 + 0.15 * Math.sin(t * 5) + 0.5 * b; o.wk = 0.85 + 0.45 * b; o.pr = 0.6 + 0.4 * b; pillarAt(SEAL[0], SEAL[1], cx, cy, o);
    if (b > 0.5 && Math.random() < 0.6) for (let n = 0; n < 3; n++) G.parts.push({ x: SEAL[0] + (Math.random() * 2 - 1) * 30, y: SEAL[1] - Math.random() * 10, vx: (Math.random() * 2 - 1) * 30, vy: -(80 + Math.random() * 90), t: 0.6 + Math.random() * 0.5, c: ['#ffb060', '#ff6a3a', '#ffe0a0'][n], g: 0, glow: true });
    const X = SEAL[0] - cx, Y = SEAL[1] - 2 - cy, C = [[31, 90, 116], [63, 160, 192], [138, 228, 244], [232, 252, 255]];
    for (const [hy, r0] of [[34, 26], [78, 20], [124, 15]]) { const r = Math.round(r0 * (1 - 0.18 * b)), ry = Math.max(3, Math.round(r * 0.32)), sp = time * (hy % 2 ? 1.3 : -1.1);
      for (let s2 = 0; s2 < 48; s2++) { const a = s2 / 48 * Math.PI * 2 + sp, z = Math.sin(a); if (((s2 + Math.floor(time * 8)) % 6) === 0) continue; const q = C[Math.max(0, Math.min(3, (z > 0 ? 2 : 0) + (b > 0.5 ? 1 : 0)))];
        ctx.fillStyle = 'rgb(' + q[0] + ',' + q[1] + ',' + q[2] + ')'; ctx.fillRect((X + Math.round(Math.cos(a) * r)) & ~1, (Y - hy + Math.round(z * ry)) & ~1, 2, 2); } } }
  // 마법진 위 아지랑이: 바로 위 화면 줄을 조금씩 어긋나게 다시 그림 (박동 때 더 크게)
  let SHC = null;
  function sealHaze(cx, cy, t) { const b = HEARTRM.beatAt(t), x0 = (SEAL[0] - 48 - cx) & ~1, y0 = (SEAL[1] - 96 - cy) & ~1, w = 96, h = 92; if (x0 + w < 0 || x0 > VW || y0 + h < 0 || y0 > VH) return;
    if (!SHC) { SHC = document.createElement('canvas'); SHC.width = w; SHC.height = h; } const g = SHC.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(ctx.canvas, x0, y0, w, h, 0, 0, w, h);
    for (let y = 0; y < h; y += 2) { const u = y / h, amp = (0.6 + 1.6 * b) * u * u, dx = Math.round(Math.sin(y * 0.35 - t * 9) * amp) * 2; if (!dx) continue; ctx.drawImage(SHC, 0, y, w, 2, x0 + dx, y0 + y, w, 2); } }
  // 심장 소리: 몸속 방에서는 배경음 대신 · 실험실에서는 봉인 마법진 가까이에서만 아주 작게 (화면 박동과 같은 시각)
  function heartSound() { if (!heartOK() || (S.sc !== 7 && S.sc !== 6)) return; const k = Math.floor((time - 0.3) / 1.5); if (k === S.hbk) return; const first = S.hbk == null; S.hbk = k; if (first) return;
    if (S.sc === 7) sfx('heartBeat'); else if (Math.hypot(S.x - SEAL[0], (S.y - SEAL[1]) * 1.5) < 420) sfx('heartFar'); }
  function heartTitle(t) { if (t < HT.a0 || t > HT.a1 + 0.4) return; const a = Math.min(clampV((t - HT.a0) / 0.3, 0, 1), clampV((HT.a1 + 0.4 - t) / 0.4, 0, 1));
    const out = (s, x, y, col, o, sh) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o, o], [-o, o], [o, -o], [-o, -o]]) ctx.fillText(s, x + dx, y + dy); if (sh) { ctx.fillText(s, x + 2, y + 4); ctx.fillText(s, x, y + 6); ctx.fillStyle = sh; ctx.fillText(s, x, y + 4); } ctx.fillStyle = col; ctx.fillText(s, x, y); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.ceil(a * 3) / 3; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 24px Galmuri11'; try { ctx.letterSpacing = '3px'; } catch (e) {} out(STR('town.daycity.heart.title'), VW / 2 + 2, 206, '#ffb070', 2, '#7a1a0e'); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.font = '10px Galmuri9'; out(STR('town.daycity.heart.sub'), VW / 2, 228, '#efe6d2', 1); ctx.restore(); }
  function heartScreen(cx, cy, t) { const P = G.player; ctx.fillStyle = '#0a090d'; ctx.fillRect(0, 0, VW, VH); if (!heartOK()) return;
    HEARTRM.render(t, S.sealLook != null ? clampV(1 - (time - S.sealLook) / 2.5, 0, 1) : 0); const [c1, c2] = HEARTRM.layers(), ox = HRX - cx, oy = -cy; ctx.drawImage(c1, ox, oy); telePad(HCIRC[0], HCIRC[1], cx, cy); // v4.79 돌아가는 마법진 (전투방과 같은 마법진)
    ovBegin(); for (let n = 0; n < 8; n++) { const ph = (t * (0.35 + (n % 3) * 0.08) + n * 0.19) % 1; if (ph > 0.9 || ((Math.floor(t * 5) + n) % 5) === 0) continue; ovPx(((HCIRC[0] + Math.sin(n * 2.4) * 22 + Math.sin(ph * 6 + n) * 3) & ~1) - cx, ((HCIRC[1] - ph * 60) & ~1) - cy, n % 3 ? 154 : 214, n % 3 ? 184 : 228, 255, 255); } ovEnd(); // 돌아가는 마법진 위로 오르는 알갱이
    const hero = () => { if (!(S.st === 'tp' && S.t > 0.3) && !(S.st === 'tpin' && S.t < 0.25)) { heroDraw(cx, cy); crownAt(snap2(S.x) - cx, snap2(S.y) - cy, P.face, 0); } }, behind = S.y < HEARTRM.heartSortY(); // 심장보다 뒤(위)에 서면 심장이 주인공을 가림
    if (behind) hero(); ctx.drawImage(c2, ox, oy); if (!behind) hero();
    bluePillar(HCIRC[0], HCIRC[1], cx, cy); // v4.79 돌아가는 마법진 빛기둥
    const b = HEARTRM.beatAt(t); if (b > 0.05) { const h = HEARTRM.hole(), gx = h[0] + ox, gy = h[1] - 54 + oy, g = ctx.createRadialGradient(gx, gy, 40, gx, gy, 560); // 박동마다 화면이 붉게 깜빡 (가장자리 쪽이 더 진하게)
      g.addColorStop(0, 'rgba(255,60,30,' + (0.10 * b).toFixed(3) + ')'); g.addColorStop(1, 'rgba(180,0,10,' + (0.42 * b).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    const hsx = Math.round(S.x) - cx, hsy = Math.round(S.y) - cy;
    if (S.st === 'walk' && nearCircle([HCIRC], 7) >= 0) keyHint(STR('town.daycity.under.up'), hsx, hsy + 8); else if (nearHeartSeal()) keyHint(STR('town.daycity.heart.look'), hsx, hsy + 8);
    if (S.st === 'htitle') heartTitle(S.t);
    if (S.st === 'lsay' && S.ls.gap <= 0 && S.ls.li < S.ls.L.length && (S.ls.li || PACT.gate(S.ls, S.ls.act, { onEnd: dx => { S.x += dx; } }))) { /* v5.04 대사 앞 동작 */ const s = S.ls.L[S.ls.li]; paintBubble(s, hsx, hsy - 52, 0); bubbleKey(s, S.ls.li < S.ls.L.length - 1 ? STR('town.daycity.libScreen.1') : STR('town.daycity.libScreen.2'), hsx, hsy - 66); } }
  function underScreen(cx, cy, t) { const U = UND, P = G.player; ctx.drawImage(IMG.under, cx, cy, VW, VH, 0, 0, VW, VH);
    labWater(U, cx, cy, t);
    const sp0 = solPose(t); labNiches(U, cx, cy, t, sp0); labFloor(U, cx, cy, t, sp0); labSound(U, t, sp0);
    for (const c of UCIRC) telePad(c[0], c[1], cx, cy); // v4.79 전투방과 같은 마법진
    ovBegin();
    for (const f of UFALL) for (let n = 0; n < 16; n++) { const lane = (f - 12 + ((n * 7) % 24)) & ~1, len = 8 + (n % 3) * 6, sp = 150 + (n % 4) * 34, y0 = 40 + ((t * sp + n * 53) % 150); // 폭포: 아래로 떨어지는 밝은 물줄기
      for (let k = 0; k < len; k += 2) { const y = (y0 + k) & ~1; if (y >= 184) break; ovPx(lane - cx, y - cy, k < 4 ? 214 : 160, k < 4 ? 240 : 208, k < 4 ? 244 : 220, 255); } }
    labSplash(cx, cy, t); // v4.79 폭포가 옆 수로에 떨어지는 자리의 물보라
    labStreaks(cx, cy, t); // v4.76 물: 결을 따라 흐르는 밝은 줄 · 옆 수로가 떨어지는 자리와 가운데 쇠창살 밑의 거품
    for (let i = 0; i < 6; i++) floorText(i, cx, cy, t);
    if (heartOK()) sealCircle(cx, cy, t); // v4.78 꺼진 봉인 마법진 (엠브라즈의 심장으로)
    for (let i = 0; i < 6; i++) for (let n = 0; n < 7; n++) { const ph = (t * (0.3 + (n % 3) * 0.08) + n * 0.17 + i * 0.13) % 1; if (ph > 0.92 || ((Math.floor(t * 5) + n + i) % 6) === 0) continue; // 분신 위로 오르는 마나 알갱이
      const x = (UDX[i] + Math.sin(n * 2.3 + i) * 15 + Math.sin(ph * 6 + n) * 3) & ~1, y = (UDY - 10 - ph * 70) & ~1; ovPx(x - cx, y - cy, n % 3 ? 154 : 208, n % 3 ? 180 : 224, 255, 255); }
    ovEnd();
    if (heartOK()) sealHaze(cx, cy, t); // v4.78 봉인 마법진 위 아지랑이
    const items = []; for (let i = 0; i < 5; i++) items.push({ y: UDY, f: () => { const C = U.cl[UCLS[i]], dy = Math.round(Math.sin(t * 1.3 + i * 1.7) * 1.4) * 2, x0 = C.x - cx, y0 = C.y + dy - cy, gl = ((t * 0.7 + i * 0.37) % 5) < 0.09; // 분신: 둥둥 떠 있고 가끔 투영이 흔들림
        if (!gl) ctx.drawImage(C.im, x0, y0); else for (let y = 0; y < C.im.height; y += 2) ctx.drawImage(C.im, 0, y, C.im.width, 2, x0 + Math.round(Math.sin(y * 0.8 + t * 40) * 2) * 2, y0 + y, C.im.width, 2); } });
    const sp = solPose(t); if (U.sol && sp) items.push({ y: sp.y, f: () => solDraw(U.sol, sp, cx, cy, t) });
    const hy = snap2(S.y), back = items.filter(o => o.y <= hy), front = items.filter(o => o.y > hy); for (const o of back) o.f();
    if (!(S.st === 'tp' && S.t > 0.3) && !(S.st === 'tpin' && S.t < 0.25)) { heroDraw(cx, cy); crownAt(snap2(S.x) - cx, snap2(S.y) - cy, P.face, 0); }
    for (const o of front) o.f();
    for (const c of UCIRC) bluePillar(c[0], c[1], cx, cy); if (heartOK()) sealPillar(cx, cy, t); // v4.79 마법진 빛기둥 (봉인 마법진은 불기둥)
    const hsx = Math.round(S.x) - cx, hsy = Math.round(S.y) - cy;
    if (sp && sp.m === 'say' && sp.k > 0.15) paintBubble(STR('town.daycity.under.sol.say'), Math.round(sp.x) - cx, Math.round(sp.y) - cy - 34, 0); // 늘 같은 자리 · 같은 말
    if (S.st === 'walk') { if (nearUBook() >= 0) keyHint(STR('town.daycity.libScreen.3'), hsx, hsy + 8); else if (nearCircle(UCIRC, 6) >= 0 || (heartOK() && nearCircle([SEAL], 6) >= 0)) keyHint(STR('town.daycity.under.up'), hsx, hsy + 8); }
    if (S.st === 'lsay' && S.ls.gap <= 0 && S.ls.li < S.ls.L.length && (S.ls.li || PACT.gate(S.ls, S.ls.act, { onEnd: dx => { S.x += dx; } }))) { /* v5.04 대사 앞 동작 */ const s = S.ls.L[S.ls.li]; paintBubble(s, hsx, hsy - 52, 0); bubbleKey(s, S.ls.li < S.ls.L.length - 1 ? STR('town.daycity.libScreen.1') : STR('town.daycity.libScreen.2'), hsx, hsy - 66); } }
  // ---------------------------------------------------------------- v3.92 탑 내부 서재: 떠 있는 책(기다린 자의 기록)을 읽어야 마법진이 켜지고 애쉬른에게로
  let LIB = null; // { off, on: 그림 · od, nd: 픽셀 · fx }
  function libLoad(A) { if (LIB) return; const L = { fx: A.fx, n: 0 }; for (const k of ['off', 'on']) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); L[k] = i; L[k + 'D'] = q.getImageData(0, 0, i.width, i.height).data; if (++L.n === 2) LIB = L; }; i.src = 'data:image/png;base64,' + A[k]; } }
  const BOOK = [
    [STR('town.daycity.BOOK.0.0'), STR('town.daycity.BOOK.0.1'), STR('town.daycity.BOOK.0.2'), STR('town.daycity.BOOK.0.3'), STR('town.daycity.BOOK.0.4')],
    [STR('town.daycity.BOOK.1.0'), STR('town.daycity.BOOK.1.1'), STR('town.daycity.BOOK.1.2'), STR('town.daycity.BOOK.1.3')],
    [STR('town.daycity.BOOK.2.0'), STR('town.daycity.BOOK.2.1'), STR('town.daycity.BOOK.2.2'), STR('town.daycity.BOOK.2.3')],
    [STR('town.daycity.BOOK.3.0'), STR('town.daycity.BOOK.3.1'), STR('town.daycity.BOOK.3.2'), STR('town.daycity.BOOK.3.3'), STR('town.daycity.BOOK.3.4')],
    [STR('town.daycity.BOOK.4.0'), STR('town.daycity.BOOK.4.1'), STR('town.daycity.BOOK.4.2'), STR('town.daycity.BOOK.4.3')],
    [STR('town.daycity.BOOK.5.0'), STR('town.daycity.BOOK.5.1'), STR('town.daycity.BOOK.5.2'), STR('town.daycity.BOOK.5.3')],
    () => [STR('town.daycity.top.2', SAVE.runs), STR('town.daycity.top.3'), STR('town.daycity.top.4'), STR('town.daycity.top.5'), STR('town.daycity.top.6'), STR('town.daycity.top.7'), STR('town.daycity.top.8'), STR('town.daycity.top.9')]];
  const LIB_SAY = { knight: [STR('town.daycity.LIB_SAY.knight.0'), STR('town.daycity.LIB_SAY.knight.1')], ranger: [STR('town.daycity.LIB_SAY.ranger.0'), STR('town.daycity.LIB_SAY.ranger.1')], mage: [STR('town.daycity.LIB_SAY.mage.0'), STR('town.daycity.LIB_SAY.mage.1')], priest: [STR('town.daycity.LIB_SAY.priest.0'), STR('town.daycity.LIB_SAY.priest.1')], gunner: [STR('town.daycity.LIB_SAY.gunner.0'), STR('town.daycity.LIB_SAY.gunner.1')] };
  const LIB_SAY_B = { knight: [STR('town.daycity.LIB_SAY_B.knight.0'), STR('town.daycity.LIB_SAY_B.knight.1')], ranger: [STR('town.daycity.LIB_SAY_B.ranger.0'), STR('town.daycity.LIB_SAY_B.ranger.1'), STR('town.daycity.LIB_SAY_B.ranger.2')], mage: [STR('town.daycity.LIB_SAY_B.mage.0'), STR('town.daycity.LIB_SAY_B.mage.1')], priest: [STR('town.daycity.LIB_SAY_B.priest.0'), STR('town.daycity.LIB_SAY_B.priest.1')], gunner: [STR('town.daycity.LIB_SAY_B.gunner.0'), STR('town.daycity.LIB_SAY_B.gunner.1')] }; // v4.65 지하 실험실에서 자기 기록을 읽고 온 판
  const libSay = () => (S && S.labSeen ? LIB_SAY_B : LIB_SAY)[G.cls] || LIB_SAY.knight;
  function readBook() { const pg = BOOK.map(p => typeof p === 'function' ? p() : p); S.st = 'read'; sfx('denCard');
    showTruthParchment({ no: STR('town.daycity.readBook.1'), title: STR('town.daycity.readBook.2'), ac: '#e8c36a', paras: pg[0], pages: pg.slice(1), onClose: () => { if (!S) return; S.read = true; S.st = 'lib'; S.t = 0; S.lc = { li: 0, gap: 0.7, on: -1 }; S.x = clampV(S.x, 300, 452); } }); } // 기록을 다 읽고 닫으면 → 컷신
  // 컷신: 위아래 띠 · 주인공 대사 둘(F) → 마법진이 켜지고 빛기둥 → 「…!」 → 흰색 · 세로 줄이 엇갈리며 늘어남 · 입자 → 애쉬른에게로
  function libUpdate(next, dt) { const c = S.lc, n = libSay().length;
    if (c.on < 0) { if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) sfx('blip', 0.9); } else if (PACT.on()) { if (next) PACT.skip(); } else if (next) { c.li++; c.gap = 0.15; if (c.li >= n) { c.on = S.t + 0.35; sfx('awaken'); } } }
    else if (S.t - c.on > 5.3) { if (meetReady()) meetStart(); else { end(); } } }
  // ---------------------------------------------------------------- v3.91 애쉬른과의 대면 (탑 중층 · 컷신)
  const AL = { knight: [STR('town.daycity.AL.knight.0'), STR('town.daycity.AL.knight.1'), STR('town.daycity.AL.knight.2'), STR('town.daycity.AL.knight.3')],
    ranger: [STR('town.daycity.AL.ranger.0'), STR('town.daycity.AL.ranger.1'), STR('town.daycity.AL.ranger.2'), STR('town.daycity.AL.ranger.3'), STR('town.daycity.AL.ranger.4')],
    mage: [STR('town.daycity.AL.mage.0'), STR('town.daycity.AL.mage.1'), STR('town.daycity.AL.mage.2'), STR('town.daycity.AL.mage.3')],
    priest: [STR('town.daycity.AL.priest.0'), STR('town.daycity.AL.priest.1'), STR('town.daycity.AL.priest.2'), STR('town.daycity.AL.priest.3'), STR('town.daycity.AL.priest.4')],
    gunner: [STR('town.daycity.AL.gunner.0'), STR('town.daycity.AL.gunner.1'), STR('town.daycity.AL.gunner.2'), STR('town.daycity.AL.gunner.3'), STR('town.daycity.AL.gunner.4')] };
  function meetLines() { const hc = AL[G.cls] ? G.cls : 'knight', h = AL[hc], L = [['A', '……'], ['A', STR('town.daycity.L.1.1')], ['A', STR('town.daycity.L.2.1')], ['A', STR('town.daycity.L.3.1')], ...[0, 1].map(i => { const l = ['H', STR('town.daycity.AN.' + hc + '.' + i)]; if (!i) l.act = 'grip'; return l; }) /* v5.04 이름을 듣고 무기를 고쳐 쥠 */ /* v4.67 이름을 듣고 반응 (엠브라즈에게 들은 이름) */, ['A', STR('town.daycity.L.4.1')], ...(S && S.labSeen ? [['H', STR('town.daycity.under.meet.' + (AL[G.cls] ? G.cls : 'knight'))], ['A', STR('town.daycity.under.meetA.0')], ['A', STR('town.daycity.under.meetA.1')], ['A', STR('town.daycity.under.meetA.2')]] : []) /* v4.65 지하 실험실을 보고 온 판 */, ['A', STR('town.daycity.L.5.1'), 'crown'], ['A', STR('town.daycity.L.6.1')]];
    h.slice(0, 2).forEach(s => L.push(['H', s])); L.push(['A', STR('town.daycity.meetLines.1')], ['A', STR('town.daycity.meetLines.2')], ['A', STR('town.daycity.meetLines.3')], ['A', STR('town.daycity.meetLines.4')], ['A', STR('town.daycity.meetLines.5')], ['H', STR('town.daycity.AQ.' + hc + '.0')], ['A', STR('town.daycity.meetNo')]); // v4.67 「그 아이」를 되묻지만 애쉬른은 설명하지 않음
    h.slice(2).forEach(s => L.push(['H', s])); L.push(['A', STR('town.daycity.meetLines.6')], ['A', STR('town.daycity.meetLines.7')], ['A', STR('town.daycity.meetLines.8')]); return L; }
  const ARR = 2.9, TURN = 0.7, FLOAT = 26;
  let MB = null, MC = null, HC = null; const HW = 256, HH = 192, HOX = 112, HOY = 164; // v4.15 주인공을 그려 읽는 캔버스: 160×112(발 64, 84) → 256×192(발 112, 164) — 긴 무기(철퇴 등) 끝이 잘리던 문제 // 화면 버퍼 · 보조 캔버스 · 주인공을 그려 읽는 캔버스
  function meetStart() { S.sc = 4; S.st = 'meet'; S.t = 0; S.wash = 0; S.m = { li: -1, lt: 0, turn: -1, crown: -1, end: -1, L: meetLines(), cd: 0 }; dayMusic(); }
  function meetNext() { const m = S.m; if (PACT.on()) { PACT.skip(); m.lt = S.t; return; } /* v5.04 동작 중: F는 동작만 끝냄 */ if (S.t < ARR + 0.4 || m.end >= 0 || S.t - m.lt < 0.15) return; m.li++; m.lt = S.t; sfx('blip', 0.9);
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
    if (m.li >= 0 && m.li < m.L.length && en < 0 && PACT.gate(m.L[m.li], m.L[m.li].act)) { const L = m.L[m.li], key = m.li < m.L.length - 1 ? STR('town.daycity.meetScreen.1') : STR('town.daycity.meetScreen.2');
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
  MAPS[6] = { k: 'under', w: 1200, h: 540, free: (x, y) => underFree(x, y) }; MAPS[7] = { k: 'heart', w: 768, h: 1000, free: (x, y) => typeof HEARTRM !== 'undefined' && HEARTRM.free(x - HRX, y) }; /* v4.78 엠브라즈의 심장 */ /* v4.65 탑 아래 지하 실험실 */ MAPS[4] = MAPS[0]; MAPS[5] = { k: 'boss', w: 768, h: 432, free: (x, y) => x >= 16 && x <= 752 && y >= 40 && y <= 424 }; // v3.98 애쉬른 전투맵: 화면 전체가 싸우는 자리 // v3.92 탑 내부 서재: 둥근 바닥 (가운데 마법진 위 떠 있는 책 바로 밑은 막음) · 아래 계단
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
  const BOSS_TITLE = STR('town.daycity.top.10'), BOSS_SUB = STR('town.daycity.top.11');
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
    PLN.draw(time + (typeof ASHB !== 'undefined' && ASHB.bgT ? ASHB.bgT() : 0)); ctx.drawImage(PLN.c, 0, 0, VW, VH); // v4.53 애쉬른이 되감는 동안 아래의 세계가 거꾸로 빠르게 돎
    for (const f of ASHF) { const y = ((f.y - time * f.s) % 460 + 460) % 460 - 14, x = (f.x + Math.sin(time * 0.7 + f.ph) * 12 + time * 4) % VW; if (((x >> 1) + (y >> 1) + Math.floor(time * 3)) % 7 === 0) continue; ctx.fillStyle = f.s > 14 ? '#8a8a96' : '#55555f'; ctx.fillRect(x & ~1, y & ~1, 2, 2); } // 잿가루가 천천히 떠오름
    ctx.restore();
    const AX = 384, AY = 210 /* v4.31 전투 자리 (boss_ashern.js와 같은 값 · 위쪽 체력 막대에 빛구슬이 가리지 않게) */, hx = Math.round(S.x), hy = Math.round(S.y), drawH = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let yy = -4; yy <= 4; yy += 2) for (let xx = -12; xx <= 12; xx += 2) { const d = Math.hypot(xx / 12, yy / 4); if (d <= 1 && dq((hx + xx) >> 1, (hy + 1 + yy) >> 1) < (1 - d * d) * 0.5) { ctx.fillStyle = '#000006'; ctx.fillRect((hx + xx) & ~1, (hy + 1 + yy) & ~1, 2, 2); } } ctx.restore(); heroDraw(0, 0); if (!(typeof ASHB !== 'undefined' && ASHB.crownHide && ASHB.crownHide())) crownAt(hx, hy, P.face, 0); /* v4.56 떠올라 사라지는 왕관은 애쉬른 전투 쪽에서 그림 */ };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    if (!(typeof ASHB !== 'undefined' && ASHB.screen(MT.im, drawH, hy, dq))) { if (hy < AY) { drawH(); ctx.setTransform(1, 0, 0, 1, 0, 0); ashernDraw(AX, AY, time); } else { ashernDraw(AX, AY, time); drawH(); } } // v4.31 전투 중에는 애쉬른 전투(boss_ashern.js)가 빛 이펙트 · 애쉬른 · 주인공을 층 순서대로 그림
    ctx.restore(); bossTitle(t);
    { const w = typeof ASHB !== 'undefined' ? ASHB.won() : -1; if (w > 1.6) { const n = Math.min(17, Math.floor((w - 1.6) / 1.6 * 18)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fffcec'; for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) if (BYR[(((y >> 1) & 3) << 2) | ((x >> 1) & 3)] < n) ctx.fillRect(x, y, 2, 2); ctx.restore(); } } // v4.31 애쉬른이 쓰러지면 흰빛이 차오름
    if (t < 0.9) { const n = Math.min(16, Math.floor((1 - t / 0.9) * 17)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fffcec'; for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) if (BYR[(((y >> 1) & 3) << 2) | ((x >> 1) & 3)] < n) ctx.fillRect(x, y, 2, 2); ctx.restore(); } } // 대면 끝의 흰빛에서 걷혀 나옴
  // 낮의 도시 음악: 탑 밖(성문 앞 · 광장 · 탑 맵)은 거의 소리가 없고, 탑 안(서재 · 대면 · 전투맵)은 낮은 오르간의 성가
  function dayMusic() { if (!S) return; try { if (S.sc === 7) { window.AudioSys.hush(0.8); return; } /* v4.78 엠브라즈의 심장: 배경음 없이 심장 소리만 */ window.AudioSys.setMood(S.sc === 6 ? 'dayLab' : S.sc >= 3 ? 'dayTower' : 'dayOut', true); } catch (e) { /* 소리 없음 */ } }
  // ---------------------------------------------------------------- 드나들기
  // o.sx · o.sy: 감상 대사가 끝난 순간 주인공의 화면 자리 · o.onEnd: 탑 문으로 들어간 뒤 부를 함수 (임시: 4장으로)
  function start(o) { o = o || {}; if (!ready()) return false; const P = G.player;
    S = { sc: o.sc || 0, x: 384, y: 300, st: 'walk', t: 0, wash: 0, ox: 384, oy: 40, greet: { id: -1, t0: -9 }, pass: {}, cut: null, seen: !!o.seen, onEnd: o.onEnd || null, back: { x: P.x, y: P.y } };
    if (S.sc === 0 && o.sx != null) { S.x = clampV(o.sx, 216, 552); S.y = clampV(o.sy, 104, 420); }
    if (S.sc === 1) { S.x = 852; S.y = 1392; S.st = 'in'; S.wash = 1.15; } if (S.sc === 2) { S.x = 732; S.y = 1404; S.st = 'in'; S.wash = 1.15; } if (S.sc === 3) { S.x = 376; S.y = 748; S.st = 'in'; S.wash = 1.15; } if (S.sc === 4) meetStart(); if (S.sc === 6) { S.x = UCIRC[0][0]; S.y = UCIRC[0][1]; } if (S.sc === 7) { S.x = HCIRC[0]; S.y = HCIRC[1] + 4; S.hbk = null; } /* v4.78 테스트: 엠브라즈의 심장 */ if (S.sc === 5 && meetReady()) bossStart();
    Object.assign(P, { state: 'idle', moving: false, inv: 0, iframe: 0, hurtT: 0, idleT: 0 }); G.prompt = null; G.parts = []; G.fx = []; G.proj = []; G.mproj = []; // v3.93 제단 방에 남아 있던 불티 · 이펙트가 낮의 도시 맵 위에 그려지던 문제
    if (typeof DAYEND !== 'undefined') DAYEND.preload(); // v4.58 결말 장면 그림을 미리 받아 둠
    dayMusic(); // v3.98 낮의 도시 음악 (탑 밖은 거의 무음 · 탑 안은 성가)
    return true; }
  function end(fin) { const s = S; if (!s) return; S = null; if (typeof ASHB !== 'undefined') ASHB.stop(); Object.assign(G.player, { x: s.back.x, y: s.back.y, moving: false });
    const te = !!fin && typeof DAYEND !== 'undefined' && DAYEND.start(); /* v4.58 애쉬른을 쓰러뜨린 뒤: 결말 장면(해가 뜬 시작 장소)으로 — 이때는 4장으로 이어지지 않음 */ if (s.onEnd) s.onEnd(te); }
  const on = () => !!S || (typeof DAYEND !== 'undefined' && DAYEND.busy()) /* v4.58 결말 장면 동안에도 조작 · 테스트 이동을 막음 */, cine = () => !!(S && (S.st === 'ask' || S.st === 'cut' || S.st === 'out' || S.st === 'full' || S.st === 'in' || S.st === 'meet' || S.st === 'lib' || S.st === 'pan' || S.st === 'read' || S.st === 'say' || S.st === 'tp' || S.st === 'tpin' || S.st === 'lsay' || S.st === 'panel' || S.st === 'htitle' || (S.st === 'walk' && S.sc === 5 && S.boss && !S.boss.done && typeof ASHB !== 'undefined' && ASHB.entry && (!ASHB.on() || ASHB.entry())))); // v4.55 애쉬른 전투 진입(이름 문구 ~ 빛구슬이 다 켜질 때까지)도 컷신 화면: UI 숨김
  function goMap(n) { S.sc = n; S.st = 'in'; S.t = 0; S.greet = { id: -1, t0: -9 }; dayMusic(); if (n === 1) { S.x = 852; S.y = 1392; } else if (n === 3) { S.x = 376; S.y = 748; } else { S.x = 732; S.y = 1404; } }
  // ---------------------------------------------------------------- 진행
  // v3.92 걷는 동안에도 공격 · 스킬 · 회피를 쓸 수 있게: 게임의 주인공 갱신을 낮의 도시 맵 좌표로 잠깐 옮겨 돌린다 (막힌 자리는 맵 규칙으로 되돌림)
  function act(dt, M, cx, cy) { const P = G.player, A0 = { x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1 }, ob = G.obs, en = G.enemies, cam0 = { x: cam.x, y: cam.y }, bx = P.x, by = P.y;
    Object.assign(A, { x0: 0, y0: 0, x1: M.w, y1: M.h }); G.obs = []; G.enemies = S.sc === 5 && typeof ASHB !== 'undefined' ? ASHB.enemies() : []; /* v4.31 애쉬른 전투: 주인공의 공격이 애쉬른에게 닿게 */ cam.x = cx; cam.y = cy; P.x = S.x; P.y = S.y; const ox = P.x, oy = P.y;
    const lk = S.sc === 5 && typeof ASHB !== 'undefined' && !S.boss.done && (!ASHB.on() || ASHB.intro()); let kv = null, md = false, mr = false; const fc0 = P.face, an0 = P.ang; if (lk) { kv = Object.assign({}, keys); for (const k in keys) keys[k] = false; for (const k in pressed) pressed[k] = false; md = mouse.down; mr = mouse.rdown; mouse.down = false; mouse.rdown = false; } /* v4.48 애쉬른 전투 진입 컷신: 이름 문구가 뜨고 빛구슬이 다 켜질 때까지 움직임 · 공격 · 회피를 막음 */
    const np0 = G.parts.length, nf0 = G.fx.length; try { updatePlayer(dt); updateProj(dt); if (typeof updateMProj === 'function') updateMProj(dt); if (S.sc === 5 && typeof ASHB !== 'undefined') ASHB.update(dt); /* v4.31 애쉬른의 공격 · 피격 판정 (주인공 자리가 전투맵 좌표인 동안) */ } catch (e) { console.error(e); } if (lk) { Object.assign(keys, kv); mouse.down = md; mouse.rdown = mr; P.face = fc0; P.ang = an0; /* v4.55 컷신 동안에는 마우스로 좌우를 돌아보는 것도 막음 */ }
    for (let i = np0; i < G.parts.length; i++) G.parts[i].dc = 1; for (let i = nf0; i < G.fx.length; i++) G.fx[i].dc = 1; // 낮의 도시에서 생긴 것만 표시 (뒤의 제단 방 그리기가 만드는 불티는 빼고)
    if (!M.free(P.x, P.y)) { if (M.free(P.x, oy)) P.y = oy; else if (M.free(ox, P.y)) P.x = ox; else { P.x = ox; P.y = oy; } }
    S.x = P.x; S.y = P.y; P.x = bx; P.y = by; Object.assign(A, A0); G.obs = ob; G.enemies = en; cam.x = cam0.x; cam.y = cam0.y;
    for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vx *= 0.96; } G.parts = G.parts.filter(p => p.t > 0);
    for (const f of G.fx) { f.t -= dt; if (f.grow) f.r += f.grow * dt; if (f.kind === 'spark') { f.x += Math.cos(f.ang) * f.sp * dt; f.y += Math.sin(f.ang) * f.sp * dt; } } G.fx = G.fx.filter(f => f.t > 0); }
  const actReset = () => { const P = G.player; Object.assign(P, { state: 'idle', t: 0, moving: false }); G.proj = []; G.mproj = []; G.fx = []; G.parts = []; };
  const nearDoor = () => S.sc === 2 && S.st === 'walk' && Math.abs(S.x - 732) < 34 && S.y < 816 && S.y > 700; // v4.77 탑 문 앞
  const nearBook = () => S.sc === 3 && LIB && !S.read && Math.hypot(S.x - 376, (S.y - 610) * 1.7) < 60;
  function update(dt) { if (!S) return typeof DAYEND !== 'undefined' && DAYEND.busy() ? DAYEND.update(dt) : false; /* v4.58 결말 장면 */ const P = G.player, M = MAPS[S.sc] || MAPS[0]; S.t += dt; flashT = Math.max(0, flashT - dt); G.prompt = null; heartSound();
    if (S.st === 'ask') { if (take('f') || take('enter')) { S.st = 'out'; S.t = 0; S.to = 3; S.ox = 732; S.oy = 740; sfx('blip', 1.1); } else if (take('escape')) { S.st = 'walk'; S.t = 0; } for (const k in pressed) pressed[k] = false; return true; } // v4.77 F 들어가기 · ESC 닫기
    if (S.st === 'walk') { const [cx, cy] = dcCam();
      if (S.sc === 7 && S.hrPend && !S.hrSeen && (S.hrPend[1] - S.y > 80 || Math.hypot(S.x - S.hrPend[0], S.y - S.hrPend[1]) > 100)) { S.hrPend = null; S.hrSeen = true; S.st = 'htitle'; S.t = 0; for (const k in pressed) pressed[k] = false; actReset(); return true; } // v5.17 심장 방: 빛기둥에서 위로 몇 걸음 올라가면 지명 문구 · 한마디
      if (take('escape')) { for (const k in pressed) pressed[k] = false; actReset(); openPause(); return true; } // v4.04 걷는 동안 ESC로 일시 정지 (키를 전부 먹어 ESC가 안 먹히던 문제)
      if (nearBook() && take('f')) { for (const k in pressed) pressed[k] = false; actReset(); readBook(); return true; } // 서재: 떠 있는 책 읽기
      { const tc = nearCircle(TCIRC, 2), ub = nearUBook(), uc = nearCircle(UCIRC, 6); // v4.65 탑 맵 마법진 → 지하 실험실 · 실험실 마법진 → 탑 맵 · 기록 책 읽기
        if (tc >= 0 && take('f')) { for (const k in pressed) pressed[k] = false; tpGo(6, UCIRC[tc].slice()); return true; }
        if (ub >= 0 && take('f')) { for (const k in pressed) pressed[k] = false; readUnder(ub === 5 ? 'sole' : UCLS[ub]); return true; }
        if (uc >= 0 && take('f')) { for (const k in pressed) pressed[k] = false; tpGo(2, [TCIRC[uc][0], TCIRC[uc][1] + 4]); return true; }
        if (heartOK() && nearCircle([SEAL], 6) >= 0 && take('f')) { for (const k in pressed) pressed[k] = false; tpGo(7, [HCIRC[0], HCIRC[1] + 4]); return true; } // v4.78 봉인 마법진 → 엠브라즈의 심장 (처음부터 열려 있음)
        if (nearHeartSeal() && take('f')) { for (const k in pressed) pressed[k] = false; actReset(); S.st = 'lsay'; S.ls = { L: sealLines(), li: 0, gap: 0.25, act: 'jolt' }; /* v5.04 열기에 움찔 */ S.sealLook = time; sfx('awaken', 0.6); return true; } // v4.78 봉인 구 살펴보기
        if (nearCircle([HCIRC], 7) >= 0 && take('f')) { for (const k in pressed) pressed[k] = false; tpGo(6, [SEAL[0], SEAL[1] + 4]); return true; } } // 돌아가는 마법진 → 실험실
      if (nearDoor() && take('f')) { for (const k in pressed) pressed[k] = false; actReset(); S.st = 'ask'; S.t = 0; sfx('blip', 0.9); return true; } // v4.77 탑 문: F로 들어감 → 「최종 결전」 확인 창
      if (S.sc === 5 && typeof ASHB !== 'undefined') { // v4.31 애쉬른 전투: 이름 문구가 지나가면 시작 · 쓰러뜨리면 흰빛으로 덮인 뒤 다음으로 (전투 뒤 연출은 아직 없음)
        if (DEV && pressed.i === 'shift') { pressed.i = false; if (!ASHB.on()) ASHB.start(); else ASHB.devNext(); } // 테스트(Shift+I): 바로 전투 시작 · 전투 중에는 다음 단계로
        if (ASHB.talking && ASHB.talking() && take('f')) ASHB.advance(); // v4.53 되감기 전의 한마디: F로 넘김
        if (!ASHB.on() && !S.boss.done && S.t > 5.2) ASHB.start();
        if (ASHB.won() > 3.4) { S.boss.done = true; ASHB.stop(); actReset(); end(true); return true; } } // v4.58 쓰러뜨리면 결말 장면으로 (해가 뜬 시작 장소 · js/story/dayend.js)
      act(dt, M, cx, cy); if (!S) return true; for (const k in pressed) pressed[k] = false;
      if (S.sc === 6 && UND && underReact()) return true; // v4.65 분신에 다가가면 한마디
      if (S.sc === 0 && Math.abs(S.x - 384) < 30 && S.y < 96) { S.st = 'out'; S.t = 0; S.to = 1; S.ox = 384; S.oy = 40; actReset(); } // 열린 성문 안으로
      else if (S.sc === 1 && Math.abs(S.x - 852) < 30 && S.y < 150) { S.st = 'out'; S.t = 0; S.to = 2; actReset(); } // 광장 북문
      // 주민 인사: 가장 가까운 한 명만, 다가갈 때마다 처음처럼 · 몸이 겹치면 마나로 비친 모습이 흐트러짐
      if (S.sc === 1) { let best = -1, bd = 104; for (let i = 0; i < RES.length; i++) { const d = Math.hypot(RES[i][0] - S.x, (RES[i][1] - S.y) * 1.3); if (d < bd) { bd = d; best = i; } if (inE(S.x, S.y, RES[i][0], RES[i][1] - 4, 15, 10)) { const q = S.pass[i] || (S.pass[i] = { t0: time }); if (time - (q.t1 || -9) > 0.7) q.t0 = time; q.t1 = time; } } if (best !== S.greet.id) S.greet = { id: best, t0: S.t0 = time }; }
      return true; }
    if (S.st === 'meet' && DEV && pressed.i === 'shift' && meetReady()) { for (const k in pressed) pressed[k] = false; bossStart(); return true; } // v4.31 테스트(Shift+I): 대면을 건너뛰고 전투맵으로
    const next = take('f') || take(' ') || take('enter'); for (const k in pressed) pressed[k] = false;
    let my = 0;
    if (S.st === 'out') { my = -0.3; S.y -= 46 * dt; S.wash = Math.max(0, (S.t - 0.3) / 1.1); if (S.t > 1.5) { S.st = 'full'; S.t = 0; S.wash = 1.2; } }
    else if (S.st === 'full') { if (S.t > 0.45) { if (S.to === 3 && !LIB) { if (meetReady()) meetStart(); else { end(); return true; } } else goMap(S.to); } } // v3.92 탑 문 → 서재 (서재 그림이 없으면 대면으로)
    else if (S.st === 'meet') { if (meetUpdate(next)) return true; }
    else if (S.st === 'lib') { libUpdate(next, dt); }
    else if (S.st === 'tp') { S.ox = S.x; S.oy = S.y - 20; S.wash = Math.min(1.2, S.t / 0.45); if (S.t > 0.55) { S.sc = S.to; S.x = S.spawn[0]; S.y = S.spawn[1]; S.st = 'tpin'; S.t = 0; S.ox = S.x; S.oy = S.y - 20; S.greet = { id: -1, t0: -9 }; dayMusic(); } } // v4.65 순간이동: 흰빛으로 덮였다가
    else if (S.st === 'tpin') { S.ox = S.x; S.oy = S.y - 20; S.wash = Math.max(0, 1.2 - S.t / 0.5); if (S.t > 0.65) { S.wash = 0; S.st = 'walk'; if (S.sc === 7 && !S.hrSeen) S.hrPend = [S.x, S.y]; } } // v5.17 심장 방: 도착하자마자가 아니라 빛기둥에서 조금 걸어 나온 뒤 지명 문구 · 한마디
    else if (S.st === 'htitle') { if (S.t > HT.a1 + 0.5) { S.st = 'lsay'; S.ls = { L: HEART_LINES(HEART_LINES_OK(G.cls) ? G.cls : 'knight'), li: 0, gap: 0.2 }; } } // v4.78 「엠브라즈의 심장」 지명 문구 → 주인공 한마디 (압도 · 열기) // 걷히며 도착
    else if (S.st === 'panel') { pnlUpdate(next, dt); } // v4.65 마나 투영판
    else if (S.st === 'lsay') { const c = S.ls; if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) sfx('blip', 0.9); } else if (PACT.on()) { if (next) PACT.skip(); } else if (next) { c.li++; c.gap = 0.15; if (c.li >= c.L.length) S.st = 'walk'; } } // v4.65 분신 앞 한마디
    else if (S.st === 'pan') { if (S.t > PAN.up + PAN.hold + PAN.down + 0.2) { S.st = 'say'; S.t = 0; sfx('blip', 0.9); } }
    else if (S.st === 'say') { if (next && S.t > 0.3) S.st = 'walk'; } // v3.95 주인공 한마디 (F로 닫음) // 탑에 처음 들어서면 카메라가 탑 끝까지 올라갔다가 돌아옴
    else if (S.st === 'in') { const ty = M.h - (S.sc === 3 ? 136 : 154); if (S.y > ty) { S.y = Math.max(ty, S.y - 62 * dt); my = -0.4; } S.wash = Math.max(0, 1.15 - S.t / 1.3);
      if (S.t > 1.5) { S.wash = 0; if (S.sc === 1 && !S.seen) { S.st = 'cut'; S.t = 0; S.cut = { li: -1, gap: 0 }; S.seen = true; } else if (S.sc === 2 && !S.panSeen) { S.st = 'pan'; S.t = 0; S.panSeen = true; } else S.st = 'walk'; } }
    else if (S.st === 'cut') { const c = S.cut; // 첫 인사: 주민 「어서 오세요.」 → 주인공 대사 셋 (F로 넘김 · 첫 대사 뒤엔 말 없는 정적)
      if (c.li < 0) { if (S.t > 2.7) { c.li = 0; c.gap = 0; sfx('blip', 0.9); } }
      else if (c.gap > 0) { c.gap -= dt; if (c.gap <= 0) sfx('blip', 0.9); }
      else if (c.li === 0 && PACT.on()) { if (next) PACT.skip(); } // v5.04 첫 대사 앞 멈칫 중: F는 동작만 끝냄
      else if (next) { c.li++; if (c.li >= lines().length) { S.st = 'walk'; S.greet = { id: RES.length - 1, t0: -9 }; } else c.gap = c.li === 1 ? 1.0 : 0.15; } }
    P.moving = !!my; P.state = 'idle'; P.idleT = 0;
    return true; }
  // ---------------------------------------------------------------- 그리기 (화면 좌표)
  const PAN = { up: 2.6, hold: 2.6, down: 1.9 };
  const TOWER_TITLE = STR('town.daycity.top.12'), TOWER_SUB = STR('town.daycity.top.13'); // v3.94 탑 맵에 처음 들어서 탑을 올려다볼 때 띄우는 지명 문구
  const TOWER_SAY = { knight: STR('town.daycity.TOWER_SAY.knight'), ranger: STR('town.daycity.TOWER_SAY.ranger'), mage: STR('town.daycity.TOWER_SAY.mage'), priest: STR('town.daycity.TOWER_SAY.priest'), gunner: STR('town.daycity.TOWER_SAY.gunner') }; // v3.95 탑을 올려다본 뒤 주인공 한마디 (목적지 암시)
  // v4.77 탑 문 가림: 문 둘레(그림 652~812 × 600~784)에서 어두운 문 안쪽만 비운 벽 모양을 만들어 두고, 주인공을 그리기 전 화면을 그 모양대로 떠 두었다가 주인공 위에 다시 덮음
  const DOOR = { x: 652, y: 600, w: 160, h: 184 };
  function doorOccPrep(cx, cy, full) { const D = DOOR; if (!D.mask) { const im = IMG.tower; if (!im) return false; const mk = () => { const c = document.createElement('canvas'); c.width = D.w; c.height = D.h; return c; };
      const src = mk(), q = src.getContext('2d', { willReadFrequently: true }); q.drawImage(im, D.x, D.y, D.w, D.h, 0, 0, D.w, D.h); const id = q.getImageData(0, 0, D.w, D.h), dk = q.createImageData(D.w, D.h);
      for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) { const o = (y * D.w + x) * 4, a = id.data; if (a[o] + a[o + 1] + a[o + 2] < 90 && D.y + y >= 700) { dk.data[o] = a[o]; dk.data[o + 1] = a[o + 1]; dk.data[o + 2] = a[o + 2]; dk.data[o + 3] = 255; a[o + 3] = 0; } }
      q.putImageData(id, 0, 0); D.mask = src; D.top = mk(); D.top.getContext('2d').drawImage(src, 0, 0, D.w, 110, 0, 0, D.w, 110); const dc = mk(); dc.getContext('2d').putImageData(dk, 0, 0); D.dark = dc; D.c = mk(); D.g = D.c.getContext('2d'); }
    const g = D.g; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, D.w, D.h); g.drawImage(ctx.canvas, D.x - cx, D.y - cy, D.w, D.h, 0, 0, D.w, D.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(full ? D.mask : D.top, 0, 0); g.globalCompositeOperation = 'source-over'; return true; }
  function doorOccDraw(cx, cy) { const D = DOOR; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (S.st === 'out') { ctx.globalAlpha = Math.round(clampV((S.t - 0.15) / 0.75, 0, 0.9) * 6) / 6; ctx.drawImage(D.dark, D.x - cx, D.y - cy); } ctx.globalAlpha = 1; ctx.drawImage(D.c, D.x - cx, D.y - cy); ctx.restore(); }
  // v4.77 「최종 결전」 확인 창 (F 들어가기 · ESC 닫기)
  function askDraw() { const a = Math.min(1, S.t / 0.15); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(6,5,10,0.6)'; ctx.fillRect(0, 0, VW, VH);
    const w = 300, h = 124, x0 = (VW - w) / 2 & ~1, y0 = ((VH - h) / 2 - 10) & ~1; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4); ctx.fillStyle = '#7a4a12'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#16131c'; ctx.fillRect(x0 + 2, y0 + 2, w - 4, h - 4); ctx.fillStyle = '#f2d78c'; ctx.fillRect(x0 + 6, y0 + 34, w - 12, 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 16px Galmuri11, sans-serif'; ctx.fillStyle = '#000'; ctx.fillText(STR('town.daycity.tower.ask.0'), VW / 2 + 1, y0 + 19); ctx.fillStyle = '#f2d78c'; ctx.fillText(STR('town.daycity.tower.ask.0'), VW / 2, y0 + 18);
    ctx.font = '10px Galmuri9, sans-serif'; ctx.fillStyle = '#efe6d2'; ctx.fillText(STR('town.daycity.tower.ask.1'), VW / 2, y0 + 54); ctx.fillText(STR('town.daycity.tower.ask.2'), VW / 2, y0 + 70);
    const key = (k, label, cxk) => { ctx.font = '10px Galmuri11, sans-serif'; const kw = Math.ceil(ctx.measureText(k).width) + 8, lw = Math.ceil(ctx.measureText(label).width), tw = kw + 6 + lw, kx = (cxk - tw / 2) & ~1, ky = y0 + h - 26; ctx.fillStyle = '#f2d78c'; ctx.fillRect(kx, ky, kw, 14); ctx.fillStyle = '#0b0a0e'; ctx.textAlign = 'center'; ctx.fillText(k, kx + kw / 2, ky + 7); ctx.fillStyle = '#efe6d2'; ctx.textAlign = 'left'; ctx.fillText(label, kx + kw + 6, ky + 7); };
    key('F', STR('town.daycity.tower.ask.3'), VW / 2 - 60); key('ESC', STR('town.daycity.tower.ask.4'), VW / 2 + 60); ctx.restore(); }
  function towerTitle(t) { const a0 = PAN.up - 0.3, a1 = PAN.up + PAN.hold + 0.3; if (t < a0 || t > a1) return; const a = Math.min(clampV((t - a0) / 0.3, 0, 1), clampV((a1 - t) / 0.4, 0, 1));
    const out = (s, x, y, col, o, sh) => { ctx.fillStyle = '#000'; for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o, o], [-o, o], [o, -o], [-o, -o]]) ctx.fillText(s, x + dx, y + dy); if (sh) { ctx.fillText(s, x + 2, y + 4); ctx.fillText(s, x, y + 6); ctx.fillStyle = sh; ctx.fillText(s, x, y + 4); } ctx.fillStyle = col; ctx.fillText(s, x, y); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.ceil(a * 3) / 3; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 24px Galmuri11'; try { ctx.letterSpacing = '3px'; } catch (e) {} out(TOWER_TITLE, VW / 2 + 2, 206, '#f2d78c', 2, '#7a4a12'); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.font = '10px Galmuri9'; out(TOWER_SUB, VW / 2, 228, '#efe6d2', 1); ctx.restore(); }
  /* v3.96 이름을 바꿈: 지역 함수 cam이 게임 카메라(cam)를 가려 낮의 도시에서 조준 방향이 어긋나던 문제 */ function dcCam() { const M = MAPS[S.sc]; const hx = snap2(S.x + (window.PCAM ? PCAM.at(S.x, S.y, 1 / 60, 'dc') : 0)), hy = snap2(S.y); /* v5.17 멈칫 때 카메라 제자리 */ let cx = M.w < VW ? -((VW - M.w) >> 1) & ~1 : clampV(hx - VW / 2, 0, (M.w - VW) & ~1), cy = clampV(hy - 30 - VH / 2, 0, (M.h - VH) & ~1); // v3.93 주인공과 카메라를 같은 2px 칸으로 맞춰 움직임 (따로 반올림해 걸을 때 주인공이 떨려 보이던 문제)
    if (S.st === 'pan') { const t = S.t, e = u => u * u * (3 - 2 * u), k = t < PAN.up ? e(t / PAN.up) : t < PAN.up + PAN.hold ? 1 : 1 - e(Math.min(1, (t - PAN.up - PAN.hold) / PAN.down)); cy = Math.round(cy * (1 - k)) & ~1; } // v3.92 탑에 처음 들어서면 탑 끝까지 올려다봄
    return [cx, cy]; }
  function ovBegin() { if (!OV) { OVC = document.createElement('canvas'); OVC.width = VW; OVC.height = VH; OV = OVC.getContext('2d').createImageData(VW, VH); } OV.data.fill(0); }
  function ovPx(x, y, r, g, b, a) { if (x < 0 || y < 0 || x >= VW - 1 || y >= VH - 1) return; const D = OV.data; for (let j = 0; j < 2; j++) { const o = ((y + j) * VW + x) * 4; D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = a; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; D[o + 7] = a; } }
  function ovEnd() { OVC.getContext('2d').putImageData(OV, 0, 0); ctx.drawImage(OVC, 0, 0); }
  function heroDraw(cx, cy) { const P = G.player, ox = P.x, oy = P.y; P.x = snap2(S.x); P.y = snap2(S.y); // 주인공 · 공격 이펙트 · 투사체 · 입자를 맵 좌표 그대로 (화면은 cx, cy만큼 밀어서)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, -cx, -cy); ctx.imageSmoothingEnabled = false;
    window.__dcHero = true; // v4.54 네로의 회피 잔상은 이 그리기에서만 기록 · 표시
    try { drawWproj(); for (const f of G.fx) if (f.dc) drawFx(f); for (const pr of G.proj) drawProj(pr); for (const pr of G.mproj) drawMProj(pr); drawPlayer(); for (const q of G.parts) { if (!q.dc) continue; ctx.globalAlpha = Math.min(1, q.t * 3); ctx.fillStyle = q.c; ctx.fillRect(snap2(q.x), snap2(q.y), 2, 2); } ctx.globalAlpha = 1; } catch (e) { console.error(e); }
    window.__dcHero = false; ctx.restore(); P.x = ox; P.y = oy; }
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
    if (S.st === 'lib' && c.on < 0 && c.gap <= 0) { const Ls = libSay(); if (c.li < Ls.length && (c.li || PACT.gate(c, 'hush'))) { /* v5.08 기록을 읽은 뒤 침묵 「…」 */ paintBubble(Ls[c.li], hsx, hsy - 52, 0); bubbleKey(Ls[c.li], c.li < Ls.length - 1 ? STR('town.daycity.libScreen.1') : STR('town.daycity.libScreen.2'), hsx, hsy - 66); } }
    else if (S.st === 'lib' && hs > 0.9 && hs < 1.95) paintBubble('…!', hsx, hsy - 52, 0);
    if (S.st === 'walk' && nearBook()) keyHint(STR('town.daycity.libScreen.3'), hsx, hsy + 8); }
  function keyHint(label, x, y) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '10px Galmuri11, sans-serif'; ctx.textBaseline = 'middle'; const w = Math.ceil(ctx.measureText(label).width) + 24, x0 = (x - w / 2) & ~1, y0 = y & ~1;
    ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x0, y0, w, 16); ctx.fillStyle = '#f2d78c'; ctx.fillRect(x0 + 3, y0 + 3, 10, 10); ctx.fillStyle = '#0b0a0e'; ctx.textAlign = 'center'; ctx.fillText('F', x0 + 8, y0 + 8); ctx.fillStyle = '#efe6d2'; ctx.textAlign = 'left'; ctx.fillText(label, x0 + 17, y0 + 8); ctx.restore(); }
  function screen() { if (!S) { if (typeof DAYEND !== 'undefined') DAYEND.screen(); /* v4.58 결말 장면 */ return; } if (S.st === 'meet') { meetScreen(); return; } if (S.sc === 5) { bossScreen(); return; } const M = MAPS[S.sc], [cx, cy] = dcCam(), t = time, P = G.player;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    if (S.sc === 3) { if (LIB) libScreen(cx, cy, t); }
    else if (S.sc === 6) { if (UND) underScreen(cx, cy, t); } // v4.65 지하 실험실
    else if (S.sc === 7) { heartScreen(cx, cy, t); } // v4.78 엠브라즈의 심장
    else { const im = IMG[M.k]; ctx.drawImage(im, cx, cy, VW, VH, 0, 0, VW, VH);
    if (S.sc === 2 && UND) for (const c of TCIRC) telePad(c[0], c[1], cx, cy); // v4.65 저수지 사이 길의 순간이동 마법진 둘 · v4.79 전투방과 같은 마법진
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
    if (S.sc === 2 && UND) for (const [qx, qy] of TCIRC) for (let n = 0; n < 8; n++) { const ph = (t * (0.35 + (n % 3) * 0.08) + n * 0.19) % 1; if (ph > 0.9 || ((Math.floor(t * 5) + n) % 5) === 0) continue; ovPx(((qx + Math.sin(n * 2.4) * 22 + Math.sin(ph * 6 + n) * 3) & ~1) - cx, ((qy - ph * 60) & ~1) - cy, n % 3 ? 154 : 214, n % 3 ? 184 : 228, 255, 255); } // v4.65 마법진 위로 오르는 마나 알갱이
    for (let n = 0; n < 30; n++) { const ph = (t * 0.04 + n * 0.137) % 1, x = (20 + (n * 211) % 730 + Math.sin(ph * 12 + n) * 10) | 0, y = (((n * 397) % 600) + 120 - ph * 300) | 0; if ((Math.floor(t * 3) + n) % 4) ovPx(x & ~1, y & ~1, 255, 244, 200, 255); } // 떠도는 빛 알갱이
    ovEnd();
    const occ = S.sc === 2 && (S.st === 'out' || S.st === 'walk' || S.st === 'ask') && Math.abs(S.x - 732) < 48 && S.y < 814 && doorOccPrep(cx, cy, S.st === 'out' && S.y < 786); // v4.77 문 앞에 서면 문 위 벽이 긴 무기를 가리고, 문턱을 넘으면 문 둘레 벽 전체가 주인공(무기 포함)을 가림 · 문 안 어둠에 잠김 // v4.77 문턱을 넘으면 문 둘레 벽이 주인공(무기 포함)을 가림 · 문 안 어둠에 잠김
    if (!(S.st === 'full' || (S.st === 'out' && S.t > 1.0))) { heroDraw(cx, cy); crownAt(snap2(S.x) - cx, snap2(S.y) - cy, P.face, 0);
      if (occ) doorOccDraw(cx, cy);
      if (S.sc === 2 && UND) for (const c of TCIRC) bluePillar(c[0], c[1], cx, cy); // v4.79 탑 맵 마법진 빛기둥
      if (S.sc === 1 && IMG.res) for (let i = 0; i < RES.length; i++) { const r = RES[i], x0 = r[0] - 24, y0 = r[1] - 62; if (x0 > cx + VW || x0 + 48 < cx || y0 > cy + VH || y0 + 70 < cy) continue; // v3.93 주민(마나로 비친 모습)은 주인공보다 위에 — 지나가는 중이면 줄마다 어긋나게
        const q = S.pass[i], k = q && time - q.t1 < 0.7 ? 1 - (time - q.t1) / 0.7 : 0;
        if (!k) ctx.drawImage(IMG.res, x0, y0, 48, 70, x0 - cx, y0 - cy, 48, 70);
        else for (let y = 0; y < 70; y += 2) { const sh = Math.round(Math.sin(y * 0.7 + time * 31) * 3 * k) * 2; if (dq(y >> 1, Math.floor(time * 20)) < k * 0.3) continue; ctx.drawImage(IMG.res, x0, y0 + y, 48, 2, x0 - cx + sh, y0 + y - cy, 48, 2); } }
      if ((S.sc === 1 || S.sc === 2) && S.y > M.h - 280 && (S.x < 160 || S.x > M.w - 160)) { const L = S.x < M.w / 2; ctx.save(); ctx.beginPath(); // v3.92 아래 두 모서리의 비스듬한 성벽은 주인공보다 앞에 있어 주인공을 가림 (v3.94 탑 맵도)
        const P0 = CORNER_FRONT.map(([x, y]) => [(L ? -x : M.w + x) - cx, M.h + y - cy]); ctx.moveTo(P0[0][0], P0[0][1]); for (const q of P0.slice(1)) ctx.lineTo(q[0], q[1]); ctx.closePath(); ctx.clip(); ctx.drawImage(im, cx, cy, VW, VH, 0, 0, VW, VH); ctx.restore(); }
      if (S.sc === 2 && S.st === 'walk' && nearCircle(TCIRC, 2) >= 0) keyHint(STR('town.daycity.under.down'), Math.round(S.x) - cx, Math.round(S.y) - cy + 8);
      else if (nearDoor()) keyHint(STR('town.daycity.tower.enter'), Math.round(S.x) - cx, Math.round(S.y) - cy + 8); } } // v3.91 머리 위 왕관 · v4.65 마법진 안내
    if (S.wash > 0) { const R = S.wash * 900, hx = S.st === 'in' ? Math.round(S.x) - cx : S.ox - cx, hy = S.st === 'in' ? Math.round(S.y) - 20 - cy : S.oy - cy; // 눈부신 빛: 디더로 번지고 걷힌다
      if (R - Math.hypot(Math.max(hx, VW - hx), Math.max(hy, VH - hy)) > 260) { ctx.fillStyle = '#fff8de'; ctx.fillRect(0, 0, VW, VH); }
      else { ovBegin(); for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) { const k = (R - Math.hypot(x - hx, y - hy)) / 260; if (k > 0 && dq(x >> 1, y >> 1) < k) ovPx(x, y, 255, 248, 222, 255); } ovEnd(); } }
    if (S.st === 'pan') towerTitle(S.t);
    if (S.st === 'ask') askDraw();
    if (S.st === 'say') { const sx = snap2(S.x) - cx, sy = snap2(S.y) - cy, ln = TOWER_SAY[G.cls] || TOWER_SAY.knight; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); paintBubble(ln, sx, sy - 52, 0); bubbleKey(ln, STR('town.daycity.screen.1'), sx, sy - 66); ctx.restore(); }
    if (S.sc === 3 && S.lc && S.lc.on >= 0 && S.t - S.lc.on > 4.6) { const n = Math.min(16, Math.floor((S.t - S.lc.on - 4.6) / 0.6 * 17)); ctx.fillStyle = '#fff8de'; if (n >= 16) ctx.fillRect(0, 0, VW, VH); else for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) if (dq(x >> 1, y >> 1) < n / 16) ctx.fillRect(x, y, 2, 2); } // 흰빛 → 대면
    // 말주머니
    const hsx = Math.round(S.x) - cx, hsy = Math.round(S.y) - cy;
    if (S.st === 'cut') { const c = S.cut, R0 = RES[RES.length - 1];
      if (c.li < 0) { if (S.t > 0.2 && S.t < 2.5) paintBubble(GREET, R0[0] - cx, R0[1] - 36 - cy, 0); }
      else if (c.gap <= 0 && c.li < lines().length && (c.li !== 0 || PACT.gate(c, 'back', { onEnd: dx => { S.x += dx; } }))) { const s = lines()[c.li]; paintBubble(s, hsx, hsy - 34, 0); /* v5.04 주민 인사 뒤 반 걸음 물러난 다음 첫 대사 */ bubbleKey(s, c.li < lines().length - 1 ? STR('town.daycity.screen.2') : STR('town.daycity.screen.3'), hsx, hsy - 48); } }
    else if (S.sc === 1 && S.st === 'walk' && S.greet.id >= 0 && time - S.greet.t0 < 2.8) { const r = RES[S.greet.id]; paintBubble(GREET, r[0] - cx, r[1] - 36 - cy, 0); }
    ctx.restore(); }
  // 테스트: 정화 연출 없이 바로 (n: 0 성문 앞 · 1 광장 · 2 탑 · 3 서재 · 4 대면)
  function debug(n) { preload(); gateImg(); const go = () => { if (!ready() || (n === 3 && !LIB) || ((n === 6 || n === 7) && !UND) || (n === 7 && !(typeof HEARTRM !== 'undefined' && HEARTRM.ready())) || ((n === 4 || n === 5) && !meetReady())) { setTimeout(go, 120); return; } start({ sc: n }); }; go(); } // n: 3 = 탑 내부 서재 · 4 = 애쉬른과의 대면 · 5 = 애쉬른 전투맵 (v3.92) · 6 = 지하 실험실 · 7 = 엠브라즈의 심장 (v4.78)
  const pending = () => loading && !failed && !ready(); // v3.88 그림을 받는 중 (받을 때까지 감상 대사 끝에서 기다림)
  const drop = () => { S = null; if (typeof ASHB !== 'undefined') ASHB.stop(); }; // v4.04 걷는 중 ESC → 원정 포기: 낮의 도시 상태를 버림 (다음 원정이 낮의 도시에서 시작되지 않게)
  // v5.03 우상단 장소 패널: 낮의 도시에서는 지금 있는 곳 이름 (애쉬른 대면 · 전투는 비움)
  const PLACE_K = { 0: 'town.daycity.place.gate', 1: 'town.daycity.place.plaza', 2: 'town.daycity.top.12', 3: 'town.daycity.place.study', 6: 'town.daycity.place.lab', 7: 'town.daycity.heart.title' };
  const place = () => S ? [PLACE_K[S.sc] ? STR(PLACE_K[S.sc]) : '', STR('town.altar.top.1')] : null;
  return { preload, ready, pending, start, end, drop, on, cine, update, screen, debug, place, crownAt, crownXY: (sx, sy, face) => { const o = CROWN_AT[G.cls] || CROWN_AT.knight; return [(Math.round(sx + o[0] * (face < 0 ? -1 : 1)) - 13) & ~1, (Math.round(sy + o[1]) - 14) & ~1]; }, state: () => S };
})();

