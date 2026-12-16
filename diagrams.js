// DDIA · visuales interactivas (12 capítulos)
// Sin dependencias externas; funciona en file:// y respeta prefers-reduced-motion.
// Cada DDIA.diagrams.chN(root) monta el visual en root y devuelve cleanup().
(function () {
  'use strict';
  window.DDIA = window.DDIA || {};
  const D = (DDIA.diagrams = DDIA.diagrams || {});
  const SVGNS = 'http://www.w3.org/2000/svg';

  const isRM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fmt = (n, d) => n.toFixed(d === undefined ? 1 : d).replace('.', ',');
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  function setGroupPressed(container, activeBtn) {
    container.querySelectorAll('button').forEach(btn => {
      const on = btn === activeBtn;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function arrowDefs(prefix) {
    const colors = [
      ['line', 'var(--line-2)'],
      ['accent', 'var(--accent)'],
      ['sage', 'var(--sage)'],
      ['blue', 'var(--blue)'],
      ['warn', 'var(--warn)'],
      ['danger', 'var(--danger)']
    ];
    return `<defs>${colors.map(([k, col]) =>
      `<marker id="${prefix}-arr-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M1,1.5 L8.5,5 L1,8.5 z" fill="${col}"/>
      </marker>`).join('')}</defs>`;
  }

  /* =========================================================================
   * ch1 · La cola se amplifica (ligero · evoluciona)
   * Cascada de N spans en paralelo + grilla 10x10 de 100 peticiones
   * ========================================================================= */
  D.ch1 = function (root) {
    root.innerHTML = `
      <div class="d-controls">
        <label class="d-field"><span>Servidores en paralelo (N)</span>
          <span class="row"><input id="c1n" type="range" min="1" max="20" value="3"><output for="c1n">3</output></span></label>
        <label class="d-field"><span>Llamadas lentas (p)</span>
          <span class="row"><input id="c1p" type="range" min="1" max="20" value="5"><output for="c1p">5 %</output></span></label>
        <button type="button" class="btn sm" id="c1roll">Simular 100 peticiones</button>
      </div>
      <div class="d-stage" id="c1cascade"></div>
      <div class="v-c1-bottom">
        <div class="v-grid10" id="c1grid" aria-hidden="true"></div>
        <div class="v-c1-meta">
          <div class="d-stat">
            <div class="d-big" id="c1big">14 %</div>
            <div class="lbl">de las peticiones esperan al menos a un servidor lento</div>
          </div>
          <div class="mono" id="c1sample" style="color:var(--ink-2)"></div>
          <div class="d-legend">
            <span><i class="sw" style="background:var(--sage-soft);border:1px solid var(--sage)"></i>rápida</span>
            <span><i class="sw" style="background:var(--accent)"></i>tocó un lento (10×10 = 100)</span>
          </div>
        </div>
      </div>
      <div class="d-readout" id="c1out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    const nEl = q('#c1n'), pEl = q('#c1p');
    const grid = q('#c1grid');
    grid.innerHTML = '<i></i>'.repeat(100);
    const cells = Array.from(grid.children);

    function prob(p, n) { return 1 - Math.pow(1 - p, n); }

    function renderCascade(n) {
      const slowIdx = Math.floor(Math.random() * n);
      const slowMs = 295 + Math.floor(Math.random() * 45); // 295-339 ms
      const spans = [];
      for (let i = 0; i < n; i++) {
        spans.push(i === slowIdx ? slowMs : 28 + Math.floor(Math.random() * 42));
      }
      const x0 = 76, maxMs = 400, barArea = 470;
      const toW = ms => Math.max(8, Math.round((ms / maxMs) * barArea));
      const rowPitch = n <= 6 ? 17 : n <= 12 ? 12 : 9;
      const barH = n <= 6 ? 11 : n <= 12 ? 8 : 6;
      const topY = 22;
      const spansEndY = topY + n * rowPitch;
      const totalY = spansEndY + 9;
      const svgH = totalY + 26;
      const maxX = x0 + toW(slowMs);

      let ticks = '';
      [0, 100, 200, 300, 400].forEach(ms => {
        const x = x0 + toW(ms);
        ticks += `<line x1="${x}" y1="20" x2="${x}" y2="${totalY + 20}" stroke="var(--line)" stroke-width="1"/>
          <text x="${x}" y="14" text-anchor="middle" class="t-tiny t-mono">${ms} ms</text>`;
      });

      let rows = '';
      for (let i = 0; i < n; i++) {
        const y = topY + i * rowPitch;
        const ms = spans[i];
        const w = toW(ms);
        const isSlow = i === slowIdx;
        const showLabel = n <= 10 || i === 0 || i === n - 1 || isSlow;
        if (showLabel) {
          rows += `<text x="${x0 - 8}" y="${y + barH - 1}" text-anchor="end" class="${isSlow ? 't-mono t-accent t-strong' : 't-tiny t-mono'}">S${i + 1}</text>`;
        }
        rows += `<rect x="${x0}" y="${y}" width="${w}" height="${barH}" rx="3"
          fill="${isSlow ? 'var(--accent)' : 'var(--sage-soft)'}"
          stroke="${isSlow ? 'var(--accent)' : 'var(--sage)'}" stroke-width="1"/>`;
        if (isSlow) {
          rows += `<text x="${x0 + w + 8}" y="${y + barH}" class="t-mono t-accent t-strong">${ms} ms · esta manda</text>`;
        } else if (n <= 8) {
          rows += `<text x="${x0 + w + 6}" y="${y + barH - 1}" class="t-tiny t-mono">${ms} ms</text>`;
        }
      }

      const guide = `<line x1="${maxX}" y1="${topY}" x2="${maxX}" y2="${totalY + 18}" stroke="var(--accent)" stroke-width="1.3" stroke-dasharray="4 4"/>`;
      const totalBar = `
        <line x1="12" y1="${spansEndY + 5}" x2="628" y2="${spansEndY + 5}" stroke="var(--line)" stroke-width="1"/>
        <text x="${x0 - 8}" y="${totalY + 13}" text-anchor="end" class="t-strong">Total</text>
        <rect x="${x0}" y="${totalY}" width="${toW(slowMs)}" height="18" rx="4"
          fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
        <text x="${x0 + 8}" y="${totalY + 13}" class="t-mono t-accent t-strong">máx. = ${slowMs} ms (no la suma)</text>`;

      q('#c1cascade').innerHTML = `
        <svg viewBox="0 0 640 ${svgH}" role="img" aria-label="Cascada de ${n} llamadas en paralelo: el span lento de ${slowMs} ms fija la latencia total">
          ${ticks}${rows}${guide}${totalBar}
        </svg>`;
    }

    function simulate() {
      const n = Number(nEl.value);
      const p = Number(pEl.value) / 100;
      nEl.nextElementSibling.textContent = String(n);
      pEl.nextElementSibling.textContent = Math.round(p * 100) + ' %';

      const qProb = prob(p, n);
      let slowCount = 0;
      cells.forEach(cell => {
        const hit = Math.random() < qProb;
        if (hit) slowCount += 1;
        cell.classList.toggle('slow', hit);
      });

      renderCascade(n);
      q('#c1big').textContent = Math.round(qProb * 100) + ' %';
      q('#c1sample').textContent = `Muestra actual: ${slowCount} de 100 tocaron un servidor lento.`;

      const formula = `1 − (1 − ${fmt(p, 2)})^${n} = ${fmt(qProb * 100, 1)} %`;
      const msg = n >= 5
        ? `Con ${n} servidores en paralelo, la petición espera al más lento: cada salto extra multiplica la probabilidad de caer en la cola (p99).`
        : n === 1
          ? `Con 1 servidor, tu cola es exactamente p (${Math.round(p * 100)} %). Sube N y verás cómo una sola llamada lenta domina el total.`
          : `Con ${n} servidores en paralelo basta que uno se retrase para alargar toda la petición; el total es el máximo, no el promedio.`;
      q('#c1out').innerHTML = `<b>${formula}</b> — ${msg}`;
    }

    nEl.addEventListener('input', simulate);
    pEl.addEventListener('input', simulate);
    q('#c1roll').onclick = simulate;
    simulate();

    return () => {};
  };

  /* =========================================================================
   * ch2 · Un CV, dos modelos (referencia · reemplaza)
   * Documento JSON y tablas normalizadas siempre lado a lado
   * ========================================================================= */
  D.ch2 = function (root) {
    root.innerHTML = `
      <div class="d-row" role="group" aria-label="Operación a comparar" id="c2ops">
        <button type="button" class="btn sm on" data-op="read" aria-pressed="true">Leer el CV</button>
        <button type="button" class="btn sm" data-op="rename" aria-pressed="false">Renombrar la empresa Acme</button>
      </div>
      <div class="v-cv-grid">
        <div class="v-cv-pane" id="c2doc">
          <div class="v-cv-head">
            <h4>Documento (JSON)</h4>
            <span class="pill" id="c2docBadge"></span>
          </div>
          <pre class="json" id="c2json"></pre>
          <p class="v-cv-sub" id="c2docSub"></p>
        </div>
        <div class="v-cv-pane" id="c2rel">
          <div class="v-cv-head">
            <h4>Relacional (tablas)</h4>
            <span class="pill" id="c2relBadge"></span>
          </div>
          <div class="v-cv-tables" id="c2tables"></div>
          <p class="v-cv-sub" id="c2relSub"></p>
        </div>
      </div>
      <div class="d-readout" id="c2out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let op = 'read';

    function render() {
      const isRead = op === 'read';
      const coName = isRead ? 'Acme' : 'Acme Cloud';

      q('#c2doc').className = 'v-cv-pane ' + (isRead ? 'is-ok' : 'is-warn');
      q('#c2rel').className = 'v-cv-pane ' + (isRead ? '' : 'is-ok');

      const docBadge = q('#c2docBadge');
      docBadge.className = 'pill ' + (isRead ? 'ok' : 'bad');
      docBadge.textContent = isRead ? '1 lectura' : '1.000 documentos a reescribir';

      const relBadge = q('#c2relBadge');
      relBadge.className = 'pill ' + (isRead ? 'warn' : 'ok');
      relBadge.textContent = isRead ? '4 tablas + JOIN' : '1 fila';

      q('#c2json').innerHTML = `{
  <span class="k">"id"</span>: <span class="n">1</span>, <span class="k">"nombre"</span>: <span class="s">"Ana"</span>,
  <span class="k">"puestos"</span>: [
<span class="v-jline${isRead ? '' : ' is-hit'}">    { <span class="k">"empresa"</span>: <span class="s">"${coName}"</span>,</span>      <span class="k">"rol"</span>: <span class="s">"Backend"</span>, <span class="k">"desde"</span>: <span class="n">2022</span> },
    { <span class="k">"empresa"</span>: <span class="s">"Globex"</span>,
      <span class="k">"rol"</span>: <span class="s">"SRE"</span>, <span class="k">"años"</span>: <span class="s">"2020–22"</span> }
  ],
  <span class="k">"estudios"</span>: [
    { <span class="k">"escuela"</span>: <span class="s">"UNC"</span>,
      <span class="k">"título"</span>: <span class="s">"Sistemas"</span>, <span class="k">"hasta"</span>: <span class="n">2020</span> }
  ]
}`;

      q('#c2docSub').textContent = isRead
        ? 'Localidad: el CV entero vive junto en un solo documento.'
        : 'Sin FK: el nombre «Acme» está copiado dentro de 1.000 CV distintos.';

      const clsOther = isRead ? 'is-join' : 'is-dim';
      const clsEmp = isRead ? 'is-join' : 'is-hit';
      q('#c2tables').innerHTML = `
        <div class="tbl-wrap ${clsOther}"><div class="v-scroll-x"><table class="tbl">
          <tr><th>personas</th><th>id</th><th>nombre</th></tr>
          <tr><td></td><td class="fk">1</td><td>Ana</td></tr>
        </table></div></div>
        <div class="tbl-wrap ${clsEmp}"><div class="v-scroll-x"><table class="tbl">
          <tr><th>empresas</th><th>id</th><th>nombre</th></tr>
          <tr class="${isRead ? '' : 'is-row-hit'}"><td></td><td class="fk">10</td><td>${coName}</td></tr>
          <tr><td></td><td class="fk">11</td><td>Globex</td></tr>
        </table></div></div>
        <div class="tbl-wrap ${clsOther}"><div class="v-scroll-x"><table class="tbl">
          <tr><th>puestos</th><th>persona_id</th><th>empresa_id</th><th>rol</th><th>años</th></tr>
          <tr><td></td><td class="fk">1</td><td class="fk">10</td><td>Backend</td><td>2022–</td></tr>
          <tr><td></td><td class="fk">1</td><td class="fk">11</td><td>SRE</td><td>2020–22</td></tr>
        </table></div></div>
        <div class="tbl-wrap ${clsOther}"><div class="v-scroll-x"><table class="tbl">
          <tr><th>estudios</th><th>persona_id</th><th>escuela</th><th>título</th></tr>
          <tr><td></td><td class="fk">1</td><td>UNC</td><td>Lic. Sistemas (2020)</td></tr>
        </table></div></div>`;

      q('#c2relSub').textContent = isRead
        ? 'Para armar el CV hay que juntar personas, puestos, empresas y estudios.'
        : 'Todos los puestos apuntan a empresa_id = 10: basta actualizar esa única fila.';

      q('#c2out').innerHTML = isRead
        ? '<b>Documento:</b> leer es barato, cambiar un hecho compartido es caro. <span class="verdict">Relacional: cada hecho vive una vez, leer junta piezas con JOIN.</span>'
        : '<b>Relacional:</b> cada hecho vive una vez, leer junta piezas con JOIN. <span class="verdict">Documento: leer es barato, cambiar un hecho compartido es caro (renombrar Acme en 1.000 CV exige 1.000 reescrituras).</span>';
    }

    const opsEl = q('#c2ops');
    opsEl.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        op = btn.dataset.op;
        setGroupPressed(opsEl, btn);
        render();
      };
    });
    render();
    return () => {};
  };

  /* =========================================================================
   * ch3 · LSM-tree vs. B-tree (memorable · reemplaza)
   * Simulación con I/O real, WAL, flush, Bloom, compactación y page split
   * ========================================================================= */
  D.ch3 = function (root) {
    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c3mode" role="group" aria-label="Familia de motor" style="margin:0">
          <button type="button" data-m="lsm" class="on" aria-pressed="true">LSM-tree</button>
          <button type="button" data-m="bt" aria-pressed="false">B-tree</button>
        </div>
        <div class="d-row" style="margin:0">
          <button type="button" class="btn sm" id="c3write">Escribir clave</button>
          <button type="button" class="btn sm" id="c3search">Buscar clave</button>
          <button type="button" class="btn sm" id="c3compact">Compactar</button>
          <button type="button" class="btn sm" id="c3reset">Reiniciar</button>
        </div>
      </div>
      <div class="d-stage" id="c3stage"></div>
      <div class="d-readout" id="c3out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let mode = 'lsm';
    let timers = [];
    let disposed = false;

    function later(fn, ms) {
      if (isRM()) { if (!disposed) fn(); return; }
      const id = setTimeout(() => { if (!disposed) fn(); }, ms);
      timers.push(id);
    }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    const LSM_WRITES = [
      { k: 'k25', v: 'v1' },
      { k: 'k12', v: 'v2' },
      { k: 'k68', v: 'v1' },
      { k: 'k40', v: 'v2' },
      { k: 'k09', v: 'v1' },
      { k: 'k53', v: 'v1' },
      { k: 'k25', v: 'v3' },
      { k: 'k71', v: 'v1' },
      { k: 'k12', v: 'v3' }
    ];
    const BT_WRITES = [31, 44, 11, 67, 17, 29, 82];

    let lsm, bt;

    function resetLsm() {
      lsm = {
        wal: [],
        mem: [],
        ssts: [{ id: 'SST1', entries: [{ k: 'k12', v: 'v1' }, { k: 'k40', v: 'v1' }], compacted: false }],
        nextSst: 2,
        wIdx: 0,
        sIdx: 0,
        writes: 0,
        ioW: 0,
        ioR: 0,
        hl: {},
        sstTags: {},
        msg: 'Listo. Pulsa <b>Escribir clave</b> (3 escrituras llenan la memtable y disparan flush) o <b>Buscar clave</b>.'
      };
    }

    function resetBt() {
      bt = {
        rootKeys: [20, 50],
        leaves: [
          { range: '1–19', min: 1, max: 19, keys: [8, 14] },
          { range: '20–49', min: 20, max: 49, keys: [25, 38] },
          { range: '50–99', min: 50, max: 99, keys: [60, 74] }
        ],
        splitDone: false,
        wal: 'listo (sin escrituras)',
        wIdx: 0,
        sIdx: 0,
        ioW: 0,
        ioR: 0,
        hlRoot: '',
        hlWal: '',
        hlLeaves: {},
        activeEdge: -1,
        edgeCls: 'accent',
        msg: 'Listo. Pulsa <b>Escribir clave</b> (la 2.ª escritura llena la hoja central y hace split) o <b>Buscar clave</b>.'
      };
    }

    function renderLsm() {
      const s = lsm;
      const compactBtn = q('#c3compact');
      compactBtn.hidden = false;
      compactBtn.disabled = s.ssts.length < 2;
      compactBtn.classList.toggle('v-warn-btn', s.ssts.length >= 2);

      const memText = s.mem.length
        ? s.mem.map(e => `${e.k}:${e.v}`).join(' · ')
        : '(vacía)';
      const walText = s.wal.length
        ? s.wal.slice(-3).map(e => `${e.k}:${e.v}`).join(' → ')
        : '(esperando append)';

      const visibleSsts = s.ssts.slice(0, 4);
      let sstSvg = '';
      visibleSsts.forEach((st, idx) => {
        const y = 26 + idx * 54;
        const cls = s.hl['sst-' + st.id] || (st.compacted ? 'sage' : '');
        const tag = s.sstTags[st.id] || (idx === 0 ? 'más nueva' : st.compacted ? 'compactada' : 'inmutable');
        const tagCls = tag.includes('Bloom') ? 't-sage' : tag.includes('leída') || tag.includes('hallada') ? 't-accent' : 't-tiny';
        const preview = st.entries.map(e => `${e.k}:${e.v}`).join(', ');
        const shortPrev = preview.length > 34 ? preview.slice(0, 32) + '…' : preview;
        sstSvg += `
          <g class="d-node ${cls}">
            <rect x="318" y="${y}" width="306" height="46" rx="10"/>
            <text x="330" y="${y + 19}" class="t-strong">${esc(st.id)}</text>
            <text x="612" y="${y + 19}" text-anchor="end" class="t-mono ${tagCls}">${esc(tag)}</text>
            <text x="330" y="${y + 36}" class="t-mono t-muted">${esc(shortPrev)}</text>
          </g>`;
      });

      const flushCls = s.hl.flush ? 'accent' : 'line';
      const flushMarker = s.hl.flush ? 'c3-arr-accent' : 'c3-arr-line';

      q('#c3stage').innerHTML = `
        <svg viewBox="0 0 640 250" role="img" aria-label="LSM-tree: memtable en RAM, WAL secuencial y pila de SSTables en disco">
          ${arrowDefs('c3')}
          <text x="16" y="16" class="t-tiny t-mono">MEMORIA (RAM)</text>
          <g class="d-node ${s.hl.mem || ''}">
            <rect x="16" y="26" width="232" height="92" rx="10"/>
            <text x="28" y="47" class="t-strong">Memtable</text>
            <text x="236" y="47" text-anchor="end" class="t-mono ${s.mem.length === 3 ? 't-accent t-strong' : 't-muted'}">${s.mem.length}/3 claves</text>
            <text x="28" y="67" class="t-muted">ordenada por clave</text>
            <text x="28" y="92" class="t-mono">${esc(memText)}</text>
          </g>

          <text x="16" y="142" class="t-tiny t-mono">DISCO · LOG SECUENCIAL</text>
          <g class="d-node ${s.hl.wal || ''}">
            <rect x="16" y="152" width="232" height="84" rx="10"/>
            <text x="28" y="174" class="t-strong">WAL / Log</text>
            <text x="236" y="174" text-anchor="end" class="t-tiny">append-only</text>
            <text x="28" y="194" class="t-muted">recuperación ante caída</text>
            <text x="28" y="217" class="t-mono">${esc(walText)}</text>
          </g>

          <line class="line dash ${s.hl.flush ? 'accent' : ''}" x1="250" y1="68" x2="310" y2="52" marker-end="url(#${flushMarker})"/>
          <text x="281" y="48" text-anchor="middle" class="t-tiny ${s.hl.flush ? 't-accent t-strong' : ''}">flush</text>

          <text x="318" y="16" class="t-tiny t-mono">DISCO · SSTABLES (MÁS NUEVA ARRIBA)</text>
          ${sstSvg}
        </svg>`;

      q('#c3out').innerHTML = `${s.msg}
        <div class="v-io-line">
          <span>I/O escritura: <b>${s.ioW}</b></span>
          <span>I/O lectura: <b>${s.ioR}</b></span>
          <span>SSTables en disco: <b>${s.ssts.length}</b></span>
        </div>`;
    }

    function renderBt() {
      const s = bt;
      q('#c3compact').hidden = true;

      const nLeaves = s.leaves.length;
      const leafW = nLeaves === 3 ? 186 : 144;
      const gap = nLeaves === 3 ? 21 : 10;
      const startX = nLeaves === 3 ? 20 : 16;

      let edgesSvg = '', leavesSvg = '';
      s.leaves.forEach((lf, idx) => {
        const lx = startX + idx * (leafW + gap);
        const cx = lx + leafW / 2;
        const rootAnchorX = 240 + (idx / Math.max(1, nLeaves - 1)) * 160;
        const isEdgeActive = s.activeEdge === idx || s.activeEdge === -2;
        const eCls = isEdgeActive ? s.edgeCls : '';
        edgesSvg += `<line class="line ${eCls}" x1="${rootAnchorX}" y1="58" x2="${cx}" y2="96"/>`;

        const cls = s.hlLeaves[idx] || '';
        const keysStr = lf.keys.join(', ');
        leavesSvg += `
          <g class="d-node ${cls}">
            <rect x="${lx}" y="98" width="${leafW}" height="74" rx="10"/>
            <text x="${cx}" y="119" text-anchor="middle" class="t-strong">Hoja ${esc(lf.range)}</text>
            <text x="${cx}" y="138" text-anchor="middle" class="t-mono">[ ${esc(keysStr)} ]</text>
            <text x="${cx}" y="158" text-anchor="middle" class="t-tiny">${lf.keys.length}/3 · pág. 4 KB</text>
          </g>`;
      });

      const rootLabel = `[ ${s.rootKeys.join(' | ')} ]`;
      q('#c3stage').innerHTML = `
        <svg viewBox="0 0 640 250" role="img" aria-label="B-tree: página raíz, hojas de 4 KB y WAL">
          ${arrowDefs('c3b')}
          <g class="d-node ${s.hlRoot}">
            <rect x="180" y="12" width="280" height="46" rx="10"/>
            <text x="320" y="31" text-anchor="middle" class="t-strong">Raíz (página 4 KB)</text>
            <text x="320" y="48" text-anchor="middle" class="t-mono">separadores ${esc(rootLabel)}</text>
          </g>
          ${edgesSvg}
          ${leavesSvg}
          <g class="d-node ${s.hlWal}">
            <rect x="16" y="190" width="346" height="48" rx="10"/>
            <text x="28" y="210" class="t-strong">WAL (redo log)</text>
            <text x="350" y="210" text-anchor="end" class="t-tiny">antes de la página</text>
            <text x="28" y="227" class="t-mono t-muted">${esc(s.wal)}</text>
          </g>
          <g class="d-node soft">
            <rect x="378" y="190" width="246" height="48" rx="10"/>
            <text x="390" y="210" class="t-strong">Regla B-tree</text>
            <text x="390" y="227" class="t-tiny">modifica en sitio · altura fija (2 saltos)</text>
          </g>
        </svg>`;

      q('#c3out').innerHTML = `${s.msg}
        <div class="v-io-line">
          <span>I/O escritura: <b>${s.ioW}</b></span>
          <span>I/O lectura: <b>${s.ioR}</b></span>
          <span>Hojas: <b>${s.leaves.length}</b></span>
        </div>`;
    }

    function render() {
      if (mode === 'lsm') renderLsm(); else renderBt();
    }

    function lsmWrite() {
      clearTimers();
      const s = lsm;
      const item = LSM_WRITES[s.wIdx % LSM_WRITES.length];
      s.wIdx += 1;
      s.writes += 1;
      s.wal.push(item);
      const existing = s.mem.find(e => e.k === item.k);
      if (existing) existing.v = item.v;
      else {
        s.mem.push({ k: item.k, v: item.v });
        s.mem.sort((a, b) => a.k.localeCompare(b.k));
      }
      s.ioW += 1; // sequential append to WAL
      s.hl = { wal: 'accent', mem: 'accent' };
      s.sstTags = {};
      s.msg = `<b>Escribir ${item.k}=${item.v}:</b> +1 al log (secuencial) +1 a memtable en RAM; sin tocar SSTables todavía.`;
      render();

      if (s.mem.length >= 3) {
        later(() => {
          const id = 'SST' + s.nextSst++;
          const flushed = s.mem.slice();
          s.ssts.unshift({ id, entries: flushed, compacted: false });
          if (s.ssts.length > 4) s.ssts.pop();
          s.mem = [];
          s.wal = [];
          s.ioW += 1; // sequential flush to new SSTable
          s.hl = { mem: 'soft', flush: true, ['sst-' + id]: 'accent' };
          s.sstTags = { [id]: 'recién volcada' };
          s.msg = `<b>Flush automático:</b> memtable llena (3/3) → volcada como <b>${id}</b> arriba de la pila (+1 I/O secuencial).` +
            (s.ssts.length >= 2 ? ' Ya puedes pulsar <b>Compactar</b> para fusionar SSTables.' : '');
          render();
        }, 320);
      }
    }

    function lsmSearch() {
      clearTimers();
      const s = lsm;
      // Pick informative targets: 0 -> key in oldest SST (shows Bloom skip on newer ones), 1 -> key in memtable (if any) or missing k99, 2 -> k99 (all Bloom miss)
      const oldest = s.ssts[s.ssts.length - 1];
      const oldestKey = oldest ? oldest.entries[oldest.entries.length - 1].k : 'k40';
      const targets = s.mem.length
        ? [oldestKey, s.mem[0].k, 'k99']
        : [oldestKey, 'k99', 'k12'];
      const target = targets[s.sIdx % targets.length];
      s.sIdx += 1;

      s.hl = {};
      s.sstTags = {};

      // Check memtable first
      const inMem = s.mem.find(e => e.k === target);
      if (inMem) {
        s.hl.mem = 'sage';
        s.msg = `<b>Buscar ${target}:</b> encontrada en memtable (${inMem.k}:${inMem.v}). <b>0 I/O de disco</b>.`;
        render();
        return;
      }

      // Walk SSTables newest -> oldest using Bloom filter simulation
      s.hl.mem = 'soft';
      let touched = 0;
      let skipped = 0;
      let foundIn = null;
      let foundVal = null;

      for (let i = 0; i < s.ssts.length; i++) {
        const st = s.ssts[i];
        const hit = st.entries.find(e => e.k === target);
        if (hit) {
          touched += 1;
          s.ioR += 1;
          s.hl['sst-' + st.id] = 'accent';
          s.sstTags[st.id] = `hallada (${hit.v})`;
          foundIn = st.id;
          foundVal = hit.v;
          break;
        } else {
          skipped += 1;
          s.hl['sst-' + st.id] = 'sage';
          s.sstTags[st.id] = 'Bloom: no está';
        }
      }

      if (foundIn) {
        s.msg = `<b>Buscar ${target}:</b> memtable vacía para esa clave; filtro de Bloom descartó ${skipped} archivo${skipped === 1 ? '' : 's'} y tocó <b>${touched} SSTable</b> (${foundIn} → ${foundVal}).`;
      } else {
        s.msg = `<b>Buscar ${target}:</b> no existe. Los filtros de Bloom descartaron las ${skipped} SSTables sin leer disco (<b>0 archivos tocados</b>).`;
      }
      render();
    }

    function lsmCompact() {
      clearTimers();
      const s = lsm;
      if (s.ssts.length < 2) return;
      const kCount = Math.min(2, s.ssts.length);
      const top = s.ssts.shift();
      const second = s.ssts.shift();
      // Merge keeping newest value on duplicate key
      const mergedMap = {};
      second.entries.forEach(e => { mergedMap[e.k] = e.v; });
      top.entries.forEach(e => { mergedMap[e.k] = e.v; });
      const mergedEntries = Object.keys(mergedMap).sort().map(k => ({ k, v: mergedMap[k] }));
      const removed = (top.entries.length + second.entries.length) - mergedEntries.length;

      const cid = 'SST' + s.nextSst++;
      s.ssts.unshift({ id: cid, entries: mergedEntries, compacted: true });
      s.ioR += kCount;
      s.ioW += kCount; // rewrite amplification
      s.hl = { ['sst-' + cid]: 'warn' };
      s.sstTags = { [cid]: removed > 0 ? `-${removed} dup · limpia` : 'fusionada' };
      s.msg = `<b>Compactar (${top.id} + ${second.id} → ${cid}):</b> se leen y reescriben ${kCount} SSTables (+${kCount} I/O lectura, +${kCount} I/O escritura)${removed > 0 ? `, descartando ${removed} versión vieja` : ''}. Cada dato se escribe varias veces (<b>amplificación de escritura</b>).`;
      render();
    }

    function btWrite() {
      clearTimers();
      const s = bt;
      const key = BT_WRITES[s.wIdx % BT_WRITES.length];
      s.wIdx += 1;

      // Find target leaf
      let idx = s.leaves.findIndex(lf => key >= lf.min && key <= lf.max);
      if (idx < 0) idx = s.leaves.length - 1;
      const lf = s.leaves[idx];

      s.hlRoot = '';
      s.hlWal = 'accent';
      s.hlLeaves = {};
      s.activeEdge = idx;
      s.edgeCls = 'accent';

      if (lf.keys.includes(key)) {
        s.ioW += 2;
        s.wal = `UPDATE k=${key} → hoja ${lf.range}`;
        s.hlLeaves[idx] = 'accent';
        s.msg = `<b>Escribir ${key} (actualización en sitio):</b> WAL + página hoja (<b>2 I/O</b>).`;
        render();
        return;
      }

      if (lf.keys.length < 3) {
        lf.keys.push(key);
        lf.keys.sort((a, b) => a - b);
        s.ioW += 2; // WAL + 1 leaf page
        s.wal = `INSERT k=${key} → hoja ${lf.range}`;
        s.hlLeaves[idx] = 'accent';
        const fullHint = lf.keys.length === 3 ? ' Hoja llena (3/3): la próxima escritura aquí provocará un split.' : '';
        s.msg = `<b>Escribir ${key}:</b> WAL + página en su sitio (<b>2 I/O</b>).${fullHint}`;
        render();
        return;
      }

      // Leaf is full -> Split! (cap at 4 leaves visually; if already 4 leaves, update existing)
      if (!s.splitDone && idx === 1) {
        const all = lf.keys.concat([key]).sort((a, b) => a - b); // [25, 31, 38, 44]
        const mid = all[2]; // 38 -> split at 35
        const splitPt = 35;
        const leftLeaf = { range: '20–34', min: 20, max: 34, keys: all.filter(x => x < splitPt) };
        const rightLeaf = { range: '35–49', min: 35, max: 49, keys: all.filter(x => x >= splitPt) };
        s.leaves.splice(idx, 1, leftLeaf, rightLeaf);
        s.rootKeys = [20, splitPt, 50];
        s.splitDone = true;
        s.ioW += 4; // WAL + 2 leaves + root
        s.wal = `SPLIT hoja 20–49 (k=${key}) + raíz`;
        s.hlRoot = 'warn';
        s.hlWal = 'accent';
        s.hlLeaves = { 1: 'accent', 2: 'warn' };
        s.activeEdge = -2;
        s.edgeCls = 'warn';
        s.msg = `<b>Escribir ${key} → Split de página:</b> la hoja 20–49 se llenó, se divide en dos y actualiza la raíz (<b>4 I/O</b>: WAL + 2 hojas + raíz). El árbol sigue balanceado.`;
        render();
        return;
      }

      // Otherwise overwrite oldest key in leaf to keep 4-leaf view readable
      lf.keys[lf.keys.length - 1] = key;
      lf.keys.sort((a, b) => a - b);
      s.ioW += 2;
      s.wal = `WRITE k=${key} → hoja ${lf.range}`;
      s.hlLeaves[idx] = 'accent';
      s.msg = `<b>Escribir ${key}:</b> WAL + página modificada en su sitio (<b>2 I/O</b>).`;
      render();
    }

    function btSearch() {
      clearTimers();
      const s = bt;
      const probes = [38, 60, 14, 25];
      const key = probes[s.sIdx % probes.length];
      s.sIdx += 1;
      const idx = s.leaves.findIndex(lf => key >= lf.min && key <= lf.max);
      const lf = s.leaves[Math.max(0, idx)];
      s.ioR += 2; // root + leaf
      s.hlRoot = 'sage';
      s.hlWal = '';
      s.hlLeaves = { [Math.max(0, idx)]: 'sage' };
      s.activeEdge = Math.max(0, idx);
      s.edgeCls = 'sage';
      s.msg = `<b>Buscar ${key}:</b> raíz → hoja ${lf.range} (<b>2 saltos de página · 2 I/O lectura</b>). Predecible, sin recorrer archivos viejos.`;
      render();
    }

    q('#c3mode').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        clearTimers();
        mode = btn.dataset.m;
        setGroupPressed(q('#c3mode'), btn);
        render();
      };
    });
    q('#c3write').onclick = () => { if (mode === 'lsm') lsmWrite(); else btWrite(); };
    q('#c3search').onclick = () => { if (mode === 'lsm') lsmSearch(); else btSearch(); };
    q('#c3compact').onclick = lsmCompact;
    q('#c3reset').onclick = () => {
      clearTimers();
      if (mode === 'lsm') resetLsm(); else resetBt();
      render();
    };

    resetLsm();
    resetBt();
    render();
    return () => { disposed = true; clearTimers(); };
  };

  /* =========================================================================
   * ch4 · Matriz de compatibilidad (referencia · evoluciona)
   * Matriz completa 5×3 visible + vista dinámica «en el cable»
   * ========================================================================= */
  D.ch4 = function (root) {
    const OK = 'ok', W = 'warn', NO = 'no';
    const changes = [
      {
        n: 'Añadir campo opcional (con default)',
        s: 'el caso normal de una evolución',
        json: [OK, 'sí', OK, 'sí', 'Sin esquema, nadie valida: la compatibilidad depende de tu código.'],
        pb: [OK, 'sí', OK, 'sí', 'Tag nuevo; el lector viejo ignora los campos que no conoce.'],
        avro: [OK, 'sí, con default', OK, 'sí', 'El default cubre a los datos viejos que no traen el campo.'],
        wire: {
          json: { cls: 'sage', l1: '{"id":1,"pais":"AR"}', l2: 'nombre viaja; lector ignora' },
          pb: { cls: 'sage', l1: 'tag 1: 1 | tag 4: "AR"', l2: 'tag 4 nuevo → viejo salta' },
          avro: { cls: 'sage', l1: '1 | "AR"  (sin tags)', l2: 'writer+reader usan default' }
        }
      },
      {
        n: 'Añadir campo obligatorio',
        s: 'el que rompe despliegues',
        json: [W, 'sí', W, 'sí', 'La base no valida, pero tus consumidores sí pueden exigirlo.'],
        pb: [NO, 'no', OK, 'sí', 'Datos viejos no lo traen: required revienta al leerlos. Evítalo.'],
        avro: [NO, 'no', OK, 'sí', 'Sin default, el lector nuevo no puede leer datos viejos.'],
        wire: {
          json: { cls: 'warn', l1: '{"id":1}  (falta campo)', l2: 'tu código decide si falla' },
          pb: { cls: 'danger', l1: 'tag 1: 1  (sin tag 4!)', l2: 'lector required → error' },
          avro: { cls: 'danger', l1: '1  (sin default)', l2: 'reader exige valor → error' }
        }
      },
      {
        n: 'Quitar un campo opcional',
        s: 'siempre que el lector tolere que falte',
        json: [OK, 'sí', OK, 'sí', 'El campo simplemente deja de estar.'],
        pb: [OK, 'sí', OK, 'sí', 'Borra el campo, pero reserva su tag: no lo reutilices para otro.'],
        avro: [W, 'con default', OK, 'sí', 'El default del lector viejo cubre los datos nuevos.'],
        wire: {
          json: { cls: 'sage', l1: '{"id":1}  (sin campo)', l2: 'deja de viajar en texto' },
          pb: { cls: 'sage', l1: 'tag 1: 1  (tag 3 libre)', l2: 'reserva tag 3, no reusar' },
          avro: { cls: 'warn', l1: '1  (reader viejo lee)', l2: 'viejo necesita default' }
        }
      },
      {
        n: 'Renombrar un campo',
        s: '¿el nombre es el contrato?',
        json: [W, 'sí', W, 'sí', 'Nada lo impide, pero tu código define el contrato: si lees "empresa", deja de existir.'],
        pb: [OK, 'sí', OK, 'sí', 'El nombre no viaja: el contrato son los tags.'],
        avro: [W, 'con alias', OK, 'sí', 'Hace falta declarar un alias en el esquema del lector.'],
        wire: {
          json: { cls: 'warn', l1: '{"org":"Acme"} ≠ empresa', l2: 'el nombre SÍ viaja' },
          pb: { cls: 'sage', l1: 'tag 3: "Acme"', l2: 'nombre no viaja · gratis' },
          avro: { cls: 'warn', l1: '"Acme" + alias empresa', l2: 'reader mapea con alias' }
        }
      },
      {
        n: 'Cambiar el tipo (int32 → int64)',
        s: 'cuidado con los truncamientos',
        json: [W, 'sí', W, 'sí', 'Cuidado con la precisión: JS parsea como float64.'],
        pb: [W, 'sí, con cuidado', W, 'sí', 'Mismo wire type (varint): el lector viejo trunca los valores grandes.'],
        avro: [NO, 'no', NO, 'no', 'La resolución de esquemas no permite cambiar el tipo sin más.'],
        wire: {
          json: { cls: 'warn', l1: '{"id":9007199254740993}', l2: 'float64 pierde precisión' },
          pb: { cls: 'warn', l1: 'tag 1: varint 64-bit', l2: 'lector int32 trunca bits' },
          avro: { cls: 'danger', l1: 'writer int64 ≠ reader', l2: 'incompatibilidad de tipo' }
        }
      }
    ];

    function badges(arr) {
      return `<div class="badges">
        <span class="badge ${arr[0]}">← atrás: ${arr[1]}</span>
        <span class="badge ${arr[2]}">adelante →: ${arr[3]}</span>
      </div>`;
    }

    root.innerHTML = `
      <div class="v-scroll-x">
        <table class="v-matrix" aria-label="Matriz de compatibilidad de cambios de esquema">
          <thead>
            <tr>
              <th>Cambio de esquema</th>
              <th>JSON</th>
              <th>Protobuf / Thrift</th>
              <th>Avro</th>
            </tr>
          </thead>
          <tbody id="c4tbody">
            ${changes.map((c, i) => `
              <tr class="v-mrow${i === 0 ? ' is-sel' : ''}" data-i="${i}">
                <td><button type="button" class="v-row-btn" data-i="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
                  <span>${esc(c.n)}</span><small>${esc(c.s)}</small>
                </button></td>
                <td>${badges(c.json)}</td>
                <td>${badges(c.pb)}</td>
                <td>${badges(c.avro)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="v-wire-wrap">
        <p class="v-wire-title" id="c4wireTitle">En el cable</p>
        <div class="d-stage" id="c4wire" style="margin-top:0"></div>
      </div>
      <div class="d-readout" id="c4out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);

    function select(idx) {
      const c = changes[idx];
      root.querySelectorAll('#c4tbody tr.v-mrow').forEach((tr, k) => {
        const on = k === idx;
        tr.classList.toggle('is-sel', on);
        const btn = tr.querySelector('button');
        if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      q('#c4wireTitle').textContent = `En el cable · ${c.n}`;
      const w = c.wire;
      q('#c4wire').innerHTML = `
        <svg viewBox="0 0 640 82" role="img" aria-label="Representación en el cable para ${esc(c.n)} en JSON, Protobuf y Avro">
          <g class="d-node ${w.json.cls}">
            <rect x="6" y="6" width="202" height="70" rx="10"/>
            <text x="16" y="24" class="t-strong">JSON (el nombre viaja)</text>
            <text x="16" y="44" class="t-mono">${esc(w.json.l1)}</text>
            <text x="16" y="63" class="t-tiny">${esc(w.json.l2)}</text>
          </g>
          <g class="d-node ${w.pb.cls}">
            <rect x="219" y="6" width="202" height="70" rx="10"/>
            <text x="229" y="24" class="t-strong">Protobuf (tags numéricos)</text>
            <text x="229" y="44" class="t-mono">${esc(w.pb.l1)}</text>
            <text x="229" y="63" class="t-tiny">${esc(w.pb.l2)}</text>
          </g>
          <g class="d-node ${w.avro.cls}">
            <rect x="432" y="6" width="202" height="70" rx="10"/>
            <text x="442" y="24" class="t-strong">Avro (writer + reader)</text>
            <text x="442" y="44" class="t-mono">${esc(w.avro.l1)}</text>
            <text x="442" y="63" class="t-tiny">${esc(w.avro.l2)}</text>
          </g>
        </svg>`;

      q('#c4out').innerHTML = `<b>${esc(c.n)}:</b>
        <span class="verdict"><b>JSON:</b> ${esc(c.json[4])} · <b>Protobuf:</b> ${esc(c.pb[4])} · <b>Avro:</b> ${esc(c.avro[4])}</span>`;
    }

    root.querySelectorAll('#c4tbody tr.v-mrow').forEach(tr => {
      tr.onclick = () => select(Number(tr.dataset.i));
    });
    select(0);
    return () => {};
  };

  /* =========================================================================
   * ch5 · Líder, seguidores y retraso (memorable · evoluciona)
   * SVG con LSN, cola por seguidor, lectura separada A/B y failover
   * ========================================================================= */
  D.ch5 = function (root) {
    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c5mode" role="group" aria-label="Modo de replicación" style="margin:0">
          <button type="button" data-m="async" class="on" aria-pressed="true">Asíncrona</button>
          <button type="button" data-m="sync" aria-pressed="false">Síncrona (A)</button>
        </div>
        <div class="d-row" style="margin:0">
          <button type="button" class="btn sm" id="c5w1">Escribir x = 1</button>
          <button type="button" class="btn sm" id="c5w2">Escribir x = 2</button>
          <button type="button" class="btn sm" id="c5ra">Leer de A</button>
          <button type="button" class="btn sm" id="c5rb">Leer de B</button>
          <button type="button" class="btn sm" id="c5fail">Se cae el líder</button>
          <button type="button" class="btn sm" id="c5reset">Reiniciar</button>
        </div>
      </div>
      <div class="d-stage" id="c5stage"></div>
      <div class="d-readout" id="c5out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let timers = [];
    let rafs = [];
    let disposed = false;

    const st = {
      mode: 'async',
      lsn: 0,
      leaderUp: true,
      activeLeader: 'leader', // 'leader' | 'a' | 'b'
      nodes: {
        leader: { val: null, lsn: 0 },
        a: { val: null, lsn: 0 },
        b: { val: null, lsn: 0 }
      },
      queues: { a: [], b: [] }, // [{ id, lsn, val, from, to, startAt, dur }]
      lostLsns: [],
      readHl: null, // { node, cls }
      pktSeq: 1,
      msg: 'Escribe <b>x = 1</b> y pulsa <b>Leer de A</b> o <b>Leer de B</b> antes de que llegue el paquete.'
    };

    function clearAll() {
      timers.forEach(clearTimeout); timers = [];
      rafs.forEach(cancelAnimationFrame); rafs = [];
    }

    function later(fn, ms) {
      const id = setTimeout(() => { if (!disposed) fn(); }, ms);
      timers.push(id);
      return id;
    }

    function valTxt(node) {
      return node.val == null ? 'x = —' : `x = ${node.val}`;
    }

    function render() {
      const curLeader = st.nodes[st.activeLeader];
      const leadCls = !st.leaderUp ? 'dead' : (st.activeLeader === 'leader' ? 'leader' : '');
      const aIsLeader = st.activeLeader === 'a';
      const bIsLeader = st.activeLeader === 'b';

      const nodeCls = id => {
        if (st.readHl && st.readHl.node === id) return st.readHl.cls;
        if (id === 'leader') return leadCls;
        if (st.activeLeader === id) return 'leader';
        const n = st.nodes[id];
        if (n.lsn === curLeader.lsn && curLeader.lsn > 0) return 'sage';
        if (n.lsn < curLeader.lsn) return 'warn';
        return '';
      };

      const statusSub = id => {
        if (id === 'leader') return st.leaderUp ? 'acepta escrituras' : 'caído';
        if (st.activeLeader === id) return 'nuevo líder';
        const n = st.nodes[id];
        if (curLeader.lsn === 0) return 'esperando';
        return n.lsn === curLeader.lsn ? 'al día' : `-${curLeader.lsn - n.lsn} LSN`;
      };

      const syncLine = st.mode === 'sync' && st.activeLeader === 'leader';
      const linkACls = st.leaderUp ? (syncLine ? 'sage' : 'dash blue') : 'dash';
      const linkBCls = st.leaderUp ? 'dash blue' : 'dash';
      const linkAOp = st.leaderUp ? '1' : '.3';
      const linkBOp = st.leaderUp ? '1' : '.3';

      const failoverLink = !st.leaderUp
        ? `<path class="line dash blue" d="M 438,74 C 386,94 386,126 438,144" marker-end="url(#c5-arr-blue)"/>
           <text x="376" y="113" text-anchor="end" class="t-tiny t-blue">replica ${st.activeLeader.toUpperCase()}→${st.activeLeader === 'a' ? 'B' : 'A'}</text>`
        : '';

      const lostBadge = st.lostLsns.length
        ? `<g class="d-node danger">
             <rect x="16" y="162" width="180" height="36" rx="9"/>
             <text x="106" y="184" text-anchor="middle" class="t-mono t-danger t-strong">Perdido: ${esc(st.lostLsns.map(x => 'LSN ' + x.lsn).join(', '))}</text>
           </g>`
        : '';

      // Packets in flight: keep center strictly inside [242, 386] so 84px pill never touches nodes
      const rm = isRM();
      const now = Date.now();
      const allPkts = st.queues.a.concat(st.queues.b);
      let pktsSvg = '';

      allPkts.forEach(p => {
        let x1, y1, x2, y2;
        if (p.from === 'leader' && p.to === 'a') { x1 = 242; y1 = 88; x2 = 388; y2 = 64; }
        else if (p.from === 'leader' && p.to === 'b') { x1 = 242; y1 = 122; x2 = 388; y2 = 148; }
        else if (p.from === 'a' && p.to === 'b') { x1 = 398; y1 = 86; x2 = 398; y2 = 134; }
        else { x1 = 398; y1 = 134; x2 = 398; y2 = 86; }

        const sameLane = allPkts.filter(o => o.from === p.from && o.to === p.to);
        const posInLane = sameLane.indexOf(p);
        let frac;
        if (rm) {
          frac = Math.min(0.92, 0.06 + posInLane * 0.62);
        } else {
          const baseFrac = (now - p.startAt) / p.dur;
          const minFrac = sameLane.length > 1 ? Math.max(0.02, 0.64 - posInLane * 0.62) : 0.04;
          frac = Math.max(minFrac, Math.min(0.95, baseFrac));
        }
        const curX = x1 + (x2 - x1) * frac;
        const curY = y1 + (y2 - y1) * frac;
        const remMs = Math.max(0, p.dur - (now - p.startAt));

        pktsSvg += `<g class="v-pkt-g" data-pid="${p.id}" data-x2="${x2}" data-y2="${y2}" data-rem="${remMs}" style="transform:translate(${curX.toFixed(1)}px,${curY.toFixed(1)}px)">
          <rect x="-42" y="-12" width="84" height="24" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.3"/>
          <text x="0" y="4" text-anchor="middle" class="t-mono t-accent t-strong">LSN ${p.lsn}·x=${p.val}</text>
        </g>`;
      });

      q('#c5stage').innerHTML = `
        <svg viewBox="0 0 640 212" role="img" aria-label="Topología Líder y seguidores A y B con LSN y paquetes en tránsito">
          ${arrowDefs('c5')}
          <line class="line ${linkACls}" x1="196" y1="96" x2="432" y2="58" opacity="${linkAOp}" marker-end="url(#c5-arr-${syncLine ? 'sage' : 'blue'})"/>
          <text x="314" y="54" text-anchor="middle" class="t-tiny ${syncLine ? 't-sage' : 't-blue'}" opacity="${linkAOp}">${syncLine ? 'síncrona (espera ack)' : 'asíncrona'}</text>

          <line class="line ${linkBCls}" x1="196" y1="116" x2="432" y2="156" opacity="${linkBOp}" marker-end="url(#c5-arr-blue)"/>
          <text x="314" y="170" text-anchor="middle" class="t-tiny t-blue" opacity="${linkBOp}">asíncrona</text>

          ${failoverLink}

          <g class="d-node ${nodeCls('leader')}">
            <rect x="16" y="64" width="180" height="84" rx="10"/>
            <text x="28" y="86" class="t-strong">Líder</text>
            <text x="184" y="86" text-anchor="end" class="t-tiny ${st.leaderUp ? 't-accent' : 't-danger'}">${statusSub('leader')}</text>
            <text x="28" y="112" class="t-mono t-strong">${valTxt(st.nodes.leader)}</text>
            <text x="28" y="132" class="t-mono t-muted">LSN ${st.nodes.leader.lsn}</text>
          </g>
          ${lostBadge}

          <g class="d-node ${nodeCls('a')}">
            <rect x="438" y="18" width="186" height="80" rx="10"/>
            <text x="450" y="40" class="t-strong">${aIsLeader ? 'Seguidor A ★' : 'Seguidor A'}</text>
            <text x="612" y="40" text-anchor="end" class="t-tiny ${aIsLeader ? 't-accent' : ''}">${statusSub('a')}</text>
            <text x="450" y="65" class="t-mono t-strong">${valTxt(st.nodes.a)}</text>
            <text x="450" y="84" class="t-mono t-muted">LSN ${st.nodes.a.lsn}</text>
          </g>

          <g class="d-node ${nodeCls('b')}">
            <rect x="438" y="116" width="186" height="80" rx="10"/>
            <text x="450" y="138" class="t-strong">${bIsLeader ? 'Seguidor B ★' : 'Seguidor B'}</text>
            <text x="612" y="138" text-anchor="end" class="t-tiny ${bIsLeader ? 't-accent' : ''}">${statusSub('b')}</text>
            <text x="450" y="163" class="t-mono t-strong">${valTxt(st.nodes.b)}</text>
            <text x="450" y="182" class="t-mono t-muted">LSN ${st.nodes.b.lsn}</text>
          </g>

          <g id="c5pkts">${pktsSvg}</g>
        </svg>`;

      // Animate in-flight packets smoothly with CSS transform when motion is enabled
      if (!rm) {
        root.querySelectorAll('#c5pkts .v-pkt-g').forEach(g => {
          const x2 = Number(g.dataset.x2), y2 = Number(g.dataset.y2);
          const rem = Number(g.dataset.rem);
          if (rem > 40) {
            const rid1 = requestAnimationFrame(() => {
              if (disposed) return;
              const rid2 = requestAnimationFrame(() => {
                if (disposed) return;
                g.style.transition = `transform ${rem}ms linear`;
                g.style.transform = `translate(${x2.toFixed(1)}px,${y2.toFixed(1)}px)`;
              });
              rafs.push(rid2);
            });
            rafs.push(rid1);
          }
        });
      }

      q('#c5fail').disabled = !st.leaderUp;
      q('#c5out').innerHTML = st.msg;
    }

    function enqueuePacket(from, to, lsn, val, baseDur) {
      const queue = st.queues[to];
      const now = Date.now();
      const lastFinish = queue.reduce((mx, p) => Math.max(mx, p.startAt + p.dur), now);
      // Ensure FIFO arrival order when multiple writes are sent back-to-back
      const dur = Math.max(baseDur, (lastFinish - now) + 650);
      const pkt = { id: st.pktSeq++, lsn, val, from, to, startAt: now, dur };
      queue.push(pkt);
      later(() => {
        const idx = st.queues[to].indexOf(pkt);
        if (idx === -1) return;
        st.queues[to].splice(idx, 1);
        if (pkt.lsn > st.nodes[to].lsn) {
          st.nodes[to].lsn = pkt.lsn;
          st.nodes[to].val = pkt.val;
        }
        render();
      }, dur);
    }

    function writeVal(v) {
      st.readHl = null;
      st.lsn += 1;
      const curLsn = st.lsn;

      if (st.activeLeader === 'leader') {
        st.nodes.leader.val = v;
        st.nodes.leader.lsn = curLsn;
        if (st.mode === 'sync') {
          // Semi-synchronous: A confirms immediately, B lags asynchronously
          st.queues.a = [];
          st.nodes.a.val = v;
          st.nodes.a.lsn = curLsn;
          enqueuePacket('leader', 'b', curLsn, v, 3600);
          st.msg = `<b>Síncrona (LSN ${curLsn}):</b> el líder confirmó <b>x = ${v}</b> cuando <b>A</b> ya lo tenía (LSN ${curLsn}). <b>B</b> sigue atrasado: prueba <b>Leer de B</b>.`;
        } else {
          enqueuePacket('leader', 'a', curLsn, v, 2400);
          enqueuePacket('leader', 'b', curLsn, v, 4000);
          st.msg = `<b>Asíncrona (LSN ${curLsn}):</b> el líder confirmó <b>x = ${v}</b> sin esperar. Los paquetes viajan a A y B: prueba <b>Leer de A</b> o <b>Se cae el líder</b> ahora.`;
        }
      } else {
        const src = st.activeLeader;
        const dst = src === 'a' ? 'b' : 'a';
        st.nodes[src].val = v;
        st.nodes[src].lsn = curLsn;
        enqueuePacket(src, dst, curLsn, v, 2600);
        st.msg = `<b>Nuevo líder ${src.toUpperCase()} (LSN ${curLsn}):</b> confirmó <b>x = ${v}</b> y replica en segundo plano hacia ${dst.toUpperCase()}.`;
      }
      render();
    }

    function readNode(id) {
      const target = st.nodes[id];
      const lead = st.nodes[st.activeLeader];
      const label = id.toUpperCase();
      if (target.lsn === lead.lsn) {
        st.readHl = { node: id, cls: 'sage' };
        st.msg = target.val == null
          ? `<b>${label} responde: vacío (LSN 0).</b> Todavía no hay escrituras confirmadas.`
          : `<b>${label} responde x = ${target.val} (LSN ${target.lsn}).</b> Al día con el líder.`;
      } else {
        st.readHl = { node: id, cls: 'warn' };
        const shown = target.val == null ? 'vacío' : `x = ${target.val}`;
        st.msg = `<b>${label} responde ${shown} (LSN ${target.lsn})</b>; el líder ya va en <b>x = ${lead.val} (LSN ${lead.lsn})</b>: <b>dato viejo</b> por retraso de replicación.`;
      }
      render();
    }

    function failover() {
      if (!st.leaderUp) return;
      clearAll();
      st.readHl = null;
      st.leaderUp = false;
      // Promote follower with highest LSN (tie -> A)
      const winner = st.nodes.a.lsn >= st.nodes.b.lsn ? 'a' : 'b';
      const oldLsn = st.nodes.leader.lsn;
      const winLsn = st.nodes[winner].lsn;

      // Determine lost LSNs that never reached the promoted follower
      const lost = [];
      for (let k = winLsn + 1; k <= oldLsn; k++) lost.push({ lsn: k });
      st.lostLsns = lost;
      st.queues.a = [];
      st.queues.b = [];
      st.activeLeader = winner;

      if (lost.length > 0) {
        const list = lost.map(x => `LSN ${x.lsn}`).join(', ');
        const winVal = st.nodes[winner].val == null ? 'vacío' : `x = ${st.nodes[winner].val}`;
        st.msg = `<b>Failover → ${winner.toUpperCase()} promovido (${winVal}, LSN ${winLsn}).</b> El líder viejo iba en LSN ${oldLsn}: <b>${list} se perdió</b> porque se confirmó sin haber llegado a ningún seguidor.`;
      } else if (oldLsn === 0) {
        st.msg = `<b>Failover → ${winner.toUpperCase()} promovido (LSN 0).</b> No había escrituras pendientes: no se perdió nada.`;
      } else {
        st.msg = `<b>Failover → ${winner.toUpperCase()} promovido (x = ${st.nodes[winner].val}, LSN ${winLsn}).</b> Ya tenía el último LSN: <b>no se perdió ninguna escritura</b>.`;
      }
      render();
    }

    function reset() {
      clearAll();
      st.lsn = 0;
      st.leaderUp = true;
      st.activeLeader = 'leader';
      st.nodes.leader = { val: null, lsn: 0 };
      st.nodes.a = { val: null, lsn: 0 };
      st.nodes.b = { val: null, lsn: 0 };
      st.queues = { a: [], b: [] };
      st.lostLsns = [];
      st.readHl = null;
      st.msg = 'Reiniciado. Escribe <b>x = 1</b> y prueba leer de A o de B mientras viaja el paquete.';
      render();
    }

    q('#c5mode').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        st.mode = btn.dataset.m;
        setGroupPressed(q('#c5mode'), btn);
        st.msg = st.mode === 'sync'
          ? 'Modo <b>síncrono (A)</b>: las nuevas escrituras esperan confirmación de A antes de responder; B sigue asíncrono.'
          : 'Modo <b>asíncrono</b>: el líder confirma de inmediato y replica en segundo plano hacia A y B.';
        render();
      };
    });
    q('#c5w1').onclick = () => writeVal(1);
    q('#c5w2').onclick = () => writeVal(2);
    q('#c5ra').onclick = () => readNode('a');
    q('#c5rb').onclick = () => readNode('b');
    q('#c5fail').onclick = failover;
    q('#c5reset').onclick = reset;

    render();
    return () => { disposed = true; clearAll(); };
  };

  /* =========================================================================
   * ch6 · Rebalanceo (ligero · evoluciona)
   * Anillo de 12 particiones 3->4 nodos resaltando las que migran
   * ========================================================================= */
  D.ch6 = function (root) {
    const COLORS = ['#5C7A60', '#48698A', '#8C6D46', '#BD5530'];
    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c6tabs" role="group" aria-label="Estrategia de rebalanceo" style="margin:0">
          <button type="button" data-m="fixed" class="on" aria-pressed="true">Particiones fijas</button>
          <button type="button" data-m="hash" aria-pressed="false">hash % N</button>
        </div>
        <div class="d-row" style="margin:0">
          <button type="button" class="btn sm" id="c6add">Añadir nodo (3→4)</button>
          <button type="button" class="btn sm" id="c6reset">Volver a 3 nodos</button>
        </div>
      </div>
      <div class="d-stage v-ring-wrap" id="c6stage"></div>
      <div class="d-legend" id="c6legend" style="justify-content:center"></div>
      <div class="d-readout" id="c6out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let mode = 'fixed', n = 3;

    function owner(i, nn) {
      if (mode === 'hash') return i % nn;
      if (nn === 3) return Math.floor(i / 4);
      return (i % 4 === 3) ? 3 : Math.floor(i / 4);
    }

    function arcPath(cx, cy, r, a0Deg, a1Deg) {
      const rad = d => (d - 90) * Math.PI / 180;
      const x0 = cx + r * Math.cos(rad(a0Deg));
      const y0 = cy + r * Math.sin(rad(a0Deg));
      const x1 = cx + r * Math.cos(rad(a1Deg));
      const y1 = cy + r * Math.sin(rad(a1Deg));
      return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }

    function render() {
      const CX = 170, CY = 142, R = 86;
      let moved = 0;
      for (let i = 0; i < 12; i++) if (owner(i, 3) !== owner(i, 4)) moved++;

      let segs = '';
      for (let i = 0; i < 12; i++) {
        const o = owner(i, n);
        const migrated = n === 4 && owner(i, 3) !== owner(i, 4);
        const a0 = i * 30 + 2;
        const a1 = (i + 1) * 30 - 2;
        const midRad = ((i * 30 + 15) - 90) * Math.PI / 180;
        const shift = migrated ? 6 : 0;
        const dx = (Math.cos(midRad) * shift).toFixed(1);
        const dy = (Math.sin(midRad) * shift).toFixed(1);
        const lx = (CX + Math.cos(midRad) * (R + 30 + shift)).toFixed(1);
        const ly = (CY + Math.sin(midRad) * (R + 30 + shift) + 4).toFixed(1);

        const outerBorder = migrated
          ? `<path d="${arcPath(CX, CY, R + 16, a0, a1)}" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>`
          : '';

        segs += `<g class="v-ring-seg${migrated ? ' v-ring-mig' : ''}" transform="translate(${dx}, ${dy})">
          <path d="${arcPath(CX, CY, R, a0, a1)}" fill="none" stroke="${COLORS[o]}" stroke-width="24" opacity="${n === 4 && !migrated ? '0.68' : '1'}"/>
          ${outerBorder}
        </g>
        <text x="${lx}" y="${ly}" text-anchor="middle" style="font-size:12px" class="t-mono ${migrated ? 't-accent t-strong' : 't-muted'}">P${i}</text>`;
      }

      q('#c6stage').innerHTML = `
        <svg viewBox="0 0 340 280" role="img" aria-label="Anillo de 12 particiones en ${n} nodos${n === 4 ? `, ${moved} particiones migradas` : ''}">
          ${segs}
          <text x="${CX}" y="${CY - 8}" text-anchor="middle" class="t-strong" style="font-size:14.5px">12 particiones</text>
          <text x="${CX}" y="${CY + 10}" text-anchor="middle" class="t-muted" style="font-size:12px">${n} nodos</text>
          ${n === 4 ? `<text x="${CX}" y="${CY + 28}" text-anchor="middle" class="t-mono t-accent t-strong" style="font-size:12px">${moved} migradas</text>` : ''}
        </svg>`;

      let leg = '';
      for (let k = 0; k < n; k++) leg += `<span><i class="sw" style="background:${COLORS[k]}"></i>Nodo ${k + 1}</span>`;
      if (n === 4) leg += `<span><i class="sw" style="background:var(--accent-soft);border:2px solid var(--accent)"></i>migró de nodo</span>`;
      q('#c6legend').innerHTML = leg;

      const pct = Math.round((moved / 12) * 100);
      if (mode === 'fixed') {
        q('#c6out').innerHTML = `<b>Particiones fijas:</b> al añadir el nodo 4 se mueven <b>${moved} de 12 (${pct} %)</b>. ` +
          (n === 4 ? 'Solo las marcadas con borde terracota cambian de máquina; el 75 % no se toca.' : 'Pulsa «Añadir nodo (3→4)» para ver cuáles migran.');
      } else {
        q('#c6out').innerHTML = `<b>hash % N:</b> al pasar de 3 a 4 cambia el módulo y migran <b>${moved} de 12 (${pct} %)</b>. ` +
          (n === 4 ? 'Casi todo el clúster copia datos por la red a la vez; por eso hash % N no sirve para rebalancear.' : 'Pulsa «Añadir nodo (3→4)» y compara el movimiento de datos.');
      }

      q('#c6add').disabled = n === 4;
      q('#c6reset').disabled = n === 3;
    }

    q('#c6tabs').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        mode = btn.dataset.m;
        setGroupPressed(q('#c6tabs'), btn);
        render();
      };
    });
    q('#c6add').onclick = () => { n = 4; render(); };
    q('#c6reset').onclick = () => { n = 3; render(); };
    render();
    return () => {};
  };

  /* =========================================================================
   * ch7 · Anomalías y niveles de aislamiento (memorable · reemplaza)
   * 3 anomalías × 3 niveles, historial acumulado T1/T2 sin bugs
   * ========================================================================= */
  D.ch7 = function (root) {
    const DATA = {
      lost: {
        label: 'Lost update',
        cols: ['T1', 'T2'],
        levels: {
          rc: {
            verdictCls: 'bad',
            verdictTxt: '✗ ocurre',
            steps: [
              { t1: 'SELECT contador → 10', t2: 'SELECT contador → 10', st: 'contador = 10', note: 'Ambas transacciones leen 10 antes de que ninguna escriba.' },
              { t1: 'UPDATE contador = 11; COMMIT', t2: '', st: 'contador = 11', note: 'T1 suma 1 y confirma.' },
              { t1: '', t2: 'UPDATE contador = 11; COMMIT', st: 'contador = 11  (se perdió +1)', t2cls: 'is-abort', note: '<b>Ocurre:</b> T2 escribe su cálculo viejo y pisa a T1. Read committed solo evita dirty reads/writes, no lost updates.' }
            ]
          },
          snap: {
            verdictCls: 'warn',
            verdictTxt: '⚠︎ según motor',
            steps: [
              { t1: 'BEGIN (foto 10); lee → 10', t2: 'BEGIN (foto 10); lee → 10', st: 'contador = 10', note: 'Las dos arrancan con la misma foto consistente (contador = 10).' },
              { t1: 'UPDATE contador = 11; COMMIT', t2: '', st: 'contador = 11', note: 'T1 confirma su nueva versión del contador.' },
              { t1: '', t2: 'UPDATE → conflicto: ABORT (Postgres) / pisa (otros)', st: 'contador = 11 · depende del motor', t2cls: 'is-wait', note: '<b>Según motor:</b> PostgreSQL detecta conflicto de escritura y aborta T2 para reintentar; otros motores bajo snapshot dejan pasar el pisado.' }
            ]
          },
          ser: {
            verdictCls: 'ok',
            verdictTxt: '✓ evitado',
            steps: [
              { t1: 'BEGIN; lee contador → 10', t2: 'BEGIN; lee contador → 10', st: 'contador = 10', note: 'Las dos leen 10 al inicio.' },
              { t1: 'UPDATE contador = 11; COMMIT', t2: 'espera lock (2PL) / marca conflicto (SSI)', t2cls: 'is-wait', st: 'contador = 11', note: 'Serializable impide que T2 escriba sobre la premisa vieja de T1.' },
              { t1: '', t2: 'ABORT → reintenta: lee 11 → escribe 12', t2cls: 'is-ok', st: 'contador = 12  ✓', note: '<b>Evitado:</b> al abortar y reintentar (o esperar lock), T2 parte de 11 y el resultado final es 12.' }
            ]
          }
        }
      },
      skew: {
        label: 'Write skew',
        cols: ['Ana (T1)', 'Beto (T2)'],
        levels: {
          rc: {
            verdictCls: 'bad',
            verdictTxt: '✗ ocurre',
            steps: [
              { t1: 'COUNT(de_guardia) → 2', t2: 'COUNT(de_guardia) → 2', st: 'de guardia: Ana, Beto (2)', note: 'Regla: siempre queda ≥ 1 de guardia. Ambos ven 2 y creen poder salir.' },
              { t1: 'UPDATE ana = libre; COMMIT', t2: '', st: 'de guardia: Beto (1)', note: 'Ana modifica solo su fila y confirma.' },
              { t1: '', t2: 'UPDATE beto = libre; COMMIT', t2cls: 'is-abort', st: 'de guardia: nadie (0) ✗', note: '<b>Ocurre:</b> tocan filas distintas, así que no chocan los locks de fila. Regla rota.' }
            ]
          },
          snap: {
            verdictCls: 'bad',
            verdictTxt: '✗ ocurre',
            steps: [
              { t1: 'foto: COUNT(guardia) → 2', t2: 'foto: COUNT(guardia) → 2', st: 'de guardia: Ana, Beto (2)', note: 'Cada transacción consulta sobre su foto: ambos ven a 2 médicos.' },
              { t1: 'UPDATE ana = libre; COMMIT', t2: '', st: 'de guardia: Beto (1)', note: 'Ana confirma su fila sin tocar la de Beto.' },
              { t1: '', t2: 'UPDATE beto = libre; COMMIT (sin choque)', t2cls: 'is-abort', st: 'de guardia: nadie (0) ✗', note: '<b>Ocurre también en Snapshot:</b> como escriben filas distintas, no hay conflicto de escritura que detectar.' }
            ]
          },
          ser: {
            verdictCls: 'ok',
            verdictTxt: '✓ evitado',
            steps: [
              { t1: 'COUNT(de_guardia) → 2', t2: 'COUNT(de_guardia) → 2', st: 'de guardia: Ana, Beto (2)', note: 'El motor rastrea el conjunto leído (SSI) o toma lock de rango (2PL).' },
              { t1: 'UPDATE ana = libre; COMMIT', t2: '', st: 'de guardia: Beto (1)', note: 'Ana confirma; ahora la lectura previa de Beto quedó obsoleta.' },
              { t1: '', t2: 'COMMIT → ABORT (premisa cambió)', t2cls: 'is-ok', st: 'de guardia: Beto (1) ✓', note: '<b>Evitado:</b> SSI/2PL detecta que el resultado del COUNT ya no es válido y aborta a Beto.' }
            ]
          }
        }
      },
      nr: {
        label: 'Lectura no repetible',
        cols: ['T1', 'T2'],
        levels: {
          rc: {
            verdictCls: 'bad',
            verdictTxt: '✗ ocurre',
            steps: [
              { t1: 'SELECT saldo → 100', t2: '', st: 'saldo = 100', note: 'T1 hace su primera lectura y recibe 100.' },
              { t1: '', t2: 'UPDATE saldo = 150; COMMIT', st: 'saldo = 150', note: 'T2 modifica el saldo y confirma mientras T1 sigue abierta.' },
              { t1: 'SELECT saldo → 150 (cambió)', t1cls: 'is-abort', t2: '', st: 'T1 vio 100 y luego 150 ✗', note: '<b>Ocurre:</b> Read committed lee siempre lo último confirmado; la misma consulta en T1 cambia de valor.' }
            ]
          },
          snap: {
            verdictCls: 'ok',
            verdictTxt: '✓ evitado',
            steps: [
              { t1: 'BEGIN (foto v1); SELECT → 100', t2: '', st: 'saldo = 100 (foto T1: 100)', note: 'MVCC fija una foto consistente al empezar T1.' },
              { t1: '', t2: 'UPDATE saldo = 150; COMMIT (v2)', st: 'DB = 150 · foto T1 = 100', note: 'T2 crea la versión v2 y confirma sin alterar la foto de T1.' },
              { t1: 'SELECT saldo → 100 (misma foto v1)', t1cls: 'is-ok', t2: '', st: 'T1 consistente: 100 ✓', note: '<b>Evitado:</b> Snapshot isolation garantiza que T1 siga leyendo su foto (100) hasta cerrar.' }
            ]
          },
          ser: {
            verdictCls: 'ok',
            verdictTxt: '✓ evitado',
            steps: [
              { t1: 'BEGIN; SELECT saldo → 100', t2: '', st: 'saldo = 100', note: 'T1 lee 100 bajo aislamiento serializable.' },
              { t1: '', t2: 'UPDATE saldo = 150 → espera / aislado', t2cls: 'is-wait', st: 'saldo = 100 (T1 aislada)', note: 'Con 2PL T2 espera el lock de lectura de T1; con SSI corre sobre su propia versión.' },
              { t1: 'SELECT saldo → 100; COMMIT', t1cls: 'is-ok', t2: 'aplica saldo = 150; COMMIT', st: 'orden equivalente T1 → T2 ✓', note: '<b>Evitado:</b> el resultado equivale a ejecutar T1 completa antes de T2.' }
            ]
          }
        }
      }
    };

    const LEVELS = [
      ['rc', 'Read committed'],
      ['snap', 'Snapshot'],
      ['ser', 'Serializable']
    ];

    root.innerHTML = `
      <div class="v-ctrl-split">
        <div class="d-tabs" id="c7anom" role="group" aria-label="Anomalía" style="margin:0">
          ${Object.keys(DATA).map((k, i) => `<button type="button" data-k="${k}" class="${i === 0 ? 'on' : ''}" aria-pressed="${i === 0 ? 'true' : 'false'}">${DATA[k].label}</button>`).join('')}
        </div>
        <div class="d-tabs" id="c7lvl" role="group" aria-label="Nivel de aislamiento" style="margin:0">
          ${LEVELS.map(([k, lbl], i) => `<button type="button" data-l="${k}" class="${i === 0 ? 'on' : ''}" aria-pressed="${i === 0 ? 'true' : 'false'}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div class="v-state-bar">
        <span>Estado: <span class="v-state-val" id="c7state"></span></span>
        <span class="pill" id="c7verdict"></span>
      </div>
      <div class="v-iso-head">
        <span>Paso</span>
        <span id="c7h1">T1</span>
        <span id="c7h2">T2</span>
      </div>
      <div class="v-iso-rows" id="c7rows" style="min-height:142px"></div>
      <div class="d-stepbar">
        <button type="button" class="btn sm" id="c7prev" aria-label="Paso anterior">←</button>
        <button type="button" class="btn sm" id="c7next">Siguiente paso</button>
        <span class="mono muted" id="c7stepLbl"></span>
        <div class="d-dots" id="c7dots"></div>
      </div>
      <div class="d-readout" id="c7out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let anom = 'lost', lvl = 'rc', step = 0;

    function render() {
      const A = DATA[anom];
      const L = A.levels[lvl];
      const cur = L.steps[step];

      q('#c7h1').textContent = A.cols[0];
      q('#c7h2').textContent = A.cols[1];
      q('#c7state').textContent = cur.st;

      const vEl = q('#c7verdict');
      vEl.className = 'pill ' + L.verdictCls;
      vEl.textContent = L.verdictTxt;

      let html = '';
      for (let i = 0; i <= step; i++) {
        const s = L.steps[i];
        const isCur = i === step;
        const c1 = !s.t1 ? 'is-empty' : (isCur ? (s.t1cls || 'is-new') : 'is-past');
        const c2 = !s.t2 ? 'is-empty' : (isCur ? (s.t2cls || 'is-new') : 'is-past');
        html += `<div class="v-iso-row${isCur ? ' is-cur' : ''}">
          <div class="v-iso-step">${i + 1}</div>
          <div class="v-op ${c1}">${esc(s.t1 || '·')}</div>
          <div class="v-op ${c2}">${esc(s.t2 || '·')}</div>
        </div>`;
      }
      q('#c7rows').innerHTML = html;

      q('#c7dots').innerHTML = L.steps.map((_, k) => `<i class="${k === step ? 'on' : ''}"></i>`).join('');
      q('#c7stepLbl').textContent = `Paso ${step + 1} de ${L.steps.length}`;
      q('#c7prev').disabled = step === 0;
      q('#c7next').disabled = step === L.steps.length - 1;
      q('#c7out').innerHTML = cur.note;
    }

    q('#c7anom').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        anom = btn.dataset.k;
        step = 0;
        setGroupPressed(q('#c7anom'), btn);
        render();
      };
    });
    q('#c7lvl').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        lvl = btn.dataset.l;
        setGroupPressed(q('#c7lvl'), btn);
        render();
      };
    });
    q('#c7prev').onclick = () => { if (step > 0) { step -= 1; render(); } };
    q('#c7next').onclick = () => { if (step < DATA[anom].levels[lvl].steps.length - 1) { step += 1; render(); } };

    render();
    return () => {};
  };

  /* =========================================================================
   * ch8 · Cuatro fallos, la misma observación (memorable · reemplaza)
   * Determinista (sin Math.random): Timeout (4 escenarios) + Líder zombi/fencing
   * ========================================================================= */
  D.ch8 = function (root) {
    const SCENARIOS = [
      {
        id: 'slow',
        btn: '1. Respuesta lenta',
        truth: 'El nodo remoto está vivo y procesó la petición, pero su respuesta llega a los <b>2,5 s</b> — demasiado tarde para tu timeout de 1 s.',
        svg: `
          <g class="d-node sage"><rect x="492" y="34" width="126" height="62" rx="10"/>
            <text x="555" y="57" text-anchor="middle" class="t-strong">Nodo remoto</text>
            <text x="555" y="75" text-anchor="middle" class="t-mono t-sage">vivo · lento</text>
          </g>
          <line class="line sage" x1="146" y1="52" x2="486" y2="52" marker-end="url(#c8-arr-sage)"/>
          <text x="316" y="45" text-anchor="middle" class="t-tiny t-sage">petición llega bien</text>
          <line class="line dash warn" x1="490" y1="78" x2="290" y2="78" marker-end="url(#c8-arr-warn)"/>
          <line x1="274" y1="30" x2="274" y2="104" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="3 3"/>
          <text x="274" y="116" text-anchor="middle" class="t-tiny t-accent">corte 1,0 s</text>
          <text x="392" y="96" text-anchor="middle" class="t-mono t-warn">respuesta llega a 2,5 s</text>`
      },
      {
        id: 'lost',
        btn: '2. Paquete perdido',
        truth: 'La petición se perdió en la red antes de llegar. El nodo remoto está <b>vivo y sano</b>, pero nunca vio tu mensaje.',
        svg: `
          <g class="d-node sage"><rect x="492" y="34" width="126" height="62" rx="10"/>
            <text x="555" y="57" text-anchor="middle" class="t-strong">Nodo remoto</text>
            <text x="555" y="75" text-anchor="middle" class="t-mono t-sage">vivo · sin tráfico</text>
          </g>
          <line class="line dash danger" x1="146" y1="65" x2="312" y2="65"/>
          <circle cx="322" cy="65" r="11" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.5"/>
          <text x="322" y="69" text-anchor="middle" class="t-mono t-danger t-strong">✗</text>
          <text x="322" y="96" text-anchor="middle" class="t-mono t-danger">paquete descartado en la red</text>`
      },
      {
        id: 'gc',
        btn: '3. Pausa de GC',
        truth: 'La petición llegó, pero el proceso remoto se congeló en una <b>pausa de GC stop-the-world</b> durante 2 s; no murió, solo dejó de responder.',
        svg: `
          <g class="d-node warn"><rect x="492" y="34" width="126" height="62" rx="10"/>
            <text x="555" y="57" text-anchor="middle" class="t-strong">Nodo remoto</text>
            <text x="555" y="75" text-anchor="middle" class="t-mono t-warn">PAUSA GC (2 s)</text>
          </g>
          <line class="line blue" x1="146" y1="65" x2="486" y2="65" marker-end="url(#c8-arr-blue)"/>
          <text x="316" y="55" text-anchor="middle" class="t-tiny t-blue">petición en cola del socket</text>
          <text x="316" y="88" text-anchor="middle" class="t-mono t-warn">proceso congelado · despierta después</text>`
      },
      {
        id: 'dead',
        btn: '4. Nodo caído',
        truth: 'El proceso o la máquina realmente murió. No habrá respuesta nunca, pero desde el cliente la señal es idéntica a las otras tres.',
        svg: `
          <g class="d-node dead"><rect x="492" y="34" width="126" height="62" rx="10"/>
            <text x="555" y="57" text-anchor="middle" class="t-strong t-danger">Nodo remoto</text>
            <text x="555" y="75" text-anchor="middle" class="t-mono t-danger">CAÍDO · apagado</text>
          </g>
          <line class="line dash danger" x1="146" y1="65" x2="484" y2="65" marker-end="url(#c8-arr-danger)"/>
          <text x="316" y="55" text-anchor="middle" class="t-tiny t-danger">nadie responde en el destino</text>`
      }
    ];

    const ZOMBI_STEPS = [
      {
        aCls: 'leader', aSub: 'líder · token 1',
        bCls: '', bSub: 'seguidor',
        sCls: 'sage', sTok: 'max_token = 1', sSub: 'acepta token 1',
        arrow: `<line class="line sage" x1="186" y1="60" x2="416" y2="96" marker-end="url(#c8z-arr-sage)"/>
          <rect x="242" y="54" width="118" height="22" rx="11" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.2"/>
          <text x="301" y="69" text-anchor="middle" class="t-mono t-sage t-strong">WRITE · tok 1</text>`,
        note: '<b>Paso 1:</b> Nodo A es líder con <code>token = 1</code>. Sus escrituras llegan al almacenamiento, que registra <code>max_token = 1</code>.'
      },
      {
        aCls: 'warn', aSub: 'PAUSA GC · congelado',
        bCls: '', bSub: 'espera timeout…',
        sCls: 'soft', sTok: 'max_token = 1', sSub: 'sin novedades',
        arrow: `<text x="304" y="106" text-anchor="middle" class="t-mono t-warn">A no renueva su lease (pausa de GC)</text>`,
        note: '<b>Paso 2:</b> A entra en una pausa larga de GC. No murió, pero deja de responder y su lease de líder expira.'
      },
      {
        aCls: 'warn', aSub: 'sigue en pausa GC',
        bCls: 'leader', bSub: 'nuevo líder · token 2',
        sCls: 'sage', sTok: 'max_token = 2', sSub: 'acepta token 2',
        arrow: `<line class="line sage" x1="186" y1="158" x2="416" y2="122" marker-end="url(#c8z-arr-sage)"/>
          <rect x="242" y="128" width="118" height="22" rx="11" fill="var(--sage-soft)" stroke="var(--sage)" stroke-width="1.2"/>
          <text x="301" y="143" text-anchor="middle" class="t-mono t-sage t-strong">WRITE · tok 2</text>`,
        note: '<b>Paso 3:</b> El clúster elige a <b>B</b> con <code>token = 2</code>. B escribe y el almacenamiento sube <code>max_token = 2</code>.'
      },
      {
        aCls: 'accent', aSub: 'líder zombi · token 1',
        bCls: 'sage', bSub: 'líder actual · token 2',
        sCls: 'soft', sTok: 'max_token = 2', sSub: 'esperando',
        arrow: `<line class="line dash warn" x1="186" y1="60" x2="416" y2="96" marker-end="url(#c8z-arr-warn)"/>
          <rect x="234" y="54" width="136" height="22" rx="11" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1.2"/>
          <text x="302" y="69" text-anchor="middle" class="t-mono t-warn t-strong">WRITE zombi · tok 1</text>`,
        note: '<b>Paso 4:</b> A despierta creyéndose todavía líder y manda una escritura vieja con <code>token = 1</code>.'
      },
      {
        aCls: 'danger', aSub: 'escritura rechazada',
        bCls: 'sage', bSub: 'datos intactos (tok 2)',
        sCls: 'danger', sTok: 'max_token = 2', sSub: 'RECHAZA tok 1 (1 < 2)',
        arrow: `<line class="line dash danger" x1="186" y1="60" x2="414" y2="96"/>
          <rect x="228" y="54" width="150" height="22" rx="11" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.3"/>
          <text x="303" y="69" text-anchor="middle" class="t-mono t-danger t-strong">✗ RECHAZADO · viejo</text>`,
        note: '<b>Paso 5:</b> El almacenamiento compara <code>1 &lt; 2</code> y rechaza el token viejo. <b>Sin fencing token, la escritura de A pisaría la de B.</b>'
      }
    ];

    root.innerHTML = `
      <div class="d-tabs" id="c8tabs" role="group" aria-label="Vista del capítulo 8" style="margin-top:4px">
        <button type="button" data-t="timeout" class="on" aria-pressed="true">Timeout</button>
        <button type="button" data-t="zombi" aria-pressed="false">Líder zombi y fencing</button>
      </div>
      <div id="c8ctrl"></div>
      <div class="d-stage" id="c8stage"></div>
      <div class="d-readout" id="c8out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let tab = 'timeout', scenIdx = 0, zStep = 0;

    function render() {
      if (tab === 'timeout') {
        const sc = SCENARIOS[scenIdx];
        q('#c8ctrl').innerHTML = `<div class="d-row" role="group" aria-label="Escenarios de timeout" id="c8scens">
          ${SCENARIOS.map((s, i) => `<button type="button" class="btn sm${i === scenIdx ? ' on' : ''}" data-i="${i}" aria-pressed="${i === scenIdx ? 'true' : 'false'}">${s.btn}</button>`).join('')}
        </div>`;
        q('#c8scens').querySelectorAll('button').forEach(btn => {
          btn.onclick = () => { scenIdx = Number(btn.dataset.i); render(); };
        });

        q('#c8stage').innerHTML = `
          <svg viewBox="0 0 640 214" role="img" aria-label="Escenario ${esc(sc.btn)} frente a la observación idéntica del cliente">
            ${arrowDefs('c8')}
            <rect x="6" y="6" width="628" height="118" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.2"/>
            <text x="18" y="23" class="t-tiny t-mono t-strong">LO QUE PASÓ DE VERDAD</text>
            <g class="d-node"><rect x="20" y="34" width="124" height="62" rx="10"/>
              <text x="82" y="57" text-anchor="middle" class="t-strong">Tu servicio</text>
              <text x="82" y="75" text-anchor="middle" class="t-tiny">envía petición</text>
            </g>
            ${sc.svg}

            <rect x="6" y="134" width="628" height="74" rx="12" fill="var(--surface-2)" stroke="var(--line-2)" stroke-width="1.2"/>
            <text x="18" y="153" class="t-tiny t-mono t-strong">LO QUE VES TÚ (CLIENTE)</text>
            <text x="620" y="153" text-anchor="end" class="t-tiny t-accent">idéntico en los 4 casos</text>
            <circle cx="42" cy="182" r="5" fill="var(--blue)"/>
            <text x="42" y="200" text-anchor="middle" class="t-mono t-tiny">0,0 s</text>
            <line class="line dash blue" x1="48" y1="182" x2="386" y2="182"/>
            <text x="218" y="175" text-anchor="middle" class="t-tiny">silencio · sin respuesta…</text>
            <rect x="392" y="168" width="226" height="28" rx="8" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.3"/>
            <text x="505" y="186" text-anchor="middle" class="t-mono t-danger t-strong">1,0 s · TIMEOUT (sin respuesta)</text>
          </svg>`;

        q('#c8out').innerHTML = `${sc.truth} <span class="verdict"><b>Un timeout no prueba que el nodo murió:</b> los cuatro escenarios son indistinguibles desde el cliente.</span>`;
      } else {
        const z = ZOMBI_STEPS[zStep];
        q('#c8ctrl').innerHTML = `<div class="d-stepbar" style="margin-top:8px">
          <button type="button" class="btn sm" id="c8zprev" aria-label="Paso anterior">←</button>
          <button type="button" class="btn sm" id="c8znext">Siguiente</button>
          <span class="mono muted">Paso ${zStep + 1} de ${ZOMBI_STEPS.length}</span>
          <div class="d-dots">${ZOMBI_STEPS.map((_, k) => `<i class="${k === zStep ? 'on' : ''}"></i>`).join('')}</div>
        </div>`;
        q('#c8zprev').disabled = zStep === 0;
        q('#c8znext').disabled = zStep === ZOMBI_STEPS.length - 1;
        q('#c8zprev').onclick = () => { if (zStep > 0) { zStep -= 1; render(); } };
        q('#c8znext').onclick = () => { if (zStep < ZOMBI_STEPS.length - 1) { zStep += 1; render(); } };

        q('#c8stage').innerHTML = `
          <svg viewBox="0 0 640 206" role="img" aria-label="Líder zombi bloqueado por fencing token: paso ${zStep + 1}">
            ${arrowDefs('c8z')}
            <g class="d-node ${z.aCls}">
              <rect x="16" y="20" width="170" height="72" rx="10"/>
              <text x="28" y="45" class="t-strong">Nodo A</text>
              <text x="28" y="67" class="t-mono t-muted">${esc(z.aSub)}</text>
            </g>
            <g class="d-node ${z.bCls}">
              <rect x="16" y="116" width="170" height="72" rx="10"/>
              <text x="28" y="141" class="t-strong">Nodo B</text>
              <text x="28" y="163" class="t-mono t-muted">${esc(z.bSub)}</text>
            </g>
            <g class="d-node ${z.sCls}">
              <rect x="420" y="54" width="204" height="96" rx="10"/>
              <text x="434" y="79" class="t-strong">Almacenamiento</text>
              <text x="434" y="102" class="t-mono t-strong">${esc(z.sTok)}</text>
              <text x="434" y="126" class="t-tiny">${esc(z.sSub)}</text>
            </g>
            ${z.arrow}
          </svg>`;

        q('#c8out').innerHTML = z.note;
      }
    }

    q('#c8tabs').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        tab = btn.dataset.t;
        setGroupPressed(q('#c8tabs'), btn);
        render();
      };
    });
    render();
    return () => {};
  };

  /* =========================================================================
   * ch9 · Se parte la red: mayoría, minoría y CAP (memorable · reemplaza)
   * Clúster de 5 nodos (3 | 2), CP (consenso/linearizable) vs AP (disponible)
   * ========================================================================= */
  D.ch9 = function (root) {
    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c9mode" role="group" aria-label="Política ante partición" style="margin:0">
          <button type="button" data-m="cp" class="on" aria-pressed="true">CP (consenso)</button>
          <button type="button" data-m="ap" aria-pressed="false">AP (disponible)</button>
        </div>
        <button type="button" class="btn sm" id="c9part" aria-pressed="false">Cortar la red (3 | 2)</button>
      </div>
      <div class="d-row">
        <button type="button" class="btn sm" id="c9wmaj">Escribir en mayoría</button>
        <button type="button" class="btn sm" id="c9rmaj">Leer de mayoría</button>
        <button type="button" class="btn sm" id="c9rmin">Leer de minoría</button>
        <button type="button" class="btn sm" id="c9wmin">Escribir en minoría</button>
        <button type="button" class="btn sm" id="c9reset">Reiniciar</button>
      </div>
      <div class="d-stage" id="c9stage"></div>
      <div class="d-readout" id="c9out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    const st = {
      mode: 'cp',
      partitioned: false,
      majVal: 1,
      majLsn: 1,
      minVal: 1,
      minLsn: 1,
      minDiverged: false,
      sawStale: false,
      hlMaj: '',
      hlMin: '',
      minNote: '',
      msg: 'Red conectada (5/5): las escrituras se replican a los 5 nodos. Pulsa <b>Cortar la red (3 | 2)</b> para probar CP vs. AP.'
    };

    function render() {
      const partBtn = q('#c9part');
      partBtn.textContent = st.partitioned ? 'Sanar la red' : 'Cortar la red (3 | 2)';
      partBtn.setAttribute('aria-pressed', st.partitioned ? 'true' : 'false');
      partBtn.classList.toggle('v-danger-btn', st.partitioned);

      const majCls = st.hlMaj || (st.partitioned ? 'sage' : '');
      const minStale = st.partitioned && (st.minLsn < st.majLsn || st.minDiverged);
      const minCls = st.hlMin || (st.partitioned
        ? (st.mode === 'cp' ? 'danger' : (minStale ? 'warn' : 'soft'))
        : '');

      const majHeader = st.partitioned ? 'MAYORÍA · 3/5 (QUÓRUM)' : 'RED CONECTADA · 5/5';
      const minHeader = !st.partitioned
        ? 'RÉPLICAS · EN LÍNEA'
        : st.mode === 'cp'
          ? 'MINORÍA · 2/5 · SIN QUÓRUM'
          : (minStale ? 'MINORÍA · 2/5 · DESFASADO' : 'MINORÍA · 2/5 · RESPONDE');

      const minValLabel = st.minDiverged
        ? `x = ${st.minVal}* (rama)`
        : `x = ${st.minVal} · LSN ${st.minLsn}`;

      const divider = st.partitioned
        ? `<line x1="364" y1="10" x2="364" y2="202" stroke="var(--danger)" stroke-width="2.2" stroke-dasharray="6 5"/>
           <rect x="320" y="89" width="88" height="24" rx="12" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.3"/>
           <text x="364" y="105" text-anchor="middle" class="t-mono t-danger t-strong">PARTICIÓN</text>`
        : `<line class="line sage" x1="342" y1="74" x2="394" y2="74"/>
           <line class="line sage" x1="342" y1="150" x2="394" y2="150"/>`;

      const minBoxStroke = !st.partitioned ? 'var(--line)' : (st.mode === 'cp' ? 'var(--danger)' : 'var(--warn)');
      const minBoxFill = !st.partitioned ? 'var(--surface-2)' : (st.mode === 'cp' ? 'var(--danger-soft)' : 'var(--warn-soft)');

      q('#c9stage').innerHTML = `
        <svg viewBox="0 0 640 212" role="img" aria-label="Clúster de 5 nodos: mayoría 3 nodos y minoría 2 nodos en modo ${st.mode.toUpperCase()}">
          <rect x="12" y="10" width="330" height="192" rx="14" fill="var(--surface-2)" stroke="${st.partitioned ? 'var(--sage)' : 'var(--line)'}" stroke-width="1.2"/>
          <text x="24" y="29" class="t-tiny t-mono ${st.partitioned ? 't-sage t-strong' : ''}">${majHeader}</text>

          <line class="line" x1="177" y1="94" x2="96" y2="126"/>
          <line class="line" x1="177" y1="94" x2="258" y2="126"/>

          <g class="d-node ${majCls || 'leader'}">
            <rect x="108" y="40" width="138" height="54" rx="10"/>
            <text x="177" y="60" text-anchor="middle" class="t-strong">N1 · líder</text>
            <text x="177" y="80" text-anchor="middle" class="t-mono">x = ${st.majVal} · LSN ${st.majLsn}</text>
          </g>
          <g class="d-node ${majCls}">
            <rect x="26" y="126" width="140" height="56" rx="10"/>
            <text x="96" y="147" text-anchor="middle" class="t-strong">N2</text>
            <text x="96" y="167" text-anchor="middle" class="t-mono">x = ${st.majVal} · LSN ${st.majLsn}</text>
          </g>
          <g class="d-node ${majCls}">
            <rect x="188" y="126" width="140" height="56" rx="10"/>
            <text x="258" y="147" text-anchor="middle" class="t-strong">N3</text>
            <text x="258" y="167" text-anchor="middle" class="t-mono">x = ${st.majVal} · LSN ${st.majLsn}</text>
          </g>

          <rect x="394" y="10" width="234" height="192" rx="14" fill="${minBoxFill}" stroke="${minBoxStroke}" stroke-width="1.2"/>
          <text x="406" y="29" class="t-tiny t-mono ${st.partitioned ? (st.mode === 'cp' ? 't-danger t-strong' : 't-warn t-strong') : ''}">${minHeader}</text>

          <g class="d-node ${minCls}">
            <rect x="414" y="44" width="194" height="56" rx="10"/>
            <text x="428" y="65" class="t-strong">N4</text>
            <text x="596" y="65" text-anchor="end" class="t-tiny ${st.partitioned && st.mode === 'cp' ? 't-danger' : (minStale ? 't-warn' : '')}">${st.partitioned ? (st.mode === 'cp' ? 'sin quórum' : (minStale ? 'desfasado' : 'local')) : 'al día'}</text>
            <text x="428" y="86" class="t-mono">${esc(minValLabel)}</text>
          </g>
          <g class="d-node ${minCls}">
            <rect x="414" y="120" width="194" height="56" rx="10"/>
            <text x="428" y="141" class="t-strong">N5</text>
            <text x="596" y="141" text-anchor="end" class="t-tiny ${st.partitioned && st.mode === 'cp' ? 't-danger' : (minStale ? 't-warn' : '')}">${st.partitioned ? (st.mode === 'cp' ? 'sin quórum' : (minStale ? 'desfasado' : 'local')) : 'al día'}</text>
            <text x="428" y="162" class="t-mono">${esc(minValLabel)}</text>
          </g>
          ${st.minNote ? `<text x="511" y="194" text-anchor="middle" class="t-mono ${st.mode === 'cp' ? 't-danger' : 't-warn'} t-strong">${esc(st.minNote)}</text>` : ''}

          ${divider}
        </svg>`;

      q('#c9out').innerHTML = `${st.msg} <span class="verdict">En CP la minoría no responde: prioriza consistencia. En AP responde con el dato viejo: prioriza disponibilidad. <b>La partición no se elige: el sistema decide qué hacer cuando pasa.</b></span>`;
    }

    function togglePartition() {
      st.hlMaj = ''; st.hlMin = ''; st.minNote = '';
      if (!st.partitioned) {
        st.partitioned = true;
        st.msg = `<b>Red partida (3 | 2) en modo ${st.mode.toUpperCase()}:</b> escribe en la mayoría y prueba leer o escribir en la minoría.`;
      } else {
        st.partitioned = false;
        const hadDivergence = st.minDiverged;
        const hadLag = st.minLsn < st.majLsn;
        const oldMinVal = st.minVal;
        st.minVal = st.majVal;
        st.minLsn = st.majLsn;
        st.minDiverged = false;
        st.hlMaj = 'sage'; st.hlMin = 'sage';
        if (hadDivergence) {
          st.msg = `<b>Red sanada:</b> conflicto detectado (minoría tenía x = ${oldMinVal}* vs. mayoría x = ${st.majVal}, LSN ${st.majLsn}). Se impone el mayor LSN de la mayoría; la escritura de la minoría exige reconciliación.`;
        } else if (st.sawStale) {
          st.msg = `<b>Red sanada:</b> se propaga <b>x = ${st.majVal} (LSN ${st.majLsn})</b> a N4 y N5. La lectura anterior de la minoría quedó como <b>no linearizable</b> (sirvió un dato ya superado).`;
        } else if (hadLag) {
          st.msg = `<b>Red sanada:</b> la mayoría propaga <b>x = ${st.majVal} (LSN ${st.majLsn})</b> hacia N4 y N5; los 5 nodos vuelven a estar al día.`;
        } else {
          st.msg = '<b>Red sanada:</b> los 5 nodos vuelven a comunicarse con el mismo estado.';
        }
        st.sawStale = false;
      }
      render();
    }

    q('#c9mode').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        st.mode = btn.dataset.m;
        st.hlMaj = ''; st.hlMin = ''; st.minNote = '';
        setGroupPressed(q('#c9mode'), btn);
        st.msg = st.mode === 'cp'
          ? 'Modo <b>CP (consenso/linearizable)</b>: la minoría sin quórum rechaza lecturas y escrituras.'
          : 'Modo <b>AP (disponible)</b>: ambos lados siguen respondiendo aunque los datos queden desfasados.';
        render();
      };
    });
    q('#c9part').onclick = togglePartition;

    q('#c9wmaj').onclick = () => {
      st.hlMin = ''; st.minNote = '';
      st.majVal += 1;
      st.majLsn += 1;
      st.hlMaj = 'sage';
      if (!st.partitioned) {
        st.minVal = st.majVal;
        st.minLsn = st.majLsn;
        st.hlMin = 'sage';
        st.msg = `<b>Escritura confirmada (5/5):</b> todos los nodos suben a <b>x = ${st.majVal} (LSN ${st.majLsn})</b>.`;
      } else {
        st.msg = `<b>Escritura en mayoría (quórum 3/5):</b> confirmada <b>x = ${st.majVal} (LSN ${st.majLsn})</b> en N1–N3. La minoría no se entera.`;
      }
      render();
    };

    q('#c9rmaj').onclick = () => {
      st.hlMaj = 'sage'; st.hlMin = ''; st.minNote = '';
      st.msg = `<b>Lectura en mayoría:</b> responde <b>x = ${st.majVal} (LSN ${st.majLsn})</b> — al día y linearizable (tiene quórum).`;
      render();
    };

    q('#c9rmin').onclick = () => {
      st.hlMaj = '';
      if (!st.partitioned) {
        st.hlMin = 'sage'; st.minNote = '';
        st.msg = `<b>Lectura en N4/N5 (red sana):</b> responde <b>x = ${st.minVal} (LSN ${st.minLsn})</b>, al día.`;
      } else if (st.mode === 'cp') {
        st.hlMin = 'danger';
        st.minNote = 'ERROR: sin quórum';
        st.msg = '<b>Lectura en minoría rechazada (CP):</b> con solo 2 de 5 nodos no puede saber si quedó atrás, así que rechaza para no romper linearizabilidad.';
      } else {
        const stale = st.minLsn < st.majLsn || st.minDiverged;
        st.hlMin = stale ? 'warn' : 'sage';
        st.minNote = stale ? 'dato viejo / desfasado' : 'responde local';
        if (stale) st.sawStale = true;
        st.msg = stale
          ? `<b>Lectura en minoría (AP):</b> responde <b>x = ${st.minVal}${st.minDiverged ? '*' : ` (LSN ${st.minLsn})`}</b> — <b>dato desfasado</b> (la mayoría ya va en x = ${st.majVal}, LSN ${st.majLsn}).`
          : `<b>Lectura en minoría (AP):</b> responde <b>x = ${st.minVal} (LSN ${st.minLsn})</b>. Escribe en la mayoría para ver el desfase.`;
      }
      render();
    };

    q('#c9wmin').onclick = () => {
      st.hlMaj = '';
      if (!st.partitioned) {
        st.majVal += 1; st.majLsn += 1;
        st.minVal = st.majVal; st.minLsn = st.majLsn;
        st.hlMaj = 'sage'; st.hlMin = 'sage'; st.minNote = '';
        st.msg = `<b>Red sana:</b> escritura redirigida al líder y confirmada en los 5 nodos (<b>x = ${st.majVal}, LSN ${st.majLsn}</b>).`;
      } else if (st.mode === 'cp') {
        st.hlMin = 'danger';
        st.minNote = 'RECHAZADA: sin quórum';
        st.msg = '<b>Escritura en minoría rechazada (CP):</b> sin mayoría (2/5) no hay quórum; evita crear una rama divergente.';
      } else {
        st.minVal = st.majVal + 10;
        st.minDiverged = true;
        st.hlMin = 'warn';
        st.minNote = `conflicto: x=${st.minVal}*`;
        st.msg = `<b>Escritura en minoría aceptada (AP):</b> N4 y N5 guardan <b>x = ${st.minVal}*</b> localmente. Ahora hay <b>valores divergentes</b> que chocarán al sanar la red.`;
      }
      render();
    };

    q('#c9reset').onclick = () => {
      Object.assign(st, {
        partitioned: false, majVal: 1, majLsn: 1, minVal: 1, minLsn: 1,
        minDiverged: false, sawStale: false, hlMaj: '', hlMin: '', minNote: '',
        msg: 'Reiniciado (5/5 en x = 1, LSN 1). Corta la red y compara CP vs. AP.'
      });
      render();
    };

    render();
    return () => {};
  };

  /* =========================================================================
   * ch10 · MapReduce (ligero · evoluciona)
   * 4 columnas + chip de costo de red en Shuffle + fallo y reintento Mapper 2
   * ========================================================================= */
  D.ch10 = function (root) {
    const kv = (t, cls) => `<span class="kv${cls ? ' ' + cls : ''}">${t}</span>`;
    const STEPS = [
      '<b>Entrada (splits):</b> dos bloques inmutables, uno por cada línea. La entrada no se modifica nunca: eso hace seguro reintentar cualquier tarea.',
      '<b>Map:</b> cada mapper recorre su bloque en paralelo y emite pares <code>(palabra, 1)</code> sin agrupar todavía. Prueba <b>Falla el mapper 2</b>.',
      '<b>Shuffle:</b> agrupa por clave para llevar todas las copias de cada palabra al mismo reducer. <b>Mueve datos por la red y disco</b>: es la fase cara.',
      '<b>Reduce:</b> suma los unos de cada clave y emite el conteo final (<code>el:3, y:2, perro:2, gato:1, la:1, gata:1</code>).'
    ];

    root.innerHTML = `
      <div class="d-pipeline" id="c10pipe"></div>
      <div class="d-stepbar">
        <button type="button" class="btn sm" id="c10prev" aria-label="Paso anterior">←</button>
        <button type="button" class="btn sm" id="c10next">Siguiente paso</button>
        <button type="button" class="btn sm" id="c10fail" aria-pressed="false">Falla el mapper 2</button>
        <div class="d-dots" id="c10dots"></div>
      </div>
      <div class="d-readout" id="c10out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    let step = 0, failedM2 = false;

    function buildCols() {
      const m1Pairs = `${kv('(el,1)')}${kv('(gato,1)')}${kv('(y,1)')}${kv('(el,1)')}${kv('(perro,1)')}`;
      const m2Pairs = `${kv('(el,1)')}${kv('(perro,1)')}${kv('(y,1)')}${kv('(la,1)')}${kv('(gata,1)')}`;
      const mapHtml = `
        <div class="v-map-box">
          <div class="v-map-lbl"><span>Mapper 1</span><span>ok</span></div>
          <div>${m1Pairs}</div>
        </div>
        <div class="v-map-box${failedM2 ? ' is-dead' : ''}">
          <div class="v-map-lbl"><span>Mapper 2</span><span>${failedM2 ? 'caído ✗' : 'ok'}</span></div>
          ${failedM2 ? '<div class="v-dead-note">salida parcial descartada</div>' : `<div>${m2Pairs}</div>`}
        </div>
        ${failedM2 ? `<div class="v-map-box is-retry">
          <div class="v-map-lbl"><span>Mapper 2 (reintento)</span><span>ok ✓</span></div>
          <div>${m2Pairs}</div>
        </div>` : ''}`;

      return [
        { name: 'Entrada (splits)', html: `${kv('«el gato y el perro»')}${kv('«el perro y la gata»')}` },
        { name: 'Map', html: mapHtml },
        {
          name: 'Shuffle',
          html: `<div class="v-net-chip">mueve datos por la red</div><div>
            ${kv('el → [1,1,1]', 'hl')}${kv('y → [1,1]', 'hl')}${kv('perro → [1,1]', 'hl')}${kv('gato → [1]')}${kv('la → [1]')}${kv('gata → [1]')}
          </div>`
        },
        {
          name: 'Reduce',
          html: `${kv('el → 3', 'sage')}${kv('y → 2', 'sage')}${kv('perro → 2', 'sage')}${kv('gato → 1', 'sage')}${kv('la → 1', 'sage')}${kv('gata → 1', 'sage')}`
        }
      ];
    }

    function render() {
      const cols = buildCols();
      q('#c10pipe').innerHTML = cols.map((c, k) =>
        `<div class="pipe-col${k <= step ? ' on' : ''}${k === step ? ' is-cur' : ''}"><h5>${c.name}</h5><div>${c.html}</div></div>`
      ).join('');

      q('#c10dots').innerHTML = STEPS.map((_, k) => `<i class="${k === step ? 'on' : ''}"></i>`).join('');
      q('#c10prev').disabled = step === 0;
      q('#c10next').disabled = step === STEPS.length - 1;

      const canFail = step === 1 || step === 2;
      const failBtn = q('#c10fail');
      failBtn.disabled = !canFail;
      failBtn.setAttribute('aria-pressed', failedM2 ? 'true' : 'false');
      failBtn.classList.toggle('v-danger-btn', failedM2 && canFail);
      failBtn.textContent = failedM2 ? 'Limpiar fallo' : 'Falla el mapper 2';

      let msg = STEPS[step];
      if (failedM2 && canFail) {
        msg = '<b>Mapper 2 falló y se re-ejecuta en otra máquina:</b> lee el mismo bloque inmutable («el perro y la gata») → <b>misma entrada → misma salida, sin pisar otros trabajos</b>.';
      }
      q('#c10out').innerHTML = msg;
    }

    q('#c10prev').onclick = () => { if (step > 0) { step -= 1; if (step === 0) failedM2 = false; render(); } };
    q('#c10next').onclick = () => { if (step < STEPS.length - 1) { step += 1; render(); } };
    q('#c10fail').onclick = () => { failedM2 = !failedM2; render(); };

    render();
    return () => {};
  };

  /* =========================================================================
   * ch11 · Event time, ventanas y eventos tardíos (ligero · reemplaza)
   * Eje event time (12:00–12:03), carril llegada, watermark y descartar/retraction
   * ========================================================================= */
  D.ch11 = function (root) {
    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c11mode" role="group" aria-label="Manejo de eventos tardíos" style="margin:0">
          <button type="button" data-m="drop" class="on" aria-pressed="true">Descartar</button>
          <button type="button" data-m="retract" aria-pressed="false">Corregir (retraction)</button>
        </div>
        <div class="d-row" style="margin:0">
          <button type="button" class="btn sm" id="c11ontime">Evento a tiempo</button>
          <button type="button" class="btn sm" id="c11late">Evento tardío (90 s tarde)</button>
          <button type="button" class="btn sm" id="c11wm">Avanzar watermark</button>
          <button type="button" class="btn sm" id="c11reset">Reiniciar</button>
        </div>
      </div>
      <div class="d-stage" id="c11stage"></div>
      <div class="d-readout" id="c11out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    const WM_STOPS = [45, 60, 120, 180]; // 12:00:45, 12:01:00, 12:02:00, 12:03:00 (aligns cleanly on window borders!)

    function fmtSec(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `12:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    let st;
    function initState() {
      st = {
        mode: st ? st.mode : 'drop',
        wmIdx: 0, // 12:00:45 -> W1 still open; 1 click closes [12:00-12:01)
        events: [
          { t: 15, late: false, status: 'ok' },
          { t: 38, late: false, status: 'ok' },
          { t: 70, late: false, status: 'ok' }
        ],
        windows: [
          { id: 0, label: '12:00–12:01', start: 0, end: 60, count: 2, prevCount: null, retracted: false },
          { id: 1, label: '12:01–12:02', start: 60, end: 120, count: 1, prevCount: null, retracted: false },
          { id: 2, label: '12:02–12:03', start: 120, end: 180, count: 0, prevCount: null, retracted: false }
        ],
        dropped: [],
        onTimeSeq: 0,
        lateSeq: 0,
        msg: 'Pulsa <b>Avanzar watermark</b> para cerrar la ventana [12:00–12:01) y luego lanza un <b>Evento tardío</b>.'
      };
    }

    function render() {
      const wmSec = WM_STOPS[st.wmIdx];
      const x0 = 104, totalW = 408; // 0..180s -> x=104..512 (136px per minute)
      const toX = sec => x0 + (Math.max(0, Math.min(180, sec)) / 180) * totalW;
      const wmX = toX(wmSec);

      // Axis ticks
      let ticks = '';
      [0, 60, 120, 180].forEach(sec => {
        const x = toX(sec);
        ticks += `<line x1="${x}" y1="26" x2="${x}" y2="210" stroke="var(--line)" stroke-width="1"/>
          <text x="${x}" y="18" text-anchor="middle" class="t-mono t-tiny">12:0${sec / 60}</text>`;
      });

      // Top lane: arriving events (last 7 so it stays crisp)
      const shownEvts = st.events.slice(-7);
      let evtsSvg = '';
      shownEvts.forEach((ev, idx) => {
        const cx = toX(ev.t);
        const cy = 42 + (idx % 4) * 18;
        const fill = ev.status === 'drop' ? 'var(--danger)' : ev.late ? 'var(--warn)' : 'var(--sage)';
        const lbl = ev.late ? `${fmtSec(ev.t)} tarde` : fmtSec(ev.t);
        const anchor = cx > 440 ? 'end' : 'start';
        const tx = cx > 440 ? cx - 9 : cx + 9;
        evtsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="5.5" fill="${fill}" stroke="var(--surface)" stroke-width="1.2"/>
          <text x="${tx.toFixed(1)}" y="${cy + 4}" text-anchor="${anchor}" class="t-mono ${ev.status === 'drop' ? 't-danger' : ev.late ? 't-warn t-strong' : 't-tiny'}">${lbl}</text>`;
        if (ev.late && idx === shownEvts.length - 1) {
          if (ev.status === 'drop') {
            evtsSvg += `<path class="line dash danger" d="M ${cx.toFixed(1)},${cy + 6} Q 420,108 522,148" marker-end="url(#c11-arr-danger)"/>`;
          } else {
            evtsSvg += `<line class="line dash warn" x1="${cx.toFixed(1)}" y1="${cy + 6}" x2="${cx.toFixed(1)}" y2="128" marker-end="url(#c11-arr-warn)"/>`;
          }
        }
      });

      // Bottom lane: 3 windows
      let winSvg = '';
      st.windows.forEach((w, idx) => {
        const wx = x0 + idx * 136 + 4;
        const closed = wmSec >= w.end;
        const cls = w.retracted ? 'warn' : (closed ? 'sage' : '');
        const countTxt = w.retracted ? `${w.prevCount} → ${w.count}` : `total: ${w.count}`;
        const statusTxt = w.retracted ? 'retraction (reemplaza)' : (closed ? 'cerrada' : 'abierta');
        winSvg += `<g class="d-node ${cls}">
          <rect x="${wx}" y="130" width="128" height="76" rx="10"/>
          <text x="${wx + 64}" y="150" text-anchor="middle" class="t-mono t-tiny">[${w.label})</text>
          <text x="${wx + 64}" y="172" text-anchor="middle" class="t-mono t-strong">${countTxt}</text>
          <text x="${wx + 64}" y="193" text-anchor="middle" class="t-tiny ${w.retracted ? 't-warn t-strong' : closed ? 't-sage' : ''}">${statusTxt}</text>
        </g>`;
      });

      // Dropped box on right
      const dropCls = st.dropped.length > 0 ? 'danger' : 'soft';
      const lastDrop = st.dropped.length ? fmtSec(st.dropped[st.dropped.length - 1]) : 'ninguno';
      const dropBox = `<g class="d-node ${dropCls}">
        <rect x="524" y="130" width="104" height="76" rx="10"/>
        <text x="576" y="150" text-anchor="middle" class="t-strong">Descartados</text>
        <text x="576" y="173" text-anchor="middle" class="t-mono t-strong ${st.dropped.length ? 't-danger' : ''}">${st.dropped.length}</text>
        <text x="576" y="193" text-anchor="middle" class="t-mono t-tiny">${lastDrop}</text>
      </g>`;

      // Watermark vertical line (drawn behind window cards, pill badge cleanly in divider lane)
      const wmLabel = fmtSec(wmSec).slice(0, 5);
      const wmLineBack = `<g class="v-wm-g" transform="translate(${wmX.toFixed(1)}, 0)">
        <line x1="0" y1="26" x2="0" y2="212" stroke="var(--blue)" stroke-width="2" stroke-dasharray="5 4"/>
      </g>`;
      const wmPillFront = `<g class="v-wm-g" transform="translate(${wmX.toFixed(1)}, 0)">
        <rect x="-34" y="106" width="68" height="20" rx="10" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.2"/>
        <text x="0" y="120" text-anchor="middle" class="t-mono t-blue t-strong">WM ${wmLabel}</text>
      </g>`;

      q('#c11stage').innerHTML = `
        <svg viewBox="0 0 640 218" role="img" aria-label="Event time con 3 ventanas de 1 minuto, watermark en ${fmtSec(wmSec)} y manejo de tardíos">
          ${arrowDefs('c11')}
          ${ticks}
          ${wmLineBack}
          <text x="12" y="56" class="t-strong">Llegada</text>
          <text x="12" y="72" class="t-tiny">processing time</text>
          <line x1="100" y1="116" x2="628" y2="116" stroke="var(--line)" stroke-width="1"/>
          <text x="12" y="160" class="t-strong">Por ventana</text>
          <text x="12" y="176" class="t-tiny">event time</text>
          ${evtsSvg}
          ${winSvg}
          ${dropBox}
          ${wmPillFront}
        </svg>`;

      q('#c11wm').disabled = st.wmIdx >= WM_STOPS.length - 1;
      q('#c11out').innerHTML = st.msg;
    }

    q('#c11mode').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        st.mode = btn.dataset.m;
        setGroupPressed(q('#c11mode'), btn);
        st.msg = st.mode === 'drop'
          ? 'Modo <b>Descartar</b>: los eventos con event time detrás del watermark caen a «Descartados».'
          : 'Modo <b>Corregir (retraction)</b>: un tardío reabre el conteo de su ventana y emite un resultado corregido que reemplaza al anterior.';
        render();
      };
    });

    q('#c11ontime').onclick = () => {
      const wmSec = WM_STOPS[st.wmIdx];
      // Place event in an open window (>= wmSec)
      const openWin = st.windows.find(w => wmSec < w.end);
      if (!openWin) {
        st.msg = 'Todas las ventanas mostradas ya cerraron. Pulsa <b>Reiniciar</b> para volver a 12:00.';
        render(); return;
      }
      const base = Math.max(openWin.start + 12, wmSec + 5);
      const t = Math.min(openWin.end - 6, base + (st.onTimeSeq++ % 3) * 11);
      st.events.push({ t, late: false, status: 'ok' });
      openWin.count += 1;
      st.msg = `<b>Evento a tiempo (${fmtSec(t)}):</b> cae dentro de la ventana abierta <b>[${openWin.label})</b> y sube el conteo a <b>${openWin.count}</b>.`;
      render();
    };

    q('#c11wm').onclick = () => {
      if (st.wmIdx >= WM_STOPS.length - 1) return;
      const prevWm = WM_STOPS[st.wmIdx];
      st.wmIdx += 1;
      const wmSec = WM_STOPS[st.wmIdx];
      const closedNow = st.windows.filter(w => prevWm < w.end && wmSec >= w.end);
      const wmStr = fmtSec(wmSec);
      const closedLabel = closedNow.length ? ` Cierra <b>[${closedNow[0].label})</b> con total ${closedNow[0].count}.` : '';
      st.msg = `<b>Watermark → ${wmStr}.</b>${closedLabel} <span class="verdict">El watermark es una promesa: a partir de aquí no espero más eventos anteriores a ${wmStr}. Si llegan, los descarto o corrijo el resultado.</span>`;
      render();
    };

    q('#c11late').onclick = () => {
      // Ensure W1 [12:00-12:01) is behind watermark so late event is truly late
      let autoNote = '';
      if (st.wmIdx === 0) {
        st.wmIdx = 1; // 12:01:00 closes W1
        autoNote = ' (el watermark ya cruzó 12:01:00)';
      }
      const wmSec = WM_STOPS[st.wmIdx];
      const t = 22 + (st.lateSeq++ % 3) * 14; // 12:00:22, 12:00:36, 12:00:50 -> always inside closed W1!
      const w = st.windows[0];
      if (st.mode === 'drop') {
        st.events.push({ t, late: true, status: 'drop' });
        st.dropped.push(t);
        st.msg = `<b>Evento tardío (${fmtSec(t)}, llegó 90 s tarde)${autoNote}:</b> llegó detrás del watermark (${fmtSec(wmSec)}) → <b>descartado</b>; el resultado de [${w.label}) no cambia (${w.count}).`;
      } else {
        st.events.push({ t, late: true, status: 'retract' });
        w.prevCount = w.count;
        w.count += 1;
        w.retracted = true;
        st.msg = `<b>Evento tardío (${fmtSec(t)}, llegó 90 s tarde)${autoNote}:</b> la ventana [${w.label}) emite una <b>retraction (${w.prevCount} → ${w.count})</b> — este resultado reemplaza al anterior.`;
      }
      render();
    };

    q('#c11reset').onclick = () => { initState(); render(); };

    initState();
    render();
    return () => {};
  };

  /* =========================================================================
   * ch12 · Una fuente, muchas vistas derivadas (referencia · reemplaza)
   * Log fuente -> 4 derivados; flujo (stagger 80 ms, sin volver atrás) vs lote
   * ========================================================================= */
  D.ch12 = function (root) {
    const ITEMS = ['Índice de búsqueda', 'Caché', 'Vista materializada', 'Modelo'];
    const EVENTS = ['pedido creado', 'pago aprobado', 'stock reservado', 'envío despachado', 'precio actualizado'];

    root.innerHTML = `
      <div class="d-row" style="justify-content:space-between">
        <div class="d-tabs" id="c12mode" role="group" aria-label="Modo de actualización" style="margin:0">
          <button type="button" data-m="flow" class="on" aria-pressed="true">Por flujo</button>
          <button type="button" data-m="batch" aria-pressed="false">Por lote</button>
        </div>
        <div class="d-row" style="margin:0">
          <button type="button" class="btn sm" id="c12evt">Llega un evento</button>
          <button type="button" class="btn sm v-warn-btn" id="c12run" hidden>Correr el lote</button>
        </div>
      </div>
      <div class="derived-grid">
        <div class="src-box">
          <h4>Fuente de verdad</h4>
          <p>Log de eventos · append-only</p>
          <div class="v-src-log" id="c12log"></div>
        </div>
        <div class="derived-list" id="c12list">
          ${ITEMS.map(name => `<div class="derived-item"><span class="v-dname">${name}</span><span class="v-dst">al día</span></div>`).join('')}
        </div>
      </div>
      <div class="d-readout" id="c12out" aria-live="polite"></div>`;

    const q = s => root.querySelector(s);
    const listEls = Array.from(q('#c12list').children);
    let mode = 'flow';
    let seq = 0;
    let syncedSeq = 0;
    let logItems = [];
    let timers = [];
    let disposed = false;

    const CLOSING = 'Si un derivado se puede reconstruir desde la fuente, un bug o una caída se arregla reprocesando.';

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function paintLog() {
      const box = q('#c12log');
      if (!logItems.length) {
        box.innerHTML = '<div class="v-src-entry" style="color:var(--faint)">(sin eventos todavía)</div>';
        return;
      }
      box.innerHTML = logItems.slice(-3).map((item, i, arr) =>
        `<div class="v-src-entry${i === arr.length - 1 ? ' is-latest' : ''}">#${item.id} · ${esc(item.name)}</div>`
      ).join('');
    }

    function setRow(el, cls, txt) {
      el.classList.remove('live', 'stale');
      if (cls) el.classList.add(cls);
      el.querySelector('.v-dst').textContent = txt;
    }

    function say(lead) {
      q('#c12out').innerHTML = `${lead} <span class="verdict">${CLOSING}</span>`;
    }

    function applyUpToDate(targetSeq) {
      clearTimers();
      const rm = isRM();
      listEls.forEach((el, idx) => {
        const done = () => setRow(el, 'live', `al día · #${targetSeq}`);
        if (rm) done();
        else timers.push(setTimeout(() => { if (!disposed) done(); }, idx * 80));
      });
      syncedSeq = targetSeq;
    }

    function onEvent() {
      seq += 1;
      const name = EVENTS[(seq - 1) % EVENTS.length];
      logItems.push({ id: seq, name });
      paintLog();

      if (mode === 'flow') {
        applyUpToDate(seq);
        say(`<b>Por flujo (#${seq} · ${name}):</b> cada derivado recibe el evento casi al instante y queda al día.`);
      } else {
        clearTimers();
        listEls.forEach(el => setRow(el, 'stale', `desfasado · falta #${seq}`));
        q('#c12run').disabled = false;
        say(`<b>Por lote (#${seq} · ${name}):</b> quedó en el log fuente, pero los 4 derivados siguen desfasados hasta pulsar <b>Correr el lote</b>.`);
      }
    }

    function onRunBatch() {
      if (mode !== 'batch' || seq === syncedSeq) return;
      applyUpToDate(seq);
      q('#c12run').disabled = true;
      say(`<b>Lote ejecutado hasta #${seq}:</b> los 4 derivados se reconstruyen desde el log y vuelven a quedar al día.`);
    }

    q('#c12mode').querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        clearTimers();
        mode = btn.dataset.m;
        setGroupPressed(q('#c12mode'), btn);
        const runBtn = q('#c12run');
        runBtn.hidden = mode !== 'batch';
        runBtn.disabled = seq === syncedSeq;
        if (mode === 'flow' && seq > syncedSeq) {
          applyUpToDate(seq);
          say(`<b>Modo flujo:</b> los derivados alcanzan el evento #${seq} sin esperar a un lote.`);
        } else {
          say(mode === 'flow'
            ? '<b>Modo flujo:</b> cada evento propaga a los 4 derivados en cuanto llega.'
            : '<b>Modo lote:</b> los eventos se acumulan en la fuente y los derivados quedan desfasados hasta correr el lote.');
        }
      };
    });

    q('#c12evt').onclick = onEvent;
    q('#c12run').onclick = onRunBatch;

    paintLog();
    say('Pulsa <b>Llega un evento</b> para ver cómo se actualizan los 4 derivados desde una única fuente.');
    return () => { disposed = true; clearTimers(); };
  };
})();
