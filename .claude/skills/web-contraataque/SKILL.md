---
name: web-contraataque
description: Cómo trabajar sobre la web final de Universitario VM Handball, el equipo de la UNVM (carpeta web/, estilo Contraataque, el que eligió el equipo). Sistema de diseño (colores, tipografías, componentes), contenido en web/js/datos.js, comportamientos que no hay que romper y pruebas automáticas. Usala siempre que se cambie algo dentro de web/ (contenido, fotos, una sección nueva, estilos, el formulario) y antes de publicar.
---

# Web final · estilo Contraataque

El equipo comparó las tres propuestas de `propuestas/` y eligió **A · Contraataque** entera ("Me encanta todo lo de contraataque"). La web real está en `web/`. Las propuestas quedan congeladas como registro: no se tocan.

El nombre visible es **Universitario VM Handball** (como el Instagram, `universitariovmhandball`). En los partidos se usa el corto, **Universitario VM**; la sigla **UNVM** es la de la universidad ("Somos la UNVM en la cancha").

Para la estética en general (tipografía, color, movimiento, fondos) vale además la skill `estetica-frontend`. Esta skill es lo específico de la web final.

## Principios

- **Sin compilación.** HTML, CSS y JS comunes: `index.html`, `plantel.html`, `css/sitio.css`, `js/datos.js`, `js/figuras.js`, `js/base.js`, `js/sitio.js`. Se publica la carpeta tal cual.
- **Dos páginas, un solo JS.** `index.html` (inicio: próximo partido, novedades, fixture, galería y Sumate) y `plantel.html` (primera y categorías inferiores; el equipo lo pidió en otra página). `sitio.js` es el mismo para las dos: cada parte arranca con `if (!caja) return`. La franja de arriba (`a-util`), la barra, el menú y el pie están **repetidos en los dos HTML**: cambiar uno es cambiar el otro. En el inicio, Plantel va a `plantel.html`; en el plantel, los demás enlaces van a `index.html#seccion` y el de Plantel lleva `aria-current="page"` (el scroll-spy solo maneja los enlaces `#…`).
- **Funciona con doble clic y sin internet** (`file://`): nada de CDN, letras de Google Fonts, analíticas ni servicios externos. Las precargas de letras se agregan por JS solo en `http(s)`, porque en `file://` fallan y ensucian la consola.
- **El equipo edita solo `js/datos.js`**, y lo hace gente que no programa. Todo dato pasa por las funciones de `base.js` (`texto`, `lista`, `leerDia`, `leerHora`, `leerRama`, `leerResultado`). Un dato mal escrito no rompe la página: se omite o se completa con algo razonable y se avisa con `aviso(donde, mensaje)`, que sale en la consola como "Revisá datos.js:" con el renglón. Si `datos.js` no se puede leer, `console.error` lo explica en castellano.
- **Celular primero** (390 px). Desde 820 px, versión de computadora con `@media (min-width: 820px)`. No usar container queries: la ventana es la que hace scroll.
- **Textos en castellano rioplatense** (voseo: "Sumate", "Mirá", "Revisá").

## Sistema de diseño

Variables en `.site-a`, al principio de `css/sitio.css`:

| Variable | Valor | Uso |
|---|---|---|
| `--bg` | `#081230` | Azul noche de fondo |
| `--s1`, `--s2` | `#0e1a3e`, `#15224b` | Superficies (tarjetas, celdas) |
| `--line` | `#26356a` | Bordes |
| `--tx`, `--soft`, `--mu` | `#f4f6fc`, `#c6cde3`, `#95a0c3` | Texto principal, secundario y apagado |
| `--ac` | `#d60e18` | El rojo del escudo, para **rellenos** con letra blanca (contraste 5,3:1) |
| `--ac-tx` | `#ff4352` | Rojo claro para **letras y trazos** sobre el azul |
| `--ac-ink` | `#fff` | Letra sobre `--ac` |
| `--hot` | `#5b86ff` | Azul vivo: actividades institucionales del calendario |
| `--sticky-h` | `58px` | Alto de la barra fija (las secciones se ubican debajo) |
| `--pad` | `20px` / `max(40px, (100vw − 1160px) / 2)` | Margen lateral; en computadora deja 1160 px de contenido |
| `--top-bg`, `--util-bg`, `--brillo1`, `--brillo2`, `--rayas`, `--next-bg`, `--btn-borde`, `--fuera`, `--num`, `--hover`, `--tenue`, `--ph`, `--pie` | | Colores que cambian con el modo (barra, franja, luces y rayas del fondo, tarjeta del próximo partido, bordes de botones, días fuera del mes, números calados, hover, letra tenue, placeholder, pie) |
| `--fig-c`, `--fig-t` | `#17275a`, `#24387e` | Relleno y líneas de la figura grande del inicio |

