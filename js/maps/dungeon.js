'use strict';
// 던리스: 잿빛 왕관 원정대 · js/maps/dungeon.js — v4.26 코드 재분류 (옛 world.js 에서 위치만 옮김 · 불러오는 순서는 index.html)
  // ---------- 스테이지 정의
  const PHASES_MEADOW = {
    1: [[['slime', 4]], [['slime', 3], ['goblin', 2]]],
    2: [[['goblin', 4]], [['slime', 3], ['toxslime', 1], ['bigslime', 1]]],
    3: [[['goblin', 3], ['garcher', 2]], [['slime', 3], ['toxslime', 2], ['goblin', 1]]],
    4: [[['gbrute', 1], ['goblin', 3]], [['boar', 1], ['slime', 2], ['goblin', 1]]], // v2.33 엘리트 2
    6: [[['goblin', 5], ['garcher', 3]], [['bigslime', 2], ['toxslime', 3], ['slime', 3]], [['goblin', 5], ['slime', 2], ['garcher', 2]]],
    7: [[['slime', 5], ['bigslime', 2], ['toxslime', 2]], [['goblin', 6], ['garcher', 3]], [['boar', 1], ['slime', 3], ['goblin', 2]]],
    8: [[['goblin', 6], ['garcher', 3]], [['bigslime', 3], ['toxslime', 2], ['goblin', 3]], [['gbrute', 1], ['goblin', 3], ['garcher', 2]]],
    9: [[['boar', 1], ['goblin', 4], ['garcher', 1]], [['gbrute', 1], ['boar', 1], ['goblin', 2]]],
  };

  // 챕터 3 웨이브 (※ ocharge·odrum·ogrip = 준엘리트)
  const PHASES_ASH = { // v1.24 STAGE 4 왕도 — 엘리트(4·9)는 5단계 전까지 임시로 성채 엘리트
    1: [[['husk', 4]], [['husk', 3], ['moth', 4]]],
    2: [[['husk', 3], ['lancer', 2]], [['husk', 3], ['cantor', 2]]],
    3: [[['aguard', 2], ['husk', 3]], [['moth', 5], ['lancer', 2], ['herald', 1]]],
    4: [[['mordred', 1], ['husk', 3], ['cantor', 1]], [['mordred', 1], ['aguard', 2]]], // v1.30 4장 엘리트 · v2.33 엘리트 2
    6: [[['coffin', 1], ['husk', 3], ['moth', 3]], [['aguard', 3], ['cantor', 2]], [['lancer', 4], ['herald', 1], ['husk', 2]]],
    7: [[['coffin', 1], ['aguard', 2], ['cantor', 1]], [['herald', 1], ['aguard', 3], ['lancer', 2]], [['husk', 5], ['moth', 4], ['cantor', 1]]],
    8: [[['coffin', 1], ['herald', 1], ['husk', 4]], [['aguard', 3], ['lancer', 3], ['cantor', 2]], [['moth', 6], ['aguard', 2], ['herald', 1]]],
    9: [[['queen', 1], ['aguard', 2], ['husk', 1]], [['mordred', 1], ['cantor', 2]]], // v2.33 엘리트 2
  };

  const PHASES_ORC = {
    1: [[['orc', 3], ['slave', 3]], [['orc', 2], ['othrow', 2], ['slave', 2]]],
    2: [[['wolf', 3], ['orc', 2]], [['orc', 3], ['shaman', 1], ['ocharge', 1]]],
    3: [[['orc', 4], ['othrow', 2]], [['slave', 5], ['wolf', 2], ['otroll', 1]]],
    4: [[['urg', 1], ['orc', 2]], [['troll', 1], ['orc', 1]]], // v2.33 엘리트 2
    6: [[['ogrip', 1], ['orc', 3], ['slave', 3]], [['wolf', 4], ['othrow', 2], ['shaman', 1]], [['ocharge', 1], ['orc', 4]]],
    7: [[['otroll', 1], ['orc', 4], ['othrow', 1]], [['slave', 6], ['shaman', 2]], [['ogrip', 1], ['wolf', 3], ['othrow', 2]]],
    8: [[['ocharge', 1], ['orc', 5], ['othrow', 2]], [['otroll', 1], ['wolf', 4], ['shaman', 1]], [['ogrip', 1], ['ocharge', 1], ['orc', 3]]],
    9: [[['troll', 1], ['ogrip', 1], ['orc', 2], ['shaman', 1]], [['urg', 1], ['othrow', 2]]], // v2.33 엘리트 2
  };

  const STAGES = {
    1: { n: STR('maps.dungeon.STAGES.1.n'), sub: STR('maps.dungeon.STAGES.1.sub'), diff: 1, hpMul: 1.15, atkMul: 1.45, dark: 0.34, ash: '205,240,120', torches: false,
      phases: PHASES_MEADOW, survive: [['slime', 0.3], ['goblin', 0.3], ['garcher', 0.15], ['bigslime', 0.1], ['toxslime', 0.15]], surviveMax: 10,
      boss: STR('maps.dungeon.STAGES.1.boss'), bossSub: STR('maps.dungeon.STAGES.1.bossSub'), bossGold: 160, elite: STR('maps.dungeon.STAGES.1.elite') },
    2: { n: STR('maps.dungeon.STAGES.2.n'), sub: STR('maps.dungeon.STAGES.2.sub'), diff: 2, hpMul: 1.15, atkMul: 0.95, dark: 0.66, ash: '160,150,170', torches: true,
      phases: PHASES, survive: [['ghoul', 0.4], ['dog', 0.15], ['bloat', 0.15], ['cultist', 0.15], ['crow', 0.15]], surviveMax: 12,
      boss: STR('maps.dungeon.STAGES.2.boss'), bossSub: STR('maps.dungeon.STAGES.2.bossSub'), bossGold: 250, elite: STR('maps.dungeon.STAGES.2.elite') },
    3: { n: STR('maps.dungeon.STAGES.3.n'), sub: STR('maps.dungeon.STAGES.3.sub'), diff: 3, hpMul: 1.4, atkMul: 1.32, dark: 0.5, ash: '255,140,60', torches: true, embers: true,
      phases: PHASES_ORC, survive: [['orc', 0.35], ['othrow', 0.15], ['wolf', 0.2], ['slave', 0.2], ['shaman', 0.1]], surviveMax: 14, surviveSemi: 20,
      boss: STR('maps.dungeon.STAGES.3.boss'), bossSub: STR('maps.dungeon.STAGES.3.bossSub'), bossGold: 360, elite: STR('maps.dungeon.STAGES.3.elite') },
    // v1.22 STAGE 4 잿빛 왕도 (1단계: 공간만 — 몬스터·보스는 임시로 성채 것을 쓴다)
    4: { n: STR('maps.dungeon.STAGES.4.n'), sub: STR('maps.dungeon.STAGES.4.sub'), diff: 4, hpMul: 1.55, atkMul: 1.4, dark: 0.6, ash: '196,190,180', torches: true, ashCity: true,
      phases: PHASES_ASH, survive: [['husk', 0.35], ['moth', 0.2], ['lancer', 0.15], ['cantor', 0.15], ['aguard', 0.15]], surviveMax: 16,
      boss: STR('maps.dungeon.STAGES.4.boss'), bossSub: STR('maps.dungeon.STAGES.4.bossSub'), bossGold: 480, elite: STR('maps.dungeon.STAGES.4.elite') },
  };

  // 이번 런의 마지막 스테이지: STAGE 2를 한 번 클리어하면 STAGE 3(오크 부락)이 열린다
  const lastStage = () => (G && G.last) || 4;
 // v1.22 3장을 깨면 항상 4장으로
  let STAGE = STAGES[SAVE.lastStage] ? SAVE.lastStage : 1;

  let FORGE_STG = null;
 // v1.02 대장간 방은 성채 설정에 대장간 분위기를 덮어씀
  const stName = n => (STAGES[n] && STAGES[n].n) || '';
 // v4.22 장 번호(STAGE 1 · 1장) 대신 지역 이름만 씀
 // 받침이 있으면 「으로」 (ㄹ 받침은 「로」)
  const STG = () => G && G.dun && G.dun.forge ? ((FORGE_STG = FORGE_STG || {})[G.dun.forgeKey] || (FORGE_STG[G.dun.forgeKey] = Object.assign({}, STAGES[2], FORGE_STGS[G.dun.forgeKey] || FORGE_STGS.A, { torches: false }))) : STAGES[G ? G.stage : STAGE];
 // v1.71 출장 대장간 3종
;


'use strict';

