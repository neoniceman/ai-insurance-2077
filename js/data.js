/* =====================================================================
 * AI Insurance 2077 — DATA LAYER
 * 데이터 기반 설계: 모든 게임 콘텐츠를 이 파일에 정의한다.
 * 신규 고객/사고/상품/연구/이벤트 추가가 쉽도록 순수 데이터로 구성.
 * ===================================================================== */
(function (global) {
  'use strict';

  /* ---------- 고객 종류 --------------------------------------------- */
  // baseRisk : 1 사이클당 1명이 사고를 낼 확률
  // avgClaim : 사고 1건당 평균 보상금
  // basePremium : 1 사이클당 1명에게서 받는 기본 보험료
  const CUSTOMER_TYPES = [
    {
      id: 'human', name: '인간', sprite: 'human', accent: '#34e2ff',
      baseRisk: 0.011, avgClaim: 1800, basePremium: 70,
      desc: '가장 많은 고객. 사고 빈도 중간, 수익 안정적.',
      products: ['생명보험', '건강보험', '여행보험'],
      categories: ['general'],
      unlockStage: 1
    },
    {
      id: 'cyborg', name: '사이보그', sprite: 'cyborg', accent: '#ff8a3d',
      baseRisk: 0.016, avgClaim: 4200, basePremium: 160,
      desc: '기계 신체 보유. 수리 비용이 높다.',
      products: ['사이보그 부품 보험', '강화장치 보험'],
      categories: ['general', 'cyber'],
      unlockStage: 1
    },
    {
      id: 'robot', name: '로봇', sprite: 'robot', accent: '#b48cff',
      baseRisk: 0.020, avgClaim: 3600, basePremium: 150,
      desc: '감정 AI 탑재. 해킹 위험이 높다.',
      products: ['AI 오류 보험', '해킹 보험'],
      categories: ['cyber'],
      unlockStage: 2
    },
    {
      id: 'spacer', name: '우주여행객', sprite: 'spacer', accent: '#ffd23d',
      baseRisk: 0.028, avgClaim: 13000, basePremium: 620,
      desc: '가입비가 높지만 사고 시 손해가 크다.',
      products: ['우주선 사고 보험', '행성 여행 보험'],
      categories: ['space'],
      unlockStage: 3
    }
  ];

  /* ---------- 사고 이벤트 ------------------------------------------- */
  // category 별 발생. severity 는 avgClaim 에 곱해지는 배수.
  const ACCIDENT_TYPES = {
    general: {
      label: '일반 사고', color: '#ffb13d',
      events: [
        { id: 'crash', name: '차량 충돌', severity: 0.9, icon: 'car' },
        { id: 'drone', name: '드론 충돌', severity: 0.7, icon: 'drone' },
        { id: 'delivery', name: '배송 로봇 고장', severity: 0.6, icon: 'box' },
        { id: 'misdiag', name: '의료 AI 오진', severity: 1.1, icon: 'cross' }
      ]
    },
    cyber: {
      label: '사이버 사고', color: '#ff4d8d',
      events: [
        { id: 'rampage', name: 'AI 폭주', severity: 1.4, icon: 'skull' },
        { id: 'ransom', name: '랜섬웨어', severity: 1.2, icon: 'lock' },
        { id: 'hack', name: '해킹', severity: 1.0, icon: 'bug' },
        { id: 'leak', name: '개인정보 유출', severity: 0.8, icon: 'eye' }
      ]
    },
    space: {
      label: '우주 사고', color: '#4d9bff',
      events: [
        { id: 'shipcrash', name: '우주선 충돌', severity: 1.6, icon: 'rocket' },
        { id: 'blackhole', name: '블랙홀 접근', severity: 2.2, icon: 'hole' },
        { id: 'stationfire', name: '우주 정거장 화재', severity: 1.5, icon: 'fire' },
        { id: 'oxygen', name: '산소 시스템 오류', severity: 1.3, icon: 'air' }
      ]
    },
    disaster: {
      label: '재난 사고', color: '#ff5a3d',
      events: [
        { id: 'solar', name: '태양폭풍', severity: 1.8, icon: 'sun' },
        { id: 'blackout', name: '초대형 정전', severity: 1.4, icon: 'bolt' },
        { id: 'netdown', name: 'AI 네트워크 마비', severity: 1.7, icon: 'net' }
      ]
    }
  };

  /* ---------- 게임 단계 --------------------------------------------- */
  const STAGES = [
    { level: 1, name: '작은 AI 보험회사', region: '네오 시티 변두리',
      needCustomers: 0, unlocks: [] },
    { level: 2, name: '지역 보험회사', region: '네오 시티 중심부',
      needCustomers: 120, unlocks: ['robot', '신규 상품'] },
    { level: 3, name: '행성 보험회사', region: '화성 지점 개설',
      needCustomers: 350, unlocks: ['spacer', '화성'] },
    { level: 4, name: '태양계 대표 보험사', region: '달 지점 개설',
      needCustomers: 800, unlocks: ['달', '재난 대비'] },
    { level: 5, name: '은하 보험 네트워크', region: '은하 전역',
      needCustomers: 1600, unlocks: ['특이점 위기 대응'] }
  ];

  /* ---------- 연구 시스템 ------------------------------------------- */
  // effect 종류:
  //   riskMul.<category> : 해당 카테고리 사고확률 배수
  //   predict            : 사고 사전 예측/완화 확률 가산
  //   premiumMul         : 보험료 수익 배수
  //   growthMul          : 고객 증가 배수
  const RESEARCH = [
    { id: 'ai_engine', name: 'AI 예측 엔진', icon: 'chip', cost: 6, tier: 1,
      desc: '사고를 사전 예측해 일부를 미연에 방지한다.',
      effect: { predict: 0.12 }, req: [] },
    { id: 'cyber_sec', name: '사이버 보안', icon: 'shield', cost: 8, tier: 1,
      desc: '사이버 사고 발생 확률 -25%.',
      effect: { riskMul: { cyber: 0.75 } }, req: [] },
    { id: 'robot_diag', name: '로봇 진단', icon: 'wrench', cost: 8, tier: 2,
      desc: '일반 사고 확률 -20%, 수익 +5%.',
      effect: { riskMul: { general: 0.8 }, premiumMul: 1.05 }, req: ['ai_engine'] },
    { id: 'space_safe', name: '우주 안전', icon: 'orbit', cost: 12, tier: 2,
      desc: '우주 사고 확률 -30%.',
      effect: { riskMul: { space: 0.7 } }, req: ['ai_engine'] },
    { id: 'prevent', name: '사고 예방 기술', icon: 'spark', cost: 14, tier: 3,
      desc: '모든 사고 예측 완화 +18%, 신뢰도 회복 가속.',
      effect: { predict: 0.18, trustRegen: 0.4 }, req: ['cyber_sec', 'robot_diag'] },
    { id: 'disaster_net', name: '재난 대응망', icon: 'tower', cost: 18, tier: 3,
      desc: '재난 사고 확률 -35%.',
      effect: { riskMul: { disaster: 0.65 } }, req: ['space_safe'] },
    { id: 'quantum', name: '양자 보험 코어', icon: 'atom', cost: 26, tier: 4,
      desc: '전 분야 사고 확률 -15%, 수익 +12%.',
      effect: { riskMul: { general: 0.85, cyber: 0.85, space: 0.85, disaster: 0.85 },
                premiumMul: 1.12 }, req: ['prevent', 'disaster_net'] },
    { id: 'singularity_def', name: '특이점 방어 프로토콜', icon: 'core', cost: 40, tier: 5,
      desc: 'Singularity Crisis 최종 방어력 대폭 강화.',
      effect: { singularity: 1 }, req: ['quantum'] }
  ];

  /* ---------- 랜덤 이벤트 ------------------------------------------- */
  // choices[].effect : 게임 상태에 적용되는 변화량
  const RANDOM_EVENTS = [
    { id: 'ai_innov', kind: 'good', title: 'AI 혁신', icon: 'spark',
      text: '연구팀이 차세대 예측 모델을 개발했습니다.',
      choices: [
        { label: '연구 채택 (+12 연구P)', effect: { research: 12 } },
        { label: '상용화 (+18,000 크레딧)', effect: { credits: 18000 } }
      ] },
    { id: 'gov_support', kind: 'good', title: '정부 지원금', icon: 'tower',
      text: '시 정부가 보험 인프라 지원금을 제안했습니다.',
      choices: [
        { label: '수령 (+25,000 크레딧)', effect: { credits: 25000 } },
        { label: '신뢰도 캠페인 (+12 신뢰도)', effect: { trust: 12 } }
      ] },
    { id: 'space_boom', kind: 'good', title: '우주 관광 붐', icon: 'rocket',
      text: '우주 관광 수요가 폭발했습니다. 신규 우주여행객 유입!',
      choices: [
        { label: '대대적 유치 (+우주여행객)', effect: { customers: { spacer: 40 } } },
        { label: '안정 운영 (+15 신뢰도)', effect: { trust: 15 } }
      ] },
    { id: 'new_planet', kind: 'good', title: '신규 행성 개척', icon: 'orbit',
      text: '새 식민지가 개척되어 거대한 시장이 열렸습니다.',
      choices: [
        { label: '진출 (+30 고객, +8 연구P)', effect: { customers: { human: 20, cyborg: 10 }, research: 8 } }
      ] },
    { id: 'ai_revolt', kind: 'bad', title: 'AI 반란', icon: 'skull',
      text: '일부 운영 AI가 통제를 벗어났습니다!',
      choices: [
        { label: '긴급 진압 (-15,000 크레딧)', effect: { credits: -15000 } },
        { label: '협상 (-10 신뢰도)', effect: { trust: -10 } }
      ] },
    { id: 'mass_hack', kind: 'bad', title: '대규모 해킹', icon: 'bug',
      text: '고객 데이터베이스가 공격받고 있습니다.',
      choices: [
        { label: '방어 비용 지불 (-20,000 크레딧)', effect: { credits: -20000 } },
        { label: '피해 감수 (-18 신뢰도)', effect: { trust: -18 } }
      ] },
    { id: 'solar_storm', kind: 'bad', title: '태양 폭풍 경보', icon: 'sun',
      text: '강력한 태양 폭풍이 다가옵니다. 대규모 사고 위험!',
      choices: [
        { label: '예방 시스템 가동 (-12,000 크레딧)', effect: { credits: -12000 } },
        { label: '무대응 (사고 급증)', effect: { accidentBurst: 6 } }
      ] },
    { id: 'station_collapse', kind: 'bad', title: '우주 정거장 붕괴', icon: 'fire',
      text: '주요 우주 정거장이 붕괴 위기에 처했습니다.',
      choices: [
        { label: '구조 자금 투입 (-22,000 크레딧)', effect: { credits: -22000 } },
        { label: '보상만 처리 (-14 신뢰도)', effect: { trust: -14 } }
      ] }
  ];

  /* ---------- 밸런스 상수 ------------------------------------------- */
  const CONFIG = {
    startCredits: 100000,
    startCustomers: { human: 40, cyborg: 10 },
    startTrust: 60,
    tickMs: 1500,          // 1 사이클 길이
    cyclesPerMonth: 4,
    bankruptcyGrace: 3,    // 자본 음수 허용 사이클 수
    premiumMin: 0.55,      // 보험료 조절 최소 배수
    premiumMax: 1.9,       // 보험료 조절 최대 배수
    marketingBatch: 8,     // 마케팅 1회 기본 고객 수
    researchPerCycle: 0.5  // 사이클당 연구포인트 자동 획득
  };

  global.GAMEDATA = {
    CUSTOMER_TYPES, ACCIDENT_TYPES, STAGES, RESEARCH, RANDOM_EVENTS, CONFIG
  };
})(window);