- **Modo claro.** La web es oscura por defecto (sin atributo). `html[data-tema="claro"] .site-a` redefine las mismas variables con fondo `#f4f6fc` y letra `#0b1638`. **Ningún color va escrito fijo**: si hace falta uno nuevo, va como variable con su valor en los dos modos. El script del `<head>` (en los dos HTML) pone `data-tema="claro"` antes de pintar si `localStorage['hb-tema']` es `'claro'`. El botón es `[data-boton-tema]` (nunca seleccionar `[data-tema]`: esa marca la lleva `<html>`), con `aria-pressed`, y también cambia `meta[name="theme-color"]`. Las tapas de álbum (`.a-album`) y el visor quedan oscuros en los dos modos, con sus letras fijas en claro.

- **Dos rojos, nunca al revés.** Letra blanca sobre `--ac`; letra roja sobre azul, siempre `--ac-tx`. Al pasar el mouse, los botones rojos se vuelven blancos con letra `var(--bg)`: si se toca un hover, que nunca quede letra blanca sobre blanco.
- Rojo y azul intensos pegados vibran: separarlos con borde o con blanco.
- `--ac` es el rojo medido en el escudo (`#d60e18`); el azul del escudo es `#013766`. Los azules de fondo siguen siendo más oscuros a propósito.
- **Escudo:** sobre el fondo oscuro va **siempre con su placa blanca** (`web/img/escudo.png`): sin placa, el azul del escudo desaparece contra `--bg`. La versión sin fondo (`recursos/escudo-unvm-sin-fondo.png`) es para fondos claros (impresos, documentos). Arriba mide 38 px de alto (42 en computadora) y en el pie 54 px; si `equipo.logo` está vacío o el archivo no aparece, arriba queda la pelota (`svg.a-mark`) y en el pie nada.
- **Letras:** Big Shoulders Display 900 (títulos, números, botones: `var(--disp)`, mayúsculas, interlineado .95; el título del inicio, .86: con menos, las tildes y la Ñ tocan el renglón de arriba, y lo prueba la sección 2) y Barlow 400/600/700 (texto, etiquetas en mayúsculas con `letter-spacing: .14em`). Son los únicos pesos cargados; un peso nuevo necesita su `.woff2` en `fuentes/` y su `@font-face`.
- **Componentes** (prefijo `a-`): franja de arriba `a-util` (aviso `a-demo`, redes `a-redes` con Instagram y Facebook, botón `a-tema` con sol y luna); barra `a-top` con el logo `a-logo` (escudo `a-mark` y nombre `a-wm` en dos renglones: la primera palabra de `equipo.nombre` grande y el resto chico), `a-switch` (rama) y `a-burger`/`a-menu`; secciones `a-sec` con encabezado `a-sec-head` (número `a-num` en recuadro rojo + `h2` gigante + bajada); botones `a-btn` / `a-btn-on` y cuadrados `a-sq`; etiquetas de rama `a-rama fem|masc|ambas`; tarjeta de partido `a-match` (fecha, torneo, título, hora y lugar, resultado `a-res w|l|e`); calendario `a-cal` / `a-d` y lista `a-fx`; jugador `a-pl` con el número calado gigante; álbum `a-album` (4:5) y visor `lb lb-a`; formulario `a-form` con `a-field` y opciones `a-chip`; mensaje vacío `a-empty`; aviso de ejemplo `a-demo`. Página del plantel: cabecera `a-phead` con título `a-ph1`, tarjeta de categoría `a-cat` (edades `a-cat-ed`, nombre y estado `a-cat-tx` / `a-cat-pl`), plantel de una categoría `a-cat-squad`, cierre con botón `a-fin`, encabezado sin número `a-sin-num`. En Sumate, `a-join-cats`. `a-sr`: texto solo para lectores de pantalla.
- **Barra en teléfonos angostos:** debajo de 400 px el interruptor se compacta y la letra del nombre se achica con el ancho (`clamp`); debajo de 340 px queda solo el escudo. El interruptor y el botón del menú nunca se achican (`flex: none`). Si cambia el nombre o se suma algo a la barra, medir de 320 a 414 px (lo prueba la sección 2b).
- **Nombres de los equipos en los partidos:** cada equipo es un bloque (`span` en línea): si los dos no entran en un renglón, el segundo baja entero. El "vs" va siempre pegado al rival, así "Universitario VM" entra solo en su renglón. El local va primero; el resultado se escribe siempre con nuestros goles primero.
- **Fondos con atmósfera:** luces de estadio (radiales azul arriba y rojo abajo), líneas de velocidad, grano (`var(--grano)`) y la cancha dibujada en las ilustraciones (`HB.arte`).
- **Figuras:** donde no hay foto real va una figura de `HB.arte` (poses `salto`, `tiro`, `pique`, `pase`, `arquero`, `festejo`, `grupo`). Salen de `js/figuras.js`, vectorizado a partir de los íconos que eligió el equipo (cada figura: `cuerpo` relleno, `trazos` líneas y `pelota` `[x, y, r, ancho]`, en un espacio de 512). `HB.arte({ fg, tr, ac })`: `fg` relleno, `tr` líneas, `ac` pelota (si falta, igual a `tr`). Combinaciones: relleno rojo `#d60e18` con líneas y pelota blancas, o relleno blanco con líneas rojas; la grande del inicio usa `.fig-c` / `.fig-t` con `--fig-c` / `--fig-t` para cambiar con el modo. **No volver a las figuras de palitos**: el equipo pidió estas. Si `figuras.js` no carga, no hay dibujos y nada se rompe. Si se cambian los íconos, se vuelven a vectorizar (potrace) y se regenera el archivo entero. **El relleno se eligió a mano**, parte por parte (cabeza, torso, cada brazo, cada pierna, cada pie), cerrando a mano los cortes grandes del contorno: los huecos entre brazos, piernas y cuerpo quedan transparentes, como pidió el equipo. Un relleno automático ("todo lo encerrado por líneas") los tapa y queda mal: con íconos nuevos hay que repetir la elección y mirarlos en grande.
- **Fotos:** las fotos se dibujan con `HB.foto(src, alt)` (`img.foto`, `object-fit: cover`); toda regla que afecte a `.art` en una tarjeta tiene que cubrir también `.foto`.

