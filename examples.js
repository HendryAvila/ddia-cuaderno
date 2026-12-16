// DDIA · ejemplos reales del libro para las tarjetas visuales (1.ª ed., O'Reilly 2017)
// Cada entrada: id (clave de la figura en figures-*.js), t (título), p (páginas), b (texto breve).
window.DDIA = window.DDIA || {};
DDIA.examples = {
  1: [
    { id: 'ch1-twitter', t: 'Twitter 2012: dos formas de armar la timeline', p: '11–13',
      b: 'Publicar costaba 4,6k req/s de media y leer timelines 300k req/s. Con <em>fan-out on write</em>, publicar escribe en la timeline precalculada de cada seguidor; con <em>fan-out on read</em>, leer junta los tweets de a quienes sigues. Terminaron con un híbrido: precalcular a los usuarios normales y resolver a los famosos al leer.' },
    { id: 'ch1-p999', t: 'Por qué Amazon mide el p99.9', p: '15',
      b: 'Amazon describe los requisitos de sus servicios internos con el percentil 99,9, aunque solo afecte a 1 de cada 1.000 peticiones: es la experiencia de quien más llama. El promedio esconde justo a ese usuario.' },
    { id: 'ch1-fault', t: 'Fault no es failure', p: '6–9',
      b: 'Un <em>fault</em> es un componente portándose mal (un disco, una VM que desaparece, un error humano); un <em>failure</em> es el sistema entero dejando de dar servicio. La redundancia absorbe el fault antes de que se convierta en failure.' },
    { id: 'ch1-scale', t: 'Escalar hacia arriba o hacia afuera', p: '17–18',
      b: 'Vertical: una máquina más grande, simple y cara. Horizontal: repartir en varias, elástico… y el precio es replicación, partición, transacciones distribuidas y consenso: toda la Parte II.' }
  ],
  2: [
    { id: 'ch2-linkedin', t: 'Un currículum de LinkedIn: 4 tablas o 1 documento', p: '30–32',
      b: 'El perfil con puestos y estudios se parte en tablas (<code>users</code>, <code>positions</code>, <code>education</code>…) que hay que unir, o vive en un solo árbol que se lee de una vez. El documento gana en localidad; las tablas, cuando la relación es de muchos a muchos.' },
    { id: 'ch2-history', t: 'IMS y CODASYL: NoSQL es una repetición', p: '36–38',
      b: 'El modelo jerárquico de IMS (1968, el del inventario del programa Apolo) era un árbol, como un documento JSON. El de red de CODASYL añadía punteros, como un grafo. El relacional ganó para no tener que aprender cada jerarquía.' },
    { id: 'ch2-css', t: 'Declarativo vs. imperativo: pintar filas alternas', p: '44–45',
      b: 'Alternar el color de las filas es un selector CSS en una línea o un bucle en JavaScript. Al declarativo el motor lo puede optimizar; al imperativo le dictas los pasos. Es el mismo argumento de SQL y de MapReduce.' },
    { id: 'ch2-graph', t: 'Propiedades sobre conexiones: el modelo de grafo', p: '49–55',
      b: 'Cuando la pregunta es «qué está conectado con qué», la profundidad varía y una cadena de joins se vuelve incómoda. Con nodos y aristas, Cypher escribe <code>(persona)-[:BORN_IN]-&gt;(lugar)</code>; SPARQL y Datalog son las otras puertas.' }
  ],
  3: [
    { id: 'ch3-bitcask', t: 'Bitcask: un hash en RAM y un log en disco', p: '72–73',
      b: 'Cada escritura se añade al final del log y en memoria vive un mapa clave → posición en bytes. Leer es un salto al offset. Funciona mientras todas las claves caben en RAM, y recuperarse es releer el log.' },
    { id: 'ch3-engines', t: 'Tres familias de motores, tres formas de escribir', p: '76–83',
      b: 'LSM (log + memtable + SSTables que se compactan): LevelDB, RocksDB, Cassandra, HBase. B-tree (páginas de ~4 KB con WAL y split): Postgres, MySQL, SQLite. Hash log: Bitcask, en Riak.' },
    { id: 'ch3-star', t: 'El almacén en estrella de un supermercado', p: '93–95',
      b: 'En analítica el esquema típico es una tabla de hechos (<code>fact_sales</code>, una fila por compra) rodeada de dimensiones: <code>dim_date</code>, <code>dim_product</code>, <code>dim_store</code>, <code>dim_promotion</code>, <code>dim_customer</code>. Filtras por dimensiones y sumas la tabla de hechos.' },
    { id: 'ch3-column', t: 'Leer 2 columnas en vez de 100', p: '95–101',
      b: 'Un análisis de <code>year</code> y <code>SUM(quantity)</code> no necesita el resto de las columnas: guardadas aparte, se leen solo esas y se comprimen mejor porque los valores parecidos quedan juntos. Parquet lo hace en archivos; un almacén columnar, en tablas.' }
  ],
  4: [
    { id: 'ch4-tags', t: 'Protobuf: al cable viaja el tag, no el nombre', p: '117–122',
      b: 'Cada campo tiene un número de tag: el dato codificado dice «campo 1, tipo 2» y prescinde del nombre. Renombrar <code>userName</code> no cambia nada; reutilizar un tag o marcar <code>required</code> sí puede romper a un lector viejo.' },
    { id: 'ch4-avro', t: 'Avro: dos esquemas, el del escritor y el del lector', p: '122–127',
      b: 'El archivo guarda el esquema con el que fue escrito; al leerlo, tu esquema de lector se reconcilia con él. Un campo nuevo con valor por defecto permite que el lector nuevo lea datos antiguos.' },
    { id: 'ch4-deploy', t: 'Rolling upgrade: dos versiones en la misma base', p: '128–131',
      b: 'Durante un despliegue, filas escritas por el código viejo las lee el nuevo, y al revés. Por eso hay dos compatibilidades: hacia atrás (nuevo lee viejo) y hacia adelante (viejo lee nuevo). El esquema se cambia con más cuidado que el código.' },
    { id: 'ch4-flows', t: 'Tres caminos: base, RPC y cola', p: '129–139',
      b: 'El formato importa cuando cruza procesos: REST o gRPC entre servicios, mensajes por un broker entre productor y consumidor, o datos guardados para leerse años después. En los tres casos, quien escribe y quien lee pueden ser versiones distintas.' }
  ],
  5: [
    { id: 'ch5-ownwrites', t: 'Leer tu propia escritura desde una réplica atrasada', p: '161–164',
      b: 'Escribes un comentario en el líder; la página se renderiza leyendo de una réplica que aún no recibió el cambio y tu comentario no aparece. Se arregla leyendo del líder ese dato reciente o esperando a que la réplica alcance el LSN.' },
    { id: 'ch5-quorum', t: 'Dynamo: W + R > N', p: '177–184',
      b: 'Sin líder: cada escritura va a W réplicas y cada lectura consulta R. Si W + R &gt; N, los conjuntos se solapan y al menos un nodo tiene lo último. Si un nodo está caído se escribe «de más» en otro (sloppy quorum) y luego se le reenvía (hinted handoff).' },
    { id: 'ch5-cart', t: 'El carrito de dos clientes: escrituras concurrentes', p: '184–190',
      b: 'Dos clientes añaden artículos al mismo carrito a la vez; sin orden total, el nodo guarda dos versiones «hermanas» (siblings). Last write wins tira una; para conservar ambas hay que fusionar o seguir las dependencias de causalidad (version vectors).' },
    { id: 'ch5-multileader', t: 'Multi-líder: dos datacenters escribiendo a la vez', p: '168–175',
      b: 'Cada datacenter acepta escrituras y luego replica al otro; es lo mismo que una app offline que sincroniza al volver. El precio son conflictos: un calendario editado en ambos lados deja dos versiones y una regla para decidir o fusionar.' }
  ],
  6: [
    { id: 'ch6-range', t: 'Rango: el último sensor se come la partición', p: '202–203',
      b: 'Si particionas por tiempo, todas las escrituras del momento caen en la última partición: las viejas quedan quietas y la nueva se calienta. El orden por rango sirve para consultas de rango, pero reparte mal lo que va llegando.' },
    { id: 'ch6-celebrity', t: 'El efecto celebridad: ni el hash te salva', p: '205–206',
      b: 'Un usuario con millones de seguidores genera un pico de escrituras sobre la misma clave, y el hash la manda a una sola partición. Se mitiga añadiendo un sufijo aleatorio de dos dígitos a la clave caliente y repartiendo entre varias particiones.' },
    { id: 'ch6-secondary', t: 'Índice secundario: local por documento o global por término', p: '206–209',
      b: 'En un índice local cada partición indexa sus documentos: escribir toca una partición, pero leer por un campo que no es la clave pregunta a todas. En uno global el índice se parte por término: leer toca una, pero escribir se reparte a muchas y hacerlo consistente es caro.' },
    { id: 'ch6-routing', t: '¿A qué nodo le toca esta clave?', p: '214–216',
      b: 'Se resuelve con un nodo que reenvía, con una capa de enrutado o con un cliente que conoce el mapa. Quien guarda ese mapa (ZooKeeper, etcd) es además quien sabe qué nodos están vivos.' }
  ],
  7: [
    { id: 'ch7-acid', t: 'ACID: quién garantiza cada letra', p: '223–228',
      b: 'Atomicidad, aislamiento y durabilidad los pone la base (transacción, locks o MVCC, WAL). La consistencia —que una transferencia no deje dinero en el aire— la garantiza tu aplicación: la base no conoce tus reglas de negocio.' },
    { id: 'ch7-counter', t: 'El contador: dos incrementos que terminan en uno', p: '242–245',
      b: 'T1 lee 10, T2 lee 10 y ambos escriben 11: se perdió un incremento. Se evita con un <code>UPDATE … SET c = c + 1</code> atómico, con <code>SELECT … FOR UPDATE</code> o compare-and-set; o con un motor que aborte a uno de los dos.' },
    { id: 'ch7-doctors', t: 'Los médicos de guardia: write skew', p: '246–250',
      b: 'Ana y Beto consultan «¿hay al menos otro de guardia?», cada uno ve que sí y renuncia. Ninguno escribió la fila del otro, así que no hubo conflicto visible; queda 0 de guardia. Se evita serializando, con SSI, o materializando el conflicto en una fila común.' },
    { id: 'ch7-ssi', t: 'SSI: dibujar las dependencias y abortar el ciclo', p: '261–265',
      b: 'SSI deja correr las transacciones sobre su snapshot y anota quién leyó qué y quién escribió qué. Si aparece un ciclo de dependencias peligroso, aborta una para reintentar: serializabilidad optimista.' }
  ],
  8: [
    { id: 'ch8-clocks', t: 'Dos relojes, ninguna hora verdadera', p: '287–291',
      b: 'Cada máquina tiene su reloj y NTP lo ajusta con desfase; el de pared puede incluso saltar hacia atrás. Para medir duraciones se usa el monotónico; para ordenar hechos entre máquinas, ninguno sirve.' },
    { id: 'ch8-lww', t: 'Last write wins con relojes torcidos', p: '291–294',
      b: 'A va 5 s adelantado: su escritura de las 10:00:03 (real 09:59:58) gana a la de B, que fue posterior de verdad. Last write wins con relojes de pared borra datos sin avisar.' },
    { id: 'ch8-pauses', t: 'El proceso que se congela sin saberlo', p: '295–300',
      b: 'Una pausa de GC, el swap o una migración de VM pueden congelar un proceso segundos o minutos. Vuelve creyendo que sigue siendo líder, pero su lease expiró mientras tanto: por eso hacen falta fencing tokens.' },
    { id: 'ch8-byzantine', t: 'Byzantine: cuando los nodos mienten', p: '304–306',
      b: 'Un nodo puede caerse (fallo de parada) o enviar mensajes falsos y contradictorios (bizantino). Con f traidores hacen falta más de 2/3 de nodos honestos, es decir n ≥ 3f + 1. Los sistemas normales asumen solo fallos de parada u omisión.' }
  ],
  9: [
    { id: 'ch9-football', t: 'El sitio de fútbol: dos aficionados, dos respuestas', p: '324–325',
      b: 'Alice ve el marcador final; Bob recarga y su petición cae en una réplica atrasada que le muestra el partido «en juego». Un sistema linearizable no puede dar esas dos respuestas: parece una sola copia que respeta el orden real.' },
    { id: 'ch9-cap', t: 'CAP: la red se corta entre datacenters', p: '335–338',
      b: 'Con el enlace caído, el datacenter con el líder sigue; el de seguidores no puede aceptar escrituras (CP) o las acepta y sirve datos que después chocan (AP). La partición no se elige: pasa, y cada sistema decide qué hace mientras dura.' },
    { id: 'ch9-2pc', t: '2PC: el participante que quedó en duda', p: '354–360',
      b: 'El coordinador pregunta «¿puedes confirmar?»; todos apartan locks y votan sí. Si el coordinador muere antes de mandar el commit, los participantes quedan in-doubt con los locks retenidos hasta que alguien sepa qué decidió.' },
    { id: 'ch9-consensus', t: 'Consenso: un valor, un término, un quórum', p: '364–370',
      b: 'Paxos, Raft, Zab y Viewstamped Replication cambian detalles, no la idea: cada intento lleva un término, los nodos votan y la mayoría decide. ZooKeeper y etcd empaquetan eso en elección de líder, locks y configuración.' }
  ],
  10: [
    { id: 'ch10-unix', t: 'Las 5 páginas más vistas, en una tubería de Unix', p: '391–394',
      b: 'Un log de nginx se analiza encadenando procesos: <code>cat access.log | awk \'{print $7}\' | sort | uniq -c | sort -r -n | head -n 5</code>. Cada uno hace una cosa, no modifica la entrada y escribe a stdout: por eso se puede leer en paralelo.' },
    { id: 'ch10-join', t: 'Join por reduce: actividad + perfiles de usuario', p: '403–408',
      b: 'Dos entradas (log de actividad y base de perfiles) se parten por <code>user_id</code>; el shuffle manda cada clave al mismo reducer y allí se juntan. El costo está en mover los datos por la red.' },
    { id: 'ch10-straggler', t: 'El straggler y la ejecución especulativa', p: '419–421',
      b: 'Siempre hay tareas que tardan mucho más por disco lento o carga. El job no termina hasta la última: se relanza una copia de la tarea lenta en otra máquina y vale la primera que acabe. Duplicar es seguro porque la entrada es inmutable.' },
    { id: 'ch10-pregel', t: 'Pregel/BSP: PageRank por rondas', p: '424–426',
      b: 'Los algoritmos de grafos iteran: cada nodo manda mensajes a sus vecinos en una ronda y espera a todos antes de la siguiente (BSP). Se repite hasta converger; es el modelo de Pregel, Giraph y Spark GraphX.' }
  ],
  11: [
    { id: 'ch11-offsets', t: 'Topic, particiones y offsets', p: '446–451',
      b: 'Un topic se parte en particiones que son logs append-only; cada mensaje recibe un offset creciente. Un grupo de consumidores reparte las particiones y cada consumidor guarda su offset para reanudar. El orden existe dentro de cada partición, no entre ellas.' },
    { id: 'ch11-cdc', t: 'CDC: la base de datos escribe su diario', p: '454–456',
      b: 'El log de la base (WAL en PostgreSQL, binlog en MySQL) se lee para emitir un evento por cada cambio, sin tocar la aplicación. Debezium o Maxwell lo hacen; el cambio se propaga a un índice, una caché o un warehouse.' },
    { id: 'ch11-eventsourcing', t: 'Event sourcing: el log de eventos es el estado', p: '457–459',
      b: 'En vez de guardar solo el estado actual, la aplicación escribe los hechos («pedido creado», «pagado»). El estado se obtiene aplicándolos en orden y reconstruir es reproducir el log: los eventos son inmutables.' },
    { id: 'ch11-joins', t: 'Tres joins de streams', p: '472–476',
      b: 'Stream–stream: unir clics con búsquedas previas dentro de una ventana (para el CTR). Stream–table: enriquecer cada clic con el perfil vigente. Table–table: unir dos tablas cambiantes, o sea una vista materializada.' }
  ],
  12: [
    { id: 'ch12-unbundle', t: 'Desagregar la base: un log y varios derivados', p: '499–503',
      b: 'Una base es log + índice + vista + ejecución de consultas. Esas piezas pueden vivir como servicios separados conectados por un log de eventos: índice de búsqueda, caché, warehouse y motor de consulta se derivan de la misma fuente.' },
    { id: 'ch12-e2e', t: 'Extremo a extremo: ¿quién verifica?', p: '516–521',
      b: 'Un checksum de TCP no detecta un disco que corrompe datos al leer; una capa intermedia no puede prometer lo que el extremo no comprueba. La corrección se diseña al final: un id de petición descarta duplicados, la integridad se verifica al escribir y al leer.' },
    { id: 'ch12-feedback', t: 'El ciclo del puntaje de crédito', p: '533–536',
      b: 'Un modelo que decide sobre personas cambia el mundo y se retroalimenta: sin empleo por un mal puntaje, sin ingresos, peor puntaje. No es solo precisión estadística; es un bucle donde la decisión fabrica los datos del mañana.' },
    { id: 'ch12-privacy', t: 'Privacidad: los datos son sobre personas', p: '536–543',
      b: 'El libro pide no tratar la privacidad como un detalle: qué se recolecta, con qué fin y con qué consentimiento. Un sistema auditable registra qué se guarda, para qué y quién lo accedió; minimizar y limitar la finalidad es diseño, no burocracia.' }
  ]
};
