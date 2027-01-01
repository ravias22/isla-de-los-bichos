/* La isla de las letras — juego para aprender a escribir en letra ligada.
   Partes: 1 datos · 2 progreso · 3 voz y sonido · 4 pizarra · 5 reconocimiento · 6 misión · 7 pantallas */
(function(){
'use strict';
const $=s=>document.querySelector(s),el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ========== 1. DATOS ========== */
/* palabra, artículo, sílabas, letra estrella */
const ZONAS=[
 {n:'La playa',d:'Vocales y primeras consonantes',c:'#ffe19a',w:[['ola','la','o-la','o'],['uva','la','u-va','u'],['sol','el','sol','l'],['oso','el','o-so','s'],['mono','el','mo-no','m'],['luna','la','lu-na','n']]},
 {n:'El bosque',d:'P, T, A, I, E y R',c:'#9bdc78',w:[['pato','el','pa-to','p'],['seta','la','se-ta','t'],['mano','la','ma-no','a'],['miel','la','miel','i'],['pera','la','pe-ra','e'],['rosa','la','ro-sa','r']]},
 {n:'La aldea',d:'D, C, V, B y G',c:'#ffbd8c',w:[['dado','el','da-do','d'],['cama','la','ca-ma','c'],['casa','la','ca-sa','s'],['vela','la','ve-la','v'],['bota','la','bo-ta','b'],['gato','el','ga-to','g']]},
 {n:'El río',d:'F, H y J',c:'#8fdcf2',w:[['foca','la','fo-ca','f'],['rana','la','ra-na','r'],['loro','el','lo-ro','o'],['nube','la','nu-be','b'],['hoja','la','ho-ja','h'],['ajo','el','a-jo','j']]},
 {n:'La montaña',d:'Ñ, Z, Q e Y',c:'#cdbfff',w:[['piña','la','pi-ña','ñ'],['zumo','el','zu-mo','z'],['taza','la','ta-za','t'],['queso','el','que-so','q'],['yegua','la','ye-gua','y'],['búho','el','bú-ho','h']]},
 {n:'El volcán',d:'K, X, tildes y palabras largas',c:'#ffa596',w:[['león','el','le-ón','e'],['bebé','el','be-bé','b'],['huevo','el','hue-vo','v'],['kimono','el','ki-mo-no','k'],['jirafa','la','ji-ra-fa','f'],['xilófono','el','xi-ló-fo-no','x']]}];
const B={},ORD=[];ZONAS.forEach((z,i)=>z.w.forEach(([w,a,s,l])=>{B[w]={w,a,s:s.split('-'),l,z:i,f:w.normalize('NFD').replace(/[\u0300-\u036f]/g,'')};ORD.push(w)}));
const img=(w,c)=>`bichos/${B[w].f}-${c?'c':'f'}.webp`;
const GUIA={a:'Empieza arriba, da la vuelta por la hierba, sube y baja.',b:'Sube hasta el cielo, haz un lazo, baja y cierra la barriga.',c:'Empieza arriba y da la vuelta, sin cerrar.',d:'Da la vuelta, sube recto hasta el cielo y baja.',e:'Sube en diagonal, haz un lazo pequeño y sal.',f:'Sube al cielo, baja hasta la tierra y haz otro lazo.',g:'Da la vuelta, baja hasta la tierra y vuelve con un lazo.',h:'Sube al cielo, baja recto y haz una montaña.',i:'Baja recto, sal con una colita y pon el punto.',j:'Baja hasta la tierra, vuelve con un lazo y pon el punto.',k:'Sube al cielo, baja recto, haz un bucle y una pierna.',l:'Sube hasta el cielo, haz un lazo y baja.',m:'Haz una bajada y dos montañas.',n:'Haz una bajada y una montaña.',ñ:'Como la ene, y encima su ola.',o:'Da la vuelta entera, cierra y haz un lacito arriba.',p:'Baja recto hasta la tierra, sube y haz una montaña.',q:'Da la vuelta, sube y baja recto hasta la tierra.',r:'Sube, haz un piquito, sigue y baja.',s:'Sube en diagonal y baja haciendo una barriga.',t:'Baja desde el cielo, sal con una colita y pon la raya.',u:'Baja, da la vuelta, sube y baja otra vez.',v:'Baja, da la vuelta, sube y haz un lacito.',x:'Haz una curva y después la otra, que se toquen.',y:'Como la u, pero baja hasta la tierra con un lazo.',z:'Raya, baja en diagonal y otra raya.'};
const FAM=[['Dan la vuelta','aocdgq'],['Bajan recto','iutjyp'],['Hacen lazos','elbhkf'],['Hacen montañas','nñmrv'],['Especiales','szx']];
/* letras de relleno: nunca una que suene igual (b/v, c/k/q), porque de oído no se puede saber */
const OTRAS={a:'oe',b:'dp',c:'tg',d:'bt',e:'ai',f:'sl',g:'dt',h:'nl',i:'eu',j:'fl',k:'tl',l:'rt',m:'np',n:'mr',ñ:'nl',o:'ua',p:'td',q:'pd',r:'ln',s:'fl',t:'dp',u:'oi',v:'fl',x:'mt',y:'mu',z:'fl'};
const EJ={};[...'abcdefghijklmnñopqrstuvxyz'].forEach(l=>{EJ[l]=ORD.find(w=>base(w[0])===l)||ORD.find(w=>[...w].some(c=>base(c)===l))});EJ.a='ajo';
function base(c){return c==='ñ'?c:c.normalize('NFD')[0]}
const marcas={i:'el punto',j:'el punto',ñ:'su ola',t:'la raya'};

/* ========== 2. PROGRESO (en este dispositivo) ========== */
const KEY='isla-letras-v1',S0={v:1,ses:0,w:{},l:{},tol:1,rate:.85,mute:false,from:0,day:'',dn:0,paper:0};
let S=S0;try{S=Object.assign({},S0,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
S.w=S.w||{};S.l=S.l||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const L=l=>S.l[l]||(S.l[l]={m:0,n:0,d:0});
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
if(S.day!==hoy()){S.day=hoy();S.dn=0}
const next=()=>ORD.slice(S.from*6).find(w=>!S.w[w])||ORD.find(w=>!S.w[w]);
/* repaso espaciado: vuelve a salir tras 1, 2, 4 y 8 misiones */
const due=no=>Object.keys(S.w).filter(w=>B[w]&&w!==no&&S.w[w].due<=S.ses).sort((a,b)=>S.w[a].due-S.w[b].due)[0];

/* ========== 3. VOZ Y SONIDO ========== */
let AC,voice=null,TTS=null;
function tone(f,t,d,type,v){if(S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(v||.12,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+.05)}catch(e){}}
const fxOk=()=>[659,880].forEach((f,i)=>tone(f,i*.09,.18)),fxYay=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.1,.26)),fxNo=()=>tone(220,0,.2,'sine',.1);
const NOVOZ=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|abuel|reed|rocko|sandy|shelley|junior|ralph|fred/i;
function vs(v){const n=(v.name+' '+v.voiceURI).toLowerCase();if(NOVOZ.test(n))return -99;let s=0;if(/^es[-_]es/i.test(v.lang))s=20;else if(/^es/i.test(v.lang))s=8;else return -99;if(/premium/.test(n))s+=12;else if(/enhanced|mejorad|neural|natural/.test(n))s+=9;if(/m[oó]nica|marisol|google español|helena|laura|elvira/.test(n))s+=5;return s}
function pick(){try{voice=speechSynthesis.getVoices().filter(v=>vs(v)>0).sort((a,b)=>vs(b)-vs(a))[0]||null}catch(e){}}
try{pick();speechSynthesis.onvoiceschanged=pick}catch(e){}
(async()=>{try{if(window.claude&&claude.use)TTS=await claude.use('tts')}catch(e){}})();
let sayN=0;
function say(t,r){
  const id=++sayN;if(S.mute)return wait(Math.min(2200,500+t.length*38));
  const max=wait(900+t.length*105/(r||S.rate));
  const dev=()=>new Promise(ok=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';if(voice)u.voice=voice;u.rate=r||S.rate;u.onend=u.onerror=ok;speechSynthesis.speak(u)}catch(e){ok()}});
  const p=!voice&&TTS?TTS.speak(t,{language:'es-ES',voice:'airy',rate:clamp(r||S.rate,.7,1.5)}).catch(()=>id===sayN?dev():0):dev();
  return Promise.race([p,max]);
}
const hush=()=>{sayN++;try{speechSynthesis.cancel()}catch(e){}try{TTS&&TTS.stop()}catch(e){}};
const slow=w=>B[w].s.join(', ')+'.';

/* ========== 4. PIZARRA ========== */
const COL=['#e5484d','#2f7fe0','#8a4fe0','#e0701a','#118a6a'],YT=1060,YB=-520;
function strokes(k){return TRAZOS[k].s.map(a=>{const p=[];for(let i=1;i<a.length;i+=2)p.push([a[i],a[i+1]]);return{l:a[0],p}})}
function dense(p,st){if(p.length<2)return p.slice();const o=[p[0]];let acc=0;for(let i=1;i<p.length;i++){let[a,b]=p[i-1],[c,d]=p[i],D=Math.hypot(c-a,d-b);while(D>0&&acc+D>=st){const t=(st-acc)/D;a+=(c-a)*t;b+=(d-b)*t;o.push([a,b]);D=Math.hypot(c-a,d-b);acc=0}acc+=D}const z=p[p.length-1];if(o[o.length-1][0]!==z[0]||o[o.length-1][1]!==z[1])o.push(z);return o}
class Pad{
  constructor(host){this.h=el('<div class="pad"><canvas></canvas></div>');host.append(this.h);this.c=this.h.firstChild;this.x=this.c.getContext('2d');this.mode='';this.ink=[];this.cur=null;
    this.ro=new ResizeObserver(()=>this.size());this.ro.observe(this.h);this.size();
    const P=e=>{const r=this.c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    this.c.addEventListener('pointerdown',e=>{e.preventDefault();if(this.pid!=null&&this.pid!==e.pointerId)return;this.pid=e.pointerId;try{this.c.setPointerCapture(e.pointerId)}catch(_){}this.down(P(e))});
    this.c.addEventListener('pointermove',e=>{if(e.pointerId!==this.pid)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(q=>this.move(P(q)))});
    const up=e=>{if(e.pointerId===this.pid){this.pid=null;this.up()}};this.c.addEventListener('pointerup',up);this.c.addEventListener('pointercancel',up)}
  end(){this.ro.disconnect();this.dead=1;this.h.remove()}
  size(){const r=this.h.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);this.W=Math.max(10,r.width-6);this.H=Math.max(10,r.height-6);this.c.width=this.W*d;this.c.height=this.H*d;this.d=d;this.fit();this.draw()}
  set(k){this.k=k;this.fit()}
  fit(){if(!this.k)return;const t=TRAZOS[this.k];let a=1e9,b=-1e9;this.raw=strokes(this.k);this.raw.forEach(s=>s.p.forEach(p=>{a=Math.min(a,p[0]);b=Math.max(b,p[0])}));
    const single=this.k.length===1;this.s=Math.min(this.H/(YT-YB),this.W/(b-a+(single?420:190)));this.ox=this.W/2-(a+b)/2*this.s;
    this.oy=this.H/2+(YT+YB)/2*this.s;
    this.S=this.raw.map(s=>({l:s.l,p:dense(s.p.map(p=>this.px(p)),3)}));this.tot=this.S.reduce((n,s)=>n+s.p.length,0);
    if(this.q){const f=this.q;this.i=clamp(Math.round(f*(this.S[this.si]||{p:[1]}).p.length),0,1e9)}}
  px(p){return[this.ox+p[0]*this.s,this.oy-p[1]*this.s]}
  un(p){return[(p[0]-this.ox)/this.s,(this.oy-p[1])/this.s]}
  /* --- repasar --- */
  trace(k,o){this.mode='trace';this.set(k);this.o=o||{};this.si=0;this.i=0;this.q=0;this.dev=0;this.dn=0;this.off=0;this.lock=false;this.ink=[];this.draw();return new Promise(r=>this.done=r)}
  tol(){const b=[46,34,25][S.tol],m=this.k.length===1?1:.8;return b*m}
  down(p){if(this.mode==='free'){this.cur=[p];this.ink.push(this.cur);this.draw();this.o.onink&&this.o.onink();return}
    if(this.mode!=='trace')return;this.on=false;const s=this.S[this.si];if(!s)return;const h=s.p[Math.min(this.i,s.p.length-1)],T=this.tol();
    if(Math.hypot(p[0]-h[0],p[1]-h[1])<T*1.35){this.on=true;this.last=p;if(s.p.length<2){this.fin();return}this.step(p)}else{fxNo();this.pulse=performance.now();this.anim()}this.draw()}
  move(p){if(this.mode==='free'){if(this.cur){const q=this.cur[this.cur.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>2){this.cur.push(p);this.draw()}}return}
    if(this.mode!=='trace'||!this.on)return;const a=this.last,D=Math.hypot(p[0]-a[0],p[1]-a[1]),n=Math.max(1,Math.ceil(D/5));for(let j=1;j<=n&&this.on;j++)this.step([a[0]+(p[0]-a[0])*j/n,a[1]+(p[1]-a[1])*j/n]);this.last=p;this.draw()}
  up(){if(this.mode==='free'){this.cur=null;return}
    /* si levanta el dedo casi al final, se da por terminado */
    if(this.mode==='trace'&&this.on){const s=this.S[this.si];if(s&&this.i>=s.p.length-1-Math.min(this.tol()*1.1/3,s.p.length*.4)){this.fin();return}}this.on=false;this.draw()}
  step(p){const s=this.S[this.si];if(!s)return;const T=this.tol(),w=Math.ceil(T*1.25/3);let b=1e9,bi=this.i;for(let j=this.i;j<=Math.min(s.p.length-1,this.i+w);j++){const d=Math.hypot(p[0]-s.p[j][0],p[1]-s.p[j][1]);if(d<b-.01){b=d;bi=j}}
    if(b<=T){if(bi>this.i){this.dev+=b/T*(bi-this.i);this.dn+=bi-this.i}this.i=bi;this.q=bi/s.p.length;this.o.prog&&this.o.prog((this.S.slice(0,this.si).reduce((n,x)=>n+x.p.length,0)+bi)/this.tot);
      if(bi>=s.p.length-1-Math.min(Math.ceil(T*.6/3),s.p.length*.3))this.fin()}
    else if(b>T*1.9){this.on=false;this.off++;fxNo();this.pulse=performance.now();this.anim()}}
  fin(){this.on=false;this.si++;this.i=0;this.q=0;tone(700+this.si*90,0,.12,'sine',.08);if(this.si>=this.S.length){this.mode='';this.o.prog&&this.o.prog(1);this.draw();this.done({dev:this.dn?this.dev/this.dn:0,off:this.off})}}
  anim(){if(this.an)return;this.an=1;const f=()=>{if(this.dead)return;this.draw();if(performance.now()-this.pulse<900)requestAnimationFrame(f);else{this.an=0;this.draw()}};requestAnimationFrame(f)}
  /* --- Pupi escribe --- */
  demo(k){this.mode='demo';this.set(k);this.si=0;this.i=0;this.ink=[];const tk=this.tk={};return new Promise(res=>{let t0=performance.now(),hold=300;const sp=Math.max(150,this.s*760);
    const f=t=>{if(this.dead||this.tk!==tk)return res(false);const dt=Math.min(50,t-t0);t0=t;if(hold>0)hold-=dt;else{const s=this.S[this.si];this.i+=sp*dt/1000/3;if(this.i>=s.p.length-1){this.si++;this.i=0;hold=260;if(this.si>=this.S.length){this.mode='shown';this.draw();return setTimeout(()=>res(true),450)}}}this.draw();requestAnimationFrame(f)};requestAnimationFrame(f)})}
  free(k,o){this.mode='free';this.set(k);this.o=o||{};this.ink=[];this.cur=null;this.draw()}
  units(){return this.ink.map(s=>s.map(p=>this.un(p)))}
  /* --- dibujo --- */
  line(p,n){const x=this.x;if(!p.length)return;x.beginPath();x.moveTo(p[0][0],p[0][1]);if(p.length===1||n===1)x.lineTo(p[0][0]+.1,p[0][1]);for(let i=1;i<(n||p.length);i++)x.lineTo(p[i][0],p[i][1]);x.stroke()}
  pauta(){const x=this.x,y=v=>this.oy-v*this.s;const a=y(500),b=y(0);x.fillStyle='#d8f0ff';x.fillRect(0,0,this.W,a);x.fillStyle='#d3f2bd';x.fillRect(0,a,this.W,b-a);x.fillStyle='#f0dcbd';x.fillRect(0,b,this.W,this.H-b);
    x.strokeStyle='#4b9a3b';x.lineWidth=2.5;[a,b].forEach(v=>{x.beginPath();x.moveTo(0,v);x.lineTo(this.W,v);x.stroke()});x.setLineDash([3,7]);x.lineWidth=1.5;x.strokeStyle='#8fb9cf';x.beginPath();x.moveTo(0,y(1000));x.lineTo(this.W,y(1000));x.stroke();x.strokeStyle='#c19e6a';x.beginPath();x.moveTo(0,y(-470));x.lineTo(this.W,y(-470));x.stroke();x.setLineDash([])}
  draw(){if(!this.k||!this.S)return;const x=this.x;x.setTransform(this.d,0,0,this.d,0,0);x.clearRect(0,0,this.W,this.H);x.lineCap=x.lineJoin='round';this.pauta();const lw=Math.max(9,this.s*84),m=this.mode,g=m==='trace'?(this.o.g==null?2:this.o.g):0;
    if(m==='free'){x.strokeStyle='#2a2140';x.lineWidth=Math.max(7,this.s*62);this.ink.forEach(s=>this.line(s));return}
    if(m==='trace'){x.lineWidth=lw+7;x.strokeStyle=g>1?'#2a214055':'#2a214018';this.S.forEach(s=>this.line(s.p));x.lineWidth=lw;x.strokeStyle=g>1?'#fff':'#ffffffb0';this.S.forEach(s=>this.line(s.p))}
    const all=!m||m==='shown';x.lineWidth=lw;this.S.forEach((s,j)=>{const n=all||j<this.si?s.p.length:j===this.si&&(m!=='trace'||this.i>0)?Math.floor(this.i)+1:0;if(n){x.strokeStyle=COL[s.l%5];this.line(s.p,n)}});
    const s=this.S[this.si];if(!s||all)return;const h=s.p[Math.min(Math.floor(this.i),s.p.length-1)];
    if(m==='trace'){
      if(g>1){x.strokeStyle='#2a2140';x.lineWidth=2.6;const a=Math.floor(this.i)+Math.ceil(26/3),N=Math.min(s.p.length-4,a+Math.ceil(150/3));for(let j=a;j<N;j+=8){const p=s.p[j],q=s.p[j+3],A=Math.atan2(q[1]-p[1],q[0]-p[0]),r=Math.min(6,lw*.24);x.globalAlpha=1-(j-a)/(N-a+6)*.8;x.beginPath();x.moveTo(p[0]-Math.cos(A-.75)*r,p[1]-Math.sin(A-.75)*r);x.lineTo(p[0],p[1]);x.lineTo(p[0]-Math.cos(A+.75)*r,p[1]-Math.sin(A+.75)*r);x.stroke()}x.globalAlpha=1}
      const pu=this.pulse?Math.max(0,1-(performance.now()-this.pulse)/900):0;if(pu){x.strokeStyle='#ff8a3d';x.lineWidth=5;x.globalAlpha=pu;x.beginPath();x.arc(h[0],h[1],18+(1-pu)*34,0,7);x.stroke();x.globalAlpha=1}}
    const R=clamp(lw*.62,11,18);x.fillStyle='#ffd23f';x.strokeStyle='#2a2140';x.lineWidth=3;x.beginPath();x.arc(h[0],h[1],R,0,7);x.fill();x.stroke();
    x.fillStyle='#2a2140';x.beginPath();x.arc(h[0]-R*.32,h[1]-R*.1,R*.16,0,7);x.arc(h[0]+R*.32,h[1]-R*.1,R*.16,0,7);x.fill();x.lineWidth=2;x.beginPath();x.arc(h[0],h[1]+R*.1,R*.36,.3,2.84);x.stroke()}
}
function mini(c,ink,k){const r=c.getBoundingClientRect(),d=2,W=r.width||60,H=r.height||60;c.width=W*d;c.height=H*d;const x=c.getContext('2d');x.scale(d,d);const P=ink||strokes(k).map(s=>s.p);const q0=box(P.flat()),a=q0.x-q0.w/2,b=q0.x+q0.w/2,s=Math.min(H/950,H*.84/Math.max(1,q0.h),W*.8/Math.max(1,q0.w)),by=H/2+q0.y*s;x.lineCap=x.lineJoin='round';x.strokeStyle='#2a2140';x.lineWidth=Math.max(2.5,s*64);P.forEach(q=>{x.beginPath();q.forEach((p,i)=>{const X=W/2+(p[0]-(a+b)/2)*s,Y=by-p[1]*s;i?x.lineTo(X,Y):x.moveTo(X,Y)});if(q.length<2)x.lineTo(W/2+(q[0][0]-(a+b)/2)*s+.1,by-q[0][1]*s);x.stroke()})}

/* ========== 5. RECONOCER LA LETRA ESCRITA DE MEMORIA ==========
   Compara forma, orden del trazo y posición en la pauta con las 26 letras. */
const N=44,alen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s};
function samp(ss){const T=ss.reduce((n,s)=>n+Math.max(20,alen(s)),0)||1,o=[];ss.forEach(s=>{const A=Math.max(20,alen(s)),n=Math.max(1,Math.round(N*A/T));if(s.length<2||alen(s)<1){for(let i=0;i<n;i++)o.push(s[0]);return}const d=dense(s,alen(s)/Math.max(1,n-1)*.9999);for(let i=0;i<n;i++)o.push(d[Math.min(i,d.length-1)])});
  const r=[];for(let i=0;i<N;i++)r.push(o[Math.min(o.length-1,Math.round(i*(o.length-1)/(N-1)))]);return r}
const box=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;p.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)});return{w:b-a,h:d-c,x:(a+b)/2,y:(c+d)/2,t:d,b:c}};
function cut(ss,a,b){const s=ss.map(q=>q.slice()),f=s[0];const A=dense(f,8);s[0]=A.slice(Math.floor(A.length*a),Math.max(2,Math.ceil(A.length*(1-b))));return s}
let TPL=null;const KT=[1.14,1.05,1.35]; /* tolerancia frente a la letra más parecida */
function tpl(){if(TPL)return TPL;TPL={};[...'abcdefghijklmnñopqrstuvxyz'].forEach(l=>{const s=strokes(l).map(q=>q.p);TPL[l]=[[0,0],[.09,0],[0,.07],[.09,.07]].map(([a,b])=>{const p=samp(cut(s,a,b));return{p,b:box(p)}})});return TPL}
function dist(u,ub,t){const s=clamp(t.b.h/Math.max(60,ub.h),.55,1.8),sx=clamp(t.b.w/Math.max(60,ub.w),s*.72,s*1.38);let o=0,c1=0,c2=0;const U=u.map(p=>[(p[0]-ub.x)*sx+t.b.x,(p[1]-ub.y)*s+t.b.y]);
  /* orden: alineación flexible (DTW con banda) */
  const K=9,D=[];for(let i=0;i<N;i++){D[i]=new Float64Array(N).fill(1e9);for(let j=Math.max(0,i-K);j<Math.min(N,i+K+1);j++){const d=Math.hypot(U[i][0]-t.p[j][0],U[i][1]-t.p[j][1]),m=i||j?Math.min(i?D[i-1][j]:1e9,j?D[i][j-1]:1e9,i&&j?D[i-1][j-1]:1e9):0;D[i][j]=d+m}}o=D[N-1][N-1]/N/500;
  for(let i=0;i<N;i++){let a=1e9,b=1e9;for(let j=0;j<N;j++){a=Math.min(a,Math.hypot(U[i][0]-t.p[j][0],U[i][1]-t.p[j][1]));b=Math.min(b,Math.hypot(U[j][0]-t.p[i][0],U[j][1]-t.p[i][1]))}c1+=a;c2+=b}
  const c=(c1+c2)/2/N/500,pos=(Math.abs(ub.t-t.b.t)+Math.abs(ub.b-t.b.b))/500*.13;return{o:o+pos,c:c+pos}}
