{
const R=[12,12,12,12];
const P=[
{id:'pecs',t:'Pecs & triceps',d:'Lun · ven',ex:[
['pdc','Développé couché barre / haltères',[15,12,10,10]],['pdi','Développé incliné haltères / barre',[15,12,10,10]],['pec','Écarté poulie vis-à-vis basse',[15,12,10,10]],
['tph','Extension triceps poulie haute',R,1],['thb','Extension triceps haltères / barre',R,1],['tdi','Dips',R,1],['tbf','Barre au front',R,1]]},
{id:'epaules',t:'Épaules',d:'Mardi',ex:[
['eel','Élévations latérales haltères',R,1],['edm','Développé militaire haltères',R],['edp','Développé militaire poulie',R,1],['eef','Élévations frontales haltères',R,1]]},
{id:'dos',t:'Dos & biceps',d:'Mercredi',ex:[
['drm','Rowing machine',R,1],['dtv','Tirage vertical poulie',R,1],['dth','Tirage horizontal',R,1],['dtr','Tractions',[8,8,8,8]],['dsl','Soulevé de terre',R,1],
['bcc','Curl barre à la poulie',R,1],['bsd','Curl haltères assis',R,1],['brb','Curl inversé barre',R,1],['bid','Curl incliné haltères',R,1]]},
{id:'jambes',t:'Jambes',d:'Samedi',ex:[
['jsq','Back squat',R,1],['jle','Leg extension',R,1],['jfb','Fente bulgare haltères',R,1],['jpr','Presse à cuisses',R,1],['jlc','Leg curl assis / allongé',R,1],
['jsr','Soulevé de terre roumain haltères',R,1],['jmo','Extension mollets debout',R,1],['jht','Hip thrust',R,1],['jab','Abducteurs',R,1],['jad','Adducteurs',R,1]]}];
const EX={};P.forEach(p=>p.ex.forEach(e=>EX[e[0]]={n:e[1],t:e[2],ds:!!e[3],day:p.id}));
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fd=s=>{const[y,m,d]=s.split('-');return d+'/'+m};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const filled=x=>x&&String(x.k??'')!==''&&String(x.r??'')!=='';
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};

let S={};try{S=JSON.parse(ls('cm_s')||'{}')||{}}catch(e){S={}}
const cur={date:today(),day:ls('cm_day')||'dos',view:'s',ex:ls('cm_ex')||'dtv'};
const st=(t,ok)=>{const e=$('#st');e.textContent=t;e.className='st'+(ok?' ok':'')};

function setsOf(id,k){const s=S[id];return s&&s.sets&&s.sets[k]||[]}
function hist(k,before){return Object.values(S).filter(s=>s&&s.sets&&s.sets[k]&&s.sets[k].some(filled)&&(!before||s.date<before)).sort((a,b)=>a.date<b.date?-1:1)}
function sum(a){return a.filter(filled).map(x=>esc(x.k)+'×'+esc(x.r)).join(' · ')}

function rDays(){$('#days').innerHTML=P.map(p=>`<button data-d="${p.id}" aria-pressed="${p.id===cur.day}">${p.t}<small>${p.d}</small></button>`).join('')}
function row(k,i,lab,tgt,v,pv,ds){
  return `<div class="row${filled(v)?' done':''}${ds?' ds':''}"><span class="lb">${lab}<small>${tgt}</small></span>
  <label><input inputmode="decimal" data-k="${k}" data-i="${i}" data-f="k" value="${esc(v.k)}" placeholder="${esc(pv.k??'')}" aria-label="${lab} charge en kg"><i>kg</i></label>
  <label><input inputmode="numeric" data-k="${k}" data-i="${i}" data-f="r" value="${esc(v.r)}" placeholder="${esc(pv.r??'')}" aria-label="${lab} répétitions"><i>reps</i></label></div>`}
