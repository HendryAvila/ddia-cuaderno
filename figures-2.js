// DDIA · figuras de ejemplo, capítulos 7–12 (tarjetas). Implementadas con Gemini Neon.
// Contrato: DDIA.figures[id] = function(el){ ... pinta el SVG dentro de el ... }
window.DDIA = window.DDIA || {};
DDIA.figures = DDIA.figures || {};

(function () {
  'use strict';
  const F = DDIA.figures;

  function svg(aria, body) {
    return `<svg class="fg-svg" viewBox="0 0 360 190" role="img" aria-label="${aria}">${body}</svg>`;
  }
  function bg(x, y, w, h, rx) {
    return `<rect class="fg-bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx == null ? 10 : rx}"/>`;
  }
  function box(x, y, w, h, cls, rx) {
    const c = cls ? `fg-box ${cls}` : 'fg-box';
    return `<g class="${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx == null ? 8 : rx}"/></g>`;
  }
  function txt(x, y, s, cls, attrs) {
    return `<text x="${x}" y="${y}" class="${cls || 'fg-t'}"${attrs ? ' ' + attrs : ''}>${s}</text>`;
  }
  function ln(x1, y1, x2, y2, cls, attrs) {
    const c = cls ? `fg-ln ${cls}` : 'fg-ln';
    return `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${attrs ? ' ' + attrs : ''}/>`;
  }
  function arHead(x, y, deg, cls) {
    const rad = deg * Math.PI / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const L = 6.5, W = 3.2;
    const bx = x - L * cos, by = y - L * sin;
    const p1x = (bx - W * sin).toFixed(1), p1y = (by + W * cos).toFixed(1);
    const p2x = (bx + W * sin).toFixed(1), p2y = (by - W * cos).toFixed(1);
    const c = cls ? `fg-ar ${cls}` : 'fg-ar';
    return `<polygon class="${c}" points="${x.toFixed(1)},${y.toFixed(1)} ${p1x},${p1y} ${p2x},${p2y}"/>`;
  }
  function arTone(cls) {
    if (!cls) return '';
    if (cls.includes('bad')) return 'bad';
    if (cls.includes('ok')) return 'ok';
    if (cls.includes('hot')) return 'hot';
    return '';
  }
  function arrow(x1, y1, x2, y2, cls) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const ex = +(x2 - 5 * ux).toFixed(1);
    const ey = +(y2 - 5 * uy).toFixed(1);
    const deg = Math.atan2(dy, dx) * 180 / Math.PI;
    return ln(x1, y1, ex, ey, cls) + arHead(x2, y2, deg, arTone(cls));
  }
  function pathArrow(d, tx, ty, deg, cls) {
    const c = cls ? `fg-ln ${cls}` : 'fg-ln';
    return `<path class="${c}" d="${d}"/>` + arHead(tx, ty, deg, arTone(cls));
  }
  function lockIcon(cx, cy, color) {
    const st = color || 'var(--ink-2)';
    return `<g>` +
      `<path d="M${cx - 3.5},${cy - 1} V${cy - 4.5} A3.5,3.5 0 0,1 ${cx + 3.5},${cy - 4.5} V${cy - 1}" fill="none" stroke="${st}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<rect x="${cx - 5.5}" y="${cy - 1}" width="11" height="8.5" rx="2" fill="var(--surface)" stroke="${st}" stroke-width="1.4"/>` +
      `<circle cx="${cx}" cy="${cy + 3.2}" r="1.2" fill="${st}"/>` +
      `</g>`;
  }
  function checkIcon(cx, cy, r, color) {
    const st = color || 'var(--sage-ink)';
    const x1 = (cx - r * 0.65).toFixed(1), y1 = (cy + r * 0.05).toFixed(1);
    const x2 = (cx - r * 0.15).toFixed(1), y2 = (cy + r * 0.55).toFixed(1);
    const x3 = (cx + r * 0.72).toFixed(1), y3 = (cy - r * 0.5).toFixed(1);
    return `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3}" fill="none" stroke="${st}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function crossIcon(cx, cy, r, color) {
    const st = color || 'var(--danger)';
    return `<g>` +
      `<line x1="${(cx - r).toFixed(1)}" y1="${(cy - r).toFixed(1)}" x2="${(cx + r).toFixed(1)}" y2="${(cy + r).toFixed(1)}" stroke="${st}" stroke-width="1.7" stroke-linecap="round"/>` +
      `<line x1="${(cx + r).toFixed(1)}" y1="${(cy - r).toFixed(1)}" x2="${(cx - r).toFixed(1)}" y2="${(cy + r).toFixed(1)}" stroke="${st}" stroke-width="1.7" stroke-linecap="round"/>` +
      `</g>`;
  }
  function personIcon(cx, cy, r) {
    const hr = r || 7;
    const sw = hr * 2.1;
    const sy = cy + hr * 2.1;
    const top = cy + hr * 0.8;
    return `<g>` +
      `<circle cx="${cx}" cy="${cy - hr * 0.55}" r="${hr}" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="1.4"/>` +
      `<path d="M${(cx - sw).toFixed(1)},${sy.toFixed(1)} C${(cx - sw).toFixed(1)},${top.toFixed(1)} ${(cx + sw).toFixed(1)},${top.toFixed(1)} ${(cx + sw).toFixed(1)},${sy.toFixed(1)}" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="1.4" stroke-linecap="round"/>` +
      `</g>`;
  }

  /* ================================================================
   * CAPÍTULO 7 · Transacciones
   * ================================================================ */

  F['ch7-acid'] = function (el) {
    const cards = [
      { l: 'A', x: 8, cls: 'ok', chip: 'la base', tc: 'var(--sage-ink)', sc: 'var(--sage)' },
      { l: 'C', x: 96, cls: 'hot', chip: 'tu aplicación', tc: 'var(--accent-ink)', sc: 'var(--accent)' },
      { l: 'I', x: 184, cls: 'ok', chip: 'la base', tc: 'var(--sage-ink)', sc: 'var(--sage)' },
      { l: 'D', x: 272, cls: 'ok', chip: 'la base', tc: 'var(--sage-ink)', sc: 'var(--sage)' }
    ];
    let body = '';
    cards.forEach(c => {
      const cx = c.x + 40;
      body += box(c.x, 12, 80, 134, c.cls, 10);
      body += txt(cx, 50, c.l, 'fg-b fg-c', `fill="${c.tc}"`);
      if (c.l === 'A') {
        body += `<circle cx="${cx}" cy="76" r="9" fill="var(--surface)" stroke="${c.sc}" stroke-width="1.3"/>` + checkIcon(cx, 76, 5.5, c.tc);
      } else if (c.l === 'C') {
        body += `<line x1="${cx - 10}" y1="76" x2="${cx + 10}" y2="76" stroke="${c.sc}" stroke-width="1.5" stroke-linecap="round"/>` +
          `<circle cx="${cx - 10}" cy="76" r="2.6" fill="${c.sc}"/>` +
          `<circle cx="${cx + 10}" cy="76" r="2.6" fill="${c.sc}"/>` +
          `<line x1="${cx}" y1="70" x2="${cx}" y2="83" stroke="${c.sc}" stroke-width="1.4" stroke-linecap="round"/>`;
      } else if (c.l === 'I') {
        body += lockIcon(cx, 77, c.tc);
      } else {
        body += `<rect x="${cx - 10}" y="69" width="20" height="5.5" rx="2.5" fill="var(--surface)" stroke="${c.sc}" stroke-width="1.3"/>` +
          `<rect x="${cx - 10}" y="77.5" width="20" height="5.5" rx="2.5" fill="var(--surface)" stroke="${c.sc}" stroke-width="1.3"/>`;
      }
      body += `<rect x="${c.x + 2}" y="106" width="76" height="24" rx="12" fill="var(--surface)" stroke="${c.sc}" stroke-width="1.1"/>`;
      body += txt(cx, 121.5, c.chip, 'fg-s fg-c', `fill="${c.tc}"`);
    });
    body += bg(48, 156, 264, 24, 10);
    body += txt(180, 172, 'C = tus reglas de negocio', 'fg-m fg-c', 'fill="var(--accent-ink)"');
    el.innerHTML = svg('ACID: base garantiza A, I y D; aplicación C', body);
  };

  F['ch7-counter'] = function (el) {
    let body = '';
    body += bg(8, 14, 240, 106, 10);
    // Carril T1
    body += txt(16, 46, 'T1', 'fg-k');
    body += box(36, 26, 62, 30, 'dim', 7);
    body += txt(67, 45, 'lee 10', 'fg-m fg-c');
    body += arrow(98, 41, 134, 41);
    body += box(136, 26, 82, 30, 'warn', 7);
    body += txt(177, 45, 'escribe 11', 'fg-m fg-c');
    // Carril T2 (desfasado para mostrar concurrencia)
    body += txt(16, 98, 'T2', 'fg-k');
    body += box(54, 78, 62, 30, 'dim', 7);
    body += txt(85, 97, 'lee 10', 'fg-m fg-c');
    body += arrow(116, 93, 152, 93);
    body += box(154, 78, 82, 30, 'warn', 7);
    body += txt(195, 97, 'escribe 11', 'fg-m fg-c');
    // Flechas hacia el resultado
    body += pathArrow('M218,41 C242,41 242,56 260,56', 265, 56, 0, 'bad');
    body += pathArrow('M236,93 C250,93 250,78 260,78', 265, 78, 0, 'bad');
    // Tarjeta de resultado
    body += box(266, 20, 86, 94, 'bad', 10);
    body += txt(309, 62, '11', 'fg-b fg-c', 'fill="var(--danger)"');
    body += txt(309, 96, '✗ se perdió +1', 'fg-s fg-c', 'fill="var(--danger)"');
    // Parche OK inferior
    body += box(16, 136, 328, 38, 'ok', 9);
    body += checkIcon(36, 155, 6, 'var(--sage-ink)');
    body += txt(188, 159, 'UPDATE … SET c = c + 1 · FOR UPDATE', 'fg-m fg-c', 'fill="var(--sage-ink)"');
    el.innerHTML = svg('Dos transacciones leen 10 y escriben 11 perdiendo un incremento', body);
  };

  F['ch7-doctors'] = function (el) {
    let body = '';
    // Médicos
    body += box(8, 14, 92, 46, 'ok', 9);
    body += txt(54, 33, 'Ana', 'fg-t fg-c');
    body += txt(54, 49, 'de guardia', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    body += box(8, 82, 92, 46, 'ok', 9);
    body += txt(54, 101, 'Beto', 'fg-t fg-c');
    body += txt(54, 117, 'de guardia', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    // Consultas
    body += arrow(100, 37, 120, 37);
    body += box(122, 21, 102, 32, 'dim', 14);
    body += txt(173, 41, '¿hay otro? → sí', 'fg-s fg-c');

    body += arrow(100, 105, 120, 105);
    body += box(122, 89, 102, 32, 'dim', 14);
    body += txt(173, 109, '¿hay otro? → sí', 'fg-s fg-c');

    // Convergencia a estado inválido
    body += pathArrow('M224,37 C238,37 238,56 248,56', 253, 56, 0, 'bad');
    body += pathArrow('M224,105 C238,105 238,86 248,86', 253, 86, 0, 'bad');

    body += box(254, 18, 98, 104, 'bad', 10);
    body += crossIcon(303, 40, 6.5, 'var(--danger)');
    body += txt(303, 72, '0 de guardia', 'fg-t fg-c', 'fill="var(--danger)"');
    body += txt(303, 102, '≥ 1 de guardia', 'fg-s fg-c');
    body += ln(266, 98, 340, 98, 'bad');

    // Nota
    body += bg(48, 146, 264, 28, 10);
    body += txt(180, 164, 'no chocaron escrituras', 'fg-m fg-c');
    el.innerHTML = svg('Ana y Beto renuncian a la vez dejando cero médicos', body);
  };

  F['ch7-ssi'] = function (el) {
    let body = '';
    // Badge ABORT sobre T2
    body += box(270, 20, 62, 22, 'bad', 11);
    body += txt(301, 35, 'ABORT', 'fg-k fg-c', 'fill="var(--danger)"');

    // Cajas T1 y T2
    body += box(20, 62, 74, 56, 'ok', 10);
    body += txt(57, 98, 'T1', 'fg-b fg-c', 'fill="var(--sage-ink)"');

    body += box(266, 62, 74, 56, 'bad', 10);
    body += txt(303, 98, 'T2', 'fg-b fg-c', 'fill="var(--danger)"');

    // Ciclo de dependencias en rojo
    body += pathArrow('M96,72 C136,42 224,42 260,69', 264, 72, 34, 'bad');
    body += txt(180, 34, 'leyó lo que T2 escribió', 'fg-s fg-c', 'fill="var(--danger)"');

    body += pathArrow('M264,108 C224,138 136,138 100,111', 96, 108, -146, 'bad');
    body += txt(180, 152, 'leyó lo que T1 escribió', 'fg-s fg-c', 'fill="var(--danger)"');

    // Centro del ciclo
    body += box(150, 78, 60, 24, 'bad', 12);
    body += txt(180, 94, 'ciclo', 'fg-k fg-c', 'fill="var(--danger)"');

    // Nota reintentar bajo T2
    body += `<path class="fg-ln" d="M273,139 A5.5,5.5 0 1,1 271,145"/>` + arHead(275, 136, -15, '');
    body += txt(283, 146, 'reintentar', 'fg-s');

    el.innerHTML = svg('Ciclo de dependencias entre T1 y T2 abortado por SSI', body);
  };

  /* ================================================================
   * CAPÍTULO 8 · Problemas de lo distribuido
   * ================================================================ */

  F['ch8-clocks'] = function (el) {
    let body = '';
    // Reloj A
    body += `<circle cx="64" cy="34" r="19" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.4"/>`;
    body += ln(64, 18, 64, 21, 'thin') + ln(64, 47, 64, 50, 'thin') + ln(48, 34, 51, 34, 'thin') + ln(77, 34, 80, 34, 'thin');
    body += `<line x1="64" y1="34" x2="57" y2="27" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/>`;
    body += `<line x1="64" y1="34" x2="73" y2="23" stroke="var(--accent)" stroke-width="1.3" stroke-linecap="round"/>`;
    body += `<circle class="fg-dot" cx="64" cy="34" r="2"/>`;
    body += txt(64, 68, 'A · 10:00:03', 'fg-m fg-c', 'fill="var(--accent-ink)"');

    // Reloj B
    body += `<circle cx="296" cy="34" r="19" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.4"/>`;
    body += ln(296, 18, 296, 21, 'thin') + ln(296, 47, 296, 50, 'thin') + ln(280, 34, 283, 34, 'thin') + ln(309, 34, 312, 34, 'thin');
    body += `<line x1="296" y1="34" x2="289" y2="27" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/>`;
    body += `<line x1="296" y1="34" x2="301" y2="22" stroke="var(--muted)" stroke-width="1.3" stroke-linecap="round"/>`;
    body += `<circle class="fg-dot dim" cx="296" cy="34" r="2"/>`;
    body += txt(296, 68, 'B · 10:00:01', 'fg-m fg-c');

    // Llave de skew
    body += ln(92, 34, 140, 34, 'hot dash');
    body += ln(220, 34, 268, 34, 'hot dash');
    body += box(140, 22, 80, 24, 'hot', 12);
    body += txt(180, 38, 'skew 2 s', 'fg-k fg-c');

    // Salto NTP del reloj de pared
    body += bg(12, 80, 336, 66, 10);
    body += ln(24, 139, 336, 139, 'thin');
    body += txt(24, 94, 'reloj de pared', 'fg-s');
    body += `<path class="fg-ln hot" d="M28,134 L132,91"/>`;
    body += arrow(132, 91, 132, 118, 'bad');
    body += `<path class="fg-ln hot" d="M132,118 L216,91"/>`;
    body += `<circle class="fg-dot bad" cx="132" cy="118" r="3"/>`;
    body += txt(146, 133, 'NTP puede ir hacia atrás', 'fg-s', 'fill="var(--danger)"');

    // Nota monotónico
    body += box(68, 154, 224, 26, 'ok', 13);
    body += txt(180, 171, 'duración → monotónico', 'fg-m fg-c', 'fill="var(--sage-ink)"');

    el.innerHTML = svg('Relojes desfasados dos segundos y salto hacia atrás por NTP', body);
  };

  F['ch8-lww'] = function (el) {
    let body = '';
    // Guías verticales de tiempo real (cortadas alrededor de las etiquetas)
    body += ln(94, 34, 94, 48, 'dash thin');
    body += ln(94, 70, 94, 136, 'dash thin');
    body += ln(176, 12, 176, 70, 'dash thin');
    body += ln(176, 94, 176, 108, 'dash thin');
    body += ln(176, 130, 176, 138, 'dash thin');

    // Línea de tiempo A
    body += txt(12, 47, 'A', 'fg-t', 'fill="var(--accent-ink)"');
    body += arrow(28, 43, 228, 43);
    body += `<circle class="fg-dot" cx="94" cy="43" r="4.5"/>`;
    body += box(44, 10, 100, 24, 'hot', 7);
    body += txt(94, 26, 't=10:00:03', 'fg-m fg-c', 'fill="var(--accent-ink)"');
    body += txt(94, 62, 'real 09:59:58', 'fg-num fg-c');

    // Línea de tiempo B
    body += txt(12, 107, 'B', 'fg-t');
    body += arrow(28, 103, 228, 103);
    body += `<circle class="fg-dot bad" cx="176" cy="103" r="4.5"/>`;
    body += box(126, 70, 100, 24, 'bad', 7);
    body += txt(176, 86, 't=10:00:01', 'fg-m fg-c');
    body += ln(138, 82, 214, 82, 'bad');
    body += txt(176, 122, 'descartada', 'fg-s fg-c', 'fill="var(--danger)"');

    // Resultado LWW
    body += pathArrow('M228,43 C238,43 238,56 244,56', 248, 56, 0, 'hot');
    body += box(250, 22, 100, 92, 'hot', 10);
    body += txt(300, 48, 'LWW', 'fg-k fg-c');
    body += txt(300, 74, 'guarda A', 'fg-t fg-c', 'fill="var(--accent-ink)"');
    body += txt(300, 98, '03 > 01', 'fg-m fg-c');

    // Nota inferior
    body += bg(12, 148, 336, 28, 10);
    body += txt(180, 166, 'A iba 5 s adelantado', 'fg-m fg-c', 'fill="var(--accent-ink)"');

    el.innerHTML = svg('Last write wins descarta B porque reloj A adelanta', body);
  };

  F['ch8-pauses'] = function (el) {
    let body = '';
    // Línea de proceso A
    body += txt(12, 22, 'Proceso A', 'fg-k');
    body += box(12, 30, 74, 38, 'ok', 8);
    body += txt(49, 53, 'corriendo', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    // Bloque congelado ghost con rayado y copo geométrico
    body += box(92, 30, 168, 38, 'ghost', 8);
    for (let x = 104; x <= 248; x += 18) {
      body += `<line x1="${x}" y1="32" x2="${x - 10}" y2="66" stroke="var(--line)" stroke-width="1"/>`;
    }
    // Copo geométrico
    body += `<g stroke="var(--blue)" stroke-width="1.3" stroke-linecap="round">` +
      `<line x1="122" y1="41" x2="122" y2="57"/>` +
      `<line x1="115" y1="45" x2="129" y2="53"/>` +
      `<line x1="129" y1="45" x2="115" y2="53"/>` +
      `</g>`;
    body += txt(188, 53, 'GC pause', 'fg-t fg-c');

    body += box(266, 30, 82, 38, 'bad', 8);
    body += txt(307, 53, 'despierta', 'fg-s fg-c', 'fill="var(--danger)"');

    // Línea vertical de vencimiento de lease (interrumpida tras «vence»)
    body += ln(204, 68, 204, 73, 'bad dash');
    body += box(180, 73, 48, 17, 'bad', 8);
    body += txt(204, 85, 'vence', 'fg-k fg-c', 'fill="var(--danger)"');
    body += ln(204, 90, 204, 136, 'bad dash');

    // Barra lease y nuevo líder B
    body += box(12, 96, 188, 26, 'hot', 7);
    body += txt(106, 113, 'lease de A', 'fg-m fg-c', 'fill="var(--accent-ink)"');

    body += box(208, 96, 140, 26, 'ok', 7);
    body += txt(278, 113, 'B es líder', 'fg-m fg-c', 'fill="var(--sage-ink)"');

    // Nota inferior
    body += box(12, 142, 336, 34, 'warn', 9);
    body += txt(180, 163, 'A cree que sigue siendo líder', 'fg-s fg-c', 'fill="var(--warn)"');

    el.innerHTML = svg('Pausa de GC congela proceso mientras expira su lease', body);
  };

  F['ch8-byzantine'] = function (el) {
    let body = '';
    // Enlaces tenues entre los 3 honestos
    body += ln(192, 38, 192, 114, 'thin');
    body += ln(52, 114, 192, 114, 'thin');
    body += ln(52, 114, 192, 38, 'thin');

    // Flechas contradictorias desde nodo bizantino
    body += arrow(72, 46, 174, 38, 'bad');
    body += arrow(68, 59, 176, 106, 'bad');

    // Chips «A» y «B»
    body += box(106, 16, 34, 22, 'bad', 11);
    body += txt(123, 31, '«A»', 'fg-m fg-c', 'fill="var(--danger)"');

    body += box(112, 68, 34, 22, 'bad', 11);
    body += txt(129, 83, '«B»', 'fg-m fg-c', 'fill="var(--danger)"');

    // Nodo bizantino (arriba izq)
    body += txt(52, 18, 'miente', 'fg-k fg-c', 'fill="var(--danger)"');
    body += `<circle cx="52" cy="47" r="17" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.5"/>`;
    body += crossIcon(52, 47, 6, 'var(--danger)');

    // 3 nodos honestos
    [[192, 38], [192, 114], [52, 114]].forEach(([cx, cy]) => {
      body += `<circle cx="${cx}" cy="${cy}" r="16" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.3"/>`;
      body += checkIcon(cx, cy, 6, 'var(--sage-ink)');
    });

    // Contraste: caída solo calla
    body += box(246, 16, 104, 114, 'dim', 10);
    body += `<circle cx="298" cy="54" r="16" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.3" stroke-dasharray="3 3"/>`;
    body += `<line x1="291" y1="54" x2="305" y2="54" stroke="var(--muted)" stroke-width="1.6" stroke-linecap="round"/>`;
    body += txt(298, 94, 'caída:', 'fg-s fg-c');
    body += txt(298, 112, 'solo calla', 'fg-t fg-c');

    // Fórmula quórum bizantino
    body += box(14, 148, 332, 28, 'ok', 9);
    body += txt(180, 166, 'f = 1  →  n ≥ 3f + 1 = 4', 'fg-m fg-c', 'fill="var(--sage-ink)"');

    el.innerHTML = svg('Nodo bizantino envía mensajes contradictorios frente a tres honestos', body);
  };

  /* ================================================================
   * CAPÍTULO 9 · Consistencia y consenso
   * ================================================================ */

  F['ch9-football'] = function (el) {
    let body = '';
    // Teléfono Alice
    body += txt(56, 20, 'Alice', 'fg-t fg-c');
    body += box(18, 28, 76, 102, 'ok', 12);
    body += ln(48, 36, 64, 36, 'thin');
    body += `<rect x="24" y="42" width="64" height="76" rx="5" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>`;
    body += txt(56, 78, '2–1', 'fg-b fg-c', 'fill="var(--sage-ink)"');
    body += txt(56, 100, 'final', 'fg-k fg-c', 'fill="var(--sage-ink)"');

    // Teléfono Bob
    body += txt(172, 20, 'Bob', 'fg-t fg-c');
    body += box(134, 28, 76, 102, 'warn', 12);
    body += ln(164, 36, 180, 36, 'thin');
    body += `<rect x="140" y="42" width="64" height="76" rx="5" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>`;
    body += txt(172, 84, 'en juego', 'fg-t fg-c', 'fill="var(--warn)"');

    // Réplica atrasada detrás de Bob
    body += arrow(246, 79, 212, 79, 'dash');
    body += box(248, 48, 102, 62, 'dim', 9);
    body += txt(299, 75, 'réplica', 'fg-t fg-c');
    body += txt(299, 93, 'atrasada', 'fg-s fg-c');

    // Pie y badge
    body += txt(16, 166, 'misma pregunta, dos verdades', 'fg-s');
    body += box(220, 148, 130, 28, 'bad', 14);
    body += txt(285, 166, 'no linearizable', 'fg-k fg-c', 'fill="var(--danger)"');

    el.innerHTML = svg('Alice ve final y Bob ve en juego desde réplica', body);
  };

  F['ch9-cap'] = function (el) {
    let body = '';
    // DC1 y DC2
    body += box(44, 12, 114, 36, 'ok', 8);
    body += txt(101, 34, 'DC1', 'fg-t fg-c', 'fill="var(--sage-ink)"');

    body += box(202, 12, 146, 36, 'dim', 8);
    body += txt(275, 34, 'DC2', 'fg-t fg-c');

    // Enlace cortado y línea de partición
    body += ln(158, 30, 202, 30, 'bad dash');
    body += `<circle cx="180" cy="30" r="10" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.3"/>`;
    body += crossIcon(180, 30, 4.5, 'var(--danger)');
    body += txt(180, 58, 'partición', 'fg-k fg-c', 'fill="var(--danger)"');
    body += ln(180, 66, 180, 178, 'bad dash thin');

    // Fila CP
    body += txt(12, 100, 'CP', 'fg-k');
    body += box(44, 76, 114, 38, 'ok', 8);
    body += checkIcon(64, 95, 5, 'var(--sage-ink)');
    body += txt(108, 99, 'responde', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    body += box(202, 76, 146, 38, 'bad', 8);
    body += lockIcon(226, 95, 'var(--danger)');
    body += txt(284, 99, 'rechaza', 'fg-t fg-c', 'fill="var(--danger)"');

    // Fila AP
    body += txt(12, 154, 'AP', 'fg-k');
    body += box(44, 130, 114, 38, 'ok', 8);
    body += checkIcon(64, 149, 5, 'var(--sage-ink)');
    body += txt(108, 153, 'responde', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    body += box(202, 130, 146, 38, 'warn', 8);
    body += txt(275, 153, 'responde: dato viejo', 'fg-s fg-c', 'fill="var(--warn)"');

    el.innerHTML = svg('Partición entre DC1 y DC2 comparando modos CP y AP', body);
  };

  F['ch9-2pc'] = function (el) {
    let body = '';
    // Coordinador muerto
    body += box(106, 12, 148, 44, 'bad', 9);
    body += txt(180, 31, 'Coordinador', 'fg-t fg-c', 'fill="var(--danger)"');
    body += txt(180, 47, 'muere antes de commit', 'fg-s fg-c', 'fill="var(--danger)"');
    body += `<circle cx="252" cy="18" r="9" fill="var(--surface)" stroke="var(--danger)" stroke-width="1.4"/>`;
    body += crossIcon(252, 18, 4, 'var(--danger)');

    // Fase 1: flechas prepare y sí
    body += arrow(138, 56, 92, 108);
    body += arrow(108, 108, 154, 56, 'ok');
    body += txt(96, 83, 'prepare →', 'fg-m fg-e');

    body += arrow(222, 56, 268, 108);
    body += arrow(252, 108, 206, 56, 'ok');
    body += txt(266, 83, 'sí ✓✓', 'fg-m', 'fill="var(--sage-ink)"');

    body += txt(180, 88, 'fase 1', 'fg-num fg-c');

    // Participantes con candado
    body += box(18, 110, 136, 36, 'warn', 8);
    body += lockIcon(38, 128, 'var(--warn)');
    body += txt(94, 132, 'Participante 1', 'fg-t fg-c');

    body += box(206, 110, 136, 36, 'warn', 8);
    body += lockIcon(226, 128, 'var(--warn)');
    body += txt(282, 132, 'Participante 2', 'fg-t fg-c');

    // Banner in-doubt
    body += box(54, 156, 252, 24, 'bad', 12);
    body += txt(180, 172, 'in-doubt · locks retenidos', 'fg-m fg-c', 'fill="var(--danger)"');

    el.innerHTML = svg('Coordinador 2PC cae tras fase uno dejando participantes bloqueados', body);
  };

  F['ch9-consensus'] = function (el) {
    let body = '';
    // Zona quórum izquierda (3 nodos verdes)
    body += `<rect x="12" y="12" width="70" height="132" rx="14" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    [36, 78, 120].forEach(cy => {
      body += arrow(63, cy, 106, 78, 'ok');
      body += `<circle cx="47" cy="${cy}" r="15" fill="var(--surface)" stroke="var(--sage)" stroke-width="1.4"/>`;
      body += checkIcon(47, cy, 5.5, 'var(--sage-ink)');
    });

    // 2 nodos tenues derecha
    [54, 104].forEach(cy => {
      body += ln(252, 78, 294, cy, 'dash thin');
      body += `<circle cx="310" cy="${cy}" r="15" fill="var(--surface-2)" stroke="var(--line-2)" stroke-width="1.2"/>`;
    });

    // Badge quórum 3/5
    body += box(132, 14, 96, 24, 'ok', 12);
    body += txt(180, 30, 'quórum 3/5', 'fg-k fg-c', 'fill="var(--sage-ink)"');

    // Recuadro central término + valor
    body += box(108, 54, 144, 48, 'hot', 10);
    body += txt(180, 74, 'término 2', 'fg-k fg-c');
    body += txt(180, 93, 'valor A', 'fg-t fg-c', 'fill="var(--accent-ink)"');

    // Pie FLP
    body += bg(14, 154, 332, 26, 9);
    body += txt(180, 171, 'FLP: seguridad sí, terminar siempre no', 'fg-s fg-c');

    el.innerHTML = svg('Consenso con quórum tres de cinco en término dos', body);
  };

  /* ================================================================
   * CAPÍTULO 10 · Procesamiento por lotes
   * ================================================================ */

  F['ch10-unix'] = function (el) {
    const steps = [
      { cmd: 'cat', sample: 'GET /p', cls: 'dim', bars: 4 },
      { cmd: 'awk', sample: '/p', cls: '', bars: 4 },
      { cmd: 'sort', sample: '/p /p /q', cls: '', bars: 3 },
      { cmd: 'uniq -c', sample: '/p 2', cls: '', bars: 2 },
      { cmd: 'head', sample: '12.3k /p', cls: 'ok', bars: 1 }
    ];
    let body = '';
    body += bg(6, 18, 348, 152, 12);
    steps.forEach((st, i) => {
      const x = 11 + i * 69;
      const cx = x + 30;
      body += box(x, 34, 60, 36, st.cls, 8);
      const tc = st.cls === 'ok' ? 'fill="var(--sage-ink)"' : '';
      body += txt(cx, 56, st.cmd, 'fg-m fg-c', tc);
      if (i < steps.length - 1) {
        body += arrow(x + 60, 52, x + 69, 52, 'hot');
      }
      // Línea guía hacia ejemplo
      body += ln(cx, 70, cx, 92, 'dash thin');
      // Tarjeta de ejemplo
      body += box(x - 1, 94, 62, 60, st.cls === 'ok' ? 'ok' : 'plain', 7);
      for (let b = 0; b < st.bars; b++) {
        const bw = 40 - b * 5;
        body += `<rect class="fg-bar ${st.cls === 'ok' ? 'ok' : 'dim'}" x="${cx - bw / 2}" y="${102 + b * 6}" width="${bw}" height="3" rx="1.5"/>`;
      }
      body += txt(cx, 142, st.sample, 'fg-m fg-c', st.cls === 'ok' ? 'fill="var(--sage-ink)"' : 'fill="var(--ink-2)"');
    });
    el.innerHTML = svg('Tubería Unix de cinco pasos sobre un log web', body);
  };

  F['ch10-join'] = function (el) {
    let body = '';
    // Dos archivos arriba
    body += box(16, 10, 140, 26, 'dim', 7);
    body += txt(86, 27, 'activity log', 'fg-m fg-c');

    body += box(204, 10, 140, 26, 'dim', 7);
    body += txt(274, 27, 'profiles', 'fg-m fg-c');

    // Flechas a map
    body += arrow(86, 36, 86, 51);
    body += arrow(274, 36, 274, 51);

    // Dos cajas map
    body += box(16, 52, 140, 28, '', 7);
    body += txt(86, 70, 'map → (user_id, …)', 'fg-m fg-c');

    body += box(204, 52, 140, 28, '', 7);
    body += txt(274, 70, 'map → (user_id, …)', 'fg-m fg-c');

    // Shuffle convergente
    body += pathArrow('M86,80 C86,112 152,108 164,132', 166, 136, 74, 'hot');
    body += pathArrow('M274,80 C274,112 208,108 196,132', 194, 136, 106, 'hot');
    body += box(84, 96, 192, 24, 'hot', 12);
    body += txt(180, 112, 'shuffle: mueve por la red', 'fg-s fg-c', 'fill="var(--accent-ink)"');

    // Reduce unido
    body += box(76, 138, 208, 40, 'ok', 9);
    body += txt(180, 155, 'reduce', 'fg-t fg-c', 'fill="var(--sage-ink)"');
    body += txt(180, 171, 'clicks + perfil', 'fg-m fg-c');

    el.innerHTML = svg('Join por reduce uniendo actividad y perfiles tras shuffle', body);
  };

  F['ch10-straggler'] = function (el) {
    let body = '';
    body += bg(36, 10, 314, 136, 10);
    // Rejilla temporal vertical tenue (solo sobre T1–T3 para no cruzar el texto ghost)
    [110, 184, 258].forEach(x => { body += ln(x, 14, x, 90, 'thin'); });

    // 3 tareas cortas OK
    const tasks = [
      { n: 'T1', y: 20, w: 86 },
      { n: 'T2', y: 44, w: 102 },
      { n: 'T3', y: 68, w: 80 }
    ];
    tasks.forEach(t => {
      body += txt(28, t.y + 13, t.n, 'fg-num fg-e');
      body += `<rect class="fg-bar ok" x="44" y="${t.y}" width="${t.w}" height="16" rx="4"/>`;
      body += checkIcon(44 + t.w + 12, t.y + 8, 5, 'var(--sage-ink)');
    });

    // T4 straggler largo
    body += txt(28, 107, 'T4', 'fg-num fg-e');
    body += box(44, 92, 298, 20, 'hot', 4);
    body += txt(306, 106, 'straggler', 'fg-k fg-c');

    // Copia especulativa (ghost) arranca más tarde y termina antes
    body += ln(140, 112, 140, 120, 'ok dash');
    body += box(136, 118, 132, 22, 'ghost', 5);
    body += txt(202, 133, 'copia especulativa ✓', 'fg-s fg-c', 'fill="var(--sage-ink)"');
    // Línea de cierre temprano del job
    body += ln(268, 14, 268, 144, 'ok dash');

    // Pie
    body += bg(14, 154, 332, 26, 9);
    body += txt(180, 171, 'la entrada es inmutable: duplicar es gratis', 'fg-s fg-c');

    el.innerHTML = svg('Tres tareas rápidas, un straggler y copia especulativa ganadora', body);
  };

  F['ch10-pregel'] = function (el) {
    let body = '';
    // Grafo inicial (4 nodos con 0.25)
    body += bg(8, 12, 138, 136, 10);
    // Flechas de mensajes entre vecinos
    body += arrow(46, 68, 63, 50, 'hot');
    body += arrow(91, 50, 108, 68, 'hot');
    body += arrow(108, 92, 91, 110, 'hot');
    body += arrow(63, 110, 46, 92, 'hot');
    body += arrow(51, 80, 103, 80, 'thin');

    [[77, 38], [121, 80], [77, 122], [33, 80]].forEach(([cx, cy]) => {
      body += `<circle cx="${cx}" cy="${cy}" r="17" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.3"/>`;
      body += txt(cx, cy + 4, '0.25', 'fg-m fg-c');
    });

    // Grafo convergido (dibujado antes de la etiqueta central para no taparla)
    body += box(252, 12, 100, 136, 'ok', 10);
    const hubX = 302, hubY = 58;
    const sats = [[272, 104], [302, 114], [332, 104]];
    sats.forEach(([sx, sy]) => {
      const dx = hubX - sx, dy = hubY - sy;
      const d = Math.hypot(dx, dy);
      body += arrow(sx + 9 * dx / d, sy + 9 * dy / d, hubX - 22 * dx / d, hubY - 22 * dy / d, 'ok');
      body += `<circle cx="${sx}" cy="${sy}" r="8.5" fill="var(--surface)" stroke="var(--line-2)" stroke-width="1.2"/>`;
    });
    body += `<circle cx="${hubX}" cy="${hubY}" r="21" fill="var(--surface)" stroke="var(--sage)" stroke-width="1.6"/>`;
    body += txt(hubX, hubY + 5, '0.38', 'fg-t fg-c', 'fill="var(--sage-ink)"');
    body += txt(302, 139, 'converge', 'fg-k fg-c', 'fill="var(--sage-ink)"');

    // Transición por rondas en el espacio central amplio (146..252)
    body += txt(199, 62, 'ronda 1 → 2 → 3', 'fg-m fg-c', 'fill="var(--accent-ink)"');
    body += arrow(156, 80, 242, 80, 'hot');
    body += txt(199, 100, 'BSP', 'fg-num fg-c');

    // Nota
    body += bg(48, 156, 264, 24, 9);
    body += txt(180, 172, 'mensajes por ronda entre vecinos', 'fg-s fg-c');

    el.innerHTML = svg('Grafo de cuatro nodos convergiendo en PageRank por rondas', body);
  };

  /* ================================================================
   * CAPÍTULO 11 · Procesamiento de flujos
   * ================================================================ */

  F['ch11-offsets'] = function (el) {
    let body = '';
    // Encabezados de offset compartidos (0..4)
    for (let i = 0; i < 5; i++) {
      body += txt(69 + i * 42, 22, String(i), 'fg-num fg-c');
    }

    // Partición 0 (cursor en offset 3)
    body += txt(12, 48, 'P0', 'fg-k');
    for (let i = 0; i < 5; i++) {
      const x = 50 + i * 42;
      const cls = i < 3 ? 'ok' : i === 3 ? 'hot' : '';
      body += box(x, 30, 38, 28, cls, 5);
      body += `<rect class="fg-bar ${i < 3 ? 'ok' : i === 3 ? '' : 'dim'}" x="${x + 8}" y="42" width="22" height="4" rx="2"/>`;
    }
    body += box(282, 30, 66, 28, 'hot', 8);
    body += txt(315, 48, 'C1', 'fg-t fg-c', 'fill="var(--accent-ink)"');
    body += pathArrow('M315,58 L315,72 L195,72 L195,63', 195, 59, -90, 'hot');

    // Partición 1 (cursor en offset 2)
    body += txt(12, 106, 'P1', 'fg-k');
    for (let i = 0; i < 5; i++) {
      const x = 50 + i * 42;
      const cls = i < 2 ? 'ok' : i === 2 ? 'hot' : '';
      body += box(x, 88, 38, 28, cls, 5);
      body += `<rect class="fg-bar ${i < 2 ? 'ok' : i === 2 ? '' : 'dim'}" x="${x + 8}" y="100" width="22" height="4" rx="2"/>`;
    }
    body += box(282, 88, 66, 28, 'hot', 8);
    body += txt(315, 106, 'C2', 'fg-t fg-c', 'fill="var(--accent-ink)"');
    body += pathArrow('M315,116 L315,130 L153,130 L153,121', 153, 117, -90, 'hot');

    // Etiqueta inferior
    body += bg(36, 152, 288, 26, 9);
    body += txt(180, 169, 'orden dentro de cada partición', 'fg-s fg-c');

    el.innerHTML = svg('Dos particiones con offsets del cero al cuatro y consumidores', body);
  };

  F['ch11-cdc'] = function (el) {
    let body = '';
    // Fila superior: DB → WAL / binlog → Debezium
    body += box(12, 14, 78, 46, '', 9);
    body += txt(51, 33, 'DB', 'fg-t fg-c');
    body += txt(51, 50, 'users', 'fg-m fg-c');

    body += arrow(90, 37, 114, 37);

    body += box(116, 18, 106, 38, 'dim', 7);
    body += txt(169, 41, 'WAL / binlog', 'fg-m fg-c');

    body += arrow(222, 37, 246, 37, 'hot');

    body += box(248, 16, 98, 42, 'hot', 9);
    body += txt(297, 41, 'Debezium', 'fg-t fg-c', 'fill="var(--accent-ink)"');

    // Etiqueta «sin tocar la app» en la franja media
    body += arrow(118, 86, 232, 86, 'ok dash');
    body += txt(172, 79, 'sin tocar la app', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    // Bajada de Debezium al topic
    body += arrow(297, 58, 297, 104, 'hot');

    // Fila inferior: Topic con 3 eventos → índice
    body += box(116, 106, 230, 46, 'ghost', 9);
    body += box(124, 117, 66, 24, 'ok', 6);
    body += txt(157, 133, 'INSERT', 'fg-k fg-c', 'fill="var(--sage-ink)"');
    body += box(198, 117, 66, 24, 'warn', 6);
    body += txt(231, 133, 'UPDATE', 'fg-k fg-c', 'fill="var(--warn)"');
    body += box(272, 117, 66, 24, 'bad', 6);
    body += txt(305, 133, 'DELETE', 'fg-k fg-c', 'fill="var(--danger)"');
    body += txt(231, 171, 'topic de eventos', 'fg-s fg-c');

    body += arrow(116, 129, 92, 129, 'ok');
    body += box(12, 108, 78, 42, 'ok', 9);
    body += txt(51, 133, 'índice', 'fg-t fg-c', 'fill="var(--sage-ink)"');

    el.innerHTML = svg('CDC lee WAL con Debezium y actualiza el índice', body);
  };

  F['ch11-eventsourcing'] = function (el) {
    let body = '';
    // Comandos izquierda
    body += box(10, 32, 62, 28, '', 14);
    body += txt(41, 50, 'Pagar', 'fg-s fg-c');
    body += arrow(72, 46, 94, 54);

    body += box(10, 74, 62, 28, '', 14);
    body += txt(41, 92, 'Enviar', 'fg-s fg-c');
    body += arrow(72, 88, 94, 82);

    // Cinta de eventos append-only
    body += box(96, 22, 134, 96, 'hot', 10);
    body += txt(163, 39, 'inmutable', 'fg-k fg-c');
    body += box(104, 48, 118, 26, '', 6);
    body += txt(163, 65, '+ pedido creado', 'fg-m fg-c');
    body += box(104, 82, 118, 26, 'ok', 6);
    body += txt(163, 99, '+ pagado', 'fg-m fg-c', 'fill="var(--sage-ink)"');

    // Flecha directa al estado
    body += arrow(230, 70, 254, 70, 'ok');

    // Estado derivado
    body += box(256, 38, 94, 64, 'ok', 10);
    body += txt(303, 63, 'estado:', 'fg-s fg-c');
    body += txt(303, 83, 'pagado', 'fg-t fg-c', 'fill="var(--sage-ink)"');

    // Flecha curva de replay
    body += pathArrow('M163,118 C163,166 303,166 303,108', 303, 104, -90, 'hot dash');
    body += box(198, 146, 70, 24, 'hot', 12);
    body += txt(233, 162, 'replay', 'fg-k fg-c');

    body += txt(14, 164, 'log append-only', 'fg-num');

    el.innerHTML = svg('Comandos generan log inmutable que reconstruye el estado por replay', body);
  };

  F['ch11-joins'] = function (el) {
    let body = '';
    // Panel 1: stream-stream
    body += bg(8, 10, 108, 170, 10);
    body += txt(62, 28, 'stream–stream', 'fg-k fg-c');
    body += box(16, 38, 92, 76, 'ghost', 8);
    body += txt(62, 54, 'búsquedas', 'fg-s fg-c');
    [24, 46, 68].forEach(x => { body += `<rect class="fg-bar soft" x="${x}" y="60" width="18" height="7" rx="2"/>`; });
    body += `<rect class="fg-bar" x="46" y="60" width="18" height="7" rx="2"/>`;
    body += txt(62, 86, 'clics', 'fg-s fg-c');
    [24, 46, 68].forEach(x => { body += `<rect class="fg-bar dim" x="${x}" y="92" width="18" height="7" rx="2"/>`; });
    body += `<rect class="fg-bar ok" x="68" y="92" width="18" height="7" rx="2"/>`;
    body += arrow(62, 114, 62, 134, 'ok');
    body += `<circle cx="62" cy="151" r="16" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.3"/>`;
    // Símbolo de join (bowtie geométrico)
    body += `<polygon points="55,145 62,151 55,157" fill="none" stroke="var(--sage-ink)" stroke-width="1.3"/>`;
    body += `<polygon points="69,145 62,151 69,157" fill="none" stroke="var(--sage-ink)" stroke-width="1.3"/>`;

    // Panel 2: stream-table
    body += bg(126, 10, 108, 170, 10);
    body += txt(180, 28, 'stream–table', 'fg-k fg-c');
    body += box(134, 42, 42, 34, 'hot', 6);
    [142, 155, 168].forEach(cx => { body += `<circle class="fg-dot" cx="${cx}" cy="59" r="3"/>`; });
    body += txt(155, 92, 'clics', 'fg-s fg-c');

    body += box(184, 42, 42, 34, 'dim', 6);
    body += ln(186, 53, 224, 53, 'thin') + ln(186, 64, 224, 64, 'thin');
    body += txt(205, 92, 'perfil', 'fg-s fg-c');

    body += arrow(155, 98, 174, 130, 'hot');
    body += arrow(205, 98, 186, 130, 'ok');
    body += box(134, 132, 92, 36, 'ok', 8);
    body += txt(180, 154, 'enriquecido', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    // Panel 3: table-table
    body += bg(244, 10, 108, 170, 10);
    body += txt(298, 28, 'table–table', 'fg-k fg-c');
    [252, 302].forEach(tx => {
      body += box(tx, 44, 42, 40, 'dim', 6);
      body += `<rect class="fg-bar dim" x="${tx + 4}" y="48" width="34" height="5" rx="1.5"/>`;
      body += ln(tx + 4, 61, tx + 38, 61, 'thin') + ln(tx + 4, 72, tx + 38, 72, 'thin');
    });
    body += arrow(273, 84, 291, 124, 'ok');
    body += arrow(323, 84, 305, 124, 'ok');
    body += box(252, 126, 92, 42, 'ok', 8);
    body += txt(298, 144, 'vista', 'fg-s fg-c', 'fill="var(--sage-ink)"');
    body += txt(298, 159, 'materializada', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    el.innerHTML = svg('Tres tipos de joins: stream-stream, stream-table y table-table', body);
  };

  /* ================================================================
   * CAPÍTULO 12 · El futuro de los sistemas
   * ================================================================ */

  F['ch12-unbundle'] = function (el) {
    let body = '';
    // Monolito DB a la izquierda
    body += box(8, 14, 70, 128, 'dim', 10);
    body += txt(43, 33, 'DB', 'fg-t fg-c');
    body += box(15, 42, 56, 26, 'hot', 6);
    body += txt(43, 59, 'log', 'fg-s fg-c', 'fill="var(--accent-ink)"');
    body += box(15, 74, 56, 26, '', 6);
    body += txt(43, 91, 'índice', 'fg-s fg-c');
    body += box(15, 106, 56, 26, 'ok', 6);
    body += txt(43, 123, 'vista', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    // Flecha de desagregación
    body += arrow(80, 78, 100, 78);

    // Fuente única: log de eventos
    body += box(102, 44, 96, 68, 'hot', 10);
    body += txt(150, 75, 'log de eventos', 'fg-s fg-c', 'fill="var(--accent-ink)"');
    [114, 134, 154, 174].forEach(rx => {
      body += `<rect class="fg-bar" x="${rx}" y="89" width="14" height="8" rx="2"/>`;
    });

    // 4 derivados a la derecha
    const derived = [
      { y: 14, label: 'índice de búsqueda' },
      { y: 48, label: 'caché' },
      { y: 82, label: 'warehouse' },
      { y: 116, label: 'consulta' }
    ];
    derived.forEach(d => {
      const cy = d.y + 13;
      body += pathArrow(`M198,78 C214,78 214,${cy} 226,${cy}`, 231, cy, 0, 'ok');
      body += box(232, d.y, 120, 26, 'ok', 7);
      body += txt(292, d.y + 17, d.label, 'fg-s fg-c', 'fill="var(--sage-ink)"');
    });

    // Pie
    body += bg(14, 154, 332, 26, 9);
    body += txt(180, 171, 'misma fuente, derivados reconstruibles', 'fg-s fg-c');

    el.innerHTML = svg('Base desagregada en un log alimentando cuatro vistas derivadas', body);
  };

  F['ch12-e2e'] = function (el) {
    let body = '';
    // Tres capas en cascada
    body += box(12, 20, 74, 72, '', 9);
    body += txt(49, 48, 'app', 'fg-t fg-c');
    body += `<circle cx="49" cy="72" r="10" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.3"/>`;
    body += txt(49, 76, '✗', 'fg-t fg-c', 'fill="var(--danger)"');

    body += box(122, 20, 114, 44, 'ok', 9);
    body += txt(179, 46, 'TCP checksum ✓', 'fg-s fg-c', 'fill="var(--sage-ink)"');

    body += box(270, 20, 78, 72, 'bad', 9);
    body += txt(309, 46, 'disco', 'fg-t fg-c');
    body += box(276, 58, 66, 24, 'bad', 6);
    body += txt(309, 74, 'corrupto', 'fg-k fg-c', 'fill="var(--danger)"');

    // Flujo de ida (verde)
    body += arrow(86, 40, 120, 40, 'ok');
    body += arrow(236, 40, 268, 40, 'ok');

    // Lectura corrupta que cruza con checksum verde pero llega mal
    body += pathArrow('M270,76 C220,98 138,98 92,78', 87, 76, -158, 'bad');
    body += `<circle cx="179" cy="91" r="7" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.2"/>`;
    body += checkIcon(179, 91, 3.8, 'var(--sage-ink)');
    body += txt(179, 118, 'checksum ✓ · llega mal ✗', 'fg-s fg-c', 'fill="var(--danger)"');

    // Parche OK inferior
    body += box(20, 140, 320, 36, 'ok', 9);
    body += checkIcon(40, 158, 6, 'var(--sage-ink)');
    body += txt(188, 162, 'request-id + verificación al leer', 'fg-m fg-c', 'fill="var(--sage-ink)"');

    el.innerHTML = svg('Bit corrupto cruza TCP y exige verificación extremo a extremo', body);
  };

  F['ch12-feedback'] = function (el) {
    let body = '';
    // Icono de persona simple en el borde izquierdo
    body += bg(8, 72, 34, 46, 10);
    body += personIcon(25, 92, 5.5);
    body += ln(42, 95, 54, 95, 'dash thin');

    // Cuatro cajas del ciclo
    body += box(146, 12, 114, 32, 'warn', 8);
    body += txt(203, 32, 'puntaje bajo', 'fg-t fg-c', 'fill="var(--warn)"');

    body += box(260, 79, 92, 32, 'hot', 8);
    body += txt(306, 99, 'sin empleo', 'fg-t fg-c', 'fill="var(--accent-ink)"');

    body += box(146, 146, 114, 32, 'bad', 8);
    body += txt(203, 166, 'sin ingresos', 'fg-t fg-c', 'fill="var(--danger)"');

    body += box(54, 79, 96, 32, 'bad', 8);
    body += txt(102, 99, 'peor puntaje', 'fg-t fg-c', 'fill="var(--danger)"');

    // Flechas curvas horarias
    body += pathArrow('M260,28 C294,28 306,48 306,74', 306, 78, 90, 'hot');
    body += pathArrow('M306,111 C306,142 292,162 265,162', 261, 162, 180, 'bad');
    body += pathArrow('M146,162 C114,162 102,142 102,116', 102, 112, -90, 'bad');
    body += pathArrow('M102,79 C102,48 116,28 141,28', 145, 28, 0, 'bad');

    // Texto central
    body += txt(205, 91, 'la predicción', 'fg-s fg-c');
    body += txt(205, 107, 'fabrica el dato', 'fg-s fg-c');

    el.innerHTML = svg('Bucle de retroalimentación entre puntaje de crédito, empleo e ingresos', body);
  };

  F['ch12-privacy'] = function (el) {
    let body = '';
    // Persona simple a la izquierda
    body += `<circle cx="42" cy="90" r="28" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.2"/>`;
    body += personIcon(42, 88, 7.5);

    // Etiquetas que salen de la persona
    const tags = [
      { y: 26, label: 'nombre' },
      { y: 76, label: 'compras' },
      { y: 126, label: 'ubicación' }
    ];
    tags.forEach(t => {
      const cy = t.y + 14;
      body += pathArrow(`M70,90 C84,90 84,${cy} 96,${cy}`, 101, cy, 0);
      body += box(102, t.y, 82, 28, '', 14);
      body += txt(143, t.y + 18, t.label, 'fg-m fg-c');
    });

    // Separador sutil
    body += ln(200, 18, 200, 172, 'dash thin');

    // Tres chips de principios (ok)
    const rules = [
      { y: 18, label: 'finalidad' },
      { y: 56, label: 'consentimiento' },
      { y: 94, label: 'minimizar' }
    ];
    rules.forEach(r => {
      body += box(216, r.y, 134, 28, 'ok', 14);
      body += checkIcon(234, r.y + 14, 5, 'var(--sage-ink)');
      body += txt(248, r.y + 18, r.label, 'fg-s', 'fill="var(--sage-ink)"');
    });

    // Chip tachado «sin consentimiento»
    body += box(216, 140, 134, 28, 'bad', 14);
    body += txt(283, 158, 'sin consentimiento', 'fg-s fg-c', 'fill="var(--danger)"');
    body += ln(228, 154, 338, 154, 'bad');

    el.innerHTML = svg('Persona vinculada a datos personales y principios de privacidad', body);
  };
})();