function read(ink,want){
  ink=ink.filter(s=>s.length);if(!ink.length)return{ok:false,why:'nada'};
  const big=ink.reduce((a,b)=>alen(b)>alen(a)?b:a);if(alen(big)<250)return{ok:false,why:'corto'};
  const u=samp(ink),ub=box(u),T=tpl(),R=Object.keys(T).map(l=>{let o=9,c=9;T[l].forEach(t=>{const d=dist(u,ub,t);o=Math.min(o,d.o);c=Math.min(c,d.c)});return{l,o,c,s:o*.55+c*1.2}}).sort((a,b)=>a.s-b.s);
  const W=R.find(r=>r.l===want),C=R.slice().sort((a,b)=>a.c-b.c)[0];
  if(marcas[want]){const main=box(ink.filter(s=>s===big||box(s).b<330).flat()),mk=ink.some(s=>{const b=box(s);return want==='t'?ink.length>1&&b.w>b.h*1.4&&b.y>220:s!==big&&alen(s)<700&&b.y>main.t-60});if(!mk&&W.s<R[0].s*1.5+.06)return{ok:false,why:'marca',R}}
  const ok=W.s<.42&&(W.s<=R[0].s*KT[0]+.004),shape=W.c<.17&&W.c<=C.c*KT[1]+.002&&W.s<=R[0].s*KT[2]+.01;
  return{ok:ok||shape,order:!ok&&shape,why:'otra',got:R[0].l,R,W}
}

