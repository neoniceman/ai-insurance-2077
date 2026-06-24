/* =====================================================================
 * AI Insurance 2077 — GAME ENGINE (core logic / state machine)
 * 상태·시뮬레이션·행동·저장. UI 와 분리(데이터 기반).
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.GAMEDATA;
  const SAVE_KEY = 'neoshield_save_v1';

  // 이벤트 버스 (UI 가 구독)
  const listeners = {};
  function on(evt, fn) { (listeners[evt] || (listeners[evt] = [])).push(fn); }
  function emit(evt, payload) { (listeners[evt] || []).forEach(fn => fn(payload)); }

  let S = null;          // 게임 상태
  let timer = null;
  let negativeCycles = 0;

  /* ---------- 초기 상태 -------------------------------------------- */
  function freshState() {
    const customers = {};
    const premiumMul = {};
    D.CUSTOMER_TYPES.forEach(t => {
      customers[t.id] = D.CONFIG.startCustomers[t.id] || 0;
      premiumMul[t.id] = 1;
    });
    return {
      credits: D.CONFIG.startCredits,
      trust: D.CONFIG.startTrust,
      research: 0,
      stage: 1,
      cycle: 0,
      customers,
      premiumMul,
      researched: [],
      paused: false,
      gameOver: null,        // null | 'bad' | 'normal' | 'good' | 'true'
      singularityActive: false,
      singularityHP: 0,
      stats: { totalPremium: 0, totalClaims: 0, accidents: 0, prevented: 0 }
    };
  }

  /* ---------- 파생 계산 -------------------------------------------- */
  function totalCustomers(s) {
    return D.CUSTOMER_TYPES.reduce((n, t) => n + (s.customers[t.id] || 0), 0);
  }

  function researchEffect(s) {
    const eff = { riskMul: {}, predict: 0, premiumMul: 1, growthMul: 1,
                  trustRegen: 0, singularity: 0 };
    s.researched.forEach(id => {
      const node = D.RESEARCH.find(r => r.id === id);
      if (!node) return;
      const e = node.effect;
      if (e.predict) eff.predict += e.predict;
      if (e.premiumMul) eff.premiumMul *= e.premiumMul;
      if (e.growthMul) eff.growthMul *= e.growthMul;
      if (e.trustRegen) eff.trustRegen += e.trustRegen;
      if (e.singularity) eff.singularity += e.singularity;
      if (e.riskMul) for (const k in e.riskMul)
        eff.riskMul[k] = (eff.riskMul[k] || 1) * e.riskMul[k];
    });
    return eff;
  }

  // 고객 유형의 위험 카테고리들에 연구 배수 적용한 실효 위험
  function effectiveRisk(type, eff) {
    let mul = 1;
    type.categories.forEach(c => { if (eff.riskMul[c]) mul *= eff.riskMul[c]; });
    // 재난은 4단계 이상에서 전 고객에게 추가 위험
    return type.baseRisk * mul;
  }

  function premiumOf(type, s) {
    const eff = researchEffect(s);
    return type.basePremium * s.premiumMul[type.id] * eff.premiumMul;
  }

  // 단계별 다음 목표
  function nextStage(s) {
    return D.STAGES.find(st => st.level === s.stage + 1) || null;
  }

  /* ---------- 메인 시뮬레이션 틱 ----------------------------------- */
  function tick() {
    if (!S || S.paused || S.gameOver) return;
    S.cycle++;
    const eff = researchEffect(S);
    let income = 0, claims = 0;
    const accidents = [];

    D.CUSTOMER_TYPES.forEach(type => {
      const count = S.customers[type.id];
      if (count <= 0) return;

      // 보험료 수입
      const prem = premiumOf(type, S);
      income += prem * count;

      // 보험료가 비쌀수록 이탈, 신뢰도 낮으면 추가 이탈 / 자연 증가
      const attractiveness = 1.45 - S.premiumMul[type.id];      // 0.5x→0.95, 1.9x→-0.45
      const trustFactor = (S.trust - 50) / 100;                 // -0.5 ~ +0.5
      let growth = (attractiveness * 0.45 + trustFactor * 0.4) * eff.growthMul;
      // 단계 미해금 고객은 증가하지 않음
      if (type.unlockStage > S.stage) growth = Math.min(growth, 0);
      const delta = count * growth * 0.04;
      S.customers[type.id] = Math.max(0, count + delta);

      // 사고 판정 (기대값 기반 + 무작위 변동)
      const risk = effectiveRisk(type, eff);
      let expected = count * risk;
      if (S.stage >= 4) expected *= 1.0; // 재난 위험은 이벤트로 처리
      // 예측 엔진으로 일부 방지
      const prevented = expected * eff.predict;
      S.stats.prevented += prevented;
      expected -= prevented;

      // 포아송 근사: 정수 사고 수 + 변동
      let n = Math.floor(expected);
      if (Math.random() < (expected - n)) n++;
      if (n > 0) {
        const cat = type.categories[Math.floor(Math.random() * type.categories.length)];
        const catData = D.ACCIDENT_TYPES[cat] || D.ACCIDENT_TYPES.general;
        for (let i = 0; i < n; i++) {
          const ev = catData.events[Math.floor(Math.random() * catData.events.length)];
          const payout = type.avgClaim * ev.severity * (0.7 + Math.random() * 0.6);
          claims += payout;
          accidents.push({ type: type.id, cat, name: ev.name, icon: ev.icon,
                           color: catData.color, payout: Math.round(payout) });
        }
      }
    });

    income = Math.round(income);
    claims = Math.round(claims);
    S.credits += income - claims;
    S.stats.totalPremium += income;
    S.stats.totalClaims += claims;
    S.stats.accidents += accidents.length;
    S.research += D.CONFIG.researchPerCycle;

    // 신뢰도: 사고가 많으면 하락, 적으면 서서히 회복
    const cust = totalCustomers(S);
    const accRate = cust > 0 ? accidents.length / cust : 0;
    let trustDelta = (0.25 + eff.trustRegen) - accRate * 60;
    S.trust = clamp(S.trust + trustDelta, 0, 100);

    // 파산 판정
    if (S.credits < 0) {
      negativeCycles++;
      if (negativeCycles > D.CONFIG.bankruptcyGrace) return endGame('bad');
    } else negativeCycles = 0;

    // 신뢰도 0 = 파산
    if (S.trust <= 0) return endGame('bad');

    // 단계 상승 체크
    checkStageUp();

    // 무작위 이벤트 (사이클당 낮은 확률)
    maybeRandomEvent();

    emit('tick', { income, claims, accidents, cycle: S.cycle });
    if (accidents.length) emit('accidents', accidents);
    emit('state', S);
    autosave();
  }

  function checkStageUp() {
    const next = nextStage(S);
    if (next && totalCustomers(S) >= next.needCustomers) {
      S.stage = next.level;
      emit('stageup', next);
      if (S.stage === 5) startSingularityCountdown();
    }
  }

  let singularityArmed = false;
  function startSingularityCountdown() {
    if (singularityArmed) return;
    singularityArmed = true;
    // 5단계 도달 후 몇 사이클 뒤 최종 보스
    setTimeout(() => { if (S && !S.gameOver) triggerSingularity(); }, D.CONFIG.tickMs * 8);
  }

  function triggerSingularity() {
    S.singularityActive = true;
    // 보스 HP = 위기 강도. 플레이어 자원으로 깎는다.
    S.singularityHP = 100;
    emit('singularity', S);
  }

  // 최종 보스: 자원 투입으로 위기 HP 감소
  function fightSingularity(kind) {
    if (!S.singularityActive) return false;
    const eff = researchEffect(S);
    const defBonus = eff.singularity ? 1.6 : 1;
    let dmg = 0, ok = true;
    if (kind === 'funds') {
      if (S.credits < 30000) ok = false; else { S.credits -= 30000; dmg = 14 * defBonus; }
    } else if (kind === 'research') {
      if (S.research < 10) ok = false; else { S.research -= 10; dmg = 16 * defBonus; }
    } else if (kind === 'staff') {
      if (S.credits < 15000) ok = false; else { S.credits -= 15000; dmg = 9 * defBonus; }
    } else if (kind === 'trust') {
      if (S.trust < 20) ok = false; else { S.trust -= 12; dmg = 18 * defBonus; }
    }
    if (!ok) return false;
    S.singularityHP = Math.max(0, S.singularityHP - dmg);
    emit('state', S);
    emit('singularity', S);
    if (S.singularityHP <= 0) {
      S.singularityActive = false;
      endGame('true');
    }
    return true;
  }

  /* ---------- 무작위 이벤트 ---------------------------------------- */
  let lastEventCycle = -20;
  function maybeRandomEvent() {
    if (S.cycle - lastEventCycle < 12) return;
    if (Math.random() > 0.16) return;
    lastEventCycle = S.cycle;
    const ev = D.RANDOM_EVENTS[Math.floor(Math.random() * D.RANDOM_EVENTS.length)];
    S.paused = true;
    emit('randomevent', ev);
  }

  function resolveEvent(choice) {
    const e = choice.effect || {};
    if (e.credits) S.credits += e.credits;
    if (e.trust) S.trust = clamp(S.trust + e.trust, 0, 100);
    if (e.research) S.research += e.research;
    if (e.customers) for (const k in e.customers)
      S.customers[k] = (S.customers[k] || 0) + e.customers[k];
    if (e.accidentBurst) emit('accidentburst', e.accidentBurst);
    S.paused = false;
    checkStageUp();
    emit('state', S);
    autosave();
  }

  /* ---------- 플레이어 행동 ---------------------------------------- */
  function marketing(typeId) {
    const type = D.CUSTOMER_TYPES.find(t => t.id === typeId);
    if (!type || type.unlockStage > S.stage) return { ok: false, msg: '아직 해금되지 않은 고객입니다.' };
    const count = S.customers[typeId];
    const cost = Math.round(400 + count * 18 * (type.basePremium / 70));
    if (S.credits < cost) return { ok: false, msg: '크레딧이 부족합니다.' };
    S.credits -= cost;
    const gained = D.CONFIG.marketingBatch * (1 + S.trust / 120);
    S.customers[typeId] += gained;
    emit('state', S);
    autosave();
    return { ok: true, gained: Math.round(gained), cost };
  }

  function setPremiumMul(typeId, mul) {
    mul = clamp(mul, D.CONFIG.premiumMin, D.CONFIG.premiumMax);
    S.premiumMul[typeId] = mul;
    emit('state', S);
    autosave();
  }

  function buyResearch(id) {
    if (S.researched.includes(id)) return { ok: false, msg: '이미 연구 완료.' };
    const node = D.RESEARCH.find(r => r.id === id);
    if (!node) return { ok: false };
    if (!node.req.every(r => S.researched.includes(r)))
      return { ok: false, msg: '선행 연구가 필요합니다.' };
    if (S.research < node.cost) return { ok: false, msg: '연구 포인트가 부족합니다.' };
    S.research -= node.cost;
    S.researched.push(id);
    emit('state', S);
    emit('research', node);
    autosave();
    return { ok: true };
  }

  /* ---------- 게임 종료 / 엔딩 ------------------------------------- */
  function endGame(kind) {
    S.gameOver = kind;
    stop();
    emit('gameover', kind);
    autosave();
  }

  // 수동 종료/은퇴시 현재 성과에 따른 엔딩 평가용
  function evaluateEnding() {
    if (S.stage >= 5) return 'good';
    if (S.stage >= 4) return 'normal';
    return 'bad';
  }

  /* ---------- 루프 제어 -------------------------------------------- */
  function start() { if (timer) return; timer = setInterval(tick, D.CONFIG.tickMs); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function togglePause() { S.paused = !S.paused; emit('state', S); return S.paused; }
  function setSpeed(mult) {
    stop();
    timer = setInterval(tick, Math.max(300, D.CONFIG.tickMs / mult));
  }

  /* ---------- 저장 / 불러오기 -------------------------------------- */
  function autosave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  }
  function hasSave() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      // 신규 필드 보강 (구버전 호환)
      const base = freshState();
      S = Object.assign(base, data);
      S.customers = Object.assign(base.customers, data.customers || {});
      S.premiumMul = Object.assign(base.premiumMul, data.premiumMul || {});
      S.paused = false;
      singularityArmed = S.stage >= 5;
      if (S.singularityActive) singularityArmed = true;
      return true;
    } catch (e) { return false; }
  }
  function newGame() {
    S = freshState();
    singularityArmed = false;
    negativeCycles = 0;
    autosave();
  }
  function wipe() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* ---------- 공개 API --------------------------------------------- */
  global.GAME = {
    on, emit,
    get state() { return S; },
    freshState, newGame, load, hasSave, wipe,
    start, stop, togglePause, setSpeed,
    marketing, setPremiumMul, buyResearch,
    resolveEvent, fightSingularity, triggerSingularity,
    totalCustomers, researchEffect, effectiveRisk, premiumOf, nextStage,
    evaluateEnding
  };
})(window);
