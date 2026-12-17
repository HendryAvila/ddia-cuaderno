# DDIA · Cuaderno de lectura

Acompañante web para leer *Designing Data-Intensive Applications* (Martin Kleppmann, O'Reilly, 1.ª ed., 2017).

**Online:** https://hendryavila.github.io/ddia-cuaderno/

Es una app estática, sin backend, sin build y sin dependencias: se abre directo en el navegador (también con doble clic en `index.html` si la clonas).

## Qué trae

- **Método de lectura**: tres pasadas por capítulo (entrar con preguntas → leer sin pelear con el detalle → cerrar explicando de memoria) y un plan posible de 14–16 semanas con rutas alternativas.
- **Los 12 capítulos**: resumen de 30 segundos, el problema que resuelve, mapa de conceptos desplegable, un visual interactivo, **4 tarjetas de ejemplo con su figura** (48 en total, con la página del libro), «dónde se pone denso» (lo que puedes soltar en la primera pasada), por qué importa, chequeo rápido de 4 preguntas y notas.
- **El índice real del libro** en cada capítulo: secciones con sus páginas.
- **12 visuales interactivos** con ejemplos propios: percentiles y fan-out; JSON vs. tablas; LSM-tree vs. B-tree; matriz JSON/Protobuf/Avro; líder, seguidores y LSN; anillo de particiones y rebalanceo; anomalías × niveles de aislamiento; cuatro fallos con la misma señal de timeout + fencing token; partición 3|2 en CP vs. AP; MapReduce; event time, ventanas y watermarks; vistas derivadas por flujo vs. lote.
- **48 figuras de ejemplo**: Twitter 2012 y los percentiles; el CV de LinkedIn, IMS/CODASYL y grafos; Bitcask, el almacén en estrella y columnar; tags de Protobuf, Avro y rolling upgrades; lectura de tu propia escritura, quórum Dynamo y el carrito con dos hermanos; rango caliente, celebridad, índices secundarios y ZooKeeper; ACID real, contador, médicos de guardia y SSI; relojes torcidos, fencing y bizantinos; el sitio de fútbol y CAP; la tubería de Unix, joins por reduce y Pregel; particiones con offsets, CDC, event sourcing y joins de streams; desagregar la base, extremo a extremo, el ciclo del puntaje y privacidad.
- **Glosario** de 60 términos con enlace al capítulo.
- **Exportar a Obsidian**: vista «Tus notas» con un `.zip` que trae un `.md` por capítulo (frontmatter YAML + wikilinks), el índice `DDIA 00 - Índice de notas.md` y una versión todo-en-uno; también descarga por capítulo y «Copiar como Markdown».
- **Progreso y notas** en `localStorage` (nunca salen de tu navegador). Las notas se copian como Markdown para pegarlas en Obsidian.
- **Libretita flotante (el chanchito)**: abajo a la derecha en cada capítulo, se minimiza a una píldora y se vuelve a abrir; siempre a mano para anotar. Trae **buscador de glosario en vivo** y, si **seleccionas una palabra** en el texto del capítulo, te muestra su definición del glosario en un globo compacto (se cierra con Esc, clic fuera o al hacer scroll).

## Estructura

| Archivo | Para qué |
|---|---|
| `index.html` | shell de la app |
| `styles.css` | sistema visual (light-soft) y estilos de los diagramas |
| `figuras.css` | marco de las tarjetas de ejemplo y primitivas SVG de las figuras |
| `data.js` | partes y glosario |
| `chapters-1.js`, `chapters-2.js`, `chapters-3.js` | contenido de los 12 capítulos |
| `toc.js` | índice del libro (secciones y páginas) por capítulo |
| `examples.js` | fichas de las 48 tarjetas de ejemplo (título, páginas, texto) |
| `diagrams.js` | los 12 visuales interactivos |
| `export.js` | notas a Markdown (por capítulo, índice, todo-en-uno) y ZIP mínimo para Obsidian |
| `figures-1.js`, `figures-2.js` | las 48 figuras SVG de ejemplo (caps. 1–6 y 7–12) |
| `app.js` | router por hash, progreso, notas y render |

## Notas

- Los resúmenes, el glosario, los textos de las tarjetas y las figuras son explicaciones propias; este sitio no reproduce el texto del libro.
- Las cifras de páginas corresponden a la edición en inglés de O'Reilly (2017).
- Probado en Chromium sobre `file://` y en GitHub Pages. Respeta `prefers-reduced-motion`.

## Créditos

Contenido, estructura y método: Hendry Avila. Capa de visuales interactivos, animaciones, diagramas y figuras de ejemplo: implementada con Gemini Neon (Antigravity CLI, `gemini-4-neon-xhigh`). Inspirado en el libro de Martin Kleppmann.
