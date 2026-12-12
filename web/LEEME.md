# La web del equipo · cómo usarla y actualizarla

Esta carpeta es la web completa de **Universitario VM Handball**: el estilo **Contraataque** que eligió el equipo, mezclado con el sistema de diseño de la versión 4 (bandas a todo el ancho en azul, rojo y blanco, la cancha dibujada en la portada y botones de vidrio). Tiene dos páginas: el **inicio** (los próximos partidos de las dos ramas, el fixture, las categorías por año de nacimiento, la primera práctica, las posiciones, las novedades, la galería, las preguntas de las familias y el formulario para ir a una práctica) y el **plantel** (primera y categorías inferiores). Se publica sola, tal cual, en **https://more2000.github.io/landing_unvm/**: no hace falta instalar ni "compilar" nada.

> Mientras `ejemplo: true` esté en `js/datos.js`, todo lo que se ve (nombres, rivales, resultados, noticias) es **inventado** y en la portada aparece el aviso "Versión de prueba". Lo que todavía no confirmó el club (los horarios de las categorías y las respuestas de las preguntas) aparece **marcado como muestra** en la misma página.

## Qué hay en la carpeta

| Archivo | Para qué | ¿Se toca? |
|---|---|---|
| `js/datos.js` | **Todo el contenido**: fixture, plantel, categorías, novedades, fotos, horarios y contacto | **Sí, es el único** |
| `fotos/` | Las fotos de los álbumes, de las novedades y del plantel | Sí, se agregan fotos |
| `index.html` | La página de inicio | No hace falta |
| `plantel.html` | La página del plantel: primera y categorías inferiores | No hace falta |
| `css/sitio.css` | El diseño: colores del club, del modo oscuro y del claro, letras, tamaños | Solo para cambiar el diseño |
| `js/base.js`, `js/sitio.js` | El funcionamiento (calendario, filtros, buscador de categorías, galería, formulario, modo claro) y los íconos | No |
| `js/figuras.js` | Los dibujos de los jugadores, hechos a partir de los íconos que eligió el equipo | No |
| `fuentes/` | Las tipografías (Barlow Condensed y Barlow), con licencia libre (SIL OFL) | No |
| `img/escudo.png` | El escudo, con su placa blanca (arriba y en el pie) | Solo si cambia el escudo |
| `favicon.png`, `icono-180.png` | El ícono de la pestaña y el del celular (el escudo) | Solo si cambia el escudo |
| `compartir.jpg` | La imagen que aparece al mandar el enlace por WhatsApp o redes: escudo y nombre | Si cambia el nombre o el escudo |

## Verla en la computadora

Abrí `index.html` con doble clic. Funciona sin internet, y el plantel se abre desde el menú. Cada vez que cambies `js/datos.js`, guardá y recargá la página (F5).

En el celular se ve en **https://more2000.github.io/landing_unvm/** (ver [Publicarla](#publicarla)).

## Actualizar el contenido: `js/datos.js`