/* ========== 6. MISIÓN ========== */
let run=null;const stage=$('#stage'),acts=$('#acts');let tipTxt='';
function tip(t,o){tipTxt=(o&&o.say)||t;$('#tip').textContent=t;return o&&o.mute?Promise.resolve():say(tipTxt,o&&o.r)}
const face=f=>{$('#tip-i').src='img/pupi-'+f+'.webp'};
const clr=()=>{stage.replaceChildren();acts.replaceChildren()};
const STOP={};const alive=r=>{if(run!==r)throw STOP};
const press=(...bs)=>new Promise(ok=>{acts.replaceChildren(...bs.map(([t,c,v])=>{const b=el(`<button class="btn ${c||''}">${t}</button>`);b.onclick=()=>{acts.replaceChildren();ok(v===undefined?t:v)};return b}))});
const fig=(w,c)=>el(`<div class="fig ${c||''}"><img class="gr" src="${img(w)}" alt=""><img class="co" src="${img(w)}" alt=""></div>`);
const pips=(n,i)=>{$('#pips').innerHTML=Array.from({length:n},(_,j)=>`<i class="${j<i?'on':j===i?'now':''}"></i>`).join('')};
const BIEN=['¡Muy bien!','¡Así se hace!','¡Qué bonita!','¡Bien escrito!'],bien=()=>BIEN[Math.random()*BIEN.length|0];

