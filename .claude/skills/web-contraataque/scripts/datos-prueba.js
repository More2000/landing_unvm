/* ==========================================================================
   Datos fijos para las pruebas automáticas (probar.js).
   Es una copia de los datos de ejemplo de la web: NO es el archivo que se
   publica (ese es web/js/datos.js). Las pruebas lo usan con la fecha fija
   del miércoles 10 de diciembre de 2026, 15 h de Córdoba, para que den
   siempre lo mismo aunque cambien los datos reales o pase el tiempo.
   ========================================================================== */
window.DATOS = {
  /* Con true se ve un aviso de "datos de ejemplo" arriba de todo. */
  ejemplo: true,

  /* Año de la temporada (vacío: el año en curso, 2026 con la fecha fija de las pruebas). */
  temporada: '',

  equipo: {
    nombre: 'Universitario VM Handball',          // nombre completo: pestaña del navegador, pie, mensajes
    corto: 'Universitario VM',                    // en los partidos: Universitario VM vs ...
    sigla: 'UNVM',                                // la universidad: "Somos la UNVM en la cancha"
    universidad: 'Universidad Nacional de Villa María',
    ciudad: 'Villa María',
    logo: 'img/escudo.png',                       // escudo con su placa blanca
    foto: '',                                     // foto del plantel completo (opcional), por ejemplo 'fotos/plantel.jpg'
  },

  /* Redes y contacto. Lo que quede vacío no se muestra. */
  contacto: {
    instagram: 'https://www.instagram.com/universitariovmhandball',
    facebook: 'https://www.facebook.com/universitariovmhandball/',
    whatsapp: '',   // con código de país (54), el 9 de celular y el código de área. Ej.: '+54 9 353 412-3456'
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

  /* Plantel. Posiciones: AR arquera/o · CE central · LI lateral izquierda/o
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

  /* Categorías inferiores (las de primera son el plantel de arriba): nombre, edades,
     horario y qué hacen; cuando estén los planteles, se cargan igual que los de primera:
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

  /* Preguntas de las familias. La primera sale abierta. */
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

  /* Partidos. rama: 'femenino' o 'masculino' · local: true si jugamos en casa.
     lugar: dónde se juega · fecha: número de fecha del torneo (opcional).
     resultado: 'nuestros-de ellos', por ejemplo '27-22'. Vacío si todavía no se jugó. */
  partidos: [
    { dia: '2026-09-05', hora: '17:00', rama: 'femenino', rival: 'UTN FRVM', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 1, resultado: '27-18' },
    { dia: '2026-09-05', hora: '19:00', rama: 'masculino', rival: 'UTN FRVM', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 1, resultado: '25-27' },
    { dia: '2026-09-19', hora: '16:00', rama: 'femenino', rival: 'Siglo 21', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 2, resultado: '23-21' },
    { dia: '2026-09-19', hora: '18:00', rama: 'masculino', rival: 'Siglo 21', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 2, resultado: '28-19' },
    { dia: '2026-09-26', hora: '17:30', rama: 'femenino', rival: 'UNC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 3, resultado: '25-28' },
    { dia: '2026-10-03', hora: '17:00', rama: 'femenino', rival: 'UCC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 4, resultado: '25-22' },
    { dia: '2026-10-03', hora: '19:00', rama: 'masculino', rival: 'UCC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 4, resultado: '27-23' },
    { dia: '2026-10-17', hora: '16:00', rama: 'femenino', rival: 'UBP', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 5, resultado: '27-20' },
    { dia: '2026-10-17', hora: '18:00', rama: 'masculino', rival: 'UBP', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 5, resultado: '24-23' },
    { dia: '2026-10-24', hora: '18:00', rama: 'masculino', rival: 'UNRC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 6, resultado: '21-22' },
    { dia: '2026-11-07', hora: '17:00', rama: 'femenino', rival: 'Siglo 21', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 7, resultado: '28-17' },
    { dia: '2026-11-07', hora: '19:00', rama: 'masculino', rival: 'Siglo 21', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 7, resultado: '24-19' },
    { dia: '2026-11-21', hora: '16:00', rama: 'femenino', rival: 'UNC', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 8, resultado: '21-18' },
    { dia: '2026-11-21', hora: '18:00', rama: 'masculino', rival: 'UNC', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 8, resultado: '29-17' },
    { dia: '2026-11-28', hora: '17:30', rama: 'femenino', rival: 'UTN FRVM', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 9, resultado: '20-22' },
    { dia: '2026-12-05', hora: '17:00', rama: 'femenino', rival: 'UBP', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 10, resultado: '27-22' },
    { dia: '2026-12-05', hora: '19:00', rama: 'masculino', rival: 'UBP', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 10, resultado: '22-18' },
    { dia: '2026-12-19', hora: '16:00', rama: 'femenino', rival: 'UNRC', local: false, lugar: 'Río Cuarto', torneo: 'Liga Universitaria', fecha: 11, resultado: '' },
    { dia: '2026-12-19', hora: '18:00', rama: 'masculino', rival: 'UNRC', local: false, lugar: 'Río Cuarto', torneo: 'Liga Universitaria', fecha: 11, resultado: '' },
    { dia: '2026-12-26', hora: '18:00', rama: 'masculino', rival: 'UCC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 12, resultado: '' },
    { dia: '2027-01-02', hora: '17:00', rama: 'femenino', rival: 'UNC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 13, resultado: '' },
    { dia: '2027-01-02', hora: '19:00', rama: 'masculino', rival: 'UNC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 13, resultado: '' },
    { dia: '2027-01-16', hora: '16:00', rama: 'femenino', rival: 'UTN FRVM', local: false, lugar: 'Villa María', torneo: 'Liga Universitaria', fecha: 14, resultado: '' },
    { dia: '2027-01-16', hora: '18:00', rama: 'masculino', rival: 'UTN FRVM', local: false, lugar: 'Villa María', torneo: 'Liga Universitaria', fecha: 14, resultado: '' },
    { dia: '2027-01-23', hora: '17:30', rama: 'femenino', rival: 'Siglo 21', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 15, resultado: '' },
    { dia: '2027-02-06', hora: '17:00', rama: 'femenino', rival: 'UNRC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 16, resultado: '' },
    { dia: '2027-02-06', hora: '19:00', rama: 'masculino', rival: 'UNRC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 16, resultado: '' },
    { dia: '2027-02-20', hora: '16:00', rama: 'femenino', rival: 'UCC', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 17, resultado: '' },
    { dia: '2027-02-20', hora: '18:00', rama: 'masculino', rival: 'UCC', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 17, resultado: '' },
    { dia: '2027-02-27', hora: '18:00', rama: 'masculino', rival: 'UBP', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 18, resultado: '' },
    { dia: '2027-03-06', hora: '17:00', rama: 'femenino', rival: 'UTN FRVM', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 19, resultado: '' },
    { dia: '2027-03-06', hora: '19:00', rama: 'masculino', rival: 'UTN FRVM', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 19, resultado: '' },
    { dia: '2027-03-20', hora: '16:00', rama: 'femenino', rival: 'Siglo 21', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 20, resultado: '' },
    { dia: '2027-03-20', hora: '18:00', rama: 'masculino', rival: 'Siglo 21', local: false, lugar: 'Córdoba', torneo: 'Liga Universitaria', fecha: 20, resultado: '' },
    { dia: '2027-03-27', hora: '17:30', rama: 'femenino', rival: 'UNC', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Universitaria', fecha: 21, resultado: '' },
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
    { dia: '2026-12-02', categoria: 'Partidos', titulo: 'Doble jornada en casa: la crónica del fin de semana',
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
     fotos: lista de archivos dentro de fotos/, por ejemplo ['fotos/2026-12-05-ubp/01.jpg', ...].
     La primera es la portada. Mientras la lista esté vacía se ven ilustraciones de ejemplo. */
  albumes: [
    { titulo: 'Masculino vs UBP', dia: '2026-12-05', rama: 'masculino', detalle: 'Local · Fecha 10', fotos: [] },
    { titulo: 'Femenino vs UBP', dia: '2026-12-05', rama: 'femenino', detalle: 'Local · Fecha 10', fotos: [] },
    { titulo: 'Femenino vs UTN FRVM', dia: '2026-11-28', rama: 'femenino', detalle: 'Local · Fecha 9', fotos: [] },
    { titulo: 'Masculino vs UNC', dia: '2026-11-21', rama: 'masculino', detalle: 'Visitante · Fecha 8', fotos: [] },
    { titulo: 'Femenino vs UNC', dia: '2026-11-21', rama: 'femenino', detalle: 'Visitante · Fecha 8', fotos: [] },
    { titulo: 'Prueba abierta', dia: '2026-11-11', rama: 'ambas', detalle: 'Convocatoria', fotos: [] },
  ],
};
