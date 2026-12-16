// DDIA · figuras de ejemplo, capítulos 1–6 (tarjetas). Implementadas con Gemini Neon.
// Contrato: DDIA.figures[id] = function(el){ ... pinta el SVG dentro de el ... }
(function () {
  'use strict';
  window.DDIA = window.DDIA || {};
  var F = (DDIA.figures = DDIA.figures || {});

  function svg(aria, body) {
    return '<svg class="fg-svg" viewBox="0 0 360 190" role="img" aria-label="' + aria + '">' + body + '</svg>';
  }

  function box(x, y, w, h, cls, rx) {
    var c = cls ? 'fg-box ' + cls : 'fg-box';
    var r = rx == null ? 8 : rx;
    return '<g class="' + c + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/></g>';
  }

  function arrowHead(tx, ty, dx, dy, cls, sz) {
    var len = Math.hypot(dx, dy) || 1;
    var ux = dx / len, uy = dy / len;
    var px = -uy, py = ux;
    var s = sz || 5.2;
    var w = s * 0.58;
    var bx = tx - ux * s, by = ty - uy * s;
    var p1 = tx.toFixed(1) + ',' + ty.toFixed(1);
    var p2 = (bx + px * w).toFixed(1) + ',' + (by + py * w).toFixed(1);
    var p3 = (bx - px * w).toFixed(1) + ',' + (by - py * w).toFixed(1);
    var ac = cls ? 'fg-ar ' + cls : 'fg-ar';
    return '<polygon class="' + ac + '" points="' + p1 + ' ' + p2 + ' ' + p3 + '"/>';
  }

  function arrow(x1, y1, x2, y2, lnCls, arCls, sz) {
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var s = sz || 5.2;
    var ex = x2 - (dx / len) * (s - 1);
    var ey = y2 - (dy / len) * (s - 1);
    var lc = lnCls ? 'fg-ln ' + lnCls : 'fg-ln';
    var ac = arCls !== undefined ? arCls : (lnCls ? lnCls.replace(/\b(dash|thin)\b/g, '').trim() : '');
    return '<line class="' + lc + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '"/>' +
      arrowHead(x2, y2, dx, dy, ac, s);
  }

  function curveArrow(x1, y1, cx, cy, x2, y2, lnCls, arCls, sz) {
    var lc = lnCls ? 'fg-ln ' + lnCls : 'fg-ln';
    var ac = arCls !== undefined ? arCls : (lnCls ? lnCls.replace(/\b(dash|thin)\b/g, '').trim() : '');
    var dx = x2 - cx, dy = y2 - cy;
    var len = Math.hypot(dx, dy) || 1;
    var s = sz || 5.2;
    var ex = x2 - (dx / len) * (s - 1.2);
    var ey = y2 - (dy / len) * (s - 1.2);
    return '<path class="' + lc + '" d="M' + x1 + ',' + y1 + ' Q' + cx + ',' + cy + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1) + '"/>' +
      arrowHead(x2, y2, dx, dy, ac, s);
  }

  function cross(cx, cy, r, cls) {
    var c = cls ? 'fg-ln ' + cls : 'fg-ln bad';
    return '<line class="' + c + '" x1="' + (cx - r) + '" y1="' + (cy - r) + '" x2="' + (cx + r) + '" y2="' + (cy + r) + '" stroke-linecap="round"/>' +
      '<line class="' + c + '" x1="' + (cx + r) + '" y1="' + (cy - r) + '" x2="' + (cx - r) + '" y2="' + (cy + r) + '" stroke-linecap="round"/>';
  }

  function check(cx, cy, s, cls) {
    var c = cls ? 'fg-ln ' + cls : 'fg-ln ok';
    var d = 'M' + (cx - s) + ',' + (cy + s * 0.05) + ' L' + (cx - s * 0.25) + ',' + (cy + s * 0.85) + ' L' + (cx + s * 1.15) + ',' + (cy - s * 0.75);
    return '<path class="' + c + '" d="' + d + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function personIcon(cx, cy, stroke) {
    var st = stroke || 'var(--ink-2)';
    return '<circle cx="' + cx + '" cy="' + (cy - 5) + '" r="3.6" fill="none" stroke="' + st + '" stroke-width="1.3"/>' +
      '<path d="M' + (cx - 6.5) + ',' + (cy + 6) + ' C' + (cx - 6.5) + ',' + (cy + 0.5) + ' ' + (cx + 6.5) + ',' + (cy + 0.5) + ' ' + (cx + 6.5) + ',' + (cy + 6) + '" fill="none" stroke="' + st + '" stroke-width="1.3" stroke-linecap="round"/>';
  }

  function miniCardLines(x, y, w) {
    return '<line class="fg-ln thin" x1="' + (x + 5) + '" y1="' + (y + 5.5) + '" x2="' + (x + w - 8) + '" y2="' + (y + 5.5) + '"/>' +
      '<line class="fg-ln thin" x1="' + (x + 5) + '" y1="' + (y + 9.5) + '" x2="' + (x + w - 16) + '" y2="' + (y + 9.5) + '"/>';
  }

  /* =========================================================================
   * CAPÍTULO 1
   * ========================================================================= */

  // 1. Twitter 2012: fan-out on write vs fan-out on read
  F['ch1-twitter'] = function (el) {
    var leftCards = '';
    var rightCards = '';
    var ys = [38, 58, 78, 98];
    for (var i = 0; i < ys.length; i++) {
      var y = ys[i];
      // Left: 4 timelines receiving tweet
      leftCards += arrow(66, 76, 112, y + 7.5, 'hot', 'hot', 4.6) +
        box(114, y, 52, 15, '', 4) +
        '<circle class="fg-dot" cx="121" cy="' + (y + 7.5) + '" r="2.2"/>' +
        '<line class="fg-ln thin" x1="127" y1="' + (y + 7.5) + '" x2="159" y2="' + (y + 7.5) + '"/>';
      // Right: 4 loose tweets converging into 1 timeline
      rightCards += box(194, y, 36, 15, 'dim', 4) +
        miniCardLines(194, y, 36) +
        arrow(232, y + 7.5, 276, 76, 'ok', 'ok', 4.6);
    }

    el.innerHTML = svg('Twitter 2012: fan-out al escribir frente a fan-out al leer',
      // Left panel
      '<rect class="fg-bg" x="8" y="8" width="168" height="148" rx="10"/>' +
      '<text class="fg-t fg-c" x="92" y="26">Fan-out on write</text>' +
      box(18, 62, 46, 28, 'hot', 7) +
      '<text class="fg-m fg-c" x="41" y="80" style="fill:var(--accent-ink)">tweet</text>' +
      leftCards +
      '<text class="fg-s fg-c" x="140" y="128">timelines</text>' +
      '<text class="fg-num fg-c" x="92" y="147">4,6k/s escribir</text>' +

      // Right panel
      '<rect class="fg-bg" x="184" y="8" width="168" height="148" rx="10"/>' +
      '<text class="fg-t fg-c" x="268" y="26">Fan-out on read</text>' +
      rightCards +
      '<text class="fg-s fg-c" x="212" y="128">tweets</text>' +
      box(278, 42, 64, 70, 'ok', 8) +
      personIcon(310, 56, 'var(--sage-ink)') +
      '<line class="fg-ln ok thin" x1="288" y1="73" x2="332" y2="73"/>' +
      '<line class="fg-ln ok thin" x1="288" y1="84" x2="328" y2="84"/>' +
      '<line class="fg-ln ok thin" x1="288" y1="95" x2="322" y2="95"/>' +
      '<text class="fg-s fg-c" x="310" y="128">timeline</text>' +
      '<text class="fg-k fg-c" x="268" y="147">300k/s leer</text>' +

      // Footer hybrid pill
      box(78, 162, 204, 21, 'plain', 10) +
      '<text class="fg-k fg-c" x="180" y="176">híbrido: famosos al leer</text>'
    );
  };

  // 2. Por qué Amazon mide el p99.9
  F['ch1-p999'] = function (el) {
    var heights = [12, 34, 64, 86, 80, 60, 42, 29, 20, 14, 10, 8, 6, 5, 4, 3.5, 3, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5];
    var bars = '';
    var baseY = 148;
    for (var i = 0; i < heights.length; i++) {
      var bx = 22 + i * 11;
      var h = heights[i];
      var cls = i >= 24 ? 'fg-bar' : (i >= 14 ? 'fg-bar soft' : 'fg-bar dim');
      bars += '<rect class="' + cls + '" x="' + bx + '" y="' + (baseY - h).toFixed(1) + '" width="8" height="' + h.toFixed(1) + '" rx="2"/>';
    }

    el.innerHTML = svg('Histograma de latencia con cola larga y percentil p99.9',
      '<rect class="fg-bg" x="8" y="8" width="344" height="174" rx="10"/>' +
      bars +
      // Horizontal axis
      arrow(18, baseY, 344, baseY, '', '', 5) +

      // p50 marker
      '<line class="fg-ln dash" x1="70" y1="36" x2="70" y2="' + baseY + '"/>' +
      '<circle class="fg-dot dim" cx="70" cy="' + baseY + '" r="3"/>' +
      '<text class="fg-m fg-c" x="70" y="29">p50 · 60 ms</text>' +

      // p99 marker
      '<line class="fg-ln dash" x1="178" y1="62" x2="178" y2="' + baseY + '"/>' +
      '<circle class="fg-dot dim" cx="178" cy="' + baseY + '" r="3"/>' +
      '<text class="fg-m fg-c" x="178" y="55">p99 · 210 ms</text>' +

      // p99.9 marker (highlighted) + 1 in 1000 cleanly stacked without crossing
      box(232, 16, 110, 24, 'hot', 12) +
      '<text class="fg-t fg-c" x="287" y="32" style="fill:var(--accent-ink)">p99.9 · 1 s</text>' +
      '<text class="fg-k fg-c" x="287" y="55">1 de cada 1.000</text>' +
      '<line class="fg-ln dash hot" x1="288" y1="62" x2="288" y2="' + baseY + '"/>' +
      '<circle class="fg-dot" cx="288" cy="' + baseY + '" r="3.5"/>' +
      '<path class="fg-ln hot" d="M291,134 L291,128 L334,128 L334,134"/>' +

      // Axis labels
      '<text class="fg-num" x="22" y="166">rápido</text>' +
      '<text class="fg-k fg-c" x="242" y="166">cola larga</text>' +
      '<text class="fg-s fg-e" x="342" y="166">latencia</text>'
    );
  };

  // 3. Fault no es failure
  F['ch1-fault'] = function (el) {
    function vmLines(x, y) {
      return '<line class="fg-ln bad thin" x1="' + (x + 8) + '" y1="' + (y + 12) + '" x2="' + (x + 22) + '" y2="' + (y + 12) + '"/>' +
        '<line class="fg-ln bad thin" x1="' + (x + 8) + '" y1="' + (y + 18) + '" x2="' + (x + 18) + '" y2="' + (y + 18) + '"/>';
    }
    el.innerHTML = svg('Fallo de componente absorbido por réplica frente a caída',
      // Top track: with replica
      '<rect class="fg-bg" x="8" y="10" width="344" height="66" rx="10"/>' +
      box(18, 22, 72, 42, 'bad', 8) +
      vmLines(18, 22) +
      cross(78, 32, 4.2, 'bad') +
      '<text class="fg-m fg-c" x="50" y="55" style="fill:var(--danger)">fault</text>' +
      arrow(90, 43, 132, 43, '', '', 5) +
      box(134, 22, 88, 42, 'ok', 8) +
      '<text class="fg-t fg-c" x="178" y="47" style="fill:var(--sage-ink)">réplica</text>' +
      arrow(222, 43, 264, 43, 'ok', 'ok', 5) +
      box(266, 22, 76, 42, 'ok', 8) +
      check(282, 43, 4.5, 'ok') +
      '<text class="fg-t" x="296" y="47" style="fill:var(--sage-ink)">sirve</text>' +

      // Bottom track: without replica
      '<rect class="fg-bg" x="8" y="86" width="344" height="66" rx="10"/>' +
      box(18, 98, 72, 42, 'bad', 8) +
      vmLines(18, 98) +
      cross(78, 108, 4.2, 'bad') +
      '<text class="fg-m fg-c" x="50" y="131" style="fill:var(--danger)">fault</text>' +
      arrow(90, 119, 200, 119, 'bad dash', 'bad', 5) +
      '<text class="fg-s fg-c" x="145" y="111" style="fill:var(--danger)">sin réplica</text>' +
      box(202, 97, 140, 44, 'bad', 8) +
      cross(219, 119, 4.8, 'bad') +
      '<text class="fg-t" x="234" y="115" style="fill:var(--danger)">failure</text>' +
      '<text class="fg-s" x="234" y="131" style="fill:var(--danger)">servicio caído</text>' +

      // Short footer sentence
      '<text class="fg-s fg-c" x="180" y="174">redundancia: el fault no llega al usuario</text>'
    );
  };

  // 4. Escalar hacia arriba o hacia afuera
  F['ch1-scale'] = function (el) {
    function rackDots(x, y, rows) {
      var s = '';
      for (var i = 0; i < rows; i++) {
        var ry = y + 8 + i * 11;
        s += '<circle class="fg-dot dim" cx="' + (x + 8) + '" cy="' + ry + '" r="1.8"/>' +
          '<line class="fg-ln thin" x1="' + (x + 14) + '" y1="' + ry + '" x2="' + (x + 24) + '" y2="' + ry + '"/>';
      }
      return s;
    }

    el.innerHTML = svg('Escalado vertical en una máquina frente a escalado horizontal',
      // Left: vertical
      '<rect class="fg-bg" x="8" y="8" width="144" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="80" y="28">vertical</text>' +
      box(18, 70, 32, 28, '', 6) +
      rackDots(18, 70, 2) +
      arrow(52, 84, 74, 84, 'hot', 'hot', 5) +
      box(76, 46, 66, 70, 'hot', 8) +
      '<circle class="fg-dot" cx="88" cy="60" r="2.2"/><line class="fg-ln hot thin" x1="96" y1="60" x2="130" y2="60"/>' +
      '<circle class="fg-dot" cx="88" cy="74" r="2.2"/><line class="fg-ln hot thin" x1="96" y1="74" x2="130" y2="74"/>' +
      '<circle class="fg-dot" cx="88" cy="88" r="2.2"/><line class="fg-ln hot thin" x1="96" y1="88" x2="130" y2="88"/>' +
      '<circle class="fg-dot" cx="88" cy="102" r="2.2"/><line class="fg-ln hot thin" x1="96" y1="102" x2="130" y2="102"/>' +
      '<text class="fg-s fg-c" x="109" y="132">1 servidor</text>' +
      '<text class="fg-m fg-c" x="80" y="166">simple, caro</text>' +

      // Right: horizontal
      '<rect class="fg-bg" x="160" y="8" width="192" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="256" y="28">horizontal</text>' +
      box(172, 68, 32, 28, '', 6) +
      rackDots(172, 68, 2) +
      arrow(206, 82, 250, 51, 'ok', 'ok', 4.8) +
      arrow(206, 82, 250, 82, 'ok', 'ok', 4.8) +
      arrow(206, 82, 250, 113, 'ok', 'ok', 4.8) +
      box(252, 40, 74, 22, 'ok', 6) +
      '<circle class="fg-dot ok" cx="262" cy="51" r="2.2"/><line class="fg-ln ok thin" x1="270" y1="51" x2="316" y2="51"/>' +
      box(252, 71, 74, 22, 'ok', 6) +
      '<circle class="fg-dot ok" cx="262" cy="82" r="2.2"/><line class="fg-ln ok thin" x1="270" y1="82" x2="316" y2="82"/>' +
      box(252, 102, 74, 22, 'ok', 6) +
      '<circle class="fg-dot ok" cx="262" cy="113" r="2.2"/><line class="fg-ln ok thin" x1="270" y1="113" x2="316" y2="113"/>' +
      '<text class="fg-s fg-c" x="256" y="140">elástico · aparecen:</text>' +
      // 3 chips
      box(167, 150, 52, 22, 'hot', 11) +
      '<text class="fg-s fg-c" x="193" y="164" style="fill:var(--accent-ink)">réplica</text>' +
      box(224, 150, 60, 22, 'hot', 11) +
      '<text class="fg-s fg-c" x="254" y="164" style="fill:var(--accent-ink)">partición</text>' +
      box(289, 150, 58, 22, 'hot', 11) +
      '<text class="fg-s fg-c" x="318" y="164" style="fill:var(--accent-ink)">consenso</text>'
    );
  };

  /* =========================================================================
   * CAPÍTULO 2
   * ========================================================================= */

  // 5. Un currículum de LinkedIn: 4 tablas o 1 documento
  F['ch2-linkedin'] = function (el) {
    function miniTable(x, y, w, h, title) {
      return box(x, y, w, h, '', 6) +
        '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (w - 2) + '" height="16" rx="5" fill="var(--surface-2)"/>' +
        '<line class="fg-ln thin" x1="' + x + '" y1="' + (y + 17) + '" x2="' + (x + w) + '" y2="' + (y + 17) + '"/>' +
        '<line class="fg-ln thin" x1="' + (x + 7) + '" y1="' + (y + 25) + '" x2="' + (x + w - 9) + '" y2="' + (y + 25) + '"/>' +
        '<line class="fg-ln thin" x1="' + (x + 7) + '" y1="' + (y + 33) + '" x2="' + (x + w - 16) + '" y2="' + (y + 33) + '"/>' +
        '<text class="fg-m fg-c" x="' + (x + w / 2) + '" y="' + (y + 13) + '">' + title + '</text>';
    }

    el.innerHTML = svg('Currículum de LinkedIn en tablas con JOIN o documento JSON',
      // Left: relational tables
      '<rect class="fg-bg" x="8" y="8" width="168" height="174" rx="10"/>' +
      miniTable(16, 20, 62, 42, 'users') +
      miniTable(98, 26, 70, 42, 'positions') +
      miniTable(98, 86, 70, 42, 'education') +
      arrow(78, 38, 96, 44, 'hot', 'hot', 4.6) +
      curveArrow(54, 62, 62, 100, 96, 106, 'hot', 'hot', 4.6) +
      '<text class="fg-k fg-c" x="48" y="99">JOIN</text>' +
      box(48, 146, 88, 24, 'hot', 12) +
      '<text class="fg-k fg-c" x="92" y="162">3 JOINs</text>' +

      // Right: 1 JSON document
      '<rect class="fg-bg" x="184" y="8" width="168" height="174" rx="10"/>' +
      box(196, 20, 144, 114, 'ok', 9) +
      // Decorative brace on left inside doc
      '<path class="fg-ln ok" d="M207,32 C203,32 203,36 203,44 L203,68 C203,74 199,76 199,76 C199,76 203,78 203,84 L203,110 C203,118 203,122 207,122"/>' +
      '<text class="fg-m" x="213" y="48" style="fill:var(--sage-ink)">{ perfil: "Ana",</text>' +
      '<text class="fg-m" x="213" y="76">  puestos: […],</text>' +
      '<text class="fg-m" x="213" y="104">  estudios: […] }</text>' +
      box(214, 146, 108, 24, 'ok', 12) +
      '<text class="fg-k fg-c" x="268" y="162" style="fill:var(--sage-ink)">1 lectura</text>'
    );
  };

  // 6. IMS y CODASYL: NoSQL es una repetición
  F['ch2-history'] = function (el) {
    // Tree nodes (Panel 1)
    var tree =
      '<line class="fg-ln" x1="62" y1="58" x2="38" y2="76"/>' +
      '<line class="fg-ln" x1="62" y1="58" x2="86" y2="76"/>' +
      '<line class="fg-ln" x1="38" y1="88" x2="24" y2="108"/>' +
      '<line class="fg-ln" x1="38" y1="88" x2="50" y2="108"/>' +
      '<line class="fg-ln" x1="86" y1="88" x2="74" y2="108"/>' +
      '<line class="fg-ln" x1="86" y1="88" x2="100" y2="108"/>' +
      box(48, 44, 28, 14, 'hot', 4) +
      box(25, 75, 26, 13, '', 4) +
      box(73, 75, 26, 13, '', 4) +
      box(16, 108, 16, 12, 'dim', 3) +
      box(42, 108, 16, 12, 'dim', 3) +
      box(66, 108, 16, 12, 'dim', 3) +
      box(92, 108, 16, 12, 'dim', 3);

    // Network nodes with crossed pointers (Panel 2)
    var pts = [[180, 50], [146, 76], [214, 76], [156, 114], [204, 114]];
    var netEdges =
      arrow(180, 58, 152, 71, '', '', 4) +
      arrow(180, 58, 208, 71, '', '', 4) +
      arrow(153, 81, 198, 110, 'hot', 'hot', 4) +
      arrow(207, 81, 162, 110, 'hot', 'hot', 4) +
      arrow(164, 114, 196, 114, '', '', 4) +
      arrow(149, 84, 155, 106, '', '', 4);
    var netNodes = '';
    for (var i = 0; i < pts.length; i++) {
      var fill = i === 0 ? 'var(--sage-soft)' : 'var(--surface)';
      var stroke = i === 0 ? 'var(--sage)' : 'var(--line-2)';
      netNodes += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.3"/>';
    }

    // Relational table (Panel 3)
    var table =
      box(256, 46, 84, 74, '', 6) +
      '<rect x="257" y="47" width="82" height="16" rx="5" fill="var(--sage-soft)"/>' +
      '<line class="fg-ln" x1="256" y1="63" x2="340" y2="63"/>' +
      '<line class="fg-ln thin" x1="256" y1="82" x2="340" y2="82"/>' +
      '<line class="fg-ln thin" x1="256" y1="101" x2="340" y2="101"/>' +
      '<line class="fg-ln thin" x1="284" y1="46" x2="284" y2="120"/>' +
      '<line class="fg-ln thin" x1="312" y1="46" x2="312" y2="120"/>';

    el.innerHTML = svg('Siluetas de modelos jerárquico IMS, red CODASYL y relacional',
      '<rect class="fg-bg" x="8" y="10" width="108" height="128" rx="10"/>' +
      '<text class="fg-t fg-c" x="62" y="29">IMS · 1968</text>' +
      tree +

      '<rect class="fg-bg" x="126" y="10" width="108" height="128" rx="10"/>' +
      '<text class="fg-t fg-c" x="180" y="29">CODASYL · red</text>' +
      netEdges + netNodes +

      '<rect class="fg-bg" x="244" y="10" width="108" height="128" rx="10"/>' +
      '<text class="fg-t fg-c" x="298" y="29">relacional</text>' +
      table +

      // Bottom equivalence pills
      '<line class="fg-ln dash hot" x1="62" y1="138" x2="62" y2="152"/>' +
      box(8, 152, 164, 26, 'hot', 13) +
      '<text class="fg-m fg-c" x="90" y="169" style="fill:var(--accent-ink)">documento ≈ árbol</text>' +

      '<line class="fg-ln dash ok" x1="180" y1="138" x2="236" y2="152"/>' +
      box(188, 152, 164, 26, 'ok', 13) +
      '<text class="fg-m fg-c" x="270" y="169" style="fill:var(--sage-ink)">grafo ≈ red</text>'
    );
  };

  // 7. Declarativo vs. imperativo: pintar filas alternas
  F['ch2-css'] = function (el) {
    function stripedTable(x, y, w, evenFill, borderCls) {
      var h = 48;
      var s = box(x, y, w, h, borderCls, 6);
      for (var r = 0; r < 4; r++) {
        var ry = y + r * 12;
        if (r % 2 === 1) {
          var isLast = r === 3;
          s += '<rect x="' + (x + 1.5) + '" y="' + (ry + 0.5) + '" width="' + (w - 3) + '" height="' + (isLast ? 10.5 : 11) + '" rx="' + (isLast ? 4 : 0) + '" fill="' + evenFill + '"/>';
        }
        if (r > 0) {
          s += '<line class="fg-ln thin" x1="' + (x + 1) + '" y1="' + ry + '" x2="' + (x + w - 1) + '" y2="' + ry + '"/>';
        }
        s += '<line class="fg-ln thin" x1="' + (x + 10) + '" y1="' + (ry + 6) + '" x2="' + (x + w - 28) + '" y2="' + (ry + 6) + '"/>';
      }
      return s;
    }

    el.innerHTML = svg('Código declarativo CSS frente a bucle imperativo en filas',
      // Top badge
      box(98, 8, 164, 22, 'ok', 11) +
      '<text class="fg-k fg-c" x="180" y="23" style="fill:var(--sage-ink)">el motor decide cómo</text>' +

      // Left: Declarative
      '<rect class="fg-bg" x="8" y="38" width="168" height="144" rx="10"/>' +
      '<text class="fg-t fg-c" x="92" y="55">Declarativo (CSS)</text>' +
      box(16, 63, 152, 48, 'ok', 7) +
      '<text class="fg-m" x="24" y="81" style="fill:var(--sage-ink)">li:nth-child(even) {</text>' +
      '<text class="fg-m" x="24" y="99">  background: … }</text>' +
      stripedTable(24, 122, 136, 'var(--sage-soft)', 'ok') +

      // Right: Imperative
      '<rect class="fg-bg" x="184" y="38" width="168" height="144" rx="10"/>' +
      '<text class="fg-t fg-c" x="268" y="55">Imperativo (JS)</text>' +
      box(192, 63, 152, 48, '', 7) +
      '<text class="fg-m" x="200" y="78">for (fila of filas) {</text>' +
      '<text class="fg-m" x="200" y="92">  if (par) pintar();</text>' +
      '<text class="fg-m" x="200" y="106">}</text>' +
      stripedTable(200, 122, 136, 'var(--surface-2)', '')
    );
  };

  // 8. Propiedades sobre conexiones: el modelo de grafo
  F['ch2-graph'] = function (el) {
    el.innerHTML = svg('Grafo con Ana, Maracaibo, Venezuela y consulta Cypher',
      '<rect class="fg-bg" x="8" y="8" width="344" height="140" rx="10"/>' +

      // Edges first
      curveArrow(70, 58, 96, 32, 134, 36, 'hot', 'hot', 5) +
      arrow(222, 36, 256, 36, '', '', 5) +
      curveArrow(78, 78, 192, 98, 286, 54, 'ok', 'ok', 5) +
      // Variable depth chain
      arrow(66, 90, 114, 116, 'dash', '', 4.5) +
      arrow(132, 118, 162, 118, 'dash', '', 4.5) +
      arrow(180, 118, 200, 118, 'dash', '', 4.5) +

      // Main nodes
      box(18, 56, 60, 34, 'hot', 17) +
      '<text class="fg-t fg-c" x="48" y="77" style="fill:var(--accent-ink)">Ana</text>' +

      box(136, 21, 86, 30, '', 15) +
      '<text class="fg-t fg-c" x="179" y="40">Maracaibo</text>' +

      box(258, 21, 84, 30, 'ok', 15) +
      '<text class="fg-t fg-c" x="300" y="40" style="fill:var(--sage-ink)">Venezuela</text>' +

      // Edge labels (clear of curved edges)
      '<text class="fg-k fg-c" x="92" y="29">BORN_IN</text>' +
      '<text class="fg-k fg-c" x="184" y="67" style="fill:var(--sage-ink)">LIVES_IN</text>' +

      // 2 intermediate dim nodes + variable depth target
      '<circle cx="123" cy="118" r="8" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.2" stroke-dasharray="3 2"/>' +
      '<circle cx="171" cy="118" r="8" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.2" stroke-dasharray="3 2"/>' +
      box(202, 104, 140, 28, 'ghost', 14) +
      '<text class="fg-s fg-c" x="272" y="122">?: profundidad variable</text>' +

      // Bottom Cypher mono blue
      '<rect x="48" y="156" width="264" height="25" rx="12" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.1"/>' +
      '<text class="fg-m fg-c" x="180" y="172" style="fill:var(--blue)">(ana)-[:BORN_IN]-&gt;(lugar)</text>'
    );
  };

  /* =========================================================================
   * CAPÍTULO 3
   * ========================================================================= */

  // 9. Bitcask: un hash en RAM y un log en disco
  F['ch3-bitcask'] = function (el) {
    el.innerHTML = svg('Bitcask: tabla hash en RAM hacia log en disco',
      // Left: RAM table
      box(10, 14, 128, 134, '', 10) +
      '<rect x="11" y="15" width="126" height="26" rx="9" fill="var(--surface-2)"/>' +
      '<line class="fg-ln thin" x1="10" y1="41" x2="138" y2="41"/>' +
      '<text class="fg-t fg-c" x="74" y="32">RAM · hash</text>' +
      // 3 rows
      box(18, 49, 112, 26, 'hot', 6) +
      '<text class="fg-m fg-c" x="74" y="66" style="fill:var(--accent-ink)">k1 → 0x88</text>' +
      box(18, 81, 112, 26, 'dim', 6) +
      '<text class="fg-m fg-c" x="74" y="98">k2 → 0x9c</text>' +
      box(18, 113, 112, 26, 'ok', 6) +
      '<text class="fg-m fg-c" x="74" y="130" style="fill:var(--sage-ink)">k3 → 0xE0</text>' +

      // Right: Disk segmented log (append-only, en orden de offset)
      '<rect class="fg-bg" x="186" y="14" width="164" height="134" rx="10"/>' +
      '<text class="fg-t fg-c" x="268" y="32">Disco · log</text>' +
      box(198, 42, 140, 21, 'dim', 5) +
      '<text class="fg-num" x="206" y="56">0x40  k1: viejo</text>' +
      box(198, 67, 140, 21, 'hot', 5) +
      '<text class="fg-m" x="206" y="81" style="fill:var(--accent-ink)">0x88  k1: {…}</text>' +
      box(198, 92, 140, 21, 'dim', 5) +
      '<text class="fg-m" x="206" y="106">0x9c  k2: {…}</text>' +
      box(198, 117, 140, 21, 'ok', 5) +
      '<text class="fg-m" x="206" y="131" style="fill:var(--sage-ink)">0xE0  k3: {…}</text>' +

      // Jump arrows from RAM to log blocks
      curveArrow(138, 62, 168, 68, 196, 77, 'hot', 'hot', 5) +
      arrow(138, 94, 196, 100, 'dash thin', '', 4.5) +
      curveArrow(138, 126, 168, 127, 196, 128, 'ok', 'ok', 5) +

      // Footer
      '<text class="fg-s fg-c" x="180" y="172">leer = 1 salto; caben las claves en RAM</text>'
    );
  };

  // 10. Tres familias de motores, tres formas de escribir
  F['ch3-engines'] = function (el) {
    el.innerHTML = svg('Tres familias de motores: Hash log, LSM y B-tree',
      // Col 1: Hash log
      '<rect class="fg-bg" x="8" y="8" width="108" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="62" y="27">Hash log</text>' +
      box(16, 48, 34, 54, '', 5) +
      '<line class="fg-ln thin" x1="21" y1="60" x2="45" y2="60"/>' +
      '<line class="fg-ln thin" x1="21" y1="74" x2="45" y2="74"/>' +
      '<line class="fg-ln thin" x1="21" y1="88" x2="45" y2="88"/>' +
      arrow(51, 60, 68, 52, 'hot', 'hot', 4) +
      arrow(51, 88, 68, 100, 'ok', 'ok', 4) +
      box(70, 42, 38, 70, '', 5) +
      '<rect x="73" y="45" width="32" height="12" rx="3" fill="var(--accent-soft)"/>' +
      '<line class="fg-ln thin" x1="70" y1="60" x2="108" y2="60"/>' +
      '<line class="fg-ln thin" x1="70" y1="77" x2="108" y2="77"/>' +
      '<rect x="73" y="97" width="32" height="12" rx="3" fill="var(--sage-soft)"/>' +
      '<line class="fg-ln thin" x1="70" y1="94" x2="108" y2="94"/>' +
      '<text class="fg-s fg-c" x="62" y="152">Bitcask, Riak</text>' +

      // Col 2: LSM
      '<rect class="fg-bg" x="126" y="8" width="108" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="180" y="27">LSM</text>' +
      box(148, 38, 64, 16, 'hot', 5) +
      arrow(180, 54, 180, 72, 'hot', 'hot', 4.5) +
      '<text class="fg-k" x="187" y="67">flush</text>' +
      box(146, 74, 68, 13, 'ok', 4) +
      box(140, 91, 80, 13, '', 4) +
      box(134, 108, 92, 13, 'dim', 4) +
      '<text class="fg-s fg-c" x="180" y="149">LevelDB, RocksDB</text>' +
      '<text class="fg-s fg-c" x="180" y="164">Cassandra, HBase</text>' +

      // Col 3: B-tree
      '<rect class="fg-bg" x="244" y="8" width="108" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="298" y="27">B-tree</text>' +
      box(274, 38, 48, 16, '', 4) +
      '<line class="fg-ln thin" x1="290" y1="38" x2="290" y2="54"/>' +
      '<line class="fg-ln thin" x1="306" y1="38" x2="306" y2="54"/>' +
      '<line class="fg-ln" x1="286" y1="54" x2="270" y2="72"/>' +
      '<line class="fg-ln hot" x1="310" y1="54" x2="322" y2="72"/>' +
      box(252, 72, 36, 15, '', 4) +
      box(298, 72, 46, 15, 'warn', 4) +
      '<line class="fg-ln dash hot" x1="321" y1="72" x2="321" y2="87"/>' +
      arrow(312, 87, 304, 102, 'hot', 'hot', 4) +
      arrow(330, 87, 336, 102, 'hot', 'hot', 4) +
      box(291, 104, 24, 14, 'hot', 4) +
      box(323, 104, 24, 14, 'hot', 4) +
      '<text class="fg-k fg-c" x="268" y="114">split</text>' +
      '<text class="fg-s fg-c" x="298" y="149">Postgres, MySQL</text>' +
      '<text class="fg-s fg-c" x="298" y="164">SQLite</text>'
    );
  };

  // 11. El almacén en estrella de un supermercado
  F['ch3-star'] = function (el) {
    el.innerHTML = svg('Esquema en estrella: fact_sales y cinco tablas de dimensiones',
      // 5 rays from perimeter of fact_sales
      '<line class="fg-ln hot" x1="180" y1="38" x2="180" y2="70"/>' +
      '<line class="fg-ln hot" x1="96" y1="78" x2="126" y2="88"/>' +
      '<line class="fg-ln hot" x1="254" y1="78" x2="234" y2="88"/>' +
      '<line class="fg-ln hot" x1="102" y1="152" x2="148" y2="124"/>' +
      '<line class="fg-ln hot" x1="258" y1="152" x2="212" y2="124"/>' +

      // Center fact_sales
      box(126, 70, 108, 54, 'hot', 10) +
      '<line class="fg-ln hot thin" x1="126" y1="90" x2="234" y2="90"/>' +
      '<line class="fg-ln hot thin" x1="138" y1="101" x2="222" y2="101"/>' +
      '<text class="fg-t fg-c" x="180" y="84" style="fill:var(--accent-ink)">fact_sales</text>' +
      '<text class="fg-s fg-c" x="180" y="116" style="fill:var(--accent-ink)">1 fila / compra</text>' +

      // 5 dimension boxes
      box(134, 12, 92, 26, 'dim', 7) +
      '<text class="fg-m fg-c" x="180" y="29">dim_date</text>' +

      box(10, 64, 86, 26, 'dim', 7) +
      '<text class="fg-m fg-c" x="53" y="81">dim_store</text>' +

      box(254, 64, 96, 26, 'dim', 7) +
      '<text class="fg-m fg-c" x="302" y="81">dim_product</text>' +

      box(18, 152, 114, 26, 'dim', 7) +
      '<text class="fg-m fg-c" x="75" y="169">dim_promotion</text>' +

      box(232, 152, 110, 26, 'dim', 7) +
      '<text class="fg-m fg-c" x="287" y="169">dim_customer</text>' +

      // Small junction dots on fact_sales perimeter
      '<circle class="fg-dot" cx="180" cy="70" r="2.6"/>' +
      '<circle class="fg-dot" cx="126" cy="88" r="2.6"/>' +
      '<circle class="fg-dot" cx="234" cy="88" r="2.6"/>' +
      '<circle class="fg-dot" cx="148" cy="124" r="2.6"/>' +
      '<circle class="fg-dot" cx="212" cy="124" r="2.6"/>'
    );
  };

  // 12. Leer 2 columnas en vez de 100
  F['ch3-column'] = function (el) {
    var rowGrid = '';
    for (var r = 0; r < 4; r++) {
      var ry = 76 + r * 17;
      // Faint full-row scan strip
      rowGrid += '<rect x="16" y="' + (ry - 1) + '" width="150" height="14" rx="3" fill="var(--surface)" stroke="var(--line)" stroke-width="0.9"/>';
      for (var c = 0; c < 5; c++) {
        var cx = 19 + c * 29;
        var fill = c === 0 ? 'var(--accent-soft)' : (c === 3 ? 'var(--sage-soft)' : 'var(--surface-2)');
        var st = c === 0 ? 'var(--accent)' : (c === 3 ? 'var(--sage)' : 'var(--line)');
        rowGrid += '<rect x="' + cx + '" y="' + (ry + 1) + '" width="25" height="10" rx="2" fill="' + fill + '" stroke="' + st + '" stroke-width="0.9"/>';
      }
    }

    var colStrips = '';
    var compWidths = [16, 12, 18, 14, 11];
    for (var k = 0; k < 5; k++) {
      var sx = 198 + k * 29;
      var cls = k === 0 ? 'hot' : (k === 3 ? 'ok' : 'dim');
      colStrips += box(sx, 75, 23, 62, cls, 4);
      for (var seg = 1; seg < 4; seg++) {
        colStrips += '<line class="fg-ln thin" x1="' + sx + '" y1="' + (75 + seg * 15.5) + '" x2="' + (sx + 23) + '" y2="' + (75 + seg * 15.5) + '"/>';
      }
      var barCls = k === 0 ? 'fg-bar' : (k === 3 ? 'fg-bar ok' : 'fg-bar dim');
      colStrips += '<rect class="' + barCls + '" x="' + (sx + Math.round((23 - compWidths[k]) / 2)) + '" y="143" width="' + compWidths[k] + '" height="5" rx="2"/>';
    }

    el.innerHTML = svg('Lectura orientada a filas frente a almacenamiento columnar comprimido',
      // Top SQL ribbon
      box(66, 6, 228, 22, 'plain', 11) +
      '<text class="fg-k fg-c" x="180" y="21">SELECT year, SUM(qty)</text>' +

      // Left: row-oriented
      '<rect class="fg-bg" x="8" y="34" width="166" height="148" rx="10"/>' +
      '<text class="fg-t fg-c" x="91" y="52">por filas</text>' +
      rowGrid +
      '<text class="fg-s fg-c" x="91" y="169">lee todas las columnas</text>' +

      // Right: column-oriented
      '<rect class="fg-bg" x="186" y="34" width="166" height="148" rx="10"/>' +
      '<text class="fg-t fg-c" x="269" y="52">por columnas</text>' +
      '<text class="fg-k fg-c" x="209" y="69">year</text>' +
      '<text class="fg-k fg-c" x="296" y="69" style="fill:var(--sage-ink)">qty</text>' +
      colStrips +
      '<text class="fg-s fg-c" x="269" y="169">lee 2 · compresión</text>'
    );
  };

  /* =========================================================================
   * CAPÍTULO 4
   * ========================================================================= */

  // 13. Protobuf: al cable viaja el tag, no el nombre
  F['ch4-tags'] = function (el) {
    el.innerHTML = svg('Protobuf codifica el tag numérico y omite el nombre',
      // Wire bytes backdrop drawn BEFORE arrows so arrowhead stays visible
      '<rect class="fg-bg" x="14" y="98" width="332" height="42" rx="10"/>' +

      // Top schema line
      box(46, 10, 268, 32, '', 8) +
      box(58, 16, 26, 20, 'hot', 5) +
      '<text class="fg-m fg-c" x="71" y="30" style="fill:var(--accent-ink)">1:</text>' +
      '<text class="fg-m" x="94" y="30" style="fill:var(--muted)">string</text>' +
      box(144, 16, 86, 20, 'dim', 5) +
      '<text class="fg-m fg-c" x="187" y="30">user_name</text>' +

      // Wire bytes chips
      box(24, 106, 68, 26, 'hot', 6) +
      '<text class="fg-m fg-c" x="58" y="123" style="fill:var(--accent-ink)">tag 1</text>' +
      box(100, 106, 68, 26, '', 6) +
      '<text class="fg-m fg-c" x="134" y="123">len 6</text>' +
      box(176, 106, 48, 26, 'dim', 6) +
      '<text class="fg-m fg-c" x="200" y="123">A</text>' +
      box(232, 106, 48, 26, 'dim', 6) +
      '<text class="fg-m fg-c" x="256" y="123">n</text>' +
      box(288, 106, 48, 26, 'ghost', 6) +
      '<text class="fg-m fg-c" x="312" y="123">…</text>' +

      // Tag arrow down (drawn on top so arrowhead is crisp)
      curveArrow(71, 42, 62, 72, 58, 104, 'ok', 'ok', 5) +

      // Name arrow crossed out (stops above wire strip)
      arrow(187, 42, 187, 90, 'bad dash', 'bad', 4.8) +
      cross(187, 66, 6, 'bad') +
      '<text class="fg-s" x="202" y="70" style="fill:var(--danger)">el nombre no viaja</text>' +

      // Bottom ok badge
      box(94, 152, 172, 26, 'ok', 13) +
      '<text class="fg-k fg-c" x="180" y="169" style="fill:var(--sage-ink)">tag 1 = el contrato</text>'
    );
  };

  // 14. Avro: dos esquemas, el del escritor y el del lector
  F['ch4-avro'] = function (el) {
    function recBar(y) {
      return box(20, y, 120, 18, 'dim', 5) +
        '<line class="fg-ln thin" x1="28" y1="' + (y + 9) + '" x2="72" y2="' + (y + 9) + '"/>' +
        '<line class="fg-ln thin" x1="82" y1="' + (y + 9) + '" x2="128" y2="' + (y + 9) + '"/>';
    }

    el.innerHTML = svg('Avro reconcilia esquema del escritor con esquema del lector',
      // Left: Avro file
      box(12, 12, 136, 132, '', 9) +
      box(20, 20, 120, 26, 'hot', 6) +
      '<text class="fg-m fg-c" x="80" y="37" style="fill:var(--accent-ink)">writer schema</text>' +
      recBar(54) +
      recBar(78) +
      recBar(102) +
      '<text class="fg-s fg-c" x="80" y="135">3 registros</text>' +

      // Arrow from file to reader schema
      arrow(150, 74, 198, 74, 'ok', 'ok', 5.2) +

      // Right: Reader schema
      box(200, 12, 148, 132, '', 9) +
      box(208, 20, 132, 26, 'ok', 6) +
      '<text class="fg-m fg-c" x="274" y="37" style="fill:var(--sage-ink)">reader schema</text>' +
      box(208, 52, 132, 20, 'dim', 5) +
      '<text class="fg-m fg-c" x="274" y="66">nombre, edad</text>' +
      box(208, 78, 132, 22, 'hot', 5) +
      '<text class="fg-m fg-c" x="274" y="93" style="fill:var(--accent-ink)">+ idioma</text>' +
      arrow(274, 100, 274, 114, 'hot', 'hot', 4.4) +
      box(218, 116, 112, 22, 'warn', 11) +
      '<text class="fg-m fg-c" x="274" y="131" style="fill:var(--warn)">default: "es"</text>' +

      // Bottom ok badge
      box(90, 154, 180, 26, 'ok', 13) +
      '<text class="fg-k fg-c" x="180" y="171" style="fill:var(--sage-ink)">se reconcilian al leer</text>'
    );
  };

  // 15. Rolling upgrade: dos versiones en la misma base
  F['ch4-deploy'] = function (el) {
    el.innerHTML = svg('Rolling upgrade con servicio v1 y v2 compartiendo base',
      // Background dashed band
      box(10, 8, 340, 174, 'ghost', 12) +
      '<text class="fg-num fg-c" x="180" y="23">despliegue en curso</text>' +

      // Services on top
      box(24, 32, 96, 30, 'dim', 8) +
      '<text class="fg-t fg-c" x="72" y="51">servicio v1</text>' +
      box(240, 32, 96, 30, 'hot', 8) +
      '<text class="fg-t fg-c" x="288" y="51" style="fill:var(--accent-ink)">servicio v2</text>' +

      // Center DB drawn BEFORE crossing arrows; rows on top, label at bottom
      box(86, 118, 188, 56, '', 9) +
      box(96, 127, 78, 25, 'dim', 6) +
      '<text class="fg-m fg-c" x="135" y="143">fila v1</text>' +
      box(186, 127, 78, 25, 'hot', 6) +
      '<text class="fg-m fg-c" x="225" y="143" style="fill:var(--accent-ink)">fila v2</text>' +
      '<text class="fg-s fg-c" x="180" y="167">base de datos</text>' +

      // Crossing arrows drawn ON TOP landing directly on fila v2 and fila v1
      arrow(92, 62, 214, 126, 'ok', 'ok', 5) +
      arrow(268, 62, 146, 126, 'ok', 'ok', 5) +

      // Left & right compatibility badges (clear of crossing arrows)
      box(18, 80, 88, 22, 'ok', 11) +
      '<text class="fg-k fg-c" x="62" y="95" style="fill:var(--sage-ink)">adelante →</text>' +
      '<line class="fg-ln ok dash thin" x1="106" y1="91" x2="144" y2="91"/>' +

      box(254, 80, 88, 22, 'ok', 11) +
      '<text class="fg-k fg-c" x="298" y="95" style="fill:var(--sage-ink)">← atrás</text>' +
      '<line class="fg-ln ok dash thin" x1="216" y1="91" x2="254" y2="91"/>'
    );
  };

  // 16. Tres caminos: base, RPC y cola
  F['ch4-flows'] = function (el) {
    el.innerHTML = svg('Tres flujos entre v1 y v2: base, RPC, cola',
      // Lane 1: DB
      '<rect class="fg-bg" x="8" y="10" width="344" height="50" rx="9"/>' +
      '<text class="fg-t" x="18" y="39">1 · guardar y leer</text>' +
      box(156, 22, 34, 24, 'dim', 6) +
      '<text class="fg-m fg-c" x="173" y="38">v1</text>' +
      arrow(190, 34, 214, 34, '', '', 4.6) +
      box(216, 20, 50, 28, '', 6) +
      '<text class="fg-s fg-c" x="241" y="38">base</text>' +
      arrow(266, 34, 290, 34, 'hot', 'hot', 4.6) +
      box(292, 22, 34, 24, 'hot', 6) +
      '<text class="fg-m fg-c" x="309" y="38" style="fill:var(--accent-ink)">v2</text>' +

      // Lane 2: RPC
      '<rect class="fg-bg" x="8" y="70" width="344" height="50" rx="9"/>' +
      '<text class="fg-t" x="18" y="99">2 · RPC</text>' +
      box(156, 82, 54, 26, 'dim', 6) +
      '<text class="fg-m fg-c" x="183" y="99">A · v1</text>' +
      arrow(212, 90, 270, 90, 'ok', 'ok', 4.6) +
      arrow(270, 100, 212, 100, '', '', 4.6) +
      box(272, 82, 54, 26, 'hot', 6) +
      '<text class="fg-m fg-c" x="299" y="99" style="fill:var(--accent-ink)">B · v2</text>' +

      // Lane 3: Queue / broker
      '<rect class="fg-bg" x="8" y="130" width="344" height="50" rx="9"/>' +
      '<text class="fg-t" x="18" y="159">3 · Cola (topic)</text>' +
      box(156, 142, 52, 26, 'dim', 6) +
      '<text class="fg-m fg-c" x="182" y="159">prod v1</text>' +
      arrow(208, 155, 224, 155, '', '', 4.4) +
      // Topic segmented queue graphic
      box(226, 143, 46, 24, 'ok', 5) +
      '<line class="fg-ln ok thin" x1="241" y1="143" x2="241" y2="167"/>' +
      '<line class="fg-ln ok thin" x1="256" y1="143" x2="256" y2="167"/>' +
      arrow(272, 155, 288, 155, 'hot', 'hot', 4.4) +
      box(290, 142, 54, 26, 'hot', 6) +
      '<text class="fg-m fg-c" x="317" y="159" style="fill:var(--accent-ink)">cons v2</text>'
    );
  };

  /* =========================================================================
   * CAPÍTULO 5
   * ========================================================================= */

  // 17. Leer tu propia escritura desde una réplica atrasada
  F['ch5-ownwrites'] = function (el) {
    // Small envelope icon next to "comentario"
    var env = '<rect x="214" y="40" width="13" height="9" rx="1.5" fill="var(--surface)" stroke="var(--sage)" stroke-width="1.1"/>' +
      '<path d="M214.5,40.5 L220.5,45.2 L226.5,40.5" fill="none" stroke="var(--sage)" stroke-width="1"/>';

    el.innerHTML = svg('Escritura en líder y lectura en réplica atrasada',
      // Client box
      box(12, 52, 50, 62, '', 10) +
      personIcon(37, 74, 'var(--ink-2)') +
      '<text class="fg-t fg-c" x="37" y="102">Tú</text>' +

      // Leader box
      box(200, 12, 148, 46, 'ok', 9) +
      '<text class="fg-t" x="214" y="30" style="fill:var(--sage-ink)">líder</text>' +
      env +
      '<text class="fg-m" x="233" y="48" style="fill:var(--sage-ink)">comentario</text>' +
      check(332, 34, 5, 'ok') +

      // Write arrow Tú -> líder
      curveArrow(62, 68, 126, 36, 198, 34, 'ok', 'ok', 5) +
      '<text class="fg-s fg-c" x="122" y="32" style="fill:var(--sage-ink)">1. escribir</text>' +

      // Replication lag arrow líder -> réplica A
      arrow(274, 58, 274, 76, 'dash', '', 4.6) +

      // Replica A box with orange lag bar
      box(200, 78, 148, 66, 'warn', 9) +
      '<text class="fg-t" x="214" y="96">réplica A</text>' +
      '<rect class="fg-bar soft" x="214" y="105" width="120" height="7" rx="3"/>' +
      '<rect class="fg-bar" x="214" y="105" width="54" height="7" rx="3"/>' +
      '<text class="fg-k" x="214" y="131">alcanzando LSN…</text>' +

      // Read arrow Tú -> réplica A + missing response
      arrow(62, 86, 198, 95, '', '', 4.8) +
      '<text class="fg-s fg-c" x="132" y="83">2. leer</text>' +
      arrow(198, 117, 62, 102, 'bad dash', 'bad', 4.8) +
      '<text class="fg-k fg-c" x="130" y="128" style="fill:var(--danger)">no está</text>' +

      // Bottom solution bar
      box(22, 155, 316, 25, 'ok', 12) +
      check(37, 167, 4.2, 'ok') +
      '<text class="fg-s fg-c" x="186" y="171" style="fill:var(--sage-ink)">leer del líder o esperar al LSN</text>'
    );
  };

  // 18. Dynamo: W + R > N
  F['ch5-quorum'] = function (el) {
    el.innerHTML = svg('Quórum Dynamo de tres nodos con solape en N2',
      '<rect class="fg-bg" x="8" y="8" width="344" height="174" rx="10"/>' +

      // Group labels and clean brackets
      '<text class="fg-k fg-c" x="108" y="26">W = 2 · escritura</text>' +
      '<path class="fg-ln hot" d="M48,44 L48,34 L172,34 L172,44"/>' +

      '<text class="fg-k fg-c" x="252" y="26" style="fill:var(--sage-ink)">R = 2 · lectura</text>' +
      '<path class="fg-ln ok" d="M188,44 L188,34 L312,34 L312,44"/>' +

      // Node N1 (orange ring W)
      '<circle cx="74" cy="84" r="27" fill="none" stroke="var(--accent)" stroke-width="2.4"/>' +
      '<circle cx="74" cy="84" r="20" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.2"/>' +
      '<text class="fg-t fg-c" x="74" y="88" style="fill:var(--accent-ink)">N1</text>' +

      // Node N2 (double ring: orange W + sage R)
      '<circle cx="180" cy="84" r="32" fill="none" stroke="var(--sage)" stroke-width="2.4"/>' +
      '<circle cx="180" cy="84" r="26" fill="none" stroke="var(--accent)" stroke-width="2.4"/>' +
      '<circle cx="180" cy="84" r="20" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="1.3"/>' +
      '<text class="fg-t fg-c" x="180" y="88">N2</text>' +

      // Node N3 (sage ring R)
      '<circle cx="286" cy="84" r="27" fill="none" stroke="var(--sage)" stroke-width="2.4"/>' +
      '<circle cx="286" cy="84" r="20" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.2"/>' +
      '<text class="fg-t fg-c" x="286" y="88" style="fill:var(--sage-ink)">N3</text>' +

      // Overlap callout under N2
      box(134, 123, 92, 20, 'ok', 10) +
      '<text class="fg-k fg-c" x="180" y="137" style="fill:var(--sage-ink)">solape W ∩ R</text>' +

      // Equation footer
      box(56, 152, 248, 23, '', 11) +
      '<text class="fg-m fg-c" x="180" y="167">W=2 · R=2 · N=3 → 4 &gt; 3</text>'
    );
  };

  // 19. El carrito de dos clientes: escrituras concurrentes
  F['ch5-cart'] = function (el) {
    el.innerHTML = svg('Escrituras concurrentes al carrito: fusión frente a LWW',
      // Left: concurrent siblings + merge
      '<rect class="fg-bg" x="8" y="8" width="224" height="174" rx="10"/>' +
      box(14, 16, 76, 24, '', 7) +
      '<text class="fg-m fg-c" x="52" y="32">Tú: + pan</text>' +
      box(130, 16, 94, 24, '', 7) +
      '<text class="fg-m fg-c" x="177" y="32">Ella: + leche</text>' +

      // Two distinct node dots along write arrows
      arrow(46, 40, 46, 68, 'hot', 'hot', 4.6) +
      '<circle cx="46" cy="52" r="4.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.3"/>' +
      arrow(188, 40, 188, 68, 'hot', 'hot', 4.6) +
      '<circle cx="188" cy="52" r="4.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.3"/>' +

      // Siblings with generous gap for "hermanas"
      box(18, 70, 56, 26, 'hot', 7) +
      '<text class="fg-m fg-c" x="46" y="87" style="fill:var(--accent-ink)">{pan}</text>' +
      '<text class="fg-s fg-c" x="115" y="87">hermanas</text>' +
      box(156, 70, 66, 26, 'hot', 7) +
      '<text class="fg-m fg-c" x="189" y="87" style="fill:var(--accent-ink)">{leche}</text>' +

      // Converge to merged cart
      curveArrow(46, 96, 60, 122, 96, 128, 'ok', 'ok', 4.8) +
      curveArrow(189, 96, 174, 122, 138, 128, 'ok', 'ok', 4.8) +
      box(44, 130, 146, 42, 'ok', 9) +
      '<text class="fg-t fg-c" x="117" y="149" style="fill:var(--sage-ink)">{pan, leche}</text>' +
      '<text class="fg-k fg-c" x="117" y="165" style="fill:var(--sage-ink)">fusión</text>' +

      // Right: LWW crossed out
      '<rect class="fg-bg" x="240" y="8" width="112" height="174" rx="10"/>' +
      box(263, 22, 66, 24, 'bad', 6) +
      '<text class="fg-m fg-c" x="296" y="38" style="fill:var(--danger)">LWW</text>' +
      '<line class="fg-ln bad" x1="259" y1="44" x2="333" y2="24"/>' +
      arrow(296, 48, 296, 76, 'bad dash', 'bad', 4.8) +
      box(251, 78, 90, 50, 'bad', 8) +
      '<text class="fg-m fg-c" x="296" y="99">{pan}</text>' +
      '<text class="fg-k fg-c" x="296" y="118" style="fill:var(--danger)">− leche</text>' +
      '<circle cx="296" cy="154" r="11" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.2"/>' +
      cross(296, 154, 4.2, 'bad')
    );
  };

  // 20. Multi-líder: dos datacenters escribiendo a la vez
  F['ch5-multileader'] = function (el) {
    el.innerHTML = svg('Replicación multi-líder en dos datacenters generando conflicto de horarios',
      // DC 1
      '<rect class="fg-bg" x="8" y="10" width="110" height="140" rx="10"/>' +
      '<text class="fg-t fg-c" x="63" y="28">DC 1</text>' +
      box(20, 38, 86, 30, 'hot', 7) +
      '<text class="fg-m fg-c" x="63" y="57" style="fill:var(--accent-ink)">líder</text>' +
      arrow(63, 68, 63, 98, '', '', 4.6) +
      box(20, 100, 86, 30, 'dim', 7) +
      '<text class="fg-s fg-c" x="63" y="119">réplica</text>' +

      // DC 2
      '<rect class="fg-bg" x="242" y="10" width="110" height="140" rx="10"/>' +
      '<text class="fg-t fg-c" x="297" y="28">DC 2</text>' +
      box(254, 38, 86, 30, 'hot', 7) +
      '<text class="fg-m fg-c" x="297" y="57" style="fill:var(--accent-ink)">líder</text>' +
      arrow(297, 68, 297, 98, '', '', 4.6) +
      box(254, 100, 86, 30, 'dim', 7) +
      '<text class="fg-s fg-c" x="297" y="119">réplica</text>' +

      // Bidirectional dashed replication arrows + traveling event dots
      arrow(108, 46, 252, 46, 'hot dash', 'hot', 4.8) +
      '<circle class="fg-dot" cx="154" cy="46" r="4"/>' +
      arrow(252, 60, 108, 60, 'hot dash', 'hot', 4.8) +
      '<circle class="fg-dot" cx="206" cy="60" r="4"/>' +

      // Conflicting edit cards in middle
      box(122, 82, 44, 28, 'warn', 6) +
      '<text class="fg-m fg-c" x="144" y="100" style="fill:var(--warn)">14:00</text>' +
      box(194, 82, 44, 28, 'warn', 6) +
      '<text class="fg-m fg-c" x="216" y="100" style="fill:var(--warn)">15:00</text>' +
      // Conflict symbol between cards
      '<circle cx="180" cy="96" r="8.5" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.2"/>' +
      '<path d="M181,90.5 L177.8,96 L181,96 L178.5,101.5" fill="none" stroke="var(--danger)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +

      // Question badge
      box(130, 122, 100, 24, 'bad', 12) +
      '<text class="fg-k fg-c" x="180" y="138" style="fill:var(--danger)">¿cuál gana?</text>' +

      // Footer
      '<text class="fg-s fg-c" x="180" y="173">dos escrituras en conflicto</text>'
    );
  };

  /* =========================================================================
   * CAPÍTULO 6
   * ========================================================================= */

  // 21. Rango: el último sensor se come la partición
  F['ch6-range'] = function (el) {
    var arrows = '';
    var xs = [278, 292, 306, 320, 334];
    for (var i = 0; i < xs.length; i++) {
      arrows += arrow(xs[i], 32, xs[i], 72, 'hot', 'hot', 4.6);
    }

    el.innerHTML = svg('Particionado por rango concentrando escrituras del sensor en P4',
      '<rect class="fg-bg" x="8" y="8" width="344" height="174" rx="10"/>' +
      '<text class="fg-m fg-e" x="344" y="25" style="fill:var(--accent-ink)">sensor 12:00→12:01</text>' +
      arrows +

      // 4 partitions P1-P4
      box(16, 74, 76, 46, 'dim', 7) +
      '<text class="fg-num fg-c" x="54" y="101">P1</text>' +
      box(100, 74, 76, 46, 'dim', 7) +
      '<text class="fg-num fg-c" x="138" y="101">P2</text>' +
      box(184, 74, 76, 46, 'dim', 7) +
      '<text class="fg-num fg-c" x="222" y="101">P3</text>' +
      box(268, 74, 76, 46, 'hot', 7) +
      '<text class="fg-t fg-c" x="306" y="101" style="fill:var(--accent-ink)">P4 · hot</text>' +

      // Horizontal range axis
      arrow(16, 134, 344, 134, '', '', 5) +
      '<text class="fg-num" x="18" y="149">ayer</text>' +
      '<text class="fg-k fg-e" x="342" y="149">ahora</text>' +

      // Bottom takeaway
      box(98, 155, 164, 21, '', 10) +
      '<text class="fg-s fg-c" x="180" y="169">orden sí, reparto no</text>'
    );
  };

  // 22. El efecto celebridad: ni el hash te salva
  F['ch6-celebrity'] = function (el) {
    el.innerHTML = svg('Clave caliente de celebridad repartida en tres particiones con sufijo',
      // Top row: hot single partition
      '<rect class="fg-bg" x="8" y="8" width="344" height="68" rx="10"/>' +
      box(18, 25, 78, 32, 'bad', 16) +
      '<text class="fg-t fg-c" x="57" y="45" style="fill:var(--danger)">@famoso</text>' +
      arrow(98, 41, 246, 41, 'bad dash', 'bad', 5) +
      cross(172, 41, 6, 'bad') +
      '<text class="fg-s fg-c" x="172" y="25" style="fill:var(--danger)">hash(key) → 1 partición</text>' +
      box(250, 21, 90, 40, 'bad', 8) +
      '<text class="fg-t fg-c" x="295" y="45" style="fill:var(--danger)">P2 · hot</text>' +

      // Bottom row: salted across 3 partitions
      '<rect class="fg-bg" x="8" y="84" width="344" height="98" rx="10"/>' +
      box(18, 118, 78, 32, 'hot', 16) +
      '<text class="fg-t fg-c" x="57" y="138" style="fill:var(--accent-ink)">@famoso</text>' +
      '<text class="fg-k fg-c" x="158" y="101" style="fill:var(--sage-ink)">+ sufijo aleatorio</text>' +
      arrow(98, 134, 224, 106, 'ok', 'ok', 4.8) +
      arrow(98, 134, 224, 134, 'ok', 'ok', 4.8) +
      arrow(98, 134, 224, 162, 'ok', 'ok', 4.8) +
      box(228, 94, 112, 23, 'ok', 6) +
      '<text class="fg-m fg-c" x="284" y="109" style="fill:var(--sage-ink)">@famoso-1</text>' +
      box(228, 122, 112, 23, 'ok', 6) +
      '<text class="fg-m fg-c" x="284" y="137" style="fill:var(--sage-ink)">@famoso-2</text>' +
      box(228, 150, 112, 23, 'ok', 6) +
      '<text class="fg-m fg-c" x="284" y="165" style="fill:var(--sage-ink)">@famoso-3</text>'
    );
  };

  // 23. Índice secundario: local por documento o global por término
  F['ch6-secondary'] = function (el) {
    var localParts = '';
    var xsL = [16, 68, 120];
    for (var i = 0; i < 3; i++) {
      var lx = xsL[i];
      localParts += arrow(92, 54, lx + 22, 74, 'hot', 'hot', 4.4) +
        box(lx, 76, 44, 46, '', 6) +
        '<line class="fg-ln thin" x1="' + (lx + 7) + '" y1="86" x2="' + (lx + 37) + '" y2="86"/>' +
        '<line class="fg-ln thin" x1="' + (lx + 7) + '" y1="94" x2="' + (lx + 30) + '" y2="94"/>' +
        // Mini gray local index inside partition
        box(lx + 4, 102, 36, 16, 'dim', 4) +
        '<line class="fg-ln thin" x1="' + (lx + 9) + '" y1="110" x2="' + (lx + 35) + '" y2="110"/>';
    }

    var globalParts = '';
    var xsG = [192, 244, 296];
    for (var j = 0; j < 3; j++) {
      var gx = xsG[j];
      var cls = j === 0 ? 'ok' : 'dim';
      globalParts += box(gx, 76, 44, 46, cls, 6) +
        '<line class="fg-ln thin" x1="' + (gx + 7) + '" y1="90" x2="' + (gx + 37) + '" y2="90"/>' +
        '<line class="fg-ln thin" x1="' + (gx + 7) + '" y1="100" x2="' + (gx + 33) + '" y2="100"/>' +
        '<line class="fg-ln thin" x1="' + (gx + 7) + '" y1="110" x2="' + (gx + 28) + '" y2="110"/>';
    }

    el.innerHTML = svg('Índice secundario local frente a global por término',
      // Left: Local index
      '<rect class="fg-bg" x="8" y="8" width="168" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="92" y="25">Local (por doc)</text>' +
      box(60, 33, 64, 21, 'hot', 10) +
      '<text class="fg-k fg-c" x="92" y="47">consulta</text>' +
      localParts +
      box(14, 130, 156, 44, '', 8) +
      '<text class="fg-m fg-c" x="92" y="148" style="fill:var(--accent-ink)">leer: N particiones</text>' +
      '<text class="fg-m fg-c" x="92" y="165" style="fill:var(--sage-ink)">escribir: 1</text>' +

      // Right: Global index
      '<rect class="fg-bg" x="184" y="8" width="168" height="174" rx="10"/>' +
      '<text class="fg-t fg-c" x="268" y="25">Global (término)</text>' +
      box(192, 33, 64, 21, 'ok', 10) +
      '<text class="fg-k fg-c" x="224" y="47" style="fill:var(--sage-ink)">consulta</text>' +
      box(274, 33, 70, 21, 'hot', 10) +
      '<text class="fg-k fg-c" x="309" y="47">escritura</text>' +
      // Read hits 1 box; write fans to 3
      arrow(212, 54, 206, 74, 'ok', 'ok', 4.4) +
      arrow(296, 54, 228, 74, 'hot dash', 'hot', 4.2) +
      arrow(308, 54, 266, 74, 'hot dash', 'hot', 4.2) +
      arrow(318, 54, 318, 74, 'hot dash', 'hot', 4.2) +
      globalParts +
      box(190, 130, 156, 44, '', 8) +
      '<text class="fg-m fg-c" x="268" y="148" style="fill:var(--sage-ink)">leer: 1 partición</text>' +
      '<text class="fg-m fg-c" x="268" y="165" style="fill:var(--accent-ink)">escribir: N</text>'
    );
  };

  // 24. ¿A qué nodo le toca esta clave?
  F['ch6-routing'] = function (el) {
    el.innerHTML = svg('Enrutado de claves hacia particiones con ZooKeeper o etcd',
      // Client
      box(12, 24, 72, 34, '', 8) +
      '<text class="fg-t fg-c" x="48" y="45">Cliente</text>' +
      arrow(84, 41, 122, 41, 'hot', 'hot', 5) +

      // Routing tier
      box(124, 16, 96, 50, 'hot', 9) +
      '<text class="fg-t fg-c" x="172" y="37" style="fill:var(--accent-ink)">routing tier</text>' +
      '<text class="fg-s fg-c" x="172" y="53" style="fill:var(--accent-ink)">usa el mapa</text>' +

      // Arrows to 3 partitions
      arrow(220, 36, 260, 31, 'ok', 'ok', 4.8) +
      arrow(220, 44, 260, 76, '', '', 4.6) +
      arrow(220, 52, 260, 122, '', '', 4.6) +

      // 3 Partitions (widened for comfortable text margin)
      box(262, 16, 86, 30, 'ok', 7) +
      '<text class="fg-m fg-c" x="305" y="35" style="fill:var(--sage-ink)">P1 · nodo A</text>' +
      box(262, 62, 86, 30, 'dim', 7) +
      '<text class="fg-m fg-c" x="305" y="81">P2 · nodo B</text>' +
      box(262, 108, 86, 30, 'dim', 7) +
      '<text class="fg-m fg-c" x="305" y="127">P3 · nodo C</text>' +

      // ZooKeeper / etcd coordination box
      box(12, 106, 154, 68, 'ok', 9) +
      '<text class="fg-t fg-c" x="89" y="127" style="fill:var(--sage-ink)">ZooKeeper / etcd</text>' +
      '<text class="fg-s fg-c" x="89" y="146">mapa: partición → nodo</text>' +
      '<text class="fg-k fg-c" x="89" y="163" style="fill:var(--sage-ink)">quién vive</text>' +

      // Dashed coordination links to router and partitions
      arrow(130, 106, 168, 68, 'ok dash', 'ok', 4.6) +
      '<path class="fg-ln ok dash" d="M166,154 L305,154 L305,140"/>' +
      arrowHead(305, 138, 0, -1, 'ok', 4.6)
    );
  };
})();
