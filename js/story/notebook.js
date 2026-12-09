'use strict';
// 던리스: 잿빛 왕관 원정대 · js/story/notebook.js — v4.26 코드 재분류 (옛 frame.js, story_ui.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  const CHRONICLE_DATA = {
    knight: {
      title: STR('story.notebook.CHRONICLE_DATA.knight.title'),
      prologue: STR('story.notebook.CHRONICLE_DATA.knight.prologue'),
      endings: {
        normal: {
          title: STR('story.notebook.CHRONICLE_DATA.knight.endings.normal.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.knight.endings.normal.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.knight.endings.normal.text.0'),
            STR('story.notebook.CHRONICLE_DATA.knight.endings.normal.text.1'),
            STR('story.notebook.CHRONICLE_DATA.knight.endings.normal.text.2')
          ]
        },
        true: { // v4.58 진엔딩 전기 (애쉬른을 쓰러뜨린 뒤)
          title: STR('story.notebook.CHRONICLE_DATA.knight.endings.true.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.knight.endings.true.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.knight.endings.true.text.0'),
            STR('story.notebook.CHRONICLE_DATA.knight.endings.true.text.1'),
            STR('story.notebook.CHRONICLE_DATA.knight.endings.true.text.2')
          ]
        }
      }
    },
    ranger: {
      title: STR('story.notebook.CHRONICLE_DATA.ranger.title'),
      prologue: STR('story.notebook.CHRONICLE_DATA.ranger.prologue'),
      endings: {
        normal: {
          title: STR('story.notebook.CHRONICLE_DATA.ranger.endings.normal.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.ranger.endings.normal.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.normal.text.0'),
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.normal.text.1'),
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.normal.text.2')
          ]
        },
        true: { // v4.58 진엔딩 전기 (애쉬른을 쓰러뜨린 뒤)
          title: STR('story.notebook.CHRONICLE_DATA.ranger.endings.true.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.ranger.endings.true.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.true.text.0'),
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.true.text.1'),
            STR('story.notebook.CHRONICLE_DATA.ranger.endings.true.text.2')
          ]
        }
      }
    },
    mage: {
      title: STR('story.notebook.CHRONICLE_DATA.mage.title'),
      prologue: STR('story.notebook.CHRONICLE_DATA.mage.prologue'),
      endings: {
        normal: {
          title: STR('story.notebook.CHRONICLE_DATA.mage.endings.normal.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.mage.endings.normal.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.mage.endings.normal.text.0'),
            STR('story.notebook.CHRONICLE_DATA.mage.endings.normal.text.1'),
            STR('story.notebook.CHRONICLE_DATA.mage.endings.normal.text.2')
          ]
        },
        true: { // v4.58 진엔딩 전기 (애쉬른을 쓰러뜨린 뒤)
          title: STR('story.notebook.CHRONICLE_DATA.mage.endings.true.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.mage.endings.true.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.mage.endings.true.text.0'),
            STR('story.notebook.CHRONICLE_DATA.mage.endings.true.text.1'),
            STR('story.notebook.CHRONICLE_DATA.mage.endings.true.text.2')
          ]
        }
      }
    },
    priest: {
      title: STR('story.notebook.CHRONICLE_DATA.priest.title'),
      prologue: STR('story.notebook.CHRONICLE_DATA.priest.prologue'), // v3.83 순례
      endings: {
        normal: {
          title: STR('story.notebook.CHRONICLE_DATA.priest.endings.normal.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.priest.endings.normal.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.priest.endings.normal.text.0'),
            STR('story.notebook.CHRONICLE_DATA.priest.endings.normal.text.1'),
            STR('story.notebook.CHRONICLE_DATA.priest.endings.normal.text.2')
          ]
        },
        true: { // v4.58 진엔딩 전기 (애쉬른을 쓰러뜨린 뒤)
          title: STR('story.notebook.CHRONICLE_DATA.priest.endings.true.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.priest.endings.true.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.priest.endings.true.text.0'),
            STR('story.notebook.CHRONICLE_DATA.priest.endings.true.text.1'),
            STR('story.notebook.CHRONICLE_DATA.priest.endings.true.text.2')
          ]
        }
      }
    },
    gunner: {
      title: STR('story.notebook.CHRONICLE_DATA.gunner.title'),
      prologue: STR('story.notebook.CHRONICLE_DATA.gunner.prologue'), // v3.83 장의사 설정 폐기 → 한 발 남은 총잡이
      endings: {
        normal: {
          title: STR('story.notebook.CHRONICLE_DATA.gunner.endings.normal.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.gunner.endings.normal.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.normal.text.0'),
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.normal.text.1'),
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.normal.text.2')
          ]
        },
        true: { // v4.58 진엔딩 전기 (애쉬른을 쓰러뜨린 뒤)
          title: STR('story.notebook.CHRONICLE_DATA.gunner.endings.true.title'),
          hint: STR('story.notebook.CHRONICLE_DATA.gunner.endings.true.hint'),
          text: [
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.true.text.0'),
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.true.text.1'),
            STR('story.notebook.CHRONICLE_DATA.gunner.endings.true.text.2')
          ]
        }
      }
    }
  };


  const STAGE_PARCHMENT = { // v3.66 일반 루트 캐릭터별 스토리 (claude/일반루트_캐릭터별스토리_게임반영안.md)
    1: {"title": STR('story.notebook.STAGE_PARCHMENT.1.title'), "knight": [STR('story.notebook.STAGE_PARCHMENT.1.knight.0'), STR('story.notebook.STAGE_PARCHMENT.1.knight.1')], "ranger": [STR('story.notebook.STAGE_PARCHMENT.1.ranger.0'), STR('story.notebook.STAGE_PARCHMENT.1.ranger.1')], "mage": [STR('story.notebook.STAGE_PARCHMENT.1.mage.0'), STR('story.notebook.STAGE_PARCHMENT.1.mage.1')], "priest": [STR('story.notebook.STAGE_PARCHMENT.1.priest.0'), STR('story.notebook.STAGE_PARCHMENT.1.priest.1')], "gunner": [STR('story.notebook.STAGE_PARCHMENT.1.gunner.0'), STR('story.notebook.STAGE_PARCHMENT.1.gunner.1')]},
    2: {"title": STR('story.notebook.STAGE_PARCHMENT.2.title'), "knight": [STR('story.notebook.STAGE_PARCHMENT.2.knight.0'), STR('story.notebook.STAGE_PARCHMENT.2.knight.1')], "ranger": [STR('story.notebook.STAGE_PARCHMENT.2.ranger.0'), STR('story.notebook.STAGE_PARCHMENT.2.ranger.1')], "mage": [STR('story.notebook.STAGE_PARCHMENT.2.mage.0'), STR('story.notebook.STAGE_PARCHMENT.2.mage.1')], "priest": [STR('story.notebook.STAGE_PARCHMENT.2.priest.0'), STR('story.notebook.STAGE_PARCHMENT.2.priest.1')], "gunner": [STR('story.notebook.STAGE_PARCHMENT.2.gunner.0'), STR('story.notebook.STAGE_PARCHMENT.2.gunner.1')]},
    3: {"title": STR('story.notebook.STAGE_PARCHMENT.3.title'), "knight": [STR('story.notebook.STAGE_PARCHMENT.3.knight.0'), STR('story.notebook.STAGE_PARCHMENT.3.knight.1')], "ranger": [STR('story.notebook.STAGE_PARCHMENT.3.ranger.0'), STR('story.notebook.STAGE_PARCHMENT.3.ranger.1')], "mage": [STR('story.notebook.STAGE_PARCHMENT.3.mage.0'), STR('story.notebook.STAGE_PARCHMENT.3.mage.1')], "priest": [STR('story.notebook.STAGE_PARCHMENT.3.priest.0'), STR('story.notebook.STAGE_PARCHMENT.3.priest.1')], "gunner": [STR('story.notebook.STAGE_PARCHMENT.3.gunner.0'), STR('story.notebook.STAGE_PARCHMENT.3.gunner.1')]},
    4: {"title": STR('story.notebook.STAGE_PARCHMENT.4.title'), "knight": [STR('story.notebook.STAGE_PARCHMENT.4.knight.0'), STR('story.notebook.STAGE_PARCHMENT.4.knight.1')], "ranger": [STR('story.notebook.STAGE_PARCHMENT.4.ranger.0'), STR('story.notebook.STAGE_PARCHMENT.4.ranger.1')], "mage": [STR('story.notebook.STAGE_PARCHMENT.4.mage.0'), STR('story.notebook.STAGE_PARCHMENT.4.mage.1')], "priest": [STR('story.notebook.STAGE_PARCHMENT.4.priest.0'), STR('story.notebook.STAGE_PARCHMENT.4.priest.1')], "gunner": [STR('story.notebook.STAGE_PARCHMENT.4.gunner.0'), STR('story.notebook.STAGE_PARCHMENT.4.gunner.1')]}
  };



  const leg2Open = cls => !!(SAVE.chronicle && SAVE.chronicle[cls] && (SAVE.chronicle[cls].normal || SAVE.chronicle[cls].leg1 || SAVE.chronicle[cls].leg2));
 // v2.29 레전더리 2: 그 직업으로 4장 보스(마지막) 클리어
  function chronicleCount(cls) { // v2.55 연대기 엔딩 하나로 통합 — 예전 저장의 leg1/leg2 기록도 클리어로 인정
    return leg2Open(cls) ? 1 : 0;
  }

  function recordChronicleEnding(cls) {
    SAVE.chronicle = SAVE.chronicle || {};
    SAVE.chronicle[cls] = SAVE.chronicle[cls] || {};
    if (G && G.trueEnd) { const isNew = !SAVE.chronicle[cls].true; SAVE.chronicle[cls].true = true; return { key: 'true', isNew, label: CHRONICLE_DATA[cls].endings.true.title }; } // v4.58 진엔딩: 애쉬른을 쓰러뜨린 원정은 진엔딩 전기만 기록
    const isNew = !chronicleCount(cls);
    SAVE.chronicle[cls].normal = true;
    return { key: 'normal', isNew, label: CHRONICLE_DATA[cls].endings.normal.title };
  }


  // 전기 버튼 · 전서 창 · 스테이지 입장 문구 — 게임 UI 규칙(#ui 768×432 안 · Galmuri 원래 크기 · 어두운 픽셀 프레임 · 칸 단위 등장)
  const BOOK_ICON = (() => { // 9×7 펼친 책
    const rows = ['.kkk.kkk.', 'kWWWkWWWk', 'kwwWkWwwk', 'kWWWkWWWk', 'kwwWkWwwk', 'kWWWkWWWk', '.kkkkkkk.'], pal = { k: '#1a1208', W: '#f2d78c', w: '#a8843a' };
    const [c, g] = mkCanvas(9, 7);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
    return c.toDataURL();
  })();


  (function injectNarrativeUI() {
    if (document.getElementById('narrativeStyle')) return;
    const st = document.createElement('style');
    st.id = 'narrativeStyle';
    st.textContent = `
      .selc { position: relative; }
      .selc .pv { position: relative; overflow: visible; } .selc .pv .pvMini { position: absolute; left: -10px; bottom: 3px; width: 56px; height: 48px; z-index: 5; pointer-events: none; } /* v2.95 미니 도트는 액자 위 · 넓은 캔버스라 망토·꼬리가 안 잘림 */ .selc .pv .pvArt { position: relative; z-index: 2; } .selc .pv .pvFrame { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; z-index: 3; pointer-events: none; } /* v2.21 초상화 액자 */
      .chrCardBtn { position: absolute; top: 6px; left: 6px; z-index: 4; white-space: nowrap; display: flex; align-items: center; gap: 3px; padding: 1px 4px 1px 2px; cursor: pointer;
        font-family: 'Galmuri7'; font-size: 8px; line-height: 9px; color: var(--gold-l); background: #0d0a10; border: 1px solid #000; box-shadow: inset 0 0 0 1px var(--gold-d); }
      .chrCardBtn img { width: 9px; height: 7px; image-rendering: pixelated; }
      .chrCardBtn:hover { color: #1a1208; background: var(--gold-l); box-shadow: inset 0 0 0 1px #fff3b8; }

      #ovParchment, #ovChronicle { z-index: 45; }
      #ovParchment { background: rgba(5,3,8,.74); cursor: pointer; }
      .stWrap { display: flex; flex-direction: column; align-items: center; }
      .stHead { display: flex; flex-direction: column; align-items: center; margin-bottom: 8px; }
      .stNo { font-family: 'Galmuri7'; font-size: 8px; letter-spacing: 3px; color: var(--ac); text-shadow: 1px 0 0 #000, -1px 0 0 #000, 0 1px 0 #000, 0 -1px 0 #000; }
      .stTitle { margin-top: 3px; font-family: 'Galmuri11'; font-weight: bold; font-size: 24px; line-height: 28px; letter-spacing: 2px; color: var(--gold-l); white-space: nowrap;
        text-shadow: 2px 0 0 #000, -2px 0 0 #000, 0 2px 0 #000, 0 -2px 0 #000, 2px 2px 0 #000, 0 3px 0 var(--blood-d); }
      .stRule { position: relative; width: 240px; height: 5px; margin-top: 6px; background: linear-gradient(var(--gold-d), var(--gold-d)) 0 2px / 100% 1px no-repeat; }
      .stRule::before { content: ''; position: absolute; left: 50%; top: 0; width: 1px; height: 1px; margin-left: -1px; background: var(--ac);
        box-shadow: -1px 1px 0 var(--ac), 0 1px 0 #fff3b8, 1px 1px 0 var(--ac), -2px 2px 0 var(--ac), -1px 2px 0 #fff3b8, 0 2px 0 #fff3b8, 1px 2px 0 #fff3b8, 2px 2px 0 var(--ac),
          -1px 3px 0 var(--ac), 0 3px 0 #fff3b8, 1px 3px 0 var(--ac), 0 4px 0 var(--ac), -3px 2px 0 #000, 3px 2px 0 #000; }
      .stPaper { position: relative; width: 432px; padding: 14px 28px 24px 26px; /* v3.83 아래 여백 17→24: 오른쪽·아래 그림자 4px와 해진 가장자리만큼 위보다 좁아 보이던 것 */ background-repeat: no-repeat; image-rendering: pixelated; }
      .stCls { display: block; text-align: right; margin-bottom: 4px; font-family: 'Galmuri7'; font-size: 8px; color: #6e5232; }
      .stBody { display: flex; flex-direction: column; gap: 6px; }
      .stPara { position: relative; word-break: keep-all; font-family: 'Galmuri9'; font-size: 10px; line-height: 16px; color: #2a1a0e; }
      .stPara .rest { visibility: hidden; }
      .stPara.wait { visibility: hidden; }
      .stFoot { display: flex; justify-content: center; gap: 12px; margin-top: 7px; font-family: 'Galmuri7'; font-size: 8px; color: var(--quiet); }
      .stFoot > span { display: inline-flex; align-items: center; gap: 3px; }
      .stFoot #parchSkip { cursor: pointer; } .stFoot #parchSkip:hover { color: var(--ink); }
      .parchHL { color: #c0601a; } /* v3.20 양피지 · 진실 기록의 {강조} — 말주머니 강조색과 같음 */
      /* v3.83 커서를 글 흐름 밖(absolute)으로 — 커서 폭·줄바꿈 기회 때문에 글자가 찍힐 때마다 줄 수가 바뀌어 양피지 높이·위치가 요동치던 문제 */
      .stCaret { position: absolute; display: inline-block; width: 4px; height: 8px; margin: 4px 0 0 1px; background: #2a1a0e; animation: blink .6s steps(2) infinite; }

      .chrWin { width: 470px; height: 372px; display: flex; flex-direction: column; padding: 11px 14px 6px; }
      .chrTop { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 5px; border-bottom: 1px solid #3a2f40; }
      .chrTop h2 { margin: 0; }
      .chrTop .sub { font-family: 'Galmuri7'; font-size: 8px; color: var(--quiet); margin-top: 1px; }
      .chrPips { display: flex; align-items: center; gap: 3px; font-family: 'Galmuri7'; font-size: 8px; color: var(--quiet); }
      .chrPips i { width: 7px; height: 7px; background: #0b080d; border: 1px solid #000; box-shadow: inset 0 0 0 1px #3a2f40; }
      .chrPips i.on { background: var(--gold); box-shadow: inset 1px 1px 0 #fff3b8, inset -1px -1px 0 var(--gold-d); }
      .chrScroll { flex: 1; min-height: 0; overflow-y: auto; margin: 7px -6px 0 0; padding-right: 6px; }
      .chrScroll::-webkit-scrollbar { width: 4px; } .chrScroll::-webkit-scrollbar-track { background: #0b080d; } .chrScroll::-webkit-scrollbar-thumb { background: var(--gold-d); }
      .chrPro { word-break: keep-all; margin-bottom: 7px; padding: 5px 8px; font-family: 'Galmuri9'; font-size: 10px; line-height: 16px; color: var(--quiet);
        background: #120e15; border-left: 2px solid var(--gold-d); }
      .chrChap { margin-bottom: 6px; padding: 6px 8px 7px; background: #120e15; border: 1px solid #000; box-shadow: inset 0 0 0 1px #3a2f40; }
      .chrChapH { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; font-family: 'Galmuri9'; font-size: 10px; color: var(--gold-l); }
      .chrChapH .tag { font-family: 'Galmuri7'; font-size: 8px; line-height: 9px; padding: 0 3px; color: #1a1208; background: var(--gold-l); }
      .chrChapP { word-break: keep-all; margin: 0 0 5px; font-family: 'Galmuri9'; font-size: 10px; line-height: 16px; color: var(--ink); }
      .chrChapP:last-child { margin-bottom: 0; }
      .chrChap.locked { background: #0d0a10; box-shadow: inset 0 0 0 1px #241b2b; }
      .chrChap.locked .chrChapH { margin-bottom: 1px; color: var(--dim); }
      .chrChap.locked .chrChapH .tag { color: var(--dim); background: #241b2b; }
      .chrLockedMsg { font-family: 'Galmuri7'; font-size: 8px; color: var(--dim); }
      .chrWin .menu { flex-direction: row; justify-content: flex-end; margin-top: 2px; }
    `;
    document.head.appendChild(st);

    const ui = document.getElementById('ui');
    const pDiv = document.createElement('div');
    pDiv.id = 'ovParchment'; pDiv.className = 'ov';
    pDiv.innerHTML = `<div class="stWrap" id="parchBox">\n      <div class="stHead"><span class="stNo" id="parchNo"></span><div class="stTitle" id="parchStg"></div><div class="stRule"></div></div>\n      <div class="stPaper" id="parchPaper"><span class="stCls" id="parchCls"></span><div class="stBody" id="parchBody"></div></div>\n      <div class="stFoot"><span id="parchPrompt"></span><span id="parchSkip"><span class="key">ESC</span>${STR('story.notebook.top.h1')}</span></div>\n    </div>`;
    ui.appendChild(pDiv);

    const cDiv = document.createElement('div');
    cDiv.id = 'ovChronicle'; cDiv.className = 'ov';
    cDiv.innerHTML = `<div class="pf win chrWin" id="chrModal"></div>`;
    ui.appendChild(cDiv);

    pDiv.addEventListener('click', e => {
      if (e.target && e.target.closest && e.target.closest('#parchSkip')) closeStageParchment();
      else advanceStageParchment();
    });
    cDiv.addEventListener('click', e => {
      if (e.target === cDiv) closeChronicle();
    });
  })();


  // 입장 문구: 문단마다 한 글자씩 찍힌다 (칸 단위 등장 — 부드러운 페이드 없음)
  let parchState = null;

  const PARCH_CPS = 34, PARCH_AUTO = 2400;

  function showStageParchment(stage, cls) {
    const data = STAGE_PARCHMENT[stage];
    if (!data || !data[cls] || (G && G.dun && G.dun.forge)) {
      mode = 'play';
      banner(STG().n, STG().sub, true); // v2.51 목표 문구 없이 · v2.55 화면 가운데 · v3.23 상위 지명
      return;
    }
    mode = 'parchment';
    for (const k in pressed) pressed[k] = false;
    const C = CLASSES[cls], S0 = STAGES[stage];
    $('parchBox').style.setProperty('--ac', S0 && S0.ash ? `rgb(${S0.ash})` : 'var(--gold)');
    $('parchNo').textContent = STR('story.notebook.showStageParchment.1');
    $('parchStg').textContent = data.title;
    $('parchCls').textContent = `${C.name} · ${C.sub}`;
    { const hd = document.querySelector('#parchBox .stHead'); if (hd) { hd.querySelectorAll('.tvCard').forEach(e => e.remove()); for (const e of hd.children) e.style.display = 'none'; const c = titleCard(stage); c.className = 'tvCard'; hd.appendChild(c); } } // v5.14 진입 양피지 머리: 지역 타이틀 카드 (타이틀 서체 영문 + 한글 이름)
    const paras = data[cls];
    $('parchBody').style.minHeight = ''; // v3.98 여러 장 기록에서 고정한 높이를 풂
    $('parchBody').innerHTML = paras.map(t => `<div class="stPara wait"><span class="typed"></span><span class="rest">${parchPlain(t)}</span></div>`).join(''); // 자리를 미리 잡아 창 크기가 변하지 않게
    parchState = { stage, paras, total: paras.length, idx: -1, ch: 0, typing: false, tick: null, timer: null };
    parchPrompt();
    $('ovParchment').classList.add('on');
    bakeParchment();
    parchState.timer = setTimeout(() => advanceStageParchment(), 160);
  }

  // v2.58 진실 기록: 진입 문구와 같은 낱장 양피지 (머리글 · 제목 · 문단이 한 글자씩) — 닫으면 o.onClose
  function showTruthParchment(o) {
    mode = 'parchment';
    for (const k in pressed) pressed[k] = false;
    $('parchBox').style.setProperty('--ac', o.ac || 'var(--gold)'); { const hd = document.querySelector('#parchBox .stHead'); if (hd) { hd.querySelectorAll('.tvCard').forEach(e => e.remove()); for (const e of hd.children) e.style.display = ''; } } // v5.14 진실 기록 양피지는 원래 머리 그대로
    $('parchNo').textContent = o.no || '';
    $('parchStg').textContent = o.title || '';
    $('parchCls').textContent = '';
    const paras = o.paras, B = $('parchBody');
    B.style.minHeight = ''; $('ovParchment').classList.add('on');
    if (o.pages && o.pages.length) { let mh = 0; for (const pg of [paras, ...o.pages]) { B.innerHTML = pg.map(t => `<div class="stPara"><span class="rest">${parchPlain(t)}</span></div>`).join(''); mh = Math.max(mh, B.offsetHeight); } B.style.minHeight = mh + 'px'; } // v3.98 여러 장 기록: 가장 긴 장에 맞춰 종이 높이를 고정 (장을 넘겨도 제목 · 부문구가 움직이지 않게)
    B.innerHTML = paras.map(t => `<div class="stPara wait"><span class="typed"></span><span class="rest">${parchPlain(t)}</span></div>`).join('');
    parchState = { stage: 0, paras, total: paras.length, idx: -1, ch: 0, typing: false, tick: null, timer: null, truth: o };
    parchPrompt();
    bakeParchment();
    parchState.timer = setTimeout(() => advanceStageParchment(), 160);
  }

  // 도트 양피지 낱장: 창 크기 그대로 1:1 픽셀로 굽는다 (해진 네 변 · 디더 얼룩 · 그을린 모서리)
  function drawParchment(w, h, seed = 7) {
    const [c, g] = mkCanvas(w, h);
    let sd = seed * 9301 + 49297; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const GW = Math.ceil(w / 22) + 2, GH = Math.ceil(h / 16) + 2, grid = Array.from({ length: GW * GH }, rnd);
    const noise = (x, y, sx = 22, sy = 16) => { const fx = x / sx, fy = y / sy, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, q = (i, j) => grid[((iy + j) % GH) * GW + ((ix + i) % GW)];
      return (q(0, 0) * (1 - tx) + q(1, 0) * tx) * (1 - ty) + (q(0, 1) * (1 - tx) + q(1, 1) * tx) * ty; };
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const TONE = ['#ddc9a0', '#cdb68a', '#bba275', '#a48a5e'], EDGE = '#8a6c44', BURN = '#5e4228', OUT = '#24160c', SH = '#050307';
    const x0 = 1, x1 = w - 5, y0 = 1, y1 = h - 5; // 종이 영역 (오른쪽·아래 3px은 그림자)
    // 해진 가장자리: 네 변 모두 줄마다 0~2px 안쪽으로 들어감 (걸음마다 1칸씩만)
    const walk = n => { const o = []; let v = 1; for (let i = 0; i < n; i++) { if (rnd() < 0.3) v = Math.max(0, Math.min(2, v + (rnd() < 0.5 ? -1 : 1))); o[i] = v; } return o; };
    const Lw = walk(h), Rw = walk(h), Tw = walk(w), Bw = walk(w);
    const inside = (x, y) => x >= x0 + Lw[y] && x <= x1 - Rw[y] && y >= y0 + Tw[x] && y <= y1 - Bw[x];
    const edgeD = (x, y) => Math.min(x - x0 - Lw[y], x1 - Rw[y] - x, y - y0 - Tw[x], y1 - Bw[x] - y);
    const burnC = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].filter(() => rnd() < 0.45); // 그을린 모서리
    if (!burnC.length) burnC.push([x1, y1]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) px(x + 3, y + 3, SH);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue;
      const d = edgeD(x, y), bay = BAY[(y & 3) * 4 + (x & 3)] / 16;
      let v = noise(x, y) * 2.1 + noise(x + 97, y + 53, 7, 6) * 0.7 - 0.4; // 0~3 톤 (큰 얼룩 + 잔결)
      let col = TONE[Math.max(0, Math.min(3, Math.floor(v + bay)))];
      if (d === 0) col = OUT; else if (d === 1) col = EDGE; else if (d === 2 && bay < 0.5) col = EDGE;
      for (const [bx, by] of burnC) { const k = Math.hypot((x - bx) / 34, (y - by) / 20); if (d > 0 && k < 1) { if (k < 0.45) col = k < 0.25 ? OUT : BURN; else if (bay > (k - 0.45) / 0.55) col = k < 0.7 ? BURN : EDGE; } }
      if (d > 2 && rnd() < 0.006) col = TONE[3]; // 섬유 반점
      px(x, y, col);
    }
    return c.toDataURL();
  }

  function bakeParchment() {
    const el = $('parchPaper'); if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    el.style.backgroundImage = `url(${drawParchment(w, h, (parchState && parchState.stage || 1) * 13 + 5)})`;
    el.style.backgroundSize = `${w}px ${h}px`;
  }

  function parchPrompt() {
    const P = parchState; if (!P) return;
    const last = P.idx >= P.total - 1 && !P.typing && !(P.truth && P.truth.pages && (P.pg || 0) < P.truth.pages.length); // v3.75 다음 장이 남았으면 넘기기
    $('parchPrompt').innerHTML = `<span class="key go">F</span>${last ? (P.truth ? STR('story.notebook.parchPrompt.1') : STR('story.notebook.parchPrompt.2')) : STR('story.notebook.parchPrompt.3')}`; // v2.62 F 키 캡 통일 · 뒤 내용이 있으면 넘기기
    $('parchSkip').style.display = P.truth ? 'none' : '';
  }

  // v3.20 양피지 문단의 {강조}(해 · 낮 등): 말주머니와 같은 주황색 — 찍히는 글자 수는 괄호를 뺀 글자로 셈
  function parchPlain(s) { return String(__T(s)).replace(/[{}]/g, ''); }
 // v4.25 영어면 번역문 기준으로 찍음
  function parchHL(raw, n) { raw = __T(raw); let out = '', k = 0, on = false; for (const ch of String(raw)) { if (ch === '{') { on = true; continue; } if (ch === '}') { on = false; continue; } if (k >= n) break; out += on ? `<span class="parchHL">${ch}</span>` : ch; k++; } return out; }

  function parchPaint() {
    const P = parchState, node = $('parchBody').children[P.idx]; if (!node) return;
    const t = P.paras[P.idx];
    node.querySelector('.typed').innerHTML = parchHL(t, P.ch) + (P.typing ? '<i class="stCaret"></i>' : '');
    node.querySelector('.rest').textContent = parchPlain(t).slice(P.ch);
  }

  function parchStopTimers() { const P = parchState; if (!P) return; clearInterval(P.tick); P.tick = null; clearTimeout(P.timer); P.timer = null; }

  function parchFinishLine() {
    const P = parchState; parchStopTimers();
    P.typing = false; P.ch = parchPlain(P.paras[P.idx]).length; parchPaint(); parchPrompt();
    if (P.idx < P.total - 1) P.timer = setTimeout(() => advanceStageParchment(), PARCH_AUTO);
  }

  function advanceStageParchment() {
    const P = parchState;
    if (!P) return;
    if (P.typing) { parchFinishLine(); return; } // 찍히는 중이면 그 문단을 마저 보여준다
    parchStopTimers();
    if (P.idx >= P.total - 1) {
      // v3.75 여러 장 양피지: o.pages = [[문단…], …] — 마지막 문단 뒤 F를 누르면 다음 장으로 넘김 (종이를 새로 굽고 첫 문단부터 다시 찍음)
      const more = P.truth && P.truth.pages, pg = P.pg || 0;
      if (more && pg < more.length) { P.pg = pg + 1; P.paras = more[pg]; P.total = P.paras.length; P.idx = -1; P.stage = pg + 2;
        $('parchBody').innerHTML = P.paras.map(t => `<div class="stPara wait"><span class="typed"></span><span class="rest">${parchPlain(t)}</span></div>`).join('');
        bakeParchment(); sfx('denCard'); parchPrompt(); P.timer = setTimeout(() => advanceStageParchment(), 260); return; }
      closeStageParchment(); return; }
    const nodes = $('parchBody').children;
    if (nodes[P.idx]) nodes[P.idx].classList.remove('cur');
    P.idx++; P.ch = 0; P.typing = true;
    nodes[P.idx].classList.remove('wait'); nodes[P.idx].classList.add('cur');
    sfx('blip', 0.9);
    parchPaint(); parchPrompt();
    P.tick = setInterval(() => {
      if (parchState !== P) return;
      P.ch = Math.min(parchPlain(P.paras[P.idx]).length, P.ch + 1);
      if (P.ch >= parchPlain(P.paras[P.idx]).length) parchFinishLine(); else parchPaint();
    }, 1000 / PARCH_CPS);
  }


  function closeStageParchment() {
    if (!parchState) return;
    parchStopTimers();
    const stg = parchState.stage, tr = parchState.truth;
    parchState = null;
    $('ovParchment').classList.remove('on');
    for (const k in pressed) pressed[k] = false;
    mode = 'play';
    sfx('select');
    if (tr) { if (tr.onClose) tr.onClose(); return; } // v2.58 진실 기록
    banner(STG().n, STG().sub, true); // v2.55 화면 가운데 · v3.23 상위 지명
  }


  function openChronicle(cls) {
    const D = CHRONICLE_DATA[cls];
    if (!D) return;
    const cnt = chronicleCount(cls), C = CLASSES[cls];
    const tru = !!(SAVE.chronicle && SAVE.chronicle[cls] && SAVE.chronicle[cls].true);
    const chapHtml = ['normal', 'true'].map(k => { // v4.58 둘째 장: 진엔딩 전기
      const ch = D.endings[k];
      if (!ch) return '';
      if (k === 'true' ? tru : cnt) {
        return `<div class="chrChap"><div class="chrChapH"><span>${ch.title}</span><span class="tag">${STR('story.notebook.openChronicle.h1')}</span></div>${ch.text.map(p => `<p class="chrChapP">${p}</p>`).join('')}</div>`;
      }
      return `<div class="chrChap locked"><div class="chrChapH"><span>${k === 'true' ? STR('story.notebook.openChronicle.h6') : ch.title}</span><span class="tag">${STR('story.notebook.openChronicle.h2')}</span></div><div class="chrLockedMsg">${STR('story.notebook.openChronicle.h3')}</div></div>`;
    }).join('');

    $('chrModal').innerHTML = `\n      <div class="chrTop">\n        <div><h2>${STR('story.notebook.openChronicle.h4', C ? C.name : D.title)}</h2><div class="sub">${C ? C.sub : ''}</div></div>\n      </div>\n      <div class="chrScroll"><div class="chrPro">${D.prologue}</div>${chapHtml}</div>\n      <div class="menu"><button class="mi sel" id="btnChrClose">${STR('story.notebook.openChronicle.h5')}<span class="key kc">ESC</span></button></div>\n    `;
    $('btnChrClose').addEventListener('click', closeChronicle);
    $('ovChronicle').classList.add('on');
    sfx('select');
  }

  function closeChronicle() {
    $('ovChronicle').classList.remove('on');
    sfx('blip');
  }


  addEventListener('keydown', e => {
    const k = keyName(e).toLowerCase();
    if ($('ovChronicle') && $('ovChronicle').classList.contains('on')) {
      if (k === 'escape') { e.stopImmediatePropagation(); closeChronicle(); }
      return;
    }
    if (mode === 'parchment' && parchState) {
      e.stopImmediatePropagation();
      if (k === 'escape') { if (!parchState.truth) closeStageParchment(); }
      else if (k === ' ' || k === 'f' || k === 'enter') advanceStageParchment();
    }
  }, true);

