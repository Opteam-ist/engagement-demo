# Base del avance por persona, sin nombres ni códigos: etiquetas y estado al día de hoy del demo.
# Sale de la misma corrida del generador (cubo.py), para que cuadre con el avance del tablero.
import runpy, json, sys, collections
G = runpy.run_path("cubo.py")
P, resp, inc, VALS = G["P"], G["_resp"], G["_inc"], G["_VALS"]
CAMPOS = [("dir", "Dirección", "direccion"), ("are", "Área", "area"), ("sed", "Sede", "sede"), ("reg", "Región", "region"),
          ("tur", "Turno", "turno"), ("mod", "Modalidad", "modalidad"), ("rol", "Tipo de rol", "tipo_rol"), ("ban", "Banda", "banda")]
dims = [dict(k=k, label=l, values=list(VALS[k]) + sorted(set(P[c].unique()) - set(VALS[k]))) for k, l, c in CAMPOS]
rows = []
for i in range(len(P)):
    r = [dims[j]["values"].index(P[c].iloc[i]) for j, (_, _, c) in enumerate(CAMPOS)]
    r.append(2 if resp[i] else 1 if inc[i] else 0)
    rows.append(r)
# jerarquías para bajar de nivel: de dirección a área y de región a sede
out = dict(dims=dims, rows=rows, hijos={"0": 1, "3": 2}, min_n=5)
json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False, separators=(",", ":"))
A = G["AVANCE"]; tot = collections.Counter(r[-1] for r in rows)
print("personas", len(rows), "completas", tot[2], "incompletas", tot[1], "| tablero:", int(resp.sum()), A["incompletas"])
