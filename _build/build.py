"""Arma sitio/index.html a partir de plantilla.html.

Uso:  python sitio/_build/build.py

En la plantilla, {{pic ID | SIZES | opciones}} se convierte en un <picture>
con AVIF -> WebP -> JPG, ancho/alto y alt tomados de img/imagenes.json.
opciones: "eager" (sin lazy, prioridad alta) y "class=..." para la clase del <img>.
"""
import html
import json
import re
from pathlib import Path

SITIO = Path(__file__).resolve().parent.parent
DATOS = json.loads((SITIO / "img" / "imagenes.json").read_text(encoding="utf-8"))
FOTOS = {f["id"]: f for f in DATOS["imagenes"]}


def picture(fid, sizes, opciones):
    f = FOTOS[fid]
    eager = "eager" in opciones
    clase = next((o.split("=", 1)[1] for o in opciones if o.startswith("class=")), "")
    alt = html.escape(f["alt"], quote=True)
    p = lambda ruta: "img/" + ruta
    fuentes = []
    if fid == "hero-escritorio-16x9":
        cel = FOTOS["hero-celular-9x16"]["grande"]
        for t, k in (("image/avif", "avif"), ("image/webp", "webp")):
            fuentes.append(f'<source media="(max-width: 700px) and (orientation: portrait)" type="{t}" srcset="{p(cel[k])}">')
        fuentes.append(f'<source media="(max-width: 700px) and (orientation: portrait)" srcset="{p(cel["jpg"])}">')
    g, c = f["grande"], f.get("celular")
    for t, k in (("image/avif", "avif"), ("image/webp", "webp")):
        if c:
            fuentes.append(f'<source type="{t}" srcset="{p(c[k])} {c["ancho"]}w, {p(g[k])} {f["ancho"]}w" sizes="{sizes}">')
        else:
            fuentes.append(f'<source type="{t}" srcset="{p(g[k])}">')
    if c:
        img_src = f'src="{p(c["jpg"])}" srcset="{p(c["jpg"])} {c["ancho"]}w, {p(g["jpg"])} {f["ancho"]}w" sizes="{sizes}"'
    else:
        img_src = f'src="{p(g["jpg"])}"'
    carga = 'fetchpriority="high"' if eager else 'loading="lazy"'
    clase_attr = f' class="{clase}"' if clase else ""
    img = f'<img{clase_attr} {img_src} width="{f["ancho"]}" height="{f["alto"]}" alt="{alt}" {carga} decoding="async">'
    return "<picture>" + "".join(fuentes) + img + "</picture>"


def reemplazar(m):
    partes = [x.strip() for x in m.group(1).split("|")]
    fid, sizes = partes[0], partes[1] if len(partes) > 1 else "100vw"
    opciones = partes[2].split() if len(partes) > 2 else []
    return picture(fid, sizes, opciones)


plantilla = (SITIO / "_build" / "plantilla.html").read_text(encoding="utf-8")
salida = re.sub(r"\{\{pic\s+(.+?)\}\}", reemplazar, plantilla)
(SITIO / "index.html").write_text(salida, encoding="utf-8")
usadas = sorted(set(re.findall(r"\{\{pic\s+([^|}\s]+)", plantilla)))
print(f"index.html listo ({len(salida)//1024} KB), {len(usadas)} fotos usadas")
