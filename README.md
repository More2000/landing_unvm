# Handball UNVM · web del equipo

Primer paso de la web del equipo de handball de la Universidad Nacional de Villa María: **tres propuestas de diseño completas, para mirar en el teléfono**, con las mismas secciones resueltas de tres maneras distintas.

> Todos los nombres, resultados, fechas y fotos son **de ejemplo**. Las "fotos" son ilustraciones que ocupan el lugar de las reales.

![Las tres propuestas en el teléfono](propuestas/capturas/tablero-inicio.jpg)

## Cómo verla

1. Descargá [`propuestas/index.html`](propuestas/index.html) (en GitHub: botón *Download raw file*) y abrilo con doble clic. Es un solo archivo, no necesita internet ni instalar nada, y también se puede mandar por WhatsApp o abrir desde el celular.
2. **Ver en los tres**: la barra de arriba lleva los tres teléfonos a la misma sección (Novedades, Calendario, Equipo, Galería, Sumate) para compararlos lado a lado.
3. **Ver a pantalla completa**: abre una propuesta como si fuera la web real. En el celular se ve como la vas a usar. En la computadora muestra la versión de escritorio. Para compartir una propuesta en particular, agregá `#ver-a`, `#ver-b` o `#ver-c` al final del enlace.
4. **Compará y armá tu combinación**: al final, una tabla deja elegir qué te gusta de cada propuesta (se puede mezclar). Después copiás el resumen o lo mandás al grupo por WhatsApp para votar.

Todo funciona: los filtros Femenino/Masculino, el calendario, la galería (tocá un álbum), los formularios (simulados: todavía no envían datos) y el botón para agendar un partido en el calendario del teléfono. Cada propuesta tiene su propia entrada animada: se ve al abrir la página, al deslizar hasta cada teléfono y al pasar a pantalla completa (si el teléfono tiene activado "reducir movimiento", no se anima).

## Las tres propuestas

Las tres usan los colores del equipo: rojo, blanco y azul. Lo que cambia es cuál manda: en A, el azul noche; en B, el papel con tinta azul; en C, el azul con blanco. Los tonos son aproximados: con una foto de la camiseta o del escudo se ajustan enseguida, porque cada propuesta los define como variables al principio de su CSS.

| | **A · Contraataque** | **B · Gaceta** | **C · Pique** |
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
| Probar en teléfonos | **playwright** (Microsoft) | Abre la web en tamaños de teléfono reales y saca capturas. |
| Que no vuelva el diseño genérico | skill del proyecto **estetica-frontend** | La guía de estética del blog (tipografía, color, movimiento, fondos) con las decisiones de estas propuestas. Está en [`.claude/skills/`](.claude/skills/estetica-frontend/SKILL.md) y Claude Code la usa sola al trabajar en este repositorio. |
| Armar la web final con método | **Superpowers** (Jesse Vincent) | Lluvia de ideas antes de construir, plan por etapas, pruebas primero para el calendario y el formulario, y verificación antes de dar algo por terminado. Se instala desde el directorio de plugins de Claude. |
| Que no se pierda el estilo elegido | skill **skill-creator** | Cuando elijan, se arma una skill propia con los colores, tipografías y reglas del equipo. |

## Qué hace falta para la versión final

- Escudo o logo del equipo, y una foto de la camiseta para ajustar los tonos exactos de rojo y azul (y saber si hay que respetar la identidad visual de la UNVM).
- Fotos reales, ordenadas por partido, con permiso de quienes aparecen.
- Plantel de cada rama: nombre, número y posición. La carrera, solo si quieren mostrarla.
- Fixture del año (sirve un Excel, PDF o captura).
- A dónde tienen que llegar las inscripciones del formulario (mail, planilla de Google, WhatsApp).
- Quién va a cargar las novedades y cada cuánto.
- Horarios y lugar de entrenamiento reales, y la respuesta a "¿Tiene algún costo?" en las preguntas frecuentes.

## Para editar

El código está en [`propuestas/src/`](propuestas/src/): un HTML, CSS y JS por propuesta (`design-a`, `design-b`, `design-c`), lo común en `common.js` (datos de ejemplo, calendario, ilustraciones) y la página que las muestra en `shell.*` y `showcase.js`. Después de cambiar algo, volvé a armar el archivo único (solo hace falta Python 3):

```bash
python3 propuestas/build.py
```

Las tipografías se incluyen dentro del archivo y tienen licencia SIL Open Font License (ver `propuestas/src/fonts/`). Las de B y C son de fundiciones argentinas: Grenze Gotisch y Archivo, de Omnibus-Type, y Alegreya, de Huerta Tipográfica.
