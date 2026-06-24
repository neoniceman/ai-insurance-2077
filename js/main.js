/* =====================================================================
 * AI Insurance 2077 — MAIN (bootstrap & event wiring)
 * ===================================================================== */
(function (global) {
  'use strict';
  const G = global.GAME, UI = global.UI, AUDIO = global.AUDIO, SVG = global.SVG;
  const $ = UI.$;
  let speed = 1;
  let running = false;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // 도시 배경 주입 (화면 비율에 맞춰 생성)
    buildCity(1);
    $('#brand-logo').innerHTML = SVG.logo();

    wireControls();
    wireGameEvents();

    // 화면 회전/리사이즈 시 도시 재생성 (디바운스)
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => buildCity(G.state ? G.state.stage : 1), 200);
    });

    UI.showStart(beginPlay);
  }

  // 도시 스테이지 영역 크기에 맞춰 SVG 생성
  function buildCity(stage) {
    const el = $('#stage');
    const w = Math.max(420, el ? el.clientWidth : 900);
    const h = Math.max(220, el ? el.clientHeight : 320);
    $('#city-layer').innerHTML = SVG.cityscape(w, h, stage);
  }

  function beginPlay() {
    running = true;
    G.start();
    UI.renderAll(G.state);
    // 진행 중이던 보스전 복원
    if (G.state.singularityActive) UI.showSingularity(G.state);
    else if (G.state.gameOver) UI.showGameOver(G.state.gameOver);
  }

  /* ---------- 상단 컨트롤 ------------------------------------------ */
  function wireControls() {
    document.querySelectorAll('.tab').forEach(t =>
      t.onclick = () => { AUDIO.play('click'); UI.switchTab(t.dataset.tab); });

    $('#btn-pause').onclick = () => {
      AUDIO.play('click');
      const paused = G.togglePause();
      $('#btn-pause').textContent = paused ? '▶' : '❚❚';
      $('#btn-pause').classList.toggle('paused', paused);
      UI.toast(paused ? '일시정지' : '재개');
    };

    $('#btn-speed').onclick = () => {
      AUDIO.play('click');
      speed = speed === 1 ? 2 : speed === 2 ? 3 : 1;
      G.setSpeed(speed);
      $('#btn-speed').textContent = speed + '×';
    };

    $('#btn-mute').onclick = () => {
      const m = !AUDIO.isMuted();
      AUDIO.setMuted(m);
      $('#btn-mute').textContent = m ? '🔇' : '🔊';
      if (!m) AUDIO.play('click');
    };

    $('#btn-reset').onclick = () => {
      if (confirm('정말 새 게임을 시작할까요? 현재 진행이 삭제됩니다.')) {
        G.wipe(); location.reload();
      }
    };

    // 모바일 패널 토글
    $('#btn-panel').onclick = () => {
      AUDIO.play('click');
      $('#sidebar').classList.toggle('open');
    };
  }

  /* ---------- 게임 이벤트 구독 ------------------------------------- */
  function wireGameEvents() {
    G.on('state', s => UI.renderAll(s));

    G.on('tick', data => {
      // 사고 효과 (오브젝트 풀)
      data.accidents.forEach((a, i) => setTimeout(() => UI.spawnAccident(a), i * 220));
      if (data.accidents.length) AUDIO.play('accident');
      // 흑자/적자 표시
      const net = data.income - data.claims;
      if (data.cycle % 2 === 0)
        UI.spawnGain((net >= 0 ? '+' : '') + UI.fmt(net) + ' C', net >= 0 ? 'good' : 'bad');
    });

    G.on('accidents', accs => {
      // 보상 완료음 (사고 후 약간 지연)
      setTimeout(() => AUDIO.play('claim'), accs.length * 220 + 300);
    });

    G.on('accidentburst', n => {
      // 이벤트로 인한 사고 폭증
      for (let i = 0; i < n; i++) {
        setTimeout(() => UI.spawnAccident({
          name: '돌발 사고', icon: 'bolt', color: '#ff5a3d',
          payout: 3000 + Math.random() * 6000
        }), i * 200);
      }
      AUDIO.play('accident');
    });

    G.on('stageup', stage => {
      UI.showStageUp(stage);
      // 단계 상승 시 도시 재생성 (성장 연출)
      buildCity(stage.level);
      UI.renderCrowd(G.state);
    });

    G.on('research', node => UI.toast('🔬 ' + node.name + ' 연구 완료', 'good'));

    G.on('randomevent', ev => UI.showRandomEvent(ev));

    G.on('singularity', s => {
      if (s.singularityActive) {
        if (!$('#modal').classList.contains('boss-modal'))
          UI.showSingularity(s);
        else UI.renderSingularity(s);
      }
    });

    G.on('gameover', kind => UI.showGameOver(kind));
  }
})(window);
