/* ==========================================================================
   Universitario VM Handball · sitio.js — comportamiento de las páginas (estilo Contraataque)
   Sirve para las dos páginas: el inicio (index.html) y el plantel (plantel.html).
   Cada parte se arma solo si está en la página que se abrió.
   Un interruptor general (arriba) filtra fixture, plantel y fotos por rama.
   El contenido sale de datos.js (a través de base.js).
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB, esc = H.esc, EQ = H.EQUIPO, C = H.CONTACTO;

  /* Ilustraciones de ejemplo de los álbumes (cuando todavía no hay fotos) */
  const FONDOS = [['#16275e', '#081230'], ['#1c2f6e', '#0a1538'], ['#0f1c48', '#24387e'], ['#0b1638', '#1d2f70']];
  const POSES = ['salto', 'pique', 'arquero', 'pase', 'tiro', 'festejo'];
  const POSES_NOTA = ['tiro', 'pase', 'salto', 'pique', 'arquero'];
  const arteAlbum = (a, i) => {
    const k = i + a.seed;
    return {
      pose: i === 0 ? a.pose : POSES[k % POSES.length], seed: a.seed + i * 13, bg: FONDOS[k % FONDOS.length], ty: -9,
      /* Jugador rojo con líneas blancas o blanco con líneas rojas; la pelota, del color de las líneas */
      fg: k % 3 === 0 ? '#f4f6fc' : '#d60e18', tr: k % 3 === 0 ? '#d60e18' : '#f4f6fc', ln: 'rgba(255,255,255,.13)', speed: i % 4 === 1,
      label: `Ilustración ${i + 1} del álbum ${a.title}`,
    };
  };
  const ramaCorta = r => ({ fem: 'Fem', masc: 'Masc', ambas: 'Todos' }[r]);
  /* Los dos equipos de un partido, uno por renglón en el teléfono (el local primero).
     El "vs" va siempre con el rival, para que nuestro nombre entre entero en su renglón. */
  const equipos = p => p.local === false
    ? `<span>${esc(p.rival)} <small>vs</small></span> <span>${esc(EQ.corto)}</span>`
    : `<span>${esc(EQ.corto)}</span> <span><small>vs</small> ${esc(p.rival)}</span>`;
  const hora = e => e.time ? `${e.time} h` : 'Hora a confirmar';
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  /* "Mini, Infantiles y Cadetes" */
  const enumerar = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : (l[0] || '');
  const edadMinima = () => { const e = H.CATEGORIAS.map(c => c.desde).filter(n => n !== null); return e.length ? Math.min(...e) : null; };

  function init(site) {
    const st = { rama: 'todos', y: H.HOY.getFullYear(), m: H.HOY.getMonth(), sel: null, todasLasNotas: false };
    const $ = s => site.querySelector(s);
    H.iconos(site);
    H.enlaces(site);
    site.querySelectorAll('[data-year]').forEach(el => { el.textContent = H.HOY.getFullYear(); });
    site.querySelectorAll('[data-sigla]').forEach(el => { el.textContent = EQ.sigla; });
    site.querySelectorAll('[data-nombre]').forEach(el => { el.textContent = EQ.nombre; });
    site.querySelectorAll('[data-universidad]').forEach(el => { el.textContent = EQ.universidad; });
    site.querySelectorAll('[data-ciudad]').forEach(el => { el.textContent = EQ.ciudad; });
    $('[data-demo]').hidden = !H.EJEMPLO;

    /* Logo de arriba: el escudo y el nombre en dos renglones (la primera palabra grande, el resto abajo) */
    const [wm1, ...wm2] = EQ.nombre.split(/\s+/);
    $('[data-wm1]').textContent = wm1;
    $('[data-wm2]').textContent = wm2.join(' ');
    $('[data-wm2]').hidden = !wm2.length;
    $('.a-logo').setAttribute('aria-label', `${EQ.nombre}, ir al inicio`);
    /* Escudo: el de datos.js. Si no hay o el archivo no aparece, arriba queda una pelota y abajo nada */
    site.querySelectorAll('[data-logo]').forEach(img => {
      const sinEscudo = () => { if (img.classList.contains('a-mark')) img.outerHTML = H.icono('ball', 'a-mark'); else img.remove(); };
      if (!EQ.logo) return sinEscudo();
      img.addEventListener('error', sinEscudo, { once: true });
      if (img.getAttribute('src') !== EQ.logo) img.src = EQ.logo;
      else if (img.complete && !img.naturalWidth) sinEscudo();
    });
    /* Torneo en la portada: el del próximo partido o, si no hay, el del último */
    const conTorneo = [H.proximoPartido('todos'), ...H.EVENTOS.filter(e => e.type === 'partido').reverse()].find(e => e && e.torneo);
    site.querySelectorAll('[data-torneo]').forEach(el => { el.textContent = conTorneo ? ' · ' + conTorneo.torneo : ''; });

    const artePortada = $('[data-art="hero"]'), artePlantel = $('[data-art="team"]');
    if (artePortada) artePortada.innerHTML = H.arte({ pose: 'tiro', seed: 4, bg: null, fg: '#17275a', tr: '#24387e', ac: '#d60e18', ln: 'rgba(130,160,255,.16)', scale: 1.12, flip: false, tx: 0, ty: 2 });
    if (artePlantel) artePlantel.innerHTML = EQ.foto ? H.foto(EQ.foto, `Plantel de ${EQ.nombre}`)
      : H.arte({ pose: 'grupo', seed: 12, bg: ['#17285f', '#081230'], fg: '#d60e18', tr: '#f4f6fc', ln: 'rgba(255,255,255,.14)', scale: 1.08, flip: false, tx: 0, ty: 0, label: 'Ilustración del plantel festejando' });

    /* ---- Barra de arriba: redes y modo claro ---- */
    const redes = (cls) => [
      C.instagram && `<a href="${esc(C.instagram)}" target="_blank" rel="noopener" aria-label="Instagram"${cls}>${H.icono('insta')}</a>`,
      C.facebook && `<a href="${esc(C.facebook)}" target="_blank" rel="noopener" aria-label="Facebook"${cls}>${H.icono('face')}</a>`,
    ].filter(Boolean).join('');
    $('[data-redes]').innerHTML = redes('');
    /* Modo claro: se guarda en el navegador de cada persona. Sin elegir nada, la web es oscura */
    const raiz = document.documentElement, botonTema = $('[data-boton-tema]');
    const mostrarTema = () => {
      const claro = raiz.dataset.tema === 'claro';
      botonTema.setAttribute('aria-pressed', String(claro));
      botonTema.title = claro ? 'Volver al modo oscuro' : 'Pasar al modo claro';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = claro ? '#f4f6fc' : '#081230';
    };
    botonTema.addEventListener('click', () => {
      const claro = raiz.dataset.tema !== 'claro';
      if (claro) raiz.dataset.tema = 'claro'; else delete raiz.dataset.tema;
      try { localStorage.setItem('hb-tema', claro ? 'claro' : 'oscuro'); } catch (e) { /* navegador sin almacenamiento */ }
      mostrarTema();
    });
    mostrarTema();

    /* ---- Menú del teléfono ---- */
    const burger = $('[data-burger]'), menu = $('[data-menu]');
    const cerrarMenu = () => { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', () => { const abrir = menu.hidden; menu.hidden = !abrir; burger.setAttribute('aria-expanded', String(abrir)); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) cerrarMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { cerrarMenu(); burger.focus(); } });
    document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('[data-menu], [data-burger]')) cerrarMenu(); });

    /* Navegación de escritorio: marca la sección que se está viendo (los enlaces a la otra página no cambian) */
    const links = Array.from(site.querySelectorAll('.a-dnav a[href^="#"]'));
    if (links.length) H.seccionActiva(site, sec => links.forEach(a => {
      if (a.getAttribute('href') === '#' + sec) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }));

    /* Rama: el interruptor de arriba y el del plantel están sincronizados.
       Al filtrar cambia el largo del fixture y del plantel; para que la página no salte,
       lo que se está mirando (la sección, o el selector del plantel si se tocó ese) queda en su lugar. */
    const tope = () => parseFloat(getComputedStyle(site).getPropertyValue('--sticky-h')) || 0;
    function setRama(r, desde) {
      let ancla = desde && desde.closest('[data-seg]');
      if (!ancla) site.querySelectorAll('[data-sec]').forEach(s => { if (s.getBoundingClientRect().top <= tope() + 1) ancla = s; });
      const antes = ancla && ancla.getBoundingClientRect().top;
      st.rama = r;
      site.querySelectorAll('[data-switch] [data-rama], [data-seg] [data-rama]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.rama === r)));
      proximo(); calendario(); plantel(); plantelCategorias(); albumes();
      if (!ancla) return;
      const d = ancla.getBoundingClientRect().top - antes;
      if (Math.abs(d) >= 1) window.scrollTo(0, window.scrollY + d);
      /* Si la sección que se miraba quedó más corta y ya no se ve, se vuelve a su principio */
      if (ancla.dataset.sec && ancla.getBoundingClientRect().bottom < tope() + 120) H.irA(site, ancla.dataset.sec, true);
    }
    site.querySelectorAll('[data-switch], [data-seg]').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('[data-rama]'); if (b) setRama(b.dataset.rama, b); }));

    /* ---- Próximo partido (inicio) ---- */
    function proximo() {
      const box = $('[data-nextmatch]');
      if (!box) return;
      const p = H.proximoPartido(st.rama);
      /* Solo se vuelve a dibujar si cambió algo (así no se pierde el foco del botón) */
      const c0 = p && H.cuentaRegresiva(p), clave = p ? `${st.rama}|${p.id}|${c0.d}|${c0.h}` : st.rama;
      if (box.dataset.clave === clave) return;
      box.dataset.clave = clave;
      if (!p) {
        box.innerHTML = `<p class="a-next-k">Próximo partido${st.rama !== 'todos' ? ' · ' + H.ramaNombre(st.rama) : ''}</p><p class="a-next-none">Todavía no hay partidos programados. Mirá el fixture y seguinos en las redes.</p>`;
        return;
      }
      const c = H.cuentaRegresiva(p);
      const eq = equipos(p);
      const cd = c.d === 0 && c.h === 0 ? '<span class="a-cd-hoy"><b>Hoy</b>se juega</span>'
        : `<span><b>${H.pad(c.d)}</b>${c.d === 1 ? 'día' : 'días'}</span><span><b>${H.pad(c.h)}</b>${c.h === 1 ? 'hora' : 'horas'}</span>`;
      box.innerHTML = `
        <p class="a-next-k">Próximo partido · ${H.ramaNombre(p.rama)}</p>
        <div class="a-next-row">
          <p class="a-next-teams">${eq}</p>
          <div class="a-cd" role="timer" aria-label="Faltan ${c.d} días y ${c.h} horas">${cd}</div>
        </div>
        <p class="a-next-meta"><span>${H.icono('cal')}${H.cap(H.fmt.corto(p.date))}</span><span>${H.icono('clock')}${hora(p)}</span>${p.lugar ? `<span>${H.icono('pin')}${esc(p.lugar)}</span>` : ''}</p>
        <button type="button" class="a-next-add" data-agendar="${p.id}">${H.icono('calPlus')}Agendar en mi calendario</button>`;
    }
    site.addEventListener('click', e => {
      const b = e.target.closest('[data-agendar]');
      if (b) H.agendar(H.EVENTOS.find(x => x.id === b.dataset.agendar));
    });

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
          <div class="a-feat-art">${arteNota(f, 0, { bg: ['#1a2c66', '#081230'], fg: '#f4f6fc', tr: '#d60e18', ln: 'rgba(255,255,255,.16)', speed: true, label: 'Ilustración de la nota: ' + f.title })}</div>
          <div class="a-feat-body">
            <span class="a-tag">${esc(f.cat)}</span>
            <h3>${f.enlace ? `<a${destino(f)}>${esc(f.title)}</a>` : esc(f.title)}</h3>
            ${f.bajada ? `<p>${esc(f.bajada)}</p>` : ''}
            <time datetime="${H.dayKey(f.date)}">${H.cap(H.fmt.hace(f.date))}</time>
          </div>
        </article>
        <div>
          <ul class="a-news-list">${visibles.map(n => {
            const cuerpo = `<time datetime="${H.dayKey(n.date)}"><b>${n.date.getDate()}</b>${H.MES3[n.date.getMonth()]}</time><div><span>${esc(n.cat)}</span><h4>${esc(n.title)}</h4></div>`;
            return n.enlace ? `<li><a class="a-news-in"${destino(n)}>${cuerpo}${H.icono('ext')}</a></li>` : `<li><div class="a-news-in">${cuerpo}</div></li>`;
          }).join('')}
          </ul>
          ${resto.length > 4 ? `<button type="button" class="a-more" data-mas-notas aria-expanded="${st.todasLasNotas}">${st.todasLasNotas ? 'Ver menos' : `Ver todas las novedades (${H.NOTICIAS.length})`} ${H.icono(st.todasLasNotas ? 'chevL' : 'arrowR')}</button>`
            : C.instagram ? `<a class="a-more" href="${esc(C.instagram)}" target="_blank" rel="noopener">Más en Instagram ${H.icono('arrowR')}</a>` : ''}
        </div>`;
    }
    if (cajaNotas) cajaNotas.addEventListener('click', e => {
      if (!e.target.closest('[data-mas-notas]')) return;
      st.todasLasNotas = !st.todasLasNotas; novedades();
      $('[data-mas-notas]').focus({ preventScroll: true });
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
        lado = `<span class="a-rama ${e.rama}">${ramaCorta(e.rama)}</span>` + (r
          ? `<span class="a-res ${r.empate ? 'e' : r.gano ? 'w' : 'l'}" title="${r.empate ? 'Empate' : r.gano ? 'Ganado' : 'Perdido'}">${r.empate ? 'E' : r.gano ? 'G' : 'P'} ${r.nos}–${r.ellos}</span>`
          : e.local === null ? '' : `<span class="a-lv">${e.local ? 'Local' : 'Visitante'}</span>`);
      }
      const comp = e.comp.split(' · ').reverse().join(' · ');
      return `<article class="a-match" data-day="${H.dayKey(d)}">
        <div class="a-match-date">${H.DIA3[d.getDay()]}<b>${d.getDate()}</b>${H.MES3[d.getMonth()]}</div>
        <div><p class="a-match-comp">${esc(comp)}</p><h4>${e.type === 'partido' ? equipos(e) : esc(e.title)}</h4><p class="a-match-meta"><span>${H.icono('clock')}${hora(e)}</span>${e.lugar ? `<span>${H.icono('pin')}${esc(e.lugar)}</span>` : ''}</p></div>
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
        const mk = es.length ? `<span class="mk">${es.map(e => `<i class="${e.type === 'evento' ? 'ev' : ''}"></i>`).join('')}</span>` : '';
        const label = H.fmt.largo(c.date) + (c.hoy ? ', hoy' : '') + (es.length ? `, ${es.length} ${es.length > 1 ? 'actividades' : 'actividad'}` : '');
        return `<button type="button" class="${cls}" data-day="${k}" aria-label="${label}"${es.length ? '' : ' tabindex="-1"'}><span>${c.date.getDate()}</span>${mk}</button>`;
      }).join('');
      /* Mes vacío: se avisa abajo de la grilla y se ofrece saltar a lo próximo que haya */
      const prox = !evs.length && H.proximoEvento(new Date(st.y, st.m + 1, 1), st.rama);
      const vacio = evs.length ? '' : `<div class="a-empty a-cal-vacio"><p>No hay partidos este mes${para()}.</p>${prox
        ? `<button type="button" data-ir-mes="${prox.date.getFullYear()}-${prox.date.getMonth()}" data-dia="${H.dayKey(prox.date)}">Lo próximo: ${H.fmt.corto(prox.date)} · ${esc(prox.title)} ${H.icono('arrowR')}</button>` : ''}</div>`;
      cajaCal.innerHTML = `
        <div class="a-cal-side">
          <div class="a-cal-head">
            <button type="button" class="a-sq" data-mes="-1" aria-label="Mes anterior">${H.icono('chevL')}</button>
            <h3 class="a-cal-title" aria-live="polite">${H.MESES[st.m]}<em>${st.y}</em></h3>
            <button type="button" class="a-sq" data-mes="1" aria-label="Mes siguiente">${H.icono('chevR')}</button>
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
        const edad = c.desde !== null
          ? `<p class="a-cat-ed"><b aria-hidden="true">${c.desde}<i>–</i>${c.hasta}</b><span aria-hidden="true">años</span><span class="a-sr">${esc(c.edades)}</span></p>`
          : c.edades ? `<p class="a-cat-ed a-cat-ed-tx">${esc(c.edades)}</p>` : '';
        return `<article class="a-cat">${edad}<div class="a-cat-tx"><h3>${esc(c.nombre)}</h3>${estado
          ? `<a class="a-cat-pl" href="#${c.id}">${estado} ${H.icono('arrowR')}</a>` : '<p class="a-cat-pl">Plantel: pronto</p>'}</div></article>`;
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
      const total = planteles.reduce((n, p) => n + p.fem.length + p.masc.length, 0);
      const ramas = ['fem', 'masc'].filter(r => planteles.some(p => p[r].length)).length;
      const datos = [[total, total === 1 ? 'jugador' : 'jugadores'], H.CATEGORIAS.length
        ? [H.CATEGORIAS.length + 1, 'categorías'] : [ramas, ramas === 1 ? 'rama' : 'ramas']];
      if (H.ENTRENA.porSemana) datos.push([H.ENTRENA.porSemana, 'prácticas por semana']);
      box.innerHTML = total ? datos.map(([n, t]) => `<div><b>${esc(n)}</b><span>${t}</span></div>`).join('') : '';
      box.style.gridTemplateColumns = `repeat(${datos.length}, 1fr)`;
    }
    /* Textos que dependen de las categorías: el de arriba del plantel, el del final y el de "Sumate" */
    const desde = edadMinima(), nombresCat = H.CATEGORIAS.map(c => c.nombre);
    const intro = $('[data-plantel-intro]');
    if (intro) intro.textContent = H.CATEGORIAS.length
      ? `Primera femenina y masculina, y categorías inferiores${desde !== null ? ` desde los ${desde}\u00a0años` : ''}.`
      : 'Jugadoras, jugadores y cuerpo técnico de primera.';
    const lugar = $('[data-lugar-edad]');
    if (lugar) lugar.textContent = desde !== null ? `Hay lugar desde los ${desde}\u00a0años.` : 'No hace falta experiencia.';
    const joinCats = $('[data-join-cats]');
    if (joinCats && H.CATEGORIAS.length) {
      joinCats.innerHTML = `${desde !== null ? `Hay lugar desde los ${desde}\u00a0años` : 'Hay lugar para todas las edades'}: ${esc(enumerar([...nombresCat, 'Primera']))}. <a href="plantel.html#inferiores">Ver las categorías ${H.icono('arrowR')}</a>`;
      joinCats.hidden = false;
    }

    /* ---- Galería (inicio) ---- */
    const carril = $('[data-albums]'), slide = $('[data-slide]');
    function albumes() {
      if (!carril) return;
      const lista = H.ALBUMES.filter(a => st.rama === 'todos' || a.rama === 'ambas' || a.rama === st.rama);
      carril.innerHTML = lista.length ? lista.map(a => `
        <button type="button" class="a-album" data-album="${a.id}" aria-label="Abrir el álbum ${esc(a.title)}, ${a.n} fotos">
          ${a.fotos.length ? H.foto(a.fotos[0], '') : H.arte(arteAlbum(a, 0))}
          <span class="a-rama ${a.rama}">${ramaCorta(a.rama)}</span>
          <span class="a-album-ov">
            ${a.kicker ? `<span class="a-album-k">${esc(a.kicker)}</span>` : ''}
            <span class="a-album-t">${esc(a.title)}</span>
            <span class="a-album-m">${H.cap(H.fmt.corto(a.date))} · ${a.n} fotos <b>Ver ${H.icono('arrowR')}</b></span>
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

    /* ---- Sumate: horarios y formulario (inicio) ---- */
    const entrena = $('[data-entrena]');
    if (entrena) {
      const info = [['Femenino', H.ENTRENA.femenino], ['Masculino', H.ENTRENA.masculino], ['Dónde', H.ENTRENA.lugar]].filter(([, v]) => v);
      entrena.innerHTML = info.map(([k, v]) => `<li><b>${k}</b><span>${esc(v)}</span></li>`).join('');
      entrena.hidden = !info.length;
    }

    const form = $('[data-form]');
    if (form) {
      const destino = C.whatsapp ? 'whatsapp' : C.email ? 'email' : null;
      $('[data-form-nota]').textContent = destino === 'whatsapp' ? 'Al enviarlo se abre WhatsApp con tu mensaje listo: solo tenés que mandarlo.'
        : destino === 'email' ? 'Al enviarlo se abre tu correo con el mensaje listo: solo tenés que mandarlo.'
        : 'Formulario de prueba: todavía no envía datos.';
      form.addEventListener('submit', e => {
        e.preventDefault();
        const d = H.datosDe(form);
        const nombre = (d.nombre || '').split(/\s+/)[0];
        const lineas = [`¡Hola! Quiero sumarme a ${EQ.nombre}.`, `Nombre: ${d.nombre}`, `WhatsApp: ${d.tel}`, d.email && `Email: ${d.email}`,
          `Rama: ${d.rama}`, `Experiencia: ${d.exp}`, `¿Estudio en la universidad?: ${d.estudia}`, d.msg && `Mensaje: ${d.msg}`].filter(Boolean);
        let txt;
        if (destino === 'whatsapp') {
          const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(lineas.join('\n'))}`;
          const w = window.open(url, '_blank');
          if (w) w.opener = null; else location.href = url;
          txt = 'Se abrió WhatsApp con tu mensaje: mandalo y te respondemos para invitarte a una práctica.';
        } else if (destino === 'email') {
          location.href = `mailto:${C.email}?subject=${encodeURIComponent('Quiero sumarme al equipo')}&body=${encodeURIComponent(lineas.join('\n'))}`;
          txt = 'Se abrió tu correo con el mensaje: mandalo y te respondemos para invitarte a una práctica.';
        } else txt = 'Te escribimos por WhatsApp para invitarte a una práctica. <br><small>(Prueba: el formulario todavía no envía datos.)</small>';
        const ok = document.createElement('div');
        ok.className = 'a-ok';
        ok.setAttribute('role', 'status');
        ok.innerHTML = `<b>¡Listo${nombre ? ', ' + esc(nombre) : ''}!</b><p>${txt}</p><button type="button">Enviar otra respuesta</button>`;
        form.hidden = true; form.after(ok);
        ok.querySelector('button').addEventListener('click', () => { ok.remove(); form.reset(); form.hidden = false; form.querySelector('input').focus(); });
      });
    }

    /* ---- Redes del pie ---- */
    $('[data-social]').innerHTML = [
      redes(''),
      C.email && `<a href="mailto:${esc(C.email)}" aria-label="Email">${H.icono('mail')}</a>`,
      C.whatsapp && `<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${H.icono('chat')}</a>`,
    ].filter(Boolean).join('');

    novedades(); proximo(); calendario(); plantel(); categorias(); plantelCategorias(); estadisticas(); albumes();
    H.seccionInicial(site);
    H.aparecer(site, '.a-sec-head, .a-feat, .a-news-list li, .a-team, .a-pl, .a-cat, .a-album, .a-join-side, .a-fin');
    /* La cuenta regresiva se actualiza sola si la página queda abierta */
    if ($('[data-nextmatch]')) setInterval(proximo, 60 * 1000);
  }

  document.querySelectorAll('.site-a').forEach(init);
})();
