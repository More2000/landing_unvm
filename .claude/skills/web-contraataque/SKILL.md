---
name: web-contraataque
description: Cómo trabajar sobre la web final de Universitario VM Handball, el equipo de la UNVM (carpeta web/, estilo Contraataque mezclado con el diseño v4 que compartió el equipo: bandas azul, roja y blanca, vidrio y la cancha en la portada). Sistema de diseño (colores, tipografías, íconos, vidrio, componentes), contenido en web/js/datos.js, comportamientos que no hay que romper y pruebas automáticas. Usala siempre que se cambie algo dentro de web/ (contenido, fotos, una sección nueva, estilos, el formulario) y antes de publicar.
---

# Web final · Contraataque + diseño v4

El equipo comparó las tres propuestas de `propuestas/` y eligió **A · Contraataque** entera ("Me encanta todo lo de contraataque"). Después el equipo compartió un diseño propio más avanzado (la "v4": bandas a todo el ancho, Barlow Condensed en itálica, vidrio líquido, buscador de categoría por año, primera práctica paso a paso, posiciones, preguntas de las familias) con un documento de reglas. La web de `web/` es **la mezcla de las dos**: el sistema de diseño y la estructura de la v4, con lo que ya funcionaba de Contraataque (fixture con calendario, galería con visor, plantel en su propia página, modo claro, datos en `datos.js`, figuras de jugadores, pruebas). Las propuestas quedan congeladas como registro: no se tocan.

El nombre visible es **Universitario VM Handball** (como el Instagram, `universitariovmhandball`). En los partidos se usa el corto, **Universitario VM**; la sigla **UNVM** es la de la universidad ("Somos la UNVM en la cancha"). El cierre gigante dice **UNIVERSITARIO** (la primera palabra del nombre).

Para la estética en general vale además la skill `estetica-frontend`. Esta skill es lo específico de la web final.

## Principios

- **Sin compilación.** HTML, CSS y JS comunes: `index.html`, `plantel.html`, `css/sitio.css`, `js/datos.js`, `js/figuras.js`, `js/base.js`, `js/sitio.js` (en ese orden). Se publica la carpeta tal cual.
- **Dos páginas, un solo JS.** `index.html` (portada, próximos partidos, fixture, categorías, primera práctica, posiciones, novedades, galería, familias, Sumate y dónde entrenamos) y `plantel.html` (primera y categorías inferiores). `sitio.js` es el mismo para las dos: cada parte arranca con `if (!caja) return`. La barra, el menú, el cierre gigante, el pie y la barra de abajo están **repetidos en los dos HTML**: cambiar uno es cambiar el otro. En el plantel, los enlaces van a `index.html#seccion` y el de Plantel lleva `aria-current="page"`.
- **Funciona con doble clic y sin internet** (`file://`): nada de CDN, letras de Google Fonts, analíticas ni servicios externos. Las precargas de letras se agregan por JS solo en `http(s)`.
- **El equipo edita solo `js/datos.js`**, y lo hace gente que no programa. Todo dato pasa por las funciones de `base.js` (`texto`, `lista`, `leerDia`, `leerHora`, `leerRama`, `leerResultado`). Un dato mal escrito no rompe la página: se omite o se completa con algo razonable y se avisa con `aviso(donde, mensaje)` ("Revisá datos.js:" con el renglón). Si `datos.js` no se puede leer, `console.error` lo explica en castellano.
- **No inventar datos** (horarios, direcciones, teléfonos, resultados, logros). Lo que falta va como **contenido de muestra marcado**: los horarios de las categorías ("Los horarios son de muestra hasta que el club los confirme", `[data-cat-nota]`) y las respuestas de las familias ("Respuestas de muestra…", `[data-faq-nota]`) se marcan mientras `ejemplo: true`. El plantel y el fixture son inventados a pedido del equipo y lo dice el aviso `a-demo`.
- **Celular primero** (390 px). Desde 820 px, versión de computadora; la navegación completa aparece desde 1100 px. No usar container queries.
- **Textos:** castellano rioplatense con voseo ("Sumate", "Mirá"), arroba inclusiva (jugador@s, chic@, Nacid@s), sin frases de marketing y **sin rayas (—)**. Etiquetas en oración, nunca en MAYÚSCULAS chicas. Nada de numeración 01/02, etiquetas sobre los títulos, chips que no hacen nada, tarjetas dentro de tarjetas ni dos botones que compitan: la acción principal es una sola, **"Quiero ir a una práctica"**, y lleva al formulario.