## Movimiento

- Una sola entrada orquestada al abrir (el título del inicio sube línea por línea, la figura entra en contraataque), solo con CSS y `animation-delay`.
- Al hacer scroll, `HB.aparecer` agrega `.rv` → `.in` (sube y aparece). No esconde lo que ya está a la vista.
- `prefers-reduced-motion: reduce` anula animaciones y transiciones (bloque al final del CSS) y `HB.aparecer` no se activa. No sumar animaciones sueltas.

## Comportamientos que no hay que romper

- **Rama** (Todo / Fem / Masc): el interruptor de arriba y el del plantel están sincronizados y filtran próximo partido, fixture y galería en el inicio, y el plantel de primera y el de cada categoría en la otra página. Al filtrar, la página no salta: queda fija la sección que se está mirando (o el selector del plantel si se tocó ese), y si esa sección quedó más corta y ya no se ve, se vuelve a su principio.
- **Enlaces internos** (`#fixture`, etc.): desplazamiento suave, la sección queda justo debajo de la barra y la dirección se actualiza para compartir. Al entrar con `#seccion`, se vuelve a ubicar cuando terminan de cargar las letras, salvo que la persona ya haya movido la página (Safari no lo corrige solo).
- **Menú del celular:** se cierra al tocar un enlace, al tocar afuera y con Escape (el foco vuelve al botón).
- **Próximo partido:** cuenta regresiva (se actualiza cada minuto), "Hoy se juega" cuando falta menos de una hora, "Hora a confirmar" sin hora, y botón para agendar (`.ics` de 2 h, o de día completo si no hay hora).
- **Fixture:** la lista (`a-fx`, con el rótulo `a-fx-k`) muestra **lo que viene: los próximos 4** partidos y actividades desde hoy, de la rama elegida, aunque pasen al mes siguiente (el equipo pidió no más de 4; se cambia en `PROXIMOS`, en `sitio.js`). El calendario es mes por mes: tocar un día con algo muestra lo de ese día en la lista (con los resultados de lo que ya se jugó) y, en el celular, baja hasta ella; "Ver lo que viene", tocar el mismo día o uno vacío vuelve a los próximos 4. Cambiar de mes no toca la lista. Mes vacío: "No hay partidos este mes" abajo de la grilla (`a-cal-vacio`), con "Lo próximo: …" para saltar. Al redibujar, el foco vuelve al botón equivalente.
- **Galería:** carrusel que llega a los bordes; flechas solo con mouse (`hover: hover` y `pointer: fine`), avanzan de a tantos álbumes como entran. El visor se maneja con flechas del teclado, deslizando y con Escape, y devuelve el foco al álbum.
- **Formulario:** no guarda datos. Con `contacto.whatsapp` abre WhatsApp con el mensaje armado; si no, con `contacto.email` abre el correo; sin ninguno, es de prueba (y lo dice). `leerWhatsapp` arma el número internacional: agrega el 54 y el 9 de celular si faltan, y avisa si quedó el 15 o algo raro.
- **Categorías inferiores:** `D.categorias` → `HB.CATEGORIAS` (id `cat-…` sin tildes, `desde`/`hasta` leídos de "8 a 10 años"; si la edad está escrita de otra forma, se muestra tal cual). Tarjetas en `plantel.html#inferiores`, en el orden de la lista: "Plantel: pronto", o un enlace a `#cat-…` con cuántas jugadoras y jugadores tiene, que se arma debajo con el mismo bloque que primera. De ahí salen también `[data-plantel-intro]`, `[data-lugar-edad]`, `[data-join-cats]` (en Sumate) y el número de categorías. Sin categorías, `#inferiores` se oculta.
- **Modo claro:** ver Sistema de diseño. Se guarda por navegador y sigue al pasar de página.
- **Portada:** "Temporada {año} · {torneo}", con el torneo del próximo partido (o del último, si ya no quedan).
- **Cada sección tiene su mensaje vacío** ("Pronto vas a encontrar acá…"): la web tiene que verse bien con `window.DATOS = { ejemplo: false }`.
- `ejemplo: true` muestra el aviso "Los datos son de ejemplo" y deja ilustraciones en los álbumes sin fotos; con `false`, esos álbumes no se muestran.

