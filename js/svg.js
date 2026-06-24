/* =====================================================================
 * AI Insurance 2077 — SVG ASSET LIBRARY
 * 모든 그래픽은 자체 생성된 SVG 벡터. 외부 IP 미사용.
 * 각 함수는 SVG 문자열을 반환한다 (innerHTML 으로 주입).
 * ===================================================================== */
(function (global) {
  'use strict';

  // 작은 아이콘 (24x24 viewBox), currentColor 사용 → CSS 로 색 제어
  const ICONS = {
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    shield: '<path d="M12 2L4 5v6c0 5 3.5 8 8 11 4.5-3 8-6 8-11V5z" fill="currentColor" opacity=".85"/><path d="M9 12l2 2 4-4" stroke="#08121f" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    wrench: '<path d="M14 4a5 5 0 00-6 6L3 15l3 3 5-5a5 5 0 006-6l-3 3-2-2z" fill="currentColor"/>',
    orbit: '<circle cx="12" cy="12" r="3.5" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke="currentColor" stroke-width="1.4" transform="rotate(30 12 12)"/>',
    spark: '<path d="M12 2l2.2 6.5L21 11l-6.8 2.5L12 20l-2.2-6.5L3 11l6.8-2.5z" fill="currentColor"/>',
    tower: '<path d="M11 2h2v20h-2z" fill="currentColor"/><path d="M5 8l14 8M19 8L5 16" stroke="currentColor" stroke-width="1.3" opacity=".7"/><circle cx="12" cy="3" r="2" fill="currentColor"/>',
    atom: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.3" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.3" transform="rotate(120 12 12)"/>',
    core: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4" stroke="currentColor" stroke-width="1.6"/>',
    car: '<path d="M3 14l2-5h14l2 5v4h-3a2 2 0 01-4 0H10a2 2 0 01-4 0H3z" fill="currentColor"/>',
    drone: '<rect x="9" y="10" width="6" height="4" rx="1" fill="currentColor"/><path d="M3 8h6M15 8h6" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="8" r="2" fill="currentColor"/><circle cx="20" cy="8" r="2" fill="currentColor"/>',
    box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z" fill="currentColor"/><path d="M4 8l8 4 8-4M12 12v8" stroke="#08121f" stroke-width="1" opacity=".5"/>',
    cross: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" fill="currentColor"/>',
    skull: '<path d="M12 3a8 8 0 00-8 8c0 3 1.5 4.5 3 5.5V20h10v-3.5c1.5-1 3-2.5 3-5.5a8 8 0 00-8-8z" fill="currentColor"/><circle cx="9" cy="11" r="1.6" fill="#08121f"/><circle cx="15" cy="11" r="1.6" fill="#08121f"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="2"/>',
    bug: '<ellipse cx="12" cy="13" rx="5" ry="6" fill="currentColor"/><path d="M4 9l3 2M20 9l-3 2M4 15h4M16 15h4M5 20l3-2M19 20l-3-2" stroke="currentColor" stroke-width="1.6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="#08121f"/>',
    rocket: '<path d="M12 2c4 2 6 6 6 11l-3 3h-6l-3-3c0-5 2-9 6-11z" fill="currentColor"/><circle cx="12" cy="9" r="2" fill="#08121f"/><path d="M9 16l-2 5 5-2 5 2-2-5" fill="currentColor"/>',
    hole: '<circle cx="12" cy="12" r="9" fill="currentColor"/><circle cx="12" cy="12" r="4" fill="#08121f"/>',
    fire: '<path d="M12 2c1 4-3 5-3 9a3 3 0 006 0c0-2-1-3-1-3 2 1 3 3 3 5a6 6 0 11-12 0c0-5 4-7 7-11z" fill="currentColor"/>',
    air: '<path d="M4 10h10a3 3 0 100-6M4 14h14a3 3 0 110 6M4 18h7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    sun: '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2" stroke="currentColor" stroke-width="1.8"/>',
    bolt: '<path d="M13 2L4 14h6l-2 8 9-13h-6z" fill="currentColor"/>',
    net: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 12h18M12 3v18M5 6c4 3 10 3 14 0M5 18c4-3 10-3 14 0" stroke="currentColor" stroke-width="1.2" fill="none"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M12 7v10M9 9h4a2 2 0 010 4H9M9 13h5" stroke="#08121f" stroke-width="1.6" fill="none"/>',
    users: '<circle cx="9" cy="8" r="3.5" fill="currentColor"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor" opacity=".7"/><path d="M15 20c0-3 2-5 5-5s4 2 4 5" fill="currentColor" opacity=".7"/>',
    star: '<path d="M12 2l2.9 7.6L23 10l-6 5 2 8-7-4.3L5 23l2-8-6-5 8.1-.4z" fill="currentColor"/>',
    flask: '<path d="M9 2h6v6l5 9a3 3 0 01-3 4H7a3 3 0 01-3-4l5-9z" fill="currentColor"/><path d="M8 13h8" stroke="#08121f" stroke-width="1.4"/>'
  };

  function icon(name, cls) {
    const body = ICONS[name] || ICONS.spark;
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" ' +
      'fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="currentColor">' + body + '</g></svg>';
  }

  /* ---------- 고객 캐릭터 스프라이트 (48x56) ----------------------- */
  function character(type) {
    const a = type.accent;
    const head = {
      human:  '<circle cx="24" cy="16" r="9" fill="' + a + '"/><circle cx="20" cy="15" r="1.5" fill="#08121f"/><circle cx="28" cy="15" r="1.5" fill="#08121f"/>',
      cyborg: '<rect x="15" y="8" width="18" height="16" rx="6" fill="' + a + '"/><rect x="19" y="14" width="10" height="3" rx="1.5" fill="#08121f"/><circle cx="33" cy="12" r="2" fill="#fff"/>',
      robot:  '<rect x="15" y="7" width="18" height="17" rx="4" fill="' + a + '"/><rect x="19" y="13" width="4" height="4" rx="1" fill="#08121f"/><rect x="25" y="13" width="4" height="4" rx="1" fill="#08121f"/><path d="M24 3v4" stroke="' + a + '" stroke-width="2"/><circle cx="24" cy="2.5" r="2" fill="' + a + '"/>',
      spacer: '<circle cx="24" cy="16" r="10" fill="#dfefff"/><path d="M16 16a8 8 0 0116 0z" fill="' + a + '" opacity=".55"/><circle cx="24" cy="16" r="10" fill="none" stroke="' + a + '" stroke-width="2"/>'
    }[type.sprite] || '';
    return '<svg viewBox="0 0 48 56" class="char" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="24" cy="52" rx="12" ry="3" fill="#000" opacity=".22"/>' +
      '<path d="M14 50V32a10 10 0 0120 0v18z" fill="' + a + '" opacity=".82"/>' +
      '<path d="M14 50V32a10 10 0 0120 0v18z" fill="none" stroke="#fff" stroke-width="1" opacity=".25"/>' +
      head + '</svg>';
  }

  /* ---------- 도시 배경 (하늘 + 동적 빌딩) -------------------------
   * seed 로 단계마다 살짝 다른 도시를 결정적으로 생성.
   * 하늘(별·행성·달·비행체) + 네온 빌딩으로 "미래 도시"가 한눈에 읽히게. */
  function cityscape(w, h, seed) {
    const rng = mulberry(seed || 7);
    let sky = '', city = '';

    // 별 (반짝임)
    for (let i = 0; i < 46; i++) {
      const sx = rng() * w, sy = rng() * h * 0.62, r = 0.6 + rng() * 1.6;
      const dur = (1.5 + rng() * 2.5).toFixed(1);
      sky += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + r.toFixed(1) +
        '" fill="#cfeaff">' +
        '<animate attributeName="opacity" values="0.2;0.95;0.2" dur="' + dur +
        's" begin="' + (rng() * 2).toFixed(1) + 's" repeatCount="indefinite"/></circle>';
    }

    // 고리 행성 (우측 상단)
    const px = w * 0.82, py = h * 0.2, pr = Math.max(26, h * 0.11);
    sky += '<g opacity=".92">' +
      '<circle cx="' + px + '" cy="' + py + '" r="' + pr + '" fill="#ff9d5c"/>' +
      '<circle cx="' + (px - pr * 0.3) + '" cy="' + (py - pr * 0.3) + '" r="' + pr +
        '" fill="#ffd9a0" opacity=".35"/>' +
      '<ellipse cx="' + px + '" cy="' + py + '" rx="' + pr * 1.9 + '" ry="' + pr * 0.5 +
        '" fill="none" stroke="#ffe2b0" stroke-width="3" opacity=".55" transform="rotate(-18 ' +
        px + ' ' + py + ')"/></g>';

    // 작은 달 (좌측)
    const mx = w * 0.14, my = h * 0.15, mr = Math.max(12, h * 0.05);
    sky += '<circle cx="' + mx + '" cy="' + my + '" r="' + mr + '" fill="#dfeaff" opacity=".85"/>' +
      '<circle cx="' + (mx + mr * 0.35) + '" cy="' + my + '" r="' + mr + '" fill="#16294f" opacity=".5"/>';

    // 떠다니는 비행체 (가로 이동)
    for (let i = 0; i < 3; i++) {
      const fy = (h * 0.22) + i * h * 0.12;
      const fs = 0.6 + rng() * 0.6;
      const dur = (14 + rng() * 10).toFixed(0);
      const tint = ['#39e6ff', '#ffd23d', '#b48cff'][i % 3];
      sky += '<g transform="translate(0 ' + fy.toFixed(0) + ') scale(' + fs.toFixed(2) + ')">' +
        '<g opacity=".9"><ellipse cx="0" cy="0" rx="22" ry="7" fill="#24406f"/>' +
        '<ellipse cx="0" cy="-2" rx="14" ry="4" fill="' + tint + '" opacity=".5"/>' +
        '<circle cx="-22" cy="0" r="2.5" fill="' + tint + '"/>' +
        '<circle cx="22" cy="0" r="2.5" fill="#ff6b8d"/></g>' +
        '<animateTransform attributeName="transform" type="translate" ' +
        'values="-60 ' + fy.toFixed(0) + '; ' + (w + 60) + ' ' + fy.toFixed(0) + '" ' +
        'dur="' + dur + 's" begin="' + (-rng() * dur).toFixed(0) + 's" repeatCount="indefinite" additive="sum"/>' +
        '</g>';
    }

    // 빌딩 (밝은 네온 / 옥상 라인 / 안테나)
    let x = -4;
    while (x < w) {
      const bw = 30 + Math.floor(rng() * 36);
      const bh = h * 0.32 + Math.floor(rng() * (h * 0.5));
      const y = h - bh;
      const hue = 205 + rng() * 70;
      const neon = rng() > 0.5 ? '#39e6ff' : (rng() > 0.5 ? '#b48cff' : '#ff7ab0');
      // 본체 (밝게)
      city += '<rect x="' + x + '" y="' + y + '" width="' + (bw - 5) + '" height="' + bh +
        '" rx="4" fill="hsl(' + hue.toFixed(0) + ',48%,' + (24 + rng() * 10).toFixed(0) + '%)"/>';
      // 옥상 네온 라인
      city += '<rect x="' + x + '" y="' + y + '" width="' + (bw - 5) + '" height="3" rx="1.5" fill="' +
        neon + '" opacity=".9"/>';
      // 안테나 / 홀로 간판 (가끔)
      if (rng() > 0.6) {
        const cx = x + (bw - 5) / 2;
        city += '<rect x="' + (cx - 1) + '" y="' + (y - 14) + '" width="2" height="14" fill="' + neon + '" opacity=".7"/>' +
          '<circle cx="' + cx + '" cy="' + (y - 15) + '" r="2.5" fill="' + neon + '"><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></circle>';
      }
      // 창문 (밝게)
      for (let wy = y + 10; wy < h - 8; wy += 13) {
        for (let wx = x + 6; wx < x + bw - 11; wx += 10) {
          if (rng() > 0.4) {
            const lit = rng() > 0.55 ? '#5ef0ff' : (rng() > 0.5 ? '#ffd84d' : '#ff9ec7');
            city += '<rect x="' + wx + '" y="' + wy + '" width="5" height="6" rx="1.2" fill="' +
              lit + '" opacity="' + (0.45 + rng() * 0.5).toFixed(2) + '"/>';
          }
        }
      }
      x += bw;
    }

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMax slice" ' +
      'class="city" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="city-sky">' + sky + '</g>' +
      '<g class="city-bld">' + city + '</g></svg>';
  }

  // 결정적 의사난수 (배경을 매번 동일하게)
  function mulberry(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function logo() {
    return '<svg viewBox="0 0 48 48" class="logo" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#39e6ff"/><stop offset="1" stop-color="#b48cff"/>' +
      '</linearGradient></defs>' +
      '<path d="M24 3L6 10v11c0 10 7 16 18 24 11-8 18-14 18-24V10z" fill="url(#lg)"/>' +
      '<path d="M24 3L6 10v11c0 10 7 16 18 24 11-8 18-14 18-24V10z" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/>' +
      '<path d="M16 24l5 5 11-11" stroke="#08121f" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  global.SVG = { icon, character, cityscape, logo, mulberry };
})(window);