// 잿빛 왕관 원정대 — 05_dungeon.js : 던전 생성·방 진입·상호작용·길찾기·바닥 그리기, 오브젝트 도트, 보스 문 봉인, 특별한 방(상인·보물·야영지)

  // ================================================================ 던전 (v0.23) — 엔터 더 건전식 방 구조
  // 한 스테이지 = 방 그래프. 격전지는 들어가면 문이 잠기고 적을 모두 쓰러뜨려야 열린다.
  // 강적의 거처 2곳을 처치하면 보스 방 봉인이 풀린다. 갈림길·순환 고리·막다른 길 끝의 보물·상인, 금 간 벽 너머 잊힌 틈새.
  const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };

  const OPP = { n: 's', s: 'n', w: 'e', e: 'w' };

  const DOOR = { n: { x: 719, y: A.y0 }, s: { x: 719, y: A.y1 }, w: { x: A.x0, y: CY }, e: { x: A.x1, y: CY } };

  // 방 크기·모양 (v0.25): 스테이지마다 5종
  const SHAPES = {
    field: { w: 1000, h: 540, n: STR('maps.dungeon.SHAPES.field.n') }, trail: { w: 1100, h: 210, n: STR('maps.dungeon.SHAPES.trail.n') }, trailV: { w: 300, h: 640, n: STR('maps.dungeon.SHAPES.trailV.n') }, glade: { w: 560, h: 360, n: STR('maps.dungeon.SHAPES.glade.n') }, plain: { w: 1060, h: 580, n: STR('maps.dungeon.SHAPES.plain.n') },
    square: { w: 1000, h: 540, n: STR('maps.dungeon.SHAPES.square.n') }, fence: { w: 1100, h: 200, n: STR('maps.dungeon.SHAPES.fence.n') }, canyon: { w: 300, h: 640, n: STR('maps.dungeon.SHAPES.canyon.n') }, tents: { w: 560, h: 360, n: STR('maps.dungeon.SHAPES.tents.n') }, arena: { w: 1060, h: 580, n: STR('maps.dungeon.SHAPES.arena.n') }, arenaBoss: { w: 1180, h: 640, n: STR('maps.dungeon.SHAPES.arenaBoss.n') } /* v2.86 큰 방 1180×640 → 1060×580 · 3장 보스방은 그대로 */,
    hall: { w: 1000, h: 540, n: STR('maps.dungeon.SHAPES.hall.n') }, nook: { w: 480, h: 270, n: STR('maps.dungeon.SHAPES.nook.n') }, vault: { w: 400, h: 240, n: STR('maps.dungeon.SHAPES.vault.n') }, forge: { w: 420, h: 240, n: STR('maps.dungeon.SHAPES.forge.n') } /* v1.71 500×280 → 420×240 */, corridor: { w: 1100, h: 190, n: STR('maps.dungeon.SHAPES.corridor.n') }, corridorV: { w: 280, h: 640, n: STR('maps.dungeon.SHAPES.corridorV.n') }, chamber: { w: 540, h: 340, n: STR('maps.dungeon.SHAPES.chamber.n') }, greathall: { w: 1060, h: 580, n: STR('maps.dungeon.SHAPES.greathall.n') },
    plaza: { w: 1000, h: 540, n: STR('maps.dungeon.SHAPES.plaza.n') }, gallery: { w: 1100, h: 200, n: STR('maps.dungeon.SHAPES.gallery.n') }, belfry: { w: 290, h: 640, n: STR('maps.dungeon.SHAPES.belfry.n') }, sanctum: { w: 540, h: 340, n: STR('maps.dungeon.SHAPES.sanctum.n') }, court: { w: 1060, h: 580, n: STR('maps.dungeon.SHAPES.court.n') }, coronation: { w: 1180, h: 640, n: STR('maps.dungeon.SHAPES.coronation.n') }, altar: { w: 640, h: 300, n: STR('maps.dungeon.SHAPES.altar.n') } /* v2.52 재의 제단 */,
    seal: { w: 480, h: 300, n: STR('maps.dungeon.SHAPES.seal.n') }, // v4.15 봉인 제단 방 (보스 방 앞방) — 적 · 소품 · 텔레포터 없음 (altar는 4장 왕도 성문 앞이 이미 씀)
    start1: { w: 700, h: 400, n: STR('maps.dungeon.SHAPES.start1.n') }, start2: { w: 700, h: 400, n: STR('maps.dungeon.SHAPES.start2.n') }, start3: { w: 700, h: 400, n: STR('maps.dungeon.SHAPES.start3.n') }, start4: { w: 700, h: 400, n: STR('maps.dungeon.SHAPES.start4.n') }, // v3.20 장마다 들머리 (작게 · 그 장의 시설물을 정해진 자리에)
  };

  function setArena(sh) {
    A.x0 = 136 + Math.max(0, Math.round((1000 - sh.w) / 4) * 2); A.x1 = A.x0 + sh.w;
    A.y0 = 100 + Math.max(0, Math.round((540 - sh.h) / 4) * 2); A.y1 = A.y0 + sh.h;
    CX = (A.x0 + A.x1) / 2; CY = (A.y0 + A.y1) / 2;
    PILLARS = []; for (let x = A.x0 + 34; x <= A.x1 - 20; x += 157) PILLARS.push(x);
    if (G && (G.stage === 2 || G.stage === 4)) { const n = PILLARS.length; PILLARS = PILLARS.map((_, k) => Math.round((CX + (k - (n - 1) / 2) * 157) / 2) * 2); } // v3.29 2장 · 4장 기둥은 방 가운데 기준 좌우 대칭
    TORCHES = PILLARS.map(x => ({ x, y: A.y0 - 38 }));
    // 문은 장식 기둥 간격에 맞추지 않고 각 변의 정확한 중앙에 고정한다.
    const nx = Math.round(CX / 2) * 2;
    Object.assign(DOOR.n, { x: nx, y: A.y0 }); Object.assign(DOOR.s, { x: nx, y: A.y1 }); Object.assign(DOOR.w, { x: A.x0, y: CY }); Object.assign(DOOR.e, { x: A.x1, y: CY });
    NC = Math.ceil((A.x1 - A.x0) / NAV); NR = Math.ceil((A.y1 - A.y0) / NAV);
  }

  const doorIn = (d, k = 26) => ({ x: DOOR[d].x + (d === 'w' ? k : d === 'e' ? -k : 0), y: DOOR[d].y + (d === 'n' ? k : d === 's' ? -k : 0) });

  const ROOM_N = { seal: STR('maps.dungeon.ROOM_N.seal'), shrine: STR('maps.dungeon.ROOM_N.shrine'), altar: STR('maps.dungeon.ROOM_N.altar'), forge: STR('maps.dungeon.ROOM_N.forge'), start: STR('maps.dungeon.ROOM_N.start'), combat: STR('maps.dungeon.ROOM_N.combat'), elite: STR('maps.dungeon.ROOM_N.elite'), survive: STR('maps.dungeon.ROOM_N.survive'), rest: STR('maps.dungeon.ROOM_N.rest'), reward: STR('maps.dungeon.ROOM_N.reward'), shop: STR('maps.dungeon.ROOM_N.shop'), secret: STR('maps.dungeon.ROOM_N.secret'), boss: STR('maps.dungeon.ROOM_N.boss'), hidden: STR('maps.dungeon.ROOM_N.hidden'), lab: STR('maps.dungeon.ROOM_N.lab'), chapel: STR('maps.dungeon.ROOM_N.chapel') };

  // v1.21 챕터마다 다른 강적의 거처 이름·문구 (tier 4 = 첫째 강적의 거처, tier 9 = 둘째)
  const ELITE_ROOM = {
    1: { n: STR('maps.dungeon.ELITE_ROOM.1.n'), tag: STR('maps.dungeon.ELITE_ROOM.1.tag'), foe: STR('maps.dungeon.ELITE_ROOM.1.foe'), clear: STR('maps.dungeon.ELITE_ROOM.1.clear'), loot: STR('maps.dungeon.ELITE_ROOM.1.loot'),
      sub: { 4: STR('maps.dungeon.ELITE_ROOM.1.sub.4'), 9: STR('maps.dungeon.ELITE_ROOM.1.sub.9') } },
    2: { n: STR('maps.dungeon.ELITE_ROOM.2.n'), tag: STR('maps.dungeon.ELITE_ROOM.2.tag'), foe: STR('maps.dungeon.ELITE_ROOM.2.foe'), clear: STR('maps.dungeon.ELITE_ROOM.2.clear'), loot: STR('maps.dungeon.ELITE_ROOM.2.loot'),
      sub: { 4: STR('maps.dungeon.ELITE_ROOM.2.sub.4'), 9: STR('maps.dungeon.ELITE_ROOM.2.sub.9') } },
    3: { n: STR('maps.dungeon.ELITE_ROOM.3.n'), tag: STR('maps.dungeon.ELITE_ROOM.3.tag'), foe: STR('maps.dungeon.ELITE_ROOM.3.foe'), clear: STR('maps.dungeon.ELITE_ROOM.3.clear'), loot: STR('maps.dungeon.ELITE_ROOM.3.loot'),
      sub: { 4: STR('maps.dungeon.ELITE_ROOM.3.sub.4'), 9: STR('maps.dungeon.ELITE_ROOM.3.sub.9') } },
    4: { n: STR('maps.dungeon.ELITE_ROOM.4.n'), tag: STR('maps.dungeon.ELITE_ROOM.4.tag'), foe: STR('maps.dungeon.ELITE_ROOM.4.foe'), clear: STR('maps.dungeon.ELITE_ROOM.4.clear'), loot: STR('maps.dungeon.ELITE_ROOM.4.loot'),
      sub: { 4: STR('maps.dungeon.ELITE_ROOM.4.sub.4'), 9: STR('maps.dungeon.ELITE_ROOM.4.sub.9') } },
  };

  const ER = () => ELITE_ROOM[G && G.stage] || ELITE_ROOM[1];

  const roomName = t => t === 'ruin' ? RUIN.name() : t === 'den' ? DEN.name() : t === 'archive' ? ARCH.name() : t === 'home' && G ? HOME.name(G.cls) : t === 'elite' && G && G.dun && !G.dun.forge ? ER().n : ROOM_N[t];

  const roomTag = t => t === 'elite' ? ER().tag : ROOM_TAG[t];

  const ROOM_TAG = { shrine: STR('maps.dungeon.ROOM_TAG.shrine'), altar: STR('maps.dungeon.ROOM_TAG.altar'), forge: STR('maps.dungeon.ROOM_TAG.forge'), start: STR('maps.dungeon.ROOM_TAG.start'), combat: STR('maps.dungeon.ROOM_TAG.combat'), elite: STR('maps.dungeon.ROOM_TAG.elite'), survive: STR('maps.dungeon.ROOM_TAG.survive'), rest: STR('maps.dungeon.ROOM_TAG.rest'), reward: STR('maps.dungeon.ROOM_TAG.reward'), shop: STR('maps.dungeon.ROOM_TAG.shop'), secret: STR('maps.dungeon.ROOM_TAG.secret'), boss: STR('maps.dungeon.ROOM_TAG.boss'), hidden: STR('maps.dungeon.ROOM_TAG.hidden'), lab: STR('maps.dungeon.ROOM_TAG.lab'), chapel: STR('maps.dungeon.ROOM_TAG.chapel') };


  // withSeed: 04_monsters.js에서 불러올 때 먼저 써서 그쪽으로 옮김

  // ---------- 생성
  function genDungeon(stage) {
    for (let i = 0; i < 600; i++) { const D = tryGenDungeon(stage); if (D) return D; }
    throw new Error('던전 생성 실패');
  }

  function tryGenDungeon(stage) {
    const N = stage === 1 ? 12 : stage === 2 ? 13 : stage === 3 ? 14 : 15;
    const cells = new Map(), K = (x, y) => x + ',' + y, rooms = [];
    const add = (x, y) => { const r = { id: rooms.length, gx: x, gy: y, type: 'combat', doors: { n: null, s: null, w: null, e: null }, visited: false, seen: false, cleared: false, loot: [], seed: randi(1, 2e9) }; rooms.push(r); cells.set(K(x, y), r); return r; };
    const link = (a, b, d) => { a.doors[d] = b.id; b.doors[OPP[d]] = a.id; };
    const nbs = (x, y) => Object.keys(DIRS).filter(d => cells.has(K(x + DIRS[d][0], y + DIRS[d][1])));
    const at = (x, y, d) => cells.get(K(x + DIRS[d][0], y + DIRS[d][1]));
    add(0, 0);
    for (let guard = 0; rooms.length < N && guard < 3000; guard++) {
      const base = rooms[randi(0, rooms.length - 1)], d = pick(Object.keys(DIRS));
      const x = base.gx + DIRS[d][0], y = base.gy + DIRS[d][1];
      if (cells.has(K(x, y)) || nbs(x, y).length !== 1 || Math.abs(x) > 4 || Math.abs(y) > 3) continue;
      if (base.id === 0 && nbs(0, 0).length >= 3) continue;
      link(base, add(x, y), d);
    }
    if (rooms.length < N) return null;
    // 순환 고리: 양쪽에 방이 있는 빈 칸을 채워 두 갈래를 잇는다
    for (let l = 0; l < (stage === 1 ? 1 : 2); l++) {
      const cand = [];
      for (const r of rooms) for (const d in DIRS) { const x = r.gx + DIRS[d][0], y = r.gy + DIRS[d][1]; if (!cells.has(K(x, y)) && nbs(x, y).length === 2) cand.push([x, y]); }
      if (!cand.length) break;
      const [x, y] = pick(cand), nr = add(x, y);
      for (const d of nbs(x, y)) link(nr, at(x, y, d), d);
    }
    // 들머리에서의 거리
    const depth = rooms.map(() => -1); depth[0] = 0;
    for (const q = [0]; q.length;) { const r = rooms[q.shift()]; for (const d in r.doors) { const id = r.doors[d]; if (id != null && depth[id] < 0) { depth[id] = depth[r.id] + 1; q.push(id); } } }
    const deg = r => Object.values(r.doors).filter(v => v != null).length;
    const dead = rooms.filter(r => r.id !== 0 && deg(r) === 1).sort((a, b) => depth[b.id] - depth[a.id]);
    if (dead.length < 3) return null;
    const boss = dead[0]; if (depth[boss.id] < 4) return null;
    const foyer = rooms[Object.values(boss.doors).find(v => v != null)];
    if (foyer.doors.n !== boss.id) return null; // v4.15 보스 문은 봉인 제단 방 북쪽 벽
    if (foyer.id === 0) return null;
    foyer.type = 'seal'; // v4.15 보스 방 앞방은 봉인 제단 방
    rooms[0].type = 'start'; boss.type = 'boss';
    const free = () => rooms.filter(r => r.type === 'combat' && r !== foyer);
    const de = dead.filter(r => r.type === 'combat' && r !== foyer);
    if (de.length < 2) return null;
    de[0].type = 'reward';
    const shop = de.length > 1 ? de[de.length - 1] : pick(free()); shop.type = 'shop';
    let F = free().filter(r => depth[r.id] >= 2).sort((a, b) => depth[a.id] - depth[b.id]);
    if (F.length < 4) return null;
    const e1 = F[Math.floor((F.length - 1) / 2)], e2 = F[F.length - 1];
    e1.type = 'elite'; e1.tier = 4; e2.type = 'elite'; e2.tier = 9;
    F = free().sort((a, b) => Math.abs(depth[a.id] - 3) - Math.abs(depth[b.id] - 3));
    if (!F.length) return null;
    F[0].type = 'rest'; F[0].tier = 5;
    if (stage <= 4) { F = free().filter(r => depth[r.id] >= 2).sort((a, b) => Math.abs(depth[a.id] - 4) - Math.abs(depth[b.id] - 4)); if (!F.length) return null; F[0].type = 'shrine'; F[0].tier = 5; } // v3.25 빛의 샘 (1~4장 · 챕터마다 1개)
    F = free().filter(r => depth[r.id] >= 2);
    if (!F.length) return null;
    const sv = pick(F); sv.type = 'survive'; sv.tier = 10;
    const combats = rooms.filter(r => r.type === 'combat').sort((a, b) => depth[a.id] - depth[b.id]);
    if (combats.length < 3) return null;
    const TIERS = [1, 2, 3, 6, 7, 8];
    combats.forEach((r, i) => { r.tier = TIERS[Math.min(5, Math.floor(i * 6 / combats.length))]; });
    // 잊힌 틈새: 보스 옆이 아닌 빈 칸, 이웃이 하나뿐인 깊은 자리를 우선
    const sc = [];
    for (const r of rooms) {
      if (r.type === 'boss' || r.type === 'start' || r === foyer) continue; // v4.15 제단 방 벽엔 금 간 벽 없음
      for (const d in DIRS) {
        const x = r.gx + DIRS[d][0], y = r.gy + DIRS[d][1];
        if (cells.has(K(x, y)) || r.doors[d] != null) continue;
        const n = nbs(x, y);
        if (n.some(nd => at(x, y, nd).type === 'boss')) continue;
        sc.push({ x, y, r, d, n: n.length });
      }
    }
    if (!sc.length) return null;
    sc.sort((a, b) => (a.n - b.n) || (depth[b.r.id] - depth[a.r.id]));
    const s0 = pick(sc.filter(s => s.n === sc[0].n).slice(0, 4));
    const sec = add(s0.x, s0.y); sec.type = 'secret';
    link(s0.r, sec, s0.d); s0.r.crack = { dir: s0.d, hp: 3, broken: false };
    for (const r of rooms) {
      r.depth = depth[r.id] == null || depth[r.id] < 0 ? depth[s0.r.id] + 1 : depth[r.id];
      if (!r.tier) r.tier = Math.max(1, Math.min(8, r.depth + 1));
      if (r.type === 'boss') r.tier = 11;
    }
    // 텔레포터: 시작·상인·모닥불·보물·봉인·보스 앞방 + 일부 격전지
    for (const r of rooms) if (['start', 'shop', 'rest', 'reward', 'survive', 'boss', 'shrine'].includes(r.type) || (r.type === 'combat' && Math.random() < 0.3)) r.hasTele = true;
    // 방 모양: 양쪽 문만 있는 격전지는 오솔길·복도가 되기 쉽고, 엘리트·봉인은 넓은 방, 쉼터는 작은 방
    const [STD, COR, CORV, SMALL, BIG] = stage === 1 ? ['field', 'trail', 'trailV', 'glade', 'plain'] : stage === 4 ? ['plaza', 'gallery', 'belfry', 'sanctum', 'court'] : stage === 2 ? ['hall', 'corridor', 'corridorV', 'chamber', 'greathall'] : ['square', 'fence', 'canyon', 'tents', 'arena'];
    const wpick = arr => { let t = Math.random() * arr.reduce((a, b) => a + b[1], 0); for (const [k, w] of arr) { if (t < w) return k; t -= w; } return arr[0][0]; };
    for (const r of rooms) {
      const ds = Object.keys(r.doors).filter(d => r.doors[d] != null), hz = ds.every(d => d === 'w' || d === 'e'), vt = ds.every(d => d === 'n' || d === 's');
      r.shape = r.type === 'boss' ? (stage === 3 ? 'arenaBoss' : stage === 4 ? 'coronation' : STD)
        : r.type === 'combat' ? (hz && Math.random() < 0.8 ? COR : vt && Math.random() < 0.8 ? CORV : wpick([[STD, 3], [SMALL, 2], [BIG, 2], [COR, ds.length <= 3 && !ds.includes('n') ? 1 : 0], [CORV, ds.length <= 3 && !ds.includes('w') ? 1 : 0]]))
        : r.type === 'elite' ? wpick([[STD, 2], [BIG, 3]])
        : r.type === 'survive' ? wpick([[STD, 1], [BIG, 2]])
        : r.type === 'start' ? 'start' + stage
        : r.type === 'secret' ? 'vault' // v1.11 특별한 방은 작게
        : ['shop', 'rest', 'reward', 'shrine'].includes(r.type) ? 'nook'
        : SMALL;
      if (r === foyer) r.shape = 'seal'; // v4.15
    }
    // 모든 칸에 적어도 오솔길/복도 하나는 나오게
    if (!rooms.some(r => r.shape === COR || r.shape === CORV)) { const nsCount = r => ['n', 's'].filter(d => r.doors[d] != null).length; const c = rooms.filter(r => r.type === 'combat').sort((a, b) => nsCount(a) - nsCount(b))[0]; if (c) c.shape = nsCount(c) <= 1 ? COR : CORV; }
    for (const r of rooms) { r.waves = r.type === 'combat' || r.type === 'elite' ? STAGES[stage].phases[r.tier] : null; setArena(SHAPES[r.shape]); layoutRoom(r, stage); if (['combat', 'elite', 'survive'].includes(r.type)) r.hue = pick(['r', 'b', 'g']); } // v2.34 방 색 성향 · v2.46 보스방은 색 성향 없음 (잿빛·색 물결·빛 조각 없음)
    setArena(SHAPES[STD]);
    const loop2 = TRUTH.loop2(); /* v2.74 진엔딩 단서는 그 캐릭터의 전기가 만들어진 뒤(2회차)부터 */ if (loop2 && stage === 1 && !TRUTH.prep1(rooms)) return null; if (loop2 && stage === 2 && G.truthRun && G.truthRun.t1 && !TRUTH.prep2(rooms)) return null; /* v3.20 2장 단서: 이번 판에 1장 진실을 봤을 때만 */ // v2.59 2장: 벽의 인장 · 밀실 · 문장 석상 // v2.58 진엔딩 1장 단서: 점액 묻은 나무 · 숨은 방 · 문 앞 점액 · 폭발 흔적
    // 지도 경계
    const xs = rooms.map(r => r.gx), ys = rooms.map(r => r.gy);
    { const D0 = { rooms }; markInvader(D0, stage); } // v1.57 난입 방 지정
    return { rooms, start: rooms[0], boss, foyer, cur: null, eliteDone: 0, keys: 0, sock: [false, false], bossOpen: false, gate: null, stage, bx0: Math.min(...xs), bx1: Math.max(...xs), by0: Math.min(...ys), by1: Math.max(...ys) };
  }


  // ---------- 진입·진행
  function newDungeon() {
    G.dun = genDungeon(G.stage);
    G.mood = null;
    enterRoom(G.dun.start, null);
    if (!wmStart()) showStageParchment(G.stage, G.cls);
  }

  function setMood(m) { if (G.mood !== m) { G.mood = m; window.AudioSys.setMood(m, true); } }

  // v1.81: 챕터(1~4)마다 다른 칩튠 곡 — 탐험 '' · 봉인 'Survive' · 보스 'Boss' · 휴식 'Rest'
  function stageMood(k) { return 's' + clamp((G && G.stage) | 0, 1, 4) + k; }

  const hiddenDoor = (R, d) => (R.crack && R.crack.dir === d && !R.crack.broken) || TRUTH.sealHidden(R, d);
 // v2.59 인장 벽(닫힘)도 숨은 문
  function roomPillars(R) { // v3.65 방마다 벽 기둥 · 횃불 자리 정리 (enterRoom · 미리 그리기 공용)
    if (R.sealW) { PILLARS = PILLARS.filter(x => Math.abs(x - DOOR.n.x) > 100); TORCHES = TORCHES.filter(t => Math.abs(t.x - DOOR.n.x) > 100); }
    if (R.doors && R.doors.n != null && !R.sealW) { PILLARS = PILLARS.filter(x => Math.abs(x - DOOR.n.x) > 78); TORCHES = TORCHES.filter(t => Math.abs(t.x - DOOR.n.x) > 78); }
    if (R.type === 'altar') { PILLARS = [CX - 290, CX - 190, CX + 190, CX + 290]; TORCHES = PILLARS.map(x => ({ x, y: A.y0 - 38 })); }
  }

  function enterRoom(R, entry, opt = {}) {
    const D = G.dun, P = G.player, prevR = D.cur; // v3.64 직전 방
    if (G.kgAuto && D.cur && D.cur !== R) { G.kg = false; G.kgAuto = false; } // v2.19 다음 방으로 넘어가면 조작 안내를 접는다 (H로 다시)
    if (D.cur && D.cur !== R) D.cur.loot = G.loot.filter(l => l.life > 0);
    setArena(SHAPES[R.shape]);
    roomPillars(R);
    if (false) { PILLARS = PILLARS.filter(x => Math.abs(x - DOOR.n.x) > 100); TORCHES = TORCHES.filter(t => Math.abs(t.x - DOOR.n.x) > 100); } // v2.64 인장 벽 둘레엔 벽 기둥·깃발·횃불 없음
    if (false) { /* v3.65 roomPillars로 옮김 · v3.20 모든 장: 3장 부락에서도 북문 안에 횃불이 서던 문제 */ PILLARS = PILLARS.filter(x => Math.abs(x - DOOR.n.x) > 78); TORCHES = TORCHES.filter(t => Math.abs(t.x - DOOR.n.x) > 78); } // v3.19 북문 자리의 벽 기둥 · 횃불은 뺌 (문 · 문 옆 화로와 겹침)
    if (false) { /* v3.65 roomPillars로 옮김 */ } // v3.20 왕도 성문 방: 뒷벽 기둥 · 창 · 횃불을 성문 기준 좌우 대칭으로 (방 왼쪽 끝 기준이라 한쪽으로 쏠렸음)
    END.prepRoom(R); // v2.54 2회차부터 대관식장 가운데에 잿빛 왕의 흔적
    R.socks = sealSocks(R);
    if (prevR && prevR !== R && prevR.bm) prevR.bm.gone = true; // v4.86 암거래상은 방을 나가면 사라짐
    D.cur = R; R.visited = true; R.seen = true; if (!R.vn) R.vn = (D.vn = (D.vn || 0) + 1); // v4.90 들른 순서 (눈먼 자의 안대 텔레포터 목록)
    for (const d in R.doors) if (R.doors[d] != null && !hiddenDoor(R, d)) D.rooms[R.doors[d]].seen = true;
    G.meteorAim = false; G.wproj = []; G.dustC = []; G.soup = []; G.smoke = []; G.harp = null; G.mmet = []; G.tstopT = 0; G.enemies = []; G.tele = []; G.hazards = []; G.ashClouds = []; G.ashShots = []; G.proj = []; G.eproj = []; G.mproj = []; G.meteor = null; G.vortex = null; G.boss = null; G.bonfire = null;
    G.fx = []; G.parts = []; G.nums = []; G.corpses = R.keepC ? R.keepC.slice() : []; G.spawning = 0; // v2.38 난입자 시체는 방에 남음
    G.drums = R.drum ? [R.drum] : []; G.shocks = []; P.grab = null; P.thrown = null; P.lift = 0;
    G.loot = R.loot || []; R.loot = []; G.pfire = [];
    if (G.stats && G.stats.efx.has('first') && !R.cleared && ['combat', 'elite', 'survive', 'boss'].includes(R.type)) { P.critNext = true; P.firstCrit = true; P.firstN = 2; } /* v1.51 첫 적중 + 2번 더 */
    G.obs = R.obs; G.nav = R.nav; G.navDist = null; G.navT = 0;
    if (!R.sprites || (R.spritesN != null && R.spritesN !== spriteObsN(R))) { R.sprites = makeObsSprites(R); R.spritesN = spriteObsN(R); } // v2.85 장애물이 바뀐 방(진엔딩 단서 등)만 다시
    G.flies = G.stage === 1 && R.type !== 'forge' && R.type !== 'home' ? Array.from({ length: randi(6, 14) }, () => ({ x: rand(A.x0 + 20, A.x1 - 20), y: rand(A.y0 + 10, A.y1 - 20), rx: rand(10, 30), ry: rand(6, 16), s: rand(0.6, 1.4), p: rand(0, 6) })) : null;
    dg.clearRect(0, 0, W, H);
    floorCached(R); G.entryDt = true; P.staffUntil = time + 3; // v2.36 순례자의 지팡이 // v2.35 다시 들어간 방은 그려 둔 바닥을 그대로 · 들어온 직후 한 프레임은 시간 점프 없이
    G.phase = R.tier || 1;
    G.rs = { state: 'idle', t: 0, wave: 0, surviveT: 0 };
    G.sealed = false;
    // 플레이어 위치
    let p = entry ? doorIn(entry, 30) : opt.tele && R.tele ? { x: R.tele.x, y: R.tele.y + 22 } : { x: CX, y: Math.min(CY + 60, A.y1 - 30) };
    if (!entry && !opt.tele && R.type === 'boss') p = { x: CX, y: A.y1 - 60 };
    Object.assign(P, { x: p.x, y: p.y, state: 'idle', t: 0, lift: 0, giant: 0, queued: false, trail: [], trail2: [], inv: Math.max(P.inv, 0.6), iframe: 0 });
    solveObs(P, P.r);
    // 방 종류별
    const fresh = !R.cleared;
    if (R.type === 'combat' || R.type === 'elite' || R.type === 'survive' || R.type === 'boss') {
      if (fresh) { G.rs.state = 'intro'; sealRoom(true); }
    } else R.cleared = true;
    if (fresh && R.type === 'elite') banner(ER().n, ER().sub[R.tier] || STG().elite);
    if (fresh && R.type === 'survive') banner(STR('maps.dungeon.enterRoom.1'), STR('maps.dungeon.enterRoom.2', SURV_N));
    if (fresh && R.type === 'boss') { const kgQuiet = (G.stage === 3 && typeof TRUTH3 !== 'undefined' && TRUTH3.T3 && TRUTH3.T3.freed) || (G.stage === 4 && R.shape === 'coronation') /* v4.19 잿빛 왕: 이름 배너 · 등장음은 컷신 끝에 */; /* v3.80 저주가 풀린 크루가쉬: 이름 배너 · 보스 등장음 없이 조용히 (결투가 시작될 때 「약속의 결투」) */ if (!kgQuiet) banner(STG().boss, STG().bossSub); $('bossName').textContent = STG().boss; if (!kgQuiet) sfx('boss'); G.bossTime = 300; G.phase = 11; }
    if (R.type === 'shop') { shopHeartFix(R); BM.shopSack(R); } // v4.86 저주받은 금화 자루: 하트 회복 상품 없음
    if (R.type === 'rest') { G.bonfire = { x: CX + SR_FIRE.dx, y: CY + SR_FIRE.dy }; if (!R.healed) { R.healed = true; if (hasRelic('lantern')) { addArmor(1); lootFeed(STR('maps.dungeon.enterRoom.3'), '#ffd34d'); } /* v2.36 */ P.hp = G.stats.hp; banner(BISTRO.NAME, STR('maps.dungeon.enterRoom.4'), false, CX); /* v3.10 맵 가운데 */ /* v3.10 */ } }
    if (R.type === 'shop' && !R.greeted) { R.greeted = true; banner(STR('maps.dungeon.enterRoom.5'), STR('maps.dungeon.enterRoom.6')); }
    if (R.type === 'reward' && !R.greeted) { R.greeted = true; banner(STR('maps.dungeon.enterRoom.7'), { 1: STR('maps.dungeon.enterRoom.8'), 2: STR('maps.dungeon.enterRoom.9'), 3: STR('maps.dungeon.enterRoom.10'), 4: STR('maps.dungeon.enterRoom.11') }[G.stage] || ''); } // v4.15 숨은 보고 → 봉헌의 방
    if (hasRelic('oldmap')) for (const r of G.dun.rooms) if (r.type === 'secret') r.seen = true; // v2.29 낡은 지도
    if (fresh && R.type === 'boss' && hasRelic('gravedirt')) { addArmor(1); lootFeed(STR('maps.dungeon.enterRoom.12'), '#c8a880'); }
    if (R.type === 'secret' && !R.greeted) { rec('secret'); R.greeted = true; banner(STR('maps.dungeon.enterRoom.13'), STR('maps.dungeon.enterRoom.14')); }
    const RM = { den: 'den', ruin: 'ruin', rest: 'rmBistro', shop: 'rmShop', reward: 'rmReward', secret: 'rmSecret' }; // v3.19 쉬는 방마다 전용 곡 (비스트로 · 상점 · 숨은 보고 · 잊힌 틈새)
    if (RM[R.type]) setMood(RM[R.type]); else
    setMood(stageMood(R.type === 'boss' && fresh ? 'Boss' : R.type === 'survive' && fresh ? 'Survive' : ['rest', 'shop', 'secret', 'reward', 'shrine'].includes(R.type) ? 'Rest' : ''));
    if (R.type === 'shrine' && !R.greeted) { R.greeted = true; banner(STR('maps.dungeon.enterRoom.15'), STR('maps.dungeon.enterRoom.16')); } // v3.25
    if (R.type === 'start') {
      if (G.stage === 1) spawnDummy(); // v2.04 들머리 허수아비 (무기 시험용) · v4.22 1장에만 (2~4장 제거)
      if (G.stage === 1 && !SAVE.tutDone && !G.tutDone) { G.tut = { step: 0, moveT: 0, atkN: 0, skN: 0, awkN: 0, dashN: 0, doneT: 0 }; G.sealed = true; G.tutSeal = true; } // v3.64 튜토리얼을 마쳐야 통로가 열림
    } else if (G.tut) {
      G.tut = null;
    }
    if (R.type !== 'start' && prevR && prevR !== R && prevR.type === 'start' && G.player) { G.player.gauge = 0; } // v3.64 들머리를 나가면 궁극기 게이지 0 (튜토리얼 · 허수아비로 채운 게이지를 들고 나가지 않게)
    updateCamera(0, true);
  }

  // v2.04 허수아비: 맞고, 상태 이상이 걸리고, 죽지 않는다 (HP가 바닥나면 다시 가득) · 움직이거나 공격하지 않음
  function spawnDummy() {
    const cands = [[90, -30], [-90, -30], [90, 30], [-90, 30], [0, -60], [120, 0], [-120, 0]];
    let px = CX + 90, py = CY - 30;
    for (const [dx, dy] of cands) { const x = CX + dx, y = CY + dy; if (!obsHitL(G.obs || [], x, y, 16) && Math.hypot(x - G.player.x, y - G.player.y) > 40) { px = x; py = y; break; } }
    G.enemies.push({ type: 'dummy', x: px, y: py, hx: px, hy: py, z: 0, r: 9, hp: 500, maxHp: 500, atk: 0, def: 0, spd: 0, kbRes: 0, vx: 0, vy: 0, face: -1, walk: 0, lean: 0, flash: 0, rise: 0, state: 'idle', t: 0, squash: 0, glow: 0, hitT: 0 });
  }

  const isDummy = e => e && e.type === 'dummy';

  function restartRoom() { enterRoom(G.dun.cur, null); }

  function sealRoom(on) {
    if (G.sealed === on) return;
    G.sealed = on; if (!on) pasOnClear(); // v2.22 보관 패시브 (방을 비움)
    sfx(on ? 'heavy' : 'ready'); addShake(on ? 4 : 2);
    for (const d in DIRS) if (G.dun.cur.doors[d] != null && !hiddenDoor(G.dun.cur, d)) { const q = doorIn(d, 4); dust(q.x, q.y, 8); }
  }

  function doorState(R, d) {
    const id = R.doors[d]; if (id == null) return 'none';
    if (hiddenDoor(R, d)) return R.crack && R.crack.dir === d ? 'crack' : 'none';
    if (G.sealed) return 'sealed';
    if (G.dun.rooms[id].type === 'boss' && !G.dun.bossOpen) return 'boss';
    return 'open';
  }

  function goRoom(R, entry, tele) {
    if (G.trans) return;
    sfx(tele ? 'awaken' : 'dodge');
    G.trans = { t: 0, dur: tele ? 0.3 : 0.16, phase: 'out', go: () => enterRoom(R, entry, { tele }) };
  }

  function updateTrans(rdt) {
    const tr = G.trans; if (!tr) return false;
    tr.t += rdt;
    if (tr.phase === 'out') { if (tr.t >= tr.dur) { tr.go(); tr.phase = 'in'; tr.t = 0; } return true; }
    if (tr.t >= tr.dur) G.trans = null;
    return false;
  }

  function updateRoom(dt) {
    const D = G.dun, R = D.cur, rs = G.rs, P = G.player;
    rs.t += dt;
    const alive = G.enemies.filter(e => !e.dead).length;
    if (rs.state === 'intro' && rs.t > (R.type === 'boss' ? 1.4 : 0.55)) {
      rs.state = 'run'; rs.t = 0;
      if (R.waves) spawnWave(R.waves[0]);
      if (R.type === 'survive') { G.spawnT = 0; rs.ph = 0; rs.phT = 0; rs.idleT = 0; survivePhase(0); }
      if (R.type === 'boss') { G.bossClean = true; /* v2.02 무피격 판정 시작 */ if (G.stage === 1) spawnSlimeKing(); else if (G.stage === 3) spawnKrugash(); else if (G.stage === 4) spawnAshKing(); else spawnBoss(); }
    } else if (rs.state === 'invade') { if (alive === 0 && G.spawning === 0 && rs.t > 0.8) roomClear(); // v1.57 난입자를 쓰러뜨리면 클리어
    } else if (rs.state === 'run') {
      if (R.waves) {
        const last = rs.wave >= R.waves.length - 1;
        if (G.spawning === 0 && (last ? alive === 0 : alive <= (R.type === 'elite' || G.enemies.some(x => !x.dead && isSemi(x)) ? 0 : 2) && rs.t > 1.5)) { rs.wave++; rs.t = 0; if (rs.wave < R.waves.length) { spawnWave(R.waves[rs.wave]); sfx('growl', 0.8); addShake(2); } else roomClear(); }
      } else if (R.type === 'survive') { // v0.76: 4페이즈 리젠 방 — 페이즈마다 적이 계속 다시 나타나고, 시간이 지나면(또는 잠시 적이 없으면) 다음 페이즈. 4페이즈가 끝나면 남은 적을 정리
        rs.surviveT += dt; rs.phT += dt; G.spawnT -= dt;
        const PT = SURV_PT(), last = rs.ph >= SURV_N - 1, regen = !(last && rs.phT >= PT);
        if (regen && G.spawnT <= 0 && alive + G.spawning < survCap(rs.ph)) { G.spawnT = (G.stage === 1 ? 1.5 : 1.2) * (1 - rs.ph * 0.12); let r = Math.random(); for (const [t, w] of STG().survive) { if (r < w) { queueSpawn(t); break; } r -= w; } }
        rs.idleT = alive + G.spawning === 0 ? rs.idleT + dt : 0;
        if (!last && (rs.phT >= PT || (rs.idleT > 1.2 && rs.phT > 4))) { rs.ph++; rs.phT = 0; survivePhase(rs.ph); }
        else if (last && rs.phT >= PT && !rs.final) { rs.final = true; banner(STR('maps.dungeon.updateRoom.1'), STR('maps.dungeon.updateRoom.2')); sfx('grogi'); }
        { const c = Math.ceil(PT - rs.phT), k = rs.ph * 10 + c; if (c >= 1 && c <= 3 && rs.cdK !== k) { rs.cdK = k; banner(String(c), last ? STR('maps.dungeon.updateRoom.3') : STR('maps.dungeon.updateRoom.4')); sfx('blip', c === 1 ? 1.5 : 1); } }
        if (last && rs.phT >= PT && alive === 0 && G.spawning === 0) roomClear();
      }
    }
    updateNav(dt);
    G.crackCd = Math.max(0, (G.crackCd || 0) - dt);
    updateGate(dt); updateAmbush(dt);
    if (!G.sealed && !G.trans && !P.dead) checkDoors();
    // 상호작용 (F)
    G.prompt = P.dead ? null : nearInteract();
    updateGearCmp();
    if (take('f') && G.prompt) doInteract(G.prompt);
    { // v2.19 F 홀드: 주변에 상호작용할 것이 없으면 들고 있는 무기를 바닥에 내려놓는다 (장비창 안 열고)
      const cw = eqWeapon(G.cls), ok = cw && !P.dead && !G.trans && !(G.dun && G.dun.cur && G.dun.cur.type === 'forge');
      if (!keys['f']) G.dropHold = 0;
      else if (G.prompt || !ok) G.dropHold = -1; // 상호작용으로 누른 F는 버리기로 이어지지 않게 (뗄 때까지 잠금)
      else if (G.dropHold >= 0) { G.dropHold += dt; if (G.dropHold >= 0.7) { G.dropHold = -1; dropWeapon(cw, P.x + 16 * P.face, P.y + 8); G.stats = calcStats(G.buffs); P.hp = Math.min(P.hp, G.stats.hp); P.chainL = null; P.whipL = null; persist(); sfx('drop'); lootFeed(STR('maps.dungeon.updateRoom.5', cw.name), gradeOf(cw).c, 1400); } }
    }
    // 비밀 벽 힌트: 가까이 가면 가끔 먼지가 떨어진다
    if (R.crack && !R.crack.broken) { const c = crackPoint(R); if (Math.hypot(P.x - c.x, P.y - c.y) < 220 && Math.random() < dt * 2.5) G.parts.push({ x: c.x + rand(-12, 12), y: c.y - rand(0, 20), vx: rand(-6, 6), vy: rand(10, 30), t: rand(0.4, 0.8), c: pick(['#6a6470', '#4d4858', '#8a8478']), g: 60 }); }
    // 텔레포터 위 F 안내는 nearInteract에서
  }

  // 4페이즈 리젠 방 설정: 페이즈 길이, 페이즈별 최대 동시 적 수, 페이즈 시작 시 한꺼번에 몰려오는 적
  const SURV_CRY = { // v1.18 습격마다 표시되는 문구
    1: [STR('maps.dungeon.SURV_CRY.1.0'), STR('maps.dungeon.SURV_CRY.1.1'), STR('maps.dungeon.SURV_CRY.1.2'), STR('maps.dungeon.SURV_CRY.1.3')],
    2: [STR('maps.dungeon.SURV_CRY.2.0'), STR('maps.dungeon.SURV_CRY.2.1'), STR('maps.dungeon.SURV_CRY.2.2'), STR('maps.dungeon.SURV_CRY.2.3')],
    4: [STR('maps.dungeon.SURV_CRY.4.0'), STR('maps.dungeon.SURV_CRY.4.1'), STR('maps.dungeon.SURV_CRY.4.2'), STR('maps.dungeon.SURV_CRY.4.3')],
    3: [STR('maps.dungeon.SURV_CRY.3.0'), STR('maps.dungeon.SURV_CRY.3.1'), STR('maps.dungeon.SURV_CRY.3.2'), STR('maps.dungeon.SURV_CRY.3.3')],
  };

  const SURV_N = 4, SURV_PT = () => G.stage === 1 ? 14 : G.stage === 2 ? 15 : 16;

  const survCap = ph => Math.round(STG().surviveMax * (0.5 + ph * 0.17));

  function survivePhase(ph) {
    banner(ph === SURV_N - 1 ? STR('maps.dungeon.survivePhase.1') : STR('maps.dungeon.survivePhase.2'), /* v4.15 1/4 같은 차례 수 표시 없음 */ (SURV_CRY[G.stage] || SURV_CRY[1])[Math.min(ph, 3)]); sfx('growl', 0.8 - ph * 0.05); addShake(3 + ph);
    const n = 2 + ph; for (let i = 0; i < n; i++) { let r = Math.random(); for (const [t, w] of STG().survive) { if (r < w) { queueSpawn(t); break; } r -= w; } }
    if (G.stage === 3 && ph >= 2) queueSpawn(pick(['ocharge', 'otroll', 'ogrip']));
    if (G.stage !== 3 && ph === SURV_N - 1) queueSpawn(G.stage === 1 ? 'bigslime' : G.stage === 4 ? 'coffin' : 'bloat');
    if (G.stage === 4 && ph === 2) queueSpawn('herald');
  }

  function roomClear() {
    const R = G.dun.cur;
    if (R.invade && !R.invaded && !G.dun.rooms.some(r => r !== R && r.clearAt != null)) { // v5.17 이 지역의 첫 전투에서는 난입하지 않음 (첫 전투 뒤 이야기 장면과 「난입자」 문구가 겹치던 문제) — 아직 안 싸운 다른 전투방으로 넘김
      const nx = G.dun.rooms.filter(r => r !== R && !r.cleared && !r.invade && (r.type === 'combat' || r.type === 'survive')), area = r => SHAPES[r.shape] ? SHAPES[r.shape].w * SHAPES[r.shape].h : 0, mx = nx.length ? Math.max(...nx.map(area)) : 0;
      if (nx.length) pick(nx.filter(r => area(r) === mx)).invade = R.invade; delete R.invade; }
    if (R.invade && !R.invaded) { R.invaded = true; startInvasion(R); return; } // v1.57 난입
    R.cleared = true; R.clearAt = time; G.rs.state = 'done'; startPaint(R, G.player.x, G.player.y - 8); skShake(7, G.lastKillAng); // v2.34 빛 조각 · v3.25 마지막 적을 쓰러뜨리면 화면 흔들림
    sealRoom(false);
    if (R.type === 'elite') {
      const n = ++G.dun.eliteDone;
      { const k = SK().key; banner(ER().clear, n <= 1 ? STR('maps.dungeon.roomClear.1') : STR('maps.dungeon.roomClear.2', k)); } /* v4.15 1/2 · 2/2 대신 부문구 — 첫 방은 정체를 모름, 두 번째 방은 이름으로 */ sfx('grogi');
      { const q = freePoint(CX, CY + 44); spawnLoot('sealkey', q.x, q.y); G.fx.push({ kind: 'skybeam', x: q.x, y: q.y, w: 22, c: SK().rgb, t: 0.8, max: 0.8, up: true }); } // v1.18 봉인 열쇠
      // v2.32 정예 방은 상자 없음 (사용자 결정) — 봉인 열쇠 + 하트 또는 골드 확정
      { const P = G.player, q = freePoint(CX, CY - 10), heart = P.hp < G.stats.hp && Math.random() < 0.5; if (heart) spawnLoot('bigmeat', q.x, q.y); else { spawnLoot('pouch', q.x, q.y); spawnLoot('pouch', q.x, q.y); } G.fx.push({ kind: 'skybeam', x: q.x, y: q.y, w: 22, c: heart ? '255,90,100' : '255,210,120', t: 0.6, max: 0.6, up: true }); }
    } else if (R.type === 'survive') {
      if (!R.invaded) banner(STR('maps.dungeon.roomClear.3'), STR('maps.dungeon.roomClear.4')); // v4.15 난입자가 나왔으면 「난입자 격퇴」만
      R.chest = { x: CX, y: CY - 10, opened: false, kind: 'reward' };
      G.fx.push({ kind: 'skybeam', x: CX, y: CY - 10, w: 30, c: '255,210,120', t: 0.6, max: 0.6 });
    }
    if (R.invaded) { rec('invader'); rec('inv_' + (R.invade || 'panda')); /* v3.00 난입자별 기록 (기록보관소 석상) */ banner(STR('maps.dungeon.roomClear.5'), STR('maps.dungeon.roomClear.6')); R.chest = { x: CX, y: CY - 10, opened: false, kind: 'elite', inv: true }; G.fx.push({ kind: 'skybeam', x: CX, y: CY - 10, w: 30, c: '255,120,80', t: 0.6, max: 0.6 }); } // v1.57 난입자 처치 → 장비 3택1
    // 건전식 방 클리어 보상: 일정 확률로 보급품
    if (R.type === 'combat' && Math.random() < 0.35) { const p = freePoint(CX, CY); spawnLoot(pick(['meat', 'meat', 'orb', 'pouch']), p.x, p.y); }
    BM.onClear(); // v4.86 암거래상: 2~4장 일반 전투 방 클리어 직후 확률로 굴러 들어옴
    if (R.tele && !G.dun.teleHint) { G.dun.teleHint = true; lootFeed(TOUCH.on ? STR('maps.dungeon.roomClear.7') : `${STR('maps.dungeon.roomClear.h1')}<span class="key">TAB</span>${STR('maps.dungeon.roomClear.h2')}`, '#9fd2ff'); }
  }

  function freePoint(x, y) { for (let i = 0; i < 30; i++) { const a = rand(0, TAU), d = i * 6; const px = clamp(x + Math.cos(a) * d, A.x0 + 20, A.x1 - 20), py = clamp(y + Math.sin(a) * d, A.y0 + 20, A.y1 - 20); if (!obsHitL(G.obs || [], px, py, 14)) return { x: px, y: py }; } return { x, y }; }

  function checkDoors() {
    const P = G.player, R = G.dun.cur;
    for (const d in DIRS) {
      if (doorState(R, d) !== 'open') continue;
      if (R.sealW && R.sealW.dir === d) continue; // v2.67 인장 문은 F로 들어감
      const D0 = DOOR[d], inX = Math.abs(P.x - D0.x) < 20, inY = Math.abs(P.y - D0.y) < 20;
      if ((d === 'n' && inX && P.y <= A.y0 + P.r + 1) || (d === 's' && inX && P.y >= A.y1 - P.r - 1) || (d === 'w' && inY && P.x <= A.x0 + P.r + 1) || (d === 'e' && inY && P.x >= A.x1 - P.r - 1)) {
        goRoom(G.dun.rooms[R.doors[d]], OPP[d]); return;
      }
    }
  }

  function debugClearRoom() {
    const R = G.dun.cur;
    if (!G.rs || (G.rs.state !== 'intro' && G.rs.state !== 'run' && G.rs.state !== 'invade') || R.type === 'boss') return;
    G.enemies.forEach(e => { if (!e.dead) killEnemy(e, true); }); G.tele = []; G.spawning = 0;
    if (R.type === 'elite' || R.type === 'combat' || R.type === 'survive') roomClear();
  }

  function debugToBoss() {
    const D = G.dun; D.eliteDone = 2; D.sock = [true, true]; D.bossOpen = true; D.gate = null;
    const entry = Object.keys(D.boss.doors).find(d => D.boss.doors[d] != null);
    D.foyer.visited = D.foyer.seen = true; D.foyer.cleared = true;
    goRoom(D.boss, entry);
  }


  function debugToSeal() { // v4.15 테스트: 봉인 제단 방으로 (Shift+E) — 열쇠 2개를 든 상태로 처음부터 (보스 문은 다시 닫힘)
    const D = G.dun, R = D.foyer;
    if (!R || R.type !== 'seal') { lootFeed(STR('maps.dungeon.debugToSeal.1'), '#9a8f8a', 2500); return; }
    D.keys = 2; D.sock = [false, false]; D.gate = null; D.bossOpen = false; D.eliteDone = 2; R.visited = R.seen = true; R.cleared = true;
    goRoom(R, Object.keys(R.doors).find(d => R.doors[d] != null && R.doors[d] !== D.boss.id));
  }


  function debugToShrine() { // v3.25 테스트: 빛의 샘으로 (Shift+H) · 다시 쓸 수 있게 · 빛 각 45개
    const D = G.dun, R = D.rooms && D.rooms.find(r => r.type === 'shrine');
    if (!R) { lootFeed(STR('maps.dungeon.debugToShrine.1'), '#9a8f8a', 2500); return; }
    R.shrineUsed = false; R.shrineOpts = null; R.visited = R.seen = true; for (const c of ['r', 'b', 'g']) G.pal[c] = Math.max(G.pal[c] || 0, 45); renderPal(); /* 해금 기록이 남지 않게 hueGain을 거치지 않음 */
    if (D.cur === R) { lootFeed(STR('maps.dungeon.debugToShrine.2'), '#9fd2ff', 2000); return; }
    goRoom(R, Object.keys(R.doors).find(d => R.doors[d] != null));
  }

  function debugToRest() { // v3.10 테스트: 휴게방(비스트로)으로 바로 이동 (Shift+R). 이미 휴게방이면 주문만 다시 가능하게
    const D = G.dun, R = D.rooms && D.rooms.find(r => r.type === 'rest');
    if (!R) { lootFeed(STR('maps.dungeon.debugToRest.1'), '#9a8f8a', 2500); return; }
    R.used = false; R.visited = R.seen = true;
    if (D.cur === R) { lootFeed(STR('maps.dungeon.debugToRest.2'), '#9fd2ff', 2000); return; }
    goRoom(R, Object.keys(R.doors).find(d => R.doors[d] != null));
  }


  // ---------- 비밀 벽
  function crackPoint(R) { const d = R.crack.dir, p = DOOR[d]; return { x: p.x + (d === 'w' ? 6 : d === 'e' ? -6 : 0), y: p.y + (d === 'n' ? 6 : d === 's' ? -6 : 0) }; }

  function hitCrack(x, y, power = 1, rad = 40) { const a = (G && G.drums && G.drums.length ? hitDrums(x, y, power, rad) : false) | hitFolk(x, y, rad); return hitCrack0(x, y, power, rad) || a; }

  function hitCrack0(x, y, power = 1, rad = 40) {
    const R = G && G.dun && G.dun.cur; if (!R || !R.crack || R.crack.broken) return false;
    const c = crackPoint(R); if (Math.hypot(x - c.x, y - c.y) > rad) return false;
    if (G.crackCd > 0) return true;
    G.crackCd = 0.22; R.crack.hp -= power;
    debris(c.x, c.y, 10); sfx('block'); addShake(3); /* v1.08 역경직 제거 */
    G.fx.push({ kind: 'hitspark', x: c.x, y: c.y - 6, ang: rand(0, TAU), rot: 0, t: 0.12, max: 0.12, r: 18, c: '230,220,200' });
    if (R.crack.hp <= 0) {
      R.crack.broken = true;
      const S = G.dun.rooms[R.doors[R.crack.dir]]; S.seen = true;
      sfx('blast'); addShake(9); flashT = 0.08; flashColor = '#fff0d0'; debris(c.x, c.y, 30); dust(c.x, c.y, 20);
      banner(STR('maps.dungeon.hitCrack0.1'), STR('maps.dungeon.hitCrack0.2'));
      paintRoomFloor(R); { const i = FL_CACHE.findIndex(c => c.key === G.stage + ':' + R.id); if (i >= 0) FL_CACHE.splice(i, 1); }
    }
    return true;
  }


  // ---------- 상호작용: 상자 · 상인 · 텔레포터 · 모닥불
  // v2.02 피의 제단 도트: 돌 제단 + 핏물 그릇 + 촛불, 앞면 문양 (하트 = 장비를 바쳐 하트 / 칼 = 하트를 바쳐 장비)
  // v2.80 피의 제단 키움 (22×20칸): 받침 · 위로 좁아지는 몸통 · 앞면 문양 판 · 핏물 그릇 · 흘러내린 피 · 양끝 초 (하트 = 장비를 바쳐 하트 / 칼 = 하트를 바쳐 장비)
  const BALT = {"balt_gear": ["......................", "......................", ".......kkkkkkkk.......", ".kk...k11112222k..kk..", "kwWk.k1RrerrRRR2kkwWk.", "kwWkkk22RRrrRR22kkwWk.", "k1w111133333r331111w4k", "k13333r33333r33333334k", ".kk122R22223RR33344kk.", "..k1222444444443344k..", "..k124245E5E5523344k..", "..k12224EEEEE523344k..", "..k12224EEEEE524344k..", "..k122245EEE5523344k..", "..k1224455E55523344k..", "..k1222422222223344k..", ".kk1555555555555544kk.", "k22222222222222222222k", "k33333333333333444444k", "k55555555555555555555k"], "balt_gear_u": ["......................", "......................", ".k.....kkkkkkkk...k...", "k4k...k11112222k.k4k..", "kwWk.k1544444452kkwWk.", "kwWkkk2255445522kkwWk.", "k1w1111333333331111w4k", "k13333333333333333334k", ".kk1222222233333344kk.", "..k1222444444443344k..", "..k124245R5R5523344k..", "..k12224RRRRR523344k..", "..k12224RRRRR524344k..", "..k122245RRR5523344k..", "..k1224455R55523344k..", "..k1222422222223344k..", ".kk1555555555555544kk.", "k22222222222222222222k", "k33333333333333444444k", "k55555555555555555555k"], "balt_heart": ["......................", "......................", ".......kkkkkkkk.......", ".kk...k11112222k..kk..", "kwWk.k1RrerrRRR2kkwWk.", "kwWkkk22RRrrRR22kkwWk.", "k1w111133333r331111w4k", "k13333r33333r33333334k", ".kk122R22223RR33344kk.", "..k1222444444443344k..", "..k1242455S55523344k..", "..k1222455S55523344k..", "..k1222455S55524344k..", "..k122245SSS5523344k..", "..k1224455s55523344k..", "..k1222422222223344k..", ".kk1555555555555544kk.", "k22222222222222222222k", "k33333333333333444444k", "k55555555555555555555k"], "balt_heart_u": ["......................", "......................", ".k.....kkkkkkkk...k...", "k4k...k11112222k.k4k..", "kwWk.k1544444452kkwWk.", "kwWkkk2255445522kkwWk.", "k1w1111333333331111w4k", "k13333333333333333334k", ".kk1222222233333344kk.", "..k1222444444443344k..", "..k1242455355523344k..", "..k1222455355523344k..", "..k1222455355524344k..", "..k1222453335523344k..", "..k1224455355523344k..", "..k1222422222223344k..", ".kk1555555555555544kk.", "k22222222222222222222k", "k33333333333333444444k", "k55555555555555555555k"]};

  const ALTAR_PAL = { k: '#0e0a0c', y: '#ffd060', Y: '#fff0b0', w: '#e8e0cc', W: '#bcb4a0', R: '#5a0a10', r: '#a01218', e: '#d83a3a', '1': '#8a8478', '2': '#6a665c', '3': '#4e4a42', '4': '#34312c', '5': '#24221e', g: '#c9952a', G: '#8a6418', E: '#e0303a', S: '#d8d8e0', s: '#9a9aa8' };

  function drawAltar(a) {
    const key = 'balt_' + a.k + (a.used ? '_u' : ''), cv = art(key, () => gCanvas(fromRows(BALT[key]), ALTAR_PAL));
    drawShadow(a.x, a.y + 1, 20);
    const x0 = snap2(a.x - cv.width / 2), y0 = snap2(a.y - cv.height + 2);
    ctx.drawImage(cv, x0, y0);
    if (!a.used) for (const cx of [1, 18]) { const f = (Math.floor(time * 7) + cx) % 3; ctx.fillStyle = '#ff8a2a'; ctx.fillRect(x0 + cx * 2, y0 + 4, 2, 2); ctx.fillStyle = '#fff3c0'; ctx.fillRect(x0 + cx * 2 + (f === 1 ? 2 : 0), y0 + 2 - (f === 2 ? 2 : 0), 2, 2); }
  }

  function nearInteract() {
    const P = G.player, R = G.dun.cur, near = (o, d = 34) => Math.hypot(P.x - o.x, P.y - o.y) < d;
    { const ti = TRUTH.interact(); if (ti) return ti; } // v2.58 진엔딩 단서
    { const fi = forgeInteract(); if (fi) return fi; }
    { const ai = CA.interact(); if (ai) return ai; } // v2.52 재의 제단
    { const ei = END.interact(); if (ei) return ei; } // v2.54 떨어진 왕관
    { const hi = HOME.interact(); if (hi) return hi; } // v2.55 시작 장소 출구
    { const ri = ARCH.interact(); if (ri) return ri; } // v3.00 코코아의 기록 보관소
    { const di = DEN.interact(); if (di) return di; } // v3.17 영수 명수의 안전 놀이터
    { const bi = BM.interact(); if (bi) return bi; } // v4.86 암거래상
    if (R.chest && (!R.chest.opened || R.chest.pending) && !R.chest.fall && near(R.chest, 36)) return { k: 'chest', o: R.chest, x: R.chest.x, y: R.chest.y - 30, t: R.chest.pending ? STR('maps.dungeon.nearInteract.1') : R.chest.kind === 'boss' ? STR('maps.dungeon.nearInteract.2') : STR('maps.dungeon.nearInteract.3') };
    { const gl = nearGear(); if (gl) return { k: 'gear', o: gl, x: gl.x, y: gl.y - 30, t: wFull(G.cls) && gl.it.cls === G.cls ? STR('maps.dungeon.nearInteract.4') : STR('maps.dungeon.nearInteract.5') }; }
    if (R.socks && !G.dun.bossOpen && !G.dun.gate) for (const s of R.socks) if (!(s.dual ? G.dun.sock[0] && G.dun.sock[1] : G.dun.sock[s.i]) && near(s, s.rr || 36)) { const K = SK(), y = s.y - SOCK_H[SST()] - 8; /* v4.15 s.rr: 받침마다 상호작용 거리 */ return G.dun.keys > 0 ? { k: 'sock', o: s, x: s.x, y, t: `F ${K.act}` } : { k: 'none', o: s, x: s.x, y, t: K.need, bad: true }; }
    if (R.exit && near(R.exit, 26)) return { k: 'exit', o: R.exit, x: R.exit.x, y: R.exit.y - 30, t: R.type === 'forge' ? 'F ' + STR('maps.dungeon.toStage', stName(G.stage + 1)) : G.stage < lastStage() ? STR('maps.dungeon.nearInteract.6') : STR('maps.dungeon.nearInteract.7') };
    if (R.shop) for (const it of R.shop) if (!it.sold && near(it, 26)) return { k: 'shop', o: it, x: it.x, y: it.y - 34, t: `F ${SHOP_N[it.k]} · ${it.price}G`, bad: G.gold < it.price };
    if (R.altars) for (const a of R.altars) if (!a.used && near(a, 30)) { const t = altarText(a); return { k: 'altar', o: a, x: a.x, y: a.y - 40, t: t.t, bad: !t.ok }; }
    { const bi = BISTRO.interact(); if (bi) return bi; } // v3.10 쿠오 · 쿠키에게 말 걸기
    { const si = SHRINE.interact(R); if (si) return si; } // v3.25 빛의 샘
    if (G.bonfire && !R.used && near(G.bonfire, 50)) return { k: 'rest', o: G.bonfire, x: G.bonfire.x, y: G.bonfire.y + 20, t: STR('maps.dungeon.nearInteract.8') }; // v3.10 비스트로
    if (R.tele && R.cleared && near(R.tele, 22)) return { k: 'tele', o: R.tele, x: R.tele.x, y: R.tele.y - 24, t: STR('maps.dungeon.nearInteract.9') };
    return null;
  }

  // v2.02 피의 제단: 바칠 장비 = 장착하지 않은 레어 이상 중 가장 낮은 것
  const GRADE_I = { common: 0, rare: 1, unique: 2, legend: 3, rby: 4 };

  function altarFodder() {
    const eqIds = new Set(Object.values(eqOf(G.cls)));
    return SAVE.inv.filter(i => !eqIds.has(i.id) && GRADE_I[i.grade] >= 1 && i.grade !== 'rby').sort((a, b) => GRADE_I[a.grade] - GRADE_I[b.grade] || (a.lv || 0) - (b.lv || 0))[0] || null;
  }

  var altarText; // v4.27 옛 본문 삭제 (5줄) — 지금 쓰는 본체는 js/maps/blood_altar.js 에 있음

  var useAltar; // v4.27 옛 본문 삭제 (8줄) — 지금 쓰는 본체는 js/maps/blood_altar.js 에 있음

  function shopHeartFix(R) { // v2.39 최대 하트(6칸)면 상점의 빈 하트 그릇을 다른 물건으로 바꿈
    if (!R || !R.shop || !G || !G.stats || G.stats.hp < HEART_CAP) return;
    const s = R.shop.find(x => x.k === 'heartUp' && !x.sold); if (!s) return;
    const have = new Set(R.shop.map(x => x.k)), alt = [['armor', 220], ['vial', 55], ['orb', 45], ['iron', 30], ['meat', 100]].find(([k]) => !have.has(k) && !(k === 'orb' && G.cls === 'priest') && !(k === 'meat' && hasRelic('goldsack'))) || ['armor', 220];
    const mul = G.stage === 4 ? 1.9 : G.stage === 2 ? 1.3 : G.stage === 3 ? 1.6 : 1;
    s.k = alt[0]; s.price = Math.round(alt[1] * mul / 5) * 5;
  }

  const SHOP_N = { heartUp: STR('maps.dungeon.SHOP_N.heartUp'), meat: STR('maps.dungeon.SHOP_N.meat'), orb: STR('maps.dungeon.SHOP_N.orb'), vial: STR('maps.dungeon.SHOP_N.vial'), gear: STR('maps.dungeon.SHOP_N.gear'), iron: STR('maps.dungeon.SHOP_N.iron'), armor: STR('maps.dungeon.SHOP_N.armor') };

  function rollGradeW(w) { let r = Math.random() * w.reduce((a, b) => a + b, 0); const ks = ['common', 'rare', 'unique', 'legend']; for (let i = 0; i < 4; i++) { if (r < w[i]) return ks[i]; r -= w[i]; } return 'common'; }

  function doInteract(it) {
    const R = G.dun.cur;
    if (it.k === 'station') { openForge('station', it.o.k); return; }
    if (it.k === 'truth') { TRUTH.act(it); return; } // v2.58
    if (it.k === 'crownAltar') { CA.start(); return; } // v2.52
    if (it.k === 'endCrown') { END.start(); return; } // v2.54
    if (it.k === 'homeExit') { HOME.leave(); return; } // v2.55
    if (it.k === 'bounty') { BOUNTY.open(); return; } // v3.16 단군의 난입자 의뢰서
    if (it.k === 'homeTalk') { HOME.talkNpc(it.who); return; } // v3.16 하비 · 단군 대화
    if (it.k === 'arch') { ARCH.act(it); return; } // v3.00 코코아의 기록 보관소
    if (it.k === 'den') { DEN.act(it); return; } // v3.17 영수 명수의 안전 놀이터
    if (it.k === 'bm') { BM.act(it); return; } // v4.86 암거래상
    if (it.k === 'bis') { BISTRO.act(it); return; } // v3.10 쿠오 · 쿠키 대화
    if (it.k === 'none') { sfx('block'); return; }
    if (it.k === 'sock') { placeSeal(it.o); return; }
    if (it.k === 'exit') { // v1.01: 주우지 않은 보스 전리품이 있으면 한 번 더 확인
      if (R.type === 'forge') { sfx('awaken'); flashT = 0.15; flashColor = '#ffe0b0'; leaveForge(); return; }
      const left = (R.chest && R.chest.kind === 'boss' && !R.chest.opened) || G.dun.rooms.some(r => r.chest && r.chest.pending) || G.loot.some(l => l.type === 'gear');
      if (left && !(G.exitArm > time)) { G.exitArm = time + 3; sfx('block'); lootFeed(STR('maps.dungeon.doInteract.1'), '#ffb060', 3000); return; }
      sfx('awaken'); flashT = 0.15; flashColor = '#ffe0b0'; G.exitArm = 0;
      if (G.stage < lastStage()) stageClear(); else showResult(true); return;
    }
    if (it.k === 'gear') { collectLoot(it.o); it.o.life = -1; G.loot = G.loot.filter(l => l !== it.o); gearCmpId = null; sfx('select'); return; }
    if (it.k === 'chest') {
      const c = it.o; if (c.pending) { c.pending = false; spawnLoot('gear', c.x, c.y + 6, (c.pick && c.pick[0]) || rollChestWeapon(c.kind, c)); c.pick = null; return; } // 예전 저장의 보류 상자
      c.opened = true; c.openT = 0; if (hasRelic('glove')) { G.gold += 30; G.nums.push({ x: c.x, y: c.y - 26, v: '+30G', t: 0.9, c: '#ffd34d', s: 1 }); } // v2.29 도둑의 장갑
      sfx('drop'); sfx('coin'); addShake(3);
      G.fx.push({ kind: 'skybeam', x: c.x, y: c.y, w: 26, c: c.kind === 'secret' ? '200,140,255' : '255,210,120', t: 0.5, max: 0.5, up: true });
      spawnLoot('pouch', c.x, c.y + 6);
      if (c.kind === 'boss') { openBossChest(c); return; } // v0.98: 보스 장비는 상자에서
      if (c.kind !== 'reward' && (Math.random() < 0.3 + hueChest() || (c.inv && hasRelic('invhorn'))) && chestRelic(c)) { if (c.kind === 'secret') { spawnLoot('orb', c.x, c.y + 6); spawnLoot('bigmeat', c.x, c.y + 6); spawnLoot('armor', c.x, c.y + 6); G.crystal++; lootFeed(STR('maps.dungeon.doInteract.2'), '#9fd2ff'); } return; } // v2.32 숨은 보고 밖의 상자: 30% 유물 · 70% 무기
      if (c.kind === 'reward' || c.kind === 'elite') { const w = rollChestWeapon(c.kind, c); spawnLoot('gear', c.x, c.y + 6, w); if (w.grade === 'legend') sfx('legend'); return; } // v2.19 고르기 없이 무기 하나가 튀어나온다 (F로 줍기)
      const g = rollGradeW(c.kind === 'secret' ? [0, 66, 33, 1] : [40, 52, 7.7, 0.3]); // v2.40 잊힌 틈새 레전더리 4% → 1%
      spawnLoot('gear', c.x, c.y + 6, makeItem(G.cls, { grade: g }));
      if (c.kind === 'secret') { spawnLoot('orb', c.x, c.y + 6); spawnLoot('bigmeat', c.x, c.y + 6); spawnLoot('armor', c.x, c.y + 6); G.crystal++; lootFeed(STR('maps.dungeon.doInteract.3'), '#9fd2ff'); }
    } else if (it.k === 'shop') {
      const s = it.o;
      const half = hasRelic('twincoin') && G.freeBuy !== G.stage, price = half ? Math.ceil(s.price / 2) : s.price; // v2.29 쌍둥이 동전: 챕터마다 1개 50%
      if (G.gold < price) { sfx('block'); NPC_TALK.merchant = { line: pick([STR('maps.dungeon.doInteract.4', price - G.gold), STR('maps.dungeon.doInteract.5', price - G.gold), STR('maps.dungeon.doInteract.6', price - G.gold)]), until: time + 2.6, next: time + 9, near: true }; return; } // v2.93 골드 부족은 상인이 말주머니로
      if (half) { G.freeBuy = G.stage; lootFeed(STR('maps.dungeon.doInteract.7', price), '#f0c040'); } G.gold -= price; rec('spent', price); s.sold = true; sfx('coin');
      if (s.k === 'iron') { G.iron += 3; lootFeed(STR('maps.dungeon.doInteract.8'), '#c9b07a'); }
      else if (s.k === 'gear') spawnLoot('gear', s.x, s.y + 4, makeItem(G.cls, { grade: rollGradeW([0, 85, 14.5, 0.5]) }) /* v2.40 레전더리 1.5% → 0.5% */);
      else spawnLoot(s.k, s.x, s.y + 4);
      G.nums.push({ x: s.x, y: s.y - 30, v: String(s.price), t: 0.8, c: '#ffd34d', s: 2 });
    } else if (it.k === 'altar') {
      useAltar(it.o);
    } else if (it.k === 'shrine') { SHRINE.open();
    } else if (it.k === 'rest') {
      openRest();
    } else if (it.k === 'tele') openMap();
  }
 // 맵 가운데 // v3.10

  // ---------- 적 길찾기 (흐름장)
  function updateNav(dt) {
    if (!G.obs || !G.obs.length) { G.navDist = null; return; }
    G.navT -= dt; if (G.navT > 0 && G.navDist) return;
    G.navT = 0.25;
    G.navDist = navFlood(G.nav, G.player.x, G.player.y);
  }

  function losClear(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
    for (let k = 1; k < n; k++) { const i = navIdx(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); if (i >= 0 && !G.nav[i]) return false; }
    return true;
  }

  // 포위: 근접 잡몹은 각자 플레이어 둘레의 자리(slotAng)를 향해 다가가 사방을 막는다
  const SURROUND = new Set(['ghoul', 'dog', 'goblin', 'slime', 'bigslime', 'bloat']);

  function assignSlots() {
    const P = G.player, es = G.enemies.filter(e => !e.dead && SURROUND.has(e.type));
    if (!es.length) return;
    const an = e => Math.atan2(e.y - P.y, e.x - P.x);
    es.sort((a, b) => an(a) - an(b));
    const base = an(es[0]), n = es.length;
    es.forEach((e, i) => { e.slotAng = base + i * TAU / Math.max(n, 3); });
  }

  function slotAng(e, ang) {
    if (e.slotAng == null || !SURROUND.has(e.type)) return ang;
    const P = G.player, dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy), toP = Math.atan2(dy, dx);
    if (d > 240 || d < 34 || Math.abs(angDiff(ang, toP)) > 0.5) return ang;
    const R = Math.min(d * 0.55, 36);
    return Math.atan2(P.y + Math.sin(e.slotAng) * R - e.y, P.x + Math.cos(e.slotAng) * R - e.x);
  }

  function steer(e, ang) {
    ang = slotAng(e, ang);
    if (!G.navDist || e.type === 'crow' || e.type === 'boss') return ang;
    const P = G.player, toP = Math.atan2(P.y - e.y, P.x - e.x);
    if (Math.abs(angDiff(ang, toP)) > 0.8 || losClear(e.x, e.y, P.x, P.y)) return ang;
    const c = navIdx(e.x, e.y); if (c < 0) return ang;
    const i = c % NC, j = (c / NC) | 0; let best = -1, bd = 1e9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NC || nj >= NR) continue;
      const n = nj * NC + ni, v = G.navDist[n]; if (v >= 0 && v < bd) { bd = v; best = n; }
    }
    if (best < 0) return ang;
    return Math.atan2(A.y0 + (((best / NC) | 0) + 0.5) * NAV - e.y, A.x0 + (best % NC + 0.5) * NAV - e.x);
  }


  // ---------- 미니맵 · 지도 · 순간이동
  const shapeFit = r => { const sh = SHAPES[r.shape] || SHAPES.field; return { w: sh.w >= 1300 ? 1 : sh.w >= 1000 ? 0.82 : sh.w >= 500 ? 0.6 : 0.36, h: sh.h >= 700 ? 1 : sh.h >= 500 ? 0.82 : sh.h >= 300 ? 0.6 : 0.36 }; };

  const roomColor = (r) => ({ shrine: '#8a7ac8', boss: '#a02a34', shop: '#b08a2a', rest: '#c06a2a', reward: '#c0a040', secret: '#8a5ac0', elite: '#7a2a40', survive: '#5a4a7a', start: '#4a6a4a' }[r.type] || '#3a3444');

  const FIGHT_T = new Set(['combat', 'elite', 'survive', 'boss']);

  // 클리어 표시: 금색 체크 (검은 외곽선, s = 칸 크기)
  function drawCheck(x, y, s) {
    const cells = [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]], put = (c, col, o) => { ctx.fillStyle = col; for (const [cx, cy] of cells) { ctx.fillRect(x + cx * s - o, y + cy * s - o, s + o * 2, s + o * 2); ctx.fillRect(x + cx * s - o, y + (cy + 1) * s - o, s + o * 2, s + o * 2); } };
    put(cells, '#000', 1); put(cells, '#7dff9a', 0);
  }

  // v3.19 미니맵도 실제 방 크기 비율 (TAB 지도와 같은 규칙: 가장 큰 방 1180×640이 한 칸 + 틈 60% · 가 보지 않은 방은 같은 크기 네모)
  const mmSize = (r, cw, ch, gap) => { if (!r.visited) return { w: Math.round(cw * 0.5 / 2) * 2, h: Math.round(ch * 0.6 / 2) * 2 }; const sh = SHAPES[r.shape] || SHAPES.field, k = Math.min((cw + gap * 0.6) / 1180, (ch + gap * 0.6) / 640); return { w: Math.max(6, Math.round(sh.w * k / 2) * 2), h: Math.max(6, Math.round(sh.h * k / 2) * 2) }; };

  const MM = { phT: -1, phH: 52, key: '', c: null };
 // v1.78 미니맵 방 그림 캐시 (방 상태가 바뀔 때만 다시 그림)
  // v1.90 방 바닥에 남은 아이템 → 지도 아이콘 (장비가 있으면 가장 높은 등급 색)
  function roomLoot(r) {
    const arr = r === G.dun.cur ? G.loot : r.loot; if (!arr || !arr.length) return null;
    let n = 0, gi = -1;
    for (const l of arr) { if (!(l.life > 0)) continue; n++; if (l.type === 'gear') gi = Math.max(gi, { common: 0, rare: 1, unique: 2, legend: 3, rby: 4 }[l.it.grade]); }
    return n ? { n, c: gi >= 0 ? GRADES.find(g => g.k === ['common', 'rare', 'unique', 'legend', 'rby'][gi]).c : '#f0e8c8' } : null;
  }

  // v1.92 TAB 지도: 방 바닥 아이템 종류별 [아이콘 그리는 함수, 개수]
  function roomLootCats(r) {
    const arr = (r === G.dun.cur ? G.loot : r.loot) || [];
    const GI = { common: 0, rare: 1, unique: 2, legend: 3, rby: 4 }; let gear = null, gn = 0; const n = {}, key = {};
    for (const l of arr) { if (!(l.life > 0)) continue; if (l.type === 'gear') { gn++; if (!gear || GI[l.it.grade] > GI[gear.grade]) gear = l.it; } else { const k = l.type === 'bigmeat' ? 'meat' : l.type; n[k] = (n[k] || 0) + 1; if (k === 'sealkey') key.l = l; } }
    const out = [];
    if (r.chest && !r.chest.opened) out.unshift([(x, y) => drawMapIcon(MAP_CHEST, x, y), 1]); // v1.93 열지 않은 보물상자
    if (gear) out.push([(x, y) => drawMapIcon(MAP_SWORD, x, y), gn]); // v1.93 장비는 검 모양 하나로
    if (n.pouch) out.push([(x, y) => drawSprite('pouch', 'loot', 2, x, y, false), n.pouch]); // v3.26 지도에는 작은 금화 주머니 (v3.13 새 도트 pouchX는 바닥용 · 팔레트도 달라 지도에서 크게 깨져 보였음)
    if (n.meat) out.push([(x, y) => drawSprite('heartHalf', 'loot', 2, x, y, false), n.meat]);
    if (n.vial) out.push([(x, y) => drawSprite('vial', 'loot', 2, x, y, false), n.vial]);
    if (n.orb) out.push([(x, y) => drawSprite('orb', 'loot', 2, x, y, false), n.orb]);
    if (n.sealkey) out.push([(x, y) => drawSealKey(key.l, x, y), n.sealkey]);
    return out;
  }

  // v1.93 지도용 작은 아이콘 (2px 칸, 아래 가운데 기준)
  const MAP_SWORD = { rows: ['......wk', '.....wwk', '....wwk.', 'k..wwk..', 'kkwwk...', '.kgk....', 'kgkk....', 'kk......'], pal: { w: '#e8ecf4', k: '#1a1820', g: '#c8a050' } };

  const MAP_CHEST = { rows: ['.kkkkkk.', 'kyyyyyyk', 'kbbybbbk', 'kkkgkkkk', 'kbbgbbbk', 'kbbbbbbk', '.kkkkkk.'], pal: { k: '#140c08', y: '#ffd34d', b: '#8a5a2a', g: '#ffe9a0' } };

  function drawMapIcon(ic, x, y) {
    const h = ic.rows.length, w = ic.rows[0].length, x0 = (Math.round(x) & ~1) - w, y0 = (Math.round(y) & ~1) - h * 2;
    ic.rows.forEach((row, j) => { for (let i = 0; i < w; i++) { const c = ic.pal[row[i]]; if (!c) continue; ctx.fillStyle = c; ctx.fillRect(x0 + i * 2, y0 + j * 2, 2, 2); } });
  }

  function drawRoomLoot(cats, x, y, rw, rh) { // 아이콘(16px) + 개수 — 방 폭에 안 들어가면 개수부터 빼고, 그래도 넘치면 앞에서부터 들어가는 만큼 + 「+」
    const avail = rw - 14, wOf = cnt => cats.reduce((a, c) => a + 16 + (cnt && c[1] > 1 ? 12 : 0), 0) + (cats.length - 1) * 4;
    const cnt = wOf(true) <= avail; let list = cats, more = false;
    if (!cnt && wOf(false) > avail) { const n = Math.max(1, Math.floor((avail - 8 + 4) / 20)); list = cats.slice(0, n); more = n < cats.length; }
    const ws = list.map(c => 16 + (cnt && c[1] > 1 ? 12 : 0)), W = ws.reduce((a, b) => a + b, 0) + (list.length - 1) * 4 + (more ? 8 : 0), by = y + Math.max(rh - 5, Math.round(rh / 2) + 8); // v3.19 낮은 방에서는 아이콘을 방 가운데에
    let cx = Math.round(x + (rw - 12) / 2 - W / 2 + 2);
    ctx.save(); ctx.font = '8px Galmuri7'; ctx.textAlign = 'left';
    list.forEach(([draw, k], i) => {
      draw(cx + 8, by);
      if (cnt && k > 1) { ctx.fillStyle = '#000'; ctx.fillText('×' + k, cx + 18, by); ctx.fillStyle = '#f0e8d8'; ctx.fillText('×' + k, cx + 17, by - 1); }
      cx += ws[i] + 4;
    });
    if (more) { ctx.fillStyle = '#000'; ctx.fillText('+', cx + 1, by); ctx.fillStyle = '#f0e8d8'; ctx.fillText('+', cx, by - 1); }
    ctx.restore();
  }

  function drawLootMark(x, y, c, big) { // 작은 보석 모양 (검은 테두리)
    const s = big ? 2 : 1;
    ctx.fillStyle = '#000'; ctx.fillRect(x - s, y - 2 * s, 3 * s, 5 * s); ctx.fillRect(x - 2 * s, y - s, 5 * s, 3 * s);
    ctx.fillStyle = c; ctx.fillRect(x, y - s, s, 3 * s); ctx.fillRect(x - s, y, 3 * s, s);
  }

  const HF = { t: 0, L: null, R: null, dimL: false, dimR: false, a: 1 };

  function hudFade() {
    if (!G || !G._wt) return; const T = G._wt;
    if (!(time < HF.t)) { HF.t = time + 0.5; const pa = $('party'), ph = $('phase'); HF.L = pa ? { x: pa.offsetLeft, y: pa.offsetTop, w: pa.offsetWidth, h: pa.offsetHeight } : null; HF.R = ph ? { x: VW - 8 - 140, y: 8, w: 140, h: (MM.bot || 160) - 8 } : null; }
    const pts = []; const P = G.player; if (P && !P.dead) pts.push([P.x, P.y - 16]);
    for (const e of G.enemies) if (!e.dead && !isDummy(e)) pts.push([e.x, e.y - 14]);
    const hit = r => r && pts.some(([x, y]) => { const sx = T.a * x + T.e, sy = T.d * y + T.f; return sx > r.x - 8 && sx < r.x + r.w + 8 && sy > r.y - 8 && sy < r.y + r.h + 12; });
    const dl = hit(HF.L), dr = hit(HF.R);
    if (dl !== HF.dimL) { HF.dimL = dl; const pa = $('party'); if (pa) pa.classList.toggle('hudDim', dl); }
    if (dr !== HF.dimR) { HF.dimR = dr; const ph = $('phase'); if (ph) ph.classList.toggle('hudDim', dr); }
    HF.a += ((dr ? 0.28 : 1) - HF.a) * 0.25;
  }

  function drawMinimap() {
    const D = G.dun; if (!D) return;
    if (hasRelic('blindfold')) { MM.bot = 8; return; } // v4.86 눈먼 자의 안대: 미니맵 없음
    if (!(time < MM.phT)) { const ph = $('phase'); MM.phH = ph && ph.offsetHeight ? ph.offsetHeight : 52; MM.phT = time + 0.5; } // v1.78 패널 높이는 0.5초마다만 읽음
    const W0 = 140, H0 = 100, x0 = VW - 8 - W0, y0 = 8 + MM.phH + 6, cw = 30, ch = 20, gap = 8; // v1.39 단계 패널 바로 아래 6px · v1.91 방을 크게(16×11 → 30×20), 내 방 주변만
    MM.bot = y0 + H0;
    const key = D.cur.id + '|' + D.rooms.map(r => (r.seen ? 1 : 0) + (r.visited ? 2 : 0) + (r.cleared ? 4 : 0) + (r.tele ? 8 : 0) + (r.exit ? 16 : 0) + (r.chest && !r.chest.opened ? 32 : 0) + (r.crack && r.crack.broken ? 64 : 0) + (r.visited ? (((q) => q ? 'L' + q.n + q.c : '')(roomLoot(r))) : '')).join(',');
    const blink = Math.floor(time * 4) % 2;
    if (MM.key !== key || !MM.c || MM.dun !== D) { MM.key = key; MM.dun = D; const [mc, mg] = MM.c ? [MM.c, MM.g] : mkCanvas(W0, H0); MM.c = mc; MM.g = mg; mg.clearRect(0, 0, W0, H0);
      const ctx0 = ctx; ctx = mg; try { drawMinimapRooms(D, 0, 0, W0, H0, cw, ch, gap); } finally { ctx = ctx0; } }
    ctx.save(); ctx.globalAlpha = HF.a; /* v2.38 캐릭터·적이 뒤에 있으면 미니맵도 흐리게 */ ctx.drawImage(MM.c, x0, y0);
    ctx.font = '8px Galmuri7'; ctx.textAlign = 'right'; if (!TOUCH.on) drawKeyRow(ctx, VW - 12, y0 + H0 + 11, [['TAB', STR('maps.dungeon.drawMinimap.1')]], { align: 'right' }); // v2.63 키캡
    { const cur = D.cur, ms = mmSize(cur, cw, ch, gap), rw = ms.w, rh = ms.h, x = Math.round(x0 + W0 / 2 - rw / 2), y = Math.round(y0 + H0 / 2 - rh / 2);
      ctx.save(); ctx.strokeStyle = blink ? '#ffe39a' : '#fff'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, rw + 1, rh + 1); ctx.restore(); }
    ctx.restore();
  }

  function drawMinimapRooms(D, x0, y0, W0, H0, cw, ch, gap) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,6,12,.72)'; ctx.fillRect(x0, y0, W0, H0);
    ctx.strokeStyle = 'rgba(201,162,74,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y0 + 0.5, W0 - 1, H0 - 1);
    ctx.beginPath(); ctx.rect(x0 + 1, y0 + 1, W0 - 2, H0 - 2); ctx.clip();
    const cx = x0 + W0 / 2, cy = y0 + H0 / 2, cur = D.cur;
    const pos = r => ({ x: cx + (r.gx - cur.gx) * (cw + gap), y: cy + (r.gy - cur.gy) * (ch + gap) });
    ctx.fillStyle = '#6a6478';
    for (const r of D.rooms) { if (!r.visited) continue; for (const d in r.doors) { const id = r.doors[d]; if (id == null || hiddenDoor(r, d)) continue; const o = D.rooms[id]; if (!o.seen) continue; const p = pos(r), q = pos(o); if (DIRS[d][0]) ctx.fillRect(Math.round(Math.min(p.x, q.x)), Math.round(p.y) - 1, Math.round(Math.abs(q.x - p.x)), 2); else ctx.fillRect(Math.round(p.x) - 1, Math.round(Math.min(p.y, q.y)), 2, Math.round(Math.abs(q.y - p.y))); } } // v1.91 통로를 선으로
    for (const r of D.rooms) {
      if (!r.seen) continue;
      const ms = mmSize(r, cw, ch, gap), rw = ms.w, rh = ms.h, p = pos(r), x = Math.round(p.x - rw / 2), y = Math.round(p.y - rh / 2);
      if (r.visited) { ctx.fillStyle = roomColor(r); ctx.fillRect(x, y, rw, rh); }
      else { ctx.fillStyle = r.type === 'boss' ? 'rgba(160,40,52,.35)' : 'rgba(40,36,48,.9)'; ctx.fillRect(x, y, rw, rh); ctx.strokeStyle = r.type === 'boss' ? '#a02a34' : '#5a5466'; ctx.strokeRect(x + 0.5, y + 0.5, rw - 1, rh - 1); }
      if (r.visited && r.tele && r.cleared) { ctx.fillStyle = '#9fd2ff'; ctx.fillRect(x + rw - 6, y + 2, 4, 4); }
      if (r.exit) { ctx.fillStyle = '#ff7a40'; ctx.fillRect(x + 2, y + 2, 4, 4); }
      if (r.wellSeen) { ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x + 1, y + rh - 7, 6, 6); ctx.fillStyle = '#e09a30'; ctx.fillRect(x + 2, y + rh - 6, 4, 4); ctx.fillStyle = '#0b0a0e'; ctx.fillRect(x + 3, y + rh - 5, 2, 2); } // v3.19 다녀온 버려진 우물 (왼쪽 아래 · 호박색 고리)
      if (r.chest && !r.chest.opened && r.visited) { ctx.fillStyle = '#ffd34d'; ctx.fillRect(x + 2, y + 2, 4, 4); }
      if (r.cleared && FIGHT_T.has(r.type)) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y, rw, rh); drawCheck(Math.round(p.x - 5), Math.round(p.y - 3), 2); }
      if (r.visited) { const q = roomLoot(r); if (q) drawLootMark(x + rw - 4, y + rh - 4, q.c, true); } // v1.90 바닥 아이템 (오른쪽 아래 모서리)
    }
    ctx.restore();
  }

  const teleRooms = () => G.dun.rooms.filter(r => r.visited && r.tele && r.cleared);

  // v4.90 눈먼 자의 안대: 텔레포터에서 지도 대신 텔레포터 방 이름 목록만 (들른 순서 · 위치 · 통로 · 안 가 본 방은 보이지 않음)
  const blindMap = () => typeof hasRelic === 'function' && hasRelic('blindfold');
  const blindList = () => teleRooms().slice().sort((a, b) => (a.vn || 0) - (b.vn || 0));
  function blindLayout(L) { const RW = 232, RH = 24, GAP = 6, h = L.length * RH + Math.max(0, L.length - 1) * GAP; return { RW, RH, GAP, x0: (VW - RW) / 2, y0: Math.round((VH - h) / 2) & ~1, pos: i => ({ x: (VW - RW) / 2, y: (Math.round((VH - h) / 2) & ~1) + i * (RH + GAP) }) }; }
  function openMap() {
    if (mode !== 'play' || G.trans) return;
    mode = 'map'; sfx('blip');
    const L = blindMap() ? blindList() : teleRooms(); G.mapSel = L.includes(G.dun.cur) ? G.dun.cur : L[0] || null;
    for (const k in pressed) pressed[k] = false;
  }

  function closeMap() { mode = 'play'; for (const k in pressed) pressed[k] = false; }

  function mapLayout() {
    const D = G.dun, cols = D.bx1 - D.bx0 + 1, rows = D.by1 - D.by0 + 1;
    // v1.92~93 화면에 꽉 차게: 가로 728 · 세로 308(제목 아래 ~ 범례 위) 안에서 칸을 최대한 크게
    const side = G.stage === 2 && D.rooms.some(r => r.type === 'chapel' && r.oath && r.oath.read.length) ? 200 : 0, AW = 728 - side; // v2.66 「주운 구절」 패널 자리만큼 지도를 왼쪽으로
    const cw = Math.floor(clamp(AW / (cols * 1.3 - 0.3), side ? 36 : 50, 120) / 2) * 2, gap = Math.round(cw * 0.3 / 2) * 2;
    const ch = Math.floor(clamp(Math.min(cw * 0.64, 308 / (rows * 1.4 - 0.4)), 24, 80) / 2) * 2, gapY = Math.max(8, Math.round(ch * 0.4 / 2) * 2);
    const ox = (VW - side) / 2 - (cols * (cw + gap) - gap) / 2, oy = 64 + Math.max(0, (308 - (rows * (ch + gapY) - gapY)) / 2);
    return { cw, ch, gap, gapY, pos: r => ({ x: ox + (r.gx - D.bx0) * (cw + gap), y: oy + (r.gy - D.by0) * (ch + gapY) }) };
  }

  function updateMap() {
    if (take('tab') || take('escape') || take('m')) { closeMap(); return; }
    const blind = blindMap(), L = blind ? blindList() : teleRooms();
    const mv = [['arrowup', 'w', 0, -1], ['arrowdown', 's', 0, 1], ['arrowleft', 'a', -1, 0], ['arrowright', 'd', 1, 0]];
    if (blind) for (const [k1, k2, , dy] of mv) if ((take(k1) || take(k2)) && dy && L.length) { const i = Math.max(0, L.indexOf(G.mapSel)), j = clamp(i + dy, 0, L.length - 1); if (j !== i) { G.mapSel = L[j]; sfx('blip'); } }
    if (!blind) for (const [k1, k2, dx, dy] of mv) if (take(k1) || take(k2)) {
      const s = G.mapSel || G.dun.cur; let best = null, bd = 1e9;
      for (const r of L) { const vx = r.gx - s.gx, vy = r.gy - s.gy, along = vx * dx + vy * dy; if (along <= 0) continue; const sc = along + Math.abs(vx * dy - vy * dx) * 2; if (sc < bd) { bd = sc; best = r; } }
      if (best) { G.mapSel = best; sfx('blip'); }
    }
    let go = take('enter') || take(' ') || take('f');
    const clk = take('j') && mouse.active > 0; // v4.96 클릭은 한 번만 읽음 (안대 분기에서 먼저 읽어 버려 지도 방 클릭 순간이동이 안 되던 문제)
    if (clk && blind) { const B = blindLayout(L), hit = L.find((r, i) => { const p = B.pos(i); return mouse.x >= p.x && mouse.x <= p.x + B.RW && mouse.y >= p.y && mouse.y <= p.y + B.RH; }); if (hit) { G.mapSel = hit; go = true; } }
    else if (clk) {
      const M = mapLayout();
      const hit = L.find(r => { const p = M.pos(r); return mouse.x >= p.x && mouse.x <= p.x + M.cw && mouse.y >= p.y && mouse.y <= p.y + M.ch; });
      if (hit) { G.mapSel = hit; go = true; }
    }
    if (go && G.mapSel) {
      if (G.sealed) { sfx('block'); lootFeed(STR('maps.dungeon.updateMap.1'), '#ff7070'); return; }
      const t = G.mapSel; closeMap();
      if (t !== G.dun.cur) goRoom(t, null, true);
    }
  }

  function drawBlindMap() { // v4.90 눈먼 자의 안대: 이름 목록 (지도 창과 같은 바탕 · 글꼴 · 선택 테두리 · 키 안내)
    const D = G.dun, L = blindList(), B = blindLayout(L);
    ctx.fillStyle = 'rgba(6,5,10,.86)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center'; ctx.font = 'bold 12px Galmuri11'; ctx.fillStyle = '#ffe39a'; ctx.fillText(STG().n, VW / 2, 40);
    ctx.font = '8px Galmuri7'; ctx.fillStyle = '#9a92a8'; ctx.fillText(STR('maps.dungeon.blindMap.sub'), VW / 2, 54);
    const cnt = {}, tot = {}; for (const r of L) { const n = roomName(r.type); tot[n] = (tot[n] || 0) + 1; }
    L.forEach((r, i) => { const nm = roomName(r.type) || '', no = tot[nm] > 1 ? ' ' + (cnt[nm] = (cnt[nm] || 0) + 1) : '', { x, y } = B.pos(i), sel = r === G.mapSel; // 이름이 같은 방은 들른 순서대로 번호
      ctx.fillStyle = sel ? 'rgba(48,42,62,.98)' : 'rgba(30,27,36,.95)'; ctx.fillRect(x, y, B.RW, B.RH);
      ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, B.RW - 1, B.RH - 1);
      ctx.fillStyle = '#9fd2ff'; ctx.fillRect(x + 10, y + 10, 4, 4); // 지도 범례의 텔레포터 점
      ctx.textAlign = 'left'; ctx.font = '10px Galmuri9'; ctx.fillStyle = sel ? '#ffffff' : '#f0e8d8'; ctx.fillText(nm + no, x + 22, y + 16);
      if (r === D.cur) { ctx.textAlign = 'right'; ctx.font = '8px Galmuri7'; ctx.fillStyle = '#ffe39a'; ctx.fillText(STR('maps.dungeon.blindMap.here'), x + B.RW - 10, y + 15); }
      if (sel) { ctx.strokeStyle = Math.floor(time * 5) % 2 ? '#9fd2ff' : '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x - 2, y - 2, B.RW + 4, B.RH + 4); } });
    ctx.textAlign = 'center'; ctx.font = '8px Galmuri7'; ctx.fillStyle = '#8a8496';
    if (TOUCH.on) ctx.fillText(STR('maps.dungeon.drawMapOverlay.7'), VW / 2, VH - 26);
    else drawKeyRow(ctx, VW / 2, VH - 25, [['↑↓', STR('maps.dungeon.drawMapOverlay.9')], ['ENTER', STR('maps.dungeon.drawMapOverlay.10')], ['TAB', STR('maps.dungeon.drawMapOverlay.11')]]);
    ctx.textAlign = 'left';
  }

  function drawMapOverlay() {
    if (blindMap() && G.dun.rooms.length > 1) { drawBlindMap(); return; }
    const D = G.dun, M = mapLayout(), L = teleRooms();
    ctx.fillStyle = 'rgba(6,5,10,.86)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center'; ctx.font = 'bold 12px Galmuri11'; ctx.fillStyle = '#ffe39a';
    const solo = D.rooms.length === 1; // v3.19 시작 장소 · 대장간 · 안전 놀이터처럼 방 하나짜리 장소는 장 번호 없이 그 장소만 따로 띄움
    if (solo) ctx.fillText(roomName(D.cur.type) || '', VW / 2, 40);
    else { ctx.fillText(STG().n, VW / 2, 40);
    ctx.font = '8px Galmuri7'; ctx.fillStyle = '#9a92a8';
    ctx.fillText(STR('maps.dungeon.drawMapOverlay.1', ER().foe, D.eliteDone, sealHud(), D.bossOpen ? STR('maps.dungeon.drawMapOverlay.2') : STR('maps.dungeon.drawMapOverlay.3'), G.gold), VW / 2, 54); }
    // 통로
    ctx.fillStyle = '#5a5466';
    for (const r of D.rooms) { if (!r.visited) continue; const p = M.pos(r); for (const d in r.doors) { const id = r.doors[d]; if (id == null || hiddenDoor(r, d) || !D.rooms[id].seen) continue; const q = M.pos(D.rooms[id]), cx0 = p.x + M.cw / 2, cy0 = p.y + M.ch / 2, cx1 = q.x + M.cw / 2, cy1 = q.y + M.ch / 2; if (DIRS[d][0]) ctx.fillRect(Math.round(Math.min(cx0, cx1)), Math.round(cy0) - 2, Math.round(Math.abs(cx1 - cx0)), 4); else ctx.fillRect(Math.round(cx0) - 2, Math.round(Math.min(cy0, cy1)), 4, Math.round(Math.abs(cy1 - cy0))); } } // v1.93 통로 = 방 가운데끼리 잇는 선
    for (const r of D.rooms) {
      if (!r.seen) continue;
      const lootCats = r.visited ? roomLootCats(r) : [];
      // v3.19 가 본 방은 실제 방 크기 비율 그대로 (가장 큰 방 1180×640이 한 칸에 꽉 참 · 가로세로 같은 배율) — 가 보지 않은 방만 같은 크기의 네모
      const sh0 = SHAPES[r.shape] || SHAPES.field, kk = Math.min((M.cw + M.gap * 0.6) / 1180, (M.ch + M.gapY * 0.6) / 640) * (solo ? 2.2 : 1); // 칸 사이 틈의 60%까지 써서 조금 더 크게
      const rw = r.visited ? Math.max(12, Math.round(sh0.w * kk / 2) * 2) : Math.round(M.cw * 0.5 / 2) * 2, rh = r.visited ? Math.max(10, Math.round(sh0.h * kk / 2) * 2) : Math.round(M.ch * 0.6 / 2) * 2, p0 = M.pos(r), x = Math.round(p0.x + (M.cw - rw) / 2), y = Math.round(p0.y + (M.ch - rh) / 2);
      ctx.fillStyle = r.visited ? roomColor(r) : 'rgba(30,27,36,.95)'; ctx.fillRect(x, y, rw, rh);
      if (r.cleared && FIGHT_T.has(r.type)) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x, y, rw, rh); }
      ctx.strokeStyle = r.visited ? 'rgba(255,255,255,.15)' : r.type === 'boss' ? '#a02a34' : '#5a5466'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, rw - 1, rh - 1);
      ctx.font = '8px Galmuri7'; ctx.fillStyle = r.visited ? '#f0e8d8' : r.type === 'boss' ? '#ff8080' : '#6a6478';
      if (!lootCats.length || rh >= 34) ctx.fillText(r.visited || r.type === 'boss' ? (solo ? STR('maps.dungeon.drawMapOverlay.4') : roomTag(r.type) || roomName(r.type) || '') : '?', x + rw / 2, lootCats.length ? y + 12 : y + rh / 2 + 3); // 낮은 방은 아이콘만 (방 종류는 색으로)
      if (r.visited && r.tele) { ctx.fillStyle = r.cleared ? '#9fd2ff' : '#4a4560'; ctx.fillRect(x + rw - 6, y + 2, 4, 4); }
      if (r.cleared && FIGHT_T.has(r.type)) { drawCheck(x + rw - 5, y + rh - 6, 2); ctx.font = "8px Galmuri7"; }
      if (lootCats.length) drawRoomLoot(lootCats, x, y, rw, rh); // v1.92 바닥 아이템을 실제 모양(장비·골드·물약…)으로
      if (r === D.cur) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y - 1, rw + 2, rh + 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + rw / 2 - 2, y - 7, 4, 4); }
      if (r === G.mapSel) { ctx.strokeStyle = Math.floor(time * 5) % 2 ? '#9fd2ff' : '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 3, rw + 6, rh + 6); }
    }
    ctx.font = '8px Galmuri7'; ctx.fillStyle = '#8a8496';
    if (solo) { if (TOUCH.on) ctx.fillText(STR('maps.dungeon.drawMapOverlay.5'), VW / 2, VH - 26); else drawKeyRow(ctx, VW / 2, VH - 25, [['TAB', STR('maps.dungeon.drawMapOverlay.6')]]); ctx.textAlign = 'left'; return; } // 방 하나짜리 장소: 범례 · 순간이동 안내 없음
    if (TOUCH.on) ctx.fillText(L.length ? STR('maps.dungeon.drawMapOverlay.7') : STR('maps.dungeon.drawMapOverlay.8'), VW / 2, VH - 26);
    else drawKeyRow(ctx, VW / 2, VH - 25, L.length ? [['↑↓←→', STR('maps.dungeon.drawMapOverlay.9')], ['ENTER', STR('maps.dungeon.drawMapOverlay.10')], ['TAB', STR('maps.dungeon.drawMapOverlay.11')]] : [STR('maps.dungeon.drawMapOverlay.12'), ['TAB', STR('maps.dungeon.drawMapOverlay.13')]]); // v2.63 키캡
    ctx.textAlign = 'left'; const lg = (x, txt) => { ctx.fillStyle = '#8a8496'; ctx.fillText(txt, x, VH - 40); };
    ctx.fillStyle = '#9fd2ff'; ctx.fillRect(VW / 2 - 196, VH - 44, 4, 4); lg(VW / 2 - 189, STR('maps.dungeon.drawMapOverlay.14'));
    drawMapIcon(MAP_CHEST, VW / 2 - 134, VH - 36); lg(VW / 2 - 123, STR('maps.dungeon.drawMapOverlay.15'));
    drawMapIcon(MAP_SWORD, VW / 2 - 70, VH - 36); lg(VW / 2 - 59, STR('maps.dungeon.drawMapOverlay.16'));
    ctx.fillStyle = '#a02a34'; ctx.fillRect(VW / 2 - 28, VH - 44, 4, 4); lg(VW / 2 - 21, STR('maps.dungeon.drawMapOverlay.17'));
    ctx.fillStyle = '#5a5466'; ctx.fillRect(VW / 2 + 8, VH - 44, 4, 4); lg(VW / 2 + 15, STR('maps.dungeon.drawMapOverlay.18'));
    drawCheck(VW / 2 + 98, VH - 46, 1); lg(VW / 2 + 107, STR('maps.dungeon.drawMapOverlay.19'));

    ctx.textAlign = 'left';
  }

