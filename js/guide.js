/* =====================================================================
 * AI Insurance 2077 — GUIDE PAGE (스토리 · 게임 방법 안내)
 * data.js / svg.js 를 재사용해 콘텐츠를 동적으로 렌더 (데이터 기반).
 * ===================================================================== */
(function (global) {
  'use strict';
  const D = global.GAMEDATA, SVG = global.SVG;
  const $ = s => document.querySelector(s);

  document.addEventListener('DOMContentLoaded', function () {
    $('#g-logo').innerHTML = SVG.logo();
    $('#g-sky').innerHTML = SVG.cityscape(1000, 280, 3);
    renderCustomers();
    renderAccidents();
    renderResearch();
    renderStages();
  });

  /* 고객 종류 */
  function renderCustomers() {
    $('#g-customers').innerHTML = D.CUSTOMER_TYPES.map(t =>
      '<div class="gcard" style="--accent:' + t.accent + '">' +
        '<div class="gc-char">' + SVG.character(t) + '</div>' +
        '<div class="gc-name">' + t.name +
          '<span class="gc-lock">LV.' + t.unlockStage + ' 해금</span></div>' +
        '<p class="gc-desc">' + t.desc + '</p>' +
        '<div class="gc-tags">' + t.products.map(p => '<span>' + p + '</span>').join('') + '</div>' +
        '<div class="gc-stats">' +
          '<div><b>' + t.basePremium + '</b><i>기본 보험료</i></div>' +
          '<div><b>' + (t.baseRisk * 100).toFixed(1) + '%</b><i>사고 확률</i></div>' +
          '<div><b>' + t.avgClaim.toLocaleString() + '</b><i>평균 보상</i></div>' +
        '</div>' +
      '</div>'
    ).join('');
  }

  /* 사고 종류 (카테고리별) */
  function renderAccidents() {
    $('#g-accidents').innerHTML = Object.keys(D.ACCIDENT_TYPES).map(key => {
      const c = D.ACCIDENT_TYPES[key];
      return '<div class="gacc" style="--accent:' + c.color + '">' +
        '<div class="gacc-head">' + c.label + '</div>' +
        '<div class="gacc-list">' + c.events.map(e =>
          '<div class="gacc-item">' + SVG.icon(e.icon) +
          '<span>' + e.name + '</span></div>').join('') +
        '</div></div>';
    }).join('');
  }

  /* 연구 시스템 */
  function renderResearch() {
    $('#g-research').innerHTML = D.RESEARCH.map(n =>
      '<div class="gres">' +
        '<div class="gres-ic">' + SVG.icon(n.icon) + '</div>' +
        '<div class="gres-body"><div class="gres-name">' + n.name +
          ' <span class="gres-cost">' + n.cost + ' RP</span></div>' +
          '<p>' + n.desc + '</p></div>' +
      '</div>'
    ).join('');
  }

  /* 성장 단계 */
  function renderStages() {
    $('#g-stages').innerHTML = D.STAGES.map(s =>
      '<div class="gstage">' +
        '<div class="gst-lv">LV.' + s.level + '</div>' +
        '<div class="gst-body"><div class="gst-name">' + s.name + '</div>' +
          '<div class="gst-region">' + s.region + '</div>' +
          (s.needCustomers ? '<div class="gst-need">달성 조건 · 고객 ' +
            s.needCustomers.toLocaleString() + '명</div>' : '<div class="gst-need">시작 단계</div>') +
        '</div>' +
      '</div>'
    ).join('');
  }
})(window);
