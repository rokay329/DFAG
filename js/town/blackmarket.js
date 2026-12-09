'use strict';
// 던리스: 잿빛 왕관 원정대 · js/town/blackmarket.js — v4.86 암거래상 (가칭 · 정식 이름은 정해지면 바꿈)
//  · 2 · 3 · 4장 일반 전투 방을 클리어한 직후 확률로 등장 (장마다 최대 한 번) — 15%에서 시작, 못 만난 채 전투 방을 클리어할 때마다 +5%, 최대 40%
//  · 그 방에서 플레이어 바로 옆 문을 뺀 가장 가까운 문 틈(맵 밖)에서 유저 캐릭터처럼 구르기로 굴러 들어옴 · 방을 나가면 사라짐 · 문이 하나뿐인 방에서는 판정하지 않음
//  · 몸은 쿤이와 같은 틀 · 털은 흰색 쪽 미색 · 세리안 꼬리 · 검은 망토 (시안: DFAG/_작업자료/시안/암거래상_시안7)
//  · 대기 모션은 쿤이와 같은 규칙 (1.3초 박자 · 몸 한 줄 접어 1칸 내려앉음 · 세 박자마다 깜빡임 · 네 박자마다 귀 까딱 · 꼬리 살랑)
//  · 말을 걸면 망토를 펼치고, 다 펼치면 구매 창(v4.87 · 환전하기 창과 같은 틀)에 디메리트가 강한 유물 2개를 보여 줌 · 창을 닫으면 망토를 여밈
//  · 유물: 골드로 구매 (카드를 고르고 한 번 더 눌러 구매) · 한 번 사면 버릴 수 없음 · 유물 칸이 가득 차면 살 수 없음
//  · 테스트: Shift+, (테스트 모드에서만) — 지금 방에 바로 굴러 들어옴
// ==================================================================================================
const BM = (() => {
  const D = {"F":{"000":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcCCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkCLCCCCcCCCCCck.....|.......kkkPPPkkPPPkk......|..........................","001":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcCCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkCLCCCCcCCCCCck.....|.......kkkPPPkkPPPkk......|..........................","010":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcCCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkkkkPPPkkPPPkk......|..........................","011":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcCCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkkkkPPPkkPPPkk......|..........................","100":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcwCCCCck.....|...kXXXCLCCCCcVCCCCck.....|....kkkCLCCCCcCCCCCck.....|.......kkkPPPkkPPPkk......|..........................","101":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcwCCCCck.....|...kXXXCLCCCCcVCCCCck.....|....kkkCLCCCCcCCCCCck.....|.......kkkPPPkkPPPkk......|..........................","110":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcwCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkkkkPPPkkPPPkk......|..........................","111":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcCCCCCck.....|..kVwWkCLCCCCcwCCCCck.....|...kXXXCLCCCCcCCCCCck.....|....kkkkkkPPPkkPPPkk......|..........................","200":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSwCck.....|..kVwWkCLCCCCcrSRVCck.....|...kXXXCLCCCCcrsstCck.....|....kkkCLCCCCcrRRRCck.....|.......kkkPPPkkPPPkk......|..........................","201":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSwCck.....|..kVwWkCLCCCCcrSRVCck.....|...kXXXCLCCCCcrsstCck.....|....kkkCLCCCCcrRRRCck.....|.......kkkPPPkkPPPkk......|..........................","210":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSwCck.....|..kVwWkCLCCCCcrSRVCck.....|...kXXXCLCCCCcrsstCck.....|....kkkkkkPPPkkPPPkk......|..........................","211":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSwCck.....|..kVwWkCLCCCCcrSRVCck.....|...kXXXCLCCCCcrsstCck.....|....kkkkkkPPPkkPPPkk......|..........................","300":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwk.....|..kVwWkCLCCCCcrSRsRmCk....|...kXXXCLCCCCcrsstNNCk....|....kkkCLCCCCcrRRRNYmCk...|.......kkkPPPkkPPPkRRCk...|...................kk.....","301":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwk.....|..kVwWkCLCCCCcrSRsRmCk....|...kXXXCLCCCCcrsstNNCk....|....kkkCLCCCCcrRRRNYmCk...|.......kkkPPPkkPPPkRRCk...|...................kk.....","310":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwk.....|..kVwWkCLCCCCcrSRsRmCk....|...kXXXCLCCCCcrsstNNmCk...|....kkkkkkPPPkkPPPkYmCk...|..........................","311":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwk.....|..kVwWkCLCCCCcrSRsRmCk....|...kXXXCLCCCCcrsstNNmCk...|....kkkkkkPPPkkPPPkYmCk...|..........................","400":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwkk....|..kVwWkCLCCCCcrSRsRmYCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkCLCCCCcrRRRNYmRCk..|.......kkkPPPkkPPPkRRRCk..|...................kkk....","401":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwkk....|..kVwWkCLCCCCcrSRsRmYCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkCLCCCCcrRRRNYmRCk..|.......kkkPPPkkPPPkRRRCk..|...................kkk....","410":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwkk....|..kVwWkCLCCCCcrSRsRmYCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkkkkPPPkkPPPkYmRCk..|.....................k....","411":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsSsRwkk....|..kVwWkCLCCCCcrSRsRmYCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkkkkPPPkkPPPkYmRCk..|.....................k....","500":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsZsRwkk....|..kVwWkCLCCCCcrSRsRmZCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkCLCCCCcrRRRNYmRCk..|.......kkkPPPkkPPPkRRRCk..|...................kkk....","501":"..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsZsRwkk....|..kVwWkCLCCCCcrSRsRmZCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkCLCCCCcrRRRNYmRCk..|.......kkkPPPkkPPPkRRRCk..|...................kkk....","510":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|..k.....kwwwwwwwwwwk......|.khkk...kwwnwwwwnwwk......|..khhkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsZsRwkk....|..kVwWkCLCCCCcrSRsRmZCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkkkkPPPkkPPPkYmRCk..|.....................k....","511":"..........................|..........................|..........................|..........................|..........k......k........|.........kVk....kVk.......|........kVpwkkkkwpVk......|.k......kwwwwwwwwwwk......|khkk....kwwnwwwwnwwk......|.khhkkk.kWwvwnnwvwwk......|..khhwwkWWwwwwwwwwWwk.....|..khwwwkVWwwwwwwwwwwk.....|.kVVwwwkLLCGOCCCCCCCk.....|.kVVwwwCLCCCCcrsZsRwkk....|..kVwWkCLCCCCcrSRsRmZCk...|...kXXXCLCCCCcrsstNNmRCk..|....kkkkkkPPPkkPPPkYmRCk..|.....................k...."},"PAL":{"k":"#0b0a0e","w":"#f8f4ea","W":"#e2dccd","V":"#bfb5a0","X":"#a39a86","h":"#fffdf8","p":"#eaa4a4","n":"#141010","v":"#4a3f3a","C":"#2a2632","c":"#1c1a22","L":"#433c4e","R":"#7c2c38","r":"#521c26","G":"#f0c860","O":"#a07a30","S":"#dfe3ea","s":"#8a8f9a","N":"#8a5a34","Y":"#f0c860","m":"#5a3a20","t":"#7a4a2a","Z":"#ffffff","P":"#3c2614"},"BALL":["....kkkkkk....","..kkCCCCCCkk..",".kCLLCCCCCCCk.",".kCLCCCCVwVCk.","kCLCCCCwwwwwCk","kCCCCCwnwwnwCk","kCCCCCwwwnwwCk","kCCCCCCwwwwCCk","kCCCCCCCCCCCck","khwCCCCCCCCcck",".kwwCCCCCCcck.",".kVwCCCCCccck.","..kkCCCcckk...","....kkkkkk...."],"W":26,"H":18,"OX":7,"OY":3};
  // ---------------------------------------------------------------- 유물 5종 (bm: 암거래상 전용 · 보스 · 상자에서 나오지 않음 · 버릴 수 없음)
  const RL = {
    shackle:   { c: '#a8acb4', base: 450, rows: ['..kkkkk..', '.kSSSSSk.', 'kSskkksSk', 'kSk...kSk', 'kSk...ksk', 'ksk...ktk', 'kttk.kTtk', '.kTtttTk.', '..kkkkk..'], pal: { k: '#0b0a0e', S: '#d0d4dc', s: '#7a7f8a', t: '#a0602e', T: '#6a3a1a' } },
    blindfold: { c: '#8a80a0', base: 400, rows: ['kk.....kk', 'kbk...kbk', '.kbkkkbk.', '..kPPPk..', '.kPpPPPk.', '.kPPPPPk.', '.kPPPPqk.', '..kPqqk..', '...kkk...'], pal: { k: '#0b0a0e', b: '#9a6a3a', P: '#3a3446', p: '#6a6280', q: '#26222e' } },
    scabbard:  { c: '#c0303a', base: 500, rows: ['......kkk', '.....kWwk', '....kRWk.', '...kNnk..', '..kNnk...', '.kNnk....', 'kGNk.....', 'kgk......', '.k.......'], pal: { k: '#0b0a0e', W: '#f0e6cc', w: '#b8a888', R: '#a3161c', N: '#7a5434', n: '#4c3420', G: '#f0c860', g: '#a07a30' } },
    sandglass: { c: '#c0303a', base: 500, rows: ['kkkkkkkkk', 'kOOOOOOOk', '.krrrrrk.', '..krrrk..', '...krk...', '..kgrgk..', '.kgggggk.', 'kOOOOOOOk', 'kkkkkkkkk'], pal: { k: '#0b0a0e', O: '#6a4a7a', r: '#c0303a', g: '#3a3446' } },
    goldsack:  { c: '#f0c040', base: 300, rows: ['..kkkkk..', '.kgYGGgk.', 'kgYGGGGgk', 'kGnGnGngk', 'kGnnnnngk', 'kGGGGGGgk', 'kgGGGGggk', '.kgggggk.', '..kkkkk..'], pal: { k: '#0b0a0e', G: '#f0c860', Y: '#fff0b0', g: '#a07a30', n: '#8a6024' } }, // v4.94 저주받은 금화: 자루 → 금화 한 닢 (왕관 문양)
  };
  const KEYS = Object.keys(RL);
  for (const k of KEYS) {
    RELICS[k] = { n: STR('town.blackmarket.RL.' + k + '.n'), d: STR('town.blackmarket.RL.' + k + '.d'), c: RL[k].c, den: true, bm: true }; // den: 보스 · 상자 · 기록 보관소 목록에서 빠짐
    RELIC_ART[k] = { rows: RL[k].rows, pal: RL[k].pal }; MAPS['relic_' + k] = RL[k].rows; PAL['relic_' + k] = RL[k].pal;
  }
  const CURSED = new Set(KEYS);
  const stMul = () => (G && G.stage === 4 ? 1.9 : G && G.stage === 3 ? 1.6 : G && G.stage === 2 ? 1.3 : 1); // 살구 상점과 같은 장별 배수
  const priceOf = k => Math.round(RL[k].base * stMul() / 5) * 5;

  // ---------------------------------------------------------------- 그림
  const PALX = D.PAL;
  const CV = {};
  const cv = (key, rows) => CV[key] || (CV[key] = gCanvas(fromRows(rows), PALX));
  // 서 있는 장면: 망토 단계 st(0 닫힘 · 1 여밈을 쥠 · 2 살짝 · 3 반쯤 · 4 다 젖힘 · 5 유물 반짝) · 숨 c · 꼬리 t · 깜빡임 b · 귀 e
  function standRows(st, c, t, b, e) {
    const r = D.F['' + st + c + t].split('|');
    if (!b && !e) return r;
    const g = r.map(x => x.split('')), o = c ? 1 : 0, Y = D.OY + o, X = D.OX;
    if (b) { for (let x = X; x < D.W; x++) { if (g[Y + 4][x] === 'n') g[Y + 4][x] = 'w'; if (g[Y + 5][x] === 'v') g[Y + 5][x] = 'n'; } }
    if (e) { g[Y][X + 3] = '.'; g[Y + 1][X + 2] = 'k'; g[Y + 1][X + 3] = 'k'; } // 쿤이와 같은 귀 까딱
    return g.map(x => x.join(''));
  }
  const standCv = (st, c, t, b, e) => cv('s' + st + c + t + b + e, standRows(st, c, t, b, e));
  // 구르기 공: 90°씩 돌려 그림 (칸 단위 회전 · 부드러운 회전 없음)
  const rot = rows => { const h = rows.length, w = rows[0].length, o = []; for (let x = 0; x < w; x++) { let s = ''; for (let y = h - 1; y >= 0; y--) s += rows[y][x]; o.push(s); } return o; };
  const BALLS = (() => { const a = [D.BALL]; for (let i = 1; i < 4; i++) a.push(rot(a[i - 1])); return a; })();
  const ballCv = (q, f) => cv('b' + q + f, f < 0 ? BALLS[q].map(r => r.split('').reverse().join('')) : BALLS[q]);
  // ---------------------------------------------------------------- 상태
  //  G.bmRun[장] = { p: 확률, done } · R.bm = { st, ... } (방마다, 방을 나가면 gone)
  const run = () => { G.bmRun = G.bmRun || {}; return G.bmRun[G.stage] || (G.bmRun[G.stage] = { p: 0.15, done: false }); };
  const cur = () => { const R = G && G.dun && G.dun.cur; return R && R.bm && !R.bm.gone ? R : null; };
  const doorsOf = R => Object.keys(R.doors || {}).filter(d => R.doors[d] != null && !hiddenDoor(R, d));
  const ROLL_T = 0.42, POST = 0.16, DIST = 104; // 플레이어 구르기와 같은 단계: 웅크림 → 다이브 → 말림(90°씩 한 바퀴) → 착지 → 튕김
  const K0 = 0.12, K1 = 0.24, K2 = 0.84;
  const spd = k => k < K0 ? 0.25 : k < K1 ? 0.9 : k < K2 ? 1 : 0.2, FN = K0 * 0.25 + (K1 - K0) * 0.9 + (K2 - K1) + (1 - K2) * 0.2;

  function canMeet(R) {
    if (!G || !G.dun || G.dun.forge || G.dun.home || G.dun.den || G.dun.lab || G.dun.ruin) return false;
    if (G.stage < 2 || G.stage > 4 || !R || R.type !== 'combat' || R.invaded || R.bm) return false;
    if (G.bmBought || KEYS.some(k => hasRelic(k))) return false; // v4.92 저주 유물은 한 판에 하나 — 산 뒤로는 나타나지 않음
    return doorsOf(R).length >= 2;
  }
  function onClear() { // 일반 전투 방 클리어 직후
    const R = G.dun.cur; if (!canMeet(R)) return;
    const S = run(); if (S.done) return;
    if (Math.random() < S.p) { S.done = true; spawn(R, 1.3); }
    else S.p = Math.min(0.4, S.p + 0.05);
  }
  function spawn(R, delay) {
    const P = G.player, ds = doorsOf(R); if (!ds.length) return false;
    const byD = ds.slice().sort((a, b) => Math.hypot(DOOR[a].x - P.x, DOOR[a].y - P.y) - Math.hypot(DOOR[b].x - P.x, DOOR[b].y - P.y)), d = byD.length > 1 ? byD[1] : byD[0]; // 플레이어 바로 옆 문(들어온 문)은 빼고 그다음으로 가까운 문 — 굴러 들어오는 모습이 화면에 보이게
    const out = doorIn(d, -22), inn = doorIn(d, 22), ang = Math.atan2(inn.y - out.y, inn.x - out.x);
    const stock = KEYS.filter(k => !hasRelic(k)).sort(() => Math.random() - 0.5).slice(0, 2); // v4.88 늘 두 개 (가진 것을 빼고 남은 게 하나뿐이면 하나)
    let sp = null; for (let i = 0; i < 40 && !sp; i++) { const a = rand(0, TAU), dd = rand(80, 120), x = clamp(P.x + Math.cos(a) * dd, A.x0 + 48, A.x1 - 48), y = clamp(P.y + Math.sin(a) * dd * 0.7, A.y0 + 56, A.y1 - 40); if (!obsHitL(G.obs, x, y, 18) && Math.hypot(x - P.x, y - P.y) > 64) sp = { x: Math.round(x) & ~1, y: Math.round(y) & ~1 }; } // v5.17 A안: 연기 속에서 나타날 자리
    if (!sp) sp = freePoint(inn.x, inn.y);
    R.bm = { st: 'wait', t: -(delay || 0), door: d, x: sp.x, y: sp.y, sx: sp.x, sy: sp.y, a: ang, face: sp.x <= P.x ? 1 : -1, cape: 0, capeT: 0, capeDir: 0, stock: stock.map(k => ({ k, price: priceOf(k), sold: false, look: false })), say: [], sayT: 0, talked: false, t0: time };
    return true;
  }
  function say(lines, gap = 1.5) { const B = cur(); if (!B) return; B.bm.say = lines.slice(); B.bm.sayT = 0; B.bm.gap = gap; }
  const L = k => STR('town.blackmarket.L.' + k);

  // 망토 단계 연출 (1/15초 칸)
  const OPEN = [1, 1, 1, 2, 2, 3, 3, 4, 4], CLOSE = [4, 3, 3, 2, 2, 1, 1];
  function capeTo(B, open) { if (open && (B.capeDir > 0 || B.capeAt === 4)) return; if (!open && (B.capeDir < 0 || B.capeAt === 0)) return; B.capeDir = open ? 1 : -1; B.capeT = 0; }
  function capeStage(B) {
    if (B.capeDir > 0) { const i = Math.floor(B.capeT * 15); if (i >= OPEN.length) { B.capeDir = 0; B.capeAt = 4; B.glintT = time; return 4; } return OPEN[i]; }
    if (B.capeDir < 0) { const i = Math.floor(B.capeT * 15); if (i >= CLOSE.length) { B.capeDir = 0; B.capeAt = 0; return 0; } return CLOSE[i]; }
    const s = B.capeAt || 0; return s === 4 && B.glintT && time - B.glintT > 0.2 && time - B.glintT < 0.34 ? 5 : s;
  }

  // ---------------------------------------------------------------- 매 프레임
  function tick(dt) {
    const R = cur(); if (!R) return; const B = R.bm, P = G.player; B.t += dt;
    if (B.capeDir) B.capeT += dt;
    if (B.say.length) { B.sayT += dt; if (B.sayT >= (B.gap || 1.5)) { B.say.shift(); B.sayT = 0; } }
    if (B.st === 'wait') { if (B.t >= 0) { B.st = 'smokeIn'; B.t = 0; smoke(B.x, B.y); } return; }
    if (B.st === 'smokeIn') { if (B.t >= SMK.T + 0.15) { B.st = 'idle'; B.t = 0; B.talking = true; // v5.17 A안: 연기가 걷히면 컷신 대사(F로 넘김) → 장소 제목처럼 이름
        TRUTH.talk([['bm', L('in1')], ['bm', L('t1')], ['bm', L('t2')], ['bm', L('one')]], () => { B.talking = false; B.nextGreet = time + 6; banner(STR('town.blackmarket.ui.title'), STR('town.blackmarket.ui.sub')); }); } return; }
    if (B.st === 'smokeOut') { if (B.t >= SMK.T) B.gone = true; return; }
    if (B.st === 'in' || B.st === 'out') {
      const k = Math.min(1, B.t / ROLL_T);
      if (B.t <= ROLL_T) { const v = DIST / (ROLL_T * FN) * spd(k); B.x += Math.cos(B.a) * v * dt; B.y += Math.sin(B.a) * v * dt; if (Math.random() < 0.5) dust(B.x, B.y, 1); }
      if (B.st === 'in' && B.t >= ROLL_T + POST) { B.st = 'idle'; B.t = 0; dust(B.x, B.y, 4); say([L('in1')]); /* v4.96 첫 등장 말은 한 줄만 (세 줄은 말 걸기 전에 너무 길었음) */ }
      if (B.st === 'out' && B.t >= ROLL_T + POST) { B.gone = true; }
      return;
    }
    // 서 있는 동안: 플레이어를 밀어냄 (몸 반지름 11)
    if (P && !P.dead) { const dx = P.x - B.x, dy = P.y - B.y, d = Math.hypot(dx, dy), rr = P.r + 11; if (d < rr && d > 0.01) { P.x = B.x + dx / d * rr; P.y = B.y + dy / d * rr; } }
    const dist = P ? Math.hypot(P.x - B.x, P.y - B.y) : 1e9;
    if (B.st === 'idle' && B.wantUi && B.capeAt === 4 && !B.capeDir) { B.wantUi = false; openUi(B); return; } // v4.87 망토를 다 펼치면 구매 창
    if (B.st === 'idle' && !B.capeDir && !B.say.length && !B.talking && !TRUTH.busy() && dist < 70 && (B.capeAt || 0) === 0 && time >= (B.nextGreet || 0)) { say([pick([L('g1'), L('g2'), L('g3')])]); B.nextGreet = time + rand(9, 13); }
    if (B.st === 'leave' && !B.say.length && !B.capeDir) { B.st = 'smokeOut'; B.t = 0; smoke(B.x, B.y); } // v5.17 A안: 망토를 여민 뒤 연기와 함께 사라짐
  }

  // ---------------------------------------------------------------- 상호작용 (nearInteract · doInteract)
  function interact() {
    const R = cur(); if (!R) return null; const B = R.bm, P = G.player;
    if (B.st !== 'idle' || !P || P.dead || B.wantUi || B.talking || TRUTH.busy()) return null;
    if ((B.capeAt || 0) === 0 && !B.capeDir && Math.hypot(P.x - B.x, P.y - B.y) < 34) return { k: 'bm', x: B.x, y: B.y + 18, t: STR('story.truth1.bardInteract.1') }; // 안내는 발밑 (말주머니와 겹치지 않게)
    return null;
  }
  function act() { // v4.92 말을 걸면 대화(F로 넘김 · 컷신) → 망토를 펼치고 → 다 펼치면 구매 창
    const R = cur(); if (!R) return; const B = R.bm;
    B.say = []; B.talked = true; sfx('blip'); capeTo(B, true); B.wantUi = true; // v5.17 말을 걸면 대화 없이 바로 망토를 펼침 → 다 펼치면 구매 창
  }
  const spk = () => { const R = cur(); return R ? { x: R.bm.x, y: R.bm.y - 38 } : null; }; // 컷신 말주머니 자리 (TRUTH.speakerPos)
  function endTalk(B, lines) { // 창을 닫은 뒤의 마무리 대사: F로 넘기는 컷신 → 망토를 여미고 떠남
    B.talking = true; TRUTH.talk(lines.map(l => ['bm', l]), () => { B.talking = false; capeTo(B, false); B.st = 'leave'; });
  }

  // ---------------------------------------------------------------- v4.88 구매 창 B안: 왼쪽에 암거래상(망토를 펼친 채 대기 모션) + 말주머니 · 오른쪽에 봉인 찍힌 카드 두 장 (이득 + / 대가 − 두 줄) · 두 번 눌러 구매
  let UI = null; // { R, pick: 카드 번호, raf }
  const $b = id => document.getElementById(id);
  const SEAL = ['..kkkk..', '.kRRRRk.', 'kRrRRrRk', 'kRRrrRRk', 'kRRrrRRk', 'kRrRRrRk', '.kRRRRk.', '..kkkk..'], SEAL_P = { k: '#0b0a0e', R: '#a3161c', r: '#d0404a' };
  let SEAL_URL = null;
  const sealURL = () => SEAL_URL || (SEAL_URL = gCanvas(fromRows(SEAL), SEAL_P).toDataURL());
  // v4.91 작은 봉인 (유물 칸 · HUD 유물 표시 모서리): 암거래상 저주 유물 표시
  const MSEAL = ['.kkk.', 'kRrRk', 'krRrk', 'kRrRk', '.kkk.']; let MSEAL_URL = null;
  const miniSealURL = () => MSEAL_URL || (MSEAL_URL = gCanvas(fromRows(MSEAL), SEAL_P).toDataURL());
  const sealTag = k => CURSED.has(k) ? `<img class="cSeal" src="${miniSealURL()}">` : '';
  // v4.91 구매 창 유물 그림 뒤 바탕: 가운데가 검붉게 타오르는 2px 칸 디더 (불길하게)
  let CBG = null;
  function curseBg() {
    if (CBG) return CBG;
    const W0 = 176, H0 = 72, c = document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d'), cols = ['#120d17', '#1c0c14', '#2a0d14', '#3c0f16', '#521219'], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < H0; y += 2) for (let x = 0; x < W0; x += 2) { const v = Math.max(0, 1 - Math.hypot((x / W0 - 0.5) / 0.42, (y / H0 - 0.55) / 0.62)), b = B4[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16, lv = Math.min(4, Math.floor(v * 4.2 + b)); g.fillStyle = cols[lv]; g.fillRect(x, y, 2, 2); }
    return (CBG = c.toDataURL());
  }
  // v4.98 구매 창의 유물 그림: 움직이지 않음 (창을 그릴 때 한 번만)
  const REL_CV = {};
  function drawRel(cv, k) { const A = RL[k], c = REL_CV[k] || (REL_CV[k] = gCanvas(fromRows(A.rows), A.pal)), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(c, 2, 2); }
  function canBuy(s) {
    if (s.sold) return STR('town.blackmarket.ui.sold');
    if ((G.relics || []).length >= RELIC_SLOTS) return STR('town.blackmarket.ui.full');
    if (G.gold < s.price) return STR('town.blackmarket.ui.poor');
    return '';
  }
  const sayUi = t => { if (UI) { UI.say = NPCWIN.sents(t); UI.sayT = performance.now(); } }; // v4.89 필드 말주머니로 한 문장씩
  function renderUi(msg) {
    if (!UI) return; const B = UI.R.bm;
    $b('bmGoldL').innerHTML = STR('town.blackmarket.ui.gold') + ` <b>${G.gold}G</b>`;
    $b('bmSlotL').innerHTML = STR('town.blackmarket.ui.slot') + ` <b>${(G.relics || []).length}/${RELIC_SLOTS}</b>`;
    $b('bmWarn').textContent = msg || STR('town.blackmarket.nodrop');
    $b('bmCloseT').textContent = STR('town.blackmarket.ui.close');
    $b('bmCh').innerHTML = B.stock.map((s, i) => { const w = canBuy(s), r = RELICS[s.k], on = UI.pick === i && !w;
      return `<button class="bmCard pf${on ? ' on' : ''}" data-i="${i}" ${w ? 'disabled' : ''}><img class="seal" src="${sealURL()}" style="width:16px;height:16px"><div class="bmTop"><div class="bmIc" style="background-image:url(${curseBg()})"><canvas class="bmRelCv" data-k="${s.k}" width="22" height="22"></canvas></div><b style="color:${r.c}">${r.n}</b></div>` // v5.17 A안: 유물 칸을 이름 옆에
        + `<div class="ln g"><i>+</i><span>${STR('town.blackmarket.RL.' + s.k + '.g')}</span></div><div class="ln r"><i>−</i><span>${STR('town.blackmarket.RL.' + s.k + '.b')}</span></div>`
        + `<div class="pr">${on ? `<span class="why">${STR('town.blackmarket.ui.again')}</span>` : w ? `<span class="why">${w}</span>` : `<span>${s.price}G</span>`}<span class="key">${i + 1}</span></div></button>`; }).join('');
    $b('bmCh').querySelectorAll('button').forEach(bt => bt.addEventListener('click', () => pickUi(+bt.dataset.i)));
    $b('bmCh').querySelectorAll('canvas.bmRelCv').forEach(c => drawRel(c, c.dataset.k));
  }
  function npcLoop() { // 창 안의 암거래상: 망토를 다 펼친 채 대기 모션 (3배) — v4.89 내려앉기는 두 박자에 한 번 · 말주머니는 필드와 같은 그림
    if (!UI) return; const cv = $b('bmNpcCv'), B = UI.R.bm, tt = time - B.t0 + (performance.now() - UI.p0) / 1000, k = NPCWIN.breath(tt);
    NPCWIN.blit(cv, standCv(4, k.c, k.t, k.b, k.e));
    const bub = $b('bmSay'); NPCWIN.bubble(bub, NPCWIN.lineAt(UI.say || [], (performance.now() - (UI.sayT || 0)) / 1000), NPCWIN.tailX(bub, cv, D.OX + 7));
    UI.raf = requestAnimationFrame(npcLoop);
  }
  function openUi(B) {
    const R = cur(); if (!R) return; UI = { R, pick: -1, p0: performance.now() }; mode = 'bm'; G.prompt = null;
    sayUi(L('pick')); renderUi(''); $b('ovBm').classList.add('on'); sfx('blip'); npcLoop();
  }
  function closeUi() {
    if (!UI) return; const B = UI.R.bm; cancelAnimationFrame(UI.raf); UI = null; $b('ovBm').classList.remove('on'); for (const k in pressed) pressed[k] = false; mode = 'play'; sfx('blip');
    if (B.st === 'leave' || B.talking) return;
    endTalk(B, [L('bye')]); // v4.92 사지 않고 닫으면 인사하고 떠남
  }
  function closeOnly() { if (!UI) return; cancelAnimationFrame(UI.raf); UI = null; $b('ovBm').classList.remove('on'); for (const k in pressed) pressed[k] = false; mode = 'play'; }
  function pickUi(i) {
    if (!UI) return; const B = UI.R.bm, s = B.stock[i]; if (!s) return;
    const w = canBuy(s); if (w) { sfx('block'); sayUi(s.sold ? L('bye') : (G.relics || []).length >= RELIC_SLOTS ? L('full') : L('poor1') + '\n' + L('poor2')); return; }
    if (UI.pick !== i) { UI.pick = i; sfx('blip'); renderUi(''); return; } // 첫 번째: 고르기 · 두 번째: 구매 (버릴 수 없으니 한 번 더 확인)
    const P = G.player;
    G.gold -= s.price; rec('spent', s.price); s.sold = true; UI.pick = -1; sfx('coin');
    closeOnly(); // v5.00 창을 닫고 대사와 함께 퐁 연기 속에서 유물이 생김
    (G.relics = G.relics || []).push(s.k);
    { const hp0 = G.stats.hp; G.stats = calcStats(G.buffs); P.hp = clamp(P.hp + Math.max(0, G.stats.hp - hp0), 1, G.stats.hp); }
    if (s.k === 'scabbard') for (const w2 of wOwned(G.cls).filter(it => !isEq(G.cls, it))) dropWeapon(w2, P.x + rand(-14, 14), P.y + 10, true); // 굶주린 칼집: 들고 있지 않은 무기는 바닥에
    if (s.k === 'goldsack') for (const r of G.dun.rooms) shopSack(r);
    G.stats = calcStats(G.buffs); persist && persist();
    G.bmBought = s.k; // v4.92 한 판에 하나: 산 뒤로는 창을 닫고 대화(컷신) → 떠남 · 이번 판에는 다시 나타나지 않음
    { let px = P.x - (P.face || 1) * 20, py = P.y; if (typeof PETS !== 'undefined') { PETS.tick(); const q = PETS._s(); if (q && q.k) { px = q.x; py = q.y; } } poof(px, py + ({ blindfold: -36, sandglass: -34, scabbard: -26, goldsack: -22, shackle: -12 }[s.k] || -16), py); } // 펫(유물)이 나타날 자리(펫 몸 가운데 높이)에 퐁
    endTalk(B, [L('buy')]);
  }
  addEventListener('keydown', e => { if (typeof mode === 'undefined' || mode !== 'bm') return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeUi(); }
    else if ('12'.includes(e.key)) { e.preventDefault(); pickUi(+e.key - 1); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); if (UI && UI.pick >= 0) pickUi(UI.pick); } }, true);
  addEventListener('DOMContentLoaded', () => { const b = $b('bmClose'); if (b) b.addEventListener('click', closeUi); });

  // 저주받은 금화 자루: 상점의 하트 회복 상품을 다른 물건으로 바꿈
  function shopSack(R) {
    if (!R || !R.shop || !hasRelic('goldsack')) return;
    for (const s of R.shop) if (s.k === 'meat' && !s.sold) { const have = new Set(R.shop.map(x => x.k)), alt = ['armor', 'vial', 'orb', 'iron'].find(k => !have.has(k) && !(k === 'orb' && G.cls === 'priest')) || 'iron', base = { armor: 220, vial: 55, orb: 45, iron: 30 }[alt]; s.k = alt; s.price = Math.round(base * stMul() / 5) * 5; }
  }

  // ---------------------------------------------------------------- v5.00 퐁 연기: 유물이 생길 때 (2px 칸 · 검은 외곽선 · 흩어지며 디더로 사라짐) — 컷신 중에도 흘러가도록 time으로만 그림
  const POOFS = [], POOF_T = 0.75, B4P = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function poof(x, y, gy) { POOFS.push({ x: Math.round(x), y: Math.round(y), gy: gy == null ? y + 20 : gy, t0: time, a0: rand(0, 6.28) }); sfx('poof'); } // gy: 깊이 정렬 기준(펫 발밑) — 연기가 펫 앞을 덮음
  function drawPoof(p) {
    const k = (time - p.t0) / POOF_T, e = easeOut(k * 1.4), cut = k > 0.5 ? (k - 0.5) / 0.5 : 0, blobs = [];
    for (let i = 0; i < 6; i++) { const a = p.a0 + i * 6.28 / 6, d = 2 + e * 10; blobs.push([p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7 - k * 8, Math.max(2, (k < 0.22 ? 3 + k / 0.22 * 5 : 8 - (k - 0.22) * 6))]); }
    blobs.push([p.x, p.y - k * 10, k < 0.22 ? 4 + k / 0.22 * 4 : Math.max(2, 8 - (k - 0.22) * 9)]);
    const x0 = (p.x - 26) & ~1, y0 = (p.y - 32) & ~1;
    for (let cy = y0; cy < p.y + 22; cy += 2) for (let cx = x0; cx < p.x + 26; cx += 2) {
      if (cut && B4P[((cy >> 1) & 3) * 4 + ((cx >> 1) & 3)] / 16 < cut) continue; // 끝에서 디더로 흩어짐
      let inn = 0, rim = 0, hi = 0;
      for (const [bx, by, r] of blobs) { const dx = cx + 1 - bx, dy = (cy + 1 - by) * 1.15, dd = dx * dx + dy * dy; if (dd <= r * r) { inn = 1; if ((dx + 2) * (dx + 2) + (dy + 2) * (dy + 2) <= (r - 2) * (r - 2)) hi = 1; } else if (dd <= (r + 2) * (r + 2)) rim = 1; }
      if (!inn && !rim) continue;
      ctx.fillStyle = !inn ? '#0b0a0e' : hi ? '#eae4f0' : '#9e96ae'; ctx.fillRect(cx, cy, 2, 2);
    }
  }

  // ---------------------------------------------------------------- v5.17 A안 봉남 연기: 퐁 연기보다 크고 어두운 잿빛 · 가장자리에 검붉은 불티 · 끝에서 디더로 흩어짐
  const SMK = { T: 1.15, show: 0.32, hide: 0.38 }, SMOKES = [];
  function smoke(x, y) { SMOKES.push({ x: Math.round(x), y: Math.round(y) - 12, t0: time, a0: rand(0, 6.28) }); sfx('poof', 0.8); sfx('dodge', 0.7); }
  function drawSmoke(p) {
    const k = (time - p.t0) / SMK.T, e = easeOut(Math.min(1, k * 1.6)), cut = k > 0.55 ? (k - 0.55) / 0.45 : 0, blobs = [];
    for (let i = 0; i < 8; i++) { const a = p.a0 + i * 6.28 / 8, d = 4 + e * 16; blobs.push([p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.62 - k * 10, Math.max(3, k < 0.2 ? 4 + k / 0.2 * 9 : 13 - (k - 0.2) * 9)]); }
    blobs.push([p.x, p.y - 4 - k * 14, k < 0.2 ? 6 + k / 0.2 * 8 : Math.max(3, 14 - (k - 0.2) * 12)]);
    const x0 = (p.x - 44) & ~1, y0 = (p.y - 48) & ~1;
    for (let cy = y0; cy < p.y + 30; cy += 2) for (let cx = x0; cx < p.x + 44; cx += 2) {
      if (cut && B4P[((cy >> 1) & 3) * 4 + ((cx >> 1) & 3)] / 16 < cut) continue;
      let inn = 0, rim = 0, lv = 0;
      for (const [bx, by, r] of blobs) { const dx = cx + 1 - bx, dy = (cy + 1 - by) * 1.15, dd = dx * dx + dy * dy; if (dd <= r * r) { inn = 1; const ox = dx + r * 0.32, oy = dy + r * 0.38, od = ox * ox + oy * oy; lv = Math.max(lv, od <= (r * 0.34) ** 2 ? 3 : od <= (r * 0.62) ** 2 ? 2 : od <= (r * 0.86) ** 2 ? 1 : 0); } else if (dd <= (r + 2) * (r + 2)) rim = 1; } // 덩이마다 왼쪽 위가 밝음
      if (!inn && !rim) continue;
      ctx.fillStyle = !inn ? '#0b0a0e' : ['#221a28', '#342a3c', '#4c4056', '#6c6078'][lv]; ctx.fillRect(cx, cy, 2, 2);
    }
    for (let i = 0; i < 7; i++) { const a = p.a0 * 1.7 + i * 0.9, r = 10 + k * 26 + (i % 3) * 4, ex = (p.x + Math.cos(a) * r) & ~1, ey = (p.y - 6 + Math.sin(a) * r * 0.6 - k * 18) & ~1; if (k > 0.85 || (i + Math.floor(k * 12)) % 3 === 0) continue; ctx.fillStyle = '#0b0a0e'; ctx.fillRect(ex - 2, ey - 2, 6, 6); ctx.fillStyle = i % 2 ? '#d0404a' : '#ff8a5a'; ctx.fillRect(ex, ey, 2, 2); }
  }

  // ---------------------------------------------------------------- 그리기 (깊이 정렬 · 옆벽 가림)
  function ents(list) {
    for (let i = SMOKES.length - 1; i >= 0; i--) { const p = SMOKES[i]; if (time - p.t0 >= SMK.T || time < p.t0) SMOKES.splice(i, 1); else list.push({ y: p.y + 14, d: () => drawSmoke(p) }); } // v5.17 봉남 연기는 봉남 앞을 덮음
    for (let i = POOFS.length - 1; i >= 0; i--) { const p = POOFS[i]; if (time - p.t0 >= POOF_T || time < p.t0) POOFS.splice(i, 1); else list.push({ y: p.gy + 1, d: () => drawPoof(p) }); }
    const R = cur(); if (!R) return; const B = R.bm;
    if (B.st === 'wait') return;
    list.push({ y: B.y, d: () => sideClip(() => draw(B)) });
  }
  function draw(B) {
    const x = Math.round(B.x) & ~1, y = Math.round(B.y) & ~1;
    if (B.st === 'smokeIn') { if (B.t < SMK.show) return; dshEll(ctx, x, y + 2, 12, 4, 0.5); ctx.drawImage(standCv(0, B.t < SMK.show + 0.18 ? 1 : 0, 0, 0, 0), x - 26, y - 34); return; } // 연기 속에서 웅크렸다 일어섬
    if (B.st === 'smokeOut') { if (B.t >= SMK.hide) return; dshEll(ctx, x, y + 2, 12, 4, 0.5); ctx.drawImage(standCv(0, B.t > SMK.hide - 0.14 ? 1 : 0, 0, 0, 0), x - 26, y - 34); return; } // 웅크리며 연기 속으로
    if (B.st === 'in' || B.st === 'out') {
      const k = Math.min(1, B.t / ROLL_T);
      dshEll(ctx, x, y + 2, 10, 3, 0.5);
      if (B.t > ROLL_T) { ctx.drawImage(standCv(0, B.t - ROLL_T < POST / 2 ? 1 : 0, 0, 0, 0), x - 26, y - 34); return; } // 착지 → 튕김
      if (k < K0 || k >= K2) { ctx.drawImage(standCv(0, 1, 0, 0, 0), x - 26, y - 34); return; } // 웅크림 · 착지
      const u = (k - K1) / (K2 - K1), q = k < K1 ? 0 : (Math.min(3, Math.floor(u * 4)) + 1) % 4, lift = k < K1 ? 2 : Math.round(Math.sin(Math.PI * Math.max(0, u)) * 4) * 2;
      const c = ballCv(B.face > 0 ? q : (4 - q) % 4, B.face); ctx.drawImage(c, x - c.width / 2, y - c.height - lift + 2); return;
    }
    // 서 있음: 쿤이와 같은 박자
    const tt = time - B.t0, n = Math.floor(tt / 1.3), cyc = (tt % 1.3) / 1.3;
    const c = (cyc >= 0.28 && cyc < 0.55) || cyc >= 0.82 ? 1 : 0, b = n % 3 === 1 && cyc >= 0.06 && cyc < 0.16 ? 1 : 0, e = n % 4 === 2 && cyc < 0.28 ? 1 : 0, t = Math.floor(cyc * 4) % 2;
    const st = capeStage(B);
    dshEll(ctx, x, y + 2, 12, 4, 0.5);
    ctx.drawImage(standCv(st, c, t, b, e), x - 26, y - 34);
    if (B.say.length && !B.talking) drawBubble(B.say[0], x, y - 38, 0);
  }

  // 어두운 방에서도 보이게: 발밑에만 은은한 빛 (캐릭터 색은 바꾸지 않음 · 어두운 실내 조명 원칙과 같음) · 펼친 천 위 유물은 각자 빛깔로 조금
  function lights(list) {
    const R = cur(); if (!R) return; const B = R.bm; if (B.st === 'wait') return;
    list.push({ x: B.x, y: B.y + 2, r: 56, a: 0.55, c: '255,214,160', ca: 0.05 });
  }

  return { tick, ents, lights, interact, act, spk, closeUi, onClear, spawn, shopSack, CURSED, priceOf, sealTag, on: () => !!cur(), _dbg: () => { const R = G.dun.cur; if (!R || R.bm) return false; if (!R.cleared) return false; return spawn(R, 0.2); } };
})();
