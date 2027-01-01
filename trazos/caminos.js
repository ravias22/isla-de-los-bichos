/* Los caminos de Pupi — primeros trazos, números y vocales mayúsculas para 3 años.
   No hay fallos: si el dedo se sale, Pupi se para y espera. */
(function(){
'use strict';
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ===== DATOS. Trazos en una caja de 100 × 130, en el orden y sentido en que se escriben ===== */
let esp='';for(let i=0;i<=60;i++){const t=i/60,a=-Math.PI/2-t*Math.PI*3.6,r=44-36*t;esp+=(i?'L':'M')+(50+Math.cos(a)*r).toFixed(1)+' '+(65+Math.sin(a)*r).toFixed(1)}
const T={
 h:{g:'r',p:['M12 66H82'],q:'oso',d:'Lleva a Pupi con el oso.'},
 v:{g:'r',p:['M50 16V104'],q:'rana',d:'Baja recto hasta la rana.'},
 d:{g:'r',p:['M18 20 78 98'],q:'gato',d:'Baja por el tobogán hasta el gato.'},
 s:{g:'r',p:['M50 110V24'],q:'loro',d:'Sube recto hasta el loro.'},
 arco:{g:'c',p:['M14 92C14 18 84 18 84 88'],q:'tiburon',d:'Salta por encima, hasta el tiburón.'},
 valle:{g:'c',p:['M14 38C14 112 84 112 84 42'],q:'foca',d:'Baja y sube, hasta la foca.'},
 olas:{g:'c',p:['M8 66C18 26 30 26 37 66S56 106 65 66S80 32 90 58'],q:'pato',d:'Ve por las olas hasta el pato.',w:15},
 picos:{g:'r',p:['M10 96 30 36 50 96 70 36 88 88'],q:'oveja',d:'Sube y baja las montañas.',w:15},
 circulo:{g:'o',p:['M50 27A38 38 0 0 0 50 103A38 38 0 0 0 50 27'],c:'pato',d:'Da la vuelta entera al charco.'},
 sol:{g:'o',p:['M50 41A24 24 0 0 0 50 89A24 24 0 0 0 50 41'],d:'Da una vuelta pequeña, como una pelota.'},
 espiral:{g:'o',p:[esp],w:11,d:'Gira y gira hasta el centro.'},
 huevo:{g:'o',p:['M50 18C26 18 14 52 14 74S28 112 50 112S86 96 86 74S74 18 50 18'],d:'Da la vuelta a un huevo gigante.'},
 1:{g:'n',p:['M28 42 56 15V115'],q:'leon',n:'una fresa'},
 2:{g:'n',p:['M20 42C22 22 36 14 50 14C70 14 80 28 78 44C75 66 42 90 20 115H82'],q:'gato',n:'dos fresas'},
 3:{g:'n',p:['M22 28C32 15 44 13 52 13C70 13 78 25 78 37C78 54 62 62 44 62C66 62 82 72 82 89C82 106 66 117 50 117C36 117 26 111 18 100'],q:'mono',n:'tres fresas'},
 4:{g:'n',p:['M58 15 16 80H88','M64 48V117'],q:'vaca',n:'cuatro fresas'},
 5:{g:'n',p:['M30 15V60C38 52 46 50 54 50C74 50 84 64 84 82C84 104 68 117 48 117C34 117 24 111 16 102','M30 15H80'],q:'rana',n:'cinco fresas'},
 6:{g:'n',p:['M68 14C42 24 18 54 18 84C18 104 32 117 50 117S82 104 82 86S68 58 50 58C36 58 25 67 21 78'],q:'loro',n:'seis fresas'},
 7:{g:'n',p:['M18 15H82L40 117'],q:'jirafa',n:'siete fresas'},
 8:{g:'n',p:['M74 32C70 10 28 10 28 36C28 62 80 62 80 92C80 110 66 117 50 117S20 110 20 92C20 62 74 62 74 32'],q:'foca',n:'ocho fresas',w:14},
 9:{g:'n',p:['M80 42C80 24 66 14 50 14S20 26 20 42S34 70 50 70S80 58 80 42C82 72 76 98 58 117'],q:'pato',n:'nueve fresas'},
 0:{g:'n',p:['M50 15C26 15 20 42 20 65S26 117 50 117S80 88 80 65S74 15 50 15'],q:'buho',n:'ninguna'},
 I:{g:'l',p:['M50 15V115'],q:'iguana'},
 O:{g:'l',p:['M50 15C22 15 14 42 14 65S24 115 50 115S86 90 86 65S78 15 50 15'],q:'oso'},
 U:{g:'l',p:['M20 15V75C20 103 34 115 50 115S80 103 80 75V15'],q:'uva'},
 E:{g:'l',p:['M24 15V115','M24 15H80','M24 65H70','M24 115H80'],q:'erizo'},
 A:{g:'l',p:['M50 15 16 115','M50 15 84 115','M30 78H70'],q:'abeja'}};
const ART={oso:'El oso',iguana:'La iguana',uva:'La uva',erizo:'El erizo',abeja:'La abeja'};
const G=[['r','Rectos','#a9e07c',['h','v','s','d','picos'],['d-arbol','d-flores']],['c','Curvas','#86d8f2',['arco','valle','olas'],['d-palmera','d-conchas']],['o','Círculos','#ffe19a',['circulo','sol','huevo','espiral'],['d-palmera','d-conchas']],['n','Números','#cdbfff',['1','2','3','4','5','6','7','8','9','0'],['d-rosa','d-seta']],['l','Vocales','#ffc2a0',['I','O','U','E','A'],['d-rosa','d-bayas']]];
const GR={};G.forEach(g=>GR[g[0]]=g);
/* De lo fácil a lo difícil: cada letra o número llega después de los trazos que necesita */
const PLAN=['h','v','I','1','s','arco','2','valle','U','circulo','O','3','sol','d','0','4','E','huevo','7','olas','5','picos','A','6','espiral','9','8'];
const NUM=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'];
const FUERA=['Haz una bolita de plastilina y luego un churro largo.','Dibuja un sol muy grande en un papel.','Echa harina en un plato y haz círculos con el dedo.','Camina por una línea del suelo sin salirte.','Busca tres cosas redondas por casa.','Dibuja un camino y pasea por él un muñeco.','Haz una vocal con macarrones.','Cuenta los dedos de tus pies.'];
/* ===== PROGRESO ===== */
const KEY='isla-trazos-v1',S0={d:{},tol:1,mute:false,rate:.8,f:0};let S=Object.assign({},S0,{d:{}});try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},n=k=>S.d[k]||0;
/* ===== VOZ Y SONIDO ===== */
let AC,voice=null,TTS=null,sid=0;
function tone(f,t,d,v,ty){if(S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v||.12,a+.015);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g);g.connect(AC.destination);o.start(a);o.stop(a+d+.05)}catch(e){}}
const ESC=[262,294,330,392,440,523,587,659,784,880,1047,1175,1319],nota=i=>tone(ESC[Math.max(0,Math.min(ESC.length-1,i))],0,.35,.11,'triangle'),fiesta=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.1,.3,.12,'triangle'));
const NO=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo\b|grandma|grandpa|abuel|reed|rocko|sandy|shelley|junior|ralph|fred/i;
const vs=v=>{const m=(v.name+' '+v.voiceURI).toLowerCase();if(NO.test(m))return -99;let s=/^es[-_]es/i.test(v.lang)?20:/^es/i.test(v.lang)?8:-99;if(/premium/.test(m))s+=12;else if(/enhanced|mejorad|neural|natural/.test(m))s+=9;if(/m[oó]nica|marisol|google español|helena|laura|elvira/.test(m))s+=5;return s};
const pick=()=>{try{voice=speechSynthesis.getVoices().filter(v=>vs(v)>0).sort((a,b)=>vs(b)-vs(a))[0]||null}catch(e){}};try{pick();speechSynthesis.onvoiceschanged=pick}catch(e){}
(async()=>{try{if(window.claude&&claude.use)TTS=await claude.use('tts')}catch(e){}})();
function say(t){const id=++sid;if(S.mute)return wait(Math.min(1800,400+t.length*35));
  const dev=()=>new Promise(ok=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';if(voice)u.voice=voice;u.rate=S.rate;u.pitch=1.1;u.onend=u.onerror=ok;speechSynthesis.speak(u)}catch(e){ok()}});
  return Promise.race([!voice&&TTS?TTS.speak(t,{language:'es-ES',voice:'airy',rate:Math.max(.7,S.rate)}).catch(()=>id===sid?dev():0):dev(),wait(900+t.length*115)])}
const hush=()=>{sid++;try{speechSynthesis.cancel()}catch(e){}try{TTS&&TTS.stop()}catch(e){}};
let tipT='';const tip=(t,v)=>{tipT=v||t;$('#tip').textContent=t;return say(tipT)};
/* ===== DIBUJO ===== */
const sv=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
const probe=sv('path',{});
function pts(d){probe.setAttribute('d',d);const L=probe.getTotalLength(),N=Math.ceil(L/1.2),o=[];for(let i=0;i<=N;i++){const p=probe.getPointAtLength(L*i/N);o.push([p.x,p.y])}return{o,L}}
const road=(w,cls)=>p=>`<path d="${p}" stroke="#2a2140" stroke-width="${w+5}"/>`;
const mini=k=>{const t=T[k],w=(t.w||17)*(t.w===11?.9:1);return`<svg class="p" viewBox="-6 -2 112 134" fill="none" stroke-linecap="round" stroke-linejoin="round">${t.p.map(road(w)).join('')}${t.p.map(p=>`<path d="${p}" stroke="${n(k)?'#ff8a3d':'#ffe9b8'}" stroke-width="${w}"/>`).join('')}<circle cx="${pts(t.p[0]).o[0][0]}" cy="${pts(t.p[0]).o[0][1]}" r="5" fill="#2a2140"/></svg>`};
const STAR='<svg class="st" viewBox="0 0 24 24"><path d="M12 2l3 6.300 6.800.800-5 4.700 1.300 6.800L12 17.200 5.900 20.600l1.300-6.800-5-4.700L9 8.300z" fill="#ffd23f" stroke="#2a2140" stroke-width="1.800" stroke-linejoin="round"/></svg>';
const FRESA='<svg viewBox="0 0 40 40"><path d="M20 38C8 32 3 20 7 13c3-5 9-4 13-1 4-3 10-4 13 1 4 7-1 19-13 25Z" fill="#ef3e4a" stroke="#2a2140" stroke-width="2.500"/><path d="M20 12c-5 1-9-1-11-5 4-1 7 0 9 2l2-7 2 7c2-2 5-3 9-2-2 4-6 6-11 5Z" fill="#46b55a" stroke="#2a2140" stroke-width="2" stroke-linejoin="round"/><g fill="#ffe08a"><ellipse cx="13" cy="19" rx="1.300" ry="1.900"/><ellipse cx="20" cy="21" rx="1.300" ry="1.900"/><ellipse cx="27" cy="19" rx="1.300" ry="1.900"/><ellipse cx="16" cy="27" rx="1.300" ry="1.900"/><ellipse cx="24" cy="27" rx="1.300" ry="1.900"/></g></svg>';
const st=$('#st');
/* ===== CAMINO: el corazón del juego ===== */
const PINT=['#2f8df0','#ff4fa0','#8a5cf6','#22a96b','#e5484d'];
function camino(r,k,o){return new Promise(done=>{
  const t=T[k],W=t.w||17,gr=GR[t.g],R=t.p.map(pts);st.replaceChildren();
  const s=sv('svg',{viewBox:'-12 -8 124 150',fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},st);
  const im=(h,x,y,w,c)=>{const i=sv('image',{href:`img/${h}.webp`,x:x-w/2,y:y-w/2,width:w,height:w},s);if(c)i.setAttribute('class',c);return i};
  im(gr[4][0],t.g==='n'||t.g==='l'?-3:4,t.g==='n'||t.g==='l'?-1:6,24);im(gr[4][1],100,130,22);
  if(t.c){im('charco',50,66,50);im(t.c,50,62,26)}
  t.p.forEach(p=>sv('path',{d:p,stroke:'#2a2140','stroke-width':W+4.5},s));t.p.forEach(p=>sv('path',{d:p,stroke:o.rep?'#fff':'#ffedc2','stroke-width':W},s));
  t.p.forEach(p=>sv('path',{d:p,stroke:'#d9b36a','stroke-width':1.6,'stroke-dasharray':'.1 6'},s));
  const tr=R.map((x,i)=>sv('path',{d:t.p[i],stroke:PINT[(i+(o.rep||0)*2)%5],'stroke-width':W-1,'stroke-dasharray':`0 ${x.L+50}`,opacity:0},s));
  if(t.q&&t.g!=='n'&&t.g!=='l'){const z=R[0].o,e=z[z.length-1];im(t.q,Math.min(98,e[0]+4),e[1]+(k==='s'?-10:k==='v'?14:0),29)}
  const ring=sv('circle',{r:14,stroke:'#ff8a3d','stroke-width':3,opacity:0},s),hd=sv('g',{},s),PW=22;sv('circle',{r:11.5,fill:'#fff',stroke:'#2a2140','stroke-width':1.8},hd);sv('image',{href:'img/pupi-cara.webp',x:-PW/2,y:-PW/2-1,width:PW,height:PW},hd);
  const hand=sv('g',{opacity:0},s);sv('path',{d:'M-2 0v-9a2.600 2.600 0 0 1 5.200 0v5l7 1.500c2 .500 3 2 2.600 4l-1.400 7c-.400 2-1.800 3-3.800 3H2c-1.600 0-2.800-.700-3.600-2L-6 3c-1-2 1.400-3.600 3-2.200Z',fill:'#fff',stroke:'#2a2140','stroke-width':1.600,transform:'translate(0 11) scale(1.25)'},hand);
  let si=0,i=0,pid=null,last=null,dem=false,note=-1,idle=Date.now(),end=false,raf=0;const TOL=[24,18,13.5][S.tol]*(t.w===11?.72:1);
  const at=(j,q)=>R[j].o[Math.min(R[j].o.length-1,Math.max(0,Math.round(q)))],put=(e,p)=>e.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
  const paint=(j,q)=>{tr[j].setAttribute('opacity',q>0?1:0);tr[j].setAttribute('stroke-dasharray',`${(R[j].L*q/(R[j].o.length-1)).toFixed(1)} ${R[j].L+50}`)};
  put(hd,at(0,0));
  const un=e=>{const m=s.getScreenCTM().inverse();return[e.clientX*m.a+m.e,e.clientY*m.d+m.f]};
  const stop=()=>{dem=false;hand.setAttribute('opacity',0);for(let j=si;j<R.length;j++)paint(j,j===si?i:0);put(hd,at(si,i))};
  /* demostración con la mano; tocar a Pupi la interrumpe */
  async function demo(all){if(end||pid!=null)return;dem=true;const me=demo.n=(demo.n||0)+1;for(let j=si;j<(all?R.length:si+1);j++){let q=j===si?i:0;const N=R[j].o.length-1;let t0=performance.now();put(hd,at(j,q));put(hand,at(j,q));hand.setAttribute('opacity',1);
      await new Promise(ok=>{const f=x=>{if(r.dead||end)return ok();if(!dem||demo.n!==me)return ok();q+=Math.min(50,x-t0)*.052;t0=x;const p=at(j,q);put(hd,p);put(hand,p);paint(j,Math.min(q,N));q>=N?ok():requestAnimationFrame(f)};requestAnimationFrame(f)});if(!dem||demo.n!==me||r.dead)return;await wait(260)}
    if(!dem||demo.n!==me)return;stop();idle=Date.now()}
  function adv(p){const z=R[si].o,w=Math.ceil(TOL*1.05/1.2);let b=1e9,bi=i;for(let j=i;j<=Math.min(z.length-1,i+w);j++){const d=Math.hypot(p[0]-z[j][0],p[1]-z[j][1]);if(d<b-.01){b=d;bi=j}}
    if(b>TOL)return;if(bi>i){i=bi;paint(si,i);put(hd,z[i]);const q=Math.floor(i/(z.length-1)*11);if(q!==note){note=q;nota(q)}}
    if(i>=z.length-1-Math.min(TOL*.55/1.2,z.length*.25)){paint(si,z.length-1);si++;i=0;note=-1;last=null;if(si>=R.length){end=true;clearInterval(tm);put(hd,z[z.length-1]);hand.setAttribute('opacity',0);ring.setAttribute('opacity',0);setTimeout(done,350)}else{pid=null;put(hd,at(si,0));tone(880,0,.2);say('¡Otro!')}}}
  const dn=e=>{e.preventDefault();if(end)return;const p=un(e),h=at(si,i);if(Math.hypot(p[0]-h[0],p[1]-h[1])<TOL*1.7){if(dem)stop();pid=e.pointerId;last=p;idle=Date.now();try{s.setPointerCapture(pid)}catch(_){}adv(p)}else if(dem){stop();idle=Date.now()-2500}else idle=Date.now()-5000};
  const mv=e=>{if(end||e.pointerId!==pid||!last)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(q=>{if(!last||pid==null)return;const p=un(q),D=Math.hypot(p[0]-last[0],p[1]-last[1]),m=Math.max(1,Math.ceil(D/2.5)),a=last;for(let j=1;j<=m&&last;j++)adv([a[0]+(p[0]-a[0])*j/m,a[1]+(p[1]-a[1])*j/m]);if(last)last=p});idle=Date.now()};
  const up=e=>{if(e.pointerId===pid){pid=null;last=null;idle=Date.now()}};
  s.addEventListener('pointerdown',dn);s.addEventListener('pointermove',mv);s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);
  /* ayuda si se queda parada: el aro llama la atención y la mano enseña el tramo */
  let rg=0;const tm=setInterval(()=>{if(r.dead)return clearInterval(tm);const h=at(si,i);ring.setAttribute('cx',h[0]);ring.setAttribute('cy',h[1]);rg=(rg+1)%8;ring.setAttribute('r',12+rg);ring.setAttribute('opacity',pid==null&&!dem&&!end?1-rg/8:0);if(!dem&&pid==null&&Date.now()-idle>7000){say('Pon el dedo en Pupi y llévalo por el camino.');demo(false)}},110);
  r.cam={T:()=>R.slice(si).map((x,j)=>x.o.slice(j?0:i)),svg:s,k,dem:()=>dem};
  if(!o.rep)demo(true)})}
