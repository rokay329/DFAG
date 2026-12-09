'use strict';
// 던리스: 잿빛 왕관 원정대 · js/monsters/boss_grogi.js — v4.26 코드 재분류 (옛 misc_fx.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
// 잿빛 왕관 원정대 — 81_grogi.js : v3.84 보스 그로기 모션 (시안: _시안/보스_그로기_모션_시안01)
// 공통 흐름: 무너짐 0.4초 → 늘어짐(숨 쉴 때 한 칸 들썩) → 회복 0.6초 (몸을 털며 일어나 「곧 움직인다」는 전조)
// · 발도르: 무릎 꿇듯 가라앉아 대검을 앞 바닥에 꽂고 기댐 → 칼을 뽑아 세우며 일어섬 (눈빛)
// · 크루가쉬: 앞으로 무너져 도끼를 바닥에 박고 헉헉(입김) → 머리를 털고 도끼를 들어 올림
// · 점액왕 · 잿빛 왕은 그리기 함수 안(04_monsters · 08_enemies)에서 GRG.ph로 · 교주 지침은 75_cultboss
const GRG = (() => {
  const ez = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
  const R2 = v => Math.round(v / 2) * 2;
  function ph(e) { // el 지난 시간 · fall 무너짐(0→1) · rec 회복(0→1) · hold 늘어진 정도 · br 숨(0/1)
    if (!e || !(e.grogiT > 0)) { if (e) e._gD = 0; return null; }
    if (!e._gD || e.grogiT > e._gD + 0.01) e._gD = e.grogiT;
    const el = e._gD - e.grogiT, fall = ez(el / 0.4), rec = e.grogiT < 0.6 ? ez(1 - e.grogiT / 0.6) : 0, hold = fall * (1 - rec);
    return { el, fall, rec, hold, br: hold > 0.9 && Math.floor((el - 0.4) / 0.7) % 2 === 1, shake: rec > 0 && rec < 0.65 ? (Math.floor(time * 16) % 2 ? 2 : -2) : 0 };
  }
  const isBaldor = e => e && e.type === 'boss' && !e.kind && !e.orc;
  const isKrug = e => e && e.type === 'boss' && e.orc === 'krugash';
  // ---- 자세
  { const o = bdPose; bdPose = function (e) { const g = isBaldor(e) && ph(e); if (!g) return o.apply(this, arguments);
      if (e._bpT === time && e._bp) return e._bp; const f = e.face, h = g.hold;
      const P = { dy: R2(8 * h) - (g.br ? 2 : 0), ux: R2(2 * h) * f + g.shake, hx: 0, hdy: 0, mx: g.br ? 2 * f : 0, lL: 0, lR: 0, eye: g.rec > 0.35 && Math.floor(time * 10) % 2 === 0 };
      e._bpT = time; return (e._bp = P); }; }
  { const o = kgPose; kgPose = function (e) { const g = isKrug(e) && ph(e); if (!g) return o.apply(this, arguments);
      if (e._kpT === time && e._kp) return e._kp; const f = e.face, h = g.hold;
      const P = { dy: R2(8 * h) - (g.br ? 2 : 0), ux: R2(4 * h) * f + g.shake, hx: 0, hdy: 0, mx: 0, lL: 0, lR: 0 };
      e._kpT = time; return (e._kp = P); }; }
  // ---- 그리기: 가라앉은 만큼 발밑 아래를 잘라 무릎 꿇은 높이로 · 회복 때 무기를 다시 세움
  // ---- 그리기: 가라앉은 만큼 발밑 아래를 잘라 무릎 꿇은 높이로 · 무기는 앞 바닥에 꽂힌 채(끝은 땅속) → 회복 때 뽑아 손으로
  const D2R = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k;
  { const o = drawEnemyBody; drawEnemyBody = function (e) {
      const bd = isBaldor(e), kg = isKrug(e), g = (bd || kg) && !e.dead && ph(e); if (!g) return o.apply(this, arguments);
      const f = e.face, cut = Math.round(e.y + (bd ? 3 : 2)) & ~1, BL = bd ? BOSS_SWORD : KRUG_AXE, L = BL.reach, h = g.hold;
      // 꽂힌 자리(땅) · 꽂힌 각도 → 회복: 손 자리 · 평소 각도
      const gx = e.x + f * (bd ? 24 : 36), dn = (f > 0 ? (bd ? 84 : 78) : (bd ? 96 : 102)) * D2R, bury = L * (bd ? 0.3 : 0.22);
      const px0 = gx - Math.cos(dn) * (L - bury), py0 = e.y + 2 - Math.sin(dn) * (L - bury);
      const hx1 = bd ? e.x + f * (NM_HAND + 4) : e.x + f * (NM_HAND + 2), hy1 = bd ? e.y - 14 : e.y - 11, up = (f > 0 ? (bd ? -70 : -72) : (bd ? 250 : 252)) * D2R;
      const k = ez((g.rec - 0.15) / 0.85), wfall = 1 - g.fall; // 무너질 때: 손에서 앞으로 기울어 꽂힘
      let wx = lerp(px0, hx1, k), wy = lerp(py0, hy1, k), wa = lerp(dn, up, k);
      if (wfall > 0) { wx = lerp(px0, hx1, wfall); wy = lerp(py0, hy1, wfall); wa = lerp(dn, up, wfall); }
      if (g.rec > 0 && g.rec < 0.35) wy -= 2; // 뽑기 직전 들썩
      drawShadow(e.x, e.y + (bd ? 2 : 1), bd ? 24 : 14); const ds = drawShadow, db = drawBlade; drawShadow = () => {}; drawBlade = function (b) { if (b === BL) return; return db.apply(this, arguments); };
      ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + cut); ctx.clip();
      try { o.apply(this, arguments); db(BL, wx, wy, wa, 1, e.flash > 0); } finally { ctx.restore(); drawShadow = ds; drawBlade = db; }
      const P = G.parts;
      if (h > 0.95 && Math.random() < 0.05) P.push({ x: gx + rand(-4, 4), y: e.y + 2, vx: rand(-10, 10), vy: -rand(10, 30), t: 0.3, c: '#5a4a3a', g: 200, floor: e.y + 3 }); // 꽂힌 자리 흙 부스러기
      if (g.br !== e._gBr) { e._gBr = g.br; if (g.br) { const hy = e.y - (e.tall || 60) * (bd ? 0.72 : 0.62) + R2(8 * h); for (let i = 0; i < (kg ? 5 : 3); i++) P.push({ x: e.x + f * (bd ? 8 : 12) + rand(-2, 2), y: hy + rand(-2, 2), vx: f * rand(12, 30), vy: rand(-10, 2), t: rand(0.4, 0.7), c: kg ? '#d8d4cc' : '#8a7aa8', g: -10 }); } } // 헉헉 입김 (발도르는 보라 연기)
      if (g.rec > 0.15 && !e._gUp) { e._gUp = true; dust(gx, e.y + 2, 10); sfx('slam', 1.4); } if (g.rec === 0) e._gUp = false; // 무기를 뽑음
    }; }
  return { ph, R2 };
})();

;
