'use strict';
// 던리스: 잿빛 왕관 원정대 · js/strings/i18n.js — v4.26 코드 재분류 (옛 i18n.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
'use strict';

// 던리스 — i18n.js (v4.25) : 한국어 ↔ 영어 전환
//  · 게임 코드는 한국어 그대로 두고, 화면에 나가는 글자(DOM 글자 · 속성, 캔버스 fillText/strokeText/measureText)를 그 자리에서 영어로 바꿈
//  · 사전: window.I18N_EN = { 한국어 원문(앞뒤 공백 없이): 영어 } — {0}{1}…은 코드에서 끼워 넣는 값(그 값이 한국어면 다시 번역)
//  · 언어는 localStorage 'dfag_lang' ('ko' | 'en'), 설정 창에서 바꿈
// v4.31 index.html 에 직접 적힌 글자: data-s="이름표" 가 붙은 요소는 문장 파일(ko.js)의 글자로 채운다 (HTML 안의 글자는 스크립트가 뜨기 전에 잠깐 보이는 용도)
if (typeof STR === 'function' && typeof document !== 'undefined') for (const el of document.querySelectorAll('[data-s]')) { const v = STR_KO[el.dataset.s]; if (v !== undefined && el.textContent !== v) el.textContent = v; }
const I18N = (() => {
  const HANGUL = /[가-힣]/;
  let lang = 'ko'; try { lang = localStorage.getItem('dfag_lang') === 'en' ? 'en' : 'ko'; } catch (e) { }
  let exact = null, pats = null, frags = null, fragRx = null, parts = null; const misses = new Map();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function build() {
    if (exact) return; exact = new Map(); pats = []; const fl = [];
    const D = Object.assign({}, window.I18N_EN || {});
    // v4.28 이름표로 나눈 문장(js/strings/ko.js STR_KO ↔ en.js STR_EN)을 「한국어 → 영어」 짝으로 합친다
    { const KO = typeof STR_KO !== 'undefined' ? STR_KO : null, EN = window.STR_EN; if (KO && EN) for (const id in EN) { let k = KO[id]; if (typeof k !== 'string') continue;
      if (k.indexOf(':') > 0 && /\{\d+:[^}]+\}/.test(k)) { /* v4.30 조사 표시 {0:을를}: 값이 함께 찍히는 틀만 「{0}{90}…」 꼴로 바꿔 합침 (조사 자리는 버림) */ const shown = new Set((k.match(/\{\d+\}/g) || []).map(x => x.slice(1, -1))); let ok = true; k = k.replace(/\{(\d+):[^}]+\}/g, (m, n) => { if (!shown.has(n)) ok = false; return '{9' + n + '}'; }); if (!ok) continue; }
      if (!(k in D)) D[k] = EN[id]; } }
    // 키 글자(F · 1 · ESC 등)를 앞이나 뒤에 따로 그리는 문장: 「{0} 게임 중 무기 교체하기」 → 「게임 중 무기 교체하기」도 같은 뜻으로
    for (const k of Object.keys(D)) { const v = D[k]; if (typeof v !== 'string') continue;
      let m = k.match(/^\{(\w+)\}\s+([\s\S]*[\uac00-\ud7a3][\s\S]*)$/);
      if (m && !(m[2] in D)) D[m[2]] = v.replace('{' + m[1] + '}', '').replace(/^\s+/, '');
      m = k.match(/^([\s\S]*[\uac00-\ud7a3][\s\S]*?)\s+\{(\w+)\}$/);
      if (m && !(m[1] in D)) D[m[1]] = v.replace('{' + m[2] + '}', '').replace(/\s+$/, ''); }
    // {해}처럼 강조 표시가 든 문장은 괄호를 뗀 모양으로도 찾을 수 있게
    for (const k of Object.keys(D)) { if (!/\{[^{}\d][^{}]*\}/.test(k) || typeof D[k] !== 'string') continue; const k2 = k.replace(/\{([^{}\d][^{}]*)\}/g, '$1'); if (!(k2 in D)) D[k2] = D[k].replace(/\{([^{}\d][^{}]*)\}/g, '$1'); }
    // 끼워 넣는 값이 태그(키 칸 · 아이콘)라 글자가 조각나 그려지는 문장: 자리 순서가 같으면 조각끼리 짝지음
    parts = new Map();
    for (const k in D) { const v = D[k]; if (typeof v !== 'string' || !/\{\w+\}/.test(k)) continue;
      const ko = k.split(/\{\w+\}/), en = v.split(/\{\w+\}/), po = k.match(/\{\w+\}/g), pe = v.match(/\{\w+\}/g) || [];
      if (po.join() !== pe.join()) continue;
      ko.forEach((p, i) => { const q = p.trim(); if (q.length >= 2 && HANGUL.test(q) && !(q in D) && !parts.has(q)) parts.set(q, en[i].trim()); }); }
    for (const k in D) {
      const v = D[k]; if (typeof v !== 'string') continue;
      if (/\{(\d+|[a-z]{1,4})\}/.test(k)) {
        const parts = k.split(/\{(\d+|[a-z]{1,4})\}/), lits = parts.filter((_, i) => i % 2 === 0), key = lits.reduce((a, b) => b.length > a.length ? b : a, '');
        if (!HANGUL.test(lits.join(''))) continue;
        const tiny = lits.join('').replace(/[^\uac00-\ud7a3]/g, '').length <= 1; // 「{0}개」처럼 한 글자짜리 틀은 숫자에만 맞춤 (아무 문장이나 삼키지 않게)
        const rx = new RegExp('^' + parts.map((p, i) => i % 2 ? (tiny && (/^[\uac00-\ud7a3]/.test(parts[i + 1] || '') || /[\uac00-\ud7a3]$/.test(parts[i - 1] || '')) ? '([\\d.,+\\-×x%/ ]*?)' : '([\\s\\S]*?)') : esc(p)).join('') + '$'), idx = parts.filter((_, i) => i % 2);
        pats.push({ rx, idx, v, key, n: lits.join('').length });
      } else { exact.set(k, v); if (k.length >= 2 && !/^[가-힣]$/.test(k)) fl.push(k); }
    }
    pats.sort((a, b) => b.n - a.n);
    fl.sort((a, b) => b.length - a.length); frags = fl;
    fragRx = fl.length ? new RegExp(fl.slice(0, 6000).map(esc).join('|'), 'g') : null;
  }
  const cache = new Map();
  // 앞뒤 군더더기(키 글자 · 기호 · 숫자) 또는 앞에 붙은 조사를 떼고 다시 찾기 — 「F 살펴보기」의 F를 따로 그리는 경우 등
  const PRE = /^([^\uac00-\ud7a3]+?)([\uac00-\ud7a3][\s\S]*)$/, SUF = /^([\s\S]*?[\uac00-\ud7a3.!?…」』)\]])([^\uac00-\ud7a3]+)$/, JO = /^(을|를|이|가|은|는|으로|로|의|와|과|에게|도)(\s+[\s\S]+)$/;
  function trim(b, depth) {
    if (depth > 8) return undefined; let m;
    if ((m = b.match(JO))) { const x = lookup(m[2].trim(), depth + 1); if (x !== undefined) return ' ' + x; }
    if ((m = b.match(PRE))) { const x = lookup(m[2], depth + 1); if (x !== undefined) return m[1] + x; }
    if ((m = b.match(SUF))) { const x = lookup(m[1], depth + 1); if (x !== undefined) return x + m[2]; }
    if ((m = b.match(PRE)) && (m = [m[0], m[1], m[2].match(SUF)]) && m[2]) { const x = lookup(m[2][1], depth + 1); if (x !== undefined) return m[1] + x + m[2][2]; }
    return undefined;
  }
  function lookup(b, depth) {
    let r = exact.get(b); if (r !== undefined) return r;
    for (const p of pats) { if (p.key && !b.includes(p.key)) continue; const mm = b.match(p.rx); if (!mm) continue;
      const vals = {}; p.idx.forEach((n, i) => { vals[n] = mm[i + 1]; });
      return p.v.replace(/\{(\d+|[a-z]{1,4})\}/g, (_, n) => { const x = vals[n]; return x == null ? '' : depth < 7 ? val(x, depth + 1) : x; }); }
    return undefined;
  }
  // 여러 문장이 이어 붙은 글: 앞에서부터 가장 길게 맞는 문장 묶음씩 번역 (전부 맞을 때만)
  const SENT = /(?<=[.!?])\s+/;
  function bySentence(b, depth) { const ss = b.split(SENT); if (ss.length < 2) return undefined; const out = []; let i = 0;
    while (i < ss.length) { let hit = null, j = ss.length; for (; j > i; j--) { if (j - i === ss.length) continue; const seg = ss.slice(i, j).join(' '); const x = HANGUL.test(seg) ? (lookup(seg, depth + 1) ?? trim(seg, depth + 1) ?? parts.get(seg)) : seg; if (x !== undefined) { hit = x; break; } }
      if (hit === null) return undefined; out.push(hit); i = j; }
    return out.join(' '); }
  // 구르기 직업: 화면 글자의 「점멸」이 「구르기」로 바뀌어 나옴 (35_rollword) → 되돌려 번역한 뒤 Blink를 Roll로
  const UNROLL = [[/구릅니다/g, '점멸합니다'], [/굴러서/g, '점멸해서'], [/구르면/g, '점멸하면'], [/구를 때/g, '점멸할 때'], [/구르기를/g, '점멸을'], [/구르기가/g, '점멸이'], [/구르기는/g, '점멸은'], [/구르기와/g, '점멸과'], [/구르기/g, '점멸'], [/구른/g, '점멸한'], [/굴러/g, '점멸하여']];
  const unroll = t => UNROLL.reduce((a, [r, x]) => a.replace(r, x), t);
  const rollEn = t => (window.STR_ROLL_EN || []).reduce((a, [r, x]) => a.replace(r, x), t); // v4.31 바꾸는 규칙은 영어 문장 파일(js/strings/en.js)에
  const NATIVE = typeof STR_ALT !== 'undefined' && STR_ALT !== null;
  const isRollCls = () => { try { return typeof isRoll === 'function' && !!isRoll(); } catch (e) { return false; } };
  function core(s, depth) {
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), lead = m[1], body = m[2], tail = m[3];
    if (!HANGUL.test(body)) return s;
    let r = exact.get(body);
    if (r === undefined) {
      for (const p of pats) { if (p.key && !body.includes(p.key)) continue; const mm = body.match(p.rx); if (!mm) continue;
        const vals = {}; p.idx.forEach((n, i) => { vals[n] = mm[i + 1]; });
        r = p.v.replace(/\{(\d+|[a-z]{1,4})\}/g, (_, n) => { const x = vals[n]; return x == null ? '' : depth < 7 ? val(x, depth + 1) : x; }); break; }
    }
    if (r === undefined) r = trim(body, depth);
    if (r === undefined) r = parts.get(body);
    if (r === undefined && body.includes('\n')) r = body.split('\n').map(x => core(x, depth + 1)).join('\n');
    if (r === undefined && depth < 8) r = bySentence(body, depth);
    if (r === undefined && depth < 8) for (const sep of [' · ', ', ']) { if (!body.includes(sep)) continue; const ps = body.split(sep).map(x => HANGUL.test(x) ? core(x, depth + 1) : x); if (!ps.some(x => HANGUL.test(x))) { r = ps.join(sep); break; } } // 「 · 」나 쉼표로 이어 붙인 글
    if (r === undefined && depth < 8 && /구르|구른|구를|굴러|구릅/.test(body)) { const c = unroll(body); if (c !== body) { const x = core(c, depth + 1); if (!HANGUL.test(x)) r = rollEn(x); } }
    // v4.26f 이름 뒤에 조사만 붙은 꼴(「잿빛 왕도로」처럼 코드가 조사를 계산해 붙인 것)이 사전에 없으면, 조사를 떼고 이름만 옮긴다 (조각 치환으로 「Ashen Capital로」가 되던 것)
    if (r === undefined) { const m = body.match(/(으로|에게|에서|이|가|을|를|은|는|로|의|와|과|도)$/); if (m) { const st = exact.get(body.slice(0, -m[1].length)); if (st !== undefined && !HANGUL.test(st)) r = st; } }
    if (r === undefined && fragRx) { fragRx.lastIndex = 0; r = body.replace(fragRx, f => exact.get(f) || f); }
    return lead + (r === undefined ? body : r) + tail;
  }
  // 끼워 넣은 값: 끝에 붙은 조사(이/가/을/를/은/는/으로/로/의/에게/와/과)를 떼고 다시 번역
  const JOSA = /(으로|에게|에서|이|가|을|를|은|는|로|의|와|과|도)$/;
  function val(x, depth) { if (x.includes('」, ')) return x.split(', ').map(y => val(y, depth + 1)).join(', '); const r = core(x, depth); if (!HANGUL.test(r)) return r; const m = x.match(JOSA); if (m) { const b = x.slice(0, -m[1].length); if (b && HANGUL.test(b)) { const r2 = core(b, depth); if (!HANGUL.test(r2)) return r2; } } return r; }
  function T(s) {
    if (lang !== 'en' || s == null) return s;
    if (typeof s !== 'string') { if (typeof s === 'number') return s; s = String(s); }
    if (!HANGUL.test(s)) return NATIVE && /[Bb]link|Teleport a short/.test(s) && isRollCls() ? rollEn(s) : s; // v4.31 시험용 영어 직접 출력: 캔버스 글자의 Blink → Roll
    const roll = s.indexOf('점멸') >= 0 && isRollCls(), ck = roll ? '\u0001' + s : s;
    let r = cache.get(ck); if (r !== undefined) return r;
    build(); r = core(s, 0); if (roll) r = rollEn(r);
    if (HANGUL.test(r) && s !== '한국어' && misses.size < 5000) misses.set(s, r); // 번역하지 못한 글자 기록 (점검용: I18N.misses)
    if (cache.size > 30000) cache.clear(); cache.set(ck, r); return r;
  }
  // ---------------------------------------------------------------- DOM: 글자 마디 · 속성 (원문은 따로 기억해 되돌릴 수 있게)
  const ORIG = new WeakMap(), ATTRS = ['title', 'placeholder', 'alt', 'aria-label', 'data-tip', 'data-atip', 'data-name', 'data-aname'];
  let busy = false;
  const skip = n => { const p = n.parentNode; return !p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('[data-noi18n]')); };
  function doText(n) {
    if (skip(n)) return; const cur = n.nodeValue, o = ORIG.get(n);
    let src = cur; if (o && o.out === cur) src = o.src; // 우리가 바꾼 글자면 원문 기준
    const want = lang === 'en' ? T(src) : src;
    if (want !== src) ORIG.set(n, { src, out: want }); else ORIG.delete(n);
    if (want !== cur) { busy = true; n.nodeValue = want; busy = false; }
  }
  function doAttrs(el) {
    for (const a of ATTRS) { if (!el.hasAttribute || !el.hasAttribute(a)) continue; const cur = el.getAttribute(a), key = '__i18n_' + a, o = el[key];
      const src = o && o.out === cur ? o.src : cur, want = lang === 'en' ? (src.includes('<') ? src.split(/(<[^<>]*>)/).map(q => q[0] === '<' ? q : T(q)).join('') : T(src)) : src;
      el[key] = want !== src ? { src, out: want } : null; if (want !== cur) { busy = true; el.setAttribute(a, want); busy = false; } }
  }
  function walk(root) {
    if (!root) return; if (root.nodeType === 3) { doText(root); return; } if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return; doAttrs(root); }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  let obs = null;
  function startObs() {
    if (obs || !document.body) return;
    obs = new MutationObserver(ms => { if (busy) return; for (const m of ms) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else for (const n of m.addedNodes) walk(n); } });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    walk(document.body);
  }
  // ---------------------------------------------------------------- 캔버스: 글자를 그리거나 잴 때 바꿈
  { const P = CanvasRenderingContext2D.prototype;
    for (const f of ['fillText', 'strokeText', 'measureText']) { const o = P[f]; P[f] = function (t, ...a) { return o.call(this, lang === 'en' ? T(t) : t, ...a); }; }
    if (window.OffscreenCanvasRenderingContext2D) { const Q = OffscreenCanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = Q[f]; Q[f] = function (t, ...a) { return o.call(this, lang === 'en' ? T(t) : t, ...a); }; } } }
  // ---------------------------------------------------------------- 언어 바꾸기
  const TITLE = { ko: '던리스: 잿빛 왕관 원정대 — 프로토타입', en: 'Dawnless: The Ashen Crown Expedition — Prototype' };
  const subs = [];
  function set(l) {
    lang = l === 'en' ? 'en' : 'ko'; try { localStorage.setItem('dfag_lang', lang); } catch (e) { }
    cache.clear(); document.documentElement.lang = lang; document.documentElement.classList.toggle('lang-en', lang === 'en');
    if (document.title && (document.title === TITLE.ko || document.title === TITLE.en)) document.title = TITLE[lang];
    walk(document.body);
    for (const f of subs) try { f(lang); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { startObs(); if (lang === 'en') set('en'); }); else { startObs(); if (lang === 'en') set('en'); }
  return { T, set, misses, get lang() { return lang; }, onChange: f => subs.push(f), refresh: () => walk(document.body) };
})();

window.__T = s => I18N.T(s);