## Sistema de diseño

Variables en `.site-a`, al principio de `css/sitio.css`:

| Variable | Oscuro (por defecto) | Claro | Uso |
|---|---|---|---|
| `--azul`, `--azul-2`, `--azul-3` | `#1A237E`, `#0F1655`, `#2A38B0` | iguales | Azul del club: portada, banda azul, pie, selectores |
| `--rojo`, `--rojo-2` | `#D32F2F`, `#B71C1C` | iguales | Rojo del club: **rellenos con letra blanca** (botones, banda roja, partidos en el calendario) |
| `--bg`, `--bg-2` | `#0B1030`, `#131A4A` | `#FFFFFF`, `#F1F3FB` | Fondo y superficie (bandas `a-band-2`, tarjetas) |
| `--tx`, `--mu`, `--line` | `#F2F3FA`, `#B9BDD8`, `#273070` | `#0E1233`, `#4A4F6E`, `#DCE0F0` | Letra, letra secundaria, líneas |
| `--rojo-tx` | `#FF5A5F` | `#C62828` | Rojo para **letras** sobre el fondo |
| `--azul-tx` | `#8C9EFF` | `#2A38B0` | Azul para letras e íconos sobre el fondo (rama masculina) |
| `--foco` | `#FFD54A` | `#2A38B0` | Contorno del foco de teclado (sobre azul o rojo siempre amarillo) |
| `--fuera`, `--num`, `--campo`, `--banda-azul`, `--cancha`, `--ind`, `--sombra` | | | Días fuera del mes, números calados de camiseta, cajas de texto, banda azul, cancha de posiciones, indicador de los selectores, sombra de tarjetas |
| `--ease` | `cubic-bezier(.22, 1, .36, 1)` | | Todas las transiciones |
| `--cond`, `--t-h` | Barlow Condensed; `clamp(2.1rem, 5vw, 3.5rem)` | | Letra de títulos y tamaño de los `h2` |
| `--sticky-h`, `--pad` | 72 px / 82 px desde 820; 20 px / `max(40px, (100vw − 1180px) / 2)` | | Alto de la barra (las secciones quedan debajo) y margen lateral |

