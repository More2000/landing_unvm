#!/usr/bin/env python3
"""Arma propuestas/index.html: un único archivo, sin dependencias externas,
que se puede abrir con doble clic, mandar por WhatsApp o subir a cualquier hosting.

Uso:  python3 propuestas/build.py
Edita los archivos de propuestas/src/ y volvé a correr este script.
"""
import base64
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent
SRC = RAIZ / "src"

# (familia, peso, estilo, archivo en src/fonts/) — todas con licencia SIL Open Font License.
# En una fuente variable el peso es un rango ("100 900") y se puede sumar el ancho (font-stretch).
FUENTES = [
    # A · Contraataque
    ("Big Shoulders Display", 700, "normal", "big-shoulders-display-latin-700-normal.woff2"),
    ("Big Shoulders Display", 900, "normal", "big-shoulders-display-latin-900-normal.woff2"),
    ("Barlow", 400, "normal", "barlow-latin-400-normal.woff2"),
    ("Barlow", 600, "normal", "barlow-latin-600-normal.woff2"),
    ("Barlow", 700, "normal", "barlow-latin-700-normal.woff2"),
    # B · Gaceta: Grenze Gotisch (Omnibus-Type) + Alegreya y Alegreya Sans (Huerta Tipográfica)
    ("Grenze Gotisch", 800, "normal", "grenze-gotisch-latin-800-normal.woff2"),
    ("Alegreya", 400, "normal", "alegreya-latin-400-normal.woff2"),
    ("Alegreya", 700, "normal", "alegreya-latin-700-normal.woff2"),
    ("Alegreya", 800, "normal", "alegreya-latin-800-normal.woff2"),
    ("Alegreya", 400, "italic", "alegreya-latin-400-italic.woff2"),
    ("Alegreya", 500, "italic", "alegreya-latin-500-italic.woff2"),
    ("Alegreya Sans", 400, "normal", "alegreya-sans-latin-400-normal.woff2"),
    ("Alegreya Sans", 500, "normal", "alegreya-sans-latin-500-normal.woff2"),
    ("Alegreya Sans", 700, "normal", "alegreya-sans-latin-700-normal.woff2"),
    # C · Pique: Archivo variable (Omnibus-Type), con peso y ancho regulables
    ("Archivo", "100 900", "normal", "archivo-latin-standard-normal.woff2", "62% 125%"),
    # Página de muestra (el marco de los teléfonos)
    ("Fraunces", 500, "normal", "fraunces-latin-500-normal.woff2"),
    ("Fraunces", 700, "normal", "fraunces-latin-700-normal.woff2"),
    ("Fraunces", 400, "italic", "fraunces-latin-400-italic.woff2"),
    ("Fraunces", 600, "italic", "fraunces-latin-600-italic.woff2"),
    ("Instrument Sans", 400, "normal", "instrument-sans-latin-400-normal.woff2"),
    ("Instrument Sans", 600, "normal", "instrument-sans-latin-600-normal.woff2"),
    ("Instrument Sans", 700, "normal", "instrument-sans-latin-700-normal.woff2"),
]
CSS = ["shell.css", "design-a.css", "design-b.css", "design-c.css"]
JS = ["common.js", "design-a.js", "design-b.js", "design-c.js", "showcase.js"]


def leer(nombre: str) -> str:
    return (SRC / nombre).read_text(encoding="utf-8")


def fuentes_css() -> str:
    reglas = []
    for familia, peso, estilo, archivo, *ancho in FUENTES:
        datos = base64.b64encode((SRC / "fonts" / archivo).read_bytes()).decode("ascii")
        stretch = f"font-stretch:{ancho[0]};" if ancho else ""
        reglas.append(
            f"@font-face{{font-family:'{familia}';font-style:{estilo};font-weight:{peso};{stretch}"
            f"font-display:swap;src:url(data:font/woff2;base64,{datos}) format('woff2')}}"
        )
    return "\n".join(reglas)


def main() -> None:
    js = "\n".join(leer(n) for n in JS)
    if "</script" in js.lower():
        raise SystemExit("El JavaScript no puede contener '</script': rompería el HTML.")
    html = leer("shell.html")
    html = html.replace("/*@FONTS*/", fuentes_css(), 1)
    html = html.replace("/*@CSS*/", "\n".join(leer(n) for n in CSS), 1)
    for letra in "abc":
        html = html.replace(f"<!--@DESIGN_{letra.upper()}-->", leer(f"design-{letra}.html"), 1)
    html = html.replace("/*@JS*/", js, 1)
    destino = RAIZ / "index.html"
    destino.write_text(html, encoding="utf-8")
    print(f"Listo: {destino} ({len(html.encode('utf-8')) / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