/* ===== CONTAR: primero la cantidad, después el número ===== */
function contar(r,k){return new Promise(async done=>{const t=T[k],N=+k,c=document.createElement('div');c.className='ctr';st.replaceChildren(c);
  c.innerHTML=`<img class="b" src="img/${t.q}.webp" alt="" style="width:min(50vw,30vh,220px)"><div class="food"></div>`;const f=c.lastChild;
  if(!N){f.innerHTML='<button class="plate" aria-label="Plato vacío"><svg viewBox="0 0 120 60"><ellipse cx="60" cy="32" rx="56" ry="24" fill="#fff" stroke="#2a2140" stroke-width="4"/><ellipse cx="60" cy="29" rx="36" ry="13" fill="#e6f2fb" stroke="#2a2140" stroke-width="2.500"/></svg></button>';tip('¿Cuántas fresas hay?','¿Cuántas fresas quedan en el plato? Tócalo.');f.firstChild.onclick=async()=>{f.firstChild.onclick=null;tone(440,0,.3);await tip('¡Ninguna! Cero.');if(!r.dead)done()};return}
  f.innerHTML=Array.from({length:N},(_,i)=>`<button class="fr ${N>6?'m':''}" aria-label="Fresa">${FRESA}</button>`).join('');
  tip(`Dale ${t.n}.`,`¡Tengo hambre! Dame ${t.n}. Tócalas.`);let i=0;
  f.onclick=async e=>{const b=e.target.closest('.fr');if(!b||b.classList.contains('ya'))return;b.classList.add('ya');i++;nota(i);const im=c.firstChild;im.classList.remove('yay');$('#tip').textContent=i;if(i<N)say(NUM[i]);else{im.classList.add('yay');f.onclick=null;await say(`${i===1?'Una':NUM[i]}. ¡Gracias!`);if(!r.dead)done()}}})}