/* letra: la ves → la repasas → la repasas con menos ayuda → la escribes de memoria */
async function stLetra(r,l){
  const o=L(l);clr();const pad=new Pad(stage);r.pad=pad;let help=0;
  try{
    tip(GUIA[l]);await pad.demo(l);alive(r);
    for(const g of o.m>=2?[1]:[2,1]){
      tip(g>1?'Ahora tú. Sal de la bolita y sigue las flechas.':'Otra vez, ahora sin flechas.');
      const q=await pad.trace(l,{g});alive(r);o.n++;o.d=o.d?o.d*.6+q.dev*.4:q.dev;fxOk();
      await tip(q.off>2?'¡Hecho! Ve despacito y te saldrá más fácil.':bien());alive(r);
    }
    await libre(r,pad,l,'Ahora de memoria. Escríbela tú y pulsa Lista.',h=>help+=h);
    if(!help)o.m=Math.min(3,o.m+1);else if(help>2)o.m=Math.max(0,o.m-1);save();
  }finally{pad.end()}
}
/* escritura libre con pista creciente: vuelve cuando la letra se reconoce o se ha repasado con ayuda */
async function libre(r,pad,l,msg,onHelp){
  let f=0;tip(msg);
  for(;;){
    pad.free(l);const a=await press(['Borrar','w sm','x'],['Ver','w sm','v'],['¡Lista!','g','k']);alive(r);
    if(a==='x')continue;
    if(a==='v'){onHelp(1);acts.replaceChildren();tip(GUIA[l]);await pad.demo(l);alive(r);tip('Te toca.');continue}
    const ink=pad.units(),q=read(ink,l);r.last=q;
    if(q.ok){const k=ink.map(s=>dense(s,45).map(p=>p.map(Math.round))),o=L(l);if(!o.a)o.a=k;o.z=k;save();acts.replaceChildren();fxOk();await tip(q.order?'¡Se lee muy bien! La próxima vez, empieza donde la bolita.':bien());alive(r);return ink}
    if(q.why==='nada'){tip('Escribe la letra con el dedo y luego pulsa Lista.');continue}
    f++;onHelp(1);fxNo();
    if(q.why==='marca'){tip(`¡Casi! Le falta ${marcas[l]}.`);await wait(300);
      /* se conserva lo escrito para que solo añada la marca */
      pad.mode='free';const b=await press(['Borrar','w sm','x'],['¡Lista!','g','k']);alive(r);if(b==='x')continue;const q2=read(pad.units(),l);if(q2.ok){const k=pad.units();fxOk();await tip(bien());alive(r);acts.replaceChildren();return k}continue}
    acts.replaceChildren();
    if(f<2){await tip('Casi. Mira cómo la hace Pupi y prueba otra vez.');alive(r);await pad.demo(l);alive(r);tip('Te toca.')}
    else{tip('Vamos a repasarla juntos.');await pad.trace(l,{g:2});alive(r);fxOk();if(f>=3){await tip('¡Bien! Esa letra la practicaremos más.');alive(r);return strokes(l).map(s=>s.p)}await tip('Ahora tú sola, que ya te la sabes.');alive(r)}
  }
}
/* sonidos: oír la palabra y poner sus letras en orden */
async function stSonidos(r,w){
  clr();const b=B[w],ls=[...w],m=el('<div class="mid"></div>'),bx=el(`<div class="boxes">${ls.map(()=>'<div class="bx"></div>').join('')}</div>`),ti=el('<div class="tiles"></div>');m.append(fig(w,w.length>6?'mini':''),bx,ti);stage.append(m);
  const ex=[];for(const c of ls)for(const k of OTRAS[base(c)]||'')if(ex.length<2&&!ls.some(z=>base(z)===k)&&!ex.includes(k)&&Math.random()<.6)ex.push(k);
  if(!ex.length)ex.push([...'mtpl'].find(k=>!ls.includes(k)));
  let i=0,f=0;const all=ls.concat(w.length>6?[]:ex).map(c=>({c,k:Math.random()})).sort((a,b)=>a.k-b.k);
  const mark=()=>[...bx.children].forEach((e,j)=>e.className='bx'+(j<i?' ok':j===i?' now':''));mark();
  tip(`¿Qué letras suenan en ${w}?`,{say:`Escucha: ${w}. ${slow(w)} Toca las letras en orden.`});
  const sl=()=>{acts.replaceChildren();const q=el('<button class="btn w sm">Oír despacio</button>');q.onclick=()=>say(slow(w),.6);acts.append(q)};sl();
  await new Promise(ok=>{all.forEach(({c})=>{const t=el(`<button class="tile">${c}</button>`);t.c=c;ti.append(t);t.onclick=()=>{
      if(i>=ls.length)return;
      if(c===ls[i]){bx.children[i].textContent=c;t.classList.add('off');i++;f=0;ti.querySelectorAll('.glow').forEach(e=>e.classList.remove('glow'));mark();fxOk();
        if(i===ls.length){ok()}else if(ls[i]==='h')say('Ahora una letra muda: no suena, pero se escribe.')}
      else{t.classList.remove('no');void t.offsetWidth;t.classList.add('no');fxNo();f++;const o=base(c);
        if(ls[i]==='h')tip('Aquí va la hache. No suena, pero se escribe.');
        else tip(EJ[o]===w?'Esa va en otro sitio. Escucha otra vez.':`Esa es la de ${EJ[o]}. Escucha otra vez.`,{say:`Esa ${EJ[o]===w?'va en otro sitio':'es la de '+EJ[o]}. Escucha: ${slow(w)}`});
        if(f>1)[...ti.children].filter(e=>e.c===ls[i]&&!e.classList.contains('off')).slice(0,1).forEach(e=>e.classList.add('glow'))}}})});
  alive(r);acts.replaceChildren();mark();fxYay();await tip(`¡Sí! ${w}.`,{say:`¡Sí! ${slow(w)} ${w}.`});alive(r);await wait(300);alive(r)
}
/* palabra ligada: el color vuelve al bicho a medida que escribe */
async function stPalabra(r,w,g){
  clr();const f=fig(w,'mini');stage.append(f);const pad=new Pad(stage);r.pad=pad;const parts=TRAZOS[w]?[w]:B[w].s;
  try{let i=0;for(const k of parts){
      tip(i?'Sigue con el siguiente trozo.':'Escribe su nombre y le volverá el color.',{say:(i?'Sigue: ':'Escribe su nombre y le volverá el color: ')+k+'.'});
      const q=await pad.trace(k,{g:g==null?2:g,prog:p=>f.style.setProperty('--p',((i+p)/parts.length*100).toFixed(0)+'%')});alive(r);i++;if(i<parts.length){fxOk();await wait(500);alive(r)}}
    await wait(450);alive(r)
  }finally{pad.end()}
}
async function stFiesta(r,w,c,txt){clr();const m=el('<div class="mid"></div>'),f=fig(w,'big yay');f.style.setProperty('--p','100%');if(c)f.querySelectorAll('img').forEach(i=>i.src=img(w,1));m.append(f,el(`<div class="nm">${w}</div>`));stage.append(m);fxYay();confetti();face('c');tip(txt);await press(['Seguir','g']);face('t');alive(r)}
/* dictado: escribe de memoria, letra a letra, una palabra aprendida hace días */
async function stDictado(r,w){
  clr();const ls=[...w],top=el('<div style="display:flex;align-items:center;gap:10px;width:100%;padding-bottom:10px"></div>'),bx=el(`<div class="boxes">${ls.map(()=>'<div class="bx"><canvas></canvas></div>').join('')}</div>`),f=fig(w,'mini');f.style.width='min(22vw,90px)';f.style.setProperty('--p','100%');top.append(f,bx);stage.append(top);const pad=new Pad(stage);r.pad=pad;let help=0;
  try{for(let i=0;i<ls.length;i++){[...bx.children].forEach((e,j)=>{e.classList.toggle('now',j===i)});const c=base(ls[i]);const t=i?'¿Qué letra sigue?':'Dictado. Escribe su nombre, letra a letra.';r.slow=w;
      pad.free(c);const ink=await libreDic(r,pad,c,t,i?`${w}. ${slow(w)} ¿Qué letra sigue?`:`Dictado. Escribe: ${w}. ${slow(w)} ¿Cuál es la primera letra?`,h=>help+=h,ls[i]);
      bx.children[i].classList.add('ok');const all=ink.slice();if(ls[i]!==c&&ls[i]!=='ñ'){const z=box(all.flat());all.push([[z.x+60,780],[z.x-40,660]])}mini(bx.children[i].firstChild,all)}
    return help
  }finally{r.slow=null;pad.end()}
}
async function libreDic(r,pad,l,t,s,onHelp,real){
  let f=0;tip(t,{say:s});
  for(;;){pad.free(l);const a=await press(['Borrar','w sm','x'],['Oír','w sm','o'],['¡Lista!','g','k']);alive(r);
    if(a==='x')continue;if(a==='o'){const w=r.slow;const keep=pad.ink;say(`${w}. ${slow(w)}`,.65);pad.free(l);pad.ink=keep;pad.draw();continue}
    const ink=pad.units(),q=read(ink,l);r.last=q;
    if(q.ok){fxOk();if(real!==l&&real!=='ñ')await tip('¡Bien! Y lleva tilde. Te la pongo yo.');alive(r);return ink}
    if(q.why==='nada'){tip('Escribe la letra y luego pulsa Lista.');continue}
    f++;onHelp(1);fxNo();acts.replaceChildren();
    if(q.why==='marca')await tip(`¡Casi! Acuérdate de ${marcas[l]}.`);
    else if(f===1)await tip(l==='h'?'Pista: es una letra que no suena.':'No me ha salido leerla. Escucha otra vez y prueba.',{say:l==='h'?'Pista: es una letra que no suena.':`Escucha otra vez: ${slow(r.slow)}`});
    else{await tip(`Es esta: la de ${EJ[l]}. Repásala.`);alive(r);await pad.trace(l,{g:2});alive(r);fxOk();return strokes(l).map(s=>s.p)}
    alive(r)}
}
/* del dedo al lápiz */
async function stPapel(r,w){
  clr();const m=el(`<div class="mid" style="gap:12px"><div class="pad" style="flex:none;height:min(30vh,210px)"></div><ol class="pap"><li>Coge tu cuaderno y un lápiz.</li><li>Escribe «${w}» tres veces.</li><li>Rodea la que más te guste.</li></ol></div>`);stage.append(m);const h=m.firstChild;const parts=TRAZOS[w]?w:null;
  if(parts){const p=new Pad(h.parentNode);h.replaceWith(p.h);p.h.style.cssText='flex:none;height:min(30vh,210px)';p.mode='shown';p.set(w);p.size();r.pad=p}else{h.replaceWith(el(`<div class="nm">${w}</div>`))}
  tip('Ahora con lápiz, que es como más se aprende.',{say:`Ahora con lápiz. Coge tu cuaderno, escribe ${w} tres veces y rodea la que más te guste.`});
  const a=await press(['Luego','w sm',0],['¡Ya está!','g',1]);alive(r);if(a){S.paper++;save();fxYay();confetti();await tip('¡Campeona! Enséñasela a alguien de casa.');alive(r);await wait(500);alive(r)}if(r.pad)r.pad.end()
}
async function mision(w){
  const r=run={};$('#play').hidden=false;document.body.style.overflow='hidden';face('t');const b=B[w],rep=due(w);
  const ls=[...new Set([...w].map(base))],st=ls.slice().sort((x,y)=>(L(x).m-L(y).m)||((y===b.l)-(x===b.l)))[0],n=rep?6:5;
  try{
    pips(n,0);clr();const m=el('<div class="mid"></div>');m.append(fig(w,'big'));stage.append(m);
    tip(`¡Oh! ${b.a==='el'?'El':'La'} ${w} se ha quedado sin color. ¿Le ayudas?`);await press(['¡Vamos!','']);alive(r);
    await stLetra(r,st);pips(n,1);await stSonidos(r,w);pips(n,2);await stPalabra(r,w);
    S.ses++;S.w[w]={box:1,due:S.ses};S.dn++;save();pips(n,3);
    await stFiesta(r,w,0,`¡Has devuelto el color ${b.a==='el'?'al':'a la'} ${w}!`);
    let i=3;if(rep){pips(n,++i-0);await repaso(r,rep)}
    pips(n,n-1);await stPapel(r,w);pips(n,n);
    clr();const f=el(`<div class="mid"><div class="fig big"><img src="img/pupi-${S.dn>=2?'dormido':'c'}.webp" alt=""></div></div>`);stage.append(f);
    if(S.dn>=2){face('dormido');tip('Pupi tiene sueño. ¡Mañana escribimos más!')}else tip('¡Misión cumplida!');
    const a=await press(['Volver a la isla',S.dn>=2?'':'w','h'],...(next()?[[S.dn>=2?'Una más':'Otra misión',S.dn>=2?'w sm':'','o']]:[]));alive(r);
    if(a==='o')return mision(next());salir();
  }catch(e){if(e!==STOP)throw e}
}
async function repaso(r,w){const h=await stDictado(r,w),o=S.w[w];alive(r);const g=o.c;if(h<=1){o.box=Math.min(5,o.box+1);o.c=1}else o.box=1;o.due=S.ses+[0,1,2,4,8,12][o.box];save();
  await stFiesta(r,w,o.c,h<=1?(g?'¡Te acuerdas de todo!':'¡Lo has escrito de memoria y ha crecido!'):'¡Palabra escrita! Otro día la repetimos.')}
