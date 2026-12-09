'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/lighting.js — v4.26 코드 재분류 (옛 frame.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 잿빛 왕관 원정대 — 15_lighting_title.js : 조명(GL·캔버스), 타이틀 화면 도트 그림
  // v3.19 해가 뜨지 않는 세계: 시작 장소는 밤 — 조금 더 어둡고 푸른 어둠, 등불 · 촛불 · 창 달빛이 광원 (window.NIGHT = false면 예전)
  const HOME_NIGHT = { dark: 0.5, dk: [6, 8, 24] };

  const homeNight = () => window.NIGHT !== false && !!(G && G.dun && G.dun.home);

  const darkA = () => homeNight() ? ((typeof RUIN !== 'undefined' && RUIN.ambA && RUIN.ambA()) || HOME_NIGHT.dark) : (typeof RUIN !== 'undefined' && RUIN.darkA && RUIN.darkA()) || STG().dark;
 // v3.20 갱도는 더 어둡게
  const MOON = window.__MOON = { x: 0.1, y: -0.45, r: 1.1, a: 0.45, c: '150,170,235', ca: 0.14, shafts: false, per: 150, bw: 34, sc: [70, 86, 130], sa: 0.22 };

  let MOON_CV = null;

  function moonShafts() { // 방마다 한 번 그려 둔 달빛 띠(세계 좌표, 2px 칸 디더)를 더해 그림
    const key = (G.dun && G.dun.cur) || 0;
    if (!MOON_CV || MOON_CV.key !== key) { const cw = W >> 1, ch = H >> 1, [c, g] = mkCanvas(cw, ch), im = g.createImageData(cw, ch), d = im.data, B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const sv = y - x * 0.55, ph = ((sv % MOON.per) + MOON.per) % MOON.per, w = MOON.bw, e = ph < w ? Math.sin(Math.PI * ph / w) : 0; if (!e) continue;
        const k = e * (1 - Math.min(1, y / ch) * 0.5); if (k * 0.9 < (B4[y & 3][x & 3] + 0.5) / 16) continue; const i = (y * cw + x) * 4; d[i] = MOON.sc[0]; d[i + 1] = MOON.sc[1]; d[i + 2] = MOON.sc[2]; d[i + 3] = 255; }
      g.putImageData(im, 0, 0); MOON_CV = { key, c }; }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = MOON.sa; ctx.drawImage(MOON_CV.c, 0, 0, W, H); ctx.restore(); }

  const moonOn = () => window.MOON !== false && !!G && (G.stage === 1 || G.stage === 3) && !(G.dun && (G.dun.home || G.dun.forge)) && !(typeof DEN !== 'undefined' && DEN.on && DEN.on()) && !(typeof RUIN !== 'undefined' && RUIN.on());


  // ================================================================ v1.78 조명 GL: 빛 지도를 GPU에서 계산하고 4×4 바이어 디더로 단계를 나눔
  // 2px 칸(384×216) 기준, 디더 무늬는 월드 좌표에 고정(카메라가 움직여도 점이 기어다니지 않음). 어둠 5단계 · 빛 색 12씩 단계.
  // 한 장의 GL 캔버스 왼쪽 절반 = 어둠(미리 곱한 알파), 오른쪽 절반 = 더할 빛 색. WebGL이 없거나 끊기면 예전 방식(v1.17)으로.
  const LGL = (() => {
    const W2 = VW / 2, H2 = VH / 2, MAXL = 64;
    try {
      const c = document.createElement('canvas'); c.width = W2 * 2; c.height = H2;
      const gl = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, alpha: true, depth: false, stencil: false });
      if (!gl || gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) < MAXL * 2 + 8) return null;
      const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
      const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec4 L[${MAXL}]; uniform vec4 C[${MAXL}]; uniform int n; uniform vec2 cam; uniform vec3 dk; uniform float A0; uniform float N;