;



'use strict';

// 잿빛 왕관 원정대 — 74_notebook.js : v3.80 원정 수첩 (시안 _시안/원정수첩_시안02.html) · 메모 색연필 밑줄 (시안 _시안/원정수첩_메모_색연필_시안03 · 밑줄은 일자)
//  · 주인공이 대화로 「들은 것」을 그대로 적어 두는 수첩 — 힌트 · 진행 상태 · 빈칸 없음 (기억하기 위한 기능)
//  · 여는 방법: N 키 · 인벤토리(I) 아래 「원정 수첩」 단추 · 닫기: N / ESC
//  · 탭: N번째 밤(이번 판에 들은 것) · 소문(음유시인 · 정보원) · 진실 기록(양피지 · 판이 바뀌어도 남음, F로 다시 펼침) · 해(「해」가 나온 말)
//  · 적는 곳: TRUTH.talk(11d) 시작 · 엠브라즈 대화(36_ruin)가 끝날 때 → NOTEBOOK.heard(lines) · 아래 TITLE 표에 있는 대화만 적음
const NOTEBOOK = (() => {
  const POR = {"kirk": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAOCAYAAAAi2ky3AAABTklEQVR4AYSRIUtDcRTFjy8YDCIGMYgMk8Egpn2C4ScwmPwGwoKIwWAQMYiWZfOyQRaMsiDDYBDDeIhZxLC6vd9l5+394Y2Nd94999zzP+/yX6Y5v9X1lXEd5thVG0TA1+BFVZzc7AswU80vYwA8g3PAvetF6y5o86ghPNEULziIjTxEcMh1ry2j8CdP1Q9nmP3/jpb63VwIABE8NCUAJ5DKVrsHa9DSz1kyYiMIAghX8TrtS6Cg8RAGPgd/0eMFnEWIIAgCeDx/p9Vl61bwKtAYOgA/PSiDaAwOX/XO4l/izgw0e7hPc2oSxHBv+1DgrbOp4+WNANyo2yYJckhja0dG+372HWt8BC8gwAgnIutbXFQJw885eyOIS+NeLLqyRXUr61T8nIODCIIY+c8wqGs00xca4dM2KWUQ6R/fzwL5sBv16bUTFc3csyRF0gQAAP//59qnzgAAAAZJREFUAwAL8Me54qHVHgAAAABJRU5ErkJggg==", "owl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAAPCAYAAAARZmTlAAACHElEQVR4AYSTTUhUURiGX4cImWCIGFyEoIsICZGBZhG0GSpaRQnSrFrprqKfTa2y27SIIoiiwkXTIqRCUESkhdggIoPEKBE0TEY/xiAhg4mkiwjqPmc6l9NV78h9zne+9/t5nb+YGvztiif+RLU0qjMbacKCnlRSRJrDoG9XpwbMRJrQ0NmelF3EkAs6dfpc6Dl1IK65wgPzD25rQiNLGGbR9e4OhUGnjk4/960ITGhysc29uTuyWI1oNSJ5mExnsw4euaD1jbUmY8LywgtPLgydu3qeoB1VT13pbmOGwGKr2ZwI7LqX3aPLQyvGAC2GOHzthH6US/9B0aU8mjJp9njcRA6rcY8ixsvpuTmuMAw9uv1Qn97P63erZ/g542li6islk6OTPO2/QjAfMpfTuUFCgHm7yPKXMnJBG35b05dbTzR55qxhdmBZiUrc3K3W1nVSN0Yr+jiU1WsvrWrllT687Gc8MA1MjOofh/av+Wf96WuJq/h9RbnmFj3el9pE37tqsPxb+bN67xbrg/55MZP0z/qzyWR2IVGv+Gd+eUOT7R1Ktu71s60flruVw+ljbmrugUmxtCAXqnz/F9/Mq1ZdIm3IyNiAINwYmORnluRCI+810WVuZNxNddQraezfl2F1+pnA5rbRmKz7P5gozKspTKjmw+D04PMmzNp27xTcn6oZMwyBHNhJvzHh0ojF1V8Ct48c0FgYBh3+AgAA//9xKNqIAAAABklEQVQDADOcLT5BvjrxAAAAAElFTkSuQmCC", "prs": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA8AAAAMCAYAAAC9QufkAAAAt0lEQVR4XmNkwAK4ufj+owt//faJEZtaFADSGB4Q///bp3dwDOJjM5CgRpghBA0AmQ5SDKNhGkH8a+cvYdjOhM0fr188AAuHeHiAaRgfHcA1g0z3cQtEkV+zYwcKHySP7HcMmz+fuoQ1UIXfvsNtMwzcvnYHwwCQgSBxdACOO5iTt+xaD5bf2dHHoKqlgmKge0URmI8S37B4RfYLiI2OsfoFpghZEiSWFRYAFkNmEwWQDcRmOAwAAPibhedyYTu4AAAAAElFTkSuQmCC", "dw": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA0AAAANCAYAAABy6+R8AAAA3ElEQVR4XmNgYGBg4Obi+w/CIDYugKIGxPmwYMX/F4ujcGoEqQHJg9SB2Cwgkx/cuMMgoQ2xA5+NIHUgwAhTeHemDz7XgYFy+haGr98+MTKBTEbWAJJABsh8kDqQeiaQAuGAHrg6fy0hMJvjrx+YhvGR1TGCA+LlDbimtxtKwOwXV7UYJLSvoSgGAQFxDUxNhABIE9h5MNNB4OvRUyj6kPknu8PAcmBNyBq5rc1QNMH4yAYzgYIQFkLIEsgAJH7n9iMG955L4CCHy4EDZMcGcIyjY5g4hn/xpT90OQBdfG4PGKR6gQAAAABJRU5ErkJggg==", "krug": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAfCAYAAADwbH0HAAADt0lEQVR4AbSWT0hUURTGTyLRHxESMSgpFy1CokW5lhCiP7QQpoIktEVZtKiQkJjEhQspCfuzKmtRBrYoRSS0DNRyUYmFhIVKyFiThMkIMSMW0tTv5nncefNeM6UJ35xzz/2+8917593nZIjP3+pV2fG7hYXx8ty8OLkPLakMFx0gTyIsFJKMIYPrBfnyZGpadublLlD/LqClB72AW51gDAEyQNg6O+fmpxzHZr8uOxEKOwsOrFoh9KO3LXaMmZh41yl7OpvMTtWUBdiCdHN0ugB60hsP1RtjCkw0NlwydUxZOdDcTKT5YeswV9npIyWCF2NjTDI4OCjFJTtkY+FeQUgN2DnjdKE6Ij21v+odYy38z/isp89pn8HWOeaioiIJlNcm7NZhLTJh1/Suqj4reOGZsGP7O1ikV4IcIwz1GWLSMXZ/B0wuJdz9MzgGvnyOGiylmd2L3gAvPJ0dK4kj4Wh0vNhIL3q6+yQYcxygtbnO3DdEbkG6Y7SAXvQEtjbB2J5glQCxwp73ypVHRAvsK2RrjDFnztnrhE1GzNNOpKFy3JE55cHVeV5KmuOBF2NjTEKBu0Zukxlz//QqYOAFN48x0E3QGw9qwDFmwAQEJVMDmIaj6ySw/7DcaGp2MDo27uTUq2pbBB4aBZugJ721RkwwpgDh6u0e887maKix4/ysSVLp7u52EAzWOjl1CMpDC7xM4SUZU8RcgRiwmP6R+wJG5jsFRDe8MJFcAQ++3YfcDU9jN2lX1SZT6spcKyuHZuRlSKQ5lCX1Pd9NjD4IOzWIyif3wx+NeYjY+ePG90ZftiYqm6u3SqzjkWwf+iDBkuUmDkwOS6Akx4whwkeHnrEXfI0RcS2IvAS8xBh41eGjU70Xx9cY8oGDlUIT3rHE0d6IYFZcsVs4TkX5lTJTZw6e8muDNbTxhK8xRzUwHJaLDU2irzuuDMj/lNgLw7JDx8zVYgZ+R1u73Gl/7fv/3deYo6oo3SaYt3Z9lOm5AnrK8cpyCa8XaTp6TeYfRkyNnbfcuylPe/sNDy6m6OljSK4PX2N2jBh+8fMuaRupM2AMKm+dksx9OcZcF/Dqc6vhxOuDUP5txygxJ4LweEQA+Y83Manfkm123XDu90lQn/kScziMbT1jG747tknkb9sjAnh4Llw+L6HMUvPdE0/WnDEP4dTwN8OBnwoZqQismt/GRLgtHWMCAr9+GCoYA+bh2XxqXkhpjIhmRDDY1yaAXOuMATWgdXI/pGVsiyemZwWkqtnzXvlPAAAA///t5NaDAAAABklEQVQDAH6zbG0A0cXGAAAAAElFTkSuQmCC", "bal": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAARCAYAAAAyhueAAAAB50lEQVR4Xo2UTShEURTHz2jkK0zCkEYhhpGahdHMgsKKbLCapJSFrZpiY4lQs2FloRQ1i/GxkWxQLIjNRAgTZcIQLx9jEEX/y33ue/Pe5F/Tvffc//3NuefcGSINJRqTvvARt/haPXKJZxK0oFBbS7cCcLrkZmv1CC/i8HMZ9KDcuLA0xSwzfRUx1s6xIzkB+D4+3xlPF8ozyMu1UPg2RK7qJrKW2hTgaZ+X+D4H/gsKGKQGigJchOrWFNf/DxDqcnvk+kNGvZpCwbM9Mj3e0ETDIrn9DqX14oh8nkhsPF5NkamtzEGZGdns6uGbC8ozF8pgcY35ypo/fqPENyqCtcSBkGb3AZuvqaXgncRM/WcHMqewoJzMOfnyejewrvgOze5zINS+s8mKz4XuAmqzVlFP6gBNRgfpXrpjYLUPcN1GNVqW/6C/MwAtNiv1HA7QsNTLolo+9qR4lrMnQXb10eJKuppLYL+Y1VCzDEeGocNjNnJhHz7v+CW5UtIZK+6TgnB1aKjDQM462Edogoy0vRGmzsDfviiD2JxtSSJnVlZMk9Ewh72exVFHcd5qyqfztxcqSUujq2iEtl6ff6CcAsPiw7Xm0yktqmLx0/N9xRyyJ2dQ4O1JPseg/DmIc1Hq/1ZROKtmfAMNOeioeiVKoQAAAABJRU5ErkJggg==", "gor": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACEAAAAXCAYAAACFxybfAAACtklEQVR4Xp1VPWhTURQ+DUFEOoQ2BDEdMhQrHYpKoAVDkLhn6CAdCkqHUtChSOkkuGQKHboI4iAIRUqQDEWKDpYSnhDhoSIU0lKkQ+wQ+uAhoiCFyHfCiffd93efHzzeffedv3vOd84dIQ1XLmT6+h5w+scdCdqPQmJbUMDTd4/7nbfb/JYH3/LfJBCRhZ6JrRSMQul7z6a9nWc+H4dtm6bmioT/eMJOJxBbkA0CbMGPaislSiogCOc6sBcViG4LdoJsCMRWGhtyWijlc35FCAcFZYJKdcUn5suScEDqHmQYJ9Rrq5dF+KRyKax0qizsciaC0qYCnVGprjBvoqBmCxmI6ihVNi0fcUpSNrWe+VxxmLkgUodBP1Q6Lgsq3PQEdZoP6d7Tz/Tx/Qdq7r6h2Tu3eO0S8frlgxvUyyx4uiVuxqSSEK61Z7EDOJ3NvmZHWAP4xloPIKqbBIkyMdNuU2F9gei8S07jnCZpe2jIIaJMuUvVcoGmRi/S5kY4e0BMtXwptCSeqJRB6evaIi1Z+8ydk/o/5yqyLYv/5yv3CfJRkFkE38b3AQJ5UbrNdh+19ungd4ecJ7Whn3J9y7M3s7HF/2TGqPNC7bL/CqI4NxF5wvH1VXLqmxwEsiuplwaQwShDETI8J5LirFwKnYQIQIW0o+5DLX+icoihpcvTtLp402O3sdOh2pF3mMW1poBv0TjoN2NpMkd2u8tq48uDu+Zu9Ro9vjpYm964xkFIAKilOlPADQTgPLd9gaDekEUbxl39gBEn3s2vsVOQTToEkADwFkhJ0K6SrTgYBWEd9+hb7yfbwqy4filD9OnLoAyuRY1XGNpegCOnP37F+WcYEVNSKkTD93y2EOigeXYybE0ImJDTKBNBhqbHshyE2hEgJvZrR3bspaXCKBM6dLLJUFLlTDIg+Av9KNzBzkdlkgAAAABJRU5ErkJggg==", "zak": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAiCAYAAAA3WXuFAAAEX0lEQVR4AbSWTWhUVxTHT7KwpWSR1lSk4yKEIYa2hNAK7SKEErKQOoSQRSkltGK7abTtUFIJrcVRggTJwo/oQhBUgkgWQUTcKEFCEBdRRFRMCJKFERE/shCJbuL9HXMe992ZN8nMxPD+73yf85/zbt5MtbzHv8/W1S4BG+Hr5gvleyHEYDD/ZEoAOjA9JOHba0qIoYDBQAc9XlBSke2c5ACn5l0xQklJeVWBgzrA0PnbVyS1YYuII6JwudNnL4hBc7zNuXDsighpw9cvBBnLWMEg34ZAINXcIfOuD5LS6fEJRAQjhoM66tENSggnTaZv3DX/qqTWuU8bJp8+fDJGKoxjQwwZQgmFzpJt7/GUUgupcEtlE4q2A5llFvaYlk0V7dn9MjxwRpDqCG4hqWpt7J655Y1fm1zxHGkNj2qZDEQAPQ4cHEIoOAYoR7vqEUoqiZgmuFv1ozcLVakPPnZq6RckAD1A2IG+3XX18sf5OUESJ68YqYKPbDVbojlgAJKt+dvBBx68WhADNqAmJGVnqSAhiowUg7B90JB3DZI4KESGmoaPauWWIwXIx1cI1k8Jkch6N3/9RSwXUoCBIUjEBxGAbfjlr1+FfmYjmYE0YIdbIqaEUEigSUiKGKRCQAIQ9+GT4dyMPZ0Tevs5puOHlP+fFhEiiYQkUsTBcGeP/N2RQc2DkaFPXrCIY/NPnVE0RggvzYwU2wL4DUevZU1VCQkDddRrwN04zE6s6oqdobCCpjQ3HBkaFsPO/utSv3WrjJw9p7AcJHX04mzxuFY6yOSGyNuQJVjzru4f1XWs/0OVdrt84ktVP29x3+xOs3ynlnRRZ9uhMJEQn9LIkLhzcBERAbuxIa02pMhXo4wbpKwskRAJMw9mEVJMGilNdDeItbh3z1iR/y6XlngVJETTbF+/Fh0b/FYlpC6P9kTkQv/YpYvRdyAvQy0q45ZHCDI0/6c3I/duTUmqMSt9NTWybmZWnp2YknMdTYptLTmV2OR801Qr9iHK4BGV5BEiMjE+KamG1tgLbe7lgqzft4ew4owj3HZwJPKR39beqrFyHxfFMUK2nUNDg8RiqK+plWd7B2K+id09su3Td4+Ug9n9fabiLcUIMY3tIBmANPz5VYus352V5qGRCNhsynKQtiX0chAjBAm2g/Sb7Zi8KuD/5p9lT+OWCLw/IEg+2+VlyJaw/fpS9BghCv1mpzY2LekQ9yOLWGt6g/zQ2aQYmJnSH13EIUN8LZBHyJoyJLOjQ3LbW4VDOj6c0y0dGrkpoxfuy4FPNsqu3HaN3e7rEUCe1ZcrEwl5DVVt35UTXnjpN8/l4sNZGV1cFHwa9G7+hj33qtWihNiEnRE6Zjal5VXdJkECfIAcctErRSIhPunvbTXRu4jDzDDOTu+dK1VIfIBcbCQ5lSCREE2rjp+vQgJIABs6/9t3gg2Imx+9EhQlVKjxUm/XEn6fLPZaIZHQv3VpHRzK/0bv6OzQb7YGK7i9BQAA///A5OhUAAAABklEQVQDACpBajpRq5lcAAAAAElFTkSuQmCC", "utu": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAqCAYAAADS4VmSAAAEJklEQVR4AcyXT0hUQRzHf3aIqAgpCWk9SAhFgUR46OBBwlNJhHQrCiJCpCIiOtgfKkIiPEQH8bQgFISEhIhUmIissMISIhoaEhJtLCK1RIgUZO8zu7/H7NvZt4vuQsL3/f7NzPc782bmrVsk5G/f1ur1kHJZSgUFQJ5cTgi2LEwFBikooED7sqedAph1cma07GSuAZ0C7IYIQZCdK6efJwAySMtJEjZWjoAc8tpqkVTa9EUQNROU+ZEj4NvvdFWksTWPghy1vEIZEjkC/PG82V89dMaElSSHwC2ACvCEYCqJcAGVZM6O/X8KOFnfKoMrSxLZ2ySV2nzZBRDnCuzf7h1Br0WlyT0KtwAKQXAP2AjWNxo7V8AeTEn5MtrQvN12I36oAEiUVH6tiY3qvyJjQ32b/lyHCoDcJw1Mb24pJu1tHZsWkSOAGR/xNiAnwCcPEGt4uL5ZECFfUpsSkSOAwfUE4AOIFMSA2Lb4LjAh4KppLk+AFjZiIbOR/Lkoyc+x0H1SVMCc964RoxZ/sPc+JvMKjJd5KCGkmYzIwkjml5UK07zaggK4BWXnNtPOJmf5D5xo9cmPX7kvx091mHb6UFLii9e6MaLiVAiWQkEB3IK2CAaFnE742Mj+Zn9gYheiz7r8tPazxfgCUKQnAHJi09M7/xAza2JWo70z8wqIgQ6MXyq0jy+AjnoCIOcYAmYJKSKClj793nF8eOupdO+ulbO1TdLfdEbsOH6vT1q8ox1sR57+OQJIAIgX4gkBgyPDMjWfluibjJ3788OPaftubU3uPbkuXd9ThHIh8cqPX6QScuxhh4yvpuWCt5m1nebp4BQAMRtraGJJJsZitPMx9X7S93EYDAtsn7gUOAVAzj542vNYGuNxSXf3SMPYyzyUQmC30RNh55wCIGcfRJtbpOlYndyYGJc9D+7Y/Zx+v7cfnIVs0j4R2VTm9wBkegK0YNu5lYREdhyUxp7nOdA2rplprZj1V0BPABsQQXS8GBs3hHcbz8vMzXN5oA3QmbHROAXkFMWsL0AbmsvHCxACPFeunzuKKQmcgpIaZhvlCSAPMSeh/2AboSTiX43dyKPY63EKeNt+U2omYv7ZVmJbyHA085Fh49kXD6/Aji9X7w6/iHjf7TX1wo8Qdj9kscVlGRiaxzV49mFazvcOCxZi/AHvAqK46YsIUpucOJr6KI8+Jcz/BMTT3k3WVtcgYLWmzlh8BNiXj/rFlp1+ii04kGAVxGC98/Q6OXwsQFjn7GgVltgFPRWuWjBnBASTGlf1vq5SH1KgYpKXWrQUavUrGmyk+VABwU7Euiq2OB2Muo3Irgbha6o5fTWaZzIFBXTVNJjlD9rbA7NmPPIMoIOZZPahgqiDbFomF8eMSw4QFBTQvbJolr+YZSCFimHW5CAA+FrDJ6f4BwAA//+YOfUiAAAABklEQVQDAFtmYV4WAXJKAAAAAElFTkSuQmCC"}; // 게임 도트 그대로 (1칸 = 1px 원본 → 화면에서 2배)
  const WHO = { kirk: [STR('story.notebook.WHO.kirk.0'), STR('story.notebook.WHO.kirk.1'), ['kirk']], owl: [STR('story.notebook.WHO.owl.0'), STR('story.notebook.WHO.owl.1'), ['owl']], inf: ['PRS-22 · DW-5000', STR('story.notebook.WHO.inf.1'), ['prs', 'dw']], krug: [STR('story.notebook.WHO.krug.0'), STR('story.notebook.WHO.krug.1'), ['krug']], bal: [STR('story.notebook.WHO.bal.0'), STR('story.notebook.WHO.bal.1'), ['bal']], cult: [STR('story.notebook.WHO.cult.0'), STR('story.notebook.WHO.cult.1'), []] /* v3.84 교주가 남긴 덩어리 (초상 없음 · 주인공 혼잣말) */, anc: [STR('story.notebook.WHO.anc.0'), STR('story.notebook.WHO.anc.1'), ['gor']] /* v3.53 초상은 고르마크 하나만 대표로 (셋을 넣으면 화면이 깨짐) */, emb: [STR('story.notebook.WHO.emb.0'), STR('story.notebook.WHO.emb.1'), []], doc: ['', '', []] };
  const NPC = { kirk: 'kirk', owl: 'owl', prs: 'inf', dw: 'inf', krug: 'krug', bal: 'bal', zak: 'anc', gor: 'anc', utu: 'anc', emb: 'emb', cult: 'cult' };
  const SPK = { prs: 'PRS-22', dw: 'DW-5000', zak: STR('story.notebook.SPK.zak'), gor: STR('story.notebook.SPK.gor'), utu: STR('story.notebook.SPK.utu') }; // 여럿이 말하는 장면만 이름표
  const TITLE = [ // [누가, 대사 속 글귀, 수첩 제목]
    ['owl', STR_KO['story.notebook.TITLE.0.1'], STR('story.notebook.TITLE.0.2')], ['owl', STR_KO['story.notebook.TITLE.1.1'], STR('story.notebook.TITLE.1.2')], ['owl', STR_KO['story.notebook.TITLE.2.1'], STR('story.notebook.TITLE.2.2')], ['owl', STR_KO['story.notebook.TITLE.3.1'], STR('story.notebook.TITLE.3.2')],
    ['kirk', STR_KO['story.notebook.TITLE.4.1'], STR('story.notebook.TITLE.4.2')], ['kirk', STR_KO['story.notebook.TITLE.5.1'], STR('story.notebook.TITLE.5.2')], ['kirk', STR_KO['story.notebook.TITLE.6.1'], STR('story.notebook.TITLE.6.2')], ['kirk', STR_KO['story.notebook.TITLE.7.1'], STR('story.notebook.TITLE.7.2')],
    ['inf', STR_KO['story.notebook.TITLE.8.1'], STR('story.notebook.TITLE.8.2')], ['inf', STR_KO['story.notebook.TITLE.9.1'], STR('story.notebook.TITLE.9.2')], ['inf', STR_KO['story.notebook.TITLE.10.1'], STR('story.notebook.TITLE.10.2')], ['inf', STR_KO['story.notebook.TITLE.11.1'], STR('story.notebook.TITLE.11.2')],
    ['krug', STR_KO['story.notebook.TITLE.12.1'], STR('story.notebook.TITLE.12.2')], ['krug', STR_KO['story.notebook.TITLE.13.1'], STR('story.notebook.TITLE.13.2')], ['bal', STR_KO['story.notebook.TITLE.14.1'], STR('story.notebook.TITLE.14.2')],
    ['anc', STR_KO['story.notebook.TITLE.15.1'], STR('story.notebook.TITLE.15.2')], ['anc', STR_KO['story.notebook.TITLE.16.1'], STR('story.notebook.TITLE.16.2')],
    ['emb', STR_KO['story.notebook.TITLE.17.1'], STR('story.notebook.TITLE.17.2')], ['emb', STR_KO['story.notebook.TITLE.18.1'], STR('story.notebook.TITLE.18.2')],
    /* v3.84 */ ['cult', STR_KO['story.notebook.TITLE.19.1'], STR('story.notebook.TITLE.19.2')], ['cult', STR_KO['story.notebook.TITLE.20.1'], STR('story.notebook.TITLE.20.2')], ['cult', STR_KO['story.notebook.TITLE.21.1'], STR('story.notebook.TITLE.21.2')], ['cult', STR_KO['story.notebook.TITLE.22.1'], STR('story.notebook.TITLE.22.2')], ['cult', STR_KO['story.notebook.TITLE.23.1'], STR('story.notebook.TITLE.23.2')],
    ['emb', STR_KO['story.notebook.TITLE.24.1'], STR('story.notebook.TITLE.24.2')], ['emb', STR_KO['story.notebook.TITLE.25.1'], STR('story.notebook.TITLE.25.2')], ['emb', STR_KO['story.notebook.TITLE.26.1'], STR('story.notebook.TITLE.26.2')], ['emb', STR_KO['story.notebook.TITLE.27.1'], STR('story.notebook.TITLE.27.2')], ['emb', STR_KO['story.notebook.TITLE.28.1'], STR('story.notebook.TITLE.28.2')], ['emb', STR_KO['story.notebook.TITLE.29.1'], STR('story.notebook.TITLE.29.2')], ['emb', STR_KO['story.notebook.TITLE.30.1'], STR('story.notebook.TITLE.30.2')]];
  // 수첩 오른쪽 아래 메모 — 완벽한 실마리가 아니라 「무엇을 해 볼까」 정도만 (제목 기준)
  const MEMO = { '시큼한 점액 냄새': STR('story.notebook.MEMO.k0'), '성채 벽의 그림': STR('story.notebook.MEMO.k1'), '결투의 장소': STR('story.notebook.MEMO.k2'), '제단의 바람 소리': STR('story.notebook.MEMO.k3'),
    '구덩이의 고블린': STR('story.notebook.MEMO.k4'), '초록 왕의 배 속': STR('story.notebook.MEMO.k5'), '{해}, 안 떠': STR('story.notebook.MEMO.k6'), '녹아 버린 책': STR('story.notebook.MEMO.k7'),
    '정령의 불씨': STR('story.notebook.MEMO.k8'), '쪼개진 기사단 인장': STR('story.notebook.MEMO.k9'), '전사의 엄니': STR('story.notebook.MEMO.k10'), '붉은 보석': STR('story.notebook.MEMO.k11'),
    '약속의 결투': STR('story.notebook.MEMO.k12'), '크루가쉬의 마지막 말': STR('story.notebook.MEMO.k13'), '해방': STR('story.notebook.MEMO.k14'),
    '선조의 바람': STR('story.notebook.MEMO.k15'), '답하지 못한 선조': STR('story.notebook.MEMO.k16'), '엠브라즈의 부탁': STR('story.notebook.MEMO.k17'), '근원을 끊어 달라': STR('story.notebook.MEMO.k18'),
    '용혈 덩어리': STR('story.notebook.MEMO.k19'), '비늘을 삼킨 자': STR('story.notebook.MEMO.k20'), '{해}와 {낮}': STR('story.notebook.MEMO.k21'), '애쉬른': STR('story.notebook.MEMO.k22'), '봉인된 용': STR('story.notebook.MEMO.k23'), '{낮}의 세계로 가는 길': STR('story.notebook.MEMO.k24'), '태양석의 재료': STR('story.notebook.MEMO.k25'), '태양석': STR('story.notebook.MEMO.k26') };
  // 색연필 밑줄 칠 낱말 (제목 기준) — [낱말, 이 글귀가 든 줄에서만] · 없으면 TITLE 표의 「대사 속 글귀」 (시안 _시안/원정수첩_메모_색연필_시안03)
  const ULW = { '시큼한 점액 냄새': [STR('story.notebook.ULW.k0.0')], '{해}, 안 떠': [STR('story.notebook.ULW.k1.0'), STR('story.notebook.ULW.k1.1')], '크루가쉬의 마지막 말': [STR('story.notebook.ULW.k2.0')], '엠브라즈의 부탁': [STR('story.notebook.ULW.k3.0')], '녹아 버린 책': [STR('story.notebook.ULW.k4.0')] };
  const ulWord = ttl => ULW[STR_KOOF(ttl)] || (() => { const t = TITLE.find(x => x[2] === ttl); return t ? [t[1].replace(/[.?!…\s]+$/, '')] : null; })();
  const PEN = ['#e89a80', '#d0603e', '#b8402a']; // 색연필: 연함 · 보통 · 진함
  function ulImg(n, seed) { // 밑줄 그림: n칸 길이 · 두 칸 굵기로 꽉 차게 + 아래 한 칸은 군데군데 연하게 · 일자 (1칸 = 2px)
    const c = document.createElement('canvas'); c.width = n; c.height = 3; const g = c.getContext('2d'); let sd = seed; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    for (let x = 0; x < n; x++) { const edge = x === 0 || x === n - 1; g.fillStyle = PEN[edge ? 0 : rnd() < 0.12 ? 1 : 2]; g.fillRect(x, 0, 1, 1); g.fillStyle = PEN[edge ? 0 : rnd() < 0.45 ? 1 : 2]; g.fillRect(x, 1, 1, 1); if (!edge && rnd() < 0.35) { g.fillStyle = PEN[0]; g.fillRect(x, 2, 1, 1); } }
    return c.toDataURL(); }
  const CHN = { 1: STR('story.notebook.CHN.1'), 2: STR('story.notebook.CHN.2'), 3: STR('story.notebook.CHN.3'), 4: STR('story.notebook.CHN.4') };
  const STATIC = [ // 예전 판에 본 진실 (이 수첩이 생기기 전 기록)
    ['t1', { no: STR('story.notebook.STATIC.0.1.no'), title: STR('story.notebook.STATIC.0.1.title'), ac: '#7ac050', paras: [STR('story.notebook.STATIC.0.1.paras.0'), STR('story.notebook.STATIC.0.1.paras.1'), STR('story.notebook.STATIC.0.1.paras.2'), STR('story.notebook.STATIC.0.1.paras.3'), STR('story.notebook.STATIC.0.1.paras.4')] }],
    ['t2', { no: STR('story.notebook.STATIC.1.1.no'), title: STR('story.notebook.STATIC.1.1.title'), ac: '#b070ff', paras: [STR('story.notebook.STATIC.1.1.paras.0'), STR('story.notebook.STATIC.1.1.paras.1'), STR('story.notebook.STATIC.1.1.paras.2'), STR('story.notebook.STATIC.1.1.paras.3'), STR('story.notebook.STATIC.1.1.paras.4')] }],
    ['t3', { no: STR('story.notebook.STATIC.2.1.no'), title: STR('story.notebook.STATIC.2.1.title'), ac: '#ff5040', paras: [STR('story.notebook.STATIC.2.1.paras.0'), STR('story.notebook.STATIC.2.1.paras.1'), STR('story.notebook.STATIC.2.1.paras.2')] }]];
  const S = s => String(__T(s)).replace(/\{([^{}]+)\}/g, '<span class="nbSun">$1</span>').replace(/\[\(.*?\)\]/g, '');
  const plain = s => String(__T(s)).replace(/\{([^{}]+)\}/g, '$1');
  const N = () => (G && (G.note || (G.note = { e: [] }))) || { e: [] };
  // v3.53 「해」 탭: 키륵에게서(누구에게든) 「해」를 처음 듣기 전엔 탭 이름을 ??? (강조 색 없이) · 내용도 비움. 캐릭터별로 기억
  const sunOn = () => typeof SAVE !== 'undefined' && !!SAVE.sunKnown;
  // ---------------------------------------------------------------- 적기
  function heard(lines) {
    if (!G || !Array.isArray(lines)) return;
    const said = lines.filter(l => l && NPC[l[0]] && typeof l[1] === 'string' && !/^[\s….!?…]*$/.test(l[1]));
    if (!said.length) return;
    if (!SAVE.sunKnown && said.some(l => STR_KOOF(l[1]).includes('{해}'))) { SAVE.sunKnown = true; persist(); }
    const cnt = {}; for (const l of said) cnt[NPC[l[0]]] = (cnt[NPC[l[0]]] || 0) + 1;
    const who = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], txt = said.map(l => STR_KOOF(l[1])).join(' '); // v4.31 판정은 언제나 한국어 원문으로 (영어 직접 출력에서도 같은 결과)
    const T = TITLE.find(t => t[0] === who && txt.includes(t[1])); if (!T) return; // 표에 없는 대화(인사 · 되풀이)는 적지 않음
    const nb = N(); if (nb.e.some(e => e.who === who && e.ttl === T[2])) return;
    nb.e.push({ who, ttl: T[2], ch: G.stage, at: who === 'owl' && !(G.dun && G.dun.forge) ? STR('story.notebook.heard.1') : null, q: said.filter(l => NPC[l[0]] === who).map(l => [l[0], l[1]]), nw: true });
    lootFeed(STR('story.notebook.heard.2', plain(T[2])), '#e8dcc0', 2600);
  }
  { const o = showTruthParchment; showTruthParchment = function (p) { try { if (p && p.title && p.paras && !p.clue /* v3.81 단서 양피지는 진실 기록에 넣지 않음 */ && typeof SAVE !== 'undefined') { const D = SAVE.noteTruth || (SAVE.noteTruth = {}); if (!D[p.title]) { D[p.title] = { no: p.no, title: p.title, ac: p.ac, paras: p.paras, pages: p.pages, night: SAVE.runs }; persist(); } } } catch (e) { console.error(e); } return o.apply(this, arguments); }; }
  function truths() { const D = (typeof SAVE !== 'undefined' && SAVE.noteTruth) || {}, out = Object.values(D).map(t => Object.assign({ who: 'doc', ttl: t.title, truth: t }, {}));
    const TS = (typeof SAVE !== 'undefined' && SAVE.truth) || {}; for (const [k, t] of STATIC) if (TS[k] && !D[t.title]) out.push({ who: 'doc', ttl: t.title, truth: t });
    return out; }
  // ---------------------------------------------------------------- 화면
  let el = null, tab = 0, sel = 0, from = 'play';
  const nightName = () => STR('story.notebook.nightName.1', (typeof SAVE !== 'undefined' && SAVE.runs) || 1);
  const TABS = () => [[nightName(), () => N().e], [STR('story.notebook.TABS.1'), () => N().e.filter(e => e.who === 'owl' || e.who === 'inf')], [STR('story.notebook.TABS.2'), truths], [STR('story.notebook.TABS.3'), () => N().e.filter(e => e.q.some(q => STR_KOOF(q[1]).includes('{해}')))]];
  function css() { if (document.getElementById('nbCss')) return; const s = document.createElement('style'); s.id = 'nbCss'; s.textContent = `
  #ovNote { z-index: 41; }
  .nbWin { width: 660px; height: 404px; max-width: 96%; display: flex; flex-direction: column; box-sizing: border-box; }
  .nbWin h2 { text-align: center; margin: 0; }
  .nbSub { font: 10px 'Galmuri9'; color: var(--quiet); text-align: center; margin: 2px 0 7px; }
  .nbTabs { display: flex; gap: 3px; margin-bottom: 7px; }
  .nbTab { flex: 1; font: 10px 'Galmuri9'; color: var(--quiet); background: rgba(0,0,0,.4); border: 1px solid #2a2430; padding: 4px 0; cursor: pointer; text-align: center; position: relative; }
  .nbTab.on { color: var(--gold-l); border-color: var(--gold-d); background: #241c14; }
  .nbTab .nw { position: absolute; right: 5px; top: 3px; width: 4px; height: 4px; background: #ff6a50; box-shadow: 0 0 0 1px #000; }
  .nbBook { position: relative; flex: 1; min-height: 0; }
  .nbBook canvas { position: absolute; left: 0; top: 0; width: 632px; height: 300px; image-rendering: pixelated; }
  .nbPg { position: absolute; top: 26px; height: 248px; color: #3a2a1a; overflow: hidden; }
  .nbL { left: 36px; width: 254px; overflow-y: auto; scrollbar-width: none; } .nbR { left: 352px; width: 236px; overflow-y: auto; scrollbar-width: none; top: 22px; height: 252px; }
  .nbCh { font: 9px 'Galmuri7'; color: #8a6a40; margin: 7px 0 3px; letter-spacing: 1px; display: flex; align-items: center; gap: 5px; }
  .nbCh:first-child { margin-top: 0; } .nbCh::after { content: ''; flex: 1; height: 2px; background: repeating-linear-gradient(90deg, #c4a878 0 2px, transparent 2px 4px); }
  .nbIt { display: flex; align-items: center; gap: 6px; height: 18px; padding: 0 8px 0 10px; cursor: pointer; font: 10px 'Galmuri9'; color: #4a3420; white-space: nowrap; }
  .nbIt.sel { background: #d8c08c; box-shadow: inset 2px 0 0 #6a1a14; color: #2a1808; }
  .nbIt .w { margin-left: auto; font: 8px 'Galmuri7'; color: #9a7a50; } .nbIt .d { width: 4px; height: 4px; background: #c0401e; flex: none; }
  .nbHd { display: flex; align-items: flex-end; gap: 10px; min-height: 0; border-bottom: 2px solid #c4a878; padding-bottom: 6px; }
  .nbPor { width: 64px; min-height: 30px; display: flex; align-items: flex-end; justify-content: center; gap: 2px; flex: none; } .nbPor img { image-rendering: pixelated; }
  .nbNm { font: bold 12px 'Galmuri11'; color: #6a1a14; } .nbNm small { display: block; font: 9px 'Galmuri7'; color: #8a6a40; margin-top: 4px; font-weight: normal; }
  .nbQ { position: relative; margin: 6px 0 0; font: 10px/18px 'Galmuri9'; color: #3a2a1a; }
  .nbQ::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(to bottom, transparent 0 16px, #d6c296 16px 18px); -webkit-mask: repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 4px); mask: repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 4px); } /* 공책 줄: 글줄에 맞춰 따라감 */
  .nbQ p { position: relative; }
  .nbQ p { margin: 0; padding-left: 10px; text-indent: -10px; color: #3a2a1a; font: 10px/18px 'Galmuri9'; } .nbQ .tx::before { content: '「'; color: #9a7a50; } .nbQ .tx::after { content: '」'; color: #9a7a50; }
  .nbQ .sp { font: 8px 'Galmuri7'; color: #9a7a50; margin-right: 3px; }
  .nbQ.doc p { text-indent: 0; padding-left: 0; } .nbQ.doc .tx::before, .nbQ.doc .tx::after { content: ''; }
  .nbMemo { position: absolute; left: 360px; width: 230px; top: 252px; display: none; text-align: right; font: 10px 'Galmuri9'; color: #c04a30; } /* 메모: 밑줄과 같은 붉은 색연필 색 · 글씨는 또렷하게 */
  .nbMemo .nbSun { color: #c04a30; } .nbMemo .hid { opacity: 0; } .nbMemo .nbBy { font: 8px 'Galmuri7'; color: #9a7a50; margin-right: 4px; }
  .nbUl { position: relative; } .nbUl i { position: absolute; left: -2px; bottom: -6px; height: 6px; background-repeat: no-repeat; background-size: 100% 100%; image-rendering: pixelated; pointer-events: none; }
  .nbR.memo { height: 226px; }
  .nbOpen { margin-top: 10px; font: 9px 'Galmuri7'; color: #8a6a40; }
  .nbEmpty { margin-top: 40px; text-align: center; font: 10px 'Galmuri9'; color: #9a7a50; }
  .nbCnt { font: 9px 'Galmuri7'; color: #8a6a40; margin-bottom: 6px; } .nbCnt b { font: bold 14px 'Galmuri11'; color: #c0401e; margin: 0 3px; }
  .nbSun { color: #c0401e; }
  .nbKeys { margin-top: 6px; display: flex; justify-content: center; gap: 14px; font: 9px 'Galmuri7'; color: var(--quiet); } .nbKeys .key { margin-right: 3px; }`; document.head.appendChild(s); }
  function build() { if (el) return el; css();
    el = document.createElement('div'); el.className = 'ov'; el.id = 'ovNote';
    el.innerHTML = `<div class="pf win nbWin"><h2>${STR('story.notebook.build.h1')}</h2><div class="nbSub"></div><div class="nbTabs"></div><div class="nbBook"><canvas width="316" height="150"></canvas><div class="nbPg nbL"></div><div class="nbPg nbR"></div><div class="nbMemo"></div></div>\n      <div class="nbKeys"><span><span class="key">←</span><span class="key">→</span>${STR('story.notebook.build.h2')}</span><span><span class="key">↑</span><span class="key">↓</span>${STR('story.notebook.build.h3')}</span><span><span class="key">N</span><span class="key">ESC</span>${STR('story.notebook.build.h4')}</span></div></div>`;
    $('ovInv').parentNode.appendChild(el); book(el.querySelector('canvas'));
    el.addEventListener('mousedown', e => { if (e.target === el) close(); });
    return el; }
  const imgs = (who, sc) => (WHO[who] ? WHO[who][2] : []).map(k => `<img src="${POR[k]}" style="width:${sc * (POR[k + '_w'] || 16)}px">`).join('');
  function render() {
    const T = TABS(), L = tab === 3 && !sunOn() ? [] : T[tab][1](); if (sel >= L.length) sel = Math.max(0, L.length - 1);
    for (const e of L) e.nw = false;
    const nm = CLASSES[G.cls] ? CLASSES[G.cls].name : '';
    el.querySelector('.nbSub').textContent = STR('story.notebook.render.1', nightName(), nm);
    el.querySelector('.nbTabs').innerHTML = T.map((t, i) => `<div class="nbTab${i === tab ? ' on' : ''}" data-i="${i}">${i === 3 && !sunOn() ? '???' : S(t[0])}${i !== tab && (i !== 3 || sunOn()) && t[1]().some(e => e.nw) ? '<span class="nw"></span>' : ''}</div>`).join('');
    el.querySelectorAll('.nbTab').forEach(b => b.onclick = () => { tab = +b.dataset.i; sel = 0; sfx('blip'); render(); });
    let h = '', last = -1;
    if (tab === 3 && sunOn()) h += `<div class="nbCnt">${nightName()} <span class="nbSun">${STR('story.notebook.render.h1')}</span>${STR('story.notebook.render.h2')}<b>${L.reduce((a, e) => a + e.q.reduce((b, q) => b + q[1].split('{해}').length - 1, 0), 0)}</b></div>`;
    L.forEach((e, i) => { if (tab !== 2 && e.ch !== last) { last = e.ch; h += `<div class="nbCh">${CHN[e.ch] || ''}</div>`; }
      h += `<div class="nbIt${i === sel ? ' sel' : ''}" data-i="${i}"><span class="t">${S(e.ttl)}</span><span class="w">${e.truth ? (e.truth.night ? e.truth.night + STR('story.notebook.render.2') : '') : WHO[e.who][0]}</span></div>`; });
    if (!L.length) h = `<div class="nbEmpty">${tab === 2 ? STR('story.notebook.render.3') : STR('story.notebook.render.4')}</div>`;
    const Lp = el.querySelector('.nbL'); Lp.innerHTML = h;
    Lp.querySelectorAll('.nbIt').forEach(b => b.onclick = () => { sel = +b.dataset.i; sfx('blip', 1.2); render(); });
    const s = Lp.querySelector('.nbIt.sel'); if (s) { const top = s.offsetTop, bot = top + s.offsetHeight; if (top < Lp.scrollTop) Lp.scrollTop = top - 20; else if (bot > Lp.scrollTop + Lp.clientHeight) Lp.scrollTop = bot - Lp.clientHeight + 4; }
    const e = L[sel], R = el.querySelector('.nbR'), M = el.querySelector('.nbMemo'), mt = e && !e.truth && MEMO[STR_KOOF(e.ttl)];
    M.style.display = mt ? 'block' : 'none'; if (mt) M.innerHTML = `<span class="nbBy">${STR('story.notebook.render.h3', nm)}</span>` + S(mt); /* v3.53 메모 앞에 「(캐릭터)의 메모」 */ R.classList.toggle('memo', !!mt); clearTimeout(ulT);
    if (!e) { R.innerHTML = ''; return; }
    if (e.truth) { const t = e.truth; R.innerHTML = `<div class="nbHd"><div class="nbNm">${S(t.title)}<small>${t.no || ''}${t.night ? ' · ' + t.night + STR('story.notebook.render.5') : ''}</small></div></div><div class="nbQ doc">${t.paras.map(p => `<p><span class="tx">${S(p)}</span></p>`).join('')}</div><div class="nbOpen"><span class="key">F</span>${STR('story.notebook.render.h4')}</div>`; return; }
    const multi = new Set(e.q.map(q => q[0])).size > 1;
    R.innerHTML = `<div class="nbHd"><div class="nbPor">${imgs(e.who, 2)}</div><div class="nbNm">${S(e.ttl)}<small>${WHO[e.who][0]} · ${e.at || WHO[e.who][1]}</small></div></div>
      <div class="nbQ">${ulLines(e).map(q => `<p>${multi && SPK[q[0]] ? `<span class="sp">${SPK[q[0]]}</span>` : ''}<span class="tx">${q[2]}</span></p>`).join('')}</div>`; R.scrollTop = 0;
    /* v3.53 밑줄 · 한 글자씩 써지는 메모 연출 폐기 (메모 글만 바로 보임) */
    { const q = R.querySelector('.nbQ'); if (q) q.style.minHeight = Math.max(0, Math.floor((R.clientHeight - q.offsetTop) / 18) * 18) + 'px'; } } // 공책 줄이 쪽 아래(메모 위)까지 이어지게
  // ---------------------------------------------------------------- 색연필 밑줄 · 써지는 메모
  let ulT = 0;
  function ulLines(e) { const w = null; let done = true; /* v3.53 붉은 밑줄 폐기 — 대사는 그대로 */
    return e.q.map(q => { let h = S(q[1]); if (!done && (!w[1] || q[1].includes(w[1]))) { const i = q[1].indexOf(w[0]); if (i >= 0) { done = true; h = S(q[1].slice(0, i)) + '<span class="nbUl">' + S(w[0]) + '<i></i></span>' + S(q[1].slice(i + w[0].length)); } } return [q[0], q[1], h]; }); }
  function ulDraw(e, mt) { const u = el.querySelector('.nbR .nbUl'), M = el.querySelector('.nbMemo');
    let i = null; if (u) { i = u.querySelector('i'); const n = Math.ceil(u.offsetWidth / 2) + 3; i.style.width = n * 2 + 'px'; i.style.backgroundImage = `url(${ulImg(n, e.ttl.length * 37 + n * 13)})`; }
    if (e.ulSeen) return; e.ulSeen = true; // 처음 펼칠 때만: 밑줄이 왼쪽부터 그어지고(0.45초) → 메모가 한 글자씩(0.7초)
    const t0 = performance.now(), txt = mt ? String(__T(mt)) : '', step = () => { if (!el || !el.classList.contains('on') || !M.isConnected) return; const t = (performance.now() - t0) / 1000;
      if (i) { const k = Math.min(1, t / 0.45); i.style.clipPath = `inset(0 ${Math.round((1 - k) * 100)}% 0 0)`; }
      if (txt) { const km = Math.max(0, Math.min(1, (t - 0.5) / 0.7)), n0 = Math.floor(txt.length * km), n = txt.lastIndexOf('{', n0) > txt.lastIndexOf('}', n0 - 1) ? txt.indexOf('}', n0) + 1 : n0;
        M.innerHTML = S(txt.slice(0, n)) + '<span class="hid">' + S(txt.slice(n)) + '</span>'; }
      if (t < 1.25) ulT = setTimeout(step, 16); };
    step(); }
  function open(f) { if (!G) return; build(); from = f || 'play'; mode = 'note'; tab = 0; sel = Math.max(0, N().e.length - 1);
    for (const k in pressed) pressed[k] = false; if (from === 'inv') $('ovInv').classList.remove('on'); el.classList.add('on'); sfx('blip'); render(); }
  function close() { if (!el) return; el.classList.remove('on'); for (const k in pressed) pressed[k] = false;
    if (from === 'inv') { $('ovInv').classList.add('on'); mode = 'inv'; } else mode = 'play'; sfx('blip'); }
  function reopenTruth(t) { el.classList.remove('on'); showTruthParchment({ no: t.no, title: t.title, ac: t.ac, paras: t.paras, pages: t.pages, onClose: () => { mode = 'note'; el.classList.add('on'); render(); } }); }
  // ---------------------------------------------------------------- 수첩 그림 (1칸 = 2px)
  function book(c) { const g = c.getContext('2d'), W = c.width, H = c.height, K = '#0b0a0e', px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    let sd = 7; const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    // ① 가죽 표지: 외곽선 · 결(두 톤 망점) · 위 밝은 테 · 아래 어두운 테 · 가장자리 바느질
    px(1, 2, K, W - 2, H - 4); px(2, 1, K, W - 4, H - 2);
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { let col = '#4a2c1c'; const n = rnd();
      if (n < 0.08) col = '#3e2416'; else if (n < 0.12) col = '#56341f'; if (y < 4) col = '#6a4228'; if (y > H - 5) col = '#2e1a10'; if (x < 4 || x > W - 5) col = ((x + y) & 1) ? '#3a2214' : col; px(x, y, col); }
    for (let x = 6; x < W - 6; x += 3) { px(x, 3, '#7a5434'); px(x, H - 4, '#5a3c24'); } for (let y = 6; y < H - 6; y += 3) { px(3, y, '#684628'); px(W - 4, y, '#684628'); } // 박음질은 가죽 결에 눌러 붙게 (낮은 대비)
    // ② 쇠 모서리 장식 + 못
    for (const [x, y, sx, sy] of [[2, 2, 1, 1], [W - 3, 2, -1, 1], [2, H - 3, 1, -1], [W - 3, H - 3, -1, -1]]) {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8 - i; j++) px(x + sx * i, y + sy * j, i + j === 7 ? K : i === 0 || j === 0 ? '#f0d488' : (i + j) % 4 === 0 ? '#7a5a24' : '#b8903e');
      px(x + sx * 2, y + sy * 2, K); px(x + sx * 3, y + sy * 2, '#fff0b0'); }
    const y0 = 7, y1 = H - 7; // 가죽 여백: 네 둘레 모두 4칸
    // ④ 종이 (제본 쪽 그늘은 망점 · 바깥 가장자리 살짝 누렇게 · 섬유 티)
    const page = (x0, x1, left) => {
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const dg = left ? x1 - 1 - x : x - x0, de = left ? x - x0 : x1 - 1 - x, ed = Math.min(de, y - y0, y1 - 1 - y);
        let col = '#efe0b8'; if (dg < 1) col = '#c4a87a'; else if (dg < 3) col = ((x + y) & 1) ? '#d0b88a' : '#e0cca0'; else if (dg < 7) col = ((x + y) & 1) ? '#dcc89c' : '#efe0b8'; else if (dg < 11) col = ((x + y) % 4 === 0) ? '#e2d0a6' : '#efe0b8';
        else if (ed < 2) col = ((x + y) & 1) ? '#e0cc9e' : '#efe0b8'; else if (ed < 4 && (x + y) % 4 === 0) col = '#e6d4aa';
        if (col === '#efe0b8' && rnd() < 0.012) col = '#e0cca0'; px(x, y, col); } };
    page(7, 158, true); page(158, W - 7, false); px(6, y0 - 1, K, W - 12, 1); px(6, y0 - 1, K, 1, y1 - y0 + 1); px(W - 7, y0 - 1, K, 1, y1 - y0 + 1); // 한 장으로 이어진 펼친 면
    px(6, y1, K, W - 12, 1); // 아래 외곽선 (겹친 종이 끝 표현 없음)
    // ⑤ 오른쪽 쪽: 공책 줄 + 붉은 여백 선 · 왼쪽 쪽: 위 머리띠 줄
    for (let y = y0 + 2; y < y1 - 1; y += 1) if (y % 3) px(172, y, '#d89a86');
    for (let x = 20; x < 150; x += 2) px(x, 9, '#d6c296');
    // ⑥ 쪽 번호 · 잉크 얼룩
    const num = (cx, d) => { const D = { 1: ['.k.', 'kk.', '.k.', '.k.', 'kkk'], 2: ['kk.', '..k', '.k.', 'k..', 'kkk'], 3: ['kk.', '..k', '.k.', '..k', 'kk.'] }; D[d].forEach((r, j) => [...r].forEach((q, i) => { if (q === 'k') px(cx + i, y1 - 8 + j, '#a88a5e'); })); px(cx - 4, y1 - 6, '#c4a878', 2, 1); px(cx + 5, y1 - 6, '#c4a878', 2, 1); };
    // 쪽 번호 없음 (v3.80)
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [3, 3], [-2, 3]]) px(26 + dx, y1 - 10 + dy, dx === 3 || dx === -2 ? '#8a9ab0' : '#5a6a88');
    // ⑦ 가운데 접힘: 가는 골 + 골을 따라 드문드문 보이는 실 땀
    for (let y = y0; y < y1; y++) { px(157, y, '#b89a6c'); px(158, y, '#c8ae80'); }
    for (let y = y0 + 6; y < y1 - 6; y += 12) { px(157, y, '#8a7656', 1, 3); px(158, y + 1, '#a8946a'); }
  }
  // 도트 원래 폭
  for (const k in POR) { const im = new Image(); im.onload = () => { POR[k + '_w'] = im.width; }; im.src = POR[k]; }
  // ---------------------------------------------------------------- 연결 (N 키 · 인벤토리 단추)
  { const o = update; update = function (dt) {
      try { if (G && mode === 'play' && pressed['n'] === true && !G.cine && !G.trans && !G.player.dead && !(typeof TRUTH !== 'undefined' && TRUTH.busy()) && !(typeof LOADQ !== 'undefined' && LOADQ.on)) { pressed['n'] = false; open('play'); }
        else if (G && mode === 'inv' && pressed['n'] === true) { pressed['n'] = false; open('inv'); }
        else if (mode === 'note' && el) { const L = TABS()[tab][1]();
          if (take('n') || take('escape')) close();
          else if (take('arrowleft') || take('a')) { tab = (tab + 3) % 4; sel = 0; sfx('blip'); render(); }
          else if (take('arrowright') || take('d')) { tab = (tab + 1) % 4; sel = 0; sfx('blip'); render(); }
          else if (take('arrowup') || take('w')) { if (sel > 0) { sel--; sfx('blip', 1.2); render(); } }
          else if (take('arrowdown') || take('s')) { if (sel < L.length - 1) { sel++; sfx('blip', 1.2); render(); } }
          else if ((take('f') || take('enter')) && tab === 2 && L[sel]) reopenTruth(L[sel].truth); } } catch (e) { console.error(e); }
      return o.apply(this, arguments); }; }
  { const b = document.createElement('button'); b.className = 'pbtn'; b.id = 'ivNote'; b.style.marginRight = '6px'; b.innerHTML = `${STR('story.notebook.top.h2')}<span class="key kc">N</span>`; b.onclick = () => open('inv');
    const c = $('ivClose'); if (c && c.parentNode) c.parentNode.insertBefore(b, c.parentNode.firstChild); } // v3.83 창 왼쪽 끝에 맞춤 (닫기는 오른쪽)
  return { heard, open, close, get on() { return mode === 'note'; } };
})();

