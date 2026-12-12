// ==========================================================================
// Pruebas automáticas de la web final (web/): la mezcla de Contraataque con el
// diseño del hermano (bandas azul, roja y blanca, vidrio, cancha en la portada).
// Uso, desde la raíz del repositorio:
//   node .claude/skills/web-contraataque/scripts/probar.js
//   node .claude/skills/web-contraataque/scripts/probar.js --capturas /ruta/a/carpeta
// Necesita Playwright con Chromium (npm i -D playwright && npx playwright install chromium).
// Levanta su propio servidor para web/, así que no hace falta nada más.
//
// Revisa las dos páginas: el inicio (index.html) y el plantel (plantel.html).
// Casi todas las pruebas usan datos-prueba.js (copia fija de los datos de ejemplo)
// y una fecha fija: miércoles 10/12/2026, 15 h en Córdoba. Así dan siempre lo mismo
// aunque el equipo cambie web/js/datos.js o pase el tiempo. Al final se revisan los
// datos reales (web/js/datos.js) con la fecha de hoy: sin avisos ni errores y sin
// nada que se salga de la pantalla.
// ==========================================================================
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');

const RAIZ = path.resolve(__dirname, '../../../..');
const WEB = path.join(RAIZ, 'web');
const FIJOS = fs.readFileSync(path.join(__dirname, 'datos-prueba.js'), 'utf8');
const AHORA = new Date('2026-12-10T18:00:00Z'); // 15 h en Córdoba
const iCapt = process.argv.indexOf('--capturas');
const CAPTURAS = iCapt > 0 ? path.resolve(process.argv[iCapt + 1] || 'capturas-web') : '';
if (CAPTURAS) fs.mkdirSync(CAPTURAS, { recursive: true });
/* Una sección elegida en el menú queda justo debajo de la barra: --sticky-h menos 1 (72 en el teléfono, 82 en la computadora) */
const BAJO = w => (w < 820 ? 72 : 82) - 1;

/* Servidor mínimo para web/ */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8' };
const servidor = http.createServer((req, res) => {
  let ruta;
  try { ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  const archivo = path.join(WEB, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(WEB + path.sep) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
});
let BASE = '', PLANTEL = '';

let fallas = 0;
const ok = (cond, msg, extra) => { console.log((cond ? 'OK    ' : 'FALLA ') + msg + (extra !== undefined && !cond ? '  → ' + JSON.stringify(extra) : '')); if (!cond) fallas++; };
const espera = ms => new Promise(r => setTimeout(r, ms));
/* Espera a que termine un desplazamiento suave: la página es larga y Chrome puede tardar más de un segundo */
const quieto = async page => { await espera(300); let antes = -1; for (let i = 0; i < 40; i++) { const y = await page.evaluate(() => scrollY); if (y === antes) return; antes = y; await espera(150); } };

/* Datos fijos con cambios: se modifica el objeto antes de que lo lea base.js */
const conCambios = js => FIJOS + `\n;(function(){ const D = window.DATOS; ${js} })();\n`;

/* o: { w, h, touch, reducido, pagina ('plantel' para plantel.html), hash, pausa, init, datos (texto | 404), real (datos.js del equipo y fecha de hoy), rutas } */
async function abrir(browser, o = {}) {
  const ctx = await browser.newContext({
    viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: 1,
    timezoneId: 'America/Argentina/Cordoba', locale: 'es-AR',
    reducedMotion: o.reducido ? 'reduce' : 'no-preference', acceptDownloads: true,
    hasTouch: !!o.touch, isMobile: !!o.touch,
  });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', m => logs.push({ t: m.type(), x: m.text() }));
  page.on('pageerror', e => logs.push({ t: 'pageerror', x: String(e) }));
  page.on('response', r => { if (r.status() >= 400) logs.push({ t: 'http' + r.status(), x: r.url() }); });
  if (!o.real) {
    await page.clock.setFixedTime(AHORA);
    const datos = o.datos === undefined ? FIJOS : o.datos;
    await page.route('**/js/datos.js', r => datos === 404 ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'application/javascript', body: datos }));
  }
  if (o.rutas) for (const [patron, f] of o.rutas) await page.route(patron, f);
  if (o.init) await page.addInitScript(o.init);
  await page.goto((o.pagina === 'plantel' ? PLANTEL : BASE) + (o.hash || ''), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await espera(o.pausa || 250);
  return { ctx, page, logs };
}
const errores = logs => logs.filter(l => l.t === 'error' || l.t === 'pageerror' || l.t.startsWith('http'));
const avisos = logs => logs.filter(l => l.t === 'warning');
const topSec = (page, id) => page.evaluate(id => Math.round(document.getElementById(id).getBoundingClientRect().top), id);
/* (junta espacios y renglones, pero respeta los espacios que no se cortan, como el de "8 años") */
const texto = (page, sel) => page.$eval(sel, e => e.textContent.replace(/[ \t\n\r]+/g, ' ').trim());
const fueraDePantalla = page => page.evaluate(() => {
  const W = innerWidth, malos = [];
  const recorta = el => { for (let p = el.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(cs.overflowX)) return true; } return false; };
  document.querySelectorAll('.site *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > W + 1 || r.left < -1) && !recorta(el)) malos.push((el.className && el.className.baseVal === undefined ? el.className : el.tagName) + ' ' + Math.round(r.left) + '→' + Math.round(r.right));
  });
  return { sw: document.documentElement.scrollWidth, W, malos: malos.slice(0, 8) };
});
/* Letra de menos de 13 px y etiquetas chicas en mayúsculas (el diseño no las usa) */
const letraChica = page => page.evaluate(() => {
  const chicas = [], mayus = [];
  const tw = document.createTreeWalker(document.querySelector('.site'), NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode, el = t.parentElement;
    if (!t.textContent.trim() || !el || !el.getClientRects().length || el.closest('.a-sr, svg')) continue;
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    if (fs < 13) chicas.push(`${el.className || el.tagName} ${fs}px "${t.textContent.trim().slice(0, 24)}"`);
    if (cs.textTransform === 'uppercase' && fs < 20) mayus.push(`${el.className || el.tagName} ${fs}px "${t.textContent.trim().slice(0, 24)}"`);
  }
  return { chicas: chicas.slice(0, 6), mayus: mayus.slice(0, 6) };
});
/* El indicador de vidrio de un selector está detrás del botón elegido */
const indicadorEn = (page, grupo) => page.$eval(grupo, g => {
  const i = g.querySelector(':scope > .ind').getBoundingClientRect(), b = g.querySelector('[aria-checked="true"], [aria-selected="true"]').getBoundingClientRect();
  return Math.abs(i.left - b.left) <= 1.5 && Math.abs(i.top - b.top) <= 1.5 && Math.abs(i.width - b.width) <= 1.5 && Math.abs(i.height - b.height) <= 1.5;
});