- **Modo claro.** La web es oscura por defecto (sin atributo). `html[data-tema="claro"] .site-a` redefine solo las variables de modo. **Ningún color va escrito fijo** salvo en las piezas que son iguales en los dos modos: portada, barra, menú, bandas roja y azul, Sumate, cierre gigante y pie (letra blanca y foco amarillo), y las tapas de álbum y el visor (siempre oscuros). El script del `<head>` pone `data-tema="claro"` antes de pintar si `localStorage['hb-tema']` es `'claro'`, y agrega la clase `js` a `<html>`. El botón es `[data-boton-tema]` (nunca seleccionar `[data-tema]`: esa marca la lleva `<html>`), con `aria-pressed`. `meta[name="theme-color"]` queda fijo en `#1A237E`, porque la portada y la barra son azules en los dos modos.
- **Contraste medido:** blanco sobre `#D32F2F` 4,98:1; `#FF5A5F` sobre `#0B1030` 6,08:1. Sobre el rojo la letra va siempre **blanca pura**; las placas de vidrio sobre rojo llevan tinte oscuro (`rgba(70, 0, 10, .2)`) para no lavar el blanco.
- **Nada de violeta.** El vidrio azul sobre el rojo se mezcla y vira a violeta: por eso la barra usa `--tinte: rgba(2, 24, 94, .92)` con poca saturación y el menú `rgba(4, 22, 92, .96)`. Si se cambia un tinte, mirarlo sobre la banda roja. Los íconos de datos (`a-chip-ic`) son planos (`--bg-2` con borde), no de vidrio.
- **Escudo:** sobre fondo oscuro va **siempre con su placa blanca** (`web/img/escudo.png`). Arriba mide 40 px; si `equipo.logo` está vacío o el archivo no aparece, arriba queda la pelota (`svg.a-mark`) y en el pie nada.
- **Letras:** Barlow Condensed 800 normal e itálica (`var(--cond)`: títulos; la portada, el menú, los nombres de las categorías y los números grandes en **itálica mayúscula**) y Barlow 400/600/700 (texto: 17 px con interlineado 1,6; chico, 14 px). `h2` en `--t-h` con interlineado 1; portada `clamp(3.6rem, 13vw, 9rem)` con interlineado .86 (con menos, las tildes tocan el renglón de arriba: lo prueba la sección 2). `font-variant-numeric: tabular-nums` en todo, `text-wrap: balance` en los títulos y **nada de menos de 13 px** (lo prueba `letraChica`). Son los únicos pesos cargados (`fuentes/`, SIL OFL); un peso nuevo necesita su `.woff2` y su `@font-face`.
- **Íconos:** Phosphor duotono (licencia MIT) en `ICONOS` de `base.js` (cuadro de 256, `fill="currentColor"`); flechas, chevrones y la cruz en trazo grueso. En el HTML se escriben `<i data-ic="nombre" class="…">` y `HB.iconos(raíz)` los cambia por el `svg`; en JS, `HB.icono(nombre, clase)`. **Cada ícono acompaña un dato o una acción**: nada decorativo. Para sumar uno, copiar el `<path>` duotono de Phosphor con su opacidad.
- **Vidrio líquido** (`.vidrio`, `.a-btn`, `.ind`, `.a-top`): fondo translúcido `var(--tinte)` con `backdrop-filter: blur(var(--blur)) saturate(var(--sat))`, sombras internas, un borde que brilla (`::before`, con máscara) y un reflejo que sigue al mouse (`::after`, con `--mx`/`--my` que pone `HB.vidrio`, solo con `hover: hover`). En Chrome, Edge y Android `HB.vidrio` inyecta el filtro SVG `#hb-lg` y pone `html.refrac`, que suma refracción a botones e indicadores. Un elemento que usa `--tinte` necesita la clase `vidrio` (la ponen el HTML o `sitio.js`). Se usa en: la píldora de la barra, los botones rojos, los indicadores de los selectores (la "gota"), el formulario, las placas de "Qué traer" y las tarjetas de los próximos partidos.
- **Medidas:** tarjetas con radio 28, campos 14 a 16, botones en píldora. Botones y enlaces sueltos de **44 px** de alto como mínimo; cajas de texto de 16 px o más (así iOS no hace zoom).
- **Figuras:** donde no hay foto va una figura de `HB.arte` (poses `salto`, `tiro`, `pique`, `pase`, `arquero`, `festejo`, `grupo`); `HB.jugador(pose, { x, y, k, fg, tr, sinPelota })` devuelve una sola figura como `<g>` para meterla en otro SVG (la jugadora que tira en la cancha de la portada). Salen de `js/figuras.js`, vectorizado a partir de los íconos que eligió el equipo. Combinaciones: relleno rojo `#D32F2F` con líneas blancas, o relleno blanco con líneas rojas. **No volver a las figuras de palitos.** Si `figuras.js` no carga, no hay dibujos y nada se rompe. **El relleno se eligió a mano**, parte por parte: los huecos entre brazos, piernas y cuerpo quedan transparentes (lo prueba la sección 1f); con íconos nuevos hay que repetir la elección y mirarlos en grande.
- **Fotos:** `HB.foto(src, alt)` (`img.foto`, `object-fit: cover`); toda regla que afecte a `.art` en una tarjeta cubre también `.foto`.

## Componentes (prefijo `a-`)

