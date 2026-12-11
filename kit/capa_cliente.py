# Agrega (o actualiza) la capa para celular dentro del demo de un cliente, sin tocar su contenido.
# Uso: capa_cliente.py ruta/index.html cesar
# "general": agrega además el avance con filtros cruzados (usa avance.json junto al demo).
# "cesar": conserva su mapa como lo vio (Cuidar, sin notas nuevas); lleva el avance con filtros cruzados.
import re, sys
from pathlib import Path
W = Path(__file__).parent; p = Path(sys.argv[1]); var = sys.argv[2] if len(sys.argv) > 2 else ""
s = p.read_text(encoding="utf-8"); css = (W / "capa.css").read_text(encoding="utf-8"); js = (W / "capa.js").read_text(encoding="utf-8")
js = js.replace('src="../logo.png"', 'src="logo.png"')
if var in ("general", "cesar"):  # también el avance con filtros cruzados (César lo aprobó el 11 dic)
    js += "\n" + (W / "avance_capa.js").read_text(encoding="utf-8")
if var == "cesar":
    R = [('["cui","Proteger","pesa mucho y sale bien","var(--reef)"]', '["cui","Cuidar","pesa mucho y sale bien","var(--acc)"]'),
         ('q==="cui"?"var(--reef)":"var(--acc)"', '"var(--acc)"'),
         (':q==="cui"&&!ve?`<button class="mlink" data-mgo="acciones" data-macc="${p.i}">Cómo protegerla →</button>`:""}', ':""}')]
    for a, b in R:
        assert js.count(a) == 1, a[:50]; js = js.replace(a, b)
    js, n1 = re.subn(r'const u=L\.length===1,nt=k==="cui"\?.*?:"";\n', 'const nt="";\n', js, flags=re.S)
    js, n2 = re.subn(r'  if\(!G\.cui\)h\+=`.*?`;\n', '', js, flags=re.S)
    assert n1 == 1 and n2 == 1, (n1, n2)
    assert "Proteger" not in js and "protegerla" not in js and "Cómo proteger" not in js
I0, I1 = "/*CAPA-MOVIL-INICIO*/", "/*CAPA-MOVIL-FIN*/"
blk_css = f"<style>{I0}{css}{I1}</style>\n"; blk_js = f"{I0}\n{js}\n{I1}\n"
if I0 in s:  # actualizar
    s = re.sub(r"<style>/\*CAPA-MOVIL-INICIO\*/.*?/\*CAPA-MOVIL-FIN\*/</style>\n", lambda m: blk_css, s, flags=re.S)
    s, n = re.subn(r"(?<!<style>)/\*CAPA-MOVIL-INICIO\*/\n.*?/\*CAPA-MOVIL-FIN\*/\n", lambda m: blk_js, s, flags=re.S)
    assert n == 1, n
else:
    s, n = re.subn(r"light-dark\(\s*([^,()]+?)\s*,\s*[^()]+?\)", lambda m: m.group(1).strip(), s)
    assert "light-dark(" not in s and s.count("</head>") == 1
    s = s.replace("</head>", blk_css + "</head>")
    tail = "\n\nroute();\n}\n</script>"; assert s.count(tail) == 1
    s = s.replace(tail, "\n" + blk_js + "\nroute();\n}\n</script>")
assert len(s) > 150000, "el archivo quedó incompleto"
p.write_text(s, encoding="utf-8"); print("ok", p, len(s))