## Agregar o cambiar un dato

1. Leerlo en `base.js` con `texto()`/`lista()` y validarlo con `aviso()` si puede venir mal escrito.
2. Documentarlo en el comentario de `js/datos.js` y en `web/LEEME.md` (con un ejemplo para copiar).
3. Sumarlo a `scripts/datos-prueba.js` y a una prueba de `scripts/probar.js`.

## Pruebas: siempre antes de dar algo por terminado

```bash
node .claude/skills/web-contraataque/scripts/probar.js
```

- Levanta su propio servidor para `web/` (no hace falta otro). Necesita Playwright con Chromium.
- Usa `scripts/datos-prueba.js` (copia fija de los datos de ejemplo) y la fecha fija del 10/12/2026 a las 15 h de Córdoba, así que da lo mismo aunque el equipo cambie los datos o pase el tiempo. Al final revisa los datos reales (`web/js/datos.js`) con la fecha de hoy.
- Cubre las dos páginas: consola limpia, franja de arriba (redes y modo claro) y escudo y nombre en la barra de 320 a 1440 px, escudo faltante, categorías (con y sin plantel, edad escrita de otra forma, sin nombre), modo claro (también al pasar de página), sin `figuras.js`, figuras sin relleno en los huecos entre brazos y piernas, interlineado de los títulos, menú, rama y ancla, la lista de los próximos 4 y el calendario (día elegido, resultados, volver), agendar, galería y visor, formulario (prueba, WhatsApp, números escritos de distintas formas y email), enlaces y entrada con `#fixture` (también con letras lentas), anchos de 320 a 1920 px sin desbordes, movimiento reducido, datos con errores, sin datos, `datos.js` roto, fotos reales, más de 5 novedades, teclado, `file://` y que cada letra se pida una vez.
- Con `--capturas /ruta` guarda capturas de página completa de los datos reales (las dos páginas, a 320, 390 y 1440) para mirarlas; conviene mirar también el modo claro. Mirar siempre las capturas además de las pruebas: un desborde o un color mal puesto no siempre rompe una prueba.
- Si un cambio de diseño es intencional y una prueba queda vieja, se corrige la prueba en el mismo cambio, explicando por qué.

## Publicar

La web está publicada en **https://more2000.github.io/landing_unvm/** (el equipo lo pidió). La publica `.github/workflows/publicar-web.yml` en cada push a la rama por defecto que toque `web/`: sube la carpeta tal cual a GitHub Pages, sin compilación. Si GitHub Pages no está activado (Settings → Pages → Source: GitHub Actions), la ejecución queda salteada en vez de fallar.

- Todo lo que llega a la rama por defecto dentro de `web/` se publica: correr las pruebas **antes** de subir.
- Las rutas de la web son relativas (vive en `/landing_unvm/`). Solo `og:url` y `og:image` van con la dirección completa, en los dos HTML: si cambia la dirección, cambiarlas.
- Cambiar de servicio o de dirección, o publicar otra cosa, sigue siendo una acción hacia afuera: **preguntar antes**.

## Pendiente del equipo

Ya están: el nombre, el escudo, el WhatsApp del formulario, Instagram y Facebook, y las categorías inferiores (sin planteles todavía). Faltan los datos reales (plantel y fixture por ahora son inventados a pedido del equipo: una fecha por domingo contra localidades de Córdoba), fotos con permiso y la confirmación de que se puede usar el escudo de la UNVM. Créditos de los íconos de las figuras: el equipo pidió no ponerlos, porque la web es un ejemplo y no se va a subir como la oficial; no agregarlos ni volver a preguntar. El nombre se cambia en `equipo` de `datos.js`; el `<title>`, las etiquetas `og:` de `index.html` y `plantel.html` y `compartir.jpg` se cambian a mano.
