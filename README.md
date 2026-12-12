# Universitario VM Handball · web del equipo

La web de **Universitario VM Handball**, el equipo de handball de la Universidad Nacional de Villa María. El equipo comparó tres propuestas de diseño y eligió **A · Contraataque**; después sumó un diseño propio (la v4: bandas azul, roja y blanca, letra condensada en itálica, botones de vidrio y la cancha dibujada en la portada). La web de [`web/`](web/) mezcla los dos: el sistema de diseño de la v4 con lo que ya funcionaba de Contraataque. Tiene el escudo y el nombre del equipo, y datos de ejemplo hasta que se carguen los reales.

**Publicada en: https://more2000.github.io/landing_unvm/**

> Mientras la web esté en modo ejemplo, el plantel, los resultados y las noticias son **inventados**, y las "fotos" son ilustraciones que ocupan el lugar de las reales. El fixture también es inventado: una fecha cada domingo, desde septiembre de 2026 hasta marzo de 2027, contra localidades de Córdoba (las dos ramas juegan el mismo día).

![La web en el teléfono: portada, próximos partidos, fixture, categorías, plantel y formulario](capturas/web-telefono.jpg)

## La web

Tiene dos páginas: el **inicio** y el **plantel**. La acción principal es una sola, **Quiero ir a una práctica**, que lleva al formulario. Arriba están Instagram, Facebook y el botón del **modo claro** (la web es oscura salvo que alguien elija la clara, y cada navegador se acuerda). Las secciones del inicio:

- **Portada**: *Somos la UNVM en la cancha*, con la cancha dibujada y una jugadora que tira al arco.
- **Próximos partidos**, en una banda roja: el de femenino y el de masculino, uno al lado del otro, con cuenta regresiva y un botón para agendarlo en el calendario del celular.
- **Fixture** (a): los próximos 4 partidos y actividades, y el calendario del mes: tocando un día se ve lo de ese día, con el resultado (G, P o E) de lo que ya se jugó. Un selector filtra por rama (Todo, Femenino, Masculino).
- **Categorías**: escribís el año de nacimiento y la web te dice en qué categoría entrenás: Mini (8 a 10 años), Infantiles (11 a 12), Menores (13 a 14), Cadetes (15 a 16), Juveniles (17 a 18) o Primera. Cada una tiene su pestaña con los años de nacimiento, el horario y qué hacen.
- **Tu primera práctica, paso a paso**: qué traer y qué pasa desde que escribís hasta que te quedás.
- **¿Ya jugás y buscás club?**: tocás tu posición en la cancha y se suma a tu mensaje.
- **Novedades** (e): la última nota destacada y las anteriores en lista.
- **Galería** (c): un álbum por partido, con visor de fotos (se pasa con el dedo o con las flechas).
- **Lo que nos preguntan las familias**: si hay que saber jugar, desde qué edad, cuánto sale, qué piden para jugar partidos oficiales.
- **Sumate a una práctica** (b): un formulario corto que muestra cómo va a llegar el mensaje y abre WhatsApp con el mensaje listo para el número del equipo.
- **Plantel** (d y f), en su propia página: jugadoras y jugadores de primera de cada rama, con número y posición, el cuerpo técnico y las categorías inferiores. Sus planteles se suman cuando estén.

Lo que el club todavía no confirmó (los horarios de las categorías y las respuestas de las familias) aparece **marcado como muestra** en la misma página.

![La web en la computadora](capturas/web-escritorio.jpg)

### Verla

Descargá el repositorio (botón verde *Code* → *Download ZIP*), descomprimilo y abrí `web/index.html` con doble clic. Funciona sin internet.

### Actualizarla

Todo el contenido (fixture, plantel, categorías, novedades, fotos, horarios y contacto) está en un solo archivo, [`web/js/datos.js`](web/js/datos.js), y el diseño se acomoda solo. La guía paso a paso, con ejemplos para copiar, está en [`web/LEEME.md`](web/LEEME.md). Si algo queda mal escrito, la página muestra el resto igual y avisa qué renglón revisar.

### Publicarla

