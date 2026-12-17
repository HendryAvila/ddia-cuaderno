// DDIA · aplicación: rutas, progreso, notas y render
(function () {
  'use strict';
  const chapters = (DDIA.chapters || []).slice().sort((a, b) => a.num - b.num);
  DDIA.chapters = chapters;
  const byNum = {};
  chapters.forEach(c => { byNum[c.num] = c; });

  const SIDE = {
    1: 'Fiables, escalables, mantenibles', 2: 'Modelos de datos y consultas', 3: 'Almacenamiento y recuperación',
    4: 'Codificación y evolución', 5: 'Replicación', 6: 'Particionado', 7: 'Transacciones',
    8: 'Problemas de lo distribuido', 9: 'Consistencia y consenso', 10: 'Procesamiento por lotes',
    11: 'Procesamiento de flujos', 12: 'El futuro de los sistemas'
  };
  const PKEY = 'ddia.progress.v1', NKEY = 'ddia.notes.v1';

  const main = document.getElementById('main');
  const side = document.getElementById('side');
  const scrim = document.getElementById('scrim');
  const toastEl = document.getElementById('toast');
  let cleanup = null;
  let figCleanups = [];
  let toastTimer = null;

  function load(key, fb) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fb : v; } catch (e) { return fb; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* sin storage */ } }
  let progress = load(PKEY, {});
  let notes = load(NKEY, {});
  const statusOf = c => progress[c.id] || 'todo';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  function effortDots(n) {
    let h = '';
    for (let i = 1; i <= 3; i++) h += `<i class="${i <= n ? 'on' : ''}"></i>`;
    return h;
  }
  function statusLabel(s) { return s === 'done' ? 'Leído' : s === 'reading' ? 'Leyendo' : 'Pendiente'; }

  /* ---- notas y exportación a Obsidian ---- */
  function notesCount() { return chapters.filter(c => (notes[c.id] || '').trim()).length; }
  function baseUrl() { return (DDIA.exportMd && DDIA.exportMd.siteBase) ? DDIA.exportMd.siteBase() : location.href.split('#')[0]; }
  function exportEntries(onlyWithNotes) {
    return chapters
      .filter(c => !onlyWithNotes || (notes[c.id] || '').trim())
      .map(c => {
        const t = (DDIA.toc && DDIA.toc[c.num]) || {};
        return {
          num: c.num, titleEs: c.titleEs, title: c.title, short: SIDE[c.num] || c.titleEs,
          start: t.start, end: t.end, status: statusOf(c), note: notes[c.id] || ''
        };
      })
      .sort((a, b) => a.num - b.num);
  }
  function exportChapterEntry(c) {
    const t = (DDIA.toc && DDIA.toc[c.num]) || {};
    return { num: c.num, titleEs: c.titleEs, title: c.title, short: SIDE[c.num] || c.titleEs, start: t.start, end: t.end, status: statusOf(c), note: notes[c.id] || '' };
  }
  function downloadZip() {
    const list = exportEntries(true);
    if (!list.length) { toast('Todavía no hay notas para exportar'); return; }
    const X = DDIA.exportMd, base = baseUrl();
    const files = [{ name: 'DDIA 00 - Índice de notas.md', text: X.indexFile(list, base) }]
      .concat(list.map(e => ({ name: X.chapterFileName(e), text: X.chapterMarkdown(e) })))
      .concat([{ name: 'DDIA - todas las notas.md', text: X.allInOneMarkdown(list, base) }]);
    X.download('ddia-notas-' + X.today() + '.zip', X.buildZip(files), 'application/zip');
    toast('ZIP descargado — descomprímelo dentro de tu vault');
  }
  function downloadAllMd() {
    const list = exportEntries(true);
    if (!list.length) { toast('Todavía no hay notas para exportar'); return; }
    const X = DDIA.exportMd;
    X.download('ddia-notas-' + X.today() + '.md', X.allInOneMarkdown(list, baseUrl()), 'text/markdown;charset=utf-8');
    toast('Markdown descargado');
  }
  function copyAllMd() {
    const list = exportEntries(true);
    if (!list.length) { toast('Todavía no hay notas para exportar'); return; }
    const md = DDIA.exportMd.allInOneMarkdown(list, baseUrl());
    const done = () => toast('Copiado — pégalo en Obsidian');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(md).then(done, () => toast('No se pudo copiar; usa Descargar'));
    else toast('Este navegador no deja copiar; usa Descargar');
  }

  /* ---- libretita flotante (el chanchito), glosario al vuelo y sincronía de notas ---- */
  let npState = { open: false, chId: null, num: null };
  let noteSaveTimer = null;

  function notePadEls() {
    return {
      root: document.getElementById('notepad'), pill: document.getElementById('npPill'), ta: document.getElementById('npTa'),
      cap: document.getElementById('npCap'), pillCap: document.getElementById('npPillCap'), dot: document.getElementById('npDot'),
      saved: document.getElementById('npSaved'), gq: document.getElementById('npGq'), gres: document.getElementById('npGres')
    };
  }
  function npPrefGet() { const v = load('ddia.notepad.open.v1', null); return v === null ? null : !!v; }
  function setNotepadOpen(open, opts) {
    opts = opts || {};
    const e = notePadEls(); if (!e.root) return;
    npState.open = !!open;
    e.root.classList.toggle('is-open', npState.open);
    e.pill.setAttribute('aria-expanded', npState.open ? 'true' : 'false');
    if (opts.persist !== false) save('ddia.notepad.open.v1', npState.open ? 1 : 0);
    if (opts.focus) { if (npState.open) e.ta.focus({ preventScroll: true }); else e.pill.focus({ preventScroll: true }); }
  }
  function updateNotepad() {
    const e = notePadEls(); if (!e.root) return;
    const m = (location.hash || '').match(/^#\/ch\/(\d+)$/);
    const c = m ? byNum[Number(m[1])] : null;
    if (!c) { e.root.hidden = true; npState.chId = null; npState.num = null; return; }
    e.root.hidden = false;
    if (npState.chId !== c.id) {
      npState.chId = c.id; npState.num = c.num;
      e.ta.setAttribute('data-note-for', c.id);
      e.ta.setAttribute('aria-label', 'Notas del capítulo ' + c.num + ': ' + c.titleEs);
      e.ta.value = notes[c.id] || '';
      e.cap.textContent = 'cap. ' + String(c.num).padStart(2, '0');
      e.pillCap.textContent = String(c.num);
      e.saved.setAttribute('data-saved-for', c.id);
      e.gq.value = '';
      renderGlossaryResults();
    } else if (document.activeElement !== e.ta && e.ta.value !== (notes[c.id] || '')) {
      e.ta.value = notes[c.id] || '';
    }
    e.dot.hidden = !((notes[c.id] || '').trim());
  }
  function handleNoteInput(chId, srcEl) {
    notes[chId] = srcEl.value;
    document.querySelectorAll('textarea[data-note-for="' + chId + '"]').forEach(el => { if (el !== srcEl && el.value !== notes[chId]) el.value = notes[chId]; });
    if (npState.chId === chId) { const d = document.getElementById('npDot'); if (d) d.hidden = !notes[chId].trim(); }
    clearTimeout(noteSaveTimer);
    noteSaveTimer = setTimeout(() => {
      save(NKEY, notes);
      document.querySelectorAll('[data-saved-for="' + chId + '"]').forEach(el => { el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 1400); });
      renderSidebar(); setActive(location.hash);
    }, 350);
  }
  function copyChapterMd(num) {
    const c = byNum[num]; if (!c) return;
    const md = DDIA.exportMd.chapterMarkdown(Object.assign(exportChapterEntry(c), { note: notes[c.id] || '' }));
    const done = () => toast('Copiado — pégalo en Obsidian');
    const fail = () => toast('No se pudo copiar; usa Descargar .md');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(md).then(done, fail);
    else fail();
  }
  function downloadChapterMd(num) {
    const c = byNum[num]; if (!c) return;
    const e = exportChapterEntry(c);
    DDIA.exportMd.download(DDIA.exportMd.chapterFileName(e), DDIA.exportMd.chapterMarkdown(e), 'text/markdown;charset=utf-8');
    toast('Markdown del capítulo descargado');
  }

  function normKey(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[«»"'“”‘’.,;:¿?¡!()\/\-]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function glossaryRank(q) {
    const nq = normKey(q);
    if (!nq) return [];
    const out = [];
    (DDIA.glossary || []).forEach((t) => {
      const nt = normKey(t.t), main = normKey(String(t.t).replace(/\(.*?\)/g, ' ')), nd = normKey(t.d);
      let sc = -1;
      if (nt === nq || main === nq) sc = 0;
      else if (nt.indexOf(nq) === 0 || main.indexOf(nq) === 0) sc = 1;
      else if ((' ' + nt + ' ').indexOf(' ' + nq + ' ') >= 0 || (' ' + main + ' ').indexOf(' ' + nq + ' ') >= 0) sc = 2;
      else if (nt.indexOf(nq) >= 0 || main.indexOf(nq) >= 0) sc = 3;
      else if (nd.indexOf(nq) >= 0) sc = 4;
      if (sc >= 0) out.push({ t, s: sc });
    });
    out.sort((a, b) => a.s - b.s || a.t.t.localeCompare(b.t.t, 'es'));
    return out;
  }
  function renderGlossaryResults() {
    const inp = document.getElementById('npGq'), box = document.getElementById('npGres');
    if (!inp || !box) return;
    const q = inp.value.trim();
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const ranked = glossaryRank(q);
    box.hidden = false;
    if (!ranked.length) {
      box.innerHTML = '<div class="gr-none">Sin resultados para «' + esc(q) + '». Prueba con otra palabra.</div>';
      return;
    }
    const shown = ranked.slice(0, 3);
    let html = shown.map(r => `<div class="gr"><div class="gr-t"><span>${esc(r.t.t)}</span><a class="gr-ch" href="#/ch/${r.t.ch}">cap. ${r.t.ch}</a></div><p class="gr-d">${esc(r.t.d)}</p></div>`).join('');
    const moreLabel = ranked.length > shown.length ? ('Ver las ' + ranked.length + ' coincidencias en el glosario →') : 'Abrir en el glosario →';
    html += '<a class="gr-more" href="#/glosario?q=' + encodeURIComponent(q) + '">' + moreLabel + '</a>';
    box.innerHTML = html;
  }
  function hideGpop() { const p = document.getElementById('gpop'); if (p && !p.hidden) p.hidden = true; }
  function lookupSelection(text) {
    const nq = normKey(text);
    if (!nq || nq.length < 2) return [];
    const words = nq.split(' ').filter(Boolean);
    if (words.length > 5) return [];
    const ranked = glossaryRank(nq);
    if (!ranked.length) return [];
    const exact = ranked.filter(r => r.s === 0);
    if (exact.length) return exact.slice(0, 2);
    if (words.length === 1) {
      const tok = ranked.filter(r => r.s <= 2);
      if (tok.length) return tok.slice(0, 3);
      return ranked.filter(r => r.s === 3).slice(0, 1);
    }
    return ranked.filter(r => r.s <= 1).slice(0, 1);
  }
  function showGpop(matches, rect) {
    const p = document.getElementById('gpop'); if (!p) return;
    const m = matches[0];
    document.getElementById('gpopTerm').textContent = m.t.t;
    document.getElementById('gpopDef').textContent = m.t.d;
    const ch = document.getElementById('gpopCh');
    ch.textContent = 'cap. ' + m.t.ch + ' →'; ch.setAttribute('href', '#/ch/' + m.t.ch);
    const more = document.getElementById('gpopMore');
    if (matches.length > 1) { more.textContent = 'también: ' + matches.slice(1).map(x => x.t.t).join(' · '); more.hidden = false; }
    else { more.hidden = true; more.textContent = ''; }
    p.hidden = false; p.style.visibility = 'hidden'; p.style.left = '0px'; p.style.top = '0px';
    const pw = p.offsetWidth, ph = p.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(8, Math.min(vw - pw - 8, left));
    let top = rect.top - ph - 10;
    if (top < 8) top = Math.min(vh - ph - 8, rect.bottom + 10);
    p.style.left = Math.round(left) + 'px'; p.style.top = Math.round(Math.max(8, top)) + 'px'; p.style.visibility = '';
  }
  function maybeGpop(e) {
    if (e && e.target && e.target.closest && e.target.closest('#gpop, .notepad')) return;
    if (!/^#\/ch\/\d+$/.test(location.hash || '')) { hideGpop(); return; }
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || !sel.rangeCount || sel.isCollapsed) { hideGpop(); return; }
    const node = sel.anchorNode;
    const el = node ? (node.nodeType === 1 ? node : node.parentElement) : null;
    if (!el) { hideGpop(); return; }
    if (!el.closest('.ch') || el.closest('textarea, input, .notepad')) { hideGpop(); return; }
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (!text || text.length > 64) { hideGpop(); return; }
    const ms = lookupSelection(text);
    if (!ms.length) { hideGpop(); return; }
    const range = sel.getRangeAt(0).cloneRange();
    const rects = range.getClientRects();
    const rect = (rects && rects.length) ? rects[0] : range.getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) { hideGpop(); return; }
    showGpop(ms, rect);
  }
  function initGpop() {
    const p = document.getElementById('gpop'); if (!p) return;
    document.addEventListener('mouseup', maybeGpop);
    document.addEventListener('keyup', e => {
      const k = e.key;
      if ((k === 'Shift' || k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown')) {
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && sel.rangeCount && !sel.isCollapsed) maybeGpop(null);
      }
    });
    window.addEventListener('scroll', () => hideGpop(), { passive: true, capture: true });
    window.addEventListener('resize', hideGpop);
    const x = document.getElementById('gpopX'); if (x) x.addEventListener('click', hideGpop);
  }
  function initNotepad() {
    const e = notePadEls(); if (!e.root || !e.pill) return;
    const pref = npPrefGet();
    const startOpen = pref === null ? (window.innerWidth >= 1000) : pref;
    npState.open = startOpen;
    e.root.classList.toggle('is-open', startOpen);
    e.pill.setAttribute('aria-expanded', startOpen ? 'true' : 'false');
    e.pill.addEventListener('click', () => setNotepadOpen(true, { focus: true }));
    document.getElementById('npMin').addEventListener('click', () => setNotepadOpen(false, { focus: true }));
    e.ta.addEventListener('input', () => { if (npState.chId) handleNoteInput(npState.chId, e.ta); });
    document.getElementById('npCopy').addEventListener('click', () => { if (npState.num) copyChapterMd(npState.num); });
    document.getElementById('npDl').addEventListener('click', () => { if (npState.num) downloadChapterMd(npState.num); });
    e.gq.value = ''; renderGlossaryResults();
    e.gq.addEventListener('input', renderGlossaryResults);
  }

  /* ---------- sidebar ---------- */
  function renderSidebar() {
    const nav = document.getElementById('sidenav');
    let html = `<a class="side-link" href="#/" data-route="home">Método de lectura</a>`;
    DDIA.parts.forEach(p => {
      html += `<div class="side-part">Parte ${p.roman} · ${p.name}</div>`;
      chapters.filter(c => c.part === p.id).forEach(c => {
        html += `<a class="side-ch" href="#/ch/${c.num}" data-ch="${c.id}">
          <span class="n">${c.num}</span>
          <span class="t">${SIDE[c.num] || c.titleEs}</span>
          <span class="st-dot ${statusOf(c)}"></span>
        </a>`;
      });
    });
    html += `<div class="side-part">Referencia</div>
      <a class="side-link" href="#/glosario" data-route="glosario">Glosario <span class="muted small">(${DDIA.glossary.length})</span></a>
      <a class="side-link" href="#/notas" data-route="notas">Tus notas <span class="muted small">(${notesCount()})</span></a>`;
    nav.innerHTML = html;
  }
  function updateProgressUI() {
    const done = chapters.filter(c => statusOf(c) === 'done').length;
    document.getElementById('sideProgressText').textContent = `${done} / 12 leídos`;
    document.getElementById('sideProgressBar').style.width = Math.round(done / 12 * 100) + '%';
  }
  function setActive(hash) {
    const chMatch = hash.match(/^#\/ch\/(\d+)$/);
    document.querySelectorAll('#sidenav a').forEach(a => {
      let on = false;
      if (chMatch) on = a.dataset.ch === 'ch' + chMatch[1];
      else if (hash.indexOf('#/glosario') === 0) on = a.dataset.route === 'glosario';
      else if (hash === '#/notas') on = a.dataset.route === 'notas';
      else on = a.dataset.route === 'home';
      a.classList.toggle('is-active', on);
    });
  }

  /* ---------- home ---------- */
  function renderHome() {
    const done = chapters.filter(c => statusOf(c) === 'done').length;
    const next = chapters.find(c => statusOf(c) !== 'done') || chapters[chapters.length - 1];
    const nextSt = statusOf(next);
    const cta = nextSt === 'reading' ? 'Sigue' : 'Empieza por';
    const pct = Math.round(done / 12 * 100);

    const phases = [
      { n: '01', name: 'Fundamentos', en: 'Capítulos 1–4', range: [1, 4], dur: '4–5 semanas',
        p: 'Vocabulario base (fiabilidad, escalabilidad, mantenibilidad), modelos de datos, cómo guarda y encuentra bytes una base, y cómo evolucionan los esquemas. Aquí se construye el lenguaje del resto del libro.' },
      { n: '02', name: 'Datos distribuidos', en: 'Capítulos 5–9', range: [5, 9], dur: '6–8 semanas',
        p: 'El corazón del libro y lo más útil para operar sistemas: réplicas, particiones, transacciones, fallos de red y relojes, y consenso. Los capítulos 7, 8 y 9 son los más exigentes: léelos dos veces y sin culpa.' },
      { n: '03', name: 'Datos derivados', en: 'Capítulos 10–12', range: [10, 12], dur: '3–4 semanas',
        p: 'Procesar datos en lote y en flujo, y el ensayo de cierre sobre sistemas derivados de un log de eventos. Más ligero conceptualmente; se disfruta si tienes cerca Spark, Kafka o ML.' }
    ];
    const mapHtml = DDIA.parts.map(p => {
      const rows = chapters.filter(c => c.part === p.id).map(c => `
        <a class="map-row" href="#/ch/${c.num}">
          <span class="num">${c.num}</span>
          <span>
            <span class="ttl">${c.title}<small>${c.titleEs}</small></span>
            <span class="gist" style="display:block">${c.gist}</span>
          </span>
          <span class="meta">
            ${DDIA.toc && DDIA.toc[c.num] ? `<span class="tag">pp. ${DDIA.toc[c.num].start}–${DDIA.toc[c.num].end}</span>` : ''}
            <span class="effort" title="Esfuerzo ${c.effort} de 3">${effortDots(c.effort)}</span>
            <span class="tag">${statusLabel(statusOf(c))}</span>
          </span>
        </a>`).join('');
      return `<div class="map-part">
        <div class="map-part-head"><span class="pnum">Parte ${p.roman}</span><h3>${p.name}</h3><span class="en">${p.en}</span></div>
        ${rows}
      </div>`;
    }).join('');

    main.innerHTML = `
      <div class="hero">
        <p class="overline">Guía de lectura · Designing Data-Intensive Applications</p>
        <h1>Cómo leer DDIA sin ahogarte</h1>
        <p class="hero-sub">Este cuaderno es el acompañante del libro: el índice completo, un visual por capítulo, lo que no conviene atorarte a entender en la primera pasada y un chequeo rápido para cerrar cada uno. Tú lees; aquí aterrizas.</p>
        <div class="progress-card">
          <div>
            <div class="pc-k">Tu lectura</div>
            <div class="pc-title">${done === 12 ? 'Libro terminado. Vuelve a los capítulos marcados con ★.' : `${cta} el capítulo ${next.num} · ${next.titleEs}`}</div>
            <div class="pc-sub">${done} de 12 capítulos cerrados${next.prereq.length && done < 12 ? ` · antes conviene haber leído ${next.prereq.map(n => 'cap. ' + n).join(' y ')}` : ''}</div>
            <div class="bar"><i style="width:${pct}%"></i></div>
            <div style="margin-top:9px"><a class="link-btn" href="#/notas" style="font-size:13px">Tus notas y exportación a Obsidian (${notesCount()}) →</a></div>
          </div>
          <a class="btn primary" href="#/ch/${next.num}">${done === 12 ? 'Repasar el 9' : 'Abrir el capítulo ' + next.num} →</a>
        </div>
      </div>

      <section class="sec">
        <p class="sec-label">El método</p>
        <h2 class="sec-title">Tres pasadas por capítulo, y ninguna es «entenderlo todo»</h2>
        <div class="method">
          <div class="method-item">
            <div class="method-num">01</div>
            <div class="when">Antes de leer · 10 min</div>
            <h3>Entra con preguntas</h3>
            <p>Mira aquí el resumen de 30 segundos, el problema que resuelve y las preguntas del chequeo (sin abrir las respuestas). Sales a leer con algo que buscar, no en blanco.</p>
          </div>
          <div class="method-item">
            <div class="method-num">02</div>
            <div class="when">Leer de corrido · una sesión</div>
            <h3>Lee sin pelear con el detalle</h3>
            <p>Marca en el libro solo tres cosas: ✖ donde te pierdas (anota página y sigue), ★ donde veas un trade-off (qué gana / qué cuesta) y ? donde quieras hablarlo conmigo. Si un párrafo no entra a la segunda, es una ✖.</p>
          </div>
          <div class="method-item">
            <div class="method-num">03</div>
            <div class="when">Cerrar · 15 min</div>
            <h3>Explica sin mirar</h3>
            <p>Vuelve aquí: visual, conceptos, chequeo. Intenta contar el capítulo en tres frases. Si no sale, esa ✖ es tu próxima parada: anótala y me la traes al chat. No releas el capítulo entero por una duda.</p>
          </div>
        </div>
        <p class="rule-line">Regla de oro: DDIA no se aprueba, se usa. No necesitas entender Paxos para pasar al capítulo 10 — y volver a un capítulo que ya leíste no es retroceder, es como se lee este libro.</p>
      </section>

      <section class="sec">
        <p class="sec-label">Plan</p>
        <h2 class="sec-title">Un ritmo posible: 14–16 semanas</h2>
        <p class="sec-intro">Dos o tres sesiones de 40 minutos por semana. Una para leer, una para cerrar aquí y una extra en los capítulos exigentes. Es una estimación: si una semana se cae, no pasa nada; el plan es una referencia, no una deuda.</p>
        <div class="plan">
          ${phases.map(ph => `
            <div class="phase">
              <div class="phase-num">${ph.n}</div>
              <div>
                <h3>${ph.name}</h3>
                <div class="en">${ph.en}</div>
                <p>${ph.p}</p>
                ${chapters.filter(c => c.num >= ph.range[0] && c.num <= ph.range[1]).map(c => `<a class="chip" href="#/ch/${c.num}"><b>${c.num}</b> ${SIDE[c.num]}</a>`).join('')}
              </div>
              <div class="dur">${ph.dur}</div>
            </div>`).join('')}
        </div>
      </section>

      <section class="sec">
        <p class="sec-label">Rutas alternativas</p>
        <h2 class="sec-title">Si el tiempo no alcanza o el capítulo se resiste</h2>
        <div class="routes">
          <div class="route">
            <h3>Si tienes 12 semanas</h3>
            <p>Un capítulo por semana y una semana extra para el 8 y el 9. El 2 lo puedes leer por encima: vuelve a él cuando toques el 4.</p>
          </div>
          <div class="route">
            <h3>Si solo te interesa el núcleo distribuido</h3>
            <p>1 → 5 → 6 → 7 → 8 → 9, con el 4 de base para contratos. El 3 lo puedes posponer, aunque te explica por qué duelen las escrituras.</p>
          </div>
          <div class="route">
            <h3>Si el 9 se te atraviesa</h3>
            <p>Léelo dos veces: la primera por encima y la segunda tras el resumen. Quédate con linearizable vs. serializable y con la idea de quórum + términos. Paxos no es el objetivo.</p>
          </div>
        </div>
      </section>

      <section class="sec">
        <p class="sec-label">El libro completo</p>
        <h2 class="sec-title">Mapa de los 12 capítulos</h2>
        <p class="sec-intro">Toca un capítulo para abrir su cuaderno. Los puntos son el esfuerzo estimado; el estado se guarda en este navegador.</p>
        ${mapHtml}
      </section>

      <section class="sec">
        <p class="sec-label">Cómo usar este cuaderno</p>
        <h2 class="sec-title">Tres cosas que quizá te preguntas</h2>
        <div class="dense-list">
          <div class="dense-item"><div class="dense-where">¿Esto reemplaza al libro?</div><div class="dense-how">No. El libro se lee; el cuaderno tiene los atajos para antes y después de leer: resúmenes míos, no el texto de Kleppmann. No contiene el libro ni hay que leerlo en orden.</div></div>
          <div class="dense-item"><div class="dense-where">¿Qué hago cuando algo no cuadra?</div><div class="dense-how">Anótalo en «Tus notas» y tráelo al chat. Ahí lo desarmamos con un ejemplo concreto o con una implicación de tu trabajo (observabilidad, SRE, incidentes).</div></div>
          <div class="dense-item"><div class="dense-where">¿Y el progreso?</div><div class="dense-how">Se guarda en <code>localStorage</code> de este navegador. Si cambias de navegador o limpias datos, se reinicia; las notas se exportan como Markdown para pasarlas a Obsidian.</div></div>
        </div>
      </section>`;
  }

  /* ---------- capítulo ---------- */
  function renderChapter(num) {
    const c = byNum[num];
    if (!c) { location.hash = '#/'; return; }
    const st = statusOf(c);
    const part = DDIA.parts.find(p => p.id === c.part);
    document.title = `Cap ${c.num} · ${c.title} — DDIA`;

    const conceptsHtml = c.concepts.map((k, i) => `
      <div class="concept${i === 0 ? ' open' : ''}">
        <button class="c-head" aria-expanded="${i === 0}">
          <span><span class="c-term" style="display:block">${k.term}</span><span class="c-short" style="display:block">${k.short}</span></span>
          <span class="c-plus" aria-hidden="true">+</span>
        </button>
        <div class="c-body"><div><p>${k.body}</p></div></div>
      </div>`).join('');
    const denseHtml = c.dense.map(d => `
      <div class="dense-item">
        <div class="dense-where"><span class="ph">parar a leer</span>${d.where}</div>
        <div class="dense-how">${d.how}</div>
      </div>`).join('');
    const quizHtml = c.quiz.map((q, i) => `
      <div class="q-item">
        <div class="q-text"><span>${String(i + 1).padStart(2, '0')}</span>${q.q}</div>
        <button class="link-btn q-toggle" aria-expanded="false">Ver respuesta</button>
        <div class="q-reveal"><div><p class="q-ans">${q.a}</p></div></div>
      </div>`).join('');
    const prev = byNum[c.num - 1], next = byNum[c.num + 1];

    main.innerHTML = `
      <article class="ch">
        <header class="ch-head">
          <div class="ch-over"><span class="cnum">Capítulo ${c.num}</span><span>Parte ${part.roman} · ${part.name}</span></div>
          <h1 class="ch-title">${c.title}</h1>
          <p class="ch-sub">${c.titleEs}</p>
          <div class="ch-meta">
            <span class="item">Esfuerzo <span class="effort">${effortDots(c.effort)}</span></span>
            <span class="item">${c.sessions} sesiones de ~40 min</span>
            ${c.prereq.length ? `<span class="item">Antes: ${c.prereq.map(n => `<a href="#/ch/${n}">cap. ${n}</a>`).join(', ')}</span>` : ''}
            ${DDIA.toc && DDIA.toc[c.num] ? `<span class="item">Libro <b style="font-weight:500;font-family:var(--mono);font-size:12px;color:var(--ink)">pp. ${DDIA.toc[c.num].start}–${DDIA.toc[c.num].end}</b></span>` : ''}
            <span class="item" style="margin-left:auto">
              <span class="seg" id="statusSeg" role="group" aria-label="Estado de lectura">
                ${[['todo', 'Pendiente'], ['reading', 'Leyendo'], ['done', 'Leído']].map(([k, l]) => `<button data-s="${k}" class="${st === k ? 'on' : ''}">${l}</button>`).join('')}
              </span>
            </span>
          </div>
        </header>

        ${DDIA.toc && DDIA.toc[c.num] ? `<details class="book-index">
          <summary><span class="bi-k">Índice en el libro</span><b>Secciones del capítulo</b><span class="bi-p">pp. ${DDIA.toc[c.num].start}–${DDIA.toc[c.num].end}</span></summary>
          <ol>
            ${DDIA.toc[c.num].items.map(([t, p]) => `<li><span class="p">${p}</span><span>${t}</span></li>`).join('')}
          </ol>
        </details>` : ''}

        <section class="sec">
          <p class="sec-label">En 30 segundos</p>
          <p class="lead">${c.tldr}</p>
        </section>

        <section class="sec">
          <p class="sec-label">El problema que resuelve</p>
          <h2 class="sec-title" style="font-size:22px">¿Por qué existe este capítulo?</h2>
          <p class="matters" style="font-size:16px">${c.problem}</p>
        </section>

        <section class="sec">
          <p class="sec-label">Mapa de conceptos</p>
          <h2 class="sec-title">Lo que tienes que poder contar</h2>
          <p class="sec-intro">Toca cada concepto para leerlo en detalle. El que no puedas explicar en una frase es el que hay que anotar (y traer al chat).</p>
          <div class="concepts">${conceptsHtml}</div>
        </section>

        <section class="sec">
          <p class="sec-label">Visual</p>
          <h2 class="sec-title" style="font-size:23px">${c.diagram.title}</h2>
          <div class="visual-panel">
            <p class="v-prompt">${c.diagram.prompt}</p>
            <div class="v-body" id="diagram"></div>
          </div>
        </section>

        <section class="sec">
          <p class="sec-label">Ejemplos del libro</p>
          <h2 class="sec-title">Casos reales, en dibujo</h2>
          <p class="sec-intro">Cada tarjeta traduce un ejemplo del libro —con su página— a una figura. Míralas después de leer la sección o cuando el texto se ponga abstracto: son el mismo caso, contado en un vistazo.</p>
          <div class="fg-grid" id="figures"></div>
        </section>

        <section class="sec">
          <p class="sec-label">Dónde se pone denso</p>
          <h2 class="sec-title">Lo que puedes soltar en la primera pasada</h2>
          <p class="sec-intro">No es que no importe: es que no hace falta en la primera lectura. Vuelve cuando lo necesites.</p>
          <div class="dense-list">${denseHtml}</div>
        </section>

        <section class="sec">
          <p class="sec-label">Por qué te importa</p>
          <h2 class="sec-title">Para lo que haces</h2>
          <p class="matters">${c.matters}</p>
        </section>

        <section class="sec">
          <p class="sec-label">Chequeo rápido</p>
          <h2 class="sec-title">¿Lo puedes explicar sin mirar?</h2>
          <p class="sec-intro">Responde en voz alta antes de revelar. Si falla una, no es para releer el capítulo entero: es para traer esa pregunta al chat.</p>
          <div class="quiz">${quizHtml}</div>
        </section>

        <section class="sec">
          <p class="sec-label">Tus notas</p>
          <h2 class="sec-title">Anotaciones de este capítulo</h2>
          <p class="sec-intro">Es la misma nota que la libretita flotante de la esquina (el chanchito): escribe en la que te quede más cómoda y se sincronizan.</p>
          <div class="notes-wrap">
            <textarea id="chNotes" data-note-for="${c.id}" placeholder="Lo que se te ocurrió al leer: dudas, ★ trade-offs, ✖ que no cerraron, ejemplos de tu trabajo…"></textarea>
            <div class="notes-bar">
              <button class="btn sm" id="copyNotes">Copiar como Markdown</button>
              <button class="btn sm" id="dlNotes">Descargar .md</button>
              <span class="muted small">Se guarda solo en este navegador.</span>
              <span class="notes-saved" id="savedNote" data-saved-for="${c.id}">guardado</span>
            </div>
          </div>
        </section>

        <nav class="pager" aria-label="Capítulos">
          ${prev ? `<a href="#/ch/${prev.num}"><span class="pk">← Anterior</span><span class="pv">${prev.num} · ${prev.titleEs}</span></a>` : '<span class="spacer"></span>'}
          ${next ? `<a class="next" href="#/ch/${next.num}"><span class="pk">Siguiente →</span><span class="pv">${next.num} · ${next.titleEs}</span></a>` : '<span class="spacer"></span>'}
        </nav>
      </article>`;

    /* estado */
    main.querySelectorAll('#statusSeg button').forEach(b => b.onclick = () => {
      progress[c.id] = b.dataset.s;
      save(PKEY, progress);
      main.querySelectorAll('#statusSeg button').forEach(x => x.classList.toggle('on', x === b));
      renderSidebar(); setActive(location.hash); updateProgressUI();
      toast(b.dataset.s === 'done' ? `Capítulo ${c.num} cerrado` : b.dataset.s === 'reading' ? `Capítulo ${c.num} en lectura` : 'Marcado como pendiente');
    });

    /* conceptos */
    main.querySelectorAll('.concept .c-head').forEach(btn => btn.onclick = () => {
      const item = btn.closest('.concept');
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    /* quiz */
    main.querySelectorAll('.q-item').forEach(item => {
      const btn = item.querySelector('.q-toggle');
      btn.onclick = () => {
        const open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? 'Ocultar' : 'Ver respuesta';
      };
    });

    /* notas */
    const ta = main.querySelector('#chNotes');
    ta.value = notes[c.id] || '';
    ta.addEventListener('input', () => handleNoteInput(c.id, ta));
    main.querySelector('#copyNotes').onclick = () => copyChapterMd(c.num);
    main.querySelector('#dlNotes').onclick = () => downloadChapterMd(c.num);

    /* visual */
    const holder = main.querySelector('#diagram');
    if (DDIA.diagrams && DDIA.diagrams[c.id]) {
      try { cleanup = DDIA.diagrams[c.id](holder) || null; }
      catch (err) { holder.innerHTML = `<p class="muted small">No se pudo montar el visual (${esc(err.message)}).</p>`; console.error(err); }
    }

    /* figuras de ejemplo */
    const exs = (DDIA.examples && DDIA.examples[c.num]) || [];
    const figWrap = main.querySelector('#figures');
    if (figWrap && exs.length) {
      figWrap.innerHTML = exs.map(e => `
        <figure class="fg-card">
          <div class="fg-art" data-fig="${e.id}" role="img" aria-label="${esc(e.t)}"></div>
          <figcaption class="fg-cap">
            <div class="fg-meta"><span class="fg-pages">pp. ${e.p}</span></div>
            <h3 class="fg-title">${e.t}</h3>
            <p class="fg-body">${e.b}</p>
          </figcaption>
        </figure>`).join('');
      figWrap.querySelectorAll('.fg-art').forEach(art => {
        const fn = DDIA.figures && DDIA.figures[art.dataset.fig];
        if (typeof fn !== 'function') { art.innerHTML = '<p class="fg-missing">Figura no disponible.</p>'; return; }
        try {
          const cl = fn(art);
          if (typeof cl === 'function') figCleanups.push(cl);
        } catch (err) {
          art.innerHTML = '<p class="fg-missing">No se pudo dibujar la figura.</p>';
          console.error(err);
        }
      });
    } else if (figWrap) {
      const sec = figWrap.closest('section');
      if (sec) sec.remove();
    }
  }

  /* ---------- glosario ---------- */
  function renderGlossary(initialQ) {
    document.title = 'Glosario — DDIA';
    const terms = DDIA.glossary.slice().sort((a, b) => a.t.localeCompare(b.t, 'es'));
    main.innerHTML = `
      <header class="ch-head">
        <p class="overline">Referencia</p>
        <h1 class="ch-title" style="font-size:40px;max-width:none">Glosario</h1>
        <p class="hero-sub" style="font-size:17px">Los términos que el libro usa como si ya los conocieras. Busca uno o filtra por palabra; cada uno enlaza al capítulo donde aparece.</p>
      </header>
      <div class="g-search">
        <input id="gq" type="search" placeholder="Buscar: quorum, WAL, write skew…" aria-label="Buscar en el glosario" autocomplete="off">
        <span class="count" id="gcount"></span>
      </div>
      <div id="glist"></div>
      <p class="g-empty" id="gempty">Nada con ese nombre. Prueba con otra palabra o pregúntame en el chat.</p>`;

    const list = main.querySelector('#glist');
    const count = main.querySelector('#gcount');
    const empty = main.querySelector('#gempty');
    const input = main.querySelector('#gq');
    function paint(q) {
      const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const needle = norm(q.trim());
      const rows = terms.filter(t => !needle || norm(t.t).includes(needle) || norm(t.d).includes(needle));
      list.innerHTML = rows.map(t => `
        <div class="g-item">
          <div class="g-term">${t.t}</div>
          <p class="g-def">${t.d}</p>
          <a class="g-ch" href="#/ch/${t.ch}">cap. ${t.ch}</a>
        </div>`).join('');
      count.textContent = `${rows.length} de ${terms.length}`;
      empty.style.display = rows.length ? 'none' : 'block';
    }
    input.addEventListener('input', () => paint(input.value));
    input.value = initialQ || '';
    paint(input.value);
  }

  /* ---------- tus notas (exportación a Obsidian) ---------- */
  function renderNotes() {
    document.title = 'Tus notas — DDIA';
    const all = exportEntries(false);
    const withNotes = all.filter(e => (e.note || '').trim());
    const totalChars = withNotes.reduce((n, e) => n + (e.note || '').length, 0);
    const rows = all.map(e => {
      const raw = (e.note || '').trim();
      const has = !!raw;
      const excerpt = has ? esc(raw.replace(/\s+/g, ' ').slice(0, 150)) + (raw.length > 150 ? '…' : '') : '';
      const state = e.status === 'done' ? 'Leído' : e.status === 'reading' ? 'Leyendo' : 'Pendiente';
      return `<div class="nt-row${has ? '' : ' is-empty'}">
        <div class="nt-head">
          <span class="nt-num">${String(e.num).padStart(2, '0')}</span>
          <a class="nt-title" href="#/ch/${e.num}">${esc(e.titleEs)}</a>
          <span class="tag">${state}</span>
          ${e.start ? `<span class="tag">pp. ${e.start}–${e.end}</span>` : ''}
        </div>
        ${has
          ? `<p class="nt-body">${excerpt}</p><p class="nt-acts"><a href="#/ch/${e.num}">Abrir capítulo</a> · <button class="link-btn" data-dl="${e.num}">Descargar .md</button></p>`
          : '<p class="nt-body nt-empty">Sin notas todavía · <a href="#/ch/' + e.num + '">escribir en el capítulo</a></p>'}
      </div>`;
    }).join('');
    const summary = withNotes.length
      ? `${withNotes.length} ${withNotes.length === 1 ? 'capítulo con notas' : 'capítulos con notas'} · ${totalChars.toLocaleString('es')} caracteres`
      : 'Todavía no hay notas';

    main.innerHTML = `
      <header class="ch-head">
        <p class="overline">Tus notas</p>
        <h1 class="ch-title" style="font-size:clamp(32px,4vw,44px);max-width:none">Notas para Obsidian</h1>
        <p class="hero-sub" style="font-size:17px">Las notas se guardan en este navegador. Aquí las conviertes en Markdown listo para tu vault: un archivo por capítulo con frontmatter, un índice con wikilinks y todo en un solo archivo.</p>
      </header>

      <section class="sec" style="margin-top:28px">
        <p class="sec-label">Exportar</p>
        <h2 class="sec-title" style="font-size:23px">${summary}</h2>
        <div class="notes-tools">
          <button class="btn primary" id="dlZip"${withNotes.length ? '' : ' disabled'}>Descargar .zip para Obsidian</button>
          <button class="btn" id="dlAll"${withNotes.length ? '' : ' disabled'}>Todo en un .md</button>
          <button class="btn" id="copyAll"${withNotes.length ? '' : ' disabled'}>Copiar todo</button>
        </div>
        <p class="d-note">El .zip trae <b>DDIA 00 - Índice de notas.md</b> (con wikilinks a cada capítulo), un <b>.md por capítulo</b> y <b>DDIA - todas las notas.md</b>. Solo entran los capítulos que tienen algo escrito.</p>
      </section>

      <section class="sec">
        <p class="sec-label">Cómo llevarlo a Obsidian</p>
        <h2 class="sec-title" style="font-size:23px">Descomprime el .zip dentro de tu vault</h2>
        <div class="dense-list">
          <div class="dense-item"><div class="dense-where">1 · Descarga el .zip</div><div class="dense-how">Botón «Descargar .zip para Obsidian». Va a tu carpeta de descargas con la fecha del día (<code>ddia-notas-AAAA-MM-DD.zip</code>). En el móvil, guárdalo en Archivos.</div></div>
          <div class="dense-item"><div class="dense-where">2 · Descomprímelo en una carpeta del vault</div><div class="dense-how">Por ejemplo <code>~/vault/obsidian-vault/DDIA/</code>. Cada nota lleva frontmatter (<code>tags: ddia</code>, <code>book</code>, <code>pages</code>, <code>status</code>, <code>updated</code>, <code>source</code>) y el índice enlaza con <code>[[DDIA 03 - …]]</code>.</div></div>
          <div class="dense-item"><div class="dense-where">3 · Volver a exportar</div><div class="dense-how">Cada export sobrescribe los archivos de esa carpeta con lo que tengas en este navegador. Lo cómodo: anotas aquí mientras lees y exportas al cerrar la semana; si editas la nota en Obsidian, no vuelvas a exportar ese capítulo encima.</div></div>
        </div>
      </section>

      <section class="sec">
        <p class="sec-label">Antes de exportar</p>
        <h2 class="sec-title" style="font-size:23px">Dos cosas que conviene saber</h2>
        <div class="dense-list">
          <div class="dense-item"><div class="dense-where">Las notas viven en este navegador</div><div class="dense-how">Se guardan en <code>localStorage</code> y no salen de ahí. Si escribes en el móvil (GitHub Pages) y exportas en la compu, verás solo las notas de la compu: cada navegador guarda las suyas. Exporta desde el dispositivo donde escribiste.</div></div>
          <div class="dense-item"><div class="dense-where">Qué entra en el export</div><div class="dense-how">Tus notas por capítulo (texto tal cual lo escribiste) y el estado de lectura como etiqueta. El progreso por sí solo no viaja; si quieres exportar un capítulo sin notas, ábrele el archivo desde el botón «Descargar .md» del capítulo.</div></div>
        </div>
      </section>

      <section class="sec">
        <p class="sec-label">Por capítulo</p>
        <h2 class="sec-title" style="font-size:23px">Tus notas de los 12 capítulos</h2>
        <div class="nt-list">${rows}</div>
      </section>`;

    const q = s => main.querySelector(s);
    q('#dlZip').onclick = downloadZip;
    q('#dlAll').onclick = downloadAllMd;
    q('#copyAll').onclick = copyAllMd;
    main.querySelectorAll('[data-dl]').forEach(btn => btn.onclick = () => {
      downloadChapterMd(Number(btn.dataset.dl));
    });
  }

  /* ---------- router ---------- */
  function closeNav() {
    document.body.classList.remove('nav-open');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
  }
  function route() {
    closeNav();
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    figCleanups.forEach(fn => { try { fn(); } catch (e) {} });
    figCleanups = [];
    hideGpop();
    const hash = location.hash || '#/';
    let m;
    if ((m = hash.match(/^#\/ch\/(\d+)$/))) renderChapter(Number(m[1]));
    else if (hash.indexOf('#/glosario') === 0) {
      let gq0 = '';
      const qi = hash.indexOf('?q=');
      if (qi >= 0) { try { gq0 = decodeURIComponent(hash.slice(qi + 3)); } catch (e) {} }
      renderGlossary(gq0);
    }
    else if (hash === '#/notas') renderNotes();
    else { document.title = 'DDIA · Cuaderno de lectura'; renderHome(); }
    setActive(hash);
    updateProgressUI();
    updateNotepad();
    window.scrollTo(0, 0);
  }

  document.getElementById('menuBtn').onclick = () => {
    const open = document.body.classList.toggle('nav-open');
    document.getElementById('menuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  scrim.onclick = closeNav;
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeNav(); hideGpop(); } });

  initNotepad();
  initGpop();
  renderSidebar();
  route();
})();