async function solo(f){const r=run={};$('#play').hidden=false;$('#sheet').hidden=true;document.body.style.overflow='hidden';face('t');pips(1,0);try{await f(r);salir()}catch(e){if(e!==STOP)throw e}}
function salir(){run=null;hush();clr();$('#play').hidden=true;document.body.style.overflow='';casa()}
$('#p-x').onclick=()=>{salir()};$('#p-say').onclick=()=>{S.mute=false;save();say(tipTxt)};

/* confeti */
function confetti(){if(calm)return;const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const P=Array.from({length:90},(_,i)=>({x:innerWidth/2,y:innerHeight*.4,a:Math.random()*6.3,v:3+Math.random()*9,c:COL.concat('#ffd23f','#3fb862')[i%7],r:5+Math.random()*6,s:Math.random()*6}));let t=0;const f=()=>{x.clearRect(0,0,c.width,c.height);if(t++>110)return;P.forEach(p=>{p.x+=Math.cos(p.a)*p.v;p.y+=Math.sin(p.a)*p.v+t*.07;p.v*=.975;x.save();x.translate(p.x,p.y);x.rotate(p.s+t*.1);x.globalAlpha=Math.max(0,1-t/110);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});requestAnimationFrame(f)};f()}

/* ========== 7. PANTALLAS ========== */
const STAR='<svg class="st" viewBox="0 0 24 24"><path d="M12 2l3 6.300 6.800.8-5 4.700 1.300 6.800L12 17.200 5.900 20.600l1.300-6.800-5-4.700L9 8.300z" fill="#ffd23f" stroke="#2a2140" stroke-width="1.800" stroke-linejoin="round"/></svg>';
function casa(){
  const n=next(),b=$('#h-bug');if(n){b.src=img(n);b.className='gray';b.alt=n;$('#h-say').textContent='¡He perdido mi color! ¿Escribes mi nombre?';$('#b-go').textContent='¡A escribir!'}
  else{b.src='img/pupi-c.webp';b.className='';$('#h-say').textContent='¡Toda la isla tiene color! Vamos a repasar.';$('#b-go').textContent='Dictado'}
  $('#zones').innerHTML=ZONAS.map(z=>`<section class="zone" style="background:${z.c}"><h2>${z.n}</h2><p>${z.d}</p><div class="bugs">${z.w.map(([w])=>{const o=S.w[w],c=o?'':w===n?'next':'lock';return`<button class="bug ${c}" data-w="${w}" aria-label="${o?w:w===n?'Siguiente bicho':'Bicho por descubrir'}"><img loading="lazy" src="${img(w,o&&o.c)}" alt=""><b>${w}</b>${o&&o.c?STAR:''}</button>`}).join('')}</div></section>`).join('');
}
$('#zones').onclick=e=>{const b=e.target.closest('.bug');if(!b)return;const w=b.dataset.w;
  if(S.w[w]){say(`${B[w].a} ${w}`);ask(`<h2>${B[w].a} ${w}</h2><div class="nm" style="font-size:44px">${w}</div><div class="row"><button class="btn sm" data-v="t">Repasar</button><button class="btn sm g" data-v="d">De memoria</button></div><button class="btn sm w" data-v="">Cerrar</button>`).then(v=>{if(v==='t')solo(async r=>{await stPalabra(r,w,1);await stFiesta(r,w,S.w[w].c,bien())});if(v==='d')solo(r=>repaso(r,w))})}
  else if(w===next())mision(w);else{fxNo();say('Ese bicho todavía no. Primero, el siguiente.')}};