;


'use strict';

// 잿빛 왕관 원정대 — 07_worldmap.js : 챕터 시작 월드맵

  // ================================================================ v1.69 챕터 시작 월드맵
  // 240×160 도트 월드맵(4개 지역)을 화면 2px 칸으로 띄우고, 이번 챕터 지역만 밝히고(나머지는 어둡게),
  // 지나온 길을 이어 그은 뒤 금빛 테두리·노드 고리·챕터 이름 패찰을 보여 주고 F를 누르면 게임으로 넘어간다 (v2.56, 그리는 중 F는 건너뜀)
  const WM_IMG = 'data:image/png;base64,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';

  const WM_REGI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAACgCAMAAAAFBRFXAAADAFBMVEUAAAABAQECAgIDAwMEBAQFBQUGBgYHBwcICAgJCQkKCgoLCwsMDAwNDQ0ODg4PDw8QEBARERESEhITExMUFBQVFRUWFhYXFxcYGBgZGRkaGhobGxscHBwdHR0eHh4fHx8gICAhISEiIiIjIyMkJCQlJSUmJiYnJycoKCgpKSkqKiorKyssLCwtLS0uLi4vLy8wMDAxMTEyMjIzMzM0NDQ1NTU2NjY3Nzc4ODg5OTk6Ojo7Ozs8PDw9PT0+Pj4/Pz9AQEBBQUFCQkJDQ0NERERFRUVGRkZHR0dISEhJSUlKSkpLS0tMTExNTU1OTk5PT09QUFBRUVFSUlJTU1NUVFRVVVVWVlZXV1dYWFhZWVlaWlpbW1tcXFxdXV1eXl5fX19gYGBhYWFiYmJjY2NkZGRlZWVmZmZnZ2doaGhpaWlqampra2tsbGxtbW1ubm5vb29wcHBxcXFycnJzc3N0dHR1dXV2dnZ3d3d4eHh5eXl6enp7e3t8fHx9fX1+fn5/f3+AgICBgYGCgoKDg4OEhISFhYWGhoaHh4eIiIiJiYmKioqLi4uMjIyNjY2Ojo6Pj4+QkJCRkZGSkpKTk5OUlJSVlZWWlpaXl5eYmJiZmZmampqbm5ucnJydnZ2enp6fn5+goKChoaGioqKjo6OkpKSlpaWmpqanp6eoqKipqamqqqqrq6usrKytra2urq6vr6+wsLCxsbGysrKzs7O0tLS1tbW2tra3t7e4uLi5ubm6urq7u7u8vLy9vb2+vr6/v7/AwMDBwcHCwsLDw8PExMTFxcXGxsbHx8fIyMjJycnKysrLy8vMzMzNzc3Ozs7Pz8/Q0NDR0dHS0tLT09PU1NTV1dXW1tbX19fY2NjZ2dna2trb29vc3Nzd3d3e3t7f39/g4ODh4eHi4uLj4+Pk5OTl5eXm5ubn5+fo6Ojp6enq6urr6+vs7Ozt7e3u7u7v7+/w8PDx8fHy8vLz8/P09PT19fX29vb39/f4+Pj5+fn6+vr7+/v8/Pz9/f3+/v7////isF19AAAB1UlEQVR42u3cbW6DMBREUS/MC5uFvYV5CVVVtWkhFGJMbDx3/oGIlAP+eMhAKj0T708qxYsMeHZxd3ABDJg+DJhpaViwW6XlVlqGGTgAzw0OwIDpw4ABAwYMGDDz8I29/cDhBY7wAocZOLzAEV7gADw3OAADpg8DZh4GPFRpCRgwYAYtwBQegLl5AAwYMGBGaQoPx5uHYgf2Wz3sKGZBnEceeKgFMM9pcYUBAwYMGDBgCo87vV0qabVDq52zvD8sLXnSet88b4jrTxabZ8UDfgNAe5nrKw86knqvasD5MxeBpUvFqgKXLW/Viajx1opVCS5580ycu8R6IY/fvOKtBH+16ic51aZVn8Pe6ibdzKtGOcatbtK7eTtY/5cvPxuNm3Q/75K8dVDKzS9uL+9v8fYxqZWxxqvm2R/9Umkv7uc9kHToX+bTGQ7culWP6v0Gt+/Hg3ofTfrKFDfw0wCeHZwBAwYMmFEa8DBgmYHlBZa8wDIDywsseYEFeG6wANOkATMtAR670gJMLQ0YMGAGLcAUHoABc7fEFQbMtGRZWtottfgtpvktlxouiPMkngE424EzYMCAGbQAAwYMGDDTEuD7iPuCsx0424Ez4NnBGTBg+vCZfAA0Ld/zdJjdIwAAAABJRU5ErkJggg==';

  const WM_PATH = [[12,150],[13,149],[15,148],[16,148],[17,147],[18,146],[19,146],[20,145],[21,144],[22,144],[24,143],[25,142],[26,141],[27,141],[28,140],[29,139],[30,138],[31,138],[32,137],[33,136],[34,135],[35,134],[36,133],[37,132],[38,131],[39,131],[40,130],[41,129],[42,129],[43,128],[44,128],[45,128],[46,128],[48,128],[49,128],[50,128],[52,128],[53,129],[54,129],[56,129],[57,130],[59,130],[60,131],[62,131],[63,131],[65,132],[66,132],[68,132],[69,133],[71,133],[72,133],[74,133],[75,134],[77,134],[79,134],[80,135],[82,135],[84,135],[85,135],[87,135],[89,136],[90,136],[92,136],[94,136],[96,136],[97,136],[99,136],[101,136],[103,136],[105,136],[107,136],[109,136],[111,136],[113,136],[114,136],[116,136],[118,136],[119,136],[121,136],[122,136],[124,136],[125,136],[127,135],[128,135],[129,135],[130,135],[132,134],[133,134],[134,134],[135,134],[136,133],[137,133],[138,133],[139,132],[140,132],[142,131],[143,131],[145,130],[146,129],[148,128],[149,127],[151,127],[152,126],[153,125],[155,125],[156,124],[157,124],[158,123],[160,123],[162,122],[163,122],[164,122],[165,122],[167,122],[168,121],[170,121],[171,121],[173,121],[175,121],[177,120],[179,120],[181,120],[182,120],[184,120],[186,119],[187,119],[189,118],[190,118],[191,117],[192,117],[194,116],[195,116],[196,115],[197,114],[198,113],[199,113],[200,112],[201,111],[201,110],[202,109],[203,108],[204,107],[204,105],[204,103],[204,102],[204,100],[203,98],[202,96],[201,94],[200,93],[200,91],[199,90],[198,88],[198,87],[197,85],[196,84],[195,83],[194,82],[193,80],[192,79],[191,78],[190,77],[189,76],[188,75],[186,74],[185,73],[183,71],[182,71],[181,70],[180,70],[179,69],[178,68],[177,68],[176,67],[175,67],[174,66],[173,65],[172,65],[171,64],[170,63],[169,63],[168,62],[167,61],[166,61],[165,60],[164,59],[163,58],[162,58],[162,57],[161,56],[160,55],[159,54],[158,54],[157,53],[156,52],[156,51],[155,51],[154,50],[153,49],[152,47],[151,46],[150,44],[149,43],[148,42],[146,41],[145,40],[144,40],[143,40],[141,39],[139,39],[137,38],[135,38],[132,38],[130,37],[128,37],[125,37],[123,37],[121,36],[119,36],[117,36],[115,36],[113,36],[112,36],[111,36],[109,36],[108,37],[108,39],[108,40],[107,41],[106,42],[104,43],[103,43],[102,44],[101,45],[100,45],[98,46],[97,46],[96,47],[94,47],[93,48],[91,49],[90,49],[89,49],[87,50],[86,50],[85,50],[83,50],[82,51],[81,51],[79,51],[78,51],[77,51],[75,51],[74,51],[73,50],[72,50],[70,50],[69,50],[68,50],[67,50],[65,50],[63,50],[62,49],[60,49],[59,49],[58,49],[57,48]];
 // 길 픽셀 [x, y] 순서대로 (시작 → 1 → 2 → 3 → 4)
  const WM_FORGE = { 2: 90, 3: 156, 4: 221 };
 // v1.89 2~4장 출발점 = 앞 장 끝의 출장 대장간 (길 번호)
  const WM_NODE = {"1":[44,128,30],"2":[164,122,111],"3":[168,62,181],"4":[56,48,266]};
 // 스테이지 → [x, y, 길 번호]
  const WM_W = 240, WM_H = 160, WM_S = 2, WM_X = (VW - WM_W * WM_S) / 2, WM_Y = 4, WM_T = 6.0;
 // v1.70 4.4→7초 (사용자 요청: 더 길게) · v1.89 7→6초
  const WM = { ready: false, base: null, dim: {}, edge: {} };

  (function wmLoad() {
    const a = new Image(), b = new Image(); let n = 0;
    const done = () => { if (++n === 2) { try { wmBuild(a, b); } catch (err) { console.error(err); } } };
    a.onload = done; b.onload = done; a.src = WM_IMG; b.src = WM_REGI;
  })();

  function wmBuild(a, b) {
    const w = WM_W, h = WM_H, cv0 = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const cb = cv0(), xb = cb.getContext('2d'); xb.drawImage(a, 0, 0);
    const px = xb.getImageData(0, 0, w, h).data;
    const cr = cv0(), xr = cr.getContext('2d'); xr.drawImage(b, 0, 0);
    const rd = xr.getImageData(0, 0, w, h).data, reg = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) reg[i] = Math.round(rd[i * 4] / 60);
    const frame = (x, y) => x < 2 || y < 2 || x >= w - 2 || y >= h - 2;
    for (let k = 1; k <= 4; k++) {
      const cd = cv0(), xd = cd.getContext('2d'), id = xd.createImageData(w, h), D = id.data;
      const ce = cv0(), xe = ce.getContext('2d'), ie = xe.createImageData(w, h), E = ie.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, o = i * 4;
        if (frame(x, y)) continue;
        if (reg[i] !== k) { // 다른 지역: 채도를 빼고 푸르스름하게 어둡게
          const l = px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11;
          D[o] = l * 0.38 + px[o] * 0.06; D[o + 1] = l * 0.38 + px[o + 1] * 0.06; D[o + 2] = l * 0.46 + px[o + 2] * 0.08; D[o + 3] = 255;
        } else { // 이번 지역의 가장자리 = 금빛 테두리
          let edge = false;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 2 && ny >= 2 && nx < w - 2 && ny < h - 2 && reg[ny * w + nx] !== k) edge = true; }
          if (edge) { E[o] = 255; E[o + 1] = 214; E[o + 2] = 120; E[o + 3] = 255; }
        }
      }
      xd.putImageData(id, 0, 0); xe.putImageData(ie, 0, 0);
      WM.dim[k] = cd; WM.edge[k] = ce;
    }
    WM.base = cb; WM.ready = true;
  }

  function wmStart() {
    if (!WM.ready || !WM_NODE[G.stage]) return false;
    G.wm = { t: 0, s: G.stage, arrived: false };
    { const sk = $('wmSkip'); if (sk && !sk.wired) { sk.wired = true; sk.addEventListener('click', () => { if (G && G.wm) G.wm.skipClick = true; }); } }
    mode = 'wmap';
    for (const k in pressed) pressed[k] = false;
    return true;
  }

  function wmEnd() {
    G.wm = null; G.wmHome = null; { const ft = $('wmFoot'); if (ft) ft.classList.remove('on'); }
    for (const k in pressed) pressed[k] = false;
    if (CA.isRoom()) CA.greet(); else showStageParchment(G.stage, G.cls); // v2.52 왕도 성문 앞에서는 진입 문구를 성문이 열린 뒤로
  }

  function updateWorldIntro(dt) {
    const m = G.wm; if (!m) { mode = 'play'; return; }
    m.t += dt;
    // v2.56 F 키로 진행: 그리는 중이든 다 그린 뒤든 F 한 번이면 넘어감, 누르지 않으면 다 그린 뒤 기다린다 (터치는 탭) · ESC·「건너뛰기」 클릭도 같음
    const HOLD = WM_T - 0.7, go = () => take('f') || take('escape') || m.skipClick || (TOUCH.on && (take(' ') || take('enter') || take('j') || take('k')));
    { const ft = $('wmFoot'), on = !m.go && m.t >= 1.95; if (ft && ft.classList.contains('on') !== on) ft.classList.toggle('on', on); } // v2.56 지역 이름·설명이 다 나온 뒤 「F 건너뛰기」
    if (!m.go) {
      if (m.t > 0.5 && go()) { m.t = Math.max(m.t, HOLD); m.go = true; m.arrived = m.trace = true; sfx('select'); } // v2.56 F 한 번이면 언제든 바로 넘어감
      if (!m.go && m.t > HOLD) { m.t = HOLD; m.wait = (m.wait || 0) + dt; }
    }
    if (!m.trace && m.t >= 0.9) { m.trace = true; sfx('blip', 0.8); }
    if (!m.arrived && m.t >= 2.1) { m.arrived = true; sfx('select'); }
    if (m.t >= WM_T) wmEnd();
  }

  const wmStep = (v, n = 4) => Math.floor(clamp(v, 0, 1) * n) / n;
 // 페이드도 계단식(도트 느낌)
  function drawWorldIntro() {
    const m = G.wm; if (!m || !WM.ready) return;
    const t = m.t, s = m.s, S = WM_S, X0 = WM_X, Y0 = WM_Y;
    const A = t < 0.35 ? wmStep(t / 0.35) : t > WM_T - 0.7 ? wmStep((WM_T - t) / 0.7) : 1;
    if (A <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = A;
    ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, VW, VH);
    ctx.drawImage(WM.base, X0, Y0, WM_W * S, WM_H * S);
    // 다른 지역 어둡게
    const dA = wmStep((t - 0.45) / 0.4);
    if (dA > 0) { ctx.globalAlpha = A * dA; ctx.drawImage(WM.dim[s], X0, Y0, WM_W * S, WM_H * S); ctx.globalAlpha = A; }
    const P = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(X0 + x * S, Y0 + y * S, S, S); };
    // 지나온 길 (금빛) — 이번 구간은 이어 그어짐
    const i0 = s > 1 ? (WM_FORGE[s] != null ? WM_FORGE[s] : WM_NODE[s - 1][2]) : 0, i1 = WM_NODE[s][2];
    const tp = clamp((t - 0.9) / 1.2, 0, 1), ep = 1 - (1 - tp) * (1 - tp);
    const pre = (s === 1 && G.wmHome && HOME.wmPath(G.wmHome)) || [], tot = pre.length + (i1 - i0), cT = Math.round(tot * ep); // v2.55 시작 장소에서 출발하는 짧은 길
    const cur = i0 + Math.max(0, cT - pre.length);
    if (pre.length) { const [hx, hy] = pre[0]; for (const [dx, dy, c] of [[0, -2, '#c8a050'], [-1, -1, '#c8a050'], [1, -1, '#c8a050'], [-1, 0, '#8a6a3a'], [0, 0, '#100c08'], [1, 0, '#8a6a3a']]) P(hx + dx, hy + dy, c); // 시작 장소 표시 (작은 지붕)
      for (let i = 1; i < Math.min(cT, pre.length); i++) if (i % 4 !== 3) P(pre[i][0], pre[i][1], '#ffd86a'); }
    if (cT >= pre.length) for (let i = 0; i <= cur; i++) { if (i % 4 === 3) continue; const [x, y] = WM_PATH[i]; P(x, y, i <= i0 ? '#b08a3a' : '#ffd86a'); }
    // 지나온 노드는 붉은 X 표시
    for (let k = 1; k < s; k++) { const [x, y] = WM_NODE[k]; for (let d = -2; d <= 2; d++) { P(x + d, y + d, '#c83a2a'); P(x + d, y - d, '#c83a2a'); } }
    // 지역 테두리 (깜빡이다 고정)
    if (t > 1.0 && (t > 2.6 || Math.floor(t * 6) % 2 === 0)) ctx.drawImage(WM.edge[s], X0, Y0, WM_W * S, WM_H * S);
    // 원정대 깃발 (길 끝을 따라 이동, 2칸씩 통통)
    { const [x, y] = cT < pre.length ? pre[Math.max(0, cT)] : WM_PATH[cur], bob = m.arrived ? (Math.floor(t * 3) % 2) : 0;
      const FL = ['.kkk.', 'kyyyk', 'kyrrk', 'kyyk.', 'kp...', 'kp...', 'kp...'];
      const FC = { k: '#100c08', y: '#e8c060', r: '#a8302a', p: '#6a4a2a' };
      FL.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (FC[row[i]]) P(x - 1 + i, y - 12 + j - bob, FC[row[i]]); }); }
    // 노드 고리 (도착 후 퍼지는 도트 고리)
    if (m.arrived) {
      const [nx, ny] = WM_NODE[s], ph = ((t - 2.1) * 1.2) % 1, r = 8 + Math.floor(ph * 4) * 2;
      const seen = new Set(), col = ph < 0.5 ? '#ffe7a0' : '#c8a050';
      for (let a = 0; a < 64; a++) { const x = Math.round(nx + Math.cos(a / 64 * Math.PI * 2) * r), y = Math.round(ny + Math.sin(a / 64 * Math.PI * 2) * r * 0.8), key = x * 999 + y; if (!seen.has(key)) { seen.add(key); P(x, y, col); } }
    }
    // v3.84 네 지역을 묶은 이름(영원한 어둠의 땅) 띠는 월드맵에서 뺌
    // 챕터 이름 패찰
    const pA = wmStep((t - 1.6) / 0.35);
    if (pA > 0) {
      ctx.globalAlpha = A * pA;
      const st = STAGES[s], tx = VW / 2, nk = 'maps.dungeon.STAGES.' + s + '.n', en = (window.STR_EN && window.STR_EN[nk]) || st.n, ko = (typeof STR_KO !== 'undefined' && STR_KO[nk]) || st.n, isEn = typeof I18N !== 'undefined' && I18N.lang === 'en'; // v5.12 금테 명패 · 지역 이름은 타이틀 로고 서체(영문) · 아래 줄은 한글 이름 (영어 설정이면 영문 부제)
      const LT = LOGOTEXT(en), lw = LT.width * 2, lh = LT.height * 2, lb = 21, ny = lb + 6, sb = ny + lh + 16, ph = Math.ceil((sb + 9) / 2) * 2, pw = Math.max(400, Math.ceil((lw + 72) / 2) * 2), px0 = Math.round((VW - pw) / 2 / 2) * 2, py0 = Y0 + WM_H * S + 8;
      fxPlaque(ctx, px0, py0, pw, ph); fxGem(ctx, tx - 1, py0, '#b8302a', '#ff8a6a');
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      const tl = (txt, y, font, c) => { ctx.font = font; ctx.fillStyle = '#000'; ctx.fillText(txt, tx + 2, y + 2); ctx.fillStyle = c; ctx.fillText(txt, tx, y); };
      tl(STR('maps.dungeon.drawWorldIntro.1'), py0 + lb, '10px Galmuri9', '#c8a050');
      { const im = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(LT, Math.round((tx - lw / 2) / 2) * 2, py0 + ny, lw, lh); ctx.imageSmoothingEnabled = im; }
      tl(isEn ? st.sub : ko, py0 + sb, isEn ? '10px Galmuri9' : '12px Galmuri11', isEn ? '#a89a84' : '#d8c8a0');
    }
    ctx.globalAlpha = A;
    ctx.restore();
  }

  function drawTransition() {
    const tr = G && G.trans; if (!tr) return;
    const a = tr.phase === 'out' ? tr.t / tr.dur : 1 - tr.t / tr.dur;
    ctx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, VW, VH);
  }


  function startPhase(p) {
    window.AudioSys.setMood(stageMood(p === 11 ? 'Boss' : p === 5 ? 'Rest' : p === 10 ? 'Survive' : ''), true);
    G.phase = p; G.enemies = []; G.tele = []; G.hazards = []; G.proj = []; G.eproj = []; G.bonfire = null; G.vortex = null; G.boss = null;
    G.waveIdx = 0; G.spawning = 0; G.phaseT = 0; G.surviveT = 0; G.spawnT = 0; G.hazardT = 2;
    G.phaseState = 'intro';
    const P = G.player; P.state = 'idle'; P.dead = false; P.hp = Math.max(P.hp, 1);
    if (p === 11) { banner(STG().boss, STG().bossSub); $('bossName').textContent = STG().boss; sfx('boss'); G.bossTime = 300; }
    else banner(`${STG().n} · PHASE ${p}`, phaseLabel(p));
    if (p === 5) { G.bonfire = { x: clamp(P.x + 40, A.x0 + 30, A.x1 - 30), y: clamp(P.y - 20, A.y0 + 30, A.y1 - 30) }; P.hp = G.stats.hp; }
  }

  function phaseScale() { const p = Math.min(G.phase, 10); return { hp: 1 + 0.07 * (p - 1), atk: 1 + 0.05 * (p - 1) }; }


  function spawnPoint() {
    // 65%는 벽 가장자리·문 쪽에서 몰려 들어오고, 나머지는 방 안 빈자리. 플레이어와는 적당히 떨어진 곳
    const P = G.player, dmin = clamp(Math.min(A.x1 - A.x0, A.y1 - A.y0) * 0.45, 90, 200), obs = G.obs || [];
    const doors = G.dun && G.dun.cur ? Object.keys(G.dun.cur.doors).filter(d => G.dun.cur.doors[d] != null) : [];
    let best = null, bd = -1;
    for (let i = 0; i < 60; i++) {
      let x, y;
      const r = Math.random();
      if (r < 0.25 && doors.length) { const q = doorIn(pick(doors), 30); x = q.x + rand(-24, 24); y = q.y + rand(-14, 14); }
      else if (r < 0.65) { const side = randi(0, 3); x = side === 0 ? A.x0 + 24 : side === 1 ? A.x1 - 24 : rand(A.x0 + 24, A.x1 - 24); y = side === 2 ? A.y0 + 24 : side === 3 ? A.y1 - 24 : rand(A.y0 + 24, A.y1 - 24); }
      else { x = rand(A.x0 + 22, A.x1 - 22); y = rand(A.y0 + 22, A.y1 - 22); }
      x = clamp(x, A.x0 + 18, A.x1 - 18); y = clamp(y, A.y0 + 18, A.y1 - 18);
      if (obsHitL(obs, x, y, 18)) continue;
      const d = Math.hypot(x - P.x, y - P.y);
      if (d >= dmin && d < 480) return { x, y };
      if (d > bd) { bd = d; best = { x, y }; }
    }
    return best || freePoint(CX, CY);
  }

  function queueSpawn(type, at) {
    const pt = at || spawnPoint();
    G.spawning++;
    G.tele.push({ shape: 'spawn', x: pt.x, y: pt.y, r: isEliteT(type) ? 16 : type === 'bigslime' ? 13 : 10, t: 0, dur: 0.7, owner: null, onFire: () => { G.spawning--; G.enemies.push(makeEnemy(type, pt.x, pt.y)); burst(pt.x, pt.y - 6, '#2a1830', 10); } });
  }

  function spawnWave(w) { for (const [type, n] of w) for (let i = 0; i < n; i++) queueSpawn(type); }


  function updatePhase(dt) {
    G.phaseT += dt;
    const p = G.phase, alive = G.enemies.filter(e => !e.dead).length;
    if (G.phaseState === 'intro') {
      if (G.phaseT > 1.4) {
        G.phaseState = 'run'; G.phaseT = 0;
        if (STG().phases[p]) spawnWave(STG().phases[p][0]);
        if (p === 5) setTimeout(() => { if (G && G.phase === 5 && mode === 'play') openRest(); }, 900);
        if (p === 11) { if (G.stage === 1) spawnSlimeKing(); else if (G.stage === 3) spawnKrugash(); else if (G.stage === 4) spawnAshKing(); else spawnBoss(); }
      }
      return;
    }
    if (G.phaseState !== 'run') return;
    const PH = STG().phases;
    if (PH[p]) {
      if (alive === 0 && G.spawning === 0) {
        G.waveIdx++;
        if (G.waveIdx < PH[p].length) spawnWave(PH[p][G.waveIdx]);
        else phaseClear();
      }
    } else if (p === 10) {
      G.surviveT += dt;
      G.spawnT -= dt;
      if (G.spawnT <= 0 && alive + G.spawning < STG().surviveMax) { G.spawnT = G.stage === 1 ? 1.7 : 1.35; let r = Math.random(); for (const [t, w] of STG().survive) { if (r < w) { queueSpawn(t); break; } r -= w; } }
      if (G.surviveT >= 60) {
        G.enemies.forEach(e => { if (!e.dead) killEnemy(e, true); });
        G.tele = [];
        phaseClear();
      }
    }
  }

  function phaseClear() {
    G.phaseState = 'clear'; G.phaseT = 0;
    banner('PHASE CLEAR', G.phase === 10 ? STR('maps.dungeon.phaseClear.1') : '');
    setTimeout(() => { if (G && mode === 'play' && G.phaseState === 'clear') startPhase(G.phase + 1); }, 1600);
  }