Abrilo con un editor de texto: el Bloc de notas sirve, pero conviene uno que pinte el código, como [Visual Studio Code](https://code.visualstudio.com/) (gratis). **No uses Word**, porque cambia las comillas y rompe el archivo.

Reglas para no romper nada:

- Los textos van entre comillas simples: `'Gimnasio del Campus'`. Si un texto lleva apóstrofo, escribilo con barra: `'Newell\'s'`.
- Cada elemento de una lista va entre llaves `{ … }` y termina con coma.
- Las fechas van como año-mes-día: `'2027-03-13'`. Las horas, como `'17:00'` (también se entiende `'17'` o `'17.30'`).
- Lo opcional se puede dejar vacío (`''`) o borrar.
- El orden de las listas no importa (la web ordena sola por fecha), salvo en el plantel, que se muestra en el orden en que lo escribas.

### Un partido

```js
{ dia: '2027-04-04', hora: '17:00', rama: 'femenino', rival: 'Alta Gracia', local: true, lugar: 'Gimnasio del Campus', torneo: 'Liga Provincial', fecha: 1, resultado: '' },
```

- `rama`: `'femenino'` o `'masculino'`.
- `local`: `true` si jugamos en casa, `false` si somos visitantes. Cambia el orden del título: el local va primero (*Universitario VM vs Alta Gracia*, o *Alta Gracia vs Universitario VM*).
- `lugar`: dónde se juega. De visitante, la ciudad o el gimnasio del rival.
- `torneo`: también aparece en la banda roja de los próximos partidos (*Temporada 2027 · Liga Provincial*).
- `fecha`: el número de fecha del torneo (opcional).
- `resultado`: vacío hasta que se juegue. Después, **primero nuestros goles**: `'27-22'`. La web marca sola G (ganado), P (perdido) o E (empate).
- Sin hora, dice "Hora a confirmar". El partido más cercano **de cada rama** aparece en la banda roja de "Próximos partidos", uno al lado del otro, con la cuenta regresiva y un botón para agendarlo en el calendario del celular.
- En el Fixture, la lista muestra solo los **próximos 4** partidos y actividades. Los demás se ven en el calendario: tocando un día aparece lo de ese día, también los resultados de los partidos que ya se jugaron. Cargá igual todos los partidos de la temporada: la web elige sola cuáles mostrar.

### Otra actividad (prueba abierta, jornada, reunión)

```js
{ dia: '2027-03-31', hora: '19:00', titulo: 'Prueba abierta', tipo: 'Convocatoria', lugar: 'Gimnasio del Campus' },
```

Va en la lista `eventos` y se ve en el calendario en azul, para las dos ramas.

### Una novedad

```js
{ dia: '2027-04-05', categoria: 'Partidos', titulo: 'Ganamos en casa contra Alta Gracia',
  bajada: 'Una o dos oraciones que cuenten la nota.', foto: 'fotos/2027-04-04-fem-alta-gracia/01.jpg', enlace: 'https://www.instagram.com/p/…' },
```

- La más nueva sale destacada, con foto grande (si no hay foto, va una ilustración). Debajo se ven las cuatro siguientes; si hay más, aparece un botón "Ver todas las novedades".
- `enlace` (opcional): a dónde lleva al tocarla, por ejemplo el posteo de Instagram.

### Un álbum de fotos

```js
{ titulo: 'Femenino vs Alta Gracia', dia: '2027-04-04', rama: 'femenino', detalle: 'Local · Fecha 1',
  fotos: ['fotos/2027-04-04-fem-alta-gracia/01.jpg', 'fotos/2027-04-04-fem-alta-gracia/02.jpg', 'fotos/2027-04-04-fem-alta-gracia/03.jpg'] },
```

- `rama`: `'femenino'`, `'masculino'` o `'ambas'`.
- La primera foto es la portada. Con `ejemplo: false`, los álbumes sin fotos no se muestran.

### El plantel y el cuerpo técnico

Se ven en su propia página, **Plantel** (`plantel.html`), separados por rama.

```js
{ numero: 7, nombre: 'Lucía', apellido: 'Fernández', posicion: 'CE', carrera: 'Sistemas' },
```

Posiciones: `AR` arquera/o · `CE` central · `LI` lateral izquierda/o · `LD` lateral derecha/o · `EI` extremo izquierda/o · `ED` extremo derecha/o · `PI` pivote. La web escribe "Arquera" o "Arquero" según la rama. La carrera es opcional (hoy no se muestra en la página).

### La temporada

```js
temporada: '',
```

Con el año de la temporada se calcula en qué categoría entra cada año de nacimiento. Vacío, es el año en curso. Para mostrar antes de tiempo la temporada que viene, poné el año: `temporada: '2027'`.

### Las categorías inferiores

```js
categorias: [
  { nombre: 'Mini', edades: '8 a 10 años', horario: 'martes y jueves · 17 a 18 h',
    descripcion: 'Juegos con pelota, coordinación y las primeras reglas. Acá todo es juego.' },
  { nombre: 'Infantiles', edades: '11 a 12 años', horario: '…', descripcion: '…' },
  { nombre: 'Menores', edades: '13 a 14 años', horario: '…', descripcion: '…' },
  { nombre: 'Cadetes', edades: '15 a 16 años', horario: '…', descripcion: '…' },
  { nombre: 'Juveniles', edades: '17 a 18 años', horario: '…', descripcion: '…' },
],
```

- En el inicio, la sección **Categorías** tiene un buscador: la persona escribe el año de nacimiento y la web le dice en qué categoría entrena (y lo deja puesto en el formulario). Cada categoría tiene su pestaña, con los años de nacimiento, el horario, qué hacen y su plantel. La última pestaña es Primera, con los horarios de `entrenamientos`.
- `edades`: escrito como `'8 a 10 años'`, la web calcula los años de nacimiento con la temporada (en 2026: *Nacid@s en 2016, 2017 y 2018*). Escrito de otra forma (`'Desde los 6'`), lo muestra tal cual.
- `horario` y `descripcion` son opcionales. Sin horario, la pestaña dice *Te pasamos el día y la hora por WhatsApp*. **Los horarios que hay ahora son de muestra**: mientras `ejemplo: true`, debajo de las pestañas dice *Los horarios son de muestra hasta que el club los confirme*.
- En la página del plantel se ven como tarjetas, en el orden de la lista. La edad más chica también sale de acá (*desde los 8 años hasta Primera*, en la portada y en el formulario).
- Mientras una categoría no tenga plantel, su tarjeta dice "Plantel: pronto". Cuando lo tenga, se carga igual que el de primera, dentro de la categoría:

```js
{ nombre: 'Cadetes', edades: '15 a 16 años', horario: '…', descripcion: '…',
  femenino: [
    { numero: 4, nombre: 'Julieta', apellido: 'Paz', posicion: 'CE' },
  ],
  masculino: [
    { numero: 9, nombre: 'Tomás', apellido: 'Vera', posicion: 'PI' },
  ] },
```

La tarjeta pasa a decir cuántas jugadoras y jugadores hay y lleva a la lista, que aparece debajo de las tarjetas y respeta el filtro de rama. La pestaña del inicio también lleva a esa lista.

### Las preguntas de las familias

```js
preguntas: [
  { pregunta: '¿Hay que saber jugar?', respuesta: 'No. Se puede arrancar sin haber tocado nunca una pelota de handball…' },
],
```

Se ven en el inicio, en **Lo que nos preguntan las familias**, en el orden de la lista; la primera sale abierta. Sin preguntas, la sección no aparece. **Las respuestas que hay ahora son de muestra** (incluidas las de la cuota, FECOBAL y el apto médico): revisalas con el club. Mientras `ejemplo: true`, la sección dice *Respuestas de muestra hasta que el club las confirme*.

### Nombre, escudo, contacto y horarios

Están al principio del archivo:

- `equipo.nombre`: el nombre completo, **Universitario VM Handball**. Va en el logo de arriba (la primera palabra grande y el resto abajo), en el pie y en el mensaje del formulario. La primera palabra, en mayúsculas, es también el **UNIVERSITARIO** gigante del cierre.
- `equipo.corto`: el que se usa en los partidos (*Universitario VM vs Alta Gracia*).
- `equipo.sigla`: la de la universidad (*Somos la UNVM en la cancha*, *¿Estudiás en la UNVM?*).
- `equipo.logo`: el escudo, `img/escudo.png`. Lleva una placa blanca alrededor porque el azul del escudo no se ve sobre el azul de la web. Si se deja vacío, arriba aparece una pelota.
- `contacto`: Instagram, Facebook, WhatsApp y email. Instagram y Facebook aparecen en la barra de arriba, en "Dónde entrenamos" y en el pie; WhatsApp y email, en "Dónde entrenamos" y en el pie (y el formulario los usa para mandar el mensaje). `entrenamientos`: lugar, días y horarios de cada rama de primera. Lo que quede vacío no se muestra.

El nombre de la pestaña del navegador y el de la vista previa al compartir están arriba de todo en `index.html` y en `plantel.html`, porque esos no salen de `datos.js`: si cambia el nombre, cambialo también en los dos.

### Si algo no aparece

La web muestra todo lo demás igual y avisa qué renglón revisar. Para ver el aviso, abrí la consola del navegador: en Chrome, <kbd>F12</kbd> (Windows) o <kbd>Cmd</kbd>+<kbd>Opción</kbd>+<kbd>J</kbd> (Mac), pestaña **Consola**. Vas a ver algo así:

```
Revisá datos.js:
datos.js › partidos, renglón 12: la fecha "2027-13-03" tiene que ser 'AAAA-MM-DD'…
```

Si la página aparece sin partidos, sin plantel y sin novedades, el archivo no se pudo leer: en la consola hay un error en rojo que dice en qué renglón. Casi siempre falta una coma o una comilla en el último cambio.

## Las fotos

- Guardalas en `fotos/`, una carpeta por álbum: `fotos/2027-04-04-fem-alta-gracia/01.jpg`.
- Nombres sin espacios, sin tildes ni eñes y en minúscula.
- JPG de unos **1600 px** del lado más largo y menos de 400 KB cada una. Las del celular pesan mucho más: achicalas antes de subirlas (por ejemplo con [Squoosh](https://squoosh.app/), que funciona en el navegador).
- Encuadre: las portadas de álbum se recortan verticales (4:5), la foto destacada de cada novedad apenas apaisada y la del plantel bien apaisada (16:9). Que lo importante quede al centro.
- Solo fotos con permiso de quienes aparecen.

## El formulario "Quiero ir a una práctica"

Es la acción principal de la web: el botón de la portada, el de la barra de abajo en el celular y los de cada categoría llevan acá. La persona pone el nombre, el año de nacimiento, la rama y si ya juega (y en qué posición; también se puede elegir tocando la cancha de "¿Ya jugás?"). Mientras completa, abajo se ve **cómo llega el mensaje**:

```
¡Hola! Quiero ir a una práctica de Universitario VM Handball.
Nombre: Sofía
Año de nacimiento: 2013 (Menores)
Rama: Femenino
Nunca jugó, arranca de cero
¿Qué día puedo ir?
```

No guarda datos en ningún lado. Al enviarlo:

1. Si `contacto.whatsapp` tiene un número, se abre WhatsApp con ese mensaje para ese número y la persona solo tiene que mandarlo.
2. Si no hay WhatsApp pero hay `email`, se abre el correo con el mensaje listo.
3. Si no hay ninguno de los dos, es de prueba: muestra el mensaje pero no manda nada.

Si falta el nombre o la rama, el campo se sacude y un aviso dice qué falta.

El número va así: `'+54 9 353 481-7360'`, con el 54 de Argentina, el 9 de los celulares, el código de área sin el 0 y el número sin el 15. Si falta el 54 o el 9, la web los agrega sola; si quedó el 15, avisa en la consola.

## Antes de anunciarla

La web ya está publicada, con el aviso "Versión de prueba" en la portada. Antes de compartirla como la web oficial del equipo:

- [ ] Plantel, cuerpo técnico, categorías, fixture, horarios y novedades reales.
- [ ] Horarios de cada categoría y respuestas de las preguntas, confirmados por el club.
- [ ] Probar el formulario desde un celular: tiene que abrir WhatsApp con el mensaje listo para el número de `contacto`.
- [ ] Fotos con permiso, achicadas.
- [ ] `ejemplo: false` en `js/datos.js` (saca el aviso de prueba).
- [ ] Mirarla en un celular y en una computadora.

## Publicarla

La web se publica sola con **GitHub Pages** en **https://more2000.github.io/landing_unvm/**. Cada vez que llega a la rama principal del repositorio un cambio dentro de `web/`, GitHub la vuelve a publicar en uno o dos minutos. De eso se encarga el archivo `.github/workflows/publicar-web.yml`.

- GitHub Pages se activa una sola vez, en el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- Cada publicación se ve en la pestaña **Actions**, como "Publicar la web". En verde: publicada. En rojo: falló, y con **Re-run jobs** se vuelve a intentar. En gris: salteada, porque GitHub Pages no está activado.
- Para publicar sin cambiar nada (por ejemplo, justo después de activarlo): **Actions → Publicar la web → Run workflow**.
- Si después de publicar seguís viendo la versión anterior, esperá unos minutos y recargá: GitHub guarda las páginas hasta 10 minutos.

Otras opciones, si algún día hacen falta:

- **Una dirección propia** (por ejemplo `universitariovmhandball.com.ar`, se registra en NIC Argentina) se suma en **Settings → Pages → Custom domain**. Si cambia la dirección, cambiá también `og:url` y `og:image` arriba de todo en `index.html` y en `plantel.html`, para que la vista previa al compartir siga funcionando. También se puede consultar a la universidad si la publica bajo su dominio.
- **Netlify Drop** ([app.netlify.com/drop](https://app.netlify.com/drop)): arrastrás la carpeta `web` y te da una dirección en segundos. Para actualizar, la volvés a arrastrar.

## Modo claro y modo oscuro

La web es oscura (azul noche) salvo que la persona toque el sol, arriba a la derecha: ahí pasa a clara, con fondo blanco. Con la luna vuelve a oscura. Cada navegador se acuerda de lo que eligió, también al pasar a la página del plantel. La portada, la barra, las bandas roja y azul y el pie son iguales en los dos modos; las tapas de los álbumes y el visor de fotos quedan oscuros, para que las fotos luzcan.

## Cambiar colores o letras

Los colores están como variables al principio de `css/sitio.css`:

- Los del club, iguales en los dos modos: `--azul` `#1A237E`, `--azul-2` `#0F1655`, `--azul-3` `#2A38B0`, `--rojo` `#D32F2F` y `--rojo-2` `#B71C1C`. Sobre el rojo y el azul la letra es siempre blanca.
- Los de cada modo: `--bg` (fondo), `--bg-2` (superficie), `--tx` (letra), `--mu` (letra secundaria) y `--line` (líneas). Los del modo claro están en el bloque `html[data-tema="claro"]`: son las mismas variables con otros valores.
- `--rojo-tx` es el rojo para **letras** sobre el fondo: en oscuro es más claro que el del club, así se lee bien.

Las letras son **Barlow Condensed** 800 (títulos; en itálica y mayúsculas en la portada, el menú y los nombres de las categorías) y **Barlow** (texto). Están en `fuentes/`, así que no dependen de internet.

## Para quien programa

- Sin paso de compilación: HTML, CSS y JavaScript comunes. Celular primero; desde 820 px de ancho se arma la versión de computadora.
- Dos páginas, `index.html` y `plantel.html`, con el mismo `js/sitio.js`: cada parte se arma solo si su caja está en la página. La barra, el menú, el cierre y el pie están repetidos en los dos archivos: si se cambia uno, hay que cambiar el otro.
- Los íconos son de Phosphor (duotono), dentro de `js/base.js`. Los dibujos de los jugadores están en `js/figuras.js`: se vectorizaron a partir de los íconos que eligió el equipo, y `HB.arte()` y `HB.jugador()` (en `js/base.js`) los pintan con los colores de cada lugar. Si falta ese archivo, la web anda igual, sin dibujos.
- Pruebas automáticas (necesitan Node y Playwright): `node .claude/skills/web-contraataque/scripts/probar.js` desde la raíz del repositorio. Revisan las dos páginas: el menú, los filtros, el calendario, el buscador de categorías, las posiciones, el formulario, las preguntas, la galería, el modo claro, los enlaces, los anchos de 320 a 1920 px, el tamaño de las letras y que `js/datos.js` no tenga errores.
- La publicación la hace `.github/workflows/publicar-web.yml`: sube la carpeta `web/` tal cual a GitHub Pages. Todas las rutas de la web son relativas, así que funciona dentro de `/landing_unvm/`.
- Las decisiones de diseño y cómo trabajar sobre la web están en [`.claude/skills/web-contraataque/SKILL.md`](../.claude/skills/web-contraataque/SKILL.md).
