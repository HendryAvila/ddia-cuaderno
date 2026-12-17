// DDIA · exportación de notas a Markdown (para Obsidian): por capítulo, índice, todo-en-uno y .zip
(function () {
  'use strict';
  window.DDIA = window.DDIA || {};

  const PUBLIC_BASE = 'https://hendryavila.github.io/ddia-cuaderno/';
  function siteBase() {
    if (typeof location !== 'undefined' && location.protocol && location.protocol !== 'file:') return String(location.href).split('#')[0];
    return PUBLIC_BASE;
  }
  function linkBase(e) { return (e && e.baseUrl) || siteBase(); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function today() { const d = new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function sanitizeFile(s) {
    return String(s || '').replace(/[\\/:*?"<>|#^\[\]]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'nota';
  }
  function yaml(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' '); }
  function statusLabel(s) { return s === 'done' ? 'leído' : s === 'reading' ? 'leyendo' : 'pendiente'; }
  function chapterBase(e) { return 'DDIA ' + two(e.num) + ' - ' + sanitizeFile(e.short || e.titleEs); }
  function chapterFileName(e) { return chapterBase(e) + '.md'; }

  // Markdown de un capítulo con frontmatter YAML (compatible con Obsidian)
  function chapterMarkdown(e) {
    const body = (e.note || '').replace(/\r\n/g, '\n').trim();
    const label = statusLabel(e.status);
    const url = linkBase(e) + '#/ch/' + e.num;
    const pages = (e.start && e.end) ? (e.start + '–' + e.end) : '';
    return [
      '---',
      'title: "' + yaml(two(e.num) + ' · ' + e.titleEs) + '"',
      'aliases: ["DDIA ' + two(e.num) + '", "' + yaml(e.title || '') + '"]',
      'book: "Designing Data-Intensive Applications"',
      'author: "Martin Kleppmann"',
      'chapter: ' + e.num,
      pages ? 'pages: "' + pages + '"' : null,
      'status: ' + label,
      'tags:',
      '  - ddia',
      '  - libros/sistemas',
      'source: "' + yaml(url) + '"',
      'updated: ' + today(),
      '---',
      '',
      '# ' + e.num + ' · ' + e.titleEs,
      '',
      '*Designing Data-Intensive Applications* — Martin Kleppmann · capítulo ' + e.num + (pages ? ' (pp. ' + pages + ')' : '') + ' · estado: **' + label + '**',
      '',
      body || '> [!note] Sin notas todavía.',
      ''
    ].filter(x => x !== null).join('\n');
  }

  // Índice del vault con wikilinks a cada nota
  function indexFile(list, baseUrl) {
    baseUrl = baseUrl || siteBase();
    const lines = [
      '---',
      'title: "DDIA · Índice de notas"',
      'tags:',
      '  - ddia',
      '---',
      '',
      '# DDIA · Índice de notas',
      '',
      'Notas del [cuaderno de lectura](' + (baseUrl || '') + ') para *Designing Data-Intensive Applications* (Kleppmann, 1.ª ed.). Exportado el ' + today() + '.',
      ''
    ];
    if (!list.length) { lines.push('_Sin notas todavía._', ''); return lines.join('\n'); }
    list.forEach(e => {
      const pages = (e.start && e.end) ? ' — pp. ' + e.start + '–' + e.end : '';
      lines.push('- [[' + chapterBase(e) + ']]' + pages + ' · ' + statusLabel(e.status));
    });
    lines.push('');
    return lines.join('\n');
  }

  // Todo en un solo archivo
  function allInOneMarkdown(list, baseUrl) {
    baseUrl = baseUrl || siteBase();
    const head = [
      '---',
      'title: "DDIA · Notas de lectura"',
      'tags:',
      '  - ddia',
      '---',
      '',
      '# DDIA · Notas de lectura',
      '',
      '*Designing Data-Intensive Applications* — Martin Kleppmann (1.ª ed., 2017) · exportado el ' + today() + ' · [cuaderno de lectura](' + (baseUrl || '') + ')',
      ''
    ];
    if (!list.length) { head.push('_Sin notas todavía._', ''); return head.join('\n'); }
    const parts = list.map(e => {
      const pages = (e.start && e.end) ? 'pp. ' + e.start + '–' + e.end + ' · ' : '';
      const body = (e.note || '').replace(/\r\n/g, '\n').trim() || '_Sin notas._';
      return ['---', '', '## ' + e.num + ' · ' + e.titleEs, '', '*' + pages + 'estado: ' + statusLabel(e.status) + '*', '', body, '', ''].join('\n');
    });
    return head.join('\n') + parts.join('\n');
  }

  /* ---- ZIP mínimo (método store, sin compresión) para llevar las notas a Obsidian ---- */
  let CRC_TABLE = null;
  function crcTable() {
    if (CRC_TABLE) return CRC_TABLE;
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      CRC_TABLE[n] = c >>> 0;
    }
    return CRC_TABLE;
  }
  function crc32(u8) {
    const T = crcTable();
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) crc = (crc >>> 8) ^ T[(crc ^ u8[i]) & 0xFF];
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function buildZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const dosDate = ((((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31)) & 0xFFFF;
    const chunks = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const name = enc.encode(f.name);
      const data = enc.encode(f.text);
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      chunks.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true);
      ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    let cdSize = 0; central.forEach(c => { cdSize += c.length; });
    const eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054b50, true); eocd.setUint16(4, 0, true); eocd.setUint16(6, 0, true);
    eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
    eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true); eocd.setUint16(20, 0, true);
    const all = chunks.concat(central, [new Uint8Array(eocd.buffer)]);
    let total = 0; all.forEach(a => { total += a.length; });
    const out = new Uint8Array(total);
    let pos = 0; all.forEach(a => { out.set(a, pos); pos += a.length; });
    return out;
  }

  function download(filename, data, mime) {
    const blob = new Blob([data], { type: mime || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  DDIA.exportMd = {
    today: today, sanitizeFile: sanitizeFile, chapterBase: chapterBase, chapterFileName: chapterFileName,
    siteBase: siteBase, chapterMarkdown: chapterMarkdown, indexFile: indexFile, allInOneMarkdown: allInOneMarkdown,
    buildZip: buildZip, crc32: crc32, download: download
  };
})();
