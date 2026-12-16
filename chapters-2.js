// DDIA · capítulos 5–8 (Parte II: Datos distribuidos)
window.DDIA = window.DDIA || { chapters: [] };
DDIA.chapters.push(
{
  id: 'ch5', num: 5, part: 2,
  title: 'Replication',
  titleEs: 'Replicación',
  gist: 'Copias de los datos: líder y seguidores, retraso, failover y conflictos.',
  effort: 3, sessions: 3, prereq: [1],
  tldr: 'Mantener copias de los mismos datos en varias máquinas. Tres familias (líder–seguidores, multi-líder y sin líder) y un problema honesto: con replicación asíncrona las réplicas van atrasadas, y el usuario lo nota. Aquí se explican las garantías que crees tener y las que no.',
  problem: 'Replicar sirve para tres cosas: seguir en pie si una máquina se cae, acercar los datos a los usuarios y repartir lecturas. El precio es que las copias no son idénticas en todo momento; y decidir qué hacer cuando el líder cae es más difícil de lo que parece.',
  concepts: [
    { term: 'Líder y seguidores', short: 'Todas las escrituras pasan por el líder.', body: 'El <b>líder</b> recibe las escrituras y las propaga a sus <b>seguidores</b> mediante un log de replicación; las lecturas pueden ir a cualquier réplica. Para meter un seguidor nuevo: una foto consistente del líder (snapshot) + los cambios posteriores al snapshot. Lo que reparte el log puede ser el statement SQL, el WAL del árbol o los cambios de fila (row-based).' },
    { term: 'Síncrona vs. asíncrona', short: '¿Espero a que la réplica confirme?', body: 'Síncrona: el cliente espera a que al menos un seguidor tenga el dato; si ese seguidor se cuelga, no puedes escribir. Asíncrona: el líder responde sin esperar; rápido, pero si muere antes de propagar, esas escrituras se pierden. En la práctica se usa <b>semi-síncrona</b>: un seguidor síncrono y el resto asíncronos.' },
    { term: 'Failover y split brain', short: 'Promover a un seguidor cuando el líder cae.', body: 'El failover automático es delicado por tres cosas: distinguir un nodo muerto de uno lento (con timeouts), elegir el seguidor con los datos más recientes (si era asíncrono, algo se pierde) y evitar que dos nodos se crean líderes (<b>split brain</b>). Por eso muchos sistemas lo prefieren manual o con un servicio de consenso que arbitre.' },
    { term: 'Retraso de replicación', short: 'Tres cosas que el usuario percibe.', body: '<b>Reading your own writes</b>: escribes en el líder y al leer de una réplica no ves tu cambio. <b>Monotonic reads</b>: lees dos veces y la segunda «retrocede» (tocaste una réplica más atrasada). <b>Consistent prefix reads</b>: ves la respuesta antes que la pregunta (particiones atrasadas distinto). Soluciones: leer del líder lo reciente, esperar hasta el LSN/timestamp, o hacer que cada usuario lea siempre de la misma réplica.' },
    { term: 'Multi-líder', short: 'Escrituras en varios sitios, conflictos después.', body: 'Casos: varios datacenters, apps que funcionan sin conexión y edición colaborativa. Varios líderes aceptan escrituras y luego hay que resolver conflictos: <b>LWW</b> (last write wins, que descarta datos sin avisar), merge o CRDT. La parte fina es detectar escrituras concurrentes con <b>version vectors</b>.' },
    { term: 'Sin líder (Dynamo)', short: 'El cliente escribe a W nodos y lee de R.', body: 'El cliente manda la escritura a varios nodos (W) y la lectura a varios (R). Si <b>W + R &gt; N</b>, al menos un nodo está en ambos conjuntos y la lectura ve la escritura más reciente. Las lecturas pueden encontrar varios valores (<b>siblings</b>) que el cliente resuelve; luego vienen read repair y anti-entropy. Un <b>sloppy quorum</b> acepta escrituras fuera del conjunto para no quedar indisponible.' }
  ],
  dense: [
    { where: 'Los «problemas con el failover»', how: 'Se leen como anécdotas; lo importante son los tres peligros (escrituras perdidas, split brain, timeouts que mienten).' },
    { where: 'Multi-líder: resolución de conflictos y version vectors', how: 'En la primera pasada puedes leer por encima los algoritmos y quedarte con los escenarios. La idea de «escrituras concurrentes» se entiende mejor cuando vuelves después del cap. 9.' },
    { where: 'Siblings y «dynamo-style quorums»', how: 'Es la parte más abstracta. El ejemplo clásico del carrito de compras (dos versiones del carrito que se fusionan) ayuda más que la definición.' }
  ],
  matters: 'Es el capítulo más aterrizado para quien opera sistemas: el retraso de replicación explica «escribí y no aparece», «leí y me mostró datos viejos» y por qué forzar la lectura del líder arregla y cuesta. Réplicas de lectura de Postgres/MySQL, Galera, RDS/Aurora, … son variantes de esto.',
  quiz: [
    { q: '¿Por qué «leer siempre del líder» no es la solución a los problemas de retraso?', a: 'Porque pierdes las dos razones para tener réplicas: escalar lecturas y bajar la latencia acercando los datos. Cada aplicación decide qué tolera y lo compensa con reglas (leer del líder lo que el mismo usuario escribió, o esperar al LSN).' },
    { q: 'Con replicación asíncrona de 3 nodos, el líder confirma una escritura y muere. ¿Qué pasa?', a: 'Si ningún seguidor alcanzó a recibirla, esa escritura se pierde cuando se promociona un seguidor. El cliente ya había creído que estaba guardada: eso es una escritura perdida.' },
    { q: '¿Qué significa W + R > N en un sistema sin líder?', a: 'Que los conjuntos de escritura y de lectura se solapan: al menos un nodo ha visto la escritura más reciente. Garantiza leer lo último si no hay escrituras concurrentes encima; con ellas aparecen valores en conflicto que hay que resolver.' },
    { q: '¿Por qué el split brain es peor que pasar un rato sin poder escribir?', a: 'Porque dos nodos aceptan escrituras contradictorias y, cuando la red se repara, una parte se descarta sin aviso (sin perder cliente). Un rato sin escribir se nota; un dato perdido en silencio, no.' }
  ],
  diagram: { title: 'Líder, seguidores, LSN y retraso', prompt: 'Escribe en modo asíncrono o síncrono, lee de A o de B mientras viajan los LSN y provoca la caída del líder.' }
},
{
  id: 'ch6', num: 6, part: 2,
  title: 'Partitioning',
  titleEs: 'Particionado',
  gist: 'Partir los datos en shards: elegir la clave, evitar hot spots, rebalancear.',
  effort: 2, sessions: 2, prereq: [5],
  tldr: 'Cuando una copia no basta, los datos se reparten en particiones (shards), por rangos de clave o por hash. Lo difícil: elegir la clave para no crear particiones calientes, rebalancear cuando cambian los nodos y saber a qué nodo preguntar. Cada partición tiene además sus propias réplicas (cap. 5).',
  problem: 'Replicar te da copias, pero cada copia sigue siendo el dataset entero. Para escalar el tamaño de los datos y la tasa de escrituras hay que dividir: la forma en que eliges clave y función de partición decide si una consulta toca un nodo o todos.',
  concepts: [
    { term: 'Partición por rango vs. por hash', short: 'Conservar el orden o repartir parejo.', body: 'Por <b>rango de clave</b>: cada partición es un intervalo (de la «a» a la «m»), permite recorrer rangos con orden pero se desbalancea con claves secuenciales. Por <b>hash</b>: reparte uniforme pero pierde el orden, así que una consulta por rango toca todas las particiones. Cassandra usa el hash de la partition key; HBase por rango.' },
    { term: 'La clave de partición', short: 'La clave decide dónde cae todo lo relacionado.', body: 'Si todos los eventos de un usuario usan el mismo id, esa clave manda todos sus datos a una partición. Si además el usuario es famoso, esa partición se vuelve un cuello de botella. Cuando la clave se elige mal, no hay hashing que lo arregle.' },
    { term: 'Hot spots', short: 'Distribuciones del mundo real no son uniformes.', body: 'Un hash uniforme no salva de millones de peticiones a la misma clave: la celebrity de Twitter, un sensor que reporta cada segundo, un bot que escribe siempre el mismo id. Mitigaciones: añadir un sufijo aleatorio a la clave caliente (reparte las escrituras, obliga a leer varias) o separar ese flujo en su propia partición.' },
    { term: 'Rebalanceo', short: 'Mover datos cuando entran o salen nodos.', body: '<code>hash % N</code> se rompe al cambiar N: casi todas las claves cambian de nodo. Por eso se usan <b>muchas particiones fijas</b> (más que nodos; al añadir un nodo se le mueven algunas particiones enteras), <b>consistent hashing</b> (anillo con nodos virtuales) o <b>particiones dinámicas</b> (se dividen cuando crecen). El rebalanceo puede ser automático (riesgoso si se equivoca) o manual (predecible).' },
    { term: 'Enrutado de peticiones', short: '¿A qué nodo le toca esta clave?', body: 'Tres patrones: un nodo coordinador que conoce el reparto; el cliente conoce el reparto y va directo (los clientes de Cassandra); o una capa de enrutado (un proxy). Para saber quién está vivo y a cargo de qué se usa un servicio de coordinación como ZooKeeper, etcd o Consul, o un protocolo de gossip entre nodos.' },
    { term: 'Scatter/gather', short: 'Consultas que no van por la clave.', body: 'Un índice secundario no puede vivir en una sola partición sin cuello de botella: se reparte por la clave del índice o se envía la consulta a todas las particiones y se combinan resultados. Es caro y es la razón por la que un clúster de OLTP particionado no sirve para analítica (cap. 10).' }
  ],
  dense: [
    { where: 'El ejemplo del anillo de hashing', how: 'Es más confuso de lo que parece y menos importante de lo que parece. Quédate con el objetivo: mover pocas claves cuando cambia el número de nodos.' },
    { where: 'El caso Twitter y los hot spots', how: 'Repite el cap. 1 pero en particiones: un usuario famoso cuyas escrituras caen todas en la misma partición. La solución de sufijo aleatorio es la que hay que recordar.' },
    { where: 'Las opciones de rebalanceo automático', how: 'No las compares una a una: entiende por qué «mover solo una fracción» es el criterio.' }
  ],
  matters: 'Particionar mal = hot partitions y latencia en cola. Si alguna vez ajustaste partition keys en Kafka o shard keys en Mongo/Elasticsearch, este capítulo es el porqué. En observabilidad: qué clave ordena tus datos decide si una consulta revisa una partición o todas.',
  quiz: [
    { q: '¿Por qué hash(key) % N es mala idea para rebalancear?', a: 'Porque al cambiar N casi todas las claves cambian de nodo y habría que mover casi todos los datos. Con muchas particiones fijas o consistent hashing solo se mueve una fracción.' },
    { q: 'Tienes que consultar «todos los eventos del usuario 42 de la última hora». ¿Qué clave y qué tipo de partición usas?', a: 'Clave compuesta (user_id, timestamp) y partición por user_id (hash o rango): todos los eventos de ese usuario caen juntos y quedan ordenados por tiempo dentro de la partición.' },
    { q: '¿Qué es un hot spot y cómo se mitiga?', a: 'Una partición que recibe mucho más tráfico que las demás por una clave muy popular (un famoso, un sensor). Se mitiga añadiendo un sufijo aleatorio a esa clave para repartir sus escrituras, o sacando ese flujo a su propia partición.' },
    { q: '¿Qué papel juega ZooKeeper (o etcd/KRaft) en un sistema particionado?', a: 'Mantener el mapa de quién es responsable de qué partición y quién está vivo, para que los clientes sepan a qué nodo enviar cada petición: es el servicio de coordinación.' }
  ],
  diagram: { title: 'Reasignar con 3 y con 4 nodos', prompt: 'Añade un cuarto nodo en cada estrategia y mira qué particiones migran de máquina.' }
},
{
  id: 'ch8', num: 8, part: 2,
  title: 'The Trouble with Distributed Systems',
  titleEs: 'Los problemas de los sistemas distribuidos',
  gist: 'Red, relojes y pausas: nada de lo que crees fiable lo es.',
  effort: 3, sessions: 3, prereq: [1],
  tldr: 'El capítulo incómodo: en un sistema distribuido nada de lo que crees fiable lo es. La red retrasa y pierde, los relojes se desvían, los procesos se pausan sin avisar y no hay forma de distinguir «muerto» de «lento». A partir de aquí, toda garantía se construye con suposiciones explícitas.',
  problem: 'Llamar a otra máquina no es como llamar a una función: la respuesta puede perderse, llegar tarde, duplicarse, y tu reloj no es el del otro. Un sistema correcto (o al menos útil) tiene que seguir funcionando bajo esas condiciones; este capítulo es el catálogo de lo que puede salir mal.',
  concepts: [
    { term: 'Fallos parciales', short: 'Lo peor de los dos mundos.', body: 'Un supercomputador es determinista: o funciona todo o falla todo. En una red, una parte falla y el resto sigue, y tú ni siquiera sabes si tu operación ocurrió. Todo el diseño se trata de manejar esa incertidumbre: reintentos, timeouts, idempotencia, quórums.' },
    { term: 'Redes no fiables', short: 'Un timeout no prueba que el nodo murió.', body: 'Sin acknowledgment, un paquete puede perderse, llegar tarde, duplicarse o reordenarse. La red es asíncrona y la congestión produce retrasos sin cota. Un timeout solo dice «no respondió a tiempo»: puede ser un nodo caído, uno vivo pero atascado, o la red. El capítulo enumera todo lo que hay en el camino (colas, NICs, NAT, retransmisiones).' },
    { term: 'Relojes no fiables', short: 'Dos relojes, ninguno es «el tiempo».', body: '<b>Time-of-day</b> (sincronizado por NTP): puede saltar hacia atrás y desviarse por milisegundos. <b>Monotónico</b>: solo avanza, pero puede medir mal el intervalo si hay migración de VM o ajustes del hipervisor. Nunca uses el reloj de pared para medir duración ni para ordenar eventos entre máquinas; un «last write wins» con relojes desfasados puede borrar la escritura correcta.' },
    { term: 'Pausas de proceso', short: 'Vivo pero sin responder.', body: 'Una recolección de basura «stop-the-world», el swap, una migración en vivo de la VM, la retransmisión de TCP: un proceso puede quedarse quieto segundos y despertar sin saber que el mundo cambió. Si además lo declararon muerto y eligieron otro líder, el viejo puede seguir escribiendo: hace falta un <b>fencing token</b>.' },
    { term: 'Conocimiento y verdad', short: 'No hay verdad sin mayoría (ni con ella).', body: 'El conocimiento es local: no puedes ver desde fuera si un nodo está vivo sin suposiciones. Los sistemas usan el <b>quórum</b> y los votos para arbitrar, no los relojes. El <b>fencing token</b> es un número de generación que el recurso almacenado valida: cuando llega una escritura con un token más viejo, la rechaza. Así se protege de un líder zombi.' },
    { term: 'Fallos bizantinos', short: 'Nodos que mienten.', body: 'Un nodo puede enviar mensajes inconsistentes, corruptos o maliciosos. Casi todos los sistemas asumen fallos de caída u omisión (crash-stop, mensajes que no llegan), no bizantinos. Si el modelo es bizantino hacen falta más de 2/3 de nodos honestos y protocolos específicos; la decisión de qué suposiciones aplican es parte del diseño.' }
  ],
  dense: [
    { where: 'Relojes y NTP (secciones de skew, drift, mips)', how: 'El detalle de ingeniería es pesado. Quédate con la consecuencia: el reloj no sirve para ordenar hechos entre nodos ni para medir duraciones críticas.' },
    { where: 'Fencing tokens y el «líder zombi»', how: 'Es el ejemplo que le da sentido a todo el capítulo. Léelo dos veces y dibuja la escena: viejo líder vivo pero creyéndose líder + recurso compartido.' },
    { where: 'La parte de «no puedes confiar en un timeout»', how: 'Choca con cómo escribimos todo el código. No hay que dejar de usar timeouts; hay que saber qué no garantizan.' }
  ],
  matters: 'El capítulo con más «por qué me duele la vida» para un SRE: explica por qué los health checks mienten, por qué un timeout no significa que murió, por qué los relojes de dos nodos no ordenan logs sin cuidado y por qué una split brain se arregla con tokens y no con intuición. Es prerrequisito del cap. 9.',
  quiz: [
    { q: 'Un nodo no responde en 5 segundos. ¿Qué puedes concluir?', a: 'Que no respondió en 5 segundos. Puede estar muerto, en una pausa de GC, la red congestionada o el ACK perdido. Nada más.' },
    { q: '¿Por qué no debes usar el reloj de pared para decidir quién escribió más recientemente?', a: 'Porque los relojes se desfían entre máquinas y pueden retroceder con correcciones de NTP: «la última escritura» con el reloj del peor ir puede pisar la que sí era la última.' },
    { q: '¿Qué problema resuelve un fencing token?', a: 'Evita que un líder zombi (declarado muerto pero que vuelve a creerse líder) siga escribiendo: el recurso rechaza operaciones cuyo token sea más viejo que el último que vio.' },
    { q: '¿Por qué un sistema con fallos type-crash es más fácil de razonar que uno bizantino?', a: 'Porque un nodo caído simplemente calla; uno bizantino puede mentir de forma arbitraria. Los protocolos bizantinos requieren más de 2/3 de nodos honestos y mucho más costo.' }
  ],
  diagram: { title: 'Cuatro fallos, una misma observación', prompt: 'Compara cuatro fallos distintos que producen el mismo timeout y recorre cómo un fencing token frena a un líder zombi.' }
},
{
  id: 'ch7', num: 7, part: 2,
  title: 'Transactions',
  titleEs: 'Transacciones',
  gist: 'Aislamiento: qué anomalías permite cada nivel y cómo se evita.',
  effort: 3, sessions: 3, prereq: [5],
  tldr: 'La idea de «todo o nada» y «como si los demás no existieran» no es magia: cada nivel de aislamiento tiene anomalías concretas que permite. El capítulo desmonta ACID, muestra lost updates, write skew y phantoms, y explica la serialización real (2PL, SSI y ejecución en serie).',
  problem: 'Dos transacciones concurrentes que leen y escriben los mismos datos pueden dejar el sistema en un estado que no es el de ninguna de las dos: dos personas comprando el último asiento, dos médicos de guardia renunciando a la vez, una transferencia que se pierde. Las transacciones prometen que eso no pase; hay que ver con letra pequeña.',
  concepts: [
    { term: 'ACID', short: 'Atomicidad, consistencia, aislamiento, durabilidad.', body: '<b>Atomicidad</b>: si la transacción muere a la mitad, no deja nada a medias (no es lo mismo que atomicidad en concurrencia). <b>Consistencia</b>: el estado respeta las reglas de negocio; esto es propiedad de tu aplicación, no de la base (la «C» es de relleno). <b>Aislamiento</b>: las concurrentes no ven estados intermedios. <b>Durabilidad</b>: una vez confirmada, sobrevive a caídas (WAL/fsync, replicación).' },
    { term: 'Read committed', short: 'El nivel más débil y el más común.', body: 'No ves datos sin confirmar (sin dirty reads) ni escribes sobre datos sin confirmar (sin dirty writes). Cómo se logra: dos locks breves por objeto (uno al escribir, otro al leer) o MVCC. Lo que <b>no</b> evita: dos SELECT iguales pueden dar valores distintos (non-repeatable read) y dos leer-modificar-escribir pueden pisarse (lost update).' },
    { term: 'Snapshot isolation', short: 'Cada transacción ve una foto fija.', body: 'Implementada con <b>MVCC</b>: cada transacción lee la versión confirmada más reciente al empezar; los escritores crean versiones nuevas. Evita non-repeatable reads y phantoms «de la foto». No evita todos los lost updates (el motor leer-modificar-escribir clásico) ni write skew. En Postgres y MySQL InnoDB se llama repeatable read; en Oracle, serializable a veces es esto. Los nombres engañan: mira la anomalía, no el nombre.' },
    { term: 'Lost update', short: 'Dos leer-modificar-escribir sobre lo mismo.', body: 'El contador: T1 lee 10, T2 lee 10, T1 escribe 11, T2 escribe 11: un incremento se perdió. Soluciones: un <code>UPDATE ... SET c = c + 1</code> atómico, <code>SELECT ... FOR UPDATE</code>, compare-and-set, o un motor que detecte el conflicto (Postgres aborta la segunda en snapshot isolation; MySQL la deja pasar en algunos casos).' },
    { term: 'Write skew y phantoms', short: 'Cada uno cumple la regla; juntos la rompen.', body: 'Dos médicos de guardia: cada uno consulta «¿hay al menos otro de guardia?», ve que sí, y renuncia. Ninguna escritura choca (cada uno toca su fila) → snapshot no lo detecta. <b>Phantom</b>: la regla depende de filas que otra transacción agrega o quita (<code>SELECT ... WHERE room = 1</code>). Se arregla con serializable o materializando el conflicto en una fila común (una fila por turno/sala que ambos actualizan).' },
    { term: 'Serializabilidad', short: 'El resultado, como si uno fuera detrás del otro.', body: 'Tres implementaciones: <b>ejecución en serie</b> real (un solo hilo; transacciones cortas y en memoria), <b>2PL</b> (bloqueos compartidos/exclusivos que se sueltan al commit; hay deadlocks y se atienden abortando) y <b>SSI</b> (serializable snapshot isolation: optimista, deja correr y aborta transacciones cuyo grafo de dependencias forme un ciclo peligroso).' }
  ],
  dense: [
    { where: 'Los ejemplos de los médicos y de las salas', how: 'Dedícales tiempo: si esos dos se entienden, el resto es más fácil. Pregunta en cada uno: ¿qué leyó cada transacción y qué escribió?' },
    { where: '2PL, predicate locks y SSI', how: 'En primera pasada, quédate con la garantía: bloqueo pesimista vs. detección optimista. Los detalles de implementación no hacen falta para el cap. 9.' },
    { where: 'Los nombres de los niveles (repeatable read, serializable)', how: 'No memorices nombres: cada motor les da un significado distinto. Memoriza la anomalía («lost update», «write skew») y aprende a preguntar cuál es el nivel real de tu base.' }
  ],
  matters: 'Si escribes código con concurrencia (y en backend, siempre), esto es la diferencia entre un bug raro y una garantía. Saldos, reservas, inventario, contadores: cualquier cosa con <code>SET x = x + 1</code> o «primero consulto y luego inserto» vive o muere en este capítulo.',
  quiz: [
    { q: '¿Por qué read committed no evita el lost update?', a: 'Porque dos transacciones pueden leer el mismo valor antes de que la otra confirme y luego escribir las dos; la segunda pisa a la primera. Hace falta un UPDATE atómico, un bloqueo o detección (snapshot isolation en más de un motor).' },
    { q: 'Dos médicos de guardia: cada uno ve al otro en la consulta y renuncia. ¿Por qué snapshot isolation lo permite?', a: 'Porque no escriben la misma fila: leen un conjunto, escriben otro. No hay conflicto de escritura que detectar. Es write skew; lo para serializable o una fila común que ambos actualicen.' },
    { q: '¿Cuál es la diferencia entre 2PL y SSI?', a: '2PL es pesimista: adquiere bloqueos y hace esperar antes de que la transacción avance. SSI es optimista: deja correr y aborta cuando encuentra un patrón de dependencias peligroso. Los dos dan serializabilidad.' },
    { q: 'La «C» de ACID, ¿la garantiza la base de datos?', a: 'No: la consistencia (que una transferencia no haga desaparecer dinero) es responsabilidad de la aplicación. La base pone atomicidad, aislamiento y durabilidad.' }
  ],
  diagram: { title: 'Anomalías y niveles de aislamiento', prompt: 'Elige una anomalía y compara paso a paso cómo responden Read committed, Snapshot y Serializable.' }
}
);
