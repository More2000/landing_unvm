/* ==========================================================================
   Propuesta C · Pique — comportamiento
   Patrón F/M: filtros (chips) en cada sección: agenda y equipo.
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB, esc = H.esc;
  /* Ilustraciones: azul dominante, amarillo de acento; la pelota en coral o amarillo */
  const PALETAS = [
    { bg: ['#2f5bff', '#4d73ff'], fg: '#ffffff', ac: '#ffc83d', ln: 'rgba(255,255,255,.32)' },
    { bg: ['#d6dfff', '#bccbff'], fg: '#12152b', ac: '#ff6b4a', ln: 'rgba(18,21,43,.2)' },
    { bg: ['#ffc83d', '#ffb21f'], fg: '#12152b', ac: '#2f5bff', ln: 'rgba(18,21,43,.25)' },
    { bg: ['#12152b', '#26326e'], fg: '#ffffff', ac: '#ff6b4a', ln: 'rgba(255,255,255,.2)' },
  ];
  const POSES = ['salto', 'pique', 'arquero', 'pase', 'festejo', 'grupo'];
  const PROPORCIONES = ['1 / 1', '4 / 5', '3 / 4', '5 / 4', '4 / 5.4'];
  const arteFoto = (a, i) => ({ ...PALETAS[(i + a.seed) % PALETAS.length], pose: i === 0 ? a.pose : POSES[(i + a.seed) % POSES.length], seed: a.seed + i * 19, label: `Foto ${i + 1} del álbum ${a.title}` });
  const nombreCorto = a => a.ev.type === 'partido' ? `${a.rama === 'fem' ? 'Fem' : 'Masc'} vs ${a.rival}` : a.title;
  const fechaDe = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

  function init(site) {
    const st = { y: H.HOY.getFullYear(), m: H.HOY.getMonth(), sel: H.dayKey(H.HOY), filtro: 'todos', mesAbierto: false, rama: 'fem', album: 'todas', fotos: 10 };
    const $ = s => site.querySelector(s);
    H.iconos(site);
    H.enlaces(site);
    site.querySelectorAll('[data-year]').forEach(el => { el.textContent = H.HOY.getFullYear(); });
    /* Portada: picando la pelota (la entrada la hace rebotar, ver design-c.css) */
    $('[data-art="hero"]').innerHTML = H.arte({ pose: 'pique', seed: 5, bg: null, blob: '#ffc83d', blobX: 55, blobY: 52, blobR: 35, fg: '#ffffff', ac: '#ff6b4a', ln: 'rgba(255,255,255,.35)', sombra: 'rgba(18,21,43,.3)', scale: 1.02, flip: false, tx: -2, ty: 6 });

    /* Barra de pestañas: marca la sección visible */
    const tabs = Array.from(site.querySelectorAll('.c-tab'));
    H.seccionActiva(site, sec => tabs.forEach(t => t.classList.toggle('on', t.dataset.go === sec || (sec === 'novedades' && t.dataset.go === 'inicio'))));

    /* "Agendar": descarga un .ics para el calendario del teléfono */
    site.addEventListener('click', e => {
      const b = e.target.closest('[data-agendar]');
      if (b) H.agendar(H.EVENTOS.find(x => x.id === b.dataset.agendar));
    });

    function proximo() {
      const box = $('[data-nextmatch]');
      const p = H.proximoPartido('todos');
      if (!p) { box.hidden = true; return; }
      const rival = esc(p.rival.short);
      box.innerHTML = `
        <div class="c-tk-main">
          <p class="c-tk-k">Próximo partido · ${H.ramaNombre(p.rama)}</p>
          <div class="c-teams"><span class="c-tm${p.local ? ' us' : ''}">${p.local ? 'UNVM' : rival}</span><span class="c-vs">vs</span><span class="c-tm${p.local ? '' : ' us'}">${p.local ? rival : 'UNVM'}</span></div>
          <p class="c-tk-meta"><b>${H.cap(H.fmt.largo(p.date))} · ${p.time} h</b><br>${esc(p.sede)}</p>
        </div>
        <div class="c-tk-side"><div><b>${p.date.getDate()}</b><span>${H.MES3[p.date.getMonth()]}</span></div><button type="button" class="c-add" data-agendar="${p.id}" aria-label="Agendar el partido en mi calendario">${H.icono('calPlus')}</button></div>`;
    }

    function novedades() {
      $('[data-news]').innerHTML = H.NOTICIAS.map((n, i) => `
        <article class="c-card">
          <div class="c-card-art">${H.arte({ ...PALETAS[(i + 1) % PALETAS.length], pose: n.pose, seed: 60 + i, scale: 1.12, ty: 8 })}<span class="c-sticker" style="transform: rotate(${i % 2 ? 3 : -4}deg)">${esc(n.cat)}</span></div>
          <div class="c-card-body"><h3>${esc(n.title)}</h3><time>${H.cap(H.fmt.hace(n.date))}</time></div>
        </article>`).join('');
    }

    function calendario() {
      const evs = H.eventosMes(st.y, st.m, st.filtro);
      const porDia = {};
      evs.forEach(e => { (porDia[H.dayKey(e.date)] = porDia[H.dayKey(e.date)] || []).push(e); });
      const total = new Date(st.y, st.m + 1, 0).getDate();
      const dias = Array.from({ length: total }, (_, i) => new Date(st.y, st.m, i + 1));
      const sel = fechaDe(st.sel), delDia = H.eventosDia(sel, st.filtro);
      const prox = !delDia.length && H.proximoEvento(H.addDays(sel, 1), st.filtro);
      const tarjeta = e => `
        <article class="c-ev ${e.rama}">
          <div>
            <p class="t">${e.time} h <span>${e.type === 'partido' ? H.ramaNombre(e.rama) : esc(e.cat)}</span></p>
            <h4>${esc(e.title)}</h4>
            <p>${esc(e.sede)}${e.result ? ` · <span class="res">${e.result.gano ? '¡Ganamos' : 'Perdimos'} ${e.result.nos}–${e.result.ellos}${e.result.gano ? '!' : ''}</span>` : ''}</p>
          </div>
          ${e.date >= H.HOY ? `<button type="button" class="c-add" data-agendar="${e.id}" aria-label="Agendar ${esc(e.title)}">${H.icono('calPlus')}</button>` : ''}
        </article>`;
      const vacio = `<div class="c-empty">No hay actividad este día.${prox ? `<br><button type="button" data-day="${H.dayKey(prox.date)}">Lo próximo: ${H.fmt.corto(prox.date)} · ${esc(prox.title)}</button>` : ''}</div>`;
      $('[data-cal]').innerHTML = `
        <div class="c-cal-top">
          <h3 aria-live="polite">${H.MESES[st.m]} ${st.y}</h3>
          <button type="button" class="c-round" data-mes="-1" aria-label="Mes anterior">${H.icono('chevL')}</button>
          <button type="button" class="c-round" data-mes="1" aria-label="Mes siguiente">${H.icono('chevR')}</button>
        </div>
        <div class="c-chips" role="group" aria-label="Filtrar por rama">${['todos', 'fem', 'masc'].map(f => `<button type="button" class="c-chip" data-filtro="${f}" aria-pressed="${st.filtro === f}">${H.ramaNombre(f)}</button>`).join('')}</div>
        <div class="c-strip" data-strip>${dias.map(d => {
          const k = H.dayKey(d), es = porDia[k] || [];
          const label = H.fmt.largo(d) + (es.length ? `, ${es.length} ${es.length > 1 ? 'actividades' : 'actividad'}` : '');
          return `<button type="button" class="c-day${H.sameDay(d, H.HOY) ? ' today' : ''}" data-day="${k}" aria-pressed="${k === st.sel}" aria-label="${label}"><small>${H.DIA3[d.getDay()]}</small><b>${d.getDate()}</b><span class="dots">${es.map(e => `<i class="${e.rama}"></i>`).join('')}</span></button>`;
        }).join('')}</div>
        <div class="c-agenda" aria-live="polite"><p class="c-day-t">${H.fmt.largo(sel)}</p>${delDia.length ? delDia.map(tarjeta).join('') : vacio}</div>
        <details class="c-month"${st.mesAbierto ? ' open' : ''}>
          <summary>${H.icono('cal')} Todo ${H.MESES[st.m]} (${evs.length})</summary>
          <ul class="c-mlist">${evs.map(e => `<li class="${e.rama}"><b>${e.date.getDate()}</b><div>${esc(e.title)}<small>${H.cap(H.DIA3[e.date.getDay()])} · ${e.time} h · ${e.type === 'partido' ? H.ramaNombre(e.rama) : esc(e.cat)}</small></div></li>`).join('')}</ul>
        </details>`;
      const strip = $('[data-strip]'), on = strip.querySelector('[aria-pressed="true"]');
      if (on) strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2;
    }
    function irAlMes(y, m) {
      st.y = y; st.m = m;
      const hoyEnMes = H.HOY.getFullYear() === y && H.HOY.getMonth() === m;
      const primero = H.eventosMes(y, m, st.filtro)[0];
      st.sel = hoyEnMes ? H.dayKey(H.HOY) : primero ? H.dayKey(primero.date) : H.dayKey(new Date(y, m, 1));
      calendario();
    }
    const cal = $('[data-cal]');
    cal.addEventListener('click', e => {
      if (e.target.closest('[data-agendar]')) return;
      const nav = e.target.closest('[data-mes]');
      if (nav) { const d = new Date(st.y, st.m + +nav.dataset.mes, 1); return irAlMes(d.getFullYear(), d.getMonth()); }
      const f = e.target.closest('[data-filtro]');
      if (f) { st.filtro = f.dataset.filtro; return calendario(); }
      const d = e.target.closest('[data-day]');
      if (!d) return;
      const fe = fechaDe(d.dataset.day);
      st.y = fe.getFullYear(); st.m = fe.getMonth(); st.sel = d.dataset.day;
      calendario();
    });
    cal.addEventListener('toggle', e => { if (e.target.matches('.c-month')) st.mesAbierto = e.target.open; }, true);
    /* En pantallas anchas la lista del mes arranca abierta (salvo que la persona la haya abierto o cerrado) */
    let mesTocado = false, anchoPrevio = null;
    cal.addEventListener('click', e => { if (e.target.closest('.c-month summary')) mesTocado = true; });
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      const ancho = site.clientWidth >= 820;
      if (ancho === anchoPrevio) return;
      anchoPrevio = ancho;
      const det = $('.c-month');
      if (!mesTocado && det) det.open = st.mesAbierto = ancho;
      const strip = $('[data-strip]'), on = strip && strip.querySelector('[aria-pressed="true"]');
      if (on) strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2;
    }).observe(site);

    function plantel() {
      const r = st.rama;
      $('[data-roster]').innerHTML = `
        <div class="c-players">${H.PLANTEL[r].map(j => `
          <div class="c-pl"><span class="c-av" style="--c: var(${j.pos === 'AR' ? '--sun' : '--sky'})">${j.nombre[0]}${j.apellido[0]}<em>${j.num}</em></span><b>${esc(j.nombre)}<br>${esc(j.apellido)}</b><span>${H.posicion(r, j.pos)}</span></div>`).join('')}
        </div>
        <p class="c-note"><i></i>${r === 'fem' ? 'Arqueras' : 'Arqueros'} en amarillo: como en la cancha, con otra camiseta.</p>
        <div class="c-staff">${H.CUERPO_TECNICO[r].map(s => `<p><i>${s.nombre[0]}${s.apellido[0]}</i><span>${esc(s.nombre)} ${esc(s.apellido)}<small>${esc(s.rol)}</small></span></p>`).join('')}</div>`;
    }
    $('[data-roster-chips]').addEventListener('click', e => {
      const b = e.target.closest('[data-rama]');
      if (!b) return;
      st.rama = b.dataset.rama;
      site.querySelectorAll('[data-roster-chips] [data-rama]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      plantel();
    });

    function galeria() {
      const fotos = [];
      for (let i = 0; i < 6; i++) H.ALBUMES.forEach(a => { if (i < a.n) fotos.push({ a, i }); });
      const lista = st.album === 'todas' ? fotos : Array.from({ length: H.ALBUMES.find(a => a.id === st.album).n }, (_, i) => ({ a: H.ALBUMES.find(x => x.id === st.album), i }));
      $('[data-gallery]').innerHTML = `
        <div class="c-chips" role="group" aria-label="Filtrar fotos por partido">
          <button type="button" class="c-chip" data-alb="todas" aria-pressed="${st.album === 'todas'}">Todas</button>
          ${H.ALBUMES.map(a => `<button type="button" class="c-chip" data-alb="${a.id}" aria-pressed="${st.album === a.id}">${esc(nombreCorto(a))}</button>`).join('')}
        </div>
        <div class="c-wall">${lista.slice(0, st.fotos).map(({ a, i }, n) => `
          <button type="button" class="c-ph" data-open="${a.id}" data-i="${i}" aria-label="Ver foto ${i + 1} de ${esc(a.title)}"><span class="c-ph-in" style="aspect-ratio: ${PROPORCIONES[(n + a.seed) % PROPORCIONES.length]}">${H.arte(arteFoto(a, i))}</span><span>${esc(nombreCorto(a))} · ${H.fmt.num(a.date)}</span></button>`).join('')}
        </div>
        ${lista.length > st.fotos ? `<button type="button" class="c-morebtn" data-mas>Ver más fotos (${lista.length - st.fotos})</button>` : ''}`;
    }
    $('[data-gallery]').addEventListener('click', e => {
      const ch = e.target.closest('[data-alb]');
      if (ch) { st.album = ch.dataset.alb; st.fotos = 10; return galeria(); }
      if (e.target.closest('[data-mas]')) { st.fotos += 10; return galeria(); }
      const ph = e.target.closest('[data-open]');
      if (ph) H.album(site, H.ALBUMES.find(a => a.id === ph.dataset.open), 'c', arteFoto, +ph.dataset.i);
    });

    /* Formulario en 3 pasos (simulado) */
    const form = $('[data-form]'), pasos = Array.from(form.querySelectorAll('.c-step'));
    const prev = $('[data-prev]'), next = $('[data-step-next]'), send = $('[data-send]');
    const barra = Array.from(site.querySelectorAll('.c-prog i')), rotulo = $('[data-step-label]'), done = $('[data-done]');
    let paso = 1;
    const valido = n => {
      for (const el of pasos[n - 1].querySelectorAll('input, select, textarea')) if (!el.checkValidity()) { el.reportValidity(); return false; }
      return true;
    };
    function mostrarPaso(n) {
      paso = n;
      pasos.forEach(p => { p.hidden = +p.dataset.step !== n; });
      prev.hidden = n === 1; next.hidden = n === 3; send.hidden = n !== 3;
      rotulo.textContent = `Paso ${n} de 3`;
      barra.forEach((b, i) => b.classList.toggle('on', i < n));
      const primero = pasos[n - 1].querySelector('input:not([type="radio"])');
      if (primero && n > 1) primero.focus({ preventScroll: true });
    }
    next.addEventListener('click', () => { if (valido(paso)) mostrarPaso(paso + 1); });
    prev.addEventListener('click', () => mostrarPaso(paso - 1));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (paso < 3) { if (valido(paso)) mostrarPaso(paso + 1); return; }
      if (!valido(3)) return;
      const nombre = (H.datosDe(form).nombre || '').trim().split(/\s+/)[0];
      done.innerHTML = `<div class="ok">${H.icono('check')}</div><h3>¡Listo${nombre ? ', ' + esc(nombre) : ''}!</h3><p>Te escribimos por WhatsApp para invitarte a una práctica.<br><small>(Simulación: el formulario todavía no envía datos.)</small></p><button type="button" data-again>Volver a empezar</button>`;
      form.hidden = true; site.querySelector('.c-join-head').hidden = true; done.hidden = false;
    });
    done.addEventListener('click', e => {
      if (!e.target.closest('[data-again]')) return;
      form.reset(); mostrarPaso(1); form.hidden = false; site.querySelector('.c-join-head').hidden = false; done.hidden = true;
    });

    proximo(); novedades(); calendario(); plantel(); galeria();
    H.aparecer(site, '.c-head, .c-card, .c-stat, .c-pl, .c-ph, .c-join');
  }

  document.querySelectorAll('.site-c').forEach(init);
})();
