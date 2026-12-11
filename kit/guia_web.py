# Genera la guía web de cada demo de cliente a partir de la del demo general (guia/index.html).
# Uso, desde la raíz del repositorio: python3 kit/guia_web.py
# Las capturas de cada demo se sacan antes con kit/capturas_general.js y kit/capturas_cel.js (DEMO=biodist/ KEY=op-ses ...).
from pathlib import Path
R = Path(__file__).resolve().parent.parent
BASE = (R / "guia/index.html").read_text(encoding="utf-8")
FECHA = "11 de diciembre de 2026"

def card(t, txt, donde, pc, cel, pcst="", abajo=False):
    st = f' style="{pcst}"' if pcst else ""
    return (f'    <div class="card"><div class="im{" abajo" if abajo else ""}"><img class="pc" src="img/{pc}" alt="{t}"{st}>'
            f'<img class="cel" src="img/{cel}" alt="{t}, en el teléfono" loading="lazy"></div><div class="tx"><h3>{t}</h3><p>{txt}</p>'
            f'<p class="donde">Dónde verlo: {donde}</p></div></div>\n')

def bloque(fecha, nota, cards="", lista=""):
    h = f'  <div class="fecha"><span>{fecha}</span>{f"<small>{nota}</small>" if nota else ""}</div>\n'
    if cards: h += f'  <div class="cards">\n{cards}  </div>\n'
    if lista: h += f'  <ul class="lista">\n{lista}  </ul>\n  <div style="height:28px"></div>\n'
    return h

C_TARJ = card("De qué pregunta sale cada palanca", '<span class="pc">Pasa el cursor o haz clic en</span><span class="cel">Toca</span> el nombre de una palanca o de una pregunta eje: aparece la pregunta de la encuesta y qué mide.', "en cualquier lugar donde aparezca su nombre.", "g_tarjeta.jpg", "c_tarjeta.jpg", "object-position:48% 28%", True)
C_TEMA = card("El detalle de cada tema", "Al tocar un tema de los comentarios: cuántas personas lo mencionan, qué porcentaje del grupo son, las frases que más se repiten y con qué palancas se relaciona.", "Comentarios.", "g_comentarios.jpg", "c_comentarios.jpg", "object-position:62% 0%", True)
C_AVAN = card("Avance con filtros cruzados", "Toca una región para ver sus sedes, o crúzala con el turno o el tipo de rol. Hasta dos filtros, y los grupos chicos se juntan para que no se sepa quién falta.", "Avance de participación.", "g_avance_cruzado.jpg", "c_avance.jpg")
C_CELU = card("Versión para celular", "En el teléfono, el tablero se navega con pestañas abajo, las palancas se leen en lista y la encuesta va de una pregunta por pantalla.", '<span class="pc">abre el demo desde tu teléfono o, en la compu, con «Ver como teléfono».</span><span class="cel">abre el demo desde tu teléfono.</span>', "g_tel_resumen.jpg", "c_inicio.jpg", "object-position:top center")
C_PROT = card("Lo que hay que proteger", "El cuadrante «Proteger» reúne las palancas que pesan mucho y salen bien: son fortalezas. Si se deterioran, lo esperable es que el compromiso baje con ellas.", "Palancas, Resumen, Acciones y Energía.", "g_mapa.png", "c_palancas.jpg")
L_FILT = '    <li><b>Filtros en el teléfono.</b> El panel de filtros ocupa toda la pantalla y el botón «Ver resultados» siempre queda a la mano.</li>\n'
GUIA = '<span class="pc">el botón «Guía» de la franja amarilla</span><span class="cel">«Guía del demo», en el botón «Demo»</span>'