- **Barra** `a-top` (transparente sobre la portada; `.solid`, la píldora de vidrio, cuando el título sale de la vista): logo `a-logo` (escudo `a-mark` y nombre `a-wm`: la primera palabra grande en `b`, el resto en `span`; el tamaño se achica con el ancho y debajo de 350 px queda solo el escudo), navegación `a-dnav` (desde 1100 px), acciones `a-acc` (redes `a-redes`, modo claro `a-tema` con sol y luna, menú `a-burger`). **Menú** `a-menu` a pantalla completa, hermano de la barra, con los enlaces en itálica mayúscula.
- **Portada** `a-hero`: título `a-h1` con cada palabra en `span.w` (`--i` para el escalonado) y la sigla en `em`; bajada `a-lead`; botón `a-btn[data-cta]`; aviso `a-demo`; cancha `a-cancha` (SVG con la línea de 6 m, la de 9 m punteada, el arco `a-red`, la jugadora `a-tirador`, el tiro `a-tiro` y la pelota `a-pelota`).
- **Bandas:** `a-band` (fondo), `a-band-2` (superficie), `a-roja`, `a-azul`, `a-sumate` (azul con dos manchas desenfocadas detrás del formulario, como en la v4). Encabezado `a-head` (título y bajada) o `a-head-fila` (con el selector o un enlace a la derecha). Enlace con flecha `a-mas`.
- **Próximos partidos** (`#proximos`, banda roja): `a-prox` con una tarjeta `a-pcard vidrio` por rama (rama en itálica, torneo y fecha, equipos `a-pcard-t`, lista `a-pcard-m` con fecha, hora y lugar, cuenta regresiva `a-cd` y botón `a-btn-blanco a-btn-chico` para agendar).
- **Selector de rama** `a-seg` (botones `role="radio"` y el indicador `.ind`); **pestañas** `a-tabs` (`role="tablist"`, también con `.ind`). Los dos se manejan con flechas, Inicio y Fin, y solo el elegido se alcanza con Tab.
- **Fixture:** calendario `a-cal` / `a-d` (`.match` rojo, `.ev` azul, `.today`, `.sel`), leyenda `a-legend`, lista `a-fx` con tarjetas `a-match` (fecha, torneo, equipos, hora y lugar, rama `a-rama fem|masc|ambas` y resultado `a-res w|l|e` con el texto para lectores de pantalla en `a-sr`).
- **Categorías:** buscador (`a-campo` con `input[data-anio]` y la respuesta `a-hallado`), pestañas y la ficha `a-ficha` (`a-ficha-n` nombre, `a-ficha-a` años de nacimiento, `a-ficha-e` edades, datos `a-datos` con íconos `a-chip-ic`), nota `a-muestra`.
- **Primera práctica** (banda roja): `a-pp`, placas `a-traer` y pasos `a-linea` con íconos en `a-nodo`.
- **Posiciones** (banda azul): `svg.a-pos` con un `g.pt` por posición (`role="button"`, `aria-pressed`, halo, punto y nombre) y el texto `a-pos-sel`.
- **Novedades:** destacada `a-feat` y lista `a-news-list`. **Galería:** carrusel `a-albums` con `a-album` (4:5) y el visor `lb lb-a`. **Familias:** `a-faq` con `details` / `summary` e ícono `a-mas-ic`.
- **Formulario** `a-form vidrio`: `a-fila`, opciones `a-radios` (`input + span`, `data-elegido` mueve el indicador), posición `a-caja-pos` (se abre con "Sí, ya juega"), vista previa `a-prev`, aviso `a-aviso` (`.mal` para errores), nota `a-fine`.
- **Dónde entrenamos** `a-donde` (`a-contacto` y `a-club`), **cierre** `a-gigante` (SVG con el nombre y la línea roja; `textLength` 975 para que la itálica no se corte), **pie** `a-foot`, **barra de abajo** `a-barra` (solo celular).
- **Plantel:** cabecera `a-phero` (título `a-ph1`, `a-stats`, ilustración `a-team-art`), planteles `a-squad` con jugadores `a-pl` (número calado `a-pl-n`), cuerpo técnico, tarjetas de categoría `a-cat` (`a-cat-ed`, `a-cat-pl`), plantel de una categoría `a-cat-squad`, cierre rojo `a-fin`.
- Otros: `a-empty` (mensaje vacío), `a-muestra` (contenido de muestra), `a-swap` (las tarjetas entran al cambiar el filtro), `a-sr` (solo lectores de pantalla), `saltar` ("Saltar al contenido").

## Movimiento

