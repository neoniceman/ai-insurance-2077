/* =====================================================================
 * AI Insurance 2077 — AUDIO ENGINE
 * WebAudio 로 합성한 미래적·경쾌한 전자음. 외부 음원 미사용.
 * ===================================================================== */
(function (global) {
  'use strict';

  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }

  // 단일 톤 합성
  function tone(freq, dur, type, vol, when, glideTo) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, when) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (when || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vol || 0.2;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 1200;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }

  const SFX = {
    click: function () { tone(680, 0.07, 'triangle', 0.18); },
    contract: function () { // 계약 체결: 상승 아르페지오
      tone(523, 0.1, 'triangle', 0.22, 0);
      tone(659, 0.1, 'triangle', 0.22, 0.08);
      tone(784, 0.16, 'triangle', 0.24, 0.16);
    },
    accident: function () { // 사고 경고음
      tone(440, 0.18, 'sawtooth', 0.2, 0, 220);
      tone(330, 0.2, 'square', 0.14, 0.1);
    },
    claim: function () { // 보상 완료
      tone(784, 0.09, 'sine', 0.2, 0);
      tone(988, 0.16, 'sine', 0.22, 0.07);
    },
    grow: function () { // 도시 성장 / 단계 상승
      tone(392, 0.12, 'triangle', 0.22, 0);
      tone(523, 0.12, 'triangle', 0.22, 0.1);
      tone(659, 0.12, 'triangle', 0.22, 0.2);
      tone(880, 0.3, 'triangle', 0.26, 0.3);
    },
    research: function () { tone(1046, 0.08, 'sine', 0.18, 0); tone(1318, 0.12, 'sine', 0.18, 0.06); },
    event: function () { tone(587, 0.1, 'triangle', 0.2, 0); tone(740, 0.14, 'triangle', 0.2, 0.09); },
    bad: function () { tone(196, 0.3, 'sawtooth', 0.22, 0, 110); noise(0.3, 0.12); },
    win: function () { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.24, i * 0.12)); },
    boss: function () { tone(98, 0.6, 'sawtooth', 0.26, 0, 70); noise(0.6, 0.18); }
  };

  function play(name) { ensure(); if (SFX[name]) SFX[name](); }
  function unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
  function setMuted(m) { muted = m; }
  function isMuted() { return muted; }

  global.AUDIO = { play, unlock, setMuted, isMuted };
})(window);
