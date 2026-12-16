// DDIA · capítulos 9–12 (Parte II cierre y Parte III: Datos derivados)
window.DDIA = window.DDIA || { chapters: [] };
DDIA.chapters.push(
{
  id: 'ch9', num: 9, part: 2,
  title: 'Consistency and Consensus',
  titleEs: 'Consistencia y consenso',
  gist: 'Linearizabilidad, CAP y cómo se ponen de acuerdo varias máquinas.',
  effort: 3, sessions: 4, prereq: [8],
  tldr: 'El capítulo más difícil del libro. Qué significa de verdad «consistente» (linearizabilidad), qué dice el teorema CAP y qué no, cómo se ordenan los eventos sin un reloj global (total order broadcast) y cómo se logra (2PC, consenso tipo Paxos/Raft/Zab), además de para qué sirven ZooKeeper y etcd.',
  problem: 'Si las réplicas no se ven al instante, ¿qué garantía podemos dar sobre «leer lo último»? Y si varias máquinas deben decidir un valor (quién es el líder, si una transacción se confirma), ¿cómo se ponen de acuerdo si algunas se caen o la red se parte en dos?',
  concepts: [
    { term: 'Linearizabilidad', short: 'Como si hubiera una sola copia y ejecutara en orden real.', body: 'Cada operación parece ocurrir en un instante entre su llamada y su respuesta, respetando el tiempo real. Una lectura linearizable nunca devuelve un valor viejo. Es más fuerte que serializability (esa habla de transacciones, no de tiempo real). Se logra con consenso o con un líder único que lea/escriba; cuesta latencia y disponibilidad durante particiones.' },
    { term: 'CAP: el teorema mal citado', short: 'Con una partición, eliges consistencia o disponibilidad.', body: 'La «C» de CAP es linearizability y la «A» es que toda petición a un nodo no caído reciba respuesta. Cuando la red se parte, un sistema linearizable tiene que rechazar o esperar en algún lado; uno disponible puede responder con datos viejos. El «2 de 3» engaña: la partición no se elige, ocurre, y sin partición puedes tener las tres. Lo útil es preguntar qué hace el sistema durante y después de la partición.' },
    { term: 'Serializable vs. linearizable', short: 'Dos ejes distintos.', body: 'Serializable: las transacciones se comportan como si se ejecutaran en serie (da igual cuándo ocurrieron en la realidad). Linearizable: las operaciones respetan el orden real. Una base puede ser serializable sin ser linearizable (snapshot isolation no es linearizable) y puedes pedir las dos juntas (strict serializability).' },
    { term: 'Total order broadcast', short: 'Todos reciben todos los mensajes en el mismo orden.', body: 'También llamado atomic broadcast: entrega confiable (no se pierden) + orden total (todas las réplicas aplican la misma secuencia). Equivale en poder al consenso: con eso construyes linearizabilidad, locks, elección de líder, transacciones y una réplica en estado máquina. La intuición: una única secuencia de eventos que nadie puede reinterpretar.' },
    { term: '2PC: two-phase commit', short: 'Un coordinador pregunta y luego decide.', body: 'Fase 1: el coordinador pregunta «¿puedes confirmar?»; cada participante aparta sus locks y responde sí (promesa) o no. Fase 2: el coordinador manda commit o abort. El problema: si el coordinador muere tras los «sí», los participantes quedan <b>in-doubt</b> con locks retenidos hasta que alguien sepa qué decidió (su log). 2PC no tolera la caída del coordinador por sí mismo; se combina con un coordinador recuperable (XA) o con consenso.' },
    { term: 'Consenso: Paxos, Raft, Zab', short: 'Ponerse de acuerdo pese a fallos.', body: 'El problema: con fallos y particiones, varios nodos deben acordar un valor (o una secuencia) sin contradecirse. FLP dice que con fallos no controlados ningún algoritmo determinista garantiza terminar siempre; en la práctica los protocolos usan timeouts y aleatoriedad, y garantizan seguridad (nunca dos valores distintos) aunque no siempre terminen. Raft, Paxos, Zab y Viewstamped Replication comparten idea: términos/epochs, votos y quórums.' },
    { term: 'Servicios de coordinación', short: 'ZooKeeper, etcd, Consul: consenso empaquetado.', body: 'Un conjuntito de nodos que ya implementa consenso y te expone primitivas: elección de líder, locks, leases, configuración y membresía. Su estado cabe en memoria, con un log replicado por debajo. Se usan para saber qué nodo vive y quién es líder (Kafka con ZooKeeper antes de KRaft, HBase, Kubernetes con etcd). Cuidado: las leases dependen de relojes (cap. 8).' }
  ],
  dense: [
    { where: 'Linearizabilidad vs. serializabilidad', how: 'Lee despacio los ejemplos: es la confusión más común del libro. Pregunta en cada uno «¿esto habla de orden en tiempo real o de transacciones?».' },
    { where: 'FLP, Paxos, los detalles de 2PC y de los protocolos de consenso', how: 'Nadie los entiende en la primera lectura y no hacen falta. Quédate con el problema y con la idea de términos + votos + quórum.' },
    { where: 'El capítulo entero', how: 'Es para leerlo dos veces (o tres), y la segunda después de haber leído el resumen. Si te atascas, salta al resumen y sigue: el cap. 10 no depende de esto.' }
  ],
  matters: 'Explica por qué «leer del líder» y el consenso cuestan lo que cuestan, por qué ZooKeeper/etcd aparecen en todo stack de infraestructura y por qué una split brain puede corromper datos. Si operas sistemas que eligen líder (bases replicadas, brokers, orquestadores), este es tu capítulo.',
  quiz: [
    { q: '¿CAP dice que hay que tirar la consistencia si te particionas?', a: 'Dice que mientras dura una partición no puedes ser a la vez linearizable y disponible para esa parte: es una elección bajo esa condición, no una ley universal. El «2 de 3» está mal formulado porque la partición no se elige.' },
    { q: '¿Cuál es la diferencia entre linearizable y serializable?', a: 'Serializable habla de transacciones: el resultado equivale a ejecutarlas en serie. Linearizable habla de operaciones y del orden real: una escritura confirmada no puede desaparecer para quien lee después. Son propiedades independientes.' },
    { q: '¿Por qué 2PC se atasca si el coordinador muere?', a: 'Porque los participantes ya votaron sí y no pueden deshacerse (podría contradecir la decisión del coordinador). Quedan in-doubt, con los locks retenidos, hasta que el coordinador se recupera o alguien decide con su log.' },
    { q: '¿Qué te da tener total order broadcast?', a: 'Una única secuencia de mensajes aplicada igual por todos. Con eso construyes una réplica consistente, un lock, la elección de líder o una transacción distribuida: es el equivalente al consenso.' }
  ],
  diagram: { title: 'Se parte la red: ¿qué responde cada lado?', prompt: 'Corta la red en 3 | 2, alterna entre CP y AP, y prueba escribir o leer en mayoría y minoría.' }
},
{
  id: 'ch10', num: 10, part: 3,
  title: 'Batch Processing',
  titleEs: 'Procesamiento por lotes',
  gist: 'Procesar todos los datos de una vez: Unix, MapReduce, Spark.',
  effort: 2, sessions: 2, prereq: [3],
  tldr: 'Procesar datos en frío y en grande: de Unix (tuberías, sort, uniq) a MapReduce (map → shuffle → reduce) y a Spark/Flink. La idea que une todo: entradas inmutables, funciones puras y re-ejecución en vez de mutación. Y por qué la tolerancia a fallos cambia cuando los datos no se modifican.',
  problem: 'Calcular algo sobre todos los datos (un día de logs, un índice de búsqueda, un reporte) no cabe en una base OLTP. La potencia del procesamiento por lotes viene de recomputar desde la entrada en cada pasada, en vez de ir mutando el estado.',
  concepts: [
    { term: 'Unix y la filosofía del lote', short: 'Herramientas simples unidas por stdout.', body: '<code>cat</code>, <code>awk</code>, <code>sort</code>, <code>uniq</code>, <code>head</code>: cada uno hace una cosa, no modifica la entrada y escribe a stdout. Se encadenan con tuberías y se paralelizan (sort externo usa archivos temporales y mezcla). La entrada es <b>inmutable</b>: por eso se puede repetir sin miedo.' },
    { term: 'MapReduce', short: 'Map transforma, shuffle agrupa, reduce suma.', body: 'Contar palabras: cada <b>map</b> lee un bloque y emite <code>(palabra, 1)</code>; el <b>shuffle</b> agrupa por clave (la parte cara: disco y red); cada <b>reduce</b> suma su clave. El marco distribuye tareas, tolera fallos repitiéndolas y te quita la coordinación. Para no programar reduce a mano existen Pig, Hive y Spark SQL.' },
    { term: 'Tolerancia a fallos por re-ejecución', short: 'Si un map falla, se repite.', body: 'Como la entrada es inmutable y cada tarea escribe su salida aparte, repetir una tarea produce lo mismo y no pisa a otras. Las tareas lentas (<b>stragglers</b>) se relanzan en otra máquina (ejecución especulativa). No hay que «recuperar» estado: se recalcula.' },
    { term: 'Joins por lotes', short: 'Reduce-side, map-side, skewed.', body: '<b>Reduce-side</b>: agrupar ambos conjuntos por la clave de join (flexible, caro por el shuffle). <b>Map-side</b>: si uno es pequeño o ambos ya están particionados y ordenados por la clave, se une sin shuffle (hash join difundido). <b>Skewed</b>: una clave con millones de filas se detecta con muestreo y se reparte con un sufijo.' },
    { term: 'Más allá de MapReduce', short: 'Spark, Flink y por qué.', body: 'MapReduce materializa en disco entre cada paso y no usa memoria; Spark ejecuta un grafo de operadores con datos en memoria (RDD/DataFrames) evitando muchos de esos pasos, y Flink opera como streaming con lotes. Comparten lo importante: funciones deterministas sobre datos inmutables y reintentos como mecanismo de fallo.' },
    { term: 'Grafos e iteración (Pregel)', short: 'Calcular «hasta que converja».', body: 'Algoritmos como PageRank iteran sobre el grafo: cada nodo procesa mensajes de sus vecinos en rondas (<b>BSP</b>, barrera entre rondas) y repite hasta converger. MapReduce no expresa bien «hasta que deje de cambiar»; Pregel sí. Es un patrón que vale conocer aunque no lo uses.' }
  ],
  dense: [
    { where: 'Detalles de Hadoop (splits, counters, task attempts) y de los formats de archivo', how: 'En la primera pasada quédate con el ejemplo de contar palabras y con la separación map / shuffle / reduce. El resto es implementación.' },
    { where: 'Grafos y Pregel', how: 'Es opcional y conceptual: muestra un patrón (mensajes por rondas), no el día a día.' },
    { where: 'Hive, Pig, Spark, Datalog', how: 'Son varios nombres para «una interfaz de alto nivel sobre lo mismo». Pregúntate qué añaden: no tener que escribir los loops.' }
  ],
  matters: 'Explica de dónde vienen Spark y Hive y por qué un job batch es predecible mientras un stream (cap. 11) no. Si alguna vez hiciste un script que procesa archivos por lotes, esto es su versión distribuida; y la idea de «recomputar desde una entrada inmutable» vuelve en el cap. 12 como diseño de sistemas.',
  quiz: [
    { q: '¿Por qué MapReduce puede reintentar una tarea fallida sin miedo a duplicar efectos?', a: 'Porque las entradas son inmutables y cada tarea escribe su propia salida: rehacerla produce exactamente lo mismo y no pisa el trabajo de otras.' },
    { q: '¿Qué es el shuffle y por qué es caro?', a: 'Es la fase que reordena y agrupa por clave las salidas de los map y las reparte a los reduce. Implica escribir a disco y mover datos por la red.' },
    { q: '¿Cuándo puedes hacer un map-side join?', a: 'Cuando uno de los lados es lo bastante pequeño para caber en memoria (se difunde a todos los map) o cuando ambos lados ya están particionados y ordenados por la misma clave.' },
    { q: '¿Qué añade Spark sobre MapReduce?', a: 'Un grafo de operaciones con datos en memoria o caché entre pasos, evitando materializar en disco cada etapa, y APIs de más alto nivel (DataFrames, SQL).' }
  ],
  diagram: { title: 'Contar palabras en MapReduce', prompt: 'Avanza por entrada, map, shuffle y reduce. En Map o Shuffle provoca el fallo del mapper 2 para ver por qué re-ejecutar es seguro.' }
},
{
  id: 'ch11', num: 11, part: 3,
  title: 'Stream Processing',
  titleEs: 'Procesamiento de flujos',
  gist: 'Eventos en movimiento: brokers, offsets, CDC, event time y ventanas.',
  effort: 3, sessions: 3, prereq: [10, 5],
  tldr: 'Lo opuesto al batch: eventos que no terminan, que hay que procesar en movimiento. Cubre brokers de mensajes (Kafka como log particionado), CDC y event sourcing, y lo difícil de «event time»: ventanas, agua y eventos tardíos. Cierra con la lambda architecture y por qué se remplaza.',
  problem: 'Los datos no se quedan quietos: clicks, sensores, cambios de tabla, métricas. Repartir el resultado de un lote es entendible; procesar un flujo infinito sin duplicar ni perder cuando algo falla es otro problema, y el tiempo deja de ser un detalle.',
  concepts: [
    { term: 'Brokers: colas y logs', short: 'Desacoplar quien produce de quien consume.', body: 'Un <b>broker</b> (Kafka, RabbitMQ, NATS) guarda mensajes para que productores y consumidores no se conozcan. La diferencia clave: una cola clásica reparte mensajes y los borra al confirmarlos; <b>Kafka</b> es un log particionado y persistente con <b>offsets</b>: varios consumidores independientes pueden releer, y un grupo se reparte las particiones.' },
    { term: 'CDC y event sourcing', short: 'La base de datos como fuente de eventos.', body: '<b>Change data capture</b>: leer el log de la base (WAL/binlog) y publicar cada cambio como evento para sincronizar un índice, una caché o un warehouse. <b>Event sourcing</b>: el log de eventos es la fuente de verdad y el estado actual es una derivación; se puede reconstruir y auditar.' },
    { term: 'Event time vs. processing time', short: 'Cuándo ocurrió vs. cuándo lo procesas.', body: 'Un evento de un móvil sin señal puede llegar minutos tarde. Las ventanas («por minuto») tienen que definirse sobre el <b>event time</b> (el reloj del evento), no sobre el reloj de la máquina que procesa. Los <b>watermarks</b> son el umbral que dice «ya no espero eventos anteriores a X», y determinan cuándo se emite un resultado como final.' },
    { term: 'Ventanas, tardíos y joins', short: 'Cuándo cerrar una ventana y qué hacer con lo que llega después.', body: 'Ventanas fijas (tumbling), deslizantes (hopping/sliding) y de sesión. Un evento que llega después del watermark se descarta o se emite una corrección (<b>retraction</b>) del resultado. Joins: stream–stream (con ventana en ambos), stream–table (enriquecer con una tabla mutable), table–table (vistas materializadas, cap. 12).' },
    { term: 'Tolerancia a fallos en stream', short: 'Checkpoint + offset, y qué significa exactly-once.', body: 'El operador guarda su estado junto al offset procesado (checkpoint, p. ej. en RocksDB); al recuperarse restaura el estado y vuelve a leer desde el offset. Eso da estado actualizado una sola vez, pero los efectos externos (enviar un correo, cobrar) siguen siendo al-menos-una vez salvo que sean idempotentes: «exactly-once» no es magia de extremo a extremo.' },
    { term: 'Lambda architecture', short: 'Batch + streaming para lo mismo, y su precio.', body: 'Una capa batch (exacta, lenta) y una capa speed (aproximada, rápida) que se mezclan al servir. El costo: dos implementaciones de la misma lógica que hay que mantener sincronizadas y que divergen. Alternativa moderna: un solo motor de streaming que también puede reprocesar el log desde el inicio (Kafka Streams, Flink).' }
  ],
  dense: [
    { where: 'Detalles de Kafka (particiones, grupos, rebalanceo, retención)', how: 'Quédate con log + offset; la partición la viste en el cap. 6. El rebalanceo de grupos es implementación.' },
    { where: 'Watermarks y retractions', how: 'Es lo que choca con la intuición. Dibújalo: un evento que llega tarde y obliga a corregir un resultado ya emitido.' },
    { where: 'Si no trabajas con streams', how: 'La lectura útil se reduce a tres preguntas: ¿qué es un offset?, ¿qué es CDC?, ¿por qué exactly-once no aplica a un email?' }
  ],
  matters: 'Kafka es el esqueleto de muchas plataformas (y de pipelines de ML): entender offsets, particiones y lag te sirve para depurar rebalances y reprocesos. CDC es cómo se sincroniza un warehouse con la base transaccional sin ETLs frágiles. Y el cap. 12 construye sobre esto.',
  quiz: [
    { q: '¿Qué gana Kafka al ser un log persistente con offsets frente a una cola que borra al leer?', a: 'Puedes releer (reprocesar), tener varios consumidores independientes con su propio offset y recuperarte de un fallo volviendo a la posición anterior. La cola clásica reparte trabajo y olvida.' },
    { q: 'Un evento llega 2 minutos tarde; tu ventana es de 1 minuto y el watermark ya pasó. ¿Qué pasa?', a: 'Se considera tardío: por defecto se descarta; según el motor puede emitir una corrección (retraction) del resultado o aceptarlo dentro de una ventana de gracia configurada.' },
    { q: '¿Qué significa exactly-once y qué no cubre?', a: 'El estado interno se actualiza una vez por evento aunque haya fallos (estado + offset en el checkpoint). No cubre efectos externos no idempotentes: un email o un pago se pueden reenviar si el proceso cae después de hacerlos.' },
    { q: '¿Por qué se critica la lambda architecture?', a: 'Porque hay dos implementaciones de la misma lógica (batch y streaming) que hay que mantener sincronizadas y que divergen; un solo motor de streaming con reprocesamiento cubre ambos casos.' }
  ],
  diagram: { title: 'Event time, ventanas y eventos tardíos', prompt: 'Lanza eventos a tiempo, avanza el watermark para cerrar la ventana y prueba qué ocurre con un evento que llega 90 s tarde.' }
},
{
  id: 'ch12', num: 12, part: 3,
  title: 'The Future of Data Systems',
  titleEs: 'El futuro de los sistemas de datos',
  gist: 'Datos derivados, desagregar la base, corrección de extremo a extremo y ética de los datos.',
  effort: 2, sessions: 2, prereq: [10, 11],
  tldr: 'Con las piezas de todo el libro, Kleppmann argumenta hacia dónde va: sistemas que tratan los datos como un flujo de eventos del que se derivan vistas (índices, cachés, modelos), integración por datos derivados en vez de ETL punto a punto, y corrección de extremo a extremo (idempotencia, versiones, auditoría) en vez de confiar en transacciones locales. Cierra con «hacer lo correcto»: analítica predictiva y privacidad, donde el autor sale de la técnica y habla de ética.',
  problem: 'Hoy cada aplicación escribe en su base y otro proceso copia al warehouse, a un índice, a una caché. Cada integración es un ducto frágil con su propio esquema y sus propios errores. ¿Y si en vez de eso todo se derivase de una misma fuente de eventos?',
  concepts: [
    { term: 'Integración por datos derivados', short: 'Unir sistemas por sus salidas, no por ductos ad hoc.', body: 'En vez de ETL punto a punto, cada sistema publica un log de cambios del que otros derivan lo suyo. Un índice de búsqueda, una caché o una vista son <b>datos derivados</b>: se pueden reconstruir. La ventaja no es elegancia: es poder reparar, auditar y migrar reprocesando.' },
    { term: 'Desagregar la base de datos', short: 'Separar log, índice, vista y consulta.', body: 'Una base de datos es, en el fondo, un log + un índice + una vista materializada + un esquema. Esas piezas se pueden separar en servicios componibles (Kafka + conectores + motores de consulta). Es potente y también incómodo: no hay un lenguaje de consulta común ni consistencia de gratis entre piezas.' },
    { term: 'Diseñar alrededor del flujo de datos', short: 'La aplicación como derivación.', body: 'La app no «guarda y luego actualiza»: escribe eventos y las vistas se derivan de ellos. El estado es una función del log, y un cambio de lógica se resuelve reprocesando, no con un script de migración heroico. Esto conecta con event sourcing (cap. 11) y con total order broadcast (cap. 9).' },
    { term: 'Corrección de extremo a extremo', short: 'La única garantía real es la de los extremos.', body: 'El argumento clásico de sistemas operativos aplicado a datos: si el efecto final (un email, un pago) no es idempotente, ninguna capa intermedia puede prometer «una sola vez». La corrección se diseña en el extremo: claves de operación, reintentos idempotentes, verificación de integridad de punta a punta.' },
    { term: 'Restricciones: qué merece consenso', short: 'Unicidad e invariantes en sistemas particionados.', body: 'Una restricción de unicidad global o una integridad referencial entre particiones es caras: exigen coordinar. A veces se relajan (invariantes eventuales, compensaciones) y a veces se paga el consenso. Diseñar es decidir qué invariante es lo bastante importante para coordinarlo.' },
    { term: 'Confianza y auditabilidad', short: 'Datos que se pueden verificar.', body: 'Un sistema se puede diseñar para ser auditable: registros inmutables de quién cambió qué, historial completo, firmas o verificación de integridad del flujo. Si el dato es append-only y reconstruible, la auditoría sale casi sola. Es también una respuesta honesta a «¿por qué confiar en este resultado?».' },
    { term: 'Analítica predictiva', short: 'Usar tus datos para decidir sobre alguien.', body: 'Datos recolectados para un fin se reutilizan para predecir otro: un puntaje de crédito, un riesgo de reincidencia, una probabilidad de abandono. Aun con un modelo «objetivo», los sesgos del historial se vuelven destino y la predicción cambia lo que la persona puede hacer. El capítulo pide responsabilidad por el efecto, no solo por la exactitud del modelo.' },
    { term: 'Privacidad y consentimiento', short: '¿Quién decide para qué se usan sus datos?', body: 'El libro contrasta el «los datos son el nuevo petróleo» con la idea de que la persona debe saber y decidir cómo se usan sus datos: consentimiento, finalidad, minimización. Lo conecta con el diseño técnico: poder saber qué se guardó, para qué y quién lo accedió. Es el recordatorio de que «hacer el sistema correcto» no agota la pregunta.' }
  ],
  dense: [
    { where: 'El capítulo entero', how: 'Es un ensayo, no una receta: no hay que «implementarlo». Léelo como cierre y como la opinión del autor sobre todo lo anterior.' },
    { where: 'El «end-to-end argument»', how: 'Viene de los sistemas operativos (Saltzer y Schroeder). El ejemplo de TCP y la corrupción de disco es el que importa: ninguna capa intermedia basta si el extremo no verifica.' },
    { where: 'Unbundling y «meta-base de datos»', how: 'Suena a futuro; en la práctica es preguntarse qué hace cada pieza de una base y si puede vivir separada.' }
  ],
  matters: 'Te da el modelo mental para pensar arquitecturas: si puedes reproducir tus derivados desde un log, tu sistema es más fácil de reparar, auditar y migrar. Es la versión de Kleppmann de lo que hoy se ve en plataformas de datos (eventos como contrato, vistas materializadas, CDC) y la base para discutir «fuente de verdad» sin humo. Las últimas páginas (analítica predictiva, privacidad) son las que más importan cuando un sistema decide cosas sobre personas.',
  quiz: [
    { q: '¿Qué es un dato derivado y por qué importa que se pueda reconstruir?', a: 'Un índice, una caché o una vista calculada desde otra fuente. Si se reconstruye, un bug o una caída se arregla reprocesando; si no, hay que pedir perdón y editar a mano.' },
    { q: '¿Por qué «exactly-once» no se puede prometer de extremo a extremo con un email?', a: 'Porque enviar el correo ocurre fuera del sistema transaccional: si el proceso cae después de enviarlo y antes de guardar el offset, se reenvía. Hace falta idempotencia en el extremo (un id de operación).' },
    { q: '¿Qué significa desagregar la base de datos?', a: 'Separar las funciones que hoy vienen juntas en un motor (log, índice, vista materializada, ejecución de consultas) en servicios componibles conectados por un log de eventos.' },
    { q: 'Según el capítulo, ¿dónde se debe garantizar la corrección?', a: 'En los extremos (quien inicia y quien recibe el efecto), con diseño idempotente y verificable, no solo confiando en una capa intermedia.' }
  ],
  diagram: { title: 'Una fuente, muchas vistas derivadas', prompt: 'Envía eventos y compara cómo se actualizan las vistas derivadas por flujo frente a por lote.' }
}
);
