/* ==========================================================================
   Página de propuestas: comparar secciones, carrusel, pantalla completa
   y la tabla para elegir y mezclar.
   ========================================================================== */
(function () {
  'use strict';
  const H = window.HB;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const suave = () => (H.reducido() ? 'auto' : 'smooth');

  /* 1) Llevar los tres teléfonos a la misma sección */
  const saltos = $$('[data-jump]');
  saltos.forEach(b => b.addEventListener('click', () => {
    saltos.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.phones .site').forEach(site => H.irA(site, b.dataset.jump));
  }));

  /* 2) Carrusel de teléfonos en pantallas angostas */
  const fila = $('.phones');
  const pestanas = $$('[data-tab]');
  pestanas.forEach(b => b.addEventListener('click', () => {
    const card = $('#prop-' + b.dataset.tab);
    fila.scrollTo({ left: card.offsetLeft - (fila.clientWidth - card.offsetWidth) / 2, behavior: suave() });
  }));
  /* La entrada animada de cada propuesta se vuelve a ver cuando el teléfono aparece por primera vez
     (en el celular, al deslizar) y al abrirla a pantalla completa. */
  function repetirEntrada(card) {
    const site = $('.site', card), pantalla = $('.screen', card);
    if (!site || pantalla.scrollTop > 0) return;
    site.style.display = 'none';
    void site.offsetWidth;
    site.style.display = '';
  }
  if ('IntersectionObserver' in window) {
    const vistas = new Set();
    let inicial = true;
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        pestanas.forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === e.target.dataset.design)));
        if (!vistas.has(e.target)) { vistas.add(e.target); if (!inicial) repetirEntrada(e.target); }
      });
      inicial = false;
    }, { root: fila, threshold: 0.6 });
    $$('.phone-card').forEach(c => io.observe(c));
  }

  /* 3) Pantalla completa (en la computadora muestra la versión de escritorio) */
  function hash(h) { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) { /* visor sin historial */ } }
  function completa(card, on) {
    $$('.phone-card.is-full').forEach(c => { if (c !== card) c.classList.remove('is-full'); });
    card.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('sc-lock', on);
    $('.screen', card).scrollTop = 0;
    if (on) { repetirEntrada(card); hash('#ver-' + card.dataset.design); $('.sb-back', card).focus({ preventScroll: true }); }
    else { hash(''); $('[data-full]', card).focus({ preventScroll: true }); }
  }
  $$('[data-full]').forEach(b => b.addEventListener('click', () => completa($('#prop-' + b.dataset.full), true)));
  $$('[data-exit]').forEach(b => b.addEventListener('click', () => completa(b.closest('.phone-card'), false)));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || $('.lb')) return;
    const c = $('.phone-card.is-full');
    if (c) completa(c, false);
  });
  /* #ver-a, #ver-b o #ver-c abren esa propuesta a pantalla completa (al cargar o al cambiar el enlace) */
  function desdeEnlace() {
    const m = location.hash.match(/^#ver-([abc])$/);
    const abierta = $('.phone-card.is-full');
    if (m) { const c = $('#prop-' + m[1]); if (c !== abierta) completa(c, true); }
    else if (abierta && !location.hash) completa(abierta, false);
  }
  desdeEnlace();
  window.addEventListener('hashchange', desdeEnlace);

  /* 4) Comparar y elegir */
  const NOMBRES = { A: 'Contraataque', B: 'Gaceta', C: 'Pique' };
  const FILAS = [
    { id: 'estilo', letra: '', nombre: 'Estilo visual', ayuda: 'Colores, tipografías, clima general', ops: {
      A: ['Oscuro y deportivo', 'Azul noche con rojo, títulos altos y condensados'],
      B: ['Editorial e institucional', 'Papel, tinta azul y rojo, cabecera gótica de diario'],
      C: ['Luminoso y cercano', 'Azul y blanco con acentos rojos, letra ancha, aire de app'] } },
    { id: 'calendario', letra: 'a', nombre: 'Calendario', ayuda: 'Fechas del mes y del año', ops: {
      A: ['Fixture', 'Grilla chica del mes + tarjetas de cada partido'],
      B: ['Grilla mensual clásica', 'Selector de mes y año, día elegido y agenda del mes'],
      C: ['Tira de días', 'Deslizás los días y ves qué hay en cada uno'] } },
    { id: 'contacto', letra: 'b', nombre: 'Formulario para sumarse', ayuda: 'Cómo ingresar al equipo', ops: {
      A: ['Una sola pantalla', 'Directo, con opciones para tocar'],
      B: ['Pasos + preguntas frecuentes', 'Explica cómo es el ingreso antes de pedir datos'],
      C: ['Paso a paso', 'Tres pasos cortos, ideal en el celular'] } },
    { id: 'galeria', letra: 'c', nombre: 'Galería', ayuda: 'Fotos por partido', ops: {
      A: ['Carrusel de álbumes', 'Un álbum por partido, se desliza de costado'],
      B: ['Álbumes en grilla', 'Portada de cada partido, estilo revista'],
      C: ['Muro de fotos', 'Todas mezcladas, con filtro por partido'] } },
    { id: 'equipo', letra: 'd', nombre: 'El equipo', ayuda: 'Presentación y plantel', ops: {
      A: ['Tarjetas con número', 'Número de camiseta grande, apellido y posición'],
      B: ['Lista por posición', 'Arqueras, centrales, laterales… con la carrera'],
      C: ['Avatares', 'Iniciales en círculos y datos del equipo'] } },
    { id: 'novedades', letra: 'e', nombre: 'Novedades', ayuda: 'Institucionales y del equipo', ops: {
      A: ['Nota destacada + lista', 'Una grande arriba y las demás en lista'],
      B: ['Portada de diario', 'Nota principal con bajada y titulares al costado'],
      C: ['Tarjetas deslizables', 'Cada novedad con su etiqueta de color'] } },
    { id: 'ramas', letra: 'f', nombre: 'Femenino / Masculino', ayuda: 'Cómo se separan las ramas', ops: {
      A: ['Interruptor general', 'Arriba de todo: filtra fixture, plantel y fotos'],
      B: ['Pestañas en El equipo', 'El calendario marca F y M en cada fecha'],
      C: ['Filtros por sección', 'Botones para filtrar en agenda y equipo'] } },
  ];
  const CLAVE = 'handball-unvm-eleccion';
  let eleccion = {};
  const notas = $('[data-notas]');
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || '{}'); eleccion = g.eleccion || {}; notas.value = g.notas || ''; } catch (e) { /* sin almacenamiento */ }

  const tabla = $('[data-cmp]');
  tabla.innerHTML = `<div class="cmp-row cmp-head" aria-hidden="true"><div>Sección</div>${'ABC'.split('').map(l => `<div><b>${l}</b> · ${NOMBRES[l]}</div>`).join('')}</div>` +
    FILAS.map(f => `
      <div class="cmp-row" role="radiogroup" aria-labelledby="cmp-${f.id}">
        <div class="cmp-label" id="cmp-${f.id}"><i>${f.letra || '★'}</i><div><b>${f.nombre}</b><span>${f.ayuda}</span></div></div>
        ${'ABC'.split('').map(l => `<button type="button" class="cmp-cell" role="radio" aria-checked="${eleccion[f.id] === l}" data-fila="${f.id}" data-op="${l}"><em class="cmp-who">${l} · ${NOMBRES[l]}</em><b>${f.ops[l][0]}</b><small>${f.ops[l][1]}</small></button>`).join('')}
      </div>`).join('');

  const resumen = $('[data-resumen]'), wa = $('[data-wa]'), progreso = $('[data-progreso]'), copiar = $('[data-copiar]');
  function texto() {
    const lineas = FILAS.map(f => `• ${f.letra ? f.letra + '. ' : ''}${f.nombre}: ${eleccion[f.id] ? `${eleccion[f.id]} · ${NOMBRES[eleccion[f.id]]} (${f.ops[eleccion[f.id]][0]})` : 'sin elegir'}`);
    const com = notas.value.trim();
    return ['Handball UNVM · Mi elección de diseño', ...lineas].join('\n') + (com ? `\n\nComentarios: ${com}` : '');
  }
  function pintar() {
    $$('.cmp-cell').forEach(c => c.setAttribute('aria-checked', String(eleccion[c.dataset.fila] === c.dataset.op)));
    const t = texto();
    resumen.textContent = t;
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(t);
    progreso.textContent = `${Object.keys(eleccion).length} de ${FILAS.length} filas elegidas`;
    try { localStorage.setItem(CLAVE, JSON.stringify({ eleccion, notas: notas.value })); } catch (e) { /* sin almacenamiento */ }
  }
  tabla.addEventListener('click', e => {
    const c = e.target.closest('.cmp-cell');
    if (!c) return;
    if (eleccion[c.dataset.fila] === c.dataset.op) delete eleccion[c.dataset.fila];
    else eleccion[c.dataset.fila] = c.dataset.op;
    pintar();
  });
  $$('[data-todo]').forEach(b => b.addEventListener('click', () => { FILAS.forEach(f => { eleccion[f.id] = b.dataset.todo; }); pintar(); }));
  $('[data-limpiar]').addEventListener('click', () => { eleccion = {}; notas.value = ''; pintar(); });
  notas.addEventListener('input', pintar);
  copiar.addEventListener('click', async () => {
    const t = texto();
    let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    copiar.textContent = ok ? '¡Copiado!' : 'No se pudo copiar: seleccioná el resumen';
    setTimeout(() => { copiar.textContent = 'Copiar elección'; }, 2400);
  });
  pintar();
})();