$('#b-go').onclick=()=>{const n=next();if(n)mision(n);else solo(r=>repaso(r,due()||ORD[Math.random()*ORD.length|0]))};
function ask(h){return new Promise(ok=>{const a=$('#ask');a.innerHTML=`<div class="ask"><div>${h}</div></div>`;a.onclick=e=>{const b=e.target.closest('[data-v]');if(b){a.innerHTML='';ok(b.dataset.v)}}})}
const sheet=(t,h,c)=>{$('#sheet-in').className=c||'';$('#sheet-in').innerHTML=`<div class="hd"><button class="rb" id="s-x" aria-label="Volver"><svg viewBox="0 0 24 24"><path d="M14.500 5 7.500 12l7 7"/></svg></button><h2>${t}</h2></div>${h}`;$('#sheet').hidden=false;$('#sheet').scrollTop=0;$('#s-x').onclick=()=>{$('#sheet').hidden=true;casa()}};
function taller(){sheet('Taller de letras',FAM.map(([n,l])=>`<h3>${n}</h3><div class="lets">${[...l].map(c=>`<button class="let" data-l="${c}" aria-label="Letra ${c}">${c}<i>${[0,1,2].map(i=>`<u class="${(S.l[c]||{m:0}).m>i?'on':''}"></u>`).join('')}</i></button>`).join('')}</div>`).join(''));
  $('#sheet-in').onclick=e=>{const b=e.target.closest('[data-l]');if(b)solo(r=>stLetra(r,b.dataset.l)).then(()=>{if(!run)taller()})}}
