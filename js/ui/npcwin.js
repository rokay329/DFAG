'use strict';
// 던리스: 잿빛 왕관 원정대 · js/ui/npcwin.js — v4.89 NPC 창 공통 (암거래상 · 비스트로 · 대장간)
// 창 왼쪽(비스트로는 양옆)에 NPC를 3배로 세우고, 머리 위에 필드와 같은 말주머니를 그림.
const NPCWIN = (() => {
  const S = 2; // 창 안 NPC 배율 — v5.17 도트 표준(1칸 = 2px, 필드와 같은 크기) · 예전 3배
  // 필드 말주머니(legend_lines.js paintBubble)와 같은 그림: 한 줄 · 깎은 모서리 · 아래 그늘 · 계단 꼬리. tx = 꼬리 끝 x (캔버스 바닥이 꼬리 끝)
  function bubble(cv, text, tx) {
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (!text) return;
    g.font = '10px Galmuri9'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const w = (Math.ceil(g.measureText(text).width) + 14) & ~1, h = 16, X = Math.round(tx) & ~1, Y = cv.height & ~1;
    let bx = (X - (w >> 1)) & ~1; const by = Y - h - 6;
    { const r = cv.getBoundingClientRect(), u = (document.getElementById('ui') || document.body).getBoundingClientRect(), k = r.width / cv.width || 1; // 필드처럼 화면 밖으로 잘리지 않게 몸통만 안쪽으로 (꼬리는 그대로)
      const lo = Math.max(2, (u.left - r.left) / k + 4), hi = Math.min(cv.width - 2, (u.right - r.left) / k - 4);
      if (bx < lo) bx = (Math.ceil(lo) + 1) & ~1; else if (bx + w > hi) bx = (Math.floor(hi) - w) & ~1;
      bx = Math.max(Math.min(bx, X - 6), X + 6 - w); }
    g.fillStyle = '#0b0a0e'; g.fillRect(bx + 2, by - 2, w - 4, h + 4); g.fillRect(bx, by, w, h); g.fillRect(bx - 2, by + 2, w + 4, h - 4);
    g.fillStyle = '#f4ead2'; g.fillRect(bx + 2, by, w - 4, h); g.fillRect(bx, by + 2, w, h - 4);
    g.fillStyle = '#d8c8a4'; g.fillRect(bx + 2, by + h - 2, w - 4, 2);
    const t = X - 2; g.fillStyle = '#0b0a0e'; g.fillRect(t - 2, by + h, 8, 2); g.fillRect(t, by + h + 2, 4, 2); g.fillRect(t + 2, by + h + 4, 2, 2);
    g.fillStyle = '#d8c8a4'; g.fillRect(t, by + h, 4, 2); g.fillStyle = '#f4ead2'; g.fillRect(t, by + h - 2, 4, 2);
    g.fillStyle = '#2a1e18'; g.fillText(text, bx + w / 2, by + 12);
  }
  const dur = l => Math.max(2.2, 1 + l.length * 0.08); // 필드 대사와 같은 한 문장 시간
  const sents = l => String(l).split(/\n|(?<=[.!?])\s+/).filter(Boolean);
  // 한 사람 대사: 문장을 차례로 보여 주고 마지막 문장은 남겨 둠
  function lineAt(lines, t) { for (let i = 0; i < lines.length - 1; i++) { if (t < dur(lines[i])) return lines[i]; t -= dur(lines[i]); } return lines[lines.length - 1] || ''; }
  // 그림 한 장(2px 칸)을 창 캔버스에 3배로
  function blit(cv, src) {
    const w = src.width / 2 * S, h = src.height / 2 * S; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); g.drawImage(src, 0, 0, w, h);
  }
  // 말주머니 캔버스(.npcBub, NPC 칸 가운데) 안에서 꼬리가 올 x: 그림 캔버스의 fx칸 (머리 가운데)
  const tailX = (bub, spr, fxCell) => bub.width / 2 + spr.offsetLeft + fxCell * S - bub.parentNode.clientWidth / 2;
  // 창 안 숨 고르기: 쿤이 박자(1.3초)는 그대로, 내려앉기만 두 박자에 한 번 (3배로 보면 필드보다 흔들림이 커서)
  function breath(t) {
    const n = Math.floor(t / 1.3), cyc = (t % 1.3) / 1.3;
    return { c: n % 2 === 0 && cyc >= 0.28 && cyc < 0.55 ? 1 : 0, b: n % 3 === 1 && cyc >= 0.06 && cyc < 0.16 ? 1 : 0, e: n % 4 === 2 && cyc < 0.28 ? 1 : 0, t: Math.floor(cyc * 4) % 2 };
  }
  return { S, bubble, dur, sents, lineAt, blit, tailX, breath };
})();
