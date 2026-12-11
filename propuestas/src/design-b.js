/* ==========================================================================
   Propuesta B · Gaceta — comportamiento
   Patrón F/M: pestañas dentro de "El equipo"; el calendario marca F y M en cada fecha.
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB, esc = H.esc;
  const PAPEL = { bg: ['#e8e1d0', '#d2c8b0'], fg: '#14234b', ac: '#c8102e', ln: 'rgba(20,35,75,.22)', halftone: 'rgba(20,35,75,.32)' };
  const TINTA = { bg: ['#14234b', '#2b3e72'], fg: '#f3efe6', ac: '#e0283a', ln: 'rgba(243,239,230,.2)', halftone: 'rgba(243,239,230,.16)' };
  const POSES = ['salto', 'pique', 'arquero', 'pase', 'festejo', 'grupo'];
  const arteAlbum = (a, i) => ({ ...((i + a.seed) % 2 ? TINTA : PAPEL), pose: i === 0 ? a.pose : POSES[(i + a.seed) % POSES.length], seed: a.seed + i * 17, label: `Foto ${i + 1} del álbum ${a.title}` });

  function init(site) {
    const st = { rama: 'fem', y: H.HOY.getFullYear(), m: H.HOY.getMonth(), sel: H.dayKey(H.HOY) };
    const $ = s => site.querySelector(s);
    H.iconos(site);
    H.enlaces(site);
    site.querySelectorAll('[data-year]').forEach(el => { el.textContent = H.HOY.getFullYear(); });
    $('[data-fecha]').textContent = H.cap(H.fmt.completo(H.HOY));
    /* Oreja derecha de la cabecera: el próximo partido */
    const prox = H.proximoPartido('todos'), oreja = $('[data-ear]');
    if (prox) oreja.innerHTML = `<b>Próximo partido</b><strong>${H.cap(H.fmt.corto(prox.date))}</strong>${H.ramaNombre(prox.rama)} vs ${esc(prox.rival.short)} · ${prox.time} h`;
    else oreja.remove();
    $('[data-art="team"]').innerHTML = H.arte({ ...PAPEL, pose: 'grupo', seed: 31, scale: 1.06, flip: false, tx: 0, ty: 7, label: 'Ilustración del plantel' }) +
      '<figcaption>El plantel después de la última fecha en casa. Foto: archivo del equipo.</figcaption>';

    /* Navegación: marca la sección visible */
    const links = Array.from(site.querySelectorAll('.b-nav [data-go]'));
    H.seccionActiva(site, sec => links.forEach(a => a.classList.toggle('on', a.dataset.go === sec)));

    function novedades() {
      const [f, ...resto] = H.NOTICIAS;
      $('[data-news]').innerHTML = `
        <article class="b-lead">
          <p class="b-kick">${esc(f.cat)}</p>
          <h2>${esc(f.title)}</h2>
          <p class="b-deck">${esc(f.bajada)}</p>
          <p class="b-by"><span>Prensa del equipo</span><span>${H.cap(H.fmt.hace(f.date))}</span></p>
          <figure class="b-fig">${H.arte({ ...PAPEL, pose: f.pose, seed: 8, scale: 1, flip: false, tx: 0, ty: 5, label: 'Ilustración de la nota: ' + f.title })}
            <figcaption>Prueba abierta del año pasado en el gimnasio del campus. Foto: archivo.</figcaption></figure>
          <p class="b-body">Las pruebas están abiertas a estudiantes de todas las carreras. Vas a entrenar con el plantel, conocer al cuerpo técnico y ver si te gusta. Traé ropa cómoda y zapatillas de interior.</p>
        </article>
        <div class="b-more">
          <p class="b-label">Más noticias</p>
          ${resto.map((n, i) => `
            <article class="b-item"><div><p class="b-kick">${esc(n.cat)}</p><h3>${esc(n.title)}</h3><time>${H.cap(H.fmt.hace(n.date))}</time></div>${H.arte({ ...(i % 2 ? TINTA : PAPEL), pose: n.pose, seed: 40 + i, scale: 1.3, tx: 0, ty: 8 })}</article>`).join('')}
        </div>`;
    }

    const fechaDe = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
    function fila(e) {
      const d = e.date, k = H.dayKey(d);
      const res = e.result ? ` · <span class="b-res">${e.result.gano ? 'Ganó' : 'Perdió'} ${e.result.nos}–${e.result.ellos}</span>` : '';
      const extra = e.type === 'partido' && e.local ? ' · Local' : '';
      return `<li class="${d < H.HOY ? 'past' : ''}${k === st.sel ? ' on' : ''}" data-day="${k}">
        <div class="d">${d.getDate()}<span>${H.DIA3[d.getDay()]}</span></div>
        <div><p class="k">${e.type === 'partido' ? H.ramaNombre(e.rama) + ' · ' + esc(e.comp) : esc(e.cat)}</p><h4>${esc(e.title)}</h4><p>${e.time} h · ${esc(e.sede)}${extra}${res}</p></div>
      </li>`;
    }
    function calendario() {
      const evs = H.eventosMes(st.y, st.m, 'todos');
      const porDia = {};
      evs.forEach(e => { (porDia[H.dayKey(e.date)] = porDia[H.dayKey(e.date)] || []).push(e); });
      const anio = H.HOY.getFullYear(), anios = [anio - 1, anio, anio + 1];
      if (!anios.includes(st.y)) anios.push(st.y);
      const celdas = H.matrizMes(st.y, st.m).flat().map(c => {
        const k = H.dayKey(c.date), es = c.enMes ? (porDia[k] || []) : [];
        const letra = e => e.rama === 'fem' ? 'F' : e.rama === 'masc' ? 'M' : '★';
        const marcas = es.map(e => `<i class="b-mk ${e.rama}">${letra(e)}</i>`).join('');
        const textos = es.map(e => `<span class="b-evt ${e.rama}">${e.time} · ${e.type === 'partido' ? letra(e) + ' vs ' + esc(e.rival.short) : esc(e.title)}</span>`).join('');
        const cls = ['b-d', c.enMes ? '' : 'out', c.hoy ? 'today' : '', k === st.sel ? 'sel' : ''].filter(Boolean).join(' ');
        const label = H.fmt.largo(c.date) + (es.length ? ': ' + es.map(e => e.title).join(', ') : '');
        return `<button type="button" class="${cls}" data-day="${k}" aria-label="${esc(label)}" aria-pressed="${k === st.sel}"><span class="n">${c.date.getDate()}</span><span class="b-marks">${marcas}</span>${textos}</button>`;
      }).join('');
      const sel = fechaDe(st.sel), delDia = H.eventosDia(sel, 'todos');
      const prox = !delDia.length && H.proximoEvento(sel, 'todos');
      const panel = delDia.length ? `<ul class="b-agenda">${delDia.map(fila).join('')}</ul>`
        : `<p class="b-nada">Sin actividad programada este día.${prox ? ` Lo próximo: <button type="button" class="b-jump" data-day="${H.dayKey(prox.date)}">${H.fmt.largo(prox.date)} · ${esc(prox.title)}</button>` : ''}</p>`;
      $('[data-cal]').innerHTML = `
        <div class="b-cal-main">
          <div class="b-cal-ctl">
            <button type="button" class="b-arrow" data-mes="-1" aria-label="Mes anterior">${H.icono('chevL')}</button>
            <span class="b-sel"><select data-m aria-label="Mes">${H.MESES.map((n, i) => `<option value="${i}"${i === st.m ? ' selected' : ''}>${H.cap(n)}</option>`).join('')}</select>${H.icono('chevD')}</span>
            <span class="b-sel"><select data-y aria-label="Año">${anios.sort().map(a => `<option value="${a}"${a === st.y ? ' selected' : ''}>${a}</option>`).join('')}</select>${H.icono('chevD')}</span>
            <button type="button" class="b-arrow" data-mes="1" aria-label="Mes siguiente">${H.icono('chevR')}</button>
            <button type="button" class="b-today" data-hoy>Hoy</button>
          </div>
          <div class="b-grid">${H.LETRAS.map(l => `<span class="b-wd" aria-hidden="true">${l}</span>`).join('')}${celdas}</div>
          <p class="b-legend"><span><i class="b-mk fem">F</i>Femenino</span><span><i class="b-mk masc">M</i>Masculino</span><span><i class="b-mk ambas">★</i>Institucional</span></p>
        </div>
        <div class="b-cal-side">
          <div class="b-day" aria-live="polite"><p class="b-day-t">${H.fmt.largo(sel)}</p>${panel}</div>
          <p class="b-label b-month-t">Agenda de ${H.MESES[st.m]}</p>
          ${evs.length ? `<ul class="b-agenda">${evs.map(fila).join('')}</ul>` : '<p class="b-nada">No hay actividades cargadas este mes.</p>'}
        </div>`;
    }
    function irAlMes(y, m) {
      st.y = y; st.m = m;
      const hoyEnMes = H.HOY.getFullYear() === y && H.HOY.getMonth() === m;
      const primero = H.eventosMes(y, m, 'todos')[0];
      st.sel = hoyEnMes ? H.dayKey(H.HOY) : primero ? H.dayKey(primero.date) : H.dayKey(new Date(y, m, 1));
      calendario();
    }
    const cal = $('[data-cal]');
    cal.addEventListener('click', e => {
      const nav = e.target.closest('[data-mes]');
      if (nav) { const d = new Date(st.y, st.m + +nav.dataset.mes, 1); return irAlMes(d.getFullYear(), d.getMonth()); }
      if (e.target.closest('[data-hoy]')) return irAlMes(H.HOY.getFullYear(), H.HOY.getMonth());
      const dia = e.target.closest('.b-d, .b-jump');
      if (!dia) return;
      const f = fechaDe(dia.dataset.day);
      if (f.getMonth() !== st.m || f.getFullYear() !== st.y) { st.y = f.getFullYear(); st.m = f.getMonth(); }
      st.sel = dia.dataset.day;
      calendario();
    });
    cal.addEventListener('change', e => {
      if (e.target.matches('[data-m]')) irAlMes(st.y, +e.target.value);
      if (e.target.matches('[data-y]')) irAlMes(+e.target.value, st.m);
    });

    function plantel() {
      const r = st.rama;
      $('[data-roster]').innerHTML = H.grupos(r).map(g => `
        <div class="b-group">
          <h4>${g.nombre}<span>${g.jugadores.length}</span></h4>
          ${g.jugadores.map(j => `<div class="b-row"><b>${j.num}</b><span class="nm">${esc(j.nombre)} ${esc(j.apellido)}<small>${H.posicion(r, j.pos)}</small></span><span class="cr">${esc(j.carrera)}</span></div>`).join('')}
        </div>`).join('') +
        `<p class="b-staff"><b>Cuerpo técnico</b>${H.CUERPO_TECNICO[r].map(s => `${esc(s.nombre)} ${esc(s.apellido)} (${esc(s.rol.toLowerCase())})`).join(' · ')}</p>`;
    }
    $('[data-tabs]').addEventListener('click', e => {
      const b = e.target.closest('[data-rama]');
      if (!b) return;
      st.rama = b.dataset.rama;
      site.querySelectorAll('[data-tabs] [data-rama]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      plantel();
    });

    function albumes() {
      $('[data-albums]').innerHTML = H.ALBUMES.map(a => `
        <button type="button" class="b-album" data-album="${a.id}" aria-label="Abrir el álbum ${esc(a.title)}, ${a.n} fotos">
          ${H.arte(arteAlbum(a, 0))}
          <span class="b-album-k">${esc(a.kicker)} · ${H.fmt.num(a.date)}</span>
          <span class="b-album-t">${esc(a.title)}</span>
          <span class="b-album-m">${a.n} fotos →</span>
        </button>`).join('');
    }
    $('[data-albums]').addEventListener('click', e => {
      const b = e.target.closest('[data-album]');
      if (b) H.album(site, H.ALBUMES.find(x => x.id === b.dataset.album), 'b', arteAlbum);
    });

    /* Formulario (simulado) */
    const form = $('[data-form]');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = (H.datosDe(form).nombre || '').trim().split(/\s+/)[0];
      const ok = document.createElement('div');
      ok.className = 'b-ok';
      ok.setAttribute('role', 'status');
      ok.innerHTML = `<h3>Recibimos tu solicitud${nombre ? ', ' + esc(nombre) : ''}.</h3><p>En los próximos días te escribimos con los horarios y el lugar de la práctica de prueba. <em>(Simulación: el formulario todavía no envía datos.)</em></p><button type="button">Enviar otra solicitud</button>`;
      form.hidden = true; form.after(ok);
      ok.querySelector('button').addEventListener('click', () => { ok.remove(); form.reset(); form.hidden = false; });
    });

    novedades(); calendario(); plantel(); albumes();
    H.aparecer(site, '.b-sec-head, .b-team-intro, .b-album, .b-steps li');
  }

  document.querySelectorAll('.site-b').forEach(init);
})();
