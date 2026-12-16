# DDIA · Cuaderno de lectura

Acompañante web para leer *Designing Data-Intensive Applications* (Martin Kleppmann, O'Reilly, 1.ª ed., 2017). 

**Online:** https://hendryavila.github.io/ddia-cuaderno/

Es una app estática, sin backend, sin build y sin dependencias: se abre directo en el navegador (también con doble clic en `index.html` si la clonas).

## Qué trae

- **Método de lectura**: tres pasadas por capítulo (entrar con preguntas → leer sin pelear con el detalle → cerrar explicando de memoria) y un plan posible de 14–16 semanas con rutas alternativas.
- **Los 12 capítulos**: resumen de 30 segundos, el problema que resuelve, mapa de conceptos desplegable, un visual interactivo, «dónde se pone denso» (lo que puedes soltar en la primera pasada), por qué importa, chequeo rápido de 4 preguntas y notas.
- **El índice real del libro** en cada capítulo: secciones con sus páginas.
- **12 visuales interactivos** con ejemplos propios: percentiles y fan-out; JSON vs. tablas; LSM-tree vs. B-tree; matriz JSON/Protobuf/Avro; líder, seguidores y LSN; anillo de particiones y rebalanceo; anomalías × niveles de aislamiento; cuatro fallos con la misma señal de timeout + fencing token; partición 3|2 en CP vs. AP; MapReduce; event time, ventanas y watermarks; vistas derivadas por flujo vs. lote.
- **Glosario** de 60 términos con enlace al capítulo.
- **Progreso y notas** en `localStorage` (nunca salen de tu navegador). Las notas se copian como Markdown para pegarlas en Obsidian.

## Estructura

| Archivo | Para qué |
|---|---|
| `index.html` | shell de la app |
| `styles.css` | sistema visual (light-soft) y estilos de los diagramas |
| `data.js` | partes y glosario |
| `chapters-1.js`, `chapters-2.js`, `chapters-3.js` | contenido de los 12 capítulos |
| `toc.js` | índice del libro (secciones y páginas) por capítulo |
| `diagrams.js` | los 12 visuales interactivos |
| `app.js` | router por hash, progreso, notas y render |

## Notas

- Los resúmenes, el glosario y los visuales son explicaciones propias; este sitio no reproduce el texto del libro.
- Las cifras de páginas corresponden a la edición en inglés de O'Reilly (2017).
- Probado en Chromium sobre `file://` y en GitHub Pages. Respeta `prefers-reduced-motion`.

## Créditos

Contenido, estructura y método: Hendry Avila. Capa de visuales interactivos, animaciones y diagramas: implementada con Gemini Neon (Antigravity CLI, `gemini-4-neon-xhigh`). Inspirado en el libro de Martin Kleppmann.
