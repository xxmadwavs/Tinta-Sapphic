/* ══ TINTA SAPPHIC · PARTE COMÚN ══
   Este archivo lo usan las tres partes de la web: el Inicio, «libros» y «mangas».
   En el Inicio lo pinta todo. En «libros» y «mangas» pone la misma cabecera, el mismo menú, el buscador, las cuentas y el modo claro/oscuro.
   NO escribe nada en ningún Supabase: solo consulta (salvo entrar, crear cuenta y salir). */
(()=>{
const BASE=new URL('.',document.currentScript.src).href, LIB=BASE+'libros/', GLP=BASE+'mangas/';
const SITIO=location.href.startsWith(LIB)?'libro':location.href.startsWith(GLP)?'comic':''; // '' = Inicio
const I=SITIO?BASE:'';
const CAB=`<header class="top">
  <a class="logo" href="${I||'./'}">Tinta <em>Sapphic</em></a>
  <nav class="nav" aria-label="Secciones" id="nav"></nav>
  <div class="bus" id="bus">
    <label class="sr" for="q">Buscar en libros e historias gráficas</label>
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg>
    <input id="q" name="ts-buscar" type="search" readonly data-lpignore="true" data-1p-ignore placeholder="Buscar libro, manga o autora" autocomplete="off" spellcheck="false">
    <div class="res" id="res" hidden></div>
  </div>
  <button type="button" class="ico" id="tema"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg></button>
  <div class="dd-yo" id="cuenta" style="position:relative"></div>
</header><dialog id="dlg" aria-labelledby="dlgT"></dialog>`;
let R=document; // donde vive la cabecera: en «libros» y «mangas» va aislada, para que sus estilos y los de la página no se mezclen
if(SITIO){
  const e=document.createElement('div'); e.id='tsCab'; document.body.prepend(e); R=e.attachShadow({mode:'open'});
  R.innerHTML=`<style>:host{display:contents}</style><style id="esp">.top,dialog{display:none!important}</style><link rel="stylesheet" href="${BASE}estilos.css?v=10"><style>.top{z-index:310}</style>${CAB}<dialog id="wr"></dialog>`;
  // la cabecera no se enseña hasta que llega su estilo; si falla, se vuelve a pedir
  const lista=()=>{ R.getElementById('esp')?.remove(); document.documentElement.classList.remove('monta'); };
  let veces=0; const pide=l=>{ l.onload=lista; l.onerror=()=>{ if(++veces>3) return lista(); const n=document.createElement('link'); n.rel='stylesheet'; n.href=BASE+'estilos.css?v=10&r='+Date.now(); pide(n); setTimeout(()=>l.replaceWith(n),400*veces); }; };
  pide(R.querySelector('link'));
}else document.getElementById('cab').outerHTML=CAB;
const SB_LIB=['https://fteitflirsmabcasmwij.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0ZWl0ZmxpcnNtYWJjYXNtd2lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxMjM3MzIsImV4cCI6MjA5MjY5OTczMn0.n46OnfB74J8DN_dcDgTc-UmhZYO5SnKUQ69Gz90ybbA'];
const SB_GLP=['https://zspzauuebkmrxqwzxuut.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzcHphdXVlYmttcnhxd3p4dXV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc5MTQyMTcsImV4cCI6MjA5MzQ5MDIxN30.bJpUwhZs2Z9-h8pzT1ZmzjOG4ldXRHR8i8n_mK8ZcWM'];

const $=id=>R.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const guarda=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }, lee=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const hoy=()=>new Date().toLocaleDateString('sv-SE');
const fecha=f=>new Date(String(f).slice(0,10)+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');

/* Todo se pasa a la misma forma: {id, tipo:'libro'|'comic', t, a, k, c, u, x, o} · x = +18 · o = la ficha original */
let L=[], C=[], posts=[], filtro=lee('ts_inicio_filtro')||'todo';
if(!['todo','libro','comic'].includes(filtro)) filtro='todo';
const ve=t=>filtro==='todo'||filtro===t;
const libro=b=>({id:String(b.id),tipo:'libro',t:b.title||'Sin título',a:(b.authors||(b.author?[b.author]:[])).join(', '),k:'Libro',c:b.cover||'',u:LIB+'#libro/'+encodeURIComponent(b.id),x:false,o:b});
const comic=e=>({id:String(e.id),tipo:'comic',t:e.titulo||'Sin título',a:[].concat(e.autor||[]).join(', '),k:!e.seccion||e.seccion==='Sin Clasificación'?'Historia gráfica':e.seccion,c:e.imagen||'',u:GLP+'?manga='+encodeURIComponent(e.id),x:!!e.adult,o:e});

/* Portada: si falla, se prueba por un proxy de imágenes (como en GL Panels) y, si tampoco, queda el título */
function cov(i,perezosa=true){
  return `<span class="cov">${i.c?`<img src="${esc(i.c)}" alt="" data-t="${esc(i.t)}" referrerpolicy="no-referrer"${perezosa?' loading="lazy"':''} decoding="async">`:`<span class="sin" aria-hidden="true">${esc(i.t)}</span>`}${i.x?'<span class="m18">+18</span>':''}</span>`;
}
// al pulsar una obra se recuerdan su portada y su título, para enseñarlos al momento en la página siguiente
document.addEventListener('click',e=>{
  const a=e.composedPath().find(n=>n.tagName==='A'&&/#libro\/|[?&]manga=/.test(n.href||'')); if(!a||SITIO&&!R.contains(a)) return;
  const i=[...L,...C].find(x=>x.u===a.href); if(i) try{ sessionStorage.setItem('ts_ir',JSON.stringify({u:i.u,t:i.t,c:i.c})); }catch(x){}
},true);
R.addEventListener('error',e=>{
  const im=e.target; if(im.tagName!=='IMG'||!('t' in im.dataset||'wi' in im.dataset)) return;
  if(/^https?:/.test(im.src)&&!im.dataset.p){ im.dataset.p=1; im.src='https://wsrv.nl/?w=400&output=webp&url='+encodeURIComponent(im.src); return; }
  if('wi' in im.dataset){ im.remove(); return; }
  const s=document.createElement('span'); s.className='sin'; s.setAttribute('aria-hidden','true'); s.textContent=im.dataset.t; im.replaceWith(s);
},true);
const PO=window.tsPortadas||(window.tsPortadas=(function(u){ // portadas que van aparte: en books_data.json pone «portada:ID» y la imagen está en portadas.json
  var H='data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%202%203%22%3E%3Cdesc%3E', F='%3C/desc%3E%3C/svg%3E', v=null, p=null, esp=[], av=[];
  function trae(){ return p||(p=fetch(u,{cache:'no-cache'}).then(function(r){ return r.ok?r.json():{}; }).catch(function(){ return {}; }).then(function(d){
    v=d; esp.forEach(function(x){ x[0].cover=v[x[1]]||''; }); esp=[]; av.forEach(function(f){ f(); }); })); }
  return { prepara:function(l){ l.forEach(function(b){ if(!/^portada:/.test(b.cover||'')) return; var id=b.cover.slice(8); if(v) b.cover=v[id]||''; else { b.cover=H+encodeURIComponent(id)+F; esp.push([b,id]); } }); return l; },
    mira:function(r){ r.addEventListener('load',function(e){ var i=e.target, s=i.tagName==='IMG'&&i.getAttribute('src'); if(!s||s.indexOf(H)) return;
      trae().then(function(){ if(i.getAttribute('src')===s) i.src=v[decodeURIComponent(s.slice(H.length,-F.length))]||'data:,'; }); },true); },
    alLlegar:function(f){ av.push(f); } };
})(LIB+'portadas.json')); PO.mira(R);
const tarjeta=(i,d)=>`<a class="it" href="${esc(i.u)}">${cov(i)}<span><strong>${esc(i.t)}</strong><small>${esc(d||i.k)}</small></span></a>`;

/* ── Menús ── */
const SEC_L=[['Libros Thais','thais'],['Libros Occidentales','other'],['Libros en Español','spanish'],['Baihee','baihee'],['Asiáticas','asian'],['Africanas','african'],['Wattpad','wattpad']];
const SEC_C=['Manhwa','Manga','Manhua','Webtoon','Cómic','Novela Gráfica'];
const COM=[['Clubes de lectura',[[LIB,'?tab=safi','SafiClub'],[LIB,'?tab=thaiclub','Thai Club'],[GLP,'?sec=ink_club','Ink Club']]],
  ['Recomendaciones',[[LIB,'?tab=canal','Del canal'],[LIB,'?tab=myrec','Mis recomendaciones']]],
  ['Rankings',[[LIB,'?tab=top10','Top 10 Thais'],[GLP,'?sec=all&ir=top10','Top 10 historias gráficas'],[GLP,'?sec=all&sort=rating','Historias más valoradas'],[GLP,'?sec=all&sort=spicy','Historias más spicy']]],
  ['Juegos',[[LIB,'?tab=bingo','Bingo'],[LIB,'?tab=ruleta','Ruleta de libros'],[GLP,'?sec=all&ir=ruleta','Ruleta de historias']]]];
const gru=(t,h)=>`<button type="button" class="gr" aria-expanded="false">${t}</button><div class="sub" hidden>${h}</div>`;
const enl=(b,q,t)=>`<a href="${b}${esc(q)}">${esc(t)}</a>`;
const ic=d=>`<svg width="20" height="20" class="mi" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; // iconos de la barra del móvil
$('nav').innerHTML=`<a href="${I||'./'}"${SITIO?'':' aria-current="page"'}>${ic("M4 11.5 12 4l8 7.5M6 10.3V20h12v-9.7")}Inicio</a><button type="button" class="mo" data-buscar>${ic("M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5 20 20")}Buscar</button><a class="pc" href="${I}#explorar">Explorar</a>
  <div class="dd"><button type="button" aria-expanded="false">${ic("M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z")}Categorías</button><div class="pan" hidden>${gru('Libros',enl(LIB,'?section=all','Todos los libros')+SEC_L.map(([t,s])=>enl(LIB,'?section='+s,t)).join(''))}${gru('Historias gráficas',enl(GLP,'?sec=all','Todas las historias')+SEC_C.map(s=>enl(GLP,'?sec='+encodeURIComponent(s),s)).join('')+enl(LIB,'?tab=pantalla&de=historias','Con anime, serie o película'))}${gru('En el radar',enl(LIB,'?section=radar&sub=proximos','Próximos lanzamientos')+enl(LIB,'?section=radar&sub=thai','Libros GL Thai')+enl(LIB,'?section=radar&sub=otras','Otros libros')+'<a href="'+I+'#radar">Historias gráficas</a>')}${enl(LIB,'?tab=pantalla','Del libro a la pantalla')}</div></div>
  <a class="pc" href="${LIB}?tab=myrec">Recomendaciones</a>
  <div class="dd"><button type="button" aria-expanded="false">${ic("M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM4.5 20c.6-4 3.4-6 7.5-6s6.9 2 7.5 6")}Comunidad</button><div class="pan der" hidden>${COM.map(([t,v])=>gru(t,v.map(x=>enl(...x)).join(''))).join('')}${enl(LIB,'?tab=solicitudes','Solicitudes')}<button type="button" data-app data-instalar hidden>Instalar la app</button></div></div>`;
R.querySelectorAll('[data-l]').forEach(a=>a.href=LIB+a.dataset.l);
R.querySelectorAll('[data-g]').forEach(a=>a.href=GLP+a.dataset.g);
const cierra=menos=>R.querySelectorAll('.pan').forEach(p=>{ if(p!==menos&&!p.hidden){ p.hidden=true; p.previousElementSibling.setAttribute('aria-expanded','false'); } });

/* ── Tema ── */
function pintaTema(){
  const n=document.documentElement.classList.contains('noche');
  $('tema').setAttribute('aria-label',n?'Cambiar a modo claro':'Cambiar a modo oscuro'); $('tema').title=n?'Modo claro':'Modo oscuro';
  document.querySelector('meta[name=theme-color]').content=n?'#111118':'#FBF3F0';
}
$('tema').onclick=()=>{ guarda('ts_tema',document.documentElement.classList.toggle('noche')?'oscuro':'claro'); pintaTema(); };

/* ── Cuentas: son dos Supabase. Se entra una vez y se prueba en los dos; la sesión vale también en cada web ── */
const cu={libro:{base:LIB,nombre:'libros',est:'?myshelf=all'},comic:{base:GLP,nombre:'historias gráficas',est:'?view=shelf&tab=all'}};
const suya=typeof sb!=='undefined'?sb:null; // la conexión que ya tiene abierta la página de libros o la de historias
if(window.supabase){ cu.libro.sb=SITIO==='libro'&&suya||supabase.createClient(...SB_LIB); cu.comic.sb=SITIO==='comic'&&suya||supabase.createClient(...SB_GLP); }
const nombre=u=>(u.user_metadata&&(u.user_metadata.telegram_username||u.user_metadata.telegram))||(u.email||'?').split('@')[0];
function pintaCuenta(){
  const d=[cu.libro,cu.comic].filter(x=>x.user);
  if(!d.length){ $('cuenta').innerHTML='<button type="button" class="cta" data-entrar>Entrar</button>'; return; }
  const n=nombre(d[0].user).replace(/^@/,'');
  const l=cu.libro.user, c=cu.comic.user, par=(t,a,b)=>`<div class="par"><span>${t}</span>${a}${b}</div>`, L_=(q,t)=>l?enl(LIB,q,t):'', C_=(q,t)=>c?enl(GLP,q,t):'';
  $('cuenta').innerHTML=`<button type="button" class="yo" aria-expanded="false" aria-label="Mi cuenta: ${esc(n)}">${esc(n.slice(0,2))}</button><div class="pan der" hidden>
  <div class="quien"><span aria-hidden="true">${esc(n.slice(0,2))}</span><div><strong>@${esc(n)}</strong><small>${esc(d[0].user.email||'')}</small></div></div>
  ${gru('Mi lectura',par('Mi estantería',L_('?myshelf=all','Libros'),C_('?view=shelf&tab=all','Historias'))+'<a href="'+I+'#calendario">Calendario</a><button type="button" id="wraM" data-wrapped hidden></button>'+L_('?view=anio','Mi año sapphic')+L_('?view=recorrido','Mi recorrido sapphic'))}
  ${gru('Mi progreso',par('Mis logros',L_('?view=logros','Libros'),C_('?panel=logros','Historias'))+L_('?view=stats','Mis estadísticas')+L_('?view=mundo','Mi mundo sapphic')+L_('?view=cartas','Cartas de autora'))}
  ${faltan().map(x=>`<button type="button" data-entrar>Entrar en ${x.nombre}</button>`).join('')}<button type="button" data-datos>Ajustes de cuenta</button><button type="button" data-salir>Cerrar sesión</button></div>`;
  pintaWrapped();
}
const faltan=()=>[cu.libro,cu.comic].filter(x=>x.sb&&!x.user), nombres=v=>v.map(x=>x.nombre).join(' y ');
let paso=null; // solo mientras la ventana está abierta: correo y contraseña con los que se acaba de entrar en una de las dos
function entrar(crea,correo,msg){
  const f=faltan(), ya=[cu.libro,cu.comic].find(x=>x.user), una=f.length===1; if(!f.length){ if(ya) $('dlg').close(); else abre('<h2 id="dlgT">Entrar</h2><p class="tx">Ahora mismo no se puede entrar: no ha cargado la conexión con las cuentas. Recarga la página y, si sigue igual, revisa si algún bloqueador la está parando.</p>'); return; }
  correo=correo||(ya&&ya.user.email)||'';
  const tg=ya?nombre(ya.user).replace(/^@/,''):'', titulo=(crea?'Crear cuenta':'Entrar')+(una?' en '+f[0].nombre:'');
  abre(`<h2 id="dlgT">${titulo}</h2><p class="tx">${una?(crea?'Solo te falta esta cuenta. Puedes usar la misma contraseña que en la otra.':'Escribe la contraseña que usas en '+f[0].nombre+'.'):crea?'Con un solo registro podrás guardar tus libros y tus historias gráficas.':'Entra una vez y te vale para los libros y para las historias gráficas.'}</p>
  <form class="fo" id="fo" data-crea="${crea?1:''}"${paso?' data-sabe="1"':''}>
    <label>Correo<input name="correo" type="email" autocomplete="email" required value="${esc(paso&&paso.otro&&!crea?'':correo)}"></label>
    ${crea?`<label>Usuario de Telegram<input name="tg" autocomplete="off" autocapitalize="none" spellcheck="false" required minlength="3" value="${esc(tg)}"></label>`:''}
    <label>Contraseña<input name="pass" type="password" autocomplete="${crea?'new':'current'}-password" required minlength="6"></label>
    ${paso&&paso.sabe&&una&&!crea?`<label class="ch"><input type="checkbox" name="igual"><span>Poner también en ${f[0].nombre} la contraseña de ${ya.nombre}, para escribir solo una la próxima vez</span></label>`:''}
    <p class="msg" id="foM" role="alert">${esc(msg||'')}</p>
    <button class="cta">${titulo}</button>
    <p class="ay">${crea?'¿Ya tienes cuenta? <button type="button" class="lk" data-modo="">Entrar</button>':`¿No tienes cuenta? <button type="button" class="lk" data-modo="1">Crear cuenta</button><br>¿Has olvidado la contraseña? Cámbiala en ${f.map(x=>`<a class="lk" href="${x.base}?${x===cu.libro?'section':'sec'}=all&recuperar=1">${x.nombre}</a>`).join(' o en ')}.`}</p>
  </form>`);
  $('fo').onsubmit=envia; $('fo')[$('fo').correo.value?(crea&&!tg?'tg':'pass'):'correo'].focus();
}
/* Ha entrado en una web y en la otra no: se pregunta antes de crear nada, por si allí usa otro correo u otra contraseña */
function falta1(x){
  const ya=x===cu.libro?cu.comic:cu.libro;
  abre(`<h2 id="dlgT">Ya estás en ${ya.nombre}</h2><p class="tx">En ${x.nombre} no hemos podido entrar con esos datos. ¿Tenías cuenta allí?</p>
  <div class="fo"><button type="button" class="cta" data-crea1>No, créamela con estos datos</button><button type="button" class="cta sec" data-otra>Sí, con otra contraseña u otro correo</button><p class="msg" id="foM" role="alert"></p><p class="ay">Si la creas, será con el correo y la contraseña que acabas de escribir. Si cierras esta ventana, puedes hacerlo otro día desde tu cuenta.</p></div>`);
}
async function crea1(b){
  const x=faltan()[0], ya=[cu.libro,cu.comic].find(k=>k.user); if(!x||!ya||!paso) return;
  const {email,password}=paso, tg=nombre(ya.user).replace(/^@/,''), tx=b.textContent, pon=t=>{ const m=$('foM'); if(m) m.textContent=t; }; b.disabled=true; b.textContent='Un momento…'; pon('');
  const r=await alta(x,email,password,tg); b.disabled=false; b.textContent=tx;
  if(x.user){ pintaCuenta(); pintaRecorrido(); lecturas(x); }
  if(!$('dlg').open||!b.isConnected) return;
  if(x.user||r.correo) abre(`<h2 id="dlgT">${x.user?'Ya tienes cuenta en las dos':'Revisa tu correo'}</h2><p class="tx">${x.user?`Hemos creado tu cuenta de ${x.nombre} ${paso.sabe?`con el mismo correo y la misma contraseña que en ${ya.nombre}. Desde ahora entras en las dos a la vez.`:'con el correo y la contraseña que acabas de escribir.'}`:`Te ha llegado un correo de ${x.nombre}. Pulsa el enlace para confirmar tu cuenta y después vuelve aquí para entrar.`}</p><div class="op"><button type="button" class="cta" data-cerrar>Entendido</button></div>`);
  else if(r.ya){ paso.otro=false; entrar(false,email,`Sí tenías cuenta en ${x.nombre} con este correo, pero con otra contraseña. Escríbela aquí.`); }
  else pon('No se ha podido crear: '+r.e+'.');
}
/* ¿Se puede crear una cuenta con ese correo? Lo decide la lista de Supabase. Si no contesta, se sigue: la base de datos lo vuelve a mirar */
const NOCORREO='Con ese email no se puede crear la cuenta. Usa el tuyo de siempre (Gmail, Outlook, Hotmail, iCloud, Yahoo…). Si es tu email de verdad y no te deja, escríbenos por Telegram.';
window.TSCorreo=async(sb,email)=>{ try{ const {data,error}=await sb.rpc('correo_permitido',{p_correo:email}); return !error&&data===false?NOCORREO:''; }catch(e){ return ''; } };
async function alta(x,email,password,tg){ // crea la cuenta en una web; si ese correo ya la tenía, prueba a entrar
  try{
    let q=await x.sb.auth.signUp({email,password,options:{data:x===cu.libro?{telegram_username:tg}:{telegram:tg}}});
    const ya=q.error?/already/i.test(q.error.message):!q.data.session&&q.data.user&&(q.data.user.identities||[]).length===0;
    if(ya){ q=await x.sb.auth.signInWithPassword({email,password}); if(q.error&&/invalid login/i.test(q.error.message)) return {x,ya:true,e:'ese correo ya tiene cuenta, pero con otra contraseña'}; }
    else if(!q.error&&!q.data.session) return {x,correo:true};
    if(q.error) return {x,e:motivo(q.error.message)};
    x.user=q.data.user; entro=true; return {x};
  }catch(e){ return {x,e:motivo(String(e&&e.message||e))}; }
}
const motivo=e=>/database error saving/i.test(e)?'ese email no vale; usa el tuyo de siempre':/not confirmed/i.test(e)?'falta confirmar el correo: pulsa el enlace que te llegó al registrarte':/rate|too many|security purposes/i.test(e)?'demasiados intentos seguidos; espera un minuto':/fetch|network|load failed/i.test(e)?'no hay conexión con la web':/invalid login/i.test(e)?'el correo o la contraseña no coinciden, o no tienes cuenta ahí':/password/i.test(e)?'no ha aceptado esa contraseña; prueba una más larga':'ha dado un error ('+e+')';
async function envia(ev){
  ev.preventDefault();
  const fo=ev.target, bt=fo.querySelector('.cta'), crea=!!fo.dataset.crea, email=fo.correo.value.trim(), password=fo.pass.value, tg=crea?fo.tg.value.trim().replace(/^@/,''):'';
  if(crea&&!TG_VALE.test(tg)){ $('foM').textContent=TG_MAL; fo.tg.focus(); return; }
  const f=faltan(), tx=bt.textContent; bt.disabled=true; bt.textContent='Un momento…'; $('foM').textContent='';
  if(crea){
    const no=(await Promise.all(f.map(x=>TSCorreo(x.sb,email)))).find(Boolean);
    if(no){ bt.disabled=false; bt.textContent=tx; $('foM').textContent=no; fo.correo.focus(); return; }
  }
  const una=f.length===1, igualar=!!(fo.igual&&fo.igual.checked);
  const r=await Promise.all(f.map(async x=>{
    if(crea) return alta(x,email,password,tg);
    try{
      const q=await x.sb.auth.signInWithPassword({email,password}); if(q.error) return {x,e:motivo(q.error.message),no:/invalid login/i.test(q.error.message)};
      if(igualar&&paso&&paso.password!==password){ const u=await x.sb.auth.updateUser({password:paso.password}).catch(e=>({error:e})); if(u.error) q.aviso=true; }
      x.user=q.data.user; entro=true; return {x,aviso:q.aviso};
    }catch(e){ return {x,e:motivo(String(e&&e.message||e))}; }
  }));
  const bien=r.filter(k=>k.x.user), mal=r.filter(k=>k.e), con=r.filter(k=>k.correo);
  if(bien.length){ pintaCuenta(); pintaRecorrido(); bien.forEach(k=>lecturas(k.x)); }
  if(!$('dlg').open||!fo.isConnected) return; // ha cerrado la ventana mientras tanto
  bt.disabled=false; bt.textContent=tx;
  const igual=mal.length>1&&mal.every(k=>k.e===mal[0].e);
  const ma=igual?(/^el correo o/.test(mal[0].e)?'El correo o la contraseña no coinciden, o todavía no tienes cuenta.':'No se ha podido: '+mal[0].e+'.'):mal.map(k=>`${k.x.nombre}: ${k.e}.`).join(' ');
  if(con.length) abre(`<h2 id="dlgT">Revisa tu correo</h2><p class="tx">Te ${con.length>1?'han llegado dos correos, uno de cada web':'ha llegado un correo de '+con[0].x.nombre}. Pulsa el enlace ${con.length>1?'de los dos ':''}para confirmar tu cuenta y después vuelve aquí para entrar.${bien.length?`\nEn ${nombres(bien.map(k=>k.x))} ya has entrado.`:''}${ma?'\n'+esc(ma):''}</p><div class="op"><button type="button" class="cta" data-cerrar>Entendido</button></div>`);
  else if(!mal.length){
    if(igualar) abre(`<h2 id="dlgT">Ya estás en las dos</h2><p class="tx">${bien[0].aviso?`No se ha podido cambiar la contraseña de ${bien[0].x.nombre}, así que sigue siendo la de antes. Puedes cambiarla en «Entrar», con «¿Has olvidado la contraseña?».`:'Desde ahora tienes la misma contraseña en las dos.'}</p><div class="op"><button type="button" class="cta" data-cerrar>Entendido</button></div>`);
    else $('dlg').close();
  }
  else if(!crea&&mal.length===1&&mal[0].no&&!fo.dataset.sabe){ paso={email,password,sabe:!una}; falta1(mal[0].x); }
  else if(bien.length) entrar(false,email,`Ya has entrado en ${nombres(bien.map(k=>k.x))}. ${ma}`);
  else { $('foM').textContent=ma; fo.pass.select(); }
}
const lecturas=x=>SITIO?0:cargaLecturas(x,x===cu.libro?'libro':'comic').then(()=>{ pintaRecorrido(); pintaWrapped(); pintaCal(); });
/* ── Ajustes de cuenta: cambia el usuario de Telegram y el correo en las dos webs a la vez ── */
const TG_VALE=/^[A-Za-z][A-Za-z0-9_]{3,31}$/, TG_MAL='Escribe tu usuario de Telegram tal como sale en tu perfil, sin espacios ni tildes. Tiene que empezar por letra y llevar al menos 4 caracteres.';
const dentro=()=>[cu.libro,cu.comic].filter(x=>x.user);
function datos(){
  const d=dentro(); if(!d.length){ entrar(); return; }
  const f=faltan(), tg=nombre(d[0].user).replace(/^@/,'');
  abre(`<h2 id="dlgT">Ajustes de cuenta</h2><p class="tx">${d.length>1?'Lo que cambies aquí cambia en libros y en historias gráficas.':`Cambiará solo en ${d[0].nombre}.${f.length?` Para cambiarlo también en ${nombres(f)}, entra antes en esa cuenta.`:''}`}</p>
  <form class="fo" id="daT" style="width:100%"><label>Usuario de Telegram<input name="tg" autocomplete="off" autocapitalize="none" spellcheck="false" required maxlength="33" value="${esc(tg)}"></label>
    <p class="msg" role="alert"></p><button class="cta">Guardar usuario</button></form>
  <form class="fo" id="daC" style="width:100%;margin-top:22px;padding-top:20px;border-top:1px solid var(--b)"><p class="tx" id="daA" style="margin:0"></p>
    <label>Correo nuevo<input name="correo" type="email" autocomplete="email" required></label>
    <label>Tu contraseña<input name="pass" type="password" autocomplete="current-password" required></label>
    <p class="msg" role="alert"></p><button class="cta">Cambiar correo</button>
    ${cu.libro.user?`<p class="ay"><a class="lk" href="${LIB}?view=cuenta">Cambiar la contraseña de libros o importar lecturas</a></p>`:''}</form>`);
  daCorreos(); $('daT').onsubmit=daUsuario; $('daC').onsubmit=daCorreo; $('daT').tg.focus();
  d.forEach(async x=>{ try{ const {data}=await x.sb.auth.getUser(); if(data&&data.user&&x.user){ x.user=data.user; if($('daA')) daCorreos(); } }catch(e){} }); // por si se acaba de confirmar un correo nuevo
}
function daCorreos(){
  const d=dentro(), v=[...new Set(d.map(x=>x.user.email))], p=d.filter(x=>x.user.new_email);
  $('daA').textContent=(v.length>1?d.map(x=>`Correo en ${x.nombre}: ${x.user.email}`).join('\n'):'Tu correo: '+v[0])+(p.length?`\nFalta confirmar ${p[0].user.new_email} en ${nombres(p)}: pulsa el enlace que te ha llegado.`:'');
}
const daBoton=(fo,si)=>{ const b=fo.querySelector('.cta'); if(si){ b.dataset.t=b.textContent; b.textContent='Un momento…'; } else b.textContent=b.dataset.t; b.disabled=si; };
async function daUsuario(ev){
  ev.preventDefault(); const fo=ev.target, m=fo.querySelector('.msg'), tg=fo.tg.value.trim().replace(/^(https?:\/\/)?(t\.me\/|@)/i,'');
  if(!TG_VALE.test(tg)){ m.textContent=TG_MAL; fo.tg.focus(); return; }
  const d=dentro().filter(x=>nombre(x.user).replace(/^@/,'')!==tg); if(!d.length){ m.textContent='Ese ya es tu usuario.'; return; }
  m.textContent=''; daBoton(fo,true); const mal=[];
  await Promise.all(d.map(async x=>{ try{ const q=await x.sb.auth.updateUser({data:x===cu.libro?{telegram_username:tg}:{telegram:tg}}); if(q.error) throw q.error; x.user=q.data.user; entro=true; }catch(e){ mal.push(`En ${x.nombre} no se ha podido: ${motivo(String(e&&e.message||e))}.`); } }));
  pintaCuenta(); if(!fo.isConnected) return; daBoton(fo,false); fo.tg.value=tg;
  m.textContent=mal.length?mal.join(' '):`Guardado. Ahora tu usuario es @${tg}.`;
}
async function daCorreo(ev){
  ev.preventDefault(); const fo=ev.target, m=fo.querySelector('.msg'), nuevo=fo.correo.value.trim().toLowerCase(), password=fo.pass.value;
  const d=dentro().filter(x=>(x.user.email||'').toLowerCase()!==nuevo&&(x.user.new_email||'').toLowerCase()!==nuevo); if(!d.length){ m.textContent='Ese ya es tu correo, o está pendiente de confirmar.'; return; }
  m.textContent=''; daBoton(fo,true);
  const no=(await Promise.all(d.map(x=>TSCorreo(x.sb,nuevo)))).find(Boolean);
  if(no){ daBoton(fo,false); m.textContent=no.replace('crear la cuenta','cambiar'); fo.correo.focus(); return; }
  const r=await Promise.all(d.map(async x=>{
    try{
      const q=await x.sb.auth.signInWithPassword({email:x.user.email,password}); if(q.error) return {x,clave:/invalid login/i.test(q.error.message),e:motivo(q.error.message)};
      const u=await x.sb.auth.updateUser({email:nuevo}); if(u.error) return {x,e:/already|registered|exists/i.test(u.error.message)?'ese correo ya lo usa otra cuenta':motivo(u.error.message)};
      x.user=u.data.user; entro=true; return {x,espera:!!u.data.user.new_email};
    }catch(e){ return {x,e:motivo(String(e&&e.message||e))}; }
  }));
  pintaCuenta(); if(!fo.isConnected) return; daBoton(fo,false); daCorreos();
  const bien=r.filter(k=>!k.e), mal=r.filter(k=>k.e), esp=dentro().filter(x=>(x.user.new_email||'').toLowerCase()===nuevo);
  if(mal.length){
    const c=mal.filter(k=>k.clave);
    m.textContent=(bien.length?`En ${nombres(bien.map(k=>k.x))} ya está${esp.length?': confirma el correo que te ha llegado':''}. `:'')+(c.length?(c.length===r.length?'La contraseña no es correcta.':`En ${nombres(c.map(k=>k.x))} tienes otra contraseña: escríbela aquí y vuelve a pulsar.`):'')+mal.filter(k=>!k.clave).map(k=>` En ${k.x.nombre} no se ha podido: ${k.e}.`).join('');
    if(c.length){ fo.pass.value=''; fo.pass.focus(); } return;
  }
  abre(esp.length?`<h2 id="dlgT">Revisa tu correo</h2><p class="tx">Te ${esp.length>1?'hemos mandado dos correos, uno de cada web,':'hemos mandado un correo'} a ${esc(nuevo)}. Pulsa ${esp.length>1?'el enlace de los dos':'el enlace'} para terminar el cambio. Hasta entonces sigues entrando con el de antes. Si también te llega un correo a la dirección de antes, pulsa su enlace.\n\nSi no te llega, mira en spam.</p><div class="fo"><button type="button" class="cta" data-cerrar>Entendido</button></div>`
    :`<h2 id="dlgT">Correo cambiado</h2><p class="tx">Desde ahora entras con ${esc(nuevo)}. La contraseña es la de siempre.</p><div class="fo"><button type="button" class="cta" data-cerrar>Entendido</button></div>`);
}
window.TSDatos=datos;
async function salir(){
  await Promise.all([cu.libro,cu.comic].filter(x=>x.user).map(async x=>{ try{ localStorage.removeItem('ts_rec'); }catch(e){} try{ await x.sb.auth.signOut({scope:'local'}); }catch(e){ console.warn('['+x.nombre+'] salir',e); } x.user=null; x.lec=null; }));
  if(SITIO){ location.reload(); return; }
  pintaCuenta(); pinta();
}
function abre(h){
  $('dlg').innerHTML='<button type="button" class="ico cerrar" data-cerrar aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="dl">'+h+'</div>';
  if(!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop=0;
}

let entro=false; // en «libros» y «mangas», al entrar se recarga para que la página cargue sus datos
$('dlg').addEventListener('close',()=>{ paso=null; if(SITIO&&entro) location.reload(); });

/* ── Lecturas (solo consulta) ── */
async function filas(sb,tabla,cols,uid,orden){ // de 1000 en 1000, que es el tope de Supabase
  let r=[];
  for(let i=0;;i+=1000){
    const {data,error}=await sb.from(tabla).select(cols).eq('user_id',uid).order(orden).range(i,i+999);
    if(error) throw error; r=r.concat(data); if(data.length<1000) return r;
  }
}
const dia10=v=>(/^\d{4}-\d\d-\d\d/.exec(v||'')||[''])[0];
/* Mismas reglas que el calendario de La Estantería: día de inicio, día de fin y días con «Sí leí» en el diario. Un «No leí» quita el libro de ese día */
function calLibros(st,lg,di){
  const est={}; st.forEach(r=>est[r.book_id]=r.status); const no=new Set(di.filter(r=>!r.did_read).map(r=>r.book_id+'|'+r.read_date)), r=[];
  const pon=(id,d,q,o)=>{ if(d&&est[id]&&!no.has(id+'|'+d)) r.push({id:String(id),d,q,...o}); }, exacto=p=>p!=='month'&&p!=='year';
  lg.forEach(e=>{ if(!e.read_at&&est[e.book_id]!=='reading') return; if(exacto(e.started_precision)) pon(e.book_id,dia10(e.started_at),'ini'); if(e.read_at&&exacto(e.read_precision)) pon(e.book_id,dia10(e.read_at),'fin'); });
  di.forEach(e=>{ if(e.did_read) pon(e.book_id,dia10(e.read_date),'dia',{p:e.last_page!=null?'Página '+e.last_page:e.progress_pct!=null?num(e.progress_pct)+' %':''}); });
  return r;
}
async function cargaLecturas(x,tipo){
  x.lec=null; x.err=false; const u=x.user&&x.user.id; if(!u) return;
  try{
    let lec;
    if(tipo==='libro'){
      const [st,lg,di,nx]=await Promise.all([filas(x.sb,'reading_status','book_id,status',u,'book_id'),filas(x.sb,'reading_log','book_id,started_at,read_at,started_precision,read_precision',u,'id'),
        filas(x.sb,'reading_diary','book_id,read_date,did_read,last_page,total_pages,progress_pct',u,'id').catch(()=>[]),x.sb.from('next_read').select('book_id').eq('user_id',u).maybeSingle()]);
      const dia={}; di.forEach(r=>{ const k=String(r.book_id); (dia[k]=dia[k]||[]).push(r); });
      Object.values(dia).forEach(v=>v.sort((a,b)=>b.read_date<a.read_date?-1:1));
      let ant=null; lg.forEach(r=>{ if(r.read_at){ const f=String(r.read_at).slice(0,10); if(!ant||f>ant.f) ant={id:String(r.book_id),f}; } });
      lec={ley:st.filter(r=>r.status==='reading').map(r=>({id:String(r.book_id),dia:dia[r.book_id]||[]})),ant,sig:nx.data?String(nx.data.book_id):(nx.error?lee('tsNextRead_'+u):''),quiere:new Set(st.filter(r=>r.status==='want').map(r=>String(r.book_id)))};
      lec.cal=calLibros(st,lg,di);
      lec.anio=lg.some(r=>String(r.read_at||'').startsWith(anioWr()));
    }else{
      const st=await filas(x.sb,'reading_status','book_id,status,start_date,end_date',u,'book_id');
      let ant=null; st.forEach(r=>{ if(r.status==='read'&&r.end_date&&(!ant||r.end_date>ant.f)) ant={id:String(r.book_id),f:r.end_date}; });
      lec={ley:st.filter(r=>r.status==='reading').map(r=>({id:String(r.book_id),ini:r.start_date})),ant,sig:lee('glNextRead_'+u)||'',quiere:new Set(st.filter(r=>r.status==='want').map(r=>String(r.book_id))),anio:st.some(r=>r.status==='read'&&String(r.end_date||'').startsWith(anioWr())),
        cal:st.flatMap(r=>/^(reading|read)$/.test(r.status)?[{id:String(r.book_id),d:dia10(r.start_date),q:'ini'},{id:String(r.book_id),d:r.status==='read'?dia10(r.end_date):'',q:'fin'}]:[]).filter(e=>e.d)};
    }
    if(x.user&&x.user.id===u) x.lec=lec;
  }catch(e){ console.warn('['+x.nombre+'] no se han podido leer las lecturas',e); x.err=true; }
}
const busca=(tipo,id)=>(tipo==='libro'?L:C).find(i=>i.id===String(id));
const num=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:1});
function progreso(i,r){
  if(i.tipo==='comic') return `<p>${r.ini?'Desde el '+fecha(r.ini):'Leyendo'}</p>`;
  const p=r.dia.find(d=>d.did_read&&(d.last_page!=null||d.progress_pct!=null));
  if(!p) return '<p>Sin progreso registrado</p><div class="bar"></div>';
  const tot=p.total_pages||(r.dia.find(d=>d.total_pages)||{}).total_pages||parseInt(i.o.pages,10)||0;
  const pc=p.progress_pct!=null?Number(p.progress_pct):p.last_page&&tot>=p.last_page?p.last_page/tot*100:null;
  return `<p>${pc!=null?`<strong>${num(pc)} %</strong> &nbsp;`:''}${p.last_page!=null?'p. '+p.last_page+(tot?' de '+tot:'')+' &nbsp;':''}${fecha(p.read_date)}</p><div class="bar"><i style="width:${Math.max(0,Math.min(100,pc||0))}%"></i></div>`;
}
/* Copia de «Tu recorrido» en este navegador, por cuenta y filtro: se enseña mientras llegan los datos. Solo vale si la sesión de esa cuenta sigue abierta */
let recH='';
const ponRec=h=>{ if(h!==recH){ recH=h; $('rec').innerHTML=h; } };
const recU=()=>[cu.libro,cu.comic].map(x=>x.user?x.user.id:'').join('|');
function recCopia(){
  try{
    const g=JSON.parse(lee('ts_rec')); if(!g||!g.h[filtro]) return '';
    if(sesiones) return g.u===recU()?g.h[filtro]:'';
    return g.u.split('|').every((id,n)=>!id||(lee('sb-'+new URL([SB_LIB,SB_GLP][n][0]).hostname.split('.')[0]+'-auth-token')||'').includes(id))?g.h[filtro]:'';
  }catch(e){ return ''; }
}
function recGuarda(h){ let g=null; try{ g=JSON.parse(lee('ts_rec')); }catch(e){} if(!g||g.u!==recU()) g={u:recU(),h:{}}; if(g.h[filtro]!==h){ g.h[filtro]=h; guarda('ts_rec',JSON.stringify(g)); } }
function pintaRecorrido(){ if(SITIO) return;
  if(!sesiones){ const h=recCopia(); if(h){ $('recorrido').hidden=false; $('hola').hidden=true; ponRec(h); return; } }
  const den=[['libro',cu.libro],['comic',cu.comic]].filter(([t,x])=>x.user&&ve(t));
  const algun=cu.libro.user||cu.comic.user;
  $('recorrido').hidden=!algun; $('hola').hidden=!!algun||!sesiones;
  if(!algun) return;
  if(!den.length){ const x=cu[filtro]; ponRec(`<p class="vac">Entra en ${x.nombre} para ver aquí tus lecturas. &nbsp;<button type="button" class="lk" data-entrar>Entrar</button></p>`); return; }
  const falta=den.some(([t,x])=>!x.err&&(!x.lec||!(t==='libro'?L:C).length));
  if(falta){ const h=recCopia(); if(h){ ponRec(h); return; } }
  let ant=null, sig=null, ley=[], hayQ=false;
  den.forEach(([t,x])=>{
    if(!x.lec) return;
    const a=x.lec.ant&&busca(t,x.lec.ant.id); if(a&&(!ant||x.lec.ant.f>ant.f)) ant={i:a,f:x.lec.ant.f};
    const s=x.lec.sig&&x.lec.quiere.has(x.lec.sig)&&busca(t,x.lec.sig); if(s&&!sig) sig=s;
    if(x.lec.quiere.size) hayQ=true;
    x.lec.ley.forEach(r=>{ const i=busca(t,r.id); if(i) ley.push({i,r,f:t==='libro'?(r.dia[0]||{}).read_date||'':r.ini||''}); });
  });
  ley.sort((a,b)=>b.f.localeCompare(a.f)||a.i.t.localeCompare(b.i.t,'es'));
  const casa=den[0][1], card=(i,d)=>`<a href="${esc(i.u)}" tabindex="-1" aria-hidden="true">${cov(i,false)}</a><div><a class="nom" href="${esc(i.u)}">${esc(i.t)}</a><small>${esc(i.a)}</small></div>${d}`;
  const h=`<section class="lado"><h3>Anterior</h3><div>${ant?card(ant.i,'<small>Terminado el '+fecha(ant.f)+'</small>'):`<p class="vac">${falta?'Cargando…':'Tu última lectura terminada aparecerá aquí.'}</p>`}</div></section>
  <section class="ley"><header><h3>Leyendo ahora ${ley.length?`<small>(${ley.length})</small>`:''}</h3><span>${den.map(([,x])=>`<a class="enl" href="${x.base}${esc(x.est)}">${den.length>1?(x===cu.libro?'Mis libros':'Mis historias'):'Mi estantería'}</a>`).join('')}</span></header>
  ${ley.slice(0,5).map(({i,r})=>`<article class="fic">${cov(i,false)}<div><h4><a href="${esc(i.u)}">${esc(i.t)}</a></h4><p>${esc([i.a,i.k].filter(Boolean).join(' · '))}</p>${progreso(i,r)}<div class="acc">${i.tipo==='libro'?`<a class="cta" href="${esc(i.u)}">Actualizar<span class="pg">&nbsp;progreso</span></a>`:''}<a class="cta sec" href="${esc(i.u)}">Ficha</a></div></div></article>`).join('')||`<p class="vac">${falta?'Cargando tus lecturas…':'No tienes ninguna lectura en curso.'}</p>`}
  ${den.filter(([,x])=>x.err).map(([,x])=>`<p class="vac">No se han podido cargar tus lecturas de ${x.nombre}. Recarga la página para probar otra vez.</p>`).join('')}</section>
  <section class="lado"><h3>Siguiente</h3><div>${sig?card(sig,`<a class="cta sec" href="${(sig.tipo==='libro'?LIB:GLP)+'#siguiente'}">Cambiar</a>`):falta?'<p class="vac">Cargando…</p>':`<p class="vac">${hayQ?'Elige cuál será tu próxima lectura.':'Añade algo a «Quiero leer» para poder elegirlo.'}</p><a class="cta sec" href="${casa.base+(hayQ?'#siguiente':casa===cu.libro?'?section=all':'?sec=all')}">${hayQ?'Elegir':'Ver '+casa.nombre}</a>`}</div></section>`;
  ponRec(h); if(!falta&&!den.some(([,x])=>x.err)) recGuarda(h);
}
/* ── Wrapped: tu año con libros e historias gráficas juntos. Del 1 de diciembre al 31 de enero. Solo consulta.
   Mismas reglas que el de La Estantería: cada pantalla sale solo si hay datos fiables y los empates no se parten ── */
function anioWr(){ const d=new Date(); return String(d.getMonth()===11?d.getFullYear():d.getFullYear()-1); }
const conAnio=()=>[['libro',cu.libro],['comic',cu.comic]].filter(([t,x])=>x.user&&x.lec&&x.lec.anio&&ve(t));
function pintaWrapped(){
  if(SITIO){ const b=$('wraM'), m=new Date().getMonth(); if(b){ b.hidden=m!==11&&m!==0; b.textContent='Mi Wrapped '+anioWr(); } return; }
  const m=new Date().getMonth(), d=conAnio(), si=(m===11||m===0)&&d.length>0;
  $('wra').hidden=!si; if($('wraM')){ $('wraM').hidden=!si; $('wraM').textContent='Mi Wrapped '+anioWr(); } if(!si) return;
  $('wraT').textContent='Tu Wrapped '+anioWr(); $('wraS').textContent=d.length>1?'Tus libros y tus historias gráficas, juntos':d[0][0]==='libro'?'Tu año de libros':'Tu año de historias gráficas';
}
const MESES_W=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const pl=(n,a,b)=>num(n)+' '+(n===1?a:b), une=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1], cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const lista=v=>[...new Set([].concat(v||[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()))];
const llano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,]/g,'').replace(/\s+/g,' ').trim();

async function leeAnio(tipos){ // lecturas terminadas y tus notas, de las dos cuentas
  const r={lect:[],nota:{},pic:{},fallos:[]};
  await Promise.all(tipos.map(async([t,x])=>{
    const u=x.user.id, k=id=>t+':'+id, opc=p=>p.catch(()=>[]);
    try{
      const [le,ra,sp]=t==='libro'
        ?await Promise.all([filas(x.sb,'reading_log','id,book_id,read_at,read_precision',u,'id'),opc(filas(x.sb,'ratings','book_id,score,score_exact',u,'book_id')),opc(filas(x.sb,'spicy_votes','book_id,level',u,'book_id'))])
        :await Promise.all([filas(x.sb,'reading_status','book_id,status,end_date',u,'book_id'),opc(filas(x.sb,'ratings','manga_id,score,score_exact',u,'manga_id').catch(()=>filas(x.sb,'ratings','manga_id,score',u,'manga_id'))),opc(filas(x.sb,'spicy_votes','manga_id,score',u,'manga_id'))]);
      le.forEach(e=>{
        const f=/^(\d{4})-(\d\d)-(\d\d)/.exec((t==='libro'?e.read_at:e.status==='read'&&e.end_date)||''); if(!f) return;
        const p=t==='libro'?e.read_precision:'', m=p==='year'?0:+f[2], d=p==='year'||p==='month'?0:+f[3], b=+f[1]*10000;
        r.lect.push({k:k(e.book_id),t,y:f[1],m,d,ini:b+(m||1)*100+(d||1),fin:b+(m||12)*100+(d||31)});
      });
      ra.forEach(e=>{ const n=Number(e.score_exact??e.score); if(n>0) r.nota[k(e.book_id??e.manga_id)]=n; });
      sp.forEach(e=>{ const n=Number(e.level??e.score); if(!isNaN(n)) r.pic[k(e.book_id??e.manga_id)]=n; });
    }catch(e){ console.warn('['+x.nombre+'] Wrapped',e); r.fallos.push(x.nombre); }
  }));
  return r;
}
function montaWrapped(y,r){
  const it=r.lect.filter(e=>e.y===y).sort((a,b)=>a.ini-b.ini||a.fin-b.fin); if(!it.length) return [];
  const H=[...new Set(it.map(e=>e.k))].map(k=>{ const [t,...id]=k.split(':'); return {k,t,i:busca(t,id.join(':'))}; }), por=new Map(H.map(h=>[h.k,h]));
  const con=H.filter(h=>h.i), lb=H.filter(h=>h.t==='libro'), gr=H.filter(h=>h.t==='comic'), n=H.length, mix=lb.length>0&&gr.length>0;
  const dias=new Date(+y,1,29).getMonth()===1?366:365, f1=v=>v.toFixed(1).replace('.',',');
  const un=!mix&&lb.length?'uno':'una', cosa=k=>mix?pl(k,'historia','historias'):lb.length?pl(k,'libro','libros'):pl(k,'historia gráfica','historias gráficas'), nom=k=>cosa(k).replace(/^\S+ /,'');
  const rel=it.filter(e=>r.lect.some(o=>o.k===e.k&&o.fin<e.ini)).length;
  const S=[], mas=o=>S.push({ojo:'',big:'',sub:'',cuenta:null,dec:0,lin:[],bar:[],obras:[],mos:[],aba:[],abaT:'',muro:[],flota:[],conf:false,...o,tono:S.length%6});
  const obra=(h,x)=>({...h.i,...x});
  // mezcla libros e historias en las portadas para que se vean de las dos
  const cl=con.filter(h=>h.t==='libro'&&h.i.c), cg=con.filter(h=>h.t==='comic'&&h.i.c), port=[]; for(let a=0;a<Math.max(cl.length,cg.length);a++){ if(cl[a]) port.push(cl[a].i); if(cg[a]) port.push(cg[a].i); }

  mas({id:'intro',ojo:'Tu año sapphic',big:y,lin:[mix?'Tus libros y tus historias gráficas, por fin juntos':lb.length?'Vamos a repasar tu año entre libros':'Vamos a repasar tu año entre viñetas',...(r.fallos.length?['Hoy no hemos podido leer tus datos de '+une(r.fallos)+', así que faltan']:[])],flota:port.length>=3?port.slice(0,6):[],conf:true});

  const au=new Map(); con.forEach(h=>{ const v=new Map(lista(h.t==='libro'?h.i.o.authors||h.i.o.author:h.i.o.autor).map(a=>[llano(a),a])); v.forEach((a,k)=>{ const z=au.get(k)||{a,h:[]}; z.h.push(h); au.set(k,z); }); });
  const l=[]; if(mix) l.push(pl(lb.length,'libro','libros')+' y '+pl(gr.length,'historia gráfica','historias gráficas'));
  if(n>1) l.push(dias/n<1?'Más de una lectura al día':'De media, '+un+' cada '+f1(dias/n)+' días');
  if(rel) l.push('Con '+pl(rel,'relectura','relecturas'));
  if(au.size) l.push('De '+(gr.length?pl(au.size,'autora o estudio','autoras y estudios distintos'):pl(au.size,'autora','autoras distintas')));
  mas({id:'total',ojo:'Este año te has leído',big:num(n),sub:nom(n),cuenta:n,lin:l,mos:port.length>=4?port.slice(0,24):[]});

  // reparto por formato: libro, manga, manhwa… (solo si hay más de uno)
  const orden=m=>[...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')), suma=(v,f)=>{ const m=new Map(); v.forEach(h=>f(h).forEach(x=>m.set(x,(m.get(x)||0)+1))); return orden(m); };
  const fo=suma(con,h=>[h.i.k]);
  if(fo.length>1){ const em=fo[0][1]===fo[1][1]; mas({id:'formato',ojo:em?'Así has repartido el año':'Lo que más has leído',big:em?'':fo[0][0],lin:mix?[Math.round(lb.length/n*100)+' % libros y '+(100-Math.round(lb.length/n*100))+' % historias gráficas']:[],bar:fo.slice(0,6).map(([t,k])=>({t,n:k}))}); }

  // páginas (libros) y capítulos (historias gráficas): solo si se conocen en al menos la mitad
  const medida=(v,campo)=>v.filter(h=>h.i&&Number(h.i.o[campo])>0).map(h=>({h,v:Number(h.i.o[campo])})), tot=v=>v.reduce((a,x)=>a+x.v,0);
  const pg=medida(lb,'pages'), ch=medida(gr,'capitulos_totales'), P=tot(pg), K=tot(ch);
  if(pg.length&&pg.length*2>=lb.length){ const d=Math.round(P/dias), z=[]; if(d) z.push((pg.length<lb.length?'Al menos ':'')+pl(d,'página','páginas')+' al día'); if(pg.length>1) z.push(num(Math.round(P/pg.length))+' de media por libro'); if(pg.length<lb.length) z.push('Contando los '+pg.length+' libros con páginas conocidas'); mas({id:'paginas',ojo:mix?'En libros, eso son':'Eso son',big:num(P),sub:'páginas',cuenta:P,lin:z}); }
  if(ch.length&&ch.length*2>=gr.length){ const z=[]; if(ch.length>1) z.push(num(Math.round(K/ch.length))+' de media por historia'); if(ch.length<gr.length) z.push('Contando las '+ch.length+' que tienen los capítulos apuntados'); mas({id:'caps',ojo:mix?'Y en historias gráficas':'Eso son',big:num(K),sub:K===1?'capítulo':'capítulos',cuenta:K,lin:z}); }

  // meses y racha
  const mc=Array(12).fill(0); it.forEach(e=>{ if(e.m) mc[e.m-1]++; }); const sin=it.filter(e=>!e.m).length;
  if(sin*2<=it.length){
    const mx=Math.max(...mc), top=mc.map((c,i)=>c===mx&&c?i:-1).filter(i=>i>=0), hay=mc.filter(Boolean).length;
    if(top.length<hay){ const v=top.length===1?[...new Set(it.filter(e=>e.m-1===top[0]).map(e=>por.get(e.k)))].filter(h=>h.i&&h.i.c).slice(0,3).map(h=>h.i):[]; mas({id:'month',ojo:top.length>1?'Tus meses más lectores':'Tu mes más lector',big:cap(une(top.map(i=>MESES_W[i]))),lin:[pl(mx,'lectura','lecturas')+(top.length>1?' cada uno':'')],bar:mc.map((c,i)=>({t:cap(MESES_W[i].slice(0,3)),n:c,top:top.includes(i)})),aba:v,abaT:v.length?'Lo que leíste en '+MESES_W[top[0]]:''}); }
    let ra=0,ru=0; mc.forEach(c=>{ ru=c?ru+1:0; ra=Math.max(ra,ru); });
    if(ra>1) mas({id:'racha',ojo:'Tu racha',big:ra+' meses',sub:'seguidos',lin:[ra===12?'¡Todos los meses del año con una lectura!':'Sin dejar pasar un solo mes sin leer']});
  }
  const al=[...au.values()].sort((a,b)=>b.h.length-a.h.length||a.a.localeCompare(b.a,'es')), a1=al[0]&&al[0].h.length;
  if(a1>1){ const e=al.filter(x=>x.h.length===a1), no=e.slice(0,3).map(x=>x.a); if(e.length>3) no.push((e.length-3)+' más'); mas({id:'autora',ojo:e.length>1?'A quienes más has leído':'A quien más has leído',big:une(no),lin:[e.length>1?cosa(a1)+' de cada una':cosa(a1)+' este año'],aba:e.length===1?e[0].h.filter(h=>h.i.c).slice(0,4).map(h=>h.i):[]}); }

  // géneros, tropos y dinámicas, juntando los nombres de campo de las dos webs
  const rank={};
  [['gen','genres','tags','Tu género del año','Tus géneros del año'],['tro','tropes','tropos','Tu tropo del año','Tus tropos del año'],['din','dinamicas','dinamica_pareja','Tu dinámica del año','Tus dinámicas del año']].forEach(([id,a,b,uno,var_])=>{
    const f=h=>lista(h.i.o[h.t==='libro'?a:b]), v=con.filter(h=>f(h).length); if(v.length<3) return;
    const o=rank[id]=suma(v,f), em=o.length>1&&o[0][1]===o[1][1];
    mas({id:'rank',ojo:em?var_:uno,big:em?'':o[0][0],lin:v.length<n?[v.length+' de '+cosa(n)+' con este dato']:[],bar:o.slice(0,5).map(([t,k])=>({t,n:k}))});
  });

  // primera y última: solo si no hay duda de cuál fue
  const pr=it.find(e=>it.every(o=>o===e||e.fin<o.ini)), ul=it.find(e=>it.every(o=>o===e||e.ini>o.fin)), fe=e=>e.d?e.d+' de '+MESES_W[e.m-1]:e.m?cap(MESES_W[e.m-1]):'';
  if(it.length>1){ const v=[]; if(pr&&por.get(pr.k).i) v.push(obra(por.get(pr.k),{rol:'Empezaste con',nota:fe(pr)})); if(ul&&por.get(ul.k).i) v.push(obra(por.get(ul.k),{rol:'Tu última lectura',nota:fe(ul)})); if(v.length) mas({id:'bookends',ojo:'Tu año, de principio a fin',obras:v}); }
  if(pg.length>1){ const mx=Math.max(...pg.map(x=>x.v)), mn=Math.min(...pg.map(x=>x.v)); if(mx!==mn) mas({id:'largo',ojo:'De extremo a extremo',obras:[...pg.filter(x=>x.v===mx).slice(0,3).map(x=>obra(x.h,{rol:'El libro más largo',nota:num(mx)+' páginas'})),...pg.filter(x=>x.v===mn).slice(0,3).map(x=>obra(x.h,{rol:'El más corto',nota:num(mn)+' páginas'}))]}); }

  // favoritas: tu nota actual. Hasta 3 empatadas, podio; si son más, salen todas (máximo 12)
  const nt=v=>v.toLocaleString('es-ES',{maximumFractionDigits:2}), fav=con.filter(h=>r.nota[h.k]).map(h=>({h,v:r.nota[h.k]})).sort((a,b)=>b.v-a.v), med=fav.length?tot(fav)/fav.length:0;
  if(fav.length){
    fav.forEach((x,i)=>x.p=i&&x.v===fav[i-1].v?fav[i-1].p:i+1); const e=fav.filter(x=>x.p===1), ml='Nota media: '+f1(med)+' ★ en '+pl(fav.length,'lectura valorada','lecturas valoradas');
    if(e.length<4) mas({id:'favorites',ojo:e.length>1?'Tus favoritas, empatadas':'Tu lectura favorita',lin:[ml],obras:fav.filter(x=>x.p<=3).slice(0,5).map(x=>obra(x.h,{rol:x.p+'.º puesto',nota:nt(x.v)+' ★'}))});
    else mas({id:'favorites',ojo:'Tus favoritas del año',big:String(e.length),sub:'con '+nt(fav[0].v)+' ★',cuenta:e.length,lin:[e.length>12?'Aquí, 12 de ellas (y '+(e.length-12)+' más)':'Todas empatadas en lo más alto',ml],muro:e.slice(0,12).map(x=>x.h.i)});
  }
  // spicy: tu voto y, en los libros sin voto, el del catálogo
  const sp=con.map(h=>({h,v:r.pic[h.k]??(h.t==='libro'&&typeof h.i.o.spicy==='number'?h.i.o.spicy:null)})).filter(x=>x.v!=null), sm=sp.length?tot(sp)/sp.length:0;
  if(sp.length){ const mx=Math.max(...sp.map(x=>x.v)), v=mx>Math.min(...sp.map(x=>x.v))?sp.filter(x=>x.v===mx).slice(0,3):[]; mas({id:'spicy',ojo:'Tu spicy medio',big:f1(sm),sub:'de 5',cuenta:sm,dec:1,lin:sp.length<n?[sp.length+' de '+cosa(n)+' con este dato']:[],obras:v.map(x=>obra(x.h,{rol:'Lo más spicy',nota:nt(mx)+'/5'}))}); }

  // personalidad: gana la que más supera su mínimo, y siempre con el dato que la explica
  if(n>=5){
    const c=[], pon=(t,ra,por_)=>{ if(ra>=1) c.push({t,ra,por:por_}); }, me=Math.min(lb.length,gr.length)/n, sb=(rank.tro||[]).find(([t])=>/slow\s*burn/i.test(t));
    pon('La todoterreno',me/.35,'Te da igual el formato: '+pl(lb.length,'libro','libros')+' y '+pl(gr.length,'historia gráfica','historias gráficas')+'.');
    pon('La maratoniana',n/40,cosa(n)+' en un año: '+un+' cada '+f1(dias/n)+' días.');
    if(a1) pon('La fiel',a1/4,'Repetiste '+a1+' veces con '+(al.filter(x=>x.h.length===a1).length>1?'tus favoritas':al[0].a)+'.');
    pon('La nostálgica',rel/4,'Has releído '+rel+' veces este año.');
    if(sb) pon('La slow burn',sb[1]/n/.3,'El slow burn estuvo en '+sb[1]+' de tus '+cosa(n)+'.');
    if(sp.length>4) pon('La spicy',sm/3.5,'Tu spicy medio fue '+f1(sm)+' de 5.');
    if(au.size>=15) pon('La exploradora',Math.min(1,au.size/n)/.8,au.size+(gr.length?' autoras y estudios distintos en ':' autoras distintas en ')+cosa(n)+'.');
    pon('La devoradora de páginas',P/15000,num(P)+' páginas en un año.');
    pon('La devoradora de capítulos',K/1000,num(K)+' capítulos en un año.');
    if(fav.length>9) pon('La generosa',med/4,'Tu nota media fue '+f1(med)+' ★.');
    c.sort((a,b)=>b.ra-a.ra); const g=c[0]||{t:'La lectora sapphic',por:cosa(n)+' con cariño.'};
    mas({id:'personality',ojo:'Tu personalidad lectora',big:g.t,lin:[g.por,...(c[1]?['También te define: '+c[1].t]:[])],conf:true});
  }
  mas({id:'outro',ojo:'Eso fue tu '+y,big:'Gracias por leer',lin:['Nos vemos en '+(+y+1)],conf:true});
  return S;
}

/* Visor: se pasa tocando a los lados, deslizando, con ‹ › o con las flechas. Esc, ✕ y el botón Atrás lo cierran */
let W=null;
const wrC=i=>`<span class="wr-cv"><span class="wr-cv-i" aria-hidden="true">${esc((/[\p{L}\p{N}]/u.exec(i.t)||[''])[0].toUpperCase())}</span>${i.c?`<img src="${esc(i.c)}" alt="" data-wi referrerpolicy="no-referrer" decoding="async">`:''}</span>`;
function wrHTML(s){
  const mx=Math.max(1,...s.bar.map(b=>b.n)), g=[]; s.obras.forEach(o=>{ const u=g[g.length-1]; if(u&&u.r===o.rol) u.v.push(o); else g.push({r:o.rol,v:[o]}); });
  return `<p class="wr-eyebrow">${esc(s.ojo)}</p>`+(s.big?`<p class="wr-big${/^[\d.,]+$/.test(s.big)?'':' is-text'}"${s.cuenta!=null?' id="wrN"':''}>${esc(s.big)}</p>`:'')+(s.sub?`<p class="wr-biglabel">${esc(s.sub)}</p>`:'')+s.lin.map(x=>`<p class="wr-line">${esc(x)}</p>`).join('')
  +(!s.bar.length?'':s.id==='month'?`<div class="wr-cols" role="img" aria-label="${esc('Lecturas por mes: '+s.bar.map(b=>b.t+' '+b.n).join(', '))}">${s.bar.map((b,k)=>`<div class="wr-col${b.top?' is-top':''}" style="--i:${k}"><span class="wr-col-n">${b.n||''}</span><span class="wr-col-track"><span class="wr-col-bar" style="height:${b.n?Math.max(6,b.n/mx*100):0}%"></span></span><span>${b.t}</span></div>`).join('')}</div>`
    :`<ol class="wr-rows">${s.bar.map((b,k)=>`<li class="wr-row" style="--i:${k}"><span class="wr-row-l">${esc(b.t)}</span><span class="wr-row-t"><span class="wr-row-f" style="width:${Math.max(6,b.n/mx*100)}%"></span></span><span class="wr-row-n">${b.n}</span></li>`).join('')}</ol>`)
  +(s.aba.length?`<div class="wr-fanbox">${s.abaT?`<p class="wr-fanlabel">${esc(s.abaT)}</p>`:''}<ul class="wr-fan">${s.aba.map((o,k)=>{ const d=k-(s.aba.length-1)/2; return `<li style="--i:${k};--r:${d*7}deg;--y:${Math.abs(d)*6}px">${wrC(o)}</li>`; }).join('')}</ul></div>`:'')
  +(s.mos.length?`<ul class="wr-mosaic" aria-hidden="true">${s.mos.map((o,k)=>`<li style="--i:${k}">${wrC(o)}</li>`).join('')}</ul>`:'')
  +(s.muro.length?`<ul class="wr-wall">${s.muro.map((o,k)=>`<li style="--i:${k};--r:${k%2?3:-3}deg">${wrC(o)}<span class="wr-sr">${esc(o.t)}</span></li>`).join('')}</ul>`:'')
  +(g.length?`<div class="wr-groups">${g.map(u=>`<div class="wr-group"><span class="wr-book-role">${esc(u.r)}</span><ul class="wr-books">${u.v.map((o,k)=>`<li class="wr-book" style="--i:${k};--r:${k%2?3:-3}deg">${wrC(o)}<span class="wr-book-t">${esc(o.t)}</span><span class="wr-book-a">${esc(o.a)}</span><span class="wr-book-n">${esc(o.nota)}</span></li>`).join('')}</ul></div>`).join('')}</div>`:'')
  +(s.id==='outro'?'<div class="wr-ctas"><button type="button" class="wr-cta" data-wr="0">Verlo otra vez</button><button type="button" class="wr-cta wr-cta-ghost" data-wr="x">Cerrar</button></div>':'');
}
function wrPinta(){
  const d=$('wr'), s=W.s[W.i], n=W.s.length, q=x=>d.querySelector(x); cancelAnimationFrame(W.raf);
  q('.wr-card').className='wr-card wr-t'+s.tono; q('.wr-stage').innerHTML=`<section class="wr-slide wr-id-${s.id}">${wrHTML(s)}</section>`; q('.wr-stage').scrollTop=0;
  q('.wr-deco').innerHTML=(s.flota.length?`<ul class="wr-float">${s.flota.map((o,k)=>`<li style="--i:${k}">${wrC(o)}</li>`).join('')}</ul>`:'')+(s.conf?`<div class="wr-confetti">${Array.from({length:18},(_,k)=>`<span style="--x:${(k*37+11)%100};--d:${(k*53%30)/10}s;--c:var(--${['s1','s2','ink'][k%3]});--w:${6+k%4*3}px"></span>`).join('')}</div>`:'');
  q('.wr-prog').innerHTML=W.s.map((_,k)=>`<span class="${k<W.i?'is-done':k===W.i?'is-cur':''}"></span>`).join(''); q('.wr-pos').textContent=(W.i+1)+' / '+n;
  q('.wr-prev').setAttribute('aria-disabled',W.i===0); q('.wr-next').setAttribute('aria-disabled',W.i===n-1);
  q('#wrLive').textContent=(W.i+1)+' de '+n+': '+[s.ojo,s.big,s.sub,...s.lin].filter(Boolean).join('. ');
  const c=$('wrN'); if(c&&!matchMedia('(prefers-reduced-motion:reduce)').matches){ const t0=performance.now(), w=W, paso=t=>{ if(W!==w) return; const p=Math.min(1,(t-t0)/1100), v=s.cuenta*(1-Math.pow(1-p,3)); c.textContent=p<1?(s.dec?v.toFixed(1).replace('.',','):num(Math.round(v))):s.big; if(p<1) w.raf=requestAnimationFrame(paso); }; W.raf=requestAnimationFrame(paso); }
}
const wrVa=j=>{ j=Math.max(0,Math.min(W.s.length-1,j)); if(j!==W.i){ W.i=j; wrPinta(); } };
async function abreWrapped(){
  const b=$('wra'), v=b.lastElementChild; if(b.disabled) return; b.disabled=true; v.textContent='Preparando…';
  let s=[], r;
  try{ await catalogos; r=await leeAnio(conAnio()); s=montaWrapped(anioWr(),r); }catch(e){ console.warn('Wrapped',e); }
  b.disabled=false; v.textContent='Verlo';
  if(!s.length){ abre('<h2 id="dlgT">Tu Wrapped</h2><p class="tx">No se ha podido preparar ahora mismo. Comprueba tu conexión y prueba otra vez.</p>'); return; }
  const d=$('wr'); d.setAttribute('aria-label','Tu Wrapped '+anioWr());
  d.innerHTML='<div class="wr-card"><div class="wr-shapes" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="rings"><b></b><b></b></i></div><div class="wr-deco" aria-hidden="true"></div><div class="wr-top"><div class="wr-prog" aria-hidden="true"></div><button type="button" class="wr-x" data-wr="x" aria-label="Cerrar">✕</button></div><div class="wr-stage"></div><div class="wr-nav"><button type="button" class="wr-nb wr-prev" data-wr="-" aria-label="Anterior">‹</button><span class="wr-pos" aria-hidden="true"></span><button type="button" class="wr-nb wr-next" data-wr="+" aria-label="Siguiente">›</button></div></div><p class="wr-sr" id="wrLive" aria-live="polite"></p>';
  W={s,i:0,raf:0}; document.documentElement.style.overflow='hidden'; d.showModal(); wrPinta(); d.querySelector('.wr-next').focus();
  history.pushState({wr:1},''); // para que «Atrás» lo cierre
}
if(!SITIO) $('wra').onclick=abreWrapped;
$('wr').addEventListener('close',()=>{ if(!W) return; cancelAnimationFrame(W.raf); W=null; $('wr').innerHTML=''; document.documentElement.style.overflow=''; if(history.state&&history.state.wr) history.back(); });
addEventListener('popstate',()=>{ if(W) $('wr').close(); });
$('wr').addEventListener('click',e=>{
  if(!W) return; if(e.target===$('wr')){ $('wr').close(); return; }
  const b=e.target.closest('[data-wr]');
  if(b){ const a=b.dataset.wr; if(a==='x') $('wr').close(); else wrVa(a==='0'?0:W.i+(a==='+'?1:-1)); return; }
  if(e.target.closest('.wr-stage')&&!String(getSelection())){ const q=$('wr').getBoundingClientRect(); wrVa(W.i+(e.clientX-q.left<q.width*.35?-1:1)); }
});
$('wr').addEventListener('keydown',e=>{
  const k=e.key; if(!W) return;
  if(k==='ArrowRight') wrVa(W.i+1); else if(k==='ArrowLeft') wrVa(W.i-1); else if(k==='Home') wrVa(0); else if(k==='End') wrVa(W.s.length-1); else return;
  e.preventDefault();
});
{ let x=0,y=0; $('wr').addEventListener('touchstart',e=>{ x=e.changedTouches[0].clientX; y=e.changedTouches[0].clientY; },{passive:true});
  $('wr').addEventListener('touchend',e=>{ const t=e.changedTouches[0], dx=t.clientX-x; if(W&&Math.abs(dx)>50&&Math.abs(t.clientY-y)<40) wrVa(W.i+(dx<0?1:-1)); },{passive:true}); }

/* ── Recomendaciones (tabla home_posts) y, al final, el Ink Club ── */
const deLibro=it=>{ const b=it.book_id&&busca('libro',it.book_id); return b||{id:'',tipo:'libro',t:it.titulo||'Sin título',a:it.autor||'',k:'Libro',c:it.cover||'',u:'',x:false}; };
function pintaPosts(){
  const s=[];
  if(ve('libro')) posts.forEach((p,n)=>{
    const bs=(Array.isArray(p.items)?p.items:[]).map(deLibro);
    s.push(`<article class="post">${p.imagen_url?`<img src="${esc(p.imagen_url)}" alt="">`:`<span class="cov"><span class="sin" aria-hidden="true">${esc(p.titulo)}</span></span>`}<div>${p.etiqueta?`<p class="et">${esc(p.etiqueta)}</p>`:''}<h2>${esc(p.titulo)}</h2>${p.texto?`<p class="tx">${esc(p.texto)}</p>`:''}<div class="mini">${bs.filter(b=>b.c).slice(0,6).map(b=>cov(b)).join('')}</div><button type="button" class="cta" data-post="${n}">${bs.length?'Ver las recomendaciones':'Leer más'}</button></div></article>`);
  });
  const ink=C.filter(i=>i.o.ink_club), v=ink.filter(i=>!i.x&&i.c).slice(-7);
  if(ve('comic')&&v.length) s.push(`<article class="post">${cov(v[0])}<div><p class="et">Ink Club</p><h2>Las lecturas del club</h2><p class="tx">${ink.length} historias gráficas que hemos leído juntas en Tinta Sapphic.</p><div class="mini">${v.slice(1).map(i=>cov(i)).join('')}</div><a class="cta" href="${GLP}?sec=ink_club">Ver el Ink Club</a></div></article>`);
  $('posts').hidden=!s.length; $('pista').innerHTML=s.join(''); $('fle').hidden=s.length<2; $('pista').scrollLeft=0;
  $('ptos').innerHTML=s.map((_,n)=>`<i${n?'':' class="on"'}></i>`).join('');
}
function abrePost(p){
  const bs=(Array.isArray(p.items)?p.items:[]).map(it=>({...deLibro(it),nota:String(it.label||'').trim()}));
  abre(`${p.imagen_url?`<img src="${esc(p.imagen_url)}" alt="">`:''}${p.etiqueta?`<p class="et">${esc(p.etiqueta)}</p>`:''}<h2 id="dlgT">${esc(p.titulo)}</h2>${p.texto?`<p class="tx">${esc(p.texto)}</p>`:''}${bs.length?`<div class="rej">${bs.map(b=>b.u?tarjeta(b,b.nota||b.a):`<span class="it">${cov(b)}<span><strong>${esc(b.t)}</strong><small>${esc(b.nota||b.a)}</small></span></span>`).join('')}</div>`:''}`);
}

/* ── En el radar: libros con source "radar"; historias gráficas que no están ni en Biblioteca ni en FILES ── */
const enRadar=i=>i.tipo==='libro'?i.o.source==='radar':!i.o.in_biblioteca&&!i.o.in_files;
const VISTAS={'#radar':'radarV','#calendario':'calV','#explorar':'expV'}; // páginas propias: se pueden enlazar y funciona el botón Atrás
function pintaRadar(){
  const v=VISTAS[location.hash], m=document.querySelector('main'); m.classList.toggle('en-vista',!!v); m.classList.toggle('con-filtro',v==='calV'||v==='expV');
  $('nav').querySelectorAll(':scope>a').forEach(a=>{ const e=a.getAttribute('href')==='#explorar'; if(e?v==='expV':a.textContent==='Inicio'&&v!=='expV') a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  Object.values(VISTAS).forEach(k=>$(k).hidden=k!==v);
  if(v==='calV') pintaCal(); if(v==='expV') pintaExp(); if(v!=='radarV') return;
  const r=C.filter(enRadar);
  $('radarN').textContent=r.length?(r.length===1?'1 historia':r.length+' historias')+' que tenemos vistas, pero que todavía no están en Biblioteca ni en FILES.'
    :C.length?'Ahora mismo no hay ninguna.':cargando?'Cargando el catálogo…':'No se ha podido cargar el catálogo de historias gráficas. Comprueba tu conexión y recarga la página.';
  $('radarL').innerHTML=r.map(i=>tarjeta(i)).join('');
}
addEventListener('hashchange',()=>{ cierra(); if(SITIO) return; if(location.hash==='#wrapped'){ abreWrapped(); return; } pintaRadar(); const v=VISTAS[location.hash]; if(v){ scrollTo(0,0); $(v).querySelector('h2').focus({preventScroll:true}); } else scrollTo(0,0); });

/* ── Explorar: los dos catálogos mezclados. Al volver de una ficha se queda donde estaba ── */
let ex={g:'',o:'rec',n:48,y:0,s:1}; try{ ex={...ex,...JSON.parse(sessionStorage.getItem('ts_explora')||'{}')}; }catch(e){}
const exGuarda=()=>{ try{ sessionStorage.setItem('ts_explora',JSON.stringify(ex)); }catch(e){} }, generos=i=>[].concat((i.tipo==='libro'?i.o.genres:i.o.tags)||[]);
const azar=t=>{ let h=ex.s; for(const k of t) h=Math.imul(h^k.charCodeAt(0),16777619)>>>0; return h; };
function pintaExp(){
  if(SITIO||$('expV').hidden) return;
  if(cargando||!(L.length+C.length)){ $('exN').textContent=cargando?'Cargando el catálogo…':'No se ha podido cargar el catálogo.'; $('exM').hidden=true; return; }
  const l=ve('libro')?L.filter(i=>!enRadar(i)).reverse():[], c=ve('comic')?C.filter(i=>!enRadar(i)):[]; let v=[];
  for(let n=0;n<Math.max(l.length,c.length);n++) v.push(...[l[n],c[n]].filter(Boolean)); // recién añadidas: una de cada
  const gs=new Map(); v.forEach(i=>new Set(generos(i)).forEach(g=>gs.set(g,(gs.get(g)||0)+1))); if(ex.g&&!gs.has(ex.g)) ex.g='';
  $('exG').innerHTML='<option value="">Todos</option>'+[...gs].sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([g,n])=>`<option value="${esc(g)}"${g===ex.g?' selected':''}>${esc(g)} (${n})</option>`).join(''); $('exO').value=ex.o;
  if(ex.g) v=v.filter(i=>generos(i).includes(ex.g));
  if(ex.o==='az') v.sort((a,b)=>a.t.localeCompare(b.t,'es')); else if(ex.o==='azar') v=v.map(i=>[azar(i.tipo+i.id),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  $('exN').textContent=v.length===1?'1 obra':num(v.length)+' obras'; $('exL').innerHTML=v.slice(0,ex.n).map(i=>tarjeta(i,[i.k,i.a].filter(Boolean).join(' · '))).join(''); $('exM').hidden=v.length<=ex.n;
  if(ex.y){ const y=ex.y; ex.y=0; exGuarda(); requestAnimationFrame(()=>scrollTo(0,y)); }
}
if(!SITIO){
  $('exG').onchange=e=>{ ex.g=e.target.value; ex.n=48; exGuarda(); pintaExp(); };
  $('exO').onchange=e=>{ ex.o=e.target.value; ex.n=48; if(ex.o==='azar') ex.s=1+Math.floor(Math.random()*1e9); exGuarda(); pintaExp(); };
  $('exM').onclick=()=>{ const n=ex.n; ex.n+=48; exGuarda(); pintaExp(); const a=$('exL').children[n]; if(a) a.focus({preventScroll:true}); };
  $('exL').addEventListener('click',()=>{ ex.y=scrollY; exGuarda(); });
}

/* ── Calendario: lo de La Estantería y lo de GL Panels en el mismo mes. Solo consulta: las fechas se cambian en cada ficha ── */
let calM=hoy().slice(0,7), calD=''; // mes a la vista y día elegido
const calMes=n=>{ const d=new Date(+calM.slice(0,4),+calM.slice(5)-1+n,1); calM=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); calD=''; pintaCal(); };
function pintaCal(){ if(SITIO) return;
  if(!VISTAS[location.hash]||$('calV').hidden) return;
  const den=[['libro',cu.libro],['comic',cu.comic]].filter(([t,x])=>x.user&&ve(t)), e=$('calC');
  if(!den.length){ e.innerHTML=sesiones?'<p class="vac">Entra con tu cuenta para ver aquí tus lecturas.</p><button type="button" class="cta" data-entrar style="margin-top:14px">Entrar</button>':'<p class="vac">Cargando…</p>'; return; }
  const falta=den.some(([t,x])=>!x.err&&(!x.lec||(cargando&&!(t==='libro'?L:C).length))), dias={};
  den.forEach(([t,x])=>((x.lec||{}).cal||[]).forEach(v=>{ if(!v.d.startsWith(calM)) return; const i=busca(t,v.id); if(!i) return; const m=dias[v.d]=dias[v.d]||new Map(), k=t+v.id, o=m.get(k)||{i,q:new Set(),p:''}; o.q.add(v.q); o.p=o.p||v.p||''; m.set(k,o); }));
  const orden=m=>[...m.values()].sort((a,b)=>b.q.has('fin')-a.q.has('fin')||b.q.has('ini')-a.q.has('ini')||a.i.t.localeCompare(b.i.t,'es')), cuenta=q=>Object.values(dias).reduce((n,m)=>n+[...m.values()].filter(o=>o.q.has(q)).length,0);
  const y=+calM.slice(0,4), mo=+calM.slice(5)-1, hueco=(new Date(y,mo,1).getDay()+6)%7, n=new Date(y,mo+1,0).getDate(), H=hoy(), nd=Object.keys(dias).length, largo=d=>+d.slice(8)+' de '+MESES_W[mo];
  let h='<span></span>'.repeat(hueco);
  for(let k=1;k<=n;k++){
    const d=calM+'-'+String(k).padStart(2,'0'), v=dias[d]?orden(dias[d]):[], cl=(d===H?' hoy':'')+(d===calD?' sel':'');
    h+=v.length?`<button type="button" class="d${cl}" data-dia="${d}" aria-pressed="${d===calD}" aria-label="${largo(d)}: ${v.length===1?'1 lectura':v.length+' lecturas'}"><b>${k}</b><span class="cs">${v.slice(0,3).map(o=>`<span class="${o.q.has('fin')?'fin':o.q.has('ini')?'ini':''}">${cov(o.i)}</span>`).join('')}</span>${v.length>1?`<i class="mas m${Math.min(v.length,4)}">+${v.length-1}</i>`:''}${v.length>3?`<i class="mas pc3">+${v.length-3}</i>`:''}</button>`:`<span class="d${cl}"><b>${k}</b></span>`;
  }
  const sel=calD&&dias[calD]?orden(dias[calD]):[];
  e.innerHTML=`<div class="cab"><button type="button" class="ico" data-mes="-1" aria-label="Mes anterior"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><h3 aria-live="polite">${cap(MESES_W[mo])} ${y}</h3><button type="button" class="ico" data-mes="1" aria-label="Mes siguiente"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>${calM!==H.slice(0,7)?'<button type="button" class="cta sec" data-mes="0">Hoy</button>':''}</div>
  <p class="res-m">${falta?'Cargando tus lecturas…':nd?`<span><i class="p fin"></i>${pl(cuenta('fin'),'terminada','terminadas')}</span><span><i class="p ini"></i>${pl(cuenta('ini'),'empezada','empezadas')}</span><span><i class="p"></i>${pl(nd,'día con lecturas','días con lecturas')}</span>`:'Este mes no tienes lecturas con fecha.'}</p>
  <div class="cal"><i>L</i><i>M</i><i>X</i><i>J</i><i>V</i><i>S</i><i>D</i>${h}</div>
  ${sel.length?`<div class="dia-l"><h3>${cap(largo(calD))}</h3>${sel.map(o=>`<a href="${esc(o.i.u)}">${cov(o.i)}<span><strong>${esc(o.i.t)}</strong><small>${esc([o.i.a,o.i.k].filter(Boolean).join(' · '))}</small><small class="q">${[o.q.has('ini')&&'La empezaste',o.q.has('fin')&&'La terminaste',!o.q.has('ini')&&!o.q.has('fin')&&'Leíste',o.p].filter(Boolean).join(' · ')}</small></span></a>`).join('')}</div>`:nd?'<p class="vac ay-c">Pulsa un día para ver qué leíste.</p>':''}
  ${den.filter(([,x])=>x.err).map(([,x])=>`<p class="vac">No se han podido cargar tus lecturas de ${x.nombre}. Recarga la página.</p>`).join('')}`;
}

/* ── Últimas añadidas (sin lo que está en el radar) ── */
function pintaNuevas(){
  const l=L.filter(i=>!enRadar(i)).slice(-12).reverse(), c=C.filter(i=>!enRadar(i)).slice(0,12); // los libros nuevos van al final de su archivo; los mangas, al principio
  let r=filtro==='libro'?l:filtro==='comic'?c:[];
  if(filtro==='todo') for(let n=0;n<6;n++) r.push(...[l[n],c[n]].filter(Boolean));
  if(r.length) $('nuevasL').innerHTML=r.map(i=>tarjeta(i)).join('');
  else $('nuevasL').innerHTML=`<p class="vac">${cargando?'Cargando el catálogo…':'No se ha podido cargar el catálogo.'}</p>`;
}

/* ── Del libro a la pantalla: mismas reglas que en La Estantería ── */
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const ptFecha=f=>{ const [y,m,d]=String(f||'').split('-'); return !m?y:d?+d+' '+MES[m-1].slice(0,3)+' '+y:MES[m-1]+' de '+y; };
const ptFin=f=>{ if(!f) return ''; const [y,m,d]=f.split('-'); return d?f:y+'-'+(m||'12')+'-'+String(new Date(+y,+(m||12),0).getDate()).padStart(2,'0'); };
function ptEstado(b){
  const p=b.pantalla||{}, peli=b.adaptacion==='Tiene película', h=hoy();
  if(p.estado==='emitida') return 'emitida';
  if(!p.estreno) return p.estado==='anunciada'?'proximo':'';
  const ini=ptFin(p.estreno); if(ini>h) return 'proximo'; if(peli) return 'emitida';
  if(p.final) return ptFin(p.final)<h?'emitida':'emision';
  const lim=new Date(); lim.setMonth(lim.getMonth()-6);
  return p.estreno.length===4||ini<lim.toLocaleDateString('sv-SE')?'emitida':'emision';
}
function pintaPantalla(){
  const g={emision:[],proximo:[]};
  [...ve('libro')?L:[],...ve('comic')?C:[]].forEach(i=>{ if(/^Tiene (anime|serie|película)$/.test(i.o.adaptacion||'')){ const e=ptEstado(i.o); if(g[e]) g[e].push(i); } });
  const ini=i=>ptFin((i.o.pantalla||{}).estreno);
  g.emision.sort((a,b)=>ini(b).localeCompare(ini(a))); g.proximo.sort((a,b)=>(ini(a)||'9999').localeCompare(ini(b)||'9999'));
  const uno=l=>{ const m=new Map(); l.forEach(i=>{ const k=(i.o.sagaName||(i.o.pantalla||{}).titulo||i.id).toLowerCase(), y=m.get(k); if(!y||(i.o.sagaNum??99)<(y.o.sagaNum??99)) m.set(k,i); }); return [...m.values()]; };
  const px=uno(g.proximo), r=uno(g.emision).slice(0,px.length?5:6).concat(px).slice(0,6);
  $('pantalla').hidden=!r.length;
  $('pantallaL').innerHTML=r.map(i=>{ const p=i.o.pantalla||{}, d=(p.dias||[]).map(x=>/s$/i.test(x)?x.toLowerCase():x.toLowerCase()+'s'), ds=d.length>1?d.slice(0,-1).join(', ')+' y '+d.at(-1):d[0]||'';
    return tarjeta(i,ptEstado(i.o)==='emision'?(ds?ds[0].toUpperCase()+ds.slice(1):'Desde '+ptFecha(p.estreno)):p.estreno?ptFecha(p.estreno):'Fecha por confirmar'); }).join('');
}

/* ── Explorar ── */
function pintaExplorar(){
  const lc=L.filter(i=>i.c&&i.o.source!=='radar'), cc=C.filter(i=>i.c&&!i.x&&!enRadar(i)), n=v=>v.toLocaleString('es-ES',{useGrouping:'always'}), ult=(f,l)=>l.filter(f).at(-1);
  const t=[['libro','Libros',L.length?n(L.length)+' en el catálogo':'Todo el catálogo',LIB+'?section=all',lc.at(-13)],['comic','Historias gráficas',C.length?n(C.length)+' en el catálogo':'Todo el catálogo',GLP+'?sec=all',cc[13]],
    ['libro','Top 10 Thais','El ranking de la comunidad',LIB+'?tab=top10',ult(i=>i.o.source==='thais',lc)],['libro','SafiClub','Club de libros',LIB+'?tab=safi',ult(i=>i.o.saficlub,lc)],['libro','Thai Club','Libros tailandeses',LIB+'?tab=thaiclub',ult(i=>i.o.thaiclub,lc)],['comic','Ink Club','Club de historias gráficas',GLP+'?sec=ink_club',ult(i=>i.o.ink_club,cc)],
    ['comic','Más valoradas','Historias con mejor nota',GLP+'?sec=all&sort=rating',cc[14]],['libro','Ruleta','Deja que el azar elija',LIB+'?tab=ruleta',lc.at(-14)],['libro','Bingo','Retos para tu lectura',LIB+'?tab=bingo',lc.at(-15)]];
  $('exp').innerHTML=t.filter(x=>ve(x[0])).map(([,a,b,u,i])=>`<a href="${esc(u)}">${i?cov(i):'<span class="cov"></span>'}<span><strong>${a}</strong><small>${b}</small></span></a>`).join('');
}

/* ── Buscador común ── */
function buscar(){
  const q=norm($('q').value.trim()), r=$('res'); if(q.length<2){ r.hidden=true; return; }
  const p=i=>{ const t=norm(i.t); return t.startsWith(q)?0:t.includes(q)?1:norm(i.a+' '+[].concat(i.o.titulos_alt||[]).join(' ')).includes(q)?2:9; };
  const top=l=>l.map(i=>[p(i),i]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const l=top(L), c=top(C), qs=encodeURIComponent($('q').value.trim());
  const gr=(x,t,u)=>x.length?x.slice(0,4).map(i=>`<a href="${esc(i.u)}">${cov(i)}<span><strong>${esc(i.t)}</strong><small>${esc([i.k,i.a].filter(Boolean).join(' · '))}</small></span></a>`).join('')+(x.length>4?`<a class="todo" href="${u+qs}">Ver ${x.length} ${t}</a>`:''):'';
  r.innerHTML=gr(l,'libros',LIB+'?section=all&q=')+gr(c,'historias gráficas',GLP+'?sec=all&q=')||`<p>${cargando?'El catálogo aún se está cargando…':'No hay nada con ese nombre.'}</p>`;
  r.hidden=false;
}
let tq; $('q').addEventListener('input',()=>{ clearTimeout(tq); tq=setTimeout(buscar,120); });
{ const q=$('q'), abre=()=>q.removeAttribute('readonly'); ['pointerdown','touchstart','focus','keydown'].forEach(k=>q.addEventListener(k,abre,{passive:true})); // hasta que se toca no se puede escribir en él: así el navegador no mete ahí el correo guardado
  const limpia=()=>{ if(R.activeElement!==q&&q.value) q.value=''; }; [300,1000,2500].forEach(t=>setTimeout(limpia,t)); }
$('q').addEventListener('focus',()=>{ if(SITIO&&!catalogos) cargaCat().then(buscar); buscar(); });

/* ── Pintar y eventos ── */
let cargando=true, sesiones=false, catalogos;
function pinta(){ if(SITIO) return; R.querySelectorAll('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===filtro)); pintaPosts(); pintaWrapped(); pintaRecorrido(); pintaNuevas(); pintaPantalla(); pintaExplorar(); pintaRadar(); }
R.addEventListener('click',e=>{
  const t=e.target.closest('button,a')||e.target, menu=t.nextElementSibling;
  if(menu&&menu.classList.contains('pan')&&t.tagName==='BUTTON'){ cierra(menu); menu.hidden=!menu.hidden; t.setAttribute('aria-expanded',!menu.hidden); return; }
  if(t.classList.contains('gr')){ [...t.parentElement.children].forEach(g=>{ if(g!==t&&g.classList.contains('gr')){ g.setAttribute('aria-expanded','false'); g.nextElementSibling.hidden=true; } }); menu.hidden=!menu.hidden; t.setAttribute('aria-expanded',!menu.hidden); return; }
  if('buscar' in t.dataset){ cierra(); scrollTo(0,0); $('q').removeAttribute('readonly'); $('q').focus(); return; }
  if(!e.target.closest('.pan')||(t.getAttribute&&(t.getAttribute('href')||'')[0]==='#')) cierra();
  if(!e.target.closest('#bus')) $('res').hidden=true;
  if(t.dataset.f){ filtro=t.dataset.f; ex.n=48; guarda('ts_inicio_filtro',filtro); pinta(); }
  else if('entrar' in t.dataset){ cierra(); entrar(); }
  else if('modo' in t.dataset) entrar(!!t.dataset.modo,$('fo').correo.value.trim());
  else if('instalar' in t.dataset){ cierra(); instala(); }
  else if(t.dataset.mes){ if(t.dataset.mes==='0'){ calM=hoy().slice(0,7); calD=''; pintaCal(); } else calMes(+t.dataset.mes); }
  else if(t.dataset.dia){ calD=calD===t.dataset.dia?'':t.dataset.dia; pintaCal(); const b=document.querySelector(`[data-dia="${t.dataset.dia}"]`); if(b) b.focus({preventScroll:true}); if(calD) document.querySelector('.dia-l').scrollIntoView({block:'nearest',behavior:'smooth'}); }
  else if('crea1' in t.dataset) crea1(t);
  else if('otra' in t.dataset){ paso.otro=true; entrar(false,paso.email); }
  else if('datos' in t.dataset){ cierra(); datos(); }
  else if('wrapped' in t.dataset){ cierra(); if(SITIO) location.href=BASE+'#wrapped'; else abreWrapped(); }
  else if('salir' in t.dataset){ cierra(); salir(); }
  else if('cerrar' in t.dataset||e.target===$('dlg')) $('dlg').close();
  else if(t.dataset.post) abrePost(posts[t.dataset.post]);
  else if(t.dataset.mueve){ const p=$('pista'), n=p.children.length, i=Math.round(p.scrollLeft/(p.clientWidth+16)); p.scrollTo({left:((i+ +t.dataset.mueve+n)%n)*(p.clientWidth+16)}); }
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ cierra(); $('res').hidden=true; } });
if(SITIO) document.addEventListener('click',e=>{ if(e.target.id!=='tsCab'){ cierra(); $('res').hidden=true; } });
if(!SITIO) $('pista').addEventListener('scroll',()=>{ const p=$('pista'), i=Math.round(p.scrollLeft/(p.clientWidth+16)); [...$('ptos').children].forEach((d,k)=>d.classList.toggle('on',k===i)); },{passive:true});

/* ── App: el botón solo sale si el navegador puede instalarla y no está ya dentro de ella ── */
let aviso=null, puesta=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const UA=navigator.userAgent, movil=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':/Android|HuaweiBrowser/i.test(UA)?'android':'';
const pintaApp=()=>R.querySelectorAll('[data-app]').forEach(b=>b.hidden=puesta||!(aviso||movil)||!/^http/.test(location.protocol));
function instala(){
  if(aviso){ const a=aviso; aviso=null; a.prompt(); a.userChoice.then(r=>{ if(r.outcome==='accepted') puesta=true; pintaApp(); }); return; }
  abre(`<h2 id="dlgT">Instalar la app</h2><p class="tx">${movil==='ios'?'1. Pulsa Compartir (el cuadrado con la flecha hacia arriba).\n2. Elige «Añadir a pantalla de inicio».\n3. Confirma con «Añadir».\n\nSi no te sale, abre esta página en Safari.':'1. Abre el menú de tu navegador (⋮ o ☰).\n2. Elige «Instalar aplicación» o «Añadir a pantalla de inicio».\n3. Confirma.\n\nSi no te sale, abre esta página en Chrome.'}</p>`);
}
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); aviso=e; pintaApp(); });
addEventListener('appinstalled',()=>{ puesta=true; pintaApp(); });
pintaApp();
if(!SITIO&&'serviceWorker' in navigator&&/^http/.test(location.protocol)) addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(e=>console.warn('App',e)));

/* ── Arranque: cada cosa se pinta en cuanto llega y, si una web falla, la otra sigue ── */
async function json(u){ const r=await fetch(u,{cache:'no-cache'}); if(!r.ok) throw new Error(r.status); const d=await r.json(); if(!Array.isArray(d)) throw new Error('formato'); return d; }
PO.alLlegar(()=>{ L.forEach(i=>i.c=i.o.cover||''); pintaRecorrido(); });
function cargaCat(fallo=[]){
  const c=json(GLP+'manga_data.json').then(d=>{ C=d.map(comic); pinta(); },()=>fallo.push('historias gráficas'));
  const l=json(LIB+'books_data.json').then(d=>{
    PO.prepara(d);
    const h=hoy(), v=d.filter(b=>!b.publicar_desde||b.publicar_desde<=h);
    const ll=v.filter(b=>b.source==='radar'&&b.radar_llega&&b.radar_llega<=h&&b.radar_destino&&b.radar_destino!=='radar').sort((a,b)=>a.radar_llega.localeCompare(b.radar_llega)); // los del radar que ya han llegado
    ll.forEach(b=>b.source=b.radar_destino); const s=new Set(ll);
    L=v.filter(b=>!s.has(b)).concat(ll).map(libro); pinta();
  },()=>fallo.push('libros'));
  return catalogos=Promise.all([c,l]).then(()=>{ cargando=false; });
}
async function arranca(){
  if(!SITIO) try{ posts=JSON.parse(lee('ts_posts'))||[]; }catch(e){}
  pintaTema(); pintaCuenta(); pinta();
  const fallo=[];
  let listo; const ses0=new Promise(r=>listo=r), ses=Promise.all(['libro','comic'].map(async t=>{
    const x=cu[t]; if(!x.sb) return;
    try{ const {data}=await x.sb.auth.getSession(); x.user=data.session&&data.session.user; }catch(e){ console.warn('['+x.nombre+'] sesión',e); }
  })).then(()=>{ sesiones=true; pintaCuenta(); pintaRecorrido(); listo(); return Promise.all([cu.libro,cu.comic].map(lecturas)); });
  if(SITIO) return;
  const main=document.querySelector('main'), ya=()=>main.classList.add('ya');
  const po=cu.libro.sb?cu.libro.sb.from('home_posts').select('*').eq('activo',true).order('created_at',{ascending:false}).limit(6).then(({data})=>{ if(!data) return; posts=data; guarda('ts_posts',JSON.stringify(data)); pintaPosts(); },()=>{}):0;
  Promise.race([Promise.all([ses0,po]),new Promise(r=>setTimeout(r,1500))]).then(ya,ya); if(recH&&posts.length) ya();
  await cargaCat(fallo);
  if(fallo.length){ $('aviso').hidden=false; $('aviso').textContent='No se ha podido cargar el catálogo de '+fallo.join(' ni el de ')+'. Comprueba tu conexión y recarga la página.'; }
  pintaNuevas(); pintaRadar(); await ses; await po; if(location.hash==='#wrapped'&&!$('wra').hidden) abreWrapped();
}
arranca();

/* ── Libros e historias gráficas dentro de la misma web ── */
if(SITIO){
  const olvido=window.openResetModal, inicio=window.showHome, elige=location.hash==='#siguiente';
  window.openAuthModal=()=>entrar(); // cualquier «Entrar» de la página abre la misma ventana que en el Inicio
  if(window.openWrapped){ const w=window.openWrapped; window.openWrapped=(...a)=>a[0]&&String(a[0])!==anioWr()?w(...a):location.href=BASE+'#wrapped'; } // un solo Wrapped, con libros e historias
  if(!elige) window.showHome=()=>location.replace(BASE); // solo hay un Inicio
  if(new URLSearchParams(location.search).has('recuperar')&&olvido) olvido();
  // «Abriendo…» se quita en cuanto está lo que se pidió (o, si no existe, cuando ya se ve el catálogo)
  const h=document.documentElement, q=x=>document.querySelector(x), t0=Date.now();
  if(h.classList.contains('abre')){ const r=setInterval(()=>{
    const hay=q('#bookPage.active,#modalWrap.open,#logrosModalWrap.open,#shelfView.active,#statsView.active,#mundoView.active,#recorridoView.active,#anioView.active,#logrosView.active,#cartasView.active,.modal-bg.open,.info-modal-bg.open,#ruletaModalWrap.open,body.show-top10,body.in-ink')||(/[?&]tab=/.test(location.search)&&!q('.ts-esq')&&!q('#panelEstanteria')?.offsetParent);
    const cat=!q('.ts-esq,.card-skel')&&q('.book-card,.card'); if(hay) h.classList.remove('abre'); else if(cat) cat.dataset.n=+(cat.dataset.n||0)+1;
    if(hay||(cat&&cat.dataset.n>25)||Date.now()-t0>20000){ h.classList.remove('abre'); clearInterval(r); }
  },60); }
  // si se ha llegado desde otra página de la web, «Volver» y Atrás devuelven allí, no al catálogo de esta
  let viene=document.referrer.startsWith(BASE)&&h.classList.contains('abre'); const aqui=location.href, vuelve=()=>{ viene=false; history.back(); };
  if(viene){
    document.addEventListener('click',e=>{
      if(!viene) return; const b=e.target.closest('.shelf-back-link,.bp-back,.shelf-back-btn,.logros-modal-x');
      if(b&&location.href===aqui){ e.preventDefault(); e.stopImmediatePropagation(); vuelve(); }
      else if(e.target.closest('[data-go]')) viene=false; // ha seguido por una etiqueta de la ficha
    },true);
    if(SITIO==='comic') addEventListener('popstate',()=>{ if(viene&&!/[?&](manga|view|panel)=/.test(location.search)) vuelve(); });
  }
  // el Top 10 y la Ruleta de historias gráficas no tienen dirección propia: se abren cuando ya está el catálogo
  const cual=(/[?&]ir=(\w+)/.exec(performance.getEntriesByType('navigation')[0]?.name||location.href)||[])[1], ir={top10:window.navTop10,ruleta:window.navRuleta}[cual];
  if(ir){ const r=setInterval(()=>{ if(!q('.card-skel')&&q('.card')){ clearInterval(r); ir(); if(cual==='top10') history.replaceState(history.state,'','?sec=all&ir=top10'); } },80); setTimeout(()=>clearInterval(r),30000); }
  // la altura real de la cabecera, para lo que se queda fijo debajo
  const top=R.querySelector('.top'), mide=()=>document.documentElement.style.setProperty('--cab',(getComputedStyle(top).position==='sticky'?top.offsetHeight:0)+'px');
  new ResizeObserver(mide).observe(top); addEventListener('resize',mide); mide();
}

/* ── La página siguiente se prepara mientras el ratón está sobre el enlace: al pulsar, ya está hecha (Chrome, Edge, Opera, Brave; en el resto no hace nada) ── */
if(window.HTMLScriptElement&&HTMLScriptElement.supports?.('speculationrules')&&!navigator.connection?.saveData){
  let reloj=0, ultima='', regla=null;
  const prepara=u=>{ if(u===ultima) return; ultima=u; regla?.remove(); regla=document.createElement('script'); regla.type='speculationrules'; regla.textContent=JSON.stringify({prerender:[{urls:[u],eagerness:'immediate'}]}); document.head.append(regla); };
  const enlace=e=>{
    const a=e.composedPath().find(n=>n.tagName==='A'); if(!a||!a.href.startsWith(BASE)||a.target||/admin/.test(a.href)) return '';
    if(SITIO&&!R.contains(a)) return ''; // los enlaces de dentro de «libros» y «mangas» ya cambian sin cargar otra página
    return a.href.split('#')[0]===location.href.split('#')[0]&&a.href.includes('#')?'':a.href;
  };
  document.addEventListener('pointerover',e=>{ clearTimeout(reloj); const u=e.pointerType!=='touch'&&enlace(e); if(u) reloj=setTimeout(prepara,90,u); },{passive:true});
  document.addEventListener('pointerdown',e=>{ const u=!e.button&&enlace(e); if(u) prepara(u); },{passive:true,capture:true});
}
})();