(async () => {
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  BASE = `http://127.0.0.1:${servidor.address().port}/index.html`;
  PLANTEL = BASE.replace('index.html', 'plantel.html');
  const browser = await chromium.launch();

  /* ---------- 1. Teléfono, datos de ejemplo ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { touch: true });
    ok(errores(logs).length === 0 && avisos(logs).length === 0, 'teléfono: sin errores ni avisos en la consola', logs);
    ok(await page.isVisible('.a-hero [data-demo]'), 'se ve el aviso de datos de ejemplo en la portada');
    /* Barra de arriba: Instagram y Facebook (de datos.js) y el botón del modo claro */
    const arriba = await page.$$eval('[data-redes] a', l => l.map(a => [a.getAttribute('aria-label'), a.getAttribute('href'), a.target]));
    ok(JSON.stringify(arriba) === JSON.stringify([['Instagram', 'https://www.instagram.com/universitariovmhandball', '_blank'], ['Facebook', 'https://www.facebook.com/universitariovmhandball/', '_blank']]), 'arriba: Instagram y Facebook, en otra pestaña', arriba);
    ok(await page.isVisible('[data-boton-tema]') && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'false', 'arriba: botón del modo claro, apagado (la web empieza oscura)');
    ok((await page.$$eval('[data-social] a', l => l.map(a => a.getAttribute('aria-label')))).join() === 'Instagram,Facebook', 'pie: Instagram y Facebook');
    const secs = await page.$$eval('main > [data-sec]', s => s.map(x => x.id).join());
    ok(secs === 'inicio,proximos,fixture,categorias,primera-practica,jugadores,novedades,galeria,familias,sumate,donde', 'inicio: las bandas en orden', secs);
    const bandas = await page.$$eval('main > section', s => s.map(x => getComputedStyle(x).backgroundColor).join(' | '));
    ok(/rgb\(211, 47, 47\)/.test(bandas) && /rgb\(26, 35, 126\)/.test(bandas) && !/rgb\(1\d\d, \d+, 2\d\d\)/.test(bandas), 'inicio: bandas rojas y azules, sin violeta', bandas);
    ok(!(await page.$('.a-num, .a-kicker')), 'inicio: sin numeración 01/02 ni etiquetas sobre los títulos');
    ok(await page.$('.a-dnav a[href="plantel.html"]') && await page.$('[data-menu] a[href="plantel.html"]'), 'menús: "Plantel" lleva a su página');
    /* La cancha de la portada: la jugadora sin pelota (la pelota es la que vuela al arco) */
    const cancha = await page.evaluate(() => ({ fig: document.querySelectorAll('[data-tirador] .fig-c').length, pelotaFig: document.querySelectorAll('[data-tirador] .ball').length, pelota: !!document.querySelector('.a-pelota circle'), tapas: document.querySelectorAll('.a-album .fig-c').length, albumes: document.querySelectorAll('.a-album').length }));
    ok(cancha.fig === 1 && cancha.pelotaFig === 0 && cancha.pelota && cancha.tapas === cancha.albumes && cancha.albumes > 0, 'dibujos: la jugadora que tira en la cancha y uno en cada tapa de álbum', cancha);
    ok(/desde los 8 años hasta Primera/.test(await texto(page, '[data-lead]')), 'portada: la bajada sale de las categorías', await texto(page, '[data-lead]'));
    /* Próximos partidos: femenino y masculino a la vez */
    const cards = await page.$$eval('[data-proximos] .a-pcard', cs => cs.map(c => c.textContent.replace(/\s+/g, ' ').trim()));
    ok(cards.length === 2 && /^Femenino/.test(cards[0]) && /^Masculino/.test(cards[1]), 'próximos: una tarjeta femenina y una masculina', cards);
    ok(/UNRC vs Universitario VM/.test(cards[0]) && /16:00 h/.test(cards[0]) && /Río Cuarto · Visitante/.test(cards[0]) && /18:00 h/.test(cards[1]), 'próximos: UNRC vs Universitario VM (visitante: el local primero), con hora y lugar', cards);
    ok((await page.getAttribute('[data-proximos] .a-pcard:first-child .a-cd', 'aria-label')) === 'Faltan 9 días y 1 hora' && /09\s*días\s*01\s*hora/.test(cards[0]), 'próximos: cuenta regresiva (9 días y 1 hora)', cards[0]);
    ok((await page.$$('[data-proximos] [data-agendar]')).length === 2, 'próximos: cada tarjeta se puede agendar');
    ok((await texto(page, '[data-temporada]')) === 'Temporada 2026 · Liga Universitaria', 'próximos: temporada y torneo (de los partidos)', await texto(page, '[data-temporada]'));
    const marca = await page.evaluate(() => ({ img: (document.querySelector('.a-top img.a-mark') || {}).naturalWidth, pie: (document.querySelector('.a-foot-logo') || {}).naturalWidth, wm: document.querySelector('.a-wm').innerText.replace(/\s+/g, ' '), label: document.querySelector('.a-logo').getAttribute('aria-label'), gigante: document.querySelector('[data-gigante]').textContent }));
    ok(marca.img > 0 && marca.pie > 0, 'escudo: se carga arriba y en el pie', marca);
    ok(marca.wm === 'Universitario VM Handball' && marca.label === 'Universitario VM Handball, ir al inicio' && marca.gigante === 'UNIVERSITARIO', 'logo: el nombre en dos renglones, el enlace se anuncia con el nombre y el cierre dice UNIVERSITARIO', marca);
    ok(!(await page.isVisible('[data-slide]')), 'teléfono: sin flechas en la galería');
    ok(!(await page.$eval('[data-top]', t => t.classList.contains('solid'))), 'barra: transparente sobre la portada');
    ok(!(await page.$eval('[data-barra]', b => b.classList.contains('ver'))), 'barra de abajo: escondida en la portada');

    // Menú
    await page.click('[data-burger]'); await espera(300);
    ok(await page.isVisible('[data-menu] a') && (await page.getAttribute('[data-burger]', 'aria-expanded')) === 'true' && await page.evaluate(() => document.documentElement.classList.contains('sin-scroll')), 'menú: abre a pantalla completa y la página no se mueve debajo');
    await page.keyboard.press('Escape'); await espera(300);
    ok(!(await page.isVisible('[data-menu] a')) && await page.evaluate(() => document.activeElement.matches('[data-burger]')) && !(await page.evaluate(() => document.documentElement.classList.contains('sin-scroll'))), 'menú: Escape lo cierra y vuelve el foco al botón');
    await page.click('[data-burger]'); await espera(300);
    await page.mouse.click(182, 34); await espera(300);
    ok(!(await page.isVisible('[data-menu] a')), 'menú: tocar afuera lo cierra');
    await page.click('[data-burger]'); await espera(300);
    await page.click('[data-menu] a[href="#galeria"]');
    await quieto(page);
    const tp = await topSec(page, 'galeria');
    ok(!(await page.isVisible('[data-menu] a')) && Math.abs(tp - BAJO(390)) <= 3, 'menú: el enlace cierra el menú y deja Galería justo debajo de la barra', tp);
    ok(page.url().endsWith('#galeria'), 'la dirección queda con #galeria', page.url());
    ok(await page.$eval('[data-top]', t => t.classList.contains('solid')), 'barra: al bajar se vuelve una píldora de vidrio');
    ok(await page.$eval('[data-barra]', b => b.classList.contains('ver')) && (await page.$eval('[data-barra] a', a => a.tabIndex)) === 0, 'barra de abajo: aparece después de la portada');

    // Rama: los selectores del fixture y de la galería están sincronizados
    await page.evaluate(() => document.getElementById('fixture').scrollIntoView()); await espera(200);
    await page.click('#fixture [data-rama="masc"]'); await espera(450);
    ok((await page.$$('.a-match .a-rama.fem')).length === 0, 'rama: el fixture no muestra partidos femeninos');
    ok((await page.$$('.a-album .a-rama.fem')).length === 0 && (await page.getAttribute('#galeria [data-rama="masc"]', 'aria-checked')) === 'true', 'rama: la galería también filtra (selectores sincronizados)');
    ok((await page.$$('[data-proximos] .a-pcard')).length === 2, 'rama: los próximos partidos siguen mostrando las dos ramas');
    ok(await indicadorEn(page, '#fixture [data-seg]') && await indicadorEn(page, '#galeria [data-seg]'), 'rama: el indicador de vidrio queda detrás de "Masculino" en los dos selectores');
    await page.click('#fixture [data-rama="todos"]');
    ok((await page.getAttribute('#galeria [data-rama="todos"]', 'aria-checked')) === 'true' && (await page.$$('.a-match .a-rama.fem')).length > 0, 'rama: volver a Todo');

    // Fixture: la lista muestra lo que viene (los próximos 4, el equipo pidió no más)
    const fx = () => page.$$eval('.a-fx .a-match', els => els.map(e => e.dataset.day));
    const fxK = () => page.textContent('.a-fx-k');
    ok(/Lo que viene/.test(await fxK()) && JSON.stringify(await fx()) === JSON.stringify(['2026-12-19', '2026-12-19', '2026-12-26', '2027-01-02']), 'fixture: la lista muestra los próximos 4, aunque pasen al mes que viene', await fx());
    await page.click('#fixture [data-rama="fem"]');
    ok(JSON.stringify(await fx()) === JSON.stringify(['2026-12-19', '2027-01-02', '2027-01-13', '2027-01-16']) && (await page.$$('.a-fx .a-rama.masc')).length === 0, 'fixture: con Femenino, los próximos 4 de femenino y las actividades', await fx());
    await page.click('#fixture [data-rama="todos"]');

    // Calendario
    const titulo = () => page.textContent('.a-cal-title');
    ok(/^Diciembre\s*2026$/.test((await titulo()).trim()), 'calendario: abre en Diciembre 2026', await titulo());
    await page.click('[data-mes="1"]');
    ok(/enero\s*2027/i.test(await titulo()), 'calendario: siguiente → enero 2027', await titulo());
    for (let i = 0; i < 3; i++) await page.click('[data-mes="1"]');
    ok(/abril\s*2027/i.test(await titulo()) && /No hay partidos este mes/.test(await page.textContent('[data-cal]')) && !(await page.$('[data-ir-mes]')) && (await fx()).length === 4, 'calendario: abril vacío, sin "Lo próximo", y la lista sigue con lo que viene', await titulo());
    await page.click('[data-hoy]');
    ok(/diciembre\s*2026/i.test(await titulo()), 'calendario: "Volver a hoy"');
    for (let i = 0; i < 4; i++) await page.click('[data-mes="-1"]');
    const ago = await page.textContent('[data-cal]');
    ok(/agosto\s*2026/i.test(await titulo()) && /Lo próximo: sáb 5 sep/.test(ago), 'calendario: agosto vacío ofrece "Lo próximo: sáb 5 sep"', ago.slice(-200));
    await page.click('[data-ir-mes]');
    ok(/septiembre\s*2026/i.test(await titulo()), 'calendario: "Lo próximo" salta a septiembre', await titulo());
    ok((await page.evaluate(() => document.activeElement.dataset.day)) === '2026-09-05', 'calendario: "Lo próximo" deja el foco en ese día');
    await page.click('[data-hoy]');
    const y0 = await page.evaluate(() => scrollY);
    await page.click('.a-d[data-day="2026-12-19"]');
    await espera(1000);
    const dia19 = await page.$$eval('.a-fx .a-match', els => els.map(e => [e.dataset.day, Math.round(e.getBoundingClientRect().top)]));
    ok(dia19.length === 2 && dia19.every(([d]) => d === '2026-12-19') && /Sábado 19 de diciembre/.test(await fxK()) && (await page.$('.a-d.sel[data-day="2026-12-19"]')), 'calendario: tocar el 19 marca el día y muestra sus 2 partidos', { dia19, k: await fxK() });
    ok(dia19[0][1] > 0 && dia19[0][1] < 844 && (await page.evaluate(() => scrollY)) > y0, 'calendario: en el teléfono baja hasta los partidos del día', { dia19, y0 });
    await page.click('#fixture [data-rama="masc"]');
    ok(JSON.stringify(await fx()) === '["2026-12-19"]' && (await page.$$('.a-fx .a-rama.masc')).length === 1, 'calendario: con un día elegido, la rama filtra lo de ese día', await fx());
    await page.click('#fixture [data-rama="todos"]');
    await page.click('[data-ver-proximos]');
    ok(/Lo que viene/.test(await fxK()) && (await fx()).length === 4 && !(await page.$('.a-d.sel')) && (await page.evaluate(() => document.activeElement.dataset.day)) === '2026-12-19', 'calendario: "Ver lo que viene" vuelve a la lista y deja el foco en el día', await fxK());
    await page.click('.a-d[data-day="2026-12-05"]');
    const res = await page.$$eval('.a-fx .a-res', els => els.map(e => [e.querySelector('[aria-hidden]').textContent, e.querySelector('.a-sr').textContent, (e.textContent.match(/\d+–\d+/) || [''])[0]].join(' ')));
    ok(/Sábado 5 de diciembre/.test(await fxK()) && JSON.stringify(res) === JSON.stringify(['G Ganado 27–22', 'G Ganado 22–18']), 'calendario: un día que ya se jugó muestra los resultados (y el lector de pantalla oye "Ganado")', res);
    await page.click('.a-d[data-day="2026-12-05"]');
    ok(/Lo que viene/.test(await fxK()) && !(await page.$('.a-d.sel')), 'calendario: tocar de nuevo el día elegido vuelve a lo que viene');
    await page.click('.a-d[data-day="2026-12-05"]');
    await page.click('.a-d[data-day="2026-12-15"]');
    ok(/Lo que viene/.test(await fxK()) && (await fx()).length === 4 && !(await page.$('.a-d.sel')), 'calendario: tocar un día vacío vuelve a lo que viene');

    // Agendar (desde la tarjeta femenina de los próximos)
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-proximos] .a-pcard:first-child [data-agendar]')]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'partido-2026-12-19.ics', 'agendar: nombre del archivo', dl.suggestedFilename());
    ok(/DTSTART:20261219T160000/.test(ics) && /DTEND:20261219T180000/.test(ics) && /SUMMARY:Handball Femenino: UNRC vs Universitario VM/.test(ics) && /PRODID:-\/\/Universitario VM Handball\/\//.test(ics) && /LOCATION:Río Cuarto/.test(ics), 'agendar: contenido del .ics', ics);

    // Categorías: buscador por año de nacimiento y pestañas
    const tabs = await page.$$eval('[data-tabs] [role="tab"]', t => t.map(x => x.textContent));
    ok(tabs.join() === 'Mini,Infantiles,Menores,Cadetes,Juveniles,Primera', 'categorías: una pestaña por categoría y Primera', tabs);
    const ficha = () => texto(page, '[data-ficha]');
    ok(/^MINI|^Mini/.test(await ficha()) && /Nacid@s en 2016, 2017 y 2018/.test(await ficha()) && /martes y jueves · 17 a 18 h/.test(await ficha()) && /Acá todo es juego/.test(await ficha()), 'categorías: empieza en Mini, con años, horario y qué hacen', await ficha());
    ok(/horarios son de muestra/.test(await texto(page, '[data-cat-nota]')), 'categorías: los horarios de muestra están marcados');
    await page.fill('[data-anio]', '2013');
    ok((await page.getAttribute('#tab-cat-menores', 'aria-selected')) === 'true' && (await texto(page, '[data-res]')) === 'Entrenás en Menores.' && /Nacid@s en 2012 y 2013/.test(await ficha()), 'buscador: 2013 → Menores', await texto(page, '[data-res]'));
    ok((await page.inputValue('#f-anio')) === '2013' && /Año de nacimiento: 2013 \(Menores\)/.test(await page.textContent('[data-prev]')), 'buscador: el año queda puesto en el formulario');
    await espera(400);
    ok(await indicadorEn(page, '[data-tabs]'), 'buscador: el indicador de vidrio queda detrás de la pestaña elegida');
    await page.fill('[data-anio]', '2005');
    ok((await page.getAttribute('#tab-primera', 'aria-selected')) === 'true' && /Nacid@s en 2007 o antes/.test(await ficha()) && /Femenino: lunes, miércoles y viernes · 19 h/.test(await ficha()), 'buscador: 2005 → Primera, con los horarios de cada rama', await ficha());
    ok((await page.getAttribute('[data-ficha] .a-datos a', 'href')) === 'plantel.html#primera' && /14 jugadoras y 14 jugadores/.test(await ficha()), 'buscador: Primera enlaza a su plantel');
    await page.fill('[data-anio]', '2020');
    ok(/Todavía es chic@ para Mini, que arranca a los 8 años/.test(await texto(page, '[data-res]')), 'buscador: muy chic@ para Mini', await texto(page, '[data-res]'));
    await page.fill('[data-anio]', '2031');
    ok(/Revisá el año/.test(await texto(page, '[data-res]')), 'buscador: año imposible');
    await page.fill('[data-anio]', '20a1');
    ok((await page.inputValue('[data-anio]')) === '201' && /O tocá la categoría/.test(await texto(page, '[data-res]')), 'buscador: solo acepta números');
    await page.click('#tab-cat-cadetes');
    ok((await page.getAttribute('#tab-cat-cadetes', 'aria-selected')) === 'true' && (await page.getAttribute('[data-ficha]', 'aria-labelledby')) === 'tab-cat-cadetes' && /Nacid@s en 2010 y 2011/.test(await ficha()), 'pestañas: tocar Cadetes muestra su ficha');
    await page.focus('#tab-cat-cadetes'); await page.keyboard.press('ArrowRight');
    ok((await page.getAttribute('#tab-cat-juveniles', 'aria-selected')) === 'true' && await page.evaluate(() => document.activeElement.id === 'tab-cat-juveniles') && (await page.$eval('#tab-cat-cadetes', b => b.tabIndex)) === -1, 'pestañas: la flecha derecha pasa a Juveniles (y solo la elegida se alcanza con Tab)');

    // ¿Ya jugás? Las posiciones se suman al mensaje
    await page.click('.pt[data-cod="PI"]');
    ok((await page.getAttribute('.pt[data-cod="PI"]', 'aria-pressed')) === 'true' && /Elegiste pivote\. Ya quedó en tu mensaje\./.test(await texto(page, '[data-pos-sel]')), 'posiciones: tocar Pivote la marca y lo avisa', await texto(page, '[data-pos-sel]'));
    ok(await page.isChecked('input[name="jugo"][value="si"]') && (await page.inputValue('#f-pos')) === 'PI' && await page.$eval('[data-caja-pos]', c => c.classList.contains('on')) && /Ya juega handball, de pivote/.test(await page.textContent('[data-prev]')), 'posiciones: el formulario queda con "Sí, ya juega" y la posición');
    ok((await page.textContent('.pt[data-cod="AR"] text')) === 'Arquer@', 'posiciones: sin rama elegida, dice Arquer@');

    // Formulario (de prueba: los datos fijos no tienen WhatsApp)
    const prev = () => page.textContent('[data-prev]');
    await page.click('[data-form] [type="submit"]');
    ok(/Poné el nombre/.test(await texto(page, '[data-aviso]')) && await page.$eval('#f-nombre', i => i.classList.contains('error')) && await page.evaluate(() => document.activeElement.id === 'f-nombre'), 'formulario: sin nombre avisa, sacude el campo y lo enfoca');
    await page.fill('#f-nombre', '  Juan Pérez ');
    ok(await page.isHidden('[data-aviso]'), 'formulario: al escribir se va el aviso');
    await page.click('[data-form] [type="submit"]');
    ok(/Elegí la rama/.test(await texto(page, '[data-aviso]')) && await page.$eval('[data-radios="rama"]', r => r.classList.contains('error')), 'formulario: sin rama avisa');
    await page.click('[data-radios="rama"] label:has(input[value="fem"])');
    ok((await page.getAttribute('[data-radios="rama"]', 'data-elegido')) === '0' && (await page.textContent('.pt[data-cod="AR"] text')) === 'Arquera' && /Lateral izquierda/.test(await page.textContent('#f-pos')), 'formulario: con Femenino, las posiciones van en femenino');
    ok((await prev()) === '¡Hola! Quiero ir a una práctica de Universitario VM Handball.\nNombre: Juan Pérez\nAño de nacimiento: 2005 (Primera)\nRama: Femenino\nYa juega handball, de pivote\n¿Qué día puedo ir?', 'formulario: el mensaje se arma mientras se completa', await prev());
    await page.click('[data-radios="jugo"] label:has(input[value="no"])');
    ok(/Nunca jugó, arranca de cero/.test(await prev()) && !(await page.$eval('[data-caja-pos]', c => c.classList.contains('on'))) && (await page.getAttribute('.pt[data-cod="PI"]', 'aria-pressed')) === 'false', 'formulario: "Nunca" borra la posición');
    await page.fill('#f-anio', '2013');
    ok((await texto(page, '[data-f-cat]')) === 'Entrena en Menores.', 'formulario: debajo del año dice la categoría');
    await page.click('[data-form] [type="submit"]');
    ok(/Versión de prueba: falta cargar el WhatsApp del club/.test(await texto(page, '[data-aviso]')), 'formulario: sin WhatsApp ni correo, avisa que es de prueba', await texto(page, '[data-aviso]'));
    ok(/Formulario de prueba/.test(await texto(page, '[data-form-nota]')), 'formulario: la nota dice que es de prueba');

    // Familias
    const faq = await page.$$eval('[data-faq] details', d => d.map(x => x.open));
    ok(faq.length === 6 && faq[0] && !faq.slice(1).some(Boolean) && await page.isVisible('[data-faq-nota]'), 'familias: 6 preguntas, la primera abierta, marcadas como muestra', faq);
    await page.click('[data-faq] details:nth-child(4) summary');
    ok(await page.$eval('[data-faq] details:nth-child(4)', d => d.open) && /La primera práctica es para conocernos/.test(await page.textContent('[data-faq] details:nth-child(4)')), 'familias: tocar una pregunta la abre');

    // Dónde entrenamos
    const contacto = await page.$$eval('[data-contacto] li', l => l.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
    ok(contacto.join(' | ') === 'Lugar Gimnasio del Campus, Villa María | Instagram @universitariovmhandball | Facebook universitariovmhandball', 'dónde: lugar y redes', contacto);
    ok(!/Villa María, en Villa María/.test(await texto(page, '[data-club]')), 'dónde: el texto del club no repite la ciudad', await texto(page, '[data-club]'));

    // Barra de abajo: se esconde en el formulario y en el pie
    await page.evaluate(() => document.getElementById('sumate').scrollIntoView()); await espera(500);
    ok(!(await page.$eval('[data-barra]', b => b.classList.contains('ver'))), 'barra de abajo: se esconde en el formulario');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await espera(500);
    ok(!(await page.$eval('[data-barra]', b => b.classList.contains('ver'))), 'barra de abajo: se esconde en el pie');

    // Galería
    const btn = await page.$('[data-album]');
    await btn.scrollIntoViewIfNeeded(); await espera(500);
    await btn.click(); await espera(400);
    const n = await page.$$eval('.lb-th', t => t.length);
    ok((await page.$('.lb.open')) && await page.evaluate(() => document.documentElement.classList.contains('lb-abierto')) && n > 10, 'galería: abre el álbum con sus fotos', n);
    await page.click('.lb-th[data-i="0"]');
    ok((await page.textContent('.lb-c')) === `1 / ${n}`, 'galería: foto 1');
    await page.keyboard.press('ArrowRight');
    ok((await page.textContent('.lb-c')) === `2 / ${n}`, 'galería: flecha derecha → foto 2');
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
    ok((await page.textContent('.lb-c')) === `${n} / ${n}`, 'galería: vuelve a la última');
    const box = await page.$('.lb-img');
    const bb = await box.boundingBox();
    await page.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + bb.width * 0.2, bb.y + bb.height / 2); await page.mouse.up();
    ok((await page.textContent('.lb-c')) === `1 / ${n}`, 'galería: deslizar a la izquierda → siguiente', await page.textContent('.lb-c'));
    ok((await page.$$('.lb svg.ic')).length >= 3, 'galería: el visor tiene sus íconos (cerrar, anterior, siguiente)');
    await page.keyboard.press('Escape');
    ok(await page.isHidden('.lb-one') && await page.isVisible('.lb-grid'), 'galería: Escape vuelve a la grilla');
    await page.keyboard.press('Escape'); await espera(400);
    ok(!(await page.$('.lb')) && !(await page.evaluate(() => document.documentElement.classList.contains('lb-abierto'))), 'galería: Escape cierra el álbum');
    ok(await page.evaluate(() => document.activeElement.matches('[data-album]')), 'galería: el foco vuelve al álbum');

    // Botón principal y logo
    await page.evaluate(() => scrollTo(0, 0)); await espera(300);
    await page.click('.a-hero [data-cta]'); await quieto(page);
    ok(Math.abs((await topSec(page, 'sumate')) - BAJO(390)) <= 3, 'botón "Quiero ir a una práctica" lleva al formulario, debajo de la barra', await topSec(page, 'sumate'));
    await page.click('.a-logo'); await quieto(page);
    ok((await page.evaluate(() => scrollY)) === 0 && !page.url().includes('#'), 'el logo vuelve arriba y limpia la dirección', page.url());

    const lc = await letraChica(page);
    ok(lc.chicas.length === 0 && lc.mayus.length === 0, 'teléfono: ninguna letra de menos de 13 px ni etiquetas chicas en mayúsculas', lc);
    const chicos = await page.$$eval('.a-btn, .a-sq, .a-ib, .a-redes a, .a-burger, .a-seg button, .a-tabs button, .a-social a, .a-radios span, .a-legend button, .a-more, .a-mas', els => els.filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => [e.className || e.tagName, Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 44));
    ok(chicos.length === 0, 'teléfono: botones y enlaces sueltos de 44 px de alto como mínimo', chicos);
    ok(errores(logs).length === 0, 'teléfono: sin errores después de usarla', errores(logs));
    await ctx.close();
  }

  /* ---------- 1b. Página del plantel (teléfono) ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { touch: true, pagina: 'plantel' });
    ok(errores(logs).length === 0 && avisos(logs).length === 0, 'plantel: sin errores ni avisos en la consola', logs);
    ok((await page.title()) === 'Plantel · Universitario VM Handball' && (await page.textContent('h1')).trim() === 'Plantel', 'plantel: su título');
    ok(/Primera femenina y masculina, y categorías inferiores desde los 8 años\./.test(await page.textContent('[data-plantel-intro]')), 'plantel: la bajada nombra primera e inferiores', await page.textContent('[data-plantel-intro]'));
    const stats = (await page.$$eval('[data-stats] div', d => d.map(x => x.innerText.replace(/\s+/g, ' ').trim()))).join(' | ');
    ok(/^28 jugador@s \| 6 categorías \| 3 prácticas por semana$/i.test(stats), 'plantel: 28 jugador@s, 6 categorías y 3 prácticas', stats);
    ok((await page.$$('[data-art="team"] .fig-c')).length === 3 && await page.$('[data-art="team"] svg[role="img"]'), 'plantel: ilustración con tres jugadores');
    ok((await page.getAttribute('.a-dnav a[href="plantel.html"]', 'aria-current')) === 'page' && (await page.getAttribute('[data-menu] a[href="plantel.html"]', 'aria-current')) === 'page', 'plantel: los menús marcan Plantel');
    ok((await page.getAttribute('.a-logo', 'href')) === 'index.html', 'plantel: el logo vuelve al inicio');
    ok((await page.$$('[data-roster] .a-squad')).length === 2, 'primera: femenino y masculino');
    await page.click('[data-seg] [data-rama="masc"]'); await espera(400);
    ok((await page.$$('[data-roster] .a-squad')).length === 1 && /Masculino/.test(await page.textContent('[data-roster] .a-squad-t')) && await indicadorEn(page, '[data-seg]'), 'primera: muestra solo masculino');
    await page.click('[data-seg] [data-rama="todos"]');
    ok((await page.$$('[data-roster] .a-squad')).length === 2, 'primera: volver a Todo');
    // Categorías inferiores
    const tarjetas = (await page.$$eval('.a-cat', cs => cs.map(c => [c.querySelector('h3').textContent, (c.querySelector('.a-cat-ed b') || {}).textContent, (c.querySelector('.a-cat-ed span') || {}).textContent, c.querySelector('.a-cat-pl').textContent.trim()].join(' / ')))).join(' | ');
    ok(tarjetas === 'Mini / 8 a 10 años / Nacid@s en 2016, 2017 y 2018 / Plantel: pronto | Infantiles / 11 a 12 años / Nacid@s en 2014 y 2015 / Plantel: pronto | Menores / 13 a 14 años / Nacid@s en 2012 y 2013 / Plantel: pronto | Cadetes / 15 a 16 años / Nacid@s en 2010 y 2011 / Plantel: pronto | Juveniles / 17 a 18 años / Nacid@s en 2008 y 2009 / Plantel: pronto', 'inferiores: las 5 categorías con edades y años de nacimiento, en orden', tarjetas);
    ok(/Hay lugar desde los 8 años y no hace falta experiencia\./.test(await page.textContent('.a-fin')) && (await page.getAttribute('.a-fin a', 'href')) === 'index.html#sumate', 'plantel: cierre "Hay lugar desde los 8 años" con el botón para sumarse');
    /* Números de camiseta: el número grande no pisa el nombre */
    const pisa = await page.$$eval('.a-pl', pl => pl.filter(p => { const n = p.querySelector('.a-pl-n'), f = p.querySelector('.a-pl-f'); return n && n.getBoundingClientRect().bottom > f.getBoundingClientRect().top + 1; }).length);
    ok(pisa === 0, 'plantel: el número de camiseta no pisa el nombre', pisa);
    const lc = await letraChica(page);
    ok(lc.chicas.length === 0 && lc.mayus.length === 0, 'plantel: ninguna letra de menos de 13 px ni etiquetas chicas en mayúsculas', lc);
    // Del menú del plantel a una sección del inicio
    await page.click('[data-burger]'); await espera(300);
    await Promise.all([page.waitForNavigation(), page.click('[data-menu] a[href="index.html#fixture"]')]);
    await page.evaluate(() => document.fonts.ready); await espera(900);
    ok(page.url().endsWith('/index.html#fixture') && Math.abs((await topSec(page, 'fixture')) - BAJO(390)) <= 3, 'plantel → inicio: "Fixture" abre el inicio con el fixture debajo de la barra', page.url());
    ok(errores(logs).length === 0, 'plantel: sin errores después de usarla', errores(logs));
    await ctx.close();
  }

  /* ---------- 1c. Una categoría con su plantel cargado (y datos mal escritos) ---------- */
  {
    const datos = conCambios(`
      const c = D.categorias.find(x => x.nombre === 'Cadetes');
      c.femenino = [{ numero: 4, nombre: 'Ana', apellido: 'Paz', posicion: 'CE' }, { numero: 9, nombre: 'Eva', apellido: 'Sol', posicion: 'PI' }];
      c.masculino = [{ numero: 1, nombre: 'Juan', apellido: 'Ríos', posicion: 'AR' }];
      D.categorias.push({ nombre: 'Escuelita', edades: 'Desde los 6' });
      D.categorias.push({ edades: '5 a 7 años' });`);
    const { ctx, page, logs } = await abrir(browser, { datos, pagina: 'plantel', touch: true });
    ok(errores(logs).length === 0, 'categoría con plantel: sin errores', errores(logs));
    ok(avisos(logs).some(l => /categorias, renglón 7: falta el nombre/.test(l.x)), 'categoría sin nombre: avisa en la consola', avisos(logs));
    const tarj = await page.$$eval('.a-cat', cs => cs.map(c => [c.querySelector('h3').textContent, (c.querySelector('.a-cat-ed b') || {}).textContent, c.querySelector('.a-cat-pl').textContent.trim()].join(' / ')));
    ok(tarj.length === 6 && tarj[3] === 'Cadetes / 15 a 16 años / 2 jugadoras · 1 jugador' && (await page.getAttribute('.a-cat:nth-child(4) a.a-cat-pl', 'href')) === '#cat-cadetes', 'categoría con plantel: la tarjeta cuenta jugadoras y jugadores y lleva a la lista', tarj);
    ok(tarj[5] === 'Escuelita / Desde los 6 / Plantel: pronto' && !(await page.$('.a-cat:nth-child(6) .a-cat-ed span')), 'edades sin "8 a 10": se muestra el texto tal cual, sin años de nacimiento', tarj[5]);
    ok((await page.$$('#cat-cadetes .a-squad')).length === 2 && /Cadetes · Femenino/.test(await page.textContent('#cat-cadetes')), 'categoría con plantel: su lista, por rama', await page.textContent('#cat-cadetes .a-squad-t'));
    ok(/^31 jugador@s/i.test((await page.innerText('[data-stats]')).replace(/\s+/g, ' ')) && /7\s*categorías/i.test(await page.innerText('[data-stats]')), 'estadísticas: suman los de las categorías', await page.innerText('[data-stats]'));
    await page.click('.a-cat:nth-child(4) a.a-cat-pl'); await quieto(page);
    const tc = await page.$eval('#cat-cadetes', e => Math.round(e.getBoundingClientRect().top));
    ok(tc >= BAJO(390) && tc <= BAJO(390) + 24, 'categoría con plantel: el enlace lleva a su lista, debajo de la barra', tc);
    await page.evaluate(() => document.querySelector('[data-seg] [data-rama="fem"]').click()); await espera(300);
    ok((await page.$$('#cat-cadetes .a-squad')).length === 1 && (await page.$$('[data-roster] .a-squad')).length === 1, 'categoría con plantel: el filtro de rama también la filtra');
    await ctx.close();
    /* En el inicio, la ficha de Cadetes cuenta su plantel y lleva a la otra página */
    const ini = await abrir(browser, { datos, touch: true });
    await ini.page.click('#tab-cat-cadetes');
    ok((await ini.page.getAttribute('[data-ficha] .a-datos a', 'href')) === 'plantel.html#cat-cadetes' && /2 jugadoras y 1 jugador/.test(await texto(ini.page, '[data-ficha]')), 'categoría con plantel: la ficha del inicio enlaza a su lista');
    ok((await ini.page.$$('[data-tabs] [role="tab"]')).length === 7, 'categoría sin edades en números: igual tiene su pestaña');
    await ini.ctx.close();
  }

  /* ---------- 1d. Modo claro: el botón de arriba, y queda guardado para la otra página ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { w: 390, h: 844 });
    const fondo = () => page.evaluate(() => getComputedStyle(document.querySelector('.site-a')).backgroundColor);
    ok((await fondo()) === 'rgb(11, 16, 48)' && !(await page.evaluate(() => document.documentElement.dataset.tema)), 'tema: empieza oscuro', await fondo());
    await page.click('[data-boton-tema]');
    const claro = await page.evaluate(() => ({ tema: document.documentElement.dataset.tema, guardado: localStorage.getItem('hb-tema'), meta: document.querySelector('meta[name="theme-color"]').content, h2: getComputedStyle(document.querySelector('#fixture h2')).color, roja: getComputedStyle(document.querySelector('#proximos h2')).color, tapa: getComputedStyle(document.querySelector('.a-album-t')).color, hero: getComputedStyle(document.querySelector('.a-h1')).color }));
    ok(claro.tema === 'claro' && claro.guardado === 'claro' && claro.meta === '#1A237E' && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'true', 'tema: el botón pasa a claro y lo guarda', claro);
    ok((await fondo()) === 'rgb(255, 255, 255)' && claro.h2 === 'rgb(14, 18, 51)', 'tema claro: fondo blanco y letras azul oscuro', { fondo: await fondo(), h2: claro.h2 });
    ok(claro.roja === 'rgb(255, 255, 255)' && claro.hero === 'rgb(255, 255, 255)', 'tema claro: en la portada y en las bandas de color la letra sigue blanca', claro);
    ok(claro.tapa === 'rgb(242, 243, 250)', 'tema claro: las tapas de los álbumes siguen oscuras con letra clara', claro.tapa);
    const lc = await letraChica(page);
    ok(lc.chicas.length === 0, 'tema claro: ninguna letra de menos de 13 px', lc);
    await page.goto(PLANTEL, { waitUntil: 'load' }); await espera(200);
    ok((await page.evaluate(() => document.documentElement.dataset.tema)) === 'claro' && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'true', 'tema: en la página del plantel sigue claro');
    await page.click('.a-ph1'); await page.click('.a-lead');
    ok((await page.evaluate(() => document.documentElement.dataset.tema)) === 'claro', 'tema: entrando ya en claro, tocar otra parte de la página no cambia el tema');
    await page.click('[data-boton-tema]');
    ok(!(await page.evaluate(() => document.documentElement.dataset.tema)) && (await page.evaluate(() => localStorage.getItem('hb-tema'))) === 'oscuro' && (await fondo()) === 'rgb(11, 16, 48)', 'tema: el botón vuelve a oscuro');
    ok(errores(logs).length === 0, 'tema: sin errores', errores(logs));
    await ctx.close();
  }

  /* ---------- 1e. Sin figuras.js: la página anda igual, sin dibujos ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { rutas: [['**/js/figuras.js', r => r.fulfill({ status: 404, body: '' })]] });
    ok(errores(logs).filter(l => !/figuras\.js/.test(l.x) && !/Failed to load resource.*404/.test(l.x)).length === 0 && (await page.$$('.a-album')).length > 0 && (await page.$$('.fig-c')).length === 0 && await page.$('.a-pelota circle'), 'sin figuras.js: sin errores y sin dibujos (la cancha sigue)', errores(logs));
    await ctx.close();
  }

  /* ---------- 1f. Figuras: el relleno es solo el cuerpo; los huecos entre brazos, piernas y cuerpo quedan vacíos ---------- */
  {
    const { ctx, page } = await abrir(browser, { w: 390, h: 844 });
    const mal = await page.evaluate(() => {
      const F = window.HB_FIGURAS, ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg'); document.body.appendChild(svg);
      const p = document.createElementNS(ns, 'path'); svg.appendChild(p);
      const dentro = (n, x, y) => { p.setAttribute('d', F[n].cuerpo); return p.isPointInFill(new DOMPoint(x, y)); };
      /* Puntos en el cuadro de 512 de cada figura: huecos (entre el brazo y el cuerpo, entre las piernas) y partes del cuerpo */
      const huecos = { pique: [[133, 232], [192, 325], [311, 219]], pase: [[200, 235], [200, 380]], arquero: [[230, 110], [300, 440]], salto: [[154, 212], [130, 383]], tiro: [[300, 230], [360, 380]] };
      const cuerpo = { pique: [[230, 140], [112, 195], [128, 400]], pase: [[120, 200], [270, 200], [330, 350]], arquero: [[300, 250], [130, 400], [420, 92]], salto: [[230, 190], [215, 290], [150, 345]], tiro: [[200, 210], [40, 100], [262, 380]] };
      const out = [];
      for (const n in huecos) {
        huecos[n].forEach(([x, y]) => { if (dentro(n, x, y)) out.push(`${n}: relleno en el hueco ${x},${y}`); });
        cuerpo[n].forEach(([x, y]) => { if (!dentro(n, x, y)) out.push(`${n}: sin relleno en el cuerpo ${x},${y}`); });
      }
      svg.remove();
      return out;
    });
    ok(mal.length === 0, 'figuras: el relleno cubre el cuerpo y deja vacíos los huecos entre brazos, piernas y cuerpo', mal);
    await ctx.close();
  }

  /* ---------- 2. Anchos: nada se sale de la pantalla (en las dos páginas) ---------- */
  for (const pagina of ['inicio', 'plantel']) for (const w of [320, 360, 414, 819, 820, 1024, 1280, 1920]) {
    const { ctx, page } = await abrir(browser, { w, h: 800, reducido: true, touch: w < 820, pagina });
    const r = await fueraDePantalla(page);
    ok(r.sw <= w && r.malos.length === 0, `${pagina} ${w}: nada se sale de la pantalla`, r);
    /* Textos grandes de más de un renglón: con aire entre renglones (las tildes y la Ñ no tocan el renglón de arriba) */
    const apretados = await page.$$eval('.a-h1, .a-ph1, .a-pcard-t, .a-match h4, .a-feat h3, .a-album-t, .a-pl-l, .a-cat h3, main h2, .a-squad-t, .a-ficha-n, .a-menu a', els => els.filter(e => { const cs = getComputedStyle(e); return parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) < (e.matches('.a-h1, .a-ph1, .a-ficha-n') ? 0.85 : 0.94); }).map(e => e.className || e.tagName));
    ok(apretados.length === 0, `${pagina} ${w}: los títulos tienen aire entre renglones`, apretados);
    /* Apellidos, nombres de categorías y títulos de una sola palabra: nunca se parten por la mitad */
    const partidas = await page.$$eval('.a-pl-l, .a-cat h3, .a-ph1, main h2, .a-squad-t, .a-ficha-n', els => els.filter(e => {
      if (!e.getClientRects().length) return false;
      const palabras = e.firstChild && e.firstChild.nodeType === 3 ? e.firstChild.textContent.trim().split(/\s+/) : [e.textContent.trim()];
      const r = document.createRange(); r.selectNodeContents(e.firstChild || e);
      const renglones = new Set([...r.getClientRects()].map(c => Math.round(c.top))).size;
      return renglones > palabras.length;
    }).map(e => e.textContent.trim()));
    ok(partidas.length === 0, `${pagina} ${w}: ninguna palabra se parte por la mitad`, partidas);
    /* El UNIVERSITARIO del cierre entra entero (la itálica no se corta a la derecha) */
    const gig = await page.$eval('[data-gigante]', t => { const b = t.getBBox(), svg = t.ownerSVGElement.viewBox.baseVal; return [Math.round(b.x), Math.round(b.x + b.width), svg.width]; });
    ok(gig[0] >= 0 && gig[1] <= gig[2], `${pagina} ${w}: UNIVERSITARIO entra entero en el cierre`, gig);
    await ctx.close();
  }

  /* ---------- 2b. Barra de arriba: el escudo, el nombre y los botones entran sin pisarse ---------- */
  for (const w of [320, 340, 350, 360, 375, 390, 414, 820, 1024, 1100, 1440]) {
    const { ctx, page } = await abrir(browser, { w, h: 700, reducido: true, touch: w < 820 });
    for (const estado of ['portada', 'al bajar']) {
      if (estado === 'al bajar') { await page.evaluate(() => scrollTo(0, 1600)); await espera(300); }
      const r = await page.evaluate(() => {
        const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
        const piezas = ['.a-top .a-mark', '.a-wm', '.a-dnav', '.a-acc'].map(s => document.querySelector(s)).filter(vis);
        const cajas = piezas.map(el => el.getBoundingClientRect());
        const pisadas = cajas.slice(1).filter((c, i) => c.left < cajas[i].right + 4).length;
        const wm = document.querySelector('.a-wm'), b = document.querySelector('[data-burger]'), top = document.querySelector('.a-top').getBoundingClientRect();
        const botones = [...document.querySelectorAll('.a-acc a, .a-acc button')].filter(vis).map(x => x.getBoundingClientRect()).filter(x => x.width < 42 || x.height < 44).length;
        return { pisadas, nombre: vis(wm), cortado: vis(wm) && [...wm.querySelectorAll('b, span')].some(x => x.scrollWidth > x.clientWidth + 1), menu: vis(b) ? Math.round(b.getBoundingClientRect().width) : null, borde: Math.round(top.right - cajas[cajas.length - 1].right), dentro: top.left >= 0 && top.right <= innerWidth, botones };
      });
      ok(r.pisadas === 0 && !r.cortado && r.nombre === (w >= 350) && (w >= 1100 ? r.menu === null : r.menu === 44) && r.borde >= 8 && r.dentro && r.botones === 0, `barra (${w}, ${estado}): ${w >= 350 ? 'escudo y nombre' : 'solo el escudo'}, redes, modo claro${w < 1100 ? ' y menú' : ''}, sin cortes ni superposiciones`, r);
    }
    if (w < 820 && w >= 360) {
      /* En el fixture y en los próximos, nuestro nombre nunca se parte en dos renglones */
      const partidos = await page.$$eval('.a-match h4 > span, .a-pcard-t > span', ss => ss.filter(s => /Universitario VM/.test(s.textContent) && s.getBoundingClientRect().height > parseFloat(getComputedStyle(s).fontSize) * 1.5).length);
      ok(partidos === 0, `partidos (${w}): "Universitario VM" entra en un renglón`, partidos);
    }
    await ctx.close();
  }

  /* ---------- 2c. Sin escudo o con el archivo mal escrito: queda la pelota ---------- */
  for (const [nombre, logo] of [['sin escudo', ''], ['escudo que no existe', 'img/no-existe.png']]) {
    const { ctx, page, logs } = await abrir(browser, { datos: conCambios(`D.equipo.logo = '${logo}';`) });
    const r = await page.evaluate(() => ({ pelota: !!document.querySelector('.a-top svg.a-mark'), img: document.querySelectorAll('img[data-logo]').length }));
    ok(r.pelota && r.img === 0, `${nombre}: arriba queda la pelota y en el pie nada`, r);
    ok(errores(logs).filter(l => !/no-existe\.png/.test(l.x) && !/Failed to load resource.*404/.test(l.x)).length === 0, `${nombre}: sin errores`, errores(logs));
    await ctx.close();
  }

  /* ---------- 3. Escritorio ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { w: 1440, h: 900 });
    ok(errores(logs).length === 0 && avisos(logs).length === 0, 'escritorio: sin errores ni avisos', logs);
    ok(await page.isHidden('[data-barra]') && await page.isHidden('[data-burger]'), 'escritorio: sin barra de abajo ni botón de menú');
    await page.click('.a-dnav a[href="#novedades"]'); await quieto(page);
    ok((await page.getAttribute('.a-dnav a[href="#novedades"]', 'aria-current')) === 'true', 'escritorio: la navegación marca Novedades');
    ok(Math.abs((await topSec(page, 'novedades')) - BAJO(1440)) <= 3, 'escritorio: Novedades queda justo debajo de la barra', await topSec(page, 'novedades'));
    await page.click('.a-dnav a[href="#fixture"]'); await quieto(page);
    ok((await page.getAttribute('.a-dnav a[href="#fixture"]', 'aria-current')) === 'true' && !(await page.getAttribute('.a-dnav a[href="#novedades"]', 'aria-current')), 'escritorio: la navegación cambia a Fixture');
    ok(!(await page.getAttribute('.a-dnav a[href="plantel.html"]', 'aria-current')), 'escritorio: en el inicio, el enlace al plantel nunca queda marcado');
    await page.evaluate(() => scrollTo(0, document.getElementById('jugadores').offsetTop + 100)); await espera(400);
    ok((await page.getAttribute('.a-dnav a[href="#categorias"]', 'aria-current')) === 'true', 'escritorio: mirando las posiciones, la navegación marca Categorías');
    await page.click('.a-dnav a[href="#fixture"]'); await quieto(page);
    const y0 = await page.evaluate(() => scrollY);
    await page.click('.a-d[data-day="2026-12-26"]'); await espera(500);
    const d26 = await page.$$eval('.a-fx .a-match', els => els.map(e => e.dataset.day));
    ok((await page.evaluate(() => scrollY)) === y0 && JSON.stringify(d26) === '["2026-12-26"]', 'escritorio: tocar un día muestra su partido sin mover la página', d26);
    // Flechas de la galería
    await page.click('.a-dnav a[href="#galeria"]'); await quieto(page);
    ok(await page.isVisible('[data-slide]'), 'escritorio: se ven las flechas de la galería');
    ok(await page.isDisabled('[data-desliza="-1"]') && await page.isEnabled('[data-desliza="1"]'), 'flechas: al principio solo se puede avanzar');
    const izq = () => page.$$eval('.a-album', a => a.map(x => Math.round(x.getBoundingClientRect().left)));
    const antes = await izq();
    await page.click('[data-desliza="1"]'); await espera(900);
    const despues = await izq();
    const maxScroll = await page.$eval('[data-albums]', b => b.scrollWidth - b.clientWidth);
    const movio = antes[0] - despues[0], paso3 = (antes[1] - antes[0]) * 3;
    ok(Math.abs(movio - Math.min(paso3, maxScroll)) <= 2, 'flechas: avanzan 3 álbumes (o hasta el final si quedan menos)', { antes, despues, maxScroll });
    const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-albums]')).paddingRight));
    ok(despues[5] + (antes[1] - antes[0] - 12) <= 1440 - pad + 2, 'flechas: al final el último álbum termina en el margen derecho', { despues, pad });
    ok(await page.isDisabled('[data-desliza="1"]') && await page.isEnabled('[data-desliza="-1"]'), 'flechas: al final solo se puede volver');
    await page.click('[data-desliza="-1"]'); await espera(900);
    ok((await izq())[0] === antes[0], 'flechas: vuelven al principio');
    const sec = await page.$eval('[data-albums]', b => [Math.round(b.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().right), innerWidth]);
    ok(sec[0] === 0 && sec[1] === sec[2], 'escritorio: el carrusel llega a los dos bordes de la pantalla', sec);
    await page.click('[data-desliza="1"]'); await espera(900);
    await page.click('#galeria [data-rama="fem"]'); await espera(200);
    ok((await page.$eval('[data-albums]', b => b.scrollLeft)) === 0, 'flechas: al cambiar de rama el carrusel vuelve al principio');
    const lc = await letraChica(page);
    ok(lc.chicas.length === 0 && lc.mayus.length === 0, 'escritorio: ninguna letra de menos de 13 px ni etiquetas chicas en mayúsculas', lc);
    if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/galeria-1440.png` });
    await ctx.close();
  }

  /* ---------- 3b. Cambiar de rama no hace saltar la página ---------- */
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page, logs } = await abrir(browser, { w, h, hash: '#galeria', touch: w < 820, pausa: 600 });
    const t0 = await topSec(page, 'galeria');
    await page.click('#galeria [data-rama="fem"]'); await espera(300);
    const t1 = await topSec(page, 'galeria');
    ok(Math.abs(t1 - t0) <= 2, `ancla (${w}): mirando la galería, cambiar a Femenino no mueve la página (aunque el fixture de arriba cambie de largo)`, { t0, t1 });
    await page.click('#galeria [data-rama="todos"]'); await espera(300);
    ok(Math.abs((await topSec(page, 'galeria')) - t0) <= 2, `ancla (${w}): volver a Todo tampoco`);
    ok(errores(logs).length === 0, `ancla (${w}): sin errores`, errores(logs));
    await ctx.close();
  }

  /* ---------- 3c. En la página del plantel, cambiar de rama tampoco hace saltar la página ---------- */
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page, logs } = await abrir(browser, { w, h, pagina: 'plantel', touch: w < 820, pausa: 600 });
    // Selector del plantel en el medio de la pantalla, con el equipo visible arriba
    await page.evaluate(() => { const s = document.querySelector('[data-seg]'); scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight / 2); });
    await espera(300);
    const s0 = await page.$eval('[data-seg]', s => Math.round(s.getBoundingClientRect().top));
    await page.click('[data-seg] [data-rama="masc"]'); await espera(300);
    const s1 = await page.$eval('[data-seg]', s => Math.round(s.getBoundingClientRect().top));
    ok(Math.abs(s1 - s0) <= 2, `ancla plantel (${w}): el selector queda debajo del dedo`, { s0, s1 });
    ok(errores(logs).length === 0, `ancla plantel (${w}): sin errores`, errores(logs));
    await ctx.close();
  }

  /* ---------- 4. Entrar con #fixture ---------- */
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, { w, h, hash: '#fixture', touch: w < 820, pausa: 600 });
    const t = await topSec(page, 'fixture');
    ok(Math.abs(t - BAJO(w)) <= 3, `entrar con #fixture (${w}): la sección queda debajo de la barra`, t);
    ok(await page.$eval('[data-top]', e => e.classList.contains('solid')), `entrar con #fixture (${w}): la barra ya es la píldora de vidrio`);
    await ctx.close();
  }

  /* ---------- 5. Movimiento: una sola entrada al abrir, y nada con movimiento reducido ---------- */
  {
    const { ctx, page } = await abrir(browser, { pausa: 3200 });
    const fin = await page.evaluate(() => ({ titulo: [...document.querySelectorAll('.a-h1 .w')].every(w => getComputedStyle(w).opacity === '1'), corriendo: document.getAnimations().filter(a => a.playState === 'running').length, ocultos: [...document.querySelectorAll('main *')].filter(e => !e.matches('input, .halo, .ind') && getComputedStyle(e).opacity === '0' && e.getClientRects().length).length }));
    ok(fin.titulo && fin.corriendo === 0 && fin.ocultos === 0, 'movimiento: la entrada de la portada termina y no queda nada escondido esperando el scroll', fin);
    await ctx.close();
    const red = await abrir(browser, { reducido: true, pausa: 100 });
    const r = await red.page.evaluate(() => ({ op: getComputedStyle(document.querySelector('.a-h1 .w')).opacity, anim: document.getAnimations().length, trans: getComputedStyle(document.querySelector('.a-btn')).transitionDuration }));
    ok(r.op === '1' && r.anim === 0 && /^0s/.test(r.trans), 'movimiento reducido: sin animaciones ni transiciones, el título se ve enseguida', r);
    await red.page.click('#fixture [data-rama="fem"]');
    ok((await red.page.$$('.gota, .a-swap')).length === 0, 'movimiento reducido: los selectores no hacen la "gota"');
    await red.ctx.close();
  }

  /* ---------- 6. datos.js con errores ---------- */
  {
    const datos = conCambios(`
      D.temporada = '26';
      D.partidos.push({ dia: '2026-13-40', hora: '17:00', rama: 'femenino', rival: 'X' });
      D.partidos.push({ dia: '2026-12-20', hora: '25:00', rama: 'femenino', rival: 'Hora mala' });
      D.partidos.push({ dia: '2026-12-21', hora: '17', rama: 'mixto', rival: 'Rama mala' });
      D.partidos.push({ dia: '2026-12-22', hora: '17.30 h', rama: 'f', rival: 'Hora con punto', resultado: 'ganamos' });
      D.plantel.femenino.push({ numero: 99, nombre: 'Nueva', apellido: 'Jugadora', posicion: 'XX' });
      D.noticias.push({ dia: 'ayer', titulo: 'Fecha mala' });
      D.albumes.push({ titulo: 'Sin rama', dia: '2026-12-01', rama: 'otra', fotos: [] });
      D.preguntas.push({ pregunta: '¿Sin respuesta?' });`);
    const { ctx, page, logs } = await abrir(browser, { datos });
    const w = avisos(logs).map(l => l.x).join('\n');
    ok(errores(logs).length === 0, 'datos con errores: la página no se rompe', errores(logs));
    ok(/Revisá datos\.js/.test(w) && /2026-13-40/.test(w) && /25:00/.test(w) && /mixto/.test(w) && /ganamos/.test(w) && /XX/.test(w) && /ayer/.test(w) && /otra/.test(w) && /temporada: "26"/.test(w) && /preguntas, renglón 7: falta la respuesta/.test(w), 'datos con errores: avisa cada problema en la consola', w);
    ok((await page.$$('[data-faq] details')).length === 6 && /Temporada 2026/.test(await texto(page, '[data-temporada]')), 'datos con errores: la pregunta sin respuesta no se muestra y la temporada mal escrita queda en el año en curso');
    await page.click('[data-mes="1"]'); await page.click('[data-mes="-1"]');
    const cal = await page.textContent('[data-cal]');
    ok(/Hora mala/.test(cal) && /Hora a confirmar/.test(cal) && /Hora con punto/.test(cal) && /17:30 h/.test(cal) && !/Rama mala/.test(cal), 'datos con errores: hora mala queda "a confirmar", "17.30 h" se entiende, rama mala no se muestra', cal.replace(/\s+/g, ' ').slice(0, 400));
    await ctx.close();
    const pl = await abrir(browser, { datos, pagina: 'plantel' });
    ok(errores(pl.logs).length === 0, 'datos con errores: la página del plantel no se rompe', errores(pl.logs));
    ok((await pl.page.textContent('[data-roster]')).includes('Jugadora'), 'datos con errores: la jugadora con posición mal escrita se muestra igual');
    await pl.ctx.close();
  }

  /* ---------- 6b. Otra temporada: las categorías corren un año ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { datos: conCambios(`D.temporada = '2027';`) });
    ok(/Nacid@s en 2017, 2018 y 2019/.test(await texto(page, '[data-ficha]')) && /Temporada 2027/.test(await texto(page, '[data-temporada]')) && /temporada 2027/.test(await texto(page, '[data-cat-nota]')), 'temporada 2027: Mini pasa a los nacidos en 2017, 2018 y 2019');
    await page.fill('[data-anio]', '2013');
    ok((await texto(page, '[data-res]')) === 'Entrenás en Menores.' && (await page.getAttribute('#tab-cat-menores', 'aria-selected')) === 'true', 'temporada 2027: 2013 sigue en Menores (13 a 14 años)');
    await page.fill('[data-anio]', '2012');
    ok((await texto(page, '[data-res]')) === 'Entrenás en Cadetes.', 'temporada 2027: 2012 pasa a Cadetes');
    ok(errores(logs).length === 0 && avisos(logs).length === 0, 'temporada 2027: sin errores ni avisos', logs);
    await ctx.close();
  }

  /* ---------- 7. Sin datos: vacío, sin archivo y con un error de escritura ---------- */
  const roto = FIJOS.replace("rival: 'UTN FRVM', local: true,", "rival: 'UTN FRVM' local: true,"); // falta una coma
  for (const [nombre, datos] of [['datos vacíos', 'window.DATOS = { ejemplo: false };'], ['sin datos.js', 404], ['datos.js con una coma de menos', roto]]) {
    const { ctx, page, logs } = await abrir(browser, { datos });
    const vacio = datos !== 'window.DATOS = { ejemplo: false };';
    const ruido = l => (l.t === 'http404' || /Failed to load resource.*404/.test(l.x) || /SyntaxError|Unexpected/.test(l.x) || /No se pudo leer datos\.js/.test(l.x));
    const errs = errores(logs).filter(l => !(vacio && ruido(l)));
    ok(errs.length === 0, `${nombre}: sin errores de la página`, errs);
    if (vacio) ok(logs.some(l => l.t === 'error' && /No se pudo leer datos\.js.*coma o una comilla/.test(l.x)), `${nombre}: la consola explica en castellano qué pasó`, logs);
    const t = (await page.textContent('main')).replace(/\s+/g, ' ');
    ok(/Todavía no hay partidos programados/.test(t) && /Pronto vas a encontrar acá las novedades/.test(t) && /Pronto vas a encontrar acá las fotos/.test(t) && /No hay partidos este mes/.test(t) && /No hay partidos programados/.test(t), `${nombre}: cada sección muestra su mensaje de "pronto"`, t.slice(0, 300));
    ok((await page.isHidden('.a-hero [data-demo]')) === !vacio, `${nombre}: aviso de ejemplo ${vacio ? 'visible (no hay datos)' : 'oculto'}`);
    ok(await page.isHidden('[data-entrena]') && await page.isHidden('#categorias') && await page.isHidden('#familias') && (await page.$$('[data-social] a, [data-redes] a')).length === 0, `${nombre}: sin horarios, categorías, preguntas ni redes`);
    ok(await page.isHidden('.a-dnav a[href="#categorias"]') && await page.isHidden('[data-menu] a[href="#familias"]'), `${nombre}: los menús no llevan a secciones vacías`);
    if (CAPTURAS && datos === 404) await page.screenshot({ path: `${CAPTURAS}/sin-datos.png`, fullPage: true });
    await ctx.close();
    const pl = await abrir(browser, { datos, pagina: 'plantel' });
    const errsPl = errores(pl.logs).filter(l => !(vacio && ruido(l)));
    const tp = (await pl.page.textContent('main')).replace(/\s+/g, ' ');
    ok(errsPl.length === 0 && /Pronto vas a encontrar acá el plantel/.test(tp) && await pl.page.isHidden('#inferiores') && (await pl.page.textContent('[data-stats]')) === '' && /No hace falta experiencia/.test(tp), `${nombre}: el plantel dice "pronto", sin inferiores ni números`, { errsPl, tp: tp.slice(0, 300) });
    await pl.ctx.close();
  }

  /* ---------- 8. Fotos reales, notas con enlace y más de 5 notas ---------- */
  {
    const datos = conCambios(`
      D.ejemplo = false;
      D.equipo.foto = 'compartir.jpg';
      D.albumes[0].fotos = ['compartir.jpg', 'icono-180.png', 'compartir.jpg'];
      D.albumes[1].fotos = [];
      D.noticias[0].foto = 'compartir.jpg'; D.noticias[0].enlace = 'https://example.com/nota';
      D.noticias[1].enlace = 'https://example.com/otra';
      for (let i = 0; i < 3; i++) D.noticias.push({ dia: '2026-10-0' + (i + 1), categoria: 'Archivo', titulo: 'Nota vieja ' + (i + 1) });`);
    const { ctx, page, logs } = await abrir(browser, { datos });
    ok(errores(logs).length === 0, 'fotos reales: sin errores', errores(logs));
    ok(await page.isHidden('.a-hero [data-demo]') && await page.isHidden('[data-faq-nota]') && !/muestra/.test(await texto(page, '[data-cat-nota]')), 'ejemplo: false oculta los avisos de muestra');
    ok((await page.$$('.a-album')).length === 1, 'sin modo ejemplo, los álbumes sin fotos no se muestran', (await page.$$('.a-album')).length);
    ok(await page.$('.a-album img.foto'), 'portada del álbum con foto real');
    ok(await page.$('.a-feat-art img.foto') && (await page.getAttribute('.a-feat h3 a', 'href')) === 'https://example.com/nota' && (await page.getAttribute('.a-feat h3 a', 'target')) === '_blank', 'nota destacada con foto y enlace');
    ok((await page.getAttribute('a.a-news-in', 'href')) === 'https://example.com/otra', 'nota de la lista con enlace');
    ok((await page.$$('.a-news-list li')).length === 4 && /Ver todas las novedades \(8\)/.test(await page.textContent('[data-mas-notas]')), 'más de 5 notas: se ven 4 y el botón "Ver todas (8)"');
    await page.click('[data-mas-notas]');
    ok((await page.$$('.a-news-list li')).length === 7 && (await page.getAttribute('[data-mas-notas]', 'aria-expanded')) === 'true' && /Ver menos/.test(await page.textContent('[data-mas-notas]')) && await page.evaluate(() => document.activeElement.matches('[data-mas-notas]')), 'el botón muestra todas, cambia a "Ver menos" y conserva el foco');
    await page.click('[data-mas-notas]');
    ok((await page.$$('.a-news-list li')).length === 4, '"Ver menos" vuelve a 4');
    await page.click('.a-album'); await espera(400);
    ok((await page.$$('.lb-th img.foto')).length === 3, 'visor: las 3 fotos reales');
    await page.click('.lb-th[data-i="1"]'); await espera(200);
    ok((await page.getAttribute('.lb-img img', 'src')) === 'icono-180.png' && (await page.textContent('.lb-c')) === '2 / 3', 'visor: foto grande real');
    if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/visor-foto.png` });
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await espera(300);
    await page.waitForFunction(() => [...document.images].every(i => i.complete));
    const rotas = await page.$$eval('img', im => im.filter(i => !i.naturalWidth).map(i => i.src));
    ok(rotas.length === 0, 'ninguna imagen rota', rotas);
    await ctx.close();
    const pl = await abrir(browser, { datos, pagina: 'plantel' });
    ok(await pl.page.$('[data-art="team"] img.foto[src="compartir.jpg"]') && errores(pl.logs).length === 0, 'foto del plantel (en su página)', errores(pl.logs));
    await pl.ctx.close();
  }

  /* ---------- 9. Formulario con WhatsApp ---------- */
  {
    const datos = conCambios(`D.contacto.whatsapp = '+54 9 353 412-3456';`);
    const init = () => { window.__abiertas = []; window.open = (u, t) => { window.__abiertas.push([u, t]); return {}; }; };
    const { ctx, page, logs } = await abrir(browser, { datos, init });
    ok(/WhatsApp/.test(await page.textContent('[data-form-nota]')) && /No guardamos tus datos/.test(await page.textContent('[data-form-nota]')), 'WhatsApp: la nota del formulario lo explica');
    ok((await page.getAttribute('[data-social] a[aria-label="WhatsApp"]', 'href')) === 'https://wa.me/5493534123456', 'WhatsApp: enlace en el pie con solo dígitos');
    ok(/Escribinos por WhatsApp/.test(await texto(page, '[data-contacto]')) && !/412-3456/.test(await texto(page, '[data-contacto]')), 'WhatsApp: en "Dónde entrenamos", un enlace sin mostrar el número');
    await page.fill('#f-nombre', 'Ana & Sofi');
    await page.fill('#f-anio', '2009');
    await page.click('[data-radios="rama"] label:has(input[value="fem"])');
    await page.click('[data-radios="jugo"] label:has(input[value="si"])');
    await page.selectOption('#f-pos', 'LI');
    ok((await page.getAttribute('.pt[data-cod="LI"]', 'aria-pressed')) === 'true', 'WhatsApp: elegir la posición en la lista la marca también en la cancha');
    await page.click('[data-form] [type="submit"]');
    const [[url, target]] = await page.evaluate(() => window.__abiertas);
    const txt = decodeURIComponent(url.split('?text=')[1] || '');
    ok(url.startsWith('https://wa.me/5493534123456?text=') && target === '_blank', 'WhatsApp: abre wa.me con el número', url.slice(0, 60));
    ok(txt === '¡Hola! Quiero ir a una práctica de Universitario VM Handball.\nNombre: Ana & Sofi\nAño de nacimiento: 2009 (Juveniles)\nRama: Femenino\nYa juega handball, de lateral izquierda\n¿Qué día puedo ir?', 'WhatsApp: el mensaje armado, igual al que se ve en la vista previa', txt);
    ok(/se abrió WhatsApp/.test(await texto(page, '[data-aviso]')), 'WhatsApp: confirmación en la página');
    ok(errores(logs).length === 0, 'WhatsApp: sin errores', errores(logs));
    await ctx.close();
  }

  /* ---------- 9b. Números de WhatsApp escritos de distintas formas ---------- */
  for (const [numero, esperado, avisa] of [['+543534817360', '5493534817360', false], ['353 481-7360', '5493534817360', false], ['0353 4817360', '5493534817360', false], ['+54 9 353 481-7360', '5493534817360', false], ['353 15 481-7360', '353154817360', true]]) {
    const { ctx, page, logs } = await abrir(browser, { datos: conCambios(`D.contacto.whatsapp = '${numero}';`) });
    const href = await page.getAttribute('[data-social] a[aria-label="WhatsApp"]', 'href');
    const aviso = avisos(logs).some(l => /contacto\.whatsapp/.test(l.x));
    ok(href === 'https://wa.me/' + esperado && aviso === avisa, `WhatsApp "${numero}": ${avisa ? 'avisa en la consola que hay que revisarlo' : 'wa.me/' + esperado}`, { href, aviso });
    await ctx.close();
  }

  /* ---------- 10. Formulario con email ---------- */
  {
    const datos = conCambios(`D.contacto.email = 'equipo@example.com';`);
    const { ctx, page } = await abrir(browser, { datos });
    ok(/correo/.test(await page.textContent('[data-form-nota]')) && /Mandar por correo/.test(await page.textContent('[data-form] [type="submit"]')), 'email: el botón y la nota dicen correo');
    ok((await page.getAttribute('[data-social] a[aria-label="Correo"]', 'href')) === 'mailto:equipo@example.com', 'email: enlace en el pie');
    await page.fill('#f-nombre', 'Leo');
    await page.click('[data-radios="rama"] label:has(input[value="masc"])');
    const u0 = page.url();
    await page.click('[data-form] [type="submit"]'); await espera(400);
    ok(/se abrió tu correo/.test(await texto(page, '[data-aviso]')) && page.url() === u0, 'email: confirma y la página sigue en su lugar');
    await ctx.close();
  }

  /* ---------- 11. Partido hoy, sin hora, sin local ---------- */
  {
    const datos = conCambios(`
      const t = new Date(Date.now() + 20 * 60 * 1000), p2 = n => String(n).padStart(2, '0');
      const hoy = t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
      D.partidos.push({ dia: hoy, hora: p2(t.getHours()) + ':' + p2(t.getMinutes()), rama: 'masculino', rival: 'Hoy FC', torneo: 'Amistoso' });
      D.partidos.push({ dia: hoy, rama: 'femenino', rival: 'Sin hora' });`);
    const { ctx, page, logs } = await abrir(browser, { datos });
    const masc = await texto(page, '[data-proximos] .a-pcard:nth-child(2)');
    ok(/Hoy FC/.test(masc) && /Hoy\s*se juega/.test(masc), 'partido en menos de una hora: "Hoy se juega"', masc);
    const fem = await texto(page, '[data-proximos] .a-pcard:first-child');
    ok(/Sin hora/.test(fem) && /Hora a confirmar/.test(fem) && /Hoy\s*se juega/.test(fem) && !/Local|Visitante/.test(fem), 'partido de hoy sin hora: cuenta como próximo y dice "Hora a confirmar"', fem);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-proximos] .a-pcard:first-child [data-agendar]')]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    ok(/DTSTART;VALUE=DATE:/.test(ics) && !/LOCATION/.test(ics), 'agendar sin hora: evento de día completo y sin lugar', ics);
    const card = (await page.$$eval('.a-match', els => els.map(e => e.textContent.replace(/\s+/g, ' ')))).find(x => /Sin hora/.test(x)) || '';
    ok(!/Local|Visitante/.test(card) && /Partido/.test(card), 'tarjeta sin local ni torneo: no inventa datos', card);
    ok(errores(logs).length === 0, 'partido hoy: sin errores', errores(logs));
    await ctx.close();
  }

  /* ---------- 12. Teclado: saltar al contenido, foco visible y selectores con flechas ---------- */
  {
    const { ctx, page } = await abrir(browser, { w: 1440, h: 900 });
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement.matches('.saltar')) && await page.isVisible('.saltar'), 'teclado: el primer Tab muestra "Saltar al contenido"');
    await page.keyboard.press('Tab');
    const foco = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return [document.activeElement.className, cs.outlineStyle, cs.outlineWidth]; });
    ok(foco[1] !== 'none' && foco[2] !== '0px', 'teclado: el foco se ve (contorno)', foco);
    ok((await page.$$eval('#fixture [data-rama]', b => b.map(x => x.tabIndex).join())) === '0,-1,-1', 'teclado: del selector de rama solo el elegido se alcanza con Tab');
    await page.focus('#fixture [data-rama="todos"]'); await page.keyboard.press('ArrowRight');
    ok((await page.getAttribute('#fixture [data-rama="fem"]', 'aria-checked')) === 'true' && await page.evaluate(() => document.activeElement.dataset.rama === 'fem'), 'teclado: la flecha derecha elige Femenino');
    await page.focus('.pt[data-cod="CE"]'); await page.keyboard.press('Enter');
    ok((await page.getAttribute('.pt[data-cod="CE"]', 'aria-pressed')) === 'true' && await page.evaluate(() => document.activeElement.matches('.pt[data-cod="CE"]')), 'teclado: Enter elige una posición en la cancha');
    await ctx.close();
  }

  /* ---------- 13. Entrar con #fixture con letras lentas y sin la corrección de Chrome (como Safari) ---------- */
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: 'America/Argentina/Cordoba' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(AHORA);
    await page.route('**/js/datos.js', r => r.fulfill({ contentType: 'application/javascript', body: FIJOS }));
    await page.route('**/fuentes/*.woff2', async r => { await espera(1500); await r.continue(); });
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{overflow-anchor:none!important}'; document.head.appendChild(s); }));
    await page.goto(BASE + '#fixture', { waitUntil: 'commit' });
    await espera(3200);
    const t = await topSec(page, 'fixture');
    ok(Math.abs(t - BAJO(w)) <= 3, `letras lentas (${w}): al entrar con #fixture la sección queda en su lugar`, t);
    ok(await page.evaluate(() => { const g = document.querySelector('#fixture [data-seg]'), i = g.querySelector('.ind').getBoundingClientRect(), b = g.querySelector('[aria-checked="true"]').getBoundingClientRect(); return Math.abs(i.width - b.width) <= 1.5; }), `letras lentas (${w}): el indicador de rama se acomoda cuando llegan las letras`);
    await ctx.close();
  }

  /* ---------- 14. Cada letra se pide una sola vez (la precarga se aprovecha) ---------- */
  {
    /* (se cuentan desde afuera: el reloj fijo de las pruebas reemplaza la API performance de la página) */
    const pedidos = [], logs = [];
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => logs.push({ t: m.type(), x: m.text() }));
    page.on('request', r => { if (r.url().endsWith('.woff2')) pedidos.push(r.url().split('/').pop()); });
    await page.route('**/js/datos.js', r => r.fulfill({ contentType: 'application/javascript', body: FIJOS }));
    await page.goto(BASE, { waitUntil: 'load' });
    await espera(3500);
    ok(pedidos.length === new Set(pedidos).size && pedidos.includes('barlow-condensed-latin-800-italic.woff2') && pedidos.includes('barlow-latin-400-normal.woff2'), 'letras: cada archivo se pide una vez, y la itálica de los títulos está', pedidos);
    ok(!logs.some(l => /preload/i.test(l.x)), 'letras: sin avisos de precarga sin usar', logs);
    ok(!pedidos.some(p => /big-shoulders/.test(p)), 'letras: ya no se pide la letra del diseño anterior', pedidos);
    await ctx.close();
  }

  /* ---------- 15. Abrir el archivo con doble clic (file://) ---------- */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const logs = [];
    page.on('console', m => logs.push({ t: m.type(), x: m.text() }));
    page.on('pageerror', e => logs.push({ t: 'pageerror', x: String(e) }));
    await page.goto('file://' + path.join(WEB, 'index.html') + '#galeria');
    await espera(1200);
    ok(logs.filter(l => l.t === 'error' || l.t === 'pageerror').length === 0, 'doble clic (file://): sin errores en la consola', logs);
    ok((await page.$$('main > section')).length === 11 && (await page.$$('.fig-c')).length > 0 && await page.evaluate(() => document.fonts.check('italic 800 20px "Barlow Condensed"')), 'doble clic (file://): se arma la página con sus letras y dibujos');
    await page.click('[data-burger]'); await espera(300); await page.click('[data-menu] a[href="plantel.html"]'); await page.waitForLoadState('load'); await espera(800);
    ok(page.url().endsWith('/plantel.html') && (await page.$$('.a-pl')).length > 0 && (await page.$$('.a-cat')).length === 5, 'doble clic (file://): el menú lleva a la página del plantel y se arma', page.url());
    ok(logs.filter(l => l.t === 'error' || l.t === 'pageerror').length === 0, 'doble clic (file://): el plantel sin errores', logs);
    await ctx.close();
  }

  /* ---------- 16. Los datos reales del equipo (web/js/datos.js), con la fecha de hoy ---------- */
  for (const pagina of ['inicio', 'plantel']) for (const [w, h] of [[320, 700], [390, 844], [1440, 900]]) {
    const { ctx, page, logs } = await abrir(browser, { w, h, real: true, reducido: true, touch: w < 820, pagina });
    if (w === 390) {
      const avs = avisos(logs).map(l => l.x);
      ok(avs.length === 0, `datos reales (${pagina}): datos.js sin problemas (si falla, el aviso dice qué renglón revisar)`, avs);
    }
    ok(errores(logs).length === 0, `datos reales (${pagina} ${w}): sin errores`, errores(logs));
    const r = await fueraDePantalla(page);
    ok(r.sw <= w && r.malos.length === 0, `datos reales (${pagina} ${w}): nada se sale de la pantalla`, r);
    if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/real-${pagina}-${w}.png`, fullPage: true });
    await ctx.close();
  }

  await browser.close();
  servidor.close();
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTodo OK');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); servidor.close(); process.exit(1); });
