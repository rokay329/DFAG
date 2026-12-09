'use strict';
// 던리스: 잿빛 왕관 원정대 · js/engine/sound.js — v4.26 코드 재분류 (옛 core.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------------------------------------------------------------- 사운드
  let AC = null;

  const initAudio = () => { window.AudioSys.init(); AC = window.AudioSys.ctx; };

  // 효과음: 여러 레이어(톤·노이즈·아르페지오)를 겹쳐 만든다. [종류, 파형/필터, 시작Hz, 끝Hz, 길이, 볼륨]
  const SFX = {
    legend:  [['tone', 'triangle', 523, 1046, 0.55, 0.35], ['tone', 'sine', 784, 1568, 0.7, 0.28], ['noise', 'highpass', 3000, 8000, 0.45, 0.18]],
    // v3.18 안전 놀이터 (7번째 값 = 늦게 시작하는 시간)
    denCard: [['noise', 'bandpass', 1800, 900, 0.07, 0.4], ['noise', 'lowpass', 700, 250, 0.06, 0.2]],
    denDice: [0, 0.08, 0.17, 0.24, 0.36, 0.45, 0.6, 0.78].flatMap((d, i) => [['noise', 'bandpass', 1500 - i * 60, 1100, 0.035, 0.42 - i * 0.035, d], ['tone', 'triangle', 640 - i * 20, 420, 0.04, 0.14 - i * 0.012, d]]),
    denWin:  [['arp', [69, 72, 76, 81], 0.08, 0.16], ['noise', 'bandpass', 1600, 1200, 0.03, 0.35, 0], ['noise', 'bandpass', 1500, 1100, 0.03, 0.3, 0.07], ['noise', 'bandpass', 1400, 1000, 0.03, 0.28, 0.14]],
    denLose: [['arp', [64, 60, 57], 0.14, 0.15], ['tone', 'triangle', 196, 98, 0.5, 0.14, 0.3]],
    // v4.75 지하 실험실: 물방울 · 태엽이 풀려 가는 오르골 한 소절 (뒤로 갈수록 느려지고 끝음이 흐려짐)
    labDrip: [['tone', 'sine', 1300, 540, 0.09, 0.05], ['tone', 'sine', 1300, 540, 0.07, 0.015, 0.16]],
    // v4.78 엠브라즈의 심장: 쿵-쿵 (낮고 둔한 두 번) · 실험실 봉인 마법진 가까이에선 아주 작게
    heartBeat: [['tone', 'sine', 62, 30, 0.34, 1.0], ['noise', 'lowpass', 180, 60, 0.2, 0.55], ['tone', 'sine', 54, 28, 0.28, 0.7, 0.24], ['noise', 'lowpass', 150, 50, 0.16, 0.35, 0.24]],
    heartFar:  [['tone', 'sine', 60, 30, 0.3, 0.2], ['tone', 'sine', 52, 28, 0.24, 0.13, 0.24]],
    labBox:  [['tone', 'triangle', 1318.5, 1314.5, 1.0, 0.05, 0], ['tone', 'triangle', 1568, 1563.3, 1.0, 0.05, 0.3], ['tone', 'triangle', 1760, 1754.7, 1.0, 0.05, 0.63], ['tone', 'triangle', 1568, 1563.3, 1.0, 0.048, 0.99], ['tone', 'triangle', 1318.5, 1314.5, 1.1, 0.045, 1.38], ['tone', 'triangle', 1174.7, 1171.2, 1.2, 0.04, 1.81], ['tone', 'triangle', 1318.5, 1314.5, 1.8, 0.02, 2.28]],
    swing:   [['noise', 'bandpass', 700, 2600, 0.16, 0.55], ['tone', 'triangle', 320, 110, 0.1, 0.18]],
    whoosh:  [['noise', 'bandpass', 400, 2400, 0.3, 0.7], ['tone', 'sawtooth', 160, 55, 0.22, 0.14]],
    hit:     [['noise', 'lowpass', 4000, 700, 0.09, 0.8], ['tone', 'square', 240, 60, 0.08, 0.32], ['tone', 'sine', 110, 40, 0.14, 0.7]],
    heavy:   [['noise', 'lowpass', 2600, 250, 0.22, 0.95], ['tone', 'sine', 130, 32, 0.3, 1.0], ['tone', 'square', 180, 50, 0.12, 0.3]],
    kill:    [['noise', 'bandpass', 1400, 250, 0.26, 0.7], ['tone', 'sawtooth', 220, 45, 0.22, 0.3]],
    crit:    [['tone', 'square', 2400, 1800, 0.07, 0.22], ['tone', 'triangle', 3200, 2600, 0.16, 0.2], ['noise', 'highpass', 6000, 3000, 0.06, 0.5], ['tone', 'sine', 90, 35, 0.18, 0.8]],
    crunch:  [['noise', 'lowpass', 3000, 120, 0.16, 1.0], ['tone', 'sine', 75, 28, 0.22, 1.0], ['tone', 'square', 140, 40, 0.1, 0.3]],
    finisher:[['noise', 'lowpass', 5000, 100, 0.6, 1.0], ['tone', 'sine', 60, 22, 0.7, 1.0], ['tone', 'triangle', 1800, 600, 0.5, 0.18]],
    beat:    [['tone', 'sine', 72, 38, 0.16, 0.9], ['noise', 'lowpass', 220, 80, 0.1, 0.35]],
    beat2:   [['tone', 'sine', 64, 34, 0.14, 0.6]],
    growl:   [['noise', 'lowpass', 700, 180, 0.28, 0.45], ['tone', 'sawtooth', 95, 55, 0.26, 0.22], ['tone', 'square', 60, 40, 0.2, 0.12]],
    step:    [['noise', 'lowpass', 1100, 300, 0.035, 0.22], ['tone', 'sine', 140, 70, 0.03, 0.12]],
    hurt:    [['noise', 'lowpass', 1800, 300, 0.2, 0.85], ['tone', 'sawtooth', 200, 55, 0.25, 0.5], ['tone', 'sine', 90, 40, 0.2, 0.6]],
    dodge:   [['noise', 'highpass', 1800, 7000, 0.14, 0.5], ['tone', 'sine', 500, 1500, 0.12, 0.28]],
    zoneIn:  [['tone', 'sine', 200, 46, 0.6, 0.95], ['tone', 'triangle', 100, 38, 0.65, 0.45], ['noise', 'lowpass', 900, 70, 0.55, 0.45]], // v5.09 역습 진입: 낮은 「우웅」
    zoneOut: [['tone', 'sine', 70, 240, 0.3, 0.45], ['noise', 'bandpass', 500, 2600, 0.26, 0.22]], // v5.09 역습 해제: 소리가 돌아오는 「슉」
    perfect: [['tone', 'sine', 880, 1760, 0.35, 0.45], ['tone', 'triangle', 1320, 2640, 0.45, 0.32], ['noise', 'highpass', 4000, 9000, 0.3, 0.35]],
    drop:    [['arp', [72, 76, 79, 84, 88, 91], 0.07, 0.4]],
    boss:    [['tone', 'sawtooth', 95, 40, 0.9, 0.55], ['noise', 'lowpass', 700, 100, 0.9, 0.6]],
    roar:    [['tone', 'sawtooth', 85, 34, 1.2, 0.7], ['tone', 'square', 62, 30, 1.2, 0.35], ['noise', 'lowpass', 900, 140, 1.0, 0.75]],
    blast:   [['noise', 'lowpass', 3000, 110, 0.75, 1.0], ['tone', 'sine', 95, 28, 0.65, 0.95]],
    grogi:   [['tone', 'triangle', 1300, 280, 0.5, 0.45], ['tone', 'square', 650, 140, 0.5, 0.22], ['arp', [84, 79, 76, 72], 0.06, 0.25]],
    awaken:  [['tone', 'sawtooth', 200, 800, 0.5, 0.38], ['tone', 'sine', 400, 1600, 0.6, 0.45], ['noise', 'highpass', 3000, 9000, 0.5, 0.35]],
    block:   [['tone', 'square', 1500, 1400, 0.09, 0.4], ['tone', 'triangle', 2200, 2100, 0.18, 0.32], ['noise', 'highpass', 5000, 5000, 0.05, 0.45]],
    warn:    [['tone', 'square', 900, 880, 0.1, 0.32], ['tone', 'square', 1350, 1330, 0.08, 0.18]],
    ready:   [['arp', [84, 88, 91], 0.05, 0.32]],
    blip:    [['tone', 'square', 660, 660, 0.04, 0.22]],
    poof:    [['tone', 'sine', 260, 720, 0.08, 0.5], ['noise', 'lowpass', 1400, 260, 0.3, 0.4], ['tone', 'triangle', 520, 300, 0.12, 0.12, 0.04]], // v5.00 암거래상 유물: 퐁 (연기)
    select:  [['arp', [76, 83], 0.05, 0.3]],
    bolt:    [['tone', 'square', 900, 1500, 0.08, 0.16], ['noise', 'highpass', 3000, 6000, 0.06, 0.2]],
    boltBig: [['tone', 'sawtooth', 500, 1300, 0.14, 0.25], ['noise', 'bandpass', 1500, 4000, 0.12, 0.35]],
    fireball:[['noise', 'lowpass', 2200, 500, 0.35, 0.6], ['tone', 'sawtooth', 200, 90, 0.3, 0.3]],
    shot:    [['noise', 'lowpass', 6000, 300, 0.22, 1.0], ['tone', 'square', 170, 40, 0.12, 0.55], ['noise', 'highpass', 4000, 2000, 0.05, 0.5]],
    shotgun: [['noise', 'lowpass', 5000, 200, 0.38, 1.0], ['tone', 'sine', 120, 35, 0.3, 0.9], ['noise', 'highpass', 3000, 1500, 0.08, 0.5]],
    snipe:   [['noise', 'lowpass', 8000, 150, 0.7, 1.0], ['tone', 'sine', 90, 25, 0.6, 1.0], ['tone', 'sawtooth', 700, 80, 0.3, 0.4]],
    reload:  [['tone', 'square', 1800, 1700, 0.03, 0.25], ['noise', 'highpass', 5000, 5000, 0.03, 0.3]],
    trapClick: [['noise', 'highpass', 4800, 3200, 0.025, 0.65], ['tone', 'square', 2600, 1900, 0.02, 0.3], ['noise', 'bandpass', 2300, 1500, 0.035, 0.55, 0.08], ['tone', 'square', 1700, 1150, 0.03, 0.28, 0.08], ['tone', 'sine', 190, 90, 0.07, 0.35, 0.08]], // v3.20 갱도 함정: 찰칵 (두 번 맞물리는 쇳소리)
    heal:    [['arp', [72, 76, 79, 84, 88], 0.06, 0.32], ['tone', 'sine', 600, 1200, 0.45, 0.25]],
    aim:     [['tone', 'sine', 300, 1300, 1.9, 0.16], ['tone', 'triangle', 150, 650, 1.9, 0.1]],
    eat:     [['noise', 'lowpass', 1200, 400, 0.12, 0.5], ['arp', [67, 71, 74], 0.05, 0.3]],
    coin:    [['arp', [88, 95, 100], 0.04, 0.32], ['tone', 'square', 1900, 2400, 0.08, 0.15]],
    frenzy:  [['tone', 'sawtooth', 110, 330, 0.4, 0.45], ['noise', 'bandpass', 600, 2400, 0.35, 0.5], ['arp', [62, 65, 69, 74], 0.05, 0.3]],
  };

  // v3.20 디더 그림자 (소품 공통): 2px 칸을 체크무늬로 찍음 — 진하기 a(0~1)는 찍는 칸의 비율 (0.5 = 체크무늬 한 겹)
  const DSH_B = [0.125, 0.625, 0.875, 0.375], DSH_C = 'rgba(4,3,8,.8)';

  function dshOn(cx, cy, a) { return DSH_B[(cy & 1) * 2 + (cx & 1)] < a; }

  // v3.20 디더 타원 그림자 (캐릭터 · 적 · 투사체 · 떨어진 물건): 가운데 a, 가장자리 a×0.55 — s = 칸 크기(px)
  function dshEll(g, cx, cy, rx, ry, a = 0.5, s = 2) { if (!g || !g.fillRect || rx <= 0) return; g.fillStyle = DSH_C; ry = Math.max(ry, s); const ox = Math.round(cx / s) * s, oy = Math.round(cy / s) * s, nx = Math.ceil(rx / s), ny = Math.ceil(ry / s); for (let j = -ny; j < ny; j++) for (let i = -nx; i < nx; i++) { const q = (((i + 0.5) * s) / rx) ** 2 + (((j + 0.5) * s) / ry) ** 2; if (q > 1) continue; const x = ox + i * s, y = oy + j * s; const ci = Math.floor(x / s), cj = Math.floor(y / s), chk = ((ci + cj) & 1) === 0, sp = chk && (((ci - (cj & 1)) >> 1) & 1) === 0; if (a >= 0.45 ? chk : a >= 0.15 && sp) g.fillRect(x, y, s, s); } }
 // 가운데를 칸 경계에 맞춰 좌우·위아래 대칭
  function dshRect(g, x, y, w, h, a = 0.5) { g.fillStyle = DSH_C; x = Math.round(x) & ~1; y = Math.round(y) & ~1; for (let yy = y; yy < y + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) if (dshOn(xx >> 1, yy >> 1, a)) g.fillRect(xx, yy, 2, 2); }

  const sfxLast = {};

  function sfx(name, pitch = 1) {
    if (!AC || !window.AudioSys.sfxBus) return;
    const L = SFX[name]; if (!L) return;
    const t = AC.currentTime;
    if (sfxLast[name] && t - sfxLast[name] < 0.035) return; // 같은 소리가 한 프레임에 겹쳐 터지지 않게
    sfxLast[name] = t;
    const bus = window.AudioSys.sfxBus, GAIN = 1.4; // 음악 위로 확실히 들리도록
    const t0 = t;
    for (const ly of L) {
      if (ly[0] === 'tone') {
        const [, type, f0, f1, dur, vol] = ly, t = t0 + (ly[6] || 0), o = AC.createOscillator(), g = AC.createGain();
        o.type = type; o.frequency.setValueAtTime(f0 * pitch, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * pitch), t + dur);
        g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
      } else if (ly[0] === 'noise') {
        const [, ft, f0, f1, dur, vol] = ly, t = t0 + (ly[6] || 0), n = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
        n.buffer = noiseBuffer(); f.type = ft; f.Q.value = ft === 'bandpass' ? 1.4 : 0.7;
        f.frequency.setValueAtTime(f0 * pitch, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * pitch), t + dur);
        g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        n.connect(f); f.connect(g); g.connect(bus); n.start(t); n.stop(t + dur + 0.02);
      } else {
        const [, notes, step, vol] = ly;
        notes.forEach((m, i) => {
          const tt = t + i * step, o = AC.createOscillator(), g = AC.createGain();
          o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
          g.gain.setValueAtTime(vol * GAIN, tt); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.25);
          o.connect(g); g.connect(bus); o.start(tt); o.stop(tt + 0.27);
        });
      }
    }
  }

  let _noise = null;

  function noiseBuffer() {
    if (_noise) return _noise;
    _noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = _noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return _noise;
  }