VAR = {
 "biodist": dict(nombre="Biodist", desde="Desde tu guía del 7 de diciembre", proteger=False, servicio=True, novedades=
   bloque(FECHA, "", C_TARJ + C_TEMA + C_AVAN + C_CELU,
          L_FILT + f'    <li><b>Esta guía, siempre al día.</b> Se abre desde {GUIA} y se actualiza junto con el demo.</li>\n') +
   bloque("9 de diciembre de 2026", "", card("Dos pesos en el mapa de prioridades", "Con un botón, el mapa muestra qué mueve el compromiso o qué cuida la energía. La batería marca las palancas que pesan mucho en los dos y salen bajo; el rombo, las que suben el compromiso pero no cuidan la energía.", "Palancas.", "g_mapa.png", "c_mapa.jpg")) +
   bloque("8 de diciembre de 2026", "", card("El tablero, a nombre de Biodist", "Junto al índice de compromiso, una etiqueta dice qué tan sostenible es: sostenible, bajo presión o en riesgo. Así el compromiso y la energía se leen juntos.", "Resumen.", "g_resumen.jpg", "c_resumen.jpg"),
          '    <li><b>Entrada más clara en el teléfono.</b> Todo en una sola vista y con letra más legible.</li>\n')),
 "developmind": dict(nombre="Coca-Cola FEMSA", desde="Desde tu guía del 10 de diciembre", proteger=True, servicio=False, novedades=
   bloque(FECHA, "", C_PROT + C_TARJ + C_TEMA + C_AVAN + C_CELU,
          L_FILT + f'    <li><b>Esta guía, siempre al día.</b> Se abre desde {GUIA} y se actualiza junto con el demo.</li>\n')),
}

for carpeta, v in VAR.items():
    s = BASE
    def rep(a, b, n=1):
        global s
        assert s.count(a) == n, (carpeta, a[:60], s.count(a)); s = s.replace(a, b)
    i = s.index('<section class="s nov" id="novedades"><div class="wrap">'); j = s.index("</div></section>", i) + len("</div></section>")
    s = s[:i] + f'<section class="s nov" id="novedades"><div class="wrap">\n  <h2>Novedades</h2>\n  <p class="note" style="margin:-14px 0 22px">{v["desde"]}.</p>\n{v["novedades"]}</div></section>' + s[j:]
    rep('href="https://opteam.ist/engagement/demo"', 'href="../"', s.count('href="https://opteam.ist/engagement/demo"'))
    rep("url(../fonts/", "url(../../fonts/", 3)
    rep("<p>opteam.ist/engagement/demo. Funciona igual", "<p>La que te compartimos. Funciona igual")
    rep(f"Guía del demo · actualizada el {FECHA}", f"Guía del demo · {v['nombre']} · actualizada el {FECHA}")
    rep("<title>Guía del demo · Opteamist", f"<title>Guía del demo · {v['nombre']} · Opteamist")
    if not v["servicio"]:
        rep(" En este demo se suman preguntas de momento de ejemplo y el módulo de servicio interno.", " En este demo se suman preguntas de momento de ejemplo.")
    if not v["proteger"]:
        rep("Execution Priorities Map™: qué mover y qué proteger.", "Execution Priorities Map™: qué mover primero.")
        rep('<div style="background:#ECFFE3"><b>Proteger</b>pesa mucho, sale bien</div>', '<div style="background:var(--paper)"><b>Cuidar</b>pesa mucho, sale bien</div>')
        rep("En Palancas, lo que cae en «Priorizar» y en «Proteger».", "En Palancas, lo que cae en «Priorizar».")
        rep('    <div class="row"><b>Lo que protege la energía</b><p>Las palancas que pesan mucho en la energía y hoy salen bien. Es asociación, no causa.</p></div>\n', "")
        rep(" Para las que hay que proteger, tres cuidados.", "")
        assert "Proteger" not in s and "proteger" not in s, carpeta
    out = R / carpeta / "guia/index.html"; out.write_text(s, encoding="utf-8")
    faltan = [f for f in __import__("re").findall(r'src="img/([^"]+)"', s) if not (R / carpeta / "guia/img" / f).exists()]
    print("ok", out.relative_to(R), "imágenes faltantes:", faltan)
