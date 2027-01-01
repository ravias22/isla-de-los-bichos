/* Copia de progreso: saca un código con lo guardado y lo carga en otro icono, navegador o dispositivo.
   Uso: copiaProgreso(contenedor,{app,clave,valida,resumen,btn,btn2})
   No envía nada: el código solo viaja si la persona lo copia y lo pega. */
(function(){
'use strict';
const enc=s=>{const b=new TextEncoder().encode(s);let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const leer=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const NOMBRE={REINO:'El Reino de las Estrellas',LETRAS:'La isla de las letras',MONEDIN:'Las compras de Monedín'};
window.copiaProgreso=function(h,o){
  const el=(t,a,x)=>{const e=document.createElement(t);Object.assign(e,a);if(x)x.append(e);return e};
  h.replaceChildren();h.style.cssText='display:grid;gap:10px;text-align:left';
  el('p',{textContent:'Para pasarlo a otro icono o dispositivo: aquí pulsa «Copiar código». Después abre el juego en el otro sitio, pega el código en este mismo apartado y pulsa «Cargar».'},h);
  const cp=el('button',{type:'button',className:o.btn||'',textContent:'Copiar código'},h);
  const ta=el('textarea',{rows:3,placeholder:'Pega aquí el código',autocomplete:'off',spellcheck:false},h);ta.id='copia-codigo';ta.setAttribute('aria-label','Código de progreso');ta.setAttribute('autocapitalize','off');
  ta.style.cssText='width:100%;font:16px/1.3 ui-monospace,monospace;padding:10px;border:2px solid #2a2140;border-radius:12px;background:#fff;color:#2a2140;resize:vertical;-webkit-user-select:text;user-select:text;box-sizing:border-box';
  const ca=el('button',{type:'button',className:o.btn2||o.btn||'',textContent:'Cargar'},h),m=el('p',{},h);m.setAttribute('role','status');m.style.fontWeight='700';
  let listo=null;const di=t=>{m.textContent=t};
  ta.oninput=()=>{listo=null;ca.textContent='Cargar'};
  cp.onclick=()=>{const d=leer(o.clave);if(!d){di('Aquí todavía no hay progreso guardado.');return}
    const c='COPIA-'+o.app+'.'+enc(JSON.stringify(d))+'.FIN';listo=null;ca.textContent='Cargar';
    const ok=()=>{ta.value='';di('Código copiado ('+o.resumen(d)+'). Ahora pégalo en el otro sitio.')},mano=()=>{ta.value=c;ta.focus();ta.setSelectionRange(0,c.length);let b=false;try{b=document.execCommand('copy')}catch(e){}b?ok():di('Mantén pulsado el código, elige «Seleccionar todo» y cópialo.')};
    try{navigator.clipboard.writeText(c).then(ok,mano)}catch(e){mano()}};
  ca.onclick=()=>{
    if(!listo){const t=ta.value.replace(/\s+/g,''),r=t.match(/COPIA-([A-Z]+)\.([A-Za-z0-9_-]+)(\.FIN)?/);
      if(!t){di('Primero pega el código.');return}
      if(!r){di('Ese código no es de este juego o no está completo.');return}
      if(r[1]!==o.app){di('Ese código es de «'+(NOMBRE[r[1]]||'otro juego')+'». Cárgalo allí.');return}
      if(!r[3]){di('El código está cortado. Vuelve a copiarlo entero.');return}
      let d=null;try{d=o.valida(JSON.parse(dec(r[2])))}catch(e){}
      if(!d){di('El código está dañado. Vuelve a copiarlo.');return}
      const a=leer(o.clave);listo=d;ca.textContent='Sí, sustituir';di('El código trae: '+o.resumen(d)+'. Aquí hay: '+(a?o.resumen(a):'nada')+'. Si sigues, se pierde lo que hay aquí.');return}
    try{localStorage.setItem(o.clave,JSON.stringify(listo));if(localStorage.getItem(o.clave)!==JSON.stringify(listo))throw 0}catch(e){di('Este navegador no deja guardar. No se ha cambiado nada.');return}
    /* el juego guarda al cerrarse: se bloquea para que no pise lo recién cargado */
    try{Storage.prototype.setItem=function(){}}catch(e){}
    di('¡Cargado! Reiniciando el juego…');ca.disabled=cp.disabled=true;setTimeout(()=>location.reload(),700)};
};
})();
