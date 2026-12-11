/* ==========================================================================
   Propuesta A · Contraataque — comportamiento
   Patrón F/M: un interruptor general (arriba) que filtra fixture, plantel y fotos.
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB, esc = H.esc;
  const FONDOS = [['#16275e', '#081230'], ['#1c2f6e', '#0a1538'], ['#0f1c48', '#24387e'], ['#0b1638', '#1d2f70']];
  const POSES = ['salto', 'pique', 'arquero', 'pase', 'festejo', 'grupo'];
  const arteAlbum = (a, i) => {
    const k = i + a.seed;
    return {
      pose: i === 0 ? a.pose : POSES[k % POSES.length], seed: a.seed + i * 13, bg: FONDOS[k % FONDOS.length],
      fg: k % 3 === 0 ? '#f4f6fc' : '#e3192b', ac: k % 3 === 0 ? '#e3192b' : '#f4f6fc', ln: 'rgba(255,255,255,.13)', speed: i % 4 === 1,
      label: `Foto ${i + 1} del álbum ${a.title}`,
    };
  };

  function init(site) {
    const st = { rama: 'todos', y: H.HOY.getFullYear(), m: H.HOY.getMonth(), sel: null };
    const $ = s => site.querySelector(s);
    H.iconos(site);
    H.enlaces(site);
    site.querySelectorAll('[data-year]').forEach(el => { el.textContent = H.HOY.getFullYear(); });

    $('[data-art="hero"]').innerHTML = H.arte({ pose: 'salto', seed: 4, bg: null, fg: '#17275a', ac: '#e3192b', ln: 'rgba(130,160,255,.16)', scale: 1, flip: false, tx: 0, ty: 4 });
    $('[data-art="team"]').innerHTML = H.arte({ pose: 'grupo', seed: 12, bg: ['#17285f', '#081230'], fg: '#e3192b', ac: '#f4f6fc', ln: 'rgba(255,255,255,.14)', scale: 1.08, flip: false, tx: 0, ty: 8, label: 'Ilustración del plantel festejando' });

    /* Menú del teléfono */
    const burger = $('[data-burger]'), menu = $('[data-menu]');
    burger.addEventListener('click', () => { const abrir = menu.hidden; menu.hidden = !abrir; burger.setAttribute('aria-expanded', String(abrir)); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); } });

    /* Rama: el interruptor de arriba y el del plantel están sincronizados */
    function setRama(r) {
      st.rama = r;
      site.querySelectorAll('[data-switch] [data-rama], [data-seg] [data-rama]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.rama === r)));
      proximo(); calendario(); plantel(); albumes();
    }
    site.querySelectorAll('[data-switch], [data-seg]').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('[data-rama]'); if (b) setRama(b.dataset.rama); }));

    function proximo() {
      const box = $('[data-nextmatch]');
      const p = H.proximoPartido(st.rama);
      if (!p) { box.innerHTML = '<p class="a-next-k">No hay partidos programados</p>'; return; }
      const c = H.cuentaRegresiva(p);
      const eq = p.local ? `UNVM <small>vs</small> ${esc(p.rival.short)}` : `${esc(p.rival.short)} <small>vs</small> UNVM`;
      box.innerHTML = `
        <p class="a-next-k">Próximo partido · ${H.ramaNombre(p.rama)}</p>
        <div class="a-next-row">
          <p class="a-next-teams">${eq}</p>
          <div class="a-cd" role="timer" aria-label="Faltan ${c.d} días y ${c.h} horas"><span><b>${H.pad(c.d)}</b>días</span><span><b>${H.pad(c.h)}</b>horas</span></div>
        </div>
        <p class="a-next-meta"><span>${H.icono('cal')}${H.cap(H.fmt.corto(p.date))}</span><span>${H.icono('clock')}${p.time} h</span><span>${H.icono('pin')}${esc(p.sede)}</span></p>`;
    }

    function novedades() {
      const [f, ...resto] = H.NOTICIAS;
      $('[data-news]').innerHTML = `
        <article class="a-feat">
          <div class="a-feat-art">${H.arte({ pose: f.pose, seed: 21, bg: ['#1a2c66', '#081230'], fg: '#f4f6fc', ac: '#e3192b', ln: 'rgba(255,255,255,.16)', speed: true, label: 'Ilustración de la nota: ' + f.title })}</div>
          <div class="a-feat-body">
            <span class="a-tag">${esc(f.cat)}</span>
            <h3>${esc(f.title)}</h3>
            <p>${esc(f.bajada)}</p>
            <time>${H.cap(H.fmt.hace(f.date))}</time>
          </div>
        </article>
        <div>
          <ul class="a-news-list">${resto.slice(0, 4).map(n => `
            <li><time><b>${n.date.getDate()}</b>${H.MES3[n.date.getMonth()]}</time><div><span>${esc(n.cat)}</span><h4>${esc(n.title)}</h4></div>${H.icono('arrowR')}</li>`).join('')}
          </ul>
          <a class="a-more" href="#">Todas las novedades ${H.icono('arrowR')}</a>
        </div>`;
    }

    function tarjeta(e) {
      const d = e.date, paso = d < H.HOY;
      let lado;
      if (e.type === 'evento') lado = `<span class="a-rama ambas">${esc(e.cat)}</span>`;
      else lado = `<span class="a-rama ${e.rama}">${e.rama === 'fem' ? 'Fem' : 'Masc'}</span>` +
        (e.result ? `<span class="a-res ${e.result.gano ? 'w' : 'l'}" title="${e.result.gano ? 'Ganado' : 'Perdido'}">${e.result.gano ? 'G' : 'P'} ${e.result.nos}–${e.result.ellos}</span>`
          : `<span class="a-lv">${e.local ? 'Local' : 'Visitante'}</span>`);
      return `<article class="a-match${paso ? ' past' : ''}" data-day="${H.dayKey(d)}">
        <div class="a-match-date">${H.DIA3[d.getDay()]}<b>${d.getDate()}</b>${H.MES3[d.getMonth()]}</div>
        <div><p class="a-match-comp">${esc(e.comp.split(' · ').reverse().join(' · '))}</p><h4>${esc(e.title)}</h4><p class="a-match-meta"><span>${H.icono('clock')}${e.time} h</span><span>${H.icono('pin')}${esc(e.local === false ? e.rival.ciudad : e.sede)}</span></p></div>
        <div class="a-match-side">${lado}</div>
      </article>`;
    }

    function calendario() {
      const evs = H.eventosMes(st.y, st.m, st.rama);
      const porDia = {};
      evs.forEach(e => { (porDia[H.dayKey(e.date)] = porDia[H.dayKey(e.date)] || []).push(e); });
      const celdas = H.matrizMes(st.y, st.m).flat().map(c => {
        const k = H.dayKey(c.date), es = c.enMes ? (porDia[k] || []) : [];
        const partido = es.some(e => e.type === 'partido'), evento = es.some(e => e.type === 'evento');
        const cls = ['a-d', c.enMes ? '' : 'out', partido ? 'match' : evento ? 'ev' : '', c.hoy ? 'today' : '', st.sel === k ? 'sel' : ''].filter(Boolean).join(' ');
        const mk = es.length ? `<span class="mk">${es.map(e => `<i class="${e.type === 'evento' ? 'ev' : ''}"></i>`).join('')}</span>` : '';
        const label = H.fmt.largo(c.date) + (es.length ? `, ${es.length} ${es.length > 1 ? 'actividades' : 'actividad'}` : '');
        return `<button type="button" class="${cls}" data-day="${k}" aria-label="${label}"${es.length ? '' : ' tabindex="-1"'}><span>${c.date.getDate()}</span>${mk}</button>`;
      }).join('');
      const vacio = `<p class="a-empty">No hay partidos este mes${st.rama !== 'todos' ? ' para ' + H.ramaNombre(st.rama).toLowerCase() : ''}.</p>`;
      $('[data-cal]').innerHTML = `
        <div class="a-cal-side">
          <div class="a-cal-head">
            <button type="button" class="a-sq" data-mes="-1" aria-label="Mes anterior">${H.icono('chevL')}</button>
            <h3 class="a-cal-title" aria-live="polite">${H.MESES[st.m]}<em>${st.y}</em></h3>
            <button type="button" class="a-sq" data-mes="1" aria-label="Mes siguiente">${H.icono('chevR')}</button>
          </div>
          <div class="a-grid">${H.LETRAS.map(l => `<span class="a-wd" aria-hidden="true">${l}</span>`).join('')}${celdas}</div>
          <p class="a-legend"><span><i class="k-match"></i>Partido</span><span><i class="k-ev"></i>Evento</span><span><i class="k-today"></i>Hoy</span><button type="button" data-hoy>Volver a hoy</button></p>
        </div>
        <div class="a-fx">${evs.length ? evs.map(tarjeta).join('') : vacio}</div>`;
    }
    $('[data-cal]').addEventListener('click', e => {
      const nav = e.target.closest('[data-mes]');
      if (nav) {
        st.m += +nav.dataset.mes; st.sel = null;
        if (st.m < 0) { st.m = 11; st.y--; } else if (st.m > 11) { st.m = 0; st.y++; }
        return calendario();
      }
      if (e.target.closest('[data-hoy]')) { st.y = H.HOY.getFullYear(); st.m = H.HOY.getMonth(); st.sel = null; return calendario(); }
      const dia = e.target.closest('.a-d');
      if (!dia || dia.classList.contains('out')) return;
      st.sel = dia.dataset.day;
      site.querySelectorAll('.a-d.sel, .a-match.hl').forEach(x => x.classList.remove('sel', 'hl'));
      dia.classList.add('sel');
      const cards = site.querySelectorAll(`.a-match[data-day="${st.sel}"]`);
      cards.forEach(c => c.classList.add('hl'));
      // En el teléfono la lista queda abajo de la grilla: llevamos la vista hasta el partido
      if (cards[0] && site.offsetWidth < 820) H.mostrar(site, cards[0], 120);
    });

    function plantel() {
      const ramas = st.rama === 'todos' ? ['fem', 'masc'] : [st.rama];
      $('[data-roster]').innerHTML = ramas.map(r => `
        <div class="a-squad">
          <h3 class="a-squad-t">${H.ramaNombre(r)} <span>${H.PLANTEL[r].length} ${r === 'fem' ? 'jugadoras' : 'jugadores'}</span></h3>
          <div class="a-players">${H.PLANTEL[r].map(j => `
            <article class="a-pl"><b class="a-pl-n" aria-hidden="true">${j.num}</b><p class="a-pl-f">${esc(j.nombre)} · ${j.num}</p><p class="a-pl-l">${esc(j.apellido)}</p><p class="a-pl-p">${H.posicion(r, j.pos)}</p></article>`).join('')}
          </div>
          <div class="a-staff">${H.CUERPO_TECNICO[r].map(s => `<p>${esc(s.nombre)} ${esc(s.apellido)}<span>${esc(s.rol)}</span></p>`).join('')}</div>
        </div>`).join('');
    }

    function albumes() {
      const lista = H.ALBUMES.filter(a => st.rama === 'todos' || a.rama === 'ambas' || a.rama === st.rama);
      $('[data-albums]').innerHTML = lista.map(a => `
        <button type="button" class="a-album" data-album="${a.id}" aria-label="Abrir el álbum ${esc(a.title)}, ${a.n} fotos">
          ${H.arte(arteAlbum(a, 0))}
          <span class="a-rama ${a.rama}">${a.rama === 'ambas' ? 'Todos' : a.rama === 'fem' ? 'Fem' : 'Masc'}</span>
          <span class="a-album-ov">
            <span class="a-album-k">${esc(a.kicker)}</span>
            <span class="a-album-t">${esc(a.title)}</span>
            <span class="a-album-m">${H.cap(H.fmt.corto(a.date))} · ${a.n} fotos <b>Ver ${H.icono('arrowR')}</b></span>
          </span>
        </button>`).join('');
    }
    $('[data-albums]').addEventListener('click', e => {
      const b = e.target.closest('[data-album]');
      if (b) H.album(site, H.ALBUMES.find(x => x.id === b.dataset.album), 'a', arteAlbum);
    });

    /* Formulario (simulado) */
    const form = $('[data-form]');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = (H.datosDe(form).nombre || '').trim().split(/\s+/)[0];
      const ok = document.createElement('div');
      ok.className = 'a-ok';
      ok.setAttribute('role', 'status');
      ok.innerHTML = `<b>¡Listo${nombre ? ', ' + esc(nombre) : ''}!</b><p>Te escribimos por WhatsApp en las próximas 48 horas para invitarte a una práctica. <br><small>(Simulación: el formulario todavía no envía datos.)</small></p><button type="button">Enviar otra respuesta</button>`;
      form.hidden = true; form.after(ok);
      ok.querySelector('button').addEventListener('click', () => { ok.remove(); form.reset(); form.hidden = false; });
    });

    novedades(); proximo(); calendario(); plantel(); albumes();
    H.aparecer(site, '.a-sec-head, .a-feat, .a-news-list li, .a-team, .a-pl, .a-album, .a-join-side');
  }

  document.querySelectorAll('.site-a').forEach(init);
})();