function rSession(){
  const p=P.find(x=>x.id===cur.day)||P[2],id=cur.date+'_'+p.id;let n=0;
  $('#list').innerHTML=p.ex.map(([k,name,t,ds])=>{
    const cs=setsOf(id,k),h=hist(k,cur.date),pr=h[h.length-1],ps=pr?pr.sets[k]:[];
    const all=t.map(r=>r+' reps').concat(ds?['à l’échec']:[]);
    const rows=all.map((tg,i)=>{const v=cs[i]||{};if(filled(v))n++;return row(k,i,ds&&i===t.length?'Dropset':'Série '+(i+1),tg,v,ps[i]||{},ds&&i===t.length)}).join('');
    const tt=t.every(r=>r===t[0])?t[0]:t.join('-');
    return `<article class="ex"><header><h3>${name}</h3><span class="tg">${t.length} × ${tt}${ds?' · dropset':''}</span></header>
    ${pr?`<div class="prev"><span>Dernière fois (${fd(pr.date)}) : ${sum(ps)}</span><button data-cp="${k}">Reprendre ces charges</button></div>`:'<div class="prev"><span>Première séance notée pour cet exercice</span></div>'}
    <div class="rows">${rows}</div></article>`}).join('');
  $('#cnt').textContent=n?n+' série'+(n>1?'s':'')+' notée'+(n>1?'s':'')+' aujourd’hui':'Les chiffres grisés = ta dernière séance';
}
function ensure(id){if(!S[id]){const[d,day]=id.split('_');S[id]={date:d,day,sets:{},upd:0}}if(!S[id].sets)S[id].sets={};return S[id]}
function save(id){S[id].upd=Date.now();ls('cm_s',JSON.stringify(S));st('Enregistré sur cet appareil',1)}
$('#list').addEventListener('input',e=>{const t=e.target;if(!t.dataset.k)return;
  const id=cur.date+'_'+cur.day,s=ensure(id),k=t.dataset.k,i=+t.dataset.i;
  const a=s.sets[k]||(s.sets[k]=[]);while(a.length<=i)a.push({k:'',r:''});a[i][t.dataset.f]=t.value.trim();
  t.closest('.row').classList.toggle('done',filled(a[i]));save(id)});
$('#list').addEventListener('change',()=>rCount());
function rCount(){const id=cur.date+'_'+cur.day;let n=0;const s=S[id];if(s&&s.sets)Object.values(s.sets).forEach(a=>a.forEach(x=>{if(filled(x))n++}));
  $('#cnt').textContent=n?n+' série'+(n>1?'s':'')+' notée'+(n>1?'s':''):'Les chiffres grisés = ta dernière séance'}
$('#list').addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(!b)return;const k=b.dataset.cp,h=hist(k,cur.date),pr=h[h.length-1];if(!pr)return;
  const id=cur.date+'_'+cur.day,s=ensure(id),a=s.sets[k]||(s.sets[k]=[]);
  pr.sets[k].forEach((x,i)=>{while(a.length<=i)a.push({k:'',r:''});if(!filled(a[i])&&filled(x))a[i]={k:x.k,r:x.r}});save(id);rSession()});
$('#days').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;cur.day=b.dataset.d;ls('cm_day',cur.day);rDays();rSession();scrollTo({top:0})});
$('#date').value=cur.date;
$('#date').addEventListener('change',e=>{cur.date=e.target.value||today();rSession()});
let arm=0;$('#clr').addEventListener('click',()=>{const b=$('#clr');if(!arm){arm=1;b.classList.add('arm');b.textContent='Toucher encore pour effacer';setTimeout(()=>{arm=0;b.classList.remove('arm');b.textContent='Effacer cette séance'},3000);return}
  arm=0;b.classList.remove('arm');b.textContent='Effacer cette séance';const id=cur.date+'_'+cur.day;ensure(id).sets={};save(id);rSession()});

function view(v){cur.view=v;$('#pS').hidden=v!=='s';$('#pP').hidden=v!=='p';$('#vS').setAttribute('aria-pressed',v==='s');$('#vP').setAttribute('aria-pressed',v==='p');if(v==='p')rProg();else rSession()}
$('#vS').addEventListener('click',()=>view('s'));$('#vP').addEventListener('click',()=>view('p'));

