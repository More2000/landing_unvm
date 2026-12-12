/* ==========================================================================
   Universitario VM Handball · base.js
   Lee datos.js y ofrece las utilidades de la página: fechas, íconos,
   ilustraciones, categorías por año de nacimiento, desplazamiento, vidrio,
   visor de fotos y archivo de calendario.
   Para actualizar contenido no hace falta tocar este archivo: todo va en datos.js.
   ========================================================================== */
(function () {
  'use strict';
  const D = window.DATOS || {};

  /* Problemas encontrados en datos.js: la página muestra el resto y los avisa en la consola */
  const AVISOS = [];
  const aviso = (donde, msg) => { AVISOS.push(`datos.js › ${donde}: ${msg}`); };

  /* ---------- Fechas ---------- */
  const AHORA = new Date();
  const HOY = new Date(AHORA); HOY.setHours(0, 0, 0, 0);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIA3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']; // la semana arranca el lunes

  const pad = n => String(n).padStart(2, '0');
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const fmt = {
    corto: d => `${DIA3[d.getDay()]} ${d.getDate()} ${MES3[d.getMonth()]}`,            // sáb 13 dic
    largo: d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`,          // sábado 13 de diciembre
    hace: d => {
      const n = Math.round((HOY - d) / 864e5);
      if (n < 0) return fmt.largo(d);
      if (n === 0) return 'hoy';
      if (n === 1) return 'ayer';
      if (n < 7) return `hace ${n} días`;
      if (n < 14) return 'hace una semana';
      if (n < 31) return `hace ${Math.round(n / 7)} semanas`;
      return `${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== HOY.getFullYear() ? ' de ' + d.getFullYear() : ''}`;
    },
  };

  /* Generador pseudoaleatorio con semilla: las ilustraciones salen siempre iguales */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Lectura de datos.js ---------- */
  const texto = v => (v === undefined || v === null) ? '' : String(v).trim();
  const lista = v => Array.isArray(v) ? v : [];
  function leerDia(v, donde) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(texto(v));
    if (!m) { aviso(donde, `la fecha "${texto(v)}" tiene que ser 'AAAA-MM-DD', por ejemplo '2027-03-13'. No se muestra.`); return null; }
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getMonth() !== +m[2] - 1) { aviso(donde, `la fecha "${texto(v)}" no existe. No se muestra.`); return null; }
    return d;
  }
  function leerHora(v, donde) {
    const t = texto(v).replace(/\s*h(s|oras?)?\.?$/i, '');
    if (!t) return '';
    const m = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(t);
    if (!m || +m[1] > 23 || +(m[2] || 0) > 59) { aviso(donde, `la hora "${texto(v)}" tiene que ser 'HH:MM', por ejemplo '19:30'. Queda "a confirmar".`); return ''; }
    return pad(+m[1]) + ':' + (m[2] || '00');
  }
  const RAMAS = { femenino: 'fem', fem: 'fem', f: 'fem', masculino: 'masc', masc: 'masc', m: 'masc', ambas: 'ambas', todos: 'ambas', todas: 'ambas' };
  function leerRama(v, donde, conAmbas) {
    const r = RAMAS[texto(v).toLowerCase()];
    if (!r || (r === 'ambas' && !conAmbas)) {
      aviso(donde, `la rama "${texto(v)}" tiene que ser 'femenino' o 'masculino'${conAmbas ? " o 'ambas'" : ''}. No se muestra.`);
      return null;
    }
    return r;
  }
  function leerResultado(v, donde) {
    const t = texto(v);
    if (!t) return null;
    const m = /^(\d+)\s*[-–:a]\s*(\d+)$/.exec(t);
    if (!m) { aviso(donde, `el resultado "${t}" tiene que ser 'nuestros-de ellos', por ejemplo '27-22'.`); return null; }
    const nos = +m[1], ellos = +m[2];
    return { nos, ellos, gano: nos > ellos, empate: nos === ellos };
  }
  const siNo = v => v === true || /^(true|s[ií]|local)$/i.test(texto(v));

  const EQUIPO = Object.assign({ nombre: 'Universitario VM Handball', corto: '', sigla: 'UNVM', universidad: 'Universidad Nacional de Villa María', ciudad: 'Villa María', logo: 'img/escudo.png', foto: '' }, D.equipo || {});
  Object.keys(EQUIPO).forEach(k => { EQUIPO[k] = texto(EQUIPO[k]); });
  EQUIPO.nombre = EQUIPO.nombre || 'Universitario VM Handball';
  EQUIPO.sigla = EQUIPO.sigla || 'UNVM';
  EQUIPO.corto = EQUIPO.corto || EQUIPO.sigla;
  /* WhatsApp: el enlace necesita el número internacional. Para un celular de Argentina es
     54, el 9 y el código de área, sin el 0 ni el 15: si falta el 54 o el 9, se agrega solo. */
  function leerWhatsapp(v) {
    let n = texto(v).replace(/\D/g, '');
    if (!n) return '';
    if (/^0?\d{10}$/.test(n)) n = '54' + n.slice(-10);
    if (/^54(?!9)\d{10}$/.test(n)) n = '549' + n.slice(2);
    if (!/^549\d{10}$/.test(n)) aviso('contacto.whatsapp', `revisá el número "${texto(v)}": tiene que ser como '+54 9 353 481-7360' (54, el 9 de celular y el código de área, sin el 0 ni el 15).`);
    return n;
  }
  const CONTACTO = Object.assign({ instagram: '', facebook: '', whatsapp: '', email: '' }, D.contacto || {});
  CONTACTO.whatsappTexto = texto(CONTACTO.whatsapp);   // tal como está escrito, para mostrarlo
  CONTACTO.whatsapp = leerWhatsapp(CONTACTO.whatsapp);
  CONTACTO.instagram = texto(CONTACTO.instagram);
  CONTACTO.facebook = texto(CONTACTO.facebook);
  CONTACTO.email = texto(CONTACTO.email);
  const ENTRENA = Object.assign({ lugar: '', femenino: '', masculino: '', porSemana: '' }, D.entrenamientos || {});
  const EJEMPLO = D.ejemplo !== false;
  /* Temporada: el año de la portada y de las categorías por año de nacimiento. Vacía: el año en curso */
  let TEMPORADA = HOY.getFullYear();
  if (texto(D.temporada)) {
    if (/^\d{4}$/.test(texto(D.temporada))) TEMPORADA = +texto(D.temporada);
    else aviso('temporada', `"${texto(D.temporada)}" tiene que ser un año de 4 cifras, por ejemplo '2027'. Se usa ${TEMPORADA}.`);
  }

  /* ---------- Plantel ---------- */
  const POS = { AR: ['Arquera', 'Arquero'], CE: 'Central', LI: 'Lateral izq.', LD: 'Lateral der.', EI: 'Extremo izq.', ED: 'Extremo der.', PI: 'Pivote' };
  const posicion = (rama, cod) => { const p = POS[cod]; return Array.isArray(p) ? p[rama === 'fem' ? 0 : 1] : (p || ''); };
  const ramaNombre = r => ({ fem: 'Femenino', masc: 'Masculino', ambas: 'Ambas ramas', todos: 'Todo' }[r]);
  /* Lista de jugadores de una rama (la de primera o la de una categoría) */
  function leerJugadores(v, donde) {
    const out = [];
    lista(v).forEach((j, i) => {
      const aca = `${donde}, jugador ${i + 1}`;
      const nombre = texto(j.nombre), apellido = texto(j.apellido);
      if (!nombre && !apellido) return aviso(aca, 'falta el nombre. No se muestra.');
      const pos = texto(j.posicion).toUpperCase();
      if (pos && !POS[pos]) aviso(aca, `la posición "${pos}" tiene que ser AR, CE, LI, LD, EI, ED o PI.`);
      out.push({ num: texto(j.numero), nombre, apellido, pos: POS[pos] ? pos : '', carrera: texto(j.carrera) });
    });
    return out;
  }
  const PLANTEL = { fem: [], masc: [] }, CUERPO_TECNICO = { fem: [], masc: [] };
  for (const [clave, r] of [['femenino', 'fem'], ['masculino', 'masc']]) {
    PLANTEL[r] = leerJugadores((D.plantel || {})[clave], `plantel.${clave}`);
    lista((D.cuerpoTecnico || {})[clave]).forEach(s => { if (texto(s.nombre)) CUERPO_TECNICO[r].push({ nombre: texto(s.nombre), rol: texto(s.rol) }); });
  }

  /* Categorías inferiores: nombre, edades, horario, qué hacen y (cuando estén) sus planteles.
     Los años de nacimiento salen de las edades: en la temporada 2026, "8 a 10 años" son los nacidos de 2016 a 2018 */
  const sinTildes = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const CATEGORIAS = [];
  lista(D.categorias).forEach((c, i) => {
    const donde = `categorias, renglón ${i + 1}`;
    const nombre = texto(c.nombre);
    if (!nombre) return aviso(donde, 'falta el nombre. No se muestra.');
    const edades = texto(c.edades), m = /(\d+)\D+(\d+)/.exec(edades);
    CATEGORIAS.push({
      id: 'cat-' + sinTildes(nombre).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      nombre, edades, desde: m ? +m[1] : null, hasta: m ? +m[2] : null,
      anios: m ? [TEMPORADA - +m[2], TEMPORADA - +m[1]] : null,
      horario: texto(c.horario), descripcion: texto(c.descripcion),
      plantel: { fem: leerJugadores(c.femenino, `categorias, ${nombre}, femenino`), masc: leerJugadores(c.masculino, `categorias, ${nombre}, masculino`) },
    });
  });

  /* La categoría de un año de nacimiento: una de la lista, 'chico' (todavía no llega a la más chica),
     'primera' (más grande que la más grande) o null (año imposible, o sin categorías con edades) */
  const conEdad = CATEGORIAS.filter(c => c.anios);
  const masChica = conEdad.slice().sort((a, b) => a.desde - b.desde)[0] || null;
  const anioPrimera = conEdad.length ? Math.min(...conEdad.map(c => c.anios[0])) - 1 : null;
  function categoriaDeAnio(v) {
    if (!/^\d{4}$/.test(texto(v))) return null;
    const y = +v;
    if (y > TEMPORADA || y < 1930 || !conEdad.length) return null;
    const c = conEdad.find(k => y >= k.anios[0] && y <= k.anios[1]);
    if (c) return c;
    if (y > Math.max(...conEdad.map(k => k.anios[1]))) return 'chico';
    if (y <= anioPrimera) return 'primera';
    return null;
  }
  /* "Nacid@s en 2016, 2017 y 2018" · "Nacid@s entre 2001 y 2005" · para Primera (sin categoría): "Nacid@s en 2007 o antes" */
  function nacidos(c) {
    if (!c) return anioPrimera ? `Nacid@s en ${anioPrimera} o antes` : '';
    if (!c.anios) return '';
    const [a, b] = c.anios;
    if (a === b) return `Nacid@s en ${a}`;
    if (b - a > 2) return `Nacid@s entre ${a} y ${b}`;
    const l = []; for (let y = a; y <= b; y++) l.push(y);
    return `Nacid@s en ${l.slice(0, -1).join(', ')} y ${b}`;
  }

  /* ---------- Preguntas de las familias ---------- */
  const PREGUNTAS = [];
  lista(D.preguntas).forEach((q, i) => {
    const pregunta = texto(q && q.pregunta), respuesta = texto(q && q.respuesta);
    if (!pregunta || !respuesta) return aviso(`preguntas, renglón ${i + 1}`, `falta ${pregunta ? 'la respuesta' : 'la pregunta'}. No se muestra.`);
    PREGUNTAS.push({ pregunta, respuesta });
  });

  /* ---------- Partidos y actividades ---------- */
  const EVENTOS = [];
  lista(D.partidos).forEach((p, i) => {
    const donde = `partidos, renglón ${i + 1}`;
    const date = leerDia(p.dia, donde); if (!date) return;
    const rama = leerRama(p.rama, donde, false); if (!rama) return;
    const rival = texto(p.rival) || 'Rival a confirmar';
    const local = p.local === undefined || texto(p.local) === '' ? null : siNo(p.local);
    const torneo = texto(p.torneo), fecha = texto(p.fecha);
    EVENTOS.push({
      id: 'p' + (i + 1), type: 'partido', date, time: leerHora(p.hora, donde), rama, rival, local, torneo,
      lugar: texto(p.lugar) || (local ? texto(ENTRENA.lugar) : ''),
      comp: [torneo, fecha ? 'Fecha ' + fecha : ''].filter(Boolean).join(' · ') || 'Partido',
      title: local === false ? `${rival} vs ${EQUIPO.corto}` : `${EQUIPO.corto} vs ${rival}`,
      result: leerResultado(p.resultado, donde),
    });
  });
  lista(D.eventos).forEach((e, i) => {
    const donde = `eventos, renglón ${i + 1}`;
    const date = leerDia(e.dia, donde); if (!date) return;
    const title = texto(e.titulo); if (!title) return aviso(donde, 'falta el título. No se muestra.');
    const tipo = texto(e.tipo) || 'Actividad';
    EVENTOS.push({ id: 'e' + (i + 1), type: 'evento', date, time: leerHora(e.hora, donde), rama: 'ambas', title, cat: tipo, comp: tipo, lugar: texto(e.lugar) || texto(ENTRENA.lugar) });
  });
  EVENTOS.sort((a, b) => a.date - b.date || (a.time || '24').localeCompare(b.time || '24'));

  const pasaFiltro = (e, rama) => !rama || rama === 'todos' || e.rama === 'ambas' || e.rama === rama;
  const eventosMes = (y, m, rama) => EVENTOS.filter(e => e.date.getFullYear() === y && e.date.getMonth() === m && pasaFiltro(e, rama));
  /* Sin hora cargada, el partido cuenta como "próximo" durante todo su día */
  const horaDe = e => { const t = new Date(e.date); if (e.time) { const [h, mi] = e.time.split(':').map(Number); t.setHours(h, mi, 0, 0); } else t.setHours(23, 59, 0, 0); return t; };
  const proximoPartido = rama => EVENTOS.find(e => e.type === 'partido' && pasaFiltro(e, rama) && horaDe(e) >= AHORA);
  const proximoEvento = (desde, rama) => EVENTOS.find(e => e.date >= desde && pasaFiltro(e, rama));
  /* Lo que viene: los próximos n partidos y actividades (los de hoy cuentan todo el día) */
  const proximos = (rama, n) => EVENTOS.filter(e => e.date >= HOY && pasaFiltro(e, rama)).slice(0, n);
  function cuentaRegresiva(e) {
    const inicio = new Date(e.date);
    if (e.time) { const [h, mi] = e.time.split(':').map(Number); inicio.setHours(h, mi, 0, 0); }
    const ms = Math.max(0, inicio - Date.now());
    return { d: Math.floor(ms / 864e5), h: Math.floor((ms % 864e5) / 36e5) };
  }

  /* Matriz del mes: semanas de lunes a domingo */
  function matrizMes(y, m) {
    const first = new Date(y, m, 1);
    const start = addDays(first, -((first.getDay() + 6) % 7));
    const weeks = [];
    for (let w = 0, d = start; w < 6; w++) {
      const week = [];
      for (let i = 0; i < 7; i++, d = addDays(d, 1)) week.push({ date: d, enMes: d.getMonth() === m, hoy: sameDay(d, HOY) });
      if (w >= 4 && !week.some(c => c.enMes)) break;
      weeks.push(week);
    }
    return weeks;
  }

  /* ---------- Novedades ---------- */
  const NOTICIAS = [];
  lista(D.noticias).forEach((n, i) => {
    const donde = `noticias, renglón ${i + 1}`;
    const date = leerDia(n.dia, donde); if (!date) return;
    const title = texto(n.titulo); if (!title) return aviso(donde, 'falta el título. No se muestra.');
    NOTICIAS.push({ date, cat: texto(n.categoria) || 'Novedades', title, bajada: texto(n.bajada), foto: texto(n.foto), enlace: texto(n.enlace), orden: i });
  });
  NOTICIAS.sort((a, b) => b.date - a.date || a.orden - b.orden);

  /* ---------- Álbumes ---------- */
  const POSES_ALBUM = ['salto', 'pique', 'arquero', 'pase', 'tiro', 'festejo'];
  const ALBUMES = [];
  lista(D.albumes).forEach((a, i) => {
    const donde = `albumes, renglón ${i + 1}`;
    const date = leerDia(a.dia, donde); if (!date) return;
    const rama = leerRama(texto(a.rama) || 'ambas', donde, true); if (!rama) return;
    const fotos = lista(a.fotos).map(texto).filter(Boolean);
    /* Sin fotos cargadas: ilustraciones, solo mientras la web esté en modo ejemplo */
    const n = fotos.length || (EJEMPLO ? 12 + Math.floor(rng(i * 97 + 5)() * 20) : 0);
    if (!n) return;
    ALBUMES.push({ id: 'al' + i, date, rama, title: texto(a.titulo) || cap(fmt.largo(date)), kicker: texto(a.detalle), fotos, n, seed: i * 101 + 7, pose: POSES_ALBUM[i % POSES_ALBUM.length], orden: i });
  });
  ALBUMES.sort((a, b) => b.date - a.date || a.orden - b.orden);

  /* ---------- Ilustraciones: jugadores de handball en SVG ----------
     Ocupan el lugar de las fotos mientras no haya reales. Los dibujos están en figuras.js. */
  const FIGURAS = window.HB_FIGURAS || {};
  /* Cada pose: [dibujo, lleva la pelota, lado de las líneas de velocidad (-1 izquierda, 1 derecha, 0 ninguno)].
     El festejo es el salto del arquero, sin la pelota */
  const POSES = { salto: ['salto', true, 1], tiro: ['tiro', true, 1], pique: ['pique', true, -1], pase: ['pase', true, -1], arquero: ['arquero', true, 0], festejo: ['arquero', false, 0] };
  /* El grupo (foto del plantel): [pose, corrimiento x, corrimiento y, tamaño, espejado]. El del medio va último, adelante */
  const GRUPO = [['festejo', -31, 5, 0.5, false], ['festejo', 32, 5, 0.5, true], ['tiro', 1, 0, 0.66, false]];
  const ESCALA = 72 / 512; // el cuadro de 512 de cada dibujo ocupa 72 de los 100 de la ilustración
  let artN = 0;
  function figura(pose, fg, tr, ac, sinPelota) {
    const [dibujo, conPelota] = POSES[pose] || POSES.salto;
    const f = FIGURAS[dibujo];
    if (!f) return '';
    let g = `<path class="fig-c" d="${f.cuerpo}" fill="${fg}"/><path class="fig-t" d="${f.trazos}" fill="${tr}"/>`;
    if (conPelota && !sinPelota && f.pelota) {
      const [x, y, r, w] = f.pelota;
      g += `<circle class="ball" cx="${x}" cy="${y}" r="${r}" fill="${ac}" stroke="${ac}" stroke-width="${w + 1}"/>`;
    }
    return g;
  }
  /* Un jugador suelto para meter dentro de otro dibujo (la cancha de la portada).
     o: { x, y: dónde va la esquina del cuadro de 512 · k: tamaño (1 = 512) · flip · fg, tr, ac · sinPelota } */
  function jugador(pose, o) {
    o = o || {};
    const k = o.k || 1, tr = o.tr || '#1A237E';
    return `<g transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.flip ? -k : k} ${k})">${figura(pose, o.fg || '#FFFFFF', tr, o.ac || tr, o.sinPelota)}</g>`;
  }
  /* o: { pose, seed, bg:[c1,c2]|null, fg: relleno del jugador, tr: sus líneas, ac: la pelota,
          ln: líneas de la cancha, speed, court, scale, tx, ty, flip, label } */
  function arte(o) {
    o = o || {};
    const id = 'hb' + (++artN);
    const r = rng((o.seed || 1) * 9301 + 49297);
    const pose = o.pose || 'salto';
    const fg = o.fg || '#FFFFFF', tr = o.tr || '#1A237E', ac = o.ac || tr, ln = o.ln || 'rgba(255,255,255,.3)';
    const flip = o.flip === undefined ? r() > 0.5 : o.flip;
    const sc = o.scale || 0.9 + r() * 0.2;
    const tx = o.tx === undefined ? (r() - 0.5) * 12 : o.tx;
    const ty = o.ty === undefined ? (r() - 0.35) * 8 : o.ty;
    let s = `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" ${o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true"'}>`;
    if (o.bg) s += `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="${(r() * 0.6 + 0.2).toFixed(2)}" y2="1"><stop offset="0" stop-color="${o.bg[0]}"/><stop offset="1" stop-color="${o.bg[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id}g)"/>`;
    if (o.court !== false) {
      s += `<g fill="none" stroke="${ln}" stroke-width=".7"><path d="M-8 104C6 66 94 66 108 104"/><path d="M-24 104C-6 46 106 46 124 104" stroke-dasharray="2.6 2.2"/>`;
      if (r() > 0.5) s += '<path d="M34 0V9H66V0"/>';
      s += '</g>';
    }
    /* Líneas de velocidad, detrás del jugador (del lado contrario hacia donde va) */
    const atras = pose === 'grupo' ? 0 : (POSES[pose] || POSES.salto)[2] * (flip ? -1 : 1);
    if (o.speed && atras) s += `<g stroke="${ac}" stroke-width="1.4" stroke-linecap="round" opacity=".6"><path d="${atras > 0 ? 'M76 34h16M75 42h22M78 50h12' : 'M8 34h16M3 42h22M10 50h12'}"/></g>`;
    const figs = pose === 'grupo' ? GRUPO : [[pose, 0, 0, 1, false]];
    for (const [p, dx, dy, k, espejo] of figs) {
      const kk = sc * k * ESCALA, fl = flip !== espejo;
      s += `<g transform="translate(${(50 + tx + dx).toFixed(1)} ${(50 + ty + dy).toFixed(1)}) scale(${((fl ? -1 : 1) * kk).toFixed(4)} ${kk.toFixed(4)}) translate(-256 -256)">${figura(p, fg, tr, ac)}</g>`;
    }
    return s + '</svg>';
  }
  /* Foto real (si está cargada) o ilustración */
  const foto = (src, alt, cls) => `<img class="foto${cls ? ' ' + cls : ''}" src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy" decoding="async">`;

  /* ---------- Íconos: Phosphor (licencia MIT), duotono; las flechas y la cruz, en trazo grueso ---------- */
  const ICONOS = {
    usersThree: '<path d="M168,144a40,40,0,1,1-40-40A40,40,0,0,1,168,144ZM64,56A32,32,0,1,0,96,88,32,32,0,0,0,64,56Zm128,0a32,32,0,1,0,32,32A32,32,0,0,0,192,56Z" opacity=".2"/><path d="M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1,0-16,24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.85,8,57,57,0,0,0-98.15,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z"/>',
    users: '<path d="M136,108A52,52,0,1,1,84,56,52,52,0,0,1,136,108Z" opacity=".2"/><path d="M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z"/>',
    clock: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity=".2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"/>',
    clockCountdown: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity=".2"/><path d="M232,136.66A104.12,104.12,0,1,1,119.34,24,8,8,0,0,1,120.66,40,88.12,88.12,0,1,0,216,135.34,8,8,0,0,1,232,136.66ZM120,72v56a8,8,0,0,0,8,8h56a8,8,0,0,0,0-16H136V72a8,8,0,0,0-16,0Zm40-24a12,12,0,1,0-12-12A12,12,0,0,0,160,48Zm36,24a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm24,36a12,12,0,1,0-12-12A12,12,0,0,0,220,108Z"/>',
    target: '<path d="M176,128a48,48,0,1,1-48-48A48,48,0,0,1,176,128Z" opacity=".2"/><path d="M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z"/>',
    chatCircleDots: '<path d="M224,128A96,96,0,0,1,79.93,211.11h0L42.54,223.58a8,8,0,0,1-10.12-10.12l12.47-37.39h0A96,96,0,1,1,224,128Z" opacity=".2"/><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-4-1.08,7.85,7.85,0,0,0-2.53.42L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm-44,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Zm88,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Z"/>',
    handWaving: '<path d="M184,213.27A80,80,0,0,1,74.7,184l-40-69.32a20,20,0,0,1,34.64-20L55.08,70A20,20,0,0,1,89.73,50l6.92,12h0a20,20,0,0,1,34.64-20l30,52A20,20,0,0,1,196,74l17.31,30A80,80,0,0,1,184,213.27Z" opacity=".2"/><path d="M220.17,100,202.86,70a28,28,0,0,0-38.24-10.25,27.69,27.69,0,0,0-9,8.34L138.2,38a28,28,0,0,0-48.48,0A28,28,0,0,0,48.15,74l1.59,2.76A27.67,27.67,0,0,0,38,80.41a28,28,0,0,0-10.24,38.25l40,69.32a87.47,87.47,0,0,0,53.43,41,88.56,88.56,0,0,0,22.92,3,88,88,0,0,0,76.06-132Zm-6.66,62.64A72,72,0,0,1,81.62,180l-40-69.32a12,12,0,0,1,20.78-12L81.63,132a8,8,0,1,0,13.85-8L62,66A12,12,0,1,1,82.78,54L114,108a8,8,0,1,0,13.85-8L103.57,58h0a12,12,0,1,1,20.78-12l33.42,57.9a48,48,0,0,0-5.54,60.6,8,8,0,0,0,13.24-9A32,32,0,0,1,172.78,112a8,8,0,0,0,2.13-10.4L168.23,90A12,12,0,1,1,189,78l17.31,30A71.56,71.56,0,0,1,213.51,162.62ZM184.25,31.71A8,8,0,0,1,194,26a59.62,59.62,0,0,1,36.53,28l.33.57a8,8,0,1,1-13.85,8l-.33-.57a43.67,43.67,0,0,0-26.8-20.5A8,8,0,0,1,184.25,31.71ZM80.89,237a8,8,0,0,1-11.23,1.33A119.56,119.56,0,0,1,40.06,204a8,8,0,0,1,13.86-8,103.67,103.67,0,0,0,25.64,29.72A8,8,0,0,1,80.89,237Z"/>',
    sneakerMove: '<path d="M232,180.94V200a8,8,0,0,1-8,8H148.06L34.34,94.28A8,8,0,0,1,35,82.41L112,24a56,56,0,0,0,56,56v29.39a56,56,0,0,0,31,50.09l28.62,14.31A8,8,0,0,1,232,180.94Z" opacity=".2"/><path d="M231.16,166.63l-28.63-14.31A47.74,47.74,0,0,1,176,109.39V80a8,8,0,0,0-8-8,48.05,48.05,0,0,1-48-48,8,8,0,0,0-12.83-6.37L30.13,76l-.2.16a16,16,0,0,0-1.24,23.75L142.4,213.66a8,8,0,0,0,5.66,2.34H224a16,16,0,0,0,16-16V180.94A15.92,15.92,0,0,0,231.16,166.63ZM224,200H151.37L40,88.63l12.87-9.76,38.79,38.79A8,8,0,0,0,103,106.34L65.74,69.11l40-30.31A64.15,64.15,0,0,0,160,87.5v21.89a63.65,63.65,0,0,0,35.38,57.24L224,180.94ZM70.8,184H32a8,8,0,0,1,0-16H70.8a8,8,0,1,1,0,16Zm40,24a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16h54.8A8,8,0,0,1,110.8,208Z"/>',
    handshake: '<path d="M200,152l-40,40L96,176,40,136,72.68,70.63,128,56l55.32,14.63L183.6,72H144L98.34,116.29a8,8,0,0,0,1.38,12.42C117.23,139.9,141,139.13,160,120Z" opacity=".2"/><path d="M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l55.07-55.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41ZM41.53,64,62,74.22,36.43,125.27,16,115.06Zm116,119.13L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm62-57.87-25.52-51L214.47,64,240,115.06Zm-87.75,92.67a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z"/>',
    tShirt: '<path d="M247.11,78.77l-19.27,36.81a8.44,8.44,0,0,1-7.5,4.42H192V40l51.78,28.25A7.81,7.81,0,0,1,247.11,78.77Zm-238.22,0,19.27,36.81a8.44,8.44,0,0,0,7.5,4.42H64V40L12.22,68.25A7.81,7.81,0,0,0,8.89,78.77Z" opacity=".2"/><path d="M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112ZM184,208H72V48h16.8a40,40,0,0,0,78.38,0H184Zm36.75-96.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z"/>',
    drop: '<path d="M208,144a80,80,0,0,1-160,0c0-72,80-128,80-128S208,72,208,144Z" opacity=".2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,216a72.08,72.08,0,0,1-72-72c0-57.23,55.47-105,72-118,16.53,13,72,60.75,72,118A72.08,72.08,0,0,1,128,216Zm55.89-62.66a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/>',
    mapPin: '<path d="M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z" opacity=".2"/><path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>',
    whatsappLogo: '<path d="M128,32A96,96,0,0,0,44.89,176.07L32.42,213.46a8,8,0,0,0,10.12,10.12l37.39-12.47A96,96,0,1,0,128,32Zm24,152a80,80,0,0,1-80-80,32,32,0,0,1,32-32l16,32-12.32,18.47a48.19,48.19,0,0,0,25.85,25.85L152,136l32,16A32,32,0,0,1,152,184Z" opacity=".2"/><path d="M187.58,144.84l-32-16a8,8,0,0,0-8,.5l-14.69,9.8a40.55,40.55,0,0,1-16-16l9.8-14.69a8,8,0,0,0,.5-8l-16-32A8,8,0,0,0,104,64a40,40,0,0,0-40,40,88.1,88.1,0,0,0,88,88,40,40,0,0,0,40-40A8,8,0,0,0,187.58,144.84ZM152,176a72.08,72.08,0,0,1-72-72A24,24,0,0,1,99.29,80.46l11.48,23L101,118a8,8,0,0,0-.73,7.51,56.47,56.47,0,0,0,30.15,30.15A8,8,0,0,0,138,155l14.62-9.74,23,11.48A24,24,0,0,1,152,176ZM128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/>',
    instagramLogo: '<path d="M176,32H80A48,48,0,0,0,32,80v96a48,48,0,0,0,48,48h96a48,48,0,0,0,48-48V80A48,48,0,0,0,176,32ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z" opacity=".2"/><path d="M176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80A56.06,56.06,0,0,0,176,24Zm40,152a40,40,0,0,1-40,40H80a40,40,0,0,1-40-40V80A40,40,0,0,1,80,40h96a40,40,0,0,1,40,40ZM128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm64-84a12,12,0,1,1-12-12A12,12,0,0,1,192,76Z"/>',
    facebookLogo: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity=".2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,191.63V152h24a8,8,0,0,0,0-16H136V112a16,16,0,0,1,16-16h16a8,8,0,0,0,0-16H152a32,32,0,0,0-32,32v24H96a8,8,0,0,0,0,16h24v63.63a88,88,0,1,1,16,0Z"/>',
    checkCircle: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity=".2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
    warningCircle: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity=".2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z"/>',
    calendarPlus: '<path d="M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z" opacity=".2"/><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-48-56a8,8,0,0,1-8,8H136v16a8,8,0,0,1-16,0V160H104a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16A8,8,0,0,1,160,152Z"/>',
    calendarBlank: '<path d="M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z" opacity=".2"/><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z"/>',
    sun: '<path d="M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z" opacity=".2"/><path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/>',
    moon: '<path d="M227.89,147.89A96,96,0,1,1,108.11,28.11,96.09,96.09,0,0,0,227.89,147.89Z" opacity=".2"/><path d="M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z"/>',
    envelopeSimple: '<path d="M224,56l-96,88L32,56Z" opacity=".2"/><path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM203.43,64,128,133.15,52.57,64ZM216,192H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"/>',
    arrowSquareOut: '<path d="M184,80V208a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H176A8,8,0,0,1,184,80Z" opacity=".2"/><path d="M224,104a8,8,0,0,1-16,0V59.32l-66.33,66.34a8,8,0,0,1-11.32-11.32L196.68,48H152a8,8,0,0,1,0-16h64a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v72H48V80h72a8,8,0,0,0,0-16H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,128Z"/>',
    volleyball: '<path d="M216.25,165.8A96,96,0,0,1,80,211.15h0a95.75,95.75,0,0,1-28.86-25.58h0A96,96,0,0,1,105.47,89L80,44.86a95.55,95.55,0,0,1,36.58-12.2h0A96,96,0,0,1,173.06,128H128l-22.53,39a96,96,0,0,0,110.78-1.22Z" opacity=".2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm81.74,136.58a88,88,0,0,1-93.49,3.78L132.62,136h83A87.16,87.16,0,0,1,209.74,160.58ZM91.12,48.11a87.57,87.57,0,0,1,24.22-7.2,88,88,0,0,1,50,79.09H132.62ZM215.63,120H181.37a104.18,104.18,0,0,0-35.78-78.23A88.18,88.18,0,0,1,215.63,120ZM77.27,56.13,94.39,85.78a104.14,104.14,0,0,0-49.86,70.09A87.95,87.95,0,0,1,77.27,56.13ZM58.9,182.43a88,88,0,0,1,43.49-82.79L118.76,128,77.27,199.87A88.62,88.62,0,0,1,58.9,182.43ZM128,216a87.5,87.5,0,0,1-36.88-8.11l17.13-29.67a104.23,104.23,0,0,0,85.53,8.17A87.81,87.81,0,0,1,128,216Z"/>',
    images: '<path d="M224,56v82.06l-23.72-23.72a8,8,0,0,0-11.31,0L163.31,140,113.66,90.34a8,8,0,0,0-11.32,0L64,128.69V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z" opacity=".2"/><path d="M216,40H72A16,16,0,0,0,56,56V72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V184h16a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM72,56H216v62.75l-10.07-10.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L72,109.37ZM184,200H40V88H56v80a16,16,0,0,0,16,16H184Zm32-32H72V132l36-36,49.66,49.66a8,8,0,0,0,11.31,0L194.63,120,216,141.38V168ZM160,84a12,12,0,1,1,12,12A12,12,0,0,1,160,84Z"/>',
    arrowRight: '<path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/>',
    arrowLeft: '<path d="M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z"/>',
    caretLeft: '<path d="M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z"/>',
    caretRight: '<path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/>',
    x: '<path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/>',
  };
  const icono = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">${ICONOS[n] || ''}</svg>`;
  /* <i data-ic="nombre" class="x"></i> → svg */
  const iconos = root => root.querySelectorAll('[data-ic]').forEach(el => { el.outerHTML = icono(el.dataset.ic, el.className); });

  /* ---------- Desplazamiento ---------- */
  const reducido = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alturaFija = site => parseFloat(getComputedStyle(site).getPropertyValue('--sticky-h')) || 0;
  const topeDe = el => el.getBoundingClientRect().top + window.scrollY;
  function irA(site, sec, instantaneo) {
    const t = site.querySelector(`[data-sec="${sec}"]`);
    if (!t) return false;
    const top = sec === 'inicio' ? 0 : Math.max(0, topeDe(t) - alturaFija(site) + 1);
    window.scrollTo({ top, behavior: instantaneo || reducido() ? 'auto' : 'smooth' });
    return true;
  }
  function mostrar(site, el, margen) {
    const top = topeDe(el) - alturaFija(site) - (margen === undefined ? 90 : margen);
    window.scrollTo({ top: Math.max(0, top), behavior: reducido() ? 'auto' : 'smooth' });
  }
  /* Los enlaces internos (#seccion) llevan con desplazamiento suave y dejan la dirección lista para compartir */
  function enlaces(site) {
    site.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || !site.contains(a)) return;
      const sec = a.getAttribute('href').slice(1);
      if (!sec) return e.preventDefault();
      if (!site.querySelector(`[data-sec="${sec}"]`)) return;
      e.preventDefault();
      irA(site, sec);
      try { history.replaceState(null, '', sec === 'inicio' ? location.pathname + location.search : '#' + sec); } catch (err) { /* file:// en algunos navegadores */ }
    });
  }
  /* Si la dirección trae #seccion, ir ahí cuando la página ya está armada */
  function seccionInicial(site) {
    const sec = decodeURIComponent(location.hash.slice(1));
    if (!sec || sec === 'inicio' || !irA(site, sec, true)) return;
    /* Si las letras tardan en llegar, lo de arriba cambia de alto: se vuelve a ubicar
       mientras la persona no haya movido la página (Safari no lo corrige solo) */
    let movio = false;
    const marcar = () => { movio = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => window.addEventListener(t, marcar, { once: true, passive: true }));
    const otraVez = () => { if (!movio) irA(site, sec, true); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(otraVez);
    window.addEventListener('load', otraVez, { once: true });
  }
  /* Sección visible (para marcar la navegación) */
  function seccionActiva(site, cb) {
    const secs = Array.from(site.querySelectorAll('[data-sec]'));
    let raf = 0, actual = null;
    const calc = () => {
      raf = 0;
      const y = window.scrollY + alturaFija(site) + 60;
      let cur = secs[0] && secs[0].dataset.sec;
      const vis = secs.filter(s => s.getClientRects().length);   // las ocultas no cuentan
      for (const s of vis) if (topeDe(s) <= y) cur = s.dataset.sec;
      if (vis.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = vis[vis.length - 1].dataset.sec;
      if (cur !== actual) { actual = cur; cb(cur); }
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(calc); }, { passive: true });
    window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(calc); });
    calc();
  }

  /* ---------- Vidrio líquido ----------
     La refracción (el borde que deforma lo de atrás) solo la dibujan Chrome, Edge y Android:
     el filtro se agrega solo ahí. El reflejo de luz sigue al mouse. */
  function vidrio(site) {
    const ua = navigator.userAgentData;
    if (ua && ua.brands && ua.brands.some(b => /Chromium/.test(b.brand)) && !document.getElementById('hb-lg')) {
      document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="hb-lg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="7" result="ruido"/><feGaussianBlur in="ruido" stdDeviation="2" result="suave"/><feDisplacementMap in="SourceGraphic" in2="suave" scale="18" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
      document.documentElement.classList.add('refrac');
    }
    if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
    site.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.vidrio, .a-btn');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
    }, { passive: true });
  }

  /* ---------- Visor de álbum ----------
     al: { title, kicker, date, n, fotos[] } · opcionesArte(al, i): ilustración cuando no hay fotos */
  function album(al, tema, opcionesArte, origen) {
    const ov = document.createElement('div');
    ov.className = 'lb lb-' + tema;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Álbum: ' + al.title);
    const item = i => al.fotos.length ? foto(al.fotos[i], `Foto ${i + 1} del álbum ${al.title}`) : arte(opcionesArte(al, i));
    const fotos = Array.from({ length: al.n }, (_, i) => item(i));
    ov.innerHTML = `
      <div class="lb-bar">
        <div><p class="lb-k">${al.kicker ? esc(al.kicker) + ' · ' : ''}${fmt.corto(al.date)} · ${al.n} fotos</p><p class="lb-t">${esc(al.title)}</p></div>
        <button type="button" class="lb-x" aria-label="Cerrar álbum">${icono('x')}</button>
      </div>
      <div class="lb-grid">${fotos.map((f, i) => `<button type="button" class="lb-th" data-i="${i}" aria-label="Ver foto ${i + 1}">${f}</button>`).join('')}</div>
      <div class="lb-one" hidden>
        <div class="lb-img"></div>
        <div class="lb-nav"><button type="button" data-d="-1" aria-label="Foto anterior">${icono('caretLeft')}</button><span class="lb-c" aria-live="polite"></span><button type="button" data-d="1" aria-label="Foto siguiente">${icono('caretRight')}</button></div>
      </div>`;
    document.body.appendChild(ov);
    document.documentElement.classList.add('lb-abierto');
    const one = ov.querySelector('.lb-one'), img = ov.querySelector('.lb-img'), cnt = ov.querySelector('.lb-c');
    let cur = -1;
    const ver = i => {
      cur = (i + al.n) % al.n;
      img.innerHTML = al.fotos.length ? `<img src="${esc(al.fotos[cur])}" alt="Foto ${cur + 1} del álbum ${esc(al.title)}">` : fotos[cur];
      cnt.textContent = `${cur + 1} / ${al.n}`; one.hidden = false; ov.classList.add('solo');
    };
    const cerrar = () => {
      if (!one.hidden) { one.hidden = true; ov.classList.remove('solo'); return; }
      ov.classList.remove('open'); document.removeEventListener('keydown', tecla);
      document.documentElement.classList.remove('lb-abierto');
      setTimeout(() => ov.remove(), 260);
      if (origen && origen.focus) origen.focus({ preventScroll: true });
    };
    const tecla = e => {
      if (e.key === 'Escape') { e.stopPropagation(); cerrar(); }
      else if (!one.hidden && e.key === 'ArrowRight') ver(cur + 1);
      else if (!one.hidden && e.key === 'ArrowLeft') ver(cur - 1);
    };
    ov.addEventListener('click', e => {
      const th = e.target.closest('.lb-th'); if (th) return ver(+th.dataset.i);
      const nv = e.target.closest('[data-d]'); if (nv) return ver(cur + +nv.dataset.d);
      if (e.target.closest('.lb-x')) cerrar();
    });
    let x0 = null;
    one.addEventListener('pointerdown', e => { x0 = e.clientX; });
    one.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) ver(cur + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    document.addEventListener('keydown', tecla);
    requestAnimationFrame(() => ov.classList.add('open'));
    ov.querySelector('.lb-x').focus({ preventScroll: true });
  }

  /* ---------- Formularios ---------- */
  function datosDe(form) { const o = {}; new FormData(form).forEach((v, k) => { o[k] = String(v).trim(); }); return o; }

  /* Archivo .ics para agendar un partido en el calendario del teléfono */
  function agendar(e) {
    const d = e.date, fd = dd => `${dd.getFullYear()}${pad(dd.getMonth() + 1)}${pad(dd.getDate())}`;
    const limpio = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const titulo = e.type === 'partido' ? `Handball ${ramaNombre(e.rama)}: ${e.title}` : `${EQUIPO.nombre}: ${e.title}`;
    let cuando;
    if (e.time) {
      const [h, mi] = e.time.split(':').map(Number);
      const fin = new Date(d); fin.setHours(h + 2, mi, 0, 0);
      cuando = [`DTSTART:${fd(d)}T${pad(h)}${pad(mi)}00`, `DTEND:${fd(fin)}T${pad(fin.getHours())}${pad(fin.getMinutes())}00`];
    } else cuando = [`DTSTART;VALUE=DATE:${fd(d)}`, `DTEND;VALUE=DATE:${fd(addDays(d, 1))}`];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${limpio(EQUIPO.nombre)}//Web//ES`, 'BEGIN:VEVENT',
      `UID:${e.id}-${dayKey(d)}@handball-unvm`, `DTSTAMP:${fd(new Date())}T${pad(new Date().getHours())}${pad(new Date().getMinutes())}00`,
      ...cuando, `SUMMARY:${limpio(titulo)}`, e.lugar ? `LOCATION:${limpio(e.lugar)}` : '', e.comp ? `DESCRIPTION:${limpio(e.comp)}` : '',
      'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = `${e.type === 'partido' ? 'partido' : 'actividad'}-${dayKey(d)}.ics`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (err) { /* algunos navegadores no permiten descargas */ }
  }

  if (!window.DATOS) console.error('No se pudo leer datos.js: la página queda sin contenido. Revisá el último cambio (casi siempre falta una coma o una comilla); el error de arriba dice en qué renglón.');
  if (AVISOS.length) console.warn('Revisá datos.js:\n' + AVISOS.join('\n'));

  window.HB = {
    HOY, AHORA, MESES, MES3, DIAS, DIA3, LETRAS, pad, cap, esc, fmt, rng, addDays, sameDay, dayKey,
    EJEMPLO, TEMPORADA, EQUIPO, CONTACTO, ENTRENA, AVISOS,
    PLANTEL, CUERPO_TECNICO, CATEGORIAS, categoriaDeAnio, nacidos, PREGUNTAS, posicion, ramaNombre, EVENTOS, NOTICIAS, ALBUMES,
    eventosMes, proximoPartido, proximoEvento, proximos, cuentaRegresiva, matrizMes,
    arte, jugador, foto, icono, iconos, irA, mostrar, enlaces, seccionInicial, seccionActiva, vidrio, album, datosDe, agendar, reducido,
  };
})();