/* ===== PARTIDA ===== */
let run=null;const X={},chk=r=>{if(r.dead)throw X};
async function item(r,k){const t=T[k],g=t.g;$('#play').style.background=GR[g][2];
  if(g==='n'){await contar(r,k);chk(r);await wait(350);chk(r);tip(`El ${NUM[k]}`,`Este es el ${NUM[k]}. Lleva a Pupi por el camino.`)}
  else if(g==='l'){const c=document.createElement('div');c.className='ctr';c.innerHTML=`<img class="b yay" src="img/${t.q}.webp" alt=""><div class="big">${k}</div>`;st.replaceChildren(c);await tip(`${k} de ${t.q}`,`${ART[t.q]}. ${t.q} empieza por ${k.toLowerCase()}.`);chk(r);await wait(300);chk(r);tip(`La ${k}`,`Lleva a Pupi por la ${k.toLowerCase()}.`)}
  else tip(t.d);
  await camino(r,k,{rep:0});chk(r);
  if(g==='n'||g==='l'){fiesta();await tip('¡Otra vez!');chk(r);await camino(r,k,{rep:1});chk(r)}
  S.d[k]=n(k)+1;save();fiesta();conf();const c=document.createElement('div');c.className='ctr';c.innerHTML=`<img class="b yay" src="img/${t.q||t.c||'pupi-c'}.webp" alt="">${g==='n'||g==='l'?`<div class="big">${k}</div>`:''}`;st.replaceChildren(c);
  const B=['¡Bravo!','¡Muy bien!','¡Lo has hecho!','¡Qué bien!'];await Promise.all([tip(g==='n'?`¡El ${NUM[k]}!`:g==='l'?`¡La ${k}!`:B[Math.random()*4|0],g==='n'?`¡Bravo! ¡El ${NUM[k]}!`:g==='l'?`¡Bravo! ¡La ${k.toLowerCase()}!`:null),wait(1900)]);chk(r)}
