# Detalle de cada tema de comentarios: cuántas personas lo mencionan y las frases que más se repiten
# (en tercera persona, dichas por 5 personas o más). Sale de la misma corrida del generador (cubo.py).
# Uso, desde la carpeta del generador: python3 temas_det.py ruta/datos.json  (agrega el campo temas_det)
import runpy, json, re, sys, collections
G = runpy.run_path("cubo.py")
X, TM, COM, TEMAS, PARA, POSS = G["X"], G["TM"], G["COMENTA"], G["TEMAS"], G["PARA"], G["POSS"]
COLS, MIN_N, MIN_C, grupos, cubo, clave, np = G["COLS_COM"], G["MIN_N"], G["MIN_C"], G["grupos"], G["cubo"], G["clave"], G["np"]
RX = list(TEMAS.values())
FR = [set(o for col in COLS if X.iloc[i][col] for o in re.split(r"(?<=\.)\s+", X.iloc[i][col])) for i in range(len(X))]
def det(idx):
    c = idx[COM[idx]]
    if len(c) < MIN_C: return None
    out = []
    for k, rx in enumerate(RX):
        n = int(TM[c, k].sum())
        if n < MIN_N: out.append(None); continue
        cnt = collections.Counter(o for i in c for o in FR[i] if re.search(rx, o.lower()))
        fr = [[PARA[o], m, o in POSS] for o, m in cnt.most_common() if m >= MIN_N][:3]
        out.append([n, int(round(100 * TM[c, k].mean())), fr])
    return out
D = {"": det(np.arange(len(X)))}
for combo, idx in grupos.items():
    if len(combo) == 1 and isinstance(cubo.get(clave(combo)), list): D[clave(combo)] = det(idx)
p = sys.argv[1]; d = json.load(open(p, encoding="utf-8"))
assert d["cubo"][""][36][1:] == [x[1] if x else None for x in D[""]], "no cuadra con el cubo"
d["temas_det"] = D
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("grupos:", len(D), "tamaño del campo:", round(len(json.dumps(D, ensure_ascii=False)) / 1e3), "KB")