- **Una sola entrada** al abrir, solo con CSS: las palabras del título suben escalonadas (`translate` con `animation-delay` por `--i`), la cancha se traza, la jugadora salta, el tiro se dibuja y la pelota entra al arco. **Sin aparición al hacer scroll** (no hay `HB.aparecer`): nada queda escondido esperando (lo prueba la sección 5).
- **Microinteracciones:** subrayado y flecha que se corre en enlaces y botones, tarjetas que entran al filtrar (`a-swap`), la "gota" del indicador al cambiar de opción (`gota`), el ícono de las preguntas que gira, el campo que se sacude si falta (`sacudir`, `a-shake`) y el botón que se aplasta al tocarlo.
- `cubic-bezier(.22, 1, .36, 1)` y entre 140 y 320 ms (la gota, 450). Solo se animan `transform`, `translate`, `scale` y `opacity`. Las entradas usan `translate` (no `transform`) para no pisar los `:hover`.
- `prefers-reduced-motion: reduce` apaga todo (bloque al final del CSS) y `sitio.js` no agrega la gota ni el sacudón (`HB.reducido()`). No sumar animaciones sueltas.

## Comportamientos que no hay que romper

- **Rama** (Todo / Femenino / Masculino): los selectores del fixture, la galería y el plantel están sincronizados y filtran el fixture, la galería, el plantel de primera y el de cada categoría. **Los próximos partidos muestran siempre las dos ramas.** Al filtrar, la página no salta: queda fija la sección que se está mirando (o el selector que se tocó), y si quedó más corta y ya no se ve, se vuelve a su principio.
- **Enlaces internos** (`#fixture`, etc.): desplazamiento suave, la sección queda justo debajo de la barra (`scroll-margin-top` = `--sticky-h` − 1) y la dirección se actualiza. Al entrar con `#seccion`, se vuelve a ubicar cuando terminan de cargar las letras, salvo que la persona ya haya movido la página. Los enlaces del menú a secciones que quedaron ocultas se ocultan.
- **Barra:** transparente sobre la portada y píldora al bajar. **Menú:** se cierra al tocar un enlace, al tocar afuera y con Escape (el foco vuelve al botón); mientras está abierto la página no se mueve (`html.sin-scroll`).
- **Próximos partidos:** cuenta regresiva (cada minuto), "Hoy se juega" cuando falta menos de una hora, "Hora a confirmar" sin hora, y botón para agendar (`.ics` de 2 h, o de día completo sin hora). "Temporada {año} · {torneo}" arriba.
- **Fixture:** la lista muestra los **próximos 4**; tocar un día muestra lo de ese día (con resultados si ya se jugó) y, en el celular, baja hasta ahí; "Ver lo que viene" vuelve. Mes vacío con "Lo próximo: …".
- **Categorías:** `HB.TEMPORADA` es `datos.temporada` (4 cifras) o el año en curso; cada categoría tiene `anios` calculados de sus edades. El año de nacimiento elige la pestaña (`HB.categoriaDeAnio`: categoría, `'chico'`, `'primera'` o nada), lo deja puesto en el formulario y dice "Entrenás en X."; más chic@ que Mini, lo dice y ofrece escribir. La ficha muestra años de nacimiento (`HB.nacidos`), horario, qué hacen y el enlace al plantel. Sin categorías, la sección y sus enlaces se ocultan.
- **Posiciones:** tocar una (o Enter/Espacio) la marca, pone "Sí, ya juega" y la posición en el formulario; los nombres siguen la rama elegida (Arquera, Arquero; sin rama, Arquer@).
- **Formulario:** no guarda datos. Pide nombre y rama (si faltan: sacudón, aviso y foco). La vista previa muestra el mensaje tal como llega. Con `contacto.whatsapp` abre WhatsApp (`leerWhatsapp` arma el número internacional y avisa si quedó el 15); si no, con `contacto.email` abre el correo; sin ninguno, es de prueba y lo dice.
- **Familias:** las preguntas salen de `datos.preguntas`; la primera abierta. Sin preguntas, la sección se oculta.
- **Barra de abajo** (celular): aparece cuando el botón de la portada sale de la vista y se esconde en el formulario, en el cierre rojo del plantel y en el pie.
- **Modo claro:** se guarda por navegador y sigue al pasar de página.
- **Cada sección tiene su mensaje vacío** ("Pronto vas a encontrar acá…"): la web tiene que verse bien con `window.DATOS = { ejemplo: false }`.
- `ejemplo: true` muestra el aviso de versión de prueba y las marcas de muestra, y deja ilustraciones en los álbumes sin fotos; con `false`, esos álbumes no se muestran.

