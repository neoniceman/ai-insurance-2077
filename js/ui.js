/* =====================================================================
 * AI Insurance 2077 — UI LAYER (rendering, DOM, object pooling)
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.GAMEDATA;
  const G = global.GAME;
  const SVG = global.SVG;
  const AUDIO = global.AUDIO;

  const $ = sel => document.querySelector(sel);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  let activeTab = 'customers';

  /* ---------- 부동 효과 오브젝트 풀 -------------------------------- */
  const pool = [];
  function getFloater() {
    let el = pool.find(e => !e._busy);
    if (!el) {
      el = document.createElement('div');
      el.className = 'floater';
      $('#stage-fx').appendChild(el);
      pool.push(el);
    }
    el._busy = true;
    return el;
  }
  function releaseFloater(el) { el._busy = false; el.style.display = 'none'; el.className = 'floater'; }

  function spawnAccident(acc) {
    const el = getFloater();
    el.style.display = 'flex';
    el.className = 'floater accident-pop';
    el.style.left = (12 + Math.random() * 70) + '%';
    el.style.top = (20 + Math.random() * 55) + '%';
    el.style.color = acc.color;
    el.innerHTML = SVG.icon(acc.icon) +
      '<span class="fl-name">' + acc.name + '</span>' +
      '<span class="fl-cost">-' + fmt(acc.payout) + '</span>';
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => releaseFloater(el), 1900);
  }

  function spawnGain(text, cls) {
    const el = getFloater();
    el.style.display = 'flex';
    el.className = 'floater gain-pop ' + (cls || '');
    el.style.left = (30 + Math.random() * 40) + '%';
    el.style.top = (30 + Math.random() * 30) + '%';
    el.innerHTML = '<span class="fl-name">' + text + '</span>';
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => releaseFloater(el), 1500);
  }

  /* ---------- 토스트 ----------------------------------------------- */
  function toast(msg, kind) {
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
  }

  /* ---------- HUD -------------------------------------------------- */
  function renderHUD(s) {
    $('#hud-credits').textContent = fmt(s.credits);
    $('#hud-customers').textContent = fmt(G.totalCustomers(s));
    $('#hud-research').textContent = Math.floor(s.research);
    $('#hud-trust').textContent = Math.round(s.trust) + '%';
    $('#trust-fill').style.width = s.trust + '%';
    $('#trust-fill').style.background = s.trust < 25 ? '#ff4d6d'
      : s.trust < 50 ? '#ffb13d' : 'var(--cyan)';
    $('#hud-credits').classList.toggle('danger', s.credits < 0);

    const stage = D.STAGES.find(st => st.level === s.stage);
    $('#hud-stage-name').textContent = 'LV.' + s.stage + ' ' + stage.name;
    $('#hud-region').textContent = stage.region;
    const next = G.nextStage(s);
    const cur = G.totalCustomers(s);
    if (next) {
      const prev = stage.needCustomers || 0;
      const pct = clampPct((cur - prev) / (next.needCustomers - prev) * 100);
      $('#stage-progress').style.width = pct + '%';
      $('#stage-goal').textContent = fmt(cur) + ' / ' + fmt(next.needCustomers) + ' 고객';
    } else {
      $('#stage-progress').style.width = '100%';
      $('#stage-goal').textContent = '최종 단계 — 은하 네트워크';
    }
  }

  function clampPct(v) { return v < 0 ? 0 : v > 100 ? 100 : v; }

  /* ---------- 도시 고객 군중 -------------------------------------- */
  function renderCrowd(s) {
    const wrap = $('#crowd');
    const total = G.totalCustomers(s);
    // 고객 수에 비례한 캐릭터 수 (최대 24, 시각적 표현)
    const target = Math.min(24, Math.max(3, Math.floor(Math.log2(total + 1) * 3)));
    const existing = wrap.children.length;
    if (existing === target && wrap.dataset.stage == s.stage) return;
    wrap.dataset.stage = s.stage;
    wrap.innerHTML = '';
    const types = D.CUSTOMER_TYPES.filter(t => t.unlockStage <= s.stage);
    for (let i = 0; i < target; i++) {
      const type = pickWeighted(types, s);
      const c = document.createElement('div');
      c.className = 'cz';
      c.style.left = (4 + (i / target) * 92 + (Math.random() * 4 - 2)) + '%';
      c.style.bottom = (4 + Math.random() * 10) + '%';
      c.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
      c.style.transform = 'scale(' + (0.7 + Math.random() * 0.4).toFixed(2) + ')';
      c.innerHTML = SVG.character(type);
      wrap.appendChild(c);
    }
  }
  function pickWeighted(types, s) {
    const total = types.reduce((n, t) => n + (s.customers[t.id] || 1), 0);
    let r = Math.random() * total;
    for (const t of types) { r -= (s.customers[t.id] || 1); if (r <= 0) return t; }
    return types[0];
  }

  /* ---------- 패널: 고객 / 상품 ----------------------------------- */
  function renderCustomers(s) {
    const eff = G.researchEffect(s);
    let html = '';
    D.CUSTOMER_TYPES.forEach(type => {
      const locked = type.unlockStage > s.stage;
      const count = s.customers[type.id];
      const prem = G.premiumOf(type, s);
      const risk = G.effectiveRisk(type, eff);
      const expClaim = risk * type.avgClaim;
      const net = prem - expClaim;
      const mul = s.premiumMul[type.id];
      html += '<div class="ccard' + (locked ? ' locked' : '') + '" style="--accent:' + type.accent + '">' +
        '<div class="cc-head">' +
          '<div class="cc-ava">' + SVG.character(type) + '</div>' +
          '<div class="cc-info"><div class="cc-name">' + type.name +
            (locked ? ' <span class="lockbadge">LV.' + type.unlockStage + ' 해금</span>' : '') +
            '</div><div class="cc-count">' + fmt(count) + ' 명</div></div>' +
        '</div>' +
        '<div class="cc-desc">' + type.desc + '</div>' +
        '<div class="cc-products">' + type.products.map(p => '<span>' + p + '</span>').join('') + '</div>' +
        '<div class="cc-stat"><span>보험료/주기</span><b>' + fmt(prem) + '</b></div>' +
        '<div class="cc-stat"><span>예상 손해/명</span><b>' + fmt(expClaim) + '</b></div>' +
        '<div class="cc-stat"><span>1인 순이익</span><b class="' + (net >= 0 ? 'pos' : 'neg') + '">' +
          (net >= 0 ? '+' : '') + fmt(net) + '</b></div>' +
        '<div class="cc-slider"><label>보험료 ' + mul.toFixed(2) + 'x</label>' +
          '<input type="range" min="' + D.CONFIG.premiumMin + '" max="' + D.CONFIG.premiumMax +
          '" step="0.05" value="' + mul + '" data-prem="' + type.id + '"' + (locked ? ' disabled' : '') + '></div>' +
        '<button class="btn-market" data-market="' + type.id + '"' + (locked ? ' disabled' : '') + '>' +
          (locked ? '잠김' : '마케팅 — 고객 유치') + '</button>' +
      '</div>';
    });
    $('#panel-customers').innerHTML = html;

    $('#panel-customers').querySelectorAll('[data-market]').forEach(b => {
      b.onclick = () => {
        const r = G.marketing(b.dataset.market);
        if (r.ok) { AUDIO.play('contract'); toast('+' + r.gained + '명 유치 (-' + fmt(r.cost) + ')', 'good');
          spawnGain('+' + r.gained + ' 고객', 'good'); }
        else toast(r.msg, 'bad');
      };
    });
    $('#panel-customers').querySelectorAll('[data-prem]').forEach(sl => {
      sl.oninput = () => {
        G.setPremiumMul(sl.dataset.prem, parseFloat(sl.value));
        const lbl = sl.parentElement.querySelector('label');
        lbl.textContent = '보험료 ' + parseFloat(sl.value).toFixed(2) + 'x';
      };
      sl.onchange = () => AUDIO.play('click');
    });
  }

  /* ---------- 패널: 연구 ------------------------------------------- */
  function renderResearch(s) {
    let html = '<div class="rp-bar">보유 연구 포인트 <b>' + Math.floor(s.research) + ' RP</b></div><div class="rtree">';
    const byTier = {};
    D.RESEARCH.forEach(n => (byTier[n.tier] || (byTier[n.tier] = [])).push(n));
    Object.keys(byTier).sort().forEach(tier => {
      html += '<div class="rtier"><div class="rtier-label">TIER ' + tier + '</div><div class="rtier-row">';
      byTier[tier].forEach(node => {
        const done = s.researched.includes(node.id);
        const canReq = node.req.every(r => s.researched.includes(r));
        const afford = s.research >= node.cost;
        const state = done ? 'done' : (!canReq ? 'locked' : (afford ? 'ready' : 'poor'));
        html += '<div class="rnode ' + state + '" data-res="' + (done || !canReq ? '' : node.id) + '">' +
          '<div class="rn-ic">' + SVG.icon(node.icon) + '</div>' +
          '<div class="rn-name">' + node.name + '</div>' +
          '<div class="rn-desc">' + node.desc + '</div>' +
          '<div class="rn-cost">' + (done ? '연구 완료 ✓' : node.cost + ' RP') + '</div>' +
        '</div>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    $('#panel-research').innerHTML = html;
    $('#panel-research').querySelectorAll('[data-res]').forEach(n => {
      if (!n.dataset.res) return;
      n.onclick = () => {
        const r = G.buyResearch(n.dataset.res);
        if (r.ok) { AUDIO.play('research'); toast('연구 완료!', 'good'); }
        else toast(r.msg || '연구 불가', 'bad');
      };
    });
  }

  /* ---------- 패널: 통계 ------------------------------------------- */
  function renderStats(s) {
    const st = s.stats;
    const profit = st.totalPremium - st.totalClaims;
    const rows = [
      ['누적 보험료 수입', fmt(st.totalPremium) + ' C'],
      ['누적 보상 지급', fmt(st.totalClaims) + ' C'],
      ['누적 순이익', (profit >= 0 ? '+' : '') + fmt(profit) + ' C'],
      ['총 사고 건수', fmt(st.accidents) + ' 건'],
      ['예측 방지 사고', st.prevented.toFixed(1) + ' 건'],
      ['경과 사이클', fmt(s.cycle) + ' (약 ' + Math.floor(s.cycle / D.CONFIG.cyclesPerMonth) + '개월)'],
      ['완료 연구', s.researched.length + ' / ' + D.RESEARCH.length]
    ];
    $('#panel-stats').innerHTML = '<div class="stable">' + rows.map(r =>
      '<div class="srow"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('') +
      '</div>';
  }

  /* ---------- 탭 전환 ---------------------------------------------- */
  function switchTab(name) {
    activeTab = name;
    document.querySelectorAll('.tab').forEach(t =>
      t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.panel').forEach(p =>
      p.classList.toggle('active', p.id === 'panel-' + name));
    renderActive(G.state);
  }
  function renderActive(s) {
    if (activeTab === 'customers') renderCustomers(s);
    else if (activeTab === 'research') renderResearch(s);
    else if (activeTab === 'stats') renderStats(s);
  }

  /* ---------- 모달 ------------------------------------------------- */
  function showModal(html, cls) {
    const m = $('#modal');
    m.className = 'modal-overlay show ' + (cls || '');
    $('#modal-box').innerHTML = html;
  }
  function hideModal() { $('#modal').className = 'modal-overlay'; }

  function showRandomEvent(ev) {
    AUDIO.play(ev.kind === 'bad' ? 'bad' : 'event');
    const html = '<div class="ev-icon ' + ev.kind + '">' + SVG.icon(ev.icon) + '</div>' +
      '<div class="ev-tag ' + ev.kind + '">' + (ev.kind === 'good' ? '긍정 이벤트' : '부정 이벤트') + '</div>' +
      '<h2>' + ev.title + '</h2><p>' + ev.text + '</p>' +
      '<div class="ev-choices">' + ev.choices.map((c, i) =>
        '<button data-choice="' + i + '">' + c.label + '</button>').join('') + '</div>';
    showModal(html, 'event-modal');
    $('#modal-box').querySelectorAll('[data-choice]').forEach(b => {
      b.onclick = () => {
        AUDIO.play('click');
        G.resolveEvent(ev.choices[+b.dataset.choice]);
        hideModal();
      };
    });
  }

  function showStageUp(stage) {
    AUDIO.play('grow');
    const html = '<div class="su-burst">' + SVG.logo() + '</div>' +
      '<div class="ev-tag good">단계 상승</div>' +
      '<h2>LV.' + stage.level + ' ' + stage.name + '</h2>' +
      '<p>' + stage.region + '</p>' +
      '<div class="su-unlocks">' + stage.unlocks.map(u => '<span>🔓 ' + u + '</span>').join('') + '</div>' +
      '<button data-close="1">계속 운영</button>';
    showModal(html, 'stage-modal');
    $('#modal-box').querySelector('[data-close]').onclick = () => { AUDIO.play('click'); hideModal(); };
  }

  function showSingularity(s) {
    AUDIO.play('boss');
    renderSingularity(s);
  }
  function renderSingularity(s) {
    const hp = s.singularityHP;
    const html = '<div class="boss-eye"><div class="boss-core"></div></div>' +
      '<div class="ev-tag bad">FINAL CRISIS</div>' +
      '<h2>Singularity Crisis</h2>' +
      '<p>초거대 AI가 폭주합니다. 모든 자원을 동원해 위기를 막으세요!</p>' +
      '<div class="boss-hp"><div class="boss-hp-fill" style="width:' + hp + '%"></div>' +
        '<span>위기 강도 ' + Math.ceil(hp) + '%</span></div>' +
      '<div class="boss-actions">' +
        '<button data-fight="funds">💰 긴급 자금 (-30,000)</button>' +
        '<button data-fight="research">🔬 연구 투입 (-10 RP)</button>' +
        '<button data-fight="staff">👥 인력 동원 (-15,000)</button>' +
        '<button data-fight="trust">🤝 시민 신뢰 (-12% 신뢰)</button>' +
      '</div><div class="boss-hint">자금/연구/인력/신뢰도를 번갈아 투입해 위기 강도를 0%로!</div>';
    showModal(html, 'boss-modal');
    $('#modal-box').querySelectorAll('[data-fight]').forEach(b => {
      b.onclick = () => {
        const ok = G.fightSingularity(b.dataset.fight);
        if (ok) { AUDIO.play('claim'); if (G.state.singularityActive) renderSingularity(G.state); }
        else toast('자원이 부족합니다!', 'bad');
      };
    });
  }

  const ENDINGS = {
    bad: { tag: 'BAD ENDING', title: '회사 파산', icon: 'skull',
      text: 'NeoShield 는 위기를 넘기지 못하고 문을 닫았습니다. 도시는 새로운 수호자를 기다립니다.' },
    normal: { tag: 'NORMAL ENDING', title: '태양계 보험회사 달성', icon: 'orbit',
      text: '태양계를 아우르는 보험사로 성장했습니다. 하지만 은하는 아직 넓습니다.' },
    good: { tag: 'GOOD ENDING', title: '은하 보험 네트워크 구축', icon: 'star',
      text: '은하 전역에 NeoShield 의 보호망이 펼쳐졌습니다.' },
    'true': { tag: 'TRUE ENDING', title: 'Galaxy Guardian Insurance', icon: 'core',
      text: 'Singularity Crisis 를 해결하고 전 우주 시민을 지켜냈습니다. 당신은 은하의 수호자입니다.' }
  };
  function showGameOver(kind) {
    const e = ENDINGS[kind] || ENDINGS.bad;
    AUDIO.play(kind === 'bad' ? 'bad' : 'win');
    const s = G.state;
    const html = '<div class="end-icon ' + kind + '">' + SVG.icon(e.icon) + '</div>' +
      '<div class="ev-tag ' + (kind === 'bad' ? 'bad' : 'good') + '">' + e.tag + '</div>' +
      '<h2>' + e.title + '</h2><p>' + e.text + '</p>' +
      (kind === 'true' ? '<div class="title-award">🏆 칭호 획득: Galaxy Guardian Insurance</div>' : '') +
      '<div class="end-stats">최종 자본 ' + fmt(s.credits) + ' C · 고객 ' + fmt(G.totalCustomers(s)) +
        '명 · ' + Math.floor(s.cycle / D.CONFIG.cyclesPerMonth) + '개월 운영</div>' +
      '<button data-restart="1">새 게임 시작</button>';
    showModal(html, 'end-modal ending-' + kind);
    $('#modal-box').querySelector('[data-restart]').onclick = () => {
      AUDIO.play('click'); G.wipe(); location.reload();
    };
  }

  /* ---------- 시작 화면 -------------------------------------------- */
  function showStart(onStart) {
    const cont = G.hasSave();
    const html = '<div class="start-logo">' + SVG.logo() + '</div>' +
      '<h1>AI Insurance <span>2077</span></h1>' +
      '<p class="start-sub">NeoShield Insurance · 최고 AI 운영자</p>' +
      '<p class="start-lore">서기 2077년. 지구·화성·달·우주정거장을 잇는 시대. ' +
        '도시의 위험을 예측하고 시민을 보호하며 회사를 은하 최대 보험 네트워크로 키우세요.</p>' +
      '<div class="start-btns">' +
        (cont ? '<button data-continue="1" class="primary">이어하기</button>' : '') +
        '<button data-new="1"' + (cont ? '' : ' class="primary"') + '>새 게임</button>' +
        '<a class="start-guide" href="guide.html">📖 스토리 · 게임 방법 안내</a>' +
      '</div>';
    showModal(html, 'start-modal');
    $('#modal-box').querySelector('[data-new]').onclick = () => {
      AUDIO.unlock(); AUDIO.play('grow'); G.newGame(); hideModal(); onStart();
    };
    if (cont) $('#modal-box').querySelector('[data-continue]').onclick = () => {
      AUDIO.unlock(); AUDIO.play('click'); G.load(); hideModal(); onStart();
    };
  }

  /* ---------- 전체 렌더 -------------------------------------------- */
  function renderAll(s) {
    renderHUD(s);
    renderCrowd(s);
    renderActive(s);
  }

  global.UI = {
    $, fmt, toast, switchTab, renderAll, renderHUD, renderActive, renderCrowd,
    spawnAccident, spawnGain, showRandomEvent, showStageUp,
    showSingularity, renderSingularity, showGameOver, showStart, hideModal
  };
})(window);