Se publica sola con GitHub Pages: cada cambio que llega a `web/` en la rama principal queda en línea en uno o dos minutos ([`.github/workflows/publicar-web.yml`](.github/workflows/publicar-web.yml)). Cómo seguir cada publicación, qué hacer si una falla y cómo sumar una dirección propia está en [`web/LEEME.md`](web/LEEME.md#publicarla). Mientras la web tenga `ejemplo: true`, arriba se ve el aviso de versión de prueba.

## Qué falta para la versión final

Ya están el nombre (**Universitario VM Handball**, como en Instagram), el escudo, el WhatsApp del formulario y la publicación. Falta:

- Plantel de cada rama: nombre, apellido, número y posición (por ahora son nombres inventados). Y, cuando estén, los planteles de las categorías inferiores.
- Fixture real (sirve un Excel, PDF o captura), y los días, horarios y lugar de entrenamiento reales, también los de cada categoría.
- Confirmar las respuestas de las preguntas de las familias (cuota, federación, apto médico, viajes).
- Fotos reales, ordenadas por partido, con permiso de quienes aparecen.
- Confirmar que se puede usar el escudo de la UNVM en la web (es de la universidad).
- Quién va a cargar las novedades y cada cuánto.

## El escudo

El escudo que mandó el equipo, sin el fondo blanco, está en [`recursos/`](recursos/):

- [`escudo-unvm-sin-fondo.png`](recursos/escudo-unvm-sin-fondo.png): fondo transparente, para usar sobre fondos claros (documentos, flyers, la camiseta blanca).
- [`escudo-unvm-placa-blanca.png`](recursos/escudo-unvm-placa-blanca.png): con una placa blanca con forma de escudo alrededor, para fondos oscuros. Es la que usa la web: sin la placa, el azul del escudo no se ve sobre el azul de fondo.

La web usa los colores del club: azul `#1A237E` y rojo `#D32F2F`.

## Cómo se eligió: las tres propuestas

Antes de armar la web se hicieron **tres propuestas de diseño completas, para mirar en el teléfono**, con las mismas secciones resueltas de tres maneras distintas. Quedan como registro en [`propuestas/`](propuestas/).

![Las tres propuestas en el teléfono](propuestas/capturas/tablero-inicio.jpg)

### Cómo verlas

1. Descargá [`propuestas/index.html`](propuestas/index.html) (en GitHub: botón *Download raw file*) y abrilo con doble clic. Es un solo archivo, no necesita internet ni instalar nada, y también se puede mandar por WhatsApp o abrir desde el celular.
2. **Ver en los tres**: la barra de arriba lleva los tres teléfonos a la misma sección (Novedades, Calendario, Equipo, Galería, Sumate) para compararlos lado a lado.
3. **Ver a pantalla completa**: abre una propuesta como si fuera la web real. En el celular se ve como la vas a usar. En la computadora muestra la versión de escritorio. Para compartir una propuesta en particular, agregá `#ver-a`, `#ver-b` o `#ver-c` al final del enlace.
4. **Compará y armá tu combinación**: al final, una tabla deja elegir qué te gusta de cada propuesta (se puede mezclar). Después copiás el resumen o lo mandás al grupo por WhatsApp para votar.

Todo funciona: los filtros Femenino/Masculino, el calendario, la galería (tocá un álbum), los formularios (simulados: todavía no envían datos) y el botón para agendar un partido en el calendario del teléfono. Cada propuesta tiene su propia entrada animada: se ve al abrir la página, al deslizar hasta cada teléfono y al pasar a pantalla completa (si el teléfono tiene activado "reducir movimiento", no se anima).

### Las tres

Las tres usan los colores del equipo: rojo, blanco y azul. Lo que cambia es cuál manda: en A, el azul noche; en B, el papel con tinta azul; en C, el azul con blanco. Las propuestas usan tonos aproximados (son de antes del escudo); la web final ya usa el rojo del escudo.

| | **A · Contraataque** (la elegida) | **B · Gaceta** | **C · Pique** |
|---|---|---|---|
| Estilo | Oscuro y deportivo: azul noche con rojo, títulos altos y condensados | Editorial e institucional: papel, tinta azul y rojo, cabecera gótica de diario | Luminoso y cercano: azul y blanco con acentos rojos, letra ancha, aire de app |
| **a.** Calendario | Fixture: grilla chica del mes + tarjeta de cada partido | Grilla mensual clásica con selector de mes y año | Tira de días: deslizás y ves qué hay cada día |
| **b.** Formulario para sumarse | Una sola pantalla, con opciones para tocar | Pasos + preguntas frecuentes antes del formulario | Tres pasos cortos, ideal en el celular |
| **c.** Galería | Carrusel de álbumes, uno por partido | Álbumes en grilla, estilo revista | Muro de fotos con filtro por partido |
| **d.** El equipo | Tarjetas con número de camiseta grande | Lista por posición, con la carrera | Avatares con iniciales (arqueras y arqueros en rojo, como en la cancha) |
| **e.** Novedades | Nota destacada + lista | Portada de diario | Tarjetas deslizables con etiqueta de color |
| **f.** Femenino / Masculino | Interruptor general arriba de todo | Pestañas en El equipo; el calendario marca F y M | Filtros en cada sección |
| Tipografías | Big Shoulders Display + Barlow | Grenze Gotisch + Alegreya + Alegreya Sans (hechas en Argentina) | Archivo, ancha y angosta (hecha en Argentina) |
| Fondo | Azul noche con luces de estadio y líneas de velocidad | Papel de diario con grano | Pizarra táctica de puntos y líneas de cancha |
| Al abrir | La figura entra en contraataque y el título sube línea por línea | La edición sale de imprenta: filetes que se trazan y la cabecera que se entinta | La tarjeta salta, el título entra por líneas y la pelota pica |

![Calendario en las tres propuestas](propuestas/capturas/tablero-calendario.jpg)

![El equipo, separado por rama](propuestas/capturas/tablero-equipo.jpg)

## Skills y plugins que sirven para cada idea

La idea del tutorial ([Improving frontend design through Skills](https://claude.com/blog/improving-frontend-design-through-skills)) es darle a Claude **ejemplos concretos** y **skills** con instrucciones de diseño, para que no salga una página genérica. Estas propuestas son esos ejemplos. Las skills que más ayudan:

| Para qué | Skill o plugin | Cómo ayuda |
|---|---|---|
| El estilo general (todas las secciones) | **frontend-design** (Anthropic) | La skill del tutorial: tipografías con carácter, una dirección visual clara, animaciones, nada de diseño genérico. |
| Elegir la dirección y dejarla escrita | **Website Design** (UXKIN) | Landing pages a partir de sitios reales, un sistema de diseño (DESIGN.md) y revisión en teléfono y computadora. |
| **a.** Calendario | **UI/UX Behaves** → `ui-ux-date` · skill **xlsx** | Buenas prácticas para fechas y calendarios. Con xlsx se carga el fixture desde un Excel. |
| **b.** Formulario para sumarse | **UI/UX Behaves** → `ui-ux-form` | Formularios cortos, validación y mensajes claros en el celular. |
| **c.** Galería por partido | **frontend-design** | Grillas, carruseles y visor de fotos. Las fotos se organizan en un álbum por partido. |
| **d.** El equipo | skills **xlsx** / **pdf** / **docx** | Cargar el plantel desde la planilla, PDF o Word que ya tengan. |
| **e.** Novedades institucionales | skills **docx** / **pdf** | Pasar comunicados y notas de la universidad a la web. |
| **f.** Femenino / Masculino | **UI/UX Behaves** → `ui-ux-tabs` | Pestañas y filtros accesibles para separar las ramas. |
| Revisar antes de publicar | **Design** (Anthropic) | Revisión de accesibilidad, crítica de diseño y textos de la interfaz. |
| Probar en teléfonos | **playwright** (Microsoft) | Abre la web en tamaños de teléfono reales y saca capturas. Las pruebas automáticas de la web lo usan. |
| Que no vuelva el diseño genérico | skill del proyecto **estetica-frontend** | La guía de estética del blog (tipografía, color, movimiento, fondos) con las decisiones de estas propuestas. Está en [`.claude/skills/`](.claude/skills/estetica-frontend/SKILL.md) y Claude Code la usa sola al trabajar en este repositorio. |
| Armar la web final con método | **Superpowers** (Jesse Vincent) | Lluvia de ideas antes de construir, plan por etapas, pruebas primero para el calendario y el formulario, y verificación antes de dar algo por terminado. Se instala desde el directorio de plugins de Claude. |
| Que no se pierda el estilo elegido | skill del proyecto **web-contraataque** | Ya está armada: colores, tipografías, componentes, cómo cargar los datos y las pruebas automáticas de la web. Está en [`.claude/skills/`](.claude/skills/web-contraataque/SKILL.md) y Claude Code la usa sola al trabajar en la web. |

## Para editar

**La web** ([`web/`](web/)) no necesita compilación: es HTML, CSS y JavaScript comunes. Para cambiar el contenido alcanza con `web/js/datos.js`. Después de tocar el diseño o el funcionamiento, corré las pruebas automáticas (necesitan Node y Playwright con Chromium):

```bash
node .claude/skills/web-contraataque/scripts/probar.js
```

**Las propuestas**: el código está en [`propuestas/src/`](propuestas/src/): un HTML, CSS y JS por propuesta (`design-a`, `design-b`, `design-c`), lo común en `common.js` (datos de ejemplo, calendario, ilustraciones) y la página que las muestra en `shell.*` y `showcase.js`. Después de cambiar algo, volvé a armar el archivo único (solo hace falta Python 3):

```bash
python3 propuestas/build.py
```

Las tipografías se incluyen dentro del archivo y tienen licencia SIL Open Font License (ver `propuestas/src/fonts/`; las de la web, en `web/fuentes/`). Las de B y C son de fundiciones argentinas: Grenze Gotisch y Archivo, de Omnibus-Type, y Alegreya, de Huerta Tipográfica.