## Agregar o cambiar un dato

1. Leerlo en `base.js` con `texto()`/`lista()` y validarlo con `aviso()` si puede venir mal escrito.
2. Documentarlo en el comentario de `js/datos.js` y en `web/LEEME.md` (con un ejemplo para copiar).
3. Sumarlo a `scripts/datos-prueba.js` y a una prueba de `scripts/probar.js`.

## Pruebas: siempre antes de dar algo por terminado

```bash
node .claude/skills/web-contraataque/scripts/probar.js
```

- Levanta su propio servidor para `web/`. Necesita Playwright con Chromium.
- Usa `scripts/datos-prueba.js` (copia fija de los datos de ejemplo) y la fecha fija del 10/12/2026 a las 15 h de Córdoba. Al final revisa los datos reales (`web/js/datos.js`) con la fecha de hoy.
- Cubre las dos páginas: consola limpia, bandas sin violeta, barra (escudo y nombre de 320 a 1440 px, en la portada y al bajar), menú, próximos partidos de las dos ramas, rama y ancla, fixture y calendario, agendar, buscador y pestañas de categorías (también otra temporada), posiciones, formulario (prueba, WhatsApp, números escritos de distintas formas y email), familias, barra de abajo, galería y visor, modo claro, sin `figuras.js`, figuras sin relleno en los huecos, escudo faltante, letra mínima de 13 px sin mayúsculas chicas, botones de 44 px, interlineado y palabras sin partir, el cierre gigante entero, anchos de 320 a 1920 px sin desbordes, una sola entrada y nada con movimiento reducido, datos con errores, sin datos, `datos.js` roto, fotos reales, más de 5 novedades, teclado y foco visible, letras lentas, que cada letra se pida una vez y `file://`.
- Con `--capturas /ruta` guarda capturas de página completa de los datos reales (las dos páginas, a 320, 390 y 1440). Mirar siempre las capturas además de las pruebas, también en modo claro: un desborde o un color mal puesto no siempre rompe una prueba.
- Si un cambio de diseño es intencional y una prueba queda vieja, se corrige la prueba en el mismo cambio, explicando por qué.

## Publicar

La web está publicada en **https://more2000.github.io/landing_unvm/** (el equipo lo pidió). La publica `.github/workflows/publicar-web.yml` en cada push que toque `web/`: sube la carpeta tal cual a GitHub Pages, sin compilación. Si GitHub Pages no está activado (Settings → Pages → Source: GitHub Actions), la ejecución queda salteada en vez de fallar.

- Todo lo que llega dentro de `web/` se publica: correr las pruebas **antes** de subir.
- Las rutas de la web son relativas (vive en `/landing_unvm/`). Solo `og:url` y `og:image` van con la dirección completa, en los dos HTML: si cambia la dirección, cambiarlas.
- Cambiar de servicio o de dirección, o publicar otra cosa, sigue siendo una acción hacia afuera: **preguntar antes**.

## Pendiente del equipo

Ya están: el nombre, el escudo, el WhatsApp del formulario, Instagram y Facebook, y las categorías inferiores (sin planteles todavía). Faltan los datos reales (plantel y fixture son inventados a pedido del equipo: una fecha por domingo contra localidades de Córdoba), los horarios reales de cada categoría y la confirmación de las respuestas de las familias (cuota, FECOBAL, apto médico EMMAC, viajes), fotos con permiso y la confirmación de que se puede usar el escudo de la UNVM. Créditos de los íconos de las figuras: el equipo pidió no ponerlos, porque la web es un ejemplo y no se va a subir como la oficial; no agregarlos ni volver a preguntar. El nombre se cambia en `equipo` de `datos.js`; el `<title>`, las etiquetas `og:` de `index.html` y `plantel.html` y `compartir.jpg` se cambian a mano.