float b2(vec2 v) { return 2.0 * v.x + 3.0 * v.y - 4.0 * v.x * v.y; }
void main() {
  vec2 fc = floor(gl_FragCoord.xy);
  float hf = step(${W2}.0, fc.x); float x = fc.x - hf * ${W2}.0; float y = ${H2 - 1}.0 - fc.y;
  vec2 w = cam + (vec2(x, y) + 0.5) * 2.0;
  vec2 cell = vec2(x, y) + cam * 0.5;
  float t = (4.0 * b2(mod(cell, 2.0)) + b2(mod(floor(cell * 0.5), 2.0)) + 0.5) / 16.0;
  if (hf < 0.5) {
    float a = A0;
    for (int i = 0; i < ${MAXL}; i++) { if (i >= n) break; vec4 l = L[i]; float d = distance(w, l.xy); if (d < l.z) { float q = d / l.z; float f = q < 0.55 ? 1.0 - q / 0.55 * 0.45 : 0.55 * (1.0 - (q - 0.55) / 0.45); a *= 1.0 - l.w * f; } }
    float lv = A0 > 0.0 ? min(N, floor(a / A0 * N + t)) / N * A0 : 0.0;
    gl_FragColor = vec4(dk * lv, lv);
  } else {
    vec3 col = vec3(0.0);
    for (int i = 0; i < ${MAXL}; i++) { if (i >= n) break; vec4 cc = C[i]; if (cc.w <= 0.0) continue; vec4 l = L[i]; float rc = l.z * 0.8; float d = distance(w, l.xy); if (d < rc) col += cc.rgb * cc.w * (1.0 - d / rc); }
    col = min(floor(col * 255.0 / 12.0 + t) * 12.0 / 255.0, vec3(1.0));
    gl_FragColor = vec4(col, 1.0);
  }
}`;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
      const U = {}; for (const k of ['L', 'C', 'n', 'cam', 'dk', 'A0', 'N']) U[k] = gl.getUniformLocation(pr, k);
      gl.viewport(0, 0, W2 * 2, H2); gl.disable(gl.BLEND);
      const st = { c, gl, U, W2, H2, MAXL, Lb: new Float32Array(MAXL * 4), Cb: new Float32Array(MAXL * 4), off: false };
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); st.off = true; });
      return st;
    } catch (err) { console.warn('조명 GL 사용 안 함:', err); return null; }
  })();

  const LGL_DK = { 1: [14, 10, 30], 3: [20, 6, 4], 4: [12, 10, 8] };

  const dkCol = () => homeNight() ? ((typeof RUIN !== 'undefined' && RUIN.ambDk && RUIN.ambDk()) || HOME_NIGHT.dk) : (typeof RUIN !== 'undefined' && RUIN.dark && RUIN.dark()) || LGL_DK[G.stage] || [4, 3, 10];
 // v3.20 갱도는 거의 검은 어둠
  function renderLightingGL(vis) {
    const S = LGL, gl = S.gl, n = Math.min(S.MAXL, vis.length);
    if (vis.length > S.MAXL) vis = vis.slice().sort((a, b) => b.r * b.a - a.r * a.a); // 넘치면 크고 센 빛부터
    let anyC = false;
    for (let i = 0; i < n; i++) { const l = vis[i], j = i * 4; S.Lb[j] = l.x; S.Lb[j + 1] = l.y; S.Lb[j + 2] = l.r; S.Lb[j + 3] = l.a;
      if (l.c) { anyC = true; const p = l.cRGB || (l.cRGB = l.c.split(',').map(v => +v / 255)); S.Cb[j] = p[0]; S.Cb[j + 1] = p[1]; S.Cb[j + 2] = p[2]; S.Cb[j + 3] = l.ca; } else S.Cb[j + 3] = 0; }
    const dk = dkCol();
    gl.uniform4fv(S.U.L, S.Lb); gl.uniform4fv(S.U.C, S.Cb); gl.uniform1i(S.U.n, n); gl.uniform2f(S.U.cam, CAMX, CAMY);
    gl.uniform3f(S.U.dk, dk[0] / 255, dk[1] / 255, dk[2] / 255); gl.uniform1f(S.U.A0, darkA()); gl.uniform1f(S.U.N, 5);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(S.c, 0, 0, S.W2, S.H2, CAMX, CAMY, VW, VH);
    if (anyC) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(S.c, S.W2, 0, S.W2, S.H2, CAMX, CAMY, VW, VH); ctx.restore(); }
  }

  // 조명: 어둠을 깔고 광원 자리만 지운 뒤, 따뜻한 빛을 더한다
  // v3.00 빛 자르기: l.clip = [x0, y0, x1, y1] (월드 좌표) 안에만 빛을 낸다 — 벽에 박힌 구슬 빛을 벽 안쪽 바닥에만 (벽에 잘린 반원)
  function clipL(g, l, f) { if (!l.clip) { f(); return; } g.save(); g.beginPath(); g.rect(l.clip[0], l.clip[1], l.clip[2] - l.clip[0], l.clip[3] - l.clip[1]); g.clip(); f(); g.restore(); }

  function renderLighting() {
    const P = G.player, lights = [];
    lights.push({ x: P.x, y: P.y - 8, r: 105, a: 0.95 });
    if (STG().torches) TORCHES.forEach((t, i) => { const lv = G.stage === 2 && !G.dun.forge ? [1, 2, 1, 0, 1, 2, 2, 1][Math.floor(time * 8 + i * 3) % 8] : -1; lights.push(lv < 0 ? { x: t.x, y: t.y + 20, r: 85 + Math.sin(time * 9 + t.x) * 3, a: 0.85, c: '255,150,60', ca: 0.12 } : { x: t.x, y: t.y + 20, r: 78 + lv * 8, a: 0.85, c: '255,150,60', ca: 0.09 + lv * 0.035 }); }); // v1.55 챕터2: 3단계로 일렁임
    if (G.drums && G.boss && G.boss.armorMul < 1) for (const d of G.drums) if (d.boss && !d.broken && !(d.drop > 0)) lights.push({ x: d.x, y: d.y - 20, r: 70 + (d.pulse || 0) * 90, a: 0.7, c: '255,60,30', ca: 0.12 + (d.pulse || 0) * 0.3 });
    if (G.bonfire) { const rs = G.dun && G.dun.cur && G.dun.cur.type === 'rest'; lights.push({ x: G.bonfire.x, y: G.bonfire.y + (rs ? 16 : -6), r: 170 + Math.sin(time * 12) * 5, a: 1, c: '255,140,50', ca: rs ? 0.13 : 0.22 }); } // v3.10 비스트로: 빛 중심을 솥 아래 불로 내려 솥 음영이 씻기지 않게
    if (P.state === 'attack' && P.trail.length) { const a = P.blade; lights.push({ x: P.x + Math.cos(a) * 30, y: P.y - 10 + Math.sin(a) * 30, r: 60, a: 0.6, c: '255,240,210', ca: 0.12 }); }
    if (P.awakenT > 0) lights.push({ x: P.x, y: P.y - 8, r: 120, a: 0.6, c: '255,210,90', ca: 0.18 });
    if (P.state === 'awaken') lights.push({ x: P.x, y: P.y - 14, r: 160 + (P.giant || 0) * 60, a: 0.9, c: '255,210,90', ca: 0.28 });
    if (P.state === 'storm') lights.push({ x: P.x, y: P.y - 10, r: 120, a: 0.8, c: '120,255,180', ca: 0.22 });
    if (P.state === 'shadow') lights.push({ x: P.x, y: P.y - 10, r: 70, a: 0.6, c: '170,110,240', ca: 0.18 });
    if (P.state === 'dodge' || P.state === 'skill' || P.state === 'charge') lights.push({ x: P.x, y: P.y - 10, r: 70, a: 0.6, c: '150,210,255', ca: 0.18 });
    for (const pr of G.proj) lights.push({ x: pr.x, y: pr.y, r: 70, a: 0.7, c: '150,210,255', ca: 0.22 });
    for (const pr of G.eproj) if (!['rock', 'arrow', 'quill'].includes(pr.kind)) lights.push({ x: pr.x, y: pr.y - 10, r: pr.kind === 'acid' || pr.kind === 'bile' ? 30 : pr.kind === 'tear' ? 26 : 44, a: 0.6, c: pr.kind === 'acid' || pr.kind === 'bile' ? '140,230,60' : pr.kind === 'tear' ? '255,140,60' : '255,50,60', ca: pr.kind === 'tear' ? 0.14 : 0.22 });
    for (const f of G.fx) if (f.kind === 'pillar') lights.push({ x: f.x, y: f.y - 30, r: 55, a: 0.6 * (f.t / f.max), c: '255,210,90', ca: 0.2 * (f.t / f.max) });
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (e.type === 'boss') lights.push({ x: e.x, y: e.y - 30 - (e.z || 0), r: e.kind === 'slimeking' ? 90 : e.kind === 'krugash' || e.kind === 'ashking' ? 120 : 70, a: 0.45, c: e.kind === 'cultlead' ? '255,110,50' : e.kind === 'slimeking' ? (e.stage === 3 ? '230,90,170' : '140,230,90') : e.kind === 'krugash' ? (e.stage === 3 ? '255,50,30' : '255,130,60') : '170,80,230', ca: 0.14 });
      else if (e.type === 'mordred') lights.push({ x: e.x + e.face * 4, y: e.y - 48, r: 34 + (e.state === 'guard' ? 30 : 0), a: 0.45, c: e.state === 'guard' ? '255,210,100' : '255,130,50', ca: 0.08 + (e.state === 'guard' ? 0.12 : 0) });
      else if (e.type === 'queen') lights.push({ x: e.x, y: e.y - 44, r: e.pose === 'weep' ? 50 : 32, a: 0.45 * (e.fadeA == null ? 1 : e.fadeA), c: '255,130,60', ca: e.pose ? 0.14 : 0.06 });
      else if (e.ash === 'lancer') lights.push({ x: e.x, y: e.y - 10, r: e.state === 'wind' ? 44 : 26, a: 0.4, c: '255,130,50', ca: e.state === 'wind' ? 0.16 : 0.06 }); // v1.27 잿더미 잉걸 심장
      else if (e.type === 'ghost') lights.push({ x: e.x, y: e.y - 12, r: 40, a: 0.4, c: '150,200,255', ca: 0.12 });
      else if (e.type === 'crow') lights.push({ x: e.x, y: e.y - (e.z || 0) - 6, r: 24, a: 0.4, c: '150,100,200', ca: 0.06 });
      else if (e.type === 'mother') lights.push({ x: e.x, y: e.y - 24, r: 50 + 40 * Math.max(e.glow || 0, e.state === 'bilecharge' ? 1 - e.t / e.chargeMax : 0), a: 0.5, c: '150,230,80', ca: 0.08 + 0.15 * (e.glow || 0) });
      else if (e.type === 'gbrute' || e.type === 'boar') lights.push({ x: e.x, y: e.y - 24, r: 40 + 40 * (e.glow || 0), a: 0.45, c: e.type === 'boar' ? '255,70,40' : '255,190,60', ca: 0.05 + 0.15 * (e.glow || 0) + (e.enraged ? 0.06 : 0) });
      else if (e.type === 'cultist' && e.state === 'wind') lights.push({ x: e.x, y: e.y - 18, r: 46, a: 0.6, c: '255,40,60', ca: 0.2 });
      else lights.push({ x: e.x, y: e.y - 8, r: 22, a: 0.25 });
    }
    for (const t of G.tele) if (t.shape !== 'spawn' && !(t.r > 600)) { const lx = t.shape === 'line' ? t.x + Math.cos(t.ang) * t.len / 2 : t.x, ly = t.shape === 'line' ? t.y + Math.sin(t.ang) * t.len / 2 : t.y; lights.push({ x: lx, y: ly, r: (t.shape === 'line' ? t.len / 2 : t.r) + 16, a: 0.45, c: t.mark ? '170,60,220' : '240,30,30', ca: 0.1 + 0.12 * (t.t / t.dur) }); }
    gearLights(lights); forgeLights(lights); CA.lights(lights); END.lights(lights); HOME.lights(lights); ARCH.lights(lights); TRUTH.lights(lights); DEN.lights(lights); BM.lights(lights); /* v4.86 암거래상 */
    for (const f of G.fx) if (f.kind === 'skybeam') lights.push({ x: f.x, y: f.y - 20, r: 90, a: 0.7 * (f.t / f.max), c: f.c, ca: 0.25 * (f.t / f.max) });
    for (const t of G.tele) if (t.shape !== 'spawn') { const c = teleCenter(t), boss = t.mark || isBossTele(t); lights.push({ x: c.x, y: c.y, r: (t.shape === 'line' ? t.len * 0.5 : t.r) + 20, a: boss ? 0.45 : 0.35, c: t.mark ? '190,100,255' : boss ? '255,160,80' : '255,70,50', ca: 0.06 }); } // 바닥 경고가 어둠에 묻히지 않게
    for (const h of G.hazards) lights.push({ x: h.x, y: h.y, r: 40, a: 0.35, c: '120,200,60', ca: 0.08 });
    for (const d of G.drops) if (d.t > 0.6) { const gr = gradeOf(d.it); lights.push({ x: d.x, y: d.y - 20, r: 90, a: 0.8, c: hexRgb(gr.c), ca: 0.25 }); }
    for (const l of G.loot) { const c = l.type === 'gear' ? hexRgb(gradeOf(l.it).c) : LOOT[l.type].light; lights.push({ x: l.x, y: l.y - 6, r: l.type === 'gear' ? 60 : 26, a: 0.55, c, ca: l.type === 'gear' ? 0.22 : 0.12 }); }
    for (const pr of G.mproj) lights.push({ x: pr.x, y: pr.y, r: pr.kind === 'fireball' ? 60 : pr.big ? 40 : 28, a: 0.7, c: pr.kind === 'fireball' ? '255,140,60' : '190,120,255', ca: 0.22 });
    if (G.meteor) { const m = G.meteor, k = Math.min(1, m.t / m.dur); lights.push({ x: m.x, y: m.y, r: m.fell ? 200 : 60 + 80 * k, a: m.fell ? 1 - m.post / 0.7 : 0.6, c: '255,140,60', ca: m.fell ? 0.4 * (1 - m.post / 0.7) : 0.12 + 0.12 * k }); }
    for (const f of G.fx) if (f.kind === 'muzzle') lights.push({ x: f.x, y: f.y, r: 50 * f.s, a: f.t / f.max, c: f._ak ? '255,80,60' /* v4.19 잿빛 왕 불빛은 붉게 */ : '255,200,120', ca: 0.35 * f.t / f.max });
    if (G.player.miracleT > 0 || G.player.shieldT > 0) lights.push({ x: G.player.x, y: G.player.y - 10, r: 60, a: 0.6, c: '255,225,140', ca: 0.18 });
    if (G.cls === 'mage' && !G.player.dead) { const tp = staffTip(); lights.push({ x: tp.x, y: tp.y, r: G.player.state === 'cast' ? 70 : 30, a: 0.5, c: G.player.state === 'cast' ? '255,150,70' : '190,120,255', ca: 0.12 }); }
    { const t = 0; /* v3.19 전설 무기 광채(빛) 삭제 */ if (t === 3 && !G.player.dead) lights.push({ x: G.player.x, y: G.player.y - 14, r: 70, a: 0.5, c: LEGEND_FX_COL[G.cls].c, ca: 0.12 + 0.04 * Math.sin(time * 6) }); }
    // v0.92 버프 이펙트가 어둠에 묻히지 않게: 보호막·강화한 적, 망령 기사 영혼 사슬에 빛
    for (const e of G.enemies) { const B = buffState(e); if (!B) continue; const h = enemyH(e);
      if (B.bar) lights.push({ x: e.x, y: e.y, r: Math.max(40, enemyW(e) * 2 + 20), a: 0.55, c: B.bar.c, ca: 0.1 + 0.05 * Math.sin(time * 4) });
      if (B.emp) lights.push({ x: e.x, y: e.y - 4, r: 34, a: 0.45, c: B.emp, ca: 0.1 }); }
    if (G.boss && !G.boss.dead && G.boss.shield) for (const g2 of G.enemies) if (g2.type === 'ghost' && !g2.dead) for (let i = 1; i <= 3; i++) { const t = i / 4; lights.push({ x: g2.x + (G.boss.x - g2.x) * t, y: g2.y - 20 + (G.boss.y - 14 - g2.y) * t, r: 30, a: 0.4, c: '120,170,240', ca: 0.06 }); }
    if (G.frenzyT > 0) lights.push({ x: G.player.x, y: G.player.y - 12, r: 48, a: 0.5, c: '255,40,50', ca: 0.14 + 0.05 * Math.sin(time * 10) });
    for (const f of G.fx) if (f.kind === 'hitspark') lights.push({ x: f.x, y: f.y, r: f.r * 1.6, a: 0.4 * (f.t / f.max), c: f.c, ca: 0.07 * (f.t / f.max) });
    for (const f of G.fx) if (f.kind === 'hitflash') lights.push({ x: f.x, y: f.y, r: 50, a: 0.7 * (f.t / f.max), c: '255,240,200', ca: 0.2 * (f.t / f.max) });
    for (const p of G.parts) if (p.glow) lights.push({ x: p.x, y: p.y, r: 8, a: 0.4 });
    roomLights(lights);
    if (moonOn()) lights.push({ x: cam.x + VW * MOON.x, y: cam.y + VH * MOON.y, r: VW * MOON.r, a: MOON.a, c: MOON.c, ca: MOON.ca }); // v3.19 야외(1장 · 3장) 달빛: 화면 왼쪽 위 하늘에서 비스듬히 드리우는 넓고 옅은 푸른 빛
    if (flashT > 0) lights.push({ x: cam.x + VW / 2, y: cam.y + VH / 2, r: 900, a: Math.min(1, flashT * 4), flash: OPT && !(LGL && !LGL.off && LIGHT_GL) });

    const vis = lights.filter(l => l.x + l.r > cam.x && l.x - l.r < cam.x + VW && l.y + l.r > cam.y && l.y - l.r < cam.y + VH);
    if (LGL && !LGL.off && LIGHT_GL) { renderLightingGL(vis); return; } // v1.78 GPU + 디더
    if (OPT) { // v1.17 빛 지도를 반 해상도로 (화면도 어차피 2px 칸으로 다시 뽑으므로 겉모습 같음) — 칠하는 넓이 1/4
      const fl = vis.find(l => l.flash), flK = fl ? 1 - Math.round(fl.a * 0.8 * DLV) / DLV : 1; // 번쩍일 때는 어둠을 단계로 옅게 (화면만 한 빛 도장을 새로 만들면 순간 멈춤)
      const H = LIGHTH, dark = `rgba(${dkCol().join(',')},${darkA() * flK})`;
      H.g.setTransform(1, 0, 0, 1, 0, 0); H.g.globalCompositeOperation = 'source-over'; H.g.clearRect(0, 0, VW / 2, VH / 2); H.g.fillStyle = dark; H.g.fillRect(0, 0, VW / 2, VH / 2);
      H.g.globalCompositeOperation = 'destination-out'; H.g.setTransform(0.5, 0, 0, 0.5, -CAMX / 2, -CAMY / 2);
      for (const l of vis) { if (l.flash) continue; clipL(H.g, l, () => { if (LIGHT_DITH) stampL(H.g, l, false); else { const st = lightStamp(l.r, l.a, null, 0); H.g.drawImage(st.c, l.x - st.R, l.y - st.R); } }); }
      ctx.drawImage(H.c, 0, 0, VW / 2, VH / 2, CAMX, CAMY, VW, VH);
      let anyC = false; H.gg.setTransform(1, 0, 0, 1, 0, 0); H.gg.globalCompositeOperation = 'source-over'; H.gg.clearRect(0, 0, VW / 2, VH / 2);
      H.gg.globalCompositeOperation = 'lighter'; H.gg.setTransform(0.5, 0, 0, 0.5, -CAMX / 2, -CAMY / 2);
      for (const l of vis) if (l.c) { anyC = true; clipL(H.gg, l, () => { if (LIGHT_DITH) stampL(H.gg, l, true); else { const st = lightStamp(l.r, 0, l.c, l.ca); H.gg.drawImage(st.c, l.x - st.R, l.y - st.R); } }); }
      if (anyC) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(H.gc, 0, 0, VW / 2, VH / 2, CAMX, CAMY, VW, VH); ctx.restore(); }
      return;
    }
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-over';
    lg.clearRect(0, 0, VW, VH);
    lg.fillStyle = `rgba(${dkCol().join(',')},${darkA()})`; lg.fillRect(0, 0, VW, VH);
    lg.globalCompositeOperation = 'destination-out';
    lg.setTransform(1, 0, 0, 1, -CAMX, -CAMY);
    for (const l of vis) {
      if (OPT) { const st = lightStamp(l.r, l.a, null, 0); lg.drawImage(st.c, l.x - st.R, l.y - st.R); continue; } // v1.17 미리 그린 빛 도장
      const gr = lg.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      gr.addColorStop(0, `rgba(0,0,0,${l.a})`); gr.addColorStop(0.55, `rgba(0,0,0,${l.a * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = gr; lg.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    lg.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(lightC, CAMX, CAMY);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of vis) if (l.c) {
      if (OPT) { const st = lightStamp(l.r, 0, l.c, l.ca); ctx.drawImage(st.c, l.x - st.R, l.y - st.R); continue; }
      const gr = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.8);
      gr.addColorStop(0, `rgba(${l.c},${l.ca})`); gr.addColorStop(1, `rgba(${l.c},0)`);
      ctx.fillStyle = gr; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    ctx.restore();
  }

  const hexRgb = h => `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;


  // ---- v1.05 화면 도트화: 월드를 다 그린 뒤 화면을 2px 칸 격자로 한 번 다시 뽑는다 (매끈한 선·호·그라데이션 이펙트도 칸 단위가 됨)
  // 카메라·흔들림이 2px에 맞춰져 있어 이미 칸에 맞는 스프라이트는 그대로 남는다. 월드 글자는 뭉개지지 않게 이 뒤에 그린다.
  const [PXL, PXLg] = mkCanvas(VW / 2, VH / 2);
 PXLg.imageSmoothingEnabled = false;

  let wtextDefer = false;
 const WTEXT = [];

  function fillTextW(t, x, y) { if (!wtextDefer) return ctx.fillText(t, x, y); WTEXT.push({ t, x, y, font: ctx.font, align: ctx.textAlign, base: ctx.textBaseline, fs: ctx.fillStyle, a: ctx.globalAlpha, m: ctx.getTransform() }); }

  function drawW(fn) { if (!wtextDefer) return fn(); WTEXT.push({ fn, m: ctx.getTransform(), a: ctx.globalAlpha }); }
 // v2.63 키캡 같은 그림도 조명 위에 (글자와 같이)
  // v1.06 카메라 격자를 플레이어 기준으로: 카메라와 플레이어를 따로 반올림하면 둘의 차이가 0/2px로 오가며 화면이 떨림 → 지연(카메라-플레이어)만 반올림해서 더함
  let CAMX = 0, CAMY = 0;

  let CAM_LX = 0, CAM_LY = 0, CAM_INIT = false;

  function camSnap() { // v1.07: 카메라가 실제로 움직이는 방향의 반대로는 격자가 되돌아가지 않게 (멈출 때·출발할 때 앞뒤 떨림 방지)
    const P = G && G.player;
    let cx = P && !cam.clX ? snap2(cam.x - P.x) + snap2(P.x) : snap2(cam.x), cy = P && !cam.clY ? snap2(cam.y - P.y) + snap2(P.y) : snap2(cam.y); // 방 가장자리에 걸려 멈춘 축은 카메라 그대로
    if (CAM_INIT && Math.abs(cx - CAMX) <= 4 && Math.abs(cy - CAMY) <= 4) {
      const vx = cam.x - CAM_LX, vy = cam.y - CAM_LY;
      if ((cx - CAMX) * vx <= 0 && cx !== CAMX && Math.abs(snap2(cam.x) - CAMX) <= 2) cx = CAMX;
      if ((cy - CAMY) * vy <= 0 && cy !== CAMY && Math.abs(snap2(cam.y) - CAMY) <= 2) cy = CAMY;
    }
    CAMX = cx; CAMY = cy; CAM_LX = cam.x; CAM_LY = cam.y; CAM_INIT = true;
  }

  function pixelPass() {
    if (PERF.noPP) { wtextDefer = false; for (const w of WTEXT) { ctx.save(); ctx.setTransform(w.m); if (w.fn) { ctx.globalAlpha = w.a; w.fn(); ctx.restore(); continue; } ctx.font = w.font; ctx.textAlign = w.align; ctx.textBaseline = w.base; ctx.fillStyle = w.fs; ctx.globalAlpha = w.a; ctx.fillText(w.t, w.x, w.y); ctx.restore(); } WTEXT.length = 0; return; } // 측정용: F9로 도트화 단계 건너뛰기
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    PXLg.clearRect(0, 0, VW / 2, VH / 2); PXLg.drawImage(cv, 0, 0, VW, VH, 0, 0, VW / 2, VH / 2);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(PXL, 0, 0, VW / 2, VH / 2, 0, 0, VW, VH); ctx.restore();
    wtextDefer = false;
    for (const w of WTEXT) { ctx.save(); ctx.setTransform(w.m); if (w.fn) { ctx.globalAlpha = w.a; w.fn(); ctx.restore(); continue; } ctx.font = w.font; ctx.textAlign = w.align; ctx.textBaseline = w.base; ctx.fillStyle = w.fs; ctx.globalAlpha = w.a; ctx.fillText(w.t, w.x, w.y); ctx.restore(); }
    WTEXT.length = 0;
  }