const start=()=>{const r=run={};$('#play').hidden=false;document.body.style.overflow='hidden';return r};
const dots=(a,b)=>$('#dots').innerHTML=Array.from({length:a},(_,i)=>`<i class="${i<b?'on':''}"></i>`).join('');
async function partida(){const r=start();try{const nu=PLAN.filter(k=>!n(k)),old=PLAN.filter(n).sort((a,b)=>n(a)-n(b)||Math.random()-.5),L=[];
    /* un repaso que ya sabe para empezar con confianza y dos cosas nuevas */
    if(old.length>2)L.push(old[0]);while(L.length<3&&nu.length)L.push(nu.shift());while(L.length<3)L.push(old[L.length]);
    for(let i=0;i<3;i++){dots(3,i);await item(r,L[i])}dots(3,3);
    const c=document.createElement('div'),f=FUERA[S.f++%FUERA.length];save();c.className='ctr';c.innerHTML=`<img class="b" src="img/pupi-dormido.webp" alt=""><div class="out">${f}</div><button class="btn" style="background:var(--leaf)">¡Hecho!</button>`;st.replaceChildren(c);$('#play').style.background='#bfe3ff';c.querySelector('button').onclick=()=>{fiesta();salir()};tip('Pupi se duerme','Pupi tiene sueño. Ahora, sin pantalla. '+f)}catch(e){if(e!==X)throw e}}
