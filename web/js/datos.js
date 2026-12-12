/* ==========================================================================
   DATOS DEL EQUIPO
   Es el único archivo que hay que tocar para actualizar la web: fixture,
   plantel, novedades, fotos, horarios y contacto. El diseño se adapta solo.

   Reglas para no romper nada:
   - Los textos van entre comillas simples: 'así'. Si un texto lleva un
     apóstrofo, escribilo así: 'Newell\'s'.
   - Cada elemento de una lista termina con coma.
   - Las fechas van como 'AAAA-MM-DD' (año-mes-día) y las horas como 'HH:MM'.
   - Si algo queda mal escrito, la web muestra el resto igual y avisa en la
     consola del navegador qué línea revisar.

   TODO LO QUE HAY ACÁ ES DE EJEMPLO: nombres, rivales, resultados y noticias
   son inventados. Reemplazalos por los reales y poné ejemplo: false.
   ========================================================================== */
window.DATOS = {
  /* Mientras sea true, arriba de todo se ve el aviso "Los datos son de ejemplo" y los
     álbumes sin fotos muestran ilustraciones. Con los datos reales cargados, poné false. */
  ejemplo: true,

  /* Año de la temporada: con él se calcula en qué categoría entra cada año de nacimiento.
     Vacío: el año en curso. Para mostrar ya la temporada que viene, poné por ejemplo '2027'. */
  temporada: '',

  equipo: {
    nombre: 'Universitario VM Handball',          // nombre completo: logo de arriba (la primera palabra grande), pie, mensaje del formulario
    corto: 'Universitario VM',                    // en los partidos: Universitario VM vs ...
    sigla: 'UNVM',                                // la universidad: "Somos la UNVM en la cancha", "¿Estudiás en la UNVM?"
    universidad: 'Universidad Nacional de Villa María',
    ciudad: 'Villa María',
    logo: 'img/escudo.png',                       // escudo (con su placa blanca, para el fondo oscuro)
    foto: '',                                     // foto del plantel completo (opcional), por ejemplo 'fotos/plantel.jpg'
  },

  /* Redes y contacto. Lo que quede vacío no se muestra. */
  contacto: {
    instagram: 'https://www.instagram.com/universitariovmhandball',
    facebook: 'https://www.facebook.com/universitariovmhandball/',
    whatsapp: '+54 9 353 481-7360',   // con código de país (54), el 9 de celular y el código de área, sin el 15
    email: '',
  },

  /* Formulario "Sumate": si hay WhatsApp, al enviarlo se abre un mensaje armado
     para ese número; si no hay WhatsApp pero hay email, se abre un correo.
     Sin ninguno de los dos, el formulario es de prueba y no envía nada. */

  entrenamientos: {
    lugar: 'Gimnasio del Campus',
    femenino: 'lunes, miércoles y viernes · 19 h',
    masculino: 'martes, jueves y viernes · 20:30 h',
    porSemana: 3,   // el número grande de "prácticas por semana"
  },

  /* Plantel de primera. Posiciones: AR arquera/o · CE central · LI lateral izquierda/o
     LD lateral derecha/o · EI extremo izquierda/o · ED extremo derecha/o · PI pivote.
     carrera es opcional. El orden de la lista es el orden en la web. */
  plantel: {
    femenino: [
      { numero: 1, nombre: 'Martina', apellido: 'Gómez', posicion: 'AR', carrera: 'Contador Público' },
      { numero: 12, nombre: 'Rocío', apellido: 'Álvarez', posicion: 'AR', carrera: 'Comunicación' },
      { numero: 7, nombre: 'Lucía', apellido: 'Fernández', posicion: 'CE', carrera: 'Sistemas' },
      { numero: 10, nombre: 'Abril', apellido: 'Benítez', posicion: 'CE', carrera: 'Abogacía' },
      { numero: 9, nombre: 'Sofía', apellido: 'Rodríguez', posicion: 'LI', carrera: 'Diseño' },
      { numero: 5, nombre: 'Candela', apellido: 'Acosta', posicion: 'LI', carrera: 'Turismo' },
      { numero: 11, nombre: 'Valentina', apellido: 'López', posicion: 'LD', carrera: 'Educación Física' },
      { numero: 14, nombre: 'Delfina', apellido: 'Ruiz', posicion: 'LD', carrera: 'Enfermería' },
      { numero: 4, nombre: 'Camila', apellido: 'Martínez', posicion: 'EI', carrera: 'Administración' },
      { numero: 17, nombre: 'Milagros', apellido: 'Díaz', posicion: 'EI', carrera: 'Agronomía' },
      { numero: 6, nombre: 'Julieta', apellido: 'Pérez', posicion: 'ED', carrera: 'Economía' },
      { numero: 21, nombre: 'Florencia', apellido: 'Romero', posicion: 'ED', carrera: 'Letras' },
      { numero: 8, nombre: 'Agustina', apellido: 'Sánchez', posicion: 'PI', carrera: 'Veterinaria' },
      { numero: 19, nombre: 'Micaela', apellido: 'Torres', posicion: 'PI', carrera: 'Psicopedagogía' },
    ],
    masculino: [
      { numero: 1, nombre: 'Tomás', apellido: 'Medina', posicion: 'AR', carrera: 'Agronomía' },
      { numero: 16, nombre: 'Bruno', apellido: 'Sosa', posicion: 'AR', carrera: 'Economía' },
      { numero: 10, nombre: 'Joaquín', apellido: 'Castro', posicion: 'CE', carrera: 'Letras' },
      { numero: 23, nombre: 'Mateo', apellido: 'Quiroga', posicion: 'CE', carrera: 'Veterinaria' },
      { numero: 9, nombre: 'Facundo', apellido: 'Herrera', posicion: 'LI', carrera: 'Psicopedagogía' },
      { numero: 13, nombre: 'Gonzalo', apellido: 'Peralta', posicion: 'LI', carrera: 'Contador Público' },
      { numero: 7, nombre: 'Nicolás', apellido: 'Suárez', posicion: 'LD', carrera: 'Comunicación' },
      { numero: 18, nombre: 'Bautista', apellido: 'Luna', posicion: 'LD', carrera: 'Sistemas' },
      { numero: 3, nombre: 'Lautaro', apellido: 'Giménez', posicion: 'EI', carrera: 'Abogacía' },
      { numero: 22, nombre: 'Lucas', apellido: 'Ferreyra', posicion: 'EI', carrera: 'Diseño' },
      { numero: 11, nombre: 'Matías', apellido: 'Molina', posicion: 'ED', carrera: 'Turismo' },
      { numero: 5, nombre: 'Santiago', apellido: 'Ortiz', posicion: 'ED', carrera: 'Educación Física' },
      { numero: 15, nombre: 'Franco', apellido: 'Ríos', posicion: 'PI', carrera: 'Enfermería' },
      { numero: 20, nombre: 'Ignacio', apellido: 'Vega', posicion: 'PI', carrera: 'Administración' },
    ],
  },

  cuerpoTecnico: {
    femenino: [
      { nombre: 'Laura Domínguez', rol: 'Entrenadora' },
      { nombre: 'Paula Rojas', rol: 'Preparación física' },
    ],
    masculino: [
      { nombre: 'Diego Cabrera', rol: 'Entrenador' },
      { nombre: 'Paula Rojas', rol: 'Preparación física' },
    ],
  },

  /* Categorías inferiores (las de primera son el plantel de arriba).
     edades: con ellas y la temporada se calculan los años de nacimiento de cada categoría
     (en 2026, '8 a 10 años' son los nacidos en 2016, 2017 y 2018).
     horario y descripcion (qué hacen) se ven en el buscador del inicio; si el horario queda
     vacío, dice "Te pasamos el día y la hora por WhatsApp".
     LOS HORARIOS DE ACÁ SON DE MUESTRA: cambialos por los reales.
     Cuando estén los planteles, se cargan igual que los de primera:
     { nombre: 'Cadetes', edades: '15 a 16 años', horario: '...', descripcion: '...', femenino: [ ... ], masculino: [ ... ] },
     El orden de la lista es el orden en la web. */
  categorias: [
    { nombre: 'Mini', edades: '8 a 10 años', horario: 'martes y jueves · 17 a 18 h',
      descripcion: 'Juegos con pelota, coordinación y las primeras reglas. Acá todo es juego.' },
    { nombre: 'Infantiles', edades: '11 a 12 años', horario: 'martes y jueves · 18 a 19:15 h',
      descripcion: 'Pase, recepción, lanzamiento y los primeros partidos.' },
    { nombre: 'Menores', edades: '13 a 14 años', horario: 'lunes y miércoles · 17 a 18:30 h',
      descripcion: 'Fundamentos de ataque y defensa, y los primeros torneos.' },
    { nombre: 'Cadetes', edades: '15 a 16 años', horario: 'martes y jueves · 19:15 a 20:30 h',
      descripcion: 'Sistemas de juego, lanzamiento y preparación física adaptada.' },
    { nombre: 'Juveniles', edades: '17 a 18 años', horario: 'lunes y miércoles · 20:30 a 22 h',
      descripcion: 'Competencia en serio y el paso a Primera.' },
  ],

  /* Preguntas de las familias (sección "Familias" del inicio). La primera sale abierta.
     Sin preguntas, la sección no se muestra. LAS RESPUESTAS DE ACÁ SON DE MUESTRA: revisalas. */
  preguntas: [
    { pregunta: '¿Hay que saber jugar?',
      respuesta: 'No. Se puede arrancar sin haber tocado nunca una pelota de handball: en la práctica se aprende jugando y cada un@ va a su ritmo.' },
    { pregunta: '¿Desde qué edad pueden venir?',
      respuesta: 'Desde los 8 años, en Mini. Arriba, con el año de nacimiento, ves en qué categoría entrena. Si es más chic@, escribinos igual y te contamos.' },
    { pregunta: '¿Hay lugar para chicas y chicos?',
      respuesta: 'Sí, el equipo tiene rama femenina y masculina. En el mensaje contanos cuál y te pasamos el horario.' },
    { pregunta: '¿Cuánto sale?',
      respuesta: 'La primera práctica es para conocernos. La cuota y lo que cuesta federarse te lo pasamos por WhatsApp cuando nos escribís.' },
    { pregunta: '¿Qué piden para jugar partidos oficiales?',
      respuesta: 'Para competir en FECOBAL hay que estar federad@, con el apto médico (EMMAC) y el seguro al día. Te explicamos el trámite cuando decidas seguir.' },
    { pregunta: '¿Hay viajes?',
      respuesta: 'Sí, a los partidos del torneo. Avisamos con tiempo por el grupo de la categoría, y el traslado y el arbitraje se reparten entre las familias.' },
  ],

  /* Partidos (por ahora inventados: una fecha cada domingo). rama: 'femenino' o 'masculino'.
     local: true si jugamos en casa · lugar: dónde se juega · fecha: número de fecha del torneo (opcional).
     resultado: 'nuestros-de ellos', por ejemplo '27-22'. Vacío si todavía no se jugó. */
  partidos: [
    // Primera rueda
    { dia: '2026-09-06', hora: '17:00', rama: 'femenino', rival: 'Alta Gracia', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 1, resultado: '20-22' },
    { dia: '2026-09-06', hora: '19:00', rama: 'masculino', rival: 'Alta Gracia', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 1, resultado: '23-19' },
    { dia: '2026-09-13', hora: '16:00', rama: 'femenino', rival: 'Río Tercero', local: false, lugar: 'Río Tercero', torneo: 'Liga Provincial', fecha: 2, resultado: '29-20' },
    { dia: '2026-09-13', hora: '18:00', rama: 'masculino', rival: 'Río Tercero', local: false, lugar: 'Río Tercero', torneo: 'Liga Provincial', fecha: 2, resultado: '34-25' },
    { dia: '2026-09-20', hora: '17:00', rama: 'femenino', rival: 'Bell Ville', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 3, resultado: '29-27' },
    { dia: '2026-09-20', hora: '19:00', rama: 'masculino', rival: 'Bell Ville', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 3, resultado: '24-25' },
    { dia: '2026-09-27', hora: '16:00', rama: 'femenino', rival: 'San Francisco', local: false, lugar: 'San Francisco', torneo: 'Liga Provincial', fecha: 4, resultado: '21-20' },
    { dia: '2026-09-27', hora: '18:00', rama: 'masculino', rival: 'San Francisco', local: false, lugar: 'San Francisco', torneo: 'Liga Provincial', fecha: 4, resultado: '31-21' },
    { dia: '2026-10-04', hora: '17:00', rama: 'femenino', rival: 'Río Cuarto', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 5, resultado: '23-19' },
    { dia: '2026-10-04', hora: '19:00', rama: 'masculino', rival: 'Río Cuarto', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 5, resultado: '32-28' },
    { dia: '2026-10-11', hora: '16:00', rama: 'femenino', rival: 'Jesús María', local: false, lugar: 'Jesús María', torneo: 'Liga Provincial', fecha: 6, resultado: '20-25' },
    { dia: '2026-10-11', hora: '18:00', rama: 'masculino', rival: 'Jesús María', local: false, lugar: 'Jesús María', torneo: 'Liga Provincial', fecha: 6, resultado: '32-24' },
    { dia: '2026-10-18', hora: '17:00', rama: 'femenino', rival: 'Villa Carlos Paz', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 7, resultado: '23-16' },
    { dia: '2026-10-18', hora: '19:00', rama: 'masculino', rival: 'Villa Carlos Paz', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 7, resultado: '26-31' },
    { dia: '2026-10-25', hora: '16:00', rama: 'femenino', rival: 'Marcos Juárez', local: false, lugar: 'Marcos Juárez', torneo: 'Liga Provincial', fecha: 8, resultado: '29-19' },
    { dia: '2026-10-25', hora: '18:00', rama: 'masculino', rival: 'Marcos Juárez', local: false, lugar: 'Marcos Juárez', torneo: 'Liga Provincial', fecha: 8, resultado: '28-27' },
    { dia: '2026-11-01', hora: '17:00', rama: 'femenino', rival: 'Oncativo', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 9, resultado: '22-17' },
    { dia: '2026-11-01', hora: '19:00', rama: 'masculino', rival: 'Oncativo', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 9, resultado: '33-33' },
    { dia: '2026-11-08', hora: '16:00', rama: 'femenino', rival: 'Oliva', local: false, lugar: 'Oliva', torneo: 'Liga Provincial', fecha: 10, resultado: '24-18' },
    { dia: '2026-11-08', hora: '18:00', rama: 'masculino', rival: 'Oliva', local: false, lugar: 'Oliva', torneo: 'Liga Provincial', fecha: 10, resultado: '28-26' },
    { dia: '2026-11-15', hora: '17:00', rama: 'femenino', rival: 'Hernando', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 11, resultado: '25-17' },
    { dia: '2026-11-15', hora: '19:00', rama: 'masculino', rival: 'Hernando', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 11, resultado: '34-26' },
    { dia: '2026-11-22', hora: '16:00', rama: 'femenino', rival: 'Arroyito', local: false, lugar: 'Arroyito', torneo: 'Liga Provincial', fecha: 12, resultado: '24-26' },
    { dia: '2026-11-22', hora: '18:00', rama: 'masculino', rival: 'Arroyito', local: false, lugar: 'Arroyito', torneo: 'Liga Provincial', fecha: 12, resultado: '34-24' },
    { dia: '2026-11-29', hora: '17:00', rama: 'femenino', rival: 'Cosquín', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 13, resultado: '28-16' },
    { dia: '2026-11-29', hora: '19:00', rama: 'masculino', rival: 'Cosquín', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 13, resultado: '34-32' },
    { dia: '2026-12-06', hora: '16:00', rama: 'femenino', rival: 'Laboulaye', local: false, lugar: 'Laboulaye', torneo: 'Liga Provincial', fecha: 14, resultado: '22-27' },
    { dia: '2026-12-06', hora: '18:00', rama: 'masculino', rival: 'Laboulaye', local: false, lugar: 'Laboulaye', torneo: 'Liga Provincial', fecha: 14, resultado: '22-24' },
    { dia: '2026-12-13', hora: '17:00', rama: 'femenino', rival: 'Villa Dolores', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 15, resultado: '' },
    { dia: '2026-12-13', hora: '19:00', rama: 'masculino', rival: 'Villa Dolores', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 15, resultado: '' },
    // Segunda rueda (se invierte la localía)
    { dia: '2026-12-20', hora: '16:00', rama: 'femenino', rival: 'Alta Gracia', local: false, lugar: 'Alta Gracia', torneo: 'Liga Provincial', fecha: 16, resultado: '' },
    { dia: '2026-12-20', hora: '18:00', rama: 'masculino', rival: 'Alta Gracia', local: false, lugar: 'Alta Gracia', torneo: 'Liga Provincial', fecha: 16, resultado: '' },
    { dia: '2026-12-27', hora: '17:00', rama: 'femenino', rival: 'Río Tercero', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 17, resultado: '' },
    { dia: '2026-12-27', hora: '19:00', rama: 'masculino', rival: 'Río Tercero', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 17, resultado: '' },
    { dia: '2027-01-03', hora: '16:00', rama: 'femenino', rival: 'Bell Ville', local: false, lugar: 'Bell Ville', torneo: 'Liga Provincial', fecha: 18, resultado: '' },
    { dia: '2027-01-03', hora: '18:00', rama: 'masculino', rival: 'Bell Ville', local: false, lugar: 'Bell Ville', torneo: 'Liga Provincial', fecha: 18, resultado: '' },
    { dia: '2027-01-10', hora: '17:00', rama: 'femenino', rival: 'San Francisco', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 19, resultado: '' },
    { dia: '2027-01-10', hora: '19:00', rama: 'masculino', rival: 'San Francisco', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 19, resultado: '' },
    { dia: '2027-01-17', hora: '16:00', rama: 'femenino', rival: 'Río Cuarto', local: false, lugar: 'Río Cuarto', torneo: 'Liga Provincial', fecha: 20, resultado: '' },
    { dia: '2027-01-17', hora: '18:00', rama: 'masculino', rival: 'Río Cuarto', local: false, lugar: 'Río Cuarto', torneo: 'Liga Provincial', fecha: 20, resultado: '' },
    { dia: '2027-01-24', hora: '17:00', rama: 'femenino', rival: 'Jesús María', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 21, resultado: '' },
    { dia: '2027-01-24', hora: '19:00', rama: 'masculino', rival: 'Jesús María', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 21, resultado: '' },
    { dia: '2027-01-31', hora: '16:00', rama: 'femenino', rival: 'Villa Carlos Paz', local: false, lugar: 'Villa Carlos Paz', torneo: 'Liga Provincial', fecha: 22, resultado: '' },
    { dia: '2027-01-31', hora: '18:00', rama: 'masculino', rival: 'Villa Carlos Paz', local: false, lugar: 'Villa Carlos Paz', torneo: 'Liga Provincial', fecha: 22, resultado: '' },
    { dia: '2027-02-07', hora: '17:00', rama: 'femenino', rival: 'Marcos Juárez', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 23, resultado: '' },
    { dia: '2027-02-07', hora: '19:00', rama: 'masculino', rival: 'Marcos Juárez', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 23, resultado: '' },
    { dia: '2027-02-14', hora: '16:00', rama: 'femenino', rival: 'Oncativo', local: false, lugar: 'Oncativo', torneo: 'Liga Provincial', fecha: 24, resultado: '' },
    { dia: '2027-02-14', hora: '18:00', rama: 'masculino', rival: 'Oncativo', local: false, lugar: 'Oncativo', torneo: 'Liga Provincial', fecha: 24, resultado: '' },
    { dia: '2027-02-21', hora: '17:00', rama: 'femenino', rival: 'Oliva', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 25, resultado: '' },
    { dia: '2027-02-21', hora: '19:00', rama: 'masculino', rival: 'Oliva', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 25, resultado: '' },
    { dia: '2027-02-28', hora: '16:00', rama: 'femenino', rival: 'Hernando', local: false, lugar: 'Hernando', torneo: 'Liga Provincial', fecha: 26, resultado: '' },
    { dia: '2027-02-28', hora: '18:00', rama: 'masculino', rival: 'Hernando', local: false, lugar: 'Hernando', torneo: 'Liga Provincial', fecha: 26, resultado: '' },
    { dia: '2027-03-07', hora: '17:00', rama: 'femenino', rival: 'Arroyito', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 27, resultado: '' },
    { dia: '2027-03-07', hora: '19:00', rama: 'masculino', rival: 'Arroyito', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 27, resultado: '' },
    { dia: '2027-03-14', hora: '16:00', rama: 'femenino', rival: 'Cosquín', local: false, lugar: 'Cosquín', torneo: 'Liga Provincial', fecha: 28, resultado: '' },
    { dia: '2027-03-14', hora: '18:00', rama: 'masculino', rival: 'Cosquín', local: false, lugar: 'Cosquín', torneo: 'Liga Provincial', fecha: 28, resultado: '' },
    { dia: '2027-03-21', hora: '17:00', rama: 'femenino', rival: 'Laboulaye', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 29, resultado: '' },
    { dia: '2027-03-21', hora: '19:00', rama: 'masculino', rival: 'Laboulaye', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 29, resultado: '' },
    { dia: '2027-03-28', hora: '16:00', rama: 'femenino', rival: 'Villa Dolores', local: false, lugar: 'Villa Dolores', torneo: 'Liga Provincial', fecha: 30, resultado: '' },
    { dia: '2027-03-28', hora: '18:00', rama: 'masculino', rival: 'Villa Dolores', local: false, lugar: 'Villa Dolores', torneo: 'Liga Provincial', fecha: 30, resultado: '' },
  ],

  /* Otras actividades del calendario: pruebas, jornadas, reuniones. */
  eventos: [
    { dia: '2026-09-09', hora: '19:00', titulo: 'Prueba abierta', tipo: 'Convocatoria', lugar: 'Gimnasio del Campus' },
    { dia: '2026-10-14', hora: '18:30', titulo: 'Jornada de deporte universitario', tipo: 'Institucional', lugar: 'Gimnasio del Campus' },
    { dia: '2026-11-11', hora: '19:00', titulo: 'Prueba abierta', tipo: 'Convocatoria', lugar: 'Gimnasio del Campus' },
    { dia: '2026-12-09', hora: '18:30', titulo: 'Jornada de deporte universitario', tipo: 'Institucional', lugar: 'Gimnasio del Campus' },
    { dia: '2027-01-13', hora: '19:00', titulo: 'Prueba abierta', tipo: 'Convocatoria', lugar: 'Gimnasio del Campus' },
    { dia: '2027-02-10', hora: '18:30', titulo: 'Jornada de deporte universitario', tipo: 'Institucional', lugar: 'Gimnasio del Campus' },
    { dia: '2027-03-10', hora: '19:00', titulo: 'Prueba abierta', tipo: 'Convocatoria', lugar: 'Gimnasio del Campus' },
  ],

  /* Novedades: la más nueva sale destacada. foto (opcional): archivo dentro de fotos/.
     enlace (opcional): a dónde lleva al tocarla, por ejemplo el posteo de Instagram. */
  noticias: [
    { dia: '2026-12-09', categoria: 'Convocatoria', titulo: 'Pruebas abiertas para el plantel del año que viene',
      bajada: 'Si estudiás en la UNVM (o estás por entrar) y querés jugar, vení a entrenar con nosotros. No hace falta experiencia.',
      foto: '', enlace: '' },
    { dia: '2026-12-06', categoria: 'Institucional', titulo: 'Jornada de deporte universitario: inscripciones abiertas',
      bajada: 'Una tarde para conocer todas las disciplinas del campus. El handball tiene cancha propia con juegos para ingresantes.',
      foto: '', enlace: '' },
    { dia: '2026-11-30', categoria: 'Partidos', titulo: 'Doble jornada en casa: la crónica del fin de semana',
      bajada: 'Las dos ramas jugaron de local con la tribuna llena. Resultados, goleadoras y goleadores, y las mejores fotos.',
      foto: '', enlace: '' },
    { dia: '2026-11-28', categoria: 'Avisos', titulo: 'Nuevos horarios de entrenamiento para el receso',
      bajada: 'Durante el receso entrenamos dos veces por semana. Revisá el calendario antes de venir.',
      foto: '', enlace: '' },
    { dia: '2026-11-19', categoria: 'Institucional', titulo: 'Deporte y carrera: cómo organizarte para hacer las dos cosas',
      bajada: 'Consejos del cuerpo técnico y de jugadoras y jugadores que ya lo hacen.',
      foto: '', enlace: '' },
  ],

  /* Álbumes de fotos, uno por partido o actividad. rama: 'femenino', 'masculino' o 'ambas'.
     fotos: lista de archivos dentro de fotos/, por ejemplo ['fotos/2026-12-06-fem-laboulaye/01.jpg', ...].
     La primera es la portada. Un álbum sin fotos muestra ilustraciones mientras ejemplo
     sea true; con ejemplo: false no aparece hasta que tenga fotos. */
  albumes: [
    { titulo: 'Masculino vs Laboulaye', dia: '2026-12-06', rama: 'masculino', detalle: 'Visitante · Fecha 14', fotos: [] },
    { titulo: 'Femenino vs Laboulaye', dia: '2026-12-06', rama: 'femenino', detalle: 'Visitante · Fecha 14', fotos: [] },
    { titulo: 'Femenino vs Cosquín', dia: '2026-11-29', rama: 'femenino', detalle: 'Local · Fecha 13', fotos: [] },
    { titulo: 'Masculino vs Arroyito', dia: '2026-11-22', rama: 'masculino', detalle: 'Visitante · Fecha 12', fotos: [] },
    { titulo: 'Femenino vs Arroyito', dia: '2026-11-22', rama: 'femenino', detalle: 'Visitante · Fecha 12', fotos: [] },
    { titulo: 'Prueba abierta', dia: '2026-11-11', rama: 'ambas', detalle: 'Convocatoria', fotos: [] },
  ],
};