$('#exSel').innerHTML=P.map(p=>`<optgroup label="${p.t}">${p.ex.map(e=>`<option value="${e[0]}">${e[1]}</option>`).join('')}</optgroup>`).join('');
$('#exSel').addEventListener('change',e=>{cur.ex=e.target.value;ls('cm_ex',cur.ex);rProg()});
let pts=[];
function rProg(){
  if(!EX[cur.ex])cur.ex='dtv';$('#exSel').value=cur.ex;const k=cur.ex;
  pts=hist(k).map(s=>{const a=s.sets[k].filter(filled);let best=a[0],mx=-1,vol=0;a.forEach(x=>{const kg=num(x.k)||0,r=num(x.r)||0;vol+=kg*r;if(kg>mx||(kg===mx&&r>(num(best.r)||0))){mx=kg;best=x}});return{date:s.date,mx,best,vol}});
  if(!pts.length){$('#kp').innerHTML='';$('#tb').innerHTML='';$('#fig').innerHTML='<div class="empty">Pas encore de séance notée pour cet exercice.<br>Remplis tes séries dans l’onglet Séance.</div>';return}
  if(!$('#ch')){$('#fig').innerHTML='<svg id="ch" role="img" aria-label="Charge maximale par séance"></svg>';ro.observe($('#ch'))}
  const top=Math.max(...pts.map(p=>p.mx)),d=pts[pts.length-1].mx-pts[0].mx;
  $('#kp').innerHTML=`<div><div class="num">${esc(top)} kg</div><span>Record</span></div>
  <div><div class="num ${d>0?'up':''}">${d>0?'+':''}${esc(Math.round(d*10)/10)} kg</div><span>Depuis le ${fd(pts[0].date)}</span></div>
  <div><div class="num">${pts.length}</div><span>Séance${pts.length>1?'s':''}</span></div>`;
  let rec=-1;const isPR=pts.map(p=>{const r=p.mx>rec;if(r)rec=p.mx;return r});
  $('#tb').innerHTML=pts.map((p,i)=>`<tr><td>${fd(p.date)}</td><td>${esc(p.best.k)} kg × ${esc(p.best.r)}${isPR[i]&&i>0?'<span class="pr">record</span>':''}</td><td class="n">${Math.round(p.vol).toLocaleString('fr-FR')} kg</td></tr>`).reverse().join('');
  draw();
}
function draw(){const s=$('#ch');if(!s||!pts.length||cur.view!=='p')return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const pl=W<520?34:44,pr=18,pt=24,pb=30,v=pts.map(p=>p.mx),lo=Math.min(...v),hi=Math.max(...v),pad=Math.max(2,(hi-lo)*.15),y0=Math.max(0,lo-pad),y1=hi+pad;
  const X=i=>pts.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(pts.length-1),Y=x=>pt+(1-(x-y0)/(y1-y0))*(H-pt-pb);
  const ticks=[y0,(y0+y1)/2,y1].map(t=>Math.round(t));
  let g=ticks.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(t)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${t}</text>`).join('');
  const path=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.mx).toFixed(1)).join(' ');
  const step=Math.ceil(pts.length/(W<520?4:7));
  g+=`<path d="${path} L${X(pts.length-1)} ${H-pb} L${X(0)} ${H-pb}Z" fill="var(--red)" opacity=".1"/><path d="${path}" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round"/>`;
  g+=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.mx)}" r="4.5" fill="var(--bg)" stroke="var(--red)" stroke-width="2.5"/>`+((i%step===0||i===pts.length-1)?`<text x="${X(i)}" y="${H-10}" text-anchor="middle" font-size="11" fill="var(--mut)">${fd(p.date)}</text>`:'')).join('');
  g+=`<text x="${pl}" y="15" font-size="12" fill="var(--mut)">Charge max (kg)</text>`;
  s.innerHTML=g}
const ro=new ResizeObserver(draw);ro.observe($('#ch'));

rDays();rSession();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
$('#exp').addEventListener('click',()=>{const b=new Blob([JSON.stringify({app:'carnet-muscu',v:1,at:new Date().toISOString(),S})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='carnet-muscu-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);st('Sauvegarde exportée',1)});
$('#imp').addEventListener('click',()=>$('#impf').click());
$('#impf').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text()),src=d&&d.S?d.S:d;let n=0;
  Object.entries(src||{}).forEach(([id,s])=>{if(!s||!s.date||!s.sets)return;if(!S[id]||(s.upd||0)>(S[id].upd||0)){S[id]=s;n++}});
  ls('cm_s',JSON.stringify(S));st(n+' séance'+(n>1?'s':'')+' importée'+(n>1?'s':''),1);cur.view==='p'?rProg():rSession()}catch(err){st('Fichier illisible')}e.target.value=''});
}
