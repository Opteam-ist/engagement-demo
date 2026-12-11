
// ===== Versión para celular (prototipo, 10 dic 2026) =====
// En el teléfono, el mismo demo cambia de piezas: barra inferior, filtros y explicaciones en hojas que suben,
// palancas como lista, comparar como barras, toques en lugar de cursor y una pregunta por pantalla en la encuesta.
const MQ=matchMedia("(max-width: 820px), (pointer: coarse) and (max-height: 520px)");
let PH=MQ.matches;
const MI={
  resumen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6M2 20.5h20" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  energia:TB(26),
  palancas:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" fill="currentColor"/><rect x="13.5" y="3" width="7.5" height="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  comentarios:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-6 4.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  mas:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/></svg>'};
document.body.insertAdjacentHTML("afterbegin",`<div class="mtop" id="mtop" hidden><img src="../logo.png" alt="Opteamist" width="74" height="19"><button class="mgrp" id="mgrp" aria-label="Cambiar el grupo"><span id="mgrpt">Toda la organización</span><svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><button class="mmenu" id="mmenu">Demo</button></div>`);
document.body.insertAdjacentHTML("beforeend",`
<nav class="mnav" id="mnav" aria-label="Pestañas" hidden>${[["resumen","Resumen"],["energia","Energía"],["palancas","Palancas"],["comentarios","Comentarios"],["mas","Más"]].map(([t,l])=>`<button data-mt="${t}">${MI[t]}<span>${l}</span></button>`).join("")}</nav>
<div class="msh" id="msh" hidden><div class="mshb" data-mx></div><div class="mshp" role="dialog" aria-modal="true" aria-labelledby="msht"><div class="mshh"><b id="msht"></b><button class="lnk" data-mx>Cerrar</button></div><div class="mshc" id="mshc"></div></div></div>`);
{const d=$("#dbar .dbr");if(d)d.insertAdjacentHTML("afterbegin",'<button class="lnk" data-mtel>Ver como teléfono</button>')}
const msheet=(t,h)=>{$("#msht").textContent=t;$("#mshc").innerHTML=h;$("#msh").hidden=false;document.body.classList.add("mlock");$(".mshp").scrollTop=0};
const mclose=()=>{if($("#msh").hidden)return;$("#msh").hidden=true;document.body.classList.remove("mlock");$("#mshc").innerHTML=""};
const vis=id=>!$("#"+id).hidden;
function mNavSel(){const t=["resumen","energia","palancas","comentarios"].includes(ST.tab)?ST.tab:"mas";document.querySelectorAll("#mnav button").forEach(b=>b.setAttribute("aria-current",b.dataset.mt===t))}
function mChrome(){
  document.body.classList.toggle("m",PH);
  const top=PH&&(vis("tb")||vis("home")||vis("av")),sh=(el,v)=>{if(el.hidden!==v)el.hidden=v};
  sh($("#mtop"),!top);sh($("#mnav"),!(PH&&vis("tb")));sh($("#mgrp"),!(PH&&vis("tb")));
  document.body.classList.toggle("msurvey",PH&&vis("sv"));
  if(!PH)mclose();mNavSel();
}
{const mo=new MutationObserver(mChrome);["gate","home","sv","tb","av"].forEach(id=>{const el=$("#"+id);if(el)mo.observe(el,{attributes:true,attributeFilter:["hidden"]})})}
const mApply=()=>{const was=PH;PH=MQ.matches;mChrome();if(was!==PH){if(vis("tb")&&D)render();if(vis("sv"))svRender()}};
MQ.addEventListener?MQ.addEventListener("change",mApply):MQ.addListener(mApply);
const mHow=t=>HOW[t]?`<button class="mhow" data-mhow="${t}">Cómo se lee esta pestaña</button>`:"";
const mGrp=()=>{$("#mgrpt").textContent=($("#h").textContent||"Toda la organización")};

// ---- Tablero ----
const _render=render;
render=function(){
  if(!PH){_render();return}
  renderSel();if(D)renderChips();
  $(".app").classList.toggle("eq",ST.mode==="eq");$("#tsel").hidden=ST.mode!=="eq";if(ST.mode==="eq"&&ST.team!=null)$("#team").value=ST.team;
  if(ST.mode==="eq"&&ST.tab==="comparar")ST.tab="resumen";
  const r=cur();title(r);mGrp();mNavSel();const v=$("#view");
  if(ST.tab==="plan"){v.innerHTML=mHow("plan")+plan();save();return}
  if(ST.mode==="eq"&&ST.team==null){v.innerHTML='<p class="note">Elige un equipo para ver sus resultados.</p>';return}
  if(r===undefined){v.innerHTML='<div class="lock"><h2>Nadie en este grupo</h2><p>No hay personas con esa combinación de etiquetas.</p></div>';return}
  if(!Array.isArray(r)){v.innerHTML=lockView(r);const a=$("#alt");if(a)a.onclick=()=>{ST.sel=ST.sel.filter(y=>y!==ST._alt);save();render()};return}
  const f={resumen,energia:energiaTab,palancas:mPal,comparar:mCmp,comentarios,momento,acciones}[ST.tab]||resumen;
  v.innerHTML=mHow(ST.tab)+f(r);
  save();
};
const NIV=w=>w<0?"Va al revés":w>=12?"Alto":w>=6?"Medio":"Bajo";
function mPal(r){
  const ve=ST.mxv==="e",ms=mxSets(r),dbs=new Set(ms.dbl.map(p=>p.n)),med=ms.med;
  const pts=D.palancas.map((p,i)=>({...p,i,x:r[PI(i)],w:mxW(p)})).filter(p=>p.x!=null);
  const qOf=p=>ve&&(p.pe??0)<0?"filo":p.w>=AVG?(p.x<med?"pri":"cui"):(p.x<med?"vig":"man");
  const ord={pri:(a,b)=>a.x-b.x,cui:(a,b)=>b.w-a.w,vig:(a,b)=>a.x-b.x,man:(a,b)=>b.x-a.x,filo:(a,b)=>a.x-b.x};
  const card=p=>{const filo=(p.pe??0)<0,dbl=dbs.has(p.n),q=qOf(p),wv=ve?p.pe:p.peso;
    return`<div class="mlv"><div class="mlvh"><b>${DN(p.i)}</b>${dbl?`<span class="mtag">${TB(16)}Doble prioridad</span>`:""}${filo?`<span class="mtag">${DIA}Doble filo</span>`:""}</div>
    <div class="mbr"><span>Resultado</span><div class="bar"><i style="width:${p.x}%;background:${q==="pri"?"var(--mau)":q==="cui"?"var(--reef)":"var(--acc)"}"></i><u style="left:${med}%"></u></div><em>${p.x}%</em></div>
    <div class="mbr"><span>${ve?"Peso en la energía":"Peso en el compromiso"}</span><div class="bar" style="background:var(--paper)"><i style="width:${Math.max(0,Math.min(100,100*wv/24))}%;background:var(--ink2)"></i><u style="left:${100*AVG/24}%"></u></div><em>${ve?NIV(wv):esc(p.nivel)}</em></div>
    ${q==="pri"?`<button class="mlink" data-mgo="acciones" data-macc="${p.i}">Ver acciones para esta palanca →</button>`:q==="cui"&&!ve?`<button class="mlink" data-mgo="acciones" data-macc="${p.i}">Cómo protegerla →</button>`:""}</div>`};
  const G={};pts.forEach(p=>{(G[qOf(p)]=G[qOf(p)]||[]).push(p)});
  const Q=[["pri","Priorizar","pesa mucho y sale bajo","var(--mau)"],["cui","Proteger","pesa mucho y sale bien","var(--reef)"],["vig","Vigilar","pesa poco y sale bajo","var(--acc)"],["man","Mantener","pesa poco y sale bien","var(--acc)"]];
  let h=`<div class="mxv" role="group" aria-label="Peso"><button data-mxv="c" aria-pressed="${!ve}">Qué mueve el compromiso</button><button data-mxv="e" aria-pressed="${ve}">${TB(18)}Qué cuida la energía</button></div>
  <p class="mlead">${ve?"Cuánto se asocia cada palanca con que la gente no haya sentido estrés ni cansancio en sus últimas semanas.":"Cuánto explica cada palanca del compromiso."} La raya en el resultado es la mediana de este grupo (${med}%); en el peso, el promedio.</p>`;
  Q.forEach(([k,t,s,c])=>{const L=(G[k]||[]).sort(ord[k]);if(!L.length)return;
    const u=L.length===1,nt=k==="cui"?(ve?(u?"Va de la mano con que la gente no sienta estrés ni cansancio, y hoy sale bien: hay que protegerla.":"Van de la mano con que la gente no sienta estrés ni cansancio, y hoy salen bien: hay que protegerlas."):(u?"Es una fortaleza: hay que protegerla y aprovecharla, porque es parte de lo que hace valioso trabajar aquí. Si se deteriora, lo esperable es que el compromiso baje con ella.":"Son fortalezas: hay que protegerlas y aprovecharlas, porque son parte de lo que hace valioso trabajar aquí. Si se deterioran, lo esperable es que el compromiso baje con ellas.")):k==="man"?"Pesar poco no quiere decir que sobre: a veces una palanca pesa poco solo porque casi todos la califican bien y varía poco. Conviene no recortarla.":"";
    h+=`<details class="mq"${k==="pri"||k==="cui"?" open":""}><summary><i style="background:${c}"></i><b>${t}</b><span>${s} · ${L.length}</span></summary>${nt?`<p class="note" style="margin:0 0 8px">${nt}</p>`:""}${L.map(card).join("")}</details>`});
  if(!G.cui)h+=`<p class="note">${ve?"En este grupo, ninguna de las palancas que más pesan en la energía sale por arriba de la mediana: no hay nada en Proteger.":"En este grupo, ninguna de las palancas que más pesan sale por arriba de la mediana: no hay nada en Proteger."}</p>`;
  if(G.filo)h+=`<details class="mq" open><summary>${DIA}<b>Va al revés</b><span>suben el compromiso, pero no cuidan la energía · ${G.filo.length}</span></summary>${G.filo.sort(ord.filo).map(card).join("")}</details>`;
  if(ms.dbl.length&&!ve)h+=`<p class="note">${TB(16)} <b>Doble prioridad:</b> pesan mucho en el compromiso y en la energía, y en este grupo salen bajo.</p>`;
  h+=`<button class="btn sec mmap" data-mmap>Ver el Execution Priorities Map™</button><p class="note">Los pesos se calculan con las respuestas de toda la organización (en compromiso, las 12 explican el ${Math.round(D.r2*100)}% de lo que varía; en energía, el ${Math.round(D.r2e*100)}%). Es asociación, no causa.</p>`;
  return h;
}
function mCmp(r){
  if(ST.mode==="eq")return'<p class="note">La comparación está en la vista de organización.</p>';
  if(ST.sel.length>=3)return`<div class="lock"><h2>Quita una etiqueta para comparar</h2><p>Con tres etiquetas elegidas, cada grupo sería un cuarto cruce. Para comparar, deja hasta dos.</p></div>`;
  const used=new Set(ST.sel.map(x=>x[0]));const dirSel=ST.sel.find(x=>D.dims[x[0]].k==="dir");
  const opts=D.dims.map((x,d)=>({x,d})).filter(o=>o.x.values.length>1&&!used.has(o.d)&&(o.x.k!=="are"||dirSel));
  if(!opts.some(o=>o.d===ST.cmp))ST.cmp=opts[0].d;
  const dm=D.dims[ST.cmp];
  let vals=dm.values.map((v,i)=>i);if(dm.k==="are")vals=vals.filter(i=>D.area_dir[dm.values[i]]===vl(dirSel[0],dirSel[1]));
  const cols=vals.map(i=>({i,r:rec([...ST.sel,[ST.cmp,i]])})).filter(c=>c.r!==undefined);
  const mets=[["Índice de compromiso",2],...D.ejes.map((n,i)=>[n,EJ(i).fav]),...D.palancas.map((p,i)=>[p.n,PI(i)])];
  if(ST.mmet==null||!mets[ST.mmet])ST.mmet=0;
  const ix=mets[ST.mmet][1],b=r[ix];
  const gname=ST.sel.length?ST.sel.map(x=>nm(x[0],x[1])).join(" · "):"Toda la organización";
  const open=cols.filter(c=>Array.isArray(c.r)&&c.r[ix]!=null).sort((x,y)=>y.r[ix]-x.r[ix]);
  const locked=cols.filter(c=>!Array.isArray(c.r)||c.r[ix]==null);
  return`<div class="dm" style="margin-top:0">Comparar por</div><div class="chips mscr" id="cmp">${opts.map(o=>`<button class="ch${o.d===ST.cmp?" on":""}" data-c="${o.d}">${esc(o.x.label)}</button>`).join("")}</div>
  <label class="dm" for="mmet" style="display:block">Qué comparar</label><select id="mmet" class="msel">${mets.map((m,k)=>`<option value="${k}"${k===ST.mmet?" selected":""}>${esc(m[0])}</option>`).join("")}</select>
  <p class="mref">${esc(gname)}: <b>${b}% favorable</b>. La raya negra lo marca en cada barra.</p>
  <div class="mcl">${open.map(c=>{const v=c.r[ix],d=v-b;return`<button class="mcr" data-add="${c.i}" aria-label="Filtrar por ${esc(dm.values[c.i])}"><span class="mcn">${esc(dm.values[c.i])}<small>${fmt(c.r[0])} respuestas</small></span><span class="mcb"><i style="width:${v}%;background:${band(v)}"></i><s style="left:${b}%"></s></span><b>${v}%</b><em class="${d>0?"up":d<0?"dn":""}">${d===0?"=":(d>0?"+":"−")+Math.abs(d)}</em></button>`}).join("")}
  ${locked.map(c=>`<div class="mcr k"><span class="mcn">${esc(dm.values[c.i])}<small>Protegido: menos de 5 respuestas o cuida a un grupo chico</small></span><span class="mcb lk"></span><b>${LOCK}</b><em></em></div>`).join("")}</div>
  <p class="note">Toca un grupo para filtrar el tablero por él. En la computadora, esta misma vista es el mapa de calor con todas las preguntas a la vez.</p>`;
}
function mMas(){
  const T=(t,l)=>`<button data-mt="${t}"${ST.tab===t?' aria-pressed="true"':""}>${l}<span>›</span></button>`,adm=(SES&&SES.v)==="admin",lid=(SES&&SES.v)==="lid";
  msheet("Más",`<div class="mlist"><div class="mh">Pestañas</div>${T("acciones","Acciones sugeridas")}${T("plan",adm?"Planes":"Mi plan")}${ST.mode==="eq"?"":T("comparar","Comparar grupos")}${T("momento","Preguntas de momento")}
  ${lid?"":`<div class="mh">Vista</div><button data-mview="org"${ST.mode==="org"?' aria-pressed="true"':""}>Organización<span>›</span></button><button data-mview="eq"${ST.mode==="eq"?' aria-pressed="true"':""}>Mi equipo<span>›</span></button>`}</div>`);
}
function mDemoMenu(){
  const v=(SES&&SES.v)||"",B=(a,l,on)=>`<button ${a}${on?' aria-pressed="true"':""}>${l}<span>›</span></button>`;
  msheet("Recorre el demo",`<div class="mlist"><div class="mh">Lo que vive cada quien</div>${B('data-dv="sv"',"Responder la encuesta")}${B('data-dv="av"',"Avance de participación")}
  <div class="mh">Resultados como</div>${B('data-dv="admin"',"Superadministrador",vis("tb")&&v==="admin")}${B('data-dv="dir"',"Director Comercial",vis("tb")&&v==="dir")}${B('data-dv="ger"',"Gerente de área",vis("tb")&&v==="ger")}${B('data-dv="lid"',"Líder de equipo",vis("tb")&&v==="lid")}
  <div class="mh">Más</div>${B("data-guia","Guía del demo")}${B("data-home","Inicio")}${B("data-out","Salir")}</div>
  <p class="note">Esta lista sirve para recorrer el demo desde cada perfil; en la plataforma, cada persona entra con su usuario y ve solo lo que le toca.</p>`);
}
function mMap(){
  msheet("Execution Priorities Map™",`<p class="sm" style="margin:0 0 6px">Gira el teléfono para verlo más grande.</p><div class="mxv" role="group" aria-label="Peso"><button data-mxv="c" aria-pressed="${ST.mxv!=="e"}">Compromiso</button><button data-mxv="e" aria-pressed="${ST.mxv==="e"}">${TB(18)}Energía</button></div><div class="fig mfig" id="mx"><svg id="mxs" role="img" aria-label="Execution Priorities Map"></svg></div><div class="lg"><span><i style="background:var(--mau)"></i>Priorizar</span><span><i style="background:var(--acc)"></i>Las demás</span><span>${TB(18)}Doble prioridad</span><span>${DIA}Doble filo</span></div>`);
  requestAnimationFrame(()=>drawMx(cur()));
}
addEventListener("resize",()=>{if(PH&&$("#msh #mxs"))drawMx(cur())});

// ---- Encuesta: una pregunta por pantalla ----
const mTel=()=>PH||$("#sv").classList.contains("tel");
function mScreens(){const L=[];SECS.forEach((s,si)=>{
  if(s.emo){L.push({si,k:"emo"});L.push({si,k:"ta",id:"w_emo",q:"¿Qué hay detrás de esas palabras? Cuéntanos qué ha hecho que te sientas así.",lib:1})}
  else if(s.it)s.it.forEach(([id,q])=>{L.push({si,k:"lk",id,q});if(s.por)L.push({si,k:"ta",id:"w_"+id,q:"¿Por qué respondiste así?",sub:q})});
  else if(s.srv)s.srv.forEach(([id,area,t])=>{L.push({si,k:"srv",id,area,t});L.push({si,k:"ta",id:id+"_c",srv:[id,t]})});
  else if(s.open)s.open.forEach(([id,q])=>L.push({si,k:"ta",id,q,lib:1}));
});return L}
const mSkip=sc=>sc.k==="ta"&&sc.srv&&SV.a[sc.srv[0]+"_na"];
const mOk=sc=>!sc?false:sc.k==="lk"?SV.a[sc.id]!=null:sc.k==="emo"?(SV.a.emo||[]).length>0:sc.k==="srv"?(SV.a[sc.id+"_na"]||[0,1,2].every(j=>SV.a[sc.id+"_"+j]!=null)):String(SV.a[sc.id]||"").trim().length>1;
let mT=null,mLast=-1,mAuto=false,mDir=1;
function mGo(d){mDir=d;mAuto=false;const L=mScreens();let i=(SV.a._ms||0)+d;while(i>=0&&i<L.length&&mSkip(L[i]))i+=d;
  if(i<0){SV.step=0}else if(i>=L.length){SV.done=true}else{SV.a._ms=i;SV.step=L[i].si+1}
  svSave();svRender();svTop()}
const _svRender=svRender;
svRender=function(){
  if(!mTel()||!SV.ok){_svRender();return}
  const w=$("#svw"),n=NOMBRE();
  if(SV.done){w.innerHTML=`<div class="msv mwel"><div class="msvt"><img src="../logo.png" alt="Opteamist" width="74" height="19"><button class="mback" data-mdemo>Demo</button></div>
    <p class="sm" style="margin-top:14px">Encuesta de engagement 2027</p><h1 class="svt">¡Gracias${n?", "+esc(n):""}!</h1><p style="font-size:17px;margin:0 0 16px">Tus respuestas quedaron registradas. Esta liga ya se cerró: si la vuelves a abrir, verás este mensaje.</p>
    <div class="cfd">${esc(EMP)} compartirá los resultados con toda la organización, junto con lo que hará a partir de ellos.</div>
    <div class="msvb mlastb"><button class="btn" data-svb>${SES?"Volver al inicio del demo":"Volver a la bienvenida"}</button><button class="btn sec" data-svr>Reiniciar la encuesta · solo en el demo</button></div></div>`;return}
  if(SV.step===0){
    w.innerHTML=`<div class="msv mwel"><div class="msvt"><img src="../logo.png" alt="Opteamist" width="74" height="19"><button class="mback" data-mdemo>Demo</button></div>
    <p class="sm" style="margin-top:14px">Liga personal, no la compartas</p><h1 class="svt">${n?`Hola, ${esc(n)}.`:"Encuesta de engagement 2027"}</h1><p class="ps2" style="margin:0">Esta es tu encuesta de engagement 2027 en ${esc(EMP)}.</p>
    <ul class="mfacts"><li><b>${TOTQ()}</b>preguntas</li><li><b>12</b>minutos, más o menos</li><li><b>1</b>pregunta por pantalla</li></ul>
    <p style="font-size:16px;margin:0 0 14px">Si algo te interrumpe, tu avance se guarda y sigues donde te quedaste con la misma liga.</p>
    <div class="cfd">Es confidencial: ${esc(EMP)} solo ve resultados de grupos de 5 personas o más, nunca tu respuesta.</div>
    <div class="msvb"><button class="btn" data-mstart>${SV.a._ms?"Seguir donde me quedé":"Empezar"}</button></div></div>`;return}
  const L=mScreens();
  if(SV.a._ms==null){const k=L.findIndex(x=>x.si===SV.step-1);SV.a._ms=Math.max(0,k)}
  const i=Math.min(SV.a._ms,L.length-1),sc=L[i],s=SECS[sc.si],ok=mOk(sc),last=i===L.length-1;
  let body="";
  if(sc.k==="lk")body=`<h1 class="mq1">${esc(sc.q)}</h1><div class="mopts" role="radiogroup" aria-label="${esc(sc.q)}">${AGR.map((l,k)=>`<button class="mopt${SV.a[sc.id]===k+1?" on":""}" data-mopt="${k+1}" role="radio" aria-checked="${SV.a[sc.id]===k+1}"><b>${k+1}</b>${l}</button>`).join("")}</div>`;
  else if(sc.k==="emo"){
    if(!Array.isArray(SV.a.emo_ord)){const o=[...Array(20).keys()];for(let j=19;j>0;j--){const q=Math.floor(Math.random()*(j+1));[o[j],o[q]]=[o[q],o[j]]}SV.a.emo_ord=o;svSave()}
    const sel=SV.a.emo||[];
    body=`<h1 class="mq1">En tus últimas semanas de trabajo, ¿cómo te has sentido?</h1><p class="sm" style="margin:-10px 0 14px">Elige hasta tres palabras. No hay respuestas buenas ni malas.</p><div class="memg" role="group" aria-label="Palabras">${SV.a.emo_ord.map(k=>`<button class="emc${sel.includes(k)?" on":""}" data-emo="${k}" aria-pressed="${sel.includes(k)}"${!sel.includes(k)&&sel.length>=3?" disabled":""}>${PALABRAS[k]}</button>`).join("")}</div><p class="sm" id="emn" style="margin-top:12px">Elegiste ${sel.length} de 3.</p>`}
  else if(sc.k==="srv")body=`<p class="sm" style="margin:0">${esc(sc.area)}</p><h1 class="mq1">El equipo de ${esc(sc.t)}</h1><p class="sm" style="margin:-12px 0 6px">En los últimos tres meses.</p>${SRV_Q.map((q,j)=>`<div class="msq"><p>${esc(q)}</p><div class="mpills">${SRV.map((l,k)=>`<button class="mpill${SV.a[sc.id+"_"+j]===k+1?" on":""}" data-msrv="${sc.id}_${j}:${k+1}" aria-label="${l}" aria-pressed="${SV.a[sc.id+"_"+j]===k+1}"${SV.a[sc.id+"_na"]?" disabled":""}>${k+1}</button>`).join("")}</div><div class="mends"><span>1 · ${SRV[0]}</span><span>5 · ${SRV[4]}</span></div></div>`).join("")}<label class="mna"><input type="checkbox" data-mna="${sc.id}"${SV.a[sc.id+"_na"]?" checked":""}> No trabajé con este equipo en los últimos tres meses</label>`;
  else{const lab=sc.srv?srvLab(sc.srv[0],sc.srv[1]):sc.q;
    body=`${sc.sub?`<p class="msub">Sobre «${esc(sc.sub)}»</p>`:""}<h1 class="mq1">${esc(lab)}</h1><textarea id="${sc.id}" data-o="${sc.id}" maxlength="1500" rows="6" placeholder="Escribe aquí, tan breve como quieras">${esc(SV.a[sc.id]||"")}</textarea><details class="mlib"><summary>Quién ve lo que escribes</summary>${LIB()}</details>`}
  const pct=Math.round(100*i/L.length),nueva=i!==mLast;mLast=i;
  w.innerHTML=`<div class="msv${nueva?" nueva"+(mDir<0?" atras":""):""}"><div class="msvt"><button class="mback" data-mprev aria-label="Atrás">‹</button><div class="mprog" aria-hidden="true"><i style="width:${pct}%"></i></div><span class="mcnt">${i+1} de ${L.length}</span><button class="mback" data-mdemo>Demo</button></div>
  <p class="msec">${esc(s.t)}<span class="capa ${s.c}">${esc(CAPA[s.c])}</span></p>${body}
  <div class="msvb${last?" mlastb":""}">${last?'<p class="mlast"><b>Último paso.</b> Al enviar, tus respuestas quedan registradas y ya no podrás cambiarlas. Si quieres revisar algo, regresa con la flecha.</p>':""}${sc.k==="lk"&&(!ok||mAuto)?`<span class="sm">${mAuto?"✓ Respuesta guardada":"Toca una opción para seguir"}</span>`:`<button class="btn" data-mnext${ok?"":" disabled"}>${last?"Enviar mis respuestas":"Siguiente"}</button>`}</div></div>`;
};
function mSvDemo(){
  const s=SV.step>0?SECS[(mScreens()[SV.a._ms||0]||{si:0}).si]:null;
  msheet("Solo en el demo",`${s&&s.nota?`<p><b>${esc(CAPA[s.c])}.</b> ${esc(s.notaTxt||NOTA[s.c])}</p>`:`<p>Así ve la encuesta un colaborador desde su teléfono: una pregunta por pantalla, botones grandes y su avance guardado.</p>`}<p class="sm">Tus respuestas se quedan en este navegador.</p><div class="mlist"><button data-svr>Reiniciar la encuesta<span>›</span></button><button data-svb>${SES?"Volver al inicio del demo":"Volver a la bienvenida"}<span>›</span></button></div>`);
}

// ---- Toques ----
document.addEventListener("click",ev=>{
  const t=ev.target;if(!t.closest)return;
  if(t.closest("[data-mx]")){mclose();return}
  if(t.closest("[data-mtel]")){window.open(location.href,"op_tel","width=400,height=860");return}
  const mt=t.closest("[data-mt]");if(mt){const k=mt.dataset.mt;if(k==="mas"){mMas();return}mclose();ST.tab=k;history.replaceState(null,"","#"+k);render();window.scrollTo(0,0);return}
  if(t.closest("#mgrp")){if(ST.mode==="eq"){const s=$("#team");if(s){s.scrollIntoView({block:"center"});s.focus()}}else{$("#fl").classList.add("open");$("#fl").scrollTop=0}return}
  if(t.closest("#mmenu")){mDemoMenu();return}
  const mh=t.closest("[data-mhow]");if(mh){const k=mh.dataset.mhow;msheet("Cómo se lee esta pestaña",typeof HOW[k]==="function"?HOW[k]():HOW[k]);return}
  if(t.closest("[data-mmap]")){mMap();return}
  if(t.closest("#msh [data-mxv]")){setTimeout(()=>{$("#msh").querySelectorAll("[data-mxv]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mxv===ST.mxv));drawMx(cur())},0);return}
  const mg=t.closest("[data-mgo]");if(mg){ST.tab=mg.dataset.mgo;if(mg.dataset.macc!=null)ST.acc=+mg.dataset.macc;history.replaceState(null,"","#"+ST.tab);render();window.scrollTo(0,0);return}
  const mv=t.closest("[data-mview]");if(mv){mclose();(mv.dataset.mview==="org"?$("#m-org"):$("#m-eq")).click();return}
  if(t.closest("#msh [data-dv],#msh [data-guia],#msh [data-home],#msh [data-out],#msh [data-svr],#msh [data-svb]")){setTimeout(mclose,0);return}
  const op=t.closest("[data-mopt]");if(op){const sc=mScreens()[SV.a._ms||0];SV.a[sc.id]=+op.dataset.mopt;mAuto=true;svSave();svRender();clearTimeout(mT);mT=setTimeout(()=>mGo(1),650);return}
  const nx=t.closest("[data-mnext]");if(nx){if(!nx.disabled)mGo(1);return}
  if(t.closest("[data-mprev]")){clearTimeout(mT);mGo(-1);return}
  if(t.closest("[data-mstart]")){SV.step=Math.max(1,SV.step);if(SV.a._ms==null)SV.a._ms=0;svSave();svRender();svTop();return}
  if(t.closest("[data-mdemo]")){mSvDemo();return}
  const ms=t.closest("[data-msrv]");if(ms){if(ms.disabled)return;const[k,v]=ms.dataset.msrv.split(":");SV.a[k]=+v;svSave();svRender();return}
  if(t.closest("[data-fr]")){svRender();return}
  if(PH){const tp=t.closest("[data-tip]");if(tp&&!t.closest("#msh")){msheet("Detalle",`<p>${esc(tp.dataset.tip)}</p>`);return}}
});
document.addEventListener("change",e=>{const t=e.target;
  if(t.id==="mmet"){ST.mmet=+t.value;render();return}
  if(t.dataset&&t.dataset.mna){SV.a[t.dataset.mna+"_na"]=t.checked;svSave();svRender()}});
document.addEventListener("input",e=>{const t=e.target;if(!t.closest||!t.closest(".msv"))return;const b=$(".msv [data-mnext]");if(b)b.disabled=!mOk(mScreens()[SV.a._ms||0])});
mChrome();
// La «Guía» abre la guía web del demo, en la versión de la pantalla que se está usando
openGuide=function(){const u="guia/?v="+(PH?"cel":"pc"),w=window.open(u,"_blank");if(!w)location.href=u};
