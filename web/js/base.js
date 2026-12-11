/* ==========================================================================
   Universitario VM Handball · base.js
   Lee datos.js y ofrece las utilidades de la página: fechas, íconos,
   ilustraciones, desplazamiento, visor de fotos y archivo de calendario.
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
  CONTACTO.whatsapp = leerWhatsapp(CONTACTO.whatsapp);
  CONTACTO.instagram = texto(CONTACTO.instagram);
  CONTACTO.facebook = texto(CONTACTO.facebook);
  CONTACTO.email = texto(CONTACTO.email);
  const ENTRENA = Object.assign({ lugar: '', femenino: '', masculino: '', porSemana: '' }, D.entrenamientos || {});
  const EJEMPLO = D.ejemplo !== false;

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

  /* Categorías inferiores: nombre, edades y (cuando estén) sus planteles */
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
      plantel: { fem: leerJugadores(c.femenino, `categorias, ${nombre}, femenino`), masc: leerJugadores(c.masculino, `categorias, ${nombre}, masculino`) },
    });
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
  function figura(pose, fg, tr, ac) {
    const [dibujo, conPelota] = POSES[pose] || POSES.salto;
    const f = FIGURAS[dibujo];
    if (!f) return '';
    let g = `<path class="fig-c" d="${f.cuerpo}" fill="${fg}"/><path class="fig-t" d="${f.trazos}" fill="${tr}"/>`;
    if (conPelota && f.pelota) {
      const [x, y, r, w] = f.pelota;
      g += `<circle class="ball" cx="${x}" cy="${y}" r="${r}" fill="${ac}" stroke="${ac}" stroke-width="${w + 1}"/>`;
    }
    return g;
  }
  /* o: { pose, seed, bg:[c1,c2]|null, fg: relleno del jugador, tr: sus líneas, ac: la pelota,
          ln: líneas de la cancha, speed, court, scale, tx, ty, flip, label } */
  function arte(o) {
    o = o || {};
    const id = 'hb' + (++artN);
    const r = rng((o.seed || 1) * 9301 + 49297);
    const pose = o.pose || 'salto';
    const fg = o.fg || '#f4f6fc', tr = o.tr || '#081230', ac = o.ac || tr, ln = o.ln || 'rgba(255,255,255,.3)';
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

  /* Textura de grano (se genera una vez y se usa como fondo en CSS) */
  function grano() {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 110;
      const x = c.getContext('2d'); const img = x.createImageData(110, 110);
      for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() * 255) | 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 34; }
      x.putImageData(img, 0, 0);
      document.documentElement.style.setProperty('--grano', `url(${c.toDataURL()})`);
    } catch (e) { /* sin canvas: sin grano */ }
  }

  /* ---------- Íconos (trazos de 24×24) ---------- */
  const ICONOS = {
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>', chevL: '<path d="M15 18l-6-6 6-6"/>', chevR: '<path d="M9 6l6 6-6 6"/>', chevD: '<path d="M6 9l6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.1-7-11.2a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".7" fill="currentColor"/>',
    face: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M16.5 7.5H15a2.5 2.5 0 0 0-2.5 2.5v11M9.5 13h6"/>',
    sol: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    luna: '<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M4.4 8.2c4.4 1.7 10.8 1.7 15.2 0M4.4 15.8c4.4-1.7 10.8-1.7 15.2 0M12.5 3c-2.6 2.6-3.9 5.6-3.9 9s1.3 6.4 3.9 9"/>',
    calPlus: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const icono = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ''}</svg>`;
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
  /* Aparición suave al hacer scroll */
  function aparecer(site, selector) {
    if (!('IntersectionObserver' in window) || reducido()) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    site.querySelectorAll(selector).forEach(el => {
      /* Lo que ya está a la vista (por ejemplo al entrar con #fixture) no se esconde */
      if (el.getBoundingClientRect().top < window.innerHeight * 0.94) return;
      el.classList.add('rv'); io.observe(el);
    });
  }
  /* Sección visible (para marcar la navegación) */
  function seccionActiva(site, cb) {
    const secs = Array.from(site.querySelectorAll('[data-sec]'));
    let raf = 0, actual = null;
    const calc = () => {
      raf = 0;
      const y = window.scrollY + alturaFija(site) + 60;
      let cur = secs[0] && secs[0].dataset.sec;
      for (const s of secs) if (topeDe(s) <= y) cur = s.dataset.sec;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1].dataset.sec;
      if (cur !== actual) { actual = cur; cb(cur); }
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(calc); }, { passive: true });
    window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(calc); });
    calc();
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
        <div class="lb-nav"><button type="button" data-d="-1" aria-label="Foto anterior">${icono('chevL')}</button><span class="lb-c" aria-live="polite"></span><button type="button" data-d="1" aria-label="Foto siguiente">${icono('chevR')}</button></div>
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

  grano();
  if (!window.DATOS) console.error('No se pudo leer datos.js: la página queda sin contenido. Revisá el último cambio (casi siempre falta una coma o una comilla); el error de arriba dice en qué renglón.');
  if (AVISOS.length) console.warn('Revisá datos.js:\n' + AVISOS.join('\n'));

  window.HB = {
    HOY, AHORA, MESES, MES3, DIAS, DIA3, LETRAS, pad, cap, esc, fmt, rng, addDays, sameDay, dayKey,
    EJEMPLO, EQUIPO, CONTACTO, ENTRENA, AVISOS,
    PLANTEL, CUERPO_TECNICO, CATEGORIAS, posicion, ramaNombre, EVENTOS, NOTICIAS, ALBUMES,
    eventosMes, proximoPartido, proximoEvento, proximos, cuentaRegresiva, matrizMes,
    arte, foto, icono, iconos, irA, mostrar, enlaces, seccionInicial, aparecer, seccionActiva, album, datosDe, agendar, reducido,
  };
})();
