/* ==========================================================================
   Universitario VM Handball · sitio.js — comportamiento de las páginas
   Sirve para las dos páginas: el inicio (index.html) y el plantel (plantel.html).
   Cada parte se arma solo si está en la página que se abrió.
   El contenido sale de datos.js (a través de base.js).
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB, esc = H.esc, ic = H.icono, EQ = H.EQUIPO, C = H.CONTACTO;

  /* Ilustraciones de ejemplo de los álbumes (cuando todavía no hay fotos) */
  const FONDOS = [['#1A237E', '#0F1655'], ['#2A38B0', '#131A4A'], ['#131A4A', '#1A237E'], ['#0F1655', '#2A38B0']];
  const POSES = ['salto', 'pique', 'arquero', 'pase', 'tiro', 'festejo'];
  const POSES_NOTA = ['tiro', 'pase', 'salto', 'pique', 'arquero'];
  const arteAlbum = (a, i) => {
    const k = i + a.seed;
    return {
      pose: i === 0 ? a.pose : POSES[k % POSES.length], seed: a.seed + i * 13, bg: FONDOS[k % FONDOS.length], scale: .84, ty: -3,
      /* Jugador rojo con líneas blancas o blanco con líneas rojas; la pelota, del color de las líneas */
      fg: k % 3 === 0 ? '#FFFFFF' : '#D32F2F', tr: k % 3 === 0 ? '#D32F2F' : '#FFFFFF', ln: 'rgba(255,255,255,.14)', speed: i % 4 === 1,
      label: `Ilustración ${i + 1} del álbum ${a.title}`,
    };
  };

  /* Posiciones en la cancha (ataque): el punto y su etiqueta. Los códigos son los de datos.js */
  const PUNTOS = [
    { cod: 'AR', x: 260, y: 44, lx: 260, ly: 82 },
    { cod: 'PI', x: 260, y: 168, lx: 260, ly: 206 },
    { cod: 'EI', x: 70, y: 60, lx: 92, ly: 100 },
    { cod: 'LI', x: 132, y: 236, lx: 132, ly: 276 },
    { cod: 'CE', x: 260, y: 290, lx: 260, ly: 330 },
    { cod: 'LD', x: 388, y: 236, lx: 388, ly: 276 },
    { cod: 'ED', x: 450, y: 60, lx: 428, ly: 100 },
  ];
  /* En la cancha, la etiqueta corta (la misma del plantel); en el mensaje, el nombre completo */
  const posCorta = (cod, rama) => cod === 'AR' && !rama ? 'Arquer@' : H.posicion(rama, cod);
  const POS_LARGA = {
    fem: { AR: 'Arquera', PI: 'Pivote', EI: 'Extrema izquierda', LI: 'Lateral izquierda', CE: 'Central', LD: 'Lateral derecha', ED: 'Extrema derecha' },
    masc: { AR: 'Arquero', PI: 'Pivote', EI: 'Extremo izquierdo', LI: 'Lateral izquierdo', CE: 'Central', LD: 'Lateral derecho', ED: 'Extremo derecho' },
  };
  const posLarga = (cod, rama) => cod === 'AR' && !rama ? 'Arquer@' : (POS_LARGA[rama] || POS_LARGA.masc)[cod] || '';

  const ramaCorta = r => ({ fem: 'Fem', masc: 'Masc' }[r]);
  /* Los dos equipos de un partido, el local primero. El "vs" va siempre con el rival,
     para que nuestro nombre entre entero en su renglón. */
  const equipos = p => p.local === false
    ? `<span>${esc(p.rival)} <small>vs</small></span> <span>${esc(EQ.corto)}</span>`
    : `<span>${esc(EQ.corto)}</span> <span><small>vs</small> ${esc(p.rival)}</span>`;
  const hora = e => e.time ? `${e.time} h` : 'Hora a confirmar';
  const torneoYFecha = e => e.comp.split(' · ').reverse().join(' · ');
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  /* "Mini, Infantiles y Cadetes" */
  const enumerar = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : (l[0] || '');
  const edadMinima = () => { const e = H.CATEGORIAS.map(c => c.desde).filter(n => n !== null); return e.length ? Math.min(...e) : null; };
  /* Repite la animación de "gota" del indicador de vidrio */
  const gota = el => { if (!el || H.reducido()) return; el.classList.remove('gota'); void el.offsetWidth; el.classList.add('gota'); };
  const sacudir = el => { el.classList.remove('error'); void el.offsetWidth; el.classList.add('error'); };

  function init(site) {
    const st = { rama: 'todos', y: H.HOY.getFullYear(), m: H.HOY.getMonth(), sel: null, todasLasNotas: false, cat: null, pos: '' };
    const $ = s => site.querySelector(s);
    const $$ = s => Array.from(site.querySelectorAll(s));
    const raiz = document.documentElement;
    H.iconos(site);
    H.enlaces(site);
    H.vidrio(site);
    $$('[data-year]').forEach(el => { el.textContent = H.HOY.getFullYear(); });
    $$('[data-sigla]').forEach(el => { el.textContent = EQ.sigla; });
    $$('[data-nombre]').forEach(el => { el.textContent = EQ.nombre; });
    $$('[data-universidad]').forEach(el => { el.textContent = EQ.universidad; });
    $$('[data-demo]').forEach(el => { el.hidden = !H.EJEMPLO; });
    const desde = edadMinima();

    /* Logo de arriba: el escudo y el nombre en dos renglones (la primera palabra grande, el resto abajo) */
    const [wm1, ...wm2] = EQ.nombre.split(/\s+/);
    $('[data-wm1]').textContent = wm1;
    $('[data-wm2]').textContent = wm2.join(' ');
    $('[data-wm2]').hidden = !wm2.length;
    $('.a-logo').setAttribute('aria-label', `${EQ.nombre}, ir al inicio`);
    const gigante = $('[data-gigante]');
    if (gigante) gigante.textContent = wm1.toUpperCase();
    /* Escudo: el de datos.js. Si no hay o el archivo no aparece, arriba queda una pelota y abajo nada */
    $$('[data-logo]').forEach(img => {
      const sinEscudo = () => { if (img.classList.contains('a-mark')) img.outerHTML = ic('volleyball', 'a-mark'); else img.remove(); };
      if (!EQ.logo) return sinEscudo();
      img.addEventListener('error', sinEscudo, { once: true });
      if (img.getAttribute('src') !== EQ.logo) img.src = EQ.logo;
      else if (img.complete && !img.naturalWidth) sinEscudo();
    });

    /* Portada: la bajada, y la jugadora que tira en la cancha (sin la pelota: la pelota es la que vuela) */
    const lead = $('[data-lead]');
    if (lead) lead.textContent = `Handball femenino y masculino en ${EQ.ciudad}${desde !== null ? `, desde los ${desde} años hasta Primera` : ''}. Para la primera práctica no hace falta saber jugar.`;
    const tirador = $('[data-tirador]');
    if (tirador) tirador.innerHTML = H.jugador('tiro', { x: 193.5, y: 270.4, k: 0.34, fg: '#D32F2F', tr: '#FFFFFF', sinPelota: true });
    /* Temporada y torneo: el del próximo partido o, si no hay, el del último */
    const conTorneo = [H.proximoPartido('todos'), ...H.EVENTOS.filter(e => e.type === 'partido').reverse()].find(e => e && e.torneo);
    $$('[data-temporada]').forEach(el => { el.textContent = `Temporada ${H.TEMPORADA}${conTorneo ? ' · ' + conTorneo.torneo : ''}`; });
    const artePlantel = $('[data-art="team"]');
    if (artePlantel) artePlantel.innerHTML = EQ.foto ? H.foto(EQ.foto, `Plantel de ${EQ.nombre}`)
      : H.arte({ pose: 'grupo', seed: 12, bg: ['#2A38B0', '#0F1655'], fg: '#D32F2F', tr: '#FFFFFF', ln: 'rgba(255,255,255,.16)', scale: .96, flip: false, tx: 0, ty: 1, label: 'Ilustración del plantel festejando' });

    /* ---- Barra de arriba: redes y modo claro ---- */
    const redes = () => [
      C.instagram && `<a href="${esc(C.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${ic('instagramLogo')}</a>`,
      C.facebook && `<a href="${esc(C.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${ic('facebookLogo')}</a>`,
    ].filter(Boolean).join('');
    $('[data-redes]').innerHTML = redes();
    /* Modo claro: se guarda en el navegador de cada persona. Sin elegir nada, la web es oscura */
    const botonTema = $('[data-boton-tema]');
    const mostrarTema = () => {
      const claro = raiz.dataset.tema === 'claro';
      botonTema.setAttribute('aria-pressed', String(claro));
      botonTema.title = claro ? 'Volver al modo oscuro' : 'Pasar al modo claro';
    };
    botonTema.addEventListener('click', () => {
      const claro = raiz.dataset.tema !== 'claro';
      if (claro) raiz.dataset.tema = 'claro'; else delete raiz.dataset.tema;
      try { localStorage.setItem('hb-tema', claro ? 'claro' : 'oscuro'); } catch (e) { /* navegador sin almacenamiento */ }
      mostrarTema();
    });
    mostrarTema();

    /* La barra es transparente sobre la portada y se vuelve una píldora de vidrio al bajar */
    const top = $('[data-top]'), titulo = $('.a-h1, .a-ph1');
    if (titulo && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => top.classList.toggle('solid', !en.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(titulo);
    else top.classList.add('solid');

    /* ---- Menú del teléfono: pantalla completa ---- */
    const burger = $('[data-burger]'), menu = $('[data-menu]');
    const menuAbierto = () => menu.classList.contains('abierto');
    const setMenu = abrir => {
      menu.classList.toggle('abierto', abrir);
      top.classList.toggle('menu-abierto', abrir);
      raiz.classList.toggle('sin-scroll', abrir);
      burger.setAttribute('aria-expanded', String(abrir));
      burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    };
    burger.addEventListener('click', () => setMenu(!menuAbierto()));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuAbierto()) { setMenu(false); burger.focus(); } });
    document.addEventListener('click', e => { if (menuAbierto() && !e.target.closest('[data-menu], [data-burger]')) setMenu(false); });

    /* Navegación de escritorio: marca la sección que se está viendo (los enlaces a la otra página no cambian) */
    const links = $$('.a-dnav a[href^="#"]');
    const PADRE = { proximos: 'fixture', 'primera-practica': 'categorias', jugadores: 'categorias', donde: 'sumate' };
    if (links.length) H.seccionActiva(site, sec => {
      const s = '#' + (PADRE[sec] || sec);
      links.forEach(a => { if (a.getAttribute('href') === s) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });

    /* ---- Selectores con indicador de vidrio (rama y categorías) ----
       El indicador se ubica detrás del botón elegido y se estira como una gota al cambiar */
    function moverInd(grupo, animar) {
      const ind = grupo.querySelector(':scope > .ind'), b = grupo.querySelector('[aria-checked="true"], [aria-selected="true"]');
      if (!ind || !b || !b.offsetWidth) return;
      const primeraVez = !ind.dataset.listo;
      if (primeraVez) ind.style.transition = 'none';
      ind.style.width = b.offsetWidth + 'px';
      ind.style.height = b.offsetHeight + 'px';
      ind.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
      if (primeraVez) { void ind.offsetWidth; ind.style.transition = ''; ind.dataset.listo = '1'; }
      if (animar) gota(ind);
    }
    /* Flechas del teclado: mueven la elección dentro del grupo (solo el elegido se alcanza con Tab) */
    function teclas(grupo, sel, elegir) {
      grupo.addEventListener('keydown', e => {
        const bs = Array.from(grupo.querySelectorAll(sel)), i = bs.indexOf(document.activeElement);
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        const j = i < 0 ? -1 : d !== undefined ? (i + d + bs.length) % bs.length : e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : -1;
        if (j < 0) return;
        e.preventDefault();
        elegir(bs[j]);
        bs[j].focus();
      });
    }

    /* Rama: los selectores del fixture, la galería y el plantel están sincronizados.
       Al filtrar cambia el largo del fixture y del plantel; para que la página no salte,
       queda fijo el selector que se tocó (o la sección que se está mirando). */
    const tope = () => parseFloat(getComputedStyle(site).getPropertyValue('--sticky-h')) || 0;
    const visible = el => el.getClientRects().length > 0;
    function marcarRama() {
      $$('[data-seg] [data-rama]').forEach(b => { const on = b.dataset.rama === st.rama; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    }
    function setRama(r, desde) {
      if (r === st.rama) return;
      let ancla = desde && desde.closest('[data-seg]');
      if (!ancla) $$('[data-sec]').forEach(s => { if (visible(s) && s.getBoundingClientRect().top <= tope() + 1) ancla = s; });
      const antes = ancla && ancla.getBoundingClientRect().top;
      st.rama = r;
      marcarRama();
      $$('[data-seg]').forEach(g => moverInd(g, true));
      calendario(); plantel(); plantelCategorias(); albumes();
      if (!ancla) return;
      const d = ancla.getBoundingClientRect().top - antes;
      if (Math.abs(d) >= 1) window.scrollTo(0, window.scrollY + d);
      /* Si la sección que se miraba quedó más corta y ya no se ve, se vuelve a su principio */
      if (ancla.dataset.sec && ancla.getBoundingClientRect().bottom < tope() + 120) H.irA(site, ancla.dataset.sec, true);
    }
    $$('[data-seg]').forEach(g => {
      g.addEventListener('click', e => { const b = e.target.closest('[data-rama]'); if (b) setRama(b.dataset.rama, b); });
      teclas(g, '[data-rama]', b => setRama(b.dataset.rama, b));
    });
    marcarRama();

    /* ---- Próximos partidos (inicio): femenino y masculino, cada uno con su cuenta regresiva ---- */
    const cajaProx = $('[data-proximos]');
    function tarjetaProx(r, p) {
      if (!p) return `<article class="a-pcard vidrio"><p class="a-pcard-r"><b>${H.ramaNombre(r)}</b></p><p class="a-pcard-none">Todavía no hay partidos programados. Mirá el fixture y seguinos en las redes.</p></article>`;
      const c = H.cuentaRegresiva(p), hoy = c.d === 0 && c.h === 0;
      const cd = hoy ? '<span><b>Hoy</b>se juega</span>'
        : `<span><b>${H.pad(c.d)}</b>${c.d === 1 ? 'día' : 'días'}</span><span><b>${H.pad(c.h)}</b>${c.h === 1 ? 'hora' : 'horas'}</span>`;
      const lv = p.local === null ? '' : p.local ? 'Local' : 'Visitante';
      return `<article class="a-pcard vidrio">
          <p class="a-pcard-r"><b>${H.ramaNombre(r)}</b><span>${esc(torneoYFecha(p))}</span></p>
          <h3 class="a-pcard-t">${equipos(p)}</h3>
          <ul class="a-pcard-m">
            <li>${ic('calendarBlank')}<span>${H.cap(H.fmt.largo(p.date))}</span></li>
            <li>${ic('clock')}<span>${hora(p)}</span></li>
            ${p.lugar || lv ? `<li>${ic('mapPin')}<span>${esc([p.lugar, lv].filter(Boolean).join(' · '))}</span></li>` : ''}
          </ul>
          <div class="a-pcard-pie">
            <div class="a-cd" role="timer" aria-label="${hoy ? 'Hoy se juega' : `Faltan ${c.d} ${c.d === 1 ? 'día' : 'días'} y ${c.h} ${c.h === 1 ? 'hora' : 'horas'}`}">${cd}</div>
            <button type="button" class="a-btn a-btn-blanco a-btn-chico" data-agendar="${p.id}">${ic('calendarPlus')}Agendar</button>
          </div>
        </article>`;
    }
    function proximos() {
      if (!cajaProx) return;
      const ps = ['fem', 'masc'].map(r => [r, H.proximoPartido(r)]);
      /* Solo se vuelve a dibujar si cambió algo (así no se pierde el foco del botón) */
      const clave = ps.map(([r, p]) => { if (!p) return r; const c = H.cuentaRegresiva(p); return `${r}${p.id}|${c.d}|${c.h}`; }).join(';');
      if (cajaProx.dataset.clave === clave) return;
      cajaProx.dataset.clave = clave;
      const enfocado = cajaProx.contains(document.activeElement) && document.activeElement.dataset.agendar;
      cajaProx.innerHTML = ps.some(([, p]) => p) ? ps.map(([r, p]) => tarjetaProx(r, p)).join('')
        : '<p class="a-pcard vidrio a-pcard-none">Todavía no hay partidos programados. Mirá el fixture y seguinos en las redes.</p>';
      if (enfocado) { const b = cajaProx.querySelector(`[data-agendar="${enfocado}"]`); if (b) b.focus({ preventScroll: true }); }
    }
    site.addEventListener('click', e => {
      const b = e.target.closest('[data-agendar]');
      if (b) H.agendar(H.EVENTOS.find(x => x.id === b.dataset.agendar));
    });

    /* ---- Fixture y calendario (inicio) ----
       La lista muestra lo que viene: los próximos partidos y actividades (el equipo pidió que sean 4).
       Tocar un día del calendario muestra lo de ese día, con el resultado de lo que ya se jugó;
       "Ver lo que viene", tocar el mismo día o uno vacío vuelve a la lista de siempre. */
    const PROXIMOS = 4;
    function tarjeta(e) {
      const d = e.date;
      let lado;
      if (e.type === 'evento') lado = `<span class="a-rama ambas">${esc(e.cat)}</span>`;
      else {
        const r = e.result;
        const res = r && (r.empate ? ['e', 'E', 'Empate'] : r.gano ? ['w', 'G', 'Ganado'] : ['l', 'P', 'Perdido']);
        lado = `<span class="a-rama ${e.rama}">${ramaCorta(e.rama)}</span>` + (r
          ? `<span class="a-res ${res[0]}"><span aria-hidden="true">${res[1]}</span><span class="a-sr">${res[2]}</span> ${r.nos}–${r.ellos}</span>`
          : e.local === null ? '' : `<span class="a-lv">${e.local ? 'Local' : 'Visitante'}</span>`);
      }
      return `<article class="a-match" data-day="${H.dayKey(d)}">
          <div class="a-match-date">${H.DIA3[d.getDay()]}<b>${d.getDate()}</b>${H.MES3[d.getMonth()]}</div>
          <div><p class="a-match-comp">${esc(torneoYFecha(e))}</p><h4>${e.type === 'partido' ? equipos(e) : esc(e.title)}</h4><p class="a-match-meta"><span>${ic('clock')}${hora(e)}</span>${e.lugar ? `<span>${ic('mapPin')}${esc(e.lugar)}</span>` : ''}</p></div>
          <div class="a-match-side">${lado}</div>
        </article>`;
    }

    const cajaCal = $('[data-cal]');
    const para = () => st.rama !== 'todos' ? ' para ' + H.ramaNombre(st.rama).toLowerCase() : '';
    /* La lista de al lado (abajo, en el teléfono): lo que viene, o lo del día elegido */
    function listaFixture() {
      const dia = st.sel ? H.eventosMes(st.y, st.m, st.rama).filter(e => H.dayKey(e.date) === st.sel) : [];
      if (!dia.length) st.sel = null;
      const evs = st.sel ? dia : H.proximos(st.rama, PROXIMOS);
      cajaCal.querySelector('.a-fx').innerHTML = `<p class="a-fx-k">${st.sel
        ? `<span>${H.cap(H.fmt.largo(dia[0].date))}</span><button type="button" data-ver-proximos>Ver lo que viene</button>`
        : '<span>Lo que viene</span>'}</p>${evs.length ? evs.map(tarjeta).join('') : `<p class="a-empty">No hay partidos programados${para()}.</p>`}`;
    }
    function calendario() {
      if (!cajaCal) return;
      const evs = H.eventosMes(st.y, st.m, st.rama);
      const porDia = {};
      evs.forEach(e => { (porDia[H.dayKey(e.date)] = porDia[H.dayKey(e.date)] || []).push(e); });
      /* Si el día elegido se quedó sin nada (por ejemplo, al cambiar de rama), se vuelve a lo que viene */
      if (st.sel && !porDia[st.sel]) st.sel = null;
      const celdas = H.matrizMes(st.y, st.m).flat().map(c => {
        const k = H.dayKey(c.date), es = c.enMes ? (porDia[k] || []) : [];
        const partido = es.some(e => e.type === 'partido'), evento = es.some(e => e.type === 'evento');
        const cls = ['a-d', c.enMes ? '' : 'out', partido ? 'match' : evento ? 'ev' : '', c.hoy ? 'today' : '', st.sel === k ? 'sel' : ''].filter(Boolean).join(' ');
        const mk = es.length ? `<span class="mk">${es.map(() => '<i></i>').join('')}</span>` : '';
        const label = H.fmt.largo(c.date) + (c.hoy ? ', hoy' : '') + (es.length ? `, ${es.length} ${es.length > 1 ? 'actividades' : 'actividad'}` : '');
        return `<button type="button" class="${cls}" data-day="${k}" aria-label="${label}"${es.length ? '' : ' tabindex="-1"'}><span>${c.date.getDate()}</span>${mk}</button>`;
      }).join('');
      /* Mes vacío: se avisa abajo de la grilla y se ofrece saltar a lo próximo que haya */
      const prox = !evs.length && H.proximoEvento(new Date(st.y, st.m + 1, 1), st.rama);
      const vacio = evs.length ? '' : `<div class="a-empty a-cal-vacio"><p>No hay partidos este mes${para()}.</p>${prox
        ? `<button type="button" data-ir-mes="${prox.date.getFullYear()}-${prox.date.getMonth()}" data-dia="${H.dayKey(prox.date)}">Lo próximo: ${H.fmt.corto(prox.date)} · ${esc(prox.title)} ${ic('arrowRight')}</button>` : ''}</div>`;
      cajaCal.innerHTML = `
        <div class="a-cal-side">
          <div class="a-cal-head">
            <button type="button" class="a-sq" data-mes="-1" aria-label="Mes anterior">${ic('caretLeft')}</button>
            <h3 class="a-cal-title" aria-live="polite">${H.cap(H.MESES[st.m])} <span>${st.y}</span></h3>
            <button type="button" class="a-sq" data-mes="1" aria-label="Mes siguiente">${ic('caretRight')}</button>
          </div>
          <div class="a-grid">${H.LETRAS.map(l => `<span class="a-wd" aria-hidden="true">${l}</span>`).join('')}${celdas}</div>
          <p class="a-legend"><span><i class="k-match"></i>Partido</span><span><i class="k-ev"></i>Actividad</span><span><i class="k-today"></i>Hoy</span><button type="button" data-hoy>Volver a hoy</button></p>${vacio}
        </div>
        <div class="a-fx"></div>`;
      listaFixture();
    }
    /* Al redibujar, el foco vuelve al botón equivalente (si sigue estando), sin mover la página */
    const enfocar = sel => { const b = cajaCal.querySelector(sel); if (b) b.focus({ preventScroll: true }); };
    if (cajaCal) cajaCal.addEventListener('click', e => {
      const nav = e.target.closest('[data-mes]');
      if (nav) {
        const d = new Date(st.y, st.m + +nav.dataset.mes, 1);
        st.y = d.getFullYear(); st.m = d.getMonth(); st.sel = null;
        calendario();
        return enfocar(`[data-mes="${nav.dataset.mes}"]`);
      }
      const salto = e.target.closest('[data-ir-mes]');
      if (salto) {
        const [y, m] = salto.dataset.irMes.split('-').map(Number);
        st.y = y; st.m = m; st.sel = null;
        calendario();
        return enfocar(`.a-d[data-day="${salto.dataset.dia}"]`);
      }
      if (e.target.closest('[data-hoy]')) { st.y = H.HOY.getFullYear(); st.m = H.HOY.getMonth(); st.sel = null; calendario(); return enfocar('[data-hoy]'); }
      const volver = e.target.closest('[data-ver-proximos]');
      const dia = volver ? cajaCal.querySelector('.a-d.sel') : e.target.closest('.a-d');
      if (!dia || dia.classList.contains('out')) return;
      /* Un día con partidos o actividades muestra lo suyo; tocarlo de nuevo, o tocar uno vacío, vuelve a lo que viene */
      const tiene = dia.classList.contains('match') || dia.classList.contains('ev');
      const k = !volver && tiene && st.sel !== dia.dataset.day ? dia.dataset.day : null;
      if (k === st.sel) return;
      st.sel = k;
      cajaCal.querySelectorAll('.a-d.sel').forEach(x => x.classList.remove('sel'));
      if (k) dia.classList.add('sel');
      listaFixture();
      if (volver) return dia.focus({ preventScroll: true });
      /* En el teléfono la lista queda abajo de la grilla: llevamos la vista hasta ella */
      if (k && window.innerWidth < 820) H.mostrar(site, cajaCal.querySelector('.a-fx'), 64);
    });

    /* ---- Categorías (inicio): buscador por año de nacimiento y pestañas ---- */
    const tabs = $('[data-tabs]'), ficha = $('[data-ficha]');
    const GRUPOS = H.CATEGORIAS.concat([{ id: 'primera', nombre: 'Primera', primera: true }]);
    function pintarFicha(animar) {
      if (!ficha) return;
      const g = GRUPOS.find(x => x.id === st.cat) || GRUPOS[0];
      st.cat = g.id;
      tabs.querySelectorAll('[role="tab"]').forEach(b => { const on = b.dataset.cat === g.id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      ficha.setAttribute('aria-labelledby', 'tab-' + g.id);
      moverInd(tabs, animar);
      const pl = g.primera ? H.PLANTEL : g.plantel, nf = pl.fem.length, nm = pl.masc.length;
      const cuando = g.primera
        ? [H.ENTRENA.femenino && `Femenino: ${H.ENTRENA.femenino}`, H.ENTRENA.masculino && `Masculino: ${H.ENTRENA.masculino}`].filter(Boolean).map(esc).join('<br>')
        : esc(g.horario);
      const que = g.primera ? 'El equipo mayor: el que juega los partidos del fixture.' : g.descripcion;
      const plantelTx = nf || nm
        ? `<a href="plantel.html#${g.primera ? 'primera' : g.id}">${[nf && cuantos(nf, 'jugadora', 'jugadoras'), nm && cuantos(nm, 'jugador', 'jugadores')].filter(Boolean).join(' y ')}</a>`
        : 'Pronto vas a poder verlo en la web.';
      const anios = H.nacidos(g.primera ? null : g), edades = g.primera ? 'Femenino y masculino' : g.edades;
      ficha.innerHTML = `
        <div>
          <h3 class="a-ficha-n">${esc(g.nombre)}</h3>
          ${anios ? `<p class="a-ficha-a">${esc(anios)}</p>` : ''}
          ${edades ? `<p class="a-ficha-e">${esc(edades)}</p>` : ''}
          <a class="a-mas" href="#sumate">Quiero ir a una práctica ${ic('arrowRight')}</a>
        </div>
        <ul class="a-datos">
          <li><span class="a-chip-ic">${ic('clock')}</span><div><b>Cuándo entrenan</b><span>${cuando || 'Te pasamos el día y la hora por WhatsApp.'}</span></div></li>
          ${que ? `<li><span class="a-chip-ic">${ic('target')}</span><div><b>Qué hacen</b><span>${esc(que)}</span></div></li>` : ''}
          <li><span class="a-chip-ic">${ic('usersThree')}</span><div><b>Plantel</b><span>${plantelTx}</span></div></li>
        </ul>`;
      if (animar && !H.reducido()) { ficha.classList.remove('a-swap'); void ficha.offsetWidth; ficha.classList.add('a-swap'); }
    }
    if (tabs) {
      tabs.closest('[data-sec]').hidden = !H.CATEGORIAS.length;
      ficha.id = 'ficha';
      tabs.insertAdjacentHTML('beforeend', GRUPOS.map(g => `<button type="button" role="tab" id="tab-${g.id}" data-cat="${g.id}" aria-controls="ficha" aria-selected="false" tabindex="-1">${esc(g.nombre)}</button>`).join(''));
      tabs.addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b && b.dataset.cat !== st.cat) { st.cat = b.dataset.cat; pintarFicha(true); } });
      teclas(tabs, '[role="tab"]', b => { if (b.dataset.cat !== st.cat) { st.cat = b.dataset.cat; pintarFicha(true); } });
      const nota = $('[data-cat-nota]');
      nota.textContent = `Las categorías van por año de nacimiento (temporada ${H.TEMPORADA}).${H.EJEMPLO && H.CATEGORIAS.some(c => c.horario) ? ' Los horarios son de muestra hasta que el club los confirme.' : ''}`;
    }
    /* Qué categoría le toca a un año: lo usan el buscador y el formulario */
    const masChica = H.CATEGORIAS.filter(c => c.desde !== null).sort((a, b) => a.desde - b.desde)[0];
    const textoChico = () => masChica ? `Todavía es chic@ para ${masChica.nombre}, que arranca a los ${masChica.desde} años. Escribinos igual y te contamos.` : 'Escribinos y te contamos.';
    const anio = $('[data-anio]'), res = $('[data-res]');
    if (anio) anio.addEventListener('input', () => {
      const v = anio.value.replace(/\D/g, '').slice(0, 4);
      if (anio.value !== v) anio.value = v;
      res.classList.remove('ok');
      if (v.length < 4) { res.textContent = 'O tocá la categoría.'; return; }
      const c = H.categoriaDeAnio(v);
      if (c === 'chico') { res.textContent = textoChico(); return; }
      if (!c) { res.textContent = 'Revisá el año: no lo encontramos.'; return; }
      const g = c === 'primera' ? GRUPOS[GRUPOS.length - 1] : c;
      if (st.cat !== g.id) { st.cat = g.id; pintarFicha(true); }
      res.classList.add('ok');
      res.textContent = `Entrenás en ${g.nombre}.`;
      /* El año ya queda puesto en el formulario de abajo */
      if (form) { form.elements.anio.value = v; armar(); }
    });

    /* ---- ¿Ya jugás? Tocar una posición la suma al mensaje (inicio) ---- */
    const pts = $('[data-pts]'), posSel = $('[data-pos-sel]');
    function pintarPos() {
      if (!pts) return;
      const rama = ramaForm();
      pts.innerHTML = PUNTOS.map(p => `<g class="pt" tabindex="0" role="button" data-cod="${p.cod}" aria-label="${posCorta(p.cod, rama)}" aria-pressed="${st.pos === p.cod}">
          <rect x="${p.x - 48}" y="${p.y - 30}" width="96" height="${p.ly - p.y + 38}" fill="transparent"/>
          <circle class="halo" cx="${p.x}" cy="${p.y}" r="20"/>
          <circle class="dot" cx="${p.x}" cy="${p.y}" r="12" fill="${p.cod === 'AR' ? '#FFFFFF' : '#D32F2F'}" stroke="#FFFFFF" stroke-width="3"/>
          <text x="${p.lx}" y="${p.ly}" text-anchor="middle">${posCorta(p.cod, rama)}</text></g>`).join('');
      posSel.textContent = st.pos ? `Elegiste ${posLarga(st.pos, rama).toLowerCase()}. Ya quedó en tu mensaje.` : '';
    }
    function elegirPos(cod) {
      st.pos = cod;
      if (form) {
        form.querySelector('input[name="jugo"][value="si"]').checked = true;
        marcarRadios('jugo');
        form.elements.pos.value = cod;
        armar();
      }
      pintarPos();
    }
    if (pts) {
      pts.addEventListener('click', e => { const g = e.target.closest('.pt'); if (g) elegirPos(g.dataset.cod); });
      pts.addEventListener('keydown', e => {
        const g = e.target.closest('.pt');
        if (!g || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        elegirPos(g.dataset.cod);
        pts.querySelector(`.pt[data-cod="${g.dataset.cod}"]`).focus();
      });
    }

    /* ---- Sumate: el formulario arma el mensaje de WhatsApp (inicio) ---- */
    const form = $('[data-form]');
    function ramaForm() { const r = form && form.querySelector('input[name="rama"]:checked'); return r ? r.value : ''; }
    function marcarRadios(name) {
      const g = form.querySelector(`[data-radios="${name}"]`), i = Array.from(g.querySelectorAll('input')).findIndex(x => x.checked);
      if (i < 0) g.removeAttribute('data-elegido'); else g.dataset.elegido = i;
    }
    function opcionesPos() {
      const rama = ramaForm(), sel = form.elements.pos;
      sel.innerHTML = '<option value="">Elegí una</option>' + PUNTOS.map(p => `<option value="${p.cod}">${posLarga(p.cod, rama)}</option>`).join('');
      sel.value = st.pos;
    }
    function mensaje() {
      const f = form.elements, nombre = f.nombre.value.trim(), y = f.anio.value.trim(), rama = ramaForm();
      const jugo = form.querySelector('input[name="jugo"]:checked').value === 'si';
      const c = H.categoriaDeAnio(y);
      const l = [`¡Hola! Quiero ir a una práctica de ${EQ.nombre}.`];
      if (nombre) l.push(`Nombre: ${nombre}`);
      if (y) l.push(`Año de nacimiento: ${y}${c && c !== 'chico' ? ` (${c === 'primera' ? 'Primera' : c.nombre})` : ''}`);
      if (rama) l.push(`Rama: ${H.ramaNombre(rama)}`);
      l.push(jugo ? `Ya juega handball${st.pos ? `, de ${posLarga(st.pos, rama).toLowerCase()}` : ''}` : 'Nunca jugó, arranca de cero');
      l.push('¿Qué día puedo ir?');
      return l.join('\n');
    }
    function armar() {
      if (!form) return;
      const jugo = form.querySelector('input[name="jugo"]:checked').value === 'si';
      form.querySelector('[data-caja-pos]').classList.toggle('on', jugo);
      form.querySelector('[data-prev]').textContent = mensaje();
      const y = form.elements.anio.value, c = H.categoriaDeAnio(y), nota = form.querySelector('[data-f-cat]');
      nota.textContent = y.length < 4 ? '' : c === 'chico' ? 'Todavía es chic@ para entrenar. Mandá el mensaje igual.' : !c ? 'Revisá el año.'
        : `Entrena en ${c === 'primera' ? 'Primera' : c.nombre}.`;
    }
    if (form) {
      const destino = C.whatsapp ? 'whatsapp' : C.email ? 'email' : null;
      const aviso = form.querySelector('[data-aviso]');
      const avisar = (tipo, txt) => {
        aviso.hidden = false;
        aviso.className = 'a-aviso ' + tipo;
        aviso.innerHTML = ic(tipo === 'mal' ? 'warningCircle' : 'checkCircle') + `<span>${esc(txt)}</span>`;
      };
      if (destino === 'email') {
        form.querySelector('.a-prev .ic').outerHTML = ic('envelopeSimple');
        form.querySelector('[type="submit"]').innerHTML = `${ic('envelopeSimple')}<span data-enviar>Mandar por correo</span>`;
        const intro = $('[data-sum-intro]');
        if (intro) intro.textContent = 'Completá esto y te armamos el mensaje para mandarnos por correo. Te contestamos con el día y la hora para que vengas.';
      }
      form.querySelector('[data-form-nota]').textContent = destino === 'whatsapp' ? 'Se abre WhatsApp con el mensaje listo: solo tenés que mandarlo. No guardamos tus datos.'
        : destino === 'email' ? 'Se abre tu correo con el mensaje listo: solo tenés que mandarlo. No guardamos tus datos.'
        : 'Formulario de prueba: todavía no manda el mensaje.';
      form.addEventListener('input', e => {
        const t = e.target;
        if (t.name === 'anio') { const v = t.value.replace(/\D/g, '').slice(0, 4); if (v !== t.value) t.value = v; }
        if (t.name === 'nombre') t.classList.remove('error');
        if (t.name === 'pos') { st.pos = t.value; pintarPos(); }
        if (!aviso.hidden && aviso.classList.contains('mal')) aviso.hidden = true;
        armar();
      });
      form.addEventListener('change', e => {
        const t = e.target;
        if (t.name === 'rama' || t.name === 'jugo') {
          marcarRadios(t.name);
          gota(form.querySelector(`[data-radios="${t.name}"] .ind`));
          if (t.name === 'rama') { form.querySelector('[data-radios="rama"]').classList.remove('error'); opcionesPos(); pintarPos(); }
          /* "Nunca jugó": la posición elegida se borra */
          if (t.name === 'jugo' && t.value === 'no' && st.pos) { st.pos = ''; form.elements.pos.value = ''; pintarPos(); }
          if (!aviso.hidden && aviso.classList.contains('mal')) aviso.hidden = true;
        }
        armar();
      });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const nombre = form.elements.nombre;
        if (!nombre.value.trim()) { sacudir(nombre); avisar('mal', 'Poné el nombre, así sabemos a quién esperamos.'); nombre.focus(); return; }
        if (!ramaForm()) { sacudir(form.querySelector('[data-radios="rama"]')); avisar('mal', 'Elegí la rama: femenino o masculino.'); form.querySelector('input[name="rama"]').focus(); return; }
        const txt = mensaje();
        if (destino === 'whatsapp') {
          const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(txt)}`;
          const w = window.open(url, '_blank');
          if (w) w.opener = null; else location.href = url;
          avisar('bien', 'Listo, se abrió WhatsApp con tu mensaje. Mandalo y te respondemos con el día y la hora.');
        } else if (destino === 'email') {
          location.href = `mailto:${C.email}?subject=${encodeURIComponent('Quiero ir a una práctica')}&body=${encodeURIComponent(txt)}`;
          avisar('bien', 'Listo, se abrió tu correo con el mensaje. Mandalo y te respondemos con el día y la hora.');
        } else avisar('mal', 'Versión de prueba: falta cargar el WhatsApp del club. Este es el mensaje que se va a mandar.');
      });
      opcionesPos();
      marcarRadios('rama'); marcarRadios('jugo');
      armar();
    }

    /* Horarios y lugar, al lado del formulario */
    const entrena = $('[data-entrena]');
    if (entrena) {
      const info = [
        H.CATEGORIAS.length && ['usersThree', `${desde !== null ? `Desde los ${desde} años` : 'Todas las edades'}: ${enumerar([...H.CATEGORIAS.map(c => esc(c.nombre)), 'Primera'])}`],
        H.ENTRENA.femenino && ['clock', `<b>Primera femenina:</b> ${esc(H.ENTRENA.femenino)}`],
        H.ENTRENA.masculino && ['clock', `<b>Primera masculina:</b> ${esc(H.ENTRENA.masculino)}`],
        H.ENTRENA.lugar && ['mapPin', esc(H.ENTRENA.lugar)],
      ].filter(Boolean);
      entrena.innerHTML = info.map(([i, t]) => `<li>${ic(i)}<span>${t}</span></li>`).join('');
      entrena.hidden = !info.length;
    }

    /* ---- Familias: preguntas frecuentes (inicio) ---- */
    const faq = $('[data-faq]');
    if (faq) {
      faq.closest('[data-sec]').hidden = !H.PREGUNTAS.length;
      faq.innerHTML = H.PREGUNTAS.map((q, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q.pregunta)}<span class="a-mas-ic" aria-hidden="true"></span></summary><p>${esc(q.respuesta)}</p></details>`).join('');
      $('[data-faq-nota]').hidden = !H.EJEMPLO;
    }

    /* ---- Dónde entrenamos y contacto (inicio) ---- */
    const cajaContacto = $('[data-contacto]');
    if (cajaContacto) {
      const usuario = url => { const m = /^https?:\/\/[^/]+\/([^/?#]+)/.exec(url); return m ? m[1] : url; };
      const items = [
        H.ENTRENA.lugar && ['mapPin', 'Lugar', esc(H.ENTRENA.lugar + (EQ.ciudad ? `, ${EQ.ciudad}` : ''))],
        C.whatsapp && ['whatsappLogo', 'WhatsApp', `<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">Escribinos por WhatsApp</a>`],
        C.instagram && ['instagramLogo', 'Instagram', `<a href="${esc(C.instagram)}" target="_blank" rel="noopener">@${esc(usuario(C.instagram))}</a>`],
        C.facebook && ['facebookLogo', 'Facebook', `<a href="${esc(C.facebook)}" target="_blank" rel="noopener">${esc(usuario(C.facebook))}</a>`],
        C.email && ['envelopeSimple', 'Correo', `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>`],
      ].filter(Boolean);
      cajaContacto.innerHTML = items.map(([i, k, v]) => `<li><span class="a-chip-ic">${ic(i)}</span><div><b>${k}</b><span>${v}</span></div></li>`).join('');
      cajaContacto.parentElement.hidden = !items.length;
      const enCiudad = EQ.ciudad && !EQ.universidad.includes(EQ.ciudad) ? `, en ${esc(EQ.ciudad)}` : '';
      $('[data-club]').innerHTML = `Somos el equipo de handball de la ${esc(EQ.universidad)}${enCiudad}. Hay lugar para quien nunca jugó y para quien ya viene jugando.`
        + ` <a class="a-mas" href="plantel.html">Conocé el plantel ${ic('arrowRight')}</a>`;
    }

    /* ---- Novedades (inicio) ---- */
    const arteNota = (n, i, extra) => n.foto ? H.foto(n.foto, n.title)
      : H.arte(Object.assign({ pose: POSES_NOTA[i % POSES_NOTA.length], seed: 21 + i * 7 }, extra));
    const cajaNotas = $('[data-news]');
    function novedades() {
      if (!cajaNotas) return;
      if (!H.NOTICIAS.length) { cajaNotas.innerHTML = '<p class="a-empty">Pronto vas a encontrar acá las novedades del equipo.</p>'; return; }
      const [f, ...resto] = H.NOTICIAS;
      const visibles = st.todasLasNotas ? resto : resto.slice(0, 4);
      const destino = n => n.enlace ? ` href="${esc(n.enlace)}" target="_blank" rel="noopener"` : '';
      cajaNotas.innerHTML = `
        <article class="a-feat">
          <div class="a-feat-art">${arteNota(f, 0, { bg: ['#2A38B0', '#0F1655'], fg: '#FFFFFF', tr: '#D32F2F', ln: 'rgba(255,255,255,.16)', speed: true, scale: 0.86, ty: 1, label: 'Ilustración de la nota: ' + f.title })}</div>
          <div class="a-feat-body">
            <h3>${f.enlace ? `<a${destino(f)}>${esc(f.title)}</a>` : esc(f.title)}</h3>
            ${f.bajada ? `<p>${esc(f.bajada)}</p>` : ''}
            <p class="a-meta"><b>${esc(f.cat)}</b> · <time datetime="${H.dayKey(f.date)}">${H.fmt.hace(f.date)}</time></p>
          </div>
        </article>
        <div>
          ${resto.length ? `<ul class="a-news-list">${visibles.map(n => {
            const cuerpo = `<time datetime="${H.dayKey(n.date)}"><b>${n.date.getDate()}</b>${H.MES3[n.date.getMonth()]}</time><div><h4>${esc(n.title)}</h4><span>${esc(n.cat)}</span></div>`;
            return n.enlace ? `<li><a class="a-news-in"${destino(n)}>${cuerpo}${ic('arrowSquareOut')}</a></li>` : `<li><div class="a-news-in">${cuerpo}</div></li>`;
          }).join('')}</ul>` : ''}
          ${resto.length > 4 ? `<button type="button" class="a-more" data-mas-notas aria-expanded="${st.todasLasNotas}">${st.todasLasNotas ? 'Ver menos' : `Ver todas las novedades (${H.NOTICIAS.length}) ${ic('arrowRight')}`}</button>`
            : C.instagram ? `<a class="a-more" href="${esc(C.instagram)}" target="_blank" rel="noopener">Más en Instagram ${ic('arrowRight')}</a>` : ''}
        </div>`;
    }
    if (cajaNotas) cajaNotas.addEventListener('click', e => {
      if (!e.target.closest('[data-mas-notas]')) return;
      st.todasLasNotas = !st.todasLasNotas; novedades();
      $('[data-mas-notas]').focus({ preventScroll: true });
    });

    /* ---- Galería (inicio) ---- */
    const carril = $('[data-albums]'), slide = $('[data-slide]');
    function albumes() {
      if (!carril) return;
      const lista = H.ALBUMES.filter(a => st.rama === 'todos' || a.rama === 'ambas' || a.rama === st.rama);
      carril.innerHTML = lista.length ? lista.map(a => `
        <button type="button" class="a-album" data-album="${a.id}" aria-label="Abrir el álbum ${esc(a.title)}, ${a.n} fotos">
          ${a.fotos.length ? H.foto(a.fotos[0], '') : H.arte(arteAlbum(a, 0))}
          <span class="a-rama ${a.rama}">${H.ramaNombre(a.rama)}</span>
          <span class="a-album-ov">
            ${a.kicker ? `<span class="a-album-k">${esc(a.kicker)}</span>` : ''}
            <span class="a-album-t">${esc(a.title)}</span>
            <span class="a-album-m"><span>${H.cap(H.fmt.corto(a.date))} · ${a.n} fotos</span><b>Ver ${ic('arrowRight')}</b></span>
          </span>
        </button>`).join('') : '<p class="a-empty">Pronto vas a encontrar acá las fotos de los partidos.</p>';
      carril.scrollLeft = 0;
      flechas();
    }
    /* Flechas del carrusel (se ven solo con mouse): avanzan de a tantos álbumes como entran en pantalla */
    const [atras, adelante] = slide ? slide.querySelectorAll('[data-desliza]') : [];
    function flechas() {
      if (!carril) return;
      const max = carril.scrollWidth - carril.clientWidth;
      slide.hidden = max < 4;
      atras.disabled = carril.scrollLeft < 4;
      adelante.disabled = carril.scrollLeft > max - 4;
    }
    if (carril) {
      carril.addEventListener('click', e => {
        const b = e.target.closest('[data-album]');
        if (b) H.album(H.ALBUMES.find(x => x.id === b.dataset.album), 'a', arteAlbum, b);
      });
      slide.addEventListener('click', e => {
        const b = e.target.closest('[data-desliza]'), [a1, a2] = carril.querySelectorAll('.a-album');
        if (!b || !a2) return;
        const paso = a2.offsetLeft - a1.offsetLeft;
        const entran = Math.max(1, Math.floor((carril.clientWidth - 2 * parseFloat(getComputedStyle(carril).paddingLeft) + 12) / paso));
        carril.scrollBy({ left: +b.dataset.desliza * entran * paso, behavior: H.reducido() ? 'auto' : 'smooth' });
      });
      let rafFlechas = 0;
      carril.addEventListener('scroll', () => { if (!rafFlechas) rafFlechas = requestAnimationFrame(() => { rafFlechas = 0; flechas(); }); }, { passive: true });
      window.addEventListener('resize', flechas);
    }

    /* ---- Plantel de primera y categorías inferiores (página del plantel) ---- */
    const jugadores = (r, lista) => lista.map(j => `
            <article class="a-pl">${j.num ? `<b class="a-pl-n" aria-hidden="true">${esc(j.num)}</b>` : ''}<p class="a-pl-f">${esc(j.nombre)}${j.num ? ' · ' + esc(j.num) : ''}</p><p class="a-pl-l">${esc(j.apellido)}</p>${j.pos ? `<p class="a-pl-p">${H.posicion(r, j.pos)}</p>` : ''}</article>`).join('');
    const bloque = (titulo, r, lista, staff) => `
        <div class="a-squad">
          <h3 class="a-squad-t">${titulo} <span>${cuantos(lista.length, r === 'fem' ? 'jugadora' : 'jugador', r === 'fem' ? 'jugadoras' : 'jugadores')}</span></h3>
          <div class="a-players">${jugadores(r, lista)}
          </div>
          ${staff.length ? `<div class="a-staff">${staff.map(s => `<p>${esc(s.nombre)}<span>${esc(s.rol)}</span></p>`).join('')}</div>` : ''}
        </div>`;
    const ramasVisibles = () => st.rama === 'todos' ? ['fem', 'masc'] : [st.rama];
    function plantel() {
      const box = $('[data-roster]');
      if (!box) return;
      const ramas = ramasVisibles().filter(r => H.PLANTEL[r].length || H.CUERPO_TECNICO[r].length);
      box.innerHTML = ramas.length ? ramas.map(r => bloque(H.ramaNombre(r), r, H.PLANTEL[r], H.CUERPO_TECNICO[r])).join('')
        : '<p class="a-empty">Pronto vas a encontrar acá el plantel.</p>';
    }
    function categorias() {
      const box = $('[data-cats]');
      if (!box) return;
      box.closest('[data-sec]').hidden = !H.CATEGORIAS.length;
      box.innerHTML = H.CATEGORIAS.map(c => {
        const n = { fem: c.plantel.fem.length, masc: c.plantel.masc.length };
        const estado = [n.fem && cuantos(n.fem, 'jugadora', 'jugadoras'), n.masc && cuantos(n.masc, 'jugador', 'jugadores')].filter(Boolean).join(' · ');
        const anios = H.nacidos(c);
        return `<article class="a-cat"><h3>${esc(c.nombre)}</h3>${c.edades || anios
          ? `<p class="a-cat-ed">${c.edades ? `<b>${esc(c.edades)}</b>` : ''}${anios ? `<span>${anios}</span>` : ''}</p>` : ''}${estado
          ? `<a class="a-cat-pl" href="#${c.id}">${estado} ${ic('arrowRight')}</a>` : '<p class="a-cat-pl">Plantel: pronto</p>'}</article>`;
      }).join('');
    }
    /* Cuando una categoría tenga cargado su plantel, se muestra abajo de las tarjetas */
    function plantelCategorias() {
      const box = $('[data-cat-roster]');
      if (!box) return;
      box.innerHTML = H.CATEGORIAS.map(c => {
        const ramas = ramasVisibles().filter(r => c.plantel[r].length);
        return ramas.length ? `<div class="a-cat-squad" id="${c.id}" data-sec="${c.id}">${ramas.map(r => bloque(`${esc(c.nombre)} · ${H.ramaNombre(r)}`, r, c.plantel[r], [])).join('')}</div>` : '';
      }).join('');
    }
    function estadisticas() {
      const box = $('[data-stats]');
      if (!box) return;
      const planteles = [H.PLANTEL, ...H.CATEGORIAS.map(c => c.plantel)];
      const nf = planteles.reduce((n, p) => n + p.fem.length, 0), nm = planteles.reduce((n, p) => n + p.masc.length, 0), total = nf + nm;
      const ramas = (nf ? 1 : 0) + (nm ? 1 : 0);
      const datos = [[total, total === 1 ? 'jugador@' : nf && nm ? 'jugador@s' : nf ? 'jugadoras' : 'jugadores'], H.CATEGORIAS.length
        ? [H.CATEGORIAS.length + 1, 'categorías'] : [ramas, ramas === 1 ? 'rama' : 'ramas']];
      if (H.ENTRENA.porSemana) datos.push([H.ENTRENA.porSemana, 'prácticas por semana']);
      box.innerHTML = total ? datos.map(([n, t]) => `<div><b>${esc(n)}</b><span>${t}</span></div>`).join('') : '';
      box.style.gridTemplateColumns = `repeat(${datos.length}, 1fr)`;
    }
    /* Textos que dependen de las categorías: el de arriba del plantel y el del final */
    const intro = $('[data-plantel-intro]');
    if (intro) intro.textContent = H.CATEGORIAS.length
      ? `Primera femenina y masculina, y categorías inferiores${desde !== null ? ` desde los ${desde} años` : ''}.`
      : 'Jugadoras, jugadores y cuerpo técnico de primera.';
    const lugar = $('[data-lugar-edad]');
    if (lugar) lugar.textContent = desde !== null ? `Hay lugar desde los ${desde} años y no hace falta experiencia.` : 'No hace falta experiencia.';

    /* ---- Redes del pie ---- */
    $('[data-social]').innerHTML = [
      redes(),
      C.email && `<a href="mailto:${esc(C.email)}" aria-label="Correo">${ic('envelopeSimple')}</a>`,
      C.whatsapp && `<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('whatsappLogo')}</a>`,
    ].filter(Boolean).join('');

    novedades(); proximos(); calendario(); pintarFicha(false); pintarPos(); plantel(); categorias(); plantelCategorias(); estadisticas(); albumes();

    /* Los enlaces a secciones que quedaron ocultas (sin datos) no se muestran */
    $$('.a-dnav a[href^="#"], .a-menu a[href^="#"]').forEach(a => { const s = $(`[data-sec="${a.getAttribute('href').slice(1)}"]`); if (s && s.hidden) a.hidden = true; });

    /* Los indicadores se vuelven a ubicar si cambia el ancho o terminan de llegar las letras */
    const grupos = $$('[data-seg], [data-tabs]');
    const recolocar = () => grupos.forEach(g => moverInd(g, false));
    recolocar();
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(recolocar); grupos.forEach(g => ro.observe(g)); }
    else window.addEventListener('resize', recolocar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(recolocar);

    /* ---- Barra de acción del teléfono: aparece después de la portada y se esconde en el formulario y el pie ---- */
    const barra = $('[data-barra]');
    if (barra && 'IntersectionObserver' in window) {
      const est = { paso: false, form: false, pie: new Set() }, enlace = barra.querySelector('a');
      const ver = () => {
        const on = est.paso && !est.form && !est.pie.size;
        barra.classList.toggle('ver', on);
        enlace.tabIndex = on ? 0 : -1;
      };
      const inicio = $('.a-hero [data-cta]') || $('.a-phero');
      const destinoForm = $('#sumate') || $('.a-fin');
      if (inicio) new IntersectionObserver(([en]) => { est.paso = !en.isIntersecting && en.boundingClientRect.top < 0; ver(); }).observe(inicio);
      if (destinoForm) new IntersectionObserver(([en]) => { est.form = en.isIntersecting; ver(); }, { rootMargin: '0px 0px -20% 0px' }).observe(destinoForm);
      const pie = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting) est.pie.add(en.target); else est.pie.delete(en.target); }); ver(); });
      $$('.a-gigante, .a-foot').forEach(el => pie.observe(el));
    }

    H.seccionInicial(site);
    /* La cuenta regresiva se actualiza sola si la página queda abierta */
    if (cajaProx) setInterval(proximos, 60 * 1000);
  }

  document.querySelectorAll('.site-a').forEach(init);
})();
