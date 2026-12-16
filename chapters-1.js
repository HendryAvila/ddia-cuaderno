// DDIA · capítulos 1–4 (Parte I: Fundamentos)
window.DDIA = window.DDIA || { chapters: [] };
DDIA.chapters.push(
{
  id: 'ch1', num: 1, part: 1,
  title: 'Reliable, Scalable, and Maintainable Applications',
  titleEs: 'Aplicaciones fiables, escalables y mantenibles',
  gist: 'Los tres criterios con los que se juzga cualquier sistema de datos.',
  effort: 1, sessions: 2, prereq: [],
  tldr: 'Antes de comparar Postgres con Cassandra, Kleppmann define los tres criterios con los que se juzga cualquier sistema de datos: que no falle (fiabilidad), que crezca sin romperse (escalabilidad) y que se pueda cambiar con el tiempo (mantenibilidad). El resto del libro es cómo se logra.',
  problem: 'Casi todo sistema es un sistema de datos: guarda, transforma y consulta información. La pregunta útil no es «¿cuál base de datos es mejor?», sino qué problema resuelve cada diseño y a qué costo. Este capítulo te da el vocabulario para hacer esa pregunta en cada capítulo que sigue.',
  concepts: [
    { term: 'Fiabilidad', short: 'Seguir funcionando aunque las cosas salgan mal.', body: 'El fallo es lo normal: un disco que muere, una consulta lenta, un error humano, un pico de tráfico. Un sistema <b>fiable</b> tolera cierto número de fallos sin que el usuario lo note. Ojo con la distinción del libro: <b>fault</b> es un componente que se desvía de su especificación; <b>failure</b> es el sistema entero dejando de dar servicio. La tolerancia a fallos convierte faults en no-failures.' },
    { term: 'Escalabilidad', short: 'Tener una medida de carga y una de rendimiento.', body: 'No se dice «esto es escalable» en abstracto. Describe la <b>carga</b> (peticiones por segundo, proporción lecturas/escrituras, tamaño de datos, fan-out) y el <b>rendimiento</b> (throughput, latencia), y muestra cómo cambia uno al crecer el otro. Escalar es también poder pausar funciones de negocio por un rato para no caer en un pico (Twitter lo hacía).' },
    { term: 'Percentiles y la cola', short: 'La latencia no se resume con un promedio.', body: 'Si el 50 % de las peticiones responde en 60 ms y el 1 % tarda 1 s, el promedio esconde a quien más sufre: el que cae en la cola. <b>p50, p99, p99.9</b> son los valores que importan. Y en un servicio que toca 20 servicios por petición, una sola llamada lenta entre 20 hace lenta la petición completa: la cola se amplifica con el fan-out.' },
    { term: 'Fan-out: el caso Twitter', short: 'El mismo sistema, dos formas de pensarlo.', body: 'Armar el timeline leyendo todos los tweets de a quienes sigues (<b>fan-out on read</b>) hace barato publicar y caro leer. Precalcular el timeline al publicar (<b>fan-out on write</b>) hace lo contrario. En 2012 Twitter usó un híbrido: a la mayoría de los usuarios se les precalculaba la timeline; a los famosos, no. La lección: «escalable» depende del patrón de acceso y cambia con el tiempo.' },
    { term: 'Mantenibilidad', short: 'Operabilidad, simplicidad, evolutividad.', body: '<b>Operabilidad</b>: hacerle la vida fácil a quien opera (buenas métricas, visibilidad, herramientas predecibles). <b>Simplicidad</b>: quitar complejidad accidental, no la esencial; una buena abstracción oculta detalle sin ocultar lo importante. <b>Evolutividad</b>: poder cambiar el sistema cuando cambian los requisitos; el cap. 4 la conecta con la compatibilidad de esquemas.' },
    { term: 'Scale up vs. scale out', short: 'Más máquina o más máquinas.', body: 'Vertical (scale up) es más simple y caro; horizontal (scale out) parece barato y elástico, pero repartir datos entre máquinas trae su propio precio: replicación, partición, transacciones distribuidas, consenso. Esa es la Parte II completa.' }
  ],
  dense: [
    { where: 'Los ejemplos de Twitter (2012)', how: 'Son ejemplos feos a propósito y las cifras ya no importan. Quédate con el razonamiento carga → rendimiento → decisión.' },
    { where: 'Percentiles', how: 'Al inicio cuesta que «p99 = 1 s» no significa que 1 de cada 100 usuarios sea lento. Piensa en el 1 % de las peticiones más lentas y en cómo se combinan en paralelo.' },
    { where: 'El capítulo entero', how: 'Es de encuadre, no técnico. No hace falta dominarlo; sirve para saber qué preguntar en los capítulos siguientes.' }
  ],
  matters: 'Es el vocabulario del resto del libro y territorio tuyo: tail latency es exactamente lo que miras en un dashboard. Cuando en el cap. 5 aparezca «leer de una réplica atrasada», la pregunta es escalabilidad + fiabilidad; cuando en el cap. 8 aparezca un timeout, es fiabilidad. Cada capítulo vuelve a estos tres ejes.',
  quiz: [
    { q: '¿Qué enunciado es más informativo: «soporta 10k rps» o «corre en 4 nodos»?', a: 'Ninguno solo. Escala es la relación entre una descriptiva de carga y una medida de rendimiento: «con 10k rps y 2 TB de datos, el p99 es 120 ms en 4 nodos». Sin las dos mitades, «escalable» no significa nada.' },
    { q: '¿Por qué el p99.9 puede importar más que el p50 en un servicio que llama a 20 servicios por petición?', a: 'Porque una petición espera a todas sus llamadas. Si cada una tiene 0,1 % de ser lenta, la probabilidad de que al menos una lo sea en 20 llamadas es 1 − 0,999^20 ≈ 2 %. El usuario no ve el promedio: ve la cola.' },
    { q: '¿Qué es un fault y en qué se diferencia de un failure?', a: 'Un fault es un componente desviándose (un nodo caído, un disco lleno, un bug). Un failure es el sistema como un todo dejando de dar el servicio. Tolerar fallos es evitar que un fault se convierta en failure.' },
    { q: '¿Por qué el fan-out on write no sirve igual para todos los usuarios de Twitter?', a: 'Porque un usuario con 50 millones de seguidores obligaría a escribir su tweet en 50 millones de timelines en el momento de publicar. A esos se les resuelve al leer y se mezcla el resultado con la timeline precalculada.' }
  ],
  diagram: { title: 'La cola se amplifica', prompt: 'Sube el número de servidores en paralelo y la probabilidad de pegarle a uno lento. La petición espera al máximo: eso es la cola.' }
},
{
  id: 'ch2', num: 2, part: 1,
  title: 'Data Models and Query Languages',
  titleEs: 'Modelos de datos y lenguajes de consulta',
  gist: 'Tablas, documentos o grafos: qué hace fácil cada modelo y qué te cuesta.',
  effort: 2, sessions: 2, prereq: [1],
  tldr: 'La forma en que modelas los datos (documentos, tablas, grafos) y el lenguaje con que los consultas decide qué es fácil y qué es doloroso en tu aplicación. Casi todo se reduce a la tensión entre relaciones uno-a-muchos y muchos-a-muchos, y a por qué las consultas declarativas ganan.',
  problem: 'Las bases relacionales llevan décadas dominando pese a las promesas de NoSQL, y cada modelo de datos sirve para algo distinto: el documento para datos autónomos y jerárquicos, la tabla para relaciones complejas, el grafo cuando las conexiones son el dato importante. El capítulo explica por qué, sin moda.',
  concepts: [
    { term: 'Documento vs. relacional', short: 'Un árbol JSON o tablas normalizadas con joins.', body: 'El documento guarda todo junto y se lee de una sola vez: bueno si es un dato autónomo (un currículum, una orden con sus líneas). El relacional rompe lo repetido en tablas y reconstruye con joins: mejor cuando hay muchos-a-muchos y cuando distintos sistemas necesitan el mismo hecho. La <b>localidad de los datos</b> es lo que gana el documento.' },
    { term: 'Esquema al escribir vs. al leer', short: 'Schema-on-write o schema-on-read.', body: 'Relacional: el esquema se valida al guardar; todos los que leen después asumen esa forma. Documento/NoSQL: el esquema vive en el código y se interpreta al leer. No es que uno sea «más flexible» en abstracto: uno es un contrato y el otro una convención que el código debe sostener.' },
    { term: 'Impedance mismatch', short: 'Objetos en memoria contra tablas.', body: 'El código orientado a objetos y las tablas no encajan: el ORM es el pegamento y también la fricción. Los documentos se acercan más al árbol de objetos, a costa de perder el join. El capítulo lo nombra como la razón histórica de los modelos jerárquicos y de documento.' },
    { term: 'Normalización', short: 'Cada hecho se guarda una vez.', body: 'Evita duplicación y contradicciones: si cambias el nombre de una empresa en tres sitios, se desincronizan. El costo son los joins. La desnormalización se usa a propósito cuando la lectura es el cuello de botella y aceptas duplicar.' },
    { term: 'Consultas declarativas', short: 'Dices qué quieres, no cómo recorrerlo.', body: 'SQL y CSS son declarativos. El motor ve la intención, no los pasos: puede usar índices, reordenar, paralelizar o cambiar de algoritmo sin tocar tu código. Una consulta imperativa (o un MapReduce crudo, cap. 10) te ata a la implementación. Es el mismo argumento que empuja miles de frameworks.' },
    { term: 'Grafos', short: 'Cuándo las relaciones son el dato.', body: 'Cuando la pregunta es «¿qué está conectado con qué?» y la profundidad varía (recomendaciones, rutas, redes). Dos familias: <b>property graph</b> (nodos y aristas con propiedades; se consulta con Cypher) y <b>triple-store</b> (tripletas sujeto–predicado–objeto; RDF/SPARQL). Al final aparece Datalog: hechos y reglas.' }
  ],
  dense: [
    { where: 'Las comparativas de sintaxis (Cypher, SPARQL, Datalog)', how: 'No son para memorizar. Quédate con la idea: consultas que se siguen por las aristas en vez de por joins.' },
    { where: 'Datalog', how: 'Es corto pero cambia el modelo mental (hechos y reglas, como un motor de inferencia). Si se atasca, déjalo y vuelve después: no hace falta para el resto del libro.' },
    { where: 'Ejemplos de esquemas y tablas', how: 'Salta con la pregunta «¿qué cuesta esto?»: duplicación, joins o flexibilidad.' }
  ],
  matters: 'Elegir modelo es una decisión de arquitectura que se paga cuando la app crece. Si has visto un JSON gigante dentro de Postgres o un join de cinco tablas para pintar una pantalla, ya viviste este capítulo. Y la discusión declarativo vs. imperativo vuelve en el cap. 10 con MapReduce.',
  quiz: [
    { q: 'Tienes usuarios, sus direcciones y sus pedidos. ¿Guardar los pedidos dentro del documento del usuario es buena idea?', a: 'Normalmente no: obliga a cargar el usuario para leer un pedido, impide consultar pedidos por su cuenta y duplica datos que cambiarán (dirección, producto). El documento gana cuando el dato se usa junto y no se comparte; aquí es muchos-a-muchos.' },
    { q: '¿Qué gana una consulta declarativa sobre un loop en tu código?', a: 'El motor ve la intención, no los pasos: puede usar índices, reordenar, paralelizar o cambiar de algoritmo sin tocar tu código. Tu loop se ate a cómo lo escribiste.' },
    { q: '¿Cuándo te llevaría a un grafo?', a: 'Cuando la pregunta principal es de conexión con profundidad variable (recomendaciones, rutas, redes sociales, detección de fraude por anillos). SQL puede hacer joins recursivos, pero se vuelve incómodo y lento.' },
    { q: '¿Cuál es la diferencia real entre esquema al escribir y al leer?', a: 'Que el contrato se hace cumplir en la base (y falla al insertar) o en el código (y falla al consumir). El segundo deja guardar cualquier cosa hoy y obliga a que cada lector entienda cómo lidiar con la variación.' }
  ],
  diagram: { title: 'Un CV, dos modelos', prompt: 'Alterna entre leer el CV entero y renombrar una empresa compartida. Las dos columnas muestran qué cuesta cada modelo.' }
},
{
  id: 'ch3', num: 3, part: 1,
  title: 'Storage and Retrieval',
  titleEs: 'Almacenamiento y recuperación',
  gist: 'Cómo una base de datos guarda y encuentra bytes: LSM-trees, B-trees y columnas.',
  effort: 3, sessions: 3, prereq: [1],
  tldr: 'Cómo una base de datos realmente guarda y encuentra bytes: índices y las dos grandes familias de estructuras (LSM-trees y B-trees) que están detrás de casi todo. Al final: por qué las bases transaccionales no sirven para analítica y de dónde salen los almacenes columnares.',
  problem: 'Una base de datos «solo» tiene que hacer dos cosas: entregar lo que le pides y no perder lo que le diste. Todo lo demás —índices, logs, árboles— es elegir qué te va a costar caro: leer, escribir, espacio o amplificación. Este capítulo es la mecánica de ese intercambio.',
  concepts: [
    { term: 'Índice', short: 'Una estructura aparte que acelera la búsqueda.', body: 'Sobre el archivo principal viven estructuras que evitan recorrerlo todo. Un <b>hash index</b> guarda clave → offset en memoria (Bitcask): anda bien si todas las claves caben en RAM. Nada es gratis: cada índice hace más lentas las escrituras y ocupa espacio. La base de datos decide por ti con reglas, no por magia.' },
    { term: 'LSM-trees', short: 'Memtable + log + SSTables ordenadas + compactación.', body: 'Escribes al <b>log</b> (append) y a la <b>memtable</b> (estructura ordenada en memoria). Cuando la memtable se llena, se vuelca a disco como <b>SSTable</b> ordenada e inmutable. Al leer, miras memtable, luego los índices dispersos de cada SSTable; los <b>filtros de Bloom</b> descartan archivos que seguro no tienen la clave. La <b>compactación</b> fusiona SSTables en segundo plano y elimina versiones viejas. Familia: LevelDB, RocksDB, Cassandra, HBase, Lucene.' },
    { term: 'B-trees', short: 'Páginas de tamaño fijo que se actualizan en su sitio.', body: 'Un árbol balanceado de páginas de ~4 KB (el tamaño de bloque del disco). Cada escritura localiza la página hoja y la modifica: primero escribe el cambio en el <b>WAL</b> (write-ahead log) para poder rehacerlo si se cae a medias. Si la página se llena, se divide en dos (<b>split</b>) y se actualiza el padre. Lecturas estables en pocos saltos; escrituras aleatorias. Familia: casi toda base relacional (Postgres, MySQL, SQLite).' },
    { term: 'Amplificación de escritura y de lectura', short: 'El precio escondido de cada estructura.', body: '<b>LSM</b>: un dato se escribe varias veces (log, memtable, flush, compactación) y la compactación compite con las escrituras; leer puede mirar varios SSTables. <b>B-tree</b>: escribir un byte toca al menos dos sitios (WAL y página) con acceso aleatorio; leer es predecible. Esta es la comparación que el libro quiere que te lleves.' },
    { term: 'OLTP vs. OLAP', short: 'Transacciones frente a análisis.', body: 'OLTP: muchas consultas pequeñas que tocan pocas filas por clave (lo de tu aplicación). OLAP: pocas consultas que escanean millones de filas para reportes y BI. Una base optimizada para una cosa es mala para la otra, así que nace el <b>almacén de datos</b> (data warehouse) alimentado por ETL desde las bases operacionales.' },
    { term: 'Almacenamiento columnar', short: 'Guardar por columna y no por fila.', body: 'En analítica casi nunca lees todas las columnas: si cada columna se guarda aparte, lees solo las tuyas y comprimes mucho mejor (valores repetidos juntos → compresión por longitud de racha, bitmaps). Aparecen esquemas en estrella y tablas de hechos gigantes. A cambio, actualizar una fila es caro: los almacenes ingieren en lotes.' }
  ],
  dense: [
    { where: 'La sección del B-tree (páginas, WAL, copy-on-write, «latent pitfalls») + «Comparing B-Trees and LSM-Trees»', how: 'Se lee como tutorial de implementación. En la primera pasada quédate con: actualiza en su sitio, WAL por delante, split cuando se llena. La comparación final es la que vale.' },
    { where: 'Filtros de Bloom', how: 'No te piden implementarlos. Funciona como un portero que dice con seguridad «esta clave no está en este archivo» y con probabilidad «puede estar». Eso es todo.' },
    { where: 'Columnar, star schema, data cubes', how: 'Son los cimientos del cap. 10. Si vienes de Postgres, no intentes retenerlo todo: entiende por qué analítica necesita otra herramienta.' }
  ],
  matters: 'Es el capítulo que explica por qué las escrituras son el cuello de botella de una base y por qué los discos no son magia. Para operar: WAL y compactación explican picos de latencia, «disk full» y por qué los discos de un broker de eventos se llenan aunque el tema «esté vacío» (capacidad vs. retención). Es denso, pero es el corazón técnico de la Parte I.',
  quiz: [
    { q: '¿Por qué un LSM-tree suele escribir más rápido y un B-tree leer de forma más predecible?', a: 'LSM escribe secuencialmente (log y volcados) y agrupa en archivos inmutables, pero leer puede mirar varios SSTables. El B-tree modifica páginas en su sitio (escritura aleatoria, con WAL) y lee en pocos saltos fijos.' },
    { q: '¿Qué pasa si se cae el sistema justo después de modificar una página del B-tree?', a: 'Nada si el cambio se escribió antes en el WAL: al arrancar se rehace. Sin WAL, una escritura a medias dejaría la estructura corrupta.' },
    { q: '¿Por qué un almacén analítico usa almacenamiento por columnas?', a: 'Porque lee pocas columnas de muchas filas: leer solo esas columnas reduce I/O y la compresión es mucho mejor al quedar valores parecidos juntos.' },
    { q: '¿Qué le cuesta a tu aplicación tener un índice más?', a: 'Cada INSERT/UPDATE escribe en todos los índices y cada índice ocupa espacio. La lectura mejora; la escritura y el disco pagan.' }
  ],
  diagram: { title: 'LSM-tree vs. B-tree', prompt: 'Escribe y busca claves en cada motor. Observa los I/O, el flush y la compactación del LSM frente al WAL y los splits del B-tree.' }
},
{
  id: 'ch4', num: 4, part: 1,
  title: 'Encoding and Evolution',
  titleEs: 'Codificación y evolución',
  gist: 'Formatos de datos y cómo cambiar el esquema sin romper a los demás.',
  effort: 2, sessions: 2, prereq: [2],
  tldr: 'Cómo convertir objetos en bytes para guardarlos o enviarlos, y cómo hacer que el sistema siga funcionando cuando versiones viejas y nuevas del código conviven. La regla se resume en dos compatibilidades y tres formatos binarios: Thrift, Protobuf y Avro.',
  problem: 'Las aplicaciones cambian, pero los datos almacenados y los otros servicios no cambian a la vez: los despliegues son por fases. Las versiones conviven → hay que saber qué datos escritos por una versión se pueden leer desde la otra, y cuáles no.',
  concepts: [
    { term: 'Compatibilidad hacia atrás y hacia adelante', short: 'Nuevo lee viejo, y viejo lee nuevo.', body: '<b>Backward</b>: código nuevo leyendo datos viejos (fácil de recordar: nunca rompas lo que ya está guardado). <b>Forward</b>: código viejo leyendo datos nuevos; aparece en despliegues por fases, en un servicio que recibe respuestas de uno más nuevo o en un consumidor que todavía no se actualizó.' },
    { term: 'JSON, XML y CSV', short: 'Legibles, pero con trampas.', body: 'JSON no distingue enteros de flotantes (los números grandes pierden precisión al pasar a <code>float64</code> en JavaScript), no tiene esquema y los binarios se escapan en base64. XML es verboso; CSV no tiene tipos ni escapado garantizado. Sirven para interoperar y para datos simples; el contrato vive en tu código y en tu documentación.' },
    { term: 'Thrift y Protocol Buffers', short: 'Binario con tags: el nombre no viaja.', body: 'Defines un IDL y cada campo se identifica por un <b>número de tag</b>, no por su nombre. Renombrar es gratis; reutilizar un tag o cambiar su tipo rompe. Campos nuevos con tags nuevos son opcionales por construcción y los lectores viejos ignoran lo que no conocen. <code>required</code> es una trampa: convierte un campo nuevo en un rompimiento hacia atrás.' },
    { term: 'Avro', short: 'El esquema viaja con los datos (writer + reader).', body: 'El dato se guarda con el esquema de quien lo escribió; quien lo lee usa su propio esquema y Avro los reconcilia por nombre (y aliases), usando <b>defaults</b> para lo que falta. Un campo nuevo con default es compatible en ambos sentidos. Es fuerte para archivos guardados y tuberías de datos; el «registro de esquemas» decide qué evolución se acepta.' },
    { term: 'Flujos: RPC y brokers', short: 'Los formatos importan cuando cruzan procesos.', body: 'REST/HTTP y RPC (Thrift, gRPC) para llamadas; los servicios con versiones distintas necesitan compatibilidad. En mensajería (brokers, actores), el mensaje lo escribe un productor y lo lee otro consumidor: el productor define el esquema y el consumidor tiene que tolerarlo. De ahí los registros de esquemas y las reglas de compatibilidad.' }
  ],
  dense: [
    { where: 'Detalles de codificación (varints, zigzag, wire types, campos obligatorios al final)', how: 'Sáltalos en la primera pasada. Quédate con cómo se comporta cada formato ante un campo nuevo, borrado, renombrado o con tipo cambiado: eso está en el visual.' },
    { where: 'La lista de tecnologías de RPC (Thrift, RPC style, SOAP, REST, gRPC…)', how: 'Es un catálogo. La idea es que una llamada remota no se comporta como una local: latencia, reintentos, fallos parciales (cap. 8).' },
    { where: 'La evolución «por dentro» de cada formato', how: 'Pregunta clave en vez de memorizar: ¿el lector descarta lo que no conoce? ¿el nombre del campo es parte del contrato o solo el número?' }
  ],
  matters: 'Todo lo que toca un contrato de API o un esquema de cola pasa por aquí. Si viste un servicio romperse porque «agregué un campo required» o «renombré la columna», ya sabes por qué. Y aplica a observabilidad: los eventos y logs que emites son datos con esquema; otros los leen.',
  quiz: [
    { q: '¿Por qué renombrar un campo en Protobuf no rompe, pero cambiar su tag sí?', a: 'Porque el campo se serializa por número de tag; el nombre solo existe en el código. Cambiar el tag hace que el lector viejo lea ese dato como si fuera otro campo (o lo ignore).' },
    { q: '¿Qué hay que añadir a un campo nuevo en Avro para que sea compatible hacia atrás?', a: 'Un valor default. Así el lector nuevo puede leer datos antiguos que no traen el campo, y el lector viejo ignora el campo que no conoce.' },
    { q: 'Si un productor añade un campo a un mensaje en un topic, ¿qué debe cumplir?', a: 'Que el campo nuevo sea opcional e ignorable para los consumidores viejos (compatibilidad hacia adelante), y que el registro de esquemas acepte la nueva versión según la regla configurada.' },
    { q: '¿Por qué JSON no es ideal para IDs numéricos de 64 bits?', a: 'Porque en la práctica el número se maneja como float de 64 bits en JavaScript (y en muchos parsers): por encima de 2^53 pierde precisión. Se manda como string o en formato binario.' }
  ],
  diagram: { title: 'Matriz de cambios de esquema', prompt: 'Selecciona una fila para ver qué viaja en el cable y por qué cada cambio pasa o rompe en JSON, Protobuf y Avro.' }
}
);
