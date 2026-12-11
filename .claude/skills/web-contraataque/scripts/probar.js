// ==========================================================================
// Pruebas automáticas de la web final (web/), estilo Contraataque.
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
const fueraDePantalla = page => page.evaluate(() => {
  const W = innerWidth, malos = [];
  const recorta = el => { for (let p = el.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(cs.overflowX)) return true; } return false; };
  document.querySelectorAll('.site *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > W + 1 || r.left < -1) && !recorta(el)) malos.push((el.className && el.className.baseVal === undefined ? el.className : el.tagName) + ' ' + Math.round(r.left) + '→' + Math.round(r.right));
  });
  return { sw: document.documentElement.scrollWidth, W, malos: malos.slice(0, 8) };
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
    ok(await page.isVisible('[data-demo]'), 'se ve el aviso de datos de ejemplo');
    /* Barra de arriba: Instagram y Facebook (de datos.js) y el botón del modo claro */
    const arriba = await page.$$eval('[data-redes] a', l => l.map(a => [a.getAttribute('aria-label'), a.getAttribute('href'), a.target]));
    ok(JSON.stringify(arriba) === JSON.stringify([['Instagram', 'https://www.instagram.com/universitariovmhandball', '_blank'], ['Facebook', 'https://www.facebook.com/universitariovmhandball/', '_blank']]), 'arriba: Instagram y Facebook, en otra pestaña', arriba);
    ok(await page.isVisible('[data-boton-tema]') && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'false', 'arriba: botón del modo claro, apagado (la web empieza oscura)');
    ok((await page.$$eval('[data-social] a', l => l.map(a => a.getAttribute('aria-label')))).join() === 'Instagram,Facebook', 'pie: Instagram y Facebook');
    ok((await page.$$('.a-sec')).length === 4 && !(await page.$('#plantel')), 'inicio: 4 secciones, el plantel ya no está acá');
    ok((await page.getAttribute('.a-dnav a:nth-child(3)', 'href')) === 'plantel.html' && (await page.getAttribute('[data-menu] a:nth-child(3)', 'href')) === 'plantel.html', 'menús: "Plantel" lleva a su página');
    ok((await page.$$eval('.a-num', n => n.map(x => x.textContent))).join() === '01,02,03,04', 'inicio: secciones numeradas 01 a 04');
    const cats = (await page.textContent('[data-join-cats]')).replace(/\s+/g, ' ').trim();
    ok(/^Hay lugar desde los 8 años: Mini, Infantiles, Menores, Cadetes, Juveniles y Primera\. Ver las categorías$/.test(cats) && (await page.getAttribute('[data-join-cats] a', 'href')) === 'plantel.html#inferiores', 'sumate: las categorías y el enlace a verlas', cats);
    ok((await page.textContent('[data-join-cats]')).includes('8\u00a0años'), 'sumate: "8 años" no se separa en dos renglones');
    /* Dibujos de los jugadores (figuras.js): la portada y las tapas de los álbumes */
    const figs = await page.evaluate(() => ({ portada: document.querySelectorAll('[data-art="hero"] .fig-c').length, pelota: document.querySelectorAll('[data-art="hero"] .ball').length, tapas: document.querySelectorAll('.a-album .fig-c').length, albumes: document.querySelectorAll('.a-album').length }));
    ok(figs.portada === 1 && figs.pelota === 1 && figs.tapas === figs.albumes && figs.albumes > 0, 'dibujos: jugador en la portada y en cada tapa de álbum', figs);
    const prox = (await page.textContent('[data-nextmatch]')).replace(/\s+/g, ' ');
    ok(/UNRC vs Universitario VM/.test(prox) && /Femenino/.test(prox), 'próximo partido: UNRC vs Universitario VM (femenino, visitante: el local primero)', prox);
    const marca = await page.evaluate(() => ({ img: (document.querySelector('.a-top img.a-mark') || {}).naturalWidth, pie: (document.querySelector('.a-foot-logo') || {}).naturalWidth, wm: document.querySelector('.a-wm').innerText.replace(/\s+/g, ' '), label: document.querySelector('.a-logo').getAttribute('aria-label') }));
    ok(marca.img > 0 && marca.pie > 0, 'escudo: se carga arriba y en el pie', marca);
    ok(/^UNIVERSITARIO VM HANDBALL$/i.test(marca.wm) && marca.label === 'Universitario VM Handball, ir al inicio', 'logo: el nombre en dos renglones y el enlace se anuncia con el nombre', marca);
    ok(/Temporada 2026 · Liga Universitaria/.test(await page.textContent('.a-kicker')), 'portada: el torneo sale de los partidos', await page.textContent('.a-kicker'));
    ok(!(await page.isVisible('[data-slide]')), 'teléfono: sin flechas en la galería');

    // Menú
    await page.click('[data-burger]');
    ok(await page.isVisible('[data-menu]') && (await page.getAttribute('[data-burger]', 'aria-expanded')) === 'true', 'menú: abre');
    await page.keyboard.press('Escape');
    ok(!(await page.isVisible('[data-menu]')) && await page.evaluate(() => document.activeElement.matches('[data-burger]')), 'menú: Escape lo cierra y vuelve el foco al botón');
    await page.click('[data-burger]');
    await page.mouse.click(200, 500);
    ok(!(await page.isVisible('[data-menu]')), 'menú: tocar afuera lo cierra');
    await page.click('[data-burger]');
    await page.click('[data-menu] a[href="#galeria"]');
    await espera(1300);
    const tp = await topSec(page, 'galeria');
    ok(!(await page.isVisible('[data-menu]')) && Math.abs(tp - 57) <= 3, 'menú: el enlace cierra el menú y deja Galería justo debajo de la barra', tp);
    ok(page.url().endsWith('#galeria'), 'la dirección queda con #galeria', page.url());

    // Rama
    await page.evaluate(() => scrollTo(0, 0)); await espera(200);
    await page.click('[data-switch] [data-rama="masc"]');
    ok((await page.$$('.a-match .a-rama.fem')).length === 0, 'rama: el fixture no muestra partidos femeninos');
    ok((await page.$$('.a-album .a-rama.fem')).length === 0, 'rama: la galería no muestra álbumes femeninos');
    ok(/Masculino/.test(await page.textContent('[data-nextmatch]')), 'rama: el próximo partido es masculino');
    await page.click('[data-switch] [data-rama="todos"]');
    ok((await page.getAttribute('[data-switch] [data-rama="todos"]', 'aria-checked')) === 'true' && (await page.$$('.a-match .a-rama.fem')).length > 0, 'rama: volver a Todo');

    // Fixture: la lista muestra lo que viene (los próximos 4, el equipo pidió no más)
    const fx = () => page.$$eval('.a-fx .a-match', els => els.map(e => e.dataset.day));
    const fxK = () => page.textContent('.a-fx-k');
    ok(/Lo que viene/.test(await fxK()) && JSON.stringify(await fx()) === JSON.stringify(['2026-12-19', '2026-12-19', '2026-12-26', '2027-01-02']), 'fixture: la lista muestra los próximos 4, aunque pasen al mes que viene', await fx());
    await page.click('[data-switch] [data-rama="fem"]');
    ok(JSON.stringify(await fx()) === JSON.stringify(['2026-12-19', '2027-01-02', '2027-01-13', '2027-01-16']) && (await page.$$('.a-fx .a-rama.masc')).length === 0, 'fixture: con Fem, los próximos 4 de femenino y las actividades', await fx());
    await page.click('[data-switch] [data-rama="todos"]');

    // Calendario
    const titulo = () => page.textContent('.a-cal-title');
    ok(/diciembre\s*2026/i.test(await titulo()), 'calendario: abre en diciembre 2026', await titulo());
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
    await page.click('[data-switch] [data-rama="masc"]');
    ok(JSON.stringify(await fx()) === '["2026-12-19"]' && (await page.$$('.a-fx .a-rama.masc')).length === 1, 'calendario: con un día elegido, la rama filtra lo de ese día', await fx());
    await page.click('[data-switch] [data-rama="todos"]');
    await page.click('[data-ver-proximos]');
    ok(/Lo que viene/.test(await fxK()) && (await fx()).length === 4 && !(await page.$('.a-d.sel')) && (await page.evaluate(() => document.activeElement.dataset.day)) === '2026-12-19', 'calendario: "Ver lo que viene" vuelve a la lista y deja el foco en el día', await fxK());
    await page.click('.a-d[data-day="2026-12-05"]');
    const res = await page.$$eval('.a-fx .a-res', els => els.map(e => e.textContent.trim()));
    ok(/Sábado 5 de diciembre/.test(await fxK()) && JSON.stringify(res) === JSON.stringify(['G 27–22', 'G 22–18']), 'calendario: un día que ya se jugó muestra los resultados', res);
    await page.click('.a-d[data-day="2026-12-05"]');
    ok(/Lo que viene/.test(await fxK()) && !(await page.$('.a-d.sel')), 'calendario: tocar de nuevo el día elegido vuelve a lo que viene');
    await page.click('.a-d[data-day="2026-12-05"]');
    await page.click('.a-d[data-day="2026-12-15"]');
    ok(/Lo que viene/.test(await fxK()) && (await fx()).length === 4 && !(await page.$('.a-d.sel')), 'calendario: tocar un día vacío vuelve a lo que viene');

    // Agendar
    await page.evaluate(() => scrollTo(0, 0)); await espera(200);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-agendar]')]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'partido-2026-12-19.ics', 'agendar: nombre del archivo', dl.suggestedFilename());
    ok(/DTSTART:20261219T160000/.test(ics) && /DTEND:20261219T180000/.test(ics) && /SUMMARY:Handball Femenino: UNRC vs Universitario VM/.test(ics) && /PRODID:-\/\/Universitario VM Handball\/\//.test(ics) && /LOCATION:Río Cuarto/.test(ics), 'agendar: contenido del .ics', ics);

    // Galería
    const btn = await page.$('[data-album]');
    await btn.scrollIntoViewIfNeeded(); await espera(800);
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
    await page.keyboard.press('Escape');
    ok(await page.isHidden('.lb-one') && await page.isVisible('.lb-grid'), 'galería: Escape vuelve a la grilla');
    await page.keyboard.press('Escape'); await espera(400);
    ok(!(await page.$('.lb')) && !(await page.evaluate(() => document.documentElement.classList.contains('lb-abierto'))), 'galería: Escape cierra el álbum');
    ok(await page.evaluate(() => document.activeElement.matches('[data-album]')), 'galería: el foco vuelve al álbum');

    // Formulario (de prueba)
    await page.click('.a-submit');
    ok(!(await page.$('.a-ok')), 'formulario: vacío no se envía');
    await page.fill('[name=nombre]', '  Juan Pérez ');
    await page.fill('[name=tel]', '353 4123456');
    await page.check('[name=rama][value=Masculino]', { force: true });
    await page.check('[name=exp][value="Nunca jugué"]', { force: true });
    await page.check('[name=estudia][value="Sí"]', { force: true });
    await page.click('.a-submit');
    const okTxt = await page.textContent('.a-ok');
    ok(/¡Listo, Juan!/.test(okTxt) && /Prueba/.test(okTxt) && await page.isHidden('[data-form]'), 'formulario: respuesta de prueba', okTxt);
    await page.click('.a-ok button');
    ok(await page.isVisible('[data-form]') && (await page.inputValue('[name=nombre]')) === '' && await page.evaluate(() => document.activeElement.name === 'nombre'), 'formulario: "Enviar otra respuesta" lo deja limpio');

    // Enlace del botón "Ver fixture" y logo
    await page.evaluate(() => scrollTo(0, 0)); await espera(200);
    await page.click('.a-cta a[href="#fixture"]'); await espera(1300);
    ok(Math.abs((await topSec(page, 'fixture')) - 57) <= 3, 'botón "Ver fixture" deja la sección justo debajo de la barra', await topSec(page, 'fixture'));
    await page.click('.a-logo'); await espera(1300);
    ok((await page.evaluate(() => scrollY)) === 0 && !page.url().includes('#'), 'el logo vuelve arriba y limpia la dirección', page.url());

    // Recorrido completo: todo lo que aparece al bajar termina visible
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 350) { await page.evaluate(y => scrollTo(0, y), y); await espera(60); }
    await espera(900);
    const ocultos = await page.$$eval('.rv:not(.in)', e => e.length);
    ok(ocultos === 0, 'al bajar, todos los bloques aparecen', ocultos);
    ok(errores(logs).length === 0, 'teléfono: sin errores después de usarla', errores(logs));
    await ctx.close();
  }

  /* ---------- 1b. Página del plantel (teléfono) ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { touch: true, pagina: 'plantel' });
    ok(errores(logs).length === 0 && avisos(logs).length === 0, 'plantel: sin errores ni avisos en la consola', logs);
    ok((await page.title()) === 'Plantel · Universitario VM Handball' && (await page.textContent('h1')).trim() === 'Plantel', 'plantel: su título');
    ok(/Primera femenina y masculina, y categorías inferiores desde los 8\u00a0años\./.test(await page.textContent('[data-plantel-intro]')), 'plantel: la bajada nombra primera e inferiores', await page.textContent('[data-plantel-intro]'));
    const stats = (await page.$$eval('[data-stats] div', d => d.map(x => x.innerText.replace(/\s+/g, ' ').trim()))).join(' | ');
    ok(/^28 jugadores \| 6 categorías \| 3 prácticas por semana$/i.test(stats), 'plantel: 28 jugadores, 6 categorías y 3 prácticas', stats);
    ok((await page.$$('[data-art="team"] .fig-c')).length === 3 && await page.$('[data-art="team"] svg[role="img"]'), 'plantel: ilustración con tres jugadores');
    ok((await page.getAttribute('.a-dnav a[href="plantel.html"]', 'aria-current')) === 'page' && (await page.getAttribute('[data-menu] a[href="plantel.html"]', 'aria-current')) === 'page', 'plantel: los menús marcan Plantel');
    ok((await page.getAttribute('.a-logo', 'href')) === 'index.html', 'plantel: el logo vuelve al inicio');
    // Primera: los dos selectores de rama sincronizados
    ok((await page.$$('[data-roster] .a-squad')).length === 2, 'primera: femenino y masculino');
    await page.click('[data-switch] [data-rama="masc"]');
    ok((await page.getAttribute('[data-seg] [data-rama="masc"]', 'aria-checked')) === 'true', 'primera: el interruptor de arriba sincroniza el del plantel');
    ok((await page.$$('[data-roster] .a-squad')).length === 1 && /Masculino/.test(await page.textContent('[data-roster] .a-squad-t')), 'primera: muestra solo masculino');
    await page.click('[data-seg] [data-rama="todos"]');
    ok((await page.getAttribute('[data-switch] [data-rama="todos"]', 'aria-checked')) === 'true' && (await page.$$('[data-roster] .a-squad')).length === 2, 'primera: volver a Todo desde el selector del plantel');
    // Categorías inferiores
    const tarjetas = (await page.$$eval('.a-cat', cs => cs.map(c => [(c.querySelector('.a-cat-ed b') || c.querySelector('.a-cat-ed-tx') || {}).textContent, c.querySelector('h3').textContent, c.querySelector('.a-cat-pl').textContent.trim()].join(' / ')))).join(' | ');
    ok(tarjetas === '8–10 / Mini / Plantel: pronto | 11–12 / Infantiles / Plantel: pronto | 13–14 / Menores / Plantel: pronto | 15–16 / Cadetes / Plantel: pronto | 17–18 / Juveniles / Plantel: pronto', 'inferiores: las 5 categorías con sus edades, en orden', tarjetas);
    ok((await page.$$eval('.a-cat .a-sr', l => l.map(x => x.textContent))).join() === '8 a 10 años,11 a 12 años,13 a 14 años,15 a 16 años,17 a 18 años', 'inferiores: las edades se leen completas con lector de pantalla');
    ok(/Hay lugar desde los 8\u00a0años\./.test(await page.textContent('.a-fin')) && (await page.getAttribute('.a-fin a', 'href')) === 'index.html#sumate', 'plantel: cierre "Hay lugar desde los 8 años" con el botón para sumarse');
    /* Números de camiseta: el número grande no pisa el nombre */
    const pisa = await page.$$eval('.a-pl', pl => pl.filter(p => { const n = p.querySelector('.a-pl-n'), f = p.querySelector('.a-pl-f'); return n && n.getBoundingClientRect().bottom > f.getBoundingClientRect().top + 1; }).length);
    ok(pisa === 0, 'plantel: el número de camiseta no pisa el nombre', pisa);
    // Del menú del plantel a una sección del inicio
    await page.click('[data-burger]');
    await Promise.all([page.waitForNavigation(), page.click('[data-menu] a[href="index.html#fixture"]')]);
    await page.evaluate(() => document.fonts.ready); await espera(900);
    ok(page.url().endsWith('/index.html#fixture') && Math.abs((await topSec(page, 'fixture')) - 57) <= 3, 'plantel → inicio: "Fixture" abre el inicio con el fixture debajo de la barra', page.url());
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
    const tarj = await page.$$eval('.a-cat', cs => cs.map(c => [(c.querySelector('.a-cat-ed b') || c.querySelector('.a-cat-ed-tx') || {}).textContent, c.querySelector('h3').textContent, c.querySelector('.a-cat-pl').textContent.trim()].join(' / ')));
    ok(tarj.length === 6 && tarj[3] === '15–16 / Cadetes / 2 jugadoras · 1 jugador' && (await page.getAttribute('.a-cat:nth-child(4) a.a-cat-pl', 'href')) === '#cat-cadetes', 'categoría con plantel: la tarjeta cuenta jugadoras y jugadores y lleva a la lista', tarj);
    ok(tarj[5] === 'Desde los 6 / Escuelita / Plantel: pronto', 'edades sin "8 a 10": se muestra el texto tal cual', tarj[5]);
    ok((await page.$$('#cat-cadetes .a-squad')).length === 2 && /Cadetes · Femenino/.test(await page.textContent('#cat-cadetes')), 'categoría con plantel: su lista, por rama', await page.textContent('#cat-cadetes .a-squad-t'));
    ok(/^31 jugadores/i.test((await page.innerText('[data-stats]')).replace(/\s+/g, ' ')) && /7\s*categorías/i.test(await page.innerText('[data-stats]')), 'estadísticas: suman los de las categorías', await page.innerText('[data-stats]'));
    await page.click('.a-cat:nth-child(4) a.a-cat-pl'); await espera(1300);
    const tc = await page.$eval('#cat-cadetes', e => Math.round(e.getBoundingClientRect().top));
    ok(tc >= 57 && tc <= 80, 'categoría con plantel: el enlace lleva a su lista, debajo de la barra', tc);
    await page.click('[data-switch] [data-rama="fem"]');
    ok((await page.$$('#cat-cadetes .a-squad')).length === 1 && (await page.$$('[data-roster] .a-squad')).length === 1, 'categoría con plantel: el filtro de rama también la filtra');
    await ctx.close();
  }

  /* ---------- 1d. Modo claro: el botón de arriba, y queda guardado para la otra página ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { w: 390, h: 844 });
    const fondo = () => page.evaluate(() => getComputedStyle(document.querySelector('.site-a')).backgroundColor);
    ok((await fondo()) === 'rgb(8, 18, 48)' && !(await page.evaluate(() => document.documentElement.dataset.tema)), 'tema: empieza oscuro', await fondo());
    await page.click('[data-boton-tema]');
    const claro = await page.evaluate(() => ({ tema: document.documentElement.dataset.tema, guardado: localStorage.getItem('hb-tema'), meta: document.querySelector('meta[name="theme-color"]').content, h2: getComputedStyle(document.querySelector('.a-sec-head h2')).color, tapa: getComputedStyle(document.querySelector('.a-album-t')).color }));
    ok(claro.tema === 'claro' && claro.guardado === 'claro' && claro.meta === '#f4f6fc' && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'true', 'tema: el botón pasa a claro y lo guarda', claro);
    ok((await fondo()) === 'rgb(244, 246, 252)' && claro.h2 === 'rgb(11, 22, 56)', 'tema claro: fondo claro y letras azules', { fondo: await fondo(), h2: claro.h2 });
    ok(claro.tapa === 'rgb(244, 246, 252)', 'tema claro: las tapas de los álbumes siguen oscuras con letra blanca', claro.tapa);
    await page.goto(PLANTEL, { waitUntil: 'load' }); await espera(200);
    ok((await page.evaluate(() => document.documentElement.dataset.tema)) === 'claro' && (await page.getAttribute('[data-boton-tema]', 'aria-pressed')) === 'true', 'tema: en la página del plantel sigue claro');
    await page.click('.a-ph1'); await page.click('.a-lead');
    ok((await page.evaluate(() => document.documentElement.dataset.tema)) === 'claro', 'tema: entrando ya en claro, tocar otra parte de la página no cambia el tema');
    await page.click('[data-boton-tema]');
    ok(!(await page.evaluate(() => document.documentElement.dataset.tema)) && (await page.evaluate(() => localStorage.getItem('hb-tema'))) === 'oscuro' && (await fondo()) === 'rgb(8, 18, 48)', 'tema: el botón vuelve a oscuro');
    ok(errores(logs).length === 0, 'tema: sin errores', errores(logs));
    await ctx.close();
  }

  /* ---------- 1e. Sin figuras.js: la página anda igual, sin dibujos ---------- */
  {
    const { ctx, page, logs } = await abrir(browser, { rutas: [['**/js/figuras.js', r => r.fulfill({ status: 404, body: '' })]] });
    ok(errores(logs).filter(l => !/figuras\.js/.test(l.x) && !/Failed to load resource.*404/.test(l.x)).length === 0 && (await page.$$('.a-album')).length > 0 && (await page.$$('.fig-c')).length === 0, 'sin figuras.js: sin errores y sin dibujos', errores(logs));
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

  /* ---------- 2. Anchos chicos: nada se sale de la pantalla (en las dos páginas) ---------- */
  for (const pagina of ['inicio', 'plantel']) for (const w of [320, 360, 414, 819, 820, 1024, 1280, 1920]) {
    const { ctx, page } = await abrir(browser, { w, h: 800, reducido: true, touch: w < 820, pagina });
    const r = await fueraDePantalla(page);
    ok(r.sw <= w && r.malos.length === 0, `${pagina} ${w}: nada se sale de la pantalla`, r);
    /* Textos grandes de más de un renglón: con aire entre renglones (las tildes y la Ñ no tocan el renglón de arriba) */
    const apretados = await page.$$eval('.a-h1, .a-ph1, .a-join-lead, .a-next-teams, .a-match h4, .a-feat h3, .a-album-t, .a-pl-l, .a-cat-tx h3, .a-sec-head h2, .a-squad-t', els => els.filter(e => { const cs = getComputedStyle(e); return parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) < (e.matches('.a-h1, .a-ph1') ? 0.85 : 0.94); }).map(e => e.className || e.tagName));
    ok(apretados.length === 0, `${pagina} ${w}: los títulos tienen aire entre renglones`, apretados);
    /* Apellidos, nombres de categorías y títulos de una sola palabra: nunca se parten por la mitad */
    const partidas = await page.$$eval('.a-pl-l, .a-cat-tx h3, .a-ph1, .a-sec-head h2, .a-squad-t', els => els.filter(e => {
      const palabras = e.firstChild && e.firstChild.nodeType === 3 ? e.firstChild.textContent.trim().split(/\s+/) : [e.textContent.trim()];
      const r = document.createRange(); r.selectNodeContents(e.firstChild || e);
      const renglones = new Set([...r.getClientRects()].map(c => Math.round(c.top))).size;
      return renglones > palabras.length;
    }).map(e => e.textContent.trim()));
    ok(partidas.length === 0, `${pagina} ${w}: ninguna palabra se parte por la mitad`, partidas);
    /* Pie: el texto de la universidad entra en dos renglones como mucho */
    const pie = await page.$eval('.a-foot-id p', p => Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)));
    ok(pie <= 2, `${pagina} ${w}: el pie no se aprieta`, pie);
    await ctx.close();
  }

  /* ---------- 2b. Barra de arriba: el escudo y el nombre entran sin pisarse ---------- */
  for (const w of [320, 340, 360, 375, 390, 414, 820, 1024, 1440]) {
    const { ctx, page } = await abrir(browser, { w, h: 700, reducido: true, touch: w < 820 });
    const r = await page.evaluate(() => {
      const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
      const piezas = ['.a-top .a-mark', '.a-wm', '.a-dnav', '[data-switch]', '[data-burger]'].map(s => document.querySelector(s)).filter(vis);
      const cajas = piezas.map(el => el.getBoundingClientRect());
      const pisadas = cajas.slice(1).filter((c, i) => c.left < cajas[i].right + 4).length;
      const wm = document.querySelector('.a-wm'), b = document.querySelector('[data-burger]');
      return { pisadas, nombre: vis(wm), cortado: vis(wm) && [...wm.querySelectorAll('b, span')].some(x => x.scrollWidth > x.clientWidth + 1), menu: vis(b) ? Math.round(b.getBoundingClientRect().width) : null, borde: Math.round(innerWidth - cajas[cajas.length - 1].right) };
    });
    ok(r.pisadas === 0 && !r.cortado && r.nombre === (w >= 340) && (w >= 820 || r.menu === 40) && r.borde >= 10, `barra (${w}): ${w >= 340 ? 'escudo y nombre' : 'solo el escudo'}, sin cortes ni superposiciones`, r);
    /* Franja de arriba: el aviso de prueba, las redes y el botón del modo claro, en un renglón y sin pisarse */
    const u = await page.evaluate(() => {
      const caja = s => document.querySelector(s).getBoundingClientRect();
      const demo = caja('.a-demo'), der = caja('.a-util-r'), util = caja('.a-util');
      const botones = [...document.querySelectorAll('.a-util-r a, .a-util-r button')].map(b => b.getBoundingClientRect());
      return { alto: Math.round(util.height), aire: Math.round(der.left - demo.right), borde: Math.round(innerWidth - der.right), botones: botones.length, chicos: botones.filter(b => b.width < 32 || b.height < 32).length, textoAlto: Math.round(document.querySelector('.a-demo > span').getBoundingClientRect().height) };
    });
    ok(u.alto <= 46 && u.aire >= 8 && u.borde >= 8 && u.botones === 3 && u.chicos === 0 && u.textoAlto <= 20, `franja de arriba (${w}): aviso, redes y modo claro en un renglón, con botones de buen tamaño`, u);
    if (w < 820 && w >= 360) {
      /* En el fixture, nuestro nombre nunca se parte en dos renglones */
      const partidos = await page.$$eval('.a-match h4 > span', ss => ss.filter(s => /Universitario VM/.test(s.textContent) && s.getBoundingClientRect().height > parseFloat(getComputedStyle(s).fontSize) * 1.5).length);
      ok(partidos === 0, `fixture (${w}): "Universitario VM" entra en un renglón`, partidos);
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
    await page.click('.a-dnav a[href="#novedades"]'); await espera(1300);
    ok((await page.getAttribute('.a-dnav a[href="#novedades"]', 'aria-current')) === 'true', 'escritorio: la navegación marca Novedades');
    ok(Math.abs((await topSec(page, 'novedades')) - 57) <= 3, 'escritorio: Novedades queda justo debajo de la barra', await topSec(page, 'novedades'));
    await page.click('.a-dnav a[href="#fixture"]'); await espera(1300);
    ok((await page.getAttribute('.a-dnav a[href="#fixture"]', 'aria-current')) === 'true' && !(await page.getAttribute('.a-dnav a[href="#novedades"]', 'aria-current')), 'escritorio: la navegación cambia a Fixture');
    ok(!(await page.getAttribute('.a-dnav a[href="plantel.html"]', 'aria-current')), 'escritorio: en el inicio, el enlace al plantel nunca queda marcado');
    const y0 = await page.evaluate(() => scrollY);
    await page.click('.a-d[data-day="2026-12-26"]'); await espera(500);
    const d26 = await page.$$eval('.a-fx .a-match', els => els.map(e => e.dataset.day));
    ok((await page.evaluate(() => scrollY)) === y0 && JSON.stringify(d26) === '["2026-12-26"]', 'escritorio: tocar un día muestra su partido sin mover la página', d26);
    // Flechas de la galería
    await page.click('.a-dnav a[href="#galeria"]'); await espera(1300);
    ok(await page.isVisible('[data-slide]'), 'escritorio: se ven las flechas de la galería');
    ok(await page.isDisabled('[data-desliza="-1"]') && await page.isEnabled('[data-desliza="1"]'), 'flechas: al principio solo se puede avanzar');
    const izq = () => page.$$eval('.a-album', a => a.map(x => Math.round(x.getBoundingClientRect().left)));
    const antes = await izq();
    await page.click('[data-desliza="1"]'); await espera(900);
    const despues = await izq();
    const maxScroll = await page.$eval('[data-albums]', b => b.scrollWidth - b.clientWidth);
    const movio = antes[0] - despues[0], paso3 = (antes[1] - antes[0]) * 3;
    ok(Math.abs(movio - Math.min(paso3, maxScroll)) <= 2, 'flechas: avanzan 3 álbumes (o hasta el final si quedan menos)', { antes, despues, maxScroll });
    ok(despues[5] + (antes[1] - antes[0] - 10) <= 1440 - 139, 'flechas: al final el último álbum termina en el margen derecho', despues);
    ok(await page.isDisabled('[data-desliza="1"]') && await page.isEnabled('[data-desliza="-1"]'), 'flechas: al final solo se puede volver');
    await page.click('[data-desliza="-1"]'); await espera(900);
    ok((await izq())[0] === antes[0], 'flechas: vuelven al principio');
    const sec = await page.$eval('[data-albums]', b => [Math.round(b.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().right), innerWidth]);
    ok(sec[0] === 0 && sec[1] === sec[2], 'escritorio: el carrusel llega a los dos bordes de la pantalla', sec);
    await page.click('[data-switch] [data-rama="fem"]');
    ok((await page.$eval('[data-albums]', b => b.scrollLeft)) === 0, 'flechas: al cambiar de rama el carrusel vuelve al principio');
    if (CAPTURAS) await page.screenshot({ path: `${CAPTURAS}/galeria-1440.png` });
    await ctx.close();
  }

  /* ---------- 3b. Cambiar de rama no hace saltar la página ---------- */
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page, logs } = await abrir(browser, { w, h, hash: '#galeria', touch: w < 820, pausa: 600 });
    const t0 = await topSec(page, 'galeria');
    await page.click('[data-switch] [data-rama="fem"]'); await espera(300);
    const t1 = await topSec(page, 'galeria');
    ok(Math.abs(t1 - t0) <= 2, `ancla (${w}): mirando la galería, cambiar a Fem no mueve la página`, { t0, t1 });
    await page.click('[data-switch] [data-rama="todos"]'); await espera(300);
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
    // Mirando los últimos jugadores masculinos y pasando a Fem desde arriba
    await page.click('[data-seg] [data-rama="todos"]'); await espera(200);
    await page.evaluate(() => { const l = [...document.querySelectorAll('[data-roster] .a-pl')].pop(); scrollTo(0, l.getBoundingClientRect().top + scrollY - 200); });
    await espera(300);
    await page.click('[data-switch] [data-rama="fem"]'); await espera(300);
    const vis = await page.$eval('[data-roster]', r => { const b = r.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), innerHeight]; });
    ok(vis[1] > 120 && vis[0] < vis[2], `ancla plantel (${w}): si el plantel queda más corto, se sigue viendo el plantel`, vis);
    ok(errores(logs).length === 0, `ancla plantel (${w}): sin errores`, errores(logs));
    await ctx.close();
  }

  /* ---------- 4. Entrar con #fixture ---------- */
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, page } = await abrir(browser, { w, h, hash: '#fixture', touch: w < 820, pausa: 600 });
    const t = await topSec(page, 'fixture');
    ok(Math.abs(t - 57) <= 3, `entrar con #fixture (${w}): la sección queda debajo de la barra`, t);
    const ocultosVista = await page.$$eval('.rv:not(.in)', els => els.filter(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).length);
    ok(ocultosVista === 0, `entrar con #fixture (${w}): lo que está a la vista no queda oculto`, ocultosVista);
    await ctx.close();
  }

  /* ---------- 5. Movimiento reducido ---------- */
  {
    const { ctx, page } = await abrir(browser, { reducido: true, pausa: 100 });
    ok((await page.$$('.rv')).length === 0, 'movimiento reducido: nada se esconde para animar');
    const op = await page.$eval('.a-h1', el => getComputedStyle(el.querySelector('span')).opacity);
    ok(op === '1', 'movimiento reducido: el título se ve enseguida', op);
    await ctx.close();
  }

  /* ---------- 6. datos.js con errores ---------- */
  {
    const datos = conCambios(`
      D.partidos.push({ dia: '2026-13-40', hora: '17:00', rama: 'femenino', rival: 'X' });
      D.partidos.push({ dia: '2026-12-20', hora: '25:00', rama: 'femenino', rival: 'Hora mala' });
      D.partidos.push({ dia: '2026-12-21', hora: '17', rama: 'mixto', rival: 'Rama mala' });
      D.partidos.push({ dia: '2026-12-22', hora: '17.30 h', rama: 'f', rival: 'Hora con punto', resultado: 'ganamos' });
      D.plantel.femenino.push({ numero: 99, nombre: 'Nueva', apellido: 'Jugadora', posicion: 'XX' });
      D.noticias.push({ dia: 'ayer', titulo: 'Fecha mala' });
      D.albumes.push({ titulo: 'Sin rama', dia: '2026-12-01', rama: 'otra', fotos: [] });`);
    const { ctx, page, logs } = await abrir(browser, { datos });
    const w = avisos(logs).map(l => l.x).join('\n');
    ok(errores(logs).length === 0, 'datos con errores: la página no se rompe', errores(logs));
    ok(/Revisá datos\.js/.test(w) && /2026-13-40/.test(w) && /25:00/.test(w) && /mixto/.test(w) && /ganamos/.test(w) && /XX/.test(w) && /ayer/.test(w) && /otra/.test(w), 'datos con errores: avisa cada problema en la consola', w);
    await page.click('[data-mes="1"]'); await page.click('[data-mes="-1"]');
    const cal = await page.textContent('[data-cal]');
    ok(/Hora mala/.test(cal) && /Hora a confirmar/.test(cal) && /Hora con punto/.test(cal) && /17:30 h/.test(cal) && !/Rama mala/.test(cal), 'datos con errores: hora mala queda "a confirmar", "17.30 h" se entiende, rama mala no se muestra', cal.replace(/\s+/g, ' ').slice(0, 400));
    await ctx.close();
    const pl = await abrir(browser, { datos, pagina: 'plantel' });
    ok(errores(pl.logs).length === 0, 'datos con errores: la página del plantel no se rompe', errores(pl.logs));
    ok((await pl.page.textContent('[data-roster]')).includes('Jugadora'), 'datos con errores: la jugadora con posición mal escrita se muestra igual');
    await pl.ctx.close();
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
    ok((await page.isHidden('[data-demo]')) === !vacio, `${nombre}: aviso de ejemplo ${vacio ? 'visible (no hay datos)' : 'oculto'}`);
    ok(await page.isHidden('[data-entrena]') && await page.isHidden('[data-join-cats]') && (await page.$$('[data-social] a, [data-redes] a')).length === 0, `${nombre}: sin horarios, categorías ni redes`);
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
    ok(await page.isHidden('[data-demo]'), 'ejemplo: false oculta el aviso');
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
    ok(/WhatsApp/.test(await page.textContent('[data-form-nota]')), 'WhatsApp: la nota del formulario lo explica');
    ok((await page.getAttribute('[data-social] a[aria-label="WhatsApp"]', 'href')) === 'https://wa.me/5493534123456', 'WhatsApp: enlace en el pie con solo dígitos');
    await page.fill('[name=nombre]', 'Ana Gómez');
    await page.fill('[name=tel]', '3534000000');
    await page.check('[name=rama][value=Femenino]', { force: true });
    await page.check('[name=exp][value="Juego federado"]', { force: true });
    await page.check('[name=estudia][value="Ingreso el año que viene"]', { force: true });
    await page.fill('[name=msg]', 'Juego de lateral & arquera');
    await page.click('.a-submit');
    const [[url, target]] = await page.evaluate(() => window.__abiertas);
    const txt = decodeURIComponent(url.split('?text=')[1] || '');
    ok(url.startsWith('https://wa.me/5493534123456?text=') && target === '_blank', 'WhatsApp: abre wa.me con el número', url.slice(0, 60));
    ok(/Quiero sumarme a Universitario VM Handball/.test(txt) && /Nombre: Ana Gómez/.test(txt) && /Rama: Femenino/.test(txt) && /Experiencia: Juego federado/.test(txt) && /Mensaje: Juego de lateral & arquera/.test(txt), 'WhatsApp: mensaje completo', txt);
    ok(/Se abrió WhatsApp/.test(await page.textContent('.a-ok')), 'WhatsApp: confirmación en la página');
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
    ok(/correo/.test(await page.textContent('[data-form-nota]')), 'email: la nota del formulario lo explica');
    ok((await page.getAttribute('[data-social] a[aria-label="Email"]', 'href')) === 'mailto:equipo@example.com', 'email: enlace en el pie');
    await page.fill('[name=nombre]', 'Leo'); await page.fill('[name=tel]', '351');
    await page.check('[name=rama][value=Masculino]', { force: true });
    await page.check('[name=exp][value="Nunca jugué"]', { force: true });
    await page.check('[name=estudia][value="No"]', { force: true });
    const u0 = page.url();
    await page.click('.a-submit'); await espera(400);
    ok(/Se abrió tu correo/.test(await page.textContent('.a-ok')) && page.url() === u0, 'email: confirma y la página sigue en su lugar');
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
    ok(/Hoy\s*se juega/.test(await page.textContent('[data-nextmatch]')), 'partido en menos de una hora: "Hoy se juega"', (await page.textContent('[data-nextmatch]')).replace(/\s+/g, ' '));
    await page.click('[data-switch] [data-rama="fem"]');
    const fem = (await page.textContent('[data-nextmatch]')).replace(/\s+/g, ' ');
    ok(/Sin hora/.test(fem) && /Hora a confirmar/.test(fem) && /Hoy\s*se juega/.test(fem), 'partido de hoy sin hora: cuenta como próximo y dice "Hora a confirmar"', fem);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-agendar]')]);
    const ics = fs.readFileSync(await dl.path(), 'utf8');
    ok(/DTSTART;VALUE=DATE:/.test(ics) && !/LOCATION/.test(ics), 'agendar sin hora: evento de día completo y sin lugar', ics);
    const card = (await page.$$eval('.a-match', els => els.map(e => e.textContent.replace(/\s+/g, ' ')))).find(x => /Sin hora/.test(x)) || '';
    ok(!/Local|Visitante/.test(card) && /Partido/.test(card), 'tarjeta sin local ni torneo: no inventa datos', card);
    ok(errores(logs).length === 0, 'partido hoy: sin errores', errores(logs));
    await ctx.close();
  }

  /* ---------- 12. Teclado: saltar al contenido y foco visible ---------- */
  {
    const { ctx, page } = await abrir(browser, { w: 1440, h: 900 });
    await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement.matches('.saltar')) && await page.isVisible('.saltar'), 'teclado: el primer Tab muestra "Saltar al contenido"');
    await page.keyboard.press('Tab');
    const foco = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return [document.activeElement.className, cs.outlineStyle, cs.outlineWidth]; });
    ok(foco[1] !== 'none' && foco[2] !== '0px', 'teclado: el foco se ve (contorno)', foco);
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
    ok(Math.abs(t - 57) <= 3, `letras lentas (${w}): al entrar con #fixture la sección queda en su lugar`, t);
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
    ok(pedidos.length === new Set(pedidos).size && pedidos.length >= 2, 'letras: cada archivo se pide una vez', pedidos);
    ok(!logs.some(l => /preload/i.test(l.x)), 'letras: sin avisos de precarga sin usar', logs);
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
    ok((await page.$$('.a-sec')).length === 4 && (await page.$$('.fig-c')).length > 0 && await page.evaluate(() => document.fonts.check('900 20px "Big Shoulders Display"')), 'doble clic (file://): se arma la página con sus letras y dibujos');
    await page.click('[data-burger]'); await page.click('[data-menu] a[href="plantel.html"]'); await page.waitForLoadState('load'); await espera(800);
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