;


// ==================================================================== v4.22 장마다 이변을 목격하는 혼잣말
// 1 · 2 · 3장: 그 장에서 처음 전투 방을 비운 뒤 · 4장: 들어선 첫 방에서 — 컷신 대화 (조작을 멈추고 F · 스페이스 · 엔터로 넘김, 말주머니에 「F 넘기기 / 닫기」)
const OMEN = (() => {
  const LINES = { // 알드릭(기사) · 네로(레인저) · 세리안(마법사) · 미레아(사제) · 그레이브(거너) — 뜻만 같고 말은 저마다
    1: {
      knight: STR('story.notebook.LINES.1.knight'),
      ranger: STR('story.notebook.LINES.1.ranger'),
      mage: STR('story.notebook.LINES.1.mage'),
      priest: STR('story.notebook.LINES.1.priest'),
      gunner: STR('story.notebook.LINES.1.gunner'),
    },
    2: {
      knight: STR('story.notebook.LINES.2.knight'),
      ranger: STR('story.notebook.LINES.2.ranger'),
      mage: STR('story.notebook.LINES.2.mage'),
      priest: STR('story.notebook.LINES.2.priest'),
      gunner: STR('story.notebook.LINES.2.gunner'),
    },
    3: {
      knight: STR('story.notebook.LINES.3.knight'),
      ranger: STR('story.notebook.LINES.3.ranger'),
      mage: STR('story.notebook.LINES.3.mage'),
      priest: STR('story.notebook.LINES.3.priest'),
      gunner: STR('story.notebook.LINES.3.gunner'),
    },
    4: {
      knight: STR('story.notebook.LINES.4.knight'),
      ranger: STR('story.notebook.LINES.4.ranger'),
      mage: STR('story.notebook.LINES.4.mage'),
      priest: STR('story.notebook.LINES.4.priest'),
      gunner: STR('story.notebook.LINES.4.gunner'),
    },
  };
  let pend = null;                                   // { at, stage }
  const busy = () => (typeof TRUTH !== 'undefined' && TRUTH.busy && TRUTH.busy()) || (typeof RUIN !== 'undefined' && RUIN.busy && RUIN.busy()) || !!G.trans || !!G.tut;
  function queue(st, delay) { const D = G.dun; if (!D || D.omenSaid || !LINES[st]) return; D.omenSaid = true; pend = { at: time + delay, stage: st, dun: D, room: D.cur }; }
  function tick() { if (!pend || !G || G.dun !== pend.dun) { if (pend && G && G.dun !== pend.dun) pend = null; return; }
    if (time < pend.at || mode !== 'play' || busy()) return;
    { const R = G.dun.cur; if (R !== pend.room && !(R && R.cleared && !G.enemies.some(e => !e.dead && !isDummy(e)))) return; } // v4.22 그 사이 다른 방으로 옮겼으면 싸움이 없는 방에서만 (전투 중 · 보스전 중에 끼어들지 않게)
    const L = LINES[pend.stage], t = (L[G.cls] || L.knight); pend = null; TRUTH.talk(t.split('|').map(x => ['me', x])); }
  return { queue, tick, LINES };
})();

{ const o = roomClear; roomClear = function () { const R = G && G.dun && G.dun.cur, r = o.apply(this, arguments); try { if (R && R.cleared && G.stage >= 1 && G.stage <= 3 && ['combat', 'survive', 'elite'].includes(R.type)) OMEN.queue(G.stage, 0.9); } catch (e) { console.error(e); } return r; }; }

{ const o = enterRoom; enterRoom = function (R) { const r = o.apply(this, arguments); try { if (G && G.stage === 4 && R && R.type === 'start') OMEN.queue(4, 2.4); } catch (e) { console.error(e); } return r; }; }

{ const o = update; update = function () { const r = o.apply(this, arguments); try { OMEN.tick(); } catch (e) { console.error(e); } return r; }; }

