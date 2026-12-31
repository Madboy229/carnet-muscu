{
const R=[12,12,12,12];
const P=[
{id:'pecs',t:'Pecs & triceps',ex:[
['pdc','Développé couché barre / haltères',[15,12,10,10]],['pdi','Développé incliné haltères / barre',[15,12,10,10]],['pec','Écarté poulie vis-à-vis basse',[15,12,10,10]],
['tph','Extension triceps poulie haute',R,1],['thb','Extension triceps haltères / barre',R,1],['tdi','Dips',R,1],['tbf','Barre au front',R,1]]},
{id:'epaules',t:'Épaules',ex:[
['eel','Élévations latérales haltères',R,1],['edm','Développé militaire haltères',R],['edp','Développé militaire poulie',R,1],['eef','Élévations frontales haltères',R,1]]},
{id:'dos',t:'Dos & biceps',ex:[
['drm','Rowing machine',R,1],['dtv','Tirage vertical poulie',R,1],['dth','Tirage horizontal',R,1],['dtr','Tractions',[8,8,8,8]],['dsl','Soulevé de terre',R,1],
['bcc','Curl barre à la poulie',R,1],['bsd','Curl haltères assis',R,1],['brb','Curl inversé barre',R,1],['bid','Curl incliné haltères',R,1]]},
{id:'jambes',t:'Jambes',ex:[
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

function rDays(){$('#days').innerHTML=P.map(p=>`<button data-d="${p.id}" aria-pressed="${p.id===cur.day}">${p.t}</button>`).join('')}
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
const GC={pecs:'#e2332a',epaules:'#ff9f1c',dos:'#2d6cdf',jambes:'#12a39a'};
const MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const ymd=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
const dOf=s=>new Date(s+'T12:00:00');
const wkOf=s=>{const t=dOf(s);t.setDate(t.getDate()-((t.getDay()+6)%7));return ymd(t)};
const volOf=s=>Object.values(s.sets).reduce((v,a)=>v+a.filter(filled).reduce((w,x)=>w+(num(x.k)||0)*(num(x.r)||0),0),0);
const fmtV=v=>v>=1000?(Math.round(v/100)/10).toLocaleString('fr-FR')+' t':Math.round(v)+' kg';
const pl=(n,w)=>n+' '+w+(n>1?'s':'');
function rOverview(){
  const ss=Object.values(S).filter(s=>s&&s.sets&&Object.values(s.sets).some(a=>a.some(filled)));
  const byW={};ss.forEach(s=>{const w=wkOf(s.date);(byW[w]=byW[w]||[]).push(s)});
  const now=wkOf(today()),t=dOf(now);let streak=0;if(!byW[now])t.setDate(t.getDate()-7);
  while(byW[ymd(t)]){streak++;t.setDate(t.getDate()-7)}
  const cw=byW[now]||[],vW=cw.reduce((v,s)=>v+volOf(s),0),on=new Set(cw.map(s=>(dOf(s.date).getDay()+6)%7)),ti=(new Date().getDay()+6)%7;
  const dots=`<div class="wd" aria-label="Jours entraînés cette semaine">${['L','M','M','J','V','S','D'].map((d,i)=>`<span class="${on.has(i)?'on':''}${i===ti?' td':''}">${d}</span>`).join('')}</div>`;
  $('#hero').innerHTML=ss.length?`<div class="hz"><div><div class="big">${ss.length}</div><span>${ss.length>1?'séances notées':'séance notée'}</span></div>
    <div><div class="big">${streak}</div><span>${streak>1?'semaines d’affilée':'semaine d’affilée'}</span></div>
    <div><div class="big">${fmtV(vW)}</div><span>soulevés cette semaine</span></div></div>${dots}`
    :`<h2>Ta première séance t’attend</h2><p>Note tes séries dans l’onglet Séance, ta progression s’affichera ici.</p>${dots}`;
  const ws=[];for(let i=7;i>=0;i--){const d=dOf(now);d.setDate(d.getDate()-7*i);ws.push(ymd(d))}
  const mx=Math.max(3,...ws.map(w=>(byW[w]||[]).length));
  $('#wk').innerHTML=ws.map((w,i)=>{const n=(byW[w]||[]).length,d=dOf(w);
    return `<div class="${w===now?'now':''}"><em>${n||''}</em><b class="${n?'':'z'}" style="height:${n?Math.round(n/mx*100):4}%"></b><i>${i%2||w===now?(w===now?'Cette sem.':d.getDate()+' '+MO[d.getMonth()]):''}</i></div>`}).join('');
  const cnt={};ss.forEach(s=>cnt[s.day]=(cnt[s.day]||0)+1);const gm=Math.max(1,...Object.values(cnt));
  $('#grp').innerHTML=P.map(p=>{const n=cnt[p.id]||0;return `<div><span>${p.t}</span><span class="tr"><b style="width:${n/gm*100}%;background:${GC[p.id]}"></b></span><span class="n">${n}</span></div>`}).join('');
}
function rProg(){
  rOverview();
  if(!EX[cur.ex])cur.ex='dtv';$('#exSel').value=cur.ex;const k=cur.ex;
  pts=hist(k).map(s=>{const a=s.sets[k].filter(filled);let best=a[0],mx=-1,vol=0;a.forEach(x=>{const kg=num(x.k)||0,r=num(x.r)||0;vol+=kg*r;if(kg>mx||(kg===mx&&r>(num(best.r)||0))){mx=kg;best=x}});return{date:s.date,mx,best,vol}});
  if(!pts.length){$('#kp').innerHTML='';$('#tb').innerHTML='';$('#fig').innerHTML='<div class="empty"><b>Rien encore ici</b>Remplis tes séries pour cet exercice dans l’onglet Séance.</div>';return}
  if(!$('#ch')){$('#fig').innerHTML='<svg id="ch" role="img" aria-label="Charge maximale par séance"></svg>';ro.observe($('#ch'))}
  const top=Math.max(...pts.map(p=>p.mx)),d=Math.round((pts[pts.length-1].mx-pts[0].mx)*10)/10;
  $('#kp').innerHTML=`<div class="k1"><div class="num">${esc(top)} kg</div><span>Record</span></div>
  <div class="${d>0?'k2':''}"><div class="num">${d>0?'+':''}${esc(d)} kg</div><span>Depuis le ${fd(pts[0].date)}</span></div>
  <div><div class="num">${pts.length}</div><span>${pts.length>1?'Séances':'Séance'}</span></div>`;
  let rec=-1;const isPR=pts.map(p=>{const r=p.mx>rec;if(r)rec=p.mx;return r});
  $('#tb').innerHTML=pts.map((p,i)=>{const dt=dOf(p.date);return `<div><span class="dd"><b>${dt.getDate()}</b><small>${MO[dt.getMonth()]}</small></span>
    <span class="bs">${esc(p.best.k)} kg × ${esc(p.best.r)}${isPR[i]&&i>0?'<span class="pr">Record</span>':''}<small>Meilleure série</small></span>
    <span class="v">${fmtV(p.vol)}</span></div>`}).reverse().join('');
  draw();
}
function draw(){const s=$('#ch');if(!s||!pts.length||cur.view!=='p')return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const pl=W<520?36:46,pr=26,pt=46,pb=34,v=pts.map(p=>p.mx),lo=Math.min(...v),hi=Math.max(...v),pad=Math.max(2,(hi-lo)*.2),y0=Math.max(0,lo-pad),y1=hi+pad;
  const X=i=>pts.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(pts.length-1),Y=x=>pt+(1-(x-y0)/(y1-y0))*(H-pt-pb);
  const P2=pts.map((p,i)=>[X(i),Y(p.mx)]);
  let path='M'+P2[0][0].toFixed(1)+' '+P2[0][1].toFixed(1);
  for(let i=0;i<P2.length-1;i++){const a=P2[i-1]||P2[i],b=P2[i],c=P2[i+1],e=P2[i+2]||c;
    path+=` C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}
  const ticks=[y0,(y0+y1)/2,y1].map(t=>Math.round(t));
  let g=`<defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--red)" stop-opacity=".35"/><stop offset="1" stop-color="var(--red)" stop-opacity="0"/></linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a45"/><stop offset="1" stop-color="var(--red)"/></linearGradient></defs>`;
  g+=ticks.map(t=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)" stroke-dasharray="3 5"/><text x="${pl-8}" y="${Y(t)+4}" text-anchor="end" font-size="13" fill="var(--mut)">${t}</text>`).join('');
  if(P2.length>1)g+=`<path d="${path} L${P2[P2.length-1][0]} ${H-pb} L${P2[0][0]} ${H-pb}Z" fill="url(#gf)"/><path d="${path}" fill="none" stroke="url(#gl)" stroke-width="4" stroke-linecap="round"/>`;
  const step=Math.ceil(pts.length/(W<520?4:7));
  g+=pts.map((p,i)=>`<circle cx="${P2[i][0]}" cy="${P2[i][1]}" r="${i===pts.length-1?7:4.5}" fill="${i===pts.length-1?'var(--red)':'var(--card)'}" stroke="var(--red)" stroke-width="3"/>`+((i%step===0||i===pts.length-1)?`<text x="${P2[i][0]}" y="${H-10}" text-anchor="middle" font-size="13" fill="var(--mut)">${fd(p.date)}</text>`:'')).join('');
  const L=P2[P2.length-1],lab=esc(pts[pts.length-1].mx)+' kg',bw=lab.length*8+20,bx=Math.min(W-bw-6,Math.max(6,L[0]-bw/2)),by=Math.max(4,L[1]-44);
  g+=`<rect x="${bx}" y="${by}" width="${bw}" height="28" rx="14" fill="var(--ink)"/><text x="${bx+bw/2}" y="${by+19}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--bg)">${lab}</text>`;
  g+=`<text x="16" y="24" font-size="13" fill="var(--mut)">Charge max par séance (kg)</text>`;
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
