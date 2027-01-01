/* Tinta Sapphic · «Mis logros»: la misma página para libros y para historias gráficas.
   Cada web le pasa sus grupos ya contados; aquí solo se dibujan.
   Un logro: {n:nombre, c:cómo se consigue, f:frase, img, got:fecha (o true), v:llevas, t:de cuántos, nota} */
(()=>{
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fecha=d=>{ const x=new Date(d); return d===true||isNaN(x)?'':x.toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}); };
const pct=(v,t)=>t?Math.min(100,Math.round(v/t*100)):0, falta=o=>o.t-o.v;
const barra=(v,t,que)=>`<div class="lo-b" role="progressbar" aria-label="${esc(que)}" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${v}"><i style="width:${pct(v,t)}%"></i></div>`;
const foto=o=>`<img src="${esc(o.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=lo-sin aria-hidden=true>✦</span>'">`;
const ficha=o=>`<li class="lo-i${o.got?' si':''}"><div class="lo-f">${foto(o)}</div><h3>${esc(o.n)}</h3><p>${esc(o.c)}</p>${o.got
  ?`${o.f?`<p class="lo-fr">${esc(o.f)}</p>`:''}<p class="lo-d">Conseguido${fecha(o.got)?' el '+fecha(o.got):''}</p>`
  :o.nota?`<p class="lo-d">${esc(o.nota)}</p>`:o.t>1?`${barra(o.v,o.t,o.n)}<p class="lo-d">${o.v} de ${o.t}</p>`:''}</li>`;
