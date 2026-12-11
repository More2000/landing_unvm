/* ==========================================================================
   Handball UNVM · Propuestas de diseño
   common.js — DATOS DE EJEMPLO y utilidades que usan las tres propuestas.
   Todo lo que está acá (nombres, rivales, fechas, noticias) es inventado:
   se reemplaza por la información real del equipo cuando armemos el sitio.
   ========================================================================== */
(function () {
  'use strict';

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
    num: d => `${d.getDate()} ${MES3[d.getMonth()]}`,                                    // 13 dic
    largo: d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`,          // sábado 13 de diciembre
    completo: d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`,
    hace: d => {
      const n = Math.round((HOY - d) / 864e5);
      if (n <= 0) return 'hoy';
      if (n === 1) return 'ayer';
      if (n < 7) return `hace ${n} días`;
      if (n < 14) return 'hace una semana';
      if (n < 31) return `hace ${Math.round(n / 7)} semanas`;
      return `${d.getDate()} de ${MESES[d.getMonth()]}`;
    },
  };

  /* Generador pseudoaleatorio con semilla: las ilustraciones y resultados salen siempre iguales */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Equipo (nombres de ejemplo) ---------- */
  const POS = { AR: ['Arquera', 'Arquero'], CE: 'Central', LI: 'Lateral izq.', LD: 'Lateral der.', EI: 'Extremo izq.', ED: 'Extremo der.', PI: 'Pivote' };
  const GRUPOS = [['AR', ['Arqueras', 'Arqueros']], ['CE', 'Centrales'], ['LI LD', 'Laterales'], ['EI ED', 'Extremos'], ['PI', 'Pivotes']];
  const CARRERAS = ['Contador Público', 'Abogacía', 'Educación Física', 'Agronomía', 'Veterinaria', 'Comunicación', 'Diseño', 'Enfermería', 'Economía', 'Psicopedagogía', 'Sistemas', 'Turismo', 'Administración', 'Letras'];
  const jugadores = (lista, off) => lista.map(([num, nombre, apellido, pos], i) => ({ num, nombre, apellido, pos, carrera: CARRERAS[(i * 5 + off) % CARRERAS.length] }));

  const PLANTEL = {
    fem: jugadores([
      [1, 'Martina', 'Gómez', 'AR'], [12, 'Rocío', 'Álvarez', 'AR'],
      [7, 'Lucía', 'Fernández', 'CE'], [10, 'Abril', 'Benítez', 'CE'],
      [9, 'Sofía', 'Rodríguez', 'LI'], [5, 'Candela', 'Acosta', 'LI'],
      [11, 'Valentina', 'López', 'LD'], [14, 'Delfina', 'Ruiz', 'LD'],
      [4, 'Camila', 'Martínez', 'EI'], [17, 'Milagros', 'Díaz', 'EI'],
      [6, 'Julieta', 'Pérez', 'ED'], [21, 'Florencia', 'Romero', 'ED'],
      [8, 'Agustina', 'Sánchez', 'PI'], [19, 'Micaela', 'Torres', 'PI'],
    ], 0),
    masc: jugadores([
      [1, 'Tomás', 'Medina', 'AR'], [16, 'Bruno', 'Sosa', 'AR'],
      [10, 'Joaquín', 'Castro', 'CE'], [23, 'Mateo', 'Quiroga', 'CE'],
      [9, 'Facundo', 'Herrera', 'LI'], [13, 'Gonzalo', 'Peralta', 'LI'],
      [7, 'Nicolás', 'Suárez', 'LD'], [18, 'Bautista', 'Luna', 'LD'],
      [3, 'Lautaro', 'Giménez', 'EI'], [22, 'Lucas', 'Ferreyra', 'EI'],
      [11, 'Matías', 'Molina', 'ED'], [5, 'Santiago', 'Ortiz', 'ED'],
      [15, 'Franco', 'Ríos', 'PI'], [20, 'Ignacio', 'Vega', 'PI'],
    ], 3),
  };
  const CUERPO_TECNICO = {
    fem: [{ nombre: 'Laura', apellido: 'Domínguez', rol: 'Entrenadora' }, { nombre: 'Paula', apellido: 'Rojas', rol: 'Preparación física' }],
    masc: [{ nombre: 'Diego', apellido: 'Cabrera', rol: 'Entrenador' }, { nombre: 'Paula', apellido: 'Rojas', rol: 'Preparación física' }],
  };
  const posicion = (rama, cod) => Array.isArray(POS[cod]) ? POS[cod][rama === 'fem' ? 0 : 1] : POS[cod];
  const grupos = rama => GRUPOS.map(([cods, nombre]) => ({
    nombre: Array.isArray(nombre) ? nombre[rama === 'fem' ? 0 : 1] : nombre,
    jugadores: PLANTEL[rama].filter(j => cods.split(' ').includes(j.pos)),
  }));
  const ramaNombre = r => ({ fem: 'Femenino', masc: 'Masculino', ambas: 'Ambas ramas', todos: 'Todo' }[r]);

  /* ---------- Fixture de ejemplo ----------
     Se arma alrededor del mes actual para que el calendario nunca se vea vacío. */
  const RIVALES = [
    { short: 'UNC', ciudad: 'Córdoba' }, { short: 'UNRC', ciudad: 'Río Cuarto' }, { short: 'UTN FRVM', ciudad: 'Villa María' },
    { short: 'UCC', ciudad: 'Córdoba' }, { short: 'Siglo 21', ciudad: 'Córdoba' }, { short: 'UBP', ciudad: 'Córdoba' },
  ];
  const SEDE = 'Gimnasio del Campus';

  function diasDeSemana(y, m, wd) {
    const out = []; const d = new Date(y, m, 1);
    while (d.getMonth() === m) { if (d.getDay() === wd) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
    return out;
  }

  function construirEventos() {
    const ev = []; let fecha = 1; let id = 0;
    const partido = (date, time, rama, rival, local) => ev.push({
      id: 'p' + (++id), type: 'partido', date, time, rama, rival, local,
      sede: local ? SEDE : 'Visitante · ' + rival.ciudad,
      comp: 'Liga Universitaria · Fecha ' + fecha,
      title: local ? `UNVM vs ${rival.short}` : `${rival.short} vs UNVM`,
    });
    const evento = (date, time, title, cat, txt) => ev.push({ id: 'e' + (++id), type: 'evento', date, time, rama: 'ambas', title, cat, txt, sede: SEDE, comp: cat });

    for (let off = -3; off <= 3; off++) {
      const ref = new Date(HOY.getFullYear(), HOY.getMonth() + off, 1);
      const y = ref.getFullYear(), m = ref.getMonth(), k = y * 12 + m;
      const sab = diasDeSemana(y, m, 6), mie = diasDeSemana(y, m, 3);
      const r1 = RIVALES[k % RIVALES.length], r2 = RIVALES[(k + 2) % RIVALES.length], r3 = RIVALES[(k + 4) % RIVALES.length];
      partido(sab[0], '17:00', 'fem', r1, true); partido(sab[0], '19:00', 'masc', r1, true); fecha++;
      partido(sab[2], '16:00', 'fem', r2, false); partido(sab[2], '18:00', 'masc', r2, false); fecha++;
      if (sab[3]) { partido(sab[3], k % 2 ? '18:00' : '17:30', k % 2 ? 'masc' : 'fem', r3, true); fecha++; }
      if (k % 2 === 0) evento(mie[1], '19:00', 'Prueba abierta', 'Convocatoria', 'Vení a probar: no hace falta experiencia.');
      else evento(mie[1], '18:30', 'Jornada de deporte universitario', 'Institucional', 'Actividad abierta para toda la comunidad.');
    }
    ev.forEach((e, i) => {
      if (e.type !== 'partido' || e.date >= HOY) return;
      const r = rng(i * 131 + 17);
      const nos = 19 + Math.floor(r() * 12); let ellos = 16 + Math.floor(r() * 13);
      if (ellos === nos) ellos -= 1;
      e.result = { nos, ellos, gano: nos > ellos };
    });
    ev.sort((a, b) => a.date - b.date || a.time.localeCompare(b.time));
    return ev;
  }
  const EVENTOS = construirEventos();

  const pasaFiltro = (e, rama) => !rama || rama === 'todos' || e.rama === 'ambas' || e.rama === rama;
  const eventosMes = (y, m, rama) => EVENTOS.filter(e => e.date.getFullYear() === y && e.date.getMonth() === m && pasaFiltro(e, rama));
  const eventosDia = (d, rama) => EVENTOS.filter(e => sameDay(e.date, d) && pasaFiltro(e, rama));
  const horaDe = e => { const [h, mi] = e.time.split(':').map(Number); const t = new Date(e.date); t.setHours(h, mi, 0, 0); return t; };
  const proximoPartido = rama => EVENTOS.find(e => e.type === 'partido' && pasaFiltro(e, rama) && horaDe(e) >= AHORA);
  const proximoEvento = (desde, rama) => EVENTOS.find(e => e.date >= desde && pasaFiltro(e, rama));
  function cuentaRegresiva(e) {
    const ms = Math.max(0, horaDe(e) - Date.now());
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

  /* ---------- Novedades (ejemplo) ---------- */
  const NOTICIAS = [
    { cat: 'Convocatoria', title: 'Pruebas abiertas para el plantel del año que viene', bajada: 'Si estudiás en la UNVM (o estás por entrar) y querés jugar, vení a entrenar con nosotros. No hace falta experiencia.', dias: 2, pose: 'grupo' },
    { cat: 'Institucional', title: 'Jornada de deporte universitario: inscripciones abiertas', bajada: 'Una tarde para conocer todas las disciplinas del campus. El handball tiene cancha propia con juegos para ingresantes.', dias: 5, pose: 'pase' },
    { cat: 'Partidos', title: 'Doble jornada en casa: la crónica del fin de semana', bajada: 'Las dos ramas jugaron de local con la tribuna llena. Resultados, goleadoras y goleadores, y las mejores fotos.', dias: 9, pose: 'salto' },
    { cat: 'Avisos', title: 'Nuevos horarios de entrenamiento para el receso', bajada: 'Durante el receso entrenamos dos veces por semana. Revisá el calendario antes de venir.', dias: 13, pose: 'pique' },
    { cat: 'Institucional', title: 'Deporte y carrera: cómo organizarte para hacer las dos cosas', bajada: 'Consejos del cuerpo técnico y de jugadoras y jugadores que ya lo hacen.', dias: 22, pose: 'arquero' },
  ].map(n => ({ ...n, date: addDays(HOY, -n.dias) }));

  /* ---------- Álbumes: uno por cada partido o evento que ya pasó ---------- */
  const POSES_ALBUM = ['salto', 'pique', 'arquero', 'pase', 'festejo', 'grupo'];
  const ALBUMES = EVENTOS.filter(e => e.date < HOY && (e.type === 'partido' || e.title === 'Prueba abierta'))
    .reverse().slice(0, 6).map((e, i) => ({
      id: 'al' + i, ev: e, date: e.date, rama: e.rama,
      title: e.type === 'partido' ? `${ramaNombre(e.rama)} vs ${e.rival.short}` : e.title,
      rival: e.rival ? e.rival.short : '',
      kicker: e.type === 'partido' ? (e.local ? 'Local' : 'Visitante') + ' · ' + e.comp.split(' · ')[1] : e.cat,
      n: 12 + Math.floor(rng(i * 97 + 5)() * 20), pose: POSES_ALBUM[i % POSES_ALBUM.length], seed: i * 101 + 7,
    }));

  /* ---------- Ilustraciones: pictogramas de handball en SVG ----------
     Reemplazan a las fotos reales mientras tanto. */
  const POSES = {
    salto: { h: [53, 15], b: [67, 5.5], l: [[[51, 24], [46, 50]], [[50, 28], [60, 22], [64, 10]], [[50, 29], [39, 35], [31, 31]], [[46, 50], [57, 57], [53, 70]], [[46, 50], [40, 63], [32, 71]]] },
    arquero: { h: [50, 16], l: [[[50, 25], [50, 50]], [[50, 28], [37, 21], [27, 11]], [[50, 28], [63, 21], [73, 11]], [[50, 50], [40, 65], [31, 79]], [[50, 50], [60, 65], [69, 79]]] },
    pique: { h: [45, 16], b: [64, 61], l: [[[46, 25], [52, 49]], [[47, 28], [58, 38], [62, 49]], [[47, 29], [37, 37], [33, 46]], [[52, 49], [61, 61], [58, 76]], [[52, 49], [44, 61], [35, 68]]] },
    pase: { h: [43, 15], b: [73, 24], l: [[[44, 24], [47, 50]], [[45, 28], [57, 29], [68, 26]], [[45, 29], [35, 36], [30, 43]], [[47, 50], [54, 64], [57, 79]], [[47, 50], [40, 64], [35, 78]]] },
    festejo: { h: [50, 15], l: [[[50, 24], [50, 49]], [[50, 27], [42, 16], [38, 4]], [[50, 27], [58, 16], [62, 4]], [[50, 49], [45, 65], [43, 80]], [[50, 49], [55, 65], [57, 80]]] },
  };
  let artN = 0;
  function figura(p, fg, ac, sw, sombra) {
    const P = POSES[p] || POSES.salto;
    const d = P.l.map(seg => 'M' + seg.map(pt => pt.join(' ')).join('L')).join('');
    let g = '';
    /* Sombra de la pelota en el piso (a la altura del pie más bajo) */
    if (sombra && P.b) g += `<ellipse class="sombra" cx="${P.b[0]}" cy="${Math.max(...P.l.flat().map(pt => pt[1])) + 1.2}" rx="6" ry="1.5" fill="${sombra}"/>`;
    g += `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<circle cx="${P.h[0]}" cy="${P.h[1]}" r="${(sw * 0.98).toFixed(2)}" fill="${fg}"/>`;
    if (P.b) g += `<circle class="ball" cx="${P.b[0]}" cy="${P.b[1]}" r="4.4" fill="${ac}"/>`;
    return g;
  }
  /* o: { pose, seed, bg:[c1,c2]|null, fg, ac, ln, halftone, blob, speed, court, sombra, scale, tx, ty, flip, label } */
  function arte(o) {
    o = o || {};
    const id = 'hb' + (++artN);
    const r = rng((o.seed || 1) * 9301 + 49297);
    const pose = o.pose || 'salto';
    const fg = o.fg || '#fff', ac = o.ac || fg, ln = o.ln || 'rgba(255,255,255,.3)';
    const flip = o.flip === undefined ? r() > 0.5 : o.flip;
    const sc = o.scale || 0.86 + r() * 0.3;
    const tx = o.tx === undefined ? (r() - 0.5) * 18 : o.tx;
    const ty = o.ty === undefined ? (r() - 0.35) * 10 : o.ty;
    let s = `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" ${o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true"'}>`;
    let defs = '';
    if (o.bg) defs += `<linearGradient id="${id}g" x1="0" y1="0" x2="${(r() * 0.6 + 0.2).toFixed(2)}" y2="1"><stop offset="0" stop-color="${o.bg[0]}"/><stop offset="1" stop-color="${o.bg[1]}"/></linearGradient>`;
    if (o.halftone) defs += `<pattern id="${id}p" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.2" cy="1.2" r=".62" fill="${o.halftone}"/></pattern><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}m"><rect width="100" height="100" fill="url(#${id}f)"/></mask>`;
    if (defs) s += `<defs>${defs}</defs>`;
    if (o.bg) s += `<rect width="100" height="100" fill="url(#${id}g)"/>`;
    if (o.halftone) s += `<rect width="100" height="100" fill="url(#${id}p)" mask="url(#${id}m)"/>`;
    if (o.blob) s += `<circle cx="${o.blobX ?? 58}" cy="${o.blobY ?? 50}" r="${o.blobR ?? 33}" fill="${o.blob}"/>`;
    if (o.court !== false) {
      s += `<g fill="none" stroke="${ln}" stroke-width=".7"><path d="M-8 104C6 66 94 66 108 104"/><path d="M-24 104C-6 46 106 46 124 104" stroke-dasharray="2.6 2.2"/>`;
      if (r() > 0.5) s += '<path d="M34 0V9H66V0"/>';
      s += '</g>';
    }
    if (o.speed && pose !== 'grupo') s += `<g stroke="${ac}" stroke-width="1.4" stroke-linecap="round" opacity=".6"><path d="M8 34h16M3 42h22M10 50h12"/></g>`;
    const figs = pose === 'grupo' ? [['festejo', -27, 7, 0.7], ['salto', 0, -3, 0.8], ['festejo', 27, 7, 0.7]] : [[pose, 0, 0, 1]];
    for (const [p, dx, dy, k] of figs) {
      const kk = sc * k;
      s += `<g transform="translate(${(50 + tx + dx).toFixed(1)} ${(50 + ty + dy).toFixed(1)}) scale(${((flip ? -1 : 1) * kk).toFixed(3)} ${kk.toFixed(3)}) translate(-50 -50)">${figura(p, fg, ac, o.sw || 6.4, pose === 'grupo' ? null : o.sombra)}</g>`;
    }
    return s + '</svg>';
  }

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
    home: '<path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.5.3 4.3 2.1 5 5.4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    userPlus: '<circle cx="10" cy="8" r="3.5"/><path d="M3 20c.8-3.6 3.7-5.5 7-5.5s6.2 1.9 7 5.5M19 7v6M16 10h6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".7" fill="currentColor"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M4.4 8.2c4.4 1.7 10.8 1.7 15.2 0M4.4 15.8c4.4-1.7 10.8-1.7 15.2 0M12.5 3c-2.6 2.6-3.9 5.6-3.9 9s1.3 6.4 3.9 9"/>',
    calPlus: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
  };
  const icono = (n, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ''}</svg>`;
  /* <i data-ic="nombre" class="x"></i> → svg */
  const iconos = root => root.querySelectorAll('[data-ic]').forEach(el => { el.outerHTML = icono(el.dataset.ic, el.className); });

  /* ---------- Desplazamiento dentro de cada teléfono ---------- */
  const reducido = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pantallaDe = site => site.closest('.screen') || document.scrollingElement;
  function offsetEn(el, anc) { let y = 0; while (el && el !== anc) { y += el.offsetTop; el = el.offsetParent; } return y; }
  const alturaFija = site => parseFloat(getComputedStyle(site).getPropertyValue('--sticky-h')) || 0;
  function irA(site, sec) {
    const scr = pantallaDe(site);
    const t = site.querySelector(`[data-sec="${sec}"]`);
    if (!t) return;
    const top = sec === 'inicio' ? 0 : Math.max(0, offsetEn(t, site) - alturaFija(site) + 1);
    scr.scrollTo({ top, behavior: reducido() ? 'auto' : 'smooth' });
  }
  function mostrar(site, el, margen) {
    const top = offsetEn(el, site) - alturaFija(site) - (margen === undefined ? 90 : margen);
    pantallaDe(site).scrollTo({ top: Math.max(0, top), behavior: reducido() ? 'auto' : 'smooth' });
  }
  function enlaces(site) {
    site.addEventListener('click', e => {
      const a = e.target.closest('a[href="#"], [data-go]');
      if (!a || !site.contains(a)) return;
      e.preventDefault();
      if (a.dataset.go) irA(site, a.dataset.go);
    });
  }
  /* Aparición suave al hacer scroll */
  function aparecer(site, selector) {
    if (!('IntersectionObserver' in window) || reducido()) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { root: site.closest('.screen'), rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    site.querySelectorAll(selector).forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
  /* Sección visible (para marcar la navegación) */
  function seccionActiva(site, cb) {
    const scr = pantallaDe(site);
    const secs = Array.from(site.querySelectorAll('[data-sec]'));
    let raf = 0;
    const calc = () => {
      raf = 0;
      const y = scr.scrollTop + alturaFija(site) + 60;
      let cur = secs[0] && secs[0].dataset.sec;
      for (const s of secs) if (offsetEn(s, site) <= y) cur = s.dataset.sec;
      if (scr.scrollTop + scr.clientHeight >= scr.scrollHeight - 4) cur = secs[secs.length - 1].dataset.sec;
      cb(cur);
    };
    scr.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(calc); }, { passive: true });
    calc();
  }

  /* ---------- Visor de álbum (se abre dentro del teléfono) ---------- */
  function album(site, al, tema, opcionesArte, inicio) {
    const host = site.closest('.screen-wrap') || document.body;
    const ov = document.createElement('div');
    ov.className = 'lb lb-' + tema;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Álbum: ' + al.title);
    const fotos = Array.from({ length: al.n }, (_, i) => arte(opcionesArte(al, i)));
    ov.innerHTML = `
      <div class="lb-bar">
        <div><p class="lb-k">${esc(al.kicker)} · ${fmt.corto(al.date)} · ${al.n} fotos</p><p class="lb-t">${esc(al.title)}</p></div>
        <button type="button" class="lb-x" aria-label="Cerrar álbum">${icono('x')}</button>
      </div>
      <div class="lb-grid">${fotos.map((f, i) => `<button type="button" class="lb-th" data-i="${i}" aria-label="Ver foto ${i + 1}">${f}</button>`).join('')}</div>
      <div class="lb-one" hidden>
        <div class="lb-img"></div>
        <div class="lb-nav"><button type="button" data-d="-1" aria-label="Foto anterior">${icono('chevL')}</button><span class="lb-c"></span><button type="button" data-d="1" aria-label="Foto siguiente">${icono('chevR')}</button></div>
      </div>`;
    host.appendChild(ov);
    const one = ov.querySelector('.lb-one'), img = ov.querySelector('.lb-img'), cnt = ov.querySelector('.lb-c');
    let cur = -1;
    const ver = i => { cur = (i + al.n) % al.n; img.innerHTML = fotos[cur]; cnt.textContent = `${cur + 1} / ${al.n}`; one.hidden = false; ov.classList.add('solo'); };
    const cerrar = () => { if (!one.hidden) { one.hidden = true; ov.classList.remove('solo'); return; } ov.classList.remove('open'); setTimeout(() => ov.remove(), 260); document.removeEventListener('keydown', tecla); };
    const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } else if (!one.hidden && e.key === 'ArrowRight') ver(cur + 1); else if (!one.hidden && e.key === 'ArrowLeft') ver(cur - 1); };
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
    if (typeof inicio === 'number') ver(inicio);
    ov.querySelector('.lb-x').focus({ preventScroll: true });
  }

  /* ---------- Formularios (simulados: todavía no envían nada) ---------- */
  function datosDe(form) { const o = {}; new FormData(form).forEach((v, k) => { o[k] = v; }); return o; }

  /* Archivo .ics para agendar un partido en el calendario del teléfono */
  function agendar(e) {
    const [h, mi] = e.time.split(':').map(Number);
    const d = e.date, f = (dd, hh) => `${dd.getFullYear()}${pad(dd.getMonth() + 1)}${pad(dd.getDate())}T${pad(hh)}${pad(mi)}00`;
    const titulo = e.type === 'partido' ? `Handball ${ramaNombre(e.rama)}: ${e.title}` : `Handball UNVM: ${e.title}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Handball UNVM//Propuestas//ES', 'BEGIN:VEVENT', `UID:${e.id}-${dayKey(d)}@handball-unvm`, `DTSTAMP:${f(new Date(), new Date().getHours())}`,
      `DTSTART:${f(d, h)}`, `DTEND:${f(d, Math.min(h + 2, 23))}`, `SUMMARY:${titulo}`, `LOCATION:${e.local === false ? e.rival.ciudad : e.sede}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'partido-handball-unvm.ics'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (err) { /* algunos visores no permiten descargas */ }
  }

  grano();

  window.HB = {
    HOY, AHORA, MESES, MES3, DIAS, DIA3, LETRAS, pad, cap, esc, fmt, rng, addDays, sameDay, dayKey,
    PLANTEL, CUERPO_TECNICO, posicion, grupos, ramaNombre, EVENTOS, NOTICIAS, ALBUMES, SEDE,
    eventosMes, eventosDia, proximoPartido, proximoEvento, cuentaRegresiva, matrizMes,
    arte, icono, iconos, irA, mostrar, enlaces, aparecer, seccionActiva, album, datosDe, agendar, reducido,
  };
})();
