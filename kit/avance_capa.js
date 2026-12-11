// ---- Avance con filtros cruzados (prototipo) ----
// Base por persona sin nombres (avance.json): etiquetas y estado al día de hoy. Hasta dos filtros.
// Mínimo por grupo: 5 si es un solo dato (una sede, un turno) y 10 si combina dos (Norte y Comercial). Los grupos chicos se juntan.
let AVX=null,AVF=[];
const AVORD=[3,2,0,1,4,6,5,7],AVPA={1:0,2:3},AVMIN2=10;
// Cuántos datos combina un grupo: una sede dentro de su región sigue siendo un solo dato.
const avDatos=L=>{const s=new Set(L);[...s].forEach(d=>{if(AVPA[d]!=null)s.delete(AVPA[d])});return s.size};
fetch("avance.json").then(r=>r.json()).then(j=>{AVX=j;const a=$("#av");if(a&&!a.hidden&&typeof D!=="undefined"&&D)avance()}).catch(()=>{});
const avance0=avance;
avance=function(){const k=ST.avd;if(!(k>=0&&k<D.avance.dims.length))ST.avd=0;avance0();ST.avd=k;if(!AVX)return;const w=$("#avw"),b=w&&w.lastElementChild;if(b)b.outerHTML=avCross()};
function avCross(){
  const X=AVX,dims=X.dims,F=AVF,MINS=L=>avDatos(L)>1?AVMIN2:X.min_n,cnt=R=>{let c=0,q=0;R.forEach(r=>{if(r[8]===2)c++;else if(r[8]===1)q++});return[R.length,c,q]};
  const P=X.rows.filter(r=>F.every(([d,v])=>r[d]===v)),[n,c,q]=cnt(P);
  const lab=([d,v])=>dims[d].values[v];
  const crumbs=`<div class="avf"><span class="avl">Viendo</span>${F.length?`<button data-avq="0">Toda la empresa</button>`:`<span class="avcur">Toda la empresa</span>`}${F.map((f,i)=>`<span class="avsep">›</span>${i<F.length-1?`<button data-avq="${i+1}">${esc(lab(f))}</button>`:`<span class="avcur">${esc(lab(f))}</span>`}`).join("")}${F.length?`<button class="avx0" data-avq="0">Quitar filtros</button>`:""}</div>`;
  const MINF=MINS(F.map(f=>f[0]));
  if(n<MINF)return`<div class="blk" id="avx" style="margin-top:26px"><b>Participación por grupo</b>${crumbs}<p class="avmin">Este grupo tiene menos de ${MINF} invitados. Para que no se pueda saber quién falta, no se muestra por separado, pero cuenta en el total.</p></div>`;
  const bl=new Set(F.map(f=>f[0]));F.forEach(([d])=>{if(AVPA[d]!=null)bl.add(AVPA[d])});
  const varios=k=>new Set(P.map(r=>r[k])).size>1,av=AVORD.filter(k=>!bl.has(k)&&varios(k));
  let di=ST.avd||0;if(!av.includes(di))di=av[0];ST.avd=di;
  const bar=(i,r,cq,h)=>`<div class="stk" style="height:${h}px;background:var(--h3)"><i style="width:${100*r/i}%;background:var(--acc)"></i><i style="width:${100*cq/i}%;background:var(--h5)"></i></div>`;
  const det=g=>`${fmt(g.r)} completas · ${fmt(g.c)} incompletas · ${fmt(g.i-g.r-g.c)} sin iniciar, de ${fmt(g.i)}`;
  const sum=F.length?`<div class="avsum"><div class="avs1"><span>${F.map(f=>esc(lab(f))).join(" · ")}</span><b>${Math.round(100*c/n)}%</b></div>${bar(n,c,q,10)}<p class="rx">${det({i:n,r:c,c:q})}</p></div>`:"";
  if(di==null)return`<div class="blk" id="avx" style="margin-top:26px"><b>Participación del grupo</b>${crumbs}${sum}</div>`;
  const MIN=MINS([...F.map(f=>f[0]),di]);
  const G=new Map();P.forEach(r=>{const k=r[di];if(!G.has(k))G.set(k,[]);G.get(k).push(r)});
  let vis=[],hid=[];G.forEach((R,v)=>{const[i,r,cq]=cnt(R),g={v,n:dims[di].values[v],i,r,c:cq};(i>=MIN?vis:hid).push(g)});
  vis.sort((a,b)=>a.i-b.i);let hn=hid.reduce((t,g)=>t+g.i,0);
  while(hid.length&&hn<MIN&&vis.length){const g=vis.shift();hid.push(g);hn+=g.i}
  const otros=hid.length?{n:`Otros ${hid.length} grupos, juntos`,i:hn,r:hid.reduce((t,g)=>t+g.r,0),c:hid.reduce((t,g)=>t+g.c,0),o:1}:null;
  const L=[...vis,...(otros&&otros.i>=MIN?[otros]:[])].map(g=>({...g,p:Math.round(100*g.r/g.i)})).sort((a,b)=>a.p-b.p||a.n.localeCompare(b.n));
  const tap=F.length<2;
  const row=g=>{const t=tap&&!g.o,tag=t?"button":"div";return`<${tag} class="axr${g.o?" axo":""}"${t?` data-avx="${di}:${g.v}"`:""}><span class="axn">${esc(g.n)}${t?'<em aria-hidden="true">›</em>':""}</span><span class="rx">${det(g)}</span><b>${g.p}%</b>${bar(g.i,g.r,g.c,9)}</${tag}>`};
  const nota=[tap?(F.length?"Toca un grupo para cruzarlo con este filtro.":"Toca un grupo para ver su detalle. Por ejemplo, una región muestra sus sedes, y después puedes cruzarla con el turno o el tipo de rol."):"Llegaste al máximo de dos filtros. Para cambiar uno, regresa un nivel arriba.",
    otros?`${hid.length===1?"Un grupo se junta":`${hid.length} grupos se juntan`} en «Otros» porque alguno tiene menos de ${MIN} invitados y no se muestra por separado.`:""].filter(Boolean).join(" ");
  return`<div class="blk" id="avx" style="margin-top:26px"><b>Participación por ${esc(dims[di].label.toLowerCase())}, de menor a mayor</b>${crumbs}${sum}
  <div class="avl2">Ver por</div><div class="chips" style="margin:4px 0 8px">${av.map(k=>`<button class="ch${k===di?" on":""}" data-avd="${k}">${esc(dims[k].label)}</button>`).join("")}</div>
  <div class="lg" style="margin:4px 0 2px"><span><i style="background:var(--acc)"></i>Completas</span><span><i style="background:var(--h5)"></i>Incompletas</span><span><i style="background:var(--h3)"></i>Sin iniciar</span></div>
  ${L.map(row).join("")}<p class="note">${nota} El porcentaje es de respuestas completas. Para que no se pueda saber quién falta, un grupo de un solo dato se muestra desde 5 invitados y uno que combina dos datos, desde 10. Por eso también hay un máximo de dos filtros.</p></div>`;
}
function avTo(){const x=$("#avx");if(x)x.scrollIntoView({block:"start"})}
document.addEventListener("click",ev=>{const t=ev.target;if(!t.closest||!AVX)return;
  const ax=t.closest("[data-avx]");if(ax){const[d,v]=ax.dataset.avx.split(":").map(Number);AVF.push([d,v]);const h=AVX.hijos[d];ST.avd=h!=null?h:-1;avance();avTo();return}
  const aq=t.closest("[data-avq]");if(aq){const k=+aq.dataset.avq;const f=AVF[k];AVF=AVF.slice(0,k);if(f)ST.avd=f[0];avance();avTo();return}});