$('#b-let').onclick=taller;
/* familias */
async function puerta(){const a=6+Math.random()*3|0,b=6+Math.random()*3|0,o=[...new Set([a*b,a*b+a,a*b-b,a*b+7])].sort(()=>Math.random()-.5);const v=await ask(`<h2>Solo para mayores</h2><p>¿Cuánto es ${a} × ${b}?</p><div class="row">${o.map(n=>`<button class="btn sm w" data-v="${n}">${n}</button>`).join('')}</div><button class="btn sm" data-v="">Volver</button>`);if(+v===a*b)familias()}
function familias(){
  const W=Object.keys(S.w),K=Object.keys(S.l).filter(l=>S.l[l].n),ok=K.filter(l=>S.l[l].m>=2),mal=K.filter(l=>S.l[l].m<1||S.l[l].d>.55),seg=(k,o)=>`<div class="seg" data-k="${k}">${o.map(([v,t])=>`<button data-s="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')}</div>`;
  const dib=K.filter(l=>S.l[l].a);
  sheet('Zona de familias',`
  <div class="kpi"><div><b>${W.length}</b>palabras de ${ORD.length}</div><div><b>${ok.length}</b>letras seguras de 26</div><div><b>${S.paper}</b>retos en papel</div></div>
  <h3>Qué reforzar</h3><p>${mal.length?'Conviene practicar: <b>'+mal.join(', ')+'</b>. La próxima misión elige primero la letra menos segura de cada palabra.':K.length?'Ninguna letra da problemas ahora mismo.':'Aún no hay datos. Aparecerán tras la primera misión.'}</p>
  ${dib.length?`<h3>Su letra, primera y última vez</h3><div class="cmp">${dib.map(l=>`<div><canvas data-i="${l}a"></canvas><canvas data-i="${l}z"></canvas><br>${l}</div>`).join('')}</div>`:''}
  <h3>Margen al repasar</h3>${seg('tol',[[0,'Amplio'],[1,'Normal'],[2,'Preciso']])}
  <h3>Velocidad de la voz</h3>${seg('rate',[[.7,'Lenta'],[.85,'Normal'],[1,'Rápida']])}
  <h3>Sonido</h3>${seg('mute',[[false,'Activado'],[true,'Silencio']])}
  <h3>Empezar desde</h3>${seg('from',ZONAS.slice(0,3).map((z,i)=>[i,z.n]))}<div style="height:8px"></div>${seg('from',ZONAS.slice(3).map((z,i)=>[i+3,z.n]))}
  <h3>Cómo acompañarla</h3><ul><li>Una o dos misiones al día bastan. Es mejor poco y a menudo.</li><li>No os saltéis el reto en papel. El dedo enseña el recorrido, pero la presión y el agarre solo se entrenan con lápiz.</li><li>Papel un poco inclinado, pies apoyados y lápiz sujeto sin apretar.</li><li>Elogia algo concreto: «qué bien has cerrado la a».</li><li>Los colores de la pauta indican la altura: cielo para las letras altas, hierba para todas y tierra para las que bajan.</li><li>Cada colegio tiene su modelo de letra. Si alguna se escribe distinto en su cuaderno, manda la del colegio.</li></ul>
  <h3>Copiar o cargar el progreso</h3><div id="copia"></div>
  <p style="margin-top:18px">El progreso se guarda solo en este navegador. La app no envía ningún dato.</p>
  <p style="margin-top:22px"><button class="btn sm w" id="f-r">Borrar todo el progreso</button></p>`,'fam');
  $('#sheet-in').querySelectorAll('canvas[data-i]').forEach(c=>{const[l,k]=[...c.dataset.i];mini(c,S.l[l][k])});
  $('#sheet-in').onclick=e=>{const b=e.target.closest('[data-s]');if(b){const k=b.parentNode.dataset.k;S[k]=JSON.parse(b.dataset.s);save();$('#sheet-in').querySelectorAll(`[data-k="${k}"] button`).forEach(x=>x.setAttribute('aria-pressed',x===b));if(k==='rate')say('Así suena la voz de Pupi.')}};
  copiaProgreso($('#copia'),{app:'LETRAS',clave:KEY,btn:'btn sm w',valida:d=>{if(!d||typeof d.w!=='object'||!d.w||typeof d.l!=='object'||!d.l)return null;for(const w in d.w)if(!B[w])delete d.w[w];for(const l in d.l)if(!GUIA[l])delete d.l[l];return d},
    resumen:d=>'palabras: '+Object.keys(d.w||{}).length+', letras seguras: '+Object.keys(d.l||{}).filter(l=>d.l[l].m>=2).length});
  $('#f-r').onclick=()=>ask('<h2>¿Borrar todo?</h2><p>Se perderán los bichos y las letras conseguidas. No se puede deshacer.</p><div class="row"><button class="btn sm w" data-v="">Cancelar</button><button class="btn sm" data-v="1">Borrar</button></div>').then(v=>{if(v){S=JSON.parse(JSON.stringify(S0));S.day=hoy();save();familias()}});
}
$('#b-fam').onclick=puerta;
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
document.addEventListener('gesturestart',e=>e.preventDefault());
casa();
window.__isla={read,strokes,S:()=>S,run:()=>run}; /* solo para pruebas */
})();