let est=null;
function pinta(host,d){
  if(!est||est.host!==host) est={host,tab:'f',ver:'todos',anio:d.anio,ab:null};
  const e=est, anios=Object.keys(d.anuales||{}).sort().reverse(); if(!anios.length) e.tab='f'; if(anios.length&&!anios.includes(String(e.anio))) e.anio=anios[0];
  const hoy=(d.anuales||{})[d.anio]||[], cuenta=[...d.fijos,...hoy].flatMap(g=>g.l), si=cuenta.filter(o=>o.got).length, n=cuenta.length;
  const casi=cuenta.filter(o=>!o.got&&!o.nota&&o.t>1&&o.v/o.t>=.5&&o.v<o.t).sort((a,b)=>b.v/b.t-a.v/a.t).slice(0,3);
  const grupos=(e.tab==='f'?d.fijos:d.anuales[e.anio]).filter(g=>g.l.length), pasa=o=>e.ver==='todos'||(e.ver==='si')===!!o.got;
  if(!e.ab) e.ab=new Set([d.fijos[0]&&d.fijos[0].id,hoy[0]&&hoy[0].id]);
  const bot=(k,v,t,act)=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${act}">${t}</button>`;
  const lista=grupos.map(g=>{ const l=g.l.filter(pasa), c=g.l.filter(o=>o.got).length; if(!l.length) return '';
    return `<details class="lo-g" data-g="${g.id}"${e.ver!=='todos'||e.ab.has(g.id)?' open':''}><summary><span class="lo-t"><strong>${esc(g.t)}</strong><small>${c} de ${g.l.length}</small></span><span class="lo-m" aria-hidden="true">${g.l.slice(0,7).map(o=>`<span${o.got?' class="si"':''}>${foto(o)}</span>`).join('')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>${g.p?`<p class="lo-p">${esc(g.p)}</p>`:''}<ul>${l.map(ficha).join('')}</ul></details>`; }).join('');
  host.innerHTML=`<div class="lo"><div class="lo-cab"><h1>Mis logros</h1><nav aria-label="Logros de">${d.libros?'<span aria-current="page">Libros</span>':`<a href="${d.otra}">Libros</a>`}${d.libros?`<a href="${d.otra}">Historias gráficas</a>`:'<span aria-current="page">Historias gráficas</span>'}</nav></div>
  <div class="lo-res"><p><strong>${si}</strong> de ${n}</p>${barra(si,n,'Logros conseguidos')}<small>${si===n?'Los tienes todos.':anios.length?`Cuentan los fijos y los de ${d.anio}.`:`Te ${n-si===1?'queda 1':'quedan '+(n-si)} por conseguir.`}</small></div>
  ${casi.length?`<section class="lo-casi"><h2>Ya casi los tienes</h2><ul>${casi.map(o=>`<li>${foto(o)}<div><strong>${esc(o.n)}</strong><small>${falta(o)===1?'Te falta 1':'Te faltan '+falta(o)}</small>${barra(o.v,o.t,o.n)}</div></li>`).join('')}</ul></section>`:''}
  <div class="lo-fil">${anios.length?`<div role="group" aria-label="Tipo de logro">${bot('tab','f','Fijos',e.tab==='f')}${bot('tab','a','Anuales',e.tab==='a')}</div>`:''}<div role="group" aria-label="Cuáles ver">${bot('ver','todos','Todos',e.ver==='todos')}${bot('ver','si','Conseguidos',e.ver==='si')}${bot('ver','no','Pendientes',e.ver==='no')}</div>${e.tab==='a'&&anios.length>1?`<label>Año <select data-k="anio">${anios.map(a=>`<option${a===String(e.anio)?' selected':''}>${a}</option>`).join('')}</select></label>`:''}</div>
  ${e.tab==='a'?'<p class="lo-p">Empiezan de cero cada 1 de enero. Los que consigues se quedan contigo.</p>':''}
  ${lista||`<p class="lo-nada">${e.ver==='si'?'Aquí todavía no tienes ninguno.':'Aquí no te queda ninguno pendiente.'}</p>`}</div>`;
  host.querySelectorAll('.lo-g').forEach(x=>x.addEventListener('toggle',()=>{ if(est.ver==='todos') est.ab[x.open?'add':'delete'](x.dataset.g); }));
  const cambia=(k,v)=>{ e[k]=v; pinta(host,d); host.querySelector(`[data-k="${k}"]${k==='anio'?'':`[data-v="${v}"]`}`)?.focus({preventScroll:true}); };
  host.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>cambia(b.dataset.k,b.dataset.v));
  const s=host.querySelector('select[data-k]'); if(s) s.onchange=()=>cambia('anio',s.value);
}
// Los iconos antiguos están guardados sin carpeta («Primera valoración.png»): aquí se les pone la suya
const limpio=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'-');
function ruta(icono,carpetas){ icono=String(icono||''); if(icono.includes('/')) return 'assets/logros/'+icono; const k=limpio(icono), c=Object.keys(carpetas).find(x=>carpetas[x].includes(k.replace(/\.png$/,''))); return 'assets/logros/'+(c?c+'/'+k:icono); }
// Aviso al conseguir uno: abajo, sin tapar la página
let cola=[], vivo=null;
function aviso(l,abre){ if(l.length>3) l=[{va:1,n:l.length+' logros nuevos',f:l.map(o=>o.n).join(', '),img:l[0].img}]; cola.push(...l.map(o=>[o,abre])); if(!vivo) sigue(); }
function sigue(){
  const x=cola.shift(); if(vivo) vivo.remove(); vivo=null; if(!x) return; const [o,abre]=x;
  vivo=document.createElement('div'); vivo.className='lo-av'; vivo.setAttribute('role','status');
  vivo.innerHTML=`${foto(o)}<div><small>${o.va?'¡Enhorabuena!':'Nuevo logro'}</small><strong>${esc(o.n)}</strong><p>${esc(o.f||o.c||'')}</p>${document.querySelector('.lo')?.offsetParent?'':'<button type="button" data-ir>Ver mis logros</button>'}</div><button type="button" class="lo-x" aria-label="Cerrar">✕</button>`;
  document.body.append(vivo); const este=vivo, t=setTimeout(()=>{ if(vivo===este) sigue(); },9000);
  vivo.querySelector('.lo-x').onclick=()=>{ clearTimeout(t); sigue(); }; const ir=vivo.querySelector('[data-ir]'); if(ir) ir.onclick=()=>{ clearTimeout(t); cola=[]; sigue(); abre(); };
}
window.TSLogros={pinta,ruta,aviso};
})();