async function uno(k){const r=start();dots(0,0);try{await item(r,k);salir()}catch(e){if(e!==X)throw e}}
function salir(){if(run)run.dead=1;run=null;hush();st.replaceChildren();$('#play').hidden=true;document.body.style.overflow='';casa()}
$('#p-x').onclick=salir;$('#p-say').onclick=()=>say(tipT);$('#b-go').onclick=partida;
function casa(){$('#rows').innerHTML=G.map(g=>`<section class="row" style="background:${g[2]}"><h2>${g[1]}</h2><div class="cards">${g[3].map(k=>`<button class="cd" data-k="${k}" aria-label="${g[1]}: ${k}">${mini(k)}${n(k)?STAR:''}</button>`).join('')}</div></section>`).join('')}
$('#rows').onclick=e=>{const b=e.target.closest('.cd');if(b)uno(b.dataset.k)};
function conf(){if(calm)return;const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const P=Array.from({length:80},(_,i)=>({x:innerWidth/2,y:innerHeight*.42,a:Math.random()*6.3,v:3+Math.random()*9,c:PINT.concat('#ffd23f')[i%6],r:6+Math.random()*7}));let t=0;const f=()=>{x.clearRect(0,0,c.width,c.height);if(t++>100)return;P.forEach(p=>{p.x+=Math.cos(p.a)*p.v;p.y+=Math.sin(p.a)*p.v+t*.07;p.v*=.975;x.globalAlpha=1-t/101;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()});requestAnimationFrame(f)};f()}
/* ===== FAMILIAS ===== */
function ask(h){return new Promise(ok=>{const a=$('#ask');a.hidden=false;a.innerHTML=`<div>${h}</div>`;a.onclick=e=>{const b=e.target.closest('[data-v]');if(b){a.hidden=true;ok(b.dataset.v)}}})}
$('#b-fam').onclick=async()=>{const a=6+Math.random()*3|0,b=6+Math.random()*3|0,v=await ask(`<h2>Solo para mayores</h2><p>¿Cuánto es ${a} × ${b}?</p><div class="r">${[...new Set([a*b,a*b+a,a*b-b,a*b+7])].sort(()=>Math.random()-.5).map(x=>`<button class="btn w" data-v="${x}">${x}</button>`).join('')}</div><button class="btn" data-v="">Volver</button>`);if(+v===a*b)fam()};
function fam(){const seg=(k,o)=>`<div class="seg" data-k="${k}">${o.map(([v,t])=>`<button data-s="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')}</div>`;$('#fam').hidden=false;
  $('#fam-in').innerHTML=`<div style="display:flex;align-items:center;gap:14px"><button class="rb" id="f-x" aria-label="Volver" style="width:48px;height:48px"><svg viewBox="0 0 24 24"><path d="M14.500 5 7.500 12l7 7"/></svg></button><h2>Zona de familias</h2></div>
  <h3>Lo que ya ha hecho</h3>${G.map(g=>`<p>${g[1]}: <b>${g[3].filter(n).length} de ${g[3].length}</b></p>`).join('')}
  <h3>Ancho del camino</h3>${seg('tol',[[0,'Muy ancho'],[1,'Normal'],[2,'Preciso']])}<h3>Sonido</h3>${seg('mute',[[false,'Activado'],[true,'Silencio']])}<h3>Velocidad de la voz</h3>${seg('rate',[[.7,'Lenta'],[.8,'Normal'],[.95,'Rápida']])}
  <h3>Cómo acompañarla</h3><ul><li>Una partida son unos minutos. Mejor una al día que varias seguidas.</li><li>Siéntate con ella y cuenta en voz alta lo que hace: «bajas, das la vuelta…».</li><li>Haced el reto final. Plastilina, pinzas, ceras gruesas y harina fortalecen la mano mucho más que la pantalla.</li><li>A esta edad basta con que disfrute del recorrido. Si un número o una letra no sale, volved a los caminos.</li><li>Aquí se practican mayúsculas porque sus trazos son más sencillos.</li></ul>
  <p style="margin-top:14px">El progreso se guarda solo en este navegador. La app no envía ningún dato.</p><p style="margin-top:20px"><button class="btn w" id="f-r">Borrar el progreso</button></p>`;
  $('#f-x').onclick=()=>{$('#fam').hidden=true;casa()};$('#fam-in').onclick=e=>{const b=e.target.closest('[data-s]');if(b){const k=b.parentNode.dataset.k;S[k]=JSON.parse(b.dataset.s);save();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(k==='rate')say('Así habla Pupi.')}};
  $('#f-r').onclick=()=>ask('<h2>¿Borrar todo?</h2><p>No se puede deshacer.</p><div class="r"><button class="btn w" data-v="">Cancelar</button><button class="btn" data-v="1">Borrar</button></div>').then(v=>{if(v){S=Object.assign({},S0,{d:{}});save();fam()}})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
casa();window.__t={T,PLAN,run:()=>run,S:()=>S}; /* solo para pruebas */
})();
