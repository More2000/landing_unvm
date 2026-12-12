---
name: estetica-frontend
description: Guía de estética para diseñar o cambiar la web de Universitario VM Handball, el equipo de la UNVM (la web final en web/, estilo Contraataque, y las propuestas de propuestas/). Usala siempre que se cree o se modifique HTML o CSS del sitio, una sección nueva, una landing o un estilo, para no caer en el diseño genérico de IA. Cubre tipografías con carácter, una paleta con un color dominante y acentos, una entrada animada orquestada y fondos con atmósfera, más las decisiones que ya se tomaron en este proyecto.
---

# Estética frontend · Universitario VM Handball

La guía original es del blog de Anthropic ([Improving frontend design through Skills](https://claude.com/blog/improving-frontend-design-through-skills)). Abajo va tal cual, y después cómo se aplica en este proyecto.

## La guía

You tend to converge toward generic, "on distribution" outputs. In frontend design, this creates what users call the "AI slop" aesthetic. Avoid this: make creative, distinctive frontends that surprise and delight. Focus on:

**Typography:** Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics.

**Color & Theme:** Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Draw from IDE themes and cultural aesthetics for inspiration.

**Motion:** Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions.

**Backgrounds:** Create atmosphere and depth rather than defaulting to solid colors. Layer CSS gradients, use geometric patterns, or add contextual effects that match the overall aesthetic.

Avoid generic AI-generated aesthetics:
- Overused font families (Inter, Roboto, Arial, system fonts)
- Clichéd color schemes (particularly purple gradients on white backgrounds)
- Predictable layouts and component patterns
- Cookie-cutter design that lacks context-specific character

Interpret creatively and make unexpected choices that feel genuinely designed for the context. Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations. Avoid this: it is critical that you think outside the box!

## Cómo se aplica acá

**La elegida es A · Contraataque, mezclada con el diseño v4 del equipo.** El equipo eligió esa propuesta entera; después compartió un diseño propio (la v4: bandas azul, roja y blanca, Barlow Condensed en itálica, vidrio líquido) con sus reglas, y la web final de `web/` es la mezcla de las dos. Sus reglas propias (variables, componentes, datos, comportamientos y pruebas) están en la skill `web-contraataque`. B y C quedan como registro en `propuestas/` y no se tocan.

**El contexto manda.** Es el equipo de handball (femenino y masculino) de una universidad pública de Villa María, Córdoba. Los detalles tienen que salir de ese mundo: la cancha (área de 6 m, línea de 9 m punteada, punto de 7 m), la pizarra táctica, el pique de la pelota, las arqueras y los arqueros con otra camiseta, el diario de la facultad, el fixture de la liga universitaria.

**Tipografías ya elegidas.** Cada propuesta tiene su familia y no se mezclan entre propuestas:
- La web final: Barlow Condensed 800, normal e itálica (títulos; la portada, el menú y los nombres de las categorías en itálica mayúscula), + Barlow 400/600/700 para texto. Nada de menos de 13 px ni etiquetas chicas en mayúsculas.
- A · Contraataque, tal como quedó en `propuestas/`: Big Shoulders Display 900 para títulos + Barlow 400/600/700 para texto.
- B · Gaceta: Grenze Gotisch (cabecera y capitulares) + Alegreya (títulos y textos) + Alegreya Sans (interfaz). Las tres son de fundiciones argentinas: Omnibus-Type y Huerta Tipográfica.
- C · Pique: Archivo variable (Omnibus-Type): ancha (`font-stretch: 125%`) y pesada en títulos y números, angosta (`condensed`) en mayúsculas para etiquetas.
- Descartadas por genéricas: Inter, Roboto, Arial, las del sistema, Space Grotesk, y las de la primera versión (Fraunces, Instrument Sans, Bricolage Grotesque). La página que muestra las propuestas sigue con Fraunces + Instrument Sans a propósito, para quedar neutral.
- Siempre con licencia libre (SIL OFL). Los `.woff2` van en `propuestas/src/fonts/` con su LICENSE y se declaran en `FUENTES` de `propuestas/build.py`; las variables llevan el rango de peso y de ancho.

**Color.** Los colores del equipo son rojo, blanco y azul (los pidió el equipo): toda propuesta los usa y lo que cambia es cuál domina. Un color que domina y uno o dos acentos filosos, definidos como variables CSS en la raíz de cada propuesta (`.site-a`, `.site-b`, `.site-c`):
- La web final: azul del club dominante (`--azul` `#1A237E`, `--azul-2` `#0F1655`, `--azul-3` `#2A38B0`), rojo del club para la acción (`--rojo` `#D32F2F`, `--rojo-2` `#B71C1C`) y blanco para leer, en **bandas a todo el ancho** (fondo, roja y azul). Dos rojos: `--rojo` para rellenos con letra blanca y `--rojo-tx`, más claro en oscuro, para letras sobre el fondo. Oscura por defecto (`#0B1030`) y con **modo claro** (blanco, letra `#0E1233`); la portada, las bandas de color y el pie son iguales en los dos. **Nada de violeta, neón ni beige**: el vidrio azul sobre el rojo vira a violeta si es muy transparente. Todo color va como variable con su valor en los dos modos.
- A · Contraataque, tal como quedó en `propuestas/`: azul noche de fondo, rojo de acento (`--ac`, `--ac-tx`) y eventos en azul vivo (`--hot`).
- B: papel claro, tinta azul marino (`--ink`) y rojo de imprenta (`--red`).
- C: azul dominante, blanco de base y rojo de acento: rama femenina, arqueros, la pelota y lo de hoy. Lo elegido o confirmado va en azul, no en rojo, que se lee como error.
- Rojo y azul igual de intensos, pegados, vibran: separalos con un borde o con blanco.
- Contraste: letra blanca sobre rojo solo con rojos oscuros (`#D32F2F` da 4,98:1; el del escudo, `#d60e18`, o más oscuro); letra roja sobre azul oscuro solo con el rojo claro (`#FF5A5F`).
- Los colores del escudo: rojo `#d60e18` y azul `#013766`. Sobre fondos oscuros, el escudo va con su placa blanca.

**Movimiento.** Una sola entrada orquestada por propuesta, solo con CSS y `animation-delay` escalonado (ver los bloques "Entrada" de cada `design-*.css`). Usar `animation-fill-mode: backwards` (o animar `translate` en vez de `transform`) para que la animación no pise los `:hover`. La regla de `prefers-reduced-motion` anula duración y retrasos: no la rompas. En las propuestas, al hacer scroll alcanza con `HB.aparecer` (sobrio). **En la web final no hay aparición al hacer scroll**: solo la entrada de la portada y microinteracciones cortas (`cubic-bezier(.22, 1, .36, 1)`, 140 a 320 ms, solo transform y opacity).

**Fondos.** Nada de colores planos: B tiene papel con grano (`var(--grano)`) y bordes tostados; C, pizarra táctica de puntos y líneas de cancha en SVG; A, luces de estadio (azul arriba, rojo abajo) y líneas de velocidad. La web final: la cancha dibujada en SVG a todo el ancho de la portada (con la jugadora que tira al arco), degradés radiales de azul, manchas desenfocadas detrás del formulario de vidrio y bandas de color que alternan.

**Íconos y vidrio (web final).** Íconos Phosphor duotono, siempre al lado de un dato o una acción. Vidrio líquido solo donde suma: la píldora de la barra, los botones rojos, los indicadores de los selectores, el formulario, las placas de "Qué traer" y las tarjetas de los próximos partidos.

**Ilustraciones de la web final.** Las figuras de jugadores salen de los íconos que eligió el equipo (`web/js/figuras.js`): relleno rojo con líneas blancas, o relleno blanco con líneas rojas. El equipo no quiere figuras de palitos.

**Antes de dar algo por terminado.** En la web final, correr `node .claude/skills/web-contraataque/scripts/probar.js` (pruebas y capturas con `--capturas`) y mirar las dos páginas en los dos modos, oscuro y claro, a 390×844 y 1440×900: sin desbordes, contraste AA, foco visible e itálica verdadera. En las propuestas, correr `python3 propuestas/build.py` y mirar capturas en 390×844 (teléfono), 320 px (teléfono chico) y 1440×900 (computadora, con "Ver a pantalla completa"). Revisar que nada se salga de la pantalla y que no haya errores en la consola.
